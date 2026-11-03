// Dessin libre : plusieurs doigts en même temps, 3 tailles, gomme, tout effacer.
(function () {
  var COULEURS = ["#e53935", "#fb8c00", "#fdd835", "#43a047", "#1e88e5", "#8e24aa", "#ec407a", "#6d4c41", "#212121"];
  var TAILLES = [8, 20, 40];
  var couleur = COULEURS[0], taille = TAILLES[1], gomme = false;
  var zone = document.getElementById("zone"), toile = document.getElementById("toile"), ctx = toile.getContext("2d");
  var traits = {}; // un trait par doigt

  function dimension() {
    var img = toile.width ? ctx.getImageData(0, 0, toile.width, toile.height) : null;
    toile.width = zone.clientWidth; toile.height = zone.clientHeight;
    ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, toile.width, toile.height);
    if (img) ctx.putImageData(img, 0, 0);
  }
  window.addEventListener("resize", dimension); dimension();

  function pos(e) { var r = toile.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  function debut(id, p) {
    traits[id] = p;
    ctx.beginPath(); ctx.fillStyle = gomme ? "#fff" : couleur;
    ctx.arc(p.x, p.y, (gomme ? 40 : taille) / 2, 0, Math.PI * 2); ctx.fill();
  }
  function suite(id, p) {
    var a = traits[id]; if (!a) return;
    ctx.strokeStyle = gomme ? "#fff" : couleur; ctx.lineWidth = gomme ? 40 : taille; ctx.lineCap = ctx.lineJoin = "round";
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(p.x, p.y); ctx.stroke();
    traits[id] = p;
  }
  function fin(id) { delete traits[id]; }

  if (window.PointerEvent) {
    toile.addEventListener("pointerdown", function (e) { e.preventDefault(); debut(e.pointerId, pos(e)); });
    toile.addEventListener("pointermove", function (e) { suite(e.pointerId, pos(e)); });
    toile.addEventListener("pointerup", function (e) { fin(e.pointerId); });
    toile.addEventListener("pointercancel", function (e) { fin(e.pointerId); });
    toile.addEventListener("pointerleave", function (e) { fin(e.pointerId); });
  } else {
    function chaque(e, f) { e.preventDefault(); for (var i = 0; i < e.changedTouches.length; i++) { var t = e.changedTouches[i]; f(t.identifier, pos(t)); } }
    toile.addEventListener("touchstart", function (e) { chaque(e, debut); });
    toile.addEventListener("touchmove", function (e) { chaque(e, suite); });
    toile.addEventListener("touchend", function (e) { chaque(e, fin); });
    var bas = false;
    toile.addEventListener("mousedown", function (e) { bas = true; debut("m", pos(e)); });
    toile.addEventListener("mousemove", function (e) { if (bas) suite("m", pos(e)); });
    window.addEventListener("mouseup", function () { bas = false; fin("m"); });
  }

  // Barre d'outils
  var outils = document.getElementById("outils"), pastilles = [];
  function choisir(el) { for (var i = 0; i < pastilles.length; i++) pastilles[i].className = pastilles[i].className.replace(" choisi", ""); el.className += " choisi"; }
  function ajouterCouleur(c) {
    var p = document.createElement("div"); p.className = "pastille"; p.style.background = c;
    p.addEventListener("click", function () { couleur = c; gomme = false; choisir(p); majTailles(); Touchy.bip(700); });
    outils.appendChild(p); pastilles.push(p); return p;
  }
  for (var i = 0; i < COULEURS.length; i++) { var p = ajouterCouleur(COULEURS[i]); if (i === 0) choisir(p); }

  var boutonsTaille = [];
  function majTailles() { for (var i = 0; i < boutonsTaille.length; i++) { var b = boutonsTaille[i]; b.style.borderColor = (TAILLES[i] === taille && !gomme) ? "#7af0ff" : "rgba(255,255,255,.25)"; b.firstChild.style.background = couleur; } document.getElementById("gomme").style.background = gomme ? "#7af0ff" : ""; }
  for (var t = 0; t < TAILLES.length; t++) (function (s) {
    var b = document.createElement("div"); b.className = "pastille taille";
    b.innerHTML = '<i style="width:' + s + 'px;height:' + s + 'px"></i>';
    b.addEventListener("click", function () { taille = s; gomme = false; majTailles(); Touchy.bip(500); });
    outils.appendChild(b); boutonsTaille.push(b);
  })(TAILLES[t]);
  majTailles();

  document.getElementById("gomme").addEventListener("click", function () { gomme = true; majTailles(); Touchy.bip(300); });
  document.getElementById("vider").addEventListener("click", function () { ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, toile.width, toile.height); Touchy.bip(220); });
  document.getElementById("maison").addEventListener("click", function () { Touchy.accueil(); });
})();
