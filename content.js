/* Lecture facile : syllabes en couleur — script de contenu.
   Créé avec l'aide de l'IA — Loupe & Lettres. Aucun accès réseau ici : tout reste dans la page. */
(function () {
  "use strict";
  var api = (typeof browser !== "undefined") ? browser : chrome;
  var S = self.LectureFacileSyllabes;
  var PAR_DEFAUT = {
    police: true, taille: 110, interligne: 1.6, espacement: 0.04, regle: false,
    ca: "#1a4fd6", cb: "#c4161c", cm: "#8a8a8a",
    auto: false, muettes: false, sites: {}, corrections: {}
  };
  var etat = { reglages: PAR_DEFAUT, pro: false, observateur: null };
  var INTERDITS = /^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA|INPUT|SELECT|OPTION|CODE|PRE|SVG|MATH|CANVAS|IFRAME)$/;

  function fusion(r) {
    var o = {}; for (var k in PAR_DEFAUT) o[k] = (r && r[k] !== undefined) ? r[k] : PAR_DEFAUT[k];
    return o;
  }
  // Réglages effectifs sur ce site : réglages globaux, puis (Pro) ceux gardés pour le site.
  function effectifs() {
    var r = fusion(etat.reglages);
    if (etat.pro) {
      var s = (etat.reglages.sites || {})[location.hostname];
      if (s) for (var k in s) r[k] = s[k];
    } else { r.auto = false; r.muettes = false; r.ca = PAR_DEFAUT.ca; r.cb = PAR_DEFAUT.cb; r.cm = PAR_DEFAUT.cm; }
    return r;
  }

  function appliquerStyle() {
    var r = effectifs();
    var id = "lf-style", el = document.getElementById(id);
    var css = "";
    if (r.police || r.taille !== 100 || r.interligne) {
      var f1 = api.runtime.getURL("fonts/AtkinsonHyperlegible-Regular.woff2");
      var f2 = api.runtime.getURL("fonts/AtkinsonHyperlegible-Bold.woff2");
      css += "@font-face{font-family:'LF Atkinson';font-weight:400;src:url('" + f1 + "') format('woff2');}" +
             "@font-face{font-family:'LF Atkinson';font-weight:700;src:url('" + f2 + "') format('woff2');}";
    }
    if (etat.reglages.actif !== false) {
      css += "html{--lf-ca:" + r.ca + ";--lf-cb:" + r.cb + ";--lf-cm:" + r.cm + ";}";
      css += "body, body p, body li, body td, body th, body div, body span, body a, body h1, body h2, body h3, body h4, body blockquote{" +
        (r.police ? "font-family:'LF Atkinson',Arial,sans-serif !important;" : "") +
        "line-height:" + r.interligne + " !important;letter-spacing:" + r.espacement + "em !important;}" +
        "body{font-size:" + r.taille + "% !important;}";
    }
    if (!el) { el = document.createElement("style"); el.id = id; (document.head || document.documentElement).appendChild(el); }
    el.textContent = css;
    regle(r.regle && etat.reglages.actif !== false);
  }

  var regleEl = null;
  function regle(on) {
    if (!on) { if (regleEl) regleEl.style.display = "none"; return; }
    if (!regleEl) {
      regleEl = document.createElement("div"); regleEl.id = "lf-regle";
      document.documentElement.appendChild(regleEl);
      document.addEventListener("mousemove", function (e) { if (regleEl) regleEl.style.top = Math.max(0, e.clientY - 18) + "px"; }, { passive: true });
    }
    regleEl.style.display = "block";
  }

  function corrige(mot, parts) {
    var c = (etat.reglages.corrections || {})[mot.toLowerCase()];
    if (c && c.replace(/-/g, "").toLowerCase() === mot.toLowerCase()) {
      var res = [], pos = 0;
      c.split("-").forEach(function (p) { res.push(mot.substr(pos, p.length)); pos += p.length; });
      return res;
    }
    return parts;
  }

  // Remplace la portion [a,b) d'un nœud texte par des mots découpés en syllabes colorées.
  function traiter(noeud, a, b, muettes) {
    var txt = noeud.nodeValue;
    if (a === undefined) { a = 0; b = txt.length; }
    var zone = txt.slice(a, b);
    var re = new RegExp(S.LETTRES.source, "g");
    if (!re.test(zone)) return;
    re.lastIndex = 0;
    var frag = document.createDocumentFragment();
    if (a > 0) frag.appendChild(document.createTextNode(txt.slice(0, a)));
    var dernier = 0, m;
    while ((m = re.exec(zone)) !== null) {
      if (m.index > dernier) frag.appendChild(document.createTextNode(zone.slice(dernier, m.index)));
      var mot = m[0], parts = corrige(mot, S.syllabes(mot));
      var span = document.createElement("span"); span.className = "lf-mot"; span.setAttribute("data-lf", mot);
      var nm = muettes ? S.lettresMuettes(mot) : 0;
      var coupe = nm ? mot.length - nm : mot.length;
      var pos = 0;
      parts.forEach(function (p, i) {
        var debut = pos, fin = pos + p.length; pos = fin;
        var segs = [];
        if (nm && fin > coupe) {
          if (debut < coupe) segs.push([p.slice(0, coupe - debut), i % 2 ? "lf-b" : "lf-a"]);
          segs.push([p.slice(Math.max(0, coupe - debut)), "lf-m"]);
        } else segs.push([p, i % 2 ? "lf-b" : "lf-a"]);
        segs.forEach(function (sg) {
          var s = document.createElement("span"); s.className = sg[1]; s.textContent = sg[0]; span.appendChild(s);
        });
      });
      frag.appendChild(span);
      dernier = m.index + mot.length;
    }
    if (dernier < zone.length) frag.appendChild(document.createTextNode(zone.slice(dernier)));
    if (b < txt.length) frag.appendChild(document.createTextNode(txt.slice(b)));
    noeud.parentNode.replaceChild(frag, noeud);
  }

  function admissible(noeud) {
    var p = noeud.parentElement;
    while (p) {
      if (INTERDITS.test(p.tagName) || p.isContentEditable || (p.classList && p.classList.contains("lf-mot")) || p.id === "lf-regle") return false;
      p = p.parentElement;
    }
    return true;
  }

  function textes(racine) {
    var liste = [], w = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT, null);
    var n;
    while ((n = w.nextNode())) if (n.nodeValue && n.nodeValue.trim() && admissible(n)) liste.push(n);
    return liste;
  }

  function colorerRacine(racine, muettes) {
    var liste = textes(racine), i = 0;
    function lot() {
      var fin = Math.min(i + 200, liste.length);
      for (; i < fin; i++) if (liste[i].parentNode) traiter(liste[i], undefined, undefined, muettes);
      if (i < liste.length) setTimeout(lot, 16);
    }
    lot();
  }

  // Gratuit : colorer le texte sélectionné.
  function colorerSelection() {
    var sel = window.getSelection();
    if (!sel || sel.rangeCount === 0 || sel.isCollapsed) return 0;
    var r = effectifs();
    var range = sel.getRangeAt(0), total = 0;
    var racine = range.commonAncestorContainer;
    var liste = [];
    if (racine.nodeType === 3) liste = [racine];
    else {
      var w = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT, null), n;
      while ((n = w.nextNode())) if (range.intersectsNode(n)) liste.push(n);
    }
    liste.forEach(function (n) {
      if (!n.nodeValue.trim() || !admissible(n)) return;
      var a = (n === range.startContainer) ? range.startOffset : 0;
      var b = (n === range.endContainer) ? range.endOffset : n.nodeValue.length;
      if (b > a) { traiter(n, a, b, r.muettes); total++; }
    });
    sel.removeAllRanges();
    return total;
  }

  function effacer() {
    if (etat.observateur) { etat.observateur.disconnect(); etat.observateur = null; } // sinon la page serait recolorée aussitôt
    var mots = document.querySelectorAll("span.lf-mot");
    for (var i = 0; i < mots.length; i++) mots[i].replaceWith(document.createTextNode(mots[i].getAttribute("data-lf")));
    document.normalize();
  }

  function langueFrancaise() {
    var l = (document.documentElement.lang || "").toLowerCase();
    return l === "" || l.indexOf("fr") === 0;
  }

  function demarrerAuto() {
    var r = effectifs();
    if (etat.observateur) { etat.observateur.disconnect(); etat.observateur = null; }
    if (!(etat.pro && r.auto && etat.reglages.actif !== false && langueFrancaise())) return;
    colorerRacine(document.body, r.muettes);
    etat.observateur = new MutationObserver(function (muts) {
      muts.forEach(function (mu) {
        mu.addedNodes.forEach(function (nd) {
          if (nd.nodeType === 1 && !nd.classList.contains("lf-mot") && !(nd.parentElement && nd.parentElement.closest && nd.parentElement.closest(".lf-mot"))) colorerRacine(nd, r.muettes);
          else if (nd.nodeType === 3 && nd.parentNode && admissible(nd)) traiter(nd, undefined, undefined, r.muettes);
        });
      });
    });
    etat.observateur.observe(document.body, { childList: true, subtree: true });
  }

  function charger(cb) {
    api.storage.local.get(["reglages", "licence"]).then(function (d) {
      etat.reglages = fusion(d.reglages);
      etat.reglages.sites = (d.reglages && d.reglages.sites) || {};
      etat.reglages.corrections = (d.reglages && d.reglages.corrections) || {};
      etat.reglages.actif = d.reglages ? d.reglages.actif : true;
      etat.pro = !!(d.licence && d.licence.pro === true);
      cb && cb();
    });
  }

  function tout() { appliquerStyle(); effacer(); demarrerAuto(); }

  api.runtime.onMessage.addListener(function (msg) {
    if (!msg) return;
    if (msg.type === "colorer-selection") return Promise.resolve({ n: colorerSelection() });
    if (msg.type === "effacer") { effacer(); return Promise.resolve({ ok: true }); }
    if (msg.type === "recharger") { charger(tout); return Promise.resolve({ ok: true }); }
  });

  // Pour les tests : l'API interne est exposée seulement si la page le demande.
  if (self.__LF_TEST__) self.__LF_TEST__.api = { traiter: traiter, colorerSelection: colorerSelection, colorerRacine: colorerRacine, effacer: effacer, charger: charger, tout: tout, etat: etat, effectifs: effectifs };

  charger(function () { appliquerStyle(); demarrerAuto(); });
})();
