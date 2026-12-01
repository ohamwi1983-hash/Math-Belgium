import { useEffect, useId, useMemo, useState } from 'react'
import { MathInline } from '../Math'
import { normaliserSigneMoins } from '../../lib/normaliserSaisie'
import { clePageBlanche } from '../../lib/projection/annotations'
import type { Courbe, ElementAnnotation, PageBlanche, VueRepere } from '../../lib/projection/annotations'
import { estFonction, lireCourbeElement } from '../../lib/projection/equations'
import { balayeA, CONSTRUCTIONS, debutAnimationLieu, positionM, supportDe, uDepuisCurseur } from '../../lib/projection/lieux'
import type { Construction, Lieu, Support } from '../../lib/projection/lieux'
import { COULEUR_EQUATION, COULEUR_FAUX, COULEUR_M, COULEUR_TRACE, etatLieu, lectureSuite, limiteDe, termesSuite, toileImpossible } from '../../lib/projection/lieuxPeinture'
import { abscissesTable, cadrageValeurs, jugerImage, latexImage, latexTerme, N_MAX, normaliserSuite, toile, vueSuite } from '../../lib/projection/suites'
import type { Suite, TableValeurs } from '../../lib/projection/suites'
import { depuisPxX, depuisPxY, lireFonction, versPxX, versPxY } from '../../lib/projection/traceur'
import { fonctionCourbe } from '../../lib/projection/traceurEnrichi'
import { ecranVersRepere, repereVue, vueDe } from '../../lib/projection/vue'
import type { OutilsLocaux } from './BarreOutils'
import type { MagasinAnnotations } from './magasinAnnotations'
import { suivrePointeur } from './ObjetsPage'
import { Pictogramme } from './Pictogrammes'
import { PictoBlanc } from './PictosEcranBlanc'
import type { Projection } from './useProjection'
import './ecran-blanc.css'

/**
 * Traceur, planche 3 de « projection 2 » (validée le 29/11/2026 avec toutes ses propositions) : onglets Lieu, Suite et
 * Valeurs du panneau (à la fin des onglets), étiquettes sur le repère (écran et export), poignées (M glissé sur sa courbe,
 * points du tableau), tableau de valeurs posé sur la page (cellules à toucher). Calculs : `lieux.ts`, `suites.ts`.
 */

type P2 = [number, number]
const nouvelId = () => `l${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
const estGenre = <G extends ElementAnnotation['genre']>(g: G) => (e: ElementAnnotation): e is Extract<ElementAnnotation, { genre: G }> => e.genre === g
const borne = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))

/** Le panneau suit 10 fois par seconde pendant une animation. */
function useTic(actif: boolean) {
  const [, setTic] = useState(0)
  useEffect(() => {
    if (!actif) return
    const t = window.setInterval(() => setTic((n) => n + 1), 100)
    return () => window.clearInterval(t)
  }, [actif])
}

/** Champ court (point, distance, borne) : saisie libre jamais bloquée, validée à Entrée ou en quittant le champ. */
function ChampCourt({ etiquette, valeur, appliquer, largeur = 64 }: { etiquette: string; valeur: string; appliquer: (t: string) => void; largeur?: number }) {
  const [t, setT] = useState(valeur)
  // Le champ s'élargit avec ce qu'on tape (« (10 ; 0) »).
  largeur = Math.min(150, Math.max(largeur, 18 + t.length * 11))
  useEffect(() => setT(valeur), [valeur])
  const valider = () => {
    if (t !== valeur) appliquer(t.trim())
  }
  return (
    <input
      className="traceur-saisie lieu-champ"
      style={{ width: largeur }}
      type="text"
      aria-label={etiquette}
      autoComplete="off"
      autoCorrect="off"
      autoCapitalize="off"
      spellCheck={false}
      value={t}
      onChange={(e) => setT(normaliserSigneMoins(e.target.value))}
      onBlur={valider}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          e.preventDefault()
          valider()
        }
      }}
    />
  )
}

/** Boutons de choix d'une courbe (pastille de couleur + formule en KaTeX). */
function ChoixCourbes({ courbes, choix, choisir, page, etiquette }: { courbes: Courbe[]; choix: string | null; choisir: (c: Courbe) => void; page: PageBlanche; etiquette: string }) {
  return (
    <div className="traceur-groupe lieu-courbes" role="radiogroup" aria-label={etiquette}>
      {courbes.map((c) => {
        const l = estFonction(c) ? lireFonction(c.saisie, page.angle) : lireCourbeElement(c, page.angle)
        const tex = l.ok ? (estFonction(c) ? `${c.nom}(x) = ${l.latex}` : l.latex.replace(/^M\(t\) = /, '')) : c.nom
        return (
          <button key={c.id} type="button" role="radio" aria-checked={choix === c.id} className="projection-duree traceur-choix lieu-courbe" style={{ ['--c' as string]: c.couleur }} onClick={() => choisir(c)}>
            <span className="traceur-pastille" aria-hidden="true" />
            <MathInline tex={tex} />
          </button>
        )
      })}
    </div>
  )
}

function Segmente<T extends string>({ valeur, choix, changer, etiquette }: { valeur: T; choix: [T, string][]; changer: (v: T) => void; etiquette: string }) {
  return (
    <div className="traceur-groupe lieu-segmente" role="radiogroup" aria-label={etiquette}>
      {choix.map(([v, l]) => (
        <button key={v} type="button" role="radio" aria-checked={valeur === v} className="projection-duree traceur-choix" onClick={() => changer(v)}>
          {l}
        </button>
      ))}
    </div>
  )
}

// ---------- onglet Lieu ----------

/** Valeurs de départ des champs quand on change de construction. */
function champsPour(c: Construction, noms: string[], l: Pick<Lieu, 'a' | 'b'>): Pick<Lieu, 'a' | 'b'> {
  const [p1 = '', p2 = ''] = noms
  const estPoint = (t: string) => noms.includes(t.trim())
  switch (c) {
    case 'milieu':
      return { a: estPoint(l.a) ? l.a : p1, b: 'M' }
    case 'symetrique':
      return { a: estPoint(l.a) ? l.a : p1, b: '' }
    case 'projete':
      return { a: p1 && p2 ? `(${p1}${p2})` : 'Ox', b: '' }
    case 'distance':
      return { a: estPoint(l.a) ? l.a : p1, b: '2' }
    case 'generatrices':
      return { a: p1, b: p2 }
  }
}

function uDepart(s: Support): number {
  return s.ferme ? 110 : Math.round(((s.min + s.max) / 2) * 100) / 100
}

export function OngletLieu({ annotations, page }: { annotations: MagasinAnnotations; page: PageBlanche }) {
  const cle = clePageBlanche(page.id)
  const elements = annotations.pages.get(cle) ?? []
  const courbes = elements.filter(estGenre('courbe'))
  const supports = courbes.filter((c) => supportDe(c, page))
  const noms = elements.filter(estGenre('point')).map((p) => p.nom)
  const lieu = elements.find(estGenre('lieu'))
  useTic(!!lieu?.animation)
  const [tapee, setTapee] = useState(lieu?.equationTapee ?? '')
  useEffect(() => setTapee(lieu?.equationTapee ?? ''), [lieu?.equationTapee])
  if (!supports.length && !lieu)
    return (
      <div className="traceur-bloc onglet-lieu">
        <p className="params-titre">1. Le point qui bouge</p>
        <p className="traceur-aide">Tracez d’abord un cercle, une droite ou une courbe (onglet Courbes, par exemple « x² + y² = 16 ») : le point M se pose dessus.</p>
      </div>
    )
  const creer = (c: Courbe) => {
    const s = supportDe(c, page)!
    const u = uDepart(s)
    annotations.ajouter(cle, { genre: 'lieu', id: nouvelId(), support: c.id, u, balaye: [u, u], construction: 'milieu', ...champsPour('milieu', noms, { a: '', b: '' }), trace: true, coordonnees: false, equation: false })
  }
  if (!lieu)
    return (
      <div className="traceur-bloc onglet-lieu">
        <p className="params-titre">1. Le point qui bouge</p>
        <div className="lieu-ligne">
          <MathInline tex="M" /> <span className="lieu-mot">sur</span>
        </div>
        <ChoixCourbes courbes={supports} choix={null} choisir={creer} page={page} etiquette="Courbe où se pose M" />
        <p className="traceur-aide">Toucher la courbe où M se déplace.</p>
      </div>
    )
  const maintenant = Date.now()
  const e = etatLieu(lieu, elements, page, maintenant)
  const s = e.support
  const maj = (n: Lieu) => {
    annotations.noterModif(cle, lieu)
    annotations.remplacer(cle, n)
  }
  /** Animation arrêtée : position et trace du moment gardées. */
  const arrete = (l: Lieu): Lieu => (l.animation && s ? { ...l, u: positionM(l, s, Date.now()), balaye: balayeA(l, s, Date.now()), animation: null } : l)
  const curseur = s ? (s.ferme ? ((e.u % 360) + 360) % 360 : borne(e.u, s.min, s.max)) : 0
  const coord = e.coordonnees()
  const eq = e.equation()
  const colle = e.colle()
  const phrase = (() => {
    const a = (t: string) => <ChampCourt etiquette={t} valeur={lieu.a} appliquer={(v) => maj({ ...lieu, a: v })} largeur={lieu.construction === 'projete' || lieu.construction === 'symetrique' ? 76 : 56} />
    const b = (t: string) => <ChampCourt etiquette={t} valeur={lieu.b} appliquer={(v) => maj({ ...lieu, b: v })} largeur={56} />
    switch (lieu.construction) {
      case 'milieu':
        return (
          <>
            <MathInline tex="P" /> = milieu de {a('Premier point')} et {b('Second point')}
          </>
        )
      case 'symetrique':
        return (
          <>
            <MathInline tex="P" /> = symétrique de <MathInline tex="M" /> par rapport à {a('Centre ou axe')}
          </>
        )
      case 'projete':
        return (
          <>
            <MathInline tex="P" /> = projeté orthogonal de <MathInline tex="M" /> sur {a('Droite')}
          </>
        )
      case 'distance':
        return (
          <>
            <MathInline tex="P" /> sur la demi-droite <MathInline tex="[" />
            {a('Origine de la demi-droite')}
            <MathInline tex="M)" /> avec <MathInline tex="MP =" /> {b('Distance MP')}
          </>
        )
      case 'generatrices':
        return (
          <>
            <MathInline tex="d_1" /> passe par {a('Point fixe de la première droite')} et <MathInline tex="M" /> ; <MathInline tex="d_2" /> passe par {b('Point fixe de la seconde droite')} ;{' '}
            <MathInline tex="P = d_1 \cap d_2" />
          </>
        )
    }
  })()
  return (
    <div className="traceur-bloc onglet-lieu">
      <p className="params-titre">1. Le point qui bouge</p>
      <div className="lieu-ligne">
        <MathInline tex="M" /> <span className="lieu-mot">sur</span>
      </div>
      <ChoixCourbes
        courbes={supports}
        choix={lieu.support}
        page={page}
        etiquette="Courbe où se pose M"
        choisir={(c) => {
          if (c.id === lieu.support) return
          const u = uDepart(supportDe(c, page)!)
          maj({ ...lieu, support: c.id, u, balaye: [u, u], animation: null })
        }}
      />
      {s ? (
        <div className="param-ligne">
          <button
            type="button"
            className={`param-lire${lieu.animation ? ' actif' : ''}`}
            aria-label={lieu.animation ? 'Arrêter M' : 'Faire bouger M (P laisse sa trace)'}
            title={lieu.animation ? 'Arrêter' : s.ferme ? 'Faire faire le tour à M (environ 8 s)' : 'Faire aller et venir M (environ 6 s)'}
            onClick={() => {
              if (lieu.animation) return maj(arrete(lieu))
              const t = Date.now()
              annotations.remplacer(cle, { ...lieu, animation: { debut: debutAnimationLieu(lieu.u, s, t), depart: lieu.u }, balaye: (lieu.trace ? lieu.balaye : [lieu.u, lieu.u]) as [number, number] })
            }}
          >
            <PictoBlanc nom={lieu.animation ? 'pause' : 'lecture'} taille={16} />
          </button>
          <input
            type="range"
            className="param-curseur"
            aria-label="Position de M"
            min={s.ferme ? 0 : s.min}
            max={s.ferme ? 360 : s.max}
            step={s.ferme ? 1 : (s.max - s.min) / 400}
            value={curseur}
            onChange={(ev) => {
              const l = arrete(lieu)
              const u = uDepuisCurseur(l.u, Number(ev.target.value), s.ferme)
              annotations.remplacer(cle, { ...l, u, balaye: (l.trace ? [Math.min(l.balaye[0], u), Math.max(l.balaye[1], u)] : [u, u]) as [number, number] })
            }}
          />
          <span className="param-valeur lieu-valeur" aria-live="off">
            {s.texteU(e.u)}
          </span>
        </div>
      ) : (
        <p className="traceur-erreur" role="status">
          Cette courbe ne porte plus le point M (retirée ou changée).
        </p>
      )}
      <p className="params-titre">2. Le point construit</p>
      <div className="traceur-groupe lieu-constructions" role="radiogroup" aria-label="Construction de P">
        {CONSTRUCTIONS.map(([c, nom]) => (
          <button
            key={c}
            type="button"
            role="radio"
            aria-checked={lieu.construction === c}
            className="projection-duree traceur-choix"
            onClick={() => lieu.construction !== c && maj({ ...lieu, construction: c, ...champsPour(c, noms, lieu), balaye: [e.u, e.u] })}
          >
            {nom}
          </button>
        ))}
      </div>
      <div className="lieu-phrase">{phrase}</div>
      {lieu.construction === 'generatrices' && (
        <Segmente
          etiquette="Seconde droite"
          valeur={lieu.variante ?? 'perpendiculaire'}
          choix={[
            ['perpendiculaire', '⟂ à d₁'],
            ['parallele', '∥ à (OM)'],
          ]}
          changer={(v) => maj({ ...lieu, variante: v, balaye: [e.u, e.u] })}
        />
      )}
      {!e.prep.ok && (
        <p className="traceur-erreur" role="alert">
          {e.prep.erreur}
        </p>
      )}
      {!noms.length && <p className="traceur-aide">Les points fixes (A, B…) se placent dans l’onglet Points, par exemple « A(6 ; 0) ».</p>}
      <div className="lieu-ligne">
        <label className="traceur-case">
          <input type="checkbox" checked={lieu.trace} onChange={(ev) => maj({ ...arrete(lieu), trace: ev.target.checked, balaye: [e.u, e.u] })} />
          Trace de <MathInline tex="P" />
        </label>
        <button
          type="button"
          className="projection-duree"
          onClick={() => {
            const l = arrete(lieu)
            maj(lieu.animation ? { ...l, balaye: [l.u, l.u], animation: { debut: debutAnimationLieu(l.u, s!, Date.now()), depart: l.u } } : { ...l, balaye: [l.u, l.u] })
          }}
        >
          Effacer
        </button>
      </div>
      <label className={`traceur-case${coord ? '' : ' grise'}`}>
        <input type="checkbox" disabled={!coord} checked={!!coord && lieu.coordonnees} onChange={(ev) => maj({ ...lieu, coordonnees: ev.target.checked })} />
        Coordonnées de <MathInline tex="P" />
        {!coord && <span className="conique-raison-case"> · pas écrites ici</span>}
      </label>
      {coord && lieu.coordonnees && (
        <div className="lieu-resultat" data-tex={coord}>
          <MathInline tex={coord} />
        </div>
      )}
      <label className={`traceur-case${eq.ok ? '' : ' grise'}`}>
        <input type="checkbox" disabled={!eq.ok} checked={eq.ok && lieu.equation} onChange={(ev) => maj({ ...lieu, equation: ev.target.checked })} />
        Équation du lieu
        {!eq.ok && <span className="conique-raison-case"> · pas reconnue ici</span>}
      </label>
      {eq.ok && lieu.equation && (
        <div className="lieu-resultat" data-tex={eq.latex}>
          <MathInline tex={eq.latex} />
          {eq.nature && (
            <span className="lieu-nature" data-tex={eq.nature}>
              <MathInline tex={eq.nature} />
            </span>
          )}
        </div>
      )}
      {!eq.ok && <p className="traceur-aide">{eq.raison}</p>}
      <p className="traceur-aide">Ou taper l’équation trouvée par la classe : elle est dessinée en pointillé vert sur la trace.</p>
      <form
        className="traceur-ligne traceur-ligne--saisie"
        onSubmit={(ev) => {
          ev.preventDefault()
          maj({ ...lieu, equationTapee: tapee.trim() })
        }}
      >
        <input
          className="traceur-saisie"
          type="text"
          aria-label="Équation tapée du lieu"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          placeholder="ex. (x − 3)² + y² = 4"
          value={tapee}
          onChange={(ev) => setTapee(normaliserSigneMoins(ev.target.value))}
        />
        <button type="submit" className="projection-duree traceur-tracer">
          Dessiner
        </button>
      </form>
      {e.tapee && !e.tapee.ok && (
        <p className="traceur-erreur" role="alert">
          {e.tapee.erreur}
        </p>
      )}
      {e.tapee?.ok && (
        <p className="traceur-aide lieu-colle" role="status" data-colle={colle ? 'oui' : 'non'}>
          <MathInline tex={e.tapee.sorte === 'fonction' ? `y = ${e.tapee.latex}` : e.tapee.latex} /> {colle ? ': elle passe par toute la trace.' : ': elle ne passe pas par toute la trace.'}
        </p>
      )}
      <button type="button" className="projection-duree lieu-retirer" onClick={() => annotations.retirer(cle, lieu.id)}>
        <Pictogramme nom="fermer" taille={16} /> Retirer le lieu
      </button>
    </div>
  )
}

// ---------- onglet Suite ----------

export function OngletSuite({ annotations, page, projection }: { annotations: MagasinAnnotations; page: PageBlanche; projection: Projection }) {
  const cle = clePageBlanche(page.id)
  const elements = annotations.pages.get(cle) ?? []
  const suite = elements.find(estGenre('suite'))
  const [saisie, setSaisie] = useState(suite?.saisie ?? '0,7u + 3')
  const [u0, setU0] = useState(suite?.u0 ?? '2')
  const [erreur, setErreur] = useState<string | null>(null)
  const id = useId()
  useEffect(() => {
    if (suite) {
      setSaisie(suite.saisie)
      setU0(suite.u0)
    }
  }, [suite?.saisie, suite?.u0]) // eslint-disable-line react-hooks/exhaustive-deps
  const explicite = normaliserSuite(saisie).explicite === true || (!/u/.test(normaliserSuite(saisie).texte) && /n/.test(saisie))
  const cadrer = (s: Suite) => {
    const l = lectureSuite(s, page)
    if (!l.ok) return
    const vue = toileImpossible(l) ? 'points' : s.vue
    projection.majPage({ vue: vueSuite(termesSuite(s, l), vue, limiteDe(s, l)?.valeur ?? null, Math.max(5, s.n)) })
  }
  const valider = () => {
    const brouillon: Suite = { genre: 'suite', id: suite?.id ?? nouvelId(), saisie: saisie.trim(), u0: u0.trim(), vue: suite?.vue ?? 'deux', n: suite?.n ?? 0, limite: suite?.limite ?? false, couleur: suite?.couleur ?? COULEUR_M }
    const l = lectureSuite(brouillon, page)
    if (!l.ok) return setErreur(l.erreur)
    setErreur(null)
    if (!suite) {
      const s = { ...brouillon, vue: toileImpossible(l) ? ('points' as const) : brouillon.vue }
      annotations.ajouter(cle, s)
      cadrer(s)
    } else if (brouillon.saisie !== suite.saisie || brouillon.u0 !== suite.u0) {
      annotations.noterModif(cle, suite)
      annotations.remplacer(cle, brouillon)
    }
  }
  const champs = (
    <form
      className="suite-champs"
      onSubmit={(ev) => {
        ev.preventDefault()
        valider()
      }}
    >
      <div className="traceur-champ">
        <label htmlFor={id} data-tex={explicite ? 'u_n =' : 'u_{n+1} ='}>
          <MathInline tex={explicite ? 'u_n =' : 'u_{n+1} ='} />
        </label>
        <input
          id={id}
          className="traceur-saisie"
          type="text"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          value={saisie}
          aria-invalid={erreur ? true : undefined}
          onChange={(ev) => {
            setSaisie(normaliserSigneMoins(ev.target.value))
            setErreur(null)
          }}
          onBlur={() => suite && valider()}
        />
      </div>
      {!explicite && (
        <div className="traceur-champ">
          <label htmlFor={`${id}-u0`}>
            <MathInline tex="u_0 =" />
          </label>
          <input
            id={`${id}-u0`}
            className="traceur-saisie suite-u0"
            type="text"
            autoComplete="off"
            spellCheck={false}
            value={u0}
            onChange={(ev) => {
              setU0(normaliserSigneMoins(ev.target.value))
              setErreur(null)
            }}
            onBlur={() => suite && valider()}
          />
        </div>
      )}
      {!suite && (
        <button type="submit" className="projection-duree traceur-tracer">
          Tracer
        </button>
      )}
      {suite && <button type="submit" className="sr-only">Valider</button>}
    </form>
  )
  if (!suite)
    return (
      <div className="traceur-bloc onglet-suite">
        {champs}
        {erreur && (
          <p className="traceur-erreur" role="alert">
            {erreur}
          </p>
        )}
        <p className="traceur-aide">Écrire « un » ou « u » pour le terme, la virgule pour les décimales. Forme explicite aussi : « 2 × 1,5^n ».</p>
      </div>
    )
  const l = lectureSuite(suite, page)
  const maj = (n: Suite) => {
    annotations.noterModif(cle, suite)
    annotations.remplacer(cle, n)
  }
  const sansToile = l.ok && toileImpossible(l)
  const lim = l.ok ? limiteDe(suite, l) : null
  const t = l.ok ? termesSuite(suite, l) : []
  return (
    <div className="traceur-bloc onglet-suite">
      {champs}
      {(erreur || !l.ok) && (
        <p className="traceur-erreur" role="alert">
          {erreur ?? (!l.ok ? l.erreur : '')}
        </p>
      )}
      <Segmente
        etiquette="Ce qu’on montre"
        valeur={sansToile ? 'points' : suite.vue}
        choix={[
          ['points', 'points'],
          ['toile', 'toile'],
          ['deux', 'les deux'],
        ]}
        changer={(v) => {
          if (sansToile && v !== 'points') return
          const n = { ...suite, vue: v }
          maj(n)
          cadrer(n)
        }}
      />
      {sansToile && <p className="traceur-aide">La toile se trace pour une relation <MathInline tex="u_{n+1} = f(u_n)" /> seulement.</p>}
      <div className="lieu-ligne">
        <button type="button" className="projection-duree suite-suivant" disabled={!l.ok || suite.n >= N_MAX} onClick={() => maj({ ...suite, n: suite.n + 1 })}>
          Terme suivant
        </button>
        <span className="lieu-mot" data-tex={`n = ${suite.n}`}>
          jusqu’à <MathInline tex={`n = ${suite.n}`} />
        </span>
        <label className={`traceur-case${lim ? '' : ' grise'}`}>
          <input type="checkbox" disabled={!lim} checked={!!lim && suite.limite} onChange={(ev) => maj({ ...suite, limite: ev.target.checked })} />
          Limite
        </label>
      </div>
      {!lim && l.ok && <p className="traceur-aide">Pas de limite finie visible : la case « Limite » reste grisée.</p>}
      <p className="params-titre">Termes calculés</p>
      <div className="suite-termes" aria-live="polite">
        {t.slice(0, suite.n + 1).map((v, k) => (
          <span key={k} className="suite-terme" data-tex={latexTerme(k, v)}>
            <MathInline tex={latexTerme(k, v)} />
          </span>
        ))}
      </div>
      <p className="traceur-aide">Les termes suivants restent en gris clair tant qu’on n’a pas touché « Terme suivant ».</p>
      <div className="lieu-ligne">
        <button type="button" className="projection-duree" onClick={() => maj({ ...suite, n: 0 })} disabled={suite.n === 0}>
          Recommencer
        </button>
        <button type="button" className="projection-duree" onClick={() => cadrer(suite)}>
          Cadrer la vue
        </button>
        <button type="button" className="projection-duree lieu-retirer" onClick={() => annotations.retirer(cle, suite.id)}>
          <Pictogramme nom="fermer" taille={16} /> Retirer
        </button>
      </div>
    </div>
  )
}

// ---------- onglet Valeurs ----------

export function OngletValeurs({ annotations, page, projection }: { annotations: MagasinAnnotations; page: PageBlanche; projection: Projection }) {
  const cle = clePageBlanche(page.id)
  const elements = annotations.pages.get(cle) ?? []
  const fonctions = elements.filter(estGenre('courbe')).filter(estFonction)
  const table = elements.find(estGenre('valeurs'))
  /** Les points au-dessus du tableau (posé en bas de la page). */
  const cadrer = (t: TableValeurs, c: Courbe) => {
    const f = fonctionCourbe(c, page)
    const xs = abscissesTable(t.de, t.a, t.pas)
    if (f && xs.ok) projection.majPage({ vue: cadrageValeurs(t, xs.xs, f) })
  }
  if (!fonctions.length) return <p className="traceur-aide">Tracez d’abord une fonction (onglet Courbes) : son tableau de valeurs se pose ensuite sur la page.</p>
  if (!table)
    return (
      <div className="traceur-bloc onglet-valeurs">
        {fonctions.length > 1 && <p className="traceur-aide">Fonction du tableau :</p>}
        <ChoixCourbes
          courbes={fonctions}
          choix={null}
          page={page}
          etiquette="Fonction du tableau"
          choisir={(c) => {
            const t: TableValeurs = { genre: 'valeurs', id: nouvelId(), courbe: c.id, de: '−2', a: '4', pas: '1', office: false, placer: true, cachee: false, images: {}, choisi: null }
            annotations.ajouter(cle, t)
            cadrer(t, c)
          }}
        />
        <p className="traceur-aide">Toucher la fonction : le tableau se pose sur la page (de −2 à 4, pas 1 ; modifiable ensuite).</p>
      </div>
    )
  const maj = (n: TableValeurs) => {
    annotations.noterModif(cle, table)
    annotations.remplacer(cle, n)
  }
  const xs = abscissesTable(table.de, table.a, table.pas)
  return (
    <div className="traceur-bloc onglet-valeurs">
      {fonctions.length > 1 && <ChoixCourbes courbes={fonctions} choix={table.courbe} page={page} etiquette="Fonction du tableau" choisir={(c) => maj({ ...table, courbe: c.id })} />}
      {fonctions.length === 1 && (
        <p className="lieu-resultat">
          <MathInline tex={(() => {
            const c = fonctions[0]
            const l = lireFonction(c.saisie, page.angle)
            return l.ok ? `${c.nom}(x) = ${l.latex}` : c.nom
          })()} />
        </p>
      )}
      <div className="lieu-ligne valeurs-bornes">
        <span className="lieu-mot">de</span>
        <ChampCourt etiquette="Première abscisse" valeur={table.de} appliquer={(v) => maj({ ...table, de: v, images: {}, choisi: null })} />
        <span className="lieu-mot">à</span>
        <ChampCourt etiquette="Dernière abscisse" valeur={table.a} appliquer={(v) => maj({ ...table, a: v, images: {}, choisi: null })} />
        <span className="lieu-mot">pas</span>
        <ChampCourt etiquette="Pas" valeur={table.pas} appliquer={(v) => maj({ ...table, pas: v, images: {}, choisi: null })} />
      </div>
      {!xs.ok && (
        <p className="traceur-erreur" role="alert">
          {xs.erreur}
        </p>
      )}
      <p className="params-titre">Remplir les images</p>
      <Segmente
        etiquette="Remplir les images"
        valeur={table.office ? 'office' : 'classe'}
        choix={[
          ['classe', 'par la classe'],
          ['office', 'd’office'],
        ]}
        changer={(v) => maj({ ...table, office: v === 'office' })}
      />
      <label className="traceur-case">
        <input type="checkbox" checked={table.placer} onChange={(ev) => maj({ ...table, placer: ev.target.checked })} />
        Placer les points tapés
      </label>
      <label className="traceur-case">
        <input type="checkbox" checked={table.cachee} onChange={(ev) => maj({ ...table, cachee: ev.target.checked })} />
        Courbe cachée au début
      </label>
      <p className="traceur-aide">Toucher une colonne du tableau allume son point ; toucher un point allume sa colonne. Une image fausse se voit en rouge.</p>
      <div className="lieu-ligne">
        <button type="button" className="projection-duree" disabled={!Object.keys(table.images).length} onClick={() => maj({ ...table, images: {} })}>
          Effacer les images
        </button>
        <button
          type="button"
          className="projection-duree"
          onClick={() => {
            const c = fonctions.find((k) => k.id === table.courbe)
            if (c) cadrer(table, c)
          }}
        >
          Cadrer la vue
        </button>
        <button type="button" className="projection-duree lieu-retirer" onClick={() => annotations.retirer(cle, table.id)}>
          <Pictogramme nom="fermer" taille={16} /> Retirer
        </button>
      </div>
    </div>
  )
}

// ---------- tableau de valeurs posé sur la page ----------

const COL = 92
const COL0 = 104
const HAUT_TABLE = 496

/** Géométrie du tableau (px logiques de la page) : à droite, au-dessus de la barre du bas. */
export function placeTable(n: number): { gauche: number; haut: number; largeur: number } {
  const largeur = COL0 + n * COL
  return { gauche: 1264 - largeur, haut: HAUT_TABLE, largeur }
}
/** Hauteur du tableau posé (deux rangées de 48 px et leurs bords). */
const HAUTEUR_TABLE = 2 * 48 + 4

/** Un point faux placé est-il caché (derrière le tableau, sous la barre du bas ou hors de la page) ? */
function pointsFauxCaches(t: TableValeurs, xs: number[], f: (x: number) => number, page: PageBlanche): boolean {
  if (t.office || !t.placer) return false
  const r = repereVue(page)
  const { gauche, haut, largeur } = placeTable(xs.length)
  return xs.some((x, i) => {
    const j = jugerImage(t.images[String(i)], f(x))
    if (j.etat !== 'fausse') return false
    const [px, py] = [versPxX(x, r), versPxY(j.valeur, r)]
    if (!Number.isFinite(py) || px < 14 || px > 1266 || py < 14 || py > 600) return true
    return px + 14 > gauche && px - 14 < gauche + largeur && py + 14 > haut && py - 14 < haut + HAUTEUR_TABLE
  })
}

/**
 * Tableau de valeurs (x | f(x)) sur la page : cellules à toucher (colonne allumée, image tapée par la classe) quand
 * `annotations` est donné et `interactif` ; sinon rendu fixe (export, stylo pris).
 */
export function TableauValeursPage({ elements, page, annotations, cle, interactif, cadrer }: { elements: ElementAnnotation[]; page: PageBlanche; annotations?: MagasinAnnotations; cle?: string; interactif?: boolean; cadrer?: (vue: VueRepere) => void }) {
  const [edition, setEdition] = useState<{ id: string; i: number; texte: string } | null>(null)
  const tables = elements.filter(estGenre('valeurs'))
  // Un point faux ne reste jamais caché par le tableau : quand les points faux changent (image tapée, « Placer les points
  // tapés » recoché, retour à « par la classe »…) et que l'un d'eux tombe derrière lui, la vue est recadrée (sans lutter
  // contre un déplacement de la vue fait à la main : seul un changement des points faux déclenche le recadrage).
  const actifPage = !!annotations && !!cle && !!interactif && !!cadrer
  const signature = tables
    .map((t) => (t.office || !t.placer ? '' : `${t.id}:${t.courbe}:${t.de}:${t.a}:${t.pas}:${JSON.stringify(t.images)}`))
    .join('|')
  useEffect(() => {
    if (!actifPage || !signature) return
    for (const t of tables) {
      const c = elements.filter(estGenre('courbe')).find((k) => k.id === t.courbe)
      const f = c && fonctionCourbe(c, page)
      const xs = abscissesTable(t.de, t.a, t.pas)
      if (f && xs.ok && pointsFauxCaches(t, xs.xs, f, page)) {
        cadrer!(cadrageValeurs(t, xs.xs, f))
        return
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature, actifPage])
  if (!tables.length) return null
  return (
    <>
      {tables.map((t) => {
        const c = elements.filter(estGenre('courbe')).find((k) => k.id === t.courbe)
        const f = c && fonctionCourbe(c, page)
        const xs = abscissesTable(t.de, t.a, t.pas)
        if (!c || !f || !xs.ok) return null
        const { gauche, haut } = placeTable(xs.xs.length)
        const actif = !!annotations && !!cle && interactif
        const maj = (n: TableValeurs, annulable = true) => {
          if (!annotations || !cle) return
          if (annulable) annotations.noterModif(cle, t)
          annotations.remplacer(cle, n)
        }
        const choisir = (i: number) => maj({ ...t, choisi: t.choisi === i ? null : i }, false)
        const valider = (i: number, texte: string, suivant: boolean) => {
          const images = { ...t.images }
          if (texte.trim()) images[String(i)] = texte.trim()
          else delete images[String(i)]
          if ((t.images[String(i)] ?? '') !== (images[String(i)] ?? '')) maj({ ...t, images, choisi: i })
          const j = i + 1
          setEdition(suivant && j < xs.xs.length && Number.isFinite(f(xs.xs[j])) ? { id: t.id, i: j, texte: t.images[String(j)] ?? '' } : null)
        }
        return (
          <div key={t.id} className={`valeurs-page${actif ? ' projection-interactif' : ''}`} style={{ left: gauche, top: haut }} data-table={t.id} onClick={(e) => actif && e.stopPropagation()} onPointerDown={(e) => actif && e.stopPropagation()}>
            <div className="valeurs-ligne">
              <span className="valeurs-entete" style={{ width: COL0 }}>
                <MathInline tex="x" />
              </span>
              {xs.xs.map((x, i) => (
                <button key={i} type="button" tabIndex={actif ? 0 : -1} className={`valeurs-cellule valeurs-x${t.choisi === i ? ' choisie' : ''}`} style={{ width: COL }} aria-label={`Colonne x = ${String(x).replace('.', ',').replace('-', '−')}`} aria-pressed={t.choisi === i} onClick={() => actif && choisir(i)}>
                  <MathInline tex={latexImage(x)} />
                </button>
              ))}
            </div>
            <div className="valeurs-ligne">
              <span className="valeurs-entete" style={{ width: COL0 }}>
                <MathInline tex={`${c.nom}(x)`} />
              </span>
              {xs.xs.map((x, i) => {
                const fx = f(x)
                const horsDomaine = !Number.isFinite(fx)
                const enEdition = actif && edition?.id === t.id && edition.i === i
                const j = jugerImage(t.images[String(i)], fx)
                const classe = `valeurs-cellule valeurs-image${t.choisi === i ? ' choisie' : ''}${horsDomaine ? ' hors' : ''}${!t.office && j.etat === 'fausse' ? ' fausse' : ''}${!t.office && j.etat === 'illisible' ? ' fausse' : ''}`
                if (enEdition)
                  return (
                    <span key={i} className={`${classe} edition`} style={{ width: COL }}>
                      <input
                        className="valeurs-saisie"
                        type="text"
                        autoFocus
                        autoComplete="off"
                        autoCorrect="off"
                        autoCapitalize="off"
                        spellCheck={false}
                        aria-label={`Image de ${String(x).replace('.', ',').replace('-', '−')}`}
                        value={edition.texte}
                        onChange={(e) => setEdition({ ...edition, texte: normaliserSigneMoins(e.target.value) })}
                        onBlur={() => valider(i, edition.texte, false)}
                        onKeyDown={(e) => {
                          e.stopPropagation()
                          if (e.key === 'Enter') {
                            e.preventDefault()
                            valider(i, edition.texte, true)
                          } else if (e.key === 'Escape') setEdition(null)
                        }}
                      />
                    </span>
                  )
                const contenu = horsDomaine ? null : t.office ? <MathInline tex={latexImage(fx)} /> : j.etat === 'juste' || j.etat === 'fausse' ? <MathInline tex={latexImage(j.valeur)} /> : j.etat === 'illisible' ? <span className="valeurs-brut">{t.images[String(i)]}</span> : null
                return (
                  <button
                    key={i}
                    type="button"
                    tabIndex={actif ? 0 : -1}
                    className={classe}
                    style={{ width: COL }}
                    data-tex={horsDomaine ? '' : t.office ? latexImage(fx) : j.etat === 'juste' || j.etat === 'fausse' ? latexImage(j.valeur) : ''}
                    aria-label={horsDomaine ? 'Pas d’image' : `Image de ${String(x).replace('.', ',').replace('-', '−')}`}
                    onClick={() => {
                      if (!actif) return
                      if (t.choisi !== i) maj({ ...t, choisi: i }, false)
                      if (!t.office && !horsDomaine) setEdition({ id: t.id, i, texte: t.images[String(i)] ?? '' })
                    }}
                  >
                    {contenu}
                  </button>
                )
              })}
            </div>
          </div>
        )
      })}
    </>
  )
}

// ---------- étiquettes sur le repère (écran et export) ----------

function largeur(latex: string, taille: number) {
  const visible = latex.replace(/\\(left|right|text|mathrm|,|;|quad|approx|cap|in)/g, ' ').replace(/\\[a-zA-Z]+/g, 'x').replace(/[{}\\^_]/g, '')
  return 24 + visible.length * taille * 0.5
}

/** Rectangle occupé sur la page (px logiques) : gauche, haut, droite, bas. */
type Rect = [number, number, number, number]
const seCoupent = (a: Rect, b: Rect) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3]
/** Le segment [p q] traverse-t-il le rectangle ? (découpage de Liang-Barsky) */
function segmentDansRect([x0, y0]: P2, [x1, y1]: P2, [g, h, d, b]: Rect): boolean {
  let t0 = 0
  let t1 = 1
  const dx = x1 - x0
  const dy = y1 - y0
  for (const [pp, qq] of [
    [-dx, x0 - g],
    [dx, d - x0],
    [-dy, y0 - h],
    [dy, b - y0],
  ]) {
    if (Math.abs(pp) < 1e-12) {
      if (qq < 0) return false
      continue
    }
    const q = qq / pp
    if (pp < 0) t0 = Math.max(t0, q)
    else t1 = Math.min(t1, q)
    if (t0 > t1) return false
  }
  return true
}
const ligneDansRect = (l: P2[], r: Rect) => l.some((p, i) => i > 0 && segmentDansRect(l[i - 1], p, r))
/** Largeur (px) estimée de « u_k » en KaTeX à la taille donnée. */
const largeurTerme = (k: number, taille: number) => taille * (0.62 + 0.42 * String(k).length) + 2

/**
 * Étiquettes u₀ … u_n le long de l'axe des abscisses de la toile : TOUTES montrées (u₄ sautait à n = 5). Sur une rangée tant
 * qu'elles tiennent, sinon deux rangées en alternance, puis en plus petit (26 → 15 px) ; en dernier recours (termes trop
 * serrés), décalées vers la droite dans leur rangée avec un petit trait vers leur abscisse.
 */
export function placerTermes(xs: number[], axe: number): { k: number; gauche: number; haut: number; taille: number; x: number }[] {
  const essayer = (taille: number, decaler: boolean) => {
    const fins = [-Infinity, -Infinity]
    const res: { k: number; gauche: number; haut: number; taille: number; x: number }[] = []
    for (let k = 0; k < xs.length; k++) {
      const w = largeurTerme(k, taille)
      const g0 = xs[k] - w / 2
      let rangee = fins.findIndex((f) => g0 >= f + 3)
      let g = g0
      if (rangee < 0) {
        if (!decaler) return null
        rangee = fins[0] <= fins[1] ? 0 : 1
        g = fins[rangee] + 3
      }
      fins[rangee] = g + w
      const haut0 = axe - 9 - taille * 1.2
      res.push({ k, gauche: g, haut: rangee === 0 ? haut0 : haut0 - taille * 1.25 - 2, taille, x: xs[k] })
    }
    return res
  }
  for (const t of [26, 22, 18, 15]) {
    const res = essayer(t, false)
    if (res) return res
  }
  return essayer(15, true)!
}

/**
 * Étiquettes de la planche 3 : M et P, construction, coordonnées et équations du lieu ; suite (relation, termes sous l'axe,
 * y = x, limite, vue « les deux » : petit repère (n ; uₙ) en bas à gauche) ; points faux du tableau ; le tableau lui-même
 * dans l'export (`avecTable`).
 */
export function EtiquettesLieux({ elements, page, instant = 0, avecTable = false }: { elements: ElementAnnotation[]; page: PageBlanche; instant?: number; avecTable?: boolean }) {
  const r = useMemo(() => repereVue(page), [page])
  void instant
  const maintenant = Date.now()
  const morceaux: React.ReactNode[] = []
  /** Place prise par les étiquettes déjà posées (les suivantes l'évitent). */
  const occupees: Rect[] = []
  let rang = 0
  const boite = (cle: string, tex: string, couleur: string, x?: number, y?: number, taille = 24) => {
    const l = largeur(tex, taille)
    const gx = borne(x ?? 1262 - l, 4, 1276 - l)
    const gy = borne(y ?? 70 + rang++ * 62, 4, 600)
    occupees.push([gx, gy, gx + l, gy + taille * 1.25 + 14])
    morceaux.push(
      <span key={cle} className="traceur-boite" style={{ left: gx, top: gy, borderColor: couleur, fontSize: taille }} data-tex={tex}>
        <MathInline tex={tex} />
      </span>,
    )
  }
  const libre = (cle: string, x: number, y: number, tex: string, couleur: string, taille = 28, classe = 'traceur-libre') => {
    const gx = borne(x, 2, 1250)
    const gy = borne(y, 2, 690)
    occupees.push([gx, gy, gx + largeur(tex, taille) - 24, gy + taille * 1.45])
    morceaux.push(
      <span key={cle} className={classe} style={{ left: gx, top: gy, color: couleur, fontSize: taille }} data-tex={tex}>
        <MathInline tex={tex} />
      </span>,
    )
  }
  for (const l of elements.filter(estGenre('lieu'))) {
    const e = etatLieu(l, elements, page, maintenant)
    if (e.prep.ok) boite(`c${l.id}`, e.prep.latex, COULEUR_TRACE)
    if (l.coordonnees) {
      const c = e.coordonnees()
      if (c) boite(`k${l.id}`, c, '#33434f')
    }
    if (l.equation) {
      const q = e.equation()
      if (q.ok) boite(`q${l.id}`, q.latex, COULEUR_EQUATION)
    }
    const texTapee = e.tapee?.ok ? (e.tapee.sorte === 'fonction' ? `y = ${e.tapee.latex}` : e.tapee.latex) : null
    const q = l.equation ? e.equation() : null
    if (texTapee && !(q?.ok && q.latex === texTapee)) boite(`t${l.id}`, texTapee, COULEUR_EQUATION)
    if (e.M) libre(`m${l.id}`, versPxX(e.M[0], r) - 42, versPxY(e.M[1], r) - 58, 'M', COULEUR_M, 32, 'traceur-libre traceur-nom-point')
    if (e.P) libre(`p${l.id}`, versPxX(e.P[0], r) + 10, versPxY(e.P[1], r) + 6, 'P', COULEUR_TRACE, 32, 'traceur-libre traceur-nom-point')
  }
  for (const s of elements.filter(estGenre('suite'))) {
    const l = lectureSuite(s, page)
    if (!l.ok) continue
    const t = termesSuite(s, l)
    const lim = s.limite ? limiteDe(s, l) : null
    const avecToile = s.vue !== 'points' && !toileImpossible(l)
    boite(`s${s.id}`, l.recurrence ? `${l.latex},\\ u_0 = ${latexImage(l.u0)}` : l.latex, s.couleur)
    if (avecToile) {
      if (lim) boite(`l${s.id}`, `\\ell = ${lim.latex}`, COULEUR_EQUATION, versPxX(lim.valeur, r) - largeur(`\\ell = ${lim.latex}`, 26) - 14, versPxY(lim.valeur, r) - 56, 26)
      const axe = versPxY(0, r)
      const xsTermes: number[] = []
      for (let k = 0; k <= Math.min(s.n, t.length - 1) && Number.isFinite(t[k]); k++) xsTermes.push(versPxX(t[k], r))
      const traits: React.ReactNode[] = []
      for (const e of placerTermes(xsTermes, axe)) {
        const w = largeurTerme(e.k, e.taille)
        occupees.push([e.gauche, e.haut, e.gauche + w, e.haut + e.taille * 1.2])
        morceaux.push(
          <span key={`u${s.id}${e.k}`} className="traceur-libre suite-indice" style={{ left: e.gauche, top: e.haut, color: COULEUR_TRACE, fontSize: e.taille }} data-tex={`u_{${e.k}}`}>
            <MathInline tex={`u_{${e.k}}`} />
          </span>,
        )
        if (Math.abs(e.gauche + w / 2 - e.x) > 3) traits.push(<line key={e.k} x1={e.gauche + w / 2} y1={e.haut + e.taille * 1.15} x2={e.x} y2={axe - 2} stroke={COULEUR_TRACE} strokeWidth={1.5} />)
      }
      if (traits.length)
        morceaux.push(
          <svg key={`ut${s.id}`} width={1280} height={720} viewBox="0 0 1280 720" style={{ position: 'absolute', left: 0, top: 0 }}>
            {traits}
          </svg>,
        )
      // Obstacles des deux étiquettes de droites : les traits du dessin (droites, toile, pointillés, axes), le petit repère.
      const f = (v: number) => l.f(v, 0)
      const ligneF: P2[] = []
      for (let sx = 0; sx <= 1280; sx += 8) {
        const sy = versPxY(f(depuisPxX(sx, r)), r)
        if (Number.isFinite(sy) && sy > -2000 && sy < 3000) ligneF.push([sx, sy])
      }
      const ligneX: P2[] = [
        [0, versPxY(depuisPxX(0, r), r)],
        [1280, versPxY(depuisPxX(1280, r), r)],
      ]
      const pt = (p: [number, number]): P2 => [versPxX(p[0], r), versPxY(p[1], r)]
      const lignes: P2[][] = [ligneF, ligneX, toile(t, s.n).map(pt)]
      for (let k = 1; k <= Math.min(s.n, t.length - 1); k++) if (Number.isFinite(t[k])) lignes.push([pt([t[k], t[k]]), [versPxX(t[k], r), axe]])
      if (lim) lignes.push([pt([0, lim.valeur]), pt([lim.valeur, lim.valeur]), pt([lim.valeur, 0])])
      const ax = versPxX(0, r)
      const rects: Rect[] = [
        [ax - 42, -10, ax + 6, 730],
        [-10, axe - 6, 1290, axe + 30],
      ]
      if (s.vue === 'deux') rects.push([10, 354, 622, 602])
      /** Croisement de y = f(x) et de y = x (là où la toile s'enroule) : ℓ, ou le premier visible. */
      let croisement: P2 | null = lim ? pt([lim.valeur, lim.valeur]) : null
      for (let i = 1; !croisement && i < ligneF.length; i++) {
        const [a, b] = [ligneF[i - 1], ligneF[i]]
        const da = depuisPxY(a[1], r) - depuisPxX(a[0], r)
        const db = depuisPxY(b[1], r) - depuisPxX(b[0], r)
        if (da === 0 || da * db < 0) croisement = a
      }
      /** Étiquette posée le long d'une droite (coin à 6 px d'un de ses points), sans rien chevaucher ; la meilleure selon `note`. */
      const lelong = (ligne: P2[], tex: string, taille: number, note: (p: P2) => number): P2 | null => {
        const w = largeur(tex, taille) - 24 + 6
        const h = taille * 1.45
        let meilleur: { p: P2; n: number } | null = null
        for (const [sx, sy] of ligne) {
          if (sx < 8 || sx > 1272 || sy < 70 || sy > 600 || rects.some((q) => sx > q[0] && sx < q[2] && sy > q[1] && sy < q[3])) continue
          const n = note([sx, sy])
          if (meilleur && n <= meilleur.n) continue
          for (const [dx, dy] of [
            [-1, -1],
            [1, -1],
            [-1, 1],
            [1, 1],
          ]) {
            const gx = dx < 0 ? sx - 6 - w : sx + 6
            const gy = dy < 0 ? sy - 6 - h : sy + 6
            const b: Rect = [gx, gy, gx + w, gy + h]
            if (gx < 6 || gx + w > 1274 || gy < 70 || gy + h > 600) continue
            if (occupees.some((o) => seCoupent(o, b)) || rects.some((o) => seCoupent(o, b)) || lignes.some((li) => ligneDansRect(li, [b[0] - 4, b[1] - 4, b[2] + 4, b[3] + 4]))) continue
            meilleur = { p: [gx, gy], n }
            break
          }
        }
        return meilleur?.p ?? null
      }
      // y = x : près de son endroit habituel (x = 940 px) s'il est libre.
      const yeX = versPxY(depuisPxX(940, r), r)
      const ppX = lelong(
        Array.from({ length: 161 }, (_, i): P2 => [i * 8, versPxY(depuisPxX(i * 8, r), r)]),
        'y = x',
        22,
        ([sx, sy]) => -Math.hypot(sx - 940, sy - yeX),
      )
      if (ppX) libre(`yx${s.id}`, ppX[0], ppX[1], 'y = x', '#5b6b77', 22)
      // y = f(x) : loin du croisement des deux droites (au bord de la zone visible, du côté libre), sans chevauchement.
      const texF = `y = ${l.latex.replace(/^u_\{n\+1\} = /, '').replace(/u_n/g, 'x')}`
      const ppF = lelong(ligneF, texF, 22, ([sx, sy]) => (croisement ? Math.hypot(sx - croisement[0], sy - croisement[1]) : sx))
      if (ppF) libre(`yf${s.id}`, ppF[0], ppF[1], texF, s.couleur, 22)
    } else if (lim) boite(`l${s.id}`, `\\ell = ${lim.latex}`, COULEUR_EQUATION, 1100, versPxY(lim.valeur, r) - 56, 24)
    if (s.vue === 'deux' && avecToile) morceaux.push(<EncartSuite key={`e${s.id}`} s={s} t={t} lim={lim?.valeur ?? null} />)
  }
  for (const t of elements.filter(estGenre('valeurs'))) {
    if (t.office || !t.placer) continue
    const c = elements.filter(estGenre('courbe')).find((k) => k.id === t.courbe)
    const f = c && fonctionCourbe(c, page)
    const xs = abscissesTable(t.de, t.a, t.pas)
    if (!f || !xs.ok) continue
    xs.xs.forEach((x, i) => {
      const j = jugerImage(t.images[String(i)], f(x))
      if (j.etat !== 'fausse') return
      const tex = `\\left(${latexImage(x)}\\,;\\,${latexImage(j.valeur)}\\right) \\text{ n’est pas sur la courbe}`
      const l = largeur(tex, 22)
      // Au-dessus du tableau posé en bas de la page.
      boite(`f${t.id}${i}`, tex, COULEUR_FAUX, versPxX(x, r) - l - 26, Math.min(versPxY(j.valeur, r) - 22, HAUT_TABLE - 54), 22)
    })
  }
  if (!morceaux.length && !avecTable) return null
  return (
    <div className="traceur-calque traceur-calque--lieux" aria-hidden="true">
      {morceaux}
      {avecTable && <TableauValeursPage elements={elements} page={page} />}
    </div>
  )
}

/** Vue « les deux » : petit repère (n ; uₙ) en bas à gauche de la page (termes montrés pleins, suivants en gris clair). */
function EncartSuite({ s, t, lim }: { s: Suite; t: number[]; lim: number | null }) {
  const [X, Y, L, H] = [16, 360, 600, 236]
  const nMax = Math.max(10, s.n + 5)
  const vals = t.slice(0, nMax + 1).filter(Number.isFinite)
  if (lim !== null) vals.push(lim)
  const hi = Math.max(1, ...vals)
  const lo = Math.min(0, ...vals)
  const pasY = (() => {
    const brut = (hi - lo) / 4
    const p = 10 ** Math.floor(Math.log10(brut))
    return [1, 2, 5, 10].map((m) => m * p).find((v) => v >= brut) ?? brut
  })()
  const [g, d, h, b] = [X + 46, X + L - 30, Y + 22, Y + H - 34]
  const px = (n: number) => g + ((n + 0.3) / (nMax + 0.8)) * (d - g)
  const py = (u: number) => b - ((u - lo) / (hi - lo || 1)) * (b - h)
  const graduations: number[] = []
  for (let v = Math.ceil(lo / pasY) * pasY; v <= hi + 1e-9; v += pasY) graduations.push(Math.round(v * 1e6) / 1e6)
  return (
    <>
      <svg className="suite-encart" width={1280} height={720} viewBox="0 0 1280 720" style={{ position: 'absolute', left: 0, top: 0 }}>
        <rect x={X} y={Y} width={L} height={H} rx={10} fill="#fff" stroke="#ccd8e0" strokeWidth={1.5} />
        <line x1={g - 10} y1={b} x2={d + 14} y2={b} stroke="#182430" strokeWidth={2} />
        <line x1={px(0)} y1={b + 8} x2={px(0)} y2={h - 10} stroke="#182430" strokeWidth={2} />
        <path d={`M ${d + 14} ${b} l -10 -5 v 10 z`} fill="#182430" />
        <path d={`M ${px(0)} ${h - 12} l -5 10 h 10 z`} fill="#182430" />
        {graduations.map((v) => (
          <g key={v}>
            <line x1={px(0) - 5} y1={py(v)} x2={px(0) + 5} y2={py(v)} stroke="#182430" strokeWidth={1.5} />
            <text x={px(0) - 10} y={py(v) + 5} textAnchor="end" fontSize={15} fill="#33434f">
              {String(v).replace('.', ',').replace('-', '−')}
            </text>
          </g>
        ))}
        {Array.from({ length: nMax }, (_, k) => k + 1).map((k) => (
          <g key={k}>
            <line x1={px(k)} y1={b - 5} x2={px(k)} y2={b + 5} stroke="#182430" strokeWidth={1.5} />
            {k <= 10 || k % 5 === 0 ? (
              <text x={px(k)} y={b + 22} textAnchor="middle" fontSize={15} fill="#33434f">
                {k}
              </text>
            ) : null}
          </g>
        ))}
        {lim !== null && <line x1={px(0)} y1={py(lim)} x2={d} y2={py(lim)} stroke={COULEUR_EQUATION} strokeWidth={2.5} strokeDasharray="9 7" />}
        {t.slice(0, nMax + 1).map((v, k) =>
          Number.isFinite(v) && v >= lo - 1e-9 && v <= hi + 1e-9 ? (
            k <= s.n ? <circle key={k} cx={px(k)} cy={py(v)} r={8} fill={s.couleur} stroke="#fff" strokeWidth={2} /> : <circle key={k} cx={px(k)} cy={py(v)} r={7} fill="#fff" stroke="#9fb0bd" strokeWidth={2.5} />
          ) : null,
        )}
      </svg>
      <span className="traceur-libre" style={{ left: px(0) + 8, top: h - 20, fontSize: 22 }} data-tex="u_n">
        <MathInline tex="u_n" />
      </span>
      <span className="traceur-libre" style={{ left: d - 4, top: b - 38, fontSize: 22 }} data-tex="n">
        <MathInline tex="n" />
      </span>
    </>
  )
}

// ---------- poignées : M glissé sur sa courbe, points du tableau ----------

export function PoigneesLieux({ annotations, page, blanche, outils, echelle, versDiapo }: { annotations: MagasinAnnotations; page: string; blanche: PageBlanche; outils: OutilsLocaux; echelle: number; versDiapo: (cx: number, cy: number) => P2 }) {
  const elements = annotations.pages.get(page) ?? []
  const lieux = elements.filter(estGenre('lieu'))
  const tables = elements.filter(estGenre('valeurs'))
  if (outils.stylo || (!lieux.length && !tables.length)) return null
  const r = repereVue(blanche)
  const v = vueDe(blanche)
  const rayon = Math.max(22, echelle > 0 ? 22 / echelle : 22)
  const maintenant = Date.now()
  return (
    <svg className="traceur-poignees" width={1280} height={720} viewBox="0 0 1280 720">
      {lieux.map((l) => {
        const e = etatLieu(l, elements, blanche, maintenant)
        if (!e.M || !e.support) return null
        const s = e.support
        return (
          <circle
            key={l.id}
            className="poignee projection-interactif poignee-lieu"
            cx={versPxX(e.M[0], r)}
            cy={versPxY(e.M[1], r)}
            r={rayon}
            onPointerDown={(ev) => {
              if (ev.pointerType === 'mouse' && ev.button !== 0) return
              ev.stopPropagation()
              ev.preventDefault()
              const avant = l
              let dernier: Lieu = l.animation ? { ...l, u: e.u, balaye: e.balaye, animation: null } : l
              const n = s.ferme ? 720 : 600
              const essais: [number, P2][] = []
              for (let i = 0; i <= n; i++) {
                const u = s.ferme ? (360 * i) / n : s.min + ((s.max - s.min) * i) / n
                const M = s.point(u)
                if (M) essais.push([u, [versPxX(M[0], r), versPxY(M[1], r)]])
              }
              suivrePointeur(
                ev,
                (pe) => {
                  const [mx, my] = ecranVersRepere(v, versDiapo(pe.clientX, pe.clientY))
                  const q: P2 = [versPxX(mx, r), versPxY(my, r)]
                  let best = essais[0]
                  let d = Infinity
                  for (const k of essais) {
                    const dd = Math.hypot(k[1][0] - q[0], k[1][1] - q[1])
                    if (dd < d) {
                      d = dd
                      best = k
                    }
                  }
                  if (!best) return
                  const u = uDepuisCurseur(dernier.u, best[0], s.ferme)
                  dernier = { ...dernier, u, balaye: (dernier.trace ? [Math.min(dernier.balaye[0], u), Math.max(dernier.balaye[1], u)] : [u, u]) as [number, number] }
                  annotations.remplacer(page, dernier)
                },
                () => {
                  if (dernier !== avant) annotations.noterModif(page, avant)
                },
              )
            }}
            onClick={(ev) => ev.stopPropagation()}
          >
            <title>Glisser le point M sur sa courbe</title>
          </circle>
        )
      })}
      {tables.map((t) => {
        const c = elements.filter(estGenre('courbe')).find((k) => k.id === t.courbe)
        const f = c && fonctionCourbe(c, blanche)
        const xs = abscissesTable(t.de, t.a, t.pas)
        if (!f || !xs.ok) return null
        return xs.xs.map((x, i) => {
          const y = f(x)
          if (!Number.isFinite(y)) return null
          const [cx, cy] = [versPxX(x, r), versPxY(y, r)]
          if (cx < -20 || cx > 1300 || cy < -20 || cy > 740) return null
          return (
            <circle
              key={`${t.id}${i}`}
              className="poignee projection-interactif poignee-valeur"
              cx={cx}
              cy={cy}
              r={Math.min(rayon, 18)}
              onPointerDown={(ev) => {
                ev.stopPropagation()
                ev.preventDefault()
                annotations.remplacer(page, { ...t, choisi: t.choisi === i ? null : i })
              }}
              onClick={(ev) => ev.stopPropagation()}
            >
              <title>{`Allumer la colonne x = ${String(x).replace('.', ',').replace('-', '−')}`}</title>
            </circle>
          )
        })
      })}
    </svg>
  )
}

