// Memory : retrouver les paires. 3, 6 ou 8 paires.
(function () {
  var SYMBOLES = ["🚀", "🌙", "⭐", "🌍", "👽", "🛸", "☀️", "☄️", "🌈", "🐱", "🐶", "🍎"];
  var plateau = document.getElementById("plateau"), paires = 6, ouvertes = [], trouvees = 0, bloque = false;

  function nouvelle() {
    plateau.innerHTML = ""; ouvertes = []; trouvees = 0; bloque = false;
    var choix = Touchy.melanger(SYMBOLES.slice()).slice(0, paires), cartes = Touchy.melanger(choix.concat(choix));
    var colonnes = paires === 3 ? 3 : paires === 6 ? 4 : 4, lignes = cartes.length / colonnes;
    var aire = plateau.parentNode, taille = Math.floor(Math.min((aire.clientWidth - 40) / colonnes, (aire.clientHeight - 20) / lignes)) - 16;
    taille = Math.min(taille, 170);
    plateau.style.width = (colonnes * (taille + 16)) + "px";
    for (var i = 0; i < cartes.length; i++) {
      var c = document.createElement("div"); c.className = "carte";
      c.style.width = c.style.height = taille + "px";
      c.innerHTML = '<div class="dos">?</div><div class="face" style="font-size:' + Math.floor(taille * 0.6) + 'px">' + cartes[i] + '</div>';
      c.symbole = cartes[i];
      c.addEventListener("click", function () { retourner(this); });
      plateau.appendChild(c);
    }
  }
  function animer(c, ouvrir) {
    c.className += " tourne";
    setTimeout(function () { c.className = c.className.replace(" tourne", "").replace(" ouverte", "") + (ouvrir ? " ouverte" : ""); }, 150);
  }
  function retourner(c) {
    if (bloque || c.className.indexOf("ouverte") >= 0 || c.className.indexOf("trouvee") >= 0) return;
    Touchy.bip(600); animer(c, true); ouvertes.push(c);
    if (ouvertes.length < 2) return;
    bloque = true;
    var a = ouvertes[0], b = ouvertes[1]; ouvertes = [];
    if (a.symbole === b.symbole) {
      setTimeout(function () {
        a.className += " trouvee"; b.className += " trouvee"; Touchy.bip(988); bloque = false;
        if (++trouvees === paires) setTimeout(function () { Touchy.bravo("Bravo, toutes les paires ! 🎉", null, nouvelle); }, 400);
      }, 350);
    } else setTimeout(function () { animer(a, false); animer(b, false); Touchy.bip(250); bloque = false; }, 1000);
  }
  var boutons = document.getElementById("niveaux").getElementsByTagName("button");
  for (var i = 0; i < boutons.length; i++) boutons[i].addEventListener("click", function () {
    for (var k = 0; k < boutons.length; k++) boutons[k].className = "";
    this.className = "choisi"; paires = +this.getAttribute("data-n"); Touchy.bip(880); nouvelle();
  });
  document.getElementById("rejouer").addEventListener("click", function () { Touchy.bip(880); nouvelle(); });
  document.getElementById("maison").addEventListener("click", function () { Touchy.accueil(); });
  window.addEventListener("resize", nouvelle);
  nouvelle();
})();
