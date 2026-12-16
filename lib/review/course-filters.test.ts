import { describe, expect, it } from "vitest";
import {
  buildMemberships,
  courseMatchesFilters,
  disciplinesOfferingDoubleDegree,
  EMPTY_COURSE_FILTERS,
  type FilterableCourse,
} from "./course-filters";

function course(
  code: string,
  yearLevel: number,
  own: { slug: string | null; combined?: boolean },
  slots: { yearLevel: number; disciplineSlug: string; overlaySlug: string | null }[] = [],
): FilterableCourse {
  return {
    id: code,
    code,
    title: code,
    yearLevel,
    memberships: buildMemberships(
      { yearLevel, disciplineSlug: own.slug, disciplineIsCombined: own.combined ?? false },
      slots,
    ),
  };
}

const ece = course("ECE 2277A/B", 2, { slug: "electrical" }, [
  { yearLevel: 2, disciplineSlug: "electrical", overlaySlug: null },
  { yearLevel: 3, disciplineSlug: "electrical", overlaySlug: "aise" },
]);
const aise = course("AISE 3309A/B", 3, { slug: "aise", combined: true }, [
  { yearLevel: 3, disciplineSlug: "electrical", overlaySlug: "aise" },
  { yearLevel: 3, disciplineSlug: "mechanical", overlaySlug: "aise" },
]);
const shared = course("NMM 2270A/B", 2, { slug: null }, [
  { yearLevel: 2, disciplineSlug: "electrical", overlaySlug: null },
  { yearLevel: 2, disciplineSlug: "mechanical", overlaySlug: null },
]);
const mme = course("MME 2202A/B", 2, { slug: "mechanical" });
const all = [ece, aise, shared, mme];

function filter(f: Partial<typeof EMPTY_COURSE_FILTERS>) {
  return all.filter((c) => courseMatchesFilters(c, { ...EMPTY_COURSE_FILTERS, ...f })).map((c) => c.code);
}

describe("courseMatchesFilters", () => {
  it("matches everything with no filters", () => {
    expect(filter({})).toEqual(all.map((c) => c.code));
  });

  it("filters by catalogue year alone", () => {
    expect(filter({ year: 3 })).toEqual(["AISE 3309A/B"]);
  });

  it("includes shared courses that sit in a discipline's progression", () => {
    expect(filter({ discipline: "mechanical" })).toEqual(["NMM 2270A/B", "MME 2202A/B"]);
  });

  it("leaves double-degree-only placements out of the standalone program", () => {
    expect(filter({ discipline: "electrical", year: 3 })).toEqual([]);
  });

  it("shows a double degree across every base discipline", () => {
    expect(filter({ doubleDegree: "aise" })).toEqual(["ECE 2277A/B", "AISE 3309A/B"]);
  });

  it("uses the double degree's own year for a course", () => {
    expect(filter({ discipline: "electrical", doubleDegree: "aise", year: 3 })).toEqual([
      "ECE 2277A/B",
      "AISE 3309A/B",
    ]);
  });

  it("narrows a double degree to one base discipline", () => {
    expect(filter({ discipline: "mechanical", doubleDegree: "aise" })).toEqual(["AISE 3309A/B"]);
  });
});

describe("disciplinesOfferingDoubleDegree", () => {
  it("lists the base disciplines from the progression slots", () => {
    expect([...disciplinesOfferingDoubleDegree(all, "aise")].sort()).toEqual(["electrical", "mechanical"]);
  });
});
