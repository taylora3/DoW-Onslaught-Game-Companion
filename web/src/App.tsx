import { useMemo, useState } from "react";
import { addOne, bossWound, chooseCard, clearSquares, destroyOne, heroWound, toggleActivated, toggleSquare } from "./engine/actions";
import { applyDefenceTransition } from "./engine/defenceTransition";
import { resolveEndConditions } from "./engine/endConditions";
import { applyObjectiveStep } from "./engine/objectives";
import { scoreOf } from "./engine/scoring";
import { resolveHordeSpawnWave, resolveStandardSpawnWave } from "./engine/spawnWave";
import type { SpawnWaveState } from "./engine/spawnWave";
import { drawSector, freeSquare, spawnList } from "./engine/spawning";
import {
  BOSSES,
  CARD_STATS,
  DECKS,
  DIFFICULTY,
  ENEMIES,
  HEROES,
  OBJECTIVE_STATS,
  RELICS,
  SIDES,
  SPECIALS,
  SPECIAL_ACTION_EFFECTS,
  STEPS,
  TIERS,
  TWISTS,
  SURGE,
  behaviourText,
  objectiveDiceText,
  statLine,
  getEnemySupplyForWarband,
  getWarbandEnemyTypes,
  type DifficultyKey,
  type SideKey,
  type WarbandKey,
} from "./domain/data";
import { DEFAULT_SETUP, createInitialHeroState, createStarterChosen, createStartingObjectives, findHeroName, type RunnerState, type SetupState } from "./domain/gameState";

type WaveGroup = {
  label?: string;
  placements?: Array<{ type: string; sq: string }>;
  skipped?: string[];
  modifier?: boolean;
  k?: string;
  name?: string;
  text?: string;
};

function uid(): string {
  return Math.random().toString(36).slice(2, 10);
}

function shuffle<T>(list: T[]): T[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = copy[i];
    copy[i] = copy[j];
    copy[j] = t;
  }
  return copy;
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function countOnBoard(board: Array<{ type: string }>, type: string): number {
  return board.filter(e => e.type === type).length;
}

function Pips({ n, left, tone = "grn" }: { n: number; left: number; tone?: "grn" | "amb" | "red" }) {
  return (
    <div className="pips">
      {Array.from({ length: n }, (_, i) => (
        <span key={i} className={i < left ? `pip ${tone}` : "pip empty"} />
      ))}
    </div>
  );
}

function Sigil() {
  return (
    <svg viewBox="0 0 64 42" width="30" height="20" aria-hidden="true">
      <g fill="var(--grn)">
        <path d="M32 0 L35.5 7 L35.5 14 L32 11 L28.5 14 L28.5 7 Z" />
        <path d="M27 13 Q22 15 20 12 L8 6 L11 11 L2 8 L6 13 L0 12 L7 17 L2 17 L10 21 L5 22 L14 25 L10 27 L21 28 Q26 28 27 24 Z" />
        <path d="M37 13 Q42 15 44 12 L56 6 L53 11 L62 8 L58 13 L64 12 L57 17 L62 17 L54 21 L59 22 L50 25 L54 27 L43 28 Q38 28 37 24 Z" />
        <path d="M25 30 L20 36 L27 34 L24 41 L30 36 L30 42 L32 38 L34 42 L34 36 L40 41 L37 34 L44 36 L39 30 Z" />
      </g>
      <path d="M32 14 Q37 22 37 27 A5 5 0 0 1 27 27 Q27 22 32 14 Z" fill="var(--red)" />
    </svg>
  );
}

function BloodRavensIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 42" className={className} aria-hidden="true">
      <g fill="currentColor">
        <path d="M32 0 L35.5 7 L35.5 14 L32 11 L28.5 14 L28.5 7 Z" />
        <path d="M27 13 Q22 15 20 12 L8 6 L11 11 L2 8 L6 13 L0 12 L7 17 L2 17 L10 21 L5 22 L14 25 L10 27 L21 28 Q26 28 27 24 Z" />
        <path d="M37 13 Q42 15 44 12 L56 6 L53 11 L62 8 L58 13 L64 12 L57 17 L62 17 L54 21 L59 22 L50 25 L54 27 L43 28 Q38 28 37 24 Z" />
        <path d="M25 30 L20 36 L27 34 L24 41 L30 36 L30 42 L32 38 L34 42 L34 36 L40 41 L37 34 L44 36 L39 30 Z" />
      </g>
      <path d="M32 14 Q37 22 37 27 A5 5 0 0 1 27 27 Q27 22 32 14 Z" fill="var(--red)" />
    </svg>
  );
}

function OrkIcon({ className }: { className?: string }) {
  return (
    <img src="/OrkIcon.png?v=transparent" className={className} alt="" aria-hidden="true" />
  );
}

function currentStepId(g: RunnerState): string {
  return STEPS[g.phase][g.step] ?? STEPS[g.phase][0];
}

function stepLabel(id: string, phase?: RunnerState["phase"]): string {
  if (id === "cards") {
    return "Action Cards";
  }
  if (id === "activate") {
    return "Activate";
  }
  if (id === "objectives") {
    return phase === "assault" ? "Repair" : "Objectives";
  }
  return "Spawn";
}

function enemyName(type: string): string {
  return ENEMIES[type as keyof typeof ENEMIES]?.name ?? type;
}

function asWaveGroup(value: Record<string, unknown>): WaveGroup {
  return value as unknown as WaveGroup;
}

function actionEffectText(heroId: string, chosen: string | undefined, moveValue: string, specialSpent: boolean, injured: boolean): string | null {
  if (!chosen) {
    return null;
  }
  if (chosen === "ceramite") {
    const baseMove = Number.parseInt(moveValue, 10);
    const moveText = Number.isNaN(baseMove) ? `${moveValue} +2` : `${baseMove} -> ${baseMove + 2}`;
    return `ACTION: CERAMITE BREAKTHROUGH - MOVE ${moveText}; may pass through Enemies.`;
  }
  if (chosen === "martial") {
    return "ACTION: MARTIAL MASTERY - re-roll one attack die once this turn.";
  }
  if (chosen === "special") {
    const specialName = (SPECIALS[heroId] ?? "Special").toUpperCase();
    const specialEffect = SPECIAL_ACTION_EFFECTS[heroId] ?? "Special Action effect.";
    if (injured || specialSpent) {
      const reason = injured ? "unavailable (Battle Scar)." : "unavailable (spent - refresh via Surge/phase change).";
      return `ACTION: ${specialName} - ${specialEffect} Currently ${reason}`;
    }
    return `ACTION: ${specialName} - ${specialEffect}`;
  }
  return null;
}

function toughLevel(tough: string): number {
  const m = tough.match(/\d+/);
  return m ? Number.parseInt(m[0], 10) : 0;
}

function formatTough(level: number): string {
  return level > 0 ? `-${level}` : "-";
}

function createGameFromSetup(setup: SetupState): RunnerState {
  const major = DECKS[setup.warband].major.map((list, i) => ({ k: "spawn", i, list: list.map(([t, n]) => [t, n] as [string, number]) }));
  const minor = DECKS[setup.warband].minor.map((list, i) => ({ k: "spawn", i, list: list.map(([t, n]) => [t, n] as [string, number]) }));
  const g: RunnerState = {
    side: setup.side,
    warband: setup.warband,
    diff: setup.diff,
    mode: setup.mode,
    heroes: [...setup.picked],
    heroState: createInitialHeroState(setup.picked),
    phase: setup.mode === "horde" ? "defence" : "assault",
    turn: 1,
    step: 0,
    objectives: createStartingObjectives(setup.mode),
    majorDeck: shuffle(major),
    minorDeck: shuffle(minor),
    majorUsed: [],
    minorUsed: [],
    sectorDeck: shuffle(["A", "A", "A", "B", "B", "B", "C", "C", "C", "D", "D", "D"]),
    sectorUsed: [],
    board: [],
    occupied: [],
    activated: [],
    spent: {},
    chosen: createStarterChosen(setup.picked),
    boss: null,
    bossDestroyed: false,
    bossSpawned: false,
    pendingBonusMinor: false,
    lastWave: null,
    setupWave: null,
    relicOffer: [],
    relicSelected: [],
    relics: [],
    usedRelics: [],
    relicKeep: 0,
    relicPending: false,
    objectivesLocked: false,
    over: null,
    escalations: setup.mode === "horde" ? [4, 8, 12, 16] : [],
    hordeBosses: [],
    rebuildPending: false,
    ap: 0,
    defenceUses: 0,
  };

  if (setup.mode === "standard") {
    const groups: Array<{ label: string; placements: Array<{ type: string; sq: string }>; skipped: string[] }> = [];
    const seed = (card: { list?: Array<[string, number]> } | undefined, objNum: number, deckLabel: string, usedPile: RunnerState["majorUsed"] | RunnerState["minorUsed"]) => {
      if (!card || !card.list) {
        return;
      }
      usedPile.push(card as never);
      const placements: Array<{ type: string; sq: string }> = [];
      const skipped: string[] = [];
      card.list.forEach(([type, n]) => {
        for (let i = 0; i < n; i += 1) {
          if (countOnBoard(g.board, type) >= getEnemySupplyForWarband(type, setup.warband)) {
            skipped.push(ENEMIES[type as keyof typeof ENEMIES].name);
            continue;
          }
          g.board.push({ id: uid(), type, sq: `obj ${objNum}` });
          placements.push({ type, sq: `obj ${objNum}` });
        }
      });
      groups.push({ label: `Objective ${objNum} — ${deckLabel}`, placements, skipped });
    };

    seed(g.majorDeck.pop(), 1, "Major Threat", g.majorUsed);
    seed(g.majorDeck.pop(), 2, "Major Threat", g.majorUsed);
    seed(g.minorDeck.pop(), 3, "Minor Threat", g.minorUsed);
    seed(g.minorDeck.pop(), 4, "Minor Threat", g.minorUsed);
    g.setupWave = { title: "Assault setup", groups };
  }

  return g;
}

export function App() {
  const [setup, setSetup] = useState<SetupState>(DEFAULT_SETUP);
  const [game, setGame] = useState<RunnerState | null>(null);
  const [, setLog] = useState<string[]>([]);
  const [theme, setTheme] = useState<"cogitator" | "bitmap">(() => {
    return (localStorage.getItem("onslaught-theme") as "cogitator" | "bitmap") ?? "cogitator";
  });

  const cycleTheme = () => {
    const next = theme === "cogitator" ? "bitmap" : "cogitator";
    setTheme(next);
    localStorage.setItem("onslaught-theme", next);
    document.documentElement.setAttribute("data-theme", next);
  };
  const hordeBest = Number(localStorage.getItem("onslaught-horde-best") || 0);
  const activeWarband = game?.warband ?? setup.warband;

  const enemiesForSupplyCaps = useMemo(() => {
    return Object.fromEntries(
      Object.entries(ENEMIES).map(([type, enemy]) => [
        type,
        { name: enemy.name, supply: getEnemySupplyForWarband(type, activeWarband) },
      ])
    );
  }, [activeWarband]);

  const summary = useMemo(() => {
    if (!game || game.mode === "horde") {
      return null;
    }
    return scoreOf(game, HEROES, TIERS);
  }, [game]);

  const appendLog = (entries: string[]) => {
    if (!entries.length) {
      return;
    }
    setLog(prev => [...entries, ...prev].slice(0, 80));
  };

  const commit = (next: RunnerState, entries: string[] = []) => {
    setGame(next);
    appendLog(entries);
  };

  const startMission = () => {
    commit(createGameFromSetup(setup), [setup.mode === "horde" ? "Horde mission initialized." : "Standard mission initialized."]);
  };

  const doSpawn = () => {
    if (!game) {
      return;
    }
    const g = clone(game);
    const spawnHelper = (
      state: SpawnWaveState,
      list: Array<[string, number]>,
      label: string
    ): Record<string, unknown> => {
      const group = spawnList(state, list, label, {
        sides: SIDES,
        enemies: enemiesForSupplyCaps,
        uid,
        shuffle,
        countOnBoard,
      });
      return group as unknown as Record<string, unknown>;
    };

    const result = g.mode === "horde"
      ? resolveHordeSpawnWave(g, { shuffle, spawnList: spawnHelper })
      : resolveStandardSpawnWave(g, {
          shuffle,
          bosses: [...BOSSES],
          uid,
          random: Math.random,
          drawSector: state => drawSector(state, { shuffle }),
          freeSquare: (state, sector, taken) => freeSquare(state, sector, taken, { sides: SIDES }),
          spawnList: spawnHelper,
        });
    commit(g, result.entries);
  };

  const doStepObjective = (n: number, dir: number) => {
    if (!game) {
      return;
    }
    const g = clone(game);
    g.objectives = applyObjectiveStep(g.objectives, n, g.phase, dir);
    commit(g);
  };

  const doChooseCard = (heroId: string, cardId: string) => {
    if (!game) {
      return;
    }
    const g = clone(game);
    chooseCard(g, heroId, cardId);
    commit(g);
  };

  const doHeroWound = (heroId: string, delta: number) => {
    if (!game) {
      return;
    }
    const g = clone(game);
    const msgs = heroWound(g, heroId, delta, { heroes: HEROES });
    commit(g, msgs);
  };

  const doBossWound = (delta: number) => {
    if (!game) {
      return;
    }
    const g = clone(game);
    const msgs = bossWound(g, delta);
    commit(g, msgs);
  };

  const doToggleActivated = (key: string) => {
    if (!game) {
      return;
    }
    const g = clone(game);
    toggleActivated(g, key);
    commit(g);
  };

  const doDestroyOne = (type: string) => {
    if (!game) {
      return;
    }
    const g = clone(game);
    const msgs = destroyOne(g, type, { enemies: enemiesForSupplyCaps });
    commit(g, msgs);
  };

  const doAddOne = (type: string) => {
    if (!game) {
      return;
    }
    const g = clone(game);
    addOne(g, type, {
      enemies: enemiesForSupplyCaps,
      uid,
      countOnBoard,
    });
    commit(g);
  };

  const doToggleSquare = (sq: string) => {
    if (!game) {
      return;
    }
    const g = clone(game);
    toggleSquare(g, sq);
    commit(g);
  };

  const doClearSquares = () => {
    if (!game) {
      return;
    }
    const g = clone(game);
    const msgs = clearSquares(g);
    commit(g, msgs);
  };

  const doAdvanceStep = () => {
    if (!game) {
      return;
    }
    if (game.phase === "assault" && currentStepId(game) === "objectives" && game.board.length === 0) {
      appendLog(["Deck cleansed. Begin Defence instead of ending the turn."]);
      return;
    }
    if (game.relicPending) {
      appendLog(["Relic recovery is pending. Select relics and confirm before advancing."]);
      return;
    }
    const g = clone(game);
    const max = STEPS[g.phase].length - 1;
    if (g.step < max) {
      g.step += 1;
      commit(g);
      return;
    }

    g.step = 0;
    g.turn += 1;
    g.lastWave = null;
    g.activated = [];
    g.chosen = createStarterChosen(g.heroes);
    const entries = resolveEndConditions(g, [], {
      scoreOf: state => scoreOf(state as RunnerState, HEROES, TIERS),
      readHordeBest: () => Number(localStorage.getItem("onslaught-horde-best") || 0),
      writeHordeBest: best => {
        localStorage.setItem("onslaught-horde-best", String(best));
      },
    });
    commit(g, entries);
  };

  const doBeginDefence = () => {
    if (!game || game.phase !== "assault") {
      return;
    }
    const g = clone(game);
    const summaryInfo = applyDefenceTransition(g, {
      difficulty: DIFFICULTY,
      twists: TWISTS,
      surge: SURGE,
      relics: [...RELICS],
      heroes: HEROES,
      shuffle,
      activateInactiveObjectives: objectives => objectives.map(o => ({ ...o, state: o.state === "inactive" ? "active" : o.state })),
    });
    commit(g, [
      `Defence phase engaged. Active objectives before wake: ${summaryInfo.active}.`,
      `Relic protocol: reveal ${summaryInfo.reveal}, keep ${summaryInfo.keep}${summaryInfo.keeper ? " with Keeper bonus" : ""}.`,
    ]);
  };

  const doToggleRelic = (id: string) => {
    if (!game) {
      return;
    }
    const g = clone(game);
    if (!g.relicPending) {
      return;
    }
    if (g.relicSelected.includes(id)) {
      g.relicSelected = g.relicSelected.filter(x => x !== id);
    } else if (g.relicSelected.length < g.relicKeep) {
      g.relicSelected.push(id);
    }
    commit(g);
  };

  const doConfirmRelics = () => {
    if (!game) {
      return;
    }
    const g = clone(game);
    if (!g.relicPending || g.relicSelected.length !== g.relicKeep) {
      return;
    }
    g.relics = [...new Set([...(g.relics || []), ...g.relicSelected])];
    const names = g.relicSelected
      .map(id => RELICS.find(r => r.id === id)?.name)
      .filter(Boolean) as string[];
    g.relicPending = false;
    g.relicOffer = [];
    g.relicSelected = [];
    commit(g, [`Relic recovered - ${names.join("; ")}.`]);
  };

  const doUseRelic = (id: string, detail?: string) => {
    if (!game) {
      return;
    }
    const g = clone(game);
    if (!g.relics.includes(id) || g.usedRelics.includes(id)) {
      return;
    }
    g.usedRelics = [...g.usedRelics, id];
    const entries = [`Relic expended - ${RELICS.find(r => r.id === id)?.name ?? id}.`];
    if (detail) {
      entries.push(detail);
    }
    commit(g, entries);
  };

  const doUseArcaneCapacitor = (objectiveNumber: number) => {
    if (!game) {
      return;
    }
    if (currentStepId(game) !== "spawn" || game.phase !== "defence" || !game.lastWave) {
      appendLog(["Arcane Capacitor may only be used on Spawn after enemies have spawned."]);
      return;
    }
    const g = clone(game);
    if (!g.relics.includes("capacitor") || g.usedRelics.includes("capacitor")) {
      return;
    }
    const target = g.objectives.find(o => o.n === objectiveNumber);
    if (!target || (target.state !== "inactive" && target.state !== "idle")) {
      appendLog([`Arcane Capacitor requires an inactive or idle objective (Objective ${objectiveNumber} is not eligible).`]);
      return;
    }
    g.objectives = applyObjectiveStep(g.objectives, objectiveNumber, "defence", +1);
    g.usedRelics = [...g.usedRelics, "capacitor"];
    const nextState = g.objectives.find(o => o.n === objectiveNumber)?.state ?? target.state;
    commit(g, [`Arcane Capacitor discharged - Objective ${objectiveNumber}: ${target.state.toUpperCase()} -> ${nextState.toUpperCase()}.`]);
  };

  const doUseParabolicModulator = (objectiveNumber: number) => {
    if (!game) {
      return;
    }
    if (currentStepId(game) !== "spawn" || game.phase !== "defence" || !game.lastWave) {
      appendLog(["Parabolic Modulator may only be used on Spawn after enemies have spawned."]);
      return;
    }
    const g = clone(game);
    if (!g.relics.includes("modulator") || g.usedRelics.includes("modulator")) {
      return;
    }
    const target = g.objectives.find(o => o.n === objectiveNumber);
    if (!target || (target.state !== "active" && target.state !== "idle")) {
      appendLog([`Parabolic Modulator requires an active or idle objective (Objective ${objectiveNumber} is not eligible).`]);
      return;
    }
    g.usedRelics = [...g.usedRelics, "modulator"];
    commit(g, [
      `Relic expended - Parabolic Modulator.`,
      `Parabolic Modulator field anchored to Objective ${objectiveNumber} (${target.state.toUpperCase()}) - Enemies visible to that objective do not activate or interact with objectives this turn. Resolve visibility on the tabletop.`
    ]);
  };

  const doUseSuperhumanRegenics = (heroId: string) => {
    if (!game) {
      return;
    }
    if (currentStepId(game) !== "objectives") {
      appendLog(["Superhuman Regenics is used at end of turn; use it on the Objectives step."]);
      return;
    }
    const g = clone(game);
    if (!g.relics.includes("regenics") || g.usedRelics.includes("regenics")) {
      return;
    }
    const h = HEROES.find(x => x.id === heroId);
    const st = g.heroState[heroId];
    if (!h || !st || !st.injured) {
      appendLog(["Superhuman Regenics requires an Injured Hero target."]);
      return;
    }
    const msgs = heroWound(g, heroId, -2, { heroes: HEROES });
    g.usedRelics = [...g.usedRelics, "regenics"];
    commit(g, [`Relic expended - Superhuman Regenics on ${h.short}.`, ...msgs]);
  };

  const doUndoRelic = (id: string) => {
    if (!game) {
      return;
    }
    if (id === "capacitor") {
      appendLog(["Arcane Capacitor cannot be readied after discharge."]);
      return;
    }
    const g = clone(game);
    if (!g.usedRelics.includes(id)) {
      return;
    }
    g.usedRelics = g.usedRelics.filter(x => x !== id);
    commit(g, [`Relic readied - ${RELICS.find(r => r.id === id)?.name ?? id}.`]);
  };

  const resetMission = () => {
    setGame(null);
    setLog([]);
  };

  const abortMission = () => {
    if (window.confirm("Abort this mission and return to setup?")) {
      resetMission();
    }
  };

  if (!game) {
    return (
      <main className="crt setupCrt">
          <section className="shell setupShell">
            <header className="titleBlock">
              <p className="lbl">++ cogitator link established ++</p>
              <h1 className="titleGlow">ONSLAUGHT</h1>
              <p className="lbl">bastion theta · tithe grade: solutio prima</p>
            </header>

            <article className="panel cardBlock">
              <p className="lbl">Mission Parameters</p>
              <p className="dim smallText">Configure mission protocol, hostile warband and strike squad.</p>
            </article>

            <article className="panel cardBlock">
              <p className="lbl">Game Mode</p>
              <div className="btnGrid2">
                <button className={setup.mode === "standard" ? "opt active" : "opt"} onClick={() => setSetup({ ...setup, mode: "standard" })}>
                  <strong>Standard</strong>
                  <span>Assault to Defence</span>
                </button>
                <button className={setup.mode === "horde" ? "opt active" : "opt"} onClick={() => setSetup({ ...setup, mode: "horde" })}>
                  <strong>Horde</strong>
                  <span>Survival · best {hordeBest}</span>
                </button>
              </div>
              <div className="difficultyRow">
                <p className="lbl">Difficulty</p>
                <div className="btnGridDifficulty">
                  {(Object.keys(DIFFICULTY) as DifficultyKey[]).map(d => (
                    <button key={d} className={setup.diff === d ? "opt active" : "opt"} onClick={() => setSetup({ ...setup, diff: d })}>
                      <strong>{DIFFICULTY[d].label.toUpperCase()}</strong>
                      <span>heal {DIFFICULTY[d].regain === "All" ? "all" : DIFFICULTY[d].regain} · twists {DIFFICULTY[d].twists} · surges {DIFFICULTY[d].surges}</span>
                    </button>
                  ))}
                </div>
              </div>
            </article>

            <div className="setupGrid">
              <article className="panel cardBlock">
                <p className="lbl">Deck Configuration</p>
                <div className="stackCol">
                  {(Object.keys(SIDES) as SideKey[]).map(sideKey => (
                    <button key={sideKey} className={setup.side === sideKey ? "opt active" : "opt"} onClick={() => setSetup({ ...setup, side: sideKey })}>
                      <strong>BOARD SIDE {sideKey}</strong>
                      <span>{SIDES[sideKey].label}</span>
                    </button>
                  ))}
                </div>
              </article>

              <article className="panel cardBlock">
                <p className="lbl">Hostile Warband</p>
                <div className="stackCol">
                  {(Object.keys(DECKS) as WarbandKey[]).map(w => (
                    <button key={w} className={setup.warband === w ? "opt active" : "opt"} onClick={() => setSetup({ ...setup, warband: w })}>
                      <strong>{w.toUpperCase()}</strong>
                      <span>{w === "alpha" ? "Boyz · Nobz · Meganobz" : w === "beta" ? "Gretchin · Kommandos · Meks" : w === "gamma" ? "Burna Boyz · Lootas · Nobz" : "Boyz · Gretchin · Nobz"}</span>
                    </button>
                  ))}
                </div>
              </article>

              <article className="panel cardBlock setupStrikeCard">
                <p className="lbl">Strike Squad — {setup.picked.length}/4</p>
                <div className="heroPickGrid">
                  {HEROES.map(h => {
                    const on = setup.picked.includes(h.id);
                    const stats = CARD_STATS.hero[h.id]?.healthy;
                    const obj = OBJECTIVE_STATS.hero[h.id]?.healthy;
                    return (
                      <button
                        key={h.id}
                        className={on ? "opt heroPickOpt active" : "opt heroPickOpt"}
                        onClick={() => {
                          if (on) {
                            setSetup({ ...setup, picked: setup.picked.filter(id => id !== h.id) });
                          } else if (setup.picked.length < 4) {
                            setSetup({ ...setup, picked: [...setup.picked, h.id] });
                          }
                        }}
                      >
                        <strong>{h.name.toUpperCase()}</strong>
                        <span className="heroInitBadge">INIT {h.init}</span>
                        <span className="heroMeta">
                          <span className="heroRole">{h.role}</span>
                        </span>
                        {stats && <span className="heroCoreStats">{statLine(stats)}</span>}
                        <span className="heroAuxStats">OBJ {objectiveDiceText(obj ?? "—")}</span>
                        <span className="heroSpecial">SPECIAL: {SPECIALS[h.id]}</span>
                      </button>
                    );
                  })}
                </div>
              </article>
            </div>

          </section>
          <footer className="bottomBar setupBottomBar">
            <button className="btnKey major" disabled={setup.picked.length !== 4} onClick={startMission}>
              {setup.mode === "horde" ? "++ COMMENCE HORDE ++" : "++ COMMENCE ASSAULT ++"}
            </button>
            <button className="themeToggle" onClick={cycleTheme} title="Switch visual theme">
              {theme === "cogitator" ? "BITMAP MODE" : "COGITATOR MODE"}
            </button>
          </footer>
      </main>
    );
  }

  const step = currentStepId(game);
  const stepList = STEPS[game.phase];
  const bossTimer = game.mode === "horde" ? "-" : game.majorDeck.filter(c => c.k === "spawn").length;
  const spawnPending = step === "spawn" && !game.lastWave && !game.bossSpawned;
  const assaultDeckCleansed = game.phase === "assault" && step === "objectives" && game.board.length === 0;

  const goStep = (index: number) => {
    if (spawnPending && index > game.step) {
      return;
    }
    const g = clone(game);
    g.step = index;
    commit(g);
  };

  const prevStep = () => {
    if (game.step === 0) {
      return;
    }
    const g = clone(game);
    g.step -= 1;
    commit(g);
  };

  const combatants = (() => {
    const rows: Array<{ key: string; init: number; name: string; count?: number; kind: "hero" | "enemy" | "boss"; id: string; injured?: boolean }> = [];
    game.heroes.forEach(id => {
      const h = HEROES.find(x => x.id === id);
      const st = game.heroState[id];
      rows.push({ key: `h:${id}`, init: h?.init ?? 0, name: h?.short ?? id, kind: "hero", id, injured: st?.injured });
    });
    // Ambush protocol: hostiles do not activate on the first Assault turn.
    if (!(game.phase === "assault" && game.turn === 1)) {
      const byType: Record<string, number> = {};
      game.board.forEach(piece => {
        if (piece.type.startsWith("boss:")) {
          const b = BOSSES.find(x => `boss:${x.id}` === piece.type);
          rows.push({ key: "boss", init: b?.init ?? 9, name: b?.name ?? game.boss?.name ?? "Boss", kind: "boss", id: b?.id ?? piece.type });
        } else {
          byType[piece.type] = (byType[piece.type] || 0) + 1;
        }
      });
      Object.entries(byType).forEach(([type, count]) => rows.push({ key: `e:${type}`, init: ENEMIES[type]?.init ?? 0, name: enemyName(type), count, kind: "enemy", id: type }));
    }
    return rows.sort((a, b) => a.init - b.init);
  })();

  if (game.over) {
    const isHorde = game.over.result === "horde";
    const win = game.over.result === "win";
    const sc = summary;
    return (
      <main className="crt">
        <section className="shell setupShell">
          <header className="titleBlock outcomeHeader">
            <div className="outcomeTitleRow">
              <Sigil />
              <p className="lbl">++ cogitator link established ++</p>
            </div>
            <h1 className="titleGlow">ONSLAUGHT</h1>
            <p className="lbl">bastion theta · tithe grade: solutio prima</p>
          </header>

          {!isHorde && (
            <article className="panel cardBlock centerBlock outcomePanel">
              <p className="lbl">Mission Outcome</p>
              <div className={win ? "outcomeBanner win" : "outcomeBanner fail"}>
                <p>{win ? "VICTORY" : "TERMINATED"}</p>
              </div>
              <p className="dim">{game.over.reason}</p>
            </article>
          )}

          {isHorde && "turns" in game.over && (
            <article className="panel cardBlock centerBlock">
              <p className="bigNum">{game.over.turns}</p>
              <p className="lbl">TURNS SURVIVED · BEST {game.over.best}</p>
            </article>
          )}

          {win && sc && (
            <article className="panel cardBlock">
              <p className="lbl">Final tally</p>
              <div className="centerBlock tallyTop">
                <p className="bigNum">{sc.total}</p>
                <p className="badgeAmb">{sc.tier.toUpperCase()}</p>
              </div>
              <div className="tallyRows">
                <div className="tallyRow">
                  <span>{sc.active} active vault × 12</span>
                  <span className="glowNum">{sc.active * 12}</span>
                </div>
                <div className="tallyRow">
                  <span>{sc.idle} idle vault × 6</span>
                  <span className="glowNum">{sc.idle * 6}</span>
                </div>
                <div className="tallyRow">
                  <span>battle-brother wounds</span>
                  <span className="glowNum">{sc.woundPts}</span>
                </div>
                <div className="tallyRow">
                  <span>{sc.notInjured} unbloodied × 3</span>
                  <span className="glowNum">{sc.notInjured * 3}</span>
                </div>
              </div>
              {sc.total >= 45 && <p className="carryNote">++ Crushing victory or better - one recovered relic may be carried to the next engagement ++</p>}
            </article>
          )}

          <button className="btnKey major" onClick={resetMission}>++ NEW ENGAGEMENT ++</button>
        </section>
      </main>
    );
  }

  const waveGroups = game.lastWave?.groups ?? [];
  const setupWaveGroups = game.setupWave?.groups ?? [];
  const ownedRelics = game.relics;
  const capacitorEligibleObjectives = game.objectives.filter(o => o.state === "inactive" || o.state === "idle");
  const modulatorEligibleObjectives = game.objectives.filter(o => o.state === "active" || o.state === "idle");
  const onSpawnStep = step === "spawn";
  const onActivateStep = step === "activate";
  const onObjectivesStep = step === "objectives";
  const onDefenceSpawnStep = onSpawnStep && game.phase === "defence";
  const capacitorCanUseNow = onDefenceSpawnStep && Boolean(game.lastWave);
  const matrixCanUseNow = onDefenceSpawnStep && !game.lastWave && !game.bossSpawned;
  const regenicsTargets = game.heroes
    .map(id => {
      const h = HEROES.find(x => x.id === id);
      const st = game.heroState[id];
      return h && st?.injured ? { id, short: h.short } : null;
    })
    .filter(Boolean) as Array<{ id: string; short: string }>;
  const focusedStep = step === "spawn" || step === "cards";
  const showSideRail = !focusedStep || step === "cards";
  const objectiveInstruction = game.phase === "assault"
    ? "Every battle-brother adjacent to a stasis vault rolls its Objectives dice - minus one die if adjacent to a hostile (min 1). Any success restores power."
    : game.bossSpawned
      ? "The boss walks - hostiles no longer interact with the vaults."
      : "Every hostile adjacent to an active or idle vault rolls its Objectives dice - minus one die if adjacent to a battle-brother (min 1). Any success degrades it one level. Once per vault per turn. A hostile that destroys a vault is consumed in the blast.";
    return (
      <main className={`crt step-${step}`}>
        <header className="missionTop">
          <div className="missionTopInner panel">
            <div className="topLeft">
              <p className="titleGlow topTitle">ONSLAUGHT</p>
              <p className="lbl">{game.phase} protocol · turn {String(game.turn).padStart(2, "0")} · {game.warband} · {DIFFICULTY[game.diff].label}</p>
            </div>
            <div className="readouts">
              <div className="readout">
                <p>{summary?.total ?? 0}</p>
                <span>TALLY</span>
              </div>
              {game.phase === "defence" && (
                <div className={game.bossSpawned ? "readout red" : "readout amb"}>
                  <p>{game.bossSpawned ? "!!" : bossTimer}</p>
                  <span>{game.bossSpawned ? "BOSS" : "TO BOSS"}</span>
                </div>
              )}
            </div>
            <div className="sigilBadge">
              <Sigil />
            </div>
            <button className="btn abortBtn abortHeaderBtn" onClick={abortMission}>abort mission</button>
          </div>
          <div className="stepStrip">
            {stepList.map((st, i) => (
              <button key={st} className={i === game.step ? "stepBtn active" : i < game.step ? "stepBtn done" : "stepBtn"} disabled={spawnPending && i > game.step} onClick={() => goStep(i)}>
                [ {String(i + 1).padStart(2, "0")} {stepLabel(st, game.phase).toUpperCase()} {i < game.step ? "✓" : ""} ]
              </button>
            ))}
          </div>
        </header>

        <div className="shell missionShell">
          <section className="mainCol">
            <article className="panel cardBlock">
              <h2 className="stepTitle">{String(game.step + 1).padStart(2, "0")} — {stepLabel(step, game.phase).toUpperCase()}</h2>
              <p className="dim smallText">
                {step === "spawn" && (game.bossSpawned ? "The warboss walks. No further enemy spawning." : game.phase === "defence" ? "Draw from the Major Threat deck, resolving any Twist or Surge in sequence, then the Minor wave." : "Resolve major draw sequence, then minor wave.")}
                {step === "cards" && "Select one Action card for each Hero."}
                {step === "activate" && "Activate game pieces in order. Mark each as acted."}
                {step === "objectives" && objectiveInstruction}
              </p>
            </article>

            {step === "spawn" && (
              <>
              <article className="panel cardBlock">
                <p className="lbl">Spawn Resolution</p>
                {!game.lastWave ? (
                  <button className="btnKey major" onClick={doSpawn}>{game.bossSpawned ? "++ PROCEED ++" : "++ SPAWN WAVE ++"}</button>
                ) : (
                  <div className="stackCol">
                    {waveGroups.map((group, i) => {
                      const g = asWaveGroup(group);
                      if (g.modifier) {
                        return (
                          <div key={`mod-${i}`} className="waveMod">
                            <p className="lbl">Modifier</p>
                            <p className="strong">{(g.name ?? g.k ?? "modifier").toString().toUpperCase()}</p>
                            <p className="smallText">{g.text ?? ""}</p>
                          </div>
                        );
                      }
                      return (
                        <div key={`grp-${i}`} className="waveGroup">
                          <p className="strong">{g.label ?? "Spawn Group"}</p>
                          {(g.placements ?? []).length > 0 && (
                            <ul className="waveList">
                              {(g.placements ?? []).map((p, idx) => (
                                <li key={`${idx}-${p.type}-${p.sq}`}>{enemyName(p.type)} at {p.sq}</li>
                              ))}
                            </ul>
                          )}
                          {(g.skipped ?? []).length > 0 && <p className="warnText">Skipped: {(g.skipped ?? []).join(", ")}</p>}
                        </div>
                      );
                    })}
                    {(game.lastWave?.notes ?? []).map((n, i) => <p className="smallText ambText" key={`n-${i}`}>- {n}</p>)}
                  </div>
                )}
              </article>

              {game.phase === "defence" && (
                <article className="panel cardBlock">
                  <p className="lbl">deployment squares — mark any square holding a model</p>
                  <div className="deploymentGrid">
                    {Object.entries(SIDES[game.side].sectors).map(([letter, count]) => (
                      <div key={letter} className="deploymentRow">
                        <span className="deploymentLetter">{letter}</span>
                        <div className="deploymentSquares">
                          {Array.from({ length: count }, (_, i) => {
                            const sq = `${letter}-${i + 1}`;
                            const on = game.occupied.includes(sq);
                            return (
                              <button
                                key={sq}
                                onClick={() => doToggleSquare(sq)}
                                className={on ? "deploymentSquare active" : "deploymentSquare"}
                              >
                                {i + 1}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                  <button className="btn deploymentClear" onClick={doClearSquares}>clear — all models have moved off</button>
                </article>
              )}
              </>
            )}

            {step === "cards" && (
              <article className="panel cardBlock">
                <p className="lbl">Action Cards</p>
                <div className="stackCol">
                  {game.heroes.map(id => {
                    const st = game.heroState[id];
                    if (!st) {
                      return null;
                    }
                    const hero = HEROES.find(h => h.id === id);
                    const selected = game.chosen[id] ?? "";
                    const specialSpent = game.spent[id] != null && game.spent[id] !== game.turn;
                    return (
                      <div key={id} className="heroCard">
                        <div className="heroSideHead">
                          <span className={st.injured ? "red" : ""}>{findHeroName(id).toUpperCase()}{st.injured ? " · INJURED" : ""}</span>
                          <span className="dim">init {hero?.init}</span>
                        </div>
                        <div className="btnGrid3">
                          <button className={selected === "ceramite" ? "opt active" : "opt"} onClick={() => doChooseCard(id, "ceramite")}>
                            <strong>CERAMITE BREAKTHROUGH</strong>
                            <span>+2 Move · may pass through Enemies</span>
                          </button>
                          <button className={selected === "martial" ? "opt active" : "opt"} onClick={() => doChooseCard(id, "martial")}>
                            <strong>{selected === "martial" ? "MARTIAL MASTERY ACTIVE" : "MARTIAL MASTERY"}</strong>
                            <span>Re-roll one attack die once this turn</span>
                          </button>
                          <button
                            className={selected === "special" ? "opt active" : "opt"}
                            disabled={specialSpent || st.injured}
                            onClick={() => doChooseCard(id, "special")}
                          >
                            <strong>{(SPECIALS[id] ?? "Special").toUpperCase()}</strong>
                            <span>
                              {SPECIAL_ACTION_EFFECTS[id] ?? "Special Action"}
                              {st.injured ? " | Battle Scar - unavailable" : specialSpent ? " | Spent - refresh via Surge" : ""}
                            </span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </article>
            )}

            {step === "activate" && (
              <article className="panel cardBlock">
                <p className="lbl activateLabel">Activation Order</p>
                <p className="dim smallText activateLead">
                  {game.phase === "assault" && game.turn === 1
                    ? "Ambush protocol - hostiles do not activate on the first turn. Activate battle-brothers in initiative order."
                    : "Activate one game piece at a time, lowest initiative first. Mark each when it has acted."}
                </p>
                <div className="activateModifiers">
                  <p className="lbl">Current turn modifiers</p>
                  {(waveGroups.some(group => asWaveGroup(group).modifier) || (game.lastWave?.notes?.length ?? 0) > 0) ? (
                    <div className="stackCol">
                      {waveGroups.map((group, i) => {
                        const g = asWaveGroup(group);
                        if (!g.modifier) {
                          return null;
                        }
                        return (
                          <div key={`act-mod-${i}`} className="waveMod activateModRow">
                            <p className="strong">{(g.name ?? g.k ?? "modifier").toString().toUpperCase()}</p>
                            <p className="smallText">{g.text ?? ""}</p>
                          </div>
                        );
                      })}
                      {(game.lastWave?.notes ?? []).map((n, i) => (
                        <p key={`act-note-${i}`} className="smallText ambText">- {n}</p>
                      ))}
                    </div>
                  ) : (
                    <p className="smallText dim">No active twist or surge modifiers this turn.</p>
                  )}
                </div>
                <div className="stackCol">
                  {combatants.map(c => {
                    const done = game.activated.includes(c.key);
                    const hero = c.kind === "hero" ? HEROES.find(h => h.id === c.id) : null;
                    const hst = hero ? game.heroState[c.id] : null;
                    const left = hero && hst ? hero.wounds - hst.damage : 0;
                    const cardStat = c.kind === "hero"
                      ? CARD_STATS.hero[c.id]?.[c.injured ? "injured" : "healthy"]
                      : c.kind === "boss"
                        ? CARD_STATS.boss[c.id]
                        : CARD_STATS.enemy[c.id];
                    const rowClassBase = c.kind === "hero"
                      ? "actRow actHeroRow"
                      : c.kind === "enemy"
                        ? "actRow actEnemyRow"
                        : "actRow bossActRow";
                    const injuryClass = c.kind === "hero" && c.injured ? " heroInjured" : "";
                    const rowClass = done ? `${rowClassBase}${injuryClass} acted` : `${rowClassBase}${injuryClass}`;
                    const selectedCard = c.kind === "hero" ? game.chosen[c.id] : undefined;
                    const specialSpent = c.kind === "hero" && game.spent[c.id] != null && game.spent[c.id] !== game.turn;
                    const actionText = c.kind === "hero" && cardStat
                      ? actionEffectText(c.id, selectedCard, cardStat.move, Boolean(specialSpent), Boolean(hst?.injured))
                      : null;
                    const ownDefensiveStance = Boolean(
                      c.kind === "hero" && hero && hero.type === "bgveteran" && selectedCard === "special" && !specialSpent && !hst?.injured
                    );
                    const compactToughText = (() => {
                      if (!cardStat) {
                        return null;
                      }
                      let level = toughLevel(cardStat.tough);
                      if (ownDefensiveStance) {
                        level += 1;
                      }
                      return `TOUGH ${formatTough(level)}`;
                    })();
                    const enemySupply = c.kind === "enemy" ? getEnemySupplyForWarband(c.id, game.warband) : undefined;
                    return (
                      <div key={c.key} className={rowClass}>
                        <div className="actRowHead">
                          <span className="initNum">{String(c.init).padStart(2, "0")}</span>
                          <button className={done ? "btn ghost actMarkBtn acted" : "btn ghost actMarkBtn"} onClick={() => doToggleActivated(c.key)}>
                            {done ? "ACTED" : "MARK"}
                          </button>
                          {c.kind === "boss" && <span className="bossBadge">BOSS</span>}
                          <span className="nameWithIcon">
                            {c.kind === "hero" ? (
                              <BloodRavensIcon className="factionMark heroFactionMark" />
                            ) : (
                              <OrkIcon className="factionMark orkFactionMark" />
                            )}
                            <span className={c.kind === "boss" ? "strong red" : "strong"}>
                              {c.name.toUpperCase()}{c.count && c.count > 1 ? ` x${c.count}` : ""}
                            </span>
                          </span>
                          {c.kind === "hero" && c.injured && <span className="injuryBadge">INJURED</span>}
                          {c.kind === "hero" && <span className={hst?.injured ? "woundTag red" : "woundTag"}>{left}/{hero?.wounds}</span>}
                        </div>
                        {done ? (
                          <div className="actedSummary">
                            {compactToughText && <span className="actedTag">{compactToughText}</span>}
                            {ownDefensiveStance && <span className="actedTag">DEFENSIVE STANCE ACTIVE</span>}
                            {c.kind === "hero" && hero && hst && (
                              <>
                                <span className={hst.injured ? "woundTag red" : "woundTag"}>{left}/{hero.wounds}</span>
                                <Pips n={hero.wounds} left={left} tone={hst.injured ? "red" : "grn"} />
                                <span className="rowActions actedActions">
                                  <button className="btn" onClick={() => doHeroWound(c.id, 1)}>+ wound</button>
                                  <button className="btn" onClick={() => doHeroWound(c.id, -1)}>- wound</button>
                                </span>
                              </>
                            )}
                            {c.kind === "boss" && game.boss && (
                              <>
                                <span className="woundTag red">{game.boss.wounds - game.boss.damage}/{game.boss.wounds}</span>
                                <Pips n={game.boss.wounds} left={game.boss.wounds - game.boss.damage} tone="red" />
                                <span className="rowActions actedActions">
                                  <button className="btn" onClick={() => doBossWound(1)}>+ wound</button>
                                  <button className="btn" onClick={() => doBossWound(-1)}>- wound</button>
                                </span>
                              </>
                            )}
                            {c.kind === "enemy" && enemySupply != null && (
                              <>
                                <span className="woundTag">{c.count ?? 1}/{enemySupply}</span>
                                <span className="rowActions actedActions">
                                  <button className="btn" onClick={() => doAddOne(c.id)}>+ orc</button>
                                  <button className="btn" onClick={() => doDestroyOne(c.id)}>- orc</button>
                                </span>
                              </>
                            )}
                          </div>
                        ) : (
                          <>
                            {cardStat && <p className="statLine">{statLine(cardStat)}</p>}
                            {actionText && <p className="actionCardLine">{actionText}</p>}
                            {cardStat?.ability && <p className="abilityLine">▸ {cardStat.ability}</p>}
                            {c.kind === "hero" && hero && hst && (
                              <div className="activateWoundPanel">
                                <Pips n={hero.wounds} left={hero.wounds - hst.damage} tone={hst.injured ? "red" : "grn"} />
                                <div className="rowActions sideActions">
                                  <button className="btn" onClick={() => doHeroWound(c.id, 1)}>take wound</button>
                                  <button className="btn" onClick={() => doHeroWound(c.id, -1)}>heal</button>
                                </div>
                              </div>
                            )}
                            {c.kind === "enemy" && <button className="btn ghost terminateBtn" onClick={() => doDestroyOne(c.id)}>terminate 1</button>}
                            {c.kind === "boss" && game.boss && (
                              <div className="pipsRow">
                                <Pips n={game.boss.wounds} left={game.boss.wounds - game.boss.damage} tone="red" />
                                <span className="rowActions">
                                  <button className="btn" onClick={() => doBossWound(1)}>damage</button>
                                  <button className="btn" onClick={() => doBossWound(-1)}>undo</button>
                                </span>
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              </article>
            )}

            {step === "objectives" && (
              <article className="panel cardBlock">
                <p className="lbl">{game.phase === "assault" ? "Repair" : "Objective State"}</p>
                {(game.mode === "horde" || !game.bossSpawned) && (
                  <div className="objTests">
                    <p className="lbl">Objective Tests</p>
                    <div className="objTestGrid">
                      {game.phase === "assault"
                        ? game.heroes.map(id => {
                            const h = HEROES.find(x => x.id === id);
                            const injured = game.heroState[id]?.injured;
                            const obj = OBJECTIVE_STATS.hero[id]?.[injured ? "injured" : "healthy"];
                            return (
                              <div key={`ot-${id}`} className="objTestRow">
                                <span className={injured ? "red" : ""}>{h?.short.toUpperCase()}{injured ? " · INJURED" : ""}</span>
                                <span className="amb">OBJ {objectiveDiceText(obj ?? "—")}</span>
                              </div>
                            );
                          })
                        : Object.entries(
                            game.board.reduce<Record<string, number>>((acc, piece) => {
                              if (!piece.type.startsWith("boss:")) acc[piece.type] = (acc[piece.type] || 0) + 1;
                              return acc;
                            }, {})
                          ).map(([type, count]) => (
                            <div key={`ot-${type}`} className="objTestRow">
                              <span>{enemyName(type)} x{count}</span>
                              <span className="amb">OBJ {objectiveDiceText(OBJECTIVE_STATS.enemy[type])}</span>
                            </div>
                          ))}
                    </div>
                  </div>
                )}
                <div className="objectiveGrid">
                  {game.objectives.map(o => (
                    <div key={o.n} className="objectiveCell">
                      <button className={`vaultBtn ${o.state}`} onClick={() => doStepObjective(o.n, game.phase === "defence" ? -1 : +1)}>
                        <span className="vaultNum">{o.n}</span>
                        <span className="vaultState">{o.state.toUpperCase()}</span>
                      </button>
                      <button className="btn vaultUndo" onClick={() => doStepObjective(o.n, game.phase === "defence" ? +1 : -1)}>undo</button>
                    </div>
                  ))}
                </div>
                {game.phase === "assault" && game.board.length === 0 && (
                  <div className="deckCleansed">
                    <div className="deckCleansedBadge">DECK CLEANSED</div>
                    <p className="smallText dim">Recuperate, redeploy and rebuild the threat decks.</p>
                    <button className="btnKey major" onClick={doBeginDefence}>++ BEGIN DEFENCE ++</button>
                  </div>
                )}
              </article>
            )}

            {game.setupWave && game.turn === 1 && step === "cards" && !focusedStep && (
              <article className="panel cardBlock">
                <p className="lbl">Assault Setup Wave</p>
                <div className="stackCol">
                  {setupWaveGroups.map((group, i) => {
                    const g = asWaveGroup(group as unknown as Record<string, unknown>);
                    return (
                      <div key={`setup-${i}`} className="waveGroup">
                        <p className="strong">{g.label ?? "Setup Group"}</p>
                        <ul className="waveList">
                          {(g.placements ?? []).map((p, idx) => <li key={`setup-p-${idx}`}>{enemyName(p.type).toUpperCase()} at {p.sq}</li>)}
                        </ul>
                      </div>
                    );
                  })}
                </div>
              </article>
            )}

          </section>

          <aside className="sideCol">
            {showSideRail && (
              <article className="panel cardBlock strikeSquadPanel">
                <p className="lbl">Strike Squad</p>
                <div className="stackCol">
                  {game.heroes.map(id => {
                    const h = HEROES.find(x => x.id === id);
                    const st = game.heroState[id];
                    if (!h || !st) {
                      return null;
                    }
                    return (
                      <div key={`hs-${id}`} className="heroSideRow">
                        <div className="heroSideHead">
                          <span className={st.injured ? "heroSideName red" : "heroSideName"}>
                            <BloodRavensIcon className="factionMark heroFactionMark" />
                            <span>{h.short.toUpperCase()}{st.injured ? " · INJURED" : ""}</span>
                          </span>
                          <span className={st.injured ? "red" : ""}>{h.wounds - st.damage}/{h.wounds}</span>
                        </div>
                        <Pips n={h.wounds} left={h.wounds - st.damage} tone={st.injured ? "red" : "grn"} />
                        <div className="rowActions sideActions">
                          <button className="btn" onClick={() => doHeroWound(id, 1)}>take wound</button>
                          <button className="btn" onClick={() => doHeroWound(id, -1)}>heal</button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </article>
            )}

            {showSideRail && (
              <article className="panel cardBlock hostilesDeckPanel">
                <p className="lbl">Hostiles on deck</p>
                <div className="stackCol">
                  {game.boss && (
                    <div className="rosterRow bossRow">
                      <div className="rosterHead">
                        <span className="strong red">{game.boss.name.toUpperCase()}</span>
                        <span className="lbl red">{game.boss.wounds - game.boss.damage}/{game.boss.wounds}</span>
                      </div>
                      <Pips n={game.boss.wounds} left={game.boss.wounds - game.boss.damage} tone="red" />
                      <span className="rowActions">
                        <button className="btn" onClick={() => doBossWound(1)}>damage</button>
                        <button className="btn" onClick={() => doBossWound(-1)}>undo</button>
                      </span>
                    </div>
                  )}
                  {getWarbandEnemyTypes(game.warband)
                    .map(k => {
                      const v = ENEMIES[k];
                      const n = countOnBoard(game.board, k);
                      const supply = getEnemySupplyForWarband(k, game.warband);
                      const full = n >= supply;
                      return (
                        <div className="rosterRow" key={`e-${k}`}>
                          <div className="rosterHead">
                            <span className={n ? "rosterName strong" : "rosterName strong dim"}>
                              <OrkIcon className="factionMark orkFactionMark" />
                              <span>{v.name.toUpperCase()}</span>
                            </span>
                            <span className={full ? "lbl amb" : "lbl"}>{n}/{supply}</span>
                          </div>
                          <Pips n={supply} left={n} tone={full ? "amb" : "grn"} />
                          <span className="rowActions">
                            <button className="btn" disabled={!n} onClick={() => doDestroyOne(k)}>terminate</button>
                            <button className="btn" onClick={() => doAddOne(k)}>+1</button>
                          </span>
                        </div>
                      );
                    })}
                </div>
              </article>
            )}

            {(showSideRail || step === "spawn") && (
              <article className="panel cardBlock">
                <p className="lbl">Relics</p>
                {ownedRelics.length === 0 ? (
                  <p className="smallText dim">No ready relics.</p>
                ) : (
                  <div className="stackCol">
                    {ownedRelics.map(id => {
                      const relic = RELICS.find(r => r.id === id);
                      const used = game.usedRelics.includes(id);
                      if (!relic) {
                        return null;
                      }
                      const windowText = id === "phase"
                        ? "Use window: Activate - when a Hero is about to attack (before dice)."
                        : id === "orb"
                          ? "Use window: Activate - when a Hero activates."
                          : id === "capacitor"
                            ? "Use window: Spawn - after Enemies have spawned."
                            : id === "regenics"
                              ? "Use window: End of turn - use on Objectives step."
                              : id === "matrix"
                                ? "Use window: Spawn - at the start of turn (before spawning)."
                                : "Use window: Spawn - after Enemies have spawned.";
                      return (
                        <div className={used ? "relicTrayCard used" : "relicTrayCard"} key={`r-${id}`}>
                          <div className="relicTrayHead">
                            <strong>{relic.name}</strong>
                            <span className={used ? "lbl red" : "lbl amb"}>{used ? "EXPENDED" : "READY"}</span>
                          </div>
                          <p className="smallText dim">{relic.text}</p>
                          <p className="smallText dim">{windowText}</p>
                          {!used && id === "capacitor" && (
                            <p className="smallText dim">
                              {capacitorCanUseNow
                                ? "Pick one objective to advance (inactive -> idle, idle -> active)."
                                : "Usable on Spawn after enemies spawn."}
                            </p>
                          )}
                          {!used && id === "modulator" && (
                            <p className="smallText dim">
                              {capacitorCanUseNow
                                ? "Pick one active/idle objective to anchor the field this turn."
                                : "Usable on Spawn after enemies spawn."}
                            </p>
                          )}
                          {!used && id === "matrix" && (
                            <p className="smallText dim">
                              {matrixCanUseNow
                                ? "Use now to manually choose spawn sectors this turn."
                                : "Use at the start of Spawn before drawing/spawning."}
                            </p>
                          )}
                          <span className="rowActions">
                            {used ? (
                              <button className="btn" onClick={() => doUndoRelic(id)}>undo expend</button>
                            ) : id === "capacitor" ? (
                              capacitorCanUseNow ? (
                                capacitorEligibleObjectives.length > 0 ? (
                                  capacitorEligibleObjectives.map(obj => (
                                    <button key={`cap-${obj.n}`} className="btn" onClick={() => doUseArcaneCapacitor(obj.n)}>
                                      objective {obj.n}: {obj.state} {" -> "} {obj.state === "inactive" ? "idle" : "active"}
                                    </button>
                                  ))
                                ) : (
                                  <button className="btn" disabled>no eligible objective</button>
                                )
                              ) : (
                                <button className="btn" disabled>await spawn resolution</button>
                              )
                            ) : id === "modulator" ? (
                              capacitorCanUseNow ? (
                                modulatorEligibleObjectives.length > 0 ? (
                                  modulatorEligibleObjectives.map(obj => (
                                    <button key={`mod-${obj.n}`} className="btn" onClick={() => doUseParabolicModulator(obj.n)}>
                                      objective {obj.n}: {obj.state} anchor field
                                    </button>
                                  ))
                                ) : (
                                  <button className="btn" disabled>no eligible objective</button>
                                )
                              ) : (
                                <button className="btn" disabled>await spawn resolution</button>
                              )
                            ) : id === "regenics" ? (
                              onObjectivesStep ? (
                                regenicsTargets.length > 0 ? (
                                  regenicsTargets.map(t => (
                                    <button key={`regen-${t.id}`} className="btn" onClick={() => doUseSuperhumanRegenics(t.id)}>
                                      restore {t.short} (2 wounds)
                                    </button>
                                  ))
                                ) : (
                                  <button className="btn" disabled>no injured hero</button>
                                )
                              ) : (
                                <button className="btn" disabled>use on objectives step</button>
                              )
                            ) : id === "matrix" ? (
                              matrixCanUseNow ? (
                                <button className="btn" onClick={() => doUseRelic(id, "Reality Disruption Matrix active - manually choose each spawn sector this turn.")}>engage matrix</button>
                              ) : (
                                <button className="btn" disabled>use at spawn start</button>
                              )
                            ) : id === "phase" ? (
                              onActivateStep ? (
                                <button className="btn" onClick={() => doUseRelic(id, "Phase Alterator primed - next Hero attack this activation auto-damages the target (resolve on tabletop).")}>prime attack</button>
                              ) : (
                                <button className="btn" disabled>use on activate step</button>
                              )
                            ) : id === "orb" ? (
                              onActivateStep ? (
                                <button className="btn" onClick={() => doUseRelic(id, "Translocation Orb primed - move the activating Hero to any unoccupied square, then continue activation.")}>prime translocation</button>
                              ) : (
                                <button className="btn" disabled>use on activate step</button>
                              )
                            ) : (
                              <button className="btn" onClick={() => doUseRelic(id)}>expend relic</button>
                            )}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </article>
            )}

            {showSideRail && step !== "objectives" && (
              <article className="panel cardBlock">
                <p className="lbl">Hostile doctrine · {game.phase}</p>
                <p className="smallText dim">{behaviourText(game)}</p>
              </article>
            )}
          </aside>
        </div>

        <footer className="bottomBar">
          <button className="btn" onClick={prevStep} disabled={game.step === 0}>◂ back</button>
          <button className="btnKey" onClick={assaultDeckCleansed ? doBeginDefence : doAdvanceStep} disabled={spawnPending || game.relicPending}>
            {assaultDeckCleansed
              ? "++ BEGIN DEFENCE ++"
              : game.step === stepList.length - 1
                ? `END TURN ${game.turn}`
                : `NEXT: ${stepLabel(stepList[game.step + 1], game.phase).toUpperCase()} ▸`}
          </button>
        </footer>

        {game.relicPending && (
          <div className="overlay">
            <div className="panel overlayCard relicRecoveryOverlay">
              <p className="lbl">DEFENCE SETUP · STEP 5</p>
              <p className="relicRecoveryTitle">RELIC RECOVERY</p>
              <p className="smallText dim">Select {game.relicKeep} relic{game.relicKeep === 1 ? "" : "s"} to keep. The others are discarded.</p>
              <div className="relicRecoveryGrid">
                {game.relicOffer.map(id => {
                  const relic = RELICS.find(r => r.id === id);
                  const on = game.relicSelected.includes(id);
                  return (
                    <button key={`offer-${id}`} className={on ? "relicPickCard selected" : "relicPickCard"} onClick={() => doToggleRelic(id)}>
                      <p className="lbl">RELIC</p>
                      <strong>{relic?.name ?? id}</strong>
                      <span className="smallText dim">{relic?.text}</span>
                      <span className="relicPickAction">{on ? "SELECTED ✓" : "TAP TO SELECT"}</span>
                    </button>
                  );
                })}
              </div>
              <button className="btnKey major relicConfirmBtn" disabled={game.relicSelected.length !== game.relicKeep} onClick={doConfirmRelics}>
                CONFIRM {game.relicSelected.length}/{game.relicKeep} ▸
              </button>
            </div>
          </div>
        )}
    </main>
  );
}
