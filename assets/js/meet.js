/* Maatlabels die de echte, gerenderde maat tonen in plaats van een vast
   getal uit het ontwerp.
   <span data-maat="b" data-maat-van="#id"></span>   breedte
   <span data-maat="h" data-maat-van="#id"></span>   hoogte
   <span data-maat="bh" data-maat-van="#id"></span>  breedte × hoogte */
(function () {
  "use strict";
  var labels = document.querySelectorAll("[data-maat-van]");
  if (!labels.length) return;

  function zet() {
    for (var i = 0; i < labels.length; i++) {
      var l = labels[i];
      var doel = document.querySelector(l.getAttribute("data-maat-van"));
      if (!doel) continue;
      var r = doel.getBoundingClientRect();
      var b = Math.round(r.width);
      var h = Math.round(r.height);
      var soort = l.getAttribute("data-maat") || "b";
      l.textContent = soort === "h" ? String(h) : soort === "bh" ? b + " × " + h : String(b);
    }
  }

  var wacht = 0;
  window.addEventListener(
    "resize",
    function () {
      cancelAnimationFrame(wacht);
      wacht = requestAnimationFrame(zet);
    },
    { passive: true }
  );
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(zet);
  zet();
})();
