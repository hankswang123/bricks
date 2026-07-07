// tetris-core.js — pure game logic, no DOM/canvas access.
// Testable in Node (via jsdom-free shim) and in the browser.

const BOARD_COLS = 10;
const BOARD_ROWS = 20;

const SHAPES = {
  I: { color: '#00f0f0', matrix: [
    [0,0,0,0],
    [1,1,1,1],
    [0,0,0,0],
    [0,0,0,0],
  ]},
  O: { color: '#f0f000', matrix: [
    [0,0,0,0],
    [0,1,1,0],
    [0,1,1,0],
    [0,0,0,0],
  ]},
  T: { color: '#a000f0', matrix: [
    [0,0,0,0],
    [0,1,0,0],
    [1,1,1,0],
    [0,0,0,0],
  ]},
  S: { color: '#00f000', matrix: [
    [0,0,0,0],
    [0,1,1,0],
    [1,1,0,0],
    [0,0,0,0],
  ]},
  Z: { color: '#f00000', matrix: [
    [0,0,0,0],
    [1,1,0,0],
    [0,1,1,0],
    [0,0,0,0],
  ]},
  J: { color: '#0000f0', matrix: [
    [0,0,0,0],
    [1,0,0,0],
    [1,1,1,0],
    [0,0,0,0],
  ]},
  L: { color: '#f0a000', matrix: [
    [0,0,0,0],
    [0,0,1,0],
    [1,1,1,0],
    [0,0,0,0],
  ]},
};

const SHAPE_KEYS = ['I','O','T','S','Z','J','L'];

/**
 * True if the piece matrix at (x, y) would overlap a filled board cell or
 * go out of bounds (left/right/bottom). Cells above the top (negative row)
 * are allowed — this is what lets a piece spawn even though its top matrix
 * rows may be empty above row 0.
 */
function collides(matrix, x, y, board) {
  for (let r = 0; r < matrix.length; r++) {
    for (let c = 0; c < matrix[r].length; c++) {
      if (!matrix[r][c]) continue;
      const boardR = y + r;
      const boardC = x + c;
      if (boardC < 0 || boardC >= BOARD_COLS) return true;
      if (boardR >= BOARD_ROWS) return true;
      if (boardR < 0) continue;
      if (board[boardR][boardC] !== null) return true;
    }
  }
  return false;
}

/** Returns a new NxN matrix rotated 90° clockwise. Does not mutate input. */
function rotateMatrix(matrix) {
  const n = matrix.length;
  const out = Array.from({length: n}, () => Array(n).fill(0));
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      out[c][n - 1 - r] = matrix[r][c];
    }
  }
  return out;
}

/**
 * Mutates `board` in place: removes every fully-filled row and prepends an
 * empty row on top for each one removed, so the board stays 20×10.
 * Returns the number of lines cleared.
 */
function clearLines(board) {
  let cleared = 0;
  for (let r = BOARD_ROWS - 1; r >= 0; r--) {
    if (board[r].every(cell => cell !== null)) {
      board.splice(r, 1);
      board.unshift(Array(BOARD_COLS).fill(null));
      cleared++;
      r++; // re-check same index because rows shifted down
    }
  }
  return cleared;
}

/**
 * Picks a random tetromino and returns
 *   { shape, matrix, color, x, y }
 * with x=3, y=0. Matrix is a fresh copy (not shared with SHAPES).
 * Returns null if the spawn position collides (game over).
 * `rng` is an optional () => number in [0,1); defaults to Math.random.
 */
function spawn(board, rng) {
  rng = rng || Math.random;
  const key = SHAPE_KEYS[Math.floor(rng() * SHAPE_KEYS.length)];
  const src = SHAPES[key];
  const matrix = src.matrix.map(row => row.slice());
  const piece = { shape: key, matrix, color: src.color, x: 3, y: 0 };
  if (collides(matrix, piece.x, piece.y, board)) return null;
  return piece;
}

// Browser export
if (typeof window !== 'undefined') {
  window.SHAPES = SHAPES;
  window.BOARD_COLS = BOARD_COLS;
  window.BOARD_ROWS = BOARD_ROWS;
  window.collides = collides;
  window.rotateMatrix = rotateMatrix;
  window.clearLines = clearLines;
  window.spawn = spawn;
}

// Node export (for headless test verification)
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { SHAPES, BOARD_COLS, BOARD_ROWS, collides, rotateMatrix, clearLines, spawn };
}
