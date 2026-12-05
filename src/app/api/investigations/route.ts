import { NextResponse } from "next/server";
import { getAuthenticatedUserId, getViewerContext } from "@/server/auth/authorization";
import { attachGuestCapability, createGuestCapability } from "@/server/auth/guest-capability";
import { investigationIdSchema } from "@/lib/validation";
import { errorResponse, HttpError } from "@/server/http/errors";
import { createGuestInvestigation, getInvestigationForViewer, getLatestInvestigationForUser, listInvestigationHistory } from "@/server/investigations/investigation-repository";

export async function POST() {
  try {
    const investigation = await createGuestInvestigation();
    const payload = await getInvestigationForViewer(investigation.id, {
      userId: null,
      guestCapability: createGuestCapability(investigation.id),
    });
    const response = NextResponse.json(payload, { status: 201 });
    return attachGuestCapability(response, investigation.id);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function GET(request: Request) {
  try {
    const searchParams = new URL(request.url).searchParams;
    if (searchParams.get("history") === "true") {
      const viewer = await getViewerContext();
      return NextResponse.json({ signedIn: Boolean(viewer.userId), investigations: await listInvestigationHistory(viewer) });
    }
    if (searchParams.get("active") === "true") {
      const userId = await getAuthenticatedUserId();
      if (!userId) return NextResponse.json({ investigation: null });
      const investigation = await getLatestInvestigationForUser(userId);
      return NextResponse.json({ investigation: investigation ? { id: investigation.id, status: investigation.status } : null });
    }

    const investigationId = searchParams.get("investigationId");
    if (!investigationId) return NextResponse.json({ error: { code: "INVALID_REQUEST", message: "Informe uma investigação." } }, { status: 400 });
    if (!investigationIdSchema.safeParse(investigationId).success) throw new HttpError(400, "INVALID_INVESTIGATION_ID", "A investigação informada é inválida.");
    const payload = await getInvestigationForViewer(investigationId, await getViewerContext());
    return NextResponse.json(payload);
  } catch (error) {
    return errorResponse(error);
  }
}
