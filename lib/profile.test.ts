import { describe, expect, it } from "vitest";
import { parseProgramForm, splitProgram } from "./profile";

const disciplines = [
  { id: "electrical", isCombinedDegree: false },
  { id: "civil", isCombinedDegree: false },
  { id: "aise", isCombinedDegree: true },
  { id: "biomedical", isCombinedDegree: true },
];

function form(fields: Record<string, string>) {
  const data = new FormData();
  for (const [k, v] of Object.entries(fields)) data.set(k, v);
  return data;
}

describe("parseProgramForm", () => {
  it("reads a discipline and a double degree", () => {
    expect(parseProgramForm(form({ disciplineId: "electrical", doubleDegreeId: "aise" }), disciplines)).toEqual({
      disciplineId: "electrical",
      doubleDegreeId: "aise",
    });
  });

  it("treats empty fields as not set", () => {
    expect(parseProgramForm(form({ disciplineId: "", doubleDegreeId: "" }), disciplines)).toEqual({
      disciplineId: null,
      doubleDegreeId: null,
    });
  });

  it("drops a double degree sent as the discipline, and the reverse", () => {
    expect(parseProgramForm(form({ disciplineId: "aise", doubleDegreeId: "civil" }), disciplines)).toEqual({
      disciplineId: null,
      doubleDegreeId: null,
    });
  });

  it("drops unknown ids", () => {
    expect(parseProgramForm(form({ disciplineId: "nope", doubleDegreeId: "nope" }), disciplines)).toEqual({
      disciplineId: null,
      doubleDegreeId: null,
    });
  });
});

describe("splitProgram", () => {
  it("passes a current profile through", () => {
    expect(splitProgram({ disciplineId: "electrical", doubleDegreeId: "aise" }, disciplines)).toEqual({
      disciplineId: "electrical",
      doubleDegreeId: "aise",
    });
  });

  it("reads an older profile with a double degree as its discipline", () => {
    expect(splitProgram({ disciplineId: "biomedical", doubleDegreeId: null }, disciplines)).toEqual({
      disciplineId: null,
      doubleDegreeId: "biomedical",
    });
  });
});
