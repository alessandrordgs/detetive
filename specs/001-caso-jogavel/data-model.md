# Data Model: Primeiro Caso Jogável

## Case

Representa o caso persistido e sua identidade pública.

Campos: `id`, `title`, `briefing`, `status`, `sceneAsset` e `worldState`.

`title`, `briefing`, `status` e `sceneAsset` podem ser exibidos conforme o estado da
investigação. `worldState` é protegido e não é retornado diretamente à cliente.

## CaseWorldState

Snapshot imutável da verdade do caso: vítima, culpado, motivo, método, local, timeline,
suspeitos, evidências, hotspots e regras de avaliação. Nunca é retornado diretamente à
cliente.

O estado inclui `sceneTemplate`, que referencia uma cena SVG permitida, e `hotspots`.
Cada hotspot possui um identificador semântico, posição, descrição pública e uma evidência
autorizada. A IA não pode criar SVG, coordenadas ou hotspots arbitrários.

Templates iniciais permitidos: `library`, `hotel-room`, `office`, `lobby` e `hallway`.
Casos com template não suportado, hotspot inexistente ou associação incompatível entre
evidência e hotspot devem ser rejeitados antes de ficarem disponíveis para jogar.

## Suspect

`id`, `caseId`, `name`, `relationship`, `personality`, `knowledge`, `secrets`, `lies`,
`alibi` e `portraitAsset`. O conhecimento e os segredos só entram no contexto do
respectivo suspeito.

## Evidence

`id`, `caseId`, `name`, `description`, `category`, `relevance`, `relatedCharacterIds` e
`decisive`. A jogadora só pode selecionar evidências descobertas.

## Hotspot

`id`, `caseId`, `label`, `position`, `evidenceId` opcional e `unlockedBy`. O label é
obrigatório para acessibilidade e a posição deve ser responsiva.

## Investigation

`id`, `caseId`, `userId` opcional enquanto convidada, `status`,
`discoveredEvidenceIds`, `unlockedHotspotIds`, `startedAt` e `updatedAt`.

Estados: `active`, `submitted`, `resolved` e `abandoned`. O estado da investigação nunca
altera o `CaseWorldState`.

## Dialogue

`id`, `investigationId`, `suspectId`, `question`, `answer`, `revealedFactIds` e
`createdAt`. Perguntas vazias são rejeitadas; respostas são persistidas apenas depois de
validadas.

## NotebookEntry

`id`, `investigationId`, `type`, `content`, `relatedEntityIds` e `source`. Types:
`note`, `timeline` e `contradiction`; source: `player` ou `system`.

## Theory

`id`, `investigationId`, `suspectId`, `motive`, `method`, `location`, `evidenceIds` e
`explanation` opcional. Todos os campos estruturados são validados contra o caso.

## Result

`theoryId`, `score`, `correctFields`, `decisiveEvidenceIds`, `reconstruction` e
`classification`. A avaliação usa somente o World State do servidor.

## Security Invariants

1. World State, culpado e fatos ocultos nunca aparecem em respostas da investigação.
2. Usuárias só acessam investigações vinculadas à própria sessão.
3. A teoria só aceita suspeitos, opções e evidências pertencentes ao caso.
4. A avaliação não confia em valores calculados pela cliente.
