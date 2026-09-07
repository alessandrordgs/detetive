import { describe, expect, it } from "vitest";
import { proceduralV2Copy } from "../../fixtures/procedural-world-state";
import { validateRevealConditions } from "@/domain/validation/reveal-conditions-validator";

describe("reveal condition reachability", () => {
  it("aceita caminhos por provas acessíveis", () => {
    expect(validateRevealConditions(proceduralV2Copy())).toEqual([]);
  });
  it("rejeita ciclo entre confronto e fato necessário à sua refutação", () => {
    const world = proceduralV2Copy();
    const requiredId = world.lies[0].contradictedByFactIds[0];
    world.facts = world.facts.map((fact) => fact.id === requiredId ? { ...fact, disclosure: "hidden", revealConditions: [{ presentedEvidenceIds: [], confrontedLieId: world.lies[0].id }] } : fact);
    expect(validateRevealConditions(world).some((error) => error.includes("circular"))).toBe(true);
  });
  it("aceita uma alternativa independente que quebra o ciclo", () => {
    const world = proceduralV2Copy();
    const requiredId = world.lies[0].contradictedByFactIds[0];
    world.facts = world.facts.map((fact) => fact.id === requiredId ? { ...fact, disclosure: "hidden", revealConditions: [{ presentedEvidenceIds: [world.evidences[0].id] }] } : fact);
    expect(validateRevealConditions(world)).toEqual([]);
  });
});
