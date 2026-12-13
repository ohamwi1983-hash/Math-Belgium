import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import type { ChapterContent } from '../../content/types'
import type { Diapo as DonneesDiapo } from '../../lib/projection/diapos'
import { MathInline } from '../Math'
import { normaliserSigneMoins } from '../../lib/normaliserSaisie'
import { clePageBlanche } from '../../lib/projection/annotations'
import type { ElementAnnotation, PageBlanche } from '../../lib/projection/annotations'
import {
  aideAjout2V,
  aideAjoutLoi,
  SORTES_CADRE,
  sorteCadreSuivante,
  aideAjoutStat,
  angleTriangleSuivant,
  AVEC_COLONNE,
  AVEC_LIGNE,
  evidenceSuivante,
  formeTriangleSuivante,
  FORMES_TRIANGLE,
  GROUPES_MENU,
  placerGauss,
  pointGauss,
  typeConnu,
  ajouterColonne,
  ajouterLigne,
  angleAccroche,
  basculerDerivee2,
  cadreCercle,
  cheminsSymbole,
  lireSymbole,
  nomSymbole,
  NOMS_ORIENTATION_STAT,
  SYMBOLES_VARIATION,
  tournerStat,
  COULEURS_TRIGO,
  disposer,
  estNouveau,
  GRADS_CERCLE,
  lireAngle,
  lireNombre,
  marquerVu,
  NOMS_TRIGO,
  NOUVEAUX_GABARITS,
  PAS_AXE,
  retirerColonneDE,
  retirerLigneDE,
  texteAngle,
  TIRETS_TRIGO,
  voirCercle,
  lireBorne,
  lireIntervalles,
  lireReglages,
  NOMS_GABARITS,
  NOMS_LIGNES_STAT,
  LIGNES_STAT,
  nouveauGabarit,
  peutAjouterColonne,
  peutAjouterLigne,
  reglagesComplets,
  retenirReglages,
  saisieVersLatex,
  texteCase,
  texteNombre,
  ajouterDroite,
  basculerRepli,
  changerResultatDroite,
  droitesDe,
  droitesSuperposees,
  rangsDroites,
  noeudsRepliables,
  retirerDroite,
  renduCaseCadre,
} from '../../lib/projection/gabarits'
import type { CaseGabarit, Disposition, EquationCercle, Forme, Gabarit, IntervalleDroite, OrientationStat, ReglagesGabarit, RenduCase, SymboleVariation, Trigo, TypeGabarit, VoirCercle } from '../../lib/projection/gabarits'
import type { Morceau } from '../../lib/projection/morceaux'
import { abonnerCopie, lireCopie, placerMorceau } from '../../lib/projection/morceaux'
import { instantaneDepuis, preparerHtml } from '../../lib/projection/instantane'
import type { InstantaneGenerateur } from '../../lib/projection/instantane'
import { transfoPage, versEcran, versPage } from '../../lib/projection/vue'
import type { Transfo } from '../../lib/projection/vue'
import { Diapo } from './Diapo'
import type { OutilsLocaux } from './BarreOutils'
import type { MagasinAnnotations } from './magasinAnnotations'
import { Pictogramme } from './Pictogrammes'
import { PictoBlanc } from './PictosEcranBlanc'
import { PageSymboles, useFamilleSymboles } from './PageSymboles'
import { EditeurCadre } from './EditeurCadre'
import { ContenuTexte } from './Posees'
import { insererSymbole } from '../../lib/projection/symboles'
import { formuleEnLatex } from '../../lib/projection/posees'
import type { Projection } from './useProjection'
import { panneauChoixPagesOuvert } from './ChoixPages'
import './ecran-blanc.css'

/**
 * Objets POSÉS sur une page blanche (planches P2 et P4 du 28/11/2026) : gabarits (tableau de signes, de variations,
 * arbre, Venn, droite graduée, tableau statistique, tableau de valeurs) et morceaux de diapo collés. Chacun est un
 * élément d'annotation de la page (données, jamais une image) : place, échelle, contenu des cases.
 * - Toucher un objet le sélectionne : cadre pointillé bleu, quatre poignées (agrandir, proportions gardées), petite
 *   barre au-dessus (Déplacer, + colonne, + ligne, retirer) ; le glisser le déplace ; toucher ailleurs le désélectionne.
 * - Toucher une case d'un gabarit = la remplir au petit clavier (ou au clavier de l'ordinateur) ; rendu KaTeX au fil de
 *   la frappe ; saisie jamais refusée ni effacée. Le stylo écrit par-dessus (canvas au-dessus de ce calque).
 * - La sélection et le clavier sont LOCAUX à la fenêtre ; le contenu est partagé (deux écrans), annulable, exporté.
 */

type SetOutils = (f: (o: OutilsLocaux) => OutilsLocaux) => void
type P = [number, number]

const nouvelId = (id: string) => `${id}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
const borne = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
const zoomDe = (t: Transfo) => Math.sqrt(t.zx * t.zy)
// Un gabarit d'un type inconnu (séance abîmée, version plus récente) est ignoré : jamais une erreur.
const estObjet = (e: ElementAnnotation): e is Gabarit | Morceau => (e.genre === 'gabarit' && typeConnu(e.type)) || e.genre === 'morceau'

/** Demande de sélection d'un objet qui vient d'être posé (menu Gabarit, Coller) : écoutée par le calque de la page. */
export function selectionnerObjet(id: string) {
  window.setTimeout(() => window.dispatchEvent(new CustomEvent('projection:selectionner', { detail: id })), 0)
}

/** Suivi d'un glisser au pointeur (fenêtre entière) ; le clic qui suit le relâchement n'est pas « diapo suivante ». */
export function suivrePointeur(e: React.PointerEvent, bouger: (ev: PointerEvent) => void, fin: (ev: PointerEvent) => void) {
  const pid = e.pointerId
  const surBouger = (ev: PointerEvent) => {
    if (ev.pointerId !== pid) return
    ev.preventDefault()
    bouger(ev)
  }
  const surFin = (ev: PointerEvent) => {
    if (ev.pointerId !== pid) return
    window.removeEventListener('pointermove', surBouger)
    window.removeEventListener('pointerup', surFin)
    window.removeEventListener('pointercancel', surFin)
    fin(ev)
    const avaler = (c: MouseEvent) => c.stopPropagation()
    window.addEventListener('click', avaler, { capture: true, once: true })
    window.setTimeout(() => window.removeEventListener('click', avaler, true), 0)
  }
  window.addEventListener('pointermove', surBouger, { passive: false })
  window.addEventListener('pointerup', surFin)
  window.addEventListener('pointercancel', surFin)
}

// ---------- dessin d'un gabarit (écran et export) ----------

function DessinForme({ f }: { f: Forme }) {
  switch (f.f) {
    case 'ligne':
      return <line x1={f.x1} y1={f.y1} x2={f.x2} y2={f.y2} stroke={f.couleur ?? '#33434f'} strokeWidth={f.ep ?? 2} strokeDasharray={f.tirets ?? (f.pointille ? '6 5' : undefined)} strokeLinecap={f.rond ? 'round' : f.tirets ? 'butt' : 'square'} />
    case 'rect':
      return <rect x={f.x} y={f.y} width={f.w} height={f.h} rx={f.rx} fill={f.fond ?? 'none'} fillOpacity={f.opacite} stroke={f.bord ?? 'none'} strokeWidth={f.ep} />
    case 'cercle':
      return <circle cx={f.cx} cy={f.cy} r={f.r} fill={f.fond ?? 'none'} stroke={f.bord} strokeWidth={f.ep ?? 2} />
    case 'chemin':
      return <path d={f.d} fill={f.fond ?? 'none'} stroke={f.bord ?? 'none'} strokeWidth={f.ep} strokeDasharray={f.tirets} strokeLinejoin={f.rond ? 'round' : 'miter'} strokeLinecap={f.rond ? 'round' : undefined} />
    case 'texte':
      return (
        <text x={f.x} y={f.y} fontSize={f.taille} fill={f.couleur ?? '#33434f'} fontWeight={f.gras ? 700 : 400} textAnchor={f.ancre ?? 'start'} className={f.police === 'mono' ? 'gabarit-mono' : f.police === 'sans' ? 'gabarit-sans' : 'gabarit-serif'}>
          {f.t}
        </text>
      )
  }
}

/**
 * Symbole de concavité dessiné (∪, ∩, quatre flèches courbées : `cheminsSymbole`), en `em` de la case : trait épais à
 * bouts ronds, `currentColor` ; même rendu à l'écran, dans l'aperçu du menu et à l'export (PowerPoint / PDF : le SVG
 * est rastérisé avec la page). Un signe tapé devant (« + ∪ ») reste en KaTeX.
 */
export function SymboleCase({ signe, s, taille }: { signe?: '' | '+' | '-'; s: SymboleVariation; taille?: string }) {
  const { trait, pointe, inflexion } = cheminsSymbole(s)
  const fleche = !!pointe
  const t = taille ?? (fleche ? '1.35em' : '1.05em')
  return (
    <span className="gabarit-symbole">
      {signe && <MathInline tex={signe} />}
      <svg className={`symbole-variation symbole--${s}`} viewBox="0 0 48 48" style={{ width: t, height: t }} role="img" aria-label={nomSymbole(s)}>
        <path d={trait} fill="none" stroke="currentColor" strokeWidth={fleche ? 4.6 : 5} strokeLinecap="round" strokeLinejoin="round" />
        {pointe && <path d={pointe} fill="currentColor" stroke="currentColor" strokeWidth={1.2} strokeLinejoin="round" />}
        {/* Flèche en S : petit rond creux au point d'inflexion (changement de courbure). */}
        {inflexion && <circle cx={inflexion[0]} cy={inflexion[1]} r={4.6} fill="#fff" stroke="currentColor" strokeWidth={2.4} />}
      </svg>
    </span>
  )
}

/** Pictogramme « Tourner le tableau » : petit tableau et flèche en quart de tour. */
function PictoTourner({ taille }: { taille: number }) {
  return (
    <svg width={taille} height={taille} viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="11" width="10" height="10" rx="1" />
      <path d="M3 16h10M8 11v10" />
      <path d="M14 4a7 7 0 0 1 7 7" />
      <path d="M18.5 9.5 21 11.5l2-2.6" />
    </svg>
  )
}

/**
 * Gabarit dessiné à l'échelle 1 (traits en SVG, cases en KaTeX). `exporter` : sans hachures ni case active.
 * Case `inerte` (étiquette, valeur calculée) : pas de `data-case` (pas de clavier) ; `calcule` : gris italique + « calculé ».
 * `poignee` : taille (px à l'échelle 1) des poignées à glisser (point M du cercle) — au moins 44 px réels.
 */
export function DessinGabarit({ g, d, active, exporter = false, poignee = 60 }: { g: Gabarit; d: Disposition; active?: string | null; exporter?: boolean; poignee?: number }) {
  return (
    <div className={`gabarit gabarit--${g.type}`} style={{ width: d.w, height: d.h }} data-export={exporter ? '' : undefined}>
      <svg width={d.w} height={d.h} viewBox={`0 0 ${d.w} ${d.h}`} className="gabarit-svg" aria-hidden="true">
        {d.formes.map((f, i) => (
          <DessinForme key={i} f={f} />
        ))}
      </svg>
      {d.cases.map((c) => {
        // Cadre du cours écrit avec son éditeur de texte (13/12/2026) : phrase ou formule, comme l'outil « Texte » ;
        // sinon (cadres d'avant, case jamais retouchée) le rendu d'avant, à l'identique.
        const rendu = c.latex === undefined ? renduCaseCadre(g, c.id) : null
        const saisie = texteCase(g, c)
        const latex = rendu ? '' : (c.latex ?? saisieVersLatex(saisie))
        // Symbole de concavité (∪, ∩, flèche courbée) : DESSINÉ (SVG), jamais une lettre KaTeX trop fine de loin.
        const sym = c.latex === undefined && !rendu ? lireSymbole(saisie) : null
        const vide = rendu ? !saisie.trim() : !latex
        const classes = [
          'gabarit-case',
          vide ? 'vide' : '',
          !exporter && vide && c.hachuree ? 'hachuree' : '',
          vide && c.pointillee ? 'pointillee' : '',
          !vide && c.fond ? 'fond' : '',
          c.inerte ? 'inerte' : '',
          c.calcule ? 'calcule' : '',
          !exporter && active === c.id ? 'active' : '',
          c.gauche ? 'gauche' : '',
          rendu && !vide ? `texte-${rendu}` : '',
        ]
          .filter(Boolean)
          .join(' ')
        return (
          <div
            key={c.id}
            className={classes}
            data-case={c.inerte ? undefined : c.id}
            data-etiquette={c.inerte ? c.id : undefined}
            data-tex={(rendu === 'formule' ? formuleEnLatex(saisie) : latex) || undefined}
            data-rendu={rendu ?? undefined}
            data-symbole={sym?.s}
            style={{ left: c.x, top: c.y, width: c.w, height: c.h, fontSize: c.taille ?? 30, color: c.couleur, background: c.teinte }}
            title={exporter || c.inerte ? undefined : c.nom}
          >
            {rendu ? !vide && <ContenuTexte t={{ saisie, formule: rendu === 'formule' }} /> : sym ? <SymboleCase signe={sym.signe} s={sym.s} /> : latex && <MathInline tex={latex} />}
            {c.calcule && (
              <span className="gabarit-calcule" aria-hidden="true">
                calculé
              </span>
            )}
          </div>
        )
      })}
      {!exporter &&
        d.poignees?.map((p) => (
          <span
            key={p.id}
            className="gabarit-poignee"
            data-poignee={p.id}
            role="slider"
            aria-label={p.nom}
            aria-valuetext={p.nom}
            title="Glisser le point M sur le cercle"
            style={{ left: p.x - poignee / 2, top: p.y - poignee / 2, width: poignee, height: poignee }}
          />
        ))}
    </div>
  )
}


/**
 * Instantané d'une zone du générateur projeté (02/12/2026) : HTML figé et NETTOYÉ à chaque affichage (`preparerHtml` :
 * balises, attributs et styles autorisés seulement), agrandi à la taille `w` × `h` (px de la scène) — texte, formules
 * KaTeX et figures SVG restent nets. La remise à zéro `.instantane` (ecran-blanc.css) l'isole des styles de la page.
 */
export function DessinInstantane({ inst, w, h }: { inst: InstantaneGenerateur; w: number; h: number }) {
  const html = useMemo(() => preparerHtml(inst.html), [inst.html])
  return (
    <div
      className="instantane"
      style={{ width: inst.w, height: inst.h, transform: `scale(${w / inst.w}, ${h / inst.h})`, ...(inst.fond ? { background: inst.fond } : {}) }}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}

/** Morceau de diapo redessiné depuis sa diapo d'origine (net à tout agrandissement), découpé au cadre ou au lasso ; morceau
 * du générateur : son instantané figé. */
export function DessinMorceau({ m, diapos, chapter }: { m: Morceau; diapos: DonneesDiapo[]; chapter: ChapterContent }) {
  const d = diapos.find((x) => x.cle === m.source)
  const { x, y, w, h } = m.cadre
  const clip = m.lasso && m.lasso.length > 2 ? `polygon(${m.lasso.map(([a, b]) => `${a}px ${b}px`).join(', ')})` : undefined
  if (m.generateur !== undefined) {
    const inst = instantaneDepuis(m.generateur)
    return (
      <div className="morceau morceau-generateur" style={{ width: w, height: h, clipPath: clip }} role="img" aria-label={inst ? `Énoncé copié du générateur : ${inst.texte}` : 'Morceau du générateur illisible'}>
        {inst ? <DessinInstantane inst={inst} w={w} h={h} /> : <p className="morceau-absent">Morceau du générateur illisible</p>}
      </div>
    )
  }
  return (
    <div className="morceau" style={{ width: w, height: h, clipPath: clip }}>
      {d ? (
        <div className="morceau-diapo" style={{ left: -x, top: -y }}>
          <Diapo diapo={d} chapter={chapter} pas={m.pas} mode="vignette" />
        </div>
      ) : (
        <p className="morceau-absent">Morceau d’une diapo absente de cette projection</p>
      )}
    </div>
  )
}

/** Objets d'une page blanche pour l'export (fond de la page : sous le surligneur et le stylo). */
export function ObjetsExport({ elements, page, diapos, chapter }: { elements: ElementAnnotation[]; page: PageBlanche; diapos: DonneesDiapo[]; chapter: ChapterContent }) {
  const t = transfoPage(page)
  const z = zoomDe(t)
  return (
    <>
      {elements.filter(estObjet).map((o) => {
        const [sx, sy] = versEcran(t, [o.x, o.y])
        const kz = o.k * z
        if (o.genre === 'gabarit') {
          const g = { ...o, r: reglagesComplets(o.r), cases: o.cases ?? {} }
          const d = disposer(g)
          return (
            <div key={o.id} className="objet-pose" style={{ left: sx, top: sy, width: d.w * kz, height: d.h * kz }}>
              <div className="objet-contenu" style={{ width: d.w, height: d.h, transform: `scale(${kz})` }}>
                <DessinGabarit g={g} d={d} exporter />
              </div>
            </div>
          )
        }
        return (
          <div key={o.id} className="objet-pose" style={{ left: sx, top: sy, width: o.cadre.w * kz, height: o.cadre.h * kz }}>
            <div className="objet-contenu" style={{ width: o.cadre.w, height: o.cadre.h, transform: `scale(${kz})` }}>
              <DessinMorceau m={o} diapos={diapos} chapter={chapter} />
            </div>
          </div>
        )
      })}
    </>
  )
}

export const aDesObjets = (elements: ElementAnnotation[]) => elements.some(estObjet)

// ---------- calque interactif de la page blanche ----------

type Touche = { t: string; latex?: string; sym?: SymboleVariation; action?: 'insere' | 'remplace' | 'efface' | 'precedente' | 'suivante' | 'ok'; signe?: boolean; large?: boolean; nom: string }

/** Rangées ajoutées au petit clavier, pour le tableau de variations seulement (retours du 02/12/2026) : ∪, ∩, les
 * quatre flèches courbées et les quatre flèches en S (changement de courbure) REMPLACENT le contenu (comme ↗ ↘) ;
 * « P.I. » (point d'inflexion) s'ajoute à ce qui est tapé. */
const TOUCHES_VARIATIONS: Touche[] = SYMBOLES_VARIATION.map((x): Touche => ({ t: x.texte, sym: x.s, action: 'remplace', signe: true, nom: x.nom }))
const TOUCHE_PI: Touche = { t: ' P.I.', latex: '\\text{P.I.}', nom: 'point d’inflexion (P.I.)' }

/** Rangée ajoutée au petit clavier du triangle annoté, du plan de Gauss, de la loi de X et du tableau libre (lot 1 du
 * 11/12/2026) : degré, racine, π, i, carré, α β γ, cos, sin — tout s'AJOUTE à ce qui est tapé (`saisieVersLatex` les lit). */
const TOUCHES_MATHS: Touche[] = [
  { t: '°', nom: 'degré' },
  { t: '√', latex: '\\sqrt{\\phantom{x}}', nom: 'racine carrée' },
  { t: 'π', latex: '\\pi', nom: 'pi' },
  { t: 'i', latex: 'i', nom: 'i (nombre imaginaire)' },
  { t: '²', latex: '\\square^2', nom: 'au carré' },
  { t: 'α', latex: '\\alpha', nom: 'alpha' },
  { t: 'β', latex: '\\beta', nom: 'bêta' },
  { t: 'γ', latex: '\\gamma', nom: 'gamma' },
  { t: 'cos ', latex: '\\cos', nom: 'cosinus' },
  { t: 'sin ', latex: '\\sin', nom: 'sinus' },
]
/** Rangée du petit clavier des droites superposées (lot 3 du 11/12/2026) : nom d'une condition (« x ≥ 2 et x < 5 »). */
const TOUCHES_CONDITIONS: Touche[] = [
  { t: ' < ', latex: '<', nom: 'strictement plus petit' },
  { t: ' > ', latex: '>', nom: 'strictement plus grand' },
  { t: ' ≤ ', latex: '\\leq', nom: 'plus petit ou égal' },
  { t: ' ≥ ', latex: '\\geq', nom: 'plus grand ou égal' },
  { t: ' = ', latex: '=', nom: 'égal' },
  { t: ' ≠ ', latex: '\\neq', nom: 'différent' },
  { t: ' et ', nom: 'et' },
  { t: ' ou ', nom: 'ou' },
  { t: ' ∩ ', latex: '\\cap', nom: 'intersection' },
  { t: ' ∪ ', latex: '\\cup', nom: 'réunion' },
]
/** Rangée du petit clavier de l'arbre et du Venn (lot 3) : notations du cours de probabilités (P(A), P(B|A), P(A ∩ B)…). */
const TOUCHES_PROBAS: Touche[] = [
  { t: 'P(', latex: 'P(', nom: 'P( (probabilité de)' },
  { t: ')', nom: 'parenthèse fermante' },
  { t: '|', latex: '|', nom: 'sachant (barre verticale)' },
  { t: ' ∩ ', latex: '\\cap', nom: 'intersection' },
  { t: ' ∪ ', latex: '\\cup', nom: 'réunion' },
  { t: ' × ', latex: '\\times', nom: 'fois' },
  { t: ' = ', latex: '=', nom: 'égal' },
  { t: 'Ω', latex: '\\Omega', nom: 'oméga (univers)' },
  { t: 'non ', nom: 'non (événement contraire)' },
  { t: '%', nom: 'pour cent' },
]
/** Rangée ajoutée au petit clavier selon le gabarit (null = trois rangées). */
export type RangeeClavier = 'variations' | 'maths' | 'conditions' | 'probas' | null
export const rangeeClavier = (t: TypeGabarit | undefined): RangeeClavier =>
  t === 'variations'
    ? 'variations'
    : t === 'triangle' || t === 'gauss' || t === 'loi' || t === 'libre' || t === 'deuxVariables' || t === 'composition' || t === 'solutions'
      ? 'maths'
      : t === 'droite'
        ? 'conditions'
        : t === 'arbre' || t === 'venn'
          ? 'probas'
          : null

/** Clavier du tableau de variations : quatre rangées seulement (il tient encore sous un tableau, même en 870 × 400) —
 * « P.I. » et un « OK » d'une seule case au bout de la troisième rangée, les dix symboles dans la quatrième. */
const touchesDe = (rangee: RangeeClavier): Touche[] =>
  rangee === 'variations'
    ? [...TOUCHES.filter((k) => k.action !== 'ok'), TOUCHE_PI, ...TOUCHES.filter((k) => k.action === 'ok').map((k) => ({ ...k, t: 'OK', large: false })), ...TOUCHES_VARIATIONS]
    : rangee === 'maths'
      ? [...TOUCHES, ...TOUCHES_MATHS]
      : rangee === 'conditions'
        ? [...TOUCHES, ...TOUCHES_CONDITIONS]
        : rangee === 'probas'
          ? [...TOUCHES, ...TOUCHES_PROBAS]
          : TOUCHES

const TOUCHES: Touche[] = [
  // Trois rangées de dix (clavier bas : il tient sous un tableau de signes posé en haut de la page).
  { t: '7', nom: '7' },
  { t: '8', nom: '8' },
  { t: '9', nom: '9' },
  { t: 'x', latex: 'x', nom: 'x' },
  { t: '/', latex: '\\tfrac{a}{b}', nom: 'fraction' },
  { t: ',', nom: 'virgule' },
  { t: '−', nom: 'moins' },
  { t: '+', nom: 'plus' },
  { t: '+∞', latex: '+\\infty', action: 'remplace', nom: 'plus l’infini' },
  { t: '−∞', latex: '-\\infty', action: 'remplace', nom: 'moins l’infini' },
  { t: '4', nom: '4' },
  { t: '5', nom: '5' },
  { t: '6', nom: '6' },
  { t: '0', nom: '0' },
  { t: '+', latex: '+', action: 'remplace', signe: true, nom: 'signe plus' },
  { t: '−', latex: '-', action: 'remplace', signe: true, nom: 'signe moins' },
  { t: '0', latex: '0', action: 'remplace', signe: true, nom: 'zéro' },
  { t: '‖', latex: '\\|', action: 'remplace', signe: true, nom: 'double barre (valeur interdite)' },
  { t: '↗', latex: '\\nearrow', action: 'remplace', signe: true, nom: 'croissante' },
  { t: '↘', latex: '\\searrow', action: 'remplace', signe: true, nom: 'décroissante' },
  { t: '1', nom: '1' },
  { t: '2', nom: '2' },
  { t: '3', nom: '3' },
  { t: '⌫', action: 'efface', nom: 'effacer le caractère' },
  { t: '← case', action: 'precedente', large: true, nom: 'case précédente' },
  { t: 'case →', action: 'suivante', large: true, nom: 'case suivante' },
  { t: 'OK ⏎', action: 'ok', large: true, nom: 'valider' },
]

/** Petit clavier d'une case : aperçu (champ libre jamais bloqué, seul `normaliserSigneMoins`), touches, case suivante. */
function ClavierCase({
  c,
  valeur,
  saisir,
  aller,
  fermer,
  focus,
  cible,
  pos,
  deplacer,
  rangee = null,
}: {
  /** Rangée ajoutée : tableau de variations (∪, ∩, flèches courbées et en S, P.I.) ou « maths » (°, √, π, i, α…). */
  rangee?: RangeeClavier
  /** Poignée : glisser le clavier ailleurs (il couvre une case qu'on veut voir). */
  deplacer: (e: React.PointerEvent) => void
  c: CaseGabarit
  valeur: string
  saisir: (t: string) => void
  aller: (delta: number) => void
  fermer: () => void
  focus: boolean
  cible: number
  pos: P
}) {
  const champ = useRef<HTMLInputElement>(null)
  const idChamp = useId()
  // Page « Symboles » (13/12/2026) : bascule « αβ… » / « 123 » ; la grille garde ses rangées (le clavier ne grandit pas).
  const [symboles, setSymboles] = useState(false)
  const [famille, setFamille] = useFamilleSymboles()
  useEffect(() => {
    if (focus && document.hasFocus()) champ.current?.focus({ preventScroll: true })
  }, [focus, c.id])
  const caret = (n: number) =>
    window.requestAnimationFrame(() => {
      const el = champ.current
      if (el && document.activeElement === el) el.setSelectionRange(n, n)
    })
  const appui = (k: Touche) => {
    const el = champ.current
    const a = el && document.activeElement === el ? (el.selectionStart ?? valeur.length) : valeur.length
    const b = el && document.activeElement === el ? (el.selectionEnd ?? valeur.length) : valeur.length
    switch (k.action) {
      case 'remplace':
        saisir(k.t)
        caret(k.t.length)
        return
      case 'efface': {
        if (a !== b) {
          saisir(valeur.slice(0, a) + valeur.slice(b))
          caret(a)
        } else if (a > 0) {
          saisir(valeur.slice(0, a - 1) + valeur.slice(a))
          caret(a - 1)
        }
        return
      }
      case 'precedente':
        return aller(-1)
      case 'suivante':
        return aller(1)
      case 'ok':
        return fermer()
      default: {
        const t = k.t === '−' ? '-' : k.t
        saisir(valeur.slice(0, a) + t + valeur.slice(b))
        caret(a + t.length)
      }
    }
  }
  return (
    <div
      className="gabarit-clavier projection-interactif"
      data-objet=""
      role="group"
      aria-label={`Petit clavier : ${c.nom}`}
      style={{ left: pos[0], top: pos[1], ['--cible' as string]: `${cible}px` }}
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="clavier-apercu">
        <div className="clavier-ligne">
        <label className="sr-only" htmlFor={idChamp}>
          {c.nom}
        </label>
        <input
          ref={champ}
          id={idChamp}
          className="clavier-champ"
          type="text"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          value={valeur}
          onChange={(e) => saisir(normaliserSigneMoins(e.target.value))}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              fermer()
            } else if (e.key === 'Escape') {
              e.preventDefault()
              e.stopPropagation()
              fermer()
            } else if (e.key === 'Tab') {
              e.preventDefault()
              aller(e.shiftKey ? -1 : 1)
            }
          }}
        />
        <button
          type="button"
          className="clavier-bascule"
          aria-pressed={symboles}
          aria-label={symboles ? '123 : revenir aux touches habituelles' : 'αβ… : page Symboles'}
          title={symboles ? 'Revenir aux touches habituelles' : 'Symboles : fonctions, relations, ensembles, logique, lettres grecques, divers'}
          onPointerDown={(e) => e.preventDefault()}
          onClick={() => setSymboles((v) => !v)}
        >
          {symboles ? '123' : 'αβ…'}
        </button>
        <button type="button" className="clavier-poignee" aria-label="Déplacer le petit clavier (glisser)" title="Glisser pour déplacer le clavier" onPointerDown={deplacer}>
          <PictoBlanc nom="deplacer" taille={Math.round(cible * 0.45)} />
        </button>
        </div>
        <span className="clavier-case" aria-hidden="true">
          {c.nom}
        </span>
      </div>
      {symboles ? (
        <PageSymboles
          famille={famille}
          choisirFamille={setFamille}
          rangees={rangee ? 4 : 3}
          inserer={(sy) => {
            const el = champ.current
            const actif = !!el && document.activeElement === el
            const r = insererSymbole(valeur, actif ? (el.selectionStart ?? valeur.length) : valeur.length, actif ? (el.selectionEnd ?? valeur.length) : valeur.length, sy, 'case')
            saisir(r.valeur)
            caret(r.curseur)
          }}
          fin={TOUCHES_FIN_SYMBOLES.map((k, i) => touche(k, `f${i}`))}
        />
      ) : (
        <div className="clavier-touches">{touchesDe(rangee).map((k, i) => touche(k, String(i)))}</div>
      )}
    </div>
  )

  function touche(k: Touche, cle: string) {
    return (
      <button
        key={cle}
        type="button"
        className={`clavier-touche${k.signe ? ' signe' : ''}${k.large ? ' large' : ''}${k.action === 'ok' ? ' ok' : ''}`}
        aria-label={k.nom}
        title={k.nom}
        // Garder le focus (et le curseur) dans le champ : la touche n'est qu'un raccourci de frappe.
        onPointerDown={(e) => e.preventDefault()}
        onClick={() => appui(k)}
      >
        {k.sym ? <SymboleCase s={k.sym} taille={k.sym === 'convexe' || k.sym === 'concave' ? 'calc(var(--cible) * 0.5)' : 'calc(var(--cible) * 0.66)'} /> : k.latex ? <MathInline tex={k.latex} /> : k.t}
      </button>
    )
  }
}

/** Touches gardées au bout de la rangée des familles de la page « Symboles » d'un petit clavier. */
const TOUCHES_FIN_SYMBOLES: Touche[] = [
  { t: '⌫', action: 'efface', nom: 'effacer le caractère' },
  { t: '←', action: 'precedente', nom: 'case précédente' },
  { t: '→', action: 'suivante', nom: 'case suivante' },
  { t: 'OK', action: 'ok', nom: 'valider' },
]

/**
 * Éditeur de la droite graduée (sous le gabarit sélectionné) : intervalles, crochets, réunion / intersection, bornes.
 * Lot 3 (11/12/2026) : droites superposées — une rangée par droite (« Droite 1 », « Droite 2 »…, × pour la retirer),
 * « + droite » (au plus 3), dernière droite « ∩ » / « ∪ » (vide d'office : on y tape ce que la classe a trouvé).
 */
function EditeurDroite({
  g,
  modifier,
  changer,
  pos,
  cible,
  partie,
  fermer,
}: {
  g: Gabarit
  modifier: (g: Gabarit) => void
  changer: (g: Gabarit) => void
  pos: P
  cible: number
  /** Droites superposées : la rangée ouverte par son « ✎ » (droite i, dernière droite) ou la graduation. */
  partie?: number | 'resultat' | 'graduation'
  fermer?: () => void
}) {
  const superposees = droitesSuperposees({ r: reglagesComplets(g.r) })
  const r = reglagesComplets(g.r)
  const intervalles = g.intervalles ?? []
  const [graduation, setGraduation] = useState(false)
  const [textes, setTextes] = useState({ de: texteNombre(g.r.de), a: texteNombre(g.r.a), pas: texteNombre(g.r.pas) })
  const [erreurGrad, setErreurGrad] = useState<string | null>(null)
  const appliquerGraduation = (t = textes) => {
    const de = lireBorne(t.de)
    const a = lireBorne(t.a)
    const pas = lireBorne(t.pas)
    if (de === null || a === null || pas === null || !Number.isFinite(de) || !Number.isFinite(a) || !Number.isFinite(pas)) return setErreurGrad('Écrivez trois nombres.')
    if (a <= de) return setErreurGrad('« à » doit être plus grand que « de ».')
    if (pas <= 0) return setErreurGrad('Le pas doit être positif.')
    if ((a - de) / pas > 40) return setErreurGrad('Au plus 40 graduations : prenez un pas plus grand.')
    setErreurGrad(null)
    const r = reglagesComplets({ ...g.r, de, a, pas })
    modifier({ ...g, r })
    const actuels = lireReglages()
    retenirReglages(actuels.type, { ...actuels.r, de, a, pas })
  }
  const champ = (valeur: string, changer: (v: string) => void, nom: string, valider?: () => void) => (
    <input
      type="text"
      className="droite-champ"
      aria-label={nom}
      autoComplete="off"
      spellCheck={false}
      value={valeur}
      onChange={(e) => changer(normaliserSigneMoins(e.target.value))}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          e.preventDefault()
          valider?.()
        }
      }}
      onBlur={valider}
    />
  )
  /** Une rangée d'intervalles (droite 1 : noms d'avant ; droites 2, 3 et dernière droite : « … de la droite 2 »). */
  const rangee = (titre: string, liste: IntervalleDroite[], poser: (l: IntervalleDroite[]) => void, o: { suffixe: string; operateur: string; min: number; max: number; ajout: IntervalleDroite; fin?: React.ReactNode }) => (
    <div className="droite-rangee" key={titre}>
      <span className="droite-titre">{titre}</span>
      {liste.length === 0 && <span className="droite-vide">vide : à remplir par la classe</span>}
      {liste.map((it, i) => {
        const gInf = lireBorne(it.g) === -Infinity
        const dInf = lireBorne(it.d) === Infinity
        const maj = (p: Partial<IntervalleDroite>) => poser(liste.map((x, j) => (j === i ? { ...x, ...p } : x)))
        return (
          <span key={i} className="droite-intervalle">
            {i > 0 && <span className="droite-operateur">{o.operateur}</span>}
            <button
              type="button"
              className="droite-crochet"
              disabled={gInf}
              aria-label={it.gOuvert || gInf ? `Borne de gauche exclue${o.suffixe} : toucher pour la comprendre` : `Borne de gauche comprise${o.suffixe} : toucher pour l’exclure`}
              title={it.gOuvert || gInf ? 'Exclue (crochet tourné vers l’extérieur)' : 'Comprise (crochet tourné vers l’intérieur)'}
              onClick={() => maj({ gOuvert: !it.gOuvert })}
            >
              {it.gOuvert || gInf ? ']' : '['}
            </button>
            {champ(it.g, (v) => maj({ g: v }), `Borne de gauche de l’intervalle ${i + 1}${o.suffixe}`)}
            <span className="droite-pv">;</span>
            {champ(it.d, (v) => maj({ d: v }), `Borne de droite de l’intervalle ${i + 1}${o.suffixe}`)}
            <button
              type="button"
              className="droite-crochet"
              disabled={dInf}
              aria-label={it.dOuvert || dInf ? `Borne de droite exclue${o.suffixe} : toucher pour la comprendre` : `Borne de droite comprise${o.suffixe} : toucher pour l’exclure`}
              title={it.dOuvert || dInf ? 'Exclue (crochet tourné vers l’extérieur)' : 'Comprise (crochet tourné vers l’intérieur)'}
              onClick={() => maj({ dOuvert: !it.dOuvert })}
            >
              {it.dOuvert || dInf ? '[' : ']'}
            </button>
            {liste.length > o.min && (
              <button type="button" className="droite-bouton droite-retirer" aria-label={`Retirer l’intervalle ${i + 1}${o.suffixe}`} title="Retirer cet intervalle" onClick={() => poser(liste.filter((_, j) => j !== i))}>
                <Pictogramme nom="fermer" taille={16} />
              </button>
            )}
          </span>
        )
      })}
      {superposees && liste.length < o.max && (
        <button type="button" className="droite-bouton" aria-label={`Ajouter un intervalle${o.suffixe}`} onClick={() => poser([...liste, { ...o.ajout }])}>
          + intervalle
        </button>
      )}
      {o.fin}
    </div>
  )
  const conds = superposees ? droitesDe({ ...g, r }) : []
  const erreurs = superposees
    ? [...conds.map((c, i) => [i, lireIntervalles(c.intervalles).erreur] as const), ...(r.resultatDroite !== 'aucun' ? [['resultat', lireIntervalles(g.resultat ?? []).erreur] as const] : [])]
        .filter(([i, e]) => e && i === partie)
        .map(([i, e]) => `${i === 'resultat' ? 'Dernière droite' : `Droite ${(i as number) + 1}`} — ${e}`)
    : [lireIntervalles(intervalles).erreur].filter(Boolean)
  const operateurResultat = r.resultatDroite === 'intersection' ? '∩' : '∪'
  const choixCombinaison = (
    <span className="droite-choix" role="group" aria-label="Combiner les intervalles">
      {(
        [
          ['reunion', 'Réunion ∪'],
          ['intersection', 'Intersection ∩'],
        ] as const
      ).map(([v, l]) => (
        <button key={v} type="button" className="droite-bouton" aria-pressed={(g.combinaison ?? 'reunion') === v} onClick={() => modifier({ ...g, combinaison: v })}>
          {l}
        </button>
      ))}
    </span>
  )
  // Droites superposées : « Retirer la droite » et « OK » au bout de la rangée (éditeur d'une seule ligne : il cache peu).
  const actions = superposees ? (
    <>
      {typeof partie === 'number' && r.droitesNb > 1 && (
        <button type="button" className="droite-bouton" onClick={() => changer(retirerDroite({ ...g, r }, partie)!)}>
          Retirer la droite {partie + 1}
        </button>
      )}
      <button type="button" className="droite-bouton droite-ok" onClick={fermer}>
        OK
      </button>
    </>
  ) : null
  const lignesGraduation = (
    <div className="droite-rangee">
      <span className="droite-titre">de</span>
      {champ(textes.de, (v) => setTextes((t) => ({ ...t, de: v })), 'Première graduation', () => appliquerGraduation())}
      <span className="droite-titre">à</span>
      {champ(textes.a, (v) => setTextes((t) => ({ ...t, a: v })), 'Dernière graduation', () => appliquerGraduation())}
      <span className="droite-titre">pas</span>
      {champ(textes.pas, (v) => setTextes((t) => ({ ...t, pas: v })), 'Pas des graduations', () => appliquerGraduation())}
    </div>
  )
  return (
    <div
      className="droite-editeur projection-interactif"
      data-objet=""
      role="group"
      aria-label={superposees ? (partie === 'graduation' ? 'Graduation des droites' : partie === 'resultat' ? 'Intervalles de la dernière droite' : `Intervalles de la droite ${(partie as number) + 1}`) : 'Intervalles de la droite graduée'}
      style={{ left: pos[0], top: pos[1], ['--cible' as string]: `${cible}px` }}
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
    >
      {!superposees && (
        <>
          {rangee(`Intervalle${intervalles.length > 1 ? 's' : ''}`, intervalles, (l) => modifier({ ...g, intervalles: l }), { suffixe: '', operateur: g.combinaison === 'intersection' ? '∩' : '∪', min: 1, max: 3, ajout: { g: '4', d: '+∞', gOuvert: false, dOuvert: true } })}
          <div className="droite-rangee">
            {intervalles.length < 3 && (
              <button type="button" className="droite-bouton" onClick={() => modifier({ ...g, intervalles: [...intervalles, { g: '4', d: '+∞', gOuvert: false, dOuvert: true }] })}>
                + intervalle
              </button>
            )}
            {intervalles.length > 1 && choixCombinaison}
            <button type="button" className="droite-bouton" title="Une droite de plus, alignée sur la même graduation (une condition de plus)" onClick={() => changer(ajouterDroite({ ...g, r })!)}>
              + droite
            </button>
            <button type="button" className="droite-bouton" title="Dernière droite « ∩ » (ou « ∪ »), vide : la classe la remplit" onClick={() => changer(changerResultatDroite({ ...g, r }, 'intersection')!)}>
              + droite ∩ / ∪
            </button>
            <button type="button" className="droite-bouton" aria-expanded={graduation} onClick={() => setGraduation((x) => !x)}>
              de {texteNombre(g.r.de)} à {texteNombre(g.r.a)}, pas {texteNombre(g.r.pas)}
            </button>
          </div>
          {graduation && lignesGraduation}
        </>
      )}
      {superposees &&
        typeof partie === 'number' &&
        conds[partie] &&
        rangee(
          `Droite ${partie + 1}`,
          conds[partie].intervalles,
          (l) => {
            if (partie === 0) modifier({ ...g, intervalles: l })
            else {
              const autres = conds.slice(1).map((x) => x.intervalles)
              autres[partie - 1] = l
              modifier({ ...g, autresDroites: autres })
            }
          },
          {
            suffixe: partie === 0 ? '' : ` de la droite ${partie + 1}`,
            operateur: conds[partie].combinaison === 'intersection' ? '∩' : '∪',
            min: 1,
            max: partie === 0 ? 3 : 2,
            ajout: { g: '4', d: '+∞', gOuvert: false, dOuvert: true },
            fin: actions,
          },
        )}
      {superposees && partie === 0 && conds[0].intervalles.length > 1 && <div className="droite-rangee">{choixCombinaison}</div>}
      {superposees &&
        partie === 'resultat' &&
        r.resultatDroite !== 'aucun' &&
        rangee(`Dernière droite ${operateurResultat}`, g.resultat ?? [], (l) => modifier({ ...g, resultat: l }), { suffixe: ' de la dernière droite', operateur: '∪', min: 0, max: 3, ajout: { g: '', d: '', gOuvert: false, dOuvert: false }, fin: actions })}
      {superposees && partie === 'graduation' && (
        <div className="droite-rangee">
          {lignesGraduation}
          {actions}
        </div>
      )}
      {(erreurs.length > 0 || erreurGrad) && (
        <p className="droite-erreur" role="alert">
          {erreurs[0] ?? erreurGrad}
        </p>
      )}
    </div>
  )
}

const NOMS_TOTAUX = { calcules: 'calculés', verifier: 'vérifier', aucun: 'pas calculés' } as const
const AIDES_TOTAUX = {
  calcules: 'Écrits en gris, marqués « calculé ».',
  verifier: 'La classe tape le total : coche verte s’il est juste.',
  aucun: 'Cases vides, comme les autres gabarits.',
} as const

/** Champ libre d'un éditeur (jamais filtré : seul `normaliserSigneMoins`). */
function ChampLibre({ valeur, changer, nom, valider, large }: { valeur: string; changer: (v: string) => void; nom: string; valider?: () => void; large?: boolean }) {
  return (
    <input
      type="text"
      className={`droite-champ${large ? ' large' : ''}`}
      aria-label={nom}
      autoComplete="off"
      autoCorrect="off"
      autoCapitalize="off"
      spellCheck={false}
      value={valeur}
      onChange={(e) => changer(normaliserSigneMoins(e.target.value))}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          e.preventDefault()
          valider?.()
        }
      }}
      onBlur={valider}
    />
  )
}

/** Boîte à moustaches : axe gradué (de, à, pas) réglable après la pose ; saisie gardée, message clair. */
function EditeurAxe({ g, modifier, pos, cible }: { g: Gabarit; modifier: (g: Gabarit) => void; pos: P; cible: number }) {
  const [textes, setTextes] = useState({ de: texteNombre(g.r.axeDe), a: texteNombre(g.r.axeA), pas: texteNombre(g.r.axePas) })
  const [erreur, setErreur] = useState<string | null>(null)
  const appliquer = () => {
    const de = lireNombre(textes.de)
    const a = lireNombre(textes.a)
    const pas = lireNombre(textes.pas)
    if (de === null || a === null || pas === null) return setErreur('Écrivez trois nombres.')
    if (a <= de) return setErreur('« à » doit être plus grand que « de ».')
    if (pas <= 0) return setErreur('Le pas doit être positif.')
    if ((a - de) / pas > 40) return setErreur('Au plus 40 graduations : prenez un pas plus grand.')
    setErreur(null)
    if (de === g.r.axeDe && a === g.r.axeA && pas === g.r.axePas) return
    const r = reglagesComplets({ ...g.r, axeDe: de, axeA: a, axePas: pas })
    modifier({ ...g, r })
    const actuels = lireReglages()
    retenirReglages(actuels.type, { ...actuels.r, axeDe: de, axeA: a, axePas: pas })
  }
  return (
    <div
      className="droite-editeur projection-interactif"
      data-objet=""
      role="group"
      aria-label="Axe de la boîte à moustaches"
      style={{ left: pos[0], top: pos[1], ['--cible' as string]: `${cible}px` }}
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="droite-rangee">
        <span className="droite-titre">Axe de</span>
        <ChampLibre valeur={textes.de} changer={(v) => setTextes((t) => ({ ...t, de: v }))} nom="Première graduation de l’axe" valider={appliquer} />
        <span className="droite-titre">à</span>
        <ChampLibre valeur={textes.a} changer={(v) => setTextes((t) => ({ ...t, a: v }))} nom="Dernière graduation de l’axe" valider={appliquer} />
        <span className="droite-titre">pas</span>
        <ChampLibre valeur={textes.pas} changer={(v) => setTextes((t) => ({ ...t, pas: v }))} nom="Pas des graduations" valider={appliquer} />
        <button type="button" className="droite-bouton" onClick={appliquer}>
          Appliquer
        </button>
      </div>
      {erreur && (
        <p className="droite-erreur" role="alert">
          {erreur}
        </p>
      )}
    </div>
  )
}

/** Histogramme / bâtons (lot 2) : axe vertical de 0 à …, pas … ; saisie gardée, message clair. */
function EditeurAxeHisto({ g, modifier, pos, cible }: { g: Gabarit; modifier: (g: Gabarit) => void; pos: P; cible: number }) {
  const [textes, setTextes] = useState({ max: texteNombre(g.r.maxHisto), pas: texteNombre(g.r.pasHisto) })
  const [erreur, setErreur] = useState<string | null>(null)
  const appliquer = () => {
    const max = lireNombre(textes.max)
    const pas = lireNombre(textes.pas)
    if (max === null || pas === null) return setErreur('Écrivez deux nombres.')
    if (max <= 0 || pas <= 0) return setErreur('Le haut de l’axe et le pas doivent être positifs.')
    if (max / pas > 40) return setErreur('Au plus 40 graduations : prenez un pas plus grand.')
    if (max / pas < 1) return setErreur('Le pas doit être plus petit que le haut de l’axe.')
    setErreur(null)
    if (max === g.r.maxHisto && pas === g.r.pasHisto) return
    modifier({ ...g, r: reglagesComplets({ ...g.r, maxHisto: max, pasHisto: pas }) })
    const actuels = lireReglages()
    retenirReglages(actuels.type, { ...actuels.r, maxHisto: max, pasHisto: pas })
  }
  return (
    <div
      className="droite-editeur projection-interactif"
      data-objet=""
      role="group"
      aria-label="Axe vertical de l’histogramme"
      style={{ left: pos[0], top: pos[1], ['--cible' as string]: `${cible}px` }}
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="droite-rangee">
        <span className="droite-titre">Axe vertical de 0 à</span>
        <ChampLibre valeur={textes.max} changer={(v) => setTextes((t) => ({ ...t, max: v }))} nom="Haut de l’axe vertical" valider={appliquer} />
        <span className="droite-titre">pas</span>
        <ChampLibre valeur={textes.pas} changer={(v) => setTextes((t) => ({ ...t, pas: v }))} nom="Pas des graduations de l’axe vertical" valider={appliquer} />
        <button type="button" className="droite-bouton" onClick={appliquer}>
          Appliquer
        </button>
      </div>
      {erreur && (
        <p className="droite-erreur" role="alert">
          {erreur}
        </p>
      )}
    </div>
  )
}

/** Petit trait d'exemple d'une ligne trigonométrique (même couleur, même trait que sur le cercle). */
function TraitTrigo({ k }: { k: Trigo }) {
  return (
    <svg className="cercle-trait" viewBox="0 0 44 12" aria-hidden="true">
      <line x1="3" y1="6" x2="41" y2="6" stroke={COULEURS_TRIGO[k]} strokeWidth="5" strokeDasharray={TIRETS_TRIGO[k] ? TIRETS_TRIGO[k]!.split(' ').map((x) => Number(x) * 0.5).join(' ') : undefined} strokeLinecap={k === 'cot' ? 'round' : 'butt'} />
    </svg>
  )
}

/**
 * Cercle trigonométrique : panneau à côté du cercle sélectionné — angle tapé (degrés ; radians seulement en 5e / 6e),
 * graduations, quatre lignes (cosinus, sinus, tangente, cotangente : couleur ET trait), angle associé, valeurs exactes.
 */
function EditeurCercle({ g, modifier, engager, pos, cible, radiansPermis, solutions = false }: { g: Gabarit; modifier: (g: Gabarit) => void; engager: () => void; pos: P; cible: number; radiansPermis: boolean; solutions?: boolean }) {
  const unite = g.unite ?? 'deg'
  const voir = voirCercle(g)
  const texte = g.angle ?? ''
  const lisible = !texte.trim() || lireAngle(texte, unite) !== null
  const maj = (n: Gabarit) => {
    engager()
    modifier(n)
    engager()
  }
  /** Tangente / cotangente : le cadre grandit ; le centre du cercle reste en place, mais le cercle est réduit s'il le
   * faut et gardé dans la page (sous la petite barre) ; décocher le fait regrandir jusqu'à la taille d'avant. */
  const cocher = (k: keyof VoirCercle, v: boolean) => {
    const nv = { ...voir, [k]: v }
    const a = cadreCercle(g)
    const b = cadreCercle({ voir: nv })
    if (b.w === a.w && b.h === a.h) return maj({ ...g, voir: nv })
    // Échelle voulue : celle du professeur avant une réduction automatique (décocher fait regrandir le cercle).
    const voulu = g.kVoulu !== undefined && g.kAuto === g.k ? g.kVoulu : g.k
    const k2 = Math.round(Math.min(voulu, 1240 / b.w, 586 / b.h) * 1000) / 1000
    const [mx, my] = [g.x + (a.w / 2) * g.k, g.y + (a.h / 2) * g.k]
    const x = Math.round(Math.max(4, Math.min(1276 - b.w * k2, mx - (b.w / 2) * k2)))
    // Jamais sous la barre du bas (≈ 60 px).
    const y = Math.round(Math.max(70, Math.min(656 - b.h * k2, my - (b.h / 2) * k2)))
    maj({ ...g, voir: nv, k: k2, x, y, kVoulu: k2 < voulu ? voulu : undefined, kAuto: k2 < voulu ? k2 : undefined })
  }

  const coche = (k: keyof VoirCercle, contenu: React.ReactNode) => (
    <label key={k} className="cercle-coche">
      <input type="checkbox" checked={voir[k]} onChange={(e) => cocher(k, e.target.checked)} />
      {contenu}
    </label>
  )
  return (
    <div
      className="droite-editeur cercle-editeur projection-interactif"
      data-objet=""
      role="group"
      aria-label={solutions ? 'Solutions sur le cercle' : 'Cercle trigonométrique'}
      style={{ left: pos[0], top: pos[1], width: 9 * cible, ['--cible' as string]: `${cible}px` }}
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
    >
      <span className="droite-titre">{solutions ? 'Solutions sur le cercle' : 'Cercle trigonométrique'}</span>
      {solutions && (
        <div className="droite-rangee" role="group" aria-label="Équation">
          <span className="cercle-libelle">Équation</span>
          <span className="droite-choix">
            {(['sin', 'cos', 'tan'] as EquationCercle[]).map((v) => (
              <button
                key={v}
                type="button"
                className="droite-bouton"
                aria-pressed={g.r.equationCercle === v}
                aria-label={`${v} x = ${v} α`}
                onClick={() => {
                  if (g.r.equationCercle === v) return
                  maj({ ...g, r: reglagesComplets({ ...g.r, equationCercle: v }) })
                  const actuels = lireReglages()
                  retenirReglages(actuels.type, { ...actuels.r, equationCercle: v })
                }}
              >
                {v} x = {v} α
              </button>
            ))}
          </span>
        </div>
      )}
      <div className="droite-rangee">
        <span className="cercle-libelle">{solutions ? 'Angle α' : 'Angle'}</span>
        <ChampLibre large valeur={texte} changer={(v) => modifier({ ...g, angle: v })} nom={solutions ? (unite === 'deg' ? 'Angle α en degrés' : 'Angle α en radians (π s’écrit pi)') : unite === 'deg' ? 'Angle en degrés' : 'Angle en radians (π s’écrit pi)'} valider={engager} />
        {radiansPermis && (
          <span className="droite-choix" role="group" aria-label="Unité">
            {(
              [
                ['deg', 'degrés'],
                ['rad', 'radians'],
              ] as const
            ).map(([v, l]) => (
              <button
                key={v}
                type="button"
                className="droite-bouton"
                aria-pressed={unite === v}
                onClick={() => {
                  if (v === unite) return
                  const deg = lireAngle(texte, unite)
                  maj({ ...g, unite: v, angle: deg === null ? texte : texteAngle(deg, v) })
                }}
              >
                {l}
              </button>
            ))}
          </span>
        )}
      </div>
      {!lisible && (
        <p className="droite-erreur" role="alert">
          {unite === 'deg' ? 'Écrivez un angle en degrés (exemple : 150).' : 'Écrivez un angle en radians (exemple : 5π/6 ou 5pi/6).'}
        </p>
      )}
      <div className="droite-rangee" role="group" aria-label="Graduations du cercle">
        <span className="droite-titre">Graduations</span>
        {GRADS_CERCLE.map((x) => (
          <button
            key={x.v}
            type="button"
            className="droite-bouton"
            aria-pressed={g.r.gradCercle === x.v}
            onClick={() => {
              const r = reglagesComplets({ ...g.r, gradCercle: x.v })
              maj({ ...g, r })
              const actuels = lireReglages()
              retenirReglages(actuels.type, { ...actuels.r, gradCercle: x.v })
            }}
          >
            {x.nom}
          </button>
        ))}
      </div>
      {solutions ? (
        <p className="gabarit-aide">Le point α se glisse aussi. Le second point est placé (π − α, −α ou α + π) ; les solutions restent à écrire.</p>
      ) : (
        <>
          <div className="cercle-lignes" role="group" aria-label="Lignes trigonométriques">
            {(['cos', 'sin', 'tan', 'cot'] as Trigo[]).map((k) =>
              coche(
                k,
                <>
                  <TraitTrigo k={k} />
                  {NOMS_TRIGO[k]}
                </>,
              ),
            )}
          </div>
          {coche('associe', <>Angle associé (symétrique)</>)}
          {coche('exactes', <>Valeurs exactes dans les cases</>)}
        </>
      )}
    </div>
  )
}

/**
 * Plan de Gauss (lot 1 du 11/12/2026) : placer le point z à des coordonnées TAPÉES (un placement, jamais un calcul), axes de
 * −n à n, module / argument / conjugué montrés. Saisie jamais bloquée (seul `normaliserSigneMoins`), message si illisible.
 */
function EditeurGauss({ g, modifier, engager, pos, cible }: { g: Gabarit; modifier: (g: Gabarit) => void; engager: () => void; pos: P; cible: number }) {
  const z = pointGauss(g)
  const tape = !!(g.zRe ?? '').trim() || !!(g.zIm ?? '').trim()
  const maj = (n: Gabarit) => {
    engager()
    modifier(n)
    engager()
  }
  const regler = (p: Partial<ReglagesGabarit>) => {
    maj({ ...g, r: reglagesComplets({ ...g.r, ...p }) })
    const actuels = lireReglages()
    retenirReglages(actuels.type, { ...actuels.r, ...p })
  }
  const coche = (k: 'gaussModule' | 'gaussArgument' | 'gaussConjugue', nom: string) => (
    <label key={k} className="cercle-coche">
      <input type="checkbox" checked={g.r[k]} onChange={(e) => regler({ [k]: e.target.checked })} />
      {nom}
    </label>
  )
  return (
    <div
      className="droite-editeur cercle-editeur gauss-editeur projection-interactif"
      data-objet=""
      role="group"
      aria-label="Plan de Gauss : placer le point"
      style={{ left: pos[0], top: pos[1], width: 8.6 * cible, ['--cible' as string]: `${cible}px` }}
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
    >
      <span className="droite-titre">Placer le point</span>
      <div className="droite-rangee">
        <span className="cercle-libelle">Re</span>
        <ChampLibre valeur={g.zRe ?? ''} changer={(v) => modifier({ ...g, zRe: v })} nom="Partie réelle du point (abscisse)" valider={engager} />
        <span className="cercle-libelle">Im</span>
        <ChampLibre valeur={g.zIm ?? ''} changer={(v) => modifier({ ...g, zIm: v })} nom="Partie imaginaire du point (ordonnée)" valider={engager} />
      </div>
      {tape && z === null && (
        <p className="droite-erreur" role="alert">
          Écrivez deux nombres (exemple : 3 et −2) : le point se place dès qu’ils sont lisibles.
        </p>
      )}
      {z === 'dehors' && (
        <p className="droite-erreur" role="alert">
          Le point sort des axes (de −{g.r.gaussMax} à {g.r.gaussMax}) : agrandissez les axes.
        </p>
      )}
      <div className="droite-rangee">
        <span className="droite-titre">Axes de −{g.r.gaussMax} à {g.r.gaussMax}</span>
        <button type="button" className="droite-bouton" aria-label="Axes plus courts" disabled={g.r.gaussMax <= 2} onClick={() => regler({ gaussMax: g.r.gaussMax - 1 })}>
          −
        </button>
        <button type="button" className="droite-bouton" aria-label="Axes plus longs" disabled={g.r.gaussMax >= 10} onClick={() => regler({ gaussMax: g.r.gaussMax + 1 })}>
          +
        </button>
      </div>
      <div className="cercle-lignes" role="group" aria-label="Ce que montre le plan">
        {coche('gaussModule', 'module')}
        {coche('gaussArgument', 'argument')}
        {coche('gaussConjugue', 'conjugué z̄')}
      </div>
      <p className="gabarit-aide">Le point se glisse aussi (au demi-carreau). Module et argument : jamais calculés.</p>
    </div>
  )
}

/**
 * Calque des objets posés sur la page blanche affichée (gabarits, morceaux collés), SOUS les courbes, le surligneur et

 * le stylo (on écrit par-dessus) : le canvas du stylo, quand un outil est pris, reçoit les appuis à sa place.
 */
export function CalqueObjets({
  projection,
  annotations,
  page,
  blanche,
  outils,
  echelle,
  versDiapo,
}: {
  projection: Projection
  annotations: MagasinAnnotations
  page: string
  blanche: PageBlanche
  outils: OutilsLocaux
  echelle: number
  versDiapo: (cx: number, cy: number) => P
}) {
  const elements = annotations.pages.get(page) ?? []
  const objets = elements.filter(estObjet)
  const [sel, setSel] = useState<string | null>(null)
  const [caseActive, setCaseActive] = useState<string | null>(null)
  const [focusClavier, setFocusClavier] = useState(true)
  // Clavier déplacé à la main (poignée) : décalage gardé tant que l'objet reste sélectionné.
  const [decalage, setDecalage] = useState<P>([0, 0])
  // Tableau à double entrée : menu « Totaux » ; boîte à moustaches : éditeur de l'axe (sous la boîte).
  const [menuTotaux, setMenuTotaux] = useState(false)
  const [editeurAxe, setEditeurAxe] = useState(false)
  // Histogramme (lot 2) : éditeur de l'axe vertical (sous le graphique).
  const [editeurHisto, setEditeurHisto] = useState(false)
  // Plan de Gauss : éditeur « Placer le point » (ouvert d'office tant que le point n'est pas placé).
  const [editeurGauss, setEditeurGauss] = useState(false)
  // Droites superposées (lot 3) : rangée ouverte par son « ✎ » (droite i, dernière droite) ou la graduation.
  const [droiteEditee, setDroiteEditee] = useState<number | 'resultat' | 'graduation' | null>(null)
  // Radians : seulement pour un chapitre de 5e / 6e (jamais en 4e).
  const radiansPermis = projection.chapter.levelSlug !== '4e'
  const t = transfoPage(blanche)
  const z = zoomDe(t)
  const cible = Math.max(44, echelle > 0 ? 44 / echelle : 44)
  const pageRef = useRef(page)
  pageRef.current = page
  // État avant les modifications en cours de l'objet sélectionné (« Annuler » le remettra).
  const avant = useRef<ElementAnnotation | null>(null)
  const lire = useCallback((id: string | null) => (id ? (annotations.liste(pageRef.current).find((e) => e.id === id) ?? null) : null), [annotations])

  /** Les modifications en cours deviennent une étape d'annulation (une seule pour une saisie, un glisser…). */
  const engager = useCallback(() => {
    const a = avant.current
    if (!a) return
    const maintenant = lire(a.id)
    if (maintenant && JSON.stringify(maintenant) !== JSON.stringify(a)) annotations.noterModif(pageRef.current, a)
    avant.current = maintenant ? (JSON.parse(JSON.stringify(maintenant)) as ElementAnnotation) : null
  }, [annotations, lire])

  const choisir = useCallback(
    (id: string | null) => {
      engager()
      setSel(id)
      setCaseActive(null)
      setDecalage([0, 0])
      setMenuTotaux(false)
      setEditeurAxe(false)
      setEditeurHisto(false)
      setDroiteEditee(null)
      const el = lire(id)
      setEditeurGauss(!!el && el.genre === 'gabarit' && el.type === 'gauss' && !(el.zRe ?? '').trim() && !(el.zIm ?? '').trim())
      avant.current = el ? (JSON.parse(JSON.stringify(el)) as ElementAnnotation) : null
    },
    [engager, lire],
  )

  // Objet tout juste posé (menu Gabarit, Coller) : sélectionné.
  useEffect(() => {
    const f = (e: Event) => choisir((e as CustomEvent<string>).detail)
    window.addEventListener('projection:selectionner', f)
    return () => window.removeEventListener('projection:selectionner', f)
  }, [choisir])
  // Changement de page, stylo pris : plus rien de sélectionné.
  useEffect(() => () => engager(), [page, engager])
  useEffect(() => {
    setSel(null)
    setCaseActive(null)
    avant.current = null
  }, [page])
  useEffect(() => {
    if (outils.stylo && sel) choisir(null)
  }, [outils.stylo, sel, choisir])
  // Toucher ailleurs : désélectionne (il redevient un simple tableau).
  useEffect(() => {
    if (!sel) return
    const ailleurs = (e: PointerEvent) => {
      const cible = e.target as Element | null
      if (cible?.closest?.('[data-objet], .projection-barre, .projection-blanc-outils, .traceur-bande')) return
      choisir(null)
    }
    window.addEventListener('pointerdown', ailleurs, true)
    return () => window.removeEventListener('pointerdown', ailleurs, true)
  }, [sel, choisir])
  // Objet retiré (annuler, autre fenêtre) : la sélection tombe.
  const choisi = objets.find((o) => o.id === sel) ?? null
  useEffect(() => {
    if (sel && !choisi) {
      setSel(null)
      setCaseActive(null)
      avant.current = null
    }
  }, [sel, choisi])
  // Échap : ferme le clavier, puis désélectionne (avant les raccourcis de la projection).
  useEffect(() => {
    if (!sel) return
    const f = (e: KeyboardEvent) => {
      if (panneauChoixPagesOuvert()) return
      if (e.key !== 'Escape') return
      e.stopPropagation()
      e.preventDefault()
      if (caseActive) {
        engager()
        setCaseActive(null)
      } else choisir(null)
    }
    window.addEventListener('keydown', f, true)
    return () => window.removeEventListener('keydown', f, true)
  }, [sel, caseActive, engager, choisir])

  const modifier = (el: Gabarit | Morceau) => annotations.remplacer(pageRef.current, el)

  const surObjet = (e: React.PointerEvent, o: Gabarit | Morceau, sx: number, sy: number) => {
    if (outils.stylo || (e.pointerType === 'mouse' && e.button !== 0)) return
    e.stopPropagation()
    e.preventDefault()
    const idCase = (e.target as Element).closest?.('[data-case]')?.getAttribute('data-case') ?? null
    const idPoignee = (e.target as Element).closest?.('[data-poignee]')?.getAttribute('data-poignee') ?? null
    // Cercle trigonométrique : glisser le point M sur le cercle (accroché aux graduations).
    if (o.genre === 'gabarit' && (o.type === 'cercle' || o.type === 'solutions') && idPoignee) {
      if (sel !== o.id) choisir(o.id)
      else engager()
      setCaseActive(null)
      const g0 = { ...o, r: reglagesComplets(o.r), cases: o.cases ?? {} }
      const p0 = disposer(g0).poignees?.find((x) => x.id === idPoignee)
      if (!p0) return
      const kz = o.k * z
      suivrePointeur(
        e,
        (ev) => {
          const p = versDiapo(ev.clientX, ev.clientY)
          const deg = angleAccroche((p[0] - sx) / kz - p0.cx, (p[1] - sy) / kz - p0.cy, g0.r.gradCercle)
          const cur = lire(o.id)
          if (!cur || cur.genre !== 'gabarit') return
          const texte = texteAngle(deg, cur.unite ?? 'deg')
          if (texte !== cur.angle) modifier({ ...cur, angle: texte })
        },
        () => engager(),
      )
      return
    }
    // Plan de Gauss : glisser le point z (accroché au demi-carreau) — un placement, jamais un calcul.
    if (o.genre === 'gabarit' && o.type === 'gauss' && idPoignee) {
      if (sel !== o.id) choisir(o.id)
      else engager()
      setCaseActive(null)
      const g0 = { ...o, r: reglagesComplets(o.r), cases: o.cases ?? {} }
      const p0 = disposer(g0).poignees?.find((x) => x.id === idPoignee)
      if (!p0) return
      const kz = o.k * z
      suivrePointeur(
        e,
        (ev) => {
          const p = versDiapo(ev.clientX, ev.clientY)
          const cur = lire(o.id)
          if (!cur || cur.genre !== 'gabarit') return
          const n = placerGauss(g0, (p[0] - sx) / kz - p0.cx, (p[1] - sy) / kz - p0.cy)
          if (n.zRe !== cur.zRe || n.zIm !== cur.zIm) modifier({ ...cur, ...n })
        },
        () => engager(),
      )
      return
    }
    if (sel !== o.id) choisir(o.id)
    else engager()
    const depart = versDiapo(e.clientX, e.clientY)
    let bouge = false
    suivrePointeur(
      e,
      (ev) => {
        const p = versDiapo(ev.clientX, ev.clientY)
        if (!bouge && Math.hypot(p[0] - depart[0], p[1] - depart[1]) * Math.max(echelle, 0.01) < 5) return
        if (!bouge) setCaseActive(null)
        bouge = true
        const [x, y] = versPage(t, [Math.round(sx + p[0] - depart[0]), Math.round(sy + p[1] - depart[1])])
        modifier({ ...o, x, y })
      },
      () => {
        if (bouge) return engager()
        // Droite graduée : seules les droites superposées (lot 3) ont des cases (nom de chaque condition).
        if (o.genre === 'gabarit' && idCase) {
          // Au doigt, le petit clavier ne prend pas le focus (le clavier de la tablette couvrirait tout) — sauf le cadre du
          // cours (13/12/2026), qui s'écrit comme une zone de texte : le clavier de l'appareil DOIT s'ouvrir.
          setFocusClavier(e.pointerType !== 'touch' || o.type === 'cadre')
          setCaseActive(idCase)
        }
      },
    )
  }

  const surPoignee = (e: React.PointerEvent, o: Gabarit | Morceau, coin: P, boite: [number, number, number, number], w: number, h: number) => {
    e.stopPropagation()
    e.preventDefault()
    engager()
    const [bx, by, bw, bh] = boite
    // Coin opposé fixe ; l'objet grandit vers le coin tiré, proportions gardées.
    const ancre: P = [coin[0] ? bx : bx + bw, coin[1] ? by : by + bh]
    suivrePointeur(
      e,
      (ev) => {
        const p = versDiapo(ev.clientX, ev.clientY)
        const kz = borne(Math.max(Math.abs(p[0] - ancre[0]) / w, Math.abs(p[1] - ancre[1]) / h), 0.25, 4)
        const coinHG: P = [coin[0] ? ancre[0] : ancre[0] - w * kz, coin[1] ? ancre[1] : ancre[1] - h * kz]
        const [x, y] = versPage(t, [Math.round(coinHG[0]), Math.round(coinHG[1])])
        modifier({ ...o, x, y, k: Math.round((kz / z) * 1000) / 1000 })
      },
      () => engager(),
    )
  }

  const surDeplacer = (e: React.PointerEvent, o: Gabarit | Morceau, sx: number, sy: number) => {
    e.stopPropagation()
    e.preventDefault()
    engager()
    setCaseActive(null)
    const depart = versDiapo(e.clientX, e.clientY)
    suivrePointeur(
      e,
      (ev) => {
        const p = versDiapo(ev.clientX, ev.clientY)
        const [x, y] = versPage(t, [Math.round(sx + p[0] - depart[0]), Math.round(sy + p[1] - depart[1])])
        modifier({ ...o, x, y })
      },
      () => engager(),
    )
  }

  return (
    <div className="calque-objets" data-stylo={outils.stylo ? '' : undefined}>
      {objets.map((o) => {
        const [sx, sy] = versEcran(t, [o.x, o.y])
        const kz = o.k * z
        const g = o.genre === 'gabarit' ? { ...o, r: reglagesComplets(o.r), cases: o.cases ?? {} } : null
        const d = g ? disposer(g) : null
        const w = d ? d.w : (o as Morceau).cadre.w
        const h = d ? d.h : (o as Morceau).cadre.h
        return (
          <div
            key={o.id}
            className={`objet-pose projection-interactif${sel === o.id ? ' choisi' : ''}`}
            data-objet=""
            style={{ left: sx, top: sy, width: w * kz, height: h * kz }}
            aria-label={g ? `${NOMS_GABARITS[g.type]} (toucher une case pour la remplir)` : (o as Morceau).generateur ? 'Morceau du générateur collé' : 'Morceau de diapo collé'}
            onPointerDown={(e) => surObjet(e, o, sx, sy)}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="objet-contenu" style={{ width: w, height: h, transform: `scale(${kz})` }}>
              {g && d ? <DessinGabarit g={g} d={d} active={sel === o.id ? caseActive : null} poignee={Math.max(60, cible / Math.max(kz, 0.05))} /> : <DessinMorceau m={o as Morceau} diapos={projection.diapos} chapter={projection.chapter} />}
            </div>
          </div>
        )
      })}
      {/* Appel direct (pas un composant défini ici : il serait remonté à chaque rendu et le champ perdrait le focus). */}
      {choisi && chromeObjet(choisi)}
    </div>
  )

  function chromeObjet(o: Gabarit | Morceau) {
    const [sx, sy] = versEcran(t, [o.x, o.y])
    const kz = o.k * z
    const g = o.genre === 'gabarit' ? { ...o, r: reglagesComplets(o.r), cases: o.cases ?? {} } : null
    const d = g ? disposer(g) : null
    const w = d ? d.w : (o as Morceau).cadre.w
    const h = d ? d.h : (o as Morceau).cadre.h
    const boite: [number, number, number, number] = [sx, sy, w * kz, h * kz]
    const marge = 12
    const barreH = cible + 8
    // Petite barre au-dessus de l'objet, mais jamais sous la petite barre de l'écran blanc (≈ 64 px réels en haut) :
    // sinon dessous, sinon dans le haut de l'objet.
    const haut = 64 / Math.max(echelle, 0.3)
    const dessus = sy - marge - barreH - 6
    const dessous = sy + h * kz + marge + 6
    // Bas utile : au-dessus de la barre du bas (56 px RÉELS, donc plus de px logiques quand la scène est réduite).
    const bas = 716 - 60 / Math.max(echelle, 0.3)
    const barreY = dessus >= haut ? dessus : dessous + barreH <= bas ? dessous : Math.max(haut, sy + 4)
    const c = g && d && caseActive ? d.cases.find((x) => x.id === caseActive) : null
    // Clavier : sous l'objet s'il y a la place, sinon dessus, à droite, à gauche ; à défaut, le coin qui ne cache pas
    // la case touchée (et le moins possible de l'objet). Toujours dans la diapo.
    const wc = 10 * cible + 9 * 5 + 20
    // Tableau de variations (les dix symboles), triangle, Gauss, loi de X, tableau libre (°, √, π…) : une rangée de plus.
    // Cadre du cours : son éditeur de texte a la hauteur d'un clavier de quatre rangées.
    const rangees = rangeeClavier(g?.type) || g?.type === 'cadre' ? 4 : 3
    const hc = rangees * cible + (rangees - 1) * 5 + 20 + cible * 1.05 + 30
    const ob: [number, number, number, number] = [sx, sy, w * kz, h * kz]
    const cc: [number, number, number, number] | null = c ? [sx + c.x * kz, sy + c.y * kz, c.w * kz, c.h * kz] : null
    const recouvre = (p: P, b: [number, number, number, number]) => Math.max(0, Math.min(p[0] + wc, b[0] + b[2]) - Math.max(p[0], b[0])) * Math.max(0, Math.min(p[1] + hc, b[1] + b[3]) - Math.max(p[1], b[1]))
    // Jamais sous la barre du bas (si la hauteur le permet).
    // Ni sous la petite barre de l'écran blanc (en haut) tant que la hauteur le permet (retours du 02/12/2026).
    const dedans = (p: P): P => [borne(p[0], 4, 1276 - wc), borne(p[1], Math.max(4, Math.min(haut, bas - hc)), Math.max(4, bas - hc))]
    const essais: P[] = [
      [sx, sy + h * kz + 20],
      [sx, sy - hc - 20],
      [sx + w * kz + 20, sy],
      [sx - wc - 20, sy],
      [4, 716 - hc],
      [1276 - wc, 716 - hc],
      [1276 - wc, 4],
      [4, 4],
    ].map((p) => dedans(p as P))
    // À défaut d'une place libre : ne pas cacher la case touchée, puis le moins possible des AUTRES cases, puis de l'objet.
    const boitesCases: [number, number, number, number][] = d ? d.cases.map((x) => [sx + x.x * kz, sy + x.y * kz, x.w * kz, x.h * kz]) : []
    const cout = (p: P) => (cc ? recouvre(p, cc) : 0) * 1e6 + boitesCases.reduce((n, b) => n + recouvre(p, b), 0) * 100 + recouvre(p, ob)
    const pc: P = essais.find((p) => recouvre(p, ob) === 0) ?? [...essais].sort((p, q) => cout(p) - cout(q))[0]
    const ordre = d ? d.cases.filter((x) => !x.inerte).map((x) => x.id) : []
    /** Panneau posé à côté de l'objet (plan de Gauss) : à droite, à gauche, dessous ou dessus s'il y a la place, sinon là
     * où il cache le moins de cases à remplir (jamais sous la petite barre de l'écran blanc ni sous la barre du bas). */
    const placePanneau = (wp: number, hp: number): P => {
      const dans = (p: P): P => [borne(p[0], 4, Math.max(4, 1276 - wp)), borne(p[1], Math.min(haut, Math.max(4, bas - hp)), Math.max(4, bas - hp))]
      const recouvreP = (p: P, b: [number, number, number, number]) => Math.max(0, Math.min(p[0] + wp, b[0] + b[2]) - Math.max(p[0], b[0])) * Math.max(0, Math.min(p[1] + hp, b[1] + b[3]) - Math.max(p[1], b[1]))
      const essaisP: P[] = (
        [
          [sx + w * kz + 24, sy],
          [sx - 24 - wp, sy],
          [sx, sy + h * kz + marge + 10],
          [sx, sy - hp - 20],
          [1276 - wp, bas - hp],
          [1276 - wp, haut],
          [4, bas - hp],
        ] as P[]
      ).map(dans)
      const libre = essaisP.find((p) => recouvreP(p, ob) === 0)
      if (libre) return libre
      const coutP = (p: P) => boitesCases.reduce((n, b) => n + recouvreP(p, b), 0) * 100 + recouvreP(p, ob)
      return [...essaisP].sort((p, q) => coutP(p) - coutP(q))[0]
    }
    const changer = (n: Gabarit) => {
      engager()
      modifier(n)
      engager()
    }
    const de = g?.type === 'doubleEntree'
    // Tableau à double entrée : × pour retirer une ligne (à droite) ou une colonne (dessous ; dessus si la barre est dessous).
    const retraitsDE: { cle: string; nom: string; x: number; y: number; faire: () => Gabarit | null }[] =
      g && d && de
        ? [
            ...(g.r.lignesDE > 2
              ? Array.from({ length: g.r.lignesDE }, (_, i) => {
                  const c0 = d.cases.find((x) => x.id === `r${i}`)!
                  return { cle: `l${i}`, nom: `Retirer la ligne « ${texteCase(g, c0).replace(/_/g, '') || i + 1} »`, x: sx + w * kz + marge + 6, y: sy + (c0.y + c0.h / 2) * kz - cible / 2, faire: () => retirerLigneDE(g, i) }
                })
              : []),
            ...(g.r.colonnesDE > 2
              ? Array.from({ length: g.r.colonnesDE }, (_, j) => {
                  const c0 = d.cases.find((x) => x.id === `k${j}`)!
                  const dessousBarre = barreY > sy
                  return { cle: `c${j}`, nom: `Retirer la colonne « ${texteCase(g, c0).replace(/_/g, '') || j + 1} »`, x: sx + (c0.x + c0.w / 2) * kz - cible / 2, y: dessousBarre ? sy + 4 : sy + h * kz + marge + 6, faire: () => retirerColonneDE(g, j) }
                })
              : []),
          ]
        : []
    // Tableau de variations : × à droite de la ligne de f″ pour la retirer (ce qui y est tapé est gardé, caché).
    const c2 = g && d && g.type === 'variations' && g.r.derivee2 ? d.cases.find((x) => x.id === 'ld2') : undefined
    if (g && c2) retraitsDE.push({ cle: 'f2', nom: 'Retirer la ligne f″', x: Math.min(sx + w * kz + marge + 6, 1276 - cible), y: sy + (c2.y + c2.h / 2) * kz - cible / 2, faire: () => basculerDerivee2(g, false) })
    // Arbre (lot 3) : « − » / « + » à droite de chaque nœud intérieur pour replier / déplier ses branches (boutons locaux à la
    // fenêtre ; ce qui est replié est une donnée du gabarit : deux écrans, annuler, export).
    const replis: { cle: string; nom: string; x: number; y: number; replie: boolean; faire: () => Gabarit | null }[] =
      g && d && g.type === 'arbre'
        ? noeudsRepliables(g).flatMap(({ id, replie }) => {
            const c0 = d.cases.find((x) => x.id === `n${id}`)
            if (!c0) return []
            const nomN = texteCase(g, c0).trim() || id
            return [{ cle: id, nom: replie ? `Déplier les branches après « ${nomN} »` : `Replier les branches après « ${nomN} »`, x: sx + (c0.x + c0.w) * kz + 4, y: sy + (c0.y + c0.h / 2) * kz - cible / 2, replie, faire: () => basculerRepli(g, id) }]
          })
        : []
    // Droites superposées (lot 3) : « ✎ » au bout de chaque droite (à droite de l'objet s'il y a la place) — ouvre l'éditeur de
    // CETTE droite, une seule ligne posée juste dessous (la droite modifiée reste visible).
    const superposees = !!g && g.type === 'droite' && droitesSuperposees(g)
    const crayons: { cle: number | 'resultat'; nom: string; x: number; y: number }[] =
      g && superposees
        ? rangsDroites(g).map(({ cle, y }) => ({
            cle,
            nom: cle === 'resultat' ? 'Modifier les intervalles de la dernière droite' : `Modifier les intervalles de la droite ${cle + 1}`,
            x: sx + w * kz + 6 + cible <= 1276 ? sx + w * kz + 6 : sx + w * kz - cible - 4,
            y: sy + y * kz - cible / 2,
          }))
        : []
    const rangEdite = g && superposees && droiteEditee !== null && droiteEditee !== 'graduation' ? rangsDroites(g).find((x) => x.cle === droiteEditee) : undefined
    const hEditeur = 2 * (cible + 8) + 30
    const yEditeur = rangEdite ? sy + (rangEdite.y + 60) * kz : sy + h * kz + marge + 10
    // Petite barre : à gauche de l'objet ; droites superposées (lot 3) dont la barre tombe DANS l'objet (vue du professeur,
    // scène réduite) : décalée après la colonne des noms des conditions, qui restent à toucher.
    const barreDedans = !(dessus >= haut) && !(dessous + barreH <= bas)
    const barreX = superposees && barreDedans ? borne(sx + 224 * kz, 4, 1000) : borne(sx - marge, 4, de ? 400 : 1000)
    /** Poignée du petit clavier / de l'éditeur du cadre : le glisser ailleurs. */
    const deplacerClavier = (e: React.PointerEvent) => {
      e.stopPropagation()
      e.preventDefault()
      const depart = versDiapo(e.clientX, e.clientY)
      const d0 = decalage
      suivrePointeur(
        e,
        (ev) => {
          const p = versDiapo(ev.clientX, ev.clientY)
          setDecalage([d0[0] + p[0] - depart[0], d0[1] + p[1] - depart[1]])
        },
        () => undefined,
      )
    }
    const aller = (delta: number) => {
      if (!caseActive) return
      engager()
      const i = ordre.indexOf(caseActive)
      setCaseActive(ordre[(i + delta + ordre.length) % ordre.length])
    }
    return (
      <>
        <div className="objet-cadre" style={{ left: sx - marge, top: sy - marge, width: w * kz + 2 * marge, height: h * kz + 2 * marge, ['--cible' as string]: `${cible}px` }}>
          {(
            [
              [0, 0],
              [1, 0],
              [0, 1],
              [1, 1],
            ] as P[]
          ).map((coin) => (
            <span
              key={coin.join('')}
              className="objet-poignee projection-interactif"
              data-objet=""
              data-coin={coin.join('')}
              role="slider"
              aria-label="Agrandir ou réduire (proportions gardées)"
              aria-valuenow={Math.round(kz * 100)}
              title="Agrandir ou réduire"
              style={{ left: coin[0] ? '100%' : 0, top: coin[1] ? '100%' : 0, cursor: coin[0] === coin[1] ? 'nwse-resize' : 'nesw-resize' }}
              onPointerDown={(e) => surPoignee(e, o, coin, boite, w, h)}
              onClick={(e) => e.stopPropagation()}
            />
          ))}
        </div>
        <div
          className="objet-barre projection-interactif"
          data-objet=""
          role="toolbar"
          aria-label={g ? NOMS_GABARITS[g.type] : 'Morceau collé'}
          style={{ left: barreX, top: barreY, maxWidth: 1272 - barreX, ['--cible' as string]: `${cible}px` }}
          onClick={(e) => e.stopPropagation()}
        >
          <button type="button" className="objet-bouton objet-deplacer" title="Glisser pour déplacer" aria-label="Déplacer (glisser)" onPointerDown={(e) => surDeplacer(e, o, sx, sy)}>
            <PictoBlanc nom="deplacer" taille={Math.round(cible * 0.42)} /> Déplacer
          </button>
          {g && g.type === 'moustaches' && (
            <>
              <button type="button" className="objet-bouton" onClick={() => changer({ ...(o as Gabarit), r: reglagesComplets({ ...g.r, series: g.r.series === 2 ? 1 : 2 }) })}>
                {g.r.series === 2 ? '− série B' : '+ série B'}
              </button>
              <button type="button" className="objet-bouton" disabled={Object.values(g.cases).every((v) => !v)} onClick={() => changer({ ...(o as Gabarit), cases: {} })}>
                Effacer les nombres
              </button>
              <button
                type="button"
                className="objet-bouton"
                aria-expanded={editeurAxe}
                onClick={() => {
                  setCaseActive(null)
                  setEditeurAxe((x) => !x)
                }}
              >
                Axe : de {texteNombre(g.r.axeDe)} à {texteNombre(g.r.axeA)}
              </button>
            </>
          )}
          {g && de && (
            <>
              {(
                [
                  ['effectifs', 'Effectifs'],
                  ['probabilites', 'Probabilités'],
                ] as const
              ).map(([v, l]) => (
                <button key={v} type="button" className="objet-bouton objet-choix" aria-pressed={(g.vueDE ?? 'effectifs') === v} onClick={() => changer({ ...(o as Gabarit), vueDE: v })}>
                  {l}
                </button>
              ))}
              <button type="button" className="objet-bouton" aria-haspopup="menu" aria-expanded={menuTotaux} onClick={() => setMenuTotaux((x) => !x)}>
                Totaux : {NOMS_TOTAUX[g.totaux ?? 'calcules']}
                <Pictogramme nom="chevron-bas" taille={Math.round(cible * 0.34)} />
              </button>
              {g.vueDE === 'probabilites' && (
                <button type="button" className="objet-bouton" onClick={() => changer({ ...(o as Gabarit), formatProba: (g.formatProba ?? 'fraction') === 'fraction' ? 'decimal' : 'fraction' })}>
                  {(g.formatProba ?? 'fraction') === 'fraction' ? 'Écrire en décimal' : 'Écrire en fraction'}
                </button>
              )}
              <button
                type="button"
                className="objet-bouton"
                title="Renommer les lignes et les colonnes (A, non A, « Fille », « Garçon »…)"
                onClick={() => {
                  setFocusClavier(true)
                  setCaseActive('k0')
                }}
              >
                Noms
              </button>
            </>
          )}
          {g && superposees && (
            <>
              <button type="button" className="objet-bouton" disabled={g.r.droitesNb >= 3} title="Une droite de plus, alignée sur la même graduation (une condition de plus)" onClick={() => changer(ajouterDroite(g)!)}>
                + droite
              </button>
              <button
                type="button"
                className="objet-bouton"
                title="Dernière droite « ∩ » ou « ∪ », vide : la classe la remplit (toucher pour changer)"
                onClick={() => {
                  setDroiteEditee(null)
                  changer(changerResultatDroite(g, g.r.resultatDroite === 'aucun' ? 'intersection' : g.r.resultatDroite === 'intersection' ? 'reunion' : 'aucun')!)
                }}
              >
                Dernière droite : {g.r.resultatDroite === 'aucun' ? 'aucune' : g.r.resultatDroite === 'intersection' ? '∩' : '∪'}
              </button>
              <button type="button" className="objet-bouton" aria-expanded={droiteEditee === 'graduation'} onClick={() => setDroiteEditee((x) => (x === 'graduation' ? null : 'graduation'))}>
                de {texteNombre(g.r.de)} à {texteNombre(g.r.a)}, pas {texteNombre(g.r.pas)}
              </button>
            </>
          )}
          {g && g.type === 'arbre' && (
            <>
              <button type="button" className="objet-bouton objet-choix" aria-pressed={g.r.produitArbre} title="Case « produit » au bout de chaque chemin (vide : la classe la remplit)" onClick={() => changer({ ...(o as Gabarit), r: reglagesComplets({ ...g.r, produitArbre: !g.r.produitArbre }) })}>
                Produits
              </button>
              {(g.replies?.length ?? 0) > 0 && (
                <button
                  type="button"
                  className="objet-bouton"
                  title="Montrer toutes les branches (ce qui y était tapé revient)"
                  onClick={() => {
                    const n: Gabarit = { ...(o as Gabarit) }
                    delete n.replies
                    setCaseActive(null)
                    changer(n)
                  }}
                >
                  Tout déplier
                </button>
              )}
            </>
          )}
          {g && g.type === 'venn' && (
            <>
              {(
                [
                  ['effectifs', 'Effectifs'],
                  ['probabilites', 'Probabilités'],
                ] as const
              ).map(([v, l]) => (
                <button
                  key={v}
                  type="button"
                  className="objet-bouton objet-choix"
                  aria-pressed={g.r.vueVenn === v}
                  title={v === 'probabilites' ? 'Chaque zone divisée par l’effectif total N (comme le tableau à double entrée), dès que toutes les zones sont remplies' : 'Effectifs tapés dans les zones'}
                  onClick={() => {
                    setCaseActive(null)
                    changer({ ...(o as Gabarit), r: reglagesComplets({ ...g.r, vueVenn: v }) })
                  }}
                >
                  {l}
                </button>
              ))}
              {g.r.vueVenn === 'probabilites' && (
                <button type="button" className="objet-bouton" onClick={() => changer({ ...(o as Gabarit), r: reglagesComplets({ ...g.r, formatVenn: g.r.formatVenn === 'fraction' ? 'decimal' : 'fraction' }) })}>
                  {g.r.formatVenn === 'fraction' ? 'Écrire en décimal' : 'Écrire en fraction'}
                </button>
              )}
            </>
          )}
          {g && (g.type === 'statistique' || g.type === 'loi' || g.type === 'deuxVariables') && (
            <button
              type="button"
              className="objet-bouton objet-tourner"
              aria-label={`Tourner le tableau : ${NOMS_ORIENTATION_STAT[orientation(g) === 'vertical' ? 'horizontal' : 'vertical'].detail} (${NOMS_ORIENTATION_STAT[orientation(g) === 'vertical' ? 'horizontal' : 'vertical'].nom.toLowerCase()})`}
              title={`Tourner le tableau : ${NOMS_ORIENTATION_STAT[orientation(g) === 'vertical' ? 'horizontal' : 'vertical'].detail} — les cases tapées suivent (Ctrl+Z pour revenir)`}
              onClick={() => {
                const n = tournerStat(g)
                if (!n) return
                setCaseActive(null)
                changer(n)
              }}
            >
              <PictoTourner taille={Math.round(cible * 0.42)} /> Tourner
            </button>
          )}
          {g && g.type === 'variations' && !g.r.derivee2 && (
            <button
              type="button"
              className="objet-bouton"
              title="Ajouter la ligne du signe de f″ (concavité)"
              onClick={() => {
                const n = basculerDerivee2(g, true)
                if (n) changer(n)
              }}
            >
              + ligne f″
            </button>
          )}
          {g && g.type === 'loi' && (
            <button type="button" className="objet-bouton objet-choix" aria-pressed={g.r.controleLoi} title="Seule exception au « rien n’est calculé » : la somme des probabilités, en gris, dès qu’elles sont toutes tapées" onClick={() => changer({ ...(o as Gabarit), r: reglagesComplets({ ...g.r, controleLoi: !g.r.controleLoi }) })}>
              Contrôle Σ P = 1
            </button>
          )}
          {g && g.type === 'triangle' && (
            <>
              <button type="button" className="objet-bouton" title="Changer la forme du triangle (les cases tapées restent)" onClick={() => changer(formeTriangleSuivante(g)!)}>
                Forme : {FORMES_TRIANGLE.find((f) => f.v === g.r.formeTriangle)?.nom}
              </button>
              {g.r.formeTriangle === 'rectangle' && (
                <button type="button" className="objet-bouton" title="Angle auquel se rapportent « côté opposé » et « côté adjacent »" onClick={() => changer(angleTriangleSuivant(g)!)}>
                  Opposé / adjacent : {g.r.angleTriangle === 'aucun' ? 'aucun' : `angle ${nomLisibleCase(g, g.r.angleTriangle)}`}
                </button>
              )}
            </>
          )}
          {g && g.type === 'gauss' && (
            <button
              type="button"
              className="objet-bouton"
              aria-expanded={editeurGauss}
              onClick={() => {
                setCaseActive(null)
                setEditeurGauss((x) => !x)
              }}
            >
              Placer le point
            </button>
          )}
          {g && g.type === 'pascal' && (
            <button type="button" className="objet-bouton" title="Mettre une ligne en évidence (toucher encore pour la suivante)" onClick={() => changer(evidenceSuivante(g)!)}>
              Ligne en évidence : {g.r.evidencePascal < 0 ? 'aucune' : `n = ${g.r.evidencePascal}`}
            </button>
          )}
          {g && g.type === 'histogramme' && (
            <>
              <button type="button" className="objet-bouton" title="Bâtons séparés (valeurs) ou barres collées (classes) : les effectifs tapés restent" onClick={() => changer({ ...(o as Gabarit), r: reglagesComplets({ ...g.r, modeHisto: g.r.modeHisto === 'batons' ? 'histogramme' : 'batons' }) })}>
                Forme : {g.r.modeHisto === 'batons' ? 'bâtons' : 'histogramme'}
              </button>
              {g.r.modeHisto === 'histogramme' && (
                <button type="button" className="objet-bouton objet-choix" aria-pressed={g.r.cumulHisto} title="Seule exception au « rien n’est calculé » : effectifs cumulés en gris et leur polygone, dès que tous les effectifs sont tapés" onClick={() => changer({ ...(o as Gabarit), r: reglagesComplets({ ...g.r, cumulHisto: !g.r.cumulHisto }) })}>
                  Polygone cumulé
                </button>
              )}
              <button
                type="button"
                className="objet-bouton"
                aria-expanded={editeurHisto}
                onClick={() => {
                  setCaseActive(null)
                  setEditeurHisto((x) => !x)
                }}
              >
                Axe : jusqu’à {texteNombre(g.r.maxHisto)}
              </button>
            </>
          )}
          {g && g.type === 'dichotomie' && (
            <>
              <button type="button" className="objet-bouton objet-choix" aria-pressed={g.r.fonctionDicho} title="Ligne « f(x) = … sur … » au-dessus du tableau" onClick={() => changer({ ...(o as Gabarit), r: reglagesComplets({ ...g.r, fonctionDicho: !g.r.fonctionDicho }) })}>
                Ligne f(x)
              </button>
              <button type="button" className="objet-bouton objet-choix" aria-pressed={g.r.longueurDicho} title="Colonne de la longueur de l’intervalle (précision)" onClick={() => changer({ ...(o as Gabarit), r: reglagesComplets({ ...g.r, longueurDicho: !g.r.longueurDicho }) })}>
                Colonne b − a
              </button>
            </>
          )}
          {g && g.type === 'composition' && (
            <>
              <button type="button" className="objet-bouton" title="Changer l’ordre des machines (les cases tapées restent à leur place)" onClick={() => changer({ ...(o as Gabarit), r: reglagesComplets({ ...g.r, ordreCompo: g.r.ordreCompo === 'fg' ? 'gf' : 'fg' }) })}>
                Ordre : {g.r.ordreCompo === 'fg' ? (g.r.troisCompo ? 'f∘g∘h' : 'f∘g') : g.r.troisCompo ? 'h∘g∘f' : 'g∘f'}
              </button>
              <button type="button" className="objet-bouton objet-choix" aria-pressed={g.r.troisCompo} title="Une troisième machine" onClick={() => changer({ ...(o as Gabarit), r: reglagesComplets({ ...g.r, troisCompo: !g.r.troisCompo }) })}>
                Trois machines
              </button>
              <button type="button" className="objet-bouton objet-choix" aria-pressed={g.r.domainesCompo} title="Cases des domaines" onClick={() => changer({ ...(o as Gabarit), r: reglagesComplets({ ...g.r, domainesCompo: !g.r.domainesCompo }) })}>
                Domaines
              </button>
            </>
          )}
          {g && g.type === 'multiplicatif' && (
            <button type="button" className="objet-bouton objet-choix" aria-pressed={g.r.libellesMulti} title="Libellé de chaque étape au-dessus de sa case" onClick={() => changer({ ...(o as Gabarit), r: reglagesComplets({ ...g.r, libellesMulti: !g.r.libellesMulti }) })}>
              Libellés des étapes
            </button>
          )}
          {g && g.type === 'cadre' && (
            <>
              <button type="button" className="objet-bouton" title="Changer la sorte du cadre (le texte tapé reste)" onClick={() => changer(sorteCadreSuivante(g)!)}>
                Cadre : {SORTES_CADRE.find((x) => x.v === g.r.sorteCadre)?.nom}
              </button>
              <button type="button" className="objet-bouton objet-choix" aria-pressed={g.r.titreCadre} title="Case du titre, à côté du mot « Définition »…" onClick={() => changer({ ...(o as Gabarit), r: reglagesComplets({ ...g.r, titreCadre: !g.r.titreCadre }) })}>
                Titre
              </button>
            </>
          )}
          {g && g.type === 'libre' && (
            <>
              <button type="button" className="objet-bouton objet-choix" aria-pressed={g.r.enteteLigneLibre} title="Première ligne d’en-tête (fond léger)" onClick={() => changer({ ...(o as Gabarit), r: reglagesComplets({ ...g.r, enteteLigneLibre: !g.r.enteteLigneLibre }) })}>
                En-tête en haut
              </button>
              <button type="button" className="objet-bouton objet-choix" aria-pressed={g.r.enteteColonneLibre} title="Première colonne d’en-tête (fond léger)" onClick={() => changer({ ...(o as Gabarit), r: reglagesComplets({ ...g.r, enteteColonneLibre: !g.r.enteteColonneLibre }) })}>
                En-tête à gauche
              </button>
            </>
          )}
          {g && AVEC_COLONNE.includes(g.type) && (
            <button
              type="button"
              className="objet-bouton"
              title={
                g.type === 'statistique'
                  ? aideAjoutStat(g, 'colonne')
                  : g.type === 'loi'
                    ? aideAjoutLoi(g, 'colonne')
                    : g.type === 'deuxVariables'
                      ? aideAjout2V(g, 'colonne')
                      : g.type === 'horner'
                        ? 'Un degré de plus (une colonne de coefficients)'
                        : g.type === 'histogramme'
                          ? g.r.modeHisto === 'batons'
                            ? 'Une valeur de plus'
                            : 'Une classe de plus'
                          : g.type === 'multiplicatif'
                            ? 'Une case de plus'
                            : undefined
              }
              disabled={!peutAjouterColonne(g)}
              onClick={() => {
                const n = ajouterColonne(g)
                if (!n) return
                engager()
                modifier(n)
                engager()
              }}
            >
              + colonne
            </button>
          )}
          {g && AVEC_LIGNE.includes(g.type) && (
            <button
              type="button"
              className="objet-bouton"
              title={g.type === 'statistique' ? aideAjoutStat(g, 'ligne') : g.type === 'loi' ? aideAjoutLoi(g, 'ligne') : g.type === 'deuxVariables' ? aideAjout2V(g, 'ligne') : g.type === 'dichotomie' ? 'Une étape de plus' : g.type === 'cadre' ? 'Une ligne de texte de plus' : undefined}
              disabled={!peutAjouterLigne(g)}
              onClick={() => {
                const n = ajouterLigne(g)
                if (!n) return
                engager()
                modifier(n)
                engager()
              }}
            >
              {g.type === 'variations' ? '+ ligne f′' : '+ ligne'}
            </button>
          )}
          <button
            type="button"
            className="objet-bouton objet-retirer"
            aria-label={g ? `Retirer le ${NOMS_GABARITS[g.type].toLowerCase()}` : 'Retirer le morceau collé'}
            title="Retirer (Ctrl+Z pour le remettre)"
            onClick={() => {
              engager()
              avant.current = null
              setSel(null)
              setCaseActive(null)
              annotations.retirerEpingle(pageRef.current, o)
            }}
          >
            <Pictogramme nom="fermer" taille={Math.round(cible * 0.4)} />
          </button>
        </div>
        {g && c && g.type === 'cadre' && (
          <EditeurCadre
            c={c}
            valeur={texteCase(g, c)}
            rendu={renduCaseCadre(g, c.id)}
            saisir={(texte: string, rendu: RenduCase) => {
              const cur = o as Gabarit
              modifier({ ...cur, cases: { ...cur.cases, [c.id]: texte }, rendus: { ...(cur.rendus ?? {}), [c.id]: rendu } })
            }}
            aller={aller}
            fermer={() => {
              engager()
              setCaseActive(null)
            }}
            focus={focusClavier}
            cible={cible}
            pos={[borne(pc[0] + decalage[0], 4, 1276 - wc), borne(pc[1] + decalage[1], 4, 716 - hc)]}
            deplacer={deplacerClavier}
          />
        )}
        {g && c && g.type !== 'cadre' && (
          <ClavierCase
            c={c}
            valeur={texteCase(g, c)}
            saisir={(texte) => modifier({ ...(o as Gabarit), cases: { ...(o as Gabarit).cases, [c.id]: texte } })}
            aller={aller}
            fermer={() => {
              engager()
              setCaseActive(null)
            }}
            focus={focusClavier}
            rangee={rangeeClavier(g.type)}
            cible={cible}
            pos={[borne(pc[0] + decalage[0], 4, 1276 - wc), borne(pc[1] + decalage[1], 4, 716 - hc)]}
            deplacer={deplacerClavier}
          />
        )}
        {g && g.type === 'droite' && !c && !superposees && (
          <EditeurDroite key={o.id} g={o as Gabarit} modifier={(n) => modifier(n)} changer={changer} cible={cible} pos={[borne(sx, 4, 640), borne(sy + h * kz + marge + 10, 4, Math.max(4, bas - 3 * cible - 40))]} />
        )}
        {g && superposees && !c && droiteEditee !== null && (
          <EditeurDroite
            key={`${o.id}-${droiteEditee}`}
            g={o as Gabarit}
            modifier={(n) => modifier(n)}
            changer={(n) => {
              changer(n)
              // Droite retirée (ou plus de dernière droite) : l'éditeur se ferme.
              if (!droitesSuperposees({ r: reglagesComplets(n.r) }) || (typeof droiteEditee === 'number' && droiteEditee >= n.r.droitesNb)) setDroiteEditee(null)
            }}
            partie={droiteEditee}
            fermer={() => {
              engager()
              setDroiteEditee(null)
            }}
            cible={cible}
            pos={[borne(sx + 40, 4, 1276 - 14 * cible), borne(yEditeur, haut, Math.max(haut, bas - hEditeur))]}
          />
        )}
        {crayons.map((r) => (
          <button
            key={String(r.cle)}
            type="button"
            className="objet-retirer-rang objet-crayon projection-interactif"
            data-objet=""
            data-droite={String(r.cle)}
            aria-label={r.nom}
            aria-expanded={droiteEditee === r.cle}
            title={r.nom}
            style={{ left: r.x, top: r.y, ['--cible' as string]: `${cible}px` }}
            onClick={(e) => {
              e.stopPropagation()
              engager()
              setCaseActive(null)
              setDroiteEditee((x) => (x === r.cle ? null : r.cle))
            }}
          >
            <span aria-hidden="true">✎</span>
          </button>
        ))}
        {replis.map((r) => (
          <button
            key={r.cle}
            type="button"
            className="objet-retirer-rang objet-replier projection-interactif"
            data-objet=""
            data-noeud={r.cle}
            aria-label={r.nom}
            aria-expanded={!r.replie}
            title={r.nom}
            style={{ left: r.x, top: r.y, ['--cible' as string]: `${cible}px` }}
            onClick={(e) => {
              e.stopPropagation()
              const n = r.faire()
              if (!n) return
              setCaseActive(null)
              changer(n)
            }}
          >
            <span aria-hidden="true">{r.replie ? '+' : '−'}</span>
          </button>
        ))}
        {g && de && menuTotaux && (
          <div className="objet-menu projection-interactif" data-objet="" role="menu" aria-label="Totaux" style={{ left: borne(sx - marge, 4, 400), top: barreY + cible + 14, ['--cible' as string]: `${cible}px` }} onClick={(e) => e.stopPropagation()}>
            {(Object.keys(NOMS_TOTAUX) as (keyof typeof NOMS_TOTAUX)[]).map((v) => (
              <button
                key={v}
                type="button"
                role="menuitemradio"
                aria-checked={(g.totaux ?? 'calcules') === v}
                className="objet-menu-choix"
                onClick={() => {
                  setMenuTotaux(false)
                  changer({ ...(o as Gabarit), totaux: v })
                }}
              >
                <b>{NOMS_TOTAUX[v]}</b>
                <span>{AIDES_TOTAUX[v]}</span>
              </button>
            ))}
          </div>
        )}
        {retraitsDE.map((r) => (
          <button
            key={r.cle}
            type="button"
            className="objet-retirer-rang projection-interactif"
            data-objet=""
            aria-label={r.nom}
            title={r.nom}
            style={{ left: r.x, top: r.y, ['--cible' as string]: `${cible}px` }}
            onClick={(e) => {
              e.stopPropagation()
              const n = r.faire()
              if (!n) return
              setCaseActive(null)
              changer(n)
            }}
          >
            <Pictogramme nom="fermer" taille={Math.round(cible * 0.36)} />
          </button>
        ))}
        {g && g.type === 'gauss' && editeurGauss && !c && (
          <EditeurGauss
            key={o.id}
            g={o as Gabarit}
            modifier={(n) => modifier(n)}
            engager={engager}
            cible={cible}
            pos={placePanneau(8.6 * cible, 6.4 * cible)}
          />
        )}
        {g && g.type === 'moustaches' && editeurAxe && (
          <EditeurAxe key={o.id} g={o as Gabarit} modifier={changer} cible={cible} pos={[borne(sx, 4, 700), borne(sy + h * kz + marge + 10, 4, Math.max(4, bas - 2 * cible - 40))]} />
        )}
        {g && g.type === 'histogramme' && editeurHisto && (
          <EditeurAxeHisto key={o.id} g={o as Gabarit} modifier={changer} cible={cible} pos={[borne(sx, 4, 700), borne(sy + h * kz + marge + 10, 4, Math.max(4, bas - 2 * cible - 40))]} />
        )}
        {g && g.type === 'solutions' && (
          <EditeurCercle
            key={o.id}
            g={o as Gabarit}
            modifier={(n) => modifier(n)}
            engager={engager}
            cible={cible}
            solutions
            radiansPermis={radiansPermis || (o as Gabarit).unite === 'rad'}
            pos={sx + w * kz + 24 + 9 * cible <= 1276 ? [sx + w * kz + 24, borne(sy, haut, Math.max(haut, bas - 6.5 * cible))] : sx - 24 - 9 * cible >= 4 ? [sx - 24 - 9 * cible, borne(sy, haut, Math.max(haut, bas - 6.5 * cible))] : [borne(sx, 4, 1276 - 9 * cible), borne(sy + h * kz + marge + 10, 4, Math.max(4, bas - 6.5 * cible))]}
          />
        )}
        {g && g.type === 'cercle' && (
          <EditeurCercle
            key={o.id}
            g={o as Gabarit}
            modifier={(n) => modifier(n)}
            engager={engager}
            cible={cible}
            radiansPermis={radiansPermis || (o as Gabarit).unite === 'rad'}
            pos={sx + w * kz + 24 + 9 * cible <= 1276 ? [sx + w * kz + 24, borne(sy, haut, Math.max(haut, bas - 7.5 * cible))] : sx - 24 - 9 * cible >= 4 ? [sx - 24 - 9 * cible, borne(sy, haut, Math.max(haut, bas - 7.5 * cible))] : [borne(sx, 4, 1276 - 9 * cible), borne(sy + h * kz + marge + 10, 4, Math.max(4, bas - 7.5 * cible))]}
          />
        )}

      </>
    )
  }
}

/** Disposition d'un tableau qui se tourne (statistique, loi de X). */
const orientation = (g: Gabarit): OrientationStat => (g.type === 'loi' ? g.r.orientationLoi : g.type === 'deuxVariables' ? g.r.orientation2V : g.r.orientationStat)
/** Nom d'un sommet du triangle tel qu'il est tapé (« B » par défaut). */
const nomLisibleCase = (g: Gabarit, id: string) => {
  const t = texteCase(g, { id, defaut: id }).trim()
  return t || id
}

// ---------- menu « Gabarit ▾ » de la petite barre de l'écran blanc ----------

function MiniGabarit({ type }: { type: TypeGabarit }) {
  const contenu = {
    signes: (
      <>
        <rect x="4" y="5" width="58" height="32" />
        <line x1="20" y1="5" x2="20" y2="37" />
        <line x1="4" y1="13" x2="62" y2="13" />
        <line x1="4" y1="21" x2="62" y2="21" />
        <line x1="4" y1="29" x2="62" y2="29" />
        <line x1="41" y1="13" x2="41" y2="37" strokeDasharray="2 2" />
      </>
    ),
    variations: (
      <>
        <rect x="4" y="5" width="58" height="32" />
        <line x1="20" y1="5" x2="20" y2="37" />
        <line x1="4" y1="14" x2="62" y2="14" />
        <path d="M25 32 L38 20 L52 32" />
      </>
    ),
    arbre: <path d="M6 21 L28 10 M6 21 L28 32 M30 10 L58 5 M30 10 L58 15 M30 32 L58 27 M30 32 L58 37" />,
    venn: (
      <>
        <rect x="4" y="4" width="58" height="34" />
        <circle cx="27" cy="21" r="11" />
        <circle cx="39" cy="21" r="11" />
      </>
    ),
    droite: (
      <>
        <line x1="5" y1="24" x2="61" y2="24" />
        <path d="M12 21v6M22 21v6M32 21v6M42 21v6M52 21v6" />
        <path d="M24 16 h-3 v16 h3 M46 16 h-3 v16 h3" stroke="#b65c1f" />
      </>
    ),
    statistique: (
      <>
        <rect x="4" y="6" width="58" height="30" />
        <line x1="4" y1="13.5" x2="62" y2="13.5" />
        <line x1="4" y1="21" x2="62" y2="21" />
        <line x1="4" y1="28.5" x2="62" y2="28.5" />
        <line x1="18" y1="6" x2="18" y2="36" />
        <line x1="29" y1="6" x2="29" y2="36" />
        <line x1="40" y1="6" x2="40" y2="36" />
        <line x1="51" y1="6" x2="51" y2="36" />
      </>
    ),
    valeurs: (
      <>
        <rect x="4" y="11" width="58" height="20" />
        <line x1="4" y1="21" x2="62" y2="21" />
        <line x1="16" y1="11" x2="16" y2="31" />
        <line x1="28" y1="11" x2="28" y2="31" />
        <line x1="40" y1="11" x2="40" y2="31" />
        <line x1="52" y1="11" x2="52" y2="31" />
      </>
    ),
    moustaches: (
      <>
        <line x1="6" y1="20" x2="22" y2="20" />
        <rect x="22" y="13" width="22" height="14" />
        <line x1="30" y1="13" x2="30" y2="27" stroke="#b65c1f" />
        <line x1="44" y1="20" x2="60" y2="20" />
        <path d="M6 15v10M60 15v10" />
        <path d="M5 35 H61" />
      </>
    ),
    doubleEntree: (
      <>
        <rect x="4" y="6" width="58" height="30" />
        <line x1="4" y1="13.5" x2="62" y2="13.5" />
        <line x1="4" y1="21" x2="62" y2="21" />
        <line x1="4" y1="28.5" x2="62" y2="28.5" />
        <line x1="19" y1="6" x2="19" y2="36" />
        <line x1="33" y1="6" x2="33" y2="36" />
        <line x1="47" y1="6" x2="47" y2="36" />
      </>
    ),
    cercle: (
      <>
        <circle cx="33" cy="21" r="13" />
        <path d="M14 21 H52 M33 3 V39" />
        <path d="M33 21 L22 14" stroke="#1d52a8" />
      </>
    ),
    horner: (
      <>
        <path d="M16 6 V38 M6 28 H62" />
        <path d="M22 11h6M34 11h6M46 11h6M34 22h6M46 22h6M22 34h6M34 34h6" strokeDasharray="2 2" />
        <rect x="45" y="30" width="13" height="8" stroke="#b65c1f" />
      </>
    ),
    triangle: (
      <>
        <path d="M30 6 L8 36 L58 36 Z" />
        <path d="M14 36 A 7 7 0 0 0 12 31" stroke="#b65c1f" />
      </>
    ),
    loi: (
      <>
        <rect x="4" y="11" width="58" height="20" />
        <line x1="4" y1="21" x2="62" y2="21" />
        <line x1="18" y1="11" x2="18" y2="31" />
        <line x1="29" y1="11" x2="29" y2="31" />
        <line x1="40" y1="11" x2="40" y2="31" />
        <line x1="51" y1="11" x2="51" y2="31" />
        <path d="M53.5 14.5 h6 l-3 3 3 3 h-6" />
      </>
    ),
    gauss: (
      <>
        <path d="M6 24 H60 M24 4 V40" />
        <path d="M24 24 L44 11" stroke="#1d52a8" />
        <path d="M44 11 V24 M44 11 H24" strokeDasharray="2 2" />
      </>
    ),
    pascal: (
      <>
        <rect x="28" y="4" width="10" height="7" />
        <rect x="22" y="13" width="10" height="7" />
        <rect x="34" y="13" width="10" height="7" />
        <rect x="16" y="22" width="10" height="7" stroke="#b65c1f" />
        <rect x="28" y="22" width="10" height="7" stroke="#b65c1f" />
        <rect x="40" y="22" width="10" height="7" stroke="#b65c1f" />
        <rect x="10" y="31" width="10" height="7" />
        <rect x="22" y="31" width="10" height="7" />
        <rect x="34" y="31" width="10" height="7" />
        <rect x="46" y="31" width="10" height="7" />
      </>
    ),
    libre: (
      <>
        <rect x="6" y="7" width="54" height="28" />
        <path d="M24 7v28M42 7v28M6 16.3h54M6 25.6h54" />
      </>
    ),
    histogramme: (
      <>
        <path d="M8 4 V34 H62" />
        <rect x="14" y="20" width="10" height="14" stroke="#1d52a8" />
        <rect x="24" y="10" width="10" height="24" stroke="#1d52a8" />
        <rect x="34" y="16" width="10" height="18" stroke="#1d52a8" />
        <rect x="44" y="26" width="10" height="8" stroke="#1d52a8" />
        <path d="M8 38h54" strokeDasharray="2 2" />
      </>
    ),
    deuxVariables: (
      <>
        <rect x="10" y="4" width="46" height="34" />
        <line x1="10" y1="11" x2="56" y2="11" />
        <line x1="10" y1="31" x2="56" y2="31" />
        <line x1="21.5" y1="4" x2="21.5" y2="38" />
        <line x1="33" y1="4" x2="33" y2="38" />
        <line x1="44.5" y1="4" x2="44.5" y2="38" />
      </>
    ),
    dichotomie: (
      <>
        <rect x="4" y="6" width="58" height="30" />
        <line x1="4" y1="13" x2="62" y2="13" />
        <line x1="4" y1="20.5" x2="62" y2="20.5" />
        <line x1="4" y1="28" x2="62" y2="28" />
        <line x1="12" y1="6" x2="12" y2="36" />
        <line x1="22" y1="6" x2="22" y2="36" />
        <line x1="32" y1="6" x2="32" y2="36" />
        <line x1="44" y1="6" x2="44" y2="36" />
      </>
    ),
    composition: (
      <>
        <path d="M3 21 h7 M24 21 h8 M46 21 h8" />
        <rect x="11" y="13" width="12" height="16" />
        <rect x="33" y="13" width="12" height="16" stroke="#b65c1f" />
        <path d="M17 34 Q 28 41 39 34" strokeDasharray="2 2" stroke="#b65c1f" />
      </>
    ),
    solutions: (
      <>
        <circle cx="30" cy="21" r="13" />
        <path d="M12 21 H48 M30 4 V38" />
        <path d="M30 21 L41 14 M30 21 L19 14" stroke="#1d52a8" />
        <path d="M15 14 H45" strokeDasharray="2 2" stroke="#b65c1f" />
        <path d="M50 12h12M50 22h12M50 32h8" />
      </>
    ),
    multiplicatif: (
      <>
        <path d="M6 22h12M27 22h12M48 22h12" />
        <path d="M21 15l4 4m0-4l-4 4M42 15l4 4m0-4l-4 4" />
        <rect x="7" y="27" width="10" height="9" strokeDasharray="2 2" />
        <rect x="28" y="27" width="10" height="9" strokeDasharray="2 2" />
        <rect x="49" y="27" width="10" height="9" strokeDasharray="2 2" />
      </>
    ),
    cadre: (
      <>
        <rect x="5" y="5" width="56" height="32" stroke="#2f7a4f" />
        <path d="M7 6 V36" stroke="#2f7a4f" strokeWidth="3" />
        <path d="M12 12h14" stroke="#2f7a4f" strokeWidth="2.4" />
        <path d="M12 20h44M12 27h44M12 33h30" />
      </>
    ),
  }[type]
  return (
    <svg className="gabarit-mini" viewBox="0 0 66 42" aria-hidden="true">
      {contenu}
    </svg>
  )
}

function Pas({ nom, valeur, min, max, changer, texte }: { nom: string; valeur: number; min: number; max: number; changer: (v: number) => void; texte?: string }) {
  return (
    <div className="gabarit-pas" role="group" aria-label={nom}>
      <span>{nom}</span>
      <span className="gabarit-pas-ctl">
        <button type="button" aria-label={`${nom} : un de moins`} disabled={valeur <= min} onClick={() => changer(valeur - 1)}>
          −
        </button>
        <b aria-live="polite">{texte ?? valeur}</b>
        <button type="button" aria-label={`${nom} : un de plus`} disabled={valeur >= max} onClick={() => changer(valeur + 1)}>
          +
        </button>
      </span>
    </div>
  )
}

function Interrupteur({ nom, actif, changer }: { nom: string; actif: boolean; changer: (v: boolean) => void }) {
  return (
    <label className="gabarit-interrupteur">
      <span>{nom}</span>
      <input type="checkbox" role="switch" checked={actif} onChange={(e) => changer(e.target.checked)} />
    </label>
  )
}

/** Réglages de taille du type choisi (le dernier choix est retenu). */
function ReglagesType({ type, r, changer }: { type: TypeGabarit; r: ReglagesGabarit; changer: (p: Partial<ReglagesGabarit>) => void }) {
  switch (type) {
    case 'signes':
      return (
        <>
          <Pas nom="Facteurs" valeur={r.facteurs} min={1} max={4} changer={(v) => changer({ facteurs: v })} />
          <Pas nom="Valeurs qui annulent" valeur={r.valeurs} min={1} max={4} changer={(v) => changer({ valeurs: v })} />
          <Interrupteur nom="Ligne du produit" actif={r.produit} changer={(v) => changer({ produit: v })} />
        </>
      )
    case 'variations':
      return (
        <>
          <Pas nom="Intervalles" valeur={r.intervalles} min={1} max={4} changer={(v) => changer({ intervalles: v })} />
          <Interrupteur nom="Ligne du signe de f′" actif={r.derivee} changer={(v) => changer({ derivee: v })} />
          <Interrupteur nom="Ligne du signe de f″ (concavité)" actif={r.derivee2} changer={(v) => changer({ derivee2: v })} />
          {r.derivee2 && <p className="gabarit-aide">Petit clavier : ∪, ∩ et flèches courbées (croissante / décroissante, convexe / concave), « P.I. ».</p>}
        </>
      )
    case 'arbre': {
      // Lot 3 : jusqu'à 3 × 3 (27 chemins) et 4 niveaux de 2 branches (16 chemins) ; 4 × 3 = 81 chemins : refusé.
      const chemins = Math.pow(r.branches, r.niveaux)
      return (
        <>
          <Pas nom="Niveaux" valeur={r.niveaux} min={2} max={r.branches === 3 ? 3 : 4} changer={(v) => changer({ niveaux: v, branches: v === 4 ? 2 : r.branches })} />
          <Pas nom="Branches" valeur={r.branches} min={2} max={r.niveaux === 4 ? 2 : 3} changer={(v) => changer({ branches: v })} />
          <Interrupteur nom="Produit au bout des chemins" actif={r.produitArbre} changer={(v) => changer({ produitArbre: v })} />
          <p className="gabarit-aide">
            {chemins} chemins{r.niveaux === 4 ? ' (4 niveaux : 2 branches par nœud)' : ''}.{chemins > 9 ? ' Taille réduite d’office ; « − » à côté d’un nœud replie ses branches (l’arbre regrandit).' : ''}
          </p>
        </>
      )
    }
    case 'venn':
      return (
        <>
          <Pas nom="Ensembles" valeur={r.ensembles} min={2} max={3} changer={(v) => changer({ ensembles: v })} />
          <Segments
            nom="Zones"
            valeur={r.vueVenn}
            choix={[
              { v: 'effectifs', nom: 'Effectifs', aide: 'Effectifs tapés dans les zones' },
              { v: 'probabilites', nom: 'Probabilités', aide: 'Chaque zone divisée par l’effectif total N' },
            ]}
            changer={(v) => changer({ vueVenn: v })}
          />
          {r.vueVenn === 'probabilites' && (
            <Segments
              nom="Écriture"
              valeur={r.formatVenn}
              choix={[
                { v: 'fraction', nom: 'Fraction' },
                { v: 'decimal', nom: 'Décimal' },
              ]}
              changer={(v) => changer({ formatVenn: v })}
            />
          )}
          <p className="gabarit-aide">Zones vides d’office. Probabilités : n / N dès que l’effectif de chaque zone est tapé (comme le tableau à double entrée).</p>
        </>
      )
    case 'droite':
      return (
        <>
          <Pas nom="De" valeur={r.de} min={-1000} max={r.a - r.pas} changer={(v) => changer({ de: v })} texte={texteNombre(r.de)} />
          <Pas nom="À" valeur={r.a} min={r.de + r.pas} max={1000} changer={(v) => changer({ a: v })} texte={texteNombre(r.a)} />
          <Pas nom="Droites" valeur={r.droitesNb} min={1} max={3} changer={(v) => changer({ droitesNb: v })} />
          <Segments
            nom="Dernière droite"
            valeur={r.resultatDroite}
            choix={[
              { v: 'aucun', nom: 'Aucune', aide: 'Pas de dernière droite' },
              { v: 'intersection', nom: '∩', aide: 'Dernière droite « ∩ » (intersection), vide : la classe la remplit' },
              { v: 'reunion', nom: '∪', aide: 'Dernière droite « ∪ » (réunion), vide : la classe la remplit' },
            ]}
            changer={(v) => changer({ resultatDroite: v })}
          />
          <p className="gabarit-aide">{droitesSuperposees({ r }) ? 'Même graduation pour toutes ; nom de chaque condition à gauche (« x > 2 »). ' : ''}Pas, bornes et intervalles : réglables ensuite sous la droite.</p>
        </>
      )
    case 'statistique':
      return (
        <>
          <div className="gabarit-segments" role="radiogroup" aria-label="Disposition du tableau">
            <span>Disposition</span>
            <span className="gabarit-segments-ctl">
              {(['horizontal', 'vertical'] as OrientationStat[]).map((v) => (
                <button key={v} type="button" role="radio" aria-checked={r.orientationStat === v} aria-label={`${NOMS_ORIENTATION_STAT[v].nom} : ${NOMS_ORIENTATION_STAT[v].detail}`} onClick={() => changer({ orientationStat: v })}>
                  {NOMS_ORIENTATION_STAT[v].nom}
                </button>
              ))}
            </span>
            <span className="gabarit-aide">{r.orientationStat === 'vertical' ? 'Une ligne par valeur' : 'Une colonne par valeur'} (« Tourner » ensuite).</span>
          </div>
          <Pas nom={r.orientationStat === 'vertical' ? 'Lignes (valeurs)' : 'Colonnes'} valeur={r.colonnes} min={2} max={10} changer={(v) => changer({ colonnes: v })} />
          <div className="gabarit-lignes" role="group" aria-label={r.orientationStat === 'vertical' ? 'Colonnes du tableau' : 'Lignes du tableau'}>
            {LIGNES_STAT.map((k) => (
              <label key={k} className="gabarit-coche">
                <input type="checkbox" checked={r.lignesStat[k]} onChange={(e) => changer({ lignesStat: { ...r.lignesStat, [k]: e.target.checked } })} />
                {NOMS_LIGNES_STAT[k]}
              </label>
            ))}
            <label className="gabarit-coche">
              <input type="checkbox" checked={r.total} onChange={(e) => changer({ total: e.target.checked })} />
              {r.orientationStat === 'vertical' ? 'Ligne « Total »' : 'Colonne « Total »'}
            </label>
          </div>
        </>
      )
    case 'valeurs':
      return (
        <>
          <Pas nom="Colonnes" valeur={r.colonnes} min={2} max={10} changer={(v) => changer({ colonnes: v })} />
          <Pas nom="Lignes" valeur={r.lignesValeurs} min={2} max={3} changer={(v) => changer({ lignesValeurs: v })} texte={r.lignesValeurs === 3 ? '3 (x, f, g)' : '2 (x, f)'} />
        </>
      )
    case 'moustaches': {
      // Pas parmi des valeurs lisibles, sans dépasser 40 graduations.
      const pasPossibles = PAS_AXE.filter((p) => (r.axeA - r.axeDe) / p <= 40 + 1e-9)
      const iPas = Math.max(0, pasPossibles.findIndex((p) => Math.abs(p - r.axePas) < 1e-9))
      return (
        <>
          <Pas nom="Axe de" valeur={r.axeDe} min={-1000} max={r.axeA - r.axePas} changer={(v) => changer({ axeDe: v })} texte={texteNombre(r.axeDe)} />
          <Pas nom="à" valeur={r.axeA} min={r.axeDe + r.axePas} max={Math.min(1000, r.axeDe + 40 * r.axePas)} changer={(v) => changer({ axeA: v })} texte={texteNombre(r.axeA)} />
          <Pas nom="Pas" valeur={iPas} min={0} max={pasPossibles.length - 1} changer={(i) => changer({ axePas: pasPossibles[i] })} texte={texteNombre(pasPossibles[iPas] ?? r.axePas)} />
          <Pas nom="Séries" valeur={r.series} min={1} max={2} changer={(v) => changer({ series: v })} />
          <p className="gabarit-aide">La boîte se dessine dès que les cinq nombres sont tapés.</p>
        </>
      )
    }
    case 'doubleEntree':
      return (
        <>
          <Pas nom="Lignes" valeur={r.lignesDE} min={2} max={6} changer={(v) => changer({ lignesDE: v })} />
          <Pas nom="Colonnes" valeur={r.colonnesDE} min={2} max={6} changer={(v) => changer({ colonnesDE: v })} />
          <p className="gabarit-aide">Totaux calculés, écrits en gris et marqués « calculé ». Noms des lignes et des colonnes à toucher pour les changer.</p>
        </>
      )
    case 'cercle':
      return (
        <>
          <div className="gabarit-segments" role="radiogroup" aria-label="Graduations du cercle">
            <span>Graduations</span>
            <span className="gabarit-segments-ctl">
              {GRADS_CERCLE.map((x) => (
                <button key={x.v} type="button" role="radio" aria-checked={r.gradCercle === x.v} onClick={() => changer({ gradCercle: x.v })}>
                  {x.nom}
                </button>
              ))}
            </span>
          </div>
          <p className="gabarit-aide">Angle, cosinus, sinus, tangente, cotangente : réglables ensuite à côté du cercle.</p>
        </>
      )
    case 'horner':
      return (
        <>
          <Pas nom="Degré du polynôme" valeur={r.degreHorner} min={1} max={6} changer={(v) => changer({ degreHorner: v })} />
          <p className="gabarit-aide">Coefficients, racine essayée, produits, sommes ; le reste est encadré. Rien n’est calculé.</p>
        </>
      )
    case 'triangle':
      return (
        <>
          <Segments nom="Forme" valeur={r.formeTriangle} choix={FORMES_TRIANGLE.map((f) => ({ v: f.v, nom: f.nom }))} changer={(v) => changer({ formeTriangle: v })} />
          {r.formeTriangle === 'rectangle' && (
            <Segments
              nom="Opposé / adjacent par rapport à"
              valeur={r.angleTriangle}
              choix={[
                { v: 'B', nom: 'angle B' },
                { v: 'C', nom: 'angle C' },
                { v: 'aucun', nom: 'aucun' },
              ]}
              changer={(v) => changer({ angleTriangle: v })}
            />
          )}
          <p className="gabarit-aide">Un schéma, pas à l’échelle. Sommets, côtés et angles sont des cases : leurs noms se changent.</p>
        </>
      )
    case 'loi':
      return (
        <>
          <Segments
            nom="Disposition"
            valeur={r.orientationLoi}
            choix={(['horizontal', 'vertical'] as OrientationStat[]).map((v) => ({ v, nom: NOMS_ORIENTATION_STAT[v].nom, aide: `${NOMS_ORIENTATION_STAT[v].nom} : ${NOMS_ORIENTATION_STAT[v].detail}` }))}
            changer={(v) => changer({ orientationLoi: v })}
          />
          <Pas nom={r.orientationLoi === 'vertical' ? 'Lignes (valeurs)' : 'Valeurs xᵢ'} valeur={r.colonnesLoi} min={2} max={10} changer={(v) => changer({ colonnesLoi: v })} />
          <div className="gabarit-lignes" role="group" aria-label="Lignes du tableau">
            <label className="gabarit-coche">
              <input type="checkbox" checked={r.esperanceLoi} onChange={(e) => changer({ esperanceLoi: e.target.checked })} />
              xᵢ · P(X = xᵢ) (espérance)
            </label>
            <label className="gabarit-coche">
              <input type="checkbox" checked={r.varianceLoi} onChange={(e) => changer({ varianceLoi: e.target.checked })} />
              xᵢ² · P(X = xᵢ) (variance)
            </label>
            <label className="gabarit-coche">
              <input type="checkbox" checked={r.sommeLoi} onChange={(e) => changer({ sommeLoi: e.target.checked })} />
              {r.orientationLoi === 'vertical' ? 'Ligne Σ' : 'Colonne Σ'}
            </label>
            <label className="gabarit-coche">
              <input type="checkbox" checked={r.controleLoi} onChange={(e) => changer({ controleLoi: e.target.checked })} />
              Contrôle Σ P = 1 (calculé)
            </label>
          </div>
        </>
      )
    case 'gauss':
      return (
        <>
          <Pas nom="Axes de −n à n" valeur={r.gaussMax} min={2} max={10} changer={(v) => changer({ gaussMax: v })} texte={`n = ${r.gaussMax}`} />
          <Interrupteur nom="Module (segment depuis O)" actif={r.gaussModule} changer={(v) => changer({ gaussModule: v })} />
          <Interrupteur nom="Argument (arc)" actif={r.gaussArgument} changer={(v) => changer({ gaussArgument: v })} />
          <Interrupteur nom="Conjugué z̄" actif={r.gaussConjugue} changer={(v) => changer({ gaussConjugue: v })} />
          <p className="gabarit-aide">Le point se place aux coordonnées tapées (ou se glisse). Module et argument ne sont jamais calculés.</p>
        </>
      )
    case 'pascal':
      return (
        <>
          <Segments
            nom="Forme"
            valeur={r.formePascal}
            choix={[
              { v: 'triangle', nom: 'Triangle' },
              { v: 'tableau', nom: 'Tableau (n, p)' },
            ]}
            changer={(v) => changer({ formePascal: v })}
          />
          <Pas nom="Lignes" valeur={r.lignesPascal} min={1} max={10} changer={(v) => changer({ lignesPascal: v })} texte={`${r.lignesPascal} (n = 0 à ${r.lignesPascal - 1})`} />
          <Interrupteur nom={r.formePascal === 'tableau' ? 'Numéros n et p' : 'Numéros n = 0…'} actif={r.numerosPascal} changer={(v) => changer({ numerosPascal: v })} />
          <Pas nom="Ligne en évidence" valeur={r.evidencePascal} min={-1} max={r.lignesPascal - 1} changer={(v) => changer({ evidencePascal: v })} texte={r.evidencePascal < 0 ? 'aucune' : `n = ${r.evidencePascal}`} />
          <Interrupteur nom="Lignes 0 et 1 remplies de 1" actif={r.rempliesPascal} changer={(v) => changer({ rempliesPascal: v })} />
        </>
      )
    case 'libre':
      return (
        <>
          <Pas nom="Lignes" valeur={r.lignesLibre} min={1} max={12} changer={(v) => changer({ lignesLibre: v })} />
          <Pas nom="Colonnes" valeur={r.colonnesLibre} min={1} max={12} changer={(v) => changer({ colonnesLibre: v })} />
          <Interrupteur nom="Première ligne d’en-tête" actif={r.enteteLigneLibre} changer={(v) => changer({ enteteLigneLibre: v })} />
          <Interrupteur nom="Première colonne d’en-tête" actif={r.enteteColonneLibre} changer={(v) => changer({ enteteColonneLibre: v })} />
        </>
      )
    case 'histogramme': {
      // Haut de l'axe : parmi des valeurs rondes, au plus 40 graduations avec le pas choisi.
      return (
        <>
          <Segments
            nom="Forme"
            valeur={r.modeHisto}
            choix={[
              { v: 'histogramme', nom: 'Histogramme', aide: 'Histogramme : classes, barres collées' },
              { v: 'batons', nom: 'Bâtons', aide: 'Diagramme en bâtons : valeurs, bâtons séparés' },
            ]}
            changer={(v) => changer({ modeHisto: v })}
          />
          <Pas nom={r.modeHisto === 'batons' ? 'Valeurs' : 'Classes'} valeur={r.colonnesHisto} min={2} max={10} changer={(v) => changer({ colonnesHisto: v })} />
          <Pas nom="Axe vertical jusqu’à" valeur={Math.round(r.maxHisto / r.pasHisto)} min={1} max={40} changer={(i) => changer({ maxHisto: Math.round(i * r.pasHisto * 1e9) / 1e9 })} texte={texteNombre(r.maxHisto)} />
          {r.modeHisto === 'histogramme' && <Interrupteur nom="Polygone des effectifs cumulés (calculé)" actif={r.cumulHisto} changer={(v) => changer({ cumulHisto: v })} />}
          <p className="gabarit-aide">Les barres se dessinent depuis les effectifs tapés dans le tableau. Pas de l’axe : réglable ensuite.</p>
        </>
      )
    }
    case 'deuxVariables':
      return (
        <>
          <Segments
            nom="Disposition"
            valeur={r.orientation2V}
            choix={(['vertical', 'horizontal'] as OrientationStat[]).map((v) => ({ v, nom: NOMS_ORIENTATION_STAT[v].nom, aide: `${NOMS_ORIENTATION_STAT[v].nom} : ${v === 'vertical' ? 'une ligne par point' : 'une colonne par point'}` }))}
            changer={(v) => changer({ orientation2V: v })}
          />
          <Pas nom="Points (xᵢ ; yᵢ)" valeur={r.points2V} min={2} max={12} changer={(v) => changer({ points2V: v })} />
          <div className="gabarit-lignes" role="group" aria-label="Colonnes du tableau">
            {(
              [
                ['xy2V', 'xᵢ · yᵢ'],
                ['x22V', 'xᵢ²'],
                ['y22V', 'yᵢ²'],
                ['somme2V', r.orientation2V === 'vertical' ? 'Ligne Σ' : 'Colonne Σ'],
              ] as const
            ).map(([k, nom]) => (
              <label key={k} className="gabarit-coche">
                <input type="checkbox" checked={r[k]} onChange={(e) => changer({ [k]: e.target.checked })} />
                {nom}
              </label>
            ))}
          </div>
        </>
      )
    case 'dichotomie':
      return (
        <>
          <Pas nom="Étapes" valeur={r.etapesDicho} min={1} max={12} changer={(v) => changer({ etapesDicho: v })} />
          <Interrupteur nom="Ligne « f(x) = … sur … »" actif={r.fonctionDicho} changer={(v) => changer({ fonctionDicho: v })} />
          <Interrupteur nom="Colonne b − a (précision)" actif={r.longueurDicho} changer={(v) => changer({ longueurDicho: v })} />
          <p className="gabarit-aide">Colonnes a, b, m, f(m), signe, nouvel intervalle ; en-têtes renommables. Rien n’est calculé.</p>
        </>
      )
    case 'composition':
      return (
        <>
          <Segments
            nom="Ordre"
            valeur={r.ordreCompo}
            choix={[
              { v: 'fg', nom: r.troisCompo ? 'f∘g∘h' : 'f∘g' },
              { v: 'gf', nom: r.troisCompo ? 'h∘g∘f' : 'g∘f' },
            ]}
            changer={(v) => changer({ ordreCompo: v })}
          />
          <Interrupteur nom="Trois machines" actif={r.troisCompo} changer={(v) => changer({ troisCompo: v })} />
          <Interrupteur nom="Cases des domaines" actif={r.domainesCompo} changer={(v) => changer({ domainesCompo: v })} />
          <p className="gabarit-aide">Noms des machines à toucher pour les changer. Rien n’est calculé.</p>
        </>
      )
    case 'solutions':
      return (
        <>
          <Segments
            nom="Équation"
            valeur={r.equationCercle}
            choix={(['sin', 'cos', 'tan'] as EquationCercle[]).map((v) => ({ v, nom: `${v} x = ${v} α` }))}
            changer={(v) => changer({ equationCercle: v })}
          />
          <p className="gabarit-aide">Angle α tapé ou glissé ; le second point (π − α, −α ou α + π) est placé. Les solutions restent à écrire.</p>
        </>
      )
    case 'multiplicatif':
      return (
        <>
          <Pas nom="Cases" valeur={r.casesMulti} min={2} max={8} changer={(v) => changer({ casesMulti: v })} />
          <Interrupteur nom="Libellé de chaque étape au-dessus" actif={r.libellesMulti} changer={(v) => changer({ libellesMulti: v })} />
          <p className="gabarit-aide">Sous chaque case, son nombre de choix ; puis le produit. Rien n’est calculé.</p>
        </>
      )
    case 'cadre':
      return (
        <>
          <div className="gabarit-segments gabarit-segments--cadre" role="radiogroup" aria-label="Sorte de cadre">
            <span>Cadre</span>
            <span className="gabarit-segments-ctl">
              {SORTES_CADRE.map((c) => (
                <button key={c.v} type="button" role="radio" aria-checked={r.sorteCadre === c.v} style={{ ['--teinte' as string]: c.trait }} onClick={() => changer({ sorteCadre: c.v })}>
                  {c.nom}
                </button>
              ))}
            </span>
          </div>
          <Pas nom="Lignes de texte" valeur={r.lignesCadre} min={1} max={10} changer={(v) => changer({ lignesCadre: v })} />
          <Interrupteur nom="Case du titre" actif={r.titreCadre} changer={(v) => changer({ titreCadre: v })} />
        </>
      )
  }
}

/** Choix exclusifs en pastilles (« Disposition », « Forme »…). */
function Segments<T extends string>({ nom, valeur, choix, changer }: { nom: string; valeur: T; choix: { v: T; nom: string; aide?: string }[]; changer: (v: T) => void }) {
  return (
    <div className="gabarit-segments" role="radiogroup" aria-label={nom}>
      <span>{nom}</span>
      <span className="gabarit-segments-ctl">
        {choix.map((x) => (
          <button key={x.v} type="button" role="radio" aria-checked={valeur === x.v} aria-label={x.aide} onClick={() => changer(x.v)}>
            {x.nom}
          </button>
        ))}
      </span>
    </div>
  )
}

/** Menu « Gabarit ▾ » : les gabarits rangés par groupes (titre, deux colonnes, petit aperçu), à droite la taille avant de
 * poser, puis « Poser sur la page ». */
export function MenuGabarit({ projection, annotations, page, setOutils, id }: { projection: Projection; annotations: MagasinAnnotations; page: PageBlanche; setOutils: SetOutils; id: string }) {
  const [choix, setChoix] = useState(() => lireReglages())
  const [nouveaux] = useState(() => new Set(NOUVEAUX_GABARITS.filter((t) => estNouveau(`gabarit:${t}`))))

  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const ailleurs = (e: PointerEvent) => {
      const t = e.target as Element
      if (ref.current?.contains(t) || t.closest?.('[data-bouton-gabarit]')) return
      setOutils((o) => ({ ...o, menuGabarit: false }))
    }
    window.addEventListener('pointerdown', ailleurs, true)
    return () => window.removeEventListener('pointerdown', ailleurs, true)
  }, [setOutils])
  const changer = (p: Partial<ReglagesGabarit>) =>
    setChoix((c) => {
      const n = { type: c.type, r: reglagesComplets({ ...c.r, ...p }) }
      retenirReglages(n.type, n.r)
      return n
    })
  const apercu = useMemo(() => {
    const g = nouveauGabarit(choix.type, choix.r, 'apercu')
    return { g, d: disposer(g) }
  }, [choix])
  const poser = () => {
    const g = nouveauGabarit(choix.type, choix.r, nouvelId(projection.id))
    const t = transfoPage(page)
    const [x, y] = versPage(t, [g.x, g.y])
    const pose = { ...g, x, y, k: Math.round((g.k / zoomDe(t)) * 1000) / 1000 }
    annotations.ajouter(clePageBlanche(page.id), pose)
    if (NOUVEAUX_GABARITS.includes(choix.type)) marquerVu(`gabarit:${choix.type}`)
    setOutils((o) => ({ ...o, menuGabarit: false, stylo: false, palette: false }))
    selectionnerObjet(pose.id)
  }
  const ka = Math.min(272 / apercu.d.w, 128 / apercu.d.h)
  return (
    <div ref={ref} id={id} className="menu-gabarit projection-interactif" role="dialog" aria-label="Poser un gabarit sur la page" onClick={(e) => e.stopPropagation()}>
      <div className="gabarit-liste" role="radiogroup" aria-label="Gabarit">
        {GROUPES_MENU.map((groupe) => (
          <div key={groupe.nom} className="gabarit-groupe" role="group" aria-label={groupe.nom}>
            <p className="gabarit-groupe-titre" aria-hidden="true">
              {groupe.nom}
            </p>
            <div className="gabarit-groupe-items">
              {groupe.types.map((type) => (
                <button
                  key={type}
                  type="button"
                  role="radio"
                  aria-checked={choix.type === type}
                  className="gabarit-item"
                  onClick={() =>
                    setChoix((c) => {
                      retenirReglages(type, c.r)
                      return { type, r: c.r }
                    })
                  }
                >
                  <MiniGabarit type={type} />
                  <span className="gabarit-item-nom">{NOMS_GABARITS[type]}</span>
                  {NOUVEAUX_GABARITS.includes(type) && nouveaux.has(type) && <span className="pastille-nouveau">nouveau</span>}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="gabarit-reglages">
        <p className="gabarit-titre">{NOMS_GABARITS[choix.type]}</p>
        <ReglagesType type={choix.type} r={choix.r} changer={changer} />
        <div className="gabarit-apercu" aria-hidden="true">
          <div style={{ width: apercu.d.w * ka, height: apercu.d.h * ka }}>
            <div style={{ width: apercu.d.w, height: apercu.d.h, transform: `scale(${ka})`, transformOrigin: '0 0' }}>
              <DessinGabarit g={apercu.g} d={apercu.d} exporter />
            </div>
          </div>
        </div>
        <button type="button" className="gabarit-poser" onClick={poser}>
          Poser sur la page
        </button>
      </div>
    </div>
  )
}

/** Abonnement au presse-papier de « Copier » (bouton « Coller » de la petite barre). */
function useCopie() {
  const [, setN] = useState(0)
  useEffect(() => abonnerCopie(() => setN((n) => n + 1)), [])
  return lireCopie()
}

/** Boutons ajoutés à la petite barre de l'écran blanc, après « fond ▾ » : « Gabarit ▾ » et « Coller » (s'il y a une copie). */
export function BoutonsGabaritColler({ projection, annotations, page, outils, setOutils, idMenu }: { projection: Projection; annotations: MagasinAnnotations; page: PageBlanche; outils: OutilsLocaux; setOutils: SetOutils; idMenu: string }) {
  const copie = useCopie()
  return (
    <>
      <button
        type="button"
        data-bouton-gabarit=""
        className={`projection-outil blanc-gabarit${outils.menuGabarit ? ' actif' : ''}`}
        aria-haspopup="dialog"
        aria-expanded={!!outils.menuGabarit}
        aria-controls={idMenu}
        title="Poser un gabarit : tableaux de signes, de variations, de valeurs, grille de Horner, composition, dichotomie, tableau statistique, histogramme, deux variables, boîte à moustaches, double entrée, loi de X, arbre, Venn, triangle de Pascal, principe multiplicatif, droite graduée, triangle, cercle trigonométrique, solutions sur le cercle, plan de Gauss, tableau libre, cadres du cours"
        onClick={() => setOutils((o) => ({ ...o, menuGabarit: !o.menuGabarit, menuFond: false, traceur: false, palette: false, nuancier: false }))}
      >
        <PictoBlanc nom="gabarit" /> Gabarit
        <Pictogramme nom="chevron-bas" taille={16} />
      </button>
      {copie && (
        <button
          type="button"
          className="projection-outil blanc-coller"
          title="Coller le morceau copié sur cette page"
          onClick={() => {
            const m = placerMorceau(copie, nouvelId(projection.id))
            const t = transfoPage(page)
            const [x, y] = versPage(t, [m.x, m.y])
            const pose = { ...m, x, y, k: Math.round((m.k / zoomDe(t)) * 100) / 100 }
            annotations.ajouter(clePageBlanche(page.id), pose)
            setOutils((o) => ({ ...o, stylo: false, palette: false, menuGabarit: false, menuFond: false }))
            selectionnerObjet(pose.id)
          }}
        >
          <PictoBlanc nom="coller" /> Coller
        </button>
      )}
    </>
  )
}
