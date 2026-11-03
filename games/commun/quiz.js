// Moteur de quiz commun. Touchy.quiz({ cle, niveaux:[function -> question], but:5, bravo:"texte" })
// Question : { visuel: html, txt: html, choix: [html], bon: index | ordre: true (choix à toucher dans l'ordre donné ; nOrdre = combien, les autres sont des pièges),
//   son: function (ajoute un bouton 🔊, joué au départ), apres: html affiché si juste, quandJuste: function, classe: "petit"|"mots", attente: ms }
(function () {
  function hasard(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function quiz(o) {
    var BUT = o.but || 5, bonnes = 0, niveau = 0, q, bloque = false, etape = 0;
    var vis = document.getElementById("visuel"), que = document.getElementById("question"), rep = document.getElementById("reponses");
    var prog = Touchy.progression(o.cle, o.niveaux.length, function (n) { niveau = n; bonnes = 0; question(); });
    function etoiles() { var et = ""; for (var i = 0; i < BUT; i++) et += i < bonnes ? "⭐" : "☆"; document.getElementById("etoiles").innerHTML = et; }
    function question() {
      bloque = false; etape = 0;
      q = o.niveaux[niveau](niveau);
      vis.innerHTML = q.visuel || "";
      if (q.son) {
        var b = document.createElement("button"); b.className = "ecouter"; b.innerHTML = "🔊";
        b.addEventListener("click", function () { q.son(); });
        vis.insertBefore(b, vis.firstChild);
        setTimeout(function () { q.son(); }, 350);
      }
      que.innerHTML = q.txt || "";
      if (q.ordre) que.innerHTML += '<div class="ligne-ordre" id="ligne"></div>';
      rep.className = q.classe || "";
      rep.innerHTML = "";
      var idx = []; for (var i = 0; i < q.choix.length; i++) idx.push(i);
      Touchy.melanger(idx);
      for (i = 0; i < idx.length; i++) (function (k) {
        var bt = document.createElement("button"); bt.innerHTML = q.choix[k];
        bt.addEventListener("click", function () { repondre(bt, k); });
        rep.appendChild(bt);
      })(idx[i]);
      etoiles();
    }
    function juste() {
      bloque = true; bonnes++; Touchy.bip(988);
      if (q.quandJuste) q.quandJuste();
      if (q.apres) vis.innerHTML += '<div class="apres">' + q.apres + '</div>';
      etoiles();
      if (bonnes >= BUT) setTimeout(function () { prog.gagne(o.bravo); }, 700);
      else setTimeout(question, q.attente || (q.apres ? 1500 : 900));
    }
    function faux(bt) { bt.className = "faux"; Touchy.note(180, 0.3, "square", 0.12); setTimeout(function () { if (bt.className === "faux") bt.className = ""; }, 700); }
    function repondre(bt, k) {
      if (bloque) return;
      if (q.ordre) {
        // Bon si c'est la suivante (ou une identique : BÉ-BÉ) et pas déjà prise
        if (bt.className !== "pris" && k < (q.nOrdre || q.choix.length) && q.choix[k] === q.choix[etape]) {
          bt.className = "pris"; Touchy.note(523 + etape * 70, 0.2);
          var l = document.getElementById("ligne"); l.innerHTML += (etape ? (q.sep === undefined ? " " : q.sep) : "") + (q.texteOrdre ? q.texteOrdre[etape] : q.choix[k]);
          etape++; if (etape === (q.nOrdre || q.choix.length)) juste();
        } else faux(bt);
      } else if (k === q.bon) { bt.className = "bon"; juste(); }
      else faux(bt);
    }
    document.getElementById("rejouer").addEventListener("click", function () { Touchy.bip(880); prog.recharger(); });
    document.getElementById("maison").addEventListener("click", function () { Touchy.accueil(); });
    return prog;
  }
  // Parle en français si une voix est installée (hors ligne sous Windows), sinon rien.
  function parler(texte) {
    try {
      var s = window.speechSynthesis; if (!s) return;
      s.cancel(); var u = new SpeechSynthesisUtterance(texte); u.lang = "fr-FR"; u.rate = 0.85;
      var v = s.getVoices(); for (var i = 0; i < v.length; i++) if (/^fr/i.test(v[i].lang)) { u.voice = v[i]; break; }
      s.speak(u);
    } catch (e) {}
  }
  // Tire n éléments distincts de t, dont "obligatoire" s'il est donné.
  function tirer(t, n, obligatoire) {
    var c = Touchy.melanger(t.slice(0)), r = obligatoire !== undefined ? [obligatoire] : [];
    for (var i = 0; i < c.length && r.length < n; i++) if (r.indexOf(c[i]) < 0) r.push(c[i]);
    return r;
  }
  Touchy.quiz = quiz; Touchy.parler = parler; Touchy.tirer = tirer; Touchy.hasard = hasard;
})();
