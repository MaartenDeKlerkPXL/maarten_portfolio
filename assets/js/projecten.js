/* Projecten
   1. Filters (aria-pressed) op de projectindex; het aantal wordt
      aangekondigd via de live region naast de kop.
   2. Voorbeeld dat de muis volgt en licht kantelt. Alleen bij een echte
      muis (hover + fijne aanwijzer); op touch opent een tik direct de case. */
(function () {
  "use strict";

  /* ---- Filters ---- */
  var knoppen = document.querySelectorAll("[data-filter]");
  var rijen = document.querySelectorAll("[data-index] > li");
  var aantal = document.querySelector("[data-aantal]");
  var leeg = document.querySelector("[data-leeg]");
  var EN = document.documentElement.lang === "en";

  function filter(type) {
    var zichtbaar = 0;
    for (var i = 0; i < rijen.length; i++) {
      var past = type === "alles" || rijen[i].getAttribute("data-type") === type;
      rijen[i].hidden = !past;
      if (past) zichtbaar++;
    }
    for (var k = 0; k < knoppen.length; k++) {
      knoppen[k].setAttribute("aria-pressed", String(knoppen[k].getAttribute("data-filter") === type));
    }
    if (aantal) aantal.textContent = zichtbaar + (zichtbaar === 1 ? " project" : EN ? " projects" : " projecten");
    if (leeg) leeg.hidden = zichtbaar > 0;
  }

  for (var i = 0; i < knoppen.length; i++) {
    knoppen[i].addEventListener("click", function () {
      filter(this.getAttribute("data-filter"));
    });
  }

  /* ---- Voorbeeld ---- */
  var kaart = document.querySelector("[data-voorbeeld-kaart]");
  if (!kaart) return;
  var mq = window.matchMedia("(hover: hover) and (pointer: fine)");
  var rustig = window.matchMedia("(prefers-reduced-motion: reduce)");
  var img = kaart.querySelector("img");
  var x = 0;
  var y = 0;
  var tx = 0;
  var ty = 0;
  var kanteling = 0;
  var actief = false;
  var loopt = false;

  function teken() {
    var volg = rustig.matches ? 1 : 0.2;
    var dx = tx - x;
    x += dx * volg;
    y += (ty - y) * volg;
    /* kantelen in de richting van de beweging, rustig terug naar 3° */
    var doel = rustig.matches ? 0 : Math.max(-8, Math.min(8, 3 + dx * 0.08));
    kanteling += (doel - kanteling) * 0.15;
    kaart.style.transform = "translate(" + (x + 6).toFixed(1) + "px," + (y - 46).toFixed(1) + "px) rotate(" + kanteling.toFixed(2) + "deg)";
    if (actief || Math.abs(dx) > 0.5) {
      requestAnimationFrame(teken);
    } else {
      loopt = false;
    }
  }

  function start() {
    if (!loopt) {
      loopt = true;
      requestAnimationFrame(teken);
    }
  }

  function toon(rij, e) {
    if (!mq.matches) return;
    var src = rij.getAttribute("data-voorbeeld");
    if (!src) return;
    if (img.getAttribute("src") !== src) img.setAttribute("src", src);
    kaart.classList.toggle("is-staand", rij.hasAttribute("data-voorbeeld-staand"));
    if (!actief) {
      x = tx = e.clientX;
      y = ty = e.clientY;
    }
    actief = true;
    kaart.classList.add("is-zichtbaar");
    start();
  }

  function verberg() {
    actief = false;
    kaart.classList.remove("is-zichtbaar");
  }

  for (var r = 0; r < rijen.length; r++) {
    rijen[r].addEventListener("mouseenter", function (e) {
      toon(this, e);
    });
    rijen[r].addEventListener("mousemove", function (e) {
      tx = e.clientX;
      ty = e.clientY;
      if (actief) start();
    });
    rijen[r].addEventListener("mouseleave", verberg);
  }
  window.addEventListener("scroll", verberg, { passive: true });
})();
