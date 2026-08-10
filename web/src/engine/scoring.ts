export type ObjectiveState = "active" | "idle" | "inactive";

export interface ObjectiveSlot {
  state: ObjectiveState;
}

export interface HeroDefinition {
  id: string;
  wounds: number;
}

export interface HeroRuntimeState {
  damage: number;
  injured: boolean;
}

export interface TierDefinition {
  min: number;
  name: string;
}

export interface ScoreInputState {
  objectives: ObjectiveSlot[];
  heroes: string[];
  heroState: Record<string, HeroRuntimeState | undefined>;
}

export interface ScoreSummary {
  active: number;
  idle: number;
  woundPts: number;
  notInjured: number;
  total: number;
  tier: string;
}

export function scoreOf(
  g: ScoreInputState,
  heroes: HeroDefinition[],
  tiers: TierDefinition[]
): ScoreSummary {
  const active = g.objectives.filter(o => o.state === "active").length;
  const idle = g.objectives.filter(o => o.state === "idle").length;

  let woundPts = 0;
  let notInjured = 0;

  for (const id of g.heroes) {
    const hero = heroes.find(x => x.id === id);
    const state = g.heroState[id];
    if (!hero || !state) {
      continue;
    }

    if (!state.injured) {
      woundPts += hero.wounds - state.damage;
      notInjured += 1;
    }
  }

  const total = active * 12 + idle * 6 + woundPts + notInjured * 3;
  const tier = tiers.find(t => total >= t.min)?.name ?? "";

  return { active, idle, woundPts, notInjured, total, tier };
}
