// A pixel knight standing on a chequered floor.
const knight = ['....x.....', '...xxxx...', '..xxdxxx..', '.xxxxxxxx.', '.xxx.xxxx.', '.....xxxx.', '....xxxxx.', '...xxxxx..', '..xxxxxx..', '.xxxxxxxx.'];
const rows = knight.map((r) => '...' + r.replace(/x/g, 'w').replace(/\./g, '.') + '...');
const floor = (o) => Array.from({ length: 16 }, (_, i) => ((Math.floor(i / 2) + o) % 2 ? 'a' : 'b')).join('');
export default {
  palette: { w: 'var(--hi)', d: 'var(--screen)', a: '#8f86b3', b: '#4d4378' },
  pixels: [...rows, floor(0), floor(1)],
};
