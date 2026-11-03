// Pêche aux aliens : promener l'hameçon avec le doigt pour attraper les aliens, sans toucher les bombes, avant la fin du temps.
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
  // [aliens à pêcher, temps (s), vitesse aliens, nb aliens, bombes, vitesse hameçon]
  var NIV = [[5, 60, 70, 4, 0, 900], [7, 60, 100, 4, 0, 800], [9, 60, 130, 5, 1, 700], [10, 55, 160, 5, 2, 620], [12, 55, 190, 6, 3, 540], [14, 50, 230, 6, 4, 470], [16, 50, 270, 7, 5, 400]];
  var ALI = ["👽", "👾", "🐙", "👻"];
  var cfg, h, bestioles, pris, temps, montee, choc;

  function charger(n) {
    cfg = NIV[n]; h = { x: W / 2, y: H * 0.4 }; bestioles = []; pris = 0; temps = cfg[1]; montee = []; choc = 0;
    for (var i = 0; i < cfg[3]; i++) bestioles.push(nouvelle(false));
    for (i = 0; i < cfg[4]; i++) bestioles.push(nouvelle(true));
    lancer();
  }
  function nouvelle(bombe) {
    var g = Math.random() < 0.5;
    return { x: g ? -60 * K : W + 60 * K, y: rnd(H * 0.3, H - 50 * K), v: (g ? 1 : -1) * cfg[2] * K * rnd(0.7, 1.3), b: bombe, e: bombe ? "💣" : ALI[Math.floor(Math.random() * ALI.length)], ph: rnd(0, 6) };
  }
  function maj(dt) {
    temps -= dt; choc = Math.max(0, choc - dt);
    if (temps <= 0) return oups("Le temps est fini ! " + pris + " / " + cfg[0]);
    if (doigt && !choc) {
      var dx = doigt.x - h.x, dy = doigt.y - h.y, d = Math.sqrt(dx * dx + dy * dy), m = cfg[5] * K * dt;
      if (d > m) { h.x += dx / d * m; h.y += dy / d * m; } else { h.x = doigt.x; h.y = doigt.y; }
    }
    h.y = Math.max(H * 0.18, h.y);
    for (var i = 0; i < bestioles.length; i++) {
      var b = bestioles[i]; b.x += b.v * dt; b.ph += dt * 3;
      var by = b.y + Math.sin(b.ph) * 18 * K;
      if ((b.v > 0 && b.x > W + 80 * K) || (b.v < 0 && b.x < -80 * K)) { bestioles[i] = nouvelle(b.b); continue; }
      if (!choc && dist(b.x, by, h.x, h.y + 20 * K) < 46 * K) {
        if (b.b) { choc = 1; pris = Math.max(0, pris - 1); Touchy.note(110, 0.6, "sawtooth", 0.3); bestioles[i] = nouvelle(true); }
        else {
          pris++; montee.push({ x: b.x, y: by, e: b.e }); bestioles[i] = nouvelle(false);
          Touchy.bip(800 + pris * 25);
          if (pris >= cfg[0]) return victoire("Bravo ! " + pris + " aliens pêchés ! 🎉");
        }
      }
    }
    for (i = montee.length - 1; i >= 0; i--) { var a = montee[i]; a.x += (W - 70 * K - a.x) * dt * 4; a.y += (40 * K - a.y) * dt * 4; if (a.y < 50 * K) montee.splice(i, 1); }
  }
  function dessiner() {
    fond(0);
    // "mer" d'espace
    ctx.fillStyle = "rgba(122,240,255,.08)"; ctx.fillRect(0, H * 0.25, W, H);
    ctx.strokeStyle = "rgba(122,240,255,.35)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, H * 0.25); ctx.lineTo(W, H * 0.25); ctx.stroke();
    for (var i = 0; i < bestioles.length; i++) { var b = bestioles[i]; emoji(b.e, b.x, b.y + Math.sin(b.ph) * 18 * K, 70 * K); }
    // canne et fil
    emoji("🚀", W / 2, 30 * K, 60 * K, -Math.PI / 4 + Math.PI);
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(W / 2, 50 * K); ctx.lineTo(h.x, h.y); ctx.stroke();
    ctx.strokeStyle = choc ? "#e53935" : "#ffd166"; ctx.lineWidth = 7 * K; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(h.x, h.y); ctx.lineTo(h.x, h.y + 26 * K); ctx.arc(h.x - 13 * K, h.y + 26 * K, 13 * K, 0, Math.PI); ctx.stroke();
    if (choc) emoji("💥", h.x, h.y + 20 * K, 80 * K);
    for (i = 0; i < montee.length; i++) emoji(montee[i].e, montee[i].x, montee[i].y, 50 * K);
    texte("👽 " + pris + " / " + cfg[0], W - 120 * K, 36 * K, 34 * K, "#a1ffce");
    texte("⏱ " + Math.ceil(temps), 90 * K, 36 * K, 34 * K, temps < 10 ? "#ff9a9e" : "#ffe29f");
  }
  var prog = brancher("peche_niveau", NIV.length, charger);
})();
