import { useEffect, useId, useRef, useState } from 'react'
import type { SupabaseClient } from '@supabase/supabase-js'
import { enregistrerFormatNomDocuments, lireFormatNomDocuments } from '../../lib/compteDonnees'
import { messageErreur } from '../../lib/compteValidation'
import { definirFormatNomCourant, formatAppareil, garderFormatAppareil } from '../../lib/formatNomCompte'
import { composerNom, ELEMENTS_NOM, FORMAT_NOM_DEFAUT, nomFichierDocument, SEPARATEURS_NOM, type ElementNom, type FormatNom, type SeparateurNom } from '../../lib/nomDocument'
import './nom-documents.css'

/**
 * « Nom des documents enregistrés » (page « Mon profil », 17/12/2026, migration 0025 facultative) : le professeur choisit
 * les éléments du nom proposé d'office à ses documents (numéro, classe, titre ; en plus : date, type, chapitre), leur ordre
 * (« Monter » / « Descendre », 44 px) et le séparateur ; aperçu en direct. Le titre est toujours présent. Défaut :
 * « numéro – classe – titre ». Le réglage sert au nom proposé du panneau et aux fichiers téléchargés ; il ne renomme
 * JAMAIS un document déjà enregistré. Sans 0025 : gardé sur cet appareil (`localStorage`), et la carte le dit.
 */

type Lecture = { etat: 'chargement' } | { etat: 'absente' } | { etat: 'erreur'; message: string } | { etat: 'prete'; ligneExiste: boolean }

const EXEMPLE = { numero: 12, classe: '4e B', titre: 'Interro trigonométrie', date: '2026-12-17', type: 'Évaluation', chapitre: 'Trigonométrie' }

const meme = (a: FormatNom, b: FormatNom) => a.separateur === b.separateur && a.elements.join(',') === b.elements.join(',')

export function NomDocumentsCarte({ client, proprietaire }: { client: SupabaseClient; proprietaire: string }) {
  const id = useId()
  const [lecture, setLecture] = useState<Lecture>({ etat: 'chargement' })
  const [enregistre, setEnregistre] = useState<FormatNom>(FORMAT_NOM_DEFAUT)
  const [format, setFormat] = useState<FormatNom>(FORMAT_NOM_DEFAUT)
  const [message, setMessage] = useState<string | null>(null)
  const [erreur, setErreur] = useState<string | null>(null)
  const [occupe, setOccupe] = useState(false)
  const [annonce, setAnnonce] = useState('')
  const focusApres = useRef<{ id: ElementNom; sens: 'monter' | 'descendre' } | null>(null)
  const liste = useRef<HTMLOListElement>(null)

  useEffect(() => {
    let actif = true
    lireFormatNomDocuments(client)
      .then((l) => {
        if (!actif) return
        if (!l.actif) {
          // 0025 absente : le format de cet appareil (s'il y en a un).
          const local = formatAppareil() ?? FORMAT_NOM_DEFAUT
          setEnregistre(local)
          setFormat(local)
          return setLecture({ etat: 'absente' })
        }
        const f = l.format ?? FORMAT_NOM_DEFAUT
        setEnregistre(f)
        setFormat(f)
        setLecture({ etat: 'prete', ligneExiste: l.ligneExiste })
      })
      .catch((e: unknown) => actif && setLecture({ etat: 'erreur', message: messageErreur(e) }))
    return () => {
      actif = false
    }
  }, [client])

  // Lien « Régler le format » du panneau (`/profil#nom-documents`) : la carte est amenée à l'écran.
  const pret = lecture.etat !== 'chargement'
  useEffect(() => {
    if (pret && window.location.hash === '#nom-documents') document.getElementById('nom-documents')?.scrollIntoView({ block: 'start' })
  }, [pret])

  useEffect(() => {
    const f = focusApres.current
    if (!f) return
    focusApres.current = null
    const boutons = liste.current?.querySelector<HTMLElement>(`[data-element="${f.id}"]`)
    const voulu = boutons?.querySelector<HTMLButtonElement>(`[data-sens="${f.sens}"]`)
    const autre = boutons?.querySelector<HTMLButtonElement>(`[data-sens="${f.sens === 'monter' ? 'descendre' : 'monter'}"]`)
    ;(voulu && !voulu.disabled ? voulu : autre)?.focus()
  }, [format])

  const modifie = !meme(format, enregistre)
  const desactive = lecture.etat === 'chargement' || lecture.etat === 'erreur' || occupe
  const absents = ELEMENTS_NOM.filter((e) => !format.elements.includes(e.id))
  const libelle = (e: ElementNom) => ELEMENTS_NOM.find((x) => x.id === e)?.libelle ?? e

  function changer(f: FormatNom) {
    setFormat(f)
    setMessage(null)
    setErreur(null)
  }

  function deplacer(e: ElementNom, sens: 'monter' | 'descendre') {
    const i = format.elements.indexOf(e)
    const j = sens === 'monter' ? i - 1 : i + 1
    if (i < 0 || j < 0 || j >= format.elements.length) return
    const el = [...format.elements]
    el.splice(i, 1)
    el.splice(j, 0, e)
    focusApres.current = { id: e, sens }
    changer({ ...format, elements: el })
    setAnnonce(`${libelle(e)} : position ${j + 1} sur ${el.length}.`)
  }

  function retirer(e: ElementNom) {
    if (e === 'titre') return
    changer({ ...format, elements: format.elements.filter((x) => x !== e) })
    setAnnonce(`${libelle(e)} retiré du nom.`)
    requestAnimationFrame(() => document.getElementById(`${id}-ajouter-${e}`)?.focus())
  }

  function ajouter(e: ElementNom) {
    changer({ ...format, elements: [...format.elements, e] })
    setAnnonce(`${libelle(e)} ajouté à la fin du nom.`)
    requestAnimationFrame(() => liste.current?.querySelector<HTMLButtonElement>(`[data-element="${e}"] [data-action="retirer"]`)?.focus())
  }

  async function enregistrer() {
    setOccupe(true)
    setErreur(null)
    setMessage(null)
    try {
      if (lecture.etat === 'prete') {
        const ok = await enregistrerFormatNomDocuments(client, proprietaire, format, lecture.ligneExiste)
        if (ok) {
          setLecture({ etat: 'prete', ligneExiste: true })
          setEnregistre(format)
          definirFormatNomCourant(format, 'compte', proprietaire)
          setMessage('Enregistré. Les prochains documents recevront ce nom ; ceux déjà enregistrés gardent le leur.')
          return
        }
        setLecture({ etat: 'absente' })
      }
      // Sans 0025 : gardé sur cet appareil.
      garderFormatAppareil(meme(format, FORMAT_NOM_DEFAUT) ? null : format)
      setEnregistre(format)
      definirFormatNomCourant(format, 'appareil', proprietaire)
      setMessage('Gardé sur cet appareil. Les prochains documents recevront ce nom ; ceux déjà enregistrés gardent le leur.')
    } catch (e) {
      setErreur(messageErreur(e))
    } finally {
      setOccupe(false)
    }
  }

  const apercu = composerNom(format, EXEMPLE)

  return (
    <section className="profil-carte nom-docs-carte ep-ancre" id="nom-documents" aria-labelledby={`${id}-titre`}>
      <div className="profil-carte-tete">
        <h2 id={`${id}-titre`}>Nom des documents enregistrés</h2>
        {pret && lecture.etat !== 'erreur' && (modifie ? <span className="profil-pastille attention">non enregistré</span> : <span className="profil-pastille ok">✓ enregistré</span>)}
      </div>
      <div className="profil-carte-corps">
        <p className="profil-intro">
          Quand vous enregistrez une évaluation, un examen, une feuille d'exercices ou une remédiation, le site propose un <strong>nom de fichier</strong> (dans Mes documents et pour les fichiers
          téléchargés), distinct du titre imprimé sur le document. Choisissez ce qu'il contient et dans quel ordre. Le numéro est automatique (1, 2, 3… dans l'ordre de création de vos
          documents), et vous pouvez toujours changer le nom avant d'enregistrer. Ce réglage ne renomme jamais un document déjà enregistré.
        </p>

        {lecture.etat === 'chargement' && <p className="compte-vide">Chargement…</p>}
        {lecture.etat === 'erreur' && (
          <p className="compte-erreur-champ" role="alert">
            {lecture.message}
          </p>
        )}
        {lecture.etat === 'absente' && (
          <p className="nom-docs-absente" role="status">
            Pour que ce réglage suive votre compte sur tous vos appareils, appliquez la migration 0025 : collez le fichier <code>supabase/migrations/0025_nom_documents.sql</code> dans
            l'éditeur SQL de Supabase (SQL Editor → New query → coller tout le fichier → Run), puis rechargez cette page. En attendant, votre choix est gardé sur cet appareil seulement.
          </p>
        )}

        {(lecture.etat === 'prete' || lecture.etat === 'absente') && (
          <>
            <ol className="nom-docs-liste" ref={liste} aria-label="Éléments du nom, dans l'ordre">
              {format.elements.map((e, i) => {
                const info = ELEMENTS_NOM.find((x) => x.id === e)!
                return (
                  <li key={e} className="nom-docs-ligne" data-element={e}>
                    <span className="nom-docs-numero" aria-hidden="true">
                      {i + 1}
                    </span>
                    <span className="nom-docs-titre">
                      <span className="sr-only">{`Position ${i + 1} : `}</span>
                      {info.libelle} <span className="nom-docs-exemple">« {e === 'numero' ? EXEMPLE.numero : EXEMPLE[e]} »</span>
                      <span className="nom-docs-aide">{info.aide}</span>
                    </span>
                    <span className="nom-docs-boutons">
                      <button type="button" className="carnet-bouton nom-docs-fleche" data-sens="monter" disabled={desactive || i === 0} aria-label={`Monter « ${info.libelle} »`} title="Monter" onClick={() => deplacer(e, 'monter')}>
                        <span aria-hidden="true">↑</span>
                        <span className="nom-docs-fleche-texte">Monter</span>
                      </button>
                      <button
                        type="button"
                        className="carnet-bouton nom-docs-fleche"
                        data-sens="descendre"
                        disabled={desactive || i === format.elements.length - 1}
                        aria-label={`Descendre « ${info.libelle} »`}
                        title="Descendre"
                        onClick={() => deplacer(e, 'descendre')}
                      >
                        <span aria-hidden="true">↓</span>
                        <span className="nom-docs-fleche-texte">Descendre</span>
                      </button>
                      {e !== 'titre' && (
                        <button type="button" className="carnet-bouton nom-docs-fleche" data-action="retirer" disabled={desactive} aria-label={`Retirer « ${info.libelle} » du nom`} title="Retirer" onClick={() => retirer(e)}>
                          <span aria-hidden="true">×</span>
                          <span className="nom-docs-fleche-texte">Retirer</span>
                        </button>
                      )}
                    </span>
                  </li>
                )
              })}
            </ol>
            <p className="sr-only" aria-live="polite">
              {annonce}
            </p>

            {absents.length > 0 && (
              <div className="nom-docs-ajouter" role="group" aria-label="Ajouter au nom">
                <span className="profil-etiquette">Ajouter</span>
                {absents.map((e) => (
                  <button key={e.id} id={`${id}-ajouter-${e.id}`} type="button" className="carnet-bouton" disabled={desactive} onClick={() => ajouter(e.id)}>
                    + {e.libelle}
                  </button>
                ))}
              </div>
            )}

            <fieldset className="nom-docs-separateur">
              <legend>Séparateur</legend>
              {SEPARATEURS_NOM.map((s) => (
                <label key={s.id} className="nom-docs-case">
                  <input type="radio" name={`${id}-sep`} value={s.id} checked={format.separateur === s.id} disabled={desactive} onChange={() => changer({ ...format, separateur: s.id as SeparateurNom })} />
                  <span>{s.libelle}</span>
                </label>
              ))}
            </fieldset>

            <p className="nom-docs-apercu" aria-live="polite">
              <span className="profil-etiquette">Aperçu</span>
              <span className="nom-docs-apercu-texte" data-apercu="nom">
                {apercu}
              </span>
              <span className="nom-docs-fichier">Fichier téléchargé : {nomFichierDocument(apercu, 'corrigé', 'pdf', format.separateur)}</span>
              {format.elements.includes('classe') && <span className="nom-docs-fichier">Sans classe : {composerNom(format, { ...EXEMPLE, classe: null })}</span>}
            </p>

            <div className="profil-actions">
              {modifie && (
                <>
                  <button type="button" className="carnet-bouton principal" disabled={occupe} onClick={() => void enregistrer()}>
                    {occupe ? 'Enregistrement…' : 'Enregistrer'}
                  </button>
                  <button type="button" className="carnet-bouton" disabled={occupe} onClick={() => changer(enregistre)}>
                    Annuler
                  </button>
                </>
              )}
              {!meme(format, FORMAT_NOM_DEFAUT) && (
                <button type="button" className="carnet-bouton" disabled={desactive} onClick={() => changer(FORMAT_NOM_DEFAUT)}>
                  Revenir au format proposé
                </button>
              )}
            </div>
            {message && (
              <p className="compte-message" role="status">
                {message}
              </p>
            )}
            {erreur && (
              <p className="compte-erreur-champ" role="alert">
                {erreur}
              </p>
            )}
          </>
        )}
      </div>
    </section>
  )
}
