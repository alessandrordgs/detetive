import type { CaseWorldState } from "@/domain/shared/types";
import { factsShownByEvidence } from "@/domain/theory/evidence-facts";

/**
 * What the player can tell about each suspect without being told the answer:
 * - "more": they still know something they would say if asked the right thing;
 * - "hiding": what is left is guarded (needs evidence or a proven confrontation), or a lie
 *   the player already heard or can already refute (an unheard lie would point at the liar);
 * - "done": nothing left to get from them.
 */
export type SuspectLead = "more" | "hiding" | "done";

export type EvidenceOutcome = "contradiction" | "effect" | "none";

type Turn = {
  suspectId: string;
  revealedFactIds: readonly string[];
  confrontedLieIds: readonly string[];
  presentedEvidenceIds: readonly string[];
  statedLieIds?: readonly string[];
};

export function suspectLeads(world: CaseWorldState, turns: readonly Turn[], discoveredEvidenceIds: readonly string[]) {
  const known = new Set([...turns.flatMap((turn) => turn.revealedFactIds), ...factsShownByEvidence(world, discoveredEvidenceIds)]);
  const confronted = new Set(turns.flatMap((turn) => turn.confrontedLieIds));
  const heardLies = new Set(turns.flatMap((turn) => turn.statedLieIds ?? []));
  const discovered = new Set(discoveredEvidenceIds);
  const leads: Record<string, SuspectLead> = {};
  for (const suspect of world.suspects) {
    const pending = world.facts.filter((fact) => fact.knownBy.includes(suspect.id) && !known.has(fact.id));
    const lies = (world.lies ?? []).filter((lie) => lie.suspectId === suspect.id && !confronted.has(lie.id)
      && (heardLies.has(lie.id) || (lie.contradictedByEvidenceIds.length > 0 && lie.contradictedByEvidenceIds.every((id) => discovered.has(id)))));
    leads[suspect.id] = pending.some((fact) => (fact.disclosure ?? "open") === "open")
      ? "more"
      : pending.length > 0 || lies.length > 0 ? "hiding" : "done";
  }
  return leads;
}

/**
 * Turns must be in the order they happened. Facts shown by discovered evidence count as
 * already known, matching suspectLeads, so repeating them is never tagged as news.
 */
export function annotateTurns(world: CaseWorldState, turns: readonly Turn[], discoveredEvidenceIds: readonly string[] = []) {
  const heard = new Set<string>(factsShownByEvidence(world, discoveredEvidenceIds));
  return turns.map((turn) => {
    const fresh = turn.revealedFactIds.filter((id) => !heard.has(id));
    turn.revealedFactIds.forEach((id) => heard.add(id));
    const factStatus = turn.revealedFactIds.length === 0 ? null : fresh.length > 0 ? "new" as const : "repeated" as const;
    let evidenceOutcome: EvidenceOutcome | null = null;
    if (turn.presentedEvidenceIds.length > 0) {
      const unlockedGuarded = fresh.some((id) => {
        const fact = world.facts.find((candidate) => candidate.id === id);
        return Boolean(fact && (fact.disclosure ?? "open") !== "open");
      });
      evidenceOutcome = turn.confrontedLieIds.length > 0 ? "contradiction" : unlockedGuarded ? "effect" : "none";
    }
    return { factStatus, evidenceOutcome };
  });
}
