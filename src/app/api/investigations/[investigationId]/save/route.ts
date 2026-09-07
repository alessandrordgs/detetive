import { NextResponse } from "next/server";
import { getViewerContext } from "@/server/auth/authorization";
import { clearGuestCapability } from "@/server/auth/guest-capability";
import { investigationIdSchema } from "@/lib/validation";
import { errorResponse, HttpError } from "@/server/http/errors";
import { saveGuestInvestigation } from "@/server/investigations/investigation-repository";

export async function POST(_: Request, { params }: { params: Promise<{ investigationId: string }> }) {
  try {
    const viewer = await getViewerContext();
    const { investigationId } = await params;
    if (!investigationIdSchema.safeParse(investigationId).success) throw new HttpError(400, "INVALID_INVESTIGATION_ID", "A investigação informada é inválida.");
    const investigation = await saveGuestInvestigation(investigationId, viewer);
    return clearGuestCapability(NextResponse.json({ investigationId: investigation.id, status: investigation.status, saved: true }));
  } catch (error) {
    return errorResponse(error);
  }
}
