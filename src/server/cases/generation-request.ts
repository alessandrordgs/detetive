import { createHmac } from "node:crypto";
import { and, eq, lt } from "drizzle-orm";
import { db } from "@/db/client";
import { caseGenerationRequests } from "@/db/schema";
import { env } from "@/lib/env";

export type PublicGeneratedCase = {
  investigationId: string;
  case: { id: string; title: string; briefing: string; sceneTemplate: string };
};

function requestId(subject: string, idempotencyKey: string) {
  return createHmac("sha256", env.BETTER_AUTH_SECRET)
    .update(`case-generation:${subject}:${idempotencyKey}`)
    .digest("hex");
}

export async function beginGenerationRequest(subject: string, idempotencyKey: string) {
  const id = requestId(subject, idempotencyKey);
  const [inserted] = await db
    .insert(caseGenerationRequests)
    .values({ id, status: "processing" })
    .onConflictDoNothing()
    .returning({ id: caseGenerationRequests.id });
  if (inserted) return { id, acquired: true as const };

  const [existing] = await db.select().from(caseGenerationRequests).where(eq(caseGenerationRequests.id, id));
  if (existing?.status === "completed" && existing.response) {
    return { id, acquired: false as const, response: existing.response };
  }

  const staleBefore = new Date(Date.now() - 4 * 60 * 1000);
  const [reacquired] = await db
    .update(caseGenerationRequests)
    .set({ status: "processing", response: null, updatedAt: new Date() })
    .where(and(
      eq(caseGenerationRequests.id, id),
      existing?.status === "failed"
        ? eq(caseGenerationRequests.status, "failed")
        : lt(caseGenerationRequests.updatedAt, staleBefore),
    ))
    .returning({ id: caseGenerationRequests.id });
  return { id, acquired: Boolean(reacquired) as true | false };
}

export async function completeGenerationRequest(id: string, response: PublicGeneratedCase) {
  await db.update(caseGenerationRequests).set({ status: "completed", response, updatedAt: new Date() }).where(eq(caseGenerationRequests.id, id));
}

export async function failGenerationRequest(id: string) {
  await db.update(caseGenerationRequests).set({ status: "failed", updatedAt: new Date() }).where(eq(caseGenerationRequests.id, id));
}
