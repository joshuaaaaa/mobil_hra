/* =========================================================
   ui.js – obrazovky, okna, bublinky a hlášky
   ========================================================= */
import { sfx } from '../core/audio.js';

export const $ = sel => document.querySelector(sel);
export const $$ = sel => [...document.querySelectorAll(sel)];

let current = null;
const listeners = [];

export function onScreen(fn) { listeners.push(fn); }

export function showScreen(id) {
  $$('.screen').forEach(s => s.classList.toggle('active', s.id === id));
  current = id;
  $$('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.goto === id));
  listeners.forEach(fn => { try { fn(id); } catch (e) { console.error(e); } });
  window.scrollTo(0, 0);
}

export function currentScreen() { return current; }

/* ---------------- toast ---------------- */
export function toast(msg, ms = 2600) {
  const host = $('#toast-host');
  const t = document.createElement('div');
  t.className = 'toast';
  t.textContent = msg;
  host.append(t);
  setTimeout(() => t.remove(), ms);
}

/* ---------------- modální okno ---------------- */
export function modal({ title = '', body = '', actions = [], dismissable = true }) {
  const back = $('#modal');
  $('#modal-title').textContent = title;
  const b = $('#modal-body');
  b.innerHTML = '';
  if (typeof body === 'string') b.innerHTML = body; else b.append(body);
  const acts = $('#modal-actions');
  acts.innerHTML = '';

  const close = () => { back.hidden = true; };
  if (!actions.length) actions = [{ text: 'Dobře', primary: true }];
  for (const a of actions) {
    const btn = document.createElement('button');
    btn.className = 'btn' + (a.primary ? ' btn-primary' : a.danger ? ' btn-danger' : ' btn-ghost');
    btn.textContent = a.text;
    btn.onclick = () => { sfx.tap(); close(); a.onClick && a.onClick(); };
    acts.append(btn);
  }
  back.onclick = e => { if (dismissable && e.target === back) close(); };
  back.hidden = false;
  return close;
}

export function closeModal() { $('#modal').hidden = true; }

/* ---------------- letící ikonky nad mazlíčkem ---------------- */
export function fx(symbol, count = 1) {
  const layer = $('#fx-layer');
  if (!layer) return;
  for (let i = 0; i < count; i++) {
    const s = document.createElement('div');
    s.className = 'fx';
    s.textContent = symbol;
    s.style.left = (30 + Math.random() * 40) + '%';
    s.style.bottom = (25 + Math.random() * 20) + '%';
    s.style.animationDelay = (i * 0.12) + 's';
    layer.append(s);
    setTimeout(() => s.remove(), 1600 + i * 130);
  }
}

/* ---------------- bublina s textem ---------------- */
let speechTimer = null;
export function say(text, ms = 3600) {
  const sp = $('#speech');
  if (!sp) return;
  sp.textContent = text;
  sp.hidden = false;
  clearTimeout(speechTimer);
  speechTimer = setTimeout(() => { sp.hidden = true; }, ms);
}

/* ---------------- jednoduchá smyčka vykreslování ---------------- */
let raf = 0, drawFn = null, t0 = performance.now();
export function startLoop(fn) {
  drawFn = fn;
  if (raf) return;
  const step = now => {
    raf = requestAnimationFrame(step);
    if (drawFn) {
      try { drawFn((now - t0) / 1000); } catch (e) { console.error(e); stopLoop(); }
    }
  };
  raf = requestAnimationFrame(step);
}
export function stopLoop() {
  cancelAnimationFrame(raf);
  raf = 0; drawFn = null;
}
