import { describe, expect, it } from "vitest";
import { addOne, bossWound, chooseCard, clearSquares, destroyOne, heroWound, toggleActivated, toggleSquare } from "./actions";
import type { ActionsGameState } from "./actions";

const ENEMIES = {
  boy: { name: "Boy", supply: 2 },
};

const HEROES = [
  { id: "xacharus", short: "Xacharus", wounds: 10 },
];

describe("actions engine", () => {
  it("destroyOne removes last matching board piece and returns message", () => {
    const g: ActionsGameState = {
      turn: 1,
      board: [{ type: "boy" }, { type: "boy" }, { type: "other" }],
      boss: null,
      bossDestroyed: false,
      heroState: {},
      chosen: {},
      spent: {},
      activated: [],
      occupied: [],
    };

    const msgs = destroyOne(g, "boy", { enemies: ENEMIES });
    expect(g.board.length).toBe(2);
    expect(g.board[0].type).toBe("boy");
    expect(msgs[0]).toBe("Boy destroyed.");
  });

  it("addOne respects supply caps", () => {
    const g: ActionsGameState = {
      turn: 1,
      board: [{ type: "boy" }, { type: "boy" }],
      boss: null,
      bossDestroyed: false,
      heroState: {},
      chosen: {},
      spent: {},
      activated: [],
      occupied: [],
    };

    const ok = addOne(g, "boy", {
      enemies: ENEMIES,
      uid: () => "id-1",
      countOnBoard: (board, type) => board.filter(e => e.type === type).length,
    });

    expect(ok).toBe(false);
    expect(g.board.length).toBe(2);
  });

  it("bossWound marks boss destroyed and clears board boss pieces", () => {
    const g: ActionsGameState = {
      turn: 1,
      boss: { name: "Warboss", damage: 7, wounds: 8 },
      bossDestroyed: false,
      board: [{ type: "boss:warboss" }, { type: "boy" }],
      heroState: {},
      chosen: {},
      spent: {},
      activated: [],
      occupied: [],
    };

    const msgs = bossWound(g, 1);
    expect(g.boss).toBe(null);
    expect(g.bossDestroyed).toBe(true);
    expect(g.board).toEqual([{ type: "boy" }]);
    expect(msgs[0]).toBe("Warboss destroyed — play the turn out; victory is confirmed at end of turn.");
  });

  it("heroWound toggles injured state with messages", () => {
    const g: ActionsGameState = {
      turn: 1,
      board: [],
      boss: null,
      bossDestroyed: false,
      heroState: { xacharus: { damage: 9, injured: false } },
      chosen: {},
      spent: {},
      activated: [],
      occupied: [],
    };

    const injured = heroWound(g, "xacharus", 1, { heroes: HEROES });
    const healed = heroWound(g, "xacharus", -1, { heroes: HEROES });

    expect(injured[0]).toBe("Xacharus is Injured — flip the datacard.");
    expect(healed[0]).toBe("Xacharus is no longer Injured.");
  });

  it("chooseCard tracks special as spent and untoggles selected card", () => {
    const g: ActionsGameState = {
      turn: 2,
      board: [],
      boss: null,
      bossDestroyed: false,
      heroState: {},
      chosen: {},
      spent: {},
      activated: [],
      occupied: [],
    };

    chooseCard(g, "xacharus", "special");
    expect(g.chosen.xacharus).toBe("special");
    expect(g.spent.xacharus).toBe(2);

    chooseCard(g, "xacharus", "special");
    expect(g.chosen.xacharus).toBeUndefined();
    expect(g.spent.xacharus).toBeUndefined();
  });

  it("toggleActivated and square toggles are reversible", () => {
    const g: ActionsGameState = {
      turn: 1,
      board: [],
      boss: null,
      bossDestroyed: false,
      heroState: {},
      chosen: {},
      spent: {},
      activated: [],
      occupied: [],
    };

    toggleActivated(g, "h:xacharus");
    toggleActivated(g, "h:xacharus");
    toggleSquare(g, "A-1");
    toggleSquare(g, "A-1");

    expect(g.activated).toEqual([]);
    expect(g.occupied).toEqual([]);

    const msgs = clearSquares(g);
    expect(msgs[0]).toBe("Deployment squares cleared.");
  });
});
