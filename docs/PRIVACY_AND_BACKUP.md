# Confidentialité et récupération

Une création n’entre dans IndexedDB qu’après une action explicite. L’accès au profil du navigateur peut donner accès aux données et logos. QUBI ne chiffre ni cette base ni les fichiers exportés. La recherche ne parcourt pas le contenu. Aucun compte, suivi ou envoi de CSV. Le traitement d’un lot ne crée aucune fiche.

Une clé saisie dans le champ Wi-Fi dédié ne fait jamais partie d’une fiche ou de sa sauvegarde. Elle reste encodée dans le QR téléchargé, y compris dans un ZIP. Un secret saisi comme texte libre, nom ou URL est conservé comme tel. Une miniature visible peut être scannée. Les fichiers d’origine, les gestionnaires de mots de passe et les copies téléchargées relèvent de l’utilisateur.

## Avant un changement de domaine

Sur Pages, l’origine est `https://dakarioo.github.io`. Les chemins comme `/QUBI/` et `/Vigie/` partagent cette origine. La base dédiée `qubi-library` (version 2, magasins items, groups et media) limite les collisions de noms. Les scripts exécutés sur cette origine peuvent accéder aux mêmes bases. [Portée d’IndexedDB](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API).

Un autre protocole, hôte, port ou profil ouvre un stockage distinct. Le passage de localhost à Pages ou à un domaine personnalisé ne transfère rien. **Avant toute bascule**, prévenir les utilisateurs et garder l’ancienne adresse accessible sans redirection le temps de l’export. Ouvrir la bibliothèque depuis le profil et l’adresse d’origine, exporter le JSON puis le restaurer à la nouvelle adresse. Comparer les fiches, collections et logos avant de retirer l’ancien accès. Ressaisir les clés Wi-Fi.

Pour supprimer seulement les créations de QUBI, utiliser la commande interne. Effacer les données du site dans le navigateur peut toucher les autres projets de la même origine. Supprimer séparément les sauvegardes et QR téléchargés si nécessaire.

## Sauvegarder

Dans la bibliothèque, ouvrez **Sauvegardes et données**, puis **Exporter en JSON**. Confirmez l’avertissement. Conservez qubi-bibliotheque.json sur un support de confiance. Le document UTF-8 en version 1 contient catalog avec les créations, groupes et PNG dédupliqués. Une sauvegarde est un instantané. Recommencez l’export après des modifications importantes.

## Restaurer

1. Sur le navigateur cible, choisissez **Restaurer un JSON**. Utilisez un fichier de confiance de 16 Mio maximum.
2. QUBI vérifie la version, les champs, les limites, la validité des données, les identifiants et les relations. Les PNG doivent correspondre à leur identifiant, être carrés, décodables et ne pas dépasser 768 px. L’empreinte des logos aide à détecter une incohérence. Elle n’authentifie pas l’auteur.
3. Examinez le nombre d’ajouts et de conflits. Une création de même identifiant reste locale, même si la sauvegarde est plus récente. Deux créations de même nom avec des identifiants différents peuvent coexister. Une collection de même identifiant ou, à défaut, de même nom normalisé est réutilisée avec ses métadonnées locales.
4. Confirmez pour fusionner en une transaction. Une erreur de validation, de révision ou de quota interrompt l’opération. Ouvrez ensuite les créations pour vérifier leurs rendus.

Un changement d’origine, une fenêtre privée fermée ou une purge du site peuvent rendre la bibliothèque inaccessible. Vérifiez le profil et l’adresse du site avant toute suppression. **Effacer la bibliothèque** vide les trois magasins après confirmation, même en présence de fiches illisibles. Cette action ne garantit pas l’effacement physique du disque. Sans sauvegarde, QUBI ne peut pas récupérer des données disparues.
