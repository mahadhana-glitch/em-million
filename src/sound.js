// Tiny 8-bit sound kit built on the Web Audio API. No audio files.
import { load, save } from './storage.js';

let ctx = null;
let master = null;
let muted = !!load('muted', false);
const listeners = new Set();

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

function tone(freq, dur, { type = 'square', vol = 0.12, slide = 0, delay = 0 } = {}) {
  const c = audio();
  if (!c) return;
  const t = c.currentTime + delay;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(master);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function noise(dur, vol = 0.1) {
  const c = audio();
  if (!c) return;
  const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = c.createBufferSource();
  const gain = c.createGain();
  gain.gain.value = vol;
  src.buffer = buf;
  src.connect(gain).connect(master);
  src.start();
}

const SFX = {
  click: () => tone(880, 0.04, { vol: 0.06 }),
  move: () => tone(330, 0.05, { type: 'triangle', vol: 0.15 }),
  flip: () => tone(520, 0.06, { slide: 300, vol: 0.07 }),
  blip: () => tone(660, 0.06, { vol: 0.08 }),
  eat: () => { tone(740, 0.05); tone(990, 0.07, { delay: 0.05 }); },
  hit: () => tone(220, 0.05, { vol: 0.1 }),
  brick: () => tone(520 + Math.random() * 200, 0.05, { vol: 0.08 }),
  score: () => { tone(660, 0.06); tone(880, 0.06, { delay: 0.06 }); tone(1320, 0.1, { delay: 0.12 }); },
  coin: () => { tone(988, 0.06); tone(1319, 0.2, { delay: 0.06 }); },
  error: () => tone(140, 0.15, { type: 'sawtooth', vol: 0.08 }),
  boom: () => { noise(0.4, 0.25); tone(110, 0.4, { slide: -80, type: 'sawtooth', vol: 0.1 }); },
  lose: () => { tone(392, 0.15); tone(330, 0.15, { delay: 0.15 }); tone(262, 0.3, { delay: 0.3, slide: -100 }); },
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.12, { delay: i * 0.1 })),
  drop: () => tone(600, 0.12, { slide: -420, type: 'triangle', vol: 0.15 }),
};

export function play(name) {
  if (muted || !SFX[name]) return;
  try {
    SFX[name]();
  } catch {
    /* audio is optional */
  }
}

export function isMuted() {
  return muted;
}

export function setMuted(value) {
  muted = !!value;
  save('muted', muted);
  listeners.forEach((fn) => fn(muted));
}

export function onMuteChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
