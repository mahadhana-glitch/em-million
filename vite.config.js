import { defineConfig } from 'vite';

// base: './' keeps every asset path relative, so the built site works from
// a domain root or a sub-folder (GitHub Pages project sites, Netlify, etc.).
export default defineConfig({
  base: './',
  worker: { format: 'es' },
});
