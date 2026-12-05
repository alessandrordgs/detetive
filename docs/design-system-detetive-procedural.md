# Design System, Detetive

## Direção

Detetive é um arquivo noir editorial. A interface deve parecer o sistema pessoal de uma
investigadora, não um jogo pixelado nem um dashboard SaaS.

A identidade vem de mapas, documentos, linhas de conexão, carimbos, registros temporais e
marcas de evidência. A protagonista não é uma ilustração recorrente: o jogador ocupa esse
papel por meio dos materiais que consulta e organiza.

## Regras Visuais

1. Não usar imagens, sprites, fotos, texturas baixadas ou fontes remotas.
2. Usar somente CSS, SVGs próprios e ícones SVG consistentes.
3. Não usar dourado, gradientes decorativos, glassmorphism, cards arredondados ou estética
   de dashboard.
4. Cantos são retos. Bordas são finas e funcionam como divisórias de arquivo.
5. O vermelho queimado indica alerta, contradição, caso ativo e acusação.
6. O verde apagado indica confirmação, evidência válida e estado seguro.

## Paleta

| Token | Valor | Uso |
|---|---|---|
| `night` | `#0B1020` | Fundo principal |
| `night-raised` | `#12192B` | Superfície elevada |
| `paper` | `#D7D0C5` | Texto e ação principal |
| `paper-muted` | `#929AAB` | Metadados e texto auxiliar |
| `line` | `#334055` | Bordas e mapa |
| `red` | `#A64E4E` | Contradição e alerta |
| `green` | `#6E8F7D` | Confirmação e evidência |
| `ink` | `#141926` | Texto em superfícies claras |

## Tipografia

Usar fontes disponíveis no dispositivo.

1. Títulos e nomes de caso: Georgia ou Times New Roman.
2. Interface, metadados e dados: Consolas ou equivalente monoespaçada.
3. Não usar fontes pixeladas em conteúdo crítico.

## Layout

### Desktop

1. A aplicação usa toda a largura da viewport.
2. A home tem barra superior com navegação, hero com painel textual e painel cartográfico
   com ficha de ocorrência, faixa de etapas e bloco de princípio. A investigação tem sidebar
   de 192px com as etapas do caso.
3. Não existe bottom navigation em desktop.
4. Textos longos mantêm largura máxima de leitura entre 580px e 650px.
5. O espaço vazio precisa conter estrutura: grade, mapa, divisória, índice ou metadados.

### Mobile

1. Conteúdo em uma coluna.
2. Bottom navigation com quatro ações principais.
3. O mapa ocupa a largura total do viewport.
4. Ações possuem altura mínima de 44px.
5. Nenhuma ação depende de hover.

## Componentes

### Arquivo

Uma ação de navegação, caso ou estatística é uma linha ou bloco retangular com ícone,
metadado e seta. Não usar card com sombra.

### Mapa

O mapa é um SVG próprio de linhas. Deve poder mostrar áreas, rota, pontos de interesse e
um ponto focal de alerta. Não representa geografia real.

### Caderno

O caderno usa listas e divisórias, não folhas realistas. Evidências podem ter ícone, tipo,
horário e relação com entidades.

### Contradição

Contradições usam vermelho queimado, texto explícito e vínculos com os dois fatos em
conflito. Cor sozinha não comunica o estado.

### Loading e Erro

Loading usa textos como `Verificando depoimentos...` e linhas de progresso discretas.
Erros usam linguagem narrativa, como `O arquivo não respondeu. Tente novamente.`

## SVGs Permitidos

1. Lupa, pasta, relógio, impressão digital, alfinete, documento e gráfico.
2. Mapa de linhas, rota pontilhada, grade e conexões entre entidades.
3. Carimbos, selos abstratos e marcadores de status.
4. Chuva geométrica somente como detalhe de fundo, em baixa opacidade.

## Templates de Cena

As cenas de crime são SVGs próprios e finitos. A aplicação não aceita SVG ou imagem
gerada livremente pela IA.

Cada template define a estrutura visual e os hotspots semânticos disponíveis. Exemplos:

| Template | Hotspots possíveis |
|---|---|
| `library` | mesa, janela, relógio, estante, câmera, livro de registros |
| `hotel-room` | cama, mala, espelho, telefone, varanda, minibar |
| `office` | mesa, cofre, computador, gaveta, janela, arquivo |
| `lobby` | recepção, sofá, câmera, elevador, livro de hóspedes |
| `hallway` | porta, câmera, carrinho, luminária, tapete, elevador |

O World State associa evidências a hotspots do template escolhido. A interface revela
somente hotspots autorizados e o backend valida que toda associação é compatível antes da
partida. Para suportar um novo local, criar um template SVG e seu contrato de hotspots
antes de permitir que a IA o selecione.

## Acessibilidade

1. Todo SVG decorativo usa `aria-hidden`.
2. Todo SVG que transmite informação possui `role="img"` e label textual.
3. Contraste entre `paper` e `night` precisa atender leitura de texto.
4. Todo ícone interativo tem label ou texto associado.
5. Foco visível usa borda em `paper` ou `red`, nunca apenas mudança de cor sutil.
