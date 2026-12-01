export const CLASS_ORDER = [
  "Baby Class",
  "Kindergarten I",
  "Kindergarten II",
  "Primary 1",
  "Primary 2",
  "Primary 3",
  "Primary 4",
  "Primary 5",
  "Primary 6",
  "Primary 7",
  "Senior 1",
  "Senior 2",
  "Senior 3",
  "Senior 4",
] as const;

export const NEXT_CLASS_MAP: Record<string, string | null> = {
  Nursery: "Kindergarten I",
  "Baby Class": "Kindergarten I",
  "Kindergarten I": "Kindergarten II",
  "Kindergarten II": "Primary 1",
  "Primary 1": "Primary 2",
  "Primary 2": "Primary 3",
  "Primary 3": "Primary 4",
  "Primary 4": "Primary 5",
  "Primary 5": "Primary 6",
  "Primary 6": "Primary 7",
  "Primary 7": "Senior 1",
  "Senior 1": "Senior 2",
  "Senior 2": "Senior 3",
  "Senior 3": "Senior 4",
  "Senior 4": null,
};

export const SECTION_CLASSES: Record<string, string[]> = {
  head_nursery: ["Baby Class", "Kindergarten I", "Kindergarten II", "Nursery"],
  head_primary: [
    "Primary 1",
    "Primary 2",
    "Primary 3",
    "Primary 4",
    "Primary 5",
    "Primary 6",
    "Primary 7",
  ],
  head_secondary: ["Senior 1", "Senior 2", "Senior 3", "Senior 4"],
};

const NURSERY_CLASSES = new Set(["Baby Class", "Kindergarten I", "Kindergarten II", "Nursery"]);
const SENIOR_2_STREAMS = new Set(["A1", "A2", "B1", "B2"]);

export function classHasStreams(className: string): boolean {
  return !NURSERY_CLASSES.has(className);
}

export function resolveNextStream(
  fromClass: string,
  currentStream: string | null | undefined,
  toClass: string,
): string | null {
  if (!classHasStreams(toClass)) return null;

  const clean = (currentStream || "").trim().toUpperCase();

  if (toClass === "Senior 2") {
    if (SENIOR_2_STREAMS.has(clean)) return clean;
    if (clean === "B") return "B1";
    return "A1";
  }

  if (fromClass === "Senior 2" && toClass === "Senior 3") {
    if (clean === "B1" || clean === "B2" || clean === "B") return "B";
    return "A";
  }

  if (clean === "B" || clean === "B1" || clean === "B2") return "B";
  return "A";
}

export type ProgressionOutcome =
  | { action: "graduate"; fromClass: string }
  | { action: "promote"; fromClass: string; nextClass: string; nextStream: string | null }
  | { action: "skip"; fromClass: string };

export function getProgressionOutcome(
  studentClass: string,
  studentStream: string | null | undefined,
): ProgressionOutcome {
  const trimmed = (studentClass || "").trim();
  if (!(trimmed in NEXT_CLASS_MAP)) {
    return { action: "skip", fromClass: trimmed };
  }
  const nextClass = NEXT_CLASS_MAP[trimmed];
  if (nextClass === null) {
    return { action: "graduate", fromClass: trimmed };
  }
  return {
    action: "promote",
    fromClass: trimmed,
    nextClass,
    nextStream: resolveNextStream(trimmed, studentStream, nextClass),
  };
}

export function parseAcademicYearStart(yearName: string): number | null {
  const match = /^(\d{4})-(\d{4})$/.exec((yearName || "").trim());
  return match ? Number(match[1]) : null;
}

export function isForwardYearTransition(fromYear: string, toYear: string): boolean {
  const fromStart = parseAcademicYearStart(fromYear);
  const toStart = parseAcademicYearStart(toYear);
  if (fromStart === null || toStart === null) return false;
  return toStart > fromStart;
}

export function isStudentVisibleToHead(
  role: string,
  studentClass: string,
  isGraduated: boolean,
): boolean {
  if (isGraduated) return false;
  const allowed = SECTION_CLASSES[role];
  if (!allowed) return false;
  return allowed.includes(studentClass);
}

export function isParentAccessAllowed(isGraduated: boolean): boolean {
  return !isGraduated;
}