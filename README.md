# STARFORGE — Deck of the Fallen Constellation

An original roguelike deckbuilder that runs offline in a desktop browser.
You are Kael, a star-smith climbing a branching star-road of combat, elite,
rest and shop rooms to face the Supernova Warden at the end of the run.

## How to play

- Open `game/index.html` in desktop Chrome (or serve `game/` statically).
- Each turn you have **3 energy** and a hand of 5 cards. Click a card — or
  press **1–5** — to play it. **E** / the green button ends your turn.
- Every enemy telegraphs its **intent** above its head (⚔ Attack, 🛡 Defend,
  ☄ Charge). Plan Block, Burn, Vulnerable and Weak around what is coming.
- Win a fight to forge **1 of 3 reward cards** into your deck and earn gold.
  Elites drop relics; shops sell cards and potions; rests heal or grow you.
- The **run map** branches: pick your road each floor. The final room is the
  boss — beat the Supernova Warden to reforge the constellation.
- **P** drinks a potion (+20 HP), **M** mutes the procedural WebAudio sounds.
- Death ends the run; start a fresh run with a new random seed.

## Mechanics

Energy, Block, Burn stacks that tick each enemy turn (and can flare double),
Vulnerable (+50% damage taken), Weak (−25% damage dealt), Strength, draw,
exhaust, Attack/Skill/Power cards, relics, gold, potions, multi-pattern
enemies (Comet Golem, Nebula Wolf, Void Wraith, Eclipse Sentinel elite,
Supernova Warden boss), and a branching 8-floor run map.

## Layout

- `game/index.html` + `game/style.css` — the stage and combat UI
- `game/src/game.js` — run/combat state machine, rendering, input, shot scenes
- `game/src/cards.js` — card and relic library, deck building, rewards
- `game/src/enemies.js` — enemy patterns and intents
- `game/src/run-map.js` — branching run-map generation
- `game/src/art.js` — hand-drawn SVG hero and enemy art
- `game/src/audio.js` — synthesized WebAudio sound effects

Screenshot scenes: `?shot=combat`, `?shot=map`, `?shot=reward`, `?shot=boss`.

Hand-in: `MAKEFUN_OUTPUT_DIR=out node main.ts` writes `game/`,
`screenshots/` and `dossier.json` to `out/`.

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Siriusbounty/starforge-deckbuilder-20261213/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Siriusbounty/starforge-deckbuilder-20261213/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

Entered in the make.fun bounty: https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600
