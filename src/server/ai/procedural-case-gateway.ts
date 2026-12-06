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
    if (output.type === "reasoning") continue;
    for (const content of output.content ?? []) {
      if (content.type === "output_text" && typeof content.text === "string") return content.text;
      if (typeof content.text === "string") return content.text;
    }
  }
  return null;
}

export type GenerationProvider = "maritaca" | "openrouter";

export type GenerationUsage = {
  provider: GenerationProvider;
  model: string;
  durationMs: number;
  promptTokens?: number;
  completionTokens?: number;
  /** USD, as reported by OpenRouter. Maritaca does not report cost. */
  costUsd?: number;
};

export type GenerationOptions = {
  timeoutMs?: number;
  feedback?: readonly string[];
  previousWorldState?: ProceduralWorldState;
  provider?: GenerationProvider;
  model?: string;
  onUsage?: (usage: GenerationUsage) => void;
};

// Lean prompt for reasoning models: the JSON Schema carries the shape, this carries the
// business rules. Each rule mirrors a validator in src/domain/validation, so a case that
// follows it passes on the first attempt. Reasoning depth is set by the API, not here.
const generationInstructions = `Você cria casos de mistério para Detetive, um jogo brasileiro de investigação no navegador. Sua resposta é um único objeto JSON que segue o schema fornecido. Ele é o World State: a verdade fixa do caso, que um validador automático confere antes de publicar.

# O jogo
A jogadora examina pontos da cena (hotspots) e encontra uma evidência em cada um. Depois interroga quatro suspeitos. Cada suspeito só conta o que presenciou: fatos open saem com qualquer pergunta; fatos guarded e hidden só saem quando ela apresenta provas ou confronta uma mentira. Pressão e insistência não revelam nada. No fim, ela aponta culpado, motivo, método e local, citando as fontes.
Um bom caso é justo: a verdade pode ser provada só com o que o jogo deixa descobrir, e cada hipótese errada é derrubada por uma prova concreta. Escreva em português do Brasil, com nomes brasileiros e textos curtos (uma ou duas frases por campo).

# Como projetar
Comece pela verdade (culpado, método, local, motivo) e pelas provas que a demonstram. Depois distribua o que cada suspeito sabe e as mentiras que ele conta. Por último, escreva as hipóteses concorrentes e o que as refuta.

# Identificadores
- Use prefixos: suspeitos s1–s4, vítima v1, eventos t1…, evidências e1…, fatos f1…, mentiras l1…, segredos k1….
- Nenhum id se repete, e todo id referenciado existe no próprio JSON.
- Limites: 3 a 8 eventos, 4 a 12 fatos (prefira 6 a 8, para uma sessão de 15 a 25 minutos), 1 a 4 mentiras e 1 a 4 segredos. Planeje dentro deles: só referencie fatos que couberam na lista.

# Cena
- Escolha um sceneTemplate dos contratos recebidos. Os hotspots usam somente os ids desse template, sem repetir.
- Cada evidência fica em exatamente um hotspot, e cada hotspot guarda uma evidência. Por isso o número de evidências (5 a 8) não passa do número de hotspots do template.
- hotspot.label é o nome do objeto (ex.: "Cofre", "Mesa do diretor"). hotspot.description é uma anotação curta de detetive, com até 8 palavras, que instiga sem revelar a evidência (ex.: "porta encostada, sem sinal de arrombamento").
- A category de cada evidência precisa estar em evidenceCategories do template escolhido.
- Pelo menos uma evidência tem decisive true.
- compatibleMethodCategories lista só os métodos que a evidência realmente indica (lista vazia se ela não indica método). Não acrescente categorias para justificar hipóteses erradas.

# Linha do tempo
- time e endTime em HH:MM (00:00–23:59), com endTime estritamente depois de time. Nunca use horários iguais.
- Exatamente um evento tem kind "crime". Os demais usam movement, observation, alibi ou discovery.
- O evento crime tem location idêntica a crimeLocation e participantIds com o culpado e a vítima.
- participantIds só contém suspeitos ou a vítima, sem repetição. Uma pessoa não pode estar em locais diferentes em eventos com horários sobrepostos.

# Suspeitos e fatos
- Exatamente 4 suspeitos, e culpritId é um deles. A vítima não é suspeita.
- knownBy só contém ids de suspeitos, nunca da vítima.
- Distribua o conhecimento: cada suspeito conhece ao menos um fato e nenhum conhece mais da metade dos fatos. Cada suspeito também esconde algo: ao menos um fato guarded que ele conhece ou uma mentira dele.
- Fato com source.type "event": todos os suspeitos em knownBy participam daquele evento. Só o culpado participa do crime, então os outros suspeitos sabem coisas por eventos próprios (observation, movement, alibi).
- Fato com source.type "evidence": referenceId é uma evidência existente.
- Toda evidência precisa de ao menos um fato com evidenceId igual ao id dela, para que alguém possa comentá-la no interrogatório. Fatos sem evidência usam evidenceId null.

# Revelação (gameplayVersion 2)
- disclosure "open": revealConditions vazio.
- disclosure "guarded" ou "hidden": ao menos uma condição. Cada condição tem 1 ou 2 presentedEvidenceIds e/ou um confrontedLieId (nunca as duas coisas vazias).
- confrontedLieId aponta para uma mentira cujo suspectId está em knownBy do fato.
- Todo fato protegido precisa ser alcançável partindo dos fatos open e das evidências, sem ciclos: a mentira usada para liberar um fato não pode depender, em contradictedByFactIds, desse mesmo fato nem de outro que só ele libera.

# Mentiras e segredos
- Cada mentira tem 1 ou 2 contradictedByEvidenceIds. contradictedByFactIds é opcional e só usa fatos alcançáveis.
- Cada segredo pertence a um suspeito e tem revealedByFactIds com fatos existentes.

# Teoria e grafo da solução
- theoryOptions.motive, .method e .crimeLocation têm de 2 a 4 opções, sem valores repetidos. motive, method e crimeLocation são cópias exatas do value da opção correta.
- requires de toda opção, inclusive as erradas, é uma lista de alternativas não vazias, só com ids reais de fatos ou evidências.
- supportIds, refutationIds, requires, presentedEvidenceIds e contradicted* só aceitam ids de fatos (f…) e evidências (e…). Nunca use ids de eventos (t…), suspeitos ou mentiras nesses campos.
- solutionGraph tem exatamente um nó por candidato: um para cada suspeito (theoryField "culprit", value = id do suspeito) e um para cada opção de motivo, método e local. Nenhum nó a mais.
- O nó correto de cada campo tem em supportIds ao menos um fato e uma evidência, e refutationIds vazio.
- Todo nó errado tem refutationIds não vazio, com fatos ou evidências que de fato contradizem aquela hipótese. Um id nunca aparece em supportIds e refutationIds do mesmo nó.
- No máximo 8 supportIds por nó: só os indícios essenciais, porque a jogadora precisa citar todos.
- O nó do método correto inclui uma evidência cuja compatibleMethodCategories contém methodCategory.

# Antes de responder, confira
- Nenhum evento com time igual ou posterior ao endTime; um único evento crime, no crimeLocation, com culpado e vítima.
- Cada evidência: um hotspot do template, categoria permitida, ao menos um fato que a cita.
- Cada fato de evento: só participantes em knownBy.
- Cada fato protegido: alcançável sem ciclo.
- Cada suspeito: conhece de 1 fato até a metade dos fatos, e esconde algo (fato guarded ou mentira).
- Cada campo da teoria: resposta correta sustentada e sem refutação; cada errada refutada.
- Nenhum id de evento (t…) fora da timeline e de source.referenceId.`;

function buildGenerationInput(options: GenerationOptions) {
  const templateContract = Object.values(sceneTemplates).map((template) => ({
    sceneTemplate: template.sceneTemplate,
    hotspots: template.hotspots,
    maxEvidences: Math.min(8, template.hotspots.length),
    evidenceCategories: template.evidenceCategories,
  }));
  const sections = [`Contratos de cena permitidos:\n${JSON.stringify(templateContract)}`];
  if (options.previousWorldState) {
    sections.push(`Tentativa anterior, rejeitada pelo validador:\n${JSON.stringify(options.previousWorldState)}`);
  }
  if (options.feedback?.length) {
    sections.push([
      "O validador rejeitou a tentativa anterior por estes motivos:",
      ...options.feedback.slice(0, 12).map((reason) => `- ${reason}`),
      options.previousWorldState
        ? "Devolva o objeto completo corrigido. Mantenha o que já estava válido e mude só o necessário para eliminar esses erros, sem criar novos."
        : "Gere um novo caso evitando esses erros.",
    ].join("\n"));
  } else {
    sections.push("Crie um caso novo.");
  }
  return sections.join("\n\n");
}

function transportError(error: unknown, timeoutMs: number): never {
  if (error instanceof DOMException && (error.name === "TimeoutError" || error.name === "AbortError")) {
    throw new ProceduralGenerationError(504, "CASE_GENERATION_TIMEOUT", "A preparação do caso demorou demais.", { timeoutMs });
  }
  throw new ProceduralGenerationError(502, "CASE_GENERATION_PROVIDER_ERROR", "Não foi possível preparar um caso agora.", { cause: error instanceof Error ? error.name : "unknown" });
}

async function assertProviderResponse(response: Response, provider: GenerationProvider) {
  if (response.ok) return;
  const providerBody = await response.text();
  const code = response.status === 429 ? "CASE_GENERATION_RATE_LIMIT" : "CASE_GENERATION_PROVIDER_ERROR";
  const message = response.status === 429 ? "A preparação de casos atingiu o limite momentâneo. Tente novamente em alguns instantes." : "Não foi possível preparar um caso agora.";
  throw new ProceduralGenerationError(response.status === 429 ? 503 : 502, code, message, { provider, status: response.status, providerBody: providerBody.slice(0, 2000) });
}

async function readJson<T>(response: Response, provider: GenerationProvider, timeoutMs: number): Promise<T> {
  try {
    return await response.json() as T;
  } catch (error) {
    // The body streams in after the headers; a timeout here is a slow model, not bad JSON.
    if (error instanceof DOMException && (error.name === "TimeoutError" || error.name === "AbortError")) {
      throw new ProceduralGenerationError(504, "CASE_GENERATION_TIMEOUT", "A preparação do caso demorou demais.", { provider, timeoutMs, stage: "body" });
    }
    throw new ProceduralGenerationError(502, "CASE_GENERATION_MALFORMED", "O caso retornou em formato inválido.", {
      provider,
      status: response.status,
      contentType: response.headers.get("content-type"),
    });
  }
}

async function requestFromMaritaca(model: string, options: GenerationOptions, timeoutMs: number): Promise<{ text: string | null; usage: Omit<GenerationUsage, "durationMs">; diagnostic: Record<string, unknown> }> {
  let response: Response;
  try {
    response = await fetch("https://chat.maritaca.ai/api/v1/responses", {
      method: "POST",
      headers: { Authorization: `Bearer ${env.MARITACA_API_KEY}`, "Content-Type": "application/json" },
      signal: AbortSignal.timeout(timeoutMs),
      body: JSON.stringify({
        model,
        max_output_tokens: 8000,
        instructions: generationInstructions,
        input: buildGenerationInput(options),
        text: { format: { type: "json_schema", name: "procedural_world_state", schema: structuredWorldStateSchema } },
      }),
    });
  } catch (error) {
    transportError(error, timeoutMs);
  }
  await assertProviderResponse(response, "maritaca");
  const payload = await readJson<MaritacaResponse>(response, "maritaca", timeoutMs);
  return {
    text: extractOutputText(payload),
    usage: { provider: "maritaca", model },
    diagnostic: {
      status: payload.status,
      incompleteDetails: payload.incomplete_details,
      output: payload.output?.map((output) => ({ type: output.type, content: output.content?.map((content) => ({ type: content.type, hasText: typeof content.text === "string" })) })),
    },
  };
}

type OpenRouterResponse = {
  model?: string;
  choices?: { finish_reason?: string; message?: { content?: string | null; refusal?: string | null } }[];
  usage?: { prompt_tokens?: number; completion_tokens?: number; cost?: number };
  error?: { message?: string; code?: number };
};

async function requestFromOpenRouter(model: string, options: GenerationOptions, timeoutMs: number): Promise<{ text: string | null; usage: Omit<GenerationUsage, "durationMs">; diagnostic: Record<string, unknown> }> {
  if (!env.OPENROUTER_API_KEY) {
    throw new ProceduralGenerationError(502, "CASE_GENERATION_PROVIDER_ERROR", "Não foi possível preparar um caso agora.", { provider: "openrouter", reason: "missing_api_key" });
  }
  let response: Response;
  try {
    response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
        "X-Title": "Detetive",
      },
      signal: AbortSignal.timeout(timeoutMs),
      body: JSON.stringify({
        model,
        // Reasoning tokens count against max_tokens; bounding the effort keeps room for the JSON.
        max_tokens: 32000,
        reasoning: { effort: env.OPENROUTER_REASONING_EFFORT },
        messages: [
          { role: "system", content: generationInstructions },
          { role: "user", content: buildGenerationInput(options) },
        ],
        response_format: { type: "json_schema", json_schema: { name: "procedural_world_state", strict: true, schema: structuredWorldStateSchema } },
        // Never route to a provider that would silently ignore the schema.
        provider: { require_parameters: true },
        usage: { include: true },
      }),
    });
  } catch (error) {
    transportError(error, timeoutMs);
  }
  await assertProviderResponse(response, "openrouter");
  const payload = await readJson<OpenRouterResponse>(response, "openrouter", timeoutMs);
  const choice = payload.choices?.[0];
  return {
    text: choice?.message?.content ?? null,
    usage: {
      provider: "openrouter",
      model: payload.model ?? model,
      promptTokens: payload.usage?.prompt_tokens,
      completionTokens: payload.usage?.completion_tokens,
      costUsd: payload.usage?.cost,
    },
    diagnostic: { finishReason: choice?.finish_reason, refusal: choice?.message?.refusal, error: payload.error },
  };
}

export async function generateProceduralWorldState(options: GenerationOptions = {}): Promise<ProceduralWorldState> {
  const provider = options.provider ?? env.CASE_GENERATION_PROVIDER;
  const timeoutMs = options.timeoutMs ?? (provider === "openrouter" ? env.OPENROUTER_TIMEOUT_MS : 58000);
  const model = options.model ?? (provider === "openrouter" ? env.OPENROUTER_PROCEDURAL_MODEL : env.MARITACA_PROCEDURAL_MODEL);
  const startedAt = Date.now();
  const { text, usage, diagnostic } = provider === "openrouter"
    ? await requestFromOpenRouter(model, options, timeoutMs)
    : await requestFromMaritaca(model, options, timeoutMs);
  options.onUsage?.({ ...usage, durationMs: Date.now() - startedAt });

  if (!text) {
    throw new ProceduralGenerationError(502, "CASE_GENERATION_MALFORMED", "O caso retornou em formato inválido.", { provider, model, ...diagnostic });
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new ProceduralGenerationError(502, "CASE_GENERATION_MALFORMED", "O caso retornou em formato inválido.", { provider, model, responseText: text.slice(0, 2000), ...diagnostic });
  }
  const result = proceduralWorldStateSchema.safeParse(parsed);
  if (!result.success) {
    throw new ProceduralGenerationError(502, "CASE_GENERATION_MALFORMED", "O caso retornou em formato inválido.", {
      provider,
      model,
      issues: result.error.issues.slice(0, 20),
      responseKeys: typeof parsed === "object" && parsed ? Object.keys(parsed) : [],
    });
  }
  if (result.data.gameplayVersion !== 2 || result.data.facts.some((fact) => !fact.revealConditions)) {
    throw new ProceduralGenerationError(502, "CASE_GENERATION_MALFORMED", "O caso não contém as regras de progressão atuais.", { provider, model, reason: "missing_gameplay_v2_contract" });
  }
  return result.data as ProceduralWorldState;
}
