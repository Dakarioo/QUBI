# Feuille de route de QUBI

Les phases 1 à 5 sont livrées. [QUBI est en ligne](https://dakarioo.github.io/QUBI/). Les dépendances expriment l’ordre du brief, sans engagement de calendrier.

| ID | Tâche | Jalon | Dépend de | Statut |
| --- | --- | --- | --- | --- |
| P1 | Fondation, moteur statique, validation, PNG, SVG et tests | M1 | — | Terminé |
| P2 | Direction BOLD complète, page d’accueil et QR Studio responsive | M2 | P1 | Terminé |
| P3 | Couleurs, modules, repères, logos, modèles et exports supplémentaires | M3 | P2 | Terminé |
| P4 | Bibliothèque volontaire, collections, import CSV, génération en masse et ZIP | M4 | P3 | Terminé |
| P5 | Déploiement public, tests de production, SEO, accessibilité et sécurité | M5 | P4 | [Terminé](../reports/PHASE_05_REPORT.md) |
| P6 | Services dynamiques, backend, comptes, base de données, redirections et statistiques | M6 | P5 | À faire |

La [bibliothèque](LIBRARY.md) est liée à une origine. Un changement d’adresse ou de port peut nécessiter un [transfert JSON](PRIVACY_AND_BACKUP.md). Les lots restent hors bibliothèque. Les QR statiques doivent rester indépendants des services futurs. Le [workflow de publication](GITHUB_PAGES.md) vérifie séparément le site hébergé.
