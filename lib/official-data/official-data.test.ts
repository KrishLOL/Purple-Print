import { describe, expect, it } from "vitest";
import { findCalendarCourse, parseCalendarSubjectPage, siteAntirequisites, sitePrerequisites, type CalendarCourse } from "./calendar";
import { cleanRosterTitle, facultyTitleKey, findOnRoster, nameMatchScore } from "./rosters";
import { removeProfessor, setCourseField, setProfessorTitle } from "./seed-files";
import { abbreviateCourseRefs, collectAcronyms, requirementKey, titleCase, titleKey } from "./text";

// Trimmed from a real Academic Calendar subject page.
function panel(heading: string, sections: string[]): string {
  return `
<h4 class="courseTitleNoBlueLink">${heading}
  <a href="Courses.cfm?CourseAcadCalendarID=X" target="_blank" class="hidden-print">&nbsp;</a> </h4>
</a></div>
<div class="panel-collapse collapse course in"><div class="panel-body">
  <div class=" col-xs-12"><div>A description that should be ignored.</div></div>
  ${sections.map((s) => `<div class=" col-xs-12"><div>${s}</div></div><div class="clearfix"></div><br>`).join("\n")}
  <div class="col-xs-12"><h5><strong>Course Weight:</strong> 0.50</h5></div>
</div></div>`;
}

const PAGE = [
  panel("Chemistry 1302A/B DISCOVERING CHEMICAL ENERGETICS", [
    `<strong>Antirequisite(s):</strong> The former <a href="#">Chemistry 1024A/B</a>.`,
    `<strong>Prerequisite(s):</strong> Grade 12U Chemistry (SCH4U), or <a href="#">Chemistry 0011A/B</a> .`,
    `<strong>Extra Information:</strong> 3 lecture hours.`,
  ]),
  panel("Chemical and Biochemical Engineering 3318A/B BIOCHEMICAL ENGINEERING &amp; DESIGN", [
    `<strong>Prerequisite(s):</strong> <a href="#">Chemical and Biochemical Engineering 2290A/B</a>.`,
    `<strong>Corequisite(s):</strong> <a href="#">Chemical and Biochemical Engineering 3319A/B</a>.`,
  ]),
  panel("Electrical and Computer Engineering 3390A/B HARDWARE/SOFTWARE CO-DESIGN", [
    `<strong>Prerequisite(s):</strong> <a href="#">ECE 2277A/B</a> .`,
    `<strong>Pre-or <strong>Corequisite(s):</strong></strong> <a href="#">ECE 3375A/B</a>`,
  ]),
  panel("Civil and Environmental Engineering 2219A/B COMPUTATIONAL TOOLS", [
    `<strong>Prerequisite(s):</strong> ( <a href="#">Engineering Sceince 1036A/B</a> or Calculus1500A/B) Corequisite(s): <a href="#">NMM 2276A/B</a>.`,
    `<strong>Corequisite(s):</strong> <a href="#">NMM 2276A/B</a>.`,
  ]),
].join("\n");

describe("parseCalendarSubjectPage", () => {
  const courses = parseCalendarSubjectPage(PAGE);

  it("reads code, title and requirement sections", () => {
    expect(courses).toHaveLength(4);
    expect(courses[0]).toEqual({
      code: "CHEM 1302A/B",
      subjectName: "Chemistry",
      number: "1302A/B",
      title: "DISCOVERING CHEMICAL ENERGETICS",
      prerequisites: "Grade 12U Chemistry (SCH4U), or Chemistry 0011A/B.",
      antirequisites: "The former Chemistry 1024A/B.",
      corequisites: null,
      preOrCorequisite: false,
    });
    expect(courses[1].code).toBe("CBE 3318A/B");
    expect(courses[1].title).toBe("BIOCHEMICAL ENGINEERING & DESIGN");
  });

  it("writes requirements the way the site stores them", () => {
    expect(sitePrerequisites(courses[0])).toBe("Grade 12U Chemistry (SCH4U), or CHEM 0011A/B.");
    expect(siteAntirequisites(courses[0])).toBe("The former CHEM 1024A/B.");
    expect(sitePrerequisites(courses[1])).toBe("CBE 2290A/B. Corequisite: CBE 3319A/B.");
    expect(siteAntirequisites(courses[1])).toBe("None.");
    expect(sitePrerequisites({ prerequisites: null, corequisites: "ECE 2205A/B." })).toBe("Corequisite: ECE 2205A/B.");
    // "Pre-or" sits outside the nested label.
    expect(courses[2].preOrCorequisite).toBe(true);
    expect(sitePrerequisites(courses[2])).toBe("ECE 2277A/B. Pre-or-corequisite: ECE 3375A/B");
    // A corequisite already stated in the prerequisite text is not repeated;
    // link spacing and calendar typos are tidied.
    expect(sitePrerequisites(courses[3])).toBe("(ES 1036A/B or Calculus 1500A/B). Corequisite: NMM 2276A/B.");
    expect(sitePrerequisites({ prerequisites: null, corequisites: null })).toBe("None.");
  });

  it("returns nothing for a page without course panels", () => {
    expect(parseCalendarSubjectPage("<html><body>Maintenance</body></html>")).toEqual([]);
  });
});

describe("findCalendarCourse", () => {
  const course = (code: string) => ({ code }) as CalendarCourse;
  const byCode = new Map([["NMM 1412A/B", course("NMM 1412A/B")], ["ES 1036A/B", course("ES 1036A/B")]]);

  it("matches exactly, then by subject and number", () => {
    expect(findCalendarCourse("ES 1036A/B", byCode)?.code).toBe("ES 1036A/B");
    expect(findCalendarCourse("NMM 1412A", byCode)?.code).toBe("NMM 1412A/B");
    expect(findCalendarCourse("ES 1412A", byCode)).toBeUndefined();
    expect(findCalendarCourse("ES 4499", byCode)).toBeUndefined();
  });
});

describe("text normalization", () => {
  it("abbreviates only subject names followed by a course number", () => {
    expect(abbreviateCourseRefs("Applied Mathematics 1414A/B or Mathematics 1600A/B; Mathematics majors")).toBe(
      "Applied MATH 1414A/B or MATH 1600A/B; Mathematics majors",
    );
  });

  it("treats formatting differences as equal but keeps and/or meaningful", () => {
    expect(requirementKey("None.")).toBe("");
    expect(requirementKey(undefined)).toBe("");
    expect(requirementKey("Engineering Science 1036A/B, Computer Science 1026A/B.")).toBe(requirementKey("ES 1036A/B; CS 1026A/B"));
    expect(requirementKey("CBE 2220A/B and CBE 2221A/B")).not.toBe(requirementKey("CBE 2220A/B or CBE 2221A/B"));
  });

  it("compares and formats titles", () => {
    expect(titleKey("Chemical Process & Plant Design")).toBe(titleKey("CHEMICAL PROCESS AND PLANT DESIGN"));
    const acronyms = collectAcronyms(["Intro to CAD", "AI Systems II"]);
    expect([...acronyms].sort()).toEqual(["AI", "CAD"]);
    expect(titleCase("COMPUTER-AIDED DESIGN WITH CAD II", acronyms)).toBe("Computer-Aided Design with CAD II");
    expect(titleCase("THE DESIGN OF AN AI SYSTEM", acronyms)).toBe("The Design of an AI System");
  });
});

describe("faculty rosters", () => {
  it("matches name lines in each roster's style", () => {
    expect(nameMatchScore("Andrea Soddu", "Andrea", "Soddu")).toBe(3);
    expect(nameMatchScore("Firouz Badrkhani Ajaei, Ph.D.", "Firouz", "Badrkhani Ajaei")).toBe(3);
    expect(nameMatchScore("Ana Luisa Trejos Ph.D., P.Eng.", "Ana", "Trejos")).toBe(3);
    expect(nameMatchScore("Fang (Fiona) Fang, Ph.D.", "Fang", "Fang")).toBe(3);
    expect(nameMatchScore("Yili (Kelly) Tang, Ph.D., P.Eng.", "Kelly", "Tang")).toBe(3);
    expect(nameMatchScore("Jeff Wood", "Jeffrey", "Wood")).toBe(2);
    expect(nameMatchScore("M.D. Naish", "Michael", "Naish")).toBe(1);
    expect(nameMatchScore("O.R. Tutunea-Fatan", "Remus", "Tutunea-Fatan")).toBe(1);
  });

  it("rejects other people and non-name lines", () => {
    expect(nameMatchScore("Andrea Soddu's Biography", "Andrea", "Soddu")).toBe(0);
    expect(nameMatchScore("Mark Soddu", "Andrea", "Soddu")).toBe(0);
    expect(nameMatchScore("Research Interests / Specializations:", "Andrea", "Soddu")).toBe(0);
    expect(nameMatchScore("Mark Baker-Smith", "Mark", "Baker")).toBe(0);
  });

  it("cleans titles", () => {
    expect(cleanRosterTitle("Position: Assistant Professor")).toBe("Assistant Professor");
    expect(cleanRosterTitle("Associate Professor and Director, Mechatronic Systems Engineering, Ph.D., P.Eng.")).toBe(
      "Associate Professor and Director, Mechatronic Systems Engineering",
    );
    expect(cleanRosterTitle("Professor and Associate Chair - Graduate Research Programs, Ph.D, P.Eng.")).toBe(
      "Professor and Associate Chair - Graduate Research Programs",
    );
  });

  it("finds the title line under a name", () => {
    const lines = ["Faculty", "Andrea Soddu", "Associate Professor", "Research Interests / Specializations:", "Andrea Soddu's Biography"];
    expect(findOnRoster(lines, "physics", "Andrea", "Soddu")).toMatchObject({ title: "Associate Professor", score: 3 });
    expect(findOnRoster(["Andrea Soddu", "asoddu@uwo.ca"], "physics", "Andrea", "Soddu")).toBeNull();
  });

  it("compares titles by meaning", () => {
    expect(facultyTitleKey("Professor; Associate Chair (Graduate Research Programs)")).toBe(
      facultyTitleKey("Professor and Associate Chair - Graduate Research Programs"),
    );
    expect(facultyTitleKey("Associate Professor; Tier 2 CRC in Advanced Materials")).toBe(
      facultyTitleKey("Associate Professor and Canada Research Chair in Advanced Materials"),
    );
    expect(facultyTitleKey("Professor; Director, Engineering in Medicine (MEng)")).toBe(
      facultyTitleKey("Professor and Director of Engineering in Medicine (M.Eng.)"),
    );
    expect(facultyTitleKey("Associate Professor")).not.toBe(facultyTitleKey("Professor"));
  });
});

describe("seed file edits", () => {
  const courses = `export const X = [
  { code: "CBE 2220A/B", title: "Old", prerequisites: "None.", antirequisites: "None." },
  {
    code: "NMM 1411A/B",
    title: "Linear Algebra",
    prerequisites: "MHF4U \\"or\\" MCV4U.",
    antirequisites: "None.",
  },
];`;

  it("changes one field of one course and nothing else", () => {
    const one = setCourseField(courses, "CBE 2220A/B", "title", "New \"quoted\"");
    expect(one.count).toBe(1);
    expect(one.source).toBe(courses.replace('title: "Old"', 'title: "New \\"quoted\\""'));

    const two = setCourseField(courses, "NMM 1411A/B", "prerequisites", "MATH 0110A/B.");
    expect(two.count).toBe(1);
    expect(two.source).toBe(courses.replace('"MHF4U \\"or\\" MCV4U."', '"MATH 0110A/B."'));

    expect(setCourseField(courses, "CBE 2220A", "title", "x").count).toBe(0);
  });

  const profs = `export const P = [
  { firstName: "A", lastName: "B", slug: "a-b", title: "Assistant Professor", courseCodes: [] },
  // note
  { firstName: "C", lastName: "D", slug: "c-d", title: "Professor", courseCodes: [] },
];`;

  it("edits and removes professor lines by slug", () => {
    expect(setProfessorTitle(profs, "a-b", "Associate Professor").source).toBe(profs.replace('"Assistant Professor"', '"Associate Professor"'));
    expect(setProfessorTitle(profs, "x-y", "Professor").count).toBe(0);
    const removed = removeProfessor(profs, "c-d");
    expect(removed.count).toBe(1);
    expect(removed.source).not.toContain("c-d");
    expect(removed.source).toContain('slug: "a-b"');
  });
});
