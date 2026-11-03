// Mots mêlés : glisser le doigt sur les lettres pour retrouver les mots cachés. Grille plus grande, mots en colonne, en diagonale puis à l'envers.
(function () {
  var BANQUE = [["BUS", "🚌"], ["RAT", "🐀"], ["NEZ", "👃"], ["SAC", "👜"], ["COQ", "🐓"], ["CHAT", "🐱"], ["LUNE", "🌙"], ["ROSE", "🌹"], ["OURS", "🐻"], ["LOUP", "🐺"], ["PAIN", "🍞"], ["ROBE", "👗"],
    ["POMME", "🍎"], ["CHIEN", "🐶"], ["TIGRE", "🐯"], ["POULE", "🐔"], ["NUAGE", "☁️"], ["LAPIN", "🐰"], ["TRAIN", "🚆"], ["PIZZA", "🍕"], ["MOUTON", "🐑"], ["BANANE", "🍌"], ["SOLEIL", "☀️"], ["BATEAU", "⛵"], ["CITRON", "🍋"], ["TORTUE", "🐢"]];
  // [taille, nb de mots, longueur max, sens autorisés : h horizontal, v vertical, d diagonale, r à l'envers]
  var NIV = [[5, 3, 4, "h"], [6, 4, 5, "hv"], [7, 5, 6, "hv"], [8, 5, 6, "hvd"], [8, 6, 6, "hvdr"], [9, 7, 6, "hvdr"]];
  var aire = document.getElementById("aire"), toile = document.getElementById("toile"), ctx = toile.getContext("2d"), liste = document.getElementById("liste");
  var S, T, g, mots, traits, debut, fin, nbTrouve, COUL = ["#c2185b", "#11998e", "#ff8c00", "#5b3cc4", "#1e88e5", "#43a047", "#8e24aa"];

  function charger(n) {
    var cfg = NIV[n], i, essai; S = cfg[0];
    for (essai = 0; essai < 50; essai++) if (remplir(cfg)) break;
    T = Math.floor(Math.min((aire.clientHeight - 20) / S, (aire.clientWidth - 320) / S, 96));
    toile.width = toile.height = S * T;
    liste.innerHTML = "";
    for (i = 0; i < mots.length; i++) { var d = document.createElement("div"); d.innerHTML = "<span>" + mots[i].img + "</span>" + mots[i].m; mots[i].el = d; liste.appendChild(d); }
    traits = []; debut = fin = null; nbTrouve = 0; dessiner();
  }
  function remplir(cfg) {
    var sens = [], s = cfg[3], i, j;
    if (s.indexOf("h") >= 0) sens.push([1, 0]); if (s.indexOf("v") >= 0) sens.push([0, 1]); if (s.indexOf("d") >= 0) sens.push([1, 1], [1, -1]);
    if (s.indexOf("r") >= 0) { var n = sens.length; for (i = 0; i < n; i++) sens.push([-sens[i][0], -sens[i][1]]); }
    g = []; for (i = 0; i < S * S; i++) g.push("");
    var cand = Touchy.melanger(BANQUE.slice()); mots = [];
    for (i = 0; i < cand.length && mots.length < cfg[1]; i++) {
      var m = cand[i][0]; if (m.length > Math.min(S, cfg[2])) continue;
      var ok = false;
      for (j = 0; j < 80 && !ok; j++) {
        var d = sens[Math.floor(Math.random() * sens.length)], x = Math.floor(Math.random() * S), y = Math.floor(Math.random() * S);
        var ex = x + d[0] * (m.length - 1), ey = y + d[1] * (m.length - 1), k;
        if (ex < 0 || ey < 0 || ex >= S || ey >= S) continue;
        ok = true;
        for (k = 0; k < m.length; k++) { var c = g[(y + d[1] * k) * S + x + d[0] * k]; if (c && c !== m.charAt(k)) { ok = false; break; } }
        if (ok) { for (k = 0; k < m.length; k++) g[(y + d[1] * k) * S + x + d[0] * k] = m.charAt(k); mots.push({ m: m, img: cand[i][1], ok: false }); }
      }
    }
    if (mots.length < cfg[1]) return false;
    var ABC = "ABCDEFGHIJLMNOPRSTUV";
    for (i = 0; i < S * S; i++) if (!g[i]) g[i] = ABC.charAt(Math.floor(Math.random() * ABC.length));
    return true;
  }
  function trait(a, b, coul, ep) {
    ctx.strokeStyle = coul; ctx.lineWidth = ep; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(a[0] * T + T / 2, a[1] * T + T / 2); ctx.lineTo(b[0] * T + T / 2, b[1] * T + T / 2); ctx.stroke();
  }
  function dessiner() {
    ctx.fillStyle = "#1b1650"; ctx.fillRect(0, 0, toile.width, toile.height);
    for (var i = 0; i < traits.length; i++) trait(traits[i][0], traits[i][1], traits[i][2], T * 0.78);
    if (debut && fin) trait(debut, fin, "rgba(255,226,159,.6)", T * 0.78);
    ctx.fillStyle = "#fff"; ctx.font = "bold " + Math.floor(T * 0.58) + "px 'Segoe UI',Arial"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    for (i = 0; i < S * S; i++) ctx.fillText(g[i], (i % S) * T + T / 2, Math.floor(i / S) * T + T / 2 + 2);
  }
  function caseDe(x, y) {
    var r = toile.getBoundingClientRect();
    return [Math.max(0, Math.min(S - 1, Math.floor((x - r.left) / T))), Math.max(0, Math.min(S - 1, Math.floor((y - r.top) / T)))];
  }
  function aligner(c) { // garde une ligne droite (8 directions)
    var dx = c[0] - debut[0], dy = c[1] - debut[1], n = Math.max(Math.abs(dx), Math.abs(dy));
    if (!n) return debut;
    var a = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * Math.PI / 4, ux = Math.round(Math.cos(a)), uy = Math.round(Math.sin(a));
    var l = (ux && uy) ? Math.round((Math.abs(dx) + Math.abs(dy)) / 2) : n;
    var fx = debut[0] + ux * l, fy = debut[1] + uy * l;
    while (fx < 0 || fy < 0 || fx >= S || fy >= S) { l--; fx = debut[0] + ux * l; fy = debut[1] + uy * l; }
    return [fx, fy];
  }
  function lire() {
    var dx = fin[0] - debut[0], dy = fin[1] - debut[1], n = Math.max(Math.abs(dx), Math.abs(dy)), ux = dx ? dx / Math.abs(dx) : 0, uy = dy ? dy / Math.abs(dy) : 0, t = "";
    for (var k = 0; k <= n; k++) t += g[(debut[1] + uy * k) * S + debut[0] + ux * k];
    return t;
  }
  Touchy.glisser(toile, {
    debut: function (x, y) { debut = caseDe(x, y); fin = debut; Touchy.bip(600); dessiner(); },
    bouge: function (x, y) { var f = aligner(caseDe(x, y)); if (f[0] !== fin[0] || f[1] !== fin[1]) { fin = f; Touchy.note(700 + 40 * Math.max(Math.abs(fin[0] - debut[0]), Math.abs(fin[1] - debut[1])), 0.06); dessiner(); } },
    fin: function () {
      if (!debut) return;
      var t = lire(), inv = t.split("").reverse().join(""), trouveMot = null;
      for (var i = 0; i < mots.length; i++) if (!mots[i].ok && (mots[i].m === t || mots[i].m === inv)) trouveMot = mots[i];
      if (trouveMot) {
        trouveMot.ok = true; trouveMot.el.className = "trouve"; traits.push([debut, fin, COUL[nbTrouve % COUL.length]]); nbTrouve++;
        Touchy.bip(880); setTimeout(function () { Touchy.bip(1175); }, 120);
        if (nbTrouve === mots.length) setTimeout(function () { prog.gagne("Bravo ! Tous les mots trouvés ! 🎉"); }, 600);
      } else if (t.length > 1) Touchy.note(200, 0.25, "square", 0.12);
      debut = fin = null; dessiner();
    }
  });

  var prog = Touchy.progression("motsmeles_niveau", NIV.length, charger);
  document.getElementById("rejouer").addEventListener("click", function () { Touchy.bip(880); prog.recharger(); });
  document.getElementById("maison").addEventListener("click", function () { Touchy.accueil(); });
})();
