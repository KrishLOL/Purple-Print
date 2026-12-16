import Link from "next/link";

export function StickyWriteReviewCta({ href }: { href: string }) {
  return (
    <div className="pointer-events-none sticky bottom-5 z-20 mt-10 flex justify-center">
      <Link href={href} className="btn btn-primary btn-lg pointer-events-auto shadow-lg">
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden>
          <path d="M13.5 3.5l3 3L7 16H4v-3z" />
        </svg>
        Write a review
      </Link>
    </div>
  );
}
