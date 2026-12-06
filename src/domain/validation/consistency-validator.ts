import type { ProceduralWorldState } from "@/domain/shared/types";

function minutes(time: string) {
  const [hours, minute] = time.split(":").map(Number);
  return hours * 60 + minute;
}

function isValidClockTime(time: string) {
  const [hours, minute] = time.split(":").map(Number);
  return Number.isInteger(hours) && Number.isInteger(minute) && hours >= 0 && hours <= 23 && minute >= 0 && minute <= 59;
}

function duplicateIds(items: readonly { id: string }[]) {
  return new Set(items.map((item) => item.id)).size !== items.length;
}

export function validateConsistency(worldState: ProceduralWorldState) {
  const errors: string[] = [];
  const suspectIds = new Set(worldState.suspects.map((suspect) => suspect.id));
  const evidenceIds = new Set(worldState.evidences.map((evidence) => evidence.id));
  const factIds = new Set(worldState.facts.map((fact) => fact.id));
  const participantIds = new Set([...suspectIds, worldState.victim.id]);

  if (worldState.suspects.length !== 4) errors.push("O caso precisa ter exatamente quatro suspeitos.");
  if (!suspectIds.has(worldState.culpritId)) errors.push("O culpado não pertence à lista de suspeitos.");
  if (worldState.evidences.length < 5 || worldState.evidences.length > 8) errors.push("O caso precisa ter entre cinco e oito evidências.");
  if (duplicateIds(worldState.suspects)) errors.push("Existem suspeitos duplicados.");
  if (duplicateIds(worldState.evidences)) errors.push("Existem evidências duplicadas.");
  if (duplicateIds(worldState.hotspots)) errors.push("Existem hotspots duplicados.");
  if (duplicateIds(worldState.timeline)) errors.push("Existem eventos duplicados na timeline.");
  if (duplicateIds(worldState.facts)) errors.push("Existem fatos duplicados.");
  if (duplicateIds(worldState.secrets)) errors.push("Existem segredos duplicados.");
  if (duplicateIds(worldState.lies)) errors.push("Existem mentiras duplicadas.");
  if (suspectIds.has(worldState.victim.id)) errors.push("A vítima não pode compartilhar o identificador de um suspeito.");
  if (worldState.facts.some((fact) => evidenceIds.has(fact.id))) errors.push("Fatos e evidências não podem compartilhar identificadores.");

  for (const event of worldState.timeline) {
    const start = minutes(event.time);
    const end = minutes(event.endTime);
    if (!isValidClockTime(event.time) || !isValidClockTime(event.endTime) || end <= start) errors.push(`Evento ${event.id} possui intervalo de tempo impossível.`);
    if (new Set(event.participantIds).size !== event.participantIds.length) errors.push(`Evento ${event.id} possui participantes duplicados.`);
    for (const participantId of event.participantIds) {
      if (!participantIds.has(participantId)) errors.push(`Evento ${event.id} referencia participante inexistente: ${participantId}.`);
    }
  }

  for (const participantId of participantIds) {
    const events = worldState.timeline.filter((event) => event.participantIds.includes(participantId));
    for (let index = 0; index < events.length; index += 1) {
      for (let otherIndex = index + 1; otherIndex < events.length; otherIndex += 1) {
        const first = events[index];
        const second = events[otherIndex];
        const overlaps = minutes(first.time) < minutes(second.endTime) && minutes(second.time) < minutes(first.endTime);
        if (overlaps && first.location !== second.location) errors.push(`Participante ${participantId} aparece em locais incompatíveis nos eventos ${first.id} e ${second.id}.`);
      }
    }
  }

  const crimeEvents = worldState.timeline.filter((event) => event.kind === "crime");
  if (crimeEvents.length !== 1) {
    errors.push("A timeline precisa conter exatamente um evento do crime.");
  } else {
    const crimeEvent = crimeEvents[0];
    if (crimeEvent.location !== worldState.crimeLocation) errors.push("O local do evento do crime não corresponde ao local da solução.");
    if (!crimeEvent.participantIds.includes(worldState.culpritId)) errors.push("O culpado não possui oportunidade no evento do crime.");
    if (!crimeEvent.participantIds.includes(worldState.victim.id)) errors.push("A vítima não participa do evento do crime.");
  }

  for (const fact of worldState.facts) {
    for (const suspectId of fact.knownBy) {
      if (!suspectIds.has(suspectId)) errors.push(`Fato ${fact.id} é conhecido por suspeito inexistente: ${suspectId}.`);
    }
    if (fact.evidenceId && !evidenceIds.has(fact.evidenceId)) errors.push(`Fato ${fact.id} referencia evidência inexistente.`);
    if (fact.source.type === "evidence" && !evidenceIds.has(fact.source.referenceId)) errors.push(`Fato ${fact.id} possui fonte de evidência inexistente.`);
    if (fact.source.type === "event") {
      const sourceEvent = worldState.timeline.find((event) => event.id === fact.source.referenceId);
      if (!sourceEvent) {
        errors.push(`Fato ${fact.id} possui evento de origem inexistente.`);
      } else if (fact.knownBy.some((suspectId) => !sourceEvent.participantIds.includes(suspectId))) {
        errors.push(`Fato ${fact.id} atribui conhecimento impossível sobre o evento ${sourceEvent.id}.`);
      }
    }
  }

  // Every interrogation should be worth something: each suspect knows at least one fact, no
  // one holds most of the case, and in gameplay v2 each has something to hide.
  const maxFactsPerSuspect = Math.ceil(worldState.facts.length / 2);
  for (const suspect of worldState.suspects) {
    const known = worldState.facts.filter((fact) => fact.knownBy.includes(suspect.id));
    if (known.length === 0) errors.push(`O suspeito ${suspect.id} não conhece nenhum fato; todo interrogatório precisa render algo.`);
    if (known.length > maxFactsPerSuspect) errors.push(`O suspeito ${suspect.id} conhece ${known.length} de ${worldState.facts.length} fatos; distribua para que ninguém conheça mais de ${maxFactsPerSuspect}.`);
    const hidesSomething = known.some((fact) => fact.disclosure && fact.disclosure !== "open") || worldState.lies.some((lie) => lie.suspectId === suspect.id);
    if (worldState.gameplayVersion === 2 && !hidesSomething) errors.push(`O suspeito ${suspect.id} não esconde nada; dê a ele um fato guarded ou uma mentira.`);
  }

  for (const secret of worldState.secrets) {
    if (!suspectIds.has(secret.suspectId)) errors.push(`Segredo ${secret.id} pertence a suspeito inexistente.`);
    if (secret.revealedByFactIds.some((factId) => !factIds.has(factId))) errors.push(`Segredo ${secret.id} referencia fato inexistente.`);
  }
  for (const lie of worldState.lies) {
    if (!suspectIds.has(lie.suspectId)) errors.push(`Mentira ${lie.id} pertence a suspeito inexistente.`);
    if (lie.contradictedByFactIds.length + lie.contradictedByEvidenceIds.length === 0) errors.push(`Mentira ${lie.id} não possui contradição verificável.`);
    if (lie.contradictedByFactIds.some((factId) => !factIds.has(factId))) errors.push(`Mentira ${lie.id} referencia fato inexistente.`);
    if (lie.contradictedByEvidenceIds.some((evidenceId) => !evidenceIds.has(evidenceId))) errors.push(`Mentira ${lie.id} referencia evidência inexistente.`);
  }

  const methodEvidenceIds = worldState.solutionGraph
    .filter((node) => node.theoryField === "method" && node.value === worldState.method)
    .flatMap((node) => node.supportIds)
    .filter((id) => evidenceIds.has(id));
  const hasCompatibleMethodEvidence = worldState.evidences.some((evidence) => methodEvidenceIds.includes(evidence.id) && evidence.compatibleMethodCategories.includes(worldState.methodCategory));
  if (!hasCompatibleMethodEvidence) errors.push("O método não possui evidência compatível com a categoria da arma ou mecanismo.");
  if (!worldState.evidences.some((evidence) => evidence.decisive)) errors.push("O caso precisa ter ao menos uma evidência decisiva.");
  return errors;
}
