// Same Brain: name the answer most people would give. Six daily prompts
// (the same for everyone), 30 seconds each; the more popular your answer
// on that prompt's board, the more points, and later prompts are worth
// more. Split Mind is the daily twist: one common AND one rare answer.
// The boards start from estimates and follow real answers as people play.
import './style.css';
import { crowdGame } from '../../src/crowd/game.js';
import { sameScore, oddScore, multiplier } from '../../src/crowd/score.js';
import { display } from '../../src/crowd/text.js';
import { radarHTML, oneIn } from '../../src/crowd/radar.js';
import { escapeHTML } from '../../src/pixel.js';

const pct = (x) => (x < 0.01 ? '&lt;1%' : `${Math.round(x * 100)}%`);
const one = [{ key: 'answer', label: 'YOUR ANSWER', kind: 'common' }];

function board(res, mine, ctx) {
  const shares = res.shares;
  const top = res.order.slice(0, 10);
  const rows = top.map((a, i) => `<div class="sb-row${a === mine ? ' mine' : ''}" style="--n:${i}">
      <span class="sb-n">${i + 1}</span><span class="sb-a">${escapeHTML(display(a))}</span><span class="sb-s">${pct(shares.get(a))}</span></div>`);
  if (mine && res.rank >= 10) {
    rows.push(`<div class="sb-row mine extra" style="--n:10"><span class="sb-n">${res.rank + 1}</span><span class="sb-a">${escapeHTML(display(mine))}</span><span class="sb-s">${pct(shares.get(mine))}</span></div>`);
  }
  const n = ctx.counts.common?.total || 0;
  const src = ctx.estimated ? 'ESTIMATED BOARD (OFFLINE)' : n >= 25 ? `BOARD FROM ${n.toLocaleString('en-US')} PLAYERS + ESTIMATE` : `ESTIMATED BOARD &middot; ${n} REAL ANSWER${n === 1 ? '' : 'S'} SO FAR`;
  return `<div class="sb-board" role="list" aria-label="Top answers">${rows.join('')}</div><p class="cw-src">${src}</p>`;
}

export default crowdGame({
  id: 'same-brain',
  name: 'SAME BRAIN',
  goal: 'the answer you think most people would give',
  howTo: [
    'Each prompt asks you to name something. Type the answer you think most people would give, then press Enter.',
    'Points depend on where your answer sits on the board: #1 100, top 3 70, top 5 50, top 10 30, anything else on the list 10. Each prompt is worth a bit more than the last.',
    'If an answer gets NOT ON THE LIST, try another before the 30 seconds run out.',
    'Split Mind: give one common answer (scored like Same Brain) and one rare answer (scored by how few players said it).',
    'The daily prompts are the same for everyone, and a prompt doesn\'t come back as a daily for at least two months. The boards follow real answers as people play.',
    'Practice deals random prompts that aren\'t coming up as dailies soon, so it never spoils one.',
  ],
  modes: [
    { key: 'daily', label: 'DAILY', daily: true, slice: 'same', count: 6, seconds: 30, fields: one },
    { key: 'split', label: 'SPLIT MIND', daily: true, slice: 'split', count: 3, seconds: 45, fields: [{ key: 'common', label: 'COMMON ANSWER', kind: 'common' }, { key: 'rare', label: 'RARE ANSWER', kind: 'rare' }] },
    { key: 'practice', label: 'PRACTICE', daily: false, count: 6, seconds: 30, fields: one },
  ],
  multiplier,
  score(prompt, answers, counts, i, mode) {
    if (mode.key !== 'split') {
      const r = sameScore(prompt, answers.answer, counts.common, i);
      return { ...r, parts: { answer: r } };
    }
    const c = sameScore(prompt, answers.common, counts.common, i);
    const r = oddScore(prompt, answers.rare, counts.rare);
    return { points: c.points + r.points, shares: c.shares, order: c.order, rank: c.rank, tier: c.tier, parts: { common: c, rare: r } };
  },
  bars(result, field) {
    const p = result.parts[field];
    if (field === 'rare') return p.index + 1; // 0..6
    return p.tier.bars; // 0..5
  },
  detail(el, prompt, answers, result, ctx) {
    const split = ctx.mode.key === 'split';
    const mine = split ? answers.common : answers.answer;
    const c = split ? result.parts.common : result;
    const mult = multiplier(ctx.i);
    let html = `<p class="cw-prompt">${escapeHTML(prompt.text)}</p>`;
    html += `<p class="cw-you">${split ? 'COMMON: ' : 'YOU: '}<b>${mine ? escapeHTML(display(mine)) : 'NO ANSWER'}</b><br>${escapeHTML(c.tier.label)} &middot; <span class="cw-pts">+${c.points}</span>${mine && mult > 1 ? ` (${c.tier.points} x${mult.toFixed(1)})` : ''}</p>`;
    html += board(c, mine, ctx);
    if (split) {
      const r = result.parts.rare;
      html += `<p class="cw-you">RARE: <b>${answers.rare ? escapeHTML(display(answers.rare)) : 'NO ANSWER'}</b><br>${r.level ? `${escapeHTML(r.level.label)} &middot; ${oneIn(r.share)} &middot; <span class="cw-pts">+${r.points}</span>` : '<span class="cw-pts">+0</span>'}</p>`;
      html += radarHTML(r.index, { small: true });
    }
    el.innerHTML = html;
  },
});

