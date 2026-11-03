// Simon des couleurs : Touchy allume des planètes, il faut toucher la même suite. Plus longue et plus rapide à chaque niveau.
(function () {
  // [nombre de planètes, longueur à atteindre, vitesse (ms)]
  var NIV = [[3, 3, 800], [4, 4, 700], [4, 6, 600], [4, 8, 500], [6, 8, 450], [6, 10, 380], [6, 12, 320]];
  var COUL = ["#e53935", "#43a047", "#1e88e5", "#fdd835", "#8e24aa", "#fb8c00"];
  var ICO = ["🚀", "👽", "🌍", "⭐", "🌙", "☀️"];
  var SON = [262, 330, 392, 523, 440, 587];
  var aire = document.getElementById("aire"), zone = document.getElementById("pads"), msg = document.getElementById("msg");
  var N, BUT, VIT, suite, k, ecoute, pads, jeton = 0;

  function charger(n) {
    N = NIV[n][0]; BUT = NIV[n][1]; VIT = NIV[n][2]; jeton++;
    var h = Math.min(aire.clientHeight - 90, 560), w = Math.min(aire.clientWidth - 40, 900);
    zone.style.width = w + "px"; zone.style.height = h + "px"; zone.innerHTML = ""; pads = [];
    var cols = N <= 4 ? (N === 3 ? 3 : 2) : 3, rows = Math.ceil(N / cols), d = Math.floor(Math.min(w / cols, h / rows) - 24);
    for (var i = 0; i < N; i++) {
      var p = document.createElement("div"), c = i % cols, r = Math.floor(i / cols);
      p.className = "pad"; p.style.width = p.style.height = d + "px"; p.style.lineHeight = d + "px";
      p.style.left = Math.floor((w - cols * (d + 24)) / 2 + c * (d + 24) + 12) + "px";
      p.style.top = Math.floor((h - rows * (d + 24)) / 2 + r * (d + 24) + 12) + "px";
      p.style.background = "radial-gradient(circle at 35% 30%,#fff," + COUL[i] + " 45%," + COUL[i] + ")";
      p.style.fontSize = Math.floor(d * 0.4) + "px"; p.innerHTML = ICO[i];
      p.setAttribute("data-i", i);
      p.addEventListener(window.PointerEvent ? "pointerdown" : "mousedown", function (e) { e.preventDefault(); toucher(+this.getAttribute("data-i")); });
      zone.appendChild(p); pads.push(p);
    }
    suite = []; ajouter(); montrer(jeton, 900);
  }
  function ajouter() { suite.push(Math.floor(Math.random() * N)); }
  function allumer(i, ms) {
    pads[i].className = "pad on"; Touchy.note(SON[i], ms / 1000, "triangle", 0.3);
    setTimeout(function () { if (pads[i]) pads[i].className = "pad"; }, ms * 0.7);
  }
  function montrer(j, attente) {
    ecoute = false; k = 0; msg.innerHTML = "Regarde bien... (" + suite.length + "/" + BUT + ")";
    var i = 0;
    function suivant() {
      if (j !== jeton) return;
      if (i >= suite.length) { ecoute = true; msg.innerHTML = "À toi !"; return; }
      allumer(suite[i++], VIT); setTimeout(suivant, VIT);
    }
    setTimeout(suivant, attente);
  }
  function toucher(i) {
    if (!ecoute) return;
    allumer(i, 300);
    if (i !== suite[k]) {
      ecoute = false; Touchy.note(150, 0.6, "sawtooth", 0.2);
      msg.innerHTML = "Oups ! Regarde encore."; montrer(jeton, 1300); return;
    }
    k++;
    if (k === suite.length) {
      ecoute = false;
      if (suite.length >= BUT) { setTimeout(function () { prog.gagne("Bravo ! Quelle mémoire ! 🌟"); }, 500); return; }
      msg.innerHTML = "Super !"; ajouter(); montrer(jeton, 1000);
    }
  }

  var prog = Touchy.progression("simon_niveau", NIV.length, charger);
  document.getElementById("rejouer").addEventListener("click", function () { Touchy.bip(880); prog.recharger(); });
  document.getElementById("maison").addEventListener("click", function () { Touchy.accueil(); });
})();
