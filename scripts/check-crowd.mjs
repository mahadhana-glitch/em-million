// Checks the Same Brain / Oddball prompt bank (src/crowd/prompts.js and
// src/crowd/more/) and the daily schedule (src/crowd/rotation.js).
//
//   npm run check:crowd
//
// Bank: fails if there are fewer than 800 prompts; a prompt id or text
// repeats; a prompt isn't one clear "Name ..." question; a top 10 isn't
// exactly 10 distinct answers from that prompt's accepted list; an accepted
// list is short; two answers share a spelling, or a plural/singular form could
// mean two answers; two prompts share 6+ of their top 10 (the same question
// twice); or a banned name, alcohol word or brand appears.
// Schedule: fails if the rotation doesn't list every prompt exactly once; a
// prompt already played leaves the bank; a day doesn't get its full set of
// different prompts; a prompt comes back as a daily within 60 days; practice
// could deal a prompt that is due as a daily in the next 60 days; or the
// practice pool gets too small.
import { parseBank, keyOf, formsOf, match } from '../src/crowd/bank.js';
import { dailyIds, practicePool, START, NO_REPEAT_DAYS, SLICE } from '../src/crowd/schedule.js';
import { ROTATION, LEGACY, PLAYED } from '../src/crowd/rotation.js';

const MIN_PROMPTS = 800;
const FIRST_LIVE_DAY = 347; // the word games went live on day 347 (2026-12-14 in the Americas)
const MIN_PRACTICE = 60; // practice-only prompts available on any rotation day
const MIN_PRACTICE_SWITCH = 30; // the last old-schedule days also hold back their 22-a-day prompts
const MIN_ANSWERS = 25;
const BANNED = /noillirk|krillion|crowdict|family feud|krill|survey says|tetris|wordle|asteroid/i;
// Family-friendly: no alcohol, and no brand names (common generic words like
// frisbee or popsicle are fine).
const UNSUITABLE = /\b((?<!root )beer|wine|champagne|cocktail|vodka|whiskey|rum|liquor|alcohol|bartender|tobacco|cigar|cigarette|nutella|legos?|q tips?|velcro|cheerios|rubiks|squishmallow|tabasco|warheads|sour patch|spam|cheerios|m and ms|oreos?|skittles|doritos|cool ranch|pop tart|magic eight ball|polaroid|barbie|monopoly|scrabble|nintendo|playstation|xbox|iphone|ipad|google|youtube|netflix|disney)\b/i;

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
  if (UNSUITABLE.test(`${p.text} ${p.answers.join(' ')} ${Object.values(p.variants).flat().join(' ')}`)) bad(p, `contains an unsuitable word: ${`${p.text} ${p.answers.join(' ')} ${Object.values(p.variants).flat().join(' ')}`.match(UNSUITABLE)[0]}`);
}

// the same question twice
for (let i = 0; i < bank.length; i++) {
  for (let j = i + 1; j < bank.length; j++) {
    const shared = bank[i].top.filter((t) => bank[j].top.includes(t));
    if (shared.length >= 6) bad(null, `#${bank[i].id} and #${bank[j].id} share ${shared.length} of their top 10 (${shared.join(', ')})`);
  }
}

// ---------- the daily schedule ----------
// The rotation lists every prompt exactly once, and keeps the original ones.
const rot = new Set(ROTATION);
if (rot.size !== ROTATION.length) bad(null, 'the rotation lists a prompt twice');
for (const id of ids) if (!rot.has(id)) bad(null, `#${id} is not in the rotation (run npm run build:crowd-rotation)`);
for (const id of ROTATION) if (!ids.has(id)) bad(null, `rotation has ${id}, which isn't in the bank`);
for (const id of LEGACY) if (!ids.has(id)) bad(null, `#${id} was played and must stay in the bank (its answer counts are keyed by id)`);
// Every day from launch to three full rotations ahead: distinct prompts each
// day, no prompt back within 60 days, practice never touching the next 60 days.
const cycleDays = Math.ceil(ROTATION.length / SLICE);
const LAST = START + 3 * cycleDays + NO_REPEAT_DAYS;
const lastSeen = new Map();
let shortest = Infinity;
let minPool = Infinity;
let minSwitchPool = Infinity;
const daily = new Map();
for (let day = FIRST_LIVE_DAY; day <= LAST + NO_REPEAT_DAYS; day++) daily.set(day, Object.values(dailyIds(day)).flat());
for (let day = FIRST_LIVE_DAY; day <= LAST; day++) {
  const all = daily.get(day);
  const want = day < START ? 22 : SLICE;
  if (all.length !== want || new Set(all).size !== want) bad(null, `day ${day}: ${all.length} prompts, ${new Set(all).size} different (want ${want})`);
  for (const id of all) {
    if (!ids.has(id)) bad(null, `day ${day}: unknown prompt ${id}`);
    if (lastSeen.has(id)) {
      const gap = day - lastSeen.get(id);
      shortest = Math.min(shortest, gap);
      if (gap <= NO_REPEAT_DAYS) bad(null, `#${id} is a daily on day ${lastSeen.get(id)} and again on day ${day} (${gap} days apart)`);
    }
    lastSeen.set(id, day);
  }
  const pool = practicePool(day);
  if (day < START) minSwitchPool = Math.min(minSwitchPool, pool.length);
  else minPool = Math.min(minPool, pool.length);
  const soon = new Set();
  for (let d = day; d < day + NO_REPEAT_DAYS; d++) for (const id of daily.get(d)) soon.add(id);
  const spoil = pool.filter((id) => soon.has(id));
  if (spoil.length) bad(null, `day ${day}: practice could use ${spoil.length} prompt(s) due as a daily within 60 days (${spoil.slice(0, 3).join(', ')})`);
  const floor = day < START ? MIN_PRACTICE_SWITCH : MIN_PRACTICE;
  if (pool.length < floor) bad(null, `day ${day}: only ${pool.length} practice prompts (want ${floor})`);
}
if (PLAYED.some((id) => !LEGACY.includes(id))) bad(null, 'PLAYED lists a prompt that was never in the original schedule');

const total = bank.reduce((n, p) => n + p.answers.length, 0);
const spellings = bank.reduce((n, p) => n + p.keys.size, 0);
if (problems.length) {
  console.log(problems.join('\n'));
  console.log(`\n${problems.length} problem(s) in ${bank.length} prompts`);
  process.exit(1);
}
console.log(`OK: ${bank.length} prompts, ${total} accepted answers (${spellings} spellings), every top 10 on its list, no ambiguous answers or prompts.`);
console.log(`Daily schedule (days ${FIRST_LIVE_DAY}-${LAST}): ${SLICE} different prompts a day from day ${START}; a prompt comes back after ${shortest} days at the soonest (rule: more than ${NO_REPEAT_DAYS}); practice has at least ${minPool} prompts that aren't due within ${NO_REPEAT_DAYS} days (${minSwitchPool} on the last old-schedule days).`);
