import { eq } from "drizzle-orm";
import { afterEach, describe, expect, it } from "vitest";
import { db } from "@/db/client";
import { apiRateLimits, caseGenerationRequests } from "@/db/schema";
import { beginGenerationRequest, completeGenerationRequest } from "@/server/cases/generation-request";
import { enforceRateLimit } from "@/server/security/rate-limit";

describe("paid request protection", () => {
  const scope = `test-${crypto.randomUUID()}`;
  const createdRequestIds: string[] = [];

  afterEach(async () => {
    await db.delete(apiRateLimits).where(eq(apiRateLimits.scope, scope));
    for (const id of createdRequestIds) await db.delete(caseGenerationRequests).where(eq(caseGenerationRequests.id, id));
    createdRequestIds.length = 0;
  });

  it("bloqueia uma solicitação acima do bucket permitido", async () => {
    const input = { scope, subject: "network:test", maximum: 1, windowMs: 60_000 };
    await enforceRateLimit(input);
    await expect(enforceRateLimit(input)).rejects.toMatchObject({ status: 429, code: "RATE_LIMITED" });
  });

  it("reutiliza a resposta concluída para a mesma chave idempotente", async () => {
    const first = await beginGenerationRequest("network:test", "idempotency-key-123");
    createdRequestIds.push(first.id);
    expect(first.acquired).toBe(true);
    const response = { investigationId: crypto.randomUUID(), case: { id: crypto.randomUUID(), title: "Caso", briefing: "Briefing", sceneTemplate: "library" } };
    await completeGenerationRequest(first.id, response);

    await expect(beginGenerationRequest("network:test", "idempotency-key-123")).resolves.toMatchObject({ acquired: false, response });
  });
});
