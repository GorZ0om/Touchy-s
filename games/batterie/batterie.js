// Batterie spatiale : mode Libre (taper sur les fûts) et mode Rythme (écouter une suite de coups puis la refaire, niveaux croissants).
(function () {
  var ctx = null;
  function ac() { if (!ctx) { var A = window.AudioContext || window.webkitAudioContext; if (A) ctx = new A(); } return ctx; }
  function bruit(t, duree, vol, type, freq) {
    var c = ctx, n = Math.floor(c.sampleRate * duree), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    var s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = b; f.type = type; f.frequency.value = freq;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + duree);
    s.connect(f); f.connect(g); g.connect(c.destination); s.start(t);
  }
  function ton(t, f1, f2, duree, vol, type) {
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || "sine"; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + duree);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + duree);
    o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + duree);
  }
  // Fûts : position (x, y en % de l'aire), diamètre, couleur, son
  var PADS = [
    { n: "Crash", ic: "🌟", x: 14, y: 22, t: 190, c: "#ffb300", son: function (t) { bruit(t, 1.4, 0.35, "highpass", 5000); } },
    { n: "Charley", ic: "☄️", x: 86, y: 22, t: 170, c: "#26c6da", son: function (t) { bruit(t, 0.09, 0.4, "highpass", 7000); } },
    { n: "Tom", ic: "🌙", x: 38, y: 26, t: 160, c: "#ab47bc", son: function (t) { ton(t, 260, 140, 0.35, 0.7); } },
    { n: "Tom 2", ic: "🌍", x: 62, y: 26, t: 170, c: "#5c6bc0", son: function (t) { ton(t, 180, 95, 0.45, 0.7); } },
    { n: "Caisse", ic: "⚡", x: 24, y: 68, t: 190, c: "#ec407a", son: function (t) { bruit(t, 0.22, 0.5, "bandpass", 2200); ton(t, 220, 160, 0.1, 0.4, "triangle"); } },
    { n: "Grosse caisse", ic: "🚀", x: 54, y: 66, t: 240, c: "#e53935", son: function (t) { ton(t, 150, 40, 0.4, 1); } },
    { n: "Tom basse", ic: "👽", x: 83, y: 68, t: 180, c: "#43a047", son: function (t) { ton(t, 120, 60, 0.6, 0.8); } }
  ];
  var aire = document.getElementById("aire"), msg = document.getElementById("message"), els = [], i;
  for (i = 0; i < PADS.length; i++) (function (k) {
    var p = PADS[k], d = document.createElement("div");
    d.className = "pad"; d.innerHTML = p.ic + "<span>" + p.n + "</span>";
    d.style.width = d.style.height = p.t + "px"; d.style.lineHeight = (p.t - 30) + "px";
    d.style.background = "radial-gradient(circle at 35% 30%, #fff, " + p.c + " 45%, " + p.c + ")";
    function frappe(ev) { ev.preventDefault(); taper(k); }
    if (window.PointerEvent) d.addEventListener("pointerdown", frappe);
    else { d.addEventListener("touchstart", frappe); d.addEventListener("mousedown", frappe); }
    aire.appendChild(d); els.push(d);
  })(i);
  function placer() {
    var L = aire.clientWidth, H = aire.clientHeight;
    for (var k = 0; k < PADS.length; k++) { els[k].style.left = (PADS[k].x * L / 100 - PADS[k].t / 2) + "px"; els[k].style.top = (PADS[k].y * H / 100 - PADS[k].t / 2) + "px"; }
  }
  function jouer(k, classe) {
    var c = ac(); if (c) PADS[k].son(c.currentTime);
    var e = els[k]; e.className = "pad " + classe;
    clearTimeout(e.tm); e.tm = setTimeout(function () { e.className = "pad"; }, classe === "montre" ? 300 : 120);
  }
  // ----- Mode Rythme -----
  var enRythme = false, suite = [], pos = 0, ecoute = false, bonnes = 0, BUT = 3, niveau = 0;
  // Niveaux : longueur, fûts utilisés, vitesse (ms entre coups)
  var NIV = [[2, [4, 5, 1], 650], [3, [4, 5, 1], 600], [4, [4, 5, 1, 2], 560], [4, [0, 1, 2, 3, 4, 5, 6], 520], [5, [0, 1, 2, 3, 4, 5, 6], 480], [6, [0, 1, 2, 3, 4, 5, 6], 440], [7, [0, 1, 2, 3, 4, 5, 6], 400], [8, [0, 1, 2, 3, 4, 5, 6], 360], [10, [0, 1, 2, 3, 4, 5, 6], 320]];
  var prog = null;
  function etoiles() { var s = ""; if (enRythme) for (var k = 0; k < BUT; k++) s += k < bonnes ? "⭐" : "☆"; document.getElementById("etoiles").innerHTML = s; }
  function nouvelle() { var n = NIV[niveau]; suite = []; for (var k = 0; k < n[0]; k++) suite.push(n[1][Math.floor(Math.random() * n[1].length)]); montrer(); }
  function montrer() {
    ecoute = true; pos = 0; msg.innerHTML = "👂 Écoute...";
    var k = 0, v = NIV[niveau][2];
    function suivant() {
      if (!enRythme) return;
      if (k < suite.length) { jouer(suite[k], "montre"); k++; setTimeout(suivant, v); }
      else { ecoute = false; msg.innerHTML = "👉 À toi !"; }
    }
    setTimeout(suivant, 700);
  }
  function taper(k) {
    jouer(k, "frappe");
    if (!enRythme || ecoute) return;
    if (k !== suite[pos]) {
      ecoute = true; msg.innerHTML = "Oups ! On réécoute"; Touchy.note(150, 0.35, "square", 0.12);
      setTimeout(montrer, 900); return;
    }
    pos++;
    if (pos === suite.length) {
      ecoute = true; bonnes++; etoiles(); msg.innerHTML = "Bravo ! 🎉";
      if (bonnes >= BUT) setTimeout(function () { prog.gagne("Super batteur ! 🎵"); }, 700);
      else setTimeout(nouvelle, 1200);
    }
  }
  function mode(r) {
    enRythme = r; document.body.className = "jeu-page" + (r ? " en-rythme" : "");
    document.getElementById("libre").className = "rond mode" + (r ? "" : " choisi");
    document.getElementById("rythme").className = "rond mode" + (r ? " choisi" : "");
    msg.innerHTML = ""; Touchy.bip(880);
    if (r) { if (!prog) prog = Touchy.progression("batterie_niveau", NIV.length, function (n) { niveau = n; bonnes = 0; etoiles(); if (enRythme) nouvelle(); }); else prog.recharger(); }
    etoiles();
  }
  document.getElementById("libre").addEventListener("click", function () { mode(false); });
  document.getElementById("rythme").addEventListener("click", function () { mode(true); });
  document.getElementById("rejouer").addEventListener("click", function () { Touchy.bip(880); if (prog) prog.recharger(); });
  document.getElementById("maison").addEventListener("click", function () { enRythme = false; Touchy.accueil(); });
  window.addEventListener("resize", placer);
  placer();
})();
