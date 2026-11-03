// Fusée : glisser la fusée à gauche et à droite pour éviter les météores jusqu'à l'arrivée. Plus long, plus rapide et plus dense à chaque niveau.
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
  // [durée (s), vitesse des météores, secondes entre deux météores, taille max, dérive sur le côté]
  var NIV = [[15, 170, 0.9, 70, 0], [20, 210, 0.7, 80, 0], [25, 250, 0.55, 90, 20], [30, 300, 0.45, 100, 40], [35, 350, 0.38, 110, 60], [40, 400, 0.31, 120, 80], [45, 460, 0.26, 130, 100]];
  var cfg, f, mets, attente, temps, boum;

  function charger(n) { cfg = NIV[n]; f = { x: W / 2 }; mets = []; attente = 1; temps = 0; boum = 0; lancer(); }
  function maj(dt) {
    if (boum) { boum -= dt; if (boum <= 0) oups("Boum ! La fusée a touché un météore."); return; }
    var vmax = 1300 * K * dt, fy = H - 90 * K;
    if (doigt) f.x += Math.max(-vmax, Math.min(vmax, doigt.x - f.x));
    f.x = Math.max(40 * K, Math.min(W - 40 * K, f.x));
    temps += dt; attente -= dt;
    if (temps >= cfg[0]) return victoire("Bravo ! Fusée arrivée ! 🚀");
    if (attente <= 0 && temps < cfg[0] - 1.5) {
      attente = cfg[2] * rnd(0.6, 1.3);
      var t = rnd(50, cfg[3]) * K, x = Math.random() < 0.25 ? f.x : rnd(t / 2, W - t / 2); // parfois juste au-dessus de la fusée
      mets.push({ x: x, y: -t, t: t, v: cfg[1] * K * rnd(0.8, 1.3), dx: rnd(-cfg[4], cfg[4]) * K, r: rnd(0, 6), vr: rnd(-2, 2) });
    }
    for (var i = mets.length - 1; i >= 0; i--) {
      var m = mets[i]; m.y += m.v * dt; m.x += m.dx * dt; m.r += m.vr * dt;
      if (dist(m.x, m.y, f.x, fy) < m.t * 0.38 + 26 * K) { boum = 0.9; f.mort = m; Touchy.note(90, 0.8, "sawtooth", 0.3); return; }
      if (m.y > H + m.t) mets.splice(i, 1);
    }
  }
  function dessiner() {
    fond(boum ? 0 : 4);
    for (var i = 0; i < mets.length; i++) emoji("🌑", mets[i].x, mets[i].y, mets[i].t, mets[i].r);
    var fy = H - 90 * K;
    if (boum) emoji("💥", f.x, fy, 150 * K);
    else {
      emoji("🔥", f.x, fy + 62 * K, 40 * K, Math.PI + Math.sin(temps * 30) * 0.2);
      emoji("🚀", f.x, fy, 90 * K, -Math.PI / 4);
    }
    // barre de progression vers la planète
    var p = Math.min(1, temps / cfg[0]), bx = W - 40 * K, h = H - 140 * K;
    ctx.fillStyle = "rgba(122,240,255,.2)"; ctx.fillRect(bx - 8 * K, 70 * K, 16 * K, h);
    ctx.fillStyle = "#7af0ff"; ctx.fillRect(bx - 8 * K, 70 * K + h * (1 - p), 16 * K, h * p);
    emoji("🌍", bx, 40 * K, 50 * K);
    emoji("🚀", bx, 70 * K + h * (1 - p), 34 * K, -Math.PI / 4);
  }
  var prog = brancher("meteores_niveau", NIV.length, charger);
})();
