import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { X } from 'lucide-react'
import '../styles/workspace.css'

export function TaskDialog({
  title,
  children,
  accept,
  close,
  submit,
  danger = false,
  disabled = false,
}: {
  title: string
  children: ReactNode
  accept: string
  close: () => void
  submit: () => Promise<void> | void
  danger?: boolean
  disabled?: boolean
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  useLayoutEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog
      className="task"
      ref={ref}
      aria-labelledby="taskTitle"
      onCancel={(e) => {
        e.preventDefault()
        if (!busy) close()
      }}
    >
      <form
        autoComplete="off"
        onSubmit={async (e) => {
          e.preventDefault()
          if (busy || disabled) return
          setBusy(true)
          setError('')
          try {
            await submit()
            close()
          } catch (e) {
            setError(e instanceof Error ? e.message : 'Opération impossible.')
            setBusy(false)
          }
        }}
      >
        <div className="row4">
          <h2 id="taskTitle">{title}</h2>
          <button className="iconBtn" type="button" disabled={busy} onClick={close} aria-label="Fermer">
            <X />
          </button>
        </div>
        {children}
        {error && (
          <p role="alert" className="issue4">
            {error}
          </p>
        )}
        <div className="actions4">
          <button type="button" className="btn4" disabled={busy} onClick={close}>
            Annuler
          </button>
          <button className={'btn4 ' + (danger ? 'danger' : 'lime')} disabled={busy || disabled}>
            {busy ? 'En cours…' : accept}
          </button>
        </div>
      </form>
    </dialog>
  )
}
export function Pager({
  page,
  total,
  limit,
  onPage,
}: {
  page: number
  total: number
  limit: number
  onPage: (page: number) => void
}) {
  if (total <= limit) return null
  return (
    <div className="actions4 pager">
      <button type="button" className="btn4" disabled={!page} onClick={() => onPage(page - 1)}>
        Précédent
      </button>
      <span aria-live="polite">
        {page + 1} / {Math.ceil(total / limit)}
      </span>
      <button
        type="button"
        className="btn4"
        disabled={(page + 1) * limit >= total}
        onClick={() => onPage(page + 1)}
      >
        Suivant
      </button>
    </div>
  )
}
