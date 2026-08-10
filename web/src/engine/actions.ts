export interface EnemyDefinition {
  name: string;
  supply: number;
}

export interface HeroDefinition {
  id: string;
  short: string;
  wounds: number;
}

export interface HeroRuntimeState {
  damage: number;
  injured: boolean;
}

export interface BoardPiece {
  id?: string;
  type: string;
  sq?: string;
}

export interface ActionsGameState {
  turn: number;
  board: BoardPiece[];
  boss: { name: string; damage: number; wounds: number } | null;
  bossDestroyed: boolean;
  heroState: Record<string, HeroRuntimeState | undefined>;
  chosen: Record<string, string>;
  spent: Record<string, number>;
  activated: string[];
  occupied: string[];
}

export interface DestroyOneDeps {
  enemies: Record<string, EnemyDefinition>;
}

export interface AddOneDeps {
  enemies: Record<string, EnemyDefinition>;
  uid: () => string;
  countOnBoard: (board: BoardPiece[], type: string) => number;
}

export interface HeroWoundDeps {
  heroes: HeroDefinition[];
}

export function destroyOne(g: ActionsGameState, type: string, deps: DestroyOneDeps): string[] {
  const idx = g.board.map(e => e.type).lastIndexOf(type);
  if (idx === -1) {
    return [];
  }
  g.board.splice(idx, 1);
  return [`${deps.enemies[type].name} destroyed.`];
}

export function addOne(g: ActionsGameState, type: string, deps: AddOneDeps): boolean {
  if (deps.countOnBoard(g.board, type) >= deps.enemies[type].supply) {
    return false;
  }
  g.board.push({ id: deps.uid(), type, sq: "manual" });
  return true;
}

export function bossWound(g: ActionsGameState, delta: number): string[] {
  if (!g.boss) {
    return [];
  }
  g.boss.damage = Math.max(0, Math.min(g.boss.wounds, g.boss.damage + delta));
  if (g.boss.damage >= g.boss.wounds) {
    const name = g.boss.name;
    g.board = g.board.filter(x => !x.type.startsWith("boss:"));
    g.boss = null;
    g.bossDestroyed = true;
    return [`${name} destroyed — play the turn out; victory is confirmed at end of turn.`];
  }
  return [];
}

export function heroWound(g: ActionsGameState, id: string, delta: number, deps: HeroWoundDeps): string[] {
  const h = deps.heroes.find(x => x.id === id);
  const st = g.heroState[id];
  if (!h || !st) {
    return [];
  }
  st.damage = Math.max(0, Math.min(h.wounds, st.damage + delta));

  if (st.damage >= h.wounds && !st.injured) {
    st.injured = true;
    return [`${h.short} is Injured — flip the datacard.`];
  }

  if (st.damage < h.wounds && st.injured) {
    st.injured = false;
    return [`${h.short} is no longer Injured.`];
  }

  return [];
}

export function chooseCard(g: ActionsGameState, heroId: string, cardId: string): void {
  g.chosen = g.chosen || {};
  g.spent = g.spent || {};

  const prev = g.chosen[heroId];
  if (prev === "special" && g.spent[heroId] === g.turn) {
    delete g.spent[heroId];
  }

  if (prev === cardId) {
    delete g.chosen[heroId];
    return;
  }

  g.chosen[heroId] = cardId;
  if (cardId === "special") {
    g.spent[heroId] = g.turn;
  }
}

export function toggleActivated(g: ActionsGameState, key: string): void {
  g.activated = g.activated.includes(key)
    ? g.activated.filter(k => k !== key)
    : [...g.activated, key];
}

export function toggleSquare(g: ActionsGameState, sq: string): void {
  const occ = g.occupied || [];
  g.occupied = occ.includes(sq) ? occ.filter(x => x !== sq) : [...occ, sq];
}

export function clearSquares(g: ActionsGameState): string[] {
  g.occupied = [];
  return ["Deployment squares cleared."];
}
