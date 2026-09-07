import { describe, expect, it } from "vitest";
import { validateDialogueReply } from "@/domain/dialogue/dialogue-validator";

const facts = [{ id: "fact_clock", statement: "O relógio parou às 21:47." }];

describe("validateDialogueReply", () => {
  it("preserva uma fala natural apoiada somente em fatos permitidos", () => {
    const reply = validateDialogueReply({
      answer: "Lembro que o relógio parou exatamente às 21:47.",
      responseStyle: "neutral",
      usedPublicProfileFields: [],
      revealedFactIds: ["fact_clock"],
    }, facts);

    expect(reply.answer).toBe("Lembro que o relógio parou exatamente às 21:47.");
    expect(reply.revealedFactIds).toEqual(["fact_clock"]);
  });

  it("rejeita fatos fora do contexto mesmo quando o modelo os devolve", () => {
    expect(() => validateDialogueReply({ answer: "Eu sei quem fez isso.", responseStyle: "neutral", usedPublicProfileFields: [], revealedFactIds: ["culprit_secret"] }, facts)).toThrow();
  });

  it("rejeita respostas fora do contrato", () => {
    expect(() => validateDialogueReply({ responseStyle: "neutral", revealedFactIds: [] }, facts)).toThrow();
    expect(() => validateDialogueReply({ answer: "Resposta", responseStyle: "neutral", usedPublicProfileFields: [], revealedFactIds: [], extra: true }, facts)).toThrow();
  });

  it("preserva a fala original mesmo quando repetida", () => {
    const repeatedAnswer = "Não me lembro de nada sobre isso agora.";
    const reply = validateDialogueReply({
      answer: repeatedAnswer,
      responseStyle: "evasive",
      usedPublicProfileFields: [],
      revealedFactIds: [],
    }, facts, {
      question: "E do que você lembra?",
      recentAnswers: [repeatedAnswer],
    });

    expect(reply.answer).toBe(repeatedAnswer);
    expect(reply.revealedFactIds).toEqual([]);
  });

  it("não substitui paráfrases por evasivas fixas", () => {
    const reply = validateDialogueReply({
      answer: "Eu não me lembro de nada sobre isso agora.",
      responseStyle: "evasive",
      usedPublicProfileFields: [],
      revealedFactIds: [],
    }, facts, {
      question: "E do que você lembra?",
      recentAnswers: ["Não me lembro de nada sobre isso agora."],
    });

    expect(reply.answer).toBe("Eu não me lembro de nada sobre isso agora.");
  });
});
