/* Créé avec l'aide de l'IA — Loupe & Lettres */
var api = (typeof browser !== "undefined") ? browser : chrome;
function onglet() { return api.tabs.query({ active: true, currentWindow: true }).then(function (t) { return t[0]; }); }
function envoyer(msg) { return onglet().then(function (t) { return t ? api.tabs.sendMessage(t.id, msg).catch(function () {}) : null; }); }
api.storage.local.get(["reglages", "licence"]).then(function (d) {
  var r = d.reglages || {}, pro = !!(d.licence && d.licence.pro);
  var actif = document.getElementById("actif"), auto = document.getElementById("auto");
  actif.checked = r.actif !== false;
  auto.checked = !!r.auto; auto.disabled = !pro;
  document.getElementById("etat").textContent = pro ? "Version Pro active." : "Version gratuite : la coloration de toute la page est réservée au Pro.";
  actif.addEventListener("change", function () {
    r.actif = actif.checked; api.storage.local.set({ reglages: r }).then(function () { return envoyer({ type: "recharger" }); });
  });
  auto.addEventListener("change", function () {
    if (!pro) { auto.checked = false; return; }
    r.auto = auto.checked; api.storage.local.set({ reglages: r }).then(function () { return envoyer({ type: "recharger" }); });
  });
});
document.getElementById("colorer").addEventListener("click", function () { envoyer({ type: "colorer-selection" }).then(function () { window.close(); }); });
document.getElementById("effacer").addEventListener("click", function () { envoyer({ type: "effacer" }); });
document.getElementById("options").addEventListener("click", function () { api.runtime.openOptionsPage(); window.close(); });
