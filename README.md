# U-Prevent Infused

Chromium MV3-extensie die de SCORE2-calculator van [U-Prevent](https://u-prevent.nl/calculators/score2)
(NL) en [u-prevent.com](https://u-prevent.com/calculators/score2) (EN) uitbreidt
met een "plak en vul in"-paneel. Plak een stuk vrije tekst (lab, anamnese,
brief), de extensie herkent leeftijd / geboortedatum, geslacht, roken,
systolische bloeddruk en cholesterolwaarden (incl. eenheid) en vult na
bevestiging alle SCORE2-velden in één keer in.

Alle parsing gebeurt **lokaal in de browser** – er gaat geen patiënttekst over
het netwerk.

## Features

- Zwevende knop rechtsonder op de SCORE2-pagina + toolbar-popup als fallback.
- Bilingual parser (NL + EN). UI-taal volgt de hostname (`.nl` -> Nederlands,
  `.com` -> Engels).
- Voorstel-overzicht met bron-snippet per veld; één klik vult alles tegelijk in.
- Begrijpt automatisch `mmol/L` vs `mg/dL` en zet de cholesterol-unit-toggle
  goed.
- Berekent leeftijd uit een geboortedatum (`14-03-1962`, `1962-03-14`,
  `14 maart 1962`, `Mar 14 1962`, …).
- Markeert waarden buiten het door SCORE2 toegestane bereik.

## Installeren (developer mode)

1. Open `chrome://extensions` in een Chromium-browser (Chrome, Edge, Brave, …).
2. Zet rechtsboven **Developer mode** aan.
3. Klik **Load unpacked** en kies de map `U-Prevent Infused/`.
4. Open `https://u-prevent.nl/calculators/score2` of de `.com`-variant.
5. Log in (de pagina vereist een account); je ziet rechtsonder een ronde knop
   met het logo.

## Gebruik

1. Klik op de zwevende knop -> modaal opent.
2. Plak je tekst (of klik op **Uit klembord plakken**) en klik **Analyseer**.
3. Bekijk het voorstel en vink uit wat je niet wilt overnemen.
4. Klik **Vul alles in**. De extensie zet de cholesterol-unit en alle waarden
   in de juiste velden.

## Voorbeeldtekst (NL)

```
Dhr. Jansen, geb. 14-03-1962, niet-roker.
RR 142/86 mmHg.
Lab: chol totaal 5,8 mmol/L, HDL 1,1 mmol/L, LDL 3,9 mmol/L.
```

## Voorbeeldtekst (EN)

```
Mr. Smith, DOB 14/03/1962, non-smoker.
BP 142/86 mmHg.
Total chol 5.8 mmol/L, HDL 1.1 mmol/L, LDL 3.9 mmol/L.
```

## Bestandsstructuur

```
manifest.json
icons/
src/
  background.js          message-routing tussen popup en content script
  content/
    content.js           FAB, modaal, fill-flow
    content.css          huisstijl-styling
    angular-fill.js      Angular-vriendelijke setters voor inputs/radios/switches
  parser/
    patterns.js          regex-bibliotheek (NL+EN)
    parser.js            extractValues(text)
  popup/
    popup.html|css|js    toolbar-fallback
  i18n/
    nl.json en.json      UI-strings
```

## Privacy

Niets verlaat je browser. Alle parsing draait via lokale regex; er zijn geen
externe API-calls. De extensie slaat ook zelf geen tekst of waarden op.

## Bekende beperkingen v0.1

- Werkt alleen op de SCORE2-calculator (niet op andere U-Prevent-tools).
- Risicoregio en statine-velden worden niet automatisch ingevuld.
- Geen mg/dL <-> mmol/L conversie: in plaats daarvan wordt de juiste
  unit-toggle gezet.
- Geen LLM-fallback (kan later toegevoegd worden voor zeer vrije tekst).
