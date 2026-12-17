import { chapitreDuSite, ordrePointsDuSite } from '../../lib/ordrePoints'
import { useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import { Link } from 'react-router-dom'
import { competencesGenerateur, NOM_COMPETENCE, type Competence } from '../../lib/competencesGenerateur'
import { EXPLICATION_COMPETENCE, bilanExercice, tonBilan } from '../../lib/guideEleve'
import { estClos, type StoreCadre } from './cadreGenerateur'
import { findChapter, trouverSectionGenerateur } from '../../content/chaptersIndex'
import { ENTRAINEMENT_REGISTRY } from '../registry'
import '../../components/eleve/guideEleve.css'

/** Bouton du générateur qui lance un nouvel exercice (libellés partagés des applis : « Nouvel exercice »…). */
export const NOUVEL_EXERCICE = /^\s*(nouvel exercice|nouvel essai|nouvelle question|nouvelle série|nouveau tirage|recommencer|un autre exercice|exercice suivant)/i

/** Bouton « Nouvel exercice » du générateur, doublon de « Un autre exercice » tant que la carte de fin est là :
 * masqué (`data-doublon-fin`, `cadre.css`), il n'est plus repris par la barre fixe du bas, mais reste cliquable. */
const DOUBLON = 'data-doublon-fin'

function boutonNouvelExercice(racine: HTMLElement): HTMLButtonElement | null {
  const candidats = [...racine.querySelectorAll<HTMLButtonElement>('button')].filter(
    (b) => !b.closest('.ge-fin-ex, .selecteur-variante-bloc') && !b.disabled && (b.hasAttribute(DOUBLON) || b.getClientRects().length > 0) && NOUVEL_EXERCICE.test(b.textContent ?? ''),
  )
  return candidats.find((b) => b.getAttribute('data-barre') === 'principal') ?? candidats[candidats.length - 1] ?? null
}

const COULEUR_ECRAN: Record<string, string> = { o: 'var(--good)', a: 'var(--attn)', r: 'var(--bad)' }
const MOT_ECRAN: Record<string, string> = { o: 'juste du premier coup', a: 'juste avec une aide', r: 'réponse révélée' }

/** Point du cours qui suit celui du générateur (lien direct), ou `null` (dernier point, ou point inconnu). */
function pointSuivant(generatorId: string): { titre: string; numero: number | null; lien: string } | null {
  const entree = ENTRAINEMENT_REGISTRY[generatorId]
  const chapitre = entree ? findChapter(entree.chantier, entree.chapitreSlug) : undefined
  const section = chapitre ? trouverSectionGenerateur(chapitre, generatorId) : undefined
  if (!entree || !chapitre || !section) return null
  // « Mon ordre des points » (0023) : le point qui suit dans l'ordre du professeur (élève avec le code : sans les masqués).
  const vue = chapitreDuSite(chapitre, ordrePointsDuSite()).sections
  const i = vue.findIndex((s) => s.id === section.id)
  const suivant = i >= 0 ? vue[i + 1] : undefined
  if (!suivant) return null
  return { titre: suivant.title, numero: suivant.number || null, lien: `/${entree.chantier}/${entree.chapitreSlug}#${suivant.id}` }
}

/**
 * « Quoi faire ensuite » en une phrase (tutoiement, sans jugement) : réussi du premier coup → un autre exercice
 * ou le point suivant ; avec une aide ou une réponse révélée → relire le point du cours lié, puis en refaire un.
 */
export function conseilApresExercice(ton: 'bien' | 'aide' | 'rate', etape: number | null, suivant: boolean): string {
  const cours = etape ? `le point ${etape} du cours` : 'le cours du chapitre'
  if (ton === 'bien') return suivant ? 'Bravo ! Fais-en un autre pour t’entraîner encore, ou passe au point suivant du cours.' : 'Bravo ! Fais-en un autre pour t’entraîner encore.'
  if (ton === 'aide') return `Bien joué avec l’aide. Relis ${cours}, puis refais un exercice : tu peux y arriver sans aide.`
  return `Ce n’est pas grave, c’est en s’entraînant qu’on apprend. Relis ${cours} et son exemple, puis refais un exercice.`
}

/**
 * Fin d'exercice des générateurs (maquette « fin-exercice » du 27/11/2026), au point commun de la page d'un
 * générateur (`EntrainementPage`) — jamais générateur par générateur : elle apparaît sous l'exercice quand
 * « Ma progression » note un essai (tous les écrans clos, `observerProgression`), et disparaît dès qu'un
 * nouvel exercice commence (puces publiées remises à zéro, ou bouton « Nouvel exercice » du générateur).
 * « n questions faites · cours : étape k », bilan en une phrase (`bilanExercice`), trois choix (Un autre exercice —
 * le bouton du générateur, sinon l'appli remontée —, Revoir le cours de l'étape, Voir ma progression),
 * pastilles de compétence qui s'expliquent en une ligne au toucher. L'appli n'est jamais touchée ; le
 * « Nouvel exercice de ce type » du choix du type (`.selecteur-variante-bloc`) n'est ni masqué ni cliqué ici (un type
 * choisi est gardé : `ChoixTypeExercice` intercepte le bouton du générateur que « Un autre exercice » clique).
 */
export function FinExercice({
  ecrans,
  fermer,
  racineRef,
  store,
  generatorId,
  titre,
  etape,
  lienCours,
  lienProgression,
  relancer,
  sansLiens = false,
}: {
  ecrans: string
  fermer: () => void
  racineRef: RefObject<HTMLDivElement | null>
  store: StoreCadre
  generatorId: string
  titre: string
  /** Numéro de l'étape du cours qui propose ce générateur (`null` : quiz de fin de chapitre). */
  etape: number | null
  lienCours: string
  lienProgression: string
  /** Remonte l'appli (aucun bouton « Nouvel exercice » trouvé). */
  relancer: () => void
  /** Générateur projeté en classe : ni « Revoir le cours » ni « Voir ma progression » (on ne quitte pas le générateur). */
  sansLiens?: boolean
}) {
  const [explique, setExplique] = useState<Competence | null>(null)
  const carte = useRef<HTMLElement>(null)
  const competences = competencesGenerateur(generatorId, titre)
  const ton = tonBilan(ecrans)
  const suivant = useMemo(() => (sansLiens ? null : pointSuivant(generatorId)), [generatorId, sansLiens])

  // Un seul bouton « un autre exercice » (D5) : celui du générateur est masqué tant que la carte est là.
  useEffect(() => {
    const racine = racineRef.current
    if (!racine) return
    const marquer = () => {
      racine.querySelectorAll<HTMLButtonElement>('button').forEach((b) => {
        if (!b.closest('.ge-fin-ex, .selecteur-variante-bloc') && !b.hasAttribute(DOUBLON) && NOUVEL_EXERCICE.test(b.textContent ?? '')) b.setAttribute(DOUBLON, '')
      })
    }
    marquer()
    const observateur = new MutationObserver(marquer)
    observateur.observe(racine, { subtree: true, childList: true, characterData: true })
    return () => {
      observateur.disconnect()
      racine.querySelectorAll(`[${DOUBLON}]`).forEach((b) => b.removeAttribute(DOUBLON))
    }
  }, [racineRef])

  // Un nouvel exercice commence (aucun écran clos dans les puces publiées) : la carte s'en va.
  useEffect(() => {
    let avant = store.lire().segments
    return store.abonner(() => {
      const s = store.lire().segments
      if (s && s !== avant && s.length > 0 && !s.some(estClos)) fermer()
      avant = s
    })
  }, [store, fermer])

  // Bouton « Nouvel exercice » du générateur touché directement : la carte s'en va aussi.
  useEffect(() => {
    const racine = racineRef.current
    if (!racine) return
    const clic = (e: MouseEvent) => {
      const b = e.target instanceof Element ? e.target.closest('button') : null
      if (b && !b.closest('.ge-fin-ex') && NOUVEL_EXERCICE.test(b.textContent ?? '')) fermer()
    }
    racine.addEventListener('click', clic, true)
    return () => racine.removeEventListener('click', clic, true)
  }, [racineRef, fermer])

  function unAutre() {
    const racine = racineRef.current
    const bouton = racine ? boutonNouvelExercice(racine) : null
    fermer()
    if (bouton) bouton.click()
    else relancer()
    window.scrollTo({ top: 0 })
  }

  const n = ecrans.length
  return (
    <section ref={carte} className="ge-fin-ex no-export" aria-labelledby="ge-fin-ex-titre" data-fin-exercice="">
      <div className="ge-fin-ex-tete">
        <p className="ge-fin-ex-repere">
          {n > 1 ? `${n} questions faites` : 'Exercice fait'}
          {etape ? ` · cours : point ${etape}` : ''}
        </p>
        {competences.length > 0 && (
          <div className="ge-pastilles">
            {competences.map((c) => (
              <button
                key={c}
                type="button"
                className="ge-pastille-bouton"
                aria-expanded={explique === c}
                aria-controls="ge-fin-ex-explication"
                aria-label={`Compétence ${c} : ${NOM_COMPETENCE[c]} — qu’est-ce que c’est ?`}
                onClick={() => setExplique((e) => (e === c ? null : c))}
              >
                <span className={`pastille-competence pastille-competence-${c}`} aria-hidden="true">
                  <span className="pastille-competence-num">{c}</span>
                  {NOM_COMPETENCE[c]}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="ge-fin-ex-puces" role="img" aria-label={[...ecrans].map((x, i) => `question ${i + 1} : ${MOT_ECRAN[x]}`).join(', ')}>
        {[...ecrans].map((x, i) => (
          <span key={i} style={{ background: COULEUR_ECRAN[x] }} />
        ))}
      </div>
      <div className="ge-fin-ex-carte" role="status">
        <span className="ge-fin-ex-emoji" aria-hidden="true">
          {ton === 'bien' ? '👏' : ton === 'aide' ? '👍' : '💪'}
        </span>
        <h2 id="ge-fin-ex-titre">Exercice terminé</h2>
        <p>{bilanExercice(ecrans)}</p>
        {!sansLiens && <p className="ge-fin-ex-conseil">{conseilApresExercice(ton, etape, !!suivant)}</p>}
      </div>
      <button type="button" className="ge-bouton-plein" onClick={unAutre}>
        Un autre exercice
      </button>
      {!sansLiens && (
        <>
          {ton === 'bien' && suivant && (
            <Link className="ge-bouton-contour" to={suivant.lien}>
              {suivant.numero ? `Passer au point ${suivant.numero} du cours` : `Passer au point suivant : ${suivant.titre}`}
            </Link>
          )}
          <Link className="ge-bouton-contour" to={lienCours}>
            {etape ? `Revoir le cours du point ${etape}` : 'Revoir le cours du chapitre'}
          </Link>
          <Link className="ge-bouton-contour" to={lienProgression}>
            Voir ma progression
          </Link>
        </>
      )}
      {explique ? (
        <p className="ge-explication" id="ge-fin-ex-explication" aria-live="polite">
          <strong>« {NOM_COMPETENCE[explique]} »</strong>, {EXPLICATION_COMPETENCE[explique]}
        </p>
      ) : (
        competences.length > 0 && (
          <p className="ge-fin-ex-repere" id="ge-fin-ex-explication" aria-live="polite">
            Touche une pastille pour savoir ce qu’elle veut dire.
          </p>
        )
      )}
    </section>
  )
}
