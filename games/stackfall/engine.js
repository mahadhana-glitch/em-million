// Stackfall rules: a 10 x 20 well (plus 2 hidden rows on top), seven
// four-block pieces from a shuffled bag, standard rotation with wall kicks,
// hold, lock delay and line clears. No DOM here; index.js draws and reads input.
export const COLS = 10;
export const ROWS = 22; // rows 0-1 are hidden above the well
export const HIDDEN = 2;

const SHAPES = {
  I: ['....', 'XXXX', '....', '....'],
  O: ['XX', 'XX'],
  T: ['.X.', 'XXX', '...'],
  S: ['.XX', 'XX.', '...'],
  Z: ['XX.', '.XX', '...'],
  J: ['X..', 'XXX', '...'],
  L: ['..X', 'XXX', '...'],
};
export const TYPES = Object.keys(SHAPES);

function rotateCW(m) {
  const n = m.length;
  return m.map((row, r) => row.map((_, c) => m[n - 1 - c][r]));
}
// every type's four rotation states as lists of [x, y] cells
export const CELLS = {};
for (const t of TYPES) {
  let m = SHAPES[t].map((r) => [...r].map((ch) => ch === 'X'));
  CELLS[t] = [];
  for (let s = 0; s < 4; s++) {
    const cells = [];
    m.forEach((row, y) => row.forEach((on, x) => { if (on) cells.push([x, y]); }));
    CELLS[t].push(cells);
    m = rotateCW(m);
  }
}

// Wall kicks (x right, y UP, as usually written). Key: from-state + to-state.
const KICKS = {
  '01': [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]],
  '10': [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]],
  '12': [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]],
  '21': [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]],
  '23': [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]],
  '32': [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]],
  '30': [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]],
  '03': [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]],
};
const KICKS_I = {
  '01': [[0, 0], [-2, 0], [1, 0], [-2, -1], [1, 2]],
  '10': [[0, 0], [2, 0], [-1, 0], [2, 1], [-1, -2]],
  '12': [[0, 0], [-1, 0], [2, 0], [-1, 2], [2, -1]],
  '21': [[0, 0], [1, 0], [-2, 0], [1, -2], [-2, 1]],
  '23': [[0, 0], [2, 0], [-1, 0], [2, 1], [-1, -2]],
  '32': [[0, 0], [-2, 0], [1, 0], [-2, -1], [1, 2]],
  '30': [[0, 0], [1, 0], [-2, 0], [1, -2], [-2, 1]],
  '03': [[0, 0], [-1, 0], [2, 0], [-1, 2], [2, -1]],
};

export const LINE_POINTS = [0, 100, 300, 500, 800];

/** Seconds per row at a level (the usual speed-up curve), floor 1/60 s. */
export function gravity(level) {
  return Math.max(1 / 60, (0.8 - (level - 1) * 0.007) ** (level - 1));
}

export function makeBag(rand = Math.random) {
  const bag = [...TYPES];
  for (let i = bag.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [bag[i], bag[j]] = [bag[j], bag[i]];
  }
  return bag;
}

export function emptyWell() {
  return Array.from({ length: ROWS }, () => Array(COLS).fill(null));
}

export function cellsOf(p) {
  return CELLS[p.type][p.rot].map(([x, y]) => [p.x + x, p.y + y]);
}

export function fits(well, p) {
  return cellsOf(p).every(([x, y]) => x >= 0 && x < COLS && y < ROWS && (y < 0 || !well[y][x]));
}

export function spawnPiece(type) {
  return { type, rot: 0, x: type === 'O' ? 4 : 3, y: type === 'I' ? -1 : 0 };
}

/** Rotated copy that fits (trying each kick), or null. dir: 1 = CW, -1 = CCW. */
export function rotated(well, p, dir) {
  if (p.type === 'O') return null;
  const to = (p.rot + (dir > 0 ? 1 : 3)) % 4;
  const table = p.type === 'I' ? KICKS_I : KICKS;
  for (const [kx, ky] of table[`${p.rot}${to}`]) {
    const q = { ...p, rot: to, x: p.x + kx, y: p.y - ky };
    if (fits(well, q)) return q;
  }
  return null;
}

export function dropDistance(well, p) {
  let d = 0;
  while (fits(well, { ...p, y: p.y + d + 1 })) d++;
  return d;
}

/** Writes the piece into the well. Returns the indexes of full rows. */
export function lock(well, p) {
  for (const [x, y] of cellsOf(p)) if (y >= 0) well[y][x] = p.type;
  const full = [];
  for (let y = 0; y < ROWS; y++) if (well[y].every(Boolean)) full.push(y);
  return full;
}

export function clearRows(well, rows) {
  for (const y of [...rows].sort((a, b) => a - b)) {
    well.splice(y, 1);
    well.unshift(Array(COLS).fill(null));
  }
}

/** True if a locked piece sits entirely in the hidden rows (that ends the game). */
export const lockedOut = (p) => cellsOf(p).every(([, y]) => y < HIDDEN);
