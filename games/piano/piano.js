// Piano coloré : jouer librement, ou suivre l'étoile pour jouer une chanson.
(function () {
  var NOTES = [
    { nom: "Do", f: 261.6, c: "#e53935" }, { nom: "Ré", f: 293.7, c: "#fb8c00" }, { nom: "Mi", f: 329.6, c: "#fdd835" }, { nom: "Fa", f: 349.2, c: "#43a047" },
    { nom: "Sol", f: 392.0, c: "#00acc1" }, { nom: "La", f: 440.0, c: "#1e88e5" }, { nom: "Si", f: 493.9, c: "#8e24aa" }, { nom: "Do", f: 523.3, c: "#ec407a" }
  ];
  var CHANSONS = [
    { nom: "🎹 Libre", notes: null },
    { nom: "🌙 Clair de lune", notes: [0, 0, 0, 1, 2, 1, 0, 2, 1, 1, 0] },
    { nom: "⭐ Ah vous dirai-je", notes: [0, 0, 4, 4, 5, 5, 4, 3, 3, 2, 2, 1, 1, 0] },
    { nom: "🔔 Frère Jacques", notes: [0, 1, 2, 0, 0, 1, 2, 0, 2, 3, 4, 2, 3, 4] }
  ];
  var clavier = document.getElementById("clavier"), touches = [], chanson = 0, position = 0;
  for (var i = 0; i < NOTES.length; i++) (function (k) {
    var t = document.createElement("div"); t.className = "touche"; t.style.background = NOTES[k].c;
    t.innerHTML = '<span class="guide">⭐</span>' + NOTES[k].nom;
    var jouer = function (e) { if (e) e.preventDefault(); appui(k); };
    if (window.PointerEvent) t.addEventListener("pointerdown", jouer); else { t.addEventListener("touchstart", jouer); t.addEventListener("mousedown", jouer); }
    clavier.appendChild(t); touches.push(t);
  })(i);

  function appui(k) {
    Touchy.note(NOTES[k].f, 0.6, "triangle", 0.35);
    var t = touches[k]; t.className = t.className.replace(" joue", "") + " joue";
    setTimeout(function () { t.className = t.className.replace(" joue", ""); }, 180);
    var c = CHANSONS[chanson].notes;
    if (c && k === c[position]) {
      position++;
      if (position >= c.length) { position = 0; guide(); setTimeout(function () { Touchy.bravo("Bravo, tu as joué la chanson ! 🎶", "Rejouer ↻"); }, 500); return; }
      guide();
    }
  }
  function guide() {
    var c = CHANSONS[chanson].notes;
    for (var i = 0; i < touches.length; i++) touches[i].className = touches[i].className.replace(" suivante", "");
    if (c) touches[c[position]].className += " suivante";
  }
  var zone = document.getElementById("chansons"), boutons = [];
  for (i = 0; i < CHANSONS.length; i++) (function (k) {
    var b = document.createElement("button"); b.innerHTML = CHANSONS[k].nom; if (k === 0) b.className = "choisi";
    b.addEventListener("click", function () { for (var j = 0; j < boutons.length; j++) boutons[j].className = ""; b.className = "choisi"; chanson = k; position = 0; guide(); });
    zone.appendChild(b); boutons.push(b);
  })(i);
  document.getElementById("rejouer").addEventListener("click", function () { position = 0; guide(); Touchy.bip(880); });
  document.getElementById("maison").addEventListener("click", function () { Touchy.accueil(); });
})();
