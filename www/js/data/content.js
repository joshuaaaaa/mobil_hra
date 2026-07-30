/* =========================================================
   content.js – jídlo, obchod, odznaky, úkoly, kvízy, vtipy
   ========================================================= */

/* ---------------- JÍDLO ----------------
   diet: pro koho je jídlo vhodné.
   Když dáš masožravci salát, nic zlého se nestane –
   mazlíček jen vysvětlí, proč to nejí. To je záměr: učí to. */
export const FOODS = [
  { id: 'granule', name: 'Granule',    icon: '🥣', price: 0,  diet: ['maso', 'vse'],           fill: 22, joy: 2,  desc: 'Základ, co máš vždycky doma.' },
  { id: 'seno',    name: 'Seno',       icon: '🌾', price: 0,  diet: ['bylo'],                  fill: 20, joy: 1,  desc: 'Suché, ale zdravé.' },
  { id: 'voda',    name: 'Voda',       icon: '💧', price: 0,  diet: ['bylo','maso','vse','foto'], fill: 8, joy: 3, desc: 'Bez vody to nejde nikomu.' },
  { id: 'mrkev',   name: 'Mrkev',      icon: '🥕', price: 3,  diet: ['bylo', 'vse'],           fill: 18, joy: 6,  desc: 'Křupavá a plná beta-karotenu.' },
  { id: 'salat',   name: 'Salát',      icon: '🥬', price: 3,  diet: ['bylo', 'vse'],           fill: 15, joy: 4,  desc: 'Lehký oběd pro býložravce.' },
  { id: 'jahoda',  name: 'Jahoda',     icon: '🍓', price: 5,  diet: ['bylo', 'vse'],           fill: 12, joy: 12, desc: 'Sladká odměna. Má víc vitamínu C než pomeranč!' },
  { id: 'ryba',    name: 'Ryba',       icon: '🐟', price: 6,  diet: ['maso', 'vse'],           fill: 28, joy: 10, desc: 'Omega-3 pro lesklou srst.' },
  { id: 'maso',    name: 'Maso',       icon: '🍖', price: 7,  diet: ['maso', 'vse'],           fill: 32, joy: 9,  desc: 'Pořádná porce bílkovin.' },
  { id: 'cerv',    name: 'Larvy',      icon: '🐛', price: 4,  diet: ['maso', 'vse'],           fill: 18, joy: 8,  desc: 'Fuj? Pro hmyzožravce mňam!' },
  { id: 'bambus',  name: 'Bambus',     icon: '🎋', price: 4,  diet: ['bylo'],                  fill: 24, joy: 9,  desc: 'Nejrychleji rostoucí rostlina světa.' },
  { id: 'seminka', name: 'Semínka',    icon: '🌰', price: 3,  diet: ['bylo', 'vse'],           fill: 14, joy: 7,  desc: 'Malé, ale nabité energií.' },
  { id: 'polevka', name: 'Polévka',    icon: '🍲', price: 6,  diet: ['bylo', 'vse'],           fill: 26, joy: 11, desc: 'Teplá, na zahřátí duše.' },
  { id: 'slunce',  name: 'Sluneční paprsek', icon: '☀️', price: 2, diet: ['foto'],             fill: 30, joy: 12, desc: 'Fotosyntéza: světlo + voda = jídlo.' },
  { id: 'dort',    name: 'Dortík',     icon: '🍰', price: 9,  diet: ['bylo','maso','vse'],     fill: 10, joy: 20, sugar: true, desc: 'Sladké potěšení. Ale jen občas!' },
];
export const FOOD_BY_ID = Object.fromEntries(FOODS.map(f => [f.id, f]));

/* ---------------- OBCHOD ---------------- */
export const SHOP = [
  // hračky – dají se používat pořád dokola
  { id: 'micek',   cat: 'toy',  name: 'Míček',        icon: '⚽', price: 12, desc: 'Klasika. Radost +12 pokaždé.', joy: 12 },
  { id: 'plysak',  cat: 'toy',  name: 'Plyšák',       icon: '🧸', price: 18, desc: 'Kamarád na spaní. Lepší spánek.', joy: 8 },
  { id: 'puzzle',  cat: 'toy',  name: 'Hlavolam',     icon: '🧩', price: 25, desc: 'Trénuje mozek. Radost i chytrost.', joy: 10, smart: 2 },
  { id: 'skrinka', cat: 'toy',  name: 'Hrací skříňka',icon: '🎵', price: 22, desc: 'Uspávací melodie.', joy: 9 },
  { id: 'bublify', cat: 'toy',  name: 'Bublifuk',     icon: '🫧', price: 15, desc: 'Bubliny! Nekonečná zábava.', joy: 14 },
  // oblečky – zobrazí se přímo na mazlíčkovi
  { id: 'hat',     cat: 'wear', name: 'Klobouk',      icon: '🎩', price: 30, desc: 'Elegantní pokrývka hlavy.' },
  { id: 'glasses', cat: 'wear', name: 'Brýle',        icon: '👓', price: 26, desc: 'Vypadá chytře. A ono to i platí.' },
  { id: 'scarf',   cat: 'wear', name: 'Šála',         icon: '🧣', price: 20, desc: 'Aby nenastydl.' },
  { id: 'crown',   cat: 'wear', name: 'Korunka',      icon: '👑', price: 60, desc: 'Pro opravdové vládce sešitu.' },
  { id: 'bow',     cat: 'wear', name: 'Mašle',        icon: '🎀', price: 18, desc: 'Sluší úplně každému.' },
  // péče
  { id: 'mydlo',   cat: 'care', name: 'Mýdlo',        icon: '🧼', price: 8,  desc: 'Koupel bude o 50 % účinnější.', uses: 5 },
  { id: 'kartac',  cat: 'care', name: 'Kartáč',       icon: '🪮', price: 14, desc: 'Rozčesaná srst = spokojený tvor.', uses: 8 },
  { id: 'lekarna', cat: 'care', name: 'Lékárnička',   icon: '💊', price: 20, desc: 'Rychle vyléčí nachlazení.', uses: 3 },
  { id: 'vitaminy',cat: 'care', name: 'Vitamíny',     icon: '🍊', price: 16, desc: 'Míň nemocí na celý týden.', uses: 3 },
  { id: 'deka',    cat: 'care', name: 'Deka',         icon: '🛏', price: 24, desc: 'Spánek doplní víc energie.' },
];

/* ---------------- ODZNAKY ---------------- */
export const BADGES = [
  { id: 'first',    icon: '🥚', name: 'Vylíhnuto!',      desc: 'Přivedl jsi mazlíčka na svět.' },
  { id: 'day3',     icon: '🌱', name: 'Tři dny',          desc: 'Staráš se tři dny v řadě.' },
  { id: 'day7',     icon: '📅', name: 'Celý týden',       desc: 'Sedm dní péče v kuse.' },
  { id: 'day30',    icon: '🏆', name: 'Měsíc spolu',      desc: 'Třicet dní! Klobouk dolů.' },
  { id: 'feed50',   icon: '🍽', name: 'Šéfkuchař',        desc: 'Nakrmil jsi mazlíčka 50×.' },
  { id: 'cuddle50', icon: '💞', name: 'Mazlíkář',         desc: 'Padesát pomazlení.' },
  { id: 'clean20',  icon: '🛁', name: 'Čistotný',         desc: 'Dvacet koupelí.' },
  { id: 'quiz20',   icon: '🎓', name: 'Chytrolín',        desc: 'Dvacet správných odpovědí v kvízu.' },
  { id: 'math30',   icon: '➗', name: 'Počtář',           desc: 'Třicet vyřešených příkladů.' },
  { id: 'games10',  icon: '🎲', name: 'Hráč',             desc: 'Deset dohraných miniher.' },
  { id: 'rich100',  icon: '⭐', name: 'Sběratel hvězd',   desc: 'Nasbíráno 100 hvězdiček.' },
  { id: 'adult',    icon: '🎂', name: 'Dospělák',         desc: 'Mazlíček dorostl do dospělosti.' },
  { id: 'wise',     icon: '🧙', name: 'Mudrc',            desc: 'Mazlíček se stal moudrým stařešinou.' },
  { id: 'facts15',  icon: '📖', name: 'Encyklopedista',   desc: 'Objevil jsi 15 zajímavostí.' },
  { id: 'diet',     icon: '🥗', name: 'Znalec jídelníčku',desc: 'Poznal jsi, co tvůj druh jí a co ne.' },
  { id: 'perfect',  icon: '✨', name: 'Dokonalý den',     desc: 'Všechny ukazatele nad 90 %.' },
];

/* ---------------- DENNÍ ÚKOLY ---------------- */
export const DAILY_TASKS = [
  { id: 'feed2',   text: 'Nakrmit 2×',            icon: '🍎', need: 2, track: 'feed',   reward: 6 },
  { id: 'cuddle3', text: 'Pomazlit 3×',           icon: '🤗', need: 3, track: 'cuddle', reward: 6 },
  { id: 'wash1',   text: 'Vykoupat',              icon: '🛁', need: 1, track: 'wash',   reward: 5 },
  { id: 'game1',   text: 'Zahrát si minihru',     icon: '🎲', need: 1, track: 'game',   reward: 8 },
  { id: 'quiz5',   text: '5 správných odpovědí',  icon: '🎓', need: 5, track: 'quizok', reward: 10 },
  { id: 'sleep1',  text: 'Uložit ke spánku',      icon: '😴', need: 1, track: 'sleep',  reward: 5 },
  { id: 'school1', text: 'Naučit něco nového',    icon: '📚', need: 1, track: 'school', reward: 8 },
];

/* ---------------- KVÍZ ----------------
   Otázky pro dvanáctileté: příroda, vesmír, tělo, zeměpis. */
export const QUIZ = [
  { q: 'Kolik srdcí má chobotnice?', a: ['3', '1', '2', '8'], w: 'Tři! Dvě pumpují krev do žaber a jedno do těla.' },
  { q: 'Které zvíře nikdy nepije vodu přímo?', a: ['Klokan rudý', 'Velbloud', 'Slon', 'Zebra'], w: 'Klokan rudý si vystačí s vodou z rostlin.' },
  { q: 'Co je největší orgán lidského těla?', a: ['Kůže', 'Játra', 'Plíce', 'Mozek'], w: 'Kůže! U dospělého váží kolem 4 kilo.' },
  { q: 'Jak dlouho letí světlo ze Slunce k Zemi?', a: ['8 minut', '8 sekund', '8 hodin', '1 rok'], w: 'Asi 8 minut a 20 sekund.' },
  { q: 'Která planeta má nejvíc měsíců?', a: ['Saturn', 'Jupiter', 'Mars', 'Země'], w: 'Saturn – zatím jich známe přes 140.' },
  { q: 'Co dělá včela, aby ostatním ukázala cestu ke květům?', a: ['Tančí', 'Bzučí morseovku', 'Kreslí do vosku', 'Nic'], w: 'Tančí osmičkový tanec – úhel ukazuje směr ke Slunci.' },
  { q: 'Jaký je nejrychlejší živočich na světě?', a: ['Sokol stěhovavý', 'Gepard', 'Plachetník', 'Rorýs'], w: 'Sokol stěhovavý – ve střemhlavém letu přes 380 km/h.' },
  { q: 'Kolik kostí má dospělý člověk?', a: ['206', '150', '300', '412'], w: 'Dospělý 206. Miminko jich má kolem 300, některé srostou.' },
  { q: 'Co je to fotosyntéza?', a: ['Výroba cukru ze světla', 'Focení rostlin', 'Dýchání kořeny', 'Spánek rostlin'], w: 'Rostlina ze světla, vody a CO₂ vyrobí cukr a kyslík.' },
  { q: 'Které zvíře se dokáže omladit a teoreticky žít věčně?', a: ['Medúza Turritopsis', 'Želva', 'Papoušek', 'Žralok'], w: 'Turritopsis dohrnii se umí vrátit do stádia polypa.' },
  { q: 'Nejvyšší hora Česka je…', a: ['Sněžka', 'Praděd', 'Lysá hora', 'Klínovec'], w: 'Sněžka, 1603 metrů.' },
  { q: 'Kolik procent povrchu Země pokrývá oceán?', a: ['71 %', '50 %', '35 %', '90 %'], w: 'Zhruba 71 %.' },
  { q: 'Co je echolokace?', a: ['Orientace podle ozvěny', 'Druh ptačího zpěvu', 'Hledání jídla čichem', 'Noční vidění'], w: 'Netopýr vyšle zvuk a z ozvěny pozná, co je před ním.' },
  { q: 'Kolik nohou má pavouk?', a: ['8', '6', '10', '4'], w: 'Osm. Hmyz má šest – proto pavouk není hmyz.' },
  { q: 'Který savec umí opravdu létat?', a: ['Netopýr', 'Poletucha', 'Kaloň lemur', 'Žádný'], w: 'Jenom netopýři a kaloni. Ostatní jen plachtí.' },
  { q: 'Co znamená, že je zvíře „nokturnální“?', a: ['Aktivní v noci', 'Žije ve vodě', 'Spí v zimě', 'Jí rostliny'], w: 'Nokturnální = aktivní v noci.' },
  { q: 'Kde má cvrček uši?', a: ['Na předních nohách', 'Na hlavě', 'Na křídlech', 'Nemá je'], w: 'Na předních nohách, pod koleny.' },
  { q: 'Jak se jmenuje největší poušť světa?', a: ['Antarktida', 'Sahara', 'Gobi', 'Kalahari'], w: 'Antarktida! Poušť je místo s málo srážkami, ne s pískem.' },
  { q: 'Kolik dní trvá oběh Měsíce kolem Země?', a: ['27 dní', '7 dní', '365 dní', '100 dní'], w: 'Zhruba 27,3 dne.' },
  { q: 'Co je DNA?', a: ['Návod na stavbu těla', 'Druh bílkoviny', 'Část mozku', 'Krevní barvivo'], w: 'Molekula s návodem, jak postavit a provozovat tělo.' },
  { q: 'Který strom v Česku žije nejdéle?', a: ['Tis', 'Bříza', 'Smrk', 'Topol'], w: 'Tis červený – některé kusy mají přes 1000 let.' },
  { q: 'Proč je nebe modré?', a: ['Modrá se nejvíc rozptýlí', 'Odráží moře', 'Vzduch je modrý', 'Kvůli ozónu'], w: 'Krátké modré vlny se v atmosféře rozptylují nejvíc.' },
  { q: 'Co se stane s vodou při 100 °C (na hladině moře)?', a: ['Vře', 'Mrzne', 'Nic', 'Mění se v led'], w: 'Vře a mění se v páru.' },
  { q: 'Kolik komor má lidské srdce?', a: ['2 komory a 2 síně', '1', '3', '4 komory'], w: 'Dvě komory a dvě síně, dohromady čtyři dutiny.' },
];

/* ---------------- SLOVNÍ HRA ---------------- */
export const WORDS = [
  { w: 'MEDVĚD',   h: 'Velká šelma, co v zimě spí' },
  { w: 'JEŽEK',    h: 'Má bodliny a sbalí se do klubíčka' },
  { w: 'DUHA',     h: 'Barevný oblouk po dešti' },
  { w: 'PLANETA',  h: 'Země, Mars nebo Jupiter' },
  { w: 'KOMETA',   h: 'Vesmírná koule s ohonem' },
  { w: 'SOPKA',    h: 'Hora, ze které teče láva' },
  { w: 'MOTÝL',    h: 'Z housenky se stane…' },
  { w: 'DELFÍN',   h: 'Chytrý mořský savec' },
  { w: 'PYRAMIDA', h: 'Egyptská stavba pro faraony' },
  { w: 'KOSTRA',   h: 'Všechny kosti dohromady' },
  { w: 'MAGNET',   h: 'Přitahuje železo' },
  { w: 'OSTROV',   h: 'Země obklopená vodou' },
  { w: 'VELRYBA',  h: 'Největší zvíře planety' },
  { w: 'LETOKRUH', h: 'Podle nich poznáš věk stromu' },
  { w: 'BOUŘKA',   h: 'Blesky, hromy a déšť' },
  { w: 'CHOBOTNICE', h: 'Osm ramen a tři srdce' },
];

/* ---------------- VTIPY ---------------- */
export const JOKES = [
  'Proč nemají tučňáci Wi-Fi? Protože je jim líp v ledničce než v routeru.',
  'Co dělá pes u počítače? Hlídá myš.',
  'Proč se housenka nikdy nezlobí? Protože se dřív nebo později promotýlí.',
  'Co řekne nula osmičce? Pěkný pásek!',
  'Proč jsou ryby špatní studenti? Protože se pořád vyhýbají síti.',
  'Co dělá včela v posilovně? Bzučák.',
  'Proč slon nepoužívá počítač? Bojí se myši.',
  'Jak se jmenuje ježek, který přestal píchat? Bezpečný.',
  'Co je to: zelené a lítá to po lese? Šišková raketa.',
  'Proč krokodýl nikdy nezabloudí? Protože má vždycky plán… v tlamě.',
  'Co dělá kráva na Marsu? Mléčnou dráhu.',
  'Proč nemá kostlivec kamarády? Nemá to v sobě.',
];

/* ---------------- NÁHODNÉ UDÁLOSTI BĚHEM DNE ---------------- */
export const EVENTS = [
  { id: 'boty',   text: 'Našel jsem pod postelí tvoji ponožku. Byla tam asi rok.', joy: 4 },
  { id: 'motyl',  text: 'Za oknem letěl motýl! Sledoval jsem ho 20 minut.', joy: 6 },
  { id: 'sen',    text: 'Zdálo se mi, že umím létat. Probudil jsem se na zemi.', joy: 3 },
  { id: 'kyt',    text: 'Zalil jsem kytku. Trochu moc. Promiň.', joy: 2 },
  { id: 'zrcadlo',text: 'V zrcadle je nějaký tvor a kopíruje všechno, co dělám!', joy: 5 },
  { id: 'dest',   text: 'Prší. Počítám kapky na okně. Jsem u 4 812.', joy: 2 },
  { id: 'skryv',  text: 'Schoval jsem se do krabice a zapomněl jsem, proč.', joy: 5 },
  { id: 'hvezda', text: 'Viděl jsem padající hvězdu a něco jsem si přál. Tobě to nepovím.', joy: 7 },
];

/* ---------------- NÁVRHY JMEN ---------------- */
export const NAME_IDEAS = {
  kote: ['Micka', 'Fousek', 'Bublina', 'Kaštan', 'Tygřík'],
  stene: ['Bady', 'Rex', 'Bublík', 'Puňťa', 'Cukr'],
  kralik: ['Ušík', 'Chrumka', 'Mrkvík', 'Pampeliška', 'Bumík'],
  tucnak: ['Frak', 'Ledoun', 'Pinguš', 'Sardinka', 'Klouzek'],
  zelva: ['Pomalka', 'Krunýřek', 'Ferda', 'Kamínek', 'Šupito'],
  papousek: ['Kokeš', 'Duháček', 'Papulka', 'Zobík', 'Ára'],
  jezek: ['Bodlinka', 'Píchoslav', 'Klubíčko', 'Šišák', 'Hrotík'],
  panda: ['Bambulka', 'Křupka', 'Panďulák', 'Míša', 'Kulíšek'],
  liska: ['Ryška', 'Chytroušek', 'Ohnivka', 'Lišaj', 'Zrzek'],
  axolotl: ['Blubina', 'Růženka', 'Žabřík', 'Kapička', 'Smajlík'],
  zelmir: ['Mudrlant', 'Ušoslav', 'Zelík', 'Starouš', 'Klidoň'],
  vetvik: ['Kořínek', 'Dubík', 'Lístek', 'Pařízek', 'Šiška'],
  kosmik: ['Logik', 'Hvězdoň', 'Špičák', 'Nova', 'Orbit'],
  plaminek: ['Jiskřík', 'Uhlík', 'Dráček', 'Šupinka', 'Žhavoun'],
  duhoslav: ['Třpytka', 'Rohlík', 'Duhoň', 'Hvězdička', 'Blyskoň'],
  blupik: ['Blup', 'Rosolín', 'Kapka', 'Mlaskoun', 'Bublinka'],
};

/* ---------------- CO ŘÍKÁ, KDYŽ NĚCO POTŘEBUJE ---------------- */
export const NEED_LINES = {
  hunger: ['V břiše mi kručí jako v jeskyni.', 'Kdy byla naposledy svačina? Fakt nevím.', 'Myslím na jídlo. Pořád.'],
  energy: ['Oči mi padají…', 'Ještě chvilku… nebo hned. Hned.', 'Zívnutí. Velké zívnutí.'],
  joy:    ['Nudím se. Vážně hodně.', 'Pojď si hrát! Prosím prosím.', 'Koukám do zdi. Zeď je nuda.'],
  clean:  ['Něco tu smrdí. Asi já.', 'Mám za ušima celý ekosystém.', 'Koupel? Koupel!'],
  love:   ['Chybíš mi.', 'Pohladíš mě? Jenom kousek.', 'Přišel jsem si pro objetí.'],
};
