/* =========================================================
   pencil.js – kreslení "od ruky", jako tužkou do sešitu
   Vše se kreslí do <canvas>. Čáry se každých pár snímků
   nepatrně přesunou ("boil"), takže obrázek žije jako
   ručně kreslený animák.
   ========================================================= */

/** Deterministický generátor náhody (xorshift32). */
export class Rng {
  constructor(seed = 1) { this.s = (seed >>> 0) || 1; }
  set(seed) { this.s = (seed >>> 0) || 1; return this; }
  next() {
    let x = this.s;
    x ^= x << 13; x >>>= 0;
    x ^= x >>> 17;
    x ^= x << 5;  x >>>= 0;
    this.s = x;
    return x / 4294967296;
  }
  range(a, b) { return a + this.next() * (b - a); }
  int(a, b) { return Math.floor(this.range(a, b + 1)); }
  pick(arr) { return arr[Math.floor(this.next() * arr.length)]; }
}

/** Náhodné číslo z pevného semínka (bez stavu) – pro stabilní tvary. */
export function hashNoise(seed, i) {
  let h = (seed * 374761393 + i * 668265263) >>> 0;
  h = (h ^ (h >>> 13)) >>> 0;
  h = (h * 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export class Sketch {
  constructor(ctx) {
    this.ctx = ctx;
    this.rng = new Rng(1);
    this.rough = 1;          // globální síla roztřesení
    this.ink = '#3a3630';
    this.lw = 2.2;
  }

  /** Nastaví semínko roztřesení – měň ho jen po pár snímcích. */
  boil(seed) { this.rng.set(seed); return this; }

  j(a = 1) { return (this.rng.next() * 2 - 1) * a * this.rough; }

  // ---------- generátory bodů ----------

  /** Body na elipse. */
  static ellipsePts(cx, cy, rx, ry, rot = 0, n = 26) {
    const pts = [];
    const c = Math.cos(rot), s = Math.sin(rot);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const x = Math.cos(a) * rx, y = Math.sin(a) * ry;
      pts.push([cx + x * c - y * s, cy + x * s + y * c]);
    }
    return pts;
  }

  /** Organická "kapka" – elipsa s nepravidelným poloměrem (stabilní dle semínka). */
  static blobPts(cx, cy, rx, ry, seed = 7, amp = 0.09, n = 26, rot = 0) {
    const pts = [];
    const c = Math.cos(rot), s = Math.sin(rot);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const w = 1 + (hashNoise(seed, i) - 0.5) * 2 * amp
                  + (hashNoise(seed, i + 91) - 0.5) * amp * 0.6;
      const x = Math.cos(a) * rx * w, y = Math.sin(a) * ry * w;
      pts.push([cx + x * c - y * s, cy + x * s + y * c]);
    }
    return pts;
  }

  /** Body na kvadratické křivce mezi třemi body. */
  static arcPts(x1, y1, cx, cy, x2, y2, n = 12) {
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      pts.push([u * u * x1 + 2 * u * t * cx + t * t * x2,
                u * u * y1 + 2 * u * t * cy + t * t * y2]);
    }
    return pts;
  }

  // ---------- kreslení ----------

  /** Hladká cesta skrz body (Catmull-Rom → quadratic). */
  _path(pts, close, jitter) {
    const ctx = this.ctx;
    ctx.beginPath();
    const p = pts.map(([x, y]) => [x + this.j(jitter), y + this.j(jitter)]);
    if (p.length < 2) return;
    ctx.moveTo(p[0][0], p[0][1]);
    const last = close ? p.length : p.length - 1;
    for (let i = 0; i < last; i++) {
      const a = p[i], b = p[(i + 1) % p.length];
      ctx.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
    }
    if (close) ctx.closePath();
  }

  /** Obtáhne body tužkou (víc lehkých tahů přes sebe). */
  stroke(pts, o = {}) {
    const ctx = this.ctx;
    const passes = o.passes ?? 2;
    const jit = o.jitter ?? 1.5;
    ctx.save();
    ctx.strokeStyle = o.color || this.ink;
    ctx.lineWidth = o.width || this.lw;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let k = 0; k < passes; k++) {
      ctx.globalAlpha = (o.alpha ?? 0.9) * (k === 0 ? 1 : 0.55);
      this._path(pts, o.close !== false, jit * (k === 0 ? 1 : 1.6));
      ctx.stroke();
    }
    ctx.restore();
  }

  /** Vybarví plochu – schválně trošku "mimo linky", jako pastelkou. */
  fill(pts, color, o = {}) {
    if (!color) return;
    const ctx = this.ctx;
    ctx.save();
    ctx.globalAlpha = o.alpha ?? 0.85;
    ctx.fillStyle = color;
    const dx = o.dx ?? 1.2, dy = o.dy ?? 1.2;
    ctx.translate(dx, dy);
    this._path(pts, true, o.jitter ?? 1.2);
    ctx.fill();
    ctx.restore();
  }

  /** Vyplní + obtáhne. */
  shape(pts, color, o = {}) {
    this.fill(pts, color, o);
    this.stroke(pts, o);
  }

  /** Čára z bodu do bodu. */
  line(x1, y1, x2, y2, o = {}) {
    this.stroke([[x1, y1], [x2, y2]], { close: false, ...o });
  }

  /** Šrafování uvnitř obdélníkové oblasti – stínování. */
  hatch(cx, cy, rx, ry, angle = -0.6, gap = 6, o = {}) {
    const ctx = this.ctx;
    ctx.save();
    ctx.strokeStyle = o.color || this.ink;
    ctx.globalAlpha = o.alpha ?? 0.16;
    ctx.lineWidth = o.width || 1.2;
    ctx.lineCap = 'round';
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.clip();
    for (let x = -rx * 1.5; x < rx * 1.5; x += gap) {
      ctx.beginPath();
      ctx.moveTo(x + this.j(1), -ry * 1.5);
      ctx.lineTo(x + this.j(1), ry * 1.5);
      ctx.stroke();
    }
    ctx.restore();
  }

  /** Vyplněný kroužek (oko, tečka). */
  dot(x, y, r, color) {
    const ctx = this.ctx;
    ctx.save();
    ctx.fillStyle = color || this.ink;
    ctx.beginPath();
    ctx.ellipse(x + this.j(0.5), y + this.j(0.5), r, r, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  /** Hvězdička / jiskra. */
  spark(x, y, r, color) {
    const ctx = this.ctx;
    ctx.save();
    ctx.strokeStyle = color || this.ink;
    ctx.lineWidth = 1.6; ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI;
      ctx.beginPath();
      ctx.moveTo(x - Math.cos(a) * r, y - Math.sin(a) * r);
      ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
      ctx.stroke();
    }
    ctx.restore();
  }
}

/** Papírové pozadí s linkami sešitu. */
export function drawPaper(ctx, w, h, opts = {}) {
  ctx.save();
  ctx.fillStyle = opts.bg || '#f6f0e2';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = opts.line || 'rgba(120,140,170,.20)';
  ctx.lineWidth = 1;
  const gap = opts.gap || 28;
  for (let y = gap; y < h; y += gap) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
  }
  if (opts.margin !== false) {
    ctx.strokeStyle = 'rgba(200,90,70,.18)';
    ctx.beginPath(); ctx.moveTo(30, 0); ctx.lineTo(30, h); ctx.stroke();
  }
  ctx.restore();
}

/** Největší rozumné plátno – pojistka proti nechtěnému nafouknutí. */
const MAX_CSS = 2000;

/**
 * Přizpůsobí canvas požadované velikosti i hustotě pixelů.
 *
 * Pozor na past: atribut `width` určuje nejen rozlišení, ale u plátna bez
 * CSS šířky i to, jak široké se zobrazí. Kdyby se požadovaná velikost brala
 * z plátna samotného, kousalo by se do ocasu a každý snímek by narostlo
 * násobkem hustoty pixelů – během chvilky by došla paměť a vykreslovací
 * proces by spadl (v telefonu se to projeví bílou obrazovkou).
 * Proto tady zobrazenou velikost natvrdo zamykáme.
 */
export function fitCanvas(canvas, cssW, cssH) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  const w = Math.max(1, Math.min(MAX_CSS, Math.round(cssW) || 1));
  const h = Math.max(1, Math.min(MAX_CSS, Math.round(cssH) || 1));

  if (canvas.style.width !== w + 'px') canvas.style.width = w + 'px';
  if (canvas.style.height !== h + 'px') canvas.style.height = h + 'px';

  const bw = Math.round(w * dpr), bh = Math.round(h * dpr);
  if (canvas.width !== bw || canvas.height !== bh) {
    canvas.width = bw;
    canvas.height = bh;
  }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w, h };
}

/**
 * Spočítá velikost plátna z jeho *rodiče*, nikdy ne z něj samotného.
 * `ratio` je poměr výšky k šířce, `max` strop v CSS pixelech.
 */
export function boxFor(canvas, { max = 320, ratio = 0.85, pad = 24 } = {}) {
  const p = canvas.parentElement;
  const avail = p ? p.clientWidth - pad : 0;
  const w = Math.max(140, Math.min(max, avail > 0 ? avail : max));
  return { w, h: Math.round(w * ratio) };
}
