import { generateProceduralWorldState } from "@/server/ai/procedural-case-gateway";
import { publishProceduralCase, recordGenerationAttempt } from "@/server/cases/procedural-case-repository";
import { validateTemplate } from "@/domain/validation/template-validator";
import { validateConsistency } from "@/domain/validation/consistency-validator";
import { validateSolvability } from "@/domain/validation/solvability-validator";
import { createValidationReport } from "@/domain/validation/validation-report";
import { validateCaseWorldState } from "@/domain/case/case-validator";
import { HttpError } from "@/server/http/errors";
import { ProceduralGenerationError, type GenerationOptions } from "@/server/ai/procedural-case-gateway";
import { logGenerationAttempt } from "@/server/observability/generation-logger";
import type { ProceduralWorldState } from "@/domain/shared/types";
import type { GenerationUsage } from "@/server/ai/procedural-case-gateway";

export type GenerationAttemptReport = { attemptNumber: number; status: "accepted" | "rejected" | "failed"; rejectionReasons: string[]; durationMs: number };

export async function generateProceduralCase(options: Pick<GenerationOptions, "provider" | "model" | "onUsage"> & { onAttempt?: (attempt: GenerationAttemptReport) => void } = {}) {
  const { onAttempt, onUsage, ...gatewayOptions } = options;
  const requestId = crypto.randomUUID();
  let feedback: string[] = [];
  let previousWorldState: ProceduralWorldState | undefined;
  for (let attemptNumber = 1; attemptNumber <= 3; attemptNumber += 1) {
    const startedAt = Date.now();
    let usage: Omit<GenerationUsage, "durationMs"> | undefined;
    const trackUsage = (reported: GenerationUsage) => { usage = { provider: reported.provider, model: reported.model, promptTokens: reported.promptTokens, completionTokens: reported.completionTokens, costUsd: reported.costUsd }; };
    let worldState: ProceduralWorldState;
    try {
      worldState = await generateProceduralWorldState({ ...gatewayOptions, feedback, previousWorldState, onUsage: (reported) => { trackUsage(reported); onUsage?.(reported); } });
    } catch (error) {
      const code = error instanceof HttpError ? error.code : "CASE_GENERATION_FAILED";
      const diagnostic = error instanceof ProceduralGenerationError ? error.diagnostic : undefined;
      await recordGenerationAttempt({ requestId, attemptNumber, status: "failed", rejectionReasons: [code], durationMs: Date.now() - startedAt, diagnostic });
      logGenerationAttempt({ requestId, attemptNumber, status: "failed", rejectionReasons: [code], durationMs: Date.now() - startedAt, ...usage });
      onAttempt?.({ attemptNumber, status: "failed", rejectionReasons: [code], durationMs: Date.now() - startedAt });
      if (diagnostic?.reason === "missing_api_key") {
        throw new HttpError(503, "CASE_GENERATION_NOT_CONFIGURED", "A preparação de casos não está configurada.");
      }
      if (code === "CASE_GENERATION_RATE_LIMIT") {
        throw new HttpError(503, code, "A preparação de casos atingiu o limite momentâneo. Tente novamente em alguns instantes.");
      }
      feedback = [
        code === "CASE_GENERATION_PROVIDER_ERROR" ? "A resposta anterior não obedeceu ao JSON Schema. Respeite os tipos, quantidades e campos definidos sem acrescentar itens."
          : diagnostic?.finishReason === "length" ? "A resposta anterior foi cortada por tamanho antes de terminar o JSON. Seja mais conciso: textos curtos, o mínimo de itens permitido e raciocínio breve."
            : code === "CASE_GENERATION_TIMEOUT" ? "A resposta anterior demorou demais. Seja mais conciso e raciocine de forma breve."
              : code,
      ];
      continue;
    }

    const report = createValidationReport(
      [...validateTemplate(worldState), ...validateConsistency(worldState), ...validateCaseWorldState(worldState)],
      validateSolvability(worldState),
    );
    const durationMs = Date.now() - startedAt;
    if (!report.accepted) {
      const rejectionReasons = [...new Set([...report.consistencyErrors, ...report.solvabilityErrors])];
      await recordGenerationAttempt({ requestId, attemptNumber, status: "rejected", sceneTemplate: worldState.sceneTemplate, rejectionReasons, durationMs, worldState });
      logGenerationAttempt({ requestId, attemptNumber, status: "rejected", sceneTemplate: worldState.sceneTemplate, rejectionReasons, durationMs, ...usage });
      onAttempt?.({ attemptNumber, status: "rejected", rejectionReasons, durationMs });
      feedback = rejectionReasons;
      previousWorldState = worldState;
      continue;
    }

    const publishedCase = await publishProceduralCase(worldState, { requestId, attemptNumber, durationMs });
    logGenerationAttempt({ requestId, attemptNumber, status: "accepted", sceneTemplate: worldState.sceneTemplate, rejectionReasons: [], durationMs, ...usage });
    onAttempt?.({ attemptNumber, status: "accepted", rejectionReasons: [], durationMs });
    return { ...publishedCase, title: worldState.title, briefing: worldState.briefing, sceneTemplate: worldState.sceneTemplate };
  }
  throw new HttpError(503, "CASE_GENERATION_FAILED", "Não foi possível preparar um caso agora. Tente novamente.");
}
