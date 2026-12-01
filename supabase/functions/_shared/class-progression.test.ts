import { describe, expect, test } from "bun:test";
import {
  getProgressionOutcome,
  isForwardYearTransition,
  isParentAccessAllowed,
  isStudentVisibleToHead,
} from "./class-progression.ts";

describe("class progression rules", () => {
  test("Senior 1 promotes to Senior 2 and maps A/B to A1/B1", () => {
    expect(getProgressionOutcome("Senior 1", "A")).toEqual({
      action: "promote",
      fromClass: "Senior 1",
      nextClass: "Senior 2",
      nextStream: "A1",
    });
    expect(getProgressionOutcome("Senior 1", "B")).toEqual({
      action: "promote",
      fromClass: "Senior 1",
      nextClass: "Senior 2",
      nextStream: "B1",
    });
  });

  test("Senior 2 promotes to Senior 3 and collapses A1/A2->A, B1/B2->B", () => {
    expect(getProgressionOutcome("Senior 2", "A2")).toEqual({
      action: "promote",
      fromClass: "Senior 2",
      nextClass: "Senior 3",
      nextStream: "A",
    });
    expect(getProgressionOutcome("Senior 2", "B2")).toEqual({
      action: "promote",
      fromClass: "Senior 2",
      nextClass: "Senior 3",
      nextStream: "B",
    });
  });

  test("Senior 4 graduates instead of promoting", () => {
    expect(getProgressionOutcome("Senior 4", "A")).toEqual({
      action: "graduate",
      fromClass: "Senior 4",
    });
  });

  test("Nursery Baby Class moves to Kindergarten I leaving Baby Class empty until new admissions", () => {
    expect(getProgressionOutcome("Baby Class", null)).toEqual({
      action: "promote",
      fromClass: "Baby Class",
      nextClass: "Kindergarten I",
      nextStream: null,
    });
    expect(getProgressionOutcome("Kindergarten II", null)).toEqual({
      action: "promote",
      fromClass: "Kindergarten II",
      nextClass: "Primary 1",
      nextStream: "A",
    });
  });

  test("Primary 7 moves to Senior 1 preserving stream", () => {
    expect(getProgressionOutcome("Primary 7", "B")).toEqual({
      action: "promote",
      fromClass: "Primary 7",
      nextClass: "Senior 1",
      nextStream: "B",
    });
  });

  test("Graduated Senior 4 parents lose login access", () => {
    expect(isParentAccessAllowed(true)).toBe(false);
    expect(isParentAccessAllowed(false)).toBe(true);
  });

  test("Heads of School lose access to students who move out of their section or graduate", () => {
    // Kindergarten II -> Primary 1: Nursery head no longer sees them, Primary head does
    expect(isStudentVisibleToHead("head_nursery", "Primary 1", false)).toBe(false);
    expect(isStudentVisibleToHead("head_primary", "Primary 1", false)).toBe(true);

    // Primary 7 -> Senior 1: Primary head no longer sees them, Secondary head does
    expect(isStudentVisibleToHead("head_primary", "Senior 1", false)).toBe(false);
    expect(isStudentVisibleToHead("head_secondary", "Senior 1", false)).toBe(true);

    // Senior 4 graduated: Secondary head no longer manages them
    expect(isStudentVisibleToHead("head_secondary", "Senior 4", true)).toBe(false);
  });

  test("Forward year transition detects 2025-2026 -> 2026-2027", () => {
    expect(isForwardYearTransition("2025-2026", "2026-2027")).toBe(true);
    expect(isForwardYearTransition("2026-2027", "2025-2026")).toBe(false);
    expect(isForwardYearTransition("2025-2026", "2025-2026")).toBe(false);
  });
});