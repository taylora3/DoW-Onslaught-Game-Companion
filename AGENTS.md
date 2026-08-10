# AGENTS.md — Onslaught Runner

## Mission

Maintain **Onslaught Runner** as a small, local-first tabletop companion for the physical *Dawn of War: Onslaught* board game.

The player supplies the **board, models and ordinary D6 dice**. The app replaces the rulebook lookup, cards/decks, spawn bookkeeping, hero/enemy reference cards, relic handling, objective bookkeeping, standard-game flow, and Horde flow.

The current release is **V1: Codified Rules**.

## Non-negotiable priorities

1. **Preserve the guided game thread.** The app should always make it obvious what the player does next.
2. **Less is more.** Prefer the smallest change that solves the requested problem.
3. **Do not invent rules.** Never infer a cool-sounding ability, stat, timing rule or interaction.
4. **Keep Standard Onslaught stable.** New ideas belong outside the core rules unless explicitly requested as a rules correction.
5. **Keep the release artifact self-contained.** `dist/onslaught-runner-v1.html` must run as one HTML file with no network dependency.
6. **The physical tabletop remains authoritative for position.** Do not add pathfinding, line-of-sight calculation or virtual movement unless explicitly requested.

## Sources of truth, in order

For rules/content questions:

1. `docs/onslaught-rules-reference.md` — canonical human-readable rules reference.
2. `data/onslaught-cards-import.json` — canonical card/stat transcription.
3. Current working V1 behavior — use this only for implementation details and UX, not to override the two sources above.
4. `docs/CONTENT-PACK-SCHEMA.md` — future architectural ideas only. It is **not** a requirement for V1.

If a requested rule is not supported by the reference/card data, stop and flag it rather than filling the gap.

## RAW vs rulings vs homebrew

Keep these categories separate:

- **RAW** — supported by the captured rulebook/cards.
- **Documented table ruling** — explicitly recorded in the rules reference.
- **Homebrew/expansion** — anything new.

Do not silently move a homebrew idea into the core game.

## UX contract

This is a **guided runner**, not a dashboard.

Good:
- Setup → current phase → current step → clear action → next step.
- Show spawn results at the moment they happen.
- Show combat stats on activation screens.
- Show Objective stats on the Objective step.
- Keep Relics available but unobtrusive.
- Use overlays/drawers for reference material.

Avoid:
- Putting all state on screen at once.
- Adding permanent panels for occasional information.
- Adding extra confirmation steps unless they prevent a real mistake.
- Replacing tactile tabletop decisions with automation.

## App boundary

The app should manage:
- setup choices;
- heroes, enemies, bosses and their profiles;
- Action cards and spent Special Actions;
- threat/sector decks;
- Twists and Offensive Surges;
- spawn instructions and token supply limits;
- objectives and phase/turn flow;
- Relics;
- wounds/Injured state;
- Standard scoring and Service Records;
- Horde turns, Rebuild/AP, Threat Escalation and high score;
- local persistence.

The humans manage:
- model placement after following spawn instructions;
- movement;
- adjacency;
- visibility;
- target choice where rules permit choice;
- Knockback destination;
- dice rolling;
- whether a physical condition described by a card is satisfied.

## Technical approach

V1 intentionally has **no npm/build-tool dependency**.

Editable source:
- `src/app.js` — application/game logic and rendered UI.
- `src/head.html` — document shell and compiled styling.
- `vendor/` — embedded React 18 runtime used by the existing app.

Build:
```bash
python scripts/build.py
python scripts/verify.py
```

Release:
- `dist/onslaught-runner-v1.html`

The React runtime is embedded so the output remains one offline HTML file. Do **not** migrate to Vite/Next/TypeScript merely for architectural neatness. A migration is justified only when editing this source becomes materially harder than the migration itself.

## Change procedure

For each change:

1. Read the relevant rule/card source first.
2. Identify the **smallest existing screen/step** where the information belongs.
3. Modify `src/app.js` (and styling only if needed).
4. Run `python scripts/build.py`.
5. Run `python scripts/verify.py`.
6. Open `dist/onslaught-runner-v1.html` on a narrow/mobile viewport and desktop.
7. Check Standard mode before touching Horde-specific behavior, and vice versa.
8. Update `CHANGELOG.md`.

## Regression checklist

Before calling a change complete, smoke-test:

### Standard
- Setup: side, Alpha/Beta/Gamma, difficulty, four Heroes, Boss protocol.
- Assault setup spawns correctly.
- First Assault turn enemy activation exception remains intact.
- Action cards work; Specials persist as spent until refreshed.
- Objective screen shows Hero OBJ values, including Injured profiles.
- Assault transitions cleanly into Defence.
- Relic recovery works; Barachius modifies reveal/keep correctly.
- Defence Major/Minor spawn flow remains guided.
- Twist/Surge chaining works.
- Objective screen shows only relevant enemy OBJ values.
- Boss arrival stops normal spawning and changes enemy priorities.
- Victory/defeat and scoring resolve at end of turn in documented order.
- Service Record persists locally.

### Horde
- Starts empty with four active objectives.
- Major + Minor spawn each turn.
- All objectives inactive does not end the game.
- All four Heroes Injured at end of turn ends the run.
- Every fourth turn enters Rebuild.
- AP = 2 per active + 1 per idle objective; unused AP banks.
- Recover / Unlock Vault / Defence Systems work.
- Relic descriptions are visible before spending AP.
- Threat Escalation spawns an eligible random Boss and reshuffles decks.
- Escalations occur at turns 4/8/12/16.
- High score persists locally.

## Coding style

This project values clarity over abstraction.

- Prefer small named helpers over generalized frameworks.
- Preserve existing terminology from the physical game.
- Comment rule-sensitive code with the rule concept, not implementation trivia.
- Avoid unrelated refactors in feature commits.
- Avoid cleverness.
- Do not optimize file size unless it improves real use.
