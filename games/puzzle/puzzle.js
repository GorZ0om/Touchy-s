// Puzzle : glisser les pièces dans le cadre. Images de l'espace dessinées par le jeu (4, 9 ou 16 pièces).
(function () {
  var aire = document.getElementById("aire"), cadre = document.getElementById("cadre"), modele = document.getElementById("modele");
  var n = 2, scene = 0, pieces = [], posees = 0, S, X0, Y0, haut = 20;

  function etoiles(c, w, h) { for (var i = 0; i < 70; i++) { c.fillStyle = "rgba(255,255,255," + (0.4 + Math.random() * 0.6) + ")"; c.fillRect(Math.random() * w, Math.random() * h, 2, 2); } }
  function disque(c, x, y, r, a, b) { var g = c.createRadialGradient(x - r * 0.4, y - r * 0.4, r * 0.1, x, y, r); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
  function texte(c, t, x, y, taille) { c.font = taille + "px 'Segoe UI Emoji','Apple Color Emoji','Noto Color Emoji',sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(t, x, y); }
  var SCENES = [
    function (c, s) { // fusée et planète
      var g = c.createLinearGradient(0, 0, 0, s); g.addColorStop(0, "#0d0b26"); g.addColorStop(1, "#3b2a7a"); c.fillStyle = g; c.fillRect(0, 0, s, s); etoiles(c, s, s);
      disque(c, s * 0.75, s * 0.75, s * 0.3, "#ffe29f", "#ff8c00");
      c.strokeStyle = "#c3b1ff"; c.lineWidth = s * 0.03; c.beginPath(); c.ellipse ? c.ellipse(s * 0.75, s * 0.75, s * 0.45, s * 0.1, -0.3, 0, 7) : c.arc(s * 0.75, s * 0.75, s * 0.4, 0, 7); c.stroke();
      disque(c, s * 0.2, s * 0.2, s * 0.09, "#fff", "#9e9e9e");
      texte(c, "🚀", s * 0.38, s * 0.45, s * 0.35);
    },
    function (c, s) { // la Terre et la Lune
      c.fillStyle = "#0d0b26"; c.fillRect(0, 0, s, s); etoiles(c, s, s);
      disque(c, s * 0.42, s * 0.55, s * 0.32, "#64b5f6", "#0d47a1");
      c.fillStyle = "#43a047"; c.beginPath(); c.arc(s * 0.35, s * 0.48, s * 0.11, 0, 7); c.arc(s * 0.52, s * 0.66, s * 0.09, 0, 7); c.fill();
      disque(c, s * 0.82, s * 0.2, s * 0.1, "#fff", "#bdbdbd");
      texte(c, "👽", s * 0.8, s * 0.82, s * 0.2);
    },
    function (c, s) { // soucoupe et arc-en-ciel
      var g = c.createLinearGradient(0, 0, s, s); g.addColorStop(0, "#1b1650"); g.addColorStop(1, "#c2185b"); c.fillStyle = g; c.fillRect(0, 0, s, s); etoiles(c, s, s);
      var cols = ["#e53935", "#fb8c00", "#fdd835", "#43a047", "#1e88e5", "#8e24aa"];
      for (var i = 0; i < cols.length; i++) { c.strokeStyle = cols[i]; c.lineWidth = s * 0.04; c.beginPath(); c.arc(s * 0.5, s * 1.05, s * (0.75 - i * 0.05), Math.PI, 0); c.stroke(); }
      texte(c, "🛸", s * 0.5, s * 0.35, s * 0.4);
      texte(c, "⭐", s * 0.15, s * 0.15, s * 0.12); texte(c, "⭐", s * 0.85, s * 0.12, s * 0.1);
    }
  ];

  function nouvelle() {
    for (var i = 0; i < pieces.length; i++) aire.removeChild(pieces[i]);
    pieces = []; posees = 0;
    var W = aire.clientWidth, H = aire.clientHeight;
    S = Math.floor(Math.min(H - 40, W * 0.46) / n) * n;
    X0 = 30; Y0 = Math.floor((H - S) / 2);
    cadre.style.left = (X0 - 4) + "px"; cadre.style.top = (Y0 - 4) + "px"; cadre.style.width = cadre.style.height = S + "px";
    var img = document.createElement("canvas"); img.width = img.height = S; SCENES[scene](img.getContext("2d"), S);
    modele.width = modele.height = S; modele.getContext("2d").drawImage(img, 0, 0);
    modele.style.left = X0 + "px"; modele.style.top = Y0 + "px";
    var p = S / n, zoneX = X0 + S + 40, zoneW = W - zoneX - 10, cols = Math.max(1, Math.floor(zoneW / p)), rangs = Math.ceil(n * n / cols);
    var pasX = cols > 1 ? (zoneW - p) / (cols - 1) : 0, pasY = rangs > 1 ? (H - p - 10) / (rangs - 1) : 0;
    var places = []; for (var k = 0; k < n * n; k++) places.push(k); Touchy.melanger(places);
    for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) {
      var c = document.createElement("canvas"); c.width = c.height = p; c.className = "piece";
      c.getContext("2d").drawImage(img, x * p, y * p, p, p, 0, 0, p, p);
      c.bonX = X0 + x * p; c.bonY = Y0 + y * p;
      var pl = places[y * n + x];
      c.style.left = Math.round(zoneX + (pl % cols) * pasX + (Math.random() - 0.5) * 10) + "px";
      c.style.top = Math.round(5 + Math.floor(pl / cols) * pasY + (Math.random() - 0.5) * 10) + "px";
      aire.appendChild(c); pieces.push(c); preparer(c);
    }
  }
  function preparer(c) {
    var dx, dy;
    Touchy.glisser(c, {
      debut: function (x, y) { if (c.posee) return; var r = aire.getBoundingClientRect(); dx = x - r.left - c.offsetLeft; dy = y - r.top - c.offsetTop; c.className = "piece prise"; c.style.zIndex = ++haut; Touchy.bip(600); },
      bouge: function (x, y) { if (c.posee) return; var r = aire.getBoundingClientRect(); c.style.left = (x - r.left - dx) + "px"; c.style.top = (y - r.top - dy) + "px"; },
      fin: function () {
        if (c.posee) return;
        c.className = "piece";
        if (Math.abs(c.offsetLeft - c.bonX) < S / n / 3 && Math.abs(c.offsetTop - c.bonY) < S / n / 3) {
          c.style.left = c.bonX + "px"; c.style.top = c.bonY + "px"; c.posee = true; c.className = "piece posee"; c.style.zIndex = 1; Touchy.bip(988);
          if (++posees === n * n) setTimeout(function () { Touchy.bravo("Puzzle terminé ! 🎉", "Image suivante ➤", function () { scene = (scene + 1) % SCENES.length; nouvelle(); }); }, 300);
        } else Touchy.bip(300);
      }
    });
  }
  var boutons = document.getElementById("niveaux").getElementsByTagName("button");
  for (var i = 0; i < boutons.length; i++) boutons[i].addEventListener("click", function () {
    for (var k = 0; k < boutons.length; k++) boutons[k].className = "";
    this.className = "choisi"; n = +this.getAttribute("data-n"); Touchy.bip(880); nouvelle();
  });
  document.getElementById("rejouer").addEventListener("click", function () { Touchy.bip(880); nouvelle(); });
  document.getElementById("maison").addEventListener("click", function () { Touchy.accueil(); });
  nouvelle();
})();
