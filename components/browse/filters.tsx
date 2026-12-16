"use client";

import { useEffect, useRef, useState } from "react";
import type { Term } from "@/app/generated/prisma/client";
import { useBrowseParams } from "./use-browse-params";
import { DisciplineGlyph } from "@/components/glyphs";

type DisciplineOption = {
  slug: string;
  name: string;
  colorAccent: string;
  glyphKey: string;
  isCombinedDegree: boolean;
};

const YEAR_LEVELS = [1, 2, 3, 4] as const;
const TERMS: { value: Term; label: string }[] = [
  { value: "FALL", label: "Fall" },
  { value: "WINTER", label: "Winter" },
  { value: "SUMMER", label: "Summer" },
];
const COURSE_TYPES = [
  { value: "all", label: "All" },
  { value: "core", label: "Core" },
  { value: "elective", label: "Elective" },
] as const;

function useDebounced<T extends (...args: never[]) => void>(fn: T, delayMs: number): T {
  const timeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fnRef = useRef(fn);

  useEffect(() => {
    fnRef.current = fn;
  });

  useEffect(() => () => { if (timeout.current) clearTimeout(timeout.current); }, []);

  return ((...args: Parameters<T>) => {
    if (timeout.current) clearTimeout(timeout.current);
    timeout.current = setTimeout(() => fnRef.current(...args), delayMs);
  }) as T;
}

function chipClass(active: boolean) {
  return `flex min-h-9 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-left text-[13px] font-medium transition-all active:scale-[0.97] ${
    active
      ? "border-accent bg-accent-soft text-accent"
      : "border-border text-text-muted hover:border-accent hover:text-text"
  }`;
}

/**
 * One full-width row per discipline: names are long ("Mechatronic Systems
 * Engineering"), so wrapped chips came out ragged. Selected rows use the
 * site accent like every other chip; the discipline's own colour stays on
 * its glyph so it can't clash with the theme or drown the label.
 */
function DisciplineList({
  disciplines,
  selected,
  onToggle,
}: {
  disciplines: DisciplineOption[];
  selected: string[];
  onToggle: (slug: string) => void;
}) {
  return (
    <ul className="space-y-1.5">
      {disciplines.map((d) => {
        const active = selected.includes(d.slug);
        return (
          <li key={d.slug}>
            <button
              type="button"
              aria-pressed={active}
              onClick={() => onToggle(d.slug)}
              className={`flex min-h-10 w-full items-center gap-2.5 rounded-lg border px-3 py-2 text-left text-[13px] font-medium leading-snug transition-all active:scale-[0.98] ${
                active
                  ? "border-accent/70 bg-accent-soft text-text"
                  : "border-border text-text-muted hover:border-border-strong hover:text-text"
              }`}
            >
              <span
                aria-hidden
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md"
                style={{
                  color: d.colorAccent,
                  background: `color-mix(in oklab, ${d.colorAccent} ${active ? 18 : 10}%, transparent)`,
                }}
              >
                <DisciplineGlyph glyphKey={d.glyphKey} className="h-3.5 w-3.5" />
              </span>
              <span className="min-w-0 flex-1">{d.name}</span>
              <span
                aria-hidden
                className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full transition-opacity ${
                  active ? "bg-accent text-accent-contrast opacity-100" : "opacity-0"
                }`}
              >
                <svg viewBox="0 0 16 16" fill="none" className="h-2.5 w-2.5">
                  <path d="M3.5 8.5l3 3 6-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export function BrowseFilters({ disciplines }: { disciplines: DisciplineOption[] }) {
  const { params, updateParams } = useBrowseParams();
  const [searchValue, setSearchValue] = useState(params.q);
  const [minReviewsValue, setMinReviewsValue] = useState(params.minReviews);
  const [filtersOpen, setFiltersOpen] = useState(false);

  // Resync local (typed-ahead) state when the URL changes from outside this
  // component — e.g. back/forward navigation — without an effect + rerender
  // round trip. See https://react.dev/learn/you-might-not-need-an-effect
  const [prevQ, setPrevQ] = useState(params.q);
  if (params.q !== prevQ) {
    setPrevQ(params.q);
    setSearchValue(params.q);
  }
  const [prevMinReviews, setPrevMinReviews] = useState(params.minReviews);
  if (params.minReviews !== prevMinReviews) {
    setPrevMinReviews(params.minReviews);
    setMinReviewsValue(params.minReviews);
  }

  const debouncedSetQuery = useDebounced((value: string) => {
    updateParams({ q: value }, { history: "replace" });
  }, 300);

  const debouncedSetMinReviews = useDebounced((value: number) => {
    updateParams({ minReviews: value }, { history: "replace" });
  }, 200);

  function toggleDiscipline(slug: string) {
    const next = params.discipline.includes(slug)
      ? params.discipline.filter((s) => s !== slug)
      : [...params.discipline, slug];
    updateParams({ discipline: next });
  }

  function toggleYear(year: number) {
    const next = params.year.includes(year)
      ? params.year.filter((y) => y !== year)
      : [...params.year, year];
    updateParams({ year: next });
  }

  function toggleTerm(term: Term) {
    const next = params.term.includes(term)
      ? params.term.filter((t) => t !== term)
      : [...params.term, term];
    updateParams({ term: next });
  }

  const activeFilterCount =
    params.discipline.length +
    (params.tab === "courses"
      ? params.year.length + params.term.length + (params.type !== "all" ? 1 : 0)
      : 0) +
    (params.minReviews > 0 ? 1 : 0);

  return (
    <div className="space-y-5 card p-4">
      <div>
        <label htmlFor="browse-search" className="mb-1.5 block text-xs font-medium text-text-muted">
          Search
        </label>
        <input
          id="browse-search"
          type="search"
          value={searchValue}
          onChange={(e) => {
            setSearchValue(e.target.value);
            debouncedSetQuery(e.target.value);
          }}
          placeholder={params.tab === "courses" ? "Code, title, or description" : "Professor name"}
          className="w-full border border-border bg-bg px-3 py-2 text-sm text-text placeholder:text-text-muted focus:border-accent focus:outline-none"
        />
      </div>

      {/* Below lg the filter panel stacks above the results, so the full chip
          list would push every result off the first screen on a phone. Keep
          search visible and collapse the rest behind a toggle there; from lg
          up the panel is a sidebar and is always expanded. */}
      <button
        type="button"
        onClick={() => setFiltersOpen((open) => !open)}
        aria-expanded={filtersOpen}
        aria-controls="browse-filter-panel"
        className="flex min-h-11 w-full items-center justify-between rounded-xl border border-border bg-surface px-4 py-2 text-sm font-medium text-text transition-colors hover:border-accent lg:hidden"
      >
        <span>
          Filters{activeFilterCount > 0 ? ` (${activeFilterCount} active)` : ""}
        </span>
        <span aria-hidden>{filtersOpen ? "−" : "+"}</span>
      </button>

      <div id="browse-filter-panel" className={`${filtersOpen ? "block" : "hidden"} space-y-5 lg:block`}>
      <div>
        <p className="mb-1.5 text-xs font-medium text-text-muted">Discipline</p>
        <DisciplineList
          disciplines={disciplines.filter((d) => !d.isCombinedDegree)}
          selected={params.discipline}
          onToggle={toggleDiscipline}
        />
        <p className="mt-4 mb-1.5 text-xs font-medium text-text-muted">Double degree</p>
        <DisciplineList
          disciplines={disciplines.filter((d) => d.isCombinedDegree)}
          selected={params.discipline}
          onToggle={toggleDiscipline}
        />
      </div>

      {params.tab === "courses" && (
        <>
          <div>
            <p className="mb-1.5 text-xs font-medium text-text-muted">Year level</p>
            <div className="flex flex-wrap gap-2">
              {YEAR_LEVELS.map((year) => (
                <button
                  key={year}
                  type="button"
                  aria-pressed={params.year.includes(year)}
                  onClick={() => toggleYear(year)}
                  className={chipClass(params.year.includes(year))}
                >
                  Year {year}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-1.5 text-xs font-medium text-text-muted">Term offered</p>
            <div className="flex flex-wrap gap-2">
              {TERMS.map((term) => (
                <button
                  key={term.value}
                  type="button"
                  aria-pressed={params.term.includes(term.value)}
                  onClick={() => toggleTerm(term.value)}
                  className={chipClass(params.term.includes(term.value))}
                >
                  {term.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-1.5 text-xs font-medium text-text-muted">Course type</p>
            <div className="flex flex-wrap gap-2">
              {COURSE_TYPES.map((type) => (
                <button
                  key={type.value}
                  type="button"
                  aria-pressed={params.type === type.value}
                  onClick={() => updateParams({ type: type.value })}
                  className={chipClass(params.type === type.value)}
                >
                  {type.label}
                </button>
              ))}
            </div>
          </div>
        </>
      )}

      <div>
        <label htmlFor="min-reviews" className="mb-1.5 flex items-baseline justify-between text-xs font-medium text-text-muted">
          <span>Minimum reviews</span>
          <span className="font-num text-text">{minReviewsValue}</span>
        </label>
        <input
          id="min-reviews"
          type="range"
          min={0}
          max={20}
          step={1}
          value={minReviewsValue}
          onChange={(e) => {
            const value = Number(e.target.value);
            setMinReviewsValue(value);
            debouncedSetMinReviews(value);
          }}
          className="w-full accent-accent"
        />
      </div>
      </div>
    </div>
  );
}
