// Three guess rows of five tiles.
const guesses = ['aayac', 'gaygc', 'ggggg'];
const tileRow = (g) => '.' + [...g].map((t) => t + t).join('.') + '.';
const rows = ['................'];
guesses.forEach((g) => { rows.push(tileRow(g), tileRow(g), '................'); });
rows.push('.' + 'kk.'.repeat(4) + 'kk' + '.', '.' + 'kk.'.repeat(4) + 'kk' + '.');
export default {
  palette: { g: '#24b35f', y: '#d4a514', a: 'var(--tile-2)', k: 'var(--tile-2)' },
  pixels: rows,
};
