import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Check, ChevronDown, ImagePlus, Palette, RotateCcw, Shapes, Trash2 } from 'lucide-react'
import { blank, type Matrix } from '../features/qr-generator/model'
import {
  classic,
  modules,
  eyes,
  isHex,
  logoChoices,
  logoWindow,
  palettes,
  presets,
  sameColors,
  styleName,
  type Style,
  type Colors,
} from '../features/qr-generator/style'
import { generate } from '../features/qr-generator/services/generate'
import { svgSource, svgUri } from '../features/qr-generator/services/render'
import { readLogo } from '../features/qr-generator/services/logo'

const example = generate({ ...blank('text'), text: 'QUBI' }, 'M')
const samples = presets.map(({ style }) => (example.ok ? svgUri(svgSource(example.matrix, style)) : ''))
const names: Record<keyof Colors, string> = {
  ink: 'Modules',
  paper: 'Fond',
  frame: 'Cadres',
  center: 'Centres',
  shield: 'Fond du logo',
}
type Props = { style: Style; set: (s: Style) => void; matrix: Matrix | null }

function ColorPicker({
  label,
  value,
  update,
}: {
  label: string
  value: string
  update: (hex: string) => void
}) {
  const [draft, write] = useState(value)
  useLayoutEffect(() => write(value), [value])
  const invalid = !isHex(draft)
  return (
    <div className="picker">
      <b>{label}</b>
      <div>
        <input
          aria-label={label + ' · couleur'}
          type="color"
          value={value}
          onChange={(e) => update(e.target.value.toUpperCase())}
        />
        <input
          aria-label={label + ' · HEX'}
          autoComplete="off"
          spellCheck={false}
          value={draft}
          maxLength={7}
          aria-invalid={invalid}
          onChange={(e) => {
            const raw = e.target.value.toUpperCase()
            const next = isHex('#' + raw) ? '#' + raw : raw
            write(next)
            if (isHex(next)) update(next)
          }}
          onBlur={() => write(value)}
        />
      </div>
      {invalid && <small>Format attendu #123ABC</small>}
    </div>
  )
}

function Logo({ matrix, style, set }: Props) {
  const [error, warn] = useState('')
  const [loading, wait] = useState(false)
  const version = useRef(0)
  const current = useRef(style)
  current.current = style
  useEffect(
    () => () => {
      version.current++
    },
    [],
  )
  const choices = matrix ? logoChoices(matrix) : []
  const selected = matrix && logoWindow(matrix, style)
  async function load(file: File) {
    const id = ++version.current
    warn('')
    wait(true)
    try {
      const logo = await readLogo(file)
      if (id === version.current) set({ ...current.current, logo, logoSize: 'Petit' })
    } catch (e) {
      if (id === version.current) warn(e instanceof Error ? e.message : 'Import impossible.')
    } finally {
      if (id === version.current) wait(false)
    }
  }
  return (
    <div className="logoTools">
      <p className="hint">
        Le niveau H peut compenser davantage de données masquées. Il ne garantit pas la lecture.
      </p>
      {!matrix ? (
        <p>Génère ton code pour calculer la place disponible.</p>
      ) : !choices.length ? (
        <p role="status">
          {matrix.level === 'L'
            ? 'Choisis M, Q ou H puis génère à nouveau.'
            : 'Un motif technique occupe le centre. Essaie un contenu plus court ou un autre niveau.'}
        </p>
      ) : (
        <>
          <div className="uploadLine">
            {style.logo && <img src={style.logo} alt="Logo importé" />}
            <label className="upload">
              <ImagePlus />
              {loading ? 'Import…' : style.logo ? 'Remplacer' : 'Importer un logo'}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                disabled={loading}
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  e.target.value = ''
                  if (file) void load(file)
                }}
              />
            </label>
          </div>
          <p className="hint">PNG, JPEG ou WebP · 5 Mo max. Le fichier reste sur ton appareil.</p>
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          {style.logo && (
            <div className="sizes">
              {choices.map((w) => (
                <button
                  key={w.name}
                  aria-pressed={selected?.name === w.name}
                  onClick={() => set({ ...style, logoSize: w.name })}
                >
                  {w.name} · {w.side} × {w.side}
                </button>
              ))}
            </div>
          )}
          {selected && (
            <p className="hint">
              {selected.side ** 2} modules couverts ({selected.coverage.toFixed(1)} %), dont{' '}
              {selected.dark} foncés. Protection comprise.
            </p>
          )}
        </>
      )}
      {style.logo && (
        <>
          <ColorPicker
            label={names.shield}
            value={style.colors.shield}
            update={(shield) => set({ ...style, colors: { ...style.colors, shield } })}
          />
          <button
            className="subtle"
            onClick={() => {
              version.current++
              wait(false)
              set({
                ...style,
                logo: undefined,
                logoSize: 'Petit',
                colors: { ...style.colors, shield: classic.colors.shield },
              })
            }}
          >
            <Trash2 />
            Retirer le logo
          </button>
        </>
      )}
    </div>
  )
}

function ShapesPanel({ style, set }: Props) {
  return (
    <div className="shapeControls">
      <b>Modules</b>
      <div className="shapeList">
        {modules.map((m, i) => (
          <button key={m} aria-pressed={m === style.module} onClick={() => set({ ...style, module: m })}>
            <svg viewBox="0 0 22 22" aria-hidden="true" fill="currentColor">
              {[0, 1, 2, 3].map((j) => (
                <rect
                  key={j}
                  x={1 + (j % 2) * 10}
                  y={1 + Math.floor(j / 2) * 10}
                  width={i === 4 && j === 0 ? 19 : 9}
                  height="9"
                  rx={[0, 3.3, 4.5, 1.6, 4.5][i]}
                />
              ))}
            </svg>
            {m}
          </button>
        ))}
      </div>
      <b>Repères</b>
      <div className="shapeList">
        {eyes.map((eye, i) => (
          <button key={eye} aria-pressed={eye === style.eye} onClick={() => set({ ...style, eye })}>
            <svg viewBox="0 0 22 22" aria-hidden="true">
              <rect
                x="2"
                y="2"
                width="18"
                height="18"
                rx={[0, 5, 9, 3][i]}
                stroke="currentColor"
                strokeWidth={i === 3 ? 4 : 3}
                fill="none"
              />
              <rect x="7" y="7" width="8" height="8" fill="currentColor" rx={[0, 2, 4, 0][i]} />
            </svg>
            {eye}
          </button>
        ))}
      </div>
    </div>
  )
}

export function Design(props: Props) {
  const { style, set } = props
  const active = styleName(style)
  const [reset, clear] = useState(0)
  return (
    <section
      className="design"
      aria-label="Personnalisation"
      onFocus={(event) => {
        const target = event.target
        const mini = document.querySelector('.mini')
        if (mini && target.getBoundingClientRect().top < mini.getBoundingClientRect().bottom)
          target.scrollIntoView({ block: 'center' })
      }}
      onToggle={(event) => {
        const panel = event.target
        if (panel instanceof HTMLDetailsElement && panel.open && matchMedia('(max-width:900px)').matches)
          panel.querySelector('summary')?.scrollIntoView({ block: 'start' })
      }}
    >
      <div className="designHead">
        <h2>Modèles</h2>
        <button
          className="subtle"
          onClick={() => {
            clear((n) => n + 1)
            set(classic)
          }}
        >
          <RotateCcw />
          Réinitialiser
        </button>
      </div>
      <div className="gallery">
        {presets.map((p, i) => (
          <button
            key={p.name}
            aria-pressed={active === p.name}
            onClick={() => set({ ...p.style, logo: style.logo, logoSize: style.logoSize })}
          >
            <span style={{ background: p.style.colors.paper }}>
              <img src={samples[i]} alt="" />
              {active === p.name && <Check />}
            </span>
            {p.name}
          </button>
        ))}
      </div>
      <details name="tools">
        <summary>
          <Palette />
          Couleurs
          <ChevronDown />
        </summary>
        <div className="paletteList">
          {palettes.map(({ colors, name }) => (
            <button
              key={name}
              aria-pressed={sameColors(colors, style.colors)}
              onClick={() => set({ ...style, colors })}
            >
              <span>
                {[colors.paper, colors.ink, colors.frame, colors.center].map((c, i) => (
                  <i key={i} style={{ background: c }} />
                ))}
              </span>
              {name}
            </button>
          ))}
        </div>
        <div className="pickers">
          {(['ink', 'paper', 'frame', 'center'] as const).map((key) => (
            <ColorPicker
              key={key}
              label={names[key]}
              value={style.colors[key]}
              update={(v) => set({ ...style, colors: { ...style.colors, [key]: v } })}
            />
          ))}
        </div>
        <button className="subtle" onClick={() => set({ ...style, colors: classic.colors })}>
          <RotateCcw />
          Couleurs par défaut
        </button>
      </details>
      <details name="tools">
        <summary>
          <Shapes />
          Modules et repères
          <ChevronDown />
        </summary>
        <ShapesPanel {...props} />
      </details>
      <details name="tools">
        <summary>
          <ImagePlus />
          Logo central
          <ChevronDown />
        </summary>
        <Logo key={reset} {...props} />
      </details>
    </section>
  )
}
