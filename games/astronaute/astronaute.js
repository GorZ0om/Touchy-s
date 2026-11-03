// Habille l'astronaute : reproduire la tenue du modèle. Plus on avance, plus il y a d'éléments à copier (et au dernier niveau, le modèle se cache !).
(function () {
  var CHOIX = {
    combi: { icone: "👕", valeurs: ["#eceff1", "#ff8c00", "#1e88e5", "#ec407a", "#43a047", "#8e24aa"] },
    casque: { icone: "⛑️", valeurs: ["#7af0ff", "#ffd54f", "#ff5c8a", "#37474f", "#a1ffce"] },
    bottes: { icone: "👢", valeurs: ["#424242", "#e53935", "#fdd835", "#1e88e5", "#ffffff"] },
    sac: { icone: "🎒", valeurs: [0, 1, 2] },
    badge: { icone: "⭐", valeurs: ["", "⭐", "❤️", "🌙", "🚀", "🌍"] }
  };
  var ORDRE = ["combi", "casque", "bottes", "sac", "badge"];
  // [nombre d'éléments à copier, modèle caché après x secondes (0 = toujours visible)]
  var NIVEAUX = [[1, 0], [2, 0], [3, 0], [4, 0], [5, 0], [3, 6], [5, 6]];
  var MANCHES = 3, onglet = "combi", moi, modele, aCopier, manche, cfgNiv, cache = null;
  var prog = Touchy.progression("astronaute_niveau", NIVEAUX.length, function (n) { cfgNiv = NIVEAUX[n]; manche = 0; nouvelle(); });

  function defaut() { return { combi: "#eceff1", casque: "#7af0ff", bottes: "#424242", sac: 0, badge: "" }; }
  function dessin(c, h) {
    var s = '<svg viewBox="0 0 200 260" width="' + Math.round(h * 200 / 260) + '" height="' + h + '">';
    if (c.sac === 1) s += '<rect x="52" y="92" width="96" height="96" rx="16" fill="#90a4ae" stroke="#546e7a" stroke-width="4"/>';
    if (c.sac === 2) s += '<rect x="44" y="90" width="32" height="90" rx="12" fill="#b0bec5" stroke="#546e7a" stroke-width="4"/><rect x="124" y="90" width="32" height="90" rx="12" fill="#b0bec5" stroke="#546e7a" stroke-width="4"/><path d="M50 180 l10 34 10 -34z M130 180 l10 34 10 -34z" fill="#ff8c00"/><path d="M54 180 l6 20 6 -20z M134 180 l6 20 6 -20z" fill="#fdd835"/>';
    s += '<rect x="70" y="180" width="26" height="52" rx="10" fill="' + c.combi + '" stroke="#37474f" stroke-width="3"/><rect x="104" y="180" width="26" height="52" rx="10" fill="' + c.combi + '" stroke="#37474f" stroke-width="3"/>';
    s += '<rect x="62" y="226" width="38" height="24" rx="10" fill="' + c.bottes + '" stroke="#37474f" stroke-width="3"/><rect x="100" y="226" width="38" height="24" rx="10" fill="' + c.bottes + '" stroke="#37474f" stroke-width="3"/>';
    s += '<rect x="34" y="104" width="28" height="74" rx="14" fill="' + c.combi + '" stroke="#37474f" stroke-width="3" transform="rotate(12 48 104)"/><rect x="138" y="104" width="28" height="74" rx="14" fill="' + c.combi + '" stroke="#37474f" stroke-width="3" transform="rotate(-12 152 104)"/>';
    s += '<circle cx="40" cy="178" r="13" fill="#fff" stroke="#37474f" stroke-width="3"/><circle cx="160" cy="178" r="13" fill="#fff" stroke="#37474f" stroke-width="3"/>';
    s += '<rect x="58" y="98" width="84" height="96" rx="30" fill="' + c.combi + '" stroke="#37474f" stroke-width="3"/><rect x="80" y="120" width="40" height="22" rx="6" fill="#cfd8dc" stroke="#37474f" stroke-width="2"/>';
    s += '<circle cx="100" cy="64" r="46" fill="#fff" stroke="#37474f" stroke-width="3"/><ellipse cx="100" cy="66" rx="33" ry="27" fill="' + c.casque + '" stroke="#37474f" stroke-width="3"/><ellipse cx="88" cy="56" rx="10" ry="6" fill="rgba(255,255,255,.7)"/>';
    if (c.badge) s += '<text x="100" y="178" font-size="30" text-anchor="middle">' + c.badge + '</text>';
    return s + '</svg>';
  }
  function hauteur() { return Math.max(180, document.getElementById("scene").clientHeight - 70); }
  function nouvelle() {
    clearTimeout(cache);
    moi = defaut(); modele = defaut();
    aCopier = Touchy.melanger(ORDRE.slice()).slice(0, cfgNiv[0]);
    for (var i = 0; i < aCopier.length; i++) {
      var v = CHOIX[aCopier[i]].valeurs, choix;
      do { choix = v[Math.floor(Math.random() * v.length)]; } while (choix === modele[aCopier[i]]);
      modele[aCopier[i]] = choix;
    }
    var cm = document.getElementById("cadreModele"); cm.className = "cadre";
    cm.innerHTML = dessin(modele, Math.round(hauteur() * 0.62));
    if (cfgNiv[1]) cache = setTimeout(function () { cm.innerHTML = '<div style="font-size:90px;width:' + Math.round(hauteur() * 0.62 * 200 / 260) + 'px;height:' + Math.round(hauteur() * 0.62) + 'px;line-height:' + Math.round(hauteur() * 0.62) + 'px">?</div>'; }, cfgNiv[1] * 1000);
    afficher(); onglets();
  }
  function afficher() {
    document.getElementById("moi").innerHTML = dessin(moi, hauteur());
    var s = ""; for (var i = 0; i < MANCHES; i++) s += i < manche ? "⭐" : "☆"; document.getElementById("etoiles").innerHTML = s;
  }
  function onglets() {
    var z = document.getElementById("onglets"); z.innerHTML = "";
    for (var i = 0; i < ORDRE.length; i++) (function (k) {
      var b = document.createElement("button"); b.innerHTML = CHOIX[k].icone; if (k === onglet) b.className = "choisi";
      b.addEventListener("click", function () { onglet = k; Touchy.bip(700); onglets(); });
      z.appendChild(b);
    })(ORDRE[i]);
    var o = document.getElementById("options"); o.innerHTML = "";
    var v = CHOIX[onglet].valeurs;
    for (i = 0; i < v.length; i++) (function (val) {
      var p = document.createElement("div"); p.className = "pastille" + (moi[onglet] === val ? " choisi" : "");
      if (onglet === "sac") p.innerHTML = ["✖️", "🎒", "🚀"][val];
      else if (onglet === "badge") p.innerHTML = val || "✖️";
      else p.style.background = val;
      p.addEventListener("click", function () { moi[onglet] = val; Touchy.note(500 + Math.random() * 300, 0.12, "triangle"); afficher(); onglets(); verifier(); });
      o.appendChild(p);
    })(v[i]);
  }
  function verifier() {
    for (var i = 0; i < ORDRE.length; i++) if (moi[ORDRE[i]] !== modele[ORDRE[i]]) return;
    manche++; afficher(); Touchy.bip(988);
    if (manche >= MANCHES) setTimeout(function () { prog.gagne("Astronaute prêt au décollage ! 🚀"); }, 500);
    else setTimeout(nouvelle, 900);
  }
  document.getElementById("rejouer").addEventListener("click", function () { Touchy.bip(880); nouvelle(); });
  document.getElementById("maison").addEventListener("click", function () { Touchy.accueil(); });
})();
