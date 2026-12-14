// Builds games/wordtrail/puzzles.js from scripts/wordtrail-themes.mjs, and
// games/wordtrail/dict.js (the bonus-word list) from /usr/share/dict/words.
// Every board is checked with wordtrail-verify.mjs; boards are deterministic,
// so re-running gives the same file.
//   node scripts/build-wordtrail.mjs          puzzles + dictionary
//   node scripts/build-wordtrail.mjs --puzzles  puzzles only
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { THEMES } from './wordtrail-themes.mjs';
import { COLS, ROWS, SIZE, adjacent, diagonalKeys, rc, verify } from './wordtrail-verify.mjs';

const OUT = new URL('../games/wordtrail/', import.meta.url);

function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const shuffle = (a, rand) => {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
const NEIGHBORS = Array.from({ length: SIZE }, (_, i) => Array.from({ length: SIZE }, (_, j) => j).filter((j) => adjacent(i, j)));

/** A word subset whose lengths add up to `total`. */
function pickWords(pool, total, rand) {
  for (let t = 0; t < 4000; t++) {
    const order = shuffle(pool, rand);
    const chosen = [];
    let sum = 0;
    for (const w of order) {
      if (sum + w.length <= total && chosen.length < 8) { chosen.push(w); sum += w.length; }
      if (sum === total) break;
    }
    if (sum === total && chosen.length >= 4) return chosen;
  }
  return null;
}

function canSplit(size, lengths) {
  // can `size` be made from a sub-multiset of `lengths`?
  let reach = 1n;
  for (const l of lengths) reach |= reach << BigInt(l);
  return ((reach >> BigInt(size)) & 1n) === 1n;
}

function build(theme, seed) {
  const [clue, trail, poolText] = theme;
  const rand = seeded(seed);
  const pool = [...new Set(poolText.split(' '))].filter((w) => w.length >= 4 && w.length <= 8 && w !== trail && !trail.includes(w));
  const words = pickWords(pool, SIZE - trail.length, rand);
  if (!words) return null; // no mix of pool words adds up to the free cells

  const free = new Array(SIZE).fill(true);
  const diag = new Set();
  const freeDegree = (i) => NEIGHBORS[i].reduce((n, j) => n + (free[j] ? 1 : 0), 0);
  let budget;

  // Random self-avoiding path of `len` cells from `start`; `last(j)` says
  // whether j may be the final cell. Prefers boxed-in neighbors (Warnsdorff),
  // with some randomness, so the leftover space stays in one piece.
  function walk(start, len, last, onDone) {
    const path = [start];
    free[start] = false;
    const step = () => {
      if (--budget < 0) return false;
      if (path.length === len) return onDone(path);
      const at = path[path.length - 1];
      const next = NEIGHBORS[at].filter((j) => free[j]).map((j) => [j, freeDegree(j) + rand() * 2.5]).sort((a, b) => a[1] - b[1]);
      for (const [j] of next) {
        const d = diagonalKeys(at, j);
        if (d && diag.has(d.cross)) continue;
        if (path.length === len - 1 && !last(j)) continue;
        path.push(j); free[j] = false; if (d) diag.add(d.own);
        if (step()) return true;
        path.pop(); free[j] = true; if (d) diag.delete(d.own);
      }
      return false;
    };
    const ok = step();
    if (!ok) free[start] = true;
    return ok;
  }

  function regionsOk(lens) {
    const seen = new Array(SIZE).fill(false);
    for (let i = 0; i < SIZE; i++) {
      if (!free[i] || seen[i]) continue;
      let n = 0;
      const stack = [i];
      seen[i] = true;
      while (stack.length) {
        const c = stack.pop();
        n++;
        for (const j of NEIGHBORS[c]) if (free[j] && !seen[j]) { seen[j] = true; stack.push(j); }
      }
      if (n < 4 || !canSplit(n, lens)) return false;
    }
    return true;
  }

  // Split all free cells into paths with exactly these lengths.
  const cut = [];
  function partition(lens) {
    if (!lens.length) return true;
    let cell = -1;
    let best = 99;
    for (let i = 0; i < SIZE; i++) if (free[i]) { const d = freeDegree(i); if (d < best) { best = d; cell = i; } }
    for (const len of shuffle([...new Set(lens)], rand)) {
      const rest = [...lens]; rest.splice(rest.indexOf(len), 1);
      const ok = walk(cell, len, () => true, (path) => {
        if (!regionsOk(rest)) return false;
        cut.push([...path]);
        if (partition(rest)) return true;
        cut.pop();
        return false;
      });
      if (ok) return true;
      if (budget < 0) return false;
    }
    return false;
  }

  for (let attempt = 0; attempt < 60; attempt++) {
    free.fill(true); diag.clear(); cut.length = 0;
    budget = 4000;
    const start = Math.floor(rand() * ROWS) * COLS;
    let trailPath = null;
    const placed = walk(start, trail.length, (j) => rc(j)[1] === COLS - 1, (path) => {
      if (!regionsOk(words.map((w) => w.length))) return false;
      trailPath = [...path];
      budget = 6000;
      return partition(words.map((w) => w.length));
    });
    if (!placed) continue;
    // Fit the words onto the cut paths (equal lengths can swap, either direction).
    for (let tries = 0; tries < 30; tries++) {
      const grid = Array(SIZE).fill('?');
      trailPath.forEach((i, k) => { grid[i] = trail[k]; });
      const left = shuffle(words, rand);
      const out = { [trail]: trailPath };
      for (const path of cut) {
        const w = left.splice(left.findIndex((x) => x.length === path.length), 1)[0];
        const cells = rand() < 0.5 ? [...path].reverse() : [...path];
        cells.forEach((i, k) => { grid[i] = w[k]; });
        out[w] = cells;
      }
      const p = { clue, trail, grid: grid.join(''), words: out };
      if (verify(p).length === 0) return p;
    }
  }
  return null;
}

const puzzles = [];
const dropped = [];
THEMES.forEach((theme, n) => {
  let made = null;
  for (let attempt = 0; attempt < 40 && !made; attempt++) {
    const p = build(theme, n * 1000 + attempt + 1);
    if (p && verify(p).length === 0) made = p;
  }
  if (process.env.VERBOSE) console.log(theme[1], made ? 'ok' : 'FAILED');
  if (made) puzzles.push(made); else dropped.push(theme[1]);
});

const body = puzzles.map((p) => `  ${JSON.stringify(p)},`).join('\n');
writeFileSync(new URL('puzzles.js', OUT), `// Wordtrail boards, generated by scripts/build-wordtrail.mjs from
// scripts/wordtrail-themes.mjs. Do not edit by hand: change the themes and
// re-run the builder. Grid is ${COLS} wide x ${ROWS} tall, read row by row;
// each word maps to the cells it covers, in order. The first word is the trail.
export const PUZZLES = [
${body}
];
`);
console.log(`wrote ${puzzles.length} boards${dropped.length ? `; dropped ${dropped.join(', ')}` : ''}`);

if (!process.argv.includes('--puzzles')) {
  const src = '/usr/share/dict/words';
  if (!existsSync(src)) { console.log(`no ${src}: dictionary not rebuilt`); process.exit(0); }
  const base = new Set(readFileSync(src, 'utf8').split('\n').map((w) => w.trim()).filter((w) => /^[a-z]{3,8}$/.test(w)));
  const all = new Set();
  for (const w of base) {
    if (w.length >= 4) all.add(w);
    if (w.length === 3 || w.length === 5 || w.length === 6) {
      // common plural / past-tense forms the dictionary leaves out
      // (4-letter roots are covered by Fiver's list; 8-letter forms skipped for size)
      if (/(s|x|z|sh|ch)$/.test(w)) all.add(w + 'es');
      else if (/[^aeiou]y$/.test(w)) all.add(w.slice(0, -1) + 'ies');
      else all.add(w + 's');
      if (w.endsWith('e')) all.add(w + 'd');
    }
  }
  const buckets = {};
  for (const w of all) if (w.length >= 4 && w.length <= 8 && w.length !== 5) (buckets[w.length] ||= []).push(w);
  const lines = Object.keys(buckets).sort().map((len) => `  ${len}: '${buckets[len].sort().join('')}',`);
  writeFileSync(new URL('dict.js', OUT), `// Bonus words for Wordtrail: 4- and 6-8-letter words from a public-domain
// dictionary (/usr/share/dict/words) plus simple plural / past-tense forms.
// Five-letter words come from Fiver's list. Each length is one sorted string of
// equal-width words, so lookups are a binary search with nothing to parse.
// Generated by scripts/build-wordtrail.mjs.
export const WORDS = {
${lines.join('\n')}
};
`);
  console.log('dictionary:', Object.entries(buckets).map(([l, w]) => `${l}:${w.length}`).join(' '));
}
