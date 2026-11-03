// Pong spatial : renvoyer la balle avec sa raquette (en bas) contre Touchy (en haut). Balle et Touchy plus rapides à chaque niveau.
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
  // [points pour gagner, vitesse balle, vitesse de Touchy, largeur raquette]
  var NIV = [[3, 280, 160, 230], [3, 330, 220, 210], [4, 380, 280, 190], [5, 430, 340, 170], [5, 490, 410, 155], [6, 550, 480, 140], [7, 620, 560, 125]];
  var cfg, moi, lui, balle, pts, ptsLui, pause, erreur;

  function charger(n) { cfg = NIV[n]; moi = { x: W / 2 }; lui = { x: W / 2 }; pts = ptsLui = 0; service(1); lancer(); }
  function service(vers) {
    var a = rnd(-0.5, 0.5);
    balle = { x: W / 2, y: H / 2, vx: Math.sin(a) * cfg[1] * K, vy: vers * Math.cos(a) * cfg[1] * K, v: cfg[1] * K };
    pause = 1.2; erreur = rnd(-0.4, 0.4);
  }
  function maj(dt) {
    var L = cfg[3] * K, demi = L / 2, R = 16 * K, ym = H - 50 * K, yl = 50 * K, vmax = 1800 * K * dt;
    if (doigt) moi.x += Math.max(-vmax, Math.min(vmax, doigt.x - moi.x));
    moi.x = Math.max(demi, Math.min(W - demi, moi.x));
    // Touchy suit la balle, avec un petit décalage et une vitesse limitée
    var cible = balle.vy < 0 ? balle.x + erreur * demi : W / 2, vl = cfg[2] * K * dt;
    lui.x += Math.max(-vl, Math.min(vl, cible - lui.x)); lui.x = Math.max(demi, Math.min(W - demi, lui.x));
    if (pause > 0) { pause -= dt; return; }
    balle.x += balle.vx * dt; balle.y += balle.vy * dt;
    if (balle.x < R) { balle.x = R; balle.vx = Math.abs(balle.vx); Touchy.bip(300); }
    if (balle.x > W - R) { balle.x = W - R; balle.vx = -Math.abs(balle.vx); Touchy.bip(300); }
    if (balle.vy > 0 && balle.y + R >= ym - 10 * K && balle.y < ym + 10 * K && Math.abs(balle.x - moi.x) < demi + R) renvoi(moi.x, -1, demi);
    if (balle.vy < 0 && balle.y - R <= yl + 10 * K && balle.y > yl - 10 * K && Math.abs(balle.x - lui.x) < demi + R) renvoi(lui.x, 1, demi);
    if (balle.y > H + R) { ptsLui++; Touchy.note(200, 0.4, "square", 0.15); if (ptsLui >= cfg[0]) return oups("Touchy a gagné " + ptsLui + " à " + pts + " !"); service(1); }
    if (balle.y < -R) { pts++; Touchy.bip(880); setTimeout(function () { Touchy.bip(1175); }, 120); if (pts >= cfg[0]) return victoire("Bravo ! " + pts + " à " + ptsLui + " ! 🏆"); service(-1); }
  }
  function renvoi(px, sens, demi) {
    var o = Math.max(-1, Math.min(1, (balle.x - px) / demi)), a = o * 1.0;
    balle.v *= 1.05; balle.vx = Math.sin(a) * balle.v; balle.vy = sens * Math.cos(a) * balle.v;
    if (sens > 0) erreur = rnd(-0.9, 0.9); Touchy.bip(sens < 0 ? 660 : 520);
  }
  function raquette(x, y, coul) {
    var L = cfg[3] * K, h = 22 * K;
    ctx.fillStyle = coul; ctx.shadowColor = coul; ctx.shadowBlur = 18;
    ctx.beginPath(); ctx.moveTo(x - L / 2 + h / 2, y - h / 2); ctx.lineTo(x + L / 2 - h / 2, y - h / 2); ctx.arc(x + L / 2 - h / 2, y, h / 2, -Math.PI / 2, Math.PI / 2); ctx.lineTo(x - L / 2 + h / 2, y + h / 2); ctx.arc(x - L / 2 + h / 2, y, h / 2, Math.PI / 2, Math.PI * 1.5); ctx.fill();
    ctx.shadowBlur = 0;
  }
  function dessiner() {
    fond(0);
    ctx.strokeStyle = "rgba(122,240,255,.3)"; ctx.lineWidth = 4; ctx.setLineDash ? ctx.setLineDash([16, 16]) : 0;
    ctx.beginPath(); ctx.moveTo(0, H / 2); ctx.lineTo(W, H / 2); ctx.stroke(); if (ctx.setLineDash) ctx.setLineDash([]);
    texte(ptsLui, 50 * K, H / 2 - 50 * K, 60 * K, "#ffe29f"); texte(pts, 50 * K, H / 2 + 50 * K, 60 * K, "#ff9a9e");
    emoji("👾", W - 50 * K, H / 2 - 50 * K, 50 * K); emoji("😀", W - 50 * K, H / 2 + 50 * K, 50 * K);
    raquette(lui.x, 50 * K, "#ffd166"); raquette(moi.x, H - 50 * K, "#ff6f91");
    emoji("🌕", balle.x, balle.y, 40 * K);
    if (pause > 0 && pts + ptsLui === 0) texte("Glisse ton doigt en bas !", W / 2, H / 2 + 120 * K, 40 * K, "#7af0ff");
  }
  var prog = brancher("pong_niveau", NIV.length, charger);
})();
