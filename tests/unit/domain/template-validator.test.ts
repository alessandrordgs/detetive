import { describe, expect, it } from "vitest";
import { validateTemplate } from "@/domain/validation/template-validator";
import { proceduralCaseCopy, validProceduralWorldState } from "../../fixtures/procedural-world-state";

describe("validateTemplate", () => {
  it("aceita hotspots, evidências e categorias compatíveis", () => {
    expect(validateTemplate(validProceduralWorldState)).toEqual([]);
  });

  it("rejeita hotspot fora do template", () => {
    const worldState = proceduralCaseCopy();
    worldState.hotspots = [{ ...worldState.hotspots[0], id: "balcony" }, ...worldState.hotspots.slice(1)];
    expect(validateTemplate(worldState)).toContain("Hotspot não permitido: balcony.");
  });

  it("rejeita toda evidência sem hotspot", () => {
    const worldState = proceduralCaseCopy();
    worldState.hotspots = worldState.hotspots.filter((hotspot) => hotspot.evidenceId !== "evidence_camera");
    expect(validateTemplate(worldState)).toContain("Evidência evidence_camera não está associada a nenhum hotspot.");
  });

  it("rejeita categoria incompatível mesmo quando a evidência está órfã", () => {
    const worldState = proceduralCaseCopy();
    worldState.evidences = worldState.evidences.map((evidence) => evidence.id === "evidence_camera" ? { ...evidence, category: "behavioral" } : evidence);
    expect(validateTemplate(worldState)).toContain("Categoria behavioral não é compatível com library.");
  });
});
