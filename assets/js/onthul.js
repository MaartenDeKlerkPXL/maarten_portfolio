/* Eén animatiemoment per sectie: zet .is-zichtbaar op [data-onthul] zodra
   het element voor een kwart in beeld is. De CSS bepaalt wat er beweegt
   (200-320 ms, ease-out). Bij reduced motion staat alles direct goed. */
(function () {
  "use strict";
  var items = document.querySelectorAll("[data-onthul]");
  if (!items.length) return;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !("IntersectionObserver" in window)) {
    for (var i = 0; i < items.length; i++) items[i].classList.add("is-zichtbaar");
    return;
  }
  var io = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add("is-zichtbaar");
        io.unobserve(e.target);
      });
    },
    { threshold: 0.25 }
  );
  for (var j = 0; j < items.length; j++) io.observe(items[j]);
})();
