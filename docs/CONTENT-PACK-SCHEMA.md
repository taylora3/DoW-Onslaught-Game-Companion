# Content pack schema (draft)

The target architecture: the runner is an **engine**; each game is a **content pack**
of pure data. Onslaught becomes the first pack, Tyranid Attack the second, and my own
characters/warbands a third that layers on top.

Not to be built yet — this exists so that decisions made now don't paint us into a
corner. Written against Onslaught, which is the proof that the shape works.

---

## Why this shape

Onslaught's enemy AI is already data in disguise: two ordered priority lists (move,
then attack) plus per-card overrides. Its difficulty, warbands and board sides are all
independent setup dials. Nothing in the game needs bespoke code — only bespoke data.
If Tyranid Attack turns out to need genuinely different machinery (e.g. hidden
movement, line-of-sight rules the engine can't express), that's the signal to extend
the engine, not to fork the app.

---

## Top level

```jsonc
{
  "pack": {
    "id": "onslaught",
    "name": "Dawn of War: Onslaught",
    "version": "1.0.0",
    "extends": null            // e.g. "onslaught" for a homebrew pack layering on it
  },
  "setup": [ /* the dials chosen before play */ ],
  "pieces": { /* heroes, enemies, bosses */ },
  "decks":  { /* threat, sector, modifier, relic */ },
  "board":  { /* sides, sectors, deployment squares */ },
  "phases": [ /* ordered phases, each with ordered steps */ ],
  "behaviours": { /* enemy AI scripts */ },
  "scoring": { /* points and tiers */ },
  "reference": [ /* quick-reference text blocks shown in the app */ ]
}
```

---

## setup

Each entry is a dial the player chooses before the game. The engine renders these
generically, so a pack can add or remove dials without app changes.

```jsonc
"setup": [
  { "id": "side",     "label": "Board side",      "type": "one",  "from": "board.sides" },
  { "id": "warband",  "label": "Hostile warband", "type": "one",  "from": "decks.warbands" },
  { "id": "difficulty","label": "Threat grade",   "type": "one",  "from": "difficulty" },
  { "id": "squad",    "label": "Strike squad",    "type": "many", "from": "pieces.heroes",
    "count": 4 }
]
```

## pieces

One shape for everything on the board. `sides` covers double-sided datacards
(healthy/injured); `supply` is the token cap that makes spawns fail.

```jsonc
"pieces": {
  "heroes": [{
    "id": "xacharus", "name": "Judiciar Xacharus", "short": "Xacharus",
    "role": "Judiciar", "initiative": 2, "move": 5, "wounds": 10, "tough": 0,
    "objective": { "dice": 2, "target": 5 },
    "weapons": [
      { "kind": "melee",  "dice": 2, "target": 3, "keywords": ["knockback"] },
      { "kind": "ranged", "dice": 1, "target": 5, "keywords": [] }
    ],
    "ability": { "name": "Indomitable Assault", "text": "…" },
    "cards": ["ceramite", "martial", "wide-strike"],
    "injured": { "initiative": 2, "move": 2, "wounds": 0,
                 "weapons": [ /* … */ ],
                 "scar": "Cannot use the Wide Strike Special Action card." }
  }],
  "enemies": [{
    "id": "meganob", "name": "Meganob", "faction": "alpha",
    "initiative": 9, "move": 3, "tough": -2, "supply": 5,
    "objective": { "dice": 2, "target": 5 },
    "weapons": [ /* … */ ],
    "ability": { "name": "Savage Demise", "text": "…" },
    "overrides": []            // see behaviours
  }],
  "bosses": [{ "id": "warboss", "name": "Warboss", "wounds": 8, /* … */ }]
}
```

## decks

Deck contents are lists of card ids with counts, so composition is visible and
tweakable — which is where difficulty actually lives.

```jsonc
"decks": {
  "warbands": [{ "id": "alpha", "name": "Alpha", "major": "alpha-major", "minor": "alpha-minor" }],
  "lists": {
    "alpha-major": [
      { "card": "spawn", "n": 2, "list": [["nob",1],["boy",3]] },
      { "card": "spawn", "n": 2, "list": [["meganob",2]] }
    ],
    "modifiers": [
      { "card": "twist", "id": "keep", "name": "They Keep Coming!",
        "text": "…", "effect": { "deferred": "extraMinorWave" }, "chain": true }
    ]
  }
}
```

`chain: true` encodes "then draw another card" — the engine keeps drawing until a
non-chaining card resolves. `effect` is a small vocabulary of engine-known verbs
(`extraMinorWave`, `refreshSpecials`, `modifyStat`, `spawnBoss`…). Anything the
vocabulary can't express is displayed as text for the player to adjudicate, which is
an acceptable fallback and keeps the engine small.

## board

```jsonc
"board": {
  "sides": [{
    "id": "I", "label": "recommended first battle", "cols": 13, "rows": 9,
    "sectors": { "A": 5, "B": 5, "C": 4, "D": 4 },
    "geometry": { "walls": [], "doorLines": [], "objectives": [] }   // optional
  }],
  "spawnRule": "lowestFreeNumberedSquare",
  "overflow": "drawAnotherSector"
}
```

Geometry is optional — the engine works from sector capacities alone, which is what
the current runner does. Populate it only if a pack wants map rendering.

## phases and steps

This is what makes the stepper generic.

```jsonc
"phases": [{
  "id": "assault",
  "name": "Assault protocol",
  "steps": [
    { "id": "cards",      "label": "Action cards", "ui": "cardSelect" },
    { "id": "activate",   "label": "Activate",     "ui": "initiativeList" },
    { "id": "objectives", "label": "Repair",       "ui": "objectiveTrack",
      "actor": "heroes", "direction": "up" }
  ],
  "end": [
    { "when": "allHeroesInjured", "result": "loss" },
    { "when": "noEnemies",        "result": "advancePhase" }
  ]
}]
```

`ui` names a renderer the engine provides (`spawn`, `cardSelect`, `initiativeList`,
`objectiveTrack`). A new game reuses them; a genuinely new interaction is the one
case that needs engine work.

## behaviours

Ordered priority lists — the faction's personality expressed as data.

```jsonc
"behaviours": {
  "assault": {
    "move":   [
      { "if": "adjacentTo:healthyHero", "do": "hold" },
      { "if": "canReach:healthyHero",   "do": "moveAdjacentTo:healthyHero" },
      { "do": "moveToward:nearestHealthyHero" }
    ],
    "attack": [
      { "if": "adjacentTo:healthyHero", "do": "melee" },
      { "if": "visible:healthyHero",    "do": "ranged" }
    ]
  }
}
```

Per-piece `overrides` patch this — e.g. the Loota's "shoot rather than melee" is one
entry replacing the attack list's first rule. The engine displays the resolved script
to the player; it does not need to path-find. That is deliberate: the humans move the
models, the app tells them the rule.

## scoring

```jsonc
"scoring": {
  "terms": [
    { "label": "active objective",  "each": "objective.active", "points": 12 },
    { "label": "idle objective",    "each": "objective.idle",   "points": 6 },
    { "label": "hero wound",        "each": "hero.woundsLeft",  "points": 1 },
    { "label": "hero not injured",  "each": "hero.healthy",     "points": 3 }
  ],
  "tiers": [
    { "min": 62, "name": "A Mighty Triumph" },
    { "min": 45, "name": "Crushing Victory" },
    { "min": 28, "name": "Duty Done" },
    { "min": 0,  "name": "A Costly Victory" }
  ]
}
```

---

## Homebrew packs

A homebrew pack sets `extends` and supplies only what it adds or changes:

```jsonc
{
  "pack": { "id": "my-warband", "extends": "onslaught" },
  "pieces": { "heroes": [ /* my characters */ ] },
  "decks":  { "lists": { /* my threat deck */ } },
  "behaviours": { /* a different temperament for my enemies */ }
}
```

Anything not overridden inherits. This is what keeps official transcriptions,
table rulings and my own content from contaminating each other — the separation is
structural, not just a heading in a document.

---

## Open questions to settle when the second game arrives

1. Does Tyranid Attack use the same phase/step shape, or does it need concepts the
   engine lacks (hidden units, doors, line of sight)?
2. Do the two games share piece stats closely enough for one `pieces` shape, or does
   each need pack-specific fields?
3. Is board geometry worth digitising, or do sector capacities remain sufficient?
4. Should campaign state (service records, relics carried between games) live in the
   pack or in a separate save layer? Probably separate — it spans games.
