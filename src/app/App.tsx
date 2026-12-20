import { useRef, useState } from 'react'
import { ShieldCheck, CircleHelp } from 'lucide-react'
import { GeneratorForm } from '../components/GeneratorForm'
import { Preview } from '../components/Preview'
import { Guide, type Topic } from '../components/Guide'
import { blank, type Draft, type Level, type Issues, type Matrix } from '../features/qr-generator/model'
import type { Resolution } from '../features/qr-generator/exporters'
import { generate, prepare } from '../features/qr-generator/services/generate'

export function App() {
  const [draft, setDraft] = useState(blank('url'))
  const [level, setLevel] = useState<Level>('M')
  const [issues, setIssues] = useState<Issues>({})
  const [result, setResult] = useState<Matrix | null>(null)
  const [pixels, setPixels] = useState<Resolution>(1024)
  const [busy, setBusy] = useState(false)
  const [topic, open] = useState<Topic>()
  const revision = useRef(0)
  function invalidate() {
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
    invalidate()
    const token = revision.current
    setBusy(true)
    // Yield for a paint. A newer edit always supersedes the pending request.
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        if (revision.current !== token) return
        const outcome = generate(draft, level)
        setBusy(false)
        if (outcome.ok) setResult(outcome.matrix)
        else setIssues(outcome.issues)
        requestAnimationFrame(() => {
          if (revision.current !== token) return
          if (!outcome.ok) document.querySelector<HTMLElement>('[aria-invalid=true], .summary')?.focus()
          else if (matchMedia('(max-width: 900px)').matches) document.getElementById('preview')?.focus()
        })
      }),
    )
  }
  return (
    <>
      <header className="top">
        <div className="wrap">
          <div className="brand">
            <img src="/logos/horizontal.svg" alt="QUBI" />
            <span>QR Studio</span>
          </div>
          <nav aria-label="Informations">
            <button
              className="privacy"
              onClick={() => open('privacy')}
              aria-label="Confidentialité · 100 % local"
            >
              <ShieldCheck />
              <span>100 % local</span>
            </button>
            <button className="help" onClick={() => open('help')}>
              <CircleHelp />
              Aide
            </button>
          </nav>
        </div>
      </header>
      <main className="wrap">
        <div className="intro">
          <h1>
            Créez votre{' '}
            <span>
              QR code
              <svg viewBox="0 0 304 22" preserveAspectRatio="none" aria-hidden="true">
                <path
                  d="M4 17Q129 -2 297 10M44 19Q140 7 251 15"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="6"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>
          <p>Gratuit, sans inscription et sans date d’expiration.</p>
        </div>
        <div className="studio">
          <GeneratorForm
            draft={draft}
            issues={issues}
            level={level}
            busy={busy}
            selectKind={(kind) => {
              invalidate()
              setDraft(blank(kind))
            }}
            selectLevel={changeLevel}
            update={update}
            explain={() => open('levels')}
            submit={submit}
          />
          <Preview
            pixels={pixels}
            setPixels={setPixels}
            key={result ? 'generated' : 'empty'}
            result={result}
            kind={draft.kind}
            invalid={Object.keys(issues).length > 0}
            busy={busy}
          />
        </div>
      </main>
      <footer className="wrap">
        <div>
          <strong>QUBI</strong> <span>Make it. Scan it. Keep it.</span>
        </div>
        <p>
          Les QR codes statiques fonctionnent sans QUBI. Un lien reste utilisable tant que sa destination
          est accessible.
        </p>
      </footer>
      {topic && <Guide topic={topic} close={() => open(undefined)} />}
    </>
  )
}
