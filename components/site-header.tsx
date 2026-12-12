import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";

// Deliberately does not call auth() here: this header is shared by every
// page via the root layout, and reading the session would force the entire
// site (including pages with no session-dependent content) out of static
// prerendering, since Cache Components/PPR isn't enabled (see next.config.ts).
// "/me" is a single stable link — it redirects to /auth/signin itself when
// there's no session, so this stays correct without knowing auth state here.
export function SiteHeader() {
  return (
    <header className="border-b border-border">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-4 sm:gap-4 sm:px-8">
        <Link href="/" className="font-num shrink-0 text-sm uppercase max-[359px]:text-xs tracking-[0.12em] sm:tracking-[0.2em]">
          Purpleprint
        </Link>
        <nav className="flex items-center gap-3 text-sm max-[359px]:gap-2 max-[359px]:text-xs sm:gap-4">
          <Link href="/browse" className="text-text-muted hover:text-text">
            Browse
          </Link>
          <Link href="/plan" className="text-text-muted hover:text-text">
            Roadmap
          </Link>
          <Link href="/me" className="text-text-muted hover:text-text">
            Account
          </Link>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
