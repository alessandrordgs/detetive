import type { CaseWorldState } from "@/domain/shared/types";

type TheoryInput = {
  suspectId: string;
  motive: string;
  method: string;
  crimeLocation: string;
  evidenceIds: string[];
};

export function evaluateTheory(worldState: CaseWorldState, theory: TheoryInput) {
  const correctFields: string[] = [];
  let score = 0;

  if (theory.suspectId === worldState.culpritId) {
    score += 40;
    correctFields.push("culpado");
  }
  if (theory.motive === worldState.motive) {
    score += 20;
    correctFields.push("motivo");
  }
  if (theory.method === worldState.method) {
    score += 10;
    correctFields.push("método");
  }
  if (theory.crimeLocation === worldState.crimeLocation) {
    score += 10;
    correctFields.push("local do crime");
  }

  const decisiveEvidence = worldState.evidences.filter((evidence) => evidence.decisive).map((evidence) => evidence.id);
  const selectedDecisiveEvidence = [...new Set(theory.evidenceIds)].filter((evidenceId) => decisiveEvidence.includes(evidenceId));
  const evidenceScore = decisiveEvidence.length === 0 ? 0 : Math.round((selectedDecisiveEvidence.length / decisiveEvidence.length) * 20);
  score = Math.min(100, score + evidenceScore);
  if (evidenceScore > 0) correctFields.push("evidências");

  const classification = score >= 90 ? "Detetive extraordinária" : score >= 70 ? "Boa detetive" : score >= 40 ? "Investigação promissora" : "Caso inconclusivo";
  const culprit = worldState.suspects.find((suspect) => suspect.id === worldState.culpritId);

  return {
    score,
    correctFields,
    decisiveEvidenceIds: selectedDecisiveEvidence,
    classification,
    reconstruction: `${culprit?.name} matou ${worldState.victim.name} na ${worldState.crimeLocation} com ${worldState.method}, motivada por ${worldState.motive}.`,
  };
}
