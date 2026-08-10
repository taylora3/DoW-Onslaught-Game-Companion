import type { HeroDefinition } from "../engine/actions";

export interface HeroData extends HeroDefinition {
  name: string;
  short: string;
  role: string;
  type: string;
  init: number;
  wounds: number;
}

export interface EnemyData {
  name: string;
  init: number;
  supply: number;
  warband: WarbandKey;
}

/* Nine models across five datacard types. Duplicates of a type share stats,
   ability and Battle Scar exactly — only name, portrait and flavour differ. */
export const HEROES: HeroData[] = [
  { id: "xacharus", name: "Judiciar Xacharus", short: "Xacharus", role: "Judiciar", type: "judiciar", init: 2, wounds: 10 },
  { id: "zaephus", name: "Brother Zaephus", short: "Zaephus", role: "Bladeguard Veteran", type: "bgveteran", init: 4, wounds: 10 },
  { id: "utharel", name: "Brother Utharel", short: "Utharel", role: "Bladeguard Veteran", type: "bgveteran", init: 4, wounds: 10 },
  { id: "menadiel", name: "Brother Menadiel", short: "Menadiel", role: "Bladeguard Veteran", type: "bgveteran", init: 4, wounds: 10 },
  { id: "barachius", name: "Brother Barachius", short: "Barachius", role: "Bladeguard Ancient", type: "bgancient", init: 6, wounds: 10 },
  { id: "aphrael", name: "Brother Aphrael", short: "Aphrael", role: "Eradicator", type: "eradicator", init: 6, wounds: 10 },
  { id: "arkos", name: "Brother Arkos", short: "Arkos", role: "Eradicator", type: "eradicator", init: 6, wounds: 10 },
  { id: "rathion", name: "Brother Rathion", short: "Rathion", role: "Eradicator", type: "eradicator", init: 6, wounds: 10 },
  { id: "kastiel", name: "Chaplain Kastiel", short: "Kastiel", role: "Chaplain", type: "chaplain", init: 8, wounds: 10 },
];

export const DECKS = {
  alpha: {
    major: [
      [["nob", 1], ["boy", 3]], [["nob", 1], ["boy", 3]], [["meganob", 2]], [["meganob", 2]],
      [["meganob", 1], ["nob", 2]], [["meganob", 1], ["nob", 2]], [["nob", 2], ["boy", 2]], [["boy", 4]],
    ],
    minor: [
      [["nob", 2]], [["nob", 2]], [["nob", 1], ["boy", 1]], [["nob", 1], ["boy", 1]],
      [["boy", 2]], [["boy", 2]], [["boy", 2]], [["meganob", 1], ["boy", 1]],
    ],
  },
  beta: {
    major: [
      [["kommando", 2], ["gretchin", 2]], [["kommando", 2], ["gretchin", 2]],
      [["kommando", 1], ["gretchin", 3]], [["kommando", 1], ["gretchin", 3]],
      [["mek", 1], ["kommando", 2]], [["mek", 1], ["kommando", 2]],
      [["mek", 1], ["kommando", 1], ["gretchin", 3]], [["mek", 1], ["kommando", 1], ["gretchin", 3]],
    ],
    minor: [
      [["mek", 1], ["kommando", 1]], [["mek", 1], ["kommando", 1]],
      [["kommando", 1], ["gretchin", 1]], [["kommando", 1], ["gretchin", 1]],
      [["mek", 1], ["gretchin", 1]], [["mek", 1], ["gretchin", 1]],
      [["mek", 1], ["gretchin", 2]], [["mek", 1], ["gretchin", 2]],
    ],
  },
  gamma: {
    major: [
      [["gnob", 1], ["burna", 1], ["loota", 1]], [["gnob", 1], ["burna", 1], ["loota", 1]],
      [["gnob", 1], ["burna", 2]], [["gnob", 1], ["burna", 2]],
      [["burna", 1], ["loota", 2]], [["burna", 1], ["loota", 2]],
      [["gnob", 1], ["loota", 2]], [["gnob", 1], ["loota", 2]],
    ],
    minor: [
      [["gnob", 1], ["burna", 1]], [["burna", 2]], [["burna", 2]],
      [["gnob", 2], ["burna", 1]], [["gnob", 2], ["loota", 1]],
      [["loota", 2]], [["loota", 2]], [["gnob", 1], ["loota", 1]],
    ],
  },
  delta: {
    major: [
      [["boy", 2], ["gretchin", 2]], [["boy", 2], ["gretchin", 2]],
      [["boy", 1], ["gretchin", 3]], [["boy", 1], ["gretchin", 3]],
      [["nob", 1], ["boy", 2]], [["nob", 1], ["boy", 2]],
      [["nob", 1], ["boy", 1], ["gretchin", 3]], [["nob", 1], ["boy", 1], ["gretchin", 3]],
    ],
    minor: [
      [["nob", 1], ["boy", 1]], [["nob", 1], ["boy", 1]],
      [["boy", 1], ["gretchin", 1]], [["boy", 1], ["gretchin", 1]],
      [["nob", 1], ["gretchin", 1]], [["nob", 1], ["gretchin", 1]],
      [["nob", 1], ["gretchin", 2]], [["nob", 1], ["gretchin", 2]],
    ],
  },
} as const;

export type WarbandKey = keyof typeof DECKS;

export const ENEMIES: Record<string, EnemyData> = {
  boy: { name: "Boy", init: 7, supply: 12, warband: "alpha" },
  nob: { name: "Nob", init: 5, supply: 8, warband: "alpha" },
  meganob: { name: "Meganob", init: 9, supply: 5, warband: "alpha" },
  kommando: { name: "Kommando", init: 5, supply: 8, warband: "beta" },
  gretchin: { name: "Gretchin", init: 3, supply: 15, warband: "beta" },
  mek: { name: "Mek", init: 7, supply: 8, warband: "beta" },
  burna: { name: "Burna Boy", init: 7, supply: 8, warband: "gamma" },
  gnob: { name: "Nob", init: 5, supply: 8, warband: "gamma" },
  loota: { name: "Loota", init: 3, supply: 9, warband: "gamma" },
};

const WARBAND_SUPPLY_OVERRIDES: Partial<Record<WarbandKey, Partial<Record<string, number>>>> = {
  delta: {
    boy: 20,
    gretchin: 10,
    nob: 4,
  },
};

export function getEnemySupplyForWarband(type: string, warband: WarbandKey): number {
  const enemy = ENEMIES[type];
  if (!enemy) {
    return 0;
  }
  return WARBAND_SUPPLY_OVERRIDES[warband]?.[type] ?? enemy.supply;
}

export function getWarbandEnemyTypes(warband: WarbandKey): string[] {
  const types = new Set<string>();
  const deck = DECKS[warband];
  [...deck.major, ...deck.minor].forEach(card => {
    card.forEach(([type]) => {
      types.add(type);
    });
  });
  return [...types];
}

export const BOSSES = [
  { id: "warboss", name: "Warboss", init: 3, wounds: 8 },
  { id: "weirdboy", name: "Weirdboy", init: 9, wounds: 8 },
  { id: "bigmek", name: "Big Mek", init: 1, wounds: 8 },
] as const;

export const RELICS = [
  { id: "phase", name: "Phase Alterator", text: "Use this Relic once when a Hero is about to make an attack, before rolling the dice. Do not roll any dice. The Enemy being attacked is automatically damaged." },
  { id: "orb", name: "Translocation Orb", text: "Use this Relic once when a Hero activates. Move that Hero to any unoccupied square on the game board. That Hero then activates normally." },
  { id: "capacitor", name: "Arcane Capacitor", text: "Use this Relic once after the Enemies have spawned. Select one inactive objective and make it idle, or select one idle objective and make it active." },
  { id: "regenics", name: "Superhuman Regenics", text: "Use this Relic once at the end of a turn in which a Hero becomes Injured. That Hero regains 2 of its wounds and is no longer Injured." },
  { id: "matrix", name: "Reality Disruption Matrix", text: "Use this Relic once at the start of a turn. Until the end of the turn, each time you would draw a Sector card when spawning Enemies (including Bosses), choose which sector they appear in instead." },
  { id: "modulator", name: "Parabolic Modulator", text: "Use this Relic once after the Enemies have spawned. Select one objective that is active or idle. Every Enemy visible to that objective will not activate this turn, and will not interact with objectives this turn." },
] as const;

export const TIERS = [
  { min: 62, name: "A Mighty Triumph" },
  { min: 45, name: "Crushing Victory" },
  { min: 28, name: "Duty Done" },
  { min: 0, name: "A Costly Victory" },
];

export const DIFFICULTY = {
  easy: { label: "Easy", regain: "All", twists: 1, surges: 3 },
  medium: { label: "Medium", regain: "2", twists: 2, surges: 3 },
  hard: { label: "Hard", regain: "1", twists: 2, surges: 2 },
  ultra: { label: "Ultra", regain: "0", twists: 3, surges: 1 },
} as const;

export const SIDES = {
  I: { label: "recommended first battle", sectors: { A: 5, B: 5, C: 4, D: 4 } },
  II: { label: "alternate deck", sectors: { A: 4, B: 4, C: 5, D: 4 } },
} as const;

export const STEPS = {
  assault: ["cards", "activate", "objectives"],
  defence: ["spawn", "cards", "activate", "objectives"],
} as const;

export const TWISTS = [
  { id: "keep", name: "They Keep Coming!", text: "After spawning this turn, draw an extra Minor Threat + Sector and spawn those too.", defer: "bonusMinor" },
  { id: "tough", name: "Inhuman Resistance", text: "Every Enemy's Tough improves by −1 die this turn (attackers subtract 1 extra die)." },
  { id: "shock", name: "Cataclysmic Shockwave", text: "Subtract 2 from every Hero's Move this turn." },
  { id: "kunnin", name: "Brutal But Kunnin'", text: "Subtract 2 from the Initiative of any Boyz, Gretchin or Burna Boyz this turn (they act earlier)." },
];

export const SURGE = { id: "prepare", name: "Prepare Positions", text: "Return all spent Special Action cards to the Heroes that used them.", good: true };

/* Special Action card is shared by every model of a datacard type. */
export const SPECIAL_BY_TYPE: Record<string, string> = {
  judiciar: "Wide Strike",
  bgveteran: "Defensive Stance",
  bgancient: "Unveil the Relic",
  eradicator: "Sweeping Firepower",
  chaplain: "Force of Rage",
};

export const SPECIALS: Record<string, string> = Object.fromEntries(
  HEROES.map(h => [h.id, SPECIAL_BY_TYPE[h.type]])
);

/* Canonical Special Action effect summaries from action cards, keyed by datacard type. */
export const SPECIAL_EFFECT_BY_TYPE: Record<string, string> = {
  judiciar: "Melee 1D 4+ [KB] this turn; may attack up to 3 different adjacent Enemies (roll separately).",
  bgveteran: "This Hero Tough improves by -1 this turn; while adjacent, one other non-Bladeguard-Veteran Hero also gets Tough -1.",
  bgancient: "Init becomes 2 this turn; this Hero and each other visible Hero add +1 attack die (after Tough reduction).",
  eradicator: "May use Ranged 1D 3+ [KB] this turn; can target adjacent Enemies and may attack 2 adjacent-to-each-other Enemies.",
  chaplain: "Init becomes 3 this turn; each Enemy within 5 squares must move as close as possible to this Hero when it activates.",
};

export const SPECIAL_ACTION_EFFECTS: Record<string, string> = Object.fromEntries(
  HEROES.map(h => [h.id, SPECIAL_EFFECT_BY_TYPE[h.type]])
);

export interface CombatStat {
  move: string;
  melee: string;
  ranged: string;
  tough: string;
  ability: string;
}

export const CARD_STATS: {
  enemy: Record<string, CombatStat>;
  boss: Record<string, CombatStat>;
  hero: Record<string, { healthy: CombatStat; injured: CombatStat }>;
} = {
  enemy: {
    boy: { move: "4", melee: "1D 5+", ranged: "1D 6+", tough: "-", ability: "" },
    nob: { move: "4", melee: "2D 5+ [KB]", ranged: "2D 6+", tough: "-1", ability: "Fierce Onslaught: in the Defence phase, this Enemy's Move value is 5 during the turn it is set up on the board." },
    meganob: { move: "3", melee: "2D 4+", ranged: "2D 6+ [KB]", tough: "-2", ability: "Savage Demise: when this Enemy is destroyed by an attack, roll one dice — on a 4+ it attacks immediately (if able), and is then removed from the board." },
    kommando: { move: "4", melee: "2D 5+", ranged: "1D 4+ [KB]", tough: "-", ability: "Stealthy Cunning: this Enemy can only be attacked by adjacent Heroes." },
    gretchin: { move: "4", melee: "1D 6+", ranged: "1D 6+", tough: "-", ability: "Sneaky Gits: when a Hero starts a move (not Knockback or Indomitable Assault movement), roll one dice per Gretchin adjacent to that Hero. If any rolls a 6, the Hero loses 1 wound after finishing the move." },
    mek: { move: "4", melee: "2D 5+", ranged: "4D 6+ [KB]", tough: "-1", ability: "Mekaniak: can move through other Enemy pieces (but cannot end a move on any game piece). In the Defence phase, when moving, if it is not already adjacent to an active/idle objective and there is no Enemy Boss on the board, it always moves as close as possible to the nearest active or idle objective." },
    burna: { move: "4", melee: "2D 6+", ranged: "2D 6+", tough: "-1", ability: "Scorch and Burn: instead of attacking one Hero on its activation, this Enemy attacks the two closest Heroes (roll each separately). If only one Hero is available, it attacks once." },
    gnob: { move: "4", melee: "3D 5+ [KB]", ranged: "2D 6+", tough: "-1", ability: "Fierce Onslaught: in the Defence phase, this Enemy's Move value is 5 during the turn it is set up on the board." },
    loota: { move: "4", melee: "2D 5+", ranged: "3D 5+", tough: "-1", ability: "Dakka! Dakka!: each time this Enemy attacks, if one or more non-adjacent Heroes are visible to it, it attacks one of them with its ranged weapon instead of using melee on an adjacent Hero." },
  },
  boss: {
    warboss: { move: "4", melee: "4D 4+", ranged: "2D 5+", tough: "-2", ability: "Brutish Strength:\n• Ignores the Knockback rule on weapons Heroes attack it with.\n• Instead of attacking one Hero on its activation, it attacks every adjacent Hero once (roll each separately)." },
    weirdboy: { move: "5", melee: "2D 6+", ranged: "2D 6+", tough: "-", ability: "Unleash the Waaagh!:\n• At the start of the turn, roll one dice. 1-3: this Enemy regains 1 wound. 4-6: subtract 2 from every Enemy's Initiative (min 1) this turn.\n• Instead of attacking one Hero on its activation, it attacks every visible Hero (roll each separately)." },
    bigmek: { move: "5", melee: "—", ranged: "3D 3+ [KB]", tough: "-1", ability: "Eradicate the Weak:\n• Always attacks with its ranged weapon, and may do so against adjacent Heroes.\n• Always targets the visible Hero with the fewest wounds remaining.\n• Attacks twice per activation (may hit the same Hero twice)." },
  },
  hero: {
    xacharus: {
      healthy: { move: "5", melee: "2D 3+ [KB]", ranged: "1D 5+", tough: "-", ability: "Indomitable Assault: once per turn, when this Hero's melee attack moves an Enemy via Knockback, the Hero may step into the square the Enemy vacated." },
      injured: { move: "2", melee: "1D 5+", ranged: "1D 5+", tough: "—", ability: "Battle Scar: cannot use the Wide Strike Special Action card." },
    },
    kastiel: {
      healthy: { move: "4", melee: "4D 5+", ranged: "1D 4+", tough: "-1", ability: "Righteous Fury: when this Hero activates, it may attack and move in either order." },
      injured: { move: "2", melee: "1D 5+", ranged: "1D 5+", tough: "—", ability: "Battle Scar: cannot use the Force of Rage Special Action card." },
    },
    barachius: {
      healthy: { move: "5", melee: "2D 6+", ranged: "3D 5+", tough: "-1", ability: "Keeper of Relics: in the Defence phase Setup step, reveal 1 additional Relic card and keep 2 Relics instead of 1.\n\n(Horde mode replacement — Direst Moment: once per game, while not Injured, use one Relic not yet gained this game; it can no longer be gained.)" },
      injured: { move: "2", melee: "1D 5+", ranged: "1D 5+", tough: "—", ability: "Battle Scar: cannot use the Unveil the Relic Special Action card." },
    },
    aphrael: {
      healthy: { move: "4", melee: "1D 5+", ranged: "2D 4+ [KB]", tough: "-", ability: "Searing Beam: when attacking with a ranged weapon, this Hero may target an Enemy that is not visible to it, provided the Enemy is within 5 squares." },
      injured: { move: "2", melee: "1D 5+", ranged: "1D 5+", tough: "—", ability: "Battle Scar: cannot use the Sweeping Firepower Special Action card." },
    },
    zaephus: {
      healthy: { move: "5", melee: "3D 4+ [KB]", ranged: "1D 5+", tough: "-", ability: "Stalwart: when this Hero is attacked by a weapon with the Knockback rule, you may choose to ignore the Knockback." },
      injured: { move: "2", melee: "1D 5+", ranged: "1D 5+", tough: "—", ability: "Battle Scar: cannot use the Defensive Stance Special Action card." },
    },
    utharel: {
      healthy: { move: "5", melee: "3D 4+ [KB]", ranged: "1D 5+", tough: "-", ability: "Stalwart: when this Hero is attacked by a weapon with the Knockback rule, you may choose to ignore the Knockback." },
      injured: { move: "2", melee: "1D 5+", ranged: "1D 5+", tough: "—", ability: "Battle Scar: cannot use the Defensive Stance Special Action card." },
    },
    menadiel: {
      healthy: { move: "5", melee: "3D 4+ [KB]", ranged: "1D 5+", tough: "-", ability: "Stalwart: when this Hero is attacked by a weapon with the Knockback rule, you may choose to ignore the Knockback." },
      injured: { move: "2", melee: "1D 5+", ranged: "1D 5+", tough: "—", ability: "Battle Scar: cannot use the Defensive Stance Special Action card." },
    },
    arkos: {
      healthy: { move: "4", melee: "1D 5+", ranged: "2D 4+ [KB]", tough: "-", ability: "Searing Beam: when attacking with a ranged weapon, this Hero may target an Enemy that is not visible to it, provided the Enemy is within 5 squares." },
      injured: { move: "2", melee: "1D 5+", ranged: "1D 5+", tough: "—", ability: "Battle Scar: cannot use the Sweeping Firepower Special Action card." },
    },
    rathion: {
      healthy: { move: "4", melee: "1D 5+", ranged: "2D 4+ [KB]", tough: "-", ability: "Searing Beam: when attacking with a ranged weapon, this Hero may target an Enemy that is not visible to it, provided the Enemy is within 5 squares." },
      injured: { move: "2", melee: "1D 5+", ranged: "1D 5+", tough: "—", ability: "Battle Scar: cannot use the Sweeping Firepower Special Action card." },
    },
  },
};

export const OBJECTIVE_STATS: {
  hero: Record<string, { healthy: string; injured: string }>;
  enemy: Record<string, string>;
} = {
  hero: {
    xacharus: { healthy: "2D 5+", injured: "1D 5+" },
    kastiel: { healthy: "3D 4+", injured: "1D 5+" },
    barachius: { healthy: "2D 2+", injured: "1D 5+" },
    aphrael: { healthy: "3D 5+", injured: "1D 5+" },
    zaephus: { healthy: "2D 6+", injured: "1D 5+" },
    utharel: { healthy: "2D 6+", injured: "1D 5+" },
    menadiel: { healthy: "2D 6+", injured: "1D 5+" },
    arkos: { healthy: "3D 5+", injured: "1D 5+" },
    rathion: { healthy: "3D 5+", injured: "1D 5+" },
  },
  enemy: {
    boy: "2D 6+", nob: "2D 5+", meganob: "2D 5+",
    gretchin: "2D 6+", kommando: "2D 5+", mek: "2D 4+",
    burna: "2D 5+", gnob: "2D 5+", loota: "2D 4+",
  },
};

export function diceText(v: string): string {
  const m = String(v || "—").match(/^(\d+)D\s*(.*)$/);
  return m ? "🎲".repeat(Number(m[1])) + " " + m[2] : String(v || "—");
}

export function statLine(s: CombatStat): string {
  return `MOVE ${s.move}  │  MELEE ${diceText(s.melee)}  │  RANGED ${diceText(s.ranged)}  │  TOUGH ${s.tough}`;
}

export function objectiveDiceText(v: string): string {
  return diceText(v);
}

export function behaviourText(g: { phase: string; mode: string; bossSpawned: boolean }): string {
  const objPhase = g.phase === "defence" && (g.mode === "horde" || !g.bossSpawned);
  return `MOVE: adjacent to an unbloodied brother → hold.${objPhase ? " Else adjacent to an active/idle vault → hold." : ""} Else close on ${objPhase ? "the nearer of vault or unbloodied brother" : "the nearest unbloodied brother"}. ATTACK: adjacent → melee, else ranged at a visible unbloodied brother. Injured brothers are ignored.`;
}

export type SideKey = keyof typeof SIDES;
export type DifficultyKey = keyof typeof DIFFICULTY;
