import { useLayoutEffect, useRef } from 'react'
import { X } from 'lucide-react'
export const titles = {
  help: 'Comment ça marche ?',
  levels: 'Correction d’erreur',
}
export type Topic = keyof typeof titles
export function Guide({ topic, close }: { topic: Topic; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog
      className="guide"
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
              <li>Choisis le contenu et remplis les champs.</li>
              <li>Conserve la correction M pour un usage courant. Clique sur « Générer le QR code ».</li>
              <li>
                Ouvre Design pour choisir un modèle, tes couleurs et un logo. Le niveau H offre plus de
                correction si tu ajoutes une image.
              </li>
              <li>
                Attends le test local, puis choisis PNG, SVG ou PDF. Vérifie le résultat avant
                impression.
              </li>
            </ol>
            <p>
              Modifier le contenu ou la correction efface l’aperçu. Génère à nouveau le code avant de
              l’exporter.
            </p>
            <p>
              Le contenu d’un QR statique est fixe. Un lien fonctionne tant que la destination reste
              accessible.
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
