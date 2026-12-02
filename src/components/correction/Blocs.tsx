/**
 * Blocs du mode correction (administrateur, 0018), chargés à la demande :
 * - `CadreBloc` : autour de chaque bloc de premier niveau d'un point (et de l'intro) — barre « Corriger · Historique ·
 *   Masquer ce bloc » au survol / au focus (crayon rond et menu du bas sur téléphone), bloc masqué grisé avec
 *   « Afficher ce bloc », paragraphe ajouté marqué et supprimable, puis « + Ajouter un paragraphe ici » ;
 * - `AjoutIci` : le séparateur « + Ajouter un paragraphe ici » et l'éditeur du nouveau paragraphe ;
 * - `TroisPhrasesCorrection` : les « 3 phrases » de « Je n'ai pas compris » et les rappels « Ce point utilise »,
 *   montrés dans le point (ils ne sont sinon visibles que dans un panneau) ;
 * - `CartesCorrection` : toutes les cartes « Teste-toi » (question et réponse) à la place du paquet.
 */
import { useEffect, useId, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import type { Block, ChapterContent, ChapterSection } from '../../content/types'
import { ciblesDuBloc } from '../../lib/correctionsCours'
import { titreCourt } from '../../lib/parcoursChapitre'
import { useMediaQuery } from '../../lib/useMediaQuery'
import { changerEdition, ouvrirTexte, TexteCorrigeable, useCorrectionActive } from './accroche'
import { annoncer } from './annonce'
import { ajouterParagraphe, masquerBloc, messageErreur, modifierAjout, placeDuBloc, useEcriture } from './donnees'
import { Editeur } from './Editeur'
import './correction.css'

const NOMS: Partial<Record<Block['kind'], string>> = {
  para: 'Paragraphe',
  subheading: 'Sous-titre',
  list: 'Liste',
  rappel: 'Rappel',
  methode: 'Méthode',
  definition: 'Définitions',
  attention: 'Attention',
  astuce: 'Astuce',
  piege: 'Piège classique',
  intuition: 'Encadré',
  historique: 'Le sais-tu ?',
  application: 'À quoi ça sert ?',
  exemple: 'Exemple résolu',
  exempleLibre: 'Exemple résolu',
  wrongRight: 'Comparaison',
  illustration: 'Figure',
  illustrationGroup: 'Figures',
  signTable: 'Tableau de signes',
  featureTable: 'Tableau',
  operationChain: 'Chaîne d’opérations',
  tablePhi: 'Table de la loi normale',
  video: 'Vidéo',
  atelier: 'Atelier',
  entrainement: 'Exercice',
}

/** Nom court d'un bloc (« Astuce — Avec les fréquences »). */
function nomDuBloc(b: Block): string {
  const base = NOMS[b.kind] ?? 'Bloc'
  const o = b as unknown as Record<string, unknown>
  const precision = typeof o.label === 'string' ? o.label : typeof o.titre === 'string' ? o.titre : typeof o.title === 'string' ? o.title : typeof o.badge === 'string' ? o.badge : null
  return precision && precision !== base ? `${base} — ${precision}` : base
}

/** Blocs qu'on peut masquer : ceux qui portent du texte (jamais un sous-titre, une figure, un exercice…). */
function masquable(b: Block, chemin: string): boolean {
  return b.kind === 'exempleLibre' || ciblesDuBloc(b, chemin).length > 0
}

function Confirmation({ titre, texte, ok, rouge, valider, annuler }: { titre: string; texte: string; ok: string; rouge?: boolean; valider: () => void; annuler: () => void }) {
  const ref = useRef<HTMLButtonElement>(null)
  const id = useId()
  useEffect(() => ref.current?.focus(), [])
  return (
    <div
      className="mc-confirmation"
      role="alertdialog"
      aria-labelledby={`${id}-t`}
      aria-describedby={`${id}-d`}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.preventDefault()
          e.stopPropagation()
          annuler()
        }
      }}
    >
      <p className="mc-confirmation-titre" id={`${id}-t`}>
        {titre}
      </p>
      <p id={`${id}-d`}>{texte}</p>
      <div className="mc-confirmation-actions">
        <button type="button" className={`mc-bouton mc-plein${rouge ? ' mc-rouge' : ''}`} onClick={valider}>
          {ok}
        </button>
        <button type="button" className="mc-bouton" ref={ref} onClick={annuler}>
          Annuler
        </button>
      </div>
    </div>
  )
}

/** Menu du bloc sur téléphone (feuille du bas). */
function MenuBloc({ titre, sousTitre, actions, fermer }: { titre: string; sousTitre: string; actions: { nom: string; aide?: string; faire: () => void }[]; fermer: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const id = useId()
  useEffect(() => {
    const d = ref.current
    if (d && !d.open) d.showModal()
  }, [])
  return createPortal(
    <dialog
      ref={ref}
      className="mc-boite mc-menu-bloc"
      aria-labelledby={id}
      onCancel={(e) => {
        e.preventDefault()
        fermer()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) fermer()
      }}
    >
      <div className="mc-boite-corps">
        <p className="mc-menu-titre" id={id}>
          {titre}
        </p>
        <p className="mc-menu-sous">{sousTitre}</p>
        <ul className="mc-menu-actions">
          {actions.map((a) => (
            <li key={a.nom}>
              <button
                type="button"
                onClick={() => {
                  fermer()
                  a.faire()
                }}
              >
                <span>{a.nom}</span>
                {a.aide && <small>{a.aide}</small>}
              </button>
            </li>
          ))}
        </ul>
        <button type="button" className="mc-bouton mc-menu-fermer" onClick={fermer}>
          Fermer
        </button>
      </div>
    </dialog>,
    document.body,
  )
}

export function CadreBloc({ bloc, horsFil, children }: { bloc: Block; horsFil?: boolean; children: ReactNode }) {
  const ctx = useCorrectionActive()
  const e = useEcriture()
  const tel = useMediaQuery('(max-width: 759px)')
  const [confirmer, setConfirmer] = useState<null | 'masquer' | 'supprimer'>(null)
  const [menu, setMenu] = useState(false)
  const [ajout, setAjout] = useState(false)
  const [erreur, setErreur] = useState<string | null>(null)
  const cadre = useRef<HTMLDivElement>(null)
  const place = placeDuBloc(bloc)
  if (!ctx || !place) return <>{children}</>
  const { niveau, slug } = ctx
  const cibles = place.ajout ? [place.cible] : ciblesDuBloc(bloc, place.cible)
  const uneCible = !horsFil && cibles.length === 1 ? cibles[0] : null
  const nature = place.ajout ? ('ajout' as const) : ('texte' as const)
  const peutMasquer = !place.ajout && !place.masque && masquable(bloc, place.cible)
  const nom = place.ajout ? 'Paragraphe ajouté' : nomDuBloc(bloc)

  const agir = async (f: () => Promise<void>, message: string) => {
    setErreur(null)
    try {
      await f()
      annoncer({ texte: message })
    } catch (err) {
      setErreur(messageErreur(err))
    }
  }
  const masquer = () => {
    setConfirmer(null)
    void agir(() => masquerBloc(e, niveau, slug, place.blocs, place.indice, true), 'Bloc masqué pour les élèves. Le texte est gardé.')
  }
  const afficher = () => void agir(() => masquerBloc(e, niveau, slug, place.blocs, place.indice, false), 'Le bloc est de nouveau visible pour les élèves.')
  const supprimer = () => {
    setConfirmer(null)
    void agir(() => modifierAjout(e, niveau, slug, place.cible, null), 'Paragraphe ajouté supprimé (il reste dans l’historique).')
  }
  const corriger = () => uneCible && ouvrirTexte(uneCible, cadre.current ?? undefined)
  const historique = () => uneCible && changerEdition({ ouverte: null, historique: { cible: uneCible, nature } })

  const actions = [
    ...(uneCible ? [{ nom: 'Corriger ce texte', faire: corriger }] : []),
    ...(uneCible ? [{ nom: 'Historique', aide: 'versions et texte d’origine', faire: historique }] : []),
    { nom: 'Ajouter un paragraphe après', faire: () => setAjout(true) },
    ...(peutMasquer ? [{ nom: 'Masquer ce bloc', aide: 'demande une confirmation', faire: () => setConfirmer('masquer') }] : []),
    ...(place.masque ? [{ nom: 'Afficher ce bloc', faire: afficher }] : []),
    ...(place.ajout ? [{ nom: 'Supprimer ce paragraphe', aide: 'demande une confirmation', faire: () => setConfirmer('supprimer') }] : []),
  ]

  return (
    <>
      <div ref={cadre} className={`mc-bloc${place.masque ? ' est-masque' : ''}${place.ajout ? ' est-ajout' : ''}${horsFil ? ' est-hors-fil' : ''}`} data-mc-bloc={place.cible}>
        {place.ajout && <span className="mc-pastille-ajout">Paragraphe ajouté par vous</span>}
        {place.masque && (
          <p className="mc-bande-masque">
            <span>
              <b>Masqué pour les élèves.</b> Le texte est gardé.
            </span>
            <button type="button" className="mc-bouton" onClick={afficher}>
              Afficher ce bloc
            </button>
          </p>
        )}
        {tel ? (
          <button type="button" className="mc-crayon-bloc" aria-label={`Actions du bloc : ${nom}`} aria-haspopup="dialog" onClick={() => setMenu(true)}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 20h9" />
              <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
            </svg>
          </button>
        ) : (
          (uneCible || peutMasquer || place.ajout) && (
            <div className="mc-bloc-outils" role="group" aria-label={`Bloc : ${nom}`}>
              {uneCible && (
                <button type="button" onClick={corriger}>
                  Corriger
                </button>
              )}
              {uneCible && (
                <button type="button" onClick={historique}>
                  Historique
                </button>
              )}
              {peutMasquer && (
                <button type="button" onClick={() => setConfirmer('masquer')}>
                  Masquer ce bloc
                </button>
              )}
              {place.ajout && (
                <button type="button" onClick={() => setConfirmer('supprimer')}>
                  Supprimer
                </button>
              )}
            </div>
          )
        )}
        <div className="mc-bloc-contenu">
          {horsFil ? (
            <p className="mc-hors-fil">
              <span className="mc-ne-change-pas">ne change pas ici</span> {nom}
              {bloc.kind === 'historique' || bloc.kind === 'application' ? ' — texte corrigeable en ouvrant son tiroir plus bas.' : ''}
            </p>
          ) : (
            children
          )}
        </div>
        {confirmer === 'masquer' && (
          <Confirmation
            titre={`Masquer « ${nom} » pour tous les élèves ?`}
            texte="Le texte n’est pas effacé : il reste visible pour vous sur une bande hachurée, et vous pourrez le réafficher d’un clic. Les cartes « Teste-toi » et la fiche du chapitre ne changent pas."
            ok="Masquer ce bloc"
            rouge
            valider={masquer}
            annuler={() => setConfirmer(null)}
          />
        )}
        {confirmer === 'supprimer' && (
          <Confirmation
            titre="Supprimer ce paragraphe ajouté ?"
            texte="Les élèves ne le verront plus. Il reste dans l’historique : vous pourrez le remettre."
            ok="Supprimer"
            rouge
            valider={supprimer}
            annuler={() => setConfirmer(null)}
          />
        )}
        {erreur && (
          <p className="mc-erreur" role="alert">
            {erreur}
          </p>
        )}
      </div>
      {menu && <MenuBloc titre={nom} sousTitre={place.masque ? 'masqué pour les élèves' : place.ajout ? 'ajouté par vous · en ligne' : 'en ligne'} actions={actions} fermer={() => setMenu(false)} />}
      <AjoutIci blocs={place.blocs} apres={place.indice} ouvert={ajout} setOuvert={setAjout} />
    </>
  )
}

/** « + Ajouter un paragraphe ici » : après le bloc `apres` (−1 = au début) d'une liste de blocs de premier niveau. */
export function AjoutIci({ blocs, apres, ouvert: ouvertDehors, setOuvert: setOuvertDehors }: { blocs: string; apres: number; ouvert?: boolean; setOuvert?: (v: boolean) => void }) {
  const ctx = useCorrectionActive()
  const e = useEcriture()
  const [ouvertIci, setOuvertIci] = useState(false)
  const ouvert = ouvertDehors ?? ouvertIci
  const setOuvert = setOuvertDehors ?? setOuvertIci
  const bouton = useRef<HTMLButtonElement>(null)
  if (!ctx) return null
  const { niveau, slug } = ctx
  const fermer = () => {
    setOuvert(false)
    requestAnimationFrame(() => bouton.current?.focus({ preventScroll: true }))
  }
  if (!ouvert)
    return (
      <div className="mc-ajout-ici no-export">
        <button type="button" ref={bouton} className="mc-ajout-bouton" onClick={() => setOuvert(true)}>
          <span aria-hidden="true">+</span> Ajouter un paragraphe ici
        </button>
      </div>
    )
  return (
    <div className="mc-ajout-editeur no-export">
      <span className="mc-pastille-ajout">Nouveau paragraphe · ajouté par vous</span>
      <p>
        <Editeur
          texte=""
          nouveau
          brouillon={{ niveau, slug, cible: `${blocs}/apres/${apres}/nouveau` }}
          titre="Nouveau paragraphe"
          contexte="Placé juste après le bloc du dessus"
          libelleEnregistrer="Ajouter"
          enregistrer={async (v) => {
            await ajouterParagraphe(e, niveau, slug, blocs, apres, v)
            annoncer({ texte: 'Paragraphe ajouté. Les élèves le voient.' })
          }}
          fermer={fermer}
        />
      </p>
    </div>
  )
}

/** « 3 phrases » de « Je n'ai pas compris ce point » et rappels « Ce point utilise », dans le point affiché. */
export function TroisPhrasesCorrection({ section }: { section: ChapterSection }) {
  const phrases = section.enTroisPhrases ?? []
  const rappels = (section.utilise ?? []).map((u, i) => ({ u, i })).filter((x) => !!x.u.rappel)
  if (!phrases.length && !rappels.length) return null
  return (
    <section className="mc-annexe no-export" aria-label="Textes des panneaux de ce point">
      {phrases.length > 0 && (
        <>
          <p className="mc-annexe-titre">« Je n’ai pas compris ce point » · l’essentiel en 3 phrases</p>
          <ol>
            {phrases.map((t, i) => (
              <li key={i}>
                <TexteCorrigeable text={t} objet={section} champ={`enTroisPhrases/${i}`} />
              </li>
            ))}
          </ol>
        </>
      )}
      {rappels.length > 0 && (
        <>
          <p className="mc-annexe-titre">Rappels « Ce point utilise »</p>
          <ul>
            {rappels.map(({ u, i }) => (
              <li key={i}>
                <span className="mc-annexe-cible">{u.cible}</span> <TexteCorrigeable text={u.rappel!} objet={section} champ={`utilise/${i}/rappel`} />
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}

/** Toutes les cartes « Teste-toi », question et réponse, à corriger (à la place du paquet). */
export function CartesCorrection({ chapter }: { chapter: ChapterContent }) {
  const sections = chapter.sections.filter((s) => s.cartes?.length)
  return (
    <section className="mc-cartes teste-toi-correction" aria-labelledby="mc-cartes-titre">
      <h2 id="mc-cartes-titre">Teste-toi — les cartes à corriger</h2>
      <p className="mc-annexe-aide">En mode correction, toutes les cartes sont montrées, question et réponse. Les élèves les voient une à une.</p>
      {sections.map((s) => (
        <div key={s.id} className="mc-cartes-point">
          <p className="mc-cartes-point-titre">
            Point {s.number} · {titreCourt(s)}
          </p>
          <ol>
            {s.cartes!.map((c, i) => (
              <li key={i} className="mc-carte">
                <p className="mc-carte-q">
                  <span className="mc-carte-etiquette">Question</span>
                  <TexteCorrigeable text={c.question} objet={s} champ={`cartes/${i}/question`} />
                </p>
                <p className="mc-carte-r">
                  <span className="mc-carte-etiquette">Réponse</span>
                  <TexteCorrigeable text={c.reponse} objet={s} champ={`cartes/${i}/reponse`} />
                </p>
              </li>
            ))}
          </ol>
        </div>
      ))}
    </section>
  )
}
