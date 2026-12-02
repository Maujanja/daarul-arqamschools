import { useEffect, useMemo, useState } from 'react';
import * as XLSX from 'xlsx';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useSecureQuery } from '@/hooks/useSecureQuery';
import { Download, GraduationCap, Loader2, ChevronDown, ChevronRight } from 'lucide-react';

export interface GraduatedStudent {
  id: string;
  full_name: string;
  roll_number: string;
  class: string;
  stream: string | null;
  gender: string | null;
  parent_name: string | null;
  parent_phone: string | null;
  admission_date: string;
  graduated_year: string | null;
  graduated_at: string | null;
}

interface StudentMarkRow {
  id: string;
  subject_id: string;
  class: string;
  term: string;
  academic_year: string;
  total: number;
  grade: string;
}

const CLASS_SEQUENCE = [
  'Nursery', 'Baby Class', 'Kindergarten I', 'Kindergarten II',
  'Primary 1', 'Primary 2', 'Primary 3', 'Primary 4', 'Primary 5', 'Primary 6', 'Primary 7',
  'Senior 1', 'Senior 2', 'Senior 3', 'Senior 4',
];

function classRank(name: string): number {
  const idx = CLASS_SEQUENCE.indexOf(name);
  return idx === -1 ? 99 : idx;
}

function termRank(term: string): number {
  const m = /^(?:Series|Test)\s+(\d+)$/i.exec(term.trim());
  if (m) return Number(m[1]);
  const order: Record<string, number> = { 'cat 1': 101, 'midterm': 102, 'cat 2': 103, 'terminal': 104, 'annual': 105 };
  return order[term.trim().toLowerCase()] ?? 200;
}

interface Props {
  student: GraduatedStudent | null;
  subjectMap: Map<string, string>;
  onClose: () => void;
}

export function GraduatedStudentHistoryDialog({ student, subjectMap, onClose }: Props) {
  const { query } = useSecureQuery();
  const [loading, setLoading] = useState(false);
  const [marks, setMarks] = useState<StudentMarkRow[]>([]);
  const [yearFilter, setYearFilter] = useState('all');
  const [classFilter, setClassFilter] = useState('all');
  const [collapsedExams, setCollapsedExams] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!student) return;
    let active = true;
    setYearFilter('all');
    setClassFilter('all');
    setCollapsedExams(new Set());

    const loadAllMarks = async () => {
      setLoading(true);
      const all: StudentMarkRow[] = [];
      const pageSize = 1000;
      for (let from = 0; ; from += pageSize) {
        const res = await query<StudentMarkRow>('marks', {
          filters: { student_id: student.id },
          select: 'id, subject_id, class, term, academic_year, total, grade',
          orderBy: { column: 'id', ascending: true },
          range: { from, to: from + pageSize - 1 },
        });
        if (!active) return;
        const batch = res.success && res.data ? res.data : [];
        all.push(...batch);
        if (batch.length < pageSize) break;
      }
      if (active) {
        setMarks(all);
        setLoading(false);
      }
    };
    loadAllMarks();
    return () => { active = false; };
  }, [student, query]);

  const years = useMemo(
    () => Array.from(new Set(marks.map((m) => m.academic_year))).sort((a, b) => a.localeCompare(b)),
    [marks],
  );

  const classesAttended = useMemo(
    () => Array.from(new Set(marks.map((m) => m.class))).sort((a, b) => classRank(a) - classRank(b)),
    [marks],
  );

  const filteredMarks = useMemo(
    () =>
      marks.filter(
        (m) =>
          (yearFilter === 'all' || m.academic_year === yearFilter) &&
          (classFilter === 'all' || m.class === classFilter),
      ),
    [marks, yearFilter, classFilter],
  );

  // Group chronologically: Academic Year (earliest -> latest) -> Class -> Exam/Series
  const timeline = useMemo(() => {
    const yearClassMap = new Map<
      string,
      { academicYear: string; className: string; exams: Map<string, StudentMarkRow[]> }
    >();

    for (const m of filteredMarks) {
      const key = `${m.academic_year}||${m.class}`;
      let group = yearClassMap.get(key);
      if (!group) {
        group = { academicYear: m.academic_year, className: m.class, exams: new Map() };
        yearClassMap.set(key, group);
      }
      const list = group.exams.get(m.term) || [];
      list.push(m);
      group.exams.set(m.term, list);
    }

    return Array.from(yearClassMap.values())
      .sort(
        (a, b) =>
          a.academicYear.localeCompare(b.academicYear) || classRank(a.className) - classRank(b.className),
      )
      .map((group) => {
        const exams = Array.from(group.exams.entries())
          .sort(([ta], [tb]) => termRank(ta) - termRank(tb) || ta.localeCompare(tb))
          .map(([term, rows]) => {
            const sortedRows = [...rows].sort((a, b) =>
              (subjectMap.get(a.subject_id) || '').localeCompare(subjectMap.get(b.subject_id) || ''),
            );
            const avg = sortedRows.length
              ? sortedRows.reduce((sum, r) => sum + Number(r.total || 0), 0) / sortedRows.length
              : 0;
            return { term, rows: sortedRows, average: avg };
          });
        const allScores = exams.flatMap((e) => e.rows.map((r) => Number(r.total || 0)));
        const yearAvg = allScores.length ? allScores.reduce((a, b) => a + b, 0) / allScores.length : 0;
        return { ...group, exams, yearAvg };
      });
  }, [filteredMarks, subjectMap]);

  const totalExamsCount = useMemo(
    () => timeline.reduce((sum, g) => sum + g.exams.length, 0),
    [timeline],
  );

  const toggleExam = (key: string) => {
    setCollapsedExams((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const handleExportHistory = () => {
    if (!student) return;
    const rows = timeline.flatMap((g) =>
      g.exams.flatMap((ex) =>
        ex.rows.map((m) => ({
          'Student Name': student.full_name,
          'Roll Number': student.roll_number,
          'Academic Year': g.academicYear,
          Class: g.className,
          Exam: ex.term,
          Subject: subjectMap.get(m.subject_id) || 'Archived Subject',
          Score: m.total,
          Grade: m.grade,
        })),
      ),
    );
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Full Academic History');
    const safeName = student.full_name.replace(/[^a-z0-9]+/gi, '_');
    XLSX.writeFile(wb, `${safeName}_Full_Academic_History.xlsx`);
  };

  return (
    <Dialog open={!!student} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-3xl max-h-[88vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-primary shrink-0" />
            <span>
              {student?.full_name} ({student?.roll_number}) — Complete Academic History
            </span>
          </DialogTitle>
        </DialogHeader>

        {student && (
          <div className="rounded-lg border bg-muted/30 p-3 text-xs space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-3 text-muted-foreground">
                <span><strong>Admitted:</strong> {student.admission_date || '-'}</span>
                <span><strong>Graduated:</strong> {student.graduated_year || '-'} (Senior 4 {student.stream || ''})</span>
                <span><strong>Years on Record:</strong> {years.length}</span>
                <span><strong>Exams:</strong> {totalExamsCount}</span>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleExportHistory}
                disabled={loading || filteredMarks.length === 0}
              >
                <Download className="w-3.5 h-3.5 mr-1.5" />
                Export Full History
              </Button>
            </div>
            {classesAttended.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-muted-foreground font-medium">Journey:</span>
                {classesAttended.map((cls, idx) => (
                  <span key={cls} className="inline-flex items-center gap-1">
                    <Badge variant="secondary" className="text-[11px]">{cls}</Badge>
                    {idx < classesAttended.length - 1 && <span className="text-muted-foreground">→</span>}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        {loading ? (
          <div className="py-12 text-center">
            <Loader2 className="w-7 h-7 animate-spin mx-auto text-primary" />
            <p className="mt-2 text-sm text-muted-foreground">Loading full academic history from start to graduation...</p>
          </div>
        ) : marks.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            No examination marks were recorded for this student.
          </p>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs text-muted-foreground">
                Showing {filteredMarks.length} subject results across {timeline.length} class-year period(s) (earliest to graduation)
              </span>
              <div className="flex flex-wrap gap-2">
                <Select value={yearFilter} onValueChange={setYearFilter}>
                  <SelectTrigger className="w-40 h-8 text-xs">
                    <SelectValue placeholder="All Years" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Years</SelectItem>
                    {years.map((y) => (
                      <SelectItem key={y} value={y}>{y}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={classFilter} onValueChange={setClassFilter}>
                  <SelectTrigger className="w-40 h-8 text-xs">
                    <SelectValue placeholder="All Classes" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Classes</SelectItem>
                    {classesAttended.map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-4">
              {timeline.map((group) => (
                <div key={`${group.academicYear}-${group.className}`} className="rounded-lg border overflow-hidden">
                  <div className="flex flex-wrap items-center justify-between gap-2 bg-muted/50 px-4 py-2.5 border-b">
                    <div className="flex items-center gap-2">
                      <Badge>{group.academicYear}</Badge>
                      <span className="font-semibold text-sm">{group.className}</span>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {group.exams.length} exam(s) • Overall Avg: <strong className="text-foreground">{group.yearAvg.toFixed(1)}</strong>
                    </div>
                  </div>

                  <div className="divide-y">
                    {group.exams.map((exam) => {
                      const examKey = `${group.academicYear}|${group.className}|${exam.term}`;
                      const isCollapsed = collapsedExams.has(examKey);
                      return (
                        <div key={examKey}>
                          <button
                            type="button"
                            onClick={() => toggleExam(examKey)}
                            className="w-full flex items-center justify-between px-4 py-2 text-left hover:bg-muted/30 transition-colors"
                          >
                            <span className="flex items-center gap-2 text-sm font-medium">
                              {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                              {exam.term}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              {exam.rows.length} subjects • Avg: <strong className="text-foreground">{exam.average.toFixed(1)}</strong>
                            </span>
                          </button>
                          {!isCollapsed && (
                            <div className="px-4 pb-3">
                              <Table>
                                <TableHeader>
                                  <TableRow>
                                    <TableHead>Subject</TableHead>
                                    <TableHead className="text-right">Score</TableHead>
                                    <TableHead className="text-right">Grade</TableHead>
                                  </TableRow>
                                </TableHeader>
                                <TableBody>
                                  {exam.rows.map((m) => (
                                    <TableRow key={m.id}>
                                      <TableCell className="py-1.5">{subjectMap.get(m.subject_id) || 'Archived Subject'}</TableCell>
                                      <TableCell className="py-1.5 text-right font-medium">{m.total}</TableCell>
                                      <TableCell className="py-1.5 text-right">
                                        <Badge variant="outline">{m.grade}</Badge>
                                      </TableCell>
                                    </TableRow>
                                  ))}
                                </TableBody>
                              </Table>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}