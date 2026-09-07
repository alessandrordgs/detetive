import type { ProceduralWorldState } from "@/domain/shared/types";

export function validateRevealConditions(world: ProceduralWorldState) {
  if (world.gameplayVersion !== 2) return [];
  const errors: string[] = [];
  const evidence = new Set(world.hotspots.map((hotspot) => hotspot.evidenceId));
  const lies = new Map(world.lies.map((lie) => [lie.id, lie]));
  const facts = new Set(world.facts.map((fact) => fact.id));
  for (const fact of world.facts) {
    for (const condition of fact.revealConditions ?? []) {
      if (!condition.presentedEvidenceIds.length && !condition.confrontedLieId) errors.push(`Condição vazia em ${fact.id}.`);
      if (condition.presentedEvidenceIds.length > 2) errors.push(`A condição de ${fact.id} exige mais provas que o interrogatório permite.`);
      if (condition.presentedEvidenceIds.some((id) => !evidence.has(id))) errors.push(`Prova inacessível na condição de ${fact.id}.`);
      if (condition.confrontedLieId && !lies.has(condition.confrontedLieId)) errors.push(`Mentira inexistente na condição de ${fact.id}.`);
      const lie = condition.confrontedLieId ? lies.get(condition.confrontedLieId) : undefined;
      if (lie && !fact.knownBy.includes(lie.suspectId)) errors.push(`O confronto de ${fact.id} pertence a uma pessoa que não conhece o fato.`);
    }
  }
  for (const lie of world.lies) {
    if (!lie.contradictedByEvidenceIds.length || lie.contradictedByEvidenceIds.length > 2) errors.push(`A mentira ${lie.id} precisa de uma ou duas provas de confronto.`);
    if (lie.contradictedByEvidenceIds.some((id) => !evidence.has(id)) || lie.contradictedByFactIds.some((id) => !facts.has(id))) errors.push(`Refutação inexistente em ${lie.id}.`);
  }
  const reachable = new Set(world.facts.filter((fact) => fact.disclosure === "open").map((fact) => fact.id));
  const confronted = new Set<string>();
  let changed = true;
  while (changed) {
    changed = false;
    for (const lie of world.lies) {
      if (!confronted.has(lie.id) && lie.contradictedByEvidenceIds.length > 0 && lie.contradictedByEvidenceIds.every((id) => evidence.has(id)) && lie.contradictedByFactIds.every((id) => reachable.has(id))) {
        confronted.add(lie.id); changed = true;
      }
    }
    for (const fact of world.facts) {
      if (!reachable.has(fact.id) && fact.revealConditions?.some((condition) =>
        (condition.presentedEvidenceIds.length > 0 || Boolean(condition.confrontedLieId)) &&
        condition.presentedEvidenceIds.every((id) => evidence.has(id)) &&
        (!condition.confrontedLieId || confronted.has(condition.confrontedLieId)))) {
        reachable.add(fact.id); changed = true;
      }
    }
  }
  for (const fact of world.facts) {
    if (fact.disclosure !== "open" && !reachable.has(fact.id)) errors.push(`Fato ${fact.id} inalcançável ou preso em dependência circular.`);
  }
  return errors;
}
