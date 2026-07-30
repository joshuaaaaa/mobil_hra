/* Vygeneruje ikony aplikace (PNG) bez jakékoli knihovny.
   Spuštění:  node tools/make-icons.mjs           */
import { deflateSync } from 'node:zlib';
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

/* ---------------- zápis PNG ---------------- */
function crc32(buf) {
  let c, table = crc32.table;
  if (!table) {
    table = crc32.table = new Int32Array(256);
    for (let n = 0; n < 256; n++) {
      c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      table[n] = c;
    }
  }
  let crc = -1;
  for (let i = 0; i < buf.length; i++) crc = (crc >>> 8) ^ table[(crc ^ buf[i]) & 0xff];
  return (crc ^ -1) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}

function png(width, height, rgba) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0); ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (width * 4 + 1)] = 0;
    rgba.copy(raw, y * (width * 4 + 1) + 1, y * width * 4, (y + 1) * width * 4);
  }
  return Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

/* ---------------- kreslicí plátno ----------------
   Kreslí se v „návrhových“ souřadnicích 512×512; plátno je pak
   přepočítá na požadovanou velikost a případně zmenší (inset). */
function canvas(size, { transparent = false, bg = '#f6f0e2', inset = 1 } = {}) {
  const buf = Buffer.alloc(size * size * 4);
  if (!transparent) {
    const c = hex(bg);
    for (let i = 0; i < size * size; i++) {
      buf[i * 4] = c[0]; buf[i * 4 + 1] = c[1]; buf[i * 4 + 2] = c[2]; buf[i * 4 + 3] = 255;
    }
  }
  const k = size * inset / 512;
  const X = dx => size / 2 + (dx - 256) * k;
  const Y = dy => size / 2 + (dy - 256) * k;
  const S = d => d * k;

  const px = (x, y, c, a = 1) => {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= size || y >= size) return;
    const i = (y * size + x) * 4;
    const old = buf[i + 3] / 255;
    const na = a + old * (1 - a);
    buf[i]     = Math.round((c[0] * a + buf[i]     * old * (1 - a)) / (na || 1));
    buf[i + 1] = Math.round((c[1] * a + buf[i + 1] * old * (1 - a)) / (na || 1));
    buf[i + 2] = Math.round((c[2] * a + buf[i + 2] * old * (1 - a)) / (na || 1));
    buf[i + 3] = Math.round(na * 255);
  };
  const disc = (dx, dy, drx, dry, c, a = 1) => {
    const cx = X(dx), cy = Y(dy), rx = S(drx), ry = S(dry);
    for (let y = Math.floor(cy - ry) - 1; y <= cy + ry + 1; y++)
      for (let x = Math.floor(cx - rx) - 1; x <= cx + rx + 1; x++) {
        const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
        if (d <= 1) px(x, y, c, a);
        else if (d <= 1.14) px(x, y, c, a * 0.35);
      }
  };
  const ring = (dx, dy, drx, dry, dw, c) => {
    const cx = X(dx), cy = Y(dy), rx = S(drx), ry = S(dry), w = S(dw);
    for (let t = 0; t < 6.2832; t += 0.0012)
      for (let q = -w / 2; q <= w / 2; q += 0.5)
        px(cx + Math.cos(t) * (rx + q), cy + Math.sin(t) * (ry + q), c);
  };
  const tri = (pts, c) => {
    const p = pts.map(([dx, dy]) => [X(dx), Y(dy)]);
    const minx = Math.min(...p.map(q => q[0])), maxx = Math.max(...p.map(q => q[0]));
    const miny = Math.min(...p.map(q => q[1])), maxy = Math.max(...p.map(q => q[1]));
    const sign = (a, b, cc) => (a[0] - cc[0]) * (b[1] - cc[1]) - (b[0] - cc[0]) * (a[1] - cc[1]);
    for (let y = miny; y <= maxy; y++) for (let x = minx; x <= maxx; x++) {
      const pt = [x, y];
      const d1 = sign(pt, p[0], p[1]), d2 = sign(pt, p[1], p[2]), d3 = sign(pt, p[2], p[0]);
      if (!(((d1 < 0) || (d2 < 0) || (d3 < 0)) && ((d1 > 0) || (d2 > 0) || (d3 > 0)))) px(x, y, c);
    }
  };
  const stroke = (dx1, dy1, dx2, dy2, dw, c, a = 1) => {
    const x1 = X(dx1), y1 = Y(dy1), x2 = X(dx2), y2 = Y(dy2), w = S(dw);
    const n = Math.ceil(Math.hypot(x2 - x1, y2 - y1) * 2) + 1;
    for (let i = 0; i <= n; i++) {
      const t = i / n, cx = x1 + (x2 - x1) * t, cy = y1 + (y2 - y1) * t;
      for (let oy = -w / 2; oy <= w / 2; oy += 0.5)
        for (let ox = -w / 2; ox <= w / 2; ox += 0.5)
          if (ox * ox + oy * oy <= (w / 2) ** 2) px(cx + ox, cy + oy, c, a);
    }
  };
  return { buf, px, disc, ring, tri, stroke, X, Y, S };
}

/* ---------------- ikona aplikace: koťátko v sešitě ---------------- */
export function makeIcon(size, opts = {}) {
  const cv = canvas(size, opts);
  const { disc, ring, tri, stroke, px, X, Y, S } = cv;
  const paper = hex('#f6f0e2'), ink = hex('#3a3630'), fur = hex('#d98243');

  // linky sešitu (jen u neprůhledné varianty)
  if (!opts.transparent) {
    for (let y = size * 0.12; y < size; y += size * 0.11)
      for (let x = 0; x < size; x++) px(x, y, [150, 168, 190], 0.22);
  }

  const CY = 286;   // střed hlavy v návrhových souřadnicích
  // uši
  tri([[126, CY - 60], [111, CY - 190], [221, CY - 120]], fur);
  tri([[386, CY - 60], [401, CY - 190], [291, CY - 120]], fur);
  // hlava
  disc(256, CY, 150, 135, fur);
  ring(256, CY, 150, 135, 10, ink);
  // čenich
  disc(256, CY + 45, 78, 55, [251, 241, 224]);
  // oči
  for (const s of [-1, 1]) {
    disc(256 + s * 58, CY - 20, 28, 30, [255, 253, 246]);
    ring(256 + s * 58, CY - 20, 28, 30, 8, ink);
    disc(256 + s * 58 + 6, CY - 16, 13, 15, ink);
    disc(256 + s * 58 + 1, CY - 24, 5, 5, [255, 255, 255]);
  }
  // nos
  tri([[240, CY + 26], [272, CY + 26], [256, CY + 46]], [166, 92, 74]);
  // pusa
  for (let t = 0; t < Math.PI; t += 0.003) {
    for (const s of [-1, 1]) {
      px(X(256 + s * 22 + Math.cos(Math.PI - t) * 22), Y(CY + 52 + Math.sin(t) * 16), ink);
      px(X(256 + s * 22 + Math.cos(Math.PI - t) * 22) + 1, Y(CY + 52 + Math.sin(t) * 16), ink);
    }
  }
  // vousky
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++)
    stroke(256 + s * 75, CY + 30 + i * 18, 256 + s * 165, CY + 18 + i * 22, 4, ink, 0.55);

  // tužka v rohu (jen u plné ikony, v adaptivní by se oříznula)
  if (!opts.transparent) {
    stroke(61, 481, 136, 406, 15, [224, 166, 56]);
    tri([[61, 481], [35, 485], [65, 507]], [190, 150, 110]);
    disc(43, 493, 8, 8, ink);
  }
  return png(size, size, cv.buf);
}

/* ---------------- ikona pro oznámení: bílá silueta ---------------- */
export function makeStatIcon(size) {
  const cv = canvas(size, { transparent: true, inset: 0.86 });
  const w = [255, 255, 255];
  cv.tri([[126, 226], [111, 96], [221, 166]], w);
  cv.tri([[386, 226], [401, 96], [291, 166]], w);
  cv.disc(256, 286, 150, 135, w);
  // oči a nos jako díry – překreslíme průhledností
  for (const s of [-1, 1]) {
    const cx = cv.X(256 + s * 58), cy = cv.Y(266), r = cv.S(24);
    for (let y = cy - r - 1; y <= cy + r + 1; y++)
      for (let x = cx - r - 1; x <= cx + r + 1; x++)
        if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) {
          const i = (Math.round(y) * size + Math.round(x)) * 4;
          if (i >= 0 && i < cv.buf.length) cv.buf[i + 3] = 0;
        }
  }
  return png(size, size, cv.buf);
}

/* ---------------- spuštění z příkazové řádky ---------------- */
const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'www', 'icons');
  mkdirSync(OUT, { recursive: true });
  for (const size of [192, 512]) {
    writeFileSync(join(OUT, `icon-${size}.png`), makeIcon(size));
    console.log(`✓ www/icons/icon-${size}.png`);
  }
}
