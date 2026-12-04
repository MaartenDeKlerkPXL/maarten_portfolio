/* Band-koppen
   - Meet de metrics van Archivo ExtraBold in de browser (x-hoogte, cap height,
     ascent, descent) en zet ze als custom properties op <html>. De banden en
     hulplijnen rekenen daarmee in CSS (in em), dus ze schalen vanzelf mee
     met clamp() en resize.
   - Zet per regel een decoratieve laag (aria-hidden) met band, lijnen en labels.
   - Lijnt de inkt van de eerste letter optisch uit op de marge.
   Opties op het kop-element:
     data-band          aanwezig = banden bouwen
     data-cap="eerste"  cap-lijn alleen op de eerste regel (standaard)
     data-cap="alle" | "geen"
     data-base="geen"   geen baseline-lijnen
     data-band-x="geen" geen gele band, alleen hulplijnen */
(function () {
  "use strict";
  var root = document.documentElement;
  var FONT = '"Archivo"';

  function laag(regel, metCap, metBase) {
    if (regel.querySelector(":scope > .band")) return;
    var b = document.createElement("span");
    b.className = "band";
    b.setAttribute("aria-hidden", "true");
    var html = '<span class="band__x"></span>';
    if (metCap) {
      html +=
        '<span class="band__lijn band__lijn--cap"></span>' +
        '<span class="band__label band__label--cap"><span>cap height</span></span>';
    }
    if (metBase) {
      html +=
        '<span class="band__lijn band__lijn--base"></span>' +
        '<span class="band__label band__label--base"><span>baseline</span></span>';
    }
    b.innerHTML = html;
    regel.appendChild(b);
  }

  function bouw() {
    var koppen = document.querySelectorAll("[data-band]");
    for (var i = 0; i < koppen.length; i++) {
      var kop = koppen[i];
      var cap = kop.getAttribute("data-cap") || "eerste";
      var metBase = kop.getAttribute("data-base") !== "geen";
      if (kop.getAttribute("data-band-x") === "geen") kop.classList.add("band-kop--geen-band");
      var regels = kop.querySelectorAll(".band-kop__regel");
      for (var r = 0; r < regels.length; r++) {
        laag(regels[r], cap === "alle" || (cap === "eerste" && r === 0), metBase);
      }
    }
  }

  function meet() {
    var c = document.createElement("canvas").getContext("2d");
    if (!c) return;
    c.font = "800 100px " + FONT;
    var x = c.measureText("x");
    var h = c.measureText("H");
    if (!x.actualBoundingBoxAscent || !h.actualBoundingBoxAscent) return;
    root.style.setProperty("--m-x", (x.actualBoundingBoxAscent / 100).toFixed(4));
    root.style.setProperty("--m-cap", (h.actualBoundingBoxAscent / 100).toFixed(4));
    if (h.fontBoundingBoxAscent && h.fontBoundingBoxDescent) {
      root.style.setProperty("--m-asc", (h.fontBoundingBoxAscent / 100).toFixed(4));
      root.style.setProperty("--m-desc", (h.fontBoundingBoxDescent / 100).toFixed(4));
    }

    /* Optische uitlijning: de inkt van de eerste letter op de marge */
    var teksten = document.querySelectorAll("[data-band] .band-kop__tekst, [data-optisch]");
    for (var i = 0; i < teksten.length; i++) {
      var el = teksten[i];
      var eerste = (el.textContent || "").trim().charAt(0);
      if (!eerste) continue;
      var m = c.measureText(eerste);
      /* actualBoundingBoxLeft is negatief als de inkt rechts van de oorsprong begint */
      var verschuif = m.actualBoundingBoxLeft / 100;
      el.style.setProperty("--optisch", verschuif.toFixed(4) + "em");
    }
  }

  /* Elke laag precies over de volle viewportbreedte, labels op de
     rechterrand van de content (.wrap). Bij resize opnieuw. */
  function plaats() {
    var vw = root.clientWidth;
    var lagen = document.querySelectorAll(".band");
    for (var i = 0; i < lagen.length; i++) {
      var laag = lagen[i];
      var ouder = laag.parentElement.getBoundingClientRect();
      var wrap = laag.closest(".wrap");
      var rechts = wrap ? vw - wrap.getBoundingClientRect().right : 0;
      laag.style.setProperty("--bx", -ouder.left + "px");
      laag.style.setProperty("--bw", vw + "px");
      laag.style.setProperty("--lr", rechts + "px");
    }
  }

  var wacht = 0;
  function opResize() {
    cancelAnimationFrame(wacht);
    wacht = requestAnimationFrame(plaats);
  }

  bouw();
  plaats();
  window.addEventListener("resize", opResize, { passive: true });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(plaats);
  if (document.fonts && document.fonts.load) {
    document.fonts.load("800 100px " + FONT).then(meet, meet);
  } else {
    meet();
  }
})();
