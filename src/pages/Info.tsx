import { Questions } from '../components/Questions'
import { Action } from '../components/Site'
import { ShieldCheck } from 'lucide-react'

export function FAQ() {
  return (
    <div className="wrap info faqPage">
      <div>
        <h1>
          Questions
          <br />
          <span className="marked">fréquentes.</span>
        </h1>
        <p>Les réponses utiles avant de créer, partager et imprimer ton QR code.</p>
        <Action />
      </div>
      <Questions />
    </div>
  )
}
export function Privacy() {
  return (
    <article className="wrap info privacyPage">
      <div>
        <h1>
          Ta vie
          <br /> <span className="marked">privée.</span>
        </h1>
        <p>Le contenu de ton QR code reste sur ton appareil pendant sa création.</p>
        <div className="privacyArt" aria-hidden="true">
          <ShieldCheck />
        </div>
      </div>
      <div className="privacyCopy">
        <h2>Dans ton navigateur</h2>
        <p>
          Le Studio encode tes données et crée les fichiers PNG, SVG et PDF sur ton appareil. Les logos
          importés sont traités localement, sans envoi ni sauvegarde automatique. Aucun compte n’est
          nécessaire. Les champs ne sont envoyés à aucun serveur de génération.
        </p>
        <h2>Ce qui reste sur ton appareil</h2>
        <p>
          La bibliothèque enregistre tes créations uniquement à ta demande, sans les clés Wi-Fi. Les
          contenus et logos sont accessibles depuis ce profil, sans chiffrement par QUBI. La bibliothèque
          ne se synchronise pas. Effacer les données du site ou fermer une fenêtre privée peut la vider.
          Avant de changer d’adresse ou de navigateur, exporte une sauvegarde JSON et protège ce fichier
          en clair. Les applications hébergées sur la même origine partagent l’accès au stockage du site.
          Tu peux effacer ta bibliothèque, sans garantie d’effacement physique. Les lots CSV restent en
          mémoire, hors bibliothèque. Les fichiers téléchargés restent là où tu les as sauvegardés. Ton
          navigateur et ton gestionnaire de mots de passe ont leurs propres réglages.
        </p>
        <h2>Ce qu’un scan révèle</h2>
        <p>
          Toute personne qui scanne le QR code peut lire son contenu, y compris les coordonnées et les
          clés Wi-Fi. Partage les codes sensibles uniquement avec les personnes concernées.
        </p>
        <h2>Liens et connexions</h2>
        <p>
          Sur le site public, GitHub Pages reçoit les requêtes de chargement des pages et des ressources,
          polices comprises. QUBI n’ajoute ni redirection, ni suivi de scan, ni identifiant au code.
          Quand tu ouvres un lien, le site de destination reçoit ta requête et peut appliquer ses propres
          règles de confidentialité.
        </p>
        <Action />
      </div>
    </article>
  )
}
