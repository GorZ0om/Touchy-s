// Lettres à tracer : repasser sur la lettre (ou le mot) avec le doigt. 4 réussites pour passer au niveau suivant.
(function () {
  var NIVEAUX = [
    ["A", "O", "I", "L"], ["E", "U", "T", "H", "V", "C"], "BDFGJKMNPQRSWXYZ".split(""), "0123456789".split(""),
    "abcdefghijklmnopqrstuvwxyz".split(""), ["MA", "PA", "LU", "TO", "RI", "BO", "NE", "SA"],
    ["SOL", "AMI", "LIT", "BUS", "ZOO", "RAT"], ["LUNE", "ROBOT", "FUSEE", "PLANETE", "ETOILE"]
  ];
  var BUT = 4, aire = document.getElementById("aire"), toile = document.getElementById("toile"), ctx = toile.getContext("2d");
  var W, H, modele, masque, nbMasque, trait, epaisseur, reussies, niveau, fini, liste;
  var R = 4; // résolution réduite pour le calcul
  var prog = Touchy.progression("lettres_niveau", NIVEAUX.length, function (n) { niveau = n; reussies = 0; liste = Touchy.melanger(NIVEAUX[n].slice()); suivant(); });

  function suivant() {
    W = aire.clientWidth - 40; H = aire.clientHeight - 100;
    toile.width = W; toile.height = H;
    modele = liste[reussies % liste.length]; fini = false;
    // taille de police qui remplit la zone
    var taille = H * 0.85; ctx.font = "900 " + taille + "px 'Arial Black','Segoe UI Black',Arial,sans-serif";
    var l = ctx.measureText(modele).width; if (l > W * 0.9) taille *= W * 0.9 / l;
    police = "900 " + Math.floor(taille) + "px 'Arial Black','Segoe UI Black',Arial,sans-serif";
    epaisseur = Math.max(18, taille * 0.13);
    // masque de la lettre (basse résolution)
    var m = document.createElement("canvas"); m.width = Math.ceil(W / R); m.height = Math.ceil(H / R);
    var mc = m.getContext("2d"); mc.scale(1 / R, 1 / R); ecrire(mc, "#fff");
    var d = mc.getImageData(0, 0, m.width, m.height).data; masque = []; nbMasque = 0;
    for (var i = 0; i < d.length; i += 4) { var v = d[i + 3] > 100; masque.push(v); if (v) nbMasque++; }
    trait = document.createElement("canvas"); trait.width = W; trait.height = H;
    etoiles(); dessiner();
  }
  var police;
  function ecrire(c, couleur) { c.font = police; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = couleur; c.fillText(modele, W / 2, H / 2 + H * 0.03); }
  function dessiner() {
    ctx.clearRect(0, 0, W, H);
    ecrire(ctx, fini ? "rgba(161,255,206,.35)" : "rgba(255,255,255,.18)");
    ctx.save(); ctx.setLineDash ? ctx.setLineDash([8, 10]) : 0; ctx.font = police; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.strokeStyle = "rgba(122,240,255,.6)"; ctx.lineWidth = 3; ctx.strokeText(modele, W / 2, H / 2 + H * 0.03); ctx.restore();
    ctx.drawImage(trait, 0, 0);
  }
  function etoiles() { var s = ""; for (var i = 0; i < BUT; i++) s += i < reussies ? "⭐" : "☆"; document.getElementById("etoiles").innerHTML = s; }
  var dernier = null;
  function pos(x, y) { var r = toile.getBoundingClientRect(); return [(x - r.left) / r.width * W, (y - r.top) / r.height * H]; }
  function tracer(a, b) {
    var c = trait.getContext("2d"); c.strokeStyle = "#ffe29f"; c.lineWidth = epaisseur; c.lineCap = c.lineJoin = "round";
    c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); dessiner();
  }
  function verifier() {
    var m = document.createElement("canvas"); m.width = Math.ceil(W / R); m.height = Math.ceil(H / R);
    var mc = m.getContext("2d"); mc.drawImage(trait, 0, 0, m.width, m.height);
    var d = mc.getImageData(0, 0, m.width, m.height).data, couvert = 0, dehors = 0, total = 0;
    for (var i = 0, k = 0; i < d.length; i += 4, k++) {
      if (d[i + 3] < 60) continue; total++;
      if (masque[k]) couvert++; else dehors++;
    }
    var couverture = couvert / nbMasque, rate = total ? dehors / total : 0;
    if (couverture > 0.78 && rate < 0.45) {
      fini = true; reussies++; etoiles(); dessiner(); Touchy.bip(988);
      document.getElementById("indice").innerHTML = "Bravo !";
      if (reussies >= BUT) setTimeout(function () { prog.gagne("Très bien tracé ! ✏️"); }, 600);
      else setTimeout(function () { document.getElementById("indice").innerHTML = "Suis la lettre avec ton doigt"; suivant(); }, 1100);
    } else if (rate > 0.6 && total > 50) document.getElementById("indice").innerHTML = "Reste sur la lettre !";
  }
  Touchy.glisser(toile, {
    debut: function (x, y) { if (fini) return; dernier = pos(x, y); tracer(dernier, dernier); },
    bouge: function (x, y) { if (fini || !dernier) return; var p = pos(x, y); tracer(dernier, p); dernier = p; },
    fin: function () { dernier = null; if (!fini) verifier(); }
  });
  document.getElementById("effacer").addEventListener("click", function () { if (fini) return; trait.getContext("2d").clearRect(0, 0, W, H); dessiner(); Touchy.bip(300); document.getElementById("indice").innerHTML = "Suis la lettre avec ton doigt"; });
  document.getElementById("rejouer").addEventListener("click", function () { Touchy.bip(880); prog.recharger(); });
  document.getElementById("maison").addEventListener("click", function () { Touchy.accueil(); });
})();
