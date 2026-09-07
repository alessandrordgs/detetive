import type { EvidenceCategory, SceneTemplate } from "@/domain/shared/types";

export type SceneTemplateContract = {
  sceneTemplate: SceneTemplate;
  sceneLabel: string;
  hotspots: readonly string[];
  evidenceCategories: readonly EvidenceCategory[];
};

export const sceneTemplates: Record<SceneTemplate, SceneTemplateContract> = {
  library: { sceneTemplate: "library", sceneLabel: "Biblioteca", hotspots: ["desk", "window", "clock", "shelf", "camera", "guest-log"], evidenceCategories: ["physical", "documentary", "temporal", "testimonial"] },
  "hotel-room": { sceneTemplate: "hotel-room", sceneLabel: "Quarto de hotel", hotspots: ["bed", "suitcase", "mirror", "phone", "balcony", "minibar"], evidenceCategories: ["physical", "documentary", "behavioral"] },
  office: { sceneTemplate: "office", sceneLabel: "Escritório", hotspots: ["desk", "safe", "computer", "drawer", "window", "archive"], evidenceCategories: ["physical", "documentary", "temporal", "behavioral"] },
  lobby: { sceneTemplate: "lobby", sceneLabel: "Saguão", hotspots: ["reception", "sofa", "camera", "elevator", "guest-log"], evidenceCategories: ["documentary", "testimonial", "temporal", "behavioral"] },
  hallway: { sceneTemplate: "hallway", sceneLabel: "Corredor", hotspots: ["door", "camera", "cart", "lamp", "carpet", "elevator"], evidenceCategories: ["physical", "documentary", "temporal", "behavioral"] },
};
