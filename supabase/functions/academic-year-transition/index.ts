import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.89.0";
import { verifyAdminSession } from "../_shared/staff-notification-session.ts";
import {
  CLASS_ORDER,
  classHasStreams,
  getProgressionOutcome,
  isForwardYearTransition,
} from "../_shared/class-progression.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

interface StudentRow {
  id: string;
  class: string;
  stream: string | null;
  is_graduated: boolean;
  source: string;
}

interface TeacherAssignmentRow {
  teacher_id: string;
  class: string;
  subject_id: string;
  academic_year: string;
  stream: string | null;
}

async function fetchAllActiveStudents(supabase: any): Promise<StudentRow[]> {
  const all: StudentRow[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabase
      .from("students")
      .select("id, class, stream, is_graduated, source")
      .eq("is_graduated", false)
      .neq("source", "progress_demo")
      .order("id")
      .range(from, from + 999);
    if (error) throw error;
    if (!data || data.length === 0) break;
    all.push(...data);
    if (data.length < 1000) break;
  }
  return all;
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return json({ success: false, error: "Method not allowed" }, 405);

  try {
    const body = await req.json();
    const { action, fromYear, toYear, sessionToken, performedBy } = body || {};

    if (!sessionToken || typeof sessionToken !== "string") {
      return json({ success: false, error: "Admin session expired. Please sign out and sign in again." }, 401);
    }

    try {
      await verifyAdminSession(sessionToken);
    } catch {
      return json({ success: false, error: "Only Admin can run academic year transitions." }, 403);
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    if (!fromYear || !toYear || !isForwardYearTransition(fromYear, toYear)) {
      return json(
        { success: false, error: "Invalid year transition. Target year must be after the current year (e.g. 2025-2026 to 2026-2027)." },
        400,
      );
    }

    const { data: existingTransition, error: checkErr } = await supabase
      .from("academic_year_transitions")
      .select("*")
      .eq("from_year", fromYear)
      .eq("to_year", toYear)
      .maybeSingle();
    if (checkErr) throw checkErr;

    const [students, assignmentsRes] = await Promise.all([
      fetchAllActiveStudents(supabase),
      supabase
        .from("teacher_assignments")
        .select("teacher_id, class, subject_id, academic_year, stream")
        .eq("academic_year", fromYear),
    ]);
    if (assignmentsRes.error) throw assignmentsRes.error;
    const sourceAssignments: TeacherAssignmentRow[] = assignmentsRes.data || [];

    const breakdownMap = new Map<string, { fromClass: string; toClass: string; count: number }>();
    let totalToPromote = 0;
    let totalToGraduate = 0;

    for (const student of students) {
      const outcome = getProgressionOutcome(student.class, student.stream);
      if (outcome.action === "graduate") {
        totalToGraduate += 1;
        const key = `${outcome.fromClass}->Graduated`;
        const entry = breakdownMap.get(key) || { fromClass: outcome.fromClass, toClass: `Graduated (${fromYear})`, count: 0 };
        entry.count += 1;
        breakdownMap.set(key, entry);
      } else if (outcome.action === "promote") {
        totalToPromote += 1;
        const key = `${outcome.fromClass}->${outcome.nextClass}`;
        const entry = breakdownMap.get(key) || { fromClass: outcome.fromClass, toClass: outcome.nextClass, count: 0 };
        entry.count += 1;
        breakdownMap.set(key, entry);
      }
    }

    const orderIndex = (cls: string) => {
      if (cls === "Nursery") return 0;
      const idx = CLASS_ORDER.indexOf(cls as any);
      return idx === -1 ? 99 : idx;
    };
    const byClass = Array.from(breakdownMap.values()).sort(
      (a, b) => orderIndex(a.fromClass) - orderIndex(b.fromClass),
    );

    if (action === "preview") {
      return json({
        success: true,
        alreadyTransitioned: !!existingTransition,
        existingTransition,
        summary: {
          fromYear,
          toYear,
          totalToPromote,
          totalToGraduate,
          teacherAssignmentsToCopy: sourceAssignments.length,
          byClass,
        },
      });
    }

    if (action !== "execute") {
      return json({ success: false, error: "Unsupported action" }, 400);
    }

    if (existingTransition) {
      return json(
        { success: false, error: `Transition from ${fromYear} to ${toYear} was already completed.` },
        409,
      );
    }

    // 1. Graduate Senior 4 students
    const graduateIds: string[] = [];
    // Group promotions by (nextClass, nextStream) so we can batch-update efficiently
    const promotionGroups = new Map<string, { nextClass: string; nextStream: string | null; ids: string[] }>();
    const promotedState = new Map<string, { class: string; stream: string | null }>();

    for (const student of students) {
      const outcome = getProgressionOutcome(student.class, student.stream);
      if (outcome.action === "graduate") {
        graduateIds.push(student.id);
      } else if (outcome.action === "promote") {
        const key = `${outcome.nextClass}|${outcome.nextStream ?? ""}`;
        const group = promotionGroups.get(key) || {
          nextClass: outcome.nextClass,
          nextStream: outcome.nextStream,
          ids: [],
        };
        group.ids.push(student.id);
        promotionGroups.set(key, group);
        promotedState.set(student.id, { class: outcome.nextClass, stream: outcome.nextStream });
      }
    }

    const nowIso = new Date().toISOString();
    for (let i = 0; i < graduateIds.length; i += 200) {
      const batch = graduateIds.slice(i, i + 200);
      const { error } = await supabase
        .from("students")
        .update({ is_graduated: true, graduated_year: fromYear, graduated_at: nowIso })
        .in("id", batch);
      if (error) throw error;
    }

    // 2. Promote all remaining active students to their next class & stream
    for (const group of promotionGroups.values()) {
      for (let i = 0; i < group.ids.length; i += 200) {
        const batch = group.ids.slice(i, i + 200);
        const { error } = await supabase
          .from("students")
          .update({ class: group.nextClass, stream: group.nextStream })
          .in("id", batch);
        if (error) throw error;
      }
    }

    // 3. Copy teacher_assignments from fromYear to toYear (teachers stay on their class/stream/subject)
    let teacherAssignmentsCopied = 0;
    const newAssignments = sourceAssignments.map((a) => ({
      teacher_id: a.teacher_id,
      class: a.class,
      subject_id: a.subject_id,
      academic_year: toYear,
      stream: a.stream || null,
    }));

    for (let i = 0; i < newAssignments.length; i += 200) {
      const batch = newAssignments.slice(i, i + 200);
      const { error } = await supabase
        .from("teacher_assignments")
        .upsert(batch, { onConflict: "teacher_id,class,subject_id,academic_year,stream" });
      if (error) throw error;
      teacherAssignmentsCopied += batch.length;
    }

    // 4. Populate teacher_class_students for toYear with the NEW students now in each teacher's class/stream
    //    (Baby Class has 0 students after promotion, so Baby Class teachers naturally get 0 rows until new admissions)
    const studentsByClass = new Map<string, Array<{ id: string; stream: string | null }>>();
    for (const [id, info] of promotedState.entries()) {
      const list = studentsByClass.get(info.class) || [];
      list.push({ id, stream: info.stream });
      studentsByClass.set(info.class, list);
    }

    const tcsRows: Array<{
      teacher_id: string;
      student_id: string;
      class: string;
      subject_id: string;
      academic_year: string;
      stream: string | null;
    }> = [];

    for (const a of newAssignments) {
      const classStudents = studentsByClass.get(a.class) || [];
      const matched = classHasStreams(a.class) && a.stream
        ? classStudents.filter((s) => s.stream === a.stream)
        : classStudents;
      for (const s of matched) {
        tcsRows.push({
          teacher_id: a.teacher_id,
          student_id: s.id,
          class: a.class,
          subject_id: a.subject_id,
          academic_year: toYear,
          stream: s.stream,
        });
      }
    }

    for (let i = 0; i < tcsRows.length; i += 500) {
      const batch = tcsRows.slice(i, i + 500);
      const { error } = await supabase
        .from("teacher_class_students")
        .upsert(batch, { onConflict: "teacher_id,student_id,class,subject_id,academic_year" });
      if (error) throw error;
    }

    // 5. Switch current academic year to toYear
    await supabase.from("academic_years").update({ is_current: false }).neq("year_name", toYear);
    const { data: targetYearRow } = await supabase
      .from("academic_years")
      .select("id")
      .eq("year_name", toYear)
      .maybeSingle();

    if (targetYearRow) {
      const { error } = await supabase.from("academic_years").update({ is_current: true }).eq("id", targetYearRow.id);
      if (error) throw error;
    } else {
      const { error } = await supabase.from("academic_years").insert({ year_name: toYear, is_current: true });
      if (error) throw error;
    }

    // 6. Record transition audit row
    const { error: auditErr } = await supabase.from("academic_year_transitions").insert({
      from_year: fromYear,
      to_year: toYear,
      promoted_count: totalToPromote,
      graduated_count: graduateIds.length,
      teacher_assignments_copied: teacherAssignmentsCopied,
      teacher_students_mapped: tcsRows.length,
      performed_by: performedBy || "Admin",
    });
    if (auditErr) throw auditErr;

    return json({
      success: true,
      result: {
        fromYear,
        toYear,
        promotedCount: totalToPromote,
        graduatedCount: graduateIds.length,
        teacherAssignmentsCopied,
        teacherStudentsMapped: tcsRows.length,
      },
    });
  } catch (err: any) {
    console.error("academic-year-transition error:", err);
    return json({ success: false, error: err?.message || "Year transition failed" }, 500);
  }
});