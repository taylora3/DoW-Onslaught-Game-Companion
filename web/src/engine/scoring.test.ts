import { describe, expect, it } from "vitest";
import { scoreOf, type HeroDefinition, type TierDefinition } from "./scoring";

const HEROES: HeroDefinition[] = [
  { id: "xacharus", wounds: 10 },
  { id: "zaephus", wounds: 10 },
  { id: "barachius", wounds: 10 },
  { id: "aphrael", wounds: 10 }
];

const TIERS: TierDefinition[] = [
  { min: 62, name: "A Mighty Triumph" },
  { min: 45, name: "Crushing Victory" },
  { min: 28, name: "Duty Done" },
  { min: 0, name: "A Costly Victory" }
];

describe("scoreOf", () => {
  it("calculates totals and tier for mixed objective states", () => {
    const g = {
      objectives: [
        { state: "active" as const },
        { state: "active" as const },
        { state: "idle" as const },
        { state: "inactive" as const }
      ],
      heroes: ["xacharus", "zaephus", "barachius", "aphrael"],
      heroState: {
        xacharus: { damage: 0, injured: false },
        zaephus: { damage: 3, injured: false },
        barachius: { damage: 10, injured: true },
        aphrael: { damage: 5, injured: false }
      }
    };

    expect(scoreOf(g, HEROES, TIERS)).toEqual({
      active: 2,
      idle: 1,
      woundPts: 22,
      notInjured: 3,
      total: 61,
      tier: "Crushing Victory"
    });
  });

  it("ignores missing hero and runtime entries safely", () => {
    const g = {
      objectives: [{ state: "inactive" as const }],
      heroes: ["xacharus", "missing"],
      heroState: {
        xacharus: { damage: 2, injured: false }
      }
    };

    const result = scoreOf(g, HEROES, TIERS);
    expect(result.total).toBe(11);
    expect(result.tier).toBe("A Costly Victory");
  });
});
