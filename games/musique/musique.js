// Création de musique : séquenceur 8 temps. Toucher les cases pour allumer des notes, ▶ pour écouter en boucle.
(function () {
  var NB = 8;
  // Gamme pentatonique (toujours jolie) + 2 percussions
  var LIGNES = [
    { ic: "⭐", f: 880, c: "#ff5277" }, { ic: "🌙", f: 784, c: "#ff9800" }, { ic: "🚀", f: 659, c: "#ffd600" },
    { ic: "👽", f: 587, c: "#66bb6a" }, { ic: "🌍", f: 523, c: "#29b6f6" },
    { ic: "💥", tambour: 1, c: "#ab47bc" }, { ic: "👏", clap: 1, c: "#8d6e63" }
  ];
  var INSTR = [["🎹", "triangle"], ["👾", "square"], ["🎺", "sawtooth"], ["🔔", "sine"]];
  var VITESSES = [["🐢", 420], ["🚶", 300], ["🐇", 200]];
  var grille = [], cases = [], pas = -1, minuteur = null, instr = 0, vit = 0, ctx = null, i, j;
  function ac() { if (!ctx) { var A = window.AudioContext || window.webkitAudioContext; if (A) ctx = new A(); } return ctx; }
  function son(l) {
    var c = ac(); if (!c) return;
    var t = c.currentTime, g = c.createGain(), L = LIGNES[l];
    g.connect(c.destination);
    if (L.tambour) {
      var o = c.createOscillator(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.25);
      g.gain.setValueAtTime(0.8, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.3); o.connect(g); o.start(t); o.stop(t + 0.3);
    } else if (L.clap) {
      var n = Math.floor(c.sampleRate * 0.15), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
      for (var k = 0; k < n; k++) d[k] = (Math.random() * 2 - 1) * (1 - k / n);
      var s = c.createBufferSource(), f = c.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = 1500; s.buffer = b;
      g.gain.value = 0.6; s.connect(f); f.connect(g); s.start(t);
    } else {
      var o2 = c.createOscillator(); o2.type = INSTR[instr][1]; o2.frequency.value = L.f / (INSTR[instr][1] === "sawtooth" ? 2 : 1);
      var v = INSTR[instr][1] === "sine" ? 0.35 : 0.18, dur = INSTR[instr][1] === "sine" ? 0.8 : 0.35;
      g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur); o2.connect(g); o2.start(t); o2.stop(t + dur);
    }
  }
  var tab = document.getElementById("grille");
  for (i = 0; i < LIGNES.length; i++) {
    var tr = tab.insertRow(), td = tr.insertCell(); td.className = "ic"; td.innerHTML = LIGNES[i].ic;
    grille.push([]); cases.push([]);
    for (j = 0; j < NB; j++) (function (l, p) {
      var c = tr.insertCell(); grille[l].push(false); cases[l].push(c);
      c.addEventListener("click", function () { grille[l][p] = !grille[l][p]; maj(l, p); if (grille[l][p]) son(l); });
    })(i, j);
  }
  function maj(l, p) {
    var c = cases[l][p], on = grille[l][p];
    c.className = (on ? "on" : "") + (p === pas ? " lu" : "");
    c.style.background = on ? LIGNES[l].c : "";
  }
  function tout() { for (var l = 0; l < LIGNES.length; l++) for (var p = 0; p < NB; p++) maj(l, p); }
  function tic() {
    pas = (pas + 1) % NB; tout();
    for (var l = 0; l < LIGNES.length; l++) if (grille[l][pas]) son(l);
    minuteur = setTimeout(tic, VITESSES[vit][1]);
  }
  var bJouer = document.getElementById("jouer");
  function arreter() { clearTimeout(minuteur); minuteur = null; pas = -1; bJouer.innerHTML = "▶"; tout(); }
  bJouer.addEventListener("click", function () { if (minuteur) arreter(); else { ac(); bJouer.innerHTML = "⏸"; tic(); } });
  document.getElementById("vitesse").addEventListener("click", function () { vit = (vit + 1) % VITESSES.length; this.innerHTML = VITESSES[vit][0]; Touchy.bip(600 + vit * 200); });
  document.getElementById("instr").addEventListener("click", function () { instr = (instr + 1) % INSTR.length; this.innerHTML = INSTR[instr][0]; son(2); });
  // Surprise : une mélodie au hasard qui monte et descend doucement + un rythme
  document.getElementById("hasard").addEventListener("click", function () {
    var l = Math.floor(Math.random() * 5);
    for (var p = 0; p < NB; p++) {
      for (var k = 0; k < LIGNES.length; k++) grille[k][p] = false;
      if (Math.random() < 0.8) { l = Math.max(0, Math.min(4, l + Math.floor(Math.random() * 3) - 1)); grille[l][p] = true; }
      grille[5][p] = p % 4 === 0; grille[6][p] = p % 4 === 2;
    }
    Touchy.bip(988); tout();
  });
  document.getElementById("vider").addEventListener("click", function () { for (var l = 0; l < LIGNES.length; l++) for (var p = 0; p < NB; p++) grille[l][p] = false; Touchy.note(300, 0.3, "triangle"); tout(); });
  document.getElementById("maison").addEventListener("click", function () { arreter(); Touchy.accueil(); });
})();
