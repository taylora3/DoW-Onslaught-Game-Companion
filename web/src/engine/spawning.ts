export interface SpawnPiece {
  id: string;
  type: string;
  sq: string;
}

export interface SideDefinition {
  sectors: Record<string, number>;
}

export interface EnemyDefinition {
  name: string;
  supply: number;
}

export interface SpawnGameState {
  side: string;
  occupied: string[];
  board: SpawnPiece[];
  sectorDeck: string[];
  sectorUsed: string[];
}

export interface SpawnPlacement {
  type: string;
  sq: string;
}

export interface SpawnGroup {
  label: string;
  placements: SpawnPlacement[];
  skipped: string[];
}

export interface FreeSquareDeps {
  sides: Record<string, SideDefinition>;
}

export interface DrawSectorDeps {
  shuffle: <T>(items: T[]) => T[];
}

export interface SpawnListDeps {
  sides: Record<string, SideDefinition>;
  enemies: Record<string, EnemyDefinition>;
  uid: () => string;
  shuffle: <T>(items: T[]) => T[];
  countOnBoard: (board: SpawnPiece[], type: string) => number;
}

export function freeSquare(g: SpawnGameState, letter: string, taken: Set<string>, deps: FreeSquareDeps): string | null {
  const max = deps.sides[g.side].sectors[letter];
  const occ = g.occupied || [];
  for (let n = 1; n <= max; n++) {
    const sq = `${letter}-${n}`;
    if (!occ.includes(sq) && !taken.has(sq)) {
      return sq;
    }
  }
  return null;
}

export function drawSector(g: SpawnGameState, deps: DrawSectorDeps): string {
  if (!g.sectorDeck.length) {
    g.sectorDeck = deps.shuffle(g.sectorUsed);
    g.sectorUsed = [];
  }
  const s = g.sectorDeck.pop() as string;
  g.sectorUsed.push(s);
  return s;
}

export function spawnList(
  g: SpawnGameState,
  list: Array<[string, number]>,
  label: string,
  deps: SpawnListDeps
): SpawnGroup {
  let sector = drawSector(g, { shuffle: deps.shuffle });
  const taken = new Set<string>();
  const placements: SpawnPlacement[] = [];
  const skipped: string[] = [];

  list.forEach(([type, n]) => {
    for (let i = 0; i < n; i++) {
      if (deps.countOnBoard(g.board, type) >= deps.enemies[type].supply) {
        skipped.push(deps.enemies[type].name);
        continue;
      }

      let sq = freeSquare(g, sector, taken, { sides: deps.sides });
      if (!sq) {
        sector = drawSector(g, { shuffle: deps.shuffle });
        sq = freeSquare(g, sector, taken, { sides: deps.sides });
      }
      if (!sq) {
        skipped.push(deps.enemies[type].name);
        continue;
      }

      taken.add(sq);
      g.occupied.push(sq);
      g.board.push({ id: deps.uid(), type, sq });
      placements.push({ type, sq });
    }
  });

  return { label: `${label} — Sector ${sector}`, placements, skipped };
}
