import { useContext, useId, useRef } from 'react'
import { DansGroupeIllustrations, useFiguresDeReference, useLargeurRendue } from './groupeIllustrations'
import type { IllustrationSpec } from '../../content/types'
import { mathLabelTspans } from './mathLabel'

type Props = Omit<Extract<IllustrationSpec, { kind: 'curvePlot' }>, 'caption'>

// Deux formats : "wide" (existant, pour les graphes pleine largeur — paraboles, arctan sur un
// large domaine) et "compact" (≈1,2:1, proche des proportions réelles de la source pour un
// graphe individuel — ex. arcsin/arccos seuls). Le format wide, étiré à 2,2:1, rend ces
// graphes-là disproportionnellement bas une fois contraints à une largeur d'écran mobile.
const WIDE = { viewBox: '0 0 640 290', xLeft: 70, xRight: 610, yTop: 20, yBottom: 250 }
const COMPACT = { viewBox: '0 0 320 260', xLeft: 45, xRight: 300, yTop: 20, yBottom: 220 }
/** Graphe d'un groupe à l'écran : au-dessous de cette largeur rendue (px), le format large écrirait ses graduations
 * (12,5 sur 640) sous 9,5 px — il passe au format compact. */
const LARGEUR_MIN_FORMAT_LARGE = 486
const SAMPLES = 100

/** Graduation écrite à la française : « − » typographique et virgule décimale (« −1 », « 0,5 »),
 * jamais le « -1 » / « 0.5 » de `String(t)`. */
function nombreTick(t: number): string {
  return String(t).replace('-', '−').replace('.', ',')
}

const TONE_CLASS: Record<'accent' | 'faint' | 'good' | 'bad', string> = {
  accent: 'svg-accent',
  faint: 'svg-line',
  good: 'svg-good',
  bad: 'svg-bad',
}

const POINT_TONE_CLASS: Record<'accent' | 'good' | 'bad', string> = {
  accent: 'svg-accent',
  good: 'svg-good',
  bad: 'svg-bad',
}

const LABEL_TONE_CLASS: Record<'accent' | 'good' | 'bad' | 'faint' | 'ink', string> = {
  accent: 'svg-accent',
  good: 'svg-good',
  bad: 'svg-bad',
  faint: 'svg-ink-faint',
  ink: 'svg-ink',
}

/**
 * Trace une ou plusieurs courbes sur les mêmes axes, avec accessoires optionnels : axe de
 * symétrie, points marqués (ex. sommet), racines sur l'axe des x, bande d'image ombrée.
 * Généralise `FunctionGraph` pour couvrir les besoins des paraboles (échelle verticale signée,
 * plusieurs courbes superposées) sans dupliquer le moteur de tracé par cas d'usage.
 */
export function CurvePlot({
  curves,
  xMin,
  xMax,
  xTicks,
  xTickLabels,
  yTicks,
  yTickLabels,
  axisOfSymmetry,
  horizontalAsymptotes,
  obliqueAsymptotes,
  shadedRegions,
  textLabels,
  verticalAsymptotes,
  points,
  roots,
  imageBand,
  testLine,
  xAxisLabel,
  yAxisLabel,
  showYAxis = true,
  fixedYRange,
  compact = false,
  grid = false,
}: Props) {
  // Id unique par figure : une page de chapitre garde toutes ses étapes (une seule visible) ;
  // un id fixe viserait le marqueur d'une étape cachée (display:none) et la flèche disparaîtrait.
  const markerId = `cp-arrow-${useId()}`
  // Graphe d'un `illustrationGroup`, À L'ÉCRAN : dans la grille `.diag-multi` (deux à cinq par rangée), un graphe large
  // (640 de large) tombait à 100–250 px et ses étiquettes à 2–5 px (≈ 1 px pour un graphe compact bridé à 50 %), sur
  // ordinateur comme sur téléphone. D'après sa LARGEUR RÉELLE (mesurée), il passe au format compact (320 de large) dès que
  // le format large écrirait ses graduations (12,5) sous 9,5 px ; le groupe, lui, se range en colonnes d'au moins 290 px
  // (`index.css`, `.diag-multi:has(.cp-groupe-adapte)`) : étiquettes ≥ 10 px à 1 280 comme à 390 px. Hors groupe, à
  // l'impression, au pré-rendu, dans un fichier exporté et dans le panneau « Imprimer le chapitre » : rendu inchangé.
  const dansGroupe = useContext(DansGroupeIllustrations)
  const reference = useFiguresDeReference()
  const adapte = dansGroupe && !reference
  const svgRef = useRef<SVGSVGElement>(null)
  const largeur = useLargeurRendue(svgRef, adapte && !compact)
  const compactAuto = largeur !== null && largeur < LARGEUR_MIN_FORMAT_LARGE
  const { viewBox, xLeft: X_LEFT, xRight: X_RIGHT, yTop: Y_TOP, yBottom: Y_BOTTOM } = compact || compactAuto ? COMPACT : WIDE

  let yTop: number, yBottom: number
  if (fixedYRange) {
    yTop = fixedYRange.max
    yBottom = fixedYRange.min
  } else {
    const allYs = curves
      .flatMap((c) => {
        const cMin = c.xMin ?? xMin
        const cMax = c.xMax ?? xMax
        return Array.from({ length: SAMPLES + 1 }, (_, i) => c.fn(cMin + ((cMax - cMin) * i) / SAMPLES))
      })
      .filter(Number.isFinite)
      .concat((points ?? []).map((p) => p.y))
    const yMax = Math.max(...allYs, 0)
    const yMin = Math.min(...allYs, 0)
    // Marge pour ne pas coller les extrema au bord du cadre.
    const span = yMax - yMin || 1
    yTop = yMax + span * 0.12
    yBottom = yMin - span * 0.12
  }

  const xScale = (v: number) => X_LEFT + ((v - xMin) / (xMax - xMin)) * (X_RIGHT - X_LEFT)
  const yScale = (v: number) => Y_BOTTOM - ((v - yBottom) / (yTop - yBottom)) * (Y_BOTTOM - Y_TOP)
  const zeroY = yScale(0)
  // L'axe vertical se plante à x=0 réel, pas au bord gauche du cadre — sinon il seed déporté dès
  // que xMin < 0 (le cas courant pour une parabole), contrairement à ce que suggère une lecture
  // rapide de FunctionGraph (qui a cette propriété "gratuitement" car son xAxisMin=X_LEFT par
  // construction, ce qui n'est plus vrai ici puisque l'échelle est calée sur xMin).
  const zeroX = xScale(0)

  // Chaque courbe peut avoir son propre sous-intervalle d'échantillonnage (ex. portion restreinte
  // en accent sur fond de courbe complète en fané) — par défaut, l'intervalle du graphe entier.
  // Une marge de tolérance (30% de la hauteur visible) laisse la courbe "sortir" un peu du cadre
  // de façon naturelle (ex. une exponentielle qui grimpe fort en bord de fenêtre) sans jamais la
  // laisser filer arbitrairement loin au-dessus/en-dessous — sinon le trait traverse tout le cadre
  // visuellement, bien au-delà de la fenêtre mathématique demandée.
  const margin = (yTop - yBottom) * 0.3
  const pathFor = (c: { fn: (x: number) => number; xMin?: number; xMax?: number }) => {
    const cMin = c.xMin ?? xMin
    const cMax = c.xMax ?? xMax
    const cxs = Array.from({ length: SAMPLES + 1 }, (_, i) => cMin + ((cMax - cMin) * i) / SAMPLES)
    const segments: string[][] = []
    let current: string[] = []
    for (const x of cxs) {
      const y = c.fn(x)
      const inRange = Number.isFinite(y) && y <= yTop + margin && y >= yBottom - margin
      if (!inRange) {
        if (current.length > 1) segments.push(current)
        current = []
        continue
      }
      current.push(`${xScale(x).toFixed(2)},${yScale(y).toFixed(2)}`)
    }
    if (current.length > 1) segments.push(current)
    return segments.map((seg) => `M${seg.join(' L')}`).join(' ')
  }

  return (
    <svg ref={svgRef} viewBox={viewBox} role="img" aria-label="Graphe de fonction(s)" className={adapte ? 'cp-groupe-adapte' : undefined}>
      {shadedRegions?.map((r, i) => {
        const lower = r.lower ?? (() => 0)
        const steps = 40
        const upperPts = Array.from({ length: steps + 1 }, (_, k) => {
          const x = r.from + ((r.to - r.from) * k) / steps
          return `${xScale(x).toFixed(1)},${yScale(r.upper(x)).toFixed(1)}`
        })
        const lowerPts = Array.from({ length: steps + 1 }, (_, k) => {
          const x = r.to - ((r.to - r.from) * k) / steps
          return `${xScale(x).toFixed(1)},${yScale(lower(x)).toFixed(1)}`
        })
        const toneClass = r.tone === 'good' ? 'svg-band-good' : r.tone === 'bad' ? 'svg-band-bad' : 'svg-band'
        return <polygon key={i} points={[...upperPts, ...lowerPts].join(' ')} className={toneClass} />
      })}
      {/* Quadrillage aux graduations (`grid`) : une ligne fine par valeur de xTicks / yTicks, pour
          un graphique à LIRE (bornes, asymptotes, points remarquables sur une ligne de la grille,
          même à des multiples de π/2 que le quadrillage entier de `vectorPlane` ne sait pas tracer). */}
      {grid && (
        <g className="svg-grid" strokeWidth="1">
          {xTicks.filter((t) => t >= xMin && t <= xMax).map((t) => (
            <line key={`gx-${t}`} x1={xScale(t)} y1={Y_TOP} x2={xScale(t)} y2={Y_BOTTOM} />
          ))}
          {(yTicks ?? []).filter((t) => t >= yBottom && t <= yTop).map((t) => (
            <line key={`gy-${t}`} x1={X_LEFT} y1={yScale(t)} x2={X_RIGHT} y2={yScale(t)} />
          ))}
        </g>
      )}
      {imageBand &&
        (() => {
          const topValue = imageBand.direction === 'up' ? yTop : imageBand.from
          const bottomValue = imageBand.direction === 'up' ? imageBand.from : yBottom
          return (
            <rect
              x={X_LEFT}
              y={yScale(topValue)}
              width={X_RIGHT - X_LEFT}
              height={yScale(bottomValue) - yScale(topValue)}
              className="svg-surface2"
              opacity="0.5"
            />
          )
        })()}

      {showYAxis && <line x1={zeroX} y1={Y_BOTTOM} x2={zeroX} y2={Y_TOP} className="svg-line" strokeWidth="1.5" markerEnd={`url(#${markerId})`} />}
      {/* Bug corrigé (chapitre "Variables aléatoires") : tracée sans condition, cette ligne se
          plaçait à yScale(0) même quand 0 est hors de [yBottom;yTop] (cas d'un fixedYRange qui
          n'inclut pas 0) — avec overflow:visible sur le <svg>, elle atterrissait alors des
          centaines de pixels plus bas, par-dessus le contenu suivant de la page. Même logique que
          l'axe des x conditionnel du chantier plateforme-maths (axesLeger) : ne tracer que si 0
          est réellement dans la plage visible. */}
      {yBottom <= 0 && yTop >= 0 && (
        <line x1={X_LEFT} y1={zeroY} x2={X_RIGHT} y2={zeroY} className="svg-line" strokeWidth="1.5" markerEnd={`url(#${markerId})`} />
      )}

      {/* Bug corrigé (rollout "diagrammes d'application") : les étiquettes de graduation et le nom
          de l'axe des x s'ancraient sur `zeroY` sans condition — quand 0 est hors de
          [yBottom;yTop] (un `fixedYRange` qui exclut 0, ex. un domaine d'âges 20–80), `zeroY`
          tombe des centaines de pixels sous le cadre et, avec `overflow:visible`, ces textes
          atterrissaient par-dessus le contenu suivant de la page. Même principe que le garde déjà
          posé sur la ligne de l'axe juste au-dessus : si 0 n'est pas visible, ces étiquettes
          s'ancrent sur le bord bas RÉEL du cadre (Y_BOTTOM) plutôt que sur l'axe absent, avec les
          mêmes décalages relatifs qu'avant (+16 pour les graduations, -8 pour le nom de l'axe). */}
      {(() => {
        const xAxisAnchorY = yBottom <= 0 && yTop >= 0 ? zeroY : Y_BOTTOM
        return (
          <>
            <g className="svg-ink" fontFamily="IBM Plex Mono, monospace" fontSize="12.5">
              {xTicks.map((t) => (
                <text key={t} x={xScale(t)} y={xAxisAnchorY + 16} textAnchor="middle">
                  {xTickLabels?.[t] ?? nombreTick(t)}
                </text>
              ))}
            </g>
            <text x={X_RIGHT} y={xAxisAnchorY - 8} textAnchor="end" className="svg-ink" fontFamily="IBM Plex Mono, monospace" fontSize="13.5">
              {mathLabelTspans(xAxisLabel, 13.5)}
            </text>
          </>
        )
      })()}
      {showYAxis && yTicks && (
        <g className="svg-ink" fontFamily="IBM Plex Mono, monospace" fontSize="12.5">
          {yTicks.map((t) => (
            <text key={t} x={zeroX - 8} y={yScale(t) + 4} textAnchor="end">
              {yTickLabels?.[t] ?? nombreTick(t)}
            </text>
          ))}
        </g>
      )}
      {showYAxis && (
        <text x={zeroX + 8} y={Y_TOP + 10} className="svg-ink" fontFamily="IBM Plex Mono, monospace" fontSize="13.5">
          {mathLabelTspans(yAxisLabel, 13.5)}
        </text>
      )}

      {axisOfSymmetry && (
        <>
          <line
            x1={xScale(axisOfSymmetry.x)}
            y1={Y_BOTTOM}
            x2={xScale(axisOfSymmetry.x)}
            y2={Y_TOP}
            className="svg-faint"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />
          <text
            x={xScale(axisOfSymmetry.x) + 8}
            y={Y_TOP + 12}
            className="svg-ink"
            fontFamily="Fraunces, serif"
            fontStyle="italic"
            fontSize="14.5"
          >
            {mathLabelTspans(axisOfSymmetry.label, 14.5)}
          </text>
        </>
      )}

      {horizontalAsymptotes?.map((a, i) => {
        const labelY = yScale(a.y) + (a.y >= 0 ? -6 : 16)
        // Une asymptote horizontale proche du haut du cadre (yTop) place son label tout près de
        // yAxisLabel, positionné lui aussi juste sous Y_TOP — collision fréquente dès que la
        // borne haute de la fenêtre y est proche de la valeur de l'asymptote. On décale alors le
        // label horizontalement ET verticalement, au-delà de yAxisLabel, plutôt que de rivaliser
        // pour la même bande (décalage horizontal seul insuffisant une fois les polices
        // agrandies — "hauteur (m)"/"max = 32" encore chevauchés malgré lui, constaté à l'écran).
        const nearYAxisLabel = showYAxis && Math.abs(labelY - (Y_TOP + 10)) < 20
        return (
          <g key={i}>
            <line x1={X_LEFT} y1={yScale(a.y)} x2={X_RIGHT} y2={yScale(a.y)} className="svg-faint" strokeWidth="1.5" strokeDasharray="4 4" />
            {a.label && (
              <text
                x={nearYAxisLabel ? zeroX + 28 : X_LEFT + 6}
                y={nearYAxisLabel ? labelY + 16 : labelY}
                className="svg-ink"
                fontFamily="IBM Plex Mono, monospace"
                fontSize="13.5"
              >
                {mathLabelTspans(a.label, 13.5)}
              </text>
            )}
          </g>
        )
      })}
      {verticalAsymptotes?.map((a, i) => {
        // Une asymptote verticale en x=0 coïncide avec l'axe y lui-même : son label, positionné
        // par défaut juste sous Y_TOP comme yAxisLabel, s'y superposerait directement (cas
        // fréquent pour un logarithme). On le décale alors plus bas pour dégager yAxisLabel.
        const nearYAxis = showYAxis && Math.abs(xScale(a.x) - zeroX) < 20
        return (
          <g key={i}>
            <line x1={xScale(a.x)} y1={Y_BOTTOM} x2={xScale(a.x)} y2={Y_TOP} className="svg-faint" strokeWidth="1.5" strokeDasharray="4 4" />
            {a.label && (
              <text
                x={xScale(a.x) + 6}
                y={nearYAxis ? Y_TOP + 26 : Y_TOP + 12}
                className="svg-ink"
                fontFamily="IBM Plex Mono, monospace"
                fontSize="13.5"
              >
                {mathLabelTspans(a.label, 13.5)}
              </text>
            )}
          </g>
        )
      })}

      {obliqueAsymptotes?.map((asym, i) => {
        // `from`/`to` : tronçon de la droite à tracer (par défaut tout le cadre) — une asymptote
        // en +∞ seulement n'a pas à traverser tout le graphe, ni à sortir du cadre par le bas.
        const xa = asym.from ?? xMin
        const xb = asym.to ?? xMax
        const y1 = asym.a * xa + asym.b
        const y2 = asym.a * xb + asym.b
        // Étiquette près de l'extrémité droite de la droite, légèrement au-dessus si la pente
        // est positive (pour ne pas chevaucher le trait), en-dessous sinon.
        const labelY = yScale(y2) + (asym.a >= 0 ? -8 : 16)
        return (
          <g key={i}>
            <line x1={xScale(xa)} y1={yScale(y1)} x2={xScale(xb)} y2={yScale(y2)} className="svg-good-outline" strokeWidth="1.6" strokeDasharray="5 4" />
            {asym.label && (
              <text x={X_RIGHT - 4} y={labelY} textAnchor="end" className="svg-good" fontFamily="IBM Plex Mono, monospace" fontSize="13.5">
                {mathLabelTspans(asym.label, 13.5)}
              </text>
            )}
          </g>
        )
      })}

      {testLine && (
        <>
          <line x1={X_LEFT} y1={yScale(testLine.y)} x2={X_RIGHT} y2={yScale(testLine.y)} className="svg-faint" strokeWidth="1.5" strokeDasharray="3 3" />
          {testLine.points.map((p, i) => (
            <circle key={i} cx={xScale(p.x)} cy={yScale(testLine.y)} r="4" className="svg-bad" />
          ))}
        </>
      )}

      {curves.map((c, i) => (
        <path
          key={i}
          d={pathFor(c)}
          // `style` (not the `fill` attribute) so this actually wins over .svg-bad/.svg-good,
          // which set fill for their solid-marker use elsewhere — same trap documented in
          // DomainNumberLine. A curve is never filled regardless of tone.
          style={{ fill: 'none' }}
          className={TONE_CLASS[c.tone]}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      ))}

      {roots?.map((r, i) => (
        <g key={i}>
          <circle cx={xScale(r.x)} cy={zeroY} r="5" className="svg-accent" />
          {r.label && (
            <text x={xScale(r.x)} y={zeroY + 34} textAnchor="middle" className="svg-accent" fontFamily="IBM Plex Mono, monospace" fontSize="14.5" fontWeight="600">
              {mathLabelTspans(r.label, 14.5)}
            </text>
          )}
        </g>
      ))}

      {points?.map((p, i) => {
        const pos = p.labelPos ?? (p.y >= 0 ? 'above' : 'below')
        const px = xScale(p.x)
        const py = yScale(p.y)
        const textProps =
          pos === 'above'
            ? { x: px, y: py - 10, textAnchor: 'middle' as const }
            : pos === 'below'
              ? { x: px, y: py + 20, textAnchor: 'middle' as const }
              : pos === 'left'
                ? { x: px - 10, y: py + 20, textAnchor: 'end' as const }
                : { x: px + 10, y: py + 20, textAnchor: 'start' as const }
        return (
          <g key={i}>
            <circle
              cx={px}
              cy={py}
              r="5"
              className={POINT_TONE_CLASS[p.tone]}
              style={p.style === 'open' ? { fill: 'var(--surface)' } : undefined}
              strokeWidth={p.style === 'open' ? '2.5' : undefined}
            />
            <text {...textProps} className={POINT_TONE_CLASS[p.tone]} fontFamily="IBM Plex Mono, monospace" fontSize="14.5" fontWeight="600">
              {mathLabelTspans(p.label, 14.5)}
            </text>
          </g>
        )
      })}

      {textLabels?.map((t, i) => (
        <text
          key={i}
          x={xScale(t.x)}
          y={yScale(t.y)}
          textAnchor={t.anchor ?? 'start'}
          className={LABEL_TONE_CLASS[t.tone ?? 'ink']}
          fontFamily="IBM Plex Mono, monospace"
          fontSize="13.5"
        >
          {mathLabelTspans(t.text, 13.5)}
        </text>
      ))}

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
