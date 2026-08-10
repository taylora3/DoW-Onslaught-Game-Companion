import { describe, expect, it } from "vitest";
import { resolveEndConditions, type EndCheckGameState } from "./endConditions";

function standardFixture(): EndCheckGameState {
  return {
    mode: "standard",
    phase: "defence",
    turn: 7,
    over: null,
    bossDestroyed: false,
    objectives: [{ state: "active" }, { state: "idle" }, { state: "inactive" }, { state: "inactive" }],
    heroes: ["h1", "h2"],
    heroState: {
      h1: { injured: false },
      h2: { injured: false },
    },
  };
}

describe("resolveEndConditions", () => {
  it("prioritizes all Heroes Injured over Boss destroyed", () => {
    const g = standardFixture();
    g.heroState.h1 = { injured: true };
    g.heroState.h2 = { injured: true };
    g.bossDestroyed = true;

    const result = resolveEndConditions(g, [], {
      scoreOf: () => ({ active: 0, idle: 0, woundPts: 0, notInjured: 0, total: 999, tier: "Never Used" }),
    });

    expect(g.over?.result).toBe("loss");
    expect(result[result.length - 1]).toBe("DEFEAT — all Heroes Injured.");
  });

  it("returns objective-loss in standard defence", () => {
    const g = standardFixture();
    g.objectives = [{ state: "inactive" }, { state: "inactive" }, { state: "inactive" }, { state: "inactive" }];

    const result = resolveEndConditions(g);

    expect(g.over?.result).toBe("loss");
    expect(result[result.length - 1]).toBe("DEFEAT — all objectives inactive.");
  });

  it("returns boss-win in standard defence", () => {
    const g = standardFixture();
    g.bossDestroyed = true;

    const result = resolveEndConditions(g, [], {
      scoreOf: () => ({ active: 2, idle: 1, woundPts: 22, notInjured: 3, total: 61, tier: "Crushing Victory" }),
    });

    expect(g.over?.result).toBe("win");
    if (g.over?.result === "win") {
      expect(g.over.score?.total).toBe(61);
    }
    expect(result[result.length - 1]).toBe("VICTORY — 61 points, Crushing Victory.");
  });

  it("tracks horde best turn via injected persistence", () => {
    const g: EndCheckGameState = {
      mode: "horde",
      phase: "defence",
      turn: 11,
      over: null,
      objectives: [{ state: "active" }],
      heroes: ["h1", "h2"],
      heroState: { h1: { injured: true }, h2: { injured: true } },
    };

    let best = 9;
    const result = resolveEndConditions(g, [], {
      readHordeBest: () => best,
      writeHordeBest: (v) => {
        best = v;
      },
    });

    expect(g.over?.result).toBe("horde");
    if (g.over?.result === "horde") {
      expect(g.over.best).toBe(11);
    }
    expect(best).toBe(11);
    expect(result[result.length - 1]).toBe("HORDE ENDED — 11 turns survived.");
  });
});
