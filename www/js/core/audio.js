/* =========================================================
   audio.js – jednoduché pípání a melodie (bez zvukových souborů)
   ========================================================= */
import { get } from './state.js';

let ctx = null;

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

export function unlock() { ac(); }

function beep(freq, dur = 0.12, type = 'sine', vol = 0.14, delay = 0) {
  const s = get();
  if (!s.settings.sound) return;
  const a = ac(); if (!a) return;
  const t0 = a.currentTime + delay;
  const osc = a.createOscillator();
  const g = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(vol, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g); g.connect(a.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}

function slide(f1, f2, dur = 0.25, type = 'triangle', vol = 0.14) {
  const s = get();
  if (!s.settings.sound) return;
  const a = ac(); if (!a) return;
  const t0 = a.currentTime;
  const osc = a.createOscillator(), g = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(f1, t0);
  osc.frequency.exponentialRampToValueAtTime(Math.max(40, f2), t0 + dur);
  g.gain.setValueAtTime(0.001, t0);
  g.gain.linearRampToValueAtTime(vol, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g); g.connect(a.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}

export const sfx = {
  tap:    () => beep(660, 0.06, 'square', 0.07),
  ok:     () => { beep(660, 0.1, 'triangle'); beep(880, 0.14, 'triangle', 0.13, 0.09); },
  good:   () => { beep(523, 0.1); beep(659, 0.1, 'sine', 0.14, 0.08); beep(784, 0.18, 'sine', 0.14, 0.16); },
  bad:    () => slide(320, 150, 0.28, 'sawtooth', 0.1),
  eat:    () => { beep(400, 0.07, 'square', 0.1); beep(520, 0.07, 'square', 0.1, 0.09); beep(300, 0.1, 'square', 0.08, 0.18); },
  purr:   () => slide(180, 220, 0.5, 'sine', 0.09),
  splash: () => slide(900, 300, 0.35, 'sine', 0.11),
  sleep:  () => slide(400, 180, 0.6, 'sine', 0.09),
  coin:   () => { beep(988, 0.08, 'square', 0.1); beep(1319, 0.16, 'square', 0.1, 0.07); },
  level:  () => { [523, 659, 784, 1047].forEach((f, i) => beep(f, 0.16, 'triangle', 0.13, i * 0.1)); },
  hatch:  () => { [392, 523, 659, 784, 1047].forEach((f, i) => beep(f, 0.2, 'sine', 0.14, i * 0.13)); },
  pop:    () => beep(880, 0.05, 'sine', 0.09),
  buzz:   () => beep(140, 0.18, 'sawtooth', 0.09),
};

/** Krátká melodie pro hru „zopakuj tón“. */
export function tone(i, dur = 0.3) {
  const table = [329.6, 415.3, 493.9, 587.3];
  beep(table[i % 4], dur, 'triangle', 0.16);
}
