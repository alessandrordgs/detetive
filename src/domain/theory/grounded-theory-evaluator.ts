import type { CaseWorldState, SolutionTheoryField, TheoryAssessment, TheorySupport } from "@/domain/shared/types";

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
    const sources = input.support[field];
    const expanded = sources.map((source) => source.type === "evidence" ? [source.id] : testimonies.find((turn) => turn.id === source.id)?.revealedFactIds ?? []);
    const relevantSources = expanded.filter((ids) => ids.some((id) => node?.supportIds.includes(id))).length;
    const irrelevantSources = sources.length - relevantSources;
    const attachedIds = new Set(expanded.flat());
    const refuted = Boolean(node?.refutationIds.some((id) => attachedIds.has(id)));
    const nodeIds = new Set([...(node?.supportIds ?? []), ...(node?.refutationIds ?? [])]);
    const confronted = sources.some((source) => {
      if (source.type !== "dialogue") return false;
      const confrontedLieIds = testimonies.find((turn) => turn.id === source.id)?.confrontedLieIds ?? [];
      return confrontedLieIds.some((lieId) => {
        const lie = world.lies?.find((candidate) => candidate.id === lieId);
        return Boolean(lie && [...lie.contradictedByEvidenceIds, ...lie.contradictedByFactIds].some((id) => nodeIds.has(id)));
      });
    });
    // Full authored support is necessary; unrelated attachments never add points.
    const supported = Boolean(node?.supportIds.length && node.supportIds.every((id) => attachedIds.has(id)) && !refuted && irrelevantSources === 0);
    const correct = selected[field] === expected[field];
    assessment[field] = { correct, supported, refuted, confronted, relevantSources, irrelevantSources };
    if (correct) { score += 10; correctFields.push(labels[field]); }
    if (correct && supported) score += 15;
  }
  const culprit = world.suspects.find((suspect) => suspect.id === world.culpritId);
  return {
    score, correctFields, assessment,
    decisiveEvidenceIds: [...new Set(Object.values(input.support).flat().filter((source) => source.type === "evidence" && world.evidences.some((evidence) => evidence.id === source.id && evidence.decisive)).map((source) => source.id))],
    classification: score >= 90 ? "Detetive extraordinária" : score >= 70 ? "Boa detetive" : score >= 40 ? "Investigação promissora" : "Caso inconclusivo",
    reconstruction: `${culprit?.name} matou ${world.victim.name} na ${world.crimeLocation} com ${world.method}, motivada por ${world.motive}.`,
  };
}
