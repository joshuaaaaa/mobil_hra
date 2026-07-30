/* =========================================================
   games.js – bonusové minihry
   Každá hra dostane prázdný <div> a funkci finish(vysledek).
   Vrací volitelnou úklidovou funkci (zastaví animace apod.).
   ========================================================= */
import { QUIZ, WORDS } from '../data/content.js';
import { sfx, tone } from '../core/audio.js';
import { get, save } from '../core/state.js';

const el = (tag, cls, html) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html != null) e.innerHTML = html;
  return e;
};
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const rnd = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;

/* =========================================================
   1) KVÍZ O PŘÍRODĚ
   ========================================================= */
function quizGame(host, finish) {
  const rounds = 6;
  const qs = shuffle([...QUIZ]).slice(0, rounds);
  let i = 0, score = 0;

  const board = el('div', 'game-board');
  const line = el('div', 'score-line');
  const q = el('div', 'game-q');
  const grid = el('div', 'opt-grid');
  const why = el('p', 'muted');
  board.append(line, q, grid, why);
  host.append(board);

  function render() {
    if (i >= rounds) {
      const s = get(); s.counters.quizok += score; save();
      return finish({ score, max: rounds, coins: score * 3, xp: score * 5,
        msg: score === rounds ? 'Naprostá dokonalost! 🎓' : `Správně ${score} z ${rounds}.` });
    }
    const item = qs[i];
    line.textContent = `Otázka ${i + 1} / ${rounds}   ·   správně: ${score}`;
    q.textContent = item.q;
    why.textContent = '';
    grid.innerHTML = '';
    const opts = shuffle(item.a.map((t, idx) => ({ t, ok: idx === 0 })));
    for (const o of opts) {
      const b = el('button', 'opt', o.t);
      b.onclick = () => {
        [...grid.children].forEach(c => c.disabled = true);
        if (o.ok) { b.classList.add('good'); score++; sfx.good(); }
        else {
          b.classList.add('bad'); sfx.bad();
          [...grid.children].find(c => c.textContent === item.a[0])?.classList.add('good');
        }
        why.textContent = '💡 ' + item.w;
        i++;
        setTimeout(render, 1750);
      };
      grid.append(b);
    }
  }
  render();
}

/* =========================================================
   2) BLESKOPOČTY
   ========================================================= */
function mathGame(host, finish) {
  const total = 10;
  let i = 0, score = 0, timeLeft = 60, timer = null;

  const board = el('div', 'game-board');
  const line = el('div', 'score-line');
  const q = el('div', 'game-q');
  const grid = el('div', 'opt-grid');
  board.append(line, q, grid);
  host.append(board);

  function makeTask() {
    const kind = rnd(1, 5);
    if (kind === 1) { const a = rnd(3, 12), b = rnd(3, 12); return { t: `${a} × ${b}`, v: a * b }; }
    if (kind === 2) { const b = rnd(3, 12), v = rnd(3, 12); return { t: `${b * v} ÷ ${b}`, v }; }
    if (kind === 3) { const a = rnd(20, 90), b = rnd(11, 60); return { t: `${a} + ${b}`, v: a + b }; }
    if (kind === 4) { const p = [10, 20, 25, 50][rnd(0, 3)], n = rnd(2, 20) * 4; return { t: `${p} % z ${n}`, v: Math.round(n * p / 100) }; }
    const a = rnd(2, 9), b = rnd(2, 9), c = rnd(1, 9);
    return { t: `${a} × ${b} + ${c}`, v: a * b + c };
  }

  function render() {
    if (i >= total || timeLeft <= 0) {
      clearInterval(timer);
      const s = get(); s.counters.math += score; save();
      return finish({ score, max: total, coins: score * 2, xp: score * 4,
        msg: score >= 9 ? 'Počtářský mistr! ➗' : `Vyřešeno ${score} z ${total}.` });
    }
    const task = makeTask();
    q.textContent = task.t + ' = ?';
    grid.innerHTML = '';
    const wrong = new Set();
    while (wrong.size < 3) {
      const d = task.v + (rnd(0, 1) ? 1 : -1) * rnd(1, Math.max(3, Math.round(task.v * 0.3)));
      if (d !== task.v && d >= 0) wrong.add(d);
    }
    for (const val of shuffle([task.v, ...wrong])) {
      const b = el('button', 'opt', String(val));
      b.onclick = () => {
        [...grid.children].forEach(c => c.disabled = true);
        if (val === task.v) { b.classList.add('good'); score++; sfx.good(); }
        else { b.classList.add('bad'); sfx.bad(); [...grid.children].find(c => c.textContent === String(task.v))?.classList.add('good'); }
        i++;
        setTimeout(render, 600);
      };
      grid.append(b);
    }
  }

  timer = setInterval(() => {
    timeLeft--;
    line.textContent = `Příklad ${Math.min(i + 1, total)} / ${total}   ·   ⏱ ${timeLeft}s   ·   ✔ ${score}`;
    if (timeLeft <= 0) render();
  }, 1000);
  line.textContent = `Příklad 1 / ${total}   ·   ⏱ ${timeLeft}s   ·   ✔ 0`;
  render();
  return () => clearInterval(timer);
}

/* =========================================================
   3) PEXESO
   ========================================================= */
function memoryGame(host, finish) {
  const icons = ['🐢', '🦊', '🐧', '🌵', '🍄', '⭐', '🌙', '🐝'];
  const deck = shuffle([...icons, ...icons]);
  let open = [], found = 0, moves = 0, lock = false;

  const board = el('div', 'game-board');
  const line = el('div', 'score-line', 'Najdi všechny dvojice!');
  const grid = el('div', 'memo-grid');
  board.append(line, grid);
  host.append(board);

  deck.forEach((ic, idx) => {
    const c = el('div', 'memo', '?');
    c.dataset.icon = ic; c.dataset.idx = idx;
    c.onclick = () => {
      if (lock || c.classList.contains('up') || c.classList.contains('done')) return;
      c.classList.add('up'); c.textContent = ic; sfx.pop();
      open.push(c);
      if (open.length === 2) {
        moves++;
        lock = true;
        const [a, b] = open;
        if (a.dataset.icon === b.dataset.icon) {
          setTimeout(() => {
            a.classList.add('done'); b.classList.add('done');
            open = []; lock = false; found++;
            sfx.good();
            line.textContent = `Dvojice: ${found} / ${icons.length}   ·   tahů: ${moves}`;
            if (found === icons.length) {
              const bonus = Math.max(0, 22 - moves);
              finish({ score: found, max: icons.length, coins: 8 + bonus, xp: 14,
                msg: `Hotovo na ${moves} tahů!` + (moves <= 14 ? ' To je skvělé!' : '') });
            }
          }, 380);
        } else {
          setTimeout(() => {
            a.classList.remove('up'); b.classList.remove('up');
            a.textContent = '?'; b.textContent = '?';
            open = []; lock = false;
            line.textContent = `Dvojice: ${found} / ${icons.length}   ·   tahů: ${moves}`;
          }, 800);
        }
      }
    };
    grid.append(c);
  });
}

/* =========================================================
   4) ZOPAKUJ TÓN
   ========================================================= */
function simonGame(host, finish) {
  const COLORS = ['#d2694b', '#5b8c6e', '#4f7ca8', '#e0a638'];
  let seq = [], step = 0, level = 0, playing = false;

  const board = el('div', 'game-board');
  const line = el('div', 'score-line', 'Sleduj a zopakuj barvy i tóny.');
  const grid = el('div', 'simon-grid');
  const pads = COLORS.map((c, i) => {
    const p = el('div', 'simon-pad');
    p.style.background = c;
    p.onclick = () => press(i);
    grid.append(p);
    return p;
  });
  const btn = el('button', 'btn btn-primary', 'Spustit');
  board.append(line, grid, btn);
  host.append(board);

  const timers = [];
  const light = (i, ms = 380) => {
    pads[i].classList.add('lit'); tone(i, ms / 1000);
    timers.push(setTimeout(() => pads[i].classList.remove('lit'), ms));
  };

  function playSeq() {
    playing = true;
    line.textContent = `Kolo ${level} – dívej se…`;
    seq.forEach((v, k) => timers.push(setTimeout(() => light(v), 200 + k * 620)));
    timers.push(setTimeout(() => { playing = false; step = 0; line.textContent = `Kolo ${level} – teď ty!`; },
                200 + seq.length * 620));
  }

  function next() {
    level++;
    seq.push(rnd(0, 3));
    playSeq();
  }

  function press(i) {
    if (playing || !seq.length) return;
    light(i, 220);
    if (seq[step] === i) {
      step++;
      if (step >= seq.length) {
        sfx.good();
        if (level >= 8) return end(true);
        timers.push(setTimeout(next, 700));
      }
    } else {
      sfx.bad();
      end(false);
    }
  }

  function end(win) {
    playing = true;
    finish({ score: level - (win ? 0 : 1), max: 8, coins: (level - 1) * 4, xp: (level - 1) * 5,
      msg: win ? 'Zvládl jsi všech 8 kol! Paměť jako slon. 🐘' : `Došel jsi do ${level}. kola.` });
  }

  btn.onclick = () => { btn.remove(); next(); };
  return () => timers.forEach(clearTimeout);
}

/* =========================================================
   5) CHYTEJ DOBROTY
   ========================================================= */
function catchGame(host, finish) {
  const W = 340, H = 420;
  const board = el('div', 'game-board');
  const line = el('div', 'score-line', 'Chytej jídlo, vyhýbej se odpadkům!');
  const cv = el('canvas', 'catch-canvas');
  cv.width = W; cv.height = H;
  board.append(line, cv);
  host.append(board);

  const ctx = cv.getContext('2d');
  const GOOD = ['🍎', '🍓', '🥕', '🐟', '🌰', '🍲', '🥬'];
  const BAD = ['🥾', '🔩', '🧦', '🪨'];
  let basket = W / 2, items = [], score = 0, miss = 0, t = 0, running = true, raf = 0;
  const startTs = performance.now();

  const setX = (clientX) => {
    const r = cv.getBoundingClientRect();
    basket = Math.max(28, Math.min(W - 28, (clientX - r.left) * (W / r.width)));
  };
  const onMove = e => { e.preventDefault(); setX((e.touches ? e.touches[0] : e).clientX); };
  cv.addEventListener('touchstart', onMove, { passive: false });
  cv.addEventListener('touchmove', onMove, { passive: false });
  cv.addEventListener('mousemove', onMove);

  function loop(now) {
    if (!running) return;
    raf = requestAnimationFrame(loop);
    t++;
    const elapsed = (now - startTs) / 1000;
    if (elapsed > 45) return end();

    if (t % Math.max(18, 42 - Math.floor(elapsed)) === 0) {
      const bad = Math.random() < 0.26;
      items.push({ x: rnd(24, W - 24), y: -20, v: 1.8 + Math.random() * 1.6 + elapsed * 0.04,
                   ic: bad ? BAD[rnd(0, BAD.length - 1)] : GOOD[rnd(0, GOOD.length - 1)], bad });
    }

    ctx.fillStyle = '#fffdf6'; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(120,140,170,.18)';
    for (let y = 28; y < H; y += 28) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

    ctx.font = '30px serif'; ctx.textAlign = 'center';
    for (const it of items) {
      it.y += it.v;
      ctx.fillText(it.ic, it.x, it.y);
    }
    items = items.filter(it => {
      if (it.y > H - 46 && it.y < H - 6 && Math.abs(it.x - basket) < 34) {
        if (it.bad) { miss++; sfx.buzz(); } else { score++; sfx.pop(); }
        return false;
      }
      if (it.y > H + 20) { if (!it.bad) miss++; return false; }
      return true;
    });

    // košík
    ctx.font = '38px serif';
    ctx.fillText('🧺', basket, H - 10);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#3a3630'; ctx.font = 'bold 15px sans-serif';
    ctx.fillText(`Chyceno: ${score}   Ztraceno: ${miss}   ⏱ ${Math.max(0, 45 - Math.floor(elapsed))}s`, 10, 22);

    if (miss >= 8) end();
  }

  function end() {
    running = false;
    cancelAnimationFrame(raf);
    finish({ score, max: 40, coins: Math.round(score * 1.2), xp: score * 2,
      msg: score >= 25 ? 'Reflexy jako kočka! 🐈' : `Chytil jsi ${score} dobrot.` });
  }

  raf = requestAnimationFrame(loop);
  return () => { running = false; cancelAnimationFrame(raf); };
}

/* =========================================================
   6) PŘESMYČKA
   ========================================================= */
function wordGame(host, finish) {
  const rounds = 5;
  const list = shuffle([...WORDS]).slice(0, rounds);
  let i = 0, score = 0;

  const board = el('div', 'game-board');
  const line = el('div', 'score-line');
  const hint = el('div', 'game-q');
  const slots = el('div', 'word-slots');
  const letters = el('div', 'letters');
  const tools = el('div', 'modal-actions');
  board.append(line, hint, slots, letters, tools);
  host.append(board);

  let picked = [];

  function render() {
    if (i >= rounds) {
      return finish({ score, max: rounds, coins: score * 4, xp: score * 6,
        msg: score === rounds ? 'Slovní kouzelník! 🪄' : `Uhodl jsi ${score} z ${rounds}.` });
    }
    const item = list[i];
    picked = [];
    line.textContent = `Slovo ${i + 1} / ${rounds}   ·   ✔ ${score}`;
    hint.textContent = '💡 ' + item.h;
    const chars = shuffle(item.w.split(''));
    slots.innerHTML = ''; letters.innerHTML = ''; tools.innerHTML = '';

    item.w.split('').forEach(() => slots.append(el('div', 'slot', '')));

    chars.forEach((ch, idx) => {
      const b = el('button', 'letter', ch);
      b.onclick = () => {
        if (b.classList.contains('used') || picked.length >= item.w.length) return;
        b.classList.add('used');
        picked.push({ ch, btn: b });
        slots.children[picked.length - 1].textContent = ch;
        sfx.tap();
        if (picked.length === item.w.length) check(item);
      };
      letters.append(b);
    });

    const undo = el('button', 'btn btn-ghost', '⌫ Zpět');
    undo.onclick = () => {
      const last = picked.pop();
      if (last) { last.btn.classList.remove('used'); slots.children[picked.length].textContent = ''; }
    };
    const skip = el('button', 'btn btn-ghost', 'Přeskočit');
    skip.onclick = () => { i++; render(); };
    tools.append(undo, skip);
  }

  function check(item) {
    const guess = picked.map(p => p.ch).join('');
    if (guess === item.w) {
      score++; sfx.good();
      [...slots.children].forEach(s => s.style.color = '#5b8c6e');
      setTimeout(() => { i++; render(); }, 900);
    } else {
      sfx.bad();
      [...slots.children].forEach(s => s.style.color = '#c0503f');
      setTimeout(() => {
        [...slots.children].forEach(s => { s.textContent = ''; s.style.color = ''; });
        picked.forEach(p => p.btn.classList.remove('used'));
        picked = [];
      }, 700);
    }
  }
  render();
}

/* =========================================================
   Seznam her
   ========================================================= */
export const GAMES = [
  { id: 'quiz',  icon: '🎓', name: 'Kvíz o přírodě', desc: 'Šest otázek o zvířatech, vesmíru a těle.', run: quizGame },
  { id: 'math',  icon: '➗', name: 'Bleskopočty',    desc: 'Deset příkladů na čas. Násobilka, procenta.', run: mathGame },
  { id: 'memo',  icon: '🃏', name: 'Pexeso',         desc: 'Osm dvojic. Čím míň tahů, tím víc hvězdiček.', run: memoryGame },
  { id: 'simon', icon: '🎵', name: 'Zopakuj tón',    desc: 'Zapamatuj si melodii a zahraj ji zpátky.', run: simonGame },
  { id: 'catch', icon: '🧺', name: 'Chytej dobroty', desc: 'Chytej jídlo do košíku, odpadkům se vyhni.', run: catchGame },
  { id: 'word',  icon: '🔤', name: 'Přesmyčka',      desc: 'Poskládej rozházená písmena do slova.', run: wordGame },
];
