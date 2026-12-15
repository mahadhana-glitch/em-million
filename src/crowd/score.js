// Scoring for Same Brain (popular answers win) and Oddball (rare answers win).
//
// `counts` is what the database says players answered for one prompt:
// { total, by: { answer: n } }, or null when it couldn't be reached.

// Estimated share of players for the estimated top 10 (the rest share 13.5%).
export const EST = [0.24, 0.15, 0.11, 0.08, 0.07, 0.06, 0.05, 0.04, 0.035, 0.03];
const REST = 1 - EST.reduce((a, b) => a + b, 0);

/** Same Brain starts trusting real answers once a prompt has this many. */
export const BLEND_FROM = 25;
/** Oddball counts the estimate as this many make-believe early players. */
export const PRIOR = 40;

export function estimate(prompt) {
  const others = prompt.answers.length - prompt.top.length;
  const share = new Map(prompt.answers.map((a) => [a, others ? REST / others : 0]));
  prompt.top.forEach((a, i) => share.set(a, EST[i]));
  return share;
}

/** How much the real counts count (0 = estimate only). */
export function blendWeight(total) {
  return total >= BLEND_FROM ? Math.min(0.9, total / (total + 120)) : 0;
}

/** Same Brain: each answer's share of players, blending estimate and real counts. */
export function popularity(prompt, counts) {
  const est = estimate(prompt);
  const n = counts?.total || 0;
  const w = blendWeight(n);
  if (!w) return est;
  return new Map(prompt.answers.map((a) => [a, (1 - w) * est.get(a) + (w * (counts.by[a] || 0)) / n]));
}

/** Answers from most to least popular (ties keep the estimated order). */
export function ranking(prompt, shares) {
  const estOrder = new Map(prompt.answers.map((a, i) => [a, prompt.top.includes(a) ? prompt.top.indexOf(a) : 10 + i]));
  return prompt.answers.slice().sort((a, b) => shares.get(b) - shares.get(a) || estOrder.get(a) - estOrder.get(b));
}

export const TIERS = [
  { key: 'top1', label: '#1 ANSWER', short: '#1', points: 100, bars: 5 },
  { key: 'top3', label: 'TOP 3', short: 'TOP 3', points: 70, bars: 4 },
  { key: 'top5', label: 'TOP 5', short: 'TOP 5', points: 50, bars: 3 },
  { key: 'top10', label: 'TOP 10', short: 'TOP 10', points: 30, bars: 2 },
  { key: 'rare', label: 'ON THE LIST', short: 'LISTED', points: 10, bars: 1 },
];
export const MISS = { key: 'miss', label: 'NO ANSWER', short: '--', points: 0, bars: 0 };

export function tierFor(rank) {
  if (rank === 0) return TIERS[0];
  if (rank < 3) return TIERS[1];
  if (rank < 5) return TIERS[2];
  if (rank < 10) return TIERS[3];
  return TIERS[4];
}

/** Later prompts are worth more: x1.0, x1.1, x1.2 ... */
export const multiplier = (i) => Math.round((1 + i * 0.1) * 10) / 10;

/** Same Brain score for one answer (answer null = no answer). */
export function sameScore(prompt, answer, counts, i) {
  const shares = popularity(prompt, counts);
  const order = ranking(prompt, shares);
  if (!answer) return { tier: MISS, rank: -1, points: 0, shares, order };
  const rank = order.indexOf(answer);
  const tier = tierFor(rank);
  return { tier, rank, points: Math.round(tier.points * multiplier(i)), shares, order };
}

// ---- Oddball ----
export const LEVELS = [
  { key: 'basic', label: 'BASIC', min: 0.1, points: 10 },
  { key: 'common', label: 'COMMON', min: 0.04, points: 25 },
  { key: 'uncommon', label: 'UNCOMMON', min: 0.015, points: 45 },
  { key: 'rare', label: 'RARE', min: 0.006, points: 65 },
  { key: 'very-rare', label: 'VERY RARE', min: 0.0025, points: 85 },
  { key: 'unheard', label: 'UNHEARD OF', min: 0, points: 100 },
];

/** Share of players who gave this answer: real counts, seeded with the estimate. */
export function rarity(prompt, answer, counts) {
  const est = estimate(prompt).get(answer) || 0;
  const n = counts?.total || 0;
  const c = counts?.by[answer] || 0;
  return (est * PRIOR + c) / (PRIOR + n);
}

/** Oddball level for one answer. Nobody else saying it, out of 20+ players, is "unheard of". */
export function oddScore(prompt, answer, counts) {
  if (!answer) return { level: null, index: -1, points: 0, share: 1 };
  const share = rarity(prompt, answer, counts);
  let index = LEVELS.findIndex((l) => share >= l.min);
  const n = counts?.total || 0;
  if (n >= 20 && !(counts.by[answer] > 0)) index = LEVELS.length - 1;
  const level = LEVELS[index];
  return { level, index, points: level.points, share };
}

/** Takes this player's own answers back out of counts fetched after they submitted. */
export function withoutMine(counts, answer) {
  if (!counts || !answer) return counts;
  const by = { ...counts.by };
  if (by[answer] > 0) by[answer] -= 1;
  return { total: Math.max(0, counts.total - 1), by };
}
