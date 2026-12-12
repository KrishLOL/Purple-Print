import { abbreviateCourseRefs, htmlToText, SUBJECT_PREFIXES } from "./text";

export type CalendarCourse = {
  /** Site-style code, e.g. "ES 1036A/B". */
  code: string;
  /** Calendar subject name, e.g. "Engineering Science". */
  subjectName: string;
  /** Course number with its suffix, e.g. "1036A/B". */
  number: string;
  /** Title as the calendar prints it (all caps). */
  title: string;
  prerequisites: string | null;
  antirequisites: string | null;
  corequisites: string | null;
  /** The calendar labels the corequisites "Pre-or Corequisite(s)". */
  preOrCorequisite: boolean;
};

/**
 * Parses one subject page of Western's Academic Calendar
 * (westerncalendar.uwo.ca/Courses.cfm?Subject=...). Each course is a panel
 * whose heading reads "<Subject name> <number> <TITLE>", followed by labelled
 * sections ("Prerequisite(s):", "Antirequisite(s):", "Corequisite(s):").
 */
export function parseCalendarSubjectPage(html: string): CalendarCourse[] {
  const courses: CalendarCourse[] = [];
  const panel = /<h4 class="courseTitleNoBlueLink">([\s\S]*?)<\/h4>([\s\S]*?)Course Weight/g;

  for (const match of html.matchAll(panel)) {
    const heading = htmlToText(match[1].replace(/<a\b[\s\S]*?<\/a>/g, ""));
    const parts = heading.match(/^(.+?) (\d{4}[A-Z]?(?:\/[A-Z])*) (.+)$/);
    if (!parts) continue;
    const [, subjectName, number, title] = parts;
    const body = match[2];

    const section = (label: string): string | null => {
      const found = body.match(new RegExp(`<strong>${label}\\(s\\):</strong>([\\s\\S]*?)</div>`));
      if (!found) return null;
      // The calendar puts a space before punctuation that follows a link.
      const text = htmlToText(found[1]).replace(/\s+([.,;:)])/g, "$1");
      return text || null;
    };

    const prefix = SUBJECT_PREFIXES[subjectName] ?? subjectName;
    courses.push({
      code: `${prefix} ${number}`,
      subjectName,
      number,
      title,
      prerequisites: section("Prerequisite"),
      antirequisites: section("Antirequisite"),
      corequisites: section("Corequisite"),
      preOrCorequisite: /Pre-or[\s-]*<strong>Corequisite\(s\):/i.test(body),
    });
  }
  return courses;
}

/**
 * Calendar requirement text in the site's house style: course references
 * abbreviated, link spacing tidied ("( ES 1036A/B" → "(ES 1036A/B"), and the
 * corequisite labels written the way the rest of the seed data writes them.
 */
export function tidyRequirement(text: string): string {
  return abbreviateCourseRefs(text)
    .replace(/([([])\s+/g, "$1")
    .replace(/\s+([)\]])/g, "$1")
    .replace(/\b(or|and) \1\b/g, "$1")
    .replace(/([A-Za-z])(\d{4}[A-Z]?\b)/g, "$1 $2")
    .replace(/\bPre-or[- ]Co-?requisite(\(s\))?:/gi, "Pre-or-corequisite:")
    .replace(/\bCo-?requisite\(s\):/g, "Corequisite:")
    // A label that follows a course code directly needs a sentence break.
    .replace(/([A-Za-z0-9/)])\s+(Corequisite:|Pre-or-corequisite:)/g, "$1. $2")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^[a-z]/, (c) => c.toUpperCase());
}

/**
 * The site keeps corequisites inside its prerequisites text
 * ("CBE 2220A/B. Corequisite: CBE 3319A/B."), so the calendar's separate
 * sections are combined the same way. Some calendar entries already state
 * the corequisite inside the prerequisite text; it is not repeated then.
 */
export function sitePrerequisites(course: Pick<CalendarCourse, "prerequisites" | "corequisites"> & { preOrCorequisite?: boolean }): string {
  const pre = course.prerequisites ? tidyRequirement(course.prerequisites) : "";
  const co = course.corequisites && !/co-?requisite/i.test(pre) ? tidyRequirement(course.corequisites) : "";
  if (!pre && !co) return "None.";
  if (!co) return pre;
  const lead = pre ? `${/[.!?]$/.test(pre) ? pre : `${pre}.`} ` : "";
  return `${lead}${course.preOrCorequisite ? "Pre-or-corequisite" : "Corequisite"}: ${co}`;
}

export function siteAntirequisites(course: Pick<CalendarCourse, "antirequisites">): string {
  return course.antirequisites ? tidyRequirement(course.antirequisites) : "None.";
}

/** "1412A", "1412A/B" and "1412" all share the number 1412. */
export function courseNumber(code: string): string | null {
  return code.match(/\b(\d{4})/)?.[1] ?? null;
}

/**
 * Finds the calendar entry for a site course: an exact code match, or else
 * the same subject and number with a different suffix (the site lists some
 * courses by the session they run in, e.g. "NMM 1412A" for "NMM 1412A/B").
 */
export function findCalendarCourse(code: string, byCode: Map<string, CalendarCourse>): CalendarCourse | undefined {
  const exact = byCode.get(code);
  if (exact) return exact;
  const prefix = code.split(" ")[0];
  const number = courseNumber(code);
  if (!number) return undefined;
  for (const course of byCode.values()) {
    if (course.code.split(" ")[0] === prefix && courseNumber(course.code) === number) return course;
  }
  return undefined;
}

/** Site course prefix → the Academic Calendar's subject code. */
export const CALENDAR_SUBJECT_CODES: Record<string, string> = {
  AISE: "AISE",
  ANATCELL: "ANATCELL",
  ANTHRO: "ANTHRO",
  BIOCHEM: "BIOCHEM",
  BIOL: "BIOLOGY",
  BME: "BME",
  BUS: "BUSINESS",
  CBE: "CBE",
  CEE: "CEE",
  CHEM: "CHEM",
  CS: "COMPSCI",
  CSD: "COMMSCI",
  DS: "DATASCI",
  EARTHSCI: "EARTHSCI",
  ECE: "ECE",
  ECON: "ECONOMIC",
  ELI: "ELI",
  ES: "ENGSCI",
  GSWS: "GSWS",
  HIST: "HISTORY",
  HS: "HEALTSCI",
  IE: "IE",
  KIN: "KINESIOL",
  Law: "LAW",
  MATH: "MATH",
  MBP: "MEDBIO",
  MEDSCI: "MEDSCIEN",
  MME: "MME",
  MSE: "MSE",
  NMM: "NMM",
  PHIL: "PHILOSOP",
  PHYS: "PHYSICS",
  PHYSIOL: "PHYSIOL",
  POLISCI: "POLISCI",
  PSYCH: "PSYCHOL",
  RELSTUD: "RELSTUD",
  SE: "SE",
  SOC: "SOCIOLOG",
  SS: "STATS",
  WRIT: "WRITING",
};

/** Subjects owned by the Faculty of Engineering: new courses here are worth reporting. */
export const ENGINEERING_PREFIXES = ["AISE", "BME", "CBE", "CEE", "ECE", "ELI", "ES", "IE", "MME", "MSE", "NMM", "SE"];

export function calendarSubjectUrl(subjectCode: string): string {
  return `https://www.westerncalendar.uwo.ca/Courses.cfm?Subject=${encodeURIComponent(subjectCode)}&SelectedCalendar=Live&ArchiveID=`;
}
