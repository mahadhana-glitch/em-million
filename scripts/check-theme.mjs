// npm run check:theme: the light and dark themes stay readable and consistent.
//
//   - Every text color token meets WCAG AA (4.5:1) on every surface it sits on,
//     in both themes: text, muted, headings, placeholders, the accents, and
//     each game's color (games.js `color` in dark, `light` in light).
//   - Text on a solid accent or game-color fill (--on-c, big buttons) is 4.5:1 too.
//   - Stylesheets keep colors in custom properties: a literal color is only
//     allowed where a custom property is defined (plus a short allow-list).
//   - The pre-paint script in index.html and public/404.html, src/theme.js and
//     the theme-color metas agree on the two page colors.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { games } from '../games.js';

const root = new URL('..', import.meta.url).pathname;
const read = (p) => readFileSync(join(root, p), 'utf8');
const problems = [];
const fail = (m) => problems.push(m);

// ---- color math ----
const hex2rgb = (h) => {
  let s = h.replace('#', '');
  if (s.length === 3) s = [...s].map((c) => c + c).join('');
  return [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16) / 255);
};
const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const lum = (h) => { const [r, g, b] = hex2rgb(h).map(lin); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

// ---- tokens from src/styles.css ----
const css = read('src/styles.css');
function block(selector) {
  const i = css.indexOf(`${selector} {`);
  if (i < 0) throw new Error(`no ${selector} block in src/styles.css`);
  const body = css.slice(i, css.indexOf('\n}', i));
  return Object.fromEntries([...body.matchAll(/--([a-z0-9-]+):\s*(#[0-9a-fA-F]{3,6})\b/g)].map((m) => [m[1], m[2]]));
}
const dark = block(':root');
const light = { ...dark, ...block(":root[data-theme='light']") };
const THEMES = { dark, light };

const SURFACES = ['bg', 'bg-2', 'panel', 'screen'];
const TEXT = ['text', 'muted', 'hi', 'placeholder'];
const ACCENTS = ['pink', 'cyan', 'yellow', 'green', 'rose', 'orange', 'purple', 'blue', 'red', 'lime', 'lilac', 'coral'];
const AA = 4.5;
let pairs = 0;

for (const [name, t] of Object.entries(THEMES)) {
  for (const fg of [...TEXT, ...ACCENTS]) {
    for (const bg of SURFACES) {
      pairs++;
      const r = contrast(t[fg], t[bg]);
      if (r < AA) fail(`${name}: --${fg} ${t[fg]} on --${bg} ${t[bg]} is ${r.toFixed(2)}:1 (needs ${AA})`);
    }
    if (ACCENTS.includes(fg)) {
      pairs++;
      const r = contrast(t['on-c'], t[fg]);
      if (r < AA) fail(`${name}: --on-c on --${fg} is ${r.toFixed(2)}:1 (needs ${AA})`);
    }
  }
  for (const g of games) {
    const c = name === 'light' ? g.light : g.color;
    if (!/^#[0-9a-f]{6}$/i.test(c || '')) { fail(`${g.id}: missing or bad ${name === 'light' ? 'light' : 'color'} in games.js`); continue; }
    for (const bg of SURFACES) {
      pairs++;
      const r = contrast(c, t[bg]);
      if (r < AA) fail(`${name}: ${g.id} ${c} on --${bg} ${t[bg]} is ${r.toFixed(2)}:1 (needs ${AA})`);
    }
    pairs++;
    const r = contrast(t['on-c'], c);
    if (r < AA) fail(`${name}: --on-c on ${g.id} ${c} is ${r.toFixed(2)}:1 (needs ${AA})`);
  }
}

// ---- no stray literal colors in stylesheets ----
const LITERAL = /#[0-9a-fA-F]{3,8}\b|rgba?\(\s*\d/g;
// Allowed outside custom-property definitions: masks and a white glass glare.
const ALLOW = [/mask-image: linear-gradient\(180deg, #000 78%/, /rgba\(255, 255, 255, 0\.08\)/];
function cssFiles(dir) {
  return readdirSync(join(root, dir)).flatMap((f) => {
    const p = join(dir, f);
    if (statSync(join(root, p)).isDirectory()) return cssFiles(p);
    return f.endsWith('.css') ? [p] : [];
  });
}
let sheets = 0;
for (const f of [...cssFiles('src'), ...cssFiles('games')]) {
  sheets++;
  read(f).split('\n').forEach((line, i) => {
    if (/^\s*--[a-z0-9-]+\s*:/.test(line) || /^\s*\/[*/]/.test(line) || /^\s*\*/.test(line)) return;
    if (ALLOW.some((re) => re.test(line))) return;
    const m = line.match(LITERAL);
    if (m) fail(`${f}:${i + 1}: literal color ${m[0]} (use a custom property)`);
  });
}

// ---- the pre-paint script, theme.js and the metas agree ----
const PAGE = { dark: dark.bg, light: light.bg };
const themeJs = read('src/theme.js');
for (const [k, v] of Object.entries(PAGE)) {
  if (!themeJs.includes(`${k}: '${v}'`)) fail(`src/theme.js META_COLOR.${k} should be ${v} (--bg)`);
}
for (const f of ['index.html', 'public/404.html']) {
  const html = read(f);
  if (!html.includes(`content="${PAGE.dark}" media="(prefers-color-scheme: dark)"`)) fail(`${f}: dark theme-color meta should be ${PAGE.dark}`);
  if (!html.includes(`content="${PAGE.light}" media="(prefers-color-scheme: light)"`)) fail(`${f}: light theme-color meta should be ${PAGE.light}`);
  if (!html.includes(`t === 'light' ? '${PAGE.light}' : '${PAGE.dark}'`)) fail(`${f}: the pre-paint script's theme colors should be ${PAGE.light} / ${PAGE.dark}`);
  if (!html.includes("localStorage.getItem('em.million.' + k)")) fail(`${f}: the pre-paint script should read em.million.theme / em.million.crt`);
}

if (problems.length) {
  console.error(`check:theme found ${problems.length} problem(s):\n- ${problems.join('\n- ')}`);
  process.exit(1);
}
console.log(`check:theme OK: ${pairs} color pairs meet ${AA}:1 in both themes, ${sheets} stylesheets keep colors in custom properties, page colors agree.`);
