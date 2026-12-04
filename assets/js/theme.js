/* Thema-schakelaar: licht/donker.
   Het inline script in <head> zet het thema al vóór de eerste paint.
   Dit bestand koppelt de knop(pen) en bewaart een keuze in localStorage.
   Zonder keuze volgt de site prefers-color-scheme, ook live. */
(function () {
  "use strict";
  var root = document.documentElement;
  var media = window.matchMedia("(prefers-color-scheme: dark)");

  function opgeslagen() {
    try {
      var t = localStorage.getItem("theme");
      return t === "light" || t === "dark" ? t : null;
    } catch (e) {
      return null;
    }
  }

  function zet(thema) {
    root.setAttribute("data-theme", thema);
    var knoppen = document.querySelectorAll("[data-thema-knop]");
    for (var i = 0; i < knoppen.length; i++) {
      knoppen[i].setAttribute("aria-pressed", thema === "dark" ? "true" : "false");
    }
    document.dispatchEvent(new CustomEvent("thema:wissel", { detail: thema }));
  }

  zet(root.getAttribute("data-theme") === "dark" ? "dark" : "light");

  document.addEventListener("click", function (e) {
    var knop = e.target.closest("[data-thema-knop]");
    if (!knop) return;
    var nieuw = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    try {
      localStorage.setItem("theme", nieuw);
    } catch (err) {
      /* opslag niet beschikbaar: alleen voor deze pagina */
    }
    zet(nieuw);
  });

  media.addEventListener("change", function (e) {
    if (!opgeslagen()) zet(e.matches ? "dark" : "light");
  });
})();
