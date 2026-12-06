import { and, eq, isNull } from "drizzle-orm";
import { db } from "@/db/client";
import { cases, dialogues, investigations, results, theories } from "@/db/schema";
import { evaluateTheory } from "@/domain/theory/theory-evaluator";
import { getTheoryOptions } from "@/domain/theory/theory-options";
import { HttpError } from "@/server/http/errors";
import { enforceRateLimit } from "@/server/security/rate-limit";
import { assertCanAccessInvestigation, type ViewerContext } from "@/server/auth/authorization";
import type { TheorySupport } from "@/domain/shared/types";
import { evaluateGroundedTheory } from "./grounded-theory-evaluator";
import { theoryDraftSchema } from "@/lib/validation";

type TheoryInput = {
  suspectId: string;
  motive: string;
  method: string;
  crimeLocation: string;
  evidenceIds: string[];
  explanation?: string;
  support?: TheorySupport;
};

async function evaluateForInvestigation(investigationId: string, viewer: ViewerContext, theory: TheoryInput) {
  const [record] = await db.select({ investigation: investigations, case: cases }).from(investigations).innerJoin(cases, eq(investigations.caseId, cases.id)).where(eq(investigations.id, investigationId));
  if (!record) throw new HttpError(404, "INVESTIGATION_NOT_FOUND", "A investigação não foi encontrada.");
  if (record.case.status !== "ready") throw new HttpError(410, "CASE_ARCHIVED", "Este caso não está mais disponível para investigação.");
  if (record.investigation.status !== "active") throw new HttpError(409, "INVESTIGATION_CLOSED", "Esta investigação já foi encerrada.");
  assertCanAccessInvestigation(record.investigation, viewer);
  if (record.case.worldState.gameplayVersion !== 2 && theory.evidenceIds.length === 0) throw new HttpError(400, "MISSING_EVIDENCE", "Escolha ao menos uma evidência.");
  if (theory.evidenceIds.some((evidenceId) => !record.investigation.discoveredEvidenceIds.includes(evidenceId))) throw new HttpError(400, "UNDISCOVERED_EVIDENCE", "Só evidências descobertas podem sustentar sua teoria.");

  const dialogueFacts = await db.select({ id: dialogues.id, revealedFactIds: dialogues.revealedFactIds, confrontedLieIds: dialogues.confrontedLieIds }).from(dialogues).where(eq(dialogues.investigationId, investigationId));
  if (record.case.worldState.gameplayVersion === 2 && (!theory.support || Object.values(theory.support).some((sources) => sources.length === 0))) throw new HttpError(400, "MISSING_THEORY_SUPPORT", "Vincule ao menos uma fonte a cada conclusão.");
  for (const source of Object.values(theory.support ?? {}).flat()) {
    if (source.type === "evidence" ? !record.investigation.discoveredEvidenceIds.includes(source.id) : !dialogueFacts.some((turn) => turn.id === source.id)) throw new HttpError(400, "INVALID_THEORY_SOURCE", "Use somente provas e depoimentos desta investigação.");
  }
  const options = getTheoryOptions(record.case.worldState, record.investigation.discoveredEvidenceIds, dialogueFacts.flatMap((dialogue) => dialogue.revealedFactIds));
  if (!options.suspects.some((option) => option.value === theory.suspectId) || !options.motives.some((option) => option.value === theory.motive) || !options.methods.some((option) => option.value === theory.method) || !options.crimeLocations.some((option) => option.value === theory.crimeLocation)) {
    throw new HttpError(400, "LOCKED_THEORY_OPTION", "Sua teoria inclui uma conclusão que ainda não foi sustentada por indícios.");
  }

  const evaluation = record.case.worldState.gameplayVersion === 2 && theory.support
    ? evaluateGroundedTheory(record.case.worldState, { ...theory, support: theory.support }, dialogueFacts)
    : evaluateTheory(record.case.worldState, theory);
  return { record, evaluation };
}

export async function submitTheory(investigationId: string, viewer: ViewerContext, theory: TheoryInput) {
  const { record, evaluation } = await evaluateForInvestigation(investigationId, viewer, theory);
  const theoryId = crypto.randomUUID();
  await db.transaction(async (transaction) => {
    const ownerCondition = record.investigation.userId
      ? eq(investigations.userId, record.investigation.userId)
      : isNull(investigations.userId);
    const [resolved] = await transaction
      .update(investigations)
      .set({ status: "resolved", updatedAt: new Date() })
      .where(and(eq(investigations.id, investigationId), eq(investigations.status, "active"), ownerCondition))
      .returning({ id: investigations.id });
    if (!resolved) throw new HttpError(409, "INVESTIGATION_CLOSED", "Esta investigação já foi encerrada.");
    await transaction.insert(theories).values({ id: theoryId, investigationId, ...theory });
    await transaction.insert(results).values({ theoryId, ...evaluation });
  });

  return evaluation;
}

export const THEORY_CHECKS_PER_INVESTIGATION = 3;
const CHECK_WINDOW_MS = 100 * 365 * 24 * 60 * 60 * 1000;

/**
 * Partial confirmation in the spirit of Return of the Obra Dinn: the player learns how many
 * conclusions are both right and fully supported, never which ones, and only from two up,
 * so a single field cannot be brute-forced. Limited per investigation; nothing is saved.
 */
export async function checkTheory(investigationId: string, viewer: ViewerContext, theory: TheoryInput) {
  const { record, evaluation } = await evaluateForInvestigation(investigationId, viewer, theory);
  if (record.case.worldState.gameplayVersion !== 2 || !("assessment" in evaluation) || !evaluation.assessment) {
    throw new HttpError(400, "CHECK_UNAVAILABLE", "A conferência não está disponível para este caso.");
  }
  try {
    // The limiter aligns windows to the Unix epoch; a 100-year window keeps a single bucket
    // (windowStart = epoch) until 2070, so the three checks never reset mid-investigation.
    await enforceRateLimit({ scope: "theory-check", subject: investigationId, maximum: THEORY_CHECKS_PER_INVESTIGATION, windowMs: CHECK_WINDOW_MS });
  } catch (error) {
    if (error instanceof HttpError && error.status === 429) throw new HttpError(429, "CHECKS_EXHAUSTED", "Você já usou todas as conferências deste caso.");
    throw error;
  }
  const solid = Object.values(evaluation.assessment).filter((item) => item.correct && item.supported).length;
  return { solid: solid >= 2 ? solid : null };
}

export async function saveTheoryDraft(investigationId: string, viewer: ViewerContext, input: unknown) {
  const parsed = theoryDraftSchema.safeParse(input);
  if (!parsed.success) throw new HttpError(400, "INVALID_THEORY_DRAFT", "O rascunho contém dados inválidos.");
  const [record] = await db.select().from(investigations).where(eq(investigations.id, investigationId));
  if (!record) throw new HttpError(404, "INVESTIGATION_NOT_FOUND", "A investigação não foi encontrada.");
  assertCanAccessInvestigation(record, viewer);
  const turns = await db.select({ id: dialogues.id }).from(dialogues).where(eq(dialogues.investigationId, investigationId));
  if (parsed.data.evidenceIds?.some((id) => !record.discoveredEvidenceIds.includes(id))) throw new HttpError(400, "UNDISCOVERED_EVIDENCE", "Use somente provas descobertas.");
  for (const source of Object.values(parsed.data.support ?? {}).flat()) {
    if (source.type === "evidence" ? !record.discoveredEvidenceIds.includes(source.id) : !turns.some((turn) => turn.id === source.id)) throw new HttpError(400, "INVALID_THEORY_SOURCE", "Use somente fontes desta investigação.");
  }
  const ownerCondition = record.userId ? eq(investigations.userId, record.userId) : isNull(investigations.userId);
  const [updated] = await db.update(investigations).set({ theoryDraft: parsed.data, updatedAt: new Date() }).where(and(eq(investigations.id, investigationId), eq(investigations.status, "active"), ownerCondition)).returning({ id: investigations.id });
  if (!updated) throw new HttpError(409, "INVESTIGATION_CLOSED", "A investigação foi encerrada ou transferida.");
  return parsed.data;
}
