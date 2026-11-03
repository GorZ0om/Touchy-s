// Formes et ombres : retrouver l'ombre d'un objet. Formes simples, puis objets, ombres tournées, miroirs, formes proches.
(function () {
  var H = Touchy.hasard;
  // Formes géométriques en SVG : chemin dans une boîte 100x100
  function etoile(n, r2) { var p = []; for (var i = 0; i < n * 2; i++) { var a = i * Math.PI / n - Math.PI / 2, r = i % 2 ? r2 : 46; p.push((50 + Math.cos(a) * r).toFixed(1) + "," + (50 + Math.sin(a) * r).toFixed(1)); } return '<polygon points="' + p.join(" ") + '"/>'; }
  function poly(n) { var p = []; for (var i = 0; i < n; i++) { var a = i * 2 * Math.PI / n - Math.PI / 2; p.push((50 + Math.cos(a) * 46).toFixed(1) + "," + (50 + Math.sin(a) * 46).toFixed(1)); } return '<polygon points="' + p.join(" ") + '"/>'; }
  var FORMES = {
    rond: '<circle cx="50" cy="50" r="45"/>', carre: '<rect x="8" y="8" width="84" height="84"/>', triangle: poly(3),
    rectangle: '<rect x="4" y="25" width="92" height="50"/>', coeur: '<path d="M50 90 L12 50 A20 20 0 0 1 50 22 A20 20 0 0 1 88 50 Z"/>',
    etoile5: etoile(5, 20), etoile6: etoile(6, 22), etoile4: etoile(4, 16), hexagone: poly(6), pentagone: poly(5), losange: '<polygon points="50,4 86,50 50,96 14,50"/>',
    lune: '<path d="M60 5 A45 45 0 1 0 95 70 A36 36 0 1 1 60 5 Z"/>', fleche: '<polygon points="4,38 60,38 60,15 96,50 60,85 60,62 4,62"/>',
    croix: '<polygon points="35,5 65,5 65,35 95,35 95,65 65,65 65,95 35,95 35,65 5,65 5,35 35,35"/>', ovale: '<ellipse cx="50" cy="50" rx="46" ry="30"/>',
    maison: '<polygon points="50,6 94,46 82,46 82,94 18,94 18,46 6,46"/>', octogone: poly(8), etoile8: etoile(8, 30)
  };
  var COUL = ["#ff5277", "#ffb300", "#4dd0e1", "#7cb342", "#ab47bc", "#ff7043"];
  function svg(f, t, couleur, rot) { return '<svg viewBox="0 0 100 100" width="' + t + '" height="' + t + '" style="' + (rot ? "transform:rotate(" + rot + "deg);-webkit-transform:rotate(" + rot + "deg)" : "") + '"><g fill="' + couleur + '">' + FORMES[f] + '</g></svg>'; }
  var OBJ = ["🚀", "🐱", "🐘", "🐟", "🍎", "🍌", "✈️", "🚗", "🎄", "🐢", "🐌", "🐝", "🐞", "🌵", "🐧", "🐴", "🔑", "☂️", "🎂", "🐙", "🐇", "🐳", "🚲", "🎸"];
  // Objets qui se ressemblent (même silhouette ou presque)
  var PROCHES = [["🐱", "🐶", "🐭", "🐹"], ["🍎", "🍊", "🍑", "🍅"], ["🚗", "🚕", "🚙", "🚓"], ["🐴", "🐄", "🐖", "🐑"], ["🐟", "🐠", "🐡", "🐬"]];
  function emo(e, cls, tr) { return '<span class="' + cls + '"' + (tr ? ' style="transform:' + tr + ';-webkit-transform:' + tr + '"' : '') + '>' + e + '</span>'; }
  function qFormes(liste, nb, rot) {
    var c = Touchy.tirer(liste, nb), coul = COUL[H(0, COUL.length - 1)], ch = [];
    for (var i = 0; i < nb; i++) ch.push(svg(c[i], 110, "#1b1650", rot ? H(1, 3) * 90 + (rot === 2 ? 45 : 0) : 0));
    return { visuel: svg(c[0], 200, coul), txt: "Touche son ombre", choix: ch, bon: 0 };
  }
  function qObjets(liste, nb, opts) {
    var c = Touchy.tirer(liste, nb), ch = [];
    for (var i = 0; i < nb; i++) ch.push(emo(c[i], "ombre", opts && opts.rot ? "rotate(" + (H(0, 1) ? 90 : -90) + "deg)" : ""));
    return { visuel: emo(c[0], "objet"), txt: "Touche son ombre", choix: ch, bon: 0, classe: nb > 3 ? "petit" : "" };
  }
  var BASE = ["rond", "carre", "triangle", "coeur", "etoile5", "lune", "croix", "fleche"];
  var TOUTES = []; for (var k in FORMES) TOUTES.push(k);
  var NIVEAUX = [
    function () { return qFormes(BASE, 2); },
    function () { return qFormes(BASE, 3); },
    function () { return qObjets(OBJ, 3); },
    function () { return qFormes(TOUTES, 4); },
    // Ombre tournée
    function () { return qFormes(["triangle", "coeur", "lune", "fleche", "maison", "rectangle", "ovale"], 3, 1); },
    function () { return qObjets(OBJ, 4, { rot: true }); },
    // Miroir : l'ombre retournée est un piège
    function () {
      var ASYM = ["\uD83D\uDE80", "\uD83D\uDC18", "\uD83D\uDC1F", "\u2708\uFE0F", "\uD83D\uDE97", "\uD83D\uDC22", "\uD83D\uDC0C", "\uD83D\uDC34", "\uD83D\uDD11", "\uD83D\uDC07", "\uD83D\uDEB2", "\uD83C\uDFB8"], e = ASYM[H(0, ASYM.length - 1)], autre = Touchy.tirer(OBJ, 2, e)[1];
      return { visuel: emo(e, "objet"), txt: "Attention au miroir !", choix: [emo(e, "ombre"), emo(e, "ombre", "scaleX(-1)"), emo(autre, "ombre")], bon: 0 };
    },
    // Formes très proches
    function () { var g = [["etoile4", "etoile5", "etoile6", "etoile8"], ["pentagone", "hexagone", "octogone", "rond"], ["carre", "losange", "rectangle", "croix"]][H(0, 2)]; return qFormes(g, 4); },
    function () { var g = PROCHES[H(0, PROCHES.length - 1)]; return qObjets(g, 4); },
    // Inverse : quelle forme a fait cette ombre ? (formes proches tournées)
    function () {
      var g = Touchy.tirer(["etoile5", "etoile6", "pentagone", "hexagone", "octogone", "etoile8"], 4), r = H(1, 7) * 45, ch = [];
      for (var i = 0; i < 4; i++) ch.push(svg(g[i], 110, COUL[i]));
      return { visuel: "<div style=\"background:#d8d4ff;border-radius:30px;padding:14px\">" + svg(g[0], 180, "#000", r) + "</div>", txt: "Quelle forme a fait cette ombre ?", choix: ch, bon: 0 };
    }
  ];
  Touchy.quiz({ cle: "ombres_niveau", niveaux: NIVEAUX, bravo: "Champion des ombres ! 🕶️" });
})();
