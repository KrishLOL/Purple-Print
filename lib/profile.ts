/**
 * A student's program on their profile: a core discipline (Electrical,
 * Mechanical, …) plus an optional double degree taken alongside it (AISE or
 * Biomedical, the disciplines with isCombinedDegree = true).
 *
 * Before double degrees had their own field, a student in one could only
 * pick it as their discipline. `splitProgram` reads those older profiles as
 * "double degree, discipline unknown" so the forms show them correctly, and
 * the next save stores them in the new shape.
 */

export type ProgramDiscipline = { id: string; isCombinedDegree: boolean };

export type Program = { disciplineId: string | null; doubleDegreeId: string | null };

export function splitProgram(
  user: { disciplineId: string | null; doubleDegreeId: string | null },
  disciplines: ProgramDiscipline[],
): Program {
  const discipline = disciplines.find((d) => d.id === user.disciplineId);
  if (discipline?.isCombinedDegree) {
    return { disciplineId: null, doubleDegreeId: user.doubleDegreeId ?? discipline.id };
  }
  return { disciplineId: user.disciplineId, doubleDegreeId: user.doubleDegreeId };
}

/**
 * Reads the Discipline and Double degree fields of the onboarding and profile
 * forms. Anything that isn't a known discipline of the right kind is dropped,
 * so a tampered form can't store AISE as a discipline or Civil as a double degree.
 */
export function parseProgramForm(formData: FormData, disciplines: ProgramDiscipline[]): Program {
  const pick = (name: string, combined: boolean): string | null => {
    const value = formData.get(name);
    if (typeof value !== "string" || !value) return null;
    return disciplines.some((d) => d.id === value && d.isCombinedDegree === combined) ? value : null;
  };
  return { disciplineId: pick("disciplineId", false), doubleDegreeId: pick("doubleDegreeId", true) };
}
