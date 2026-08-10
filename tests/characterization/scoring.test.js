import test from "node:test";
import assert from "node:assert/strict";
import "../../src/engine/scoring.js";

const { scoreOf } = globalThis.OnslaughtScoring;

const HEROES = [
    { id: "xacharus", wounds: 10 },
    { id: "zaephus", wounds: 10 },
    { id: "barachius", wounds: 10 },
    { id: "aphrael", wounds: 10 },
];

const TIERS = [
    { min: 62, name: "A Mighty Triumph" },
    { min: 45, name: "Crushing Victory" },
    { min: 28, name: "Duty Done" },
    { min: 0, name: "A Costly Victory" },
];

test("scoreOf calculates totals and tier for mixed objective states", () => {
    const g = {
        objectives: [
            { state: "active" },
            { state: "active" },
            { state: "idle" },
            { state: "inactive" },
        ],
        heroes: ["xacharus", "zaephus", "barachius", "aphrael"],
        heroState: {
            xacharus: { damage: 0, injured: false },
            zaephus: { damage: 3, injured: false },
            barachius: { damage: 10, injured: true },
            aphrael: { damage: 5, injured: false },
        },
    };

    const result = scoreOf(g, HEROES, TIERS);

    assert.deepEqual(result, {
        active: 2,
        idle: 1,
        woundPts: 22,
        notInjured: 3,
        total: 61,
        tier: "Crushing Victory",
    });
});

test("scoreOf ignores missing hero and state entries safely", () => {
    const g = {
        objectives: [{ state: "inactive" }],
        heroes: ["xacharus", "missing"],
        heroState: {
            xacharus: { damage: 2, injured: false },
        },
    };

    const result = scoreOf(g, HEROES, TIERS);

    assert.equal(result.total, 11);
    assert.equal(result.tier, "A Costly Victory");
});
