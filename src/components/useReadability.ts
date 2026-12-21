import { useEffect, useMemo, useState } from 'react'
import type { Matrix } from '../features/qr-generator/model'
import { classic, logoWindow, styleName, type Style } from '../features/qr-generator/style'
import { svgSource, svgUri } from '../features/qr-generator/services/render'
import { check, risks } from '../features/qr-generator/services/readability'

type Verdict = 'pending' | 'verified' | 'risk' | 'failed' | 'unavailable' | 'blocked'
export type Review = {
  state: Verdict
  message: string
  src: string
  fallback: boolean
  canvas?: HTMLCanvasElement
}
export const labels = {
  pending: 'Vérification…',
  verified: 'Décodage réussi',
  risk: 'Risque de lecture',
  failed: 'Échec de décodage',
  unavailable: 'Vérification indisponible',
  blocked: 'Logo incompatible',
}
export function useReadability(matrix: Matrix | null, style: Style, pixels: number) {
  const [attempt, retry] = useState(0)
  const source = useMemo(() => {
    if (!matrix) return null
    const blocked = !!style.logo && !logoWindow(matrix, style)
    const svg = svgSource(matrix, blocked ? classic : style)
    return { matrix, style, svg, src: svgUri(svg), blocked }
  }, [matrix, style])
  const request = useMemo(() => ({ source, pixels, attempt }), [source, pixels, attempt])
  const [answer, setAnswer] = useState<{ request: typeof request; review: Review }>()
  useEffect(() => {
    setAnswer(undefined)
    if (!source || source.blocked) return
    const { matrix, style, svg, src } = source
    const controller = new AbortController()
    const timer = setTimeout(async () => {
      function done(review: Review) {
        if (!controller.signal.aborted) setAnswer({ request, review })
      }
      try {
        const warnings = risks(matrix, style, pixels)
        const canvas = await check(matrix, style, svg, pixels, controller.signal)
        if (!canvas) {
          const fallback = styleName(style) !== 'Classic'
          done({
            state: 'failed',
            fallback,
            src: fallback ? svgUri(svgSource(matrix)) : src,
            message: fallback
              ? [
                  ...warnings,
                  'Aperçu remplacé par Classic. Ajuste ton design ou applique Classic pour le tester avant export.',
                ].join(' ')
              : 'Essaie une résolution supérieure ou raccourcis le contenu. Export bloqué.',
          })
          return
        }
        done({
          state: warnings.length ? 'risk' : 'verified',
          message: warnings.length
            ? 'Décodé en test. ' + warnings.join(' ')
            : 'SVG et PNG relus ici. Teste aussi le code à sa taille finale.',
          src,
          canvas,
          fallback: false,
        })
      } catch {
        done({
          state: 'unavailable',
          message: 'Export bloqué. Réessaie ou change de navigateur.',
          src,
          fallback: false,
        })
      }
    }, 150)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [request, source, pixels])
  const initial: Review | null = source
    ? {
        state: source.blocked ? 'blocked' : 'pending',
        src: source.src,
        fallback: source.blocked,
        message: source.blocked
          ? 'Aperçu Classic. Change la taille du logo ou retire-le pour réactiver le test.'
          : 'Comparaison locale avec ton contenu.',
      }
    : null
  return {
    review: answer?.request === request ? answer.review : initial,
    retry: () => retry((a) => a + 1),
  }
}
