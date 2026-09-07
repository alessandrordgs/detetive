import { describe, expect, it } from "vitest";
import { firstCaseWorldState } from "@/domain/case/case-world-state";
import { validateCaseWorldState } from "@/domain/case/case-validator";
import type { CaseWorldState } from "@/domain/shared/types";

function caseWithout(change: (draft: CaseWorldState) => CaseWorldState) {
  return change(structuredClone(firstCaseWorldState) as CaseWorldState);
}

describe("validateCaseWorldState", () => {
  it("aprova o caso fixo", () => {
    expect(validateCaseWorldState(firstCaseWorldState)).toEqual([]);
  });

  it("recusa evidência que ninguém pode mencionar em depoimento", () => {
    const broken = caseWithout((draft) => ({
      ...draft,
      facts: draft.facts.filter((fact) => fact.evidenceId !== "evidence_hotel_log"),
    }));

    expect(validateCaseWorldState(broken)).toContain(
      'evidência "evidence_hotel_log" não tem nenhum personagem capaz de mencioná-la em depoimento.',
    );
  });

  it("recusa evidência que não aparece em nenhum hotspot", () => {
    const broken = caseWithout((draft) => ({
      ...draft,
      hotspots: draft.hotspots.filter((hotspot) => hotspot.evidenceId !== "evidence_camera"),
    }));

    expect(validateCaseWorldState(broken)).toContain(
      'evidência "evidence_camera" não pode ser encontrada em nenhum hotspot da cena.',
    );
  });

  it("recusa fato atribuído a suspeito inexistente", () => {
    const broken = caseWithout((draft) => ({
      ...draft,
      facts: draft.facts.map((fact) => fact.id === "fact_luiz_camera" ? { ...fact, knownBy: ["suspect_fantasma"] } : fact),
    }));

    expect(validateCaseWorldState(broken)).toContain(
      'fato "fact_luiz_camera" é atribuído ao suspeito inexistente "suspect_fantasma".',
    );
  });

  it("recusa culpado fora da lista de suspeitos", () => {
    const broken = caseWithout((draft) => ({ ...draft, culpritId: "suspect_fantasma" }));

    expect(validateCaseWorldState(broken)).toContain(
      'culpritId "suspect_fantasma" não corresponde a nenhum suspeito.',
    );
  });

  it("recusa campo de teoria sem a resposta correta", () => {
    const broken = caseWithout((draft) => ({
      ...draft,
      theoryOptions: {
        ...draft.theoryOptions,
        motive: [{ value: "vingança", label: "Vingança", requires: [["evidence_will"]] }],
      },
    }));

    expect(validateCaseWorldState(broken)).toContain(
      'o campo de teoria "motive" não oferece a resposta correta "herança".',
    );
  });

  it("recusa destravamento que depende de id inexistente", () => {
    const broken = caseWithout((draft) => ({
      ...draft,
      theoryOptions: {
        ...draft.theoryOptions,
        method: [{ value: "estatueta de bronze", label: "Estatueta de bronze", requires: [["evidence_inexistente"]] }],
      },
    }));

    expect(validateCaseWorldState(broken)).toContain(
      'a opção "estatueta de bronze" de "method" depende de "evidence_inexistente", que não é evidência nem fato do caso.',
    );
  });

  it("recusa opção que referencia um fato oculto", () => {
    const broken = caseWithout((draft) => ({
      ...draft,
      facts: draft.facts.map((fact) => fact.id === "fact_clara_inheritance" ? { ...fact, disclosure: "hidden" } : fact),
    }));

    expect(validateCaseWorldState(broken)).toContain(
      'a opção "herança" de "motive" depende do fato oculto "fact_clara_inheritance".',
    );
  });
});
