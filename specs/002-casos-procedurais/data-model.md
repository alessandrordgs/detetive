# Data Model: Geração Procedural de Casos

## SceneTemplate

Contrato interno de cena.

| Campo | Regra |
|---|---|
| sceneTemplate | `library`, `hotel-room`, `office`, `lobby` ou `hallway` |
| hotspots | Identificadores semânticos permitidos |
| evidenceCategories | Categorias de evidência compatíveis |
| sceneLabel | Nome exibido no caso |

## ProceduralWorldState

Estrutura temporária retornada pela IA antes de ser aceita.

| Campo | Regra |
|---|---|
| sceneTemplate | Deve pertencer a `SceneTemplate` |
| victim | Identidade e local onde o corpo foi encontrado |
| suspects | Exatamente quatro suspeitos |
| culpritId | Deve referenciar um suspeito |
| motive, method, methodCategory, crimeLocation | Obrigatórios e sustentados pelo grafo de solução |
| timeline | Eventos com tipo, início, fim, local e participantes; exatamente um representa o crime |
| evidences | Cinco a oito itens associados a hotspots válidos |
| facts | Informações com conhecedores, fonte verificável e nível de revelação `open`, `guarded` ou `hidden` |
| secrets, lies, alibis | Segredos reveláveis, mentiras refutáveis e álibis dos suspeitos |
| theoryOptions | Resposta correta e alternativas selecionáveis, todas destraváveis por ids reais |
| solutionGraph | Um nó por candidato; a solução possui suporte e toda alternativa possui refutação |

## GenerationAttempt

Tentativa auditável de produzir um caso.

| Campo | Regra |
|---|---|
| id | Identificador único |
| requestId | Agrupa até três tentativas da mesma solicitação |
| attemptNumber | De 1 a 3 |
| status | `accepted`, `rejected` ou `failed` |
| sceneTemplate | Template proposto pela IA, quando disponível |
| rejectionReasons | Regras de validação, timeout ou resposta malformada |
| durationMs | Duração da chamada e validação |
| createdAt | Ordem de auditoria |

## ValidationReport

Resultado determinístico aplicado a uma tentativa.

| Campo | Regra |
|---|---|
| consistencyErrors | Lista de violações estruturais |
| solvabilityErrors | Elementos da teoria sem suporte lógico |
| accepted | Verdadeiro somente quando não há erros |

## State Transitions

```text
requested -> generating -> validating -> accepted -> ready
                              |              |
                              |              -> investigation created
                              -> rejected -> generating
                              -> failed after third attempt
```

Somente `ready` pode criar uma investigação. Caso, investigação e tentativa aceita são
persistidos na mesma transação. Estados rejeitados e falhos ficam disponíveis apenas para
auditoria.
