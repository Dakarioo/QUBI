# Stockage local

## Portée

La base IndexedDB `qubi-library` appartient au profil du navigateur et à l’origine du site (protocole, hôte, port). Les serveurs locaux de développement et de prévisualisation ont donc des bibliothèques distinctes. Utiliser une boucle locale ou HTTPS pour les identifiants aléatoires et Web Crypto. Aucun accès à une base distante, aucune synchronisation. Une génération ordinaire n’ouvre pas la base. La page Bibliothèque et le dialogue d’enregistrement peuvent initialiser une base vide.

## Schéma

[storage.ts](../src/features/library/storage.ts) utilise idb. Chaque magasin a pour clé id.

| Magasin | Contenu |
| --- | --- |
| items | Identifiant UUID, nom, dates de création et modification en millisecondes, version de fiche 1, Draft avec type et champs, style sans image, niveau, résolution, group et logoId |
| groups | UUID, nom, description, dates et version 1 |
| media | PNG normalisé sous forme d’URI de données et identifiant dérivé de cette chaîne par SHA-256 |

Un identifiant de groupe vide correspond au classement général. Un logo identique est partagé. La suppression de la dernière référence libère le média dans la transaction. Matrices, images d’aperçu et téléchargements ne sont pas conservés. Le champ password est toujours vide dans les fiches.

## Évolution et écritures

La base est en version 2. Le premier palier crée items et groups. Le second ajoute media sans supprimer les enregistrements existants. Un test ouvre une base synthétique au premier palier et retrouve sa collection après migration. QUBI ne disposait pas d’une bibliothèque publiée avant cette phase. Pour une évolution, incrémenter la version, ajouter une étape conditionnelle, convertir les anciennes fiches dans la transaction de migration et tester le chemin depuis chaque état accepté. Version de la base, format portable et version de fiche sont indépendants.

Les changements relisent un instantané dans une transaction couvrant les trois magasins. Une édition compare la date de modification de la fiche. Une suppression groupée avec contenu vérifie aussi la liste des membres. Les écritures sont annoncées après confirmation de la transaction. Une version inconnue, une structure endommagée ou une référence absente bloque la lecture normale. Aucun effacement de récupération automatique. En cas de mise à jour bloquée, fermer les autres onglets puis réessayer.

## Capacité

Limites applicatives de 500 créations, 60 collections et 16 Mio pour le JSON UTF-8 compact, logos inclus. La lecture prend un instantané borné avec une entrée supplémentaire par magasin pour détecter les dépassements. Les miniatures sont calculées par pages de huit. L’instantané, sa sérialisation et les images décodées peuvent ensemble occuper davantage de mémoire. La limite JSON ne correspond pas au quota IndexedDB.

Une erreur de quota demande de libérer de l’espace. Si le navigateur refuse l’accès, vérifier ses réglages et la navigation privée. Vider les données du site peut supprimer toute la base. Une base effacée peut être indiscernable d’une première visite. Prévoir une [sauvegarde](PRIVACY_AND_BACKUP.md).
