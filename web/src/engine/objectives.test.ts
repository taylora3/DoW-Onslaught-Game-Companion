import { describe, expect, it } from "vitest";
import { activateInactiveObjectives, applyObjectiveStep, nextObjectiveState } from "./objectives";

describe("objective transitions", () => {
  it("assault transitions only between inactive and active", () => {
    expect(nextObjectiveState("inactive", "assault", +1)).toBe("active");
    expect(nextObjectiveState("idle", "assault", +1)).toBe("active");
    expect(nextObjectiveState("active", "assault", -1)).toBe("inactive");
    expect(nextObjectiveState("idle", "assault", -1)).toBe("inactive");
  });

  it("defence transitions through idle and clamps at bounds", () => {
    expect(nextObjectiveState("inactive", "defence", +1)).toBe("idle");
    expect(nextObjectiveState("idle", "defence", +1)).toBe("active");
    expect(nextObjectiveState("active", "defence", +1)).toBe("active");
    expect(nextObjectiveState("active", "defence", -1)).toBe("idle");
    expect(nextObjectiveState("idle", "defence", -1)).toBe("inactive");
    expect(nextObjectiveState("inactive", "defence", -1)).toBe("inactive");
  });

  it("updates only targeted objective", () => {
    const input = [
      { n: 1, state: "inactive" as const },
      { n: 2, state: "idle" as const },
      { n: 3, state: "active" as const },
    ];

    const next = applyObjectiveStep(input, 2, "defence", +1);

    expect(next[0].state).toBe("inactive");
    expect(next[1].state).toBe("active");
    expect(next[2].state).toBe("active");
  });

  it("activates only inactive objectives", () => {
    const input = [
      { n: 1, state: "inactive" as const },
      { n: 2, state: "idle" as const },
      { n: 3, state: "active" as const },
    ];

    const next = activateInactiveObjectives(input);

    expect(next[0].state).toBe("active");
    expect(next[1].state).toBe("idle");
    expect(next[2].state).toBe("active");
  });
});
