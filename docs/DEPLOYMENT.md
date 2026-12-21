# Déployer QUBI

| Usage | Commande | Racine |
| --- | --- | --- |
| Développement | `npm ci` puis `npm run dev` | http://127.0.0.1:5180/ |
| Production locale | `npm run build` puis `npm run preview` | http://127.0.0.1:4180/QUBI/ |
| Site public | Push sur main ou lancement manuel sur main | https://dakarioo.github.io/QUBI/ |

Un seul produit et un seul moteur. Les trois origines ont des bibliothèques distinctes. Lire le [guide de transfert](PRIVACY_AND_BACKUP.md) avant de toucher au domaine.

## Chaîne de publication

1. Le job build utilise Node 24, le lockfile, TypeScript, Vitest puis Vite. Le postbuild construit les documents statiques et vérifie chemins, métadonnées, CSS et ressources. Les parcours Chrome contrôlent les fichiers et les fonctionnalités avant l’envoi de dist par upload-pages-artifact.
2. Le job deploy reçoit uniquement pages:write et id-token:write. L’environnement github-pages fournit le lien. Les actions sont épinglées à des commits. Aucun secret personnalisé, branche de publication ou build Jekyll. Le fichier .nojekyll est inutile avec cet artefact.
3. Le job verify compare l’empreinte de l’accueil à celle du build, puis teste le site public. Le workflow échoue si un contrôle échoue. Les déploiements sont sérialisés.

Les tests Chrome utilisent le navigateur du runner Ubuntu. Les essais Firefox, WebKit et la charge de 250 fichiers et 500 créations restent dans la validation locale étendue pour limiter le coût et la durée de chaque push. Le [README](../README.md) donne les commandes.

Pour rejouer les contrôles publics après un build local, définir `QUBI_TEST_URL=https://dakarioo.github.io/QUBI/` dans le terminal, puis lancer `npm run test:pages`, `npm run test:experience -- chrome`, `npm run test:creative -- chrome` et `npm run test:production -- chrome`. Retirer la variable pour revenir au build local. Les tests emploient des profils isolés et des données fictives.

## Retour arrière

Identifier la dernière exécution saine et les changements fautifs. Préparer `git revert <commit>` sur une branche de correction, tester et intégrer sur main sans réécrire l’historique. Vérifier les trois jobs et l’URL. Un retour du code ne restaure aucune donnée IndexedDB. Avant de revenir à un ancien schéma, prévoir une sauvegarde et vérifier la compatibilité.

## Sécurité et limites

GitHub Pages sert des fichiers statiques. Le projet ne pilote pas librement les en-têtes HTTP. Le HTML publié contient une [politique de sécurité du contenu](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP) et no-referrer. Les scripts, polices et connexions sont limités à l’origine. Les images locales, les workers blob et les styles en ligne utilisés par le produit sont permis. Les formulaires ne soumettent rien au réseau. Une balise meta ne permet pas de définir frame-ancestors ni HSTS. Inspecter les en-têtes réels après déploiement.

L’hébergeur reçoit les requêtes HTTP de chargement. QUBI n’intègre aucun suivi. Les traitements locaux peuvent fonctionner après chargement sans réseau, sans garantie de démarrage hors ligne. Aucun service worker, compte ou serveur applicatif.
