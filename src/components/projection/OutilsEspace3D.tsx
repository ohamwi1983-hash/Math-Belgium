/**
 * Traceur 3D, lot 3 (11/12/2026) — panneaux des outils : ombre au soleil et patron (onglet Solides), trois plans et deux droites
 * (onglet Positions), curseurs du panneau réduit. Tout est écrit dans l'élément `Espace` de la page (`changer` : une étape
 * d'annuler, deux écrans, conservation ; `direct` : un cran de curseur, sans entrée d'annulation, comme le plan réglé).
 * Saisie libre jamais filtrée (seul `normaliserSigneMoins`) ; une saisie illisible reste dans sa case avec un message clair.
 * Géométrie PURE : `lib/projection/outilsEspace.ts` et `espace.ts`.
 */
import { useEffect, useId, useState } from 'react'
import { MathInline } from '../Math'
import { normaliserSigneMoins } from '../../lib/normaliserSaisie'
import { latexEquationPlan, latexTriplet, lireDeuxDroites, lireSysteme, motsDeuxDroites, poserSolide, resoudre, texteNombre } from '../../lib/projection/espace'
import type { Espace } from '../../lib/projection/espace'
import { deuxDroitesValide, nouveauPatron, nouveauSoleil, patronValide, SORTES_PATRON, soleilValide, systemeValide } from '../../lib/projection/outilsEspace'
import type { DeuxDroitesEspace, DroiteSaisie, PatronEspace, SoleilEspace, SystemeEspace } from '../../lib/projection/outilsEspace'
import { LigneParametre, useTicAnimation } from './TraceurEnrichi'

type Changer = (f: (e: Espace) => Espace) => void
interface Props {
  espace: Espace
  /** Modification annulable (Ctrl+Z), deux écrans, conservation. */
  changer: Changer
  /** Cran de curseur : sans entrée d'annulation. */
  direct: Changer
}
const id = (p: string) => `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`
/** Retire un champ facultatif de la page. */
function sans<K extends 'soleil' | 'systeme' | 'deuxDroites' | 'patron'>(e: Espace, k: K): Espace {
  const copie = { ...e }
  delete copie[k]
  return copie
}

/** Case de texte libre : gardée telle qu'écrite pendant la frappe, écrite dans la page à Entrée ou en quittant la case. */
function ChampLibre({ valeur, valider, label, placeholder, erreur, largeur, className = '' }: { valeur: string; valider: (t: string) => void; label: string; placeholder?: string; erreur?: string | null; largeur?: number; className?: string }) {
  const [texte, setTexte] = useState(valeur)
  useEffect(() => setTexte(valeur), [valeur])
  const idErreur = useId()
  return (
    <>
      <input
        className={`traceur-saisie espace-champ-outil ${className}`}
        type="text"
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        aria-label={label}
        placeholder={placeholder}
        value={texte}
        style={largeur ? { width: largeur } : undefined}
        aria-invalid={erreur ? true : undefined}
        aria-describedby={erreur ? idErreur : undefined}
        onChange={(ev) => setTexte(normaliserSigneMoins(ev.target.value))}
        onKeyDown={(ev) => {
          if (ev.key === 'Enter') {
            ev.preventDefault()
            if (texte !== valeur) valider(texte)
          }
        }}
        onBlur={() => texte !== valeur && valider(texte)}
      />
      {erreur && (
        <span id={idErreur} className="traceur-erreur espace-erreur-outil" role="alert">
          {erreur}
        </span>
      )}
    </>
  )
}

// ---------- ombre au soleil ----------

const PIQUET_DEFAUT = { x: 2, y: 2, h: 3 }
const lireNombre = (t: string) => Number(normaliserSigneMoins(t).replace(',', '.').trim())

export function OngletOmbre({ espace, changer, direct }: Props) {
  const soleil = soleilValide(espace.soleil) ? espace.soleil : null
  useTicAnimation(!!soleil?.animation)
  const patron = patronValide(espace.patron) && espace.solide && SORTES_PATRON.includes(espace.solide.sorte)
  const remplacer = (s: SoleilEspace) => direct((x) => ({ ...x, soleil: s }))
  const majSoleil = (f: (s: SoleilEspace) => SoleilEspace) => changer((x) => (soleilValide(x.soleil) ? { ...x, soleil: f(x.soleil) } : x))
  const [erreurPiquet, setErreurPiquet] = useState<string | null>(null)
  const pq = soleil?.piquet ?? null
  const validerPiquet = (champ: 'pied' | 'h', t: string) => {
    if (!pq) return
    if (champ === 'h') {
      const h = lireNombre(t)
      if (!Number.isFinite(h) || h <= 0 || h > 20) return setErreurPiquet('Hauteur du piquet : un nombre entre 0 et 20 (virgule décimale).')
      setErreurPiquet(null)
      return majSoleil((s) => ({ ...s, piquet: { ...pq, h } }))
    }
    const m = t.replace(/[()]/g, '').split(';')
    const [x, y] = m.map(lireNombre)
    if (m.length !== 2 || !Number.isFinite(x) || !Number.isFinite(y)) return setErreurPiquet('Pied du piquet : deux coordonnées séparées par « ; », par exemple (2 ; 6).')
    setErreurPiquet(null)
    majSoleil((s) => ({ ...s, piquet: { ...pq, x, y } }))
  }
  return (
    <div className="espace-outil" role="group" aria-label="Ombre au soleil" data-outil="ombre">
      <label className="traceur-case espace-case">
        <input type="checkbox" checked={!!soleil} onChange={(ev) => changer((x) => (ev.target.checked ? { ...x, soleil: nouveauSoleil(id('soleil'), x.solide ? null : PIQUET_DEFAUT) } : sans(x, 'soleil')))} />
        Ombre au soleil
      </label>
      {soleil && (
        <div className="espace-regle espace-regle--soleil">
          {patron && <p className="espace-aide">Le patron est ouvert : l’ombre reviendra quand il sera retiré.</p>}
          <LigneParametre courbe={soleil} n="α" className="param" suffixe=" (hauteur du soleil, en degrés)" remplacer={remplacer} />
          <LigneParametre courbe={soleil} n="θ" className="param" suffixe=" (direction d’où vient la lumière, en degrés)" remplacer={remplacer} />
          <p className="espace-aide">α : hauteur du soleil au-dessus de l’horizon · θ : direction d’où vient la lumière (0° devant, 90° à droite, 180° derrière, 270° à gauche)</p>
          <label className="traceur-case espace-case">
            <input type="checkbox" checked={!!soleil.construction} onChange={(ev) => majSoleil((s) => ({ ...s, construction: ev.target.checked }))} />
            Traits de construction (pieds, rayons, traces au sol)
          </label>
          <label className="traceur-case espace-case">
            <input type="checkbox" checked={!!pq} onChange={(ev) => majSoleil((s) => ({ ...s, piquet: ev.target.checked ? PIQUET_DEFAUT : null }))} />
            Piquet vertical
          </label>
          {pq && (
            <div className="espace-dims-ligne espace-piquet">
              <label className="espace-dim">
                <span>pied (x ; y)</span>
                <ChampLibre valeur={`(${texteNombre(pq.x)} ; ${texteNombre(pq.y)})`} valider={(t) => validerPiquet('pied', t)} label="Pied du piquet (x ; y)" largeur={110} />
              </label>
              <label className="espace-dim">
                <span>hauteur</span>
                <ChampLibre valeur={texteNombre(pq.h)} valider={(t) => validerPiquet('h', t)} label="Hauteur du piquet" largeur={64} />
              </label>
            </div>
          )}
          {erreurPiquet && (
            <p className="traceur-erreur" role="alert">
              {erreurPiquet}
            </p>
          )}
          {!espace.solide && !pq && <p className="espace-aide">Choisissez un solide ou un piquet : leur ombre se construit au sol.</p>}
        </div>
      )}
    </div>
  )
}

// ---------- patron ----------

export function OngletPatron({ espace, changer, direct }: Props) {
  const s = espace.solide
  const possible = !!s && SORTES_PATRON.includes(s.sorte)
  const patron = patronValide(espace.patron) ? espace.patron : null
  useTicAnimation(!!patron?.animation)
  if (!s) return null
  return (
    <div className="espace-outil" role="group" aria-label="Patron du solide" data-outil="patron">
      <label className="traceur-case espace-case">
        <input type="checkbox" checked={!!patron && possible} disabled={!possible} onChange={(ev) => changer((x) => (ev.target.checked ? { ...x, patron: nouveauPatron(id('patron')) } : sans(x, 'patron')))} />
        Patron (dépliage animé)
      </label>
      {!possible && <p className="espace-aide">{s.sorte === 'sphere' ? 'La sphère n’a pas de patron : on ne peut pas l’aplatir sans la déchirer.' : 'Le cône double n’a pas de patron (ses nappes sont infinies).'}</p>}
      {patron && possible && (
        <div className="espace-regle espace-regle--patron">
          <LigneParametre courbe={patron} n="t" className="param" suffixe=" (dépliage, en %)" remplacer={(p: PatronEspace) => direct((x) => ({ ...x, patron: p }))} />
          <p className="espace-aide">t : 0 % = solide fermé · 100 % = patron à plat sur le sol (▶ : il se déplie et se replie) · vue « dessus » : le patron en vraie grandeur</p>
        </div>
      )}
    </div>
  )
}

// ---------- trois plans ----------

/** Exemples : un point, une droite, aucun point (prisme), un plan. */
const EXEMPLES_SYSTEME: [string, [string, string, string]][] = [
  ['un point', ['x + y + z = 6', 'x − y + 2z = 5', '2x + y − z = 1']],
  ['une droite', ['x + y + z = 3', 'x − y + z = 1', '2x + 2z = 4']],
  ['prisme', ['x + y = 1', 'y + z = 1', 'x − z = 3']],
  ['parallèles', ['x + y + z = 3', '2x + 2y + 2z = 5', 'x − y = 0']],
]

export function OngletTroisPlans({ espace, changer }: Omit<Props, 'direct'>) {
  const sy = systemeValide(espace.systeme) ? espace.systeme : null
  const lu = sy ? lireSysteme(sy) : null
  const majSaisie = (i: number, t: string) => changer((x) => (systemeValide(x.systeme) ? { ...x, systeme: { ...x.systeme, saisies: x.systeme.saisies.map((y, j) => (j === i ? t : y)) as SystemeEspace['saisies'] } } : x))
  const eqs = lu?.lectures.map((l) => (l?.ok ? l.eq : null)) ?? []
  return (
    <div className="espace-outil" role="group" aria-label="Trois plans" data-outil="systeme">
      <label className="traceur-case espace-case">
        <input type="checkbox" checked={!!sy} onChange={(ev) => changer((x) => (ev.target.checked ? { ...x, systeme: { saisies: ['', '', ''] } } : sans(x, 'systeme')))} />
        Trois plans (système 3 × 3)
      </label>
      {sy && lu && (
        <div className="espace-regle espace-regle--systeme">
          {sy.saisies.map((t, i) => (
            <div key={i} className="espace-ligne-outil">
              <span className="espace-nom-outil" style={{ color: ['#d9822b', '#3a78c2', '#2f8a5f'][i] }}>
                <MathInline tex={`\\pi_${i + 1} :`} />
              </span>
              <ChampLibre valeur={t} valider={(v) => majSaisie(i, v)} label={`Équation du plan π${i + 1}`} placeholder={`ex : ${EXEMPLES_SYSTEME[0][1][i]}`} erreur={lu.lectures[i] && !lu.lectures[i]!.ok ? (lu.lectures[i] as { erreur: string }).erreur : null} />
            </div>
          ))}
          <p className="espace-exemples">
            Exemples :
            {EXEMPLES_SYSTEME.map(([nom, eq]) => (
              <button key={nom} type="button" className="espace-lien" onClick={() => changer((x) => ({ ...x, systeme: { ...(systemeValide(x.systeme) ? x.systeme : {}), saisies: [...eq] as SystemeEspace['saisies'] } }))}>
                {nom}
              </button>
            ))}
          </p>
          {eqs.some(Boolean) && (
            <div className="espace-systeme-tex">
              <MathInline tex={`\\left\\{\\begin{array}{l}${eqs.map((e) => (e ? latexEquationPlan(e[0], e[1], e[2], e[3]) : '\\ldots')).join('\\\\')}\\end{array}\\right.`} />
            </div>
          )}
          {lu.resolution ? (
            <p className="espace-resultat" data-role="systeme-panneau">
              <strong>{lu.resolution.titre}</strong> : <MathInline tex={lu.resolution.detailTex} />
            </p>
          ) : (
            <p className="espace-aide">Écrivez les trois équations (a·x + b·y + c·z = d) : leur intersection est calculée et surlignée.</p>
          )}
        </div>
      )}
    </div>
  )
}

// ---------- deux droites ----------

const DEUX_VIDE: DeuxDroitesEspace = {
  d: [
    { mode: 'points', a: '', b: '' },
    { mode: 'points', a: '', b: '' },
  ],
  perpendiculaire: true,
}

export function OngletDeuxDroites({ espace, changer }: Omit<Props, 'direct'>) {
  const dd = deuxDroitesValide(espace.deuxDroites) ? espace.deuxDroites : null
  const r = resoudre(espace)
  const lu = dd ? lireDeuxDroites(dd, r) : null
  const majDroite = (i: number, f: (d: DroiteSaisie) => DroiteSaisie) => changer((x) => (deuxDroitesValide(x.deuxDroites) ? { ...x, deuxDroites: { ...x.deuxDroites, d: x.deuxDroites.d.map((y, j) => (j === i ? f(y) : y)) as DeuxDroitesEspace['d'] } } : x))
  const cube = espace.solide?.sorte === 'cube'
  const pos = lu?.position ?? null
  const mots = pos ? motsDeuxDroites(pos) : null
  return (
    <div className="espace-outil" role="group" aria-label="Deux droites" data-outil="deux-droites">
      <label className="traceur-case espace-case">
        <input type="checkbox" checked={!!dd} onChange={(ev) => changer((x) => (ev.target.checked ? { ...x, deuxDroites: DEUX_VIDE } : sans(x, 'deuxDroites')))} />
        Deux droites (position, perpendiculaire commune)
      </label>
      {dd && lu && (
        <div className="espace-regle espace-regle--deux">
          {dd.d.map((d, i) => {
            const l = lu.lectures[i]
            const err = l && !l.ok ? l.erreur : null
            return (
              <div key={i} className="espace-droite-outil" data-droite={i + 1}>
                <div className="espace-ligne-outil">
                  <span className="espace-nom-outil" style={{ color: ['#1d52a8', '#d9822b'][i] }}>
                    <MathInline tex={`d_${i + 1}`} />
                  </span>
                  <div className="espace-mode" role="group" aria-label={`Droite d${i + 1} définie par`}>
                    <button type="button" className="espace-segment espace-segment--petit" aria-pressed={d.mode === 'points'} onClick={() => majDroite(i, (y) => ({ ...y, mode: 'points' }))}>
                      deux points
                    </button>
                    <button type="button" className="espace-segment espace-segment--petit" aria-pressed={d.mode === 'vecteur'} onClick={() => majDroite(i, (y) => ({ ...y, mode: 'vecteur' }))}>
                      point + vecteur
                    </button>
                  </div>
                </div>
                <div className="espace-ligne-outil">
                  <ChampLibre valeur={d.a} valider={(t) => majDroite(i, (y) => ({ ...y, a: t }))} label={`Premier point de d${i + 1}`} placeholder={i ? 'C ou (0 ; 4 ; 0)' : 'A ou (1 ; 0 ; 2)'} />
                  <ChampLibre valeur={d.b} valider={(t) => majDroite(i, (y) => ({ ...y, b: t }))} label={d.mode === 'points' ? `Deuxième point de d${i + 1}` : `Vecteur directeur de d${i + 1}`} placeholder={d.mode === 'points' ? (i ? 'G ou (0 ; 4 ; 4)' : 'B ou (3 ; 1 ; 0)') : '(1 ; 2 ; −1)'} />
                </div>
                {err && (
                  <p className="traceur-erreur" role="alert">
                    {err}
                  </p>
                )}
              </div>
            )
          })}
          <p className="espace-exemples">
            Exemple du cours :
            <button
              type="button"
              className="espace-lien"
              onClick={() =>
                changer((x) => {
                  const y = x.solide?.sorte === 'cube' ? x : poserSolide(x, { sorte: 'cube', dims: [4] })
                  return { ...y, deuxDroites: { d: [{ mode: 'points', a: 'A', b: 'B' }, { mode: 'points', a: 'C', b: 'G' }], perpendiculaire: true } }
                })
              }
            >
              {cube ? '(AB) et (CG) du cube' : '(AB) et (CG) d’un cube'}
            </button>
          </p>
          {pos && mots ? (
            <div className="espace-resultat" data-role="deux-droites-panneau">
              <p>
                <MathInline tex="d_1" /> et <MathInline tex="d_2" /> : <strong>{mots.mot}</strong>
              </p>
              {pos.sorte !== 'confondues' && (pos.sorte !== 'gauches' || dd.perpendiculaire !== false) && <MathInline tex={mots.detailTex} />}
              {pos.sorte === 'gauches' && dd.perpendiculaire !== false && (
                <p className="espace-aide">
                  pieds de la perpendiculaire commune : <MathInline tex={`H${latexTriplet(pos.H)}`} /> sur <MathInline tex="d_1" />, <MathInline tex={`K${latexTriplet(pos.K)}`} /> sur <MathInline tex="d_2" />
                </p>
              )}
              {pos.sorte === 'gauches' && (
                <label className="traceur-case espace-case">
                  <input type="checkbox" checked={dd.perpendiculaire !== false} onChange={(ev) => changer((x) => (deuxDroitesValide(x.deuxDroites) ? { ...x, deuxDroites: { ...x.deuxDroites, perpendiculaire: ev.target.checked } } : x))} />
                  Perpendiculaire commune et distance
                </label>
              )}
            </div>
          ) : (
            <p className="espace-aide">Chaque droite : deux points (nom d’un point de la page ou coordonnées), ou un point et un vecteur directeur.</p>
          )}
        </div>
      )}
    </div>
  )
}

// ---------- panneau réduit : curseurs de l'ombre et du patron ----------

export function CurseursLot3Reduits({ espace, direct }: Pick<Props, 'espace' | 'direct'>) {
  const soleil = soleilValide(espace.soleil) ? espace.soleil : null
  const patron = patronValide(espace.patron) && espace.solide && SORTES_PATRON.includes(espace.solide.sorte) ? espace.patron! : null
  if (!soleil && !patron) return null
  return (
    <>
      {soleil && (
        <div className="reduit-courbe" style={{ ['--c' as string]: '#2f9e44' }} role="group" aria-label="Curseurs du soleil" data-courbe="soleil">
          <span className="reduit-nom" aria-hidden="true">
            ☀
          </span>
          <div className="reduit-params">
            {(['α', 'θ'] as const).map((n) => (
              <LigneParametre key={n} courbe={soleil} n={n} className="reduit-param" suffixe=" (soleil)" remplacer={(s: SoleilEspace) => direct((x) => ({ ...x, soleil: s }))} />
            ))}
          </div>
        </div>
      )}
      {patron && (
        <div className="reduit-courbe" style={{ ['--c' as string]: '#567' }} role="group" aria-label="Curseur du patron" data-courbe="patron">
          <span className="reduit-nom" aria-hidden="true">
            <MathInline tex="t" />
          </span>
          <div className="reduit-params">
            <LigneParametre courbe={patron} n="t" className="reduit-param" suffixe=" (patron, en %)" remplacer={(p: PatronEspace) => direct((x) => ({ ...x, patron: p }))} />
          </div>
        </div>
      )}
    </>
  )
}
