# Phase 05 — Publication de QUBI

21 décembre 2026 · [Application](https://dakarioo.github.io/QUBI/) · [Dépôt](https://github.com/Dakarioo/QUBI)

## 1. Résumé exécutif

**QUBI est en ligne sur [dakarioo.github.io/QUBI](https://dakarioo.github.io/QUBI/).** Le build local et les trois jobs GitHub Actions ont réussi. Les six pages répondent en HTTPS. Les parcours du produit hébergé ont réussi sur Chrome, Firefox et WebKit.

## 2. État initial du dépôt

Racine QUBI propre, branche unique main, HEAD et origin/main sur 63cce4e. Aucun workflow. Pages désactivé et URL en HTTP 404. Lecture du README, des quatre rapports, du routage, du postbuild, des ressources et des tests avant modification. Le laboratoire d’identité reste hors du répertoire de travail.

## 3. Comparaison avec Vigie

Le [dépôt Vigie](https://github.com/Dakarioo/Vigie) place le lien public et une capture dans le README. Sa [démonstration](https://dakarioo.github.io/Vigie/) utilise une base préfixée et des scénarios simulés préparés en Python. Son [workflow](https://github.com/Dakarioo/Vigie/blob/main/.github/workflows/deploy-pages.yml) sépare build, publication et vérification de l’empreinte publique. QUBI reprend cette séparation et la présentation, avec le moteur navigateur complet et un seul build Vite.

## 4. Architecture de publication

Application statique React, TypeScript et Vite. Navigation entre documents et chargement différé par page. Aucun service applicatif, compte, faux catalogue, suivi ou service worker. Seul dist est publié, sans branche gh-pages.

## 5. Configuration Vite

La propriété homepage fournit le préfixe de build et de preview. Développement à la racine testé sous Chrome avec Vite sur le port 5198, du lien Wi-Fi jusqu’au champ SSID. Prévisualisation vérifiée sous /QUBI/.

## 6. Gestion des routes

Six index physiques, dont studio, library, batch, faq et privacy. La navigation retire la base avant sélection de page. Les liens préservent les paramètres et le fragment #edit. Les tests couvrent les accès directs, le rechargement, les boutons précédent et suivant, un nouvel onglet et la 404 avec retour à l’accueil.

## 7. GitHub Actions

[Workflow](../.github/workflows/deploy-pages.yml) sur push main ou lancement manuel. Actions officielles épinglées, Node 24, npm ci, types, Vitest, build, vérifications et parcours Chrome. Déploiement limité à main par l’environnement github-pages, avec pages:write et id-token:write uniquement sur le job dédié. Contrôle de l’empreinte de l’index puis tests publics. Aucun secret personnalisé.

## 8. Ressources et chemins

Les ressources JSX passent par la base Vite. Vite traite CSS et HTML. Les tests ont chargé logo horizontal, illustrations et trois polices locales. Le worker jsQR intégré fonctionne via blob. Favicon, carte sociale et sitemap contrôlés dans dist. Aucun changement dans le moteur ni dans les SVG BOLD.

## 9. IndexedDB en production

Base qubi-library v2, magasins items, groups et media. Son nom évite les collisions accidentelles. L’origine https://dakarioo.github.io est commune aux projets du compte. Procédure de [transfert JSON](../docs/PRIVACY_AND_BACKUP.md) avant changement de domaine. Le scénario Chrome ferme et rouvre un profil temporaire. Les trois moteurs couvrent consentement, rechargement, collection, édition, copie, suppression et restauration.

## 10. Confidentialité

Revue standard du code et du build. PNG, JPEG et WebP contrôlés puis convertis en PNG. Dimensions contrôlées après décodage. CSV UTF-8 borné à 1 Mio et 250 lignes. Sauvegardes JSON limitées à 16 Mio, validation des champs, relations et médias. Rendu React sans insertion de HTML importé. SVG construit à partir de géométrie, couleurs et image contrôlées. Noms ZIP normalisés et téléchargements locaux. Aucune sauvegarde automatique des créations. La clé Wi-Fi dédiée est exclue des fiches et du JSON, mais présente dans le QR.

npm audit a signalé zéro vulnérabilité. Le contrôle automatique de sécurité n’a pas rendu de verdict définitif. Les alertes de secrets concernent des profils Chrome ignorés dans .test-output. La case d’exclusion CSV commence à false. Les libellés et le bouton signalés sont présents dans le JSX. Aucun compte utilisateur. Les alertes de chemins et de 404 ont été vérifiées sur le build. CSP en meta et politique no-referrer. Les requêtes d’hébergement restent visibles par GitHub.

## 11. SEO

Titres, descriptions, canonical, Open Graph et Twitter Cards dans chaque index. Image BOLD originale de 1 200 × 630 px. Cinq routes dans le sitemap. Bibliothèque et 404 en noindex. Limite de robots.txt sous un préfixe détaillée dans [SEO](../docs/SEO.md).

## 12. Présentation du dépôt GitHub

README révisé avec lien, logo, signature, parcours, limites et commandes. Cinq [captures du produit](../docs/screenshots/) sur données fictives. Licences des dépendances distinctes. Aucune licence générale ajoutée. Description, lien du site et dix topics appliqués et relus via l’API GitHub. Valeurs About documentées dans [GitHub Pages](../docs/GITHUB_PAGES.md).

## 13. Performance

Mesures locales Windows, Chrome 159, une passe avec d’autres tests en cours. Total de tous les fichiers JS de dist/assets, routes différées incluses, 518 733 octets bruts et 182 347 après gzip par fichier. CSS, 43 305 et 13 138 octets. L’accueil charge Home sans Studio.

Du début de navigation au titre visible, polices prêtes et images décodées, 439 ms pour l’accueil, 368 ms pour Studio, 369 ms pour la bibliothèque et 359 ms pour Batch. Même contexte, cache partagé entre pages. Wi-Fi du clic à la relecture, 330 ms. Lot de 250 URL en SVG, 8,96 s jusqu’au ZIP de 4 304 235 octets. Restauration de 499 fiches en 48 ms et première miniature après rechargement en 862 ms. Sur le site public, avec le même protocole et un profil Chrome vierge, les temps observés sont respectivement de 790, 396, 487 et 485 ms. Les trois polices étaient disponibles sur chaque page. Génération et contrôle du Wi-Fi en 315 ms. Ces mesures ponctuelles ne constituent pas une garantie de performance.

## 14. Responsive

Contrôles de débordement à 320, 375, 390, 768, 1024, 1366 et 1440 px sur les six pages, sur Chrome, Firefox et WebKit. Inspection des captures bureau et mobile.

## 15. Accessibilité

Navigation clavier, lien d’évitement, focus des dialogues, accordéons, états de validation et mouvement réduit testés. Aucun signalement axe-core sur les six pages à 390 et 1440 px sous Chrome, en local puis sur le site hébergé, ainsi que sur les vues Bibliothèque et Batch remplies. Portée limitée à ces états et aux règles automatisées sélectionnées.

## 16. Tests de production

Le nouveau test:pages a réussi en local sur le build, y compris les ressources, les URL canoniques, l’historique, Wi-Fi et les trois téléchargements. Les autres suites vérifient la relecture indépendante, les six modèles, les logos, le stockage, les ZIP, les erreurs CSV, l’annulation et les opérations hors réseau après chargement.

## 17. Non-régression

Avant et après sur Node 26.13.0, Chrome 159.0.8154.59, Firefox 162.0.1 et WebKit 27.2 sous Windows.

| Commande | Avant et après |
| --- | --- |
| npm run typecheck | Réussi |
| npm test | 93 tests réussis |
| npm run build | Réussi |
| npm run test:browser | 30 décodages hors ligne et 56 contrôles de largeur |
| npm run test:experience -- chrome firefox webkit | Trois parcours, 84 contrôles de largeur et 24 décodages |
| npm run test:creative | 32 triplets PNG, SVG et PDF relus |
| npm run test:production | Trois moteurs, bibliothèque et lots réussis |
| npm run test:volume | 250 sorties et 500 créations vérifiées |

## 18. Difficultés rencontrées

Les liens React et un sélecteur CSS supposaient une application à la racine. Le titre React masquait les titres statiques. La CSP demande d’initialiser les outils de test jsQR et axe dans le navigateur avant navigation. L’import JSON du postbuild a été corrigé pour Node. Les parcours existants sont conservés.

## 19. Fichiers créés et modifiés

- Ajouts dans .github/workflows, scripts/check-pages.mjs, scripts/social-card.mjs, tests/pages.mjs et public/qubi-bold.png.
- Adaptations de package.json, vite.config.ts, scripts/static-pages.mjs, src/app, Site, Home, Info, Library, Studio, app.css et des cinq suites navigateur.
- README, ARCHITECTURE, GITHUB_PAGES, DEPLOYMENT, PRODUCTION_CHECKLIST, SEO, PRIVACY_AND_BACKUP, ROADMAP, cinq PNG et ce rapport.

## 20. Publication et URL officielle

**Publication confirmée le 21 décembre 2026.** La [première exécution](https://github.com/Dakarioo/QUBI/actions/runs/50786152747) a réussi sur Ubuntu et Node 24. Les trois jobs [build](https://github.com/Dakarioo/QUBI/actions/runs/50786152747/job/156724642084), [deploy](https://github.com/Dakarioo/QUBI/actions/runs/50786152747/job/156725749143) et [verify](https://github.com/Dakarioo/QUBI/actions/runs/50786152747/job/156725910072) sont terminés avec succès. Pages a été activé en mode workflow via l’API GitHub. L’environnement github-pages est limité à la branche main. HTTPS est imposé. L’hébergeur renvoie Strict-Transport-Security.

| Adresse contrôlée | HTTP |
| --- | --- |
| [Accueil](https://dakarioo.github.io/QUBI/) | 200 |
| [Studio](https://dakarioo.github.io/QUBI/studio/) et [Wi-Fi](https://dakarioo.github.io/QUBI/studio/?type=wifi) | 200 |
| [Bibliothèque](https://dakarioo.github.io/QUBI/library/) | 200 |
| [Batch Studio](https://dakarioo.github.io/QUBI/batch/) | 200 |
| [FAQ](https://dakarioo.github.io/QUBI/faq/) | 200 |
| [Confidentialité](https://dakarioo.github.io/QUBI/privacy/) | 200 |
| sitemap.xml, robots.txt, favicon SVG et image de partage | 200 |
| /QUBI/page-inconnue/ | 404 avec retour à l’accueil testé |

Les 43 fichiers de dist ont été téléchargés et comparés octet par octet avec le build local. Tous sont identiques. Le test Chrome test:pages a réussi depuis le runner et depuis Windows sur l’URL hébergée.

Les suites test:experience, test:creative et test:production ont aussi été exécutées sous Windows avec QUBI_TEST_URL réglée sur l’URL publique et les trois moteurs. Résultats positifs pour les sept présélections, le clavier, les largeurs, les six modèles, la personnalisation, les logos et les 96 fichiers créatifs relus. IndexedDB a été testé sur l’origine publique avec des profils isolés, y compris fermeture et réouverture sous Chrome, annulation de sauvegarde, collections, réédition par fragment, duplication, suppression, exclusion de la clé Wi-Fi et restauration JSON. Les ZIP issus du CSV et leurs manifestes ont été ouverts, les CRC contrôlés et 19 QR extraits relus. Aucun appel externe inattendu observé. Les traitements hors connexion ont commencé après le chargement des ressources. Le test de volume a été réservé au build local.

## 21. Git et GitHub

Remote officiel https://github.com/Dakarioo/QUBI.git, branche main. Le commit [7ac8af9](https://github.com/Dakarioo/QUBI/commit/7ac8af9775a591f87ccb90cbe16c26c96102d28a) a été poussé sans forçage, puis vérifié par git ls-remote. Aucun secret détecté dans les fichiers suivis. Aucun fichier dist ou profil de test versionné. Le [suivi documentaire](https://github.com/Dakarioo/QUBI/commits/main/reports/PHASE_05_REPORT.md) consigne les résultats de cette publication.

## 22. Limites connues

Stockage partagé par origine, local et non chiffré. Pas de synchronisation ou de démarrage hors ligne garanti. Pas de test sur téléphone physique, Safari natif, lecteur d’écran ou papier. En-têtes HTTP gérés par l’hébergeur. Statut de l’éditeur et éventuelles mentions légales à valider par le propriétaire. La revue ne certifie ni la sécurité, ni l’accessibilité, ni la conformité juridique.

## 23. Préparation de la phase 6

Conserver le fonctionnement autonome des QR et prévoir une analyse de confidentialité distincte avant tout service distant. Aucun développement de phase 6.

## 24. Verdict final

**Phase 05 validée** pour le périmètre automatisé décrit. Build, publication, accès public et tests hébergés confirmés. Aucune intervention manuelle requise pour activer Pages. Les limites de la section 22 demeurent.
