// Suite logique : trouver l'image qui continue (ou complète) la suite. Motifs de plus en plus longs, trou n'importe où.
(function () {
  // [motifs possibles, longueur affichée, nb de choix, trou au milieu ?]
  var NIV = [
    [["AB"], 6, 2, false], [["AB", "ABC"], 7, 3, false], [["AAB", "ABB", "ABC"], 8, 3, false],
    [["AABB", "ABCD", "AAB"], 9, 4, false], [["ABC", "AABB", "ABCD", "ABB"], 9, 4, true],
    [["ABAC", "AABC", "ABCB", "ABCDE"], 10, 4, true], [["ABACD", "AABBC", "ABCBA", "AAABC"], 11, 4, true]
  ];
  var POOL = ["🍎", "🍌", "⭐", "🌙", "🚀", "👽", "🌍", "☀️", "🐱", "🐟", "🌸", "❤️", "🔵", "🔺"];
  var PARTIE = 5;
  var zs = document.getElementById("suite"), zc = document.getElementById("choix"), pts = document.getElementById("pts"), msg = document.getElementById("msg");
  var N, q, bonne, essai, score, actif;

  function charger(n) { N = n; q = 0; score = []; question(); }
  function question() {
    var cfg = NIV[N], motif = cfg[0][Math.floor(Math.random() * cfg[0].length)], ims = Touchy.melanger(POOL.slice()), map = {}, lettres = [], i;
    for (i = 0; i < motif.length; i++) if (!map[motif.charAt(i)]) { map[motif.charAt(i)] = ims[lettres.length]; lettres.push(motif.charAt(i)); }
    var seq = []; for (i = 0; i < cfg[1]; i++) seq.push(map[motif.charAt(i % motif.length)]);
    var trou = cfg[3] && Math.random() < 0.6 ? motif.length + Math.floor(Math.random() * (cfg[1] - motif.length)) : cfg[1] - 1;
    bonne = seq[trou];
    // choix : les images du motif + des intrus, puis on garde la bonne
    var choix = [bonne], autres = [];
    for (i = 0; i < lettres.length; i++) if (map[lettres[i]] !== bonne) autres.push(map[lettres[i]]);
    autres = Touchy.melanger(autres).concat(ims.slice(lettres.length));
    while (choix.length < cfg[2]) choix.push(autres.shift());
    Touchy.melanger(choix);
    zs.innerHTML = ""; zc.innerHTML = "";
    var tc = Math.min(100, Math.floor(960 / seq.length) - 12);
    for (i = 0; i < seq.length; i++) { var d = document.createElement("div"); d.style.width = d.style.height = tc + "px"; d.style.lineHeight = (i === trou ? tc - 10 : tc) + "px"; d.style.fontSize = Math.floor(tc * 0.64) + "px"; if (i === trou) { d.className = "trou"; d.id = "trou"; d.innerHTML = "?"; } else d.innerHTML = seq[i]; zs.appendChild(d); }
    for (i = 0; i < choix.length; i++) {
      var c = document.createElement("div"); c.innerHTML = choix[i];
      c.addEventListener("click", repondre); zc.appendChild(c);
    }
    msg.innerHTML = trou === cfg[1] - 1 ? "Qu'est-ce qui vient ensuite ?" : "Qu'est-ce qui manque ?";
    essai = 0; actif = true; points();
  }
  function points() { var t = score.join(""); for (var i = score.length; i < PARTIE; i++) t += "○"; pts.innerHTML = t; }
  function repondre() {
    if (!actif || this.className === "non") return;
    if (this.innerHTML !== bonne) { this.className = "non"; essai++; Touchy.note(180, 0.4, "square", 0.15); return; }
    actif = false; Touchy.bip(880);
    var t = document.getElementById("trou"); t.className = ""; t.innerHTML = bonne;
    score.push(essai ? "☆" : "⭐"); points(); q++;
    setTimeout(function () { if (q >= PARTIE) prog.gagne("Bravo ! 🎉"); else question(); }, 900);
  }

  var prog = Touchy.progression("suite_niveau", NIV.length, charger);
  document.getElementById("rejouer").addEventListener("click", function () { Touchy.bip(880); prog.recharger(); });
  document.getElementById("maison").addEventListener("click", function () { Touchy.accueil(); });
})();
