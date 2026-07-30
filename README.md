# 🐾 Tužkozvěř – můj kreslený mazlíček

Hra pro **Android telefon i tablet** pro děti kolem 12 let. Něco jako Tamagoči, ale
nakreslené tužkou do sešitu – a hlavně **laskavé**: mazlíček nikdy neumře a za to,
že se mu chvíli nevěnuješ, se hra nemstí.

Celá hra je **česky**, běží **offline**, **bez reklam**, **bez nákupů** a nic neposílá na internet.

---

## Co hra umí

### Mazlíček
- **16 druhů** – 10 opravdových zvířat (koťátko, štěňátko, králíček, tučňák, želvička,
  papoušek, ježeček, panda, liška, axolotl) a **6 vymyšlených fantasy tvorů**:
  - **Zelmír Ušoun** – prastarý zelený mudrc s velkýma ušima, co mluví pozpátku
  - **Větvík** – chodící stromek, který umí říct jen „Já jsem Větvík"
  - **Kosmík Špičouš** – logický návštěvník z vesmíru se špičatýma ušima
  - **Plamínek** – kapesní dráček, který kýchá jiskry
  - **Duhoslav** – jednorožec s hřívou, co mění barvu podle nálady
  - **Blupík** – rosolovitá kapka z vesmíru, uvnitř které svítí hvězdy
- Někteří se **líhnou z vajíčka** (vajíčko se musí naklepat prstem), jiní přijdou
  jako **mimino**, semínko, kokon nebo vesmírná kapsle.
- Dítě si na začátku **vybere druh a vymyslí jméno** (nebo si vybere z nápovědy).
- Mazlíček **roste**: mimino → dítě → puberťák → dospělý → mudrc.

### Kresba a pohyb
Zvíře se **kreslí přímo v telefonu** – žádné obrázky, jen čáry.
Čáry se každou chvilku nepatrně přesunou, takže obrázek „žije" jako ručně kreslený animák.
Mazlíček **dýchá, mrká, kroutí ušima, vrtí ocasem, poskakuje**, při jídle žvýká,
při mazlení zavře oči a lítají srdíčka, ve spánku mu nad hlavou plavou písmenka Z.

### Péče
🍎 Krmení · 🤗 Mazlení · 🎮 Zábava · 🛁 Mytí · 😴 Spánek · 📚 Škola

Sledují se ukazatele **sytost, energie, radost, čistota, láska** a **chytrost**.

### Bonusové hry (6)
| Hra | Co trénuje |
|---|---|
| 🎓 Kvíz o přírodě | zvířata, vesmír, lidské tělo, zeměpis |
| ➗ Bleskopočty | násobilka, dělení, procenta – na čas |
| 🃏 Pexeso | pozornost a paměť |
| 🎵 Zopakuj tón | sluchová paměť |
| 🧺 Chytej dobroty | postřeh |
| 🔤 Přesmyčka | slovní zásoba |

### Co se dítě naučí
- **Jídelníček podle druhu** – když dá masožravci salát, nic zlého se nestane;
  mazlíček jen zdvořile odmítne a vysvětlí, že je masožravec. Poučení místo trestu.
- **Encyklopedie** – 48 zajímavostí o zvířatech se postupně odemyká hraním.
- **Denní rytmus** – noční a denní zvířata, spánek, hygiena, pravidelnost.

### A ještě
- ⭐ Hvězdičky, úrovně, **16 odznaků**, **denní úkoly**, série dní v řadě
- 🛒 Obchod: jídlo, hračky, **oblečky, které se objeví přímo na mazlíčkovi** (klobouk, brýle, šála, korunka, mašle)
- 📖 Deník, encyklopedie, odznaky, album všech druhů
- 😂 Vtipy a náhodné historky během dne

---

## Jak je hra nastavená pro rodiče

| Požadavek | Jak je vyřešený |
|---|---|
| **Mazlíček nesmí umřít** | Nemůže. Ukazatele nikdy neklesnou pod 10 %, smrt ve hře neexistuje. Nemoc je jen dočasná a vyléčí se péčí nebo časem. |
| **Zákaz mobilu / Family Link / tábor** | **Pauza hry** v nastavení úplně zastaví čas. Po návratu je všechno přesně tak, jak dítě hru opustilo. |
| **Noční klid** | Nastavitelný čas „od–do" (výchozí 20:30–7:00). V něm mazlíček spí, nic se nezhoršuje a nechodí žádné upozornění. |
| **Dlouhá nepřítomnost** | I po týdnu se započítá **nejvýš 12 hodin**, a i to jen zvolna. Návrat do hry není trest. |
| **Upozornění během dne** | Nejvýš 2–8 za den (nastavitelné), náhodně rozložená, nikdy v noci a nikdy při pauze. Plus jedna pevná denní připomínka. |
| **Soukromí** | Žádný účet, žádné připojení, žádné reklamy, žádné nákupy. Postup je uložený jen v telefonu. |
| **Přístupnost** | Velké písmo, velká tlačítka, režim „míň pohybu" pro klidnější kresbu, vypnutelný zvuk. |

---

## Jak si hru pustit

### A) Hned teď v prohlížeči (nejrychlejší)

```bash
npm start
```
a otevři `http://localhost:8080`. Na telefonu ve stejné Wi-Fi otevři
`http://ADRESA-POČÍTAČE:8080`.

V Chrome na Androidu pak **Nabídka → Přidat na plochu**. Hra se nainstaluje jako
aplikace, má vlastní ikonu a funguje i bez internetu.

> Hra používá ES moduly, takže ji nelze otevřít poklepáním na `index.html`
> (`file://`) – musí běžet přes server. K tomu slouží `npm start`.

### B) Opravdové APK pro Android (Capacitor)

Potřebuješ nainstalované **Android Studio** (a JDK 17+).

```bash
npm install                 # stáhne Capacitor
npx cap add android         # vytvoří složku android/
npx cap sync android
npx cap open android        # otevře projekt v Android Studiu
```

V Android Studiu pak **Build → Build Bundle(s)/APK(s) → Build APK(s)**,
nebo z příkazové řádky:

```bash
npm run android:build       # výsledek: android/app/build/outputs/apk/debug/app-debug.apk
```

APK zkopíruj do telefonu a nainstaluj (je potřeba povolit instalaci z neznámých zdrojů).

**Systémová upozornění v APK:** hra sama pozná plugin
`@capacitor/local-notifications` a použije opravdová Android oznámení.
Doinstaluj ho a přidej do `android/app/src/main/AndroidManifest.xml`
oprávnění `POST_NOTIFICATIONS`:

```bash
npm i @capacitor/local-notifications
npx cap sync android
```

```xml
<uses-permission android:name="android.permission.POST_NOTIFICATIONS"/>
<uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM"/>
```

Bez pluginu (jako PWA v prohlížeči) hra použije webová oznámení – fungují,
ale jen dokud je aplikace v paměti.

---

## Struktura projektu

```
www/
  index.html            všechny obrazovky hry
  css/style.css         vzhled „sešit a tužka"
  manifest.webmanifest  aby šla hra nainstalovat jako aplikace
  sw.js                 offline režim
  icons/                ikony aplikace
  js/
    main.js             propojení všeho, obrazovky, akce
    data/species.js     16 druhů: vzhled, strava, hlášky, zajímavosti
    data/content.js     jídlo, obchod, odznaky, úkoly, kvíz, vtipy
    core/state.js       ukládání hry (localStorage)
    core/sim.js         pravidla: ubývání, noc, pauza, růst, nemoc
    core/notify.js      upozornění (Capacitor i web)
    core/audio.js       pípání a melodie (bez zvukových souborů)
    render/pencil.js    kreslení „od ruky" – roztřesené čáry, šrafování
    render/creature.js  poskládá a rozhýbe zvíře z dílků
    games/games.js      6 miniher
    ui/ui.js            obrazovky, okna, bublinky
tools/
  serve.mjs             lokální server pro zkoušení
  make-icons.mjs        vygeneruje ikony aplikace
```

## Jak přidat další zvíře

Do `www/js/data/species.js` přidej další položku. Vzhled se skládá z dílků –
`body`, `head`, `ears` (`triangle`/`long`/`round`/`droopy`/`wide`/`pointy`/`antenna`),
`eyes`, `nose`, `mouth`, `tail` (`thin`/`fluffy`/`puff`/`feather`/`fin`/`spike`/`rainbow`),
`limbs` (`paws`/`legs`/`flippers`/`birdfeet`/`roots`/`hooves`) a `extras`
(`shell`, `spikes`, `wings`, `horn`, `mane`, `gills`, `branches`, `stars`…).
Nic dalšího nastavovat netřeba – hra si nové zvíře sama nakreslí,
přidá do výběru i do alba.
