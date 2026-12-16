"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

export type RoadmapSlot = {
  yearLevel: number;
  term: string;
  sortOrder: number;
  electiveLabel: string | null;
  course: { code: string; title: string } | null;
};

const TERM_LABELS: Record<string, string> = { FALL: "Term A (Fall)", WINTER: "Term B (Winter)" };

export function RoadmapView({
  disciplines,
  selectedSlug,
  availableOverlays,
  selectedOverlaySlug,
  slots,
}: {
  disciplines: { slug: string; name: string; colorAccent: string }[];
  selectedSlug: string;
  availableOverlays: { slug: string; name: string }[];
  selectedOverlaySlug: string | null;
  slots: RoadmapSlot[];
}) {
  const router = useRouter();
  const pathname = usePathname();

  function changeDiscipline(slug: string) {
    // A new base discipline may not offer the current overlay (or any
    // overlay at all), so switching disciplines drops it rather than
    // carrying forward a combo that might not exist for the new choice.
    router.push(`${pathname}?discipline=${slug}`, { scroll: false });
  }

  function changeOverlay(overlaySlug: string) {
    const params = new URLSearchParams({ discipline: selectedSlug });
    if (overlaySlug !== "none") params.set("overlay", overlaySlug);
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  }

  const years = [...new Set(slots.map((s) => s.yearLevel))].sort((a, b) => a - b);
  const terms = ["FALL", "WINTER"];

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <select
          value={selectedSlug}
          onChange={(e) => changeDiscipline(e.target.value)}
          className="max-w-full border border-border bg-surface px-3 py-2.5 text-sm text-text focus:border-accent focus:outline-none"
          aria-label="Choose a discipline"
        >
          {disciplines.map((d) => (
            <option key={d.slug} value={d.slug}>
              {d.name}
            </option>
          ))}
        </select>
        <select
          value={selectedOverlaySlug ?? "none"}
          onChange={(e) => changeOverlay(e.target.value)}
          disabled={availableOverlays.length === 0}
          className="max-w-full border border-border bg-surface px-3 py-2.5 text-sm text-text focus:border-accent focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
          aria-label="Choose a double-degree program"
        >
          <option value="none">Single degree</option>
          {availableOverlays.map((o) => (
            <option key={o.slug} value={o.slug}>
              + {o.name}
            </option>
          ))}
        </select>
        <span className="flex items-center gap-1.5 text-xs text-text-muted">
          <span className="inline-block h-3.5 w-6 rounded border border-solid border-text-muted bg-bg" aria-hidden />
          required course
        </span>
        <span className="flex items-center gap-1.5 text-xs text-text-muted">
          <span className="inline-block h-3.5 w-6 rounded border border-dashed border-text-muted bg-bg" aria-hidden />
          elective slot
        </span>
      </div>
      {selectedOverlaySlug && (
        <p className="mb-6 rounded-xl border border-accent/30 bg-accent-soft px-4 py-3 text-sm text-text">
          This is the 5-year combined sequence — the double degree restructures the curriculum rather
          than just adding courses on top of the single-degree path.
        </p>
      )}

      {years.length === 0 ? (
        <p className="card p-6 text-center text-sm text-text-muted">
          No roadmap data for this discipline yet.
        </p>
      ) : (
        <div className="space-y-8">
          {years.map((year) => (
            <section key={year}>
              <h2 className="mb-4 flex items-center gap-3 text-xl font-semibold">
                <span className="font-num inline-flex h-8 min-w-8 items-center justify-center rounded-lg bg-accent-soft px-2 text-sm text-accent">
                  {year}
                </span>
                Year {year}
                <span aria-hidden className="h-px flex-1 bg-gradient-to-r from-border to-transparent" />
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {terms.map((term) => {
                  const cellSlots = slots
                    .filter((s) => s.yearLevel === year && s.term === term)
                    .sort((a, b) => a.sortOrder - b.sortOrder);
                  if (cellSlots.length === 0) return null;
                  return (
                    <div key={term} className="card p-4 sm:p-5">
                      <p className="font-num mb-3 text-xs font-medium text-text-muted">
                        {TERM_LABELS[term] ?? term}
                      </p>
                      <div className="space-y-2">
                        {cellSlots.map((slot, i) =>
                          slot.course ? (
                            <Link
                              key={i}
                              href={`/course/${encodeURIComponent(slot.course.code)}`}
                              className="group block rounded-xl border border-border bg-bg-elevated px-3.5 py-2.5 transition-all duration-200 hover:-translate-y-px hover:border-accent hover:bg-surface-hover hover:shadow-md"
                            >
                              <span className="font-num block text-[11px] text-text-muted">
                                {slot.course.code}
                              </span>
                              <span className="block text-sm font-medium leading-tight group-hover:text-accent">{slot.course.title}</span>
                            </Link>
                          ) : (
                            <div
                              key={i}
                              className="rounded-xl border border-dashed border-border-strong px-3.5 py-2.5 text-sm italic text-text-muted"
                            >
                              {slot.electiveLabel}
                            </div>
                          ),
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
