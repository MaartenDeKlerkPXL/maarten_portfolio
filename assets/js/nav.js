/* Mobiel menu: volledig scherm met navigatie (geen pop-up).
   Sluiten met Esc of de knop; de focus blijft in het menu en gaat daarna
   terug naar de menuknop. */
(function () {
  "use strict";
  var menu = document.querySelector("[data-menu]");
  var open = document.querySelector("[data-menu-open]");
  if (!menu || !open) return;
  var sluit = menu.querySelector("[data-menu-sluit]");
  var achtergrond = [];

  function focusbaar() {
    return Array.prototype.filter.call(
      menu.querySelectorAll("a[href], button:not([disabled])"),
      function (el) {
        return el.offsetParent !== null;
      }
    );
  }

  function openen() {
    menu.hidden = false;
    open.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
    achtergrond = Array.prototype.filter.call(document.body.children, function (el) {
      return el !== menu && el.tagName !== "SCRIPT";
    });
    achtergrond.forEach(function (el) {
      el.setAttribute("inert", "");
    });
    (sluit || focusbaar()[0]).focus();
    document.addEventListener("keydown", toetsen);
  }

  function sluiten() {
    menu.hidden = true;
    open.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
    achtergrond.forEach(function (el) {
      el.removeAttribute("inert");
    });
    document.removeEventListener("keydown", toetsen);
    open.focus();
  }

  function toetsen(e) {
    if (e.key === "Escape") {
      e.preventDefault();
      sluiten();
      return;
    }
    if (e.key !== "Tab") return;
    var els = focusbaar();
    if (!els.length) return;
    var eerste = els[0];
    var laatste = els[els.length - 1];
    if (e.shiftKey && document.activeElement === eerste) {
      e.preventDefault();
      laatste.focus();
    } else if (!e.shiftKey && document.activeElement === laatste) {
      e.preventDefault();
      eerste.focus();
    }
  }

  open.addEventListener("click", openen);
  if (sluit) sluit.addEventListener("click", sluiten);
  window.matchMedia("(min-width: 768px)").addEventListener("change", function (e) {
    if (e.matches && !menu.hidden) sluiten();
  });
})();
