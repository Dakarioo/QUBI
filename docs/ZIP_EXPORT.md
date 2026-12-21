# Archive ZIP locale

Le [pipeline](BATCH_PIPELINE.md) prépare qubi-batch-export.zip avec fflate en mode stockage, sans recompression. Les PNG sont déjà compressés. Les SVG restent identiques aux données exportées. Cette décision borne le coût de compression au prix d’un ZIP plus volumineux pour les SVG.

| Entrée | Contenu |
| --- | --- |
| qr-codes/ | Fichiers réussis en .svg ou .png |
| manifest.json | Version 1 et liste entries associant line au nom file relatif à qr-codes |
| errors.csv | Numéro logique et motif uniquement, UTF-8 avec BOM et point-virgule |

Seule la colonne affectée au nom alimente les noms de fichier. Évitez les informations personnelles dans cette colonne. La génération prend les 256 premières unités du nom, retire les accents décomposables et l’extension graphique, réduit les caractères non admis et tronque le radical à 64 caractères. Lettres ASCII, chiffres, tirets et traits de soulignement sont autorisés. Les noms réservés comme CON sont préfixés, un radical vide devient par exemple qr-004 et les collisions sans distinction de casse reçoivent -2, -3, etc. L’extension suit le format choisi. Des séparateurs ou segments de chemin ne sont jamais repris.

Le manifeste ne reproduit pas les contenus, champs ou clés. Les erreurs proviennent des messages contrôlés par l’application. Les QR eux-mêmes peuvent révéler toutes les données encodées. L’archive n’est pas chiffrée.

Le code contrôle la correspondance entre succès, noms et fichiers. Les tests rouvrent les archives, vérifient les CRC32 et la correspondance avec le manifeste et décodent des exemples dans les deux formats. En l’absence de succès, aucun ZIP n’est proposé. Le rapport d’erreurs est téléchargeable séparément. Si l’assemblage échoue, réduisez le lot puis relancez.
