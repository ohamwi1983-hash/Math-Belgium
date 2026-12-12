import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { pointDe } from '../../lib/ordrePoints'
import { createPortal } from 'react-dom'
import type { ChapterContent, ChapterSection, MotDuCours } from '../../content/types'
import { ModeLiensChapitre, RichText } from '../Math'
import { SansMotsDuCours } from '../motsDuCoursContexte'
import { CorrectionActive } from '../correction/accroche'
import { BlockRenderer } from './BlockRenderer'
import { Essentiel, ExempleLibrePasAPas, ExemplePasAPas, LecteurVideo } from './ContenuEtape'
import { LienGenerateur, type CarteEntrainement } from './FinEtape'
import { exempleDuPoint } from '../../lib/exempleJeBloque'
import { phrasesRappel, pointsDAvant, resoudreUtilise } from '../../lib/prerequisChapitre'
import { titreCourt } from '../../lib/parcoursChapitre'
import {
  cleIdPassage,
  clePoint,
  ecouterPasCompris,
  etatEnvoi,
  lirePasCompris,
  lotDuPoint,
  marquerPasCompris,
  noterEnvoi,
  noterQuestion,
  noterSignale,
  oublierPassage,
  passagesNonEnvoyes,
  QUESTION_ENVOI_MAX,
  questionAEnvoyer,
  type EtatPasCompris,
  type IdPassage,
  type ReponseCoince,
} from '../../lib/pasCompris'
import { blocDuPassage, motsDuPassage, passageDe, passagesDe, passagesDuPoint, prerequisDuPassage, type PassagePoint } from '../../lib/passagesPoint'
import { lireCodeGarde, lirePageGardee } from '../../lib/pageClasse'
import { arreter, lire, useLecture } from '../../lib/voixLecture'
import { phrasesDe } from '../../lib/phrasesPage'
import { lireFormule } from '../../lib/lectureFormules'
import { animationsReduites } from '../../lib/reglagesLecture'
import { IconeHautParleur, useVoixPossible } from '../lecture/BoutonEcouter'
import './pasCompris.css'

/**
 * « Je n'ai pas compris ce point » (décision du professeur du 29/11/2026, planches 2 à 5 ; passage précisé le 29–30/11) :
 * `<dialog>` modal ouvert par `showModal()` (focus piégé, Échap, clic sur le voile, focus rendu) — feuille du bas sur
 * téléphone, panneau de 560 px à droite dès 900 px (comme « Je bloque »). Écrans :
 * - « Qu'est-ce qui coince ? » : quatre réponses toutes faites ;
 * - les aides : mots du cours du point (à défaut « L'essentiel ») ; **« Montre-moi ce que tu n'as pas compris »** — la
 *   LISTE des passages du point (`lib/passagesPoint.ts`) ou « Toucher le passage dans la page » (le panneau se met de
 *   côté, les blocs du point deviennent touchables, Échap / « Annuler » ; voir `CalqueDesignation`), puis le passage
 *   montré : exemple ou démonstration refaits étape par étape, sinon le bloc SEUL (même rendu que le cours), « Écouter
 *   ce passage », ses mots du cours, ce qu'il suppose connu et « L'essentiel » du point ; ce que le point suppose (prérequis
 *   `utilise` + points d'avant du chapitre) ; mini-parcours en 3 étapes ; « ‹ Retour », « Fermer », « Écouter » ;
 * - toujours « Ça va mieux ? » : Oui → point compris + un exercice proposé ; Pas encore → « On le garde pour plus
 *   tard » (point gardé « pas encore compris » avec le passage désigné — qui S'AJOUTE aux passages déjà gardés du point,
 *   01/12/2026 : « Montrer un autre passage » y ramène autant de fois que voulu —, question libre gardée SUR L'APPAREIL,
 *   et, seulement si le professeur a activé l'option pour la classe dont le code est gardé, « Prévenir sans mon nom »,
 *   puis « Prévenir aussi pour ce passage » pour les passages marqués après l'envoi, même lot : l'élève compte une fois).
 * Rien n'est envoyé, sauf ce dernier bouton explicite.
 */

type Vue = 'choix' | ReponseCoince | 'passage' | 'mieux' | 'garde'

const CHOIX: { id: ReponseCoince; icone: string; titre: string }[] = [
  { id: 'mot', icone: '🔤', titre: 'Un mot que je ne comprends pas' },
  { id: 'exemple', icone: '👉', titre: 'Montre-moi ce que tu n’as pas compris' },
  { id: 'avant', icone: '🧱', titre: 'Il me manque quelque chose d’avant' },
  { id: 'sais-pas', icone: '🤷', titre: 'Je ne sais pas dire quoi' },
]

const MOTS_VISIBLES = 5

/** Libellé RichText → texte à lire (formules en mots) : `aria-label` des passages touchables. */
function texteBrut(libelle: string): string {
  return libelle.replace(/\$([^$]+)\$/g, (_, tex: string) => lireFormule(tex)).replace(/\*\*/g, '')
}

function retirerChoisi() {
  for (const el of document.querySelectorAll('[data-pc-choisi]')) el.removeAttribute('data-pc-choisi')
}

export default function PanneauPasCompris({
  ouvert,
  fermer,
  designer,
  chapter,
  section,
  onCompris,
  departListe = false,
}: {
  ouvert: boolean
  fermer: () => void
  /** « Touche le passage dans la page » : pose / retire les repères du point affiché (`ChapterPage`). */
  designer: (actif: boolean) => void
  chapter: ChapterContent
  section: ChapterSection
  /** « Oui, c'est clair » : même effet que « J'ai compris ». */
  onCompris: () => void
  /** « Réessayer les aides » (Ma progression) d'un point qui a des passages gardés : le panneau s'ouvre sur leur liste. */
  departListe?: boolean
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const corps = useRef<HTMLDivElement>(null)
  const titre = useRef<HTMLHeadingElement>(null)
  const titreId = useId()
  const source = useId()
  const [vue, setVue] = useState<Vue>('choix')
  const [reponse, setReponse] = useState<ReponseCoince | undefined>(undefined)
  const [passage, setPassage] = useState<IdPassage | null>(null)
  const [etapeParcours, setEtapeParcours] = useState(0)
  const [touche, setTouche] = useState(false)
  /** Le panneau est fermé pour laisser toucher la page : sa fermeture n'est pas celle du panneau. */
  const miseDeCote = useRef(false)
  /** Bouton qui a ouvert le panneau : le focus y revient à la fermeture. */
  const ouvreur = useRef<HTMLElement | null>(null)
  const cle = clePoint(chapter.levelSlug, chapter.slug, section.id)
  // État gardé sur l'appareil (passages marqués, envois) : relu à chaque changement (cet onglet ou un autre).
  const [etatLocal, setEtatLocal] = useState<EtatPasCompris>(() => lirePasCompris())
  useEffect(() => ecouterPasCompris(() => setEtatLocal(lirePasCompris())), [])
  const voix = useVoixPossible()
  const lecture = useLecture()
  const lit = !!lecture && lecture.source === source

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (ouvert && !d.open) {
      ouvreur.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
      const avecListe = departListe && (lirePasCompris().p[cle]?.b?.length ?? 0) > 0
      setVue(avecListe ? 'exemple' : 'choix')
      if (avecListe) setReponse('exemple')
      setEtapeParcours(0)
      setPassage(null)
      try {
        d.showModal()
      } catch {
        d.setAttribute('open', '')
      }
    } else if (!ouvert) {
      setTouche(false)
      if (d.open) d.close()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ouvert])

  // Démontage (changement de point) : rien ne reste entouré dans la page.
  useEffect(() => () => retirerChoisi(), [])

  // Nouvel écran : la voix s'arrête, haut du panneau, titre annoncé (lecteurs d'écran, clavier).
  const premierRendu = useRef(true)
  useEffect(() => {
    if (premierRendu.current) {
      premierRendu.current = false
      return
    }
    if (lit) arreter()
    corps.current?.scrollTo?.({ top: 0 })
    titre.current?.focus({ preventScroll: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vue, etapeParcours, passage])

  const mots = useMemo(() => (chapter.lexique ?? []).filter((m) => m.etape === section.id), [chapter.lexique, section.id])
  const exemple = useMemo(() => exempleDuPoint(section), [section])
  const passages = useMemo(() => passagesDuPoint(section), [section])
  const generateur = useMemo(() => section.blocks.find((b): b is CarteEntrainement => b.kind === 'entrainement') ?? null, [section])
  const avantChapitre = useMemo(() => pointsDAvant(chapter, section), [chapter, section])
  const autresChapitres = useMemo(
    () => resoudreUtilise(section.utilise).filter((p) => !(p.cible.chapitre.levelSlug === chapter.levelSlug && p.cible.chapitre.slug === chapter.slug)),
    [section.utilise, chapter.levelSlug, chapter.slug],
  )
  const passageMontre = vue === 'passage' || vue === 'garde' ? passageDe(section, passage) : null
  const marques = useMemo(() => etatLocal.p[cle]?.b ?? [], [etatLocal, cle])

  function choisir(r: ReponseCoince) {
    setReponse(r)
    setEtapeParcours(0)
    if (r !== 'exemple') setPassage(null)
    setVue(r)
  }

  /** Passage choisi ; `garderContour` : touché dans la page, il reste entouré tant que le panneau le montre. */
  function montrerPassage(p: IdPassage, garderContour = false) {
    if (!garderContour) retirerChoisi()
    setReponse('exemple')
    setPassage({ i: p.i, k: p.k })
    setVue('passage')
  }

  function fermerPanneau() {
    ref.current?.close()
  }

  function rouvrir() {
    const d = ref.current
    if (!d || d.open) return
    try {
      d.showModal()
    } catch {
      d.setAttribute('open', '')
    }
  }

  function commencerToucher() {
    if (lit) arreter()
    retirerChoisi()
    miseDeCote.current = true
    ref.current?.close()
    designer(true)
    setTouche(true)
  }

  function finToucher(id: IdPassage | null) {
    designer(false)
    setTouche(false)
    rouvrir()
    if (id) montrerPassage(id, true)
    else requestAnimationFrame(() => titre.current?.focus({ preventScroll: true }))
  }

  const enAide = vue === 'mot' || vue === 'passage' || vue === 'avant' || vue === 'sais-pas'
  const kicker = section.number > 0 ? `Point ${section.number} · ${titreCourt(section)}` : `Point masqué · ${titreCourt(section)}`

  return (
    <>
      <dialog
        ref={ref}
        className="pc-panneau no-export"
        aria-labelledby={titreId}
        onClose={() => {
          if (miseDeCote.current) {
            miseDeCote.current = false
            return
          }
          if (lit) arreter()
          retirerChoisi()
          fermer()
          const o = ouvreur.current
          setTimeout(() => {
            if (o?.isConnected) o.focus({ preventScroll: true })
          }, 0)
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) ref.current?.close()
        }}
      >
        {ouvert && (
          <SansMotsDuCours>
            {/* Mode correction : rien ne se corrige dans ce panneau (les « 3 phrases » se corrigent dans le point). */}
            <CorrectionActive.Provider value={null}>
            <ModeLiensChapitre.Provider value="nouvel-onglet">
              <div className="pc-contenu">
                <div className="pc-entete">
                  {enAide || vue === 'exemple' ? (
                    <button type="button" className="pc-retour" onClick={() => {
                        if (vue === 'passage') retirerChoisi()
                        setVue(vue === 'passage' ? 'exemple' : 'choix')
                      }}
                    >
                      <span aria-hidden="true">‹</span> Retour
                    </button>
                  ) : (
                    <p className="pc-kicker">{vue === 'garde' ? (section.number > 0 ? `Point ${section.number}` : 'Point masqué') : kicker}</p>
                  )}
                  <div className="pc-entete-boutons">
                    {voix && vue !== 'mieux' && (
                      <button
                        type="button"
                        className="pc-ecouter"
                        aria-pressed={lit}
                        onClick={() => (lit ? arreter() : lire(phrasesDe(corps.current), { source, titre: kicker }))}
                      >
                        <IconeHautParleur taille={17} /> {lit ? 'Arrêter' : 'Écouter'}
                      </button>
                    )}
                    <button type="button" className="pc-fermer" onClick={fermerPanneau}>
                      Fermer
                    </button>
                  </div>
                </div>

                <div className="pc-corps" ref={corps}>
                  {vue === 'choix' && (
                    <>
                      <h2 id={titreId} ref={titre} tabIndex={-1} className="pc-titre">
                        Pas de souci. Qu’est-ce qui coince&nbsp;?
                      </h2>
                      <p className="pc-texte">Choisis ce qui ressemble le plus à ce que tu ressens.</p>
                      <ul className="pc-choix">
                        {CHOIX.map((c) => (
                          <li key={c.id}>
                            <button type="button" className="pc-choix-bouton" onClick={() => choisir(c.id)}>
                              <span className="pc-choix-icone" aria-hidden="true">
                                {c.icone}
                              </span>
                              <span className="pc-choix-texte">
                                <span className="pc-choix-titre">{c.titre}</span>
                                <span className="pc-choix-sous">{sousTitre(c.id, mots)}</span>
                              </span>
                              <span className="pc-choix-fleche" aria-hidden="true">
                                ›
                              </span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    </>
                  )}

                  {vue === 'mot' && <AideMots titreId={titreId} titre={titre} mots={mots} section={section} />}

                  {vue === 'exemple' && (
                    <ListePassages
                      titreId={titreId}
                      titre={titre}
                      passages={passages}
                      marques={marques}
                      toucher={commencerToucher}
                      choisir={montrerPassage}
                      retirer={(p) => oublierPassage(cle, p)}
                    />
                  )}

                  {vue === 'passage' && (
                    <AidePassage titreId={titreId} titre={titre} chapter={chapter} section={section} passage={passage} montre={passageMontre} voix={voix} />
                  )}

                  {vue === 'avant' && (
                    <>
                      <h2 id={titreId} ref={titre} tabIndex={-1} className="pc-titre">
                        Ce point s’appuie sur…
                      </h2>
                      {avantChapitre.length + autresChapitres.length > 0 ? (
                        <>
                          <p className="pc-texte">Si l’un d’eux te semble flou, revois-le d’abord.</p>
                          <ul className="pc-avant">
                            {avantChapitre.map((s) => (
                              <CarteAvant
                                key={s.id}
                                ou={`Ce chapitre · ${pointDe(s)}`}
                                nom={titreCourt(s)}
                                rappel={s.essentiel ?? []}
                                href={`/${chapter.levelSlug}/${chapter.slug}#${s.id}`}
                                point={pointDe(s)}
                              />
                            ))}
                            {autresChapitres.map((p) => (
                              <CarteAvant
                                key={p.entree.cible}
                                ou={`«\u00a0${p.cible.chapitre.title}\u00a0» · ${p.cible.point.replace(' ', '\u00a0')}`}
                                nom={p.cible.titreEtape ?? ''}
                                rappel={phrasesRappel(p)}
                                href={p.cible.href}
                                point={p.cible.point}
                              />
                            ))}
                          </ul>
                        </>
                      ) : (
                        <>
                          <p className="pc-texte">C’est le premier point du chapitre : il ne suppose rien d’autre que ce que tu sais déjà. Voici l’essentiel à retenir.</p>
                          {section.essentiel && section.essentiel.length > 0 && <Essentiel phrases={section.essentiel} />}
                        </>
                      )}
                    </>
                  )}

                  {vue === 'sais-pas' && (
                    <MiniParcours
                      titreId={titreId}
                      titre={titre}
                      section={section}
                      exemple={exemple}
                      generateur={generateur}
                      etape={etapeParcours}
                      allerA={setEtapeParcours}
                    />
                  )}

                  {vue === 'mieux' && (
                    <div className="pc-bravo">
                      <p className="pc-bravo-icone" aria-hidden="true">
                        👍
                      </p>
                      <h2 id={titreId} ref={titre} tabIndex={-1} className="pc-titre pc-centre">
                        Super&nbsp;! Le {pointDe(section)} est compris.
                      </h2>
                      <p className="pc-texte pc-centre">{generateur ? 'Pour en être sûr, fais un exercice maintenant.' : 'Tu peux passer à la suite du cours.'}</p>
                      {generateur && (
                        <LienGenerateur carte={generateur} className="pc-exercice">
                          <span className="pc-exercice-texte">
                            <span className="pc-exercice-nom">{generateur.title}</span>
                            <code>{generateur.generatorId}</code>
                          </span>
                          <span aria-hidden="true">›</span>
                        </LienGenerateur>
                      )}
                      <button type="button" className="pc-bouton-contour" onClick={fermerPanneau}>
                        Revenir au cours
                      </button>
                    </div>
                  )}

                  {vue === 'garde' && (
                    <Garde
                      titreId={titreId}
                      titre={titre}
                      cle={cle}
                      chapter={chapter}
                      section={section}
                      reponse={reponse}
                      etat={etatLocal}
                      onFini={fermerPanneau}
                      autrePassage={
                        reponse === 'exemple'
                          ? () => {
                              retirerChoisi()
                              setPassage(null)
                              setVue('exemple')
                            }
                          : undefined
                      }
                    />
                  )}
                </div>

                {enAide && (
                  <div className="pc-mieux" role="group" aria-labelledby={`${titreId}-mieux`}>
                    <p className="pc-mieux-titre" id={`${titreId}-mieux`}>
                      Ça va mieux&nbsp;?
                    </p>
                    <div className="pc-mieux-boutons">
                      <button
                        type="button"
                        className="pc-oui"
                        onClick={() => {
                          onCompris()
                          setVue('mieux')
                        }}
                      >
                        <span aria-hidden="true">✓</span> Oui, c’est clair
                      </button>
                      <button
                        type="button"
                        className="pc-non"
                        onClick={() => {
                          marquerPasCompris(cle, reponse, reponse === 'exemple' ? passage : null)
                          setVue('garde')
                        }}
                      >
                        Pas encore
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </ModeLiensChapitre.Provider>
            </CorrectionActive.Provider>
          </SansMotsDuCours>
        )}
      </dialog>
      {touche && <CalqueDesignation section={section} passages={passages} marques={marques} finir={finToucher} />}
    </>
  )
}

function sousTitre(id: ReponseCoince, mots: MotDuCours[]): string {
  switch (id) {
    case 'mot':
      return mots.length > 0 ? `${mots.slice(0, 3).map((m) => `«\u00a0${m.mot}\u00a0»`).join(', ')}${mots.length > 3 ? '…' : ''}` : 'Un mot du cours qui bloque ta lecture'
    case 'exemple':
      return 'Un exemple, une règle, une phrase… dans la liste ou dans la page'
    case 'avant':
      return 'Ce que ce point suppose déjà connu'
    case 'sais-pas':
      return 'On reprend tout en 3 petites étapes'
  }
}

/** Mots du cours en accordéon (définition + exemple), le premier ouvert, 5 puis « + n autres mots ». */
function ListeMots({ mots }: { mots: MotDuCours[] }) {
  const [ouverts, setOuverts] = useState<Set<string>>(() => new Set(mots.slice(0, 1).map((m) => m.mot)))
  const [tous, setTous] = useState(false)
  const prefixe = useId()
  const visibles = tous ? mots : mots.slice(0, MOTS_VISIBLES)
  return (
    <>
      <ul className="pc-mots">
        {visibles.map((m, i) => {
          const ouvert = ouverts.has(m.mot)
          const id = `${prefixe}-${i}`
          return (
            <li key={m.mot} className={`pc-mot${ouvert ? ' ouvert' : ''}`}>
              <button
                type="button"
                className="pc-mot-bouton"
                aria-expanded={ouvert}
                aria-controls={id}
                onClick={() =>
                  setOuverts((o) => {
                    const n = new Set(o)
                    if (n.has(m.mot)) n.delete(m.mot)
                    else n.add(m.mot)
                    return n
                  })
                }
              >
                <span>{m.mot}</span>
                <span className="pc-mot-signe" aria-hidden="true">
                  {ouvert ? '−' : '+'}
                </span>
              </button>
              {ouvert && (
                <div className="pc-mot-corps" id={id}>
                  <p>
                    <RichText text={m.definition} />
                  </p>
                  {m.exemple && (
                    <p className="pc-mot-exemple">
                      <RichText text={m.exemple} />
                    </p>
                  )}
                </div>
              )}
            </li>
          )
        })}
      </ul>
      {!tous && mots.length > MOTS_VISIBLES && (
        <button type="button" className="pc-lien-bouton" onClick={() => setTous(true)}>
          + {mots.length - MOTS_VISIBLES} autre{mots.length - MOTS_VISIBLES > 1 ? 's' : ''} mot{mots.length - MOTS_VISIBLES > 1 ? 's' : ''}
        </button>
      )}
    </>
  )
}

function AideMots({ titreId, titre, mots, section }: { titreId: string; titre: React.RefObject<HTMLHeadingElement | null>; mots: MotDuCours[]; section: ChapterSection }) {
  if (mots.length === 0) {
    return (
      <>
        <h2 id={titreId} ref={titre} tabIndex={-1} className="pc-titre">
          L’essentiel de ce point
        </h2>
        <p className="pc-texte">Ce point n’a pas encore sa liste de mots du cours. Relis l’essentiel doucement : chaque mot compte.</p>
        {section.essentiel && section.essentiel.length > 0 ? <Essentiel phrases={section.essentiel} /> : <p className="pc-texte">Relis le point dans le cours, une phrase à la fois.</p>}
      </>
    )
  }
  return (
    <>
      <h2 id={titreId} ref={titre} tabIndex={-1} className="pc-titre">
        Les mots du cours de ce point
      </h2>
      <p className="pc-texte">Touche un mot pour voir ce qu’il veut dire.</p>
      <ListeMots mots={mots} />
    </>
  )
}

/** Carte « Ce chapitre · point n » / « « Chapitre » · point n » : titre court, rappel, « Revoir le point n ↗ ». */
function CarteAvant({ ou, nom, rappel, href, point }: { ou: string; nom: string; rappel: string[]; href: string; /** « point 3 » / « point « titre » » (masqué). */ point: string }) {
  return (
    <li className="pc-avant-carte">
      <p className="pc-avant-ou">{ou}</p>
      <p className="pc-avant-nom">{nom}</p>
      {rappel.map((t, i) => (
        <p key={i} className="pc-avant-rappel">
          <RichText text={t} />
        </p>
      ))}
      <a className="pc-avant-revoir" href={href} target="_blank" rel="noopener">
        Revoir le {point} <span aria-hidden="true">↗</span>
        <span className="sr-only"> (nouvel onglet)</span>
      </a>
    </li>
  )
}

/** « Montre-moi ce que tu n'as pas compris » : toucher la page, ou choisir dans la liste des passages du point. */
function ListePassages({
  titreId,
  titre,
  passages,
  marques,
  toucher,
  choisir,
  retirer,
}: {
  titreId: string
  titre: React.RefObject<HTMLHeadingElement | null>
  passages: PassagePoint[]
  /** Passages déjà gardés « pas encore compris » (pastille, résumé, « C'est bon pour celui-ci »). */
  marques: IdPassage[]
  toucher: () => void
  choisir: (p: PassagePoint) => void
  retirer: (p: IdPassage) => void
}) {
  const liste = useRef<HTMLDivElement>(null)
  const cles = new Set(marques.map(cleIdPassage))
  const presents = passages.filter((p) => cles.has(cleIdPassage(p)))
  const n = presents.length
  const resumeId = useId()
  const [annonce, setAnnonce] = useState('')
  // Groupes consécutifs par partie du point (sous-titre) ; les vidéos, à la fin, forment le dernier groupe.
  const groupes: { partie?: string; items: PassagePoint[] }[] = []
  for (const p of passages) {
    const dernier = groupes[groupes.length - 1]
    const partie = p.partie ?? (p.k === 'video' && groupes.some((g) => g.partie) ? 'Les vidéos du point' : undefined)
    if (dernier && dernier.partie === partie) dernier.items.push(p)
    else groupes.push({ partie, items: [p] })
  }
  return (
    <>
      <h2 id={titreId} ref={titre} tabIndex={-1} className="pc-titre">
        Montre-moi ce que tu n’as pas compris
      </h2>
      <p className="pc-texte">Touche le passage dans la page, ou choisis-le dans la liste. On le reprend ensemble.</p>
      {n > 0 && (
        <p id={resumeId} className="pc-resume-marques">
          <span className="pc-pastille-point" aria-hidden="true" /> <b>{n === 1 ? '1 passage pas encore compris' : `${n} passages pas encore compris`}</b>
          {' '}— marqué{n > 1 ? 's' : ''} dans la liste. Tu peux en montrer un autre.
        </p>
      )}
      <p className="sr-only" aria-live="polite">
        {annonce}
      </p>
      <button type="button" className="pc-bouton-plein pc-toucher" onClick={toucher}>
        <span aria-hidden="true">👆</span> {n > 0 ? 'Toucher un autre passage dans la page' : 'Toucher le passage dans la page'}
      </button>
      <h3 className="pc-sous-titre">Ou choisis-le dans la liste</h3>
      <div ref={liste}>
      {groupes.map((g, rangGroupe) => (
        <div key={rangGroupe} className="pc-groupe">
          {g.partie && (
            <p className="pc-partie">
              <RichText text={g.partie} />
            </p>
          )}
          <ul className="pc-passages">
            {g.items.map((p) => {
              const marque = cles.has(cleIdPassage(p))
              return (
                <li key={`${p.i}-${p.k}`} className={marque ? 'pc-passage-marque' : undefined}>
                  <button type="button" className="pc-passage-bouton" data-passage={`${p.i}:${p.k}`} onClick={() => choisir(p)}>
                    <span className="pc-passage-libelle">
                      <RichText text={p.libelle} />
                      {marque && (
                        <>
                          {' '}
                          <span className="pc-pastille-marque">pas encore compris</span>
                        </>
                      )}
                    </span>
                    <span className="pc-choix-fleche" aria-hidden="true">
                      ›
                    </span>
                  </button>
                  {marque && (
                    <button
                      type="button"
                      className="pc-passage-retirer"
                      aria-label={`C’est bon pour celui-ci : ${texteBrut(p.libelle)}`}
                      onClick={() => {
                        retirer(p)
                        setAnnonce(`${texteBrut(p.libelle)} : retiré des passages pas encore compris.`)
                        // Le bouton disparaît : le focus revient au passage lui-même.
                        requestAnimationFrame(() => liste.current?.querySelector<HTMLElement>(`[data-passage="${p.i}:${p.k}"]`)?.focus())
                      }}
                    >
                      <span aria-hidden="true">✓</span> C’est bon pour celui-ci
                    </button>
                  )}
                </li>
              )
            })}
          </ul>
        </div>
      ))}
      </div>
    </>
  )
}

/** Vidéo d'un passage : chargée seulement quand l'élève la demande. */
function PassageVideo({ bloc }: { bloc: { title: string; youtubeId?: string } }) {
  const [voir, setVoir] = useState(false)
  if (!bloc.youtubeId) return <p className="pc-texte">Vidéo à venir : {bloc.title}</p>
  return voir ? (
    <LecteurVideo bloc={{ kind: 'video', title: bloc.title, youtubeId: bloc.youtubeId }} />
  ) : (
    <button type="button" className="pc-bouton-contour" onClick={() => setVoir(true)}>
      <span aria-hidden="true">▶</span> Regarder la vidéo « {bloc.title} »
    </button>
  )
}

/** Le passage montré : exemple / démonstration refaits pas à pas ; sinon le bloc seul et ce qui aide à le comprendre. */
function AidePassage({
  titreId,
  titre,
  chapter,
  section,
  passage,
  montre,
  voix,
}: {
  titreId: string
  titre: React.RefObject<HTMLHeadingElement | null>
  chapter: ChapterContent
  section: ChapterSection
  passage: IdPassage | null
  montre: PassagePoint | null
  voix: boolean
}) {
  const blocRef = useRef<HTMLDivElement>(null)
  const source = useId()
  const lecture = useLecture()
  const lit = !!lecture && lecture.source === source
  const bloc = passage ? blocDuPassage(section, passage) : null
  const mots = useMemo(() => (passage ? motsDuPassage(chapter.lexique, section, passage) : []), [chapter.lexique, section, passage])
  const prerequis = useMemo(() => (passage ? prerequisDuPassage(chapter, section, passage) : []), [chapter, section, passage])
  if (!montre || (!bloc && montre.genre !== 'essentiel')) {
    return (
      <>
        <h2 id={titreId} ref={titre} tabIndex={-1} className="pc-titre">
          L’essentiel de ce point
        </h2>
        <p className="pc-texte">Ce passage n’existe plus dans le cours. Relis l’essentiel, une phrase à la fois.</p>
        {section.essentiel && section.essentiel.length > 0 && <Essentiel phrases={section.essentiel} />}
      </>
    )
  }
  if (bloc && (bloc.kind === 'exemple' || bloc.kind === 'exempleLibre')) {
    const demo = montre.genre === 'demo'
    return (
      <>
        <h2 id={titreId} ref={titre} tabIndex={-1} className="pc-titre">
          {demo ? 'On refait la démonstration ensemble' : 'On refait cet exemple ensemble'}
        </h2>
        <p className="pc-texte">Une étape à la fois : touche « Montrer l’étape suivante » quand tu as compris la précédente.</p>
        <section className="pc-exemple" aria-label={texteBrut(montre.libelle)}>
          <p className="pc-exemple-titre">
            <RichText text={montre.libelle} />
          </p>
          {bloc.kind === 'exemple' ? <ExemplePasAPas bloc={bloc} /> : <ExempleLibrePasAPas bloc={bloc} />}
        </section>
      </>
    )
  }
  return (
    <>
      <h2 id={titreId} ref={titre} tabIndex={-1} className="pc-titre">
        Le passage que tu as montré
      </h2>
      <p className="pc-passage-nom">
        <RichText text={montre.libelle} />
      </p>
      <div className="pc-passage-bloc" ref={blocRef}>
        {montre.genre === 'essentiel' ? (
          <Essentiel phrases={section.essentiel ?? []} />
        ) : bloc?.kind === 'video' ? (
          <PassageVideo bloc={bloc} />
        ) : bloc ? (
          <BlockRenderer block={bloc} />
        ) : null}
      </div>
      {voix && bloc?.kind !== 'video' && (
        <button
          type="button"
          className="pc-ecouter-passage"
          aria-pressed={lit}
          onClick={() => (lit ? arreter() : lire(phrasesDe(blocRef.current), { source, titre: 'Le passage', zone: blocRef.current ?? undefined }))}
        >
          <IconeHautParleur taille={18} /> {lit ? 'Arrêter' : 'Écouter ce passage'}
        </button>
      )}
      {mots.length > 0 && (
        <>
          <h3 className="pc-sous-titre">Les mots du cours de ce passage</h3>
          <ListeMots mots={mots} />
        </>
      )}
      {prerequis.length > 0 && (
        <>
          <h3 className="pc-sous-titre">Ce passage suppose que tu connais…</h3>
          <ul className="pc-avant">
            {prerequis.map((p) => (
              <CarteAvant key={p.href} ou={p.ou} nom={p.nom} rappel={p.rappel} href={p.href} point={p.point} />
            ))}
          </ul>
        </>
      )}
      {montre.genre !== 'essentiel' && section.essentiel && section.essentiel.length > 0 && (
        <>
          <h3 className="pc-sous-titre">Pour le replacer dans le point</h3>
          <Essentiel phrases={section.essentiel} />
        </>
      )}
    </>
  )
}

/**
 * « Touche le passage dans la page » : le panneau est fermé (la page redevient utilisable), les repères posés par
 * `ContenuEtape` / `ColonneDroite` / « L'essentiel » (`designationPassage.ts`) deviennent des cibles — contour au survol
 * et au focus, `tabindex="0"`, `role="button"`, nom « Choisir ce passage : … ». Un clic, un toucher, Entrée ou Espace sur
 * une cible la choisit (elle s'entoure, puis le panneau revient sur ce passage) ; ailleurs dans la page, un clic ne fait
 * rien (pas de navigation par mégarde) ; Échap ou « Annuler » : retour à la liste. Tout est retiré à la fin.
 */
function CalqueDesignation({ section, passages, marques, finir }: { section: ChapterSection; passages: PassagePoint[]; marques: IdPassage[]; finir: (id: IdPassage | null) => void }) {
  const [choisi, setChoisi] = useState<PassagePoint | null>(null)
  const finirRef = useRef(finir)
  finirRef.current = finir
  // Passages déjà gardés « pas encore compris » : entourés en rose, et dits (on peut en toucher un autre).
  const dejaMarques = useMemo(() => new Set(marques.map((p) => p.i)), [marques])

  useEffect(() => {
    const parRang = new Map(passages.map((p) => [p.i, p]))
    const cibles: { el: HTMLElement; tab: string | null; role: string | null; label: string | null }[] = []
    const groupes = new Map<number, HTMLElement[]>()
    let fini = false
    let essais = 0
    let attente = 0

    const ajouter = (i: number, el: Element) => {
      const p = parRang.get(i)
      if (!p || !(el instanceof HTMLElement) || el.getClientRects().length === 0 || el.hasAttribute('data-pc-cible')) return
      cibles.push({ el, tab: el.getAttribute('tabindex'), role: el.getAttribute('role'), label: el.getAttribute('aria-label') })
      el.setAttribute('data-pc-cible', String(i))
      if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '0')
      el.setAttribute('role', 'button')
      el.setAttribute('aria-label', `Choisir ce passage : ${texteBrut(p.libelle)}${dejaMarques.has(i) ? ' (déjà marqué pas encore compris)' : ''}`)
      if (dejaMarques.has(i)) el.setAttribute('data-pc-marque', '')
      groupes.set(i, [...(groupes.get(i) ?? []), el])
    }
    const scanner = () => {
      for (const el of document.querySelectorAll<HTMLElement>('[data-pc-bloc]')) ajouter(Number(el.dataset.pcBloc), el)
      for (const m of document.querySelectorAll<HTMLElement>('[data-pc-repere]')) {
        const i = Number(m.dataset.pcRepere)
        for (let s = m.nextElementSibling; s && !s.matches('[data-pc-repere], [data-pc-bloc], .etape-annexes, .en-tiroir'); s = s.nextElementSibling) ajouter(i, s)
      }
    }
    const nettoyer = () => {
      for (const { el, tab, role, label } of cibles) {
        el.removeAttribute('data-pc-cible')
        el.removeAttribute('data-pc-marque')
        if (tab === null) el.removeAttribute('tabindex')
        else el.setAttribute('tabindex', tab)
        if (role === null) el.removeAttribute('role')
        else el.setAttribute('role', role)
        if (label === null) el.removeAttribute('aria-label')
        else el.setAttribute('aria-label', label)
      }
      cibles.length = 0
    }
    const demarrer = () => {
      scanner()
      if (cibles.length === 0 && essais++ < 20) {
        attente = requestAnimationFrame(demarrer)
        return
      }
      // Haut du point amené à l'écran ; focus clavier sur le premier passage (pas au doigt : il paraîtrait déjà choisi).
      const premier = [...groupes.entries()].sort((a, b) => passages.findIndex((p) => p.i === a[0]) - passages.findIndex((p) => p.i === b[0]))[0]?.[1][0]
      const article = document.getElementById(section.id)
      ;(article ?? premier)?.scrollIntoView({ block: 'start', behavior: animationsReduites() ? 'auto' : 'smooth' })
      if (!window.matchMedia?.('(pointer: coarse)').matches) premier?.focus({ preventScroll: true })
    }
    const choisir = (i: number) => {
      if (fini) return
      const p = parRang.get(i)
      if (!p) return
      fini = true
      const els = groupes.get(i) ?? []
      nettoyer()
      for (const el of els) el.setAttribute('data-pc-choisi', '')
      els[0]?.scrollIntoView({ block: 'center', behavior: animationsReduites() ? 'auto' : 'smooth' })
      setChoisi(p)
      window.setTimeout(() => finirRef.current({ i: p.i, k: p.k }), animationsReduites() ? 250 : 700)
    }
    const dansBarre = (t: EventTarget | null) => t instanceof Element && !!t.closest('.pc-designation')
    const cibleDe = (t: EventTarget | null) => (t instanceof Element ? t.closest<HTMLElement>('[data-pc-cible]') : null)
    const surClic = (e: MouseEvent) => {
      if (dansBarre(e.target)) return
      e.preventDefault()
      e.stopPropagation()
      const c = cibleDe(e.target)
      if (c) choisir(Number(c.dataset.pcCible))
    }
    const surTouche = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        e.stopPropagation()
        if (!fini) {
          fini = true
          nettoyer()
          finirRef.current(null)
        }
        return
      }
      if ((e.key === 'Enter' || e.key === ' ') && !dansBarre(e.target)) {
        const c = cibleDe(e.target)
        if (c) {
          e.preventDefault()
          e.stopPropagation()
          choisir(Number(c.dataset.pcCible))
        }
      }
    }
    document.addEventListener('click', surClic, true)
    document.addEventListener('keydown', surTouche, true)
    attente = requestAnimationFrame(demarrer)
    return () => {
      cancelAnimationFrame(attente)
      document.removeEventListener('click', surClic, true)
      document.removeEventListener('keydown', surTouche, true)
      nettoyer()
    }
  }, [passages, section.id, dejaMarques])

  return createPortal(
    <div className="pc-designation no-export" role="region" aria-label="Choisir un passage">
      <div className="pc-designation-texte" aria-live="polite">
        {choisi ? (
          <>
            <p className="pc-designation-titre">Passage choisi</p>
            <p className="pc-designation-sous">
              <RichText text={choisi.libelle} />
            </p>
          </>
        ) : (
          <>
            <p className="pc-designation-titre">Touche le passage dans la page</p>
            <p className="pc-designation-sous">
              Les passages du {pointDe(section)} sont entourés{dejaMarques.size > 0 ? ' ; en rose : déjà marqués « pas encore compris »' : ''}.
            </p>
          </>
        )}
      </div>
      {!choisi && (
        <button type="button" className="pc-designation-annuler" onClick={() => finir(null)}>
          Annuler
        </button>
      )}
    </div>,
    document.body,
  )
}

function MiniParcours({
  titreId,
  titre,
  section,
  exemple,
  generateur,
  etape,
  allerA,
}: {
  titreId: string
  titre: React.RefObject<HTMLHeadingElement | null>
  section: ChapterSection
  exemple: ReturnType<typeof exempleDuPoint>
  generateur: CarteEntrainement | null
  etape: number
  allerA: (n: number) => void
}) {
  const phrases = section.enTroisPhrases && section.enTroisPhrases.length > 0 ? section.enTroisPhrases : (section.essentiel ?? [])
  const etapes = [
    { id: 'phrases', nom: section.enTroisPhrases?.length ? `L’essentiel en ${section.enTroisPhrases.length} phrases` : 'L’essentiel' },
    ...(exemple ? [{ id: 'exemple', nom: 'L’exemple guidé' }] : []),
    ...(generateur ? [{ id: 'exercice', nom: 'Un exercice facile' }] : []),
  ]
  const n = Math.min(etape, etapes.length - 1)
  const courante = etapes[n]
  const suivante = etapes[n + 1]
  const titreExemple = exemple ? (exemple.kind === 'exemple' ? `Exemple résolu${exemple.badge ? ` : ${exemple.badge}` : ''}` : (exemple.label ?? 'Exemple résolu')) : ''
  return (
    <>
      <div className="pc-progression" aria-hidden="true">
        {etapes.map((e, i) => (
          <span key={e.id} className={i <= n ? 'fait' : ''} />
        ))}
      </div>
      <p className="pc-etape-sur">
        {n + 1} sur {etapes.length} · {courante.nom}
      </p>
      <h2 id={titreId} ref={titre} tabIndex={-1} className="sr-only">
        On reprend tout, étape {n + 1} sur {etapes.length} : {courante.nom}
      </h2>
      {courante.id === 'phrases' &&
        (phrases.length > 0 ? (
          <ol className="pc-phrases">
            {phrases.map((t, i) => (
              <li key={i}>
                <span className="pc-phrase-num" aria-hidden="true">
                  {i + 1}
                </span>
                <span>
                  <RichText text={t} />
                </span>
              </li>
            ))}
          </ol>
        ) : (
          <p className="pc-texte">Relis le point dans le cours, une phrase à la fois.</p>
        ))}
      {courante.id === 'exemple' && exemple && (
        <>
          <p className="pc-texte">Une étape à la fois : touche « Montrer l’étape suivante » quand tu as compris la précédente.</p>
          <section className="pc-exemple" aria-label={titreExemple}>
            <p className="pc-exemple-titre">{titreExemple}</p>
            {exemple.kind === 'exemple' ? <ExemplePasAPas bloc={exemple} /> : <ExempleLibrePasAPas bloc={exemple} />}
          </section>
        </>
      )}
      {courante.id === 'exercice' && generateur && (
        <>
          <p className="pc-texte">Essaie maintenant un exercice de ce point. Il s’ouvre dans un nouvel onglet : ce panneau t’attend ici.</p>
          <LienGenerateur carte={generateur} className="pc-exercice" nouvelOnglet>
            <span className="pc-exercice-texte">
              <span className="pc-exercice-nom">{generateur.title}</span>
              <code>{generateur.generatorId}</code>
            </span>
            <span aria-hidden="true">↗</span>
          </LienGenerateur>
        </>
      )}
      {suivante && (
        <button type="button" className="pc-bouton-plein" onClick={() => allerA(n + 1)}>
          {n + 2}. {suivante.nom} <span aria-hidden="true">›</span>
        </button>
      )}
      {n === 0 && etapes.length === 3 && generateur && (
        <p className="pc-note">
          Puis 3&nbsp;: un exercice facile de <b>{generateur.generatorId}</b>, avec la même question à la fin.
        </p>
      )}
    </>
  )
}

function Garde({
  titreId,
  titre,
  cle,
  chapter,
  section,
  reponse,
  etat,
  onFini,
  autrePassage,
}: {
  titreId: string
  titre: React.RefObject<HTMLHeadingElement | null>
  cle: string
  chapter: ChapterContent
  section: ChapterSection
  reponse: ReponseCoince | undefined
  /** État gardé sur l'appareil (relu à chaque changement) : passages marqués du point, envois déjà faits. */
  etat: EtatPasCompris
  onFini: () => void
  /** « Montrer un autre passage » (après « Montre-moi… ») : retour à la liste des passages. */
  autrePassage?: () => void
}) {
  const [question, setQuestion] = useState(() => lirePasCompris().p[cle]?.q ?? '')
  const champ = useId()
  // Option du professeur (planche 5) : seulement si un code de classe est gardé ET que la page de classe gardée dit
  // que le professeur reçoit les « pas encore compris ».
  const code = useMemo(() => lireCodeGarde(), [])
  const option = useMemo(() => (code ? !!lirePageGardee(code)?.page.pasCompris : false), [code])
  // Passages gardés du point, dans l'ordre de la page (01/12/2026 : plusieurs passages par point).
  const marques = passagesDe(section, etat.p[cle]?.b)
  // Où en est l'envoi : `jamais`, `sans-lot` (signalé avant 0017 : « Déjà signalé »), `nouveaux` (« Prévenir aussi… »),
  // `a-jour`.
  const mode = etatEnvoi(etat, cle)
  const nouveaux = passagesDe(section, passagesNonEnvoyes(etat, cle))
  const questionDejaPartie = !!etat.l?.[cle]?.q
  const [envoi, setEnvoi] = useState<'repos' | 'envoi' | 'erreur'>('repos')
  const [fait, setFait] = useState<{ aussi: boolean; n: number; question: 'oui' | 'perdue' | null } | null>(null)
  // 0016 (décision du professeur du 01/12/2026) : « Joindre ma question », JAMAIS cochée d'office ; 200 caractères au
  // plus une fois nettoyée (compteur ; au-delà, message et envoi refusé — la frappe n'est jamais bornée). Une question par
  // point et par appareil : partie une fois, la case ne revient plus.
  const [joindre, setJoindre] = useState(false)
  const [refus, setRefus] = useState<'vide' | 'trop-longue' | null>(null)
  const zone = useRef<HTMLTextAreaElement>(null)
  const compteurId = useId()
  const refusId = useId()
  const verifiee = questionAEnvoyer(question)
  const formulaire = mode === 'jamais' || mode === 'nouveaux'
  const peutJoindre = formulaire && !questionDejaPartie
  const avecQuestion = peutJoindre && joindre
  const tropLongue = avecQuestion && verifiee.etat === 'trop-longue'

  async function prevenir() {
    if (!code || envoi === 'envoi' || !formulaire) return
    if (avecQuestion && verifiee.etat !== 'ok') {
      setRefus(verifiee.etat)
      zone.current?.focus()
      return
    }
    setRefus(null)
    setEnvoi('envoi')
    try {
      const { chargerSupabase } = await import('../../lib/supabase')
      const { signalerPasComprisLot } = await import('../../lib/pageClasseDonnees')
      const client = await chargerSupabase()
      if (!client) {
        setEnvoi('erreur')
        return
      }
      const aussi = mode === 'nouveaux'
      const q = avecQuestion && verifiee.etat === 'ok' ? verifiee.texte : null
      // Lot : celui déjà utilisé pour CE point sur cet appareil, sinon un nouveau (jamais celui d'un autre point).
      const lot = lotDuPoint(cle)
      const r = await signalerPasComprisLot(client, {
        code,
        chapitre: `${chapter.levelSlug}/${chapter.slug}`,
        section: section.id,
        reponse: reponse ?? lirePasCompris().p[cle]?.r ?? null,
        passages: (aussi ? nouveaux : marques).map((p) => ({ i: p.i, k: p.k })),
        question: q,
        lot,
      })
      if (!r.envoye) {
        setEnvoi('erreur')
        return
      }
      if (r.lot) noterEnvoi(cle, lot, r.passages, r.question)
      else noterSignale(cle)
      setFait({ aussi, n: r.passages.length, question: q ? (r.question ? 'oui' : r.questionPerdue ? 'perdue' : null) : null })
      setJoindre(false)
      setEnvoi('repos')
    } catch {
      setEnvoi('erreur')
    }
  }

  const libelleBouton =
    envoi === 'envoi'
      ? 'Envoi…'
      : mode === 'nouveaux'
        ? `Prévenir aussi pour ${nouveaux.length > 1 ? `ces ${nouveaux.length} passages` : 'ce passage'}${avecQuestion ? ' et envoyer ma question' : ''}`
        : avecQuestion
          ? 'Prévenir et envoyer ma question, sans mon nom'
          : 'Prévenir sans mon nom'

  return (
    <>
      <h2 id={titreId} ref={titre} tabIndex={-1} className="pc-titre">
        Ce n’est pas grave. On le garde pour plus tard.
      </h2>
      <div className="pc-garde">
        <p className="pc-garde-titre">Ce qui se passe</p>
        <ul>
          <li>
            Le {pointDe(section)} est marqué <b>« pas encore compris »</b>
            {marques.length === 1 ? (
              <>
                {' '}
                — passage&nbsp;: <RichText text={marques[0].libelle} />.
              </>
            ) : marques.length > 1 ? (
              <>
                {' '}— {marques.length} passages&nbsp;:
                <ul className="pc-garde-passages">
                  {marques.map((p) => (
                    <li key={cleIdPassage(p)}>
                      <RichText text={p.libelle} />
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              '.'
            )}
          </li>
          <li>Ton plan de révision lui donnera plus de temps.</li>
          <li>Tu pourras réessayer les aides quand tu veux, depuis « Ma progression ».</li>
        </ul>
      </div>
      {autrePassage && (
        <button type="button" className="pc-bouton-contour pc-autre-passage" onClick={autrePassage}>
          <span aria-hidden="true">👉</span> Montrer un autre passage
        </button>
      )}
      <label className="pc-question-label" htmlFor={champ}>
        <b>Ta question pour ton professeur</b> (si tu veux)
      </label>
      <textarea
        id={champ}
        ref={zone}
        className="pc-question"
        rows={3}
        value={question}
        aria-describedby={avecQuestion ? compteurId : undefined}
        aria-invalid={tropLongue || undefined}
        onChange={(e) => {
          setQuestion(e.target.value)
          noterQuestion(cle, e.target.value)
          if (refus) setRefus(null)
        }}
      />
      {option && avecQuestion && (
        <p id={compteurId} className={`pc-compteur${tropLongue ? ' trop' : ''}`} aria-live="polite">
          {verifiee.n} / {QUESTION_ENVOI_MAX}
          {tropLongue && <> — trop longue&nbsp;: raccourcis-la pour pouvoir l’envoyer.</>}
        </p>
      )}
      <p className="pc-note">
        <span aria-hidden="true">🔒</span>{' '}
        {fait?.question === 'oui' || questionDejaPartie
          ? 'Gardée aussi sur cet appareil.'
          : avecQuestion
            ? 'Gardée sur cet appareil. Elle partira aussi chez ton professeur, sans ton nom, avec le bouton plus bas.'
            : 'Gardée sur cet appareil. Montre-la à ton professeur en classe.'}
      </p>
      {option && (
        <div className="pc-prevenir">
          <p className="pc-prevenir-titre">Prévenir ton professeur&nbsp;?</p>
          {fait && (
            <p className="pc-prevenir-fait" role="status">
              <span aria-hidden="true">✓</span>{' '}
              {fait.aussi
                ? `C’est envoyé aussi pour ${fait.n > 1 ? `ces ${fait.n} passages` : 'ce passage'}, sans ton nom.`
                : fait.question === 'oui'
                  ? 'Ta question est envoyée, sans ton nom.'
                  : 'C’est envoyé, sans ton nom.'}
              {fait.question === 'perdue' && <span className="pc-prevenir-perdue"> Ta question n’a pas pu partir&nbsp;: montre-la à ton professeur en classe.</span>}
            </p>
          )}
          {mode === 'jamais' && (
            <p className="pc-prevenir-texte">
              Il saura qu’un élève de ta classe n’a pas compris le {pointDe(section)}
              {marques.length === 1 ? ', et quel passage' : marques.length > 1 ? `, et quels passages (${marques.length})` : ''}. <b>{avecQuestion ? 'Sans ton nom.' : 'Sans ton nom, sans ta question.'}</b>
            </p>
          )}
          {mode === 'nouveaux' && (
            <>
              <p className="pc-prevenir-texte">
                {fait ? 'Il reste' : 'Tu as déjà prévenu ton professeur pour ce point. Depuis, tu as marqué'} {nouveaux.length > 1 ? `${nouveaux.length} autres passages` : 'un autre passage'}&nbsp;:
              </p>
              <ul className="pc-prevenir-nouveaux">
                {nouveaux.map((p) => (
                  <li key={cleIdPassage(p)}>
                    <RichText text={p.libelle} />
                  </li>
                ))}
              </ul>
              <p className="pc-prevenir-texte">
                Tu comptes toujours pour <b>un seul élève</b> chez ton professeur. <b>Sans ton nom.</b>
              </p>
            </>
          )}
          {formulaire ? (
            <>
              {peutJoindre && (
                <>
                  <p className="pc-avertissement">
                    <span aria-hidden="true">⚠️</span> N’écris pas ton nom ni celui d’un camarade. Ton professeur lira ta question sans savoir qui l’a écrite.
                  </p>
                  <label className="pc-joindre">
                    <input
                      type="checkbox"
                      checked={joindre}
                      onChange={(e) => {
                        setJoindre(e.target.checked)
                        setRefus(null)
                      }}
                    />
                    <span>Joindre ma question</span>
                  </label>
                </>
              )}
              <button type="button" className="pc-prevenir-bouton" disabled={envoi === 'envoi'} aria-describedby={refus ? refusId : undefined} onClick={() => void prevenir()}>
                {libelleBouton}
              </button>
              {refus && (
                <p id={refusId} className="pc-prevenir-erreur" role="alert">
                  {refus === 'vide'
                    ? 'Écris d’abord ta question dans le champ « Ta question pour ton professeur », ou décoche « Joindre ma question ».'
                    : `Pas envoyé : ta question a ${verifiee.n} caractères, ${QUESTION_ENVOI_MAX} au plus. Raccourcis-la, puis réessaie.`}
                </p>
              )}
              {envoi === 'erreur' && (
                <p className="pc-prevenir-erreur" role="alert">
                  Pas envoyé : vérifie ta connexion, puis réessaie.
                </p>
              )}
            </>
          ) : (
            !fait && (
              <button type="button" className="pc-prevenir-bouton" disabled>
                Déjà signalé
              </button>
            )
          )}
        </div>
      )}
      <button
        type="button"
        className="pc-bouton-plein"
        onClick={() => {
          noterQuestion(cle, question)
          onFini()
        }}
      >
        C’est noté
      </button>
    </>
  )
}
