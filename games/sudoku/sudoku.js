// Sudoku d'images : chaque image une seule fois par ligne, par colonne (et par carré). Grilles de plus en plus grandes et vides.
(function () {
  // [taille, carré (l x h) ou 0, cases vides]
  var NIV = [[3, 0, 2], [3, 0, 4], [4, [2, 2], 4], [4, [2, 2], 7], [4, [2, 2], 10], [6, [3, 2], 10], [6, [3, 2], 16], [6, [3, 2], 22]];
  var IMG = ["🐱", "🐶", "🐸", "🐵", "🐷", "🐼"];
  var aire = document.getElementById("aire"), grille = document.getElementById("grille"), pal = document.getElementById("pal"), msg = document.getElementById("msg");
  var S, sol, jeu, sel, cases, reste;

  function generer(S, B) {
    var g = [], r, c, perm = Touchy.melanger([0, 1, 2, 3, 4, 5].slice(0, S));
    for (r = 0; r < S; r++) { g.push([]); for (c = 0; c < S; c++) g[r].push(B ? (B[0] * (r % B[1]) + Math.floor(r / B[1]) + c) % S : (r + c) % S); }
    // mélange des lignes à l'intérieur des bandes, puis des colonnes à l'intérieur des piles
    var bh = B ? B[1] : 1, bw = B ? B[0] : 1;
    var lignes = melBlocs(S, bh), cols = melBlocs(S, bw), res = [];
    for (r = 0; r < S; r++) { res.push([]); for (c = 0; c < S; c++) res[r].push(perm[g[lignes[r]][cols[c]]]); }
    return res;
  }
  function melBlocs(S, t) { // permutation qui garde les blocs de taille t
    var nb = S / t, ordre = Touchy.melanger(range(nb)), res = [];
    for (var i = 0; i < nb; i++) { var dans = Touchy.melanger(range(t)); for (var j = 0; j < t; j++) res.push(ordre[i] * t + dans[j]); }
    return res;
  }
  function range(n) { var t = []; for (var i = 0; i < n; i++) t.push(i); return t; }

  function charger(n) {
    S = NIV[n][0]; var B = NIV[n][1]; sol = generer(S, B); jeu = []; reste = NIV[n][2];
    var toutes = Touchy.melanger(range(S * S)).slice(0, reste), r, c;
    for (r = 0; r < S; r++) { jeu.push([]); for (c = 0; c < S; c++) jeu[r].push(sol[r][c]); }
    for (var i = 0; i < toutes.length; i++) jeu[Math.floor(toutes[i] / S)][toutes[i] % S] = -1;
    var T = Math.floor(Math.min((aire.clientHeight - 180) / S, 130)), g = 6;
    grille.innerHTML = ""; cases = [];
    grille.style.width = grille.style.height = (S * T + g) + "px";
    for (r = 0; r < S; r++) for (c = 0; c < S; c++) {
      var d = document.createElement("div"), ex = B ? Math.floor(c / B[0]) * 6 : 0, ey = B ? Math.floor(r / B[1]) * 6 : 0;
      d.className = "cs" + (jeu[r][c] < 0 ? " vide" : " fixe");
      d.style.left = (c * T + g + ex) + "px"; d.style.top = (r * T + g + ey) + "px";
      d.style.width = d.style.height = (T - g) + "px"; d.style.lineHeight = (T - g) + "px"; d.style.fontSize = Math.floor(T * 0.62) + "px";
      d.innerHTML = jeu[r][c] < 0 ? "" : IMG[jeu[r][c]];
      d.setAttribute("data-i", r * S + c);
      d.addEventListener("click", function () { choisir(+this.getAttribute("data-i")); });
      grille.appendChild(d); cases.push(d);
    }
    if (B) { grille.style.width = (S * T + g + (S / B[0] - 1) * 6) + "px"; grille.style.height = (S * T + g + (S / B[1] - 1) * 6) + "px"; }
    pal.innerHTML = "";
    for (var k = 0; k < S; k++) {
      var p = document.createElement("div"); p.innerHTML = IMG[k]; p.setAttribute("data-k", k);
      p.addEventListener("click", function () { poser(+this.getAttribute("data-k")); });
      pal.appendChild(p);
    }
    sel = -1; for (r = 0; r < S * S; r++) if (jeu[Math.floor(r / S)][r % S] < 0) { choisir(r, true); break; }
    msg.innerHTML = B ? "Une seule fois par ligne, colonne et carré !" : "Une seule fois par ligne et par colonne !";
  }
  function choisir(i, muet) {
    if (jeu[Math.floor(i / S)][i % S] >= 0) return;
    if (sel >= 0) cases[sel].className = "cs vide";
    sel = i; cases[i].className = "cs vide sel"; if (!muet) Touchy.bip(660);
  }
  function poser(k) {
    if (sel < 0) return;
    var r = Math.floor(sel / S), c = sel % S, d = cases[sel];
    if (sol[r][c] !== k) {
      Touchy.note(180, 0.4, "square", 0.15); d.innerHTML = IMG[k]; d.className = "cs vide sel non";
      setTimeout(function () { if (jeu[r][c] < 0) { d.innerHTML = ""; d.className = "cs vide" + (sel === r * S + c ? " sel" : ""); } }, 700);
      return;
    }
    jeu[r][c] = k; d.innerHTML = IMG[k]; d.className = "cs ok"; Touchy.bip(880); sel = -1; reste--;
    if (!reste) return setTimeout(function () { prog.gagne("Bravo ! Grille finie ! 🎉"); }, 500);
    for (var j = 1; j <= S * S; j++) { var i = (r * S + c + j) % (S * S); if (jeu[Math.floor(i / S)][i % S] < 0) { choisir(i, true); break; } }
  }

  var prog = Touchy.progression("sudoku_niveau", NIV.length, charger);
  document.getElementById("rejouer").addEventListener("click", function () { Touchy.bip(880); prog.recharger(); });
  document.getElementById("maison").addEventListener("click", function () { Touchy.accueil(); });
})();
