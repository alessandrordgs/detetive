# Tasks: Geração Procedural de Casos

**Input**: Documentos em `specs/002-casos-procedurais/`

**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/`

**Tests**: Incluídos porque a aceitação de caso depende de regras determinísticas de
consistência e solucionabilidade.

## Phase 1: Setup

**Purpose**: Preparar tipos, configuração e persistência para geração procedural.

- [X] T001 Atualizar scripts de geração e migração em `package.json` e `drizzle.config.ts`
- [X] T002 [P] Criar schema Zod de World State procedural em `src/lib/procedural-case-validation.ts`
- [X] T003 [P] Criar enums e tipos de templates, tentativas e relatórios em `src/domain/shared/types.ts`
- [X] T004 Criar migration para tentativas e relatórios de geração em `src/db/schema.ts` e `drizzle/`
- [X] T005 Criar contrato de templates SVG permitidos em `src/domain/case/scene-templates.ts`

---

## Phase 2: Foundational

**Purpose**: Implementar contratos e validadores bloqueantes antes de gerar casos.

- [X] T006 Criar repositório de tentativas, relatórios e casos aceitos em `src/server/cases/procedural-case-repository.ts`
- [X] T007 [P] Criar validador de template, hotspot e categoria de evidência em `src/domain/validation/template-validator.ts`
- [X] T008 [P] Criar validador de consistência de timeline, oportunidade e conhecimento em `src/domain/validation/consistency-validator.ts`
- [X] T009 [P] Criar validador de grafo de solução em `src/domain/validation/solvability-validator.ts`
- [X] T010 Criar agregador de relatórios de validação em `src/domain/validation/validation-report.ts`
- [X] T011 Criar gateway Sabiá 4 Thinking com Structured Outputs, timeout e limite de tokens em `src/server/ai/procedural-case-gateway.ts`
- [X] T012 Criar serviço de geração com até três tentativas, auditoria de timeout e resposta malformada, e publicação atômica em `src/server/cases/procedural-case-service.ts`
- [X] T013 Criar rota de geração sob demanda em `src/app/api/cases/generate/route.ts`

**Checkpoint**: Um World State aceito só pode existir após passar todos os validadores.

---

## Phase 3: User Story 1 - Iniciar um caso procedural válido (Priority: P1)

**Goal**: Permitir que a jogadora solicite um caso novo e receba apenas um caso validado e
compatível com a cena.

**Independent Test**: Solicitar um caso novo e confirmar que a resposta contém apenas
dados públicos, cria uma investigação e usa template e hotspots permitidos.

### Tests for User Story 1

- [X] T014 [P] [US1] Criar testes unitários de contratos de template em `tests/unit/domain/scene-templates.test.ts`
- [X] T015 [P] [US1] Criar testes unitários de compatibilidade hotspot e evidência em `tests/unit/domain/template-validator.test.ts`
- [X] T016 [P] [US1] Criar testes unitários de rejeição de timeline e oportunidade em `tests/unit/domain/consistency-validator.test.ts`
- [X] T017 [P] [US1] Criar testes de contrato da rota de geração em `tests/contract/procedural-case-api.test.ts`

### Implementation for User Story 1

- [X] T018 [US1] Implementar escolha de template permitido pela IA no contrato de geração em `src/server/ai/procedural-case-gateway.ts`
- [X] T019 [US1] Implementar validação e rejeição de valores fora do contrato em `src/server/cases/procedural-case-service.ts`
- [X] T020 [US1] Persistir caso aceito como World State imutável em `src/server/cases/procedural-case-repository.ts`
- [X] T021 [US1] Criar investigação somente após publicação do caso em `src/server/cases/procedural-case-service.ts`
- [X] T022 [US1] Integrar a ação Novo Caso à rota procedural em `src/components/investigation/new-case-button.tsx`
- [X] T023 [US1] Exibir preparação, falha após terceira tentativa e CTA explícito de nova solicitação em `src/components/investigation/case-generation-status.tsx` e `src/components/investigation/new-case-button.tsx`

**Checkpoint**: A jogadora inicia um caso procedural sem receber solução, World State ou
conteúdo rejeitado.

---

## Phase 4: User Story 2 - Resolver sem adivinhação (Priority: P2)

**Goal**: Publicar apenas casos com cadeia lógica verificável para culpado, motivo, método
e local do crime.

**Independent Test**: Enviar Worlds States válidos e inválidos aos validadores e confirmar
que casos sem suporte lógico ou com solução ambígua não chegam ao banco como `ready`.

### Tests for User Story 2

- [X] T024 [P] [US2] Criar testes de cadeias lógicas completas em `tests/unit/domain/solvability-validator.test.ts`
- [X] T025 [P] [US2] Criar testes de rejeição de solução ambígua em `tests/unit/domain/solvability-validator.test.ts`
- [X] T026 [P] [US2] Criar testes de auditoria de tentativa rejeitada em `tests/contract/generation-attempt-audit.test.ts`

### Implementation for User Story 2

- [X] T027 [US2] Implementar cálculo de suporte para culpado, motivo, método e local em `src/domain/validation/solvability-validator.ts`
- [X] T028 [US2] Rejeitar casos sem cadeia de solução suficiente em `src/domain/validation/solvability-validator.ts`
- [X] T029 [US2] Rejeitar soluções concorrentes em `src/domain/validation/solvability-validator.ts`
- [X] T030 [US2] Persistir relatórios de rejeição sem publicar o caso em `src/server/cases/procedural-case-repository.ts`
- [X] T031 [US2] Encerrar a solicitação com `CASE_GENERATION_FAILED` após terceira falha em `src/server/cases/procedural-case-service.ts`

**Checkpoint**: Todo caso publicado possui solução única sustentada por informações que a
jogadora pode descobrir.

---

## Phase 5: Polish & Cross-Cutting Concerns

- [X] T032 [P] Adicionar logs estruturados de duração, tentativa e motivo de rejeição em `src/server/observability/generation-logger.ts`
- [X] T033 [P] Atualizar documentação de variáveis e operação em `.env.example` e `README.md`
- [X] T034 Executar geração real com Sabiá 4 Thinking e registrar resultado em `specs/002-casos-procedurais/quickstart.md`
- [ ] T035 Executar nova amostra de 20 gerações com os validadores endurecidos e relatar aceites e rejeições em `specs/002-casos-procedurais/quickstart.md`
  - Pendente: a geração passou a aceitar OpenRouter (2026-12-04). Rodar `pnpm bakeoff --models deepseek/deepseek-v4.1-flash,openai/gpt-6-luna --runs 20` e registrar o resultado aqui e em `quickstart.md`.
- [X] T036 Executar `npm run lint`, `npm run typecheck`, `npm run test` e `npm run build` conforme `specs/002-casos-procedurais/quickstart.md`

---

## Dependencies & Execution Order

1. T001 a T005 antes de T006 a T013.
2. T007 a T010 devem estar concluídas antes de T012.
3. T014 a T017 devem ser escritas antes de T018 a T023.
4. T024 a T026 devem ser escritas antes de T027 a T031.
5. T034 depende de T012, T013, T018 a T023 e T027 a T031.
6. T035 e T036 encerram a feature.

## Parallel Opportunities

1. T002, T003 e T005 podem ser feitas em paralelo.
2. T007, T008 e T009 podem ser feitas em paralelo após T003.
3. T014 a T017 podem ser feitas em paralelo.
4. T024 a T026 podem ser feitas em paralelo.
5. T032 e T033 podem ser feitas em paralelo após a publicação de casos funcionar.

## Implementation Strategy

1. Construir contratos de template e validadores antes do gateway.
2. Gerar uma tentativa estruturada e rejeitá-la quando qualquer regra falhar.
3. Publicar um único caso aceito e criar a investigação apenas depois disso.
4. Adicionar até três tentativas e auditoria.
5. Validar com Sabiá 4 Thinking real e amostra de 20 casos.
