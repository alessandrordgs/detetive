# Implementation Plan: Primeiro Caso Jogável

**Branch**: `001-caso-jogavel` | **Date**: 2026-09-03 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/001-caso-jogavel/spec.md`

## Summary

Implementar uma fatia vertical do Detetive que permite iniciar um caso fixo, investigar
a cena, consultar suspeitos, fazer perguntas controladas, organizar o caderno, apresentar
uma teoria e receber um resultado determinístico. A aplicação será um projeto Next.js
único, com domínio separado da interface, persistência PostgreSQL e autenticação Google.

## Technical Context

**Language/Version**: TypeScript 5.x com Node.js 22 LTS

**Primary Dependencies**: Next.js App Router, React, Tailwind CSS, Drizzle ORM,
Better Auth, Zod, Vitest e Playwright

**Storage**: PostgreSQL para usuários, sessões, casos, investigações, evidências,
interrogatórios, anotações e teorias

**Testing**: Vitest para domínio e contratos; Playwright para o fluxo completo no
navegador; typecheck e ESLint como gates obrigatórios

**Target Platform**: Navegadores modernos em smartphone, tablet e desktop

**Project Type**: Web app responsivo full stack

**Performance Goals**: Primeira tela utilizável em até 2 segundos em conexão móvel
razoável; ações locais sem espera perceptível; resposta de interrogatório com estado de
carregamento e timeout controlado

**Constraints**: World State imutável após o início; IA sem poder de alterar fatos,
acessar conhecimento proibido ou decidir vitória; viewport de 390px sem rolagem horizontal;
credenciais fora do código

**Scale/Scope**: Um caso fixo, quatro suspeitos, cinco a oito evidências, uma jogadora
por investigação, aproximadamente 20 minutos por sessão e sem geração procedural. As
estatísticas básicas ficam para uma feature posterior do MVP geral.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Check |
|-----------|-------|
| Verdade determinística do caso | PASS. O World State será persistido como snapshot imutável e a avaliação ficará no domínio. |
| Investigação centrada no jogador | PASS. A entrega é uma fatia vertical completa e o caso terá cadeia lógica solucionável. |
| IA limitada por contexto e validada | PASS. O gateway receberá somente contexto permitido e sua saída será validada. |
| Clareza mobile first e identidade visual | PASS. O plano inclui responsividade, acessibilidade e tokens do design system. |
| Entrega incremental e verificável | PASS. A história possui critérios independentes e validação automatizada. |

## Project Structure

### Documentation (this feature)

```text
specs/001-caso-jogavel/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── investigation-api.md
│   └── dialogue-api.md
└── tasks.md
```

### Source Code (repository root)

```text
src/
├── app/
│   ├── (public)/
│   ├── (game)/cases/[investigationId]/
│   └── api/
├── components/{game,layout,ui}/
├── db/{client.ts,schema.ts}
├── domain/{case,dialogue,investigation,notebook,theory}/
├── lib/{auth.ts,auth-client.ts,env.ts,validation.ts}
└── server/{ai,cases,investigations}/

tests/{contract,integration,unit}/
```

**Structure Decision**: Projeto único full stack com `src/app` para rotas e telas,
`src/domain` para regras puras e `src/server` para persistência e integrações. A verdade
do caso não será mantida em componentes React nem no gateway de IA.

## Phase 0: Research Decisions

As decisões estão registradas em [research.md](./research.md).

## Phase 1: Design

O modelo está em [data-model.md](./data-model.md), os contratos em `contracts/` e os
cenários executáveis em [quickstart.md](./quickstart.md).

## Constitution Check Post-Design

| Principle | Result |
|-----------|--------|
| Verdade determinística do caso | PASS. `CaseWorldState` é separado de `Investigation`. |
| Investigação centrada no jogador | PASS. O contrato expõe apenas ações do fluxo. |
| IA limitada por contexto e validada | PASS. `DialogueContext` é montado no servidor e validado. |
| Clareza mobile first e identidade visual | PASS. Quickstart inclui viewport de 390px, teclado e foco. |
| Entrega incremental e verificável | PASS. Domínio, contratos e E2E cobrem a história P1. |

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| Persistência e autenticação na primeira fatia | Salvar exige identidade durável. | Apenas localStorage não atende à decisão de salvar com conta. |
| Gateway de IA separado | Interrogatório precisa ser controlado e substituível. | Chamada direta espalharia regras e segredos. |
