# Du dessin au fichier

[compose](../src/features/qr-generator/services/render.ts) construit un fond, les données et cellules protégées, les trois repères, puis la protection et l’image éventuelles. Les coordonnées sont exprimées en modules, marge comprise. Les exports utilisent cette même fonction déterministe. Aucun filigrane, police ni lien distant. Les noms utilisent le type, le niveau et la résolution PNG, sans reprendre la saisie.

## SVG et PNG

Le SVG autonome téléchargé est identique à la source de l’aperçu. Son viewBox vaut N + 8 de côté et sa dimension intrinsèque utilise 16 pixels par module. Les chemins contiennent des segments et des arcs. Le logo est un PNG en URI de données. Certains outils de mise en page filtrent les images embarquées. Vérifier le fichier après import.

Le PNG réutilise le Canvas vérifié. Pour P égal à 512, 1 024 ou 2 048, le pas vaut la partie entière de P / (N + 8). La composition SVG est dessinée à ce pas entier. Les pixels restants prolongent le fond en deux bandes opposées avec un écart maximal d’un pixel. Le QR peut donc occuper une fraction différente de la surface. Les courbes sont anticrénelées. Privilégier la grande résolution sur une matrice dense.

## PDF

[Le générateur PDF](../src/features/qr-generator/exporters/pdf.ts) écrit une page carrée de 360 points (127 mm). La composition de 288 points (101,6 mm) est centrée avec 36 points de blanc de chaque côté, en plus de la marge interne. Rectangles et courbes de Bézier cubiques conservent les formes vectorielles. Les arcs sont approchés et le lissage dépend du lecteur. Le PNG central est aplati sur sa protection en RVB sans compression destructive. Les flux sont compressés avec CompressionStream.

Le PDF n’embarque ni texte utilisateur ni script. Il ne fait pas de conversion CMJN. Les réglages de l’imprimante et le support affectent les couleurs et la taille. La vérification interactive porte sur le dessin SVG et le PNG. Les tests de livraison ouvrent également les PDF avec PDF.js pour une [comparaison indépendante](READABILITY_TESTS.md).
