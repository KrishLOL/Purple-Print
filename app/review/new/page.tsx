import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { ReviewWizard } from "@/components/review/review-wizard";
import { buildMemberships } from "@/lib/review/course-filters";

export const metadata: Metadata = { title: "Write a review" };

export default async function NewReviewPage({
  searchParams,
}: {
  searchParams: Promise<{ course?: string }>;
}) {
  const session = await auth();
  if (!session?.user) redirect("/auth/signin");

  const { course: courseCode } = await searchParams;

  const [rawCourses, professors, disciplines, user] = await Promise.all([
    prisma.course.findMany({
      select: {
        id: true,
        code: true,
        title: true,
        yearLevel: true,
        discipline: { select: { slug: true, isCombinedDegree: true } },
        progressionSlots: {
          select: {
            yearLevel: true,
            discipline: { select: { slug: true } },
            overlayDiscipline: { select: { slug: true } },
          },
        },
      },
      orderBy: { code: "asc" },
    }),
    prisma.professor.findMany({
      select: {
        id: true,
        firstName: true,
        lastName: true,
        courses: { select: { courseId: true } },
      },
      orderBy: { lastName: "asc" },
    }),
    prisma.discipline.findMany({
      select: { slug: true, code: true, name: true, isCombinedDegree: true },
      orderBy: { name: "asc" },
    }),
    prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        discipline: { select: { slug: true, isCombinedDegree: true } },
        doubleDegree: { select: { slug: true } },
      },
    }),
  ]);

  const courses = rawCourses.map((c) => ({
    id: c.id,
    code: c.code,
    title: c.title,
    yearLevel: c.yearLevel,
    memberships: buildMemberships(
      {
        yearLevel: c.yearLevel,
        disciplineSlug: c.discipline?.slug ?? null,
        disciplineIsCombined: c.discipline?.isCombinedDegree ?? false,
      },
      c.progressionSlots.map((s) => ({
        yearLevel: s.yearLevel,
        disciplineSlug: s.discipline.slug,
        overlaySlug: s.overlayDiscipline?.slug ?? null,
      })),
    ),
  }));

  // Start the picker on the student's own program (discipline and double
  // degree from their profile), so most people never touch the filters.
  // Older profiles may have a double degree saved as the discipline itself.
  const ownDiscipline = user?.discipline;
  const defaultFilters = {
    discipline: ownDiscipline && !ownDiscipline.isCombinedDegree ? ownDiscipline.slug : "",
    year: null,
    doubleDegree:
      user?.doubleDegree?.slug ?? (ownDiscipline?.isCombinedDegree ? ownDiscipline.slug : ""),
  };

  const initialCourseId = courseCode
    ? (courses.find((c) => c.code === decodeURIComponent(courseCode))?.id ?? null)
    : null;

  return (
    <main className="animate-fade-up mx-auto max-w-2xl px-4 py-10 sm:px-8 sm:py-14">
      <h1 className="mb-1 text-2xl font-semibold">Write a review</h1>
      <p className="mb-6 text-sm text-text-muted">
        Reviews are anonymous — critique the teaching, not the person. See the{" "}
        <a href="/guidelines" className="text-accent underline decoration-accent/40 underline-offset-4 hover:decoration-accent">
          guidelines
        </a>
        .
      </p>
      <ReviewWizard
        courses={courses}
        professors={professors.map((p) => ({
          id: p.id,
          firstName: p.firstName,
          lastName: p.lastName,
          courseIds: p.courses.map((c) => c.courseId),
        }))}
        initialCourseId={initialCourseId}
        disciplines={disciplines}
        defaultFilters={defaultFilters}
      />
    </main>
  );
}
