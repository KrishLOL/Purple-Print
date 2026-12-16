"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/browse", label: "Browse", match: ["/browse", "/course", "/professor", "/compare"] },
  { href: "/plan", label: "Roadmap", match: ["/plan", "/paths"] },
  { href: "/me", label: "Account", match: ["/me", "/auth", "/onboarding", "/review"] },
];

export function NavLinks() {
  const pathname = usePathname() ?? "/";
  return (
    <ul className="flex items-center gap-0.5 sm:gap-1">
      {LINKS.map((l) => {
        const active = l.match.some((m) => pathname === m || pathname.startsWith(`${m}/`));
        return (
          <li key={l.href}>
            <Link
              href={l.href}
              aria-current={active ? "page" : undefined}
              className={`relative inline-flex h-10 items-center rounded-full px-2.5 text-sm font-medium sm:px-3.5 ${
                active
                  ? "bg-accent-soft text-text"
                  : "text-text-muted hover:bg-surface-hover hover:text-text"
              }`}
            >
              {l.label}
              {active && (
                <span
                  aria-hidden
                  className="absolute inset-x-3 -bottom-[13px] hidden h-px bg-gradient-to-r from-transparent via-accent to-transparent sm:block"
                />
              )}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
