import { route } from '../app/navigation'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { SaveCreation } from '../features/library/Forms'
import { needsKey, styleOf, type Item } from '../features/library/model'
import { list, errorText } from '../features/library/storage'
import type { Style } from '../features/qr-generator/style'
import { Design } from '../components/Design'
import { useReadability, labels } from '../components/useReadability'
import { classic, styleName } from '../features/qr-generator/style'
import { CircleHelp, Palette, PenLine, Download } from 'lucide-react'
import { GeneratorForm } from '../components/GeneratorForm'
import { Preview } from '../components/Preview'
import { Guide, type Topic } from '../components/Guide'
import {
  kinds,
  blank,
  type Draft,
  type Level,
  type Issues,
  type Matrix,
} from '../features/qr-generator/model'
import type { Resolution } from '../features/qr-generator/exporters'
import { generate, prepare } from '../features/qr-generator/services/generate'

import '../styles/studio.css'
import '../styles/creative.css'

function initialDraft() {
  const type = new URLSearchParams(location.search).get('type')
  return blank(kinds.find((kind) => kind === type) ?? 'url')
}
type Existing = { item: Item; style: Style }
export default function Studio() {
  const [id] = useState(() => new URLSearchParams(location.hash.slice(1)).get('edit'))
  const [loaded, set] = useState<Existing>()
  const [error, warn] = useState('')
  useEffect(() => {
    if (!id) return
    let active = true
    list()
      .then((c) => {
        if (!active) return
        const item = c.items.find((i) => i.id === id)
        if (!item) warn('Création introuvable dans ce navigateur.')
        else set({ item, style: styleOf(item, c) })
      })
      .catch((e) => {
        if (active) warn(errorText(e))
      })
    return () => {
      active = false
    }
  }, [id])
  if (error)
    return (
      <div className="wrap space4">
        <h1>Ouverture impossible</h1>
        <p role="alert">{error}</p>
        <a className="btn4" href={route('/library')}>
          Bibliothèque
        </a>
      </div>
    )
  if (id && !loaded)
    return (
      <p className="loading" role="status">
        Ouverture de la création…
      </p>
    )
  return <Editor loaded={loaded} />
}
function Editor({ loaded }: { loaded?: Existing }) {
  const [previous, remember] = useState(loaded?.item)
  const [notice, announce] = useState('')
  const [modified, setModified] = useState(false)
  const frame = useRef(0)
  useEffect(() => () => cancelAnimationFrame(frame.current), [])
  const [draft, setDraft] = useState(() => loaded?.item.draft ?? initialDraft())
  const [level, setLevel] = useState<Level>(loaded?.item.level ?? 'M')
  const [issues, setIssues] = useState<Issues>({})
  const [result, setResult] = useState<Matrix | null>(() => {
    if (!loaded || needsKey(draft)) return null
    const outcome = generate(draft, level)
    return outcome.ok ? outcome.matrix : null
  })
  const [pixels, setPixels] = useState<Resolution>(loaded?.item.pixels ?? 1024)
  const [style, setStyle] = useState(loaded?.style ?? classic)
  const [design, showDesign] = useState(false)
  const { review, retry } = useReadability(result, style, pixels)
  useEffect(() => announce(''), [draft, style, pixels, level])
  function edit(next: boolean) {
    showDesign(next)
    requestAnimationFrame(() => {
      const target = document.querySelector<HTMLElement>(
        next ? '#designButton' : '.fields input,.fields textarea',
      )
      target?.focus({ preventScroll: true })
      target?.scrollIntoView({ block: next ? 'start' : 'center' })
    })
  }
  const [busy, setBusy] = useState(false)
  const [topic, open] = useState<Topic>()
  const revision = useRef(0)
  const focusOutcome = useRef(false)
  useLayoutEffect(() => {
    if (!focusOutcome.current || busy) return
    focusOutcome.current = false
    if (!result) document.querySelector<HTMLElement>('[aria-invalid=true], .summary')?.focus()
    else if (matchMedia('(max-width: 900px)').matches) {
      const preview = document.getElementById('preview')
      preview?.focus({ preventScroll: true })
      preview?.scrollIntoView({ block: 'start' })
    }
  }, [issues, result, busy])
  function invalidate(reset = false) {
    focusOutcome.current = false
    cancelAnimationFrame(frame.current)
    if (reset) setModified(false)
    else if (result) setModified(true)
    revision.current++
    setBusy(false)
    setResult(null)
    setIssues({})
  }
  function update(changes: Partial<Draft>) {
    invalidate()
    setDraft({ ...draft, ...changes })
  }
  function changeLevel(next: Level) {
    invalidate()
    setLevel(next)
    const checked = prepare(draft, next)
    if (!checked.ok && checked.issues.form) setIssues(checked.issues)
  }
  function submit() {
    if (busy) return
    invalidate(true)
    const token = revision.current
    setBusy(true)
    // Yield for a paint. A newer edit always supersedes the pending request.
    frame.current = requestAnimationFrame(() => {
      frame.current = requestAnimationFrame(() => {
        if (revision.current !== token) return
        const outcome = generate(draft, level)
        focusOutcome.current = true
        setBusy(false)
        if (outcome.ok) setResult(outcome.matrix)
        else setIssues(outcome.issues)
      })
    })
  }
  return (
    <>
      <div className="wrap studioPage">
        <div className="intro">
          <div>
            <h1>
              Creative <span className="marked">Studio.</span>
            </h1>
            <p>Génère ton QR code, personnalise-le et teste sa lecture.</p>
          </div>
          <button className="help" onClick={() => open('help')}>
            <CircleHelp />
            Mode d’emploi
          </button>
        </div>
        {previous && (
          <div className="editing4">
            <strong>Édition · {previous.name}</strong>{' '}
            {needsKey(draft) && !draft.password && ' Ressaisis la clé Wi-Fi puis génère le code.'}{' '}
            <a href={route('/library')}>Bibliothèque</a>
          </div>
        )}
        <div className="studio">
          <div className="panel tools">
            <div className="switcher">
              <button aria-pressed={!design} onClick={() => showDesign(false)}>
                <PenLine />
                Contenu
              </button>
              <button
                id="designButton"
                disabled={busy}
                aria-pressed={design}
                onClick={() => showDesign(true)}
              >
                <Palette />
                Design
              </button>
            </div>
            {design ? (
              <>
                {review ? (
                  <button
                    className="mini"
                    onClick={() => {
                      const target = document.getElementById('preview')
                      target?.focus({ preventScroll: true })
                      target?.scrollIntoView({ block: 'start' })
                    }}
                  >
                    <img src={review.src} alt="" />
                    <span>
                      {review.fallback ? 'Aperçu Classic' : styleName(style)}
                      <small>{labels[review.state]}</small>Voir les exports <Download />
                    </span>
                  </button>
                ) : (
                  <button className="first" onClick={() => edit(false)}>
                    Ajouter du contenu pour voir le résultat
                  </button>
                )}
                <Design style={style} set={setStyle} matrix={result} />
              </>
            ) : (
              <GeneratorForm
                draft={draft}
                issues={issues}
                level={level}
                busy={busy}
                selectKind={(kind) => {
                  invalidate(true)
                  setDraft(blank(kind))
                }}
                selectLevel={changeLevel}
                update={update}
                explain={() => open('levels')}
                submit={submit}
              />
            )}
          </div>
          <Preview
            style={style}
            review={review}
            reset={() => setStyle(classic)}
            retry={retry}
            edit={edit}
            design={design}
            modified={modified}
            level={level}
            pixels={pixels}
            setPixels={setPixels}
            result={result}
            kind={draft.kind}
            invalid={Object.keys(issues).length > 0}
            busy={busy}
          >
            {review?.canvas && (
              <SaveCreation
                previous={previous}
                input={{ draft, level, pixels, style }}
                onSave={(item) => {
                  remember(item)
                  announce('Enregistrement effectué.')
                  history.replaceState(null, '', '#edit=' + item.id)
                }}
              />
            )}
            {notice && (
              <p className="saved4" role="status">
                {notice}
              </p>
            )}
          </Preview>
        </div>
      </div>
      <p className="batchLink">
        Plusieurs codes à créer ? <a href={route('/batch')}>Génération en masse depuis un CSV</a>
      </p>
      {topic && <Guide topic={topic} close={() => open(undefined)} />}
    </>
  )
}
