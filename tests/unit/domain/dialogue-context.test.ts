import { describe, expect, it } from "vitest";
import { firstCaseWorldState } from "@/domain/case/case-world-state";
import { assessDialoguePressure, buildDialogueContext } from "@/domain/dialogue/dialogue-context";

describe("dialogue context", () => {
  const versionTwo = {
    ...firstCaseWorldState,
    gameplayVersion: 2 as const,
    facts: [{ id: "protected", statement: "Reconheço esse relógio.", knownBy: ["suspect_clara_almeida"], disclosure: "guarded" as const, revealConditions: [{ presentedEvidenceIds: ["evidence_broken_clock"] }] }],
  };

  it("v2 exige a prova relacionada apresentada, não descoberta ou pressão", () => {
    expect(buildDialogueContext(versionTwo, "suspect_clara_almeida", { pressure: "high", discoveredEvidenceIds: ["evidence_broken_clock"], presentedEvidenceIds: ["unrelated"] }).facts).toEqual([]);
    expect(buildDialogueContext(versionTwo, "suspect_clara_almeida", { presentedEvidenceIds: ["evidence_broken_clock"] }).facts).toHaveLength(1);
  });

  it("v2 preserva admissões e exige confronto comprovado quando configurado", () => {
    const world = { ...versionTwo, facts: [{ ...versionTwo.facts[0], disclosure: "hidden" as const, revealConditions: [{ presentedEvidenceIds: ["evidence_broken_clock"], confrontedLieId: "lie_clock" }] }] };
    expect(buildDialogueContext(world, "suspect_clara_almeida", { presentedEvidenceIds: ["evidence_broken_clock"] }).facts).toEqual([]);
    expect(buildDialogueContext(world, "suspect_clara_almeida", { presentedEvidenceIds: ["evidence_broken_clock"], confrontedLieIds: ["lie_clock"] }).facts).toHaveLength(1);
    expect(buildDialogueContext(world, "suspect_clara_almeida", { revealedFactIds: ["protected"] }).facts).toHaveLength(1);
  });

  it("não entrega fatos protegidos antes da descoberta ou da pressão", () => {
    const calm = buildDialogueContext(firstCaseWorldState, "suspect_clara_almeida", { pressure: "calm" });
    expect(calm.facts.map((fact) => fact.id)).toEqual(["fact_clara_alibi", "fact_clara_saw_marcos"]);

    const afterDiscovery = buildDialogueContext(firstCaseWorldState, "suspect_clara_almeida", {
      pressure: "calm",
      discoveredEvidenceIds: ["evidence_broken_clock"],
    });
    expect(afterDiscovery.facts.map((fact) => fact.id)).toContain("fact_clara_clock");

    const underPressure = buildDialogueContext(firstCaseWorldState, "suspect_clara_almeida", { pressure: "high" });
    expect(underPressure.facts.map((fact) => fact.id)).toContain("fact_clara_inheritance");

    const alreadyRevealed = buildDialogueContext(firstCaseWorldState, "suspect_clara_almeida", {
      pressure: "calm",
      revealedFactIds: ["fact_clara_inheritance"],
    });
    expect(alreadyRevealed.facts.map((fact) => fact.id)).toContain("fact_clara_inheritance");
  });

  it("aumenta a pressão por confronto ou repetição, não por três perguntas comuns", () => {
    const ordinaryHistory = [
      { question: "Onde você trabalha?" },
      { question: "Há quanto tempo conhece Ricardo?" },
      { question: "Quando chegou ao escritório?" },
    ];
    expect(assessDialoguePressure("O que você ouviu?", ordinaryHistory)).toBe("calm");
    expect(assessDialoguePressure("Você está mentindo?", ordinaryHistory)).toBe("high");
    expect(assessDialoguePressure("Você confessa que matou Ricardo?", ordinaryHistory)).toBe("high");
    expect(assessDialoguePressure("Você sabe quem matou Ricardo?", ordinaryHistory)).toBe("calm");
    expect(assessDialoguePressure("Onde você trabalha?", [...ordinaryHistory, { question: "Onde você trabalha?" }])).toBe("high");
  });
});
