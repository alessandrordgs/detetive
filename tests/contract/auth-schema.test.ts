import { describe, expect, it } from "vitest";
import { auth } from "@/lib/auth";

describe("Better Auth database contract", () => {
  it("consulta contas pelo provedor e pelo identificador externo", async () => {
    const context = await auth.$context;

    await expect(context.internalAdapter.findAccountByKey({
      providerId: "google",
      accountId: `missing-${crypto.randomUUID()}`,
    })).resolves.toBeNull();
  });
});
