import type { Metadata } from "next";
import Link from "next/link";

// Replaces Next's built-in 404, whose inline styles force a white
// background and ignore the site theme.
export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <main className="animate-fade-up mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center sm:px-8">
      <p className="eyebrow">Error 404</p>
      <h1 className="mt-4 text-3xl font-semibold sm:text-4xl">Not on the blueprint.</h1>
      <p className="mt-4 text-sm text-text-muted">
        That page doesn&rsquo;t exist. The course or professor may have been renamed, or the link
        may be mistyped.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="btn btn-primary"
        >
          Back to home
        </Link>
        <Link
          href="/browse"
          className="btn btn-secondary"
        >
          Browse courses
        </Link>
      </div>
    </main>
  );
}
