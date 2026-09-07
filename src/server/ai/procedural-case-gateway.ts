import { sceneTemplates } from "@/domain/case/scene-templates";
import type { ProceduralWorldState } from "@/domain/shared/types";
import { env } from "@/lib/env";
import { proceduralWorldStateSchema } from "@/lib/procedural-case-validation";
import { HttpError } from "@/server/http/errors";

export class ProceduralGenerationError extends HttpError {
  constructor(status: number, code: string, message: string, public readonly diagnostic: Record<string, unknown>) {
    super(status, code, message);
  }
}

type ResponseContent = { type?: string; text?: string };
type ResponseOutput = { type?: string; content?: ResponseContent[] };
type MaritacaResponse = {
  output_text?: string;
  status?: string;
  incomplete_details?: unknown;
  output?: ResponseOutput[];
};

const idSchema = { type: "string", minLength: 1, maxLength: 100 } as const;
const methodCategories = ["blunt-force", "sharp-force", "firearm", "poisoning", "asphyxiation", "other"] as const;
const allowedHotspotIds = [...new Set(Object.values(sceneTemplates).flatMap((template) => template.hotspots))];

const theoryOptionSchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    value: { type: "string" },
    label: { type: "string" },
    requires: { type: "array", minItems: 1, items: { type: "array", minItems: 1, items: idSchema } },
  },
  required: ["value", "label", "requires"],
} as const;

const structuredWorldStateSchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    title: { type: "string" },
    gameplayVersion: { type: "integer", enum: [2] },
    briefing: { type: "string" },
    sceneTemplate: { type: "string", enum: Object.keys(sceneTemplates) },
    victim: {
      type: "object",
      additionalProperties: false,
      properties: { id: idSchema, name: { type: "string" }, foundLocation: { type: "string" } },
      required: ["id", "name", "foundLocation"],
    },
    culpritId: idSchema,
    motive: { type: "string" },
    method: { type: "string" },
    methodCategory: { type: "string", enum: methodCategories },
    crimeLocation: { type: "string" },
    timeline: {
      type: "array",
      minItems: 3,
      maxItems: 8,
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          id: idSchema,
          kind: { type: "string", enum: ["crime", "movement", "observation", "alibi", "discovery"] },
          time: { type: "string", pattern: "^[0-9]{2}:[0-9]{2}$" },
          endTime: { type: "string", pattern: "^[0-9]{2}:[0-9]{2}$" },
          location: { type: "string" },
          participantIds: { type: "array", minItems: 1, items: idSchema },
          description: { type: "string" },
        },
        required: ["id", "kind", "time", "endTime", "location", "participantIds", "description"],
      },
    },
    suspects: {
      type: "array",
      minItems: 4,
      maxItems: 4,
      items: {
        type: "object",
        additionalProperties: false,
        properties: { id: idSchema, name: { type: "string" }, relationship: { type: "string" }, alibi: { type: "string" }, tone: { type: "string" } },
        required: ["id", "name", "relationship", "alibi", "tone"],
      },
    },
    facts: {
      type: "array",
      minItems: 4,
      maxItems: 12,
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          id: idSchema,
          statement: { type: "string" },
          knownBy: { type: "array", minItems: 1, items: idSchema },
          evidenceId: { type: ["string", "null"] },
          disclosure: { type: "string", enum: ["open", "guarded", "hidden"] },
          revealConditions: { type: "array", items: { type: "object", additionalProperties: false, properties: { presentedEvidenceIds: { type: "array", items: idSchema }, confrontedLieId: { type: ["string", "null"] } }, required: ["presentedEvidenceIds", "confrontedLieId"] } },
          source: {
            type: "object",
            additionalProperties: false,
            properties: { type: { type: "string", enum: ["event", "evidence"] }, referenceId: idSchema },
            required: ["type", "referenceId"],
          },
        },
        required: ["id", "statement", "knownBy", "evidenceId", "disclosure", "revealConditions", "source"],
      },
    },
    evidences: {
      type: "array",
      minItems: 5,
      maxItems: 8,
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          id: idSchema,
          name: { type: "string" },
          description: { type: "string" },
          category: { type: "string", enum: ["physical", "documentary", "testimonial", "temporal", "behavioral"] },
          decisive: { type: "boolean" },
          compatibleMethodCategories: { type: "array", items: { type: "string", enum: methodCategories } },
        },
        required: ["id", "name", "description", "category", "decisive", "compatibleMethodCategories"],
      },
    },
    hotspots: {
      type: "array",
      minItems: 5,
      maxItems: 8,
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          id: { type: "string", enum: allowedHotspotIds },
          label: { type: "string" },
          description: { type: "string" },
          evidenceId: idSchema,
          position: {
            type: "object",
            additionalProperties: false,
            properties: { x: { type: "number", minimum: 0, maximum: 100 }, y: { type: "number", minimum: 0, maximum: 100 } },
            required: ["x", "y"],
          },
        },
        required: ["id", "label", "description", "evidenceId", "position"],
      },
    },
    theoryOptions: {
      type: "object",
      additionalProperties: false,
      properties: {
        motive: { type: "array", minItems: 2, maxItems: 4, items: theoryOptionSchema },
        method: { type: "array", minItems: 2, maxItems: 4, items: theoryOptionSchema },
        crimeLocation: { type: "array", minItems: 2, maxItems: 4, items: theoryOptionSchema },
      },
      required: ["motive", "method", "crimeLocation"],
    },
    secrets: {
      type: "array",
      minItems: 1,
      maxItems: 4,
      items: {
        type: "object",
        additionalProperties: false,
        properties: { id: idSchema, suspectId: idSchema, statement: { type: "string" }, revealedByFactIds: { type: "array", minItems: 1, items: idSchema } },
        required: ["id", "suspectId", "statement", "revealedByFactIds"],
      },
    },
    lies: {
      type: "array",
      minItems: 1,
      maxItems: 4,
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          id: idSchema,
          suspectId: idSchema,
          statement: { type: "string" },
          contradictedByFactIds: { type: "array", items: idSchema },
          contradictedByEvidenceIds: { type: "array", items: idSchema },
        },
        required: ["id", "suspectId", "statement", "contradictedByFactIds", "contradictedByEvidenceIds"],
      },
    },
    solutionGraph: {
      type: "array",
      minItems: 4,
      maxItems: 16,
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          theoryField: { type: "string", enum: ["culprit", "motive", "method", "crimeLocation"] },
          value: { type: "string" },
          supportIds: { type: "array", items: idSchema },
          refutationIds: { type: "array", items: idSchema },
        },
        required: ["theoryField", "value", "supportIds", "refutationIds"],
      },
    },
  },
  required: ["gameplayVersion", "title", "briefing", "sceneTemplate", "victim", "culpritId", "motive", "method", "methodCategory", "crimeLocation", "timeline", "suspects", "facts", "evidences", "hotspots", "theoryOptions", "secrets", "lies", "solutionGraph"],
} as const;

function extractOutputText(payload: MaritacaResponse) {
  if (typeof payload.output_text === "string" && payload.output_text.length > 0) return payload.output_text;
  for (const output of payload.output ?? []) {
    for (const content of output.content ?? []) {
      if (content.type === "output_text" && typeof content.text === "string") return content.text;
      if (typeof content.text === "string") return content.text;
    }
  }
  return null;
}

export async function generateProceduralWorldState(options: { timeoutMs?: number; feedback?: readonly string[]; previousWorldState?: ProceduralWorldState } = {}): Promise<ProceduralWorldState> {
  const timeoutMs = options.timeoutMs ?? 58000;
  const templateContract = Object.values(sceneTemplates).map((template) => ({
    sceneTemplate: template.sceneTemplate,
    hotspots: template.hotspots,
    evidenceCategories: template.evidenceCategories,
  }));

  let response: Response;
  try {
    response = await fetch("https://chat.maritaca.ai/api/v1/responses", {
      method: "POST",
      headers: { Authorization: `Bearer ${env.MARITACA_API_KEY}`, "Content-Type": "application/json" },
      signal: AbortSignal.timeout(timeoutMs),
      body: JSON.stringify({
        model: env.MARITACA_PROCEDURAL_MODEL,
        max_output_tokens: 8000,
        instructions: [
          "Gere um caso policial brasileiro coerente, justo, solucionável e conciso. Retorne somente JSON compatível com o schema.",
          "Escolha somente um template e hotspots do contrato. Não invente nem renomeie hotspots.",
          "Crie exatamente quatro suspeitos e entre cinco e oito evidências; cada evidência deve aparecer em exatamente um hotspot, portanto não gere mais evidências do que hotspots disponíveis.",
          "A timeline descreve fatos reais, deve ter exatamente um evento crime e não pode colocar a mesma pessoa em locais diferentes em intervalos sobrepostos.",
          "Fatos originados em eventos só podem ser conhecidos por participantes desses eventos. Inclua segredos e mentiras com contradições verificáveis.",
          "Use gameplayVersion 2. Fatos open podem ser ditos espontaneamente e têm revealConditions vazio. Guarded e hidden exigem revealConditions explícitas: alternativas com uma ou duas presentedEvidenceIds relacionadas e/ou confrontedLieId. Descoberta sem apresentação, pressão e número de perguntas NÃO liberam fatos.",
          "Toda mentira pode ser afirmada livremente pelo suspeito e deve ter uma ou duas contradictedByEvidenceIds, além de contradictedByFactIds opcionais. Confrontar exige uma fala que afirmou essa mentira e todas as suas provas. Não crie ciclos: a refutação de uma mentira não pode depender de fato que só ela própria libera. Todo fato protegido deve ser alcançável.",
          "knownBy contém somente ids dos quatro suspeitos, nunca o id da vítima. Não coloque fatos, eventos ou evidências dentro de suspects.",
          "Ofereça de duas a quatro opções para motivo, método e local. motive, method e crimeLocation devem ser cópias exatas do value de suas opções corretas.",
          "O grafo contém exatamente um nó para cada suspeito e cada opção. supportIds e refutationIds misturam ids de fatos e evidências. O nó correto tem ao menos um fato e uma evidência em supportIds e refutationIds vazio. Cada nó incorreto tem refutationIds não vazio.",
          "Todos os supportIds são necessários para sustentação completa; use no máximo oito por nó e prefira apenas os indícios essenciais.",
          "Todas as opções, inclusive as incorretas, devem usar em requires somente ids reais de fatos ou evidências; a refutação fica no grafo, nunca em um id inventado.",
          "A evidência que sustenta o método correto deve listar methodCategory em compatibleMethodCategories.",
        ].join("\n"),
        input: [
          `Contratos de cena permitidos:\n${JSON.stringify(templateContract)}`,
          options.feedback?.length ? `A tentativa anterior foi rejeitada. Corrija especificamente estes erros:\n- ${options.feedback.slice(0, 12).join("\n- ")}` : "",
          options.previousWorldState ? `Revise esta tentativa rejeitada e devolva o objeto completo corrigido:\n${JSON.stringify(options.previousWorldState)}` : "",
        ].filter(Boolean).join("\n\n"),
        text: { format: { type: "json_schema", name: "procedural_world_state", schema: structuredWorldStateSchema } },
      }),
    });
  } catch (error) {
    if (error instanceof DOMException && (error.name === "TimeoutError" || error.name === "AbortError")) {
      throw new ProceduralGenerationError(504, "CASE_GENERATION_TIMEOUT", "A preparação do caso demorou demais.", { timeoutMs });
    }
    throw new ProceduralGenerationError(502, "CASE_GENERATION_PROVIDER_ERROR", "Não foi possível preparar um caso agora.", { cause: error instanceof Error ? error.name : "unknown" });
  }

  if (!response.ok) {
    const providerBody = await response.text();
    const code = response.status === 429 ? "CASE_GENERATION_RATE_LIMIT" : "CASE_GENERATION_PROVIDER_ERROR";
    const message = response.status === 429 ? "A preparação de casos atingiu o limite momentâneo. Tente novamente em alguns instantes." : "Não foi possível preparar um caso agora.";
    throw new ProceduralGenerationError(response.status === 429 ? 503 : 502, code, message, { status: response.status, providerBody: providerBody.slice(0, 2000) });
  }

  let payload: MaritacaResponse;
  try {
    payload = await response.json() as MaritacaResponse;
  } catch {
    throw new ProceduralGenerationError(502, "CASE_GENERATION_MALFORMED", "O caso retornou em formato inválido.", {
      status: response.status,
      contentType: response.headers.get("content-type"),
    });
  }
  const text = extractOutputText(payload);
  if (!text) {
    throw new ProceduralGenerationError(502, "CASE_GENERATION_MALFORMED", "O caso retornou em formato inválido.", {
      status: payload.status,
      incompleteDetails: payload.incomplete_details,
      output: payload.output?.map((output) => ({ type: output.type, content: output.content?.map((content) => ({ type: content.type, hasText: typeof content.text === "string" })) })),
    });
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new ProceduralGenerationError(502, "CASE_GENERATION_MALFORMED", "O caso retornou em formato inválido.", { responseText: text.slice(0, 2000) });
  }
  const result = proceduralWorldStateSchema.safeParse(parsed);
  if (!result.success) {
    throw new ProceduralGenerationError(502, "CASE_GENERATION_MALFORMED", "O caso retornou em formato inválido.", {
      issues: result.error.issues.slice(0, 20),
      responseKeys: typeof parsed === "object" && parsed ? Object.keys(parsed) : [],
    });
  }
  if (result.data.gameplayVersion !== 2 || result.data.facts.some((fact) => !fact.revealConditions)) {
    throw new ProceduralGenerationError(502, "CASE_GENERATION_MALFORMED", "O caso não contém as regras de progressão atuais.", { reason: "missing_gameplay_v2_contract" });
  }
  return result.data as ProceduralWorldState;
}
