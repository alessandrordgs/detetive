import { describe, expect, it } from "vitest";
import { firstCaseWorldState } from "@/domain/case/case-world-state";
import { proveConfrontation } from "@/domain/dialogue/confrontation";

describe("proven confrontation", () => {
  const world = { ...firstCaseWorldState, gameplayVersion: 2 as const, lies: [{ id: "lie", suspectId: "suspect", statement: "Nunca entrei na sala.", contradictedByEvidenceIds: ["photo"], contradictedByFactIds: ["time"] }] };
  it("exige fala registrada e todas as fontes de refutação", () => {
    expect(proveConfrontation(world, "suspect", ["lie"], ["photo"], ["time"])).toEqual(["lie"]);
    expect(proveConfrontation(world, "suspect", ["lie"], ["unrelated"], ["time"])).toEqual([]);
    expect(proveConfrontation(world, "suspect", ["lie"], ["photo"], [])).toEqual([]);
    expect(proveConfrontation(world, "another", ["lie"], ["photo"], ["time"])).toEqual([]);
    expect(proveConfrontation(world, "suspect", [], ["photo"], ["time"])).toEqual([]);
  });
});
