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

## Bricks Infused integratie

Wanneer **Bricks Infused** ook geïnstalleerd is, kan die via een
`U-PRE`-snelkoppeling in de patiëntbalk relevante dossier-data (bloeddruk,
lipiden, HbA1c, eGFR, creatinine, BMI, ACR, episoden en chronische medicatie)
automatisch naar deze extensie sturen. Bricks roept dan `uprevent.openAndFill`
aan, wij openen de juiste calculator-pagina en het bestaande modal verschijnt
direct voor-ingevuld.

**Eenmalige setup (developer mode):**

1. Laad beide extensies in `chrome://extensions`.
2. Kopieer het ID van **U-Prevent Infused** en plak het in
   `Bricks Infused/background.js` -> constante `UPREVENT_EXT_IDS_DEV`
   (een array — voeg toe naast de bestaande dev-ID's).
3. Kopieer het ID van **Bricks Infused** en plak het in
   `U-Prevent Infused/manifest.json` -> `externally_connectable.ids`.
4. Herlaad beide extensies.
5. In Bricks Options: zet **U-Prevent risicocalculatoren** aan.

**Tip:** voor stabiele IDs tussen herinstallaties kun je een `"key"`-veld in
beide `manifest.json`-bestanden toevoegen (gegenereerd uit de public key van de
extensie). Voor productie via de Chrome Web Store / Edge Add-ons zijn de IDs
vanzelf stabiel.

**Privacy / permissies:** geen extra Chrome-permissies nodig. De
cross-extension communicatie loopt uitsluitend via `externally_connectable`
(beide kanten moeten elkaars ID expliciet whitelisten) en wordt alleen
getriggerd door een gebruikersklik op de U-PRE-snelkoppeling. Er gaat geen
patiëntdata over het netwerk; alleen de geselecteerde tekstblob wordt naar deze
extensie gestuurd, die hem lokaal door de bestaande parser haalt.

## Release-checklist (voor upload naar de Edge Add-ons store)

Vóór je een nieuwe versie naar de store stuurt:

1. **`manifest.json` → `externally_connectable.ids`**: verwijder dev-ID's en
   houd alleen het officiële Bricks Infused store-ID over
   (`ebannlcfcakhaekmbeogkphbijghepbe`).    Dev-ID die nu nog in de array staat en eruit moet:
   - `mogkemhemedhcmoopdlfdjklgjlhgmnp`
2. **`Bricks Infused/background.js` → `UPREVENT_EXT_IDS_DEV`**: maak deze
   array leeg (`[]`) vóór upload van de Bricks-extensie naar de store (nu:
   `hdneeeaikfhphigcmjcfppkclpoglhfb`).
3. Bump `version` en `version_name` in beide `manifest.json`-bestanden.
4. Test in een fresh Edge-profiel of de cross-extension messaging werkt
   met alleen de store-versies geïnstalleerd.
