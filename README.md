# Emberfall Hollow — Survive the Night

[![Bounty](https://make.fun/badge/best-survival-game-20261130-2200.svg)](https://make.fun/bounty/best-survival-game-20261130-2200)
[![Rank](https://make.fun/badge/best-survival-game-20261130-2200/Nghyuu/best-survival-game-20261130-2200-entry/rank.svg)](https://make.fun/bounty/best-survival-game-20261130-2200)
[![Reward](https://make.fun/badge/best-survival-game-20261130-2200/Nghyuu/best-survival-game-20261130-2200-entry/reward.svg)](https://make.fun/bounty/best-survival-game-20261130-2200)

A complete original 2D top-down survival game for the make.fun
"Make the best survival game" bounty. No libraries, no network, no assets:
every pixel is drawn in code and every sound is a procedural WebAudio bleep.

## The game

You are **Wren**, a forager who wakes in Emberfall Hollow with an axe, an
empty pack and three nights to survive.

- **Gather by day** — chop pines for wood, mine rocks for stone, pick berry
  bushes for food, cut grass for fiber. Every node takes a few axe swings.
- **Build by dusk** — a **campfire** (5 wood, 3 stone) whose light keeps the
  wolves at bay and slowly warms you, and **wooden walls** (4 wood) that
  block the wolves' path.
- **Survive the night** — wolves spawn at dusk and hunt you in the dark.
  Fight them with your axe, or hold the fire and let its glow turn them away.
- **Stay fed** — hunger drains all the time and faster at night. Eat berries
  (F) to restore hunger and a little health. Starving hurts.
- **Win** — live to see the dawn of day 4. Lose — and the hollow claims you.

## Controls

| Key | Action |
| --- | --- |
| WASD / arrows | Move |
| Mouse click (or E) | Swing the axe — chop, mine, pick, or fight |
| B | Build a campfire (5 wood, 3 stone) |
| C | Build a wooden wall (4 wood) |
| F | Eat a berry (+26 hunger, +4 health) |
| 1–4 | Select an inventory slot |
| M | Mute / unmute |
| R | Restart after game over |

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

Or open `game/index.html` directly in a desktop browser. The game runs
entirely offline from static files.

## Screenshots

The three screenshots in `screenshots/` are real renders of the game's own
code, staged deterministically with `?shot=start|dusk|night&seed=1`:

1. **1-day.jpg** — a morning of gathering in the clearing.
2. **2-dusk.jpg** — a lit campfire and a wall line as the sun goes down.
3. **3-night.jpg** — wolves circling the fire on night two.

## Structure

- `game/index.html` — the page and canvas
- `game/src/main.js` — game loop, day/night flow, win/lose
- `game/src/world.js` — seeded terrain generation (pond, clearing, trees, rocks)
- `game/src/player.js` — movement, health, hunger, axe swings, eating
- `game/src/enemies.js` — wolves: spawning, chasing, biting, fear of fire
- `game/src/items.js` — gathering nodes and the inventory
- `game/src/craft.js` — campfires and walls, recipes and costs
- `game/src/render.js` — all drawing: world, creatures, HUD, night overlay
- `game/src/input.js` — keyboard and mouse
- `game/src/audio.js` — procedural WebAudio sounds
- `game/src/shots.js` — deterministic staged screenshot scenes
- `main.ts` — the hand-in program (copies `game/` + `screenshots/`, writes `dossier.json`)
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

## License

MIT — see `LICENSE`.
