// Jeu des différences : trouver ce qui change entre les deux images. Plus d'objets et plus de différences à chaque niveau.
(function () {
  var EMOJIS = ["🚀", "⭐", "🌙", "👽", "🌍", "🛸", "☀️", "☄️", "🌟", "🐱", "🎈", "🍎", "👾", "🌞", "🌈", "☁️"];
  // [objets, différences]
  var NIVEAUX = [[5, 1], [8, 2], [10, 3], [14, 4], [18, 5], [24, 6], [30, 7]];
  var g = document.getElementById("g"), d = document.getElementById("d"), compte = document.getElementById("compte");
  var W, H, diffs, trouvees, fini;
  var prog = Touchy.progression("differences_niveau", NIVEAUX.length, charger);

  function charger(n) {
    var nb = NIVEAUX[n][0], nd = NIVEAUX[n][1];
    var aire = g.parentNode.parentNode;
    W = Math.floor(Math.min((aire.clientWidth - 60) / 2, (aire.clientHeight - 80) * 0.95)); H = Math.floor(Math.min(aire.clientHeight - 80, W * 1.05));
    g.style.width = d.style.width = W + "px"; g.style.height = d.style.height = H + "px";
    g.innerHTML = d.innerHTML = ""; trouvees = 0; fini = false;
    // placer les objets sur une grille (pas de chevauchement)
    var cols = Math.ceil(Math.sqrt(nb * W / H)), lignes = Math.ceil(nb / cols) + (nb > 10 ? 1 : 0), cw = W / cols, ch = H / lignes;
    var cellules = []; for (var i = 0; i < cols * lignes; i++) cellules.push(i);
    Touchy.melanger(cellules);
    var objets = [], taille = Math.floor(Math.min(cw, ch) * 0.62);
    for (i = 0; i < nb; i++) {
      var c = cellules[i], x = (c % cols) * cw + (cw - taille) / 2 + (Math.random() - 0.5) * cw * 0.2, y = Math.floor(c / cols) * ch + (ch - taille) / 2 + (Math.random() - 0.5) * ch * 0.2;
      objets.push({ e: EMOJIS[Math.floor(Math.random() * EMOJIS.length)], x: x, y: y, t: taille * (0.8 + Math.random() * 0.4) });
    }
    // choisir les différences : objet changé, disparu ou agrandi
    var choix = Touchy.melanger(objets.slice()).slice(0, nd); diffs = [];
    for (i = 0; i < choix.length; i++) {
      var o = choix[i], type = Math.floor(Math.random() * 3), autre = { e: o.e, x: o.x, y: o.y, t: o.t };
      if (type === 0) { do { autre.e = EMOJIS[Math.floor(Math.random() * EMOJIS.length)]; } while (autre.e === o.e); }
      else if (type === 1) autre.e = "";
      else { autre.t = o.t * 1.4; autre.x = Math.max(0, Math.min(W - autre.t, o.x - o.t * 0.2)); autre.y = Math.max(0, Math.min(H - autre.t, o.y - o.t * 0.2)); }
      o.autre = autre; diffs.push({ x: o.x + o.t / 2, y: o.y + o.t / 2, r: Math.max(o.t, autre.t) * 0.75, ok: false });
    }
    for (i = 0; i < objets.length; i++) { poser(g, objets[i]); poser(d, objets[i].autre || objets[i]); }
    maj();
  }
  function poser(p, o) {
    if (!o.e) return;
    var s = document.createElement("span"); s.innerHTML = o.e; s.style.fontSize = Math.round(o.t) + "px";
    s.style.left = Math.round(o.x) + "px"; s.style.top = Math.round(o.y) + "px";
    p.appendChild(s);
  }
  function maj() { compte.innerHTML = "Trouvées : " + trouvees + " / " + diffs.length; }
  function toucher(p, ev) {
    if (fini) return;
    var r = p.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top;
    for (var i = 0; i < diffs.length; i++) {
      var df = diffs[i];
      if (!df.ok && Math.sqrt(Math.pow(df.x - x, 2) + Math.pow(df.y - y, 2)) < Math.max(45, df.r)) {
        df.ok = true; trouvees++; Touchy.bip(988);
        var pans = [g, d];
        for (var k = 0; k < 2; k++) { var c = document.createElement("div"); c.className = "rond-trouve"; c.style.left = (df.x - df.r) + "px"; c.style.top = (df.y - df.r) + "px"; c.style.width = c.style.height = (df.r * 2) + "px"; pans[k].appendChild(c); }
        maj();
        if (trouvees === diffs.length) { fini = true; setTimeout(function () { prog.gagne("Tout trouvé ! Quel œil ! 👀"); }, 600); }
        return;
      }
    }
    Touchy.note(180, 0.2, "square", 0.1);
  }
  g.addEventListener("click", function (e) { toucher(g, e); });
  d.addEventListener("click", function (e) { toucher(d, e); });
  document.getElementById("rejouer").addEventListener("click", function () { Touchy.bip(880); prog.recharger(); });
  document.getElementById("maison").addEventListener("click", function () { Touchy.accueil(); });
})();
