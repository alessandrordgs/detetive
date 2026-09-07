# Investigation API Contract

Base path: `/api`

## `POST /investigations`

Cria uma investigação do caso fixo sem autenticação.

```json
{
  "investigationId": "inv_123",
  "case": {
    "id": "case_001",
    "title": "O Relogio da Biblioteca",
    "briefing": "...",
    "suspects": [],
    "scene": { "asset": "scene-library", "hotspots": [] }
  },
  "status": "active",
  "isGuest": true
}
```

Não pode conter World State, culpado, fatos ocultos ou evidências não descobertas.

## `GET /investigations/:investigationId`

Retorna o estado visível da investigação. Investigações salvas exigem a sessão da
proprietária.

```json
{
  "investigationId": "inv_123",
  "status": "active",
  "discoveredEvidence": [],
  "suspects": [],
  "notebook": { "entries": [] },
  "availableTheoryOptions": {}
}
```

## `POST /investigations/:investigationId/evidence/:evidenceId/discover`

Descobre uma evidência liberada. A operação é idempotente e retorna a evidência e a
entrada correspondente no caderno.

## `PUT /investigations/:investigationId/notebook`

Cria ou atualiza uma nota, entrada de timeline ou contradição com entidades relacionadas.

## `POST /investigations/:investigationId/save`

Vincula uma investigação convidada à sessão Google autenticada. Sem sessão, retorna `401`
com indicação de que a autenticação Google é necessária.

## `POST /investigations/:investigationId/theory`

Valida a teoria contra o World State do servidor e retorna `score`, `correctFields`,
`decisiveEvidenceIds`, `reconstruction` e `classification`. Repetições para o mesmo
estado devem produzir o mesmo resultado.

## Erros

```json
{
  "error": {
    "code": "INVESTIGATION_NOT_FOUND",
    "message": "A investigação não foi encontrada.",
    "requestId": "req_123"
  }
}
```

Os códigos são estáveis e não expõem segredos, prompts, stack traces ou World State.
