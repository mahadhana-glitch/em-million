import { search } from './engine.js';

self.onmessage = (e) => {
  const { id, fen, level } = e.data;
  let move = null;
  try {
    move = search(fen, level);
  } catch (err) {
    console.error(err);
  }
  self.postMessage({ id, move });
};
