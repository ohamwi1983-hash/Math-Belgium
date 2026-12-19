import { useId } from 'react'
import type { IllustrationSpec } from '../../content/types'

type Props = Omit<Extract<IllustrationSpec, { kind: 'unitCircleArc' }>, 'caption'>

const SIZE = 190

// Source : sin/cos partagent centre/rayon ; tan a son propre centre/rayon (cercle plus petit,
// décalé à gauche pour laisser la place à la tangente qui dépasse à droite).
const GEOM = {
  sin: { cx: 95, cy: 95, r: 72 },
  cos: { cx: 95, cy: 95, r: 72 },
  tan: { cx: 75, cy: 95, r: 62 },
}

/**
 * Cercle trigonométrique + rayon + arc + projection, pour illustrer arcsin/arccos/arctan. La
 * projection est géométriquement différente selon `mode` (pas juste une couleur) : horizontale
 * sur l'axe des y pour sin, verticale sur l'axe des x pour cos, sur la tangente géométrique
 * verticale (x = cx+R) pour tan — voir la note dans types.ts. L'arc décoratif se trace au rayon
 * plein du cercle pour sin/cos (c'est littéralement l'arc du cercle unité), mais à 0,62×rayon
 * pour tan (sinon il faudrait le tracer sur la tangente elle-même, hors du cercle).
 */
export function UnitCircleArc({ mode, angle, axisNames, valueLabel, valueLabelOffset, arcLabelOffset }: Props) {
  const { cx: CX, cy: CY, r: R } = GEOM[mode]
  // Flèches et noms des axes : seulement si des noms sont donnés (rendu d'avant sinon). Id unique par figure
  // (plusieurs cercles par page, étapes cachées : `illustration-components.md`).
  const markerId = `uca-arrow-${useId()}`
  const avecNoms = !!axisNames
  const fleche = avecNoms ? `url(#${markerId})` : undefined
  const etiquetteValeur = valueLabel ?? (mode === 'tan' ? undefined : 'x')
  const vdx = valueLabelOffset?.dx ?? 0
  const vdy = valueLabelOffset?.dy ?? 0
  const adx = arcLabelOffset?.dx ?? 0
  const ady = arcLabelOffset?.dy ?? 0
  const ARC_R = mode === 'tan' ? R * 0.62 : R

  const pointX = CX + R * Math.cos(angle)
  const pointY = CY - R * Math.sin(angle)

  // Pour tan, le rayon s'étend au-delà du cercle jusqu'à la tangente verticale x = CX + R.
  const tanPointX = CX + R
  const tanRadiusLen = R / Math.cos(angle)
  const tanPointY = CY - tanRadiusLen * Math.sin(angle)

  const arcEndX = CX + ARC_R * Math.cos(angle)
  const arcEndY = CY - ARC_R * Math.sin(angle)
  const arcPath = `M ${CX + ARC_R} ${CY} A ${ARC_R} ${ARC_R} 0 0 0 ${arcEndX} ${arcEndY}`

  const radiusEndX = mode === 'tan' ? tanPointX : pointX
  const radiusEndY = mode === 'tan' ? tanPointY : pointY

  const hMargin = mode === 'tan' ? R + 40 : R + 12
  const vMargin = mode === 'tan' ? R + 20 : R + 12

  return (
    <svg viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label={`Cercle trigonométrique illustrant arc${mode}`}>
      {avecNoms && (
        <defs>
          <marker id={markerId} markerWidth="9.6" markerHeight="9.6" refX="7.2" refY="4.8" markerUnits="userSpaceOnUse" orient="auto">
            <path d="M0,0 L9.6,4.8 L0,9.6 Z" className="svg-line" fill="currentColor" />
          </marker>
        </defs>
      )}
      <line x1={CX - R - (mode === 'tan' ? 10 : 12)} y1={CY} x2={CX + hMargin} y2={CY} className="svg-line" strokeWidth="1.2" markerEnd={fleche} />
      <line x1={CX} y1={CY + vMargin} x2={CX} y2={CY - vMargin} className="svg-line" strokeWidth="1.2" markerEnd={fleche} />
      {axisNames?.horizontal && (
        // sin ⁄ cos : l'axe ne dépasse le cercle que de 12 unités → nom posé juste APRÈS le cercle, sous l'axe ;
        // tan : au bout de l'axe (à droite de la tangente).
        <text
          x={mode === 'tan' ? CX + hMargin : CX + R + 1}
          y={CY + 16}
          textAnchor={mode === 'tan' ? 'end' : 'start'}
          className="svg-ink"
          fontFamily="IBM Plex Mono, monospace"
          fontSize="11.5"
        >
          {axisNames.horizontal}
        </text>
      )}
      {axisNames?.vertical && (
        <text x={CX + 7} y={CY - vMargin + 9} textAnchor="start" className="svg-ink" fontFamily="IBM Plex Mono, monospace" fontSize="11.5">
          {axisNames.vertical}
        </text>
      )}
      <circle cx={CX} cy={CY} r={R} fill="none" className="svg-line" strokeWidth="1.2" />

      {mode === 'tan' && (
        <line x1={CX + R} y1={CY - vMargin} x2={CX + R} y2={CY + vMargin} className="svg-faint" strokeWidth="1.5" />
      )}
      {mode === 'tan' && axisNames?.tangente && (
        <text x={CX + R + 5} y={CY - vMargin + 9} textAnchor="start" className="svg-ink" fontFamily="IBM Plex Mono, monospace" fontSize="11.5">
          {axisNames.tangente}
        </text>
      )}
      {mode === 'tan' && etiquetteValeur && (
        <text x={CX + R + 8 + vdx} y={tanPointY + 4 + vdy} textAnchor="start" className="svg-accent" fontFamily="IBM Plex Mono, monospace" fontSize="13.5">
          {etiquetteValeur}
        </text>
      )}

      {mode === 'sin' && (
        <>
          <line x1={pointX} y1={pointY} x2={CX - R - 16} y2={pointY} className="svg-faint" strokeWidth="1.2" strokeDasharray="3 3" />
          {etiquetteValeur && (
            <text x={CX - R - 20 + vdx} y={pointY + 4 + vdy} textAnchor="end" className="svg-accent" fontFamily="IBM Plex Mono, monospace" fontSize="13.5">
              {etiquetteValeur}
            </text>
          )}
        </>
      )}
      {mode === 'cos' && (
        <>
          <line x1={pointX} y1={pointY} x2={pointX} y2={CY + R + 16} className="svg-faint" strokeWidth="1.2" strokeDasharray="3 3" />
          {etiquetteValeur && (
            <text x={pointX + vdx} y={CY + R + 28 + vdy} textAnchor="middle" className="svg-accent" fontFamily="IBM Plex Mono, monospace" fontSize="13.5">
              {etiquetteValeur}
            </text>
          )}
        </>
      )}

      <path d={arcPath} fill="none" className="svg-accent" style={{ fill: 'none' }} strokeWidth="2" />
      <line x1={CX} y1={CY} x2={radiusEndX} y2={radiusEndY} className="svg-accent" strokeWidth="1.5" />
      <circle cx={radiusEndX} cy={radiusEndY} r="3.5" className="svg-accent" />
      <text
        x={CX + (ARC_R + 12) * Math.cos(angle / 2) + adx}
        y={CY - (ARC_R + 12) * Math.sin(angle / 2) + ady}
        textAnchor="middle"
        className="svg-accent"
        fontFamily="Fraunces, serif"
        fontStyle="italic"
        fontSize="14.5"
      >
        y
      </text>
    </svg>
  )
}
