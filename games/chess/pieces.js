// Original pixel-art chess pieces: silhouettes only, outlines are generated.
import { pixelSVG, outlined } from '../../src/pixel.js';

const SHAPES = {
  p: ['..........', '..........', '....xx....', '...xxxx...', '...xxxx...', '....xx....', '...xxxx...', '....xx....', '....xx....', '...xxxx...', '..xxxxxx..', '..xxxxxx..'],
  r: ['..........', '..........', '.xx.xx.xx.', '.xxxxxxxx.', '..xxxxxx..', '...xxxx...', '...xxxx...', '...xxxx...', '...xxxx...', '..xxxxxx..', '.xxxxxxxx.', '.xxxxxxxx.'],
  n: ['..........', '....x.....', '...xxxx...', '..xxdxxx..', '.xxxxxxxx.', '.xxx.xxxx.', '.....xxxx.', '....xxxxx.', '...xxxxx..', '..xxxxxx..', '.xxxxxxxx.', '.xxxxxxxx.'],
  b: ['..........', '....xx....', '...xxxx...', '..xxx.xx..', '..xx.xxx..', '..xxxxxx..', '...xxxx...', '....xx....', '...xxxx...', '..xxxxxx..', '.xxxxxxxx.', '.xxxxxxxx.'],
  q: ['x...xx...x', '.x..xx..x.', '.xx.xx.xx.', '.xxxxxxxx.', '..xxxxxx..', '...xxxx...', '...xxxx...', '...xxxx...', '..xxxxxx..', '..xxxxxx..', '.xxxxxxxx.', '.xxxxxxxx.'],
  k: ['....xx....', '...xxxx...', '....xx....', '.xx.xx.xx.', 'xxxxxxxxxx', 'xxxxxxxxxx', '.xxxxxxxx.', '..xxxxxx..', '...xxxx...', '..xxxxxx..', '.xxxxxxxx.', '.xxxxxxxx.'],
};

const NAMES = { p: 'pawn', r: 'rook', n: 'knight', b: 'bishop', q: 'queen', k: 'king' };
const PALETTES = {
  w: { x: '#f7f3ff', o: '#140f26', d: '#140f26' },
  b: { x: '#2a1f4a', o: '#d9c6ff', d: '#d9c6ff' },
};
const cache = {};

export function pieceSVG(type, color) {
  const key = color + type;
  if (!cache[key]) {
    cache[key] = pixelSVG(outlined(SHAPES[type]), PALETTES[color], {
      className: 'ch-piece',
      title: `${color === 'w' ? 'White' : 'Black'} ${NAMES[type]}`,
    });
  }
  return cache[key];
}
