// Verifies every puzzle in games/sudoku/puzzles.js:
//   - 81 cells, digits or '.', no clue that clashes with another
//   - EXACTLY one solution (counted by the plain solver below, written
//     separately from the game's solver so a bug in one can't hide in both)
//   - its difficulty matches its list, and no puzzle appears twice
//   npm run check:sudoku
import { PUZZLES } from '../games/sudoku/puzzles.js';
import { grade, parse } from '../games/sudoku/solver.js';

function solutions(grid, limit = 2) {
  const g = grid.slice();
  let n = 0;
  const ok = (i, d) => {
    const r = Math.floor(i / 9), c = i % 9, br = r - (r % 3), bc = c - (c % 3);
    for (let k = 0; k < 9; k++) {
      if (g[r * 9 + k] === d || g[k * 9 + c] === d) return false;
      if (g[(br + Math.floor(k / 3)) * 9 + bc + (k % 3)] === d) return false;
    }
    return true;
  };
  (function rec(i) {
    if (n >= limit) return;
    while (i < 81 && g[i]) i++;
    if (i === 81) { n++; return; }
    for (let d = 1; d <= 9; d++) if (ok(i, d)) { g[i] = d; rec(i + 1); g[i] = 0; if (n >= limit) return; }
  })(0);
  return n;
}

function clash(g) {
  for (let i = 0; i < 81; i++) {
    if (!g[i]) continue;
    const v = g[i]; g[i] = 0;
    const r = Math.floor(i / 9), c = i % 9, br = r - (r % 3), bc = c - (c % 3);
    let bad = false;
    for (let k = 0; k < 9; k++) {
      if (g[r * 9 + k] === v || g[k * 9 + c] === v || g[(br + Math.floor(k / 3)) * 9 + bc + (k % 3)] === v) bad = true;
    }
    g[i] = v;
    if (bad) return true;
  }
  return false;
}

const WANT = { easy: 1, medium: 1, hard: 2 };
const seen = new Set();
let bad = 0;
let total = 0;
for (const [level, list] of Object.entries(PUZZLES)) {
  const clues = [];
  list.forEach((s, n) => {
    total++;
    const where = `${level} #${n}`;
    if (!/^[1-9.]{81}$/.test(s)) { console.log(`FAIL ${where}: bad format`); bad++; return; }
    if (seen.has(s)) { console.log(`FAIL ${where}: duplicate`); bad++; }
    seen.add(s);
    const g = parse(s);
    if (clash(g)) { console.log(`FAIL ${where}: clues clash`); bad++; return; }
    const count = solutions(g);
    if (count !== 1) { console.log(`FAIL ${where}: ${count === 0 ? 'no solution' : 'more than one solution'}`); bad++; }
    const gr = grade(g);
    if (gr !== WANT[level]) { console.log(`FAIL ${where}: graded ${gr}, expected ${WANT[level]}`); bad++; }
    clues.push(g.filter(Boolean).length);
  });
  console.log(`${level}: ${list.length} puzzles, ${Math.min(...clues)}-${Math.max(...clues)} clues`);
}
console.log(bad ? `\n${bad} problem(s) in ${total} puzzles` : `\nAll ${total} puzzles have exactly one solution and the right difficulty.`);
process.exit(bad ? 1 : 0);
