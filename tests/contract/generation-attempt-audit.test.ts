import { desc, eq } from "drizzle-orm";
import { afterEach, describe, expect, it } from "vitest";
import { db } from "@/db/client";
import { generationAttempts } from "@/db/schema";
import { recordGenerationAttempt } from "@/server/cases/procedural-case-repository";

describe("generation attempt audit", () => {
  let createdRequestId: string | null = null;

  afterEach(async () => {
    if (createdRequestId) await db.delete(generationAttempts).where(eq(generationAttempts.requestId, createdRequestId));
    createdRequestId = null;
  });

  it("persiste motivo e duração de uma tentativa rejeitada", async () => {
    const requestId = crypto.randomUUID();
    createdRequestId = requestId;
    await recordGenerationAttempt({ requestId, attemptNumber: 1, status: "rejected", rejectionReasons: ["TEST_REJECTION"], durationMs: 12 });
    const attempt = await db.query.generationAttempts.findFirst({ where: (table, { eq }) => eq(table.requestId, requestId), orderBy: desc(generationAttempts.createdAt) });

    expect(attempt?.status).toBe("rejected");
    expect(attempt?.rejectionReasons).toEqual(["TEST_REJECTION"]);
    expect(attempt?.durationMs).toBe(12);
  });
});
