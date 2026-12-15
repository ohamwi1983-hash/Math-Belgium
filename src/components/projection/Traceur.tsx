import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useCompacte } from './useCompacte'
import { MathInline } from '../Math'
import { normaliserSigneMoins } from '../../lib/normaliserSaisie'
import { ECHELLES, lireFonction, NOMS_COURBES, placeEtiquette, pointsRemarquables, sansPrefixe, texteGraduation, traceMemorise, versPxX, versPxY } from '../../lib/projection/traceur'
import type { CourbeACalculer, Fonction, PointRemarquable } from '../../lib/projection/traceur'
import type { Courbe, ElementAnnotation, PageBlanche } from '../../lib/projection/annotations'
import { clePageBlanche } from '../../lib/projection/annotations'
import { avecEchelle, repereVue, vueDe } from '../../lib/projection/vue'
import { COULEURS_STYLO, EPAISSEURS } from './BarreOutils'
import type { OutilsLocaux } from './BarreOutils'
import type { MagasinAnnotations } from './magasinAnnotations'
import { useVersionAnnotations } from './magasinAnnotations'
import { Pictogramme } from './Pictogrammes'
import type { Projection } from './useProjection'
import { courbeModifiee, PARAMETRE_DEFAUT, parametresDe, prendrePassages, valeursCourbe } from '../../lib/projection/traceurEnrichi'
import { conteneurScene } from './FenetreTraceur'
import { CurseursParametres, OngletAire, OngletPoints, OngletsTraceur, OngletTangente } from './TraceurEnrichi'
import { estFonction, lireBornesT, lireCourbe, lireCourbeElement, lireModification, sorteDe, T_A_DEFAUT, T_DE_DEFAUT, texteCourbe } from '../../lib/projection/equations'
import { OngletLieu, OngletSuite, OngletValeurs } from './TraceurLieux'
import { BadgeGenre, PanneauConique, PanneauParametree, PanneauRegions, parametreT, paramsPour } from './TraceurEquations'
import { CasesAsymptotes, OngletResoudre } from './TraceurAnalyse'
import { OngletStat } from './TraceurStat'
import { decouperSaisieMorceaux, GRIS_ORIGINALE, lireMorceaux, nomLibre, originalesGrisees, parMorceauxLisible, ressembleMorceaux } from '../../lib/projection/fonctionsOutils'
import type { ParMorceaux } from '../../lib/projection/fonctionsOutils'
import { aDesAppels, appelsDe, boucleAppels, enregistrerFonctionsPage, estMasquee, latexAppels, lireAppels, parametresAppels, resoudreAppels, traceAppels } from '../../lib/projection/appelsFonctions'
import { ModesCourbes, NomsDesAxes, PanneauCercle, PanneauMorceaux, PanneauReciproque, PanneauTransformer } from './TraceurFonctions'
import { PanneauStyleCourbe, PastilleCourbe } from './ChoixStyles'
import type { StyleTrait } from '../../lib/projection/stylesTrait'

const NOMS_POINTS: Record<PointRemarquable['genre'], string> = { zero: 'Zéro', extremum: 'Extremum', intersection: 'Intersection' }

/** Largeur approximative (px) d'une étiquette KaTeX de coordonnées, pour éviter les chevauchements. */
function largeurEtiquette(latex: string): number {
  const visible = latex
    .replace(/\\(left|right|approx|sqrt|frac|dfrac|pi|,|;)/g, (m) => (m === '\\approx' || m === '\\pi' || m === '\\sqrt' ? 'x' : ''))
    .replace(/[{}\\]/g, '')
  return 14 + visible.length * 11
}

/**
 * Étiquettes des courbes d'une page « repère » (nom f, g, h… près de la courbe, dans sa couleur) et points
 * remarquables demandés (zéros, extremums, intersections) avec leurs coordonnées en KaTeX. Rendu identique à
 * l'écran et dans l'export annoté (même composant).
 */
export function EtiquettesCourbes({ courbes, page, instant = 0, elements }: { courbes: Courbe[]; page: PageBlanche; instant?: number; elements?: ElementAnnotation[] }) {
  // Lot 3 du 11/12/2026 : l'originale d'une transformée est grise, son nom aussi.
  const grises = elements ? originalesGrisees(elements) : null
  if (elements) enregistrerFonctionsPage(elements)
  // Repère de la VUE (zoom, déplacement) : noms, points et coordonnées d'écran suivent le graphique.
  const r = useMemo(() => repereVue(page), [page])
  const { noms, points } = useMemo(() => {
    const calculables: (CourbeACalculer & { courbe: Courbe })[] = []
    const noms: { c: Courbe; x: number; y: number }[] = []
    const prises: [number, number][] = []
    const maintenant = Date.now()
    for (const c of courbes) {
      // Équations, régions, paramétrées : leurs étiquettes sont dans `EtiquettesEquations`.
      if (!estFonction(c)) continue
      // Paramètres à leur valeur du moment (animation : `instant` relance le calcul 10 fois par seconde).
      const t = aDesAppels(c) ? traceAppels(c, page.angle, r, maintenant) : traceMemorise(c.saisie, page.angle, r, valeursCourbe(c, maintenant))
      if (!t.f) continue
      calculables.push({ id: c.id, f: t.f as Fonction, courbe: c })
      const p = placeEtiquette(t.polylignes, prises)
      if (p) {
        prises.push(p)
        noms.push({ c, x: p[0], y: p[1] })
      }
    }
    const m = page.marques
    const points = m.zeros || m.extremums || m.intersections ? pointsRemarquables(calculables, r, m) : []
    return { noms, points }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courbes, page, r, instant])

  // Étiquettes des points : en haut à droite du point, sinon un autre coin, sans se chevaucher ni sortir du cadre.
  const poses: { p: PointRemarquable; x: number; y: number; l: number; couleur: string }[] = []
  const boites: [number, number, number, number][] = noms.map((n) => [n.x + 8, n.y < 60 ? n.y + 8 : n.y - 44, 44, 42])
  for (const p of points) {
    const px = versPxX(p.x, r)
    const py = versPxY(p.y, r)
    const l = largeurEtiquette(p.latex)
    const h = 34
    const essais: [number, number][] = [
      [px + 10, py - h - 6],
      [px - l - 10, py - h - 6],
      [px + 10, py + 8],
      [px - l - 10, py + 8],
    ]
    let choix = essais[0]
    for (const [x, y] of essais) {
      const dedans = x >= 4 && x + l <= 1276 && y >= 4 && y + h <= 716
      const libre = boites.every(([bx, by, bl, bh]) => x + l < bx || bx + bl < x || y + h < by || by + bh < y)
      if (dedans && libre) {
        choix = [x, y]
        break
      }
    }
    const [x, y] = [Math.max(4, Math.min(1276 - l, choix[0])), Math.max(4, Math.min(716 - h, choix[1]))]
    boites.push([x, y, l, h])
    const c = courbes.find((k) => k.id === p.courbes[0])
    poses.push({ p, x, y, l, couleur: p.genre === 'intersection' ? '#182430' : (c?.couleur ?? '#182430') })
  }

  return (
    <div className="traceur-calque" aria-hidden="true">
      <svg width={1280} height={720} viewBox="0 0 1280 720" className="traceur-points">
        {poses.map(({ p, couleur }, i) => (
          <circle key={i} cx={versPxX(p.x, r)} cy={versPxY(p.y, r)} r={7} fill="#fff" stroke={couleur} strokeWidth={4} />
        ))}
      </svg>
      {noms.map(({ c, x, y }) => (
        <span key={c.id} className="traceur-nom" style={{ left: Math.min(x + 10, 1236), top: y < 60 ? y + 8 : y - 44, color: grises?.has(c.id) ? GRIS_ORIGINALE : c.couleur }}>
          <MathInline tex={c.nom} />
        </span>
      ))}
      {poses.map(({ p, x, y, couleur }, i) => (
        <span key={i} className="traceur-point" style={{ left: x, top: y, borderColor: couleur }} title={NOMS_POINTS[p.genre]} data-tex={p.latex}>
          <MathInline tex={p.latex} />
        </span>
      ))}
    </div>
  )
}

/** Hauteur offerte au traceur : sous la petite barre de l'écran blanc, jusqu'à la réserve du bas (`--bas-outils`) ; le panneau
 * est dans sa fenêtre (`FenetreTraceur.tsx`) : la barre de titre compte aussi. */
function hauteurTraceur(el: HTMLElement): number {
  const fenetre = el.closest<HTMLElement>('.fenetre-traceur')
  const cadre = fenetre ?? el
  const boite = cadre.parentElement
  const parent = boite?.offsetParent as HTMLElement | null
  if (!boite || !parent) return 0
  const reserve = parseFloat(getComputedStyle(boite).getPropertyValue('--bas-outils')) || 0
  let autres = 0
  for (const enfant of Array.from(boite.children)) if (enfant !== cadre) autres += (enfant as HTMLElement).offsetHeight + 6
  if (fenetre) for (const enfant of Array.from(fenetre.children)) if (enfant !== el) autres += (enfant as HTMLElement).offsetHeight
  return parent.clientHeight - boite.offsetTop - reserve - autres
}

/**
 * Largeur de la scène (px) où le panneau est posé, pour plafonner le panneau compact à 55 % DE LA SCÈNE : son conteneur
 * (`.projection-blanc-outils`) prend la largeur de son contenu, si bien qu'un « 55 % » en CSS se rapportait à la petite
 * barre (≈ 325 px) et faisait passer les blocs SOUS les onglets (30/11/2026).
 */
function useLargeurScene(ref: React.RefObject<HTMLElement | null>): number {
  const [largeur, setLargeur] = useState(0)
  useLayoutEffect(() => {
    const parent = conteneurScene(ref.current)
    if (!parent) return
    // La scène visible (cadre de la diapo) peut être plus étroite que le conteneur positionné (fenêtre plus large que 16/9).
    const cadre = parent.querySelector<HTMLElement>('.projection-scene--principale .projection-scene-cadre') ?? parent.querySelector<HTMLElement>('.projection-scene-cadre')
    const maj = () => setLargeur(Math.round(Math.min(parent.clientWidth, cadre?.getBoundingClientRect().width || Infinity)))
    maj()
    const ro = new ResizeObserver(maj)
    ro.observe(parent)
    if (cadre) ro.observe(cadre)
    return () => ro.disconnect()
  }, [ref])
  return largeur
}

/** Bouton œil d'une courbe de la liste : la cacher sans la supprimer, la réafficher. */
function BoutonOeil({ c, basculer }: { c: Courbe; basculer: () => void }) {
  const cachee = estMasquee(c)
  return (
    <button type="button" className="traceur-oeil" aria-pressed={cachee} aria-label={cachee ? `Réafficher ${c.nom}` : `Cacher ${c.nom}`} title={cachee ? `Réafficher ${c.nom}` : `Cacher ${c.nom} sans la supprimer`} onClick={basculer}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
        <circle cx="12" cy="12" r="3" />
        {cachee && <path d="M4 4l16 16" />}
      </svg>
    </button>
  )
}

/** Couleur d'une nouvelle courbe : la première couleur du stylo pas encore prise sur la page. */
function couleurLibre(courbes: Courbe[], autres: { couleur: string }[] = []): string {
  const ordre = [COULEURS_STYLO[1], COULEURS_STYLO[0], COULEURS_STYLO[2], COULEURS_STYLO[3]]
  const prises = [...courbes, ...autres]
  return (ordre.find((c) => !prises.some((k) => k.couleur === c.valeur)) ?? ordre[prises.length % ordre.length]).valeur
}

/**
 * Traceur de fonctions (palette du fond « repère ») : « f(x) = » en saisie libre JAMAIS bloquée (`type="text"`,
 * seul `normaliserSigneMoins`), lue par le parseur maison de la calculatrice étendu à x ; « Tracer » (ou Entrée) ;
 * angles en radians par défaut (choix DEG / RAD visible) ; échelle par axe ; points remarquables à marquer ; liste
 * des courbes avec × (retirer). Une courbe est un élément d'annotation de la page (annuler, tout effacer, deux
 * écrans, export, conservation).
 */
export function PaletteTraceur({
  id,
  projection,
  annotations,
  page,
  outils,
  replier,
  setOutils,
}: {
  id?: string
  projection: Projection
  annotations: MagasinAnnotations
  page: PageBlanche
  outils: OutilsLocaux
  /** Replié sur le bouton f(x) dès qu'une courbe est tracée (la liste reste accessible en rouvrant). */
  replier?: () => void
  /** Onglets Courbes / Points / Tangente / Aire (traceur enrichi, P3). */
  setOutils?: (f: (o: OutilsLocaux) => OutilsLocaux) => void
}) {
  useVersionAnnotations(annotations)
  const cle = clePageBlanche(page.id)
  const courbes = annotations.courbes(cle)
  const [saisie, setSaisie] = useState('')
  const [erreur, setErreur] = useState<string | null>(null)
  const [choisie, setChoisie] = useState<string | null>(null)
  // « Couleur et trait » (15/12/2026) : courbe (ou fonction par morceaux) dont les réglages sont ouverts sous la liste. LOCAL.
  const [reglee, setReglee] = useState<string | null>(null)
  const idChamp = useId()
  const champ = useRef<HTMLInputElement>(null)
  // Modification d'une courbe déjà tracée (retours du 02/12/2026) : la case reprend son expression ; `brouillon` = ce qui était
  // tapé avant (rendu à l'annulation).
  const [edition, setEdition] = useState<{ id: string; brouillon: string } | null>(null)
  const editee = edition ? courbes.find((c) => c.id === edition.id) : undefined
  // Courbe retirée pendant la modification (×, annuler, l'autre écran) : la modification s'arrête.
  useEffect(() => {
    if (edition && !editee) {
      setEdition(null)
      setSaisie(edition.brouillon)
    }
  }, [edition, editee])
  const elementsPage = annotations.pages.get(cle) ?? []
  enregistrerFonctionsPage(elementsPage)
  // Lot 3 du 11/12/2026 : les noms des fonctions par morceaux et des transformées sont pris aussi.
  const nom = editee && estFonction(editee) ? editee.nom : nomLibre(elementsPage, NOMS_COURBES)
  const morceauxPage = elementsPage.filter(parMorceauxLisible)
  // Fonction par morceaux tapée dans la case (« x² si x < 1 ; 2x − 1 sinon ») : lue à part.
  const morceauxTapes = !editee && ressembleMorceaux(saisie) ? decouperSaisieMorceaux(saisie) : null
  const lectureTapee = morceauxTapes?.ok ? lireMorceaux(morceauxTapes.morceaux, page.angle) : null
  // Ajouts au lot 3 (11/12/2026) : fonction construite à partir d'autres (« h(x) = f(x)/g(x) », « f(g(x)) », « f′(x) »). Un nom de
  // courbe-fonction de la page suivi de « ( » est un appel ; une autre lettre reste un curseur (lecture d'avant).
  const fonctionsPage = courbes.filter(estFonction)
  // Les fonctions de la page (celle qu'on modifie comprise : « h(x) = h(x) + 1 » est une boucle) ; le nom d'une NOUVELLE fonction n'en est
  // pas un (« k(x − 2)² » tapé quand le prochain nom libre est k reste un curseur k).
  const nomsAppelables = new Set(fonctionsPage.map((c) => c.nom))
  const appelsLus = !morceauxTapes && saisie.trim() && (!editee || estFonction(editee)) ? lireAppels(saisie, nomsAppelables) : null
  const appelsTapes = appelsLus && appelsLus.appels.length ? appelsLus.appels : null
  /** La fonction qui appelle les autres, vérifiée (boucle, fonction illisible) : courbe à poser ou message. */
  const courbeAvecAppels = (base: Courbe): { ok: true; courbe: Courbe } | { ok: false; erreur: string } => {
    const appels = appelsTapes ?? []
    const graphe: Record<string, string[]> = Object.fromEntries(fonctionsPage.filter((c) => c.id !== base.id).map((c) => [c.nom, appelsDe(c)]))
    graphe[base.nom] = appels
    const boucle = boucleAppels(base.nom, graphe)
    if (boucle) return { ok: false, erreur: boucle }
    const lettres = parametresAppels(saisie, appels)
    const saisieNette = sansPrefixe(saisie)
    const courbe: Courbe = base.id === editee?.id ? { ...courbeModifiee(base, { sorte: 'fonction', saisie: saisieNette, params: lettres }), appels } : { ...base, saisie: saisieNette, appels, ...(lettres.length ? { params: Object.fromEntries(lettres.map((n) => [n, { ...PARAMETRE_DEFAUT }])) } : {}) }
    const essai = resoudreAppels(courbe, page.angle, Date.now(), [...fonctionsPage.filter((c) => c.id !== courbe.id), courbe])
    if (!essai.ok) return { ok: false, erreur: essai.erreur }
    return { ok: true, courbe }
  }
  // Une seule case (planche 2 de « projection 2 ») : fonction, équation, inéquation ou courbe paramétrée, reconnue seule.
  const apercu = saisie.trim() ? lireCourbe(saisie, page.angle) : null
  const genreTape = editee ? (estFonction(editee) ? 'fonction' : sorteDe(editee)) : apercu?.ok ? apercu.sorte : 'fonction'

  const commencerEdition = (c: Courbe) => {
    setEdition((e) => ({ id: c.id, brouillon: e ? e.brouillon : saisie }))
    setSaisie(texteCourbe(c))
    setErreur(null)
    if (!estFonction(c)) setChoisie(c.id)
    window.requestAnimationFrame(() => {
      const el = champ.current
      if (!el) return
      el.focus()
      el.setSelectionRange(el.value.length, el.value.length)
    })
  }
  const annulerEdition = () => {
    if (!edition) return
    setSaisie(edition.brouillon)
    setEdition(null)
    setErreur(null)
  }
  const modifier = (c: Courbe) => {
    if (appelsTapes) {
      const a = courbeAvecAppels(c)
      if (!a.ok) return setErreur(a.erreur)
      setErreur(null)
      prendrePassages(c.id)
      annotations.noterModif(cle, c)
      annotations.remplacer(cle, a.courbe)
      setSaisie(edition?.brouillon ?? '')
      setEdition(null)
      return
    }
    const r = lireModification(c, saisie, page.angle)
    if (!r.ok) return setErreur(r.erreur)
    setErreur(null)
    if (!r.inchangee) {
      // La famille parcourue par l'animation montrait l'ancienne expression : oubliée.
      prendrePassages(c.id)
      annotations.noterModif(cle, c)
      // Elle n'appelle plus d'autres fonctions : lue comme avant.
      const n = { ...r.courbe }
      delete n.appels
      annotations.remplacer(cle, n)
    } else if (c.appels) {
      annotations.noterModif(cle, c)
      const n = { ...c }
      delete n.appels
      annotations.remplacer(cle, n)
    }
    setSaisie(edition?.brouillon ?? '')
    setEdition(null)
  }

  /** Œil (ajouts au lot 3 du 11/12/2026) : cacher / réafficher sans supprimer — une étape d'annuler, deux écrans. */
  const basculerMasquee = (c: Courbe) => {
    annotations.noterModif(cle, c)
    const n: Courbe = { ...c }
    if (estMasquee(c)) delete n.masquee
    else n.masquee = true
    annotations.remplacer(cle, n)
  }

  /** Couleur ⁄ style du trait choisis (15/12/2026) : une étape d'« Annuler », deux écrans ; trait continu = champ retiré. */
  const appliquerStyle = (el: Courbe | ParMorceaux, p: { couleur?: string; trait?: StyleTrait }) => {
    if (p.couleur !== undefined && p.couleur === el.couleur) return
    if (p.trait !== undefined && p.trait === (el.trait ?? 'continu')) return
    annotations.noterModif(cle, el)
    const n = { ...el, ...p }
    if (n.trait === 'continu') delete n.trait
    annotations.remplacer(cle, n)
  }

  const tracer = () => {
    if (morceauxTapes) {
      if (!morceauxTapes.ok) return setErreur(morceauxTapes.erreur)
      if (!lectureTapee?.ok) return setErreur(lectureTapee?.erreur ?? 'Fonction par morceaux illisible.')
      setErreur(null)
      const p: ParMorceaux = { genre: 'parMorceaux', id: `${projection.id}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`, nom, couleur: couleurLibre(courbes, morceauxPage), epaisseur: Math.max(4, EPAISSEURS[outils.epaisseur]), morceaux: morceauxTapes.morceaux }
      annotations.ajouter(cle, p)
      setSaisie('')
      return
    }
    if (appelsTapes) {
      const a = courbeAvecAppels({ genre: 'courbe', id: `${projection.id}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`, nom, saisie: '', couleur: couleurLibre(courbes, morceauxPage), epaisseur: Math.max(4, EPAISSEURS[outils.epaisseur]) })
      if (!a.ok) return setErreur(a.erreur)
      setErreur(null)
      annotations.ajouter(cle, a.courbe)
      setSaisie('')
      if (!a.courbe.params) replier?.()
      return
    }
    const lu = lireCourbe(saisie, page.angle)
    if (!lu.ok) {
      setErreur(lu.erreur)
      return
    }
    setErreur(null)
    if (lu.sorte !== 'fonction') {
      const n = courbes.filter((c) => !estFonction(c)).length + 1
      const b = lireBornesT(T_DE_DEFAUT, T_A_DEFAUT)!
      const courbe: Courbe = {
        genre: 'courbe',
        id: `${projection.id}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        nom: `C${n}`,
        sorte: lu.sorte,
        saisie: lu.saisie,
        couleur: couleurLibre(courbes),
        epaisseur: Math.max(4, EPAISSEURS[outils.epaisseur]),
        ...(lu.sorte === 'parametree' ? { saisieY: lu.saisieY, tDe: T_DE_DEFAUT, tA: T_A_DEFAUT, pointTrace: true, params: { ...paramsPour(lu.params), t: parametreT(b.de, b.a) } } : lu.params.length ? { params: paramsPour(lu.params) } : {}),
      }
      annotations.ajouter(cle, courbe)
      setSaisie('')
      setChoisie(courbe.id)
      return
    }
    const l = lireFonction(lu.saisie, page.angle)
    if (!l.ok) return setErreur(l.erreur)
    // Lettres autres que x : un curseur par lettre (valeur de départ 1), le panneau reste ouvert pour les régler.
    const lettres = parametresDe(l.saisie)
    const courbe: Courbe = {
      genre: 'courbe',
      id: `${projection.id}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      nom,
      saisie: l.saisie,
      couleur: couleurLibre(courbes),
      epaisseur: Math.max(4, EPAISSEURS[outils.epaisseur]),
      ...(lettres.length ? { params: Object.fromEntries(lettres.map((n) => [n, { ...PARAMETRE_DEFAUT }])) } : {}),
    }
    annotations.ajouter(cle, courbe)
    setSaisie('')
    if (!lettres.length) replier?.()
  }
  const nonFonctions = courbes.filter((c) => !estFonction(c))
  const detail = nonFonctions.find((c) => c.id === choisie) ?? nonFonctions[nonFonctions.length - 1]
  const regions = courbes.filter((c) => c.sorte === 'region')
  const onglet = outils.ongletTraceur ?? 'courbes'
  const modeCourbes = (setOutils && outils.modeCourbes) || 'courbes'
  const vue = vueDe(page)
  const ref = useRef<HTMLDivElement>(null)
  const compacte = useCompacte(ref, hauteurTraceur)
  const largeurScene = useLargeurScene(ref)

  return (
    <div
      ref={ref}
      id={id}
      className={`projection-palette projection-palette--traceur projection-interactif${compacte ? ' compacte' : ''}`}
      style={largeurScene ? ({ '--largeur-scene': `${largeurScene}px` } as React.CSSProperties) : undefined}
      role="group"
      aria-label="Traceur de fonctions sur le repère"
      onKeyDown={(e) => {
        // Échap pendant une modification (focus sur le crayon, la liste…) : la modification est annulée, rien d'autre.
        if (e.key === 'Escape' && editee) {
          e.preventDefault()
          e.stopPropagation()
          annulerEdition()
        }
      }}
    >
      {setOutils && <OngletsTraceur onglet={onglet} setOutils={setOutils} />}
      {onglet === 'points' && <OngletPoints annotations={annotations} page={page} />}
      {onglet === 'tangente' && <OngletTangente annotations={annotations} page={page} outils={outils} setOutils={setOutils} />}
      {onglet === 'aire' && <OngletAire annotations={annotations} page={page} outils={outils} setOutils={setOutils} projection={projection} />}
      {onglet === 'lieu' && <OngletLieu annotations={annotations} page={page} />}
      {onglet === 'suite' && <OngletSuite annotations={annotations} page={page} projection={projection} />}
      {onglet === 'valeurs' && <OngletValeurs annotations={annotations} page={page} projection={projection} />}
      {onglet === 'resoudre' && <OngletResoudre annotations={annotations} page={page} />}
      {onglet === 'stat' && <OngletStat annotations={annotations} page={page} outils={outils} setOutils={setOutils} projection={projection} />}
      {/* Trois blocs : saisie + liste, réglages (angles, échelles), points à marquer — empilés dans le panneau étroit,
          côte à côte quand la hauteur manque (écran bas en paysage, vue du professeur). */}
      {/* Lot 3 du 11/12/2026 : modes de l'onglet Courbes (« Tracer » d'office : l'écran d'avant). */}
      {onglet === 'courbes' && setOutils && <ModesCourbes mode={modeCourbes} setOutils={setOutils} />}
      {onglet === 'courbes' && modeCourbes === 'transformer' && <PanneauTransformer annotations={annotations} page={page} />}
      {onglet === 'courbes' && modeCourbes === 'reciproque' && <PanneauReciproque annotations={annotations} page={page} projection={projection} />}
      {onglet === 'courbes' && modeCourbes === 'morceaux' && (
        <PanneauMorceaux annotations={annotations} page={page} outils={outils} setOutils={setOutils} couleurLibre={() => couleurLibre(courbes, morceauxPage)} epaisseur={Math.max(4, EPAISSEURS[outils.epaisseur])} />
      )}
      {onglet === 'courbes' && modeCourbes === 'cercle' && <PanneauCercle annotations={annotations} page={page} projection={projection} />}
      {onglet === 'courbes' && modeCourbes === 'courbes' && (
      <>
      <div className="traceur-bloc traceur-bloc--saisie">
        <form
          className="traceur-ligne traceur-ligne--saisie"
          onSubmit={(e) => {
            e.preventDefault()
            if (editee) modifier(editee)
            else tracer()
          }}
        >
          {genreTape === 'fonction' ? (
            <label className="traceur-etiquette" htmlFor={idChamp}>
              <MathInline tex={`${nom}(x) =`} />
            </label>
          ) : (
            <label className="sr-only" htmlFor={idChamp}>
              {editee ? `Nouvelle expression de ${editee.nom}` : 'Équation, inéquation ou courbe paramétrée'}
            </label>
          )}
          <input
            ref={champ}
            id={idChamp}
            className="traceur-saisie"
            type="text"
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            placeholder="ex. x² − 2x ou x² + y² = 9"
            value={saisie}
            aria-invalid={erreur ? true : undefined}
            aria-describedby={[erreur ? `${idChamp}-erreur` : '', editee ? `${idChamp}-edition` : ''].filter(Boolean).join(' ') || undefined}
            onChange={(e) => {
              setSaisie(normaliserSigneMoins(e.target.value))
              setErreur(null)
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape' && editee) {
                e.preventDefault()
                e.stopPropagation()
                annulerEdition()
              }
            }}
          />
          <button type="submit" className={`projection-duree traceur-tracer${editee ? ' traceur-tracer--modifier' : ''}`}>
            {editee ? 'Modifier' : 'Tracer'}
          </button>
        </form>
        {editee && (
          <p id={`${idChamp}-edition`} className="traceur-edition" style={{ ['--c' as string]: editee.couleur }} title="La même courbe : même nom, même couleur, mêmes réglages ; tangente et aire suivent.">
            <span>
              Modifier <MathInline tex={editee.nom} /> : Entrée remplace, Échap annule.
            </span>
            <button type="button" className="projection-duree traceur-edition-annuler" onClick={annulerEdition}>
              Annuler
            </button>
          </p>
        )}
        <span className="traceur-apercu" aria-live="polite">
          {lectureTapee?.ok ? <MathInline tex={`${nom}(x) = ${lectureTapee.latex}`} /> : appelsTapes ? <MathInline tex={`${nom}(x) = ${latexAppels(saisie, appelsTapes, page.angle) ?? ''}`} /> : apercu?.ok && !morceauxTapes ? <MathInline tex={apercu.sorte === 'fonction' ? `${nom}(x) = ${apercu.latex}` : apercu.latex} /> : null}
        </span>
        {apercu?.ok && !morceauxTapes && !appelsTapes && <BadgeGenre sorte={apercu.sorte} />}
        {appelsLus && appelsLus.inconnus.length > 0 && (
          <p className="traceur-aide traceur-appels-note" role="status">
            {appelsLus.inconnus.map((n) => `${n} n’existe pas sur cette page`).join(' ; ')} : {appelsLus.inconnus.length > 1 ? 'ces lettres sont lues' : 'la lettre est lue'} comme un curseur (produit), comme avant.
          </p>
        )}
        {erreur && (
          <p id={`${idChamp}-erreur`} className="traceur-erreur" role="alert">
            {erreur}
          </p>
        )}
        {courbes.length > 0 && (
          <ul className="traceur-liste" aria-label="Courbes tracées">
            {courbes.map((c) => {
              const enModification = editee?.id === c.id ? ' en-modification' : ''
              if (!estFonction(c)) {
                const le = lireCourbeElement(c, page.angle)
                // Liste étroite : « (3 cos t ; 2 sin t) » sans « M(t) = ».
                const tex = le.ok ? le.latex.replace(/^M\(t\) = /, '') : c.saisie
                const nomLisible = c.sorte === 'parametree' ? `(${c.saisie} ; ${c.saisieY ?? ''})` : c.saisie
                const strict = c.sorte === 'region' && !/<=|>=/.test(c.saisie)
                return (
                  <li key={c.id} className={`traceur-courbe traceur-courbe--${sorteDe(c)}${detail?.id === c.id ? ' choisie' : ''}${enModification}${estMasquee(c) ? ' traceur-courbe--masquee' : ''}`} style={{ ['--c' as string]: c.couleur }} data-tex={tex} data-sorte={sorteDe(c)}>
                    <PastilleCourbe nom={nomLisible} couleur={c.couleur} trait={c.trait} strict={strict} ouvert={reglee === c.id} controle={`${idChamp}-style`} basculer={() => setReglee((r) => (r === c.id ? null : c.id))} />
                    <button type="button" className="traceur-choisir" aria-pressed={detail?.id === c.id} title="Toucher pour voir ses réglages" onClick={() => setChoisie(c.id)}>
                      <MathInline tex={tex} />
                    </button>
                    <button type="button" className="traceur-modifier" aria-label={`Modifier ${nomLisible}`} aria-pressed={!!enModification} title="Modifier l’expression (même couleur, mêmes réglages)" onClick={() => (enModification ? annulerEdition() : commencerEdition(c))}>
                      <Pictogramme nom="crayon" taille={16} />
                    </button>
                    <BoutonOeil c={c} basculer={() => basculerMasquee(c)} />
                    <button type="button" className="traceur-retirer" aria-label={`Retirer ${nomLisible}`} title="Retirer" onClick={() => annotations.retirer(cle, c.id)}>
                      <Pictogramme nom="fermer" taille={16} />
                    </button>
                  </li>
                )
              }
              const appels = appelsDe(c)
              const l = appels.length ? { ok: latexAppels(c.saisie, appels, page.angle) !== null, latex: latexAppels(c.saisie, appels, page.angle) ?? '' } : lireFonction(c.saisie, page.angle)
              const erreurAppels = appels.length ? resoudreAppels(c, page.angle, Date.now(), elementsPage) : null
              return (
                <li key={c.id} className={`traceur-courbe traceur-courbe--fonction${enModification}${estMasquee(c) ? ' traceur-courbe--masquee' : ''}`} style={{ ['--c' as string]: c.couleur }} data-tex={l.ok ? l.latex : c.saisie}>
                  <PastilleCourbe nom={c.nom} couleur={c.couleur} trait={c.trait} ouvert={reglee === c.id} controle={`${idChamp}-style`} basculer={() => setReglee((r) => (r === c.id ? null : c.id))} />
                  {/* Toucher l'expression : elle revient dans la case pour être modifiée (retours du 02/12/2026). */}
                  <button
                    type="button"
                    className="traceur-choisir traceur-editer"
                    aria-label={`Modifier l’expression de ${c.nom}`}
                    aria-pressed={!!enModification}
                    title={`Toucher pour modifier l’expression de ${c.nom} (même couleur, mêmes réglages)`}
                    onClick={() => (enModification ? annulerEdition() : commencerEdition(c))}
                  >
                    <MathInline tex={l.ok ? `${c.nom}(x) = ${l.latex}` : `${c.nom}`} />
                    <span className="traceur-crayon" aria-hidden="true">
                      <Pictogramme nom="crayon" taille={15} />
                    </span>
                  </button>
                  <BoutonOeil c={c} basculer={() => basculerMasquee(c)} />
                  <button type="button" className="traceur-retirer" aria-label={`Retirer la courbe ${c.nom}`} title={`Retirer la courbe ${c.nom}`} onClick={() => annotations.retirer(cle, c.id)}>
                    <Pictogramme nom="fermer" taille={16} />
                  </button>
                  {erreurAppels && !erreurAppels.ok && (
                    <p className="traceur-erreur traceur-appels-erreur" role="status">
                      {erreurAppels.erreur}
                    </p>
                  )}
                </li>
              )
            })}
          </ul>
        )}
        {morceauxPage.length > 0 && (
          <ul className="traceur-liste" aria-label="Fonctions par morceaux">
            {morceauxPage.map((p) => {
              const l = lireMorceaux(p.morceaux, page.angle)
              return (
                <li key={p.id} className="traceur-courbe traceur-courbe--fonction traceur-courbe--morceaux" style={{ ['--c' as string]: p.couleur }} data-tex={l.ok ? l.latex : ''}>
                  <PastilleCourbe nom={p.nom} couleur={p.couleur} trait={p.trait} ouvert={reglee === p.id} controle={`${idChamp}-style`} basculer={() => setReglee((r) => (r === p.id ? null : p.id))} />
                  <button
                    type="button"
                    className="traceur-choisir traceur-editer"
                    aria-label={`Modifier la fonction par morceaux ${p.nom}`}
                    title={`Toucher pour modifier ${p.nom} (mode « Par morceaux »)`}
                    onClick={() => setOutils?.((o) => ({ ...o, modeCourbes: 'morceaux', morceauxChoisi: p.id }))}
                  >
                    <MathInline tex={l.ok ? `${p.nom}(x) = ${l.latex}` : p.nom} />
                    <span className="traceur-crayon" aria-hidden="true">
                      <Pictogramme nom="crayon" taille={15} />
                    </span>
                  </button>
                  <button type="button" className="traceur-retirer" aria-label={`Retirer la fonction ${p.nom}`} title={`Retirer la fonction ${p.nom}`} onClick={() => annotations.retirer(cle, p.id)}>
                    <Pictogramme nom="fermer" taille={16} />
                  </button>
                </li>
              )
            })}
          </ul>
        )}
        {(() => {
          const el = courbes.find((c) => c.id === reglee) ?? morceauxPage.find((p) => p.id === reglee)
          if (!el) return null
          const region = el.genre === 'courbe' && el.sorte === 'region'
          const lu = el.genre === 'courbe' && !estFonction(el) ? { l: lireCourbeElement(el, page.angle), saisie: el.saisie } : null
          const titre = <MathInline tex={lu ? (lu.l.ok ? lu.l.latex.replace(/^M\(t\) = /, '') : lu.saisie) : el.nom} />
          return <PanneauStyleCourbe key={el.id} id={`${idChamp}-style`} titre={titre} couleur={el.couleur} trait={el.trait} avecStyle={!region} appliquer={(p) => appliquerStyle(el, p)} fermer={() => setReglee(null)} />
        })()}
        {courbes.map((c) => c.params && <CurseursParametres key={c.id} annotations={annotations} cle={cle} courbe={c} page={page} exclure={c.sorte === 'parametree' ? ['t'] : []} />)}
      </div>
      {/* Équation, région, paramétrée (planche 2 de « projection 2 ») : réglages de la courbe choisie, bloc à part (une colonne
          de plus quand le panneau est disposé en largeur). */}
      {(detail?.sorte === 'equation' || detail?.sorte === 'parametree' || regions.length > 0) && (
        <div className="traceur-bloc traceur-bloc--details">
          {detail?.sorte === 'equation' && <PanneauConique key={detail.id} annotations={annotations} cle={cle} courbe={detail} page={page} />}
          {detail?.sorte === 'parametree' && <PanneauParametree key={detail.id} annotations={annotations} cle={cle} courbe={detail} page={page} />}
          {regions.length > 0 && <PanneauRegions projection={projection} page={page} nombre={regions.length} />}
        </div>
      )}
      <div className="traceur-bloc traceur-bloc--reglages">
        <span className="traceur-groupe" role="group" aria-label="Angles des fonctions trigonométriques">
          {(
            [
              ['rad', 'RAD', 'Angles en radians'],
              ['deg', 'DEG', 'Angles en degrés'],
            ] as const
          ).map(([v, l, aide]) => (
            <button key={v} type="button" className="projection-duree traceur-choix" aria-pressed={page.angle === v} title={aide} onClick={() => projection.majPage({ angle: v })}>
              {l}
            </button>
          ))}
        </span>
        {(['ex', 'ey'] as const).map((axe) => (
          <span key={axe} className="traceur-groupe traceur-echelle" role="group" aria-label={axe === 'ex' ? 'Échelle de l’axe des abscisses : un carreau vaut' : 'Échelle de l’axe des ordonnées : un carreau vaut'}>
            <span className="traceur-axe" aria-hidden="true">
              <MathInline tex={axe === 'ex' ? 'x' : 'y'} /> :<span className="traceur-axe-long"> 1 carreau =</span>
            </span>
            {ECHELLES.map((v) => (
              <button key={v} type="button" className="projection-duree traceur-choix" aria-pressed={vue[axe] === v} title={`1 carreau = ${texteGraduation(v)}`} onClick={() => projection.majPage({ vue: avecEchelle(vue, axe, v) })}>
                {texteGraduation(v)}
              </button>
            ))}
          </span>
        ))}
        {/* Lot 3 du 11/12/2026 : noms des axes (« temps (s) », « hauteur (m) ») ; vide = comme avant. */}
        <NomsDesAxes annotations={annotations} page={page} />
      </div>
      {/* Zéros, extremums, intersections : pour les fonctions seulement (masqué sur une page sans fonction). */}
      {(courbes.length === 0 || courbes.some(estFonction)) && (
      <div className="traceur-bloc traceur-bloc--marques">
        {(
          [
            ['zeros', 'Zéros'],
            ['extremums', 'Sommet / extremums'],
            ['intersections', 'Intersections'],
          ] as const
        ).map(([k, l]) => (
          <label key={k} className="traceur-case">
            <input type="checkbox" checked={page.marques[k]} onChange={(e) => projection.majPage({ marques: { ...page.marques, [k]: e.target.checked } })} />
            {l}
          </label>
        ))}
      </div>
      )}
      {/* Lot 1 du 11/12/2026 : asymptotes, une case par fonction (décochée d'office). */}
      <CasesAsymptotes annotations={annotations} page={page} />
      </>
      )}
    </div>
  )
}
