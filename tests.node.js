// tests.node.js — headless test runner for tetris-core.js.
// Runs the same assertions as tests.html, but in Node so CI/manual verification
// can prove behavior without opening a browser.
// Usage: node tests.node.js

const { SHAPES, BOARD_COLS, BOARD_ROWS, collides, rotateMatrix, clearLines, spawn }
  = require('./tetris-core.js');

let passed = 0, failed = 0;
const failures = [];

function assert(cond, msg) {
  if (!cond) throw new Error(msg || 'assertion failed');
}
function test(name, fn) {
  try {
    fn();
    passed++;
    console.log('\x1b[32m✓\x1b[0m ' + name);
  } catch (e) {
    failed++;
    failures.push({ name, message: e.message });
    console.log('\x1b[31m✗\x1b[0m ' + name + ' — ' + e.message);
  }
}
function emptyBoard() {
  return Array.from({length: 20}, () => Array(10).fill(null));
}

// ---- SHAPES ----
test('SHAPES has all 7 tetrominoes', () => {
  ['I','O','T','S','Z','J','L'].forEach(k => assert(SHAPES[k], `missing ${k}`));
});
test('SHAPES colors match spec', () => {
  assert(SHAPES.I.color === '#00f0f0');
  assert(SHAPES.O.color === '#f0f000');
  assert(SHAPES.T.color === '#a000f0');
  assert(SHAPES.S.color === '#00f000');
  assert(SHAPES.Z.color === '#f00000');
  assert(SHAPES.J.color === '#0000f0');
  assert(SHAPES.L.color === '#f0a000');
});
test('Each shape matrix is 4x4', () => {
  Object.values(SHAPES).forEach(s => {
    assert(s.matrix.length === 4);
    s.matrix.forEach(row => assert(row.length === 4));
  });
});
test('O piece has 4 filled cells', () => {
  assert(SHAPES.O.matrix.flat().filter(x => x === 1).length === 4);
});
test('I piece has 4 filled cells', () => {
  assert(SHAPES.I.matrix.flat().filter(x => x === 1).length === 4);
});

// ---- collides ----
test('collides: empty board, valid position → false', () => {
  assert(collides(SHAPES.T.matrix, 3, 5, emptyBoard()) === false);
});
test('collides: off left edge → true', () => {
  assert(collides(SHAPES.T.matrix, -2, 5, emptyBoard()) === true);
});
test('collides: off right edge → true', () => {
  assert(collides(SHAPES.T.matrix, 8, 5, emptyBoard()) === true);
});
test('collides: off bottom → true', () => {
  assert(collides(SHAPES.T.matrix, 3, 19, emptyBoard()) === true);
});
test('collides: overlap filled cell → true', () => {
  const b = emptyBoard();
  b[10][4] = '#f00000';
  assert(collides(SHAPES.T.matrix, 3, 9, b) === true);
});
test('collides: partially above top row allowed → false', () => {
  assert(collides(SHAPES.T.matrix, 3, 0, emptyBoard()) === false);
});

// ---- rotateMatrix ----
test('rotateMatrix: 3x3 CW correct', () => {
  const got = rotateMatrix([[1,0,0],[1,0,0],[1,1,0]]);
  const exp = [[1,1,1],[1,0,0],[0,0,0]];
  assert(JSON.stringify(got) === JSON.stringify(exp),
    `got ${JSON.stringify(got)}`);
});
test('rotateMatrix: does not mutate input', () => {
  const m = [[1,0],[0,0]];
  const snap = JSON.stringify(m);
  rotateMatrix(m);
  assert(JSON.stringify(m) === snap);
});
test('rotateMatrix: O rotates to itself', () => {
  assert(JSON.stringify(rotateMatrix(SHAPES.O.matrix))
      === JSON.stringify(SHAPES.O.matrix));
});
test('rotateMatrix: 4x rotate is identity', () => {
  let m = SHAPES.T.matrix;
  for (let i = 0; i < 4; i++) m = rotateMatrix(m);
  assert(JSON.stringify(m) === JSON.stringify(SHAPES.T.matrix));
});

// ---- clearLines ----
test('clearLines: no full row → 0', () => {
  const b = emptyBoard();
  b[19][0] = '#f00000';
  assert(clearLines(b) === 0);
  assert(b[19][0] === '#f00000');
});
test('clearLines: 1 full row → 1, above falls', () => {
  const b = emptyBoard();
  for (let c = 0; c < 10; c++) b[19][c] = '#f00000';
  b[18][0] = '#00f000';
  const n = clearLines(b);
  assert(n === 1, `got ${n}`);
  assert(b[0].every(x => x === null));
  assert(b[19][0] === '#00f000');
});
test('clearLines: 2 full rows → 2', () => {
  const b = emptyBoard();
  for (let c = 0; c < 10; c++) { b[18][c] = '#f00000'; b[19][c] = '#0000f0'; }
  assert(clearLines(b) === 2);
  assert(b[19].every(x => x === null));
});
test('clearLines: 4 full rows (tetris) → 4', () => {
  const b = emptyBoard();
  for (let r = 16; r < 20; r++) for (let c = 0; c < 10; c++) b[r][c] = '#00f0f0';
  assert(clearLines(b) === 4);
});

// ---- spawn ----
test('spawn: returns valid piece at (3, 0)', () => {
  const p = spawn(emptyBoard(), () => 0);
  assert(['I','O','T','S','Z','J','L'].includes(p.shape));
  assert(p.x === 3);
  assert(p.y === 0);
});
test('spawn: rng=0 picks I', () => {
  const p = spawn(emptyBoard(), () => 0);
  assert(p.shape === 'I');
  assert(p.color === '#00f0f0');
});
test('spawn: matrix is deep-copied', () => {
  const p = spawn(emptyBoard(), () => 0);
  p.matrix[0][0] = 999;
  assert(SHAPES.I.matrix[0][0] === 0);
});
test('spawn: null when blocked (game over)', () => {
  const b = emptyBoard();
  for (let r = 0; r < 4; r++) for (let c = 0; c < 10; c++) b[r][c] = '#111';
  assert(spawn(b, () => 0) === null);
});

console.log('\n' + (failed === 0 ? '\x1b[32mALL PASS' : '\x1b[31m' + failed + ' FAILED')
  + '\x1b[0m (' + passed + '/' + (passed+failed) + ')');
process.exit(failed === 0 ? 0 : 1);
