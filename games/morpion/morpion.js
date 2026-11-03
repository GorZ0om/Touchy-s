// Morpion Touchy's : mode 2 joueurs ou contre l'ordi (facile, il fait parfois des erreurs exprès).
(function () {
  var LIGNES = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  var NOMS = { X: "Rose", O: "Jaune" };
  var plateau, joueur, mode, fini, cases = [];
  var grille = document.getElementById("grille"), msg = document.getElementById("msg");

  for (var i = 0; i < 9; i++) {
    var c = document.createElement("div");
    c.className = "case";
    c.setAttribute("data-i", i);
    c.addEventListener("click", function () { jouerHumain(+this.getAttribute("data-i")); });
    grille.appendChild(c); cases.push(c);
  }

  function $(id) { return document.getElementById(id); }
  function montrer(id) { $("choix").className = "ecran" + (id === "choix" ? "" : " cache"); $("jeu").className = "ecran" + (id === "jeu" ? "" : " cache"); }

  function nouvelle() {
    plateau = ["","","","","","","","",""]; joueur = "X"; fini = false;
    for (var i = 0; i < 9; i++) { cases[i].className = "case"; cases[i].innerHTML = ""; }
    annonce();
  }
  function annonce() {
    msg.style.color = joueur === "X" ? "#ff9a9e" : "#ffe29f";
    msg.innerHTML = (mode === 1 && joueur === "O") ? "Touchy réfléchit..." : "À toi, " + NOMS[joueur] + " !";
  }
  function gagnant(p) {
    for (var i = 0; i < LIGNES.length; i++) {
      var l = LIGNES[i];
      if (p[l[0]] && p[l[0]] === p[l[1]] && p[l[1]] === p[l[2]]) return l;
    }
    return null;
  }
  function poser(i) {
    plateau[i] = joueur;
    cases[i].innerHTML = joueur === "X" ? "X" : "O";
    cases[i].className = "case " + joueur.toLowerCase();
    var l = gagnant(plateau);
    if (l) {
      fini = true; Touchy.bip(523); setTimeout(function () { Touchy.bip(784); }, 180);
      for (var k = 0; k < 3; k++) cases[l[k]].className += " gagne";
      msg.innerHTML = (mode === 1 && joueur === "O") ? "Touchy a gagné ! Rejoue !" : "Bravo " + NOMS[joueur] + " ! &#127881;";
      return;
    }
    if (plateau.join("").length === 9) { fini = true; msg.style.color = "#7af0ff"; msg.innerHTML = "Égalité ! &#11088;"; return; }
    joueur = joueur === "X" ? "O" : "X";
    annonce();
  }
  function jouerHumain(i) {
    if (fini || plateau[i] || (mode === 1 && joueur === "O")) return;
    Touchy.bip(660); poser(i);
    if (mode === 1 && !fini) setTimeout(jouerOrdi, 700);
  }
  function chercher(signe) { // case qui complète une ligne pour "signe"
    for (var i = 0; i < 9; i++) {
      if (plateau[i]) continue;
      plateau[i] = signe; var ok = gagnant(plateau); plateau[i] = "";
      if (ok) return i;
    }
    return -1;
  }
  function jouerOrdi() {
    var i = chercher("O");
    if (i < 0 && Math.random() < 0.7) i = chercher("X"); // bloque 7 fois sur 10 : battable
    if (i < 0 && !plateau[4] && Math.random() < 0.5) i = 4;
    if (i < 0) { var libres = []; for (var k = 0; k < 9; k++) if (!plateau[k]) libres.push(k); i = libres[Math.floor(Math.random() * libres.length)]; }
    Touchy.bip(440); poser(i);
  }

  var boutons = document.querySelectorAll("[data-mode]");
  for (var b = 0; b < boutons.length; b++) boutons[b].addEventListener("click", function () {
    mode = +this.getAttribute("data-mode"); Touchy.bip(880); montrer("jeu"); nouvelle();
  });
  $("rejouer").addEventListener("click", function () { Touchy.bip(880); if (mode) nouvelle(); });
  $("maison").addEventListener("click", function () { Touchy.accueil(); });
})();
