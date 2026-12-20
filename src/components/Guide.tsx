import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'
export const titles = {
  help: 'Comment ça marche ?',
  privacy: 'Vos données restent ici',
  levels: 'Correction d’erreur',
}
export type Topic = keyof typeof titles
export function Guide({ topic, close }: { topic: Topic; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-labelledby="guide-title"
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <article>
        <header>
          <h2 id="guide-title">{titles[topic]}</h2>
          <button aria-label="Fermer" onClick={close}>
            <X />
          </button>
        </header>
        {topic === 'help' ? (
          <>
            <ol>
              <li>Choisissez le contenu et remplissez les champs.</li>
              <li>
                Conservez la correction M pour un usage courant. Cliquez sur « Générer le QR code ».
              </li>
              <li>
                Choisissez le PNG pour une image ou le SVG pour une mise à l’échelle sans perte. Testez
                le résultat avant impression.
              </li>
            </ol>
            <p>
              Modifier le contenu ou la correction efface l’aperçu. Générez à nouveau le code avant de
              l’exporter.
            </p>
            <p>
              Le contenu d’un QR statique est fixe. Un lien fonctionne tant que la destination reste
              accessible.
            </p>
          </>
        ) : topic === 'privacy' ? (
          <>
            <p>
              QUBI crée votre code dans ce navigateur. Les champs ne sont envoyés à aucun serveur et
              aucun historique n’est enregistré par l’application.
            </p>
            <p>
              Le QR contient vos données directement. Partagez-le avec précaution, surtout s’il contient
              un mot de passe Wi-Fi ou des coordonnées.
            </p>
            <p>
              Ouvrir un lien après lecture contacte le site de destination. Les fichiers téléchargés
              restent sur votre appareil.
            </p>
          </>
        ) : (
          <>
            <p>
              La correction permet de reconstituer des données si le code est abîmé. Un niveau élevé
              laisse moins de place au contenu.
            </p>
            <ul>
              <li>
                <b>L · environ 7 %</b> — support protégé, texte long.
              </li>
              <li>
                <b>M · environ 15 %</b> — recommandé pour l’usage courant.
              </li>
              <li>
                <b>Q · environ 25 %</b> — étiquette souvent manipulée.
              </li>
              <li>
                <b>H · environ 30 %</b> — exposition à l’usure.
              </li>
            </ul>
            <p>
              Ces taux concernent les mots de code récupérables. Ils ne garantissent pas la lecture sous
              une surface masquée équivalente.
            </p>
          </>
        )}
      </article>
    </dialog>
  )
}
