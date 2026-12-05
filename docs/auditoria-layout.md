# Auditoria de Layout

**Data**: 2026-09-03

**Escopo**: superfícies existentes em `src/app` e `src/components`

**Método**: leitura do código, cruzamento mecânico de classes CSS contra JSX e captura das
telas reais em 1440x900 e 390x844 com o servidor de desenvolvimento rodando.

## Leitura de design

Redesign em modo preservar. Existe um design system documentado em
`docs/design-system-detetive-procedural.md` com paleta, tipografia, regras de layout e
contratos de cena. A linguagem noir editorial está correta e não precisa ser trocada. O
problema não é a direção visual, é a execução: a implementação divergiu do próprio
documento e metade das superfícies é mock.

Dials atuais estimados: variância 5, movimento 1, densidade 4.

Dials alvo: variância 6, movimento 3, densidade 5. Um arquivo de investigação pede
densidade e hierarquia de dados, não respiro de galeria.

## A. Problemas estruturais

### A1. Existem dois aplicativos paralelos e a navegação aponta para o falso

`src/app/cases/active/page.tsx` e `src/app/cases/active/scene/page.tsx` são páginas
estáticas com dados escritos à mão: "3 pontos para examinar", "Nenhuma descoberta ainda",
"CASO 003 · INVESTIGAÇÃO ABERTA". Nenhuma delas chama a API.

O jogo real vive em `src/app/cases/[investigationId]/page.tsx`.

Quem aponta para o mock:

1. `src/app/page.tsx:18` nav "Pistas" para `/cases/active`
2. `src/app/page.tsx:19` nav "Caderno" para `/cases/active`
3. `src/app/cases/new/page.tsx:16` CTA "EXAMINAR O CASO" para `/cases/active`

O único caminho que abre uma investigação de verdade é o `NewCaseButton` da home, que faz
`POST /api/investigations` e navega para `/cases/{uuid}`. Consequência prática: quem entra
por `/login` e clica em "Investigar como convidada" cai em `/cases/new`, cujo CTA leva ao
mock e termina em `/`. O fluxo de convidada documentado na spec está quebrado de ponta a
ponta pela navegação.

### A2. A investigação é uma única página de rolagem infinita

`/cases/[investigationId]` empilha briefing, registro de suspeitos, cena, caderno,
interrogatório e teoria em um só `main`.

Altura medida: 3330px em 1440x900 e 3830px em 390x844.

A 390px isso é 4,5 telas de rolagem contínua, sem nenhuma navegação entre etapas. Para
sair da cena e apresentar a teoria a jogadora rola cerca de 2500px.

O design system exige bottom navigation com quatro ações durante o caso. O `tasks.md`
define rotas separadas em `(game)/cases/[investigationId]/{scene,suspects,notebook,theory}`.
O código não implementa nem uma coisa nem outra.

### A3. Cinco larguras máximas diferentes na mesma página

1. `investigation-briefing` 780px
2. `suspect-register` 780px
3. `scene-layout` largura total do container
4. `full-notebook` 920px
5. `interrogation-section` 1060px

A borda direita fica irregular em toda a rolagem e sobra cerca de 300px de vazio morto a
1440px. O design system diz que em desktop a aplicação usa toda a largura da viewport, que
não existe bottom navigation em desktop e que o espaço vazio precisa conter estrutura.
Nenhuma das três regras está atendida.

## B. CSS quebrado, com prova mecânica

### B1. Cinco classes usadas no JSX que não existem no CSS

Cruzamento de `className` contra `src/app/globals.css`:

1. `primary-action`, CTA principal de `/cases`, `/cases/new`, `/cases/active` e
   `/cases/active/scene`
2. `theory-options`, os fieldsets de seleção da teoria
3. `theory-locked`, os blocos de campo bloqueado
4. `theory-evidence`, o fieldset de evidências
5. `notebook-textarea`, o campo de registro do caderno

Efeitos visíveis nas capturas:

1. Em `/cases/new` o CTA "EXAMINAR O CASO" renderiza como texto corrido, sem botão. Só
   `.briefing-action` existe, e ela aplica `width` e `justify-content` em um elemento que
   não é flex.
2. A seção de teoria, que é o clímax do jogo, está sem estilo nenhum. Radios nativos do
   navegador e texto colado: "Qual foi o motivo?Encontre uma evidência ou depoimento sobre
   o motivo." O `<strong>` e a mensagem ficam sem separação porque `theory-locked` nunca
   virou um grid.

### B2. Vinte e oito KB de CSS em 36 linhas

`src/app/globals.css` tem 28131 bytes distribuídos em 36 linhas, com blocos de até 3032
caracteres em uma única linha. Não há organização por camada, por página nem por
componente. Manutenção e revisão de diff ficam inviáveis.

### B3. A paleta divergiu do design system em seis de oito tokens

| Token | Documento | Código | Situação |
|---|---|---|---|
| `night` | `#0B1020` | `#0b1020` | igual |
| `night-raised` | `#12192B` | `#182238` | divergente |
| `paper` | `#D7D0C5` | `#ede9e1` | divergente |
| `paper-muted` | `#929AAB` | `#bac3d0` | divergente |
| `line` | `#334055` | `#4c5d77` | divergente |
| `red` | `#A64E4E` | `#d26a6a` | divergente |
| `green` | `#6E8F7D` | `#91b9a1` | divergente |
| `ink` | `#141926` | `#141926` | igual |

O documento pede vermelho queimado e verde apagado. O código entrega salmão e menta. A
paleta implementada é mais clara e mais saturada que a especificada, o que enfraquece
justamente o contraste noir que dá identidade ao produto.

Existe ainda `#e28383` escrito à mão em `.top-status .status-red`, fora de qualquer token,
em uma classe que nenhum JSX usa.

### B4. O CSS é desktop first, não mobile first

Sete media queries no total, todas baseadas em `max-width`, nos pontos 620px e 1080px.

O PRD lista como referência 360, 390, 430, 768, 1024 e 1440. O plano declara mobile first.
A implementação parte do desktop e vai encolhendo, que é o oposto.

### B5. Dois `focus-visible` para 89 classes

FR-014 exige foco visível em toda interação crítica e o design system especifica foco em
`paper` ou `red`. Vários botões usam `border: 0; background: transparent`, o que deixa o
foco dependendo apenas do anel padrão do navegador sobre fundo escuro.

Zero regras de `prefers-reduced-motion`. O risco hoje é baixo porque existem apenas duas
transições e nenhuma animação, mas a regra de acessibilidade do design system não está
implementada.

## C. Conteúdo falso e assinaturas de código gerado

1. Home exibe "6 casos disponíveis", "Precisão: 78%", "1 investigação precisa da sua
   atenção" e um contador "05" ao lado da impressão digital. Nenhum desses números vem de
   dados.
2. "23:47 · CHUVA FRACA" no cabeçalho do mapa. Faixa de clima e horário decorativa.
3. "ARQUIVO 003 · NOVO CASO" e "CASO 003". Numeração de seção inventada.
4. Sete eyebrows na página de investigação para seis seções: CASO ATIVO, PESSOAS NO LOCAL,
   CENA DO CRIME, CADERNO, CADERNO DA DETETIVE, DEPOIMENTOS, CONCLUSÃO. Isso cria o ritmo
   templatizado que faz a tela parecer gerada.
5. Ícones decorativos de 26px flutuando no canto direito de cada cabeçalho de seção, sem
   função.
6. `✦` como selo em `/cases/new` e `‹ › →` como setas de texto convivendo com ícones
   lucide. Duas famílias de iconografia na mesma tela.
7. "Biblioteca do O Hotel da Névoa". Concatenação quebrada de título.
8. "Pistas" e "Caderno" na navegação com o mesmo destino.
9. O rótulo "HOTEL AURORA" do mapa da home é cortado na borda direita do SVG nos dois
   viewports.

## D. Componentes e estados

1. Três tratamentos diferentes de botão primário na mesma tela de investigação: preenchido
   em `paper` no caderno, preenchido em `paper` no interrogatório e cinza sem tratamento na
   teoria.
2. Dois tratamentos de radio: custom com `box-shadow` no caderno, nativo do navegador na
   teoria.
3. Labels dos hotspots ficam permanentemente visíveis sobre a cena. A 390px colidem entre
   si e "Janela entreaberta" é truncada.
4. Vazios grandes dentro de painéis: o histórico do diálogo reserva 220px mesmo vazio, a
   coluna de suspeitos sobra abaixo do quarto nome e o painel de evidências fica com um
   bloco morto de cerca de 200px.
5. O botão "Apresentar teoria" fica desabilitado sem comunicar qual campo falta.
6. "Examine cada detalhe" quebra em três linhas comprimidas a 390px por causa de
   `max-width: 120px`.
7. O botão do Google usa a letra "G" estilizada em azul, não a marca real.
8. O aside "ACESSO RESTRITO" em `/login` flutua no canto inferior direito sem alinhar com
   nada.

## E. O que já está bom e deve ser preservado

1. `/login` é a página mais resolvida do produto. Painel bem composto, hierarquia clara,
   botões com tratamento correto, SVG de impressão digital dentro do sistema.
2. A direção tipográfica serif para títulos e mono para dados funciona e está coerente com o
   documento.
3. A decisão de não usar imagens nem fontes remotas está respeitada.
4. A estrutura de sidebar mais painel textual mais painel cartográfico na home é a
   composição correta para desktop.

O ponto E1 é importante: a linguagem visual funciona quando é aplicada. O problema é
inconsistência entre superfícies, não falta de direção.

## Plano proposto, em ordem de retorno por risco

### Fase 1, correções sem decisão de escopo

1. Escrever as cinco classes CSS ausentes, com a teoria recebendo tratamento equivalente ao
   do caderno.
2. Alinhar os tokens ao documento do design system e remover a cor escrita à mão.
3. Apagar `/cases/active` e `/cases/active/scene` e reapontar a navegação e o CTA de
   `/cases/new` para o fluxo real de criação de investigação.
4. Remover os números falsos da home e substituir por estado real ou estado vazio honesto.
5. Reduzir para no máximo dois eyebrows por tela e remover os ícones decorativos de
   cabeçalho.
6. Unificar iconografia em lucide e eliminar setas de texto e o `✦`.
7. Corrigir "Biblioteca do O Hotel da Névoa" e o corte do rótulo do mapa.

### Fase 2, layout e grade

1. Definir uma única grade de página com largura máxima consistente e alinhamento de borda.
2. Reescrever o CSS em arquivos por camada, mobile first, com os breakpoints do PRD.
3. Aproveitar a largura do desktop com múltiplos painéis, conforme o design system.
4. Padronizar botão, campo, radio e checkbox em um conjunto único de componentes.
5. Implementar foco visível em todas as interações e o bloco de `prefers-reduced-motion`.

### Fase 3, estrutura do fluxo

Depende da decisão registrada abaixo.

## Decisão pendente

A investigação continua sendo uma página única de rolagem, ganhando apenas navegação
interna por âncora e sticky, ou passa a ser o fluxo em rotas separadas com bottom
navigation que a spec, o `tasks.md` e o design system já especificam?

A resposta muda se a Fase 3 é uma passada de CSS e composição ou uma reestruturação de
rotas com estado compartilhado entre telas.

---

# Execução das fases 1 e 2

**Data**: 2026-09-03

Decisões tomadas: a investigação passará a ser um fluxo em rotas separadas com bottom
navigation (fase 3, não executada nesta rodada) e as fases 1 e 2 foram executadas agora.

## Fase 1, correções sem decisão de escopo

1. As cinco classes CSS ausentes foram escritas. `primary-action` foi substituída pelo
   primitivo `btn btn--primary`; `theory-options`, `theory-locked`, `theory-evidence` e
   `notebook-textarea` viraram `choice-set`, `theory-locked`, `choice-set` e `field`.
   A verificação mecânica de `className` contra o CSS agora retorna zero classes órfãs.
2. Os tokens foram alinhados ao design system. `#e28383` escrito à mão foi removido.
   Dois tokens derivados foram adicionados por contraste medido, e não por gosto:
   `--red-text: #C06868` (4,52:1 em `night-raised`) porque o `red` do documento dá 3,44:1
   e reprova AA para os textos de 10 a 12px de contradição e erro; `--line-strong: #5B6D88`
   (3,32:1) porque `line` dá 1,81:1 e reprova os 3:1 exigidos em borda de controle.
   O `red` do documento continua sendo a cor de marca, borda, ponto e faixa de estado.
3. `/cases/active` e `/cases/active/scene` foram apagadas. A navegação da home passou a ter
   quatro destinos reais e distintos: Início, Arquivo, Desempenho e Perfil. O CTA de
   `/cases/new` agora cria a investigação de verdade via `NewCaseButton`, então o fluxo de
   convidada a partir de `/login` funciona de ponta a ponta.
4. Os números falsos saíram: "6 casos disponíveis", "Precisão: 78%", "1 investigação precisa
   da sua atenção", o contador "05" e a faixa "23:47 · CHUVA FRACA". A grade de arquivo da
   home foi removida por inteiro, porque o design system especifica a home como sidebar mais
   painel textual mais painel cartográfico, e ela não estava nessa especificação.
5. Os eyebrows da página de investigação caíram de sete para um, o do estado do caso. Os
   ícones decorativos de 26px nos cabeçalhos foram removidos.
6. Iconografia unificada em lucide. O `✦` virou o ícone de impressão digital e as setas de
   texto `‹ › →` viraram `ArrowLeft` e `ArrowRight`. O "G" azul estilizado do botão do Google
   foi trocado pela marca real em SVG inline.
7. `sceneTitle` deixou de ser concatenado. `Biblioteca do ${title}`, que produzia "Biblioteca
   do O Hotel da Névoa", virou um mapa de template para título em
   `src/server/investigations/investigation-repository.ts`. O rótulo do mapa da home recebeu
   `textAnchor` e não é mais cortado.
8. As categorias de evidência eram exibidas em inglês (`temporal`, `physical`,
   `documentary`) e agora passam por um mapa de rótulos em português.

## Fase 2, layout e grade

1. Grade única. A investigação usa um só `--gutter` e as cinco larguras máximas diferentes
   foram eliminadas. Não há mais borda direita irregular nem o vazio morto de 300px.
2. O CSS foi reescrito em camadas: `src/styles/{tokens,base,primitives,home,investigation,access}.css`,
   com `src/app/globals.css` reduzido a seis linhas de `@import`. As 36 linhas comprimidas
   deram lugar a 1709 linhas legíveis.
3. Mobile first de verdade. Todas as media queries são `min-width`, em 768px e 1024px, ambos
   da lista de referência do PRD. Não sobrou nenhuma `max-width`.
4. Primitivos únicos substituíram os tratamentos divergentes: `btn` com as variantes
   `primary`, `ghost` e `quiet` no lugar dos três botões primários diferentes; `choice` no
   lugar dos dois tratamentos de radio, com marca circular para radio e quadrada para
   checkbox; `control`, `field`, `section-box`, `tag` e `stack-list` para o resto.
   Os tons derivados usam `color-mix` a partir dos tokens, então não há mais `rgba` com
   cópias da paleta antiga espalhadas pelo arquivo.
5. Acessibilidade. Uma regra global de `:focus-visible` cobre as 89 classes que antes tinham
   duas, o bloco `prefers-reduced-motion` existe, os alvos usam `--control: 44px` e o estado
   de seleção nunca depende só de cor: a marca muda de forma e a faixa de tipo usa barra
   inferior além da cor.
6. A 390px não há rolagem horizontal, medido com `scrollWidth` igual a `innerWidth`.

## Ajustes de densidade pedidos durante a execução

1. Caderno e Interrogatório passaram a ficar lado a lado a partir de 768px, não só em 1024px.
2. O caderno ganhou leitura de caderno sem virar folha realista, o que o design system proíbe:
   régua de margem vertical em vermelho queimado, numeração de registro na margem, linhas de
   pauta entre entradas e texto em serifa com entrelinha alta.
3. Corte de moldura e de rótulo redundante para tirar a sensação de aperto: a régua inferior
   do cabeçalho de seção saiu; os contadores "0 registros", "0 perguntas feitas" e
   "4 depoimentos" saíram; o nome do suspeito deixou de aparecer duas vezes no interrogatório;
   o campo de texto virou o elemento principal do caderno, com o tipo de registro rebaixado a
   uma faixa compacta de três opções sem rótulo; os campos bloqueados da teoria deixaram de
   ser caixas tracejadas e viraram linhas de texto discretas, para não competirem com o único
   campo acionável no início da partida.

## Verificação executada

1. `npm run typecheck` sem erros.
2. `npx eslint .` sem erros.
3. Fluxo de teoria validado no navegador de ponta a ponta, com resultado determinístico
   renderizado: 93/100 com cinco seleções e 87/100 com quatro, com reconstrução e acertos.
4. Capturas reais em 390x844, 834x1112 e 1440x900 para home, investigação, novo caso e login.

## Defeito encontrado durante a verificação, fora do escopo desta rodada

Ao recarregar uma investigação já submetida, a tela volta a exibir o formulário de teoria em
branco. O resultado está persistido no servidor, mas `getInvestigationForViewer` não devolve a
teoria nem o resultado no payload, e `TheoryForm` guarda o resultado apenas em estado local.
Isso contraria FR-012, que exige retomar a investigação no último estado salvo. A correção é
de dados, não de layout, e precisa de uma decisão sobre o contrato da rota de investigação.

## Pendente para a fase 3

A rolagem de uma tela só continua sendo o maior problema estrutural: a investigação tem
cerca de 4000px em 390px, sem navegação entre etapas. A decisão registrada é dividir em
`/scene`, `/suspects`, `/notebook` e `/theory` com bottom navigation no mobile e painéis
múltiplos no desktop. O CSS desta rodada foi escrito em camadas e com primitivos justamente
para que essa divisão não exija reescrever estilo.

## Caderno como superfície de papel

Pedido durante a execução: o caderno precisava de cor própria para contrastar e comunicar
que é uma coisa diferente do interrogatório. Antes, os dois painéis usavam `night-raised`,
que fica a 1,08:1 de `night`, então nada os separava.

A solução usa o próprio design system: o token `ink` está documentado como "texto em
superfícies claras", ou seja, a paleta já prevê superfície clara. O caderno passou a ser
papel de fato, `paper` com texto `ink`, o que é coerente com a ficção (o caderno é o material
da própria detetive) e mantém a regra de não usar folha realista, porque a leitura vem de
margem, pauta e numeração, não de textura.

Os acentos precisaram escurecer para a superfície clara, com contraste medido sobre
`#D7D0C5`:

| Uso | Valor | Contraste sobre papel |
|---|---|---|
| Texto do registro | `ink` `#141926` | 11,46:1 |
| Texto auxiliar e numeração | `ink` 70% `#4F5056` | 5,25:1 |
| Rótulo de linha do tempo | `#3F5D4D` | 4,76:1 |
| Rótulo de contradição | `#8F3B3B` | 4,80:1 |
| Borda do campo de texto | `ink` 50% `#767576` | 3,00:1 |
| Pauta entre registros | `ink` 25% `#A6A29D` | decorativa |
| Régua de margem | `red` `#A64E4E` | 3,59:1 |

O verde e o vermelho do documento reprovam AA sobre papel nos rótulos de 10px, com 2,33:1 e
3,59:1, por isso as versões escuras. Os tokens ficam escopados em `.notebook-sheet`, então a
superfície clara não vaza para o resto da página. O botão do caderno ganhou a variante
`btn--ink`, porque `btn--primary` é papel sobre papel e ficaria invisível.

## Bottom navigation na investigação

O bottom nav existia apenas na home. Na investigação, que é onde a rolagem chega a cerca de
3700px em 390px, não existia nenhuma navegação entre etapas, o que contrariava a regra de
mobile do design system.

Implementado agora em `src/components/investigation/case-nav.tsx`, com quatro destinos que
correspondem a seções reais da página: Cena, Depoimentos, Caderno e Teoria. O PRD lista
"Cena / Suspeitos / Evidências / Teoria", mas Evidências não é uma superfície independente,
é um painel dentro da cena, e o Caderno é uma superfície principal que não estava naquela
lista. Os quatro itens seguem os títulos das seções que existem de fato.

Detalhes da implementação:

1. Os alvos são os `h2[id]` já existentes: `cena-do-crime`, `depoimentos`, `caderno` e
   `teoria`. Nenhum componente filho precisou mudar.
2. O estado ativo usa `IntersectionObserver` com `rootMargin: "-72px 0px -55% 0px"`, não
   listener de scroll.
3. `scroll-margin-top: calc(56px + var(--s4))` nos alvos, para o cabeçalho fixo não cobrir o
   título de destino. Verificado: ao saltar para Teoria, o título fica em 72px, livre dos 56px
   do cabeçalho.
4. `scroll-behavior: smooth` no `html`, já coberto pelo bloco `prefers-reduced-motion` que
   força `auto`.
5. As regras `.mobile-nav` e `.mobile-nav-item` saíram de `home.css` para `primitives.css`,
   então home e investigação compartilham um só componente de navegação.
6. Some a partir de 1024px, conforme a regra de que não existe bottom navigation em desktop.
   Verificado: `display: none` em 1440px, `display: grid` em 834px e 390px.
7. `padding-bottom` da página passou a reservar a altura do nav. Verificado no fim da rolagem:
   último elemento em 727px contra o nav em 783px, sem sobreposição.

Isso reduz o custo da fase 3: a divisão em rotas passa a ser a troca dos `href` de âncora
para caminhos, mantendo marcação, estilo e estado ativo.

---

# Fluidez do interrogatório

**Data**: 2026-09-03

Sintoma relatado: as respostas dos suspeitos vinham travadas, burocráticas e não fluíam.
Exemplos reais colhidos antes da mudança:

```text
Helena: "Conforme declarado, permaneci no saguão do hotel aguardando uma ligação
         telefônica. Não posso confirmar outros locais ou atividades no momento do crime."
Helena: "Não posso confirmar a existência de um relógio quebrado no local."
```

Antes de mexer no texto do prompt, foi confirmado por chamada real que o diálogo passa pela
Maritaca de fato: não existe resposta pronta no catálogo nem caminho de fallback, e duas
chamadas idênticas voltaram com redações diferentes em 2,2s e 1,4s.

## Causa principal, que não era o texto do prompt

`src/domain/dialogue/dialogue-service.ts` montava o histórico assim:

```ts
.where(eq(dialogues.investigationId, investigationId)).orderBy(asc(dialogues.createdAt)).limit(6)
```

Dois defeitos na mesma linha:

1. Sem filtro por `suspectId`, então o contexto de Helena incluía perguntas e respostas de
   Clara. Isso é vazamento entre suspeitos e contraria FR-007 e o §18 do PRD, que proíbe o
   NPC de saber segredos de terceiros.
2. `asc` com `limit(6)` entrega os seis turnos mais antigos da investigação, nunca os
   recentes. Passados seis turnos, o modelo deixava de ver a conversa atual e não conseguia
   construir sobre ela.

Corrigido para filtrar por suspeito, ordenar por `desc` e reverter para ordem cronológica.

## Causa secundária, no texto do prompt

1. A instrução dizia "Se a pergunta não puder ser respondida pelos fatos, diga que não pode
   confirmar isso", o que ensinava literalmente a frase clínica que aparecia na tela.
2. "usando exclusivamente os fatos autorizados" fazia o modelo recitar o `statement` quase
   palavra por palavra.
3. Nada indicava que era fala em voz alta, com uma detetive na frente, então o modelo
   escrevia como quem redige depoimento.

O novo prompt separa conteúdo de forma: a lista de fatos é o limite de informação, mas a
redação é livre e deve ser falada. A recusa passou a ser reação humana, e as expressões
"conforme declarado", "não posso confirmar" e "não tenho autorização" ficaram proibidas
explicitamente. `temperature` em 0.85 e limite de três frases.

## Postura por culpa, além do nível de pressão

`describePressure` agora recebe dois eixos, turnos e culpa. A culpa vem de
`worldState.culpritId` por join em `cases`, ou seja, da fonte única de verdade, sem duplicar
o dado num campo do catálogo. A palavra "culpado" nunca chega ao modelo: o servidor converte
o booleano em uma frase de postura.

Culpado sob pressão encurta respostas, tenta encerrar a conversa e desconversa sobre horário
e lugar. Inocente sob pressão perde a paciência e se ofende por ter a palavra posta em
dúvida. As seis frases foram escritas sem palavras com gênero, porque a versão anterior
usava "colaborativa", "tenso" e "incomodado" para um elenco que tem Clara, Marcos, Helena e
Luiz.

## Proteção do schema

`revealedFactIds` era `{ type: "array", items: { type: "string" } }`, string livre, então o
modelo podia inventar um id e a validação derrubava a resposta depois com 409
`DIALOGUE_FORBIDDEN_FACT`, que era o erro visto na tela. Agora `items` tem `enum` com os ids
daquele suspeito e o objeto usa `additionalProperties: false`, então essa classe de falha
deixa de ser produzível na origem. A validação em `dialogue-validator.ts` continua no lugar
como defesa em profundidade, já que o enum é garantido pelo provedor e não por nós.

## Validação end to end com LLM real

Quatro turnos de pressão crescente na mesma pergunta base, comparando culpada e inocente:

```text
Clara, culpada
 1  Tava no meu quarto, sozinha. Não vi nada, juro.
 2  Não, ninguém precisa confirmar. Eu mesma digo. Fica tranquila, eu tava aqui.
 3  Não, não tô mentindo. Já disse, tava no quarto. Se quiser acreditar, tudo bem.
 4  Já falei: tava no meu quarto. Ouvir, só o barulho lá da biblioteca, não sei o que era.
    Não vou falar mais nada sobre isso.        [entregou fact_clara_clock sob pressão]

Helena, inocente
 1  Estava no saguão do hotel, esperando uma ligação. Pelo que sei, Ricardo veio aqui
    também por causa do testamento.
 4  Chega. Estou repetindo a mesma coisa há horas. Quer achar a verdade? Procure quem
    estava com ele, não comigo.
```

A diferença de postura aparece, a mecânica de pressão entrega informação nova no turno 4, e
nenhuma chamada retornou 409. `revealedFactIds` voltou válido em todas.

Ressalva honesta: a 0.85 de temperatura aparecem escorregões de português no output do
modelo, como "Ouvir, só o barulho" em vez de "Ouvi". Se incomodar, o caminho é baixar a
temperatura ou pedir revisão de concordância na instrução, com custo de naturalidade.

## Continua pendente

Não existe retry no gateway. `interrogateSuspect` chama a Maritaca uma única vez, então uma
falha de transporte ou um JSON malformado encerra o turno, apesar de `research.md` registrar
"timeout e retry limitados".

## Rolagem automática do interrogatório

Com a rolagem interna, o histórico deixou de acompanhar a mensagem nova: a resposta chegava
fora da área visível.

Corrigido em `src/components/investigation/interrogation-panel.tsx` com um `ref` no container
e um `useEffect` que leva o scroll ao fim quando muda a contagem de turnos daquele suspeito
ou quando troca o suspeito selecionado. A suavidade fica em `scroll-behavior: smooth` no CSS
de `.dialogue-history`, e não em `behavior` no JavaScript, porque o bloco
`prefers-reduced-motion` de `base.css` já sobrescreve `scroll-behavior` com `auto` para todos
os elementos. Assim a preferência de movimento reduzido é respeitada sem lógica extra.

Verificado na montagem com histórico existente: `scrollTop` 427 igual ao máximo de 427, ou
seja, no fim. A medição imediata anterior dava 414 porque pegava a animação em curso. O
comportamento com mensagem nova foi confirmado no navegador pelo usuário.

---

# Unificação do modelo de conhecimento do caso

**Data**: 2026-09-03

Sintoma relatado: o livro de hóspedes e a câmera do corredor existem como evidência, mas o
gerente do hotel se recusava a mostrar os dois.

## Diagnóstico

Não era o prompt. `dialogue-catalog.ts` dava ao Luiz apenas dois fatos, estar na recepção e
ter visto Clara no corredor. O prompt diz que a lista de fatos é tudo o que ele sabe, então
ele negava corretamente registros que são do trabalho dele. A trava funcionava, o conteúdo
estava errado.

A causa era estrutural: três espaços de identificadores que nunca se encontravam.

1. `worldState.timeline[].id`, com ids como `timeline_2210`.
2. `worldState.suspects[].knowledge.factIds`, que referenciava ids de timeline e era dado
   morto: só escrito pelo seed e gravado no banco, nunca lido para montar contexto.
3. `dialogueCatalog[].facts[].id`, um espaço próprio em outro arquivo, que era o único
   realmente usado no diálogo e o único consultado por `getTheoryOptions`.

O `data-model.md:34` especifica `relatedCharacterIds` na Evidence, mas o tipo implementado
nunca teve esse campo, então as duas fontes autoradas derivaram sem nada acusar.

## Decisão, considerando a geração procedural

Com casos gerados, o vínculo não pode depender de disciplina de quem escreve o conteúdo.
Passou a ser invariante validado, com fonte única.

1. Os fatos viraram coleção de primeira classe no World State, com `knownBy` apontando para
   suspeitos e `evidenceId` opcional ligando o fato à evidência que ele menciona. Um só
   espaço de ids.
2. `tone` mudou para o suspeito do World State e `dialogue-catalog.ts` foi apagado.
   `buildDialogueContext(worldState, suspectId)` agora deriva o perfil filtrando
   `facts` por `knownBy`, em vez de ler um catálogo paralelo.
3. `suspects[].knowledge` saiu do World State. O seed continua preenchendo a coluna
   `knowledge` da tabela, agora derivada dos fatos, porque a coluna é `notNull`. Vale
   registrar que a tabela `suspects` é apenas escrita, nunca lida.
4. As evidências ganharam `description`. O seed gravava `description: evidence.name`, então
   a câmera aparecia como "Registro da câmera / Registro da câmera" e não dizia nada. Sem
   isso a cadeia lógica do §28 não era legível pela jogadora, o que compromete SC-006.
5. Os destravamentos da teoria saíram do código para o World State em `theoryOptions`, na
   forma de alternativas em disjunção de conjunções: cada opção lista alternativas, e cada
   alternativa é um conjunto que precisa estar completo. Isso preserva o comportamento
   anterior, inclusive o E lógico do local do crime, e deixa `theory-options.ts` sem nenhum
   id de caso escrito no domínio. Um gerador pode emitir essa estrutura.

## Validador

Novo `src/domain/case/case-validator.ts`, chamado pelo seed antes de qualquer escrita, com
sete invariantes: template de cena suportado, culpado entre os suspeitos, hotspot apontando
para evidência existente, fato com pelo menos um portador válido, fato referenciando
evidência existente, evidência encontrável em algum hotspot, evidência com pelo menos um
personagem capaz de mencioná-la, e campo de teoria que oferece a resposta correta com
destravamento por ids que existem.

O sétimo é exatamente o bug relatado. `tests/unit/domain/case-validator.test.ts` tem sete
casos, um deles removendo `fact_luiz_log` para provar que o validador acusa a evidência
órfã. Total de testes do projeto foi de 5 para 13.

## Conteúdo corrigido

Luiz passou de dois para cinco fatos, incluindo o livro de entradas, a câmera e a estatueta
fora do lugar. Clara ganhou `fact_clara_saw_marcos`, a afirmação de ter visto Marcos às
22:10, que é a peça da cadeia do §28 que não existia em lugar nenhum: a câmera mostra Marcos
saindo às 21:40, então a fala dela é a contradição.

## Validação end to end

Reseed confirmado no banco: 13 fatos, `theoryOptions` presente, suspeito com `tone` e sem
`knowledge`, câmera com descrição.

Com LLM real:

```text
Luiz, livro de hóspedes
  "O livro tá aqui comigo, sim. Posso mostrar pra senhora agora mesmo."   [fact_luiz_log]
Luiz, câmera
  "Sim, tem gravação. As câmeras do corredor filmaram a noite inteira."   [fact_luiz_camera]
Luiz, estatueta
  "Quando fui lá hoje cedo, a estatueta não tava mais no lugar dela."     [fact_luiz_statue]
Helena, câmera
  "Não sei se há câmera no corredor. Só posso dizer o que vi no saguão."  [fact_helena_lobby]
```

O isolamento entre suspeitos continua de pé: Helena não sabe da câmera.

Destravamento verificado pela API, provando o modelo declarativo:

```text
nada descoberto                  motivos [] metodos []                   locais []
só o fato da estatueta           motivos [] metodos [Estatueta de bronze] locais []
relógio + bronze descobertos     motivos [] metodos [Estatueta de bronze] locais [Biblioteca]
```

O caminho por depoimento passou a valer de fato: o fato do Luiz sobre a estatueta destrava o
método sem a jogadora ter achado o bronze na cena. O E lógico do local foi preservado.

Gates: typecheck limpo, eslint limpo, 13 de 13 testes.

## Continua pendente

1. `evidence_camera` é decisiva e vale cerca de 6,7 dos 20 pontos, mas não destrava nenhuma
   opção de teoria. `evidence_hotel_log` não destrava nada e não é decisiva. Ambas agora têm
   caminho de diálogo e descrição, então servem à dedução, mas não ao placar.
2. O validador de solucionabilidade do §28 não existe. O de consistência do §27 agora existe
   em embrião.
3. Gateway sem retry e resultado da teoria que não volta ao recarregar a investigação.

---

# Execução da fase 3 e redesenho da home

**Data**: 2026-12-04

## Investigação em rotas

A investigação deixou de ser uma página única de rolagem. Agora são cinco rotas sob um
layout compartilhado em `src/app/cases/[investigationId]/layout.tsx`:

| Rota | Conteúdo |
|---|---|
| `/cases/:id` | Resumo: briefing, vítima, local, pessoas no local e próximo passo |
| `/cases/:id/scene` | Cena do crime e evidências |
| `/cases/:id/suspects` | Interrogatório; no desktop, o caderno fica ao lado |
| `/cases/:id/notebook` | Caderno e índice de evidências registradas |
| `/cases/:id/theory` | Teoria e resultado |

1. O layout busca a investigação uma vez e a entrega por contexto
   (`src/components/investigation/investigation-context.tsx`), junto com `refreshInvestigation`
   e as provas selecionadas para apresentar. "Apresentar ao suspeito" na cena guarda a prova
   e navega para `/suspects`, onde ela já aparece marcada.
2. Mobile e tablet: bottom navigation com Cena, Depoimentos, Caderno e Teoria, com estado
   ativo pela rota (`usePathname`), não mais por `IntersectionObserver`. O resumo é acessado
   pelo título do caso no cabeçalho.
3. Desktop: sidebar de 192px com as cinco etapas e um registro do caso (pontos examinados,
   evidências, perguntas e registros), o que dá estrutura ao espaço vazio, como pede o
   design system. Não há bottom navigation em desktop.
4. Os caminhos usam `casePath()`, que devolve `Route` para respeitar `typedRoutes`.
5. Altura medida a 390px: a teoria tem 1342px, contra cerca de 3800px da página única.
   Sem rolagem horizontal.
6. O botão do Google, ao salvar, volta para a rota atual da investigação, não para o resumo.

## Correções encontradas na verificação

1. O fieldset "Apresentar provas" do interrogatório, adicionado no gameplay v2, estava sem
   estilo e exibia a borda nativa do navegador. Passou a usar `choice-set` e `choice`, e o
   aviso de confronto ganhou faixa em vermelho queimado.
2. `.theory-fields` é um `fieldset` e também exibia a borda nativa. A borda foi zerada.
3. No caderno ao lado do interrogatório, os controles em linha sobrepunham "Contradição" ao
   botão "Adicionar". Nessa coluna eles ficam empilhados.
4. A 390px, o título do caso no cabeçalho era reduzido a "O...". O botão passou a mostrar
   só "Salvar" abaixo de 768px.

## Home

Redesenhada em `src/app/page.tsx` e `src/styles/home.css`:

1. A navegação desktop saiu da sidebar e foi para a barra superior (Arquivo e Desempenho),
   liberando o hero. O mobile mantém a bottom navigation.
2. Hero em duas colunas: título de 168px com ponto em vermelho queimado, frase de destaque,
   descrição curta e ações. Ao lado, o mapa ganhou marcas de corte, rota tracejada animada
   e pulso no ponto focal, com uma ficha de ocorrência em papel sobreposta, com o culpado
   tarjado e o carimbo "Confidencial".
3. Faixa "Como funciona" com os quatro movimentos (examinar, interrogar, confrontar, acusar).
4. Bloco com o princípio "A IA interpreta o mundo" e rodapé.
5. Animações de entrada, rota e pulso são cobertas pelo bloco `prefers-reduced-motion`.
   Não há gradientes, desfoque, imagens nem fontes remotas.
6. As regras `.editorial-sidebar` e `.editorial-nav` foram para `primitives.css`, porque
   agora só a investigação as usa.

## Verificação

`pnpm typecheck`, `pnpm lint`, `pnpm test` (82 testes em 24 arquivos) e `pnpm build`.
Capturas em 1440x900 e 390x844 da home, do resumo, da cena, do interrogatório e da teoria.

## Itens anteriores já resolvidos

1. Resultado da teoria ao recarregar: `getInvestigationForViewer` devolve `theoryDraft` e
   `result`, e `TheoryForm` recebe `initialResult`.
2. Retry no gateway de diálogo: `generateGroundedDialogueReply` faz até duas tentativas.
3. Validador de solucionabilidade: `src/domain/validation/solvability-validator.ts`.
4. Botão de teoria desabilitado sem explicação: exibe "Ainda falta definir ...".
