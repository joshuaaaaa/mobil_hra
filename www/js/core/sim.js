/* =========================================================
   sim.js – pravidla hry
   Důležité: mazlíček NIKDY neumře a za nehraní se netrestá.
   Ukazatele mají spodní hranici, pod kterou nespadnou,
   a doba nepřítomnosti se počítá nejvýš 12 hodin.
   ========================================================= */
import { get, save, dayKey, STAT_KEYS } from './state.js';
import { SPECIES_BY_ID, stageFor } from '../data/species.js';
import { FOOD_BY_ID, DAILY_TASKS, BADGES, EVENTS } from '../data/content.js';

export const FLOOR = 10;              // pod tuhle hodnotu ukazatel nespadne
const MAX_OFFLINE_H = 12;             // víc než 12 hodin nepřítomnosti se nepočítá
const SOFT_AFTER_H = 6;               // po 6 hodinách ubývá všechno pomaleji
const STEP_MIN = 10;                  // simulace po deseti minutách

const RATE_AWAKE  = { hunger: -4.5, energy: -3.2, joy: -4.0, clean: -2.6, love: -3.4 };
const RATE_ASLEEP = { hunger: -1.6, energy: 14.0, joy: -0.8, clean: -0.6, love: -0.8 };

/* ---------------- čas a noční klid ---------------- */
export function parseHM(str) {
  const [h, m] = String(str || '0:00').split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

export function minutesOfDay(ts) {
  const d = new Date(ts);
  return d.getHours() * 60 + d.getMinutes();
}

/** Je v daném čase noční klid? Zvládá i přechod přes půlnoc. */
export function isQuietAt(s, ts) {
  const q = s.settings.quiet;
  if (!q.on) return false;
  const from = parseHM(q.from), to = parseHM(q.to), m = minutesOfDay(ts);
  return from <= to ? (m >= from && m < to) : (m >= from || m < to);
}

export function isQuietNow(s = get()) { return isQuietAt(s, Date.now()); }
export function isPaused(s = get()) { return !!s.settings.paused; }

/** Spí mazlíček? (ručně uspaný, nebo je noční klid) */
export function isAsleep(s = get()) { return !!s.meta.asleep || isQuietNow(s); }

/* ---------------- hlavní tik ---------------- */
/**
 * Dopočítá, co se stalo od posledního spuštění.
 * Vrací shrnutí pro uvítací okno.
 */
export function tick(now = Date.now()) {
  const s = get();
  const before = { ...s.stats };
  const last = s.meta.lastTick || now;
  let elapsed = now - last;
  const summary = { hours: elapsed / 3600000, capped: false, paused: false, changes: {}, events: [] };

  if (elapsed <= 0) { s.meta.lastTick = now; return summary; }

  if (isPaused(s)) {
    // pauza = čas pro mazlíčka neběží
    s.meta.lastTick = now;
    s.settings.pausedTotal += elapsed;
    summary.paused = true;
    save();
    return summary;
  }

  const maxMs = MAX_OFFLINE_H * 3600000;
  let from = last;
  if (elapsed > maxMs) { from = now - maxMs; summary.capped = true; }

  const stepMs = STEP_MIN * 60000;
  let cursor = from;
  let hoursDone = 0;

  while (cursor < now) {
    const chunk = Math.min(stepMs, now - cursor);
    const hrs = chunk / 3600000;
    const mid = cursor + chunk / 2;
    const sleeping = s.meta.asleep || isQuietAt(s, mid);
    const rates = sleeping ? RATE_ASLEEP : RATE_AWAKE;
    const soft = hoursDone > SOFT_AFTER_H ? 0.55 : 1;

    for (const k of STAT_KEYS) {
      const delta = rates[k] * hrs * soft * (k === 'energy' && rates[k] > 0 ? 1 : 1);
      s.stats[k] = clampStat(s.stats[k] + delta);
    }
    cursor += chunk;
    hoursDone += hrs;
  }

  s.meta.lastTick = now;
  rollDay(s, now);
  maybeSicken(s, now, hoursDone);

  for (const k of STAT_KEYS) summary.changes[k] = Math.round(s.stats[k] - before[k]);
  save();
  return summary;
}

export function clampStat(v) { return Math.max(FLOOR, Math.min(100, v)); }

/* ---------------- den, série, úkoly ---------------- */
export function rollDay(s = get(), now = Date.now()) {
  const today = dayKey(now);
  if (s.meta.lastDay !== today) {
    const y = new Date(now); y.setDate(y.getDate() - 1);
    s.meta.streak = (s.meta.lastDay === dayKey(y.getTime())) ? s.meta.streak + 1 : 1;
    s.meta.lastDay = today;
    s.meta.daysCared += 1;
    addDiary(s, `Nový den! Jsme spolu už ${s.meta.daysCared}. den.`);
  }
  if (s.meta.notifyDay !== today) { s.meta.notifyDay = today; s.meta.notifiedToday = 0; }
  if (s.daily.date !== today || !s.daily.tasks.length) {
    s.daily.date = today;
    s.daily.tasks = pickDailyTasks(now);
  }
}

function pickDailyTasks(now) {
  const seed = Number(dayKey(now).replace(/-/g, ''));
  const pool = [...DAILY_TASKS];
  const out = [];
  for (let i = 0; i < 3 && pool.length; i++) {
    const idx = (seed * (i + 7)) % pool.length;
    out.push({ id: pool[idx].id, prog: 0, done: false });
    pool.splice(idx, 1);
  }
  return out;
}

/** Zapíše pokrok do denních úkolů a vrátí hotové úkoly. */
export function trackProgress(kind, amount = 1) {
  const s = get();
  const finished = [];
  for (const t of s.daily.tasks) {
    const def = DAILY_TASKS.find(d => d.id === t.id);
    if (!def || def.track !== kind || t.done) continue;
    t.prog += amount;
    if (t.prog >= def.need) { t.done = true; addCoins(def.reward); finished.push(def); }
  }
  save();
  return finished;
}

/* ---------------- zkušenosti, úroveň, hvězdičky ---------------- */
export function xpNeeded(level) { return 50 + (level - 1) * 35; }

export function addXp(n) {
  const s = get();
  s.meta.xp += n;
  let leveled = 0;
  while (s.meta.xp >= xpNeeded(s.meta.level)) {
    s.meta.xp -= xpNeeded(s.meta.level);
    s.meta.level++; leveled++;
  }
  save();
  return leveled;
}

export function addCoins(n) {
  const s = get();
  s.meta.coins = Math.max(0, s.meta.coins + n);
  save();
  return s.meta.coins;
}

/* ---------------- nálada a stádium ---------------- */
export function mood(s = get()) {
  const w = { hunger: 1, energy: 0.8, joy: 1.2, clean: 0.7, love: 1.2 };
  let sum = 0, tot = 0;
  for (const k of STAT_KEYS) { sum += s.stats[k] * w[k]; tot += 100 * w[k]; }
  let m = sum / tot;
  if (s.meta.sick) m *= 0.75;
  return Math.max(0, Math.min(1, m));
}

export function stage(s = get()) {
  if (!s.pet.hatched) return { id: 'egg', name: 'vajíčko', scale: 0.55 };
  return stageFor(s.meta.daysCared);
}

export function species(s = get()) { return SPECIES_BY_ID[s.pet.species] || null; }

/** Který ukazatel je nejnaléhavější? */
export function neediest(s = get()) {
  let worst = null, val = 101;
  for (const k of STAT_KEYS) if (s.stats[k] < val) { val = s.stats[k]; worst = k; }
  return val < 45 ? worst : null;
}

/* ---------------- nemoc (nikdy smrtelná) ---------------- */
function maybeSicken(s, now, hours) {
  if (s.meta.sick || now < s.meta.vitaminUntil) return;
  const risky = s.stats.clean < 25 && s.stats.hunger < 30;
  if (risky && Math.random() < 0.12 * Math.max(1, hours)) {
    s.meta.sick = true; s.meta.sickSince = now;
    addDiary(s, 'Trochu jsem se nachladil. Nic vážného, jen kýchám.');
  }
}

export function cure(byMedicine = false) {
  const s = get();
  if (!s.meta.sick) return false;
  if (byMedicine || Date.now() - s.meta.sickSince > 10 * 3600000) {
    s.meta.sick = false;
    addDiary(s, 'Už mi je dobře! Díky za péči.');
    save();
    return true;
  }
  return false;
}

/* ---------------- deník ---------------- */
export function addDiary(s, text) {
  const st = s || get();
  st.diary.unshift({ ts: Date.now(), text });
  if (st.diary.length > 120) st.diary.length = 120;
  save();
}

/* ---------------- odznaky ---------------- */
export function checkBadges() {
  const s = get();
  const got = [];
  const has = id => s.badges.includes(id);
  const give = id => { if (!has(id)) { s.badges.push(id); got.push(BADGES.find(b => b.id === id)); } };

  if (s.pet.hatched) give('first');
  if (s.meta.daysCared >= 3) give('day3');
  if (s.meta.daysCared >= 7) give('day7');
  if (s.meta.daysCared >= 30) give('day30');
  if (s.counters.feed >= 50) give('feed50');
  if (s.counters.cuddle >= 50) give('cuddle50');
  if (s.counters.wash >= 20) give('clean20');
  if (s.counters.quizok >= 20) give('quiz20');
  if (s.counters.math >= 30) give('math30');
  if (s.counters.game >= 10) give('games10');
  if (s.meta.coins >= 100) give('rich100');
  const st = stage(s);
  if (st.id === 'adult' || st.id === 'wise') give('adult');
  if (st.id === 'wise') give('wise');
  if (s.facts.length >= 15) give('facts15');
  if (STAT_KEYS.every(k => s.stats[k] >= 90)) give('perfect');

  if (got.length) {
    for (const b of got) addDiary(s, `Získán odznak „${b.name}“!`);
    save();
  }
  return got;
}

/* ---------------- akce péče ---------------- */
export function feed(foodId) {
  const s = get();
  const sp = species(s);
  const f = FOOD_BY_ID[foodId];
  if (!f || !sp) return { ok: false };
  if (!(s.inv.food[foodId] > 0)) return { ok: false, msg: 'Tohle už doma nemáme.' };

  // špatná strava – nic se nestane, jen se poučíme
  if (!f.diet.includes(sp.diet)) {
    return {
      ok: false, learn: true,
      msg: `${s.pet.name} to očichal a odmítl. Je to ${dietName(sp.diet)} – ${dietDesc(sp.diet)}.`,
    };
  }
  if (s.stats.hunger > 95) return { ok: false, msg: `${s.pet.name} je úplně najedený. Až později!` };

  s.inv.food[foodId]--;
  if (s.inv.food[foodId] <= 0) delete s.inv.food[foodId];

  const like = sp.likes.includes(foodId);
  const bonus = like ? 1.35 : 1;
  s.stats.hunger = clampStat(s.stats.hunger + f.fill * bonus);
  s.stats.joy = clampStat(s.stats.joy + f.joy * bonus);
  if (f.sugar) s.stats.energy = clampStat(s.stats.energy + 8);
  if (f.id === 'voda') s.stats.clean = clampStat(s.stats.clean + 2);

  s.counters.feed++;
  addXp(4);
  trackProgress('feed');
  save();
  return { ok: true, like, msg: like ? `To je moje nejoblíbenější! 😍` : 'Mňam, děkuju!' };
}

export function cuddle() {
  const s = get();
  if (s.meta.asleep) return { ok: false, msg: `${s.pet.name} spí. Nechme ho odpočívat.` };
  s.stats.love = clampStat(s.stats.love + 16);
  s.stats.joy = clampStat(s.stats.joy + 9);
  s.counters.cuddle++;
  addXp(3);
  trackProgress('cuddle');
  save();
  return { ok: true };
}

export function wash() {
  const s = get();
  const soap = (s.inv.items.mydlo || 0) > 0;
  if (soap) { s.inv.items.mydlo--; if (!s.inv.items.mydlo) delete s.inv.items.mydlo; }
  s.stats.clean = clampStat(s.stats.clean + (soap ? 60 : 38));
  s.stats.joy = clampStat(s.stats.joy + (soap ? 6 : 3));
  s.counters.wash++;
  addXp(4);
  trackProgress('wash');
  save();
  return { ok: true, soap };
}

export function toggleSleep() {
  const s = get();
  s.meta.asleep = !s.meta.asleep;
  if (s.meta.asleep) {
    s.meta.sleepStart = Date.now();
    s.counters.sleep++;
    trackProgress('sleep');
    addXp(2);
  } else {
    const hrs = (Date.now() - s.meta.sleepStart) / 3600000;
    if ((s.inv.items.deka || 0) > 0) s.stats.energy = clampStat(s.stats.energy + hrs * 4);
  }
  save();
  return s.meta.asleep;
}

export function playWithToy(toyId) {
  const s = get();
  if (s.meta.asleep) return { ok: false, msg: `${s.pet.name} spí.` };
  const own = (s.inv.items[toyId] || 0) > 0;
  const joy = own ? 12 : 7;
  s.stats.joy = clampStat(s.stats.joy + joy);
  s.stats.energy = clampStat(s.stats.energy - 4);
  s.counters.play++;
  addXp(3);
  save();
  return { ok: true };
}

function dietName(d) {
  return { bylo: 'býložravec', maso: 'masožravec', vse: 'všežravec', foto: 'tvor živící se světlem' }[d] || d;
}
function dietDesc(d) {
  return { bylo: 'jí jenom rostliny', maso: 'potřebuje maso nebo ryby', vse: 'sní skoro cokoliv', foto: 'potřebuje světlo a vodu' }[d] || '';
}

/* ---------------- náhodná událost během dne ---------------- */
export function maybeEvent(now = Date.now()) {
  const s = get();
  if (isPaused(s) || isAsleep(s)) return null;
  const gap = 90 * 60000 + Math.random() * 120 * 60000;   // 1,5–3,5 hodiny
  if (now - (s.meta.lastEvent || 0) < gap) return null;
  s.meta.lastEvent = now;
  const ev = EVENTS[Math.floor(Math.random() * EVENTS.length)];
  s.stats.joy = clampStat(s.stats.joy + (ev.joy || 0));
  addDiary(s, ev.text);
  save();
  return ev;
}

/* ---------------- pauza ---------------- */
export function setPaused(on) {
  const s = get();
  const now = Date.now();
  if (on && !s.settings.paused) {
    tick(now);
    s.settings.paused = true;
    s.settings.pausedAt = now;
    addDiary(s, 'Hra byla pozastavena. Počkám tady, nikam nespěchám. 😴');
  } else if (!on && s.settings.paused) {
    s.settings.paused = false;
    s.meta.lastTick = now;
    const days = Math.floor((now - s.settings.pausedAt) / 86400000);
    addDiary(s, days > 0 ? `Vítej zpátky po ${days} dnech! Vůbec nic mi nechybí.` : 'Vítej zpátky!');
  }
  save();
  return s.settings.paused;
}
