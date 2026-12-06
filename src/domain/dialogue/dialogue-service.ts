import { and, desc, eq, isNull } from "drizzle-orm";
import { db } from "@/db/client";
import { cases, dialogues, investigations, notebookEntries } from "@/db/schema";
import { assessDialoguePressure, buildDialogueContext } from "@/domain/dialogue/dialogue-context";
import { validateDialogueReply } from "@/domain/dialogue/dialogue-validator";
import { generateGroundedDialogueReply } from "@/server/ai/maritaca-gateway";
import { HttpError } from "@/server/http/errors";
import { assertCanAccessInvestigation, type ViewerContext } from "@/server/auth/authorization";
import { enforceRateLimit } from "@/server/security/rate-limit";
import { env } from "@/lib/env";
import { proveConfrontation } from "@/domain/dialogue/confrontation";
import { factsShownByEvidence } from "@/domain/theory/evidence-facts";

export async function interrogateSuspect(investigationId: string, suspectId: string, question: string, viewer: ViewerContext, networkSubject: string, attachments: { presentedEvidenceIds?: string[]; confrontedDialogueId?: string } = {}) {
  const [record] = await db
    .select({ investigation: investigations, worldState: cases.worldState, caseStatus: cases.status })
    .from(investigations)
    .innerJoin(cases, eq(cases.id, investigations.caseId))
    .where(eq(investigations.id, investigationId));
  if (!record) throw new HttpError(404, "INVESTIGATION_NOT_FOUND", "A investigação não foi encontrada.");
  const investigation = record.investigation;
  if (record.caseStatus !== "ready") throw new HttpError(410, "CASE_ARCHIVED", "Este caso não está mais disponível para investigação.");
  if (investigation.status !== "active") throw new HttpError(409, "INVESTIGATION_CLOSED", "Esta investigação já foi encerrada.");
  assertCanAccessInvestigation(investigation, viewer);
  const presentedEvidenceIds = attachments.presentedEvidenceIds ?? [];
  const presentedEvidence = presentedEvidenceIds.map((id) => {
    const evidence = record.worldState.evidences.find((item) => item.id === id);
    if (!evidence || !investigation.discoveredEvidenceIds.includes(id)) {
      throw new HttpError(400, "EVIDENCE_NOT_DISCOVERED", "Apresente somente evidências já descobertas nesta investigação.");
    }
    return { id: evidence.id, name: evidence.name, description: evidence.description };
  });
  const [confrontedDialogue] = attachments.confrontedDialogueId ? await db.select({
    id: dialogues.id, question: dialogues.question, answer: dialogues.answer, statedLieIds: dialogues.statedLieIds,
  }).from(dialogues).where(and(eq(dialogues.id, attachments.confrontedDialogueId), eq(dialogues.investigationId, investigationId), eq(dialogues.suspectId, suspectId))) : [];
  if (attachments.confrontedDialogueId && (!confrontedDialogue || presentedEvidence.length === 0)) {
    throw new HttpError(400, "INVALID_CONFRONTATION", "Selecione uma fala desta pessoa e uma evidência descoberta para confrontar.");
  }
  await Promise.all([
    enforceRateLimit({ scope: "dialogue-network", subject: networkSubject, maximum: 20, windowMs: 5 * 60 * 1000 }),
    enforceRateLimit({ scope: "dialogue-investigation", subject: investigationId, maximum: 12, windowMs: 5 * 60 * 1000 }),
  ]);
  await enforceRateLimit({ scope: "dialogue-global", subject: "global", maximum: env.DIALOGUE_HOURLY_LIMIT, windowMs: 60 * 60 * 1000 });

  const allTurns = await db
    .select({ question: dialogues.question, answer: dialogues.answer, revealedFactIds: dialogues.revealedFactIds, confrontedLieIds: dialogues.confrontedLieIds })
    .from(dialogues)
    .where(and(eq(dialogues.investigationId, investigationId), eq(dialogues.suspectId, suspectId)))
    .orderBy(desc(dialogues.createdAt));
  const history = allTurns.slice(0, 6).reverse();
  const pressure = assessDialoguePressure(question, history, record.worldState.gameplayVersion !== 2);
  const investigationFacts = await db.select({ revealedFactIds: dialogues.revealedFactIds }).from(dialogues).where(eq(dialogues.investigationId, investigationId));
  // Facts that discovered evidence shows are already known, exactly as if someone had said them.
  const shownFactIds = factsShownByEvidence(record.worldState, investigation.discoveredEvidenceIds);
  const confrontedLieIds = proveConfrontation(record.worldState, suspectId, confrontedDialogue?.statedLieIds ?? [], presentedEvidenceIds, [...investigationFacts.flatMap((turn) => turn.revealedFactIds), ...shownFactIds]);
  const allConfrontedLieIds = [...new Set([...allTurns.flatMap((turn) => turn.confrontedLieIds), ...confrontedLieIds])];
  const profile = buildDialogueContext(record.worldState, suspectId, {
    discoveredEvidenceIds: investigation.discoveredEvidenceIds,
    presentedEvidenceIds,
    confrontedLieIds: allConfrontedLieIds,
    revealedFactIds: allTurns.flatMap((turn) => turn.revealedFactIds),
    pressure,
  });
  const generatedReply = await generateGroundedDialogueReply({
    suspect: { ...profile, isCulprit: record.worldState.culpritId === suspectId },
    allowedLies: record.worldState.gameplayVersion === 2 ? (record.worldState.lies ?? []).filter((lie) => lie.suspectId === suspectId && !allConfrontedLieIds.includes(lie.id)).map(({ id, statement }) => ({ id, statement })) : [],
    invalidatedLies: record.worldState.gameplayVersion === 2 ? (record.worldState.lies ?? []).filter((lie) => lie.suspectId === suspectId && allConfrontedLieIds.includes(lie.id)).map(({ id, statement }) => ({ id, statement })) : [],
    caseContext: {
      victimName: record.worldState.victim.name,
      sceneTemplate: record.worldState.sceneTemplate,
      otherPeople: record.worldState.suspects.filter((suspect) => suspect.id !== suspectId).map(({ name, relationship }) => ({ name, relationship })),
    },
    pressure,
    question,
    history,
    alreadyToldFactIds: [...new Set([...allTurns.flatMap((turn) => turn.revealedFactIds), ...shownFactIds])],
    presentedEvidence,
    confrontedDialogue,
  });
  const reply = validateDialogueReply(generatedReply, profile.facts, {
    question,
    recentAnswers: history.map((turn) => turn.answer),
  });

  const ownerCondition = investigation.userId
    ? eq(investigations.userId, investigation.userId)
    : isNull(investigations.userId);
  return db.transaction(async (transaction) => {
    const [stillWritable] = await transaction
      .update(investigations)
      .set({ updatedAt: new Date() })
      .where(and(eq(investigations.id, investigationId), eq(investigations.status, "active"), ownerCondition))
      .returning({ id: investigations.id });
    if (!stillWritable) throw new HttpError(409, "INVESTIGATION_CLOSED", "Esta investigação já foi encerrada ou transferida.");

    const [dialogue] = await transaction.insert(dialogues).values({
      id: crypto.randomUUID(),
      investigationId,
      suspectId,
      question,
      answer: reply.answer,
      presentedEvidenceIds,
      confrontedDialogueId: confrontedDialogue?.id,
      confrontedLieIds,
      statedLieIds: generatedReply.statedLieIds ?? [],
      responseStyle: generatedReply.responseStyle,
      revealedFactIds: reply.revealedFactIds,
    }).returning();

    // An admission is the evidence that matters most for the theory; file it like a find.
    const knownFactIds = new Set([...investigationFacts.flatMap((turn) => turn.revealedFactIds), ...shownFactIds]);
    const newFactIds = reply.revealedFactIds.filter((id) => !knownFactIds.has(id));
    if (newFactIds.length > 0 || confrontedLieIds.length > 0) {
      const speaker = record.worldState.suspects.find((suspect) => suspect.id === suspectId)?.name ?? "Depoimento";
      await transaction.insert(notebookEntries).values({
        id: crypto.randomUUID(),
        investigationId,
        type: confrontedLieIds.length > 0 ? "contradiction" : "note",
        content: `${speaker}: “${reply.answer}”`,
        relatedEntityIds: [suspectId, dialogue.id],
        source: "system",
      });
    }
    return dialogue;
  });
}
