// Checks every Grouped puzzle: shape, spelling, duplicates, and two automatic
// ambiguity tests:
//  * compound groups (___BALL, FIRE___): no word from another group may also
//    form a dictionary word with the same stem;
//  * hidden-word groups (HIDDEN ANIMALS...): no word from another group may
//    hide one too.
// Run: npm run check:grouped   (uses /usr/share/dict/words when present)
import { existsSync, readFileSync } from 'node:fs';
import { PUZZLES } from '../games/grouped/puzzles.js';

const dict = existsSync('/usr/share/dict/words')
  ? new Set(readFileSync('/usr/share/dict/words', 'utf8').split('\n').map((w) => w.trim().toLowerCase()))
  : null;
// Compounds the dictionary misses but people use.
const EXTRA = new Set('snowball meatball fishstick hotdog cornbread shortbread flatbread popcorn earbud bestbud superstar superhero cupcake pancake teacup eggcup hiccup lifeguard shinguard mouthguard coastguard'.split(' '));
// Flags a person has looked at: either a deliberate red herring whose real
// group has no other candidate (so the solution stays unique), or an obscure
// dictionary entry nobody would play.
const REVIEWED = {
  2: { STONE: 'herring: HIDDEN NUMBERS needs it' },
  5: { TIN: 'METALS has no other fourth word' },
  6: { FISH: 'herring: THINGS WITH SCALES needs it' },
  15: { SCHOOL: 'ART must fill ___WORK, so SCHOOL stays in ANIMAL GROUPS' },
  24: { TEA: 'obscure (teaman)', OVEN: 'obscure', NET: 'obscure' },
  27: { HOOD: 'obscure (hoodcap)' },
  31: { RED: 'obscure (redberry)', YELLOW: 'obscure' },
  62: { CHUM: 'obscure (chumship)' },
  82: { CLOCK: 'herring: POKER must leave CARD GAMES, so CLOCK stays a timekeeper' },
  99: { BAND: 'obscure (crossband)' },
};
const HIDDEN = {
  NUMBERS: 'one two three four five six seven eight nine ten',
  ANIMALS: 'cat dog rat bat pig cow owl ant bee eel ape hen fox yak emu bear crow deer goat hare lion mole mule seal swan wolf toad',
  COLORS: 'red tan teal plum pink gold blue gray grey jade rose lime navy',
  METALS: 'tin lead iron gold zinc',
  FRUITS: 'fig date pear lime plum kiwi',
  'BODY PARTS': 'arm leg hip shin ear eye lip toe chin knee hand foot neck',
  VEHICLES: 'car bus van cab sub ute',
};

const problems = [];
const seen = new Map();
PUZZLES.forEach((p, n) => {
  const tag = `#${n + 1}`;
  if (!Array.isArray(p) || p.length !== 4) { problems.push(`${tag}: needs 4 groups`); return; }
  const groups = p.map((s) => { const [label, words = ''] = s.split('|'); return { label, words: words.split(' ') }; });
  const all = groups.flatMap((g) => g.words);
  groups.forEach((g, gi) => {
    if (!g.label || g.words.length !== 4) problems.push(`${tag}: group ${gi + 1} needs a label and 4 words`);
    g.words.forEach((w) => { if (!/^[A-Z]{2,10}$/.test(w)) problems.push(`${tag}: bad word "${w}" (A-Z, 2-10 letters)`); });
    for (const w of g.words) if (new RegExp(`\\b${w}\\b`).test(g.label)) problems.push(`${tag}: label "${g.label}" gives away ${w}`);
  });
  const dup = all.filter((w, i) => all.indexOf(w) !== i);
  if (dup.length) problems.push(`${tag}: repeated word ${dup.join(', ')}`);
  const key = [...all].sort().join();
  if (seen.has(key)) problems.push(`${tag}: same words as #${seen.get(key)}`);
  seen.set(key, n + 1);

  groups.forEach((g, gi) => {
    const others = groups.filter((_, j) => j !== gi).flatMap((x) => x.words);
    const m = g.label.match(/^___([A-Z]+)$/) || g.label.match(/^([A-Z]+)___$/);
    if (m && dict) {
      const stem = m[1].toLowerCase();
      const before = g.label.startsWith('___');
      for (const w of others) {
        const c = before ? w.toLowerCase() + stem : stem + w.toLowerCase();
        if ((dict.has(c) || EXTRA.has(c)) && !REVIEWED[n + 1]?.[w]) problems.push(`${tag}: ${w} also makes "${c}" (${g.label})`);
      }
    }
    const h = g.label.match(/^HIDDEN (.+)$/);
    if (h && HIDDEN[h[1]]) {
      const list = HIDDEN[h[1]].split(' ');
      for (const w of others) {
        const hit = list.find((x) => w.toLowerCase().includes(x));
        if (hit) problems.push(`${tag}: ${w} also hides "${hit}" (${g.label})`);
      }
      for (const w of g.words) if (!list.some((x) => w.toLowerCase().includes(x))) problems.push(`${tag}: ${w} hides nothing from the ${h[1]} list`);
    }
  });
});

console.log(`${PUZZLES.length} puzzles checked`);
if (problems.length) { console.log(problems.join('\n')); process.exit(1); }
console.log('all good');
