# QUBI sur GitHub Pages

[Application](https://dakarioo.github.io/QUBI/) · [Workflow](../.github/workflows/deploy-pages.yml) · [Exécutions](https://github.com/Dakarioo/QUBI/actions/workflows/deploy-pages.yml)

## Configuration

La propriété `homepage` de package.json fournit l’adresse canonique. Vite en extrait `/QUBI/` pour build et preview. En développement, la base reste `/`. Vite réécrit les liens du HTML et les URL CSS. Les helpers `route` et `asset` de [navigation.ts](../src/app/navigation.ts) utilisent la même base via `import.meta.env.BASE_URL`.

Le postbuild écrit six index et 404.html. Chaque route possède son propre titre et ses métadonnées. Le navigateur charge ensuite le composant React correspondant. Les dossiers ont une barre finale, par exemple [Studio Wi-Fi](https://dakarioo.github.io/QUBI/studio/?type=wifi). Le paramètre sélectionne une catégorie. Le fragment de réédition reste dans le navigateur. Aucune réécriture serveur n’est requise.

## Activer ou rétablir Pages

1. Dans [Settings → Pages](https://github.com/Dakarioo/QUBI/settings/pages), choisir **Build and deployment → Source → GitHub Actions**. Garder le domaine personnalisé vide.
2. Dans Settings → Actions → General, autoriser les actions GitHub officielles. Dans Environments → github-pages, autoriser les déploiements depuis main.
3. Dans Actions → QUBI · GitHub Pages, choisir **Run workflow**, branche **main**, puis confirmer. Attendre la réussite de build, deploy et verify. [Documentation GitHub](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).
4. Ouvrir le lien de l’environnement puis suivre la [checklist](PRODUCTION_CHECKLIST.md). Chaque nouveau push sur main relance les contrôles.

## Diagnostic

- Si tout renvoie 404, vérifier la casse QUBI, la source Actions et la dernière exécution de deploy. L’artefact doit contenir index.html à sa racine.
- Si une route échoue au rechargement, vérifier son dossier dans dist et relancer `npm run build` avec le postbuild npm activé. Tester le chemin avec barre finale.
- Si l’écran reste vide, inspecter le statut et le type MIME de chaque fichier sous /QUBI/assets/. Comparer les noms avec le HTML publié et tester un profil neuf. Préserver la bibliothèque avant toute purge.
- Si verify échoue, contrôler la propagation de l’index et le journal Playwright. Un déploiement peut déjà être visible. Voir le [retour arrière](DEPLOYMENT.md).

## Présentation GitHub

Description du dépôt — Générateur de QR codes statiques personnalisables, avec bibliothèque locale, import CSV et exports PNG, SVG, PDF et ZIP.

Site — https://dakarioo.github.io/QUBI/

Topics — qr-code, qr-generator, typescript, react, vite, github-pages, privacy-first, svg, web-app, indexeddb.
