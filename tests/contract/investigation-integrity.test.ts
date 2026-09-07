import { eq } from "drizzle-orm";
import { afterEach, describe, expect, it } from "vitest";
import { db } from "@/db/client";
import { cases, generationAttempts, investigations, notebookEntries, theories } from "@/db/schema";
import { createGuestCapability } from "@/server/auth/guest-capability";
import { discoverEvidence, getInvestigationForViewer } from "@/server/investigations/investigation-repository";
import { publishProceduralCase } from "@/server/cases/procedural-case-repository";
import { submitTheory } from "@/domain/theory/theory-service";
import { validProceduralWorldState } from "../fixtures/procedural-world-state";

describe("investigation integrity", () => {
  let created: { caseId: string; investigationId: string; requestId: string } | null = null;

  afterEach(async () => {
    if (!created) return;
    await db.delete(investigations).where(eq(investigations.id, created.investigationId));
    await db.delete(cases).where(eq(cases.id, created.caseId));
    await db.delete(generationAttempts).where(eq(generationAttempts.requestId, created.requestId));
    created = null;
  });

  async function publishCase() {
    const requestId = crypto.randomUUID();
    const published = await publishProceduralCase(validProceduralWorldState, { requestId, attemptNumber: 1, durationMs: 1 });
    created = { ...published, requestId };
    const capability = createGuestCapability(published.investigationId);
    return { ...published, viewer: { userId: null, guestCapability: capability } };
  }

  it("exige a capacidade guest, preserva descobertas concorrentes e aceita uma única teoria", async () => {
    const published = await publishCase();
    await expect(getInvestigationForViewer(published.investigationId, { userId: null, guestCapability: null })).rejects.toMatchObject({ status: 403 });

    const initial = await getInvestigationForViewer(published.investigationId, published.viewer);
    const [firstHotspot, secondHotspot] = initial.case.hotspots;
    const discoveries = await Promise.all([
      discoverEvidence(published.investigationId, firstHotspot.id, published.viewer),
      discoverEvidence(published.investigationId, secondHotspot.id, published.viewer),
    ]);
    expect(discoveries.every((result) => result.discovered)).toBe(true);
    expect(discoveries[0].evidence).not.toHaveProperty("decisive");

    const [record] = await db.select().from(investigations).where(eq(investigations.id, published.investigationId));
    expect(record.discoveredEvidenceIds).toHaveLength(2);
    const notes = await db.select().from(notebookEntries).where(eq(notebookEntries.investigationId, published.investigationId));
    expect(notes).toHaveLength(2);
    const refreshed = await getInvestigationForViewer(published.investigationId, published.viewer);
    expect(refreshed.examinedHotspotIds).toEqual(expect.arrayContaining([firstHotspot.id, secondHotspot.id]));

    const [caseRecord] = await db.select().from(cases).where(eq(cases.id, published.caseId));
    const allEvidenceIds = caseRecord.worldState.evidences.map((evidence) => evidence.id);
    await db.update(investigations).set({ discoveredEvidenceIds: [...allEvidenceIds] }).where(eq(investigations.id, published.investigationId));
    const theory = {
      suspectId: caseRecord.worldState.culpritId,
      motive: caseRecord.worldState.motive,
      method: caseRecord.worldState.method,
      crimeLocation: caseRecord.worldState.crimeLocation,
      evidenceIds: [...allEvidenceIds],
    };
    const submissions = await Promise.allSettled([
      submitTheory(published.investigationId, published.viewer, theory),
      submitTheory(published.investigationId, published.viewer, theory),
    ]);
    expect(submissions.filter((result) => result.status === "fulfilled")).toHaveLength(1);
    expect(submissions.filter((result) => result.status === "rejected")).toHaveLength(1);
    expect(await db.select().from(theories).where(eq(theories.investigationId, published.investigationId))).toHaveLength(1);
  });
});
