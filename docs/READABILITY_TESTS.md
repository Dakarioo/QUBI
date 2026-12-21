# Lisibilité et protocole de reproduction

## Dans le Studio

Le générateur qrcode fournit les octets du segment. Un worker jsQR 1.4.0 relit le SVG à huit pixels par module et le Canvas PNG à la résolution choisie. Le lecteur ne tente pas l’inversion. Pour réussir, il doit retrouver les mêmes octets, dans le même ordre, aux deux tailles. La comparaison porte sur la composition finale, logo inclus. Elle ne mesure ni les performances d’une caméra ni l’interprétation du contenu par le téléphone.

| État | Condition | Téléchargements |
| --- | --- | --- |
| Vérification | Après génération ou modification | Bloqués |
| Décodage réussi | Deux lectures exactes sans alerte | Autorisés |
| Risque de lecture | Deux lectures exactes mais contraste faible, polarité suspecte ou pas PNG inférieur à 4 px | Autorisés avec avertissement |
| Échec de décodage | Lecture absente ou octets différents | Bloqués. Aperçu Classic signalé en cas de personnalisation, à appliquer et retester |
| Logo incompatible | Fenêtre indisponible sur la matrice courante | Bloqués. Changer la taille, retirer le logo ou appliquer Classic |
| Vérification indisponible | Erreur d’image, de Canvas ou de worker, dont délai du worker supérieur à 15 s | Bloqués. Réessayer |

Le choix de résolution agit sur le contrôle commun aux trois sorties. Un refus est possible même si un autre lecteur aurait réussi. Le PDF utilise les mêmes couches mais son fichier final est relu uniquement dans la campagne automatisée.

## Après compilation

Exécuter depuis la racine avec les navigateurs décrits dans le [README](../README.md).

```sh
npm run typecheck
npm test
npm run build
npm run test:browser
npm run test:experience -- chrome firefox webkit
npm run test:creative
```

Sous Windows, si les binaires Playwright sont dans le dépôt, définir `$env:PLAYWRIGHT_BROWSERS_PATH=(Resolve-Path .test-output/browsers).Path` dans PowerShell. Le canal chrome utilise le navigateur installé.

- browser.mjs vérifie hors ligne dix contenus synthétiques des sept catégories. Le fichier SVG doit reproduire la source de l’aperçu. Chaque PNG est relu à sa résolution native.
- experience.mjs contrôle les routes, les présélections, le clavier et la démo de l’accueil.
- creative.mjs déconnecte la page du build. Chrome parcourt les six modèles en L et Q sur du texte court, en H et M sur du texte long multilingue. Les résolutions tournent entre 512, 1 024 et 2 048. Firefox et WebKit vérifient les six modèles en H avec les contrôles du Studio et téléchargent les trois formats pour Electric. Chaque moteur teste les imports JPEG, WebP et PNG, puis les trois fichiers avec le logo PNG aux tailles Petit et Moyen sur Midnight H.
- Le test de fichiers compare le texte attendu à trois décodages jsQR séparés. Le SVG téléchargé est rastérisé dans le navigateur à huit pixels par module. Le PNG est lu directement. PDF.js ouvre la première page et le test en extrait la composition sans la marge de page. Les centres des modules sont comparés en RVB après retrait du surplus du PNG. Seuil de régression de la moyenne absolue par canal inférieur à 3 sur 255. Le centre rouge du logo doit apparaître dans les trois fichiers. Cette mesure ne compare pas chaque pixel des courbes.
- Les tests couvrent les images invalides et trop lourdes, l’indisponibilité du worker et les changements de panneau entre 320 et 1 440 px.

## Cas négatifs constatés

Avec le texte `https://example.org/studio`, H, 1 024 px, Dots, repères Rounded et palette noire sur blanc, les centres gris #787878 ont conduit à un échec sous Chrome. En exploration, #888888 et #B07800 sur les centres échouaient également. Les centres #FF0000 donnent un risque après lecture réussie dans les trois moteurs. Des modules blancs sur blanc bloquent les exports. Ces résultats dépendent du lecteur et du contenu. Ils ne constituent pas une liste universelle de couleurs interdites.

## Essai à effectuer avant diffusion

Imprimer à la taille prévue. Scanner la version imprimée et le fichier à l’écran avec plusieurs téléphones, à différentes distances, inclinaisons et conditions de lumière. Vérifier la destination ou le texte intégral, y compris les caractères internationaux. Consigner appareil, lecteur, support, taille, éclairage, modèle, correction, logo et résultat. Aucun essai physique n’est inclus dans les résultats automatisés.
