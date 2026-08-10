import test from "node:test";
import assert from "node:assert/strict";
import "../../src/engine/spawn_wave.js";

const { resolveHordeSpawnWave, resolveStandardSpawnWave } = globalThis.OnslaughtSpawnWave;

function idShuffle(items) {
    return [...items];
}

test("standard spawn resolves surge then major spawn and minor spawn", () => {
    const g = {
        turn: 3,
        majorDeck: [
            { k: "spawn", list: [["boy", 1]] },
            { k: "surge", name: "Prepare Positions", text: "text", good: true },
        ],
        majorUsed: [],
        minorDeck: [{ k: "spawn", list: [["boy", 1]] }],
        minorUsed: [],
        bossSpawned: false,
        pendingBonusMinor: false,
        spent: { h1: 2 },
        board: [],
        occupied: [],
    };

    const result = resolveStandardSpawnWave(g, {
        shuffle: idShuffle,
        bosses: [{ id: "warboss" }],
        uid: () => "id-1",
        random: () => 0,
        drawSector: () => "A",
        freeSquare: () => "A-1",
        spawnList: (_g, _list, label) => ({ label, placements: [], skipped: [] }),
    });

    assert.equal(Object.keys(g.spent).length, 0);
    assert.equal(result.groups[0].modifier, true);
    assert.equal(result.groups[1].label, "Major wave");
    assert.equal(result.groups[2].label, "Minor wave");
    assert.equal(result.entries[0], "Turn 3 spawn resolved.");
});

test("standard spawn with empty major deck spawns boss and blocks enemy spawning", () => {
    const g = {
        turn: 5,
        majorDeck: [],
        majorUsed: [],
        minorDeck: [{ k: "spawn", list: [["boy", 1]] }],
        minorUsed: [],
        bossSpawned: false,
        pendingBonusMinor: false,
        spent: {},
        board: [],
        occupied: [],
    };

    const result = resolveStandardSpawnWave(g, {
        shuffle: idShuffle,
        bosses: [{ id: "warboss" }],
        uid: () => "id-1",
        random: () => 0,
        drawSector: () => "C",
        freeSquare: () => null,
        spawnList: (_g, _list, label) => ({ label, placements: [], skipped: [] }),
    });

    assert.equal(g.bossSpawned, true);
    assert.equal(g.board.length, 1);
    assert.equal(g.board[0].sq, "C-1");
    assert.equal(result.groups.length, 1);
    assert.equal(result.groups[0].label, "BOSS — Sector C");
});

test("horde spawn adds second minor wave when escalation 12 is active", () => {
    const g = {
        turn: 8,
        escalations: [12],
        majorDeck: [{ k: "spawn", list: [["boy", 1]] }],
        majorUsed: [],
        minorDeck: [{ k: "spawn", list: [["boy", 1]] }],
        minorUsed: [],
        lastWave: null,
    };

    const labels = [];
    const result = resolveHordeSpawnWave(g, {
        shuffle: idShuffle,
        spawnList: (_g, _list, label) => {
            labels.push(label);
            return { label, placements: [], skipped: [] };
        },
    });

    assert.deepEqual(labels, ["Major wave", "Minor wave", "Endless Waves — second Minor"]);
    assert.equal(result.entries[0], "Turn 8: Major + 2 Minor spawned.");
});
