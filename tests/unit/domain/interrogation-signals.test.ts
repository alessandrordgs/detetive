import { describe, expect, it } from "vitest";
import { annotateTurns, suspectLeads } from "@/domain/dialogue/interrogation-signals";
import type { CaseWorldState } from "@/domain/shared/types";

const world = {
  suspects: [{ id: "s1" }, { id: "s2" }, { id: "s3" }],
  facts: [
    { id: "f1", statement: "", knownBy: ["s1"], disclosure: "open" },
    { id: "f2", statement: "", knownBy: ["s2"], disclosure: "guarded" },
    { id: "f3", statement: "", knownBy: ["s3"], disclosure: "open", source: { type: "evidence", referenceId: "e1" } },
  ],
  lies: [{ id: "l1", suspectId: "s1", statement: "", contradictedByEvidenceIds: ["e2"], contradictedByFactIds: [] }],
} as unknown as CaseWorldState;

const turn = (suspectId: string, revealedFactIds: string[] = [], extra: { confrontedLieIds?: string[]; presentedEvidenceIds?: string[]; statedLieIds?: string[] } = {}) => ({
  suspectId, revealedFactIds, confrontedLieIds: extra.confrontedLieIds ?? [], presentedEvidenceIds: extra.presentedEvidenceIds ?? [], statedLieIds: extra.statedLieIds ?? [],
});

describe("suspectLeads", () => {
  it("diz se ainda há o que contar, se algo está escondido ou se acabou", () => {
    expect(suspectLeads(world, [], [])).toEqual({ s1: "more", s2: "hiding", s3: "more" });
    expect(suspectLeads(world, [turn("s1", ["f1"])], ["e1"])).toEqual({ s1: "done", s2: "hiding", s3: "done" });
    expect(suspectLeads(world, [turn("s1", ["f1"], { statedLieIds: ["l1"] })], [])).toMatchObject({ s1: "hiding" });
    expect(suspectLeads(world, [turn("s1", ["f1"])], ["e2"])).toMatchObject({ s1: "hiding" });
    expect(suspectLeads(world, [turn("s1", ["f1"]), turn("s1", [], { confrontedLieIds: ["l1"] }), turn("s2", ["f2"])], [])).toMatchObject({ s1: "done", s2: "done" });
  });
});

describe("annotateTurns", () => {
  it("separa fato novo de repetido e mostra o efeito da prova", () => {
    const signals = annotateTurns(world, [
      turn("s1", ["f1"]),
      turn("s1", ["f1"]),
      turn("s2", [], { presentedEvidenceIds: ["e9"] }),
      turn("s2", ["f2"], { presentedEvidenceIds: ["e2"] }),
      turn("s1", [], { presentedEvidenceIds: ["e2"], confrontedLieIds: ["l1"] }),
    ]);
    expect(signals).toEqual([
      { factStatus: "new", evidenceOutcome: null },
      { factStatus: "repeated", evidenceOutcome: null },
      { factStatus: null, evidenceOutcome: "none" },
      { factStatus: "new", evidenceOutcome: "effect" },
      { factStatus: null, evidenceOutcome: "contradiction" },
    ]);
  });
});
