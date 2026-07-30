/* =========================================================
   species.js – 16 druhů mazlíčků
   10 opravdových zvířat + 6 vymyšlených fantasy tvorů.
   Fantasy tvorové jsou původní postavičky – jen s malým
   pomrknutím na známé filmové hrdiny.
   ========================================================= */

export const DIETS = {
  bylo: { name: 'býložravec', icon: '🌿', desc: 'jí jenom rostliny' },
  maso: { name: 'masožravec', icon: '🍖', desc: 'jí hlavně maso' },
  vse:  { name: 'všežravec',  icon: '🍽', desc: 'jí skoro všechno' },
  foto: { name: 'světložravec', icon: '☀️', desc: 'sílu bere ze světla' },
};

export const SPECIES = [

  /* ================= OPRAVDOVÁ ZVÍŘATA ================= */

  {
    id: 'kote', name: 'Koťátko', kind: 'real', birth: 'baby', birthWord: 'koťátko', rod: 'n',
    latin: 'Felis catus', diet: 'maso', active: 'noc',
    desc: 'Malá kočka, co přede jako motorka a spí klidně 16 hodin denně. Když se ti otře o nohu, značkuje si tě jako „svého člověka“.',
    facts: [
      'Kočka má na každém uchu 32 svalů a umí jimi otáčet skoro dokola.',
      'Předení má frekvenci 25–150 Hz – takové chvění pomáhá hojit kosti.',
      'Kočky vidí ve tmě šestkrát líp než my díky vrstvě tapetum lucidum.',
    ],
    likes: ['ryba', 'maso', 'mleko'], dislikes: ['salat', 'citron'],
    sound: 'Mňaaau!',
    lines: ['Mňau. To znamená „všechno“.', 'Krabice! Musím do ní!', 'Škrábeš mě za uchem špatně… ne, dobře. Pokračuj.'],
    art: {
      colors: { body: '#d9b98a', belly: '#f3e6cf', accent: '#b08b5c', detail: '#5a4632' },
      body: { rx: 52, ry: 46, seed: 11 }, head: { rx: 42, ry: 38, y: -56, seed: 21 },
      ears: { type: 'triangle', size: 22, spread: 26, tilt: 0.25 },
      eyes: { type: 'oval', size: 8, spread: 17, y: -4 },
      nose: { type: 'cat', size: 5 }, mouth: { type: 'w' },
      tail: { type: 'thin', len: 62 }, limbs: { type: 'paws' },
      extras: ['whiskers', 'stripes'],
    },
  },

  {
    id: 'stene', name: 'Štěňátko', kind: 'real', birth: 'baby', birthWord: 'štěňátko', rod: 'n',
    latin: 'Canis familiaris', diet: 'vse', active: 'den',
    desc: 'Chlupatá kupa nadšení. Miluje tebe, míček, jídlo a kaluže – přesně v tomhle pořadí.',
    facts: [
      'Pes má asi 220 milionů čichových buněk, člověk jen 5 milionů.',
      'Otisk psího čenichu je jedinečný jako lidský otisk prstu.',
      'Štěňata se rodí hluchá a slyšet začínají až kolem třetího týdne.',
    ],
    likes: ['maso', 'granule', 'kost'], dislikes: ['citron', 'cokolada'],
    sound: 'Haf haf!',
    lines: ['Hodil jsi to? HODIL JSI TO?!', 'Byl jsem pryč 4 minuty a stýskalo se mi.', 'Já vím sedni! Já to vážně vím!'],
    art: {
      colors: { body: '#c9a06a', belly: '#f2e4cc', accent: '#8d6540', detail: '#4a3a28' },
      body: { rx: 55, ry: 48, seed: 12 }, head: { rx: 44, ry: 40, y: -56, seed: 22 },
      ears: { type: 'droopy', size: 26, spread: 34, tilt: 0.5 },
      eyes: { type: 'round', size: 9, spread: 18, y: -3 },
      nose: { type: 'dog', size: 8 }, mouth: { type: 'smile' },
      tail: { type: 'wag', len: 42 }, limbs: { type: 'paws' },
      extras: ['tongue', 'spots'],
    },
  },

  {
    id: 'kralik', name: 'Králíček', kind: 'real', birth: 'baby', birthWord: 'králíče', rod: 'm',
    latin: 'Oryctolagus cuniculus', diet: 'bylo', active: 'soumrak',
    desc: 'Uši jak antény, nos v jednom kuse mrká. Když má radost, vyskočí a otočí se ve vzduchu – říká se tomu binky.',
    facts: [
      'Králičí zuby rostou celý život, asi 10 centimetrů za rok.',
      'Vidí skoro dokola – 360°, ale hned před nosem má slepé místo.',
      'Králík dokáže skočit do výšky přes jeden metr.',
    ],
    likes: ['mrkev', 'salat', 'seno'], dislikes: ['maso', 'ryba'],
    sound: 'Ťap ťap!',
    lines: ['Zase mi mrká nos. Nemůžu si pomoct.', 'Mrkev? MRKEV?', 'Udělám binky! Jenom se dívej.'],
    art: {
      colors: { body: '#e8e0d2', belly: '#fdf8ee', accent: '#c3b8a4', detail: '#5b5347' },
      body: { rx: 46, ry: 48, seed: 13 }, head: { rx: 38, ry: 36, y: -58, seed: 23 },
      ears: { type: 'long', size: 46, spread: 16, tilt: 0.12 },
      eyes: { type: 'round', size: 9, spread: 16, y: -3 },
      nose: { type: 'round', size: 5 }, mouth: { type: 'w' },
      tail: { type: 'puff', len: 16 }, limbs: { type: 'paws' },
      extras: ['whiskers', 'buckteeth'],
    },
  },

  {
    id: 'tucnak', name: 'Tučňák', kind: 'real', birth: 'egg', birthWord: 'vajíčko', rod: 'm',
    latin: 'Pygoscelis', diet: 'maso', active: 'den',
    desc: 'Pán ledu ve fraku. Chodit mu moc nejde, ale ve vodě lítá jako raketa.',
    facts: [
      'Tučňák císařský se potopí až 500 metrů hluboko a vydrží 20 minut bez nadechnutí.',
      'Tučňáci nemají zuby – v puse mají háčky ze zrohovatělé kůže, aby jim ryba neuklouzla.',
      'Tatínek tučňák hřeje vajíčko na nohou dva měsíce a celou dobu nejí.',
    ],
    likes: ['ryba', 'kril'], dislikes: ['cokolada', 'salat'],
    sound: 'Aaark!',
    lines: ['Klouzat po břiše je rychlejší než chodit. Fakt.', 'Je tu teplo. Tedy pro tebe.', 'Ryba je odpověď na většinu otázek.'],
    art: {
      colors: { body: '#4a4a52', belly: '#fbf6ea', accent: '#e8a33d', detail: '#2a2a30' },
      body: { rx: 44, ry: 56, seed: 14 }, head: { rx: 36, ry: 34, y: -60, seed: 24 },
      ears: { type: 'none', size: 0, spread: 0, tilt: 0 },
      eyes: { type: 'round', size: 7, spread: 14, y: -4 },
      nose: { type: 'beak', size: 12 }, mouth: { type: 'beak' },
      tail: { type: 'stub', len: 12 }, limbs: { type: 'flippers' },
      extras: ['bib'],
    },
  },

  {
    id: 'zelva', name: 'Želvička', kind: 'real', birth: 'egg', birthWord: 'vajíčko', rod: 'f',
    latin: 'Testudo', diet: 'bylo', active: 'den',
    desc: 'Nikam nespěchá a má vždycky s sebou vlastní domeček. Klid v kostce – doslova.',
    facts: [
      'Krunýř je srostlý s páteří a žebry – želva z něj nemůže vylézt.',
      'Některé želvy se dožívají přes 150 let.',
      'Podle teploty písku v hnízdě se rozhodne, jestli se z vajíček vylíhnou samci, nebo samice.',
    ],
    likes: ['salat', 'jahoda', 'seno'], dislikes: ['maso', 'cokolada'],
    sound: 'Ššš…',
    lines: ['Jdu tam. Jenom pomalu.', 'Sto let? To je teprve rozjezd.', 'Můj domeček je nejlepší domeček.'],
    art: {
      colors: { body: '#8fae72', belly: '#e6e0c4', accent: '#a9803f', detail: '#4c5b3a' },
      body: { rx: 58, ry: 40, seed: 15 }, head: { rx: 28, ry: 26, y: -40, seed: 25 },
      ears: { type: 'none', size: 0, spread: 0, tilt: 0 },
      eyes: { type: 'dot', size: 6, spread: 12, y: -3 },
      nose: { type: 'round', size: 3 }, mouth: { type: 'line' },
      tail: { type: 'stub', len: 14 }, limbs: { type: 'legs' },
      extras: ['shell'],
    },
  },

  {
    id: 'papousek', name: 'Papoušek', kind: 'real', birth: 'egg', birthWord: 'vajíčko', rod: 'm',
    latin: 'Psittacidae', diet: 'bylo', active: 'den',
    desc: 'Duhový klaun, který opakuje všechno, co řekneš. I to, co jsi říct nechtěl.',
    facts: [
      'Papoušek žako se naučí přes 100 slov a chápe, co znamenají.',
      'Papoušci nemají hlasivky – zvuk tvoří svaly kolem trubice zvané syrinx.',
      'Ara se dožívá 60 i více let, klidně tedy přežije svého majitele.',
    ],
    likes: ['seminka', 'jahoda', 'orech'], dislikes: ['maso', 'cokolada'],
    sound: 'Kráá! Ahoj! Kráá!',
    lines: ['Ahoj! Ahoj! Ahoj! (promiň, nemůžu si pomoct)', 'Řekni něco. Já to zopakuju. Navždycky.', 'Kráá znamená „mám tě rád“. Většinou.'],
    art: {
      colors: { body: '#4f9ad6', belly: '#f5d76e', accent: '#e0533d', detail: '#2f3c4a', beak: '#e8a33d' },
      body: { rx: 38, ry: 46, seed: 16 }, head: { rx: 32, ry: 30, y: -54, seed: 26 },
      ears: { type: 'none', size: 0, spread: 0, tilt: 0 },
      eyes: { type: 'round', size: 7, spread: 13, y: -5 },
      nose: { type: 'beak', size: 18 }, mouth: { type: 'beak' },
      tail: { type: 'feather', len: 56 }, limbs: { type: 'birdfeet' },
      extras: ['crest', 'wings'],
    },
  },

  {
    id: 'jezek', name: 'Ježeček', kind: 'real', birth: 'baby', birthWord: 'ježčátko', rod: 'm',
    latin: 'Erinaceus', diet: 'vse', active: 'noc',
    desc: 'Chodící kartáček s čumáčkem. Když se lekne, sbalí se do dokonalé koule.',
    facts: [
      'Ježek má na hřbetě 5 000 až 7 000 bodlin – jsou to přeměněné chlupy.',
      'Přes zimu spí tak tvrdě, že mu srdce bije jen 20× za minutu místo 190×.',
      'Ježci jsou částečně odolní vůči hadímu jedu.',
    ],
    likes: ['cerv', 'brouk', 'granule'], dislikes: ['mleko', 'cokolada'],
    sound: 'Fff-fff!',
    lines: ['Nebodám. Jenom… jsem hrotitý.', 'Slyšel jsem brouka. Někde. Určitě.', 'Koule je nejlepší tvar. Konec diskuze.'],
    art: {
      colors: { body: '#a08a6e', belly: '#f0e3cd', accent: '#5d4f3d', detail: '#3d342a' },
      body: { rx: 52, ry: 42, seed: 17 }, head: { rx: 30, ry: 26, y: -34, seed: 27 },
      ears: { type: 'round', size: 10, spread: 22, tilt: 0 },
      eyes: { type: 'dot', size: 6, spread: 12, y: -2 },
      nose: { type: 'round', size: 5 }, mouth: { type: 'w' },
      tail: { type: 'none', len: 0 }, limbs: { type: 'paws' },
      extras: ['spikes', 'whiskers'],
    },
  },

  {
    id: 'panda', name: 'Panda', kind: 'real', birth: 'baby', birthWord: 'mimino', rod: 'f',
    latin: 'Ailuropoda melanoleuca', diet: 'bylo', active: 'den',
    desc: 'Černobílý medvěd, který 14 hodin denně jenom křupe bambus. Životní styl, který má něco do sebe.',
    facts: [
      'Panda sní až 38 kilo bambusu denně – proto skoro pořád jí.',
      'Má šestý „prst“ – zvětšenou zápěstní kůstku, kterou drží stébla.',
      'Novorozená panda váží jen 100 gramů, asi jako tyčinka másla.',
    ],
    likes: ['bambus', 'jahoda', 'salat'], dislikes: ['maso', 'ryba'],
    sound: 'Bééé-mek!',
    lines: ['Bambus. Zase bambus. A pak bambus.', 'Skutálel jsem se ze schodů. Schválně!', 'Jsem medvěd, který se rozhodl být pohodář.'],
    art: {
      colors: { body: '#fbf7ee', belly: '#ffffff', accent: '#2f2f33', detail: '#2a2a2e' },
      body: { rx: 56, ry: 50, seed: 18 }, head: { rx: 45, ry: 41, y: -58, seed: 28 },
      ears: { type: 'round', size: 15, spread: 34, tilt: 0 },
      eyes: { type: 'round', size: 8, spread: 19, y: -2 },
      nose: { type: 'dog', size: 8 }, mouth: { type: 'w' },
      tail: { type: 'puff', len: 12 }, limbs: { type: 'paws' },
      extras: ['pandapatch'],
    },
  },

  {
    id: 'liska', name: 'Liška', kind: 'real', birth: 'baby', birthWord: 'lištička', rod: 'f',
    latin: 'Vulpes vulpes', diet: 'vse', active: 'soumrak',
    desc: 'Rezavá chytračka s ohonem jako péřová bunda. Vždycky vypadá, že něco chystá. Většinou chystá.',
    facts: [
      'Liška slyší myš pod třiceti centimetry sněhu a skáče na ni podle zvuku.',
      'Při lovu se natáčí podle magnetického pole Země – jako živá kompasová střelka.',
      'Ohonu se říká „oháňka“ a liška se jím v zimě přikrývá jako dekou.',
    ],
    likes: ['maso', 'jahoda', 'cerv'], dislikes: ['cokolada', 'citron'],
    sound: 'Ke-kek!',
    lines: ['Nic jsem neschovala. Nic. Ani ten sýr.', 'Chytrost je moje superschopnost.', 'Ohon není chlupatý. Je efektní.'],
    art: {
      colors: { body: '#d98243', belly: '#fbf1e0', accent: '#a3542a', detail: '#3c2b1e' },
      body: { rx: 50, ry: 44, seed: 19 }, head: { rx: 42, ry: 36, y: -54, seed: 29 },
      ears: { type: 'triangle', size: 28, spread: 28, tilt: 0.2 },
      eyes: { type: 'oval', size: 8, spread: 17, y: -3 },
      nose: { type: 'cat', size: 6 }, mouth: { type: 'smirk' },
      tail: { type: 'fluffy', len: 66 }, limbs: { type: 'paws' },
      extras: ['whiskers', 'snout'],
    },
  },

  {
    id: 'axolotl', name: 'Axolotl', kind: 'real', birth: 'egg', birthWord: 'jikra', rod: 'm',
    latin: 'Ambystoma mexicanum', diet: 'maso', active: 'noc',
    desc: 'Růžový vodní mimozemšťan s věčným úsměvem a načechranými žábrami místo účesu.',
    facts: [
      'Axolotl dokáže dorůst uříznutou nohu, ocas i kousek mozku nebo srdce.',
      'Celý život zůstává larvou – nikdy nedospěje do suchozemské podoby.',
      'Ve volné přírodě žije jen v jezerech u Mexico City a je kriticky ohrožený.',
    ],
    likes: ['cerv', 'kril', 'ryba'], dislikes: ['salat', 'seno'],
    sound: 'Blub.',
    lines: ['Usmívám se pořád. Ani nemůžu jinak.', 'Ztratil jsem nožičku. Dorostla. Žádný problém.', 'Voda je nejlepší místo na světě.'],
    art: {
      colors: { body: '#f4c2cf', belly: '#fde9ee', accent: '#e2748f', detail: '#7a4a55' },
      body: { rx: 50, ry: 38, seed: 20 }, head: { rx: 38, ry: 32, y: -40, seed: 30 },
      ears: { type: 'none', size: 0, spread: 0, tilt: 0 },
      eyes: { type: 'dot', size: 6, spread: 18, y: -3 },
      nose: { type: 'none', size: 0 }, mouth: { type: 'smile' },
      tail: { type: 'fin', len: 54 }, limbs: { type: 'legs' },
      extras: ['gills'],
    },
  },

  /* ================= FANTASY TVOROVÉ ================= */

  {
    id: 'zelmir', name: 'Zelmír Ušoun', kind: 'fantasy', birth: 'egg', birthWord: 'kokon', rod: 'm',
    latin: 'Sapiens auriculus', diet: 'bylo', active: 'den',
    desc: 'Prastarý zelený mudrc velikosti aktovky. Mluví pozpátku, mrká pomalu a tvrdí, že mu je 812 let. Uši mu prý slyší i myšlenky.',
    facts: [
      'Věty staví obráceně – „hlad velký mám“ místo „mám velký hlad“.',
      'Tvrdí, že trpělivost je nejsilnější kouzlo ve vesmíru. Zatím to sedí.',
      'Když se soustředí, dokáže tvým hrnkem pohnout. O půl centimetru.',
    ],
    likes: ['salat', 'polevka', 'seminka'], dislikes: ['maso', 'cokolada'],
    sound: 'Hmmmm…',
    lines: ['Trpělivost mít musíš, mladý příteli.', 'Hlad velký mám. Polévku vidím.', 'Chyba to není. Ponaučení to je.'],
    art: {
      colors: { body: '#9dbb7c', belly: '#d9e3bf', accent: '#6f8b52', detail: '#3f4d33' },
      body: { rx: 40, ry: 44, seed: 31 }, head: { rx: 38, ry: 36, y: -52, seed: 41 },
      ears: { type: 'wide', size: 40, spread: 34, tilt: -0.1 },
      eyes: { type: 'sleepy', size: 9, spread: 17, y: -2 },
      nose: { type: 'round', size: 4 }, mouth: { type: 'line' },
      tail: { type: 'none', len: 0 }, limbs: { type: 'legs' },
      extras: ['robe', 'wrinkles', 'staff'],
    },
  },

  {
    id: 'vetvik', name: 'Větvík', kind: 'fantasy', birth: 'egg', birthWord: 'semínko', rod: 'm',
    latin: 'Arbor ambulans', diet: 'foto', active: 'den',
    desc: 'Chodící stromek s ohromným srdcem a slovní zásobou o třech slovech: „Já jsem Větvík.“ Podle tónu poznáš, jestli to znamená ahoj, hlad, nebo mám tě rád.',
    facts: [
      'Místo jídla mu stačí světlo a voda – jako každé rostlině.',
      'Když je šťastný, vykvetou mu na hlavě drobné kytičky.',
      'Umí zapustit kořeny, kamkoli se posadí. I do koberce. Promiň.',
    ],
    likes: ['voda', 'slunce', 'kompost'], dislikes: ['maso', 'ohen'],
    sound: 'Já jsem Větvík.',
    lines: ['Já jsem Větvík.', 'Já jsem Větvík! (to znamená hurá)', 'Já… jsem Větvík. (to znamená hlad)'],
    art: {
      colors: { body: '#a9855c', belly: '#c8a575', accent: '#6f9a4e', detail: '#4a3826' },
      body: { rx: 34, ry: 54, seed: 32 }, head: { rx: 32, ry: 34, y: -60, seed: 42 },
      ears: { type: 'none', size: 0, spread: 0, tilt: 0 },
      eyes: { type: 'big', size: 11, spread: 16, y: -2 },
      nose: { type: 'none', size: 0 }, mouth: { type: 'smile' },
      tail: { type: 'none', len: 0 }, limbs: { type: 'roots' },
      extras: ['branches', 'bark', 'flowers'],
    },
  },

  {
    id: 'kosmik', name: 'Kosmík Špičouš', kind: 'fantasy', birth: 'egg', birthWord: 'vesmírná kapsle', rod: 'm',
    latin: 'Homo logicus', diet: 'bylo', active: 'den',
    desc: 'Návštěvník ze vzdálené planety. Špičaté uši, dokonalá logika, nulový smysl pro humor – a přesto se ti dostane pod kůži. Místo pozdravu zvedá ruku a říká: „Žij dlouho a hraj si.“',
    facts: [
      'Emoce nepoužívá. Tvrdí to. Když ho pohladíš, zvedne se mu obočí.',
      'Všechno komentuje slovem „fascinující“, i vlastní snídani.',
      'Umí spočítat, kolik dní zbývá do tvých narozenin. Rychleji než kalkulačka.',
    ],
    likes: ['polevka', 'salat', 'caj'], dislikes: ['maso', 'cukr'],
    sound: 'Fascinující.',
    lines: ['Žij dlouho a hraj si.', 'Tvoje logika je chybná, ale roztomilá.', 'Fascinující. Naprosto fascinující.'],
    art: {
      colors: { body: '#dcc9a8', belly: '#f2e6d0', accent: '#3f6ea8', detail: '#3a3126' },
      body: { rx: 38, ry: 50, seed: 33 }, head: { rx: 36, ry: 38, y: -58, seed: 43 },
      ears: { type: 'pointy', size: 26, spread: 30, tilt: -0.3 },
      eyes: { type: 'oval', size: 8, spread: 17, y: -3 },
      nose: { type: 'round', size: 4 }, mouth: { type: 'line' },
      tail: { type: 'none', len: 0 }, limbs: { type: 'legs' },
      extras: ['uniform', 'brows', 'salute'],
    },
  },

  {
    id: 'plaminek', name: 'Plamínek', kind: 'fantasy', birth: 'egg', birthWord: 'dračí vejce', rod: 'm',
    latin: 'Draco minimus', diet: 'maso', active: 'den',
    desc: 'Kapesní dráček. Umí kýchnout jiskru, ale zatím jen takovou, co zapálí svíčku. Pracuje na tom.',
    facts: [
      'Dračí šupiny prý mění barvu podle nálady – červená znamená „mám hlad“.',
      'Křídla má zatím malá, takže lítá spíš jako spadaný list.',
      'Když usne, kouří se mu z nosu obláčky ve tvaru srdíček.',
    ],
    likes: ['maso', 'chilli', 'kost'], dislikes: ['voda', 'led'],
    sound: 'Fŕŕŕ-pff!',
    lines: ['Kýchl jsem a hořel gauč. Promiň.', 'Až vyrostu, budu OBROVSKÝ.', 'Poklad si schovávám pod polštářem.'],
    art: {
      colors: { body: '#d1584c', belly: '#f2c98f', accent: '#8f3a32', detail: '#40201c' },
      body: { rx: 44, ry: 42, seed: 34 }, head: { rx: 38, ry: 34, y: -52, seed: 44 },
      ears: { type: 'pointy', size: 18, spread: 26, tilt: -0.2 },
      eyes: { type: 'oval', size: 8, spread: 17, y: -3 },
      nose: { type: 'round', size: 5 }, mouth: { type: 'smirk' },
      tail: { type: 'spike', len: 58 }, limbs: { type: 'legs' },
      extras: ['wings', 'horn', 'spikes', 'fire'],
    },
  },

  {
    id: 'duhoslav', name: 'Duhoslav', kind: 'fantasy', birth: 'baby', birthWord: 'hříbátko', rod: 'm',
    latin: 'Equus arcus', diet: 'bylo', active: 'den',
    desc: 'Jednorožec, kterému se hříva mění podle nálady jako semafor. Když se směje, prší třpytky. Uklízíš je pak celý týden.',
    facts: [
      'Barva hřívy prozradí náladu: modrá klid, růžová radost, šedá smutek.',
      'Roh nesvítí sám – rozzáří se, jen když se někdo v okolí zasměje.',
      'Místo kopyt zanechává stopy ve tvaru hvězdiček.',
    ],
    likes: ['jahoda', 'duhovka', 'seno'], dislikes: ['maso', 'bahno'],
    sound: 'Ihahá-ííí!',
    lines: ['Zasmál ses! Roh mi svítí!', 'Třpytky jsou všude. To je normální.', 'Dneska mám hřívu tyrkysovou. Sluší mi?'],
    art: {
      colors: { body: '#f3f0fa', belly: '#ffffff', accent: '#b98fd6', detail: '#5a4a6b' },
      body: { rx: 52, ry: 44, seed: 35 }, head: { rx: 38, ry: 34, y: -58, seed: 45 },
      ears: { type: 'triangle', size: 18, spread: 22, tilt: 0.15 },
      eyes: { type: 'big', size: 10, spread: 17, y: -3 },
      nose: { type: 'round', size: 5 }, mouth: { type: 'smile' },
      tail: { type: 'rainbow', len: 60 }, limbs: { type: 'hooves' },
      extras: ['horn', 'mane', 'sparkles'],
    },
  },

  {
    id: 'blupik', name: 'Blupík', kind: 'fantasy', birth: 'egg', birthWord: 'hvězdná bublina', rod: 'm',
    latin: 'Gelatina stellaris', diet: 'vse', active: 'noc',
    desc: 'Rosolovitá kapka z vesmíru. Průhledná, mírně lepkavá a nadšeně ochotná sníst cokoliv – včetně tvé ponožky. Uvnitř se mu blýskají malé hvězdy.',
    facts: [
      'Když ho pohladíš, na chvíli změní barvu podle toho, co naposledy snědl.',
      'Umí se protáhnout skrz škvíru širokou jako propiska.',
      'V noci uvnitř něj svítí drobné hvězdičky – používá je jako noční lampičku.',
    ],
    likes: ['zele', 'seminka', 'ponozka'], dislikes: ['nic'],
    sound: 'Blup! Blupity blup!',
    lines: ['Blup! (to znamená ahoj)', 'Snědl jsem něco modrého. Teď jsem modrý.', 'Blupity blup. Přemýšlím o vesmíru.'],
    art: {
      colors: { body: '#8fd0d8', belly: '#d9f2f4', accent: '#4d9aa8', detail: '#2e5a63' },
      body: { rx: 52, ry: 44, seed: 36 }, head: { rx: 0, ry: 0, y: 0, seed: 46 },
      ears: { type: 'antenna', size: 22, spread: 16, tilt: 0.3 },
      eyes: { type: 'big', size: 11, spread: 19, y: -12 },
      nose: { type: 'none', size: 0 }, mouth: { type: 'smile' },
      tail: { type: 'none', len: 0 }, limbs: { type: 'none' },
      extras: ['blobby', 'stars', 'jiggle'],
    },
  },
];

export const SPECIES_BY_ID = Object.fromEntries(SPECIES.map(s => [s.id, s]));

/** Vývojová stádia mazlíčka. */
export const STAGES = [
  { id: 'egg',    name: 'vajíčko',   days: 0,  scale: 0.55 },
  { id: 'baby',   name: 'mimino',    days: 0,  scale: 0.62 },
  { id: 'child',  name: 'dítě',      days: 3,  scale: 0.78 },
  { id: 'teen',   name: 'puberťák',  days: 8,  scale: 0.92 },
  { id: 'adult',  name: 'dospělý',   days: 16, scale: 1.0  },
  { id: 'wise',   name: 'mudrc',     days: 30, scale: 1.06 },
];

export function stageFor(days) {
  let out = STAGES[1];
  for (const st of STAGES) {
    if (st.id === 'egg') continue;
    if (days >= st.days) out = st;
  }
  return out;
}
