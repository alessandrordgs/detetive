import { afterEach, describe, expect, it, vi } from "vitest";
import { proceduralCaseCopy } from "../../fixtures/procedural-world-state";
import { generateProceduralWorldState, ProceduralGenerationError, type GenerationUsage } from "@/server/ai/procedural-case-gateway";
import { env } from "@/lib/env";

function providerPayload(worldState: ReturnType<typeof proceduralCaseCopy>) {
  return {
    ...worldState,
    gameplayVersion: 2,
    facts: worldState.facts.map((fact) => ({ ...fact, evidenceId: fact.evidenceId ?? null, revealConditions: fact.disclosure === "open" ? [] : [{ presentedEvidenceIds: [fact.evidenceId ?? "evidence_hotel_log"], confrontedLieId: null }] })),
  };
}

describe("generateProceduralWorldState", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("mantém a resposta do modelo intacta para os validadores", async () => {
    const worldState = proceduralCaseCopy();
    worldState.hotspots = [{ ...worldState.hotspots[0], id: "balcony" }, ...worldState.hotspots.slice(1)];
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ output_text: JSON.stringify(providerPayload(worldState)) }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    const result = await generateProceduralWorldState({ timeoutMs: 1000, provider: "maritaca" });
    expect(result.hotspots[0].id).toBe("balcony");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const request = JSON.parse(fetchMock.mock.calls[0][1].body as string);
    expect(request.max_output_tokens).toBe(8000);
    expect(request.text.format.schema.additionalProperties).toBe(false);
  });

  it("rejeita payload sem o contrato completo", async () => {
    const incomplete = providerPayload(proceduralCaseCopy());
    Reflect.deleteProperty(incomplete, "secrets");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ output_text: JSON.stringify(incomplete) }), { status: 200 })));

    await expect(generateProceduralWorldState({ timeoutMs: 1000, provider: "maritaca" })).rejects.toBeInstanceOf(ProceduralGenerationError);
  });

  it("classifica corpo HTTP inválido como resposta malformada", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("não é json", { status: 200, headers: { "Content-Type": "text/plain" } })));

    await expect(generateProceduralWorldState({ timeoutMs: 1000, provider: "maritaca" })).rejects.toMatchObject({ code: "CASE_GENERATION_MALFORMED" });
  });

  describe("via OpenRouter", () => {
    const originalKey = env.OPENROUTER_API_KEY;
    afterEach(() => { (env as { OPENROUTER_API_KEY?: string }).OPENROUTER_API_KEY = originalKey; });

    it("exige schema estrito, provedor compatível e repassa o custo", async () => {
      (env as { OPENROUTER_API_KEY?: string }).OPENROUTER_API_KEY = "test-key";
      const worldState = proceduralCaseCopy();
      const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({
        model: "openai/gpt-6-luna",
        choices: [{ finish_reason: "stop", message: { content: JSON.stringify(providerPayload(worldState)) } }],
        usage: { prompt_tokens: 4000, completion_tokens: 6000, cost: 0.0034 },
      }), { status: 200 }));
      vi.stubGlobal("fetch", fetchMock);
      const usages: GenerationUsage[] = [];

      const result = await generateProceduralWorldState({ timeoutMs: 1000, provider: "openrouter", model: "openai/gpt-6-luna", onUsage: (usage) => usages.push(usage) });

      expect(result.title).toBe(worldState.title);
      expect(fetchMock.mock.calls[0][0]).toBe("https://openrouter.ai/api/v1/chat/completions");
      const request = JSON.parse(fetchMock.mock.calls[0][1].body as string);
      expect(request.model).toBe("openai/gpt-6-luna");
      expect(request.response_format.json_schema.strict).toBe(true);
      expect(request.response_format.json_schema.schema.additionalProperties).toBe(false);
      expect(request.provider.require_parameters).toBe(true);
      expect(request.reasoning.effort).toBe(env.OPENROUTER_REASONING_EFFORT);
      expect(request.max_tokens).toBe(32000);
      expect(request.messages.map((message: { role: string }) => message.role)).toEqual(["system", "user"]);
      expect(usages).toEqual([expect.objectContaining({ provider: "openrouter", model: "openai/gpt-6-luna", costUsd: 0.0034, completionTokens: 6000 })]);
    });

    it("trata resposta vazia como malformada, com o motivo de parada", async () => {
      (env as { OPENROUTER_API_KEY?: string }).OPENROUTER_API_KEY = "test-key";
      vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ choices: [{ finish_reason: "length", message: { content: null } }] }), { status: 200 })));

      await expect(generateProceduralWorldState({ timeoutMs: 1000, provider: "openrouter", model: "deepseek/deepseek-v4.1-flash" })).rejects.toMatchObject({ code: "CASE_GENERATION_MALFORMED", diagnostic: expect.objectContaining({ finishReason: "length" }) });
    });

    it("classifica tempo esgotado durante a leitura do corpo como timeout", async () => {
      (env as { OPENROUTER_API_KEY?: string }).OPENROUTER_API_KEY = "test-key";
      const slowBody = { ok: true, status: 200, headers: new Headers(), json: () => Promise.reject(new DOMException("The operation was aborted due to timeout", "TimeoutError")) } as unknown as Response;
      vi.stubGlobal("fetch", vi.fn().mockResolvedValue(slowBody));

      await expect(generateProceduralWorldState({ timeoutMs: 1000, provider: "openrouter", model: "deepseek/deepseek-v4.1-flash" })).rejects.toMatchObject({ code: "CASE_GENERATION_TIMEOUT" });
    });

    it("falha sem chamar a rede quando não há chave", async () => {
      (env as { OPENROUTER_API_KEY?: string }).OPENROUTER_API_KEY = undefined;
      const fetchMock = vi.fn();
      vi.stubGlobal("fetch", fetchMock);

      await expect(generateProceduralWorldState({ timeoutMs: 1000, provider: "openrouter" })).rejects.toMatchObject({ diagnostic: expect.objectContaining({ reason: "missing_api_key" }) });
      expect(fetchMock).not.toHaveBeenCalled();
    });
  });
});
