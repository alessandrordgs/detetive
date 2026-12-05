# Tasks: Primeiro Caso Jogável

**Input**: Design documents from `specs/001-caso-jogavel/`

**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/`

**Tests**: Incluídos porque a constituição exige validação das regras de domínio,
contratos, segurança e fluxo principal.

## Phase 1: Setup

**Purpose**: Inicializar o projeto Next.js e as ferramentas definidas no plano.

- [X] T001 Inicializar o projeto Next.js TypeScript em `package.json`, `tsconfig.json` e `next.config.ts`
- [X] T002 [P] Configurar tokens visuais responsivos do design system em `src/app/globals.css`
- [X] T003 [P] Configurar ESLint, scripts de lint, typecheck e testes em `eslint.config.mjs` e `package.json`
- [ ] T004 [P] Configurar Vitest em `vitest.config.ts` e Playwright em `playwright.config.ts`
  - Pendente: Vitest configurado; `playwright.config.ts` ainda não existe, embora `@playwright/test` e o script `test:e2e` estejam no `package.json`.
- [X] T005 [P] Criar variáveis de ambiente tipadas e validação em `src/lib/env.ts` e `.env.example`
- [X] T006 [P] Criar estrutura inicial de diretórios conforme `specs/001-caso-jogavel/plan.md` em `src/` e `tests/`

---

## Phase 2: Foundational

**Purpose**: Construir as bases compartilhadas que bloqueiam a história P1.

- [X] T007 Configurar conexão PostgreSQL e Drizzle em `src/db/client.ts` e `drizzle.config.ts`
- [X] T008 Criar schema de autenticação Better Auth em `src/db/schema.ts` e `src/lib/auth.ts`
- [X] T009 Configurar Google OAuth, callback `/api/auth/callback/google` e cliente em `src/app/api/auth/[...all]/route.ts` e `src/lib/auth-client.ts`
- [X] T010 Criar tabelas persistentes de casos, investigações, diálogos, caderno e teorias em `src/db/schema.ts`
- [X] T011 [P] Criar tipos e schemas Zod compartilhados em `src/lib/validation.ts` e `src/domain/shared/types.ts`
- [X] T012 [P] Criar componentes base acessíveis de botão, campo, modal e estado de erro em `src/components/ui/`
  - Nota: implementados como primitivos CSS em `src/styles/primitives.css` (`btn`, `field`, `control`, `choice`, `dialog`, `field__error`), não como componentes React em `src/components/ui/`.
- [X] T013 Criar layout público, layout do jogo e navegação responsiva em `src/app/layout.tsx`, `src/app/(public)/layout.tsx` e `src/app/(game)/layout.tsx`
  - Nota: sem grupos `(public)`/`(game)`: o layout do jogo é `src/app/cases/[investigationId]/layout.tsx`, com cabeçalho, sidebar no desktop e bottom navigation no mobile (2026-12-04).
- [X] T014 Criar tratamento de autenticação, autorização e respostas de erro estáveis em `src/server/auth/authorization.ts` e `src/server/http/errors.ts`
- [X] T015 Executar migration inicial e criar seed do caso fixo em `drizzle/` e `src/server/cases/seed-case.ts`

**Checkpoint**: banco, autenticação, validação, layouts e caso fixo disponíveis para a
implementação da história.

---

## Phase 3: User Story 1 - Resolver um caso completo (Priority: P1)

**Goal**: Permitir que uma jogadora convidada investigue o caso, salve com Google,
interrogue suspeitos e receba uma avaliação determinística.

**Independent Test**: Executar o fluxo da home ao resultado em viewport de 390px, usando
mouse e teclado, incluindo descoberta de evidências, diálogo, caderno, autenticação e
avaliação repetível.

### Tests for User Story 1

- [X] T016 [P] [US1] Criar testes unitários de invariantes do World State em `tests/unit/domain/case-world-state.test.ts`
- [X] T017 [P] [US1] Criar testes unitários da avaliação de teoria e pontuação em `tests/unit/domain/theory-evaluator.test.ts`
- [ ] T018 [P] [US1] Criar testes unitários de transições da investigação em `tests/unit/domain/investigation-state.test.ts`
  - Pendente: `tests/unit/domain/investigation-state.test.ts` não existe. Transições parciais são cobertas por `tests/contract/investigation-integrity.test.ts`.
- [X] T019 [P] [US1] Criar testes unitários de filtragem de conhecimento permitido em `tests/unit/domain/dialogue-context.test.ts`
- [X] T020 [P] [US1] Criar testes de contrato das rotas de investigação em `tests/contract/investigation-api.test.ts`
  - Nota: coberto por `tests/contract/investigation-integrity.test.ts` e `tests/contract/gameplay-v2.test.ts`.
- [X] T021 [P] [US1] Criar testes de contrato da rota de diálogo e falhas do provedor em `tests/contract/dialogue-api.test.ts`
  - Nota: coberto por `tests/contract/gameplay-v2.test.ts` e `tests/unit/server/maritaca-gateway.test.ts`.
- [ ] T022 [P] [US1] Criar teste E2E do fluxo completo como convidada até a solicitação de login usando gateway e OAuth mockados em `tests/integration/caso-jogavel.spec.ts`
  - Pendente: não existe teste E2E nem pasta `tests/integration/`.

### Case and Investigation Domain

- [X] T023 [P] [US1] Implementar tipos imutáveis do caso e carregamento do World State em `src/domain/case/case-world-state.ts`
- [X] T024 [P] [US1] Implementar seed determinístico com quatro suspeitos, múltiplos ambientes, `crimeLocation`, hotspots e cinco a oito evidências em `src/server/cases/seed-case.ts`
- [X] T025 [US1] Implementar criação, atualização e autorização da investigação em `src/server/investigations/investigation-repository.ts` e `src/server/auth/authorization.ts`
- [X] T026 [US1] Implementar descoberta idempotente de evidências e hotspots em `src/server/investigations/investigation-repository.ts`
- [X] T027 [US1] Implementar avaliação determinística de culpado, motivo, método, `crimeLocation` e evidências, distinguindo local do crime de local encontrado e álibi em `src/domain/theory/theory-evaluator.ts`
- [X] T028 [US1] Implementar criação do resultado e classificação sem depender da IA em `src/domain/theory/theory-service.ts`

### Controlled Dialogue

- [X] T029 [P] [US1] Criar catálogo de intenções, fatos reveláveis, mentiras e respostas autorizadas em `src/server/cases/dialogue-catalog.ts`
  - Nota: o catálogo foi removido em 2026-09-03; fatos, mentiras e conhecimento passaram a viver no World State (`facts[].knownBy`). Ver `docs/auditoria-layout.md`.
- [X] T030 [US1] Implementar montagem de contexto permitido por suspeito em `src/domain/dialogue/dialogue-context.ts`
- [X] T031 [US1] Implementar adaptador Maritaca Responses API com `sabiazinho-4`, Structured Outputs, timeout e retry em `src/server/ai/maritaca-gateway.ts`
- [X] T032 [US1] Implementar validação de resposta e rejeição de fatos não autorizados em `src/domain/dialogue/dialogue-validator.ts`
- [X] T033 [US1] Implementar serviço de interrogatório e persistência somente após validação em `src/domain/dialogue/dialogue-service.ts`
- [X] T034 [US1] Implementar rota de diálogo com os códigos de erro do contrato em `src/app/api/investigations/[investigationId]/suspects/[suspectId]/dialogue/route.ts`

### Investigation API and Notebook

- [X] T035 [P] [US1] Implementar criação e consulta de investigação em `src/app/api/investigations/route.ts`
- [X] T036 [P] [US1] Implementar descoberta de evidência em `src/app/api/investigations/[investigationId]/hotspots/[hotspotId]/discover/route.ts`
- [X] T037 [P] [US1] Implementar notas, timeline e contradições em `src/app/api/investigations/[investigationId]/notebook/route.ts`
- [X] T038 [US1] Implementar vinculação de investigação convidada à conta Google em `src/app/api/investigations/[investigationId]/save/route.ts` e `src/server/investigations/investigation-repository.ts`
- [X] T039 [US1] Implementar submissão de teoria e retorno do resultado em `src/app/api/investigations/[investigationId]/theory/route.ts`

### Game Interface

- [X] T040 [P] [US1] Implementar home e início de caso em `src/app/(public)/page.tsx` e `src/app/(public)/cases/new/page.tsx`
  - Nota: implementado em `src/app/page.tsx` e `src/app/cases/new/page.tsx`; home redesenhada em 2026-12-04.
- [X] T041 [P] [US1] Implementar briefing e cena com hotspots acessíveis em `src/app/(game)/cases/[investigationId]/page.tsx`, `src/app/(game)/cases/[investigationId]/scene/page.tsx` e `src/components/game/CrimeScene.tsx`
  - Nota: briefing em `src/app/cases/[investigationId]/page.tsx`, cena em `.../scene/page.tsx` e `src/components/investigation/crime-scene.tsx`.
- [X] T042 [P] [US1] Implementar lista e ficha de suspeitos em `src/app/(game)/cases/[investigationId]/suspects/page.tsx`, `src/app/(game)/cases/[investigationId]/suspects/[suspectId]/page.tsx` e `src/components/game/SuspectCard.tsx`
  - Nota: `src/app/cases/[investigationId]/suspects/page.tsx` reúne a lista e o interrogatório; não há rota individual por suspeito. A ficha de cada suspeito aparece no resumo do caso.
- [X] T043 [US1] Implementar tela de interrogatório com loading narrativo, erro recuperável e input de múltiplas linhas em `src/components/investigation/interrogation-panel.tsx`
- [X] T044 [US1] Implementar caderno de evidências, anotações, timeline e contradições em `src/app/(game)/cases/[investigationId]/notebook/page.tsx` e `src/components/game/Notebook.tsx`
  - Nota: `src/app/cases/[investigationId]/notebook/page.tsx` e `src/components/investigation/notebook.tsx`.
- [X] T045 [US1] Implementar montagem da teoria com seleção do ambiente onde o crime ocorreu, explicação dos campos e confirmação em `src/components/investigation/theory-form.tsx`
- [X] T046 [US1] Implementar resultado com pontuação, reconstrução, contradições e opção de consultar solução em `src/components/investigation/theory-form.tsx`
- [X] T047 [US1] Implementar fluxo de login Google ao salvar e retorno à investigação em `src/components/auth/google-sign-in-button.tsx` e `src/components/investigation/save-investigation-button.tsx`
- [X] T048 [US1] Implementar atualização de estado, retomada após reload e tratamento de sessão nas telas do jogo em `src/components/investigation/continue-investigation-button.tsx`

### Integration and Validation

- [X] T049 [US1] Executar testes unitários e de contrato com o caso fixo em `tests/unit/` e `tests/contract/`
  - Nota: 82 testes em 24 arquivos com `TEST_DATABASE_URL` em banco isolado (2026-12-04).
- [ ] T050 [US1] Executar smoke E2E separado com PostgreSQL, credenciais Google de teste e gateway Maritaca real em `tests/integration/caso-jogavel-real.spec.ts`
  - Pendente: diálogo e geração foram validados manualmente com a Maritaca real (ver `docs/auditoria-layout.md` e `specs/002-casos-procedurais/quickstart.md`), mas o smoke automatizado não existe.
- [ ] T051 [US1] Verificar acessibilidade por teclado, foco, labels, targets de 44px e viewport de 390px em `tests/integration/accessibility.spec.ts`
  - Pendente: verificado manualmente em 390, 834 e 1440px (foco global, alvos de 44px, sem rolagem horizontal), sem teste automatizado.
- [X] T052 [US1] Verificar ausência de vazamento do World State nas respostas HTTP e no contexto do gateway em `tests/integration/security-boundaries.test.ts`
  - Nota: coberto por `tests/contract/procedural-case-api.test.ts` (contrato público), `tests/contract/gameplay-v2.test.ts` (sem expor mentiras) e `tests/unit/domain/dialogue-context.test.ts` (contexto do gateway).

**Checkpoint**: a história P1 está completa e demonstrável do início ao resultado.

---

## Phase 4: Polish & Cross-Cutting Concerns

- [X] T053 [P] Adicionar estados vazios, carregamento e erros com microcopy do design system em `src/components/game/` e `src/components/ui/`
  - Nota: em `src/components/investigation/` e no layout da investigação.
- [X] T054 [P] Otimizar assets provisórios, carregamento de imagens e `image-rendering` em `public/assets/` e `src/components/game/`
  - Nota: não se aplica: o design system proíbe imagens; cenas são SVGs próprios.
- [X] T055 [P] Adicionar logs estruturados sem conteúdo sensível nas operações de investigação e IA em `src/server/observability/`
  - Nota: `src/server/observability/generation-logger.ts` e logs de tentativa de diálogo sem conteúdo do caso.
- [X] T056 [P] Atualizar `.gitignore`, `.env.example` e documentação operacional em `.gitignore` e `README.md`
- [X] T057 Executar `npm run lint` e corrigir violações em `src/` e `tests/`
- [X] T058 Executar `npm run typecheck` e corrigir erros de tipos em `src/` e `tests/`
- [ ] T059 Executar `npm run test` e `npm run test:e2e` conforme `specs/001-caso-jogavel/quickstart.md`
  - Pendente: `pnpm test` passa; `test:e2e` depende de T004 e T022.

---

## Dependencies & Execution Order

### Phase Dependencies

1. Setup deve terminar antes da fundação.
2. Fundação deve terminar antes da história P1.
3. Testes de domínio e contrato devem ser escritos antes das implementações
   correspondentes.
4. O domínio deve existir antes das rotas e telas que o consomem.
5. Polish depende da conclusão do fluxo P1.

### Parallel Opportunities

1. T002 a T006 podem ser executadas em paralelo.
2. T011 e T012 podem ser executadas em paralelo após T001.
3. T016 a T022 podem ser executadas em paralelo antes da implementação.
4. T023, T024, T029, T040, T041 e T042 podem começar em paralelo após T015.
5. T035, T036 e T037 podem ser executadas em paralelo após os serviços de domínio.
6. T053 a T056 podem ser executadas em paralelo após o checkpoint P1.

## Implementation Strategy

### MVP First

1. Completar Setup e Foundational.
2. Implementar os testes e o domínio determinístico.
3. Implementar APIs de investigação, diálogo, salvamento e teoria.
4. Implementar as telas do fluxo P1.
5. Validar o fluxo completo com a Maritaca e Google.
6. Parar no checkpoint antes de qualquer geração procedural.

### Definition of Done

1. Todos os requisitos FR-001 a FR-015 possuem implementação ou teste correspondente.
2. O fluxo E2E passa em viewport de 390px.
3. A mesma teoria gera o mesmo resultado em execuções repetidas.
4. Nenhuma resposta expõe World State ou conhecimento proibido.
5. `npm run lint`, `npm run typecheck`, `npm run test` e `npm run test:e2e` passam.
