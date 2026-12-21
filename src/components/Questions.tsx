import { Plus } from 'lucide-react'
const faq = [
  [
    'Mes QR codes expirent-ils ?',
    'QUBI ne fixe aucune date d’expiration. Le contenu reste inscrit dans le QR code. Si tu as encodé un lien, la page de destination doit rester accessible.',
  ],
  [
    'QUBI est-il gratuit ?',
    'Oui. La création de QR codes statiques et les téléchargements en PNG, SVG et PDF sont gratuits. Tu peux conserver et réutiliser tes fichiers.',
  ],
  [
    'Faut-il créer un compte ?',
    'Tu peux utiliser le Studio directement, sans inscription. Tu peux enregistrer tes créations dans la bibliothèque de ce navigateur. Exporte une sauvegarde JSON pour les transférer. Les clés Wi-Fi sont exclues de la bibliothèque.',
  ],
  [
    'Puis-je modifier un QR code après téléchargement ?',
    'Le contenu d’un QR statique est fixe. Pour changer le texte ou l’adresse, génère un nouveau code et remplace l’ancien sur tes supports. Si tu contrôles la page liée, tu peux changer ce qu’elle affiche en conservant la même adresse.',
  ],
  [
    'Quelle différence entre un QR statique et un QR dynamique ?',
    'Un code statique contient directement tes données. Un code dynamique passe par un service qui peut modifier la destination après impression. QUBI crée uniquement des QR statiques.',
  ],
  [
    'Les QR codes fonctionnent-ils hors ligne ?',
    'Oui pour lire le contenu inscrit dans le code. Une connexion peut être nécessaire ensuite, par exemple pour ouvrir une page web. Une fois le Studio chargé, tu peux générer et exporter hors ligne.',
  ],
  [
    'Mes données sont-elles envoyées sur un serveur ?',
    'La génération se fait dans ton navigateur. QUBI ne transmet pas les champs à un serveur et ne suit pas les scans. Le contenu reste lisible par toute personne qui possède le code.',
  ],
  [
    'Quel format choisir pour imprimer ?',
    'Le PDF centre le code sur une page carrée. Le SVG garde ses contours nets quand tu changes de taille. Si ton logiciel exige une image, utilise le PNG en 2 048 px. Conserve la marge unie et vérifie une impression à taille réelle avec ton téléphone.',
  ],
]
export function Questions() {
  return (
    <div className="questions">
      {faq.map(([title, text]) => (
        <details key={title}>
          <summary>
            {title}
            <Plus aria-hidden="true" />
          </summary>
          <p>{text}</p>
        </details>
      ))}
    </div>
  )
}
