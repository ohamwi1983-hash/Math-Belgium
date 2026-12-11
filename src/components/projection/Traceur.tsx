import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useCompacte } from './useCompacte'
import { MathInline } from '../Math'
import { normaliserSigneMoins } from '../../lib/normaliserSaisie'
import { ECHELLES, lireFonction, NOMS_COURBES, placeEtiquette, pointsRemarquables, texteGraduation, traceMemorise, versPxX, versPxY } from '../../lib/projection/traceur'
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
import { PARAMETRE_DEFAUT, parametresDe, prendrePassages, valeursCourbe } from '../../lib/projection/traceurEnrichi'
import { CurseursParametres, OngletAire, OngletPoints, OngletsTraceur, OngletTangente } from './TraceurEnrichi'
import { estFonction, lireBornesT, lireCourbe, lireCourbeElement, lireModification, sorteDe, T_A_DEFAUT, T_DE_DEFAUT, texteCourbe } from '../../lib/projection/equations'
import { OngletLieu, OngletSuite, OngletValeurs } from './TraceurLieux'
import { BadgeGenre, PanneauConique, PanneauParametree, PanneauRegions, parametreT, paramsPour } from './TraceurEquations'
import { CasesAsymptotes, OngletResoudre } from './TraceurAnalyse'
import { OngletStat } from './TraceurStat'
import { decouperSaisieMorceaux, GRIS_ORIGINALE, lireMorceaux, nomLibre, originalesGrisees, parMorceauxLisible, ressembleMorceaux } from '../../lib/projection/fonctionsOutils'
import type { ParMorceaux } from '../../lib/projection/fonctionsOutils'
import { ModesCourbes, NomsDesAxes, PanneauCercle, PanneauMorceaux, PanneauReciproque, PanneauTransformer } from './TraceurFonctions'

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
      const t = traceMemorise(c.saisie, page.angle, r, valeursCourbe(c, maintenant))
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

/** Hauteur offerte au traceur : sous la petite barre de l'écran blanc, jusqu'à la réserve du bas (`--bas-outils`). */
function hauteurTraceur(el: HTMLElement): number {
  const boite = el.parentElement
  const parent = boite?.offsetParent as HTMLElement | null
  if (!boite || !parent) return 0
  const reserve = parseFloat(getComputedStyle(boite).getPropertyValue('--bas-outils')) || 0
  let autres = 0
  for (const enfant of Array.from(boite.children)) if (enfant !== el) autres += (enfant as HTMLElement).offsetHeight + 6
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
    const parent = ref.current?.parentElement?.offsetParent as HTMLElement | null | undefined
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
  // Lot 3 du 11/12/2026 : les noms des fonctions par morceaux et des transformées sont pris aussi.
  const nom = editee && estFonction(editee) ? editee.nom : nomLibre(elementsPage, NOMS_COURBES)
  const morceauxPage = elementsPage.filter(parMorceauxLisible)
  // Fonction par morceaux tapée dans la case (« x² si x < 1 ; 2x − 1 sinon ») : lue à part.
  const morceauxTapes = !editee && ressembleMorceaux(saisie) ? decouperSaisieMorceaux(saisie) : null
  const lectureTapee = morceauxTapes?.ok ? lireMorceaux(morceauxTapes.morceaux, page.angle) : null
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
    const r = lireModification(c, saisie, page.angle)
    if (!r.ok) return setErreur(r.erreur)
    setErreur(null)
    if (!r.inchangee) {
      // La famille parcourue par l'animation montrait l'ancienne expression : oubliée.
      prendrePassages(c.id)
      annotations.noterModif(cle, c)
      annotations.remplacer(cle, r.courbe)
    }
    setSaisie(edition?.brouillon ?? '')
    setEdition(null)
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
          {lectureTapee?.ok ? <MathInline tex={`${nom}(x) = ${lectureTapee.latex}`} /> : apercu?.ok && !morceauxTapes ? <MathInline tex={apercu.sorte === 'fonction' ? `${nom}(x) = ${apercu.latex}` : apercu.latex} /> : null}
        </span>
        {apercu?.ok && !morceauxTapes && <BadgeGenre sorte={apercu.sorte} />}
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
                  <li key={c.id} className={`traceur-courbe traceur-courbe--${sorteDe(c)}${detail?.id === c.id ? ' choisie' : ''}${enModification}`} style={{ ['--c' as string]: c.couleur }} data-tex={tex} data-sorte={sorteDe(c)}>
                    <span className={`traceur-pastille${strict ? ' traceur-pastille--tirets' : ''}`} aria-hidden="true" />
                    <button type="button" className="traceur-choisir" aria-pressed={detail?.id === c.id} title="Toucher pour voir ses réglages" onClick={() => setChoisie(c.id)}>
                      <MathInline tex={tex} />
                    </button>
                    <button type="button" className="traceur-modifier" aria-label={`Modifier ${nomLisible}`} aria-pressed={!!enModification} title="Modifier l’expression (même couleur, mêmes réglages)" onClick={() => (enModification ? annulerEdition() : commencerEdition(c))}>
                      <Pictogramme nom="crayon" taille={16} />
                    </button>
                    <button type="button" className="traceur-retirer" aria-label={`Retirer ${nomLisible}`} title="Retirer" onClick={() => annotations.retirer(cle, c.id)}>
                      <Pictogramme nom="fermer" taille={16} />
                    </button>
                  </li>
                )
              }
              const l = lireFonction(c.saisie, page.angle)
              return (
                <li key={c.id} className={`traceur-courbe traceur-courbe--fonction${enModification}`} style={{ ['--c' as string]: c.couleur }} data-tex={l.ok ? l.latex : c.saisie}>
                  <span className="traceur-pastille" aria-hidden="true" />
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
                  <button type="button" className="traceur-retirer" aria-label={`Retirer la courbe ${c.nom}`} title={`Retirer la courbe ${c.nom}`} onClick={() => annotations.retirer(cle, c.id)}>
                    <Pictogramme nom="fermer" taille={16} />
                  </button>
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
                  <span className="traceur-pastille" aria-hidden="true" />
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
