// Bulles : toucher les bulles avant qu'elles s'envolent. Toutes les 10 bulles, elles vont un peu plus vite.
(function () {
  var aire = document.getElementById("aire"), score = document.getElementById("score");
  var COULEURS = ["rgba(255,92,138,.55)", "rgba(62,193,211,.55)", "rgba(139,212,80,.55)", "rgba(255,182,39,.55)", "rgba(108,92,231,.6)", "rgba(229,57,53,.5)"];
  var DEDANS = ["", "", "", "⭐", "🚀", "🌙", "👽"];
  var bulles = [], points = 0, prochaine = 0, dernier = 0;

  function creer() {
    var t = 90 + Math.random() * 70, b = document.createElement("div");
    b.className = "bulle";
    b.style.width = b.style.height = t + "px";
    b.style.background = COULEURS[Math.floor(Math.random() * COULEURS.length)];
    b.style.fontSize = Math.floor(t * 0.45) + "px";
    b.innerHTML = DEDANS[Math.floor(Math.random() * DEDANS.length)];
    b.x = Math.random() * (aire.clientWidth - t); b.y = aire.clientHeight + 10; b.t = t;
    b.v = (40 + Math.random() * 40) * (1 + Math.floor(points / 10) * 0.12); // pixels par seconde
    b.phase = Math.random() * 6;
    var eclater = function (e) { if (e) e.preventDefault(); eclate(b); };
    if (window.PointerEvent) b.addEventListener("pointerdown", eclater); else { b.addEventListener("touchstart", eclater); b.addEventListener("mousedown", eclater); }
    aire.appendChild(b); bulles.push(b);
  }
  function eclate(b) {
    if (b.morte) return; b.morte = true;
    points++; score.innerHTML = points;
    Touchy.note(500 + Math.random() * 500, 0.15, "triangle");
    var p = document.createElement("div"); p.className = "pop"; p.innerHTML = "POP !";
    p.style.left = (b.x + b.t / 2 - 60) + "px"; p.style.top = (b.y + b.t / 2 - 30) + "px";
    aire.appendChild(p); setTimeout(function () { aire.removeChild(p); }, 600);
    retirer(b);
    if (points % 25 === 0) Touchy.bravo(points + " bulles ! Super ! 🎉", "Continuer ➤");
  }
  function retirer(b) { var i = bulles.indexOf(b); if (i >= 0) bulles.splice(i, 1); if (b.parentNode) aire.removeChild(b); }
  function boucle() {
    var t = new Date().getTime(), dt = Math.min(0.05, (t - dernier) / 1000 || 0); dernier = t;
    if (t > prochaine && bulles.length < 9) { creer(); prochaine = t + 700 + Math.random() * 600; }
    for (var i = bulles.length - 1; i >= 0; i--) {
      var b = bulles[i]; b.y -= b.v * dt;
      var x = b.x + Math.sin(t / 700 + b.phase) * 20;
      b.style.left = x + "px"; b.style.top = b.y + "px";
      if (b.y < -b.t - 10) retirer(b);
    }
    requestAnimationFrame(boucle);
  }
  document.getElementById("rejouer").addEventListener("click", function () { Touchy.bip(880); while (bulles.length) retirer(bulles[0]); points = 0; score.innerHTML = "0"; });
  document.getElementById("maison").addEventListener("click", function () { Touchy.accueil(); });
  requestAnimationFrame(boucle);
})();
