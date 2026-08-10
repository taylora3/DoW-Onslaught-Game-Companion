import { describe, expect, it } from "vitest";
import { resolveHordeSpawnWave, resolveStandardSpawnWave } from "./spawnWave";

const BOY_ONE: [string, number] = ["boy", 1];

function idShuffle<T>(items: T[]): T[] {
  return [...items];
}

describe("spawn wave orchestration", () => {
  it("standard spawn resolves surge then major spawn and minor spawn", () => {
    const g = {
      side: "I",
      turn: 3,
      majorDeck: [
        { k: "spawn", list: [BOY_ONE] },
        { k: "surge", name: "Prepare Positions", text: "text", good: true },
      ],
      majorUsed: [] as Array<{ k: string; list?: Array<[string, number]> }> ,
      minorDeck: [{ k: "spawn", list: [BOY_ONE] }],
      minorUsed: [] as Array<{ k: string; list?: Array<[string, number]> }> ,
      sectorDeck: ["A", "B"],
      sectorUsed: [],
      bossSpawned: false,
      pendingBonusMinor: false,
      spent: { h1: 2 },
      board: [] as Array<{ id: string; type: string; sq: string }>,
      occupied: [] as string[],
      lastWave: null,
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

    expect(Object.keys(g.spent).length).toBe(0);
    expect((result.groups[0] as Record<string, unknown>).modifier).toBe(true);
    expect((result.groups[1] as Record<string, unknown>).label).toBe("Major wave");
    expect((result.groups[2] as Record<string, unknown>).label).toBe("Minor wave");
    expect(result.entries[0]).toBe("Turn 3 spawn resolved.");
  });

  it("standard spawn with empty major deck spawns boss and blocks enemy spawning", () => {
    const g = {
      side: "I",
      turn: 5,
      majorDeck: [] as Array<{ k: string; list?: Array<[string, number]> }> ,
      majorUsed: [] as Array<{ k: string; list?: Array<[string, number]> }> ,
      minorDeck: [{ k: "spawn", list: [BOY_ONE] }],
      minorUsed: [] as Array<{ k: string; list?: Array<[string, number]> }> ,
      sectorDeck: ["C"],
      sectorUsed: [],
      bossSpawned: false,
      pendingBonusMinor: false,
      spent: {},
      board: [] as Array<{ id: string; type: string; sq: string }>,
      occupied: [] as string[],
      lastWave: null,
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

    expect(g.bossSpawned).toBe(true);
    expect(g.board.length).toBe(1);
    expect(g.board[0].sq).toBe("C-1");
    expect(result.groups.length).toBe(1);
    expect((result.groups[0] as Record<string, unknown>).label).toBe("BOSS — Sector C");
  });

  it("horde spawn adds second minor wave when escalation 12 is active", () => {
    const g = {
      side: "I",
      turn: 8,
      escalations: [12],
      majorDeck: [{ k: "spawn", list: [BOY_ONE] }],
      majorUsed: [] as Array<{ k: string; list?: Array<[string, number]> }> ,
      minorDeck: [{ k: "spawn", list: [BOY_ONE] }],
      minorUsed: [] as Array<{ k: string; list?: Array<[string, number]> }> ,
      sectorDeck: ["A", "B"],
      sectorUsed: [],
      bossSpawned: false,
      pendingBonusMinor: false,
      spent: {},
      board: [] as Array<{ id: string; type: string; sq: string }>,
      occupied: [] as string[],
      lastWave: null,
    };

    const labels: string[] = [];
    const result = resolveHordeSpawnWave(g, {
      shuffle: idShuffle,
      spawnList: (_g, _list, label) => {
        labels.push(label);
        return { label, placements: [], skipped: [] };
      },
    });

    expect(labels).toEqual(["Major wave", "Minor wave", "Endless Waves — second Minor"]);
    expect(result.entries[0]).toBe("Turn 8: Major + 2 Minor spawned.");
  });
});
