import { useEffect, useId, useRef, useState } from 'react'
import { conteneurScene } from './FenetreTraceur'
import { MathInline } from '../Math'
import { normaliserSigneMoins } from '../../lib/normaliserSaisie'
import { clePageBlanche } from '../../lib/projection/annotations'
import type { ElementAnnotation, PageBlanche } from '../../lib/projection/annotations'
import { marquerVu } from '../../lib/projection/gabarits'
import {
  cadrageLoi,
  cadrageNuage,
  calculDe,
  calculerLoi,
  calculerNuage,
  conditionsApproximation,
  decimal,
  egalLatex,
  equationDroite,
  intensiteR,
  latexEstimation,
  latexLoi,
  latexPoint,
  lireNombreCellule,
  lireSerie,
  loiLisible,
  momentsLoi,
  nombreR,
  nombreStat,
  nuageLisible,
  parametreAjuste,
  parametresDepart,
  parametresSains,
  pointsDe,
  POINTS_MAX,
  regleEmpirique,
  texteNb,
  valeursLoi,
} from '../../lib/projection/statistique'
import type { CalculLoi, Couple, Loi, Nuage, SorteLoi, TypeCalcul } from '../../lib/projection/statistique'
import { estAnimee } from '../../lib/projection/traceurEnrichi'
import type { OutilsLocaux } from './BarreOutils'
import type { MagasinAnnotations } from './magasinAnnotations'
import { useVersionAnnotations } from './magasinAnnotations'
import { ChampValeur } from './champsTraceur'
import { LigneParametre, useTicAnimation } from './TraceurEnrichi'
import { Pictogramme } from './Pictogrammes'
import type { Projection } from './useProjection'

/*
 * Onglet « Stat » du traceur (lot 2 du traceur 2D, 11/12/2026 ; propositions 9 et 10 retenues par le professeur) —
 * `lib/projection/statistique.ts` pour les calculs, `statistiquePeinture.ts` pour le dessin, `EtiquettesStat.tsx` pour les
 * étiquettes. Trois modes (LOCAL : `OutilsLocaux.modeStat`) :
 * - « Nuage de points » : tableau de saisie libre (jamais bloquée ; collage depuis un tableur dans une case ou dans la zone
 *   « Coller toute la série »), point moyen G, droite des moindres carrés, droite de Mayer (G₁, G₂), r, valeur estimée ;
 * - « Loi normale » : 𝒩(μ ; σ) (σ = écart-type, comme le cours), curseurs animables, probabilité coloriée, repères μ ± kσ ;
 * - « Loi binomiale » : 𝓑(n ; p), n ≤ 100, histogramme, P(X = k)…, normale superposée et approximation.
 * Un élément par page et par outil (un nuage, une loi normale, une loi binomiale) ; chaque réglage = une étape d'annuler (les
 * curseurs : aucune, comme les paramètres des courbes).
 */

type SetOutils = (f: (o: OutilsLocaux) => OutilsLocaux) => void
type ModeStat = NonNullable<OutilsLocaux['modeStat']>

const nouvelId = () => `t${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

const MODES: [ModeStat, string][] = [
  ['nuage', 'Nuage de points'],
  ['normale', 'Loi normale'],
  ['binomiale', 'Loi binomiale'],
]

export function OngletStat({ annotations, page, outils, setOutils, projection }: { annotations: MagasinAnnotations; page: PageBlanche; outils?: OutilsLocaux; setOutils?: SetOutils; projection?: Projection }) {
  useVersionAnnotations(annotations)
  // L'onglet est ouvert : sa pastille « nouveau » s'en va.
  useEffect(() => marquerVu('traceur:stat'), [])
  const mode = outils?.modeStat ?? 'nuage'
  const ref = useRef<HTMLDivElement>(null)
  /** Bord droit du panneau, en px logiques de la scène : la vue cadrée commence à sa droite (le graphique n'est pas caché). */
  const gauche = (): number | undefined => {
    const pal = ref.current?.closest<HTMLElement>('.projection-palette--traceur')
    const parent = conteneurScene(pal)
    const cadre = parent?.querySelector<HTMLElement>('.projection-scene--principale .projection-scene-cadre') ?? parent?.querySelector<HTMLElement>('.projection-scene-cadre')
    if (!pal || !cadre) return undefined
    const [p, c] = [pal.getBoundingClientRect(), cadre.getBoundingClientRect()]
    return c.width > 0 ? ((p.right - c.left) * 1280) / c.width + 28 : undefined
  }
  const cadrer: Cadrer = (vue) => {
    const v = vue(gauche())
    if (v) projection?.majPage({ vue: v })
  }
  return (
    <div ref={ref} className="traceur-bloc onglet-stat">
      {setOutils && (
        <div className="aire-modes stat-modes" role="radiogroup" aria-label="Quel outil ?">
          {MODES.map(([v, l]) => (
            <button key={v} type="button" role="radio" aria-checked={mode === v} className="projection-duree traceur-choix aire-mode" onClick={() => setOutils((o) => ({ ...o, modeStat: v }))}>
              {l}
            </button>
          ))}
        </div>
      )}
      {mode === 'nuage' && <PanneauNuage key={page.id} annotations={annotations} page={page} cadrer={cadrer} />}
      {mode === 'normale' && <PanneauLoi key={`n${page.id}`} sorte="normale" annotations={annotations} page={page} cadrer={cadrer} />}
      {mode === 'binomiale' && <PanneauLoi key={`b${page.id}`} sorte="binomiale" annotations={annotations} page={page} cadrer={cadrer} />}
    </div>
  )
}

/** Cadrage d'après le bord gauche de la zone libre (px logiques ; absent = 370). */
type Cadrer = (vue: (gauche: number | undefined) => ReturnType<typeof cadrageLoi> | null) => void

function BoutonRetirer({ etiquette, onClick }: { etiquette: string; onClick: () => void }) {
  return (
    <button type="button" className="traceur-retirer" aria-label={etiquette} title={`${etiquette} (Ctrl+Z le remet)`} onClick={onClick}>
      <Pictogramme nom="fermer" taille={16} />
    </button>
  )
}

// =====================================================================================================================
// Nuage de points
// =====================================================================================================================

interface Ligne {
  x: string
  y: string
}
const LIGNES_VIDES = 5
const versLignes = (points: Couple[]): Ligne[] => [...points.map(([x, y]) => ({ x: texteNb(x, 10), y: texteNb(y, 10) })), { x: '', y: '' }]
const vides = (n: number): Ligne[] => Array.from({ length: n }, () => ({ x: '', y: '' }))

/** Série du tableau : les lignes complètes et lisibles ; les autres sont signalées (jamais effacées). */
function lireLignes(lignes: Ligne[]): { points: Couple[]; erreurs: string[]; invalides: Set<string> } {
  const points: Couple[] = []
  const erreurs: string[] = []
  const invalides = new Set<string>()
  lignes.forEach((l, i) => {
    const [tx, ty] = [l.x.trim(), l.y.trim()]
    if (!tx && !ty) return
    const x = tx ? lireNombreCellule(tx) : null
    const y = ty ? lireNombreCellule(ty) : null
    if (x !== null && y !== null) return points.push([x, y])
    if (x === null) invalides.add(`${i}x`)
    if (y === null) invalides.add(`${i}y`)
    erreurs.push(`Ligne ${i + 1} : ${!tx || !ty ? `il manque ${!tx ? 'x' : 'y'}` : `${x === null ? `x (« ${tx} »)` : `y (« ${ty} »)`} n’est pas un nombre`} — ligne ignorée.`)
  })
  return { points: points.slice(0, POINTS_MAX), erreurs, invalides }
}

const memesPoints = (a: Couple[], b: Couple[]) => a.length === b.length && a.every((p, i) => p[0] === b[i][0] && p[1] === b[i][1])
/** Exemple du cours (5e, « Nuage et point moyen ») : heures de révision et note sur 20 de six élèves. */
const EXEMPLE: Couple[] = [
  [1, 8],
  [2, 9],
  [3, 11],
  [4, 12],
  [5, 14],
  [6, 15],
]

function PanneauNuage({ annotations, page, cadrer }: { annotations: MagasinAnnotations; page: PageBlanche; cadrer: Cadrer }) {
  const cle = clePageBlanche(page.id)
  const elements = annotations.pages.get(cle) ?? []
  const nuage = elements.find(nuageLisible) as Nuage | undefined
  const pts = nuage ? pointsDe(nuage) : []
  const [lignes, setLignes] = useState<Ligne[]>(() => (nuage ? versLignes(pts) : vides(LIGNES_VIDES)))
  const [message, setMessage] = useState<string | null>(null)
  const [collage, setCollage] = useState('')
  const edition = useRef(false)
  const idCollage = useId()
  // L'élément change ailleurs (Ctrl+Z, l'autre écran, une autre page) : le tableau le suit, sauf pendant la frappe.
  const empreinte = JSON.stringify(pts)
  useEffect(() => {
    if (edition.current) return
    // Nuage effacé (× ou annulé) : le tableau garde la série, pour la retracer.
    if (nuage && !memesPoints(lireLignes(lignes).points, pts)) setLignes(versLignes(pts))
  }, [empreinte, !!nuage]) // eslint-disable-line react-hooks/exhaustive-deps

  const lu = lireLignes(lignes)
  const maj = (n: Nuage) => {
    if (nuage) annotations.noterModif(cle, nuage as unknown as ElementAnnotation)
    annotations.remplacer(cle, n as unknown as ElementAnnotation)
  }
  /** Le tableau devient la série du nuage (s'il est posé et si elle a changé). */
  const appliquer = (l: Ligne[]) => {
    if (!nuage) return
    const p = lireLignes(l).points
    if (!memesPoints(p, pts)) maj({ ...nuage, points: p })
  }
  const tracer = (p: Couple[]) => {
    const n: Nuage = { genre: 'nuage', id: nuage?.id ?? nouvelId(), points: p, pointMoyen: nuage?.pointMoyen ?? false, moindresCarres: nuage?.moindresCarres ?? false, mayer: nuage?.mayer ?? false, correlation: nuage?.correlation ?? false, estimation: nuage?.estimation ?? null }
    if (nuage) maj(n)
    else annotations.ajouter(cle, n as unknown as ElementAnnotation)
    cadrer((g) => cadrageNuage(n, g))
  }
  /** Série collée (tableur, texte du cours) : remplace le tableau à partir de la ligne `depuis`. */
  const coller = (texte: string, depuis: number) => {
    const s = lireSerie(texte)
    if (!s.points.length) {
      setMessage('Rien à lire : une ligne par couple (« 1 ; 8 », ou deux colonnes copiées d’un tableur).')
      return false
    }
    const garde = lignes.slice(0, depuis).filter((l) => l.x.trim() || l.y.trim())
    const nouvelles = [...garde, ...versLignes(s.points)]
    setLignes(nouvelles)
    const details = [s.entete ? 'en-tête sauté' : '', s.enLignes ? 'tableau en lignes' : '', s.ignorees.length ? `ligne${s.ignorees.length > 1 ? 's' : ''} ${s.ignorees.join(', ')} ignorée${s.ignorees.length > 1 ? 's' : ''}` : ''].filter(Boolean)
    setMessage(`${s.points.length} couple${s.points.length > 1 ? 's' : ''} collé${s.points.length > 1 ? 's' : ''}${details.length ? ` (${details.join(' ; ')})` : ''}.`)
    const p = lireLignes(nouvelles).points
    if (nuage) {
      maj({ ...nuage, points: p })
      cadrer((g) => cadrageNuage({ ...nuage, points: p }, g))
    }
    return true
  }
  const changer = (i: number, k: 'x' | 'y', v: string) => {
    edition.current = true
    setLignes((l) => {
      const n = l.map((x, j) => (j === i ? { ...x, [k]: normaliserSigneMoins(v) } : x))
      // Toujours une ligne vide à la fin pour continuer la série.
      const der = n[n.length - 1]
      return der.x.trim() || der.y.trim() ? [...n, { x: '', y: '' }] : n
    })
  }
  const quitter = () => {
    edition.current = false
    appliquer(lignes)
  }
  const res = nuage ? calculerNuage(nuage) : null
  const option = (k: 'pointMoyen' | 'moindresCarres' | 'mayer' | 'correlation', etiquette: React.ReactNode) =>
    nuage && (
      <label className="traceur-case">
        <input type="checkbox" checked={!!nuage[k]} onChange={(e) => maj({ ...nuage, [k]: e.target.checked })} />
        {etiquette}
      </label>
    )
  /** Valeur estimée posée ou changée : la vue s'agrandit si le point lu sur la droite en sortirait (extrapolation). */
  const estimer = (n: Nuage) => {
    maj(n)
    const r = calculerNuage(n).estimation
    const vue = page.vue
    if (!r || !vue) return cadrer((g) => cadrageNuage(n, g))
    const dedans = (x: number, y: number) => Math.abs(x - vue.cx) < (640 / 40) * vue.ex * 0.92 && Math.abs(y - vue.cy) < (360 / 40) * vue.ey * 0.85
    if ([r.mc, r.mayer].some((y) => y !== null && !dedans(r.x, y))) cadrer((g) => cadrageNuage(n, g))
  }
  const xDefaut = () => {
    if (!res?.stats) return 0
    return Math.round(res.stats.xb * 10) / 10
  }
  return (
    <>
      <p className="resoudre-titre">Série (x ; y)</p>
      <div className="stat-tableau" role="group" aria-label="Série statistique : une ligne par couple (x ; y)">
        <div className="stat-tete" aria-hidden="true">
          <span />
          <MathInline tex="x_i" />
          <MathInline tex="y_i" />
        </div>
        {lignes.map((l, i) => (
          <div key={i} className="stat-ligne">
            <span className="stat-rang" aria-hidden="true">
              {i + 1}
            </span>
            {(['x', 'y'] as const).map((k) => (
              <input
                key={k}
                className="traceur-saisie stat-cellule"
                type="text"
                autoComplete="off"
                spellCheck={false}
                aria-label={`${k} de la ligne ${i + 1}`}
                aria-invalid={lu.invalides.has(`${i}${k}`) && !!(l.x.trim() && l.y.trim()) ? true : undefined}
                value={l[k]}
                onChange={(e) => changer(i, k, e.target.value)}
                onBlur={quitter}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    quitter()
                  }
                }}
                onPaste={(e) => {
                  const t = e.clipboardData.getData('text')
                  // Plusieurs valeurs (tableur, texte du cours) : la série entière, à partir de cette ligne.
                  if (/[\n\t;(]/.test(t.trim())) {
                    e.preventDefault()
                    edition.current = false
                    coller(t, i)
                  }
                }}
              />
            ))}
          </div>
        ))}
      </div>
      {lu.erreurs.length > 0 && (
        <ul className="traceur-erreur stat-erreurs" role="status">
          {lu.erreurs.slice(0, 4).map((m) => (
            <li key={m}>{m}</li>
          ))}
          {lu.erreurs.length > 4 && <li>… et {lu.erreurs.length - 4} autre(s).</li>}
        </ul>
      )}
      {message && (
        <p className="traceur-aide stat-message" role="status">
          {message}
        </p>
      )}
      <details className="stat-collage">
        <summary>Coller toute la série (tableur, texte)</summary>
        <label htmlFor={idCollage} className="traceur-aide">
          Deux colonnes copiées d’un tableur, ou une ligne par couple « 1 ; 8 », ou « (1 ; 8), (2 ; 9) ».
        </label>
        <textarea id={idCollage} className="stat-zone" rows={4} spellCheck={false} value={collage} onChange={(e) => setCollage(normaliserSigneMoins(e.target.value))} />
        <button
          type="button"
          className="projection-duree traceur-choix"
          onClick={() => {
            if (coller(collage, 0)) setCollage('')
          }}
        >
          Lire la série
        </button>
      </details>
      {!nuage ? (
        <div className="stat-actions">
          <button type="button" className="projection-duree traceur-tracer" disabled={lu.points.length === 0} onClick={() => tracer(lu.points)}>
            Tracer le nuage
          </button>
          {lu.points.length === 0 && (
            <button
              type="button"
              className="projection-duree traceur-choix"
              title="Heures de révision et note sur 20 de six élèves (exemple du cours de 5e)"
              onClick={() => {
                setLignes(versLignes(EXEMPLE))
                setMessage('Exemple du cours : heures de révision (x) et note sur 20 (y) de six élèves.')
              }}
            >
              Exemple du cours
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="stat-actions">
            <span className="stat-effectif">
              <MathInline tex={`n = ${pts.length}`} />
            </span>
            <button type="button" className="projection-duree traceur-choix" onClick={() => cadrer((g) => cadrageNuage(nuage, g))} title="La vue montre tout le nuage (et la valeur estimée)">
              Cadrer la vue
            </button>
            <BoutonRetirer etiquette="Effacer le nuage" onClick={() => annotations.retirerEpingle(cle, nuage as unknown as ElementAnnotation)} />
          </div>
          {option('pointMoyen', <>Point moyen <MathInline tex="G(\bar{x}\,;\bar{y})" /></>)}
          {nuage.pointMoyen && res?.stats && (
            <div className="tangente-resultat stat-resultat" data-tex={latexPoint('G', [res.stats.xb, res.stats.yb])}>
              <MathInline tex={latexPoint('G', [res.stats.xb, res.stats.yb])} />
            </div>
          )}
          {option('moindresCarres', <>Droite des moindres carrés</>)}
          {res?.mc &&
            (res.mc.ok ? (
              <div className="tangente-resultat stat-resultat stat-mc" aria-live="polite" data-tex={equationDroite(res.mc.a, res.mc.b).latex}>
                <MathInline tex={equationDroite(res.mc.a, res.mc.b).latex} />
                <span className="tangente-detail">
                  calculatrice : <MathInline tex={`a ${chiffres(res.mc.a)}`} />, <MathInline tex={`b ${chiffres(res.mc.b)}`} />
                </span>
              </div>
            ) : (
              <p className="traceur-erreur" role="status">
                {res.mc.erreur}
              </p>
            ))}
          {option('mayer', <>Droite de Mayer <MathInline tex="(G_1G_2)" /></>)}
          {res?.mayer &&
            (res.mayer.ok ? (
              <div className="tangente-resultat stat-resultat stat-mayer" aria-live="polite" data-tex={equationDroite(res.mayer.a, res.mayer.b).latex}>
                <MathInline tex={equationDroite(res.mayer.a, res.mayer.b).latex} />
                <span className="tangente-detail">
                  <MathInline tex={latexPoint('G_1', res.mayer.g1)} /> · <MathInline tex={latexPoint('G_2', res.mayer.g2)} />
                </span>
                <span className="tangente-detail">
                  triées selon x, groupes de {res.mayer.n1} et {res.mayer.n2} données{res.mayer.n1 !== res.mayer.n2 ? ' (n impair : une de moins dans le premier)' : ''}
                </span>
              </div>
            ) : (
              <p className="traceur-erreur" role="status">
                {res.mayer.erreur}
              </p>
            ))}
          {option('correlation', <>Coefficient de corrélation <MathInline tex="r" /></>)}
          {res?.r &&
            (res.r.ok ? (
              <div className="tangente-resultat stat-resultat" aria-live="polite" data-tex={`r ${egalLatex(nombreR(res.r.r))}`}>
                <MathInline tex={`r ${egalLatex(nombreR(res.r.r))}`} />
                <span className="tangente-detail">{intensiteR(res.r.r)}</span>
              </div>
            ) : (
              <p className="traceur-erreur" role="status">
                {res.r.erreur}
              </p>
            ))}
          <label className="traceur-case">
            <input
              type="checkbox"
              checked={nuage.estimation !== null && nuage.estimation !== undefined}
              onChange={(e) => (e.target.checked ? estimer({ ...nuage, estimation: xDefaut(), moindresCarres: nuage.moindresCarres || !nuage.mayer }) : maj({ ...nuage, estimation: null }))}
            />
            Valeur estimée (x donné, y lu sur la droite)
          </label>
          {nuage.estimation !== null && nuage.estimation !== undefined && (
            <>
              <ChampValeur etiquette={<MathInline tex="x =" />} valeur={nuage.estimation} appliquer={(v) => estimer({ ...nuage, estimation: v })} />
              {res?.estimation && (res.estimation.mc !== null || res.estimation.mayer !== null) ? (
                <div className="tangente-resultat stat-resultat" aria-live="polite">
                  {res.estimation.mc !== null && <MathInline tex={latexEstimation(res.estimation.x, res.estimation.mc)} />}
                  {res.estimation.mayer !== null && (
                    <span>
                      <MathInline tex={latexEstimation(res.estimation.x, res.estimation.mayer)} /> <span className="tangente-detail">(Mayer)</span>
                    </span>
                  )}
                </div>
              ) : (
                <p className="traceur-aide">Cochez une droite : la valeur estimée se lit sur elle.</p>
              )}
            </>
          )}
        </>
      )}
      <p className="traceur-aide">Saisie libre : virgule ou point décimal, « − ». Coller deux colonnes d’un tableur dans une case remplit le tableau.</p>
    </>
  )
}

/** Valeur « calculatrice » (six chiffres significatifs : 0,0267003 ; 2,79134). */
function chiffres(v: number): string {
  const w = Number(v.toPrecision(6))
  return `${Math.abs(w - v) <= 1e-9 * Math.max(1, Math.abs(v)) ? '=' : '\\approx'} ${decimal(w).latex}`
}

// =====================================================================================================================
// Lois normale et binomiale
// =====================================================================================================================

const CALCULS: Record<SorteLoi, [TypeCalcul | null, string, string][]> = {
  normale: [
    ['entre', 'P(a \\leq X \\leq b)', 'entre a et b'],
    ['gauche', 'P(X \\leq b)', 'au plus b'],
    ['droite', 'P(X \\geq a)', 'au moins a'],
    [null, '\\text{aucune}', 'aucune probabilité coloriée'],
  ],
  binomiale: [
    ['egal', 'P(X = k)', 'égale à k'],
    ['entre', 'P(a \\leq X \\leq b)', 'entre a et b'],
    ['gauche', 'P(X \\leq b)', 'au plus b'],
    ['droite', 'P(X \\geq a)', 'au moins a'],
    [null, '\\text{aucune}', 'aucune probabilité coloriée'],
  ],
}

function PanneauLoi({ sorte, annotations, page, cadrer }: { sorte: SorteLoi; annotations: MagasinAnnotations; page: PageBlanche; cadrer: Cadrer }) {
  const cle = clePageBlanche(page.id)
  const elements = annotations.pages.get(cle) ?? []
  const loi = elements.find((e) => loiLisible(e) && e.loi === sorte) as Loi | undefined
  useTicAnimation(!!loi && estAnimee(loi))
  const normale = sorte === 'normale'
  if (!loi)
    return (
      <>
        <p className="traceur-aide">
          {normale ? (
            <>
              Loi normale <MathInline tex="\mathcal{N}(\mu\,;\sigma)" /> : <MathInline tex="\mu" /> la moyenne, <MathInline tex="\sigma" /> l’écart-type (comme le cours, pas la variance).
            </>
          ) : (
            <>
              Loi binomiale <MathInline tex="\mathcal{B}(n\,;p)" /> : <MathInline tex="n" /> épreuves (jusqu’à 100), probabilité de succès <MathInline tex="p" />.
            </>
          )}
        </p>
        <button
          type="button"
          className="projection-duree traceur-tracer stat-tracer"
          onClick={() => {
            const l: Loi = { genre: 'loi', id: nouvelId(), loi: sorte, params: parametresDepart(sorte), animation: null, calcul: null, ...(normale ? { reperes: false } : { normale: false }) }
            annotations.ajouter(cle, l as unknown as ElementAnnotation)
            cadrer((g) => cadrageLoi(l, Date.now(), g))
          }}
        >
          Tracer <MathInline tex={normale ? '\\mathcal{N}(0\\,;1)' : '\\mathcal{B}(10\\,;0{,}5)'} />
        </button>
      </>
    )
  const v = valeursLoi(loi)
  const maj = (n: Loi, recadrer = false) => {
    annotations.noterModif(cle, loi as unknown as ElementAnnotation)
    const sain = { ...n, params: parametresSains(n) }
    annotations.remplacer(cle, sain as unknown as ElementAnnotation)
    if (recadrer) cadrer((g) => cadrageLoi(sain, Date.now(), g))
  }
  // Curseurs : aucune étape d'annuler (comme les paramètres des courbes).
  const remplacer = (n: Loi) => annotations.remplacer(cle, { ...n, params: parametresSains(n) } as unknown as ElementAnnotation)
  const noms = normale ? ['μ', 'σ'] : ['n', 'p']
  /** Valeur tapée : le curseur se recentre si besoin, l'animation s'arrête, la vue suit. */
  const taper = (nom: string, val: number) => {
    if (nom === 'σ' && !(val > 0)) return
    const autre = nom === 'μ' ? v.loi === 'normale' ? v.sigma : 1 : v.loi === 'normale' ? v.mu : 0
    const p = parametreAjuste(nom, val, loi.params[nom], autre)
    const params = { ...loi.params, [nom]: p }
    // Les valeurs du moment pour l'autre paramètre (animation arrêtée là où elle en est).
    for (const k of noms) if (k !== nom && loi.animation?.nom === k) params[k] = { ...params[k], v: valeurDe(v, k) }
    maj({ ...loi, params, animation: null }, true)
  }
  const res = calculerLoi(loi)
  const calcul = calculDe(loi)
  const { e: esperance, s: ecart } = momentsLoi(v)
  const calculDefaut = (t: TypeCalcul): CalculLoi => {
    if (v.loi === 'normale') return { type: t, a: arr(v.mu - v.sigma), b: arr(v.mu + v.sigma) }
    const m = Math.round(esperance)
    const d = Math.max(1, Math.round(ecart))
    return { type: t, a: t === 'egal' ? m : Math.max(0, m - d), b: Math.min(v.n, m + d) }
  }
  const choisirCalcul = (t: TypeCalcul | null) => {
    if (t === null) return maj({ ...loi, calcul: null })
    // Les bornes déjà tapées sont gardées quand on change de genre de calcul.
    const ancien = calcul ?? (loi.calcul && typeof loi.calcul === 'object' ? loi.calcul : null)
    const base = calculDefaut(t)
    maj({ ...loi, calcul: ancien ? { type: t, a: t === 'egal' && v.loi === 'binomiale' ? Math.round(ancien.a) : ancien.a, b: ancien.b } : base })
  }
  const champ = (k: 'a' | 'b') =>
    calcul && (
      <ChampValeur
        etiquette={<MathInline tex={calcul.type === 'egal' ? 'k =' : `${k} =`} />}
        valeur={calcul[k]}
        appliquer={(x) => maj({ ...loi, calcul: { ...calcul, [k]: x } })}
      />
    )
  return (
    <>
      <div className="stat-actions">
        <span className="stat-effectif" data-tex={`X \\sim ${latexLoi(v, loi)}`}>
          <MathInline tex={`X \\sim ${latexLoi(v, loi)}`} />
        </span>
        <button type="button" className="projection-duree traceur-choix" onClick={() => cadrer((g) => cadrageLoi(loi, Date.now(), g))} title="La vue montre toute la loi">
          Cadrer la vue
        </button>
        <BoutonRetirer etiquette={normale ? 'Effacer la loi normale' : 'Effacer la loi binomiale'} onClick={() => annotations.retirerEpingle(cle, loi as unknown as ElementAnnotation)} />
      </div>
      <div className="stat-parametres">
        {noms.map((nom) => (
          <ChampValeur key={nom} etiquette={<MathInline tex={`${nom === 'μ' ? '\\mu' : nom === 'σ' ? '\\sigma' : nom} =`} />} valeur={valeurDe(v, nom)} appliquer={(x) => taper(nom, x)} />
        ))}
      </div>
      <div className="params" role="group" aria-label="Curseurs de la loi">
        {noms.map((nom) => (
          <LigneParametre key={nom} courbe={loi} n={nom} remplacer={remplacer} className="param" entier={nom === 'n'} />
        ))}
      </div>
      <p className="traceur-aide">
        {v.loi === 'normale' ? (
          <>
            <span className="stat-moment"><MathInline tex={`E(X) = \\mu = ${nombreStat(v.mu).latex}`} /></span> <span className="stat-moment"><MathInline tex={`\\sigma(X) = ${nombreStat(v.sigma).latex}`} /></span>
          </>
        ) : (
          <>
            <span className="stat-moment"><MathInline tex={`E(X) = np = ${nombreStat(esperance).latex}`} /></span> <span className="stat-moment"><MathInline tex={`\\sigma(X) = \\sqrt{np(1-p)} ${egalLatex(nombreStat(ecart))}`} /></span>
          </>
        )}
      </p>
      <p className="resoudre-titre">Probabilité coloriée</p>
      <div className={`stat-calculs${normale ? '' : ' stat-calculs--cinq'}`} role="radiogroup" aria-label="Probabilité coloriée">
        {CALCULS[sorte].map(([t, tex, nom]) => (
          <button key={t ?? 'aucune'} type="button" role="radio" aria-checked={(calcul?.type ?? null) === t} aria-label={nom} title={nom} className="projection-duree traceur-choix" onClick={() => choisirCalcul(t)}>
            <MathInline tex={tex} />
          </button>
        ))}
      </div>
      {calcul && (
        <div className="aire-bornes">
          {(calcul.type === 'entre' || calcul.type === 'droite' || calcul.type === 'egal') && champ('a')}
          {(calcul.type === 'entre' || calcul.type === 'gauche') && champ('b')}
        </div>
      )}
      {res &&
        (res.ok ? (
          <div className="tangente-resultat stat-resultat stat-proba" aria-live="polite" data-tex={`${res.latexEvenement} ${res.latexP}`}>
            <MathInline tex={`${res.latexEvenement} ${res.latexP}`} />
            {res.latexDetail && (
              <span className="tangente-detail">
                <MathInline tex={`= ${res.latexDetail}`} /> (on se ramène à <MathInline tex="Z = \tfrac{X - \mu}{\sigma}" />)
              </span>
            )}
            {v.loi === 'binomiale' && <span className="tangente-detail">somme des barres coloriées</span>}
          </div>
        ) : (
          <p className="traceur-erreur" role="status">
            {res.erreur}
          </p>
        ))}
      {normale ? (
        <>
          <label className="traceur-case">
            <input type="checkbox" checked={!!loi.reperes} onChange={(e) => maj({ ...loi, reperes: e.target.checked })} />
            Repères <MathInline tex="\mu \pm \sigma,\ \mu \pm 2\sigma,\ \mu \pm 3\sigma" />
          </label>
          {loi.reperes && (
            <p className="traceur-aide">
              {[1, 2, 3].map((k) => `${k === 1 ? 'μ ± σ' : `μ ± ${k}σ`} : ${(regleEmpirique(k) * 100).toFixed(2).replace('.', ',')} %`).join(' · ')}
            </p>
          )}
        </>
      ) : (
        <>
          <label className="traceur-case">
            <input type="checkbox" checked={!!loi.normale} onChange={(e) => maj({ ...loi, normale: e.target.checked }, e.target.checked)} />
            <span>
              Normale superposée <span className="stat-moment"><MathInline tex="\mathcal{N}\big(np\,;\sqrt{np(1-p)}\big)" /></span>
            </span>
          </label>
          {loi.normale && (
            <div className="tangente-resultat stat-resultat stat-approximation">
              <MathInline tex={`\\mathcal{N}(${nombreStat(esperance).latex}\\,;${nombreStat(ecart).exact ? '' : '\\approx '}${nombreStat(ecart).latex})`} />
              {res?.ok && res.approximation && (
                <span className="tangente-detail">
                  avec correction de continuité : <MathInline tex={`${res.latexEvenement} ${res.approximation.latex}`} />
                </span>
              )}
              <span className="tangente-detail">
                conditions du cours (<MathInline tex="n > 30" /> et <MathInline tex="0{,}3 < p < 0{,}7" />) : {v.loi === 'binomiale' && conditionsApproximation(v.n, v.p) ? 'remplies' : 'non remplies — l’approximation peut être grossière'}
              </span>
            </div>
          )}
        </>
      )}
    </>
  )
}

const arr = (x: number) => Math.round(x * 1e6) / 1e6
function valeurDe(v: ReturnType<typeof valeursLoi>, nom: string): number {
  if (v.loi === 'normale') return nom === 'μ' ? v.mu : v.sigma
  return nom === 'n' ? v.n : v.p
}
