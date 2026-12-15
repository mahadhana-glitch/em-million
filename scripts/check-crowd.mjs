// Checks the Same Brain / Oddball prompt bank (src/crowd/prompts.js).
//
//   npm run check:crowd
//
// Fails if: fewer than 150 prompts; a prompt id or text repeats; a prompt
// isn't one clear "Name ..." question; a top-10 isn't exactly 10 distinct
// answers from that prompt's accepted list; an accepted list is short; two
// answers share a spelling, or a plural/singular form could mean two answers
// (ambiguous); two prompts share 6+ of their top 10 (the same question twice);
// or a banned name appears. Also checks the daily schedule never repeats a
// prompt within a day and that every listed spelling matches its own answer.
import { parseBank, keyOf, formsOf, match } from '../src/crowd/bank.js';
import { dailyIds, DAYS_PER_CYCLE } from '../src/crowd/schedule.js';

const MIN_PROMPTS = 150;
const MIN_ANSWERS = 25;
const BANNED = /noillirk|krillion|crowdict|family feud|krill|survey says|tetris|wordle|asteroid/i;

const bank = parseBank();
const problems = [];
const bad = (p, msg) => problems.push(`${p ? `#${p.id}: ` : ''}${msg}`);

if (bank.length < MIN_PROMPTS) bad(null, `only ${bank.length} prompts (need ${MIN_PROMPTS})`);

const ids = new Set();
const texts = new Map();
for (const p of bank) {
  if (ids.has(p.id)) bad(p, 'id used twice');
  ids.add(p.id);
  const t = keyOf(p.text);
  if (texts.has(t)) bad(p, `same text as #${texts.get(t)}`);
  texts.set(t, p.id);

  // one clear question
  if (!/^Name (a|an|something|the) /.test(p.text) && !/^Name [a-z]/.test(p.text)) bad(p, `prompt should start with "Name": ${p.text}`);
  if (!/[.?]$/.test(p.text)) bad(p, 'prompt should end with a full stop');
  if (/\b(or|and\/or|etc)\b/.test(p.text.replace(/"[^"]*"/g, '')) && !/(holiday or special|reptile or amphibian|insect or bug|spice or herb|gemstone or precious|mythical or fairy|word or phrase|bag or purse|feeling or emotion|candy or sweet|fair or carnival|sport or activity)/.test(p.text)) {
    bad(p, `prompt asks two things: ${p.text}`);
  }

  // answers
  if (p.answers.length < MIN_ANSWERS) bad(p, `only ${p.answers.length} accepted answers (need ${MIN_ANSWERS})`);
  const canon = new Set();
  for (const a of p.answers) {
    if (canon.has(a)) bad(p, `answer listed twice: ${a}`);
    canon.add(a);
    if (a !== a.toLowerCase() || /[^a-z0-9 ]/.test(a)) bad(p, `answer should be plain lowercase: "${a}"`);
  }
  if (p.top.length !== 10) bad(p, `top list has ${p.top.length} answers, not 10`);
  if (new Set(p.top).size !== p.top.length) bad(p, 'top list repeats an answer');
  for (const t of p.top) if (!canon.has(t)) bad(p, `ranked answer "${t}" is not in the accepted list`);

  // spellings: every key belongs to exactly one answer
  const owner = new Map();
  for (const a of p.answers) {
    for (const v of p.variants[a]) {
      const k = keyOf(v);
      if (!k) bad(p, `empty spelling under "${a}"`);
      if (owner.has(k) && owner.get(k) !== a) bad(p, `"${v}" could be "${owner.get(k)}" or "${a}"`);
      owner.set(k, a);
    }
  }
  // plural / singular forms must not point at two answers
  const formOwners = new Map();
  for (const [k, a] of owner) {
    for (const f of formsOf(k)) {
      if (owner.has(f)) continue; // an exact spelling always wins
      const s = formOwners.get(f) || new Set();
      s.add(a);
      formOwners.set(f, s);
    }
  }
  // two answers that are the same word (one is the plural of the other)
  for (const [k, a] of owner) {
    for (const f of formsOf(k)) if (f !== k && owner.has(f) && owner.get(f) !== a) bad(p, `"${a}" and "${owner.get(f)}" are the same word (plural/singular)`);
  }
  for (const [f, s] of formOwners) if (s.size > 1) bad(p, `typing "${f}" could mean ${[...s].map((x) => `"${x}"`).join(' or ')}`);
  // every listed spelling matches its own answer
  for (const a of p.answers) for (const v of p.variants[a]) if (match(p, v) !== a) bad(p, `"${v}" doesn't match "${a}" (got "${match(p, v)}")`);
  // made-up text is refused
  if (match(p, 'zzqxj nothing like this') !== null) bad(p, 'nonsense input matched an answer');

  // banned names / themes
  if (BANNED.test(`${p.text} ${p.answers.join(' ')} ${Object.values(p.variants).flat().join(' ')}`)) bad(p, 'contains a banned name or theme');
}

// the same question twice
for (let i = 0; i < bank.length; i++) {
  for (let j = i + 1; j < bank.length; j++) {
    const shared = bank[i].top.filter((t) => bank[j].top.includes(t));
    if (shared.length >= 6) bad(null, `#${bank[i].id} and #${bank[j].id} share ${shared.length} of their top 10 (${shared.join(', ')})`);
  }
}

// schedule: 22 different prompts a day, every prompt used once per cycle
for (let day = 0; day < 800; day++) {
  const d = dailyIds(day);
  const all = [...d.same, ...d.odd, ...d.split];
  if (all.length !== 22 || new Set(all).size !== 22) bad(null, `day ${day}: prompts repeat within the day`);
  for (const id of all) if (!ids.has(id)) bad(null, `day ${day}: unknown prompt ${id}`);
}
for (let c = 0; c < 3; c++) {
  const used = new Set();
  for (let s = 0; s < DAYS_PER_CYCLE; s++) {
    const d = dailyIds(c * DAYS_PER_CYCLE + s);
    for (const id of [...d.same, ...d.odd, ...d.split]) {
      if (used.has(id)) bad(null, `cycle ${c}: ${id} used twice`);
      used.add(id);
    }
  }
}

const total = bank.reduce((n, p) => n + p.answers.length, 0);
const spellings = bank.reduce((n, p) => n + p.keys.size, 0);
if (problems.length) {
  console.log(problems.join('\n'));
  console.log(`\n${problems.length} problem(s) in ${bank.length} prompts`);
  process.exit(1);
}
console.log(`OK: ${bank.length} prompts, ${total} accepted answers (${spellings} spellings), every top 10 on its list, no ambiguous answers or prompts.`);
console.log(`Daily schedule: 22 different prompts a day; a prompt comes back every ${DAYS_PER_CYCLE} days.`);
