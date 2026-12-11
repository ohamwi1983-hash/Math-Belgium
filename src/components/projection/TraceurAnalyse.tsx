import { useEffect, useId, useState } from 'react'
import { MathInline } from '../Math'
import { normaliserSigneMoins } from '../../lib/normaliserSaisie'
import { clePageBlanche } from '../../lib/projection/annotations'
import type { Courbe, ElementAnnotation, PageBlanche } from '../../lib/projection/annotations'
import { estFonction } from '../../lib/projection/equations'
import { estNouveau, marquerVu } from '../../lib/projection/gabarits'
import { xMax, xMin } from '../../lib/projection/traceur'
import { calculerTangente, fonctionCourbe, latexNombre } from '../../lib/projection/traceurEnrichi'
import type { Aire } from '../../lib/projection/traceurEnrichi'
import { graduations, repereVue, vueDe } from '../../lib/projection/vue'
import {
  aLaLimite,
  asymptotesCourbe,
  calculerRectangles,
  calculerSecante,
  COULEUR_DERIVEE,
  COULEUR_DERIVEE2,
  derivee2En,
  deriveeAnimee,
  deriveeEn,
  DUREE_RECTANGLES,
  H_MAX,
  H_MIN,
  hPermis,
  hSecante,
  LATEX_RELATION,
  latexCoteAsymptote,
  latexQuotient,
  latexSolution,
  METHODES_RIEMANN,
  N_MAX,
  nRectangles,
  rectanglesAnimes,
  rectanglesDe,
  RELATIONS,
  resoudreElement,
  secanteAnimee,
  texteAsymptote,
  texteNombre,
  xDerivee,
} from '../../lib/projection/analyse'
import type { Derivee, MethodeRiemann, Rectangles, RelationResolution, Resolution, Secante } from '../../lib/projection/analyse'
import type { OutilsLocaux } from './BarreOutils'
import type { MagasinAnnotations } from './magasinAnnotations'
import { useVersionAnnotations } from './magasinAnnotations'
import { ChampValeur, ChoixCourbe, useChoixCourbe, xDepart } from './champsTraceur'
import { Pictogramme } from './Pictogrammes'
import { PictoBlanc } from './PictosEcranBlanc'

/*
 * Panneaux du lot 1 du traceur 2D (11/12/2026, décision du professeur : toutes les propositions retenues) — `lib/projection/analyse.ts`
 * pour les calculs, `analysePeinture.ts` pour le dessin, `EtiquettesAnalyse.tsx` pour les étiquettes :
 * - onglet Tangente : modes « Tangente » (l'écran d'avant), « Sécante → tangente », « Courbe de f′ » ;
 * - onglet Aire, « Sous une courbe » : case « Rectangles sous la courbe » (sommes de Riemann) ;
 * - onglet Courbes : case « Asymptotes de f » par fonction (décochée d'office) ;
 * - onglet « Résoudre » (nouveau, à la fin) : résolution graphique.
 * Saisie libre jamais bloquée (seul `normaliserSigneMoins`) ; toute animation est une donnée (`debut`).
 */

type SetOutils = (f: (o: OutilsLocaux) => OutilsLocaux) => void
type ModeTangente = NonNullable<OutilsLocaux['modeTangente']>

const nouvelId = () => `t${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
const estGenre = <G extends string>(g: G) => (e: ElementAnnotation) => (e as { genre?: string }).genre === g

/** Valeurs qui bougent 10 fois par seconde pendant une animation. */
function useTic(actif: boolean) {
  const [, setTic] = useState(0)
  useEffect(() => {
    if (!actif) return
    const t = window.setInterval(() => setTic((n) => n + 1), 100)
    return () => window.clearInterval(t)
  }, [actif])
}

/** Pastille « nouveau » jusqu'au premier usage (`projection:nouveautes-vues`, comme les nouveaux gabarits et fonds). */
export function useNouveau(cle: string): [boolean, () => void] {
  const [nouveau, setNouveau] = useState(() => estNouveau(cle))
  return [
    nouveau,
    () => {
      if (!nouveau) return
      marquerVu(cle)
      setNouveau(false)
    },
  ]
}
function Nouveau() {
  return <span className="pastille-nouveau">nouveau</span>
}

const fonctionsDe = (elements: ElementAnnotation[]) => elements.filter((e): e is Courbe => e.genre === 'courbe').filter(estFonction)

/** Petit bouton ▶ / ⏸ (même apparence que les curseurs des paramètres). */
function BoutonLecture({ enCours, etiquette, onClick }: { enCours: boolean; etiquette: string; onClick: () => void }) {
  return (
    <button type="button" className={`param-lire${enCours ? ' actif' : ''}`} aria-label={etiquette} title={etiquette} onClick={onClick}>
      <PictoBlanc nom={enCours ? 'pause' : 'lecture'} taille={16} />
    </button>
  )
}

// =====================================================================================================================
// Onglet Tangente : trois modes
// =====================================================================================================================

const MODES_TANGENTE: [ModeTangente, string, string | null][] = [
  ['tangente', 'Tangente', null],
  ['secante', 'Sécante → tangente', 'traceur:secante'],
  ['derivee', 'Courbe de f′', 'traceur:derivee'],
]

/** Boutons des modes de l'onglet Tangente (LOCAL : `OutilsLocaux.modeTangente`). */
export function ModesTangente({ mode, setOutils }: { mode: ModeTangente; setOutils: SetOutils }) {
  const [nSec, vuSec] = useNouveau('traceur:secante')
  const [nDer, vuDer] = useNouveau('traceur:derivee')
  return (
    <div className="aire-modes tangente-modes" role="radiogroup" aria-label="Quel outil ?">
      {MODES_TANGENTE.map(([v, l, cle]) => (
        <button
          key={v}
          type="button"
          role="radio"
          aria-checked={mode === v}
          className="projection-duree traceur-choix aire-mode"
          onClick={() => {
            if (cle === 'traceur:secante') vuSec()
            if (cle === 'traceur:derivee') vuDer()
            setOutils((o) => ({ ...o, modeTangente: v }))
          }}
        >
          {l}
          {((cle === 'traceur:secante' && nSec) || (cle === 'traceur:derivee' && nDer)) && <Nouveau />}
        </button>
      ))}
    </div>
  )
}

// ---------- sécante → tangente ----------

export function PanneauSecante({ annotations, page }: { annotations: MagasinAnnotations; page: PageBlanche }) {
  useVersionAnnotations(annotations)
  const cle = clePageBlanche(page.id)
  const elements = annotations.pages.get(cle) ?? []
  const courbes = fonctionsDe(elements)
  const [choix, setChoix] = useChoixCourbe(courbes)
  const c = courbes.find((k) => k.id === choix)
  const s = c ? (elements.find((e) => estGenre('secante')(e) && (e as unknown as Secante).courbe === c.id) as unknown as Secante | undefined) : undefined
  const anime = !!s && secanteAnimee(s)
  useTic(anime)
  if (!c) return <p className="traceur-aide">Tracez d’abord une courbe y = f(x) (onglet Courbes) : la sécante se pose ensuite en touchant la courbe.</p>
  const f = fonctionCourbe(c, page)
  const h = s ? hSecante(s) : 0
  const res = s && f ? calculerSecante(f, s.a, h) : null
  const tangente = s && f && res?.ok && res.limite ? calculerTangente(f, s.a) : null
  const maj = (n: Secante, etape = true) => {
    if (s && etape) annotations.noterModif(cle, s as unknown as ElementAnnotation)
    annotations.remplacer(cle, n as unknown as ElementAnnotation)
  }
  const arrete = (x: Secante): Secante => (x.animation ? { ...x, h: Math.round(hSecante(x) * 1e4) / 1e4 || H_MIN, animation: null } : x)
  const lancer = () => {
    if (!s) return
    if (anime) return maj(arrete(s))
    // À la limite : on repart de la valeur de départ de la dernière approche (ou 2).
    const de = aLaLimite(h) ? hPermis((s.animation?.de ?? 2) * Math.sign(h), Math.sign(h) < 0 ? -1 : 1) : h
    maj({ ...s, h: de, animation: { debut: Date.now(), de } })
  }
  const nom = c.nom
  return (
    <>
      <ChoixCourbe courbes={courbes} choix={c.id} setChoix={setChoix} />
      <label className="traceur-case">
        <input
          type="checkbox"
          checked={!!s}
          onChange={(e) => {
            if (e.target.checked) {
              const pas = graduations(vueDe(page)).pasX
              annotations.ajouter(cle, { genre: 'secante', id: nouvelId(), courbe: c.id, a: xDepart(page), h: hPermis(2 * pas), animation: null } as unknown as ElementAnnotation)
            } else if (s) annotations.retirer(cle, s.id)
          }}
        />
        Sécante à <MathInline tex={nom} />
        <span className="traceur-etiquette-douce">5e</span>
      </label>
      {s && (
        <>
          <ChampValeur etiquette={<MathInline tex="a =" />} valeur={s.a} appliquer={(v) => maj({ ...arrete(s), a: v })} />
          <div className="param-ligne secante-h">
            <BoutonLecture enCours={anime} etiquette={anime ? 'Arrêter l’animation de h' : `Animer h vers 0 (${h < 0 ? 'par la gauche' : 'par la droite'}, jusqu’à ${h < 0 ? '−' : ''}0,01)`} onClick={lancer} />
            <input
              type="range"
              className="param-curseur"
              aria-label="Valeur de h"
              min={-H_MAX}
              max={H_MAX}
              step={0.01}
              value={h}
              onChange={(e) => {
                const v = Number(e.target.value)
                // h = 0 interdit : on s'arrête à ±0,01 du côté d'où l'on vient.
                maj({ ...s, h: hPermis(v, h < 0 ? -1 : 1), animation: null }, false)
              }}
            />
            <span className="param-valeur param-valeur--fixe" data-h={h}>
              h = {texteNombre(h, anime ? 3 : 2)}
            </span>
          </div>
          <div className="secante-actions">
            <button type="button" className="projection-duree traceur-choix" onClick={() => maj({ ...arrete(s), h: -hSecante(s) })} title="h devient −h : B passe de l’autre côté de A">
              Changer de côté
            </button>
            <ChampValeur etiquette={<MathInline tex="h =" />} valeur={h} appliquer={(v) => maj({ ...arrete(s), h: hPermis(v, h < 0 ? -1 : 1) })} />
          </div>
          {res &&
            (res.ok ? (
              <div className="tangente-resultat secante-resultat" aria-live="polite" data-tex={res.latexTaux}>
                <MathInline tex={`${latexQuotient(nom, s.a, h)} ${res.latexTaux}`} />
                <span className="tangente-detail">
                  taux de variation · <MathInline tex={res.latexA} /> · <MathInline tex={res.latexB} />
                </span>
              </div>
            ) : (
              <p className="traceur-erreur" role="status">
                {res.erreur}
              </p>
            ))}
          {tangente?.ok && (
            <div className="tangente-resultat secante-limite" data-tex={tangente.latexEquation}>
              <span className="tangente-detail">
                h = ±0,01 : la sécante se confond avec la tangente en <MathInline tex={`a = ${latexNombre(s.a)}`} />
              </span>
              <MathInline tex={tangente.latexEquation} />
              <span className="tangente-detail">
                pente <MathInline tex={`${nom}'(${latexNombre(s.a)}) = ${tangente.latexPente}`} />
              </span>
            </div>
          )}
        </>
      )}
      <p className="traceur-aide">h ne vaut jamais 0 (on diviserait par 0) : l’animation s’arrête à ±0,01. Glisser A le long de la courbe, ou B pour changer h.</p>
    </>
  )
}

// ---------- courbe de la dérivée qui se dessine ----------

function parcoursVue(page: PageBlanche): [number, number] {
  const r = repereVue(page)
  const [u, v] = [xMin(r), xMax(r)]
  const marge = (v - u) * 0.02
  return [u + marge, v - marge]
}

export function PanneauDerivee({ annotations, page }: { annotations: MagasinAnnotations; page: PageBlanche }) {
  useVersionAnnotations(annotations)
  const cle = clePageBlanche(page.id)
  const elements = annotations.pages.get(cle) ?? []
  const courbes = fonctionsDe(elements)
  const [choix, setChoix] = useChoixCourbe(courbes)
  const c = courbes.find((k) => k.id === choix)
  const d = c ? (elements.find((e) => estGenre('derivee')(e) && (e as unknown as Derivee).courbe === c.id) as unknown as Derivee | undefined) : undefined
  const anime = !!d && deriveeAnimee(d)
  useTic(anime)
  if (!c) return <p className="traceur-aide">Tracez d’abord une courbe y = f(x) (onglet Courbes).</p>
  const f = fonctionCourbe(c, page)
  const maj = (n: Derivee, etape = true) => {
    if (d && etape) annotations.noterModif(cle, d as unknown as ElementAnnotation)
    annotations.remplacer(cle, n as unknown as ElementAnnotation)
  }
  const xc = d ? xDerivee(d) : 0
  const fin = d ? Math.max(d.de, d.a) : 0
  const debut = d ? Math.min(d.de, d.a) : 0
  const lancer = () => {
    if (!d) return
    if (anime) return maj({ ...d, x: xc, animation: null })
    const depart = xc >= fin - 1e-9 ? debut : xc
    maj({ ...d, x: depart, animation: { debut: Date.now(), depart } })
  }
  const m = f && d ? deriveeEn(f, xc) : NaN
  const m2 = f && d?.seconde ? derivee2En(f, xc) : NaN
  const nom = c.nom
  return (
    <>
      <ChoixCourbe courbes={courbes} choix={c.id} setChoix={setChoix} />
      <label className="traceur-case">
        <input
          type="checkbox"
          checked={!!d}
          onChange={(e) => {
            if (e.target.checked) {
              const [u, v] = parcoursVue(page)
              annotations.ajouter(cle, { genre: 'derivee', id: nouvelId(), courbe: c.id, de: u, a: v, x: u, seconde: false, animation: { debut: Date.now(), depart: u } } as unknown as ElementAnnotation)
            } else if (d) annotations.retirer(cle, d.id)
          }}
        />
        Courbe de la dérivée de <MathInline tex={nom} />
        <span className="traceur-etiquette-douce">5e</span>
      </label>
      {d && (
        <>
          <div className="param-ligne">
            <BoutonLecture enCours={anime} etiquette={anime ? 'Arrêter le point' : xc >= fin - 1e-9 ? 'Redessiner la courbe de la dérivée' : 'Faire avancer le point'} onClick={lancer} />
            <input
              type="range"
              className="param-curseur"
              aria-label="Position du point (abscisse x)"
              min={debut}
              max={fin}
              step={(fin - debut) / 400}
              value={xc}
              onChange={(e) => {
                // Posé au dixième de graduation (comme le point glissé) : x = 1, pas 0,9987.
                const pas = graduations(vueDe(page)).pasX / 10
                const v = Math.round(Number(e.target.value) / pas) * pas
                maj({ ...d, x: Math.max(debut, Math.min(fin, Number(v.toFixed(10)))), animation: null }, false)
              }}
            />
            <span className="param-valeur param-valeur--fixe">x = {texteNombre(xc)}</span>
          </div>
          <div className="secante-actions">
            <button
              type="button"
              className="projection-duree traceur-choix"
              title="Le parcours reprend les bords de la vue actuelle et le point repart de la gauche"
              onClick={() => {
                const [u, v] = parcoursVue(page)
                maj({ ...d, de: u, a: v, x: u, animation: { debut: Date.now(), depart: u } })
              }}
            >
              Recommencer
            </button>
          </div>
          <div className="tangente-resultat" aria-live="off" data-tex={Number.isFinite(m) ? latexNombre(m) : ''}>
            {Number.isFinite(m) ? (
              <>
                <span className="tangente-detail">pente de la tangente en ce point :</span>
                <MathInline tex={`${nom}'(${latexNombre(xc)}) ${latexNombre(m).startsWith('\\approx') ? '' : '= '}${latexNombre(m)}`} />
                <span className="tangente-detail">
                  le point <MathInline tex={`\\left(x\\,;\\,${nom}'(x)\\right)`} /> laisse sa trace : la courbe de <MathInline tex={`${nom}'`} />
                </span>
              </>
            ) : (
              <span className="tangente-detail">Pas de tangente en ce point (bord du domaine, point anguleux ou tangente verticale) : la trace s’interrompt.</span>
            )}
          </div>
          <label className="traceur-case">
            <input type="checkbox" checked={d.seconde} onChange={(e) => maj({ ...d, seconde: e.target.checked })} />
            Aussi <MathInline tex={`${nom}''`} /> (même principe sur <MathInline tex={`${nom}'`} />)
          </label>
          {d.seconde && Number.isFinite(m2) && (
            <p className="traceur-aide" style={{ color: COULEUR_DERIVEE2 }}>
              <MathInline tex={`${nom}''(${latexNombre(xc)}) ${latexNombre(m2).startsWith('\\approx') ? '' : '= '}${latexNombre(m2)}`} /> : pente de la tangente à <MathInline tex={`${nom}'`} />
            </p>
          )}
        </>
      )}
      <p className="traceur-aide">
        Le point glisse de gauche à droite (8 s) ; sa tangente en rouge ; le point <span style={{ color: COULEUR_DERIVEE }}>(x ; pente)</span> dessine <MathInline tex={`${nom}'`} />. Glisser le point sur la courbe pour l’arrêter où l’on veut.
      </p>
    </>
  )
}

// =====================================================================================================================
// Onglet Aire, « Sous une courbe » : rectangles (sommes de Riemann)
// =====================================================================================================================

export function PanneauRectangles({ aire, annotations, cle, page }: { aire: Aire; annotations: MagasinAnnotations; cle: string; page: PageBlanche }) {
  const rect = rectanglesDe(aire)
  const anime = rectanglesAnimes(rect)
  useTic(anime)
  const [nouveau, vu] = useNouveau('traceur:rectangles')
  const elements = annotations.pages.get(cle) ?? []
  const c = elements.find((e): e is Courbe => e.genre === 'courbe' && e.id === aire.courbe)
  const f = c ? fonctionCourbe(c, page) : null
  const maj = (r: Rectangles | null, etape = true) => {
    if (etape) annotations.noterModif(cle, aire)
    const n: Aire = { ...aire }
    if (r) n.rectangles = r
    else delete n.rectangles
    annotations.remplacer(cle, n)
  }
  const n = rect ? nRectangles(rect) : 4
  const res = rect && f ? calculerRectangles(f, aire, rect) : null
  const nomM = rect ? (METHODES_RIEMANN.find(([m]) => m === rect.methode)?.[1] ?? '') : ''
  return (
    <div className="rectangles-bloc">
      <label className="traceur-case">
        <input
          type="checkbox"
          checked={!!rect}
          onChange={(e) => {
            vu()
            maj(e.target.checked ? { n: 4, methode: 'gauche', animation: null } : null)
          }}
        />
        Rectangles sous la courbe <span className="traceur-etiquette-douce">6e</span>
        {nouveau && <Nouveau />}
      </label>
      {rect && (
        <>
          <div className="aire-modes rectangles-methodes" role="radiogroup" aria-label="Hauteur des rectangles">
            {METHODES_RIEMANN.map(([m, l]) => (
              <button key={m} type="button" role="radio" aria-checked={rect.methode === m} className="projection-duree traceur-choix aire-mode" onClick={() => maj({ ...rect, n, animation: null, methode: m as MethodeRiemann })}>
                {l}
              </button>
            ))}
          </div>
          <div className="param-ligne">
            <BoutonLecture
              enCours={anime}
              etiquette={anime ? 'Arrêter : garder ce nombre de rectangles' : `Animer n de ${n >= N_MAX ? 1 : n} à 100 (environ ${DUREE_RECTANGLES / 1000} s)`}
              onClick={() => {
                if (anime) return maj({ ...rect, n, animation: null })
                const de = n >= N_MAX ? 1 : n
                maj({ ...rect, n: de, animation: { debut: Date.now(), de } })
              }}
            />
            <input type="range" className="param-curseur" aria-label="Nombre de rectangles n" min={1} max={N_MAX} step={1} value={n} onChange={(e) => maj({ ...rect, n: Number(e.target.value), animation: null }, false)} />
            <span className="param-valeur param-valeur--fixe">n = {n}</span>
          </div>
          {res &&
            (res.ok ? (
              <div className="tangente-resultat rectangles-resultat" aria-live="off" data-tex={res.latexSomme}>
                <MathInline tex={`${res.nomSomme}_{${res.n}} ${res.latexSomme}`} />
                <span className="tangente-detail">
                  {rect.methode === 'trapezes' ? `somme des aires des ${res.n} trapèzes` : `${res.n} rectangle${res.n > 1 ? 's' : ''}, hauteur prise ${nomM}`}
                  {res.latexIntegrale && (
                    <>
                      {' '}
                      · intégrale <MathInline tex={res.latexIntegrale} /> · écart <MathInline tex={latexNombre(Math.abs(res.somme - res.integrale))} />
                    </>
                  )}
                </span>
              </div>
            ) : (
              <p className="traceur-erreur" role="status">
                {res.erreur}
              </p>
            ))}
          <p className="traceur-aide">Une partie sous l’axe compte négativement, comme l’intégrale. Plus n est grand, plus la somme s’approche de l’intégrale.</p>
        </>
      )}
    </div>
  )
}

// =====================================================================================================================
// Onglet Courbes : asymptotes par fonction
// =====================================================================================================================

export function CasesAsymptotes({ annotations, page }: { annotations: MagasinAnnotations; page: PageBlanche }) {
  const cle = clePageBlanche(page.id)
  const courbes = fonctionsDe(annotations.pages.get(cle) ?? [])
  const [nouveau, vu] = useNouveau('traceur:asymptotes')
  if (!courbes.length) return null
  return (
    <div className="traceur-bloc traceur-bloc--asymptotes">
      {courbes.map((c) => {
        const as = c.asymptotes ? asymptotesCourbe(c, page) : []
        return (
          <div key={c.id} className="asymptotes-courbe">
            <label className="traceur-case">
              <input
                type="checkbox"
                checked={c.asymptotes === true}
                onChange={(e) => {
                  vu()
                  annotations.noterModif(cle, c)
                  const n: Courbe = { ...c }
                  if (e.target.checked) n.asymptotes = true
                  else delete n.asymptotes
                  annotations.remplacer(cle, n)
                }}
              />
              Asymptotes de <MathInline tex={c.nom} />
              <span className="traceur-etiquette-douce">5e</span>
              {nouveau && <Nouveau />}
            </label>
            {c.asymptotes === true && (
              <ul className="asymptotes-liste" aria-label={`Asymptotes de ${c.nom}`}>
                {as.length ? (
                  as.map((a, i) => (
                    <li key={i} data-tex={a.latex} style={{ color: c.couleur }}>
                      <span className="asymptotes-sorte">{texteAsymptote(a)}</span> <MathInline tex={`${a.latex}${a.cote !== 'deux' && a.sorte !== 'AV' ? latexCoteAsymptote(a) : ''}`} />
                    </li>
                  ))
                ) : (
                  <li className="asymptotes-aucune">Aucune asymptote trouvée (le site n’en invente pas).</li>
                )}
              </ul>
            )}
          </div>
        )
      })}
    </div>
  )
}

// =====================================================================================================================
// Onglet Résoudre : résolution graphique
// =====================================================================================================================

const NOMS_RELATIONS: Record<RelationResolution, string> = { '<': 'strictement inférieur', '<=': 'inférieur ou égal', '>': 'strictement supérieur', '>=': 'supérieur ou égal', '=': 'égal' }

export function OngletResoudre({ annotations, page }: { annotations: MagasinAnnotations; page: PageBlanche }) {
  useVersionAnnotations(annotations)
  const cle = clePageBlanche(page.id)
  const elements = annotations.pages.get(cle) ?? []
  const courbes = fonctionsDe(elements)
  const existant = elements.find(estGenre('resolution')) as unknown as Resolution | undefined
  const idK = useId()
  const [brouillon, setBrouillon] = useState<{ f: string; relation: RelationResolution; droite: 'k' | 'g'; g: string; k: string }>(() => ({
    f: existant?.f ?? courbes[0]?.id ?? '',
    relation: existant?.relation ?? '>=',
    droite: existant?.g ? 'g' : 'k',
    g: existant?.g ?? courbes[1]?.id ?? '',
    k: existant?.k ?? '0',
  }))
  // L'onglet est ouvert : sa pastille « nouveau » s'en va.
  useEffect(() => marquerVu('traceur:resoudre'), [])
  // L'élément suit le brouillon dès qu'il existe (une étape d'annuler par changement) ; l'autre écran et Ctrl+Z le remettent ici.
  useEffect(() => {
    if (!existant) return
    setBrouillon((b) => ({ ...b, f: existant.f, relation: existant.relation, droite: existant.g ? 'g' : 'k', g: existant.g ?? b.g, k: existant.k ?? b.k }))
  }, [existant?.f, existant?.relation, existant?.g, existant?.k]) // eslint-disable-line react-hooks/exhaustive-deps
  if (!courbes.length) return <p className="traceur-aide onglet-resoudre">Tracez d’abord une courbe y = f(x) (onglet Courbes) : on résout ensuite f(x) ≥ 4, f(x) &lt; g(x), f(x) = k… sur le graphique.</p>
  const fId = courbes.some((c) => c.id === brouillon.f) ? brouillon.f : courbes[0].id
  const autres = courbes.filter((c) => c.id !== fId)
  const gId = autres.some((c) => c.id === brouillon.g) ? brouillon.g : (autres[0]?.id ?? '')
  const droite = autres.length ? brouillon.droite : 'k'
  /** Élément construit d'après le brouillon (courbes encore présentes ; à droite : k tapé ou une autre courbe). */
  const construire = (b: typeof brouillon): Resolution => {
    const f = courbes.some((c) => c.id === b.f) ? b.f : fId
    const autresB = courbes.filter((c) => c.id !== f)
    const g = autresB.some((c) => c.id === b.g) ? b.g : autresB[0]?.id
    return { genre: 'resolution', id: existant?.id ?? nouvelId(), f, relation: b.relation, ...(b.droite === 'g' && g ? { g } : { k: b.k }) }
  }
  const appliquer = (b: typeof brouillon) => {
    setBrouillon(b)
    if (!existant) return
    annotations.noterModif(cle, existant as unknown as ElementAnnotation)
    annotations.remplacer(cle, construire(b) as unknown as ElementAnnotation)
  }
  const res = existant ? resoudreElement(existant, elements, page) : null
  const cf = courbes.find((c) => c.id === fId)!
  return (
    <div className="traceur-bloc onglet-resoudre">
      <p className="resoudre-titre">Résoudre graphiquement</p>
      {courbes.length > 1 && (
        <div className="aire-paire">
          <span>gauche</span>
          <ChoixCourbe courbes={courbes} choix={fId} setChoix={(id) => appliquer({ ...brouillon, f: id, g: id === brouillon.g ? '' : brouillon.g })} />
        </div>
      )}
      <div className="resoudre-ligne">
        <MathInline tex={`${cf.nom}(x)`} />
        <div className="traceur-groupe resoudre-relations" role="radiogroup" aria-label="Relation">
          {RELATIONS.map((rel) => (
            <button key={rel} type="button" role="radio" aria-checked={brouillon.relation === rel} aria-label={NOMS_RELATIONS[rel]} title={NOMS_RELATIONS[rel]} className="projection-duree traceur-choix" onClick={() => appliquer({ ...brouillon, relation: rel })}>
              <MathInline tex={LATEX_RELATION[rel]} />
            </button>
          ))}
        </div>
      </div>
      {autres.length > 0 && (
        <div className="traceur-groupe resoudre-droite" role="radiogroup" aria-label="À droite">
          {(
            [
              ['k', 'un nombre'],
              ['g', 'une courbe'],
            ] as const
          ).map(([v, l]) => (
            <button key={v} type="button" role="radio" aria-checked={droite === v} className="projection-duree traceur-choix" onClick={() => appliquer({ ...brouillon, droite: v, g: gId })}>
              {l}
            </button>
          ))}
        </div>
      )}
      {droite === 'k' ? (
        <form
          className="traceur-champ"
          onSubmit={(e) => {
            e.preventDefault()
            appliquer(brouillon)
          }}
        >
          <label htmlFor={idK}>
            <MathInline tex="k =" />
          </label>
          <input
            id={idK}
            className="traceur-saisie"
            type="text"
            autoComplete="off"
            spellCheck={false}
            value={brouillon.k}
            placeholder="ex. 4, −1/2, √2"
            onChange={(e) => setBrouillon({ ...brouillon, k: normaliserSigneMoins(e.target.value) })}
            onBlur={() => existant && brouillon.k !== existant.k && appliquer(brouillon)}
          />
        </form>
      ) : (
        autres.length > 1 && (
          <div className="aire-paire">
            <span>droite</span>
            <ChoixCourbe courbes={autres} choix={gId} setChoix={(id) => appliquer({ ...brouillon, droite: 'g', g: id })} />
          </div>
        )
      )}
      {!existant ? (
        <button type="button" className="projection-duree traceur-tracer resoudre-lancer" onClick={() => annotations.ajouter(cle, construire({ ...brouillon, f: fId, droite }) as unknown as ElementAnnotation)}>
          Colorier les solutions
        </button>
      ) : (
        <div className="resoudre-resultat-ligne">
          {res &&
            (res.ok ? (
              <div className="tangente-resultat resoudre-resultat" aria-live="polite" data-tex={latexSolution(res)}>
                <MathInline tex={res.latexEnonce} />
                <MathInline tex={latexSolution(res)} />
                {res.fenetre && <span className="tangente-detail">Au-delà de la fenêtre, le site ne peut rien dire : l’ensemble est donné dans la fenêtre (dézoomer pour voir plus loin).</span>}
                {res.approche && <span className="tangente-detail">Bornes arrondies à 0,01 (pas de valeur exacte reconnue).</span>}
              </div>
            ) : (
              <p className="traceur-erreur" role="status">
                {res.erreur}
              </p>
            ))}
          <button type="button" className="traceur-retirer" aria-label="Effacer la résolution" title="Effacer la résolution (Ctrl+Z la remet)" onClick={() => annotations.retirerEpingle(cle, existant as unknown as ElementAnnotation)}>
            <Pictogramme nom="fermer" taille={16} />
          </button>
        </div>
      )}
      <p className="traceur-aide">
        Sur l’axe des x : <span className="resoudre-garde">gardé</span> = solutions, <span className="resoudre-exclu">exclu</span> = le reste ; crochet tourné vers l’intérieur = borne comprise ; point plein = compris, creux = exclu.
      </p>
    </div>
  )
}
