import { z } from "zod";
import { HttpError } from "@/server/http/errors";

export const dialogueSelectionSchema = z.object({
  answer: z.string().trim().min(1).max(500),
  responseStyle: z.enum(["neutral", "defensive", "irritated", "evasive"]),
  usedPublicProfileFields: z.array(z.enum(["relationship", "alibi"])).max(2),
  revealedFactIds: z.array(z.string().min(1).max(100)).max(2),
  statedLieIds: z.array(z.string().min(1).max(100)).max(2).optional(),
}).strict();

export type DialogueSelection = z.infer<typeof dialogueSelectionSchema>;

type DialogueValidationContext = {
  question?: string;
  recentAnswers?: readonly string[];
};

export function validateDialogueReply(
  reply: unknown,
  allowedFacts: readonly { id: string; statement: string }[],
  _context: DialogueValidationContext = {},
) {
  // Historical context must not replace a valid confirmation with a canned reply.
  void _context;
  const parsed = dialogueSelectionSchema.safeParse(reply);
  if (!parsed.success) throw new HttpError(409, "DIALOGUE_INVALID", "A resposta do depoimento não pôde ser validada.");

  const allowedFactIds = allowedFacts.map((fact) => fact.id);
  if (parsed.data.revealedFactIds.some((factId) => !allowedFactIds.includes(factId))) {
    throw new HttpError(409, "DIALOGUE_FORBIDDEN_FACT", "A resposta tentou revelar uma informação não autorizada.");
  }
  const revealedFactIds = [...new Set(parsed.data.revealedFactIds)];
  const answer = parsed.data.answer.trim().replace(/\s+/g, " ");
  return { answer: answer.slice(0, 500), revealedFactIds };
}
