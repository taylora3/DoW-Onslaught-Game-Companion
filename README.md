# Onslaught Runner

Onslaught Runner is a table companion for the physical Dawn of War: Onslaught board game.

You still play on the real board with real models and D6 dice. The app replaces the rulebook/card bookkeeping so turns are easier to run.

## What the app does

- Guides setup and turn flow step by step.
- Handles threat/sector draws and spawn instructions.
- Tracks Hero state, enemy counts, Boss state, and objectives.
- Shows Action card choices and relevant stat/reference text when needed.
- Tracks Relics, recovery choices, and use windows.
- Handles standard scoring, service record, and Horde high score persistence.

## What the app does not do

- It does not move models for you.
- It does not roll dice for you.
- It does not decide line of sight, adjacency, target choice, or knockback destinations.

Those remain tabletop decisions.

## Quick start (play)

Open:

dist-vite/index.html

That file is self-contained and offline-friendly.

## Editing path

The app is now maintained in one code path: Vite + React + TypeScript.

Main files:

- web/src/
- web/src/engine/
- web/src/domain/

Typical commands:

```bash
npm install
npm run dev
npm run test
npm run typecheck
npm run build:web
```

Output:

- dist-vite/

## Rules source of truth

When rules and implementation disagree, trust these in order:

1. docs/onslaught-rules-reference.md
2. data/onslaught-cards-import.json
3. existing runtime behavior (for UI/flow details only)

## Scope for changes

This project is the V1 codified baseline.

Keep these categories separate:

- Rules corrections
- UX improvements
- Optional expansion/homebrew content

Do not fold expansion behavior into core rules unless explicitly requested.
