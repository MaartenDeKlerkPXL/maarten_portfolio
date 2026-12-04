/* "Waar ik mee werk": blijft staan terwijl je ongeveer drie schermhoogtes
   scrolt; de tegels wisselen per stap. Geen scroll-jacking: position: sticky
   plus de scrollvoortgang. Bij reduced motion of op kleine schermen staan
   alle groepen gewoon onder elkaar (dan doet dit script niets). */
(function () {
  "use strict";
  var sectie = document.querySelector("[data-tools]");
  if (!sectie) return;
  var baan = sectie.querySelector(".tools__baan");
  var stappen = sectie.querySelectorAll(".tools__stappen li");
  var groepen = sectie.querySelectorAll(".tools__groep");
  var mq = window.matchMedia("(min-width: 1024px) and (prefers-reduced-motion: no-preference)");
  var huidig = -1;
  var gepland = false;

  function zet(stap) {
    if (stap === huidig) return;
    huidig = stap;
    for (var i = 0; i < groepen.length; i++) {
      var actief = i === stap;
      groepen[i].classList.toggle("is-actief", actief);
      if (stappen[i]) stappen[i].classList.toggle("is-actief", actief);
    }
  }

  function meet() {
    gepland = false;
    var r = baan.getBoundingClientRect();
    var bereik = r.height - window.innerHeight;
    var p = bereik > 0 ? Math.min(1, Math.max(0, -r.top / bereik)) : 0;
    zet(p < 1 / 3 ? 0 : p < 2 / 3 ? 1 : 2);
  }

  function opScroll() {
    if (gepland) return;
    gepland = true;
    requestAnimationFrame(meet);
  }

  function stand() {
    if (mq.matches) {
      sectie.classList.add("is-sticky");
      window.addEventListener("scroll", opScroll, { passive: true });
      window.addEventListener("resize", opScroll, { passive: true });
      huidig = -1;
      meet();
    } else {
      sectie.classList.remove("is-sticky");
      window.removeEventListener("scroll", opScroll);
      window.removeEventListener("resize", opScroll);
      for (var i = 0; i < groepen.length; i++) groepen[i].classList.remove("is-actief");
      huidig = -1;
    }
  }

  mq.addEventListener("change", stand);
  stand();
})();
