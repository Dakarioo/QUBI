import { useEffect, useMemo, useRef, useState } from 'react'
import { FileSpreadsheet, FileDown, Download, ArrowRight, Pencil, Upload, X } from 'lucide-react'
import { Design } from '../components/Design'
import { Pager, TaskDialog } from '../components/TaskDialog'
import { formats } from '../components/formats'
import { levels, type Level } from '../features/qr-generator/model'
import { generate, capacity } from '../features/qr-generator/services/generate'
import { svgSource, svgUri } from '../features/qr-generator/services/render'
import { classic, styleName, logoWindow } from '../features/qr-generator/style'
import { download } from '../features/qr-generator/exporters'
import {
  columns,
  fields,
  mapRow,
  mappingError,
  readCSV,
  type Sheet,
  type Source,
} from '../features/batch/csv'
import { errorCSV, runBatch, type Outcome, type Options } from '../features/batch/pipeline'
import '../styles/studio.css'
import '../styles/creative.css'
import '../styles/workspace.css'

const example =
  'nom;type;contenu;objet;message;security;password;hidden;firstName;organization;job;email;phone;website\r\n' +
  [
    'affiche;url;https://example.org',
    'invitation;text;"Bonjour ; bienvenue !"',
    'courrier;email;hello@example.org;Bonjour;Merci',
    'appel;phone;+33612345678',
    'rappel;sms;+33612345678;;À bientôt',
    'visiteurs;wifi;Accueil;;;nopass;;non',
    'carte;contact;Dupont;;;;;;Lou;Studio;Designer;lou@example.org;+33612345678;https://example.org',
  ]
    .map((line) => line + ';'.repeat(14 - line.replace(/"[^"]*"/g, '').split(';').length))
    .join('\r\n')
function textFile(name: string, data: string) {
  download({ name, blob: new Blob([data], { type: 'text/csv;charset=utf-8' }) })
}

function Mapping({ sheet, update }: { sheet: Sheet; update: (sheet: Sheet) => void }) {
  function select(key: (typeof fields)[number]) {
    return (
      <label key={key}>
        {columns[key][0]}
        <select
          value={sheet.mapping[key]}
          onChange={(e) =>
            update({ ...sheet, mapping: { ...sheet.mapping, [key]: Number(e.target.value) } })
          }
        >
          <option value="-1">Non associée</option>
          {sheet.headers.map((h, i) => (
            <option key={i} value={i}>
              {h}
            </option>
          ))}
        </select>
      </label>
    )
  }
  return (
    <div className="box4 stack4">
      <h2>
        <span className="step">2</span>Associer les colonnes
      </h2>
      <div className="map4">{fields.slice(0, 3).map(select)}</div>
      <p>
        Utilise un nom public sans donnée privée. Un nom vide reçoit un numéro. Le contenu correspond au
        lien, texte, e-mail, numéro, SSID ou nom de famille.
      </p>
      <details>
        <summary>Champs complémentaires</summary>
        <p>
          Pour un réseau, associe sa sécurité (WPA, WEP ou nopass) et sa clé si nécessaire. Pour un SMS,
          associe aussi le message.
        </p>
        <div className="map4">{fields.slice(3).map(select)}</div>
      </details>
      {mappingError(sheet.mapping) && (
        <p className="issue4" role="alert">
          {mappingError(sheet.mapping)}
        </p>
      )}
    </div>
  )
}
function Correction({
  row,
  sheet,
  close,
  update,
}: {
  row: Source
  sheet: Sheet
  close: () => void
  update: (s: Sheet) => void
}) {
  const [cells, set] = useState(sheet.headers.map((_, i) => row.cells[i] ?? ''))
  return (
    <TaskDialog
      title={'Ligne ' + row.number}
      accept="Appliquer"
      close={close}
      submit={() =>
        update({ ...sheet, rows: sheet.rows.map((r) => (r === row ? { ...row, cells } : r)) })
      }
    >
      <p>
        Correction en mémoire uniquement.
        {row.cells.length > sheet.headers.length && ' Les champs excédentaires seront retirés.'}
      </p>
      {sheet.headers.map((h, i) => {
        const attrs = {
          value: cells[i],
          onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
            set(cells.map((v, j) => (i === j ? e.target.value : v))),
        }
        return (
          <label key={i}>
            {h}
            {i === sheet.mapping.password ? (
              <input type="password" autoComplete="new-password" {...attrs} />
            ) : (
              <textarea spellCheck={false} rows={2} {...attrs} />
            )}
          </label>
        )
      })}
    </TaskDialog>
  )
}

export default function Batch() {
  const [sheet, setSheet] = useState<Sheet>()
  const [fileName, name] = useState('')
  const [issue, warn] = useState('')
  const [editing, edit] = useState<Source>()
  const [options, setOptions] = useState<Options>({
    level: 'M',
    style: classic,
    pixels: 512,
    format: 'svg',
  })
  const { level, style, pixels, format } = options
  const [results, progress] = useState<Outcome[]>([])
  const [zip, output] = useState<Blob | null>(null)
  const [phase, setPhase] = useState<'ready' | 'running' | 'done' | 'cancelled' | 'error'>('ready')
  const active = phase === 'running'
  const [loading, load] = useState(false)
  const [exclude, ignore] = useState(false)
  const [page, go] = useState(0)
  const [errorsOnly, filter] = useState(false)
  const controller = useRef<AbortController | null>(null)
  useEffect(() => () => controller.current?.abort(), [])
  const rows = useMemo(() => sheet?.rows.map((r) => mapRow(r, sheet, level)) ?? [], [sheet, level])
  const sample = useMemo(() => {
    const draft = rows.find((r) => r.draft)?.draft
    if (draft) {
      const result = generate(draft, level)
      if (result.ok) return result.matrix
    }
    return null
  }, [rows, level])
  const [reveal, show] = useState(false)
  const sampleSrc = useMemo(() => {
    if (!reveal || !sample || (style.logo && !logoWindow(sample, style))) return null
    return svgUri(svgSource(sample, style))
  }, [reveal, sample, style])
  const invalid = rows.filter((r) => r.error).length
  const success = results.filter((r) => r.file).length
  const failed = results.length - success
  const preview = rows
    .map((r, i) => ({ ...r, ...results[i], index: i }))
    .filter((r) => !errorsOnly || r.error)
  const limit = 6
  const valid = rows.length - invalid
  const allowed = !!valid && (!invalid || exclude)
  function reset() {
    setPhase('ready')
    progress([])
    output(null)
    warn('')
    filter(false)
    go(0)
  }
  function update(s: Sheet) {
    reset()
    show(false)
    setSheet(s)
    ignore(false)
  }
  function configure(p: Partial<Options>) {
    reset()
    setOptions({ ...options, ...p })
    if (p.level) {
      ignore(false)
      show(false)
    }
  }
  async function read(file: File) {
    reset()
    show(false)
    load(true)
    setSheet(undefined)
    name('')
    try {
      const s = await readCSV(file)
      update(s)
      name(file.name)
    } catch (e) {
      warn(e instanceof Error ? e.message : 'Fichier illisible.')
    } finally {
      load(false)
    }
  }
  async function start() {
    if (active || !allowed || controller.current) return
    show(false)
    reset()
    const ctl = new AbortController()
    controller.current = ctl
    setPhase('running')
    try {
      const archive = await runBatch(rows, options, ctl.signal, progress)
      output(archive)
      setPhase('done')
    } catch {
      if (ctl.signal.aborted) setPhase('cancelled')
      else {
        setPhase('error')
        warn('Archive impossible à préparer. Réduis le nombre de lignes ou la taille des images.')
      }
    } finally {
      controller.current = null
    }
  }
  return (
    <div className="wrap space4 batch4">
      <div className="mast row4">
        <div>
          <h1>
            Batch <span className="marked">Studio.</span>
          </h1>
          <p>Un CSV, un design commun, une archive ZIP. Tout reste sur ton appareil.</p>
        </div>
        <button className="btn4" onClick={() => textFile('qubi-exemple.csv', '\uFEFF' + example)}>
          <FileDown />
          Exemple CSV
        </button>
      </div>
      <div className="batchGrid">
        <fieldset
          className="stack4 setup"
          disabled={active || loading}
          aria-label="Configuration du lot"
        >
          <section className="box4 stack4">
            <h2>
              <span className="step">1</span>Importer un CSV
            </h2>
            <label className="drop4 file4">
              <FileSpreadsheet />
              {fileName || 'Choisir un fichier CSV'}
              <span>
                <Upload />
                {fileName ? 'Remplacer' : 'Parcourir'}
              </span>
              <input
                type="file"
                accept=".csv,text/csv"
                onChange={(e) => {
                  const f = e.target.files?.[0]
                  e.target.value = ''
                  if (f) void read(f)
                }}
              />
            </label>
            <p>
              UTF-8 · Virgule ou point-virgule · 1 Mio max. · 250 lignes de données · 3 à 32 colonnes
              avec en-têtes.
            </p>
            <p>
              Types acceptés · url, text, email, phone, sms, wifi et contact. Les lots ne sont jamais
              ajoutés à ta bibliothèque.
            </p>
            {loading && <p role="status">Lecture du fichier…</p>}
            {issue && (
              <p className="issue4" role="alert">
                {issue}
              </p>
            )}
          </section>
          {sheet && (
            <>
              <Mapping {...{ sheet, update }} />
              <a href="#production" className="link4 jump4">
                Aller à la production
              </a>
              <section className="box4 stack4" id="rows4">
                <h2>
                  <span className="step">3</span>Vérifier les lignes
                </h2>
                <div className="row4">
                  <b>
                    {valid} valide(s) · {invalid} invalide(s)
                  </b>
                  <label className="inline4">
                    <input
                      type="checkbox"
                      checked={errorsOnly}
                      onChange={(e) => {
                        go(0)
                        filter(e.target.checked)
                      }}
                    />
                    Erreurs uniquement
                  </label>
                </div>
                <p>
                  Les numéros comptent les enregistrements à partir de 2. Le contenu reste masqué jusqu’à
                  l’ouverture d’une ligne.
                </p>
                {preview.slice(page * limit, (page + 1) * limit).map((r) => (
                  <div key={r.number} className="line4">
                    <b>#{r.number}</b>
                    <div>
                      <strong>{r.file || r.name || 'Nom automatique'}</strong>
                      <p className={r.error ? 'issue4' : ''}>
                        {r.error ??
                          (r.file
                            ? 'Généré'
                            : r.draft
                              ? formats[r.draft.kind][1] +
                                (phase === 'cancelled' ? ' · Non traitée' : ' · Valide')
                              : 'En attente')}
                      </p>
                      {r.warning && <p className="issue4">{r.warning}</p>}
                    </div>
                    <button
                      className="btn4"
                      aria-label={'Modifier la ligne ' + r.number}
                      onClick={() => edit(sheet.rows[r.index])}
                    >
                      <Pencil />
                    </button>
                  </div>
                ))}
                {!preview.length && <p>Aucune erreur à afficher.</p>}
                <Pager
                  page={page}
                  total={preview.length}
                  limit={limit}
                  onPage={(n) => {
                    go(n)
                    document.getElementById('rows4')?.scrollIntoView()
                  }}
                />
                {invalid > 0 && (
                  <label className="consent">
                    <input
                      type="checkbox"
                      checked={exclude}
                      onChange={(e) => {
                        reset()
                        ignore(e.target.checked)
                      }}
                    />
                    Exclure les {invalid} lignes invalides de la génération et les inclure dans le
                    rapport.
                  </label>
                )}
              </section>
              <div className="box4 styling4">
                <h2>
                  <span className="step">4</span>Personnaliser le lot
                </h2>
                <p>
                  Les tailles de logo sont proposées selon la première ligne valide. Chaque code sera
                  testé séparément. Les incompatibilités seront signalées.
                </p>
                {sample && (
                  <div className="sample4">
                    <button className="link4" aria-expanded={reveal} onClick={() => show(!reveal)}>
                      {reveal ? 'Masquer le QR' : 'Afficher le premier QR valide'}
                    </button>
                    {reveal &&
                      (sampleSrc ? (
                        <figure>
                          <img alt="Premier code du lot" src={sampleSrc} />
                          <figcaption>
                            Aperçu avant le test de lecture. Son contenu peut être scanné.
                          </figcaption>
                        </figure>
                      ) : (
                        <p className="issue4">Logo incompatible avec ce code.</p>
                      ))}
                  </div>
                )}
                <Design
                  matrix={sample}
                  style={style}
                  set={(style) => {
                    if (!controller.current) configure({ style })
                  }}
                />
              </div>
            </>
          )}
        </fieldset>
        <aside id="production" className="box4 stack4 production">
          <div className="productionHead">
            <h2>Production</h2>
            <strong>{rows.length} ligne(s)</strong>
          </div>
          <fieldset disabled={active || loading} className="stack4">
            <div className="map4">
              <label>
                Correction
                <select value={level} onChange={(e) => configure({ level: e.target.value as Level })}>
                  {levels.map((l) => (
                    <option key={l}>{l}</option>
                  ))}
                </select>
              </label>
              <label>
                Format
                <select
                  value={format}
                  onChange={(e) => configure({ format: e.target.value as Options['format'] })}
                >
                  <option value="svg">SVG</option>
                  <option value="png">PNG</option>
                </select>
              </label>
              <label>
                {format === 'png' ? 'Taille PNG' : 'Test PNG'}
                <select
                  value={pixels}
                  onChange={(e) => configure({ pixels: Number(e.target.value) as 512 | 1024 })}
                >
                  <option value="512">512 px</option>
                  <option value="1024">1 024 px</option>
                </select>
              </label>
            </div>
          </fieldset>
          <p>
            {styleName(style)} · {capacity[level]} octets max. par QR, après encodage. Une ligne à la
            fois, jusqu’à 32 Mio de fichiers QR.
          </p>
          <div className="stats4" role="status">
            <b>
              {
                {
                  ready: 'À préparer',
                  running: 'Traitement…',
                  done: 'Terminé',
                  cancelled: 'Lot annulé',
                  error: 'Erreur ZIP',
                }[phase]
              }{' '}
              · {results.length} / {rows.length}
            </b>
            <progress value={results.length} max={rows.length || 1} aria-label="Lignes traitées" />
            <span>
              {success} succès · {failed} échecs ou exclusions
            </span>
          </div>
          {active ? (
            <button className="btn4 danger" onClick={() => controller.current?.abort()}>
              <X />
              Annuler le lot
            </button>
          ) : (
            <button className="btn4 lime" disabled={!allowed || loading} onClick={start}>
              Générer le lot <ArrowRight />
            </button>
          )}
          {results.length > 0 && (
            <a href="#rows4" className="link4">
              Consulter les résultats
            </a>
          )}
          {phase === 'cancelled' && (
            <p>
              Fichiers temporaires libérés. Les {rows.length - results.length} lignes restantes n’ont pas
              été traitées.
            </p>
          )}
          {phase === 'done' && !zip && (
            <p className="issue4" role="alert">
              Aucun QR généré. Consulte les erreurs et corrige les lignes.
            </p>
          )}
          {results.some((r) => r.warning) && (
            <p className="issue4">
              Risques de lecture signalés dans la liste. Vérifie les codes avant diffusion.
            </p>
          )}
          {zip && (
            <button
              className="btn4 dark4"
              onClick={() => download({ name: 'qubi-batch-export.zip', blob: zip })}
            >
              <Download />
              Télécharger le ZIP
            </button>
          )}
          {!active && (failed || invalid) > 0 && (
            <button
              className="btn4"
              onClick={() => textFile('errors.csv', errorCSV(results.length ? results : rows))}
            >
              Rapport d’erreurs CSV
            </button>
          )}
          <small>
            Les QR et leurs noms peuvent révéler des informations privées. Teste les fichiers à leur
            taille finale.
          </small>
        </aside>
      </div>
      {editing && sheet && (
        <Correction row={editing} sheet={sheet} close={() => edit(undefined)} update={update} />
      )}
    </div>
  )
}
