// Sudoku helpers shared by the game and the build / check scripts.
// A grid is 81 numbers (0 = empty), row by row.
export const ROW = (i) => Math.floor(i / 9);
export const COL = (i) => i % 9;
export const BOX = (i) => Math.floor(ROW(i) / 3) * 3 + Math.floor(COL(i) / 3);

// the 20 cells that share a row, column or box with each cell
export const PEERS = Array.from({ length: 81 }, (_, i) => {
  const out = [];
  for (let j = 0; j < 81; j++) if (j !== i && (ROW(j) === ROW(i) || COL(j) === COL(i) || BOX(j) === BOX(i))) out.push(j);
  return out;
});
// the 27 units: 9 rows, 9 columns, 9 boxes
export const UNITS = [
  ...Array.from({ length: 9 }, (_, r) => Array.from({ length: 9 }, (_, c) => r * 9 + c)),
  ...Array.from({ length: 9 }, (_, c) => Array.from({ length: 9 }, (_, r) => r * 9 + c)),
  ...Array.from({ length: 9 }, (_, b) => Array.from({ length: 9 }, (_, k) => (Math.floor(b / 3) * 3 + Math.floor(k / 3)) * 9 + (b % 3) * 3 + (k % 3))),
];

export const parse = (s) => [...s].map((ch) => (ch >= '1' && ch <= '9' ? Number(ch) : 0));
export const stringify = (g) => g.map((v) => v || '.').join('');

const ALL = 0x3fe; // bits 1..9
const bitCount = (m) => { let n = 0; while (m) { m &= m - 1; n++; } return n; };
const digits = (m) => { const out = []; for (let d = 1; d <= 9; d++) if (m & (1 << d)) out.push(d); return out; };

/** Counts solutions, stopping at `limit`. Also returns the first solution. */
export function countSolutions(grid, limit = 2) {
  const g = grid.slice();
  const rows = Array(9).fill(0), cols = Array(9).fill(0), boxes = Array(9).fill(0);
  for (let i = 0; i < 81; i++) {
    const v = g[i];
    if (!v) continue;
    const bit = 1 << v;
    if ((rows[ROW(i)] | cols[COL(i)] | boxes[BOX(i)]) & bit) return { count: 0, solution: null };
    rows[ROW(i)] |= bit; cols[COL(i)] |= bit; boxes[BOX(i)] |= bit;
  }
  let count = 0;
  let solution = null;
  (function rec() {
    // most constrained empty cell
    let best = -1, bestMask = 0, bestN = 10;
    for (let i = 0; i < 81; i++) {
      if (g[i]) continue;
      const m = ALL & ~(rows[ROW(i)] | cols[COL(i)] | boxes[BOX(i)]);
      const n = bitCount(m);
      if (n < bestN) { best = i; bestMask = m; bestN = n; if (n <= 1) break; }
    }
    if (best < 0) { count++; if (!solution) solution = g.slice(); return; }
    for (const d of digits(bestMask)) {
      const bit = 1 << d;
      g[best] = d; rows[ROW(best)] |= bit; cols[COL(best)] |= bit; boxes[BOX(best)] |= bit;
      rec();
      g[best] = 0; rows[ROW(best)] &= ~bit; cols[COL(best)] &= ~bit; boxes[BOX(best)] &= ~bit;
      if (count >= limit) return;
    }
  })();
  return { count, solution };
}

/** A random full grid. */
export function randomSolution(rand = Math.random) {
  const g = Array(81).fill(0);
  (function fill(i) {
    if (i === 81) return true;
    const used = new Set(PEERS[i].map((j) => g[j]));
    const opts = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => !used.has(d));
    for (let k = opts.length - 1; k > 0; k--) { const j = Math.floor(rand() * (k + 1)); [opts[k], opts[j]] = [opts[j], opts[k]]; }
    for (const d of opts) { g[i] = d; if (fill(i + 1)) return true; }
    g[i] = 0;
    return false;
  })(0);
  return g;
}

/**
 * Solves by human techniques only and reports the hardest one needed:
 *   1 = singles (naked and hidden), 2 = + locked candidates and naked / hidden
 *   pairs and triples, 0 = needs something harder (not solved).
 */
export function grade(grid) {
  const g = grid.slice();
  const cand = g.map((v, i) => (v ? 0 : ALL));
  for (let i = 0; i < 81; i++) if (g[i]) for (const j of PEERS[i]) cand[j] &= ~(1 << g[i]);
  let level = 1;
  const place = (i, d) => {
    g[i] = d; cand[i] = 0;
    for (const j of PEERS[i]) cand[j] &= ~(1 << d);
  };
  const singles = () => {
    for (let i = 0; i < 81; i++) if (!g[i] && bitCount(cand[i]) === 1) { place(i, digits(cand[i])[0]); return true; }
    for (const u of UNITS) {
      for (let d = 1; d <= 9; d++) {
        const bit = 1 << d;
        if (u.some((i) => g[i] === d)) continue;
        const spots = u.filter((i) => !g[i] && cand[i] & bit);
        if (spots.length === 1) { place(spots[0], d); return true; }
      }
    }
    return false;
  };
  const eliminate = () => {
    let changed = false;
    // locked candidates: a digit confined to one box-line overlap
    for (const u of UNITS) {
      for (let d = 1; d <= 9; d++) {
        const bit = 1 << d;
        const spots = u.filter((i) => !g[i] && cand[i] & bit);
        if (spots.length < 2) continue;
        for (const other of UNITS) {
          if (other === u || !spots.every((i) => other.includes(i))) continue;
          for (const j of other) if (!spots.includes(j) && !g[j] && cand[j] & bit) { cand[j] &= ~bit; changed = true; }
        }
      }
    }
    // naked and hidden subsets of size 2 and 3
    for (const u of UNITS) {
      const empty = u.filter((i) => !g[i]);
      for (const size of [2, 3]) {
        combos(empty, size, (set) => {
          const m = set.reduce((a, i) => a | cand[i], 0);
          if (bitCount(m) === size) {
            for (const j of empty) if (!set.includes(j) && cand[j] & m) { cand[j] &= ~m; changed = true; }
          }
        });
        const ds = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => empty.some((i) => cand[i] & (1 << d)));
        combos(ds, size, (dset) => {
          const m = dset.reduce((a, d) => a | (1 << d), 0);
          const cells = empty.filter((i) => cand[i] & m);
          if (cells.length === size && dset.every((d) => cells.some((i) => cand[i] & (1 << d)))) {
            for (const i of cells) if (cand[i] & ~m) { cand[i] &= m; changed = true; }
          }
        });
      }
    }
    return changed;
  };
  for (;;) {
    if (g.every(Boolean)) return level;
    if (singles()) continue;
    if (eliminate()) { level = 2; continue; }
    return 0;
  }
}

function combos(list, k, fn, start = 0, acc = []) {
  if (acc.length === k) { fn(acc); return; }
  for (let i = start; i < list.length; i++) { acc.push(list[i]); combos(list, k, fn, i + 1, acc); acc.pop(); }
}
