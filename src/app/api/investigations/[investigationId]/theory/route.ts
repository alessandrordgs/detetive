import { NextResponse } from "next/server";
import { investigationIdSchema, theorySchema } from "@/lib/validation";
import { getViewerContext } from "@/server/auth/authorization";
import { errorResponse, HttpError, readJsonBody } from "@/server/http/errors";
import { saveTheoryDraft, submitTheory } from "@/domain/theory/theory-service";

export async function PUT(request: Request, { params }: { params: Promise<{ investigationId: string }> }) {
  try {
    const { investigationId } = await params;
    if (!investigationIdSchema.safeParse(investigationId).success) throw new HttpError(400, "INVALID_INVESTIGATION_ID", "A investigação informada é inválida.");
    const draft = await saveTheoryDraft(investigationId, await getViewerContext(), await readJsonBody(request));
    return NextResponse.json({ draft });
  } catch (error) { return errorResponse(error); }
}

export async function POST(request: Request, { params }: { params: Promise<{ investigationId: string }> }) {
  try {
    const payload = theorySchema.safeParse(await readJsonBody(request));
    if (!payload.success) throw new HttpError(400, "INVALID_THEORY", "Preencha todos os campos da teoria e escolha ao menos uma evidência.");
    const { investigationId } = await params;
    if (!investigationIdSchema.safeParse(investigationId).success) throw new HttpError(400, "INVALID_INVESTIGATION_ID", "A investigação informada é inválida.");
    const result = await submitTheory(investigationId, await getViewerContext(), payload.data);
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
