// Construis ta fusée : choisir le nez, le corps, la couleur, le motif, les ailerons et le pilote, puis décollage !
(function () {
  var COUL = ["#e53935", "#fb8c00", "#fdd835", "#43a047", "#1e88e5", "#8e24aa", "#ec407a", "#eceff1"];
  var PILOTES = ["👽", "🐱", "🐶", "🐵", "👾", "🐧", "🐸", "🐯"];
  var s = { nez: 0, corps: 0, coul: 0, coul2: 4, motif: 0, ailes: 0, pilote: 0 };
  var ONGLETS = [
    { ic: "▲", k: "nez", n: 3 }, { ic: "▮", k: "corps", n: 3 }, { ic: "🎨", k: "coul", n: 8 },
    { ic: "🖌️", k: "coul2", n: 8 }, { ic: "✨", k: "motif", n: 5 }, { ic: "◢", k: "ailes", n: 3 }, { ic: "👽", k: "pilote", n: 8 }
  ];
  var onglet = 0, uid = 0;
  function dessin(e, t, flamme) {
    var id = "c" + (uid++), w = [70, 92, 56][e.corps], g = 100 - w / 2, d = 100 + w / 2, c1 = COUL[e.coul], c2 = COUL[e.coul2], h = '';
    h += '<svg viewBox="0 0 200 360" width="' + Math.round(t * 200 / 360) + '" height="' + t + '">';
    h += '<defs><clipPath id="' + id + '"><rect x="' + g + '" y="110" width="' + w + '" height="160" rx="10"/></clipPath></defs>';
    if (flamme) h += '<path d="M' + (g + 10) + ' 292 Q100 ' + (360 + Math.random() * 20) + ' ' + (d - 10) + ' 292 Z" fill="#ff9800"/><path d="M' + (g + 20) + ' 292 Q100 ' + (330 + Math.random() * 15) + ' ' + (d - 20) + ' 292 Z" fill="#ffeb3b"/>';
    // Ailerons
    var A = [
      function (x, sgn) { return 'M' + x + ' 200 L' + (x + sgn * 45) + ' 285 L' + x + ' 270 Z'; },
      function (x, sgn) { return 'M' + x + ' 190 Q' + (x + sgn * 60) + ' 210 ' + (x + sgn * 50) + ' 290 Q' + (x + sgn * 20) + ' 270 ' + x + ' 270 Z'; },
      function (x, sgn) { return 'M' + x + ' 150 L' + (x + sgn * 55) + ' 260 L' + (x + sgn * 55) + ' 290 L' + x + ' 265 Z'; }
    ][e.ailes];
    h += '<path d="' + A(g + 2, -1) + '" fill="' + c2 + '" stroke="#1b1650" stroke-width="3"/><path d="' + A(d - 2, 1) + '" fill="' + c2 + '" stroke="#1b1650" stroke-width="3"/>';
    // Réacteur
    h += '<path d="M' + (g + 8) + ' 268 L' + (d - 8) + ' 268 L' + (d - 2) + ' 294 L' + (g + 2) + ' 294 Z" fill="#78909c" stroke="#1b1650" stroke-width="3"/>';
    // Corps + motif
    h += '<rect x="' + g + '" y="110" width="' + w + '" height="160" rx="10" fill="' + c1 + '" stroke="#1b1650" stroke-width="3"/><g clip-path="url(#' + id + ')" fill="' + c2 + '" opacity=".85">';
    var i, j;
    if (e.motif === 1) for (i = 0; i < 4; i++) h += '<rect x="0" y="' + (190 + i * 22) + '" width="200" height="10"/>';
    if (e.motif === 2) for (i = 0; i < 4; i++) for (j = 0; j < 4; j++) h += '<circle cx="' + (g + 8 + j * 20 + (i % 2) * 10) + '" cy="' + (195 + i * 20) + '" r="6"/>';
    if (e.motif === 3) for (i = 0; i < 4; i++) for (j = 0; j < 5; j++) if ((i + j) % 2) h += '<rect x="' + (g + j * w / 5) + '" y="' + (190 + i * 20) + '" width="' + (w / 5) + '" height="20"/>';
    if (e.motif === 4) for (i = 0; i < 3; i++) h += '<text x="' + (g + w / 2 + (i - 1) * 22) + '" y="' + (220 + (i % 2) * 30) + '" font-size="26" text-anchor="middle" fill="' + c2 + '">★</text>';
    h += '</g><rect x="' + g + '" y="110" width="' + w + '" height="160" rx="10" fill="none" stroke="#1b1650" stroke-width="3"/>';
    // Nez
    var N = [
      'M' + g + ' 116 L100 20 L' + d + ' 116 Z',
      'M' + g + ' 116 C' + g + ' 40 ' + d + ' 40 ' + d + ' 116 Z',
      'M' + g + ' 116 L' + (g + 8) + ' 70 L100 10 L' + (d - 8) + ' 70 L' + d + ' 116 Z'
    ][e.nez];
    h += '<path d="' + N + '" fill="' + c2 + '" stroke="#1b1650" stroke-width="3"/>';
    // Hublot + pilote
    h += '<circle cx="100" cy="150" r="' + Math.min(26, w / 2 - 8) + '" fill="#b3e5fc" stroke="#cfd8dc" stroke-width="6"/>';
    h += '<text x="100" y="' + (150 + 11) + '" font-size="' + (w < 60 ? 26 : 32) + '" text-anchor="middle">' + PILOTES[e.pilote] + '</text>';
    return h + '</svg>';
  }
  var zone = document.getElementById("fusee"), ong = document.getElementById("onglets"), opt = document.getElementById("options");
  function haut() { return Math.min(540, document.getElementById("piste").clientHeight - 50); }
  function majFusee() { zone.innerHTML = dessin(s, haut()); }
  function majOnglets() {
    ong.innerHTML = "";
    for (var i = 0; i < ONGLETS.length; i++) (function (k) {
      var b = document.createElement("button"); b.innerHTML = ONGLETS[k].ic; b.className = k === onglet ? "choisi" : "";
      if (ONGLETS[k].k === "coul2") b.innerHTML = '<span style="color:' + COUL[s.coul2] + '">◆</span>';
      if (ONGLETS[k].k === "coul") b.innerHTML = '<span style="color:' + COUL[s.coul] + '">●</span>';
      b.addEventListener("click", function () { onglet = k; Touchy.bip(700); majOnglets(); });
      ong.appendChild(b);
    })(i);
    majOptions();
  }
  // Chaque option est un aperçu de la fusée avec ce choix
  function majOptions() {
    opt.innerHTML = ""; var o = ONGLETS[onglet];
    for (var v = 0; v < o.n; v++) (function (val) {
      var b = document.createElement("button"), e = {}, k;
      for (k in s) e[k] = s[k];
      e[o.k] = val;
      if (o.k === "coul" || o.k === "coul2") b.innerHTML = '<span style="display:block;width:64px;height:64px;margin:auto;border-radius:50%;background:' + COUL[val] + '"></span>';
      else if (o.k === "pilote") b.innerHTML = PILOTES[val];
      else b.innerHTML = dessin(e, 100);
      b.className = s[o.k] === val ? "choisi" : "";
      b.addEventListener("click", function () { s[o.k] = val; Touchy.note(500 + val * 80, 0.15); majFusee(); majOnglets(); });
      opt.appendChild(b);
    })(v);
  }
  majFusee(); majOnglets();
  document.getElementById("hasard").addEventListener("click", function () {
    for (var i = 0; i < ONGLETS.length; i++) s[ONGLETS[i].k] = Math.floor(Math.random() * ONGLETS[i].n);
    if (s.coul2 === s.coul) s.coul2 = (s.coul + 3) % 8;
    Touchy.bip(988); majFusee(); majOnglets();
  });
  // Décollage : compte à rebours, grondement, la fusée monte et les étoiles défilent
  var enVol = false, ctx = null;
  function grondement(duree) {
    try {
      var A = window.AudioContext || window.webkitAudioContext; if (!A) return; if (!ctx) ctx = new A();
      var n = Math.floor(ctx.sampleRate * duree), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
      for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      var src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime;
      src.buffer = b; f.type = "lowpass"; f.frequency.value = 400; g.gain.setValueAtTime(0.01, t); g.gain.linearRampToValueAtTime(0.7, t + 0.5); g.gain.linearRampToValueAtTime(0.001, t + duree);
      src.connect(f); f.connect(g); g.connect(ctx.destination); src.start(t);
    } catch (e) {}
  }
  document.getElementById("partir").addEventListener("click", function () {
    if (enVol) return; enVol = true;
    var c = document.getElementById("compte"), n = 3;
    function compte() {
      if (n > 0) { c.innerHTML = n; Touchy.note(660, 0.3, "square", 0.15); n--; setTimeout(compte, 800); }
      else { c.innerHTML = "Go !"; Touchy.note(1320, 0.5, "square", 0.15); setTimeout(function () { c.innerHTML = ""; }, 700); voler(); }
    }
    compte();
  });
  function voler() {
    grondement(3.5);
    var debut = new Date().getTime();
    function image() {
      var t = (new Date().getTime() - debut) / 1000, y = t < 0.6 ? Math.sin(t * 60) * 3 : -Math.pow(t - 0.6, 2) * 260;
      zone.innerHTML = dessin(s, haut(), true);
      zone.style.transform = zone.style.webkitTransform = "translate(" + (t < 0.6 ? Math.sin(t * 90) * 3 : 0) + "px," + Math.min(3, y) + "px)";
      if (t < 3.6) requestAnimationFrame(image);
      else {
        zone.style.transform = zone.style.webkitTransform = ""; majFusee();
        Touchy.bravo("Ta fusée est dans l'espace ! 🌌", "Encore ! 🚀", function () { enVol = false; });
      }
    }
    requestAnimationFrame(image);
  }
  document.getElementById("maison").addEventListener("click", function () { Touchy.accueil(); });
})();
