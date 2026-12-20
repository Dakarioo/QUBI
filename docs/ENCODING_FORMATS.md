# Formats encodés

Exemples synthétiques utilisés pour décrire les conventions. Les URI sont inscrites dans le code sans intervention d’un serveur QUBI. Les champs obligatoires vides, les caractères nuls et les demi-surrogates isolés sont rejetés.

## URL

Exemple — `https://exemple.fr`

HTTP et HTTPS uniquement. Vérification syntaxique avec URL, schéma complet, hôte, absence d’identifiants intégrés et d’espaces internes. Le contrôle n’effectue aucune requête. Seuls les espaces extérieurs sont retirés. QUBI ne remplace pas l’entrée par la forme normalisée du parseur. Un lien inexistant peut être syntaxiquement valide.

## Texte

Exemple — `Été à Paris ☀️`

Le texte non blanc est encodé en UTF-8 en conservant les espaces et les sauts de ligne reçus du formulaire.

## E-mail

Exemple — `mailto:info@example.org?subject=Bonjour%20%26%20merci&body=Ligne%201%0D%0ALigne%202`

Une adresse, avec partie locale ASCII non citée et domaine à plusieurs labels. Les adresses internationalisées et les listes de destinataires sortent du périmètre. Objet sur une ligne. Objet et corps facultatifs sont encodés séparément. Les sauts de ligne du corps deviennent CRLF selon la [RFC 6068](https://www.rfc-editor.org/rfc/rfc6068).

## Téléphone

Exemple — `tel:+33612345678`

Les espaces, points, tirets et parenthèses sont retirés. Les chiffres, le préfixe + et les zéros initiaux sont conservés. Le profil de validation accepte 6 à 15 chiffres sans + ou 7 à 15 avec + et un premier chiffre non nul. Il ne valide pas le plan de numérotation d’un pays. Préférer un numéro global avec + selon la [RFC 3966](https://www.rfc-editor.org/rfc/rfc3966). Un numéro local sans phone-context est un raccourci de compatibilité, dont la portée dépend du terminal.

## SMS

Exemple — `sms:+33612345678?body=Rendez-vous%20%C3%A0%2014h`

Un destinataire, même traitement du numéro. Message facultatif dans le paramètre body selon la [RFC 5724](https://www.rfc-editor.org/rfc/rfc5724). Certains lecteurs ouvrent uniquement le numéro ou affichent l’URI comme texte. QUBI n’envoie aucun message.

## Wi-Fi

La syntaxe suit la [convention de lecture ZXing](https://github.com/zxing/zxing/wiki/Barcode-Contents#wi-fi-network-config-android-ios-11).

```text
WIFI:T:WPA;S:Café\;Nord;P:exemple\,local;H:true;;
WIFI:T:WEP;S:Ancien;P:12345;;
WIFI:T:nopass;S:Invités;;
```

Nom du réseau de 1 à 32 octets UTF-8. Sécurité WPA pour WPA/WPA2 personnel, WEP ancien ou nopass pour un réseau ouvert. Le champ P est absent en mode ouvert. Le champ H est émis à true uniquement pour un réseau masqué. Antislash, point-virgule, virgule, deux-points et guillemet double sont précédés d’un antislash.

Le profil WPA demande 8 à 63 octets ou 64 caractères hexadécimaux. En WEP, la présence de la clé est contrôlée, sans valider le matériel. Aucune connexion au réseau n’est tentée. Un QR Wi-Fi contient la clé en clair. Les modes entreprise et la configuration dédiée WPA3 ne sont pas proposés.

## Contact

Exemple vCard 4.0, selon la [RFC 6350](https://www.rfc-editor.org/rfc/rfc6350).

```text
BEGIN:VCARD
VERSION:4.0
FN:Ana Dupré
N:Dupré;Ana;;;
ORG:Studio\;Nord
TITLE:Design
TEL;VALUE=uri:tel:+33612345678
EMAIL:ana@example.org
URL:https://example.org
END:VCARD
```

Au moins un nom ou un prénom est nécessaire pour FN et N. Les champs vides facultatifs sont omis. Les textes échappent antislashs, virgules, points-virgules et sauts de ligne. Les séparateurs sont CRLF, y compris après END. Chaque ligne physique reste dans la limite de 75 octets, espace de continuation compris, sans découper un caractère UTF-8. L’import dépend du lecteur de contacts et de sa prise en charge de la version 4.0.
