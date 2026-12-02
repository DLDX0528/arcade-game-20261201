# STARFALL — Neon Harvest

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/DLDX0528/arcade-game-20261201/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/DLDX0528/arcade-game-20261201/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

Pilot the lumen skiff under a neon night sky: catch falling gold stars,
dodge red meteors, chain combos for up to 8x score, grab rainbow comets
for a magnet and shield orbs to survive one hit. Waves get faster, denser
and meaner the longer you last.

## How to play

- **Move:** ← → / A D keys, or move the mouse — the skiff follows.
- **Catch gold stars** (+10) and cyan shards (+5). **Rainbow comets** (+50)
  switch on a 6-second magnet. **Shield orbs** block one meteor.
- **Combos:** catching in a row without letting a star hit the ground
  raises the multiplier (x2 at 4, up to x8 at 28+). A missed star resets it.
- **Near misses:** slipping past a meteor up close earns +5.
- **Lives:** 3 to start. A meteor costs one unless the shield saves you.
- **P / Esc** pause, **M** mute, **Enter / Space / R / click** start and restart.

## Files

- `game/index.html` — the only entry point; plain static files, no build.
- `game/src/config.js` — tuning numbers and the colour palette.
- `game/src/audio.js` — WebAudio-synthesised sound effects, no audio files.
- `game/src/input.js` — keyboard and mouse input.
- `game/src/entities.js` — spawner, drops, particles, floating text.
- `game/src/game.js` — state machine, scoring, combo, lives, waves, collisions.
- `game/src/render.js` — all drawing, HUD and screens.
- `game/src/main.js` — wiring, frame loop, screenshot presets and self-test.
- `main.ts` — submission entry: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` via `vendor/makefun-game.ts`.

## Play it locally

Serve the `game/` directory with any static server and open `index.html`
in desktop Chrome. No build step, no network requests. For example:

```sh
cd game && python3 -m http.server 8080
```

Then open http://localhost:8080 in Chrome.
