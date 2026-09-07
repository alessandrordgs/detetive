import { beforeEach, describe, expect, it, vi } from "vitest";
import { HttpError } from "@/server/http/errors";
import { proceduralCaseCopy, validProceduralWorldState } from "../../fixtures/procedural-world-state";

const mocks = vi.hoisted(() => ({
  generate: vi.fn(),
  publish: vi.fn(),
  record: vi.fn(),
  log: vi.fn(),
}));

vi.mock("@/server/ai/procedural-case-gateway", () => ({
  generateProceduralWorldState: mocks.generate,
  ProceduralGenerationError: class ProceduralGenerationError extends Error {},
}));
vi.mock("@/server/cases/procedural-case-repository", () => ({
  publishProceduralCase: mocks.publish,
  recordGenerationAttempt: mocks.record,
}));
vi.mock("@/server/observability/generation-logger", () => ({ logGenerationAttempt: mocks.log }));

import { generateProceduralCase } from "@/server/cases/procedural-case-service";

describe("generateProceduralCase", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.record.mockResolvedValue(undefined);
    mocks.publish.mockResolvedValue({ caseId: "case-1", investigationId: "investigation-1" });
  });

  it("faz no máximo três chamadas e audita cada falha", async () => {
    mocks.generate.mockRejectedValue(new HttpError(502, "CASE_GENERATION_MALFORMED", "Inválido"));

    await expect(generateProceduralCase()).rejects.toMatchObject({ status: 503, code: "CASE_GENERATION_FAILED" });
    expect(mocks.generate).toHaveBeenCalledTimes(3);
    expect(mocks.record).toHaveBeenCalledTimes(3);
    expect(mocks.publish).not.toHaveBeenCalled();
  });

  it("rejeita sem normalizar e publica a tentativa seguinte atomicamente", async () => {
    const invalid = proceduralCaseCopy();
    invalid.hotspots = [{ ...invalid.hotspots[0], id: "balcony" }, ...invalid.hotspots.slice(1)];
    mocks.generate.mockResolvedValueOnce(invalid).mockResolvedValueOnce(validProceduralWorldState);

    await expect(generateProceduralCase()).resolves.toMatchObject({ caseId: "case-1", sceneTemplate: "library" });
    expect(mocks.generate).toHaveBeenCalledTimes(2);
    expect(mocks.generate.mock.calls[1][0].feedback).toEqual(expect.arrayContaining(["Hotspot não permitido: balcony."]));
    expect(mocks.generate.mock.calls[1][0].previousWorldState.hotspots[0].id).toBe("balcony");
    expect(mocks.record).toHaveBeenCalledTimes(1);
    expect(mocks.record.mock.calls[0][0]).toMatchObject({ attemptNumber: 1, status: "rejected" });
    expect(mocks.publish).toHaveBeenCalledWith(validProceduralWorldState, expect.objectContaining({ attemptNumber: 2 }));
  });

  it("encerra imediatamente quando o provedor aplica rate limit", async () => {
    mocks.generate.mockRejectedValue(new HttpError(503, "CASE_GENERATION_RATE_LIMIT", "Limite"));

    await expect(generateProceduralCase()).rejects.toMatchObject({ status: 503, code: "CASE_GENERATION_RATE_LIMIT" });
    expect(mocks.generate).toHaveBeenCalledTimes(1);
    expect(mocks.record).toHaveBeenCalledTimes(1);
  });
});
