import { describe, expect, it } from "vitest";
import { firstCaseWorldState } from "@/domain/case/case-world-state";
import { evaluateTheory } from "@/domain/theory/theory-evaluator";

describe("evaluateTheory", () => {
  it("pontua uma teoria completa de forma determinística", () => {
    const result = evaluateTheory(firstCaseWorldState, {
      suspectId: "suspect_clara_almeida",
      motive: "herança",
      method: "estatueta de bronze",
      crimeLocation: "biblioteca",
      evidenceIds: ["evidence_broken_clock", "evidence_camera", "evidence_bronze"],
    });
    expect(result.score).toBe(100);
    expect(result.classification).toBe("Detetive extraordinária");
  });

  it("não concede pontos por respostas incorretas", () => {
    const result = evaluateTheory(firstCaseWorldState, {
      suspectId: "suspect_marcos_silva",
      motive: "dinheiro",
      method: "veneno",
      crimeLocation: "saguão",
      evidenceIds: [],
    });
    expect(result.score).toBe(0);
  });

  it("não produz NaN quando um estado legado não possui evidência decisiva", () => {
    const worldState = { ...firstCaseWorldState, evidences: firstCaseWorldState.evidences.map((evidence) => ({ ...evidence, decisive: false })) };
    const result = evaluateTheory(worldState, {
      suspectId: worldState.culpritId,
      motive: worldState.motive,
      method: worldState.method,
      crimeLocation: worldState.crimeLocation,
      evidenceIds: [],
    });
    expect(Number.isFinite(result.score)).toBe(true);
    expect(result.score).toBe(80);
  });

  it("não pontua a mesma evidência decisiva mais de uma vez", () => {
    const result = evaluateTheory(firstCaseWorldState, {
      suspectId: "suspect_marcos_silva",
      motive: "dinheiro",
      method: "veneno",
      crimeLocation: "saguão",
      evidenceIds: Array.from({ length: 8 }, () => "evidence_broken_clock"),
    });

    expect(result.score).toBe(7);
    expect(result.decisiveEvidenceIds).toEqual(["evidence_broken_clock"]);
  });
});
