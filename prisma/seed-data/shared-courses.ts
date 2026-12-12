import type { Term } from "../../app/generated/prisma/client";
import type { UpperYearCourse } from "./upper-year-courses";

/**
 * Courses required across most or all engineering disciplines (confirmed by
 * cross-referencing every discipline's official Progression Sheet -- these 8
 * codes turned up as a requirement on nearly every one), but not "owned" by
 * any single discipline the way e.g. MME 2202A/B belongs to Mechanical.
 *
 * Deliberately seeded with disciplineId left null rather than folded into
 * "first-year" (which specifically means Year 1) or forced into one
 * arbitrary owning discipline -- these are Year 2-4 courses shared across
 * many programs, and a null discipline is a more honest representation than
 * either alternative. They still surface correctly in each discipline's
 * /paths view via the existing cross-discipline prerequisite expansion
 * (selectDisciplineSubgraph in lib/prereq-graph.ts already pulls in a
 * prerequisite from outside the selected discipline), and still show up in
 * the default unfiltered /browse view -- they just won't match an active
 * discipline filter, which is accurate: they aren't "of" any one discipline.
 */
export const SHARED_COURSES: UpperYearCourse[] = [
  {
    code: "NMM 2270A/B",
    title: "Applied Mathematics for Engineering II",
    description: "First and higher order ODEs, initial and boundary value problems, mass-spring systems and RLC circuits, Laplace transforms, and Fourier series.",
    yearLevel: 2,
    termsOffered: ["FALL", "WINTER"] as Term[],
    isCore: true,
    prerequisites: "NMM 1411A/B or the former Applied MATH 1411A/B, and NMM 1414A/B or the former Applied MATH 1414A/B or the former Applied MATH 1413.",
    antirequisites: "Applied MATH 2402A/B or the former Applied MATH 2270A/B.",
  },
  {
    code: "NMM 2276A/B",
    title: "Applied Mathematics for Electrical and Mechanical Engineering III",
    description: "Orthogonal expansions, Fourier series and transforms, multiple integration, vector fields, line/surface/flux integrals, and the Green, Gauss, and Stokes theorems.",
    yearLevel: 2,
    termsOffered: ["FALL", "WINTER"] as Term[],
    isCore: true,
    prerequisites: "NMM 2270A/B or the former Applied MATH 2270A/B.",
    antirequisites: "Calculus 2302A/B; Calculus 2303A/B; MATH 2500A/B; NMM 2277A/B; the former Applied MATH 2276A/B; the former Applied MATH 2277A/B; the former Calculus 2502A/B; the former Calculus 2503A/B.",
  },
  {
    code: "NMM 2277A/B",
    title: "Applied Mathematics for Chemical and Civil Engineering III",
    description: "Orthogonal expansions and Fourier series, partial differential equations, the wave/diffusion/Laplace equations, multiple integration, vector fields, and the Green, Gauss, and Stokes theorems.",
    yearLevel: 2,
    termsOffered: ["FALL", "WINTER"] as Term[],
    isCore: true,
    prerequisites: "NMM 2270A/B or the former Applied MATH 2270A/B.",
    antirequisites: "Calculus 2302A/B; Calculus 2303A/B; MATH 2500A/B; NMM 2276A/B; the former Applied MATH 2276A/B; the former Applied MATH 2277A/B; the former Calculus 2502A/B; the former Calculus 2503A/B.",
  },
  {
    code: "NMM 3415A/B",
    title: "Advanced Applied Mathematics for Electrical Engineering",
    description: "Complex analysis and complex integration, boundary value problems, separation of variables, and Fourier series/transform methods for PDEs, applied to electrical engineering.",
    yearLevel: 3,
    termsOffered: ["FALL", "WINTER"] as Term[],
    isCore: true,
    prerequisites: "NMM 2270A/B or the former Applied MATH 2270A/B, and NMM 2276A/B or the former Applied MATH 2276A/B.",
    antirequisites: "Applied MATH 3413A/B.",
  },
  {
    code: "SS 2141A/B",
    title: "Applied Probability and Statistics for Engineers",
    description: "An introduction to statistics emphasizing the applied probability models used in electrical and civil engineering -- samples, probability distributions, estimation, correlation, and regression.",
    yearLevel: 2,
    termsOffered: ["FALL", "WINTER"] as Term[],
    isCore: true,
    prerequisites: "0.5 course from Calculus 1000A/B, Calculus 1500A/B, NMM 1412A/B, the former Applied MATH 1412A/B, plus 0.5 course from Calculus 1301A/B, Calculus 1501A/B, NMM 1414A/B, the former Applied MATH 1414A/B. The former Applied MATH 1413 may also be used to meet this 1.0 course prerequisite.",
    antirequisites: "All other courses in Introductory Statistics (except DS 1000A/B, SS 1023A/B or SS 1024A/B): BIOL 2244A/B, ECON 2122A/B, ECON 2222A/B, Geography and Environment 2210A/B, HS 3801A/B, MOS 2242A/B, PSYCH 2811A/B or the former PSYCH 2810, PSYCH 2801F/G or the former PSYCH 2820E, PSYCH 2830A/B, PSYCH 2850A/B, PSYCH 2851A/B, SOC 2205A/B, SS 2035, SS 2143A/B, SS 2244A/B, SS 2858A/B, the former Social Work 2207A/B.",
  },
  {
    code: "SS 2143A/B",
    title: "Applied Statistics and Data Analysis for Engineers",
    description: "A data-driven introduction to statistics for Chemical and Mechanical Engineering -- exploratory data analysis, probability distributions, estimation, correlation and regression, and design of experiments.",
    yearLevel: 2,
    termsOffered: ["FALL", "WINTER"] as Term[],
    isCore: true,
    prerequisites: "0.5 course from NMM 1412A/B, Calculus 1000A/B, Calculus 1500A/B, the former Applied MATH 1412A/B, plus 0.5 course from NMM 1414A/B, Calculus 1301A/B, Calculus 1501A/B, the former Applied MATH 1414A/B. The former Applied MATH 1413 may also be used to meet this 1.0 course prerequisite.",
    antirequisites: "All other courses in Introductory Statistics (except SS 1023A/B, DS 1000A/B or SS 1024A/B): BIOL 2244A/B, ECON 2122A/B, ECON 2222A/B, Geography and Environment 2210A/B, HS 3801A/B, MOS 2242A/B, PSYCH 2811A/B or the former PSYCH 2810, PSYCH 2801F/G or the former PSYCH 2820E, PSYCH 2830A/B, PSYCH 2850A/B, PSYCH 2851A/B, Social Work 2207A/B, SOC 2205A/B, SS 2035, SS 2141A/B, SS 2244A/B, SS 2858A/B.",
  },
  {
    code: "WRIT 2130F/G",
    title: "Building Better (Communication) Bridges: Rhetoric & Professional Communication for Engineers",
    description: "Rhetorical principles and the practice of written, oral, and visual communication in professional engineering contexts, including drafting, designing, editing, and revising technical documents.",
    yearLevel: 2,
    termsOffered: ["FALL", "WINTER"] as Term[],
    isCore: true,
    prerequisites: "ES 1050.",
    antirequisites: "The former Engineering Science 2211F/G.",
  },
  {
    code: "ELI 4110F/G",
    title: "The Ethical Engineer",
    description: "Analyzes the PEO Code of Ethics, legal principles, and leadership character, applied to real engineering cases and the ethics and sustainability of emerging technologies.",
    yearLevel: 4,
    termsOffered: ["FALL", "WINTER"] as Term[],
    isCore: true,
    prerequisites: "Completion of third year of any Engineering program, or registration in Year 3 Integrated Engineering.",
    antirequisites: "The former Engineering Science 4498F/G.",
  },
  {
    code: "DS 3000A/B",
    title: "Introduction to Machine Learning",
    description: "Estimation, optimization, prediction, generalization, and regularization, across supervised (linear models, decision trees, neural networks) and unsupervised (clustering, dimensionality reduction) learning.",
    yearLevel: 3,
    termsOffered: ["FALL", "WINTER"] as Term[],
    isCore: true,
    prerequisites: "(DS 1200A/B or CS 1026A/B or CS 1027A/B or CS 2120A/B or Digital Humanities 2220A/B or ES 1036A/B or DS 2000A/B or Integrated Science 2002B or SS 2864A/B); (DS 2000A/B or Integrated Science 2002B or SS 2857A/B or 0.5 course from the Introductory Statistics Course List); (MATH 1600A/B or NMM 1411A/B or the former Applied MATH 1411A/B or DS 2100A); (Calculus 1000A/B or Calculus 1500A/B or NMM 1412A/B or the former Applied MATH 1412A/B or DS 2100A). Note that DS 2000A/B, Integrated Science 2002B and DS 2100A can be used to fulfill multiple prerequisites.",
    antirequisites: "The former CS 4414A/B; the former SS 3850F/G; the former SE 4460A/B.",
  },
];
