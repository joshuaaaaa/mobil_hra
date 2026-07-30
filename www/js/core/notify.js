/* =========================================================
   notify.js – upozornění „mazlíček tě potřebuje“
   V APK (Capacitor) používá opravdová systémová oznámení,
   v prohlížeči/PWA se použije Notification API.
   Nikdy neposílá nic v noci ani při pauze.
   ========================================================= */
import { get, save, dayKey } from './state.js';
import { isQuietAt, isPaused, parseHM } from './sim.js';
import { NEED_LINES } from '../data/content.js';

const Cap = () => (window.Capacitor?.Plugins?.LocalNotifications) || null;
let webTimers = [];

export async function requestPermission() {
  const cap = Cap();
  if (cap) {
    try {
      const r = await cap.requestPermissions();
      return r.display === 'granted';
    } catch (e) { return false; }
  }
  if ('Notification' in window) {
    if (Notification.permission === 'granted') return true;
    if (Notification.permission === 'denied') return false;
    try { return (await Notification.requestPermission()) === 'granted'; } catch (e) { return false; }
  }
  return false;
}

export function canNotify() {
  const s = get();
  if (!s.settings.notify.on) return false;
  if (isPaused(s)) return false;
  const cap = Cap();
  if (cap) return true;
  return ('Notification' in window) && Notification.permission === 'granted';
}

/** Najde nejbližší čas mimo noční klid. */
function nextAllowed(s, ts) {
  let t = ts;
  for (let i = 0; i < 48 && isQuietAt(s, t); i++) t += 30 * 60000;
  return t;
}

function needMessage() {
  const s = get();
  const name = s.pet.name || 'Mazlíček';
  const order = ['hunger', 'joy', 'love', 'clean', 'energy'];
  let worst = 'joy', val = 101;
  for (const k of order) if (s.stats[k] < val) { val = s.stats[k]; worst = k; }
  const lines = NEED_LINES[worst] || NEED_LINES.joy;
  return { title: name, body: lines[Math.floor(Math.random() * lines.length)] };
}

/** Naplánuje připomínky na dnešek a zítřek. */
export async function scheduleAll() {
  const s = get();
  clearWeb();
  const cap = Cap();
  if (cap) { try { await cap.cancel({ notifications: await pendingIds(cap) }); } catch (e) { /* nevadí */ } }
  if (!canNotify()) return;

  const now = Date.now();
  const plans = [];

  // 1) pevná denní připomínka
  if (s.settings.daily.on) {
    const mins = parseHM(s.settings.daily.time);
    const d = new Date(); d.setHours(Math.floor(mins / 60), mins % 60, 0, 0);
    let t = d.getTime();
    if (t < now + 60000) t += 86400000;
    plans.push({ id: 1000, at: t, title: `${s.pet.name || 'Mazlíček'} čeká`, body: 'Máš chvilku? Stačí pár minut péče. 💛' });
  }

  // 2) náhodné během dne
  const max = Number(s.settings.notify.max) || 4;
  let cursor = now + (40 + Math.random() * 80) * 60000;
  for (let i = 0; i < max; i++) {
    cursor = nextAllowed(s, cursor);
    if (cursor > now + 26 * 3600000) break;
    const m = needMessage();
    plans.push({ id: 2000 + i, at: cursor, title: m.title, body: m.body });
    cursor += (110 + Math.random() * 160) * 60000;
  }

  if (cap) {
    try {
      await cap.schedule({
        notifications: plans.map(p => ({
          id: p.id, title: p.title, body: p.body,
          schedule: { at: new Date(p.at), allowWhileIdle: false },
          smallIcon: 'ic_stat_icon', channelId: 'pece',
        })),
      });
    } catch (e) { console.warn('Oznámení se nepodařilo naplánovat.', e); }
  } else {
    for (const p of plans) {
      const delay = p.at - Date.now();
      if (delay < 0 || delay > 6 * 3600000) continue;  // v prohlížeči jen na pár hodin dopředu
      webTimers.push(setTimeout(() => showNow(p.title, p.body), delay));
    }
  }
}

async function pendingIds(cap) {
  try {
    const r = await cap.getPending();
    return (r.notifications || []).map(n => ({ id: n.id }));
  } catch (e) { return []; }
}

export function clearWeb() {
  webTimers.forEach(clearTimeout);
  webTimers = [];
}

export function showNow(title, body) {
  const s = get();
  if (isPaused(s) || isQuietAt(s, Date.now())) return;
  const today = dayKey();
  if (s.meta.notifyDay !== today) { s.meta.notifyDay = today; s.meta.notifiedToday = 0; }
  if (s.meta.notifiedToday >= (Number(s.settings.notify.max) || 4) + 1) return;
  s.meta.notifiedToday++; save();

  const cap = Cap();
  if (cap) {
    cap.schedule({ notifications: [{ id: Math.floor(Math.random() * 100000) + 5000, title, body, channelId: 'pece' }] })
       .catch(() => {});
    return;
  }
  if ('Notification' in window && Notification.permission === 'granted') {
    try { new Notification(title, { body, icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', tag: 'tuzkozver' }); }
    catch (e) { /* některé prohlížeče vyžadují service worker */ }
  }
}

/** Vytvoří kanál oznámení (Android 8+). */
export async function initChannel() {
  const cap = Cap();
  if (!cap || !cap.createChannel) return;
  try {
    await cap.createChannel({
      id: 'pece', name: 'Péče o mazlíčka',
      description: 'Připomínky, že mazlíček něco potřebuje',
      importance: 3, visibility: 1,
    });
  } catch (e) { /* nevadí */ }
}
