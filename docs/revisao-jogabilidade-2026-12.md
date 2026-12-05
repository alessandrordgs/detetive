# Revisão de jogabilidade

**Data**: 2026-12-04

**Escopo**: o laço de jogo dos casos gerados (gameplay v2), que é o único caminho pela
interface. O caso fixo "O Hotel da Névoa" (v1) só é criado por `POST /api/investigations` e
pelos testes. Ele foi avaliado à parte, no fim.

**Método**: leitura de `src/domain/{theory,dialogue,validation}`, do gateway de geração e
dos componentes de investigação, mais o fluxo jogado no navegador até a teoria. Não houve
chamadas pagas à Maritaca, então naturalidade dos diálogos e qualidade dos casos gerados
não foram avaliadas aqui.

## O que funciona

1. A verdade fixa é respeitada de ponta a ponta: o diálogo só recebe fatos autorizados,
   fatos protegidos na v2 só aparecem diante de prova ou confronto, e a pressão não destrava
   nada.
2. O confronto é comprovado pelo servidor, não pelo texto da IA.
3. A pontuação é determinística e não premia anexar tudo.
4. A geração exige ao menos duas opções por campo e que toda opção errada seja refutada no
   grafo. Isso dá à teoria uma dedução real, não um formulário.

## Achados, por impacto

### P1. A pontuação de sustentação é tudo ou nada e invisível

`evaluateGroundedTheory` só dá os 15 pontos do campo quando **todas** as `supportIds` estão
anexadas **e** nenhuma fonte é irrelevante. Uma única fala a mais zera o bônus do campo,
mesmo com toda a prova certa.

A jogadora não tem como saber quais falas "contam": uma fala só é relevante se o modelo
registrou nela um `revealedFactId` daquele nó, e isso não aparece na tela.

Efeito: na prática a nota fica presa em 40 (quatro acertos sem sustentação), e "Detetive
extraordinária" depende de sorte na hora de marcar as caixas.

Sugestão:
1. Crédito proporcional: `15 × fontes relevantes / supportIds`, descontando por fonte
   refutadora, não por fonte irrelevante.
2. Marcar na interface as falas que trouxeram fato novo (o servidor já sabe:
   `revealedFactIds.length > 0`) e só oferecer essas como fonte.

### P2. O formulário de fontes não escala

Para cada um dos quatro campos, a teoria lista **todas** as evidências e **todas** as falas
como checkbox. Com 6 evidências e 20 perguntas, são 104 caixas, cada fala repetida quatro
vezes com o texto inteiro. É obrigatório marcar fontes nos quatro campos para enviar.

Sugestão: escolher as fontes no caderno ("usar como prova de: culpado, motivo..."), ou
mostrar na teoria só as falas com fato revelado, recolhidas por suspeito.

### P3. A ordem das opções pode entregar a resposta

`getTheoryOptions` mantém a ordem em que o modelo escreveu as opções, e modelos tendem a
listar a resposta correta primeiro. Além disso, se a opção correta destrava antes das
concorrentes, ela fica sozinha no campo por um tempo. O validador não checa nenhum dos dois.

Sugestão: ordenar as opções de forma estável e independente da resposta (por exemplo,
alfabética) e só exibir o campo quando houver ao menos duas opções destravadas.

### P4. Perguntas não custam nada

Não há limite nem custo por pergunta, além do rate limit de 1000 por hora. Como fatos
`open` saem com qualquer pergunta, a estratégia ótima é perguntar tudo a todos. Isso enfraquece
a dedução e encarece a operação.

Sugestão: mostrar no resultado as perguntas usadas e pontuar eficiência, ou dar um
orçamento de perguntas por suspeito.

### P5. O fim do caso não puxa o próximo

1. O resultado não oferece "Abrir novo caso". O laço "só mais um caso" do PRD para ali.
2. `/cases` e `/stats` são textos fixos: casos encerrados e notas não aparecem em lugar
   nenhum depois.
3. O resultado diz se a sustentação foi insuficiente, mas não mostra quais fontes
   faltaram, então a jogadora não aprende para o próximo caso.

### P6. Fatos revelados não vão para o caderno

Descobrir uma evidência cria uma entrada automática no caderno. Um fato admitido em
interrogatório não cria. A informação que mais importa para a teoria fica enterrada no
histórico do diálogo daquele suspeito.

### P7. A reconstrução final tem gramática fixa

```ts
`${culprit?.name} matou ${world.victim.name} na ${world.crimeLocation} com ${world.method}, motivada por ${world.motive}.`
```

1. "motivada" é feminino fixo; se o culpado for Marcos ou Luiz, a frase sai errada.
2. "na" é fixo; locais como "escritório" ou "saguão" geram "na escritório".
3. Usa os valores crus do grafo, não os rótulos das opções.

Sugestão: pedir ao gerador uma `reconstruction` pronta e validada, ou montar a frase com os
rótulos e sem concordância de gênero ("Culpado: X. Motivo: Y. Local: Z.").

### P8. O culpado pesa o mesmo que o local

Na v2 cada campo vale 25. Acertar o culpado sem sustentação dá os mesmos 10 pontos que acertar
o local. No v1 o culpado valia 40. Vale decidir se isso é intencional.

## Caso fixo (v1)

Fora do caminho da interface, mas é o caso usado nos testes e no fluxo de convidada por API:

1. Motivo, método e local têm **uma opção cada**, e é a correta. Quando destravam, não há
   escolha. Só o culpado é uma decisão.
2. Não tem `lies`, então nenhum confronto pode ser comprovado nele.
3. Vítima encontrada e crime ocorrido no mesmo lugar (biblioteca), o que esvazia a
   distinção que o PRD pede.

Se ele continuar existindo, vale migrar para v2 com opções concorrentes, ou deixar claro que
é só fixture de teste.

## Ordem sugerida

1. P1 e P3: mudam a nota e a justiça do jogo, com pouco código no domínio.
2. P5.1 e P7: pequenos e muito visíveis.
3. P2 e P6: redesenho da relação caderno → teoria.
4. P4 e P8: decisões de design antes de código.

---

# Correções aplicadas

**Data**: 2026-12-04

| Achado | O que mudou |
|---|---|
| P1 | Sustentação proporcional: cada prova-chave anexada soma sua parte, cada fonte sem relação desconta uma parte, fonte refutadora zera. O resultado mostra pontos e provas-chave por campo. |
| P2 | A teoria oferece como fonte só as falas que trouxeram fato novo (`revealedFact` no payload), com trecho de até 110 caracteres. Rascunhos antigos descartam fontes que não são mais oferecidas. |
| P3 | Um campo abre assim que qualquer hipótese dele é sustentada, e então mostra todas as candidatas em ordem alfabética. Suspeitos também em ordem alfabética. A primeira versão ("só com duas hipóteses") foi descartada porque podia bloquear a resposta certa para sempre, como o teste de integridade mostrou. |
| P4 | O resultado mostra perguntas feitas, quantas trouxeram fato novo e pontos da cena examinados. Não virou pontuação: fica como dado para decidir depois. |
| P5 | O resultado oferece "Abrir próximo caso" e "Ver arquivo". `/cases` e `/stats` usam `GET /api/investigations?history=true`: todas as investigações da conta ou a do cookie de convidada, com nota média, melhor nota e acertos de culpado. |
| P6 | Fato novo ou contradição comprovada no interrogatório cria entrada automática no caderno, e a fala ganha a marca "Fato novo". |
| P7 | `buildReconstruction` monta a frase com os rótulos das opções, sem artigo nem concordância de gênero. Vale para v1 e v2. |
| P8 | Na v2 o culpado vale 40 (16 conclusão + 24 sustentação) e motivo, método e local valem 20 cada (8 + 12). A v1 mantém a pontuação antiga. |
| Caso fixo | Ganhou uma hipótese concorrente por campo (vingança profissional, veneno, saguão), reaproveitada pelo fixture v2. O seed se atualiza sozinho em bancos existentes. Continua sem `lies`. |

Verificação: typecheck, lint, 89 testes em 25 arquivos (novo `theory-options.test.ts` e casos novos no avaliador) e build. No navegador, o caso fixo jogado até o resultado, com Arquivo e Desempenho preenchidos. A marcação de fato novo, a lista de fontes da v2 e o detalhamento por campo dependem de um caso gerado com a Maritaca e não foram vistos rodando.
