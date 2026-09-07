import { eq } from "drizzle-orm";
import { afterEach, describe, expect, it } from "vitest";
import { db } from "@/db/client";
import { cases, generationAttempts, investigations } from "@/db/schema";
import { publishProceduralCase } from "@/server/cases/procedural-case-repository";
import { validProceduralWorldState } from "../fixtures/procedural-world-state";

const created: { caseId?: string; investigationId?: string; requestId?: string } = {};

describe("procedural case publication", () => {
  afterEach(async () => {
    if (created.investigationId) await db.delete(investigations).where(eq(investigations.id, created.investigationId));
    if (created.caseId) await db.delete(cases).where(eq(cases.id, created.caseId));
    if (created.requestId) await db.delete(generationAttempts).where(eq(generationAttempts.requestId, created.requestId));
    Object.keys(created).forEach((key) => delete created[key as keyof typeof created]);
  });

  it("persiste caso, investigação e auditoria aceita juntos", async () => {
    created.requestId = crypto.randomUUID();
    const published = await publishProceduralCase(validProceduralWorldState, { requestId: created.requestId, attemptNumber: 1, durationMs: 42 });
    created.caseId = published.caseId;
    created.investigationId = published.investigationId;

    const [caseRecord] = await db.select().from(cases).where(eq(cases.id, published.caseId));
    const [investigation] = await db.select().from(investigations).where(eq(investigations.id, published.investigationId));
    const [attempt] = await db.select().from(generationAttempts).where(eq(generationAttempts.requestId, created.requestId));

    expect(caseRecord?.status).toBe("ready");
    expect(investigation?.caseId).toBe(published.caseId);
    expect(attempt).toMatchObject({ status: "accepted", attemptNumber: 1 });
  });
});
