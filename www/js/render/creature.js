/* =========================================================
   creature.js – kreslí mazlíčka tužkou a rozhýbe ho
   Každý druh se skládá z dílků (tělo, hlava, uši, ocas…),
   které se poskládají podle popisu ve species.js.
   ========================================================= */
import { Sketch, hashNoise } from './pencil.js';

const TAU = Math.PI * 2;

/* ---------------------------------------------------------
   Pomocné: mrkání a nálada
   --------------------------------------------------------- */
function blinkAmount(t, seed) {
  // Mrknutí zhruba každé 3–6 sekundy, náhodně dle semínka.
  const period = 3.2 + hashNoise(seed, 3) * 3;
  const p = (t % period) / period;
  const start = 0.86;
  if (p < start) return 0;
  const k = (p - start) / (1 - start);
  return Math.sin(k * Math.PI); // 0→1→0
}

function easeOutBack(x) {
  const c1 = 1.70158, c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

/* ---------------------------------------------------------
   Hlavní kreslicí funkce
   opts = {
     species, stage, mood (0..1), t (sekundy), action, actionT,
     asleep, sick, dirty (0..1), wear (pole doplňků), calm
   }
   --------------------------------------------------------- */
export function drawCreature(sk, opts, box) {
  const { species: sp, t = 0 } = opts;
  const ctx = sk.ctx;
  const a = sp.art;
  const mood = opts.mood ?? 0.7;
  const asleep = !!opts.asleep;
  const calm = !!opts.calm;
  const act = opts.action || null;
  const actP = Math.min(1, opts.actionT ?? 1);   // 0→1 průběh akce

  // "boil" – čáry se přesunou 8× za sekundu, jako v ručním animáku
  sk.boil(1 + Math.floor(t * (calm ? 3 : 8)) * 2654435761 % 2147483647);
  sk.rough = calm ? 0.55 : 1;

  const amp = calm ? 0.45 : 1;
  const breathe = Math.sin(t * (asleep ? 1.0 : 1.9)) * (asleep ? 0.035 : 0.022) * amp;
  const bob = Math.sin(t * 1.3) * (asleep ? 0.8 : 2.6) * amp;
  const happy = Math.max(0, mood - 0.55) * 2.2;
  const hop = act === 'play' ? Math.abs(Math.sin(actP * Math.PI * 3)) * 16
            : (!asleep ? Math.abs(Math.sin(t * 2.2)) * happy * 2.5 * amp : 0);
  const lean = asleep ? 0.10 : Math.sin(t * 0.7) * 0.035 * amp;

  ctx.save();
  ctx.translate(box.cx, box.cy - hop);
  ctx.scale(box.scale, box.scale);
  ctx.rotate(lean);

  // ---- stín na zemi ----
  const groundY = a.body.ry + 14;
  ctx.save();
  ctx.globalAlpha = 0.13;
  ctx.fillStyle = '#3a3630';
  ctx.beginPath();
  ctx.ellipse(0, groundY, a.body.rx * (1.05 - hop / 260), 9, 0, 0, TAU);
  ctx.fill();
  ctx.restore();

  const C = a.colors;
  const st = {
    sk, ctx, a, C, t, mood, asleep, act, actP, amp, breathe, bob, happy, calm,
    seed: a.body.seed,
    wear: opts.wear || [],
    dirty: opts.dirty ?? 0,
  };

  // ---- vrstvy zezadu dopředu ----
  drawBackExtras(st);
  drawTail(st);
  drawLimbs(st);
  drawBody(st);
  drawFrontExtras(st);

  const hasHead = a.head.rx > 0;
  const hx = 0, hy = hasHead ? a.head.y + bob * 0.6 : a.eyes.y;
  const headTilt = asleep ? 0.18 : Math.sin(t * 0.9) * 0.06 * amp
                   + (act === 'cuddle' ? Math.sin(t * 6) * 0.05 : 0);

  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(headTilt);
  drawEars(st);
  if (hasHead) drawHead(st);
  drawFace(st, hasHead);
  drawHeadExtras(st, hasHead);
  drawWear(st, hasHead);
  ctx.restore();

  drawEffects(st, hy);
  ctx.restore();
}

/* ---------------- tělo ---------------- */
function drawBody(st) {
  const { sk, a, C, breathe, bob } = st;
  const rx = a.body.rx * (1 + breathe * 0.6);
  const ry = a.body.ry * (1 - breathe);
  const jig = a.extras.includes('jiggle')
    ? Math.sin(st.t * 3) * 0.05 : 0;

  const pts = Sketch.blobPts(0, bob * 0.3, rx * (1 + jig), ry * (1 - jig),
                             a.body.seed, a.extras.includes('blobby') ? 0.14 : 0.07, 30);
  // tělo kryje to, co je za ním (křídla, ocas), aby čáry neprosvítaly skrz
  sk.fill(pts, C.body, { alpha: a.extras.includes('blobby') ? 0.8 : 0.97 });
  sk.stroke(pts, { width: 2.4 });

  // světlé bříško
  if (C.belly && !a.extras.includes('shell')) {
    const bp = Sketch.blobPts(0, ry * 0.28 + bob * 0.3, rx * 0.55, ry * 0.52,
                              a.body.seed + 5, 0.09, 22);
    sk.fill(bp, C.belly, { alpha: 0.8 });
    sk.stroke(bp, { width: 1.2, alpha: 0.35, passes: 1 });
  }
  // stínování tužkou vlevo dole
  sk.hatch(-rx * 0.42, ry * 0.3, rx * 0.42, ry * 0.4, -0.7, 6, { alpha: 0.13 });
}

/* ---------------- hlava ---------------- */
function drawHead(st) {
  const { sk, a, C, breathe } = st;
  const h = a.head;
  const pts = Sketch.blobPts(0, 0, h.rx * (1 + breathe * 0.3), h.ry * (1 + breathe * 0.2),
                             h.seed, 0.06, 28);
  sk.fill(pts, C.body, { alpha: 0.97 });
  sk.stroke(pts, { width: 2.4 });

  if (a.extras.includes('pandapatch')) {
    sk.fill(Sketch.blobPts(-h.rx * 0.42, -h.ry * 0.12, h.rx * 0.3, h.ry * 0.3, h.seed + 1, 0.1, 16), C.accent, { alpha: 0.9 });
    sk.fill(Sketch.blobPts(h.rx * 0.42, -h.ry * 0.12, h.rx * 0.3, h.ry * 0.3, h.seed + 2, 0.1, 16), C.accent, { alpha: 0.9 });
  }
  if (a.extras.includes('snout') || a.extras.includes('bib')) {
    const sp = Sketch.blobPts(0, h.ry * 0.34, h.rx * 0.46, h.ry * 0.36, h.seed + 3, 0.08, 18);
    sk.fill(sp, C.belly, { alpha: 0.85 });
  }
  if (a.extras.includes('wrinkles')) {
    for (let i = 0; i < 3; i++) {
      const y = -h.ry * 0.55 + i * 7;
      sk.stroke(Sketch.arcPts(-h.rx * 0.42, y, 0, y - 4, h.rx * 0.42, y, 8),
                { close: false, width: 1.2, alpha: 0.35, passes: 1 });
    }
  }
  if (a.extras.includes('bark')) {
    for (let i = 0; i < 4; i++) {
      const x = -h.rx * 0.5 + i * (h.rx * 0.33);
      sk.line(x, -h.ry * 0.4, x + 3, h.ry * 0.45, { width: 1, alpha: 0.28, passes: 1 });
    }
  }
  sk.hatch(-h.rx * 0.45, h.ry * 0.2, h.rx * 0.35, h.ry * 0.35, -0.7, 6, { alpha: 0.1 });
}

/* ---------------- uši ---------------- */
function drawEars(st) {
  const { sk, a, C, t, amp, asleep } = st;
  const e = a.ears, h = a.head;
  if (e.type === 'none') return;
  // tvorové bez samostatné hlavy (rosol) mají uši ukotvené k tělu
  const HR = h.ry || a.body.ry * 0.75;
  const twitch = asleep ? 0 : Math.sin(t * 1.7 + 1) * 0.09 * amp
                 + (Math.sin(t * 0.37) > 0.985 ? 0.25 : 0);

  for (const s of [-1, 1]) {
    const bx = s * e.spread, by = -HR * 0.68;
    sk.ctx.save();
    sk.ctx.translate(bx, by);
    sk.ctx.rotate(s * (e.tilt + twitch));

    if (e.type === 'triangle') {
      const p = [[-e.size * 0.5, 6], [0, -e.size], [e.size * 0.5, 6]];
      sk.shape(p, C.body, { width: 2.2 });
      sk.fill([[-e.size * 0.26, 2], [0, -e.size * 0.6], [e.size * 0.26, 2]], C.accent, { alpha: 0.55 });
    } else if (e.type === 'long') {
      const p = Sketch.ellipsePts(0, -e.size * 0.42, e.size * 0.26, e.size * 0.52, 0, 18);
      sk.shape(p, C.body, { width: 2.2 });
      sk.fill(Sketch.ellipsePts(0, -e.size * 0.42, e.size * 0.12, e.size * 0.34, 0, 14), '#e9b8bd', { alpha: 0.6 });
    } else if (e.type === 'round') {
      sk.shape(Sketch.blobPts(0, -e.size * 0.2, e.size, e.size, h.seed + 9 + s, 0.1, 16),
               a.extras.includes('pandapatch') ? C.accent : C.body, { width: 2.2 });
    } else if (e.type === 'droopy') {
      const p = Sketch.blobPts(s * e.size * 0.25, e.size * 0.5, e.size * 0.42, e.size * 0.75, h.seed + 12 + s, 0.12, 18);
      sk.shape(p, C.accent, { width: 2.2 });
    } else if (e.type === 'wide') {
      const p = Sketch.blobPts(s * e.size * 0.42, 2, e.size * 0.52, e.size * 0.24, h.seed + 14 + s, 0.14, 18, s * 0.15);
      sk.shape(p, C.body, { width: 2.2 });
      sk.line(s * e.size * 0.2, 2, s * e.size * 0.72, 0, { width: 1, alpha: 0.3, passes: 1 });
    } else if (e.type === 'pointy') {
      const p = [[-e.size * 0.28, 8], [s * e.size * 0.15, -e.size * 0.2], [s * e.size * 0.55, -e.size], [e.size * 0.28, 4]];
      sk.shape(p, C.body, { width: 2 });
    } else if (e.type === 'antenna') {
      sk.line(0, 4, s * e.size * 0.4, -e.size, { width: 2 });
      sk.dot(s * e.size * 0.4, -e.size, 5, C.accent);
      sk.spark(s * e.size * 0.4, -e.size, 9, C.accent);
    }
    sk.ctx.restore();
  }
}

/* ---------------- obličej ---------------- */
function drawFace(st, hasHead) {
  const { sk, a, C, t, asleep, act, actP } = st;
  const e = a.eyes, h = a.head;
  const seed = h.seed || a.body.seed;
  const closed = asleep || act === 'cuddle' || (act === 'eat' && actP % 0.5 < 0.25);
  const blink = closed ? 1 : blinkAmount(t, seed);
  const look = Math.sin(t * 0.55) * 2.2 * st.amp;
  const eyY = e.y + (hasHead ? 0 : 0);

  for (const s of [-1, 1]) {
    const x = s * e.spread, y = eyY;
    if (blink > 0.55) {
      // zavřené oko – spokojený obloučk
      sk.stroke(Sketch.arcPts(x - e.size, y, x, y - (closed ? 6 : 2) - e.size * 0.2, x + e.size, y, 8),
                { close: false, width: 2.2 });
      continue;
    }
    const sq = 1 - blink * 0.8;
    if (e.type === 'dot') {
      sk.dot(x + look * 0.3, y, e.size * 0.62 * sq, C.detail);
      sk.dot(x + look * 0.3 - e.size * 0.2, y - e.size * 0.22, e.size * 0.2, '#fff');
    } else {
      const rx = e.size * (e.type === 'oval' ? 0.78 : 1);
      const ry = e.size * sq;
      sk.shape(Sketch.ellipsePts(x, y, rx, ry, 0, 16), '#fffdf6', { width: 2 });
      const pr = e.size * (e.type === 'big' ? 0.55 : 0.44);
      sk.dot(x + look, y + (e.type === 'sleepy' ? 1 : 0), pr * Math.max(0.35, sq), C.detail);
      sk.dot(x + look - pr * 0.4, y - pr * 0.45, pr * 0.36, '#fff');
      if (e.type === 'sleepy') {
        sk.stroke([[x - rx, y - ry * 0.45], [x + rx, y - ry * 0.75]], { close: false, width: 2.4 });
      }
    }
  }

  if (a.extras.includes('brows')) {
    for (const s of [-1, 1]) {
      const lift = act === 'cuddle' || act === 'play' ? -4 : 0;
      sk.stroke(Sketch.arcPts(s * (e.spread + 10), eyY - 13 + lift, s * e.spread, eyY - 17 + lift,
                              s * (e.spread - 8), eyY - 12 + lift, 6),
                { close: false, width: 2.2 });
    }
  }

  // nos / zobák
  const ny = eyY + (h.ry ? h.ry * 0.3 : 16);
  const n = a.nose;
  if (n.type === 'cat') {
    sk.shape([[-n.size, ny - n.size * 0.5], [n.size, ny - n.size * 0.5], [0, ny + n.size * 0.7]], C.accent, { width: 1.6 });
  } else if (n.type === 'dog') {
    sk.shape(Sketch.blobPts(0, ny, n.size, n.size * 0.75, seed + 30, 0.1, 14), C.detail, { width: 1.6 });
    sk.dot(-n.size * 0.3, ny - n.size * 0.3, n.size * 0.22, '#fff9');
  } else if (n.type === 'round') {
    sk.dot(0, ny, n.size, C.detail);
  } else if (n.type === 'beak') {
    const open = act === 'eat' ? 6 * Math.abs(Math.sin(st.actP * Math.PI * 5)) : 0;
    const beakCol = C.beak || C.accent;
    sk.shape([[-n.size * 0.6, ny - n.size * 0.4], [n.size * 0.75, ny + n.size * 0.1], [-n.size * 0.5, ny + n.size * 0.45]],
             beakCol, { width: 2 });
    if (open > 0.5) {
      sk.shape([[-n.size * 0.5, ny + n.size * 0.45], [n.size * 0.6, ny + n.size * 0.2 + open],
                [-n.size * 0.45, ny + n.size * 0.5 + open]], '#b4553f', { width: 1.6 });
    }
  }

  // pusa
  const my = ny + (n.type === 'none' ? 8 : n.size + 6);
  const m = a.mouth;
  const chew = act === 'eat' ? Math.abs(Math.sin(st.actP * Math.PI * 6)) * 6 : 0;
  if (m.type === 'w') {
    sk.stroke(Sketch.arcPts(-9, my, -4.5, my + 5 + chew, 0, my, 6), { close: false, width: 2 });
    sk.stroke(Sketch.arcPts(0, my, 4.5, my + 5 + chew, 9, my, 6), { close: false, width: 2 });
  } else if (m.type === 'smile') {
    const w = 11 + st.mood * 4;
    sk.stroke(Sketch.arcPts(-w, my - 2, 0, my + 6 + st.mood * 4 + chew, w, my - 2, 10), { close: false, width: 2.2 });
  } else if (m.type === 'smirk') {
    sk.stroke(Sketch.arcPts(-6, my, 3, my + 5 + chew, 12, my - 4, 8), { close: false, width: 2.2 });
  } else if (m.type === 'line') {
    sk.stroke(Sketch.arcPts(-8, my, 0, my + (st.mood > 0.6 ? 4 : 0) + chew, 8, my, 6), { close: false, width: 2 });
  }

  if (a.extras.includes('tongue') && (st.mood > 0.6 || act === 'eat')) {
    sk.shape(Sketch.blobPts(2, my + 8, 5, 7, seed + 41, 0.1, 12), '#e58a9b', { width: 1.4 });
  }
  if (a.extras.includes('buckteeth')) {
    sk.shape([[-5, my + 2], [5, my + 2], [5, my + 10], [-5, my + 10]], '#fffdf6', { width: 1.4 });
    sk.line(0, my + 2, 0, my + 10, { width: 1, passes: 1 });
  }
  if (a.extras.includes('whiskers')) {
    for (const s of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const y0 = ny + i * 5 - 3;
        sk.stroke(Sketch.arcPts(s * 10, y0, s * 26, y0 - 4 + i * 3, s * 42, y0 - 8 + i * 6, 6),
                  { close: false, width: 1.2, alpha: 0.5, passes: 1 });
      }
    }
  }
  // tvářičky, když má radost
  if (st.mood > 0.72 && !asleep) {
    for (const s of [-1, 1]) {
      sk.ctx.save(); sk.ctx.globalAlpha = 0.3; sk.ctx.fillStyle = '#e08a8a';
      sk.ctx.beginPath(); sk.ctx.ellipse(s * (e.spread + 14), ny + 2, 9, 6, 0, 0, TAU); sk.ctx.fill();
      sk.ctx.restore();
    }
  }
}

/* ---------------- ocas ---------------- */
function drawTail(st) {
  const { sk, a, C, t, amp, asleep } = st;
  const tl = a.tail;
  if (tl.type === 'none' || !tl.len) return;
  const wagSpeed = st.act === 'play' ? 9 : (st.mood > 0.65 ? 5 : 2.2);
  const wag = asleep ? 0.1 : Math.sin(t * wagSpeed) * (0.28 + st.mood * 0.3) * amp;
  const bx = -a.body.rx * 0.82, by = a.body.ry * 0.12;

  sk.ctx.save();
  sk.ctx.translate(bx, by);
  sk.ctx.rotate(wag);

  const L = tl.len;
  if (tl.type === 'thin' || tl.type === 'wag') {
    const pts = Sketch.arcPts(0, 0, -L * 0.55, -L * 0.35, -L * 0.35, -L * 0.85, 12);
    sk.stroke(pts, { close: false, width: 6, color: C.body, alpha: 1 });
    sk.stroke(pts, { close: false, width: 2.2 });
  } else if (tl.type === 'fluffy') {
    // od špičky ke kořeni, ať ocas drží pohromadě a navazuje na tělo
    const N = 6;
    for (let i = N - 1; i >= 0; i--) {
      const k = i / (N - 1);
      const x = -L * 0.1 - k * L * 0.52, y = -k * L * 0.44;
      const r = 18 - k * 6;
      sk.shape(Sketch.blobPts(x, y, r, r * 0.94, a.body.seed + 50 + i, 0.16, 14),
               k > 0.78 ? C.belly : C.body, { width: 1.8 });
    }
  } else if (tl.type === 'puff') {
    sk.shape(Sketch.blobPts(-6, -4, tl.len, tl.len, a.body.seed + 60, 0.2, 16), C.belly, { width: 2 });
  } else if (tl.type === 'feather') {
    for (let i = -1; i <= 1; i++) {
      const p = Sketch.arcPts(0, 0, -L * 0.4, L * 0.25 + i * 8, -L * 0.75, L * 0.6 + i * 16, 10);
      sk.stroke(p, { close: false, width: 7, color: i === 0 ? C.accent : C.body });
      sk.stroke(p, { close: false, width: 1.6, alpha: 0.7, passes: 1 });
    }
  } else if (tl.type === 'fin') {
    const p = [[0, -10], [-L * 0.75, -L * 0.4], [-L * 0.95, 0], [-L * 0.75, L * 0.4], [0, 12]];
    sk.shape(p, C.belly, { width: 2 });
  } else if (tl.type === 'spike') {
    const p = Sketch.arcPts(0, 0, -L * 0.6, -L * 0.2, -L * 0.9, -L * 0.5, 10);
    sk.stroke(p, { close: false, width: 8, color: C.body });
    sk.stroke(p, { close: false, width: 2 });
    sk.shape([[-L * 0.78, -L * 0.42], [-L * 1.18, -L * 0.62], [-L * 0.8, -L * 0.68]], C.accent, { width: 1.8 });
  } else if (tl.type === 'rainbow') {
    const cols = ['#e46b6b', '#eaa64c', '#e9d857', '#79c47c', '#5aa8dd', '#a97fd0'];
    cols.forEach((c, i) => {
      const p = Sketch.arcPts(0, -8 + i * 3, -L * 0.5, -L * 0.2 + i * 5, -L * 0.85, L * 0.25 + i * 5, 10);
      sk.stroke(p, { close: false, width: 5, color: c, alpha: 0.9, passes: 1, jitter: 1 });
    });
  } else if (tl.type === 'stub') {
    sk.shape(Sketch.blobPts(-4, 0, tl.len * 0.5, tl.len * 0.4, a.body.seed + 70, 0.15, 12), C.body, { width: 1.8 });
  }
  sk.ctx.restore();
}

/* ---------------- nožičky a ručičky ---------------- */
function drawLimbs(st) {
  const { sk, a, C, t, amp, asleep } = st;
  const L = a.limbs.type;
  if (L === 'none') return;
  const step = asleep ? 0 : Math.sin(t * 2.4) * 2 * amp;
  const by = a.body.ry * 0.82, bx = a.body.rx * 0.48;

  if (L === 'paws' || L === 'legs' || L === 'hooves') {
    for (const s of [-1, 1]) {
      const y = by + (s > 0 ? step : -step);
      sk.shape(Sketch.blobPts(s * bx, y, 15, 11, a.body.seed + 80 + s, 0.12, 14),
               L === 'hooves' ? C.accent : C.body, { width: 2 });
      if (L === 'paws') for (let i = -1; i <= 1; i++) sk.dot(s * bx + i * 5, y - 4, 1.8, C.detail);
    }
    // přední tlapky
    for (const s of [-1, 1]) {
      sk.shape(Sketch.blobPts(s * (a.body.rx * 0.78), a.body.ry * 0.18 + (s > 0 ? -step : step), 11, 13,
                              a.body.seed + 90 + s, 0.12, 12), C.body, { width: 2 });
    }
  } else if (L === 'flippers') {
    for (const s of [-1, 1]) {
      const rot = s * (0.35 + Math.sin(t * 3) * 0.18 * amp);
      sk.shape(Sketch.blobPts(s * a.body.rx * 0.92, a.body.ry * 0.08, 10, 26, a.body.seed + 95 + s, 0.1, 16, rot),
               C.body, { width: 2 });
    }
    for (const s of [-1, 1]) {
      sk.shape([[s * 8, by], [s * 30, by + 4], [s * 26, by + 11], [s * 5, by + 10]], C.accent, { width: 1.8 });
    }
  } else if (L === 'birdfeet') {
    for (const s of [-1, 1]) {
      sk.line(s * 12, by - 8, s * 14, by + 12, { width: 2.4, color: C.accent });
      for (let i = -1; i <= 1; i++) sk.line(s * 14, by + 12, s * 14 + i * 8, by + 18, { width: 2, color: C.accent, passes: 1 });
    }
  } else if (L === 'roots') {
    for (const s of [-1, 1]) {
      const p = Sketch.arcPts(s * 10, by - 14, s * 20, by + 2, s * 16, by + 16, 8);
      sk.stroke(p, { close: false, width: 6, color: C.body });
      sk.stroke(p, { close: false, width: 1.8 });
      for (let i = 0; i < 3; i++)
        sk.line(s * 16, by + 16, s * (10 + i * 9), by + 22 + i * 2, { width: 2, passes: 1 });
    }
  }
}

/* ---------------- doplňky ZA tělem ---------------- */
function drawBackExtras(st) {
  const { sk, a, C, t, amp } = st;
  if (a.extras.includes('wings')) {
    const flap = Math.sin(t * (st.act === 'play' ? 9 : 2.4)) * 0.3 * amp;
    for (const s of [-1, 1]) {
      sk.ctx.save();
      sk.ctx.translate(s * a.body.rx * 0.72, -a.body.ry * 0.55);
      sk.ctx.rotate(s * (0.55 + flap));
      const w = a.body.rx * 1.25;
      sk.shape([[0, 0], [s * w * 0.55, -w * 0.55], [s * w, -w * 0.2], [s * w * 0.72, w * 0.2], [s * w * 0.3, w * 0.28]],
               C.accent, { width: 2, alpha: 0.85 });
      for (let i = 1; i < 3; i++)
        sk.line(0, 0, s * w * (0.5 + i * 0.22), -w * 0.35 + i * w * 0.25, { width: 1.2, alpha: 0.4, passes: 1 });
      sk.ctx.restore();
    }
  }
  if (a.extras.includes('branches')) {
    for (const s of [-1, 1]) {
      const sway = Math.sin(t * 1.2 + s) * 0.12 * amp;
      sk.ctx.save();
      sk.ctx.translate(s * a.body.rx * 0.55, -a.body.ry * 0.5);
      sk.ctx.rotate(s * (0.9 + sway));
      sk.stroke(Sketch.arcPts(0, 0, 22, -10, 40, -22, 8), { close: false, width: 5, color: C.body });
      sk.stroke(Sketch.arcPts(0, 0, 22, -10, 40, -22, 8), { close: false, width: 1.6 });
      sk.shape(Sketch.blobPts(44, -26, 12, 9, 301 + s, 0.2, 12), C.accent, { width: 1.6 });
      sk.ctx.restore();
    }
  }
}

/* ---------------- doplňky PŘED tělem ---------------- */
function drawFrontExtras(st) {
  const { sk, a, C, t } = st;
  const rx = a.body.rx, ry = a.body.ry;

  if (a.extras.includes('shell')) {
    const p = Sketch.blobPts(0, -ry * 0.1, rx * 0.92, ry * 0.86, a.body.seed + 100, 0.05, 26);
    sk.shape(p, C.accent, { width: 2.6, alpha: 0.9 });
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * TAU;
      sk.line(Math.cos(ang) * rx * 0.22, -ry * 0.1 + Math.sin(ang) * ry * 0.2,
              Math.cos(ang) * rx * 0.82, -ry * 0.1 + Math.sin(ang) * ry * 0.76,
              { width: 1.4, alpha: 0.5, passes: 1 });
    }
    sk.stroke(Sketch.ellipsePts(0, -ry * 0.1, rx * 0.3, ry * 0.28, 0, 14), { width: 1.6, alpha: 0.55, passes: 1 });
  }
  if (a.extras.includes('spikes')) {
    const n = 15;
    for (let i = 0; i < n; i++) {
      const ang = Math.PI + (i / (n - 1)) * Math.PI;
      const x = Math.cos(ang) * rx * 0.95, y = Math.sin(ang) * ry * 0.95;
      const len = 18 + hashNoise(a.body.seed, i) * 10;
      sk.line(x * 0.8, y * 0.8, x + Math.cos(ang) * len, y + Math.sin(ang) * len,
              { width: 2.6, color: C.detail, passes: 1 });
      // druhá, kratší řada bodlin uvnitř
      const a2 = ang + 0.1;
      sk.line(Math.cos(a2) * rx * 0.5, Math.sin(a2) * ry * 0.5,
              Math.cos(a2) * rx * 0.86, Math.sin(a2) * ry * 0.86,
              { width: 1.8, color: C.detail, alpha: 0.6, passes: 1 });
    }
  }
  if (a.extras.includes('stripes')) {
    for (let i = 0; i < 4; i++) {
      const y = -ry * 0.4 + i * ry * 0.32;
      sk.stroke(Sketch.arcPts(-rx * 0.7, y, 0, y - 6, rx * 0.2, y + 4, 8),
                { close: false, width: 2.4, alpha: 0.3, color: C.accent, passes: 1 });
    }
  }
  if (a.extras.includes('spots')) {
    for (let i = 0; i < 3; i++) {
      const x = (hashNoise(a.body.seed, i * 3) - 0.5) * rx * 1.1;
      const y = (hashNoise(a.body.seed, i * 3 + 1) - 0.2) * ry * 0.9;
      sk.fill(Sketch.blobPts(x, y, 9, 7, a.body.seed + i, 0.25, 12), C.accent, { alpha: 0.35 });
    }
  }
  if (a.extras.includes('gills')) {
    for (const s of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const sway = Math.sin(t * 2 + i) * 3;
        const x0 = s * rx * 0.55, y0 = a.head.y + 6 + i * 9;
        sk.stroke(Sketch.arcPts(x0, y0, x0 + s * 20, y0 - 8 + sway, x0 + s * 34, y0 + sway, 8),
                  { close: false, width: 3, color: C.accent, alpha: 0.85, passes: 1 });
        for (let k = 0; k < 3; k++)
          sk.line(x0 + s * (12 + k * 8), y0 - 5 + sway, x0 + s * (14 + k * 8), y0 - 14 + sway,
                  { width: 2, color: C.accent, alpha: 0.7, passes: 1 });
      }
    }
  }
  if (a.extras.includes('robe')) {
    const p = [[-rx * 0.95, ry * 0.95], [-rx * 0.6, -ry * 0.5], [rx * 0.6, -ry * 0.5], [rx * 0.95, ry * 0.95]];
    sk.shape(p, '#8a7a5c', { width: 2.2, alpha: 0.8 });
    sk.line(0, -ry * 0.4, 0, ry * 0.9, { width: 1.4, alpha: 0.4, passes: 1 });
  }
  if (a.extras.includes('uniform')) {
    const p = [[-rx * 0.9, ry * 0.9], [-rx * 0.75, -ry * 0.55], [rx * 0.75, -ry * 0.55], [rx * 0.9, ry * 0.9]];
    sk.shape(p, C.accent, { width: 2, alpha: 0.85 });
    sk.dot(rx * 0.42, -ry * 0.2, 6, '#e8c86a');
    sk.spark(rx * 0.42, -ry * 0.2, 8, '#8a6a1a');
  }
  if (a.extras.includes('bib')) {
    sk.fill(Sketch.blobPts(0, ry * 0.1, rx * 0.6, ry * 0.72, a.body.seed + 110, 0.06, 20), C.belly, { alpha: 0.95 });
  }
  if (a.extras.includes('staff')) {
    const x = rx * 1.0;
    sk.line(x, -ry * 0.9, x - 4, ry * 1.05, { width: 3.2, color: '#8a6a44' });
    sk.dot(x, -ry * 0.95, 4, '#8a6a44');
  }
  if (a.extras.includes('stars')) {
    for (let i = 0; i < 5; i++) {
      const ph = t * 0.6 + i;
      const x = Math.cos(ph) * rx * 0.5, y = Math.sin(ph * 1.3) * ry * 0.45;
      sk.spark(x, y, 5 + Math.sin(t * 3 + i) * 2, '#fff');
      sk.dot(x, y, 1.6, '#fff');
    }
  }
}

/* ---------------- doplňky u hlavy ---------------- */
function drawHeadExtras(st, hasHead) {
  const { sk, a, C, t, amp } = st;
  const h = a.head;
  const topY = hasHead ? -h.ry * 0.95 : -a.body.ry * 0.9;

  if (a.extras.includes('horn')) {
    const hx = 0, hy = topY;
    sk.shape([[-7, hy + 4], [0, hy - 30], [7, hy + 4]], '#f0e3b8', { width: 2 });
    for (let i = 1; i < 4; i++)
      sk.line(-6 + i * 1.4, hy - i * 7 + 4, 6 - i * 1.4, hy - i * 7 + 1, { width: 1.2, alpha: 0.45, passes: 1 });
    if (st.mood > 0.7) sk.spark(hx, hy - 34, 10, '#e8c86a');
  }
  if (a.extras.includes('mane')) {
    const cols = ['#e4a7c9', '#a9c7ea', '#c7e6b0', '#f0d78e'];
    for (let i = 0; i < 5; i++) {
      const sway = Math.sin(t * 1.6 + i) * 4 * amp;
      const p = Sketch.arcPts(-6 + i * 3, topY + 6, -22 - i * 4 + sway, topY + 18 + i * 8,
                              -14 - i * 5 + sway, topY + 40 + i * 10, 8);
      sk.stroke(p, { close: false, width: 6, color: cols[i % cols.length], alpha: 0.9, passes: 1 });
    }
  }
  if (a.extras.includes('crest')) {
    for (let i = -1; i <= 1; i++) {
      const sway = Math.sin(t * 2.5 + i) * 3 * amp;
      sk.stroke(Sketch.arcPts(i * 5, topY + 4, i * 9 + sway, topY - 16, i * 14 + sway, topY - 30, 8),
                { close: false, width: 5, color: C.accent, alpha: 0.9, passes: 1 });
    }
  }
  if (a.extras.includes('flowers') && st.mood > 0.6) {
    for (let i = -1; i <= 1; i += 2) {
      const x = i * 16, y = topY + 2;
      for (let k = 0; k < 5; k++) {
        const ang = (k / 5) * TAU;
        sk.dot(x + Math.cos(ang) * 6, y + Math.sin(ang) * 6, 3.4, '#f2c0d2');
      }
      sk.dot(x, y, 2.6, '#f0d78e');
    }
  }
  if (a.extras.includes('sparkles')) {
    for (let i = 0; i < 3; i++) {
      const ph = t * 1.5 + i * 2.1;
      sk.spark(Math.cos(ph) * 46, topY - 6 + Math.sin(ph * 1.7) * 16, 4 + Math.sin(t * 4 + i) * 2, '#d9a8e8');
    }
  }
}

/* ---------------- nakoupené doplňky ---------------- */
function drawWear(st, hasHead) {
  const { sk, a, C } = st;
  const h = a.head;
  const topY = hasHead ? -h.ry * 0.95 : -a.body.ry * 0.9;
  const w = st.wear || [];
  for (const item of w) {
    if (item === 'hat') {
      sk.shape([[-26, topY + 6], [26, topY + 6], [16, topY - 4], [-16, topY - 4]], '#c0563f', { width: 2 });
      sk.shape([[-15, topY - 4], [15, topY - 4], [11, topY - 28], [-11, topY - 28]], '#c0563f', { width: 2 });
      sk.dot(0, topY - 30, 6, '#e8c86a');
    } else if (item === 'glasses') {
      const ey = a.eyes.y, sp = a.eyes.spread;
      for (const s of [-1, 1]) sk.stroke(Sketch.ellipsePts(s * sp, ey, a.eyes.size + 5, a.eyes.size + 4, 0, 14), { width: 2.2, color: '#4a4a52' });
      sk.line(-sp + a.eyes.size, ey, sp - a.eyes.size, ey, { width: 2, color: '#4a4a52' });
    } else if (item === 'scarf') {
      const HW = (hasHead && h.rx) ? h.rx : a.body.rx * 0.8;
      const y = hasHead ? h.ry * 0.85 : a.body.ry * 0.1;
      sk.shape([[-HW * 0.9, y], [HW * 0.9, y], [HW * 0.85, y + 12], [-HW * 0.85, y + 12]], '#d2694b', { width: 2 });
      sk.shape([[HW * 0.4, y + 8], [HW * 0.75, y + 8], [HW * 0.6, y + 34], [HW * 0.3, y + 30]], '#d2694b', { width: 2 });
    } else if (item === 'crown') {
      sk.shape([[-22, topY + 4], [-22, topY - 14], [-11, topY - 4], [0, topY - 20], [11, topY - 4], [22, topY - 14], [22, topY + 4]],
               '#e8c86a', { width: 2 });
    } else if (item === 'bow') {
      const x = 22, y = topY + 2;
      sk.shape(Sketch.blobPts(x - 9, y, 9, 7, 501, 0.15, 12), '#e08aa8', { width: 1.8 });
      sk.shape(Sketch.blobPts(x + 9, y, 9, 7, 502, 0.15, 12), '#e08aa8', { width: 1.8 });
      sk.dot(x, y, 3.4, '#c76a8a');
    }
  }
}

/* ---------------- efekty (spánek, srdíčka, špína, oheň) ---------------- */
function drawEffects(st, headY) {
  const { sk, a, C, t, asleep, act } = st;

  if (a.extras.includes('fire') && (act === 'eat' || st.mood > 0.8)) {
    const ny = headY + (a.head.ry ? a.head.ry * 0.35 : 12);
    for (let i = 0; i < 3; i++) {
      const p = (t * 1.6 + i * 0.33) % 1;
      const x = a.head.rx * 0.75 + p * 26, y = ny - p * 10;
      sk.ctx.save(); sk.ctx.globalAlpha = 1 - p;
      sk.shape([[x, y + 6 * (1 - p)], [x + 8, y], [x, y - 8 * (1 - p)], [x - 5, y]], '#f0a03a', { width: 1.4 });
      sk.ctx.restore();
    }
  }

  if (asleep) {
    for (let i = 0; i < 3; i++) {
      const p = ((t * 0.45 + i * 0.33) % 1);
      const x = a.head.rx * 0.8 + p * 34, y = headY - 12 - p * 44;
      sk.ctx.save();
      sk.ctx.globalAlpha = Math.max(0, 1 - p) * 0.9;
      sk.ctx.fillStyle = C.detail;
      sk.ctx.font = `bold ${13 + p * 12}px "Comic Sans MS", cursive`;
      sk.ctx.fillText('Z', x, y);
      sk.ctx.restore();
    }
  }

  if (st.dirty > 0.5) {
    for (let i = 0; i < 5; i++) {
      const x = (hashNoise(a.body.seed, i * 7) - 0.5) * a.body.rx * 1.6;
      const y = (hashNoise(a.body.seed, i * 7 + 3) - 0.4) * a.body.ry * 1.4;
      sk.fill(Sketch.blobPts(x, y, 6, 5, a.body.seed + i * 3, 0.3, 10), '#7a6a4a', { alpha: 0.4 });
    }
  }

  if (act === 'cuddle') {
    for (let i = 0; i < 3; i++) {
      const p = ((st.actP * 1.6 + i * 0.33) % 1);
      const x = (i - 1) * 26, y = headY - 30 - p * 50;
      sk.ctx.save(); sk.ctx.globalAlpha = Math.max(0, 1 - p);
      sk.ctx.fillStyle = '#e0637a';
      sk.ctx.font = `${16 + p * 10}px serif`;
      sk.ctx.fillText('♥', x, y);
      sk.ctx.restore();
    }
  }

  if (act === 'wash') {
    for (let i = 0; i < 7; i++) {
      const p = ((st.actP * 1.2 + i * 0.14) % 1);
      const x = (hashNoise(99, i) - 0.5) * a.body.rx * 2.2;
      const y = a.body.ry * 0.8 - p * 110;
      sk.ctx.save(); sk.ctx.globalAlpha = (1 - p) * 0.75;
      sk.stroke(Sketch.ellipsePts(x, y, 7 + p * 5, 7 + p * 5, 0, 12), { width: 1.4, color: '#7fb0c8', passes: 1 });
      sk.ctx.restore();
    }
  }
}

/* ---------------------------------------------------------
   Vajíčko / kokon / semínko (před vylíhnutím)
   --------------------------------------------------------- */
export function drawEgg(sk, species, box, t, crackLevel = 0, shake = 0) {
  const ctx = sk.ctx;
  const C = species.art.colors;
  sk.boil(1 + Math.floor(t * 8) * 7919 % 2147483647);

  ctx.save();
  ctx.translate(box.cx, box.cy);
  ctx.scale(box.scale, box.scale);
  ctx.rotate(Math.sin(t * 14) * 0.06 * shake + Math.sin(t * 1.4) * 0.03);

  ctx.save(); ctx.globalAlpha = 0.13; ctx.fillStyle = '#3a3630';
  ctx.beginPath(); ctx.ellipse(0, 74, 44, 8, 0, 0, TAU); ctx.fill(); ctx.restore();

  // tvar podle druhu zrození
  const pts = [];
  const n = 30;
  for (let i = 0; i < n; i++) {
    const ang = (i / n) * TAU - Math.PI / 2;
    const taper = 1 - 0.22 * Math.cos(ang);
    const w = 1 + (hashNoise(species.art.body.seed, i) - 0.5) * 0.06;
    pts.push([Math.sin(ang) * 46 * taper * w, -Math.cos(ang) * 62 * w + 8]);
  }
  sk.shape(pts, C.belly || '#f4ecd8', { width: 2.6 });

  // skvrnky ve stylu druhu
  for (let i = 0; i < 6; i++) {
    const x = (hashNoise(species.art.body.seed, i * 5) - 0.5) * 60;
    const y = (hashNoise(species.art.body.seed, i * 5 + 2) - 0.5) * 84 + 6;
    sk.fill(Sketch.blobPts(x, y, 8, 6, species.art.body.seed + i, 0.3, 10), C.body, { alpha: 0.5 });
  }

  // praskliny
  const cracks = Math.floor(crackLevel * 4);
  for (let c = 0; c < cracks; c++) {
    const y0 = -30 + c * 22;
    const p = [];
    for (let i = 0; i <= 6; i++) {
      p.push([-38 + i * 13, y0 + (hashNoise(c + 1, i) - 0.5) * 16]);
    }
    sk.stroke(p, { close: false, width: 2.4, color: '#3a3630' });
  }
  if (crackLevel > 0.75) {
    for (let i = 0; i < 4; i++) {
      const ang = t * 2 + i;
      sk.spark(Math.cos(ang) * 60, Math.sin(ang) * 50, 7, '#e8c86a');
    }
  }
  ctx.restore();
}
