// Compter les objets : de 1-3 objets alignés jusqu'aux objets mélangés, dizaines et comparaisons.
(function () {
  var H = Touchy.hasard, OBJ = ["🚀", "⭐", "🌙", "👽", "🌍", "💫", "☄️", "🐱", "🍎", "🎈"];
  // Place des objets au hasard dans une boîte sans qu'ils se chevauchent (grille cachée).
  function semer(liste, l, h, t) {
    var cases = [], cols = Math.floor(l / t), lig = Math.floor(h / t), i;
    for (i = 0; i < cols * lig; i++) cases.push(i);
    Touchy.melanger(cases);
    var s = "";
    for (i = 0; i < liste.length; i++) {
      var c = cases[i], x = (c % cols) * t + H(0, 8), y = Math.floor(c / cols) * t + H(0, 8);
      s += '<span style="left:' + x + 'px;top:' + y + 'px">' + liste[i] + '</span>';
    }
    return s;
  }
  function rep(e, n) { var t = []; for (var i = 0; i < n; i++) t.push(e); return t; }
  function choixNombres(n, nb, ecart) {
    var c = [n]; while (c.length < nb) { var v = n + H(-ecart, ecart); if (v > 0 && c.indexOf(v) < 0) c.push(v); }
    return c;
  }
  // Question "Combien ?" sur une boîte d'objets
  function combien(liste, n, txt, grand) {
    return { visuel: '<div id="boite"' + (grand ? ' class="grand"' : '') + '>' + semer(liste, 840, 280, grand ? 52 : 70) + '</div>', txt: txt || "Combien ?", choix: choixNombres(n, n > 6 ? 4 : 3, Math.max(2, Math.round(n / 4))), bon: 0, classe: n > 6 ? "petit" : "" };
  }
  function e() { return OBJ[H(0, OBJ.length - 1)]; }
  var NIVEAUX = [
    function () { var n = H(1, 3); return { visuel: '<div style="font-size:90px">' + rep(e(), n).join(" ") + '</div>', txt: "Combien ?", choix: [1, 2, 3], bon: n - 1 }; },
    function () { var n = H(1, 5); return combien(rep(e(), n), n); },
    function () { var n = H(4, 10); return combien(rep(e(), n), n); },
    // Mélange : compter une seule sorte
    function () { var a = Touchy.tirer(OBJ, 2), n = H(2, 6), m = H(2, 6), l = rep(a[0], n).concat(rep(a[1], m)); return combien(l, n, "Combien de " + a[0] + " ?"); },
    function () { var a = Touchy.tirer(OBJ, 3), n = H(4, 9), l = rep(a[0], n).concat(rep(a[1], H(3, 7)), rep(a[2], H(3, 7))); return combien(l, n, "Combien de " + a[0] + " ?", true); },
    // Comparer deux boîtes
    function () {
      var a = e(), n = H(3, 9), m; do { m = H(3, 9); } while (Math.abs(m - n) < 1);
      return { visuel: '<div class="cote"><div>' + semer(rep(a, n), 390, 280, 70) + '</div><div>' + semer(rep(a, m), 390, 280, 70) + '</div></div>', txt: "Où y en a-t-il le plus ?", choix: ["⬅️", "➡️"], bon: n > m ? 0 : 1 };
    },
    // Grands nombres 11-20
    function () { var n = H(11, 20); return combien(rep(e(), n), n, "Combien ?", true); },
    // Total de deux sortes
    function () { var a = Touchy.tirer(OBJ, 2), n = H(5, 12), m = H(5, 12); return combien(rep(a[0], n).concat(rep(a[1], m)), n + m, "Combien d'objets en tout ?", true); },
    // Combien il en manque pour faire 10 ou 20
    function () { var b = Math.random() < 0.5 ? 10 : 20, n = H(b - 9, b - 1); var q = combien(rep(e(), n), b - n, "Combien en manque-t-il pour faire " + b + " ?", true); return q; }
  ];
  Touchy.quiz({ cle: "compter_niveau", niveaux: NIVEAUX, bravo: "Super comptage ! 🔢" });
})();
