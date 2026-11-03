// Taupe extraterrestre : toucher les extraterrestres qui sortent des cratères, mais pas les chats de l'espace !
(function () {
  // [trous, extraterrestres à toucher, temps de sortie (ms), amis ?, en même temps]
  var NIVEAUX = [[3, 8, 2000, false, 1], [6, 12, 1500, false, 1], [6, 15, 1150, true, 1], [9, 18, 900, true, 2], [9, 22, 720, true, 2], [12, 26, 580, true, 3], [12, 30, 460, true, 3]];
  var zone = document.getElementById("trous"), jauge = document.getElementById("jauge"), info = document.getElementById("info");
  var trous = [], cfg, touches, actif = false, minuteur = null;
  var prog = Touchy.progression("taupe_niveau", NIVEAUX.length, demarrer);

  function demarrer(n) {
    cfg = NIVEAUX[n]; touches = 0; actif = true; clearTimeout(minuteur);
    zone.innerHTML = ""; trous = [];
    var cols = cfg[0] <= 3 ? 3 : cfg[0] <= 6 ? 3 : cfg[0] <= 9 ? 3 : 4, lignes = Math.ceil(cfg[0] / cols);
    var aire = document.getElementById("aire"), t = Math.floor(Math.min((aire.clientWidth - 60) / cols - 44, (aire.clientHeight - 110) / lignes - 20));
    t = Math.min(t, 200);
    zone.style.width = (cols * (t + 44)) + "px";
    for (var i = 0; i < cfg[0]; i++) (function () {
      var tr = document.createElement("div"); tr.className = "trou"; tr.style.width = t + "px"; tr.style.height = t + "px";
      tr.innerHTML = '<div class="sol"></div><div class="bete" style="font-size:' + Math.floor(t * 0.62) + 'px"></div>';
      var taper = function (e) { if (e) e.preventDefault(); toucher(tr); };
      if (window.PointerEvent) tr.addEventListener("pointerdown", taper); else { tr.addEventListener("touchstart", taper); tr.addEventListener("mousedown", taper); }
      zone.appendChild(tr); trous.push(tr);
    })();
    maj(); info.innerHTML = cfg[3] ? "Attention, ne touche pas les chats \uD83D\uDC31 !" : "Touche les extraterrestres !";
    minuteur = setTimeout(boucle, 800);
  }
  function maj() { jauge.style.width = Math.min(100, touches / cfg[1] * 100) + "%"; }
  function boucle() {
    if (!actif) return;
    var hauts = 0; for (var i = 0; i < trous.length; i++) if (trous[i].occupe) hauts++;
    if (hauts < cfg[4]) {
      var libres = []; for (i = 0; i < trous.length; i++) if (!trous[i].occupe) libres.push(trous[i]);
      var tr = libres[Math.floor(Math.random() * libres.length)];
      sortir(tr, cfg[3] && Math.random() < 0.28);
    }
    minuteur = setTimeout(boucle, cfg[2] * (0.35 + Math.random() * 0.4));
  }
  function sortir(tr, ami) {
    tr.occupe = true; tr.ami = ami; tr.className = "trou haut";
    tr.childNodes[1].innerHTML = ami ? "\uD83D\uDC31" : (Math.random() < 0.5 ? "\uD83D\uDC7D" : "\uD83D\uDC7E");
    tr.fin = setTimeout(function () { rentrer(tr); }, cfg[2]);
  }
  function rentrer(tr) { tr.className = "trou"; setTimeout(function () { tr.occupe = false; }, 200); }
  function toucher(tr) {
    if (!actif || !tr.occupe || tr.className.indexOf("tape") >= 0 || tr.className.indexOf("haut") < 0) return;
    clearTimeout(tr.fin); tr.className = "trou haut tape";
    if (tr.ami) { touches = Math.max(0, touches - 2); Touchy.note(160, 0.35, "square", 0.12); info.innerHTML = "Oups, c'\u00e9tait un ami ! \u22122"; }
    else { touches++; Touchy.note(700 + touches * 15, 0.12, "triangle"); }
    maj();
    setTimeout(function () { rentrer(tr); }, 250);
    if (touches >= cfg[1]) { actif = false; clearTimeout(minuteur); setTimeout(function () { prog.gagne("Tous attrap\u00e9s ! \uD83D\uDC7D"); }, 500); }
  }
  document.getElementById("rejouer").addEventListener("click", function () { Touchy.bip(880); prog.recharger(); });
  document.getElementById("maison").addEventListener("click", function () { Touchy.accueil(); });
})();
