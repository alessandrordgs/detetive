<!--
Sync Impact Report
Version change: template → 1.0.0
Modified principles: template placeholders → five project principles
Added sections: Product Constraints, Development Workflow
Removed sections: none
Templates requiring updates: plan-template.md aligned; spec-template.md aligned;
tasks-template.md aligned
Follow-up TODOs: none
-->

# Detetive Constitution

## Core Principles

### I. Verdade Determinística do Caso
Cada investigação MUST possuir um World State imutável depois do início da partida.
O estado MUST conter fatos, timeline, personagens, evidências, relações, segredos,
álibis e condições de solução. A avaliação da teoria MUST ser determinística e
independente da resposta de qualquer modelo de IA.

Essa regra preserva a justiça do puzzle e impede que a narrativa mude para acomodar
as ações do jogador.

### II. Investigação Centrada no Jogador
Cada funcionalidade MUST contribuir para observar, coletar, comparar, questionar,
registrar ou deduzir. O jogador MUST receber informação suficiente para resolver o
caso sem adivinhação, e cada caso MUST conter ao menos uma cadeia lógica verificável.

O MVP MUST priorizar uma sessão jogável de aproximadamente 20 minutos, com dificuldade
normal e escopo incremental. Recursos posteriores não podem bloquear o fluxo principal
de investigação.

### III. IA Limitada por Contexto e Validada
A IA MUST interpretar o caso apenas dentro do contexto e das permissões fornecidos pelo
sistema. Ela MUST NOT criar fatos, alterar o World State, revelar informações proibidas,
decidir vitória ou controlar permissões.

Respostas de IA MUST ser estruturadas quando houver contrato de dados, validadas antes
de serem persistidas e rejeitadas ou refeitas quando violarem as regras do caso. O
contexto enviado a modelos MUST ser mínimo e compatível com o conhecimento do personagem.

### IV. Clareza Mobile First e Identidade Visual
O produto MUST funcionar primeiro em navegadores de smartphone nos tamanhos de 360px,
390px e 430px, sem perder suporte a tablet e desktop. Toda ação crítica MUST funcionar
por toque, mouse e teclado, sem depender de hover, e MUST respeitar foco visível,
labels, contraste, leitores de tela, targets de pelo menos 44px e redução de movimento.

A interface MUST preservar a identidade de jogo indie noir definida no design system:
pixel art em elementos narrativos, tipografia legível para textos longos, fundos escuros,
acentos controlados, poucos cards e ausência de padrões visuais genéricos de SaaS.

### V. Entrega Incremental e Verificável
O trabalho MUST ser organizado em fatias verticais independentes, priorizadas por valor
ao jogador. Cada fatia MUST possuir cenários de aceitação verificáveis e uma validação
antes da próxima fase.

Mudanças que afetem fatos do caso, contratos, persistência, segurança ou avaliação MUST
possuir testes adequados. Antes de declarar uma fatia pronta, MUST ser executado o
typecheck, o lint e a validação funcional aplicável ao projeto.

## Product Constraints

O produto é um web app responsivo e mobile first. O MVP inclui home, início de caso,
briefing, cena, suspeitos, interrogatório, evidências, caderno, teoria, resultado,
persistência, estatísticas básicas e autenticação conforme definido pela especificação
da feature.

O MVP não inclui multiplayer, voz, casos da comunidade, ranking global, temporadas,
loja, achievements complexos, mapa 3D ou aplicativo nativo.

A arquitetura MUST manter separadas a verdade do caso, a lógica de investigação, a
avaliação da teoria e o gateway de IA, mesmo quando esses componentes estiverem no
mesmo projeto durante o MVP.

## Development Workflow

Toda feature MUST começar com uma especificação focada em uma fatia implementável,
derivada do PRD e do design system. O plano MUST registrar decisões técnicas,
dependências, riscos, estrutura de arquivos e verificações. As tarefas MUST referenciar
requisitos ou histórias de usuário e respeitar suas dependências.

O fluxo padrão é:

1. especificar a fatia;
2. esclarecer ambiguidades críticas;
3. planejar arquitetura e contratos;
4. gerar tarefas ordenadas;
5. analisar consistência entre artefatos;
6. implementar por fases;
7. validar comportamento e qualidade.

## Governance

Esta constituição é a autoridade para decisões de produto e engenharia relacionadas ao
Detetive. Conflitos com especificações, planos ou tarefas MUST ser resolvidos
alterando esses artefatos ou, quando necessário, esta constituição de forma explícita.

Alterações exigem registrar no relatório de impacto a versão anterior e posterior, os
princípios afetados, as seções adicionadas ou removidas e os artefatos que precisam ser
sincronizados. A versão segue SemVer: MAJOR para mudanças incompatíveis de princípios,
MINOR para novos princípios ou restrições materiais e PATCH para ajustes sem mudança
de governança.

Toda revisão de feature MUST verificar conformidade com os princípios, cobertura dos
requisitos e execução das validações previstas. Exceções MUST ser justificadas na seção
Complexity Tracking do plano e aprovadas antes da implementação.

**Version**: 1.0.0 | **Ratified**: 2026-09-03 | **Last Amended**: 2026-09-03
