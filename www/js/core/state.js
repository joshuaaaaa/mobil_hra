/* =========================================================
   state.js – uložení hry (běží celé v telefonu, offline)
   ========================================================= */

const KEY = 'tuzkozver.save.v1';

export const STAT_KEYS = ['hunger', 'energy', 'joy', 'clean', 'love'];

export const STAT_META = {
  hunger: { icon: '🍎', name: 'Sytost' },
  energy: { icon: '⚡', name: 'Energie' },
  joy:    { icon: '😄', name: 'Radost' },
  clean:  { icon: '🛁', name: 'Čistota' },
  love:   { icon: '💗', name: 'Láska' },
};

export function defaultState() {
  const now = Date.now();
  return {
    v: 1,
    created: now,
    pet: { species: null, name: '', born: now, hatched: false, hatchTaps: 0 },
    stats: { hunger: 70, energy: 80, joy: 75, clean: 85, love: 70 },
    meta: {
      lastTick: now, xp: 0, level: 1, coins: 15, smart: 0,
      sick: false, sickSince: 0, vitaminUntil: 0,
      asleep: false, sleepStart: 0,
      streak: 1, lastDay: dayKey(now), daysCared: 1,
      lastEvent: 0, notifiedToday: 0, notifyDay: dayKey(now),
    },
    settings: {
      paused: false, pausedAt: 0, pausedTotal: 0,
      quiet: { on: true, from: '20:30', to: '07:00' },
      notify: { on: true, max: 4 },
      daily: { on: true, time: '16:30' },
      sound: true, calm: false, bigtext: false,
    },
    inv: {
      food: { granule: 3, voda: 3, seno: 2 },
      items: {},
      wear: [],
    },
    counters: { feed: 0, cuddle: 0, wash: 0, play: 0, game: 0, quizok: 0, math: 0, school: 0, sleep: 0 },
    daily: { date: dayKey(now), tasks: [] },
    badges: [],
    diary: [],
    facts: [],
    album: [],
  };
}

export function dayKey(ts = Date.now()) {
  const d = new Date(ts);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

let state = null;

export function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      state = mergeDeep(defaultState(), parsed);
      return state;
    }
  } catch (e) { console.warn('Uložená hra je poškozená, začínáme znovu.', e); }
  state = defaultState();
  return state;
}

export function get() { return state || load(); }

let saveTimer = null;
export function save(immediate = false) {
  if (!state) return;
  if (immediate) { writeNow(); return; }
  clearTimeout(saveTimer);
  saveTimer = setTimeout(writeNow, 350);
}
function writeNow() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); }
  catch (e) { console.warn('Nepodařilo se uložit hru.', e); }
}

export function reset() {
  try { localStorage.removeItem(KEY); } catch (e) { /* nevadí */ }
  state = defaultState();
  return state;
}

export function hasSave() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return false;
    const p = JSON.parse(raw);
    return !!(p && p.pet && p.pet.species);
  } catch (e) { return false; }
}

/** Sloučí uložená data s výchozími (aby staré uložení nechybělo klíče). */
function mergeDeep(base, over) {
  if (Array.isArray(base)) return Array.isArray(over) ? over : base;
  if (typeof base !== 'object' || base === null) return over === undefined ? base : over;
  const out = { ...base };
  for (const k of Object.keys(base)) {
    if (over && Object.prototype.hasOwnProperty.call(over, k)) out[k] = mergeDeep(base[k], over[k]);
  }
  // klíče navíc (např. položky inventáře) ponecháme
  if (over && typeof over === 'object') {
    for (const k of Object.keys(over)) if (!(k in out)) out[k] = over[k];
  }
  return out;
}
