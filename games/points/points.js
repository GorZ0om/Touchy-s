// Relier les points : toucher les points dans l'ordre (1, 2, 3...) pour faire apparaître le dessin.
(function () {
  var FORMES = {
    maison: { nom: "Une maison !", c: "#ff9a9e", p: [[.2, .9], [.2, .45], [.5, .12], [.8, .45], [.8, .9]] },
    etoile: { nom: "Une étoile !", c: "#ffe29f", p: (function () { var r = []; for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? .19 : .44; r.push([.5 + d * Math.cos(a), .53 + d * Math.sin(a)]); } return r; })() },
    fusee: { nom: "Une fusée !", c: "#a1ffce", p: [[.5, .05], [.61, .22], [.61, .6], [.76, .8], [.61, .76], [.57, .92], [.43, .92], [.39, .76], [.24, .8], [.39, .6], [.39, .22]] },
    poisson: { nom: "Un poisson !", c: "#7af0ff", p: [[.08, .5], [.28, .3], [.55, .25], [.72, .4], [.92, .25], [.92, .75], [.72, .6], [.55, .75], [.28, .7]] },
    coeur: { nom: "Un c\u0153ur !", c: "#ec407a", p: [[.5, .3], [.62, .15], [.78, .13], [.9, .25], [.9, .42], [.5, .88], [.1, .42], [.1, .25], [.22, .13], [.38, .15]] },
    sapin: { nom: "Un sapin !", c: "#43a047", p: [[.5, .05], [.88, .74], [.6, .74], [.6, .93], [.4, .93], [.4, .74], [.12, .74]] }
  };
  // [forme, nombre de points] : de 5 à 50 points
  var NIVEAUX = [["maison", 5], ["etoile", 10], ["fusee", 14], ["poisson", 18], ["coeur", 24], ["sapin", 30], ["etoile", 40], ["fusee", 50]];
  var aire = document.getElementById("aire"), toile = document.getElementById("toile"), ctx = toile.getContext("2d");
  var S, pts, suivant, forme, fini;
  var prog = Touchy.progression("points_niveau", NIVEAUX.length, charger);

  // Garde les sommets de la forme et ajoute des points sur les côtés jusqu'à n
  function repartir(p, n) {
    var lg = [], tot = 0, i;
    for (i = 0; i < p.length; i++) { var a = p[i], b = p[(i + 1) % p.length], l = Math.sqrt(Math.pow(b[0] - a[0], 2) + Math.pow(b[1] - a[1], 2)); lg.push(l); tot += l; }
    var extra = Math.max(0, n - p.length), parCote = [], donnes = 0;
    for (i = 0; i < p.length; i++) { parCote.push(Math.floor(extra * lg[i] / tot)); donnes += parCote[i]; }
    for (i = 0; donnes < extra; i = (i + 1) % p.length) { parCote[i]++; donnes++; }
    var r = [];
    for (i = 0; i < p.length; i++) {
      var A = p[i], B = p[(i + 1) % p.length]; r.push(A);
      for (var k = 1; k <= parCote[i]; k++) { var t = k / (parCote[i] + 1); r.push([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]); }
    }
    return r;
  }
  function charger(n) {
    forme = FORMES[NIVEAUX[n][0]];
    S = Math.min(aire.clientWidth - 40, aire.clientHeight - 30);
    toile.width = toile.height = S;
    pts = repartir(forme.p, NIVEAUX[n][1]);
    for (var i = 0; i < pts.length; i++) pts[i] = [.08 + pts[i][0] * .84, .06 + pts[i][1] * .84]; // marge pour les numéros suivant = 0; fini = false;
    dessiner();
  }
  function dessiner() {
    ctx.clearRect(0, 0, S, S);
    var i, x, y;
    if (fini) {
      ctx.fillStyle = forme.c; ctx.beginPath();
      for (i = 0; i < pts.length; i++) { if (i) ctx.lineTo(pts[i][0] * S, pts[i][1] * S); else ctx.moveTo(pts[i][0] * S, pts[i][1] * S); }
      ctx.closePath(); ctx.fill();
    }
    ctx.strokeStyle = "#7af0ff"; ctx.lineWidth = 6; ctx.lineCap = ctx.lineJoin = "round"; ctx.beginPath();
    for (i = 0; i < suivant; i++) { if (i) ctx.lineTo(pts[i][0] * S, pts[i][1] * S); else ctx.moveTo(pts[i][0] * S, pts[i][1] * S); }
    if (fini) ctx.closePath();
    ctx.stroke();
    var r = Math.max(9, Math.min(18, S / pts.length * 0.9)), police = Math.max(14, Math.min(26, r * 1.4));
    for (i = 0; i < pts.length; i++) {
      x = pts[i][0] * S; y = pts[i][1] * S;
      var prochain = i === suivant && !fini;
      ctx.fillStyle = i < suivant ? "#7af0ff" : prochain ? "#ffe29f" : "#fff";
      ctx.beginPath(); ctx.arc(x, y, prochain ? r * 1.5 : r * 0.7, 0, 7); ctx.fill();
      if (prochain) { ctx.strokeStyle = "rgba(255,226,159,.5)"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, r * 2.2 + Math.sin(new Date().getTime() / 200) * 3, 0, 7); ctx.stroke(); }
      if (!fini) {
        ctx.font = "bold " + police + "px 'Segoe UI',Arial,sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillStyle = prochain ? "#ffe29f" : "rgba(255,255,255,.85)";
        var av = pts[(i + pts.length - 1) % pts.length], ap = pts[(i + 1) % pts.length];
        var nx = ap[1] - av[1], ny = av[0] - ap[0], nl = Math.sqrt(nx * nx + ny * ny) || 1; nx /= nl; ny /= nl;
        if (nx * (pts[i][0] - .5) + ny * (pts[i][1] - .5) < 0) { nx = -nx; ny = -ny; } // vers l'extérieur
        ctx.fillText(i + 1, x + nx * r * 2.4, y + ny * r * 2.4);
      }
    }
    if (fini) { ctx.font = "bold 46px 'Segoe UI',Arial,sans-serif"; ctx.textAlign = "center"; ctx.fillStyle = "#fff"; ctx.fillText(forme.nom, S / 2, S - 30); }
  }
  function toucher(cx, cy) {
    if (fini) return;
    var rc = toile.getBoundingClientRect(), x = (cx - rc.left) / rc.width * S, y = (cy - rc.top) / rc.height * S;
    var p = pts[suivant], d = Math.sqrt(Math.pow(p[0] * S - x, 2) + Math.pow(p[1] * S - y, 2));
    if (d < Math.max(30, S / pts.length)) {
      suivant++; Touchy.note(330 + suivant * 18, 0.12, "triangle");
      if (suivant === pts.length) { fini = true; dessiner(); setTimeout(function () { prog.gagne(forme.nom + " 🎉"); }, 900); return; }
      dessiner();
    }
  }
  Touchy.glisser(toile, { debut: toucher, bouge: toucher });
  setInterval(function () { if (!fini && pts) dessiner(); }, 120);
  document.getElementById("rejouer").addEventListener("click", function () { Touchy.bip(880); prog.recharger(); });
  document.getElementById("maison").addEventListener("click", function () { Touchy.accueil(); });
})();
