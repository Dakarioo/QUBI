# QUBI BOLD V2 en pratique

## Variables et composition

Modifier les valeurs partagées dans [tokens.css](../src/styles/tokens.css). Les styles communs résident dans app.css. Home et Studio importent leurs propres styles avec leur page.

| Famille | Variables CSS | Usage |
| --- | --- | --- |
| Surfaces | --bone, --paper, --ink | Fond, panneaux, texte et filets |
| Accents | --lime, --blue, --coral | Action ou sélection, support du billet, éclat et signal |
| Sémantique | --muted, --focus, --error, --success | Aide, contour de focus, erreur et confirmation |
| Caractères | --heading, --body, --mono, --tracking | Space Grotesk, Inter, IBM Plex Mono, approche des grands titres |
| Grille | --s1 à --s6, --section, --width, --head | Pas de 8 px, rythme vertical, largeur limite de 1 280 px, hauteur de navigation |
| Matière | --line, --radius, --small-shadow, --shadow, --big-shadow | Filet de 2 px, rayon courant de 10 px et ombres de 3, 4 ou 7 px |
| Mouvement | --fast, --entry, --ease, --travel, --press | Durées, courbe, distance d’entrée et pression |

Le fond clair accueille des textes en encre. Réserver le texte blanc sur bleu au grand titre de clôture. Classic est noir sur blanc. Les couleurs choisies pour le QR restent à l’intérieur de la composition. Le bleu du contour de focus est plus sombre que le bleu décoratif. Préserver la coche des sélections même en cas de changement de couleur.

## Composants et états

- **Site** regroupe Brand, Action, Nav, Header, MobileMenu et Footer. Un lien ouvre une page. Un bouton déclenche une action locale. Le menu modal masque les éléments extérieurs aux interactions, se ferme avec Échap et rend le focus à la fermeture.
- **Questions** partage huit paires details et summary entre l’accueil et la FAQ. Entrée ou Espace ouvre une réponse. Plusieurs réponses peuvent rester ouvertes.
- **GeneratorForm** associe deux groupes de boutons radio natifs à des légendes. Les flèches changent la sélection. Les icônes et les noms viennent de formats.ts. Un changement de type efface le brouillon, y compris les clés Wi-Fi. Le niveau et la résolution sont indépendants du type.
- **ContentFields** relie chaque champ, son libellé et ses indications. Les erreurs utilisent aria-invalid, aria-describedby et une alerte textuelle. Après envoi, le premier champ invalide ou le message général reçoit le focus une fois le rendu React effectué.
- **Guide** présente l’aide et les niveaux de correction dans une boîte de dialogue native. Les taux décrivent les mots de code récupérables.
- **Preview** présente le type et le niveau. En attente, la mascotte invite à créer un code. Pendant la génération, le bouton est désactivé et signale son activité. Une erreur affiche « À corriger ». La réussite affiche « Généré », la matrice et sa taille. Une modification du contenu ou du niveau retire immédiatement le QR et affiche « Modifié » jusqu’à la prochaine génération.
- **ExportPanel** accepte la composition vérifiée de l’aperçu. Le sélecteur PNG change la taille sans invalider la matrice. Une demande en cours verrouille les boutons. Un message annonce la demande de téléchargement au navigateur. Le système reste responsable du fichier enregistré. En cas d’échec, proposer une nouvelle tentative.

- **Design** présente six miniatures à contenu fixe. Les boutons Contenu et Design ainsi que les sélections annoncent leur état avec aria-pressed. Les trois panneaux repliables natifs exposent couleurs, formes et logo. Une coche accompagne la sélection. Les couleurs de l’interface restent indépendantes du modèle.
- **Diagnostic** associe un pictogramme, un libellé et une explication dans une région de statut. Le badge Généré indique seulement la présence de la matrice. Voir [les règles d’export](READABILITY_TESTS.md).

## Seuils de mise en page

Les requêtes CSS utilisent les seuils directement. Les comportements JS correspondants sont limités à la fermeture du menu large dans Site et à la gestion du focus et du défilement dans le Studio.

| Largeur | Comportement |
| --- | --- |
| Plus de 1 140 px | Accueil et Studio en deux colonnes. Aperçu aligné sur le formulaire URL |
| Jusqu’à 1 140 px | Espacements condensés. Ajustement du billet à 1 024 px |
| 901 à 980 px | Sélecteur sur deux rangées dans la colonne de création |
| Jusqu’à 900 px | Aperçu sous le formulaire. Après génération, défilement vers le résultat et retour explicite au premier champ. En Design, une miniature mène aux exports et reste visible au défilement au-dessus de 520 px de hauteur |
| Jusqu’à 860 px | Menu modal, accueil empilé, étapes verticales, pages d’information sur une colonne |
| Jusqu’à 670 px | Sept catégories en groupes de quatre et trois. Champs appariés empilés, résolution plus facile à toucher |
| Jusqu’à 540 px | Accroche alignée à gauche, actions côte à côte, billet proportionnel à son conteneur |
| 320 à 380 px | Espacements réduits, retrait de détails secondaires, noms des actions préservés |

## Mouvement

Le survol des liens de format soulève la carte de 3 px. Les boutons s’enfoncent de 3 px en 130 ms. L’entrée commune dure 260 ms avec la courbe BOLD `cubic-bezier(.22, 1.32, .42, 1)`. Le déplacement passe de 12 à 6 px sous 680 px. IntersectionObserver déclenche une seule entrée des groupes visibles. Le contenu reste visible si cette API manque.

Le billet et les illustrations ajoutent deux durées spécifiques de 480 et 390 ms, définies par --ticket-entry et --sticker-entry. Aucune boucle décorative. La rotation de progression utilise --spin, soit 720 ms par tour, uniquement pendant le calcul. Le générateur n’attend jamais la fin d’une animation. Avec prefers-reduced-motion, les animations et transitions sont coupées. Les textes, coches et états restent disponibles.

## Bibliothèque et Batch Studio

workspace.css prolonge les couleurs, la grille, les ombres et les rayons BOLD. Les cartes de bibliothèque séparent le QR de ses métadonnées et des actions. Les collections passent d’une colonne à une liste déroulante à 900 px. La grille s’adapte à la place disponible. Le Batch Studio présente les lignes en blocs numérotés. La colonne Production passe sous les étapes sur petit écran avec un raccourci direct. Le texte détaille les résultats en complément de la barre de progression native.

TaskDialog utilise un dialogue modal, un titre associé, une action d’annulation et une confirmation explicite. Les sauvegardes sensibles demandent une case à cocher. Échap ferme les dialogues au repos. Les champs masqués de sélection de fichier ont un indicateur de focus sur leur libellé. Les nouveaux composants suivent la préférence de réduction des mouvements.

Entre 861 et 1 190 px, Fonctionnalités reste disponible dans le pied de page pour réserver la place aux deux nouveaux liens du bandeau. Le menu mobile conserve toutes les destinations.

## Vérification

Après compilation, exécuter `npm run test:browser` et `npm run test:experience`. Vérifier en complément les points de rupture intermédiaires, le focus au retour des dialogues et la lecture du code à sa taille d’impression. Le test numérique ne garantit ni la qualité d’une impression ni le comportement de chaque lecteur.
