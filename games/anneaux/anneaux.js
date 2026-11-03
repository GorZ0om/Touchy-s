// Lancer d'anneaux : l'anneau se balance en bas, toucher l'écran au bon moment pour le lancer sur une planète. Planètes qui bougent et anneau plus rapide ensuite.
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
  // [planètes, anneaux à réussir, lancers, vitesse anneau, vitesse planètes, tolérance]
  var NIV = [[1, 3, 6, 220, 0, 62], [2, 4, 7, 280, 0, 52], [3, 5, 8, 340, 0, 46], [3, 5, 7, 380, 70, 42], [3, 6, 8, 440, 110, 38], [4, 7, 9, 500, 150, 34], [4, 8, 9, 570, 190, 30]];
  var PLA = ["🌍", "🌕", "🌞", "🌎", "🌏"];
  var cfg, an, vol, plots, reussis, lances, info;

  function charger(n) {
    cfg = NIV[n]; plots = []; reussis = 0; lances = cfg[2]; vol = null; info = null;
    for (var i = 0; i < cfg[0]; i++) plots.push({ x: W * (i + 1) / (cfg[0] + 1), y: H * 0.3 + (i % 2) * 40 * K, v: cfg[4] * K * (i % 2 ? 1 : -1), e: PLA[i % PLA.length], n: 0 });
    an = { x: W / 2, v: cfg[3] * K }; lancer();
  }
  function appui() {
    if (vol || !lances) return;
    vol = { x: an.x, y: H - 70 * K, t: 0 }; lances--; Touchy.bip(600);
  }
  function maj(dt) {
    an.x += an.v * dt;
    if (an.x < 60 * K) { an.x = 60 * K; an.v = Math.abs(an.v); } if (an.x > W - 60 * K) { an.x = W - 60 * K; an.v = -Math.abs(an.v); }
    for (var i = 0; i < plots.length; i++) {
      var p = plots[i]; p.x += p.v * dt;
      if (p.x < 70 * K) { p.x = 70 * K; p.v = Math.abs(p.v); } if (p.x > W - 70 * K) { p.x = W - 70 * K; p.v = -Math.abs(p.v); }
    }
    if (info) { info.t -= dt; if (info.t <= 0) info = null; }
    if (vol) {
      var avant = vol.y; vol.y -= 900 * K * dt; vol.t += dt;
      for (i = 0; i < plots.length; i++) {
        p = plots[i];
        if (avant >= p.y && vol.y < p.y && Math.abs(vol.x - p.x) < cfg[5] * K) {
          p.n++; reussis++; vol = null; info = { t: 0.8, x: p.x, y: p.y - 90 * K, ok: true };
          Touchy.bip(880); setTimeout(function () { Touchy.bip(1175); }, 120);
          if (reussis >= cfg[1]) return victoire("Bravo ! " + reussis + " anneaux ! 🎉");
          break;
        }
      }
      if (vol && vol.y < -40 * K) { vol = null; info = { t: 0.8, x: W / 2, y: H / 2, ok: false }; Touchy.note(200, 0.3, "square", 0.12); }
    }
    if (!vol && reussis + lances < cfg[1]) return oups("Plus assez d'anneaux !");
  }
  function anneau(x, y, s, a) {
    ctx.save(); ctx.globalAlpha = a || 1; ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 10 * K; ctx.shadowColor = "#ffd166"; ctx.shadowBlur = 12;
    ctx.beginPath(); if (ctx.ellipse) ctx.ellipse(x, y, s, s * 0.38, 0, 0, 7); else ctx.arc(x, y, s * 0.6, 0, 7); ctx.stroke(); ctx.restore();
  }
  function dessiner() {
    fond(0);
    for (var i = 0; i < plots.length; i++) {
      var p = plots[i];
      ctx.strokeStyle = "rgba(122,240,255,.25)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(p.x, p.y, cfg[5] * K, 0, 7); ctx.stroke();
      emoji(p.e, p.x, p.y, 100 * K);
      for (var k = 0; k < p.n; k++) anneau(p.x, p.y + 10 * K - k * 12 * K, 62 * K, 0.9);
    }
    if (vol) anneau(vol.x, vol.y, 50 * K);
    else if (lances) {
      ctx.strokeStyle = "rgba(255,226,159,.25)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(an.x, H - 100 * K); ctx.lineTo(an.x, 0); ctx.stroke();
      anneau(an.x, H - 70 * K, 50 * K);
    }
    if (info) texte(info.ok ? "Gagné !" : "Raté !", info.x, info.y, 50 * K, info.ok ? "#a1ffce" : "#ff9a9e");
    texte("✅ " + reussis + " / " + cfg[1], 100 * K, 36 * K, 34 * K, "#a1ffce");
    texte("Anneaux : " + lances, W - 120 * K, 36 * K, 34 * K, "#ffe29f");
    if (lances === cfg[2] && !vol) texte("Touche l'écran pour lancer !", W / 2, H * 0.62, 40 * K, "#7af0ff");
  }
  var prog = brancher("anneaux_niveau", NIV.length, charger);
})();
