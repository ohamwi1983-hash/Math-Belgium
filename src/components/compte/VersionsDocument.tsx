import { useEffect, useId, useRef, useState } from 'react'
import type { SupabaseClient } from '@supabase/supabase-js'
import type { PlanCoffre } from '../../lib/compteDonnees'
import { messageErreur } from '../../lib/compteValidation'
import { libelleMotif, VERSIONS_MAX } from '../../lib/documentConception'
import { listerVersions, MESSAGE_0021, revenirAVersion, type VersionPlan } from '../../lib/documentConceptionDonnees'

function dateHeure(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const jour = d.toLocaleDateString('fr-BE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  return `${jour} à ${d.getHours()} h ${String(d.getMinutes()).padStart(2, '0')}`
}

/**
 * Section « Versions » de la fiche du coffre (0021, 09/12/2026) : chaque « Enregistrer » du panneau garde une version
 * (10 au plus) ; « Revenir à cette version » (confirmation DANS la fiche, Échap = annuler) rend au document ses
 * réglages et ses exercices de ce moment (mêmes graines). Seules les dates sont lues ; le contenu à la demande.
 */
export function VersionsDocument({ client, plan, occupe, onRevenu }: { client: SupabaseClient; plan: PlanCoffre; occupe: boolean; onRevenu: (plan: PlanCoffre, message: string) => void }) {
  const id = useId()
  const [etat, setEtat] = useState<{ statut: 'chargement' } | { statut: 'absent' } | { statut: 'erreur'; texte: string } | { statut: 'ok'; versions: VersionPlan[] }>({ statut: 'chargement' })
  const [aConfirmer, setAConfirmer] = useState<VersionPlan | null>(null)
  const [enCours, setEnCours] = useState(false)
  const [erreur, setErreur] = useState<string | null>(null)
  const annuler = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    let fini = false
    setEtat({ statut: 'chargement' })
    setAConfirmer(null)
    setErreur(null)
    listerVersions(client, plan.id)
      .then((r) => !fini && setEtat(r.actif ? { statut: 'ok', versions: r.versions } : { statut: 'absent' }))
      .catch((e) => !fini && setEtat({ statut: 'erreur', texte: messageErreur(e) }))
    return () => {
      fini = true
    }
  }, [client, plan.id, plan.modifie_le])

  useEffect(() => {
    if (aConfirmer) annuler.current?.focus()
  }, [aConfirmer])

  async function revenir(v: VersionPlan) {
    setEnCours(true)
    setErreur(null)
    try {
      const nouveau = await revenirAVersion(client, plan.id, v.id)
      setAConfirmer(null)
      onRevenu(nouveau, `« ${nouveau.titre} » est revenu à la version ${v.numero} (${dateHeure(v.enregistre_le)}). La version d’avant reste dans la liste ; figez à nouveau les questions si vous voulez les imprimer depuis cette fiche.`)
    } catch (e) {
      setErreur(e instanceof Error && !('code' in e) ? e.message : messageErreur(e))
    } finally {
      setEnCours(false)
    }
  }

  return (
    <section className="coffre-fiche-bloc coffre-versions" aria-labelledby={`${id}-t`} data-bloc="versions">
      <h3 id={`${id}-t`} className="coffre-etiquette-bloc">
        Versions
      </h3>
      {etat.statut === 'chargement' && <p className="coffre-note">Lecture des versions…</p>}
      {etat.statut === 'absent' && <p className="coffre-note">{MESSAGE_0021}</p>}
      {etat.statut === 'erreur' && (
        <p className="coffre-note" role="alert">
          {etat.texte}
        </p>
      )}
      {etat.statut === 'ok' && etat.versions.length === 0 && (
        <p className="coffre-note">Aucune version gardée pour l’instant : chaque fois que vous enregistrerez ce document depuis le panneau, une version sera gardée ({VERSIONS_MAX} au plus).</p>
      )}
      {etat.statut === 'ok' && etat.versions.length > 0 && (
        <>
          <ol className="coffre-versions-liste">
            {etat.versions.map((v, i) => (
              <li key={v.id} className={aConfirmer?.id === v.id ? 'actif' : undefined}>
                <span className="coffre-versions-texte">
                  <b>Version {v.numero}</b> · {dateHeure(v.enregistre_le)}
                  <span className="coffre-versions-motif"> · {libelleMotif(v.motif)}{v.titre !== plan.titre ? ` · « ${v.titre} »` : ''}</span>
                </span>
                {i === 0 ? (
                  <span className="coffre-versions-actuelle">la plus récente</span>
                ) : (
                  <button type="button" className="carnet-bouton" disabled={occupe || enCours} onClick={() => setAConfirmer(v)} aria-expanded={aConfirmer?.id === v.id}>
                    Revenir à cette version
                  </button>
                )}
              </li>
            ))}
          </ol>
          {aConfirmer && (
            <div
              className="profil-confirmation coffre-confirmation"
              role="group"
              aria-labelledby={`${id}-c`}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  e.preventDefault()
                  e.stopPropagation()
                  setAConfirmer(null)
                }
              }}
            >
              <p id={`${id}-c`} className="profil-confirmation-titre">
                Revenir à la version {aConfirmer.numero} ({dateHeure(aConfirmer.enregistre_le)}) ?
              </p>
              <p>Le document reprend les réglages et les exercices de ce moment (mêmes graines). La version actuelle reste dans la liste : vous pourrez y revenir.</p>
              <div className="profil-actions">
                <button ref={annuler} type="button" className="carnet-bouton" onClick={() => setAConfirmer(null)}>
                  Annuler
                </button>
                <button type="button" className="carnet-bouton principal" disabled={enCours} onClick={() => void revenir(aConfirmer)}>
                  {enCours ? 'Retour en cours…' : 'Revenir à cette version'}
                </button>
              </div>
            </div>
          )}
          <p className="coffre-note">{VERSIONS_MAX} versions au plus par document : la plus ancienne part quand une nouvelle arrive.</p>
        </>
      )}
      {erreur && (
        <p className="coffre-note" role="alert">
          {erreur}
        </p>
      )}
    </section>
  )
}
