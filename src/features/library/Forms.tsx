import { useState, type ReactNode } from 'react'
import { TaskDialog } from '../../components/TaskDialog'
import { download } from '../qr-generator/exporters'
import type { Style } from '../qr-generator/style'
import { backup, merge } from './backup'
import { needsKey, LibraryError, type Catalog, type Group, type Item } from './model'
import { change, clearAll, editItem, errorText, list, removeGroup, save, saveGroup } from './storage'

const privacy =
  'Ces données peuvent être privées. QUBI les conserve dans ce navigateur sans chiffrement par l’application. Toute personne ayant accès à ce profil peut les consulter.'
export const durability =
  'Aucune synchronisation. La navigation privée ou l’effacement des données du site peuvent vider ta bibliothèque. Exporte une sauvegarde pour la transférer ou la récupérer.'
function Fields({
  name,
  rename,
  group,
  move,
  groups,
}: {
  name: string
  rename: (v: string) => void
  group: string
  move: (v: string) => void
  groups: Group[]
}) {
  return (
    <>
      <label>
        Nom de la création
        <input required maxLength={80} value={name} onChange={(e) => rename(e.target.value)} />
      </label>
      <label>
        Collection
        <select value={group} onChange={(e) => move(e.target.value)}>
          <option value="">Sans collection</option>
          {groups.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name}
            </option>
          ))}
        </select>
      </label>
    </>
  )
}
function Consent({ text = privacy }: { text?: string }) {
  return (
    <label className="consent">
      <input type="checkbox" required />
      <span>{text} Je confirme mon choix.</span>
    </label>
  )
}
type SaveProps = {
  input: Pick<Item, 'draft' | 'level' | 'pixels'> & { style: Style }
  previous?: Item
  onSave: (i: Item) => void
}
export function SaveCreation({ input, previous, onSave }: SaveProps) {
  const [groups, setGroups] = useState<Group[]>()
  const [name, rename] = useState(previous?.name ?? '')
  const [group, move] = useState(previous?.group ?? '')
  const [copy, setCopy] = useState(false)
  const [error, setError] = useState('')
  const update = previous && !copy
  return (
    <div className="save4">
      <button
        className="btn4 lime"
        onClick={async () => {
          setError('')
          try {
            setGroups((await list()).groups)
            rename(previous?.name ?? '')
            move(previous?.group ?? '')
            setCopy(false)
          } catch (e) {
            setError(errorText(e))
          }
        }}
      >
        {previous ? 'Enregistrer les modifications' : 'Enregistrer dans la bibliothèque'}
      </button>
      {error && (
        <p role="alert" className="issue4">
          {error}
        </p>
      )}
      {groups && (
        <TaskDialog
          title="Enregistrement local"
          close={() => setGroups(undefined)}
          disabled={!name.trim()}
          accept={update ? 'Mettre à jour' : previous ? 'Créer la copie' : 'Enregistrer'}
          submit={async () => {
            try {
              onSave(await save({ ...input, name, group }, update ? previous : undefined))
            } catch (e) {
              throw Error(errorText(e))
            }
          }}
        >
          {previous && (
            <label>
              Destination
              <select
                value={copy ? 'copy' : 'update'}
                onChange={(e) => setCopy(e.target.value === 'copy')}
              >
                <option value="update">Remplacer « {previous.name} »</option>
                <option value="copy">Créer une copie indépendante</option>
              </select>
            </label>
          )}
          <Fields {...{ name, rename, group, move, groups }} />
          <p>{durability}</p>
          {needsKey(input.draft) && (
            <strong>
              La clé Wi-Fi sera exclue, même de la sauvegarde. Ressaisis-la pour reconstruire le code.
            </strong>
          )}
          {input.style.logo && <strong>Le logo sera conservé avec cette création.</strong>}
          <Consent />
        </TaskDialog>
      )}
    </div>
  )
}

export type Action =
  | { kind: 'copy' | 'edit' | 'delete'; item: Item }
  | { kind: 'group'; group?: Group }
  | { kind: 'remove'; group: Group }
  | { kind: 'clear' | 'export' }
  | { kind: 'restore'; data: Catalog; addedGroups: number }
export function Manage({
  action: a,
  catalog: c,
  close,
  done,
}: {
  action: Action
  catalog: Catalog
  close: () => void
  done: (c: Catalog, message: string) => void
}) {
  const item = 'item' in a ? a.item : undefined
  const folder = 'group' in a ? a.group : undefined
  const [name, rename] = useState(
    a.kind === 'copy' ? a.item.name.slice(0, 72) + ' · copie' : (item?.name ?? folder?.name ?? ''),
  )
  const [group, move] = useState(item?.group ?? '')
  const [description, describe] = useState(folder?.description ?? '')
  const [erase, setErase] = useState(false)
  function dialog(
    title: string,
    accept: string,
    body: ReactNode,
    run: () => Promise<Catalog | void>,
    message: string,
    danger = false,
    disabled = false,
  ) {
    return (
      <TaskDialog
        {...{ title, accept, close, danger, disabled }}
        submit={async () => {
          try {
            done((await run()) ?? c, message)
          } catch (e) {
            throw Error(errorText(e))
          }
        }}
      >
        {body}
      </TaskDialog>
    )
  }
  switch (a.kind) {
    case 'edit':
    case 'copy': {
      const copy = a.kind === 'copy'
      return dialog(
        copy ? 'Dupliquer' : 'Renommer ou déplacer',
        copy ? 'Dupliquer' : 'Enregistrer',
        <>
          <Fields {...{ name, rename, group, move, groups: c.groups }} />
          {copy && <Consent />}
        </>,
        () => editItem(a.item, a.kind, name, group),
        copy ? 'Copie créée.' : 'Création mise à jour.',
        false,
        !name.trim(),
      )
    }
    case 'delete':
      return dialog(
        'Supprimer cette création ?',
        'Supprimer',
        <p>« {a.item.name} » sera retirée de ce navigateur. Cette action est irréversible.</p>,
        () => editItem(a.item, 'delete', '', group),
        'Création supprimée.',
        true,
      )
    case 'group':
      return dialog(
        folder ? 'Modifier la collection' : 'Nouvelle collection',
        folder ? 'Enregistrer' : 'Créer',
        <>
          <label>
            Nom de la collection
            <input required maxLength={80} value={name} onChange={(e) => rename(e.target.value)} />
          </label>
          <label>
            Description facultative
            <textarea maxLength={300} value={description} onChange={(e) => describe(e.target.value)} />
          </label>
        </>,
        () => saveGroup(name, description, folder),
        'Collection enregistrée.',
        false,
        !name.trim(),
      )
    case 'remove': {
      const members = c.items.filter((i) => i.group === a.group.id)
      return dialog(
        'Supprimer la collection ?',
        'Supprimer la collection',
        <>
          <p>
            « {a.group.name} » contient {members.length} création(s).
          </p>
          <label>
            Que faire des créations ?
            <select
              value={erase ? 'delete' : 'keep'}
              onChange={(e) => setErase(e.target.value === 'delete')}
            >
              <option value="keep">Conserver sans collection</option>
              <option value="delete">Supprimer aussi les créations</option>
            </select>
          </label>
          {erase && (
            <Consent text="Les créations seront également supprimées. Cette action est irréversible." />
          )}
        </>,
        () => removeGroup(a.group, erase, members),
        'Collection supprimée.',
        true,
      )
    }
    case 'clear':
      return dialog(
        'Effacer la bibliothèque ?',
        'Tout effacer',
        <Consent text="Effacer toutes les créations, collections et images de ce navigateur, y compris les données illisibles. Cette opération est irréversible." />,
        clearAll,
        'Bibliothèque effacée.',
        true,
      )
    case 'export':
      return dialog(
        'Sauvegarde JSON',
        'Télécharger la sauvegarde',
        <Consent text="Le fichier contient tes créations et logos en clair. Protège-le et ne le partage pas sans précaution." />,
        async () => {
          const current = await list()
          download(backup(current))
          return current
        },
        'Téléchargement demandé.',
      )
    case 'restore': {
      const count = a.data.items.filter((i) => !c.items.some((x) => x.id === i.id)).length
      const folders = a.addedGroups
      return dialog(
        'Fusionner la sauvegarde ?',
        'Importer',
        <>
          <p>
            {count} création(s) à ajouter et {a.data.items.length - count} conflit(s) ignoré(s). Les
            créations locales de même identifiant restent intactes.
          </p>
          <p>
            {folders} nouvelle(s) collection(s). Les collections de même identifiant ou nom sont
            regroupées.
          </p>
          <Consent />
        </>,
        () =>
          change((current) => {
            const revisions = (catalog: Catalog) =>
              [...catalog.groups, ...catalog.items]
                .map((r) => r.id + '-' + r.updated)
                .sort()
                .join(',')
            if (revisions(current) !== revisions(c))
              throw new LibraryError('La bibliothèque a changé. Actualise avant de fusionner.')
            return merge(current, a.data)
          }),
        'Sauvegarde fusionnée.',
      )
    }
  }
}
