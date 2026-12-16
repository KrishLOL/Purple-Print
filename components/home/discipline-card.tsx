import Link from "next/link";
import { DisciplineGlyph } from "@/components/glyphs";
import type { DisciplineSummary } from "@/lib/landing";

export function DisciplineCard({ discipline, index = 0 }: { discipline: DisciplineSummary; index?: number }) {
  return (
    <Link
      href={`/browse?discipline=${discipline.slug}`}
      className="card card-interactive group flex flex-col overflow-hidden p-4 sm:p-5"
      style={{ ["--i" as string]: index, ["--tint" as string]: discipline.colorAccent }}
    >
      {/* soft wash of the discipline colour in the corner, brighter on hover */}
      <span
        aria-hidden
        className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full opacity-[0.14] blur-2xl transition-opacity duration-300 group-hover:opacity-30"
        style={{ background: "var(--tint)" }}
      />
      <span className="flex items-start justify-between">
        <span
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border"
          style={{
            color: "var(--tint)",
            borderColor: "color-mix(in oklab, var(--tint) 35%, transparent)",
            background: "color-mix(in oklab, var(--tint) 12%, transparent)",
          }}
        >
          <DisciplineGlyph glyphKey={discipline.glyphKey} className="h-5 w-5" />
        </span>
        <svg
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-4 w-4 -translate-x-1 text-text-muted opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:text-accent group-hover:opacity-100"
          aria-hidden
        >
          <path d="M5 10h10M11 6l4 4-4 4" />
        </svg>
      </span>
      <h3 className="mt-4 text-[0.95rem] font-semibold leading-snug">{discipline.name}</h3>
      <p className="font-num mt-1 text-xs text-text-muted">
        {discipline.courseCount} course{discipline.courseCount === 1 ? "" : "s"}
      </p>
    </Link>
  );
}
