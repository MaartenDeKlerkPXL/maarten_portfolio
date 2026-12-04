/* 3D-laptop in de BrightNews-sectie (Home).
   Hergebruikt het MacBook-model (assets/mac-noUv.glb) van de vorige site.
   - Three.js wordt pas geladen als de sectie in de buurt komt.
   - De animatie hangt aan de scroll en start als de sectie voor 30% in beeld is:
       0%   dicht, buiten beeld rechtsboven
       45%  draait in en klapt open
       100% staat recht, het scherm toont BrightNews (textuur)
   - Reduced motion of geen WebGL: alleen de statische poster (eindbeeld).
   - De canvas blijft binnen de gestippelde animatieruimte (geen layout shift).
   Debug: ?laptop=eind zet de laptop direct in de eindstand. */
(function () {
  "use strict";
  var box = document.querySelector("[data-laptop]");
  if (!box) return;
  var canvas = box.querySelector(".laptop__canvas");
  var stage = box.querySelector(".laptop__stage");
  var sectie = box.closest("section") || box;
  var EIND = /[?&]laptop=eind\b/.test(location.search);
  var REDUCE = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var VENDOR = "/assets/vendor/three/";

  function zetVoortgang(p) {
    box.style.setProperty("--p", p.toFixed(3));
    box.style.setProperty("--gloed", Math.max(0, (p - 0.6) / 0.4).toFixed(3));
  }

  if (REDUCE && !EIND) {
    zetVoortgang(1);
    return;
  }
  if (!webgl()) {
    zetVoortgang(1);
    return;
  }

  function webgl() {
    try {
      var c = document.createElement("canvas");
      return !!(window.WebGLRenderingContext && (c.getContext("webgl") || c.getContext("experimental-webgl")));
    } catch (e) {
      return false;
    }
  }

  function laadScript(src) {
    return new Promise(function (ok, fout) {
      var s = document.createElement("script");
      s.src = src;
      s.async = false;
      s.onload = ok;
      s.onerror = fout;
      document.head.appendChild(s);
    });
  }

  /* Voortgang 0..1: begint als 30% van de animatieruimte in beeld is,
     eindigt als het midden van de ruimte het midden van het scherm bereikt. */
  function voortgang() {
    if (EIND) return 1;
    var r = box.getBoundingClientRect();
    var vh = window.innerHeight;
    var start = vh - Math.min(r.height, vh) * 0.3;
    var eind = vh / 2 - r.height / 2;
    if (eind >= start) eind = start - 1;
    var p = (start - r.top) / (start - eind);
    return p < 0 ? 0 : p > 1 ? 1 : p;
  }

  zetVoortgang(EIND ? 1 : 0);

  var gestart = false;
  var io = new IntersectionObserver(
    function (items) {
      if (gestart || !items[0].isIntersecting) return;
      gestart = true;
      io.disconnect();
      laadScript(VENDOR + "three.min.js")
        .then(function () {
          return Promise.all([laadScript(VENDOR + "GLTFLoader.js"), laadScript(VENDOR + "RoomEnvironment.js")]);
        })
        .then(start)
        .catch(function () {
          zetVoortgang(1);
        });
    },
    { rootMargin: "800px 0px" }
  );
  io.observe(sectie);

  function start() {
    var THREE = window.THREE;
    if (!THREE || !THREE.GLTFLoader) return;

    function lerp(a, b, t) {
      return a + (b - a) * t;
    }
    function glad(t) {
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      return t * t * (3 - 2 * t);
    }
    function donker() {
      return document.documentElement.getAttribute("data-theme") === "dark";
    }

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(34, 1, 1, 500);
    camera.position.set(0, 6, 72);
    camera.lookAt(0, 0, 0);

    var renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true, preserveDrawingBuffer: EIND });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.outputEncoding = THREE.sRGBEncoding;

    function pasAan() {
      var w = stage.clientWidth;
      var h = stage.clientHeight;
      if (w < 1 || h < 1) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      /* Staande ruimte: op breedte passen, net als de vierkante poster
         met object-fit: contain, zodat de overgang niet verspringt */
      camera.position.z = camera.aspect < 1 ? 72 / camera.aspect : 72;
      camera.updateProjectionMatrix();
      teken = true;
    }

    scene.add(new THREE.AmbientLight(0xffffff, 0.45));
    var key = new THREE.DirectionalLight(0xffffff, 1.8);
    key.position.set(6, 14, 10);
    scene.add(key);
    var fill = new THREE.DirectionalLight(0xfff1cc, 0.6);
    fill.position.set(-8, 4, 4);
    scene.add(fill);

    if (THREE.RoomEnvironment && THREE.PMREMGenerator) {
      try {
        var pmrem = new THREE.PMREMGenerator(renderer);
        scene.environment = pmrem.fromScene(new THREE.RoomEnvironment(), 0.04).texture;
        pmrem.dispose();
      } catch (e) {
        /* zonder env map: alleen directe lichten */
      }
    }

    var KLEUR = {
      licht: { body: 0xb9bcb7, rough: 0.2, metal: 0.85, inner: 0x1c1f1c, keys: 0x2a2d2a, logo: 0x186f49 },
      donker: { body: 0x2a2b2a, rough: 0.18, metal: 0.9, inner: 0x0c0d0d, keys: 0x111212, logo: 0x5cc08f },
    };
    function palet() {
      return donker() ? KLEUR.donker : KLEUR.licht;
    }
    var p0 = palet();
    var bodyMat = new THREE.MeshPhysicalMaterial({ color: p0.body, roughness: p0.rough, metalness: p0.metal, clearcoat: 0.3, clearcoatRoughness: 0.15, envMapIntensity: 1.2 });
    var innerMat = new THREE.MeshStandardMaterial({ color: p0.inner, roughness: 0.8, metalness: 0.6 });
    var keysMat = new THREE.MeshStandardMaterial({ color: p0.keys, roughness: 0.75, metalness: 0.7 });
    var logoMat = new THREE.MeshStandardMaterial({ color: p0.logo, metalness: 0.3, roughness: 0.3 });
    var camMat = new THREE.MeshStandardMaterial({ color: 0x060806 });
    var screenMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, side: THREE.BackSide });
    screenMat.toneMapped = false;

    document.addEventListener("thema:wissel", function () {
      var p = palet();
      bodyMat.color.setHex(p.body);
      bodyMat.roughness = p.rough;
      bodyMat.metalness = p.metal;
      innerMat.color.setHex(p.inner);
      keysMat.color.setHex(p.keys);
      logoMat.color.setHex(p.logo);
      teken = true;
    });

    var mac = new THREE.Group();
    var deksel = new THREE.Group();
    var onder = new THREE.Group();
    mac.add(deksel);
    mac.add(onder);
    mac.scale.setScalar(0.9);
    scene.add(mac);

    /* Standen. Deksel: 0.5π = dicht, -0.2π = open. */
    var S0 = { x: 30, y: 30, rotX: 0.5 * Math.PI, rotY: -0.55 * Math.PI, rotZ: 0.25, lid: 0.5 * Math.PI, scherm: 0 };
    var S45 = { x: 10, y: 6, rotX: 0.22 * Math.PI, rotY: -0.28 * Math.PI, rotZ: 0.08, lid: 0.12 * Math.PI, scherm: 0.15 };
    var S100 = { x: 0, y: -4, rotX: 0.07 * Math.PI, rotY: 0, rotZ: 0, lid: -0.2 * Math.PI, scherm: 1 };
    var KEYS = ["x", "y", "rotX", "rotY", "rotZ", "lid", "scherm"];

    function doel(p) {
      var uit = {};
      var a, b, t;
      if (p < 0.45) {
        a = S0;
        b = S45;
        t = glad(p / 0.45);
      } else {
        a = S45;
        b = S100;
        t = glad((p - 0.45) / 0.55);
      }
      for (var i = 0; i < KEYS.length; i++) uit[KEYS[i]] = lerp(a[KEYS[i]], b[KEYS[i]], t);
      return uit;
    }

    var staat = doel(voortgang());
    var teken = true;
    var geladen = false;

    function pas(s) {
      mac.position.set(s.x, s.y, 0);
      mac.rotation.set(s.rotX, s.rotY, s.rotZ);
      deksel.rotation.x = s.lid;
      screenMat.opacity = s.scherm;
    }

    new THREE.GLTFLoader().load("/assets/mac-noUv.glb", function (glb) {
      glb.scene.children.slice().forEach(function (child) {
        if (child.name === "_top") {
          deksel.add(child);
          child.children.forEach(function (m) {
            if (m.name === "lid") m.material = bodyMat;
            else if (m.name === "logo") m.material = logoMat;
            else if (m.name === "screen-frame") m.material = innerMat;
            else if (m.name === "camera") m.material = camMat;
          });
        } else if (child.name === "_bottom") {
          onder.add(child);
          child.children.forEach(function (m) {
            if (m.name === "base") m.material = bodyMat;
            else if (m.name === "keyboard") m.material = keysMat;
            else m.material = innerMat;
          });
        }
      });

      var scherm = new THREE.Mesh(new THREE.PlaneGeometry(29.4, 20), screenMat);
      scherm.position.set(0, 10.5, -0.11);
      scherm.rotation.set(Math.PI, 0, 0);
      deksel.add(scherm);

      var tl = new THREE.TextureLoader();
      tl.load("/assets/img/laptop-scherm-brightnews.jpg", function (tex) {
        tex.flipY = false;
        tex.encoding = THREE.sRGBEncoding;
        tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
        screenMat.map = tex;
        screenMat.needsUpdate = true;
        teken = true;
      });
      tl.load("/assets/keyboard-overlay.png", function (kTex) {
        var overlay = new THREE.Mesh(
          new THREE.PlaneGeometry(27.7, 11.6),
          new THREE.MeshBasicMaterial({ alphaMap: kTex, transparent: true, color: 0x9a9d98, opacity: 0.3 })
        );
        overlay.rotation.set(-0.5 * Math.PI, 0, 0);
        overlay.position.set(0, 0.045, 7.21);
        onder.add(overlay);
        teken = true;
      });

      geladen = true;
      pasAan();
      staat = doel(voortgang());
      pas(staat);
      renderer.render(scene, camera);
      box.classList.add("is-3d");
      lus();
    });

    var zichtbaar = true;
    new IntersectionObserver(function (items) {
      zichtbaar = items[0].isIntersecting;
      if (zichtbaar) lus();
    }).observe(box);

    var bezig = false;
    function lus() {
      if (bezig || !geladen) return;
      bezig = true;
      requestAnimationFrame(frame);
    }

    function frame() {
      bezig = false;
      if (!zichtbaar) return;
      var p = voortgang();
      zetVoortgang(p);
      var d = doel(p);
      var beweegt = false;
      for (var i = 0; i < KEYS.length; i++) {
        var k = KEYS[i];
        var verschil = d[k] - staat[k];
        if (Math.abs(verschil) > 0.0005) {
          staat[k] += verschil * 0.14;
          beweegt = true;
        } else {
          staat[k] = d[k];
        }
      }
      if (beweegt || teken) {
        pas(staat);
        renderer.render(scene, camera);
        teken = false;
      }
      lus();
    }

    window.addEventListener("resize", pasAan, { passive: true });
    pasAan();
  }
})();
