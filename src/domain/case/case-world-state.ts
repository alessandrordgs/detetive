import type { CaseWorldState } from "@/domain/shared/types";

export const FIRST_CASE_ID = "case_hotel_aurora";

function deepFreeze<T>(value: T): T {
  if (value && typeof value === "object" && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const nestedValue of Object.values(value)) deepFreeze(nestedValue);
  }
  return value;
}

export const firstCaseWorldState: CaseWorldState = deepFreeze({
  sceneTemplate: "library",
  victim: {
    id: "victim_ricardo_almeida",
    name: "Ricardo Almeida",
    foundLocation: "biblioteca",
  },
  culpritId: "suspect_clara_almeida",
  motive: "herança",
  method: "estatueta de bronze",
  crimeLocation: "biblioteca",
  timeline: [
    { id: "timeline_2140", time: "21:40", description: "Marcos deixa o hotel." },
    { id: "timeline_2147", time: "21:47", description: "O relógio da biblioteca para." },
    { id: "timeline_2210", time: "22:10", description: "Clara relata ter visto Marcos no corredor." },
  ],
  suspects: [
    { id: "suspect_clara_almeida", name: "Clara Almeida", relationship: "irmã de Ricardo", alibi: "Disse estar no quarto", tone: "reservada e defensiva" },
    { id: "suspect_marcos_silva", name: "Marcos Silva", relationship: "sócio de Ricardo", alibi: "Saiu do hotel às 21:40", tone: "direto, mas inquieto" },
    { id: "suspect_helena_dias", name: "Helena Dias", relationship: "advogada de Ricardo", alibi: "Estava no saguão", tone: "formal e cuidadosa" },
    { id: "suspect_luiz_costa", name: "Luiz Costa", relationship: "gerente do hotel", alibi: "Trabalhava na recepção", tone: "prestativo e nervoso" },
  ],
  facts: [
    { id: "fact_clara_alibi", statement: "Clara afirma que estava sozinha no quarto durante o período do crime.", knownBy: ["suspect_clara_almeida"], disclosure: "open" },
    { id: "fact_clara_clock", statement: "Clara ouviu um ruído vindo da biblioteca pouco antes das 22h.", knownBy: ["suspect_clara_almeida"], evidenceId: "evidence_broken_clock", disclosure: "guarded" },
    { id: "fact_clara_inheritance", statement: "Clara evita falar sobre a recente discussão envolvendo a herança de Ricardo.", knownBy: ["suspect_clara_almeida"], disclosure: "guarded" },
    { id: "fact_clara_saw_marcos", statement: "Clara afirma ter visto Marcos no corredor por volta das 22:10.", knownBy: ["suspect_clara_almeida"], disclosure: "open" },
    { id: "fact_marcos_departure", statement: "Marcos diz que deixou o hotel às 21:40.", knownBy: ["suspect_marcos_silva"], disclosure: "open" },
    { id: "fact_marcos_argument", statement: "Marcos admite que discutiu com Ricardo sobre dinheiro antes do jantar.", knownBy: ["suspect_marcos_silva"], disclosure: "guarded" },
    { id: "fact_helena_lobby", statement: "Helena afirma que permaneceu no saguão aguardando uma ligação.", knownBy: ["suspect_helena_dias"], disclosure: "open" },
    { id: "fact_helena_will", statement: "Helena confirma que Ricardo pretendia revisar o testamento naquela noite.", knownBy: ["suspect_helena_dias"], evidenceId: "evidence_will", disclosure: "guarded" },
    { id: "fact_luiz_reception", statement: "Luiz estava na recepção durante a maior parte da noite.", knownBy: ["suspect_luiz_costa"], disclosure: "open" },
    { id: "fact_luiz_clara", statement: "Luiz viu Clara passar pelo corredor perto das 22h.", knownBy: ["suspect_luiz_costa"], disclosure: "guarded" },
    { id: "fact_luiz_log", statement: "O livro de entradas da recepção registra uma movimentação fora do horário naquela noite, e Luiz pode mostrar o livro.", knownBy: ["suspect_luiz_costa"], evidenceId: "evidence_hotel_log", disclosure: "guarded" },
    { id: "fact_luiz_camera", statement: "A câmera do corredor gravou a noite inteira e Luiz pode liberar o registro para consulta.", knownBy: ["suspect_luiz_costa"], evidenceId: "evidence_camera", disclosure: "guarded" },
    { id: "fact_luiz_statue", statement: "A estatueta de bronze que ficava na biblioteca não está mais no lugar de sempre.", knownBy: ["suspect_luiz_costa"], evidenceId: "evidence_bronze", disclosure: "guarded" },
  ],
  evidences: [
    { id: "evidence_broken_clock", name: "Relógio quebrado", description: "O mecanismo parou às 21:47, travado por um impacto recente.", category: "temporal", decisive: true },
    { id: "evidence_camera", name: "Registro da câmera", description: "A gravação do corredor mostra Marcos deixando o hotel às 21:40 e ninguém mais entrando na biblioteca depois disso.", category: "documentary", decisive: true },
    { id: "evidence_bronze", name: "Fragmento de bronze", description: "Lascas de uma estatueta de bronze junto à janela da biblioteca.", category: "physical", decisive: true },
    { id: "evidence_will", name: "Rascunho de testamento", description: "Um rascunho recente que reduz a parte de Clara na herança de Ricardo.", category: "documentary", decisive: false },
    { id: "evidence_hotel_log", name: "Livro de entradas", description: "A recepção anotou uma movimentação fora do horário perto das 22h.", category: "testimonial", decisive: false },
  ],
  hotspots: [
    { id: "hotspot_clock", label: "Relógio no chão", description: "Algo interrompeu o mecanismo às pressas.", evidenceId: "evidence_broken_clock", position: { x: 22, y: 65 } },
    { id: "hotspot_window", label: "Janela entreaberta", description: "A chuva trouxe marcas para dentro da biblioteca.", evidenceId: "evidence_bronze", position: { x: 72, y: 33 } },
    { id: "hotspot_desk", label: "Mesa de Ricardo", description: "Papéis recentes foram deixados sobre a mesa.", evidenceId: "evidence_will", position: { x: 49, y: 57 } },
    { id: "hotspot_camera", label: "Painel da câmera", description: "O registro do corredor ainda pode ser consultado.", evidenceId: "evidence_camera", position: { x: 83, y: 70 } },
    { id: "hotspot_log", label: "Livro de hóspedes", description: "A recepção registrou uma movimentação fora do horário.", evidenceId: "evidence_hotel_log", position: { x: 35, y: 28 } },
  ],
  theoryOptions: {
    motive: [
      { value: "herança", label: "Herança", requires: [["evidence_will"], ["fact_clara_inheritance"], ["fact_helena_will"]] },
      { value: "vingança profissional", label: "Vingança profissional", requires: [["fact_marcos_argument"]] },
    ],
    method: [
      { value: "estatueta de bronze", label: "Estatueta de bronze", requires: [["evidence_bronze"], ["fact_luiz_statue"]] },
      { value: "veneno", label: "Veneno", requires: [["evidence_hotel_log"]] },
    ],
    crimeLocation: [
      { value: "biblioteca", label: "Biblioteca", requires: [["evidence_broken_clock", "evidence_bronze"]] },
      { value: "saguão", label: "Saguão", requires: [["fact_helena_lobby"]] },
    ],
  },
} as const);

export function publicCaseSummary(worldState: CaseWorldState) {
  return {
    victim: worldState.victim,
    suspects: worldState.suspects.map(({ id, name, relationship, alibi }) => ({ id, name, relationship, alibi })),
    hotspots: worldState.hotspots.map(({ id, label, description, position }) => ({ id, label, description, position })),
  };
}
