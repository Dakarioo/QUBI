import { route } from '../app/navigation'
import { memo, useEffect, useState } from 'react'
import {
  ArrowUpRight,
  Copy,
  FolderPlus,
  Folder,
  LibraryBig,
  Plus,
  Trash2,
  LockKeyhole,
  Download,
  Upload,
  Settings2,
} from 'lucide-react'
import { Pager } from '../components/TaskDialog'
import { formats } from '../components/formats'
import { kinds } from '../features/qr-generator/model'
import { generate } from '../features/qr-generator/services/generate'
import { svgSource, svgUri } from '../features/qr-generator/services/render'
import { type Action, Manage, durability } from '../features/library/Forms'
import { empty, needsKey, search, styleOf, type Catalog, type Item } from '../features/library/model'
import { errorText, list } from '../features/library/storage'
import { merge, parseBackup } from '../features/library/backup'
import hello from '../assets/hello.svg?inline'
import '../styles/workspace.css'

const labels = Object.fromEntries(kinds.map((k) => [k, formats[k][1]]))
const Thumb = memo(function Thumb({ item, c }: { item: Item; c: Catalog }) {
  if (needsKey(item.draft))
    return (
      <span>
        <LockKeyhole /> Clé à ressaisir
      </span>
    )
  try {
    const result = generate(item.draft, item.level)
    if (result.ok)
      return (
        <img alt={'Aperçu de ' + item.name} src={svgUri(svgSource(result.matrix, styleOf(item, c)))} />
      )
  } catch {
    /* Invalid or incompatible restored composition. */
  }
  return <span>À vérifier dans le Studio</span>
})
const initial = { q: '', kind: '', group: '*', alpha: false }
export default function Library() {
  const [c, set] = useState<Catalog>(empty)
  const [filter, apply] = useState(initial)
  const [page, go] = useState(0)
  const [action, open] = useState<Action>()
  const [error, warn] = useState('')
  const [notice, say] = useState('')
  const [state, status] = useState<'reading' | 'ok' | 'failed'>('reading')
  useEffect(() => {
    let active = true
    function reload() {
      list()
        .then((data) => {
          if (active) {
            set(data)
            status('ok')
          }
        })
        .catch((e) => {
          if (active) {
            warn(errorText(e))
            status('failed')
          }
        })
    }
    reload()
    function resume(event: PageTransitionEvent) {
      if (event.persisted) {
        open(undefined)
        warn('')
        say('')
        reload()
      }
    }
    window.addEventListener('pageshow', resume)
    return () => {
      window.removeEventListener('pageshow', resume)
      active = false
    }
  }, [])
  const group = c.groups.find((g) => g.id === filter.group)
  const found = search(c, filter.q, filter.kind, filter.group, filter.alpha, labels)
  const limit = 8
  const current = Math.min(page, Math.max(0, Math.ceil(found.length / limit) - 1))
  function update(patch: Partial<typeof filter>) {
    apply({ ...filter, ...patch })
    go(0)
  }
  async function restore(file: File) {
    warn('')
    say('Vérification de la sauvegarde…')
    try {
      const data = await parseBackup(file)
      const merged = merge(c, data)
      open({ kind: 'restore', data, addedGroups: merged.groups.length - c.groups.length })
    } catch (e) {
      warn(errorText(e))
    } finally {
      say('')
    }
  }
  const folders = [
    ['*', 'Toutes les créations'],
    ['', 'Sans collection'],
    ...c.groups.map((g) => [g.id, g.name]),
  ]
  return (
    <div className="wrap space4">
      <div className="row4 mast">
        <div>
          <h1>
            Ma <span className="marked">bibliothèque.</span>
          </h1>
          <p>
            {c.items.length} création{c.items.length === 1 ? '' : 's'} · Sur ce navigateur uniquement
          </p>
        </div>
        <a href={route('/studio')} className="action">
          <Plus />
          Créer un QR
        </a>
      </div>
      <div role="status">{notice}</div>
      {error && (
        <p role="alert" className="issue4">
          {error}
        </p>
      )}
      {state === 'reading' ? (
        <p>Lecture de la bibliothèque…</p>
      ) : state === 'failed' ? (
        <div className="box4 stack4">
          <h2>Bibliothèque indisponible</h2>
          <p>{durability}</p>
          <div className="actions4">
            <button className="btn4" onClick={() => location.reload()}>
              Réessayer
            </button>
            <button className="btn4 danger" onClick={() => open({ kind: 'clear' })}>
              Effacer la bibliothèque
            </button>
          </div>
        </div>
      ) : (
        <div className="libraryGrid">
          <aside className="stack4">
            <section className="box4 stack4 folders">
              <h2>
                <Folder /> Collections
              </h2>
              <div className="folderList">
                {folders.map(([id, label]) => (
                  <button
                    key={id}
                    aria-pressed={filter.group === id}
                    onClick={() => update({ group: id })}
                  >
                    {label}
                    <b>{id === '*' ? c.items.length : c.items.filter((i) => i.group === id).length}</b>
                  </button>
                ))}
              </div>
              <label className="compactFolder">
                Collection
                <select value={filter.group} onChange={(e) => update({ group: e.target.value })}>
                  {folders.map(([id, label]) => (
                    <option key={id} value={id}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
              <button className="btn4" onClick={() => open({ kind: 'group' })}>
                <FolderPlus />
                Nouvelle collection
              </button>
            </section>
            <details className="box4 backup">
              <summary>Sauvegardes et données</summary>
              <div className="stack4">
                <p>{durability}</p>
                <small>500 créations · 60 collections · 16 Mio au total</small>
                <button className="btn4" onClick={() => open({ kind: 'export' })}>
                  <Download />
                  Exporter en JSON
                </button>
                <label className="btn4 file4">
                  <Upload />
                  Restaurer un JSON
                  <input
                    type="file"
                    accept=".json,application/json"
                    onChange={(e) => {
                      const f = e.target.files?.[0]
                      e.target.value = ''
                      if (f) void restore(f)
                    }}
                  />
                </label>
                <button className="link4 destructive" onClick={() => open({ kind: 'clear' })}>
                  Effacer la bibliothèque
                </button>
              </div>
            </details>
          </aside>
          <section className="stack4 entries">
            {group && (
              <div className="row4">
                <div>
                  <h2>{group.name}</h2>
                  <p>{group.description}</p>
                </div>
                <div className="actions4">
                  <button className="btn4" onClick={() => open({ kind: 'group', group })}>
                    Modifier la collection
                  </button>
                  <button
                    className="btn4"
                    aria-label="Supprimer la collection"
                    onClick={() => open({ kind: 'remove', group })}
                  >
                    <Trash2 />
                  </button>
                </div>
              </div>
            )}
            <div className="filters4">
              <label>
                Rechercher
                <input
                  type="search"
                  autoComplete="off"
                  placeholder="Nom, type ou collection"
                  value={filter.q}
                  onChange={(e) => update({ q: e.target.value })}
                />
              </label>
              <label>
                Type
                <select value={filter.kind} onChange={(e) => update({ kind: e.target.value })}>
                  <option value="">Tous les types</option>
                  {kinds.map((k) => (
                    <option key={k} value={k}>
                      {labels[k]}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Trier par
                <select
                  value={filter.alpha ? 'name' : 'date'}
                  onChange={(e) => update({ alpha: e.target.value === 'name' })}
                >
                  <option value="date">Plus récents</option>
                  <option value="name">Nom de A à Z</option>
                </select>
              </label>
            </div>
            {!found.length ? (
              <div className="box4 empty4">
                <img src={hello} alt="" />
                <h2>
                  {filter.q || filter.kind
                    ? 'Aucun résultat'
                    : filter.group !== '*'
                      ? 'Cette collection est vide.'
                      : 'Ton premier QR t’attend.'}
                </h2>
                <p>
                  {filter.q || filter.kind
                    ? 'Essaie un autre nom, type ou filtre.'
                    : filter.group !== '*'
                      ? 'Déplace une création ici ou enregistre un nouveau QR depuis le Studio.'
                      : 'Génère ton code dans le Studio puis choisis « Enregistrer dans la bibliothèque ». Rien ne se sauvegarde automatiquement.'}
                </p>
                {filter.q || filter.kind ? (
                  <button className="btn4" onClick={() => update(initial)}>
                    Effacer les filtres
                  </button>
                ) : (
                  <a className="btn4" href={route('/studio')}>
                    <LibraryBig />
                    Ouvrir le Studio
                  </a>
                )}
              </div>
            ) : (
              <>
                <div className="cards4">
                  {found.slice(current * limit, (current + 1) * limit).map((item) => (
                    <article className="box4 card4" key={item.id}>
                      <div className="thumb4">
                        <Thumb item={item} c={c} />
                      </div>
                      <div className="cardBody">
                        <small>
                          {labels[item.draft.kind]} ·{' '}
                          {new Date(item.updated).toLocaleDateString('fr-FR')}
                        </small>
                        <h3>{item.name}</h3>
                        <p>{c.groups.find((g) => g.id === item.group)?.name ?? 'Sans collection'}</p>
                        <a
                          className="btn4 lime"
                          href={route('/studio', '#edit=' + encodeURIComponent(item.id))}
                        >
                          Ouvrir et exporter <ArrowUpRight />
                        </a>
                        <div className="row4">
                          <button
                            title="Renommer ou déplacer"
                            aria-label="Renommer ou déplacer"
                            onClick={() => open({ kind: 'edit', item })}
                          >
                            <Settings2 />
                          </button>
                          <button
                            aria-label="Dupliquer"
                            title="Dupliquer"
                            onClick={() => open({ kind: 'copy', item })}
                          >
                            <Copy />
                          </button>
                          <button
                            aria-label="Supprimer"
                            title="Supprimer"
                            className="destructive"
                            onClick={() => open({ kind: 'delete', item })}
                          >
                            <Trash2 />
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
                <Pager
                  page={current}
                  total={found.length}
                  limit={limit}
                  onPage={(n) => {
                    go(n)
                    document.querySelector('.entries')?.scrollIntoView()
                  }}
                />
              </>
            )}
          </section>
        </div>
      )}
      {action && (
        <Manage
          action={action}
          catalog={c}
          close={() => open(undefined)}
          done={(next, m) => {
            set(next)
            say(m)
            warn('')
            status('ok')
            if (
              action.kind === 'remove' ||
              action.kind === 'clear' ||
              action.kind === 'restore' ||
              action.kind === 'edit' ||
              action.kind === 'copy'
            )
              update(initial)
          }}
        />
      )}
    </div>
  )
}
