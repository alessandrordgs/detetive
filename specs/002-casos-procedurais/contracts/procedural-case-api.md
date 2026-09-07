# Procedural Case API Contract

## `POST /api/cases/generate`

Inicia a geração sob demanda de um caso procedural.

Request:

```json
{}
```

Response `201`:

```json
{
  "investigationId": "inv_123",
  "case": {
    "id": "case_456",
    "title": "...",
    "briefing": "...",
    "sceneTemplate": "library"
  }
}
```

O response não pode conter culpado, solução, segredos, World State completo, relatórios de
validação nem conteúdo rejeitado.

Response `503` após três tentativas inválidas:

```json
{
  "error": {
    "code": "CASE_GENERATION_FAILED",
    "message": "Não foi possível preparar um caso agora. Tente novamente."
  }
}
```

## Internal Gateway Contract

```text
generateWorldState(allowedTemplates, templateContracts)
  -> ProceduralWorldState
```

O retorno da IA deve ser JSON estruturado. O backend valida cada campo contra o contrato
de template antes de persistir qualquer caso.

## Validation Contract

```text
validateConsistency(worldState, templateContract)
  -> ValidationReport

validateSolvability(worldState)
  -> ValidationReport
```

Casos com qualquer erro retornado por esses validadores não podem ser publicados.
