# QUBI — Rapport de phase 01

20 décembre 2026 · [README](../README.md) · [Architecture](../docs/ARCHITECTURE.md) · [Feuille de route](../docs/ROADMAP.md)

## 1. Résumé exécutif

La première application QUBI permet de composer, vérifier, générer et télécharger un QR code statique sans compte. Les sept catégories sont disponibles. La génération est locale et l’adresse d’une page est inscrite dans le code sans intermédiaire. Les fichiers restent indépendants de QUBI. La disponibilité d’une destination web ne peut pas être garantie.

La livraison est limitée au dossier QUBI. Le laboratoire QUBI_identite a été consulté en lecture seule. La mise en ligne du service n’appartient pas à cette phase.

## 2. Architecture

React 19.3.1, TypeScript 7.1.2 en mode strict et Vite 8.4.4. L’application tient sur une vue, sans routeur ni serveur applicatif. La saisie et la matrice courante restent dans la mémoire de l’onglet. Une révision identifie la demande active et empêche un calcul en attente de remplacer une saisie plus récente.

Le modèle, la validation, la sérialisation des données, la création de matrice, le rendu et les exports ont des modules séparés. Les services de rendu utilisent des coordonnées de modules. Seuls le rendu PNG et le téléchargement requièrent le DOM. Les responsabilités et points d’extension sont détaillés dans [ARCHITECTURE.md](../docs/ARCHITECTURE.md).

## 3. Fonctionnalités

| Catégorie | État vérifié | Comportement |
| --- | --- | --- |
| URL | Opérationnel | HTTP ou HTTPS direct. Aucun suivi ajouté |
| Texte | Opérationnel | UTF-8, accents, retours à la ligne, symboles et emoji |
| E-mail | Opérationnel | Adresse, objet et corps facultatifs avec encodage URI |
| Téléphone | Opérationnel | Numéro et indicatif conservés après retrait des séparateurs |
| SMS | Opérationnel | Destinataire et message facultatif |
| Wi-Fi | Opérationnel | WPA/WPA2 personnel, WEP, ouvert et indicateur de réseau masqué |
| Contact | Opérationnel | vCard 4.0, nom, prénom, entreprise, poste, téléphone, e-mail et site |
| Téléchargements | Opérationnels | SVG et PNG de 512, 1 024 ou 2 048 px de côté |

Le passage à une autre catégorie efface la saisie précédente. Le passage à un réseau ouvert supprime le mot de passe du formulaire. Une modification de contenu ou de correction retire le résultat et interdit son export jusqu’à la génération suivante.

## 4. Moteur QR

Le paquet qrcode 1.5.4 sous MIT reçoit un segment d’octets UTF-8 après validation. Il choisit la version et construit une matrice standard avec correction L, M, Q ou H. La correction M est proposée par défaut. Les limites en version 40 sont respectivement de 2 953, 2 331, 1 663 et 1 273 octets. La capacité est mesurée après sérialisation et revue au changement de niveau.

Le SVG affiché et le SVG téléchargé utilisent exactement la même source. Le PNG reprend les mêmes suites de modules et garantit un nombre entier de pixels par module. Les images incluent une bordure blanche d’au moins quatre modules. Aucune décoration ne pénètre le code. Voir [QR_ENGINE.md](../docs/QR_ENGINE.md) et [ENCODING_FORMATS.md](../docs/ENCODING_FORMATS.md).

## 5. Interface

Une barre supérieure associe le logo, QR Studio et deux panneaux d’information. La première section choisit le type et adapte les champs. La seconde commande le niveau de correction. Les erreurs sont liées aux champs et la première erreur reçoit le focus. Une illustration signale l’attente. Seule une génération réussie affiche un QR et active les téléchargements.

La grille juxtapose éditeur et aperçu sur ordinateur. Sur petit écran, l’aperçu suit la saisie et reçoit le focus après génération. La résolution PNG est indépendante du niveau de correction. Les noms de fichiers indiquent le type, le niveau et la résolution lorsque pertinente.

## 6. Identité graphique

La variante officielle est QUBI BOLD V2. Les fichiers horizontal.svg et favicon.svg ont été copiés depuis public/logos/bold du laboratoire. Leurs empreintes locales concordent avec les originaux. Les polices Space Grotesk, Inter et IBM Plex Mono sont servies localement avec leurs licences OFL 1.1.

L’application reprend la palette BOLD, les bordures, les ombres et le mouvement d’appui. Le personnage carré de l’état vide est une illustration originale distincte du logo. Les transitions respectent la préférence de mouvement réduit. Le [relevé d’intégration](../docs/DESIGN_INTEGRATION.md) décrit les sources et les adaptations.

## 7. Tests

Environnement utilisé sous Windows avec Node.js 26.13.0, npm 11.20.0 et Chrome 159.0.8154.59.

| Commande ou vérification | Résultat |
| --- | --- |
| npm install | Installation terminée avec fichier de verrouillage |
| npm run typecheck | TypeScript strict réussi |
| npm test | 54 tests Vitest réussis dans deux fichiers |
| npm run build | Build réussi, JS gzip 88,16 kB et CSS gzip 3,83 kB hors polices et ressources publiques |
| npm run test:browser | 10 scénarios de décodage, 30 lectures exactes avec jsQR, 49 contrôles de largeur et aucun incident console ou réseau observé lors du passage final |
| npm run format | Prettier appliqué aux sources. Aucun linter séparé configuré |
| npm audit | Aucune vulnérabilité signalée par le registre lors du contrôle |
| Revue manuelle | Ouverture locale, inspection de captures ordinateur et téléphone émulé, états vide et généré, contrôle des deux SVG BOLD |
| Feuille de route | Ordre P1 à P6 vérifié, sans dépendance cyclique. Les estimations de charge sont volontairement absentes |

Les tests unitaires couvrent la validation, les formats, le repliement vCard, la capacité limite de chaque niveau et la géométrie des images. Ils décodent aussi les quatre niveaux indépendamment. Les tests navigateur servent le build puis coupent le réseau de la page pour générer et exporter les dix cas. Chaque chaîne attendue est comparée à l’aperçu à sa résolution intrinsèque, au SVG téléchargé et au PNG téléchargé. Les fichiers SVG sont aussi comparés à la source de l’aperçu.

Les cas comprennent deux URL dont une longue, deux textes multilingues, un e-mail, un numéro, un SMS, deux réseaux dont un masqué avec caractères spéciaux et une fiche de contact. Les largeurs contrôlées sont 320, 390, 768, 920, 1 024, 1 366 et 1 440 px pour chaque catégorie.

## 8. Sécurité

Pas de backend, de compte, de redirection, de télémétrie ou de ressource tierce chargée dans l’application. Les dépendances npm sont récupérées à l’installation. Le chargement initial demande les fichiers au serveur local, puis le moteur et les exports fonctionnent en mémoire. La page de test n’a laissé aucune entrée localStorage, sessionStorage ou cookie. Les données utilisateur ne figurent ni dans les noms de fichier ni comme balisage dans le SVG.

Le QR lui-même expose son contenu à toute personne pouvant le lire. La notice Wi-Fi et le panneau de confidentialité l’indiquent. Les gestionnaires de mots de passe, les copies téléchargées et les actions du lecteur restent hors du contrôle de QUBI. Aucune garantie de suppression sécurisée de la mémoire n’est donnée.

Le contrôle de publication n’a détecté aucun secret bloquant. Les deux chaînes ressemblant à des mots de passe sont des exemples synthétiques dans les tests Wi-Fi. QUBI_BROWSER est un sélecteur de navigateur facultatif documenté pour les tests. Aucune configuration secrète n’est requise. Les mentions des logiciels embarqués sont conservées. Aucune licence générale de redistribution du projet ou de la marque n’a été attribuée sans décision du propriétaire.

## 9. Fichiers créés et modifiés

Le dépôt distant ne contenait aucun commit lors du clonage. Les fichiers livrés sont nouveaux.

- Racine — manifeste et verrou npm, Vite, TypeScript, page HTML, règles Git et README.
- src/app, src/components et src/main.tsx — état, formulaire, aide et aperçu.
- src/features/qr-generator — modèle, validateurs, encodeurs, services, exports et tests Vitest.
- src/styles, src/assets et public — palette, styles, illustrations, signatures, fontes et notices de tiers.
- tests/browser.mjs — vérification fonctionnelle sous Chrome avec décodage des téléchargements.
- docs — architecture, moteur, formats, intégration graphique et feuille de route.
- reports — présent compte rendu.

Les dépendances installées, compilations, captures de contrôle et journaux locaux sont ignorés par Git.

## 10. Problèmes rencontrés

- La résolution PNG revenait au défaut quand l’aperçu changeait. Elle est maintenant conservée dans l’état parent. Les contrôles vérifient les trois dimensions obtenues.
- La première version du test de géométrie déduisait un type numérique trop étroit. Le compteur a été explicitement typé et la vérification stricte relancée.
- Le premier test déconnecté décodait correctement les codes mais le retour à l’état vide demandait encore une illustration au serveur local. Cette illustration est maintenant incluse dans le bundle.
- Un segment octet privilégie la prévisibilité au prix d’une densité supérieure pour certains jeux de données. Le décodage exact avec jsQR ne garantit pas la prise en charge universelle de l’UTF-8, de l’import vCard, des actions SMS ou du Wi-Fi.
- Les essais utilisent Chrome sur ordinateur avec tailles d’écran émulées. Aucune campagne sur appareils physiques, impression réelle, Safari ou Firefox n’a été réalisée.

## 11. Git et GitHub

Dépôt [Dakarioo/QUBI](https://github.com/Dakarioo/QUBI). Remote origin en lecture et en écriture `https://github.com/Dakarioo/QUBI.git`. Branche main fournie par le clone vide. Aucun autre projet ni historique à fusionner. L’identité Git locale était absente. Les commits utilisent ponctuellement le compte GitHub connecté Dakarioo et son adresse noreply, sans modifier la configuration globale.

Le commit applicatif [89503ec1fa1d85dd3b85d3fb8399574928dd6b64](https://github.com/Dakarioo/QUBI/commit/89503ec1fa1d85dd3b85d3fb8399574928dd6b64) porte le message `feat: initialize QUBI static QR generator`. Le push vers origin/main a réussi. Le contrôle par `git ls-remote origin refs/heads/main` a confirmé cette empreinte immédiatement après publication. Un second commit exclusivement documentaire consigne ce résultat et le verdict dans le rapport. Aucun push forcé ni aucune réécriture d’historique.

## 12. Préparation de la phase 2

Reprendre les composants validés et conserver les frontières du moteur. La page marketing, le studio BOLD complet et l’affinage responsive relèvent de la phase 2. Tester alors les parcours sur appareils physiques et lecteurs de codes ciblés. La personnalisation avancée, la bibliothèque, le déploiement et les services dynamiques restent des jalons ultérieurs.

## 13. Verdict final

**VALIDÉE** — les sept formats, les quatre niveaux de correction et les deux exports sont opérationnels. Les vérifications de types, les tests, le build et les décodages ont réussi. Le code est publié sur le dépôt officiel et le laboratoire a été préservé. Les limites de compatibilité décrites en section 10 demeurent. La phase 2 n’a pas été engagée.
