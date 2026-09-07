import type { CaseWorldState, TheoryField } from "@/domain/shared/types";

export type TheoryOption = { value: string; label: string };

const theoryFields: TheoryField[] = ["motive", "method", "crimeLocation"];

export function getTheoryOptions(worldState: CaseWorldState, discoveredEvidenceIds: readonly string[], revealedFactIds: readonly string[]) {
  const unlocked = new Set([...discoveredEvidenceIds, ...revealedFactIds]);
  const isUnlocked = (rule: { requires?: readonly (readonly string[])[] }) =>
    (rule.requires ?? []).some((alternative) => alternative.every((requiredId) => unlocked.has(requiredId)));

  const options = Object.fromEntries(
    theoryFields.map((field) => [
      field === "crimeLocation" ? "crimeLocations" : `${field}s`,
      worldState.theoryOptions[field].filter(isUnlocked).map(({ value, label }) => ({ value, label })),
    ]),
  ) as { motives: TheoryOption[]; methods: TheoryOption[]; crimeLocations: TheoryOption[] };

  return {
    suspects: worldState.suspects.map((suspect) => ({ value: suspect.id, label: suspect.name })),
    ...options,
  };
}
