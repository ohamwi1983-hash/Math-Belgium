import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { MathInline } from '../Math'
import { normaliserSigneMoins } from '../../lib/normaliserSaisie'
import { clePageBlanche } from '../../lib/projection/annotations'
import type { Courbe, ElementAnnotation, PageBlanche } from '../../lib/projection/annotations'
import { lireFonction, traceMemorise, versPxX, versPxY, xMax as xMaxVue, xMin as xMinVue } from '../../lib/projection/traceur'
import {
  arreterAnimation,
  avecTraces,
  basculerAnimation,
  COINS_CURSEURS,
  calculerAireCourbe,
  calculerTangente,
  COULEUR_TANGENTE,
  COULEURS_LIAISONS,
  COULEURS_POINTS,
  debutAnimationDe,
  estAnimee,
  fonctionCourbe,
  latexNombre,
  latexSubstitue,
  meilleurCoin,
  lirePoint,
  pasTriangle,
  prendrePassages,
  surCran,
  texteParametre,
  valeurAnimeeDe,
  valeursCourbe,
} from '../../lib/projection/traceurEnrichi'
import type { AvecParametres, Aire, CoinCurseurs, Liaison, Parametre, PointRepere, Tangente } from '../../lib/projection/traceurEnrichi'
import {
  COULEURS_AIRES,
  couleurAireLibre,
  courbesBords,
  equationsBords,
  dansPolygone,
  fenetreDe,
  intersectionsCourbes,
  latexBorne,
  latexDecomposition,
  latexEtiquette,
  latexEtiquetteRepere,
  largeurVisible,
  latexAvecCalcul,
  nomBord,
  rangAireLibre,
  resoudreAire,
} from '../../lib/projection/aireCourbes'
import type { AireResolue, Morceau } from '../../lib/projection/aireCourbes'
import { ecranVersRepere, graduations, repereVue, vueDe } from '../../lib/projection/vue'
import { coniqueDe, elementsConique, estFonction, lireCourbeElement, pointSurConique, pointsConique, polylignesCourbe } from '../../lib/projection/equations'
import type { OutilsLocaux } from './BarreOutils'
import type { MagasinAnnotations } from './magasinAnnotations'
import { useVersionAnnotations } from './magasinAnnotations'
import { suivrePointeur } from './ObjetsPage'
import { Pictogramme } from './Pictogrammes'
import { PictoBlanc } from './PictosEcranBlanc'
import { PanneauRotation } from './Revolution'
import { CaseCalcul, LignesCalcul } from './AireCalcul'
import { ChampValeur, ChoixCourbe, lireValeur, texteNb, useChoixCourbe, xDepart } from './champsTraceur'
import { etiquettesAnalyse } from './EtiquettesAnalyse'
import { etiquettesStat } from './EtiquettesStat'
import { etiquettesFonctions } from './EtiquettesFonctions'
import { aDesAppels, elementsAffiches, enregistrerFonctionsPage, traceAppels } from '../../lib/projection/appelsFonctions'
import { angleCercle, calculerReciproque, calculerTransformee, cercleSinusLisible, reciproqueLisible, transformeeLisible } from '../../lib/projection/fonctionsOutils'
import type { CercleSinus, Reciproque, Transformee } from '../../lib/projection/fonctionsOutils'
import { ModesTangente, PanneauDerivee, PanneauRectangles, PanneauSecante, useNouveau } from './TraceurAnalyse'
import { deriveeLisible, H_MIN, hPermis, hSecante, secanteLisible, xDerivee } from '../../lib/projection/analyse'
import type { Derivee, Secante } from '../../lib/projection/analyse'
import type { Projection } from './useProjection'
import { CadreTraceur, useCadresInteractifs } from './CadresDeplacables'
import { cleCadre, placeCadre, positionsCadres } from '../../lib/projection/cadres'
import './ecran-blanc.css'

/**
 * Traceur enrichi (planche P3 du 28/11/2026) : onglets Courbes / Points / Tangente / Aire du panneau du traceur, curseurs
 * des paramètres (animés), étiquettes sur le repère, poignées (point de la tangente, bornes de l'aire, points). Les
 * onglets ne sont jamais imposés : fermés, le traceur est celui d'avant. Pour toutes les années.
 */

type SetOutils = (f: (o: OutilsLocaux) => OutilsLocaux) => void
type P = [number, number]
export type OngletTraceur = NonNullable<OutilsLocaux['ongletTraceur']>

const nouvelId = () => `t${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
const estGenre = <G extends ElementAnnotation['genre']>(g: G) => (e: ElementAnnotation): e is Extract<ElementAnnotation, { genre: G }> => e.genre === g
const borne = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))

/** Rendu régulier pendant une animation (canvas à chaque image ; `instant` pour les étiquettes, 10 fois par seconde). */
export function useBoucleAnimation(actif: boolean, peindre: () => void): number {
  const [instant, setInstant] = useState(0)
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
        setInstant(Date.now())
      }
      id = requestAnimationFrame(tour)
    }
    id = requestAnimationFrame(tour)
    return () => cancelAnimationFrame(id)
  }, [actif])
  return instant
}

// ---------- onglets ----------

export function OngletsTraceur({ onglet, setOutils }: { onglet: OngletTraceur; setOutils: SetOutils }) {
  const onglets: [OngletTraceur, string][] = [
    ['courbes', 'Courbes'],
    ['points', 'Points'],
    ['tangente', 'Tangente'],
    ['aire', 'Aire'],
    // Planche 3 de « projection 2 » : à la fin des onglets.
    ['lieu', 'Lieu'],
    ['suite', 'Suite'],
    ['valeurs', 'Valeurs'],
    // Lot 1 du 11/12/2026 : résolution graphique (`TraceurAnalyse.tsx`) ; « Réduire » passe alors seul sur sa rangée.
    ['resoudre', 'Résoudre'],
    // Lot 2 du 11/12/2026 : statistique et probabilités (`TraceurStat.tsx`) ; « Réduire » partage alors sa rangée avec lui.
    ['stat', 'Stat'],
  ]
  const [resoudreNouveau] = useNouveau('traceur:resoudre')
  const [statNouveau] = useNouveau('traceur:stat')
  // « Réduire » (retours du 02/12/2026) : 8e case de la grille des onglets (quatre + quatre ; deux colonnes en disposition
  // compacte), HORS de la liste des onglets (`display: contents` : même grille, rôles intacts).
  const reduire = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (prendreFocusReduire()) reduire.current?.focus()
  }, [])
  return (
    <div className="traceur-onglets">
      <div className="traceur-onglets-liste" role="tablist" aria-label="Traceur">
        {onglets.map(([v, l]) => (
          <button
            key={v}
            type="button"
            role="tab"
            aria-selected={onglet === v}
            className="traceur-onglet"
            title={v === 'stat' ? 'Statistique et probabilités : nuage de points et droite d’ajustement, loi normale, loi binomiale' : undefined}
            onClick={() => setOutils((o) => ({ ...o, ongletTraceur: v }))}
          >
            {l}
            {((v === 'resoudre' && resoudreNouveau) || (v === 'stat' && statNouveau)) && onglet !== v && <span className="pastille-point" title="nouveau" aria-label="(nouveau)" />}
          </button>
        ))}
      </div>
      <button
        ref={reduire}
        type="button"
        className="traceur-reduire"
        aria-label="Réduire le panneau : curseurs seuls"
        title="Réduire le panneau : garder seulement les curseurs des paramètres, dans un coin (le repère reste libre)"
        onClick={() => {
          focusCurseurs = true
          setOutils((o) => ({ ...o, traceurReduit: true }))
        }}
      >
        <PictoBlanc nom="reduire" taille={16} />
        Réduire
      </button>
    </div>
  )
}

// ---------- curseurs des paramètres ----------

function Bornes({ nom, p, appliquer }: { nom: string; p: Parametre; appliquer: (p: Parametre) => void }) {
  const [t, setT] = useState({ min: texteNb(p.min), max: texteNb(p.max), pas: texteNb(p.pas) })
  const [erreur, setErreur] = useState<string | null>(null)
  const valider = () => {
    const a = lireValeur(t.min)
    const b = lireValeur(t.max)
    const c = lireValeur(t.pas)
    if (!a.ok || !b.ok || !c.ok) return setErreur('Écrivez trois nombres.')
    if (b.v <= a.v) return setErreur('Le maximum doit dépasser le minimum.')
    if (c.v <= 0 || (b.v - a.v) / c.v > 2000) return setErreur('Pas trop petit ou négatif.')
    setErreur(null)
    appliquer({ min: a.v, max: b.v, pas: c.v, v: surCran(p.v, { ...p, min: a.v, max: b.v, pas: c.v }) })
  }
  const champ = (k: 'min' | 'max' | 'pas', etiquette: string) => (
    <label className="param-borne">
      {etiquette}
      <input
        type="text"
        autoComplete="off"
        spellCheck={false}
        value={t[k]}
        onChange={(e) => setT((x) => ({ ...x, [k]: normaliserSigneMoins(e.target.value) }))}
        onBlur={valider}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault()
            valider()
          }
        }}
      />
    </label>
  )
  return (
    <div className="param-bornes" role="group" aria-label={`Bornes et pas de ${nom}`}>
      {champ('min', 'de')}
      {champ('max', 'à')}
      {champ('pas', 'pas')}
      {erreur && (
        <p className="traceur-erreur" role="alert">
          {erreur}
        </p>
      )}
    </div>
  )
}

/** Valeur affichée 10 fois par seconde pendant une animation. */
export function useTicAnimation(actif: boolean) {
  const [, setTic] = useState(0)
  useEffect(() => {
    if (!actif) return
    const t = window.setInterval(() => setTic((n) => n + 1), 100)
    return () => window.clearInterval(t)
  }, [actif])
}

/** Famille parcourue par l'animation en cours, à garder dans la courbe si « Laisser une trace » est coché. */
const passagesDe = (c: AvecParametres) => (c.animation && c.trace ? prendrePassages(c.id) : [])

/**
 * Une ligne de curseur (panneau du traceur ET panneau réduit « curseurs seuls ») : ▶ / ⏸ (animation partagée par les deux
 * écrans), curseur, valeur à toucher pour les bornes et le pas (sauf `t` d'une paramétrée : ses bornes sont dans son bloc).
 */
export function LigneParametre<C extends AvecParametres>({ courbe, n, remplacer, className, suffixe = '', entier = false }: { courbe: C; n: string; remplacer: (c: C) => void; className: string; suffixe?: string; entier?: boolean }) {
  const [bornes, setBornes] = useState(false)
  const p = courbe.params![n]
  const enCours = courbe.animation?.nom === n
  const brute = enCours && courbe.animation ? valeurAnimeeDe(courbe, n, p, courbe.animation.debut, Date.now()) : p.v
  // `entier` (n de la loi binomiale, lot 2 du 11/12/2026) : la valeur animée est montrée arrondie, comme elle est calculée.
  const v = entier ? Math.round(brute) : brute
  const avance = courbe.sorte === 'parametree' && n === 't'
  const texte = `${n} = ${texteParametre(v, p.pas, enCours && !entier ? 1 : 0)}`
  return (
    <div className={className}>
      <div className="param-ligne">
        <button
          type="button"
          className={`param-lire${enCours ? ' actif' : ''}`}
          aria-label={enCours ? `Arrêter l’animation de ${n}${suffixe}` : `Animer ${n} de ${texteNb(p.min)} à ${texteNb(p.max)}${avance ? '' : ' et retour'}${suffixe}`}
          title={enCours ? 'Arrêter' : avance ? 'Animer (environ 6 s)' : 'Animer (aller et retour, environ 6 s)'}
          onClick={() => remplacer(basculerAnimation(courbe, n, Date.now(), passagesDe(courbe)))}
        >
          <PictoBlanc nom={enCours ? 'pause' : 'lecture'} taille={16} />
        </button>
        <input
          type="range"
          className="param-curseur"
          aria-label={`Valeur de ${n}${suffixe}`}
          min={p.min}
          max={p.max}
          step={p.pas}
          value={v}
          onChange={(e) => {
            const c = enCours ? arreterAnimation(courbe, Date.now(), passagesDe(courbe)) : courbe
            const nv = surCran(Number(e.target.value), p)
            const params2 = { ...c.params!, [n]: { ...c.params![n], v: nv } }
            const valeurs = Object.fromEntries(Object.entries(params2).map(([k, x]) => [k, x.v]))
            remplacer({ ...c, params: params2, traces: c.trace ? avecTraces(c, [valeurs]) : c.traces })
          }}
        />
        {avance ? (
          <span className="param-valeur param-valeur--fixe" title="Bornes de t : dans le panneau (t de … à …)">
            {texte}
          </span>
        ) : (
          <button
            type="button"
            className="param-valeur"
            aria-expanded={bornes}
            aria-label={suffixe ? `${texte}${suffixe} : bornes et pas` : undefined}
            title="Toucher pour changer les bornes et le pas"
            onClick={() => setBornes((b) => !b)}
          >
            {texte}
          </button>
        )}
      </div>
      {bornes && !avance && (
        <Bornes
          nom={n}
          p={p}
          appliquer={(q) => remplacer({ ...courbe, params: { ...courbe.params, [n]: q }, animation: enCours ? { nom: n, debut: debutAnimationDe(courbe, n, q, Date.now()) } : courbe.animation })}
        />
      )}
    </div>
  )
}

/** Curseurs d'une courbe à paramètres : ▶ / ⏸ (animation partagée par les deux écrans), valeur, bornes, trace. */
export function CurseursParametres({ annotations, cle, courbe, page, exclure = [] }: { annotations: MagasinAnnotations; cle: string; courbe: Courbe; page: PageBlanche; exclure?: string[] }) {
  const params = courbe.params ?? {}
  // t d'une courbe paramétrée a son propre bloc (`TraceurEquations.tsx`).
  const noms = Object.keys(params).filter((n) => !exclure.includes(n))
  // Pendant l'animation, la valeur affichée suit (10 fois par seconde).
  useTicAnimation(estAnimee(courbe))
  if (noms.length === 0) return null
  const remplacer = (c: Courbe) => annotations.remplacer(cle, c)
  const lecture = lireCourbeElement(courbe, page.angle)
  const fonction = estFonction(courbe)
  return (
    <div className="params" role="group" aria-label={`Paramètres de ${fonction ? courbe.nom : lecture.ok ? 'la courbe' : courbe.nom}`}>
      <p className="params-titre">
        Paramètres de {fonction || !lecture.ok ? <MathInline tex={courbe.nom} /> : <MathInline tex={lecture.latex} />} : {noms.join(', ')}
      </p>
      {noms.map((n) => (
        <LigneParametre key={n} courbe={courbe} n={n} remplacer={remplacer} className="param" />
      ))}
      <label className="traceur-case param-trace">
        <input
          type="checkbox"
          checked={!!courbe.trace}
          onChange={(e) => {
            prendrePassages(courbe.id)
            const valeurs = valeursCourbe(courbe)
            remplacer({ ...courbe, trace: e.target.checked, traces: e.target.checked && valeurs ? [valeurs] : [] })
          }}
        />
        Laisser une trace (la famille)
      </label>
      <p className="traceur-aide">
        {noms.map((n) => `${n} de ${texteNb(params[n].min)} à ${texteNb(params[n].max)}, pas ${texteNb(params[n].pas)}`).join(' · ')} · toucher la valeur : bornes
        {!lecture.ok && ` · ${lecture.erreur}`}
      </p>
    </div>
  )
}

// ---------- panneau RÉDUIT : curseurs seuls (retours du professeur du 02/12/2026) ----------

/** Focus à donner au bouton « Réduire » du panneau quand on le rouvre depuis le panneau réduit (clavier). */
let focusReduire = false
/** … et au panneau réduit quand on vient de le demander (« Réduire »). */
let focusCurseurs = false
export const prendreFocusReduire = () => {
  const f = focusReduire
  focusReduire = false
  return f
}

/** Rectangle d'un élément dans les px de son conteneur. */
function boiteDans(e: Element, pr: DOMRect) {
  const r = e.getBoundingClientRect()
  return { x: r.left - pr.left, y: r.top - pr.top, l: r.width, h: r.height }
}

const NOMS_COINS: Record<CoinCurseurs, string> = { 'haut-droite': 'en haut à droite', 'bas-droite': 'en bas à droite', 'haut-gauche': 'en haut à gauche' }

/**
 * Panneau RÉDUIT du traceur (« curseurs seuls ») : à la place du grand panneau, une petite barre posée dans le coin qui cache
 * le moins le graphique (`meilleurCoin` : courbes, axes, étiquettes ; jamais en bas à gauche, la pastille du dessin y est ; ni
 * sous un menu ou la colonne ouverts), ou dans le coin choisi à la main (« Changer de coin »). Pour chaque courbe à paramètres :
 * son nom dans sa couleur, une ligne par paramètre (▶ / ⏸, curseur, valeur à toucher pour les bornes). Sans paramètre : un seul
 * bouton « Rouvrir le panneau ». Reste affiché quand on écrit (on écrit à côté) ; Échap ne le ferme pas (× ou f(x)).
 */
export function CurseursSeuls({ id, annotations, page, outils, setOutils }: { id?: string; annotations: MagasinAnnotations; page: PageBlanche; outils: OutilsLocaux; setOutils: SetOutils }) {
  useVersionAnnotations(annotations)
  const cle = clePageBlanche(page.id)
  const toutes = annotations.courbes(cle)
  const courbes = toutes.filter((c) => c.params && Object.keys(c.params).length > 0)
  useTicAnimation(courbes.some(estAnimee))
  const hote = useRef<HTMLDivElement>(null)
  const panneau = useRef<HTMLDivElement>(null)
  const [pose, setPose] = useState<{ coin: CoinCurseurs; style: React.CSSProperties } | null>(null)
  // Écran bas (870 × 400) : boutons en colonne à droite des curseurs (le panneau entier, jamais de défilement).
  const [serre, setSerre] = useState(false)
  const hauteurNormale = useRef(0)
  // Coins à éviter : sous les menus de la petite barre et la colonne du dessin (en haut à gauche, la colonne monte haut sur un
  // écran bas), sous le nuancier (il s'étend vers la droite en bas).
  const evites: CoinCurseurs[] = [...(outils.palette || outils.nuancier || outils.menuFond || outils.menuGabarit ? ['haut-gauche' as const] : []), ...(outils.nuancier ? ['bas-droite' as const] : [])]
  const permis = COINS_CURSEURS.filter((c) => !evites.includes(c))
  const coinManuel = outils.coinCurseurs && permis.includes(outils.coinCurseurs) ? outils.coinCurseurs : null
  // Recalculé quand les courbes, la vue, la page ou les menus changent — PAS quand un curseur bouge (le panneau ne doit pas
  // fuir sous le doigt).
  const signature = [
    page.id,
    page.angle,
    JSON.stringify(page.vue ?? null),
    toutes.map((c) => `${c.id}:${c.saisie}:${c.saisieY ?? ''}:${Object.keys(c.params ?? {}).join(',')}`).join('|'),
    permis.join(','),
    coinManuel ?? '',
    serre ? 'serre' : '',
  ].join('#')
  const placer = useRef<() => void>(() => undefined)
  placer.current = () => {
    const h = hote.current
    const el = panneau.current
    const parent = h?.offsetParent as HTMLElement | null
    if (!h || !el || !parent) return
    const pr = parent.getBoundingClientRect()
    const cadre = parent.querySelector('.projection-scene--principale .projection-scene-cadre') ?? parent.querySelector('.projection-scene-cadre')
    const barre = parent.querySelector('.projection-blanc-barre')?.getBoundingClientRect()
    const barreBas = barre ? barre.bottom - pr.top : 62
    const barreDroite = barre ? barre.right - pr.left : 0
    // Barre du bas posée sur la scène (un écran) : le panneau reste au-dessus, même quand elle se masque.
    const barreOutils = parent.querySelector(':scope > .projection-barre')
    const bas = barreOutils ? Math.max(8, pr.bottom - barreOutils.getBoundingClientRect().top + 8) : 8
    const [l, hh] = [el.offsetWidth, el.offsetHeight]
    // À droite, sous la petite barre de l'écran blanc si elle s'étend jusque-là (fenêtre étroite).
    const xDroite = pr.width - 8 - l
    const hautDroite = barreDroite + 6 > xDroite ? barreBas + 6 : 8
    const position: Record<CoinCurseurs, { x: number; y: number; style: React.CSSProperties; max: number }> = {
      'haut-droite': { x: xDroite, y: hautDroite, style: { right: 8, top: hautDroite }, max: pr.height - hautDroite - bas },
      'bas-droite': { x: xDroite, y: pr.height - bas - hh, style: { right: 8, bottom: bas }, max: pr.height - hautDroite - bas },
      'haut-gauche': { x: 8, y: barreBas + 6, style: { left: 8, top: barreBas + 6 }, max: pr.height - barreBas - 6 - bas },
    }
    // Trop bas pour le panneau dans tous les coins : boutons en colonne (plus bas d'une rangée) ; assez de place : retour.
    if (!serre) hauteurNormale.current = hh
    const place = Math.max(...permis.map((c) => position[c].max))
    if (!serre && courbes.length > 0 && hh > place + 1) return setSerre(true)
    if (serre && hauteurNormale.current > 0 && hauteurNormale.current <= place - 8) return setSerre(false)
    let coin: CoinCurseurs = coinManuel ?? permis[0]
    if (!coinManuel && cadre) {
      const cr = cadre.getBoundingClientRect()
      const k = cr.width / 1280
      const [ox, oy] = [cr.left - pr.left, cr.top - pr.top]
      const points: [number, number, number][] = []
      const r = repereVue(page)
      const maintenant = Date.now()
      for (const c of toutes) for (const ligne of polylignesCourbe(c, page.angle, r, valeursCourbe(c, maintenant))) for (let i = 0; i < ligne.length; i += 2) points.push([ox + ligne[i][0] * k, oy + ligne[i][1] * k, 1])
      // Axes (et leurs graduations) : moins graves qu'une courbe, mais à laisser visibles.
      const [ax, ay] = [versPxX(0, r), versPxY(0, r)]
      if (ay >= 0 && ay <= 720) for (let i = 0; i <= 1280; i += 16) points.push([ox + i * k, oy + ay * k, 0.5])
      if (ax >= 0 && ax <= 1280) for (let j = 0; j <= 720; j += 16) points.push([ox + ax * k, oy + j * k, 0.5])
      const boites = [...parent.querySelectorAll('[class*="traceur-calque"] > :not(svg), .projection-minuteur, .part-projete')]
        .map((e) => boiteDans(e, pr))
        .filter((b) => b.l > 0 && b.l < cr.width * 0.9)
      // Un coin où le panneau devrait défiler (écran bas) ne vient qu'en dernier recours.
      coin = meilleurCoin(permis.map((c) => ({ coin: c, x: position[c].x, y: position[c].y, l, h: hh, penalite: hh > position[c].max + 1 ? 100000 : 0 })), points, boites) ?? coin
    }
    const p = position[coin]
    const style: React.CSSProperties = { ...p.style, maxHeight: Math.max(120, Math.floor(p.max)) }
    setPose((avant) => (avant && avant.coin === coin && JSON.stringify(avant.style) === JSON.stringify(style) ? avant : { coin, style }))
  }
  // Première pose avant l'affichage.
  const premiere = useRef(true)
  const vueCle = JSON.stringify(page.vue ?? null)
  const derniereVue = useRef(vueCle)
  useLayoutEffect(() => {
    if (premiere.current) {
      premiere.current = false
      placer.current()
      return
    }
    // Zoom ou déplacement de la vue : on attend qu'il s'arrête ; le reste (coin choisi, courbe ajoutée…) tout de suite.
    const delai = pose && derniereVue.current !== vueCle ? 350 : 0
    derniereVue.current = vueCle
    const t = window.setTimeout(() => placer.current(), delai)
    return () => window.clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature])
  useEffect(() => {
    const parent = hote.current?.offsetParent
    if (!parent) return
    let t = 0
    const ro = new ResizeObserver(() => {
      window.clearTimeout(t)
      t = window.setTimeout(() => placer.current(), 150)
    })
    ro.observe(parent)
    return () => {
      ro.disconnect()
      window.clearTimeout(t)
    }
  }, [])
  // Ouvert au clavier (« Réduire ») : le focus passe au panneau réduit au lieu de se perdre.
  useEffect(() => {
    if (!focusCurseurs) return
    // (Effets lancés deux fois en développement : le drapeau n'est pris qu'au moment de donner le focus.)
    const id = window.requestAnimationFrame(() => {
      focusCurseurs = false
      panneau.current?.querySelector<HTMLElement>('button, input')?.focus()
    })
    return () => window.cancelAnimationFrame(id)
  }, [])
  const rouvrir = () => {
    focusReduire = true
    setOutils((o) => ({ ...o, traceur: true, traceurReduit: false, menuFond: false, menuGabarit: false, palette: false, nuancier: false }))
  }
  const coinActuel = pose?.coin ?? permis[0]
  const changerCoin = () => setOutils((o) => ({ ...o, coinCurseurs: permis[(permis.indexOf(coinActuel) + 1) % permis.length] }))
  return (
    <div
      ref={hote}
      className={`projection-blanc-outils traceur-reduit-hote traceur-reduit-hote--${coinActuel}`}
      style={pose ? pose.style : { visibility: 'hidden', right: 8, top: 8 }}
      data-coin={coinActuel}
      onClick={(e) => e.stopPropagation()}
    >
      {courbes.length === 0 ? (
        <div ref={panneau} id={id} className="traceur-reduit traceur-reduit--seul projection-interactif" role="group" aria-label="Traceur réduit">
          <button type="button" className="reduit-rouvrir reduit-rouvrir--seul" title="Rouvrir le panneau du traceur (aucune courbe n’a de paramètre)" onClick={rouvrir}>
            <MathInline tex="f(x)" />
            Rouvrir le panneau
          </button>
        </div>
      ) : (
        <div ref={panneau} id={id} className={`traceur-reduit projection-interactif${serre ? ' traceur-reduit--serre' : ''}`} role="group" aria-label="Curseurs des paramètres (panneau réduit)">
          <div className="reduit-tete">
            <button type="button" className="reduit-rouvrir" aria-label="Rouvrir le panneau" title="Rouvrir le grand panneau du traceur (saisie, onglets, réglages)" onClick={rouvrir}>
              <PictoBlanc nom="agrandir" taille={18} />
              <span className="reduit-rouvrir-texte">Rouvrir le panneau</span>
            </button>
            <button type="button" className="reduit-bouton" aria-label={`Changer de coin (maintenant ${NOMS_COINS[coinActuel]})`} title="Changer de coin" onClick={changerCoin}>
              <PictoBlanc nom="coin" taille={20} />
            </button>
            <button type="button" className="reduit-bouton" aria-label="Masquer les curseurs" title="Masquer les curseurs (le bouton f(x) les rouvre)" onClick={() => setOutils((o) => ({ ...o, traceur: false }))}>
              <Pictogramme nom="fermer" taille={18} />
            </button>
          </div>
          <div className="reduit-corps">
          {courbes.map((c) => (
            <div key={c.id} className="reduit-courbe" style={{ ['--c' as string]: c.couleur }} role="group" aria-label={`Paramètres de ${c.nom}`} data-courbe={c.nom}>
              <span className="reduit-nom" aria-hidden="true">
                <MathInline tex={c.nom} />
              </span>
              <div className="reduit-params">
                {Object.keys(c.params!).map((n) => (
                  <LigneParametre key={n} courbe={c} n={n} remplacer={(k) => annotations.remplacer(cle, k)} className="reduit-param" suffixe={courbes.length > 1 ? ` (courbe ${c.nom})` : ''} />
                ))}
              </div>
            </div>
          ))}
          </div>
        </div>
      )}
    </div>
  )
}

/**
 * Onglet Tangente : trois modes (lot 1 du 11/12/2026, LOCAL `OutilsLocaux.modeTangente`) — « Tangente » (d'office, EXACTEMENT
 * l'écran d'avant), « Sécante → tangente » et « Courbe de f′ » (`TraceurAnalyse.tsx`).
 */
export function OngletTangente({ annotations, page, outils, setOutils }: { annotations: MagasinAnnotations; page: PageBlanche; outils?: OutilsLocaux; setOutils?: SetOutils }) {
  const mode = outils?.modeTangente ?? 'tangente'
  return (
    <div className="traceur-bloc onglet-tangente">
      {setOutils && <ModesTangente mode={mode} setOutils={setOutils} />}
      {mode === 'tangente' && <TangenteSimple annotations={annotations} page={page} />}
      {mode === 'secante' && <PanneauSecante annotations={annotations} page={page} />}
      {mode === 'derivee' && <PanneauDerivee annotations={annotations} page={page} />}
    </div>
  )
}

function TangenteSimple({ annotations, page }: { annotations: MagasinAnnotations; page: PageBlanche }) {
  const cle = clePageBlanche(page.id)
  const elements = annotations.pages.get(cle) ?? []
  const courbes = elements.filter(estGenre('courbe')).filter(estFonction)
  const [choix, setChoix] = useChoixCourbe(courbes)
  const c = courbes.find((k) => k.id === choix)
  if (!c) return <p className="traceur-aide">Tracez d’abord une courbe (onglet Courbes) : la tangente se pose ensuite en touchant la courbe.</p>
  const t = elements.filter(estGenre('tangente')).find((x) => x.courbe === c.id)
  const f = fonctionCourbe(c, page)
  const res = t && f ? calculerTangente(f, t.x) : null
  const maj = (n: Tangente) => {
    if (t) annotations.noterModif(cle, t)
    annotations.remplacer(cle, n)
  }
  return (
    <>
      <ChoixCourbe courbes={courbes} choix={c.id} setChoix={setChoix} />
      <label className="traceur-case">
        <input
          type="checkbox"
          checked={!!t}
          onChange={(e) => {
            if (e.target.checked) annotations.ajouter(cle, { genre: 'tangente', id: nouvelId(), courbe: c.id, x: xDepart(page), triangle: false, couleur: COULEUR_TANGENTE })
            else if (t) annotations.retirer(cle, t.id)
          }}
        />
        Tangente à <MathInline tex={c.nom} />
        <span className="traceur-etiquette-douce">toucher la courbe</span>
      </label>
      {t && (
        <>
          <ChampValeur etiquette={<MathInline tex="\text{en } x =" />} valeur={t.x} appliquer={(v) => maj({ ...t, x: v })} />
          {res &&
            (res.ok ? (
              <div className="tangente-resultat" aria-live="polite" data-tex={res.latexEquation}>
                <MathInline tex={res.latexEquation} />
                <span className="tangente-detail">
                  pente <MathInline tex={res.latexPente} /> · point <MathInline tex={res.latexPoint} />
                </span>
              </div>
            ) : (
              <p className="traceur-erreur" role="status">
                {res.erreur}
              </p>
            ))}
          <label className="traceur-case">
            <input type="checkbox" checked={t.triangle} onChange={(e) => maj({ ...t, triangle: e.target.checked })} />
            Montrer le triangle de la pente
          </label>
        </>
      )}
      <p className="traceur-aide">Toucher la courbe pose le point ; le glisser le long de la courbe : la tangente et son équation suivent.</p>
    </>
  )
}

const MODES_AIRE: [NonNullable<OutilsLocaux['modeAire']>, string][] = [
  ['sous', 'Sous une courbe'],
  ['entre', 'Entre deux courbes'],
  ['zone', 'Toucher une zone'],
]

/**
 * Onglet Aire : « Sous une courbe » (P3, inchangé), « Entre deux courbes » et « Toucher une zone » (03/12/2026,
 * `lib/projection/aireCourbes.ts`). Le mode est LOCAL (`OutilsLocaux.modeAire`) : en « Toucher une zone », le repère pose une zone.
 */
export function OngletAire({ annotations, page, outils, setOutils, projection }: { annotations: MagasinAnnotations; page: PageBlanche; outils?: OutilsLocaux; setOutils?: SetOutils; projection?: Projection }) {
  const mode = outils?.modeAire ?? 'sous'
  return (
    <div className="traceur-bloc onglet-aire">
      {setOutils && (
        <div className="aire-modes" role="radiogroup" aria-label="Quelle aire ?">
          {MODES_AIRE.map(([v, l]) => (
            <button
              key={v}
              type="button"
              role="radio"
              aria-checked={mode === v}
              className="projection-duree traceur-choix aire-mode"
              onClick={() => {
                direMessageZone(null)
                setOutils((o) => ({ ...o, modeAire: v }))
              }}
            >
              {l}
            </button>
          ))}
        </div>
      )}
      {mode === 'sous' && <AireSous annotations={annotations} page={page} projection={projection} />}
      {mode === 'entre' && <AireEntre annotations={annotations} page={page} projection={projection} />}
      {mode === 'zone' && <AireZone annotations={annotations} page={page} outils={outils} setOutils={setOutils} projection={projection} />}
    </div>
  )
}

function AireSous({ annotations, page, projection }: { annotations: MagasinAnnotations; page: PageBlanche; projection?: Projection }) {
  const cle = clePageBlanche(page.id)
  const elements = annotations.pages.get(cle) ?? []
  const courbes = elements.filter(estGenre('courbe')).filter(estFonction)
  const [choix, setChoix] = useChoixCourbe(courbes)
  const c = courbes.find((k) => k.id === choix)
  if (!c) return <p className="traceur-aide">Tracez d’abord une courbe (onglet Courbes).</p>
  const a = elements.filter(estGenre('aire')).find((x) => x.courbe === c.id && !x.mode)
  const res = a ? calculerAireCourbe(c, page, a.a, a.b) : null
  const maj = (n: Aire) => {
    if (a) annotations.noterModif(cle, a)
    annotations.remplacer(cle, n)
  }
  const x0 = xDepart(page, 0)
  return (
    <>
      <ChoixCourbe courbes={courbes} choix={c.id} setChoix={setChoix} />
      <label className="traceur-case">
        <input
          type="checkbox"
          checked={!!a}
          onChange={(e) => {
            if (e.target.checked) annotations.ajouter(cle, { genre: 'aire', id: nouvelId(), courbe: c.id, a: x0, b: x0 + 2 * pasDe(page), integrale: false })
            else if (a) annotations.retirer(cle, a.id)
          }}
        />
        Aire sous <MathInline tex={c.nom} />
      </label>
      {a && (
        <>
          <div className="aire-bornes">
            <ChampValeur etiquette="de" valeur={a.a} appliquer={(v) => maj({ ...a, a: v })} />
            <ChampValeur etiquette="à" valeur={a.b} appliquer={(v) => maj({ ...a, b: v })} />
          </div>
          {res &&
            (res.ok ? (
              <>
                <div className="tangente-resultat" aria-live="polite" data-tex={res.latexValeur}>
                  <MathInline tex={`${res.signe === 'positive' ? '\\text{Aire}' : '\\text{Intégrale}'} ${res.latexValeur}`} />
                </div>
                {res.signe !== 'positive' && (
                  <p className="traceur-aide aire-negative" role="status">
                    {res.signe === 'negative'
                      ? 'La courbe est sous l’axe : l’intégrale est négative (l’aire vaut son opposé).'
                      : 'Une partie de la courbe est sous l’axe : elle compte négativement dans ce nombre.'}
                  </p>
                )}
                {/* 11/12/2026 : valeur exacte par une primitive, calcul montré sur demande. */}
                <CaseCalcul aire={a} dispo={!!res.calcul} maj={maj} />
                {a.calcul && res.calcul && <LignesCalcul lignes={res.calcul} />}
              </>
            ) : (
              <p className="traceur-erreur" role="status">
                {res.erreur}
              </p>
            ))}
          <label className="traceur-case">
            <input type="checkbox" checked={a.integrale} onChange={(e) => maj({ ...a, integrale: e.target.checked })} />
            Écrire l’intégrale <span className="traceur-etiquette-douce">6e</span>
          </label>
          {/* Lot 1 du 11/12/2026 : rectangles sous la courbe (sommes de Riemann), entre les mêmes bornes. */}
          <PanneauRectangles aire={a} annotations={annotations} cle={cle} page={page} />
          {projection && <PanneauRotation aire={a} annotations={annotations} cle={cle} page={page} projection={projection} />}
        </>
      )}
      <p className="traceur-aide">Glisser les deux bornes sur l’axe des x.</p>
    </>
  )
}

/** Morceaux d'une aire entre courbes, dits en clair : quelle courbe est au-dessus, et l'intégrale de chaque morceau. */
function DetailMorceaux({ res }: { res: Extract<AireResolue, { ok: true }> }) {
  if (!res.morceaux.length) return null
  const de = (m: Morceau) => `\\text{de } {${latexBorne(m.u)}} \\text{ à } {${latexBorne(m.v)}}`
  const integrale = (m: Morceau) => latexDecomposition([m], res.noms)
  const ligne = (m: Morceau, fin: string) => (
    <>
      <p className="aire-morceau-texte">
        <MathInline tex={de(m)} /> : {nomBord(m.haut, res.noms)} au-dessus, {nomBord(m.bas, res.noms)} en dessous{fin}
      </p>
      <div className="aire-morceau-calcul" data-tex={integrale(m)}>
        <MathInline tex={`${integrale(m)} ${m.latexValeur}`} />
      </div>
    </>
  )
  if (res.morceaux.length === 1) return <div className="aire-morceaux">{ligne(res.morceaux[0], '.')}</div>
  return (
    <ol className="aire-morceaux" aria-label="Aire découpée en morceaux">
      {res.morceaux.map((m, i) => (
        <li key={i}>{ligne(m, '')}</li>
      ))}
      <li className="aire-morceau-total">L’aire est la somme des morceaux.</li>
    </ol>
  )
}

/** Résultat d'une aire entre courbes dans le panneau : « A₁ = … » (data-tex), morceaux, message si elle n'est pas calculée. */
function ResultatAireCourbes({ res, aire, maj }: { res: AireResolue; aire?: Aire; maj?: (a: Aire) => void }) {
  if (!res.ok)
    return (
      <p className="traceur-erreur" role="status">
        {res.erreur}
      </p>
    )
  const tex = latexEtiquette(res, false)
  return (
    <>
      <div className="tangente-resultat aire-resultat" aria-live="polite" data-tex={tex}>
        <MathInline tex={tex} />
      </div>
      <DetailMorceaux res={res} />
      {aire && maj && <CalculAireCourbes res={res} aire={aire} maj={maj} />}
    </>
  )
}

/** « Montrer le calcul » d'une aire entre courbes / d'une zone (11/12/2026) : la case, puis les lignes si elle est cochée. */
function CalculAireCourbes({ res, aire, maj }: { res: Extract<AireResolue, { ok: true }>; aire: Aire; maj: (a: Aire) => void }) {
  return (
    <>
      <CaseCalcul aire={aire} dispo={!!res.calcul} maj={maj} />
      {aire.calcul && res.calcul && <LignesCalcul lignes={res.calcul} />}
    </>
  )
}

function AireEntre({ annotations, page, projection }: { annotations: MagasinAnnotations; page: PageBlanche; projection?: Projection }) {
  const cle = clePageBlanche(page.id)
  const elements = annotations.pages.get(cle) ?? []
  const courbes = courbesBords(elements)
  const [choixF, setChoixF] = useChoixCourbe(courbes)
  const autres = courbes.filter((c) => c.id !== choixF)
  const [choixG, setChoixG] = useChoixCourbe(autres)
  const cf = courbes.find((c) => c.id === choixF)
  const cg = autres.find((c) => c.id === choixG)
  if (!cf || !cg) return <p className="traceur-aide">Tracez au moins deux courbes y = f(x) (onglet Courbes) : l’aire entre elles se calcule ensuite.</p>
  const a = elements.filter(estGenre('aire')).find((x) => x.mode === 'entre' && ((x.courbe === cf.id && x.courbe2 === cg.id) || (x.courbe === cg.id && x.courbe2 === cf.id)))
  const f = fonctionCourbe(cf, page)
  const g = fonctionCourbe(cg, page)
  const fen = fenetreDe(repereVue(page))
  const xs = f && g ? intersectionsCourbes(f, g, fen.xmin, fen.xmax) : []
  const paires = xs
    .slice(0, -1)
    .map((x, i) => [x, xs[i + 1]] as [number, number])
    .slice(0, 4)
  const res = a ? resoudreAire(a, elements, page) : null
  const maj = (n: Aire) => {
    if (a) annotations.noterModif(cle, a)
    annotations.remplacer(cle, n)
  }
  const nouvelle = ([u, v]: [number, number]): Aire => ({ genre: 'aire', id: nouvelId(), mode: 'entre', courbe: cf.id, courbe2: cg.id, a: u, b: v, integrale: false, couleur: couleurAireLibre(elements), rang: rangAireLibre(elements) })
  const poser = (p: [number, number]) => (a ? maj({ ...a, a: p[0], b: p[1] }) : annotations.ajouter(cle, nouvelle(p)))
  const x0 = xDepart(page, 0)
  const defaut: [number, number] = paires[0] ?? [x0, x0 + 2 * pasDe(page)]
  const noms = `${cf.nom} \\text{ et } ${cg.nom}`
  return (
    <>
      {courbes.length > 2 && (
        <>
          <div className="aire-paire">
            <span>entre</span>
            <ChoixCourbe courbes={courbes} choix={cf.id} setChoix={setChoixF} />
          </div>
          <div className="aire-paire">
            <span>et</span>
            <ChoixCourbe courbes={autres} choix={cg.id} setChoix={setChoixG} />
          </div>
        </>
      )}
      <p className="traceur-aide aire-intersections" data-tex={xs.map(latexBorne).join(';')}>
        {xs.length ? (
          <>
            {xs.length === 1 ? 'Point d’intersection : ' : 'Points d’intersection : '}
            <MathInline tex={`x = ${xs.slice(0, 6).map(latexBorne).join(' \\;;\\; x = ')}${xs.length > 6 ? '\\ldots' : ''}`} />
          </>
        ) : (
          <>
            <MathInline tex={noms} /> ne se coupent pas dans la fenêtre : choisissez les bornes.
          </>
        )}
      </p>
      {paires.length > 0 && (
        <div className="aire-proposees" role="group" aria-label="Bornes proposées : entre deux points d’intersection">
          {paires.map((p) => (
            <button key={p.join(';')} type="button" className="projection-duree traceur-choix" aria-pressed={!!a && Math.min(a.a, a.b) === p[0] && Math.max(a.a, a.b) === p[1]} onClick={() => poser(p)}>
              <MathInline tex={`\\text{de } {${latexBorne(p[0])}} \\text{ à } {${latexBorne(p[1])}}`} />
            </button>
          ))}
        </div>
      )}
      <label className="traceur-case">
        <input
          type="checkbox"
          checked={!!a}
          onChange={(e) => {
            if (e.target.checked) annotations.ajouter(cle, nouvelle(defaut))
            else if (a) annotations.retirerEpingle(cle, a)
          }}
        />
        Aire entre <MathInline tex={noms} />
        {a && <span className="aire-pastille" style={{ ['--c' as string]: a.couleur ?? COULEURS_AIRES[0].fond }} aria-hidden="true" />}
      </label>
      {a && (
        <>
          <div className="aire-bornes">
            <ChampValeur etiquette="de" valeur={a.a} appliquer={(v) => maj({ ...a, a: v })} />
            <ChampValeur etiquette="à" valeur={a.b} appliquer={(v) => maj({ ...a, b: v })} />
          </div>
          {res && <ResultatAireCourbes res={res} aire={a} maj={maj} />}
          <label className="traceur-case">
            <input type="checkbox" checked={a.integrale} onChange={(e) => maj({ ...a, integrale: e.target.checked })} />
            Écrire l’intégrale
          </label>
          {projection && <PanneauRotation aire={a} annotations={annotations} cle={cle} page={page} projection={projection} />}
        </>
      )}
      <p className="traceur-aide">Glissez les bornes a et b sur l’axe des x : elles s’accrochent aux points d’intersection.</p>
    </>
  )
}

// Message du dernier toucher d'une zone (posé par les poignées, lu par le panneau).
type MessageZone = { texte: string; erreur: boolean } | null
let messageZone: MessageZone = null
const abonnesZone = new Set<() => void>()
function direMessageZone(m: MessageZone) {
  if (m === messageZone) return
  messageZone = m
  for (const f of abonnesZone) f()
}
function useMessageZone(): MessageZone {
  return useSyncExternalStore(
    (f) => {
      abonnesZone.add(f)
      return () => {
        abonnesZone.delete(f)
      }
    },
    () => messageZone,
  )
}

/** « L'axe des x compte comme un bord » : réglage des zones de la page (la dernière), sinon celui de la fenêtre (oui d'office). */
const axeZones = (zones: Aire[], outils?: OutilsLocaux) => (zones.length ? zones[zones.length - 1].axe !== false : outils?.aireAxe !== false)

function AireZone({ annotations, page, outils, setOutils, projection }: { annotations: MagasinAnnotations; page: PageBlanche; outils?: OutilsLocaux; setOutils?: SetOutils; projection?: Projection }) {
  const cle = clePageBlanche(page.id)
  const elements = annotations.pages.get(cle) ?? []
  const zones = elements.filter(estGenre('aire')).filter((a) => a.mode === 'zone')
  const courbes = [...courbesBords(elements), ...equationsBords(elements)]
  const message = useMessageZone()
  const axe = axeZones(zones, outils)
  if (!courbes.length) return <p className="traceur-aide">Tracez d’abord des courbes y = f(x) ou des droites x = 3 (onglet Courbes) : touchez ensuite une zone qu’elles ferment.</p>
  return (
    <>
      <label className="traceur-case">
        <input
          type="checkbox"
          checked={axe}
          onChange={(e) => {
            const v = e.target.checked
            setOutils?.((o) => ({ ...o, aireAxe: v }))
            for (const z of zones)
              if ((z.axe !== false) !== v) {
                annotations.noterModif(cle, z)
                annotations.remplacer(cle, { ...z, axe: v })
              }
          }}
        />
        L’axe des x compte comme un bord
      </label>
      <p className="traceur-aide">Touchez l’intérieur d’une zone fermée du repère : elle se colorie et son aire s’affiche. Plusieurs zones possibles.</p>
      {message && (
        <p className={message.erreur ? 'traceur-erreur aire-message' : 'traceur-aide aire-message'} role="status">
          {message.texte}
        </p>
      )}
      {zones.map((z) => {
        const res = resoudreAire(z, elements, page)
        return (
          <div key={z.id} className="aire-zone" style={{ ['--c' as string]: res.couleur, ['--t' as string]: res.trait }}>
            <div className="aire-zone-tete">
              <span className="aire-pastille" aria-hidden="true" />
              {res.ok ? (
                <div className="tangente-resultat aire-resultat" aria-live="polite" data-tex={latexEtiquette(res, false)}>
                  <MathInline tex={latexEtiquette(res, false)} />
                </div>
              ) : (
                <MathInline tex={`A_{${res.rang}}`} />
              )}
              <button type="button" className="traceur-retirer" aria-label={`Retirer la zone A${res.rang}`} title="Retirer cette zone" onClick={() => annotations.retirerEpingle(cle, z)}>
                <Pictogramme nom="fermer" taille={16} />
              </button>
            </div>
            {res.ok ? <DetailMorceaux res={res} /> : <ResultatAireCourbes res={res} />}
            {res.ok && (
              <CalculAireCourbes
                res={res}
                aire={z}
                maj={(n) => {
                  annotations.noterModif(cle, z)
                  annotations.remplacer(cle, n)
                }}
              />
            )}
            <label className="traceur-case">
              <input
                type="checkbox"
                checked={z.integrale}
                onChange={(e) => {
                  annotations.noterModif(cle, z)
                  annotations.remplacer(cle, { ...z, integrale: e.target.checked })
                }}
              />
              Écrire l’intégrale
            </label>
            {projection && <PanneauRotation aire={z} annotations={annotations} cle={cle} page={page} projection={projection} />}
          </div>
        )
      })}
    </>
  )
}

const pasDe = (page: PageBlanche) => graduations(vueDe(page)).pasX

export function OngletPoints({ annotations, page }: { annotations: MagasinAnnotations; page: PageBlanche }) {
  const cle = clePageBlanche(page.id)
  const elements = annotations.pages.get(cle) ?? []
  const points = elements.filter(estGenre('point'))
  const liaisons = elements.filter(estGenre('liaison'))
  const [saisie, setSaisie] = useState('')
  const [erreur, setErreur] = useState<string | null>(null)
  const id = useId()
  const noms = points.map((p) => p.nom)
  const apercu = saisie.trim() ? lirePoint(saisie, noms) : null
  const placer = () => {
    const l = lirePoint(saisie, noms)
    if (!l.ok) return setErreur(l.erreur)
    setErreur(null)
    if (l.genre === 'point') {
      const ancien = points.find((p) => p.nom === l.nom)
      if (ancien) {
        annotations.noterModif(cle, ancien)
        annotations.remplacer(cle, { ...ancien, x: l.x, y: l.y })
      } else annotations.ajouter(cle, { genre: 'point', id: nouvelId(), nom: l.nom, x: l.x, y: l.y, couleur: COULEURS_POINTS[points.length % COULEURS_POINTS.length] })
    } else {
      if (!liaisons.some((x) => x.sorte === l.sorte && x.a === l.a && x.b === l.b)) annotations.ajouter(cle, { genre: 'liaison', id: nouvelId(), sorte: l.sorte, a: l.a, b: l.b, couleur: COULEURS_LIAISONS[l.sorte] })
    }
    setSaisie('')
  }
  const latexLiaison = (l: Liaison) => {
    const A = points.find((p) => p.nom === l.a)
    const B = points.find((p) => p.nom === l.b)
    if (l.sorte === 'vecteur') return `\\text{vecteur } \\overrightarrow{${l.a}${l.b}}${A && B ? ` = \\left(${latexNombre(B.x - A.x)}\\,;\\,${latexNombre(B.y - A.y)}\\right)` : ''}`
    return l.sorte === 'segment' ? `\\text{segment } [${l.a}${l.b}]` : `\\text{droite } (${l.a}${l.b})`
  }
  return (
    <div className="traceur-bloc onglet-points">
      <form
        className="traceur-ligne traceur-ligne--saisie"
        onSubmit={(e) => {
          e.preventDefault()
          placer()
        }}
      >
        <label className="sr-only" htmlFor={id}>
          Point, vecteur, segment ou droite
        </label>
        <input
          id={id}
          className="traceur-saisie"
          type="text"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          placeholder="ex. A(1 ; 2)"
          value={saisie}
          aria-invalid={erreur ? true : undefined}
          aria-describedby={erreur ? `${id}-erreur` : undefined}
          onChange={(e) => {
            setSaisie(normaliserSigneMoins(e.target.value))
            setErreur(null)
          }}
        />
        <button type="submit" className="projection-duree traceur-tracer">
          Placer
        </button>
      </form>
      <span className="traceur-apercu" aria-live="polite">
        {apercu?.ok ? <MathInline tex={apercu.latex} /> : null}
      </span>
      {erreur && (
        <p id={`${id}-erreur`} className="traceur-erreur" role="alert">
          {erreur}
        </p>
      )}
      {(points.length > 0 || liaisons.length > 0) && (
        <ul className="traceur-liste" aria-label="Points et vecteurs placés">
          {points.map((p) => (
            <li key={p.id} className="traceur-courbe" style={{ ['--c' as string]: p.couleur }} data-tex={`${p.nom}\\left(${latexNombre(p.x)}\\,;\\,${latexNombre(p.y)}\\right)`}>
              <span className="traceur-pastille" aria-hidden="true" />
              <MathInline tex={`${p.nom}\\left(${latexNombre(p.x)}\\,;\\,${latexNombre(p.y)}\\right)`} />
              <button
                type="button"
                className="traceur-retirer"
                aria-label={`Retirer le point ${p.nom}`}
                title={`Retirer le point ${p.nom} (et ce qui en dépend)`}
                onClick={() => {
                  for (const l of liaisons) if (l.a === p.nom || l.b === p.nom) annotations.retirer(cle, l.id)
                  annotations.retirer(cle, p.id)
                }}
              >
                <Pictogramme nom="fermer" taille={16} />
              </button>
            </li>
          ))}
          {liaisons.map((l) => (
            <li key={l.id} className="traceur-courbe" style={{ ['--c' as string]: l.couleur }}>
              <span className="traceur-pastille" aria-hidden="true" />
              <MathInline tex={latexLiaison(l)} />
              <button type="button" className="traceur-retirer" aria-label={`Retirer ${l.sorte} ${l.a}${l.b}`} title="Retirer" onClick={() => annotations.retirer(cle, l.id)}>
                <Pictogramme nom="fermer" taille={16} />
              </button>
            </li>
          ))}
        </ul>
      )}
      <p className="traceur-aide">Écrire « vecteur AB », « segment BC », « droite AC ». Parenthèse oubliée : fermée d’office. Un point se déplace au doigt.</p>
    </div>
  )
}

// ---------- étiquettes sur le repère (écran et export) ----------

/** Largeur des rangées du calcul (« Montrer le calcul ») : une fraction compte pour son plus long étage. */
function largeurCalcul(rangees: string[], taille: number) {
  // Rangées alignées sur « & » : la colonne de gauche (« ∫ … dx ») décale toutes les rangées « = … » ; largeur = gauche + droite.
  // Une rangée sans « & » (la valeur « Aire = … ») est seule sur sa ligne.
  const alignees = rangees.filter((t) => t.includes('&')).map((t) => [t.slice(0, t.indexOf('&')), t.slice(t.indexOf('&') + 1)])
  const g = Math.max(0, ...alignees.map(([x]) => largeurVisible(x)))
  const d = Math.max(0, ...alignees.map(([, y]) => largeurVisible(y)))
  const seules = rangees.filter((t) => !t.includes('&')).map(largeurVisible)
  return 20 + Math.max(g + d, ...seules) * taille * 0.62
}

function largeur(latex: string, taille: number) {
  const visible = latex.replace(/\\(left|right|text|mathrm|,|;|quad|approx)/g, ' ').replace(/\\[a-z]+/g, 'x').replace(/[{}\\^_]/g, '')
  return 20 + visible.length * taille * 0.52
}

/**
 * Étiquettes du traceur enrichi : noms des points, composantes des vecteurs, équation de la tangente et coordonnées du
 * point de contact, triangle de la pente, valeur de l'aire, courbe du moment des paramètres (« a = 1,5 : f(x) = … »).
 * Même composant à l'écran et dans l'export annoté.
 */
export function EtiquettesTraceur({ elements: tous, page, instant = 0 }: { elements: ElementAnnotation[]; page: PageBlanche; instant?: number }) {
  const r = useMemo(() => repereVue(page), [page])
  // Ajouts au lot 3 (11/12/2026) : fonctions de la page retenues, rien d'écrit pour une courbe cachée ni pour ce qui s'appuie sur elle.
  enregistrerFonctionsPage(tous)
  const elements = elementsAffiches(tous)
  void instant
  const maintenant = Date.now()
  const courbes = elements.filter(estGenre('courbe'))
  const points = elements.filter(estGenre('point'))
  const parNom = new Map(points.map((p) => [p.nom, p]))
  const etiquettes: React.ReactNode[] = []
  // Cadres déplaçables (11/12/2026, `cadres.ts`) : place choisie à la main gardée dans la page, sinon place automatique (pile intacte).
  const positions = positionsCadres(tous)
  const interactif = useCadresInteractifs()
  const boite = (cle: string, x: number, y: number, tex: string, couleur: string, taille = 24, mesure?: { l: number; lignes: number }) => {
    const l = mesure?.l ?? largeur(tex, taille)
    const h = taille * 1.8 * (mesure?.lignes ?? 1)
    const k = cleCadre('tr', cle)
    const [gx, gy] = placeCadre(positions, k, [x, y], l, h)
    etiquettes.push(
      <CadreTraceur key={cle} calque="tr" cle={cle} left={gx} top={gy} l={l} h={h} tex={tex} couleur={couleur} taille={taille} deplacee={k in positions}>
        <MathInline tex={tex} />
      </CadreTraceur>,
    )
  }
  const libre = (cle: string, x: number, y: number, tex: string, couleur: string, taille = 22, classe = 'traceur-libre') =>
    etiquettes.push(
      <span key={cle} className={classe} style={{ left: borne(x, 2, 1250), top: borne(y, 2, 690), color: couleur, fontSize: taille }} data-tex={tex} aria-hidden="true">
        <MathInline tex={tex} />
      </span>,
    )
  for (const t of elements.filter(estGenre('tangente'))) {
    const c = courbes.find((k) => k.id === t.courbe)
    const f = c && fonctionCourbe(c, page, maintenant)
    if (!f) continue
    const res = calculerTangente(f, t.x)
    if (!res.ok) continue
    const [px, py] = [versPxX(res.x0, r), versPxY(res.y0, r)]
    if (px < -20 || px > 1300 || py < -20 || py > 740) continue
    boite(`t${t.id}`, px + 34, py - 96, `${res.latexEquation}\\quad{\\small \\text{pente}\\ {${res.latexPente}}}`, t.couleur)
    // Coordonnées du point de contact : sous le point, du côté opposé à l'équation.
    libre(`tp${t.id}`, px - 24 - largeur(res.latexPoint, 20), py + 14, res.latexPoint, t.couleur, 20)
    if (t.triangle) {
      const d = pasTriangle(r)
      const p1x = versPxX(res.x0 + d, r)
      const p2y = versPxY(res.y0 + res.m * d, r)
      const dm = res.m * d
      libre(`tx${t.id}`, (px + p1x) / 2 - 14, py + (p2y < py ? 6 : -34), `+${latexNombre(d)}`, t.couleur, 20)
      libre(`ty${t.id}`, p1x + 8, (py + p2y) / 2 - 14, `${dm >= 0 ? '+' : ''}${latexNombre(dm)}`, t.couleur, 20)
    }
  }
  const prisesAires: { x: number; y: number; l: number; h: number }[] = []
  for (const a of elements.filter(estGenre('aire'))) {
    if (a.mode) {
      // Entre deux courbes, zone touchée (03/12/2026) : « A₁ = … » au centre de la zone ; trop grande pour y tenir : à droite
      // de la zone, sinon au-dessus, en dessous, à gauche (jamais sur l'étiquette d'une autre aire). « Écrire l'intégrale » avec plusieurs morceaux : un morceau par ligne.
      const z = resoudreAire(a, elements, page, maintenant)
      if (!z.ok) continue
      const { tex, lignes } = latexEtiquetteRepere(z, a.integrale, a.calcul === true)
      // Avec le calcul (11/12/2026) : largeur mesurée sans compter les deux étages des fractions ni « \textstyle » (sinon la place à
      // droite de la zone semblait trop étroite et l'étiquette partait sous le panneau). Sans le calcul : mesure d'avant, mêmes places.
      const l = (a.calcul === true ? largeurCalcul(lignes, 24) : Math.max(...lignes.map((t) => largeur(t, 24)))) + 16
      const hb = lignes.length * 24 * 1.6 + 14
      const px = z.contour.map(([x]) => versPxX(x, r))
      const py = z.contour.map(([, y]) => borne(versPxY(y, r), -60, 780))
      const [g, d, h, b] = [Math.min(...px), Math.max(...px), Math.min(...py), Math.max(...py)]
      const [cx, cy] = [versPxX(z.centre[0], r), versPxY(z.centre[1], r)]
      // Places essayées dans l'ordre ; la première dans le cadre qui ne chevauche pas l'étiquette d'une autre aire.
      const places: [number, number][] = [
        ...(l <= (d - g) * 0.95 && hb <= (b - h) * 0.9 ? [[cx - l / 2, cy - hb / 2] as [number, number]] : []),
        [d + 16, cy - hb / 2],
        [cx - l / 2, h - hb - 12],
        [cx - l / 2, b + 12],
        [g - 16 - l, cy - hb / 2],
      ]
      const dansCadre = ([x, y]: [number, number]) => x >= 4 && x + l <= 1276 && y >= 4 && y + hb <= 716
      const libreDe = ([x, y]: [number, number]) => prisesAires.every((q) => x + l <= q.x || q.x + q.l <= x || y + hb <= q.y || q.y + q.h <= y)
      let place = places.find((q) => dansCadre(q) && libreDe(q)) ?? places.find(dansCadre) ?? places[0]
      for (let k = 0; k < 12 && !libreDe(place); k++) place = [place[0], place[1] + 40]
      const [x0, y0] = [borne(place[0], 4, 1276 - l), borne(place[1], 4, 716 - hb)]
      prisesAires.push({ x: x0, y: y0, l, h: hb })
      boite(`a${a.id}`, x0, y0, tex, z.trait, 24, { l, lignes: lignes.length })
      if (a.mode === 'entre') {
        const axe = borne(versPxY(0, r), 20, 700)
        for (const [k, v] of [
          ['a', a.a],
          ['b', a.b],
        ] as const)
          etiquettes.push(
            <span key={`ab${a.id}${k}`} className="aire-borne" style={{ left: versPxX(v, r) - 15, top: axe - 15, borderColor: z.trait, color: z.trait }} aria-hidden="true">
              {k}
            </span>,
          )
      }
      continue
    }
    const c = courbes.find((k) => k.id === a.courbe)
    const f = c && fonctionCourbe(c, page, maintenant)
    if (!c || !f) continue
    const res = calculerAireCourbe(c, page, a.a, a.b, maintenant) ?? { ok: false as const, erreur: '' }
    const [u, w] = a.a <= a.b ? [a.a, a.b] : [a.b, a.a]
    let haut = versPxY(0, r)
    for (let i = 0; i <= 20; i++) {
      const y = f(u + ((w - u) * i) / 20)
      if (!Number.isNaN(y)) haut = Math.min(haut, versPxY(y, r))
    }
    if (res.ok) {
      const l = lireFonction(c.saisie, page.angle, valeursCourbe(c, maintenant))
      const expr = c.params ? latexSubstitue(c.saisie, page.angle, valeursCourbe(c, maintenant) ?? {}) : l.ok ? l.latex : null
      const tex = a.integrale && expr ? `\\displaystyle\\int_{${latexNombre(a.a)}}^{${latexNombre(a.b)}} ${expr}\\,\\mathrm{d}x ${res.latexValeur}` : `${res.signe === 'positive' ? '\\text{Aire}' : '\\text{Intégrale}'} ${res.latexValeur}`
      // « Montrer le calcul » (11/12/2026) : la valeur, puis les lignes du calcul par une primitive (une par ligne).
      const calcul = a.calcul === true && res.calcul ? latexAvecCalcul(tex, res.calcul) : null
      if (calcul) boite(`a${a.id}`, (versPxX(u, r) + versPxX(w, r)) / 2 + 40, Math.max(70, haut - 110 - (calcul.rangees.length - 1) * 40), calcul.tex, '#b65c1f', 24, { l: largeurCalcul(calcul.rangees, 24) + 16, lignes: calcul.rangees.length * 1.2 })
      else boite(`a${a.id}`, (versPxX(u, r) + versPxX(w, r)) / 2 + 40, Math.max(70, haut - 110), tex, '#b65c1f')
    }
    // Bornes a et b (poignées dessinées : elles se glissent sur l'axe).
    const axe = borne(versPxY(0, r), 20, 700)
    for (const [k, v] of [
      ['a', a.a],
      ['b', a.b],
    ] as const)
      etiquettes.push(
        <span key={`ab${a.id}${k}`} className="aire-borne" style={{ left: versPxX(v, r) - 15, top: axe - 15 }} aria-hidden="true">
          {k}
        </span>,
      )
  }
  for (const l of elements.filter(estGenre('liaison'))) {
    if (l.sorte !== 'vecteur') continue
    const A = parNom.get(l.a)
    const B = parNom.get(l.b)
    if (!A || !B) continue
    const [ax, ay] = [versPxX(A.x, r), versPxY(A.y, r)]
    const [bx, by] = [versPxX(B.x, r), versPxY(B.y, r)]
    const dx = B.x - A.x
    const dy = B.y - A.y
    const tex = `\\text{vecteur } \\overrightarrow{${l.a}${l.b}} = \\left(${latexNombre(dx)}\\,;\\,${latexNombre(dy)}\\right)`
    libre(`v${l.id}`, (ax + bx) / 2 - largeur(tex, 22) / 2, Math.min(ay, by) - 64, tex, l.couleur, 22)
    if (Math.abs(bx - ax) > 30) libre(`vx${l.id}`, (ax + bx) / 2 - 12, ay + (by < ay ? 6 : -34), `${dx >= 0 ? '+' : ''}${latexNombre(dx)}`, l.couleur, 20)
    if (Math.abs(by - ay) > 24) libre(`vy${l.id}`, bx + 10, (ay + by) / 2 - 14, `${dy >= 0 ? '+' : ''}${latexNombre(dy)}`, l.couleur, 20)
  }
  for (const p of points) {
    const [px, py] = [versPxX(p.x, r), versPxY(p.y, r)]
    if (px < -10 || px > 1290 || py < -10 || py > 730) continue
    libre(`p${p.id}`, px + 10, py - 44, p.nom, p.couleur, 30, 'traceur-libre traceur-nom-point')
  }
  // Courbe du moment des paramètres : en bas à droite, empilées.
  let rang = 0
  for (const c of courbes) {
    const v = valeursCourbe(c, maintenant)
    if (!v || !c.params || !estFonction(c)) continue
    // Valeurs arrondies comme le curseur (pas du paramètre, une décimale de plus pendant l'animation).
    const affichees = Object.fromEntries(Object.entries(v).map(([k, x]) => [k, Number(texteParametre(x, c.params![k].pas, estAnimee(c) && c.animation?.nom === k ? 1 : 0).replace(',', '.').replace('−', '-'))]))
    const sub = latexSubstitue(c.saisie, page.angle, affichees)
    if (!sub) continue
    const vals = Object.entries(affichees)
      .map(([k, x]) => `${k} = ${String(x).replace('.', '{,}')}`)
      .join(',\\ ')
    const tex = `${vals} :\\ ${c.nom}(x) = ${sub}`
    const l = largeur(tex, 24)
    boite(`c${c.id}`, 1260 - l, 600 - rang * 58, tex, c.couleur)
    rang++
  }
  // Lot 1 du 11/12/2026 : asymptotes, sécante, dérivée, résolution, rectangles (`EtiquettesAnalyse.tsx`).
  etiquettesAnalyse(elements, page, maintenant, { boite, libre, largeur })
  // Lot 2 du 11/12/2026 : nuage de points, droites d'ajustement, lois normale et binomiale (`EtiquettesStat.tsx`).
  etiquettesStat(elements, page, maintenant, { boite, libre, largeur })
  // Lot 3 du 11/12/2026 : transformée, réciproque, fonction par morceaux, cercle et sinusoïde (`EtiquettesFonctions.tsx`).
  etiquettesFonctions(elements, page, maintenant, { boite, libre, largeur })
  if (etiquettes.length === 0) return null
  return (
    <div className="traceur-calque traceur-calque--enrichi" aria-hidden={interactif ? undefined : 'true'}>
      {etiquettes}
    </div>
  )
}

// ---------- poignées (point de la tangente, bornes de l'aire, points) ----------

/**
 * Poignées du traceur enrichi, SOUS le stylo (le canvas du stylo, outil pris, reçoit les appuis à leur place) : glisser
 * le point de contact de la tangente (il suit la courbe), les bornes de l'aire (sur l'axe des x), les points (accrochés
 * aux nœuds de la grille). Onglet Tangente ouvert : toucher une courbe y pose la tangente.
 */
export function PoigneesTraceur({
  annotations,
  page,
  blanche,
  outils,
  echelle,
  versDiapo,
}: {
  annotations: MagasinAnnotations
  page: string
  blanche: PageBlanche
  outils: OutilsLocaux
  echelle: number
  versDiapo: (cx: number, cy: number) => P
}) {
  const tous = annotations.pages.get(page) ?? []
  enregistrerFonctionsPage(tous)
  // Courbe cachée (ajouts au lot 3) : ni ses poignées ni celles de ses outils.
  const elements = elementsAffiches(tous)
  const courbes = elements.filter(estGenre('courbe'))
  const tangentes = elements.filter(estGenre('tangente'))
  const aires = elements.filter(estGenre('aire'))
  const points = elements.filter(estGenre('point'))
  const fonctions = courbes.filter(estFonction)
  // Lot 1 du 11/12/2026 : sécantes (A et B se glissent) et point de la courbe de la dérivée (il glisse sur la courbe).
  const secantes = elements.filter((e) => e.genre === 'secante' && secanteLisible(e as unknown as Secante)) as unknown as Secante[]
  const derivees = elements.filter((e) => e.genre === 'derivee' && deriveeLisible(e as unknown as Derivee)) as unknown as Derivee[]
  const modeTangente = outils.modeTangente ?? 'tangente'
  // Onglet Tangente : toucher une courbe pose la tangente (mode « Tangente ») ou le point A de la sécante (mode « Sécante »).
  const toucherCourbe = outils.traceur && outils.ongletTraceur === 'tangente' && modeTangente !== 'derivee' && fonctions.length > 0
  // Onglet Aire, « Toucher une zone » (03/12/2026) : le repère entier pose une zone (déplacer la vue : fermer l'onglet).
  const toucherZone = outils.traceur && !outils.traceurReduit && outils.ongletTraceur === 'aire' && outils.modeAire === 'zone' && courbesBords(elements).length + equationsBords(elements).length > 0
  // Point M d'une conique (rayons focaux cochés) : il glisse sur la courbe.
  const coniquesM = courbes.filter((c) => c.sorte === 'equation' && c.commentaires?.foyers)
  // Lot 3 du 11/12/2026 : point P d'une transformée (sur l'originale), point M d'une réciproque (sur f), point du cercle (angle).
  const transformees = elements.filter(transformeeLisible)
  const reciproques = elements.filter(reciproqueLisible)
  const cercles = elements.filter(cercleSinusLisible)
  if (outils.stylo || (!tangentes.length && !aires.length && !points.length && !toucherCourbe && !toucherZone && !coniquesM.length && !secantes.length && !derivees.length && !transformees.length && !reciproques.length && !cercles.length)) return null
  const r = repereVue(blanche)
  const v = vueDe(blanche)
  const g = graduations(v)
  const rayon = Math.max(22, echelle > 0 ? 22 / echelle : 22)
  const xRepere = (ev: PointerEvent) => ecranVersRepere(v, versDiapo(ev.clientX, ev.clientY))
  const arrondir = (x: number, pas: number) => Math.round(x / pas) * pas
  const glisser = <E extends Tangente | Aire | PointRepere | Secante | Derivee | Transformee | Reciproque | CercleSinus>(e: React.PointerEvent, el: E, maj: (ev: PointerEvent, el: E) => E) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    e.stopPropagation()
    e.preventDefault()
    const avant = el
    let dernier = el
    suivrePointeur(
      e,
      (ev) => {
        dernier = maj(ev, el)
        annotations.remplacer(page, dernier as ElementAnnotation)
      },
      () => {
        if (dernier !== avant) annotations.noterModif(page, avant as ElementAnnotation)
      },
    )
  }
  const xTangente = (ev: PointerEvent) => arrondir(xRepere(ev)[0], g.pasX / 10)
  const xBorne = (ev: PointerEvent, accroches: number[] = []) => {
    const x = xRepere(ev)[0]
    // Entre deux courbes : accrochée d'abord aux points d'intersection (à 10 px), puis à la demi-graduation.
    for (const c of accroches) if (Math.abs(versPxX(c, r) - versPxX(x, r)) <= 10) return c
    const demi = arrondir(x, g.pasX / 2)
    return Math.abs(versPxX(demi, r) - versPxX(x, r)) <= 10 ? demi : arrondir(x, g.pasX / 10)
  }
  const accrochesDe = (a: Aire): number[] => {
    if (a.mode !== 'entre' || !a.courbe2) return []
    const [cf, cg] = [courbes.find((k) => k.id === a.courbe), courbes.find((k) => k.id === a.courbe2)]
    const [f, h] = [cf && fonctionCourbe(cf, blanche), cg && fonctionCourbe(cg, blanche)]
    return f && h ? intersectionsCourbes(f, h, xMinVue(r), xMaxVue(r)) : []
  }
  const toucher = (p: P) => {
    const zones = aires.filter((a) => a.mode === 'zone')
    for (const z of zones) {
      const res = resoudreAire(z, elements, blanche)
      if (res.ok && dansPolygone(p, res.contour)) return direMessageZone({ texte: `Cette zone est déjà coloriée : A${res.rang}.`, erreur: false })
    }
    const z: Aire = { genre: 'aire', id: nouvelId(), courbe: '', mode: 'zone', point: p, axe: axeZones(zones, outils), a: p[0], b: p[0], integrale: false, couleur: couleurAireLibre(elements), rang: rangAireLibre(elements) }
    const res = resoudreAire(z, elements, blanche)
    if (!res.ok) return direMessageZone({ texte: res.erreur, erreur: true })
    direMessageZone(null)
    annotations.ajouter(page, { ...z, a: res.u, b: res.v })
  }
  const axe = borne(versPxY(0, r), 20, 700)
  return (
    <svg className="traceur-poignees" width={1280} height={720} viewBox="0 0 1280 720">
      {toucherZone && (
        <rect
          className="poignee-zone projection-interactif"
          x={0}
          y={0}
          width={1280}
          height={720}
          onPointerDown={(e) => {
            if (e.pointerType === 'mouse' && e.button !== 0) return
            e.stopPropagation()
            e.preventDefault()
            toucher(ecranVersRepere(v, versDiapo(e.clientX, e.clientY)))
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <title>Toucher l’intérieur d’une zone fermée : la colorier et calculer son aire</title>
        </rect>
      )}
      {toucherCourbe &&
        fonctions.map((c) => {
          const { polylignes } = aDesAppels(c) ? traceAppels(c, blanche.angle, r) : traceMemorise(c.saisie, blanche.angle, r, valeursCourbe(c))
          const d = polylignes.map((l) => `M ${l.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L ')}`).join(' ')
          return (
            <path
              key={c.id}
              className="poignee-courbe projection-interactif"
              d={d}
              style={{ strokeWidth: 2 * rayon }}
              onPointerDown={(e) => {
                e.stopPropagation()
                e.preventDefault()
                const x0 = arrondir(ecranVersRepere(v, versDiapo(e.clientX, e.clientY))[0], g.pasX / 10)
                if (modeTangente === 'secante') {
                  // Sécante : le point A se pose là (sécante créée avec h = 2 graduations si la courbe n'en a pas).
                  const s0 = secantes.find((k) => k.courbe === c.id)
                  const el: Secante = s0 ? { ...s0, a: x0, h: hSecante(s0), animation: null } : { genre: 'secante', id: nouvelId(), courbe: c.id, a: x0, h: hPermis(2 * g.pasX), animation: null }
                  if (s0) {
                    annotations.noterModif(page, s0 as unknown as ElementAnnotation)
                    annotations.remplacer(page, el as unknown as ElementAnnotation)
                  } else annotations.ajouter(page, el as unknown as ElementAnnotation)
                  glisser(e, el, (ev, x) => ({ ...x, a: xTangente(ev) }))
                  return
                }
                const t = tangentes.find((k) => k.courbe === c.id)
                const el: Tangente = t ? { ...t, x: x0 } : { genre: 'tangente', id: nouvelId(), courbe: c.id, x: x0, triangle: false, couleur: COULEUR_TANGENTE }
                if (t) annotations.noterModif(page, t)
                if (t) annotations.remplacer(page, el)
                else annotations.ajouter(page, el)
                glisser(e, el, (ev, x) => ({ ...x, x: xTangente(ev) }))
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <title>{`Toucher la courbe ${c.nom} : poser la tangente`}</title>
            </path>
          )
        })}
      {tangentes.map((t) => {
        const c = courbes.find((k) => k.id === t.courbe)
        const f = c && fonctionCourbe(c, blanche)
        const y = f ? f(t.x) : NaN
        if (Number.isNaN(y)) return null
        return (
          <circle key={t.id} className="poignee projection-interactif" cx={versPxX(t.x, r)} cy={versPxY(y, r)} r={rayon} onPointerDown={(e) => glisser(e, t, (ev, x) => ({ ...x, x: xTangente(ev) }))} onClick={(e) => e.stopPropagation()}>
            <title>Glisser le point le long de la courbe</title>
          </circle>
        )
      })}
      {secantes.map((s) => {
        const c = courbes.find((k) => k.id === s.courbe)
        const f = c && fonctionCourbe(c, blanche)
        if (!f) return null
        const h = hSecante(s)
        return (['a', 'b'] as const).map((k) => {
          const xk = k === 'a' ? s.a : s.a + h
          const y = f(xk)
          if (!Number.isFinite(y)) return null
          return (
            <circle
              key={`${s.id}${k}`}
              className="poignee projection-interactif poignee-secante"
              data-point={k === 'a' ? 'A' : 'B'}
              cx={versPxX(xk, r)}
              cy={versPxY(y, r)}
              r={rayon}
              onPointerDown={(e) =>
                glisser(e, { ...s, h, animation: null }, (ev, x) => {
                  if (k === 'a') return { ...x, a: xTangente(ev) }
                  // B : h = xB − a, jamais 0 (±0,01 du côté où l'on était).
                  const d = xTangente(ev) - x.a
                  return { ...x, h: hPermis(Math.abs(d) < H_MIN ? 0 : d, x.h < 0 ? -1 : 1) }
                })
              }
              onClick={(e) => e.stopPropagation()}
            >
              <title>{k === 'a' ? 'Glisser A le long de la courbe' : 'Glisser B : h change (jamais 0)'}</title>
            </circle>
          )
        })
      })}
      {derivees.map((d) => {
        const c = courbes.find((k) => k.id === d.courbe)
        const f = c && fonctionCourbe(c, blanche)
        if (!f) return null
        const xc = xDerivee(d)
        const y = f(xc)
        if (!Number.isFinite(y)) return null
        const [u, w] = [Math.min(d.de, d.a), Math.max(d.de, d.a)]
        return (
          <circle
            key={d.id}
            className="poignee projection-interactif poignee-derivee"
            cx={versPxX(xc, r)}
            cy={versPxY(y, r)}
            r={rayon}
            onPointerDown={(e) => glisser(e, { ...d, x: xc, animation: null }, (ev, x) => ({ ...x, x: borne(xTangente(ev), u, w) }))}
            onClick={(e) => e.stopPropagation()}
          >
            <title>Glisser le point le long de la courbe : la trace de la dérivée suit</title>
          </circle>
        )
      })}
      {transformees.map((t) => {
        const res = calculerTransformee(t, elements, blanche)
        if (!res.ok) return null
        return (
          <circle
            key={t.id}
            className="poignee projection-interactif poignee-transformee"
            cx={versPxX(res.P[0], r)}
            cy={versPxY(res.P[1], r)}
            r={rayon}
            onPointerDown={(e) => glisser(e, t, (ev, x) => ({ ...x, point: xTangente(ev) }))}
            onClick={(e) => e.stopPropagation()}
          >
            <title>Glisser le point P le long de l’originale : son image P′ suit</title>
          </circle>
        )
      })}
      {reciproques.map((rc) => {
        const res = calculerReciproque(rc, elements, blanche)
        if (!res.ok) return null
        const p = rc.params.a
        return (
          <circle
            key={rc.id}
            className="poignee projection-interactif poignee-reciproque"
            cx={versPxX(res.M[0], r)}
            cy={versPxY(res.M[1], r)}
            r={rayon}
            onPointerDown={(e) =>
              glisser(e, { ...rc, params: { a: { ...p, v: res.a } }, animation: null }, (ev, x) => {
                const a = borne(xTangente(ev), res.u, res.v)
                return { ...x, params: { a: { ...p, v: a, min: Math.min(p.min, a), max: Math.max(p.max, a) } } }
              })
            }
            onClick={(e) => e.stopPropagation()}
          >
            <title>Glisser M le long de la courbe : M′ suit (symétrique par rapport à y = x)</title>
          </circle>
        )
      })}
      {cercles.map((c) => {
        const t = angleCercle(c)
        return (
          <circle
            key={c.id}
            className="poignee projection-interactif poignee-cercle"
            cx={versPxX(c.centre + Math.cos(t), r)}
            cy={versPxY(Math.sin(t), r)}
            r={rayon}
            onPointerDown={(e) =>
              glisser(e, { ...c, x: t, animation: null }, (ev, x) => {
                const [mx, my] = xRepere(ev)
                let a = Math.atan2(my, mx - x.centre)
                if (a < 0) a += 2 * Math.PI
                // Tour en cours gardé (deux tours) ; posé sur un multiple de π/12 quand on en est tout près.
                const tour = Math.floor(x.x / (2 * Math.PI))
                let v = a + tour * 2 * Math.PI
                if (v - x.x > Math.PI) v -= 2 * Math.PI
                if (x.x - v > Math.PI) v += 2 * Math.PI
                const k = Math.round(v / (Math.PI / 12))
                if (Math.abs(v - (k * Math.PI) / 12) < Math.PI / 60) v = (k * Math.PI) / 12
                return { ...x, x: borne(v, 0, x.fin) }
              })
            }
            onClick={(e) => e.stopPropagation()}
          >
            <title>Faire tourner le point sur le cercle : la courbe suit</title>
          </circle>
        )
      })}
      {aires.filter((a) => a.mode !== 'zone').map((a) =>
        (['a', 'b'] as const).map((k) => (
          <circle
            key={`${a.id}${k}`}
            className="poignee projection-interactif poignee-borne"
            cx={versPxX(a[k], r)}
            cy={axe}
            r={rayon}
            onPointerDown={(e) => {
              const accroches = accrochesDe(a)
              glisser(e, a, (ev, x) => ({ ...x, [k]: xBorne(ev, accroches) }))
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <title>{`Glisser la borne ${k} sur l’axe des x`}</title>
          </circle>
        )),
      )}
      {coniquesM.map((c) => {
        const valeurs = valeursCourbe(c)
        const k = coniqueDe(lireCourbeElement(c, blanche.angle, valeurs), blanche.angle, valeurs)
        const el = k && elementsConique(k)
        if (!k || !el?.rayons) return null
        const M = pointSurConique(k, c.pointM)
        if (!M) return null
        return (
          <circle
            key={`m${c.id}`}
            className="poignee projection-interactif poignee-m"
            cx={versPxX(M[0], r)}
            cy={versPxY(M[1], r)}
            r={rayon}
            onPointerDown={(e) => {
              if (e.pointerType === 'mouse' && e.button !== 0) return
              e.stopPropagation()
              e.preventDefault()
              const avant = c
              let dernier = c
              const pts = pointsConique(k, 2880)
              suivrePointeur(
                e,
                (ev) => {
                  const [mx, my] = ecranVersRepere(v, versDiapo(ev.clientX, ev.clientY))
                  let best = pts[0]
                  let d = Infinity
                  for (const q of pts) {
                    const dd = Math.hypot(versPxX(q[0], r) - versPxX(mx, r), versPxY(q[1], r) - versPxY(my, r))
                    if (dd < d) {
                      d = dd
                      best = q
                    }
                  }
                  dernier = { ...c, pointM: [best[0], best[1]] }
                  annotations.remplacer(page, dernier)
                },
                () => {
                  if (dernier !== avant) annotations.noterModif(page, avant)
                },
              )
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <title>Glisser le point M sur la courbe</title>
          </circle>
        )
      })}
      {points.map((p) => (
        <circle
          key={p.id}
          className="poignee projection-interactif"
          cx={versPxX(p.x, r)}
          cy={versPxY(p.y, r)}
          r={rayon}
          onPointerDown={(e) =>
            glisser(e, p, (ev, x) => {
              const [mx, my] = xRepere(ev)
              return { ...x, x: Number(arrondir(mx, g.pasX).toFixed(10)), y: Number(arrondir(my, g.pasY).toFixed(10)) }
            })
          }
          onClick={(e) => e.stopPropagation()}
        >
          <title>{`Déplacer le point ${p.nom} (accroché aux nœuds de la grille)`}</title>
        </circle>
      ))}
    </svg>
  )
}
