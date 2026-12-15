// Theme (Auto / Light / Dark) and CRT effects (On / Soft / Off).
//
// A tiny script in index.html's <head> applies the saved choice before the
// first paint (no flash of the wrong theme), setting on <html>:
//   data-theme="light" | "dark"      the theme in use
//   data-theme-setting="auto" | ...  what the player picked
//   data-crt="on" | "soft" | "off"   CRT effects in use
// This module owns the toggles after that, and lets canvas games read colors
// from the current theme and redraw when it changes.
//
// Colors live in CSS custom properties (src/styles.css), with dark values on
// :root and light values on :root[data-theme='light']. A game reads them with
// readColors() and repaints in onThemeChange().
import { load, save } from './storage.js';

const root = document.documentElement;
const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');
const lightQuery = window.matchMedia('(prefers-color-scheme: light)');
const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

export const THEMES = ['auto', 'light', 'dark'];
export const CRTS = ['on', 'soft', 'off'];

// Must match the <head> script and the theme-color metas in index.html.
const META_COLOR = { dark: '#07060f', light: '#f3ead8' };

const listeners = new Set();
let cache = null; // { theme, crt, values: Map }

export function themeSetting() {
  const v = load('theme', 'auto');
  return THEMES.includes(v) ? v : 'auto';
}

/** 'light' or 'dark': the theme in use. Auto follows the device (dark if it states no preference). */
export function resolveTheme(setting = themeSetting()) {
  if (setting === 'light' || setting === 'dark') return setting;
  return lightQuery.matches && !darkQuery.matches ? 'light' : 'dark';
}

export function crtSetting() {
  const v = load('crt', null);
  return CRTS.includes(v) ? v : null; // null = not chosen, use the default
}

/** Default: Off with reduced motion, Soft in light mode, On in dark mode. */
export function resolveCrt(theme = resolveTheme(), chosen = crtSetting()) {
  if (chosen) return chosen;
  if (motionQuery.matches) return 'off';
  return theme === 'light' ? 'soft' : 'on';
}

export function currentTheme() { return root.dataset.theme === 'light' ? 'light' : 'dark'; }
export function currentCrt() { return CRTS.includes(root.dataset.crt) ? root.dataset.crt : 'on'; }

/** Glow strength for canvas shadows: 1 = full CRT glow, 0 = none. */
export function glowLevel() {
  const crt = currentCrt();
  const base = crt === 'off' ? 0 : crt === 'soft' ? 0.45 : 1;
  return currentTheme() === 'light' ? base * 0.5 : base;
}

function apply() {
  const setting = themeSetting();
  const theme = resolveTheme(setting);
  const crt = resolveCrt(theme);
  const changed = root.dataset.theme !== theme || root.dataset.crt !== crt;
  root.dataset.theme = theme;
  root.dataset.themeSetting = setting;
  root.dataset.crt = crt;
  root.style.colorScheme = theme;
  // Auto keeps the two media-matched theme-color metas; a fixed choice sets both.
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => {
    const media = m.getAttribute('media') || '';
    const own = media.includes('light') ? 'light' : 'dark';
    m.setAttribute('content', META_COLOR[setting === 'auto' ? own : theme]);
  });
  if (changed) {
    cache = null;
    listeners.forEach((fn) => { try { fn(theme, crt); } catch (e) { console.error(e); } });
  }
}

export function setThemeSetting(v) { save('theme', v); apply(); }
export function setCrtSetting(v) { save('crt', v); apply(); }

/** Calls fn(theme, crt) whenever the theme or CRT effects change. Returns an unsubscribe. */
export function onThemeChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** The value of a CSS custom property on <html>, e.g. cssVar('--screen'). */
export function cssVar(name) {
  const theme = currentTheme();
  const crt = currentCrt();
  if (!cache || cache.theme !== theme || cache.crt !== crt) cache = { theme, crt, values: new Map() };
  if (!cache.values.has(name)) cache.values.set(name, getComputedStyle(root).getPropertyValue(name).trim());
  return cache.values.get(name);
}

/** { key: color } for { key: '--css-var' } (or a list of names without dashes). */
export function readColors(map) {
  const out = {};
  if (Array.isArray(map)) map.forEach((k) => { out[k] = cssVar(`--${k}`); });
  else Object.entries(map).forEach(([k, v]) => { out[k] = cssVar(v); });
  return out;
}

/** A game's color for the theme in use (deeper in light mode, for contrast). */
export function gameColor(game) {
  return currentTheme() === 'light' ? game.light || game.color : game.color;
}

/** Inline attributes that give an element its game color in both themes (CSS picks one as --c). */
export function colorAttrs(game) {
  return `data-c style="--cd:${game.color};--cl:${game.light || game.color}"`;
}

/** Hex '#rrggbb' + alpha (0..1) → 'rgba(...)', for canvas fills. */
export function alpha(hex, a) {
  const h = hex.replace('#', '');
  const n = h.length === 3 ? [...h].map((c) => c + c).join('') : h;
  const v = [0, 2, 4].map((i) => parseInt(n.slice(i, i + 2), 16));
  return `rgba(${v.join(',')},${a})`;
}

[darkQuery, lightQuery, motionQuery].forEach((q) => q.addEventListener?.('change', apply));
// Another tab changed the setting.
window.addEventListener('storage', (e) => { if (e.key && e.key.startsWith('em.million.') && /\.(theme|crt)$/.test(e.key)) apply(); });
apply();

/** A see-through version of an "r g b" token such as --wash: tint('--wash', 0.6) → 'rgba(7,6,15,0.6)'. */
export function tint(name, a) {
  return `rgba(${cssVar(name).split(/\s+/).join(',')},${a})`;
}
