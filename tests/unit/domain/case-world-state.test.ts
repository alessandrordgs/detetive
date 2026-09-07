import { describe, expect, it } from "vitest";
import { firstCaseWorldState } from "@/domain/case/case-world-state";

describe("firstCaseWorldState", () => {
  it("mantém a verdade do caso imutável", () => {
    expect(Object.isFrozen(firstCaseWorldState)).toBe(true);
    expect(Object.isFrozen(firstCaseWorldState.suspects)).toBe(true);
    expect(Object.isFrozen(firstCaseWorldState.suspects[0])).toBe(true);
    expect(Object.isFrozen(firstCaseWorldState.facts)).toBe(true);
    expect(Object.isFrozen(firstCaseWorldState.facts[0])).toBe(true);
  });

  it("mantém o local do crime distinto do álibi", () => {
    expect(firstCaseWorldState.crimeLocation).toBe("biblioteca");
    expect(firstCaseWorldState.suspects[0].alibi).toBe("Disse estar no quarto");
  });

  it("usa um template de cena e hotspots autorizados", () => {
    expect(firstCaseWorldState.sceneTemplate).toBe("library");
    expect(firstCaseWorldState.hotspots).toHaveLength(5);
    expect(firstCaseWorldState.hotspots.every((hotspot) => firstCaseWorldState.evidences.some((evidence) => evidence.id === hotspot.evidenceId))).toBe(true);
  });

  it("dá ao gerente do hotel os registros que ele controla", () => {
    const luizFacts = firstCaseWorldState.facts.filter((fact) => fact.knownBy.includes("suspect_luiz_costa"));
    const evidencesHeCanMention = luizFacts.map((fact) => fact.evidenceId);

    expect(evidencesHeCanMention).toContain("evidence_hotel_log");
    expect(evidencesHeCanMention).toContain("evidence_camera");
  });
});
