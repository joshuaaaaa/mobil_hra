/* Vygeneruje ikony aplikace (PNG) bez jakékoli knihovny.
   Spuštění:  node tools/make-icons.mjs           */
import { deflateSync } from 'node:zlib';
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'www', 'icons');
mkdirSync(OUT, { recursive: true });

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

function makeIcon(size) {
  const buf = Buffer.alloc(size * size * 4);
  const paper = hex('#f6f0e2'), ink = hex('#3a3630'), fur = hex('#d98243'), accent = hex('#c9bfa6');
  const px = (x, y, c, a = 1) => {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= size || y >= size) return;
    const i = (y * size + x) * 4;
    buf[i]     = Math.round(buf[i]     * (1 - a) + c[0] * a);
    buf[i + 1] = Math.round(buf[i + 1] * (1 - a) + c[1] * a);
    buf[i + 2] = Math.round(buf[i + 2] * (1 - a) + c[2] * a);
    buf[i + 3] = 255;
  };
  const disc = (cx, cy, rx, ry, c, a = 1) => {
    for (let y = Math.floor(cy - ry) - 1; y <= cy + ry + 1; y++)
      for (let x = Math.floor(cx - rx) - 1; x <= cx + rx + 1; x++) {
        const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
        if (d <= 1) px(x, y, c, a);
        else if (d <= 1.12) px(x, y, c, a * 0.35);
      }
  };
  const ring = (cx, cy, rx, ry, w, c) => {
    for (let t = 0; t < 6.2832; t += 0.0015)
      for (let k = -w / 2; k <= w / 2; k += 0.5)
        px(cx + Math.cos(t) * (rx + k), cy + Math.sin(t) * (ry + k), c);
  };
  const tri = (p, c) => {
    const minx = Math.min(...p.map(q => q[0])), maxx = Math.max(...p.map(q => q[0]));
    const miny = Math.min(...p.map(q => q[1])), maxy = Math.max(...p.map(q => q[1]));
    const sign = (a, b, cc) => (a[0] - cc[0]) * (b[1] - cc[1]) - (b[0] - cc[0]) * (a[1] - cc[1]);
    for (let y = miny; y <= maxy; y++) for (let x = minx; x <= maxx; x++) {
      const pt = [x, y];
      const d1 = sign(pt, p[0], p[1]), d2 = sign(pt, p[1], p[2]), d3 = sign(pt, p[2], p[0]);
      const neg = (d1 < 0) || (d2 < 0) || (d3 < 0), pos = (d1 > 0) || (d2 > 0) || (d3 > 0);
      if (!(neg && pos)) px(x, y, c);
    }
  };

  // papír + linky sešitu
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) px(x, y, paper);
  for (let y = size * 0.12; y < size; y += size * 0.11)
    for (let x = 0; x < size; x++) px(x, y, [150, 168, 190], 0.22);

  const u = size / 512;
  const cx = size / 2, cy = size * 0.56;

  // uši
  tri([[cx - 130 * u, cy - 60 * u], [cx - 145 * u, cy - 190 * u], [cx - 35 * u, cy - 120 * u]], fur);
  tri([[cx + 130 * u, cy - 60 * u], [cx + 145 * u, cy - 190 * u], [cx + 35 * u, cy - 120 * u]], fur);
  // hlava
  disc(cx, cy, 150 * u, 135 * u, fur);
  ring(cx, cy, 150 * u, 135 * u, 5 * u, ink);
  // čenich
  disc(cx, cy + 45 * u, 78 * u, 55 * u, [251, 241, 224]);
  // oči
  disc(cx - 58 * u, cy - 20 * u, 28 * u, 30 * u, [255, 253, 246]);
  disc(cx + 58 * u, cy - 20 * u, 28 * u, 30 * u, [255, 253, 246]);
  ring(cx - 58 * u, cy - 20 * u, 28 * u, 30 * u, 4 * u, ink);
  ring(cx + 58 * u, cy - 20 * u, 28 * u, 30 * u, 4 * u, ink);
  disc(cx - 52 * u, cy - 16 * u, 13 * u, 15 * u, ink);
  disc(cx + 64 * u, cy - 16 * u, 13 * u, 15 * u, ink);
  disc(cx - 57 * u, cy - 24 * u, 5 * u, 5 * u, [255, 255, 255]);
  disc(cx + 59 * u, cy - 24 * u, 5 * u, 5 * u, [255, 255, 255]);
  // nos + pusa
  tri([[cx - 16 * u, cy + 26 * u], [cx + 16 * u, cy + 26 * u], [cx, cy + 46 * u]], [166, 92, 74]);
  for (let t = 0; t < Math.PI; t += 0.004) {
    px(cx - 22 * u + Math.cos(Math.PI - t) * 22 * u, cy + 52 * u + Math.sin(t) * 16 * u, ink);
    px(cx + 22 * u + Math.cos(Math.PI - t) * 22 * u, cy + 52 * u + Math.sin(t) * 16 * u, ink);
  }
  // vousky
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++)
    for (let k = 0; k < 90 * u; k++)
      px(cx + s * (75 * u + k), cy + 30 * u + i * 18 * u - k * 0.12 * s * s, ink, 0.5);
  // tužka v rohu
  for (let k = 0; k < 120 * u; k++) {
    const x = size * 0.12 + k * 0.62, y = size * 0.94 - k * 0.62;
    for (let w = -7 * u; w <= 7 * u; w++) px(x + w * 0.62, y + w * 0.62, [224, 166, 56]);
  }
  tri([[size * 0.12, size * 0.94], [size * 0.12 - 26 * u, size * 0.94 + 4 * u], [size * 0.12 + 4 * u, size * 0.94 + 26 * u]], [190, 150, 110]);
  disc(size * 0.115 - 16 * u, size * 0.945 + 14 * u, 7 * u, 7 * u, ink);

  return png(size, size, buf);
}

for (const size of [192, 512]) {
  writeFileSync(join(OUT, `icon-${size}.png`), makeIcon(size));
  console.log(`✓ icons/icon-${size}.png`);
}
