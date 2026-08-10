# Dawn of War: Onslaught — Personal Rules Reference (rev 4 — complete)

*Digest for personal use, restructured for quick lookup and homebrew tweaking. Page numbers refer to the physical rulebook. §12 separates book rules from table rulings. All components verified against the physical box.*

---

## 1. Game structure

A full game runs two phases in sequence:

1. **Assault Phase** (p22) — Heroes ambush the Orks holding Bastion Theta. Ends in a **loss** if all Heroes are Injured, or progresses to Defence when **all Enemies are destroyed**. Objective states are *not* an Assault end condition — they set the Relic draw and the score.
2. **Defence Phase** (p25) — Ork waves counter-attack the objectives. Ends in a **loss** if all Heroes are Injured OR all objectives go inactive. **Win** when the Boss has been destroyed → calculate score (p28).

### End-of-turn check order (Game Reference sheet — verified)
Checked **after** the turn's final step (Heroes/Enemies interacting with objectives), never mid-turn, and always in this order. The first condition met ends the game:

**Assault:** ① all Heroes Injured → **loss**. ② all Enemies destroyed → proceed to Defence setup.
**Defence:** ① all Heroes Injured → **loss**. ② all objectives inactive → **loss**. ③ Boss spawned and destroyed → **win**, calculate score.

Two consequences of the fixed order, both intentional in the book:
- Heroes *do* get their Repair step on the turn they clear the last Enemy, so a clearing turn can still raise the Relic count.
- On a mutual-destruction turn the Injured check comes first, so a Boss kill followed by the last healthy Hero falling is a **loss**. No house rule is needed to produce this. (See §12, withdrawn ruling.)

Alternative: **Horde Mode** (p35) — survival variant, see §10.

**Action cards:** every model carries its own set of 3 — the 2 General cards plus the 1 Special belonging to its datacard type (27 physical cards, 7 designs). Two Bladeguard Veterans in one force can therefore each play Defensive Stance in the same turn; the card's "excluding another Bladeguard Veteran" clause stops them shielding one another.

**Force selection:** choose 4 Blood Ravens models, divided between however many players (1–4). Players control both Heroes and Enemies; where there's a choice for either side, the group decides.

### The nine Blood Ravens models (5 datacard types)

| Datacard type | Models |
|---|---|
| Judiciar | Judiciar Xacharus |
| Chaplain | Chaplain Kastiel |
| Bladeguard Ancient | Brother Barachius |
| Bladeguard Veteran | Brother Zaephus, Brother Utharel, Brother Menadiel |
| Eradicator | Brother Aphrael, Brother Arkos, Brother Rathion |

Duplicates share the stat block, ability and Battle Scar exactly; only the name, portrait and flavour text differ. So a legal force may contain two or three models of one type. Recommended first-game force (p16): Xacharus, Barachius, Zaephus, Arkos.

**Service Record (injured side, campaign use):** four checkboxes — one per difficulty level — for *Games Won While Not Injured*, plus a write-in box for *Highest Horde Turn Completed*. Per model, not per datacard type. Not used by the runner yet.

---

## 2. Turn sequence

### Assault Phase turn (p22)
1. Each player selects one Action card per Hero they control.
2. Activate all pieces one at a time, **lowest Initiative first** (1→10). Heroes: move then attack with one weapon. Enemies: follow Assault behaviours (§6). **Exception: Enemies do not activate on the first turn** (the ambush).
3. After all activations, every Hero adjacent to an objective interacts with it (§7).

**No enemy spawning occurs during the Assault phase.** The threat decks are used at setup only (§8).

### Defence Phase turn (p25, p28)
1. **Spawn step** — each Defence turn spawns from **both** threat decks (p28; its header says "Assault phase" but this is a confirmed misprint for Defence):
   - **a. Major wave:** draw 1 Major Threat card + 1 Sector card; spawn the listed Enemies in that sector (§5). If the drawn card is a **Twist / Offensive Surge / rule card**, resolve its effect **then draw again**, chaining until a spawn card resolves.
   - **b. Minor wave:** draw 1 Minor Threat card + 1 Sector card; spawn likewise.
   - **Major deck empty** (at the start of the step or mid-chain) → spawn the **Boss** instead (once). After the Boss spawns, no further enemies spawn for the rest of the game (no Minor draws either).
2. Each player selects one Action card per Hero.
3. Activate all pieces, lowest Initiative first. Enemies follow Defence behaviours (§6).
4. After all activations, every **Enemy** adjacent to an active/idle objective interacts with it (§7).

*(p25's Turn Order column confirms this sequence, and states the activation order explicitly: an Enemy **moves and then attacks**; a Hero may move and then attack with one weapon. Kastiel's Righteous Fury is the only permission to reverse a Hero's order.)*

### Boss timing — turn 9, every difficulty (confirmed)

The rebuilt Major Threat deck is the Boss countdown, and it always holds **exactly 8 spawn cards**: each warband has 8 Major and 8 Minor threat cards (owner-confirmed), and the 2 Major cards spent seeding objectives in Assault setup are shuffled back in at Defence setup step 3 (p25).

Every Twist and every Offensive Surge ends by instructing another draw from the Major deck, so a chain terminates only on a spawn card. Therefore a turn can consume **neither zero nor two** spawn cards — exactly one, plus whatever modifiers sat above it. Turns 1–8 each burn one; turn 9 has none left and the Boss spawns.

**Edge case, and it does not move the answer.** If modifiers remain *below* the last spawn card, turn 9 opens with cards still in the deck, so play enters the normal spawn step rather than the Boss branch: draw modifier, resolve, draw again, until the deck empties mid-chain and the Boss spawns then. Both routes — empty at the start of the step, or emptied mid-chain — land the Boss on turn 9.

Difficulty changes the deck size (~12–13 cards) and the ratio of hero-favouring Surges to Ork-favouring Twists, **not the timer**. Ultra is nastier per wave, not longer. "They Keep Coming!" adds an extra *Minor* wave and so has no effect either. The Minor Threat deck reshuffles on exhaustion (§5) and never influences Boss timing.

---

## 3. Board basics (p18–19)

- The board is **13×9 squares, double-sided**; the side is a **setup choice, independent of mode**. Side I (recommended first battle): sectors A-1..5 / B-1..5 / C-1..4 / D-1..4 (18 deployment squares). Side II: A-1..4 / B-1..4 / C-1..5 / D-1..4 (17). Sector capacities differ per side, which changes spawn-overflow behaviour.
- **Board anatomy:** barriers partition the deck into *compartments*. Each barrier mixes **wall squares** (impassable black pills) with **hazard-striped doorway lines** (passable, but blocking visibility across them). Movement is nearly free; sight is not — the compartments are the real terrain.
- Grid of squares; each piece occupies one square.
- **Adjacency includes diagonals** (the 8 surrounding squares).
- **Walls:** impassable, can't hold pieces. **Objective squares:** can't be moved through or occupied. **Doorways:** passable and occupiable.
- **Movement:** up to the piece's Move value, one adjacent square at a time.
  - Heroes may move *through* other Heroes but can't end on them; Heroes can't move through Enemies unless a rule says otherwise.
  - Enemies can't move through any other piece.
- **Distance:** fewest non-wall adjacent squares from A to B. The starting square doesn't count; the final square does.
- **Visibility:** two squares are visible to each other if the shortest distance between them doesn't pass through a doorway square. A doorway on a piece's *own* square is ignored for its visibility.

---

## 4. Attacking (p20–21)

1. **Choose a weapon:** Melee = adjacent adversaries only. Ranged = visible adversaries that are *not* adjacent.
2. **Count dice:** weapon's dice value, minus the target's **Tough** value — **never below 1**.
3. **Knockback** (weapon keyword): *before* rolling, move the target to a square adjacent to it containing no wall, objective or piece. Direction limits based on attacker's position relative to target: attacking from the left/same column → can't push left; from the right → can't push right; from same row or below → can't push down; from same row or above → can't push up. **If no legal square exists, add +1 die instead.**
4. **Roll:** any single die meeting the weapon's Target value (e.g. 5+) damages the target. Multiple successes don't stack — **one damage per attack, maximum**.

### Damage results
- **Hero or Boss:** lose 1 wound (slide the Damage token left on the wounds tracker).
- **Hero at 0 wounds → Injured:** flip datacard to the Injured side and use those values for the rest of the game. **Enemies will not attack Injured Heroes** (and ignore them for behaviour targeting).
- **Boss at 0 wounds:** destroyed and removed.
- **Normal Enemy (non-Boss):** destroyed outright by any damage.

---

## 5. Spawning (Defence phase only)

Each Defence turn spawns two waves (§2): a **Major** wave (chain through any modifier cards to a spawn card) and a **Minor** wave. For each wave:

1. Draw 1 **Sector** card. Working top-to-bottom on the spawn card, place each listed Enemy in that sector.
2. **Placement within a sector:** four sectors A–D, each with numbered deployment squares (A-1, A-2…). Place each Enemy on the **lowest-numbered unoccupied** deployment square. If the sector fills, draw a new Sector card and continue.
3. **Minor Threat or Sector deck exhausted:** reshuffle that deck's used cards and continue (p28). *This never applies to the Defence Major Threat deck — its depletion is the Boss trigger.*
4. **Component limit:** if told to spawn an Enemy type whose pieces are all on the board already, don't spawn it.

**Boss spawn (p28):** shuffle the 3 Boss cards and pick one at random (first game: use the Warboss). Return all spent Special Action cards to Heroes. Draw a Sector card and place the Boss using the normal placement rules.

---

## 6. Enemy behaviours

### Assault Phase (p23)
**Moving:** ① Already adjacent to a non-Injured Hero → stay put. ② Else, if possible, move the shortest distance to become adjacent to a non-Injured Hero. ③ Else move as close as possible to the nearest non-Injured Hero.
**Attacking:** ① Adjacent to non-Injured Hero(es) → melee one of them. ② Else, ranged attack a visible non-Injured Hero.

### Defence Phase (p26)
**Moving:** ① Adjacent to a non-Injured Hero → stay. ② Adjacent to an active/idle objective *and the Boss has not spawned* → stay. ③ Else move (shortest route) to whichever is closer:
- **Boss not spawned:** nearest active/idle objective *or* nearest non-Injured Hero, whichever is nearer.
- **Boss spawned:** nearest non-Injured Hero (objectives no longer draw them).

**Attacking:** as Assault — melee if adjacent, else ranged at a visible non-Injured Hero.

---

## 7. Objectives

Three states: **active** (green) → **idle** (amber) → **inactive** (red/no token).

### Heroes repairing (Assault, p24)
Each Hero adjacent to an objective at end of turn:
1. Take the Hero's Objective dice value.
2. −1 die if the Hero is adjacent to one or more Enemies (min 1).
3. Roll; any die meeting the Target value repairs it: **inactive → active**, and it stays active into the Defence phase.

### Enemies damaging (Defence, p27)
Only Enemies interact with objectives in Defence, and **only while the Boss has not spawned**. Each Enemy adjacent to an active/idle objective at end of turn:
1. Take the Enemy's Objective dice value; −1 if adjacent to Heroes (min 1).
2. Any success: **active → idle** (flip token) or **idle → inactive** (remove token).
3. **An objective can only be damaged once per turn** — it can never drop two states in one turn.
4. **Destroying an objective (idle → inactive) destroys the Enemy that did it** in the explosion.

*(Board geometry makes multi-objective adjacency impossible on the official board — see §12 for the custom-map ruling.)*

---

## 8. Phase setup

### First game / Assault setup (p16–17, 22)
- Lay out board, Major Threat deck, Minor Threat deck, Sector deck, and the Datacard deck for the chosen warband (Alpha recommended first game). Each warband has its own Major/Minor Threat decks — shuffle and place face down.
- Recommended first-game Heroes: Judiciar Xacharus, Brother Barachius, Brother Zaephus, Brother Arkos.
- Each Hero: datacard (Injured side down), model, Action cards (2 General + 1 unique Special), Damage token at the top of the Wounds tracker.
- **Seed enemies at objectives:** **two objectives each get one Major Threat card; the other two each get one Minor Threat card.** Spawn the listed Enemies on squares adjacent to the objective (top of card downward). Once an objective's adjacent squares are full, surplus Enemies are not placed. No further threat cards are drawn during the Assault phase.
- **Hero deployment:** split Heroes into two pairs; each pair picks a sector and deploys on its numbered deployment squares.

### Defence setup — "Recuperate and Redeploy" (p25)

The six steps run **in this order**, and the order is load-bearing at step 5.

1. Every Hero regains wounds and may redeploy to any square — **excluding wall squares, objective squares, and squares containing another Hero**. Each Injured Hero flips their datacard back and is no longer Injured. *(The printed step says "regains all of their wounds" — that is the Easy row; the difficulty table, §9, replaces the number. Ultra's 0-wound row contradicts the unconditional flip — see §12 ruling 1.)*
2. Return all spent Special Action cards to the Heroes that used them.
3. Rebuild the Major Threat deck: shuffle in the Offensive Surge cards, the Twist card(s) and **all used Major Threat cards** (i.e. the two spent seeding objectives in Assault setup). *(Printed as "three Offensive Surge cards, one Twist card" — again the Easy row; §9 replaces both counts.)* Net result: **8 spawn cards plus modifiers at every difficulty**, which is why the Boss lands on turn 9.
4. Shuffle the used Minor Threat cards back into the Minor Threat deck.
5. **Count the objectives that are active *right now*** — i.e. only those the Heroes repaired during the Assault phase — and draw that many Relic cards **+1**. Keep one, discard the rest. *(Brother Barachius, Keeper of Relics: reveal one additional card and keep **two**.)*
6. **Only now** do all inactive objectives become active (place tokens).

> **The trap:** steps 5 and 6 are one sentence apart and both concern objective states. Counting after step 6 always yields 4 active and a 5-Relic draw, which quietly deletes the reward for repairing objectives during Assault. Count first, wake them second. *(The runner had exactly this bug until rev 4.)*

---

## 9. Difficulty, scoring, warbands (p28–29)

### Difficulty levels
Set at game start; modifies the Defence setup (verified from p29):

| Level | Wounds each Hero regains | Twist cards added | Offensive Surge cards added |
|---|---|---|---|
| Easy | All | 1 | 3 |
| Medium | 2 | 2 | 3 |
| Hard | 1 | 2 | 2 |
| Ultra | 0 | 3 | 1 |

The rebuilt deck stays ~12–13 cards at every level, so the Boss timer barely moves — difficulty is wave nastiness and wound scarcity, trading hero-friendly Surges for Ork-favouring Twists as it climbs. Ultra's 3 Twists is nearly the entire Twist set.

### Modifier cards (in the Defence Major Threat deck)
- **Twist cards (×4)** — *Ork-favouring* events: an extra Minor Threat spawn resolving after the turn's normal spawning (They Keep Coming!), all Enemies gain −1 die Tough for the turn (Inhuman Resistance), all Heroes −2 Move (Cataclysmic Shockwave), Boyz/Gretchin/Burna Boyz −2 Initiative so they activate earlier (Brutal But Kunnin'). Each ends with the chain clause "then, draw a card from the Major Threat deck."
- **Offensive Surge cards (×3, identical)** — *hero-favouring*: **Prepare Positions** returns all spent Special Action cards, then draw another Major Threat card. Named from the Blood Ravens' perspective.

Both chain into the next draw, so they never consume a turn's spawn — see §2 Boss timing. Difficulty adding Twists therefore means nastier waves, not later ones; and the harder settings trade Surges for Twists.

### Scoring (end of a won game)
- **12 pts** per active objective
- **6 pts** per idle objective
- **1 pt** per remaining wound on each Hero
- **3 pts** per Hero not Injured

| Score | Result |
|---|---|
| 0–27 | A Costly Victory |
| 28–44 | Duty Done |
| 45–61 | Crushing Victory |
| 62+ | A Mighty Triumph |

**Crushing Victory or better:** carry one Relic you gained into your next game, starting with it in play.

### Warbands
Three interchangeable Enemy warbands, each with its own Major/Minor Threat decks and datacards. Full deck lists are in the card database; the design profile of each:

| | Major avg | Minor avg | Texture |
|---|---|---|---|
| **Alpha** | 3.4 models | 1.9 | Elite-skewed Boyz/Nobz/Meganobz; asymmetric deck (2/2/2/1/1) with spike cards |
| **Beta** | 4.0 | 2.25 | Chaff flood: Meks in 6 of 8 Minors for constant objective pressure; Kommandos force melee; perfectly symmetric deck (all ×2) |
| **Gamma** | 3.0 | 2.25 | Every model dangerous; all Majors exactly 3 models; Minor deck a tidy 6/6/6 type split |

Spawn order on every threat card is elites first (top of card downward), so elites claim the low-numbered deployment squares.

### Component limits (token supplies)
Enemies are cardboard tokens; supply is a hard cap — a spawn with no token available simply doesn't happen, and destroyed enemies return to supply. Counts: Boyz 12, Nobz (Alpha) 8, **Meganobz 5**, Kommandos 8, Gretchin 15, Meks 8, Burna Boyz 8, Nobz (Gamma) 8, Lootas 9, Bosses 3 (shared). The binding cap in practice: Alpha decks can demand up to 7 Meganob spawns per Defence cycle against a supply of 5 — leaving an elite alive can be correct play, because dead ones recycle into future waves.

Any Heroes can be combined with any warband. Bosses: 3 (Weirdboy, Warboss, Big Mek); Warboss is the intro one, pick randomly thereafter. Kastiel (Chaplain) becomes available after the first game.

---

## 10. Horde Mode (p35)

Survival variant: endless escalating waves, no win condition. Play until all Heroes are Injured; **the score is the highest turn completed**, recorded in the Service Record box on a Hero's Injured side.

### Setup
- Game board and decks as **p16 only** — so **no Twist and no Offensive Surge cards** in the Major Threat deck (8 spawn cards, nothing else).
- Any Heroes, any warband (Alpha, Beta or Gamma), any board side.
- Place Heroes on any square that does not contain a wall, an objective or another game piece.
- **No Assault phase, and no Enemies seeded at setup.** p35 cites p16 for setup, never p22; objective seeding is an Assault-setup step and does not happen here. Turn 1 begins with an empty board and spawns normally.
- **All four objectives start active** (p16 setup, owner-confirmed). This is what makes the AP economy work: the first Rebuild step at end of turn 4 pays the maximum 8 AP, and the run erodes from there.

### Turn sequence
Every turn is a **Defence phase turn** (§2, p25): spawn, select Action cards, activate in Initiative order, then Enemies interact with adjacent objectives. Three exceptions:

1. The game does **not** end when all objectives are inactive.
2. Bosses do **not** spawn in the usual manner (deck exhaustion) — only via Threat Escalation.
3. At the end of **every four turns**, a Rebuild step then a Threat Escalation step.

**Objectives decay in Horde, with two brakes.** Heroes cannot repair them — repair is an Assault-phase action (p24), and the p25 turn order lets only Enemies interact. The only reversals in the box are Relics:
- **Arcane Capacitor** — one inactive objective becomes idle, or one idle becomes active.
- **Parabolic Modulator** — every Enemy visible to a chosen active/idle objective neither activates nor interacts this turn.

Both are one-use singles, so it is one restoration and one shield per game, not a renewable engine. But it creates a feedback loop the Defence phase lacks: **AP → Unlock Vault → Arcane Capacitor → an objective step restored → more AP at every later Rebuild.** Worth weighing against Recover when a Hero is one wound from Injured.

### Standing rule changes from the Defence phase

| Rule | Defence phase | Horde |
|---|---|---|
| Enemy behaviour with a Boss on the board | Ignore objectives, hunt Heroes | **Always act as if no Boss has spawned** — they keep interacting with adjacent active and idle objectives |
| All objectives inactive | Loss | **Game continues** |
| Boss arrival | Major deck exhausted, once per game | **Threat Escalation only; a destroyed Boss can return** |
| Major deck exhaustion | Triggers the Boss | Cannot occur — reshuffled every 4 turns |
| Hero objective repair | Assault phase only | **Not available** — only Arcane Capacitor restores an objective |
| Barachius's ability | Keeper of Relics | **Direst Moment** (below) |

### Rebuild step — end of every 4th turn
Return all spent Special Action cards. The players' **team** then earns **Acquisition Points (AP)**: **1 AP per idle objective, 2 AP per active objective.** Spend immediately; unused AP banks for later Rebuild steps.

| Bonus | Cost | Effect |
|---|---|---|
| Recover | 1 AP | One Hero regains 1 wound. Can make a Hero no longer Injured. |
| Unlock Vault | 2 AP | The players gain 1 Relic **of their choice** not yet gained this game. |
| Defence Systems | 1 / 2 / 3 AP | Destroy one Enemy (excluding Bosses) adjacent to an active or idle objective. Costs 1 AP the first time, +1 per successive use **in that step**, to a maximum of 3 AP. Resets next Rebuild step. |

### Threat Escalation step — end of every 4th turn
1. Spawn **one random Boss that is not currently on the board, if possible.** The test is board presence, not history — **a destroyed Boss returns to the pool and can spawn again**, at full wounds. (p35 says "not already on the game board"; contrast the Relic wording "not gained yet this game" in the same section. Boss tokens are shared components that return to supply when destroyed.)
2. Reshuffle the Major Threat, Minor Threat and Sector decks, returning all revealed cards.
3. **Only at the end of turns 4, 8, 12 and 16**, the difficulty level increases: place the matching Horde Escalating Threat card beside the board. Effects apply **from the next turn onwards** and **stack**.

**The schedule, spelled out.** The Rebuild and Threat Escalation steps run at the end of *every* four turns, without end. Step 3's "if it is the end of the 4th, 8th, 12th or 16th turns" exists to separate those turns from turns 20, 24, 28 and beyond — which still get steps 1 and 2, but no new escalation card.

| End of turn | Rebuild | Boss spawn attempt | Reshuffle | New escalation |
|---|---|---|---|---|
| 4 | yes | yes | yes | Mire of Bodies |
| 8 | yes | yes | yes | Savage Destruction |
| 12 | yes | yes | yes | Endless Waves |
| 16 | yes | yes | yes | WAAAGH! |
| 20, 24, 28… | yes | yes | yes | **none** |

**Turn 16 is the escalation ceiling** — four cards stacked, and no further difficulty increases. Everything after is that same maximum pressure repeating.

**Boss pressure is player-controlled, and the incentive is inverted.** Only 3 Bosses exist and the spawn checks board presence, so:
- Leave all three alive → every later Escalation step finds nothing to spawn. Boss count caps at 3 and stops.
- Kill them → the pool refills, and each Escalation can return one at full wounds.

So refusing to kill Bosses turns off Boss spawning entirely, at the cost of living with whichever three are parked on your board. Which Boss matters more than the count: a Big Mek at Initiative 1, always shooting the Hero with fewest wounds, twice per activation, is a far worse tenant than a Warboss you can position around.

| Turn | Card | Effect (from the next turn) |
|---|---|---|
| 4 | **Mire of Bodies** | All Heroes −1 Move for the rest of the game. |
| 8 | **Savage Destruction** | Each time an Enemy interacts with an objective, re-roll one die that failed the Target value. |
| 12 | **Endless Waves** | The spawn step's Minor draw becomes **2** Minor Threat cards instead of 1. |
| 16 | **WAAAGH!** | Each time an Enemy attacks, re-roll one die that failed the Target value. |

*Placement: p35 does not restate it, but the p28 Boss procedure applies — draw a Sector card and place on the lowest-numbered unoccupied deployment square, overflowing to a new Sector card if the sector is full. Owner-confirmed.*

### Hero change
**Brother Barachius** — Keeper of Relics is replaced by **Direst Moment**: once per game, if this Hero is not Injured, the players may **use** one Relic they have not gained this game. That Relic can no longer be gained this game.

Direst Moment and Unlock Vault draw on the same pool of ungained Relics, so using one shrinks what the other can reach.

*(p35 also reprints Keeper of Relics in full — "in the Defence phase, in the Setup step, reveal 1 additional Relic card, and select 2 Relics to keep, instead of 1" — confirming the §8 step 5 implementation.)*

---

## 11. Card & component inventory (for the app)

| Deck / component | Notes |
|---|---|
| Hero datacards ×4+ | Double-sided (healthy/Injured), stats incl. Initiative, Move, weapon profiles, Objective value, Wounds tracker, Ability |
| Hero Action cards | 2 General (shared) + 1 Special (unique per Hero); spent Specials return at phase boundaries |
| Enemy datacards | Per warband (Alpha/Beta/Gamma); Initiative, Move, weapons, Tough, Objective value |
| Major Threat deck ×8 per warband | Spawn lists; Assault setup + Defence draws |
| Minor Threat deck ×8 per warband | Smaller spawn lists; Assault setup + one draw per Defence turn; reshuffles when exhausted |
| Sector deck ×12 | A–D targeting for spawns; reshuffles when exhausted |
| Boss cards ×3 | Weirdboy, Warboss, Big Mek — these ARE the boss datacards (transcribed) |
| Twist ×4 / Offensive Surge ×3 | Modifier cards, chain-draw; Defence deck only (all transcribed) |
| Relic deck ×6 | Rewards; drawn in Defence setup / Horde vault (all transcribed) |
| Horde Escalating Threat cards | Turn 4/8/12/16 difficulty steps |
| Objective tokens | Active/idle two-sided |

---

## 12. Rulings & house rules

**Table rulings (gaps or ambiguities in the book):**

1. **Ultra — Injured persistence.** p25 step 1 flips every Injured Hero back **unconditionally**, while the difficulty table (§9) has Ultra regain **0** wounds — so a literal reading returns a Hero to the healthy side at zero wounds, which is the definition of Injured. This is a contradiction between two printed rules, not a silence. Ruling: *the healthy-side flip only occurs if the Hero has at least 1 wound after regaining.* On Ultra, Injured Heroes stay Injured through Defence (they still redeploy and refresh Special Actions). Ultra plays as one continuous battle.
2. **Multi-objective adjacency.** Impossible on the official board (objectives are spaced apart). Pre-registered ruling for custom maps: *one objective interaction per piece per turn; the piece's controller chooses which.*

**Corrections to rev 1 of this document:**
- Assault phase uses threat decks at setup only (2 objectives × Major, 2 × Minor); no draws during Assault play.
- Deck-reshuffle-on-exhaustion applies to the Sector and Minor Threat decks, **not** the Defence Major Threat deck.
- Twist/Surge cards do **not** delay the Boss (chain-draw; see §2).
- Each Defence turn spawns from **both** threat decks — one Major wave and one Minor wave (§2, §5).

**Confirmed misprint (physical book):** p28's "Spawning Normal Enemies" opens with "In the Assault phase…" — verified against the page; it should read *Defence*. The two spawn systems are entirely separate: Assault = setup-only spawning around objectives (p22), Defence = per-turn spawning via Sector cards (p28).

**Withdrawn rulings** (kept so they are not re-litigated):

- **Immediate end conditions** (was ruling 2). Held that win/loss resolved mid-turn in initiative order rather than at end of turn. *Withdrawn — the intent was already RAW.* The Game Reference flowchart checks "All Heroes Injured?" **before** "Boss spawned and destroyed?", so a turn in which the Boss dies and the last healthy Hero then falls is a loss under the book as written. The ruling changed nothing it was written to change, and broke Superhuman Regenics, which triggers at end of turn and is plainly meant to be able to save the last Hero. We now play RAW: end-of-turn checks, flowchart order.
- Considered and rejected alongside it: extending play past the Boss's death so Enemies could still destroy objectives. Impossible by RAW — once the Boss spawns, Enemies neither interact with objectives (p27) nor path toward them (p26), so no objective can change state after that point. The "Boss falls, the Orks scatter" reading is what the book already produces.

**Homebrew (future):** *reserved — custom warband behaviours, custom maps, custom boss phases.*

---

## 13. Open items

1. **Board geometry — parked by decision.** Square-accurate wall and doorway-line coordinates are not digitised and are not being pursued. The numbered deployment/spawn squares *are* confirmed (Side I 18, Side II 17); only the wall and doorway lines remain, and photo interpretation proved unreliable for them. Draft quest plates exist as a separate document, correctable from the physical board if ever wanted.
*Horde Mode is now fully closed: p35 gave the turn structure, the AP economy and the escalation schedule; p16 confirms all four objectives start active. No Assault phase, no Enemies seeded at setup.*

*Closed since rev 3: all token supplies manually recounted by the owner (Gretchin 15 confirmed; Alpha and Gamma share a punchboard at 25 each, Beta has its own at 31); Utharel/Menadiel/Arkos/Rathion healthy sides confirmed identical to their datacard types; Action cards confirmed as a full set of 3 per model.*

*Everything else is resolved and verified: full rules, all 9 named Blood Ravens models across 5 datacard types (both sides, with flavour and Service Record), 12 Enemy/Boss datacards, 7 action cards, 6 relics, 4 Twists + 3 Surges, all 48 threat cards across three warbands, sector deck, 5 Horde cards, player aids, difficulty table, token supplies, board-side setup rule, and the Game Reference end-condition flowchart.*
