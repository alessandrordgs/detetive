import { describe, expect, it, vi } from "vitest";

const generateProceduralCase = vi.hoisted(() => vi.fn());
const generationRequest = vi.hoisted(() => ({
  begin: vi.fn(),
  complete: vi.fn(),
  fail: vi.fn(),
}));
vi.mock("@/server/cases/procedural-case-service", () => ({ generateProceduralCase }));
vi.mock("@/server/security/rate-limit", () => ({
  assertSameOrigin: vi.fn(),
  enforceRateLimit: vi.fn(),
  requestNetworkSubject: vi.fn(() => "network:test"),
}));
vi.mock("@/server/cases/generation-request", () => ({
  beginGenerationRequest: generationRequest.begin,
  completeGenerationRequest: generationRequest.complete,
  failGenerationRequest: generationRequest.fail,
}));

import { POST } from "@/app/api/cases/generate/route";

describe("POST /api/cases/generate", () => {
  it("retorna somente o contrato público do caso aceito", async () => {
    generationRequest.begin.mockResolvedValue({ id: "request-1", acquired: true });
    generationRequest.complete.mockResolvedValue(undefined);
    generateProceduralCase.mockResolvedValue({
      investigationId: "inv-123",
      caseId: "case-456",
      title: "O caso do relógio",
      briefing: "Um crime interrompeu a noite no hotel antes que qualquer pessoa pudesse sair.",
      sceneTemplate: "library",
      culpritId: "secret-culprit",
      solutionGraph: [{ secret: true }],
    });

    const response = await POST(new Request("http://localhost:3000/api/cases/generate", { method: "POST", headers: { "Idempotency-Key": "1234567890abcdef" } }));
    const payload = await response.json();

    expect(response.status).toBe(201);
    expect(payload).toEqual({
      investigationId: "inv-123",
      case: { id: "case-456", title: "O caso do relógio", briefing: expect.any(String), sceneTemplate: "library" },
    });
    expect(JSON.stringify(payload)).not.toContain("culpritId");
    expect(JSON.stringify(payload)).not.toContain("solutionGraph");
  });
});
