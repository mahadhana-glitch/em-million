// Reads the prompt bank and matches what players type to an accepted answer.
//
// Matching is forgiving but never guesses between two answers:
//   - case, accents, punctuation, spaces and little words ("a", "the", "my")
//     are ignored, so "Ice-Cream" = "ice cream" = "icecream";
//   - plurals match ("puppies" -> puppy, "boxes" -> box, "shell" -> shells);
//   - "<answer> tree" matches "<answer>" (for "Name a kind of tree");
//   - a small typo (1 letter; 2 in long words) is forgiven only when exactly
//     one answer is that close.
// Anything else is "not on the list" and is never scored, stored or shown.
import { RAW as FIRST } from './prompts.js';
import { MORE } from './more/index.js';

/** The whole bank: the first 161 prompts, then the rest (src/crowd/more/). */
export const RAW = [FIRST, ...MORE].join('\n\n');

const FILLER = new Set(['a', 'an', 'the', 'my', 'your', 'some', 'our']);

/** The comparison key: lowercase letters and digits only, filler words dropped. */
export function keyOf(text) {
  const words = String(text)
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(' ')
    .filter((w) => w && !FILLER.has(w));
  return words.join('');
}

/** Other spellings a typed key may stand for (plural <-> singular). */
export function formsOf(k) {
  const out = [k];
  if (k.length > 3) {
    if (k.endsWith('ies')) out.push(`${k.slice(0, -3)}y`);
    if (/(s|x|z|ch|sh|o)es$/.test(k)) out.push(k.slice(0, -2));
    if (k.endsWith('s') && !k.endsWith('ss')) out.push(k.slice(0, -1));
    if (k.endsWith('tree') && k.length > 6) out.push(k.slice(0, -4));
  }
  if (k.endsWith('y') && k.length > 2) out.push(`${k.slice(0, -1)}ies`);
  out.push(`${k}s`, `${k}es`);
  return [...new Set(out)];
}

/** Damerau-Levenshtein distance, stopping early above `max`. */
export function distance(a, b, max = 2) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    let best = Infinity;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      best = Math.min(best, d[i][j]);
    }
    if (best > max) return max + 1;
  }
  return d[a.length][b.length];
}

const typoAllowance = (len) => (len >= 9 ? 2 : len >= 5 ? 1 : 0);

/** Parses the bank text into prompts: { id, text, top[10], answers[], keys Map(key -> answer) }. */
export function parseBank(raw = RAW) {
  const prompts = [];
  for (const block of raw.split(/\n(?=#)/)) {
    const lines = block.trim().split('\n').map((l) => l.trim()).filter(Boolean);
    if (!lines.length || !lines[0].startsWith('#')) continue;
    const m = lines[0].match(/^#([a-z0-9-]+)\s+(.+)$/);
    if (!m) throw new Error(`bad prompt header: ${lines[0]}`);
    const field = (name) => {
      const l = lines.find((x) => x.startsWith(`${name}:`));
      return l ? l.slice(name.length + 1).split(',').map((s) => s.trim()).filter(Boolean) : [];
    };
    const answers = [];
    const variants = {};
    for (const item of field('ok')) {
      const [canon, ...alts] = item.split('=').map((s) => s.trim());
      answers.push(canon);
      variants[canon] = [canon, ...alts];
    }
    // the spelling lookup is built the first time a prompt is played, so a
    // big bank costs almost nothing to load
    let keys = null;
    prompts.push({
      id: m[1], text: m[2], top: field('top'), answers, variants,
      get keys() {
        if (!keys) {
          keys = new Map();
          for (const a of answers) for (const v of variants[a]) keys.set(keyOf(v), a);
        }
        return keys;
      },
    });
  }
  return prompts;
}

export const BANK = parseBank();
export const BY_ID = new Map(BANK.map((p) => [p.id, p]));

/**
 * What did the player mean? Returns the canonical answer, or null when it's
 * not on the list (or a typo could be two different answers).
 */
export function match(prompt, typed) {
  const k = keyOf(typed);
  if (!k) return null;
  if (prompt.keys.has(k)) return prompt.keys.get(k);
  const hits = new Set();
  for (const f of formsOf(k)) if (prompt.keys.has(f)) hits.add(prompt.keys.get(f));
  if (hits.size === 1) return [...hits][0];
  if (hits.size > 1) return null;
  const max = typoAllowance(k.length);
  if (!max) return null;
  for (const [key, ans] of prompt.keys) {
    if (key.length < 5) continue;
    if (distance(k, key, max) <= max) hits.add(ans);
  }
  return hits.size === 1 ? [...hits][0] : null;
}

export { display } from './text.js';
