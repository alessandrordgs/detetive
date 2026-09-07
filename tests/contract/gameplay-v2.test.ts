import { afterEach, describe, expect, it, vi } from "vitest";
import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { cases, dialogues, generationAttempts, investigations } from "@/db/schema";
import { proceduralV2Copy } from "../fixtures/procedural-world-state";
import { publishProceduralCase } from "@/server/cases/procedural-case-repository";
import { getInvestigationForViewer } from "@/server/investigations/investigation-repository";
import { createGuestInvestigation } from "@/server/investigations/investigation-repository";
import { createGuestCapability } from "@/server/auth/guest-capability";
import { saveTheoryDraft, submitTheory } from "@/domain/theory/theory-service";
import { interrogateSuspect } from "@/domain/dialogue/dialogue-service";
import { generateGroundedDialogueReply } from "@/server/ai/maritaca-gateway";
import type { SolutionTheoryField, TheorySupport } from "@/domain/shared/types";

vi.mock("@/server/ai/maritaca-gateway", () => ({ generateGroundedDialogueReply: vi.fn() }));
vi.mock("@/server/security/rate-limit", () => ({ enforceRateLimit: vi.fn() }));

describe("gameplay v2 persistence and isolation", () => {
  const created: { caseId: string; investigationId: string; requestId: string }[] = [];
  afterEach(async () => {
    for (const item of created.splice(0)) {
      await db.delete(investigations).where(eq(investigations.id, item.investigationId));
      await db.delete(cases).where(eq(cases.id, item.caseId));
      await db.delete(generationAttempts).where(eq(generationAttempts.requestId, item.requestId));
    }
    vi.clearAllMocks();
  });
  it("valida anexos, preserva rascunho e resultado sem expor mentiras", async () => {
    const requestId = crypto.randomUUID();
    const published = await publishProceduralCase(proceduralV2Copy(), { requestId, attemptNumber: 1, durationMs: 1 });
    created.push({ ...published, requestId });
    const viewer = { userId: null, guestCapability: createGuestCapability(published.investigationId) };
    const [caseRow] = await db.select().from(cases).where(eq(cases.id, published.caseId));
    const world = caseRow.worldState;
    expect(world.gameplayVersion).toBe(2);
    expect(world.facts.flatMap((fact) => fact.revealConditions ?? []).flatMap((condition) => condition.presentedEvidenceIds).every((id) => world.evidences.some((evidence) => evidence.id === id))).toBe(true);
    const evidenceIds = world.evidences.map((evidence) => evidence.id);
    await expect(interrogateSuspect(published.investigationId, world.culpritId, "Explique", viewer, "test", { presentedEvidenceIds: [evidenceIds[0]] })).rejects.toMatchObject({ code: "EVIDENCE_NOT_DISCOVERED" });
    expect(generateGroundedDialogueReply).not.toHaveBeenCalled();
    await db.update(investigations).set({ discoveredEvidenceIds: evidenceIds }).where(eq(investigations.id, published.investigationId));
    const testimonyId = crypto.randomUUID();
    await db.insert(dialogues).values({ id: testimonyId, investigationId: published.investigationId, suspectId: world.culpritId, question: "O que ocorreu?", answer: "Depoimento de teste", revealedFactIds: world.facts.map((fact) => fact.id), statedLieIds: [world.lies![0].id] });
    vi.mocked(generateGroundedDialogueReply).mockResolvedValue({ answer: "Reconheço a prova.", responseStyle: "defensive", revealedFactIds: [], usedPublicProfileFields: [], statedLieIds: [] });
    const confrontation = await interrogateSuspect(published.investigationId, world.culpritId, "Como explica?", viewer, "test", { presentedEvidenceIds: [...world.lies![0].contradictedByEvidenceIds], confrontedDialogueId: testimonyId });
    expect(confrontation.confrontedLieIds).toEqual([world.lies![0].id]);
    expect(vi.mocked(generateGroundedDialogueReply).mock.calls.at(-1)?.[0].invalidatedLies).toEqual([{ id: world.lies![0].id, statement: world.lies![0].statement }]);
    const support = {} as TheorySupport;
    const selected = { culprit: world.culpritId, motive: world.motive, method: world.method, crimeLocation: world.crimeLocation };
    for (const field of Object.keys(selected) as SolutionTheoryField[]) {
      const node = world.solutionGraph!.find((item) => item.theoryField === field && item.value === selected[field])!;
      support[field] = [...node.supportIds.filter((id) => evidenceIds.includes(id)).map((id) => ({ type: "evidence" as const, id })), { type: "dialogue", id: testimonyId }];
    }
    const theory = { suspectId: world.culpritId, motive: world.motive, method: world.method, crimeLocation: world.crimeLocation, evidenceIds, support };
    await expect(saveTheoryDraft(published.investigationId, { userId: null, guestCapability: null }, theory)).rejects.toMatchObject({ status: 403 });
    await expect(saveTheoryDraft(published.investigationId, viewer, { support: { ...support, culprit: [{ type: "dialogue", id: crypto.randomUUID() }] } })).rejects.toMatchObject({ code: "INVALID_THEORY_SOURCE" });
    await saveTheoryDraft(published.investigationId, viewer, theory);
    const before = await getInvestigationForViewer(published.investigationId, viewer);
    expect(before.theoryDraft?.support).toEqual(support);
    expect(before.dialogues[0]).not.toHaveProperty("statedLieIds");
    expect(before.result).toBeNull();
    const result = await submitTheory(published.investigationId, viewer, theory);
    expect(result.score).toBe(100);
    expect(result).toMatchObject({ assessment: { culprit: { confronted: false } } });
    const after = await getInvestigationForViewer(published.investigationId, viewer);
    expect(after.result?.score).toBe(100);
    expect(after.status).toBe("resolved");
    await expect(saveTheoryDraft(published.investigationId, viewer, theory)).rejects.toMatchObject({ code: "INVESTIGATION_CLOSED" });
  });

  it("mantém uma admissão antiga disponível mesmo fora das seis falas recentes", async () => {
    const investigation = await createGuestInvestigation();
    const viewer = { userId: null, guestCapability: createGuestCapability(investigation.id) };
    const [caseRow] = await db.select().from(cases).where(eq(cases.id, investigation.caseId));
    const suspect = caseRow.worldState.suspects[0];
    const admittedFact = caseRow.worldState.facts.find((fact) => fact.knownBy.includes(suspect.id) && fact.disclosure !== "open")!;
    try {
      for (let index = 0; index < 7; index += 1) {
        await db.insert(dialogues).values({
          id: crypto.randomUUID(), investigationId: investigation.id, suspectId: suspect.id,
          question: `Pergunta ${index}`, answer: `Resposta ${index}`,
          revealedFactIds: index === 0 ? [admittedFact.id] : [],
          createdAt: new Date(Date.now() + index * 1_000),
        });
      }
      vi.mocked(generateGroundedDialogueReply).mockResolvedValue({ answer: "Confirmo o que já disse.", responseStyle: "neutral", revealedFactIds: [admittedFact.id], usedPublicProfileFields: [], statedLieIds: [] });
      await interrogateSuspect(investigation.id, suspect.id, "Você confirma?", viewer, "test");
      const gatewayInput = vi.mocked(generateGroundedDialogueReply).mock.calls.at(-1)?.[0];
      expect(gatewayInput?.history).toHaveLength(6);
      expect(gatewayInput?.suspect.facts).toContainEqual({ id: admittedFact.id, statement: admittedFact.statement });
    } finally {
      await db.delete(investigations).where(eq(investigations.id, investigation.id));
    }
  });
});
