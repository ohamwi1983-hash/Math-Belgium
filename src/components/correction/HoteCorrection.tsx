/**
 * Hôte du mode correction sur la page d'un chapitre (administrateur, 0018) — chargé à la demande quand le mode est
 * ouvert : bandeau « Mode correction », corrections mises de côté, aide courte, message « Enregistré. », panneau
 * « Historique » d'un texte. Premier enfant de `.chapter-layout` (toute la largeur de la grille de l'étape).
 */
import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import { findChapter } from '../../content/chaptersIndex'
import type { ChapterContent } from '../../content/types'
import { RichText } from '../Math'
import { appliquerCorrections, lireCibleAjout } from '../../lib/correctionsCours'
import type { NatureCorrection, VersionCorrection } from '../../lib/correctionsCours'
import { historiqueCible, useCorrectionsChapitre } from '../../lib/correctionsCoursDonnees'
import { definirModeCorrection } from '../../lib/modeCorrection'
import { useMediaQuery } from '../../lib/useMediaQuery'
import { changerEdition, elementCible, useEtatEdition } from './accroche'
import { annoncer, useAnnonce } from './annonce'
import { dateCourte, dateLongue, enregistrerTexte, messageErreur, modifierAjout, texteDuCode, useEcriture } from './donnees'
import { nomDeCible } from './EditeurEnPlace'
import { differences } from './modeleTexte'
import './correction.css'

const CLE_AIDE = 'correction:aide-vue'

function aideDejaVue(): boolean {
  try {
    return localStorage.getItem(CLE_AIDE) === '1'
  } catch {
    return false
  }
}

export default function HoteCorrection({ chapter }: { chapter: ChapterContent }) {
  const liste = useCorrectionsChapitre(chapter.levelSlug, chapter.slug)
  const { historique } = useEtatEdition()
  const tel = useMediaQuery('(max-width: 759px)')
  const [aide, setAide] = useState(() => !aideDejaVue())

  // Pastilles « corrigé le … » des textes en vigueur.
  useEffect(() => {
    changerEdition({ corrigees: new Map(liste.filter((c) => c.nature === 'texte').map((c) => [c.cible, dateCourte(c.cree_le)])) })
  }, [liste])
  // Fermeture du mode : plus rien d'ouvert.
  useEffect(() => () => changerEdition({ ouverte: null, historique: null, corrigees: new Map() }), [])

  const misesDeCote = useMemo(() => {
    const origine = findChapter(chapter.levelSlug, chapter.slug)
    return origine ? appliquerCorrections(origine, liste, { admin: true }).misesDeCote : []
  }, [liste, chapter.levelSlug, chapter.slug])

  const terminer = () => {
    changerEdition({ ouverte: null, historique: null })
    definirModeCorrection(false)
  }
  const n = liste.length
  const nm = misesDeCote.length
  // Onglet « Corrections du cours » de l'administration, filtré sur ce chapitre (`?chapitre=`, chantier MC-C).
  const lienMesCorrections = `/admin?onglet=corrections&chapitre=${chapter.levelSlug}/${chapter.slug}`

  return (
    <>
      <div className="mc-bandeau no-export" role="region" aria-label="Mode correction">
        <span className="mc-bandeau-icone" aria-hidden="true">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
          </svg>
        </span>
        <p className="mc-bandeau-texte">
          <b>Mode correction</b>
          {tel ? (
            <span> · visible par tous dès l’enregistrement</span>
          ) : (
            <>
              {' '}
              — vos modifications sont visibles par tous dès l’enregistrement.
              <span className="mc-bandeau-sous">Cliquez sur un texte pour le corriger. Le texte du code du site n’est jamais effacé.</span>
            </>
          )}
        </p>
        <Link className="mc-bandeau-lien" to={lienMesCorrections}>
          Mes corrections ({n})
        </Link>
        <button type="button" className="mc-bandeau-terminer" onClick={terminer}>
          {tel ? 'Terminer' : 'Terminer les corrections'}
        </button>
      </div>
      {nm > 0 && (
        <p className="mc-mises-de-cote no-export" role="status">
          <span aria-hidden="true">!</span>{' '}
          <Link to={lienMesCorrections}>
            {nm} correction{nm > 1 ? 's' : ''} mise{nm > 1 ? 's' : ''} de côté : le texte du code a changé
          </Link>
        </p>
      )}
      {aide && (
        <aside className="mc-aide no-export" aria-label="Aide du mode correction">
          <p className="mc-aide-titre">Mode correction</p>
          <ul>
            <li>
              {tel ? 'Touchez le crayon rond d’un bloc, ou un texte entouré, pour le corriger.' : 'Cliquez sur un texte entouré (ou Tab puis Entrée) pour le corriger sur place.'}
            </li>
            <li>
              Entre deux blocs : <b>+ Ajouter un paragraphe ici</b>. Un bloc peut être masqué, puis réaffiché.
            </li>
            <li>Les titres, figures, tableaux, vidéos et exercices ne changent pas ici.</li>
            <li>
              Chaque texte garde un <b>historique</b> : vous pouvez revenir en arrière, jusqu’au texte d’origine.
            </li>
          </ul>
          <button
            type="button"
            className="mc-bouton"
            onClick={() => {
              setAide(false)
              try {
                localStorage.setItem(CLE_AIDE, '1')
              } catch {
                /* rien */
              }
            }}
          >
            J’ai compris
          </button>
        </aside>
      )}
      <MessagePassager />
      {historique && <PanneauHistorique key={historique.cible} chapter={chapter} cible={historique.cible} nature={historique.nature} />}
    </>
  )
}

/** « Enregistré. Les élèves voient le nouveau texte. [Annuler] » — 8 secondes. */
function MessagePassager() {
  const a = useAnnonce()
  const [enCours, setEnCours] = useState(false)
  useEffect(() => {
    if (!a) return
    const t = window.setTimeout(() => annoncer(null), 8000)
    return () => window.clearTimeout(t)
  }, [a])
  if (!a) return null
  return createPortal(
    <div className={`mc-message no-export${a.erreur ? ' est-erreur' : ''}`} role="status">
      <span>{a.texte}</span>
      {a.annuler && (
        <button
          type="button"
          className="mc-message-annuler"
          disabled={enCours}
          onClick={async () => {
            setEnCours(true)
            try {
              await a.annuler!()
              annoncer({ texte: 'Annulé : le texte d’avant est revenu (il reste dans l’historique).' })
            } catch (err) {
              annoncer({ texte: messageErreur(err), erreur: true })
            } finally {
              setEnCours(false)
            }
          }}
        >
          Annuler
        </button>
      )}
    </div>,
    document.body,
  )
}

// ---------------------------------------------------------------------------------------------------------------
// Historique d'un texte
// ---------------------------------------------------------------------------------------------------------------

function Difference({ avant, apres }: { avant: string; apres: string }) {
  const morceaux = useMemo(() => differences(avant, apres), [avant, apres])
  return (
    <>
      {morceaux.map((m, i) =>
        m.type === 'pareil' ? (
          <RichText key={i} text={m.texte} />
        ) : m.type === 'retire' ? (
          <del key={i} className="mc-retire">
            <RichText text={m.texte} />
          </del>
        ) : (
          <ins key={i} className="mc-ajoute">
            <RichText text={m.texte} />
          </ins>
        ),
      )}
    </>
  )
}

function PanneauHistorique({ chapter, cible, nature }: { chapter: ChapterContent; cible: string; nature: NatureCorrection }) {
  const ref = useRef<HTMLDialogElement>(null)
  const titreId = useId()
  const e = useEcriture()
  const niveau = chapter.levelSlug
  const slug = chapter.slug
  const origine = useMemo(() => findChapter(niveau, slug), [niveau, slug])
  const nom = useMemo(() => nomDeCible(origine, cible), [origine, cible])
  const code = nature === 'texte' ? texteDuCode(niveau, slug, cible) : null
  const [versions, setVersions] = useState<VersionCorrection[] | null>(null)
  const [erreur, setErreur] = useState<string | null>(null)
  const [changements, setChangements] = useState(true)
  const [enCours, setEnCours] = useState(false)
  const [relire, setRelire] = useState(0)

  useEffect(() => {
    const d = ref.current
    if (d && !d.open) d.showModal()
  }, [])
  useEffect(() => {
    let actif = true
    if (!e.client) {
      setErreur('Session expirée : reconnectez-vous.')
      return
    }
    historiqueCible(e.client, niveau, slug, cible)
      .then((v) => actif && setVersions(v))
      .catch((err) => actif && setErreur(messageErreur(err)))
    return () => {
      actif = false
    }
  }, [e.client, niveau, slug, cible, relire])

  const fermer = () => {
    changerEdition({ historique: null })
    requestAnimationFrame(() => elementCible(cible)?.focus({ preventScroll: true }))
  }
  const ecrire = async (valeur: string | null, message: string) => {
    setEnCours(true)
    setErreur(null)
    try {
      if (nature === 'ajout') await modifierAjout(e, niveau, slug, cible, valeur)
      else await enregistrerTexte(e, niveau, slug, cible, valeur)
      annoncer({ texte: message })
      setRelire((n) => n + 1)
    } catch (err) {
      setErreur(messageErreur(err))
    } finally {
      setEnCours(false)
    }
  }

  // Texte de chaque version (null = texte d'origine) et sa version précédente, pour « Montrer les changements ».
  const lignes = (versions ?? []).map((v, i, tout) => {
    const texte = v.valeur ?? code ?? ''
    const suivante = tout[i + 1]
    const avant = suivante ? (suivante.valeur ?? code ?? '') : (v.origine ?? code ?? '')
    return { v, texte, avant, enLigne: i === 0 }
  })
  const moi = e.auteur

  return createPortal(
    <dialog
      ref={ref}
      className="mc-historique no-export"
      aria-labelledby={titreId}
      onCancel={(ev) => {
        ev.preventDefault()
        fermer()
      }}
      onClick={(ev) => {
        if (ev.target === ev.currentTarget) fermer()
      }}
    >
      <div className="mc-historique-corps">
        <div className="mc-historique-tete">
          <div>
            <h2 id={titreId}>Historique de ce texte</h2>
            <p>
              {nom.contexte ? `${nom.contexte} · ` : ''}
              {nom.titre}
              {versions ? ` · ${versions.length} version${versions.length > 1 ? 's' : ''}${nature === 'texte' ? ' + le texte d’origine' : ''}` : ''}
            </p>
          </div>
          <button type="button" className="mc-boite-fermer" aria-label="Fermer l’historique" onClick={fermer}>
            ×
          </button>
        </div>
        <div className="mc-historique-options">
          <span className="mc-onglets-paire" role="group" aria-label="Affichage des versions">
            <button type="button" aria-pressed={changements} onClick={() => setChangements(true)}>
              Montrer les changements
            </button>
            <button type="button" aria-pressed={!changements} onClick={() => setChangements(false)}>
              Texte seul
            </button>
          </span>
          {changements && (
            <span className="mc-legende">
              <del className="mc-retire">retiré</del> <ins className="mc-ajoute">ajouté</ins>
            </span>
          )}
        </div>
        {erreur && (
          <p className="mc-erreur" role="alert">
            {erreur}
          </p>
        )}
        {!versions && !erreur && <p className="mc-vide">Chargement de l’historique…</p>}
        {versions && versions.length === 0 && <p className="mc-vide">Ce texte n’a encore jamais été corrigé.</p>}
        <ol className="mc-versions">
          {lignes.map(({ v, texte, avant, enLigne }) => (
            <li key={v.id} className={`mc-version${enLigne ? ' est-en-ligne' : ''}`}>
              <p className="mc-version-tete">
                <span>
                  {dateLongue(v.cree_le)} · {v.auteur && v.auteur === moi ? 'vous' : 'un autre administrateur'}
                </span>
                {enLigne && v.etat === 'active' && <span className="mc-en-ligne">● en ligne</span>}
                {v.etat === 'integree' && <span className="mc-integree">intégrée au code</span>}
              </p>
              {v.valeur === null && <p className="mc-version-note">{nature === 'ajout' ? 'Paragraphe supprimé.' : 'Retour au texte d’origine.'}</p>}
              {v.valeur !== null && (
                <p className="mc-version-texte">{changements ? <Difference avant={avant} apres={texte} /> : <RichText text={texte} />}</p>
              )}
              {enLigne ? (
                <p className="mc-version-note">Version que voient les élèves.</p>
              ) : (
                v.valeur !== null && (
                  <button type="button" className="mc-bouton" disabled={enCours} onClick={() => void ecrire(v.valeur, 'Cette version est de nouveau en ligne.')}>
                    Revenir à cette version
                  </button>
                )
              )}
            </li>
          ))}
          {nature === 'texte' && code !== null && (
            <li className="mc-version mc-version-origine">
              <p className="mc-version-tete">
                <span>Texte d’origine · dans le code du site</span>
              </p>
              <p className="mc-version-texte">
                <RichText text={code} />
              </p>
              {versions && versions.length > 0 && versions[0].valeur !== null && (
                <>
                  <button type="button" className="mc-bouton mc-bouton-rouge" disabled={enCours} onClick={() => void ecrire(null, 'Le texte d’origine est de nouveau en ligne.')}>
                    Revenir au texte d’origine
                  </button>
                  <p className="mc-version-note">L’historique est gardé : vous pourrez revenir à votre correction ensuite.</p>
                </>
              )}
            </li>
          )}
          {nature === 'ajout' && lireCibleAjout(cible) && versions && versions.length > 0 && versions[0].valeur !== null && (
            <li className="mc-version mc-version-origine">
              <p className="mc-version-tete">
                <span>Paragraphe ajouté : il n’est pas dans le code du site</span>
              </p>
              <button type="button" className="mc-bouton mc-bouton-rouge" disabled={enCours} onClick={() => void ecrire(null, 'Paragraphe supprimé.')}>
                Supprimer ce paragraphe
              </button>
            </li>
          )}
        </ol>
      </div>
    </dialog>,
    document.body,
  )
}
