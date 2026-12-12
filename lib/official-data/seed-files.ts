/**
 * In-place edits to the TypeScript seed files under prisma/seed-data. Only the
 * one string literal being changed is rewritten, so comments, layout and every
 * untouched entry stay byte-for-byte the same and the resulting diff reads like
 * a hand edit.
 */

const STRING_LITERAL = String.raw`"(?:[^"\\\n]|\\.)*"`;

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** TypeScript accepts JSON string syntax, which handles quotes and backslashes. */
function literal(value: string): string {
  return JSON.stringify(value);
}

/**
 * Sets `field` on every course object whose `code` is exactly `code`. A course
 * object runs from its `code:` property to the next `code:` (or end of file),
 * which holds for both the one-line and the multi-line layouts used.
 */
export function setCourseField(source: string, code: string, field: "title" | "prerequisites" | "antirequisites", value: string): { source: string; count: number } {
  const codeRe = new RegExp(`\\bcode: ${escapeRegExp(literal(code))}`, "g");
  const starts = [...source.matchAll(codeRe)].map((m) => m.index!);
  let out = source;
  let count = 0;
  // Edit from the end so earlier offsets stay valid.
  for (const start of starts.reverse()) {
    const next = out.slice(start + 1).search(/\bcode: "/);
    const end = next === -1 ? out.length : start + 1 + next;
    const block = out.slice(start, end);
    const fieldRe = new RegExp(`(\\b${field}: )${STRING_LITERAL}`);
    if (!fieldRe.test(block)) continue;
    const edited = block.replace(fieldRe, (_m, head: string) => head + literal(value));
    if (edited !== block) {
      out = out.slice(0, start) + edited + out.slice(end);
      count++;
    }
  }
  return { source: out, count };
}

function professorLine(source: string, slug: string): RegExpMatchArray | null {
  return source.match(new RegExp(`^.*\\bslug: ${escapeRegExp(literal(slug))}.*$`, "m"));
}

/** Sets the title of the professor entry (one per line) with this slug. */
export function setProfessorTitle(source: string, slug: string, title: string): { source: string; count: number } {
  const line = professorLine(source, slug);
  if (!line) return { source, count: 0 };
  const edited = line[0].replace(new RegExp(`(\\btitle: )${STRING_LITERAL}`), (_m, head: string) => head + literal(title));
  if (edited === line[0]) return { source, count: 0 };
  return { source: source.slice(0, line.index!) + edited + source.slice(line.index! + line[0].length), count: 1 };
}

/** Deletes the professor entry (one per line) with this slug. */
export function removeProfessor(source: string, slug: string): { source: string; count: number } {
  const line = professorLine(source, slug);
  if (!line) return { source, count: 0 };
  const start = line.index!;
  const end = start + line[0].length + (source[start + line[0].length] === "\n" ? 1 : 0);
  return { source: source.slice(0, start) + source.slice(end), count: 1 };
}
