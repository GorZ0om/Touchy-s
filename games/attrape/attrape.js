// Attrape les étoiles : déplacer la soucoupe pour attraper les étoiles et éviter les météores. Plus vite et plus de météores à chaque niveau.
(function () {
  // --- commun aux jeux d'adresse : toile plein écran, boucle d'animation, emojis en cache, écran "Oups" ---
  var aire = document.getElementById("aire"), toile = document.getElementById("toile"), ctx = toile.getContext("2d");
  var W, H, K, jeton = 0, dernier = 0, doigt = null, cache = {};
  function taille() { W = toile.width = aire.clientWidth - 20; H = toile.height = aire.clientHeight - 10; K = H / 640; }
  function lancer() { jeton++; dernier = 0; var j = jeton; function f() { var t = new Date().getTime(); if (j !== jeton) return; var dt = dernier ? Math.min(0.05, (t - dernier) / 1000) : 0; dernier = t; maj(dt); dessiner(); requestAnimationFrame(f); } requestAnimationFrame(f); }
  function arreter() { jeton++; }
  function sprite(e, s) {
    s = Math.round(s); var k = e + s;
    if (!cache[k]) { var c = document.createElement("canvas"); c.width = c.height = Math.ceil(s * 1.3); var x = c.getContext("2d"); x.font = s + "px 'Segoe UI Emoji','Apple Color Emoji','Noto Color Emoji',sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(e, c.width / 2, c.height / 2 + s * 0.06); cache[k] = c; }
    return cache[k];
  }
  function emoji(e, x, y, s, rot) {
    var c = sprite(e, s);
    if (rot) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.drawImage(c, -c.width / 2, -c.height / 2); ctx.restore(); }
    else ctx.drawImage(c, x - c.width / 2, y - c.height / 2);
  }
  function texte(t, x, y, s, coul) { ctx.fillStyle = coul || "#fff"; ctx.font = "bold " + Math.round(s) + "px 'Segoe UI',Arial"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(t, x, y); }
  function oups(t) {
    arreter(); Touchy.note(220, 0.3, "sawtooth", 0.2); setTimeout(function () { Touchy.note(150, 0.5, "sawtooth", 0.2); }, 250);
    var o = document.createElement("div"); o.className = "bravo";
    o.innerHTML = "<p>" + t + "</p><button class='gros c1'>Réessayer &#8635;</button>";
    document.body.appendChild(o);
    o.getElementsByTagName("button")[0].addEventListener("click", function () { document.body.removeChild(o); prog.recharger(); });
  }
  function victoire(t) { arreter(); setTimeout(function () { prog.gagne(t); }, 300); }
  function dist(a, b, c, d) { var x = a - c, y = b - d; return Math.sqrt(x * x + y * y); }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  Touchy.glisser(toile, {
    debut: function (x, y) { var r = toile.getBoundingClientRect(); doigt = { x: x - r.left, y: y - r.top }; if (typeof appui === "function") appui(doigt.x, doigt.y); },
    bouge: function (x, y) { var r = toile.getBoundingClientRect(); doigt = { x: x - r.left, y: y - r.top }; },
    fin: function () { doigt = null; }
  });
  var etoilesFond = []; for (var ef = 0; ef < 60; ef++) etoilesFond.push([Math.random(), Math.random(), Math.random() * 2 + 0.5]);
  function fond(defile) {
    ctx.fillStyle = "#0b0a24"; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "rgba(255,255,255,.7)";
    for (var i = 0; i < etoilesFond.length; i++) { var e = etoilesFond[i]; if (defile) e[1] = (e[1] + defile * e[2] / H) % 1; ctx.fillRect(e[0] * W, e[1] * H, e[2], e[2]); }
  }
  function coeursDessin(n, max) { for (var k = 0; k < max; k++) emoji(k < n ? "\u2764\uFE0F" : "\uD83D\uDDA4", W - (40 + 46 * (max - 1 - k)) * K, 36 * K, 36 * K); }
  function brancher(cle, n, charger) {
    var p = Touchy.progression(cle, n, function (k) { arreter(); taille(); charger(k); });
    document.getElementById("rejouer").addEventListener("click", function () { Touchy.bip(880); p.recharger(); });
    document.getElementById("maison").addEventListener("click", function () { Touchy.accueil(); });
    return p;
  }
  // --- fin du commun ---
  // [étoiles à attraper, vitesse de chute, secondes entre deux objets, part de météores]
  var NIV = [[8, 130, 1.1, 0], [12, 170, 0.9, 0.15], [15, 220, 0.75, 0.25], [18, 270, 0.6, 0.3], [20, 320, 0.5, 0.35], [25, 380, 0.42, 0.4], [30, 450, 0.35, 0.45]];
  var cfg, joueur, objets, attente, score, coeurs, flash;

  function charger(n) { cfg = NIV[n]; joueur = { x: W / 2 }; objets = []; attente = 0.5; score = 0; coeurs = 3; flash = 0; lancer(); }
  function maj(dt) {
    var cible = doigt ? doigt.x : joueur.x, vmax = 1500 * K * dt;
    joueur.x += Math.max(-vmax, Math.min(vmax, cible - joueur.x));
    joueur.x = Math.max(50 * K, Math.min(W - 50 * K, joueur.x));
    attente -= dt; flash = Math.max(0, flash - dt);
    if (attente <= 0) {
      attente = cfg[2] * rnd(0.7, 1.3);
      var m = Math.random() < cfg[3];
      objets.push({ x: rnd(40 * K, W - 40 * K), y: -40 * K, v: cfg[1] * K * rnd(0.85, 1.25), m: m, r: 0 });
    }
    var py = H - 60 * K;
    for (var i = objets.length - 1; i >= 0; i--) {
      var o = objets[i]; o.y += o.v * dt; o.r += dt * 3;
      if (Math.abs(o.y - py) < 45 * K && Math.abs(o.x - joueur.x) < 75 * K) {
        objets.splice(i, 1);
        if (o.m) { coeurs--; flash = 0.4; Touchy.note(160, 0.35, "sawtooth", 0.2); if (coeurs <= 0) return oups("Aïe, trop de météores !"); }
        else { score++; Touchy.bip(700 + score * 15); if (score >= cfg[0]) return victoire("Bravo ! " + score + " étoiles ! ⭐"); }
      } else if (o.y > H + 50 * K) objets.splice(i, 1);
    }
  }
  function dessiner() {
    fond(1);
    for (var i = 0; i < objets.length; i++) { var o = objets[i]; emoji(o.m ? "☄️" : "⭐", o.x, o.y, 64 * K, o.m ? 0.6 : Math.sin(o.r) * 0.3); }
    emoji("🚀", joueur.x, H - 60 * K, 110 * K);
    if (flash) { ctx.fillStyle = "rgba(229,57,53," + flash + ")"; ctx.fillRect(0, 0, W, H); }
    texte("⭐ " + score + " / " + cfg[0], 110 * K, 36 * K, 36 * K, "#ffe29f");
    coeursDessin(coeurs, 3);
  }
  var prog = brancher("attrape_niveau", NIV.length, charger);
})();
