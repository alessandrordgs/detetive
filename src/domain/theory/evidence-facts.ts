import type { CaseWorldState } from "@/domain/shared/types";

/**
 * A fact whose source is a piece of evidence states what that evidence shows, so finding the
 * evidence already proves it. Without this, a theory field could ask the player to hear from
 * a suspect what they are already holding in their hands.
 */
export function factsShownByEvidence(worldState: CaseWorldState, evidenceIds: readonly string[]) {
  const found = new Set(evidenceIds);
  return worldState.facts
    .filter((fact) => {
      const source = (fact as { source?: { type: string; referenceId: string } }).source;
      return source?.type === "evidence" && found.has(source.referenceId);
    })
    .map((fact) => fact.id);
}
