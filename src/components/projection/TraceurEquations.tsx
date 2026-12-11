import { useEffect, useId, useMemo, useState } from 'react'
import { elementsAffiches } from '../../lib/projection/appelsFonctions'
import { MathInline } from '../Math'
import { normaliserSigneMoins } from '../../lib/normaliserSaisie'
import type { Courbe, ElementAnnotation, PageBlanche } from '../../lib/projection/annotations'
import {
  COMMENTAIRES,
  coniqueDe,
  egal,
  latexAvecValeurs,
  equationCartesienne,
  lireBornesT,
  lireCourbeElement,
  lireParametree,
  NOMS_SORTES,
  pointSurConique,
  pointsProfonds,
  rayonsFocaux,
  sorteDe,
  T_A_DEFAUT,
  T_DE_DEFAUT,
  valeurT,
} from '../../lib/projection/equations'
import type { Ligne, SorteCourbe } from '../../lib/projection/equations'
import { COULEUR_DIRECTRICES, COULEUR_ASYMPTOTES, COULEUR_FOYERS, COULEUR_SOMMETS, commentaireActif, coniqueCourbe, systemeRegions } from '../../lib/projection/equationsPeinture'
import { versPxX, versPxY } from '../../lib/projection/traceur'
import type { Repere } from '../../lib/projection/traceur'
import { debutAnimationDe, estAnimee, PARAMETRE_DEFAUT, surCran, valeurAnimeeDe, valeursCourbe } from '../../lib/projection/traceurEnrichi'
import type { Parametre } from '../../lib/projection/traceurEnrichi'
import { repereVue } from '../../lib/projection/vue'
import type { MagasinAnnotations } from './magasinAnnotations'
import type { Projection } from './useProjection'
import { PictoBlanc } from './PictosEcranBlanc'
import { CadreTraceur, useCadresInteractifs } from './CadresDeplacables'
import { cleCadre, placeCadre, positionsCadres } from '../../lib/projection/cadres'
import './ecran-blanc.css'

/**
 * Traceur, planche 2 de « projection 2 » (validée le 29/11/2026) : ce que la case unique a reconnu (badge), panneau d'une
 * conique (résumé, commentaires TOUS décochés d'office, grisés avec leur raison quand ils ne s'appliquent pas), régions
 * (système et/ou, « Montrer aussi l'exclu », légende des motifs), courbe paramétrée (x(t), y(t), t de … à …, t qui avance,
 * point M(t) et sa trace, équation cartésienne sur demande), étiquettes sur le repère (écran et export).
 */

const borne = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
const texteT = (v: number) => {
  const r = Math.round(v * 10) / 10
  return `${Math.abs(v - r) < 1e-9 ? '=' : '≈'} ${String(r === 0 ? 0 : r).replace('.', ',').replace('-', '−')}`
}

/** Mots du badge : « équation en x et y », lettres en KaTeX. */
export function BadgeGenre({ sorte }: { sorte: SorteCourbe }) {
  const morceaux = NOMS_SORTES[sorte].split(/\b([xy])\b/)
  return (
    <span className="traceur-etiquette-douce traceur-genre" data-sorte={sorte}>
      {morceaux.map((m, i) => (i % 2 ? <MathInline key={i} tex={m} /> : m))}
    </span>
  )
}

/** Valeurs du moment (animation comprise) : le panneau suit 10 fois par seconde pendant l'animation. */
function useSuiviAnimation(c: Courbe) {
  const [, setTic] = useState(0)
  const anime = estAnimee(c)
  useEffect(() => {
    if (!anime) return
    const t = window.setInterval(() => setTic((n) => n + 1), 100)
    return () => window.clearInterval(t)
  }, [anime])
}

// ---------- conique ----------

export function PanneauConique({ annotations, cle, courbe, page }: { annotations: MagasinAnnotations; cle: string; courbe: Courbe; page: PageBlanche }) {
  useSuiviAnimation(courbe)
  const kc = coniqueCourbe(courbe, page)
  if (!kc) {
    const v = valeursCourbe(courbe)
    const k = coniqueDe(lireCourbeElement(courbe, page.angle, v), page.angle, v ?? {})
    return k?.genre === 'autre' ? <p className="traceur-aide conique-raison">{k.raison}</p> : null
  }
  const { el } = kc
  return (
    <div className="conique" role="group" aria-label={`${el.titre} : commentaires`}>
      <div className="conique-resume" data-tex={el.resume.join(' | ')}>
        <span>
          <strong>{el.titre}</strong> · <MathInline tex={el.resume[0]} />
        </span>
        {el.resume[1] && <MathInline tex={el.resume[1]} />}
      </div>
      <p className="params-titre">Commentaires (décochés d’office)</p>
      <div className="conique-cases">
        {COMMENTAIRES.map((c) => {
          const cas = el.cases[c]
          const grise = cas.raison !== null
          return (
            <label key={c} className={`traceur-case conique-case${grise ? ' grise' : ''}`} data-commentaire={c}>
              <input
                type="checkbox"
                disabled={grise}
                checked={!grise && !!courbe.commentaires?.[c]}
                onChange={(e) => {
                  annotations.noterModif(cle, courbe)
                  annotations.remplacer(cle, { ...courbe, commentaires: { ...courbe.commentaires, [c]: e.target.checked } })
                }}
              />
              {cas.nom}
              {grise && <span className="conique-raison-case"> · {cas.raison}</span>}
            </label>
          )
        })}
      </div>
      {courbe.commentaires?.foyers && el.rayons && <p className="traceur-aide">Glisser le point M sur la courbe : les rayons focaux suivent.</p>}
    </div>
  )
}

// ---------- régions ----------

export function PanneauRegions({ projection, page, nombre }: { projection: Projection; page: PageBlanche; nombre: number }) {
  const ou = !!page.regions?.ou
  const exclu = !page.regions?.sansExclu
  const maj = (r: NonNullable<PageBlanche['regions']>) => projection.majPage({ regions: { ou, sansExclu: !exclu, ...r } })
  return (
    <div className="regions" role="group" aria-label="Régions">
      {nombre >= 2 && (
        <>
          <p className="params-titre">Garder les points qui vérifient</p>
          <div className="traceur-groupe regions-systeme" role="radiogroup" aria-label="Système d’inéquations">
            <button type="button" role="radio" aria-checked={!ou} className="projection-duree traceur-choix" onClick={() => maj({ ou: false })}>
              les deux (et)
            </button>
            <button type="button" role="radio" aria-checked={ou} className="projection-duree traceur-choix" onClick={() => maj({ ou: true })}>
              l’une ou l’autre (ou)
            </button>
          </div>
        </>
      )}
      <label className="traceur-case">
        <input type="checkbox" checked={exclu} onChange={(e) => maj({ sansExclu: !e.target.checked })} />
        Montrer aussi l’exclu
      </label>
      <div className="regions-legende">
        <span>
          <span className="motif motif--garde" aria-hidden="true" /> gardé
          {exclu && (
            <>
              <span className="motif motif--exclu" aria-hidden="true" /> exclu
            </>
          )}
        </span>
        <span>bord plein : compris · pointillé : exclu</span>
      </div>
    </div>
  )
}

// ---------- courbe paramétrée ----------

/** Paramètres d'une courbe après une nouvelle saisie : on garde les réglages des lettres déjà là. */
export function paramsPour(lettres: string[], anciens: Record<string, Parametre> = {}): Record<string, Parametre> {
  return Object.fromEntries(lettres.map((n) => [n, anciens[n] ?? { ...PARAMETRE_DEFAUT }]))
}

/** Paramètre t : de la borne de départ à l'autre, pas fin (le point avance sans à-coups). */
export function parametreT(de: number, a: number, v?: number): Parametre {
  return { min: de, max: a, pas: 0.01, v: v === undefined ? a : borne(v, de, a) }
}

function ChampTexte({ etiquette, valeur, appliquer, largeur }: { etiquette: React.ReactNode; valeur: string; appliquer: (t: string) => string | null; largeur?: number }) {
  const [t, setT] = useState(valeur)
  const [erreur, setErreur] = useState<string | null>(null)
  const id = useId()
  useEffect(() => setT(valeur), [valeur])
  const valider = () => {
    if (t === valeur) return setErreur(null)
    setErreur(appliquer(t))
  }
  return (
    <div className="traceur-champ param-champ">
      <label htmlFor={id}>{etiquette}</label>
      <input
        id={id}
        className="traceur-saisie"
        style={largeur ? { flex: `0 1 ${largeur}px` } : undefined}
        type="text"
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        value={t}
        aria-invalid={erreur ? true : undefined}
        onChange={(e) => {
          setT(normaliserSigneMoins(e.target.value))
          setErreur(null)
        }}
        onBlur={valider}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault()
            valider()
          }
        }}
      />
      {erreur && (
        <p className="traceur-erreur" role="alert">
          {erreur}
        </p>
      )}
    </div>
  )
}

export function PanneauParametree({ annotations, cle, courbe, page }: { annotations: MagasinAnnotations; cle: string; courbe: Courbe; page: PageBlanche }) {
  useSuiviAnimation(courbe)
  const maj = (n: Courbe) => {
    annotations.noterModif(cle, courbe)
    annotations.remplacer(cle, n)
  }
  const bornes = lireBornesT(courbe.tDe, courbe.tA) ?? { de: 0, a: 2 * Math.PI }
  const pT = courbe.params?.t ?? parametreT(bornes.de, bornes.a)
  const enCours = courbe.animation?.nom === 't'
  const maintenant = Date.now()
  const t = enCours && courbe.animation ? valeurAnimeeDe(courbe, 't', pT, courbe.animation.debut, maintenant) : pT.v
  const valeurs = valeursCourbe(courbe, maintenant)
  const l = lireCourbeElement(courbe, page.angle, valeurs)
  const cart = l.ok && l.sorte === 'parametree' ? equationCartesienne(l.arbreX, l.arbreY, page.angle, valeurs ?? {}) : null
  /** Arrête l'animation de t (valeur du moment gardée). */
  const arrete = (c: Courbe): Courbe => (c.animation?.nom === 't' && c.params?.t ? { ...c, params: { ...c.params, t: { ...c.params.t, v: surCran(valeurAnimeeDe(c, 't', c.params.t, c.animation.debut, Date.now()), c.params.t) } }, animation: null } : c)
  const changerExpr = (quoi: 'x' | 'y', texte: string): string | null => {
    const [sx, sy] = quoi === 'x' ? [texte, courbe.saisieY ?? ''] : [courbe.saisie, texte]
    const lu = lireParametree(sx, sy, page.angle)
    if (!lu.ok) return lu.erreur
    const params = { ...paramsPour(lu.params, courbe.params), t: pT }
    maj({ ...courbe, saisie: lu.saisie, saisieY: lu.ok && lu.sorte === 'parametree' ? lu.saisieY : sy, params })
    return null
  }
  const changerBorne = (quoi: 'de' | 'a', texte: string): string | null => {
    const [de, a] = quoi === 'de' ? [texte, courbe.tA ?? T_A_DEFAUT] : [courbe.tDe ?? T_DE_DEFAUT, texte]
    const b = lireBornesT(de, a)
    if (!b) return 'Deux nombres, le premier plus petit (« 2π », « pi » acceptés).'
    const c = arrete(courbe)
    maj({ ...c, tDe: de.trim(), tA: a.trim(), params: { ...c.params, t: parametreT(b.de, b.a, quoi === 'a' && pT.v === pT.max ? b.a : pT.v) } })
    return null
  }
  return (
    <div className="parametree" role="group" aria-label="Courbe paramétrée">
      <ChampTexte etiquette={<MathInline tex="x(t) =" />} valeur={courbe.saisie} appliquer={(s) => changerExpr('x', s)} />
      <ChampTexte etiquette={<MathInline tex="y(t) =" />} valeur={courbe.saisieY ?? ''} appliquer={(s) => changerExpr('y', s)} />
      <div className="parametree-bornes">
        <ChampTexte etiquette={<MathInline tex="t \text{ de}" />} valeur={courbe.tDe ?? T_DE_DEFAUT} appliquer={(s) => changerBorne('de', s)} largeur={90} />
        <ChampTexte etiquette="à" valeur={courbe.tA ?? T_A_DEFAUT} appliquer={(s) => changerBorne('a', s)} largeur={90} />
      </div>
      <div className="param-ligne">
        <button
          type="button"
          className={`param-lire${enCours ? ' actif' : ''}`}
          aria-label={enCours ? 'Arrêter t' : 'Faire avancer t : le point M(t) laisse sa trace'}
          title={enCours ? 'Arrêter' : 'Faire avancer t (environ 6 s)'}
          onClick={() => {
            const c = arrete(courbe)
            const p = c.params?.t ?? pT
            maj(enCours ? c : { ...c, params: { ...c.params, t: p }, pointTrace: c.pointTrace === false ? true : c.pointTrace, animation: { nom: 't', debut: debutAnimationDe(c, 't', p, Date.now()) } })
          }}
        >
          <PictoBlanc nom={enCours ? 'pause' : 'lecture'} taille={16} />
        </button>
        <input
          type="range"
          className="param-curseur"
          aria-label="Valeur de t"
          min={pT.min}
          max={pT.max}
          step={pT.pas}
          value={t}
          onChange={(e) => {
            const c = arrete(courbe)
            annotations.remplacer(cle, { ...c, params: { ...c.params, t: { ...pT, v: surCran(Number(e.target.value), pT) } } })
          }}
        />
        <span className="param-valeur parametree-t" aria-live="off">
          t {texteT(t)}
        </span>
      </div>
      <label className="traceur-case">
        <input type="checkbox" checked={courbe.pointTrace !== false} onChange={(e) => maj({ ...courbe, pointTrace: e.target.checked })} />
        Point <MathInline tex="M(t)" /> et sa trace
      </label>
      <label className={`traceur-case${cart ? '' : ' grise'}`}>
        <input type="checkbox" disabled={!cart} checked={!!cart && !!courbe.cartesienne} onChange={(e) => maj({ ...courbe, cartesienne: e.target.checked })} />
        Équation cartésienne
        {!cart && <span className="conique-raison-case"> · pas connue ici</span>}
      </label>
    </div>
  )
}

// ---------- étiquettes sur le repère (écran et export) ----------

function largeur(latex: string, taille: number) {
  const visible = latex.replace(/\\(left|right|text|mathrm|,|;|quad|qquad|approx|equiv|frac|dfrac)/g, ' ').replace(/\\[a-zA-Z]+/g, 'x').replace(/[{}\\^_]/g, '')
  return 20 + visible.length * taille * 0.5
}

/** Point visible d'une droite a x + b y = c, le plus près de la position préférée (px). */
function pointVisible(l: Pick<Ligne, 'a' | 'b' | 'c'>, r: Repere, prefere: [number, number]): [number, number] | null {
  const n = Math.hypot(l.a, l.b) || 1
  const [x0, y0] = [(l.a * l.c) / (n * n), (l.b * l.c) / (n * n)]
  const [dx, dy] = [-l.b / n, l.a / n]
  let best: [number, number] | null = null
  let d = Infinity
  const L = 40 * Math.max(r.ex, r.ey)
  for (let i = -400; i <= 400; i++) {
    const s = (i / 400) * L
    const p: [number, number] = [versPxX(x0 + dx * s, r), versPxY(y0 + dy * s, r)]
    if (p[0] < 40 || p[0] > 1200 || p[1] < 60 || p[1] > 540) continue
    const e = Math.hypot(p[0] - prefere[0], p[1] - prefere[1])
    if (e < d) {
      d = e
      best = p
    }
  }
  return best
}

const memoMots = new Map<string, ReturnType<typeof pointsProfonds>>()

/**
 * Étiquettes des équations, régions, coniques et paramétrées : noms des sommets / foyers, équations des directrices et
 * asymptotes, excentricité et rayons focaux en boîte, mots « gardé » / « exclu », M et t, équation du moment des curseurs.
 * Même composant à l'écran et dans l'export annoté.
 */
export function EtiquettesEquations({ elements: tous, page, instant = 0 }: { elements: ElementAnnotation[]; page: PageBlanche; instant?: number }) {
  // Courbe cachée (ajouts au lot 3 du 11/12/2026) : rien d'écrit.
  const elements = elementsAffiches(tous)
  const r = useMemo(() => repereVue(page), [page])
  void instant
  const courbes = elements.filter((e): e is Courbe => e.genre === 'courbe' && sorteDe(e) !== 'fonction')
  const interactif = useCadresInteractifs()
  if (courbes.length === 0) return null
  const maintenant = Date.now()
  const etiquettes: React.ReactNode[] = []
  // Cadres déplaçables (11/12/2026, `cadres.ts`) : place choisie à la main gardée dans la page, sinon place automatique.
  const positions = positionsCadres(tous)
  const boite = (cle: string, x: number, y: number, tex: string, couleur: string, taille = 24, classe = '') => {
    const l = largeur(tex, taille)
    const h = taille * 1.8
    const k = cleCadre('eq', cle)
    const [gx, gy] = placeCadre(positions, k, [x, y], l, h)
    etiquettes.push(
      <CadreTraceur key={cle} calque="eq" cle={cle} left={gx} top={gy} l={l} h={h} tex={tex} couleur={couleur} taille={taille} classe={classe} deplacee={k in positions}>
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
  let rang = 0
  const empiler = (cle: string, tex: string, couleur: string) => {
    const l = largeur(tex, 24)
    boite(cle, 640 - l / 2, 590 - rang * 58, tex, couleur)
    rang++
  }
  for (const c of courbes) {
    const s = sorteDe(c)
    const v = valeursCourbe(c, maintenant)
    // Équation / inéquation / paramétrée du moment des curseurs : « k = 2 : xy = 2 ».
    const autres = c.params ? Object.keys(c.params).filter((n) => n !== 't') : []
    if (v && autres.length) {
      const aff = Object.fromEntries(autres.map((k) => [k, Math.round(v[k] / c.params![k].pas) * c.params![k].pas]))
      const vals = autres.map((k) => `${k} = ${String(Number(aff[k].toFixed(4))).replace('.', '{,}').replace('-', '-')}`).join(',\\ ')
      const tex = latexAvecValeurs(c, page.angle, aff)
      if (tex) empiler(`p${c.id}`, `${vals} :\\ ${tex}`, c.couleur)
    }
    if (s === 'equation') {
      if (!c.commentaires || !Object.values(c.commentaires).some(Boolean)) continue
      const kc = coniqueCourbe(c, page, maintenant)
      if (!kc) continue
      const { k, el } = kc
      if (commentaireActif(c, el, 'sommets')) {
        if (el.centre && el.rayon) {
          const [px, py] = [versPxX(el.centre.x, r), versPxY(el.centre.y, r)]
          libre(`o${c.id}`, px - 34, py + 6, '\\Omega', COULEUR_SOMMETS, 30, 'traceur-libre traceur-nom-point')
          const [qx, qy] = [versPxX(el.centre.x + (el.rayon * Math.cos(0.6)) / 2, r), versPxY(el.centre.y + (el.rayon * Math.sin(0.6)) / 2, r)]
          libre(`r${c.id}`, qx - 10, qy - 44, `r ${egal(el.rayon)}`, COULEUR_SOMMETS, 22)
        } else
          el.sommets.forEach((p, i) => {
            const [px, py] = [versPxX(p.x, r), versPxY(p.y, r)]
            libre(`s${c.id}${i}`, px + 10, py - 46, p.nom, COULEUR_SOMMETS, 30, 'traceur-libre traceur-nom-point')
            if (i === 0) libre(`sc${c.id}`, px + 10, py + 40, p.latex.replace(/^[^\\]*/, ''), COULEUR_SOMMETS, 20)
          })
      }
      if (commentaireActif(c, el, 'foyers')) {
        el.foyers.forEach((p, i) => {
          const [px, py] = [versPxX(p.x, r), versPxY(p.y, r)]
          libre(`f${c.id}${i}`, px - 12, py + 12, p.nom, COULEUR_FOYERS, 30, 'traceur-libre traceur-nom-point')
        })
        const M = pointSurConique(k, c.pointM)
        const rf = M && rayonsFocaux(el, M)
        if (M && rf) {
          libre(`m${c.id}`, versPxX(M[0], r) + 14, versPxY(M[1], r) - 50, 'M', '#182430', 30, 'traceur-libre traceur-nom-point')
          if (rf.H) libre(`h${c.id}`, versPxX(rf.H[0], r) - 34, versPxY(rf.H[1], r) - 20, 'H', '#4a5560', 26, 'traceur-libre traceur-nom-point')
          empiler(`rf${c.id}`, rf.latex, '#182430')
        }
      }
      if (commentaireActif(c, el, 'directrices'))
        el.directrices.forEach((d, i) => {
          const p = pointVisible(d, r, [i === 0 ? 1100 : 180, 480])
          if (p) libre(`d${c.id}${i}`, p[0] + (i === 0 ? -largeur(d.latex, 22) - 8 : 10), p[1] - 10, d.latex, COULEUR_DIRECTRICES, 22)
        })
      if (commentaireActif(c, el, 'asymptotes'))
        el.asymptotes.forEach((a, i) => {
          const p = pointVisible(a, r, [1150, i === 0 ? 120 : 500])
          if (p) libre(`a${c.id}${i}`, p[0] - largeur(a.latex, 22) - 10, p[1] + (i === 0 ? 8 : -40), a.latex, COULEUR_ASYMPTOTES, 22)
        })
      if (commentaireActif(c, el, 'excentricite')) boite(`e${c.id}`, 1260 - largeur(el.latexE, 26), 76, el.latexE, COULEUR_DIRECTRICES, 26, 'traceur-boite--e')
    } else if (s === 'parametree') {
      const l = lireCourbeElement(c, page.angle, v)
      if (!l.ok || l.sorte !== 'parametree') continue
      if (c.pointTrace !== false) {
        const t = valeurT(c, v)
        if (t !== null) {
          const [X, Y] = [l.X(t), l.Y(t)]
          if (!Number.isNaN(X) && !Number.isNaN(Y)) {
            const [mx, my] = [versPxX(X, r), versPxY(Y, r)]
            libre(`m${c.id}`, mx - 38, my - 52, 'M', c.couleur, 30, 'traceur-libre traceur-nom-point')
            libre(`t${c.id}`, mx + 12, my - 74, `t ${texteT(t).replace('≈', '\\approx').replace(',', '{,}').replace('−', '-')}`, c.couleur, 26)
          }
        }
      }
      if (!autres.length) empiler(`mt${c.id}`, l.latex, c.couleur)
      if (c.cartesienne) {
        const eq = equationCartesienne(l.arbreX, l.arbreY, page.angle, v ?? {})
        if (eq) empiler(`ca${c.id}`, eq.latex, c.couleur)
      }
    }
  }
  // Mots « gardé » / « exclu » (une fois pour tout le système).
  const sys = systemeRegions(elements.filter((e): e is Courbe => e.genre === 'courbe'), page, maintenant)
  if (sys) {
    let p = memoMots.get(sys.cle)
    if (!p) {
      p = pointsProfonds(sys.H, r)
      if (memoMots.size > 30) memoMots.delete(memoMots.keys().next().value as string)
      memoMots.set(sys.cle, p)
    }
    if (p.garde)
      etiquettes.push(
        <span key="mot-garde" className="traceur-mot-region traceur-mot-region--garde" style={{ left: borne(p.garde[0] - 50, 4, 1170), top: borne(p.garde[1] - 22, 4, 670) }} aria-hidden="true">
          gardé
        </span>,
      )
    if (p.exclu && !page.regions?.sansExclu)
      etiquettes.push(
        <span key="mot-exclu" className="traceur-mot-region traceur-mot-region--exclu" style={{ left: borne(p.exclu[0] - 46, 4, 1170), top: borne(p.exclu[1] - 22, 4, 670) }} aria-hidden="true">
          exclu
        </span>,
      )
  }
  if (etiquettes.length === 0) return null
  return (
    <div className="traceur-calque traceur-calque--enrichi traceur-calque--equations" aria-hidden={interactif ? undefined : 'true'}>
      {etiquettes}
    </div>
  )
}
