# QUBI — Phase 02 · BOLD Experience

20 décembre 2026 · [Dépôt officiel](https://github.com/Dakarioo/QUBI) · Branche `main`

## 1. Résumé exécutif

QUBI propose quatre pages en français. Depuis l’accueil, un choix de format ouvre le formulaire correspondant. Le Studio crée un QR statique local, montre son contenu sous forme de matrice et permet de télécharger le PNG ou le SVG. Le moteur, les dépendances et le fichier de verrouillage sont conservés. Le code est prévu pour un site statique à la racine d’un domaine. La mise en ligne du site reste hors périmètre.

## 2. État initial

La branche main était propre, synchronisée avec origin au commit `33d1a76ea80e102a9455947f755a189c47bbd9e7`. L’application présentait directement le générateur. Lecture du [rapport 01](PHASE_01_REPORT.md), du README, des documents d’architecture, moteur, formats, intégration et feuille de route, puis des références BOLD du laboratoire voisin.

Avant modification, TypeScript strict et le build réussissaient. Vitest a rendu 54 succès sur 54. Chrome a décodé 30 résultats hors ligne et validé 49 combinaisons de largeur et de catégorie. Le build initial annonçait 88,16 kB de JavaScript et 3,83 kB de CSS en gzip pour la vue unique.

## 3. Landing page

L’en-tête fixe pendant le défilement donne accès au Studio, à la FAQ et à la section Fonctionnalités. L’accroche « Make it. Scan it. Keep it. » mène à la création ou à la découverte. Elle met en avant la gratuité, l’absence d’inscription et la durée de vie du code. Elle ne promet aucune personnalisation avancée.

Le **QR de démo** et son lien ouvrent exactement `https://github.com/Dakarioo/QUBI`. Sa marge blanche de quatre modules reste libre. Le Studio ne le reprend jamais comme résultat. Le reste de la page expose les avantages, les trois étapes et les sept choix interactifs, puis explique la permanence et la confidentialité. Une URL externe peut cesser de fonctionner. Toute personne qui scanne le code peut lire les données encodées.

Les huit questions sont partagées avec /faq. La page /privacy précise le rôle du navigateur et des sites externes. Le pied de page regroupe la signature, les liens internes et le dépôt.

## 4. QR Studio

Les boutons radio associent un pictogramme, un nom et une coche. Un lien comme `/studio?type=contact` ouvre un brouillon vide. Une catégorie inconnue revient au mode URL. Les champs sont effacés au changement de catégorie. Le passage à une autre sécurité Wi-Fi efface la clé.

L’aperçu indique le format, la correction et, après calcul, les dimensions en modules. Il distingue attente, calcul, erreur, résultat prêt et modification. La modification du contenu ou de la correction désactive les téléchargements et retire la matrice. Une révision obsolète ne peut plus réinstaller l’ancien résultat. Le choix de résolution conserve la matrice. Le retour après export indique que le navigateur a reçu une demande, sans garantir l’enregistrement sur disque.

## 5. Intégration de QUBI BOLD

La référence est exclusivement la variante V2, dans identities/02_bold. Les signatures horizontale et compacte, le favicon et le motif ont été comparés par SHA-256 aux originaux. Les quatre correspondent. Les polices locales et la mascotte de la phase 01 sont conservées. Le billet, la flèche et le sourire accompagnent la composition de l’accueil. Les exports restent indépendants de ces illustrations.

Les 224 fichiers contrôlés de QUBI_identite, hors node_modules et .git, ont la même empreinte agrégée avant et après intervention. Empreinte locale des chemins absolus et de leurs condensats `4D0AB4498A85C60969DCE5A96515E92CFEE2E488EBD1DB47460CE34E06402A96`. Voir [l’inventaire BOLD](../docs/DESIGN_INTEGRATION.md).

## 6. Design system

Les [règles du système](../docs/DESIGN_SYSTEM.md) détaillent la palette, les fontes, les espacements par pas de 8 px, les seuils, les bordures, les ombres et la courbe de mouvement. Les valeurs partagées sont dans tokens.css. Site regroupe les actions et la navigation. Questions gère les accordéons natifs. GeneratorForm et ContentFields organisent la saisie. Guide, Preview et ExportPanel assurent l’aide, les états et les téléchargements. Le navigateur fournit les interactions de base des radios, champs, listes, dialogues et accordéons.

## 7. Animations

L’appui de 3 px dure 130 ms. L’entrée de page et des sections dure 260 ms. Le billet et les illustrations entrent une fois en 480 et 390 ms. Le passage à une nouvelle catégorie anime les champs. Seul l’indicateur de calcul peut tourner en boucle tant que le calcul est en cours. Les contrôles restent disponibles pendant les animations d’entrée.

MotionCraft a analysé le billet et l’éclat à 1 440 × 900 et 390 × 844. Les deux éléments bougent dans le mode normal et restent immobiles avec réduction des mouvements. La dernière itération ne relève aucune anomalie ni régression. Revue visuelle à 50, 275 et 640 ms. Les traces locales restent hors Git dans `.test-output/motion/iter-03/` avec summary.json, hero-1440x900.motion.json et hero-390x844.motion.json.

## 8. Responsive

Les quatre pages ont été vérifiées à 320, 375, 390, 768, 1 024, 1 366 et 1 440 px dans chacun des trois navigateurs. Aucun débordement horizontal constaté sur cette grille. Les sept formulaires ont aussi été testés à 920 px dans Chrome. Des contrôles supplémentaires ont ciblé les seuils intermédiaires.

À 900 px et moins, la génération réussie place le focus sur l’aperçu sous le formulaire. Un bouton ramène au contenu. À 860 px et moins, les liens passent dans un menu modal. Les petites largeurs répartissent les catégories sur deux rangées. Un parcours tactile émulé sous Chrome à 390 px a ouvert le Studio, généré un lien, téléchargé qubi-url-m-1024px.png et rendu le focus au champ URL.

## 9. Accessibilité

Contrôles du lien d’évitement, du focus visible, de la tabulation dans le menu, d’Échap, du retour du focus, des flèches sur les radios, d’Entrée et Espace sur les questions, des erreurs associées et du déplacement vers le résultat. Les alertes et états ont un libellé et des indices visuels autres que la couleur.

Contrôle local complémentaire avec axe-core 4.14.1 sur 27 vues et états dans Chrome à 320 et 1 440 px, règles automatisables WCAG A et AA jusqu’à 2.2. Après correction du nom accessible de la démo, zéro violation détectée. Certaines associations de couleurs sur fonds composés demandent une vérification complémentaire. Le tableau donne les ratios calculés à partir des couleurs CSS et arrondis à deux décimales.

| Paire | Ratio |
| --- | ---: |
| Encre sur fond crème | 16,75 |
| Encre sur lime | 16,01 |
| Encre sur corail | 6,74 |
| Erreur sur blanc | 6,79 |
| Focus sur fond crème | 7,15 |
| Blanc sur bleu, grand titre uniquement | 4,49 |

WebKit sous Windows ignore les liens lors de la tabulation par défaut. Le test donne explicitement le focus au lien d’évitement avant Entrée sur ce moteur. Chrome et Firefox l’atteignent avec Tab. Aucun test sur un smartphone physique, sous Safari natif, avec un lecteur d’écran ou sur papier. Cette revue ne vaut pas certification WCAG.

## 10. Performance

Mesures du build de production Vite 8.4.4. Les valeurs gzip sont les estimations de Vite arrondies par fichier. Les additions ne comprennent ni les images ni les fontes.

| Ressources | JavaScript gzip | CSS gzip |
| --- | ---: | ---: |
| Socle commun | 72,48 kB | 2,99 kB |
| Accueil, questions et illustration en plus du socle | 6,85 kB | 2,93 kB |
| Studio seul, hors socle et illustration partagée | 16,66 kB | 3,23 kB |
| Pages d’information, hors socle et questions | 0,92 kB | — |

L’accueil totalise environ 79,33 kB de JS gzip. Le relevé des requêtes confirme que le fichier Studio n’y est pas chargé. Les trois WOFF2 locaux totalisent 85 560 octets. La démo SVG pèse 1 560 octets. Aucun paquet ajouté au projet. La dernière compilation Vite a pris 418 ms sur cette machine, hors contrôle TypeScript et postbuild. Aucun chiffre de performance réseau publique ou de terrain n’est extrapolé.

## 11. Tests

Windows, Node.js 26.13.0 et npm 11.20.0. Sous PowerShell, les commandes npm ont été lancées avec npm.cmd. Firefox et WebKit sont installés localement sous .test-output/browsers avec PLAYWRIGHT_BROWSERS_PATH.

| Commande ou contrôle | Résultat final |
| --- | --- |
| `npm run typecheck` | Réussi, aucune erreur |
| `npm test` | 2 fichiers, 54 tests réussis, 0 échec |
| `npm run build` | Réussi, 2 281 modules transformés, quatre index HTML après postbuild |
| `npm run test:browser` | Chrome 159.0.8154.59, 30 décodages hors ligne, 56 contrôles de largeur, aucun incident console ou réseau observé |
| `npm run test:experience -- chrome firefox webkit` | Chrome 159.0.8154.59, Firefox 162.0.1 et WebKit 27.2, trois parcours réussis |
| `node node_modules/prettier/bin/prettier.cjs --check src tests scripts vite.config.ts index.html` | Tous les fichiers conformes |
| `npm audit --audit-level=moderate` | 0 vulnérabilité signalée au moment de la vérification |
| `git diff --cached --check` | Aucun défaut d’espacement |

Chaque navigateur a exécuté 28 contrôles de largeur et 8 lectures de la démo, soit 84 contrôles et 24 décodages au total. Ces lectures couvrent le SVG source et sept captures de la carte. La suite teste les sept présélections, les formulaires, la navigation, le menu, la FAQ, la réduction des mouvements, l’erreur, le résultat et l’invalidation. Vérification complémentaire des index explicites de studio, faq et privacy, dont la présélection Wi-Fi.

Le contrôle de publication ne relève aucun blocage. Les deux alertes sur des champs password concernent des données synthétiques de tests. Aucune clé détectée. Le dépôt ne définit pas de licence générale. Les variables de test facultatives sont documentées dans le README. Les six jalons de la feuille de route sont ordonnés sans estimation de charge.

## 12. Non-régression

Aucune différence Git dans `src/features/qr-generator` ni dans package-lock.json par rapport au point de départ. URL, texte, e-mail, téléphone, SMS, Wi-Fi et vCard sont couverts. Les niveaux L, M, Q et H et les limites de capacité restent testés.

Dix exemples de contenus ont donné dix aperçus, dix SVG et dix PNG relus exactement par jsQR après déconnexion. Les cas incluent un lien long, des caractères non latins et les échappements Wi-Fi. Le SVG téléchargé correspond au texte de la source d’aperçu. Les PNG mesurent 512, 1 024 ou 2 048 px de côté selon le choix. Les marges ont été contrôlées. Aucune saisie transmise dans les requêtes observées. Les stockages local et de session ainsi que les cookies étaient vides à la fin du scénario.

## 13. Fichiers créés et modifiés

| Zone | Créations | Modifications |
| --- | --- | --- |
| Entrées et navigation | scripts/static-pages.mjs, src/app/navigation.ts | index.html, package.json, src/app/App.tsx |
| src/pages | Home.tsx, Info.tsx, Studio.tsx | — |
| src/components | Site.tsx, Questions.tsx, ExportPanel.tsx, formats.ts | ContentFields.tsx, GeneratorForm.tsx, Guide.tsx, Preview.tsx |
| src/styles | home.css, studio.css | app.css, tokens.css |
| public | art/bold.svg, art/demo.svg, logos/symbol.svg | — |
| tests | experience.mjs | browser.mjs |
| Documentation | docs/DESIGN_SYSTEM.md, reports/PHASE_02_REPORT.md | README.md, docs/ARCHITECTURE.md, docs/DESIGN_INTEGRATION.md, docs/ROADMAP.md |

## 14. Difficultés

- L’éclat incliné dépassait de 2 px à 375 px. Son emprise et sa position répondent désormais à la largeur disponible. La mascotte et les décorations ont été écartées du billet.
- Le premier relevé MotionCraft signalait un déplacement cumulé de mise en page de 0,282 sur ordinateur pendant le chargement. Le contenu d’attente réserve maintenant la hauteur utile. Les deux contrôles suivants ne signalent plus ce problème.
- Le menu perdait le focus en se fermant. La fermeture native intervient désormais avant démontage. Sur WebKit, la mise au point sur erreur pouvait précéder le rendu du champ invalide. Elle est maintenant synchronisée avec la mise à jour du DOM.
- L’hébergement reste à choisir. Des index de dossiers évitent de dépendre d’une règle de réécriture spécifique au fournisseur.

## 15. GitHub

Dépôt [Dakarioo/QUBI](https://github.com/Dakarioo/QUBI), remote `https://github.com/Dakarioo/QUBI.git`, branche `main`. Identité Git limitée à chaque commit, compte Dakarioo et adresse GitHub noreply. Aucun changement de configuration globale.

- Livraison applicative [`aaf7f614258601000cb90e5200d92b45b2f7487c`](https://github.com/Dakarioo/QUBI/commit/aaf7f614258601000cb90e5200d92b45b2f7487c) — `feat: build QUBI BOLD web experience`.
- Push réussi vers origin/main, de `33d1a76` à `aaf7f61`, sans forçage. La commande `git ls-remote origin refs/heads/main` a confirmé le même identifiant complet que HEAD après publication. Arbre de travail propre.
- Suivi documentaire — `docs: record verified phase 02 delivery on GitHub`. Son identifiant figure dans [l’historique de ce rapport](https://github.com/Dakarioo/QUBI/commits/main/reports/PHASE_02_REPORT.md).

## 16. Préparation de la phase 3

Le périmètre suivant envisagé comprend les couleurs, les modules, les repères, les logos, les modèles et les sorties supplémentaires. Il dépend de règles de contraste, de marge et de couverture, d’un rendu commun entre aperçu et export et d’essais de décodage à plusieurs tailles. Aucune de ces fonctions n’est commencée. La génération statique reste indépendante de tout futur service.

## 17. Verdict

**VALIDÉE** pour le périmètre de la phase 02. Les quatre pages et le parcours de création sont opérationnels. Les validations, le décodage réel, les exports, les contrôles responsive et les parcours clavier ont réussi dans les conditions indiquées. Le moteur et le laboratoire sont intacts. Le build et la publication du code sur le dépôt officiel ont réussi. Les limites des essais sur appareils physiques et de la revue d’accessibilité sont détaillées en section 9.
