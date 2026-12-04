# STELLAR DRIFT: Cartographer of the Veil

[![make.fun](https://make.fun/badge/competition/best-space-exploration-game-20261204-1200)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![GitHub](https://img.shields.io/badge/github-giiordi%2Fbest--space--exploration--game--20261204--1200-blue)](https://github.com/giiordi/best-space-exploration-game-20261204-1200)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

An original space exploration game about charting twelve suns and finding a hidden fold in spacetime. Fly an inertial survey ship, visit strange planets and moons, and bring their stories back in your Discovery Log. All art is drawn procedurally on a 1280×720 canvas. Sound is synthesized with WebAudio. No libraries, external assets, build step or network requests.

Run `node serve.ts`, then visit `http://localhost:8080`. The static `game/` directory can also be hosted by any static server.

## How to play

Press Enter or click to begin. Survey at least one planet or moon in each of twelve systems and scan the Veil Anomaly to complete the expedition. Six charted systems reveal its position. Every discovery earns Data and records a story. The mission window is 25 minutes.

Thrust spends fuel; coasting is free. Friendly planets (green labels) and every relay station replenish fuel and repair hull when approached slowly. Avoid debris belts, stellar heat and periodic solar flares. Hull failure, an expired mission window or being stranded without fuel ends the expedition. A directional marker points toward the next uncharted system; the chart shows the whole region. A charted system still has additional worlds to discover.

## Controls

- WASD / arrows: directional thrust.
- Mouse: aim the ship and survey reticle.
- Hold E or left mouse button: scan a nearby uncharted body. Stay within 165 meters of its surface and below 160 m/s for three seconds (five for the Veil).
- Space: fuel-consuming stabilizer brake.
- M / Tab: toggle star chart. Flight and mission time continue while planning.
- Escape / P: pause and resume. Enter or click also resumes.
- Q: toggle sound. Enter / click restarts after a mission ends.

## Packaging and screenshot handoff

`MAKEFUN_OUTPUT_DIR=out node main.ts` copies `game/` and `screenshots/`, then generates the canonical dossier with the unchanged kit library. Until screenshots are supplied, dossier creation deliberately fails with the library's missing-image error. `LICENSE` is the original MIT license from initialization.

The parent should capture the four URL states in `shots.json` at 1280×720, saving real browser renders into `screenshots/`. Each `?shot=1` through `?shot=4` is deterministic, immediately staged, and exposes `window.__shotReady` after drawing. No browser or screenshot was used during this build. Use JPEG quality sufficient to keep each file under 256 KiB. Then rerun the packaging command. Screenshot states remain frozen until reloaded without the shot parameter; the regular game is fully interactive. Optional `?seed=N` changes the seeded map.

Referral code: **v0wjehd6**
