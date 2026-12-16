"use server";

import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { parseProgramForm } from "@/lib/profile";

export async function completeOnboarding(formData: FormData) {
  const session = await auth();
  if (!session?.user) redirect("/auth/signin");

  const gradYear = formData.get("gradYear");
  const disciplines = await prisma.discipline.findMany({ select: { id: true, isCombinedDegree: true } });
  const { disciplineId, doubleDegreeId } = parseProgramForm(formData, disciplines);

  await prisma.user.update({
    where: { id: session.user.id },
    data: {
      disciplineId,
      doubleDegreeId,
      gradYear: typeof gradYear === "string" && gradYear ? Number.parseInt(gradYear, 10) : null,
      hasOnboarded: true,
    },
  });

  redirect("/");
}

export async function skipOnboarding() {
  const session = await auth();
  if (!session?.user) redirect("/auth/signin");

  await prisma.user.update({
    where: { id: session.user.id },
    data: { hasOnboarded: true },
  });

  redirect("/");
}
