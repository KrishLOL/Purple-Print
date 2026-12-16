"use client";

import { useState, useTransition } from "react";
import { reportReview } from "./report-action";

const REASONS: { value: string; label: string }[] = [
  { value: "SPAM", label: "Spam" },
  { value: "HARASSMENT", label: "Harassment" },
  { value: "DEFAMATION", label: "Defamation / false allegation" },
  { value: "PERSONAL_INFO", label: "Personal information" },
  { value: "OFF_TOPIC", label: "Off topic" },
  { value: "OTHER", label: "Other" },
];

export function ReportReviewButton({ reviewId }: { reviewId: string }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("SPAM");
  const [details, setDetails] = useState("");
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  if (result) {
    return <span className="text-xs text-text-muted">{result.message}</span>;
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex h-8 items-center rounded-full px-2.5 text-xs text-text-muted hover:bg-surface-hover hover:text-bad"
      >
        Report
      </button>
    );
  }

  return (
    <div className="animate-fade-in mt-2 w-full rounded-xl border border-border bg-bg-elevated p-3 text-xs">
      <p className="mb-2 font-medium text-text">Report this review</p>
      <select
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        className="mb-2 w-full border border-border bg-surface px-3 py-2 text-text focus:border-accent focus:outline-none"
      >
        {REASONS.map((r) => (
          <option key={r.value} value={r.value}>
            {r.label}
          </option>
        ))}
      </select>
      <textarea
        value={details}
        onChange={(e) => setDetails(e.target.value)}
        placeholder="Optional details"
        rows={2}
        className="mb-2 w-full border border-border bg-surface px-3 py-2 text-text placeholder:text-text-muted focus:border-accent focus:outline-none"
      />
      <div className="flex gap-2">
        <button
          type="button"
          disabled={isPending}
          onClick={() =>
            startTransition(async () => {
              const res = await reportReview(reviewId, reason as never, details);
              setResult(
                res.ok
                  ? { ok: true, message: "Reported — thanks." }
                  : { ok: false, message: res.error },
              );
            })
          }
          className="btn btn-primary btn-sm"
        >
          {isPending ? "Submitting…" : "Submit report"}
        </button>
        <button type="button" onClick={() => setOpen(false)} className="btn btn-ghost btn-sm">
          Cancel
        </button>
      </div>
    </div>
  );
}
