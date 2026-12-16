import type { HistogramBucket } from "@/lib/review-stats";

export function BarHistogram({
  buckets,
  emptyLabel = "No data yet",
}: {
  buckets: HistogramBucket[];
  emptyLabel?: string;
}) {
  const max = Math.max(1, ...buckets.map((b) => b.count));
  const total = buckets.reduce((sum, b) => sum + b.count, 0);

  if (total === 0) {
    return (
      <p className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border text-sm text-text-muted">
        {emptyLabel}
      </p>
    );
  }

  return (
    <div
      className="flex h-40 items-stretch gap-1.5 sm:gap-2"
      role="img"
      aria-label={buckets.map((b) => `${b.label}: ${b.count}`).join(", ")}
    >
      {buckets.map((bucket) => {
        const isMax = bucket.count === max;
        return (
          <div key={bucket.label} className="group flex min-w-0 flex-1 flex-col items-center gap-1.5">
            <div className="flex w-full flex-1 flex-col items-center justify-end gap-1">
              <span className={`font-num text-xs ${isMax ? "text-text" : "text-text-muted"}`}>
                {bucket.count || ""}
              </span>
              <div
                className={`w-full origin-bottom rounded-t-md rounded-b-sm transition-[filter] duration-200 group-hover:brightness-125 ${
                  isMax ? "bg-gradient-to-t from-purple to-accent" : "bg-gradient-to-t from-accent/15 to-accent/45"
                }`}
                style={{ height: `${Math.max(3, (bucket.count / max) * 100)}%` }}
              />
            </div>
            <span className="font-num w-full truncate text-center text-[11px] text-text-muted" title={bucket.label}>
              {bucket.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
