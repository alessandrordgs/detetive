export function logGenerationAttempt(input: {
  requestId: string;
  attemptNumber: number;
  status: "accepted" | "rejected" | "failed";
  durationMs: number;
  rejectionReasons: string[];
  sceneTemplate?: string;
  provider?: string;
  model?: string;
  promptTokens?: number;
  completionTokens?: number;
  costUsd?: number;
}) {
  console.info(JSON.stringify({ event: "procedural_case_generation", ...input }));
}
