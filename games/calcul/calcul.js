// Calcul spatial : compter, additionner, soustraire, multiplier. 5 bonnes réponses pour passer au niveau suivant.
(function () {
  var EMOJIS = ["🚀", "⭐", "🌙", "👽", "🌍", "🛸"];
  function hasard(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  // Chaque niveau fabrique une question : { images (texte HTML), texte, reponse }
  var NIVEAUX = [
    function () { var n = hasard(1, 5), e = EMOJIS[hasard(0, 5)]; return { img: rep(e, n), txt: "Combien ?", rep: n }; },
    function () { var n = hasard(3, 10), e = EMOJIS[hasard(0, 5)]; return { img: rep(e, n), txt: "Combien ?", rep: n }; },
    function () { var a = hasard(1, 5), b = hasard(1, 5), e = EMOJIS[hasard(0, 5)]; return { img: rep(e, a) + " <b style='color:#7af0ff'>+</b> " + rep(e, b), txt: a + " + " + b + " = ?", rep: a + b }; },
    function () { var a = hasard(3, 10), b = hasard(1, a - 1), e = EMOJIS[hasard(0, 5)]; return { img: rep(e, a - b) + "<span class='barre'>" + rep(e, b) + "</span>", txt: a + " − " + b + " = ?", rep: a - b }; },
    function () { var a = hasard(4, 12), b = hasard(3, 9); return { img: "", txt: a + " + " + b + " = ?", rep: a + b }; },
    function () { var a = hasard(10, 20), b = hasard(2, 9); return { img: "", txt: a + " − " + b + " = ?", rep: a - b }; },
    function () { var a = hasard(15, 60), b = hasard(8, 39); return Math.random() < 0.5 ? { img: "", txt: a + " + " + b + " = ?", rep: a + b } : { img: "", txt: (a + b) + " − " + b + " = ?", rep: a }; },
    function () { var a = hasard(2, 5), b = hasard(1, 10); return { img: "", txt: a + " × " + b + " = ?", rep: a * b }; },
    function () { var a = hasard(3, 10), b = hasard(3, 10); return { img: "", txt: a + " × " + b + " = ?", rep: a * b }; }
  ];
  function rep(e, n) { var s = ""; for (var i = 0; i < n; i++) s += e; return s; }
  var BUT = 5, bonnes = 0, niveau = 0, q, bloque = false;
  var prog = Touchy.progression("calcul_niveau", NIVEAUX.length, function (n) { niveau = n; bonnes = 0; question(); });

  function question() {
    bloque = false;
    q = NIVEAUX[niveau]();
    document.getElementById("objets").innerHTML = q.img;
    document.getElementById("question").innerHTML = q.txt;
    var choix = [q.rep], ecart = Math.max(2, Math.round(q.rep * 0.2));
    while (choix.length < 3) { var c = q.rep + hasard(-ecart, ecart); if (c >= 0 && choix.indexOf(c) < 0) choix.push(c); }
    Touchy.melanger(choix);
    var zone = document.getElementById("reponses"); zone.innerHTML = "";
    for (var i = 0; i < 3; i++) (function (v) {
      var b = document.createElement("button"); b.innerHTML = v;
      b.addEventListener("click", function () { repondre(b, v); });
      zone.appendChild(b);
    })(choix[i]);
    var et = ""; for (i = 0; i < BUT; i++) et += i < bonnes ? "⭐" : "☆";
    document.getElementById("etoiles").innerHTML = et;
  }
  function repondre(b, v) {
    if (bloque) return;
    if (v === q.rep) {
      bloque = true; b.className = "bon"; Touchy.bip(988); bonnes++;
      if (bonnes >= BUT) { question(); bloque = true; setTimeout(function () { prog.gagne("Super calcul ! ⭐"); }, 400); }
      else setTimeout(question, 800);
    } else { b.className = "faux"; Touchy.note(180, 0.3, "square", 0.12); }
  }
  document.getElementById("rejouer").addEventListener("click", function () { Touchy.bip(880); prog.recharger(); });
  document.getElementById("maison").addEventListener("click", function () { Touchy.accueil(); });
})();
