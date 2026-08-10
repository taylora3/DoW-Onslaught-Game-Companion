import test from "node:test";
import assert from "node:assert/strict";
import "../../src/engine/end_conditions.js";

const { resolveEndConditions } = globalThis.OnslaughtEndConditions;

function standardFixture() {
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

test("all Heroes Injured check wins priority over Boss destroyed", () => {
    const g = standardFixture();
    g.heroState.h1.injured = true;
    g.heroState.h2.injured = true;
    g.bossDestroyed = true;

    const result = resolveEndConditions(g, [], {
        scoreOf: () => ({ total: 999, tier: "Never Used" }),
    });

    assert.equal(g.over.result, "loss");
    assert.equal(result.at(-1), "DEFEAT — all Heroes Injured.");
});

test("all objectives inactive causes defence loss in standard mode", () => {
    const g = standardFixture();
    g.objectives = [{ state: "inactive" }, { state: "inactive" }, { state: "inactive" }, { state: "inactive" }];

    const result = resolveEndConditions(g, []);

    assert.equal(g.over.result, "loss");
    assert.equal(result.at(-1), "DEFEAT — all objectives inactive.");
});

test("boss destroyed causes win in standard defence", () => {
    const g = standardFixture();
    g.bossDestroyed = true;

    const result = resolveEndConditions(g, [], {
        scoreOf: () => ({ total: 61, tier: "Crushing Victory" }),
    });

    assert.equal(g.over.result, "win");
    assert.equal(g.over.score.total, 61);
    assert.equal(result.at(-1), "VICTORY — 61 points, Crushing Victory.");
});

test("horde defeat persists best turns through injected storage functions", () => {
    const g = {
        mode: "horde",
        phase: "defence",
        turn: 11,
        over: null,
        bossDestroyed: false,
        objectives: [{ state: "active" }],
        heroes: ["h1", "h2"],
        heroState: {
            h1: { injured: true },
            h2: { injured: true },
        },
    };

    let persistedBest = 9;
    const result = resolveEndConditions(g, [], {
        readHordeBest: () => persistedBest,
        writeHordeBest: (v) => {
            persistedBest = v;
        },
    });

    assert.equal(g.over.result, "horde");
    assert.equal(g.over.best, 11);
    assert.equal(persistedBest, 11);
    assert.equal(result.at(-1), "HORDE ENDED — 11 turns survived.");
});
