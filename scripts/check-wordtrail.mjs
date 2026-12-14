// Re-checks every shipped Wordtrail board (games/wordtrail/puzzles.js):
// the grid is fully covered, each word sits on a path of neighboring cells,
// no two paths cross or overlap, the trail runs edge to edge, and every word
// can be traced in exactly one place.   Run: npm run check:wordtrail
import { PUZZLES } from '../games/wordtrail/puzzles.js';
import { COLS, verify } from './wordtrail-verify.mjs';

let bad = 0;
PUZZLES.forEach((p, n) => {
  const problems = verify(p);
  if (problems.length) { bad++; console.log(`#${n + 1} ${p.trail}: ${problems.join('; ')}`); }
});
const trails = new Set(PUZZLES.map((p) => p.trail));
if (trails.size !== PUZZLES.length) { bad++; console.log('two boards share a trail word'); }
console.log(`${PUZZLES.length} boards checked, ${bad} with problems`);
if (process.argv.includes('--show')) {
  const p = PUZZLES[Number(process.argv[process.argv.indexOf('--show') + 1]) || 0];
  console.log(`\n${p.clue}  (trail ${p.trail})`);
  for (let r = 0; r < p.grid.length / COLS; r++) console.log('  ' + p.grid.slice(r * COLS, r * COLS + COLS).split('').join(' '));
  console.log('  ' + Object.keys(p.words).join(', '));
}
if (bad || PUZZLES.length < 60) process.exit(1);
