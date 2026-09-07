import { describe, expect, it } from "vitest";
import { sceneTemplates } from "@/domain/case/scene-templates";

describe("sceneTemplates", () => {
  it("expõe somente os cinco templates suportados", () => {
    expect(Object.keys(sceneTemplates)).toEqual(["library", "hotel-room", "office", "lobby", "hallway"]);
  });

  it("define hotspots em todos os templates", () => {
    expect(Object.values(sceneTemplates).every((template) => template.hotspots.length >= 5)).toBe(true);
  });
});
