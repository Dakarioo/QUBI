# Architecture de la phase 02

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
| services/render.ts | Parcours des modules noirs, marge, SVG et géométrie PNG | Formulaires |
| exporters | Construction des fichiers, Canvas PNG et lien de téléchargement | Données des champs |

Les chemins features sont relatifs à src. Le moteur ne prend aucune dépendance sur React. Les tests de moteur s’exécutent sous Node.

## Cycle de vie

1. Le brouillon démarre vide avec la correction M. La présélection accepte uniquement url, text, email, phone, sms, wifi ou contact. À défaut le Studio choisit URL. Changer de catégorie réinitialise tous les champs. Passer à un autre mode Wi-Fi efface la clé.
2. Toute modification invalide le résultat, retire le visuel et désactive les exports. Une nouvelle révision rend obsolètes les demandes de génération en attente. Le choix de résolution ne modifie pas la matrice.
3. Le changement de niveau contrôle la capacité pour une saisie exploitable. Le bouton déclenche une validation complète puis le calcul après une opportunité de rafraîchissement de l’écran.
4. Le résultat est soit une liste d’erreurs, soit la matrice avec taille, version et niveau. Le panneau ne reçoit aucune valeur de champ. Les événements ne contiennent aucune télémétrie.
5. Le SVG de l’aperçu est encodé en URI de données. Le PNG utilise la même matrice en mémoire. Un changement de vue invalide les exports asynchrones en attente. Les URL de téléchargement temporaires sont révoquées après déclenchement.

## Évolution

Pour un format de contenu supplémentaire, préciser sa représentation dans le modèle, le formulaire, la validation et la sérialisation puis tester son décodage. Pour une sortie supplémentaire, étendre le type Output et la fabrique de fichiers sur la frontière Matrix. Préserver la zone de silence et la comparaison avec l’aperçu. Les rendus et l’interface peuvent évoluer sans modifier la construction des données.

## Vérification

Les tests Vitest comparent les chaînes attendues et les limites, puis décodent des matrices. Le test experience.mjs vérifie le routage, la navigation clavier, le chargement du Studio et le décodage du billet sur capture d’écran. Le scénario Playwright utilise le build statique et les fichiers effectivement téléchargés. Le décodeur jsQR n’entre pas dans le code livré au navigateur de l’utilisateur. Le script de test l’injecte depuis une dépendance de développement.
