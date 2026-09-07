import { NextResponse } from "next/server";
import { investigationIdSchema, notebookEntrySchema } from "@/lib/validation";
import { getViewerContext } from "@/server/auth/authorization";
import { errorResponse, HttpError, readJsonBody } from "@/server/http/errors";
import { addNotebookEntry } from "@/server/investigations/investigation-repository";

export async function POST(request: Request, { params }: { params: Promise<{ investigationId: string }> }) {
  try {
    const payload = notebookEntrySchema.safeParse(await readJsonBody(request));
    if (!payload.success) throw new HttpError(400, "INVALID_NOTEBOOK_ENTRY", "A anotação precisa ter conteúdo válido.");
    const { investigationId } = await params;
    if (!investigationIdSchema.safeParse(investigationId).success) throw new HttpError(400, "INVALID_INVESTIGATION_ID", "A investigação informada é inválida.");
    const entry = await addNotebookEntry(investigationId, await getViewerContext(), payload.data);
    return NextResponse.json({ entry }, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
