import { createHmac, timingSafeEqual } from "node:crypto";
import type { NextResponse } from "next/server";
import { env } from "@/lib/env";

export const GUEST_CAPABILITY_COOKIE = "detetive.guest-capability";
const GUEST_CAPABILITY_MAX_AGE = 60 * 60 * 24 * 30;

function guestSignature(investigationId: string) {
  return createHmac("sha256", env.BETTER_AUTH_SECRET)
    .update(`guest-investigation:${investigationId}`)
    .digest("base64url");
}

export function createGuestCapability(investigationId: string) {
  return `${investigationId}.${guestSignature(investigationId)}`;
}

export function hasGuestCapability(investigationId: string, capability: string | null) {
  if (!capability) return false;
  const separator = capability.lastIndexOf(".");
  if (separator < 1 || capability.slice(0, separator) !== investigationId) return false;

  const provided = Buffer.from(capability.slice(separator + 1));
  const expected = Buffer.from(guestSignature(investigationId));
  return provided.length === expected.length && timingSafeEqual(provided, expected);
}

function cookieOptions() {
  return {
    httpOnly: true,
    secure: new URL(env.BETTER_AUTH_URL).protocol === "https:",
    sameSite: "lax" as const,
    path: "/",
  };
}

export function attachGuestCapability(response: NextResponse, investigationId: string) {
  response.cookies.set(GUEST_CAPABILITY_COOKIE, createGuestCapability(investigationId), {
    ...cookieOptions(),
    maxAge: GUEST_CAPABILITY_MAX_AGE,
  });
  return response;
}

export function clearGuestCapability(response: NextResponse) {
  response.cookies.set(GUEST_CAPABILITY_COOKIE, "", { ...cookieOptions(), maxAge: 0 });
  return response;
}
