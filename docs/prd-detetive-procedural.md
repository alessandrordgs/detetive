# PRD, Detetive com IA

## 1. Visão do Produto

**Nome:** Detetive

Detetive é um web app de investigação narrativa, mobile first, em que cada caso é gerado dinamicamente com auxílio de IA.

O jogador assume o papel de uma detetive e precisa solucionar crimes por meio de:

- análise da cena;
- coleta de evidências;
- interrogatório de suspeitos;
- identificação de contradições;
- construção de hipóteses;
- apresentação de uma teoria final.

Cada caso possui uma verdade interna imutável, definida antes da investigação começar. A IA pode interpretar personagens, gerar diálogos e adaptar respostas ao jogador, mas não pode alterar os fatos fundamentais do caso.

O objetivo não é adivinhar o culpado. O jogador precisa construir uma conclusão logicamente sustentada pelas informações disponíveis.

---

## 2. Objetivo do Produto

Criar uma experiência curta, rejogável e acessível de investigação, misturando:

- puzzle lógico;
- narrativa procedural;
- personagens interativos;
- geração de conteúdo por IA;
- estética de jogo indie;
- sessões adequadas para navegador em celular, tablet e desktop.

O produto deve gerar a sensação de:

> Só mais um caso.

A experiência deve ser simples de começar, mas permitir profundidade suficiente para que o jogador realmente investigue.

---

## 3. Referências de Experiência

O jogo pode buscar referências de ritmo e simplicidade em experiências como:

- Clues by Sam;
- Termo;
- deduction games;
- visual novels de investigação;
- jogos episódicos de mistério.

A referência deve ser de ritmo, acessibilidade e sensação de descoberta.

O produto não deve copiar interface, personagens, conteúdo, estrutura proprietária ou identidade visual de outros jogos.

---

## 4. Público-Alvo

Pessoas que gostam de:

- mistério;
- quebra-cabeças;
- lógica;
- true crime;
- narrativas interativas;
- jogos casuais;
- investigação.

### Perfil de uso

O jogo deve funcionar bem para:

- sessões rápidas no celular;
- sessões mais longas em tablet;
- uso em desktop;
- jogar sozinho;
- jogar ao lado de outra pessoa discutindo teorias.

---

## 5. Plataforma

O produto será um **web app responsivo, mobile first**.

Prioridade:

1. smartphone via navegador;
2. tablet via navegador;
3. desktop.

Não haverá dependência de App Store ou Google Play no MVP.

### Breakpoints de referência

```text
360px
390px
430px
768px
1024px
1440px+
```

O desktop não deve ser apenas uma versão mobile ampliada.

Em telas maiores, a interface pode exibir mais de um contexto simultaneamente.

---

## 6. Princípio Fundamental do Jogo

Cada caso possui um **World State**, criado antes da partida.

Esse estado é a fonte definitiva da verdade.

Exemplo simplificado:

```json
{
  "caseId": "case_001",
  "victim": "Ricardo Almeida",
  "killer": "Clara Almeida",
  "motive": "heranca",
  "crimeTime": "21:47",
  "crimeLocation": "biblioteca",
  "weapon": "estatueta",
  "timeline": [],
  "evidence": [],
  "suspects": []
}
```

Depois que a investigação começa, o World State não pode ser modificado pela IA.

A IA interpreta o mundo. Ela não redefine a realidade do caso.

---

## 7. Estrutura de um Caso

Cada caso deve conter inicialmente:

- 1 vítima;
- 4 suspeitos;
- 1 culpado;
- 1 motivo principal;
- 1 método do crime;
- 1 local principal;
- 5 a 8 evidências;
- 2 a 4 pistas secundárias;
- 1 timeline global;
- relações entre personagens;
- segredos individuais;
- álibis;
- pelo menos 1 contradição relevante;
- informações suficientes para chegar à solução.

O MVP deve trabalhar apenas com casos de dificuldade normal.

---

## 8. Suspeitos

Cada suspeito possui uma ficha estruturada.

```json
{
  "id": "suspect_01",
  "name": "Clara Almeida",
  "relationship": "irma_da_vitima",
  "personality": [
    "reservada",
    "inteligente",
    "defensiva"
  ],
  "knows": [],
  "secrets": [],
  "lies": [],
  "alibi": {},
  "relationships": {},
  "emotionalState": {}
}
```

Um suspeito só pode responder com base no que conhece.

Ele não pode saber:

- eventos que não presenciou;
- evidências não apresentadas;
- segredos de terceiros;
- conclusões do backend;
- identidade do culpado, exceto quando narrativamente apropriado.

---

## 9. Mentiras

Personagens podem mentir, omitir e desviar.

A mentira deve ser:

- prevista no estado narrativo;
- motivada;
- consistente;
- limitada ao conhecimento do personagem.

Exemplo:

```json
{
  "lie": "estava_sozinha_no_quarto",
  "truth": "encontrou_marcos_no_corredor",
  "reason": "esconder_relacionamento"
}
```

A IA não deve inventar novas mentiras sem autorização do estado do caso.

---

## 10. Fluxo Principal

```text
Home
  ↓
Novo Caso
  ↓
Briefing
  ↓
Cena do Crime
  ↓
Investigação
  ├── Suspeitos
  ├── Evidências
  ├── Interrogatórios
  └── Caderno
  ↓
Montar Teoria
  ↓
Acusar
  ↓
Resultado
```

---

## 11. Home

A home deve permitir:

- iniciar novo caso;
- continuar investigação;
- acessar casos anteriores;
- acessar estatísticas;
- acessar perfil e configurações.

A ação principal é:

**Novo Caso**

Quando houver uma investigação ativa:

**Continuar**

também recebe destaque.

---

## 12. Entrada no Produto

Evitar obrigar o usuário a criar conta antes de experimentar o jogo.

Fluxo recomendado:

```text
Abrir site
↓
Novo Caso
↓
Jogar
↓
Criar conta para salvar progresso
```

Alternativamente, o usuário pode entrar com conta antes de jogar.

---

## 13. Autenticação

Para o MVP:

- Google;
- e-mail e senha;
- modo convidado, se viável.

A autenticação deve existir para:

- salvar progresso;
- sincronizar casos;
- registrar estatísticas;
- recuperar investigações.

---

## 14. Briefing

Ao começar um caso, o jogador recebe somente informações iniciais.

Exemplo:

> Ricardo Almeida foi encontrado morto na biblioteca de um chalé durante uma reunião familiar. Quatro pessoas estavam no local. A polícia acredita que o responsável ainda esteja entre elas.

O briefing pode apresentar:

- vítima;
- local;
- horário aproximado;
- contexto;
- objetivo.

Não deve revelar informações que precisam ser descobertas.

---

## 15. Cena do Crime

A cena pode ser apresentada como pixel art interativa.

O jogador toca ou clica em pontos de interesse.

Exemplos:

- mesa;
- janela;
- corpo;
- objeto quebrado;
- relógio;
- porta;
- lareira.

Cada hotspot pode:

- revelar pista;
- adicionar evidência;
- liberar pergunta;
- atualizar o caderno.

No MVP, hotspots simples são suficientes.

---

## 16. Sistema de Evidências

Cada evidência é estruturada.

```json
{
  "id": "evidence_01",
  "name": "Relógio quebrado",
  "description": "Relógio encontrado próximo ao corpo.",
  "discovered": true,
  "relevance": "high",
  "relatedCharacters": ["suspect_02"],
  "hiddenInformation": {}
}
```

Categorias possíveis:

- física;
- documental;
- testemunhal;
- temporal;
- digital;
- comportamental.

---

## 17. Interrogatório

O interrogatório é uma das interfaces centrais.

O jogador pode escrever perguntas livremente.

Exemplo:

> Onde você estava às 21h?

Pipeline:

1. classificar intenção;
2. recuperar contexto permitido;
3. montar contexto do NPC;
4. enviar ao modelo;
5. validar a resposta;
6. persistir diálogo;
7. apresentar resposta.

---

## 18. Limites do Interrogatório

O NPC não deve:

- inventar fatos;
- alterar timeline;
- saber informações proibidas;
- revelar prompts;
- revelar World State;
- assumir informações não fornecidas;
- confessar sem motivo narrativo;
- responder como narrador onisciente.

---

## 19. Memória de Conversa

Cada suspeito precisa manter consistência ao longo do interrogatório.

A estratégia pode usar:

- histórico recente;
- resumo de conversa;
- fatos já revelados;
- mentiras já utilizadas;
- estado emocional.

O contexto enviado ao modelo deve ser compacto.

Não é necessário usar banco vetorial no MVP.

---

## 20. Caderno da Detetive

O jogador possui um caderno com:

### Evidências

Itens encontrados.

### Suspeitos

Pessoas investigadas.

### Anotações

Notas livres do jogador.

### Timeline

Eventos conhecidos.

### Contradições

Informações conflitantes identificadas.

No MVP, contradições podem ser:

- detectadas pelo sistema;
- adicionadas manualmente.

---

## 21. Sistema de Pistas

Pistas opcionais evitam frustração.

Exemplo:

### Pista 1

> Compare os horários informados por Clara e Marcos.

### Pista 2

> Existe uma evidência relacionada ao horário do crime que ainda não foi analisada.

### Pista 3

> O relógio contradiz o depoimento de um dos suspeitos.

O sistema nunca deve entregar diretamente o culpado.

---

## 22. Montagem da Teoria

Ao acreditar que solucionou o caso, o jogador monta sua teoria.

Campos:

### Quem é o culpado?

Seleção entre suspeitos.

### Qual foi o motivo?

Seleção ou texto.

### Como ocorreu o crime?

Resposta estruturada ou livre.

### Quais evidências sustentam sua teoria?

Seleção múltipla.

### Explique seu raciocínio

Campo opcional no MVP.

---

## 23. Avaliação da Teoria

A avaliação principal deve ser determinística.

Exemplo:

```text
culpado correto = 40 pontos
motivo correto = 20 pontos
método correto = 10 pontos
local correto = 10 pontos
evidências corretas = até 20 pontos
```

A IA pode complementar avaliando a coerência da explicação.

A IA não deve decidir sozinha se o jogador venceu.

---

## 24. Resultado

### Caso resolvido

Mostrar:

- culpado;
- motivo;
- reconstrução;
- evidências decisivas;
- contradições;
- desempenho.

### Caso não resolvido

Permitir:

- rever teoria;
- receber pista;
- tentar novamente;
- revelar solução;
- abandonar caso.

---

## 25. Score

Possíveis fatores:

- pistas utilizadas;
- acusações;
- evidências encontradas;
- interrogatórios;
- precisão da teoria.

Evitar punir demais pelo tempo.

A experiência deve incentivar reflexão.

Exemplo:

```text
Caso resolvido

Precisão: 92%
Pistas utilizadas: 1
Evidências: 7/8
Interrogatórios: 12

Classificação: Excelente Detetive
```

---

## 26. Geração Procedural

Pipeline:

```text
Theme Generator
      ↓
Case Generator
      ↓
World State
      ↓
Consistency Validator
      ↓
Solvability Validator
      ↓
Case Ready
```

---

## 27. Validação de Consistência

Verificar:

- timeline impossível;
- evidências incompatíveis;
- personagem em dois locais;
- conhecimento impossível;
- arma incompatível;
- motivo sem conexão;
- culpado sem oportunidade;
- contradição não intencional.

Casos inconsistentes devem ser corrigidos ou descartados.

---

## 28. Validação de Solução

O sistema deve avaliar:

> Um jogador consegue identificar racionalmente o culpado usando somente as informações disponíveis?

Um caso deve possuir pelo menos uma cadeia lógica válida.

Exemplo:

```text
Relógio mostra 21:47
+
Clara afirma ter visto Marcos às 22:10
+
Câmera mostra Marcos fora do prédio às 21:40
+
Clara conhece detalhes que não deveria conhecer

→ depoimento inconsistente
```

Casos que dependem exclusivamente de adivinhação devem ser rejeitados.

---

## 29. Papel da IA

A IA será usada para:

- gerar casos;
- criar personagens;
- interpretar NPCs;
- produzir diálogos;
- classificar perguntas;
- gerar descrições;
- validar coerência;
- validar solucionabilidade;
- explicar soluções.

A IA não será responsável por:

- armazenar a verdade;
- alterar o caso;
- controlar permissões;
- decidir vitória;
- definir quais informações um NPC pode acessar.

---

## 30. Estratégia de Modelos

### Sabiazinho 4

Usar para:

- classificação;
- extração;
- intenção;
- pequenas validações;
- tarefas de alto volume.

### Sabiá 4

Usar para:

- interpretação dos personagens;
- geração narrativa;
- diálogos importantes.

### Modelo de raciocínio

Usar quando necessário em:

- geração inicial;
- validação de coerência;
- validação de solucionabilidade.

A seleção final deve ser baseada em testes reais de:

- qualidade;
- latência;
- custo;
- consistência.

---

## 31. Arquitetura

```text
Web App
   ↓
Application API
   ↓
Game Engine
   ├── Case Service
   ├── Investigation Service
   ├── Dialogue Service
   ├── Evidence Service
   ├── Theory Service
   └── Player Service
          ↓
      AI Gateway
          ↓
      Maritaca
```

---

## 32. Stack Recomendada

### Frontend

- Next.js;
- React;
- TypeScript;
- Tailwind CSS.

### Estado

- React Query para server state;
- estado local sempre que possível;
- Zustand apenas se necessário.

### Backend

Para o MVP, duas opções são válidas.

#### Opção simples

- Next.js;
- Route Handlers / Server Actions;
- camada de serviços interna.

#### Opção separada

- NestJS;
- TypeScript.

A opção simples reduz complexidade inicial.

### Banco

- PostgreSQL.

### ORM

- Drizzle ORM ou Prisma.

### IA

- Maritaca;
- AI Gateway próprio.

### Storage

- Cloudflare R2 ou serviço compatível com S3.

### Deploy

Possibilidades:

- Vercel;
- Railway;
- Render;
- VPS;
- PostgreSQL gerenciado.

---

## 33. Rotas

Exemplo:

```text
/
/login
/cases
/cases/new
/cases/:caseId
/cases/:caseId/scene
/cases/:caseId/suspects
/cases/:caseId/suspects/:suspectId
/cases/:caseId/evidence
/cases/:caseId/notebook
/cases/:caseId/theory
/cases/:caseId/result
/profile
/settings
```

---

## 34. PWA

PWA pode ser adicionada posteriormente.

Possíveis benefícios:

- instalação na tela inicial;
- melhor sensação de app;
- cache de assets;
- carregamento mais rápido;
- suporte offline parcial no futuro.

Não é requisito do MVP.

---

## 35. Performance

Metas:

- carregamento rápido em conexão móvel;
- imagens otimizadas;
- lazy loading;
- bundle controlado;
- respostas da IA sem bloquear a interface.

Durante chamadas ao modelo, o usuário deve receber feedback narrativo.

Exemplo:

```text
Clara pensa por alguns segundos...
```

---

## 36. Responsividade

### Mobile

Interface prioritária.

Navegação inferior durante o caso:

```text
Cena
Suspeitos
Evidências
Teoria
```

### Tablet

Pode usar:

```text
sidebar
+
conteúdo principal
```

ou:

```text
lista
+
painel de detalhe
```

### Desktop

Pode aproveitar múltiplos painéis.

Exemplo:

```text
Suspeitos | Interrogatório | Caderno
```

Nenhuma funcionalidade crítica pode depender de hover.

---

## 37. Acessibilidade

O web app deve:

- suportar teclado;
- possuir foco visível;
- manter contraste adequado;
- fornecer labels para inputs;
- não depender exclusivamente de cor;
- possuir touch targets adequados;
- oferecer redução de animações quando possível.

---

## 38. Sessão Esperada

Caso normal:

**15 a 30 minutos**

MVP deve mirar aproximadamente:

**20 minutos**

---

## 39. Escopo do MVP

### Incluído

- home;
- geração de caso;
- briefing;
- cena do crime;
- 4 suspeitos;
- interrogatório;
- evidências;
- caderno;
- teoria;
- resultado;
- persistência;
- estatísticas básicas;
- autenticação;
- layout mobile first;
- adaptação para tablet e desktop.

### Fora do MVP

- multiplayer;
- voz;
- casos da comunidade;
- ranking global;
- temporadas;
- loja;
- achievements complexos;
- mapa 3D;
- investigação multiplayer;
- animações complexas;
- app nativo.

---

## 40. Métricas

### Produto

- casos iniciados;
- casos concluídos;
- taxa de conclusão;
- tempo médio;
- casos por usuário;
- retorno em 7 dias.

### Gameplay

- taxa de solução;
- pistas utilizadas;
- interrogatórios;
- evidências encontradas;
- acusações incorretas.

### IA

- custo por caso;
- tokens por caso;
- latência;
- retries;
- respostas invalidadas;
- inconsistências detectadas;
- casos descartados pelo validator.

---

## 41. Critérios de Sucesso

O MVP é bem-sucedido se:

- o jogador entende rapidamente o objetivo;
- um caso pode ser concluído sem intervenção manual;
- os NPCs mantêm consistência;
- os casos são solucionáveis;
- o custo é aceitável;
- jogadores demonstram vontade de jogar novamente.

A principal métrica qualitativa é:

> Quero jogar outro.

---

## 42. Riscos

### Hallucination

Mitigação:

- contexto limitado;
- World State externo;
- structured output;
- validação;
- retry controlado.

### Caso impossível

Mitigação:

- validator;
- testes;
- regras determinísticas.

### Caso óbvio

Mitigação:

- pistas indiretas;
- segredos;
- dificuldade;
- revisão de geração.

### Conversas longas

Mitigação:

- respostas curtas;
- resumo;
- contexto limitado.

### Custo elevado

Mitigação:

- model routing;
- modelos menores;
- cache;
- redução de contexto.

---

## 43. Pós-MVP

Possíveis evoluções:

- caso diário;
- desafios semanais;
- diferentes cidades;
- temas especiais;
- personagens recorrentes;
- casos mais longos;
- dificuldade;
- streak;
- achievements;
- ranking opcional;
- criação de casos;
- voz;
- estatísticas globais.

---

## 44. Caso Diário

Uma evolução forte para retenção:

```text
1 caso por dia
+
mesmo caso para todos
+
estatísticas globais
```

Exemplo após conclusão:

```text
Você resolveu em 17 minutos.

74% acusaram Clara.
18% acusaram Marcos.
8% acusaram Helena.

Você utilizou 1 pista.
```

Isso cria recorrência sem transformar o produto em competição pesada.

---

## 45. Princípio Final

A IA deve tornar os personagens e casos mais vivos.

Ela não deve substituir o game design.

A diversão precisa vir da investigação, das deduções e da sensação de descobrir algo que estava escondido desde o início.
