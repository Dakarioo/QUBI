# Styles et zones protégées

Le type Style dans [style.ts](../src/features/qr-generator/style.ts) est indépendant de React. Il contient les cinq couleurs HEX opaques, deux formes, la taille et l’éventuel PNG normalisé. Le modèle actif est déduit des valeurs pour éviter une étiquette périmée. La marge fixe de quatre modules et la résolution de sortie indépendante ne changent jamais lors du choix d’un modèle.

| Modèle | Palette | Modules | Repères |
| --- | --- | --- | --- |
| Classic | Classic Black | Square | Square |
| QUBI BOLD | QUBI BOLD | Modular | Bold Frame |
| Midnight | Midnight | Rounded | Rounded |
| Electric | Electric Blue | Dots | Circle |
| Soft Minimal | Minimal Ink | Soft Square | Rounded |
| Coral Punch | Coral | Rounded | Bold Frame |

## Géométrie

Chaque couche utilise des rectangles à rayon variable en unités de module. Square regroupe les suites horizontales. Rounded et Soft Square utilisent respectivement 0,36 et 0,18 de rayon, Dots 0,5. Modular regroupe les suites décorables sur une ligne en capsules hautes de 0,91. La séparation entre capsules favorise la distinction des rangées.

Le masque reservedBit de qrcode 1.5.4 évite de déformer synchronisation, alignements, module sombre, format et version. Les cellules blanches restent vides. Les trois repères sont traités à part dans leurs carrés de 7 × 7. Le dessin superpose cadre, fond puis centre de 3 × 3. Circle arrondit entièrement les coins et Bold Frame porte l’épaisseur à 1,16 module. Les séparateurs restent dégagés. Ces variantes peuvent modifier la détection, même à fort contraste. Classic restitue les carrés d’origine.

## Couleurs

Les couleurs de données, fond, cadre, centre et protection sont indépendantes. Les fonds transparents et les dégradés sont exclus. L’analyse convertit les composantes sRGB en luminance relative et compare le plus clair des trois éléments foncés au fond. Le seuil 4,5 est une heuristique de produit. Le décodage reste obligatoire. La couleur de protection et le logo sont évalués dans l’image finale.

Pour étendre un style, ajouter le cas dans compose, son choix visuel et les tests de géométrie, puis décoder les trois exports sur plusieurs matrices. Voir [le protocole](READABILITY_TESTS.md).
