# Importer et corriger un CSV

Dans `/batch`, **Exemple CSV** télécharge un fichier contenant les sept catégories. Le fichier doit être encodé en UTF-8, avec ou sans BOM. Papa Parse reconnaît la virgule ou le point-virgule, les guillemets doublés, les délimiteurs cités et les retours à la ligne entre guillemets. Les lignes vides sont ignorées. Conservez une ligne d’en-têtes avec des noms distincts. En cas de détection ambiguë, réenregistrez le fichier avec un séparateur constant et citez les champs complexes.

- 1 Mio maximum, 250 enregistrements hors en-tête, 3 à 32 colonnes et 80 caractères par en-tête.
- Trois associations obligatoires et distinctes pour le nom de fichier, le type et le contenu. La colonne de nom peut contenir des cellules vides. Associez seulement des noms destinés à être lus dans le ZIP.
- Les en-têtes reconnus sont présélectionnés. Vérifiez le choix et ouvrez **Champs complémentaires** pour les formats structurés. Chaque colonne source ne sert qu’une fois.

| Type | Contenu principal | Autres champs |
| --- | --- | --- |
| url | URL HTTP ou HTTPS | Aucun |
| text | Texte conservé | Aucun |
| email | Adresse du destinataire | Objet et message |
| phone | Numéro | Aucun |
| sms | Numéro | Message |
| wifi | Nom du réseau | Sécurité WPA, WEP ou nopass obligatoire, clé sauf réseau ouvert, réseau masqué facultatif |
| contact | Nom de famille | Prénom, entreprise, poste, téléphone, e-mail et site. Au moins un nom ou prénom |

Réseau masqué accepte oui/non, true/false ou 1/0. Une valeur vide correspond à non. Conservez les numéros comme texte dans le tableur afin de préserver les zéros et le signe plus.

```csv
nom;type;contenu;message
invitation;text;"Bonjour ; à bientôt";
plan;url;https://example.org/plan;
rappel;sms;+33612345678;"Rendez-vous à 14 h"
```

Les règles des [encodeurs](ENCODING_FORMATS.md) restent applicables. Un champ ne peut pas dépasser 2 953 unités UTF-16. La capacité finale, après sérialisation, vaut 2 953 octets en L, 2 331 en M, 1 663 en Q et 1 273 en H.

Les numéros commencent à 2 et désignent les enregistrements logiques après omission des lignes vides. L’aperçu paginé montre les noms, types valides et erreurs. Le crayon ouvre tous les champs de la ligne. Les modifications restent en mémoire. Les cellules excédentaires sont retirées après avertissement lors de la correction. Une ligne invalide doit être corrigée ou exclue explicitement avant génération. Si toutes sont invalides, corrigez au moins une ligne ou téléchargez le rapport.
