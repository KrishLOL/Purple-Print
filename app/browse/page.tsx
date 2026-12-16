import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { parseBrowseParams } from "@/lib/browse/params";
import { getCourseRows, getProfessorRows } from "@/lib/browse/query";
import { TabSwitcher } from "@/components/browse/tab-switcher";
import { BrowseFilters } from "@/components/browse/filters";
import { BrowseResults } from "@/components/browse/results";

export const metadata: Metadata = {
  title: "Browse",
  description: "Browse Western Engineering courses and professors.",
};

export default async function BrowsePage({ searchParams }: PageProps<"/browse">) {
  const raw = await searchParams;

  // A bare /browse starts on the signed-in student's own program (discipline
  // plus double degree from their profile). Any filter in the URL wins, and
  // clearing every filter lands on /browse?all, which skips this.
  if (Object.keys(raw).length === 0) {
    const programSlugs = await getProfileProgramSlugs();
    if (programSlugs.length > 0) redirect(`/browse?discipline=${programSlugs.join(",")}`);
  }

  const params = parseBrowseParams(raw);

  const disciplines = await prisma.discipline.findMany({
    orderBy: { name: "asc" },
    select: { slug: true, name: true, colorAccent: true, glyphKey: true, isCombinedDegree: true },
  });

  const [courseRows, professorRows] = await Promise.all([
    params.tab === "courses" ? getCourseRows(params) : Promise.resolve([]),
    params.tab === "professors" ? getProfessorRows(params) : Promise.resolve([]),
  ]);

  return (
    <main className="animate-fade-up mx-auto max-w-6xl px-4 py-10 sm:px-8 sm:py-14">
      <header className="mb-8">
        <h1 className="text-3xl font-semibold sm:text-4xl">Browse</h1>
        <p className="mt-2 text-[0.95rem] text-text-muted">
          Filter and sort every course and professor on the site.
        </p>
      </header>

      <Suspense>
        <div className="mb-6">
          <TabSwitcher />
        </div>

        <div className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
          <BrowseFilters disciplines={disciplines} />
          <BrowseResults courseRows={courseRows} professorRows={professorRows} />
        </div>
      </Suspense>
    </main>
  );
}

async function getProfileProgramSlugs(): Promise<string[]> {
  const session = await auth();
  if (!session?.user) return [];
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { discipline: { select: { slug: true } }, doubleDegree: { select: { slug: true } } },
  });
  return [...new Set([user?.discipline?.slug, user?.doubleDegree?.slug].filter((s): s is string => Boolean(s)))];
}
