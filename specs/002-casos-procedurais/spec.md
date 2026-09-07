# Feature Specification: Geração Procedural de Casos

**Feature Branch**: `002-casos-procedurais`

**Created**: 2026-09-03

**Status**: Draft

**Input**: User description: "Criar geração procedural de casos para o Detetive, com World State imutável, templates de cena permitidos, hotspots compatíveis, suspeitos, evidências, timeline, validação de consistência e validação de solucionabilidade"

## Clarifications

### Session 2026-09-03

- Q: Quem seleciona template e hotspots? → A: A IA seleciona um template permitido.
- Q: Quantas tentativas de geração são permitidas? → A: Até três tentativas.
- Q: Qual modelo gera e valida o caso? → A: Sabiá 4 Thinking.
- Q: Quando o caso procedural é gerado? → A: Sob demanda ao iniciar.
- Q: O que acontece com tentativas rejeitadas? → A: Registrar para auditoria sem disponibilizar o caso.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Iniciar um caso procedural válido (Priority: P1)

Como jogadora, quero iniciar um novo caso gerado para que cada investigação tenha uma
história diferente sem perder a coerência necessária para resolvê-la.

**Why this priority**: Casos novos são a base de rejogabilidade do Detetive. Sem uma
geração validada, o produto fica limitado ao caso fixo de demonstração.

**Independent Test**: Iniciar diversos casos e confirmar que cada um apresenta vítima,
quatro suspeitos, cena compatível, evidências, timeline e uma solução interna sem
informações contraditórias não intencionais.

**Acceptance Scenarios**:

1. **Given** que a jogadora inicia um novo caso, **When** a geração é concluída,
   **Then** recebe um briefing de um caso pronto para investigar sem acesso à solução.
2. **Given** que o caso usa um template de cena, **When** a cena é aberta,
   **Then** todos os hotspots exibidos pertencem ao template escolhido e correspondem a
   evidências compatíveis.
3. **Given** que o caso foi aceito, **When** a investigação começa, **Then** sua verdade
   interna não pode ser modificada por diálogos, ações da jogadora ou chamadas de IA.
4. **Given** que a geração produz uma timeline impossível, evidência incompatível ou
   solução ambígua, **When** a validação ocorre, **Then** o caso é rejeitado e não é
   oferecido à jogadora.

### User Story 2 - Resolver sem adivinhação (Priority: P2)

Como jogadora, quero que as pistas e os depoimentos permitam deduzir a solução para que
o resultado dependa de investigação, não de sorte.

**Why this priority**: A qualidade do caso procedural depende de preservar a justiça do
puzzle depois da geração.

**Independent Test**: Para cada caso aceito, verificar que existe ao menos uma cadeia de
evidências, eventos e depoimentos que aponta para culpado, motivo, método e local.

**Acceptance Scenarios**:

1. **Given** que um caso foi aceito, **When** seu grafo de solução é analisado,
   **Then** cada elemento obrigatório da teoria tem suporte em informações disponíveis.
2. **Given** que duas soluções diferentes parecem igualmente válidas, **When** o caso é
   validado, **Then** ele é rejeitado ou ajustado antes de ficar disponível.

### Edge Cases

- Se a geração exceder o limite de tempo, o sistema deve informar que o caso não pôde ser
  preparado e permitir nova tentativa sem criar uma investigação incompleta.
- Se o modelo retornar uma estrutura inválida, o sistema deve rejeitar a resposta antes de
  persistir qualquer dado.
- Se o modelo selecionar template, hotspot ou categoria de evidência não suportados, o caso
  deve ser rejeitado ou regenerado.
- Se a validação encontrar personagem em locais incompatíveis na mesma janela de tempo, o
  caso deve ser rejeitado.
- Se a solução depender de fato não disponível à jogadora, o caso deve ser rejeitado.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: O sistema MUST gerar um World State completo antes de criar uma investigação.
- **FR-002**: O World State MUST conter uma vítima, quatro suspeitos, um culpado, motivo,
  método, local do crime, timeline, evidências, segredos, álibis e condições de solução.
- **FR-003**: O World State MUST permanecer imutável depois que o caso for aceito.
- **FR-004**: A IA MUST selecionar somente templates de cena previamente suportados, e o
  sistema MUST rejeitar qualquer template fora desse conjunto.
- **FR-005**: Cada evidência MUST ser associada a um hotspot permitido pelo template de
  cena selecionado.
- **FR-006**: O sistema MUST rejeitar casos com timeline impossível, conhecimento
  impossível, evidência incompatível, arma incompatível, culpado sem oportunidade ou
  contradição não intencional.
- **FR-007**: O sistema MUST rejeitar casos sem uma cadeia lógica suficiente para deduzir
  culpado, motivo, método e local do crime.
- **FR-008**: O sistema MUST persistir somente casos aprovados pelas validações.
- **FR-009**: A interface MUST apresentar feedback narrativo enquanto um caso está sendo
  preparado e, após a terceira falha, MUST informar que o caso não pôde ser preparado e
  oferecer uma ação explícita para iniciar uma nova solicitação.
- **FR-010**: A IA MUST retornar estruturas compatíveis com o contrato do caso e MAY
  selecionar template e hotspots somente dentro do conjunto permitido pelo sistema. A IA
  MUST NOT criar templates, hotspots ou regras fora desse conjunto.
- **FR-011**: O sistema MUST executar no máximo três tentativas de geração antes de
  informar falha à jogadora.
- **FR-012**: O sistema MUST gerar o caso sob demanda quando a jogadora iniciar um novo
  caso e MUST NOT criar uma investigação antes de o caso ser aprovado.
- **FR-013**: O sistema MUST registrar tentativas rejeitadas, incluindo falhas de timeout,
  resposta malformada e validação, com seus relatórios para auditoria, sem disponibilizar
  esses casos à jogadora.

### Key Entities

- **Template de cena**: Cenário SVG suportado com hotspots semânticos permitidos.
- **World State**: Verdade interna imutável que sustenta toda a investigação.
- **Grafo de solução**: Relação verificável entre pistas, eventos, suspeitos e elementos da
  teoria final.
- **Relatório de validação**: Resultado de consistência e solucionabilidade que determina
  se o caso pode ser disponibilizado.
- **Tentativa de geração**: Registro do resultado de uma geração aceita ou rejeitada para
  auditoria e melhoria do sistema.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% dos casos disponibilizados possuem World State imutável e template de
  cena suportado.
- **SC-002**: 100% dos casos disponibilizados passam pela validação de consistência e pela
  validação de solucionabilidade.
- **SC-003**: Em uma amostra de 20 casos aceitos, nenhum contém hotspot incompatível com o
  template ou evidência fora da cena permitida.
- **SC-004**: Em uma amostra de 20 casos aceitos, cada caso possui pelo menos uma cadeia
  lógica que sustenta culpado, motivo, método e local do crime.
- **SC-005**: Quando uma geração falha, a jogadora recebe retorno e pode solicitar outro
  caso em até 3 minutos.

## Assumptions

- A primeira versão procedural usa somente os templates `library`, `hotel-room`, `office`,
  `lobby` e `hallway`.
- A IA gera conteúdo narrativo estruturado, mas o sistema controla templates, hotspots,
  categorias permitidas e regras de validação.
- A geração inicial e a validação narrativa usam Sabiá 4 Thinking; a disponibilidade do
  caso continua dependente dos validadores determinísticos do sistema.
- Casos rejeitados não ficam disponíveis para investigação nem substituem um caso ativo.
- Tentativas rejeitadas são registradas para auditoria com o motivo da rejeição, sem
  expor seu conteúdo à jogadora.
- A geração pode usar até três tentativas antes de informar falha à jogadora.
