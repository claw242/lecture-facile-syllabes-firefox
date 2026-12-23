/* Lecture facile : syllabes en couleur — découpage en syllabes du français par règles.
   Créé avec l'aide de l'IA — Loupe & Lettres. Découpage par règles : des erreurs restent possibles.
   Convention : celle de l'école (le « e » final forme sa syllabe : pe-ti-te, ta-ble). */
(function (root) {
  "use strict";

  var VOYELLES = "aeiouyàâäéèêëîïôöùûüœæÿ";
  var LETTRES = /[A-Za-zÀ-ÖØ-öø-ÿŒœÆæ]+/g;
  var DIGRAPHES_C = ["ch", "ph", "th", "gn", "sh"];
  var TRIGRAPHES_V = ["eau", "oeu", "oui", "ieu", "eui", "aoû", "aou"];
  var DIGRAPHES_V = ["ou", "oi", "ai", "ei", "au", "eu", "œu", "ui", "oû", "où", "aî", "eû", "aû", "ay"];
  var PREMIERS_LIQUIDES = ["b", "c", "d", "f", "g", "p", "t", "v", "k", "ch", "ph", "th"];
  var CONSONNES_ISIA = ["t", "c", "s", "x", "ss"]; // tion, cial, sion, xion
  var ACCENTUEES_NOUVELLE = "éèêëïü";

  function estVoyelle(c) { return VOYELLES.indexOf(c) !== -1; }

  function liquideInseparable(a, b) {
    if (b !== "l" && b !== "r") return false;
    if (PREMIERS_LIQUIDES.indexOf(a) === -1) return false;
    if (b === "l" && (a === "d" || a === "t" || a === "v" || a === "th")) return false;
    return true;
  }

  // Découpe un mot (lettres seules) en syllabes ; garde la casse d'origine.
  function syllabes(mot) {
    var orig = Array.from(mot);
    var low = orig.map(function (c) { return c.toLowerCase(); });
    var n = low.length;
    // 1. y entre deux voyelles = consonne
    var estV = new Array(n);
    for (var i = 0; i < n; i++) {
      estV[i] = estVoyelle(low[i]);
      if (low[i] === "y" && i > 0 && i < n - 1 && estVoyelle(low[i - 1]) && estVoyelle(low[i + 1])) estV[i] = false;
    }
    // 2. unités : consonnes (avec graphies de 2 lettres) et blocs de voyelles
    var items = []; // {k:'C'|'N', a, b}
    i = 0;
    while (i < n) {
      if (!estV[i]) {
        var c2 = low[i] + (low[i + 1] || "");
        if (low[i] === "q" && low[i + 1] === "u") { items.push({ k: "C", a: i, b: i + 2 }); i += 2; continue; }
        if (low[i] === "g" && low[i + 1] === "u" && i + 2 < n && "eiyéèêëï".indexOf(low[i + 2]) !== -1) {
          items.push({ k: "C", a: i, b: i + 2 }); i += 2; continue;
        }
        if (i + 1 < n && !estV[i + 1] && DIGRAPHES_C.indexOf(c2) !== -1) { items.push({ k: "C", a: i, b: i + 2 }); i += 2; continue; }
        items.push({ k: "C", a: i, b: i + 1 }); i += 1; continue;
      }
      // bloc de voyelles
      var j = i;
      while (j < n && estV[j]) j++;
      var run = low.slice(i, j).join("");
      var prevC = items.length && items[items.length - 1].k === "C" ? low.slice(items[items.length - 1].a, items[items.length - 1].b).join("") : "";
      var suivant = j < n ? low[j] : "";
      var p = 0;
      var nuclei = [];
      while (p < run.length) {
        var reste = run.slice(p);
        var len = 1;
        var t3 = reste.slice(0, 3), d2 = reste.slice(0, 2);
        if (t3.length === 3 && TRIGRAPHES_V.indexOf(t3) !== -1) len = 3;
        else if (d2.length === 2 && DIGRAPHES_V.indexOf(d2) !== -1) len = 2;
        else if (reste === "ue" && suivant === "r" && /^rs?$/.test(low.slice(j).join(""))) len = 2; // continuer, tuer
        else if (reste[0] === "i" && reste.length > 1) {
          var v2 = reste[1];
          var avecConsonneAvant = p === 0 && prevC !== "";
          if (avecConsonneAvant) {
            if (v2 === "e" && reste.length === 2 && (suivant === "" || !estVoyelle(suivant))) len = 2;
            else if ("éè".indexOf(v2) !== -1) len = 2;
            else if ((v2 === "a" || v2 === "o" || v2 === "e") && CONSONNES_ISIA.indexOf(prevC) !== -1) len = 2;
            else if (v2 === "o" && reste.length === 2 && suivant === "n") len = 2; // camion, lion, million (comme tion)
            else if (v2 === "a" && reste.length === 2 && j + 1 < n && !estV[j] && !estV[j + 1]) len = 2; // vian-de, dia-ble
          }
        } else if (reste.length > 1 && ACCENTUEES_NOUVELLE.indexOf(reste[1]) !== -1) {
          len = 1; // la voyelle accentuée suivante commencera un nouveau noyau
        }
        nuclei.push({ k: "N", a: i + p, b: i + p + len });
        p += len;
      }
      // e final muet fusionné avec la voyelle précédente (joie, vie, année, bleue, jouent)
      if (nuclei.length > 1) {
        var fin = low.slice(j).join("");
        var dernier = nuclei[nuclei.length - 1];
        if (low[dernier.a] === "e" && dernier.b - dernier.a === 1 && dernier.b === j &&
            (fin === "" || fin === "s" || fin === "nt")) {
          nuclei[nuclei.length - 2].b = dernier.b;
          nuclei.pop();
        }
      }
      for (var q = 0; q < nuclei.length; q++) items.push(nuclei[q]);
      i = j;
    }
    // 3. frontières entre noyaux
    var noyaux = [];
    for (var m = 0; m < items.length; m++) if (items[m].k === "N") noyaux.push(m);
    if (noyaux.length <= 1) return [orig.join("")];
    var coupes = []; // indices de caractères où commence une nouvelle syllabe
    for (var z = 0; z < noyaux.length - 1; z++) {
      var d = noyaux[z], f = noyaux[z + 1];
      var cons = items.slice(d + 1, f);
      if (cons.length === 0) { coupes.push(items[f].a); continue; }
      var texte = function (it) { return low.slice(it.a, it.b).join(""); };
      var pos;
      if (cons.length === 1) pos = 0;
      else {
        var u1 = texte(cons[cons.length - 2]), u2 = texte(cons[cons.length - 1]);
        pos = liquideInseparable(u1, u2) ? cons.length - 2 : cons.length - 1;
      }
      coupes.push(cons[pos].a);
    }
    var res = [], debut = 0;
    for (var r = 0; r < coupes.length; r++) { res.push(orig.slice(debut, coupes[r]).join("")); debut = coupes[r]; }
    res.push(orig.slice(debut).join(""));
    return res;
  }

  // Nombre de lettres muettes en fin de mot (e, es) à griser (Pro) ; 0 si le mot est trop court.
  function lettresMuettes(mot) {
    var m = mot.toLowerCase();
    if (m.length < 3) return 0;
    if (/[^aeiouyàâäéèêëîïôöùûüœæ]e$/.test(m) && syllabes(mot).length > 1) return 1;
    if (/[^aeiouyàâäéèêëîïôöùûüœæ]es$/.test(m) && syllabes(mot).length > 1) return 2;
    return 0;
  }

  var API = { syllabes: syllabes, lettresMuettes: lettresMuettes, LETTRES: LETTRES };
  if (typeof module !== "undefined" && module.exports) module.exports = API;
  root.LectureFacileSyllabes = API;
})(typeof self !== "undefined" ? self : this);
