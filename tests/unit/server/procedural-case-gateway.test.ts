import { afterEach, describe, expect, it, vi } from "vitest";
import { proceduralCaseCopy } from "../../fixtures/procedural-world-state";
import { generateProceduralWorldState, ProceduralGenerationError } from "@/server/ai/procedural-case-gateway";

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

    const result = await generateProceduralWorldState({ timeoutMs: 1000 });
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

    await expect(generateProceduralWorldState({ timeoutMs: 1000 })).rejects.toBeInstanceOf(ProceduralGenerationError);
  });

  it("classifica corpo HTTP inválido como resposta malformada", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("não é json", { status: 200, headers: { "Content-Type": "text/plain" } })));

    await expect(generateProceduralWorldState({ timeoutMs: 1000 })).rejects.toMatchObject({ code: "CASE_GENERATION_MALFORMED" });
  });
});
