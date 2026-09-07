# Entrega e revisão da jogabilidade

Data: 2026-09-07.

## Divisão solicitada

- GPT-5.6 Sol concluiu a implementação e executou os gates.
- GPT-6 Astra fez CR read-only e encontrou dois problemas.
- Sol corrigiu ambos; Astra revalidou as correções e não identificou regressões
  concretas nesses pontos.

## Funcionalidades entregues

1. Diálogo livre: confirmação de fatos sem substituição por evasivas, erro técnico
   separado de depoimento, logs sem conteúdo do caso, admissões recuperadas de todo
   o histórico. Evidências expansíveis com descrição, origem e ação de apresentar.
2. Pergunta livre com provas e confronto de fala anterior. Servidor valida descoberta,
   investigação e suspeito. Afirmações de mentiras são rastreadas e semanticamente
   verificadas; confrontos cruzam as fontes de refutação do caso e são persistidos.
3. Novos casos usam versão 2 com condições específicas de revelação, referências
   remapeadas e validação de alcançabilidade/ciclos. Pressão não libera fatos v2.
   Mentiras refutadas são enviadas como invalidadas, inclusive quando constam no álibi.
   Casos existentes mantêm progressão e pontuação legadas.
4. Teoria com fontes por campo, rascunho persistido, confirmação de encerramento,
   resultado persistido e avaliação determinística de acerto, sustentação, refutação
   e confronto relevante. Fontes irrelevantes não aumentam a pontuação. Explicação
   opcional é armazenada e não recebe nota da IA.

## Achados do CR corrigidos

- P1: cada selectedFact precisa ter sido afirmado na resposta, não apenas ser uma
  fonte disponível. Evita registrar uma admissão que a personagem não fez.
- P2: indicador confronted agora depende da relação entre as fontes refutadoras da
  mentira e o nó da conclusão, não de qualquer confronto anexado.

## Evidências e limites

- Sol reportou typecheck, lint, build e 82 testes em 24 arquivos aprovados.
- Testes de banco usam exclusivamente detetive_test, com registros de teste removidos
  por IDs após execução. Migrações 0008–0012 aplicadas em desenvolvimento e teste.
- Contratos cobrem anexos, acesso, rascunho, resultado, confrontos e admissões antigas.
- Não foram feitas chamadas pagas/reais de IA nem validação manual em navegador nesta
  etapa. Testes simulados comprovam o fluxo, não a precisão semântica do modelo real.
- Naturalidade dos diálogos e experiência visual ficam para o teste manual que o
  usuário escolheu realizar. Verificação por IA não é uma garantia absoluta contra
  interpretação incorreta ou invenção.

O documento gameplay-implementation.md registra o histórico incremental; este relatório
substitui suas listas antigas de pendências de implementação e seus números de testes.
