/* Inhoudsopgave met scrollspy (Privacy)
   Zet aria-current="location" op de link van het artikel dat nu bovenaan
   het leesgebied staat. De inhoudsopgave zelf blijft sticky via CSS. */
(function () {
  "use strict";
  var nav = document.querySelector("[data-inhoud]");
  if (!nav || !("IntersectionObserver" in window)) return;
  var links = Array.prototype.slice.call(nav.querySelectorAll('a[href^="#"]'));
  var artikelen = links
    .map(function (a) {
      return document.getElementById(a.getAttribute("href").slice(1));
    })
    .filter(Boolean);
  var zichtbaar = {};

  function zet(id) {
    links.forEach(function (a) {
      if (a.getAttribute("href") === "#" + id) a.setAttribute("aria-current", "location");
      else a.removeAttribute("aria-current");
    });
  }

  function kies() {
    /* Het eerste artikel (in documentvolgorde) dat in de leesband staat */
    for (var i = 0; i < artikelen.length; i++) {
      if (zichtbaar[artikelen[i].id]) return zet(artikelen[i].id);
    }
  }

  var io = new IntersectionObserver(
    function (items) {
      items.forEach(function (item) {
        zichtbaar[item.target.id] = item.isIntersecting;
      });
      kies();
    },
    /* Leesband: van 20% tot 45% van de schermhoogte */
    { rootMargin: "-20% 0px -55% 0px" }
  );
  artikelen.forEach(function (el) {
    io.observe(el);
  });

  /* Onderaan de pagina: het laatste artikel actief, ook als het kort is */
  window.addEventListener(
    "scroll",
    function () {
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
        zet(artikelen[artikelen.length - 1].id);
      }
    },
    { passive: true }
  );

  zet(artikelen[0].id);
})();
