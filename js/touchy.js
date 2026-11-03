// Commun à toutes les pages : bloque zoom, menu clic droit, sélection ; sons ; glisser-déposer ; écran "Bravo".
(function () {
  function stop(e) { e.preventDefault(); }
  document.addEventListener("contextmenu", stop);
  document.addEventListener("gesturestart", stop);
  document.addEventListener("dragstart", stop);
  document.addEventListener("touchmove", function (e) { if (e.touches && e.touches.length > 1) e.preventDefault(); }, { passive: false });

  var ctx = null;
  function note(freq, duree, type, volume) {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!ctx) ctx = new AC();
      var o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
      duree = duree || 0.25;
      o.frequency.value = freq || 660; o.type = type || "sine";
      g.gain.setValueAtTime(volume || 0.25, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + duree);
      o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + duree);
    } catch (e) {}
  }

  // Glisser un élément au doigt ou à la souris. f = { debut(x,y), bouge(x,y), fin(x,y) } en coordonnées écran.
  function glisser(el, f) {
    var actif = null;
    function d(x, y, id) { if (actif !== null) return false; actif = id; if (f.debut) f.debut(x, y); return true; }
    function b(x, y, id) { if (actif === id && f.bouge) f.bouge(x, y); }
    function e(x, y, id) { if (actif !== id) return; actif = null; if (f.fin) f.fin(x, y); }
    if (window.PointerEvent) {
      el.addEventListener("pointerdown", function (ev) { ev.preventDefault(); if (d(ev.clientX, ev.clientY, ev.pointerId)) try { el.setPointerCapture(ev.pointerId); } catch (x) {} });
      el.addEventListener("pointermove", function (ev) { b(ev.clientX, ev.clientY, ev.pointerId); });
      el.addEventListener("pointerup", function (ev) { e(ev.clientX, ev.clientY, ev.pointerId); });
      el.addEventListener("pointercancel", function (ev) { e(ev.clientX, ev.clientY, ev.pointerId); });
    } else {
      el.addEventListener("touchstart", function (ev) { ev.preventDefault(); var t = ev.changedTouches[0]; d(t.clientX, t.clientY, t.identifier); });
      el.addEventListener("touchmove", function (ev) { ev.preventDefault(); for (var i = 0; i < ev.changedTouches.length; i++) { var t = ev.changedTouches[i]; b(t.clientX, t.clientY, t.identifier); } });
      el.addEventListener("touchend", function (ev) { for (var i = 0; i < ev.changedTouches.length; i++) { var t = ev.changedTouches[i]; e(t.clientX, t.clientY, t.identifier); } });
      el.addEventListener("mousedown", function (ev) {
        if (!d(ev.clientX, ev.clientY, "m")) return;
        function mv(x) { b(x.clientX, x.clientY, "m"); }
        function up(x) { window.removeEventListener("mousemove", mv); window.removeEventListener("mouseup", up); e(x.clientX, x.clientY, "m"); }
        window.addEventListener("mousemove", mv); window.addEventListener("mouseup", up);
      });
    }
  }

  // Écran de victoire commun
  function bravo(texte, bouton, suite) {
    var o = document.createElement("div");
    o.className = "bravo";
    o.innerHTML = '<p>' + texte + '</p><button class="gros c2">' + (bouton || "Rejouer &#8635;") + '</button>';
    document.body.appendChild(o);
    note(523); setTimeout(function () { note(659); }, 150); setTimeout(function () { note(784); }, 300); setTimeout(function () { note(1047, 0.5); }, 450);
    o.getElementsByTagName("button")[0].addEventListener("click", function () { document.body.removeChild(o); note(880); if (suite) suite(); });
  }

  function melanger(t) { for (var i = t.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = t[i]; t[i] = t[j]; t[j] = x; } return t; }

  // Progression par niveaux : mémorise le niveau, affiche "Niveau n/N" dans #niv, gère le bouton ⏮ (#zero) avec confirmation.
  function progression(cle, total, charger) {
    var p = { n: 0, total: total };
    try { p.n = Math.min(total - 1, +localStorage.getItem(cle) || 0); } catch (e) {}
    function maj() {
      try { localStorage.setItem(cle, p.n); } catch (e) {}
      var el = document.getElementById("niv"); if (el) el.innerHTML = "Niveau " + (p.n + 1) + "/" + total;
      charger(p.n);
    }
    p.recharger = maj;
    p.dernier = function () { return p.n === total - 1; };
    p.suivant = function () { if (p.n < total - 1) p.n++; maj(); };
    p.aller = function (n) { p.n = n; maj(); };
    // Fin de niveau gagné : écran Bravo puis niveau suivant
    p.gagne = function (texte) {
      if (p.dernier()) bravo((texte || "Bravo !") + "<br><span style='font-size:30px'>Tu as fini tous les niveaux ! \uD83C\uDFC6</span>", "Rejouer \u21BB", maj);
      else bravo(texte || "Bravo ! \uD83C\uDF89", "Niveau " + (p.n + 2) + " \u27A4", p.suivant);
    };
    var z = document.getElementById("zero");
    if (z) z.addEventListener("click", function () {
      note(440);
      var o = document.createElement("div"); o.className = "bravo";
      o.innerHTML = '<p>Recommencer au niveau 1 ?</p><button class="gros c1">Non</button><button class="gros c2">Oui, au d\u00e9but</button>';
      document.body.appendChild(o);
      var b = o.getElementsByTagName("button");
      b[0].addEventListener("click", function () { document.body.removeChild(o); note(880); });
      b[1].addEventListener("click", function () { document.body.removeChild(o); note(880); p.n = 0; maj(); });
    });
    setTimeout(maj, 0);
    return p;
  }

  window.Touchy = {
    progression: progression,
    bip: function (freq) { note(freq); },
    note: note,
    glisser: glisser,
    bravo: bravo,
    melanger: melanger,
    accueil: function (racine) { window.location.href = (racine || "../../") + "index.html"; }
  };
})();
