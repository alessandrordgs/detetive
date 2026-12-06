import { describe, expect, it } from "vitest";
import { validateConsistency } from "@/domain/validation/consistency-validator";
import { proceduralCaseCopy, validProceduralWorldState } from "../../fixtures/procedural-world-state";

describe("validateConsistency", () => {
  it("aceita um caso estruturalmente consistente", () => {
    expect(validateConsistency(validProceduralWorldState)).toEqual([]);
  });

  it("rejeita culpado sem oportunidade no evento do crime", () => {
    const worldState = proceduralCaseCopy();
    worldState.timeline = worldState.timeline.map((event) => event.kind === "crime" ? { ...event, participantIds: [worldState.victim.id] } : event);
    expect(validateConsistency(worldState)).toContain("O culpado não possui oportunidade no evento do crime.");
  });

  it("rejeita participante em dois locais no mesmo intervalo", () => {
    const worldState = proceduralCaseCopy();
    worldState.timeline = [...worldState.timeline, { id: "event_impossible", kind: "movement", time: "21:46", endTime: "21:48", location: "corredor", participantIds: [worldState.culpritId], description: "Clara aparece no corredor." }];
    expect(validateConsistency(worldState).some((error) => error.includes("aparece em locais incompatíveis"))).toBe(true);
  });

  it("rejeita conhecimento de evento por quem não participou", () => {
    const worldState = proceduralCaseCopy();
    worldState.facts = [{ ...worldState.facts[0], knownBy: ["suspect_helena_dias"], source: { type: "event", referenceId: "event_crime" } }, ...worldState.facts.slice(1)];
    expect(validateConsistency(worldState)).toContain("Fato fact_clara_alibi atribui conhecimento impossível sobre o evento event_crime.");
  });

  it("rejeita método sem evidência material compatível", () => {
    const worldState = proceduralCaseCopy();
    worldState.evidences = worldState.evidences.map((evidence) => ({ ...evidence, compatibleMethodCategories: [] }));
    expect(validateConsistency(worldState)).toContain("O método não possui evidência compatível com a categoria da arma ou mecanismo.");
  });

  it("rejeita horários fora do relógio e caso sem evidência decisiva", () => {
    const worldState = proceduralCaseCopy();
    worldState.timeline = worldState.timeline.map((event, index) => index === 0 ? { ...event, time: "25:00", endTime: "26:00" } : event);
    worldState.evidences = worldState.evidences.map((evidence) => ({ ...evidence, decisive: false }));
    const errors = validateConsistency(worldState);
    expect(errors.some((error) => error.includes("intervalo de tempo impossível"))).toBe(true);
    expect(errors).toContain("O caso precisa ter ao menos uma evidência decisiva.");
  });

  it("rejeita suspeito sem nenhum fato e suspeito que concentra o caso", () => {
    const worldState = proceduralCaseCopy();
    const [first, second] = worldState.suspects;
    worldState.facts = worldState.facts.map((fact) => ({ ...fact, knownBy: fact.knownBy.filter((id) => id !== second.id).concat(fact.knownBy.includes(first.id) ? [] : [first.id]) }));
    const errors = validateConsistency(worldState);
    expect(errors.some((error) => error.includes(`${second.id} não conhece nenhum fato`))).toBe(true);
    expect(errors.some((error) => error.includes(`${first.id} conhece`))).toBe(true);
  });
});

