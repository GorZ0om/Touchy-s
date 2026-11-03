// Tri : glisser chaque objet dans la bonne boîte, par forme ou par couleur.
(function () {
  var FORMES = {
    rond: '<circle cx="50" cy="50" r="42"/>',
    carre: '<rect x="10" y="10" width="80" height="80" rx="8"/>',
    triangle: '<path d="M50 8 L94 88 H6z"/>',
    etoile: '<path d="M50 5 L61 37 L95 37 L68 58 L78 92 L50 72 L22 92 L32 58 L5 37 L39 37z"/>'
  };
  var NOMS_FORMES = ["rond", "carre", "triangle", "etoile"];
  var COULEURS = { rouge: "#e53935", bleu: "#1e88e5", jaune: "#fdd835", vert: "#43a047" };
  var NOMS_COULEURS = ["rouge", "bleu", "jaune", "vert"];
  var aire = document.getElementById("aire"), zoneBoites = document.getElementById("boites");
  var mode = "forme", objets = [], boites = [], restants = 0, haut = 20;

  function svg(forme, couleur, contour) {
    return '<svg viewBox="0 0 100 100"><g fill="' + (contour ? "none" : couleur) + '" stroke="' + (contour ? couleur : "#fff") + '" stroke-width="' + (contour ? 6 : 4) + '" stroke-dasharray="' + (contour ? "10 6" : "0") + '" stroke-linejoin="round">' + FORMES[forme] + '</g></svg>';
  }
  function nouvelle() {
    for (var i = 0; i < objets.length; i++) if (objets[i].parentNode) aire.removeChild(objets[i]);
    objets = []; boites = []; zoneBoites.innerHTML = "";
    var cles = mode === "forme" ? NOMS_FORMES : NOMS_COULEURS;
    for (i = 0; i < 4; i++) {
      var b = document.createElement("div"); b.className = "boite"; b.cle = cles[i]; b.compte = 0;
      b.innerHTML = (mode === "forme" ? svg(cles[i], "#7af0ff", true) : svg("rond", COULEURS[cles[i]], false)) + "<b></b>";
      zoneBoites.appendChild(b); boites.push(b);
    }
    var W = aire.clientWidth, Hh = aire.clientHeight - 190, liste = [];
    for (i = 0; i < 8; i++) liste.push({ forme: NOMS_FORMES[Math.floor(Math.random() * 4)], couleur: NOMS_COULEURS[Math.floor(Math.random() * 4)] });
    for (i = 0; i < 4; i++) liste[i][mode] = cles[i]; // chaque boîte reçoit au moins un objet
    Touchy.melanger(liste);
    restants = liste.length;
    var cols = 4, pasX = (W - 140) / (cols - 1), pasY = Math.max(120, (Hh - 120) / 1);
    for (i = 0; i < liste.length; i++) {
      var o = document.createElement("div"); o.className = "objet"; o.forme = liste[i].forme; o.couleur = liste[i].couleur;
      o.innerHTML = svg(o.forme, COULEURS[o.couleur], false);
      o.departX = Math.round(15 + (i % cols) * pasX + (Math.random() - 0.5) * 40);
      o.departY = Math.round(10 + Math.floor(i / cols) * Math.min(pasY, Hh / 2) + (Math.random() - 0.5) * 20);
      o.departX = Math.max(20, Math.min(W - 135, o.departX)); o.departY = Math.max(10, o.departY);
      o.style.left = o.departX + "px"; o.style.top = o.departY + "px";
      aire.appendChild(o); objets.push(o); preparer(o);
    }
  }
  function boiteSous(x, y) {
    for (var i = 0; i < boites.length; i++) { var r = boites[i].getBoundingClientRect(); if (x > r.left - 20 && x < r.right + 20 && y > r.top - 30 && y < r.bottom + 20) return boites[i]; }
    return null;
  }
  function preparer(o) {
    var dx, dy;
    Touchy.glisser(o, {
      debut: function (x, y) { if (o.range) return; var r = aire.getBoundingClientRect(); dx = x - r.left - o.offsetLeft; dy = y - r.top - o.offsetTop; o.className = "objet prise"; o.style.zIndex = ++haut; Touchy.bip(600); },
      bouge: function (x, y) { if (o.range) return; var r = aire.getBoundingClientRect(); o.style.left = (x - r.left - dx) + "px"; o.style.top = (y - r.top - dy) + "px"; },
      fin: function (x, y) {
        if (o.range) return;
        var b = boiteSous(x, y);
        if (b && b.cle === o[mode]) {
          o.range = true; aire.removeChild(o); b.compte++; b.getElementsByTagName("b")[0].innerHTML = b.compte;
          b.className = "boite bien"; setTimeout(function () { b.className = "boite"; }, 400);
          Touchy.bip(988);
          if (--restants === 0) setTimeout(function () { Touchy.bravo("Tout est bien rangé ! 🎉", "Encore ↻", nouvelle); }, 300);
        } else {
          if (b) Touchy.note(180, 0.3, "square", 0.12);
          o.className = "objet retour"; o.style.left = o.departX + "px"; o.style.top = o.departY + "px";
          setTimeout(function () { o.className = "objet"; }, 320);
        }
      }
    });
  }
  var boutons = document.getElementById("modes").getElementsByTagName("button");
  for (var i = 0; i < boutons.length; i++) boutons[i].addEventListener("click", function () {
    for (var k = 0; k < boutons.length; k++) boutons[k].className = "";
    this.className = "choisi"; mode = this.getAttribute("data-m"); Touchy.bip(880); nouvelle();
  });
  document.getElementById("rejouer").addEventListener("click", function () { Touchy.bip(880); nouvelle(); });
  document.getElementById("maison").addEventListener("click", function () { Touchy.accueil(); });
  nouvelle();
})();
