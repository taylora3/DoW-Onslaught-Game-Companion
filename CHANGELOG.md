# Changelog

## Unreleased

- Improved first-play parity polish in the `web/` migration app:
  - Action cards and Activate rows now show each Hero Special Action's actual effect text (not just ready/unavailable), while still showing Battle Scar/spent lockouts.
  - Reduced `abort mission` prominence: moved `Next` back into the primary center footer position and restyled abort as a smaller low-emphasis action.
  - Added an `abort mission` footer action with confirmation to exit mid-run and return directly to the setup/home screen.
  - Refreshed Ork icon usage to the transparent asset version and cache-busted the public path so updated art appears immediately.
  - Switched Ork faction marks to the user-provided `web/public/OrkIcon.png` asset across Activate and hostile roster rows.
  - Replaced the Ork faction glyph with a clearer horned-skull icon for stronger readability on Activate and Hostiles rows.
  - Added faction identity icons to character rows: Blood Ravens glyphs on Hero cards and an Ork glyph on hostile cards/roster for faster visual scanning.
  - Made injured Heroes in `Activate` unmistakable with a dedicated `INJURED` badge and a red injured-row treatment on the activation card itself.
  - Rebalanced Activate card readability: enlarged stat/ability/action reference text so dice counts and target numbers are the dominant glance content.
  - Reduced button dominance in Activate rows by toning down `MARK` and enemy terminate actions.
  - Added stronger hero-vs-enemy visual separation in Activate rows with faction-specific border and background treatments.
  - Moved `Hostile doctrine` from the main `Activate` card to the right rail under `Relics` for low-friction reference.
  - Rebalanced `Activate` visual hierarchy by softening the `Current turn modifiers` block and reducing heading/lead text dominance.
  - Decluttered `Activate` rows by removing Hero wound bars and wound/heal controls from activation cards; wound management now stays in `Strike Squad`.
  - Reduced repeated text in `Activate` by moving hostile behaviour doctrine to a single shared panel.
  - Rebalanced activation-card typography so stats/ability/action-effect lines carry less visual weight and scan more cleanly.
  - Enhanced `Activate` clarity by showing selected Hero Action card effects inline (including explicit Ceramite `MOVE x -> y` boost) so movement modifiers are visible while resolving activations.
  - Added a `Current turn modifiers` block to `Activate` that carries Twist/Surge modifier cards and wave notes forward from Spawn for in-step reference.
  - Relic selection during `Relic Recovery` now renders as a 2x3-style two-column table layout instead of a straight list.
  - Reworked the standard mission end screen to mirror the original final tally flow: mission-outcome banner, large score + tier badge, per-line scoring breakdown, and relic carry-over note at `45+` points.
  - Added relic expenditure rollback (`undo expend`) so accidentally-used relics can be readied again during play.
  - Upgraded the Defence `Relic Recovery` overlay to the original-style card grid with `DEFENCE SETUP · STEP 5`, richer relic cards, and `CONFIRM x/y` flow.
  - Restored a Blood Ravens sigil in the mission header as a top-right visual anchor.
  - Increased boss presence by prioritizing boss display at the top of `Hostiles on deck` and applying stronger boss treatment in `Activate` rows.
- Improved standard Objectives/Repair parity in the `web/` migration app: Assault now labels the step as `Repair`, objective screens show the legacy rules text, cleared Assault boards show the `DECK CLEANSED` transition panel, and vault controls use the stronger state-first button treatment from the legacy UI.
- Brought the `web/` migration app to reference parity with the legacy runner:
  - Corrected `web/src/domain/data.ts` to the canonical rules/card data (heroes, warband decks, enemy initiative/supply/warband, relics, difficulty, sides, twists, surge and special-action names) after migration had introduced invented values.
  - Added full combat/objective reference data: `CARD_STATS`, `OBJECTIVE_STATS`, `SPECIAL_BY_TYPE`, and helpers `statLine`, `diceText`, `objectiveDiceText`, `behaviourText`.
  - Added a `Pips` wound/supply energy bar and wired it into the Strike Squad panel, activation rows, boss, and the hostile roster.
  - Activation order now uses real initiative, excludes hostiles on the first Assault turn, sorts ascending, and shows stat line, ability and enemy behaviour text.
  - Setup hero rows show role, initiative, wounds and special action; Action card step shows card descriptions and Battle Scar / Spent state.
  - Objective step gained an Objective Tests panel (hero OBJ values in Assault, per-enemy OBJ values in Defence) shown only while relevant.
  - Hostile roster is now warband-filtered with supply bars plus a boss row; relic recovery and relic tray show full relic rules text.
- Started modularization on branch `refactor/modular-campaign-architecture`.
- Extracted scoring logic to `src/engine/scoring.js` with no gameplay rule changes.
- Added characterization tests for scoring at `tests/characterization/scoring.test.js`.
- Updated build pipeline to include `src/engine/scoring.js` before `src/app.js`.
- Added a parallel Vite + React + TypeScript migration workspace under `web/`.
- Added Vitest coverage for the first TypeScript engine module at `web/src/engine/scoring.test.ts`.
- Extracted objective transition logic to `src/engine/objectives.js` with no gameplay rule changes.
- Updated `src/app.js` to route `stepObjective` and Defence objective activation through `OnslaughtObjectives`.
- Added characterization tests for objective transitions at `tests/characterization/objectives.test.js`.
- Added TypeScript objective transition engine + tests at `web/src/engine/objectives.ts` and `web/src/engine/objectives.test.ts`.
- Updated legacy build pipeline to include `src/engine/objectives.js` before `src/app.js`.
- Extracted Defence transition orchestration to `src/engine/defence_transition.js` with no gameplay rule changes.
- Updated `src/app.js` to delegate `beginDefence` to `OnslaughtDefenceTransition.applyDefenceTransition`.
- Added characterization tests for Defence transition sequencing at `tests/characterization/defence_transition.test.js`.
- Added TypeScript Defence transition engine + tests at `web/src/engine/defenceTransition.ts` and `web/src/engine/defenceTransition.test.ts`.
- Updated legacy build pipeline to include `src/engine/defence_transition.js` before `src/app.js`.
- Extracted spawn placement helpers to `src/engine/spawning.js` with no gameplay rule changes.
- Updated `src/app.js` to delegate `freeSquare`, `drawSector`, and `spawnList` through `OnslaughtSpawning`.
- Added characterization tests for spawn helpers at `tests/characterization/spawning.test.js`.
- Added TypeScript spawn helper engine + tests at `web/src/engine/spawning.ts` and `web/src/engine/spawning.test.ts`.
- Updated legacy build pipeline to include `src/engine/spawning.js` before `src/app.js`.
- Extracted spawn-wave orchestration to `src/engine/spawn_wave.js` (Standard and Horde flows) with no gameplay rule changes.
- Updated `src/app.js` to delegate `spawnWave` behavior through `OnslaughtSpawnWave`.
- Added characterization tests for spawn-wave sequencing at `tests/characterization/spawn_wave.test.js`.
- Added TypeScript spawn-wave engine + tests at `web/src/engine/spawnWave.ts` and `web/src/engine/spawnWave.test.ts`.
- Updated legacy build pipeline to include `src/engine/spawn_wave.js` before `src/app.js`.
- Extracted board/action mutation helpers to `src/engine/actions.js` with no gameplay rule changes.
- Updated `src/app.js` to delegate destroy/add piece, wounds, card choice, and activation/square toggles through `OnslaughtActions`.
- Added characterization tests for action helpers at `tests/characterization/actions.test.js`.
- Added TypeScript actions engine + tests at `web/src/engine/actions.ts` and `web/src/engine/actions.test.ts`.
- Updated legacy build pipeline to include `src/engine/actions.js` before `src/app.js`.
- Added typed web domain/state foundations at `web/src/domain/data.ts` and `web/src/domain/gameState.ts` for setup and mission runtime.
- Replaced placeholder `web/src/App.tsx` with an interactive setup + mission shell wired to extracted TS engines (spawning, spawn waves, objectives, actions, defence transition, end conditions, scoring).
- Updated TS engine type contracts/tests to align with interactive shell integration (spawn-wave and actions test typing updates).
- Reworked the React/Vite UI to mirror the original Cogitator Terminal experience more closely: terminal-themed visuals, sticky mission header/readouts, guided step strip, phase-aware step content, formatted wave results, relic recovery overlay, and bottom mission controls.

## 1.0.0 — Codified Rules baseline

Frozen from the working `v1.4.1-horde-relic-text` runner.

Included:
- guided Standard Onslaught flow;
- all three Ork warbands;
- Hero and enemy combat/stat reference;
- Injured Hero profiles;
- objective-test stats on the Objective step;
- Action cards;
- Major/Minor Threat and Sector handling;
- Twists and Offensive Surges;
- Relics, including selection, availability and expenditure;
- Boss flow;
- scoring and local Service Records;
- Horde mode;
- Horde Rebuild/AP;
- Horde Relic selection with descriptions;
- Threat Escalation and persistent Horde high score;
- local browser persistence.

This release is the baseline for future GitHub/VS Code work.
