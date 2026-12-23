/* Lecture facile : syllabes en couleur — arrière-plan.
   Créé avec l'aide de l'IA — Loupe & Lettres.
   Seul accès réseau de l'extension : api.gumroad.com, quand l'utilisateur saisit sa clé Pro
   (puis une revérification tous les LF_CONFIG.REVERIFIER_JOURS jours). Aucune statistique. */
var api = (typeof browser !== "undefined") ? browser : chrome;

api.runtime.onInstalled.addListener(function () {
  api.contextMenus.create({ id: "lf-colorer", title: "Colorer les syllabes de la sélection", contexts: ["selection"] });
});
api.contextMenus.onClicked.addListener(function (info, tab) {
  if (info.menuItemId === "lf-colorer" && tab) api.tabs.sendMessage(tab.id, { type: "colorer-selection" }).catch(function () {});
});
api.commands.onCommand.addListener(function (cmd) {
  if (cmd !== "colorer-selection") return;
  api.tabs.query({ active: true, currentWindow: true }).then(function (t) {
    if (t[0]) api.tabs.sendMessage(t[0].id, { type: "colorer-selection" }).catch(function () {});
  });
});

// Vérifie une clé de licence auprès de Gumroad. Rend { ok, raison }.
async function verifierLicence(cle) {
  if (!LF_CONFIG.GUMROAD_PRODUCT_ID) return { ok: false, raison: "pro-pas-encore-disponible" };
  cle = String(cle || "").trim();
  if (cle.length < 8) return { ok: false, raison: "cle-invalide" };
  var corps = new URLSearchParams({ product_id: LF_CONFIG.GUMROAD_PRODUCT_ID, license_key: cle, increment_uses_count: "false" });
  var rep;
  try {
    rep = await fetch(LF_CONFIG.URL_VERIFICATION, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: corps.toString() });
  } catch (e) { return { ok: false, raison: "reseau" }; }
  var j = null;
  try { j = await rep.json(); } catch (e) { return { ok: false, raison: "reseau" }; }
  if (!j || j.success !== true) return { ok: false, raison: "cle-invalide" };
  var a = j.purchase || {};
  if (a.refunded || a.chargebacked || a.disputed || a.subscription_cancelled_at) return { ok: false, raison: "achat-annule" };
  return { ok: true };
}

async function activer(cle) {
  var r = await verifierLicence(cle);
  if (r.ok) await api.storage.local.set({ licence: { pro: true, cle: String(cle).trim(), verifie: Date.now() } });
  else if (r.raison === "cle-invalide" || r.raison === "achat-annule") await api.storage.local.remove("licence");
  return r;
}

async function reverifier() {
  var d = await api.storage.local.get("licence");
  var l = d.licence;
  if (!l || !l.pro) return;
  if (Date.now() - (l.verifie || 0) < LF_CONFIG.REVERIFIER_JOURS * 86400000) return;
  var r = await verifierLicence(l.cle);
  if (r.ok) await api.storage.local.set({ licence: { pro: true, cle: l.cle, verifie: Date.now() } });
  else if (r.raison === "cle-invalide" || r.raison === "achat-annule") await api.storage.local.remove("licence"); // hors ligne : on garde le Pro
}
api.runtime.onStartup.addListener(function () { reverifier(); });

api.runtime.onMessage.addListener(function (msg) {
  if (msg && msg.type === "activer-licence") return activer(msg.cle);
  if (msg && msg.type === "retirer-licence") return api.storage.local.remove("licence").then(function () { return { ok: true }; });
});
