// Lire l'heure : heures pile, demies, quarts, 5 minutes, minutes, puis l'inverse (choisir l'horloge).
(function () {
  var H = Touchy.hasard;
  function horloge(h, m, t, chiffres) {
    var s = '<svg viewBox="0 0 200 200" width="' + t + '" height="' + t + '"><circle cx="100" cy="100" r="94" fill="#fff" stroke="#7af0ff" stroke-width="8"/>';
    for (var i = 0; i < 60; i++) {
      var a = i * Math.PI / 30, r1 = i % 5 ? 86 : 78;
      s += '<line x1="' + (100 + Math.sin(a) * r1) + '" y1="' + (100 - Math.cos(a) * r1) + '" x2="' + (100 + Math.sin(a) * 90) + '" y2="' + (100 - Math.cos(a) * 90) + '" stroke="#1b1650" stroke-width="' + (i % 5 ? 1.5 : 4) + '"/>';
    }
    if (chiffres !== false) for (i = 1; i <= 12; i++) { a = i * Math.PI / 6; s += '<text x="' + (100 + Math.sin(a) * 64) + '" y="' + (100 - Math.cos(a) * 64 + 8) + '" font-size="22" font-weight="800" text-anchor="middle" fill="#1b1650" font-family="Arial">' + i + '</text>'; }
    var ah = ((h % 12) + m / 60) * Math.PI / 6, am = m * Math.PI / 30;
    s += '<line x1="100" y1="100" x2="' + (100 + Math.sin(am) * 76) + '" y2="' + (100 - Math.cos(am) * 76) + '" stroke="#11998e" stroke-width="7" stroke-linecap="round"/>';
    s += '<line x1="100" y1="100" x2="' + (100 + Math.sin(ah) * 48) + '" y2="' + (100 - Math.cos(ah) * 48) + '" stroke="#c2185b" stroke-width="11" stroke-linecap="round"/>';
    return s + '<circle cx="100" cy="100" r="8" fill="#1b1650"/></svg>';
  }
  function texte(h, m) { return h + " h " + (m < 10 ? "0" : "") + m; }
  function cle(h, m) { return h * 60 + m; }
  // Fabrique une question : minutes possibles + h sur 12 ou 24 + sens (lire ou choisir l'horloge)
  function q(mins, inverse, apm, chiffres) {
    var h = H(1, 12), m = mins[H(0, mins.length - 1)], vus = {}, l = [[h, m]];
    vus[cle(h, m)] = 1;
    while (l.length < 3) {
      var h2 = Math.random() < 0.5 ? h : H(1, 12), m2 = mins[H(0, mins.length - 1)];
      if (mins.length === 1 || Math.random() < 0.3) { h2 = H(1, 12); }
      if (!vus[cle(h2, m2)]) { vus[cle(h2, m2)] = 1; l.push([h2, m2]); }
    }
    var apres = h, txt = "Quelle heure est-il ?";
    if (apm) { apres = h + 12 === 24 ? 12 : h + 12; if (h === 12) apres = 12; txt = "Il est l'après-midi. Quelle heure est-il ?"; }
    var choix = [];
    for (var i = 0; i < 3; i++) {
      var hh = apm ? (l[i][0] === 12 ? 12 : l[i][0] + 12) : l[i][0];
      choix.push(inverse ? horloge(l[i][0], l[i][1], 150, chiffres) : '<span class="digi">' + texte(hh, l[i][1]) + '</span>');
    }
    if (inverse) return { visuel: '<div class="digi" style="font-size:90px;color:#ffe29f">' + texte(apres, m) + '</div>', txt: "Trouve la bonne horloge", choix: choix, bon: 0, classe: "horl" };
    return { visuel: horloge(h, m, 280, chiffres), txt: txt, choix: choix, bon: 0, apres: texte(apres, m) };
  }
  var PILE = [0], DEMI = [0, 30], QUART = [0, 15, 30, 45], CINQ = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55], TOUT = [];
  for (var i = 0; i < 60; i++) TOUT.push(i);
  var NIVEAUX = [
    function () { return q(PILE); },
    function () { return q(DEMI); },
    function () { return q(QUART); },
    function () { return q(QUART, true); },
    function () { return q(CINQ); },
    function () { return q(CINQ, true); },
    function () { return q(CINQ, false, true); },
    function () { return q(TOUT); },
    function () { return q(TOUT, true, false, false); }
  ];
  Touchy.quiz({ cle: "heure_niveau", niveaux: NIVEAUX, bravo: "Tu sais lire l'heure ! ⏰" });
})();
