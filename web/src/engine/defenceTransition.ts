import type { MissionPhase, ObjectiveSlot } from "./objectives";

export interface HeroDefinition {
  id: string;
  wounds: number;
}

export interface HeroRuntimeState {
  damage: number;
  injured: boolean;
}

export interface DifficultyRule {
  regain: string;
  twists: number;
  surges: number;
}

export interface RelicDefinition {
  id: string;
}

export interface DefenceGameState {
  diff: string;
  heroes: string[];
  heroState: Record<string, HeroRuntimeState | undefined>;
  objectives: ObjectiveSlot[];
  majorDeck: Array<Record<string, unknown>>;
  majorUsed: Array<Record<string, unknown>>;
  minorDeck: Array<Record<string, unknown>>;
  minorUsed: Array<Record<string, unknown>>;
  phase: MissionPhase;
  turn: number;
  step: number;
  activated: string[];
  spent: Record<string, number>;
  chosen: Record<string, string>;
  lastWave: Record<string, unknown> | null;
  setupWave: Record<string, unknown> | null;
  occupied: string[];
  relicOffer: string[];
  relicSelected: string[];
  relicKeep: number;
  relicPending: boolean;
}

export interface DefenceTransitionDeps {
  difficulty: Record<string, DifficultyRule>;
  twists: Array<Record<string, unknown>>;
  surge: Record<string, unknown>;
  relics: RelicDefinition[];
  heroes: HeroDefinition[];
  shuffle: <T>(items: T[]) => T[];
  activateInactiveObjectives: (objectives: ObjectiveSlot[]) => ObjectiveSlot[];
}

export interface DefenceTransitionSummary {
  active: number;
  keeper: boolean;
  reveal: number;
  keep: number;
  cfg: DifficultyRule;
}

export function applyDefenceTransition(g: DefenceGameState, deps: DefenceTransitionDeps): DefenceTransitionSummary {
  const cfg = deps.difficulty[g.diff];
  const mods = [
    ...deps.shuffle(deps.twists).slice(0, cfg.twists).map(t => ({ k: "twist", ...t })),
    ...Array.from({ length: cfg.surges }, () => ({ k: "surge", ...deps.surge })),
  ];

  g.majorDeck = deps.shuffle([...g.majorDeck, ...g.majorUsed, ...mods]);
  g.majorUsed = [];
  g.minorDeck = deps.shuffle([...g.minorDeck, ...g.minorUsed]);
  g.minorUsed = [];

  g.phase = "defence";
  g.turn = 1;
  g.step = 0;
  g.activated = [];
  g.spent = {};
  g.chosen = Object.fromEntries(g.heroes.map(id => [id, "martial"]));
  g.lastWave = null;
  g.setupWave = null;
  g.occupied = [];

  const active = g.objectives.filter(o => o.state === "active").length;
  const keeper = g.heroes.includes("barachius");
  const reveal = active + 1 + (keeper ? 1 : 0);
  const keep = keeper ? 2 : 1;

  g.relicOffer = deps.shuffle(deps.relics)
    .slice(0, Math.min(reveal, deps.relics.length))
    .map(r => r.id);
  g.relicSelected = [];
  g.relicKeep = Math.min(keep, g.relicOffer.length);
  g.relicPending = g.relicKeep > 0;

  g.objectives = deps.activateInactiveObjectives(g.objectives);
  applyHeroRegain(g.heroState, g.heroes, deps.heroes, cfg.regain);

  return { active, keeper, reveal, keep, cfg };
}

export function applyHeroRegain(
  heroState: Record<string, HeroRuntimeState | undefined>,
  heroIds: string[],
  heroDefinitions: HeroDefinition[],
  regain: string
): Record<string, HeroRuntimeState | undefined> {
  for (const id of heroIds) {
    const hero = heroDefinitions.find(x => x.id === id);
    const st = heroState[id];
    if (!hero || !st) {
      continue;
    }

    if (regain === "All") {
      st.damage = 0;
      st.injured = false;
      continue;
    }

    const n = parseInt(regain, 10);
    st.damage = Math.max(0, st.damage - n);
    if (st.injured && st.damage < hero.wounds) {
      st.injured = false;
    }
  }

  return heroState;
}
