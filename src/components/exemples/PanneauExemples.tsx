import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { PanneauLateral } from '../carnet/PanneauLateral'
import { RichText } from '../Math'
import type { ContrainteTirage } from '../../lib/evaluationLocal'
import type { CategorieNiveau } from '../../entrainement/export/niveauDifficulte'
import type { ExempleTire } from '../../lib/exempleVariante'
import { EnoncePapier } from './EnoncePapier'
import './exemples.css'

/**
 * « Voir des exemples » (décision du professeur, 20/12/2026, maquettes A « lien par générateur », énoncé
 * seul) : panneau latéral à droite sur ordinateur, feuille du bas sur téléphone (`PanneauLateral` : portail,
 * `role="dialog"`, `aria-modal`, focus piégé, Échap, focus rendu au bouton qui l'a ouvert). Une carte par
 * variante (ou type d'exercice) : nom, repère niveau / durée, l'ÉNONCÉ tel qu'il sera imprimé — jamais de
 * réponse, de corrigé ni de réponse brève —, « ↻ Autre exemple » et « + Ajouter … » (= le clic sur la pastille
 * ou « Un de plus »). Paresseux : rien n'est tiré avant l'ouverture, puis une carte après l'autre, seulement
 * celles qui approchent de l'écran ; le tirage (`lib/exempleVariante.ts`, registre des adaptateurs) est chargé
 * par `import()`. Rien n'est enregistré.
 */

export interface CarteExemple {
  cle: string
  generatorId: string
  /** Variante réelle ou id d'un groupe « à verdict ». */
  varianteId: string
  /** Nom de la variante (mini-syntaxe RichText). */
  nom: string
  repere?: ReactNode
  /** Variante exclue (calculatrice) : raison affichée, carte grisée, sans « Ajouter ». */
  exclue?: string
  /** Groupe « à verdict » : un membre est tiré. */
  groupe?: boolean
  /** Exercices de cette variante déjà dans le document. */
  nombre: number
  onAjouter?: () => void
  contrainte?: ContrainteTirage | null
  categories?: readonly CategorieNiveau[]
  /** Intertitre au-dessus de la carte (premier type d'un point du chapitre). */
  intertitre?: string
}

export interface TextesExemples {
  titre: string
  sousTitre: string
  /** « Ajouter à l’évaluation », « Ajouter à ma feuille »… (sans le « + »). */
  ajouter: string
  /** « Dans l’évaluation », « Dans ma feuille »… (sans le « ✓ » ni le nombre). */
  dans: string
  groupe: string
  preparation: string
  impossible: string
}

type Etat = { exemple: ExempleTire | null; demande: number; vu: boolean }

const VIDE: Etat = { exemple: null, demande: 1, vu: false }

function plusTard(f: () => void): () => void {
  const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void }
  if (w.requestIdleCallback) {
    const id = w.requestIdleCallback(f, { timeout: 120 })
    return () => w.cancelIdleCallback?.(id)
  }
  const id = window.setTimeout(f, 16)
  return () => window.clearTimeout(id)
}

export default function PanneauExemples({ cartes, textes, onFermer }: { cartes: CarteExemple[]; textes: TextesExemples; onFermer: () => void }) {
  const idTitre = useId()
  const [etats, setEtats] = useState<Record<string, Etat>>({})
  const [module, setModule] = useState<typeof import('../../lib/exempleVariante') | null>(null)
  const [annonce, setAnnonce] = useState('')
  const corps = useRef<HTMLDivElement>(null)
  /** Demandes servies (numéro de demande tiré) — une carte n'est retirée que si on le redemande. */
  const servies = useRef<Record<string, number>>({})
  const cartesRef = useRef(cartes)
  cartesRef.current = cartes

  useEffect(() => {
    let vivant = true
    void import('../../lib/exempleVariante').then((m) => vivant && setModule(m))
    return () => {
      vivant = false
    }
  }, [])

  // Cartes qui approchent de l'écran (marge 300 px) : seules celles-là sont tirées.
  useEffect(() => {
    const racine = corps.current
    if (!racine || typeof IntersectionObserver === 'undefined') {
      setEtats((avant) => Object.fromEntries(cartesRef.current.map((c) => [c.cle, { ...(avant[c.cle] ?? VIDE), vu: true }])))
      return
    }
    const obs = new IntersectionObserver(
      (entrees) => {
        const vues = entrees.filter((e) => e.isIntersecting).map((e) => (e.target as HTMLElement).dataset.cle!)
        if (vues.length) setEtats((avant) => ({ ...avant, ...Object.fromEntries(vues.map((k) => [k, { ...(avant[k] ?? VIDE), vu: true }])) }))
      },
      { root: racine, rootMargin: '300px 0px' },
    )
    racine.querySelectorAll<HTMLElement>('[data-cle]').forEach((el) => obs.observe(el))
    return () => obs.disconnect()
  }, [cartes.length])

  // File : une carte à la fois (dans l'ordre), pendant un moment libre du navigateur.
  // « Autre exemple » d'abord (l'utilisateur attend), puis les cartes pas encore tirées, dans l'ordre.
  const attend = (c: CarteExemple) => {
    const e = etats[c.cle] ?? VIDE
    return e.vu && servies.current[c.cle] !== e.demande
  }
  const prochaine = cartes.find((c) => attend(c) && !!etats[c.cle]?.exemple) ?? cartes.find(attend)
  useEffect(() => {
    if (!module || !prochaine) return
    const carte = prochaine
    const demande = (etats[carte.cle] ?? VIDE).demande
    return plusTard(() => {
      const precedent = etats[carte.cle]?.exemple
      let exemple: ExempleTire | null = null
      try {
        exemple = module.tirerExemple({
          generatorId: carte.generatorId,
          varianteId: carte.varianteId,
          contrainte: carte.contrainte,
          categories: carte.categories,
          eviter: precedent?.empreinte,
        })
      } catch {
        exemple = null
      }
      servies.current[carte.cle] = demande
      setEtats((avant) => ({ ...avant, [carte.cle]: { ...(avant[carte.cle] ?? VIDE), exemple: exemple ?? avant[carte.cle]?.exemple ?? null } }))
    })
    // `etats` lu au moment du tirage : la dépendance utile est la carte servie.
  }, [module, prochaine?.cle, (prochaine && etats[prochaine.cle]?.demande) ?? 0]) // eslint-disable-line react-hooks/exhaustive-deps

  const autreExemple = useCallback((cle: string) => {
    setEtats((avant) => {
      const e = avant[cle] ?? VIDE
      return { ...avant, [cle]: { ...e, vu: true, demande: e.demande + 1 } }
    })
  }, [])

  function ajouter(c: CarteExemple) {
    c.onAjouter?.()
    setAnnonce(`Ajouté : ${c.nom.replace(/\$/g, '')}.`)
  }

  return (
    <PanneauLateral titreId={idTitre} onFermer={onFermer} feuille classe="exv-fond">
      <span className="fi-poignee" aria-hidden="true" />
      <div className="carnet-panneau-tete">
        <div className="carnet-panneau-titres">
          <h2 id={idTitre}>
            <RichText text={textes.titre} />
          </h2>
          <p className="carnet-panneau-resume">{textes.sousTitre}</p>
        </div>
        <button type="button" className="exv-fermer" aria-label="Fermer les exemples" onClick={onFermer} data-autofocus>
          ×
        </button>
      </div>
      <div className="carnet-panneau-corps exv-corps" ref={corps}>
        {cartes.map((c) => {
          const e = etats[c.cle] ?? VIDE
          const enAttente = !e.exemple && servies.current[c.cle] !== e.demande
          const choisie = c.nombre > 0 && !c.exclue
          return (
            <div key={c.cle} className="exv-bloc">
              {c.intertitre && <h3 className="exv-intertitre">{c.intertitre.replace(/ ([:;?!»])/g, '\u00a0$1')}</h3>}
              <section className={`exv-carte${choisie ? ' choisie' : ''}${c.exclue ? ' exclue' : ''}`} data-cle={c.cle} aria-label={c.nom.replace(/\$/g, '')}>
                <div className="exv-carte-tete">
                  <h3 className="exv-nom">
                    <RichText text={c.nom} />
                  </h3>
                  {c.repere && <span className="exv-repere">{c.repere}</span>}
                </div>
                {c.exclue && <p className="exv-raison">{c.exclue}</p>}
                {c.groupe && <p className="exv-note">{textes.groupe}</p>}
                <div className="exv-enonce" aria-busy={enAttente || undefined}>
                  {e.exemple ? (
                    <EnoncePapier html={e.exemple.html} etiquette={`Exemple d’énoncé — ${c.nom.replace(/\$/g, '')}`} />
                  ) : enAttente ? (
                    <p className="exv-attente">{textes.preparation}</p>
                  ) : (
                    <p className="exv-attente">{textes.impossible}</p>
                  )}
                </div>
                <div className="exv-actions">
                  <button type="button" className="exv-bouton" onClick={() => autreExemple(c.cle)} disabled={enAttente && !e.exemple}>
                    <span aria-hidden="true">↻ </span>Autre exemple
                  </button>
                  {!c.exclue &&
                    c.onAjouter &&
                    (choisie ? (
                      <button type="button" className="exv-bouton dans" aria-disabled="true" onClick={(ev) => ev.preventDefault()}>
                        <span aria-hidden="true">✓ </span>
                        {textes.dans} ×{c.nombre}
                      </button>
                    ) : (
                      <button type="button" className="exv-bouton principal" onClick={() => ajouter(c)}>
                        <span aria-hidden="true">+ </span>
                        {textes.ajouter}
                      </button>
                    ))}
                </div>
              </section>
            </div>
          )
        })}
        <p className="exv-annonce" role="status" aria-live="polite">
          {annonce}
        </p>
      </div>
    </PanneauLateral>
  )
}
