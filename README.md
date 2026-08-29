# Super Mario (World 1-1)

A lightweight, faithful remake of the classic *Super Mario Bros* World 1-1, built with **pure HTML5 Canvas + vanilla JavaScript** — no build step, no framework, no compiler, no runtime dependencies.

> Fan-made educational project tribute. All pixel art and audio are original and procedurally generated — not affiliated with or endorsed by Nintendo.

![status](https://img.shields.io/badge/status-playable-brightgreen) ![deps](https://img.shields.io/badge/dependencies-0-blue)

## Features

- **Faithful World 1-1 layout** — pipes, pits, brick/question blocks, hidden 1-UP, staircases, flagpole and castle, all placed to match the original level
- **Classic physics feel** — walk/run acceleration, skid turns, hold-to-jump-higher, variable jump strength based on speed, no camera backtracking
- **Enemies** — Goombas and Koopa Troopas with walk AI, stomp combos (100→8000 pts), shell kicks that wipe out other enemies
- **Power-ups** — Super Mushroom (grow, break bricks), hidden 1-UP, 100-coin extra life
- **Full game loop** — title screen, ready screen, timer, lives, game over, flagpole score by height, time-bonus tally
- **Chiptune audio** — overworld theme (square lead + triangle bass sequencer) and all SFX synthesized live with Web Audio; no audio files
- **Procedural pixel art** — every sprite is drawn from in-code pixel arrays or fillRect patterns; original NES-style bitmap font

## Quick Start

```bash
node serve.js        # then open http://localhost:8080
```

Or use any static file server. ES modules require http:// — opening `index.html` via `file://` will not work.

## Controls

| Action | Keys |
|---|---|
| Move | ← → or A D |
| Jump (hold = higher) | Space / Z / ↑ |
| Run | Shift / X |
| Start / Pause | Enter |
| Mute | P |

## Run Tests

```bash
npm test   # node --test, zero dependencies
```

Unit tests cover the headless game simulation: tile physics/collision resolution, level parsing (gaps, pipes, stairs, flag), block bump semantics, stomp scoring, camera bounds and the flag→clear sequence.

## Project Structure

```
index.html          entry page (canvas + controls help)
serve.js            zero-dependency static server
src/
  main.js           fixed-timestep loop, UI/audio wiring
  game.js           pure simulation: entities, blocks, scoring, state machine
  physics.js        AABB + tile-grid collision resolution
  level.js          declarative layout -> tile grid + spawns + decor
  levels/world1-1.js  World 1-1 layout data
  config.js         physics constants, tile ids, palette
  input.js          keyboard mapping by e.code (no stuck keys)
  audio.js          Web Audio sequencer + synthesized SFX
  sprites.js        procedural pixel art
  render.js         canvas renderer (world, HUD, screens)
  font.js           5x7 bitmap font
tests/              node:test unit tests
```

The simulation (`game.js`) is fully headless — it never touches the DOM — which is what makes it unit-testable and keeps rendering, audio and logic cleanly separated.

中文文档见 [README.zh-CN.md](README.zh-CN.md)。
