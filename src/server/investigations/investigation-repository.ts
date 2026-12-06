import { and, desc, eq, inArray, isNull, sql } from "drizzle-orm";
import { db } from "@/db/client";
import { cases, dialogues, evidences, investigations, notebookEntries, results, theories } from "@/db/schema";
import { FIRST_CASE_ID, publicCaseSummary } from "@/domain/case/case-world-state";
import { seedFirstCase } from "@/server/cases/seed-case";
import { HttpError } from "@/server/http/errors";
import { getTheoryOptions } from "@/domain/theory/theory-options";
import { annotateTurns, suspectLeads } from "@/domain/dialogue/interrogation-signals";
import { assertCanAccessInvestigation, type ViewerContext } from "@/server/auth/authorization";
import { hasGuestCapability } from "@/server/auth/guest-capability";

const sceneTitles: Record<string, string> = {
  library: "A biblioteca",
  "hotel-room": "O quarto",
  office: "O escritório",
  lobby: "O saguão",
  hallway: "O corredor",
};

function sceneTitleFor(sceneTemplate: string) {
  return sceneTitles[sceneTemplate] ?? "A cena do crime";
}

export async function createGuestInvestigation() {
  await seedFirstCase();
  const [investigation] = await db.insert(investigations).values({
    id: crypto.randomUUID(),
    caseId: FIRST_CASE_ID,
  }).returning();
  return investigation;
}

export async function getInvestigationForViewer(investigationId: string, viewer: ViewerContext) {
  const [record] = await db
    .select({ investigation: investigations, case: cases })
    .from(investigations)
    .innerJoin(cases, eq(investigations.caseId, cases.id))
    .where(eq(investigations.id, investigationId));

  if (!record) throw new HttpError(404, "INVESTIGATION_NOT_FOUND", "A investigação não foi encontrada.");
  if (record.case.status !== "ready") throw new HttpError(410, "CASE_ARCHIVED", "Este caso não está mais disponível para investigação.");
  assertCanAccessInvestigation(record.investigation, viewer);

  const discoveredEvidence = record.investigation.discoveredEvidenceIds.length === 0
    ? []
    : await db.select({ id: evidences.id, name: evidences.name, description: evidences.description, category: evidences.category }).from(evidences).where(and(eq(evidences.caseId, record.case.id), inArray(evidences.id, record.investigation.discoveredEvidenceIds)));
  const notebook = await db.query.notebookEntries.findMany({
    where: eq(notebookEntries.investigationId, investigationId),
    orderBy: desc(notebookEntries.createdAt),
  });
  const dialogueHistory = await db.query.dialogues.findMany({
    where: eq(dialogues.investigationId, investigationId),
    orderBy: desc(dialogues.createdAt),
  });
  const revealedFactIds = dialogueHistory.flatMap((dialogue) => dialogue.revealedFactIds);
  const chronological = [...dialogueHistory].reverse();
  const turnSignals = annotateTurns(record.case.worldState, chronological, record.investigation.discoveredEvidenceIds);
  const [resolvedResult] = record.investigation.status === "resolved" ? await db.select({ result: results }).from(results).innerJoin(theories, eq(results.theoryId, theories.id)).where(eq(theories.investigationId, investigationId)).orderBy(desc(theories.createdAt)).limit(1) : [];

  return {
    investigationId: record.investigation.id,
    status: record.investigation.status,
    gameplayVersion: record.case.worldState.gameplayVersion ?? 1,
    theoryDraft: record.investigation.theoryDraft,
    result: resolvedResult?.result ?? null,
    isGuest: record.investigation.userId === null,
    discoveredEvidenceIds: record.investigation.discoveredEvidenceIds,
    examinedHotspotIds: record.investigation.unlockedHotspotIds,
    discoveredEvidence: discoveredEvidence.map((evidence) => {
      const hotspot = record.case.worldState.hotspots.find((item) => item.evidenceId === evidence.id);
      return { ...evidence, origin: hotspot?.label ?? "Cena do crime", hotspotId: hotspot?.id ?? null };
    }),
    notebook,
    dialogues: chronological.map(({ id, suspectId, question, answer, presentedEvidenceIds, confrontedDialogueId, responseStyle, confrontedLieIds }, index) => ({
      id, suspectId, question, answer, presentedEvidenceIds, confrontedDialogueId, responseStyle,
      confrontationProven: confrontedLieIds.length > 0,
      revealedFact: turnSignals[index].factStatus === "new",
      repeatedFact: turnSignals[index].factStatus === "repeated",
      evidenceOutcome: turnSignals[index].evidenceOutcome,
    })),
    suspectLeads: suspectLeads(record.case.worldState, chronological, record.investigation.discoveredEvidenceIds),
    theoryOptions: getTheoryOptions(record.case.worldState, record.investigation.discoveredEvidenceIds, revealedFactIds),
    case: {
      id: record.case.id,
      title: record.case.title,
      briefing: record.case.briefing,
      sceneTitle: sceneTitleFor(record.case.worldState.sceneTemplate),
      sceneTemplate: record.case.worldState.sceneTemplate,
      sceneAsset: record.case.sceneAsset,
      ...publicCaseSummary(record.case.worldState),
    },
  };
}

export async function addNotebookEntry(investigationId: string, viewer: ViewerContext, entry: { type: "note" | "timeline" | "contradiction"; content: string; relatedEntityIds: string[] }) {
  const [investigation] = await db.select().from(investigations).where(eq(investigations.id, investigationId));
  if (!investigation) throw new HttpError(404, "INVESTIGATION_NOT_FOUND", "A investigação não foi encontrada.");
  if (investigation.status !== "active") throw new HttpError(409, "INVESTIGATION_CLOSED", "Esta investigação já foi encerrada.");
  assertCanAccessInvestigation(investigation, viewer);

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

    const [notebookEntry] = await transaction.insert(notebookEntries).values({
      id: crypto.randomUUID(),
      investigationId,
      type: entry.type,
      content: entry.content,
      relatedEntityIds: entry.relatedEntityIds,
      source: "player",
    }).returning();
    return notebookEntry;
  });
}

export async function discoverEvidence(investigationId: string, hotspotId: string, viewer: ViewerContext) {
  const [record] = await db
    .select({ investigation: investigations, case: cases })
    .from(investigations)
    .innerJoin(cases, eq(investigations.caseId, cases.id))
    .where(eq(investigations.id, investigationId));

  if (!record) throw new HttpError(404, "INVESTIGATION_NOT_FOUND", "A investigação não foi encontrada.");
  if (record.case.status !== "ready") throw new HttpError(410, "CASE_ARCHIVED", "Este caso não está mais disponível para investigação.");
  if (record.investigation.status !== "active") throw new HttpError(409, "INVESTIGATION_CLOSED", "Esta investigação já foi encerrada.");
  assertCanAccessInvestigation(record.investigation, viewer);

  const hotspot = record.case.worldState.hotspots.find((item) => item.id === hotspotId);
  if (!hotspot) throw new HttpError(404, "HOTSPOT_NOT_FOUND", "Este ponto não faz parte da cena.");

  const [evidence] = await db
    .select({ id: evidences.id, name: evidences.name, description: evidences.description, category: evidences.category })
    .from(evidences)
    .where(and(eq(evidences.id, hotspot.evidenceId), eq(evidences.caseId, record.case.id)));
  if (!evidence) throw new HttpError(404, "EVIDENCE_NOT_FOUND", "A evidência não foi encontrada.");

  if (record.investigation.discoveredEvidenceIds.includes(evidence.id)) return { evidence, discovered: false };

  const ownerCondition = record.investigation.userId
    ? eq(investigations.userId, record.investigation.userId)
    : isNull(investigations.userId);
  const discovered = await db.transaction(async (transaction) => {
    const [updated] = await transaction
      .update(investigations)
      .set({
        discoveredEvidenceIds: sql`array_append(${investigations.discoveredEvidenceIds}, ${evidence.id})`,
        unlockedHotspotIds: sql`CASE WHEN ${hotspot.id} = ANY(${investigations.unlockedHotspotIds}) THEN ${investigations.unlockedHotspotIds} ELSE array_append(${investigations.unlockedHotspotIds}, ${hotspot.id}) END`,
        updatedAt: new Date(),
      })
      .where(and(
        eq(investigations.id, investigationId),
        eq(investigations.status, "active"),
        ownerCondition,
        sql`NOT (${evidence.id} = ANY(${investigations.discoveredEvidenceIds}))`,
      ))
      .returning({ id: investigations.id });

    if (!updated) return false;
    await transaction.insert(notebookEntries).values({
      id: crypto.randomUUID(),
      investigationId,
      type: "timeline",
      content: `Evidência encontrada: ${evidence.name}.`,
      relatedEntityIds: [evidence.id, hotspot.id],
      source: "system",
    });
    return true;
  });

  return { evidence, discovered };
}

export async function saveGuestInvestigation(investigationId: string, viewer: ViewerContext) {
  if (!viewer.userId) throw new HttpError(401, "AUTH_REQUIRED", "Entre com Google para salvar sua investigação.");
  const [investigation] = await db.select().from(investigations).where(eq(investigations.id, investigationId));
  if (!investigation) throw new HttpError(404, "INVESTIGATION_NOT_FOUND", "A investigação não foi encontrada.");
  if (investigation.userId === viewer.userId) return investigation;
  assertCanAccessInvestigation(investigation, viewer);

  const [savedInvestigation] = await db
    .update(investigations)
    .set({ userId: viewer.userId, updatedAt: new Date() })
    .where(and(eq(investigations.id, investigationId), isNull(investigations.userId)))
    .returning();

  if (!savedInvestigation) throw new HttpError(404, "INVESTIGATION_NOT_FOUND", "A investigação não foi encontrada.");
  return savedInvestigation;
}

export async function getLatestInvestigationForUser(userId: string) {
  const investigation = await db.query.investigations.findFirst({
    where: and(eq(investigations.userId, userId), eq(investigations.status, "active")),
    orderBy: desc(investigations.updatedAt),
  });
  return investigation ?? null;
}

export type InvestigationHistoryItem = {
  id: string;
  title: string;
  status: string;
  startedAt: Date;
  updatedAt: Date;
  score: number | null;
  classification: string | null;
  correctFields: string[];
};

/**
 * Investigations the viewer can open: every one of a signed-in user, or the single
 * investigation a guest's signed cookie grants.
 */
export async function listInvestigationHistory(viewer: ViewerContext): Promise<InvestigationHistoryItem[]> {
  let ownerFilter;
  if (viewer.userId) {
    ownerFilter = eq(investigations.userId, viewer.userId);
  } else {
    const separator = viewer.guestCapability?.lastIndexOf(".") ?? -1;
    const guestInvestigationId = separator > 0 ? viewer.guestCapability!.slice(0, separator) : null;
    if (!guestInvestigationId || !hasGuestCapability(guestInvestigationId, viewer.guestCapability)) return [];
    ownerFilter = and(eq(investigations.id, guestInvestigationId), isNull(investigations.userId));
  }

  const rows = await db
    .select({
      id: investigations.id,
      title: cases.title,
      status: investigations.status,
      startedAt: investigations.startedAt,
      updatedAt: investigations.updatedAt,
      score: results.score,
      classification: results.classification,
      correctFields: results.correctFields,
    })
    .from(investigations)
    .innerJoin(cases, eq(investigations.caseId, cases.id))
    .leftJoin(theories, eq(theories.investigationId, investigations.id))
    .leftJoin(results, eq(results.theoryId, theories.id))
    .where(and(ownerFilter, eq(cases.status, "ready")))
    .orderBy(desc(investigations.updatedAt))
    .limit(100);

  return rows.map((row) => ({ ...row, correctFields: row.correctFields ?? [] }));
}
