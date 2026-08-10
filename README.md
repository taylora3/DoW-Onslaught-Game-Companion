# Onslaught Runner — V1 Codified Rules

A local-first digital companion for the physical **Dawn of War: Onslaught** board game.

## V1 goal

Play a complete game using only:

**board + models + D6 dice + this app**

The app is intentionally not a videogame. It guides the physical game, manages cards/decks/bookkeeping, and exposes the information needed at the relevant point in play.

## Run it

Open:

`dist/onslaught-runner-v1.html`

It is a single self-contained file. React, ReactDOM, styling, game data and app logic are embedded; no internet connection is required.

## Edit it

The current source is deliberately lightweight:

```text
src/app.js                  application + rules implementation
src/head.html               HTML shell + styling
vendor/                     embedded React runtime
data/onslaught-cards-import.json
docs/onslaught-rules-reference.md
scripts/build.py
scripts/verify.py
dist/onslaught-runner-v1.html
```

After editing:

```bash
python scripts/build.py
python scripts/verify.py
```

Then open the built HTML in a browser.

## Why keep React?

The current runner already uses React effectively for its step-based UI and state. Removing React now would mean rewriting a working V1 for little user benefit.

The compromise is intentionally small:

- **no Node/npm**
- **no Vite**
- **no package manager**
- **no server**
- **no CDN**
- **one final HTML file**

If the application later becomes awkward to maintain, moving `src/app.js` to JSX/Vite can be considered then. The release target can still remain a single generated HTML file.

## Rules authority

See `AGENTS.md`.

In short:

1. `docs/onslaught-rules-reference.md`
2. `data/onslaught-cards-import.json`
3. existing app behavior only for UX/implementation

Agents must not invent missing rules.

## Versioning

This package establishes **V1 / codified base game**.

Future work should distinguish:
- core rules corrections;
- UX improvements;
- optional expansions/homebrew.

Do not quietly modify the core rules to support an expansion.
