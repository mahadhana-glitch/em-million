// Built from a 7x6 board so it's easy to tweak.
const board = ['.......', '.......', '...y...', '..cy...', '.yccy..', 'cyccyc.'];
const map = { '.': 'k', y: 'y', c: 'c' };
export default {
  palette: { f: '#2d45a8', k: '#06050d', y: '#ffd23f' },
  pixels: board.flatMap((row) => {
    const line = 'f' + [...row].map((ch) => map[ch].repeat(2)).join('') + 'f';
    return [line, line];
  }),
};
