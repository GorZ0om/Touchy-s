// Syllabes : compter les syllabes (frapper dans les mains), trouver la première, la syllabe manquante, puis reconstruire le mot.
(function () {
  var H = Touchy.hasard;
  var MOTS = [
    ["🐱", "CHAT"], ["🚂", "TRAIN"], ["🍞", "PAIN"], ["🐓", "COQ"], ["🐻", "OURS"], ["🚌", "BUS"], ["👑", "ROI"],
    ["🐰", "LA-PIN"], ["🐴", "CHE-VAL"], ["🐟", "POIS-SON"], ["🎈", "BAL-LON"], ["🎂", "GÂ-TEAU"], ["🏠", "MAI-SON"],
    ["✈️", "A-VION"], ["🚀", "FU-SÉE"], ["🚲", "VÉ-LO"], ["🍅", "TO-MATE"], ["🎁", "CA-DEAU"], ["🎄", "SA-PIN"],
    ["⛵", "BA-TEAU"], ["☀️", "SO-LEIL"], ["🐑", "MOU-TON"], ["🐷", "CO-CHON"], ["🍪", "BIS-CUIT"], ["🚚", "CA-MION"],
    ["🐫", "CHA-MEAU"], ["🐉", "DRA-GON"], ["🐼", "PAN-DA"], ["🎹", "PIA-NO"], ["👶", "BÉ-BÉ"], ["🚜", "TRAC-TEUR"],
    ["🐬", "DAU-PHIN"], ["🎩", "CHA-PEAU"], ["🍉", "PAS-TÈQUE"],
    ["🍓", "FRAI-SE"], ["🐘", "É-LÉ-PHANT"], ["🐌", "ES-CAR-GOT"], ["🍫", "CHO-CO-LAT"], ["🍍", "A-NA-NAS"],
    ["☂️", "PA-RA-PLUIE"], ["🍪", "BIS-CUIT"], ["🐨", "KO-A-LA"], ["👖", "PAN-TA-LON"], ["🍄", "CHAM-PI-GNON"], ["🍝", "SPA-GHET-TI"],
    ["🕷️", "A-RAI-GNÉE"], ["🐒", "OUIS-TI-TI"], ["🐙", "PIEU-VRE"],
    ["💻", "OR-DI-NA-TEUR"], ["📺", "TÉ-LÉ-VI-SION"], ["🐊", "AL-LI-GA-TOR"], ["🚁", "HÉ-LI-COP-TÈRE"]
  ];
  for (var i = 0; i < MOTS.length; i++) MOTS[i] = { e: MOTS[i][0], s: MOTS[i][1].split("-"), mot: MOTS[i][1].replace(/-/g, "") };
  function avec(min, max) { var r = []; for (var i = 0; i < MOTS.length; i++) if (MOTS[i].s.length >= min && MOTS[i].s.length <= max) r.push(MOTS[i]); return r; }
  function un(l) { return l[H(0, l.length - 1)]; }
  function dire(m, lent) { Touchy.parler(lent ? m.mot.toLowerCase() + ". " + m.s.join(", ").toLowerCase() : m.mot.toLowerCase()); }
  function mains(n) { var s = ""; for (var i = 0; i < n; i++) s += "👏"; return s; }
  function vue(m, texte) { return '<div class="mot"><div class="e">' + m.e + '</div><div class="t">' + (texte === undefined ? m.mot : texte) + '</div></div>'; }
  // Toutes les syllabes existantes, pour fabriquer des pièges
  var TOUTES = []; for (i = 0; i < MOTS.length; i++) for (var j = 0; j < MOTS[i].s.length; j++) if (TOUTES.indexOf(MOTS[i].s[j]) < 0) TOUTES.push(MOTS[i].s[j]);
  function pieges(bonne, n, interdits) { var r = [bonne]; Touchy.melanger(TOUTES); for (var i = 0; i < TOUTES.length && r.length < n + 1; i++) if (r.indexOf(TOUTES[i]) < 0 && (!interdits || interdits.indexOf(TOUTES[i]) < 0)) r.push(TOUTES[i]); return r; }
  function compter(max) {
    var m = un(avec(1, max)), ch = [];
    for (var i = 1; i <= max; i++) ch.push(max > 3 ? i : mains(i));
    var q = { visuel: vue(m), son: function () { dire(m, true); }, txt: "Combien de syllabes ? Tape dans tes mains !", choix: ch, bon: m.s.length - 1, apres: m.s.join(" - "), classe: max > 3 ? "" : "mots" };
    return q;
  }
  function premiere() { var m = un(avec(2, 4)); return { visuel: vue(m, ""), son: function () { dire(m); }, txt: "Par quoi commence le mot ?", choix: pieges(m.s[0], 2), bon: 0, apres: m.mot, classe: "mots" }; }
  function manque() {
    var m = un(avec(2, 4)), k = H(0, m.s.length - 1), t = [];
    for (var i = 0; i < m.s.length; i++) t.push(i === k ? '<span class="trou">?</span>' : m.s[i]);
    return { visuel: vue(m, t.join(" ")), son: function () { dire(m); }, txt: "Quelle syllabe manque ?", choix: pieges(m.s[k], 3, m.s), bon: 0, apres: m.mot, classe: "mots" };
  }
  function construire(min, max, nbPieges) {
    var m = un(avec(min, max)), ch = m.s.slice(0), p = pieges("", nbPieges, m.s).slice(1);
    return { visuel: vue(m, ""), son: function () { dire(m); }, txt: "Remets les syllabes dans l'ordre", choix: ch.concat(p), ordre: true, nOrdre: ch.length, sep: "", classe: "mots" };
  }
  var NIVEAUX = [
    function () { return compter(2); },
    function () { return compter(3); },
    function () { return compter(4); },
    premiere,
    manque,
    function () { return construire(2, 3, 0); },
    function () { return construire(3, 4, 1); },
    function () { return construire(3, 4, 3); }
  ];
  Touchy.quiz({ cle: "syllabes_niveau", niveaux: NIVEAUX, bravo: "Bravo, petit lecteur ! 📖" });
})();
