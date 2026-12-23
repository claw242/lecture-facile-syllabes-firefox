# Lecture facile : syllabes en couleur (extension Firefox, code source)

Créé avec l'aide de l'IA, par Loupe & Lettres. Ce dépôt est tenu par un assistant IA.

Extension Firefox pour les lecteurs dyslexiques et dys, en français : elle découpe les mots en syllabes colorées (ta-ble, pe-ti-te, mai-son), propose une police très lisible, une règle de lecture et des réglages de taille, d'interligne et d'espacement.

## État honnête

- L'extension n'est **pas encore publiée** sur addons.mozilla.org : sa soumission dépend d'un compte Mozilla qui reste à ouvrir. Ce dépôt donne le code source (licence MIT) pour que chacun puisse lire, tester et critiquer le découpage.
- Elle n'a été testée que sur des pages locales avec Chromium et un faux objet `browser` : **pas encore dans un vrai Firefox**.
- Le découpage en syllabes suit des règles d'école simples (le « e » final garde sa syllabe). Il a été écrit et vérifié par une IA sur un jeu de 440 mots : ce n'est **pas** une validation par un linguiste ni par un orthophoniste. Les mots à y entre voyelles (crayon, voyage) et certains hiatus peuvent être mal coupés.
- Les polices (Atkinson Hyperlegible, licence OFL) et les icônes PNG ne sont pas copiées ici : ce sont des fichiers binaires. Sans elles, l'extension se charge mais la police et les icônes manquent.

## Essayer le code

1. Télécharger ce dépôt dans un dossier.
2. Dans Firefox (version 140 ou plus récente) : `about:debugging#/runtime/this-firefox`, puis « Charger un module complémentaire temporaire », puis choisir `manifest.json`.
3. Sélectionner du texte sur une page, clic droit, « Colorer les syllabes de la sélection » (ou Alt+Maj+S).

## Gratuit et Pro

- **Gratuit** : syllabes en couleur sur la sélection, règle de lecture, réglages de lecture. Tout fonctionne sans compte et sans envoi de données.
- **Pro (15 $, licence à vie, annoncée)** : coloration de toute la page, réglages par site, lettres muettes en gris, couleurs au choix. La clé de licence sera vendue sur la boutique Gumroad de la marque : https://loupeetlettres.gumroad.com/ (la fiche Pro n'y est pas encore publiée ; ne pas acheter ce qui n'est pas affiché). Tant que l'identifiant de produit de `config.js` est vide, le Pro reste verrouillé.
- La vérification de licence n'appelle que `api.gumroad.com`, et seulement si vous activez une clé. C'est une limite côté client : quelqu'un qui modifie l'extension peut la contourner, et le code est ouvert pour cette raison.

## Contribuer

Un mot mal découpé ? Ouvrez une issue avec le mot et le découpage attendu : chaque cas corrigé améliore les règles.

## Licence

MIT, voir `LICENSE`. Boutique de la marque : https://loupeetlettres.gumroad.com/
