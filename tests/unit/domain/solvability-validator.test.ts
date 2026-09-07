import { describe, expect, it } from "vitest";
import { validateSolvability } from "@/domain/validation/solvability-validator";
import { proceduralCaseCopy, validProceduralWorldState } from "../../fixtures/procedural-world-state";

describe("validateSolvability", () => {
  it("aceita uma solução única com suporte e refutação dos concorrentes", () => {
    expect(validateSolvability(validProceduralWorldState)).toEqual([]);
  });

  it("rejeita resposta correta sem fato e evidência", () => {
    const worldState = proceduralCaseCopy();
    worldState.solutionGraph = worldState.solutionGraph.map((node) => node.theoryField === "method" && node.value === worldState.method ? { ...node, supportIds: ["evidence_bronze"] } : node);
    expect(validateSolvability(worldState)).toContain("A solução para method precisa de fato e evidência disponíveis.");
  });

  it("rejeita uma solução concorrente não refutada", () => {
    const worldState = proceduralCaseCopy();
    worldState.solutionGraph = worldState.solutionGraph.map((node) => node.theoryField === "culprit" && node.value === "suspect_marcos_silva" ? { ...node, refutationIds: [] } : node);
    expect(validateSolvability(worldState)).toContain("A solução concorrente culprit=suspect_marcos_silva não foi refutada.");
  });

  it("rejeita nó apontando para evidência inexistente", () => {
    const worldState = proceduralCaseCopy();
    worldState.solutionGraph = worldState.solutionGraph.map((node) => node.theoryField === "motive" && node.value === worldState.motive ? { ...node, supportIds: ["fact_clara_inheritance", "evidence_unknown"] } : node);
    expect(validateSolvability(worldState)).toContain("O nó motive=herança referencia informação inexistente.");
  });

  it("rejeita solução apoiada em fato que nunca pode ser revelado", () => {
    const worldState = proceduralCaseCopy();
    worldState.facts = worldState.facts.map((fact) => fact.id === "fact_clara_inheritance" ? { ...fact, disclosure: "hidden" } : fact);

    expect(validateSolvability(worldState)).toContain("O nó motive=herança depende de fato oculto que não pode ser revelado.");
  });
});
