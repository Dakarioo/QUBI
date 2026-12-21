# QUBI — Phase 03 · Creative Studio

21 décembre 2026 · [Dépôt officiel](https://github.com/Dakarioo/QUBI) · [Guide du Studio](../docs/CREATIVE_STUDIO.md)

## 1. Résumé exécutif

Le Studio existant permet de personnaliser un QR statique, de le relire localement et de télécharger un PNG, un SVG ou un PDF vectoriel avec logo facultatif. Les quatre pages, sept catégories et quatre niveaux de correction restent disponibles. La nouvelle campagne a relu 96 fichiers personnalisés dans les conditions précisées ci-dessous. Le laboratoire d’identité voisin est resté hors du périmètre d’écriture. Aucun hébergement ni service distant ajouté.

## 2. État initial et baseline de tests

Dossier QUBI, branche main propre, HEAD et origin/main sur `5c46ca6aab2a6af9b334874fa7362a9af5b790fd`. Remote HTTPS officiel vérifié par git ls-remote. Lecture du README, des deux rapports et des six documents existants avant édition. Ressources BOLD déjà intégrées, aucun fichier local en attente à reprendre.

Sous Windows avec Node 26.13.0 et npm 11.20.0, TypeScript, les 54 tests unitaires et le build initial ont réussi. Chrome a validé 30 décodages hors ligne et 56 contrôles de largeur. La suite experience a réussi sur Chrome, puis Firefox et WebKit après indication du répertoire local des navigateurs. Chaque moteur a effectué 28 contrôles de largeur et 8 lectures de la démo.

## 3. Architecture du Creative Studio

La validation, les encodeurs et le choix de version par qrcode 1.5.4 sont conservés. Le résultat expose également les octets du segment et le masque des réservations du générateur. Le style sérialisable est indépendant du formulaire. Le rendu crée des couches géométriques déterministes. Chaque nouvelle demande invalide le verdict précédent et interrompt le travail devenu inutile. Voir [Architecture](../docs/ARCHITECTURE.md).

## 4. Personnalisation des couleurs

Cinq couleurs opaques réglables par sélecteur ou code HEX, dont le fond de protection en présence d’un logo. Six palettes et retour aux couleurs par défaut. La luminance des données, cadres et centres est comparée à celle du fond. Le seuil indicatif de 4,5 complète la relecture. Transparence du fond et dégradés exclus.

## 5. Styles de modules

Square, Rounded, Dots, Soft Square et Modular. Les cellules techniques hors repères restent carrées. La marge fixe de quatre modules reste vierge. Les tests comparent les cellules couvertes hors repères à la matrice, y compris en version 40. [Géométrie](../docs/QR_STYLING.md).

## 6. Styles des repères

Square, Rounded, Circle et Bold Frame restent dans les trois emprises de 7 × 7. Le cadre et le centre ont leurs couleurs propres. Les repères modifiés peuvent gêner un lecteur. Un test local est exigé à chaque changement.

## 7. Gestion des logos

PNG, JPEG et WebP locaux. Contrôle du type et de la signature, maximum de 5 Mo, puis contrôle des dimensions et réencodage PNG sur un carré de 768 px au plus. Aucun SVG importé. Le Studio propose jusqu’à trois tailles selon la matrice et la correction, affiche la surface et compte les modules foncés recouverts. Le niveau L est exclu et une réservation au centre peut empêcher tout ajout, notamment en version 7. Le niveau H est conseillé sans changement automatique. [Limites et protections](../docs/LOGO_SAFETY.md).

## 8. Presets

Classic, QUBI BOLD, Midnight, Electric, Soft Minimal et Coral Punch. Leurs miniatures sont produites avec le même moteur sur une matrice d’exemple. Une modification déclenche le calcul de l’état Personnalisé. La sélection conserve contenu et correction. Réinitialiser revient au noir sur blanc sans logo.

## 9. Export PNG, SVG et PDF

Le SVG autonome correspond au texte de la source d’aperçu. Le PNG réutilise le Canvas testé à 512, 1 024 ou 2 048 px. Le PDF place la composition vectorielle de 101,6 mm au centre d’une page de 127 mm, sans filigrane. Le logo reste matriciel. Pas entier et reliquat de marge en PNG, approximation des arcs et lissage propres au PDF. [Détails techniques](../docs/EXPORT_PIPELINE.md).

## 10. Vérification de lisibilité

jsQR compare les octets attendus aux deux images finales, le SVG rendu à huit pixels par module et le Canvas PNG choisi. Les résultats exacts autorisent le téléchargement, avec avertissement en cas de risque. Vérification en cours, lecteur indisponible, logo incompatible et échec bloquent les trois formats. En cas d’échec personnalisé, l’aperçu passe explicitement à Classic. Il faut confirmer ce style et le retester, ou ajuster le design. Le fichier PDF lui-même est relu en test, hors du parcours interactif.

## 11. Interface et parcours UX

Contenu et Design partagent le même panneau. Après génération, Personnaliser amène aux réglages. Le badge Généré distingue la présence de la matrice du diagnostic de lecture. Les exports restent sous l’aperçu. Une modification du contenu ou du niveau retire immédiatement le QR et désactive les exports. Les modifications graphiques conservent la matrice.

## 12. Responsive et accessibilité

Les contrôles natifs, régions de statut, indications textuelles et coches complètent les couleurs. L’entrée courte et les transitions respectent la réduction des mouvements. À 900 px et moins, une miniature en mode Design mène au résultat. Les panneaux repliables permettent d’atteindre les réglages au clavier.

La suite créative contrôle trois panneaux à sept largeurs de 320 à 1 440 px sur chacun des trois moteurs. Aucun débordement horizontal constaté sur cette grille. Test tactile émulé à 390 × 844 sous Chrome avec génération URL, modèle Electric, modules Soft Square, téléchargement de qubi-url-m.pdf et retour du focus au champ URL. Inspection de captures à 1 366 et 390 px. Contrôle complémentaire local axe-core sur la galerie et le panneau de couleurs mobile, aucune violation remontée sur ces deux vues après correction. Cette revue ne constitue pas une certification.

## 13. Performance

Estimations gzip du build Vite 8.4.4, hors polices et images publiques.

| Ressource | Avant | Après |
| --- | ---: | ---: |
| JS Studio | 16,66 kB | 71,94 kB |
| CSS Studio | 3,23 kB | 4,53 kB |
| JS partagé | 72,48 kB | 72,48 kB |
| CSS partagé | 2,99 kB | 3,00 kB |

Le JS du Studio augmente de 55,28 kB gzip avec le lecteur embarqué et les nouveaux outils. Le chargement différé par page préserve l’accueil. Le délai de 150 ms regroupe les changements rapides, le worker décode hors du fil principal et le Canvas testé sert à l’export. La rastérisation reste sur le fil principal. Un seul tampon RGBA de 2 048² pixels occupe 16 Mio, hors copies et calculs. Le dernier build Vite a pris 424 ms pour 2 289 modules, hors typage et postbuild. Aucune mesure sur téléphone physique.

## 14. Confidentialité et sécurité

Aucun backend, stockage automatique, compte, suivi ou envoi de logo ajouté. Les données restent dans l’onglet et les fichiers choisis. Le fichier contient les informations scannables et le logo peut en être extrait. Les tests hors ligne vérifient l’absence de dépendance à un service distant. Les URL de téléchargement sont révoquées. La licence Apache 2.0 de jsQR accompagne le build. Le contrôle par motifs des ajouts Git et des noms de fichiers n’a signalé aucune clé ou secret. npm audit n’a remonté aucune vulnérabilité lors du passage.

## 15. Tests et non-régression

| Contrôle final | Résultat |
| --- | --- |
| npm run typecheck | Réussi |
| npm test | 73 succès dans 3 fichiers, dont 54 historiques |
| npm run build | Réussi, quatre index statiques |
| npm run test:browser | 30 décodages exacts hors ligne, 56 contrôles de largeur, aucun incident console ou réseau observé |
| npm run test:experience -- chrome firefox webkit | 3 parcours réussis, 84 contrôles de largeur et 24 décodages de la démo |
| npm run test:creative -- firefox webkit chrome | 32 séries de 3 fichiers relus, 96 décodages exacts et contrôles négatifs réussis |
| Prettier et git diff --cached --check | Conformes |

Chrome 159.0.8154.59, Firefox 162.0.1 et WebKit 27.2. Les assertions historiques de désactivation portent désormais sur trois boutons au lieu de deux. Les 24 séries de modèles sous Chrome couvrent les six modèles, les quatre corrections, les trois résolutions en rotation et les matrices de 21, 77 et 97 modules. Firefox et WebKit ajoutent chacun Electric à 25 modules. Les six autres séries portent sur Midnight H à 33 modules avec logo Petit et Moyen dans les trois moteurs. Le test ouvre les PDF avec PDF.js. La plus forte moyenne des écarts absolus RVB au centre des modules vaut 0,984 sur 255 en arrondissant au millième supérieur, pour une limite de test de 3.

Le [protocole](../docs/READABILITY_TESTS.md) décrit les combinaisons et les limites. Aucun test de smartphone physique, Safari natif, lecteur d’écran ou tirage papier. jsQR est indépendant du générateur mais reste le seul décodeur utilisé. La campagne ne couvre pas toutes les combinaisons possibles.

## 16. Problèmes rencontrés

- Les exécutables Playwright étaient installés dans .test-output/browsers. La variable PLAYWRIGHT_BROWSERS_PATH a permis de relancer les deux autres moteurs sans réinstallation.
- Des centres gris #787878 sur fond blanc avec Dots et Rounded ont échoué sous Chrome en H à 1 024 px. Le test vérifie ce blocage et le repli. Les centres #FF0000 donnent un risque après décodage. Le blanc sur blanc échoue sur les trois moteurs.
- La première miniature mobile pouvait recouvrir partiellement les touches lors de l’ouverture des couleurs. La barre occupe désormais la largeur du panneau et le défilement tient compte de sa hauteur. La cible du lien de confidentialité a été agrandie.

## 17. Fichiers créés et modifiés

- Créations dans src — Design.tsx, useReadability.ts, creative.css, style.ts, logo.ts, readability.ts, reader.worker.ts, pdf.ts et style.test.ts.
- Modifications dans src — Studio, Home, Info, Preview, ExportPanel, GeneratorForm, Guide, Questions, Site, styles app et studio, modèle QR, génération, rendu et fabrique d’exports.
- Tests et dépendances — tests/creative.mjs créé, tests/browser.mjs adapté, manifeste, verrou npm et notices mis à jour.
- Documentation — README, architecture, moteur, intégration BOLD, système de design et feuille de route révisés. Création de CREATIVE_STUDIO, QR_STYLING, LOGO_SAFETY, EXPORT_PIPELINE, READABILITY_TESTS et du présent rapport. Les deux rapports historiques sont intacts.

## 18. Git et GitHub

Branche main, origin en lecture et écriture sur `https://github.com/Dakarioo/QUBI.git`. Identité ponctuelle Dakarioo et adresse noreply des commits précédents. Le commit [390bc5a](https://github.com/Dakarioo/QUBI/commit/390bc5a692954e33d6adecf043f72761b44ce2ab) porte le message `feat: add QUBI Creative Studio customization`. Push réussi de 5c46ca6 à 390bc5a sans forçage. La commande `git ls-remote origin refs/heads/main` a confirmé le même identifiant complet que HEAD après publication, avec un arbre local propre. Un [suivi documentaire](https://github.com/Dakarioo/QUBI/commits/main/reports/PHASE_03_REPORT.md) consigne cette vérification.

## 19. Préparation de la phase 4

Le style est sérialisable et la configuration de sortie indépendante. Avant une éventuelle sauvegarde, définir le consentement, les limites de poids, la migration et l’effacement des créations sensibles. Aucune bibliothèque, génération groupée ou persistance engagée.

## 20. Verdict final

Code publié sur GitHub et périmètre logiciel validé dans les conditions automatisées ci-dessus. La lecture sur le support réel reste à vérifier avant diffusion. La publication du site est hors périmètre.
