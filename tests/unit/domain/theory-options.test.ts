import { describe, expect, it } from "vitest";
import { firstCaseWorldState } from "@/domain/case/case-world-state";
import { getTheoryOptions } from "@/domain/theory/theory-options";

describe("getTheoryOptions", () => {
  it("mantém o campo fechado enquanto nenhuma hipótese foi sustentada", () => {
    expect(getTheoryOptions(firstCaseWorldState, [], []).motives).toEqual([]);
  });

  it("abre todas as hipóteses do campo, em ordem alfabética, assim que uma destrava", () => {
    const options = getTheoryOptions(firstCaseWorldState, ["evidence_will"], []);
    expect(options.motives.map((option) => option.label)).toEqual(["Herança", "Vingança profissional"]);
    const fromDistractor = getTheoryOptions(firstCaseWorldState, [], ["fact_marcos_argument"]);
    expect(fromDistractor.motives).toEqual(options.motives);
  });

  it("não depende da ordem em que o gerador escreveu as opções", () => {
    const reversed = { ...firstCaseWorldState, theoryOptions: { ...firstCaseWorldState.theoryOptions, method: [...firstCaseWorldState.theoryOptions.method].reverse() } };
    expect(getTheoryOptions(reversed, ["evidence_bronze"], []).methods).toEqual(getTheoryOptions(firstCaseWorldState, ["evidence_bronze"], []).methods);
  });

  it("conta como descoberto o fato que vem de uma prova já examinada", () => {
    const world = {
      ...firstCaseWorldState,
      facts: [...firstCaseWorldState.facts, { id: "fact_from_cup", statement: "A xícara tinha resíduo.", knownBy: [], source: { type: "evidence", referenceId: "evidence_cup" } }],
      theoryOptions: { ...firstCaseWorldState.theoryOptions, method: [{ value: "m1", label: "Método", requires: [["fact_from_cup", "evidence_cup"]] }] },
    } as typeof firstCaseWorldState;
    expect(getTheoryOptions(world, [], []).methods).toEqual([]);
    expect(getTheoryOptions(world, ["evidence_cup"], []).methods).toEqual([{ value: "m1", label: "Método" }]);
  });
});
