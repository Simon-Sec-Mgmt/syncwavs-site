# SYNCWAVS — site (page d'accueil)

Site statique, aucune compilation. Prêt pour **Cloudflare Pages**.

## Contenu
```
index.html            page d'accueil (3 portes : kits, instrus, docs)
sons/index.html       cartes VIP des kits (carrousel 3D)
instrus/index.html    instrumentales Beat Volt (catalogue, aperçus, cascade 3D + imageur stéréo sur bureau)
cyber/index.html      docs & cheat sheets (terminal hiérarchique)
plugins/index.html    plugins VST (page work in progress, retirée de l'accueil)
conditions-de-vente/, remboursement/, licence/, confidentialite/   pages légales (css/legal.css)
404.html              page introuvable (servie automatiquement par Cloudflare Pages)
css/                  style.css (accueil), cartes.css, cyber.css, plugins.css, 404.css
js/                   main.js (accueil), cartes.js + cartes-bg.js, cyber.js, transition.js
assets/logo.webp      logo SYNCWAVS
assets/og.jpg         image de partage (réseaux sociaux, 1200×630)
favicon.ico, favicon-32.png, apple-touch-icon.png
_headers              en-têtes de sécurité (CSP, nosniff, etc.) + cache
robots.txt, sitemap.xml
```
Aucun script ni style inline : la CSP `script-src 'self'` / `style-src 'self'` bloquerait sinon les pages. Pour ajouter une page, copie la structure de `plugins/index.html` et inclus `/js/transition.js` ; ses liens doivent porter l'attribut `data-sync` pour déclencher la transition.

## Mise en ligne (Cloudflare Pages)
1. Crée un dépôt GitHub privé `syncwavs-site` et pousse le contenu de ce dossier à la racine.
2. Cloudflare › Workers & Pages › Create › Pages › Connect to Git › choisis le dépôt.
3. Réglages de build : Framework **None**, Build command **vide**, Output directory **/** (racine).
4. Deploy. Le site est en ligne sur `syncwavs-site.pages.dev`.
5. Onglet Custom domains › ajoute `syncwavs.com` (et `www.syncwavs.com`). Le certificat HTTPS est émis automatiquement.
6. Redirection www → racine : Rules › Redirect Rules › `www.syncwavs.com/*` → `https://syncwavs.com/${1}` (301).
7. SSL/TLS : Full (strict), Always Use HTTPS, TLS 1.2 minimum, HSTS.

Sans GitHub : Pages › Create › **Upload assets** › glisse le dossier.

## Navigation et transitions
Toutes les pages sont reliées entre elles par des liens `data-sync` (transition « barres → logo → désagrégation », voir `js/transition.js`). Les liens externes (Payhip, Spotify, mailto) n'en ont pas.

## Vérifications après déploiement
- securityheaders.com et SSL Labs (viser A+)
- Partage d'un lien sur Instagram/Discord : l'image `og.jpg` doit apparaître
- Google Search Console : soumettre `https://syncwavs.com/sitemap.xml`

## Notes
- La CSP autorise Google Fonts et Cloudflare Web Analytics. Si tu ajoutes Payhip (bouton intégré), ajoute ses domaines dans `_headers`.
- Animations désactivées automatiquement si l'appareil demande « réduire les animations ».

## Pages légales
À compléter avant le lancement : `[TON NOM LÉGAL]` et `[ADRESSE POSTALE]` dans `conditions-de-vente/` et `confidentialite/` (surlignés en jaune). Le courriel support@syncwavs.com doit exister (Cloudflare Email Routing).


## Mise à jour et cache
Les fichiers `/js` et `/css` sont gardés 24 h par les navigateurs. Après chaque modification, change le numéro `?v=` dans les balises `<script>` / `<link>` des pages HTML (ex. `?v=20261209b` → `?v=20261215`) pour forcer le chargement de la nouvelle version.

## Instrus (Beat Volt)
Le catalogue est lu dans `instrus/beats.json`. Pour ajouter un beat :
1. Exporte un **aperçu MP3 de 45 s** (jamais le morceau complet ni le WAV) et mets-le dans `instrus/apercus/`, ex. `instrus/apercus/root-access.mp3`.
2. Ajoute une ligne dans `instrus/beats.json` :
```json
[
  {"titre": "Root Access", "bpm": 126, "apercu": "/instrus/apercus/root-access.mp3"}
]
```
3. Pousse sur GitHub : Cloudflare Pages met le site à jour.

Liste vide = la page affiche « Les premières instrus Beat Volt arrivent bientôt ». Le bouton 20 $ ouvre un courriel de commande à support@syncwavs.com (en attendant le paiement PayPal en ligne).
Sur mobile (≤ 820 px), aucun visualiseur : la page lit seulement l'audio.
