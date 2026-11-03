// Pluie d'étoiles (jeu original Touchy's) : des étoiles de couleur tombent une par une.
// On touche une colonne pour y envoyer l'étoile. 3 étoiles (ou plus) de la même couleur qui se touchent éclatent.
// La comète efface toute sa ligne. Objectif : faire éclater assez d'étoiles avant que la pile atteigne le haut.
(function () {
  var C = 7, L = 10, COULEURS = ["#ff5c8a", "#3ec1d3", "#ffd23f", "#8bd450", "#b388ff", "#ff8c00"];
  // [nombre de couleurs, vitesse de chute (ms par case), étoiles à faire éclater]
  var NIVEAUX = [[3, 700, 15], [3, 560, 25], [4, 480, 35], [4, 400, 50], [5, 330, 65], [5, 270, 85], [6, 220, 110]];
  var toile = document.getElementById("toile"), ctx = toile.getContext("2d"), apercu = document.getElementById("apercu");
  var T, g, piece, prochaine, cfg, eclatees, fini, dernierPas = 0, compteur = 0, anim = [], pause = false;
  var prog = Touchy.progression("etoiles_niveau", NIVEAUX.length, demarrer);

  function demarrer(n) {
    cfg = NIVEAUX[n]; eclatees = 0; fini = false; compteur = 0; anim = []; pause = false;
    var aire = document.getElementById("aire");
    var h = aire.clientHeight || (window.innerHeight - 110), w = aire.clientWidth || window.innerWidth;
    T = Math.max(30, Math.floor(Math.min((h - 20) / L, (w - 280) / C)));
    toile.width = C * T; toile.height = L * T;
    g = []; for (var y = 0; y < L; y++) { g.push([]); for (var x = 0; x < C; x++) g[y].push(-1); }
    prochaine = tirer(); nouvellePiece(); maj();
  }
  function tirer() { compteur++; return compteur % 12 === 0 ? 99 : Math.floor(Math.random() * cfg[0]); } // 99 = comète
  function nouvellePiece() {
    piece = { x: Math.floor(C / 2), y: 0, c: prochaine, vite: false }; prochaine = tirer();
    if (g[0][piece.x] >= 0) { perdre(); return; }
    dessinerApercu();
  }
  function maj() {
    document.getElementById("jauge").style.width = Math.min(100, eclatees / cfg[2] * 100) + "%";
    document.getElementById("score").innerHTML = Math.min(eclatees, cfg[2]) + " / " + cfg[2];
  }
  function libre(x, y) { return y < L && g[y][x] < 0; }
  function pas() {
    if (fini || pause || !piece) return;
    if (libre(piece.x, piece.y + 1)) { piece.y++; return; }
    // posée
    var c = piece.c, px = piece.x, py = piece.y; piece = null;
    if (c === 99) { // comète : efface la ligne
      var n = 0; for (var x = 0; x < C; x++) if (g[py][x] >= 0) { anim.push({ x: x, y: py, c: g[py][x], t: 0 }); g[py][x] = -1; n++; }
      eclatees += n; Touchy.note(1200, 0.4, "sawtooth", 0.1);
      chute(); resoudre(); return;
    }
    g[py][px] = c; Touchy.note(300 + c * 60, 0.08, "triangle", 0.15);
    resoudre();
  }
  function groupe(x, y, c, vu, liste) {
    if (x < 0 || x >= C || y < 0 || y >= L || vu[y * C + x] || g[y][x] !== c) return;
    vu[y * C + x] = 1; liste.push([x, y]);
    groupe(x + 1, y, c, vu, liste); groupe(x - 1, y, c, vu, liste); groupe(x, y + 1, c, vu, liste); groupe(x, y - 1, c, vu, liste);
  }
  function resoudre() {
    pause = true;
    var vu = {}, aEclater = [];
    for (var y = 0; y < L; y++) for (var x = 0; x < C; x++) if (g[y][x] >= 0 && !vu[y * C + x]) {
      var l = []; groupe(x, y, g[y][x], vu, l); if (l.length >= 3) aEclater = aEclater.concat(l);
    }
    if (aEclater.length) {
      for (var i = 0; i < aEclater.length; i++) { var p = aEclater[i]; anim.push({ x: p[0], y: p[1], c: g[p[1]][p[0]], t: 0 }); g[p[1]][p[0]] = -1; }
      eclatees += aEclater.length; maj(); Touchy.note(700 + Math.min(aEclater.length, 8) * 80, 0.2, "triangle");
      setTimeout(function () { chute(); resoudre(); }, 260); // réactions en chaîne
      return;
    }
    maj(); pause = false;
    if (eclatees >= cfg[2]) { fini = true; setTimeout(function () { prog.gagne("Pluie d'étoiles réussie ! 🌟"); }, 400); return; }
    nouvellePiece();
  }
  function chute() {
    for (var x = 0; x < C; x++) { var bas = L - 1; for (var y = L - 1; y >= 0; y--) if (g[y][x] >= 0) { var c = g[y][x]; g[y][x] = -1; g[bas][x] = c; bas--; } }
  }
  function perdre() { fini = true; piece = null; Touchy.bravo("La pile touche le ciel ! 😵", "Réessayer ↻", prog.recharger); }

  function etoile(c2, cx, cy, r, couleur) {
    c2.fillStyle = couleur; c2.beginPath();
    for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? r * 0.48 : r; c2[i ? "lineTo" : "moveTo"](cx + d * Math.cos(a), cy + d * Math.sin(a)); }
    c2.closePath(); c2.fill();
    c2.fillStyle = "rgba(255,255,255,.45)"; c2.beginPath(); c2.arc(cx - r * 0.2, cy - r * 0.2, r * 0.18, 0, 7); c2.fill();
  }
  function bloc(c2, x, y, c, t, alpha) {
    c2.globalAlpha = alpha === undefined ? 1 : alpha;
    if (c === 99) { c2.font = Math.floor(t * 0.8) + "px 'Segoe UI Emoji','Apple Color Emoji','Noto Color Emoji',sans-serif"; c2.textAlign = "center"; c2.textBaseline = "middle"; c2.fillText("☄️", x + t / 2, y + t / 2); }
    else { c2.fillStyle = "rgba(255,255,255,.06)"; c2.fillRect(x + 2, y + 2, t - 4, t - 4); etoile(c2, x + t / 2, y + t / 2, t * 0.46, COULEURS[c]); }
    c2.globalAlpha = 1;
  }
  function dessinerApercu() { var c2 = apercu.getContext("2d"); c2.clearRect(0, 0, 90, 90); bloc(c2, 5, 5, prochaine, 80); }
  function rendu(t) {
    ctx.clearRect(0, 0, toile.width, toile.height);
    for (var x = 0; x < C; x++) { ctx.fillStyle = x % 2 ? "rgba(255,255,255,.03)" : "rgba(255,255,255,0)"; ctx.fillRect(x * T, 0, T, L * T); }
    if (piece) { ctx.fillStyle = "rgba(122,240,255,.12)"; ctx.fillRect(piece.x * T, 0, T, L * T); }
    for (var y = 0; y < L; y++) for (x = 0; x < C; x++) if (g[y][x] >= 0) bloc(ctx, x * T, y * T, g[y][x], T);
    if (piece) bloc(ctx, piece.x * T, piece.y * T, piece.c, T);
    for (var i = anim.length - 1; i >= 0; i--) { var a = anim[i]; a.t += 0.08; if (a.t >= 1) { anim.splice(i, 1); continue; }
      ctx.save(); ctx.translate(a.x * T + T / 2, a.y * T + T / 2); ctx.scale(1 + a.t, 1 + a.t); bloc(ctx, -T / 2, -T / 2, a.c, T, 1 - a.t); ctx.restore(); }
  }
  // Horloge indépendante de requestAnimationFrame (plus sûr sur les vieux navigateurs)
  function tic() {
    var t = new Date().getTime(), vitesse = piece && piece.vite ? 45 : cfg ? cfg[1] : 700;
    if (t - dernierPas > vitesse) { dernierPas = t; try { pas(); } catch (e) { pause = false; } }
  }
  function boucle() { try { rendu(); } catch (e) {} raf(boucle); }
  var raf = window.requestAnimationFrame || window.webkitRequestAnimationFrame || function (f) { return setTimeout(f, 33); };
  function toucher(cx) {
    if (fini || !piece) return;
    var r = toile.getBoundingClientRect(), x = Math.max(0, Math.min(C - 1, Math.floor((cx - r.left) / r.width * C)));
    if (x === piece.x) { piece.vite = true; Touchy.bip(900); return; }
    // glisse vers la colonne si le chemin est libre
    var dir = x > piece.x ? 1 : -1;
    while (piece.x !== x && libre(piece.x + dir, piece.y)) piece.x += dir;
    piece.vite = true; Touchy.bip(700);
  }
  Touchy.glisser(toile, { debut: function (x) { toucher(x); } });
  document.getElementById("rejouer").addEventListener("click", function () { Touchy.bip(880); prog.recharger(); });
  document.getElementById("maison").addEventListener("click", function () { Touchy.accueil(); });
  setInterval(tic, 30); raf(boucle);
})();
