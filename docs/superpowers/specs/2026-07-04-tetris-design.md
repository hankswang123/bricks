# Russian Brick Game (Tetris) — Design Spec

**Date:** 2026-07-04
**Status:** Approved (brainstorming phase)

## Overview

A single-file browser Tetris game. Open `index.html` in any modern browser → play. Zero build step, zero dependencies, zero install. Modern colorful visuals, essential mechanics only.

## Goals

- Playable Tetris in the browser with classic falling-block mechanic.
- Small, readable, self-contained implementation.
- Modern colorful look (classic 7 tetromino colors on dark background).

## Non-goals (YAGNI)

Explicitly excluded from this version to keep scope tight:

- No score / level / lines counter
- No next-piece preview
- No hold piece
- No ghost piece (landing shadow)
- No hard drop
- No sound / music
- No wall kicks (SRS) — simple rotation only
- No mobile touch controls
- No high-score persistence
- No pause menu

## Architecture

Single HTML file (`index.html`) containing inline `<style>` and `<script>`. The game runs on an HTML5 `<canvas>` element driven by `requestAnimationFrame`.

Logic is organized into clearly labeled sections within one script block:

1. **Constants** — grid dimensions (10 cols × 20 rows), cell pixel size, gravity interval, tetromino shape + color table.
2. **State** — `board` (2D array of color strings or `null`), `piece` (`{shape, x, y, rotation, color}`), `gameOver` boolean, `dropTimer`.
3. **Pure logic functions** — `collides(piece, board)`, `rotateMatrix(shape)`, `clearLines(board)`.
4. **State mutators** — `spawn()`, `move(dx, dy)`, `rotate()`, `lock()`, `restart()`.
5. **Input handler** — single `keydown` listener mapping arrow keys.
6. **Renderer** — `draw()` clears the canvas and paints board + active piece.
7. **Game loop** — `tick(now)` runs each animation frame: advance gravity timer, render.

### Data flow per frame

```
requestAnimationFrame → tick(now)
  ├─ if (now - lastDrop > interval): move(0, +1)
  │    └─ if move blocked: lock() → clearLines() → spawn()
  │         └─ if spawn collides: gameOver = true
  └─ draw()
```

Input events mutate the piece directly (with collision revert), independent of the tick loop, so controls feel responsive regardless of gravity speed.

## Components

| Component | Responsibility | Depends on |
|---|---|---|
| `SHAPES` const | Immutable 7 tetromino definitions: each entry has `matrix` (4×4 grid of 0/1) and `color` (hex string) | none |
| `board` array | 20 rows × 10 cols; each cell is `null` (empty) or a color string (locked block) | none |
| `piece` object | Currently falling tetromino: `{shape, x, y, rotation, color}` | `SHAPES` |
| `collides(piece, board)` | Pure predicate: does this piece at this position/rotation overlap a locked cell or go out of bounds? | `board`, piece structure |
| `spawn()` | Pick a random tetromino, position at top-center, reset rotation | `SHAPES`, `board`, `collides` |
| `move(dx, dy)` | Attempt to shift piece; if collision, revert and return `false` | `piece`, `collides` |
| `rotate()` | Attempt clockwise rotation; if collision, revert (no wall kicks) | `piece`, `collides` |
| `lock()` | Copy piece cells into `board`, then call `clearLines()` and `spawn()` | `board`, `piece` |
| `clearLines()` | Detect full rows, splice them out, prepend empty rows on top | `board` |
| `draw()` | Clear canvas, paint each non-null board cell + active piece cells + grid + game-over overlay | canvas 2D context, `board`, `piece`, `gameOver` |
| `restart()` | Reset `board` to empty, clear `gameOver`, spawn fresh piece | all state |

## Game rules

- **Playfield:** 10 columns × 20 rows.
- **Tetrominoes:** classic 7 — I (cyan `#00f0f0`), O (yellow `#f0f000`), T (purple `#a000f0`), S (green `#00f000`), Z (red `#f00000`), J (blue `#0000f0`), L (orange `#f0a000`).
- **Spawn:** the piece's 4×4 matrix is placed with its top-left corner at `(x=3, y=0)`. This centers the piece horizontally in the 10-wide playfield. If any filled cell of the spawned piece overlaps a locked block, game over.
- **Gravity:** piece falls one row every 500 ms.
- **Line clearing:** any fully filled row is removed; rows above fall down; empty rows are prepended on top.
- **Game over:** halts gravity, shows overlay; pressing **R** calls `restart()`.

## Controls

| Key | Action |
|---|---|
| ← | Move piece left one cell (if not blocked) |
| → | Move piece right one cell (if not blocked) |
| ↓ | Soft drop: move down one cell (does NOT lock until natural gravity step) |
| ↑ | Rotate clockwise (if resulting position is not blocked) |
| R | Restart (only when `gameOver` is true) |

Key repeat is delegated to the browser's native keydown auto-repeat — no custom DAS/ARR handling.

## Visual style

- **Background:** `#111` (near-black).
- **Playfield border:** thin light gray line around the 10×20 grid.
- **Grid:** subtle dark gray internal grid lines (`#222`) for visual anchoring.
- **Blocks:** filled with tetromino color, plus a lighter top+left inner highlight (2px) for a subtle 3D bevel.
- **Cell size:** 30 px → canvas is 300×600 px, plus a small margin.
- **Game-over overlay:** semi-transparent black (`rgba(0,0,0,0.7)`) covering the playfield with centered white text: "GAME OVER" and "Press R to restart" beneath.

## Error handling

- Collisions during movement: revert silently (the operation just returns `false`).
- Rotation into a wall: revert silently.
- Spawn collision: sets `gameOver = true` — this IS the loss condition, not an error.
- No exceptional paths beyond these — the game state machine is closed.

## Testing strategy

Since this is a single-file browser game with no test harness, verification is manual:

1. **Startup test:** Open `index.html` → a random piece appears at top, falls automatically.
2. **Movement test:** Arrow keys move/rotate the piece; it cannot leave the playfield or overlap locked blocks.
3. **Line clear test:** Fill a bottom row completely → it disappears, blocks above drop by one.
4. **Multi-line clear test:** Fill 2–4 rows simultaneously → all clear at once.
5. **Game over test:** Stack blocks to the top → next spawn triggers overlay; R restarts.
6. **Rotation edge case:** Try rotating pieces against walls → rotation is refused (no jitter).

## File layout

```
bricks/
├── docs/
│   └── superpowers/
│       └── specs/
│           └── 2026-07-04-tetris-design.md   ← this file
└── index.html                                 ← the entire game
```

## Open questions

None — scope is fully defined by the "essentials only" decision.
