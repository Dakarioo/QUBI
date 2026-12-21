# Référencement

Le [postbuild](../scripts/static-pages.mjs) fournit en français un titre, une description, une URL canonique et des balises Open Graph et Twitter Cards avant exécution de React. Le contenu interactif nécessite JavaScript. Le favicon est le symbole officiel. La [carte de partage](../public/qubi-bold.png) de 1 200 × 630 px utilise le logo, la signature et le QR du dépôt. Pour la régénérer avec Chrome, exécuter `node scripts/social-card.mjs` puis reconstruire.

Le [sitemap](https://dakarioo.github.io/QUBI/sitemap.xml) contient l’accueil, le Studio, Batch Studio, la FAQ et la confidentialité. Batch présente un outil public sans état personnalisé dans son URL. La bibliothèque, propre au profil, et la page introuvable portent noindex. La requête de présélection pointe vers le Studio canonique. Les fragments de réédition et les contenus des créations sont exclus du sitemap.

`/QUBI/robots.txt` indique l’adresse du sitemap. Les robots consultent normalement [le fichier à la racine de l’origine](https://developers.google.com/crawling/docs/robots-txt/robots-txt-spec). Seul le gestionnaire de dakarioo.github.io peut y déclarer le sitemap pour cette origine. Aucune modification hors QUBI. L’indexation effective dépend des moteurs.

Après un changement de domaine, ajuster homepage et le contrôle de base, reconstruire et vérifier les liens absolus ainsi que les aperçus sociaux. Préparer le [transfert des données](PRIVACY_AND_BACKUP.md) en amont.
