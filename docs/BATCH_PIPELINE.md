# Traitement d’un lot

[Importer un CSV](CSV_IMPORT.md) puis vérifier les associations et les erreurs. Utiliser les six modèles, les couleurs personnalisées et les formes du Creative Studio. Le panneau Production règle le niveau commun et le format. L’aperçu du premier contenu valide est facultatif car il peut révéler des données privées.

## Exécution

1. La page conserve uniquement le fichier analysé et les corrections en mémoire. mapRow produit des Draft et appelle prepare. Une correction de contenu, un changement de colonnes ou de niveau relance cette validation.
2. **Générer le lot** verrouille les commandes. Les lignes exclues ne sont pas envoyées au générateur. Elles sont comptées comme traitées avec erreur. Les autres repassent par generate, qui valide de nouveau les champs et la capacité.
3. Le logo facultatif est commun. Les tailles proposées sont calculées sur la première ligne valide. Chaque matrice recalcule sa propre fenêtre pour le choix Petit, Moyen ou Grand. Une taille indisponible produit une erreur de ligne, sans substitution silencieuse.
4. Le service de phase 03 restitue le SVG et décode deux images avec jsQR dans un worker. Les octets doivent correspondre à la saisie sérialisée. La seconde image est testée à 512 ou 1 024 px, y compris si le format choisi est SVG. Les alertes de contraste ou de densité accompagnent les succès lisibles. Un échec ou une vérification indisponible exclut le fichier.
5. Le Canvas validé fournit le PNG. Le SVG autonome réutilise le même dessin. Une seule ligne est active. À chaque résultat, la liste et les compteurs évoluent. Le nombre traité correspond aux succès, échecs et exclusions, sans projection sur les lignes restantes.
6. Le [ZIP](ZIP_EXPORT.md) devient disponible après finalisation. Une modification des paramètres invalide les résultats précédents. Un lot n’alimente jamais la bibliothèque.

## Annulation et limites

L’annulation utilise AbortController. Le worker est interrompu, les opérations déjà parties comme la conversion du Canvas peuvent finir avant restitution du contrôle. La boucle ne planifie plus de ligne, les fichiers temporaires sont abandonnés et les résultats déjà comptés restent visibles. Il faut relancer pour obtenir une archive. La dernière construction ZIP est synchrone et non interruptible.

Le seuil de 32 Mio concerne le cumul des fichiers QR acceptés. Une ligne qui dépasserait cette limite échoue. La mémoire totale peut être supérieure en raison des pixels, du lecteur, du CSV, des copies et du ZIP. En cas de ralentissement, fractionnez le lot, allégez le logo ou choisissez une résolution moindre. Le PDF et le PNG 2 048 px restent disponibles en génération individuelle.

Après build, `npm run test:production` teste les parcours et `npm run test:volume` mesure un lot synthétique sous Chrome. Les relevés du tas JavaScript de la page ne représentent pas la mémoire totale du navigateur.
