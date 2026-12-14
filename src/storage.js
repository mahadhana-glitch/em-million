// Every localStorage call is wrapped: if storage is blocked (private mode,
// disabled cookies, quota) the site keeps working from an in-memory copy.
const PREFIX = 'em.million.';
const memory = new Map();

export function load(key, fallback) {
  try {
    const raw = window.localStorage.getItem(PREFIX + key);
    if (raw !== null) return JSON.parse(raw);
  } catch {
    /* storage blocked or bad JSON: fall through */
  }
  return memory.has(key) ? memory.get(key) : fallback;
}

export function save(key, value) {
  memory.set(key, value);
  try {
    window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    /* storage blocked: the in-memory copy still works this session */
  }
}

// ---- favorites ----
export function getFavorites() {
  const list = load('favorites', []);
  return Array.isArray(list) ? list : [];
}

export function isFavorite(id) {
  return getFavorites().includes(id);
}

export function toggleFavorite(id) {
  const list = getFavorites();
  const next = list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
  save('favorites', next);
  return next.includes(id);
}

// ---- high scores ----
function scoreKey(id, variant) {
  return variant ? `${id}:${variant}` : id;
}

export function getBest(game, variant) {
  const all = load('scores', {});
  const v = all && typeof all === 'object' ? all[scoreKey(game.id, variant)] : undefined;
  return typeof v === 'number' ? v : null;
}

/** Saves `value` if it beats the stored best. Returns { best, isNew }. */
export function submitScore(game, value, variant) {
  if (!game.highScore || typeof value !== 'number' || !isFinite(value)) {
    return { best: getBest(game, variant), isNew: false };
  }
  const asc = game.scoreOrder === 'asc';
  if (!asc && value <= 0) return { best: getBest(game, variant), isNew: false };
  const all = load('scores', {}) || {};
  const key = scoreKey(game.id, variant);
  const prev = typeof all[key] === 'number' ? all[key] : null;
  const better = prev === null || (asc ? value < prev : value > prev);
  if (better) {
    all[key] = value;
    save('scores', all);
  }
  return { best: better ? value : prev, isNew: better };
}

export function formatScore(game, value) {
  if (value === null || value === undefined) return '--';
  if (typeof value === 'string') return value;
  if (game.scoreFormat === 'time') {
    const s = Math.max(0, Math.floor(value));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  }
  return String(value).padStart(game.scorePad || 0, '0');
}
