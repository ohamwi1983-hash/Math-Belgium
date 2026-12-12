import { useEffect, useId, useRef, useState, useSyncExternalStore } from 'react'
import { Link } from 'react-router-dom'
import type { DonneesEspace } from '../../lib/espaceProfesseur'
import { useOrdreChapitres } from '../../lib/ordreChapitres'
import {
  avancement,
  etapesPremiersPas,
  evaluationAnnoncee,
  EVENEMENT_PREMIERS_PAS,
  masquerPremiersPas,
  ordrePasse,
  passerOrdre,
  premiersPasMasques,
  projectionLancee,
} from '../../lib/premiersPas'
import { IconeTrait } from './IconesEspace'
import './premiers-pas.css'

/** Re-rendu quand un repère local change (cet onglet : événement maison ; autres onglets : `storage`). */
function abonner(f: () => void): () => void {
  const surStockage = (e: StorageEvent) => {
    if (!e.key || e.key.startsWith('espace:')) f()
  }
  window.addEventListener(EVENEMENT_PREMIERS_PAS, f)
  window.addEventListener('storage', surStockage)
  return () => {
    window.removeEventListener(EVENEMENT_PREMIERS_PAS, f)
    window.removeEventListener('storage', surStockage)
  }
}

function useReperesLocaux(uid: string): { masque: boolean; ordrePasse: boolean; projection: boolean } {
  // Une chaîne (valeur stable pour `useSyncExternalStore`), relue à chaque changement.
  const brut = useSyncExternalStore(
    abonner,
    () => `${premiersPasMasques(uid) ? 1 : 0}${ordrePasse(uid) ? 1 : 0}${projectionLancee() ? 1 : 0}`,
    () => '000',
  )
  return { masque: brut[0] === '1', ordrePasse: brut[1] === '1', projection: brut[2] === '1' }
}

/**
 * Carte « Premiers pas » du tableau de bord (maquette « premiers » du 27/11/2026) : six étapes cochées
 * d'après les données réelles (`lib/premiersPas.ts`), barre « n sur 6 », le bouton principal sur la
 * première étape à faire, un bouton discret sur les autres, « Passer cette étape » pour l'ordre des
 * chapitres (facultatif), « Masquer » (mémorisé, réaffichable depuis Réglages). Rien tant que les données
 * ne sont pas lues (pas de clignotement) ; rien quand tout est fait.
 */
export function CartePremiersPas({ donnees, ecoles, uid }: { donnees: DonneesEspace | null; ecoles: number; uid: string }) {
  const id = useId()
  const ordre = useOrdreChapitres()
  const reperes = useReperesLocaux(uid)
  const [vientDeMasquer, setVientDeMasquer] = useState(false)
  const [ouvert, setOuvert] = useState(false)
  const note = useRef<HTMLParagraphElement>(null)
  useEffect(() => {
    if (vientDeMasquer) note.current?.focus()
  }, [vientDeMasquer])

  if (!donnees || ordre.etat === 'chargement') return null
  if (reperes.masque) {
    return vientDeMasquer ? (
      <p className="pp-masque-note" ref={note} tabIndex={-1} role="status">
        Premiers pas masqués. Vous pouvez les réafficher dans <Link to="/profil#premiers-pas">Réglages</Link>.
      </p>
    ) : null
  }

  const horaireSaisi = donnees.horaire.actif && donnees.horaire.grilles.some((g) => donnees.horaire.cases.some((c) => c.ecole_id === g.ecole_id))
  const etapes = etapesPremiersPas({
    ecoles,
    classes: donnees.classes,
    horaireSaisi,
    ordreEnregistre: ordre.etat === 'active' && ordre.ordre !== null,
    ordrePasse: reperes.ordrePasse,
    projectionLancee: reperes.projection,
    evaluationAnnoncee: evaluationAnnoncee(donnees.agenda.actif ? donnees.agenda.evenements : [], donnees.seances),
  })
  const { faites, total, courante, fini } = avancement(etapes)
  if (fini) return null

  // Habillage du 02/12/2026 : UNE ligne (anneau « n/6 », prochaine étape, son bouton plein, « Voir les 6 étapes »,
  // « Masquer ») ; les six étapes se déplient sous la ligne, sans second bouton plein.
  const r = 18
  const tour = 2 * Math.PI * r
  const prochaine = courante ? `${courante.titre.charAt(0).toLowerCase()}${courante.titre.slice(1)}${courante.cle === 'ordre' ? ' (facultatif)' : ''}` : ''
  return (
    <section className={`ep-carte pp${ouvert ? ' ouvert' : ''}`} aria-labelledby={`${id}-titre`} data-visite="premiers-pas">
      <div className="pp-ligne">
        <span
          className="pp-anneau"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={faites}
          aria-valuetext={`${faites} étape${faites > 1 ? 's' : ''} faite${faites > 1 ? 's' : ''} sur ${total}`}
          aria-labelledby={`${id}-titre`}
        >
          <svg width="44" height="44" viewBox="0 0 44 44" aria-hidden="true" focusable="false">
            <circle cx="22" cy="22" r={r} fill="none" className="pp-anneau-piste" strokeWidth="5" />
            <circle cx="22" cy="22" r={r} fill="none" className="pp-anneau-plein" strokeWidth="5" strokeLinecap="round" strokeDasharray={`${(tour * faites) / total} ${tour}`} transform="rotate(-90 22 22)" />
          </svg>
          <span className="pp-anneau-texte" aria-hidden="true">
            {faites}/{total}
          </span>
        </span>
        <div className="pp-corps">
          <p className="pp-titre-ligne">
            <strong id={`${id}-titre`} className="pp-titre">
              Premiers pas
            </strong>
            {' · '}
            {faites} réglage{faites > 1 ? 's' : ''} sur {total}
          </p>
          {courante && <p className="pp-prochaine">Prochaine étape : {prochaine}.</p>}
        </div>
        <div className="pp-act">
          {courante && (
            <Link className="ep-bouton principal pp-principal" to={courante.action.to}>
              {courante.action.libelle} <IconeTrait nom="chevron" taille={16} />
            </Link>
          )}
          <button type="button" className="ep-bouton discret pp-voir" aria-expanded={ouvert} aria-controls={`${id}-etapes`} onClick={() => setOuvert((o) => !o)}>
            {ouvert ? 'Replier les étapes' : `Voir les ${total} étapes`}
          </button>
          <button
            type="button"
            className="ep-bouton discret pp-masquer"
            onClick={() => {
              setVientDeMasquer(true)
              masquerPremiersPas(uid, true)
            }}
          >
            Masquer<span className="carnet-sr"> les premiers pas</span>
          </button>
        </div>
      </div>
      <div className="pp-deplie" id={`${id}-etapes`} hidden={!ouvert}>
      <p className="pp-intro">Six réglages pour que le site travaille pour vous. Chaque étape ouvre le bon écran ; vous revenez ici ensuite. Environ 10&nbsp;minutes en tout.</p>
      <ol className="pp-etapes">
        {etapes.map((e) => {
          const enCours = courante?.cle === e.cle
          return (
            <li key={e.cle} className={`pp-etape${e.fait ? ' fait' : ''}${enCours ? ' courante' : ''}`} aria-current={enCours ? 'step' : undefined}>
              <span className="pp-num" aria-hidden="true">
                {e.fait ? '✓' : e.numero}
              </span>
              <div className="pp-etape-corps">
                <h3 className="pp-etape-titre">
                  <span className="carnet-sr">Étape {e.numero} : </span>
                  {e.titre}
                  {e.fait && <span className="carnet-sr"> — fait</span>}
                </h3>
                <p className="pp-etape-phrase">{e.phrase}</p>
                {!e.fait && (
                  <p className="pp-etape-actions">
                    <Link className={`ep-bouton pp-secondaire${enCours ? ' pp-etape-bouton-courant' : ''}`} to={e.action.to}>
                      {e.action.libelle} <IconeTrait nom="chevron" taille={16} />
                    </Link>
                    {e.cle === 'ordre' && (
                      <button type="button" className="pp-passer" onClick={() => passerOrdre(uid)}>
                        Passer cette étape
                      </button>
                    )}
                  </p>
                )}
              </div>
            </li>
          )
        })}
      </ol>
      </div>
      <p className="carnet-sr" aria-live="polite">
        {faites} étape{faites > 1 ? 's' : ''} sur {total} faite{faites > 1 ? 's' : ''}.
      </p>
    </section>
  )
}

/** Ligne de Réglages : « Premiers pas masqués — Réafficher sur le tableau de bord » (rien s'ils sont visibles). */
export function ReafficherPremiersPas({ uid }: { uid: string }) {
  const reperes = useReperesLocaux(uid)
  const id = useId()
  const [fait, setFait] = useState(false)
  if (!reperes.masque && !fait) return null
  return (
    <section className="profil-carte ep-ancre" id="premiers-pas" aria-labelledby={`${id}-titre`}>
      <div className="profil-carte-tete">
        <h2 id={`${id}-titre`}>Premiers pas</h2>
      </div>
      <div className="profil-carte-corps">
        {reperes.masque ? (
          <>
            <p className="profil-intro">Vous avez masqué la carte « Premiers pas » du tableau de bord (six réglages de départ, cochés tout seuls quand c'est fait).</p>
            <div className="profil-actions">
              <button
                type="button"
                className="carnet-bouton"
                onClick={() => {
                  setFait(true)
                  masquerPremiersPas(uid, false)
                }}
              >
                Réafficher sur le tableau de bord
              </button>
            </div>
          </>
        ) : (
          <p className="profil-intro" role="status">
            C'est fait : la carte « Premiers pas » est de retour sur le <Link to="/espace">tableau de bord</Link> (tant qu'il reste une étape à faire).
          </p>
        )}
      </div>
    </section>
  )
}

