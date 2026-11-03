// Zeldiablo pour Touchy's : portage JS du jeu Java original (Zacharie, Valentin, Julien, Nathan).
// Règles reprises de l'original : tour par tour (les loups bougent quand le héros agit), 10 PV,
// foncer dans un loup = l'attaquer, bâton (1 case) puis katana (3 cases devant), dash de 2 cases (recharge 3 s),
// clé -> portes à clé, plaque -> bascule les portes à mécanisme, loups idiot (hasard) / malin (le suit) / alpha (plus court chemin),
// passage au niveau suivant = level up (+2 PV max, +1 dégât).
// Commandes : joystick + boutons tactiles, ou clavier (ZQSD / flèches, A ou Espace = attaque, Maj = dash).
(function () {
  var IMG = "img/";
  var DIRS = { HAUT: [0, -1], BAS: [0, 1], GAUCHE: [-1, 0], DROITE: [1, 0] };
  var LISTE_DIRS = ["HAUT", "BAS", "GAUCHE", "DROITE"];
  var DIRN = { BAS: "down", HAUT: "up", GAUCHE: "left", DROITE: "right" };
  var PV_LOUP = { "1": 2, "2": 3, "3": 4 };
  var DASH_RECHARGE = 3000;

  // ---------- Images
  var images = {};
  function img(c) { if (!images[c]) { var i = new Image(); i.src = IMG + c; images[c] = i; } return images[c]; }
  function ok(i) { return i && i.complete && i.naturalWidth; }
  var SPR = { katana: {}, attaque: {}, hit: [], claw: [], loups: { "1": [], "2": [], "3": [] } };
  SPR.pj = { BAS: ["pj/idle/BAS/pj_down_large.png", "pj/idle/BAS/pj_right_down_2.png"], HAUT: ["pj/idle/HAUT/pj_up_large.png", "pj/idle/HAUT/pj_right_up_2.png"],
             GAUCHE: ["pj/idle/GAUCHE/pj_left_large.png", "pj/idle/GAUCHE/pj_left_large_2.png"], DROITE: ["pj/idle/DROITE/pj_right_large.png", "pj/idle/DROITE/pj_right_large_2.png"] };
  var k, d;
  for (d in DIRS) {
    SPR.katana[d] = ["pj/idle_katana/" + d + "/" + DIRN[d] + "_1.png", "pj/idle_katana/" + d + "/" + DIRN[d] + "_2.png"];
    SPR.attaque[d] = [];
    for (k = 1; k <= 6; k++) SPR.attaque[d].push("pj/attack/" + d + "/pj_attack_" + DIRN[d] + "_" + k + ".png");
  }
  for (k = 1; k <= 6; k++) { SPR.hit.push("effects/hit/hit_" + k + ".png"); SPR.claw.push("effects/claw/claw_" + k + ".png"); }
  for (k = 1; k <= 4; k++) SPR.loups["1"].push("loup_idiot/idle/idle_" + k + ".png");
  for (k = 1; k <= 2; k++) { SPR.loups["2"].push("loup_malin/idle/idle_" + k + ".png"); SPR.loups["3"].push("loup_alpha/idle/idle_" + k + ".png"); }
  (function pre(o) { if (typeof o === "string") img(o); else for (var x in o) pre(o[x]); })(SPR);
  var DECOR = ["wall/wall_rock_midlarge.png", "ground/exit.png", "ground/key.png", "ground/katana.png", "ground/button_active.png", "ground/button_notactive.png", "ground/enter.png"];
  for (k = 0; k < DECOR.length; k++) img(DECOR[k]);
  for (k = 0; k < 8; k++) img("door/" + (k & 1 ? "key/" : "mechanical/") + (k & 2 ? "vertical/" : "horizontal/") + (k & 4 ? "open" : "close") + ".png");

  // ---------- État
  var toile = document.getElementById("toile"), ctx = toile.getContext("2d"), zone = document.getElementById("zone");
  var T = 34, W, H, murs, etoiles, portes, monstres, pj, sortie, entree, cle, plaque, katana, effets, fini, dernierDash = -99999;
  var niveau = 0, maintenant = 0;
  var heros = { max: 10, degat: 1, arme: "baton" }; // conservé d'un niveau à l'autre, comme Labyrinthe.pj
  try {
    niveau = +localStorage.getItem("zeldiablo_niveau") || 0;
    var h = JSON.parse(localStorage.getItem("zeldiablo_heros") || "null"); if (h && h.max) heros = h;
  } catch (e) {}
  if (niveau >= NIVEAUX.length) niveau = 0;
  function sauver() { try { localStorage.setItem("zeldiablo_niveau", niveau); localStorage.setItem("zeldiablo_heros", JSON.stringify(heros)); } catch (e) {} }

  function charger(n) {
    var g = NIVEAUX[n]; H = g.length; W = 0;
    for (var y = 0; y < H; y++) W = Math.max(W, g[y].length);
    murs = []; etoiles = []; portes = []; monstres = []; effets = []; cle = plaque = katana = null; fini = false;
    for (y = 0; y < H; y++) {
      murs.push([]); etoiles.push([]);
      for (var x = 0; x < W; x++) {
        var c = g[y].charAt(x) || "X";
        murs[y].push(c === "X");
        etoiles[y].push(Math.random() < 0.18 ? [Math.random(), Math.random(), Math.random() < 0.3 ? 2 : 1] : null);
        if (c === "P") { pj = { x: x, y: y, dir: "BAS", pv: heros.max, attaque: -1, touche: -1 }; entree = { x: x, y: y }; }
        else if (c === "S") sortie = { x: x, y: y };
        else if (PV_LOUP[c]) monstres.push({ x: x, y: y, type: c, pv: PV_LOUP[c], max: PV_LOUP[c], touche: -1 });
        else if (c === "K") cle = { x: x, y: y, pris: false };
        else if (c === "Q") plaque = { x: x, y: y, active: false };
        else if (c === "$") katana = { x: x, y: y, pris: false };
        else if (c === "9" || c === "8") portes.push({ x: x, y: y, cle: c === "9", ouverte: false });
      }
    }
    for (var i = 0; i < portes.length; i++) portes[i].verticale = mur(portes[i].x, portes[i].y - 1) && mur(portes[i].x, portes[i].y + 1);
    document.getElementById("fin").className = "cache";
    dimension(); hud();
  }

  // ---------- Règles
  function mur(x, y) { return y < 0 || y >= H || x < 0 || x >= W || murs[y][x]; }
  function porteEn(x, y) { for (var i = 0; i < portes.length; i++) if (portes[i].x === x && portes[i].y === y) return portes[i]; return null; }
  function monstreEn(x, y) { for (var i = 0; i < monstres.length; i++) if (monstres[i].x === x && monstres[i].y === y) return monstres[i]; return null; }
  function bloque(x, y) { var p = porteEn(x, y); return mur(x, y) || (p && !p.ouverte); }
  function suivant(x, y, dir) { return { x: x + DIRS[dir][0], y: y + DIRS[dir][1] }; }

  function deplacer(dir) {
    if (fini || pj.attaque >= 0) return;
    pj.dir = dir;
    var s = suivant(pj.x, pj.y, dir);
    if (mur(s.x, s.y)) return;
    if (monstreEn(s.x, s.y)) { attaquer(); return; }
    var p = porteEn(s.x, s.y);
    if (p && !p.ouverte) {
      if (p.cle && cle && cle.pris) { p.ouverte = true; Touchy.bip(988); }
      else { bulle(p.cle ? "Il faut la clé ! 🔑" : "Trouve la plaque !"); Touchy.bip(200); return; }
    }
    pj.x = s.x; pj.y = s.y;
    arriver();
    if (!fini) tourMonstres();
  }
  function arriver() {
    if (pj.x === sortie.x && pj.y === sortie.y) { gagner(); return; }
    if (cle && !cle.pris && cle.x === pj.x && cle.y === pj.y) { cle.pris = true; Touchy.bip(988); bulle("Clé trouvée ! 🔑"); }
    if (katana && !katana.pris && katana.x === pj.x && katana.y === pj.y) { katana.pris = true; heros.arme = "katana"; Touchy.bip(988); bulle("Katana ! Il frappe 3 cases ⚔️"); }
    if (plaque && plaque.x === pj.x && plaque.y === pj.y) {
      plaque.active = !plaque.active; Touchy.bip(700);
      for (var i = 0; i < portes.length; i++) if (!portes[i].cle) portes[i].ouverte = plaque.active;
      bulle(plaque.active ? "Les portes s'ouvrent !" : "Les portes se ferment...");
    }
    hud();
  }
  function attaquer() {
    if (fini || pj.attaque >= 0) return;
    pj.attaque = 0; Touchy.bip(300);
    var s = suivant(pj.x, pj.y, pj.dir), cases = [s];
    if (heros.arme === "katana") {
      var v = DIRS[pj.dir][0] === 0; // haut/bas : on balaie à gauche et à droite
      cases.push(v ? { x: s.x - 1, y: s.y } : { x: s.x, y: s.y - 1 }, v ? { x: s.x + 1, y: s.y } : { x: s.x, y: s.y + 1 });
    }
    for (var i = 0; i < cases.length; i++) {
      var m = monstreEn(cases[i].x, cases[i].y);
      if (!m) continue;
      m.pv -= heros.degat; m.touche = 0;
      if (m.pv <= 0) { effets.push({ x: m.x, y: m.y, f: 0, spr: SPR.hit }); monstres.splice(monstres.indexOf(m), 1); Touchy.bip(523); }
    }
    tourMonstres();
  }
  function dash() {
    if (fini || pj.attaque >= 0) return;
    if (maintenant - dernierDash < DASH_RECHARGE) { Touchy.bip(200); return; }
    var s = suivant(pj.x, pj.y, pj.dir);
    if (!bloque(s.x, s.y) && !monstreEn(s.x, s.y)) {
      pj.x = s.x; pj.y = s.y; arriver(); if (fini) return;
      var s2 = suivant(s.x, s.y, pj.dir);
      if (!bloque(s2.x, s2.y) && !monstreEn(s2.x, s2.y)) { pj.x = s2.x; pj.y = s2.y; arriver(); if (fini) return; }
    }
    dernierDash = maintenant; Touchy.bip(880);
    tourMonstres();
  }

  // Les loups jouent après chaque action du héros (comme deplacerMonstres()).
  function peutAller(x, y) { return !bloque(x, y) && !monstreEn(x, y) && !(x === sortie.x && y === sortie.y); }
  function tourMonstres() {
    for (var i = 0; i < monstres.length; i++) {
      var m = monstres[i], s;
      if (m.type === "1") s = suivant(m.x, m.y, LISTE_DIRS[Math.floor(Math.random() * 4)]);
      else if (m.type === "2") {
        var dx = pj.x - m.x, dy = pj.y - m.y;
        s = Math.abs(dx) > Math.abs(dy) ? { x: m.x + (dx > 0 ? 1 : -1), y: m.y } : { x: m.x, y: m.y + (dy > 0 ? 1 : -1) };
      } else s = cheminAlpha(m);
      if (!s) continue;
      if (s.x === pj.x && s.y === pj.y) { blesser(); if (fini) return; }
      else if (peutAller(s.x, s.y)) { m.x = s.x; m.y = s.y; }
    }
  }
  function cheminAlpha(m) { // plus court chemin vers le héros (Resoudre.java)
    var depart = m.x + "," + m.y, cible = pj.x + "," + pj.y, vu = {}, prec = {}, file = [[m.x, m.y]];
    vu[depart] = 1;
    while (file.length) {
      var c = file.shift(), ck = c[0] + "," + c[1];
      if (ck === cible) {
        while (prec[ck] && prec[ck] !== depart) ck = prec[ck];
        var p = ck.split(","); return { x: +p[0], y: +p[1] };
      }
      for (var i = 0; i < 4; i++) {
        var n = suivant(c[0], c[1], LISTE_DIRS[i]), nk = n.x + "," + n.y;
        if (vu[nk] || (nk !== cible && !peutAller(n.x, n.y))) continue;
        vu[nk] = 1; prec[nk] = ck; file.push([n.x, n.y]);
      }
    }
    return null;
  }
  function blesser() {
    pj.pv--; pj.touche = 0; Touchy.bip(150); hud();
    if (pj.pv <= 0) perdre();
  }

  function gagner() {
    fini = true;
    var dernier = niveau === NIVEAUX.length - 1;
    heros.max += 2; heros.degat++; // levelup()
    finEcran(dernier ? "Tu as fini Zeldiablo ! 🏆" : "Niveau réussi ! 🎉<br><span style='font-size:30px'>Tu deviens plus fort : ❤️ " + heros.max + " PV, ⚔️ " + heros.degat + " dégâts</span>",
      dernier ? "Rejouer depuis le début" : "Niveau suivant ➤", function () {
        if (dernier) { niveau = 0; heros = { max: 10, degat: 1, arme: "baton" }; } else niveau++;
        sauver(); charger(niveau);
      });
    Touchy.bip(523); setTimeout(function () { Touchy.bip(659); }, 150); setTimeout(function () { Touchy.bip(784); }, 300);
  }
  function perdre() {
    fini = true;
    finEcran("Les loups t'ont eu ! 🐺", "Réessayer ↻", function () { charger(niveau); });
  }
  var actionFin = null;
  function finEcran(texte, bouton, action, non) {
    document.getElementById("finNon").className = "gros c1" + (non ? "" : " cache");
    document.getElementById("finTexte").innerHTML = texte;
    document.getElementById("finBouton").innerHTML = bouton;
    actionFin = action;
    setTimeout(function () { document.getElementById("fin").className = ""; }, 500);
  }
  document.getElementById("finBouton").addEventListener("click", function () { Touchy.bip(880); if (actionFin) actionFin(); });

  var minuteurBulle = null;
  function bulle(t) {
    var b = document.getElementById("bulle"); b.innerHTML = t; b.className = "";
    clearTimeout(minuteurBulle); minuteurBulle = setTimeout(function () { b.className = "cache"; }, 1800);
  }
  function hud() {
    document.getElementById("vie").style.width = Math.max(0, pj.pv / heros.max * 100) + "%";
    document.getElementById("niveau").innerHTML = "Niveau " + (niveau + 1) + "/" + NIVEAUX.length;
    document.getElementById("objets").innerHTML = (cle && cle.pris ? "🔑" : "") + (heros.arme === "katana" ? "⚔️" : "");
  }

  // ---------- Joystick
  var joy = document.getElementById("joy"), knob = document.getElementById("knob");
  var joyId = null, joyDir = null, joyProchain = 0, REPETE = 230;
  function joyMaj(cx, cy) {
    var r = joy.getBoundingClientRect(), R = r.width / 2;
    var dx = cx - (r.left + R), dy = cy - (r.top + R), l = Math.sqrt(dx * dx + dy * dy), max = R - 30;
    if (l > max) { dx = dx / l * max; dy = dy / l * max; }
    knob.style.left = (R + dx) + "px"; knob.style.top = (R + dy) + "px";
    var nd = l < 22 ? null : Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "DROITE" : "GAUCHE") : (dy > 0 ? "BAS" : "HAUT");
    if (nd && nd !== joyDir) { joyDir = nd; deplacer(nd); joyProchain = maintenant + REPETE + 120; }
    else if (!nd) joyDir = null;
  }
  function joyLache() { joyId = null; joyDir = null; knob.style.left = "50%"; knob.style.top = "50%"; }
  if (window.PointerEvent) {
    joy.addEventListener("pointerdown", function (e) { e.preventDefault(); joyId = e.pointerId; try { joy.setPointerCapture(e.pointerId); } catch (x) {} joyMaj(e.clientX, e.clientY); });
    joy.addEventListener("pointermove", function (e) { if (e.pointerId === joyId) joyMaj(e.clientX, e.clientY); });
    joy.addEventListener("pointerup", function (e) { if (e.pointerId === joyId) joyLache(); });
    joy.addEventListener("pointercancel", function (e) { if (e.pointerId === joyId) joyLache(); });
  } else {
    joy.addEventListener("touchstart", function (e) { e.preventDefault(); var t = e.changedTouches[0]; joyId = t.identifier; joyMaj(t.clientX, t.clientY); });
    joy.addEventListener("touchmove", function (e) { e.preventDefault(); for (var i = 0; i < e.changedTouches.length; i++) if (e.changedTouches[i].identifier === joyId) joyMaj(e.changedTouches[i].clientX, e.changedTouches[i].clientY); });
    joy.addEventListener("touchend", function (e) { for (var i = 0; i < e.changedTouches.length; i++) if (e.changedTouches[i].identifier === joyId) joyLache(); });
    var souris = false;
    joy.addEventListener("mousedown", function (e) { souris = true; joyId = "m"; joyMaj(e.clientX, e.clientY); });
    window.addEventListener("mousemove", function (e) { if (souris) joyMaj(e.clientX, e.clientY); });
    window.addEventListener("mouseup", function () { if (souris) { souris = false; joyLache(); } });
  }
  function bouton(id, f) {
    var b = document.getElementById(id);
    var go = function (e) { e.preventDefault(); b.className = b.className.replace(" appui", "") + " appui"; f(); setTimeout(function () { b.className = b.className.replace(" appui", ""); }, 120); };
    if (window.PointerEvent) b.addEventListener("pointerdown", go); else { b.addEventListener("touchstart", go); b.addEventListener("mousedown", go); }
  }
  bouton("attaque", attaquer);
  bouton("dash", dash);

  // Clavier (pratique pour tester au bureau)
  var TOUCHES = { 38: "HAUT", 90: "HAUT", 87: "HAUT", 40: "BAS", 83: "BAS", 37: "GAUCHE", 81: "GAUCHE", 39: "DROITE", 68: "DROITE" };
  document.addEventListener("keydown", function (e) {
    if (e.repeat) return;
    if (e.keyCode === 65 || e.keyCode === 32) { attaquer(); e.preventDefault(); return; }
    if (e.keyCode === 16) { dash(); return; }
    if (TOUCHES[e.keyCode]) { deplacer(TOUCHES[e.keyCode]); e.preventDefault(); }
  });

  // ---------- Dessin (thème Espace, même construction que LabyDessin.java)
  function dimension() {
    T = Math.max(16, Math.floor(Math.min(zone.clientWidth / W, zone.clientHeight / H)));
    toile.width = W * T; toile.height = H * T;
  }
  window.addEventListener("resize", function () { if (W) dimension(); });
  function sprite(chemin, x, y, taille, alpha) {
    var i = images[chemin]; if (!ok(i)) return;
    var s = (taille || 1.7) * T;
    if (alpha !== undefined) ctx.globalAlpha = alpha;
    ctx.drawImage(i, x * T + T / 2 - s / 2, y * T + T - s, s, s);
    ctx.globalAlpha = 1;
  }
  function tuile(chemin, x, y, marge) {
    var i = images[chemin]; if (!ok(i)) return;
    if (marge) ctx.drawImage(i, marge, marge, i.naturalWidth - 2 * marge, i.naturalHeight - 2 * marge, x * T, y * T, T, T);
    else ctx.drawImage(i, x * T, y * T, T, T);
  }
  function barre(x, y, frac) {
    var w = T * 0.8, bx = x * T + (T - w) / 2, by = y * T - T * 0.85;
    ctx.fillStyle = "rgba(0,0,0,.6)"; ctx.fillRect(bx - 1, by - 1, w + 2, 7);
    ctx.fillStyle = "#ff5c8a"; ctx.fillRect(bx, by, w * frac, 5);
  }
  function rond(x, y, r, couleur) { ctx.fillStyle = couleur; ctx.beginPath(); ctx.arc(x * T + T / 2, y * T + T / 2, r * T, 0, 7); ctx.fill(); }
  var image = 0;
  function rendu() {
    var x, y, i;
    ctx.fillStyle = "#0d0b26"; ctx.fillRect(0, 0, toile.width, toile.height);
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
      if (murs[y][x]) continue;
      ctx.fillStyle = (x + y) % 2 ? "#1f1a55" : "#231d5e"; ctx.fillRect(x * T, y * T, T, T);
      var e = etoiles[y][x];
      if (e) { ctx.fillStyle = "rgba(255,255,255," + (0.5 + 0.4 * Math.sin(maintenant / 600 + e[0] * 9)) + ")"; ctx.fillRect(x * T + e[0] * (T - 3), y * T + e[1] * (T - 3), e[2], e[2]); }
    }
    rond(sortie.x, sortie.y, 0.75, "rgba(122,240,255," + (0.25 + 0.15 * Math.sin(maintenant / 300)) + ")");
    tuile("ground/exit.png", sortie.x, sortie.y, 8);
    if (plaque) tuile(plaque.active ? "ground/button_active.png" : "ground/button_notactive.png", plaque.x, plaque.y);
    if (cle && !cle.pris) { rond(cle.x, cle.y, 0.5, "rgba(255,226,159,.35)"); tuile("ground/key.png", cle.x, cle.y); }
    sprite("ground/enter.png", entree.x, entree.y, 1.2, 0.8);
    if (katana && !katana.pris) { rond(katana.x, katana.y, 0.5, "rgba(255,255,255,.25)"); sprite("ground/katana.png", katana.x, katana.y, 1.4); }
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) if (murs[y][x]) tuile("wall/wall_rock_midlarge.png", x, y);
    for (i = 0; i < portes.length; i++) {
      var p = portes[i], im = images["door/" + (p.cle ? "key/" : "mechanical/") + (p.verticale ? "vertical/" : "horizontal/") + (p.ouverte ? "open" : "close") + ".png"];
      if (ok(im)) ctx.drawImage(im, p.x * T - (p.verticale ? T : 0), p.y * T - T, T * (p.verticale ? 2 : 1), T * 2);
    }
    var ents = monstres.slice(); ents.push(pj); ents.sort(function (a, b) { return a.y - b.y; });
    for (i = 0; i < ents.length; i++) {
      var en = ents[i];
      if (en === pj) {
        var spr = pj.attaque >= 0 ? SPR.attaque[pj.dir][pj.attaque] : (heros.arme === "katana" ? SPR.katana : SPR.pj)[pj.dir][image % 2];
        sprite(spr, pj.x, pj.y, 1.7, pj.touche >= 0 && pj.touche % 2 ? 0.4 : 1);
        if (pj.touche >= 0) sprite(SPR.claw[Math.min(5, pj.touche)], pj.x, pj.y);
      } else {
        var fr = SPR.loups[en.type];
        sprite(fr[image % fr.length], en.x, en.y, en.type === "3" ? 2 : 1.7, en.touche >= 0 && en.touche % 2 ? 0.4 : 1);
        if (en.touche >= 0) sprite(SPR.hit[Math.min(5, en.touche)], en.x, en.y);
        if (en.pv < en.max) barre(en.x, en.y, en.pv / en.max);
      }
    }
    for (i = 0; i < effets.length; i++) sprite(effets[i].spr[effets[i].f], effets[i].x, effets[i].y);
    // dessus des murs (relief, "MURS TOP" de l'original) en bleu nuit avec liseré néon
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) if (murs[y][x]) {
      var haut = y > 0 && !murs[y - 1][x] ? T / 2 : T;
      ctx.fillStyle = "#14113a"; ctx.fillRect(x * T, y * T - haut, T, haut);
      if (y > 0 && !murs[y - 1][x]) { ctx.fillStyle = "rgba(122,240,255,.6)"; ctx.fillRect(x * T, y * T - haut, T, 2); }
    }
  }

  var dernierAnim = 0, dernierEffet = 0, boutonDash = document.getElementById("dash");
  function boucle(t) {
    maintenant = new Date().getTime();
    if (joyDir && maintenant >= joyProchain) { deplacer(joyDir); joyProchain = maintenant + REPETE; }
    if (maintenant - dernierAnim > 300) { dernierAnim = maintenant; image++; }
    if (maintenant - dernierEffet > 55) {
      dernierEffet = maintenant;
      if (pj.attaque >= 0 && ++pj.attaque > 5) pj.attaque = -1;
      if (pj.touche >= 0 && ++pj.touche > 7) pj.touche = -1;
      for (var i = 0; i < monstres.length; i++) if (monstres[i].touche >= 0 && ++monstres[i].touche > 7) monstres[i].touche = -1;
      for (i = effets.length - 1; i >= 0; i--) if (++effets[i].f > 5) effets.splice(i, 1);
    }
    var recharge = maintenant - dernierDash < DASH_RECHARGE;
    if (recharge !== (boutonDash.className.indexOf("recharge") >= 0)) boutonDash.className = "action" + (recharge ? " recharge" : "");
    rendu();
    requestAnimationFrame(boucle);
  }

  // Recommencer à zéro : niveau 1, héros de départ (10 PV, bâton)
  document.getElementById("zero").addEventListener("click", function () {
    Touchy.bip(440); fini = true;
    finEcran("Recommencer au niveau 1 ?<br><span style='font-size:30px'>Le h\u00e9ros redevient comme au d\u00e9but</span>", "Oui, au d\u00e9but", function () {
      niveau = 0; heros = { max: 10, degat: 1, arme: "baton" }; sauver(); charger(0);
    }, true);
    document.getElementById("fin").className = "";
  });
  document.getElementById("finNon").addEventListener("click", function () { Touchy.bip(880); document.getElementById("fin").className = "cache"; fini = false; });
  document.getElementById("rejouer").addEventListener("click", function () { Touchy.bip(880); charger(niveau); });
  document.getElementById("maison").addEventListener("click", function () { Touchy.accueil(); });
  charger(niveau);
  requestAnimationFrame(boucle);
})();
