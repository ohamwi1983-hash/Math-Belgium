import { useEffect, useId, useMemo, useRef, useState } from 'react'
import type { ChapterContent, ChapterSection, MotDuCours } from '../../content/types'
import { ModeLiensChapitre, RichText } from '../Math'
import { SansMotsDuCours } from '../motsDuCoursContexte'
import { Essentiel, ExempleLibrePasAPas, ExemplePasAPas } from './ContenuEtape'
import { LienGenerateur, type CarteEntrainement } from './FinEtape'
import { exempleDuPoint } from '../../lib/exempleJeBloque'
import { phrasesRappel, pointsDAvant, resoudreUtilise } from '../../lib/prerequisChapitre'
import { titreCourt } from '../../lib/parcoursChapitre'
import { clePoint, lirePasCompris, marquerPasCompris, noterQuestion, noterSignale, type ReponseCoince } from '../../lib/pasCompris'
import { lireCodeGarde, lirePageGardee } from '../../lib/pageClasse'
import { arreter, lire, useLecture } from '../../lib/voixLecture'
import { phrasesDe } from '../../lib/phrasesPage'
import { IconeHautParleur, useVoixPossible } from '../lecture/BoutonEcouter'
import './pasCompris.css'

/**
 * « Je n'ai pas compris ce point » (décision du professeur du 29/11/2026, planches 2 à 5) : `<dialog>` modal ouvert par
 * `showModal()` (focus piégé, Échap, clic sur le voile, focus rendu) — feuille du bas sur téléphone, panneau de 560 px à
 * droite dès 900 px (comme « Je bloque »). Écrans :
 * - « Qu'est-ce qui coince ? » : quatre réponses toutes faites ;
 * - les quatre aides (planche 3) : mots du cours du point (à défaut « L'essentiel »), exemple guidé (même choix que
 *   « Je bloque »), ce que le point suppose (prérequis `utilise` + points d'avant du chapitre, rappel, « Revoir le
 *   point n ↗ » dans un nouvel onglet), mini-parcours en 3 étapes (`enTroisPhrases` sinon « L'essentiel », exemple
 *   guidé, un exercice du premier générateur) ; « ‹ Retour » aux quatre choix, « Fermer », « Écouter » ;
 * - toujours « Ça va mieux ? » : Oui → point compris + un exercice proposé ; Pas encore → « On le garde pour plus
 *   tard » (point gardé « pas encore compris », question libre gardée SUR L'APPAREIL, et, seulement si le professeur a
 *   activé l'option pour la classe dont le code est gardé, « Prévenir sans mon nom »).
 * Rien n'est envoyé, sauf ce dernier bouton explicite.
 */

type Vue = 'choix' | ReponseCoince | 'mieux' | 'garde'

const CHOIX: { id: ReponseCoince; icone: string; titre: string }[] = [
  { id: 'mot', icone: '🔤', titre: 'Un mot que je ne comprends pas' },
  { id: 'exemple', icone: '🧮', titre: 'L’exemple : je ne vois pas d’où vient le calcul' },
  { id: 'avant', icone: '🧱', titre: 'Il me manque quelque chose d’avant' },
  { id: 'sais-pas', icone: '🤷', titre: 'Je ne sais pas dire quoi' },
]

const MOTS_VISIBLES = 5

export default function PanneauPasCompris({
  ouvert,
  fermer,
  chapter,
  section,
  onCompris,
}: {
  ouvert: boolean
  fermer: () => void
  chapter: ChapterContent
  section: ChapterSection
  /** « Oui, c'est clair » : même effet que « J'ai compris ». */
  onCompris: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const corps = useRef<HTMLDivElement>(null)
  const titre = useRef<HTMLHeadingElement>(null)
  const titreId = useId()
  const source = useId()
  const [vue, setVue] = useState<Vue>('choix')
  const [reponse, setReponse] = useState<ReponseCoince | undefined>(undefined)
  const [etapeParcours, setEtapeParcours] = useState(0)
  const cle = clePoint(chapter.levelSlug, chapter.slug, section.id)
  const voix = useVoixPossible()
  const lecture = useLecture()
  const lit = !!lecture && lecture.source === source

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (ouvert && !d.open) {
      setVue('choix')
      setEtapeParcours(0)
      try {
        d.showModal()
      } catch {
        d.setAttribute('open', '')
      }
    } else if (!ouvert && d.open) d.close()
  }, [ouvert])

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
  }, [vue, etapeParcours])

  const mots = useMemo(() => (chapter.lexique ?? []).filter((m) => m.etape === section.id), [chapter.lexique, section.id])
  const exemple = useMemo(() => exempleDuPoint(section), [section])
  const generateur = useMemo(() => section.blocks.find((b): b is CarteEntrainement => b.kind === 'entrainement') ?? null, [section])
  const avantChapitre = useMemo(() => pointsDAvant(chapter, section), [chapter, section])
  const autresChapitres = useMemo(
    () => resoudreUtilise(section.utilise).filter((p) => !(p.cible.chapitre.levelSlug === chapter.levelSlug && p.cible.chapitre.slug === chapter.slug)),
    [section.utilise, chapter.levelSlug, chapter.slug],
  )

  function choisir(r: ReponseCoince) {
    setReponse(r)
    setEtapeParcours(0)
    setVue(r)
  }

  function fermerPanneau() {
    ref.current?.close()
  }

  const enAide = vue === 'mot' || vue === 'exemple' || vue === 'avant' || vue === 'sais-pas'
  const kicker = `Point ${section.number} · ${titreCourt(section)}`

  return (
    <dialog
      ref={ref}
      className="pc-panneau no-export"
      aria-labelledby={titreId}
      onClose={() => {
        if (lit) arreter()
        fermer()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) ref.current?.close()
      }}
    >
      {ouvert && (
        <SansMotsDuCours>
          <ModeLiensChapitre.Provider value="nouvel-onglet">
            <div className="pc-contenu">
              <div className="pc-entete">
                {enAide ? (
                  <button type="button" className="pc-retour" onClick={() => setVue('choix')}>
                    <span aria-hidden="true">‹</span> Retour
                  </button>
                ) : (
                  <p className="pc-kicker">{vue === 'garde' ? `Point ${section.number}` : kicker}</p>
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
                              <span className="pc-choix-sous">{sousTitre(c.id, mots, !!exemple)}</span>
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
                  <>
                    <h2 id={titreId} ref={titre} tabIndex={-1} className="pc-titre">
                      On refait l’exemple ensemble
                    </h2>
                    <AideExemple exemple={exemple} section={section} />
                  </>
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
                            <li key={s.id} className="pc-avant-carte">
                              <p className="pc-avant-ou">Ce chapitre · point {s.number}</p>
                              <p className="pc-avant-nom">{titreCourt(s)}</p>
                              {(s.essentiel ?? []).map((t, i) => (
                                <p key={i} className="pc-avant-rappel">
                                  <RichText text={t} />
                                </p>
                              ))}
                              <a className="pc-avant-revoir" href={`/${chapter.levelSlug}/${chapter.slug}#${s.id}`} target="_blank" rel="noopener">
                                Revoir le point {s.number} <span aria-hidden="true">↗</span>
                                <span className="sr-only"> (nouvel onglet)</span>
                              </a>
                            </li>
                          ))}
                          {autresChapitres.map((p) => (
                            <li key={p.entree.cible} className="pc-avant-carte">
                              <p className="pc-avant-ou">{`« ${p.cible.chapitre.title} » · point ${p.cible.numero}`}</p>
                              <p className="pc-avant-nom">{p.cible.titreEtape}</p>
                              {phrasesRappel(p).map((t, i) => (
                                <p key={i} className="pc-avant-rappel">
                                  <RichText text={t} />
                                </p>
                              ))}
                              <a className="pc-avant-revoir" href={p.cible.href} target="_blank" rel="noopener">
                                Revoir le point {p.cible.numero} <span aria-hidden="true">↗</span>
                                <span className="sr-only"> (nouvel onglet)</span>
                              </a>
                            </li>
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
                      Super&nbsp;! Le point {section.number} est compris.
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

                {vue === 'garde' && <Garde titreId={titreId} titre={titre} cle={cle} chapter={chapter} section={section} reponse={reponse} onFini={fermerPanneau} />}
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
                        marquerPasCompris(cle, reponse)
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
        </SansMotsDuCours>
      )}
    </dialog>
  )
}

function sousTitre(id: ReponseCoince, mots: MotDuCours[], aUnExemple: boolean): string {
  switch (id) {
    case 'mot':
      return mots.length > 0 ? `${mots.slice(0, 3).map((m) => `« ${m.mot} »`).join(', ')}${mots.length > 3 ? '…' : ''}` : 'Un mot du cours qui bloque ta lecture'
    case 'exemple':
      return aUnExemple ? 'On le refait ensemble, une étape à la fois' : 'On relit ensemble l’essentiel du point'
    case 'avant':
      return 'Ce que ce point suppose déjà connu'
    case 'sais-pas':
      return 'On reprend tout en 3 petites étapes'
  }
}

function AideMots({ titreId, titre, mots, section }: { titreId: string; titre: React.RefObject<HTMLHeadingElement | null>; mots: MotDuCours[]; section: ChapterSection }) {
  const [ouverts, setOuverts] = useState<Set<string>>(() => new Set(mots.slice(0, 1).map((m) => m.mot)))
  const [tous, setTous] = useState(false)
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
  const visibles = tous ? mots : mots.slice(0, MOTS_VISIBLES)
  return (
    <>
      <h2 id={titreId} ref={titre} tabIndex={-1} className="pc-titre">
        Les mots du cours de ce point
      </h2>
      <p className="pc-texte">Touche un mot pour voir ce qu’il veut dire.</p>
      <ul className="pc-mots">
        {visibles.map((m) => {
          const ouvert = ouverts.has(m.mot)
          const id = `pc-mot-${m.mot.replace(/[^a-z0-9]+/gi, '-')}`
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

function AideExemple({ exemple, section }: { exemple: ReturnType<typeof exempleDuPoint>; section: ChapterSection }) {
  if (!exemple) {
    return (
      <>
        <p className="pc-texte">Ce point n’a pas d’exemple résolu. Relis l’essentiel, une phrase à la fois.</p>
        {section.essentiel && section.essentiel.length > 0 && <Essentiel phrases={section.essentiel} />}
      </>
    )
  }
  const titreExemple = exemple.kind === 'exemple' ? `Exemple résolu${exemple.badge ? ` : ${exemple.badge}` : ''}` : (exemple.label ?? 'Exemple résolu')
  return (
    <>
      <p className="pc-texte">Une étape à la fois : touche « Montrer l’étape suivante » quand tu as compris la précédente.</p>
      <section className="pc-exemple" aria-label={titreExemple}>
        <p className="pc-exemple-titre">{titreExemple}</p>
        {exemple.kind === 'exemple' ? <ExemplePasAPas bloc={exemple} /> : <ExempleLibrePasAPas bloc={exemple} />}
      </section>
    </>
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
      {courante.id === 'exemple' && <AideExemple exemple={exemple} section={section} />}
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
  onFini,
}: {
  titreId: string
  titre: React.RefObject<HTMLHeadingElement | null>
  cle: string
  chapter: ChapterContent
  section: ChapterSection
  reponse: ReponseCoince | undefined
  onFini: () => void
}) {
  const [question, setQuestion] = useState(() => lirePasCompris().p[cle]?.q ?? '')
  const champ = useId()
  // Option du professeur (planche 5) : seulement si un code de classe est gardé ET que la page de classe gardée dit
  // que le professeur reçoit les « pas encore compris ».
  const code = useMemo(() => lireCodeGarde(), [])
  const option = useMemo(() => (code ? !!lirePageGardee(code)?.page.pasCompris : false), [code])
  const [signale, setSignale] = useState<'non' | 'envoi' | 'envoye' | 'deja' | 'erreur'>(() => (lirePasCompris().s.includes(cle) ? 'deja' : 'non'))

  async function prevenir() {
    if (!code || signale === 'envoi' || signale === 'envoye' || signale === 'deja') return
    setSignale('envoi')
    try {
      const { chargerSupabase } = await import('../../lib/supabase')
      const { signalerPasCompris } = await import('../../lib/pageClasseDonnees')
      const client = await chargerSupabase()
      const ok = client ? await signalerPasCompris(client, code, `${chapter.levelSlug}/${chapter.slug}`, section.id, reponse ?? null) : false
      if (ok) {
        noterSignale(cle)
        setSignale('envoye')
      } else setSignale('erreur')
    } catch {
      setSignale('erreur')
    }
  }

  return (
    <>
      <h2 id={titreId} ref={titre} tabIndex={-1} className="pc-titre">
        Ce n’est pas grave. On le garde pour plus tard.
      </h2>
      <div className="pc-garde">
        <p className="pc-garde-titre">Ce qui se passe</p>
        <ul>
          <li>
            Le point {section.number} est marqué <b>« pas encore compris »</b>.
          </li>
          <li>Ton plan de révision lui donnera plus de temps.</li>
          <li>Tu pourras réessayer les aides quand tu veux, depuis « Ma progression ».</li>
        </ul>
      </div>
      <label className="pc-question-label" htmlFor={champ}>
        <b>Ta question pour ton professeur</b> (si tu veux)
      </label>
      <textarea
        id={champ}
        className="pc-question"
        rows={3}
        value={question}
        onChange={(e) => {
          setQuestion(e.target.value)
          noterQuestion(cle, e.target.value)
        }}
      />
      <p className="pc-note">
        <span aria-hidden="true">🔒</span> Gardée sur cet appareil. Montre-la à ton professeur en classe.
      </p>
      {option && (
        <div className="pc-prevenir">
          <p className="pc-prevenir-titre">Prévenir ton professeur&nbsp;?</p>
          <p className="pc-prevenir-texte">
            Il saura qu’un élève de ta classe n’a pas compris le point {section.number}. <b>Sans ton nom, sans ta question.</b>
          </p>
          {signale === 'envoye' ? (
            <p className="pc-prevenir-fait" role="status">
              <span aria-hidden="true">✓</span> C’est envoyé, sans ton nom.
            </p>
          ) : signale === 'deja' ? (
            <button type="button" className="pc-prevenir-bouton" disabled>
              Déjà signalé
            </button>
          ) : (
            <>
              <button type="button" className="pc-prevenir-bouton" disabled={signale === 'envoi'} onClick={() => void prevenir()}>
                {signale === 'envoi' ? 'Envoi…' : 'Prévenir sans mon nom'}
              </button>
              {signale === 'erreur' && (
                <p className="pc-prevenir-erreur" role="alert">
                  Pas envoyé : vérifie ta connexion, puis réessaie.
                </p>
              )}
            </>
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
