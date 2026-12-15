import { defineConfig } from 'vite';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { games, categories } from './games.js';

// Your public address, used for share-card (Open Graph / Twitter) image URLs,
// which must be absolute. Set it when building for launch:
//   SITE_URL=https://example.com npm run build
// Without it the tags use relative paths (fine locally; some sites then show no image).
const SITE_URL = (process.env.SITE_URL || '').replace(/\/+$/, '');

function siteUrl() {
  const fill = (html) => html
    .replace(/__SITE_URL__\//g, SITE_URL ? `${SITE_URL}/` : './')
    .replace('<!-- __SITE_URL_TAGS__ -->', SITE_URL
      ? `<link rel="canonical" href="${SITE_URL}/" />\n  <meta property="og:url" content="${SITE_URL}/" />`
      : '');
  return {
    name: 'em-million-site-url',
    transformIndexHtml: fill,
    // public/404.html is copied as-is; point its links at the real site
    closeBundle() {
      const file = resolve('dist/404.html');
      if (!existsSync(file)) return;
      writeFileSync(file, readFileSync(file, 'utf8').replace(/__SITE_URL__\//g, SITE_URL ? `${SITE_URL}/` : '/'));
    },
  };
}

// Text that lists the games is generated from games.js at build time (and in
// dev), so the page's meta description, the no-JavaScript fallback list and
// the footer privacy note never fall behind the real list.
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const listWords = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`);

export function siteText() {
  const titles = games.map((g) => g.title);
  const online = games.filter((g) => g.online);
  return {
    description: `A pocket arcade of ${games.length} little browser games: ${listWords(titles)}. Free, no sign-up, works on phones.`,
    // A game opts in to online play with `online: true` in games.js; the
    // privacy note changes to match as soon as one does.
    privacy: online.length
      ? 'no accounts &middot; scores stay in this browser &middot; online rooms share only your moves and optional initials, and are deleted after a day'
      : 'no accounts &middot; scores live only in this browser',
    noscript: `<div class="noscript">
      <p>em.million. needs JavaScript to run its games. Turn it on to play these ${games.length} games:</p>
      ${categories.map((c) => {
        const list = games.filter((g) => g.category === c);
        if (!list.length) return '';
        return `<h2>${esc(c)}</h2><ul>${list.map((g) => `<li><strong>${esc(g.title)}</strong>: ${esc(g.description)}</li>`).join('')}</ul>`;
      }).join('\n      ')}
    </div>`,
  };
}

function gameText() {
  return {
    name: 'em-million-game-text',
    transformIndexHtml(html) {
      const t = siteText();
      return html
        .replace('__GAMES_DESCRIPTION__', esc(t.description))
        .replace('<!-- __NOSCRIPT_GAMES__ -->', `<noscript>${t.noscript}</noscript>`)
        .replace('<!-- __PRIVACY__ -->', t.privacy);
    },
  };
}

// Base path. The GitHub Pages workflow sets BASE_PATH=/em-million/ so every URL
// matches https://<user>.github.io/em-million/. Locally it defaults to './'
// (relative paths), which works from any folder.
const BASE_PATH = process.env.BASE_PATH || './';

export default defineConfig({
  base: BASE_PATH,
  worker: { format: 'es' },
  // Wordtrail's bonus-word dictionary (~650 kB, ~270 kB gzipped) is one lazy
  // chunk, fetched only on that game's page after the board is drawn.
  build: { chunkSizeWarningLimit: 700 },
  plugins: [siteUrl(), gameText()],
});
