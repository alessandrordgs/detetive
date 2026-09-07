import type { ProceduralWorldState } from "@/domain/shared/types";
import { sceneTemplates } from "@/domain/case/scene-templates";

export function validateTemplate(worldState: ProceduralWorldState) {
  const contract = sceneTemplates[worldState.sceneTemplate];
  if (!contract) return [`Template de cena não suportado: ${worldState.sceneTemplate}.`];

  const errors: string[] = [];
  const evidenceIds = new Set(worldState.evidences.map((evidence) => evidence.id));
  const linkedEvidenceIds = new Set<string>();
  for (const hotspot of worldState.hotspots) {
    const semanticHotspotId = hotspot.id === "hotspot_log" ? "guest-log" : hotspot.id.replace(/^hotspot_/, "");
    if (!contract.hotspots.includes(semanticHotspotId)) errors.push(`Hotspot não permitido: ${hotspot.id}.`);
    if (!evidenceIds.has(hotspot.evidenceId)) errors.push(`Hotspot ${hotspot.id} referencia evidência inexistente.`);
    linkedEvidenceIds.add(hotspot.evidenceId);
  }
  for (const evidence of worldState.evidences) {
    if (!linkedEvidenceIds.has(evidence.id)) errors.push(`Evidência ${evidence.id} não está associada a nenhum hotspot.`);
    if (!contract.evidenceCategories.includes(evidence.category)) errors.push(`Categoria ${evidence.category} não é compatível com ${worldState.sceneTemplate}.`);
  }
  return errors;
}
