import { NextResponse } from "next/server";
import { investigationIdSchema, theorySchema } from "@/lib/validation";
import { getViewerContext } from "@/server/auth/authorization";
import { errorResponse, HttpError, readJsonBody } from "@/server/http/errors";
import { checkTheory } from "@/domain/theory/theory-service";

export async function POST(request: Request, { params }: { params: Promise<{ investigationId: string }> }) {
  try {
    const payload = theorySchema.safeParse(await readJsonBody(request));
    if (!payload.success) throw new HttpError(400, "INVALID_THEORY", "Preencha todos os campos da teoria antes de conferir.");
    const { investigationId } = await params;
    if (!investigationIdSchema.safeParse(investigationId).success) throw new HttpError(400, "INVALID_INVESTIGATION_ID", "A investigação informada é inválida.");
    return NextResponse.json(await checkTheory(investigationId, await getViewerContext(), payload.data));
  } catch (error) {
    return errorResponse(error);
  }
}
