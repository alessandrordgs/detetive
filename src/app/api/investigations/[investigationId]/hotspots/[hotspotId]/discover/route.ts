import { NextResponse } from "next/server";
import { getViewerContext } from "@/server/auth/authorization";
import { entityIdSchema, investigationIdSchema } from "@/lib/validation";
import { errorResponse, HttpError } from "@/server/http/errors";
import { discoverEvidence } from "@/server/investigations/investigation-repository";

export async function POST(_: Request, { params }: { params: Promise<{ investigationId: string; hotspotId: string }> }) {
  try {
    const { investigationId, hotspotId } = await params;
    if (!investigationIdSchema.safeParse(investigationId).success || !entityIdSchema.safeParse(hotspotId).success) throw new HttpError(400, "INVALID_ENTITY_ID", "A investigação ou ponto informado é inválido.");
    const result = await discoverEvidence(investigationId, hotspotId, await getViewerContext());
    return NextResponse.json(result, { status: result.discovered ? 201 : 200 });
  } catch (error) {
    return errorResponse(error);
  }
}
