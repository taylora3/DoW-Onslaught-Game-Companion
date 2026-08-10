import { describe, expect, it } from "vitest";
import { drawSector, freeSquare, spawnList } from "./spawning";

const SIDES = {
  I: { sectors: { A: 2, B: 2, C: 2, D: 2 } },
};

const ENEMIES = {
  boy: { name: "Boy", supply: 2 },
};

function idShuffle<T>(items: T[]): T[] {
  return [...items];
}

describe("spawning helpers", () => {
  it("freeSquare picks first available square not occupied or taken", () => {
    const g = { side: "I", occupied: ["A-1"], board: [], sectorDeck: [], sectorUsed: [] };
    const sq = freeSquare(g, "A", new Set(), { sides: SIDES });
    expect(sq).toBe("A-2");
  });

  it("drawSector reshuffles used sectors when deck is empty", () => {
    const g = { side: "I", occupied: [], board: [], sectorDeck: [], sectorUsed: ["A", "B"] };
    const s = drawSector(g, { shuffle: idShuffle });

    expect(s).toBe("B");
    expect(g.sectorDeck).toEqual(["A"]);
    expect(g.sectorUsed).toEqual(["B"]);
  });

  it("spawnList enforces supply and advances sector once when full", () => {
    const g = {
      side: "I",
      board: [] as Array<{ id: string; type: string; sq: string }>,
      occupied: ["A-1", "A-2"],
      sectorDeck: ["B", "A"],
      sectorUsed: [] as string[],
    };

    let id = 0;
    const result = spawnList(g, [["boy", 3]], "Major wave", {
      sides: SIDES,
      enemies: ENEMIES,
      uid: () => `id-${++id}`,
      shuffle: idShuffle,
      countOnBoard: (board, type) => board.filter(e => e.type === type).length,
    });

    expect(result.label).toBe("Major wave — Sector B");
    expect(result.placements.length).toBe(2);
    expect(result.skipped.length).toBe(1);
    expect(result.skipped[0]).toBe("Boy");
    expect(g.board.map(e => e.sq)).toEqual(["B-1", "B-2"]);
  });
});
