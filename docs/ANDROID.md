# 📦 Jak z Tužkozvěře udělat instalační soubor (APK)

Tři cesty, od nejjednodušší po nejpracnější. **Cesta A** nepotřebuje vůbec nic
instalovat, **cesta B** je Android Studio, **cesta C** je jedna řádka v terminálu.

---

## ✅ Cesta A – nechat APK sestavit GitHub (nic neinstaluješ)

V repozitáři je připravený automat. Kdykoli se do větve něco nahraje,
GitHub sám sestaví APK.

1. Otevři repozitář na GitHubu → záložka **Actions**
2. Vlevo klikni na **„Sestavit APK"**
3. Vyber poslední běh (nebo vpravo nahoře **Run workflow → Run**)
4. Až doběhne (~3 minuty), dole v sekci **Artifacts** stáhni **`tuzkozver-apk`**
5. Rozbal ZIP → uvnitř je **`app-debug.apk`** → přenes do telefonu a nainstaluj

> V telefonu je potřeba povolit *Instalovat neznámé aplikace* pro aplikaci,
> ze které soubor otevíráš (Soubory / Chrome). Android se na to sám zeptá.

---

## 🖥 Cesta B – Android Studio

### Co musíš mít
- **Android Studio** (aktuální verze)
- **JDK 17** – Android Studio ho má v sobě, nic zvlášť neinstaluj
- Android SDK **API 34** (Studio si ho nabídne samo při prvním otevření)
- **Node.js** – ano, i pro Android Studio, viz krok 1 níže

### Postup

1. **Nejdřív jednou v terminálu ve složce projektu:**

   ```bash
   npm install
   npx cap sync android
   ```

   > **Tohle nejde přeskočit.** Capacitor si své Android knihovny
   > (`:capacitor-android`, `:capacitor-local-notifications`) bere přímo
   > z `node_modules` — soubor `android/capacitor.settings.gradle` na ně
   > odkazuje cestou `../node_modules/…`. Bez `npm install` skončí Gradle Sync
   > chybou *„project directory does not exist"* nebo
   > *„Could not find :capacitor-android"*. Stačí to udělat jednou.

2. **Android Studio → Open** (ne „New Project", ne „Import Project"!)
3. Vyber složku **`android`** uvnitř projektu — tedy `mobil_hra/android`,
   **ne** `mobil_hra`. Tohle je druhá nejčastější chyba.
4. Počkej, až dole doběhne **Gradle Sync** (poprvé to trvá i 10 minut,
   protože se stahují knihovny — musíš být online)
5. V horním menu **Build → Build App Bundle(s) / APK(s) → Build APK(s)**
6. Až se dole objeví bublina *„APK(s) generated successfully"*, klikni v ní
   na **locate**

APK najdeš tady:

```
android/app/build/outputs/apk/debug/app-debug.apk
```

Ten soubor pošli do telefonu (kabelem, přes Disk, e-mailem…) a otevři ho.

### Rovnou spustit v telefonu
Zapni v telefonu *Vývojářské možnosti → Ladění přes USB*, připoj kabelem,
nahoře vyber zařízení a klikni na zelenou ▶. Aplikace se nainstaluje a spustí.

---

## ⌨️ Cesta C – jedna řádka v terminálu

Ve složce projektu:

```bash
npm install
npx cap sync android
cd android && ./gradlew assembleDebug
```

Na Windows místo poslední řádky:

```
cd android
gradlew.bat assembleDebug
```

Výsledek je zase `android/app/build/outputs/apk/debug/app-debug.apk`.

---

## 🩹 Nejčastější chyby a co s nimi

### „SDK location not found" / `local.properties`
Studio neví, kde je Android SDK. Nejjednodušší řešení: otevři projekt
v Android Studiu (cesta B) — vytvoří si soubor `local.properties` samo.
Ručně ho můžeš vytvořit v `android/local.properties`:

```
sdk.dir=/home/uzivatel/Android/Sdk          # Linux
sdk.dir=/Users/uzivatel/Library/Android/sdk # macOS
sdk.dir=C\:\\Users\\Uzivatel\\AppData\\Local\\Android\\Sdk   # Windows
```

### „Unsupported class file major version" nebo stížnost na Javu
Používá se špatná verze Javy. Musí být **17**.
*File → Settings → Build, Execution, Deployment → Build Tools → Gradle →
Gradle JDK* → vyber **jbr-17** (nebo Temurin 17).

### „Failed to find Build Tools" / chybí platforma android-34
*Tools → SDK Manager → SDK Platforms* → zaškrtni **Android 14 (API 34)**,
*SDK Tools* → **Android SDK Build-Tools 34**. Apply.

### Bílá obrazovka (aplikace naběhne a pak zbělá)

Od verze 1.0.1 hra bílou obrazovku nedělá — místo ní ukáže **„Něco se pokazilo 😿"**
i s popisem chyby. Ten popis je to nejcennější, co se dá poslat dál.

Nejčastější příčiny, seřazené podle pravděpodobnosti:

1. **Service worker.** V prohlížeči zajišťuje offline režim, ale uvnitř APK si
   leze do zelí s Capacitorem, který soubory servíruje sám. Typický projev je
   přesně tohle: aplikace naběhne a po chvíli nebo po prvním kliknutí zbělá.
   Hra ho v APK od 1.0.1 neregistruje a ten dřív zaregistrovaný sama zruší
   (funkce `registerSW()` v `www/js/main.js`).

   > Pokud jsi měl nainstalovanou starší verzi, **starý service worker
   > zůstává v datech aplikace i po přeinstalování.** Nová verze si s ním
   > poradí sama, ale nejjistější je aplikaci nejdřív odinstalovat, nebo dát
   > *Nastavení → Aplikace → Tužkozvěř → Úložiště → Vymazat data*.

2. **Chybí zkopírovaná hra v aplikaci.** Gradle to dělá sám (úkol
   `copyHraDoAplikace` v `android/app/build.gradle`), ale kdyby ne:
   `npx cap sync android`, pak v Android Studiu **Build → Clean Project**
   a znovu Build APK.

3. **Chyba v JavaScriptu.** Od 1.0.1 se vypíše na obrazovku.

### Jak si přečíst opravdovou chybu z telefonu

Tohle ukáže úplně přesně, co se děje — jako by hra běžela na počítači:

1. V telefonu zapni *Nastavení → Informace o telefonu* → 7× klepni na
   *Číslo sestavení* → *Vývojářské možnosti → Ladění přes USB*
2. Připoj telefon kabelem k počítači a spusť v něm hru
3. Na počítači otevři v Chrome adresu **`chrome://inspect`**
4. U položky *Tužkozvěř* klikni na **inspect** → otevře se konzole
5. Záložka **Console** ukáže červené chyby, záložka **Network** nenačtené soubory

### Kterou verzi mám nainstalovanou?
V aplikaci **⚙ Nastavení** úplně dole je řádek
`Tužkozvěř · verze 1.0.1 · aplikace`. Slovo *aplikace* znamená, že běží
jako APK (v prohlížeči je tam *prohlížeč*).

### „Could not find :capacitor-android:" nebo chybí `node_modules`
Nespustil se `npm install`. Capacitor si své Android knihovny bere
z `node_modules`, takže ta složka musí existovat:

```bash
npm install
npx cap sync android
```

### Gradle Sync visí / „Connection timed out"
Poprvé se stahuje hodně věcí. Musíš být online a nechat to doběhnout.
Za firemní sítí nastav proxy v *Settings → Appearance & Behavior →
System Settings → HTTP Proxy*.

### „android" složka vůbec neexistuje
Vygeneruj ji:

```bash
npm install
npx cap add android
```

### Telefon odmítá APK nainstalovat
- *„Aplikace nebyla nainstalována"* → nejspíš už je nainstalovaná starší verze
  podepsaná jiným klíčem. Nejdřív ji odinstaluj.
- *„Z bezpečnostních důvodů…"* → povol instalaci z neznámých zdrojů pro
  aplikaci, ze které soubor otevíráš.

---

## 🔔 Upozornění (připomínky péče)

Oprávnění už jsou v `android/app/src/main/AndroidManifest.xml`:
`POST_NOTIFICATIONS`, `SCHEDULE_EXACT_ALARM`, `USE_EXACT_ALARM`,
`RECEIVE_BOOT_COMPLETED`.

Po instalaci v aplikaci otevři **⚙ Nastavení → Upozornění → Povolit** —
Android se zeptá a hra si naplánuje připomínky. Tlačítkem
**„Vyzkoušet upozornění"** si ověříš, že fungují.

---

## 🏷 Verze a jméno aplikace

| Co | Kde |
|---|---|
| Název pod ikonou | `android/app/src/main/res/values/strings.xml` → `app_name` |
| Identifikátor (`cz.tuzkozver.hra`) | `capacitor.config.json` + `android/app/build.gradle` → `applicationId` |
| Číslo verze | `android/app/build.gradle` → `versionCode` / `versionName` |
| Ikona | `node tools/make-android-icons.mjs` (přegeneruje ze skriptu) |

---

## 🚀 Podepsané APK pro sdílení (nepovinné)

Debug APK stačí pro vlastní telefon. Pokud ho chceš dát dál nebo na Google Play:

1. **Build → Generate Signed Bundle / APK → APK**
2. **Create new…** → vyplň heslo a údaje → uloží se soubor `.jks`
   (ten si dobře schovej a nikam nenahrávej — je v `.gitignore`)
3. Vyber **release** → Finish

Výsledek: `android/app/build/outputs/apk/release/app-release.apk`
