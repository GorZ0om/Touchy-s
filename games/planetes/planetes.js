// Planètes du système solaire : reconnaître, connaître une particularité, ranger par distance au Soleil et par taille.
(function () {
  var H = Touchy.hasard;
  // nom, article, couleurs (clair, foncé), ordre depuis le Soleil, taille (rang), indice
  var P = [
    { n: "Mercure", a: "", c: ["#d6cfc4", "#7d756b"], d: 1, t: 1, f: "la plus proche du Soleil" },
    { n: "Vénus", a: "", c: ["#ffe7a8", "#c9932c"], d: 2, t: 3, f: "la plus chaude" },
    { n: "Terre", a: "la ", c: ["#6ec6ff", "#1565c0"], d: 3, t: 4, f: "notre planète" },
    { n: "Mars", a: "", c: ["#ff8a65", "#b0361a"], d: 4, t: 2, f: "la planète rouge" },
    { n: "Jupiter", a: "", c: ["#f3d2a2", "#a86b32"], d: 5, t: 8, f: "la plus grosse" },
    { n: "Saturne", a: "", c: ["#fbe5a6", "#c4a052"], d: 6, t: 7, f: "celle qui a de grands anneaux" },
    { n: "Uranus", a: "", c: ["#c9f6f6", "#4fb6c2"], d: 7, t: 6, f: "celle qui roule couchée sur le côté" },
    { n: "Neptune", a: "", c: ["#7fa8ff", "#1f3fa8"], d: 8, t: 5, f: "la plus loin du Soleil" }
  ];
  var SOLEIL = { n: "Soleil", a: "le ", c: ["#fff59d", "#ff8f00"], soleil: true }, LUNE = { n: "Lune", a: "la ", c: ["#eeeeee", "#8d8d8d"], lune: true };
  var uid = 0;
  function dessin(p, t) {
    var id = "g" + (uid++), s = '<svg viewBox="-60 -60 120 120" width="' + t + '" height="' + t + '"><defs><radialGradient id="' + id + '" cx="35%" cy="35%" r="75%"><stop offset="0" stop-color="' + p.c[0] + '"/><stop offset="1" stop-color="' + p.c[1] + '"/></radialGradient></defs>';
    if (p.soleil) for (var i = 0; i < 12; i++) { var a = i * Math.PI / 6; s += '<line x1="' + Math.cos(a) * 40 + '" y1="' + Math.sin(a) * 40 + '" x2="' + Math.cos(a) * 56 + '" y2="' + Math.sin(a) * 56 + '" stroke="#ffb300" stroke-width="6" stroke-linecap="round"/>'; }
    var r = p.soleil ? 38 : 40;
    if (p.n === "Saturne") s += '<ellipse cx="0" cy="0" rx="58" ry="16" fill="none" stroke="#e8cf8a" stroke-width="7" transform="rotate(-18)"/>';
    if (p.n === "Saturne") r = 32;
    s += '<circle r="' + r + '" fill="url(#' + id + ')"/>';
    if (p.n === "Terre") s += '<path d="M-22 -24 q14 -8 22 4 q-4 12 -16 10 q-10 6 -6 18 q-14 -10 0 -32z M8 8 q16 -6 22 6 q-6 18 -18 16 q4 -10 -4 -22z" fill="#4caf50"/><path d="M-30 -30 a40 40 0 0 1 20 -8" stroke="#fff" stroke-width="4" fill="none" opacity=".6"/>';
    if (p.n === "Jupiter") s += '<path d="M-38 -12 h76 M-40 0 h80 M-37 14 h74" stroke="#a86b32" stroke-width="5" opacity=".7"/><ellipse cx="14" cy="16" rx="9" ry="5" fill="#c2402a"/>';
    if (p.n === "Saturne") s += '<path d="M-60 0 a58 16 0 0 0 116 0" transform="rotate(-18)" fill="none" stroke="#e8cf8a" stroke-width="7"/>';
    if (p.n === "Uranus") s += '<ellipse rx="10" ry="50" fill="none" stroke="#b2ebf2" stroke-width="3" transform="rotate(10)"/>';
    if (p.n === "Mars" || p.n === "Mercure" || p.lune) s += '<circle cx="-12" cy="-8" r="7" fill="' + p.c[1] + '" opacity=".5"/><circle cx="14" cy="12" r="9" fill="' + p.c[1] + '" opacity=".45"/><circle cx="10" cy="-20" r="4" fill="' + p.c[1] + '" opacity=".5"/>';
    if (p.n === "Neptune") s += '<ellipse cx="-10" cy="10" rx="10" ry="6" fill="#132a6b" opacity=".7"/>';
    return s + '</svg>';
  }
  function un(l) { return l[H(0, l.length - 1)]; }
  function nom(p) { return p.a + p.n; }
  // Question "Touche ..." : cible parmi une liste
  function touche(liste, nb, parIndice) {
    var c = Touchy.tirer(liste, nb), x = c[0], ch = [];
    for (var i = 0; i < nb; i++) ch.push(dessin(c[i], nb > 4 ? 96 : 120));
    var phrase = parIndice ? "Touche " + x.f : "Touche " + nom(x);
    return { visuel: parIndice ? "" : '<div class="nomq">' + x.n + '</div>', txt: parIndice ? "Trouve " + x.f + " !" : "Touche " + nom(x) + " !", son: function () { Touchy.parler(phrase); },
      choix: ch, bon: 0, apres: parIndice ? x.n : "", classe: nb > 4 ? "petit" : "", quandJuste: function () { Touchy.parler(x.n); } };
  }
  function ranger(nb, cleTri, txt) {
    var c = Touchy.tirer(P, nb).sort(function (a, b) { return a[cleTri] - b[cleTri]; }), ch = [], noms = [];
    for (var i = 0; i < nb; i++) { ch.push(dessin(c[i], nb > 4 ? 90 : 110)); noms.push(c[i].n); }
    return { txt: txt, son: function () { Touchy.parler(txt); }, choix: ch, texteOrdre: noms, sep: " → ", ordre: true, classe: nb > 4 ? "petit" : "", attente: 1800 };
  }
  var NIVEAUX = [
    function () { return touche([SOLEIL, P[2], LUNE], 2); },
    function () { return touche([SOLEIL, LUNE, P[2], P[3], P[4], P[5]], 3); },
    function () { return touche(P, 3); },
    function () { return touche(P, 4); },
    function () { return touche(P, 4, true); },
    function () { return ranger(3, "d", "Touche-les de la plus proche à la plus loin du Soleil"); },
    function () { return ranger(4, "t", "Touche-les de la plus petite à la plus grosse"); },
    function () { return ranger(5, "d", "Touche-les de la plus proche à la plus loin du Soleil"); },
    function () { return ranger(8, "d", "Range les 8 planètes depuis le Soleil !"); }
  ];
  Touchy.quiz({ cle: "planetes_niveau", niveaux: NIVEAUX, bravo: "Super astronaute ! 🚀" });
})();
