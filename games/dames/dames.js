// Dames contre Touchy : petit plateau au début, puis 8x8 et un Touchy de plus en plus malin.
// Règles simplifiées : pions avancent en diagonale, prises dans tous les sens (rafles obligatoires une fois commencées), dame = 1 case dans tous les sens.
(function () {
  // [taille, rangées de pions, force de Touchy]
  var NIV = [[6, 1, 0], [6, 2, 1], [8, 2, 1], [8, 3, 2], [8, 3, 3], [8, 3, 4]];
  var aire = document.getElementById("aire"), toile = document.getElementById("toile"), ctx = toile.getContext("2d"), msg = document.getElementById("msg");
  var S, IA, b, T, tour, choix, seqs, pas, fini;

  function charger(n) {
    S = NIV[n][0]; IA = NIV[n][2]; b = []; var R = NIV[n][1], x, y;
    for (y = 0; y < S; y++) for (x = 0; x < S; x++) b.push((x + y) % 2 === 1 ? (y < R ? -1 : (y >= S - R ? 1 : 0)) : 0);
    T = Math.floor(Math.min((aire.clientHeight - 70) / S, (aire.clientWidth - 40) / S, 110));
    toile.width = toile.height = S * T;
    tour = 1; choix = -1; pas = 0; fini = false; seqs = coups(b, 1);
    dire("À toi ! Touche un pion rose.");
    dessiner();
  }
  function dire(t) { msg.innerHTML = t; }
  function dans(x, y) { return x >= 0 && y >= 0 && x < S && y < S; }
  function camp(v) { return v > 0 ? 1 : (v < 0 ? -1 : 0); }

  // Toutes les séquences de coups pour un camp : {d: départ, p: [cases], c: [cases prises]}
  function coups(bd, c) {
    var res = [], i, k, D = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
    for (i = 0; i < S * S; i++) {
      if (camp(bd[i]) !== c) continue;
      rafle(bd, i, i, [], [], res);
      var x = i % S, y = (i - x) / S, roi = Math.abs(bd[i]) === 2;
      for (k = 0; k < 4; k++) {
        var dx = D[k][0], dy = D[k][1];
        if (!roi && dy !== -c) continue;
        if (dans(x + dx, y + dy) && bd[(y + dy) * S + x + dx] === 0) res.push({ d: i, p: [(y + dy) * S + x + dx], c: [] });
      }
    }
    return res;
  }
  function rafle(bd, dep, i, p, c, res) {
    var v = bd[dep], x = i % S, y = (i - x) / S, D = [[1, 1], [1, -1], [-1, 1], [-1, -1]], trouve = false, k;
    for (k = 0; k < 4; k++) {
      var mx = x + D[k][0], my = y + D[k][1], ax = x + 2 * D[k][0], ay = y + 2 * D[k][1];
      if (!dans(ax, ay)) continue;
      var m = my * S + mx, a = ay * S + ax;
      if (camp(bd[m]) !== -camp(v) || c.indexOf(m) >= 0 || (bd[a] !== 0 && a !== dep)) continue;
      trouve = true;
      var p2 = p.concat([a]), c2 = c.concat([m]);
      var promu = Math.abs(v) === 1 && ((v > 0 && ay === 0) || (v < 0 && ay === S - 1));
      if (promu) res.push({ d: dep, p: p2, c: c2 }); else rafle(bd, dep, a, p2, c2, res);
    }
    if (!trouve && p.length) res.push({ d: dep, p: p, c: c });
  }
  function appliquer(bd, s) {
    var n = bd.slice(), v = n[s.d], f = s.p[s.p.length - 1], y = Math.floor(f / S);
    n[s.d] = 0; for (var i = 0; i < s.c.length; i++) n[s.c[i]] = 0;
    if (v === 1 && y === 0) v = 2; if (v === -1 && y === S - 1) v = -2;
    n[f] = v; return n;
  }
  function valeur(bd) { // du point de vue de Touchy (-1)
    var s = 0;
    for (var i = 0; i < bd.length; i++) {
      var v = bd[i], y = Math.floor(i / S); if (!v) continue;
      var w = Math.abs(v) === 2 ? 3 : 1 + 0.05 * (v < 0 ? y : S - 1 - y);
      s += v < 0 ? w : -w;
    }
    return s;
  }
  function minimax(bd, c, prof, al, be) {
    var cs = coups(bd, c);
    if (!cs.length) return c === -1 ? -100 : 100;
    if (!prof) return valeur(bd);
    var meil = c === -1 ? -1e9 : 1e9;
    for (var i = 0; i < cs.length; i++) {
      var v = minimax(appliquer(bd, cs[i]), -c, prof - 1, al, be);
      if (c === -1) { if (v > meil) meil = v; if (v > al) al = v; } else { if (v < meil) meil = v; if (v < be) be = v; }
      if (be <= al) break;
    }
    return meil;
  }
  function jouerIA() {
    var cs = Touchy.melanger(coups(b, -1)), s = null, i;
    if (!cs.length) return gagne();
    if (IA === 0) s = cs[0];
    else if (IA === 1) { s = cs[0]; for (i = 0; i < cs.length; i++) if (cs[i].c.length > s.c.length) s = cs[i]; }
    else {
      var prof = IA === 2 ? 1 : (IA === 3 ? 3 : 5), meil = -1e9;
      for (i = 0; i < cs.length; i++) { var v = minimax(appliquer(b, cs[i]), 1, prof, -1e9, 1e9); if (v > meil) { meil = v; s = cs[i]; } }
    }
    b = appliquer(b, s); Touchy.bip(s.c.length ? 330 : 440);
    tour = 1; seqs = coups(b, 1); dessiner();
    if (!seqs.length) { fini = true; dessiner(); return setTimeout(perdu, 600); }
    dire("À toi !");
  }
  function gagne() { fini = true; prog.gagne("Bravo ! Tu as battu Touchy ! 🎉"); }
  function perdu() {
    var o = document.createElement("div"); o.className = "bravo";
    o.innerHTML = "<p>Touchy a gagné cette fois !</p><button class='gros c1'>Réessayer &#8635;</button>";
    document.body.appendChild(o); Touchy.note(300, 0.5);
    o.getElementsByTagName("button")[0].addEventListener("click", function () { document.body.removeChild(o); prog.recharger(); });
  }

  function cibles() { // prochaines cases possibles pour le pion choisi
    var r = [];
    for (var i = 0; i < seqs.length; i++) if (seqs[i].d === choix && r.indexOf(seqs[i].p[pas]) < 0) r.push(seqs[i].p[pas]);
    return r;
  }
  function toucher(i) {
    if (fini || tour !== 1) return;
    if (pas === 0 && camp(b[i]) === 1) {
      var ok = false; for (var k = 0; k < seqs.length; k++) if (seqs[k].d === i) ok = true;
      if (ok) { choix = i; Touchy.bip(660); } else Touchy.bip(200);
      return dessiner();
    }
    if (choix < 0 || cibles().indexOf(i) < 0) return;
    // avance d'un pas : garde les séquences qui passent par i
    var reste = [];
    for (var j = 0; j < seqs.length; j++) if (seqs[j].d === choix && seqs[j].p[pas] === i) reste.push(seqs[j]);
    var s = reste[0], cur = pas === 0 ? choix : s.p[pas - 1];
    var v = b[cur]; b[cur] = 0; b[i] = v;
    if (s.c.length) { b[s.c[pas]] = 0; Touchy.bip(880); } else Touchy.bip(660);
    pas++; seqs = reste;
    if (pas < s.p.length) { b[choix] = 0; dire("Encore ! Continue de sauter."); dessiner(); return; }
    var y = Math.floor(i / S); if (b[i] === 1 && y === 0) b[i] = 2;
    choix = -1; pas = 0; tour = -1; dessiner();
    if (!coups(b, -1).length) return setTimeout(gagne, 400);
    dire("Touchy réfléchit...");
    setTimeout(jouerIA, 700);
  }

  function dessiner() {
    var x, y, i, cb = choix >= 0 ? cibles() : [];
    for (y = 0; y < S; y++) for (x = 0; x < S; x++) {
      i = y * S + x;
      ctx.fillStyle = (x + y) % 2 ? "#1b1650" : "#3b2a7a"; ctx.fillRect(x * T, y * T, T, T);
      if (cb.indexOf(i) >= 0) { ctx.fillStyle = "rgba(161,255,206,.45)"; ctx.fillRect(x * T, y * T, T, T); }
    }
    // pions qui peuvent bouger (aide)
    var mob = []; if (tour === 1 && pas === 0 && !fini) for (i = 0; i < seqs.length; i++) mob.push(seqs[i].d);
    for (i = 0; i < S * S; i++) {
      var v = b[i]; if (!v) continue;
      x = i % S; y = (i - x) / S;
      var cx = x * T + T / 2, cy = y * T + T / 2;
      ctx.beginPath(); ctx.arc(cx, cy + 3, T * 0.38, 0, 7); ctx.fillStyle = "rgba(0,0,0,.4)"; ctx.fill();
      ctx.beginPath(); ctx.arc(cx, cy, T * 0.38, 0, 7); ctx.fillStyle = v > 0 ? "#ff6f91" : "#ffd166"; ctx.fill();
      ctx.lineWidth = T * 0.06; ctx.strokeStyle = i === choix ? "#fff" : (mob.indexOf(i) >= 0 ? "#a1ffce" : "rgba(0,0,0,.25)"); ctx.stroke();
      if (Math.abs(v) === 2) { ctx.fillStyle = "#fff"; ctx.font = "bold " + Math.floor(T * 0.5) + "px Arial"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("★", cx, cy + 2); }
    }
  }

  function pos(e) { var r = toile.getBoundingClientRect(); return Math.floor((e.clientY - r.top) / T) * S + Math.floor((e.clientX - r.left) / T); }
  toile.addEventListener("click", function (e) { toucher(pos(e)); });

  var prog = Touchy.progression("dames_niveau", NIV.length, charger);
  document.getElementById("rejouer").addEventListener("click", function () { Touchy.bip(880); prog.recharger(); });
  document.getElementById("maison").addEventListener("click", function () { Touchy.accueil(); });
})();
