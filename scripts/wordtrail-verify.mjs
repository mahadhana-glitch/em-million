// Rules every Wordtrail board must pass. Used by the builder (to reject bad
// boards) and by `npm run check:wordtrail` (to re-check the shipped file).
export const COLS = 6;
export const ROWS = 8;
export const SIZE = COLS * ROWS;

export const rc = (i) => [Math.floor(i / COLS), i % COLS];
export function adjacent(a, b) {
  const [ar, ac] = rc(a);
  const [br, bc] = rc(b);
  return a !== b && Math.abs(ar - br) <= 1 && Math.abs(ac - bc) <= 1;
}

/** Key for a diagonal step, used to stop two paths crossing in an X. */
export function diagonalKeys(a, b) {
  const [ar, ac] = rc(a);
  const [br, bc] = rc(b);
  if (Math.abs(ar - br) !== 1 || Math.abs(ac - bc) !== 1) return null;
  const r = Math.min(ar, br);
  const c = Math.min(ac, bc);
  // `own` names this diagonal; `cross` names the other diagonal of the same 2x2 square
  const down = (ar < br) === (ac < bc); // "\" direction
  return { own: `${r},${c},${down ? '\\' : '/'}`, cross: `${r},${c},${down ? '/' : '\\'}` };
}

/** Every way `word` can be traced through `grid` (adjacent cells, no reuse). */
export function tracings(grid, word, limit = 10) {
  const found = [];
  const path = [];
  const used = new Set();
  function go(i, k) {
    if (found.length >= limit) return;
    if (grid[i] !== word[k]) return;
    path.push(i); used.add(i);
    if (k === word.length - 1) found.push([...path]);
    else for (let j = 0; j < SIZE; j++) if (!used.has(j) && adjacent(i, j)) go(j, k + 1);
    path.pop(); used.delete(i);
  }
  for (let i = 0; i < SIZE; i++) go(i, 0);
  return found;
}

/** Returns a list of problems (empty when the board is good). */
export function verify(p) {
  const out = [];
  const { grid, trail, words } = p;
  if (typeof grid !== 'string' || !new RegExp(`^[A-Z]{${SIZE}}$`).test(grid)) return [`grid must be ${SIZE} capital letters`];
  if (!words[trail]) out.push(`trail word ${trail} has no path`);
  const names = Object.keys(words);
  if (names.length < 4 || names.length > 10) out.push(`has ${names.length} words (4-10 allowed)`);
  const cover = new Array(SIZE).fill(0);
  const diag = new Set();
  for (const w of names) {
    const path = words[w];
    if (w === trail ? w.length < 6 : w.length < 4) out.push(`${w} is too short`);
    if (path.length !== w.length) { out.push(`${w}: path length ${path.length} does not match`); continue; }
    path.forEach((i, k) => {
      cover[i]++;
      if (grid[i] !== w[k]) out.push(`${w}: letter ${k + 1} is ${grid[i]} on the board`);
      if (k && !adjacent(path[k - 1], i)) out.push(`${w}: cells ${path[k - 1]} and ${i} are not neighbors`);
      const d = k ? diagonalKeys(path[k - 1], i) : null;
      if (d) {
        if (diag.has(d.cross)) out.push(`${w}: crosses another path at ${d.own}`);
        diag.add(d.own);
      }
    });
  }
  cover.forEach((n, i) => { if (n !== 1) out.push(`cell ${i} is used ${n} times`); });
  const tp = words[trail] || [];
  const cols = tp.map((i) => rc(i)[1]);
  const rows = tp.map((i) => rc(i)[0]);
  const spans = (cols.includes(0) && cols.includes(COLS - 1)) || (rows.includes(0) && rows.includes(ROWS - 1));
  if (!spans) out.push(`trail ${trail} does not reach two opposite edges`);
  for (const w of names) {
    const n = tracings(grid, w, 3).length;
    if (n !== 1) out.push(`${w} can be traced ${n} ways`);
  }
  return out;
}
