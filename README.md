# Bricks — a minimalist browser Tetris

A zero-dependency, browser-based Russian Bricks (Tetris) game built with vanilla JavaScript and HTML5 Canvas. Pure game logic is separated from rendering so it can be unit-tested from Node.js as well as the browser.

## 🎮 Play

**Live demo:** open the deployed GitHub Pages URL, or clone and open `index.html` directly in any modern browser — no build step, no server, no dependencies.

## 🕹️ Controls

| Key | Action |
|-----|--------|
| ← → | Move left / right |
| ↑   | Rotate clockwise |
| ↓   | Soft drop |
| Space | Hard drop (locks the piece to the bottom instantly) |

## 📁 Project layout

```
bricks/
├── index.html            # Playable game (Canvas rendering + input + game loop)
├── tetris-core.js        # Pure game logic (SHAPES, collision, rotation, line clear, spawn)
├── tests.html            # In-browser test runner (opens tests.html in a browser)
├── tests.node.js         # Headless Node.js test runner (`node tests.node.js`)
└── docs/                 # Design specs & implementation notes
```

## 🧪 Running the tests

```bash
# Headless — no browser needed:
node tests.node.js

# In the browser:
# open tests.html
```

23 unit tests cover the pure logic module: tetromino definitions, collision detection at borders and against locked cells, matrix rotation, line clearing with row shift, and piece spawning.

## 🏛️ Architecture notes

- **Logic / rendering split** — `tetris-core.js` exports only pure functions and data. `index.html` imports it and handles Canvas drawing, keyboard input, and the `requestAnimationFrame` loop. This split is what makes the same code testable in Node.
- **Rendering** — 2D Canvas with layered semi-transparent fills for a subtle 3D bevel per cell. Board is 20×10 with 30px cells at 60 FPS; gravity ticks every 500 ms.
- **Collision model** — pieces are allowed to spawn partially above the top of the board (negative row indices) so tall shapes like `I` don't get stuck on spawn.
- **Non-goals** — intentionally omits scoring, next-piece preview, hold, ghost piece, wall kicks, sound, and persistence to keep the codebase minimal and readable.

## 📄 License

MIT — do whatever you like.
