import Link from "next/link";
import { Logo } from "@/components/brand/logo";

const LINKS = [
  { href: "/guidelines", label: "Guidelines" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
];

export function Footer() {
  return (
    <footer className="relative z-10 mt-24 border-t border-border bg-bg-elevated/60">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div className="space-y-2">
          <Logo />
          <p className="max-w-sm text-xs leading-relaxed text-text-muted">
            Not affiliated with Western University or the Faculty of Engineering. Built by students.
          </p>
        </div>
        <ul className="flex flex-wrap gap-x-1 gap-y-1 text-sm">
          {LINKS.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="inline-flex h-10 items-center rounded-full px-3 text-text-muted hover:bg-surface-hover hover:text-text">
                {l.label}
              </Link>
            </li>
          ))}
          <li>
            <a
              href="mailto:purpleprint.app@gmail.com"
              className="inline-flex h-10 items-center rounded-full px-3 text-text-muted hover:bg-surface-hover hover:text-text"
            >
              Contact
            </a>
          </li>
        </ul>
      </div>
    </footer>
  );
}
