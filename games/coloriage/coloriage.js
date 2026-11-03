// Coloriage : choisir une couleur puis toucher une zone du dessin. Les dessins gardent leurs couleurs quand on change.
(function () {
  var COULEURS = ["#e53935", "#fb8c00", "#fdd835", "#43a047", "#1e88e5", "#8e24aa", "#ec407a", "#6d4c41", "#212121", "#ffffff"];
  var couleur = COULEURS[0], n = 0, memoire = [];
  var zone = document.getElementById("zone"), choix = document.getElementById("choix");

  function sauver() { memoire[n] = zone.innerHTML; }
  function afficher(i, vierge) {
    if (zone.firstChild) sauver();
    n = i;
    zone.innerHTML = (!vierge && memoire[n]) || DESSINS[n];
    var z = zone.querySelectorAll(".z");
    for (var k = 0; k < z.length; k++) z[k].addEventListener("click", function () { this.setAttribute("fill", couleur); Touchy.bip(600 + Math.random() * 300); });
  }

  // Palette
  var outils = document.getElementById("outils"), pastilles = [];
  for (var i = 0; i < COULEURS.length; i++) (function (c) {
    var p = document.createElement("div"); p.className = "pastille" + (c === couleur ? " choisi" : ""); p.style.background = c;
    p.addEventListener("click", function () {
      couleur = c; Touchy.bip(700);
      for (var k = 0; k < pastilles.length; k++) pastilles[k].className = "pastille";
      p.className = "pastille choisi";
    });
    outils.appendChild(p); pastilles.push(p);
  })(COULEURS[i]);

  // Galerie de vignettes
  var vignettes = document.getElementById("vignettes");
  function ouvrirGalerie() {
    sauver(); vignettes.innerHTML = "";
    for (var i = 0; i < DESSINS.length; i++) (function (j) {
      var v = document.createElement("div"); v.className = "vignette"; v.innerHTML = memoire[j] || DESSINS[j];
      v.addEventListener("click", function () { choix.className = "cache"; afficher(j); Touchy.bip(880); });
      vignettes.appendChild(v);
    })(i);
    choix.className = ""; choix.scrollTop = 0; Touchy.bip(700);
  }

  document.getElementById("galerie").addEventListener("click", ouvrirGalerie);
  document.getElementById("fermer").addEventListener("click", function () { choix.className = "cache"; });
  document.getElementById("suivant").addEventListener("click", function () { afficher((n + 1) % DESSINS.length); Touchy.bip(880); });
  document.getElementById("effacer").addEventListener("click", function () { memoire[n] = null; zone.innerHTML = ""; afficher(n, true); Touchy.bip(300); });
  document.getElementById("maison").addEventListener("click", function () { Touchy.accueil(); });
  afficher(0);
})();
