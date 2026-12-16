import Link from "next/link";
import { getLandingData } from "@/lib/landing";
import { AnimatedNumber } from "@/components/ui/animated-number";
import { DisciplineTabs } from "@/components/home/discipline-tabs";
import { HeroSearch } from "@/components/home/hero-search";

// This page has no request-time APIs (no searchParams/cookies/etc.), so
// Next would otherwise prerender it once at build time and bake in
// whatever the database looked like at that moment -- stats, disciplines,
// and reviews would then go stale until the next deploy. Force it to
// render fresh on every request instead.
export const dynamic = "force-dynamic";

export default async function Home() {
  const { stats, coreDisciplines, combinedDegreeDisciplines, topRated, recentlyReviewed } =
    await getLandingData();

  const statItems = [
    { label: "Courses indexed", value: stats.courseCount },
    { label: "Professors tracked", value: stats.professorCount },
    { label: "Student reviews", value: stats.reviewCount },
  ];

  return (
    <main className="mx-auto max-w-6xl px-4 pb-8 pt-14 sm:px-8 sm:pt-24">
      <section className="relative text-center">
        <p className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-border bg-surface/70 px-3.5 py-1.5 text-xs font-medium text-text-muted shadow-sm backdrop-blur">
          <span className="relative flex h-2 w-2" aria-hidden>
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
          </span>
          Western University &middot; Faculty of Engineering
        </p>
        <h1 className="animate-fade-up mx-auto mt-6 max-w-3xl text-[2.6rem] font-semibold leading-[1.02] [animation-delay:60ms] sm:text-6xl lg:text-7xl">
          Know before you <span className="text-gradient">register.</span>
        </h1>
        <p className="animate-fade-up mx-auto mt-5 max-w-xl text-base leading-relaxed text-text-muted [animation-delay:120ms] sm:text-lg">
          Honest reviews of Western Engineering courses and professors, from the students who
          actually took them.
        </p>
        <div className="animate-fade-up mt-9 [animation-delay:180ms]">
          <HeroSearch />
        </div>

        <dl className="animate-fade-up mx-auto mt-12 grid max-w-2xl grid-cols-3 divide-x divide-border overflow-hidden rounded-2xl border border-border bg-surface/60 shadow-sm backdrop-blur [animation-delay:240ms]">
          {statItems.map((s) => (
            <div key={s.label} className="flex flex-col-reverse gap-1 px-2 py-4 sm:py-5">
              <dt className="text-[11px] font-medium text-text-muted sm:text-xs">{s.label}</dt>
              <dd className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
                <AnimatedNumber value={s.value} />
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-24 sm:mt-32" aria-labelledby="disciplines-heading">
        <SectionHeading
          id="disciplines-heading"
          eyebrow="Browse"
          title="Find your discipline"
          action={{ href: "/browse?all", label: "See all courses" }}
        />
        <DisciplineTabs
          coreDisciplines={coreDisciplines}
          combinedDegreeDisciplines={combinedDegreeDisciplines}
        />
      </section>

      {topRated.length > 0 && (
        <section className="mt-20" aria-labelledby="top-heading">
          <SectionHeading id="top-heading" eyebrow="Loved by students" title="Top rated" />
          <div className="stagger grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
            {topRated.map((c, i) => (
              <Link
                key={c.code}
                href={`/course/${encodeURIComponent(c.code)}`}
                className="card card-interactive group flex h-full flex-col p-5"
                style={{ ["--i" as string]: i }}
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="font-num rounded-md bg-accent-soft px-2 py-0.5 text-xs font-medium text-accent">
                    {c.code}
                  </span>
                  <span className="font-num text-xs text-text-muted">
                    {c.reviewCount} review{c.reviewCount === 1 ? "" : "s"}
                  </span>
                </div>
                <h3 className="mt-3 flex-1 text-[0.95rem] font-semibold leading-snug group-hover:text-accent">
                  {c.title}
                </h3>
                <div className="mt-4">
                  <div className="flex items-baseline justify-between text-xs">
                    <span className="text-text-muted">Found it useful</span>
                    <span className="font-num font-medium text-text">{c.useful}%</span>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface-raised">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-purple to-accent"
                      style={{ width: `${Math.min(100, Math.max(0, c.useful))}%` }}
                    />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {recentlyReviewed.length > 0 && (
        <section className="mt-20" aria-labelledby="recent-heading">
          <SectionHeading id="recent-heading" eyebrow="Fresh" title="Recently reviewed" />
          <div className="stagger grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
            {recentlyReviewed.map((c, i) => (
              <Link
                key={c.code}
                href={`/course/${encodeURIComponent(c.code)}`}
                className="card card-interactive group flex items-center gap-4 p-4"
                style={{ ["--i" as string]: i }}
              >
                <span className="font-num shrink-0 rounded-lg border border-border bg-surface-raised px-2 py-1 text-xs text-text-muted">
                  {c.code}
                </span>
                <span className="min-w-0 flex-1 truncate text-sm font-medium group-hover:text-accent">{c.title}</span>
                <Arrow />
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="mt-20" aria-labelledby="tools-heading">
        <SectionHeading id="tools-heading" eyebrow="Plan ahead" title="Tools for picking courses" />
        <div className="grid gap-3 sm:gap-4 md:grid-cols-3">
          <ToolCard
            href="/compare"
            title="Compare courses"
            body="Line up electives side by side: usefulness, difficulty, workload and grades."
            cta="Compare side by side"
            icon={<path d="M9 4v16M15 4v16M4 8h5M15 12h5M4 16h5" />}
            featured
          />
          <ToolCard
            href="/plan"
            title="Degree roadmap"
            body="Every term of your discipline's official progression, elective slots included."
            cta="See your roadmap"
            icon={<path d="M4 6h6v5H4zM14 6h6v5h-6zM4 15h6v4H4zM14 15h6v4h-6zM10 8.5h4M7 11v4M17 11v4" />}
          />
          <ToolCard
            href="/paths"
            title="Prerequisite paths"
            body="See how courses connect, and what each one unlocks down the line."
            cta="Explore paths"
            icon={
              <>
                <circle cx="6" cy="6" r="2" />
                <circle cx="18" cy="12" r="2" />
                <circle cx="6" cy="18" r="2" />
                <path d="M8 6h3a3 3 0 0 1 3 3v1M8 18h3a3 3 0 0 0 3-3v-1M14 12h2" />
              </>
            }
          />
        </div>
      </section>
    </main>
  );
}

function SectionHeading({
  id,
  eyebrow,
  title,
  action,
}: {
  id: string;
  eyebrow: string;
  title: string;
  action?: { href: string; label: string };
}) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2 id={id} className="mt-1.5 text-2xl font-semibold sm:text-3xl">
          {title}
        </h2>
      </div>
      {action && (
        <Link href={action.href} className="btn btn-ghost btn-sm group -mr-2 shrink-0 text-accent">
          {action.label}
          <Arrow />
        </Link>
      )}
    </div>
  );
}

function Arrow() {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4 shrink-0 text-text-muted transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-accent"
      aria-hidden
    >
      <path d="M5 10h10M11 6l4 4-4 4" />
    </svg>
  );
}

function ToolCard({
  href,
  title,
  body,
  cta,
  icon,
  featured = false,
}: {
  href: string;
  title: string;
  body: string;
  cta: string;
  icon: React.ReactNode;
  featured?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`card card-interactive group flex flex-col overflow-hidden p-6 ${
        featured ? "bg-gradient-to-br from-accent-soft via-surface to-surface" : ""
      }`}
    >
      <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-accent-soft text-accent ring-1 ring-inset ring-accent/25">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-5 w-5"
          aria-hidden
        >
          {icon}
        </svg>
      </span>
      <h3 className="mt-5 text-lg font-semibold">{title}</h3>
      <p className="mt-1.5 flex-1 text-sm leading-relaxed text-text-muted">{body}</p>
      <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-accent">
        {cta}
        <Arrow />
      </span>
    </Link>
  );
}
