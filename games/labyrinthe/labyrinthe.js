// Labyrinthe au doigt : guider la fusée jusqu'à la planète sans traverser les murs. Le labyrinthe grandit à chaque victoire.
(function () {
  var TAILLES = [[3, 2], [4, 3], [5, 3], [6, 4], [7, 4], [8, 5], [9, 5], [10, 6]];
  var aire = document.getElementById("aire"), toile = document.getElementById("toile"), ctx = toile.getContext("2d");
  var niveau = 0, C, L, T, murs, chemin, fini;
  try { niveau = Math.min(+localStorage.getItem("labyrinthe_niveau") || 0, TAILLES.length - 1); } catch (e) {}

  // murs[y][x] = {h, b, g, d} : true = mur. Génération par exploration aléatoire (labyrinthe parfait).
  function generer() {
    C = TAILLES[niveau][0]; L = TAILLES[niveau][1]; murs = []; var vu = [], x, y;
    for (y = 0; y < L; y++) { murs.push([]); vu.push([]); for (x = 0; x < C; x++) { murs[y].push({ h: true, b: true, g: true, d: true }); vu[y].push(false); } }
    var pile = [[0, 0]]; vu[0][0] = true;
    while (pile.length) {
      var c = pile[pile.length - 1], v = [];
      if (c[1] > 0 && !vu[c[1] - 1][c[0]]) v.push([0, -1, "h", "b"]);
      if (c[1] < L - 1 && !vu[c[1] + 1][c[0]]) v.push([0, 1, "b", "h"]);
      if (c[0] > 0 && !vu[c[1]][c[0] - 1]) v.push([-1, 0, "g", "d"]);
      if (c[0] < C - 1 && !vu[c[1]][c[0] + 1]) v.push([1, 0, "d", "g"]);
      if (!v.length) { pile.pop(); continue; }
      var s = v[Math.floor(Math.random() * v.length)], nx = c[0] + s[0], ny = c[1] + s[1];
      murs[c[1]][c[0]][s[2]] = false; murs[ny][nx][s[3]] = false; vu[ny][nx] = true; pile.push([nx, ny]);
    }
    chemin = [[0, 0]]; fini = false;
    T = Math.floor(Math.min((aire.clientWidth - 40) / C, (aire.clientHeight - 30) / L));
    toile.width = C * T; toile.height = L * T;
    document.getElementById("niv").innerHTML = "Niveau " + (niveau + 1);
    dessiner();
  }
  function emoji(t, x, y, taille) { ctx.font = taille + "px 'Segoe UI Emoji','Apple Color Emoji','Noto Color Emoji',sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(t, x, y); }
  function dessiner() {
    ctx.clearRect(0, 0, toile.width, toile.height);
    // traînée
    ctx.strokeStyle = "rgba(255,226,159,.85)"; ctx.lineWidth = T * 0.22; ctx.lineCap = ctx.lineJoin = "round";
    ctx.beginPath();
    for (var i = 0; i < chemin.length; i++) { var px = chemin[i][0] * T + T / 2, py = chemin[i][1] * T + T / 2; if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py); }
    ctx.stroke();
    // murs
    ctx.strokeStyle = "#7af0ff"; ctx.lineWidth = Math.max(4, T * 0.08); ctx.lineCap = "round";
    ctx.beginPath();
    for (var y = 0; y < L; y++) for (var x = 0; x < C; x++) {
      var m = murs[y][x], a = x * T, b = y * T;
      if (m.h) { ctx.moveTo(a, b); ctx.lineTo(a + T, b); }
      if (m.g) { ctx.moveTo(a, b); ctx.lineTo(a, b + T); }
      if (y === L - 1 && m.b) { ctx.moveTo(a, b + T); ctx.lineTo(a + T, b + T); }
      if (x === C - 1 && m.d) { ctx.moveTo(a + T, b); ctx.lineTo(a + T, b + T); }
    }
    ctx.stroke();
    emoji("🌍", (C - 1) * T + T / 2, (L - 1) * T + T / 2, T * 0.6);
    var f = chemin[chemin.length - 1];
    emoji("🚀", f[0] * T + T / 2, f[1] * T + T / 2, T * 0.6);
  }
  function caseSous(x, y) { var r = toile.getBoundingClientRect(); return [Math.floor((x - r.left) / r.width * C), Math.floor((y - r.top) / r.height * L)]; }
  function suivre(x, y) {
    if (fini) return;
    var c = caseSous(x, y), f = chemin[chemin.length - 1];
    if (c[0] === f[0] && c[1] === f[1]) return;
    if (chemin.length > 1) { var p = chemin[chemin.length - 2]; if (c[0] === p[0] && c[1] === p[1]) { chemin.pop(); dessiner(); return; } }
    var dx = c[0] - f[0], dy = c[1] - f[1];
    if (Math.abs(dx) + Math.abs(dy) !== 1) return;
    var m = murs[f[1]][f[0]];
    if ((dx === 1 && m.d) || (dx === -1 && m.g) || (dy === 1 && m.b) || (dy === -1 && m.h)) { Touchy.note(150, 0.1); return; }
    chemin.push(c); Touchy.note(400 + chemin.length * 15, 0.08, "triangle", 0.15); dessiner();
    if (c[0] === C - 1 && c[1] === L - 1) {
      fini = true;
      var dernier = niveau === TAILLES.length - 1;
      setTimeout(function () {
        Touchy.bravo(dernier ? "Tu es un vrai pilote ! 🏆" : "Arrivé sur la planète ! 🌍", dernier ? "Encore ↻" : "Plus grand ➤", function () {
          if (!dernier) niveau++;
          try { localStorage.setItem("labyrinthe_niveau", niveau); } catch (e) {}
          generer();
        });
      }, 300);
    }
  }
  Touchy.glisser(toile, { debut: suivre, bouge: suivre });
  document.getElementById("rejouer").addEventListener("click", function () { Touchy.bip(880); generer(); });
  // Remise à zéro (retour au niveau 1) avec confirmation
  document.getElementById("zero").addEventListener("click", function () {
    Touchy.bip(440);
    var o = document.createElement("div"); o.className = "bravo";
    o.innerHTML = '<p>Recommencer au niveau 1 ?</p><button class="gros c1">Non</button><button class="gros c2">Oui, au d\u00e9but</button>';
    document.body.appendChild(o);
    var b = o.getElementsByTagName("button");
    b[0].addEventListener("click", function () { document.body.removeChild(o); Touchy.bip(880); });
    b[1].addEventListener("click", function () {
      document.body.removeChild(o); Touchy.bip(880); niveau = 0;
      try { localStorage.setItem("labyrinthe_niveau", 0); } catch (e) {}
      generer();
    });
  });
  document.getElementById("maison").addEventListener("click", function () { Touchy.accueil(); });
  window.addEventListener("resize", generer);
  generer();
})();
