"use client";

import { useTransition } from "react";

export function ModActionButton({
  label,
  pendingLabel,
  tone = "default",
  confirmMessage,
  action,
}: {
  label: string;
  pendingLabel?: string;
  tone?: "default" | "good" | "bad";
  confirmMessage?: string;
  action: () => Promise<void>;
}) {
  const [isPending, startTransition] = useTransition();
  const toneClass =
    tone === "good"
      ? "border-good text-good hover:bg-good hover:text-ink"
      : tone === "bad"
        ? "border-bad text-bad hover:bg-bad hover:text-ink"
        : "border-border text-text-muted hover:border-accent hover:text-text";

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={() => {
        if (confirmMessage && !window.confirm(confirmMessage)) return;
        startTransition(action);
      }}
      className={`inline-flex min-h-8 items-center rounded-full border px-3 py-1 text-xs font-medium transition-colors disabled:opacity-50 ${toneClass}`}
    >
      {isPending ? (pendingLabel ?? "Working…") : label}
    </button>
  );
}
