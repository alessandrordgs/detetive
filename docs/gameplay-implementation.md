# Implementação da revisão de jogabilidade

> Registro histórico incremental. Estado de entrega e CR atualizados em
> [gameplay-final-review.md](./gameplay-final-review.md).

Escopo aceito: diálogos livres e fundamentados; consulta e apresentação de provas;
confrontos persistidos; progressão por assunto; teoria sustentada por fontes.
Casos antigos preservam progressão e pontuação. Novos casos terão gameplayVersion 2.

## Estado de entrega (não concluído)

- Diálogo: removida substituição de repetições por evasivas; falha de validação
  não fabrica depoimento; logs registram motivo, tentativa e duração sem conteúdo.
- API de anexos: recebe até duas provas e uma fala anterior do mesmo suspeito;
  valida descoberta e investigação; persiste anexos e estilo de resposta.
- Admissões: contexto recupera fatos de todo o histórico, não apenas seis mensagens.
- Migrações 0008–0012 aplicadas em desenvolvimento e no banco isolado detetive_test.
- Domínio inicial v2: condições de revelação por prova/confronto, sem desbloqueio por pressão.

## Trabalho restante obrigatório

- UI implementada para detalhes/origem expansíveis, apresentar prova, selecionar fala,
  visualizar anexos e estilo real; interrogatório trata falha de rede e bloqueia edição
  em caso fechado. Falta verificação visual e fechar os demais formulários.
- Confrontos comprovados: relação determinística entre fala e mentira, prova refutadora,
  persistência de confronto concluído; não confundir seleção com comprovação.
  Comparação literal substituída por statedLieIds: gateway recebe allowedLies, registra
  afirmações e verificador checa se foram realmente afirmadas (não negadas/citadas).
  Confronto determinístico cruza IDs verificados com todas as fontes refutadoras.
  IDs de mentiras removidos do DTO público. Falta teste dedicado do gateway e contratos.
  Migração 0009 adiciona confrontos comprovados e está aplicada.
  Validador reveal-conditions-validator verifica referências e dependências circulares,
  mas ainda presume que a mentira pode ser enunciada; integrar às afirmações acima.
- Geração v2: contratos, prompt, remapeamento de IDs, validação de referências,
  alcançabilidade e ausência de ciclos bloqueantes. Compatibilidade dos casos antigos.
  Contrato JSON e prompt atualizados; condições remapeadas na publicação. Parse de novas
  gerações exige versão 2 e condições. Fixture v2 e testes de ciclos adicionados.
- Teoria: fontes por campo, rascunho persistido, avaliação determinística de suporte
  e refutação sem bônus por marcar tudo, confirmação de encerramento, resultado em reload.
  Backend implementado: TheorySupport tipado (evidência/depoimento), validação de posse
  das fontes, evaluateGroundedTheory v2 (40 pontos de conclusões + 60 de suporte completo,
  fontes irrelevantes ou refutadoras impedem bônus do campo). Legado usa avaliador antigo.
  PUT /api/investigations/:id/theory salva rascunho parcial autorizado e bloqueia caso
  encerrado; GET investigação retorna gameplayVersion, theoryDraft e result persistido.
  UI ligada: fontes por campo, botão salvar/restaurar rascunho, resultado por campo,
  confirmação final, explicação opcional e bloqueio de formulários encerrados.
  Contrato aceita evidenceIds vazio na v2, serviço mantém mínimo 1 no legado.
  Ainda verificar UI e persistência de ponta a ponta; sem teste com IA real.
- Testes de autorização/isolamento, anexos, confirmações factuais, admissões antigas,
  progressão v2 e legado, gerador/solucionabilidade, rascunho e pontuação.
- Executar typecheck, lint, testes em banco de teste isolado e build.
- Não usar testes mockados como prova da naturalidade da IA real; usuário fará teste manual.

## Verificação mais recente

- 76 testes (24 arquivos) passaram com TEST_DATABASE_URL apontando detetive_test.
- Contrato gameplay-v2 cobre publicação/remapeamento, anexo não descoberto, confronto
  persistido (gateway mockado), isolamento do rascunho, resultado 100 e consulta encerrada.
- Build concluído após integração do formulário; repetir gates ao final dos últimos ajustes.
- Pendências de auditoria: testes específicos de rastreamento/verificador do gateway,
  cobertura de admissões antigas no serviço, UI/estado de rede, validação de novos casos
  contra limites de fontes na teoria. Revisar regras de segredos e confirmações.
