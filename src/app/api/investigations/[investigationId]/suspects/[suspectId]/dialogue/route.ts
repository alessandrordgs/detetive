import { NextResponse } from "next/server";
import { entityIdSchema, investigationIdSchema, questionSchema } from "@/lib/validation";
import { getViewerContext } from "@/server/auth/authorization";
import { interrogateSuspect } from "@/domain/dialogue/dialogue-service";
import { errorResponse, HttpError, readJsonBody } from "@/server/http/errors";

// Two drafts and two verifications fit in the gateway's 100 s deadline, plus database work.
export const maxDuration = 120;
import { requestNetworkSubject } from "@/server/security/rate-limit";

export async function POST(request: Request, { params }: { params: Promise<{ investigationId: string; suspectId: string }> }) {
  try {
    const payload = questionSchema.safeParse(await readJsonBody(request));
    if (!payload.success) throw new HttpError(400, "INVALID_QUESTION", "Escreva uma pergunta antes de interrogar.");
    const { investigationId, suspectId } = await params;
    if (!investigationIdSchema.safeParse(investigationId).success || !entityIdSchema.safeParse(suspectId).success) throw new HttpError(400, "INVALID_ENTITY_ID", "A investigação ou pessoa informada é inválida.");
    const viewer = await getViewerContext();
    const dialogue = await interrogateSuspect(investigationId, suspectId, payload.data.question, viewer, requestNetworkSubject(request), payload.data);
    return NextResponse.json({ dialogue: { id: dialogue.id, suspectId: dialogue.suspectId, question: dialogue.question, answer: dialogue.answer, presentedEvidenceIds: dialogue.presentedEvidenceIds, confrontedDialogueId: dialogue.confrontedDialogueId, responseStyle: dialogue.responseStyle, confrontationProven: dialogue.confrontedLieIds.length > 0 } }, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
