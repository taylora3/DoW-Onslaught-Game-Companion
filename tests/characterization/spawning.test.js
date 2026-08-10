import test from "node:test";
import assert from "node:assert/strict";
import "../../src/engine/spawning.js";

const { freeSquare, drawSector, spawnList } = globalThis.OnslaughtSpawning;

const SIDES = {
    I: { sectors: { A: 2, B: 2, C: 2, D: 2 } },
};

const ENEMIES = {
    boy: { name: "Boy", supply: 2 },
};

function idShuffle(items) {
    return [...items];
}

test("freeSquare picks first available square not occupied or taken", () => {
    const g = { side: "I", occupied: ["A-1"] };
    const sq = freeSquare(g, "A", new Set(), { sides: SIDES });
    assert.equal(sq, "A-2");
});

test("drawSector reshuffles used sectors when deck is empty", () => {
    const g = { sectorDeck: [], sectorUsed: ["A", "B"] };
    const s = drawSector(g, { shuffle: idShuffle });

    assert.equal(s, "B");
    assert.deepEqual(g.sectorDeck, ["A"]);
    assert.deepEqual(g.sectorUsed, ["B"]);
});

test("spawnList enforces supply and advances sector once when full", () => {
    const g = {
        side: "I",
        board: [],
        occupied: ["A-1", "A-2"],
        sectorDeck: ["B", "A"],
        sectorUsed: [],
    };

    let id = 0;
    const result = spawnList(g, [["boy", 3]], "Major wave", {
        sides: SIDES,
        enemies: ENEMIES,
        uid: () => `id-${++id}`,
        shuffle: idShuffle,
        countOnBoard: (board, type) => board.filter(e => e.type === type).length,
    });

    assert.equal(result.label, "Major wave — Sector B");
    assert.equal(result.placements.length, 2);
    assert.equal(result.skipped.length, 1);
    assert.equal(result.skipped[0], "Boy");
    assert.deepEqual(g.board.map(e => e.sq), ["B-1", "B-2"]);
});
