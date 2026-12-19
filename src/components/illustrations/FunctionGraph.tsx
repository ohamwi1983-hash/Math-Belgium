import { useId } from 'react'
import type { IllustrationSpec } from '../../content/types'

type Props = Omit<Extract<IllustrationSpec, { kind: 'functionGraph' }>, 'caption'>

const X_LEFT = 70
const X_RIGHT = 610
const Y_BOTTOM = 250
const Y_TOP = 20
const SAMPLES = 80

/**
 * Trace la courbe réelle de `fn` sur [xMin, xMax], avec un point marqué. L'axe vertical est
 * planté à `xAxisMin` (0 par défaut) — qui peut être antérieur à `xMin` quand la courbe elle-même
 * ne démarre son tracé que plus loin, pour ne pas s'approcher d'une asymptote près de l'axe.
 */
export function FunctionGraph({ fn, xMin, xMax, xAxisMin = 0, xTicks, markX, markLabel, xAxisLabel, yAxisLabel }: Props) {
  // Id unique par figure : une page de chapitre garde toutes ses étapes (une seule visible) ;
  // un id fixe viserait le marqueur d'une étape cachée (display:none) et la flèche disparaîtrait.
  const markerId = `fg-arrow-${useId()}`
  const xs = Array.from({ length: SAMPLES + 1 }, (_, i) => xMin + ((xMax - xMin) * i) / SAMPLES)
  const ys = xs.map(fn)
  const yMax = Math.max(...ys, fn(markX))

  const xScale = (v: number) => X_LEFT + ((v - xAxisMin) / (xMax - xAxisMin)) * (X_RIGHT - X_LEFT)
  const yScale = (v: number) => Y_BOTTOM - (v / yMax) * (Y_BOTTOM - Y_TOP)

  const pathD = xs.map((x, i) => `${i === 0 ? 'M' : 'L'}${xScale(x).toFixed(2)},${yScale(ys[i]).toFixed(2)}`).join(' ')

  const markPixelX = xScale(markX)
  const markPixelY = yScale(fn(markX))

  return (
    <svg viewBox="0 0 640 290" role="img" aria-label={`Graphe de la fonction, courbe avec le point marqué ${markLabel}`}>
      <line x1={X_LEFT} y1={Y_BOTTOM} x2={X_LEFT} y2={Y_TOP} className="svg-line" strokeWidth="1.5" markerEnd={`url(#${markerId})`} />
      <line x1={X_LEFT} y1={Y_BOTTOM} x2={X_RIGHT} y2={Y_BOTTOM} className="svg-line" strokeWidth="1.5" markerEnd={`url(#${markerId})`} />
      <g className="svg-ink" fontFamily="IBM Plex Mono, monospace" fontSize="12.5">
        {xTicks.map((t) => (
          <text key={t} x={xScale(t)} y={Y_BOTTOM + 15} textAnchor="middle">{t}</text>
        ))}
        <text x={X_LEFT - 15} y={Y_BOTTOM + 4} textAnchor="end">0</text>
      </g>
      <text x={X_RIGHT} y={Y_BOTTOM - 5} textAnchor="end" className="svg-ink" fontFamily="IBM Plex Mono, monospace" fontSize="13.5">{xAxisLabel}</text>
      <text x={X_LEFT + 8} y={Y_TOP + 10} className="svg-ink" fontFamily="IBM Plex Mono, monospace" fontSize="13.5">{yAxisLabel}</text>

      <path d={pathD} fill="none" className="svg-line" strokeWidth="2.5" strokeLinejoin="round" />

      <line x1={markPixelX} y1={Y_BOTTOM} x2={markPixelX} y2={markPixelY} className="svg-accent" strokeWidth="1.5" strokeDasharray="3 3" />
      <circle cx={markPixelX} cy={markPixelY} r="4.5" className="svg-accent" />
      <line x1={markPixelX} y1={markPixelY} x2={X_LEFT} y2={markPixelY} className="svg-accent" strokeWidth="1.5" strokeDasharray="3 3" />
      <text x={markPixelX} y={Y_BOTTOM + 20} textAnchor="middle" className="svg-accent" fontFamily="IBM Plex Mono, monospace" fontSize="14.5" fontWeight="600">
        r={markX}
      </text>
      <text x={X_LEFT - 10} y={markPixelY + 4} textAnchor="end" className="svg-accent" fontFamily="IBM Plex Mono, monospace" fontSize="14.5" fontWeight="600">
        {markLabel}
      </text>

      <defs>
        {/* markerUnits="userSpaceOnUse" + dimensions compensées par le strokeWidth=1.5 des lignes qui
            la référencent — voir le commentaire détaillé dans ChainDiagram.tsx. */}
        <marker id={markerId} markerWidth="12" markerHeight="12" refX="9" refY="6" markerUnits="userSpaceOnUse" orient="auto">
          <path d="M0,0 L12,6 L0,12 Z" className="svg-line" fill="currentColor" />
        </marker>
      </defs>
    </svg>
  )
}
