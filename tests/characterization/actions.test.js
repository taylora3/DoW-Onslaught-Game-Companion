import test from "node:test";
import assert from "node:assert/strict";
import "../../src/engine/actions.js";

const { destroyOne, addOne, bossWound, heroWound, chooseCard, toggleActivated, toggleSquare, clearSquares } = globalThis.OnslaughtActions;

const ENEMIES = {
    boy: { name: "Boy", supply: 2 },
};

const HEROES = [
    { id: "xacharus", short: "Xacharus", wounds: 10 },
];

test("destroyOne removes last matching board piece and returns message", () => {
    const g = { board: [{ type: "boy" }, { type: "boy" }, { type: "other" }] };
    const msgs = destroyOne(g, "boy", { enemies: ENEMIES });

    assert.equal(g.board.length, 2);
    assert.equal(g.board[0].type, "boy");
    assert.equal(msgs[0], "Boy destroyed.");
});

test("addOne respects supply caps", () => {
    const g = { board: [{ type: "boy" }, { type: "boy" }] };
    const ok = addOne(g, "boy", {
        enemies: ENEMIES,
        uid: () => "id-1",
        countOnBoard: (board, type) => board.filter(e => e.type === type).length,
    });

    assert.equal(ok, false);
    assert.equal(g.board.length, 2);
});

test("bossWound marks boss destroyed and clears board boss pieces", () => {
    const g = {
        boss: { name: "Warboss", damage: 7, wounds: 8 },
        bossDestroyed: false,
        board: [{ type: "boss:warboss" }, { type: "boy" }],
    };

    const msgs = bossWound(g, 1);

    assert.equal(g.boss, null);
    assert.equal(g.bossDestroyed, true);
    assert.deepEqual(g.board, [{ type: "boy" }]);
    assert.equal(msgs[0], "Warboss destroyed — play the turn out; victory is confirmed at end of turn.");
});

test("heroWound toggles injured state with messages", () => {
    const g = { heroState: { xacharus: { damage: 9, injured: false } } };

    const injured = heroWound(g, "xacharus", 1, { heroes: HEROES });
    const healed = heroWound(g, "xacharus", -1, { heroes: HEROES });

    assert.equal(injured[0], "Xacharus is Injured — flip the datacard.");
    assert.equal(healed[0], "Xacharus is no longer Injured.");
});

test("chooseCard tracks special as spent and untoggles selected card", () => {
    const g = { turn: 2, chosen: {}, spent: {} };

    chooseCard(g, "xacharus", "special");
    assert.equal(g.chosen.xacharus, "special");
    assert.equal(g.spent.xacharus, 2);

    chooseCard(g, "xacharus", "special");
    assert.equal(g.chosen.xacharus, undefined);
    assert.equal(g.spent.xacharus, undefined);
});

test("toggleActivated and square toggles are reversible", () => {
    const g = { activated: [], occupied: [] };

    toggleActivated(g, "h:xacharus");
    toggleActivated(g, "h:xacharus");
    toggleSquare(g, "A-1");
    toggleSquare(g, "A-1");

    assert.deepEqual(g.activated, []);
    assert.deepEqual(g.occupied, []);

    const msgs = clearSquares({ occupied: ["A-1"] });
    assert.equal(msgs[0], "Deployment squares cleared.");
});
