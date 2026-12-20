# QUBI

**Make it. Scan it. Keep it.**

Bold QR codes, built to last.

QUBI crée des QR codes statiques dans le navigateur, sans inscription. Par exemple, pour `https://exemple.fr`, le code contient directement cette adresse. Le fichier ne dépend pas de QUBI. La disponibilité du site cible reste indépendante.

## Utilisation

1. Choisissez URL, texte, e-mail, téléphone, SMS, Wi-Fi ou contact vCard.
2. Remplissez le formulaire. Le niveau de correction M convient aux usages courants.
3. Cliquez sur **Générer le QR code**. Après une modification, générez à nouveau pour réactiver les téléchargements.
4. Utilisez PNG à 512, 1 024 ou 2 048 px pour une image, ou SVG pour le vectoriel. Conservez la bordure blanche et testez un exemplaire à sa taille finale avant diffusion.

Le changement de catégorie efface la saisie précédente. Un QR peut révéler toutes les informations qu’il contient, y compris le mot de passe Wi-Fi. Partagez-le uniquement avec ses destinataires.

## Installation locale

Prérequis — Git, npm et Node.js 22.12+ sur la branche 22, 24.x ou 26+. Environnement de développement vérifié avec Node.js 26.13.0 et npm 11.20.0. Chrome installé est requis uniquement pour les tests navigateur.

Depuis le répertoire parent, si le dépôt n’est pas encore cloné, lancer `git clone https://github.com/Dakarioo/QUBI.git QUBI`. Depuis la racine du dépôt, exécuter les commandes suivantes.

```sh
npm ci
npm run dev
```

Ouvrez [le générateur local](http://127.0.0.1:5180/) ou le port affiché si 5180 est déjà occupé. Sous PowerShell, `npm.cmd` convient également. Aucun fichier d’environnement, compte, serveur QR, secret ou clé API à configurer.

## Commandes

| Commande | Effet |
| --- | --- |
| `npm run dev` | Démarre Vite sur la boucle locale |
| `npm run typecheck` | Contrôle TypeScript strict |
| `npm test` | Lance Vitest pour les formats, la validation et le moteur |
| `npm run build` | Contrôle les types et compile dans dist |
| `npm run preview` | Sert localement dist sur le port 4180 par défaut |
| `npm run test:browser` | Après build, démarre un serveur temporaire sur 4192, teste le rendu et décode les exports avec Chrome et jsQR |
| `npm run format` | Formate les sources et tests avec Prettier |

Pour reproduire la validation, lancer dans l’ordre `npm test`, `npm run build` et `npm run test:browser`. Ne pas modifier le build pendant ce test. Le canal Playwright par défaut est chrome. La variable facultative QUBI_BROWSER permet de choisir un autre canal Chromium installé. Aucun linter séparé n’est configuré.

## Organisation

- `src/app` orchestre la saisie, la génération et l’invalidation des résultats.
- `src/components` contient les formulaires, l’aide et l’aperçu.
- `src/features/qr-generator` rassemble le modèle, les encodeurs, la validation, les services de rendu, les exports et les tests unitaires.
- `src/styles`, `src/assets` et `public` contiennent les ressources de QUBI BOLD.
- `tests/browser.mjs` teste le build avec un navigateur réel et des contenus synthétiques.

## Confidentialité et limites

L’installation npm contacte le registre des dépendances. Au chargement, le navigateur récupère les ressources du serveur local. La version de développement utilise aussi la connexion locale de mise à jour Vite. La génération et les téléchargements ne nécessitent aucune API externe. Les polices sont locales. Aucune saisie n’est ajoutée à l’URL, envoyée à une plateforme QR ou enregistrée par l’application dans les stockages du navigateur.

Un lecteur, un système d’exploitation ou un gestionnaire de mots de passe peut avoir ses propres comportements. L’ouverture d’un lien contacte la destination. Le décodage automatique vérifie le contenu numérique, sans garantir l’interprétation du QR par chaque appareil.

## Documentation

[Architecture](docs/ARCHITECTURE.md) · [Moteur QR](docs/QR_ENGINE.md) · [Formats](docs/ENCODING_FORMATS.md) · [BOLD V2](docs/DESIGN_INTEGRATION.md) · [Rapport de phase](reports/PHASE_01_REPORT.md)

La [feuille de route](docs/ROADMAP.md) réserve l’interface complète, la personnalisation, la bibliothèque, le déploiement et les services dynamiques aux prochaines phases.

## Licences

Les [mentions des dépendances embarquées](public/THIRD_PARTY_NOTICES.txt) accompagnent la distribution. Les licences des trois polices figurent dans [public/fonts](public/fonts/). Aucune licence générale de redistribution du code ou de la marque QUBI n’a été choisie dans cette phase.
