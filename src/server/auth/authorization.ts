import { cookies } from "next/headers";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { HttpError } from "@/server/http/errors";
import { GUEST_CAPABILITY_COOKIE, hasGuestCapability } from "@/server/auth/guest-capability";

export type ViewerContext = {
  userId: string | null;
  guestCapability: string | null;
};

type InvestigationOwner = {
  id: string;
  userId: string | null;
};

export async function getAuthenticatedUserId() {
  const session = await auth.api.getSession({ headers: await headers() });
  return session?.user.id ?? null;
}

export async function getViewerContext(): Promise<ViewerContext> {
  const [userId, cookieStore] = await Promise.all([getAuthenticatedUserId(), cookies()]);
  return {
    userId,
    guestCapability: cookieStore.get(GUEST_CAPABILITY_COOKIE)?.value ?? null,
  };
}

export function assertCanAccessInvestigation(investigation: InvestigationOwner, viewer: ViewerContext) {
  const allowed = investigation.userId
    ? investigation.userId === viewer.userId
    : hasGuestCapability(investigation.id, viewer.guestCapability);
  if (!allowed) {
    throw new HttpError(403, "INVESTIGATION_FORBIDDEN", "Esta investigação não está disponível para esta sessão.");
  }
}

export async function requireAuthenticatedUserId() {
  const userId = await getAuthenticatedUserId();
  if (!userId) throw new HttpError(401, "AUTH_REQUIRED", "Entre com Google para salvar sua investigação.");
  return userId;
}
