import type { ProceduralWorldState } from "@/domain/shared/types";
import { validateRevealConditions } from "./reveal-conditions-validator";

export function validateSolvability(worldState: ProceduralWorldState) {
  const errors: string[] = validateRevealConditions(worldState);
  const expectedFields = ["culprit", "motive", "method", "crimeLocation"] as const;
  const factIds = new Set(worldState.facts.map((fact) => fact.id));
  const hiddenFactIds = new Set(worldState.facts.filter((fact) => worldState.gameplayVersion !== 2 && fact.disclosure === "hidden").map((fact) => fact.id));
  const evidenceIds = new Set(worldState.evidences.map((evidence) => evidence.id));
  const correctValues = {
    culprit: worldState.culpritId,
    motive: worldState.motive,
    method: worldState.method,
    crimeLocation: worldState.crimeLocation,
  };
  const candidateValues = {
    culprit: worldState.suspects.map((suspect) => suspect.id),
    motive: worldState.theoryOptions.motive.map((option) => option.value),
    method: worldState.theoryOptions.method.map((option) => option.value),
    crimeLocation: worldState.theoryOptions.crimeLocation.map((option) => option.value),
  };

  for (const theoryField of expectedFields) {
    const candidates = candidateValues[theoryField];
    if (theoryField !== "culprit" && candidates.length < 2) errors.push(`A teoria precisa oferecer ao menos duas opções para ${theoryField}.`);
    if (new Set(candidates).size !== candidates.length) errors.push(`A teoria possui opções duplicadas para ${theoryField}.`);
    if (!candidates.includes(correctValues[theoryField])) errors.push(`A resposta correta de ${theoryField} não está disponível nas opções da teoria.`);

    for (const value of candidates) {
      const matches = worldState.solutionGraph.filter((item) => item.theoryField === theoryField && item.value === value);
      if (matches.length !== 1) {
        errors.push(`A teoria precisa de exatamente um nó para ${theoryField}=${value}.`);
        continue;
      }
      const node = matches[0];
      if (worldState.gameplayVersion === 2 && new Set(node.supportIds).size > 8) errors.push(`A solução para ${theoryField} exige mais de oito fontes; reduza o suporte obrigatório.`);
      const referencedIds = [...node.supportIds, ...node.refutationIds];
      if (referencedIds.some((id) => !factIds.has(id) && !evidenceIds.has(id))) errors.push(`O nó ${theoryField}=${value} referencia informação inexistente.`);
      if (referencedIds.some((id) => hiddenFactIds.has(id))) errors.push(`O nó ${theoryField}=${value} depende de fato oculto que não pode ser revelado.`);

      if (value === correctValues[theoryField]) {
        const hasFact = node.supportIds.some((id) => factIds.has(id) && !hiddenFactIds.has(id));
        const hasEvidence = node.supportIds.some((id) => evidenceIds.has(id));
        if (!hasFact || !hasEvidence) errors.push(`A solução para ${theoryField} precisa de fato e evidência disponíveis.`);
        if (node.refutationIds.length > 0) errors.push(`A resposta correta de ${theoryField} foi refutada pelo próprio grafo.`);
      } else if (node.refutationIds.length === 0) {
        errors.push(`A solução concorrente ${theoryField}=${value} não foi refutada.`);
      }
    }

    for (const node of worldState.solutionGraph.filter((item) => item.theoryField === theoryField)) {
      if (!candidates.includes(node.value)) errors.push(`O grafo contém candidato não oferecido para ${theoryField}: ${node.value}.`);
    }
  }
  return errors;
}
