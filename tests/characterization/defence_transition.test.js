import test from "node:test";
import assert from "node:assert/strict";
import "../../src/engine/defence_transition.js";

const { applyDefenceTransition, applyHeroRegain } = globalThis.OnslaughtDefenceTransition;

const RELICS = [
    { id: "a" },
    { id: "b" },
    { id: "c" },
    { id: "d" },
    { id: "e" },
];

const HEROES = [
    { id: "barachius", wounds: 10 },
    { id: "xacharus", wounds: 10 },
];

const DIFFICULTY = {
    easy: { regain: "All", twists: 2, surges: 1 },
    hard: { regain: "2", twists: 1, surges: 2 },
};

function noShuffle(items) {
    return [...items];
}

test("defence transition counts active objectives before inactive objectives are activated", () => {
    const g = {
        diff: "easy",
        heroes: ["barachius", "xacharus"],
        heroState: {
            barachius: { damage: 9, injured: false },
            xacharus: { damage: 10, injured: true },
        },
        objectives: [
            { n: 1, state: "active" },
            { n: 2, state: "inactive" },
            { n: 3, state: "inactive" },
            { n: 4, state: "idle" },
        ],
        majorDeck: [{ k: "major" }],
        majorUsed: [{ k: "used" }],
        minorDeck: [{ k: "minor" }],
        minorUsed: [{ k: "minor-used" }],
        phase: "assault",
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
        activateInactiveObjectives: (objectives) =>
            objectives.map(o => ({ ...o, state: o.state === "inactive" ? "active" : o.state })),
    });

    assert.equal(summary.active, 1);
    assert.equal(summary.keeper, true);
    assert.equal(summary.reveal, 3);
    assert.equal(summary.keep, 2);
    assert.equal(g.relicOffer.length, 3);
    assert.equal(g.relicKeep, 2);
    assert.equal(g.relicPending, true);
    assert.equal(g.objectives.filter(o => o.state === "inactive").length, 0);
    assert.equal(g.phase, "defence");
    assert.equal(g.turn, 1);
    assert.deepEqual(g.spent, {});
    assert.equal(g.chosen.barachius, "martial");
    assert.equal(g.chosen.xacharus, "martial");
});

test("applyHeroRegain handles numeric regain and clears injured once below wounds", () => {
    const heroState = {
        xacharus: { damage: 10, injured: true },
        barachius: { damage: 1, injured: false },
    };

    applyHeroRegain(heroState, ["xacharus", "barachius"], HEROES, "2");

    assert.equal(heroState.xacharus.damage, 8);
    assert.equal(heroState.xacharus.injured, false);
    assert.equal(heroState.barachius.damage, 0);
    assert.equal(heroState.barachius.injured, false);
});

test("applyHeroRegain with All fully heals everyone", () => {
    const heroState = {
        xacharus: { damage: 6, injured: true },
        barachius: { damage: 3, injured: false },
    };

    applyHeroRegain(heroState, ["xacharus", "barachius"], HEROES, "All");

    assert.equal(heroState.xacharus.damage, 0);
    assert.equal(heroState.xacharus.injured, false);
    assert.equal(heroState.barachius.damage, 0);
    assert.equal(heroState.barachius.injured, false);
});
