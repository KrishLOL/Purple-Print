import Link from "next/link";
import { NavLinks } from "@/components/nav-links";
import { Logo } from "@/components/brand/logo";

// Deliberately does not call auth() here: this header is shared by every
// page via the root layout, and reading the session would force the entire
// site (including pages with no session-dependent content) out of static
// prerendering, since Cache Components/PPR isn't enabled (see next.config.ts).
// "/me" is a single stable link — it redirects to /auth/signin itself when
// there's no session, so this stays correct without knowing auth state here.
// The active-link highlight lives in the small client NavLinks component so
// the header itself stays a server component.
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-bg/70 backdrop-blur-xl backdrop-saturate-150">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:text-accent-contrast"
      >
        Skip to content
      </a>
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:px-8">
        <Link href="/" aria-label="Purpleprint home" className="shrink-0 rounded-lg">
          <Logo />
        </Link>
        <nav aria-label="Main" className="flex items-center gap-1 sm:gap-2">
          <NavLinks />
        </nav>
      </div>
    </header>
  );
}
