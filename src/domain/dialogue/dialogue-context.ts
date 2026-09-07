import type { CaseWorldState } from "@/domain/shared/types";
import { HttpError } from "@/server/http/errors";

export type DialoguePressure = "calm" | "wary" | "high";

export type SuspectDialogueProfile = {
  name: string;
  relationship: string;
  alibi: string;
  tone: string;
  facts: readonly { id: string; statement: string }[];
};

function normalizedTokens(value: string) {
  return new Set(value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("pt-BR")
    .match(/[a-z0-9]+/g) ?? []);
}

function questionSimilarity(first: string, second: string) {
  const firstTokens = normalizedTokens(first);
  const secondTokens = normalizedTokens(second);
  if (firstTokens.size === 0 || secondTokens.size === 0) return 0;
  const intersection = [...firstTokens].filter((token) => secondTokens.has(token)).length;
  return intersection / new Set([...firstTokens, ...secondTokens]).size;
}

export function assessDialoguePressure(question: string, history: readonly { question: string }[], legacyTurnEscalation = true): DialoguePressure {
  const similarQuestions = history.filter((turn) => questionSimilarity(question, turn.question) >= 0.72).length;
  const normalizedQuestion = question.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR");
  const confrontational = /\bmentira\b|\bconfess[a-z]*\b|\b(?:vc|voce|tu)\s+(?:esta\s+|ta\s+)?ment[a-z]*\b|\b(?:vc|voce|tu)\s+(?:e|eh|foi)\s+(?:[oa]\s+)?(?:culpad[oa]|assassin[oa])\b|\b(?:vc|voce|tu)\s+(?:realmente\s+)?matou\b|\bfoi\s+(?:vc|voce|tu)\s+que\s+matou\b/.test(normalizedQuestion);
  if (confrontational || similarQuestions >= 2 || (legacyTurnEscalation && history.length >= 6)) return "high";
  if (similarQuestions === 1 || (legacyTurnEscalation && history.length >= 4)) return "wary";
  return "calm";
}

export function buildDialogueContext(
  worldState: CaseWorldState,
  suspectId: string,
  options: { discoveredEvidenceIds?: readonly string[]; revealedFactIds?: readonly string[]; pressure?: DialoguePressure; presentedEvidenceIds?: readonly string[]; confrontedLieIds?: readonly string[] } = {},
): SuspectDialogueProfile {
  const suspect = worldState.suspects.find((candidate) => candidate.id === suspectId);
  if (!suspect) throw new HttpError(404, "SUSPECT_NOT_FOUND", "A pessoa interrogada não faz parte deste caso.");

  const discoveredEvidenceIds = new Set(options.discoveredEvidenceIds ?? []);
  const revealedFactIds = new Set(options.revealedFactIds ?? []);
  const pressure = options.pressure ?? "calm";

  return {
    name: suspect.name,
    relationship: suspect.relationship,
    alibi: suspect.alibi,
    tone: suspect.tone,
    facts: worldState.facts
      .filter((fact) => fact.knownBy.includes(suspectId))
      .filter((fact) => {
        if (revealedFactIds.has(fact.id)) return true;
        const disclosure = fact.disclosure ?? (fact.evidenceId ? "guarded" : "open");
        if (worldState.gameplayVersion === 2) {
          if (disclosure === "open") return true;
          const presented = new Set(options.presentedEvidenceIds ?? []);
          const confronted = new Set(options.confrontedLieIds ?? []);
          return (fact.revealConditions ?? []).some((condition) =>
            (condition.presentedEvidenceIds.length > 0 || Boolean(condition.confrontedLieId)) &&
            condition.presentedEvidenceIds.every((id) => presented.has(id)) &&
            (!condition.confrontedLieId || confronted.has(condition.confrontedLieId)));
        }
        if (disclosure === "hidden") return false;
        if (disclosure === "open") return true;
        return pressure === "high" || Boolean(fact.evidenceId && discoveredEvidenceIds.has(fact.evidenceId));
      })
      .map(({ id, statement }) => ({ id, statement })),
  };
}
