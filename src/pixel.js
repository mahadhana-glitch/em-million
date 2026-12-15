// Pixel-art helpers: turn arrays of strings into crisp SVG.
//   pixelSVG(rows, palette)  — each character maps to a color in `palette`;
//                              '.' and ' ' are transparent. A color can be
//                              a CSS variable ('var(--pink)'), so the art
//                              follows the theme with no redraw.
//   outlined(rows)           — adds a 1px outline ('o') around every 'x'
//                              pixel, so sprites only need a silhouette.

export function pixelSVG(rows, palette, { className = '', title = '' } = {}) {
  const h = rows.length;
  const w = Math.max(...rows.map((r) => r.length));
  let rects = '';
  for (let y = 0; y < h; y++) {
    const row = rows[y];
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      if (ch === '.' || ch === ' ' || !palette[ch]) { x++; continue; }
      let run = 1;
      while (row[x + run] === ch) run++;
      const col = palette[ch];
      const paint = col.startsWith('var(') ? `style="fill:${col}"` : `fill="${col}"`;
      rects += `<rect x="${x}" y="${y}" width="${run}" height="1" ${paint}/>`;
      x += run;
    }
  }
  const label = title ? `role="img" aria-label="${title}"` : 'aria-hidden="true"';
  return `<svg class="${className}" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges" ${label}>${rects}</svg>`;
}

export function outlined(rows) {
  const h = rows.length + 2;
  const w = Math.max(...rows.map((r) => r.length)) + 2;
  const get = (x, y) => (rows[y - 1] || '')[x - 1] || '.';
  const out = [];
  for (let y = 0; y < h; y++) {
    let line = '';
    for (let x = 0; x < w; x++) {
      const c = get(x, y);
      if (c !== '.') { line += c; continue; }
      let edge = false;
      for (let dy = -1; dy <= 1 && !edge; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const n = get(x + dx, y + dy);
          if (n !== '.' && n !== 'o') { edge = true; break; }
        }
      }
      line += edge ? 'o' : '.';
    }
    out.push(line);
  }
  return out;
}

/** The two-dot motif used for loading and "insert coin". */
export function dots(label = '') {
  return `<span class="dots" aria-hidden="true"><i></i><i></i></span>${label ? `<span class="sr-only">${label}</span>` : ''}`;
}

export function escapeHTML(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}
