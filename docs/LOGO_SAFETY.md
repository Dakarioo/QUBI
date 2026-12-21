# Import et protection des logos

## Chaîne locale

Le [lecteur](../src/features/qr-generator/services/logo.ts) vérifie la taille non nulle, la limite de 5 × 1 024² octets, le type annoncé et la signature PNG, JPEG ou WebP. Les SVG sont refusés. createImageBitmap doit réussir. Le contrôle de 4 096 px par côté et 12 millions de pixels intervient après ce décodage natif. Une image fortement compressée peut donc demander momentanément davantage de mémoire.

Le navigateur centre l’image sans étirement sur un carré transparent de 768 px au plus, sans agrandir la source, puis la réencode en PNG. Les images entièrement transparentes sont refusées. Une animation devient une image fixe. Les métadonnées et le balisage éventuel du fichier d’origine ne sont pas repris. Le bitmap est fermé après conversion. Aucun service de traitement, stockage automatique ou transfert réseau du fichier. Le logo est inclus dans les téléchargements et peut en être extrait. Un enregistrement volontaire le conserve également dans la bibliothèque et ses sauvegardes JSON.

## Emplacement

L’algorithme parcourt les carrés centrés de côté impair à partir de trois modules. La recherche est désactivée en L. Elle s’arrête à 20 % du côté de la matrice en M, 23 % en Q, 26 % en H, ou dès la première cellule réservée. Ce sont des limites de recherche internes, sans équivalence avec les taux de correction. La version 7 illustre un refus dû à un alignement central. H peut lui-même faire apparaître un tel motif.

Jusqu’à trois tailles sont présentées. La protection couvre le carré entier. Le logo s’inscrit à 0,4 module de ses bords. L’interface indique le nombre de cellules concernées, leur part de la matrice hors marge et le nombre de modules foncés dans ce carré. Cette mesure conservatrice ne prédit pas la distribution des erreurs par bloc. Un test réel conditionne chaque export.

Si la lecture échoue, essayer une taille inférieure, un motif plus simple ou Classic. Pour changer le niveau, repasser par Contenu et générer à nouveau. Aucune augmentation silencieuse. Tester aussi le support final.
