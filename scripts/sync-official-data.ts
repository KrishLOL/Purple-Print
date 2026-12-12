import { appendFileSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import {
  CALENDAR_SUBJECT_CODES,
  ENGINEERING_PREFIXES,
  calendarSubjectUrl,
  findCalendarCourse,
  parseCalendarSubjectPage,
  siteAntirequisites,
  sitePrerequisites,
  type CalendarCourse,
} from "../lib/official-data/calendar";
import { MIN_ROSTER_LINES, ROSTERS, facultyTitleKey, findOnRoster, rosterLines, type RosterMatch } from "../lib/official-data/rosters";
import { removeProfessor, setCourseField, setProfessorTitle } from "../lib/official-data/seed-files";
import { collectAcronyms, isMinorTitleVariant, requirementKey, titleCase, titleKey } from "../lib/official-data/text";
import { FIRST_YEAR_COURSES } from "../prisma/seed-data/first-year-courses";
import { REAL_PROFESSORS } from "../prisma/seed-data/professors";
import { SHARED_COURSES } from "../prisma/seed-data/shared-courses";
import { UPPER_YEAR_COURSES } from "../prisma/seed-data/upper-year-courses";

/**
 * Checks the seeded course and professor data against Western's official
 * sources and, with --write, updates the seed files to match:
 *
 * - Courses: title, prerequisites (with corequisites) and antirequisites,
 *   against each subject's page in the Academic Calendar.
 * - Professors: title, and whether they are still listed, against the
 *   department faculty rosters.
 *
 * Changes a person should decide on are reported, not applied: a course that
 * is no longer in the calendar (it may carry reviews), new engineering
 * courses (they need a discipline, year and description), and anything when
 * a source failed to load or parsed suspiciously small.
 *
 * Usage:
 *   pnpm sync:data                     # report only
 *   pnpm sync:data --write             # also edit prisma/seed-data/*.ts
 *   pnpm sync:data --write --report sync-report.md
 *
 * Runs yearly from .github/workflows/sync-official-data.yml, which opens a
 * pull request with the edits; merging it reseeds production.
 */

const ROOT = path.resolve(__dirname, "..");
const SEED_DIR = path.join(ROOT, "prisma/seed-data");
const COURSE_FILES = ["first-year-courses.ts", "shared-courses.ts", "upper-year-courses.ts"];
const PROFESSOR_FILE = "professors.ts";

/**
 * Official titles that were reviewed and are deliberately written differently
 * on the site. While the roster still says exactly this, the site's title is
 * left alone; once the roster changes, the new title is proposed as usual.
 */
const REVIEWED_TITLES: Record<string, string> = {
  // "(on admin leave)" is personal; the chair role is on leave with it.
  "amarjeet-bassi": "Professor and Chair (on admin leave)",
  // A volunteer IEEE chapter role, not a university appointment.
  "elvis-chen": "Assistant Professor/Chair of IEEE EMBS, London Chapter",
};

/** Abort professor removals if more than this share would go at once. */
const MAX_REMOVAL_SHARE = 0.1;

const args = process.argv.slice(2);
const WRITE = args.includes("--write");
const reportIndex = args.indexOf("--report");
const REPORT_PATH = reportIndex >= 0 ? args[reportIndex + 1] : null;

type SiteCourse = { code: string; title: string; prerequisites: string; antirequisites: string };

async function fetchText(url: string): Promise<string> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(url, {
        headers: { "User-Agent": "Mozilla/5.0 (compatible; course-data-sync)" },
        signal: AbortSignal.timeout(30_000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.text();
    } catch (error) {
      lastError = error;
      await new Promise((r) => setTimeout(r, 2000 * attempt));
    }
  }
  throw new Error(`${url}: ${lastError instanceof Error ? lastError.message : String(lastError)}`);
}

function siteCourses(): SiteCourse[] {
  return [...FIRST_YEAR_COURSES, ...SHARED_COURSES, ...Object.values(UPPER_YEAR_COURSES).flat()];
}

function md(s: string): string {
  return s.replace(/\|/g, "\\|");
}

async function main() {
  const report: string[] = [];
  const applied: string[] = [];
  const review: string[] = [];
  const problems: string[] = [];

  const files: Record<string, string> = {};
  for (const file of [...COURSE_FILES, PROFESSOR_FILE]) files[file] = readFileSync(path.join(SEED_DIR, file), "utf8");

  // ---- Courses ---------------------------------------------------------
  const courses = siteCourses();
  const prefixes = [...new Set([...courses.map((c) => c.code.split(" ")[0]), ...ENGINEERING_PREFIXES])].sort();
  const calendar = new Map<string, CalendarCourse>();
  const loadedPrefixes = new Set<string>();

  for (const prefix of prefixes) {
    const subject = CALENDAR_SUBJECT_CODES[prefix];
    if (!subject) {
      problems.push(`No Academic Calendar subject is mapped for the \`${prefix}\` prefix (add it to CALENDAR_SUBJECT_CODES in lib/official-data/calendar.ts).`);
      continue;
    }
    try {
      const parsed = parseCalendarSubjectPage(await fetchText(calendarSubjectUrl(subject)));
      if (parsed.length === 0) throw new Error("no courses found on the page");
      for (const course of parsed) if (!calendar.has(course.code)) calendar.set(course.code, course);
      loadedPrefixes.add(prefix);
    } catch (error) {
      problems.push(`Could not load the ${subject} calendar page, so its courses were not checked: ${error instanceof Error ? error.message : error}`);
    }
  }

  // Course-code prefixes ("MME", "CBE") are acronyms in calendar titles too.
  const acronyms = collectAcronyms([...courses.map((c) => c.title), ...prefixes]);
  const changedCourses = new Set<string>();

  for (const course of courses) {
    const prefix = course.code.split(" ")[0];
    if (!loadedPrefixes.has(prefix)) continue;
    const official = findCalendarCourse(course.code, calendar);
    if (!official) {
      review.push(`**${course.code}** (${course.title}) is no longer in the Academic Calendar. Check whether it was renumbered or retired before removing it, since it may have reviews.`);
      continue;
    }

    const updates: Array<["title" | "prerequisites" | "antirequisites", string, string]> = [];
    if (titleKey(course.title) !== titleKey(official.title) && !isMinorTitleVariant(course.title, official.title)) updates.push(["title", course.title, titleCase(official.title, acronyms)]);
    const pre = sitePrerequisites(official);
    if (requirementKey(course.prerequisites) !== requirementKey(pre)) updates.push(["prerequisites", course.prerequisites, pre]);
    const anti = siteAntirequisites(official);
    if (requirementKey(course.antirequisites) !== requirementKey(anti)) updates.push(["antirequisites", course.antirequisites, anti]);

    for (const [field, before, after] of updates) {
      let edits = 0;
      for (const file of COURSE_FILES) {
        const result = setCourseField(files[file], course.code, field, after);
        files[file] = result.source;
        edits += result.count;
      }
      if (edits === 0) {
        problems.push(`Could not find the \`${field}\` of ${course.code} in the seed files to update it.`);
        continue;
      }
      changedCourses.add(course.code);
      applied.push(`| ${course.code} | ${field} | ${md(before)} | ${md(after)} |`);
    }
  }

  const siteNumbers = new Set(courses.map((c) => `${c.code.split(" ")[0]} ${c.code.match(/\d{4}/)?.[0]}`));
  const newCourses = [...calendar.values()].filter((c) => {
    const prefix = c.code.split(" ")[0];
    return ENGINEERING_PREFIXES.includes(prefix) && loadedPrefixes.has(prefix) && !siteNumbers.has(`${prefix} ${c.number.slice(0, 4)}`);
  });

  // ---- Professors ------------------------------------------------------
  const rosterPages = new Map<string, string[]>();
  for (const roster of ROSTERS) {
    try {
      const lines = rosterLines(await fetchText(roster.url));
      if (lines.length < MIN_ROSTER_LINES) throw new Error(`only ${lines.length} lines of text, the page layout may have changed`);
      rosterPages.set(roster.id, lines);
    } catch (error) {
      problems.push(`Could not load the ${roster.label} faculty roster: ${error instanceof Error ? error.message : error}`);
    }
  }
  const allRostersLoaded = rosterPages.size === ROSTERS.length;

  const missing: typeof REAL_PROFESSORS = [];
  const professorChanges: string[] = [];
  for (const prof of REAL_PROFESSORS) {
    const matches = ROSTERS.flatMap((r) => {
      const lines = rosterPages.get(r.id);
      const m = lines && findOnRoster(lines, r.id, prof.firstName, prof.lastName);
      return m ? [m] : [];
    });
    if (matches.length === 0) {
      missing.push(prof);
      continue;
    }
    const agrees = (m: RosterMatch) => facultyTitleKey(m.title) === facultyTitleKey(prof.title) || REVIEWED_TITLES[prof.slug] === m.title;
    if (matches.some(agrees)) continue;
    // Prefer the strongest name match, then a regular appointment over an
    // adjunct one, then the roster order (home departments first).
    const best = [...matches].sort((a, b) => b.score - a.score || Number(/adjunct/i.test(a.title)) - Number(/adjunct/i.test(b.title)))[0];
    const result = setProfessorTitle(files[PROFESSOR_FILE], prof.slug, best.title);
    if (result.count === 0) {
      problems.push(`Could not find ${prof.slug} in ${PROFESSOR_FILE} to update the title.`);
      continue;
    }
    files[PROFESSOR_FILE] = result.source;
    professorChanges.push(`| ${prof.firstName} ${prof.lastName} | title | ${md(prof.title)} | ${md(best.title)} (${best.rosterId} roster: "${md(best.nameLine)}") |`);
  }

  if (missing.length > 0) {
    const tooMany = missing.length > REAL_PROFESSORS.length * MAX_REMOVAL_SHARE;
    if (!allRostersLoaded || tooMany) {
      const why = !allRostersLoaded ? "not every roster loaded" : `${missing.length} of ${REAL_PROFESSORS.length} would go at once, which looks like a page layout change rather than real departures`;
      review.push(`Not found on any roster, but **not removed** because ${why}: ${missing.map((p) => `${p.firstName} ${p.lastName}`).join(", ")}.`);
    } else {
      for (const prof of missing) {
        const result = removeProfessor(files[PROFESSOR_FILE], prof.slug);
        files[PROFESSOR_FILE] = result.source;
        if (result.count) professorChanges.push(`| ${prof.firstName} ${prof.lastName} | removed | ${md(prof.title)} | No longer on any official roster. Their reviews stay up without a professor link. |`);
      }
    }
  }

  // ---- Write and report --------------------------------------------------
  const changed = applied.length + professorChanges.length > 0;
  if (WRITE && changed) {
    for (const [file, source] of Object.entries(files)) writeFileSync(path.join(SEED_DIR, file), source);
  }

  const today = new Date().toISOString().slice(0, 10);
  report.push(`## Official data check, ${today}`, "");
  report.push(
    `Checked ${courses.length} courses against the [Western Academic Calendar](https://www.westerncalendar.uwo.ca) and ${REAL_PROFESSORS.length} professors against ${rosterPages.size} of ${ROSTERS.length} official faculty rosters.`,
    "",
  );
  if (applied.length) {
    report.push(`### Course updates (${changedCourses.size} courses)`, "", "| Course | Field | Was | Now |", "| --- | --- | --- | --- |", ...applied, "");
  }
  if (professorChanges.length) {
    report.push(`### Professor updates (${professorChanges.length})`, "", "| Professor | Change | Was | Now |", "| --- | --- | --- | --- |", ...professorChanges, "");
  }
  if (newCourses.length) {
    review.push(
      [
        `${newCourses.length} engineering course${newCourses.length === 1 ? " is" : "s are"} in the calendar but not on the site. Add any worth reviewing to prisma/seed-data with a discipline, year and description.`,
        "",
        "  <details><summary>Show the list</summary>",
        "",
        ...newCourses.map((c) => `  - ${c.code} ${md(titleCase(c.title, acronyms))}`),
        "",
        "  </details>",
      ].join("\n"),
    );
  }
  if (review.length) report.push("### Needs a decision", "", ...review.map((r) => `- ${r}`), "");
  if (problems.length) report.push("### Problems", "", ...problems.map((p) => `- ${p}`), "");
  if (!changed && !review.length && !problems.length) report.push("Everything matches. No changes needed.", "");

  const text = report.join("\n");
  if (REPORT_PATH) writeFileSync(REPORT_PATH, text);
  console.log(text);
  if (!WRITE && changed) console.log("Run again with --write to apply these changes.");

  if (process.env.GITHUB_OUTPUT) {
    appendFileSync(process.env.GITHUB_OUTPUT, `changed=${changed}\nneeds_review=${review.length + problems.length > 0}\n`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
