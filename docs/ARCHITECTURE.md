# Architecture du Creative Studio

## Frontières

La seule application utilise React et TypeScript, compilés avec Vite. Le navigateur assure la navigation entre documents, y compris le retour et les liens profonds. Les quatre pages ne partagent aucun état persistant.

`src/app/navigation.ts` normalise les index de dossiers et la barre finale. `App` sélectionne la page et rend la navigation commune. Les imports différés de React isolent le Studio, son style, la génération, le rendu et les exports. L’accueil importe seulement la liste des types depuis le modèle. La démo est un fichier SVG statique. Le chargement réserve la hauteur de la fenêtre pour stabiliser le pied de page.

Après Vite, `scripts/static-pages.mjs` crée les index de studio, faq et privacy en reprenant les références aux ressources compilées. Un hébergeur statique à la racine du domaine peut servir les dossiers avec index.html, sans réécriture globale. Le serveur doit conserver la requête lors du passage de /studio à /studio/. Une distribution sous un préfixe nécessiterait de configurer les chemins. Si une URL inconnue parvient à React, un retour à l’accueil est proposé. Aucun service worker ni cache hors ligne permanent.

Une navigation vers une autre page quitte le Studio. Seul le nom de catégorie peut figurer dans un lien fourni par QUBI. Les champs saisis restent en mémoire, avec les éventuels mécanismes propres au navigateur, dont sa restauration de page.

| Module | Responsabilité | Ne connaît pas |
| --- | --- | --- |
| src/app/App.tsx | Page, titre, en-tête et pied de page | État de création |
| src/pages/Studio.tsx | État éphémère, transitions et priorité des modifications | Détails du standard QR |
| src/components | Contrôles natifs, présentation des erreurs et des résultats | Segmentation et correction |
| features/qr-generator/model.ts | Types Draft, Issues, Matrix, Level et résultat discriminé | React et DOM |
| validators/fields.ts | Syntaxe et limites des champs | Images et téléchargements |
| encoders | Sérialisation déterministe des sept catégories | Interface et matrice |
| services/generate.ts | Contrôle du budget UTF-8 et appel à qrcode | React, CSS et Canvas |
| style.ts | Paramètres JSON, modèles et géométrie de masquage | React et DOM |
| services/render.ts | Composition des couches, SVG et rastérisation PNG | Formulaires |
| services/logo.ts | Filtrage et conversion locale du logo | Champs de contenu |
| services/readability.ts et reader.worker.ts | Contraste, densité et décodage jsQR | Navigation |
| exporters | Construction des fichiers, Canvas PNG et lien de téléchargement | Données des champs |

Les chemins features sont relatifs à src. Le moteur ne prend aucune dépendance sur React. Les tests de moteur s’exécutent sous Node.

## Cycle de vie

1. Le brouillon démarre vide avec la correction M. La présélection accepte uniquement url, text, email, phone, sms, wifi ou contact. À défaut le Studio choisit URL. Changer de catégorie réinitialise tous les champs. Passer à un autre mode Wi-Fi efface la clé.
2. Toute modification du contenu ou de la correction invalide le résultat, retire le visuel et désactive les exports. Une nouvelle révision rend obsolètes les demandes de génération en attente. Le choix de résolution ne modifie pas la matrice.
3. Le changement de niveau contrôle la capacité pour une saisie exploitable. Le bouton déclenche une validation complète puis le calcul après une opportunité de rafraîchissement de l’écran.
4. Le résultat est soit une liste d’erreurs, soit la matrice avec taille, version, niveau, masque réservé et octets attendus. Ces octets permettent la comparaison locale et restent absents du balisage. Les événements ne contiennent aucune télémétrie.
5. Le SVG de l’aperçu est encodé en URI de données. Le PNG utilise le Canvas vérifié issu du SVG. Le PDF utilise les mêmes couches géométriques. Un changement de vue invalide les exports asynchrones en attente. Les URL de téléchargement temporaires sont révoquées après déclenchement.

6. Studio conserve les états de contenu, style et résolution dans la page. Design et GeneratorForm se relaient. useReadability mémorise le SVG par couple matrice et style, puis identifie chaque demande par source, résolution et tentative. Aucun ancien verdict ne peut autoriser un nouveau rendu. Après 150 ms de stabilité, le navigateur prépare les pixels et les transfère au worker. Un changement interrompt le travail en cours. ExportPanel invalide à son tour les téléchargements asynchrones obsolètes.

## Évolution

Pour un format de contenu supplémentaire, préciser sa représentation dans le modèle, le formulaire, la validation et la sérialisation puis tester son décodage. Pour une sortie supplémentaire, étendre le type Output et la fabrique de fichiers à partir de la composition commune. Préserver la zone de silence et la comparaison avec l’aperçu. Les rendus et l’interface peuvent évoluer sans modifier la construction des données.

## Vérification

Les tests Vitest comparent les chaînes attendues et les limites, puis décodent des matrices. Le test experience.mjs vérifie le routage, la navigation clavier, le chargement du Studio et le décodage du billet sur capture d’écran. Le scénario Playwright utilise le build statique et les fichiers effectivement téléchargés. Le worker jsQR est inclus dans la ressource du Studio pour fonctionner après déconnexion. Les tests utilisent une instance séparée du même lecteur. PDF.js et le Canvas Node restent des dépendances de test. Voir [le protocole](READABILITY_TESTS.md).
