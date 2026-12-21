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

## Matrice et images

Le résultat conserve les cellules, les octets transmis à create et le tableau reservedBit du générateur. Le moteur de style exploite ce dernier pour protéger les cellules techniques, y compris les informations de version. Les octets servent à vérifier le résultat localement. Un changement de design conserve le niveau, la version, le masque et les données.

La [zone de silence](https://www.qrcode.com/en/howto/code.html) mesure au minimum quatre modules sur chaque côté. Le fond est opaque et uniforme, blanc dans Classic. Pour N modules de côté, la dimension logique est N + 8. Le décor de la page reste extérieur à cette zone.

Le [rendu](QR_STYLING.md) alimente [les trois formats](EXPORT_PIPELINE.md). Le [test local](READABILITY_TESTS.md) compare les octets relus sur les images obtenues. Il faut conserver les marges et tester un tirage réel. La lecture dépend notamment de la taille, du contraste, du papier, de la distance et de l’appareil.
