// Animaux et leurs cris : écouter un vrai cri (sons/*.mp3, Wikimedia Commons, voir sons/CREDITS.txt) et trouver l'animal.
// Si un fichier ne se lit pas, on rejoue le cri synthétisé (Web Audio).
(function () {
  var H = Touchy.hasard, ctx = null;
  function ac() { if (!ctx) { var A = window.AudioContext || window.webkitAudioContext; if (A) ctx = new A(); } return ctx; }
  // Une voix : forme d'onde, courbe de fréquences [[temps, freq]...], volume, filtre passe-bande, vibrato [vitesse, ampleur]
  function voix(t0, type, courbe, vol, filtre, vib) {
    var c = ac(); if (!c) return;
    var o = c.createOscillator(), g = c.createGain(), t = c.currentTime + t0, fin = courbe[courbe.length - 1][0];
    o.type = type; o.frequency.setValueAtTime(courbe[0][1], t);
    for (var i = 1; i < courbe.length; i++) o.frequency.linearRampToValueAtTime(courbe[i][1], t + courbe[i][0]);
    if (vib) { var l = c.createOscillator(), lg = c.createGain(); l.frequency.value = vib[0]; lg.gain.value = vib[1]; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + fin); }
    g.gain.setValueAtTime(0.001, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(0.05, fin / 4));
    g.gain.setValueAtTime(vol, t + fin * 0.75); g.gain.linearRampToValueAtTime(0.001, t + fin);
    var dernier = o;
    if (filtre) { var f = c.createBiquadFilter(); f.type = filtre[0]; f.frequency.value = filtre[1]; f.Q.value = filtre[2] || 1; o.connect(f); dernier = f; }
    dernier.connect(g); g.connect(c.destination); o.start(t); o.stop(t + fin + 0.05);
  }
  function bruit(t0, duree, vol, filtre) {
    var c = ac(); if (!c) return;
    var n = Math.floor(c.sampleRate * duree), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    var s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter(), t = c.currentTime + t0;
    s.buffer = b; f.type = filtre[0]; f.frequency.value = filtre[1]; f.Q.value = filtre[2] || 1;
    g.gain.setValueAtTime(0.001, t); g.gain.linearRampToValueAtTime(vol, t + 0.03); g.gain.linearRampToValueAtTime(0.001, t + duree);
    s.connect(f); f.connect(g); g.connect(c.destination); s.start(t);
  }
  function fois(n, ecart, f) { for (var i = 0; i < n; i++) f(i * ecart, i); }
  var A = [
    { e: "🐱", nom: "Le chat", cri: "Miaou !", f: "chat", synth: function (t) { voix(t, "sawtooth", [[0, 450], [0.25, 800], [0.7, 420]], 0.35, ["bandpass", 1400, 1.5]); } },
    { e: "🐶", nom: "Le chien", cri: "Ouaf ouaf !", f: "chien", synth: function (t) { fois(2, 0.35, function (d) { voix(t + d, "sawtooth", [[0, 380], [0.05, 420], [0.18, 200]], 0.45, ["lowpass", 1200]); bruit(t + d, 0.12, 0.25, ["bandpass", 900]); }); } },
    { e: "🐮", nom: "La vache", cri: "Meuh !", f: "vache", synth: function (t) { voix(t, "sawtooth", [[0, 120], [0.3, 135], [1.3, 95]], 0.5, ["lowpass", 500, 2], [5, 3]); } },
    { e: "🐤", nom: "Le poussin", cri: "Piou piou !", f: "poussin", synth: function (t) { fois(2, 0.28, function (d) { voix(t + d, "square", [[0, 620], [0.18, 480]], 0.3, ["bandpass", 1300, 6]); }); } },
    { e: "🐑", nom: "Le mouton", cri: "Bêêê !", f: "mouton", synth: function (t) { voix(t, "sawtooth", [[0, 380], [0.9, 360]], 0.35, ["bandpass", 1000, 2], [9, 35]); } },
    { e: "🐓", nom: "Le coq", cri: "Cocorico !", f: "coq", synth: function (t) { voix(t, "sawtooth", [[0, 500], [0.15, 520], [0.16, 620], [0.3, 640], [0.31, 760], [0.5, 800], [1.1, 560]], 0.35, ["bandpass", 1500, 2], [7, 15]); } },
    { e: "🐦", nom: "L'oiseau", cri: "Cui cui !", f: "oiseau", synth: function (t) { fois(4, 0.14, function (d) { voix(t + d, "sine", [[0, 2600], [0.08, 4200]], 0.25); }); } },
    { e: "🐴", nom: "Le cheval", cri: "Hiiii !", f: "cheval", synth: function (t) { voix(t, "sawtooth", [[0, 900], [0.2, 1250], [1.2, 550]], 0.3, ["bandpass", 1700, 2], [13, 70]); } },
    { e: "🐸", nom: "La grenouille", cri: "Croâ croâ !", f: "grenouille", synth: function (t) { fois(2, 0.45, function (d) { fois(7, 0.035, function (e) { voix(t + d + e, "square", [[0, 140], [0.025, 110]], 0.35, ["lowpass", 700]); }); }); } },
    { e: "🐵", nom: "Le singe", cri: "Hou hou !", f: "singe", synth: function (t) { voix(t, "sine", [[0, 400], [0.3, 360]], 0.5); voix(t + 0.5, "sine", [[0, 420], [0.7, 340]], 0.5); } },
    { e: "🐍", nom: "Le serpent", cri: "Sssss !", f: "serpent", synth: function (t) { bruit(t, 1.3, 0.35, ["highpass", 4500]); } },
    { e: "🐲", nom: "Le dragon", cri: "Roaaar !", f: "dragon", synth: function (t) { voix(t, "sawtooth", [[0, 90], [0.4, 120], [1.4, 70]], 0.55, ["lowpass", 600], [28, 20]); bruit(t, 1.4, 0.3, ["lowpass", 450]); } },
    { e: "🐷", nom: "Le cochon", cri: "Groin groin !", f: "cochon", synth: function (t) { fois(2, 0.4, function (d) { voix(t + d, "sawtooth", [[0, 230], [0.3, 180]], 0.45, ["lowpass", 900, 3], [30, 60]); }); } },
    { e: "🐝", nom: "L'abeille", cri: "Bzzzz !", f: "abeille", synth: function (t) { voix(t, "sawtooth", [[0, 220], [1.5, 240]], 0.25, ["bandpass", 700, 2], [5, 12]); } },
    { e: "🐺", nom: "Le loup", cri: "Aouuuu !", f: "loup", synth: function (t) { voix(t, "triangle", [[0, 300], [0.5, 560], [1.4, 480], [2, 330]], 0.45, null, [5, 6]); } },
    { e: "🐘", nom: "L'éléphant", cri: "Pouuu !", f: "elephant", synth: function (t) { voix(t, "sawtooth", [[0, 450], [0.2, 720], [0.9, 480]], 0.35, ["bandpass", 1000, 3], [22, 30]); } },
    { e: "🐭", nom: "La souris", cri: "Couic couic !", f: "souris", synth: function (t) { fois(3, 0.16, function (d) { voix(t + d, "sine", [[0, 2200], [0.1, 3200]], 0.25); }); } },
    { e: "🐔", nom: "La poule", cri: "Cot cot cot !", f: "poule", synth: function (t) { fois(3, 0.2, function (d) { voix(t + d, "square", [[0, 750], [0.09, 520]], 0.22, ["bandpass", 1200, 3]); }); voix(t + 0.65, "square", [[0, 600], [0.4, 820]], 0.22, ["bandpass", 1200, 3]); } }
  ];
  // Lecture des vrais cris : un seul son à la fois, repli sur la synthèse en cas d'erreur.
  var lecteur = null, minuteurs = [];
  function stop() { for (var i = 0; i < minuteurs.length; i++) clearTimeout(minuteurs[i]); minuteurs = []; if (lecteur) { try { lecteur.pause(); } catch (e) {} lecteur = null; } }
  function jouer(a) {
    if (lecteur) { try { lecteur.pause(); } catch (e) {} }
    var s, fini = false;
    function repli() { if (!fini) { fini = true; a.synth(0); } }
    try { s = new Audio("sons/" + a.f + ".mp3"); } catch (e) { repli(); return; }
    lecteur = s; s.onerror = repli;
    var p = s.play(); if (p && p.catch) p.catch(repli);
  }
  for (var n = 0; n < A.length; n++) (function (a) { a.son = function () { jouer(a); }; })(A[n]);
  var FACILES = A.slice(0, 6), PROCHES = [[0, 4, 7, 14], [6, 16, 3, 17], [2, 11, 12, 15], [10, 13, 8, 9]];
  function q(liste, nb, classe) {
    var c = Touchy.tirer(liste, nb), a = c[0], ch = [];
    for (var i = 0; i < nb; i++) ch.push(c[i].e);
    return { son: function () { stop(); a.son(); }, txt: "Qui fait ce bruit ?", choix: ch, bon: 0, classe: classe || "", apres: a.e + " " + a.cri,
      attente: 2200, quandJuste: function () { Touchy.parler(a.nom + " fait " + a.cri); } };
  }
  function suite(n, nb) {
    var c = Touchy.tirer(A, nb), ch = [];
    for (var i = 0; i < nb; i++) ch.push(c[i].e);
    return { son: function () { stop(); c[0].son(); for (var i = 1; i < n; i++) (function (x) { minuteurs.push(setTimeout(function () { x.son(); }, 4300 * i)); })(c[i]); }, txt: "Écoute " + n + " animaux et touche-les dans l'ordre", choix: ch, ordre: true, nOrdre: n, classe: "petit", attente: 1500 };
  }
  var NIVEAUX = [
    function () { return q(FACILES, 2); },
    function () { return q(FACILES, 3); },
    function () { return q(A, 3); },
    function () { return q(A, 4); },
    function () { var g = PROCHES[H(0, PROCHES.length - 1)], l = []; for (var i = 0; i < 4; i++) l.push(A[g[i]]); return q(l, 4); },
    function () { return q(A, 6, "petit"); },
    function () { return suite(2, 5); },
    function () { return suite(3, 6); }
  ];
  Touchy.quiz({ cle: "animaux_niveau", niveaux: NIVEAUX, bravo: "Tu connais tous les animaux ! 🐾" });
})();
