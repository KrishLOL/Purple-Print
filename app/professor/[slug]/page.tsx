import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProfessorDetail } from "@/lib/professor-detail";
import { MetricDial } from "@/components/ui/metric-dial";
import { CornerCard } from "@/components/ui/corner-card";
import { DisciplineBadge } from "@/components/discipline-badge";
import { ReviewCard } from "@/components/review-card";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const detail = await getProfessorDetail(decodeURIComponent(slug));
  if (!detail) return { title: "Professor not found" };
  return {
    title: `${detail.professor.firstName} ${detail.professor.lastName}`,
    description: `Reviews of ${detail.professor.firstName} ${detail.professor.lastName}, ${detail.professor.title}.`,
  };
}

export default async function ProfessorPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const detail = await getProfessorDetail(decodeURIComponent(slug));
  if (!detail) notFound();

  const { professor, coursesTaught, clarity, helpfulness, retake } = detail;
  const correctionSubject = encodeURIComponent(
    `Correction request: ${professor.firstName} ${professor.lastName}`,
  );
  const reportSubject = encodeURIComponent(
    `Inaccurate review: ${professor.firstName} ${professor.lastName}`,
  );

  return (
    <main className="animate-fade-up mx-auto max-w-4xl px-4 py-10 sm:px-8 sm:py-14">
      <header className="border-b border-border pb-6">
        <p className="eyebrow">
          {professor.title}
        </p>
        <h1 className="mt-1 text-3xl font-semibold sm:text-4xl">
          {professor.firstName} {professor.lastName}
        </h1>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {professor.discipline && (
            <DisciplineBadge
              name={professor.discipline.name}
              colorAccent={professor.discipline.colorAccent}
              glyphKey={professor.discipline.glyphKey}
            />
          )}
          {professor.hasResponded && (
            <span className="chip font-num border-good/40 text-good">
              Professor has responded
            </span>
          )}
        </div>
        <div className="mt-4 flex flex-wrap gap-4 text-xs">
          <a
            href={`mailto:purpleprint.app@gmail.com?subject=${correctionSubject}`}
            className="text-accent underline decoration-accent/40 underline-offset-4 hover:decoration-accent"
          >
            Request a correction
          </a>
          <a
            href={`mailto:purpleprint.app@gmail.com?subject=${reportSubject}`}
            className="text-bad underline underline-offset-4"
          >
            Report an inaccurate review
          </a>
        </div>
      </header>

      <section className="card mt-8 flex justify-center gap-2 bg-gradient-to-b from-surface to-bg-elevated px-3 py-7 sm:gap-12 sm:px-4 sm:py-8">
        <MetricDial label="Clarity" value={clarity} sampleSize={professor.reviewCount} tone="accent" />
        <MetricDial label="Helpfulness" value={helpfulness} sampleSize={professor.reviewCount} tone="good" />
        <MetricDial label="Would retake" value={retake} sampleSize={professor.reviewCount} tone="warn" />
      </section>

      {coursesTaught.length > 0 && (
        <section className="border-b border-border py-8">
          <h2 className="mb-4 text-lg font-semibold">Courses taught</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {coursesTaught.map((c) => (
              <Link key={c.code} href={`/course/${encodeURIComponent(c.code)}`}>
                <CornerCard className="card-interactive h-full">
                  <p className="font-num text-xs font-medium text-accent">{c.code}</p>
                  <p className="text-sm font-semibold">{c.title}</p>
                  <dl className="font-num mt-3 grid grid-cols-3 gap-2 text-xs">
                    <div>
                      <dt className="text-text-muted">Clarity</dt>
                      <dd>{c.clarity == null ? "—" : `${c.clarity}%`}</dd>
                    </div>
                    <div>
                      <dt className="text-text-muted">Helpful</dt>
                      <dd>{c.helpfulness == null ? "—" : `${c.helpfulness}%`}</dd>
                    </div>
                    <div>
                      <dt className="text-text-muted">Retake</dt>
                      <dd>{c.retake == null ? "—" : `${c.retake}%`}</dd>
                    </div>
                  </dl>
                </CornerCard>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="py-8">
        <h2 className="mb-4 text-lg font-semibold">
          Reviews, by course
        </h2>
        {coursesTaught.every((c) => c.reviews.length === 0) ? (
          <p className="card p-6 text-center text-sm text-text-muted">
            No reviews yet.
          </p>
        ) : (
          <div className="space-y-8">
            {coursesTaught
              .filter((c) => c.reviews.length > 0)
              .map((c) => (
                <div key={c.code}>
                  <h3 className="font-num mb-3 text-sm text-text-muted">
                    {c.code} — {c.title}
                  </h3>
                  <div className="space-y-3">
                    {c.reviews.map((review) => (
                      <ReviewCard key={review.id} review={review} />
                    ))}
                  </div>
                </div>
              ))}
          </div>
        )}
      </section>
    </main>
  );
}
