<div align="center">

# 🕵️‍♀️ Detetive

**As respostas nunca aparecem sozinhas. Elas deixam rastros.**

Um jogo de investigação narrativa para o navegador, em que cada caso é gerado por IA,<br>
validado por regras determinísticas e resolvido com lógica, não com sorte.

![Next.js](https://img.shields.io/badge/Next.js-16-000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Drizzle-4169e1?logo=postgresql&logoColor=white)
![Better Auth](https://img.shields.io/badge/Auth-Better%20Auth-222)
![IA](https://img.shields.io/badge/IA-Maritaca%20Sabiá--4-2e7d32)
![Vitest](https://img.shields.io/badge/tests-Vitest%20%2B%20Playwright-6e9f18?logo=vitest&logoColor=white)

</div>

---

## 📜 O caso

Detetive é um web app **mobile first** em que você assume o papel de uma detetive e precisa
solucionar um crime analisando a cena, coletando provas, interrogando suspeitos e
apresentando uma teoria final.

A ideia central é simples: **o objetivo não é adivinhar o culpado, é provar.**
Cada conclusão precisa ser sustentada por evidências e depoimentos que você realmente
descobriu.

> _"Só mais um caso."_ Sessões curtas, rejogáveis e com profundidade suficiente para
> que você realmente investigue.

## 🔍 Como se joga

```text
  Novo caso ─▶ Briefing ─▶ Cena do crime ─▶ Investigação ─▶ Teoria ─▶ Acusação ─▶ Resultado
                                               │
                         ┌───────────┬─────────┼───────────┬──────────┐
                     Suspeitos   Evidências  Interrogatórios  Caderno
```

| Etapa | O que você faz |
| --- | --- |
| 🗺️ **Cena do crime** | Explora pontos de interesse e descobre evidências físicas, documentais e temporais. |
| 🗣️ **Interrogatório** | Faz perguntas livres aos suspeitos, que respondem em linguagem natural via IA. |
| 🧾 **Apresentar provas** | Anexa até duas provas e uma fala anterior para confrontar o suspeito. |
| ⚡ **Confronto** | Quando uma prova refuta uma mentira de verdade, o confronto fica registrado. |
| 📓 **Caderno** | Reúne tudo o que foi descoberto ao longo da investigação. |
| ⚖️ **Teoria** | Aponta culpado, motivo, método e local, citando as fontes que sustentam cada campo. |

### 🏅 Pontuação

A teoria vale até **100 pontos**. O culpado pesa mais que os outros campos:

| Campo | Conclusão correta | Sustentação | Total |
| --- | ---: | ---: | ---: |
| Culpado | 16 | 24 | 40 |
| Motivo | 8 | 12 | 20 |
| Método | 8 | 12 | 20 |
| Local | 8 | 12 | 20 |

A sustentação é proporcional e só conta se a conclusão estiver certa:

- cada prova-chave anexada soma a sua parte;
- cada fonte sem relação com o campo desconta uma parte, então marcar tudo não ajuda;
- uma fonte que refuta a conclusão zera a sustentação do campo.

| Pontos | Classificação |
| ---: | --- |
| 90+ | 🌟 Detetive extraordinária |
| 70+ | 🔎 Boa detetive |
| 40+ | 🧩 Investigação promissora |
| < 40 | ❔ Caso inconclusivo |

## 🧠 A regra de ouro: o World State

Antes da investigação começar, cada caso ganha um **World State** imutável: vítima,
culpado, motivo, método, local, linha do tempo, evidências, álibis, segredos e mentiras.

```json
{
  "victim": "Ricardo Almeida",
  "culprit": "Clara Almeida",
  "motive": "herança",
  "crimeLocation": "biblioteca",
  "weapon": "estatueta"
}
```

> **A IA interpreta o mundo. Ela não redefine a realidade do caso.**

- Suspeitos só sabem o que presenciaram e não conhecem segredos de terceiros.
- Mentiras existem apenas se estiverem previstas no estado do caso.
- Fatos protegidos só são revelados por provas ou confrontos, nunca por pressão.
- O que a IA afirma é verificado antes de ser registrado como admissão.

## ⚙️ Geração procedural validada

```text
          ┌──────────────────────────┐
          │  Sabiá-4 gera World State │◀──────────────┐
          └────────────┬─────────────┘               │
                       ▼                             │ feedback
   template ─▶ consistência ─▶ solucionabilidade ─▶ condições de revelação
                       │                             │
                  ✅ aprovado                   ❌ rejeitado (até 3 tentativas)
                       ▼
               caso publicado
```

Um caso só é publicado quando passa por todos os validadores em
[`src/domain/validation`](src/domain/validation). Se falhar, os motivos voltam ao modelo
como feedback, em até três tentativas, e cada tentativa fica auditada no banco.

## 🧰 Stack

| Camada | Tecnologia |
| --- | --- |
| App | Next.js 16 (App Router), React 19, TypeScript |
| Dados | PostgreSQL + Drizzle ORM |
| Autenticação | Better Auth (Google) + modo convidado com cookie assinado (HMAC) |
| IA | Maritaca AI (`sabiazinho-4`) nos interrogatórios; geração de casos via OpenRouter ou Maritaca, conforme `CASE_GENERATION_PROVIDER` |
| Validação | Zod |
| Ícones | Lucide |
| Testes | Vitest (unitários e contratos) + Playwright (e2e) |

## 🚀 Rodando localmente

**Pré-requisitos:** Node.js 22+, pnpm e um PostgreSQL acessível.

```bash
pnpm install
```

```bash
cp .env.example .env
```

```bash
pnpm db:migrate
```

```bash
pnpm dev
```

Abra <http://localhost:3000> e clique em **Novo caso**. Dá para jogar sem conta;
o login serve para salvar e recuperar investigações.

### 🔐 Variáveis de ambiente

| Variável | Para que serve |
| --- | --- |
| `DATABASE_URL` | Banco PostgreSQL da aplicação |
| `TEST_DATABASE_URL` | Banco **exclusivo** para testes |
| `BETTER_AUTH_SECRET` | Segredo com pelo menos 32 caracteres (também assina o modo convidado) |
| `BETTER_AUTH_URL` | URL pública do app, ex.: `http://localhost:3000` |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Login com Google |
| `MARITACA_API_KEY` | Chave da API Maritaca |
| `MARITACA_MODEL` | Modelo dos diálogos (padrão `sabiazinho-4`) |
| `MARITACA_REASONING_EFFORT` | Raciocínio dos interrogatórios: `none`, `minimal`, `low` (padrão), `medium`, `high` ou `xhigh` |
| `MARITACA_PROCEDURAL_MODEL` | Modelo de geração na Maritaca (padrão `sabia-4-thinking`) |
| `CASE_GENERATION_PROVIDER` | Quem gera os casos: `maritaca` (padrão) ou `openrouter` |
| `OPENROUTER_API_KEY` | Chave do OpenRouter, obrigatória com `openrouter` |
| `OPENROUTER_PROCEDURAL_MODEL` | Modelo de geração no OpenRouter (padrão `openai/gpt-6-luna`) |
| `OPENROUTER_REASONING_EFFORT` | Esforço de raciocínio: `minimal`, `low` (padrão), `medium` ou `high` |
| `OPENROUTER_TIMEOUT_MS` | Tempo limite por tentativa no OpenRouter (padrão 150000) |
| `CASE_GENERATION_HOURLY_LIMIT` | Limite de casos gerados por hora |
| `DIALOGUE_HOURLY_LIMIT` | Limite de mensagens de diálogo por hora |

> [!IMPORTANT]
> A suíte de testes **se recusa** a usar `DATABASE_URL` implicitamente, para evitar
> alterações acidentais em dados de desenvolvimento ou produção. Aponte
> `TEST_DATABASE_URL` para um banco separado (ex.: `detetive_test`).

> [!NOTE]
> Cada geração de caso faz no máximo três chamadas ao modelo configurado. Na Maritaca, cada
> uma tem timeout abaixo de um minuto e até 8.000 tokens de saída. No OpenRouter, o timeout
> é `OPENROUTER_TIMEOUT_MS` (150 s por padrão) e o limite é de 32.000 tokens, incluindo o
> raciocínio, que fica contido por `OPENROUTER_REASONING_EFFORT`. No OpenRouter, a chamada exige JSON Schema
> estrito com `provider.require_parameters`, para nunca cair num provedor que ignore o
> schema.

### 🧪 Comparar modelos de geração

O script roda o pipeline completo (gateway, validadores, até três tentativas e publicação no
`DATABASE_URL`), alternando os modelos, e salva um relatório em
`specs/002-casos-procedurais/amostras/`. Cada execução faz chamadas pagas.

```bash
pnpm bakeoff --models deepseek/deepseek-v4.1-flash,openai/gpt-6-luna --runs 20 --interval 20
```

## ✅ Qualidade

```bash
pnpm lint
```

```bash
pnpm typecheck
```

```bash
pnpm test
```

```bash
pnpm test:e2e
```

```bash
pnpm build
```

## 🗂️ Estrutura

```text
src/
├── app/              # Páginas (home, casos, login, estatísticas) e rotas de API
│   └── api/
│       ├── cases/generate                     # gera um novo caso procedural
│       └── investigations/[id]/
│           ├── hotspots/[hotspotId]/discover  # descobre evidências na cena
│           ├── suspects/[suspectId]/dialogue  # interrogatório com IA
│           ├── notebook | save | theory       # caderno, progresso e teoria final
├── components/       # UI de investigação (cena, interrogatório, caderno, teoria)
├── domain/           # Regras puras: caso, diálogo, confronto, teoria, validadores
├── server/           # IA (gateways Maritaca), repositórios, auth, rate limit, logs
├── db/               # Schema Drizzle e cliente
└── styles/           # Design tokens e estilos
drizzle/              # Migrações SQL
docs/                 # PRD, design system e revisões de gameplay
specs/                # Especificações (Spec Kit) de cada feature
tests/                # Unitários, contratos e fixtures
```

## 📚 Documentação

- [PRD do produto](docs/prd-detetive-procedural.md)
- [Design system](docs/design-system-detetive-procedural.md)
- [Revisão final da jogabilidade](docs/gameplay-final-review.md)
- [Auditoria de layout](docs/auditoria-layout.md)
- Specs: [001 · Caso jogável](specs/001-caso-jogavel/spec.md) ·
  [002 · Casos procedurais](specs/002-casos-procedurais/spec.md)

---

<div align="center">
<sub>Feito com café, lupa e muitos JSON Schemas. ☕🔎</sub>
</div>
