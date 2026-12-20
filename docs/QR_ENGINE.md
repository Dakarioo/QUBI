# Moteur de QR codes statiques

## Construction

Le paquet [qrcode 1.5.4](https://github.com/soldair/node-qrcode) sous MIT réalise le choix de version, la correction, le masquage et la disposition des modules. QUBI fournit à create un segment unique en mode byte contenant un Uint8Array issu de TextEncoder. La représentation ne change pas selon le format de sortie.

Ce choix donne un contrôle exact de la capacité en octets, au prix d’une densité parfois supérieure à celle de la segmentation numérique ou alphanumérique. La bibliothèque ne déclare pas de segment ECI pour cet usage. Les lecteurs qui interprètent mal UTF-8 peuvent altérer certains caractères. L’essai jsQR couvre accents, idéogrammes et emoji.

## Budget et correction

Les limites suivantes s’appliquent à un segment octet en version 40. Les tests génèrent exactement la limite et refusent l’octet supplémentaire. M est proposé par défaut, pour garder un compromis entre résistance et densité.

| Niveau | Taux indicatif | Octets maximum |
| --- | --- | --- |
| L | 7 % | 2 953 |
| M | 15 % | 2 331 |
| Q | 25 % | 1 663 |
| H | 30 % | 1 273 |

Les [taux de correction décrits par DENSO WAVE](https://www.qrcode.com/en/about/error_correction.html) concernent les mots de code. Ils ne donnent aucune garantie sur une surface occultée. Un repère de position abîmé peut empêcher la lecture.

La validation refuse une entrée individuelle dépassant 2 953 unités UTF-16 avant tout traitement coûteux. Le calcul déterminant mesure le contenu final, y compris préfixes, caractères échappés, repliement vCard et paramètres percent-encodés. Les erreurs de bibliothèque produisent un message générique sans journaliser le contenu.

## Images

La [zone de silence](https://www.qrcode.com/en/howto/code.html) est blanche sur les quatre côtés et mesure au minimum quatre modules. Pour une matrice de côté N, le côté logique avec marge vaut N + 8. Le décor de l’interface reste extérieur à cette zone.

- SVG — fond blanc opaque, un chemin noir constitué de suites horizontales de modules, coordonnées entières et rendu crispEdges. Le viewBox inclut la marge. Le côté intrinsèque est de 16 pixels par module. Aucun texte utilisateur, script, police ou ressource externe dans l’image.
- PNG — fond blanc et modules noirs entiers sur Canvas. Pour un côté P, le module occupe la partie entière de P / (N + 8) pixels. Le reliquat blanc est partagé entre les deux côtés avec au plus un pixel d’écart. La sortie PNG fait exactement 512, 1 024 ou 2 048 pixels de côté.
- Téléchargement — le nom encode le type et le niveau, puis la résolution pour le PNG. Exemple : `qubi-url-m-1024px.png`. Aucune donnée saisie dans le nom.

Aux densités élevées, privilégier le SVG ou le grand PNG. La zone blanche doit être conservée dans la mise en page finale. Vérifier le fichier sur les lecteurs visés et tester une impression réelle. Le moteur n’évalue ni la qualité du papier, ni la lisibilité à une distance donnée, ni la disponibilité d’un lien.
