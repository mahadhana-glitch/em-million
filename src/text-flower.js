/**
 * text-flower.js — an animated flower made of repeating text, drawn on canvas.
 *
 * Usage:
 *   import { mountTextFlower } from './text-flower.js';
 *   const flower = mountTextFlower(document.querySelector('.hero'), { word: 'peony' });
 *   // later: flower.replay()  /  flower.destroy()
 *
 * The component inserts its canvases as the FIRST child of the host element,
 * absolutely positioned behind everything else (z-index 0). Give your hero
 * content `position: relative; z-index: 1` so it sits on top.
 *
 * No dependencies. Works with plain HTML, React (call it in useEffect and
 * return flower.destroy), Vue, Svelte, etc.
 */

// ─────────────────────────────────────────────────────────────────────────────
// SETTINGS: tweak these (or pass any of them as the 2nd argument)
// ─────────────────────────────────────────────────────────────────────────────
export const SETTINGS = {
  word: 'peony',            // letters that fill the grid, repeated cell by cell
  petalColor: '#ff3d9e',    // main petal color (shades are generated from it)
  leafColor: '#3fd47a',     // main leaf / stem color
  cellSize: 9,              // grid cell size in CSS px (desktop)
  mobileCellSize: 11,       // bigger cells on phones = fewer cells to draw
  bloomDuration: 7,         // seconds from closed bud to full bloom
  petalCount: 20,           // loose drifting petals (desktop)
  mobilePetalCount: 10,     // loose petals on phones
  flowerScale: 0.3,         // flower head radius as a fraction of min(width, height)
  mobileFlowerScale: 0.46,  // ... on phones, as a fraction of width
  centerX: 0.66,            // flower head position (0–1 of the hero), desktop
  centerY: 0.42,
  mobileCenterX: 0.5,       // ... on phones
  mobileCenterY: 0.64,
  glow: 1,                  // 0 = no glow, 1 = default CRT glow, 1.5 = extra
  paper: '',                // light backgrounds: set to the page color, and shades
                            // run from faint (paper) to full ink instead of dark → bright
  backgroundText: 'rgba(255, 255, 255, 0.07)', // the dark, unlit letters ('' to hide)
  background: '#000',      // 'transparent' lets the page background show through
  mouseRepel: true,         // loose petals drift away from the cursor
  mobileBreakpoint: 720,    // below this width (px) the phone settings apply
  startOpen: false,         // true = skip the bloom and start fully open
  maxFps: 30,
  font: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
};

// ─────────────────────────────────────────────────────────────────────────────

const TAU = Math.PI * 2;
const PETAL_SHADES = 14;
const LEAF_SHADES = 10;

// Petal layers, outer → inner. r = open radius (× head radius),
// w = petal width (1 = petals just touch), rot = rotation offset.
const LAYERS = [
  { n: 6, r: 1.0, w: 0.96, rot: 0.0 },
  { n: 7, r: 0.86, w: 1.0, rot: 0.42 },
  { n: 8, r: 0.71, w: 1.04, rot: 0.13 },
  { n: 9, r: 0.56, w: 1.08, rot: 0.6 },
  { n: 9, r: 0.41, w: 1.12, rot: 0.25 },
  { n: 7, r: 0.27, w: 1.25, rot: 0.8 },
  { n: 5, r: 0.14, w: 1.4, rot: 0.35 },
];

// Leaves on the stem: s = how far down the stem (0 = head, 1 = bottom),
// a = direction (radians, screen space), len / w = size (× head radius).
const LEAVES = [
  { s: 0.2, a: Math.PI + 0.55, len: 1.05, w: 0.27 },
  { s: 0.38, a: -0.42, len: 1.2, w: 0.3 },
  { s: 0.6, a: Math.PI + 0.32, len: 0.95, w: 0.25 },
];

// Sepals: little green leaves cupping the bud.
const SEPALS = [Math.PI / 2 - 1.0, Math.PI / 2 - 0.38, Math.PI / 2 + 0.38, Math.PI / 2 + 1.0];

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const wrapAngle = (a) => a - TAU * Math.floor((a + Math.PI) / TAU);

function parseColor(hex) {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? [...h].map((c) => c + c).join('') : h;
  const n = parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
const mixRGB = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));

/** Dark → base → light ramp built from one color. With `paper`, the light-mode
 *  mirror: faint (mostly paper) → base → near-black ink, so "brighter" reads darker. */
function ramp(hex, steps, darkest, lightest, paper = '') {
  const base = parseColor(hex);
  if (paper) {
    const bg = parseColor(paper);
    const deep = base.map((v) => v * 0.25); // the "highlight" end: nearly black ink
    return Array.from({ length: steps }, (_, i) => {
      const t = i / (steps - 1);
      const rgb = t < 0.62 ? mixRGB(bg, base, 0.04 + 0.96 * (t / 0.62)) : mixRGB(base, deep, ((t - 0.62) / 0.38) * lightest);
      return `rgb(${rgb.join(',')})`;
    });
  }
  const out = [];
  for (let i = 0; i < steps; i++) {
    const t = i / (steps - 1);
    const rgb = t < 0.62
      ? mixRGB(base.map((v) => v * darkest), base, t / 0.62)
      : mixRGB(base, [255, 255, 255], ((t - 0.62) / 0.38) * lightest);
    out.push(`rgb(${rgb.join(',')})`);
  }
  return out;
}

export function mountTextFlower(host, options = {}) {
  const S = { ...SETTINGS, ...options };
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ── layers ────────────────────────────────────────────────────────────────
  if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
  const layer = document.createElement('div');
  layer.setAttribute('aria-hidden', 'true');
  layer.className = 'text-flower';
  layer.style.cssText = `position:absolute;inset:0;z-index:0;overflow:hidden;pointer-events:none;background:${S.background};`;
  const mk = (css = '') => {
    const c = document.createElement('canvas');
    c.style.cssText = `position:absolute;inset:0;width:100%;height:100%;display:block;${css}`;
    layer.appendChild(c);
    return c;
  };
  const bgCanvas = mk();
  const mainCanvas = mk();
  // Glow: a low-res copy of the lit text, blurred by CSS and added on top.
  const glowCanvas = mk(S.glow ? `filter:blur(${Math.round(5 * S.glow)}px);mix-blend-mode:screen;opacity:0.85;` : 'display:none;');
  host.prepend(layer);

  const bgCtx = bgCanvas.getContext('2d');
  const ctx = mainCanvas.getContext('2d');
  const glowCtx = glowCanvas.getContext('2d');

  const letters = [...new Set([...(S.word || '*')])];
  const wordIdx = [...(S.word || '*')].map((ch) => letters.indexOf(ch));
  const petalRamp = ramp(S.petalColor, PETAL_SHADES, 0.18, 0.62, S.paper);
  const leafRamp = ramp(S.leafColor, LEAF_SHADES, 0.16, 0.45, S.paper);
  const colors = [...petalRamp, ...leafRamp];

  // state that depends on size
  let W = 0, H = 0, dpr = 1, mobile = false, cs = 9, cols = 0, rows = 0;
  let cellLetter, cellNoise, buf, atlas, tile = 0, pad = 0, cellDev = 0;
  let R = 0, hx = 0, hy = 0;
  let petals = [];

  // animation state
  let time = reduceMotion ? 1e6 : S.startOpen ? S.bloomDuration + 1 : 0; // seconds of animation played
  let raf = 0, lastFrame = 0, lastTick = 0;
  let visible = !document.hidden;
  let onScreen = true;
  const mouse = { x: -1e4, y: -1e4 };

  // ── setup on resize ────────────────────────────────────────────────────────
  function setup() {
    const rect = host.getBoundingClientRect();
    W = Math.max(1, Math.round(rect.width));
    H = Math.max(1, Math.round(rect.height));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    mobile = W < S.mobileBreakpoint;
    cs = mobile ? S.mobileCellSize : S.cellSize;
    cellDev = cs * dpr;
    cols = Math.ceil(W / cs);
    rows = Math.ceil(H / cs);

    for (const c of [bgCanvas, mainCanvas]) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
    glowCanvas.width = Math.ceil(W / 4);
    glowCanvas.height = Math.ceil(H / 4);

    const n = cols * rows;
    cellLetter = new Uint8Array(n);
    cellNoise = new Float32Array(n);
    buf = new Uint8Array(n);
    for (let i = 0; i < n; i++) {
      cellLetter[i] = wordIdx[i % wordIdx.length]; // next letter of the word, row after row
      cellNoise[i] = hash(i * 0.731 + 0.17);
    }

    // flower placement
    R = mobile ? W * S.mobileFlowerScale : Math.min(W, H) * S.flowerScale;
    hx = W * (mobile ? S.mobileCenterX : S.centerX);
    hy = H * (mobile ? S.mobileCenterY : S.centerY);

    buildAtlas();
    drawBackground();
    makePetals();
  }

  // Every letter × every shade, rendered once with its glow, then stamped
  // with drawImage. No fillText calls in the animation loop.
  function buildAtlas() {
    const glyph = Math.ceil(cellDev);
    pad = Math.ceil(cellDev * 0.7 * S.glow);
    tile = glyph + pad * 2;
    atlas = document.createElement('canvas');
    atlas.width = tile * letters.length;
    atlas.height = tile * colors.length;
    const a = atlas.getContext('2d');
    a.font = `${Math.round(cellDev * 1.02)}px ${S.font}`;
    a.textAlign = 'center';
    a.textBaseline = 'middle';
    colors.forEach((col, ci) => {
      const bright = ci < PETAL_SHADES ? ci / PETAL_SHADES : (ci - PETAL_SHADES) / LEAF_SHADES;
      a.fillStyle = col;
      a.shadowColor = col;
      a.shadowBlur = pad * (0.15 + 0.45 * bright); // small halo: the glow layer does the rest
      letters.forEach((ch, li) => {
        a.fillText(ch, li * tile + tile / 2, ci * tile + tile / 2 + cellDev * 0.04);
      });
    });
  }

  function drawBackground() {
    bgCtx.setTransform(1, 0, 0, 1, 0, 0);
    bgCtx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);
    bgCtx.fillStyle = S.background;
    bgCtx.fillRect(0, 0, bgCanvas.width, bgCanvas.height);
    if (!S.backgroundText) return;
    bgCtx.font = `${Math.round(cellDev * 1.02)}px ${S.font}`;
    bgCtx.textAlign = 'center';
    bgCtx.textBaseline = 'middle';
    bgCtx.fillStyle = S.backgroundText;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        bgCtx.fillText(letters[cellLetter[r * cols + c]], (c + 0.5) * cellDev, (r + 0.5) * cellDev + cellDev * 0.04);
      }
    }
  }

  function makePetals() {
    const count = mobile ? S.mobilePetalCount : S.petalCount;
    const old = petals;
    petals = [];
    for (let i = 0; i < count; i++) {
      const p = old[i];
      const size = cs * lerp(5, 10, hash(i * 3.1));
      petals.push({
        x: p ? (p.x / (p.W || W)) * W : hash(i * 7.7) * W,
        y: p ? (p.y / (p.H || H)) * H : hash(i * 9.3) * H,
        W, H,
        vx: 0, vy: 0,
        bx: lerp(8, 26, hash(i * 1.9)) * (cs / 9), // base drift (px/s)
        by: lerp(4, 16, hash(i * 2.7)) * (cs / 9),
        rot: hash(i * 4.4) * TAU,
        vr: lerp(-0.35, 0.35, hash(i * 5.1)),
        tumble: hash(i * 6.2) * TAU,
        vt: lerp(0.4, 1.1, hash(i * 8.8)),
        size,
        shade: lerp(0.55, 0.9, hash(i * 2.2)),
        appear: lerp(0.45, 0.95, hash(i * 3.3)), // bloom progress when it fades in
      });
    }
  }

  // ── flower shape ───────────────────────────────────────────────────────────
  const lay = LAYERS.map(() => ({ rad: 0, halfW: 0, rot: 0, ruffle: 0 }));
  let sy = 1, bloom = 0, breath = 0, sway = 0, leafGrow = 1;

  function updateShape(t) {
    bloom = reduceMotion ? 1 : clamp(t / S.bloomDuration, 0, 1);
    breath = smooth(0.82, 1, bloom); // idle motion fades in as the bloom finishes
    const nL = LAYERS.length;
    LAYERS.forEach((L, k) => {
      // outer petals open first, inner ones follow
      const p = easeInOut(clamp((bloom - k * 0.05) / (1 - (nL - 1) * 0.05), 0, 1));
      const budR = 0.3 - k * 0.018;
      const s = lay[k];
      s.rad = lerp(budR, L.r, p) * (1 + breath * 0.028 * Math.sin(t * 1.15 - k * 0.55));
      s.halfW = (Math.PI / L.n) * lerp(2.1, L.w, p);
      s.rot = L.rot + (1 - p) * 0.9 * (k % 2 ? 1 : -1) + breath * 0.02 * Math.sin(t * 0.55 + k);
      s.ruffle = p;
    });
    sy = lerp(1.38, 0.9, easeInOut(bloom)); // tall bud → slightly tilted open flower
    sway = breath * Math.sin(t * 0.45) * R * 0.012;
    leafGrow = lerp(0.4, 1, easeOut(clamp(bloom * 1.2, 0, 1)));
  }

  // Returns a color index (0 = dark) for a point relative to the head centre.
  function headColor(dx, dy, cell, t) {
    const x = dx / R;
    const y = dy / (R * sy);
    const r = Math.hypot(x, y);
    if (r > 1.25) return 0;
    const phi = Math.atan2(y, x);
    const nL = LAYERS.length;
    for (let k = nL - 1; k >= 0; k--) { // inner layers sit on top
      const s = lay[k];
      if (r > s.rad * 1.12) continue;
      const n = LAYERS[k].n;
      const sector = TAU / n;
      const rel = phi - s.rot;
      const i0 = Math.round(rel / sector);
      let bestT = 2, bestEdge = 0, bestId = 0;
      for (let j = i0 - 1; j <= i0 + 1; j++) {
        const d = wrapAngle(rel - j * sector);
        const tt = Math.abs(d) / s.halfW;
        if (tt >= 1 || tt >= bestT) continue;
        const pid = ((j % n) + n) % n;
        const len = s.rad * (1 + 0.14 * (hash(k * 31 + pid) - 0.5));
        const prof = Math.sqrt(1 - tt * tt);
        // rounded petal with a ruffled, slightly jagged tip (peony-style)
        const ruff = 1 + s.ruffle * (0.07 * Math.sin(tt * 9 + pid * 2.1 + k) + 0.035 * Math.sin(tt * 23 + pid * 5.3));
        const notch = 1 - 0.07 * s.ruffle * Math.exp(-tt * tt * 60); // small notch at the tip
        const edge = len * (0.36 + 0.64 * prof) * ruff * notch;
        if (r < edge) { bestT = tt; bestEdge = edge; bestId = pid; }
      }
      if (bestT > 1) continue;
      // ── petal shading ──
      const u = r / bestEdge;
      let sh = 0.28 + 0.42 * (k / (nL - 1)) + (k % 2 ? 0.09 : -0.04); // inner lighter; rows alternate
      sh += 0.3 * smooth(0.3, 0.9, u);                    // tips catch the light
      sh -= 0.38 * (1 - u) * (1 - u);                     // shadow at the petal base
      if (bestT > 0.74) sh -= 0.55 * (bestT - 0.74) / 0.26; // dark seam between petals
      if (u > 0.93) sh -= 0.3;                            // dark rim separates overlapping petals
      if (k < nL - 1) {                                   // shadow cast by the layer above
        const inner = lay[k + 1].rad;
        sh -= 0.4 * (1 - smooth(inner * 0.95, inner * 1.35, r));
      }
      sh += 0.05 * Math.cos(bestT * Math.PI * 4 + bestId) * u; // faint veins
      sh += (cellNoise[cell] - 0.5) * 0.1;                // per-cell texture
      sh += breath * 0.04 * Math.sin(t * 1.4 + cellNoise[cell] * 6.28);
      return 1 + Math.round(clamp(sh, 0, 1) * (PETAL_SHADES - 1));
    }
    return 0;
  }

  function leafShade(px, py, ax, ay, ang, len, wid, cell) {
    const dx = px - ax;
    const dy = py - ay;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    const u = dx * ca + dy * sa;
    if (u <= 0 || u >= len) return -1;
    const v = -dx * sa + dy * ca;
    const uu = u / len;
    const lobes = 0.82 + 0.18 * Math.abs(Math.sin(uu * Math.PI * 3)); // peony leaves are lobed
    const hw = wid * Math.pow(Math.sin(Math.PI * Math.pow(uu, 0.85)), 0.9) * lobes;
    const av = Math.abs(v);
    if (av >= hw) return -1;
    const vv = av / hw;
    let sh = 0.48 + 0.22 * vv + 0.12 * uu;
    if (av < Math.max(cs * 0.55, wid * 0.07)) sh = 0.22;   // midrib
    const vein = (uu * 7 - vv * 1.3) % 1;
    if (vein < 0.12) sh -= 0.12;
    if (v < 0) sh -= 0.1;                                   // folded half in shade
    sh += (cellNoise[cell] - 0.5) * 0.16;
    return clamp(sh, 0, 1);
  }

  function stemX(y) {
    const s = (y - hy) / Math.max(1, H - hy);
    return hx + sway * (1 - s) + R * 0.16 * Math.sin(s * 2.4);
  }

  function rasterFlower(t) {
    const x0 = Math.max(0, Math.floor((hx - R * 1.7) / cs));
    const x1 = Math.min(cols - 1, Math.ceil((hx + R * 1.7) / cs));
    const y0 = Math.max(0, Math.floor((hy - R * 1.45) / cs));
    const hxs = hx + sway;
    const stemHalf = Math.max(cs * 1.1, R * 0.035);
    // leaf anchors for this frame
    const leaves = LEAVES.map((L, i) => {
      const ay = hy + L.s * (H - hy);
      return {
        ax: stemX(ay), ay,
        ang: L.a + breath * 0.04 * Math.sin(t * 0.7 + i * 1.3),
        len: L.len * R * leafGrow,
        wid: L.w * R * leafGrow,
      };
    });
    for (let row = y0; row < rows; row++) {
      const py = (row + 0.5) * cs;
      const dy = py - hy;
      for (let col = x0; col <= x1; col++) {
        const cell = row * cols + col;
        const px = (col + 0.5) * cs;
        const dx = px - hxs;
        // 1. petals
        let c = Math.abs(dy) < R * 1.45 && Math.abs(dx) < R * 1.4 ? headColor(dx, dy, cell, t) : 0;
        if (c) { buf[cell] = c; continue; }
        // 2. sepals (around the bud), 3. leaves, 4. stem
        let leaf = -1;
        if (dy > -R * 0.2 && dy < R * 0.75 && Math.abs(dx) < R * 0.7) {
          for (let i = 0; i < SEPALS.length && leaf < 0; i++) {
            leaf = leafShade(px, py, hxs, hy, SEPALS[i] + (i % 2 ? 0.1 : -0.1) * (1 - bloom), R * 0.58, R * 0.13, cell);
          }
        }
        for (let i = 0; i < leaves.length && leaf < 0; i++) {
          const L = leaves[i];
          leaf = leafShade(px, py, L.ax, L.ay, L.ang, L.len, L.wid, cell);
        }
        if (leaf < 0 && dy > 0) {
          const sx = stemX(py);
          const d = (px - sx) / stemHalf;
          if (Math.abs(d) < 1) leaf = clamp(0.3 + 0.38 * (1 - (d + 0.3) * (d + 0.3)) + (cellNoise[cell] - 0.5) * 0.12, 0, 1);
        }
        if (leaf >= 0) buf[cell] = 1 + PETAL_SHADES + Math.round(leaf * (LEAF_SHADES - 1));
      }
    }
  }

  // ── loose petals ───────────────────────────────────────────────────────────
  function stepPetals(dt) {
    for (const p of petals) {
      if (S.mouseRepel && !mobile) {
        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const d = Math.hypot(dx, dy);
        const reach = 160;
        if (d < reach && d > 0.01) {
          const f = (1 - d / reach) * 260;
          p.vx += (dx / d) * f * dt;
          p.vy += (dy / d) * f * dt;
        }
      }
      // ease back toward the gentle drift, with a little wobble
      const wob = Math.sin(time * 0.6 + p.tumble) * p.bx * 0.6;
      p.vx += (p.bx + wob - p.vx) * Math.min(1, dt * 1.2);
      p.vy += (p.by - p.vy) * Math.min(1, dt * 1.2);
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
      p.tumble += p.vt * dt;
      const m = p.size;
      if (p.x > W + m) p.x -= W + 2 * m; else if (p.x < -m) p.x += W + 2 * m;
      if (p.y > H + m) p.y -= H + 2 * m; else if (p.y < -m) p.y += H + 2 * m;
    }
  }

  function rasterPetals() {
    for (const p of petals) {
      const fade = reduceMotion ? 1 : smooth(p.appear - 0.25, p.appear, bloom);
      if (fade <= 0) continue;
      const L = p.size;
      const flip = 0.35 + 0.65 * Math.abs(Math.cos(p.tumble)); // fake 3D tumble
      const ca = Math.cos(p.rot);
      const sa = Math.sin(p.rot);
      const c0 = Math.max(0, Math.floor((p.x - L) / cs));
      const c1 = Math.min(cols - 1, Math.ceil((p.x + L) / cs));
      const r0 = Math.max(0, Math.floor((p.y - L) / cs));
      const r1 = Math.min(rows - 1, Math.ceil((p.y + L) / cs));
      for (let row = r0; row <= r1; row++) {
        for (let col = c0; col <= c1; col++) {
          const dx = (col + 0.5) * cs - p.x;
          const dy = (row + 0.5) * cs - p.y;
          const u = (dx * ca + dy * sa) / L + 0.5;   // 0 = base, 1 = tip
          const v = (-dx * sa + dy * ca) / L;
          if (u <= 0 || u >= 1) continue;
          const hw = 0.34 * flip * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.7)), 0.8);
          if (Math.abs(v) >= hw) continue;
          const cell = row * cols + col;
          let sh = p.shade * (0.55 + 0.45 * u) * (0.6 + 0.4 * flip);
          if (Math.abs(v) > hw * 0.8) sh -= 0.15;
          sh += (cellNoise[cell] - 0.5) * 0.12;
          sh *= fade;
          if (sh < 0.08) continue;
          buf[cell] = 1 + Math.round(clamp(sh, 0, 1) * (PETAL_SHADES - 1));
        }
      }
    }
  }

  // ── draw ───────────────────────────────────────────────────────────────────
  function render() {
    buf.fill(0);
    updateShape(time);
    rasterFlower(time);
    rasterPetals();

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, mainCanvas.width, mainCanvas.height);
    ctx.globalCompositeOperation = 'lighter'; // overlapping glows add up like phosphor
    const n = buf.length;
    for (let i = 0; i < n; i++) {
      const ci = buf[i];
      if (!ci) continue;
      const col = i % cols;
      const row = (i - col) / cols;
      ctx.drawImage(
        atlas,
        cellLetter[i] * tile, (ci - 1) * tile, tile, tile,
        Math.round(col * cellDev - pad), Math.round(row * cellDev - pad), tile, tile,
      );
    }
    glowCtx.clearRect(0, 0, glowCanvas.width, glowCanvas.height);
    if (S.glow) glowCtx.drawImage(mainCanvas, 0, 0, glowCanvas.width, glowCanvas.height);
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    const minGap = 1000 / S.maxFps;
    if (now - lastFrame < minGap - 2) return; // cap the frame rate
    lastFrame = now;
    const dt = Math.min(0.1, (now - (lastTick || now)) / 1000);
    lastTick = now;
    time += dt;
    stepPetals(dt);
    render();
  }

  function updateRunning() {
    const shouldRun = !reduceMotion && visible && onScreen;
    if (shouldRun && !raf) {
      lastTick = 0;
      lastFrame = 0;
      raf = requestAnimationFrame(frame);
    } else if (!shouldRun && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  }

  // ── events ─────────────────────────────────────────────────────────────────
  const onVisibility = () => { visible = !document.hidden; updateRunning(); };
  document.addEventListener('visibilitychange', onVisibility);

  const io = 'IntersectionObserver' in window
    ? new IntersectionObserver((entries) => { onScreen = entries[0].isIntersecting; updateRunning(); })
    : null;
  io?.observe(host);

  const onPointer = (e) => {
    const r = host.getBoundingClientRect();
    mouse.x = e.clientX - r.left;
    mouse.y = e.clientY - r.top;
  };
  const onLeave = () => { mouse.x = mouse.y = -1e4; };
  if (S.mouseRepel) {
    window.addEventListener('pointermove', onPointer, { passive: true });
    document.addEventListener('pointerleave', onLeave);
  }

  let resizeTimer = 0;
  let lastSize = '';
  const ro = new ResizeObserver(() => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      const r = host.getBoundingClientRect();
      const key = `${Math.round(r.width)}x${Math.round(r.height)}@${window.devicePixelRatio}`;
      if (key === lastSize) return;
      lastSize = key;
      setup();
      render();
    }, 120);
  });
  ro.observe(host);

  // Moving the window to a screen with a different pixel density
  let dprQuery;
  const onDpr = () => { setup(); render(); watchDpr(); };
  function watchDpr() {
    dprQuery?.removeEventListener('change', onDpr);
    dprQuery = window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`);
    dprQuery.addEventListener('change', onDpr, { once: true });
  }
  watchDpr();

  // ── start ──────────────────────────────────────────────────────────────────
  setup();
  lastSize = `${W}x${H}@${window.devicePixelRatio}`;
  render(); // reduced motion: this single fully-bloomed frame is all we draw
  updateRunning();

  return {
    /** Replay the bloom from a closed bud. */
    replay() { if (!reduceMotion) { time = 0; render(); } },
    /** Remove the canvases and every listener. */
    destroy() {
      cancelAnimationFrame(raf);
      raf = 0;
      clearTimeout(resizeTimer);
      ro.disconnect();
      io?.disconnect();
      dprQuery?.removeEventListener('change', onDpr);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pointermove', onPointer);
      document.removeEventListener('pointerleave', onLeave);
      layer.remove();
    },
    settings: S,
  };
}
