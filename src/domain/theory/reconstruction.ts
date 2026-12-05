import type { CaseWorldState, TheoryField } from "@/domain/shared/types";

function optionLabel(world: CaseWorldState, field: TheoryField, value: string) {
  return world.theoryOptions[field].find((option) => option.value === value)?.label ?? value;
}

/**
 * Gender- and article-neutral summary of the truth. Built from option labels so that
 * generated values like "escritório" never meet a hard-coded "na" or "motivada".
 */
export function buildReconstruction(world: CaseWorldState) {
  const culprit = world.suspects.find((suspect) => suspect.id === world.culpritId)?.name ?? "A pessoa culpada";
  return `${culprit} matou ${world.victim.name}. Motivo: ${optionLabel(world, "motive", world.motive)}. Método: ${optionLabel(world, "method", world.method)}. Local do crime: ${optionLabel(world, "crimeLocation", world.crimeLocation)}.`;
}
