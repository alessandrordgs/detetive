import { describe, expect, it } from "vitest";
import { createGuestCapability, hasGuestCapability } from "@/server/auth/guest-capability";

describe("guest investigation capability", () => {
  it("autoriza somente o id para o qual foi assinada", () => {
    const investigationId = crypto.randomUUID();
    const capability = createGuestCapability(investigationId);

    expect(hasGuestCapability(investigationId, capability)).toBe(true);
    expect(hasGuestCapability(crypto.randomUUID(), capability)).toBe(false);
  });

  it("rejeita assinatura adulterada", () => {
    const investigationId = crypto.randomUUID();
    const capability = `${createGuestCapability(investigationId)}x`;

    expect(hasGuestCapability(investigationId, capability)).toBe(false);
  });
});
