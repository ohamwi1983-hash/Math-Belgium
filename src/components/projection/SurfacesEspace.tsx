/**
 * Surfaces z = f(x ; y) du traceur 3D (08/12/2026) : onglet « Surfaces » du panneau « 3D » (domaine, curseurs des paramètres,
 * coupe x = k / y = k / z = k, lignes de niveau, points et plan tangent) et colonne de droite de la scène (encarts « à plat »
 * des coupes, points lus, légendes des hauteurs). Calculs PURS : `lib/projection/surfaces.ts`.
 */
import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { MathInline } from '../Math'
import { normaliserSigneMoins } from '../../lib/normaliserSaisie'
import type { ModeAngle } from '../../lib/projection/calculatrice'
import { surCran, valeursCourbe } from '../../lib/projection/traceurEnrichi'
import type { Parametre } from '../../lib/projection/traceurEnrichi'
import {
  COULEUR_TANGENT,
  couleurCoupe,
  couleurHauteur,
  couleurTeinte,
  DEGRADES,
  disposerColonne,
  fonctionSurface,
  latexNb,
  latexSurface,
  lireIntervalle,
  texteEchelle,
  maillage,
  planTangent,
  surfacesAnimees,
  texteCourt,
  tracerEncart,
  valeursSurface,
} from '../../lib/projection/surfaces'
import type { CoupeSurface, PointSurface, SurfaceEspace, SurfacePreparee } from '../../lib/projection/surfaces'
import { DOMAINE_Z_RELATION, latexNomRelation } from '../../lib/projection/surfacesImplicites'
import type { Cadre, CibleEdition } from '../../lib/projection/espace'
import { LigneParametre, useTicAnimation } from './TraceurEnrichi'
import { Pictogramme } from './Pictogrammes'

// ---------- colonne de droite de la scène (SVG + formules KaTeX posées par-dessus) ----------

/** Encarts, points lus, légendes : la partie dessinée (SVG). */
export function ColonneSurfacesSvg({ preps, colonne, echelle = 1 }: { preps: SurfacePreparee[]; colonne: Cadre; echelle?: number }) {
  const boites = disposerColonne(preps, colonne, echelle)
  return (
    <g className="espace-colonne" data-role="colonne-surfaces">
      {boites.map((b, i) => {
        const c = b.cadre
        if (b.sorte === 'legende') {
          const { m, s } = b.sp
          const x0 = c.x + 40
          const w = c.w - 50
          const n = 30
          return (
            <g key={i} data-role={`legende-${s.nom}`}>
              <rect x={c.x} y={c.y} width={c.w} height={c.h} rx={10} fill="#ffffff" stroke="#dfe7ec" strokeWidth={1.5} />
              <text x={c.x + 18} y={c.y + 27} className="espace-lettre" fontSize={26} fill="#182430" textAnchor="middle">
                {s.relation ? s.nom.replace(/\d+$/, '') : s.nom}
                {s.relation && /\d$/.test(s.nom) && (
                  <tspan fontSize={16} dy={6} fontStyle="normal">
                    {s.nom.replace(/^\D+/, '')}
                  </tspan>
                )}
              </text>
              {Array.from({ length: n }, (_, k) => (
                <rect key={k} x={x0 + (w * k) / n} y={c.y + 10} width={w / n + 0.6} height={16} fill={couleurHauteur(s.teinte, (k + 0.5) / n)} />
              ))}
              <rect x={x0} y={c.y + 10} width={w} height={16} fill="none" stroke="#9aa7b1" strokeWidth={1} />
              <text x={x0} y={c.y + 44} className="espace-legende-texte" textAnchor="start">
                {`z min = ${texteCourt(m.zmin)}`}
              </text>
              <text x={x0 + w} y={c.y + 44} className="espace-legende-texte" textAnchor="end">
                {`z max = ${texteCourt(m.zmax)}`}
              </text>
              {m.coupee && (
                <text x={x0} y={c.y + 60} className="espace-legende-note">
                  surface coupée au-delà
                </text>
              )}
              {b.sp.rel && !b.sp.rel.polys.length && (
                <text x={x0} y={c.y + 60} className="espace-legende-note" data-role="relation-vide">
                  aucun point dans la boîte
                </text>
              )}
              {echelle < 1 && (
                <text x={x0} y={c.y + (m.coupee ? 74 : 60)} className="espace-legende-note" data-role="echelle-z">
                  {`axe des z réduit : échelle ${texteEchelle(echelle)}`}
                </text>
              )}
            </g>
          )
        }
        if (b.sorte === 'point') return <rect key={i} x={c.x} y={c.y} width={c.w} height={c.h} rx={10} fill="#ffffff" stroke={COULEUR_TANGENT} strokeOpacity={0.5} strokeWidth={1.5} data-role={`boite-${b.point!.p.nom}`} />
        const zone = { x: c.x + 44, y: c.y + 70, w: c.w - 60, h: Math.max(30, c.h - 70 - 30) }
        const tr = tracerEncart(b.sp, zone)
        if (!tr) return null
        const [hu, hv] = [tr.bornes.h, tr.bornes.v]
        return (
          <g key={i} data-role={`encart-${b.sp.s.nom}`}>
            <rect x={c.x} y={c.y} width={c.w} height={c.h} rx={10} fill="#ffffff" stroke={couleurCoupe} strokeOpacity={0.55} strokeWidth={1.5} />
            <rect x={zone.x} y={zone.y} width={zone.w} height={zone.h} fill="#f6f8f9" />
            {tr.axes.map(([p, q], k) => (
              <line key={k} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke="#33434f" strokeWidth={1.5} />
            ))}
            {tr.segs.map(([p, q], k) => (
              <line key={k} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={couleurCoupe} strokeWidth={3} strokeLinecap="round" data-role="encart-courbe" />
            ))}
            <text x={zone.x} y={zone.y + zone.h + 18} className="espace-legende-texte" textAnchor="start">
              {texteCourt(hu[0])}
            </text>
            <text x={zone.x + zone.w} y={zone.y + zone.h + 18} className="espace-legende-texte" textAnchor="end">
              {texteCourt(hu[1])}
            </text>
            <text x={zone.x + zone.w / 2} y={zone.y + zone.h + 22} className="espace-lettre" fontSize={20} fill="#182430" textAnchor="middle">
              {tr.lettres[0]}
            </text>
            {/* Vertical : la plus grande et la plus petite valeur de la courbe (ligne de niveau : les bornes de y). */}
            {(tr.extremes ? [tr.extremes[1], tr.extremes[0]] : [hv[1], hv[0]]).map((v, k) => (
              <text key={k} x={zone.x - 6} y={tr.versEcran(hu[0], v)[1] + 5} className="espace-legende-texte" textAnchor="end">
                {texteCourt(v)}
              </text>
            ))}
            <text x={zone.x - 22} y={zone.y + zone.h / 2 + 6} className="espace-lettre" fontSize={20} fill="#182430" textAnchor="middle">
              {tr.lettres[1]}
            </text>
          </g>
        )
      })}
    </g>
  )
}

/** Formules de la colonne (KaTeX, nettes à l'écran et à l'export) : titre et équation des encarts, points lus. */
export function ColonneSurfacesHtml({ preps, colonne, echelle = 1 }: { preps: SurfacePreparee[]; colonne: Cadre; echelle?: number }) {
  const boites = disposerColonne(preps, colonne, echelle)
  return (
    <div className="espace-colonne-html" aria-hidden="false">
      {boites.map((b, i) => {
        const c = b.cadre
        if (b.sorte === 'legende') return null
        if (b.sorte === 'point') {
          const pp = b.point!
          return (
            <div key={i} className="espace-boite-point" data-role={`texte-${pp.p.nom}`} style={{ left: c.x + 10, top: c.y + 6, width: c.w - 20 }}>
              <MathInline tex={`${pp.p.nom}\\left(${latexNb(pp.x)}\\,;\\,${latexNb(pp.y)}\\,;\\,${latexNb(pp.z)}\\right)`} />
              {pp.p.tangent && <div className="espace-boite-tangent">{pp.tangent ? <MathInline tex={`\\text{plan tangent : } ${pp.tangent.latex}`} /> : 'pas de plan tangent ici'}</div>}
            </div>
          )
        }
        const cp = b.sp.coupe!
        const rel = !!b.sp.rel
        const titre = rel
          ? `\\text{Coupe de } ${latexNomRelation(b.sp.s.nom)} \\text{ par } ${cp.axe} = ${latexNb(cp.k)}`
          : cp.axe === 'z'
            ? `\\text{Ligne de niveau } ${b.sp.s.nom}(x\\,;y) = ${latexNb(cp.k)}`
            : `\\text{Coupe de } ${b.sp.s.nom} \\text{ par } ${cp.axe} = ${latexNb(cp.k)}`
        // Relation : l'équation n'a de sens que si le plan coupe la surface dans la boîte.
        const vide = rel && cp.segments2D.length === 0
        return (
          <div key={i} className="espace-encart-titre" data-role={`titre-encart-${b.sp.s.nom}`} style={{ left: c.x + 10, top: c.y + 6, width: c.w - 20 }}>
            <MathInline tex={titre} />
            <div className="espace-encart-equation">{vide ? 'aucun point dans ce plan (dans la boîte)' : cp.equation ? <MathInline tex={cp.equation} /> : cp.axe === 'z' ? 'aucun point à cette hauteur' : ''}</div>
          </div>
        )
      })}
    </div>
  )
}

// ---------- onglet « Surfaces » du panneau ----------

type Changer = (f: (l: SurfaceEspace[]) => SurfaceEspace[]) => void

const surCe = (l: SurfaceEspace[], id: string, f: (s: SurfaceEspace) => SurfaceEspace) => l.map((s) => (s.id === id ? f(s) : s))
const borner = (p: Parametre, min: number, max: number): Parametre => {
  const q = { ...p, min, max }
  return { ...q, v: Math.max(min, Math.min(max, p.v)) }
}

function ChampDomaine({ lettre, a, b, appliquer }: { lettre: string; a: number; b: number; appliquer: (a: number, b: number) => void }) {
  const texte = `${texteCourt(a)} ; ${texteCourt(b)}`
  const [t, setT] = useState(texte)
  const [erreur, setErreur] = useState<string | null>(null)
  useEffect(() => setT(texte), [texte])
  const valider = () => {
    const lu = lireIntervalle(normaliserSigneMoins(t))
    if (!lu.ok) return setErreur(lu.erreur)
    setErreur(null)
    if (lu.a !== a || lu.b !== b) appliquer(lu.a, lu.b)
  }
  return (
    <label className="espace-dim espace-domaine">
      <span>
        <i>{lettre}</i> de … à
      </span>
      <input
        className="traceur-saisie"
        type="text"
        autoComplete="off"
        spellCheck={false}
        value={t}
        aria-label={`Domaine : ${lettre} de … à … (deux bornes séparées par « ; »)`}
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
        <span className="traceur-erreur" role="alert">
          {erreur}
        </span>
      )}
    </label>
  )
}

const NOMS_COUPES: ['aucune' | 'x' | 'y' | 'z', string][] = [
  ['aucune', 'aucune'],
  ['x', 'x = k'],
  ['y', 'y = k'],
  ['z', 'z = k'],
]

function CarteSurface({
  s,
  angle,
  changer,
  direct,
  pris,
  nomPoint,
  editer,
  enModif,
}: {
  s: SurfaceEspace
  angle: ModeAngle
  changer: Changer
  direct: Changer
  pris: string[]
  nomPoint: (pris: string[]) => string
  editer?: (c: CibleEdition) => void
  enModif?: (c: CibleEdition) => boolean
}) {
  const valeurs = valeursSurface(s)
  const rel = !!s.relation
  const f = rel ? null : fonctionSurface(s, angle, valeurs)
  const [a, b, c, d] = s.domaine
  const [zb, zh] = s.domaineZ ?? DOMAINE_Z_RELATION
  const nomLisible = `la surface ${s.nom}`
  const enModification = !!enModif?.({ genre: 'surface', id: s.id })
  const choisirCoupe = (axe: 'aucune' | 'x' | 'y' | 'z') => {
    if (axe === 'aucune') return changer((l) => surCe(l, s.id, (x) => ({ ...x, coupe: undefined })))
    let k: Parametre
    if (rel) {
      // Relation : k parcourt la boîte (cône coupé par z = 1 : un cercle de rayon 1).
      const [lo, hi] = axe === 'x' ? [a, b] : axe === 'y' ? [c, d] : [zb, zh]
      k = { v: Math.max(lo, Math.min(hi, 1)), min: lo, max: hi, pas: 0.1 }
    } else if (axe === 'z') {
      const m = f ? maillage(f, s.domaine, 24) : null
      let [lo, hi] = m ? [Math.floor(m.zmin), Math.ceil(m.zmax)] : [-5, 5]
      if (hi <= lo) [lo, hi] = [lo - 1, hi + 1]
      const pas = hi - lo > 20 ? 1 : 0.5
      k = { v: surCran((lo + hi) / 2, { v: 0, min: lo, max: hi, pas }), min: lo, max: hi, pas }
    } else {
      const [lo, hi] = axe === 'x' ? [a, b] : [c, d]
      k = { v: Math.max(lo, Math.min(hi, 1)), min: lo, max: hi, pas: 0.1 }
    }
    const coupe: CoupeSurface = { id: `${s.id}-c${Date.now().toString(36)}`, axe, params: { k }, animation: null }
    changer((l) => surCe(l, s.id, (x) => ({ ...x, coupe })))
  }
  const ajouterPoint = () => {
    const x0 = Math.max(a, Math.min(b, 1))
    const y0 = Math.max(c, Math.min(d, 1))
    const p: PointSurface = { id: `${s.id}-p${Date.now().toString(36)}`, nom: nomPoint(pris), params: { x: { v: x0, min: a, max: b, pas: 0.1 }, y: { v: y0, min: c, max: d, pas: 0.1 } }, animation: null }
    changer((l) => surCe(l, s.id, (x) => ({ ...x, points: [...(x.points ?? []), p] })))
  }
  const remplacerPoint = (p: PointSurface) => direct((l) => surCe(l, s.id, (x) => ({ ...x, points: (x.points ?? []).map((q) => (q.id === p.id ? p : q)) })))
  return (
    <section className={`espace-surface${s.cache ? ' espace-surface--cachee' : ''}`} data-surface={s.nom} aria-label={`Surface ${s.nom}`}>
      <div className={`traceur-courbe espace-objet espace-surface-tete${enModification ? ' en-modification' : ''}`} style={{ ['--c' as string]: couleurTeinte(s.teinte) }}>
        <span className="espace-surface-pastille" aria-hidden="true" style={{ background: `linear-gradient(90deg, ${DEGRADES[s.teinte].join(', ')})` }} />
        {editer ? (
          // Toucher l'expression : elle revient dans la case pour être modifiée (08/12/2026, comme le traceur 2D).
          <button
            type="button"
            className="traceur-choisir traceur-editer espace-editer"
            aria-label={`Modifier ${rel ? 'la relation' : 'l’expression de'} ${s.nom}`}
            aria-pressed={enModification}
            title={`Toucher pour modifier ${s.nom} (même teinte, même domaine ; coupe et points suivent)`}
            onClick={() => editer({ genre: 'surface', id: s.id })}
          >
            <MathInline tex={latexSurface(s, angle)} />
            <span className="traceur-crayon" aria-hidden="true">
              <Pictogramme nom="crayon" taille={15} />
            </span>
          </button>
        ) : (
          <MathInline tex={latexSurface(s, angle)} />
        )}
        <button type="button" className="traceur-retirer espace-oeil" aria-pressed={!s.cache} aria-label={s.cache ? `Montrer ${nomLisible}` : `Cacher ${nomLisible}`} title={s.cache ? 'Montrer' : 'Cacher'} onClick={() => changer((l) => surCe(l, s.id, (x) => ({ ...x, cache: !x.cache })))}>
          <Pictogramme nom={s.cache ? 'masquer' : 'oeil'} taille={18} />
        </button>
        <button type="button" className="traceur-retirer" aria-label={`Retirer ${nomLisible} (avec sa coupe et ses points)`} title="Retirer" onClick={() => changer((l) => l.filter((x) => x.id !== s.id))}>
          <Pictogramme nom="fermer" taille={16} />
        </button>
      </div>
      <div className="espace-dims-ligne espace-domaines" role="group" aria-label={`Domaine de ${s.nom}`}>
        <ChampDomaine lettre="x" a={a} b={b} appliquer={(p, q) => changer((l) => surCe(l, s.id, (x) => ({ ...x, domaine: [p, q, x.domaine[2], x.domaine[3]], coupe: x.coupe?.axe === 'x' ? { ...x.coupe, params: { k: borner(x.coupe.params.k, p, q) } } : x.coupe, points: x.points?.map((pt) => ({ ...pt, params: { ...pt.params, x: borner(pt.params.x, p, q) } })) })))} />
        <ChampDomaine lettre="y" a={c} b={d} appliquer={(p, q) => changer((l) => surCe(l, s.id, (x) => ({ ...x, domaine: [x.domaine[0], x.domaine[1], p, q], coupe: x.coupe?.axe === 'y' ? { ...x.coupe, params: { k: borner(x.coupe.params.k, p, q) } } : x.coupe, points: x.points?.map((pt) => ({ ...pt, params: { ...pt.params, y: borner(pt.params.y, p, q) } })) })))} />
        {rel && <ChampDomaine lettre="z" a={zb} b={zh} appliquer={(p, q) => changer((l) => surCe(l, s.id, (x) => ({ ...x, domaineZ: [p, q], coupe: x.coupe?.axe === 'z' ? { ...x.coupe, params: { k: borner(x.coupe.params.k, p, q) } } : x.coupe })))} />}
      </div>
      {s.params && Object.keys(s.params).length > 0 && (
        <div className="params" role="group" aria-label={`Paramètres de ${s.nom}`}>
          <p className="params-titre">Paramètres de {s.nom} : {Object.keys(s.params).join(', ')}</p>
          {Object.keys(s.params).map((n) => (
            <LigneParametre key={n} courbe={s} n={n} className="param" suffixe={` (surface ${s.nom})`} remplacer={(x) => direct((l) => surCe(l, s.id, () => x))} />
          ))}
        </div>
      )}
      <div className="espace-mode" role="group" aria-label={`Couper ${s.nom} par un plan`}>
        <span className="espace-libelle">Couper par</span>
        {NOMS_COUPES.map(([v, l]) => (
          <button key={v} type="button" className="espace-segment" aria-pressed={(s.coupe?.axe ?? 'aucune') === v} onClick={() => choisirCoupe(v)}>
            {l}
          </button>
        ))}
      </div>
      {s.coupe && (
        <div className="espace-coupe">
          <LigneParametre key={s.coupe.id} courbe={s.coupe} n="k" className="param" suffixe={` (coupe de ${s.nom} par ${s.coupe.axe} = k)`} remplacer={(cp) => direct((l) => surCe(l, s.id, (x) => ({ ...x, coupe: cp })))} />
        </div>
      )}
      {!rel && (
      <label className="traceur-case espace-case">
        <input type="checkbox" checked={!!s.niveaux} onChange={(e) => changer((l) => surCe(l, s.id, (x) => ({ ...x, niveaux: e.target.checked })))} />
        Lignes de niveau
      </label>
      )}
      {rel && <p className="espace-aide espace-non-disponible">Point et plan tangent : non disponibles ici (seulement pour une surface z = f(x ; y)).</p>}
      {!rel && (s.points ?? []).map((p) => {
        const v = valeursCourbe(p) ?? { x: p.params.x.v, y: p.params.y.v }
        const z = f ? f(v.x, v.y) : NaN
        const t = p.tangent && f ? planTangent(f, v.x, v.y) : null
        return (
          <div key={p.id} className="espace-point-surface" data-nom={p.nom}>
            <div className={`espace-point-tete${enModif?.({ genre: 'point', surface: s.id, id: p.id }) ? ' en-modification' : ''}`}>
              <MathInline tex={Number.isFinite(z) ? `${p.nom} : z = ${s.nom}\\left(${latexNb(v.x)}\\,;\\,${latexNb(v.y)}\\right) = ${latexNb(z)}` : `${p.nom} : ${s.nom} \\text{ n’est pas définie ici}`} />
              {editer && (
                <button type="button" className="traceur-modifier espace-modifier" aria-label={`Modifier le point ${p.nom}`} aria-pressed={!!enModif?.({ genre: 'point', surface: s.id, id: p.id })} title="Modifier : P(x ; y) sur la surface" onClick={() => editer({ genre: 'point', surface: s.id, id: p.id })}>
                  <Pictogramme nom="crayon" taille={16} />
                </button>
              )}
              <button type="button" className="traceur-retirer" aria-label={`Retirer le point ${p.nom}`} title="Retirer" onClick={() => changer((l) => surCe(l, s.id, (x) => ({ ...x, points: (x.points ?? []).filter((q) => q.id !== p.id) })))}>
                <Pictogramme nom="fermer" taille={16} />
              </button>
            </div>
            <LigneParametre courbe={p} n="x" className="param" suffixe={` (point ${p.nom})`} remplacer={remplacerPoint} />
            <LigneParametre courbe={p} n="y" className="param" suffixe={` (point ${p.nom})`} remplacer={remplacerPoint} />
            <label className="traceur-case espace-case">
              <input type="checkbox" checked={!!p.tangent} onChange={(e) => changer((l) => surCe(l, s.id, (x) => ({ ...x, points: (x.points ?? []).map((q) => (q.id === p.id ? { ...q, tangent: e.target.checked } : q)) })))} />
              Plan tangent en {p.nom}
            </label>
            {p.tangent && <p className="espace-tangent">{t ? <MathInline tex={t.latex} /> : 'Pas de plan tangent en ce point (f n’y est pas dérivable).'}</p>}
          </div>
        )
      })}
      {!rel && (
        <button type="button" className="espace-puce espace-ajout" onClick={ajouterPoint}>
          + Point sur {s.nom}
        </button>
      )}
    </section>
  )
}

export function OngletSurfaces({
  surfaces,
  angle,
  changer,
  direct,
  champ,
  pris,
  nomPoint,
  editer,
  enModif,
}: {
  surfaces: SurfaceEspace[]
  angle: ModeAngle
  changer: Changer
  direct: Changer
  champ: ReactNode
  pris: string[]
  nomPoint: (pris: string[]) => string
  editer?: (c: CibleEdition) => void
  enModif?: (c: CibleEdition) => boolean
}) {
  // Pendant une animation, les valeurs affichées suivent (10 fois par seconde).
  useTicAnimation(surfacesAnimees(surfaces))
  return (
    <>
      {champ}
      {surfaces.length === 0 && <p className="espace-aide">Tapez une surface : z = x² − y², z = sin(x)·cos(y), f(x ; y) = a·x² + y² (a : un curseur), ou une relation en x, y, z : x² + y² + z² = 9, z² = x² + y².</p>}
      {surfaces.map((s) => (
        <CarteSurface key={s.id} s={s} angle={angle} changer={changer} direct={direct} pris={pris} nomPoint={nomPoint} editer={editer} enModif={enModif} />
      ))}
    </>
  )
}
