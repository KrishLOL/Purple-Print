import { ReportReviewButton } from "@/components/review/report-review-button";

const TERM_LABELS: Record<string, string> = { FALL: "Fall", WINTER: "Winter", SUMMER: "Summer" };
const GRADE_LABELS: Record<string, string> = {
  A: "A",
  B: "B",
  C: "C",
  D: "D",
  F: "F",
  PREFER_NOT_TO_SAY: "Grade not shared",
};

export type ReviewCardData = {
  id: string;
  authorLabel: string;
  termTaken: string;
  yearTaken: number;
  gradeReceived: string;
  useful: number;
  easy: number;
  liked: boolean;
  workloadHours: number;
  clarity: number | null;
  helpfulness: number | null;
  wouldRetake: boolean | null;
  body: string;
  helpfulCount: number;
  createdAt: string;
  professorLabel?: string | null;
  courseLabel?: string | null;
};

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md bg-surface-raised px-2 py-1">
      <span className="text-text-muted">{label}</span>
      <span className="font-num font-medium text-text">{value}</span>
    </span>
  );
}

export function ReviewCard({ review }: { review: ReviewCardData }) {
  return (
    <article className="card p-5 transition-colors duration-200 hover:border-border-strong">
      <header className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
        <div className="flex min-w-0 items-center gap-3">
          <span
            aria-hidden
            className="font-heading inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-soft text-sm font-semibold text-accent ring-1 ring-inset ring-accent/20"
          >
            {review.authorLabel.trim().charAt(0).toUpperCase() || "?"}
          </span>
          <div className="min-w-0">
          <p className="text-sm font-medium">{review.authorLabel}</p>
          <p className="font-num text-xs text-text-muted">
            {TERM_LABELS[review.termTaken] ?? review.termTaken} {review.yearTaken}
            {review.courseLabel ? ` · ${review.courseLabel}` : ""}
            {review.professorLabel ? ` · ${review.professorLabel}` : ""}
          </p>
          </div>
        </div>
        <span className="chip font-num">
          {GRADE_LABELS[review.gradeReceived] ?? review.gradeReceived}
        </span>
      </header>

      <p className="mt-4 text-[0.9375rem] leading-relaxed text-text">{review.body}</p>

      <footer className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-border pt-4 text-xs">
        <Stat label="Useful" value={`${review.useful}/5`} />
        <Stat label="Easy" value={`${review.easy}/5`} />
        <Stat label="Liked" value={review.liked ? "Yes" : "No"} />
        <Stat label="Workload" value={`${review.workloadHours}h/wk`} />
        {review.clarity != null && <Stat label="Clarity" value={`${review.clarity}/5`} />}
        {review.helpfulness != null && <Stat label="Helpfulness" value={`${review.helpfulness}/5`} />}
        {review.wouldRetake != null && (
          <Stat label="Would retake" value={review.wouldRetake ? "Yes" : "No"} />
        )}
        <span className="ml-auto pl-2 text-text-muted">
          {review.helpfulCount} found this helpful
        </span>
        <ReportReviewButton reviewId={review.id} />
      </footer>
    </article>
  );
}
