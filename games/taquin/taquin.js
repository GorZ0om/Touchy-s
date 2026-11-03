// Taquin : faire glisser les tuiles pour les remettre dans l'ordre. Plateau plus grand et plus mélangé à chaque niveau.
(function () {
  // [colonnes, lignes, coups de mélange]
  var NIV = [[2, 2, 6], [3, 2, 10], [3, 3, 12], [3, 3, 30], [3, 3, 80], [4, 3, 60], [4, 4, 60], [4, 4, 150]];
  var COUL = ["#c2185b", "#11998e", "#ff8c00", "#5b3cc4", "#1e88e5", "#43a047", "#e53935", "#8e24aa"];
  var aire = document.getElementById("aire"), plateau = document.getElementById("plateau"), msg = document.getElementById("msg");
  var C, L, T, pos, tuiles, fini, coups;

  function charger(n) {
    C = NIV[n][0]; L = NIV[n][1]; var m = NIV[n][2], i;
    T = Math.floor(Math.min((aire.clientHeight - 80) / L, (aire.clientWidth - 60) / C, 170));
    plateau.style.width = (C * T + 8) + "px"; plateau.style.height = (L * T + 8) + "px"; plateau.innerHTML = "";
    pos = []; tuiles = []; fini = false; coups = 0;
    for (i = 0; i < C * L; i++) pos.push(i); // pos[case] = numéro de tuile (C*L-1 = trou)
    var trou = C * L - 1, avant = -1;
    for (i = 0; i < m; i++) { // mélange par vrais coups : toujours faisable
      var v = voisins(trou), choix = [];
      for (var k = 0; k < v.length; k++) if (v[k] !== avant) choix.push(v[k]);
      var c = choix[Math.floor(Math.random() * choix.length)];
      pos[trou] = pos[c]; pos[c] = C * L - 1; avant = trou; trou = c;
    }
    if (range()) return charger(n);
    for (i = 0; i < C * L - 1; i++) {
      var d = document.createElement("div"); d.className = "tq";
      d.style.width = d.style.height = (T - 8) + "px"; d.style.lineHeight = (T - 8) + "px"; d.style.fontSize = Math.floor(T * 0.5) + "px";
      d.style.background = COUL[Math.floor(i / C) % COUL.length]; d.innerHTML = i + 1;
      d.setAttribute("data-t", i);
      d.addEventListener("click", function () { toucher(+this.getAttribute("data-t")); });
      plateau.appendChild(d); tuiles.push(d);
    }
    placer(); msg.innerHTML = "Range les numéros dans l'ordre !";
  }
  function voisins(i) {
    var x = i % C, y = (i - x) / C, v = [];
    if (x > 0) v.push(i - 1); if (x < C - 1) v.push(i + 1); if (y > 0) v.push(i - C); if (y < L - 1) v.push(i + C);
    return v;
  }
  function range() { for (var i = 0; i < pos.length; i++) if (pos[i] !== i) return false; return true; }
  function placer() {
    for (var i = 0; i < pos.length; i++) {
      var t = pos[i]; if (t === C * L - 1) continue;
      var d = tuiles[t]; d.style.left = ((i % C) * T + 8) + "px"; d.style.top = (Math.floor(i / C) * T + 8) + "px";
      d.className = "tq" + (t === i ? " bien" : "");
    }
  }
  function toucher(t) {
    if (fini) return;
    var i = pos.indexOf(t), trou = pos.indexOf(C * L - 1), x = i % C, y = Math.floor(i / C), tx = trou % C, ty = Math.floor(trou / C), pas;
    if (x === tx) pas = ty > y ? -C : C; else if (y === ty) pas = tx > x ? -1 : 1; else return Touchy.bip(200);
    while (trou !== i) { pos[trou] = pos[trou + pas]; trou += pas; } // fait glisser toute la rangée
    pos[i] = C * L - 1; coups++; Touchy.bip(520 + 20 * (coups % 10)); placer();
    if (range()) { fini = true; setTimeout(function () { prog.gagne("Bravo ! En " + coups + " coups ! 🎉"); }, 400); }
  }

  var prog = Touchy.progression("taquin_niveau", NIV.length, charger);
  document.getElementById("rejouer").addEventListener("click", function () { Touchy.bip(880); prog.recharger(); });
  document.getElementById("maison").addEventListener("click", function () { Touchy.accueil(); });
})();
