import { NextResponse } from "next/server";
import { generateProceduralCase } from "@/server/cases/procedural-case-service";
import { errorResponse, HttpError } from "@/server/http/errors";
import { attachGuestCapability } from "@/server/auth/guest-capability";
import { assertSameOrigin, enforceRateLimit, requestNetworkSubject } from "@/server/security/rate-limit";
import { beginGenerationRequest, completeGenerationRequest, failGenerationRequest, type PublicGeneratedCase } from "@/server/cases/generation-request";
import { env } from "@/lib/env";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const idempotencyKey = request.headers.get("idempotency-key") ?? crypto.randomUUID();
    if (!/^[A-Za-z0-9_-]{16,100}$/.test(idempotencyKey)) throw new HttpError(400, "INVALID_IDEMPOTENCY_KEY", "A chave de idempotência é inválida.");
    const networkSubject = requestNetworkSubject(request);
    await enforceRateLimit({
      scope: "case-generation",
      subject: networkSubject,
      maximum: 3,
      windowMs: 15 * 60 * 1000,
    });
    await enforceRateLimit({
      scope: "case-generation-global",
      subject: "global",
      maximum: env.CASE_GENERATION_HOURLY_LIMIT,
      windowMs: 60 * 60 * 1000,
    });
    const generationRequest = await beginGenerationRequest(networkSubject, idempotencyKey);
    if (!generationRequest.acquired) {
      if (!generationRequest.response) throw new HttpError(409, "CASE_GENERATION_IN_PROGRESS", "Este caso ainda está sendo preparado.");
      return attachGuestCapability(NextResponse.json(generationRequest.response), generationRequest.response.investigationId);
    }

    try {
      const generatedCase = await generateProceduralCase();
      const payload: PublicGeneratedCase = { investigationId: generatedCase.investigationId, case: { id: generatedCase.caseId, title: generatedCase.title, briefing: generatedCase.briefing, sceneTemplate: generatedCase.sceneTemplate } };
      await completeGenerationRequest(generationRequest.id, payload);
      return attachGuestCapability(NextResponse.json(payload, { status: 201 }), generatedCase.investigationId);
    } catch (error) {
      await failGenerationRequest(generationRequest.id);
      throw error;
    }
  } catch (error) {
    return errorResponse(error);
  }
}
