# Intégration de QUBI BOLD V2

Le laboratoire fourni est le dossier voisin QUBI_identite, consulté en lecture seule. La piste choisie est identities/02_bold. Les règles viennent de BRAND_GUIDELINES.md, COMPONENTS.md, MOTION.md, TYPOGRAPHY.md et tokens.json. Le studio de référence se trouve dans src/pages/Studio.tsx avec les règles BOLD de src/styles/products.css et theme.css.

## Ressources copiées

| Source du laboratoire | Destination du projet |
| --- | --- |
| public/logos/bold/horizontal.svg | public/logos/horizontal.svg |
| public/logos/bold/favicon.svg | public/logos/favicon.svg |
| Fontsource Variable, Space Grotesk et Inter, sous-ensemble latin normal | public/fonts/space-grotesk.woff2 et inter.woff2 |
| Fontsource, IBM Plex Mono latin normal 500 | public/fonts/ibm-plex-mono.woff2 |
| public/licenses des trois fontes OFL 1.1 | public/fonts, fichiers .txt correspondants |

Le dépôt est autonome. Aucun chemin d’exécution ne dépend du laboratoire. Le logo officiel est inchangé. L’illustration vectorielle de l’attente et l’éclat corail sont propres à cette interface. Ils restent absents des fichiers générés.

## Règles opérationnelles

Les variables dans src/styles/tokens.css reprennent l’encre #111111, le fond #F5F1E8, le lime #C7FF3D, le corail #FF6B57 et le bleu #306BFF. Les titres utilisent Space Grotesk 700, les contrôles Inter et les données de matrice IBM Plex Mono 500. Filet de 2 px, rayon courant de 10 px, ombre de bouton de 4 px. Le choix actif est renforcé par un aplat et les contrôles natifs gardent leur sémantique.

Le formulaire et l’aperçu se présentent en deux colonnes puis s’empilent à 900 px et moins. La pression dure 130 ms et l’entrée 260 ms, avec la courbe BOLD. Les animations sont neutralisées si le système demande une réduction du mouvement.

La phase 2 conserve la responsabilité de la landing page complète, du déploiement visuel de l’ensemble du studio et de la revue de fidélité à toutes les tailles. Aucun explorateur de variantes ni composant de personnalisation avancée n’est intégré.
