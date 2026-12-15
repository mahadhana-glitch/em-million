// End-to-end play-test: drives every game in headless Chrome and checks that it
// starts, scores, ends, restarts and fits a phone screen, with no console errors.
//
//   npm run dev                          # in one terminal
//   npm run playtest                     # in another (default http://localhost:5173/)
//   npm run playtest -- http://localhost:4820/
//
// Needs the dev server: games expose test hooks (window.__emGame) only in dev.
// Uses your installed Chrome; set CHROME_PATH if it lives somewhere else.
import puppeteer from 'puppeteer-core';
import { readFileSync } from 'node:fs';
import { games, categories } from '../games.js';
import { PUZZLES as SUDOKU } from '../games/sudoku/puzzles.js';
const BASE = process.argv[2] || 'http://localhost:5173/';
const CHROME = process.env.CHROME_PATH || {
  darwin: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  win32: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
}[process.platform] || '/usr/bin/google-chrome';
const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new' });
const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 900 });
const errs = [];
page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(`[${m.type()}] ${m.text()}`); });
page.on('pageerror', e => errs.push('pageerror: ' + e.message));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const results = [];
process.on('unhandledRejection', e => { console.log(results.join('\n')); console.log('CRASH', e.message); console.log(errs.join('\n')); process.exit(1); });
const check = (name, ok, info = '') => { results.push(`${ok ? 'PASS' : 'FAIL'}  ${name}${info ? '  — ' + info : ''}`); };
const txtOf = (p, sel) => p.$eval(sel, e => e.textContent.trim()).catch(() => '');
const txt = sel => page.$eval(sel, e => e.textContent.trim()).catch(() => null);
const overlayOpen = () => page.$eval('#overlay', e => !e.hidden);
const overlayTitle = () => txt('.overlay-title');
const waitFor = async (fn, ms = 8000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await fn()) return true; await sleep(100); } return false; };
const g = (expr) => page.evaluate(`(async () => { const d = window.__emGame.debug; return ${expr}; })()`);
async function open(id) { await page.goto(BASE + '#/play/' + id, { waitUntil: 'networkidle0' }); await waitFor(() => page.evaluate(() => !!window.__emGame && window.__emGame.debug?.loaded !== false)); }
async function restart() { await page.click('#restart'); await sleep(150); }
const clickAll = async (sels) => { for (const s of sels) await page.click(s); };
// Phone check: at 390px wide the game's main element is fully on screen and
// the page doesn't scroll sideways.
async function fitsPhone(id, sel) {
  await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  await page.goto(BASE + '#/', { waitUntil: 'networkidle0' });
  await open(id);
  await sleep(200);
  const r = await page.evaluate((sel) => {
    const el = document.querySelector(sel);
    if (!el) return { ok: false, why: 'missing ' + sel };
    const b = el.getBoundingClientRect();
    const over = document.documentElement.scrollWidth - innerWidth;
    return { ok: over <= 0 && b.left >= -0.5 && b.right <= innerWidth + 0.5 && b.width > 0, why: `overflow ${over}px, ${Math.round(b.left)}..${Math.round(b.right)} of ${innerWidth}` };
  }, sel);
  await page.setViewport({ width: 1280, height: 900 });
  return r;
}

try {
await page.goto(BASE, { waitUntil: 'networkidle0' });
await page.evaluate(() => localStorage.clear());

// ---------- SNAKE ----------
await open('snake');
await page.keyboard.press('ArrowUp');
check('snake starts on key', await g('d.state') === 'running');
await g('d.feed()');
await waitFor(async () => (await g('d.score')) === 10, 2000);
check('snake eats, score +10', (await txt('#hud-score')) === '000010', await txt('#hud-score'));
check('snake game over at wall', await waitFor(async () => (await overlayTitle()) === 'GAME OVER', 5000));
check('snake hi-score saved', (await txt('#hud-hi')) === (await txt('#hud-score')) && (await txt('#hud-hi')) !== '000000', await txt('#hud-hi'));
await page.click('.overlay-btn');
check('snake restart', !(await overlayOpen()) && await g('d.state') === 'ready' && (await txt('#hud-score')) === '000000');

// ---------- BREAKOUT ----------
await open('breakout');
await page.click('canvas');
check('breakout launches on click', await g('d.state') === 'running');
await g('d.hitBrick()');
await waitFor(async () => (await g('d.score')) > 0, 2000);
check('breakout brick scores', (await g('d.score')) === 10, String(await g('d.score')));
for (let i = 0; i < 3; i++) { await waitFor(async () => ['ready','running'].includes(await g('d.state'))); if (await g('d.state') === 'over') break; await g('d.dropBall()'); await sleep(300); }
check('breakout game over after 3 balls', await waitFor(async () => (await overlayTitle()) === 'GAME OVER', 3000), await overlayTitle());
check('breakout hi-score saved', (await txt('#hud-hi')) === '000010', await txt('#hud-hi'));
await restart();
check('breakout restart', !(await overlayOpen()) && await g('d.lives') === 3 && await g('d.state') === 'ready');

// ---------- 2048 ----------
await open('2048');
for (const k of ['ArrowLeft', 'ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp']) await page.keyboard.press(k);
check('2048 tiles move by keys', (await page.$$eval('.t48-tile[class*="v"]', e => e.length)) >= 3);
await g('d.setGrid([[1024,1024,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0]])');
const before = await g('d.score');
await page.keyboard.press('ArrowLeft');
check('2048 win overlay', (await overlayTitle()) === 'YOU MADE 2048!', await overlayTitle());
check('2048 merge scores', (await g('d.score')) === before + 2048);
await page.click('.overlay-btn');
let over2048 = false;
for (let i = 0; i < 30 && !over2048; i++) {
  await g('d.setGrid([[2,4,2,4],[4,2,4,2],[2,4,2,128],[8,8,32,64]])');
  await g('d.move("left")');
  over2048 = await g('d.over');
}
check('2048 game over detected', over2048 && (await overlayTitle()) === 'NO MOVES LEFT', await overlayTitle());
check('2048 hi-score saved', Number(await txt('#hud-hi')) > 0, await txt('#hud-hi'));
await restart();
check('2048 restart', !(await overlayOpen()) && (await g('d.score')) === 0 && !(await g('d.over')));

// ---------- MINESWEEPER ----------
await open('minesweeper');
await page.click('.ms-cell[data-i="40"]');
check('minesweeper first click safe + opens', await g('d.cells[40].open && !d.cells[40].mine'));
const hidden = await page.evaluate(() => window.__emGame.debug.cells.findIndex(c => !c.open));
await page.click(`.ms-cell[data-i="${hidden}"]`, { button: 'right' });
check('minesweeper right-click flags', await g(`d.cells[${hidden}].flag`));
await page.click(`.ms-cell[data-i="${hidden}"]`, { button: 'right' });
await g('d.winNow()');
check('minesweeper win overlay', (await overlayTitle()) === 'FIELD CLEARED!', await overlayTitle());
check('minesweeper best time saved', /^\d+:\d\d$/.test(await txt('#hud-hi') || ''), await txt('#hud-hi'));
await restart();
await page.click('.ms-cell[data-i="0"]');
const mine = await page.evaluate(() => window.__emGame.debug.cells.findIndex(c => c.mine));
await page.click(`.ms-cell[data-i="${mine}"]`);
check('minesweeper mine = BOOM', (await overlayTitle()) === 'BOOM!');
await page.click('.overlay-btn');
await page.click('[data-level="hard"]');
check('minesweeper hard size', (await page.$$eval('.ms-cell', e => e.length)) === 480 && (await txt('#hud-hi-label')) === 'HI HARD');
await page.click('[data-level="easy"]');

// ---------- MEMORY ----------
await open('memory');
const pair = await page.evaluate(() => { const d = window.__emGame.debug.deck; const a = 0; const b = d.findIndex((c, i) => i > 0 && c.icon !== d[0].icon); return [a, b]; });
await page.click(`.mm-card[data-i="${pair[0]}"]`); await page.click(`.mm-card[data-i="${pair[1]}"]`);
check('memory mismatch counts a move', (await txt('#hud-score')) === '1');
await sleep(1000);
check('memory mismatch flips back', (await page.$$eval('.mm-card.up', e => e.length)) === 0);
await g('d.solve()');
check('memory complete overlay', (await overlayTitle()) === 'ALL PAIRS FOUND!', await overlayTitle());
check('memory best moves saved (9)', (await txt('#hud-hi')) === '9', await txt('#hud-hi'));
await restart();
check('memory restart', (await txt('#hud-score')) === '0' && (await page.$$eval('.mm-card.done', e => e.length)) === 0);

// ---------- CONNECT FOUR ----------
await open('connect-four');
await page.click('[data-level="hard"]');
let t0 = Date.now(); let maxWait = 0;
for (let moves = 0; moves < 30; moves++) {
  if (await g('d.over')) break;
  const ok = await waitFor(async () => (await g('d.turn')) === 1 || (await g('d.over')), 15000);
  maxWait = Math.max(maxWait, Date.now() - t0);
  if (!ok || await g('d.over')) break;
  const col = await page.evaluate(() => { const b = window.__emGame.debug.board; const cols = [0,1,2,3,4,5,6].filter(c => !b[c]); return cols[Math.floor(Math.random() * cols.length)]; });
  await page.click(`.c4-colbtn[data-col="${col}"]`);
  t0 = Date.now();
}
check('connect four game finishes', await g('d.over'));
await waitFor(overlayOpen, 3000);
check('connect four end overlay', ['YOU WIN!', 'COMPUTER WINS', "IT'S A DRAW"].includes(await overlayTitle()), `${await overlayTitle()}, slowest CPU turn ~${maxWait}ms (hard)`);
check('connect four record shown', /^W\d+ L\d+ D\d+$/.test(await txt('#hud-score')), await txt('#hud-score'));
await restart();
check('connect four restart', !(await g('d.over')) && (await g('d.board')).every(v => v === 0) || (await g('d.board')).filter(Boolean).length === 1);

// ---------- CHESS ----------
await open('chess');
await g('d.onSquare("e2")');
check('chess shows legal targets', (await page.$$eval('.ch-sq.target', e => e.length)) === 2);
await g('d.onSquare("e4")');
check('chess AI replies (worker)', await waitFor(async () => (await g('d.chess.history().length')) === 2, 6000));
// promotion
await g('d.load("7k/P7/8/8/8/8/8/K7 w - - 0 1")');
await g('d.onSquare("a7")'); await g('d.onSquare("a8")');
check('chess promotion dialog', await page.$eval('.ch-promo', e => !e.hidden));
await page.click('.ch-promo-btn[data-t="r"]');
check('chess promotes to chosen piece', await g('d.chess.get("a8")?.type') === 'r');
await waitFor(async () => !(await g('d.thinking')), 6000); await sleep(400);
// castling
await g('d.load("r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1")');
await g('d.onSquare("e1")'); await g('d.onSquare("g1")');
check('chess castling', await g('d.chess.get("f1")?.type') === 'r' && await g('d.chess.get("g1")?.type') === 'k');
await waitFor(async () => !(await g('d.thinking')), 6000); await sleep(400);
// en passant
await g('d.load("4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 2")');
await g('d.onSquare("e5")'); await g('d.onSquare("d6")');
check('chess en passant', await g('!d.chess.get("d5") && d.chess.get("d6")?.type === "p"'));
await waitFor(async () => !(await g('d.thinking')), 6000); await sleep(400);
// checkmate
await g('d.load("6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1")');
await g('d.onSquare("d1")'); await g('d.onSquare("d8")');
check('chess checkmate detected', await waitFor(async () => (await overlayTitle()) === 'CHECKMATE! YOU WIN', 2000), await overlayTitle());
check('chess record W1', (await txt('#hud-score')) === 'W1 L0 D0', await txt('#hud-score'));
await page.click('.overlay-btn');
// stalemate: white Qc6?? hmm - black to move stalemated after white Qb6
await g('d.load("k7/8/1K6/8/8/8/8/2Q5 w - - 0 1")');
await g('d.onSquare("c1")'); await g('d.onSquare("c7")');
check('chess stalemate = draw', await waitFor(async () => (await overlayTitle()) === 'DRAW', 2000), await overlayTitle());
await restart();
check('chess restart', (await g('d.chess.history().length')) === 0 && !(await g('d.over')));
// hard AI timing in the worker
await page.click('[data-level="hard"]');
await g('d.onSquare("d2")'); await g('d.onSquare("d4")');
t0 = Date.now();
await waitFor(async () => (await g('d.chess.history().length')) === 2, 10000);
check('chess hard AI answers', (await g('d.chess.history().length')) === 2, `${Date.now() - t0}ms`);
await page.click('#ch-undo');
check('chess undo', (await g('d.chess.history().length')) === 0);

// ---------- FIVER ----------
await open('fiver');
const ans = await g('d.answer');
await page.keyboard.type('zzzzz'); await page.keyboard.press('Enter');
check('fiver rejects non-word', (await txt('.fv-toast')) === 'NOT IN WORD LIST');
for (let i = 0; i < 5; i++) await page.keyboard.press('Backspace');
const wrong = ans === 'crane' ? 'slate' : 'crane';
await page.keyboard.type(wrong); await page.keyboard.press('Enter');
check('fiver scores a guess', (await page.$$eval('.fv-row:first-child .fv-tile', e => e.filter(t => /correct|present|absent/.test(t.className)).length)) === 5);
await page.keyboard.type(ans); await page.keyboard.press('Enter');
check('fiver daily win', await waitFor(async () => /!$/.test(await overlayTitle() || ''), 3000), await overlayTitle());
check('fiver streak = 1', (await txt('#hud-score')) === '1' && (await txt('#hud-hi')) === '1');
await page.reload({ waitUntil: 'networkidle0' }); await sleep(300);
check('fiver daily remembered after reload', /solved today/.test(await txt('#game-status')), await txt('#game-status'));
await page.click('[data-mode="practice"]');
const pans = await g('d.answer');
const fill = ['crane','slate','pious','moody','fight','bumpy','jazzy'].filter(w => w !== pans).slice(0, 6);
for (const w of fill) { await page.keyboard.type(w); await page.keyboard.press('Enter'); }
check('fiver practice loss', await waitFor(async () => (await overlayTitle()) === 'OUT OF TRIES', 3000), await overlayTitle());
check('fiver reveals answer', (await page.$$eval('.overlay-line', e => e.map(x => x.textContent).join(' '))).includes(pans.toUpperCase()));
check('fiver streak reset, best kept', (await txt('#hud-score')) === '0' && (await txt('#hud-hi')) === '1');
await page.click('.overlay-btn');
check('fiver next word', !(await g('d.done')) && (await page.$$eval('.fv-tile.absent,.fv-tile.correct,.fv-tile.present', e => e.length)) === 0);

// ---------- GROUPED ----------
await open('grouped');
check('grouped deals 16 words', (await page.$$eval('.gr-tile', e => e.length)) === 16);
let gg = await g('d.groups');
const tile = w => `.gr-tile[data-w="${w}"]`;
await clickAll([...gg[0].words.slice(0, 3), gg[1].words[0]].map(tile));
check('grouped submit waits for 4', !(await page.$eval('.gr-submit', b => b.disabled)));
await page.click('.gr-submit');
check('grouped "one away" hint', (await txt('.gr-toast')) === 'ONE AWAY...' && (await g('d.mistakes')) === 1, await txt('.gr-toast'));
await page.click('[data-act="clear"]');
await clickAll(gg[0].words.map(tile)); await page.click('.gr-submit');
check('grouped solves a group', (await page.$$eval('.gr-group', e => e.length)) === 1 && (await page.$$eval('.gr-tile', e => e.length)) === 12);
await page.reload({ waitUntil: 'networkidle0' }); await waitFor(() => page.evaluate(() => !!window.__emGame));
check('grouped daily progress survives reload', (await page.$$eval('.gr-group', e => e.length)) === 1 && (await g('d.mistakes')) === 1);
gg = await g('d.groups');
for (const lv of [1, 2, 3]) { await clickAll(gg[lv].words.map(tile)); await page.click('.gr-submit'); }
check('grouped win overlay', await waitFor(async () => (await overlayTitle()) === 'SOLVED!', 3000), await overlayTitle());
check('grouped streak 1 + hi-score', (await txt('#hud-score')) === '1' && (await txt('#hud-hi')) === '1');
check('grouped share grid has no answers', /^[🟨🟩🟦🟪\n]+$/u.test(await txt('.gr-share')) && (await txt('.gr-share')).split('\n').length === 5);
await page.click('.overlay-btn');
check('grouped practice deals a new puzzle', (await g('d.mode')) === 'practice' && (await page.$$eval('.gr-tile', e => e.length)) === 16);
gg = await g('d.groups');
for (let i = 0; i < 4; i++) { await clickAll([...gg[0].words.slice(0, 3), gg[1].words[i]].map(tile)); await page.click('.gr-submit'); if (i < 3) await page.click('[data-act="clear"]'); }
check('grouped loss after 4 mistakes', await waitFor(async () => (await overlayTitle()) === 'NEXT TIME!', 3000), await overlayTitle());
check('grouped loss reveals every group', (await page.$$eval('.gr-group', e => e.length)) === 4);
check('grouped streak reset, best kept', (await txt('#hud-score')) === '0' && (await txt('#hud-hi')) === '1');
await restart();
check('grouped restart', !(await g('d.done')) && (await page.$$eval('.gr-tile', e => e.length)) === 16);
let fit = await fitsPhone('grouped', '.gr-wrap');
check('grouped fits a phone', fit.ok, fit.why);

// ---------- WORDTRAIL ----------
await open('wordtrail');
check('wordtrail board 6x8 + clue', (await page.$$eval('.wt-cell', e => e.length)) === 48 && !!(await txt('.wt-clue-t')));
let wp = await g('d.puzzle');
let wnames = Object.keys(wp.words);
const cellCenter = async (i) => page.$eval(`.wt-cell[data-i="${i}"]`, el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
const boardInView = () => page.$eval('.wt-board', el => el.scrollIntoView({ block: 'center' }));
async function mouseTrace(path) {
  await boardInView();
  const pts = []; for (const i of path) pts.push(await cellCenter(i));
  await page.mouse.move(...pts[0]); await page.mouse.down();
  for (const p of pts.slice(1)) await page.mouse.move(p[0], p[1], { steps: 4 });
  await page.mouse.up(); await sleep(120);
}
await mouseTrace(wp.words[wnames[1]]);
check('wordtrail mouse drag finds a theme word', (await g('d.found')).includes(wnames[1]), await txt('.wt-toast'));
for (const i of wp.words[wnames[0]]) await page.click(`.wt-cell[data-i="${i}"]`);
await page.click(`.wt-cell[data-i="${wp.words[wnames[0]].at(-1)}"]`); await sleep(120);
check('wordtrail tap-by-tap finds the trail word', (await g('d.found')).includes(wnames[0]) && (await page.$$eval('.wt-cell.trail', e => e.length)) === wnames[0].length);
const junk = (await g('d.paths("junk")'))[0];
await g(`d.trace(${JSON.stringify(junk)})`);
check('wordtrail rejects a non-word', (await txt('.wt-toast')) === 'NOT A WORD', await txt('.wt-toast'));
const bonusPaths = await g('d.paths("bonus", 3)');
for (const bp of bonusPaths) await mouseTrace(bp);
check('wordtrail 3 bonus words earn a hint', (await g('d.bonus.length')) === 3 && !(await page.$eval('.wt-hint', b => b.disabled)), `${await g('d.bonus.join()')}`);
await page.click('.wt-hint');
const hw = await g('d.hintWord');
check('wordtrail hint outlines a theme word', !!hw && (await page.$$eval('.wt-cell.hint', e => e.length)) === hw.length && /Hints used: 1/.test(await txt('#game-status')));
await page.reload({ waitUntil: 'networkidle0' }); await waitFor(() => page.evaluate(() => !!window.__emGame));
check('wordtrail daily progress survives reload', (await g('d.found.length')) === 2 && (await g('d.hintWord')) === hw && (await g('d.bonus.length')) === 3);
wp = await g('d.puzzle'); wnames = Object.keys(wp.words);
for (const w of wnames) if (!(await g('d.found')).includes(w)) await g(`d.trace(${JSON.stringify(wp.words[w])})`);
check('wordtrail win overlay', await waitFor(async () => (await overlayTitle()) === 'TRAIL COMPLETE!', 3000), await overlayTitle());
check('wordtrail daily streak 1 + hi-score', (await txt('#hud-score')) === '1' && (await txt('#hud-hi')) === '1');
check('wordtrail result shows hints used', (await page.$$eval('.overlay-line', e => e.map(x => x.textContent).join('|'))).includes('Hints used: 1') && (await txt('.wt-share')).includes('💡'));
await page.click('.overlay-btn');
check('wordtrail practice board', (await g('d.mode')) === 'practice' && (await g('d.found.length')) === 0 && !(await overlayOpen()));
await restart();
check('wordtrail restart', (await g('d.found.length')) === 0 && !(await g('d.done')));
fit = await fitsPhone('wordtrail', '.wt-board');
check('wordtrail fits a phone', fit.ok, fit.why);
await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
await page.goto(BASE + '#/', { waitUntil: 'networkidle0' }); await open('wordtrail');
await page.click('[data-mode="practice"]');
wp = await g('d.puzzle'); wnames = Object.keys(wp.words);
{
  await boardInView();
  const pts = []; for (const i of wp.words[wnames[2]]) pts.push(await cellCenter(i));
  await page.touchscreen.touchStart(...pts[0]);
  for (const p of pts.slice(1)) { await page.touchscreen.touchMove(p[0], p[1]); await sleep(20); }
  await page.touchscreen.touchEnd(); await sleep(150);
}
check('wordtrail touch drag works on a phone', (await g('d.found')).includes(wnames[2]));
await page.setViewport({ width: 1280, height: 900 });

// ---------- ROCKBLAST ----------
await open('rockblast');
check('rockblast waits for launch', (await g('d.state')) === 'ready' && (await g('d.rocks')) === 4);
await page.keyboard.down('ArrowLeft'); await sleep(250); await page.keyboard.up('ArrowLeft');
check('rockblast starts on a key', (await g('d.state')) === 'running');
await page.keyboard.down('Space'); await sleep(60); await page.keyboard.up('Space');
await g('d.breakRock(0)');
check('rockblast large rock splits + scores 20', (await g('d.rocks')) === 5 && (await txt('#hud-score')) === '000020', `${await g('d.rocks')} rocks, ${await txt('#hud-score')}`);
await g('d.addScore(9980)');
check('rockblast extra ship at 10,000', (await g('d.lives')) === 4);
await g('d.clearRocks()');
check('rockblast next wave', await waitFor(async () => (await g('d.wave')) === 2, 3000) && (await g('d.rocks')) === 5);
await g('d.spawnUfo()');
check('rockblast saucer appears', await g('d.ufo'));
for (let i = 0; i < 12 && (await g('d.state')) !== 'over'; i++) { await waitFor(() => g('d.alive || d.state === "over"'), 6000); await g('d.killShip()'); }
check('rockblast game over', await waitFor(async () => (await overlayTitle()) === 'GAME OVER', 3000), await overlayTitle());
check('rockblast hi-score saved', (await txt('#hud-hi')) === '010000', await txt('#hud-hi'));
await page.click('.overlay-btn');
check('rockblast restart', !(await overlayOpen()) && (await g('d.state')) === 'ready' && (await g('d.lives')) === 3 && (await txt('#hud-score')) === '000000');
fit = await fitsPhone('rockblast', 'canvas');
check('rockblast fits a phone', fit.ok, fit.why);
await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
await page.goto(BASE + '#/', { waitUntil: 'networkidle0' }); await open('rockblast');
check('rockblast touch buttons shown on a phone', await page.$eval('.rb-touch', el => getComputedStyle(el).display === 'grid' && el.getBoundingClientRect().right <= innerWidth));
await page.$eval('.rb-thrust', el => el.scrollIntoView({ block: 'center' }));
{ const b = await page.$eval('.rb-thrust', el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }); await page.touchscreen.tap(b[0], b[1]); }
check('rockblast THRUST button launches', (await g('d.state')) === 'running');
await page.setViewport({ width: 1280, height: 900 });

// ---------- MOLE BONK ----------
await open('mole-bonk');
check('mole bonk waits for START', (await g('d.state')) === 'idle' && !(await page.$eval('.mb-start', e => e.hidden)));
await page.click('.mb-start .px-btn');
check('mole bonk starts', (await g('d.state')) === 'running' && /^TIME \d+$/.test(await txt('#game-status')), await txt('#game-status'));
await g('d.put(4, "mole")'); await page.keyboard.press('Digit5');
check('mole bonk: key 5 bonks the middle hole', (await g('d.score')) === 10);
await g('d.put(0, "mole")'); await page.keyboard.press('Numpad7');
check('mole bonk: quick bonk = combo x2', (await g('d.score')) === 30 && (await g('d.combo')) === 2, `${await g('d.score')} x${await g('d.combo')}`);
await g('d.put(8, "bomb")'); await page.click('.mb-hole[data-i="8"]');
check('mole bonk: bomb costs 30 and the combo', (await g('d.score')) === 0 && (await g('d.combo')) === 0);
await g('d.put(2, "mole")'); await page.click('.mb-hole[data-i="2"]');
await g('d.endNow()');
check("mole bonk round ends", await waitFor(async () => (await overlayTitle()) === "TIME'S UP!", 3000), await overlayTitle());
check('mole bonk hi-score saved', (await txt('#hud-hi')) === '0010', await txt('#hud-hi'));
await page.click('.overlay-btn');
check('mole bonk restart', (await g('d.state')) === 'idle' && (await txt('#hud-score')) === '0000');
fit = await fitsPhone('mole-bonk', '.mb-board');
check('mole bonk fits a phone', fit.ok, fit.why);

// ---------- TIC-TAC-TOE ----------
await open('tic-tac-toe');
await page.click('[data-mode="hard"]');
await g('d.setDelay(0)');
let tttLosses = 0;
for (let n = 0; n < 24; n++) {
  await g('d.newGame()');
  for (let k = 0; k < 9 && !(await g('d.over')); k++) {
    await waitFor(async () => (await g('d.over')) || (await g('d.turn')) === (await g('d.human')), 2000);
    if (await g('d.over')) break;
    await g('(() => { const f = d.board.map((v, i) => v ? -1 : i).filter(i => i >= 0); return d.play(f[Math.floor(Math.random() * f.length)]); })()');
  }
  await waitFor(() => g('d.over'), 2000);
}
const hardRec = await g('d.records.hard');
check('tic-tac-toe Hard never loses (24 random games)', hardRec.w === 0 && hardRec.w + hardRec.l + hardRec.d === 24, JSON.stringify(hardRec));
await g('d.setDelay(380)');
await sleep(700); // let the last game's end screen arrive, then clear it
await g('d.newGame()');
await page.click('[data-mode="two"]');
for (const i of [0, 3, 1, 4]) await page.click(`.tt-cell[data-i="${i}"]`);
await page.keyboard.press('Digit3');
check('tic-tac-toe 2 players: X wins by key', await waitFor(async () => (await overlayTitle()) === 'X WINS!', 2000), await overlayTitle());
check('tic-tac-toe win line + record', (await page.$$eval('.tt-cell.win', e => e.length)) === 3 && (await txt('#hud-score')) === 'X:1 O:0 D:0', await txt('#hud-score'));
await page.click('.overlay-btn');
check('tic-tac-toe play again', !(await g('d.over')) && (await g('d.board')).every(v => v === null));
await page.click('[data-mode="easy"]');
check('tic-tac-toe easy record shown', /^W\d+ L\d+ D\d+$/.test(await txt('#hud-score')));
await restart();
check('tic-tac-toe restart', !(await g('d.over')));
fit = await fitsPhone('tic-tac-toe', '.tt-board');
check('tic-tac-toe fits a phone', fit.ok, fit.why);

// ---------- SLIDING TILES ----------
await open('sliding-tiles');
check('sliding tiles 3x3 shuffled', (await page.$$eval('.st-tile', e => e.length)) === 8 && !(await g('d.solved')) && (await txt('#hud-hi-label')) === 'HI 3×3');
// solvable: count inversions (odd width -> must be even)
const inv = (t) => { const a = t.filter(Boolean); let n = 0; for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) if (a[i] > a[j]) n++; return n; };
check('sliding tiles shuffle is solvable', inv(await g('d.tiles')) % 2 === 0);
const before3 = JSON.stringify(await g('d.tiles'));
for (const k of ['ArrowLeft', 'ArrowUp', 'ArrowRight', 'ArrowDown']) await page.keyboard.press(k);
check('sliding tiles arrow keys move tiles', JSON.stringify(await g('d.tiles')) !== before3 && (await g('d.moves')) >= 2, `${await g('d.moves')} moves`);
await g('d.nearlySolve()');
const lastTile = await g('d.tiles.indexOf(8)');
await page.click(`.st-tile[data-v="8"]`);
check('sliding tiles solved overlay', await waitFor(async () => (await overlayTitle()) === 'SOLVED!', 2000), `${await overlayTitle()} (tile at ${lastTile})`);
const best3 = await txt('#hud-hi');
check('sliding tiles best moves (lower wins) + best time', /^\d+$/.test(best3) && /BEST TIME 3×3: \d:\d\d/.test(await txt('.st-best')), `${best3} | ${await txt('.st-best')}`);
await page.click('.overlay-btn');
for (let k = 0; k < 6; k++) await page.keyboard.press(['ArrowLeft', 'ArrowRight'][k % 2]);
await g('d.nearlySolve()'); await g('d.slide("left")');
await waitFor(async () => (await overlayTitle()) === 'SOLVED!', 2000);
check('sliding tiles worse score keeps the best', (await txt('#hud-hi')) === best3, `${await txt('#hud-hi')} vs ${best3}`);
await page.click('.overlay-btn');
await page.click('[data-size="5"]');
check('sliding tiles 5x5', (await page.$$eval('.st-tile', e => e.length)) === 24 && (await txt('#hud-hi-label')) === 'HI 5×5' && (await txt('#hud-hi')) === '--');
await restart();
check('sliding tiles restart', (await g('d.moves')) === 0 && !(await g('d.solved')) && (await g('d.size')) === 5);
await page.click('[data-size="3"]');
fit = await fitsPhone('sliding-tiles', '.st-board');
check('sliding tiles fits a phone', fit.ok, fit.why);
await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
await page.goto(BASE + '#/', { waitUntil: 'networkidle0' }); await open('sliding-tiles');
await page.$eval('.st-board', el => el.scrollIntoView({ block: 'center' }));
{
  const before = JSON.stringify(await g('d.tiles'));
  const r = await page.$eval('.st-board', el => { const b = el.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; });
  let moved = false;
  for (const [dx, dy] of [[-80, 0], [80, 0], [0, -80], [0, 80]]) {
    await page.touchscreen.touchStart(r[0], r[1]); await page.touchscreen.touchMove(r[0] + dx / 2, r[1] + dy / 2); await page.touchscreen.touchMove(r[0] + dx, r[1] + dy); await page.touchscreen.touchEnd();
    await sleep(80);
    if (JSON.stringify(await g('d.tiles')) !== before) { moved = true; break; }
  }
  check('sliding tiles swipe works on a phone', moved);
}
await page.setViewport({ width: 1280, height: 900 });

// ---------- REACTION TEST ----------
await open('reaction');
check('reaction waits for START', (await g('d.state')) === 'idle' && (await txt('#hud-hi')) === '--');
await page.keyboard.press('Space');
check('reaction arms on Space (red)', (await g('d.state')) === 'waiting' && await page.$eval('.rx-pad', e => e.classList.contains('wait')));
await page.click('.rx-pad');
check('reaction early tap is a FOUL and not counted', (await g('d.fouls')) === 1 && (await g('d.times')).length === 0 && (await txt('.rx-big')) === 'FOUL!');
async function reactRound(ms) {
  for (let i = 0; i < 5; i++) {
    if ((await g('d.state')) !== 'waiting') await page.keyboard.press('Space');
    await g('d.goNow()'); await g(`d.backdate(${ms})`);
    await page.keyboard.press('Space');
  }
  return waitFor(async () => (await overlayTitle()) === 'RESULTS', 2000);
}
check('reaction 5 tries -> results', await reactRound(300), await overlayTitle());
const t1 = await g('d.times');
check('reaction times recorded', t1.length === 5 && t1.every(t => t >= 300 && t < 400), JSON.stringify(t1));
const hi1 = Number(await txt('#hud-hi'));
check('reaction first average is the hi-score', hi1 >= 300 && hi1 < 400, String(hi1));
await page.click('.overlay-btn');
check('reaction restart', (await g('d.state')) === 'idle' && (await g('d.times')).length === 0);
await reactRound(600); await page.click('.overlay-btn');
check('reaction slower average does NOT replace the best', Number(await txt('#hud-hi')) === hi1, await txt('#hud-hi'));
await reactRound(200);
const hi2 = Number(await txt('#hud-hi'));
check('reaction faster average replaces the best', hi2 < hi1 && hi2 >= 200 && (await page.$('.overlay .new-hi')) !== null, `${hi2} vs ${hi1}`);
await page.click('.overlay-btn');
fit = await fitsPhone('reaction', '.rx-pad');
check('reaction fits a phone', fit.ok, fit.why);

// ---------- SOLITAIRE ----------
await open('solitaire');
check('solitaire deals 52 cards (28 + 24 in the deck)', (await page.$$eval('.so-board .cd', e => e.length)) === 52 && (await g('d.state.stock.length')) === 24 && (await txt('#hud-hi-label')) === 'HI DRAW 1', await txt('#hud-hi-label'));
await page.click('[data-draw="1"]');
await page.click('.so-stock');
check('solitaire tap deck draws 1', (await g('d.state.waste.length')) === 1 && (await g('d.moves')) === 1 && (await txt('#game-status')) === 'Moves: 1');
await page.click('.so-undo');
check('solitaire undo', (await g('d.state.waste.length')) === 0 && (await g('d.state.stock.length')) === 24 && (await g('d.moves')) === 0);
// find a deal with a tableau-to-tableau move, then make it with a real mouse drag
const findSeed = `(() => { for (let seed = 1; seed < 500; seed++) { d.newGame(seed); const t = d.state.tab;
  for (let a = 0; a < 7; a++) for (let b = 0; b < 7; b++) { if (a === b) continue; const x = t[a][t[a].length - 1], y = t[b][t[b].length - 1];
    if (y.rank === x.rank + 1 && ((x.suit === 'H' || x.suit === 'D') !== (y.suit === 'H' || y.suit === 'D')) && x.rank !== 1) return { seed, from: a, to: b, id: x.id, target: y.id }; } } })()`;
async function dragCard(useTouch) {
  const mv = await g(findSeed);
  await sleep(250);
  const pos = await page.evaluate((mv) => {
    const cards = [...document.querySelectorAll('.so-board .cd')];
    const at = (pile, last) => { const els = cards.filter(e => e.dataset.pile === pile); return els.sort((p, q) => q.dataset.i - p.dataset.i)[0]; };
    const a = at('t' + mv.from), b = at('t' + mv.to);
    a.scrollIntoView({ block: 'center' });
    const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
    return [ra.left + ra.width / 2, ra.top + ra.height * 0.7, rb.left + rb.width / 2, rb.top + rb.height * 0.5];
  }, mv);
  if (useTouch) {
    await page.touchscreen.touchStart(pos[0], pos[1]);
    for (let k = 1; k <= 6; k++) await page.touchscreen.touchMove(pos[0] + (pos[2] - pos[0]) * k / 6, pos[1] + (pos[3] - pos[1]) * k / 6);
    await page.touchscreen.touchEnd();
  } else {
    await page.mouse.move(pos[0], pos[1]); await page.mouse.down();
    for (let k = 1; k <= 6; k++) await page.mouse.move(pos[0] + (pos[2] - pos[0]) * k / 6, pos[1] + (pos[3] - pos[1]) * k / 6);
    await page.mouse.up();
  }
  await sleep(100);
  return { mv, ok: await g(`(() => { const t = d.state.tab[${mv.to}]; return t.some(c => c.id === '${mv.id}') && d.moves === 1; })()`) };
}
let dr = await dragCard(false);
check('solitaire mouse drag moves a card onto a column', dr.ok, JSON.stringify(dr.mv));
await page.click('.so-undo');
await sleep(300); // let the card glide back
{
  // tap the same card: it should jump to the same column by itself
  const top = await page.evaluate((from) => { const els = [...document.querySelectorAll('.so-board .cd')].filter(e => e.dataset.pile === 't' + from); const e = els.sort((p, q) => q.dataset.i - p.dataset.i)[0]; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height * 0.7]; }, dr.mv.from);
  await page.mouse.click(top[0], top[1]);
  await sleep(100);
  check('solitaire tap sends a card to a legal place', await g(`d.state.tab.some((p, i) => i !== ${dr.mv.from} && p.some(c => c.id === '${dr.mv.id}'))`));
}
// a refused drop slides the card back and changes nothing
{
  const before = JSON.stringify(await g('d.state.tab.map(p => p.length)'));
  const pos = await page.evaluate(() => { const e = [...document.querySelectorAll('.so-board .cd')].find(c => c.dataset.pile === 't0' && c.dataset.up === 'true'); const r = e.getBoundingClientRect(); return [r.left + 10, r.top + 10]; });
  await page.mouse.move(pos[0], pos[1]); await page.mouse.down(); await page.mouse.move(pos[0] + 30, pos[1] - 400, { steps: 5 }); await page.mouse.up();
  await sleep(250);
  check('solitaire illegal drop is refused', JSON.stringify(await g('d.state.tab.map(p => p.length)')) === before);
}
await g('d.nearlyWin()');
await sleep(100);
await page.click('.so-board .cd[data-pile="waste"]:last-of-type').catch(() => {});
await g('(() => { if (!d.finished) d.smartMove("waste", d.state.waste.length - 1); })()');
check('solitaire win overlay', await waitFor(async () => (await overlayTitle()) === 'YOU WIN!', 4000), await overlayTitle());
check('solitaire best time + fewest moves saved', /^\d+:\d\d$/.test(await txt('#hud-hi') || '') && /FEWEST MOVES \d+/.test(await txt('.so-best')), `${await txt('#hud-hi')} | ${await txt('.so-best')}`);
await page.click('.overlay-btn');
check('solitaire new deal after win', (await page.$$eval('.so-board .cd', e => e.length)) === 52 && (await g('d.moves')) === 0 && !(await g('d.finished')));
await page.click('[data-draw="3"]');
await page.click('.so-stock');
check('solitaire draw 3 turns three cards', (await g('d.state.waste.length')) === 3 && (await txt('#hud-hi-label')) === 'HI DRAW 3');
await g('(() => { for (let i = 0; i < 8; i++) d.drawCard(); })()');
// (aces and twos drawn along the way go home by themselves, so count all 52)
check('solitaire empty deck turns the pile over', (await g('d.state.stock.length')) > 0 && (await g('d.state.waste.length')) === 0 && (await g('d.state.stock.length + d.state.found.flat().length + d.state.tab.flat().length')) === 52, `${await g('d.state.stock.length')} / ${await g('d.state.waste.length')}`);
await page.click('[data-draw="1"]');
await restart();
check('solitaire restart', (await g('d.moves')) === 0 && (await g('d.state.stock.length')) === 24);
fit = await fitsPhone('solitaire', '.so-board');
check('solitaire fits a phone', fit.ok, fit.why);
await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
await page.goto(BASE + '#/', { waitUntil: 'networkidle0' }); await open('solitaire');
dr = await dragCard(true);
check('solitaire touch drag works on a phone', dr.ok, JSON.stringify(dr.mv));
await page.setViewport({ width: 1280, height: 900 });

// ---------- STACKFALL ----------
await page.goto(BASE + '#/', { waitUntil: 'networkidle0' });
await open('stackfall');
check('stackfall waits for a key', (await g('d.state')) === 'ready');
await page.keyboard.press('ArrowLeft');
check('stackfall starts on a key', (await g('d.state')) === 'running');
{
  const p0 = await g('d.piece');
  await page.keyboard.press('ArrowUp');
  const p1 = await g('d.piece');
  check('stackfall Up turns the piece', p0.type === 'O' || p1.rot === (p0.rot + 1) % 4, `${p0.type} ${p0.rot}->${p1.rot}`);
  const s0 = await g('d.score');
  await page.keyboard.press('Space');
  check('stackfall Space drops instantly and scores 2 a row', (await g('d.score')) > s0 && (await g('d.well')).some(r => r.includes('1')));
}
await g('d.setPiece("T")');
await page.keyboard.press('KeyC');
check('stackfall hold', (await g('d.held')) === 'T');
const heldPiece = await g('d.piece.type');
await page.keyboard.press('KeyC');
check('stackfall hold only once per piece', (await g('d.held')) === 'T' && (await g('d.piece.type')) === heldPiece);
check('stackfall next preview shows 3', (await g('d.next')).length === 3);
await g('d.setPiece("I", 1, -2, 0)');
await page.keyboard.press('ArrowUp');
check('stackfall wall kick off the left wall', (await g('d.piece.rot')) === 2 && (await g('d.piece.x')) >= -1, JSON.stringify(await g('d.piece')));
{
  await g('d.fillRows(4, 0)'); await g('d.setPiece("I", 1, -2, 0)');
  const s0 = await g('d.score');
  await page.keyboard.press('Space');
  check('stackfall clears 4 rows at once (800 x level)', (await g('d.lines')) === 4 && (await g('d.score')) - s0 >= 800 && (await g('d.well')).slice(-4).every(r => r === '0000000000'), `${await g('d.lines')} rows, +${(await g('d.score')) - s0}`);
  await g('d.setLines(9)'); await g('d.fillRows(1, 0)'); await g('d.setPiece("I", 1, -2, 0)');
  const grav1 = await g('d.gravity(1)');
  await page.keyboard.press('Space');
  check('stackfall level goes up every 10 rows and falls faster', (await g('d.level')) === 2 && (await g('d.gravity(2)')) < grav1 && (await txt('#game-status')) === 'Level 2 · 10 rows', await txt('#game-status'));
}
await g('d.topOut()');
await page.keyboard.press('Space');
check('stackfall game over when the stack reaches the top', await waitFor(async () => (await overlayTitle()) === 'GAME OVER', 2000), await overlayTitle());
check('stackfall hi-score saved', Number(await txt('#hud-hi')) > 0 && (await txt('#hud-hi')) === (await txt('#hud-score')), await txt('#hud-hi'));
await page.click('.overlay-btn');
check('stackfall restart', (await g('d.state')) === 'ready' && (await g('d.score')) === 0 && (await g('d.lines')) === 0);
fit = await fitsPhone('stackfall', '.sf-wrap');
check('stackfall fits a phone', fit.ok, fit.why);
await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
await page.goto(BASE + '#/', { waitUntil: 'networkidle0' }); await open('stackfall');
{
  const vis = await page.$eval('.sf-touch', e => getComputedStyle(e).display);
  const x0 = await g('d.piece.x');
  await page.$eval('.sf-touch', e => e.scrollIntoView({ block: 'center' }));
  await page.tap('.sf-touch [data-k="right"]');
  await sleep(150);
  const x1 = await g('d.piece.x');
  await page.tap('.sf-touch [data-k="hard"]');
  await page.tap('.sf-touch [data-k="hard"]');
  check('stackfall touch buttons move and drop on a phone', vis === 'grid' && x1 > x0 && (await g('d.score')) > 0, `${vis} x ${x0}->${x1} score ${await g('d.score')}`);
  const r = await page.$eval('canvas', e => { e.scrollIntoView({ block: 'center' }); const b = e.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height * 0.3, b.width]; });
  const p0 = await g('d.piece');
  await page.touchscreen.tap(r[0], r[1]);
  await sleep(80);
  const p1 = await g('d.piece');
  check('stackfall tap on the well turns', p0.type === 'O' || p1.rot !== p0.rot, `${p0.type} ${p0.rot}->${p1.rot}`);
}
await page.setViewport({ width: 1280, height: 900 });

// ---------- CHECKERS ----------
await page.goto(BASE + '#/', { waitUntil: 'networkidle0' });
await open('checkers');
await page.click('[data-mode="two"]');
check('checkers 2 players: 7 opening moves', (await g('d.moves.length')) === 7 && (await txt('#game-status')) === "Pink's move" && (await txt('#hud-score')) === 'P:0 C:0 D:0');
{
  const m = await g('d.moves[0]');
  await page.click(`.ck-sq[data-i="${m.from}"]`);
  check('checkers tap shows where a piece can go', (await page.$$eval('.ck-sq.target', e => e.length)) >= 1);
  await page.click(`.ck-sq[data-i="${m.path[0]}"]`);
  check('checkers tap moves the piece, turn passes', (await g('d.turn')) === -1 && (await g('d.board'))[m.path[0]] === 1 && (await txt('#game-status')) === "Cyan's move");
}
const B = (o) => { const b = Array(64).fill(0); for (const [k, v] of Object.entries(o)) b[k] = v; return b; };
await g(`d.setBoard(${JSON.stringify(B({ 46: 1, 40: 1, 37: -1, 1: -1 }))}, 1)`);
check('checkers capture is forced', (await g('d.moves')).every(m => m.caps.length) && (await txt('#game-status')).includes('must jump'));
await page.click('.ck-sq[data-i="40"]').catch(() => {});
check('checkers non-jumping piece cannot move', (await g('d.board'))[40] === 1 && (await g('d.turn')) === 1);
await g(`d.setBoard(${JSON.stringify(B({ 40: 1, 33: -1, 19: -1, 7: -1 }))}, 1)`);
await page.click('.ck-sq[data-i="40"]'); await page.click('.ck-sq[data-i="26"]');
check('checkers multi-jump waits for the next hop', (await g('d.turn')) === 1 && (await txt('#game-status')) === 'Keep jumping!');
await page.click('.ck-sq[data-i="12"]');
{ const b = await g('d.board'); check('checkers double jump takes both pieces', b[33] === 0 && b[19] === 0 && b[12] === 1 && (await g('d.turn')) === -1); }
await g(`d.setBoard(${JSON.stringify(B({ 10: 1, 17: -1 }))}, 1)`);
await page.click('.ck-sq[data-i="10"]'); await page.click('.ck-sq[data-i="1"]');
check('checkers man crowned on the far row', (await g('d.board'))[1] === 2);
await g(`d.setBoard(${JSON.stringify(B({ 46: 1, 37: -1 }))}, 1)`);
await page.click('.ck-sq[data-i="46"]'); await page.click('.ck-sq[data-i="28"]');
check('checkers taking the last piece wins', await waitFor(async () => (await overlayTitle()) === 'PINK WINS!', 2000) && (await txt('#hud-score')) === 'P:1 C:0 D:0', await overlayTitle());
await page.click('.overlay-btn');
await g('d.setQuiet(79)'); await g('d.playFirst()');
check('checkers 40-move draw rule', await waitFor(async () => (await overlayTitle()) === "IT'S A DRAW", 2000), await overlayTitle());
await page.click('.overlay-btn');
await page.click('[data-mode="hard"]');
await g('d.setDelay(0)');
if ((await g('d.turn')) === -1) await waitFor(async () => (await g('d.turn')) === 1, 4000);
{
  const m = await g('d.moves[0]');
  await page.click(`.ck-sq[data-i="${m.from}"]`); await page.click(`.ck-sq[data-i="${m.path[0]}"]`);
  check('checkers hard computer answers', await waitFor(async () => (await g('d.turn')) === 1 && (await g('d.moves.length')) > 0, 4000) && /^W\d+ L\d+ D\d+$/.test(await txt('#hud-score')), await txt('#game-status'));
}
await restart();
check('checkers restart', (await g('d.board')).filter(v => v).length === 24 && !(await g('d.over')));
fit = await fitsPhone('checkers', '.ck-board');
check('checkers fits a phone', fit.ok, fit.why);

// ---------- SUDOKU ----------
await page.goto(BASE + '#/', { waitUntil: 'networkidle0' });
await open('sudoku');
{
  const today = await g('d.today');
  const want = SUDOKU.easy[((today % SUDOKU.easy.length) + SUDOKU.easy.length) % SUDOKU.easy.length];
  const got = (await g('d.givens')).map(v => v || '.').join('');
  check("sudoku daily easy is today's bank puzzle", got === want && (await txt('#game-status')).startsWith('Daily #') && (await txt('#hud-hi-label')) === 'HI EASY');
}
const suEmpty = await g('d.givens.findIndex(v => !v)');
const suRight = await g(`d.solution[${suEmpty}]`);
const suWrong = suRight === 9 ? 1 : suRight + 1;
await page.click(`.su-cell[data-i="${suEmpty}"]`);
await page.click(`.su-num[data-d="${suWrong}"]`);
check('sudoku pad places a digit', (await g(`d.values[${suEmpty}]`)) === suWrong);
check('sudoku mistakes hidden when off', !(await page.$eval(`.su-cell[data-i="${suEmpty}"]`, e => e.classList.contains('wrong'))));
await page.click('[data-tool="mistakes"]');
check('sudoku MISTAKES ON shows it in red', await page.$eval(`.su-cell[data-i="${suEmpty}"]`, e => e.classList.contains('wrong')) && (await txt('[data-tool="mistakes"]')) === 'MISTAKES ON');
await page.click('[data-tool="mistakes"]');
await page.click('[data-tool="undo"]');
check('sudoku undo', (await g(`d.values[${suEmpty}]`)) === 0);
await page.click('[data-tool="pencil"]');
await page.keyboard.press('Digit2'); await page.keyboard.press('Digit7');
check('sudoku pencil marks', (await g(`d.notes[${suEmpty}]`)) === ((1 << 2) | (1 << 7)) && (await page.$$eval(`.su-cell[data-i="${suEmpty}"] .su-notes i`, e => e.map(x => x.textContent).join(''))) === '27');
await page.click('[data-tool="pencil"]');
await page.keyboard.press('ArrowRight');
check('sudoku arrow keys move', (await g('d.cur')) === (suEmpty % 9 === 8 ? suEmpty - 8 : suEmpty + 1));
const suLast = await g('d.nearlySolve()');
await page.click(`.su-cell[data-i="${suLast}"]`);
await page.keyboard.press('Digit' + (await g(`d.solution[${suLast}]`)));
check('sudoku solved overlay', await waitFor(async () => (await overlayTitle()) === 'SOLVED!', 2000), await overlayTitle());
check('sudoku best time saved + daily tick', /^\d+:\d\d$/.test(await txt('#hud-hi') || '') && (await txt('[data-level="easy"] .su-tick')).includes('✓'), await txt('#hud-hi'));
await page.reload({ waitUntil: 'networkidle0' }); await waitFor(() => page.evaluate(() => !!window.__emGame));
check("sudoku remembers today's solved daily", (await g('d.done')) && (await txt('#game-status')).startsWith("Solved today's"), await txt('#game-status'));
await page.click('[data-mode="practice"]');
check('sudoku practice deals another puzzle', (await g('d.mode')) === 'practice' && !(await g('d.done')) && (await txt('#game-status')).startsWith('Practice'));
await page.click('[data-level="hard"]');
check('sudoku hard', (await txt('#hud-hi-label')) === 'HI HARD' && (await g('d.givens')).filter(Boolean).length <= 28);
await restart();
check('sudoku restart', (await g('d.history')) === 0 && !(await g('d.done')));
await page.click('[data-mode="daily"]'); await page.click('[data-level="easy"]');
fit = await fitsPhone('sudoku', '.su-grid');
check('sudoku grid fits a phone', fit.ok, fit.why);
fit = await fitsPhone('sudoku', '.su-pad');
check('sudoku number pad fits a phone', fit.ok, fit.why);

// ---------- VOLLEY ----------
await page.goto(BASE + '#/', { waitUntil: 'networkidle0' });
await open('volley');
check('volley waits to serve', (await g('d.state')) === 'ready' && (await txt('#hud-score')) === '0 - 0');
await page.keyboard.press('Space');
check('volley Space serves', (await g('d.state')) === 'running');
await g('d.aimPastCpu()');
check('volley ball past the computer scores', await waitFor(async () => (await txt('#hud-score')) === '1 - 0', 3000), await txt('#hud-score'));
{
  await sleep(900);
  const r0 = await g('d.rally');
  await g('d.aimAtYou()');
  check('volley your paddle returns the ball', await waitFor(async () => (await g('d.rally')) > r0 && (await g('d.ball.vx')) > 0, 2000));
}
{
  const y0 = await g('d.you');
  const r = await page.$eval('canvas', e => { const b = e.getBoundingClientRect(); return [b.left + 40, b.top + 8]; });
  await page.mouse.move(r[0], r[1] + 20); await page.mouse.move(r[0], r[1]);
  await sleep(300);
  check('volley mouse moves your paddle', (await g('d.you')) < y0, `${y0} -> ${await g('d.you')}`);
}
await g('d.setScore(6, 2)'); await g('d.aimPastCpu()');
check('volley first to 7 wins', await waitFor(async () => (await overlayTitle()) === 'YOU WIN!', 3000), await overlayTitle());
check('volley record saved', (await g('d.records.medium.w')) === 1 && (await txt('.vo-record')).includes('1 WON'), await txt('.vo-record'));
await page.click('.overlay-btn');
await page.click('[data-level="hard"]');
check('volley hard level', (await g('d.level')) === 'hard' && (await txt('.vo-record')).startsWith('HARD RECORD'));
await restart();
check('volley restart', (await g('d.state')) === 'ready' && (await txt('#hud-score')) === '0 - 0');
fit = await fitsPhone('volley', '.vo-wrap');
check('volley fits a phone', fit.ok, fit.why);
await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
await page.goto(BASE + '#/', { waitUntil: 'networkidle0' }); await open('volley');
{
  const r = await page.$eval('canvas', e => { e.scrollIntoView({ block: 'center' }); const b = e.getBoundingClientRect(); return [b.left + 30, b.top + b.height / 2, b.height]; });
  await page.touchscreen.touchStart(r[0], r[1]);
  check('volley tap serves on a phone', (await g('d.state')) === 'running');
  const y0 = await g('d.you');
  await page.touchscreen.touchMove(r[0], r[1] + r[2] * 0.3); await page.touchscreen.touchMove(r[0], r[1] + r[2] * 0.45);
  await sleep(250);
  await page.touchscreen.touchEnd();
  check('volley finger drag moves your paddle', (await g('d.you')) > y0, `${y0} -> ${await g('d.you')}`);
}
await page.setViewport({ width: 1280, height: 900 });

// ---------- SAME BRAIN / ODDBALL (no answers sent from this page) ----------
{
  const { dailyIds, dayNumber } = await import('../src/crowd/schedule.js');
  const { BY_ID } = await import('../src/crowd/bank.js');
  const today = dayNumber();
  const want = dailyIds(today);
  await open('same-brain');
  check(`same brain daily is today's ${want.same.length} prompts`, JSON.stringify(await g('d.state.ids')) === JSON.stringify(want.same) && (await txt('.cw-intro .cw-big')) === `DAILY #${today + 1}`, await txt('.cw-intro .cw-big'));
  await g('d.setMode("split")');
  check(`split mind daily is today's ${want.split.length} prompts`, JSON.stringify(await g('d.state.ids')) === JSON.stringify(want.split));
  await g('d.start()');
  const sp0 = BY_ID.get(want.split[0]);
  await g(`d.type(${JSON.stringify(sp0.top[0])}, 'common')`);
  const same = await g(`d.type(${JSON.stringify(sp0.top[0])}, 'rare')`);
  check('split mind: two boxes, and the rare answer must differ', (await page.$$eval('.cw-field', (e) => e.length)) === 2 && same.why === 'same answer' && (await txt('[data-field="rare"] .cw-say')) === 'ALREADY USED. PICK ANOTHER.');
  await g('d.setMode("practice")');
  const pr = await g('d.state.ids');
  const soon = new Set();
  for (let d = today; d < today + 60; d++) for (const id of Object.values(dailyIds(d)).flat()) soon.add(id);
  check('practice deals 6 prompts, none due as a daily in the next 60 days', pr.length === 6 && !pr.some((id) => soon.has(id)), pr.join(' '));
  await page.click('.cw-start');
  const p0 = BY_ID.get(pr[0]);
  check('prompt shows with a 30 s timer and x1.0', (await txt('.cw-prompt')) === p0.text && (await txt('.cw-meta')).includes('x1.0'));
  await page.type('#cw-in-answer', 'qwxz not a thing'); await page.keyboard.press('Enter');
  check('an answer not on the list is refused, keep trying', (await txt('.cw-say')) === 'NOT ON THE LIST. TRY ANOTHER.' && (await g('d.state.i')) === 0);
  await page.$eval('#cw-in-answer', (e) => { e.value = ''; });
  const typed = p0.variants[p0.top[0]].at(-1).toUpperCase() + 's';
  await page.type('#cw-in-answer', typed); await page.keyboard.press('Enter');
  check('spelling variants and plurals count as the answer', (await g('d.state.answers[0].answer')) === p0.top[0], `${typed} -> ${await g('d.state.answers[0].answer')}`);
  await waitFor(async () => (await g('d.state.i')) === 1, 3000);
  check('a locked answer moves to the next prompt (x1.1)', (await g('d.state.i')) === 1 && (await txt('.cw-meta')).includes('x1.1'));
  await g('d.expire()');
  check('time running out moves on with no answer', (await g('d.state.i')) === 2 && !(await g('d.state.answers[1].answer')));
  for (let i = 2; i < pr.length; i++) {
    const p = BY_ID.get(pr[i]);
    await g(`d.type(${JSON.stringify(i % 2 ? p.top[3] : p.answers.at(-1))})`);
    await waitFor(async () => (await g('d.state.i')) > i || (await g('d.state.phase')) === 'done', 3000);
  }
  await waitFor(async () => !!(await page.$('.cw-results')), 15000);
  const res = await g('d.results');
  check('#1 answer scores 100', res[0].result.tier.key === 'top1' && res[0].result.points === 100, JSON.stringify(res[0].result.tier));
  check('missed prompt scores 0', res[1].result.points === 0);
  check('later prompts are worth more (x1.3 on prompt 4)', res[3].result.points === Math.round(res[3].result.tier.points * 1.3), JSON.stringify(res[3].result));
  check('score = sum of prompts', (await g('d.state.total')) === res.reduce((n, r) => n + r.result.points, 0) && Number(await txt('#hud-score')) === (await g('d.state.total')));
  check('the board flips in: 10 tiles, your answer marked', (await page.$$eval('.sb-row', (e) => e.length)) === 10 && (await page.$$eval('.sb-row.mine', (e) => e.length)) === 1);
  await page.click('.cw-next');
  check('result viewer steps through prompts', (await txt('.cw-detail .cw-prompt')) === BY_ID.get(pr[1]).text);
  const share = await g('d.shareText()');
  check('share is an emoji-free pixel grid', /^em\.million\. SAME BRAIN practice\n\d+ points\n([█· ]+\n){5}http/.test(share) && !/\p{Extended_Pictographic}/u.test(share), share);
  fit = await fitsPhone('same-brain', '.cw-card');
  check('same brain fits a phone', fit.ok, fit.why);
  await open('oddball');
  check(`oddball daily is today's ${want.odd.length} prompts`, JSON.stringify(await g('d.state.ids')) === JSON.stringify(want.odd));
  await g('d.setMode("practice")'); await g('d.start()');
  const op = await g('d.state.ids');
  check('oddball practice deals 5 prompts, none due as a daily soon', op.length === 5 && !op.some((id) => soon.has(id)), op.join(' '));
  for (let i = 0; i < op.length; i++) {
    const p = BY_ID.get(op[i]);
    await g(`d.type(${JSON.stringify(i ? p.answers.at(-1) : p.top[0])})`);
    await waitFor(async () => (await g('d.state.i')) > i || (await g('d.state.phase')) === 'done', 3000);
  }
  await waitFor(async () => !!(await page.$('.cw-results')), 15000);
  const ores = await g('d.results');
  check('oddball: the #1 answer is Basic, a rare one climbs higher', ores[0].result.level.key === 'basic' && ores[1].result.index >= 3, `${ores[0].result.level.key} / ${ores[1].result.level?.key}`);
  check('oddball radar lights rings up to the level', (await page.$$eval('.ob-radar .ring.lit', (e) => e.length)) === 1 && !!(await page.$('.ob-ladder li.at')));
  check('oddball share grid', /^em\.million\. ODDBALL practice\n\d+ points\n([█· ]+\n){6}http/.test(await g('d.shareText()')));
  fit = await fitsPhone('oddball', '.cw-card');
  check('oddball fits a phone', fit.ok, fit.why);
}

// ---------- PORTAL ----------
await page.goto(BASE + '#/', { waitUntil: 'networkidle0' });
check(`portal ${games.length} cards`, (await page.$$eval('.card', e => e.length)) === games.length);
{
  const meta = await page.$eval('meta[name="description"]', e => e.content);
  const html = await (await fetch(BASE)).text(); // as served, before the app replaces <main>
  check(`homepage description lists all ${games.length} games`, games.every((x) => meta.includes(x.title)) && meta.includes(`${games.length} little`), meta);
  check('no-JavaScript fallback lists every game', games.every((x) => html.includes(`<strong>${x.title}</strong>`)));
  check('footer privacy note', (await txt('.site-footer')).includes(games.some((x) => x.online) ? 'online rooms' : 'scores live only in this browser'), await txt('.site-footer'));
}
check('portal card shows hi-score', (await page.$$eval('.card-hi', e => e.map(x => x.textContent).join('|'))).includes('000010'));
await page.type('#search', 'mine');
check('portal search', (await page.$$eval('.card-title', e => e.map(x => x.textContent))).join() === 'Minesweeper');
await page.$eval('#search', e => { e.value = ''; e.dispatchEvent(new Event('input')); });
for (const cat of categories) {
  await page.click(`[data-tab="${cat}"]`);
  const want = games.filter((x) => x.category === cat).map((x) => x.title).join();
  const got = (await page.$$eval('.card-title', e => e.map(x => x.textContent))).join();
  check(`portal ${cat} tab`, got === want, got);
}
await page.click('[data-tab="All"]');
for (const [q, want] of [['trail', 'Wordtrail'], ['groups', 'Grouped'], ['rocks', 'Rockblast'], ['klondike', 'Solitaire'], ['falling', 'Stackfall'], ['kings', 'Checkers'], ['paddle', 'Volley']]) {
  await page.$eval('#search', (e, q) => { e.value = q; e.dispatchEvent(new Event('input')); }, q);
  const got = (await page.$$eval('.card-title', e => e.map(x => x.textContent))).join();
  check(`portal search "${q}"`, got === want, got);
}
await page.$eval('#search', e => { e.value = ''; e.dispatchEvent(new Event('input')); });
await page.click('[data-tab="All"]');
await page.click('[data-fav="memory"]');
check('portal favorite pins to top', (await page.$eval('.card-title', e => e.textContent)) === 'Memory Match');
await page.reload({ waitUntil: 'networkidle0' });
check('portal favorite persists', (await page.$eval('.card-title', e => e.textContent)) === 'Memory Match' && !!(await page.$('.card .fav-mark')));
await page.click('#sound-toggle');
await page.reload({ waitUntil: 'networkidle0' });
check('mute remembered', (await txt('#sound-toggle')) === 'SOUND: OFF');
await page.click('.card-link');
check('card opens game', (await page.url()).includes('#/play/memory'));
await page.click('.back-btn');
await sleep(200);
check('back to portal', !!(await page.$('.hero')));

// ---------- THEMES (light / dark / auto, CRT effects) ----------
{
  const LIGHT_BG = 'rgb(243, 234, 216)';
  const DARK_BG = 'rgb(7, 6, 15)';
  const attrs = (p) => p.evaluate(() => ({ theme: document.documentElement.dataset.theme, setting: document.documentElement.dataset.themeSetting, crt: document.documentElement.dataset.crt, bg: getComputedStyle(document.body).backgroundColor, meta: [...document.querySelectorAll('meta[name="theme-color"]')].map((m) => m.content).join(',') }));
  // A fresh page per case: its saved settings and device preferences are set before any script runs.
  async function fresh({ theme, crt, scheme, motion, blockApp = false, route = '#/' } = {}) {
    const p = await browser.newPage();
    const pe = [];
    p.on('pageerror', (e) => pe.push(e.message));
    p.on('console', (m) => { if (m.type() === 'error' && !(blockApp && /Failed to load|net::ERR_FAILED/.test(m.text()))) pe.push(m.text()); });
    await p.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: scheme || 'no-preference' }, { name: 'prefers-reduced-motion', value: motion || 'no-preference' }]);
    await p.evaluateOnNewDocument((t, c) => {
      if (sessionStorage.getItem('seeded')) return; // seed once: reloads must keep what the page saved
      sessionStorage.setItem('seeded', '1');
      localStorage.clear();
      if (t) localStorage.setItem('em.million.theme', JSON.stringify(t));
      if (c) localStorage.setItem('em.million.crt', JSON.stringify(c));
    }, theme || null, crt || null);
    if (blockApp) {
      // Without the app's own code, only the <head> script can have set the theme.
      await p.setRequestInterception(true);
      p.on('request', (r) => (/\/src\/main\.js|\/assets\/index-.*\.js/.test(r.url()) ? r.abort() : r.continue()));
    }
    await p.goto(BASE + route, { waitUntil: 'networkidle0' });
    return { p, pe };
  }

  // Applied before the first paint, by the <head> script alone (app code blocked).
  // In dev the CSS arrives with the app's code, so this checks the attributes;
  // npm run livetest checks the painted colors on the built site.
  for (const t of ['light', 'dark']) {
    const { p } = await fresh({ theme: t, blockApp: true });
    const a = await attrs(p);
    check(`theme: saved ${t} applies before the app loads (no flash)`, a.theme === t && a.setting === t && a.crt === (t === 'light' ? 'soft' : 'on') && a.meta === (t === 'light' ? '#f3ead8,#f3ead8' : '#07060f,#07060f') && !(await p.evaluate(() => !!document.querySelector('.hero'))), JSON.stringify(a));
    await p.close();
  }
  // Auto follows the device; CRT effects default to Soft in light, On in dark, Off with reduced motion.
  for (const [scheme, want] of [['light', 'light'], ['dark', 'dark']]) {
    const { p } = await fresh({ scheme });
    const a = await attrs(p);
    check(`theme: auto follows a ${scheme} device`, a.setting === 'auto' && a.theme === want && a.crt === (want === 'light' ? 'soft' : 'on') && a.meta === '#07060f,#f3ead8', JSON.stringify(a));
    await p.close();
  }
  {
    const { p } = await fresh({ scheme: 'dark', motion: 'reduce' });
    const a = await attrs(p);
    const fx = await p.evaluate(() => ({ scan: getComputedStyle(document.body, '::after').display, blink: getComputedStyle(document.querySelector('.hero-logo .logo-dot')).animationName }));
    check('theme: reduced motion defaults CRT effects to OFF (no scanlines or blinking)', a.crt === 'off' && fx.scan === 'none' && fx.blink === 'none', JSON.stringify({ ...a, ...fx }));
    await p.close();
  }
  // The toggles: Auto → Light → Dark, remembered; CRT On → Soft → Off, remembered and independent.
  {
    const { p, pe } = await fresh({ scheme: 'dark' });
    const label = (sel) => p.$eval(sel, (b) => [...b.querySelectorAll('.tool-label > [class^="l-"]')].filter((e) => e.offsetParent).map((e) => e.textContent).join());
    const seen = [];
    for (let i = 0; i < 3; i++) { seen.push(`${(await attrs(p)).theme}/${await label('#theme-toggle')}`); await p.click('#theme-toggle'); await sleep(50); }
    check('theme toggle cycles AUTO → LIGHT → DARK', seen.join(' ') === 'dark/AUTO light/LIGHT dark/DARK', seen.join(' '));
    await p.click('#theme-toggle'); // AUTO → LIGHT
    await p.reload({ waitUntil: 'networkidle0' });
    const a = await attrs(p);
    check('theme choice remembered, theme-color follows it', a.setting === 'light' && a.theme === 'light' && a.meta === '#f3ead8,#f3ead8', JSON.stringify(a));
    const crts = [];
    for (let i = 0; i < 3; i++) { crts.push(`${(await attrs(p)).crt}/${await label('#crt-toggle')}`); await p.click('#crt-toggle'); await sleep(50); }
    check('CRT toggle cycles SOFT → OFF → ON from the light default', crts.join(' ') === 'soft/SOFT off/OFF on/ON', crts.join(' '));
    await p.click('#crt-toggle'); // SOFT → OFF
    await p.reload({ waitUntil: 'networkidle0' });
    const fx = await p.evaluate(() => ({ crt: document.documentElement.dataset.crt, scan: getComputedStyle(document.body, '::after').display, blink: getComputedStyle(document.querySelector('.hero-logo .logo-dot')).animationName, glow: getComputedStyle(document.querySelector('.hero-logo')).textShadow }));
    check('CRT OFF remembered: no scanlines, blinking or glow', fx.crt === 'off' && fx.scan === 'none' && fx.blink === 'none' && (fx.glow.match(/[1-9]\d*px/g) || []).join() === '4px', JSON.stringify(fx)); // only the legibility halo is left
    await p.click('#theme-toggle'); // light → dark: CRT stays as chosen
    check('CRT choice is independent of the theme', (await attrs(p)).crt === 'off' && (await attrs(p)).theme === 'dark');
    // Hero flower: ink with no glow layer in light mode, redrawn on a switch.
    await p.click('#theme-toggle'); await p.click('#theme-toggle'); await sleep(100); // dark → auto(dark) → light
    const fl = await p.evaluate(() => [...document.querySelectorAll('.text-flower canvas')].map((c) => getComputedStyle(c).display));
    check('hero flower: light mode drops the glow layer', fl.length === 3 && fl[2] === 'none', fl.join());
    // A canvas game repaints in the new theme's colors when the theme changes mid-game.
    await p.goto(BASE + '#/play/snake', { waitUntil: 'networkidle0' });
    await waitFor(() => p.evaluate(() => !!window.__emGame));
    const px = () => p.evaluate(() => [...document.querySelector('canvas').getContext('2d').getImageData(21, 1, 1, 1).data].slice(0, 3).join(','));
    const before = await px();
    await p.click('#theme-toggle'); await sleep(100); // light → dark
    const after = await px();
    check('canvas games repaint on a theme switch (snake)', before === '253,249,240' && after === '5,4,11', `${before} → ${after}`);
    check('theme toggles: no page errors', pe.length === 0, pe.join(' | '));
    await p.close();
  }
  // Every page in both themes, CRT on and off: loads with zero console errors.
  for (const theme of ['light', 'dark']) {
    for (const crt of ['on', 'off']) {
      const { p, pe } = await fresh({ theme, crt });
      for (const route of ['#/', '#/no-such-page', ...games.map((x) => `#/play/${x.id}`)]) {
        await p.goto(BASE + route, { waitUntil: 'networkidle0' });
        await sleep(250);
        if ((await attrs(p)).theme !== theme) pe.push(`${route}: theme ${(await attrs(p)).theme}`);
      }
      check(`every page loads in ${theme} theme, CRT ${crt}, with no console errors (${games.length + 2} pages)`, pe.length === 0, pe.join(' | '));
      await p.close();
    }
  }
  // The static 404 page (served for unknown paths) follows the saved theme too.
  for (const theme of ['light', 'dark']) {
    const { p, pe } = await fresh({ theme, route: '404.html' });
    const a = await attrs(p);
    check(`static 404 page in ${theme} theme`, a.theme === theme && a.bg === (theme === 'light' ? LIGHT_BG : DARK_BG) && pe.length === 0, JSON.stringify(a) + pe.join(' | '));
    await p.close();
  }
}


// ---------- ONLINE (live, two devices) ----------
// Two separate browser profiles = two anonymous players. Runs against the real
// Supabase project when .env has VITE_SUPABASE_URL / VITE_SUPABASE_KEY.
const ENV = (() => { try { return Object.fromEntries(readFileSync(new URL('../.env', import.meta.url), 'utf8').split('\n').filter((l) => /^\w+=/.test(l)).map((l) => l.split(/=(.*)/s).slice(0, 2))); } catch { return {}; } })();
if (ENV.VITE_SUPABASE_URL && ENV.VITE_SUPABASE_KEY) {
  // Each player is its own browser with a saved profile, so the anonymous
  // sign-in is reused run after run (Supabase allows 30 new ones an hour).
  const extra = [];
  const mkPlayer = async (name) => {
    const br = await puppeteer.launch({ executablePath: CHROME, headless: 'new', userDataDir: new URL(`../node_modules/.cache/playtest-${name}`, import.meta.url).pathname });
    extra.push(br);
    const p = (await br.pages())[0] || (await br.newPage());
    await p.setViewport({ width: 1100, height: 900 });
    p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errs.push(`[${name} ${m.type()}] ${m.text()}`); });
    p.on('pageerror', (e) => errs.push(`${name} pageerror: ${e.message}`));
    return p;
  };
  const A = await mkPlayer('A');
  const B = await mkPlayer('B');
  const gd = (p, e) => p.evaluate(`(() => { const d = window.__emGame && window.__emGame.debug; return ${e}; })()`);
  const ttl = (p) => p.$eval('.overlay:not([hidden]) .overlay-title', (e) => e.textContent).catch(() => null);
  const until = async (fn, ms = 12000) => { const t = Date.now(); while (Date.now() - t < ms) { try { if (await fn()) return true; } catch { /* page busy */ } await sleep(150); } return false; };
  const openOn = async (p, id) => { await p.goto(BASE + '#/play/' + id, { waitUntil: 'networkidle0' }); await until(() => p.evaluate(() => !!window.__emGame && window.__emGame.debug?.loaded !== false)); };
  // A makes a room from the ONLINE button, B opens the link and joins
  async function pair(id, button) {
    await openOn(A, id);
    await A.click(button);
    await until(async () => (await ttl(A)) === 'PLAY ONLINE');
    await A.click('.overlay [data-on="0"]');
    const ok = await until(async () => !!(await A.$('.on-link')), 15000);
    const link = ok ? await A.$eval('.on-link', (e) => e.value) : null;
    if (!link) return false;
    await B.goto(link, { waitUntil: 'networkidle0' });
    await until(async () => (await ttl(B)) === 'JOIN ROOM');
    await B.click('.overlay [data-on="0"]');
    return until(async () => (await gd(A, 'd.online.started')) && (await gd(B, 'd.online.started')));
  }
  const both = async (title1, title2, a, b) => until(async () => (await ttl(a)) === title1 && (await ttl(b)) === title2);
  const rematch = async () => { await A.click('.overlay [data-on="0"]'); await B.click('.overlay [data-on="0"]'); };

  // Tic-Tac-Toe: full game, rematch (first move swaps), refresh mid-game
  check('online: tic-tac-toe room made and joined from the link', await pair('tic-tac-toe', '[data-mode="online"]'));
  check('online: both see each other connected', await until(async () => (await A.$eval('.on-dot', (e) => e.textContent)) === 'CONNECTED' && (await B.$eval('.on-dot', (e) => e.textContent)) === 'CONNECTED'));
  {
    const markA = await gd(A, 'd.mine');
    const X = markA === 'X' ? A : B, O = markA === 'X' ? B : A;
    check('online: one X, one O', ['X', 'O'].includes(markA) && (await gd(B, 'd.mine')) !== markA);
    check('online: not your turn = board locked', await O.$eval('.tt-cell[data-i="4"]', (e) => e.disabled));
    for (const [p, i] of [[X, 0], [O, 3], [X, 1], [O, 4], [X, 2]]) {
      await until(async () => !(await p.$eval(`.tt-cell[data-i="${i}"]`, (e) => e.disabled)));
      await p.click(`.tt-cell[data-i="${i}"]`);
    }
    check('online: tic-tac-toe win on one device, loss on the other', await both('YOU WIN!', 'FRIEND WINS', X, O), `${await ttl(X)} / ${await ttl(O)}`);
    check('online: boards match', JSON.stringify(await gd(A, 'd.board')) === JSON.stringify(await gd(B, 'd.board')));
    await rematch();
    check('online: rematch starts round 2 and swaps who is X', await until(async () => (await gd(A, 'd.online.round')) === 2 && (await gd(B, 'd.online.round')) === 2 && (await gd(A, 'd.mine')) !== markA));
    const X2 = (await gd(A, 'd.mine')) === 'X' ? A : B, O2 = X2 === A ? B : A;
    await until(async () => !(await X2.$eval('.tt-cell[data-i="4"]', (e) => e.disabled))); await X2.click('.tt-cell[data-i="4"]');
    await until(async () => !(await O2.$eval('.tt-cell[data-i="0"]', (e) => e.disabled))); await O2.click('.tt-cell[data-i="0"]');
    await until(async () => (await gd(X2, 'd.board'))[0] === 'O');
    await A.reload({ waitUntil: 'networkidle0' });
    check('online: refresh reconnects with the board restored', await until(async () => (await gd(A, 'd.online.started')) && JSON.stringify(await gd(A, 'd.board')) === JSON.stringify(await gd(B, 'd.board'))), JSON.stringify(await gd(A, 'd.board')));
    await until(async () => !(await X2.$eval('.tt-cell[data-i="8"]', (e) => e.disabled))); await X2.click('.tt-cell[data-i="8"]');
    check('online: moves still flow after the refresh', await until(async () => (await gd(O2, 'd.board'))[8] === 'X'));
  }
  await B.goto(BASE + '#/', { waitUntil: 'networkidle0' });
  check('online: friend leaving shows FRIEND LEFT', await until(async () => (await ttl(A)) === 'FRIEND LEFT'), await ttl(A));
  await A.click('.overlay [data-on="1"]');
  check('online: PLAY ON THIS DEVICE goes back to the computer', !(await gd(A, 'd.online.active')) && (await gd(A, 'd.mode')) !== 'online' && !A.url().match(/\/[A-Z2-9]{8}$/));

  // Connect Four: first player stacks column 0 four times
  check('online: connect four paired', await pair('connect-four', '[data-level="online"]'));
  {
    const F = (await gd(A, 'd.turn')) === 1 ? A : B, S = F === A ? B : A;
    for (const [p, c] of [[F, 0], [S, 1], [F, 0], [S, 1], [F, 0], [S, 1], [F, 0]]) {
      await until(async () => !(await p.$eval(`.c4-colbtn[data-col="${c}"]`, (e) => e.disabled)));
      await p.click(`.c4-colbtn[data-col="${c}"]`);
    }
    check('online: connect four win / loss', await both('YOU WIN!', 'FRIEND WINS', F, S), `${await ttl(F)} / ${await ttl(S)}`);
    const flip = (b) => b.map((v) => (v === 1 ? 2 : v === 2 ? 1 : 0));
    check('online: each sees own discs blue', JSON.stringify(await gd(F, 'd.board')) === JSON.stringify(flip(await gd(S, 'd.board'))));
    await A.click('.overlay [data-on="1"]');
  }

  // Chess: the quickest mate, played through the board handler
  check('online: chess paired', await pair('chess', '[data-level="online"]'));
  {
    const Wt = (await gd(A, 'd.player')) === 'w' ? A : B, Bk = Wt === A ? B : A;
    check('online: one white, one black (board turned for black)', (await gd(Bk, 'd.player')) === 'b' && (await Bk.$eval('.ch-coords', (e) => e.textContent.trim()[0])) !== (await Wt.$eval('.ch-coords', (e) => e.textContent.trim()[0])));
    for (const [p, from, to] of [[Wt, 'f2', 'f3'], [Bk, 'e7', 'e5'], [Wt, 'g2', 'g4'], [Bk, 'd8', 'h4']]) {
      await until(async () => (await gd(p, 'd.chess.turn()')) === (await gd(p, 'd.player')));
      await gd(p, `(d.onSquare('${from}'), d.onSquare('${to}'), 1)`);
    }
    check('online: chess checkmate seen by both', await both('CHECKMATE! YOU WIN', 'CHECKMATE', Bk, Wt), `${await ttl(Bk)} / ${await ttl(Wt)}`);
    check('online: same position on both', (await gd(A, 'd.chess.fen()')) === (await gd(B, 'd.chess.fen()')));
    await A.click('.overlay [data-on="1"]');
  }

  // Checkers: real taps, flipped board for cyan, and a rule-breaking move is refused
  check('online: checkers paired', await pair('checkers', '[data-mode="online"]'));
  {
    const P = (await gd(A, 'd.mySide')) === 1 ? A : B, C = P === A ? B : A;
    check('online: cyan player sees the board turned', await C.$eval('.ck-board', (e) => e.classList.contains('flip')) && !(await P.$eval('.ck-board', (e) => e.classList.contains('flip'))));
    for (const p of [P, C, P]) {
      await until(async () => (await gd(p, 'd.turn')) === (await gd(p, 'd.mySide')) && (await gd(p, 'd.moves.length')) > 0);
      const m = await gd(p, 'd.moves[0]');
      await p.click(`.ck-sq[data-i="${m.from}"]`);
      for (const sq of m.path) await p.click(`.ck-sq[data-i="${sq}"]`);
    }
    check('online: checkers boards match after 3 moves', await until(async () => JSON.stringify(await gd(A, 'd.board')) === JSON.stringify(await gd(B, 'd.board')) && (await gd(A, 'd.turn')) === -1));
    // cyan's turn: send a well-formed but illegal move straight to the database
    await C.evaluate(async () => { const n = await import('/src/online/net.js'); const o = window.__emGame.debug.online; await n.makeMove(o.code, o.round, o.seq, '1-26'); });
    check('online: a rule-breaking move stops the game on the other device', await until(async () => (await ttl(P)) === 'GAME STOPPED'), await ttl(P));
    await P.click('.overlay [data-on="1"]');
  }

  // Volley: paddles sync live, misses score on both screens, first to 7
  check('online: volley paired', await pair('volley', '[data-level="online"]'));
  {
    const H = (await gd(A, 'd.amHost')) ? A : B, G = H === A ? B : A;
    await G.focus('canvas').catch(() => {});
    const y0 = await gd(H, 'd.cpu');
    await G.keyboard.down('ArrowUp'); await sleep(500); await G.keyboard.up('ArrowUp');
    check('online: guest paddle moves on the host screen', await until(async () => (await gd(H, 'd.cpu')) < y0 - 40, 4000), `${y0} -> ${await gd(H, 'd.cpu')}`);
    const serve = async () => until(async () => !(await gd(H, 'd.serving')) && !(await gd(G, 'd.serving')), 6000);
    await serve(); await gd(H, 'd.missMine()');
    check('online: host miss = guest point on both screens', await until(async () => (await txtOf(H, '#hud-score')) === '0 - 1' && (await txtOf(G, '#hud-score')) === '1 - 0'), `${await txtOf(H, '#hud-score')} / ${await txtOf(G, '#hud-score')}`);
    for (let k = 0; k < 7; k++) { await serve(); await gd(G, 'd.missMine()'); await until(async () => (await txtOf(H, '#hud-score')).startsWith(String(k + 1)), 5000); }
    check('online: volley first to 7, win / loss on both', await both('YOU WIN!', 'FRIEND WINS', H, G), `${await txtOf(H, '#hud-score')} ${await ttl(H)} / ${await ttl(G)}`);
    await A.click('.overlay [data-on="1"]');
  }

  // Daily word games, live: test-only prompts, so real counts are untouched.
  {
    const clearTest = (p) => p.evaluate(() => Object.keys(localStorage).filter((k) => /\.test\.daily\.|crowd\.pending/.test(k)).forEach((k) => localStorage.removeItem(k)));
    const playTest = async (p, id, mode, answers) => {
      await openOn(p, id);
      await clearTest(p);
      await gd(p, 'd.useTest()');
      await gd(p, `d.setMode(${JSON.stringify(mode)})`);
      await gd(p, 'd.start()');
      for (let i = 0; i < answers.length; i++) {
        for (const [field, a] of Object.entries(answers[i])) await gd(p, `d.type(${JSON.stringify(a)}, ${JSON.stringify(field)})`);
        await until(async () => (await gd(p, 'd.state.i')) > i || (await gd(p, 'd.state.phase')) === 'done', 4000);
      }
      await until(async () => !(await gd(p, 'd.busy')) && !!(await p.$('.cw-results')), 20000);
    };
    await playTest(A, 'oddball', 'daily', Array.from({ length: 5 }, (_, i) => ({ answer: ['zulu', 'alpha', 'yankee', 'xray', 'bravo'][i] })));
    check('online: oddball daily answers are sent', (await gd(A, 'd.state.sent')) === 'ok' && !(await gd(A, 'd.state.estimated')), String(await gd(A, 'd.state.sent')));
    check('online: oddball scores from real counts', Number.isFinite(await gd(A, 'd.state.total')) && /OTHER PLAYER/.test(await txtOf(A, '.cw-src')), await txtOf(A, '.cw-src'));
    await openOn(A, 'oddball'); await gd(A, 'd.useTest()');
    check('online: a finished daily shows its results again on return', (await gd(A, 'd.state.phase')) === 'done' && await until(async () => !!(await A.$('.cw-results'))));
    await playTest(A, 'same-brain', 'split', Array.from({ length: 3 }, () => ({ common: 'alpha', rare: 'zulu' })));
    const sp = await gd(A, 'd.results');
    check('online: split mind scores a common and a rare answer', (await gd(A, 'd.state.sent')) === 'ok' && sp.every((r) => r.result.parts.common.tier && r.result.parts.rare.level), JSON.stringify(sp[0]?.result?.parts?.rare?.level));
    check('online: split mind share has 2 columns per prompt', /\n([█· ]{8}\n){6}http/.test(await gd(A, 'd.shareText()')), await gd(A, 'd.shareText()'));
    await gd(A, 'd.setMode("split")');
  }

  // Offline: Supabase unreachable. Same Brain scores from estimates;
  // Oddball says scores will update later, then scores on the next visit.
  {
    const br = await puppeteer.launch({ executablePath: CHROME, headless: 'new', userDataDir: new URL('../node_modules/.cache/playtest-offline', import.meta.url).pathname });
    extra.push(br);
    const O = (await br.pages())[0] || (await br.newPage());
    const offErrs = [];
    O.on('pageerror', (e) => offErrs.push(e.message));
    O.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|ERR_FAILED|supabase/i.test(m.text())) offErrs.push(m.text()); });
    let blocked = true;
    await O.setRequestInterception(true);
    O.on('request', (r) => (blocked && r.url().includes('.supabase.co') ? r.abort() : r.continue()));
    const playOff = async (id, mode, ans) => {
      await openOn(O, id);
      await O.evaluate(() => Object.keys(localStorage).filter((k) => /\.test\.daily\.|crowd\.pending/.test(k)).forEach((k) => localStorage.removeItem(k)));
      await gd(O, 'd.useTest()'); await gd(O, `d.setMode(${JSON.stringify(mode)})`); await gd(O, 'd.start()');
      const n = (await gd(O, 'd.state.ids')).length;
      for (let i = 0; i < n; i++) { await gd(O, `d.type(${JSON.stringify(ans)})`); await until(async () => (await gd(O, 'd.state.i')) > i || (await gd(O, 'd.state.phase')) === 'done', 4000); }
      await until(async () => !(await gd(O, 'd.busy')) && !!(await O.$('.cw-results')), 30000);
    };
    await playOff('same-brain', 'daily', 'alpha');
    check('offline: same brain still scores from the estimates', (await gd(O, 'd.state.total')) === [1, 1.1, 1.2, 1.3, 1.4, 1.5].reduce((t, m) => t + Math.round(100 * m), 0) && (await gd(O, 'd.state.estimated')) && (await txtOf(O, '#game-status')) === 'Estimates (offline)', `${await gd(O, 'd.state.total')} ${await txtOf(O, '#game-status')}`);
    await playOff('oddball', 'daily', 'zulu');
    check('offline: oddball says scores will update later', (await txtOf(O, '.cw-wait')) === 'SCORES WILL UPDATE LATER' && (await gd(O, 'd.state.total')) == null && (await txtOf(O, '#hud-score')) === '0' && /SCORE: WAITING/.test(await txtOf(O, '.cw-detail')), await txtOf(O, '.cw-detail'));
    const queued = await O.evaluate(() => JSON.parse(localStorage.getItem('em.million.crowd.pending') || '[]'));
    check('offline: answers are kept in this browser', queued.filter((q) => q.game === 'oddball').length === 5 && queued.filter((q) => q.game === 'same-brain').length === 6, `${queued.length} waiting`);
    blocked = false;
    await openOn(O, 'oddball'); await gd(O, 'd.useTest()');
    await until(async () => !(await gd(O, 'd.busy')) && Number.isFinite(await gd(O, 'd.state.total')), 30000);
    check('back online: oddball sends the answers and scores them', (await gd(O, 'd.state.sent')) === 'ok' && (await gd(O, 'd.state.total')) > 0 && !(await O.$('.cw-wait')), `${await gd(O, 'd.state.sent')} ${await gd(O, 'd.state.total')}`);
    check('back online: nothing left waiting', (await O.evaluate(() => JSON.parse(localStorage.getItem('em.million.crowd.pending') || '[]'))).length === 0);
    check('offline path: no page errors', offErrs.length === 0, offErrs.join(' | '));
  }
  for (const br of extra) await br.close();
} else {
  check('online tests skipped (no .env with Supabase values)', true);
}

// ---------- STORAGE BLOCKED ----------
const p2 = await browser.newPage();
const errs2 = [];
p2.on('pageerror', e => errs2.push(e.message));
p2.on('console', m => { if (m.type() === 'error') errs2.push(m.text()); });
await p2.evaluateOnNewDocument(() => { Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('blocked', 'SecurityError'); } }); });
await p2.goto(BASE, { waitUntil: 'networkidle0' });
await p2.click('[data-fav="snake"]');
const favOk = await p2.$eval('.card-title', e => e.textContent) === 'Snake';
await p2.goto(BASE + '#/play/2048', { waitUntil: 'networkidle0' }); await sleep(300);
check('works with storage blocked', favOk && (await p2.$$eval('.t48-tile', e => e.length)) === 16 && errs2.length === 0, errs2.join(' | '));

} catch (e) { results.push('CRASH ' + e.message); }
console.log(results.join('\n'));
console.log('\nConsole errors/warnings:', errs.length ? '\n' + errs.join('\n') : 'none');
const failed = results.filter((r) => !r.startsWith('PASS')).length;
console.log(`\n${results.length - failed}/${results.length} checks passed`);
await browser.close();
process.exit(failed || errs.length ? 1 : 0);
