# Feature Specification: Primeiro Caso Jogável

**Feature Branch**: `001-caso-jogavel`

**Created**: 2026-09-03

**Status**: Draft

**Input**: User description: "Criar o primeiro caso jogável do Detetive, com briefing, cena, evidências, suspeitos, interrogatório controlado, caderno, teoria e resultado determinístico"

## Clarifications

### Session 2026-09-03

- Q: Qual estratégia deve controlar o interrogatório? → A: Respostas controladas com IA supervisionada.
- Q: Como o progresso deve ser persistido? → A: Exigir conta para salvar.
- Q: Quais métodos de autenticação devem existir? → A: Apenas Google.
- Q: Quando a autenticação deve ser solicitada? → A: Jogar como convidada e autenticar ao salvar.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Resolver um caso completo (Priority: P1)

Como jogadora, quero investigar um caso de assassinato do briefing ao resultado para
entender rapidamente o jogo e tentar chegar a uma conclusão lógica.

**Why this priority**: Este é o menor fluxo que entrega a proposta central do Detetive
e permite validar a experiência antes de adicionar geração procedural, conta ou recursos
secundários.

**Independent Test**: Iniciar um caso novo, consultar a cena, coletar evidências,
investigar os quatro suspeitos, registrar informações, montar uma teoria e apresentá-la.
O caso deve terminar com uma avaliação reproduzível e uma reconstrução da verdade.

**Acceptance Scenarios**:

1. **Given** que a jogadora está na tela inicial, **When** inicia um novo caso, **Then**
   recebe um briefing curto com a vítima, o local, o contexto e o objetivo sem revelar
   o culpado.
2. **Given** que o briefing foi concluído, **When** acessa a cena do crime, **Then**
   consegue examinar pontos de interesse e descobrir evidências sem depender de hover.
3. **Given** que existem quatro suspeitos no caso, **When** a jogadora seleciona um
   suspeito, **Then** vê seu retrato, nome, relação com a vítima e estado narrativo.
4. **Given** que a jogadora interroga um suspeito, **When** envia uma pergunta, **Then**
   recebe uma resposta coerente com o conhecimento, os segredos e as mentiras previstos
   para aquele personagem.
5. **Given** que uma resposta ou evidência contradiz outra informação, **When** a
   jogadora registra ou confirma a contradição, **Then** ela aparece no caderno com as
   informações relacionadas.
6. **Given** que a jogadora possui informações suficientes, **When** abre a montagem da
   teoria, **Then** pode selecionar o culpado, o motivo, o método, o local do crime e as
   evidências que sustentam sua conclusão.
7. **Given** que uma teoria foi apresentada, **When** o sistema avalia a resposta,
    **Then** mostra pontuação determinística, acertos e erros, evidências decisivas e a
    reconstrução do caso.
8. **Given** que a jogadora está investigando como convidada, **When** tenta salvar o
   progresso, **Then** o sistema solicita autenticação Google e preserva a investigação
   após a autenticação bem-sucedida.

### Edge Cases

- Se a jogadora enviar uma pergunta vazia, o sistema não deve iniciar um interrogatório.
- Se uma pergunta não puder ser respondida pelo conhecimento permitido do suspeito, o
  personagem deve responder de forma coerente sem inventar informação.
- Se uma chamada de resposta falhar, a investigação deve permanecer intacta e permitir
  nova tentativa sem duplicar a mensagem.
- Se a jogadora sair durante a investigação, o caso deve reabrir no último estado salvo.
- Se a jogadora apresentar uma teoria incompleta, o sistema deve indicar os campos
  obrigatórios sem revelar a solução.
- Se a jogadora errar a acusação, deve poder rever a teoria ou consultar a solução sem
  alterar os fatos do caso.
- Se a jogadora tentar interagir com um elemento indisponível, a interface deve explicar
  o estado atual sem apresentar erro técnico.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: O sistema MUST permitir iniciar e jogar um caso como convidada sem exigir
  conta antes do primeiro contato e MUST solicitar autenticação somente pelo Google ao
  salvar o progresso de forma persistente.
- **FR-002**: O sistema MUST apresentar um briefing que não revele informações destinadas
  à descoberta durante a investigação.
- **FR-003**: O caso MUST conter uma vítima, quatro suspeitos, um culpado, um motivo, um
  método, um local principal, uma timeline e de cinco a oito evidências.
- **FR-004**: O sistema MUST permitir examinar hotspots da cena e adicionar evidências
  descobertas ao caderno.
- **FR-005**: O sistema MUST exibir a ficha de cada suspeito com identidade, relação,
  estado narrativo e informações liberadas até aquele momento.
- **FR-006**: O sistema MUST aceitar perguntas livres durante o interrogatório e usar
  respostas controladas como fonte de verdade, permitindo à IA apenas formular respostas
  dentro dos fatos e permissões do suspeito correspondente.
- **FR-007**: O sistema MUST manter consistência das respostas de cada suspeito durante a
  investigação e não permitir que a IA altere fatos fundamentais do caso.
- **FR-008**: O sistema MUST permitir consultar evidências, suspeitos, anotações, timeline
  e contradições no caderno.
- **FR-009**: O sistema MUST permitir montar uma teoria com culpado, motivo, método, local
  do crime e evidências de sustentação antes da acusação.
- **FR-010**: O sistema MUST avaliar a teoria por regras determinísticas de culpado,
  motivo, método, local e evidências, sem delegar a decisão de vitória à IA.
- **FR-011**: O sistema MUST apresentar resultado com a solução, reconstrução, evidências
  decisivas, contradições, pontuação e desempenho da jogadora.
- **FR-012**: O sistema MUST preservar o estado da investigação ao navegar entre as
  etapas do caso e ao retornar a uma investigação interrompida após a autenticação.
- **FR-013**: A interface MUST funcionar em smartphone, tablet e desktop, mantendo a
  cena e a ação principal compreensíveis em cada tamanho de tela.
- **FR-014**: Toda interação crítica MUST funcionar por toque, mouse e teclado, com foco
  visível, labels, contraste adequado e targets de pelo menos 44px.
- **FR-015**: A interface MUST usar a direção visual noir definida no design system,
  combinando pixel art narrativa, superfícies escuras, luz âmbar e tipografia legível.

### Key Entities

- **Caso**: Investigação imutável com contexto, estado da partida e verdade interna.
- **Suspeito**: Personagem com identidade, relação, personalidade, conhecimento permitido,
  segredos, álibi, mentiras previstas e estado narrativo.
- **Evidência**: Informação física, documental, temporal, testemunhal, digital ou
  comportamental descoberta durante a investigação.
- **Interrogatório**: Histórico de perguntas e respostas associado a um suspeito, com
  fatos já revelados e estado de consistência.
- **Caderno**: Registro da jogadora com evidências, suspeitos, notas, timeline e
  contradições.
- **Teoria**: Conclusão apresentada com culpado, motivo, método, local e evidências.
- **Resultado**: Avaliação calculada a partir da teoria e da verdade do caso.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Uma jogadora sem instruções externas consegue iniciar a investigação e
  entender seu objetivo em até 2 minutos.
- **SC-002**: Uma jogadora consegue concluir o fluxo principal do caso em uma sessão de
  15 a 30 minutos.
- **SC-003**: Em uma execução completa, todas as etapas de briefing, cena, suspeitos,
  evidências, interrogatório, caderno, teoria e resultado podem ser acessadas sem
  intervenção manual da equipe.
- **SC-004**: A mesma teoria apresentada para o mesmo estado do caso produz a mesma
  pontuação, classificação e indicação de acertos em 100% das execuções.
- **SC-005**: Pelo menos 90% dos elementos interativos essenciais permanecem utilizáveis
  em viewport de 390px sem rolagem horizontal.
- **SC-006**: O caso pode ser resolvido usando apenas as informações disponibilizadas
  durante a investigação, sem exigir adivinhação ou conhecimento externo.
- **SC-007**: Nenhuma resposta válida de suspeito revela fatos fora do conhecimento
  permitido ou altera a solução do caso durante uma execução completa.

## Assumptions

- O primeiro caso terá conteúdo fixo e dificuldade normal para validar o fluxo antes da
  geração procedural.
- O caso terá quatro suspeitos e uma solução única, conforme o escopo do PRD.
- O interrogatório usará respostas previamente autorizadas como fonte de verdade e IA
  supervisionada somente para formular respostas dentro do contexto permitido.
- A investigação será persistida para a jogadora autenticada pelo Google, sem exigir que
  o MVP implemente sincronização entre dispositivos.
- A autenticação Google faz parte desta primeira fatia; estatísticas básicas fazem parte
  do MVP geral, mas ficam fora desta primeira fatia, assim como geração de casos e pistas
  opcionais.
- As imagens de cena, retratos e objetos podem começar como assets provisórios coerentes
  com o design system e ser refinadas sem mudar o fluxo funcional.
