/**
 * VOLUMES DE RÉVOLUTION du traceur (03/12/2026, demande du professeur ; calculs PURS : `lib/projection/volumes.ts`, peinture :
 * `revolutionPeinture.ts`, vue : `vueRevolution.ts`).
 * - `PanneauRotation` (onglet Aire, sous chaque aire) : « Faire tourner… » → axe des x, droite y = k (k tapé, champ libre),
 *   axe des y ; volume (valeur exacte ou « ≈ »), méthode, morceaux, pièges dits en clair, « Écrire l'intégrale », voir le
 *   solide / revenir au repère 2D, retirer la rotation (tout s'annule : Ctrl+Z).
 * - `CalqueRevolution` : la vue 3D À LA PLACE du repère 2D (scène entière : le solide se voit de loin, sur l'écran de la classe
 *   aussi), on la fait pivoter au doigt / à la souris / au clavier, zoom (molette, deux doigts, + / −).
 * - `BarreRevolution` (vue du professeur, en bas au centre comme la barre des vues 3D) : « Repère 2D », ▶ / ⏸, angle, tranche.
 * - `SceneRevolution` : canvas + boîtes (volume, tranche), même composant à l'export (image du solide dans la page).
 */
import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { MathInline } from '../Math'
import { normaliserSigneMoins } from '../../lib/normaliserSaisie'
import { analyser, evaluer, ErreurCalcul } from '../../lib/projection/calculatrice'
import type { ElementAnnotation, PageBlanche } from '../../lib/projection/annotations'
import { estAnimee } from '../../lib/projection/traceurEnrichi'
import type { Aire } from '../../lib/projection/traceurEnrichi'
import { boiteSolide, contourRegion, latexAxe, latexMorceau, latexRayon, latexHauteur, lignesVolume, NOMS_METHODES, nomAxe, resoudreVolume, tournerVue, trancheEn } from '../../lib/projection/volumes'
import type { Cadre, VolumeResolu } from '../../lib/projection/volumes'
import { latexBorne } from '../../lib/projection/aireCourbes'
import { peindreSolide } from '../../lib/projection/revolutionPeinture'
import { aireRevolution, angleRevolution, enRotation, rotationDe, VUE_REVOLUTION_DEPART, ZOOM_REVOLUTION } from '../../lib/projection/vueRevolution'
import type { Rotation, VueRevolution } from '../../lib/projection/vueRevolution'
import type { OutilsLocaux } from './BarreOutils'
import type { MagasinAnnotations } from './magasinAnnotations'
import { useVersionAnnotations } from './magasinAnnotations'
import { suivrePointeur } from './ObjetsPage'
import { Pictogramme } from './Pictogrammes'
import type { Projection } from './useProjection'
import './revolution.css'

type P2 = [number, number]
const L = 1280
const H = 720
/** Cadre du solide dans la diapo (export, écran de la classe) : sous la petite barre, à gauche des boîtes (en haut à droite). */
export const CADRE_SOLIDE: Cadre = { x: 120, y: 96, w: 900, h: 500 }
/** Bord droit du cadre du solide (les boîtes du volume et de la tranche sont à droite). */
const DROITE_SOLIDE = 1020

/**
 * Cadre du solide à l'écran : à droite du panneau du traceur (s'il est ouvert) et au-dessus de la barre du solide, mesurés en
 * px de la diapo (comme le traceur 3D) — le solide entier reste visible, le panneau ouvert. Sans panneau : `CADRE_SOLIDE`.
 */
export function cadreSolide(zone?: { gauche: number; bas: number; droite?: number }): Cadre {
  if (!zone) return CADRE_SOLIDE
  const droite = Math.max(700, Math.min(DROITE_SOLIDE, zone.droite ?? DROITE_SOLIDE))
  const x = Math.min(droite - 320, Math.max(CADRE_SOLIDE.x, zone.gauche + 24))
  const bas = Math.max(CADRE_SOLIDE.y + 220, Math.min(CADRE_SOLIDE.y + CADRE_SOLIDE.h, zone.bas - 24))
  return { x, y: CADRE_SOLIDE.y, w: droite - x, h: bas - CADRE_SOLIDE.y }
}

const estAire = (e: ElementAnnotation): e is Aire => e.genre === 'aire'
const courbesAnimees = (elements: ElementAnnotation[]) => elements.some((e) => e.genre === 'courbe' && estAnimee(e))

/** Boucle d'animation : `peindre` à chaque image, et un « tic » 10 fois par seconde (étiquettes, boutons). */
function useBoucle(actif: boolean, peindre: () => void): number {
  const [tic, setTic] = useState(0)
  const ref = useRef(peindre)
  ref.current = peindre
  useEffect(() => {
    if (!actif) return
    let id = 0
    let dernier = 0
    const tour = (t: number) => {
      ref.current()
      if (t - dernier > 100) {
        dernier = t
        setTic(Date.now())
      }
      id = requestAnimationFrame(tour)
    }
    id = requestAnimationFrame(tour)
    return () => cancelAnimationFrame(id)
  }, [actif])
  return tic
}

// ---------- scène (écran et export) ----------

/**
 * Le solide d'une aire : canvas (repère discret, solide translucide, profil générateur, axe, tranche) et deux boîtes en
 * notation neutre (volume ; légende de la tranche). `fige` : export (pas d'animation, angle à l'instant de l'export).
 */
export function SceneRevolution({ aire, elements, page, k, fige = false, cadre = CADRE_SOLIDE, hautBoites }: { aire: Aire; elements: ElementAnnotation[]; page: PageBlanche; k: number; fige?: boolean; cadre?: Cadre; hautBoites?: number }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const annexe = useRef<HTMLCanvasElement | null>(null)
  const vue = page.revolution
  const actif = !fige && (enRotation(vue) || courbesAnimees(elements))
  const donnees = useRef({ aire, elements, page, k, cadre })
  donnees.current = { aire, elements, page, k, cadre }
  const peindre = useCallback(() => {
    const c = canvas.current
    const { aire, elements, page, k, cadre } = donnees.current
    if (!c || !page.revolution) return
    const maintenant = Date.now()
    const v = resoudreVolume(aire, elements, page, maintenant)
    const x = c.getContext('2d')
    if (!x) return
    if (!v || !v.ok) {
      x.setTransform(1, 0, 0, 1, 0, 0)
      x.clearRect(0, 0, c.width, c.height)
      return
    }
    const contour = contourRegion(v.region)
    annexe.current ??= document.createElement('canvas')
    const angle = angleRevolution(page.revolution, maintenant)
    const t = typeof page.revolution.tranche === 'number' ? trancheEn(v.res, v.region, v.rotation, page.revolution.tranche) : null
    peindreSolide(x, annexe.current, { v, contour, boite: boiteSolide(contour, v.rotation), angle, tranche: t }, page.revolution, cadre, k)
  }, [])
  const tic = useBoucle(actif, peindre)
  useLayoutEffect(() => {
    const c = canvas.current
    if (!c) return
    const w = Math.round(L * k)
    const h = Math.round(H * k)
    if (c.width !== w || c.height !== h) {
      c.width = w
      c.height = h
    }
    peindre()
  })
  void tic
  const maintenant = Date.now()
  const v = resoudreVolume(aire, elements, page, maintenant)
  const tranche = v?.ok && vue && typeof vue.tranche === 'number' ? trancheEn(v.res, v.region, v.rotation, vue.tranche) : null
  const rot = rotationDe(aire)
  return (
    <div
      className="revolution-scene"
      data-aire={aire.id}
      data-angle={vue ? Math.round(angleRevolution(vue, maintenant)) : undefined}
      data-theta={vue ? Math.round(vue.theta) : undefined}
      data-phi={vue ? Math.round(vue.phi) : undefined}
      data-zoom={vue ? Math.round(vue.zoom * 100) / 100 : undefined}
      data-methode={v?.ok ? v.res.methode : undefined}
    >
      <canvas ref={canvas} className="revolution-toile" width={L} height={H} aria-hidden="true" />
      <div className="revolution-boites" style={hautBoites ? { top: hautBoites } : undefined}>
      {v && (
        <div className="revolution-boite revolution-boite--volume" style={{ ['--c' as string]: v.couleur, ['--t' as string]: v.trait }} data-tex={v.ok ? lignesVolume(v, !!rot?.integrale).join(' \\\\ ') : undefined}>
          {rot && (
            <p className="revolution-titre">
              <MathInline tex={`\\text{rotation autour de } ${latexAxe(rot)}`} />
            </p>
          )}
          {v.ok ? (
            <>
              {lignesVolume(v, !!rot?.integrale).map((l, i) => (
                <p key={i} className="revolution-ligne">
                  <MathInline tex={l} />
                </p>
              ))}
              {v.res.methode === 'rondelles' && !v.res.traverse && <p className="revolution-rappel">on soustrait les carrés : R² − r², jamais (R − r)²</p>}
              {v.res.traverse && <p className="revolution-alerte">la région traverse l’axe : volume du solide réel</p>}
            </>
          ) : (
            <p className="revolution-alerte">{v.erreur}</p>
          )}
        </div>
      )}
      {tranche && (
        <div className="revolution-boite revolution-boite--tranche" data-tex={tranche.lignes.join(' ; ')}>
          <p className="revolution-titre">
            <MathInline tex={`\\text{tranche : ${tranche.sorte}}`} />
          </p>
          {tranche.lignes.map((l, i) => (
            <p key={i} className="revolution-ligne revolution-ligne--petite">
              <MathInline tex={l} />
            </p>
          ))}
        </div>
      )}
      </div>
    </div>
  )
}

// ---------- calque interactif (écran) ----------

/**
 * Vue 3D à la place du repère 2D : scène + gestes (glisser = pivoter, deux doigts / molette = zoom, flèches et + / − au
 * clavier). Un outil pris (stylo…) : la scène est inerte, on écrit par-dessus. La vue est partagée avec l'autre écran.
 */
export function CalqueRevolution({ projection, annotations, cle, blanche, outils, echelle, versDiapo }: { projection: Projection; annotations: MagasinAnnotations; cle: string; blanche: PageBlanche; outils: OutilsLocaux; echelle: number; versDiapo: (cx: number, cy: number) => P2 }) {
  useVersionAnnotations(annotations)
  const elements = annotations.pages.get(cle) ?? []
  const aire = aireRevolution<Aire>(blanche, elements)
  const vueRef = useRef(blanche.revolution)
  vueRef.current = blanche.revolution
  const calque = useRef<HTMLDivElement>(null)
  const doigts = useRef(new Map<number, P2>())
  const pince = useRef<{ d0: number; z0: number } | null>(null)
  const maj = useCallback((f: (v: VueRevolution) => VueRevolution) => {
    const v = vueRef.current
    if (v) projection.majRevolution(f(v), true)
  }, [projection])
  const zoomer = useCallback((f: number) => maj((v) => ({ ...v, zoom: Math.max(ZOOM_REVOLUTION.min, Math.min(ZOOM_REVOLUTION.max, v.zoom * f)) })), [maj])
  // Panneau du traceur (à gauche) et barre du solide (en bas), mesurés en px de la diapo toutes les 500 ms.
  const fond = useRef<HTMLDivElement>(null)
  const [zone, setZone] = useState<{ gauche: number; bas: number; haut: number; droite: number } | undefined>(undefined)
  useEffect(() => {
    const mesurer = () => {
      const f = fond.current
      if (!f) return
      const racine: ParentNode = f.closest('.prof-scene-zone') ?? document
      const p = racine.querySelector('.projection-palette--traceur')?.getBoundingClientRect()
      const b = racine.querySelector('.revolution-barre')?.getBoundingClientRect()
      // Petite barre qui s'étend jusque sous les boîtes (écran étroit) : les boîtes passent dessous.
      const t = racine.querySelector('.projection-blanc-barre')?.getBoundingClientRect()
      const boites = f.querySelector('.revolution-boites')?.getBoundingClientRect()
      const coin = t && t.height > 0 ? versDiapo(t.right, t.bottom) : null
      // Curseurs seuls (panneau réduit) posés en haut à droite : les boîtes passent dessous.
      const cr = racine.querySelector('.traceur-reduit-hote')?.getBoundingClientRect()
      const coinReduit = cr && cr.height > 0 ? [versDiapo(cr.left, cr.top), versDiapo(cr.right, cr.bottom)] : null
      const sousReduit = coinReduit && coinReduit[1][0] > L - 600 && coinReduit[0][1] < 200 ? Math.round(coinReduit[1][1] + 10) : 0
      const z = {
        gauche: p && p.width > 0 ? Math.round(versDiapo(p.right, p.top)[0]) : 0,
        bas: b && b.height > 0 ? Math.round(versDiapo(b.left, b.top)[1]) : H,
        haut: Math.max(coin && coin[0] > L - 600 ? Math.round(coin[1] + 10) : 0, sousReduit),
        droite: boites && boites.width > 0 ? Math.round(versDiapo(boites.left, boites.top)[0] - 12) : DROITE_SOLIDE,
      }
      setZone((v) => (v && Math.abs(v.gauche - z.gauche) < 4 && Math.abs(v.bas - z.bas) < 4 && Math.abs(v.haut - z.haut) < 4 && Math.abs(v.droite - z.droite) < 4 ? v : z))
    }
    mesurer()
    const minuterie = window.setInterval(mesurer, 500)
    window.addEventListener('resize', mesurer)
    return () => {
      window.clearInterval(minuterie)
      window.removeEventListener('resize', mesurer)
    }
  }, [versDiapo])
  useEffect(() => {
    const el = calque.current
    if (!el) return
    const roue = (ev: WheelEvent) => {
      ev.preventDefault()
      ev.stopPropagation()
      const dy = ev.deltaMode === 1 ? ev.deltaY * 40 : ev.deltaMode === 2 ? ev.deltaY * 800 : ev.deltaY
      zoomer(Math.exp(-Math.max(-600, Math.min(600, dy)) * (ev.ctrlKey ? 0.01 : 0.0015)))
    }
    el.addEventListener('wheel', roue, { passive: false })
    return () => el.removeEventListener('wheel', roue)
  }, [zoomer, aire, outils.stylo])
  if (!aire || !blanche.revolution) return null
  const k = Math.max(1, Math.min(2.5, (typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1) * Math.max(0.5, echelle)))

  const surBas = (ev: React.PointerEvent) => {
    if (ev.pointerType === 'mouse' && ev.button !== 0) return
    ev.preventDefault()
    ev.stopPropagation()
    calque.current?.focus({ preventScroll: true })
    const p0 = versDiapo(ev.clientX, ev.clientY)
    doigts.current.set(ev.pointerId, p0)
    if (doigts.current.size >= 2) {
      const [a, b] = [...doigts.current.values()]
      pince.current = { d0: Math.max(1, Math.hypot(b[0] - a[0], b[1] - a[1])), z0: vueRef.current?.zoom ?? 1 }
      return
    }
    const v0 = vueRef.current
    if (!v0) return
    let bouge = false
    suivrePointeur(
      ev,
      (pe) => {
        const p = versDiapo(pe.clientX, pe.clientY)
        doigts.current.set(ev.pointerId, p)
        if (pince.current && doigts.current.size >= 2) {
          const [a, b] = [...doigts.current.values()]
          const d = Math.max(1, Math.hypot(b[0] - a[0], b[1] - a[1]))
          const z = Math.max(ZOOM_REVOLUTION.min, Math.min(ZOOM_REVOLUTION.max, (pince.current.z0 * d) / pince.current.d0))
          maj((v) => ({ ...v, zoom: z }))
          return
        }
        if (pince.current) return
        const dx = p[0] - p0[0]
        const dy = p[1] - p0[1]
        if (!bouge && Math.hypot(dx, dy) < 4) return
        bouge = true
        const [t, f] = tournerVue(v0.theta, v0.phi, dx, dy)
        maj((v) => ({ ...v, theta: t, phi: f }))
      },
      () => {
        doigts.current.delete(ev.pointerId)
        if (doigts.current.size < 2) pince.current = null
      },
    )
  }
  const autreDoigt = (ev: React.PointerEvent) => {
    if (doigts.current.size < 1 || ev.pointerType !== 'touch') return false
    ev.stopPropagation()
    const pid = ev.pointerId
    doigts.current.set(pid, versDiapo(ev.clientX, ev.clientY))
    const [a, b] = [...doigts.current.values()]
    pince.current = { d0: Math.max(1, Math.hypot(b[0] - a[0], b[1] - a[1])), z0: vueRef.current?.zoom ?? 1 }
    const bouger = (pe: PointerEvent) => {
      if (pe.pointerId === pid) doigts.current.set(pid, versDiapo(pe.clientX, pe.clientY))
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
  const clavier = (ev: React.KeyboardEvent) => {
    const pas = ev.shiftKey ? 15 : 5
    const v = vueRef.current
    if (!v) return
    let n: VueRevolution | null = null
    if (ev.key === 'ArrowLeft') n = { ...v, theta: tournerVue(v.theta, v.phi, -pas / 0.4, 0)[0] }
    else if (ev.key === 'ArrowRight') n = { ...v, theta: tournerVue(v.theta, v.phi, pas / 0.4, 0)[0] }
    else if (ev.key === 'ArrowUp') n = { ...v, phi: tournerVue(v.theta, v.phi, 0, pas / 0.4)[1] }
    else if (ev.key === 'ArrowDown') n = { ...v, phi: tournerVue(v.theta, v.phi, 0, -pas / 0.4)[1] }
    else if (ev.key === '+' || ev.key === '=') n = { ...v, zoom: Math.min(ZOOM_REVOLUTION.max, v.zoom * 1.2) }
    else if (ev.key === '-' || ev.key === '_') n = { ...v, zoom: Math.max(ZOOM_REVOLUTION.min, v.zoom / 1.2) }
    else if (ev.key === 'Home') n = { ...v, ...VUE_REVOLUTION_DEPART }
    if (!n) return
    ev.preventDefault()
    ev.stopPropagation()
    projection.majRevolution(n)
  }
  return (
    <>
      <div ref={fond} className="revolution-fond">
        <SceneRevolution aire={aire} elements={elements} page={blanche} k={k} cadre={cadreSolide(zone)} hautBoites={zone?.haut || undefined} />
      </div>
      {!outils.stylo && (
        <div
          ref={calque}
          className="projection-interactif revolution-geste"
          tabIndex={0}
          role="group"
          aria-label="Solide de révolution : glisser pour le faire pivoter ; flèches pour pivoter, + et − pour zoomer, Début pour la vue de départ"
          onPointerDown={(ev) => {
            if (autreDoigt(ev)) return
            surBas(ev)
          }}
          onClick={(ev) => ev.stopPropagation()}
          onKeyDown={clavier}
        />
      )}
    </>
  )
}

// ---------- barre de la vue (professeur) ----------

function PictoPause() {
  return (
    <svg width={22} height={22} viewBox="0 0 24 24" aria-hidden="true">
      <rect x={6} y={5} width={4} height={14} rx={1} fill="currentColor" />
      <rect x={14} y={5} width={4} height={14} rx={1} fill="currentColor" />
    </svg>
  )
}
function PictoLecture() {
  return (
    <svg width={22} height={22} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7 5 L19 12 L7 19 Z" fill="currentColor" />
    </svg>
  )
}

const texteNb = (v: number) => {
  const r = Math.round(v * 100) / 100
  return String(r === 0 ? 0 : r).replace('.', ',').replace('-', '−')
}

/** Barre en bas au centre (vue du professeur, masquée avec la petite barre) : repère 2D, ▶ / ⏸, angle, tranche (−, + et
 * recentrer de la petite barre règlent la taille et l'orientation du solide). */
export function BarreRevolution({ projection, annotations, page, visible = true }: { projection: Projection; annotations: MagasinAnnotations; page: PageBlanche; visible?: boolean }) {
  useVersionAnnotations(annotations)
  const elements = annotations.liste(`b:${page.id}`)
  const aire = aireRevolution<Aire>(page, elements)
  const v = page.revolution
  const tourne = enRotation(v)
  const [, setTic] = useState(0)
  useEffect(() => {
    if (!tourne) return
    const id = window.setInterval(() => setTic(Date.now()), 100)
    return () => window.clearInterval(id)
  }, [tourne, v?.debut])
  const idAngle = useId()
  const idTranche = useId()
  if (!aire || !v) return null
  const vol = resoudreVolume(aire, elements, page)
  const angle = Math.round(angleRevolution(v))
  const region = vol?.ok ? vol.region : null
  const maj = (n: VueRevolution, differe = false) => projection.majRevolution(n, differe)
  return (
    <div className={`revolution-barre-zone${visible ? '' : ' masquee'}`}>
      <div className="revolution-barre projection-interactif" role="toolbar" aria-label="Solide de révolution" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="revolution-bouton" title="Revenir au repère 2D (le solide reste prêt : « Voir le solide » dans l’onglet Aire)" onClick={() => maj({ ...v, ouverte: false })}>
          <Pictogramme nom="fond-repere" taille={20} />
          Repère 2D
        </button>
        <button
          type="button"
          className="revolution-bouton revolution-bouton--rond"
          aria-label={tourne ? 'Arrêter la rotation' : angle >= 360 ? 'Rejouer la rotation de 0 à 360°' : 'Lancer la rotation'}
          title={tourne ? 'Arrêter la rotation' : 'Faire tourner la région jusqu’au solide complet'}
          onClick={() => (tourne ? maj({ ...v, angle: angleRevolution(v), debut: undefined }) : maj({ ...v, angle: angle >= 360 ? 0 : angle, debut: Date.now() }))}
        >
          {tourne ? <PictoPause /> : <PictoLecture />}
        </button>
        <label className="revolution-curseur" htmlFor={idAngle}>
          <span className="revolution-valeur">{angle}°</span>
          <input id={idAngle} type="range" min={0} max={360} step={1} value={angle} aria-label="Angle de rotation (degrés)" onChange={(e) => maj({ ...v, angle: Number(e.target.value), debut: undefined }, true)} />
        </label>
        <button
          type="button"
          className="revolution-bouton"
          aria-pressed={typeof v.tranche === 'number'}
          title="Montrer une tranche (disque, rondelle ou cylindre) et la déplacer"
          disabled={!region}
          onClick={() => {
            if (typeof v.tranche === 'number') {
              const { tranche: _t, ...sans } = v
              void _t
              maj(sans)
            } else if (region) maj({ ...v, tranche: (region.u + region.v) / 2 })
          }}
        >
          Tranche
        </button>
        {typeof v.tranche === 'number' && region && (
          <label className="revolution-curseur" htmlFor={idTranche}>
            <span className="revolution-valeur">
              <MathInline tex={`x = ${latexBorne(Math.round(v.tranche * 100) / 100)}`} />
            </span>
            <input
              id={idTranche}
              type="range"
              min={region.u}
              max={region.v}
              step={(region.v - region.u) / 200}
              value={Math.max(region.u, Math.min(region.v, v.tranche))}
              aria-label="Abscisse de la tranche"
              onChange={(e) => maj({ ...v, tranche: Number(e.target.value) }, true)}
            />
          </label>
        )}
      </div>
    </div>
  )
}

// ---------- panneau « Faire tourner » (onglet Aire) ----------

function lireValeur(s: string): { ok: true; v: number } | { ok: false; erreur: string } {
  try {
    const v = evaluer(analyser(s.trim()), 'rad', 0)
    return Number.isFinite(v) ? { ok: true, v } : { ok: false, erreur: 'Nombre trop grand.' }
  } catch (e) {
    return { ok: false, erreur: e instanceof ErreurCalcul ? e.message : 'Nombre illisible.' }
  }
}

const AXES: [Rotation['axe'], string][] = [
  ['x', 'axe des x'],
  ['k', 'droite y = k'],
  ['y', 'axe des y'],
]

/** Détail des morceaux (plusieurs) : rayons ou hauteur dits en clair, et l'intégrale de chaque morceau. */
function DetailVolume({ v }: { v: Extract<VolumeResolu, { ok: true }> }) {
  const { res, region, rotation } = v
  if (res.morceaux.length < 2 || !res.integrales.length) return null
  const k = rotation.axe === 'k' ? (rotation.k ?? 0) : 0
  return (
    <ol className="rotation-morceaux" aria-label="Volume découpé en morceaux">
      {res.morceaux.map((m, i) => (
        <li key={i}>
          <p className="aire-morceau-texte">
            <MathInline tex={`\\text{de } {${latexBorne(m.u)}} \\text{ à } {${latexBorne(m.v)}}`} /> :{' '}
            {rotation.axe === 'y' ? (
              <>
                hauteur <MathInline tex={latexHauteur(m.haut!, m.bas!, region.noms, false)} />
              </>
            ) : m.int ? (
              <>
                rayon extérieur <MathInline tex={latexRayon(m.ext!, m.sExt ?? 1, region.noms, k)} />, rayon intérieur <MathInline tex={latexRayon(m.int, m.sInt ?? 1, region.noms, k)} />
              </>
            ) : (
              <>
                disque{m.traverse ? ' plein (la partie la plus éloignée)' : ''}, rayon <MathInline tex={latexRayon(m.ext!, m.sExt ?? 1, region.noms, k)} />
              </>
            )}
          </p>
          <div className="aire-morceau-calcul" data-tex={latexMorceau(m, region.noms, rotation)}>
            <MathInline tex={latexMorceau(m, region.noms, rotation)} />
          </div>
        </li>
      ))}
      <li className="aire-morceau-total">Le volume est la somme des morceaux.</li>
    </ol>
  )
}

/**
 * « Faire tourner » une aire posée (sous une courbe, entre deux courbes, zone touchée) : choix de l'axe, volume et vue 3D.
 * Vouvoiement (panneau du professeur) ; au tableau, la notation reste neutre.
 */
export function PanneauRotation({ aire, annotations, cle, page, projection }: { aire: Aire; annotations: MagasinAnnotations; cle: string; page: PageBlanche; projection: Projection }) {
  const rot = rotationDe(aire)
  const [choix, setChoix] = useState(false)
  const [texteK, setTexteK] = useState(() => (rot?.axe === 'k' ? texteNb(rot.k ?? 0) : '1'))
  const [erreurK, setErreurK] = useState<string | null>(null)
  const idK = useId()
  useEffect(() => {
    if (rot?.axe === 'k') setTexteK(texteNb(rot.k ?? 0))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rot?.axe, rot?.k])
  const vue = page.revolution
  const montre = !!vue?.ouverte && vue.aire === aire.id
  const vol = useMemo(() => (rot ? resoudreVolume(aire, annotations.liste(cle), page) : null), [aire, rot, annotations, cle, page])
  const ouvrirVue = (rejouer: boolean) =>
    projection.majRevolution({
      aire: aire.id,
      ouverte: true,
      theta: vue?.theta ?? VUE_REVOLUTION_DEPART.theta,
      phi: vue?.phi ?? VUE_REVOLUTION_DEPART.phi,
      zoom: vue?.zoom ?? 1,
      angle: rejouer ? 0 : vue && vue.aire === aire.id ? angleRevolution(vue) : 360,
      ...(rejouer ? { debut: Date.now() } : {}),
      ...(vue?.aire === aire.id && typeof vue.tranche === 'number' ? { tranche: vue.tranche } : {}),
    })
  const poser = (r: Rotation) => {
    const actuelle = rotationDe(aire)
    // Même axe : rien ne change (une animation en cours continue) ; vue fermée : elle se rouvre et la rotation se rejoue.
    if (actuelle && actuelle.axe === r.axe && actuelle.k === r.k) {
      if (!montre) ouvrirVue(true)
      return
    }
    annotations.noterModif(cle, aire)
    annotations.remplacer(cle, { ...aire, rotation: { ...r, ...(actuelle?.integrale ? { integrale: true } : {}) } })
    setChoix(false)
    ouvrirVue(true)
  }
  const poserK = () => {
    const l = lireValeur(texteK)
    if (!l.ok) return setErreurK(l.erreur)
    setErreurK(null)
    poser({ axe: 'k', k: Math.round(l.v * 1e9) / 1e9 })
  }
  const retirer = () => {
    annotations.noterModif(cle, aire)
    const { rotation: _r, ...sans } = aire
    void _r
    annotations.remplacer(cle, sans)
    if (montre && vue) projection.majRevolution({ ...vue, ouverte: false })
  }
  const nomAire = aire.mode ? `A${String(aire.rang ?? 1)}` : 'l’aire'
  return (
    <div className="rotation-bloc" data-aire={aire.id}>
      {!rot && !choix && (
        <button type="button" className="projection-duree traceur-choix rotation-faire" aria-expanded={false} onClick={() => setChoix(true)}>
          <svg width={20} height={20} viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 4a8 8 0 1 1-7.4 5" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" />
            <path d="M3 4.5 L4.8 9.6 L9.6 7.6" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Faire tourner {nomAire === 'l’aire' ? 'l’aire' : nomAire}…
        </button>
      )}
      {(rot || choix) && (
        <>
          <p className="rotation-question">{rot ? 'Rotation autour de :' : 'Faire tourner autour de :'}</p>
          <div className="rotation-axes" role="radiogroup" aria-label="Axe de rotation">
            {AXES.map(([a, l]) => (
              <button key={a} type="button" role="radio" aria-checked={rot?.axe === a} className="projection-duree traceur-choix rotation-axe" onClick={() => (a === 'k' ? poserK() : poser({ axe: a }))}>
                {l}
              </button>
            ))}
          </div>
          <div className="traceur-champ rotation-k">
            <label htmlFor={idK}>
              <MathInline tex="k =" />
            </label>
            <input
              id={idK}
              className="traceur-saisie"
              type="text"
              autoComplete="off"
              spellCheck={false}
              value={texteK}
              aria-invalid={erreurK ? true : undefined}
              aria-describedby={`${idK}-aide`}
              onChange={(e) => {
                setTexteK(normaliserSigneMoins(e.target.value))
                setErreurK(null)
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  poserK()
                }
              }}
            />
            <span id={`${idK}-aide`} className="traceur-etiquette-douce">
              Entrée : y = k
            </span>
            {erreurK && (
              <p className="traceur-erreur" role="alert">
                {erreurK}
              </p>
            )}
          </div>
          {!rot && (
            <button type="button" className="projection-duree rotation-annuler" onClick={() => setChoix(false)}>
              Annuler
            </button>
          )}
        </>
      )}
      {rot && vol && (
        <>
          {vol.ok ? (
            <>
              <div className="tangente-resultat rotation-resultat" aria-live="polite" data-tex={`${vol.latexNom} ${vol.res.latexTotal}`}>
                <MathInline tex={`${vol.latexNom} ${vol.res.latexTotal}`} />
              </div>
              <p className="traceur-aide rotation-methode">
                {NOMS_METHODES[vol.res.methode][0].toUpperCase() + NOMS_METHODES[vol.res.methode].slice(1)}, autour de {nomAxe(rot)}
                {vol.res.methode === 'cylindres' ? (aire.mode === 'entre' ? ' : rayon x, hauteur f(x) − g(x).' : aire.mode === 'zone' ? ' : rayon x, hauteur = courbe du haut − courbe du bas.' : ' : rayon x, hauteur f(x).') : vol.res.methode === 'rondelles' ? ' : disques troués (rayon extérieur, rayon intérieur).' : ' : chaque tranche est un disque.'}
              </p>
              {vol.res.methode === 'rondelles' && (
                <p className="rotation-rappel" role="note">
                  On soustrait les carrés : <MathInline tex="R^2 - r^2" />, jamais <MathInline tex="(R - r)^2" />.
                </p>
              )}
              {vol.res.messages.map((m) => (
                <p key={m} className={/traverse/.test(m) ? 'traceur-erreur rotation-message' : 'traceur-aide rotation-message'} role="status">
                  {m}
                </p>
              ))}
              {vol.res.integrales.length === 1 && (
                <div className="aire-morceau-calcul" data-tex={vol.res.integrales[0]}>
                  <MathInline tex={vol.res.integrales[0]} />
                </div>
              )}
              <DetailVolume v={vol} />
              {vol.res.integrales.length > 0 && (
                <label className="traceur-case">
                  <input
                    type="checkbox"
                    checked={!!rot.integrale}
                    onChange={(e) => {
                      annotations.noterModif(cle, aire)
                      annotations.remplacer(cle, { ...aire, rotation: { ...rot, integrale: e.target.checked } })
                    }}
                  />
                  Écrire l’intégrale (au tableau)
                </label>
              )}
            </>
          ) : (
            <p className="traceur-erreur" role="status">
              {vol.erreur}
            </p>
          )}
          <div className="rotation-actions">
            {montre ? (
              <button type="button" className="projection-duree rotation-voir" onClick={() => vue && projection.majRevolution({ ...vue, ouverte: false })}>
                Revenir au repère 2D
              </button>
            ) : (
              <button type="button" className="projection-duree projection-duree--go rotation-voir" onClick={() => ouvrirVue(!vue || vue.aire !== aire.id)}>
                Voir le solide
              </button>
            )}
            <button type="button" className="projection-duree rotation-retirer" onClick={retirer}>
              Retirer la rotation
            </button>
          </div>
        </>
      )}
    </div>
  )
}

/** Pour l'export : le solide de la page s'il est montré (scène figée), sinon rien. */
export function SolideExport({ elements, page }: { elements: ElementAnnotation[]; page: PageBlanche }) {
  const aire = aireRevolution<Aire>(page, elements)
  if (!aire || !elements.some(estAire)) return null
  return (
    <div className="revolution-fond">
      <SceneRevolution aire={aire} elements={elements} page={page} k={1.5} fige />
    </div>
  )
}
