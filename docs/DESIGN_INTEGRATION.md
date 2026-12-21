# Intégration de QUBI BOLD V2

Le laboratoire fourni est le dossier voisin QUBI_identite, consulté en lecture seule. La piste choisie est identities/02_bold. Les règles viennent de BRAND_GUIDELINES.md, COMPONENTS.md, MOTION.md, TYPOGRAPHY.md et tokens.json. Le studio de référence se trouve dans src/pages/Studio.tsx avec les règles BOLD de src/styles/products.css et theme.css.

## Ressources copiées

| Source du laboratoire | Destination du projet |
| --- | --- |
| public/logos/bold/horizontal.svg | public/logos/horizontal.svg |
| public/logos/bold/favicon.svg | public/logos/favicon.svg |
| public/logos/bold/symbol.svg | public/logos/symbol.svg |
| public/patterns/bold.svg | public/art/bold.svg |
| Fontsource Variable, Space Grotesk et Inter, sous-ensemble latin normal | public/fonts/space-grotesk.woff2 et inter.woff2 |
| Fontsource, IBM Plex Mono latin normal 500 | public/fonts/ibm-plex-mono.woff2 |
| public/licenses des trois fontes OFL 1.1 | public/fonts, fichiers .txt correspondants |

Le dépôt est autonome. Aucun chemin d’exécution ne dépend du laboratoire. Le logo officiel est inchangé. L’illustration vectorielle de l’attente et l’éclat corail sont propres à cette interface. Ils restent absents des fichiers générés.

## Règles opérationnelles

Les variables dans src/styles/tokens.css reprennent l’encre #111111, le fond #F5F1E8, le lime #C7FF3D, le corail #FF6B57 et le bleu #306BFF. Les titres utilisent Space Grotesk 700, les contrôles Inter et les données de matrice IBM Plex Mono 500. Filet de 2 px, rayon courant de 10 px, ombre de bouton de 4 px. Le choix actif est renforcé par un aplat et les contrôles natifs gardent leur sémantique.

Le formulaire et l’aperçu se présentent en deux colonnes puis s’empilent à 900 px et moins. La pression dure 130 ms et l’entrée 260 ms, avec la courbe BOLD. Les animations sont neutralisées si le système demande une réduction du mouvement.

## Application à la phase 02

La composition de l’accueil associe l’accroche en trois lignes à un billet incliné. Le personnage déjà présent dans le Studio et l’éclat corail encadrent ce billet. Le symbole BOLD apparaît sur le motif des sept possibilités. Ce même motif se retrouve en page de confidentialité. L’en-tête et le pied de page partagent la signature horizontale.

Le [billet de démonstration](../public/art/demo.svg) contient exactement `https://github.com/Dakarioo/QUBI`. Le lien de la carte ouvre la même adresse. Le fichier a été produit une fois avec qrcode, correction M, largeur intrinsèque de 592 px et marge de quatre modules. Aucun champ utilisateur n’intervient. Si la destination change, mettre à jour ensemble la constante repo, le fichier et l’attente du test de décodage. La capture du billet doit rester décodable, même en présence des décorations.

Le [système de design](DESIGN_SYSTEM.md) précise les adaptations. Les libellés grand public s’adressent au lecteur à la deuxième personne. L’accroche parle de création gratuite et sans compte. Depuis la phase 03, le Studio sépare les couleurs de l’interface et celles du QR personnalisé. La marque s’applique à l’interface et aucune décoration ne pénètre dans le code exporté.
