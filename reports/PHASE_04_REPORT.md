# QUBI — Phase 04 · Library & Batch Studio

21 décembre 2026 · [Dépôt officiel](https://github.com/Dakarioo/QUBI) · [Bibliothèque](../docs/LIBRARY.md) · [Traitement des lots](../docs/BATCH_PIPELINE.md)

## 1. Résumé exécutif

Deux routes complètent l’application statique QUBI BOLD V2. La bibliothèque conserve les créations choisies dans le navigateur. Le Batch Studio prépare des archives de QR statiques à partir d’un CSV. Les six pages fonctionnent sans compte ni serveur applicatif. Le moteur QR de la phase 03 reste inchangé. Aucun site n’a été mis en ligne.

## 2. État initial et baseline de tests

Dossier QUBI, main propre au commit `85f089d11b4ca3da10e6689dc13546ac9105c70f`, identique à la référence GitHub. Vérification du remote, des fichiers suivis, des trois rapports, du README et des documents d’architecture, design, formats, rendu, sécurité des logos, exports, lecture et feuille de route. Les ressources déjà intégrées ont été utilisées. Le laboratoire voisin n’a pas été modifié.

Avant édition, sous Windows avec Node 26.13.0 et npm 11.20.0, les types, les 73 tests et le build ont réussi. Vite a transformé 2 289 modules en 417 ms. Chrome a validé 30 décodages hors ligne et 56 contrôles de largeur. La suite experience a réussi sur les trois moteurs avec 28 contrôles de largeur et 8 lectures de la démo par moteur. La suite creative a relu 32 séries PNG, SVG et PDF, soit 96 fichiers.

## 3. Architecture

React et TypeScript restent dans l’application d’origine. Les imports par route isolent les pages. Le script de postbuild produit les index de l’accueil, du Studio, de la bibliothèque, du Batch Studio, de la FAQ et de la confidentialité. Les services library et batch séparent les règles de stockage, de validation et de production des composants. Voir [Architecture](../docs/ARCHITECTURE.md).

## 4. Stockage local

IndexedDB via idb 8.0.4. Base qubi-library, schéma 2, magasins items, groups et media. Fiches versionnées avec UUID, dates, brouillon, style, correction, résolution, collection et référence facultative au logo. Les PNG normalisés identiques partagent un enregistrement. La dernière suppression libère le média. Les transactions contrôlent les révisions. Une erreur de quota, un blocage de migration ou une structure invalide sont signalés. Aucun effacement automatique de récupération. [Détails du schéma](../docs/LOCAL_STORAGE.md).

## 5. Confidentialité

L’enregistrement exige une action et une confirmation du risque. Aucun historique automatique. La clé Wi-Fi dédiée est systématiquement retirée de la fiche et de la sauvegarde. Un Wi-Fi protégé demande sa ressaisie. Les autres contenus, noms et logos peuvent être sensibles. La base et le JSON ne sont pas chiffrés par QUBI. L’utilisateur peut supprimer une fiche ou vider la bibliothèque, sans promesse d’effacement physique. Le stockage dépend du profil, de l’origine et des réglages du navigateur.

## 6. Bibliothèque

La page /library présente le nombre de créations, des collections, un espace de sauvegarde et des cartes paginées par huit. La recherche combine nom, type et nom de collection. Aucun balayage des contenus ou mots de passe. Filtres de type et de collection, tri par date ou nom. États distincts pour une première visite, une collection vide, un filtre sans résultat et une erreur de stockage. Les aperçus sont reconstruits à partir des paramètres conservés. Une carte Wi-Fi sans clé affiche un rappel.

## 7. Collections

Noms uniques après normalisation, description facultative et classement sans hiérarchie. Les fiches restent liées par identifiant lors d’un renommage. La suppression conserve par défaut les créations sans collection. Supprimer également les membres nécessite un choix explicite et une confirmation supplémentaire. Les membres sont revérifiés dans la transaction. [Guide des collections](../docs/COLLECTIONS.md).

## 8. Édition et duplication

Le lien Ouvrir et exporter transmet un identifiant local dans le fragment. Le Studio restaure la fiche et relance génération et contrôle si les informations sont complètes. Les trois exports individuels restent disponibles après vérification. La mise à jour et la création d’une copie sont distinctes. La bibliothèque permet aussi la duplication, le renommage, le déplacement et la suppression.

## 9. Sauvegardes et restauration

L’export JSON version 1 exige confirmation. L’import contrôle le poids, les types, le schéma, les données, les relations et les images avant fusion. Les créations locales de même identifiant sont conservées. Les collections sont rapprochées par identifiant puis par nom normalisé. Les compteurs précèdent la confirmation. Le navigateur n’assure aucune synchronisation. Une sauvegarde antérieure est nécessaire pour récupérer une base effacée. [Confidentialité et sauvegarde](../docs/PRIVACY_AND_BACKUP.md).

## 10. Import CSV

Papa Parse 5.7.2 traite les virgules, points-virgules, guillemets, délimiteurs cités, retours à la ligne et lignes vides. TextDecoder refuse un UTF-8 invalide. BOM accepté. Limites de 1 Mio, 250 enregistrements et 3 à 32 colonnes avec en-têtes distincts. Un exemple à sept lignes est téléchargeable. [Convention CSV](../docs/CSV_IMPORT.md).

## 11. Mapping et validation

Association des colonnes de nom, type et contenu, complétée par onze champs structurés. Les sept types passent par prepare. Les erreurs sont affichées par numéro logique. Le crayon ouvre une correction en mémoire. Les lignes invalides nécessitent correction ou exclusion explicite. Le résumé distingue les données valides avant production des fichiers réussis après test.

## 12. Personnalisation groupée

Le composant Design réutilise les six modèles, les palettes, les cinq formes de modules et les quatre traitements des repères. Le niveau et la résolution sont communs au lot. L’utilisateur peut afficher le premier QR valide. Les tailles de logo proposées sur cette première matrice sont contrôlées de nouveau pour chaque ligne. Un logo incompatible entraîne une erreur de ligne.

## 13. Pipeline de génération

Une seule ligne active. La boucle réutilise generate, svgSource, check et exportFile. Le worker jsQR du Studio compare les octets du SVG rastérisé et du PNG au contenu attendu. Les alertes de risque restent visibles. Les échecs et indisponibilités ne produisent aucun fichier de substitution. La progression suit les lignes réellement classées. L’annulation arrête la planification, abandonne les fichiers et conserve le bilan des lignes traitées. Un encodage Canvas déjà lancé peut finir. L’assemblage final est synchrone.

## 14. Export ZIP

fflate 0.8.4 écrit les SVG ou PNG (512 ou 1 024 px) sous qr-codes, un manifeste limité aux numéros et noms et un rapport errors.csv sans champs bruts. Noms nettoyés, suffixes uniques et valeur de remplacement numérotée. Pas de ZIP sans succès. Le rapport est aussi accessible séparément. Le lot ne crée aucune fiche. Le PDF et le PNG 2 048 px restent individuels. [Structure et vérifications](../docs/ZIP_EXPORT.md).

## 15. Performance et mémoire

Limites applicatives de 500 créations, 60 collections, 16 Mio de JSON compact dans la bibliothèque et 32 Mio cumulés de fichiers QR par lot. La bibliothèque lit un instantané borné. Les coûts de sérialisation et les copies mémoire ne sont pas inclus dans ces plafonds.

Sur le build final, `npm run test:volume` sous Chrome a produit 250 SVG QUBI BOLD de liens courts, niveau M et contrôle à 512 px. Le ZIP de 4 304 235 octets est devenu disponible en 11,54 s. Deux passages précédents du scénario ont pris 8,96 et 9,48 s. Sur le dernier passage, 77 relevés du tas JavaScript de la page ont donné 6 742 162 octets au départ et un maximum observé de 16 093 507 octets. L’échantillonnage à 150 ms peut manquer des pics. Il ne couvre pas toute la mémoire du navigateur, les workers ou le GPU.

L’ajout de 499 fiches de texte synthétiques sans logo à une fiche existante a pris 53 ms du clic de confirmation au message de fusion, fichier déjà analysé. Après rechargement, la première miniature était visible en 870 ms. Huit cartes affichées, puis une seule après recherche ciblée. Ces mesures locales ponctuelles ne prédisent pas le comportement de 500 codes denses avec logos.

Build Vite 8.4.4 en 433 ms hors typage et postbuild, 2 302 modules. Estimations gzip du socle JS de 72,84 kB contre 72,48 initialement, des fichiers JS Library de 3,30 kB et Batch de 18,43 kB. Ces deux derniers chiffres excluent les dépendances partagées, dont exporters (15,00 kB), Forms (6,61 kB) et creative (51,90 kB). Le découpage a changé. Comparer uniquement le fichier Studio avec celui de phase 03 serait trompeur.

## 16. Responsive et accessibilité

Contrôles des deux nouvelles pages remplies à 320, 375, 390, 768, 1 024, 1 366 et 1 440 px sous trois moteurs, soit 42 contrôles de largeur sans débordement constaté. Sélection compacte des collections et liste de lignes CSV sur mobile. Les dialogues natifs, libellés, messages et indicateurs textuels complètent le focus et la barre de progression. Navigation au clavier vérifiée notamment avec Entrée et Échap. Les règles de réduction de mouvement sont conservées.

Inspection de captures bureau et mobile. Test tactile émulé sous Chrome à 375 × 844 avec création d’une collection, menu, import, choix Midnight et ZIP. axe-core 4.14.1 n’a signalé aucune violation sur les quatre vues testées sous Chrome, bibliothèque et lot à 390 et 1 440 px. Aucune certification WCAG, aucun téléphone physique, lecteur d’écran, Safari natif ou test papier.

## 17. Tests et non-régression

| Contrôle | Résultat final |
| --- | --- |
| npm run typecheck | Réussi |
| npm test | 93 tests réussis, dont 73 historiques, 11 Library et 9 Batch |
| npm run build | Réussi, six index HTML |
| npm run test:browser | 30 décodages hors ligne et 56 contrôles de largeur, aucun incident console ou réseau observé |
| npm run test:experience -- chrome firefox webkit | Trois parcours, 84 contrôles de largeur et 24 décodages de la démo |
| npm run test:creative -- webkit firefox chrome | 32 séries, 96 fichiers relus, écart RVB moyen maximal de 0,9834 sur 255 aux centres échantillonnés |
| npm run test:creative -- webkit | Second passage ciblé réussi après correction |
| npm run test:production | Bibliothèque, JSON, CSV, ZIP, annulation et vérifications sur les trois moteurs réussis |
| npm run test:volume | ZIP de 250 succès et recherche sur 500 créations réussis |
| Prettier, git diff --cached --check et npm audit | Format conforme, aucun défaut d’espacement, aucune vulnérabilité signalée au contrôle |

Chrome 159.0.8154.59, Firefox 162.0.1 et WebKit 27.2 sous Windows. Les binaires Firefox et WebKit sont chargés via PLAYWRIGHT_BROWSERS_PATH depuis .test-output/browsers. Le profil de test Chrome a été fermé puis rouvert avec sa création et son logo. Rechargement, modification, duplication, collections, effacement, restauration et conflits testés sur les trois moteurs. Le quota dépassé et la migration d’une base de première version sont simulés avec fake-indexeddb. La saturation réelle du disque, la purge par le navigateur et les politiques de tous les modes privés n’ont pas été provoquées.

Les tests de lots ont vérifié hors ligne les CRC32 et les manifestes, puis relu trois QR SVG et trois PNG par navigateur. Un SVG avec logo a également été relu sous Chrome, soit 19 QR extraits des ZIP. Le scénario de logo incompatible vérifie l’exclusion de la seconde ligne. Le blanc sur blanc produit deux échecs, un rapport et aucun ZIP. Le test de volume vérifie le nombre de succès du manifeste, sans nouvelle relecture externe des 250 fichiers.

## 18. Difficultés rencontrées

Une comparaison de sauvegardes dépendait de l’ordre des fiches retournées par IndexedDB. La vérification compare désormais les identifiants et dates triés. Un deuxième import identique conserve le nombre de fiches. WebKit a aussi révélé une course entre la remise à zéro de la palette et la saisie HEX suivante. Le champ se synchronise maintenant avant affichage. Un contrôle supplémentaire vérifie la couleur réinitialisée, sans retirer les assertions de phase 03.

Les premiers profils Chrome synthétiques de mise au point sont restés dans le dossier ignoré .test-output/phase4 après un refus de nettoyage récursif par l’environnement. Ils ne font pas partie du dépôt. Le scénario final isole et nettoie son propre profil temporaire.

## 19. Fichiers créés et modifiés

- Nouveaux modules dans src/features/library et src/features/batch, avec tests unitaires. Nouvelles pages Library.tsx et Batch.tsx, TaskDialog.tsx et workspace.css.
- Modifications de l’application, de la navigation, de Site, Studio, Preview, Design, Questions, Info, app.css et du postbuild statique. Aucun changement dans src/features/qr-generator.
- Manifeste, verrou npm et notices des bibliothèques. Nouveaux tests production.mjs et volume.mjs, assertion supplémentaire dans creative.mjs.
- README, architecture, système de design, Creative Studio, sécurité des logos et feuille de route actualisés. Sept guides créés dans docs et présent rapport dans reports. Rapports précédents préservés.

## 20. Git et GitHub

Branche main, origin en lecture et écriture sur `https://github.com/Dakarioo/QUBI.git`. Identité ponctuelle Dakarioo et adresse noreply des commits précédents. Le contrôle par motifs des ajouts relève deux chaînes de tests Wi-Fi synthétiques. Aucun secret réel ni fichier de profil détecté dans les ajouts. Le commit [83f9bdc](https://github.com/Dakarioo/QUBI/commit/83f9bdc11382956dd24dfea6fd086922f00ed5d5) porte le message `feat: add QUBI library and batch studio`. Le push de 85f089d à 83f9bdc a réussi sans forçage. La commande `git ls-remote origin refs/heads/main` a confirmé l’identifiant complet de HEAD et l’arbre de travail était propre. Le [suivi documentaire](https://github.com/Dakarioo/QUBI/commits/main/reports/PHASE_04_REPORT.md) consigne ce résultat.

## 21. Préparation de la phase 5

Avant un futur changement d’origine, expliquer le transfert par JSON et les effets d’un changement d’adresse. Prévoir des essais sur appareils physiques et une revue d’accessibilité en conditions réelles. Aucun hébergement, compte, backend, service dynamique, suivi ou paiement engagé.

## 22. Verdict final

Code publié sur GitHub et périmètre logiciel validé dans les conditions automatisées documentées. Les utilisateurs doivent préserver leurs sauvegardes et tester les QR sur leurs supports réels. La publication du site reste hors périmètre.
