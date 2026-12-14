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

// base: './' keeps every asset path relative, so the built site works from
// a domain root or a sub-folder (GitHub Pages project sites, Netlify, etc.).
export default defineConfig({
  base: './',
  worker: { format: 'es' },
  plugins: [siteUrl()],
});
