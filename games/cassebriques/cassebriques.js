// Casse-astéroïdes : renvoyer la balle avec la soucoupe pour casser tous les astéroïdes. Plus de rangées, des astéroïdes durs et une balle plus rapide.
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
  // [rangées, colonnes, rangées dures (2 coups), vitesse balle, largeur raquette, vies]
  var NIV = [[2, 6, 0, 300, 240, 5], [3, 7, 0, 340, 220, 4], [3, 8, 1, 380, 200, 4], [4, 8, 2, 420, 185, 3], [5, 9, 2, 460, 170, 3], [5, 10, 4, 500, 155, 3], [6, 10, 6, 550, 140, 3]];
  var COUL = ["#ff6f91", "#ffd166", "#7af0ff", "#a1ffce", "#c3b1ff", "#ff9a9e"];
  var cfg, p, balle, colle, briques, vies, restant, eclats;

  function charger(n) {
    cfg = NIV[n]; p = { x: W / 2 }; vies = cfg[5]; briques = []; eclats = [];
    var bw = (W - 40 * K) / cfg[1], bh = Math.min(56 * K, (H * 0.45) / cfg[0]);
    for (var r = 0; r < cfg[0]; r++) for (var c = 0; c < cfg[1]; c++)
      briques.push({ x: 20 * K + c * bw + 4 * K, y: 70 * K + r * bh + 4 * K, w: bw - 8 * K, h: bh - 8 * K, pv: r < cfg[2] ? 2 : 1, coul: COUL[r % COUL.length], g: Math.random() });
    restant = briques.length; poser(); lancer();
  }
  function poser() { colle = true; balle = { x: p.x, y: H - 80 * K, vx: 0, vy: 0, v: cfg[3] * K }; }
  function appui() { if (colle && jeton) { colle = false; var a = rnd(-0.4, 0.4); balle.vx = Math.sin(a) * balle.v; balle.vy = -Math.cos(a) * balle.v; Touchy.bip(660); } }
  function maj(dt) {
    var L = cfg[4] * K, R = 14 * K, py = H - 50 * K, vmax = 1800 * K * dt;
    if (doigt) p.x += Math.max(-vmax, Math.min(vmax, doigt.x - p.x));
    p.x = Math.max(L / 2, Math.min(W - L / 2, p.x));
    for (var e = eclats.length - 1; e >= 0; e--) { eclats[e].t -= dt; eclats[e].x += eclats[e].vx * dt; eclats[e].y += eclats[e].vy * dt; if (eclats[e].t <= 0) eclats.splice(e, 1); }
    if (colle) { balle.x = p.x; balle.y = py - 26 * K; return; }
    // petits pas pour ne pas traverser les briques
    var n = Math.ceil(balle.v * dt / (R * 0.8)), s;
    for (s = 0; s < n; s++) {
      balle.x += balle.vx * dt / n; balle.y += balle.vy * dt / n;
      if (balle.x < R) { balle.x = R; balle.vx = Math.abs(balle.vx); }
      if (balle.x > W - R) { balle.x = W - R; balle.vx = -Math.abs(balle.vx); }
      if (balle.y < R) { balle.y = R; balle.vy = Math.abs(balle.vy); }
      if (balle.vy > 0 && balle.y + R > py - 12 * K && balle.y < py + 12 * K && Math.abs(balle.x - p.x) < L / 2 + R) {
        var a = Math.max(-1, Math.min(1, (balle.x - p.x) / (L / 2))) * 1.05;
        balle.vx = Math.sin(a) * balle.v; balle.vy = -Math.cos(a) * balle.v; Touchy.bip(520);
      }
      for (var i = 0; i < briques.length; i++) {
        var b = briques[i]; if (!b.pv) continue;
        var cx = Math.max(b.x, Math.min(b.x + b.w, balle.x)), cy = Math.max(b.y, Math.min(b.y + b.h, balle.y));
        if (dist(cx, cy, balle.x, balle.y) > R) continue;
        var dx = balle.x - (b.x + b.w / 2), dy = balle.y - (b.y + b.h / 2);
        if (Math.abs(dx) / b.w > Math.abs(dy) / b.h) balle.vx = dx > 0 ? Math.abs(balle.vx) : -Math.abs(balle.vx);
        else balle.vy = dy > 0 ? Math.abs(balle.vy) : -Math.abs(balle.vy);
        b.pv--;
        if (!b.pv) {
          restant--; Touchy.bip(700 + 20 * (briques.length - restant) % 600);
          for (var k = 0; k < 6; k++) eclats.push({ x: b.x + b.w / 2, y: b.y + b.h / 2, vx: rnd(-200, 200) * K, vy: rnd(-200, 200) * K, t: 0.5, c: b.coul });
          balle.v *= 1.01; var m = balle.v / Math.sqrt(balle.vx * balle.vx + balle.vy * balle.vy); balle.vx *= m; balle.vy *= m;
          if (!restant) return victoire("Bravo ! Tous les astéroïdes ! 🎉");
        } else Touchy.bip(400);
        break;
      }
    }
    if (balle.y > H + R) { vies--; Touchy.note(180, 0.5, "sawtooth", 0.2); if (vies <= 0) return oups("Plus de balles !"); poser(); }
  }
  function dessiner() {
    fond(0);
    for (var i = 0; i < briques.length; i++) {
      var b = briques[i]; if (!b.pv) continue;
      ctx.fillStyle = b.pv > 1 ? "#6d5a8a" : b.coul; ctx.beginPath();
      var r = Math.min(b.h, b.w) / 2.2; ctx.moveTo(b.x + r, b.y); ctx.lineTo(b.x + b.w - r, b.y); ctx.quadraticCurveTo(b.x + b.w, b.y, b.x + b.w, b.y + r); ctx.lineTo(b.x + b.w, b.y + b.h - r); ctx.quadraticCurveTo(b.x + b.w, b.y + b.h, b.x + b.w - r, b.y + b.h); ctx.lineTo(b.x + r, b.y + b.h); ctx.quadraticCurveTo(b.x, b.y + b.h, b.x, b.y + b.h - r); ctx.lineTo(b.x, b.y + r); ctx.quadraticCurveTo(b.x, b.y, b.x + r, b.y); ctx.fill();
      ctx.fillStyle = "rgba(0,0,0,.18)"; // cratères
      ctx.beginPath(); ctx.arc(b.x + b.w * (0.25 + b.g * 0.2), b.y + b.h * 0.4, b.h * 0.16, 0, 7); ctx.arc(b.x + b.w * 0.7, b.y + b.h * (0.55 + b.g * 0.15), b.h * 0.11, 0, 7); ctx.fill();
      if (b.pv > 1) { ctx.strokeStyle = "#c3b1ff"; ctx.lineWidth = 3; ctx.stroke(); }
    }
    for (i = 0; i < eclats.length; i++) { ctx.fillStyle = eclats[i].c; ctx.globalAlpha = eclats[i].t * 2; ctx.fillRect(eclats[i].x, eclats[i].y, 8 * K, 8 * K); }
    ctx.globalAlpha = 1;
    var L = cfg[4] * K, py = H - 50 * K;
    ctx.fillStyle = "#7af0ff"; ctx.shadowColor = "#7af0ff"; ctx.shadowBlur = 16; ctx.fillRect(p.x - L / 2, py - 10 * K, L, 20 * K); ctx.shadowBlur = 0;
    emoji("🚀", p.x, py + 6 * K, 60 * K);
    ctx.fillStyle = "#fff"; ctx.shadowColor = "#fff"; ctx.shadowBlur = 14; ctx.beginPath(); ctx.arc(balle.x, balle.y, 14 * K, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
    coeursDessin(vies, cfg[5]);
    if (colle) texte("Touche pour lancer la balle !", W / 2, H * 0.7, 40 * K, "#ffe29f");
  }
  var prog = brancher("cassebriques_niveau", NIV.length, charger);
})();
