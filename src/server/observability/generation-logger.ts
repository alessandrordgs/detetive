export function logGenerationAttempt(input: { requestId: string; attemptNumber: number; status: "accepted" | "rejected" | "failed"; durationMs: number; rejectionReasons: string[]; sceneTemplate?: string }) {
  console.info(JSON.stringify({ event: "procedural_case_generation", ...input }));
}
