// Puissance 4 : aligner 4 pions. À deux, ou contre Touchy qui devient plus fort à chaque niveau gagné.
(function () {
  var C = 7, L = 6, NOMS = { r: "Rose", j: "Jaune" };
  // Niveaux de Touchy : profondeur de réflexion (0 = au hasard, -1 = gagne si possible, -2 = gagne ou bloque)
  var NIVEAUX = [0, -1, -2, 2, 4, 6];
  var grille, joueur, mode = 0, fini, cases = [], prof = 0, zone = document.getElementById("grille"), msg = document.getElementById("msg");
  var prog = Touchy.progression("puissance4_niveau", NIVEAUX.length, function (n) { prof = NIVEAUX[n]; if (mode) nouvelle(); });

  function construire() {
    zone.innerHTML = ""; cases = [];
    var h = document.getElementById("jeu").parentNode.clientHeight - 90, t = Math.floor(Math.min((h - 20) / L, 860 / C)) - 10;
    for (var x = 0; x < C; x++) {
      var col = document.createElement("div"); col.className = "col"; col.setAttribute("data-x", x);
      cases.push([]);
      for (var y = 0; y < L; y++) { var tr = document.createElement("div"); tr.className = "trou"; tr.style.width = tr.style.height = t + "px"; col.appendChild(tr); cases[x].push(tr); }
      col.addEventListener("click", function () { jouerHumain(+this.getAttribute("data-x")); });
      zone.appendChild(col);
    }
  }
  function nouvelle() {
    grille = []; for (var x = 0; x < C; x++) { grille.push([]); for (var y = 0; y < L; y++) grille[x].push(""); }
    joueur = "r"; fini = false; construire(); annonce();
    document.getElementById("niv").style.visibility = document.getElementById("zero").style.visibility = mode === 1 ? "visible" : "hidden";
  }
  function annonce() {
    msg.style.color = joueur === "r" ? "#ff9a9e" : "#ffe29f";
    msg.innerHTML = mode === 1 && joueur === "j" ? "Touchy réfléchit..." : "À toi, " + NOMS[joueur] + " !";
  }
  function bas(g, x) { for (var y = L - 1; y >= 0; y--) if (!g[x][y]) return y; return -1; }
  function aligne(g, x, y) {
    var p = g[x][y], D = [[1, 0], [0, 1], [1, 1], [1, -1]];
    for (var i = 0; i < 4; i++) {
      var ligne = [[x, y]];
      for (var s = -1; s <= 1; s += 2) for (var k = 1; k < 4; k++) {
        var a = x + D[i][0] * k * s, b = y + D[i][1] * k * s;
        if (a < 0 || a >= C || b < 0 || b >= L || g[a][b] !== p) break;
        ligne.push([a, b]);
      }
      if (ligne.length >= 4) return ligne;
    }
    return null;
  }
  function poser(x) {
    var y = bas(grille, x); if (y < 0) return false;
    grille[x][y] = joueur;
    cases[x][y].innerHTML = '<div class="pion ' + joueur + '"></div>';
    Touchy.note(joueur === "r" ? 440 : 550, 0.15, "triangle");
    var l = aligne(grille, x, y);
    if (l) {
      fini = true;
      for (var i = 0; i < l.length; i++) cases[l[i][0]][l[i][1]].firstChild.className += " gagne";
      if (mode === 1 && joueur === "r") { msg.innerHTML = "Tu as battu Touchy !"; setTimeout(function () { prog.gagne("Tu as battu Touchy ! 🎉"); }, 900); }
      else if (mode === 1) msg.innerHTML = "Touchy a gagné... Rejoue ! ↻";
      else { msg.innerHTML = "Bravo " + NOMS[joueur] + " ! 🎉"; Touchy.bip(784); }
      return true;
    }
    var plein = true; for (var c = 0; c < C; c++) if (!grille[c][0]) plein = false;
    if (plein) { fini = true; msg.style.color = "#7af0ff"; msg.innerHTML = "Égalité ! ↻"; return true; }
    joueur = joueur === "r" ? "j" : "r"; annonce(); return true;
  }
  function jouerHumain(x) {
    if (fini || (mode === 1 && joueur === "j")) return;
    if (!poser(x)) { Touchy.bip(200); return; }
    if (mode === 1 && !fini) setTimeout(jouerTouchy, 600);
  }

  // --- Intelligence de Touchy
  function coupsPossibles(g) { var r = [], ordre = [3, 2, 4, 1, 5, 0, 6]; for (var i = 0; i < 7; i++) if (!g[ordre[i]][0]) r.push(ordre[i]); return r; }
  function gagnant(g, p) { var cs = coupsPossibles(g); for (var i = 0; i < cs.length; i++) { var y = bas(g, cs[i]); g[cs[i]][y] = p; var ok = aligne(g, cs[i], y); g[cs[i]][y] = ""; if (ok) return cs[i]; } return -1; }
  function score(g) { // évaluation : alignements ouverts
    var s = 0, D = [[1, 0], [0, 1], [1, 1], [1, -1]];
    for (var x = 0; x < C; x++) for (var y = 0; y < L; y++) for (var d = 0; d < 4; d++) {
      var j = 0, r = 0, ok = true;
      for (var k = 0; k < 4; k++) { var a = x + D[d][0] * k, b = y + D[d][1] * k; if (a < 0 || a >= C || b < 0 || b >= L) { ok = false; break; } if (g[a][b] === "j") j++; else if (g[a][b] === "r") r++; }
      if (!ok || (j && r)) continue;
      s += j === 3 ? 50 : j === 2 ? 5 : 0; s -= r === 3 ? 60 : r === 2 ? 5 : 0;
    }
    for (y = 0; y < L; y++) { if (g[3][y] === "j") s += 3; if (g[3][y] === "r") s -= 3; }
    return s;
  }
  function minimax(g, p, a, b, maxi) {
    var cs = coupsPossibles(g);
    if (!cs.length) return 0;
    if (p === 0) return score(g);
    var meilleur = maxi ? -1e9 : 1e9;
    for (var i = 0; i < cs.length; i++) {
      var x = cs[i], y = bas(g, x); g[x][y] = maxi ? "j" : "r";
      var v = aligne(g, x, y) ? (maxi ? 100000 + p : -100000 - p) : minimax(g, p - 1, a, b, !maxi);
      g[x][y] = "";
      if (maxi) { if (v > meilleur) meilleur = v; if (v > a) a = v; } else { if (v < meilleur) meilleur = v; if (v < b) b = v; }
      if (a >= b) break;
    }
    return meilleur;
  }
  function jouerTouchy() {
    var cs = coupsPossibles(grille), x = -1;
    if (prof === 0) x = cs[Math.floor(Math.random() * cs.length)];
    else if (prof < 0) {
      x = gagnant(grille, "j");
      if (x < 0 && prof === -2) x = gagnant(grille, "r");
      if (x < 0) x = prof === -2 && Math.random() < 0.5 ? cs[0] : cs[Math.floor(Math.random() * cs.length)];
    } else {
      var meilleur = -1e9;
      for (var i = 0; i < cs.length; i++) {
        var y = bas(grille, cs[i]); grille[cs[i]][y] = "j";
        var v = aligne(grille, cs[i], y) ? 1e6 : minimax(grille, prof - 1, -1e9, 1e9, false);
        grille[cs[i]][y] = "";
        if (v > meilleur) { meilleur = v; x = cs[i]; }
      }
    }
    poser(x);
  }

  var boutons = document.querySelectorAll("[data-mode]");
  for (var b = 0; b < boutons.length; b++) boutons[b].addEventListener("click", function () {
    mode = +this.getAttribute("data-mode"); Touchy.bip(880);
    document.getElementById("choix").className = "cache"; document.getElementById("jeu").className = "";
    nouvelle();
  });
  document.getElementById("niv").style.visibility = "hidden";
  document.getElementById("rejouer").addEventListener("click", function () { Touchy.bip(880); if (mode) nouvelle(); });
  document.getElementById("maison").addEventListener("click", function () { Touchy.accueil(); });
})();
