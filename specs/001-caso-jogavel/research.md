# Research: Primeiro Caso Jogável

## Decision: Next.js em projeto único

**Rationale**: O PRD prioriza a opção simples para o MVP. Um projeto full stack reduz
infraestrutura, duplicação de tipos e latência entre camadas.

**Alternatives considered**: NestJS separado com frontend independente. Adicionaria
deploy, contratos e autenticação duplicados antes de provar o fluxo principal.

## Decision: PostgreSQL com Drizzle ORM

**Rationale**: Casos, investigações e diálogos possuem relações e estados que exigem
consistência. PostgreSQL atende à persistência durável e Drizzle mantém o schema explícito.

**Alternatives considered**: Prisma continua viável, mas adiciona uma camada de abstração
desnecessária para o primeiro corte.

## Decision: Better Auth com Google OAuth

**Rationale**: A clarificação definiu autenticação somente pelo Google ao salvar. Better
Auth fornece sessão, callback OAuth e persistência, isolando o provedor do domínio. O
callback local será `/api/auth/callback/google` e a URL base virá do ambiente.

**Alternatives considered**: OAuth manual, rejeitado pelo risco de segurança; e-mail e
senha, rejeitado por decisão explícita.

## Decision: Responses API da Maritaca com Structured Outputs

**Rationale**: A documentação oficial informa compatibilidade com cliente OpenAI,
endpoint base `https://chat.maritaca.ai/api`, Responses API em `/v1/responses` e modelos
`sabia-4` e `sabiazinho-4`. Structured Outputs permite exigir JSON Schema. O interrogatório
usará `sabiazinho-4` por custo e latência, com o modelo configurável no ambiente.

**Alternatives considered**: Chat Completions continua disponível, mas Responses API e
Structured Outputs oferecem o contrato mais adequado para resposta validável.

## Decision: Respostas controladas com IA supervisionada

**Rationale**: Cada suspeito terá fatos reveláveis, intenções e respostas autorizadas no
World State. O servidor monta o contexto permitido, a IA formula a resposta e a saída é
validada antes da persistência.

**Alternatives considered**: Roteiros sem IA reduzem naturalidade; IA livre limitada
somente por prompt não oferece garantia suficiente de consistência.

## Decision: Caso fixo antes de geração procedural

**Rationale**: Permite validar fluxo, solvabilidade, modelo e avaliação sem misturar
defeitos de geração com defeitos de interface.

**Alternatives considered**: Geração no início da partida foi adiada até existir validador
de consistência e solvabilidade.

## Decision: Cenas SVG por template sem geração livre

**Rationale**: A IA gera a verdade narrativa, não a interface. Cada caso referencia um
`sceneTemplate` suportado, como `library`, `hotel-room`, `office`, `lobby` ou `hallway`.
O template SVG define hotspots semânticos permitidos. O World State associa cada evidência
a um hotspot compatível e a aplicação renderiza somente essa estrutura validada.

**Alternatives considered**: Gerar SVG ou imagem livremente com IA. Foi rejeitado porque
não assegura consistência visual, acessibilidade, áreas de toque, contratos de hotspot nem
solucionabilidade. Um caso com template inexistente ou evidência em hotspot incompatível
deve ser rejeitado ou regenerado.

## Decision: Testes de domínio, contrato e navegador

**Rationale**: Regras determinísticas precisam de testes sem rede, contratos protegem
integrações e Playwright verifica o valor entregue pela fatia.

**Alternatives considered**: Apenas testes manuais não garantem reprodutibilidade nem
proteção contra regressões.
