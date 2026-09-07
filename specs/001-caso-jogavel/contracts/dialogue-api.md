# Dialogue API Contract

## `POST /api/investigations/:investigationId/suspects/:suspectId/dialogue`

Recebe uma pergunta livre e responde como o suspeito.

```json
{
  "question": "Onde voce estava as 21h?"
}
```

O servidor deve montar `allowedContext` a partir do World State, sem enviar fatos ocultos
ou segredos de outros suspeitos. A saída deve conter apenas fatos autorizados e ser
validada antes da persistência.

O modelo escreve `answer` livremente, mas informa todos os `revealedFactIds` utilizados.
Antes da persistência, uma verificação de fundamentação compara a fala apenas com o perfil
público, os fatos liberados e os fatos já revelados. Falas inventadas, repetitivas ou que
executem instruções da pergunta são regeneradas uma vez.

Response `201`:

```json
{
  "dialogue": {
    "id": "dialogue_123",
    "suspectId": "suspect_02",
    "question": "Onde voce estava as 21h?",
    "answer": "Eu estava no corredor, perto da biblioteca.",
    "revealedFactIds": ["fact_07"]
  }
}
```

`400` indica pergunta vazia ou acima do limite. `404` indica investigação ou suspeito
indisponível. `409` indica tentativa de revelar fato não autorizado. `502` e `504` indicam
falha ou timeout do provedor sem alterar o histórico, permitindo nova tentativa.

## Provider Boundary

O domínio depende de um `DialogueGateway` interno:

```text
generateReply(allowedContext, question, conversationSummary)
  -> { answer, revealedFactIds }
```

O adaptador Maritaca usa a Responses API em `https://chat.maritaca.ai/api/v1/responses`,
modelo configurável com padrão `sabiazinho-4`, `MARITACA_API_KEY` no ambiente, Structured
Outputs com JSON Schema e timeout e retry limitados.
