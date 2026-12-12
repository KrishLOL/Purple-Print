import { fold, htmlToLines } from "./text";

/**
 * Official Western faculty listings the professor seed is checked against.
 * Every page lists each person as a name line followed directly by a title
 * line ("Andrea Soddu" / "Associate Professor", "Zhifeng Ding" / "Position:
 * Professor", "M.D. Naish" / "Associate Professor and Director, ..., Ph.D.,
 * P.Eng.").
 */
export const ROSTERS = [
  { id: "electrical", label: "Electrical & Computer Engineering", url: "https://www.eng.uwo.ca/electrical/people/faculty/index.html" },
  { id: "mechanical", label: "Mechanical & Materials Engineering", url: "https://www.eng.uwo.ca/mechanical/people/faculty.html" },
  { id: "civil", label: "Civil & Environmental Engineering", url: "https://www.eng.uwo.ca/civil/people/faculty.html" },
  { id: "chemical", label: "Chemical & Biochemical Engineering", url: "https://www.eng.uwo.ca/chemical/people/faculty.html" },
  { id: "physics", label: "Physics & Astronomy", url: "https://www.physics.uwo.ca/people/faculty/index.html" },
  { id: "physics-emeritus", label: "Physics & Astronomy (emeritus)", url: "https://www.physics.uwo.ca/people/faculty/emeritus_faculty.html" },
  { id: "chemistry", label: "Chemistry", url: "https://www.uwo.ca/chem/people/faculty/index.html" },
] as const;

export type RosterId = (typeof ROSTERS)[number]["id"];

/** A page that parses to fewer lines than this is treated as a failed load. */
export const MIN_ROSTER_LINES = 150;

export type RosterMatch = { rosterId: string; nameLine: string; title: string };

const CREDENTIAL = /^(ph\.? ?d|p\.? ?eng|m\.?(a|sc|eng|esc|d|ba)|b\.?(a|sc|eng|esc)|d\.?phil|fcae|frsc|fasme|fieee|fcsce|feic|fcic|fcsme|peng|cchem|rpp)\.?$/i;

/** The visible title, without "Position:" or trailing degrees/designations. */
export function cleanRosterTitle(raw: string): string {
  const parts = raw
    .replace(/^position:\s*/i, "")
    .split(/,\s*/)
    .map((p) => p.trim());
  while (parts.length > 1 && CREDENTIAL.test(parts[parts.length - 1])) parts.pop();
  return parts.join(", ").trim();
}

function nameTokens(s: string): string[] {
  return fold(s)
    .replace(/[^a-z.\s'-]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
}

/**
 * How well a roster name line matches a person, or 0 for no match.
 * The line's name part (before any ", Ph.D.") must end with the full last
 * name and start with the first name (3), a name it is a prefix of, such as
 * "Jeff" for "Jeffrey" (2), or initials that include the first name's, such
 * as "J." or "M.D." (1).
 */
export function nameMatchScore(line: string, firstName: string, lastName: string): number {
  let namePart = line.split(",")[0];
  // "Yili (Kelly) Tang": a preferred name in brackets counts as a given name.
  const preferred = namePart.match(/\(([^)]+)\)/)?.[1];
  namePart = namePart.replace(/\([^)]*\)/g, " ");
  const tokens = nameTokens(namePart);
  // "Ana Luisa Trejos Ph.D. P.Eng." puts degrees after the name with no comma.
  while (tokens.length > 1 && CREDENTIAL.test(tokens[tokens.length - 1])) tokens.pop();
  const last = nameTokens(lastName);
  if (tokens.length < last.length + 1 || tokens.length > last.length + 3) return 0;
  const tail = tokens.slice(tokens.length - last.length);
  if (tail.join(" ") !== last.join(" ")) return 0;
  const first = fold(firstName).replace(/[^a-z]/g, "");
  if (!first) return 0;
  const candidates = [tokens[0], ...(preferred ? nameTokens(preferred).slice(0, 1) : [])];
  return Math.max(...candidates.map((token) => givenNameScore(token, first)));
}

function givenNameScore(token: string, first: string): number {
  const given = token.replace(/[^a-z.]/g, "");
  const givenLetters = given.replace(/\./g, "");
  if (!givenLetters) return 0;
  if (givenLetters === first) return 3;
  if (!given.includes(".") && givenLetters.length >= 3 && (first.startsWith(givenLetters) || givenLetters.startsWith(first))) return 2;
  // Initials ("M.D.", "O.R."): any of them may be the name the site uses.
  if (given.includes(".") && givenLetters.includes(first[0])) return 1;
  return 0;
}

/** Best-matching entry for a person on one roster page's lines, if any. */
export function findOnRoster(lines: string[], rosterId: string, firstName: string, lastName: string): (RosterMatch & { score: number }) | null {
  let best: (RosterMatch & { score: number }) | null = null;
  for (let i = 0; i < lines.length - 1; i++) {
    const score = nameMatchScore(lines[i], firstName, lastName);
    if (score === 0 || (best && best.score >= score)) continue;
    const title = cleanRosterTitle(lines[i + 1]);
    // A real entry's next line is a title, not another heading or contact detail.
    if (!/professor|lecturer|instructor|chair|dean|director|scientist|emerit/i.test(title)) continue;
    best = { rosterId, nameLine: lines[i], title, score };
  }
  return best;
}

export function rosterLines(html: string): string[] {
  return htmlToLines(html);
}

/**
 * Comparison key for faculty titles. The site writes "Professor; Associate
 * Chair" where a roster may say "Professor and Associate Chair", and leave
 * notes such as "(on leave)" are personal details the site leaves out, so
 * both are ignored, as are word order and the "Tier 1/2" label on research
 * chairs.
 */
export function facultyTitleKey(title: string): string {
  return fold(title)
    .replace(/\./g, "")
    .replace(/\bcrc\b/g, "canada research chair")
    .replace(/\((on [^)]*leave[^)]*|sabbatical[^)]*)\)/g, " ")
    .replace(/\btier [12]\b/g, " ")
    .replace(/[^a-z0-9]+/g, " ")
    .split(" ")
    .filter((w) => w && w !== "and" && w !== "the" && w !== "of" && w !== "in")
    .sort()
    .join(" ");
}
