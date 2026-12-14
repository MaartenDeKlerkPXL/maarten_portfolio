# HANDOFF: website Maarten de Klerk (Redline)

**Laatst bijgewerkt:** 2026-12-04

## Wat dit is
De portfolio van Maarten de Klerk (UI/UX-designer en webdeveloper, Zuid-Limburg) op
**mdeklerk.online**, live via GitHub Pages (`main`, CNAME in de repo). Opnieuw gebouwd
naar het concept **Redline** uit Figma (bestand `SbjnZXUr6K5TjrhsYqQdET`): papieren
achtergrond, enorme koppen in Archivo ExtraBold met een gele x-hoogteband, en
hulplijnen en annotaties in de markeerkleur, alsof het ontwerp nog op de snijtafel ligt.

- Vanilla HTML, CSS en JavaScript. Geen framework en geen build-stap.
- Three.js alleen voor de 3D-laptop op Home (`assets/vendor/three/`, lokaal).
- Licht is het uitgangspunt van het ontwerp, donker is optioneel. Zonder eigen keuze
  volgt de site het systeemthema van de bezoeker.
- Mobile-first en WCAG 2.2 AA.
- Eén animatiemoment per sectie (200–320 ms, ease-out); bij reduced motion staat
  alles stil.

De vorige site (video-intro, slash-loader, `ui/`, `claude skills/`, vijftien
projecten) staat in de git-historie vóór commit `661de2f`.

## Structuur
| Pad | Inhoud |
|---|---|
| `index.html` | Stuurt door naar `/nl/` (meta refresh, geen script). Links naar NL en EN als terugval. |
| `nl/`, `en/` | Pagina's per taal: `index`, `over`/`about`, `diensten`/`services`, `projecten`/`projects`, `contact`, `privacy`, `toegankelijkheid`/`accessibility`, `bedankt`/`thanks`, `cases/*.html`. |
| `404.html` | Eén 404 voor beide talen (NL; GitHub Pages kent geen 404 per map). |
| `assets/css/tokens.css` | Kleuren (licht en donker), typeschaal, ruimtes, easing. **Begin hier.** |
| `assets/css/base.css`, `components.css` | Reset, raster, band-koppen, knoppen, schil (header, menu, footer). |
| `assets/css/pages/*.css` | Eén bestand per paginatype. |
| `assets/js/` | Zie hieronder. Alles `defer`; het enige inline script is de themaregel in `<head>` (hash in de CSP). |
| `assets/img/` | Responsieve beelden (avif, webp en jpg), het portret, de laptopposter, het OG-beeld en de touch-icon. |
| `assets/fonts/` | Archivo 400–800 (woff2, lokaal). |
| `tools/stempel.mjs` | Vult de gedeelde schil in alle pagina's. |

### De schil (head, header, footer) staat op één plek
Header, menu, footer, taalwissel en de gedeelde `<head>` (CSP, fonts, CSS en scripts)
komen uit `tools/stempel.mjs`. In elke pagina staan de markeringen
`<!-- schil:head -->`, `<!-- schil:header -->` en `<!-- schil:footer -->`. Alles daartussen
wordt overschreven, dus **bewerk de schil nooit in een pagina zelf**.

```bash
node tools/stempel.mjs
```

```bash
node tools/stempel.mjs --controle
```

`--controle` faalt als een pagina achterloopt. De taal komt uit `<html lang>`, de pagina
uit `<body data-pagina="…">`. De adressen per taal staan in `PAGINAS` bovenin het script,
de labels per taal in de tabel `T`. Een nieuwe pagina krijgt een sleutel in `PAGINAS`
en de drie markeringen; het script vult de rest.

**Let op bij het wijzigen van de themaregel** (het inline script in de schil): de
sha256-hash in de CSP moet dan opnieuw berekend worden, anders blokkeert de CSP het.

### Scripts
| Bestand | Wat |
|---|---|
| `theme.js` | Themaschakelaar (`data-theme` op `<html>`, keuze in localStorage). Stuurt het event `thema:wissel`. |
| `nav.js` | Mobiel menu over het volledige scherm (geen pop-up). Esc of de knop sluit; de focus blijft in het menu en gaat daarna terug naar de menuknop. |
| `bands.js` | Meet Archivo in de browser en zet `--m-x`, `--m-cap`, `--m-asc` en `--m-desc`; bouwt de banden en hulplijnen per regel (`data-band`, `data-cap`, `data-base`, `data-band-x`). |
| `onthul.js` | `[data-onthul]` krijgt `.is-zichtbaar` en `--onthul` 0→1 zodra het in beeld komt (alleen met `.js` en zonder reduced motion). |
| `meet.js` | Maatlabels (`data-maat-van`) die de echte, gerenderde maat van een beeld tonen. |
| `laptop.js` | 3D-laptop op Home. Three.js laadt pas als de sectie nadert; bij reduced motion of zonder WebGL: de statische poster. `?laptop=eind` toont direct de eindstand. |
| `tools-sticky.js` | "Waar ik mee werk": sticky met drie stappen vanaf 1024 px; anders alles onder elkaar. |
| `projecten.js` | Filters (`aria-pressed` plus een live region) en het voorbeeld dat de muis volgt. |
| `contact.js` | Validatie, verzenden naar FormSubmit (AJAX) en het bevestigingspaneel; zonder JS werkt het gewone formulier. |
| `inhoud.js` | Scrollspy voor de inhoudsopgave op Privacy (`aria-current="location"`). |

`contact.js` en `projecten.js` kiezen hun teksten op `document.documentElement.lang`.

## Talen
- NL is de bron. De EN-pagina's zijn een **vertaalvoorstel**: elke pagina draagt
  bovenaan `<!-- Vertaling: voorstel …, laten nalezen (TODO) -->`. Waar de oude EN-site
  al een vertaling had, is die hergebruikt.
- De EN-pagina's zijn gewone bestanden. Pas een tekst dus in beide talen aan.
- Canonical, `og:url` en `og:locale` per taal; hreflang nl, en en x-default (`/`) op
  elke pagina en in `sitemap.xml`.

## Contactformulier
- FormSubmit, net als op de vorige site: `action` naar `https://formsubmit.co/…`
  (zonder JS) en `data-endpoint` naar `/ajax/…` (met JS). Honeypot `_honey`;
  `_subject` wordt "Portfolio: " plus het gekozen onderwerp.
- **Activatie**: de eerste inzending op de live site stuurt FormSubmit een activatiemail.
  Pas na het klikken komen berichten binnen. Vervang daarna het mailadres in `action` en
  `data-endpoint` door de alias die FormSubmit geeft, op `nl/contact.html` én
  `en/contact.html`.
- De CSP staat FormSubmit toe in `connect-src` en `form-action` (in `stempel.mjs`).

## Pagina's zonder Figma-ontwerp (december 2026)
Gebouwd met de bestaande onderdelen van Redline, in dezelfde stijl:
- **Diensten** (`nl/diensten.html`, `en/services.html`, `assets/css/pages/diensten.css`):
  drie pakketten met een vaste prijs per project, maatwerk, extra's met vaste prijzen,
  werkwijze (tijdlijn), nazorg en veelgestelde vragen (`<details>`, zonder script).
  Staat in het hoofdmenu. **Alle prijzen zijn een voorstel** (zie TODO bovenin de pagina).
- **Toegankelijkheid** (`nl/toegankelijkheid.html`, `en/accessibility.html`): dezelfde
  opbouw en CSS als Privacy (`privacy.css`, `inhoud.js`). Staat in de footer.
  **Werk deze verklaring bij** als je iets wijzigt dat toegankelijkheid raakt.
- **Bedankt** (`nl/bedankt.html`, `en/thanks.html`): `noindex`, niet in de sitemap.
  Zonder JavaScript stuurt FormSubmit daarheen via het veld `_next`.
- De tijdlijn (`.tijdlijn`) en het vinkje (`.vink`) staan sinds deze pagina's in
  `components.css`, omdat meerdere pagina's ze gebruiken.

## Werkplekleren (verborgen pagina's voor de docent)
- `nl/wpl/wpl-1.html`, `nl/wpl/wpl-2.html` en de EN-versies in `en/wpl/`, met
  `assets/css/pages/wpl.css`. De pdf's en de X-factorafbeelding staan in `assets/wpl/`.
- **Verborgen, niet beveiligd**: `noindex`, en niet in menu, footer, sitemap of
  `llms.txt`. Wie de link heeft, kan de pagina openen. Zet hier dus niets op wat
  echt geheim moet blijven.
- Links voor de docent:
  `https://mdeklerk.online/nl/wpl/wpl-1.html`, `https://mdeklerk.online/nl/wpl/wpl-2.html`
  en `https://mdeklerk.online/nl/wpl/wpl-3.html` (WPL 1 en 2 ook in het Engels: `/en/wpl/...`).
- **WPL 3** (`nl/wpl/wpl-3.html`, alleen Nederlands) volgt de opdracht van WPL 3, met
  bovenaan een overzicht van de zes onderdelen: Mijn stage (uit de pitch), Logboek,
  Ontwikkelingsgesprekken, Driehoeksgesprekken, Intervisie en Eindreflectie. Wat nog
  ontbreekt staat er als gestippeld vak met "Volgt"; in de HTML staat per vak een TODO
  met wat erin moet en hoe. Haal bij het aanvullen ook "Volgt" weg in het overzicht.
  De Engelse wissel wijst naar de Nederlandse pagina, met "in Dutch" erbij.
- De teksten zijn letterlijk overgenomen uit het oude portfolio
  (`MaartenDeKlerkPXL/Portfolio`, mappen `WPL1-Portfolio` en `WPL2-Portfolio`).
  Op WPL 2 staat eerst het WPL 2-deel en onderaan de "Terugblik op WPL 1" (in het oude
  dossier stond die bovenaan). Alleen die kop is nieuw.
- **De wissel bovenaan** (WPL 1 · 2 · 3 · 4) komt uit `tools/stempel.mjs` (marker
  `<!-- schil:wpl -->`). WPL 3 en 4 staan erop als "binnenkort", zonder link.
  **WPL 3 toevoegen:**
  1. Kopieer `nl/wpl/wpl-2.html` naar `nl/wpl/wpl-3.html` (en EN), zet
     `data-pagina="wpl-3"` op `<body>` en vervang de inhoud.
  2. Voeg in `tools/stempel.mjs` `"wpl-3"` toe aan `PAGINAS` (NL- en EN-pad) en aan
     `ACTIEF` (`null`), en zet in de lijst `WPL` bij `nr: 3` `pagina: "wpl-3"`.
  3. Draai `node tools/stempel.mjs`: de wissel wordt op alle WPL-pagina's een link.

## Geen cookies, geen analytics
Er is geen cookiebalk, want er zijn geen analytics en geen cookies. Alleen de themakeuze
staat in localStorage. Komt er analytics bij, dan pas een cookiebalk (de enige toegestane
pop-up) en de privacyverklaring bijwerken.

## Lokaal testen
```bash
python3 -m http.server 7795
```

Open daarna `http://localhost:7795/nl/`. Het raster, de banden en de reveals gebruiken
JS; zonder JS blijft alles leesbaar en bruikbaar. Test het donkere thema met de
schakelaar en reduced motion via de devtools (Rendering → Emulate CSS media feature).

## Wat Maarten nog moet aanleveren of goedkeuren
De plekken staan in de HTML als `<!-- TODO: … -->` (zoek op `TODO`).

1. **Teksten goedkeuren**, vooral de voorstellen: de keuzes in de invulzin op Contact
   (onderwerp en start), de foutmelding bij een lege naam, de tekst bij een lege filter
   en de metaregels onder "Volgende case".
2. **Privacyverklaring**: de stukken tussen [ ] invullen (bewaartermijn, cookies,
   hostingpartij en e-maildienst) en **de tekst laten controleren door een jurist**. Het
   is een opzet, geen juridisch advies. Datum "Laatst bijgewerkt" bijwerken.
3. **FormSubmit activeren** en de alias in beide contactpagina's zetten (zie hierboven).
4. **Case-inhoud voor JPJ Fotografie en Campus Karting**: Opdracht, Werkwijze,
   Ontwerpkeuzes en Resultaat. De pagina's zijn klaar als sjabloon, net als BrightNews.
5. **Adres van de live site van Campus Karting** (voor een "Bezoek …"-knop).
6. **jpjfotografie.nl**: de links wijzen nu naar `jpjfotografie.netlify.app`.
7. **Echte, actuele screenshots** van de vier projecten.
8. **Portret in hogere resolutie** (nu 480 × 640).
9. **Opleiding op Over mij**: "Nu, december 2026, 75%" bijwerken bij elk nieuw semester.
10. **Adobe-iconen**: de tools tonen nu lettermerken (Ai, Ps, Ae, Id), want de officiële
    iconen mogen niet zonder toestemming van Adobe.
11. **EN-vertaling laten nalezen** (alle pagina's onder `/en/`).
12. **brightnews.online** is nog geparkeerd; de knop "Bezoek brightnews.online" werkt
    pas echt na de lancering.
13. **Prijzen op Diensten goedkeuren**: pakketten (€ 950, € 2.450, € 3.950), maatwerk
    (vanaf € 4.500), extra's, onderhoud (€ 180 per jaar), doorlooptijden, correctierondes
    en de betaling (helft vooraf, helft bij livegang). Ga na of je onder de
    kleineondernemersregeling (KOR) valt: dan reken je geen btw en klopt "exclusief btw"
    niet.
14. **Toegankelijkheidsverklaring**: test de site met VoiceOver (Mac en iPhone) en pas
    daarna het punt "nog niet getest met een schermlezer" aan. Keur de reactietermijn
    (vijf werkdagen) goed.
15. **Bedankpagina**: tekst goedkeuren.
17. **WPL 3 aanvullen**: logboek, overzicht van de ontwikkelingsgesprekken, de drie
    beoordelingsdocumenten van de driehoeksgesprekken, de eindreflectie, en de
    stageperiode in de hero. Vraag Ruben of het logboek en de beoordelingen online
    mogen (de pagina is verborgen, maar niet beveiligd).
16. **WPL-pagina's**: controleer of alles van het oude portfolio goed is overgekomen,
    en of de kop "Terugblik op WPL 1" op WPL 2 klopt.
