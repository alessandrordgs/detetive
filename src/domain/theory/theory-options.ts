import type { CaseWorldState, TheoryField } from "@/domain/shared/types";
import { factsShownByEvidence } from "./evidence-facts";

export type TheoryOption = { value: string; label: string };

const theoryFields: TheoryField[] = ["motive", "method", "crimeLocation"];
const optionKey = { motive: "motives", method: "methods", crimeLocation: "crimeLocations" } as const;

const byLabel = (first: TheoryOption, second: TheoryOption) => first.label.localeCompare(second.label, "pt-BR", { sensitivity: "base" });

/**
 * A field opens as soon as any of its hypotheses is supported by something found, and then
 * shows every candidate in label order. Showing only the unlocked ones would let the first
 * (often the only) option, or the order the generator wrote them in, give the answer away.
 */
export function getTheoryOptions(worldState: CaseWorldState, discoveredEvidenceIds: readonly string[], revealedFactIds: readonly string[]) {
  const unlocked = new Set([...discoveredEvidenceIds, ...revealedFactIds, ...factsShownByEvidence(worldState, discoveredEvidenceIds)]);
  const isUnlocked = (rule: { requires?: readonly (readonly string[])[] }) =>
    (rule.requires ?? []).some((alternative) => alternative.every((requiredId) => unlocked.has(requiredId)));

  const options = {} as Record<(typeof optionKey)[TheoryField], TheoryOption[]>;
  for (const field of theoryFields) {
    const rules = worldState.theoryOptions[field];
    options[optionKey[field]] = rules.some(isUnlocked) ? rules.map(({ value, label }) => ({ value, label })).sort(byLabel) : [];
  }

  return {
    suspects: worldState.suspects.map((suspect) => ({ value: suspect.id, label: suspect.name })).sort(byLabel),
    ...options,
  };
}
