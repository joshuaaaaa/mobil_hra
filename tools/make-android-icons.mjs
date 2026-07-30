/* Vygeneruje ikony aplikace pro Android (mipmap) z téhož obrázku
   jako ikonu pro web. Spuštění:  node tools/make-android-icons.mjs   */
import { writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { makeIcon, makeStatIcon } from './make-icons.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const RES = join(ROOT, 'android', 'app', 'src', 'main', 'res');

if (!existsSync(RES)) {
  console.error('Složka android/ zatím neexistuje – spusť nejdřív:  npx cap add android');
  process.exit(1);
}

// klasická ikona / kulatá ikona / popředí adaptivní ikony
const SIZES = {
  'mipmap-mdpi':    { icon: 48,  fg: 108 },
  'mipmap-hdpi':    { icon: 72,  fg: 162 },
  'mipmap-xhdpi':   { icon: 96,  fg: 216 },
  'mipmap-xxhdpi':  { icon: 144, fg: 324 },
  'mipmap-xxxhdpi': { icon: 192, fg: 432 },
};

for (const [dir, s] of Object.entries(SIZES)) {
  const out = join(RES, dir);
  mkdirSync(out, { recursive: true });
  const png = makeIcon(s.icon);
  writeFileSync(join(out, 'ic_launcher.png'), png);
  writeFileSync(join(out, 'ic_launcher_round.png'), png);
  // popředí adaptivní ikony má kolem sebe rezervu, aby ho systém mohl oříznout
  writeFileSync(join(out, 'ic_launcher_foreground.png'), makeIcon(s.fg, { inset: 0.68, transparent: true }));
  console.log(`✓ ${dir}`);
}

// malá bílá ikonka do stavového řádku pro připomínky
const STAT = { 'drawable-mdpi': 24, 'drawable-hdpi': 36, 'drawable-xhdpi': 48, 'drawable-xxhdpi': 72, 'drawable-xxxhdpi': 96 };
for (const [dir, s] of Object.entries(STAT)) {
  const out = join(RES, dir);
  mkdirSync(out, { recursive: true });
  writeFileSync(join(out, 'ic_stat_icon.png'), makeStatIcon(s));
}
console.log('✓ drawable-*/ic_stat_icon.png');

// barva pozadí adaptivní ikony = barva papíru
const colors = join(RES, 'values', 'ic_launcher_background.xml');
writeFileSync(colors,
  `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#F6F0E2</color>\n</resources>\n`);
console.log('✓ values/ic_launcher_background.xml');
