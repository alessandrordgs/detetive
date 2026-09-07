import type { CaseWorldState, TheoryField } from "@/domain/shared/types";

const sceneTemplates = ["library", "hotel-room", "office", "lobby", "hallway"];
const theoryFields: TheoryField[] = ["motive", "method", "crimeLocation"];

export function validateCaseWorldState(worldState: CaseWorldState) {
  const problems: string[] = [];
  const suspectIds = new Set(worldState.suspects.map((suspect) => suspect.id));
  const evidenceIds = new Set(worldState.evidences.map((evidence) => evidence.id));
  const factIds = new Set(worldState.facts.map((fact) => fact.id));
  const hiddenFactIds = new Set(worldState.facts.filter((fact) => worldState.gameplayVersion !== 2 && fact.disclosure === "hidden").map((fact) => fact.id));
  const unlockableIds = new Set([...evidenceIds, ...factIds]);

  if (!sceneTemplates.includes(worldState.sceneTemplate)) {
    problems.push(`sceneTemplate "${worldState.sceneTemplate}" não é suportado.`);
  }

  if (!suspectIds.has(worldState.culpritId)) {
    problems.push(`culpritId "${worldState.culpritId}" não corresponde a nenhum suspeito.`);
  }

  for (const hotspot of worldState.hotspots) {
    if (!evidenceIds.has(hotspot.evidenceId)) {
      problems.push(`hotspot "${hotspot.id}" aponta para a evidência inexistente "${hotspot.evidenceId}".`);
    }
  }

  for (const fact of worldState.facts) {
    if (fact.knownBy.length === 0) {
      problems.push(`fato "${fact.id}" não tem ninguém que possa dizê-lo.`);
    }
    for (const suspectId of fact.knownBy) {
      if (!suspectIds.has(suspectId)) {
        problems.push(`fato "${fact.id}" é atribuído ao suspeito inexistente "${suspectId}".`);
      }
    }
    if (fact.evidenceId && !evidenceIds.has(fact.evidenceId)) {
      problems.push(`fato "${fact.id}" referencia a evidência inexistente "${fact.evidenceId}".`);
    }
  }

  for (const evidence of worldState.evidences) {
    const hasHotspot = worldState.hotspots.some((hotspot) => hotspot.evidenceId === evidence.id);
    if (!hasHotspot) {
      problems.push(`evidência "${evidence.id}" não pode ser encontrada em nenhum hotspot da cena.`);
    }

    const speakers = worldState.facts.filter((fact) => fact.evidenceId === evidence.id && (worldState.gameplayVersion === 2 || fact.disclosure !== "hidden")).flatMap((fact) => fact.knownBy);
    if (speakers.length === 0) {
      problems.push(`evidência "${evidence.id}" não tem nenhum personagem capaz de mencioná-la em depoimento.`);
    }
  }

  for (const field of theoryFields) {
    const rules = worldState.theoryOptions[field];
    if (!rules || rules.length === 0) {
      problems.push(`o campo de teoria "${field}" não oferece nenhuma opção.`);
      continue;
    }

    if (!rules.some((rule) => rule.value === worldState[field])) {
      problems.push(`o campo de teoria "${field}" não oferece a resposta correta "${worldState[field]}".`);
    }

    for (const rule of rules) {
      if (rule.requires.length === 0) {
        problems.push(`a opção "${rule.value}" de "${field}" não tem nenhum caminho para ser destravada.`);
      }
      for (const alternative of rule.requires) {
        if (alternative.length === 0) {
          problems.push(`a opção "${rule.value}" de "${field}" tem uma alternativa vazia.`);
        }
        for (const requiredId of alternative) {
          if (!unlockableIds.has(requiredId)) {
            problems.push(`a opção "${rule.value}" de "${field}" depende de "${requiredId}", que não é evidência nem fato do caso.`);
          }
          if (hiddenFactIds.has(requiredId)) {
            problems.push(`a opção "${rule.value}" de "${field}" depende do fato oculto "${requiredId}".`);
          }
        }
      }
    }
  }

  return problems;
}

export function assertCaseWorldState(worldState: CaseWorldState) {
  const problems = validateCaseWorldState(worldState);
  if (problems.length > 0) {
    throw new Error(`Caso inconsistente:\n${problems.map((problem) => `- ${problem}`).join("\n")}`);
  }
  return worldState;
}
