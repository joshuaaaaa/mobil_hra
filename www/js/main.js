/* =========================================================
   main.js – propojení všeho dohromady
   ========================================================= */
import { $, $$, showScreen, currentScreen, toast, modal, closeModal, fx, say, startLoop, stopLoop, onScreen } from './ui/ui.js';
import { Sketch, drawPaper, fitCanvas, boxFor } from './render/pencil.js';
import { drawCreature, drawEgg } from './render/creature.js';
import { SPECIES, SPECIES_BY_ID, DIETS } from './data/species.js';
import { FOODS, FOOD_BY_ID, SHOP, BADGES, DAILY_TASKS, JOKES, NAME_IDEAS, QUIZ } from './data/content.js';
import * as S from './core/state.js';
import * as sim from './core/sim.js';
import * as notify from './core/notify.js';
import { sfx, unlock as unlockAudio } from './core/audio.js';
import { GAMES } from './games/games.js';

export const VERZE = '1.0.2';

const state = () => S.get();

let pickedSpecies = null;      // při zakládání hry
let action = null;             // probíhající animace akce
let actionStart = 0;
let gameCleanup = null;

/* =========================================================
   START
   ========================================================= */
function init() {
  S.load();
  sim.rollDay();
  applySettingsToDom();
  buildSpeciesGrid();
  buildGameList();
  buildShop();
  bindStatic();
  registerSW();
  notify.initChannel();

  const popis = `Tužkozvěř · verze ${VERZE} · ${isNative() ? 'aplikace' : 'prohlížeč'}`;
  for (const id of ['#version-line', '#version-welcome']) {
    const el = $(id);
    if (el) el.textContent = popis;
  }

  if (S.hasSave() && state().pet.species) {
    $('#btn-continue').hidden = false;
    $('#btn-start').textContent = 'Nová hra';
  }
  showScreen('screen-welcome');
  startWelcomeLoop();

  // pravidelný tik, i když je aplikace otevřená
  setInterval(() => {
    if (!state().pet.hatched) return;
    sim.tick();
    const ev = sim.maybeEvent();
    if (ev && currentScreen() === 'screen-home') { say(ev.text, 5000); fx('✨', 2); }
    if (currentScreen() === 'screen-home') refreshHome();
  }, 60000);

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      sim.tick();
      sim.rollDay();
      if (currentScreen() === 'screen-home') refreshHome();
    } else {
      S.save(true);
      if (state().pet.hatched) notify.scheduleAll();
    }
  });
  window.addEventListener('pagehide', () => S.save(true));
  document.addEventListener('pointerdown', unlockAudio, { once: true });
}

/* =========================================================
   ÚVODNÍ OBRAZOVKA
   ========================================================= */
function startWelcomeLoop() {
  const cv = $('#welcome-canvas');
  const demo = [...SPECIES];
  let idx = Math.floor(Math.random() * demo.length);
  let swapAt = 3;
  startLoop(t => {
    if (currentScreen() !== 'screen-welcome') return;
    if (t > swapAt) { idx = (idx + 1) % demo.length; swapAt = t + 3; }
    const box = boxFor(cv, { max: 320, ratio: 0.8 });
    const { ctx, w, h } = fitCanvas(cv, box.w, box.h);
    drawPaper(ctx, w, h, { margin: false });
    const sk = new Sketch(ctx);
    drawCreature(sk, { species: demo[idx], mood: 0.85, t }, { cx: w / 2, cy: h / 2 + 22, scale: Math.min(w, h) / 260 });
  });
}

/* =========================================================
   VÝBĚR DRUHU
   ========================================================= */
function buildSpeciesGrid() {
  const grid = $('#species-grid');
  grid.innerHTML = '';
  for (const sp of SPECIES) {
    const card = document.createElement('div');
    card.className = 'species-card';
    card.dataset.kind = sp.kind;
    card.dataset.birth = sp.birth;
    const cv = document.createElement('canvas');
    cv.width = 240; cv.height = 210;
    card.append(cv);
    const n = document.createElement('div'); n.className = 'sc-name'; n.textContent = sp.name;
    const k = document.createElement('div'); k.className = 'sc-kind';
    k.textContent = (sp.kind === 'fantasy' ? '✨ ' : '') + (sp.birth === 'egg' ? `🥚 ${sp.birthWord}` : `🍼 ${sp.birthWord}`);
    card.append(n, k);
    card.onclick = () => { sfx.tap(); openDetail(sp); };
    grid.append(card);
    // statický náhled
    requestAnimationFrame(() => {
      const ctx = cv.getContext('2d');
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      drawPaper(ctx, 240, 210, { margin: false, gap: 24 });
      const sk = new Sketch(ctx);
      sk.rough = 0.8;
      drawCreature(sk, { species: sp, mood: 0.8, t: 1.3, calm: true }, { cx: 120, cy: 118, scale: 0.72 });
    });
  }

  $$('#pick-filter .chip').forEach(ch => {
    ch.onclick = () => {
      sfx.tap();
      $$('#pick-filter .chip').forEach(c => c.classList.toggle('active', c === ch));
      const f = ch.dataset.filter;
      $$('#species-grid .species-card').forEach(c => {
        const ok = f === 'all' || c.dataset.kind === f || c.dataset.birth === f;
        c.style.display = ok ? '' : 'none';
      });
    };
  });
}

function openDetail(sp) {
  pickedSpecies = sp;
  $('#detail-title').textContent = sp.name;
  $('#detail-desc').textContent = sp.desc;
  const fl = $('#detail-facts');
  fl.innerHTML = '';
  sp.facts.forEach(f => { const li = document.createElement('li'); li.textContent = f; fl.append(li); });
  const tags = $('#detail-tags');
  const d = DIETS[sp.diet];
  tags.innerHTML = `
    <span class="tag">${d.icon} ${d.name}</span>
    <span class="tag">${sp.birth === 'egg' ? '🥚' : '🍼'} ${sp.birthWord}</span>
    <span class="tag">${sp.active === 'noc' ? '🌙 noční' : sp.active === 'soumrak' ? '🌆 za soumraku' : '☀️ denní'}</span>
    <span class="tag">${sp.kind === 'fantasy' ? '✨ fantasy' : '🐾 opravdové zvíře'}</span>
    <span class="tag">🔊 ${sp.sound}</span>`;
  showScreen('screen-detail');

  const cv = $('#detail-canvas');
  startLoop(t => {
    if (currentScreen() !== 'screen-detail') return;
    const box = boxFor(cv, { max: 300, ratio: 0.95, pad: 40 });
    const { ctx, w, h } = fitCanvas(cv, box.w, box.h);
    drawPaper(ctx, w, h, { margin: false });
    const sk = new Sketch(ctx);
    drawCreature(sk, { species: sp, mood: 0.85, t }, { cx: w / 2, cy: h / 2 + 20, scale: Math.min(w, h) / 250 });
  });
}

/* =========================================================
   JMÉNO
   ========================================================= */
function openNameScreen() {
  const sp = pickedSpecies;
  // „tvůj králíček“, ale „tvoje koťátko“ i „tvoje želvička“
  const tvuj = sp.rod === 'm' ? 'tvůj' : 'tvoje';
  $('#name-heading').textContent = `Jak se bude jmenovat ${tvuj} ${sp.name.toLowerCase()}?`;
  const inp = $('#name-input');
  inp.value = '';
  $('#name-err').hidden = true;

  const sug = $('#name-suggestions');
  sug.innerHTML = '';
  (NAME_IDEAS[sp.id] || []).forEach(n => {
    const b = document.createElement('button');
    b.textContent = n;
    b.onclick = () => { inp.value = n; sfx.tap(); };
    sug.append(b);
  });

  showScreen('screen-name');
  const cv = $('#name-canvas');
  startLoop(t => {
    if (currentScreen() !== 'screen-name') return;
    const box = boxFor(cv, { max: 300, ratio: 0.8, pad: 40 });
    const { ctx, w, h } = fitCanvas(cv, box.w, box.h);
    drawPaper(ctx, w, h, { margin: false });
    const sk = new Sketch(ctx);
    if (sp.birth === 'egg') drawEgg(sk, sp, { cx: w / 2, cy: h / 2, scale: Math.min(w, h) / 220 }, t, 0, 0);
    else drawCreature(sk, { species: sp, mood: 0.9, t }, { cx: w / 2, cy: h / 2 + 16, scale: Math.min(w, h) / 300 });
  });
}

function confirmName() {
  const raw = $('#name-input').value.trim().replace(/\s+/g, ' ');
  const err = $('#name-err');
  if (raw.length < 2) { err.textContent = 'Jméno musí mít aspoň 2 písmenka.'; err.hidden = false; return; }
  if (raw.length > 14) { err.textContent = 'Jméno je moc dlouhé (max. 14 znaků).'; err.hidden = false; return; }
  err.hidden = true;

  const s = S.reset();
  s.pet.species = pickedSpecies.id;
  s.pet.name = raw[0].toUpperCase() + raw.slice(1);
  s.pet.born = Date.now();
  s.pet.hatched = false;
  s.pet.hatchTaps = 0;
  if (!s.album.includes(pickedSpecies.id)) s.album.push(pickedSpecies.id);
  sim.addDiary(s, `${s.pet.name} přichází na svět!`);
  S.save(true);
  openHatch();
}

/* =========================================================
   LÍHNUTÍ / PROBOUZENÍ
   ========================================================= */
function openHatch() {
  const s = state();
  const sp = SPECIES_BY_ID[s.pet.species];
  const isEgg = sp.birth === 'egg';
  const need = 12;
  let taps = 0, shake = 0, done = false;

  $('#hatch-title').textContent = isEgg
    ? `${sp.birthWord[0].toUpperCase() + sp.birthWord.slice(1)} se hýbe!`
    : `${s.pet.name} se probouzí…`;
  $('#hatch-text').textContent = isEgg
    ? 'Klepej prstem, ať se ti někdo vyklube!'
    : 'Klepej jemně, ať se probudí.';
  $('#hatch-meter').style.width = '0%';
  $('#btn-hatch-done').hidden = true;
  showScreen('screen-hatch');

  const cv = $('#hatch-canvas');
  const tap = () => {
    if (done) return;
    taps++; shake = 1; sfx.tap();
    $('#hatch-meter').style.width = Math.min(100, (taps / need) * 100) + '%';
    if (taps >= need) {
      done = true;
      sfx.hatch();
      state().pet.hatched = true;
      S.save(true);
      $('#hatch-title').textContent = `Ahoj, já jsem ${s.pet.name}!`;
      $('#hatch-text').textContent = sp.lines[0];
      $('#btn-hatch-done').hidden = false;
      sim.checkBadges();
    }
  };
  cv.onpointerdown = tap;

  startLoop(t => {
    if (currentScreen() !== 'screen-hatch') return;
    const box = boxFor(cv, { max: 320, ratio: 0.95, pad: 40 });
    const { ctx, w, h } = fitCanvas(cv, box.w, box.h);
    drawPaper(ctx, w, h, { margin: false });
    const sk = new Sketch(ctx);
    shake = Math.max(0, shake - 0.03);
    const sc = Math.min(w, h) / 230;
    if (!done) {
      if (isEgg) drawEgg(sk, sp, { cx: w / 2, cy: h / 2, scale: sc }, t, taps / need, shake);
      else drawCreature(sk, { species: sp, mood: 0.5, t, asleep: taps < need, calm: true },
                        { cx: w / 2, cy: h / 2 + 20, scale: sc * 0.72 });
    } else {
      drawCreature(sk, { species: sp, mood: 1, t, action: 'play', actionT: (t % 2) / 2 },
                   { cx: w / 2, cy: h / 2 + 20, scale: sc * 0.78 });
    }
  });
}

/* =========================================================
   DOMOVSKÁ OBRAZOVKA
   ========================================================= */
function openHome(showWelcomeBack = false) {
  const summary = sim.tick();
  sim.rollDay();
  buildStats();
  refreshHome();
  showScreen('screen-home');
  startHomeLoop();
  notify.scheduleAll();

  if (showWelcomeBack && summary.hours > 1 && !summary.paused) {
    const s = state();
    const h = Math.round(summary.hours);
    const worst = sim.neediest();
    let text = `Byl jsi pryč ${h > 40 ? 'dlouho' : h + ' h'}. `;
    text += summary.capped ? 'Nebojte – dlouhá nepřítomnost se nepočítá celá, počítá se jen 12 hodin. ' : '';
    text += worst ? `${s.pet.name} by teď ocenil hlavně ${{ hunger: 'jídlo', energy: 'odpočinek', joy: 'zábavu', clean: 'koupel', love: 'pomazlení' }[worst]}.`
                  : `${s.pet.name} je v pohodě!`;
    modal({ title: `Vítej zpátky!`, body: `<p>${text}</p>` });
  }
  const got = sim.checkBadges();
  if (got.length) showBadgeModal(got);
}

function buildStats() {
  const host = $('#stats');
  host.innerHTML = '';
  for (const k of S.STAT_KEYS) {
    const m = S.STAT_META[k];
    const d = document.createElement('div');
    d.className = 'stat'; d.dataset.k = k;
    d.innerHTML = `<span class="s-i">${m.icon}</span><span class="s-bar"><span class="s-fill"></span></span>`;
    d.title = m.name;
    host.append(d);
  }
  const d = document.createElement('div');
  d.className = 'stat'; d.dataset.k = 'smart';
  d.innerHTML = `<span class="s-i">🧠</span><span class="s-bar"><span class="s-fill"></span></span>`;
  d.title = 'Chytrost';
  host.append(d);
}

function refreshHome() {
  const s = state();
  const sp = sim.species(s);
  if (!sp) return;
  const st = sim.stage(s);

  $('#hud-name').textContent = s.pet.name;
  $('#hud-stage').textContent = `${sp.name} · ${st.name} · ${s.meta.daysCared}. den · série ${s.meta.streak}🔥`;
  $('#hud-coins').textContent = `⭐ ${s.meta.coins}`;
  $('#games-coins').textContent = `⭐ ${s.meta.coins}`;
  $('#shop-coins').textContent = `⭐ ${s.meta.coins}`;
  $('#hud-level').textContent = `Lv ${s.meta.level}`;

  for (const k of S.STAT_KEYS) {
    const d = $(`.stat[data-k="${k}"]`); if (!d) continue;
    const v = s.stats[k];
    d.querySelector('.s-fill').style.width = v + '%';
    d.classList.toggle('low', v < 30);
    d.classList.toggle('mid', v >= 30 && v < 60);
  }
  const sm = $('.stat[data-k="smart"]');
  if (sm) sm.querySelector('.s-fill').style.width = Math.min(100, s.meta.smart) + '%';

  $('#flag-paused').hidden = !s.settings.paused;
  $('#flag-quiet').hidden = !sim.isQuietNow(s);
  $('#flag-sick').hidden = !s.meta.sick;

  const need = sim.neediest(s);
  const map = { hunger: 'feed', energy: 'sleep', joy: 'play', clean: 'wash', love: 'cuddle' };
  $$('#actions .act').forEach(b => b.classList.toggle('want', map[need] === b.dataset.act));

  // denní úkoly
  const qt = $('#quick-tasks');
  qt.innerHTML = '';
  for (const t of s.daily.tasks) {
    const def = DAILY_TASKS.find(d => d.id === t.id); if (!def) continue;
    const c = document.createElement('div');
    c.className = 'qt' + (t.done ? ' done' : '');
    c.innerHTML = `${def.icon} ${def.text} <b>${Math.min(t.prog, def.need)}/${def.need}</b>`;
    qt.append(c);
  }
}

function startHomeLoop() {
  const cv = $('#pet-canvas');
  cv.onpointerdown = e => {
    const s = state();
    if (s.settings.paused) { toast('Hra je pozastavená. Pusť ji v nastavení. ⏸'); return; }
    doAction('cuddle');
  };
  let nextChat = 6;
  startLoop(t => {
    if (currentScreen() !== 'screen-home') return;
    const s = state();
    const sp = sim.species(s); if (!sp) return;
    const st = sim.stage(s);
    const stage = cv.parentElement;
    const { ctx, w, h } = fitCanvas(cv, stage.clientWidth, stage.clientHeight);
    drawPaper(ctx, w, h);
    const sk = new Sketch(ctx);

    const asleep = sim.isAsleep(s);
    const actT = action ? (performance.now() - actionStart) / 1800 : 0;
    if (action && actT >= 1) action = null;

    drawCreature(sk, {
      species: sp,
      mood: sim.mood(s),
      t,
      asleep,
      action,
      actionT: actT,
      dirty: 1 - s.stats.clean / 100,
      wear: s.inv.wear,
      calm: s.settings.calm,
    }, { cx: w / 2, cy: h / 2 + h * 0.10, scale: Math.min(w / 250, h / 290) * st.scale * 1.55 });

    // občasná hláška
    if (t > nextChat && !s.settings.paused) {
      nextChat = t + 22 + Math.random() * 30;
      chatter();
    }
  });
}

function chatter() {
  const s = state();
  const sp = sim.species(s);
  if (!sp || sim.isAsleep(s)) return;
  const need = sim.neediest(s);
  const pool = [];
  if (need) pool.push(...(({
    hunger: ['V břiše mi kručí…', 'Nemáš něco k snědku?'],
    energy: ['Klížej se mi oči…', 'Uložíš mě?'],
    joy: ['Nudím se!', 'Pojď si hrát!'],
    clean: ['Cítím se ulepeně.', 'Koupel by bodla.'],
    love: ['Pohladíš mě?', 'Chybíš mi.'],
  })[need] || []));
  pool.push(...sp.lines);
  if (Math.random() < 0.22) pool.push(JOKES[Math.floor(Math.random() * JOKES.length)]);
  say(pool[Math.floor(Math.random() * pool.length)]);
}

/* =========================================================
   AKCE PÉČE
   ========================================================= */
function doAction(kind) {
  const s = state();
  if (s.settings.paused) { toast('Hra je pozastavená ⏸'); return; }
  if (!s.pet.hatched) return;
  sim.tick();

  switch (kind) {
    case 'feed': openFeedPicker(); return;
    case 'play': showScreen('screen-games'); return;
    case 'school': openSchool(); return;

    case 'cuddle': {
      const r = sim.cuddle();
      if (!r.ok) { toast(r.msg); return; }
      action = 'cuddle'; actionStart = performance.now();
      fx('💗', 3); sfx.purr();
      say(['Mňau… to je príma.', 'Ještě! Ještě!', 'Nejlepší chvilka dne.'][Math.floor(Math.random() * 3)], 2500);
      break;
    }
    case 'wash': {
      const r = sim.wash();
      action = 'wash'; actionStart = performance.now();
      fx('🫧', 4); sfx.splash();
      say(r.soap ? 'Voní to! A pěna všude!' : 'Brrr! …ale je to fajn.', 2600);
      break;
    }
    case 'sleep': {
      const now = sim.toggleSleep();
      action = null;
      sfx.sleep();
      say(now ? 'Dobrou noc… 💤' : 'Dobré ráno! Vyspal jsem se.', 2800);
      break;
    }
  }
  const got = sim.checkBadges();
  if (got.length) showBadgeModal(got);
  refreshHome();
}

/* ---------------- výběr jídla ---------------- */
function openFeedPicker() {
  const s = state();
  const sp = sim.species(s);
  const box = document.createElement('div');
  box.className = 'shop-grid';
  box.style.padding = '0';
  box.style.maxHeight = '52vh';

  const owned = Object.entries(s.inv.food).filter(([, n]) => n > 0);
  if (!owned.length) {
    box.innerHTML = '<p class="muted">Spíž je prázdná! Kup jídlo v obchodě 🛒</p>';
  }
  for (const [id, n] of owned) {
    const f = FOOD_BY_ID[id]; if (!f) continue;
    const item = document.createElement('div');
    item.className = 'shop-item';
    const fits = f.diet.includes(sp.diet);
    item.innerHTML = `<div class="si-i">${f.icon}</div><div class="si-n">${f.name}</div>
      <div class="si-d">${f.desc}</div><div class="owned-count">máš ${n}× ${fits ? '' : '· asi nebude chutnat'}</div>`;
    const b = document.createElement('button');
    b.className = 'si-b'; b.textContent = 'Nakrmit';
    b.onclick = () => {
      const r = sim.feed(id);
      closeModal();
      if (!r.ok) {
        sfx.buzz();
        say(r.msg, 5000);
        if (r.learn) {
          toast('💡 Naučil ses něco o jídelníčku!');
          if (!state().badges.includes('diet')) { state().badges.push('diet'); S.save(); }
        } else toast(r.msg);
      } else {
        action = 'eat'; actionStart = performance.now();
        fx(f.icon, 3); sfx.eat();
        say(r.msg, 2600);
        maybeUnlockFact();
      }
      refreshHome();
    };
    item.append(b);
    box.append(item);
  }
  modal({ title: 'Co dostane k jídlu?', body: box, actions: [{ text: 'Zavřít' }] });
}

/* ---------------- škola ---------------- */
function openSchool() {
  const s = state();
  const q = QUIZ[Math.floor(Math.random() * QUIZ.length)];
  const box = document.createElement('div');
  const grid = document.createElement('div');
  grid.className = 'opt-grid';
  box.innerHTML = `<p class="game-q" style="font-size:1.05rem">${q.q}</p>`;
  const opts = [...q.a].map((t, i) => ({ t, ok: i === 0 })).sort(() => Math.random() - 0.5);
  for (const o of opts) {
    const b = document.createElement('button');
    b.className = 'opt'; b.textContent = o.t;
    b.onclick = () => {
      [...grid.children].forEach(c => c.disabled = true);
      const st = state();
      if (o.ok) {
        b.classList.add('good'); sfx.good();
        st.meta.smart = Math.min(100, st.meta.smart + 4);
        st.counters.quizok++; st.counters.school++;
        st.stats.joy = sim.clampStat(st.stats.joy + 6);
        sim.addXp(8); sim.addCoins(4);
        sim.trackProgress('quizok'); sim.trackProgress('school');
      } else {
        b.classList.add('bad'); sfx.bad();
        st.meta.smart = Math.min(100, st.meta.smart + 1);
        st.counters.school++;
        sim.addXp(3);
        sim.trackProgress('school');
      }
      S.save();
      setTimeout(() => {
        closeModal();
        modal({ title: o.ok ? 'Správně! 🎉' : 'Skoro!', body: `<p>💡 ${q.w}</p>` });
        maybeUnlockFact();
        refreshHome();
      }, 900);
    };
    grid.append(b);
  }
  box.append(grid);
  modal({ title: '📚 Škola', body: box, actions: [{ text: 'Radši jindy' }] });
}

/* ---------------- objevování zajímavostí ---------------- */
function maybeUnlockFact() {
  const s = state();
  const all = [];
  for (const sp of SPECIES) sp.facts.forEach((f, i) => all.push({ id: `${sp.id}:${i}`, sp, f }));
  const unseen = all.filter(x => !s.facts.includes(x.id));
  if (!unseen.length) return;
  // přednostně o vlastním mazlíčkovi
  const mine = unseen.filter(x => x.sp.id === s.pet.species);
  const pool = (mine.length && Math.random() < 0.6) ? mine : unseen;
  const pick = pool[Math.floor(Math.random() * pool.length)];
  if (!pick) return;
  s.facts.push(pick.id);
  S.save();
  setTimeout(() => toast(`📖 Nová zajímavost o: ${pick.sp.name}`), 700);
}

/* =========================================================
   HRY
   ========================================================= */
function buildGameList() {
  const list = $('#game-list');
  list.innerHTML = '';
  for (const g of GAMES) {
    const c = document.createElement('div');
    c.className = 'game-card';
    c.innerHTML = `<div class="g-i">${g.icon}</div><div class="g-n">${g.name}</div><div class="g-d">${g.desc}</div>`;
    c.onclick = () => { sfx.tap(); runGame(g); };
    list.append(c);
  }
}

function runGame(g) {
  const s = state();
  if (s.settings.paused) { toast('Hra je pozastavená ⏸'); return; }
  if (sim.isAsleep(s)) { toast(`${s.pet.name} spí. Nech ho odpočinout 😴`); return; }
  if (s.stats.energy < 15) { toast(`${s.pet.name} je vyčerpaný. Nejdřív spánek!`); return; }

  const host = $('#game-host');
  host.innerHTML = '';
  host.hidden = false;
  $('#game-list').hidden = true;
  $('#games-hint').hidden = true;

  const head = document.createElement('div');
  head.className = 'game-head';
  const back = document.createElement('button');
  back.className = 'icon-btn'; back.textContent = '‹';
  back.onclick = () => exitGame();
  const h = document.createElement('h3'); h.textContent = `${g.icon} ${g.name}`;
  head.append(back, h);
  host.append(head);

  const arena = document.createElement('div');
  host.append(arena);

  gameCleanup = g.run(arena, res => finishGame(g, res)) || null;
}

function exitGame() {
  exitGameSafe();
  refreshHome();
}

function finishGame(g, res) {
  const s = state();
  if (gameCleanup) { try { gameCleanup(); } catch (e) { /* nevadí */ } gameCleanup = null; }
  s.counters.game++;
  s.stats.joy = sim.clampStat(s.stats.joy + 14);
  s.stats.energy = sim.clampStat(s.stats.energy - 7);
  if (g.id === 'quiz' || g.id === 'math' || g.id === 'word') s.meta.smart = Math.min(100, s.meta.smart + 3);
  sim.addCoins(res.coins || 0);
  const lvl = sim.addXp(res.xp || 0);
  sim.trackProgress('game');
  if (g.id === 'quiz') sim.trackProgress('quizok', res.score || 0);
  S.save();
  sfx.coin();
  if (lvl) sfx.level();

  modal({
    title: 'Konec hry!',
    body: `<p>${res.msg || ''}</p>
           <p><b>⭐ +${res.coins || 0} hvězdiček</b><br>✨ +${res.xp || 0} zkušeností<br>😄 ${state().pet.name} má velkou radost!</p>
           ${lvl ? `<p><b>🎉 Nová úroveň ${state().meta.level}!</b></p>` : ''}`,
    actions: [
      { text: 'Ještě jednou', onClick: () => runGame(g) },
      { text: 'Hotovo', primary: true, onClick: () => exitGame() },
    ],
  });
  const got = sim.checkBadges();
  if (got.length) setTimeout(() => showBadgeModal(got), 400);
}

/* =========================================================
   OBCHOD
   ========================================================= */
function buildShop(cat = 'food') {
  const grid = $('#shop-grid');
  grid.innerHTML = '';
  const s = state();
  const items = cat === 'food'
    ? FOODS.filter(f => f.price > 0).map(f => ({ ...f, cat: 'food' }))
    : SHOP.filter(i => i.cat === cat);

  for (const it of items) {
    const d = document.createElement('div');
    d.className = 'shop-item';
    const ownedN = cat === 'food' ? (s.inv.food[it.id] || 0) : (s.inv.items[it.id] || 0);
    const isWear = it.cat === 'wear';
    const worn = isWear && s.inv.wear.includes(it.id);
    d.innerHTML = `<div class="si-i">${it.icon}</div><div class="si-n">${it.name}</div>
      <div class="si-d">${it.desc}</div>
      <div class="owned-count">${ownedN ? `máš ${ownedN}×` : ''}</div>`;
    const b = document.createElement('button');
    b.className = 'si-b';
    if (isWear && ownedN) { b.textContent = worn ? '✓ Nasazeno' : 'Nasadit'; b.classList.add('owned'); }
    else b.textContent = `⭐ ${it.price}`;
    b.onclick = () => {
      const st = state();
      if (isWear && (st.inv.items[it.id] || 0) > 0) {
        const i = st.inv.wear.indexOf(it.id);
        if (i >= 0) st.inv.wear.splice(i, 1); else st.inv.wear.push(it.id);
        S.save(); sfx.pop(); buildShop(cat); refreshHome();
        return;
      }
      if (st.meta.coins < it.price) { sfx.buzz(); toast('Na tohle ještě nemáš dost hvězdiček ⭐'); return; }
      sim.addCoins(-it.price);
      if (cat === 'food') st.inv.food[it.id] = (st.inv.food[it.id] || 0) + 1;
      else st.inv.items[it.id] = (st.inv.items[it.id] || 0) + (it.uses || 1);
      S.save(); sfx.coin();
      toast(`Koupeno: ${it.name}!`);
      buildShop(cat); refreshHome();
    };
    d.append(b);
    grid.append(d);
  }
}

/* =========================================================
   KNIHA
   ========================================================= */
function buildBook(tab = 'diary') {
  const page = $('#book-page');
  const s = state();
  page.innerHTML = '';

  if (tab === 'diary') {
    if (!s.diary.length) page.innerHTML = '<p class="muted">Deník je zatím prázdný.</p>';
    for (const e of s.diary.slice(0, 60)) {
      const d = document.createElement('div');
      d.className = 'entry';
      const dt = new Date(e.ts);
      d.innerHTML = `<div class="e-d">${dt.toLocaleDateString('cs-CZ')} · ${dt.toLocaleTimeString('cs-CZ', { hour: '2-digit', minute: '2-digit' })}</div><div>${e.text}</div>`;
      page.append(d);
    }
  }

  if (tab === 'facts') {
    const total = SPECIES.reduce((n, sp) => n + sp.facts.length, 0);
    const head = document.createElement('p');
    head.className = 'muted';
    head.textContent = `Objeveno ${s.facts.length} z ${total} zajímavostí. Nové získáš ve škole, při krmení a v kvízu.`;
    page.append(head);
    for (const sp of SPECIES) {
      const found = sp.facts.map((f, i) => ({ f, id: `${sp.id}:${i}` })).filter(x => s.facts.includes(x.id));
      if (!found.length) continue;
      const c = document.createElement('div');
      c.className = 'fact-card';
      c.innerHTML = `<h4>${sp.kind === 'fantasy' ? '✨' : '🐾'} ${sp.name}</h4>` +
        found.map(x => `<p>• ${x.f}</p>`).join('');
      page.append(c);
    }
    if (!s.facts.length) page.insertAdjacentHTML('beforeend', '<p class="muted">Zatím nic. Zahraj si kvíz nebo pošli mazlíčka do školy!</p>');
  }

  if (tab === 'badges') {
    const g = document.createElement('div');
    g.className = 'badge-grid';
    for (const b of BADGES) {
      const has = s.badges.includes(b.id);
      const d = document.createElement('div');
      d.className = 'badge' + (has ? '' : ' off');
      d.innerHTML = `<div class="b-i">${b.icon}</div><div class="b-n">${b.name}</div><div class="b-d">${b.desc}</div>`;
      g.append(d);
    }
    page.append(g);
  }

  if (tab === 'album') {
    const info = document.createElement('p');
    info.className = 'muted';
    info.textContent = `Poznal jsi ${s.album.length} z ${SPECIES.length} druhů. Nové přibudou, když někdy začneš novou hru s jiným tvorem.`;
    page.append(info);
    const g = document.createElement('div');
    g.className = 'album-grid';
    for (const sp of SPECIES) {
      const has = s.album.includes(sp.id);
      const d = document.createElement('div');
      d.className = 'badge' + (has ? '' : ' off');
      const cv = document.createElement('canvas');
      cv.width = 200; cv.height = 170; cv.style.width = '100%'; cv.style.height = 'auto';
      d.append(cv);
      d.insertAdjacentHTML('beforeend', `<div class="b-n">${sp.name}</div><div class="b-d">${DIETS[sp.diet].icon} ${DIETS[sp.diet].name}</div>`);
      g.append(d);
      requestAnimationFrame(() => {
        const ctx = cv.getContext('2d');
        drawPaper(ctx, 200, 170, { margin: false, gap: 22 });
        const sk = new Sketch(ctx); sk.rough = 0.7;
        drawCreature(sk, { species: sp, mood: 0.8, t: 2.1, calm: true }, { cx: 100, cy: 96, scale: 0.6 });
      });
    }
    page.append(g);
  }
}

/* =========================================================
   ODZNAKY – oslava
   ========================================================= */
function showBadgeModal(list) {
  const b = list[0];
  sfx.level();
  modal({
    title: 'Nový odznak! 🏅',
    body: `<p style="font-size:3rem;margin:6px">${b.icon}</p><p><b>${b.name}</b><br>${b.desc}</p>`
      + (list.length > 1 ? `<p class="muted">…a ještě ${list.length - 1} další!</p>` : ''),
  });
}

/* =========================================================
   NASTAVENÍ
   ========================================================= */
function applySettingsToDom() {
  const s = state();
  $('#set-paused').checked = s.settings.paused;
  $('#set-quiet').checked = s.settings.quiet.on;
  $('#set-quiet-from').value = s.settings.quiet.from;
  $('#set-quiet-to').value = s.settings.quiet.to;
  $('#set-notify').checked = s.settings.notify.on;
  $('#set-notify-max').value = String(s.settings.notify.max);
  $('#set-sound').checked = s.settings.sound;
  $('#set-calm').checked = s.settings.calm;
  $('#set-bigtext').checked = s.settings.bigtext;
  $('#set-daily').checked = s.settings.daily.on;
  $('#set-daily-time').value = s.settings.daily.time;
  document.body.classList.toggle('bigtext', s.settings.bigtext);
  updatePauseInfo();
}

function updatePauseInfo() {
  const s = state();
  const el = $('#pause-info');
  if (!s.settings.paused) { el.textContent = ''; return; }
  const d = new Date(s.settings.pausedAt);
  el.textContent = `⏸ Pozastaveno od ${d.toLocaleDateString('cs-CZ')} ${d.toLocaleTimeString('cs-CZ', { hour: '2-digit', minute: '2-digit' })}. Mazlíčkovi se nic nezhoršuje.`;
}

function bindSettings() {
  $('#set-paused').onchange = e => {
    sim.setPaused(e.target.checked);
    updatePauseInfo(); refreshHome();
    if (e.target.checked) { notify.clearWeb(); toast('Hra pozastavena. Mazlíček počká ⏸'); }
    else { notify.scheduleAll(); toast('Hra pokračuje! 🎉'); }
  };
  const q = () => {
    const s = state();
    s.settings.quiet.on = $('#set-quiet').checked;
    s.settings.quiet.from = $('#set-quiet-from').value || '20:30';
    s.settings.quiet.to = $('#set-quiet-to').value || '07:00';
    S.save(); notify.scheduleAll(); refreshHome();
  };
  $('#set-quiet').onchange = q;
  $('#set-quiet-from').onchange = q;
  $('#set-quiet-to').onchange = q;

  $('#set-notify').onchange = async e => {
    const s = state();
    if (e.target.checked) {
      const ok = await notify.requestPermission();
      if (!ok) {
        e.target.checked = false;
        modal({ title: 'Upozornění nejsou povolená', body: '<p>Aby se mazlíček mohl ozvat, povol prosím upozornění v nastavení telefonu.</p>' });
        return;
      }
    }
    s.settings.notify.on = e.target.checked;
    S.save(); notify.scheduleAll();
  };
  $('#set-notify-max').onchange = e => { state().settings.notify.max = Number(e.target.value); S.save(); notify.scheduleAll(); };
  $('#btn-test-notify').onclick = async () => {
    const ok = await notify.requestPermission();
    if (!ok) { toast('Upozornění nejsou povolená.'); return; }
    notify.showNow(state().pet.name || 'Mazlíček', 'Tohle je zkušební zprávička. Ahoj! 👋');
    toast('Zkušební upozornění odesláno.');
  };
  $('#set-sound').onchange = e => { state().settings.sound = e.target.checked; S.save(); if (e.target.checked) sfx.ok(); };
  $('#set-calm').onchange = e => { state().settings.calm = e.target.checked; S.save(); };
  $('#set-bigtext').onchange = e => {
    state().settings.bigtext = e.target.checked; S.save();
    document.body.classList.toggle('bigtext', e.target.checked);
  };
  $('#set-daily').onchange = e => { state().settings.daily.on = e.target.checked; S.save(); notify.scheduleAll(); };
  $('#set-daily-time').onchange = e => { state().settings.daily.time = e.target.value || '16:30'; S.save(); notify.scheduleAll(); };

  $('#btn-reset').onclick = () => {
    modal({
      title: 'Opravdu smazat?',
      body: '<p>Přijdeš o mazlíčka, hvězdičky i odznaky. Tohle nejde vrátit zpátky.</p>',
      actions: [
        { text: 'Ne, nechat' },
        { text: 'Ano, smazat', danger: true, onClick: () => {
            const album = [...state().album];
            const s = S.reset();
            s.album = album;
            S.save(true);
            applySettingsToDom();
            stopLoop();
            showScreen('screen-welcome');
            $('#btn-continue').hidden = true;
            $('#btn-start').textContent = 'Začínáme!';
            startWelcomeLoop();
          } },
      ],
    });
  };
}

/* =========================================================
   PROPOJENÍ TLAČÍTEK
   ========================================================= */
function bindStatic() {
  $('#btn-start').onclick = () => { sfx.tap(); showScreen('screen-pick'); stopLoop(); };
  $('#btn-continue').onclick = () => { sfx.tap(); openHome(true); };
  $('#btn-choose').onclick = () => { sfx.tap(); openNameScreen(); };
  $('#btn-name-ok').onclick = () => { sfx.tap(); confirmName(); };
  $('#name-input').addEventListener('keydown', e => { if (e.key === 'Enter') confirmName(); });
  $('#btn-hatch-done').onclick = () => { sfx.tap(); openHome(false); };
  $('#btn-settings').onclick = () => { sfx.tap(); applySettingsToDom(); showScreen('screen-settings'); };

  $$('[data-back]').forEach(b => b.onclick = () => {
    sfx.tap();
    const to = b.dataset.back;
    if (to === 'screen-home') { openHome(false); }
    else { showScreen(to); if (to === 'screen-pick') stopLoop(); }
  });

  $$('.nav-btn').forEach(b => b.onclick = () => {
    sfx.tap();
    const to = b.dataset.goto;
    if (to === 'screen-home') { openHome(false); return; }
    if (to === 'screen-shop') buildShop($('#shop-tabs .chip.active')?.dataset.shop || 'food');
    if (to === 'screen-book') buildBook($('#book-tabs .chip.active')?.dataset.book || 'diary');
    if (to === 'screen-games') exitGameSafe();
    showScreen(to);
  });

  $$('#actions .act').forEach(b => b.onclick = () => { sfx.tap(); doAction(b.dataset.act); });

  $$('#shop-tabs .chip').forEach(ch => ch.onclick = () => {
    sfx.tap();
    $$('#shop-tabs .chip').forEach(c => c.classList.toggle('active', c === ch));
    buildShop(ch.dataset.shop);
  });
  $$('#book-tabs .chip').forEach(ch => ch.onclick = () => {
    sfx.tap();
    $$('#book-tabs .chip').forEach(c => c.classList.toggle('active', c === ch));
    buildBook(ch.dataset.book);
  });

  bindSettings();

  onScreen(id => {
    if (id !== 'screen-games') exitGameSafe();
    if (id !== 'screen-home' && id !== 'screen-welcome' && id !== 'screen-detail'
        && id !== 'screen-name' && id !== 'screen-hatch') stopLoop();
  });
}

function exitGameSafe() {
  if (gameCleanup) { try { gameCleanup(); } catch (e) { /* nevadí */ } gameCleanup = null; }
  const host = $('#game-host');
  if (host) { host.hidden = true; host.innerHTML = ''; }
  const list = $('#game-list');
  if (list) list.hidden = false;
  const hint = $('#games-hint');
  if (hint) hint.hidden = false;
}

/* =========================================================
   SERVICE WORKER
   V prohlížeči (PWA) díky němu hra funguje offline.
   V APK ho ale nechceme – Capacitor servíruje soubory sám
   a service worker mu do toho mluví (typicky bílá obrazovka).
   ========================================================= */
export function isNative() {
  const C = window.Capacitor;
  if (!C) return false;
  if (typeof C.isNativePlatform === 'function') return C.isNativePlatform();
  if (typeof C.getPlatform === 'function') return C.getPlatform() !== 'web';
  return !!C.isNative;
}

async function registerSW() {
  if (!('serviceWorker' in navigator)) return;

  if (isNative()) {
    // V aplikaci ho zrušíme – a to i ten, co se stihl nainstalovat dřív.
    try {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(regs.map(r => r.unregister()));
      if (window.caches) {
        const keys = await caches.keys();
        await Promise.all(keys.map(k => caches.delete(k)));
      }
    } catch (e) { /* nevadí */ }
    return;
  }

  if (location.protocol === 'file:') return;
  try { await navigator.serviceWorker.register('sw.js'); } catch (e) { /* nevadí */ }
}

/* Start hry – kdyby cokoli selhalo, ať to jde vidět. */
try {
  init();
} catch (e) {
  console.error(e);
  if (window.__hlasitChybu) window.__hlasitChybu('Hra se nespustila:', (e && e.stack) || String(e));
  else throw e;
}
