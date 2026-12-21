<img src="public/logos/horizontal.svg" alt="QUBI" width="270">

# Générateur de QR codes statiques

**Make it. Scan it. Keep it.**

[**Ouvrir QUBI en ligne**](https://dakarioo.github.io/QUBI/) · [Créer un QR code](https://dakarioo.github.io/QUBI/studio/) · [Suivre les déploiements](https://github.com/Dakarioo/QUBI/actions/workflows/deploy-pages.yml)

QUBI crée des QR codes statiques dans le navigateur, sans inscription. Par exemple, pour `https://exemple.fr`, le code contient directement cette adresse. Le fichier ne dépend pas de QUBI. La disponibilité du site cible reste indépendante.

![Creative Studio avec le modèle QUBI BOLD et un QR vérifié](docs/screenshots/studio.png)

[Accueil](docs/screenshots/accueil.png) · [Mobile](docs/screenshots/mobile.png) · [Bibliothèque](docs/screenshots/bibliotheque.png) · [Batch Studio](docs/screenshots/batch.png)

## Parcours

Les chemins ci-dessous partent de la racine locale en développement et de `/QUBI/` en production.

| Adresse | Utilisation |
| --- | --- |
| `/` | Accueil BOLD, exemples, fonctionnement et sept formats |
| `/studio/` | Créer, personnaliser, vérifier et exporter un code |
| `/studio/?type=wifi` | Ouvrir directement le formulaire Wi-Fi vide |
| `/library/` | Sauvegarder, classer, rechercher et rouvrir les créations de ce navigateur |
| `/batch/` | Importer et corriger un CSV, générer des SVG ou PNG et télécharger un ZIP |
| `/faq/` | Huit réponses sur l’utilisation des codes statiques |
| `/privacy/` | Génération locale, fichiers, liens et données visibles au scan |

Le billet **QR de démo** de l’accueil ouvre le [dépôt GitHub officiel](https://github.com/Dakarioo/QUBI). Sa destination est fixe. Le Studio démarre avec un aperçu vide.

## Utilisation

1. Ouvrez le QR Studio. Choisissez URL, texte, e-mail, téléphone, SMS, Wi-Fi ou contact vCard.
2. Remplissez le formulaire. Le niveau de correction M convient aux usages courants.
3. Cliquez sur **Générer le QR code**. Après une modification du contenu ou du niveau, générez à nouveau pour réactiver les téléchargements.
4. Ouvrez **Design**. Choisissez l’un des six modèles, modifiez les couleurs, modules et repères, puis ajoutez éventuellement un logo local. Les réglages graphiques conservent la matrice.
5. Attendez la relecture. En cas d’échec, corrigez le design ou appliquez Classic. Un test indisponible bloque aussi les exports.
6. Choisissez PNG à 512, 1 024 ou 2 048 px, SVG vectoriel ou PDF sur une page carrée. Conservez la marge unie. Vérifiez le fichier à taille réelle avec les appareils visés.
7. Pour conserver le résultat, choisissez **Enregistrer dans la bibliothèque**, nommez la création et confirmez. QUBI retire toujours la clé Wi-Fi. Pour récupérer les autres données sur un autre navigateur, exportez un JSON depuis **Sauvegardes et données** et protégez ce fichier.

Dans **Génération en masse**, téléchargez l’exemple CSV pour essayer les sept catégories. Le traitement est limité à 250 lignes, 1 Mio de CSV et 32 Mio de fichiers QR. Aucun lot n’est sauvegardé dans la bibliothèque.

Le changement de catégorie efface la saisie précédente. Un QR peut révéler toutes les informations qu’il contient, y compris le mot de passe Wi-Fi. Partagez-le uniquement avec ses destinataires.

## Installation locale

Prérequis — Git, npm et Node.js 22.12+ sur la branche 22, 24.x ou 26+. Environnement de développement vérifié avec Node.js 26.13.0 et npm 11.20.0. Chrome installé est requis uniquement pour les tests navigateur.

Depuis le répertoire parent, si le dépôt n’est pas encore cloné, lancer `git clone https://github.com/Dakarioo/QUBI.git QUBI`. Depuis la racine du dépôt, exécuter les commandes suivantes.

```sh
npm ci
npm run dev
```

Ouvrez [l’accueil](http://127.0.0.1:5180/) ou [le Studio](http://127.0.0.1:5180/studio) ou le port affiché si 5180 est déjà occupé. Sous PowerShell, `npm.cmd` convient également. Aucun fichier d’environnement, compte, serveur QR, secret ou clé API à configurer.

## Commandes

| Commande | Effet |
| --- | --- |
| `npm run dev` | Démarre Vite sur la boucle locale |
| `npm run typecheck` | Contrôle TypeScript strict |
| `npm test` | Lance Vitest pour les formats, la validation et le moteur |
| `npm run build` | Contrôle les types et compile dans dist |
| `npm run preview` | Sert [le build sous /QUBI/](http://127.0.0.1:4180/QUBI/) |
| `npm run test:pages` | Contrôle les six routes, le chargement, l’historique, le Wi-Fi, les exports et la page introuvable sur 4198 ou sur Pages |
| `npm run test:browser` | Après build, démarre un serveur temporaire sur 4192, teste le rendu et décode les exports avec Chrome et jsQR |
| `npm run test:experience` | Après build, vérifie les pages, les liens, le clavier et le décodage de la démo sur le port 4193 |
| `npm run test:creative` | Décode les fichiers personnalisés sous Chrome, Firefox et WebKit sur le port 4194. Ajouter `-- chrome` pour Chrome seul |
| `npm run test:production` | Après build, teste bibliothèque, consentement, CSV, ZIP et décodage sous les trois moteurs, port 4196 |
| `npm run test:volume` | Après build, mesure 250 SVG et teste 500 créations synthétiques sous Chrome, port 4197 |
| `npm run format` | Formate les sources et tests avec Prettier |

Pour reproduire la validation, lancer dans l’ordre `npm run typecheck`, `npm test`, `npm run build`, `npm run test:pages`, `npm run test:browser` puis `npm run test:experience -- chrome firefox webkit`, `npm run test:creative`, `npm run test:production` et `npm run test:volume`. Ne pas modifier le build pendant ce test. Le canal Playwright par défaut est chrome. La variable facultative QUBI_BROWSER permet de choisir un autre canal Chromium installé. La variable facultative QUBI_TEST_PORT change le port du test de parcours. Aucun linter séparé n’est configuré.

Pour vérifier également Firefox et WebKit, installer leurs binaires de test avec `node node_modules/playwright-core/cli.js install firefox webkit`, puis lancer `npm run test:experience -- chrome firefox webkit` et `npm run test:creative`. WebKit sous Windows ne reproduit pas toutes les préférences clavier de Safari.

## Stack et organisation

React 19, TypeScript strict et Vite 8 assurent le rendu. Le moteur utilise qrcode, Canvas et jsQR dans un worker. idb donne accès à IndexedDB. Papa Parse lit les CSV et fflate construit les ZIP. Vitest, Playwright et axe-core couvrent les tests.

- `src/app` sélectionne la page, avec des imports différés par route.
- `src/pages` réunit l’accueil, les deux Studios, la bibliothèque et les pages d’information. Le Studio orchestre la saisie et la génération.
- `scripts/static-pages.mjs` écrit les index de dossiers lors du build. `scripts/check-pages.mjs` contrôle les ressources compilées.
- `src/components` contient les formulaires, l’aide et l’aperçu.
- `src/features/qr-generator` rassemble le modèle, les encodeurs, la validation, les services de rendu, les exports et les tests unitaires.
- `src/features/library` gère les créations, les collections, IndexedDB et les sauvegardes.
- `src/features/batch` associe les colonnes, valide, produit les fichiers et construit le ZIP.
- `src/styles`, `src/assets` et `public` contiennent les ressources de QUBI BOLD.
- `tests/browser.mjs` teste le build avec un navigateur réel et des contenus synthétiques.

## Confidentialité et limites

L’installation npm contacte le registre des dépendances. Au chargement, le navigateur récupère les ressources de Vite ou de GitHub Pages. La version de développement utilise aussi la connexion locale de mise à jour Vite. La génération et les téléchargements ne nécessitent aucune API externe. Les polices sont locales. Les contenus ne sont pas transmis à une plateforme QR. Seul un enregistrement volontaire conserve la création et son logo dans IndexedDB, sans la clé Wi-Fi. La bibliothèque est liée à l’origine du site et au profil utilisé. Elle ne se synchronise pas et peut disparaître avec les données du site. QUBI ne chiffre ni la base ni les sauvegardes. Utilisez la boucle locale ou HTTPS pour les fonctions de stockage.

Un lecteur, un système d’exploitation ou un gestionnaire de mots de passe peut avoir ses propres comportements. L’ouverture d’un lien contacte la destination. Le décodage automatique vérifie le contenu numérique, sans garantir l’interprétation du QR par chaque appareil.

## Déploiement

Chaque push sur `main` lance les contrôles, puis publie uniquement `dist` avec GitHub Actions. Un dernier test vérifie l’index servi et produit trois fichiers depuis le site hébergé. Pour conserver la bibliothèque lors d’un changement d’origine, [exportez un JSON avant le transfert](docs/PRIVACY_AND_BACKUP.md).

[GitHub Pages](docs/GITHUB_PAGES.md) · [Déploiement et retour arrière](docs/DEPLOYMENT.md) · [Checklist](docs/PRODUCTION_CHECKLIST.md) · [SEO](docs/SEO.md) · [Phase 05](reports/PHASE_05_REPORT.md)

## Documentation

[Architecture](docs/ARCHITECTURE.md) · [Moteur QR](docs/QR_ENGINE.md) · [Formats](docs/ENCODING_FORMATS.md) · [BOLD V2](docs/DESIGN_INTEGRATION.md) · [Système de design](docs/DESIGN_SYSTEM.md) · [Phase 01](reports/PHASE_01_REPORT.md) · [Phase 02](reports/PHASE_02_REPORT.md)

[Creative Studio](docs/CREATIVE_STUDIO.md) · [Styles](docs/QR_STYLING.md) · [Logos](docs/LOGO_SAFETY.md) · [Exports](docs/EXPORT_PIPELINE.md) · [Lisibilité](docs/READABILITY_TESTS.md) · [Phase 03](reports/PHASE_03_REPORT.md)

[Bibliothèque](docs/LIBRARY.md) · [Stockage](docs/LOCAL_STORAGE.md) · [Collections](docs/COLLECTIONS.md) · [Confidentialité et sauvegardes](docs/PRIVACY_AND_BACKUP.md) · [CSV](docs/CSV_IMPORT.md) · [Génération groupée](docs/BATCH_PIPELINE.md) · [ZIP](docs/ZIP_EXPORT.md) · [Phase 04](reports/PHASE_04_REPORT.md)

La [feuille de route](docs/ROADMAP.md) décrit les cinq étapes du produit statique. Les services dynamiques restent à l’étude.

## Crédits et licences

Projet de [Dakarioo](https://github.com/Dakarioo) · Identité QUBI BOLD V2 · Icônes Lucide · Polices Space Grotesk, Inter et IBM Plex Mono.

Les [mentions des dépendances embarquées](public/THIRD_PARTY_NOTICES.txt) accompagnent la distribution. Les licences des trois polices figurent dans [public/fonts](public/fonts/). Aucune licence générale de redistribution du code ou de la marque QUBI n’a été choisie dans cette phase.
