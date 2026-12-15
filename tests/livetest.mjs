// Checks the DEPLOYED site with real clicks only (the full play-test needs the
// dev build's test hooks). Every page loads; then two separate browsers play
// online Tic-Tac-Toe and Volley against each other on the live database.
// Last, the light and dark themes: painted before the app's code runs (no
// flash), and every page, the static 404 included, in both.
//
//   npm run livetest                      # https://mahadhana-glitch.github.io/em-million/
//   npm run livetest -- <other base URL>
import puppeteer from 'puppeteer-core';
import { games } from '../games.js';
const BASE = (process.argv[2] || 'https://mahadhana-glitch.github.io/em-million/').replace(/\/?$/, '/');
const CHROME = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let pass = 0, fail = 0; const errs = [];
const check = (l, ok, x = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${l}${x ? '  — ' + x : ''}`); ok ? pass++ : fail++; };
const until = async (fn, ms = 15000) => { const t = Date.now(); while (Date.now() - t < ms) { try { if (await fn()) return true; } catch {} await sleep(200); } return false; };
const mk = async (name) => {
  const br = await puppeteer.launch({ executablePath: CHROME, headless: 'new', userDataDir: new URL(`../node_modules/.cache/livetest-${name}`, import.meta.url).pathname });
  const p = (await br.pages())[0];
  await p.setViewport({ width: 1100, height: 900 });
  p.on('console', (m) => { if (['error', 'warning'].includes(m.type())) errs.push(`${name}: ${m.text()}`); });
  p.on('pageerror', (e) => errs.push(`${name} pageerror: ${e.message}`));
  return { br, p };
};
const ttl = (p) => p.$eval('.overlay:not([hidden]) .overlay-title', (e) => e.textContent).catch(() => null);
const { br: brA, p: A } = await mk('A');
const { br: brB, p: B } = await mk('B');
try {
  await A.goto(BASE, { waitUntil: 'networkidle0' });
  check('home lists every game', (await A.$$eval('.card', (e) => e.length)) >= games.length, String(await A.$$eval('.card', (e) => e.length)));
  for (const g of games) {
    await A.goto(`${BASE}#/play/${g.id}`, { waitUntil: 'networkidle0' });
    const ok = await until(async () => (await A.$eval('h1, .game-title', (e) => e.textContent).catch(() => '')).length > 0 && (await A.$('#stage > *')) !== null, 8000);
    check(`${g.id} page loads`, ok);
  }
  // Word games, real typing: a practice round (sends nothing) reads live counts
  for (const [id, rowsSel] of [['same-brain', '.sb-row'], ['oddball', '.ob-radar']]) {
    await A.goto(`${BASE}#/play/${id}`, { waitUntil: 'networkidle0' });
    await A.waitForSelector('[data-mode="practice"]', { visible: true });
    await A.click('[data-mode="practice"]');
    await A.waitForSelector('.cw-start', { visible: true });
    await A.click('.cw-start');
    await A.waitForSelector('.cw-input');
    await A.type('.cw-input', 'zzqx nothing');
    await A.keyboard.press('Enter');
    const refused = await until(async () => (await A.$eval('.cw-say', (e) => e.textContent).catch(() => '')) === 'NOT ON THE LIST. TRY ANOTHER.', 3000);
    for (let i = 0; i < 12 && !(await A.$('.cw-results')); i++) {
      if (await A.$('.cw-pass')) await A.click('.cw-pass').catch(() => {});
      await sleep(150);
    }
    const done = await until(async () => !!(await A.$(rowsSel)), 20000);
    const src = await A.$eval('.cw-src', (e) => e.textContent).catch(() => '');
    check(`${id}: practice round plays and scores from live counts`, refused && done && !/OFFLINE/.test(src), src);
  }
  // Tic-Tac-Toe online, real clicks only
  async function pair(id, btn) {
    await A.goto(`${BASE}#/play/${id}`, { waitUntil: 'networkidle0' });
    await A.waitForSelector(btn, { visible: true, timeout: 10000 });
    await A.click(btn);
    await until(async () => (await ttl(A)) === 'PLAY ONLINE');
    await A.click('.overlay [data-on="0"]');
    if (!(await until(async () => !!(await A.$('.on-link'))))) return false;
    const link = await A.$eval('.on-link', (e) => e.value);
    check(`${id}: room link points at the live site`, link.startsWith(BASE + '#/play/' + id + '/'), link.replace(/[A-Z2-9]{8}$/, '<CODE>'));
    await B.goto(link, { waitUntil: 'networkidle0' });
    await until(async () => (await ttl(B)) === 'JOIN ROOM');
    await B.click('.overlay [data-on="0"]');
    return until(async () => (await A.$eval('.on-dot', (e) => e.textContent)) === 'CONNECTED' && (await B.$eval('.on-dot', (e) => e.textContent)) === 'CONNECTED' && (await ttl(A)) === null && (await ttl(B)) === null);
  }
  check('tic-tac-toe: two browsers paired on the live site', await pair('tic-tac-toe', '[data-mode="online"]'));
  const status = (p) => p.$eval('#hud-status, .status, [id*=status]', (e) => e.textContent).catch(() => '');
  await until(async () => /Your move/.test(await status(A)) || /Your move/.test(await status(B)));
  const X = /Your move \(X\)/.test(await status(A)) ? A : B, O = X === A ? B : A;
  for (const [p, i] of [[X, 0], [O, 3], [X, 1], [O, 4], [X, 2]]) {
    await until(async () => !(await p.$eval(`.tt-cell[data-i="${i}"]`, (e) => e.disabled)));
    await p.click(`.tt-cell[data-i="${i}"]`);
  }
  check('tic-tac-toe: win on one screen, loss on the other', await until(async () => (await ttl(X)) === 'YOU WIN!' && (await ttl(O)) === 'FRIEND WINS'), `${await ttl(X)} / ${await ttl(O)}`);
  await A.click('.overlay [data-on="0"]'); await B.click('.overlay [data-on="0"]');
  check('tic-tac-toe: rematch starts a fresh board on both', await until(async () => (await ttl(A)) === null && (await ttl(B)) === null && (await A.$$eval('.tt-cell svg', (e) => e.length)) === 0));
  await B.reload({ waitUntil: 'networkidle0' });
  check('tic-tac-toe: refresh reconnects', await until(async () => (await B.$eval('.on-dot', (e) => e.textContent).catch(() => '')) === 'CONNECTED' && (await ttl(B)) === null));
  await A.goto(BASE + '#/', { waitUntil: 'networkidle0' }); // back to the portal inside the site
  check('tic-tac-toe: friend leaving is shown', await until(async () => (await ttl(B)) === 'FRIEND LEFT'), await ttl(B));
  // Volley online: real-time paddles over the live channel
  check('volley: paired on the live site', await pair('volley', '[data-level="online"]'));
  await sleep(4000);
  const sc = async (p) => p.$eval('#hud-score', (e) => e.textContent.trim()).catch(() => '');
  check('volley: score shows on both', /^\d+ - \d+$/.test(await sc(A)) && /^\d+ - \d+$/.test(await sc(B)), `${await sc(A)} / ${await sc(B)}`);
  // nobody moves: the ball gets past someone, so both screens agree on a point
  check('volley: a missed ball scores on both screens, mirrored', await until(async () => { const a = await sc(A), b = await sc(B); return a !== '0 - 0' && a.split(' - ').reverse().join(' - ') === b; }, 20000), `${await sc(A)} / ${await sc(B)}`);
  await A.goto(BASE, { waitUntil: 'networkidle0' });
  await B.goto(BASE, { waitUntil: 'networkidle0' });

  // Themes on the built site. With the app's JavaScript blocked, only the
  // <head> script can paint the saved theme, so its colors prove there's no
  // flash of the wrong theme. Then every page loads in both themes.
  const BG = { light: 'rgb(243, 234, 216)', dark: 'rgb(7, 6, 15)' };
  const tb = await puppeteer.launch({ executablePath: CHROME, headless: 'new' });
  for (const theme of ['light', 'dark']) {
    for (const blockApp of [true, false]) {
      const ctx = await tb.createBrowserContext();
      const p = await ctx.newPage();
      await p.setViewport({ width: 1100, height: 900 });
      p.on('console', (m) => {
        if (!['error', 'warning'].includes(m.type())) return;
        if (blockApp && /Failed to load|ERR_FAILED/.test(m.text())) return; // the blocked app code
        if (p.url().includes('no-such-path') && /status of 404/.test(m.text())) return; // the 404 page's own status
        errs.push(`theme ${theme}: ${m.text()}`);
      });
      p.on('pageerror', (e) => errs.push(`theme ${theme} pageerror: ${e.message}`));
      await p.evaluateOnNewDocument((t) => { localStorage.setItem('em.million.theme', JSON.stringify(t)); }, theme);
      if (blockApp) {
        await p.setRequestInterception(true);
        p.on('request', (r) => (/\/assets\/index-[^/]*\.js$/.test(r.url()) ? r.abort() : r.continue()));
      }
      await p.goto(BASE, { waitUntil: 'networkidle0' });
      const look = () => p.evaluate(() => ({ theme: document.documentElement.dataset.theme, bg: getComputedStyle(document.body).backgroundColor }));
      if (blockApp) {
        const a = await look();
        check(`${theme} theme is painted before the app's code runs (no flash)`, a.theme === theme && a.bg === BG[theme] && !(await p.$('.hero')), JSON.stringify(a));
      } else {
        let bad = [];
        for (const route of ['', '#/no-such-page', ...games.map((g) => `#/play/${g.id}`)]) {
          await p.goto(BASE + route, { waitUntil: 'networkidle0' });
          const a = await look();
          if (a.theme !== theme || a.bg !== BG[theme]) bad.push(`${route || 'home'} ${JSON.stringify(a)}`);
        }
        await p.goto(BASE + 'no-such-path', { waitUntil: 'networkidle0' }); // the static 404 page
        const nf = await look();
        if (nf.theme !== theme || nf.bg !== BG[theme]) bad.push(`static 404 ${JSON.stringify(nf)}`);
        check(`every page in the ${theme} theme (${games.length + 3} pages)`, bad.length === 0, bad.join(' | '));
      }
      await ctx.close();
    }
  }
  await tb.close();
} catch (e) { check('CRASH ' + e.message, false); }
const real = errs.filter((e) => !/favicon/.test(e));
check('no console errors on the live site', real.length === 0, real.join(' | '));
await brA.close(); await brB.close();
console.log(`\n${pass}/${pass + fail} live checks passed`);
process.exit(fail ? 1 : 0);
