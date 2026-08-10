const Store = {
  async get(k) { const v = localStorage.getItem(k); return v == null ? null : { key:k, value:v }; },
  async set(k,v) { localStorage.setItem(k,v); return { key:k, value:v }; }
};
const { useState, useEffect, useRef, useCallback } = React;
/* =====================================================================
   ONSLAUGHT — COGITATOR TERMINAL
   Guided turn runner styled as an Imperial tactical cogitator.
   Responsive: single column on phone, three columns on laptop.
   ===================================================================== */
const THEME = `
:root{
  --grn:#8dff6a; --grn-mid:#5fbf47; --grn-dim:#2f6b28; --grn-deep:#16331240;
  --amb:#ffc04d; --red:#ff5f4a; --bg:#050b04; --panel:#0a1a08;
}
*{box-sizing:border-box}
.crt{
  min-height:100vh; background:
    radial-gradient(ellipse at 50% 0%, #0d2109 0%, #050b04 70%);
  color:var(--grn); font-family:ui-monospace,"SF Mono",Menlo,Consolas,"Courier New",monospace;
  position:relative;
}
.crt::before{
  content:""; position:fixed; inset:0; pointer-events:none; z-index:50;
  background:repeating-linear-gradient(0deg, rgba(0,0,0,.28) 0 1px, transparent 1px 3px);
  mix-blend-mode:multiply;
}
.crt::after{
  content:""; position:fixed; inset:0; pointer-events:none; z-index:51;
  background:radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,.55) 100%);
}
.glow{ text-shadow:0 0 4px rgba(141,255,106,.55), 0 0 12px rgba(141,255,106,.2); }
.panel{
  border:1px solid var(--grn-dim); background:linear-gradient(180deg, rgba(20,50,16,.55), rgba(6,16,5,.55));
  position:relative;
}
.panel::before,.panel::after{
  content:""; position:absolute; width:7px; height:7px; border:1px solid var(--grn-mid);
}
.panel::before{ top:-1px; left:-1px; border-right:0; border-bottom:0; }
.panel::after{ bottom:-1px; right:-1px; border-left:0; border-top:0; }
.lbl{ font-size:10px; letter-spacing:.22em; text-transform:uppercase; color:var(--grn-mid); }
.inv{ background:var(--grn); color:#04120a; text-shadow:none; }
.inv-amb{ background:var(--amb); color:#1a1000; text-shadow:none; }
.inv-red{ background:var(--red); color:#170300; text-shadow:none; }
.btn{
  border:1px solid var(--grn-dim); color:var(--grn); background:rgba(20,50,16,.35);
  letter-spacing:.1em; text-transform:uppercase; font-size:12px; transition:none;
}
.btn:hover:not(:disabled){ border-color:var(--grn); background:rgba(40,90,30,.5); }
.btn:disabled{ opacity:.3 }
.btn-key{ background:var(--grn); color:#04120a; border:1px solid var(--grn); font-weight:700; }
.btn-key:hover{ background:#a8ff8f; }
.btn-key:disabled{ background:var(--grn-dim); color:#0a1a08; border-color:var(--grn-dim); }
.dim{ color:var(--grn-mid); }
.faint{ color:var(--grn-dim); }
.amb{ color:var(--amb) } .red{ color:var(--red) }
.rule{ border-top:1px solid var(--grn-deep); }
.hatch{ background-image:repeating-linear-gradient(45deg, var(--grn-deep) 0 4px, transparent 4px 8px); }
input,button{ font-family:inherit }
`;
const ENEMIES = {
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
const CARD_STATS = {"enemy":{"boy":{"move":"4","melee":"1D 5+","ranged":"1D 6+","tough":"-","ability":""},"nob":{"move":"4","melee":"2D 5+ [KB]","ranged":"2D 6+","tough":"-1","ability":"Fierce Onslaught: in the Defence phase, this Enemy's Move value is 5 during the turn it is set up on the board."},"meganob":{"move":"3","melee":"2D 4+","ranged":"2D 6+ [KB]","tough":"-2","ability":"Savage Demise: when this Enemy is destroyed by an attack, roll one dice — on a 4+ it attacks immediately (if able), and is then removed from the board."},"kommando":{"move":"4","melee":"2D 5+","ranged":"1D 4+ [KB]","tough":"-","ability":"Stealthy Cunning: this Enemy can only be attacked by adjacent Heroes."},"gretchin":{"move":"4","melee":"1D 6+","ranged":"1D 6+","tough":"-","ability":"Sneaky Gits: when a Hero starts a move (not Knockback or Indomitable Assault movement), roll one dice per Gretchin adjacent to that Hero. If any rolls a 6, the Hero loses 1 wound after finishing the move."},"mek":{"move":"4","melee":"2D 5+","ranged":"4D 6+ [KB]","tough":"-1","ability":"Mekaniak: can move through other Enemy pieces (but cannot end a move on any game piece). In the Defence phase, when moving, if it is not already adjacent to an active/idle objective and there is no Enemy Boss on the board, it always moves as close as possible to the nearest active or idle objective."},"burna":{"move":"4","melee":"2D 6+","ranged":"2D 6+","tough":"-1","ability":"Scorch and Burn: instead of attacking one Hero on its activation, this Enemy attacks the two closest Heroes (roll each separately). If only one Hero is available, it attacks once."},"gnob":{"move":"4","melee":"3D 5+ [KB]","ranged":"2D 6+","tough":"-1","ability":"Fierce Onslaught: in the Defence phase, this Enemy's Move value is 5 during the turn it is set up on the board."},"loota":{"move":"4","melee":"2D 5+","ranged":"3D 5+","tough":"-1","ability":"Dakka! Dakka!: each time this Enemy attacks, if one or more non-adjacent Heroes are visible to it, it attacks one of them with its ranged weapon instead of using melee on an adjacent Hero."}},"boss":{"warboss":{"move":"4","melee":"4D 4+","ranged":"2D 5+","tough":"-2","ability":"Brutish Strength:\n• Ignores the Knockback rule on weapons Heroes attack it with.\n• Instead of attacking one Hero on its activation, it attacks every adjacent Hero once (roll each separately)."},"weirdboy":{"move":"5","melee":"2D 6+","ranged":"2D 6+","tough":"-","ability":"Unleash the Waaagh!:\n• At the start of the turn, roll one dice. 1-3: this Enemy regains 1 wound. 4-6: subtract 2 from every Enemy's Initiative (min 1) this turn.\n• Instead of attacking one Hero on its activation, it attacks every visible Hero (roll each separately)."},"bigmek":{"move":"5","melee":"—","ranged":"3D 3+ [KB]","tough":"-1","ability":"Eradicate the Weak:\n• Always attacks with its ranged weapon, and may do so against adjacent Heroes.\n• Always targets the visible Hero with the fewest wounds remaining.\n• Attacks twice per activation (may hit the same Hero twice)."}},"hero":{"xacharus":{"healthy":{"move":"5","melee":"2D 3+ [KB]","ranged":"1D 5+","tough":"-","ability":"Indomitable Assault: once per turn, when this Hero's melee attack moves an Enemy via Knockback, the Hero may step into the square the Enemy vacated."},"injured":{"move":"2","melee":"1D 5+","ranged":"1D 5+","tough":"—","ability":"Battle Scar: cannot use the Wide Strike Special Action card."}},"kastiel":{"healthy":{"move":"4","melee":"4D 5+","ranged":"1D 4+","tough":"-1","ability":"Righteous Fury: when this Hero activates, it may attack and move in either order."},"injured":{"move":"2","melee":"1D 5+","ranged":"1D 5+","tough":"—","ability":"Battle Scar: cannot use the Force of Rage Special Action card."}},"barachius":{"healthy":{"move":"5","melee":"2D 6+","ranged":"3D 5+","tough":"-1","ability":"Keeper of Relics: in the Defence phase Setup step, reveal 1 additional Relic card and keep 2 Relics instead of 1.\n\n(Horde mode replacement — Direst Moment: once per game, while not Injured, use one Relic not yet gained this game; it can no longer be gained.)"},"injured":{"move":"2","melee":"1D 5+","ranged":"1D 5+","tough":"—","ability":"Battle Scar: cannot use the Unveil the Relic Special Action card."}},"aphrael":{"healthy":{"move":"4","melee":"1D 5+","ranged":"2D 4+ [KB]","tough":"-","ability":"Searing Beam: when attacking with a ranged weapon, this Hero may target an Enemy that is not visible to it, provided the Enemy is within 5 squares."},"injured":{"move":"2","melee":"1D 5+","ranged":"1D 5+","tough":"—","ability":"Battle Scar: cannot use the Sweeping Firepower Special Action card."}},"zaephus":{"healthy":{"move":"5","melee":"3D 4+ [KB]","ranged":"1D 5+","tough":"-","ability":"Stalwart: when this Hero is attacked by a weapon with the Knockback rule, you may choose to ignore the Knockback."},"injured":{"move":"2","melee":"1D 5+","ranged":"1D 5+","tough":"—","ability":"Battle Scar: cannot use the Defensive Stance Special Action card."}},"utharel":{"healthy":{"move":"5","melee":"3D 4+ [KB]","ranged":"1D 5+","tough":"-","ability":"Stalwart: when this Hero is attacked by a weapon with the Knockback rule, you may choose to ignore the Knockback."},"injured":{"move":"2","melee":"1D 5+","ranged":"1D 5+","tough":"—","ability":"Battle Scar: cannot use the Defensive Stance Special Action card."}},"menadiel":{"healthy":{"move":"5","melee":"3D 4+ [KB]","ranged":"1D 5+","tough":"-","ability":"Stalwart: when this Hero is attacked by a weapon with the Knockback rule, you may choose to ignore the Knockback."},"injured":{"move":"2","melee":"1D 5+","ranged":"1D 5+","tough":"—","ability":"Battle Scar: cannot use the Defensive Stance Special Action card."}},"arkos":{"healthy":{"move":"4","melee":"1D 5+","ranged":"2D 4+ [KB]","tough":"-","ability":"Searing Beam: when attacking with a ranged weapon, this Hero may target an Enemy that is not visible to it, provided the Enemy is within 5 squares."},"injured":{"move":"2","melee":"1D 5+","ranged":"1D 5+","tough":"—","ability":"Battle Scar: cannot use the Sweeping Firepower Special Action card."}},"rathion":{"healthy":{"move":"4","melee":"1D 5+","ranged":"2D 4+ [KB]","tough":"-","ability":"Searing Beam: when attacking with a ranged weapon, this Hero may target an Enemy that is not visible to it, provided the Enemy is within 5 squares."},"injured":{"move":"2","melee":"1D 5+","ranged":"1D 5+","tough":"—","ability":"Battle Scar: cannot use the Sweeping Firepower Special Action card."}}}};
function diceText(v){ const m=String(v||"—").match(/^(\d+)D\s*(.*)$/); return m ? "🎲".repeat(Number(m[1]))+" "+m[2] : String(v||"—"); }
function statLine(s){ return `MOVE ${s.move}  │  MELEE ${diceText(s.melee)}  │  RANGED ${diceText(s.ranged)}  │  TOUGH ${s.tough}`; }

const OBJECTIVE_STATS = {
  hero: {
    xacharus:{healthy:"2D 5+",injured:"1D 5+"},
    kastiel:{healthy:"3D 4+",injured:"1D 5+"},
    barachius:{healthy:"2D 2+",injured:"1D 5+"},
    aphrael:{healthy:"3D 5+",injured:"1D 5+"},
    zaephus:{healthy:"2D 6+",injured:"1D 5+"},
    utharel:{healthy:"2D 6+",injured:"1D 5+"},
    menadiel:{healthy:"2D 6+",injured:"1D 5+"},
    arkos:{healthy:"3D 5+",injured:"1D 5+"},
    rathion:{healthy:"3D 5+",injured:"1D 5+"}
  },
  enemy: {
    boy:"2D 6+", nob:"2D 5+", meganob:"2D 5+",
    gretchin:"2D 6+", kommando:"2D 5+", mek:"2D 4+",
    burna:"2D 5+", gnob:"2D 5+", loota:"2D 4+"
  }
};
function objectiveDiceText(v){ return diceText(v); }

const BOSSES = [
    { id: "warboss", name: "Warboss", init: 3, wounds: 8 },
    { id: "weirdboy", name: "Weirdboy", init: 9, wounds: 8 },
    { id: "bigmek", name: "Big Mek", init: 1, wounds: 8 },
];
/* Nine models across five datacard types. Duplicates of a type share stats,
   ability and Battle Scar exactly — only name, portrait and flavour differ. */
const HEROES = [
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
const DECKS = {
    alpha: {
        major: [
            [["nob", 1], ["boy", 3]], [["nob", 1], ["boy", 3]],
            [["meganob", 2]], [["meganob", 2]],
            [["meganob", 1], ["nob", 2]], [["meganob", 1], ["nob", 2]],
            [["nob", 2], ["boy", 2]], [["boy", 4]],
        ],
        minor: [
            [["nob", 2]], [["nob", 2]],
            [["nob", 1], ["boy", 1]], [["nob", 1], ["boy", 1]],
            [["boy", 2]], [["boy", 2]], [["boy", 2]],
            [["meganob", 1], ["boy", 1]],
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
};
const TWISTS = [
    { id: "keep", name: "They Keep Coming!", text: "After spawning this turn, draw an extra Minor Threat + Sector and spawn those too.", defer: "bonusMinor" },
    { id: "tough", name: "Inhuman Resistance", text: "Every Enemy's Tough improves by −1 die this turn (attackers subtract 1 extra die)." },
    { id: "shock", name: "Cataclysmic Shockwave", text: "Subtract 2 from every Hero's Move this turn." },
    { id: "kunnin", name: "Brutal But Kunnin'", text: "Subtract 2 from the Initiative of any Boyz, Gretchin or Burna Boyz this turn (they act earlier)." },
];
const SURGE = { id: "prepare", name: "Prepare Positions", text: "Return all spent Special Action cards to the Heroes that used them.", good: true };
const DIFFICULTY = {
    easy: { label: "Easy", regain: "All", twists: 1, surges: 3 },
    medium: { label: "Medium", regain: "2", twists: 2, surges: 3 },
    hard: { label: "Hard", regain: "1", twists: 2, surges: 2 },
    ultra: { label: "Ultra", regain: "0", twists: 3, surges: 1 },
};
const SIDES = {
    I: { label: "recommended first battle", sectors: { A: 5, B: 5, C: 4, D: 4 } },
    II: { label: "alternate deck", sectors: { A: 4, B: 4, C: 5, D: 4 } },
};
const TIERS = [
    { min: 62, name: "A Mighty Triumph" },
    { min: 45, name: "Crushing Victory" },
    { min: 28, name: "Duty Done" },
    { min: 0, name: "A Costly Victory" },
];
const SPECIAL_BY_TYPE = {
    judiciar: "Wide Strike", bgveteran: "Defensive Stance", bgancient: "Unveil the Relic",
    eradicator: "Sweeping Firepower", chaplain: "Force of Rage",
};
/* keyed by model id for call sites; every model of a type shares its Special */
const SPECIALS = Object.fromEntries(HEROES.map(h => [h.id, SPECIAL_BY_TYPE[h.type]]));
const STEPS = {
    assault: [
        { id: "cards", label: "Action cards" },
        { id: "activate", label: "Activate" },
        { id: "objectives", label: "Repair" },
    ],
    defence: [
        { id: "spawn", label: "Spawn" },
        { id: "cards", label: "Action cards" },
        { id: "activate", label: "Activate" },
        { id: "objectives", label: "Objectives" },
    ],
};
const uid = () => Math.random().toString(36).slice(2, 9);
const clone = (o) => JSON.parse(JSON.stringify(o));
const shuffle = (a) => {
    const r = [...a];
    for (let i = r.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [r[i], r[j]] = [r[j], r[i]];
    }
    return r;
};
const RELICS = [
    { id: "phase", name: "Phase Alterator", text: "Use this Relic once when a Hero is about to make an attack, before rolling the dice. Do not roll any dice. The Enemy being attacked is automatically damaged." },
    { id: "orb", name: "Translocation Orb", text: "Use this Relic once when a Hero activates. Move that Hero to any unoccupied square on the game board. That Hero then activates normally." },
    { id: "capacitor", name: "Arcane Capacitor", text: "Use this Relic once after the Enemies have spawned. Select one inactive objective and make it idle, or select one idle objective and make it active." },
    { id: "regenics", name: "Superhuman Regenics", text: "Use this Relic once at the end of a turn in which a Hero becomes Injured. That Hero regains 2 of its wounds and is no longer Injured." },
    { id: "matrix", name: "Reality Disruption Matrix", text: "Use this Relic once at the start of a turn. Until the end of the turn, each time you would draw a Sector card when spawning Enemies (including Bosses), choose which sector they appear in instead." },
    { id: "modulator", name: "Parabolic Modulator", text: "Use this Relic once after the Enemies have spawned. Select one objective that is active or idle. Every Enemy visible to that objective will not activate this turn, and will not interact with objectives this turn." },
];
const STORAGE_KEY = "onslaught-runner-v2";
function scoreOf(g) {
    const active = g.objectives.filter(o => o.state === "active").length;
    const idle = g.objectives.filter(o => o.state === "idle").length;
    let woundPts = 0, notInjured = 0;
    g.heroes.forEach(id => {
        const h = HEROES.find(x => x.id === id), st = g.heroState[id];
        if (!st.injured) {
            woundPts += h.wounds - st.damage;
            notInjured += 1;
        }
    });
    const total = active * 12 + idle * 6 + woundPts + notInjured * 3;
    return { active, idle, woundPts, notInjured, total, tier: TIERS.find(t => total >= t.min).name };
}
function GameRunner() {
    const [game, setGame] = useState(null);
    const [loading, setLoading] = useState(true);
    const [log, setLog] = useState([]);
    const [sheet, setSheet] = useState(null); /* wounds | board | rules | log */
    const saveTimer = useRef(null);
    const [side, setSide] = useState("I");
    const [warband, setWarband] = useState("alpha");
    const [diff, setDiff] = useState("easy");
    const [mode, setMode] = useState("standard");
    const [picked, setPicked] = useState(["xacharus", "zaephus", "barachius", "aphrael"]);
    useEffect(() => {
        (async () => {
            try {
                const res = await Store.get(STORAGE_KEY);
                if (res && res.value) {
                    const st = JSON.parse(res.value);
                    setGame(st.game || null);
                    setLog(st.log || []);
                }
            }
            catch (e) { }
            setLoading(false);
        })();
    }, []);
    const persist = useCallback((g, l) => {
        if (saveTimer.current)
            clearTimeout(saveTimer.current);
        saveTimer.current = setTimeout(async () => {
            try {
                await Store.set(STORAGE_KEY, JSON.stringify({ game: g, log: l }));
            }
            catch (e) { }
        }, 400);
    }, []);
    const update = (g, entries) => {
        const l = entries ? [...entries.map(t => ({ id: uid(), t })), ...log].slice(0, 80) : log;
        setGame(g);
        setLog(l);
        persist(g, l);
    };
    const countOnBoard = (board, type) => board.filter(e => e.type === type).length;
    /* ---------- end conditions ----------
       Checked ONLY at end of turn, after the final step, in the order printed on
       the Game Reference sheet: all Heroes Injured, then all objectives inactive,
       then Boss destroyed. The order matters — a turn where the Boss dies and the
       last healthy Hero then falls is a loss, per RAW. Never called mid-turn. */
    const checkEnd = (g, extra = []) => {
        if (g.over)
            return extra;
        if (g.heroes.every(id => g.heroState[id].injured)) {
            if (g.mode === "horde") {
                const best = Math.max(Number(localStorage.getItem("onslaught-horde-best") || 0), g.turn);
                try { localStorage.setItem("onslaught-horde-best", String(best)); } catch (e) {}
                g.over = { result: "horde", reason: `Squad overrun — ${g.turn} turns survived.`, turns: g.turn, best };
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
            const s = scoreOf(g);
            g.over = { result: "win", reason: "The Boss is destroyed and the Blood Ravens hold.", score: s };
            return [...extra, `VICTORY — ${s.total} points, ${s.tier}.`];
        }
        return extra;
    };
    /* ---------- setup ---------- */
    const startGame = () => {
        const d = DECKS[warband];
        const g = {
            side, warband, diff, mode, heroes: picked,
            heroState: Object.fromEntries(picked.map(id => [id, { damage: 0, injured: false }])),
            phase: "assault", turn: 1, step: 0, activated: [], spent: {},
            chosen: Object.fromEntries(picked.map(id => [id, "martial"])),
            majorDeck: shuffle(d.major.map((c, i) => ({ k: "spawn", i, list: c }))),
            minorDeck: shuffle(d.minor.map((c, i) => ({ k: "spawn", i, list: c }))),
            majorUsed: [], minorUsed: [],
            sectorDeck: shuffle(["A", "A", "A", "B", "B", "B", "C", "C", "C", "D", "D", "D"]),
            sectorUsed: [], board: [], occupied: [],
            boss: null, bossSpawned: false, bossDestroyed: false,
            objectives: [1, 2, 3, 4].map(n => ({ n, state: "inactive" })),
            pendingBonusMinor: false, lastWave: null, over: null,
            relics: [], usedRelics: [], relicOffer: [], relicSelected: [], relicKeep: 0, relicPending: false,
            ap: 0, rebuildPending: false, defenceUses: 0, escalations: [], hordeBosses: [],
        };
        if (mode === "horde") {
            g.phase = "defence";
            g.objectives = [1,2,3,4].map(n => ({ n, state: "active" }));
            update(g, ["Horde Mode started — all vaults active; Turn 1."]);
            return;
        }
        const groups = [];
        const seed = (card, objNum, deckLabel, usedPile) => {
            usedPile.push(card);
            const placements = [], skipped = [];
            card.list.forEach(([type, n]) => {
                for (let i = 0; i < n; i++) {
                    if (countOnBoard(g.board, type) >= ENEMIES[type].supply) {
                        skipped.push(ENEMIES[type].name);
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
        update(g, ["Game started — Assault phase."]);
    };
    /* ---------- spawning ---------- */
    const freeSquare = (g, letter, taken) => {
        const max = SIDES[g.side].sectors[letter], occ = g.occupied || [];
        for (let n = 1; n <= max; n++) {
            const sq = `${letter}-${n}`;
            if (!occ.includes(sq) && !taken.has(sq))
                return sq;
        }
        return null;
    };
    const drawSector = (g) => {
        if (!g.sectorDeck.length) {
            g.sectorDeck = shuffle(g.sectorUsed);
            g.sectorUsed = [];
        }
        const s = g.sectorDeck.pop();
        g.sectorUsed.push(s);
        return s;
    };
    const spawnList = (g, list, label) => {
        let sector = drawSector(g);
        const taken = new Set(), placements = [], skipped = [];
        list.forEach(([type, n]) => {
            for (let i = 0; i < n; i++) {
                if (countOnBoard(g.board, type) >= ENEMIES[type].supply) {
                    skipped.push(ENEMIES[type].name);
                    continue;
                }
                let sq = freeSquare(g, sector, taken);
                if (!sq) {
                    sector = drawSector(g);
                    sq = freeSquare(g, sector, taken);
                }
                if (!sq) {
                    skipped.push(ENEMIES[type].name);
                    continue;
                }
                taken.add(sq);
                g.occupied.push(sq);
                g.board.push({ id: uid(), type, sq });
                placements.push({ type, sq });
            }
        });
        return { label: `${label} — Sector ${sector}`, placements, skipped };
    };
    const spawnWave = () => {
        const g = clone(game);
        const groups = [], notes = [];
        if (g.mode === "horde") {
            if (!g.majorDeck.length) { g.majorDeck = shuffle(g.majorUsed); g.majorUsed = []; }
            const major = g.majorDeck.pop(); g.majorUsed.push(major);
            groups.push(spawnList(g, major.list, "Major wave"));
            if (!g.minorDeck.length) { g.minorDeck = shuffle(g.minorUsed); g.minorUsed = []; }
            const minor = g.minorDeck.pop(); g.minorUsed.push(minor);
            groups.push(spawnList(g, minor.list, "Minor wave"));
            if ((g.escalations || []).includes(12)) {
                if (!g.minorDeck.length) { g.minorDeck = shuffle(g.minorUsed); g.minorUsed = []; }
                const minor2 = g.minorDeck.pop(); g.minorUsed.push(minor2);
                groups.push(spawnList(g, minor2.list, "Endless Waves — second Minor"));
            }
            g.lastWave = { title: `Turn ${g.turn} spawn`, groups, notes };
            update(g, [`Turn ${g.turn}: Major + ${g.escalations?.includes(12) ? "2 Minor" : "Minor"} spawned.`]);
            return;
        }
        let guard = 0, done = false;
        while (!done && guard++ < 20) {
            if (!g.majorDeck.length) {
                if (!g.bossSpawned) {
                    const boss = BOSSES[Math.floor(Math.random() * BOSSES.length)];
                    const sector = drawSector(g);
                    const sq = freeSquare(g, sector, new Set()) || `${sector}-1`;
                    g.occupied.push(sq);
                    g.board.push({ id: uid(), type: `boss:${boss.id}`, sq });
                    g.boss = { ...boss, damage: 0 };
                    g.bossSpawned = true;
                    groups.push({ label: `BOSS — Sector ${sector}`, placements: [{ type: `boss:${boss.id}`, sq }], skipped: [] });
                    notes.push("Return all spent Special Action cards to the Heroes that used them.");
                    notes.push("No further Enemies spawn. Enemies now ignore objectives and hunt Heroes.");
                }
                else
                    notes.push("Boss is on the board — no spawning.");
                done = true;
                break;
            }
            const card = g.majorDeck.pop();
            g.majorUsed.push(card);
            if (card.k === "spawn") {
                groups.push(spawnList(g, card.list, "Major wave"));
                done = true;
            }
            else {
                groups.push({ modifier: true, k: card.k, name: card.name, text: card.text, good: card.good });
                if (card.defer === "bonusMinor")
                    g.pendingBonusMinor = true;
                if (card.k === "surge")
                    g.spent = {};
            }
        }
        if (!g.bossSpawned) {
            if (!g.minorDeck.length) {
                g.minorDeck = shuffle(g.minorUsed);
                g.minorUsed = [];
            }
            if (g.minorDeck.length) {
                const mc = g.minorDeck.pop();
                g.minorUsed.push(mc);
                groups.push(spawnList(g, mc.list, "Minor wave"));
            }
        }
        if (g.pendingBonusMinor && !g.bossSpawned) {
            if (!g.minorDeck.length) {
                g.minorDeck = shuffle(g.minorUsed);
                g.minorUsed = [];
            }
            if (g.minorDeck.length) {
                const mc = g.minorDeck.pop();
                g.minorUsed.push(mc);
                groups.push(spawnList(g, mc.list, "Bonus Minor — They Keep Coming!"));
            }
            g.pendingBonusMinor = false;
        }
        g.lastWave = { title: `Turn ${g.turn} spawn`, groups, notes };
        update(g, [`Turn ${g.turn} spawn resolved.`]);
    };
    const beginDefence = () => {
        const g = clone(game);
        const cfg = DIFFICULTY[g.diff];
        const mods = [
            ...shuffle(TWISTS).slice(0, cfg.twists).map(t => ({ k: "twist", ...t })),
            ...Array.from({ length: cfg.surges }, () => ({ k: "surge", ...SURGE })),
        ];
        g.majorDeck = shuffle([...g.majorDeck, ...g.majorUsed, ...mods]);
        g.majorUsed = [];
        g.minorDeck = shuffle([...g.minorDeck, ...g.minorUsed]);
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
        /* p25 step 5 counts ACTIVE objectives, and only step 6 wakes the inactive ones.
           Count before the flip, or the relic draw is always the maximum. */
        const active = g.objectives.filter(o => o.state === "active").length;
        /* Barachius — Keeper of Relics: reveal one extra, keep two. */
        const keeper = g.heroes.includes("barachius");
        const reveal = active + 1 + (keeper ? 1 : 0), keep = keeper ? 2 : 1;
        g.relicOffer = shuffle(RELICS).slice(0, Math.min(reveal, RELICS.length)).map(r => r.id);
        g.relicSelected = [];
        g.relicKeep = Math.min(keep, g.relicOffer.length);
        g.relicPending = g.relicKeep > 0;
        g.objectives = g.objectives.map(o => ({ ...o, state: o.state === "inactive" ? "active" : o.state }));
        g.heroes.forEach(id => {
            const h = HEROES.find(x => x.id === id), st = g.heroState[id];
            if (cfg.regain === "All") {
                st.damage = 0;
                st.injured = false;
            }
            else {
                const n = parseInt(cfg.regain, 10);
                st.damage = Math.max(0, st.damage - n);
                if (st.injured && st.damage < h.wounds)
                    st.injured = false;
            }
        });
        update(g, [
            `1. Heroes regain ${cfg.regain} wounds and redeploy to any square (not walls, objectives, or a square holding another Hero).`,
            `2. Return all spent Special Action cards.`,
            `3. Major deck rebuilt: ${g.majorDeck.length} cards (${cfg.surges} Surge, ${cfg.twists} Twist, all used Major Threat cards).`,
            `4. Used Minor Threat cards shuffled back in.`,
            `5. ${active} objective${active === 1 ? "" : "s"} active — draw ${reveal} Relic${reveal === 1 ? "" : "s"}, keep ${keep}${keeper ? " (Barachius, Keeper of Relics)" : ""}, discard the rest.`,
            `6. All inactive objectives now become active.`,
        ]);
    };
    const toggleRelic = (id) => {
        const g = clone(game);
        if (!g.relicPending)
            return;
        if (g.relicSelected.includes(id))
            g.relicSelected = g.relicSelected.filter(x => x !== id);
        else if (g.relicSelected.length < g.relicKeep)
            g.relicSelected.push(id);
        update(g, null);
    };
    const confirmRelics = () => {
        const g = clone(game);
        if (!g.relicPending || g.relicSelected.length !== g.relicKeep)
            return;
        g.relics = [...new Set([...(g.relics || []), ...g.relicSelected])];
        const names = g.relicSelected.map(id => { var _a; return (_a = RELICS.find(r => r.id === id)) === null || _a === void 0 ? void 0 : _a.name; }).filter(Boolean);
        g.relicPending = false;
        g.relicOffer = [];
        g.relicSelected = [];
        update(g, [`Relic recovered — ${names.join("; ")}.`]);
    };
    const useRelic = (id) => {
        var _a;
        const g = clone(game);
        if (!(g.relics || []).includes(id) || (g.usedRelics || []).includes(id))
            return;
        g.usedRelics = [...(g.usedRelics || []), id];
        update(g, [`Relic expended — ${(_a = RELICS.find(r => r.id === id)) === null || _a === void 0 ? void 0 : _a.name}.`]);
    };
    /* ---------- Horde: Rebuild / Threat Escalation ---------- */
    const hordeRecover = (id) => {
        const g = clone(game); if (!g.rebuildPending || g.ap < 1) return;
        const st=g.heroState[id], h=HEROES.find(x=>x.id===id); if(st.damage<=0)return;
        g.ap--; st.damage=Math.max(0,st.damage-1); if(st.damage<h.wounds)st.injured=false;
        update(g,[`${h.short} recovers 1 wound — 1 AP.`]);
    };
    const hordeVault = (id) => {
        const g=clone(game); if(!g.rebuildPending||g.ap<2||(g.relics||[]).includes(id))return;
        g.ap-=2; g.relics=[...(g.relics||[]),id]; update(g,[`Vault unlocked — ${RELICS.find(r=>r.id===id).name} gained.`]);
    };
    const hordeDefence = (type) => {
        const g=clone(game), cost=(g.defenceUses||0)+1;
        if(!g.rebuildPending||cost>3||g.ap<cost)return;
        const idx=g.board.map(e=>e.type).lastIndexOf(type); if(idx<0||type.startsWith("boss:"))return;
        g.ap-=cost; g.defenceUses=(g.defenceUses||0)+1; g.board.splice(idx,1);
        update(g,[`Defence Systems — one ${ENEMIES[type].name} destroyed (${cost} AP).`]);
    };
    const finishHordeRebuild = () => {
        const g=clone(game);
        const present=new Set((g.hordeBosses||[]).map(b=>b.id));
        const choices=BOSSES.filter(b=>!present.has(b.id));
        const groups=[], notes=[];
        if(choices.length){
            const b=choices[Math.floor(Math.random()*choices.length)];
            let sector=drawSector(g), sq=freeSquare(g,sector,new Set()), guard=0;
            while(!sq&&guard++<12){sector=drawSector(g);sq=freeSquare(g,sector,new Set())}
            if(sq){
                const inst={...b,instance:uid(),damage:0,sq};
                g.hordeBosses=[...(g.hordeBosses||[]),inst];
                g.board.push({id:uid(),type:`boss:${b.id}`,instance:inst.instance,sq}); g.occupied.push(sq);
                groups.push({label:`THREAT ESCALATION — ${b.name} — Sector ${sector}`,placements:[{type:`boss:${b.id}`,sq}],skipped:[]});
            }
        } else notes.push("All three Bosses are already on the board — no Boss spawns.");
        g.majorDeck=shuffle([...g.majorDeck,...g.majorUsed]);g.majorUsed=[];
        g.minorDeck=shuffle([...g.minorDeck,...g.minorUsed]);g.minorUsed=[];
        g.sectorDeck=shuffle(["A","A","A","B","B","B","C","C","C","D","D","D"]);g.sectorUsed=[];
        const esc={4:["Mire of Bodies","All Heroes −1 Move for the rest of the game."],8:["Savage Destruction","Enemies re-roll one failed Objective die."],12:["Endless Waves","Spawn 2 Minor Threat cards each turn."],16:["WAAAGH!","Enemies re-roll one failed attack die."]}[g.turn];
        if(esc){g.escalations=[...(g.escalations||[]),g.turn];notes.push(`${esc[0]} — ${esc[1]} Applies from next turn.`)}
        g.rebuildPending=false;g.defenceUses=0;g.turn++;g.step=0;g.activated=[];g.lastWave={title:"Threat Escalation",groups,notes};
        g.chosen=Object.fromEntries(g.heroes.map(id=>[id,"martial"]));
        update(g,[`— Horde Turn ${g.turn} —`]);
    };
    const hordeBossWound = (instance,delta) => {
        const g=clone(game), b=(g.hordeBosses||[]).find(x=>x.instance===instance); if(!b)return;
        b.damage=Math.max(0,Math.min(b.wounds,b.damage+delta));
        if(b.damage>=b.wounds){g.board=g.board.filter(x=>x.instance!==instance);g.hordeBosses=g.hordeBosses.filter(x=>x.instance!==instance);update(g,[`${b.name} destroyed.`]);return}
        update(g,null);
    };
    /* ---------- stepper ---------- */
    const steps = () => STEPS[game.phase];
    const stepId = () => steps()[game.step].id;
    const nextStep = () => {
        if (game.relicPending)
            return;
        const g = clone(game);
        if (g.step < steps().length - 1) {
            g.step += 1;
            update(g, null);
            return;
        }
        /* end of turn — resolve end conditions BEFORE rolling into the next turn */
        const ended = checkEnd(g);
        if (g.over) {
            update(g, ended);
            return;
        }
        if (g.mode === "horde" && g.turn % 4 === 0) {
            g.spent = {};
            const active=g.objectives.filter(o=>o.state==="active").length, idle=g.objectives.filter(o=>o.state==="idle").length;
            const earned=active*2+idle; g.ap=(g.ap||0)+earned; g.rebuildPending=true; g.defenceUses=0;
            update(g,[`REBUILD — ${active} active ×2 + ${idle} idle ×1 = ${earned} AP; ${g.ap} AP available.`]);
            return;
        }
        g.turn += 1;
        g.step = 0;
        g.activated = [];
        g.lastWave = null;
        g.chosen = Object.fromEntries(g.heroes.map(id => [id, "martial"]));
        update(g, [`— Turn ${g.turn} —`]);
    };
    const prevStep = () => {
        const g = clone(game);
        if (g.step > 0) {
            g.step -= 1;
            update(g, null);
        }
    };
    const goStep = (i) => {
        const g = clone(game);
        if (i === g.step)
            return;
        g.step = i;
        update(g, null);
    };
    /* ---------- board & wounds ---------- */
    const destroyOne = (type) => {
        const g = clone(game);
        const idx = g.board.map(e => e.type).lastIndexOf(type);
        if (idx === -1)
            return;
        g.board.splice(idx, 1);
        update(g, [`${ENEMIES[type].name} destroyed.`]);
    };
    const addOne = (type) => {
        const g = clone(game);
        if (countOnBoard(g.board, type) >= ENEMIES[type].supply)
            return;
        g.board.push({ id: uid(), type, sq: "manual" });
        update(g, null);
    };
    const bossWound = (delta) => {
        const g = clone(game);
        if (!g.boss)
            return;
        g.boss.damage = Math.max(0, Math.min(g.boss.wounds, g.boss.damage + delta));
        let msgs = [];
        if (g.boss.damage >= g.boss.wounds) {
            const name = g.boss.name;
            g.board = g.board.filter(x => !x.type.startsWith("boss:"));
            g.boss = null;
            g.bossDestroyed = true;
            msgs = [`${name} destroyed — play the turn out; victory is confirmed at end of turn.`];
        }
        update(g, msgs);
    };
    const heroWound = (id, delta) => {
        const g = clone(game);
        const h = HEROES.find(x => x.id === id), st = g.heroState[id];
        st.damage = Math.max(0, Math.min(h.wounds, st.damage + delta));
        let msgs = [];
        if (st.damage >= h.wounds && !st.injured) {
            st.injured = true;
            msgs = [`${h.short} is Injured — flip the datacard.`];
        }
        else if (st.damage < h.wounds && st.injured) {
            st.injured = false;
            msgs = [`${h.short} is no longer Injured.`];
        }
        update(g, msgs);
    };
    const toggleSquare = (sq) => {
        const g = clone(game);
        const occ = g.occupied || [];
        g.occupied = occ.includes(sq) ? occ.filter(x => x !== sq) : [...occ, sq];
        update(g, null);
    };
    const clearSquares = () => { const g = clone(game); g.occupied = []; update(g, ["Deployment squares cleared."]); };
    const chooseCard = (heroId, cardId) => {
        const g = clone(game);
        g.chosen = g.chosen || {};
        g.spent = g.spent || {};
        const prev = g.chosen[heroId];
        if (prev === "special" && g.spent[heroId] === g.turn)
            delete g.spent[heroId];
        if (prev === cardId) {
            delete g.chosen[heroId];
            update(g, null);
            return;
        }
        g.chosen[heroId] = cardId;
        if (cardId === "special")
            g.spent[heroId] = g.turn;
        update(g, null);
    };
    const toggleActivated = (key) => {
        const g = clone(game);
        g.activated = g.activated.includes(key) ? g.activated.filter(k => k !== key) : [...g.activated, key];
        update(g, null);
    };
    const stepObjective = (n, dir) => {
        const g = clone(game);
        const order = ["inactive", "idle", "active"];
        g.objectives = g.objectives.map(o => {
            if (o.n !== n)
                return o;
            if (g.phase === "assault")
                return { ...o, state: dir > 0 ? "active" : "inactive" };
            const i = order.indexOf(o.state);
            return { ...o, state: order[Math.max(0, Math.min(2, i + dir))] };
        });
        update(g, null);
    };
    const resetGame = () => { setGame(null); setLog([]); persist(null, []); };
    /* ---------- derived ---------- */
    const combatants = () => {
        const rows = [];
        game.heroes.forEach(id => {
            const h = HEROES.find(x => x.id === id), st = game.heroState[id];
            rows.push({ key: `h:${id}`, init: h.init, name: h.short, kind: "hero", id, injured: st.injured });
        });
        if (!(game.phase === "assault" && game.turn === 1)) {
            const seen = {};
            game.board.forEach(e => {
                if (e.type.startsWith("boss:")) {
                    if (game.mode === "horde") {
                        const b=(game.hordeBosses||[]).find(x=>x.instance===e.instance);
                        if(b) rows.push({key:`boss:${b.instance}`,init:b.init,name:b.name,kind:"hordeboss",id:b.id,instance:b.instance});
                    } else {
                        const b = BOSSES.find(x => `boss:${x.id}` === e.type);
                        rows.push({ key: "boss", init: b.init, name: b.name, kind: "boss", id:b.id });
                    }
                }
                else
                    seen[e.type] = (seen[e.type] || 0) + 1;
            });
            Object.entries(seen).forEach(([t, n]) => rows.push({ key: `e:${t}`, init: ENEMIES[t].init, name: ENEMIES[t].name, count: n, kind: "enemy", type: t }));
        }
        return rows.sort((a, b) => a.init - b.init);
    };
    /* ---------------- render ---------------- */
    if (loading)
        return (React.createElement(Term, null,
            React.createElement("div", { className: "p-6 lbl" }, "++ establishing cogitator link ++")));
    /* ================= SETUP ================= */
    if (!game)
        return (React.createElement(Term, null,
            React.createElement("div", { className: "max-w-3xl mx-auto p-4 lg:p-8" },
                React.createElement(MissionHeader, null),
                React.createElement("div", { className: "panel p-4 mb-4" },
                    React.createElement("p", { className: "lbl mb-1" }, "Mission parameters"),
                    React.createElement("p", { className: "text-sm dim leading-relaxed" }, "Bastion Theta has fallen to the greenskin. Four battle-brothers of the Blood Ravens will cleanse the deck and hold the stasis vaults until relief arrives.")),
                React.createElement(Panel, { label: "Game mode" },
                    React.createElement("div", { className: "grid grid-cols-2 gap-1.5" },
                        React.createElement(Opt, { on: mode === "standard", onClick: () => setMode("standard"), title: "Standard", sub: "Assault → Defence" }),
                        React.createElement(Opt, { on: mode === "horde", onClick: () => setMode("horde"), title: "Horde", sub: `Survival · best ${localStorage.getItem("onslaught-horde-best") || 0}` }))),
                React.createElement("div", { className: "grid gap-4 lg:grid-cols-2" },
                    React.createElement(Panel, { label: "Deck configuration" },
                        React.createElement("div", { className: "space-y-1.5" }, Object.entries(SIDES).map(([k, v]) => (React.createElement(Opt, { key: k, on: side === k, onClick: () => setSide(k), title: `Board side ${k}`, sub: v.label }))))),
                    React.createElement(Panel, { label: "Hostile warband" },
                        React.createElement("div", { className: "space-y-1.5" }, [["alpha", "Alpha", "Boyz · Nobz · Meganobz — elite spikes"],
                            ["beta", "Beta", "Gretchin · Kommandos · Meks — objective rush"],
                            ["gamma", "Gamma", "Burna Boyz · Lootas · Nobz — heavy firepower"]].map(([k, n, d]) => (React.createElement(Opt, { key: k, on: warband === k, onClick: () => setWarband(k), title: n, sub: d }))))),
                    mode === "standard" && React.createElement(Panel, { label: "Threat grade" },
                        React.createElement("div", { className: "grid grid-cols-2 gap-1.5" }, Object.entries(DIFFICULTY).map(([k, v]) => (React.createElement(Opt, { key: k, on: diff === k, onClick: () => setDiff(k), title: v.label, sub: `regain ${v.regain} · ${v.twists}T ${v.surges}S` }))))),
                    React.createElement(Panel, { label: `Strike squad — ${picked.length}/4` },
                        React.createElement("div", { className: "space-y-1.5" }, HEROES.map(h => (React.createElement(Opt, { key: h.id, on: picked.includes(h.id), onClick: () => {
                                if (picked.includes(h.id))
                                    setPicked(picked.filter(p => p !== h.id));
                                else if (picked.length < 4)
                                    setPicked([...picked, h.id]);
                            }, title: h.name.toUpperCase(), sub: `${h.role} · init ${h.init} · ${h.wounds} wounds · ${SPECIALS[h.id]}` })))))),
                React.createElement("button", { onClick: startGame, disabled: picked.length !== 4, className: "btn-key w-full py-4 mt-5 text-lg tracking-[0.25em]" }, mode === "horde" ? "++ COMMENCE HORDE ++" : "++ COMMENCE ASSAULT ++"))));
    /* ================= END OF MISSION ================= */
    if (game.over) {
        const win = game.over.result === "win";
        const sc = game.over.score || scoreOf(game);
        if (game.over.result === "horde") return (React.createElement(Term, null,
            React.createElement("div", { className: "max-w-2xl mx-auto p-4 lg:p-8" },
                React.createElement(MissionHeader, null),
                React.createElement("div", { className: "panel p-6 text-center" },
                    React.createElement("p", { className: "lbl mb-3" }, "Horde outcome"),
                    React.createElement("div", { className: "inv-red py-4 px-6 mb-4" }, React.createElement("p", { className: "text-3xl font-bold tracking-[0.2em]" }, "SQUAD OVERRUN")),
                    React.createElement("p", { className: "text-6xl font-bold glow" }, game.over.turns),
                    React.createElement("p", { className: "lbl mt-2" }, "TURNS SURVIVED · BEST ", game.over.best)),
                React.createElement("button", { onClick: resetGame, className: "btn-key w-full py-3 mt-5 tracking-[0.2em]" }, "++ NEW ENGAGEMENT ++"))));
        return (React.createElement(Term, null,
            React.createElement("div", { className: "max-w-2xl mx-auto p-4 lg:p-8" },
                React.createElement(MissionHeader, null),
                React.createElement("div", { className: "panel p-6 mb-4 text-center" },
                    React.createElement("p", { className: "lbl mb-3" }, "Mission outcome"),
                    React.createElement("div", { className: `${win ? "inv" : "inv-red"} py-4 px-6 mb-4` },
                        React.createElement("p", { className: "text-3xl lg:text-5xl font-bold tracking-[0.2em]" }, win ? "VICTORY" : "TERMINATED")),
                    React.createElement("p", { className: "text-sm dim" }, game.over.reason)),
                win && (React.createElement(Panel, { label: "Final tally" },
                    React.createElement("div", { className: "text-center py-2" },
                        React.createElement("p", { className: "text-6xl font-bold glow" }, sc.total),
                        React.createElement("div", { className: "inv-amb inline-block px-4 py-1 mt-3 text-sm tracking-[0.2em] font-bold" }, sc.tier.toUpperCase())),
                    React.createElement("ul", { className: "mt-5 space-y-1 text-sm" },
                        React.createElement(Row, { k: `${sc.active} active vault × 12`, v: sc.active * 12 }),
                        React.createElement(Row, { k: `${sc.idle} idle vault × 6`, v: sc.idle * 6 }),
                        React.createElement(Row, { k: "battle-brother wounds", v: sc.woundPts }),
                        React.createElement(Row, { k: `${sc.notInjured} unbloodied × 3`, v: sc.notInjured * 3 })),
                    sc.total >= 45 && (React.createElement("p", { className: "text-xs amb mt-4 pt-3 rule" }, "++ Crushing victory or better \u2014 one recovered relic may be carried to the next engagement ++")))),
                React.createElement("button", { onClick: resetGame, className: "btn-key w-full py-3 mt-5 tracking-[0.2em]" }, "++ NEW ENGAGEMENT ++"))));
    }
    /* ================= IN MISSION ================= */
    const sc = scoreOf(game);
    const cur = stepId();
    const bossTimer = game.mode === "horde" ? "—" : game.majorDeck.filter(c => c.k === "spawn").length;
    const spawnPending = cur === "spawn" && !game.lastWave && !game.bossSpawned;

    if (game.mode === "horde" && game.rebuildPending) {
        const availableRelics=RELICS.filter(r=>!(game.relics||[]).includes(r.id));
        const enemyTypes=Object.keys(ENEMIES).filter(t=>game.board.some(e=>e.type===t));
        const cost=(game.defenceUses||0)+1;
        return (React.createElement(Term, null,
            React.createElement("div",{className:"max-w-2xl mx-auto p-4 lg:p-8"},
                React.createElement(MissionHeader,null),
                React.createElement(Panel,{label:`REBUILD · END TURN ${game.turn}`},
                    React.createElement("div",{className:"inv py-3 px-4 mb-4 text-center"},
                        React.createElement("p",{className:"text-3xl font-bold"},game.ap," AP"),
                        React.createElement("p",{className:"text-[10px] tracking-[0.2em]"},"ACQUISITION POINTS")),
                    React.createElement("p",{className:"lbl mb-2"},"RECOVER · 1 AP"),
                    game.heroes.map(id=>React.createElement("button",{key:id,onClick:()=>hordeRecover(id),disabled:game.ap<1||game.heroState[id].damage<=0,className:"btn w-full py-2 mb-1 text-left"},HEROES.find(h=>h.id===id).short.toUpperCase()," · recover 1 wound")),
                    React.createElement("p",{className:"lbl mt-4 mb-2"},"UNLOCK VAULT · 2 AP"),
                    availableRelics.map(r=>React.createElement("button",{key:r.id,onClick:()=>hordeVault(r.id),disabled:game.ap<2,className:"btn w-full py-2 mb-1 text-left"},
                        React.createElement("div",{className:"font-bold"},r.name.toUpperCase()),
                        React.createElement("div",{className:"text-[10px] faint mt-1 leading-snug"},r.text))),
                    React.createElement("p",{className:"lbl mt-4 mb-2"},`DEFENCE SYSTEMS · ${cost} AP`),
                    React.createElement("p",{className:"text-[10px] faint mb-2"},"Destroy one eligible non-Boss Enemy adjacent to an active/idle objective. Cost rises 1 → 2 → 3 this Rebuild."),
                    enemyTypes.map(t=>React.createElement("button",{key:t,onClick:()=>hordeDefence(t),disabled:game.ap<cost||cost>3,className:"btn w-full py-2 mb-1 text-left"},"DESTROY ONE ",ENEMIES[t].name.toUpperCase())),
                    React.createElement("button",{onClick:finishHordeRebuild,className:"btn-key w-full py-3 mt-5 tracking-[0.15em]"},"++ FINISH REBUILD · THREAT ESCALATION ++")))));
    }
    const stepBody = (React.createElement(React.Fragment, null,
        cur === "spawn" && (!game.lastWave ? (React.createElement(React.Fragment, null,
            React.createElement(Instr, { text: game.bossSpawned
                    ? "The warboss walks. No further greenskin reinforcements will translate in."
                    : "Draw from the Major Threat deck, resolving any Twist or Surge in sequence, then the Minor wave." }),
            React.createElement(SquareGrid, { game: game, toggleSquare: toggleSquare, clearSquares: clearSquares }),
            React.createElement("button", { onClick: spawnWave, className: "btn-key w-full py-6 mt-4 text-xl tracking-[0.2em]" }, game.bossSpawned ? "++ PROCEED ++" : "++ SPAWN WAVE ++"),
            React.createElement("p", { className: "text-center lbl mt-3" }, game.bossSpawned ? "boss deployed" : `major deck ${game.majorDeck.length} · boss in ~${bossTimer}`))) : (React.createElement(React.Fragment, null,
            React.createElement(WaveResult, { wave: game.lastWave }),
            React.createElement(SquareGrid, { game: game, toggleSquare: toggleSquare, clearSquares: clearSquares })))),
        cur === "cards" && (React.createElement(React.Fragment, null,
            React.createElement(Instr, { text: "Each player selects one Action card per battle-brother. General Actions return every turn; a Special Action stays spent until an Offensive Surge or the next phase returns it." }),
            React.createElement("div", { className: "space-y-3" }, game.heroes.map(id => {
                const h = HEROES.find(x => x.id === id), st = game.heroState[id];
                const spentTurn = (game.spent || {})[id];
                const specialSpent = spentTurn != null && spentTurn !== game.turn;
                const chosen = (game.chosen || {})[id];
                const cards = [
                    { id: "ceramite", name: "Ceramite Breakthrough", desc: "+2 Move · may pass through Enemies" },
                    { id: "martial", name: "Martial Mastery", desc: "Re-roll one attack die once this turn" },
                    { id: "special", name: SPECIALS[id], desc: "Special Action", special: true },
                ];
                return (React.createElement("div", { key: id, className: "panel" },
                    React.createElement("div", { className: "flex justify-between items-center px-3 py-1.5 hatch" },
                        React.createElement("span", { className: `text-sm font-bold tracking-wider ${st.injured ? "red" : ""}` },
                            h.short.toUpperCase(),
                            st.injured && React.createElement("span", { className: "lbl red ml-2" }, "injured")),
                        React.createElement("span", { className: "lbl" },
                            "init ",
                            h.init)),
                    React.createElement("div", { className: "p-2 space-y-1" }, cards.map(c => {
                        const blocked = c.special && (specialSpent || st.injured);
                        const on = chosen === c.id;
                        return (React.createElement("button", { key: c.id, disabled: blocked, onClick: () => chooseCard(id, c.id), className: `w-full text-left px-2.5 py-2 border ${blocked ? "border-transparent faint"
                                : on ? "inv" : "btn"}` },
                            React.createElement("span", { className: "flex justify-between items-baseline gap-2" },
                                React.createElement("span", { className: "text-xs font-bold tracking-wide" }, c.name.toUpperCase()),
                                blocked && React.createElement("span", { className: "text-[9px] tracking-[0.2em]" }, st.injured ? "BATTLE SCAR" : "SPENT"),
                                on && React.createElement("span", { className: "text-[9px] tracking-[0.2em] font-bold" }, "ACTIVE")),
                            React.createElement("span", { className: `block text-[11px] mt-0.5 ${on ? "" : "faint"}` }, c.desc)));
                    }))));
            })))),
        cur === "activate" && (React.createElement(React.Fragment, null,
            React.createElement(Instr, { text: game.phase === "assault" && game.turn === 1
                    ? "Ambush protocol — hostiles do not activate on the first turn. Activate battle-brothers in initiative order."
                    : "Activate one game piece at a time, lowest initiative first. Mark each when it has acted." }),
            React.createElement("div", { className: "lg:hidden mb-4 panel p-2.5" },
                React.createElement("p", { className: "lbl mb-2" },
                    "hostiles on deck \u2014 ",
                    game.board.length),
                React.createElement(HostileRoster, { game: game, destroyOne: destroyOne, addOne: addOne, countOnBoard: countOnBoard, bossWound: bossWound })),
            React.createElement("div", { className: "space-y-1.5" }, combatants().map(c => {
                const done = game.activated.includes(c.key);
                const hero = c.kind === "hero" ? HEROES.find(h => h.id === c.id) : null;
                const hst = hero ? game.heroState[c.id] : null;
                const left = hero ? hero.wounds - hst.damage : 0;
                const played = hero ? (game.chosen || {})[c.id] : null;
                const cardStat = c.kind === "hero" ? CARD_STATS.hero[c.id]?.[c.injured ? "injured" : "healthy"] : c.kind === "boss" ? CARD_STATS.boss[c.id] : CARD_STATS.enemy[c.type];
                return (React.createElement("div", { key: c.key, className: `panel ${done ? "opacity-60" : ""}` },
                    React.createElement("button", { onClick: () => toggleActivated(c.key), className: "w-full flex items-center gap-3 px-3 py-2 text-left" },
                        React.createElement("span", { className: `text-sm w-6 ${done ? "faint" : "dim"}` }, String(c.init).padStart(2, "0")),
                        React.createElement("span", { className: `flex-1 text-sm font-bold tracking-wide ${done ? "faint line-through" : c.kind === "boss" ? "red" : c.kind === "hero" ? (c.injured ? "dim" : "glow") : ""}` },
                            c.name.toUpperCase(),
                            c.count > 1 && React.createElement("span", { className: "dim font-normal" },
                                " \u00D7",
                                c.count),
                            c.injured && React.createElement("span", { className: "lbl red ml-2" }, "injured")),
                        c.kind === "hero" && (React.createElement("span", { className: `hidden lg:inline text-[11px] mr-2 ${hst.injured ? "red" : "dim"}` },
                            left,
                            "/",
                            hero.wounds)),
                        React.createElement("span", { className: `text-[9px] tracking-[0.2em] px-1.5 py-0.5 ${done ? "inv" : "lbl"}` }, done ? "ACTED" : "MARK")),
                    c.kind === "enemy" && (React.createElement("div", { className: "px-3 pb-2" },
                        cardStat && React.createElement("p", { className: "text-[10px] dim leading-snug mb-1" }, statLine(cardStat)),
                        cardStat?.ability && React.createElement("p", { className: "text-[10px] amb leading-snug mb-2" }, "▸ ", cardStat.ability),
                        !done && React.createElement("p", { className: "text-[11px] faint leading-snug mb-2" }, behaviourText(game)),
                        React.createElement("button", { onClick: () => destroyOne(c.type), className: "btn px-3 py-1" }, "terminate one"))),
                    c.kind === "boss" && game.boss && (React.createElement("div", { className: "px-3 pb-2" },
                        cardStat && React.createElement("p", { className: "text-[10px] dim leading-snug mb-1" }, statLine(cardStat)),
                        cardStat?.ability && React.createElement("p", { className: "text-[10px] amb leading-snug mb-2 whitespace-pre-line" }, "▸ ", cardStat.ability),
                        !done && React.createElement("p", { className: "text-[11px] faint leading-snug mb-2" }, behaviourText(game)),
                        React.createElement(Pips, { n: game.boss.wounds, left: game.boss.wounds - game.boss.damage, tone: "red" }),
                        React.createElement("div", { className: "flex items-center gap-2 mt-2" },
                            React.createElement("button", { onClick: () => bossWound(1), className: "btn flex-1 py-1.5 red", style: { borderColor: "var(--red)" } }, "damage boss"),
                            React.createElement("span", { className: "text-xs dim w-10 text-center" },
                                game.boss.wounds - game.boss.damage,
                                "/",
                                game.boss.wounds),
                            React.createElement("button", { onClick: () => bossWound(-1), className: "btn px-3 py-1.5" }, "undo")))),
                    c.kind === "hordeboss" && (() => { const hb=(game.hordeBosses||[]).find(x=>x.instance===c.instance); const bs=CARD_STATS.boss[c.id]; return hb && React.createElement("div", { className: "px-3 pb-2" },
                        bs && React.createElement("p", { className: "text-[10px] dim leading-snug mb-1" }, statLine(bs)),
                        bs?.ability && React.createElement("p", { className: "text-[10px] amb leading-snug mb-2 whitespace-pre-line" }, "▸ ", bs.ability),
                        !done && React.createElement("p", { className: "text-[11px] faint leading-snug mb-2" }, behaviourText(game)),
                        React.createElement(Pips, { n: hb.wounds, left: hb.wounds-hb.damage, tone:"red" }),
                        React.createElement("div",{className:"flex gap-2 mt-2"},
                            React.createElement("button",{onClick:()=>hordeBossWound(hb.instance,1),className:"btn flex-1 py-1.5 red",style:{borderColor:"var(--red)"}},"damage boss"),
                            React.createElement("button",{onClick:()=>hordeBossWound(hb.instance,-1),className:"btn px-3 py-1.5"},"undo"))); })(),
                    c.kind === "hero" && (played || true) && (React.createElement("div", { className: "px-3 pb-2" },
                        cardStat && React.createElement("p", { className: "text-[10px] dim leading-snug mb-1" }, statLine(cardStat)),
                        cardStat?.ability && React.createElement("p", { className: "text-[10px] amb leading-snug mb-1" }, "▸ ", cardStat.ability),
                        played && React.createElement("p", { className: "text-[10px] amb" },
                            "\u25B8 ",
                            (played === "ceramite" ? "Ceramite Breakthrough" : played === "martial" ? "Martial Mastery" : SPECIALS[c.id]).toUpperCase()),
                        React.createElement("div", { className: "lg:hidden mt-1.5" },
                            React.createElement(Pips, { n: hero.wounds, left: left, tone: hst.injured ? "red" : "grn" }),
                            React.createElement("div", { className: "flex items-center gap-2 mt-2" },
                                React.createElement("button", { onClick: () => heroWound(c.id, 1), className: "btn flex-1 py-1.5" }, "take wound"),
                                React.createElement("span", { className: "text-xs dim w-10 text-center" },
                                    left,
                                    "/",
                                    hero.wounds),
                                React.createElement("button", { onClick: () => heroWound(c.id, -1), className: "btn px-3 py-1.5" }, "heal")))))));
            })))),
        cur === "objectives" && (React.createElement(React.Fragment, null,
            React.createElement(Instr, { text: game.phase === "assault"
                    ? "Every battle-brother adjacent to a stasis vault rolls its Objectives dice — minus one die if adjacent to a hostile (min 1). Any success restores power."
                    : game.bossSpawned && game.mode !== "horde"
                        ? "The boss walks — hostiles no longer interact with the vaults."
                        : "Every hostile adjacent to an active or idle vault rolls its Objectives dice — minus one die if adjacent to a battle-brother (min 1). Any success degrades it one level. Once per vault per turn. A hostile that destroys a vault is consumed in the blast." }),
            (game.mode === "horde" || !game.bossSpawned) && React.createElement("div", { className: "panel px-3 py-2 mb-3" },
                React.createElement("div", { className: "lbl mb-1.5" }, "OBJECTIVE TESTS"),
                game.phase === "assault"
                    ? React.createElement("div", { className: "grid grid-cols-2 gap-x-4 gap-y-1" },
                        game.heroes.map(id => {
                            const h = HEROES.find(x => x.id === id);
                            const injured = game.heroState[id]?.injured;
                            const obj = OBJECTIVE_STATS.hero[id]?.[injured ? "injured" : "healthy"];
                            return React.createElement("div", { key: id, className: "text-[10px] dim flex justify-between gap-2" },
                                React.createElement("span", { className: injured ? "red" : "" }, h.short.toUpperCase()),
                                React.createElement("span", { className: "amb whitespace-nowrap" }, "OBJ ", objectiveDiceText(obj)));
                        }))
                    : React.createElement("div", { className: "grid grid-cols-2 gap-x-4 gap-y-1" },
                        Object.entries(game.board.reduce((acc, piece) => {
                            if (!piece.type.startsWith("boss:")) acc[piece.type] = (acc[piece.type] || 0) + 1;
                            return acc;
                        }, {})).map(([type, count]) =>
                            React.createElement("div", { key: type, className: "text-[10px] dim flex justify-between gap-2" },
                                React.createElement("span", null, ENEMIES[type].name.toUpperCase(), " ×", count),
                                React.createElement("span", { className: "amb whitespace-nowrap" }, "OBJ ", objectiveDiceText(OBJECTIVE_STATS.enemy[type])))))),
            React.createElement("div", { className: "grid grid-cols-4 gap-2" }, game.objectives.map(o => {
                const tone = o.state === "active" ? "inv" : o.state === "idle" ? "inv-amb" : "btn";
                const down = game.phase === "defence";
                return (React.createElement("div", { key: o.n },
                    React.createElement("button", { onClick: () => stepObjective(o.n, down ? -1 : +1), className: `${tone} w-full py-5 text-center` },
                        React.createElement("span", { className: "block text-2xl font-bold" }, o.n),
                        React.createElement("span", { className: "block text-[9px] tracking-[0.2em] mt-0.5" }, o.state.toUpperCase())),
                    React.createElement("button", { onClick: () => stepObjective(o.n, down ? +1 : -1), className: "btn w-full mt-1 py-1 text-[9px]" }, "undo")));
            })),
            game.phase === "assault" && game.board.length === 0 && (React.createElement("div", { className: "panel p-4 mt-5 text-center" },
                React.createElement("div", { className: "inv py-2 px-4 mb-3 inline-block text-sm font-bold tracking-[0.2em]" }, "DECK CLEANSED"),
                React.createElement("p", { className: "text-xs dim mb-3" }, "Recuperate, redeploy and rebuild the threat decks."),
                React.createElement("button", { onClick: beginDefence, className: "btn-key w-full py-3 tracking-[0.2em]" }, "++ BEGIN DEFENCE ++"))))),
        game.setupWave && game.turn === 1 && cur === "cards" && (React.createElement("div", { className: "mt-4" },
            React.createElement(WaveResult, { wave: game.setupWave, note: "Place these on squares adjacent to each vault, elites first. Surplus that will not fit is not deployed." })))));
    return (React.createElement(Term, null,
        React.createElement("div", { className: "sticky top-0 z-40", style: { background: "linear-gradient(180deg,#050b04 78%, transparent)" } },
            React.createElement("div", { className: "max-w-7xl mx-auto px-3 lg:px-6 pt-3" },
                React.createElement("div", { className: "panel px-3 py-2 flex items-center gap-3 flex-wrap" },
                    React.createElement(Sigil, null),
                    React.createElement("span", { className: "text-sm font-bold tracking-[0.25em] glow" }, "ONSLAUGHT"),
                    React.createElement("span", { className: "lbl hidden md:inline" },
                        game.phase === "assault" ? "assault protocol" : "defence protocol",
                        " \u00B7 turn ",
                        String(game.turn).padStart(2, "0"),
                        " \u00B7 ",
                        game.warband,
                        " \u00B7 ",
                        DIFFICULTY[game.diff].label),
                    React.createElement("div", { className: "ml-auto flex items-stretch gap-2" },
                        React.createElement("button", { onClick: () => setSheet(sheet === "rules" ? null : "rules"), className: "btn px-2.5 hidden lg:block" }, "ref"),
                        (game.relics || []).length > 0 && (() => {
                            const unused = (game.relics || []).filter(id => !(game.usedRelics || []).includes(id));
                            const first = unused.length ? RELICS.find(r => r.id === unused[0]) : null;
                            const label = unused.length > 1 ? `RELICS: ${unused.length}` : first ? `RELIC: ${first.name}` : "RELIC: EXPENDED";
                            return React.createElement("button", { onClick: () => setSheet(sheet === "relics" ? null : "relics"), className: `btn px-2.5 ${unused.length ? "amb" : "dim"}`, style: { maxWidth: "220px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, title: label }, label);
                        })(),
                        React.createElement("button", { onClick: () => setSheet(sheet === "log" ? null : "log"), className: "btn px-2.5 hidden lg:block" }, "vox"),
                        React.createElement(Readout, { label: "tally", value: sc.total }),
                        game.phase === "defence" && (React.createElement(Readout, { label: game.bossSpawned ? "boss" : "to boss", value: game.bossSpawned ? "!!" : bossTimer, tone: game.bossSpawned ? "red" : bossTimer <= 2 ? "amb" : "grn" })))),
                React.createElement("div", { className: "flex items-center gap-1.5 mt-1.5 overflow-x-auto pb-1" },
                    React.createElement("span", { className: "lbl hidden lg:inline whitespace-nowrap mr-1" }, "turn sequence"),
                    steps().map((st, i) => {
                        const blocked = spawnPending && i > game.step;
                        return (React.createElement("button", { key: st.id, onClick: () => goStep(i), disabled: blocked, title: blocked ? "Spawn the wave before advancing" : `Go to ${st.label}`, className: `px-2.5 py-1 whitespace-nowrap text-[11px] tracking-[0.15em] ${i === game.step ? "inv font-bold" : i < game.step ? "btn dim" : "btn faint"}` },
                            "[ ",
                            String(i + 1).padStart(2, "0"),
                            " ",
                            st.label.toUpperCase(),
                            " ",
                            i < game.step ? "✓" : "",
                            "]"));
                    })))),
        React.createElement("div", { className: "max-w-7xl mx-auto px-3 lg:px-6 py-4 pb-40 lg:pb-8" },
            React.createElement("div", { className: "lg:grid lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-4 lg:items-start" },
                React.createElement("main", null,
                    React.createElement("div", { className: "lg:hidden panel px-3 py-2 mb-3 flex items-center gap-2" },
                        React.createElement("span", { className: "lbl" },
                            "step ",
                            game.step + 1,
                            "/",
                            steps().length),
                        React.createElement("span", { className: "text-sm font-bold tracking-widest glow ml-auto" }, steps()[game.step].label.toUpperCase())),
                    React.createElement("p", { className: "hidden lg:block text-lg font-bold tracking-[0.2em] glow mb-3" },
                        String(game.step + 1).padStart(2, "0"),
                        " \u2014 ",
                        steps()[game.step].label.toUpperCase()),
                    stepBody,
                    React.createElement("div", { className: "hidden lg:block sticky bottom-0 mt-4 pt-3", style: { background: "linear-gradient(0deg,#050b04 70%, transparent)" } },
                        React.createElement("div", { className: "flex gap-2 justify-end items-center" },
                            spawnPending && React.createElement("span", { className: "lbl amb mr-auto" }, "spawn the wave before advancing"),
                            React.createElement("button", { onClick: prevStep, disabled: game.step === 0, className: "btn px-5 py-3" }, "\u25C2 back"),
                            React.createElement("button", { onClick: nextStep, disabled: spawnPending, className: "btn-key px-8 py-3 tracking-[0.15em]" }, game.step === steps().length - 1 ? `END TURN ${game.turn} ▸` : `NEXT: ${steps()[game.step + 1].label.toUpperCase()} ▸`)))),
                React.createElement("aside", { className: "hidden lg:block space-y-3 sticky top-24" },
                    React.createElement(Panel, { label: "Strike squad" },
                        React.createElement("div", { className: "space-y-2" }, game.heroes.map(id => {
                            const h = HEROES.find(x => x.id === id), st = game.heroState[id];
                            const left = h.wounds - st.damage;
                            return (React.createElement("div", { key: id },
                                React.createElement("div", { className: "flex justify-between items-baseline" },
                                    React.createElement("span", { className: `text-xs font-bold tracking-wide ${st.injured ? "red" : ""}` }, h.short.toUpperCase()),
                                    React.createElement("span", { className: "lbl" },
                                        left,
                                        "/",
                                        h.wounds)),
                                React.createElement(Pips, { n: h.wounds, left: left, tone: st.injured ? "red" : "grn" }),
                                React.createElement("div", { className: "flex gap-1 mt-1" },
                                    React.createElement("button", { onClick: () => heroWound(id, 1), className: "btn flex-1 py-1 text-[10px]" }, "take wound"),
                                    React.createElement("button", { onClick: () => heroWound(id, -1), className: "btn flex-1 py-1 text-[10px]" }, "heal"))));
                        }))),
                    React.createElement(Panel, { label: "Hostiles on deck" },
                        React.createElement(HostileRoster, { game: game, destroyOne: destroyOne, addOne: addOne, countOnBoard: countOnBoard, bossWound: bossWound }))))),
        React.createElement("div", { className: "lg:hidden fixed bottom-0 left-0 right-0 z-40", style: { background: "#050b04", borderTop: "1px solid var(--grn-dim)" } },
            React.createElement("div", { className: "max-w-2xl mx-auto" },
                React.createElement("div", { className: "flex" }, [["wounds", "Squad"], ["board", "Deck"], ["rules", "Ref"], ["log", "Vox"]].map(([k, l]) => (React.createElement("button", { key: k, onClick: () => setSheet(sheet === k ? null : k), className: `flex-1 py-2 text-[10px] tracking-[0.15em] uppercase ${sheet === k ? "inv" : "lbl"}`, style: { borderRight: "1px solid var(--grn-deep)" } }, l)))),
                React.createElement("div", { className: "flex gap-2 p-2.5" },
                    React.createElement("button", { onClick: prevStep, disabled: game.step === 0, className: "btn px-4 py-3" }, "\u25C2"),
                    React.createElement("button", { onClick: nextStep, disabled: spawnPending, className: "btn-key flex-1 py-3 tracking-[0.15em]" }, spawnPending ? "SPAWN FIRST" : game.step === steps().length - 1 ? `END TURN ${game.turn}` : `NEXT: ${steps()[game.step + 1].label.toUpperCase()}`)))),
        game.relicPending && React.createElement(RelicRecovery, { game: game, toggleRelic: toggleRelic, confirmRelics: confirmRelics }),
        sheet && (React.createElement("div", { className: "fixed inset-0 z-50 flex items-end lg:items-center lg:justify-center", style: { background: "rgba(0,0,0,.75)" }, onClick: () => setSheet(null) },
            React.createElement("div", { className: "w-full max-w-2xl mx-auto panel p-4 max-h-[80vh] overflow-y-auto", onClick: e => e.stopPropagation() },
                React.createElement("div", { className: "flex justify-between items-center mb-3" },
                    React.createElement("p", { className: "lbl" }, sheet),
                    React.createElement("button", { onClick: () => setSheet(null), className: "btn px-3 py-1" }, "close")),
                sheet === "wounds" && React.createElement(WoundSheet, { game: game, heroWound: heroWound, bossWound: bossWound }),
                sheet === "board" && (React.createElement("div", { className: "space-y-4" },
                    React.createElement(HostileRoster, { game: game, destroyOne: destroyOne, addOne: addOne, countOnBoard: countOnBoard, bossWound: bossWound }),
                    React.createElement(SquareGrid, { game: game, toggleSquare: toggleSquare, clearSquares: clearSquares }))),
                sheet === "relics" && React.createElement(RelicTray, { game: game, useRelic: useRelic }),
                sheet === "rules" && React.createElement(RulesRef, { phase: game.phase, bossSpawned: game.bossSpawned }),
                sheet === "log" && (React.createElement(React.Fragment, null,
                    React.createElement("ul", { className: "space-y-1" }, log.map(l => React.createElement("li", { key: l.id, className: "text-[11px] faint" },
                        "\u25B8 ",
                        l.t))),
                    React.createElement("button", { onClick: resetGame, className: "btn w-full mt-4 py-2 red", style: { borderColor: "var(--red)" } }, "abort engagement"))))))));
}
/* ---------------- presentational ---------------- */
function behaviourText(g) {
    const objPhase = g.phase === "defence" && (g.mode === "horde" || !g.bossSpawned);
    return `MOVE: adjacent to an unbloodied brother → hold.${objPhase ? " Else adjacent to an active/idle vault → hold." : ""} Else close on ${objPhase ? "the nearer of vault or unbloodied brother" : "the nearest unbloodied brother"}. ATTACK: adjacent → melee, else ranged at a visible unbloodied brother. Injured brothers are ignored.`;
}
const Term = ({ children }) => (React.createElement("div", { className: "crt" },
    React.createElement("style", null, THEME),
    children));
const Sigil = () => (React.createElement("svg", { viewBox: "0 0 64 42", width: "26", height: "17", "aria-hidden": "true", style: { flex: "none" } },
    React.createElement("g", { fill: "var(--grn)" },
        React.createElement("path", { d: "M32 0 L35.5 7 L35.5 14 L32 11 L28.5 14 L28.5 7 Z" }),
        React.createElement("path", { d: "M27 13 Q22 15 20 12 L8 6 L11 11 L2 8 L6 13 L0 12 L7 17 L2 17 L10 21 L5 22 L14 25 L10 27 L21 28 Q26 28 27 24 Z" }),
        React.createElement("path", { d: "M37 13 Q42 15 44 12 L56 6 L53 11 L62 8 L58 13 L64 12 L57 17 L62 17 L54 21 L59 22 L50 25 L54 27 L43 28 Q38 28 37 24 Z" }),
        React.createElement("path", { d: "M25 30 L20 36 L27 34 L24 41 L30 36 L30 42 L32 38 L34 42 L34 36 L40 41 L37 34 L44 36 L39 30 Z" })),
    React.createElement("path", { d: "M32 14 Q37 22 37 27 A5 5 0 0 1 27 27 Q27 22 32 14 Z", fill: "var(--red)" })));
const MissionHeader = () => (React.createElement("div", { className: "mb-4" },
    React.createElement("div", { className: "flex items-center gap-2 mb-1" },
        React.createElement(Sigil, null),
        React.createElement("p", { className: "lbl" }, "++ cogitator link established ++")),
    React.createElement("h1", { className: "text-2xl lg:text-4xl font-bold tracking-[0.25em] glow" }, "ONSLAUGHT"),
    React.createElement("p", { className: "lbl mt-1" }, "bastion theta \u00B7 tithe grade: solutio prima")));
const Panel = ({ label, children, className = "" }) => (React.createElement("div", { className: `panel p-3 ${className}` },
    React.createElement("p", { className: "lbl mb-2" }, label),
    children));
const Opt = ({ on, onClick, title, sub }) => (React.createElement("button", { onClick: onClick, className: `w-full text-left px-2.5 py-2 ${on ? "inv" : "btn"}` },
    React.createElement("span", { className: "block text-xs font-bold tracking-wide" }, title),
    React.createElement("span", { className: `block text-[11px] mt-0.5 ${on ? "" : "faint"}` }, sub)));
const Readout = ({ label, value, tone = "grn" }) => (React.createElement("div", { className: `px-3 py-1 text-center ${tone === "red" ? "inv-red" : tone === "amb" ? "inv-amb" : "inv"}` },
    React.createElement("p", { className: "text-xl font-bold leading-none" }, value),
    React.createElement("p", { className: "text-[8px] tracking-[0.2em] uppercase mt-0.5" }, label)));
const Instr = ({ text }) => (React.createElement("p", { className: "text-xs dim leading-relaxed mb-4 pl-3", style: { borderLeft: "2px solid var(--grn-dim)" } }, text));
const Pips = ({ n, left, tone = "grn" }) => (React.createElement("div", { className: "flex gap-0.5" }, Array.from({ length: n }, (_, i) => (React.createElement("div", { key: i, className: "flex-1 h-2.5", style: {
        background: i < left ? (tone === "red" ? "var(--red)" : tone === "amb" ? "var(--amb)" : "var(--grn)") : "transparent",
        border: `1px solid ${i < left ? "transparent" : "var(--grn-deep)"}`,
    } })))));
const Row = ({ k, v }) => (React.createElement("li", { className: "flex justify-between dim" },
    React.createElement("span", null, k),
    React.createElement("span", { className: "glow" }, v)));
const HostileRoster = ({ game, destroyOne, addOne, countOnBoard, bossWound }) => {
    const types = Object.entries(ENEMIES).filter(([, v]) => v.warband === game.warband);
    return (React.createElement("div", { className: "space-y-2.5" },
        types.map(([k, v]) => {
            const n = countOnBoard(game.board, k);
            return (React.createElement("div", { key: k },
                React.createElement("div", { className: "flex justify-between items-baseline" },
                    React.createElement("span", { className: `text-xs font-bold tracking-wide ${n ? "" : "faint"}` }, v.name.toUpperCase()),
                    React.createElement("span", { className: `lbl ${n >= v.supply ? "amb" : ""}` },
                        n,
                        "/",
                        v.supply)),
                React.createElement(Pips, { n: v.supply, left: n, tone: n >= v.supply ? "amb" : "grn" }),
                React.createElement("div", { className: "flex gap-1 mt-1" },
                    React.createElement("button", { onClick: () => destroyOne(k), disabled: !n, className: "btn flex-1 py-1 text-[10px]" }, "terminate"),
                    React.createElement("button", { onClick: () => addOne(k), className: "btn px-2 py-1 text-[10px]" }, "+1"))));
        }),
        game.boss && (React.createElement("div", { className: "pt-2 rule" },
            React.createElement("div", { className: "flex justify-between items-baseline" },
                React.createElement("span", { className: "text-xs font-bold tracking-wide red" }, game.boss.name.toUpperCase()),
                React.createElement("span", { className: "lbl red" },
                    game.boss.wounds - game.boss.damage,
                    "/",
                    game.boss.wounds)),
            React.createElement(Pips, { n: game.boss.wounds, left: game.boss.wounds - game.boss.damage, tone: "red" }),
            React.createElement("div", { className: "flex gap-1 mt-1" },
                React.createElement("button", { onClick: () => bossWound(1), className: "btn flex-1 py-1 text-[10px] red", style: { borderColor: "var(--red)" } }, "damage"),
                React.createElement("button", { onClick: () => bossWound(-1), className: "btn px-2 py-1 text-[10px]" }, "undo"))))));
};
const SquareGrid = ({ game, toggleSquare, clearSquares }) => (React.createElement("div", { className: "panel p-2.5" },
    React.createElement("p", { className: "lbl mb-2" }, "deployment squares \u2014 mark any square holding a model"),
    React.createElement("div", { className: "space-y-1" }, Object.entries(SIDES[game.side].sectors).map(([letter, count]) => (React.createElement("div", { key: letter, className: "flex items-center gap-1" },
        React.createElement("span", { className: "text-xs dim w-4" }, letter),
        Array.from({ length: count }, (_, i) => {
            const sq = `${letter}-${i + 1}`;
            const on = (game.occupied || []).includes(sq);
            return (React.createElement("button", { key: sq, onClick: () => toggleSquare(sq), className: `flex-1 py-2 text-[11px] ${on ? "inv-amb font-bold" : "btn"}` }, i + 1));
        }))))),
    React.createElement("button", { onClick: clearSquares, className: "btn w-full mt-2 py-1.5" }, "clear \u2014 all models have moved off")));
const WaveResult = ({ wave, note }) => (React.createElement("div", { className: "panel mb-4" },
    React.createElement("div", { className: "px-3 py-1.5 hatch" },
        React.createElement("p", { className: "lbl" }, wave.title)),
    React.createElement("div", { className: "p-3 space-y-3" },
        wave.groups.map((grp, i) => {
            var _a;
            return grp.modifier ? (React.createElement("div", { key: i, className: "pl-3", style: { borderLeft: `2px solid ${grp.good ? "var(--grn)" : "var(--amb)"}` } },
                React.createElement("p", { className: `text-[10px] tracking-[0.2em] uppercase ${grp.good ? "" : "amb"}` }, grp.k === "surge" ? "offensive surge" : "twist"),
                React.createElement("p", { className: "text-sm font-bold tracking-wide" }, grp.name.toUpperCase()),
                React.createElement("p", { className: "text-xs dim leading-snug mt-0.5" }, grp.text))) : (React.createElement("div", { key: i, className: "pl-3", style: { borderLeft: "2px solid var(--grn-dim)" } },
                React.createElement("p", { className: "lbl" }, grp.label),
                (grp.placements || []).length ? (React.createElement("ul", { className: "mt-1 space-y-0.5" }, grp.placements.map((p, j) => (React.createElement("li", { key: j, className: "flex justify-between text-sm" },
                    React.createElement("span", null, (p.type.startsWith("boss:") ? BOSSES.find(b => `boss:${b.id}` === p.type).name : ENEMIES[p.type].name).toUpperCase()),
                    React.createElement("span", { className: "glow" }, p.sq)))))) : React.createElement("p", { className: "text-xs faint" }, "nothing deployed"),
                ((_a = grp.skipped) === null || _a === void 0 ? void 0 : _a.length) > 0 && React.createElement("p", { className: "text-[11px] amb mt-1" },
                    "supply exhausted: ",
                    grp.skipped.join(", "))));
        }),
        (wave.notes || []).map((n, i) => React.createElement("p", { key: i, className: "text-xs dim pt-2 rule" }, n)),
        note && React.createElement("p", { className: "text-xs dim pt-2 rule" }, note))));
const WoundSheet = ({ game, heroWound, bossWound }) => (React.createElement("div", { className: "space-y-2" },
    game.heroes.map(id => {
        const h = HEROES.find(x => x.id === id), st = game.heroState[id], left = h.wounds - st.damage;
        return (React.createElement("div", { key: id, className: "panel p-2" },
            React.createElement("div", { className: "flex justify-between items-baseline mb-1" },
                React.createElement("span", { className: `text-xs font-bold tracking-wide ${st.injured ? "red" : ""}` },
                    h.short.toUpperCase(),
                    st.injured && React.createElement("span", { className: "lbl red ml-2" }, "injured")),
                React.createElement("span", { className: "lbl" },
                    left,
                    "/",
                    h.wounds)),
            React.createElement(Pips, { n: h.wounds, left: left, tone: st.injured ? "red" : "grn" }),
            React.createElement("div", { className: "flex gap-2 mt-2" },
                React.createElement("button", { onClick: () => heroWound(id, 1), className: "btn flex-1 py-1.5" }, "take wound"),
                React.createElement("button", { onClick: () => heroWound(id, -1), className: "btn px-4 py-1.5" }, "heal"))));
    }),
    game.boss && (React.createElement("div", { className: "panel p-2" },
        React.createElement("div", { className: "flex justify-between items-baseline mb-1" },
            React.createElement("span", { className: "text-xs font-bold tracking-wide red" }, game.boss.name.toUpperCase()),
            React.createElement("span", { className: "lbl" },
                game.boss.wounds - game.boss.damage,
                "/",
                game.boss.wounds)),
        React.createElement(Pips, { n: game.boss.wounds, left: game.boss.wounds - game.boss.damage, tone: "red" }),
        React.createElement("div", { className: "flex gap-2 mt-2" },
            React.createElement("button", { onClick: () => bossWound(1), className: "btn flex-1 py-1.5 red", style: { borderColor: "var(--red)" } }, "damage"),
            React.createElement("button", { onClick: () => bossWound(-1), className: "btn px-4 py-1.5" }, "\u2212"))))));
const RelicCard = ({ relic, selected = false, used = false, onClick, action }) => (React.createElement("button", { onClick: onClick, disabled: used && !onClick, className: `w-full text-left panel p-3 ${selected ? "inv" : ""} ${used ? "opacity-60" : ""}` },
    React.createElement("p", { className: "lbl mb-1" }, "RELIC"),
    React.createElement("p", { className: "text-sm font-bold tracking-wide mb-2" }, relic.name.toUpperCase()),
    React.createElement("p", { className: `text-[11px] leading-relaxed ${selected ? "" : "dim"}` }, relic.text),
    action && React.createElement("p", { className: "text-[9px] tracking-[0.15em] mt-3" }, action)));
const RelicRecovery = ({ game, toggleRelic, confirmRelics }) => (React.createElement("div", { className: "fixed inset-0 z-50 flex items-end lg:items-center lg:justify-center", style: { background: "rgba(0,0,0,.88)" } },
    React.createElement("div", { className: "w-full max-w-3xl mx-auto panel p-4 max-h-[92vh] overflow-y-auto" },
        React.createElement("p", { className: "lbl mb-1" }, "DEFENCE SETUP \u00B7 STEP 5"),
        React.createElement("p", { className: "text-xl font-bold tracking-[0.15em] glow mb-2" }, "RELIC RECOVERY"),
        React.createElement("p", { className: "text-xs dim mb-4" },
            "Select ",
            game.relicKeep,
            " Relic",
            game.relicKeep === 1 ? "" : "s",
            " to keep. The others are discarded."),
        React.createElement("div", { className: "grid lg:grid-cols-2 gap-2" }, game.relicOffer.map(id => {
            const relic = RELICS.find(r => r.id === id), selected = game.relicSelected.includes(id);
            return React.createElement(RelicCard, { key: id, relic: relic, selected: selected, onClick: () => toggleRelic(id), action: selected ? "SELECTED ✓" : "TAP TO SELECT" });
        })),
        React.createElement("button", { onClick: confirmRelics, disabled: game.relicSelected.length !== game.relicKeep, className: "btn-key w-full py-3 mt-4 tracking-[0.2em]" },
            "CONFIRM ",
            game.relicSelected.length,
            "/",
            game.relicKeep,
            " \u25B8"))));
const RelicTray = ({ game, useRelic }) => (React.createElement("div", { className: "space-y-2" }, (game.relics || []).map(id => {
    const relic = RELICS.find(r => r.id === id), used = (game.usedRelics || []).includes(id);
    return React.createElement(RelicCard, { key: id, relic: relic, used: used, onClick: used ? undefined : () => useRelic(id), action: used ? "EXPENDED" : "TAP TO EXPEND" });
})));
const RulesRef = ({ phase, bossSpawned }) => (React.createElement("div", { className: "space-y-3 text-xs" }, [
    ["attack sequence", "Weapon dice − target's Tough (min 1). Knockback: displace first, or +1 die if it cannot be moved. Roll; any die meeting the Target value inflicts one damage. Melee strikes adjacent only; ranged strikes visible non-adjacent only."],
    ["movement & sight", "Adjacency includes diagonals. Brothers may pass through brothers, never through hostiles; hostiles pass through nothing. Two squares are visible to one another unless the shortest path crosses a doorway."],
    ["hostile doctrine — " + phase, behaviourText({ phase, bossSpawned })],
    ["end of turn", "Checked after the last step only, in this order: all brothers injured → defeat; all vaults inactive → defeat (defence); boss spawned and destroyed → victory. A boss slain earlier in the turn does not stop the turn — hostiles still act, and the injured check resolves first."],
    ["tally", "12 per active vault · 6 per idle · 1 per remaining wound · 3 per unbloodied brother. 0–27 costly · 28–44 duty done · 45–61 crushing · 62+ mighty triumph."],
].map(([t, b]) => (React.createElement("div", { key: t },
    React.createElement("p", { className: "lbl mb-1" }, t),
    React.createElement("p", { className: "dim leading-snug" }, b))))));

ReactDOM.createRoot(document.getElementById("root")).render(React.createElement(GameRunner));
