# Quickstart: Geração Procedural de Casos

## Pré-requisitos

1. PostgreSQL acessível pelo `DATABASE_URL`.
2. `MARITACA_API_KEY` configurada.
3. `MARITACA_MODEL` configurado como `sabia-4-thinking` para esta feature.

## Fluxo de validação

1. Solicitar `POST /api/cases/generate`.
2. Confirmar que uma tentativa aceita cria caso e investigação.
3. Confirmar que o response público não contém solução ou World State.
4. Forçar template inválido e confirmar rejeição auditada.
5. Forçar hotspot incompatível e confirmar rejeição auditada.
6. Forçar timeline impossível e confirmar rejeição auditada.
7. Forçar solução sem evidência e confirmar rejeição auditada.
8. Forçar três falhas de até 60 segundos e confirmar `503 CASE_GENERATION_FAILED`.
9. Forçar rate limit e confirmar `503 CASE_GENERATION_RATE_LIMIT` sem novas tentativas no mesmo request.
10. Gerar 20 casos e confirmar que todos os aceitos passam pelos validadores.

## Gates

```bash
npm run lint
npm run typecheck
npm run test
npm run build
```

## Amostra Real Anterior à Revisão dos Validadores

Executada em 2026-09-04 com Sabiá 4 Thinking, fallback Sabiá 4 e intervalo de 20 segundos
entre solicitações:

```text
Casos solicitados: 20
Casos aceitos: 17
Casos rejeitados: 3
Latência média: 36,4 segundos
```

Essa amostra usava o contrato anterior e não deve ser considerada evidência para os
validadores endurecidos.

## Validação Real Pós-Revisão

Executada em 2026-09-05 com Sabiá 4 Thinking e o contrato estruturado completo:

```text
Solicitação validada: 1
Tentativa 1: falha estrutural do provedor, auditada
Tentativa 2: aceita em 27,1 segundos
Resultado HTTP: 201
Caso e investigação: persistidos como ready/active
Descoberta de evidência por hotspot: HTTP 201
```

A amostra estatística de 20 gerações deve ser repetida antes de encerrar T035, porque o
contrato e os validadores foram alterados depois da amostra anterior.
