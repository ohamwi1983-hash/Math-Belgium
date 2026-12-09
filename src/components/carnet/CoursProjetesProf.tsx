import { useCallback, useEffect, useId, useRef, useState } from 'react'
import type { SupabaseClient } from '@supabase/supabase-js'
import type { Classe } from '../../lib/carnet'
import { listerCoursClasse, placePdf, renouvelerUrls, retirerCours, type CoursProjeteProf } from '../../lib/projection/publicationsCours'
import { coursParChapitre, tailleLisible } from '../../lib/projection/synchroAnnotations'

const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre']
const JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi']
function dateJour(iso: string): string {
  const d = new Date(`${iso}T12:00:00Z`)
  if (Number.isNaN(d.getTime())) return iso
  const j = d.getUTCDate()
  return `${JOURS[d.getUTCDay()]} ${j === 1 ? '1er' : j} ${MOIS[d.getUTCMonth()]}`
}

/**
 * Page des élèves du carnet (`/carnet/classe/:id/eleves`) — « Cours projetés publiés » (09/12/2026, 0020) : les
 * projections annotées publiées pour cette classe, par chapitre, plus récentes d'abord, avec « Retirer » (la
 * publication ET son PDF ; confirmation dans la page) et la place occupée par les PDF (250 Mo au plus). Les URL
 * signées des PDF bientôt expirées sont renouvelées à l'ouverture.
 */
export function CoursProjetesProf({ client, classe }: { client: SupabaseClient; classe: Classe }) {
  const id = useId()
  const [etat, setEtat] = useState<{ vue: 'chargement' } | { vue: 'absente' } | { vue: 'erreur'; texte: string } | { vue: 'ok'; cours: CoursProjeteProf[]; place: number | null }>({ vue: 'chargement' })
  const [confirmer, setConfirmer] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const annuler = useRef<HTMLButtonElement>(null)

  const charger = useCallback(async () => {
    const r = await listerCoursClasse(client, classe.id)
    if (r.etat === 'absente') return setEtat({ vue: 'absente' })
    if (r.etat === 'erreur') return setEtat({ vue: 'erreur', texte: r.message })
    setEtat({ vue: 'ok', cours: r.cours, place: await placePdf(client) })
  }, [client, classe.id])

  useEffect(() => {
    void charger()
    void renouvelerUrls(client, classe.id)
  }, [charger, client, classe.id])

  useEffect(() => {
    if (confirmer) annuler.current?.focus()
  }, [confirmer])

  if (etat.vue === 'chargement') return null
  return (
    <section className="pce-bloc pce-cours" aria-labelledby={`${id}-h`}>
      <h3 id={`${id}-h`}>Cours projetés publiés</h3>
      {etat.vue === 'absente' ? (
        <p className="pce-aide">
          Pour publier vos projections annotées sur cette page, collez le fichier <code>supabase/migrations/0020_annotations_projection.sql</code> dans l’éditeur SQL de Supabase (SQL Editor → New query →
          coller → Run).
        </p>
      ) : etat.vue === 'erreur' ? (
        <p className="compte-erreur-champ" role="alert">
          {etat.texte}
        </p>
      ) : etat.cours.length === 0 ? (
        <p className="pce-aide">Rien de publié. En quittant une projection faite pour la {classe.nom}, le site vous propose de publier vos annotations ici.</p>
      ) : (
        <>
          <p className="pce-aide">
            Vos élèves les revoient en lecture seule (et en PDF) depuis la page de la classe, aussi sous chaque séance du jour. Copies figées : vos annotations de travail continuent sans rien changer ici.
            {etat.place !== null && ` PDF publiés (toutes classes) : ${tailleLisible(etat.place)} sur 250 Mo.`}
          </p>
          {coursParChapitre(etat.cours).map((g) => (
            <div key={g.chapitre} className="pce-cours-groupe">
              <h4>{g.titre || g.chapitre}</h4>
              <ul className="pce-cours-liste">
                {g.cours.map((c) => {
                  const cp = c as CoursProjeteProf
                  return (
                    <li key={c.id} className="pce-cours-ligne">
                      <span className="pce-cours-date">{dateJour(c.jour)}</span>
                      <span className="pce-cours-pdf">{cp.pdfTaille ? `PDF ${tailleLisible(cp.pdfTaille)}` : 'sans PDF'}</span>
                      {confirmer === c.id ? (
                        <span className="pce-confirmer" role="group" aria-label="Retirer ce cours ?">
                          <span>Retirer ce cours (et son PDF) de la page des élèves ?</span>
                          <button
                            type="button"
                            className="compte-bouton compte-bouton-danger"
                            onClick={async () => {
                              const err = await retirerCours(client, cp)
                              setConfirmer(null)
                              setMessage(err ?? 'Cours retiré de la page des élèves.')
                              await charger()
                            }}
                          >
                            Retirer
                          </button>
                          <button
                            type="button"
                            ref={annuler}
                            className="compte-bouton compte-bouton-secondaire"
                            onClick={() => setConfirmer(null)}
                            onKeyDown={(e) => {
                              if (e.key === 'Escape') setConfirmer(null)
                            }}
                          >
                            Annuler
                          </button>
                        </span>
                      ) : (
                        <button type="button" className="compte-bouton compte-bouton-secondaire" onClick={() => setConfirmer(c.id)} aria-label={`Retirer le cours du ${dateJour(c.jour)}`}>
                          Retirer
                        </button>
                      )}
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </>
      )}
      {message && (
        <p className="compte-message" role="status">
          {message}
        </p>
      )}
    </section>
  )
}
