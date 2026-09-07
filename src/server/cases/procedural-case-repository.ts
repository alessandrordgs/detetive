import { db } from "@/db/client";
import { cases, evidences, generationAttempts, investigations, suspects } from "@/db/schema";
import type { GenerationAttemptStatus, ProceduralWorldState } from "@/domain/shared/types";

export async function recordGenerationAttempt(input: { requestId: string; attemptNumber: number; status: GenerationAttemptStatus; sceneTemplate?: string; rejectionReasons: string[]; durationMs: number; worldState?: ProceduralWorldState; diagnostic?: unknown }) {
  await db.insert(generationAttempts).values({ id: crypto.randomUUID(), ...input });
}

export async function publishProceduralCase(worldState: ProceduralWorldState, attempt: { requestId: string; attemptNumber: number; durationMs: number }) {
  const caseId = crypto.randomUUID();
  const investigationId = crypto.randomUUID();
  const suspectIds = new Map(worldState.suspects.map((suspect) => [suspect.id, `${caseId}:${suspect.id}`]));
  const evidenceIds = new Map(worldState.evidences.map((evidence) => [evidence.id, `${caseId}:${evidence.id}`]));
  const persistedWorldState: ProceduralWorldState = {
    ...worldState,
    culpritId: suspectIds.get(worldState.culpritId) ?? worldState.culpritId,
    timeline: worldState.timeline.map((event) => ({ ...event, participantIds: event.participantIds.map((participantId) => suspectIds.get(participantId) ?? participantId) })),
    suspects: worldState.suspects.map((suspect) => ({ ...suspect, id: suspectIds.get(suspect.id) ?? suspect.id })),
    facts: worldState.facts.map((fact) => ({
      ...fact,
      revealConditions: fact.revealConditions?.map((condition) => ({ ...condition, presentedEvidenceIds: condition.presentedEvidenceIds.map((id) => evidenceIds.get(id) ?? id) })),
      knownBy: fact.knownBy.map((suspectId) => suspectIds.get(suspectId) ?? suspectId),
      evidenceId: fact.evidenceId ? evidenceIds.get(fact.evidenceId) ?? fact.evidenceId : undefined,
      source: fact.source.type === "evidence" ? { ...fact.source, referenceId: evidenceIds.get(fact.source.referenceId) ?? fact.source.referenceId } : fact.source,
    })),
    evidences: worldState.evidences.map((evidence) => ({ ...evidence, id: evidenceIds.get(evidence.id) ?? evidence.id })),
    hotspots: worldState.hotspots.map((hotspot) => ({ ...hotspot, evidenceId: evidenceIds.get(hotspot.evidenceId) ?? hotspot.evidenceId })),
    secrets: worldState.secrets.map((secret) => ({ ...secret, suspectId: suspectIds.get(secret.suspectId) ?? secret.suspectId })),
    lies: worldState.lies.map((lie) => ({ ...lie, suspectId: suspectIds.get(lie.suspectId) ?? lie.suspectId, contradictedByEvidenceIds: lie.contradictedByEvidenceIds.map((evidenceId) => evidenceIds.get(evidenceId) ?? evidenceId) })),
    theoryOptions: {
      motive: worldState.theoryOptions.motive.map((option) => ({ ...option, requires: option.requires.map((alternative) => alternative.map((id) => evidenceIds.get(id) ?? id)) })),
      method: worldState.theoryOptions.method.map((option) => ({ ...option, requires: option.requires.map((alternative) => alternative.map((id) => evidenceIds.get(id) ?? id)) })),
      crimeLocation: worldState.theoryOptions.crimeLocation.map((option) => ({ ...option, requires: option.requires.map((alternative) => alternative.map((id) => evidenceIds.get(id) ?? id)) })),
    },
    solutionGraph: worldState.solutionGraph.map((node) => ({
      ...node,
      value: node.theoryField === "culprit" ? suspectIds.get(node.value) ?? node.value : node.value,
      supportIds: node.supportIds.map((id) => evidenceIds.get(id) ?? id),
      refutationIds: node.refutationIds.map((id) => evidenceIds.get(id) ?? id),
    })),
  };
  await db.transaction(async (transaction) => {
    await transaction.insert(cases).values({ id: caseId, title: persistedWorldState.title, briefing: persistedWorldState.briefing, sceneAsset: persistedWorldState.sceneTemplate, worldState: persistedWorldState, status: "ready" });
    await transaction.insert(suspects).values(persistedWorldState.suspects.map((suspect) => ({ id: suspect.id, caseId, name: suspect.name, relationship: suspect.relationship, alibi: suspect.alibi, knowledge: { factIds: persistedWorldState.facts.filter((fact) => fact.knownBy.includes(suspect.id)).map((fact) => fact.id) } })));
    await transaction.insert(evidences).values(persistedWorldState.evidences.map((evidence) => ({ id: evidence.id, caseId, name: evidence.name, description: evidence.description, category: evidence.category, decisive: evidence.decisive })));
    await transaction.insert(investigations).values({ id: investigationId, caseId });
    await transaction.insert(generationAttempts).values({
      id: crypto.randomUUID(),
      ...attempt,
      status: "accepted",
      sceneTemplate: worldState.sceneTemplate,
      rejectionReasons: [],
      worldState,
    });
  });
  return { caseId, investigationId };
}
