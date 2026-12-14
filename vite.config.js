import { defineConfig } from 'vite';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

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
  plugins: [siteUrl()],
});
