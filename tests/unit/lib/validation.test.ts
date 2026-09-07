import { describe, expect, it } from "vitest";
import { questionSchema, theorySchema } from "@/lib/validation";

describe("questionSchema", () => {
  it("aceita perguntas antigas sem anexos", () => {
    expect(questionSchema.parse({ question: "Onde estava?" }).presentedEvidenceIds).toEqual([]);
  });
  it("limita provas anexadas e rejeita duplicação", () => {
    expect(questionSchema.safeParse({ question: "Explique", presentedEvidenceIds: ["a", "a"] }).success).toBe(false);
    expect(questionSchema.safeParse({ question: "Explique", presentedEvidenceIds: ["a", "b", "c"] }).success).toBe(false);
  });
});

describe("theorySchema", () => {
  it("rejeita evidências duplicadas", () => {
    const result = theorySchema.safeParse({
      suspectId: "suspect-1",
      motive: "motivo",
      method: "método",
      crimeLocation: "local",
      evidenceIds: ["evidence-1", "evidence-1"],
    });

    expect(result.success).toBe(false);
  });
});
