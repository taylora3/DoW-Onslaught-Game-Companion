import type { ActionsGameState } from "../engine/actions";
import type { EndResult } from "../engine/endConditions";
import { DIFFICULTY, HEROES, type DifficultyKey, type SideKey, type WarbandKey } from "./data";

export type GameMode = "standard" | "horde";
export type Phase = "assault" | "defence";

export interface RunnerState extends ActionsGameState {
  side: SideKey;
  warband: WarbandKey;
  diff: DifficultyKey;
  mode: GameMode;
  heroes: string[];
  board: Array<{ id: string; type: string; sq: string }>;
  phase: Phase;
  step: number;
  objectives: Array<{ n: number; state: "active" | "idle" | "inactive" }>;
  majorDeck: Array<{ k: string; i?: number; list?: Array<[string, number]>; name?: string; text?: string; good?: boolean; defer?: string }>;
  minorDeck: Array<{ k: string; i?: number; list?: Array<[string, number]> }>;
  majorUsed: Array<{ k: string; i?: number; list?: Array<[string, number]>; name?: string; text?: string; good?: boolean; defer?: string }>;
  minorUsed: Array<{ k: string; i?: number; list?: Array<[string, number]> }>;
  sectorDeck: string[];
  sectorUsed: string[];
  bossSpawned: boolean;
  pendingBonusMinor: boolean;
  lastWave: { title: string; groups: Array<Record<string, unknown>>; notes: string[] } | null;
  setupWave: { title: string; groups: Array<Record<string, unknown>> } | null;
  relicOffer: string[];
  relicSelected: string[];
  relics: string[];
  usedRelics: string[];
  relicKeep: number;
  relicPending: boolean;
  objectivesLocked: boolean;
  over: EndResult | null;
  escalations: number[];
  hordeBosses?: Array<{ id: string; instance: string; damage: number; sq: string; init?: number; name?: string }>;
  rebuildPending?: boolean;
  ap?: number;
  defenceUses?: number;
}

export interface SetupState {
  side: SideKey;
  warband: WarbandKey;
  diff: DifficultyKey;
  mode: GameMode;
  picked: string[];
}

export const DEFAULT_SETUP: SetupState = {
  side: "I",
  warband: "alpha",
  diff: "medium",
  mode: "standard",
  picked: ["xacharus", "zaephus", "barachius", "aphrael"],
};

export function createInitialHeroState(ids: string[]) {
  return Object.fromEntries(ids.map(id => [id, { damage: 0, injured: false }])) as RunnerState["heroState"];
}

export function createStartingObjectives(mode: GameMode): RunnerState["objectives"] {
  if (mode === "horde") {
    return [1, 2, 3, 4].map(n => ({ n, state: "active" as const }));
  }
  return [1, 2, 3, 4].map(n => ({ n, state: "inactive" as const }));
}

export function createStarterChosen(ids: string[]) {
  return Object.fromEntries(ids.map(id => [id, "martial"])) as Record<string, string>;
}

export function findHeroName(id: string): string {
  return HEROES.find(h => h.id === id)?.short ?? id;
}

export function difficultyLabel(key: DifficultyKey): string {
  return DIFFICULTY[key].label;
}
