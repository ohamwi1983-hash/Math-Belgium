/**
 * Traceur 3D de l'écran blanc (planche 4 de « projection 2 », validée le 30/11/2026 avec toutes ses propositions) :
 * fond « Espace (3D) » (menu « fond ▾ »), bouton « 3D » de la petite barre (panneau Objets / Solides / Positions), barre
 * des vues (libre, cavalière, face, dessus, côté, les quatre), scène SVG nette (écran ET export), rotation au doigt / à la
 * souris, zoom (deux doigts, molette, − / +), points glissés sur leur arête. Géométrie PURE : `lib/projection/espace.ts`.
 * Chargé avec la projection seulement (jamais dans le paquet principal).
 * 08/12/2026 : relations F = G (`surfacesImplicites.ts`, maillage allégé pendant un geste), modifier un objet tapé (crayon,
 * « Modifier », Entrée / Échap, comme le traceur 2D), panneau réduit (`PaletteEspaceReduite` : objets et œil, curseurs).
 */
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { MathInline } from '../Math'
import { normaliserSigneMoins } from '../../lib/normaliserSaisie'
import { clePageBlanche } from '../../lib/projection/annotations'
import type { ElementAnnotation, PageBlanche } from '../../lib/projection/annotations'
import {
  aimanterRegle,
  anglesDepuis,
  CADRE_VUE,
  CADRES_QUATRE,
  cartesPositions,
  contexteEspace,
  COULEURS_ESPACE,
  COULEURS_PLANS,
  dimsParDefaut,
  estCourbe,
  inclinaisonGeneratrices,
  latexCourt,
  latexObjet,
  latexSolide,
  lireSaisieEspace,
  modifierObjetEspace,
  nomEdition,
  nomPointLibre,
  NOMS_SOLIDES,
  nomsPrisEspace,
  nouvelEspace,
  natureSectionEspace,
  nouveauPlanRegle,
  planRegleAjuste,
  poserSolide,
  resoudre,
  scene,
  sectionAnimee,
  surfacesSans,
  texteEdition,
  texteNombre,
  tourner,
  tSurSegment,
  vueEspaceDe,
  ZOOM_MAX,
  ZOOM_MIN,
  lot3Anime,
} from '../../lib/projection/espace'
import type { Cadre, CibleEdition, Espace, InfoScene, ModeVue, ObjetEspace, PlanRegle, Primitive, SorteSolide, VueEspace } from '../../lib/projection/espace'
import { arreterTour, VITESSE_TOUR, vueAuTemps } from '../../lib/projection/vueEspace'
import { OngletDeuxDroites, OngletOmbre, OngletPatron, OngletTroisPlans, CurseursLot3Reduits } from './OutilsEspace3D'
import { regleValide } from '../../lib/projection/solidesEspace'
import { couleurTeinte, DEGRADES, DOMAINE_DEFAUT, latexSurface, MAILLAGE, MAILLAGE_ANIME, nouveauParametre, partagerCadre, surfacesAnimees, surfacesDe, TEINTES } from '../../lib/projection/surfaces'
import type { SurfaceEspace } from '../../lib/projection/surfaces'
import { DOMAINE_RELATION, DOMAINE_Z_RELATION, MAILLAGE_RELATION, MAILLAGE_RELATION_LEGER } from '../../lib/projection/surfacesImplicites'
import type { ModeAngle } from '../../lib/projection/calculatrice'
import { ColonneSurfacesHtml, ColonneSurfacesSvg, OngletSurfaces } from './SurfacesEspace'
import { LigneParametre, useTicAnimation } from './TraceurEnrichi'
import { PictoBlanc } from './PictosEcranBlanc'
import type { OutilsLocaux } from './BarreOutils'
import type { MagasinAnnotations } from './magasinAnnotations'
import { useVersionAnnotations } from './magasinAnnotations'
import { suivrePointeur } from './ObjetsPage'
import { Pictogramme } from './Pictogrammes'
import type { Projection } from './useProjection'
import './espace3d.css'

type P2 = [number, number]
const L = 1280
const H = 720

export const espaceDe = (elements: ElementAnnotation[]): Espace | null => (elements.find((e) => e.genre === 'espace') as Espace | undefined) ?? null

/** Modifie la scène de la page (créée au premier objet) ; chaque modification s'annule (Ctrl+Z, « Annuler »). */
function modifier(annotations: MagasinAnnotations, cle: string, f: (e: Espace) => Espace) {
  const avant = espaceDe(annotations.liste(cle))
  if (!avant) {
    annotations.ajouter(cle, f(nouvelEspace(`esp-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`)))
    return
  }
  const apres = f(avant)
  if (apres === avant) return
  annotations.noterModif(cle, avant)
  annotations.remplacer(cle, apres)
}

/** Modification d'un cran de curseur (sans entrée d'annulation), comme les curseurs des surfaces et du plan réglé. */
function directEspace(annotations: MagasinAnnotations, cle: string, f: (e: Espace) => Espace) {
  const avant = espaceDe(annotations.liste(cle))
  if (avant) annotations.remplacer(cle, f(avant))
}

// ---------- scène SVG (écran et export) ----------

const CADRE_PLEIN: Cadre = CADRE_VUE
/** Zone utile mesurée à l'écran (px de la diapo) : bas de la petite barre, haut de la barre des vues. */
export type ZoneUtile = { haut: number; bas: number }
/**
 * Cadre de la vue simple. `zone` : la figure se cadre SOUS la petite barre et AU-DESSUS de la barre des vues (zone utile =
 * page moins les barres), même sur un écran très bas où les barres prennent une grande part de la diapo ; sans barre
 * (export, écran de la classe) : `CADRE_VUE`.
 */
export function cadreVue(zone?: ZoneUtile): Cadre {
  if (!zone) return CADRE_VUE
  const y = Math.max(CADRE_VUE.y, Math.min(zone.haut + 12, H / 2 - 100))
  return { ...CADRE_VUE, y, h: Math.max(160, Math.min(CADRE_VUE.y + CADRE_VUE.h, zone.bas - 36) - y) }
}
/** Cadre de la FIGURE (vue simple) : avec des surfaces montrées, une colonne à droite garde encarts et légendes. Les poignées
 * utilisent le même cadre que le dessin. */
export function cadreFigure(espace: Espace | null, bas?: ZoneUtile): Cadre {
  const plein = placeInfos(espace, placeNature(espace, cadreVue(bas)))
  return espace && surfacesDe(espace).some((s) => !s.cache) ? partagerCadre(plein).figure : plein
}

/** Cône double (11/12/2026) : la nature tient sur deux lignes en haut à droite ; la figure, haute, se cadre dessous. */
function placeNature(espace: Espace | null, c: Cadre): Cadre {
  if (espace?.solide?.sorte !== 'coneDouble' || !espace.nature || !espace.section) return c
  const y = Math.max(c.y, 100)
  return { ...c, y, h: Math.max(160, c.h - (y - c.y)) }
}

/** Lot 3 (11/12/2026) : boîtes d'information (ombre, trois plans, deux droites) en haut à droite ; la figure se cadre dessous. */
function placeInfos(espace: Espace | null, c: Cadre): Cadre {
  if (!espace || !(espace.soleil || espace.systeme || espace.deuxDroites)) return c
  const y = Math.max(c.y, 96)
  return { ...c, y, h: Math.max(160, c.h - (y - c.y)) }
}

/** Boîtes d'information du lot 3 (texte simple, nettes à l'export), l'une sous l'autre, sous la boîte de nature. */
function BoitesInfos({ infos, haut }: { infos: InfoScene[]; haut: number }) {
  let y = haut
  return (
    <>
      {infos.map((b) => {
        const larg = Math.min(820, 36 + Math.max(...b.lignes.map((l, i) => l.length * (i === 0 ? 11.2 : 9.6))))
        const h = 16 + b.lignes.length * 27
        const g = (
          <g key={b.role} className="espace-info" data-role={b.role}>
            <rect x={L - larg - 20} y={y} width={larg} height={h} rx={10} fill="#ffffff" fillOpacity={0.94} stroke={b.couleur} strokeWidth={2} />
            {b.lignes.map((l, i) => (
              <text key={i} x={L - 20 - larg / 2} y={y + 28 + i * 27} textAnchor="middle" className={i === 0 ? 'espace-info-titre' : 'espace-info-detail'} data-ligne={i}>
                {l}
              </text>
            ))}
          </g>
        )
        y += h + 8
        return g
      })}
    </>
  )
}

/** Instant d'une animation de surface (≈ 30 images par seconde) ; 0 sans animation. */
function useInstantAnime(actif: boolean): number {
  const [t, setT] = useState(0)
  useEffect(() => {
    if (!actif) return
    let id = 0
    let dernier = 0
    const tour = (now: number) => {
      if (now - dernier > 33) {
        dernier = now
        setT(Date.now())
      }
      id = requestAnimationFrame(tour)
    }
    id = requestAnimationFrame(tour)
    return () => cancelAnimationFrame(id)
  }, [actif])
  return actif ? t : 0
}

/**
 * La vue vient de changer (rotation, zoom — ici ou sur l'autre écran) : jusqu'à 250 ms après, le maillage des relations
 * F = G est allégé (rotation fluide), puis affiné. Seulement quand une relation est montrée (sinon rien ne change).
 */
function useVueEnMouvement(vue: VueEspace, actif: boolean): boolean {
  const [bouge, setBouge] = useState(false)
  const premier = useRef(true)
  const cle = `${vue.mode}|${vue.theta}|${vue.phi}|${vue.zoom}`
  useEffect(() => {
    if (premier.current) {
      premier.current = false
      return
    }
    if (!actif) return
    setBouge(true)
    const t = window.setTimeout(() => setBouge(false), 250)
    return () => window.clearTimeout(t)
  }, [cle, actif])
  return actif && bouge
}

/** « Les quatre » : quatre cadres sous la petite barre, au-dessus de la barre des vues. */
function cadresQuatre(zone?: ZoneUtile): Cadre[] {
  const haut = zone ? Math.max(78, Math.min(zone.haut + 10, H / 2 - 100)) : 78
  const bas = zone ? Math.max(112, H - zone.bas + 10) : 112
  const g = 14
  const w = (L - 3 * g - 20) / 2
  const h = Math.max(90, (H - haut - bas - g) / 2)
  return [0, 1, 2, 3].map((i) => ({ x: 10 + g + (i % 2) * (w + g), y: haut + Math.floor(i / 2) * (h + g), w, h }))
}

function Primitives({ prims }: { prims: Primitive[] }) {
  return (
    <>
      {prims.map((p, i) => {
        // Surface ombrée d'un solide courbe : facettes opaques, groupe translucide (aucune couture).
        if (p.k === 'groupe')
          return (
            <g key={i} opacity={p.opacite} data-role={p.role}>
              <Primitives prims={p.prims} />
            </g>
          )
        if (p.k === 'poly') return <polygon key={i} points={p.pts.map((q) => q.join(',')).join(' ')} fill={p.fill} fillOpacity={p.opacite} stroke={p.stroke ?? 'none'} strokeWidth={p.ep ?? p.filet ?? 0} strokeOpacity={p.opaciteTrait} strokeLinejoin="round" data-role={p.role} />
        if (p.k === 'ligne')
          return (
            <polyline
              key={i}
              points={p.pts.map((q) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(' ')}
              fill="none"
              stroke={p.stroke}
              strokeWidth={p.ep}
              strokeLinejoin="round"
              strokeLinecap={p.cache ? 'butt' : 'round'}
              strokeDasharray={p.cache ? `${Math.max(7, p.ep * 2.6)} ${Math.max(6, p.ep * 2.2)}` : undefined}
              data-role={p.role}
              data-cache={p.cache ? 'oui' : undefined}
            />
          )
        if (p.k === 'seg') {
          const [ax, ay] = p.a
          const [bx, by] = p.b
          const lg = Math.hypot(bx - ax, by - ay)
          if (lg < 0.5) return null
          const ux = (bx - ax) / lg
          const uy = (by - ay) / lg
          const tete = p.fleche ? Math.min(18, lg * 0.6) : 0
          return (
            <g key={i} data-role={p.role} data-cache={p.cache ? 'oui' : undefined}>
              <line x1={ax} y1={ay} x2={bx - ux * tete * 0.8} y2={by - uy * tete * 0.8} stroke={p.stroke} strokeWidth={p.ep} strokeLinecap={p.cache ? 'butt' : 'round'} strokeDasharray={p.tirets ?? (p.cache ? `${Math.max(7, p.ep * 2.6)} ${Math.max(6, p.ep * 2.2)}` : undefined)} opacity={p.cache && p.role.startsWith('arete') ? 0.85 : 1} />
              {p.fleche && <polygon points={`${bx},${by} ${bx - ux * tete - uy * tete * 0.45},${by - uy * tete + ux * tete * 0.45} ${bx - ux * tete + uy * tete * 0.45},${by - uy * tete - ux * tete * 0.45}`} fill={p.stroke} />}
            </g>
          )
        }
        if (p.k === 'pt')
          return (
            <g key={i} data-role={p.role} data-nom={p.nom} data-cache={p.cache ? 'oui' : undefined}>
              {p.anneau && <circle cx={p.p[0]} cy={p.p[1]} r={p.r + 8} fill="none" stroke={p.couleur} strokeWidth={3} />}
              <circle cx={p.p[0]} cy={p.p[1]} r={p.r} fill={p.cache ? '#fbfaf7' : p.couleur} stroke={p.couleur} strokeWidth={p.cache ? 2.5 : 1.5} />
            </g>
          )
        return (
          <text
            key={i}
            x={p.p[0]}
            y={p.p[1]}
            fill={p.couleur}
            fontSize={p.taille}
            fontStyle={p.italique ? 'italic' : undefined}
            fontWeight={p.gras ? 700 : p.sans ? 600 : undefined}
            textAnchor={p.ancre ?? 'start'}
            className={p.italique ? 'espace-lettre' : p.sans ? 'espace-texte' : 'espace-nombre'}
            data-role={p.role}
            transform={p.angle ? `rotate(${p.angle.toFixed(2)} ${p.p[0]} ${p.p[1]})` : undefined}
            {...(p.long ? { stroke: '#fbfaf7', strokeWidth: 5, strokeLinejoin: 'round' as const, paintOrder: 'stroke' } : {})}
          >
            {p.texte.startsWith('→') ? (
              <>
                <tspan className="espace-fleche-nom" dy={-0} dx={0}>
                  {p.texte.slice(1)}
                </tspan>
                <tspan className="espace-fleche" x={p.p[0]} dy={-p.taille * 0.72} fontStyle="normal" fontSize={p.taille * 0.7}>
                  →
                </tspan>
              </>
            ) : /^π\d+$/.test(p.texte) ? (
              <>
                π<tspan fontSize={p.taille * 0.62} dy={p.taille * 0.22} fontStyle="normal">{p.texte.slice(1)}</tspan>
              </>
            ) : /^[A-Za-z]_\d+$/.test(p.texte) ? (
              <>
                {p.texte[0]}
                <tspan fontSize={p.taille * 0.62} dy={p.taille * 0.22} fontStyle="normal">
                  {p.texte.slice(2)}
                </tspan>
              </>
            ) : (
              p.texte
            )}
          </text>
        )
      })}
    </>
  )
}

/** Scène d'une page « Espace » : la vue choisie, ou les quatre vues dans quatre cadres. Même composant à l'export. */
export function SceneEspaceSvg({ espace, vue: vueDonnee, page, bas, instant, allege }: { espace: Espace | null; vue: VueEspace; page?: PageBlanche; bas?: ZoneUtile; instant?: number; allege?: boolean }) {
  const e = espace ?? nouvelEspace('vide')
  // Tour automatique (lot 3) : l'angle au même instant sur les deux écrans (donnée « début + vitesse »).
  const vue = vueDonnee.tour ? vueAuTemps(vueDonnee, instant || Date.now()) : vueDonnee
  const angle: ModeAngle = page?.angle === 'deg' ? 'deg' : 'rad'
  const avecSurfaces = surfacesDe(e).some((s) => !s.cache)
  // Relations F = G (marching cubes) : maillage allégé pendant un geste ou une animation, affiné ensuite.
  const avecRelations = surfacesDe(e).some((s) => !s.cache && s.relation)
  const leger = useVueEnMouvement(vue, avecRelations)
  const maillageRelation = allege || leger ? MAILLAGE_RELATION_LEGER : vue.mode === 'quatre' ? 20 : MAILLAGE_RELATION
  const { vues, colonne, maillage } = useMemo(() => {
    const plein = placeInfos(e, placeNature(e, cadreVue(bas)))
    // Surfaces : maillage allégé pendant une animation, un peu plus fin quand on zoome.
    const options = { angle, maintenant: instant || undefined, maillage: allege ? MAILLAGE_ANIME : Math.min(60, Math.round(MAILLAGE * Math.max(1, Math.min(1.5, vue.zoom)))), maillageRelation }
    if (vue.mode !== 'quatre') {
      const { figure, colonne } = avecSurfaces ? partagerCadre(plein) : { figure: plein, colonne: null }
      return { vues: [{ cadre: figure, sc: scene(e, vue.mode, vue, figure, options), titre: null as null | { titre: string; sous?: string } }], colonne, maillage: options.maillage }
    }
    return {
      colonne: null,
      maillage: Math.min(options.maillage, 28),
      vues: cadresQuatre(bas).map((c, i) => {
        const def = CADRES_QUATRE[i]
        const inner = { x: c.x + 8, y: c.y + 30, w: c.w - 16, h: c.h - 36 }
        return { cadre: c, sc: scene(e, def.mode, { ...vue, zoom: vue.zoom * 0.92 }, inner, { ...options, etiquettes: def.mode === 'cavaliere', maillage: Math.min(options.maillage, 28) }), titre: { titre: def.titre, sous: def.sous } }
      }),
    }
  }, [e, vue, bas, angle, instant, allege, avecSurfaces, maillageRelation])
  const principale = vues[0].sc
  return (
    <>
    <svg className="espace-svg" width={L} height={H} viewBox={`0 0 ${L} ${H}`} role="img" aria-label={`Espace (3D), vue ${NOMS_VUES[vue.mode]}`} data-mode={vue.mode} data-page={page?.id} data-maillage={avecSurfaces ? maillage : undefined} data-maillage-relation={avecRelations ? maillageRelation : undefined} data-theta={vue.mode === 'libre' ? Math.round(vue.theta) : undefined} data-phi={vue.mode === 'libre' ? Math.round(vue.phi) : undefined}>
      {vues.map(({ cadre, sc, titre }, i) => (
        <g key={i}>
          {titre && (
            <>
              <rect x={cadre.x} y={cadre.y} width={cadre.w} height={cadre.h} rx={10} fill="#ffffff" stroke="#dfe7ec" strokeWidth={1.5} />
              <text x={cadre.x + 14} y={cadre.y + 24} className="espace-titre-vue">
                {titre.titre}
              </text>
              {titre.sous && (
                <text x={cadre.x + 14} y={cadre.y + 44} className="espace-sous-vue">
                  {titre.sous}
                </text>
              )}
            </>
          )}
          <Primitives prims={sc.prims} />
        </g>
      ))}
      {e.nature && principale.nature && (vue.mode === 'quatre' || e.sectionMode !== 'faces' || (e.sectionPas ?? 0) >= principale.etapes.length) && (() => {
        const texte = `section : ${article(principale.nature)}${principale.nature}`
        // Seconde ligne (cône, cône double) : l'angle du plan comparé à celui des génératrices.
        const detail = principale.natureDetail ?? null
        const w = Math.min(760, 44 + Math.max(texte.length * 13.2, detail ? detail.length * 10.4 : 0))
        const y = 10
        return (
          <g className="espace-nature" data-role="nature">
            <rect x={L - w - 20} y={y} width={w} height={detail ? 80 : 52} rx={10} fill="#ffffff" stroke={COULEURS_ESPACE.section} strokeWidth={2.5} />
            <text x={L - 20 - w / 2} y={y + 35} textAnchor="middle" className="espace-nature-texte">
              {texte}
            </text>
            {detail && (
              <text x={L - 20 - w / 2} y={y + 66} textAnchor="middle" className="espace-nature-detail" data-role="nature-detail">
                {detail}
              </text>
            )}
          </g>
        )
      })()}
      {principale.infos && vue.mode !== 'quatre' && <BoitesInfos infos={principale.infos} haut={e.nature && principale.nature ? (principale.natureDetail ? 100 : 72) : 10} />}
      {principale.messageSection && e.section && (
        <text x={L - 30} y={120} textAnchor="end" className="espace-nature-texte" data-role="section-vide">
          {principale.messageSection}
        </text>
      )}
      {e.section && principale.section && principale.section.sorte !== 'polygone' && (
        <text x={L - 30} y={120} textAnchor="end" className="espace-nature-texte" data-role="section-vide">
          {principale.section.sorte === 'vide' ? 'le plan ne coupe pas le solide' : principale.section.sorte === 'point' ? 'le plan touche le solide en un sommet' : 'le plan touche le solide le long d’une arête'}
        </text>
      )}
      {colonne && principale.surfaces.length > 0 && <ColonneSurfacesSvg preps={principale.surfaces} colonne={colonne} echelle={principale.echelleZ} />}
    </svg>
    {colonne && principale.surfaces.length > 0 && <ColonneSurfacesHtml preps={principale.surfaces} colonne={colonne} echelle={principale.echelleZ} />}
    </>
  )
}

/** Article de la nature (« un carré », « une ellipse », « deux droites… » sans article), espace compris. */
const article = (nature: string) => (/^(ellipse|parabole|hyperbole|droite)/.test(nature) ? 'une ' : /^deux /.test(nature) ? '' : 'un ')

export const NOMS_VUES: Record<ModeVue, string> = { libre: 'libre', cavaliere: 'cavalière', face: 'face', dessus: 'dessus', cote: 'côté', quatre: 'les quatre' }

// ---------- calque interactif (écran) ----------

/**
 * Scène + gestes : glisser (souris, un doigt) SANS outil = tourner (passe en vue libre ; un simple toucher ne fait rien),
 * deux doigts = zoom, molette = zoom ; points posés sur une arête : poignée (≥ 44 px réels) glissée le long de l'arête.
 * Un outil pris (stylo…) : la scène est inerte, on écrit par-dessus.
 */
export function CalqueEspace({
  projection,
  annotations,
  cle,
  blanche,
  outils,
  echelle,
  versDiapo,
}: {
  projection: Projection
  annotations: MagasinAnnotations
  cle: string
  blanche: PageBlanche
  outils: OutilsLocaux
  echelle: number
  versDiapo: (cx: number, cy: number) => P2
}) {
  useVersionAnnotations(annotations)
  const espace = espaceDe(annotations.pages.get(cle) ?? [])
  const vue = vueEspaceDe(blanche.espace)
  const vueRef = useRef(vue)
  vueRef.current = vue
  const calque = useRef<HTMLDivElement>(null)
  const doigts = useRef(new Map<number, P2>())
  const pince = useRef<{ d0: number; z0: number } | null>(null)
  const actif = outils.stylo
  // Surfaces animées (paramètre, coupe, point) : la scène suit à chaque image, maillage allégé (les deux écrans calculent la
  // même valeur au même instant).
  const anime = !!espace && (surfacesAnimees(surfacesDe(espace)) || sectionAnimee(espace) || lot3Anime(espace))
  // Tour automatique (lot 3) : la scène suit à chaque image (≈ 30 par seconde), maillage gardé.
  const tour = !!vue.tour && vue.mode === 'libre'
  const instant = useInstantAnime(anime || tour)
  // Petite barre et barre des vues (même scène : plein écran ou zone du professeur) : la figure se cadre entre les deux,
  // bords mesurés en px de la diapo (les barres ont une taille fixe à l'écran : sur un écran bas, elles prennent une plus
  // grande part de la diapo).
  const fond = useRef<HTMLDivElement>(null)
  const [bas, setBas] = useState<ZoneUtile | undefined>(undefined)
  useEffect(() => {
    const mesurer = () => {
      const f = fond.current
      if (!f) return
      const zone: ParentNode = f.closest('.prof-scene-zone') ?? document
      const r = zone.querySelector('.espace-vues')?.getBoundingClientRect()
      const t = zone.querySelector('.projection-blanc-barre')?.getBoundingClientRect()
      const z = r && r.height > 0 ? { bas: Math.round(versDiapo(r.left, r.top)[1]), haut: t && t.height > 0 ? Math.round(versDiapo(t.left, t.bottom)[1]) : 0 } : undefined
      setBas((v) => (v && z && Math.abs(v.bas - z.bas) < 2 && Math.abs(v.haut - z.haut) < 2 ? v : v === z ? v : z))
    }
    mesurer()
    const minuterie = window.setInterval(mesurer, 500)
    window.addEventListener('resize', mesurer)
    return () => {
      window.clearInterval(minuterie)
      window.removeEventListener('resize', mesurer)
    }
  }, [versDiapo])
  // Molette : zoom (écouteur natif non passif : la page ne défile pas).
  useEffect(() => {
    const el = calque.current
    if (!el) return
    const roue = (ev: WheelEvent) => {
      ev.preventDefault()
      const dy = ev.deltaMode === 1 ? ev.deltaY * 40 : ev.deltaMode === 2 ? ev.deltaY * 800 : ev.deltaY
      const v = vueRef.current
      const f = Math.exp(-Math.max(-600, Math.min(600, dy)) * (ev.ctrlKey ? 0.01 : 0.0015))
      projection.majEspace({ ...v, zoom: Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, v.zoom * f)) })
    }
    el.addEventListener('wheel', roue, { passive: false })
    return () => el.removeEventListener('wheel', roue)
  }, [projection, actif])

  const surBas = (ev: React.PointerEvent) => {
    if (ev.pointerType === 'mouse' && ev.button !== 0) return
    ev.preventDefault()
    ev.stopPropagation()
    const p0 = versDiapo(ev.clientX, ev.clientY)
    doigts.current.set(ev.pointerId, p0)
    if (doigts.current.size >= 2) {
      const [a, b] = [...doigts.current.values()]
      pince.current = { d0: Math.max(1, Math.hypot(b[0] - a[0], b[1] - a[1])), z0: vueRef.current.zoom }
      return
    }
    // Un toucher ou un glisser arrête le tour automatique (vue figée à l'angle atteint, sur les deux écrans).
    let v0 = vueRef.current
    if (v0.tour) {
      v0 = arreterTour(v0)
      projection.majEspace(v0)
    }
    const [t0, f0] = anglesDepuis(v0)
    let bouge = false
    suivrePointeur(
      ev,
      (pe) => {
        const p = versDiapo(pe.clientX, pe.clientY)
        doigts.current.set(ev.pointerId, p)
        if (pince.current && doigts.current.size >= 2) {
          const [a, b] = [...doigts.current.values()]
          const d = Math.max(1, Math.hypot(b[0] - a[0], b[1] - a[1]))
          projection.majEspace({ ...vueRef.current, zoom: Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, (pince.current.z0 * d) / pince.current.d0)) })
          return
        }
        if (pince.current) return
        const dx = p[0] - p0[0]
        const dy = p[1] - p0[1]
        if (!bouge && Math.hypot(dx, dy) < 4) return
        bouge = true
        if (vueRef.current.mode === 'quatre') return
        const [t, f] = tourner(t0, f0, dx, dy)
        projection.majEspace({ mode: 'libre', theta: t, phi: f, zoom: vueRef.current.zoom })
      },
      () => {
        doigts.current.delete(ev.pointerId)
        if (doigts.current.size < 2) pince.current = null
      },
    )
  }
  const autreDoigt = (ev: React.PointerEvent) => {
    // Deuxième doigt posé pendant la rotation : il pince (zoom).
    if (doigts.current.size >= 1 && ev.pointerType === 'touch') {
      surBas(ev)
      const pid = ev.pointerId
      const bouger = (pe: PointerEvent) => {
        if (pe.pointerId !== pid) return
        doigts.current.set(pid, versDiapo(pe.clientX, pe.clientY))
      }
      const fin = (pe: PointerEvent) => {
        if (pe.pointerId !== pid) return
        doigts.current.delete(pid)
        pince.current = null
        window.removeEventListener('pointermove', bouger, true)
        window.removeEventListener('pointerup', fin, true)
        window.removeEventListener('pointercancel', fin, true)
      }
      window.addEventListener('pointermove', bouger, true)
      window.addEventListener('pointerup', fin, true)
      window.addEventListener('pointercancel', fin, true)
      return true
    }
    return false
  }

  // Poignées des points posés sur une arête (vue simple seulement).
  const poignees = useMemo(() => {
    if (!espace || vue.mode === 'quatre' || actif) return []
    const r = resoudre(espace)
    if (!espace.objets.some((o) => o.sorte === 'point' && !o.cache && r.surArete.has(o.nom))) return []
    const sc = scene(espace, vue.mode, vueAuTemps(vue), cadreFigure(espace, bas))
    return espace.objets
      .filter((o) => o.sorte === 'point' && !o.cache && r.surArete.has(o.nom))
      .map((o) => {
        const sa = r.surArete.get(o.nom)!
        return { o, a: sc.ecran(r.points.get(sa.a)!), b: sc.ecran(r.points.get(sa.b)!), p: sc.ecran(r.points.get(o.nom)!) }
      })
  }, [espace, vue, actif, bas])
  const rayon = Math.max(22, echelle > 0 ? 22 / echelle : 22)

  return (
    <>
      <div ref={fond} className="espace-fond" aria-hidden={false}>
        <SceneEspaceSvg espace={espace} vue={vue} page={blanche} bas={bas} instant={anime || tour ? instant : undefined} allege={anime} />
      </div>
      {!actif && (
        <div
          ref={calque}
          className="projection-vue projection-interactif espace-geste"
          aria-hidden="true"
          data-mode={vue.mode}
          onPointerDown={(ev) => {
            if (autreDoigt(ev)) return
            surBas(ev)
          }}
          onClick={(ev) => ev.stopPropagation()}
        />
      )}
      {poignees.length > 0 && (
        <svg className="espace-poignees" width={L} height={H} viewBox={`0 0 ${L} ${H}`}>
          {poignees.map(({ o, a, b, p }) => (
            <circle
              key={o.id}
              className="poignee projection-interactif espace-poignee"
              data-nom={o.nom}
              cx={p[0]}
              cy={p[1]}
              r={rayon}
              onPointerDown={(ev) => {
                if (ev.pointerType === 'mouse' && ev.button !== 0) return
                ev.stopPropagation()
                ev.preventDefault()
                const avant = espaceDe(annotations.liste(cle))
                if (!avant) return
                let dernier = avant
                suivrePointeur(
                  ev,
                  (pe) => {
                    const t = Math.round(tSurSegment(a, b, versDiapo(pe.clientX, pe.clientY)) * 1000) / 1000
                    dernier = { ...dernier, objets: dernier.objets.map((x) => (x.id === o.id && x.sorte === 'point' && 'arete' in x.def ? { ...x, def: { ...x.def, t } } : x)) }
                    annotations.remplacer(cle, dernier)
                  },
                  () => {
                    if (dernier !== avant) annotations.noterModif(cle, avant)
                  },
                )
              }}
              onClick={(ev) => ev.stopPropagation()}
            >
              <title>{`Glisser ${o.nom} sur son arête`}</title>
            </circle>
          ))}
        </svg>
      )}
    </>
  )
}

// ---------- barre des vues ----------

const VUES: ModeVue[] = ['libre', 'cavaliere', 'face', 'dessus', 'cote', 'quatre']
const VUE_TOUR_DEPART = { theta: 30, phi: 20 }
export function VuesEspace({ projection, page, visible = true }: { projection: Projection; page: PageBlanche; visible?: boolean }) {
  const v = vueEspaceDe(page.espace)
  return (
    <div className={`espace-vues-zone${visible ? '' : ' masquee'}`}>
      <div className="espace-vues projection-interactif" role="toolbar" aria-label="Vues de l’espace" onClick={(e) => e.stopPropagation()}>
        {VUES.map((m) => (
          <button
            key={m}
            type="button"
            className="espace-vue"
            aria-pressed={v.mode === m}
            title={m === 'libre' ? 'Vue libre : glisser au doigt ou à la souris pour tourner' : m === 'cavaliere' ? 'Perspective cavalière, comme au cours et sur papier' : m === 'quatre' ? 'Cavalière et les trois vues, toutes reliées' : `Vue de ${NOMS_VUES[m]}`}
            onClick={() => projection.majEspace({ ...arreterTour(v), mode: m })}
          >
            {NOMS_VUES[m]}
          </button>
        ))}
        {/* Tour automatique (lot 3) : la vue tourne lentement autour de l'axe vertical ; un toucher l'arrête, ce bouton le relance. */}
        <button
          type="button"
          className="espace-vue espace-tour"
          aria-pressed={!!v.tour && v.mode === 'libre'}
          title={v.tour ? 'Arrêter le tour automatique' : 'Tour automatique : la figure tourne lentement (un toucher l’arrête)'}
          onClick={() => {
            if (v.tour && v.mode === 'libre') return projection.majEspace(arreterTour(v))
            const [t, f] = v.mode === 'quatre' ? [VUE_TOUR_DEPART.theta, VUE_TOUR_DEPART.phi] : anglesDepuis(v)
            projection.majEspace({ mode: 'libre', theta: t, phi: f, zoom: v.zoom, tour: { debut: Date.now(), vitesse: VITESSE_TOUR } })
          }}
        >
          ⟳ tour
        </button>
      </div>
    </div>
  )
}

// ---------- panneau « 3D » ----------

type Onglet = 'objets' | 'solides' | 'positions' | 'surfaces'
let dernierOnglet: Onglet = 'objets'
/** Focus à donner (clavier) : au panneau réduit après « Réduire », à « Réduire » après « Agrandir ». */
let focusReduit3D = false
let focusReduire3D = false
type ChampEdition = { edition: Edition | null; finirEdition: () => void }
type Crayon = (o: ObjetEspace) => () => void

/** Couleur d'un nouvel objet : points bleus, vecteurs rouges, droites gris foncé, plans chacun la sienne. */
function couleurPour(sorte: ObjetEspace['sorte'], objets: ObjetEspace[]): string {
  if (sorte === 'plan') {
    const prises = objets.filter((o) => o.sorte === 'plan').map((o) => o.couleur)
    return COULEURS_PLANS.find((c) => !prises.includes(c)) ?? COULEURS_PLANS[objets.length % COULEURS_PLANS.length]
  }
  return sorte === 'point' ? COULEURS_ESPACE.point : sorte === 'vecteur' ? COULEURS_ESPACE.vecteur : COULEURS_ESPACE.droite
}

/** Noms pris sur la page : points (sommets compris), objets, surfaces et points posés sur elles. */
const nomsPris = (e: Espace, r: ReturnType<typeof resoudre>): string[] => nomsPrisEspace(e, r)

/** Nouvelle surface tapée : sa teinte (la première libre), domaine [−3 ; 3] × [−3 ; 3] (relation : boîte [−4 ; 4]³), un curseur
 * par paramètre. */
function nouvelleSurface(lu: { sorte: 'surface' | 'relation'; nom: string; saisie: string; params: string[] }, deja: SurfaceEspace[]): SurfaceEspace {
  const prises = deja.map((s) => s.teinte)
  return {
    id: `s${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`,
    nom: lu.nom,
    saisie: lu.saisie,
    teinte: TEINTES.find((t) => !prises.includes(t)) ?? TEINTES[deja.length % TEINTES.length],
    domaine: [...(lu.sorte === 'relation' ? DOMAINE_RELATION : DOMAINE_DEFAUT)] as [number, number, number, number],
    ...(lu.params.length ? { params: Object.fromEntries(lu.params.map((p) => [p, nouveauParametre()])), animation: null } : {}),
    ...(lu.sorte === 'relation' ? { relation: true as const, domaineZ: [...DOMAINE_Z_RELATION] as [number, number] } : {}),
  }
}

/** Modification en cours (« comme le traceur 2D ») : l'objet visé ; `jeton` change à chaque nouveau départ. */
type Edition = { cible: CibleEdition; jeton: number }
/** Nom de l'objet modifié (libéré pour la relecture : il garde son nom). */
function nomCible(e: Espace, c: CibleEdition): string | null {
  if (c.genre === 'objet') return e.objets.find((o) => o.id === c.id)?.nom ?? null
  const s = surfacesDe(e).find((x) => x.id === (c.genre === 'surface' ? c.id : c.surface))
  return c.genre === 'surface' ? (s?.nom ?? null) : (s?.points?.find((p) => p.id === c.id)?.nom ?? null)
}
const memeCible = (a: CibleEdition | undefined, b: CibleEdition) => !!a && a.genre === b.genre && a.id === b.id

function ChampObjet({
  annotations,
  cle,
  espace,
  quatrieme,
  exemple,
  idChamp,
  angle = 'rad',
  apresSurface,
  edition = null,
  finirEdition,
}: {
  annotations: MagasinAnnotations
  cle: string
  espace: Espace | null
  quatrieme: boolean
  exemple: string
  idChamp: string
  angle?: ModeAngle
  apresSurface?: () => void
  edition?: Edition | null
  finirEdition?: () => void
}) {
  const e = espace ?? nouvelEspace('')
  // Modification (« comme le traceur 2D ») : la case reprend le texte de l'objet ; `brouillon` = ce qui était tapé avant (rendu
  // à la fin de la modification).
  const texteDepart = edition ? texteEdition(e, edition.cible) : null
  const [saisie, setSaisie] = useState(texteDepart ?? '')
  const [erreur, setErreur] = useState<string | null>(null)
  const brouillon = useRef<string | null>(texteDepart !== null ? '' : null)
  const champ = useRef<HTMLInputElement>(null)
  const jeton = edition?.jeton ?? 0
  useEffect(() => {
    if (!edition) {
      if (brouillon.current !== null) {
        setSaisie(brouillon.current)
        brouillon.current = null
        setErreur(null)
      }
      return
    }
    if (brouillon.current === null) brouillon.current = saisie
    setSaisie(texteEdition(e, edition.cible) ?? '')
    setErreur(null)
    const id = window.requestAnimationFrame(() => {
      const el = champ.current
      if (!el) return
      el.focus()
      el.setSelectionRange(el.value.length, el.value.length)
    })
    return () => window.cancelAnimationFrame(id)
  }, [jeton]) // eslint-disable-line react-hooks/exhaustive-deps
  const libre = edition ? nomCible(e, edition.cible) : null
  const ctx = contexteEspace(e, quatrieme, libre ? [libre] : [])
  const surfaces = surfacesDe(e)
  const nomModifie = edition ? nomEdition(e, edition.cible) : null
  const apercu = saisie.trim() ? lireSaisieEspace(saisie, ctx, edition ? surfacesSans(surfaces, edition.cible) : surfaces, angle) : null
  const placer = () => {
    if (edition) {
      const cible = edition.cible
      const m = modifierObjetEspace(e, cible, saisie, quatrieme, angle)
      if (!m.ok) return setErreur(m.erreur)
      setErreur(null)
      if (!m.inchange)
        modifier(annotations, cle, (x) => {
          const m2 = modifierObjetEspace(x, cible, saisie, quatrieme, angle)
          return m2.ok && !m2.inchange ? m2.espace : x
        })
      finirEdition?.()
      return
    }
    const lu = lireSaisieEspace(saisie, ctx, surfaces, angle)
    if (!lu.ok) return setErreur(lu.erreur)
    setErreur(null)
    if (lu.sorte === 'surface' || lu.sorte === 'relation') {
      modifier(annotations, cle, (x) => ({ ...x, surfaces: [...surfacesDe(x), nouvelleSurface(lu, surfacesDe(x))] }))
      apresSurface?.()
    } else if (lu.sorte === 'pointSurface') {
      const id = `p${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`
      modifier(annotations, cle, (x) => ({
        ...x,
        surfaces: surfacesDe(x).map((s) => {
          if (s.nom !== lu.surface) return s
          const [a, b, c, d] = s.domaine
          return { ...s, points: [...(s.points ?? []), { id, nom: lu.nom, params: { x: { v: lu.x, min: a, max: b, pas: 0.1 }, y: { v: lu.y, min: c, max: d, pas: 0.1 } }, animation: null }] }
        }),
      }))
      apresSurface?.()
    } else {
      const id = `o${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`
      modifier(annotations, cle, (x) => ({ ...x, objets: [...x.objets, { id, nom: lu.nom, sorte: lu.sorte, def: lu.def, couleur: couleurPour(lu.sorte, x.objets) } as ObjetEspace] }))
    }
    setSaisie('')
  }
  return (
    <div className="espace-saisie">
      <form
        className="traceur-ligne traceur-ligne--saisie"
        onSubmit={(ev) => {
          ev.preventDefault()
          placer()
        }}
      >
        <label className="sr-only" htmlFor={idChamp}>
          Objet à placer
        </label>
        <input
          ref={champ}
          id={idChamp}
          className="traceur-saisie espace-champ"
          type="text"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          placeholder={exemple}
          value={saisie}
          aria-invalid={erreur ? true : undefined}
          aria-describedby={[erreur ? `${idChamp}-erreur` : '', edition ? `${idChamp}-edition` : ''].filter(Boolean).join(' ') || undefined}
          onChange={(ev) => {
            setSaisie(normaliserSigneMoins(ev.target.value))
            setErreur(null)
          }}
          onKeyDown={(ev) => {
            if (ev.key === 'Escape' && edition) {
              ev.preventDefault()
              ev.stopPropagation()
              finirEdition?.()
            }
          }}
        />
        <button type="submit" className={`projection-duree traceur-tracer${edition ? ' traceur-tracer--modifier' : ''}`}>
          {edition ? 'Modifier' : 'Placer'}
        </button>
      </form>
      {edition && nomModifie && (
        <p id={`${idChamp}-edition`} className="traceur-edition espace-edition" style={{ ['--c' as string]: nomModifie.couleur }} title="Le même objet : même nom, même couleur ; ce qui en dépend suit.">
          <span>
            Modifier <MathInline tex={nomModifie.tex} /> : Entrée remplace, Échap annule.
          </span>
          <button type="button" className="projection-duree traceur-edition-annuler" onClick={() => finirEdition?.()}>
            Annuler
          </button>
        </p>
      )}
      <span className="traceur-apercu espace-apercu" aria-live="polite">
        {apercu?.ok ? <MathInline tex={apercu.latex} /> : null}
      </span>
      {erreur && (
        <p id={`${idChamp}-erreur`} className="traceur-erreur" role="alert">
          {erreur}
        </p>
      )}
    </div>
  )
}

function LigneObjet({ o, r, annotations, cle, oeil, editer, enModification }: { o: ObjetEspace; r: ReturnType<typeof resoudre>; annotations: MagasinAnnotations; cle: string; oeil?: boolean; editer?: () => void; enModification?: boolean }) {
  const tex = latexCourt(o).length > 60 ? latexCourt(o) : latexObjet(o, r)
  const nomLisible = o.sorte === 'plan' ? `le plan ${o.nom.replace(/^pi/, 'π')}` : o.sorte === 'droite' ? `la droite ${o.nom}` : o.sorte === 'vecteur' ? `le vecteur ${o.nom}` : `le point ${o.nom}`
  return (
    <li className={`traceur-courbe espace-objet${o.cache ? ' espace-objet--cache' : ''}${enModification ? ' en-modification' : ''}`} style={{ ['--c' as string]: o.couleur }} data-sorte={o.sorte} data-nom={o.nom}>
      <span className="traceur-pastille" aria-hidden="true" />
      <MathInline tex={o.sorte === 'droite' || o.sorte === 'plan' ? latexCourt(o) : tex} />
      {editer && (
        <button type="button" className="traceur-modifier espace-modifier" aria-label={`Modifier ${nomLisible}`} aria-pressed={!!enModification} title="Modifier (même nom, même couleur ; ce qui en dépend suit)" onClick={editer}>
          <Pictogramme nom="crayon" taille={16} />
        </button>
      )}
      {oeil && (
        <button type="button" className="traceur-retirer espace-oeil" aria-pressed={!o.cache} aria-label={o.cache ? `Montrer ${nomLisible}` : `Cacher ${nomLisible}`} title={o.cache ? 'Montrer' : 'Cacher'} onClick={() => modifier(annotations, cle, (x) => ({ ...x, objets: x.objets.map((y) => (y.id === o.id ? { ...y, cache: !y.cache } : y)) }))}>
          <Pictogramme nom={o.cache ? 'masquer' : 'oeil'} taille={18} />
        </button>
      )}
      <button
        type="button"
        className="traceur-retirer"
        aria-label={`Retirer ${nomLisible}`}
        title="Retirer"
        onClick={() =>
          modifier(annotations, cle, (x) => {
            // Ce qui dépend de lui part avec lui (droite par ce point, plan, section…).
            const parti = new Set([o.nom])
            let objets = x.objets.filter((y) => y.id !== o.id)
            let change = true
            while (change) {
              change = false
              for (const y of objets) {
                const d = JSON.stringify(y.def)
                if ([...parti].some((n) => d.includes(`"${n}"`))) {
                  parti.add(y.nom)
                  objets = objets.filter((z) => z.id !== y.id)
                  change = true
                }
              }
            }
            const sec = x.section && !('regle' in x.section) && ('noms' in x.section ? x.section.noms.some((n) => parti.has(n)) : x.section.plan === o.id || !objets.some((z) => z.id === (x.section as { plan: string }).plan))
            return { ...x, objets, ...(sec ? { section: undefined, sectionPas: 0 } : {}) }
          })
        }
      >
        <Pictogramme nom="fermer" taille={16} />
      </button>
    </li>
  )
}

export function PaletteEspace({ id, projection, annotations, page, outils, setOutils }: { id?: string; projection: Projection; annotations: MagasinAnnotations; page: PageBlanche; outils: OutilsLocaux; setOutils: (f: (o: OutilsLocaux) => OutilsLocaux) => void }) {
  useVersionAnnotations(annotations)
  void outils
  const cle = clePageBlanche(page.id)
  const espace = espaceDe(annotations.liste(cle))
  // Onglet gardé quand on replie / rouvre le panneau (LOCAL à la fenêtre).
  const [onglet, setOngletEtat] = useState<Onglet>(dernierOnglet)
  const setOnglet = (o: Onglet) => {
    dernierOnglet = o
    setOngletEtat(o)
  }
  const idChamp = useId()
  const quatrieme = projection.chapter.levelSlug === '4e'
  const e = espace ?? nouvelEspace('')
  const r = resoudre(e)
  const onglets: [Onglet, string][] = [
    ['objets', 'Objets'],
    ['solides', 'Solides'],
    ['positions', 'Positions'],
    // Surfaces z = f(x ; y) (08/12/2026) : à la fin des onglets.
    ['surfaces', 'Surfaces'],
  ]
  const angle: ModeAngle = page.angle === 'deg' ? 'deg' : 'rad'
  const surfaces = surfacesDe(e)
  // Modifier un objet tapé (08/12/2026, « comme le traceur 2D ») : crayon d'une ligne → son texte revient dans la case de
  // l'onglet, « Modifier » (orange), Entrée remplace, Échap annule. LOCAL à la fenêtre (rien n'est écrit avant « Modifier »).
  const [edition, setEdition] = useState<Edition | null>(null)
  const jetons = useRef(0)
  const finirEdition = () => setEdition(null)
  const editer = (cible: CibleEdition, vers: Onglet) => {
    if (memeCible(edition?.cible, cible)) return finirEdition()
    setOnglet(vers)
    setEdition({ cible, jeton: ++jetons.current })
  }
  // Objet retiré pendant la modification (×, Annuler, l'autre écran) : la modification s'arrête.
  const cibleDisparue = !!edition && texteEdition(e, edition.cible) === null
  useEffect(() => {
    if (cibleDisparue) setEdition(null)
  }, [cibleDisparue])
  const enModif = (c: CibleEdition) => memeCible(edition?.cible, c)
  const ongletDe = (o: ObjetEspace): Onglet => (e.solide && o.sorte === 'point' && ('milieu' in o.def || 'arete' in o.def) ? 'solides' : 'objets')
  const crayon = (o: ObjetEspace) => () => editer({ genre: 'objet', id: o.id }, ongletDe(o))
  const champEdition = { edition, finirEdition }
  // Largeur : au plus 55 % de la SCÈNE (un pourcentage CSS se rapporterait à la petite colonne des outils, trop étroite).
  const ref = useRef<HTMLDivElement>(null)
  const [largeur, setLargeur] = useState<number | null>(null)
  useLayoutEffect(() => {
    const scene = ref.current?.parentElement?.offsetParent as HTMLElement | null
    if (!scene) return
    const mesurer = () => setLargeur(Math.round(Math.min(530, scene.clientWidth * 0.55)))
    mesurer()
    const ro = new ResizeObserver(mesurer)
    ro.observe(scene)
    return () => ro.disconnect()
  }, [])
  // Rouvert depuis le panneau réduit (« Agrandir ») au clavier : le focus revient sur « Réduire ».
  const reduire = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (focusReduire3D) {
      focusReduire3D = false
      reduire.current?.focus()
    }
  }, [])
  return (
    <div
      ref={ref}
      id={id}
      className="projection-palette projection-palette--espace projection-interactif"
      role="group"
      aria-label="Traceur 3D"
      style={largeur ? { width: largeur, maxWidth: 'none' } : undefined}
      onKeyDown={(ev) => {
        // Échap pendant une modification (focus sur le crayon, la liste…) : la modification est annulée, rien d'autre.
        if (ev.key === 'Escape' && edition) {
          ev.preventDefault()
          ev.stopPropagation()
          finirEdition()
        }
      }}
    >
      <div className="espace-onglets">
        <div className="espace-onglets-liste" role="tablist" aria-label="Traceur 3D" aria-orientation="vertical">
          {onglets.map(([v, l]) => (
            <button key={v} type="button" role="tab" aria-selected={onglet === v} className="espace-onglet" onClick={() => setOnglet(v)}>
              {l}
            </button>
          ))}
        </div>
        {/* « Réduire » (08/12/2026, comme le traceur 2D) : une petite barre (objets et œil, curseurs) à la place du panneau. */}
        <button
          ref={reduire}
          type="button"
          className="espace-reduire"
          aria-label="Réduire le panneau : objets et curseurs seuls"
          title="Réduire le panneau : garder la liste des objets (œil) et les curseurs, la figure libre"
          onClick={() => {
            focusReduit3D = true
            setOutils((o) => ({ ...o, traceurReduit: true }))
          }}
        >
          <PictoBlanc nom="reduire" taille={16} />
          Réduire
        </button>
      </div>
      <div className="espace-contenu" role="tabpanel">
        {onglet === 'objets' && (
          <>
            <ChampObjet annotations={annotations} cle={cle} espace={espace} quatrieme={quatrieme} idChamp={idChamp} angle={angle} apresSurface={() => setOnglet('surfaces')} exemple={quatrieme ? 'A(2 ; 1 ; 3) · droite AB · plan ABC' : 'A(2 ; 1 ; 3) · d : A + k·u · x + y + z = 3'} {...champEdition} />
            {e.objets.length > 0 && (
              <ul className="traceur-liste espace-liste" aria-label="Objets placés">
                {e.objets.map((o) => (
                  <LigneObjet key={o.id} o={o} r={r} annotations={annotations} cle={cle} oeil={o.sorte === 'plan' || o.sorte === 'droite'} editer={crayon(o)} enModification={enModif({ genre: 'objet', id: o.id })} />
                ))}
              </ul>
            )}
            <label className="traceur-case espace-case">
              <input type="checkbox" checked={e.lecture} onChange={(ev) => modifier(annotations, cle, (x) => ({ ...x, lecture: ev.target.checked }))} />
              Pointillés de lecture des coordonnées
            </label>
            <label className="traceur-case espace-case">
              <input type="checkbox" checked={e.axes} onChange={(ev) => modifier(annotations, cle, (x) => ({ ...x, axes: ev.target.checked }))} />
              Axes du repère
            </label>
          </>
        )}
        {onglet === 'solides' && <OngletSolides annotations={annotations} cle={cle} espace={e} quatrieme={quatrieme} idChamp={idChamp} champEdition={champEdition} crayon={crayon} enModif={enModif} />}
        {onglet === 'positions' && <OngletPositions annotations={annotations} cle={cle} espace={e} crayon={crayon} enModif={enModif} quatrieme={quatrieme} />}
        {onglet === 'surfaces' && (
          <OngletSurfaces
            surfaces={surfaces}
            angle={angle}
            pris={nomsPris(e, r)}
            nomPoint={nomPointLibre}
            changer={(f) => modifier(annotations, cle, (x) => ({ ...x, surfaces: f(surfacesDe(x)) }))}
            direct={(f) => {
              // Curseurs (paramètres, k, x et y d'un point) : comme le traceur 2D, sans entrée d'annulation à chaque cran.
              const avant = espaceDe(annotations.liste(cle))
              if (avant) annotations.remplacer(cle, { ...avant, surfaces: f(surfacesDe(avant)) })
            }}
            editer={(c) => editer(c, 'surfaces')}
            enModif={enModif}
            champ={<ChampObjet annotations={annotations} cle={cle} espace={espace} quatrieme={quatrieme} idChamp={`${idChamp}-f`} angle={angle} exemple="z = x² − y² · x² + y² + z² = 9 · P(1 ; 2) sur f" {...champEdition} />}
          />
        )}
      </div>
    </div>
  )
}

/** Menu des solides (lot 1 du 11/12/2026 : prisme droit, octaèdre, cylindre, cône, sphère ; cône double des coniques, pas en 4e). */
const SORTES: SorteSolide[] = ['cube', 'pave', 'pyramide', 'tetraedre', 'prisme', 'octaedre', 'cylindre', 'cone', 'sphere', 'coneDouble']
const NOMS_DIMS: Record<SorteSolide, string[]> = {
  cube: ['arête'],
  pave: ['longueur', 'largeur', 'hauteur'],
  pyramide: ['base', 'hauteur'],
  tetraedre: ['taille'],
  prisme: ['côtés de la base', 'côté', 'hauteur'],
  octaedre: ['arête'],
  cylindre: ['rayon', 'hauteur'],
  cone: ['rayon', 'hauteur'],
  sphere: ['rayon'],
  coneDouble: ['demi-angle (°)', 'hauteur'],
}
/** Dimensions lues : message clair, jamais filtré pendant la frappe. */
function erreurDims(sorte: SorteSolide, vals: number[]): string | null {
  if (vals.some((x) => !Number.isFinite(x))) return 'Écrivez des nombres (virgule décimale).'
  if (sorte === 'prisme' && (!Number.isInteger(vals[0]) || vals[0] < 3 || vals[0] > 8)) return 'Nombre de côtés de la base : un entier de 3 à 8.'
  if (sorte === 'coneDouble' && (vals[0] < 5 || vals[0] > 80)) return 'Demi-angle au sommet : entre 5° et 80°.'
  const longueurs = sorte === 'prisme' || sorte === 'coneDouble' ? vals.slice(1) : vals
  if (longueurs.some((x) => x <= 0 || x > 20)) return 'Une longueur entre 0 et 20 (virgule décimale).'
  return null
}

function Dimensions({ annotations, cle, espace }: { annotations: MagasinAnnotations; cle: string; espace: Espace }) {
  const s = espace.solide!
  const d = s.dims.length ? s.dims : dimsParDefaut(s.sorte)
  const [textes, setTextes] = useState(() => d.map(texteNombre))
  const [erreur, setErreur] = useState<string | null>(null)
  useEffect(() => setTextes(d.map(texteNombre)), [s.sorte, d.join('|')]) // eslint-disable-line react-hooks/exhaustive-deps
  const appliquer = () => {
    const vals = textes.map((t) => Number(normaliserSigneMoins(t).replace(',', '.').trim()))
    const err = erreurDims(s.sorte, vals)
    if (err) return setErreur(err)
    setErreur(null)
    if (vals.every((x, i) => x === d[i])) return
    modifier(annotations, cle, (x) => {
      const y = { ...x, solide: { ...s, dims: vals } }
      // Plan réglé : ses curseurs suivent la nouvelle taille du solide.
      return y.section && 'regle' in y.section && regleValide(y.section) ? { ...y, section: aimanterRegle(y, planRegleAjuste(y, y.section)) } : y
    })
  }
  return (
    <div className="espace-dims">
      <MathInline tex={latexSolide(s)} />
      <form
        className="espace-dims-ligne"
        onSubmit={(ev) => {
          ev.preventDefault()
          appliquer()
        }}
      >
        {NOMS_DIMS[s.sorte].map((n, i) => (
          <label key={n} className="espace-dim">
            <span>{n}</span>
            <input className="traceur-saisie" type="text" autoComplete="off" spellCheck={false} value={textes[i] ?? ''} aria-invalid={erreur ? true : undefined} onChange={(ev) => setTextes((t) => t.map((x, j) => (j === i ? normaliserSigneMoins(ev.target.value) : x)))} onBlur={appliquer} />
          </label>
        ))}
        <button type="submit" className="sr-only">
          Appliquer
        </button>
      </form>
      {erreur && (
        <p className="traceur-erreur" role="alert">
          {erreur}
        </p>
      )}
    </div>
  )
}

function OngletSolides({ annotations, cle, espace, quatrieme, idChamp, champEdition, crayon, enModif }: { annotations: MagasinAnnotations; cle: string; espace: Espace; quatrieme: boolean; idChamp: string; champEdition?: ChampEdition; crayon?: Crayon; enModif?: (c: CibleEdition) => boolean }) {
  const s = espace.solide
  const r = resoudre(espace)
  // Plan réglé animé : la nature affichée suit (10 fois par seconde).
  const animee = sectionAnimee(espace)
  useTicAnimation(animee)
  const scMemo = useMemo(() => (s && espace.section ? scene(espace, 'cavaliere', { theta: 0, phi: 0, zoom: 1 }, CADRE_PLEIN) : null), [espace, s])
  const courbe = estCourbe(s)
  // Animation : solide courbe → la nature seule (sans dessin) ; polyèdre → la scène (légère).
  const sc = animee && s && espace.section ? (courbe ? { section: null, etapes: [], ...(natureSectionEspace(espace) ?? { nature: null, messageSection: null }) } : scene(espace, 'cavaliere', { theta: 0, phi: 0, zoom: 1 }, CADRE_PLEIN, { etiquettes: false })) : scMemo
  const coneDouble = s?.sorte === 'coneDouble'
  const regle = espace.section && 'regle' in espace.section && regleValide(espace.section) ? espace.section : null
  const generatrices = inclinaisonGeneratrices(espace)
  // Curseurs du plan réglé : comme les surfaces, un cran n'ajoute pas d'entrée d'annulation ; cran aimanté des génératrices.
  const remplacerRegle = (p: PlanRegle) => {
    const avant = espaceDe(annotations.liste(cle))
    if (avant && avant.section && 'regle' in avant.section) annotations.remplacer(cle, { ...avant, section: aimanterRegle(avant, p) })
  }
  const poserRegle = () => modifier(annotations, cle, (x) => ({ ...x, section: nouveauPlanRegle(x, `regle-${Date.now().toString(36)}`), sectionPas: 0, sectionMode: 'coup' }))
  const pointsSolide = espace.objets.filter((o) => o.sorte === 'point' && ('milieu' in o.def || 'arete' in o.def))
  const points = espace.objets.filter((o) => o.sorte === 'point' && r.points.has(o.nom)).map((o) => o.nom)
  const plans = espace.objets.filter((o) => o.sorte === 'plan' && r.plans.has(o.id))
  const [textePlan, setTextePlan] = useState(() => (espace.section && 'noms' in espace.section ? espace.section.noms.join('') : points.slice(-3).join('')))
  useEffect(() => {
    if (!espace.section) setTextePlan(points.slice(-3).join(''))
  }, [points.join('|')]) // eslint-disable-line react-hooks/exhaustive-deps
  const [erreur, setErreur] = useState<string | null>(null)
  const nomsPlan = (t: string): [string, string, string] | null => {
    const m = /^\s*([A-Z]'?)\s*([A-Z]'?)\s*([A-Z]'?)\s*$/.exec(t.replace(/^plan\s*/i, '').toUpperCase())
    return m ? [m[1], m[2], m[3]] : null
  }
  const choisirSection = (on: boolean, texte = textePlan) => {
    if (!on) return modifier(annotations, cle, (x) => ({ ...x, section: undefined, sectionPas: 0 }))
    const pl = plans.find((p) => p.nom === texte.replace(/^π/, 'pi').replace(/\s+/g, ''))
    if (pl) {
      setErreur(null)
      return modifier(annotations, cle, (x) => ({ ...x, section: { plan: pl.id }, sectionPas: 0 }))
    }
    const n = nomsPlan(texte)
    if (!n) return setErreur('Écrivez trois points, par exemple IJK.')
    for (const x of n) if (!r.points.has(x)) return setErreur(`Le point ${x} n’est pas encore placé.`)
    if (new Set(n).size < 3) return setErreur('Choisissez trois points différents.')
    const [a, b, c] = n.map((x) => r.points.get(x)!)
    const ab = [b.x - a.x, b.y - a.y, b.z - a.z]
    const ac = [c.x - a.x, c.y - a.y, c.z - a.z]
    const cr = [ab[1] * ac[2] - ab[2] * ac[1], ab[2] * ac[0] - ab[0] * ac[2], ab[0] * ac[1] - ab[1] * ac[0]]
    if (Math.hypot(...cr) < 1e-9) return setErreur(`${n.join(', ')} sont alignés : ils ne donnent pas un plan.`)
    setErreur(null)
    modifier(annotations, cle, (x) => ({ ...x, section: { noms: n }, sectionPas: 0 }))
  }
  const etapes = sc?.etapes ?? []
  const pas = Math.min(espace.sectionPas ?? 0, etapes.length)
  const parFaces = espace.sectionMode === 'faces'
  const derniere = parFaces && pas > 0 ? etapes[pas - 1] : null
  const listePoints = (
    <>
          {pointsSolide.length > 0 && (
        <ul className="traceur-liste espace-liste" aria-label="Points sur les arêtes">
          {pointsSolide.map((o) => (
            <LigneObjet key={o.id} o={o} r={r} annotations={annotations} cle={cle} editer={crayon?.(o)} enModification={enModif?.({ genre: 'objet', id: o.id })} />
          ))}
        </ul>
      )}
      {pointsSolide.some((o) => o.sorte === 'point' && 'arete' in o.def) && <p className="espace-aide">Au doigt : un point « sur [BC] » glisse le long de son arête.</p>}
    </>
  )
  return (
    <>
      <div className="espace-puces" role="group" aria-label="Solide">
        {SORTES.filter((so) => !(quatrieme && so === 'coneDouble') || s?.sorte === so).map((so) => (
          <button
            key={so}
            type="button"
            className="espace-puce"
            aria-pressed={s?.sorte === so}
            onClick={() =>
              modifier(annotations, cle, (x) => {
                if (x.solide?.sorte === so) return x
                const y = poserSolide(x, { sorte: so, dims: dimsParDefaut(so) })
                // Cône double (coniques) : plan sécant et nature d'office — c'est tout l'outil.
                return so === 'coneDouble' ? { ...y, section: nouveauPlanRegle(y, `regle-${Date.now().toString(36)}`), sectionMode: 'coup', nature: true } : y
              })
            }
          >
            {NOMS_SOLIDES[so].toLowerCase()}
          </button>
        ))}
        {s && (
          <button type="button" className="espace-puce espace-puce--retirer" aria-label="Retirer le solide" title="Retirer le solide" onClick={() => modifier(annotations, cle, (x) => poserSolide(x, undefined))}>
            <Pictogramme nom="fermer" taille={16} />
          </button>
        )}
      </div>
      {!s && <p className="espace-aide">Choisissez un solide : ses sommets se nomment comme au cours (ABCDEFGH ; O, S pour les solides ronds).</p>}
      {s && (
        <>
          <Dimensions key={s.sorte} annotations={annotations} cle={cle} espace={espace} />
          {!coneDouble && <ChampObjet annotations={annotations} cle={cle} espace={espace} quatrieme={quatrieme} idChamp={`${idChamp}-s`} exemple={courbe ? 'A(2 ; 2 ; 1) · I milieu de [SO]' : 'I milieu de [AB] · J sur [BC], BJ = 1'} {...champEdition} />}
          {!parFaces && listePoints}
          <div className="espace-section">
            <label className="traceur-case espace-case">
              {/* Solide courbe : la case pose un plan réglé (curseurs) ; trois points tapés dans la case + Entrée restent possibles. */}
              <input type="checkbox" checked={!!espace.section} onChange={(ev) => (ev.target.checked && courbe ? poserRegle() : choisirSection(ev.target.checked))} />
              {coneDouble ? 'Plan sécant' : 'Section par le plan'}
            </label>
            {!coneDouble && <input
              className="traceur-saisie espace-plan"
              type="text"
              aria-label="Plan de la section : trois points (IJK) ou le nom d’un plan"
              autoComplete="off"
              spellCheck={false}
              value={textePlan}
              onChange={(ev) => {
                setTextePlan(normaliserSigneMoins(ev.target.value))
                setErreur(null)
              }}
              onKeyDown={(ev) => {
                if (ev.key === 'Enter') choisirSection(true, (ev.target as HTMLInputElement).value)
              }}
              onBlur={() => espace.section && !regle && choisirSection(true)}
            />}
            {!regle && !coneDouble && (
              <button type="button" className="espace-segment" onClick={poserRegle} title="Un plan réglé par des curseurs : hauteur, inclinaison, décalage">
                plan réglé
              </button>
            )}
          </div>
          {erreur && (
            <p className="traceur-erreur" role="alert">
              {erreur}
            </p>
          )}
          {regle && (
            <div className="espace-regle" role="group" aria-label="Plan réglé par des curseurs">
              <LigneParametre courbe={regle} n="h" className="param" suffixe=" (hauteur où le plan coupe l’axe)" remplacer={remplacerRegle} />
              <LigneParametre courbe={regle} n="β" className="param" suffixe=" (inclinaison du plan, en degrés)" remplacer={remplacerRegle} />
              <LigneParametre courbe={regle} n="d" className="param" suffixe=" (décalage du plan vers l’avant)" remplacer={remplacerRegle} />
              <p className="espace-aide">
                h : hauteur où le plan coupe l’axe · β : inclinaison en degrés ({coneDouble ? '0° : perpendiculaire à l’axe' : '0° : parallèle à la base'}) · d : décalage vers l’avant
                {generatrices !== null ? ` · génératrices inclinées de ${texteNombre(Math.round(generatrices * 10) / 10)}°` : ''}
              </p>
            </div>
          )}
          {espace.section && (
            <>
              {!courbe && <div className="espace-mode" role="group" aria-label="Construction de la section">
                <button type="button" className="espace-segment" aria-pressed={!parFaces} onClick={() => modifier(annotations, cle, (x) => ({ ...x, sectionMode: 'coup' }))}>
                  d’un coup
                </button>
                <button type="button" className="espace-segment" aria-pressed={parFaces} onClick={() => modifier(annotations, cle, (x) => ({ ...x, sectionMode: 'faces', sectionPas: 0 }))}>
                  face par face
                </button>
                {parFaces && (
                  <button type="button" className="projection-duree espace-suivant" disabled={pas >= etapes.length} onClick={() => modifier(annotations, cle, (x) => ({ ...x, sectionPas: Math.min(etapes.length, (x.sectionPas ?? 0) + 1) }))}>
                    Suivant
                  </button>
                )}
              </div>}
              {parFaces && (
                <div className="espace-etape" aria-live="polite">
                  <p>
                    <strong>
                      {pas} / {etapes.length} côtés
                    </strong>
                    {pas > 0 && (
                      <button type="button" className="espace-lien" onClick={() => modifier(annotations, cle, (x) => ({ ...x, sectionPas: 0 }))}>
                        Recommencer
                      </button>
                    )}
                  </p>
                  {derniere ? <p>{derniere.raison}</p> : <p>« Suivant » trace un côté ; la classe annonce la face d’après.</p>}
                </div>
              )}
              {sc?.section && sc.section.sorte !== 'polygone' && <p className="espace-aide">{sc.section.sorte === 'vide' ? 'Ce plan ne coupe pas le solide.' : 'Ce plan touche seulement le solide : pas de section.'}</p>}
              {sc?.messageSection && <p className="espace-aide">{`${sc.messageSection[0].toUpperCase()}${sc.messageSection.slice(1)}.`}</p>}
              <label className="traceur-case espace-case">
                <input type="checkbox" checked={!!espace.nature} disabled={!sc?.nature} onChange={(ev) => modifier(annotations, cle, (x) => ({ ...x, nature: ev.target.checked }))} />
                <span data-role="nature-panneau">{coneDouble ? 'Nature de la courbe' : 'Nature de la section'}{espace.nature && sc?.nature ? ` : ${sc.nature}` : ''}</span>
              </label>
            </>
          )}
          {/* Face par face : la raison du côté tracé reste visible, la liste des points passe dessous. */}
          {parFaces && listePoints}
        </>
      )}
      {/* Lot 3 (11/12/2026) : ombre au soleil (aussi sans solide : un piquet), patron du solide posé. */}
      <OngletOmbre espace={espace} changer={(f) => modifier(annotations, cle, f)} direct={(f) => directEspace(annotations, cle, f)} />
      <OngletPatron espace={espace} changer={(f) => modifier(annotations, cle, f)} direct={(f) => directEspace(annotations, cle, f)} />
    </>
  )
}

function OngletPositions({ annotations, cle, espace, crayon, enModif, quatrieme }: { annotations: MagasinAnnotations; cle: string; espace: Espace; crayon?: Crayon; enModif?: (c: CibleEdition) => boolean; quatrieme?: boolean }) {
  const r = resoudre(espace)
  const objets = espace.objets.filter((o) => (o.sorte === 'plan' && r.plans.has(o.id)) || (o.sorte === 'droite' && r.droites.has(o.id)))
  const cartes = cartesPositions(espace, r)
  const masquees = new Set(espace.masquees ?? [])
  return (
    <>
      {objets.length === 0 && <p className="espace-aide">Placez au moins deux droites ou plans (onglet Objets) : leurs positions relatives sont calculées ici.</p>}
      {objets.length > 0 && (
        <ul className="traceur-liste espace-liste" aria-label="Droites et plans">
          {objets.map((o) => (
            <LigneObjet key={o.id} o={o} r={r} annotations={annotations} cle={cle} oeil editer={crayon?.(o)} enModification={enModif?.({ genre: 'objet', id: o.id })} />
          ))}
        </ul>
      )}
      {cartes.length > 0 && (
        <>
          <p className="espace-titre">Positions relatives</p>
          <ul className="espace-cartes">
            {cartes.map((c) => {
              const cachee = masquees.has(c.cle)
              return (
                <li key={c.cle}>
                  <button
                    type="button"
                    className={`espace-carte${cachee ? ' espace-carte--cachee' : ''}`}
                    aria-pressed={!cachee}
                    data-cle={c.cle}
                    title={cachee ? 'Toucher pour montrer la réponse (et l’intersection sur la figure)' : 'Toucher pour cacher (la classe cherche d’abord)'}
                    onClick={() => modifier(annotations, cle, (x) => ({ ...x, masquees: cachee ? (x.masquees ?? []).filter((k) => k !== c.cle) : [...(x.masquees ?? []), c.cle] }))}
                  >
                    <span className="espace-carte-titre">
                      <MathInline tex={c.titre} /> :{' '}
                      {cachee ? <span className="espace-carte-cache">… (toucher pour montrer)</span> : <strong>{c.mot}</strong>}
                    </span>
                    {!cachee && c.detail && (
                      <span className="espace-carte-detail">
                        {c.detail.texte} {c.detail.tex && <MathInline tex={c.detail.tex} />}
                      </span>
                    )}
                  </button>
                </li>
              )
            })}
          </ul>
        </>
      )}
      {/* Lot 3 (11/12/2026) : trois plans (pas en 4e : pas d'équations de plans), deux droites. */}
      {!quatrieme && <OngletTroisPlans espace={espace} changer={(f) => modifier(annotations, cle, f)} />}
      <OngletDeuxDroites espace={espace} changer={(f) => modifier(annotations, cle, f)} />
    </>
  )
}

// ---------- panneau RÉDUIT (08/12/2026, « comme le traceur 2D ») ----------

/**
 * Panneau 3D réduit : à la place du grand panneau, une petite barre — « Agrandir », × (masquer : le bouton 3D la rouvre), la
 * liste des objets montrables (surfaces, plans, droites) avec leur œil, et les curseurs (paramètres, coupe k, x et y des points
 * posés sur une surface : ▶ / ⏸, animés comme dans le grand panneau). La figure reste libre ; reste quand on écrit.
 */
export function PaletteEspaceReduite({ id, annotations, page, setOutils }: { id?: string; annotations: MagasinAnnotations; page: PageBlanche; setOutils: (f: (o: OutilsLocaux) => OutilsLocaux) => void }) {
  useVersionAnnotations(annotations)
  const cle = clePageBlanche(page.id)
  const e = espaceDe(annotations.liste(cle)) ?? nouvelEspace('')
  const angle: ModeAngle = page.angle === 'deg' ? 'deg' : 'rad'
  const surfaces = surfacesDe(e)
  useTicAnimation(surfacesAnimees(surfaces) || sectionAnimee(e) || lot3Anime(e))
  const regle = e.section && 'regle' in e.section && regleValide(e.section) ? e.section : null
  const remplacerRegle = (p: PlanRegle) => {
    const avant = espaceDe(annotations.liste(cle))
    if (avant && avant.section && 'regle' in avant.section) annotations.remplacer(cle, { ...avant, section: aimanterRegle(avant, p) })
  }
  const objets = e.objets.filter((o) => o.sorte === 'plan' || o.sorte === 'droite')
  const changer = (f: (l: SurfaceEspace[]) => SurfaceEspace[]) => modifier(annotations, cle, (x) => ({ ...x, surfaces: f(surfacesDe(x)) }))
  // Curseurs : comme le grand panneau, sans entrée d'annulation à chaque cran.
  const direct = (f: (l: SurfaceEspace[]) => SurfaceEspace[]) => {
    const avant = espaceDe(annotations.liste(cle))
    if (avant) annotations.remplacer(cle, { ...avant, surfaces: f(surfacesDe(avant)) })
  }
  const surCe = (sid: string, f: (s: SurfaceEspace) => SurfaceEspace) => (l: SurfaceEspace[]) => l.map((s) => (s.id === sid ? f(s) : s))
  const panneau = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!focusReduit3D) return
    const raf = window.requestAnimationFrame(() => {
      focusReduit3D = false
      panneau.current?.querySelector<HTMLElement>('button, input')?.focus()
    })
    return () => window.cancelAnimationFrame(raf)
  }, [])
  const agrandir = () => {
    focusReduire3D = true
    setOutils((o) => ({ ...o, traceur: true, traceurReduit: false, menuFond: false, menuGabarit: false, palette: false, nuancier: false }))
  }
  const avecCurseurs = surfaces.filter((s) => !s.cache && ((s.params && Object.keys(s.params).length > 0) || s.coupe || (s.points ?? []).length > 0))
  const nomPlan = (o: ObjetEspace) => `${o.sorte === 'plan' ? 'le plan' : 'la droite'} ${o.nom.replace(/^pi/, 'π')}`
  return (
    <div ref={panneau} id={id} className="traceur-reduit espace-reduit projection-interactif" role="group" aria-label="Traceur 3D réduit : objets et curseurs" onClick={(ev) => ev.stopPropagation()}>
      <div className="reduit-tete">
        <button type="button" className="reduit-rouvrir" aria-label="Agrandir le panneau" title="Agrandir : le panneau complet du traceur 3D (saisie, onglets, réglages)" onClick={agrandir}>
          <PictoBlanc nom="agrandir" taille={18} />
          <span className="reduit-rouvrir-texte">Agrandir</span>
        </button>
        <button type="button" className="reduit-bouton" aria-label="Masquer le panneau réduit" title="Masquer (le bouton 3D le rouvre)" onClick={() => setOutils((o) => ({ ...o, traceur: false }))}>
          <Pictogramme nom="fermer" taille={18} />
        </button>
      </div>
      <div className="reduit-corps">
        {surfaces.length + objets.length === 0 && !regle && !e.soleil && !e.patron && <p className="espace-aide">Aucun objet : « Agrandir » pour en placer.</p>}
        <CurseursLot3Reduits espace={e} direct={(f) => directEspace(annotations, cle, f)} />
        {regle && (
          <div className="reduit-courbe" style={{ ['--c' as string]: COULEURS_ESPACE.section }} role="group" aria-label="Curseurs du plan de section" data-courbe="section">
            <span className="reduit-nom" aria-hidden="true">
              <MathInline tex={'\\pi'} />
            </span>
            <div className="reduit-params">
              {(['h', 'β', 'd'] as const).map((n) => (
                <LigneParametre key={n} courbe={regle} n={n} className="reduit-param" suffixe=" (plan de section)" remplacer={remplacerRegle} />
              ))}
            </div>
          </div>
        )}
        {surfaces.length + objets.length > 0 && (
          <ul className="espace-reduit-liste" aria-label="Objets (œil : montrer ou cacher)">
            {surfaces.map((s) => (
              <li key={s.id} className={`espace-reduit-objet${s.cache ? ' espace-reduit-objet--cache' : ''}`} data-surface={s.nom}>
                <span className="espace-surface-pastille" aria-hidden="true" style={{ background: `linear-gradient(90deg, ${DEGRADES[s.teinte].join(', ')})` }} />
                <MathInline tex={latexSurface(s, angle)} />
                <button type="button" className="traceur-retirer espace-oeil" aria-pressed={!s.cache} aria-label={s.cache ? `Montrer la surface ${s.nom}` : `Cacher la surface ${s.nom}`} title={s.cache ? 'Montrer' : 'Cacher'} onClick={() => changer(surCe(s.id, (x) => ({ ...x, cache: !x.cache })))}>
                  <Pictogramme nom={s.cache ? 'masquer' : 'oeil'} taille={18} />
                </button>
              </li>
            ))}
            {objets.map((o) => (
              <li key={o.id} className={`espace-reduit-objet${o.cache ? ' espace-reduit-objet--cache' : ''}`} data-nom={o.nom} style={{ ['--c' as string]: o.couleur }}>
                <span className="traceur-pastille" aria-hidden="true" />
                <MathInline tex={latexCourt(o)} />
                <button type="button" className="traceur-retirer espace-oeil" aria-pressed={!o.cache} aria-label={o.cache ? `Montrer ${nomPlan(o)}` : `Cacher ${nomPlan(o)}`} title={o.cache ? 'Montrer' : 'Cacher'} onClick={() => modifier(annotations, cle, (x) => ({ ...x, objets: x.objets.map((y) => (y.id === o.id ? { ...y, cache: !y.cache } : y)) }))}>
                  <Pictogramme nom={o.cache ? 'masquer' : 'oeil'} taille={18} />
                </button>
              </li>
            ))}
          </ul>
        )}
        {avecCurseurs.map((s) => (
          <div key={s.id} className="reduit-courbe" style={{ ['--c' as string]: couleurTeinte(s.teinte) }} role="group" aria-label={`Curseurs de ${s.nom}`} data-courbe={s.nom}>
            <span className="reduit-nom" aria-hidden="true">
              <MathInline tex={s.nom.replace(/^([A-Za-z])(\d+)$/, '$1_{$2}')} />
            </span>
            <div className="reduit-params">
              {Object.keys(s.params ?? {}).map((n) => (
                <LigneParametre key={n} courbe={s} n={n} className="reduit-param" suffixe={` (surface ${s.nom})`} remplacer={(x) => direct(surCe(s.id, () => x))} />
              ))}
              {s.coupe && <LigneParametre key={s.coupe.id} courbe={s.coupe} n="k" className="reduit-param" suffixe={` (coupe de ${s.nom} par ${s.coupe.axe} = k)`} remplacer={(cp) => direct(surCe(s.id, (x) => ({ ...x, coupe: cp })))} />}
              {(s.points ?? []).flatMap((p) =>
                (['x', 'y'] as const).map((n) => (
                  <LigneParametre key={`${p.id}-${n}`} courbe={p} n={n} className="reduit-param" suffixe={` (point ${p.nom})`} remplacer={(q) => direct(surCe(s.id, (x) => ({ ...x, points: (x.points ?? []).map((w) => (w.id === q.id ? q : w)) })))} />
                )),
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
