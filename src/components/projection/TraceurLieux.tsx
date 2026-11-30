import { useEffect, useId, useMemo, useState } from 'react'
import { MathInline } from '../Math'
import { normaliserSigneMoins } from '../../lib/normaliserSaisie'
import { clePageBlanche } from '../../lib/projection/annotations'
import type { Courbe, ElementAnnotation, PageBlanche } from '../../lib/projection/annotations'
import { estFonction, lireCourbeElement } from '../../lib/projection/equations'
import { balayeA, CONSTRUCTIONS, debutAnimationLieu, positionM, supportDe, uDepuisCurseur } from '../../lib/projection/lieux'
import type { Construction, Lieu, Support } from '../../lib/projection/lieux'
import { COULEUR_EQUATION, COULEUR_FAUX, COULEUR_M, COULEUR_TRACE, etatLieu, lectureSuite, limiteDe, termesSuite, toileImpossible } from '../../lib/projection/lieuxPeinture'
import { abscissesTable, jugerImage, latexImage, latexTerme, N_MAX, normaliserSuite, vueSuite, vueValeurs } from '../../lib/projection/suites'
import type { Suite, TableValeurs } from '../../lib/projection/suites'
import { depuisPxX, lireFonction, versPxX, versPxY } from '../../lib/projection/traceur'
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
        <p className="traceur-aide">Trace d’abord un cercle, une droite ou une courbe (onglet Courbes, par exemple « x² + y² = 16 ») : le point M se pose dessus.</p>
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
    if (f && xs.ok) projection.majPage({ vue: vueValeurs(xs.xs, xs.xs.map(f)) })
  }
  if (!fonctions.length) return <p className="traceur-aide">Trace d’abord une fonction (onglet Courbes) : son tableau de valeurs se pose ensuite sur la page.</p>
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

/**
 * Tableau de valeurs (x | f(x)) sur la page : cellules à toucher (colonne allumée, image tapée par la classe) quand
 * `annotations` est donné et `interactif` ; sinon rendu fixe (export, stylo pris).
 */
export function TableauValeursPage({ elements, page, annotations, cle, interactif }: { elements: ElementAnnotation[]; page: PageBlanche; annotations?: MagasinAnnotations; cle?: string; interactif?: boolean }) {
  const [edition, setEdition] = useState<{ id: string; i: number; texte: string } | null>(null)
  const tables = elements.filter(estGenre('valeurs'))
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
  let rang = 0
  const boite = (cle: string, tex: string, couleur: string, x?: number, y?: number, taille = 24) => {
    const l = largeur(tex, taille)
    const gx = x ?? 1262 - l
    const gy = y ?? 70 + rang++ * 62
    morceaux.push(
      <span key={cle} className="traceur-boite" style={{ left: borne(gx, 4, 1276 - l), top: borne(gy, 4, 600), borderColor: couleur, fontSize: taille }} data-tex={tex}>
        <MathInline tex={tex} />
      </span>,
    )
  }
  const libre = (cle: string, x: number, y: number, tex: string, couleur: string, taille = 28, classe = 'traceur-libre') =>
    morceaux.push(
      <span key={cle} className={classe} style={{ left: borne(x, 2, 1250), top: borne(y, 2, 690), color: couleur, fontSize: taille }} data-tex={tex}>
        <MathInline tex={tex} />
      </span>,
    )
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
      const axe = versPxY(0, r)
      let dernier = -Infinity
      for (let k = 0; k <= Math.min(s.n, t.length - 1); k++) {
        if (!Number.isFinite(t[k])) break
        const x = versPxX(t[k], r)
        if (Math.abs(x - dernier) < 34) continue
        dernier = x
        libre(`u${s.id}${k}`, x - 10, axe - 40, `u_{${k}}`, COULEUR_TRACE, 26)
      }
      const xe = depuisPxX(940, r)
      const ye = versPxY(xe, r)
      if (ye > 80 && ye < 600) libre(`yx${s.id}`, 950, ye + 8, 'y = x', '#5b6b77', 22)
      // y = f(x) : sous la courbe, vers le bord droit (le haut est pris par la relation et ℓ).
      const texF = `y = ${l.latex.replace(/^u_\{n\+1\} = /, '').replace(/u_n/g, 'x')}`
      for (let sx = 1190; sx >= 760; sx -= 20) {
        const yf = versPxY(l.f(depuisPxX(sx, r), 0), r)
        if (Number.isFinite(yf) && yf > 130 && yf < 560) {
          libre(`yf${s.id}`, sx - largeur(texF, 22) + 70, yf + 16, texF, s.couleur, 22)
          break
        }
      }
      if (lim) boite(`l${s.id}`, `\\ell = ${lim.latex}`, COULEUR_EQUATION, versPxX(lim.valeur, r) - largeur(`\\ell = ${lim.latex}`, 26) - 14, versPxY(lim.valeur, r) - 56, 26)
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

