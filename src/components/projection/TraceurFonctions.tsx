import { useEffect, useId, useRef, useState } from 'react'
import { conteneurScene } from './FenetreTraceur'
import { MathInline } from '../Math'
import { normaliserSigneMoins } from '../../lib/normaliserSaisie'
import { clePageBlanche } from '../../lib/projection/annotations'
import type { Courbe, ElementAnnotation, PageBlanche } from '../../lib/projection/annotations'
import { estFonction } from '../../lib/projection/equations'
import { estAnimee, fonctionCourbe } from '../../lib/projection/traceurEnrichi'
import { graduations, vueDe } from '../../lib/projection/vue'
import { xMax, xMin } from '../../lib/projection/traceur'
import { repereVue } from '../../lib/projection/vue'
import {
  angleCercle,
  calculerReciproque,
  calculerTransformee,
  CENTRE_DEFAUT,
  cercleAnime,
  cercleSinusLisible,
  COULEUR_RECIPROQUE,
  decouperSaisieMorceaux,
  intervallesProposes,
  latexPointNomme,
  latexTransformee,
  latexValeur,
  lectureMemorisee,
  lireMorceaux,
  lireNombre,
  nomLibre,
  nomsAxesDe,
  parametreM,
  paramsTransformation,
  parMorceauxLisible,
  raccordsMorceaux,
  reciproqueLisible,
  SORTES_TRANSFORMATION,
  texteMorceaux,
  texteExact,
  texteValeur,
  transformeeLisible,
  valeurTrigo,
  vueCercleSinus,
} from '../../lib/projection/fonctionsOutils'
import type { CercleSinus, MorceauFonction, NomsAxes, ParMorceaux, Reciproque, SorteTransformation, Transformee } from '../../lib/projection/fonctionsOutils'
import type { OutilsLocaux } from './BarreOutils'
import type { MagasinAnnotations } from './magasinAnnotations'
import { useVersionAnnotations } from './magasinAnnotations'
import { ChoixCourbe, useChoixCourbe, xDepart } from './champsTraceur'
import { LigneParametre, useTicAnimation } from './TraceurEnrichi'
import { useNouveau } from './TraceurAnalyse'
import { Pictogramme } from './Pictogrammes'
import { PictoBlanc } from './PictosEcranBlanc'
import type { Projection } from './useProjection'

/*
 * Panneaux du lot 3 du traceur 2D (11/12/2026, décision du professeur : toutes les propositions retenues) — `lib/projection/fonctionsOutils.ts`
 * pour les calculs, `fonctionsPeinture.ts` pour le dessin, `EtiquettesFonctions.tsx` pour les étiquettes. Rangés dans l'onglet Courbes
 * (pas de dixième onglet) : modes « Tracer » (d'office : l'écran d'avant), « Transformer », « Réciproque », « Par morceaux »,
 * « Cercle et sinus » ; « Noms des axes » dans les réglages du mode « Tracer ». Saisie libre jamais bloquée (seul `normaliserSigneMoins`) ;
 * toute animation est une donnée (`debut`).
 */

type SetOutils = (f: (o: OutilsLocaux) => OutilsLocaux) => void
export type ModeCourbes = NonNullable<OutilsLocaux['modeCourbes']>

const nouvelId = () => `f${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
const fonctionsDe = (elements: ElementAnnotation[]) => elements.filter((e): e is Courbe => e.genre === 'courbe').filter(estFonction)
const commeElement = (e: unknown) => e as ElementAnnotation

function Nouveau() {
  return <span className="pastille-nouveau">nouveau</span>
}

function BoutonRetirer({ etiquette, onClick }: { etiquette: string; onClick: () => void }) {
  return (
    <button type="button" className="traceur-retirer" aria-label={etiquette} title={`${etiquette} (Ctrl+Z le remet)`} onClick={onClick}>
      <Pictogramme nom="fermer" taille={16} />
    </button>
  )
}

/** Valeurs qui bougent 10 fois par seconde pendant une animation. */
function useTic(actif: boolean) {
  const [, setTic] = useState(0)
  useEffect(() => {
    if (!actif) return
    const t = window.setInterval(() => setTic((n) => n + 1), 100)
    return () => window.clearInterval(t)
  }, [actif])
}

/** Bord droit du panneau du traceur, en px logiques de la scène (la vue cadrée commence à sa droite). */
function useGauche() {
  const ref = useRef<HTMLDivElement>(null)
  const gauche = (): number | undefined => {
    const pal = ref.current?.closest<HTMLElement>('.projection-palette--traceur')
    const parent = conteneurScene(pal)
    const cadre = parent?.querySelector<HTMLElement>('.projection-scene--principale .projection-scene-cadre') ?? parent?.querySelector<HTMLElement>('.projection-scene-cadre')
    if (!pal || !cadre) return undefined
    const [p, c] = [pal.getBoundingClientRect(), cadre.getBoundingClientRect()]
    return c.width > 0 ? ((p.right - c.left) * 1280) / c.width + 28 : undefined
  }
  return { ref, gauche }
}

// =====================================================================================================================
// Modes de l'onglet Courbes
// =====================================================================================================================

const MODES: [ModeCourbes, string, string | null, string][] = [
  ['courbes', 'Tracer', null, 'Tracer des courbes (l’écran d’avant)'],
  ['transformer', 'Transformer', 'traceur:transformer', 'Transformer une courbe : f(x − a) + b, −f(x), f(−x), k·f(x), |f(x)|'],
  ['reciproque', 'Réciproque', 'traceur:reciproque', 'Réciproque d’une fonction bijective : symétrie par rapport à y = x'],
  ['morceaux', 'Par morceaux', 'traceur:morceaux', 'Fonction définie par morceaux : points pleins / creux, continuité aux raccords'],
  ['cercle', 'Cercle et sinus', 'traceur:cercle', 'Cercle trigonométrique et courbe de sin ou cos qui se déroule'],
]

export function ModesCourbes({ mode, setOutils }: { mode: ModeCourbes; setOutils: SetOutils }) {
  const [nT, vuT] = useNouveau('traceur:transformer')
  const [nR, vuR] = useNouveau('traceur:reciproque')
  const [nM, vuM] = useNouveau('traceur:morceaux')
  const [nC, vuC] = useNouveau('traceur:cercle')
  const nouveaux: Record<string, [boolean, () => void]> = { 'traceur:transformer': [nT, vuT], 'traceur:reciproque': [nR, vuR], 'traceur:morceaux': [nM, vuM], 'traceur:cercle': [nC, vuC] }
  return (
    <div className={`traceur-bloc traceur-bloc--modes${mode === 'courbes' ? ' traceur-bloc--modes-tracer' : ''}`}>
      <div className="aire-modes courbes-modes" role="radiogroup" aria-label="Quel outil ?">
        {MODES.map(([v, l, cle, aide]) => (
          <button
            key={v}
            type="button"
            role="radio"
            aria-checked={mode === v}
            title={aide}
            className="projection-duree traceur-choix aire-mode"
            onClick={() => {
              if (cle) nouveaux[cle][1]()
              setOutils((o) => ({ ...o, modeCourbes: v }))
            }}
          >
            {l}
            {cle && nouveaux[cle][0] && <Nouveau />}
          </button>
        ))}
      </div>
    </div>
  )
}

// =====================================================================================================================
// Transformer une courbe
// =====================================================================================================================

export function PanneauTransformer({ annotations, page }: { annotations: MagasinAnnotations; page: PageBlanche }) {
  useVersionAnnotations(annotations)
  const cle = clePageBlanche(page.id)
  const elements = annotations.pages.get(cle) ?? []
  // Les transformées elles-mêmes ne sont pas des courbes : seules les courbes tapées se transforment.
  const courbes = fonctionsDe(elements)
  const [choix, setChoix] = useChoixCourbe(courbes)
  const c = courbes.find((k) => k.id === choix)
  const t = c ? elements.filter(transformeeLisible).find((k) => k.courbe === c.id) : undefined
  useTicAnimation(!!t && estAnimee(t))
  if (!c) return <p className="traceur-aide">Tracez d’abord une courbe y = f(x) (mode « Tracer ») : on la transforme ensuite.</p>
  const remplacer = (n: Transformee) => annotations.remplacer(cle, commeElement(n))
  const choisir = (sorte: SorteTransformation) => {
    if (!t) {
      const nom = nomLibre(elements, ['g', 'h', 'k', 'm', 'p', 'q', 'r', 's', 'u', 'v', 'w'])
      annotations.ajouter(cle, commeElement({ genre: 'transformee', id: nouvelId(), courbe: c.id, transformation: sorte, params: paramsTransformation(sorte), animation: null, nom, couleur: c.couleur } satisfies Transformee))
      return
    }
    if (t.transformation === sorte) return
    // Mêmes lettres gardées (a, b, k) ; les autres repartent de leur valeur d'office.
    const defaut = paramsTransformation(sorte)
    const params = Object.fromEntries(Object.entries(defaut).map(([n, p]) => [n, t.params[n] ?? p]))
    annotations.noterModif(cle, commeElement(t))
    remplacer({ ...t, transformation: sorte, params, animation: null })
  }
  const res = t ? calculerTransformee(t, elements, page) : null
  const l = t && res?.ok ? latexTransformee(t, c, page.angle) : null
  return (
    <div className="traceur-bloc onglet-fonctions">
      <ChoixCourbe courbes={courbes} choix={c.id} setChoix={setChoix} />
      <p className="fonctions-titre">
        Transformer <MathInline tex={`${c.nom}`} /> <span className="traceur-etiquette-douce">4e</span>
      </p>
      <div className="traceur-groupe transformer-sortes" role="radiogroup" aria-label="Transformation">
        {SORTES_TRANSFORMATION.map((s) => (
          <button key={s.sorte} type="button" role="radio" aria-checked={t?.transformation === s.sorte} aria-label={s.nom} title={s.nom} className="projection-duree traceur-choix" onClick={() => choisir(s.sorte)}>
            <MathInline tex={s.latex.replace(/f\(/g, `${c.nom}(`)} />
          </button>
        ))}
      </div>
      {t && (
        <>
          {Object.keys(t.params).map((n) => (
            <LigneParametre key={n} courbe={t} n={n} remplacer={remplacer} className="param" />
          ))}
          {res &&
            (res.ok && l ? (
              <div className="tangente-resultat transformer-resultat" aria-live="polite" data-tex={l.explicite ?? l.notation}>
                <MathInline tex={l.notation} />
                {l.explicite && <MathInline tex={`= ${l.explicite}`} />}
                <span className="tangente-detail">
                  <MathInline tex={latexPointNomme('P', res.P)} /> devient <MathInline tex={latexPointNomme("P'", res.Q)} />
                </span>
              </div>
            ) : (
              !res.ok && (
                <p className="traceur-erreur" role="status">
                  {res.erreur}
                </p>
              )
            ))}
          <div className="secante-actions">
            {t.point != null && (
              <button type="button" className="projection-duree traceur-choix" onClick={() => remplacer({ ...t, point: null })} title="Le point revient au sommet (ou au point caractéristique) de la courbe">
                Point caractéristique
              </button>
            )}
            <BoutonRetirer etiquette={`Retirer la transformée ${t.nom}`} onClick={() => annotations.retirerEpingle(cle, commeElement(t))} />
          </div>
        </>
      )}
      <p className="traceur-aide">L’originale reste en gris. Le point P (sommet d’office) et son image P′ sont reliés par une flèche ; glissez P le long de l’originale.</p>
    </div>
  )
}

// =====================================================================================================================
// Réciproque
// =====================================================================================================================

function ChampTexte({ etiquette, valeur, placeholder, appliquer }: { etiquette: React.ReactNode; valeur: string; placeholder: string; appliquer: (t: string) => void }) {
  const [t, setT] = useState(valeur)
  const id = useId()
  const edition = useRef(false)
  useEffect(() => {
    if (!edition.current) setT(valeur)
  }, [valeur])
  const valider = () => {
    edition.current = false
    if (t !== valeur) appliquer(t)
  }
  return (
    <div className="traceur-champ">
      <label htmlFor={id}>{etiquette}</label>
      <input
        id={id}
        className="traceur-saisie"
        type="text"
        autoComplete="off"
        spellCheck={false}
        value={t}
        placeholder={placeholder}
        onChange={(e) => {
          edition.current = true
          setT(normaliserSigneMoins(e.target.value))
        }}
        onBlur={valider}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault()
            valider()
          }
        }}
      />
    </div>
  )
}

export function PanneauReciproque({ annotations, page, projection }: { annotations: MagasinAnnotations; page: PageBlanche; projection?: Projection }) {
  useVersionAnnotations(annotations)
  const cle = clePageBlanche(page.id)
  const elements = annotations.pages.get(cle) ?? []
  const courbes = fonctionsDe(elements)
  const [choix, setChoix] = useChoixCourbe(courbes)
  const c = courbes.find((k) => k.id === choix)
  const rc = c ? elements.filter(reciproqueLisible).find((k) => k.courbe === c.id) : undefined
  useTicAnimation(!!rc && estAnimee(rc))
  if (!c) return <p className="traceur-aide">Tracez d’abord une courbe y = f(x) (mode « Tracer ») : sa réciproque se trace ensuite.</p>
  const maj = (n: Reciproque) => {
    if (rc) annotations.noterModif(cle, commeElement(rc))
    annotations.remplacer(cle, commeElement(n))
  }
  const res = rc ? calculerReciproque(rc, elements, page) : null
  const vue = vueDe(page)
  const pas = graduations(vue).pasX / 10
  const r = repereVue(page)
  const f = fonctionCourbe(c, page)
  // Curseur de M : là où le point de la courbe se voit (sinon M et M′ sortiraient de l'écran pendant l'animation).
  const curseurM = (u: number, v: number) => (f ? parametreM(f, u, v, r, Number(pas.toFixed(6)), xDepart(page)) : { v: 1, min: -5, max: 5, pas: 0.1 })
  const creer = () => {
    annotations.ajouter(cle, commeElement({ genre: 'reciproque', id: nouvelId(), courbe: c.id, params: { a: curseurM(xMin(r), xMax(r)) }, animation: null, couleur: COULEUR_RECIPROQUE } satisfies Reciproque))
  }
  const nom = c.nom
  return (
    <div className="traceur-bloc onglet-fonctions">
      <ChoixCourbe courbes={courbes} choix={c.id} setChoix={setChoix} />
      <label className="traceur-case">
        <input type="checkbox" checked={!!rc} onChange={(e) => (e.target.checked ? creer() : rc && annotations.retirerEpingle(cle, commeElement(rc)))} />
        Réciproque <MathInline tex={`${nom}^{-1}`} />
        <span className="traceur-etiquette-douce">6e</span>
      </label>
      {rc && (
        <>
          <div className="reciproque-restriction">
            <span>Restreindre à</span>
            <ChampTexte etiquette={<MathInline tex="x \geqslant" />} valeur={rc.de ?? ''} placeholder="vue" appliquer={(t) => maj({ ...rc, de: t.trim() || undefined })} />
            <ChampTexte etiquette={<MathInline tex="x \leqslant" />} valeur={rc.jusqua ?? ''} placeholder="vue" appliquer={(t) => maj({ ...rc, jusqua: t.trim() || undefined })} />
          </div>
          {res &&
            (res.ok ? (
              <div className="tangente-resultat reciproque-resultat" aria-live="polite" data-tex={`${nom}^{-1}`}>
                <span className="tangente-detail">
                  <MathInline tex={nom} /> est strictement {res.bij.sens === 'croissante' ? 'croissante' : res.bij.sens === 'decroissante' ? 'décroissante' : 'monotone sur chaque morceau'} sur [{texteValeur(res.u)} ; {texteValeur(res.v)}]{res.tape[0] < res.u || res.tape[1] > res.v ? ' (partie visible)' : ''} : elle y est bijective.
                </span>
                <span>
                  <MathInline tex={latexPointNomme('M', res.M)} /> et <MathInline tex={latexPointNomme("M'", res.Mp)} />
                </span>
                <span className="tangente-detail">symétriques par rapport à y = x : on échange x et y.</span>
              </div>
            ) : (
              <div className="reciproque-erreur">
                <p className="traceur-erreur" role="status">
                  {res.erreur}
                </p>
                {res.u !== undefined && res.v !== undefined && res.tournants && res.tournants.length > 0 && (
                  <div className="secante-actions">
                    {intervallesProposes(res.u, res.v, res.tournants).map(([a, b], i) => {
                      // Un bord de la vue n'est pas une vraie borne : il reste vide (« x ≥ 0 » plutôt que « [0 ; 16] »).
                      const [bordG, bordD] = [a <= res.u!, b >= res.v!]
                      const ta = bordG ? '' : texteExact(a)
                      const tb = bordD ? '' : texteExact(b)
                      const texte = bordG && bordD ? 'toute la vue' : bordG ? `x ≤ ${tb}` : bordD ? `x ≥ ${ta}` : `${ta} ≤ x ≤ ${tb}`
                      return (
                        <button key={i} type="button" className="projection-duree traceur-choix" onClick={() => maj({ ...rc, de: ta || undefined, jusqua: tb || undefined, params: { a: curseurM(a, b) }, animation: null })}>
                          Restreindre à {texte}
                        </button>
                      )
                    })}
                  </div>
                )}
              </div>
            ))}
          <LigneParametre courbe={rc} n="a" remplacer={(n) => annotations.remplacer(cle, commeElement(n))} className="param" suffixe=" (abscisse de M)" />
          {Math.abs(vue.ex - vue.ey) > 1e-9 && (
            <p className="traceur-aide">
              Les axes n’ont pas la même échelle : la symétrie par rapport à y = x ne se voit pas bien.{' '}
              <button type="button" className="projection-duree traceur-choix" onClick={() => projection?.majPage({ vue: { ...vue, ey: vue.ex } })}>
                Même échelle
              </button>
            </p>
          )}
          <div className="secante-actions">
            <BoutonRetirer etiquette={`Retirer la réciproque de ${nom}`} onClick={() => annotations.retirerEpingle(cle, commeElement(rc))} />
          </div>
        </>
      )}
      <p className="traceur-aide">Seule une fonction bijective a une réciproque : f⁻¹ n’est tracée que là où f l’est (sinon, restreignez-la). M glisse sur la courbe ; M′ suit.</p>
    </div>
  )
}

// =====================================================================================================================
// Fonction par morceaux
// =====================================================================================================================

export function PanneauMorceaux({ annotations, page, outils, setOutils, couleurLibre, epaisseur }: { annotations: MagasinAnnotations; page: PageBlanche; outils: OutilsLocaux; setOutils?: SetOutils; couleurLibre: () => string; epaisseur: number }) {
  useVersionAnnotations(annotations)
  const cle = clePageBlanche(page.id)
  const elements = annotations.pages.get(cle) ?? []
  const liste = elements.filter(parMorceauxLisible)
  // « Nouvelle fonction » : la case ne modifie plus celle qui est choisie.
  const [nouvelle, setNouvelle] = useState(false)
  const choisie = nouvelle ? undefined : (liste.find((p) => p.id === outils.morceauxChoisi) ?? liste[liste.length - 1])
  const [texte, setTexte] = useState(() => (choisie ? texteMorceaux(choisie.morceaux) : ''))
  const [tableau, setTableau] = useState(false)
  const [erreur, setErreur] = useState<string | null>(null)
  const idChamp = useId()
  // L'élément choisi change (autre fonction, Ctrl+Z, l'autre écran) : la case reprend son texte.
  const signature = choisie ? `${choisie.id}|${JSON.stringify(choisie.morceaux)}` : ''
  useEffect(() => {
    if (choisie) setTexte(texteMorceaux(choisie.morceaux))
    setErreur(null)
  }, [signature]) // eslint-disable-line react-hooks/exhaustive-deps
  const decoupe = decouperSaisieMorceaux(texte)
  const lecture = decoupe.ok ? lireMorceaux(decoupe.morceaux, page.angle) : null
  const lignes: MorceauFonction[] = decoupe.ok ? decoupe.morceaux : (choisie?.morceaux ?? [{ expr: '', cond: '' }])
  const majLignes = (l: MorceauFonction[]) => {
    setTexte(texteMorceaux(l))
    setErreur(null)
  }
  const lire = (): MorceauFonction[] | null => {
    if (!decoupe.ok) {
      setErreur(decoupe.erreur)
      return null
    }
    const l = lireMorceaux(decoupe.morceaux, page.angle)
    if (!l.ok) {
      setErreur(l.erreur)
      return null
    }
    setErreur(null)
    return decoupe.morceaux
  }
  const tracer = () => {
    const m = lire()
    if (!m) return
    const p: ParMorceaux = { genre: 'parMorceaux', id: nouvelId(), nom: nomLibre(elements), couleur: couleurLibre(), epaisseur, morceaux: m }
    annotations.ajouter(cle, commeElement(p))
    setOutils?.((o) => ({ ...o, morceauxChoisi: p.id }))
    setNouvelle(false)
  }
  const modifier = () => {
    if (!choisie) return
    const m = lire()
    if (!m) return
    annotations.noterModif(cle, commeElement(choisie))
    annotations.remplacer(cle, commeElement({ ...choisie, morceaux: m }))
  }
  const l = choisie ? lectureMemorisee(choisie, page.angle) : null
  const raccords = l?.ok ? raccordsMorceaux(l.morceaux, choisie!.nom) : []
  const modifiee = !!choisie && texte.trim() !== texteMorceaux(choisie.morceaux)
  return (
    <div className="traceur-bloc onglet-fonctions onglet-morceaux">
      <p className="fonctions-titre">
        Fonction définie par morceaux <span className="traceur-etiquette-douce">5e</span>
      </p>
      <form
        className="traceur-ligne traceur-ligne--saisie"
        onSubmit={(e) => {
          e.preventDefault()
          if (choisie && modifiee) modifier()
          else tracer()
        }}
      >
        <label className="sr-only" htmlFor={idChamp}>
          Morceaux : expression si condition, séparés par des points-virgules
        </label>
        <input
          id={idChamp}
          className="traceur-saisie"
          type="text"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          placeholder="ex. x² si x < 1 ; 2x − 1 sinon"
          value={texte}
          aria-invalid={erreur ? true : undefined}
          onChange={(e) => {
            setTexte(normaliserSigneMoins(e.target.value))
            setErreur(null)
          }}
        />
        <button type="submit" className={`projection-duree traceur-tracer${choisie ? ' traceur-tracer--modifier' : ''}`} disabled={!!choisie && !modifiee} title={choisie ? `Modifier ${choisie.nom} (même nom, même couleur)` : undefined}>
          {choisie ? 'Modifier' : 'Tracer'}
        </button>
      </form>
      {choisie && (
        <button
          type="button"
          className="projection-duree traceur-choix morceaux-nouvelle"
          onClick={() => {
            setNouvelle(true)
            setTexte('')
            setErreur(null)
          }}
        >
          Nouvelle fonction
        </button>
      )}
      <span className="traceur-apercu" aria-live="polite">
        {lecture?.ok ? <MathInline tex={`${choisie ? choisie.nom : nomLibre(elements)}(x) = ${lecture.latex}`} /> : null}
      </span>
      {erreur && (
        <p className="traceur-erreur" role="alert">
          {erreur}
        </p>
      )}
      <button type="button" className="projection-duree traceur-choix morceaux-tableau-bouton" aria-expanded={tableau} onClick={() => setTableau((t) => !t)}>
        {tableau ? 'Masquer le tableau' : 'Tableau morceau / condition'}
      </button>
      {tableau && (
        <table className="morceaux-tableau">
          <thead>
            <tr>
              <th scope="col">morceau</th>
              <th scope="col">condition</th>
              <th scope="col">
                <span className="sr-only">retirer</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {lignes.map((m, i) => (
              <tr key={i}>
                <td>
                  <input
                    className="traceur-saisie"
                    type="text"
                    autoComplete="off"
                    spellCheck={false}
                    aria-label={`Expression du morceau ${i + 1}`}
                    value={m.expr}
                    placeholder="x²"
                    onChange={(e) => majLignes(lignes.map((k, j) => (j === i ? { ...k, expr: normaliserSigneMoins(e.target.value) } : k)))}
                  />
                </td>
                <td>
                  <input
                    className="traceur-saisie"
                    type="text"
                    autoComplete="off"
                    spellCheck={false}
                    aria-label={`Condition du morceau ${i + 1}`}
                    value={m.cond}
                    placeholder={i === lignes.length - 1 ? 'sinon' : 'x < 1'}
                    onChange={(e) => majLignes(lignes.map((k, j) => (j === i ? { ...k, cond: normaliserSigneMoins(e.target.value) } : k)))}
                  />
                </td>
                <td>
                  {lignes.length > 1 && (
                    <button type="button" className="traceur-retirer" aria-label={`Retirer le morceau ${i + 1}`} onClick={() => majLignes(lignes.filter((_k, j) => j !== i))}>
                      <Pictogramme nom="fermer" taille={14} />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={3}>
                <button type="button" className="projection-duree traceur-choix" onClick={() => majLignes([...lignes, { expr: '', cond: 'sinon' }])}>
                  + Ajouter un morceau
                </button>
              </td>
            </tr>
          </tfoot>
        </table>
      )}
      {liste.length > 1 && setOutils && (
        <div className="traceur-groupe choix-courbe" role="radiogroup" aria-label="Fonction par morceaux">
          {liste.map((p) => (
            <button
              key={p.id}
              type="button"
              role="radio"
              aria-checked={choisie?.id === p.id}
              className="projection-duree traceur-choix"
              style={{ borderColor: p.couleur }}
              onClick={() => {
                setNouvelle(false)
                setOutils((o) => ({ ...o, morceauxChoisi: p.id }))
              }}
            >
              <MathInline tex={p.nom} />
            </button>
          ))}
        </div>
      )}
      {choisie && (
        <>
          <label className="traceur-case">
            <input
              type="checkbox"
              checked={!!choisie.continuite}
              onChange={(e) => {
                annotations.noterModif(cle, commeElement(choisie))
                const n: ParMorceaux = { ...choisie }
                if (e.target.checked) n.continuite = true
                else delete n.continuite
                annotations.remplacer(cle, commeElement(n))
              }}
            />
            Dire la continuité aux raccords (au tableau)
          </label>
          {raccords.length > 0 && (
            <ul className="morceaux-raccords" aria-label={`Raccords de ${choisie.nom}`}>
              {raccords.map((rc) => (
                <li key={rc.x} className={rc.continue ? 'continue' : 'discontinue'} data-tex={rc.latex}>
                  <MathInline tex={rc.latex} />
                  <span className="tangente-detail">
                    <MathInline tex={rc.latexRaison} />
                  </span>
                </li>
              ))}
            </ul>
          )}
          <div className="secante-actions">
            <span className="traceur-aide">
              <MathInline tex={choisie.nom} /> : point plein = valeur prise, point creux = valeur exclue.
            </span>
            <BoutonRetirer etiquette={`Retirer la fonction ${choisie.nom}`} onClick={() => annotations.retirerEpingle(cle, commeElement(choisie))} />
          </div>
        </>
      )}
      <p className="traceur-aide">Un morceau par point-virgule : « expression si condition », le dernier peut être « sinon ». Conditions : x &lt; 1, x ≥ 1, 1 &lt; x ≤ 3, x = 0, x ≠ 0.</p>
    </div>
  )
}

// =====================================================================================================================
// Cercle trigonométrique et sinusoïde
// =====================================================================================================================

export function PanneauCercle({ annotations, page, projection }: { annotations: MagasinAnnotations; page: PageBlanche; projection?: Projection }) {
  useVersionAnnotations(annotations)
  const cle = clePageBlanche(page.id)
  const elements = annotations.pages.get(cle) ?? []
  const cs = elements.filter(cercleSinusLisible).at(-1)
  const anime = !!cs && cercleAnime(cs)
  useTic(anime)
  const { ref, gauche } = useGauche()
  const cadrer = (c: Pick<CercleSinus, 'centre' | 'fin'>) => projection?.majPage({ vue: vueCercleSinus(c, gauche()) })
  const maj = (n: CercleSinus, etape = true) => {
    if (cs && etape) annotations.noterModif(cle, commeElement(cs))
    annotations.remplacer(cle, commeElement(n))
  }
  const creer = (fonction: 'sin' | 'cos') => {
    const n: CercleSinus = { genre: 'cercleSinus', id: nouvelId(), fonction, x: 0, fin: 2 * Math.PI, centre: CENTRE_DEFAUT, animation: { debut: Date.now(), depart: 0 } }
    annotations.ajouter(cle, commeElement(n))
    cadrer(n)
  }
  const x = cs ? angleCercle(cs) : 0
  const lancer = () => {
    if (!cs) return
    if (anime) return maj({ ...cs, x, animation: null })
    const depart = x >= cs.fin - 1e-9 ? 0 : x
    maj({ ...cs, x: depart, animation: { debut: Date.now(), depart } })
  }
  const egal = (tex: string) => (tex.startsWith('\\approx') ? ` ${tex}` : ` = ${tex}`)
  return (
    <div ref={ref} className="traceur-bloc onglet-fonctions">
      <p className="fonctions-titre">
        Cercle trigonométrique et sinusoïde <span className="traceur-etiquette-douce">5e</span>
      </p>
      <div className="traceur-groupe" role="radiogroup" aria-label="Fonction">
        {(['sin', 'cos'] as const).map((f) => (
          <button
            key={f}
            type="button"
            role="radio"
            aria-checked={cs ? cs.fonction === f : false}
            className="projection-duree traceur-choix"
            onClick={() => (cs ? cs.fonction !== f && maj({ ...cs, fonction: f }) : creer(f))}
          >
            <MathInline tex={`y = \\${f}\\,x`} />
          </button>
        ))}
      </div>
      {!cs && <p className="traceur-aide">Choisissez sin ou cos : le cercle se pose à gauche de la courbe et le point se met à tourner.</p>}
      {cs && (
        <>
          <div className="param-ligne">
            <button type="button" className={`param-lire${anime ? ' actif' : ''}`} aria-label={anime ? 'Arrêter le point' : x >= cs.fin - 1e-9 ? 'Recommencer depuis 0' : 'Faire tourner le point'} title={anime ? 'Arrêter' : 'Faire tourner (2π en 8 s)'} onClick={lancer}>
              <PictoBlanc nom={anime ? 'pause' : 'lecture'} taille={16} />
            </button>
            <input
              type="range"
              className="param-curseur"
              aria-label="Angle x (radians)"
              min={0}
              max={cs.fin}
              step={Math.PI / 48}
              value={x}
              onChange={(e) => {
                // Posé sur un multiple de π/12 quand on en est tout près (π/2, π, 3π/2 exacts).
                const v = Number(e.target.value)
                const k = Math.round(v / (Math.PI / 12))
                const pose = Math.abs(v - (k * Math.PI) / 12) < Math.PI / 96 ? (k * Math.PI) / 12 : v
                maj({ ...cs, x: Math.max(0, Math.min(cs.fin, pose)), animation: null }, false)
              }}
            />
            <span className="param-valeur param-valeur--fixe">
              <MathInline tex={`x${egal(latexValeur(x, 1e-6))}`} />
            </span>
          </div>
          <ChampTexte
            etiquette={<MathInline tex="x =" />}
            valeur={anime ? '' : texteExact(x)}
            placeholder="ex. π/3"
            appliquer={(t) => {
              const v = lireNombre(t)
              if (v !== null) maj({ ...cs, x: Math.max(0, Math.min(cs.fin, v)), animation: null })
            }}
          />
          <div className="tangente-resultat" aria-live="off" data-tex={latexValeur(valeurTrigo(cs.fonction, x), 1e-6)}>
            <MathInline tex={`\\${cs.fonction} ${latexValeur(x, 1e-6).startsWith('\\approx') ? 'x' : `\\left(${latexValeur(x, 1e-6)}\\right)`}${egal(latexValeur(valeurTrigo(cs.fonction, x), 1e-6))}`} />
            <span className="tangente-detail">{cs.fonction === 'sin' ? 'ordonnée du point du cercle : la même hauteur sur la courbe (pointillé)' : 'abscisse du point du cercle, reportée en hauteur (quart de cercle pointillé), puis sur la courbe'}</span>
          </div>
          <label className="traceur-case">
            <input
              type="checkbox"
              checked={cs.fin > 2 * Math.PI + 1e-9}
              onChange={(e) => {
                const fin = e.target.checked ? 4 * Math.PI : 2 * Math.PI
                maj({ ...cs, fin, x: Math.min(x, fin), animation: null })
                cadrer({ ...cs, fin })
              }}
            />
            Deux tours (jusqu’à <MathInline tex="4\pi" />)
          </label>
          <div className="secante-actions">
            <button type="button" className="projection-duree traceur-choix" onClick={() => cadrer(cs)} title="La vue montre le cercle et toute la courbe, axes de même échelle">
              Cadrer la vue
            </button>
            <BoutonRetirer etiquette="Retirer le cercle et la courbe" onClick={() => annotations.retirerEpingle(cle, commeElement(cs))} />
          </div>
        </>
      )}
      <p className="traceur-aide">Le chemin parcouru sur le cercle (violet) a la même longueur que [0 ; x] sur l’axe ; graduations en radians.</p>
    </div>
  )
}

// =====================================================================================================================
// Noms des axes (réglages du mode « Tracer »)
// =====================================================================================================================

export function NomsDesAxes({ annotations, page }: { annotations: MagasinAnnotations; page: PageBlanche }) {
  const cle = clePageBlanche(page.id)
  const elements = annotations.pages.get(cle) ?? []
  const existant = [...elements].reverse().find((e) => e.genre === 'nomsAxes') as NomsAxes | undefined
  const noms = nomsAxesDe(elements)
  const [ouvert, setOuvert] = useState(false)
  const [nouveau, vu] = useNouveau('traceur:noms-axes')
  const ecrire = (axe: 'x' | 'y', t: string) => {
    const x = axe === 'x' ? t : (noms?.x ?? '')
    const y = axe === 'y' ? t : (noms?.y ?? '')
    if (!x.trim() && !y.trim()) {
      if (existant) annotations.retirerEpingle(cle, commeElement(existant))
      return
    }
    if (existant) {
      annotations.noterModif(cle, commeElement(existant))
      annotations.remplacer(cle, commeElement({ ...existant, x, y }))
    } else annotations.ajouter(cle, commeElement({ genre: 'nomsAxes', id: nouvelId(), x, y } satisfies NomsAxes))
  }
  return (
    <div className="noms-axes">
      <button
        type="button"
        className="projection-duree traceur-choix noms-axes-bouton"
        aria-expanded={ouvert}
        title="Nommer les axes (problèmes en contexte) : « temps (s) », « hauteur (m) »"
        onClick={() => {
          vu()
          setOuvert((o) => !o)
        }}
      >
        Noms des axes{noms ? ` : ${[noms.x || 'x', noms.y || 'y'].join(' · ')}` : ''}
        {nouveau && <Nouveau />}
      </button>
      {ouvert && (
        <div className="noms-axes-champs">
          <ChampTexte etiquette="axe des x" valeur={noms?.x ?? ''} placeholder="ex. temps (s)" appliquer={(t) => ecrire('x', t)} />
          <ChampTexte etiquette="axe des y" valeur={noms?.y ?? ''} placeholder="ex. hauteur (m)" appliquer={(t) => ecrire('y', t)} />
        </div>
      )}
    </div>
  )
}
