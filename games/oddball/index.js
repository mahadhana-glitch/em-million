// Oddball: name something nobody else thought of. Five daily prompts
// (the same for everyone), 30 seconds each; the fewer players who gave
// your answer, the higher it climbs on the radar, from Basic to Unheard of.
// Rarity comes from real answers, started from an estimate for early
// players. Offline, answers wait in this browser and are scored later.
import { crowdGame } from '../../src/crowd/game.js';
import { oddScore, LEVELS } from '../../src/crowd/score.js';
import { display } from '../../src/crowd/text.js';
import { radarHTML, oneIn } from '../../src/crowd/radar.js';
import { escapeHTML } from '../../src/pixel.js';

const one = [{ key: 'answer', label: 'YOUR ANSWER', kind: 'rare' }];

export default crowdGame({
  id: 'oddball',
  name: 'ODDBALL',
  goal: 'a real answer that hardly anyone else would think of',
  holdWhenOffline: true,
  howTo: [
    'Each prompt asks you to name something. Give a real answer that hardly anyone else would think of, then press Enter.',
    `The fewer players who said it, the higher it climbs: ${LEVELS.map((l) => `${l.label} ${l.points}`).join(', ')}.`,
    'Only answers on the prompt\'s list count. If you get NOT ON THE LIST, try another before the 30 seconds run out.',
    'The daily prompts are the same for everyone, and a prompt doesn\'t come back as a daily for at least two months. Rarity comes from everyone\'s answers, so scores can shift as more people play.',
    'Practice deals random prompts that aren\'t coming up as dailies soon, so it never spoils one.',
  ],
  modes: [
    { key: 'daily', label: 'DAILY', daily: true, slice: 'odd', count: 5, seconds: 30, fields: one },
    { key: 'practice', label: 'PRACTICE', daily: false, count: 5, seconds: 30, fields: one },
  ],
  score(prompt, answers, counts) {
    return oddScore(prompt, answers.answer, counts.rare);
  },
  bars: (result) => result.index + 1,
  detail(el, prompt, answers, result, ctx) {
    const n = ctx.counts.rare?.total || 0;
    el.innerHTML = `<p class="cw-prompt">${escapeHTML(prompt.text)}</p>
      <p class="cw-you">YOU: <b>${answers.answer ? escapeHTML(display(answers.answer)) : 'NO ANSWER'}</b><br>
      ${result.level ? `${escapeHTML(result.level.label)} &middot; <span class="cw-pts">+${result.points}</span>` : '<span class="cw-pts">+0</span>'}</p>
      ${radarHTML(result.index)}
      ${result.level ? `<p class="cw-dim">${oneIn(result.share)} would say that.</p>` : ''}
      <p class="cw-src">${ctx.estimated ? 'FROM ESTIMATES (OFFLINE)' : `${n.toLocaleString('en-US')} OTHER PLAYER${n === 1 ? '' : 'S'} SO FAR, PLUS AN ESTIMATE`}</p>`;
  },
});
