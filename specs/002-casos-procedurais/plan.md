# Implementation Plan: Geração Procedural de Casos

**Branch**: `002-casos-procedurais` | **Date**: 2026-09-03 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/002-casos-procedurais/spec.md`

## Summary

Gerar casos sob demanda usando Sabiá 4 Thinking, com até três tentativas. A IA escolhe
somente entre templates, hotspots e categorias permitidos pelo sistema e retorna um World
State estruturado. Validadores determinísticos rejeitam inconsistências e casos sem cadeia
de solução antes de persistir um caso disponível ou criar a investigação da jogadora.

## Technical Context

**Language/Version**: TypeScript 5.x com Node.js 22 LTS

**Primary Dependencies**: Next.js App Router, Drizzle ORM, PostgreSQL, Zod, Better Auth,
Maritaca Responses API e Vitest

**Storage**: PostgreSQL no schema `detetive`, estendendo casos e adicionando tentativas de
geração, relatórios de validação e grafo de solução

**Testing**: Vitest para validadores e contratos; validação real da Maritaca com chave
configurada; typecheck, ESLint e build como gates

**Target Platform**: Web app responsivo, com geração iniciada sob demanda pelo navegador

**Project Type**: Web app full stack

**Performance Goals**: Resposta inicial de preparação em até 2 segundos; caso aceito ou
falha final em até 3 minutos; até três tentativas com timeout individual de 60 segundos e
saída limitada a 8000 tokens (o orçamento inclui tokens de raciocínio do modelo Thinking)

**Constraints**: A IA não pode produzir SVG ou hotspots livres; pode escolher somente
templates e hotspots enumerados pelo sistema; todos os valores gerados devem pertencer a
contratos permitidos; casos rejeitados não podem ser investigados; World State aceito é
imutável

**Scale/Scope**: Cinco templates iniciais, quatro suspeitos, cinco a oito evidências e até
três tentativas por solicitação de caso

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Check |
|-----------|-------|
| Verdade determinística do caso | PASS. A geração termina antes da investigação e o World State aceito nunca é alterado. |
| Investigação centrada no jogador | PASS. A validação exige cadeia lógica disponível ao jogador. |
| IA limitada por contexto e validada | PASS. A IA usa JSON estruturado e seleciona apenas valores permitidos; validadores decidem aceitação. |
| Clareza mobile first e identidade visual | PASS. A geração usa os templates SVG existentes e feedback narrativo. |
| Entrega incremental e verificável | PASS. Gerador, validadores e publicação possuem contratos e testes independentes. |

## Project Structure

### Documentation (this feature)

```text
specs/002-casos-procedurais/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── procedural-case-api.md
└── tasks.md
```

### Source Code

```text
src/
├── app/api/cases/generate/route.ts
├── db/schema.ts
├── domain/
│   ├── case/
│   │   ├── scene-templates.ts
│   │   ├── procedural-world-state.ts
│   │   └── solution-graph.ts
│   └── validation/
│       ├── consistency-validator.ts
│       └── solvability-validator.ts
├── server/
│   ├── ai/procedural-case-gateway.ts
│   └── cases/procedural-case-service.ts
└── components/investigation/case-generation-status.tsx

tests/
├── unit/domain/
└── contract/
```

**Structure Decision**: O domínio controla contratos, templates e validadores. O gateway
de IA só transforma uma solicitação de geração em JSON estruturado. A publicação de um
caso é uma operação única e atômica depois das validações.

## Phase 0: Research Decisions

As decisões de modelos, templates, tentativas e auditoria estão registradas em
[research.md](./research.md).

## Phase 1: Design

O modelo de geração está em [data-model.md](./data-model.md), o contrato público em
[contracts/procedural-case-api.md](./contracts/procedural-case-api.md) e os cenários de
validação em [quickstart.md](./quickstart.md).

## Constitution Check Post-Design

| Principle | Result |
|-----------|--------|
| Verdade determinística do caso | PASS. `acceptedWorldState` só existe após a última validação e é persistido sem mutação. |
| Investigação centrada no jogador | PASS. Solucionabilidade exige suporte explícito para todos os elementos da teoria. |
| IA limitada por contexto e validada | PASS. O gateway retorna estrutura; template e hotspots passam por validação do domínio. |
| Clareza mobile first e identidade visual | PASS. Casos publicados usam somente templates SVG próprios. |
| Entrega incremental e verificável | PASS. Cada etapa possui resultado auditável e teste de rejeição. |

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| Até três chamadas ao modelo | Casos inválidos precisam de regeneração limitada. | Uma tentativa reduziria a taxa de casos aceitos e cinco aumentaria custo e espera. |
| Relatório de tentativas rejeitadas | Necessário para auditar custo e regras que falham. | Descartar tudo impediria diagnosticar qualidade da geração. |
