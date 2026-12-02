import { useCallback, useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { SupabaseClient } from '@supabase/supabase-js'
import { RichText } from '../Math'
import { LEVELS, findChapter } from '../../content/chaptersIndex'
import { texteListePourAssistant, type VersionCorrection } from '../../lib/correctionsCours'
import { ErreurCorrections, changerEtat, enregistrerVersion, listerToutesVersions } from '../../lib/correctionsCoursDonnees'
import {
  compterLignes,
  dateHeureCourte,
  dateJour,
  debutTexte,
  diffMots,
  fusionnerTextes,
  grouperParChapitre,
  libelleChapitre,
  lignesCorrections,
  lignesPourAssistant,
  rappelIntegration,
  resumeDiff,
  versionReappliquee,
  versionRetour,
  type ComptesCorrections,
  type EtatCorrection,
  type LigneCorrection,
  type RappelIntegration,
  type SegmentDiff,
  type VersionAEnregistrer,
} from '../../lib/correctionsCoursListe'
import './admin-corrections.css'

/**
 * Onglet « Corrections du cours » de l'administration (`/admin?onglet=corrections`, maquettes 5 et 6 du mode
 * correction). Lecture : toutes les versions (`listerToutesVersions`), une ligne par texte corrigé avec son état
 * (`correctionsCoursListe.ts`). Actions : copier la liste pour l'assistant, réappliquer une correction mise de côté
 * sur le nouveau texte du code, garder le nouveau texte (version `valeur: null`), marquer comme intégrée(s).
 * Réservé à l'administrateur (garde `PageReservee admin` de la page) ; le client écrit sous RLS `est_admin()`.
 * `?chapitre=<niveau>/<slug>` filtre sur un chapitre (lien « Mes corrections » du mode correction).
 */

// ---------------------------------------------------------------------------------------------------------------
// Données (chargées avec la page : compteur de l'onglet, pastilles du bandeau)
// ---------------------------------------------------------------------------------------------------------------

export interface DonneesCorrections {
  etat: 'chargement' | 'pret' | 'absente' | 'erreur'
  lignes: LigneCorrection[]
  comptes: ComptesCorrections
  rappel: RappelIntegration
  erreur: string | null
  recharger: () => Promise<void>
}

const COMPTES_VIDES: ComptesCorrections = { toutes: 0, enLigne: 0, misesDeCote: 0, aArchiver: 0, retirees: 0, archivees: 0 }

export function useCorrectionsAdmin(client: SupabaseClient | null): DonneesCorrections {
  const [etat, setEtat] = useState<DonneesCorrections['etat']>('chargement')
  const [toutes, setToutes] = useState<VersionCorrection[]>([])
  const [erreur, setErreur] = useState<string | null>(null)
  const recharger = useCallback(async () => {
    if (!client) return
    try {
      const v = await listerToutesVersions(client)
      setToutes(v)
      setErreur(null)
      setEtat('pret')
    } catch (ex) {
      const absente = ex instanceof ErreurCorrections && ex.tableAbsente
      setErreur(ex instanceof Error ? ex.message : 'Lecture des corrections impossible.')
      setEtat(absente ? 'absente' : 'erreur')
    }
  }, [client])
  useEffect(() => {
    void recharger()
  }, [recharger])
  return useMemo(() => {
    const maintenant = Date.now()
    const lignes = etat === 'pret' ? lignesCorrections(toutes, { maintenant }) : []
    return { etat, lignes, comptes: etat === 'pret' ? compterLignes(lignes) : COMPTES_VIDES, rappel: rappelIntegration(lignes, maintenant), erreur, recharger }
  }, [etat, toutes, erreur, recharger])
}

// ---------------------------------------------------------------------------------------------------------------
// Onglet
// ---------------------------------------------------------------------------------------------------------------

type Filtre = 'toutes' | 'en-ligne' | 'mise-de-cote' | 'a-archiver'

const FILTRES: { id: Filtre; libelle: string; cle: keyof ComptesCorrections }[] = [
  { id: 'toutes', libelle: 'Toutes', cle: 'toutes' },
  { id: 'en-ligne', libelle: 'En ligne', cle: 'enLigne' },
  { id: 'mise-de-cote', libelle: 'Mises de côté', cle: 'misesDeCote' },
  { id: 'a-archiver', libelle: 'À archiver', cle: 'aArchiver' },
]

const pluriel = (n: number, un: string, plusieurs: string) => `${n} ${n > 1 ? plusieurs : un}`

type Confirmer = { cle: string; action: 'garder' | 'abandonner' | 'masquer' }

export function AdminCorrections({
  donnees,
  client,
  auteur,
  etroit,
  chapitre,
  onChapitre,
}: {
  donnees: DonneesCorrections
  client: SupabaseClient
  auteur: string
  etroit: boolean
  /** `niveau/slug` du filtre de chapitre (`?chapitre=`), ou null. */
  chapitre: string | null
  onChapitre: (c: string | null) => void
}) {
  const id = useId()
  const [filtre, setFiltre] = useState<Filtre>('toutes')
  const [revoir, setRevoir] = useState<string | null>(null)
  const [historiques, setHistoriques] = useState<Set<string>>(() => new Set())
  const [edition, setEdition] = useState<{ cle: string; texte: string; erreur: string | null } | null>(null)
  const [confirmer, setConfirmer] = useState<Confirmer | null>(null)
  const [occupe, setOccupe] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [erreur, setErreur] = useState<string | null>(null)
  const [copie, setCopie] = useState<{ ok: boolean; texte: string; nombre: number } | null>(null)
  const [archivesOuvertes, setArchivesOuvertes] = useState(false)
  const refMessage = useRef<HTMLParagraphElement>(null)
  const focusVoulu = useRef<string | null>(null)

  useEffect(() => {
    if (!focusVoulu.current) return
    const el = document.querySelector<HTMLElement>(focusVoulu.current)
    if (el) {
      el.focus()
      focusVoulu.current = null
    }
  })

  const { lignes, comptes, rappel } = donnees
  const dansChapitre = (l: LigneCorrection) => !chapitre || `${l.niveau}/${l.chapitre}` === chapitre
  const visiblesChapitre = lignes.filter(dansChapitre)
  const comptesChapitre = compterLignes(visiblesChapitre)
  const actives = visiblesChapitre.filter((l) => l.etat !== 'archivee')
  const filtrees = actives.filter((l) => filtre === 'toutes' || l.etat === filtre)
  const archivees = visiblesChapitre.filter((l) => l.etat === 'archivee')
  const aArchiver = actives.filter((l) => l.etat === 'a-archiver')
  const groupes = grouperParChapitre(filtrees)
  const texteListe = useMemo(() => texteListePourAssistant(lignesPourAssistant(lignes)), [lignes])

  const terminer = (succes: string) => {
    setMessage(succes)
    focusVoulu.current = `#${CSS.escape(`${id}-message`)}`
  }

  async function agir(action: () => Promise<unknown>, succes: string) {
    setOccupe(true)
    setErreur(null)
    setMessage(null)
    try {
      await action()
      await donnees.recharger()
      setRevoir(null)
      setEdition(null)
      setConfirmer(null)
      terminer(succes)
      return true
    } catch (ex) {
      setErreur(ex instanceof Error ? ex.message : 'Enregistrement impossible.')
      return false
    } finally {
      setOccupe(false)
    }
  }

  const enregistrer = (v: VersionAEnregistrer, succes: string) => agir(() => enregistrerVersion(client, v, auteur), succes)

  async function copierListe() {
    const n = comptes.enLigne
    setCopie({ ok: await copierDansPressePapiers(texteListe), texte: texteListe, nombre: n })
  }

  if (donnees.etat === 'chargement') return <p className="admin-vide">Chargement des corrections…</p>
  if (donnees.etat === 'absente')
    return (
      <p className="admin-vide adco-absente" role="status">
        {donnees.erreur}
      </p>
    )
  if (donnees.etat === 'erreur')
    return (
      <div className="admin-vide adco-absente" role="alert">
        <p>{donnees.erreur}</p>
        <button type="button" className="carnet-bouton" onClick={() => void donnees.recharger()}>
          Réessayer
        </button>
      </div>
    )
  if (comptes.toutes === 0 && comptes.archivees === 0)
    return (
      <p className="admin-vide adco-vide" role="status">
        Aucune correction pour l’instant : ouvrez un chapitre, puis « Corriger ce texte ».
      </p>
    )

  const chapitresPresents = new Map<string, Set<string>>()
  for (const l of lignes) {
    if (l.etat === 'archivee') continue
    if (!chapitresPresents.has(l.niveau)) chapitresPresents.set(l.niveau, new Set())
    chapitresPresents.get(l.niveau)!.add(l.chapitre)
  }
  if (chapitre) {
    const [n, s] = chapitre.split('/')
    if (n && s) {
      if (!chapitresPresents.has(n)) chapitresPresents.set(n, new Set())
      chapitresPresents.get(n)!.add(s)
    }
  }

  const ligneVue = (l: LigneCorrection) => (
    <LigneVue
      key={l.cle}
      l={l}
      idBase={`${id}-${l.version.id}`}
      revoirOuvert={revoir === l.cle}
      historiqueOuvert={historiques.has(l.cle)}
      occupe={occupe}
      onRevoir={() => {
        setRevoir(revoir === l.cle ? null : l.cle)
        setEdition(null)
        setConfirmer(null)
      }}
      onHistorique={() =>
        setHistoriques((h) => {
          const n = new Set(h)
          if (n.has(l.cle)) n.delete(l.cle)
          else n.add(l.cle)
          return n
        })
      }
      onArchiver={() => void agir(() => changerEtat(client, [l.version.id], 'integree'), `Correction marquée comme intégrée : ${l.lieu.titre} (${libelleChapitre(l.niveau, l.chapitre)}).`)}
      detail={
        revoir === l.cle && l.etat === 'mise-de-cote' ? (
          <PanneauMiseDeCote
            l={l}
            idBase={`${id}-${l.version.id}`}
            occupe={occupe}
            edition={edition?.cle === l.cle ? edition : null}
            confirmer={confirmer?.cle === l.cle ? confirmer.action : null}
            onEditer={(texte) => setEdition({ cle: l.cle, texte, erreur: null })}
            onTexte={(texte) => setEdition({ cle: l.cle, texte, erreur: null })}
            onAnnulerEdition={() => {
              setEdition(null)
              focusVoulu.current = `#${CSS.escape(`${id}-${l.version.id}-reappliquer`)}`
            }}
            onEnregistrerEdition={(texte) => {
              const ch = findChapter(l.niveau, l.chapitre)
              const actuel = l.version.nature === 'texte' ? l.texteActuel : null
              if (l.version.nature !== 'masquer' && !texte.trim()) {
                setEdition({ cle: l.cle, texte, erreur: 'Le texte est vide. Pour ne rien changer au code, choisissez « Garder le nouveau texte ».' })
                return
              }
              if (actuel !== null && texte === actuel) {
                setEdition({ cle: l.cle, texte, erreur: 'C’est exactement le nouveau texte du code : choisissez plutôt « Garder le nouveau texte ».' })
                return
              }
              const v = versionReappliquee(l, ch, texte)
              if (!v) {
                setEdition({ cle: l.cle, texte, erreur: 'Ce texte n’existe plus dans le code : impossible de réappliquer ici.' })
                return
              }
              void enregistrer(v, `Correction réappliquée sur le nouveau texte : ${l.lieu.titre}. Elle est de nouveau en ligne.`)
            }}
            onConfirmer={(action) => setConfirmer({ cle: l.cle, action })}
            onAnnulerConfirmation={() => {
              const action = confirmer?.action
              setConfirmer(null)
              focusVoulu.current = `#${CSS.escape(`${id}-${l.version.id}-${action}`)}`
            }}
            onValiderConfirmation={() => {
              if (!confirmer) return
              if (confirmer.action === 'masquer') {
                const v = versionReappliquee(l, findChapter(l.niveau, l.chapitre))
                if (v) void enregistrer(v, `Bloc actuel masqué : ${l.lieu.titre}.`)
                return
              }
              const succes =
                confirmer.action === 'garder'
                  ? `Nouveau texte du code gardé : ${l.lieu.titre}. Votre correction reste dans l’historique.`
                  : `Correction abandonnée : ${l.lieu.titre}. Elle reste dans l’historique.`
              void enregistrer(versionRetour(l), succes)
            }}
            onPlusTard={() => {
              setRevoir(null)
              focusVoulu.current = `#${CSS.escape(`${id}-${l.version.id}-revoir`)}`
            }}
            onArchiver={() => void agir(() => changerEtat(client, [l.version.id], 'integree'), `Correction marquée comme intégrée : ${l.lieu.titre}.`)}
          />
        ) : null
      }
    />
  )

  return (
    <div className="adco">
      {(message || erreur) && (
        <p
          id={`${id}-message`}
          ref={refMessage}
          tabIndex={-1}
          className={`admin-message ${erreur ? 'compte-erreur-champ' : 'compte-message'}`}
          role={erreur ? 'alert' : 'status'}
        >
          {erreur ?? message}
        </p>
      )}

      {comptes.enLigne > 0 && (
        <div className="adco-integration">
          <section className={`adco-integrer${rappel.afficher ? ' rappel' : ''}`} aria-labelledby={`${id}-integrer`}>
            <h2 id={`${id}-integrer`}>{comptes.enLigne > 1 ? `${comptes.enLigne} corrections à intégrer dans le code du site` : '1 correction à intégrer dans le code du site'}</h2>
            <p>
              {comptes.enLigne > 1 ? 'Les élèves les voient déjà.' : 'Les élèves la voient déjà.'} Mais Google, et un élève hors connexion qui n’a jamais ouvert le chapitre, voient encore l’ancien
              texte tant {comptes.enLigne > 1 ? 'qu’elles ne sont pas' : 'qu’elle n’est pas'} dans le code.
            </p>
            {rappel.afficher && (
              <p className="adco-rappel" role="note">
                <strong>Il est temps d’intégrer :</strong>{' '}
                {[
                  rappel.tropNombreuses ? `plus de 10 corrections attendent` : null,
                  rappel.tropAncienne && rappel.plusAncienne ? `la plus ancienne attend depuis le ${dateJour(rappel.plusAncienne)} (plus d’un mois)` : null,
                ]
                  .filter(Boolean)
                  .join(', et ')}
                .
              </p>
            )}
            <button type="button" className="carnet-bouton principal adco-copier" onClick={() => void copierListe()}>
              <IconeCopier />
              Copier la liste pour l’assistant
            </button>
            <p className="adco-apres-copie">
              puis collez-la dans la conversation avec <strong>« Intègre mes corrections »</strong>.
            </p>
            {copie &&
              (copie.ok ? (
                <p className="compte-message adco-copie" role="status">
                  ✓ Liste copiée ({pluriel(copie.nombre, 'correction', 'corrections')}) : collez-la dans la conversation avec « Intègre mes corrections ».
                </p>
              ) : (
                <div className="admin-copie-repli adco-copie" role="alert">
                  <label htmlFor={`${id}-repli`}>Le navigateur a refusé la copie : sélectionnez le texte et copiez-le à la main.</label>
                  <textarea id={`${id}-repli`} className="adco-repli" readOnly value={copie.texte} rows={8} onFocus={(e) => e.currentTarget.select()} autoFocus />
                  <button type="button" className="profil-lien-bouton" onClick={() => setCopie(null)}>
                    Fermer
                  </button>
                </div>
              ))}
          </section>
          {etroit ? (
            <details className="adco-apercu-details">
              <summary>Voir la liste qui sera copiée</summary>
              <pre className="adco-apercu" tabIndex={0} aria-label="Liste qui sera copiée pour l’assistant">
                {texteListe}
              </pre>
            </details>
          ) : (
            <pre className="adco-apercu" tabIndex={0} aria-label="Liste qui sera copiée pour l’assistant">
              {texteListe}
            </pre>
          )}
        </div>
      )}

      <div className="admin-barre adco-barre">
        <div className="admin-puces" role="group" aria-label="Filtrer les corrections par état">
          {FILTRES.filter((f) => f.id === 'toutes' || f.id === filtre || comptesChapitre[f.cle] > 0).map((f) => (
            <button
              key={f.id}
              type="button"
              className={`admin-puce${f.id === 'mise-de-cote' ? ' adco-puce-cote' : ''}`}
              aria-pressed={filtre === f.id}
              onClick={() => setFiltre(f.id)}
            >
              {f.libelle}
              <b>{comptesChapitre[f.cle]}</b>
            </button>
          ))}
        </div>
        <label className="adco-chapitre">
          <span>Chapitre</span>
          <select value={chapitre ?? ''} onChange={(e) => onChapitre(e.target.value || null)}>
            <option value="">Tous les chapitres</option>
            {LEVELS.filter((lv) => chapitresPresents.has(lv.slug)).map((lv) => (
              <optgroup key={lv.slug} label={lv.label}>
                {lv.chapters
                  .filter((c) => chapitresPresents.get(lv.slug)!.has(c.slug))
                  .map((c) => (
                    <option key={c.slug} value={`${lv.slug}/${c.slug}`}>
                      {c.title}
                    </option>
                  ))}
              </optgroup>
            ))}
          </select>
        </label>
      </div>

      {aArchiver.length > 0 && (filtre === 'toutes' || filtre === 'a-archiver') && (
        <div className="adco-archiver-tout">
          <p>
            {aArchiver.length > 1
              ? `${aArchiver.length} corrections sont déjà dans le code du site : vous pouvez les archiver.`
              : '1 correction est déjà dans le code du site : vous pouvez l’archiver.'}
          </p>
          <button
            type="button"
            className="carnet-bouton"
            disabled={occupe}
            onClick={() =>
              void agir(
                () => changerEtat(client, aArchiver.map((l) => l.version.id), 'integree'),
                aArchiver.length > 1 ? `${aArchiver.length} corrections marquées comme intégrées.` : '1 correction marquée comme intégrée.',
              )
            }
          >
            {aArchiver.length > 1 ? `Marquer les ${aArchiver.length} comme intégrées` : 'Marquer comme intégrée'}
          </button>
        </div>
      )}

      {groupes.length === 0 ? (
        <p className="admin-vide">{chapitre ? 'Aucune correction de ce type dans ce chapitre.' : 'Aucune correction de ce type.'}</p>
      ) : (
        <div className="adco-liste">
          {!etroit && (
            <div className="adco-entetes" aria-hidden="true">
              <span>Où</span>
              <span>Ce qui a changé</span>
              <span>Quand</span>
              <span>État</span>
            </div>
          )}
          {groupes.map((g) => {
            const c = compterLignes(g.lignes)
            return (
              <section key={`${g.niveau}/${g.chapitre}`} className="adco-groupe" aria-labelledby={`${id}-g-${g.niveau}-${g.chapitre}`}>
                <header className="adco-groupe-tete">
                  <h3 id={`${id}-g-${g.niveau}-${g.chapitre}`}>{g.titre}</h3>
                  <span className="admin-meta">
                    {pluriel(g.lignes.length, 'correction', 'corrections')}
                    {c.misesDeCote > 0 ? ` · ${pluriel(c.misesDeCote, 'mise de côté', 'mises de côté')}` : ''}
                  </span>
                </header>
                <ul className="adco-lignes">{g.lignes.map(ligneVue)}</ul>
              </section>
            )
          })}
        </div>
      )}

      {archivees.length > 0 && filtre === 'toutes' && (
        <div className="adco-archives">
          <button type="button" className="adco-archives-bouton" aria-expanded={archivesOuvertes} aria-controls={`${id}-archives`} onClick={() => setArchivesOuvertes((o) => !o)}>
            Archivées ({archivees.length}) <span aria-hidden="true">{archivesOuvertes ? '▴' : '▾'}</span>
          </button>
          <div id={`${id}-archives`} hidden={!archivesOuvertes}>
            {archivesOuvertes &&
              grouperParChapitre(archivees).map((g) => (
                <section key={`${g.niveau}/${g.chapitre}`} className="adco-groupe archive" aria-label={`${g.titre} (archivées)`}>
                  <header className="adco-groupe-tete">
                    <h3>{g.titre}</h3>
                    <span className="admin-meta">{pluriel(g.lignes.length, 'correction intégrée', 'corrections intégrées')}</span>
                  </header>
                  <ul className="adco-lignes">{g.lignes.map(ligneVue)}</ul>
                </section>
              ))}
          </div>
        </div>
      )}
    </div>
  )
}

// ---------------------------------------------------------------------------------------------------------------
// Une ligne
// ---------------------------------------------------------------------------------------------------------------

const LIBELLE_ETAT: Record<EtatCorrection, string> = {
  'en-ligne': 'en ligne',
  'mise-de-cote': 'mise de côté',
  'a-archiver': 'intégrée',
  retiree: 'retirée',
  archivee: 'archivée',
}

const SOUS_ETAT: Record<EtatCorrection, string> = {
  'en-ligne': 'à intégrer',
  'mise-de-cote': 'texte d’origine changé dans le code',
  'a-archiver': 'déjà dans le code · à archiver',
  retiree: 'retour au texte d’origine',
  archivee: 'dans le code',
}

function lienChapitre(l: LigneCorrection): string {
  return `/${l.niveau}/${l.chapitre}${l.lieu.ancre}`
}

function LigneVue({
  l,
  idBase,
  revoirOuvert,
  historiqueOuvert,
  occupe,
  onRevoir,
  onHistorique,
  onArchiver,
  detail,
}: {
  l: LigneCorrection
  idBase: string
  revoirOuvert: boolean
  historiqueOuvert: boolean
  occupe: boolean
  onRevoir: () => void
  onHistorique: () => void
  onArchiver: () => void
  detail: ReactNode
}) {
  const nb = l.versions.length
  return (
    <li className={`adco-ligne etat-${l.etat}`} data-correction={l.version.id} data-etat={l.etat}>
      <div className="adco-rangee">
        <div className="adco-ou">
          <strong>{l.lieu.titre}</strong>
          <span>{l.lieu.sousTitre}</span>
          {l.deplacee && <span className="adco-deplacee">texte retrouvé ailleurs dans le point</span>}
        </div>
        <div className="adco-change">
          <span className="sr-only">Ce qui a changé : </span>
          <ResumeChangement l={l} />
        </div>
        <div className="adco-quand">
          <time dateTime={l.version.cree_le}>{dateHeureCourte(l.version.cree_le)}</time>
          {nb > 1 && <span className="admin-meta">{nb} versions</span>}
        </div>
        <div className="adco-etat">
          <span className={`adco-pastille ${l.etat}`}>
            <span className="adco-point" aria-hidden="true" />
            {LIBELLE_ETAT[l.etat]}
          </span>
          <span className="adco-sous-etat">{SOUS_ETAT[l.etat]}</span>
        </div>
        <div className="adco-actions">
          {l.etat === 'mise-de-cote' ? (
            <button
              type="button"
              id={`${idBase}-revoir`}
              className="carnet-bouton adco-revoir"
              aria-expanded={revoirOuvert}
              aria-controls={`${idBase}-detail`}
              onClick={onRevoir}
            >
              Revoir <span aria-hidden="true">›</span>
            </button>
          ) : (
            <Link className="carnet-bouton adco-voir" to={lienChapitre(l)} aria-label={`Voir dans le chapitre : ${l.lieu.titre}`}>
              Voir <span aria-hidden="true">›</span>
            </Link>
          )}
          {l.etat === 'a-archiver' && (
            <button type="button" className="carnet-bouton adco-archiver" disabled={occupe} onClick={onArchiver}>
              Marquer comme intégrée
            </button>
          )}
          <button
            type="button"
            className="carnet-bouton adco-historique"
            aria-expanded={historiqueOuvert}
            aria-controls={`${idBase}-historique`}
            aria-label={`Historique de ce texte (${nb > 1 ? `${nb} versions` : '1 version'})`}
            title="Historique"
            onClick={onHistorique}
          >
            <IconeHorloge />
          </button>
        </div>
      </div>
      {historiqueOuvert && <Historique l={l} id={`${idBase}-historique`} />}
      {revoirOuvert && (
        <div id={`${idBase}-detail`} className="adco-detail">
          {detail}
        </div>
      )}
    </li>
  )
}

/** Segments d'une comparaison, rendus en RichText (KaTeX) ; `voir` : types montrés. */
function Diff({ segs, voir = ['=', '-', '+'] }: { segs: SegmentDiff[]; voir?: SegmentDiff['t'][] }) {
  return (
    <>
      {segs
        .filter((s) => voir.includes(s.t))
        .map((s, k) =>
          s.t === '=' ? (
            <RichText key={k} text={s.s} />
          ) : s.t === '-' ? (
            <del key={k} className="adco-del">
              <span className="sr-only">[retiré : </span>
              <RichText text={s.s} />
              <span className="sr-only">]</span>
            </del>
          ) : (
            <ins key={k} className="adco-ins">
              <span className="sr-only">[ajouté : </span>
              <RichText text={s.s} />
              <span className="sr-only">]</span>
            </ins>
          ),
        )}
    </>
  )
}

function ResumeChangement({ l }: { l: LigneCorrection }) {
  const v = l.version
  if (v.nature === 'masquer')
    return (
      <span className="adco-puce-nature">
        <IconeOeilBarre />
        {v.valeur === 'oui' ? 'bloc masqué pour les élèves' : 'bloc de nouveau visible'}
      </span>
    )
  if (v.valeur === null) return <span className="adco-puce-nature">{v.nature === 'ajout' ? 'ajout supprimé' : 'retour au texte d’origine'}</span>
  if (v.nature === 'ajout')
    return (
      <span className="adco-texte">
        <ins className="adco-ins">
          <span className="sr-only">[ajouté : </span>
          <RichText text={v.valeur} />
          <span className="sr-only">]</span>
        </ins>
      </span>
    )
  const avant = v.origine ?? l.texteActuel
  return <span className="adco-texte">{avant === null ? <Diff segs={[{ t: '+', s: v.valeur }]} /> : <Diff segs={resumeDiff(diffMots(avant, v.valeur))} />}</span>
}

function Historique({ l, id }: { l: LigneCorrection; id: string }) {
  return (
    <div id={id} className="adco-historique-liste">
      <p className="adco-sous-titre">Historique de ce texte ({l.versions.length > 1 ? `${l.versions.length} versions` : '1 version'}, plus récente d’abord)</p>
      <ol>
        {l.versions.map((v, k) => (
          <li key={v.id}>
            <span className="admin-meta">
              {dateHeureCourte(v.cree_le)}
              {k === 0 ? ' · en vigueur' : ''}
              {v.etat === 'integree' ? ' · archivée' : ''}
            </span>
            <span className="adco-texte">
              {v.nature === 'masquer' ? (
                v.valeur === 'oui' ? 'Bloc masqué pour les élèves' : 'Bloc de nouveau visible'
              ) : v.valeur === null ? (
                <em>{v.nature === 'ajout' ? 'Ajout supprimé' : 'Retour au texte d’origine'}</em>
              ) : (
                <RichText text={v.valeur} />
              )}
            </span>
          </li>
        ))}
      </ol>
    </div>
  )
}

// ---------------------------------------------------------------------------------------------------------------
// Correction mise de côté (planche 6)
// ---------------------------------------------------------------------------------------------------------------

function PanneauMiseDeCote({
  l,
  idBase,
  occupe,
  edition,
  confirmer,
  onEditer,
  onTexte,
  onAnnulerEdition,
  onEnregistrerEdition,
  onConfirmer,
  onAnnulerConfirmation,
  onValiderConfirmation,
  onPlusTard,
  onArchiver,
}: {
  l: LigneCorrection
  idBase: string
  occupe: boolean
  edition: { texte: string; erreur: string | null } | null
  confirmer: Confirmer['action'] | null
  onEditer: (texte: string) => void
  onTexte: (texte: string) => void
  onAnnulerEdition: () => void
  onEnregistrerEdition: (texte: string) => void
  onConfirmer: (a: Confirmer['action']) => void
  onAnnulerConfirmation: () => void
  onValiderConfirmation: () => void
  onPlusTard: () => void
  onArchiver: () => void
}) {
  const v = l.version
  const ch = findChapter(l.niveau, l.chapitre)
  const date = dateJour(v.cree_le)
  const possible = versionReappliquee(l, ch, v.valeur ?? '') !== null
  const voir = (
    <Link className="carnet-bouton" to={lienChapitre(l)}>
      Voir dans le chapitre
    </Link>
  )
  const archiver = (
    <button type="button" className="profil-lien-bouton adco-deja" disabled={occupe} onClick={onArchiver}>
      C’est déjà dans le code : marquer comme intégrée
    </button>
  )

  const confirmation = (action: Confirmer['action'], titre: string, texte: string, bouton: string, danger: boolean) =>
    confirmer === action && (
      <ConfirmationDansPage titre={titre} texte={texte} confirmer={bouton} danger={danger} occupe={occupe} onConfirmer={onValiderConfirmation} onAnnuler={onAnnulerConfirmation} />
    )

  // ----- texte -----
  if (v.nature === 'texte') {
    const actuel = l.texteActuel
    if (actuel === null || !l.chapitreConnu) {
      return (
        <div className="adco-cote">
          <p className="adco-cote-titre">
            <span className="adco-exclam" aria-hidden="true">!</span> Ce texte n’existe plus dans le code
          </p>
          <p className="adco-explication">
            {l.chapitreConnu
              ? 'Le passage que vous aviez corrigé a été retiré ou déplacé dans le code. Votre correction n’est plus affichée.'
              : 'Ce chapitre n’existe plus dans le code. Votre correction n’est plus affichée.'}
          </p>
          <div className="adco-colonnes une">
            <div className="adco-colonne">
              <p className="adco-sous-titre">Votre correction · {date}</p>
              <p className="adco-texte">{v.valeur && <RichText text={v.valeur} />}</p>
            </div>
          </div>
          {confirmation('abandonner', 'Abandonner cette correction ?', 'Elle ne sera plus proposée. Elle reste dans l’historique de ce texte.', 'Abandonner', true)}
          {!confirmer && (
            <div className="admin-actions">
              <button type="button" id={`${idBase}-abandonner`} className="carnet-bouton" onClick={() => onConfirmer('abandonner')}>
                Abandonner cette correction
              </button>
              {l.chapitreConnu && voir}
              <button type="button" className="carnet-bouton adco-tard" onClick={onPlusTard}>
                Plus tard
              </button>
            </div>
          )}
          {archiver}
        </div>
      )
    }
    const origine = v.origine
    const segV = origine !== null ? diffMots(origine, v.valeur ?? '') : [{ t: '+' as const, s: v.valeur ?? '' }]
    const segA = origine !== null ? diffMots(origine, actuel) : [{ t: '=' as const, s: actuel }]
    const fusion = origine !== null && v.valeur !== null ? fusionnerTextes(origine, v.valeur, actuel) : { texte: v.valeur ?? '', gardes: 0, ecartes: 0 }
    return (
      <div className="adco-cote">
        <p className="adco-cote-titre">
          <span className="adco-exclam" aria-hidden="true">!</span> Votre correction est mise de côté
        </p>
        <p className="adco-explication">
          Le texte d’origine de ce passage a changé dans le code depuis votre correction du {date}. Pour ne rien écraser, les élèves voient le{' '}
          <strong>nouveau texte du code</strong>, pas votre correction. À vous de choisir.
        </p>
        <div className="adco-colonnes">
          <div className="adco-colonne">
            <p className="adco-sous-titre">Texte d’origine quand vous avez corrigé</p>
            <p className="adco-texte">{origine !== null ? <Diff segs={segV} voir={['=', '-']} /> : <em>non enregistré</em>}</p>
          </div>
          <div className="adco-colonne">
            <p className="adco-sous-titre">Votre correction · {date}</p>
            <p className="adco-texte">
              <Diff segs={segV} voir={['=', '+']} />
            </p>
          </div>
          <div className="adco-colonne">
            <p className="adco-sous-titre">Nouveau texte du code</p>
            <p className="adco-texte">
              <Diff segs={segA} voir={['=', '+']} />
            </p>
          </div>
        </div>
        {edition ? (
          <EditeurTexte
            idBase={idBase}
            texte={edition.texte}
            erreur={edition.erreur}
            occupe={occupe}
            libelle="Texte qui sera appliqué sur le nouveau texte du code (vous pouvez le modifier)"
            bouton="Enregistrer et réappliquer"
            onTexte={onTexte}
            onAnnuler={onAnnulerEdition}
            onEnregistrer={onEnregistrerEdition}
          />
        ) : (
          <div className="adco-proposition">
            <p className="adco-sous-titre">Proposition : nouveau texte du code + votre correction</p>
            <p className="adco-texte">
              <RichText text={fusion.texte} />
            </p>
            <p className="admin-meta">
              {fusion.ecartes > 0
                ? 'Le code avait aussi changé le passage que vous aviez corrigé : c’est votre version de ce passage qui est proposée. Relisez avant d’enregistrer.'
                : fusion.gardes > 0
                  ? 'Votre correction reprend sa place ; les autres changements du nouveau texte du code sont gardés.'
                  : 'Votre correction, telle quelle.'}
            </p>
          </div>
        )}
        {confirmation('garder', 'Garder le nouveau texte du code ?', 'Votre correction ne sera plus appliquée. Elle reste dans l’historique de ce texte.', 'Garder le nouveau texte', false)}
        {!edition && !confirmer && (
          <div className="admin-actions">
            <button type="button" id={`${idBase}-reappliquer`} className="carnet-bouton principal adco-reappliquer" disabled={!possible || occupe} onClick={() => onEditer(fusion.texte)}>
              Réappliquer sur le nouveau texte…
            </button>
            <button type="button" id={`${idBase}-garder`} className="carnet-bouton" onClick={() => onConfirmer('garder')}>
              Garder le nouveau texte du code
            </button>
            <button type="button" className="carnet-bouton adco-tard" onClick={onPlusTard}>
              Plus tard
            </button>
          </div>
        )}
        <div className="adco-pied-cote">
          {voir}
          {archiver}
        </div>
      </div>
    )
  }

  // ----- ajout / masquage : le bloc d'ancrage a changé ou n'existe plus -----
  const ajout = v.nature === 'ajout'
  return (
    <div className="adco-cote">
      <p className="adco-cote-titre">
        <span className="adco-exclam" aria-hidden="true">!</span>{' '}
        {ajout ? 'Le bloc où vous aviez ajouté un paragraphe a changé ou n’existe plus' : 'Le bloc que vous aviez masqué a changé ou n’existe plus'}
      </p>
      <p className="adco-explication">
        {l.lieu.titre} · {l.lieu.sousTitre} : {ajout ? 'votre paragraphe n’est plus affiché.' : 'le masquage n’est plus appliqué (les élèves voient le bloc s’il existe encore).'}
      </p>
      {ajout && v.valeur && (
        <blockquote className="adco-citation">
          <RichText text={v.valeur} />
        </blockquote>
      )}
      {possible && l.texteActuel && (
        <p className="admin-meta">
          Bloc actuel à cet endroit : « <RichText text={debutTexte(l.texteActuel, 90)} /> »
        </p>
      )}
      {edition ? (
        <EditeurTexte
          idBase={idBase}
          texte={edition.texte}
          erreur={edition.erreur}
          occupe={occupe}
          libelle="Paragraphe ajouté après le bloc actuel (vous pouvez le modifier)"
          bouton="Enregistrer et réappliquer"
          onTexte={onTexte}
          onAnnuler={onAnnulerEdition}
          onEnregistrer={onEnregistrerEdition}
        />
      ) : null}
      {ajout
        ? confirmation('abandonner', 'Abandonner cet ajout ?', 'Le paragraphe ne sera plus proposé. Il reste dans l’historique.', 'Abandonner cet ajout', true)
        : confirmation('abandonner', 'Abandonner ce masquage ?', 'Le bloc reste visible pour les élèves. Le masquage reste dans l’historique.', 'Abandonner ce masquage', true)}
      {!ajout && confirmation('masquer', 'Masquer le bloc actuel ?', `Les élèves ne verront plus le bloc « ${debutTexte(l.texteActuel ?? '', 60)} ».`, 'Masquer ce bloc', false)}
      {!edition && !confirmer && (
        <div className="admin-actions">
          {possible &&
            (ajout ? (
              <button type="button" id={`${idBase}-reappliquer`} className="carnet-bouton principal adco-reappliquer" disabled={occupe} onClick={() => onEditer(v.valeur ?? '')}>
                Réappliquer après le bloc actuel…
              </button>
            ) : (
              <button type="button" id={`${idBase}-masquer`} className="carnet-bouton principal adco-reappliquer" disabled={occupe} onClick={() => onConfirmer('masquer')}>
                Masquer le bloc actuel…
              </button>
            ))}
          {l.chapitreConnu && (
            <Link className="carnet-bouton" to={lienChapitre(l)}>
              {ajout ? 'Choisir un nouvel endroit dans le chapitre' : 'Voir dans le chapitre'}
            </Link>
          )}
          <button type="button" id={`${idBase}-abandonner`} className="carnet-bouton" onClick={() => onConfirmer('abandonner')}>
            {ajout ? 'Abandonner cet ajout' : 'Abandonner ce masquage'}
          </button>
          <button type="button" className="carnet-bouton adco-tard" onClick={onPlusTard}>
            Plus tard
          </button>
        </div>
      )}
      {archiver}
    </div>
  )
}

function EditeurTexte({
  idBase,
  texte,
  erreur,
  occupe,
  libelle,
  bouton,
  onTexte,
  onAnnuler,
  onEnregistrer,
}: {
  idBase: string
  texte: string
  erreur: string | null
  occupe: boolean
  libelle: string
  bouton: string
  onTexte: (t: string) => void
  onAnnuler: () => void
  onEnregistrer: (t: string) => void
}) {
  const ref = useRef<HTMLTextAreaElement>(null)
  useEffect(() => ref.current?.focus(), [])
  return (
    <div
      className="adco-editeur"
      role="group"
      aria-labelledby={`${idBase}-editeur`}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.preventDefault()
          e.stopPropagation()
          onAnnuler()
        }
      }}
    >
      <label id={`${idBase}-editeur`} htmlFor={`${idBase}-champ`} className="adco-sous-titre">
        {libelle}
      </label>
      <textarea
        id={`${idBase}-champ`}
        ref={ref}
        className="adco-champ"
        value={texte}
        rows={5}
        aria-invalid={erreur ? true : undefined}
        aria-describedby={erreur ? `${idBase}-erreur` : `${idBase}-aide`}
        onChange={(e) => onTexte(e.target.value)}
      />
      <p id={`${idBase}-aide`} className="admin-meta">
        Formules entre <code>$…$</code>, gras entre <code>**…**</code>, comme dans le reste du cours. Échap : annuler.
      </p>
      {erreur && (
        <p id={`${idBase}-erreur`} className="compte-erreur-champ" role="alert">
          {erreur}
        </p>
      )}
      <p className="adco-sous-titre">Aperçu (ce que verront les élèves)</p>
      <p className="adco-texte adco-apercu-eleve">{texte.trim() ? <RichText text={texte} /> : <em>vide</em>}</p>
      <div className="admin-actions">
        <button type="button" className="carnet-bouton" onClick={onAnnuler}>
          Annuler
        </button>
        <button type="button" className="carnet-bouton principal" disabled={occupe} onClick={() => onEnregistrer(texte)}>
          {bouton}
        </button>
      </div>
    </div>
  )
}

/** Confirmation intégrée à la page (jamais `window.confirm`) : focus sur « Annuler », Échap annule. */
function ConfirmationDansPage({ titre, texte, confirmer, danger, occupe, onConfirmer, onAnnuler }: { titre: string; texte: string; confirmer: string; danger: boolean; occupe: boolean; onConfirmer: () => void; onAnnuler: () => void }) {
  const id = useId()
  const annuler = useRef<HTMLButtonElement>(null)
  useEffect(() => annuler.current?.focus(), [])
  return (
    <div
      className={`adco-confirmation${danger ? ' danger' : ''}`}
      role="group"
      aria-labelledby={`${id}-titre`}
      aria-describedby={`${id}-texte`}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.preventDefault()
          e.stopPropagation()
          onAnnuler()
        }
      }}
    >
      <p id={`${id}-titre`} className="adco-confirmation-titre">
        {titre}
      </p>
      <p id={`${id}-texte`}>{texte}</p>
      <div className="admin-actions">
        <button type="button" className="carnet-bouton adco-annuler" ref={annuler} onClick={onAnnuler}>
          Annuler
        </button>
        <button type="button" className={`carnet-bouton plein adco-confirmer${danger ? ' admin-bouton-danger' : ' principal'}`} disabled={occupe} onClick={onConfirmer}>
          {confirmer}
        </button>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------------------------------------------
// Petits morceaux
// ---------------------------------------------------------------------------------------------------------------

/** Copie dans le presse-papiers ; faux si refusé (l'appelant montre alors le texte à copier à la main). */
async function copierDansPressePapiers(texte: string): Promise<boolean> {
  try {
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(texte)
      return true
    }
  } catch {
    // permission refusée, page non sécurisée… : repli ci-dessous
  }
  const zone = document.createElement('textarea')
  zone.value = texte
  zone.setAttribute('readonly', '')
  zone.style.position = 'fixed'
  zone.style.top = '0'
  zone.style.opacity = '0'
  document.body.appendChild(zone)
  zone.select()
  let ok = false
  try {
    ok = document.execCommand('copy')
  } catch {
    ok = false
  }
  zone.remove()
  return ok
}

function IconeCopier() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <rect x="9" y="9" width="12" height="12" rx="2" />
      <path d="M5 15V5a2 2 0 0 1 2-2h10" />
    </svg>
  )
}

function IconeHorloge() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  )
}

function IconeOeilBarre() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" />
      <path d="m3 3 18 18" />
    </svg>
  )
}

/** Icône du bandeau (crayon). */
export function IconeCorrections() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" />
    </svg>
  )
}
