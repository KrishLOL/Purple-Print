"use client";

import { useMemo, useState } from "react";
import { MAX_COMPARE_ITEMS } from "@/lib/compare/params";
import { useCompareParams } from "./use-compare-params";

type Option = { id: string; label: string; sublabel?: string; groupLabel?: string };

const ALL_DISCIPLINES = "__all__";

export function ComparePicker({ options }: { options: Option[] }) {
  const { params, updateParams } = useCompareParams();
  const [query, setQuery] = useState("");
  const [discipline, setDiscipline] = useState(ALL_DISCIPLINES);

  const disciplines = useMemo(
    () => [...new Set(options.map((o) => o.groupLabel).filter((g): g is string => Boolean(g)))].sort(),
    [options],
  );

  const selected = params.ids
    .map((id) => options.find((o) => o.id === id))
    .filter((o): o is Option => Boolean(o));

  const matching = useMemo(() => {
    const q = query.trim().toLowerCase();
    let remaining = options.filter((o) => !params.ids.includes(o.id));
    if (discipline !== ALL_DISCIPLINES) remaining = remaining.filter((o) => o.groupLabel === discipline);
    if (!q) return remaining;
    return remaining.filter(
      (o) => o.label.toLowerCase().includes(q) || o.sublabel?.toLowerCase().includes(q),
    );
  }, [options, params.ids, query, discipline]);

  const filtered = matching.slice(0, 20);

  const atMax = params.ids.length >= MAX_COMPARE_ITEMS;

  function add(id: string) {
    if (atMax) return;
    updateParams({ ids: [...params.ids, id] });
  }

  function remove(id: string) {
    updateParams({ ids: params.ids.filter((i) => i !== id) });
  }

  return (
    <div>
      <div className="segmented mb-4 max-w-full overflow-x-auto">
        {(["courses", "professors"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => {
              updateParams({ type: t, ids: [] });
              setDiscipline(ALL_DISCIPLINES);
              setQuery("");
            }}
            aria-pressed={params.type === t}
            className="shrink-0 whitespace-nowrap"
          >
            {t === "courses" ? "Courses" : "Professors"}
          </button>
        ))}
      </div>

      {selected.length > 0 && (
        <div className="mb-4 flex flex-wrap gap-2">
          {selected.map((s) => (
            <span
              key={s.id}
              className="animate-fade-in font-num flex items-center gap-1 rounded-full border border-accent/50 bg-accent-soft py-1 pl-3 pr-1 text-xs text-accent"
            >
              {s.label}
              <button
                type="button"
                onClick={() => remove(s.id)}
                aria-label={`Remove ${s.label}`}
                className="inline-flex h-7 w-7 items-center justify-center rounded-full text-base leading-none hover:bg-accent hover:text-accent-contrast"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      )}

      {atMax ? (
        <p className="text-xs text-text-muted">
          Comparing the max of {MAX_COMPARE_ITEMS} — remove one to add another.
        </p>
      ) : (
        <div>
          <div className="mb-2 flex gap-2">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={params.type === "courses" ? "Add a course to compare" : "Add a professor to compare"}
              className="w-full border border-border bg-surface px-3.5 py-2.5 text-sm text-text placeholder:text-text-muted focus:border-accent focus:outline-none"
            />
            {disciplines.length > 0 && (
              <select
                value={discipline}
                onChange={(e) => setDiscipline(e.target.value)}
                className="max-w-[45%] shrink-0 border border-border bg-surface px-3 py-2.5 text-sm text-text focus:border-accent focus:outline-none"
                aria-label="Filter by discipline"
              >
                <option value={ALL_DISCIPLINES}>All disciplines</option>
                {disciplines.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            )}
          </div>
          <div className="max-h-64 space-y-1.5 overflow-y-auto pr-1">
            {filtered.map((o) => (
              <button
                key={o.id}
                type="button"
                onClick={() => add(o.id)}
                className="group font-num flex w-full items-center justify-between gap-2 rounded-xl border border-border px-3.5 py-2.5 text-left text-sm transition-colors hover:border-accent hover:bg-surface-hover"
              >
                <span className="flex items-center gap-2">
                  <span aria-hidden className="text-text-muted transition-colors group-hover:text-accent">+</span>
                  {o.label}
                </span>
                {o.sublabel && <span className="truncate pl-3 text-xs text-text-muted">{o.sublabel}</span>}
              </button>
            ))}
            {filtered.length === 0 && <p className="text-sm text-text-muted">No matches.</p>}
          </div>
          {matching.length > filtered.length && (
            <p className="mt-1 text-xs text-text-muted">
              Showing {filtered.length} of {matching.length} — refine your search or pick a discipline to
              narrow it down.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
