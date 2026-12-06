import { describe, expect, it } from "vitest";
import { firstCaseWorldState } from "@/domain/case/case-world-state";
import { evaluateGroundedTheory } from "@/domain/theory/grounded-theory-evaluator";
import type { SolutionTheoryField, TheorySupport } from "@/domain/shared/types";

describe("grounded theory", () => {
  const fields: SolutionTheoryField[] = ["culprit", "motive", "method", "crimeLocation"];
  const selected = { culprit: firstCaseWorldState.culpritId, motive: firstCaseWorldState.motive, method: firstCaseWorldState.method, crimeLocation: firstCaseWorldState.crimeLocation };
  const world = { ...firstCaseWorldState, gameplayVersion: 2 as const, solutionGraph: fields.map((theoryField) => ({ theoryField, value: selected[theoryField], supportIds: ["proof", "fact"], refutationIds: [] })) };
  const support = Object.fromEntries(fields.map((field) => [field, [{ type: "evidence", id: "proof" }, { type: "dialogue", id: "testimony" }]])) as TheorySupport;
  const input = { suspectId: selected.culprit, motive: selected.motive, method: selected.method, crimeLocation: selected.crimeLocation, support };
  const testimonies = [{ id: "testimony", revealedFactIds: ["fact"] }];
  it("separa conclusões corretas de conclusões sustentadas", () => {
    expect(evaluateGroundedTheory(world, input, testimonies).score).toBe(100);
    const guessed = { ...input, support: { culprit: [], motive: [], method: [], crimeLocation: [] } };
    expect(evaluateGroundedTheory(world, guessed, testimonies).score).toBe(40);
  });
  it("adicionar tudo não melhora a pontuação", () => {
    const indiscriminate = { ...input, support: { ...support, culprit: [...support.culprit, { type: "evidence" as const, id: "unrelated" }] } };
    const result = evaluateGroundedTheory(world, indiscriminate, testimonies);
    // Culprit: 16 + 24 × (2 covered − 1 unrelated) / 2 = 28; other fields full (60).
    expect(result.score).toBe(88);
    expect(result.assessment.culprit.irrelevantSources).toBe(1);
    expect(result.assessment.culprit.supported).toBe(false);
  });
  it("credita sustentação parcial de forma proporcional", () => {
    const partial = { ...input, support: { ...support, culprit: [{ type: "evidence" as const, id: "proof" }] } };
    const result = evaluateGroundedTheory(world, partial, testimonies);
    expect(result.assessment.culprit.points).toBe(28);
    expect(result.score).toBe(88);
  });
  it("anexar tudo não compensa", () => {
    const flood = Array.from({ length: 6 }, (_, index) => ({ type: "evidence" as const, id: `noise-${index}` }));
    const result = evaluateGroundedTheory(world, { ...input, support: { ...support, culprit: [...support.culprit, ...flood] } }, testimonies);
    expect(result.assessment.culprit.points).toBe(16);
  });
  it("a prova cobre o fato que ela mesma mostra", () => {
    const withShownFact = { ...world, facts: [...world.facts, { id: "fact", statement: "O que a prova mostra.", knownBy: [], source: { type: "evidence", referenceId: "proof" } }] } as typeof world;
    const onlyProof = { ...input, support: Object.fromEntries(fields.map((field) => [field, [{ type: "evidence", id: "proof" }]])) as TheorySupport };
    expect(evaluateGroundedTheory(withShownFact, onlyProof, []).score).toBe(100);
    expect(evaluateGroundedTheory(world, onlyProof, []).score).toBe(70);
  });
  it("o culpado pesa tanto quanto as outras três conclusões juntas", () => {
    const onlyCulprit = { ...input, motive: "outro", method: "outro", crimeLocation: "outro" };
    expect(evaluateGroundedTheory(world, onlyCulprit, testimonies).score).toBe(40);
  });
  it("reconstrói a solução sem concordância fixa de gênero ou artigo", () => {
    const text = evaluateGroundedTheory(world, input, testimonies).reconstruction;
    expect(text).toBe("Clara Almeida matou Ricardo Almeida. Motivo: Herança. Método: Estatueta de bronze. Local do crime: Biblioteca.");
  });
  it("uma fonte refutadora impede sustentação", () => {
    const refuted = { ...world, solutionGraph: world.solutionGraph.map((node) => ({ ...node, refutationIds: ["proof"] })) };
    expect(evaluateGroundedTheory(refuted, input, testimonies).assessment.culprit.refuted).toBe(true);
    expect(evaluateGroundedTheory(refuted, input, testimonies).score).toBe(40);
  });
  it("distingue somente confronto relacionado ao nó sem alterar a pontuação", () => {
    const worldWithLies = { ...world, lies: [
      { id: "relevant", suspectId: selected.culprit, statement: "Versão refutada", contradictedByEvidenceIds: ["proof"], contradictedByFactIds: [] },
      { id: "unrelated", suspectId: selected.culprit, statement: "Outra versão", contradictedByEvidenceIds: ["other-proof"], contradictedByFactIds: [] },
    ] };
    const result = evaluateGroundedTheory(worldWithLies, input, [{ ...testimonies[0], confrontedLieIds: ["relevant"] }]);
    expect(result.score).toBe(100);
    expect(result.assessment.culprit.confronted).toBe(true);
    const unrelated = evaluateGroundedTheory(worldWithLies, input, [{ ...testimonies[0], confrontedLieIds: ["unrelated"] }]);
    expect(unrelated.score).toBe(100);
    expect(unrelated.assessment.culprit.confronted).toBe(false);
  });
});
