import type { CaseWorldState, SolutionTheoryField, TheoryAssessment, TheorySupport } from "@/domain/shared/types";
import { factsShownByEvidence } from "./evidence-facts";
import { buildReconstruction } from "./reconstruction";

/**
 * Points per field: the culprit is the heart of the case and weighs as much as the other
 * three conclusions together. Each field splits 40% for the conclusion, 60% for support.
 */
export const FIELD_WEIGHTS: Record<SolutionTheoryField, { conclusion: number; support: number }> = {
  culprit: { conclusion: 16, support: 24 },
  motive: { conclusion: 8, support: 12 },
  method: { conclusion: 8, support: 12 },
  crimeLocation: { conclusion: 8, support: 12 },
};

export function classify(score: number) {
  return score >= 90 ? "Detetive extraordinária" : score >= 70 ? "Boa detetive" : score >= 40 ? "Investigação promissora" : "Caso inconclusivo";
}

export function evaluateGroundedTheory(world: CaseWorldState,
  input: { suspectId: string; motive: string; method: string; crimeLocation: string; support: TheorySupport },
  testimonies: readonly { id: string; revealedFactIds: readonly string[]; confrontedLieIds?: readonly string[] }[],
) {
  const selected = { culprit: input.suspectId, motive: input.motive, method: input.method, crimeLocation: input.crimeLocation };
  const expected = { culprit: world.culpritId, motive: world.motive, method: world.method, crimeLocation: world.crimeLocation };
  const assessment = {} as TheoryAssessment;
  let score = 0;
  const labels = { culprit: "culpado", motive: "motivo", method: "método", crimeLocation: "local do crime" };
  const correctFields: string[] = [];
  for (const field of Object.keys(selected) as SolutionTheoryField[]) {
    const node = world.solutionGraph?.find((item) => item.theoryField === field && item.value === selected[field]);
    const required = [...new Set(node?.supportIds ?? [])];
    const sources = input.support[field];
    const expanded = sources.map((source) => source.type === "evidence" ? [source.id, ...factsShownByEvidence(world, [source.id])] : testimonies.find((turn) => turn.id === source.id)?.revealedFactIds ?? []);
    const relevantSources = expanded.filter((ids) => ids.some((id) => required.includes(id))).length;
    const irrelevantSources = sources.length - relevantSources;
    const attachedIds = new Set(expanded.flat());
    const refuted = Boolean(node?.refutationIds.some((id) => attachedIds.has(id)));
    const nodeIds = new Set([...required, ...(node?.refutationIds ?? [])]);
    const confronted = sources.some((source) => {
      if (source.type !== "dialogue") return false;
      const confrontedLieIds = testimonies.find((turn) => turn.id === source.id)?.confrontedLieIds ?? [];
      return confrontedLieIds.some((lieId) => {
        const lie = world.lies?.find((candidate) => candidate.id === lieId);
        return Boolean(lie && [...lie.contradictedByEvidenceIds, ...lie.contradictedByFactIds].some((id) => nodeIds.has(id)));
      });
    });
    const coveredSupport = required.filter((id) => attachedIds.has(id)).length;
    const correct = selected[field] === expected[field];
    const weight = FIELD_WEIGHTS[field];
    // Each required piece found earns its share; each unrelated source costs one share,
    // so attaching everything never pays. A refuting source voids the support entirely.
    const supportRatio = required.length === 0 || refuted ? 0 : Math.max(0, coveredSupport - irrelevantSources) / required.length;
    const supportPoints = correct ? Math.round(weight.support * supportRatio) : 0;
    const points = (correct ? weight.conclusion : 0) + supportPoints;
    const supported = required.length > 0 && coveredSupport === required.length && !refuted && irrelevantSources === 0;
    assessment[field] = { correct, supported, refuted, confronted, relevantSources, irrelevantSources, coveredSupport, requiredSupport: required.length, points, maxPoints: weight.conclusion + weight.support };
    if (correct) correctFields.push(labels[field]);
    score += points;
  }
  return {
    score, correctFields, assessment,
    decisiveEvidenceIds: [...new Set(Object.values(input.support).flat().filter((source) => source.type === "evidence" && world.evidences.some((evidence) => evidence.id === source.id && evidence.decisive)).map((source) => source.id))],
    classification: classify(score),
    reconstruction: buildReconstruction(world),
  };
}
