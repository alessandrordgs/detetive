import { generateProceduralWorldState } from "@/server/ai/procedural-case-gateway";
import { publishProceduralCase, recordGenerationAttempt } from "@/server/cases/procedural-case-repository";
import { validateTemplate } from "@/domain/validation/template-validator";
import { validateConsistency } from "@/domain/validation/consistency-validator";
import { validateSolvability } from "@/domain/validation/solvability-validator";
import { createValidationReport } from "@/domain/validation/validation-report";
import { validateCaseWorldState } from "@/domain/case/case-validator";
import { HttpError } from "@/server/http/errors";
import { ProceduralGenerationError } from "@/server/ai/procedural-case-gateway";
import { logGenerationAttempt } from "@/server/observability/generation-logger";
import type { ProceduralWorldState } from "@/domain/shared/types";

export async function generateProceduralCase() {
  const requestId = crypto.randomUUID();
  let feedback: string[] = [];
  let previousWorldState: ProceduralWorldState | undefined;
  for (let attemptNumber = 1; attemptNumber <= 3; attemptNumber += 1) {
    const startedAt = Date.now();
    let worldState: ProceduralWorldState;
    try {
      worldState = await generateProceduralWorldState({ feedback, previousWorldState });
    } catch (error) {
      const code = error instanceof HttpError ? error.code : "CASE_GENERATION_FAILED";
      const diagnostic = error instanceof ProceduralGenerationError ? error.diagnostic : undefined;
      await recordGenerationAttempt({ requestId, attemptNumber, status: "failed", rejectionReasons: [code], durationMs: Date.now() - startedAt, diagnostic });
      logGenerationAttempt({ requestId, attemptNumber, status: "failed", rejectionReasons: [code], durationMs: Date.now() - startedAt });
      if (code === "CASE_GENERATION_RATE_LIMIT") {
        throw new HttpError(503, code, "A preparação de casos atingiu o limite momentâneo. Tente novamente em alguns instantes.");
      }
      feedback = [code === "CASE_GENERATION_PROVIDER_ERROR" ? "A resposta anterior não obedeceu ao JSON Schema. Respeite os tipos, quantidades e campos definidos sem acrescentar itens." : code];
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
      logGenerationAttempt({ requestId, attemptNumber, status: "rejected", sceneTemplate: worldState.sceneTemplate, rejectionReasons, durationMs });
      feedback = rejectionReasons;
      previousWorldState = worldState;
      continue;
    }

    const publishedCase = await publishProceduralCase(worldState, { requestId, attemptNumber, durationMs });
    logGenerationAttempt({ requestId, attemptNumber, status: "accepted", sceneTemplate: worldState.sceneTemplate, rejectionReasons: [], durationMs });
    return { ...publishedCase, title: worldState.title, briefing: worldState.briefing, sceneTemplate: worldState.sceneTemplate };
  }
  throw new HttpError(503, "CASE_GENERATION_FAILED", "Não foi possível preparar um caso agora. Tente novamente.");
}
