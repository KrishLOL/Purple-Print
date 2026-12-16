/**
 * Narrowing the "Which course?" step of the review wizard by discipline,
 * year and double degree, so a student can browse their own program instead
 * of searching by code every time.
 *
 * A course can belong to more than one program: an ECE course is in
 * Electrical's own catalogue, and also sits in the Electrical + AISE 5-year
 * sequence (often in a different year). Each of those placements is a
 * `CourseMembership`, built from the course's own discipline plus every
 * progression slot it fills.
 */

export type CourseMembership = {
  /** Core discipline slug, or null for a course owned by a double degree (AISE, BME). */
  base: string | null;
  /** Double-degree slug ("aise", "biomedical") or null for a standalone program. */
  overlay: string | null;
  year: number;
};

export type FilterableCourse = {
  id: string;
  code: string;
  title: string;
  yearLevel: number;
  memberships: CourseMembership[];
};

export type CourseFilters = {
  /** Core discipline slug, or "" for any. */
  discipline: string;
  /** 1-5, or null for any. */
  year: number | null;
  /** Double-degree slug, or "" for none. */
  doubleDegree: string;
};

export const EMPTY_COURSE_FILTERS: CourseFilters = { discipline: "", year: null, doubleDegree: "" };

export function hasActiveFilters(filters: CourseFilters): boolean {
  return Boolean(filters.discipline || filters.year || filters.doubleDegree);
}

type SlotLike = {
  yearLevel: number;
  disciplineSlug: string;
  overlaySlug: string | null;
};

/** One membership for the course's own discipline, plus one per progression slot. */
export function buildMemberships(
  course: { yearLevel: number; disciplineSlug: string | null; disciplineIsCombined: boolean },
  slots: SlotLike[],
): CourseMembership[] {
  const memberships: CourseMembership[] = [];
  const seen = new Set<string>();
  const add = (m: CourseMembership) => {
    const key = `${m.base}|${m.overlay}|${m.year}`;
    if (seen.has(key)) return;
    seen.add(key);
    memberships.push(m);
  };

  if (course.disciplineSlug) {
    add(
      course.disciplineIsCombined
        ? { base: null, overlay: course.disciplineSlug, year: course.yearLevel }
        : { base: course.disciplineSlug, overlay: null, year: course.yearLevel },
    );
  }
  for (const slot of slots) {
    add({ base: slot.disciplineSlug, overlay: slot.overlaySlug, year: slot.yearLevel });
  }
  return memberships;
}

function membershipMatches(m: CourseMembership, filters: CourseFilters): boolean {
  if (filters.year && m.year !== filters.year) return false;

  if (filters.doubleDegree) {
    if (m.overlay !== filters.doubleDegree) return false;
    // A course owned by the double degree itself (e.g. AISE 3309) is part of
    // that degree whichever discipline it's paired with.
    if (filters.discipline && m.base !== null && m.base !== filters.discipline) return false;
    return true;
  }

  return m.overlay === null && m.base === filters.discipline;
}

export function courseMatchesFilters(course: FilterableCourse, filters: CourseFilters): boolean {
  if (!filters.discipline && !filters.doubleDegree) {
    // Year on its own: go by the course's catalogue year (the first digit of its number).
    return !filters.year || course.yearLevel === filters.year;
  }
  return course.memberships.some((m) => membershipMatches(m, filters));
}

export function courseMatchesQuery(course: { code: string; title: string }, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return course.code.toLowerCase().includes(q) || course.title.toLowerCase().includes(q);
}

/** Core disciplines that offer a given double degree, from the progression data. */
export function disciplinesOfferingDoubleDegree(courses: FilterableCourse[], doubleDegree: string): Set<string> {
  const slugs = new Set<string>();
  for (const course of courses) {
    for (const m of course.memberships) {
      if (m.overlay === doubleDegree && m.base) slugs.add(m.base);
    }
  }
  return slugs;
}
