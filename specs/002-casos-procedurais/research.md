# Research: Geração Procedural de Casos

## Decision: Sabiá 4 Thinking para geração narrativa

**Rationale**: A criação inicial exige raciocínio sobre relações, timeline, oportunidade,
segredos e cadeia lógica. O modelo de raciocínio é usado somente nessa operação de menor
volume e maior criticidade.

**Alternatives considered**: Sabiazinho 4 foi descartado para geração inicial por priorizar
volume e latência; Sabiá 4 foi descartado porque o caso exige raciocínio explícito.

## Decision: IA escolhe template dentro de enum permitido

**Rationale**: A IA pode variar contexto e narrativa entre templates suportados, mas o
sistema mantém controle visual e de acessibilidade. O contrato aceita apenas `library`,
`hotel-room`, `office`, `lobby` e `hallway`.

**Alternatives considered**: O sistema escolher o template reduziria variedade. SVG livre
gerado pela IA foi rejeitado por quebrar o contrato de hotspots e a consistência visual.

## Decision: Validação determinística decide publicação

**Rationale**: O modelo propõe um World State, mas consistência e solucionabilidade são
decisões do domínio. Nenhum caso passa para `ready` antes de ambos os validadores aprovarem.

**Alternatives considered**: Pedir ao modelo para validar sua própria saída foi rejeitado
porque não fornece garantia de regras nem auditabilidade confiável.

## Decision: Até três tentativas sob demanda

**Rationale**: Três tentativas permitem recuperação de saída inválida sem custos e esperas
excessivos. Cada tentativa usa timeout limitado e gera relatório de aceitação ou rejeição.

**Alternatives considered**: Geração em lote cria conteúdo não usado. Mais de três
tentativas torna a latência imprevisível e aumenta custo por caso.

## Decision: Relatórios de rejeição persistidos

**Rationale**: Registrar template, motivo da rejeição, duração e tentativa permite auditar
qualidade, custo e regressões sem expor conteúdo rejeitado à jogadora.

**Alternatives considered**: Descartar sem registro inviabiliza melhoria baseada em falhas.
