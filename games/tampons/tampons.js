// Tampons d'autocollants : choisir un autocollant et tamponner le décor (toucher ou glisser pour une traînée).
(function () {
  var CATS = [
    ["🚀", "⭐", "🌙", "👽", "💫", "🌍", "☄️"],
    ["🐶", "🐱", "🐰", "🐝", "🐢", "🐠", "🐧"],
    ["🎈", "🎁", "🎂", "🍭", "❤️", "🌸", "🌈"]
  ];
  var TAILLES = [50, 90, 150], cat = 0, choix = CATS[0][0], taille = 1, fond = 0, tampons = [], traits = [];
  var toile = document.getElementById("toile"), cx = toile.getContext("2d"), L, Ht, etoiles = [];
  function dimension() {
    L = toile.width = toile.clientWidth; Ht = toile.height = toile.clientHeight;
    etoiles = []; for (var i = 0; i < 120; i++) etoiles.push([Math.random() * L, Math.random() * Ht, Math.random() * 2 + 0.5]);
    dessiner();
  }
  // Trois décors dessinés au canvas : espace, Lune, planète rouge
  function decor() {
    var g = cx.createLinearGradient(0, 0, 0, Ht), i;
    var ciel = [["#0d0b26", "#3b2a7a"], ["#05051a", "#1a1a4a"], ["#2a0a3a", "#a03a3a"]][fond];
    g.addColorStop(0, ciel[0]); g.addColorStop(1, ciel[1]); cx.fillStyle = g; cx.fillRect(0, 0, L, Ht);
    cx.fillStyle = "#fff";
    for (i = 0; i < etoiles.length; i++) { cx.globalAlpha = 0.4 + etoiles[i][2] / 4; cx.beginPath(); cx.arc(etoiles[i][0], etoiles[i][1], etoiles[i][2], 0, 7); cx.fill(); }
    cx.globalAlpha = 1;
    if (fond === 1 || fond === 2) {
      cx.fillStyle = fond === 1 ? "#9e9e9e" : "#c1502e";
      cx.beginPath(); cx.moveTo(0, Ht * 0.72);
      for (i = 0; i <= 10; i++) cx.quadraticCurveTo(L * (i - 0.5) / 10, Ht * (0.66 + (i % 3) * 0.03), L * i / 10, Ht * 0.72);
      cx.lineTo(L, Ht); cx.lineTo(0, Ht); cx.fill();
      cx.fillStyle = fond === 1 ? "#757575" : "#8e3517";
      var cr = [[0.15, 0.85, 40], [0.45, 0.8, 25], [0.7, 0.9, 50], [0.9, 0.78, 20]];
      for (i = 0; i < cr.length; i++) { cx.beginPath(); cx.ellipse ? cx.ellipse(L * cr[i][0], Ht * cr[i][1], cr[i][2] * 1.6, cr[i][2] * 0.5, 0, 0, 7) : cx.arc(L * cr[i][0], Ht * cr[i][1], cr[i][2], 0, 7); cx.fill(); }
      if (fond === 1) { cx.fillStyle = "#4fc3f7"; cx.beginPath(); cx.arc(L * 0.82, Ht * 0.2, 50, 0, 7); cx.fill(); cx.fillStyle = "#66bb6a"; cx.beginPath(); cx.arc(L * 0.8, Ht * 0.19, 20, 0, 7); cx.fill(); }
    }
  }
  function tampon(t) {
    cx.save(); cx.translate(t.x, t.y); cx.rotate(t.r);
    cx.font = t.s + 'px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';
    cx.textAlign = "center"; cx.textBaseline = "middle"; cx.fillText(t.e, 0, 0); cx.restore();
  }
  function dessiner() { decor(); for (var i = 0; i < tampons.length; i++) tampon(tampons[i]); }
  function poser(x, y) {
    var r = toile.getBoundingClientRect(), t = { x: x - r.left, y: y - r.top, e: choix, s: TAILLES[taille], r: (Math.random() - 0.5) * 0.5 };
    tampons.push(t); traits[traits.length - 1]++; tampon(t);
    Touchy.note(500 + Math.random() * 600, 0.12, "sine", 0.2);
  }
  var dernier = null;
  Touchy.glisser(toile, {
    debut: function (x, y) { traits.push(0); poser(x, y); dernier = [x, y]; },
    bouge: function (x, y) { var d = TAILLES[taille] * 0.8; if (Math.abs(x - dernier[0]) + Math.abs(y - dernier[1]) > d) { poser(x, y); dernier = [x, y]; } },
    fin: function () {}
  });
  // Barre : catégorie, 7 autocollants, taille
  var barre = document.getElementById("barre");
  function bouton(html, cls, f) { var b = document.createElement("button"); b.innerHTML = html; b.className = cls || ""; b.addEventListener("click", f); barre.appendChild(b); return b; }
  function construire() {
    barre.innerHTML = "";
    bouton(["🚀", "🐶", "🎉"][cat], "outil", function () { cat = (cat + 1) % CATS.length; choix = CATS[cat][0]; Touchy.bip(700); construire(); });
    var s = document.createElement("span"); s.className = "sep"; barre.appendChild(s);
    for (var i = 0; i < 7; i++) (function (e) { bouton(e, e === choix ? "choisi" : "", function () { choix = e; Touchy.bip(880); construire(); }); })(CATS[cat][i]);
    s = document.createElement("span"); s.className = "sep"; barre.appendChild(s);
    bouton('<span style="font-size:' + [26, 40, 58][taille] + 'px">●</span>', "outil", function () { taille = (taille + 1) % 3; Touchy.bip(500 + taille * 200); construire(); });
  }
  construire();
  document.getElementById("annuler").addEventListener("click", function () { if (!traits.length) return; tampons.splice(tampons.length - traits.pop(), 1e9); Touchy.bip(400); dessiner(); });
  document.getElementById("effacer").addEventListener("click", function () {
    if (!tampons.length) return;
    var o = document.createElement("div"); o.className = "bravo";
    o.innerHTML = '<p>Tout effacer ?</p><button class="gros c1">Non</button><button class="gros c2">Oui</button>';
    document.body.appendChild(o);
    var b = o.getElementsByTagName("button");
    b[0].addEventListener("click", function () { document.body.removeChild(o); });
    b[1].addEventListener("click", function () { document.body.removeChild(o); tampons = []; traits = []; Touchy.note(300, 0.4, "triangle"); dessiner(); });
  });
  document.getElementById("fond").addEventListener("click", function () { fond = (fond + 1) % 3; Touchy.bip(660); dessiner(); });
  document.getElementById("maison").addEventListener("click", function () { Touchy.accueil(); });
  window.addEventListener("resize", dimension);
  dimension();
})();
