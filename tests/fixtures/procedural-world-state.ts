import { firstCaseWorldState } from "@/domain/case/case-world-state";
import type { ProceduralWorldState } from "@/domain/shared/types";

export const validProceduralWorldState: ProceduralWorldState = {
  ...firstCaseWorldState,
  title: "O silêncio da biblioteca",
  briefing: "Ricardo Almeida foi encontrado morto na biblioteca, enquanto quatro pessoas ainda permaneciam no hotel.",
  methodCategory: "blunt-force",
  timeline: [
    { id: "event_marcos_exit", kind: "movement", time: "21:35", endTime: "21:40", location: "saguão", participantIds: ["suspect_marcos_silva"], description: "Marcos deixa o hotel." },
    { id: "event_crime", kind: "crime", time: "21:45", endTime: "21:50", location: "biblioteca", participantIds: ["victim_ricardo_almeida", "suspect_clara_almeida"], description: "Ricardo é atingido na biblioteca." },
    { id: "event_helena_lobby", kind: "alibi", time: "21:45", endTime: "22:00", location: "saguão", participantIds: ["suspect_helena_dias", "suspect_luiz_costa"], description: "Helena aguarda no saguão diante de Luiz." },
    { id: "event_discovery", kind: "discovery", time: "22:05", endTime: "22:10", location: "biblioteca", participantIds: ["suspect_luiz_costa"], description: "Luiz encontra Ricardo." },
  ],
  facts: firstCaseWorldState.facts
    .filter((fact) => fact.id !== "fact_clara_saw_marcos")
    .map((fact) => ({
      ...fact,
      source: { type: "evidence" as const, referenceId: fact.evidenceId ?? "evidence_hotel_log" },
    })),
  evidences: firstCaseWorldState.evidences.map((evidence) => ({
    ...evidence,
    compatibleMethodCategories: evidence.id === "evidence_bronze" ? ["blunt-force" as const] : [],
  })),
  theoryOptions: {
    motive: [
      ...firstCaseWorldState.theoryOptions.motive,
      { value: "vingança profissional", label: "Vingança profissional", requires: [["fact_marcos_argument"]] },
    ],
    method: [
      ...firstCaseWorldState.theoryOptions.method,
      { value: "veneno", label: "Veneno", requires: [["evidence_hotel_log"]] },
    ],
    crimeLocation: [
      ...firstCaseWorldState.theoryOptions.crimeLocation,
      { value: "saguão", label: "Saguão", requires: [["fact_helena_lobby"]] },
    ],
  },
  secrets: [
    { id: "secret_will", suspectId: "suspect_helena_dias", statement: "Ricardo pretendia alterar o testamento.", revealedByFactIds: ["fact_helena_will"] },
  ],
  lies: [
    { id: "lie_clara_room", suspectId: "suspect_clara_almeida", statement: "Clara diz ter permanecido no quarto.", contradictedByFactIds: ["fact_luiz_clara"], contradictedByEvidenceIds: ["evidence_camera"] },
  ],
  solutionGraph: [
    { theoryField: "culprit", value: "suspect_clara_almeida", supportIds: ["fact_luiz_clara", "evidence_camera"], refutationIds: [] },
    { theoryField: "culprit", value: "suspect_marcos_silva", supportIds: ["fact_marcos_argument"], refutationIds: ["fact_marcos_departure", "evidence_camera"] },
    { theoryField: "culprit", value: "suspect_helena_dias", supportIds: [], refutationIds: ["fact_helena_lobby"] },
    { theoryField: "culprit", value: "suspect_luiz_costa", supportIds: [], refutationIds: ["fact_luiz_reception"] },
    { theoryField: "motive", value: "herança", supportIds: ["fact_clara_inheritance", "evidence_will"], refutationIds: [] },
    { theoryField: "motive", value: "vingança profissional", supportIds: ["fact_marcos_argument"], refutationIds: ["fact_marcos_departure"] },
    { theoryField: "method", value: "estatueta de bronze", supportIds: ["fact_luiz_statue", "evidence_bronze"], refutationIds: [] },
    { theoryField: "method", value: "veneno", supportIds: [], refutationIds: ["evidence_bronze"] },
    { theoryField: "crimeLocation", value: "biblioteca", supportIds: ["fact_clara_clock", "evidence_broken_clock"], refutationIds: [] },
    { theoryField: "crimeLocation", value: "saguão", supportIds: [], refutationIds: ["fact_helena_lobby", "evidence_broken_clock"] },
  ],
};

export function proceduralCaseCopy() {
  return structuredClone(validProceduralWorldState) as ProceduralWorldState;
}

export function proceduralV2Copy(): ProceduralWorldState {
  const world = proceduralCaseCopy();
  return { ...world, gameplayVersion: 2, facts: world.facts.map((fact) => ({ ...fact, revealConditions: fact.disclosure === "open" ? [] : [{ presentedEvidenceIds: [fact.evidenceId ?? "evidence_hotel_log"] }] })) };
}
