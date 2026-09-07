import { createHmac } from "node:crypto";
import { lt, sql } from "drizzle-orm";
import { db } from "@/db/client";
import { apiRateLimits } from "@/db/schema";
import { env } from "@/lib/env";
import { HttpError } from "@/server/http/errors";

function hashSubject(subject: string) {
  return createHmac("sha256", env.BETTER_AUTH_SECRET).update(subject).digest("hex");
}

export function requestNetworkSubject(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const address = request.headers.get("cf-connecting-ip")
    ?? request.headers.get("x-real-ip")
    ?? forwarded
    ?? "unknown";
  return `network:${address}`;
}

export function assertSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) {
    throw new HttpError(403, "ORIGIN_FORBIDDEN", "A origem desta solicitação não é permitida.");
  }
}

export async function enforceRateLimit(input: {
  scope: string;
  subject: string;
  maximum: number;
  windowMs: number;
}) {
  const now = Date.now();
  const windowStart = new Date(Math.floor(now / input.windowMs) * input.windowMs);
  const expiresAt = new Date(windowStart.getTime() + input.windowMs * 2);
  await db.delete(apiRateLimits).where(lt(apiRateLimits.expiresAt, new Date(now)));
  const [bucket] = await db
    .insert(apiRateLimits)
    .values({
      scope: input.scope,
      subjectHash: hashSubject(input.subject),
      windowStart,
      requestCount: 1,
      expiresAt,
    })
    .onConflictDoUpdate({
      target: [apiRateLimits.scope, apiRateLimits.subjectHash, apiRateLimits.windowStart],
      set: { requestCount: sql`${apiRateLimits.requestCount} + 1` },
    })
    .returning({ requestCount: apiRateLimits.requestCount });

  if (bucket.requestCount > input.maximum) {
    throw new HttpError(429, "RATE_LIMITED", "Muitas solicitações foram feitas. Aguarde alguns minutos e tente novamente.");
  }
}
