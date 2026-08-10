import { describe, expect, it } from "vitest";
import { applyDefenceTransition, applyHeroRegain } from "./defenceTransition";

const RELICS = [{ id: "a" }, { id: "b" }, { id: "c" }, { id: "d" }, { id: "e" }];
const HEROES = [{ id: "barachius", wounds: 10 }, { id: "xacharus", wounds: 10 }];
const DIFFICULTY = {
  easy: { regain: "All", twists: 2, surges: 1 },
  hard: { regain: "2", twists: 1, surges: 2 },
};

function noShuffle<T>(items: T[]): T[] {
  return [...items];
}

describe("defence transition", () => {
  it("counts active objectives before activating inactive and computes relic recovery", () => {
    const g = {
      diff: "easy",
      heroes: ["barachius", "xacharus"],
      heroState: {
        barachius: { damage: 9, injured: false },
        xacharus: { damage: 10, injured: true },
      },
      objectives: [
        { n: 1, state: "active" as const },
        { n: 2, state: "inactive" as const },
        { n: 3, state: "inactive" as const },
        { n: 4, state: "idle" as const },
      ],
      majorDeck: [{ k: "major" }],
      majorUsed: [{ k: "used" }],
      minorDeck: [{ k: "minor" }],
      minorUsed: [{ k: "minor-used" }],
      phase: "assault" as const,
      turn: 5,
      step: 2,
      activated: ["x"],
      spent: { barachius: 3 },
      chosen: { barachius: "special", xacharus: "ceramite" },
      lastWave: { title: "old" },
      setupWave: { title: "old" },
      occupied: ["A1"],
      relicOffer: [],
      relicSelected: [],
      relicKeep: 0,
      relicPending: false,
    };

    const summary = applyDefenceTransition(g, {
      difficulty: DIFFICULTY,
      twists: [{ id: "t1" }, { id: "t2" }],
      surge: { id: "s1" },
      relics: RELICS,
      heroes: HEROES,
      shuffle: noShuffle,
      activateInactiveObjectives: objectives =>
        objectives.map(o => ({ ...o, state: o.state === "inactive" ? "active" : o.state })),
    });

    expect(summary.active).toBe(1);
    expect(summary.keeper).toBe(true);
    expect(summary.reveal).toBe(3);
    expect(summary.keep).toBe(2);
    expect(g.relicOffer.length).toBe(3);
    expect(g.relicKeep).toBe(2);
    expect(g.relicPending).toBe(true);
    expect(g.objectives.filter(o => o.state === "inactive").length).toBe(0);
    expect(g.phase).toBe("defence");
    expect(g.turn).toBe(1);
    expect(g.spent).toEqual({});
    expect(g.chosen.barachius).toBe("martial");
    expect(g.chosen.xacharus).toBe("martial");
  });

  it("applyHeroRegain handles numeric regain and clears injured when below wounds", () => {
    const heroState = {
      xacharus: { damage: 10, injured: true },
      barachius: { damage: 1, injured: false },
    };

    applyHeroRegain(heroState, ["xacharus", "barachius"], HEROES, "2");

    expect(heroState.xacharus.damage).toBe(8);
    expect(heroState.xacharus.injured).toBe(false);
    expect(heroState.barachius.damage).toBe(0);
    expect(heroState.barachius.injured).toBe(false);
  });

  it("applyHeroRegain with All fully heals the squad", () => {
    const heroState = {
      xacharus: { damage: 6, injured: true },
      barachius: { damage: 3, injured: false },
    };

    applyHeroRegain(heroState, ["xacharus", "barachius"], HEROES, "All");

    expect(heroState.xacharus.damage).toBe(0);
    expect(heroState.xacharus.injured).toBe(false);
    expect(heroState.barachius.damage).toBe(0);
    expect(heroState.barachius.injured).toBe(false);
  });
});
