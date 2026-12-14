#!/usr/bin/env node
/* ==========================================================================
   Stempelaar: vult de gedeelde stukken van elke pagina.
   Gebruik:  node tools/stempel.mjs            (schrijft alle pagina's bij)
             node tools/stempel.mjs --controle (faalt als iets achterloopt)

   Markeringen in een pagina (alles ertussen wordt overschreven):
     <!-- schil:head -->   … <!-- /schil:head -->
     <!-- schil:header --> … <!-- /schil:header -->
     <!-- schil:footer --> … <!-- /schil:footer -->
   De taal komt uit <html lang>, de pagina uit <body data-pagina="…">.
   Geen build-stap nodig om de site te draaien: dit script schrijft gewone HTML.
   ========================================================================== */

import { readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { join, relative } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname;
const CONTROLE = process.argv.includes("--controle");

/* ---- Pagina's en hun adres per taal ---- */
export const PAGINAS = {
  home: { nl: "/nl/", en: "/en/" },
  over: { nl: "/nl/over.html", en: "/en/about.html" },
  diensten: { nl: "/nl/diensten.html", en: "/en/services.html" },
  projecten: { nl: "/nl/projecten.html", en: "/en/projects.html" },
  contact: { nl: "/nl/contact.html", en: "/en/contact.html" },
  privacy: { nl: "/nl/privacy.html", en: "/en/privacy.html" },
  toegankelijkheid: { nl: "/nl/toegankelijkheid.html", en: "/en/accessibility.html" },
  "case-brightnews": { nl: "/nl/cases/brightnews.html", en: "/en/cases/brightnews.html" },
  "case-jpj-fotografie": { nl: "/nl/cases/jpj-fotografie.html", en: "/en/cases/jpj-fotografie.html" },
  "case-campus-karting": { nl: "/nl/cases/campus-karting.html", en: "/en/cases/campus-karting.html" },
  bedankt: { nl: "/nl/bedankt.html", en: "/en/thanks.html" },
  /* Werkplekleren: niet in menu, footer of sitemap; noindex. Alleen via een
     directe link (voor de docent). */
  "wpl-1": { nl: "/nl/wpl/wpl-1.html", en: "/en/wpl/wpl-1.html" },
  "wpl-2": { nl: "/nl/wpl/wpl-2.html", en: "/en/wpl/wpl-2.html" },
  // WPL 3 bestaat alleen in het Nederlands (de opdrachten zijn Nederlandstalig)
  "wpl-3": { nl: "/nl/wpl/wpl-3.html", en: "/nl/wpl/wpl-3.html" },
  "404": { nl: "/404.html", en: "/404.html" },
};

/* Welke navigatielink is actief per pagina */
const ACTIEF = {
  home: "home",
  over: "over",
  diensten: "diensten",
  projecten: "projecten",
  contact: "contact",
  privacy: null,
  toegankelijkheid: null,
  "case-brightnews": "projecten",
  "case-jpj-fotografie": "projecten",
  "case-campus-karting": "projecten",
  bedankt: null,
  "wpl-1": null,
  "wpl-2": null,
  "wpl-3": null,
  "404": null,
};

const T = {
  nl: {
    skip: "Naar inhoud",
    home: "Home",
    over: "Over mij",
    diensten: "Diensten",
    projecten: "Projecten",
    contact: "Contact",
    privacy: "Privacy",
    toegankelijkheid: "Toegankelijkheid",
    hoofdmenu: "Hoofdmenu",
    menu: "Menu",
    sluiten: "Sluiten",
    menuLabel: "Menu openen",
    sluitLabel: "Menu sluiten",
    donker: "Donkere modus",
    taal: "Taal",
    homeLabel: "Maarten de Klerk, naar de homepage",
    tagline: "UI/UX Designer &amp; Web Developer",
    navigatie: "Navigatie",
    bedrijf: "Bedrijfsgegevens",
    land: "Nijswiller, Nederland",
    eenmanszaak: "Eenmanszaak",
    copyright: "© 2026 Maarten de Klerk, UI/UX Designer &amp; Web Developer",
    voetLabel: "Voettekst",
    wpl: "Werkplekleren",
    binnenkort: "binnenkort",
    alleenNl: "alleen in het Nederlands",
  },
  en: {
    skip: "Skip to content",
    home: "Home",
    over: "About",
    diensten: "Services",
    projecten: "Projects",
    contact: "Contact",
    privacy: "Privacy",
    toegankelijkheid: "Accessibility",
    hoofdmenu: "Main menu",
    menu: "Menu",
    sluiten: "Close",
    menuLabel: "Open menu",
    sluitLabel: "Close menu",
    donker: "Dark mode",
    taal: "Language",
    homeLabel: "Maarten de Klerk, go to the homepage",
    tagline: "UI/UX Designer &amp; Web Developer",
    navigatie: "Navigation",
    bedrijf: "Company details",
    land: "Nijswiller, the Netherlands",
    eenmanszaak: "Sole proprietorship",
    copyright: "© 2026 Maarten de Klerk, UI/UX Designer &amp; Web Developer",
    voetLabel: "Footer",
    wpl: "Work placement",
    binnenkort: "coming soon",
    alleenNl: "in Dutch",
  },
};

/* ---- Inline script: thema vóór de eerste paint (geen flits) ---- */
const THEMA_SCRIPT =
  '!function(){var d=document.documentElement,t=null;try{t=localStorage.getItem("theme")}catch(e){}' +
  'if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";' +
  'd.setAttribute("data-theme",t);d.className+=" js"}();';
const THEMA_HASH = createHash("sha256").update(THEMA_SCRIPT).digest("base64");

const CSP = [
  "default-src 'self'",
  `script-src 'self' 'sha256-${THEMA_HASH}'`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "media-src 'self'",
  "connect-src 'self' https://formsubmit.co",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "frame-src 'none'",
  "base-uri 'self'",
  "form-action 'self' https://formsubmit.co",
].join("; ");

const LOGO = (cls = "logo") =>
  `<svg class="${cls}" viewBox="0 0 27.7382 28" aria-hidden="true" focusable="false">` +
  '<path class="logo__slash" d="M22.2399 2.3137C21.364 6.20007 20.488 10.0864 19.6121 13.9728C19.8769 16.0801 20.1427 18.1864 20.4075 20.2937C21.0448 20.0611 21.6831 19.8296 22.3205 19.597L27.2348 0.506437C25.5695 1.10852 23.9052 1.71161 22.2399 2.3137Z"/>' +
  '<path class="logo__m" d="M22.2812 2.2986C19.6685 3.25005 17.0547 4.2005 14.442 5.15196C13.4362 9.08565 12.4303 13.0204 11.4245 16.954L8.3849 11.1356H8.33858C5.72686 12.083 3.11413 13.0314 0.50241 13.9789V27.4986C2.13851 26.9166 3.77461 26.3347 5.41072 25.7528V15.7388H5.41172L9.12391 24.4026C10.7932 23.7945 12.4636 23.1873 14.1329 22.5792L17.4111 9.75721V21.3861C19.0472 20.7901 20.6834 20.195 22.3195 19.599L22.2812 2.2986Z"/>' +
  "</svg>";

const ZON =
  '<svg viewBox="0 0 16.7 16.7" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true" focusable="false"><circle cx="8.35" cy="8.35" r="2.75"/><path d="M13.95 8.35h2M12.31 12.31l1.41 1.41M8.35 13.95v2M4.39 12.31l-1.41 1.41M2.75 8.35h-2M4.39 4.39 2.98 2.98M8.35 2.75v-2M12.31 4.39l1.41-1.41"/></svg>';
const MAAN =
  '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path fill="currentColor" d="M6.82 1.61A5.5 5.5 0 0 0 14.39 9.18 6.5 6.5 0 1 1 6.82 1.61Z"/></svg>';

function head(lang) {
  return [
    '<meta charset="utf-8" />',
    '<meta name="viewport" content="width=device-width, initial-scale=1" />',
    `<meta http-equiv="Content-Security-Policy" content="${CSP}" />`,
    '<meta name="color-scheme" content="light dark" />',
    '<meta name="theme-color" content="#eeeeea" media="(prefers-color-scheme: light)" />',
    '<meta name="theme-color" content="#141513" media="(prefers-color-scheme: dark)" />',
    `<script>${THEMA_SCRIPT}</script>`,
    '<link rel="preload" href="/assets/fonts/archivo-800.woff2" as="font" type="font/woff2" crossorigin />',
    '<link rel="preload" href="/assets/fonts/archivo-400.woff2" as="font" type="font/woff2" crossorigin />',
    '<link rel="stylesheet" href="/assets/css/tokens.css" />',
    '<link rel="stylesheet" href="/assets/css/base.css" />',
    '<link rel="stylesheet" href="/assets/css/components.css" />',
    '<link rel="icon" href="/assets/logo/favicon.svg?v=2" type="image/svg+xml" />',
    '<link rel="apple-touch-icon" href="/assets/img/apple-touch-icon.png?v=2" />',
    '<script src="/assets/js/theme.js" defer></script>',
    '<script src="/assets/js/nav.js" defer></script>',
    '<script src="/assets/js/bands.js" defer></script>',
  ].join("\n  ");
}

function themaKnop(t) {
  return (
    `<button class="thema" type="button" aria-pressed="false" aria-label="${t.donker}" data-thema-knop>` +
    `<span class="thema__kant thema__kant--zon">${ZON}</span>` +
    `<span class="thema__kant thema__kant--maan">${MAAN}</span>` +
    "</button>"
  );
}

function taalWissel(lang, pagina, t) {
  const p = PAGINAS[pagina];
  const nl = p.nl;
  const en = p.en === p.nl ? "/en/" : p.en;
  const a = (href, code, hl, actief) =>
    `<a href="${href}" hreflang="${hl}" lang="${hl}"${actief ? ' aria-current="true"' : ""}>` +
    `<span class="visueel-verborgen">${hl === "nl" ? "Nederlands" : "English"}: </span>${code}</a>`;
  return (
    `<div class="taal" role="group" aria-label="${t.taal}">` +
    a(nl, "NL", "nl", lang === "nl") +
    '<span class="taal__streep" aria-hidden="true">/</span>' +
    a(en, "EN", "en", lang === "en") +
    "</div>"
  );
}

function navLinks(lang, pagina, cls) {
  const t = T[lang];
  const actief = ACTIEF[pagina];
  return ["home", "over", "diensten", "projecten", "contact"]
    .map(
      (k) =>
        `<li><a class="${cls}" href="${PAGINAS[k][lang]}"${actief === k ? ' aria-current="page"' : ""}>${t[k]}</a></li>`
    )
    .join("");
}

function header(lang, pagina) {
  const t = T[lang];
  return `<a class="skiplink" href="#inhoud">${t.skip}</a>
  <header class="kop">
    <div class="wrap kop__binnen">
      <a class="kop__merk" href="${PAGINAS.home[lang]}" aria-label="${t.homeLabel}">${LOGO()}<span class="kop__merk-naam" aria-hidden="true">Maarten de Klerk</span></a>
      <nav class="kop__nav" aria-label="${t.hoofdmenu}">
        <ul>${navLinks(lang, pagina, "navlink")}</ul>
      </nav>
      <div class="kop__util">
        ${themaKnop(t)}
        ${taalWissel(lang, pagina, t)}
      </div>
      <button class="kop__menuknop" type="button" aria-expanded="false" aria-controls="menu" data-menu-open>
        <span>${t.menu}</span>
        <svg viewBox="0 0 22 22" aria-hidden="true" focusable="false"><path d="M2 7h18M2 15h18" stroke="currentColor" stroke-width="2"/></svg>
      </button>
    </div>
  </header>
  <div class="menu" id="menu" hidden data-menu>
    <div class="menu__top">
      <a class="kop__merk" href="${PAGINAS.home[lang]}" aria-label="${t.homeLabel}">${LOGO()}<span aria-hidden="true">Maarten de Klerk</span></a>
      <button class="kop__menuknop" type="button" data-menu-sluit aria-label="${t.sluitLabel}">
        <span aria-hidden="true">${t.sluiten}</span>
        <svg viewBox="0 0 22 22" aria-hidden="true" focusable="false"><path d="M4 4l14 14M18 4 4 18" stroke="currentColor" stroke-width="2"/></svg>
      </button>
    </div>
    <nav class="menu__nav" aria-label="${t.hoofdmenu}">
      <ul>${navLinks(lang, pagina, "")}</ul>
    </nav>
    <div class="menu__util">
      ${themaKnop(t)}
      ${taalWissel(lang, pagina, t)}
    </div>
  </div>`;
}

function footer(lang, pagina) {
  const t = T[lang];
  const nav = ["home", "over", "diensten", "projecten", "contact", "privacy", "toegankelijkheid"]
    .map((k) => `<li><a href="${PAGINAS[k][lang]}">${t[k]}</a></li>`)
    .join("");
  return `<footer class="voet">
    <div class="wrap">
      <div class="raster voet__raster">
        <div class="voet__merk">
          <a class="voet__naam" href="${PAGINAS.home[lang]}">${LOGO()}<span>Maarten de Klerk</span></a>
          <p class="voet__tagline">${t.tagline}</p>
        </div>
        <nav class="voet__kol voet__kol--nav" aria-label="${t.navigatie}">
          <h2>${t.navigatie}</h2>
          <ul>${nav}</ul>
        </nav>
        <div class="voet__kol voet__kol--contact">
          <h2>${t.contact}</h2>
          <ul>
            <li><a href="mailto:maartendeklerk2002@gmail.com">maartendeklerk2002@gmail.com</a></li>
            <li><a href="tel:+31644208005">+31 6 44208005</a></li>
            <li>${t.land}</li>
          </ul>
        </div>
        <div class="voet__kol voet__kol--bedrijf">
          <h2>${t.bedrijf}</h2>
          <ul>
            <li>Maarten de Klerk</li>
            <li>${t.eenmanszaak}</li>
            <li>KVK 42048341</li>
            <li>Vossenstraat 19</li>
            <li>6286 BW Wittem</li>
          </ul>
        </div>
      </div>
      <div class="voet__onder">
        <p>${t.copyright}</p>
        ${taalWissel(lang, pagina, t)}
      </div>
    </div>
  </footer>`;
}

/* ---- Wisselaar tussen de WPL-pagina's ----
   WPL 3 of 4 klaar? Maak de pagina (kopie van wpl-2.html), zet hier de
   sleutel bij "pagina", voeg hem toe aan PAGINAS en ACTIEF, en draai dit
   script. De wisselaar op alle WPL-pagina's werkt dan vanzelf bij. */
const WPL = [
  { nr: 1, pagina: "wpl-1" },
  { nr: 2, pagina: "wpl-2" },
  { nr: 3, pagina: "wpl-3" },
  { nr: 4, pagina: null },
];

function wplWissel(lang, pagina) {
  const t = T[lang];
  const items = WPL.map(({ nr, pagina: p }) => {
    if (!p) {
      return `<li><span class="wpl-wissel__later"><span class="wpl-wissel__nr">WPL ${nr}</span><span class="wpl-wissel__status">${t.binnenkort}</span></span></li>`;
    }
    const huidig = p === pagina;
    // Alleen in het Nederlands? Dan zegt de Engelse wissel dat erbij.
    const alleenNl = lang === "en" && PAGINAS[p].en === PAGINAS[p].nl;
    const extra = alleenNl ? ` hreflang="nl"` : "";
    const status = alleenNl ? `<span class="wpl-wissel__status">${t.alleenNl}</span>` : "";
    return `<li><a class="wpl-wissel__link" href="${PAGINAS[p][lang]}"${extra}${huidig ? ' aria-current="page"' : ""}><span class="wpl-wissel__nr">WPL ${nr}</span>${status}</a></li>`;
  }).join("");
  return `<nav class="wpl-wissel" aria-label="${t.wpl}"><ol>${items}</ol></nav>`;
}

/* ---- Pagina's vinden en stempelen ---- */
function htmlBestanden(dir) {
  const uit = [];
  for (const naam of readdirSync(dir)) {
    if (naam.startsWith(".") || naam === "node_modules" || naam === "tools") continue;
    const pad = join(dir, naam);
    if (statSync(pad).isDirectory()) uit.push(...htmlBestanden(pad));
    else if (naam.endsWith(".html")) uit.push(pad);
  }
  return uit;
}

function vervang(html, naam, inhoud) {
  const re = new RegExp(`(<!-- schil:${naam} -->)[\\s\\S]*?(<!-- /schil:${naam} -->)`);
  if (!re.test(html)) return html;
  return html.replace(re, `$1\n  ${inhoud}\n  $2`);
}

let achter = 0;
let gestempeld = 0;
for (const pad of htmlBestanden(ROOT)) {
  const oud = readFileSync(pad, "utf8");
  if (!oud.includes("<!-- schil:")) continue;
  const lang = (oud.match(/<html[^>]*\slang="([a-z]{2})"/) || [])[1] || "nl";
  const pagina = (oud.match(/<body[^>]*\sdata-pagina="([^"]+)"/) || [])[1];
  if (!pagina || !PAGINAS[pagina]) {
    console.error(`! ${relative(ROOT, pad)}: onbekende data-pagina "${pagina}"`);
    process.exitCode = 1;
    continue;
  }
  let nieuw = vervang(oud, "head", head(lang));
  nieuw = vervang(nieuw, "header", header(lang, pagina));
  nieuw = vervang(nieuw, "footer", footer(lang, pagina));
  nieuw = vervang(nieuw, "wpl", wplWissel(lang, pagina));
  if (nieuw !== oud) {
    if (CONTROLE) {
      console.error(`✗ ${relative(ROOT, pad)} loopt achter`);
      achter++;
    } else {
      writeFileSync(pad, nieuw);
      gestempeld++;
      console.log(`✓ ${relative(ROOT, pad)}`);
    }
  }
}
if (CONTROLE && achter) process.exit(1);
if (!CONTROLE) console.log(`${gestempeld} pagina('s) bijgewerkt.`);
