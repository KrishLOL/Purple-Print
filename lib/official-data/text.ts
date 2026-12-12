/**
 * Text helpers shared by the official-data sync (see
 * scripts/sync-official-data.ts): turning fetched HTML into plain lines, and
 * normalizing course and title text so the comparison is about meaning rather
 * than formatting.
 */

const ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  ndash: "–",
  mdash: "—",
  rsquo: "’",
  lsquo: "‘",
  rdquo: "”",
  ldquo: "“",
  hellip: "…",
};

export function decodeEntities(s: string): string {
  return s.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (match, code: string) => {
    if (code[0] === "#") {
      const n = code[1].toLowerCase() === "x" ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
      return Number.isFinite(n) ? String.fromCodePoint(n) : match;
    }
    return ENTITIES[code.toLowerCase()] ?? match;
  });
}

/** Strips tags and collapses whitespace: the visible text of an HTML fragment. */
export function htmlToText(html: string): string {
  return decodeEntities(html.replace(/<[^>]+>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
}

/** Visible text of a page, one non-empty line per block, scripts and styles removed. */
export function htmlToLines(html: string): string[] {
  const withoutCode = html.replace(/<(script|style|noscript)\b[\s\S]*?<\/\1>/gi, " ");
  return decodeEntities(withoutCode.replace(/<[^>]+>/g, "\n"))
    .split("\n")
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter(Boolean);
}

/** Lowercase ASCII with accents removed, for name matching. */
export function fold(s: string): string {
  return s
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
}

/**
 * Calendar subject names (and the misspellings the calendar itself has
 * been seen to use) mapped to the short prefixes the site writes course codes with.
 * Longer names must win over shorter ones they contain ("Applied
 * Mathematics" before "Mathematics"), which `abbreviateCourseRefs` handles by
 * sorting.
 */
export const SUBJECT_PREFIXES: Record<string, string> = {
  "Artificial Intelligence Systems Engineering": "AISE",
  "Anatomy and Cell Biology": "ANATCELL",
  Anthropology: "ANTHRO",
  "Applied Mathematics": "Applied MATH",
  Biochemistry: "BIOCHEM",
  Biology: "BIOL",
  "Biomedical Engineering": "BME",
  "Business Administration": "BUS",
  "Chemical and Biochemical Engineering": "CBE",
  "Civil and Environmental Engineering": "CEE",
  Chemistry: "CHEM",
  "Computer Science": "CS",
  "Communication Sciences and Disorders": "CSD",
  "Data Science": "DS",
  "Earth Sciences": "EARTHSCI",
  "Electrical and Computer Engineering": "ECE",
  Economics: "ECON",
  "Engineering Leadership and Innovation": "ELI",
  "Engineering Science": "ES",
  "Engineering Sceince": "ES",
  "Gender, Sexuality, and Women's Studies": "GSWS",
  "Green Process Engineering": "GPE",
  History: "HIST",
  "Health Sciences": "HS",
  "Integrated Engineering": "IE",
  Kinesiology: "KIN",
  Mathematics: "MATH",
  "Medical Biophysics": "MBP",
  "Medical Sciences": "MEDSCI",
  "Mechanical and Materials Engineering": "MME",
  "Mechatronic Systems Engineering": "MSE",
  "Numerical and Mathematical Methods": "NMM",
  "Numerical and Mathematics Methods": "NMM",
  "Numerical and Mathematic Methods": "NMM",
  Philosophy: "PHIL",
  Physics: "PHYS",
  Physiology: "PHYSIOL",
  "Political Science": "POLISCI",
  Psychology: "PSYCH",
  "Religious Studies": "RELSTUD",
  "Software Engineering": "SE",
  Sociology: "SOC",
  "Statistical Sciences": "SS",
  Writing: "WRIT",
};

const SUBJECT_NAMES_LONGEST_FIRST = Object.keys(SUBJECT_PREFIXES).sort((a, b) => b.length - a.length);

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Rewrites calendar-style course references ("Engineering Science 1036A/B")
 * into the site's short form ("ES 1036A/B"). Only a subject name directly
 * followed by a course number is rewritten, so prose that merely mentions a
 * subject is left alone.
 */
export function abbreviateCourseRefs(text: string): string {
  let out = text;
  for (const name of SUBJECT_NAMES_LONGEST_FIRST) {
    const pattern = new RegExp(`\\b${escapeRegExp(name)}(?= \\d{4})`, "g");
    out = out.replace(pattern, SUBJECT_PREFIXES[name]);
  }
  return out;
}

/** "None", "None.", "" and missing all mean the same thing. */
function isEmptyRequirement(text: string | null | undefined): boolean {
  return !text || /^\s*(none\.?)?\s*$/i.test(text);
}

/**
 * Comparison key for prerequisite / antirequisite text: course references
 * abbreviated, then lowercased with punctuation dropped. Words such as "and"
 * and "or" are kept, since they change what a requirement means.
 */
export function requirementKey(text: string | null | undefined): string {
  if (isEmptyRequirement(text)) return "";
  return abbreviateCourseRefs(text!)
    .replace(/\(s\)/gi, "")
    .toLowerCase()
    .replace(/[^a-z0-9/]+/g, " ")
    .trim();
}

/** Comparison key for course titles: case, punctuation and "&" vs "and" ignored. */
export function titleKey(title: string): string {
  return title
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

const SMALL_WORDS = new Set([
  "a", "an", "and", "as", "at", "but", "by", "for", "from", "in", "into", "of", "on", "or", "the", "to", "vs", "via", "with",
]);
const ROMAN = /^(i|ii|iii|iv|v|vi|vii|viii|ix|x)$/i;

/**
 * Title-cases an ALL-CAPS calendar title. Words written in capitals in any
 * existing site title (AI, CAD, MATLAB...) are kept as acronyms; roman
 * numerals stay upper-case; small words stay lower-case except at the start.
 */
export function titleCase(title: string, acronyms: ReadonlySet<string>): string {
  const words = title.trim().split(/\s+/);
  return words
    .map((word, i) => {
      // Split off leading/trailing punctuation so "(CAD)" or "DESIGN:" work.
      const match = word.match(/^([^A-Za-z0-9]*)([A-Za-z0-9][A-Za-z0-9'’.-]*?)([^A-Za-z0-9]*)$/);
      if (!match) return word;
      const [, pre, core, post] = match;
      const upper = core.toUpperCase();
      let cased: string;
      if (acronyms.has(upper) || ROMAN.test(core)) cased = upper;
      else if (i > 0 && SMALL_WORDS.has(core.toLowerCase()) && !/[:–—-]$/.test(words[i - 1])) cased = core.toLowerCase();
      else
        cased = core
          .toLowerCase()
          .split("-")
          .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
          .join("-");
      return pre + cased + post;
    })
    .join(" ");
}

/** Every all-caps word of 2+ letters used in the given titles, e.g. {"AI", "CAD"}. */
export function collectAcronyms(titles: Iterable<string>): Set<string> {
  const out = new Set<string>();
  for (const title of titles) {
    for (const word of title.split(/[^A-Za-z0-9]+/)) {
      if (word.length >= 2 && /[A-Z]/.test(word) && word === word.toUpperCase() && !ROMAN.test(word)) out.add(word);
    }
  }
  return out;
}

function editDistance(a: string, b: string): number {
  const row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let diagonal = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const above = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, diagonal + (a[i - 1] === b[j - 1] ? 0 : 1));
      diagonal = above;
    }
  }
  return row[b.length];
}

/**
 * True when two titles differ only by a typo or an abbreviation in one of
 * them ("Engineerng" / "Engineering", "Adv" / "Advanced"). The calendar has
 * a few of those; copying them onto the site would make it worse, so such a
 * difference is not treated as a change.
 */
export function isMinorTitleVariant(a: string, b: string): boolean {
  const wa = titleKey(a).split(" ");
  const wb = titleKey(b).split(" ");
  if (wa.length !== wb.length) return false;
  return wa.every((x, i) => {
    const y = wb[i];
    if (x === y) return true;
    const [short, long] = x.length <= y.length ? [x, y] : [y, x];
    return (short.length >= 3 && long.startsWith(short)) || (short.length >= 5 && editDistance(x, y) <= 1);
  });
}
