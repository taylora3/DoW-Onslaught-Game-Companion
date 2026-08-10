import type { ObjectiveState, ScoreSummary } from "./scoring";

export interface HeroRuntimeInjuryState {
  injured: boolean;
}

export interface ObjectiveSlot {
  state: ObjectiveState;
}

export interface EndCheckGameState {
  mode: "standard" | "horde";
  phase: "assault" | "defence";
  turn: number;
  over: EndResult | null;
  bossDestroyed?: boolean;
  objectives: ObjectiveSlot[];
  heroes: string[];
  heroState: Record<string, HeroRuntimeInjuryState | undefined>;
}

export type EndResult =
  | { result: "loss"; reason: string }
  | { result: "win"; reason: string; score: ScoreSummary | null }
  | { result: "horde"; reason: string; turns: number; best: number };

export interface EndConditionDeps {
  scoreOf?: (g: EndCheckGameState) => ScoreSummary;
  readHordeBest?: () => number | string;
  writeHordeBest?: (best: number) => void;
}

export function resolveEndConditions(
  g: EndCheckGameState,
  extra: string[] = [],
  deps: EndConditionDeps = {}
): string[] {
  if (g.over) {
    return extra;
  }

  if (g.heroes.every(id => g.heroState[id]?.injured)) {
    if (g.mode === "horde") {
      const best = Math.max(Number(deps.readHordeBest?.() ?? 0), g.turn);
      deps.writeHordeBest?.(best);
      g.over = {
        result: "horde",
        reason: `Squad overrun — ${g.turn} turns survived.`,
        turns: g.turn,
        best,
      };
      return [...extra, `HORDE ENDED — ${g.turn} turns survived.`];
    }

    g.over = { result: "loss", reason: "Every Hero is Injured. Bastion Theta is lost." };
    return [...extra, "DEFEAT — all Heroes Injured."];
  }

  if (g.mode !== "horde" && g.phase === "defence" && g.objectives.every(o => o.state === "inactive")) {
    g.over = { result: "loss", reason: "Every objective has been destroyed." };
    return [...extra, "DEFEAT — all objectives inactive."];
  }

  if (g.mode !== "horde" && g.phase === "defence" && g.bossDestroyed) {
    const s = deps.scoreOf ? deps.scoreOf(g) : null;
    g.over = { result: "win", reason: "The Boss is destroyed and the Blood Ravens hold.", score: s };
    return [...extra, `VICTORY — ${s ? s.total : 0} points, ${s ? s.tier : ""}.`];
  }

  return extra;
}
