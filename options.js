/* Créé avec l'aide de l'IA — Loupe & Lettres */
var api = (typeof browser !== "undefined") ? browser : chrome;
var champs = ["actif", "police", "regle", "auto", "muettes"], nombres = ["taille", "interligne", "espacement"], couleurs = ["ca", "cb", "cm"];
var D = { actif: true, police: true, taille: 110, interligne: 1.6, espacement: 0.04, regle: false, auto: false, muettes: false, ca: "#1a4fd6", cb: "#c4161c", cm: "#8a8a8a", sites: {}, corrections: {} };
var reglages = D, pro = false;
function $(id) { return document.getElementById(id); }
function msg(t) { $("msg").textContent = t; }
function notifier() { api.tabs.query({}).then(function (ts) { ts.forEach(function (t) { api.tabs.sendMessage(t.id, { type: "recharger" }).catch(function () {}); }); }); }
function sauver() { return api.storage.local.set({ reglages: reglages }).then(notifier); }

function afficher() {
  champs.forEach(function (c) { $(c).checked = !!reglages[c]; });
  nombres.forEach(function (c) { $(c).value = reglages[c]; });
  couleurs.forEach(function (c) { $(c).value = reglages[c]; });
  ["auto", "muettes", "ca", "cb", "cm", "site", "hote"].forEach(function (c) { $(c).disabled = !pro; });
  $("proetat").textContent = pro ? "Licence Pro active." : "Version gratuite. Les réglages Pro ci-dessous sont verrouillés.";
  $("acheter").href = LF_CONFIG.URL_FICHE_PRO; $("boutique").href = LF_CONFIG.URL_BOUTIQUE;
}

api.storage.local.get(["reglages", "licence"]).then(function (d) {
  reglages = Object.assign({}, D, d.reglages || {});
  pro = !!(d.licence && d.licence.pro);
  afficher();
});

champs.concat(nombres, couleurs).forEach(function (c) {
  $(c).addEventListener("change", function () {
    if (!pro && (c === "auto" || c === "muettes" || couleurs.indexOf(c) !== -1)) return;
    var cible = reglages;
    if (pro && $("site").checked && $("hote").value.trim()) {
      var h = $("hote").value.trim().toLowerCase();
      reglages.sites[h] = reglages.sites[h] || {}; cible = reglages.sites[h];
    }
    var el = $(c);
    cible[c] = el.type === "checkbox" ? el.checked : (el.type === "number" ? parseFloat(el.value) : el.value);
    sauver();
  });
});

$("activer").addEventListener("click", async function () {
  var cle = $("cle").value.trim();
  if (cle.length < 8) { msg("Saisissez votre clé de licence (reçue par e-mail après l'achat)."); return; }
  // Accord explicite avant tout envoi de la clé à Gumroad.
  try {
    if (api.permissions && api.permissions.request) {
      var ok = await api.permissions.request({ data_collection: ["authenticationInfo"] });
      if (!ok) { msg("Sans votre accord, la clé n'est pas envoyée : le Pro reste verrouillé."); return; }
    }
  } catch (e) { /* version plus ancienne : le clic vaut accord */ }
  msg("Vérification en cours…");
  var r = await api.runtime.sendMessage({ type: "activer-licence", cle: cle });
  var textes = { "pro-pas-encore-disponible": "Le Pro n'est pas encore en vente : la vérification est impossible pour le moment.", "cle-invalide": "Cette clé n'est pas reconnue.", "achat-annule": "Cet achat a été remboursé ou contesté.", "reseau": "Gumroad est injoignable. Réessayez plus tard." };
  if (r && r.ok) { pro = true; msg("Licence Pro activée. Merci !"); afficher(); notifier(); } else msg(textes[r && r.raison] || "Échec de la vérification.");
});
$("retirer").addEventListener("click", function () {
  api.runtime.sendMessage({ type: "retirer-licence" }).then(function () { pro = false; msg("Licence retirée de cet ordinateur."); afficher(); notifier(); });
});
$("corriger").addEventListener("click", function () {
  var m = $("cmot").value.trim().toLowerCase(), c = $("cdec").value.trim().toLowerCase();
  if (!m || c.replace(/-/g, "") !== m || c.indexOf("--") !== -1 || c[0] === "-" || c.slice(-1) === "-") { $("cmsg").textContent = "Le découpage doit reprendre exactement les lettres du mot, séparées par des tirets."; return; }
  reglages.corrections[m] = c; sauver().then(function () { $("cmsg").textContent = "Correction enregistrée sur cet ordinateur."; });
});
