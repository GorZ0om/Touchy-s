// Mot secret (pendu sans pendu) : deviner le mot de l'image lettre par lettre. Mots plus longs, plus de lettres et moins d'étoiles à chaque niveau.
(function () {
  var MOTS = [
    [["BUS", "🚌"], ["NEZ", "👃"], ["RAT", "🐀"], ["SAC", "👜"], ["LIT", "🛏️"], ["COQ", "🐓"]],
    [["CHAT", "🐱"], ["LUNE", "🌙"], ["ROSE", "🌹"], ["PAIN", "🍞"], ["OURS", "🐻"], ["LOUP", "🐺"], ["ROBE", "👗"]],
    [["POMME", "🍎"], ["CHIEN", "🐶"], ["TIGRE", "🐯"], ["POULE", "🐔"], ["NUAGE", "☁️"], ["PIZZA", "🍕"], ["LAPIN", "🐰"], ["TRAIN", "🚆"]],
    [["MOUTON", "🐑"], ["BANANE", "🍌"], ["CERISE", "🍒"], ["CITRON", "🍋"], ["CADEAU", "🎁"], ["BATEAU", "⛵"], ["CAMION", "🚚"], ["SOLEIL", "☀️"], ["FRAISE", "🍓"], ["TORTUE", "🐢"]],
    [["CHATEAU", "🏰"], ["DAUPHIN", "🐬"], ["CERISES", "🍒"], ["VOITURE", "🚗"], ["CHAPEAU", "🎩"], ["COCHON", "🐷"], ["CITROUILLE", "🎃"]],
    [["PINGOUIN", "🐧"], ["ELEPHANT", "🐘"], ["ESCARGOT", "🐌"], ["CHOCOLAT", "🍫"], ["PARAPLUIE", "☂️"], ["ORDINATEUR", "💻"], ["CROCODILE", "🐊"]]
  ];
  // [lettres montrées au départ, lettres en plus sur le clavier (99 = alphabet), étoiles]
  var NIV = [[1, 3, 6], [1, 4, 6], [0, 6, 6], [0, 10, 5], [0, 99, 6], [0, 99, 4]];
  var PARTIE = 3, ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  var $ = function (id) { return document.getElementById(id); };
  var N, liste, q, mot, trouve, vies, actif;

  function charger(n) { N = n; liste = Touchy.melanger(MOTS[n].slice()); q = 0; nouveau(); }
  function nouveau() {
    var cfg = NIV[N], i; mot = liste[q][0]; trouve = {}; vies = cfg[2]; actif = true;
    $("image").innerHTML = liste[q][1];
    for (i = 0; i < cfg[0]; i++) trouve[mot.charAt(i)] = true;
    var lettres = [];
    if (cfg[1] >= 26) lettres = ABC.split("");
    else {
      for (i = 0; i < mot.length; i++) if (lettres.indexOf(mot.charAt(i)) < 0) lettres.push(mot.charAt(i));
      var intrus = Touchy.melanger(ABC.split("")), k = 0;
      for (i = 0; i < intrus.length && k < cfg[1]; i++) if (lettres.indexOf(intrus[i]) < 0) { lettres.push(intrus[i]); k++; }
      lettres.sort();
    }
    var cl = $("clavier"); cl.innerHTML = "";
    for (i = 0; i < lettres.length; i++) {
      var b = document.createElement("button"); b.innerHTML = lettres[i]; 
      if (trouve[lettres[i]]) b.className += " bon";
      b.addEventListener("click", taper); cl.appendChild(b);
    }
    afficher();
  }
  function afficher() {
    var h = "", i, fin = true;
    for (i = 0; i < mot.length; i++) { var l = mot.charAt(i); h += "<div>" + (trouve[l] ? l : "") + "</div>"; if (!trouve[l]) fin = false; }
    $("mot").innerHTML = h;
    var v = ""; for (i = 0; i < NIV[N][2]; i++) v += i < vies ? "⭐" : "☆";
    $("vies").innerHTML = v;
    return fin;
  }
  function taper() {
    var l = this.innerHTML;
    if (!actif || this.className.indexOf("bon") >= 0 || this.className.indexOf("faux") >= 0) return;
    if (mot.indexOf(l) >= 0) { trouve[l] = true; this.className += " bon"; Touchy.bip(880); }
    else { vies--; this.className += " faux"; Touchy.note(180, 0.4, "square", 0.15); }
    var fin = afficher();
    if (fin) {
      actif = false; q++;
      setTimeout(function () { if (q >= PARTIE) prog.gagne("Bravo ! 🎉"); else { Touchy.bip(1047); nouveau(); } }, 1100);
    } else if (vies <= 0) {
      actif = false;
      for (var i = 0; i < mot.length; i++) trouve[mot.charAt(i)] = true; afficher();
      setTimeout(function () {
        var o = document.createElement("div"); o.className = "bravo";
        o.innerHTML = "<p>Le mot était " + mot + " !</p><button class='gros c1'>Réessayer &#8635;</button>";
        document.body.appendChild(o); Touchy.note(300, 0.5);
        o.getElementsByTagName("button")[0].addEventListener("click", function () { document.body.removeChild(o); prog.recharger(); });
      }, 900);
    }
  }

  var prog = Touchy.progression("pendu_niveau", NIV.length, charger);
  $("rejouer").addEventListener("click", function () { Touchy.bip(880); prog.recharger(); });
  $("maison").addEventListener("click", function () { Touchy.accueil(); });
})();
