/* Contactformulier (invulzin)
   - Valideert bij blur (zodra een veld is aangeraakt) en bij verzenden:
     aria-invalid op het veld, de melding hangt eraan via aria-describedby.
   - Verstuurt via FormSubmit (AJAX), net als de vorige site. Zonder
     JavaScript post het formulier gewoon naar FormSubmit.
   - Gelukt: het formulier maakt plaats voor het statuspaneel, dat focus krijgt.
   - Mislukt: melding met een mailto-link (opgebouwd zonder innerHTML).
   - Honeypot (_honey) gevuld: doen alsof het gelukt is, niets versturen. */
(function () {
  "use strict";
  var form = document.querySelector("[data-formulier]");
  if (!form) return;
  var paneel = document.querySelector("[data-verzonden]");
  var melding = form.querySelector("[data-melding]");
  var knop = form.querySelector('button[type="submit"]');
  var MAIL = "maartendeklerk2002@gmail.com";
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  var regels = {
    naam: function (v) {
      return v.trim().length > 0;
    },
    email: function (v) {
      return EMAIL_RE.test(v.trim());
    },
  };

  function fout(veld) {
    return document.getElementById(veld.id + "-fout");
  }

  function controleer(veld) {
    var regel = regels[veld.name];
    if (!regel) return true;
    var ok = regel(veld.value);
    var f = fout(veld);
    if (ok) veld.removeAttribute("aria-invalid");
    else veld.setAttribute("aria-invalid", "true");
    if (f) f.hidden = ok;
    return ok;
  }

  Object.keys(regels).forEach(function (naam) {
    var veld = form.elements[naam];
    if (!veld) return;
    var aangeraakt = false;
    veld.addEventListener("input", function () {
      aangeraakt = true;
      /* Al fout? Dan meteen weer goedkeuren zodra het klopt. */
      if (veld.getAttribute("aria-invalid") === "true") controleer(veld);
    });
    veld.addEventListener("blur", function () {
      if (aangeraakt || veld.getAttribute("aria-invalid") === "true") controleer(veld);
    });
  });

  /* Keuzevelden: grijs tot er bewust gekozen is */
  var keuzes = form.querySelectorAll("[data-keuze]");
  for (var i = 0; i < keuzes.length; i++) {
    keuzes[i].addEventListener("change", function (e) {
      e.target.classList.add("is-gekozen");
    });
  }

  function toonMelding() {
    melding.textContent = "";
    var en = document.documentElement.lang === "en";
    melding.appendChild(
      document.createTextNode(en ? "Sending didn't work. Feel free to email me directly at " : "Versturen lukte niet. Mail me gerust rechtstreeks op ")
    );
    var a = document.createElement("a");
    a.href = "mailto:" + MAIL;
    a.textContent = MAIL;
    melding.appendChild(a);
    melding.appendChild(document.createTextNode("."));
    melding.hidden = false;
  }

  function gelukt() {
    form.reset();
    for (var k = 0; k < keuzes.length; k++) keuzes[k].classList.remove("is-gekozen");
    form.hidden = true;
    paneel.hidden = false;
    paneel.focus();
  }

  var bezig = false;
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (bezig) return;
    melding.hidden = true;

    var eersteFout = null;
    Object.keys(regels).forEach(function (naam) {
      var veld = form.elements[naam];
      if (veld && !controleer(veld) && !eersteFout) eersteFout = veld;
    });
    if (eersteFout) {
      eersteFout.focus();
      return;
    }

    if (form.elements._honey && form.elements._honey.value) {
      gelukt();
      return;
    }

    var data = new FormData(form);
    var onderwerp = form.elements.onderwerp ? form.elements.onderwerp.value : "";
    data.set("_subject", "Portfolio: " + onderwerp);
    data.delete("_next"); /* alleen voor verzenden zonder JS */
    data.set("_replyto", form.elements.email.value.trim());

    bezig = true;
    knop.setAttribute("aria-busy", "true");
    fetch(form.getAttribute("data-endpoint"), {
      method: "POST",
      headers: { Accept: "application/json" },
      body: data,
    })
      .then(function (res) {
        return res
          .json()
          .catch(function () {
            return {};
          })
          .then(function (json) {
            return res.ok && (json.success === true || json.success === "true");
          });
      })
      .catch(function () {
        return false;
      })
      .then(function (ok) {
        bezig = false;
        knop.removeAttribute("aria-busy");
        if (ok) gelukt();
        else toonMelding();
      });
  });
})();
