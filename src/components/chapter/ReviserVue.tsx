import { Suspense, useMemo, useRef, useState } from 'react'
import { pointDe } from '../../lib/ordrePoints'
import type { ChapterContent } from '../../content/types'
import { RichText } from '../Math'
import { titreCourt, useEtatCartes } from '../../lib/parcoursChapitre'
import type { EtatCarte, EtatParcours } from '../../lib/parcoursChapitre'
import { animationsReduites } from '../../lib/reglagesLecture'
import type { Aller } from './CarteChapitre'
import { LienVue } from './CarteChapitre'
import { PorteeMots } from '../motsDuCoursContexte'
import { LexiqueChapitre } from './MotsDuCours'
import { CartesCorrection, TexteCorrigeable, useCorrectionActive } from '../correction/accroche'

interface Carte {
  cle: string
  /** Id de la section (point) de la carte. */
  section: string
  /** « 3 », ou « « titre » » pour un point masqué (« Mon ordre des points » : numéro affiché). */
  numero: string
  etape: string
  question: string
  reponse: string
}

/**
 * Onglet « Réviser » (haut de l'onglet) : cartes « Teste-toi » puis la fiche du chapitre (une ligne
 * par section ayant un `essentiel`). « Ce qu'il faut retenir », le formulaire, le quiz vrai / faux
 * (`recap.entrainement`) et « Imprimer ou télécharger » suivent dans la page (`ChapterPage`) : ils
 * sont aussi imprimés/exportés, ils restent donc à leur place dans le DOM.
 */
export function ReviserVue({ chapter, aller, etat }: { chapter: ChapterContent; aller: Aller; etat: EtatParcours }) {
  const cartes = useMemo<Carte[]>(
    () =>
      chapter.sections.flatMap((s) =>
        (s.cartes ?? []).map((c, i) => ({ cle: `${s.id}:${i}`, section: s.id, numero: pointDe(s).slice('point '.length), etape: titreCourt(s), question: c.question, reponse: c.reponse })),
      ),
    [chapter],
  )
  const fiche = chapter.sections.filter((s) => s.essentiel && s.essentiel.length > 0)
  // Mode correction (administrateur, 0018) : toutes les cartes, question et réponse, à la place du paquet.
  const correction = useCorrectionActive()
  const defiler = (selecteur: string) => {
    const doux = !animationsReduites()
    document.querySelector(selecteur)?.scrollIntoView({ behavior: doux ? 'smooth' : 'auto', block: 'start' })
  }
  const liens = [
    { label: 'Ce qu’il faut retenir', sel: '.synthese' },
    ...(chapter.lexique?.length ? [{ label: 'Les mots du cours', sel: '#mots-du-cours' }] : []),
    ...(chapter.formulaire ? [{ label: 'Formulaire', sel: '.formulaire' }] : []),
    ...(chapter.recap.entrainement ? [{ label: 'Quiz vrai ou faux', sel: '.synthese .generator-card' }] : []),
    { label: 'Imprimer ou télécharger', sel: '.page > .export-section' },
  ]

  return (
    <div id="panneau-reviser" className="parcours-reviser no-export" role="tabpanel" aria-label="Réviser">
      {cartes.length > 0 &&
        (correction ? (
          <Suspense fallback={null}>
            <CartesCorrection chapter={chapter} />
          </Suspense>
        ) : (
          <PaquetDesPointsLus chapter={chapter} cartes={cartes} etat={etat} />
        ))}
      {fiche.length > 0 && (
        <section className="fiche-chapitre" aria-labelledby="fiche-titre">
          <h2 id="fiche-titre">La fiche du chapitre</h2>
          <ol>
            {fiche.map((s) => (
              <li key={s.id}>
                <LienVue cible={s.id} aller={aller} className="fiche-num" aria-label={`Revoir le ${pointDe(s)}${s.number > 0 ? ` : ${titreCourt(s)}` : ''}`}>
                  {s.number || '–'}
                </LienVue>
                <div>
                  <p className="fiche-titre">{titreCourt(s)}</p>
                  <PorteeMots valeur={s.essentiel}>
                    {s.essentiel!.map((p, i) => (
                      <p key={i} className="fiche-texte">
                        <TexteCorrigeable text={p} objet={s} champ={`essentiel/${i}`} />
                      </p>
                    ))}
                  </PorteeMots>
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}
      <LexiqueChapitre chapter={chapter} aller={aller} />
      <nav className="reviser-liens" aria-label="Dans cet onglet">
        {liens.map((l) => (
          <button key={l.sel} type="button" onClick={() => defiler(l.sel)}>
            {l.label}
          </button>
        ))}
      </nav>
    </div>
  )
}

/** « point 2 », « points 1 et 3 », « points 1, 2 et 4 ». */
function textePoints(numeros: string[]): string {
  if (numeros.length === 1) return `le point ${numeros[0]}`
  return `les points ${numeros.slice(0, -1).join(', ')} et ${numeros[numeros.length - 1]}`
}

/**
 * « Teste-toi » sur les points déjà lus (audit du parcours élève, 12/12/2026) : par défaut, seulement les cartes des
 * points marqués « J'ai compris » et du dernier point ouvert ; aucun point lu → les cartes du premier point qui en a, et
 * une phrase qui le dit. « Tout le chapitre » reste possible (préparer une interro, plan de révision). Le paquet est
 * refait quand l'élève lit un point de plus (clé du composant).
 */
function PaquetDesPointsLus({ chapter, cartes, etat }: { chapter: ChapterContent; cartes: Carte[]; etat: EtatParcours }) {
  const [tout, setTout] = useState(false)
  const lus = new Set([...etat.lues, ...(etat.derniere ? [etat.derniere] : [])])
  const desLus = cartes.filter((c) => lus.has(c.section))
  const aucun = desLus.length === 0
  const premierPoint = aucun ? cartes[0]?.section : undefined
  const choisies = aucun ? cartes.filter((c) => c.section === premierPoint) : desLus
  const toutLu = choisies.length === cartes.length
  const paquet = tout || toutLu ? cartes : choisies
  const numeros = [...new Set(choisies.map((c) => c.numero))]
  const pluriel = (n: number) => `${n} carte${n > 1 ? 's' : ''}`
  return (
    <div className="teste-toi-choix">
      {!toutLu && (
        <p className="teste-toi-portee">
          {tout
            ? `Toutes les cartes du chapitre : ${pluriel(cartes.length)}.`
            : aucun
              ? `Tu n’as pas encore lu de point : voici les cartes du point ${numeros[0]}. Lis d’autres points pour en avoir plus.`
              : `Les cartes des points que tu as lus : ${textePoints(numeros)} (${pluriel(choisies.length)}).`}{' '}
          <button type="button" className="teste-toi-bascule" aria-pressed={tout} onClick={() => setTout((t) => !t)}>
            {tout ? (aucun ? `Seulement le point ${numeros[0]}` : 'Seulement les points que j’ai lus') : `Tout le chapitre (${pluriel(cartes.length)})`}
          </button>
        </p>
      )}
      <TesteToi key={`${tout || toutLu ? 'tout' : 'lus'}:${paquet.map((c) => c.cle).join(',')}`} chapter={chapter} cartes={paquet} />
    </div>
  )
}

/** Paquet de cartes question → réponse. Les cartes « à revoir » reviennent en fin de paquet ;
 * au chargement, les cartes déjà sues passent après les autres. */
function TesteToi({ chapter, cartes }: { chapter: ChapterContent; cartes: Carte[] }) {
  const { etats, noter, effacer } = useEtatCartes(chapter)
  const paquetInitial = () => {
    const pasSues = cartes.filter((c) => etats[c.cle] !== 'su')
    const sues = cartes.filter((c) => etats[c.cle] === 'su')
    return [...pasSues, ...sues].map((c) => c.cle)
  }
  const [paquet, setPaquet] = useState<string[]>(paquetInitial)
  const [pos, setPos] = useState(0)
  const [retournee, setRetournee] = useState(false)
  const questionRef = useRef<HTMLParagraphElement>(null)
  const parCle = useMemo(() => new Map(cartes.map((c) => [c.cle, c])), [cartes])

  const sues = cartes.filter((c) => etats[c.cle] === 'su').length
  const aRevoir = cartes.filter((c) => etats[c.cle] === 'revoir').length
  const fini = pos >= paquet.length
  const carte = fini ? null : parCle.get(paquet[pos])

  function repondre(etat: EtatCarte) {
    if (!carte) return
    noter(carte.cle, etat)
    if (etat === 'revoir') setPaquet((p) => [...p, carte.cle])
    setPos((n) => n + 1)
    setRetournee(false)
    requestAnimationFrame(() => questionRef.current?.focus())
  }

  function recommencer(seulementARevoir: boolean) {
    const liste = seulementARevoir ? cartes.filter((c) => etats[c.cle] === 'revoir') : cartes
    if (!seulementARevoir) effacer()
    setPaquet(liste.map((c) => c.cle))
    setPos(0)
    setRetournee(false)
  }

  return (
    <section className="teste-toi" aria-labelledby="teste-toi-titre">
      <p className="teste-toi-tete">
        <span id="teste-toi-titre">Teste-toi</span>
        {!fini && (
          <span>
            · carte {pos + 1} / {paquet.length}
          </span>
        )}
      </p>
      {carte ? (
        <PorteeMots valeur={[carte.question, carte.reponse]}>
          <p className="teste-toi-etape">
            Point {carte.numero} · {carte.etape}
          </p>
          <p className="teste-toi-question" ref={questionRef} tabIndex={-1}>
            <RichText text={carte.question} />
          </p>
          <div aria-live="polite">
            {retournee && (
              <p className="teste-toi-reponse">
                <RichText text={carte.reponse} />
              </p>
            )}
          </div>
          {retournee ? (
            <div className="teste-toi-boutons">
              <button type="button" className="btn-parcours btn-su" onClick={() => repondre('su')}>
                Je savais
              </button>
              <button type="button" className="btn-parcours btn-revoir" onClick={() => repondre('revoir')}>
                À revoir
              </button>
            </div>
          ) : (
            <button type="button" className="btn-parcours btn-plein" onClick={() => setRetournee(true)}>
              Voir la réponse
            </button>
          )}
        </PorteeMots>
      ) : (
        <div className="teste-toi-fin">
          <p className="teste-toi-question">Paquet terminé.</p>
          <p>
            {sues} carte{sues > 1 ? 's' : ''} sue{sues > 1 ? 's' : ''} · {aRevoir} à revoir (sur {cartes.length}).
          </p>
          <div className="teste-toi-boutons">
            {aRevoir > 0 && (
              <button type="button" className="btn-parcours btn-plein" onClick={() => recommencer(true)}>
                Revoir les {aRevoir} cartes à revoir
              </button>
            )}
            <button type="button" className="btn-parcours" onClick={() => recommencer(false)}>
              Tout recommencer
            </button>
          </div>
        </div>
      )}
      <div className="teste-toi-avancement" aria-hidden="true">
        <span style={{ width: `${paquet.length ? (100 * Math.min(pos, paquet.length)) / paquet.length : 0}%` }} />
      </div>
    </section>
  )
}
