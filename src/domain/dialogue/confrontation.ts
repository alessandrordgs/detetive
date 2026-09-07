import type { CaseWorldState } from "@/domain/shared/types";

/** Only a recorded assertion and its authored refutation can prove a contradiction.
 * Similarity alone cannot distinguish an assertion from its denial.
 */
export function proveConfrontation(world: CaseWorldState, suspectId: string, statedLieIds: readonly string[],
  presentedEvidenceIds: readonly string[], revealedFactIds: readonly string[]) {
  if (world.gameplayVersion !== 2 || !statedLieIds.length || !presentedEvidenceIds.length) return [];
  const evidence = new Set(presentedEvidenceIds);
  const facts = new Set(revealedFactIds);
  return (world.lies ?? []).filter((lie) =>
    lie.suspectId === suspectId && statedLieIds.includes(lie.id) &&
    lie.contradictedByEvidenceIds.length > 0 &&
    lie.contradictedByEvidenceIds.every((id) => evidence.has(id)) &&
    lie.contradictedByFactIds.every((id) => facts.has(id)),
  ).map((lie) => lie.id);
}
