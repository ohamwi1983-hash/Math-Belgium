import '../components/carnet/carnet.css'
import '../components/compte/profil.css'
import '../components/compte/admin.css'
import { CapsulesVocales } from '../components/capsules/CapsulesVocales'
import { EnTeteCompte, PageCompte, PageReservee } from '../components/compte/PageReservee'
import { estConnecteActif, useCompte } from '../lib/compteContexte'

/**
 * `/admin/capsules` — outil « Capsules vocales » (prompteur + enregistreur de voix) de l'administrateur.
 * Même garde que `/admin` : `PageReservee admin` (sans session → `/connexion?retour=…`, compte désactivé →
 * message, professeur non administrateur → « Page réservée à l'administrateur du site »), Supabase non
 * configuré → « Connexion indisponible ». `noindex` (`PageCompte`), jamais pré-rendue (absente de
 * `scripts/routes.mjs`), chargée à la demande (`lazy` dans `App.tsx`). L'outil lui-même n'appelle JAMAIS
 * Supabase ni le réseau : tout reste dans le navigateur (voir `components/capsules/CapsulesVocales.tsx`).
 */
export function AdminCapsulesPage() {
  return (
    <PageCompte titre="Capsules vocales" surtitre="Administration" large sansTete>
      <TeteDeRepli />
      <PageReservee admin>
        <CapsulesVocales />
      </PageReservee>
    </PageCompte>
  )
}

/** Titre tant que la page n'est pas prête (le bandeau de l'outil porte le `<h1>` une fois l'administrateur reconnu). */
function TeteDeRepli() {
  const compte = useCompte()
  return estConnecteActif(compte) && compte.profil.est_admin ? null : <EnTeteCompte titre="Capsules vocales" surtitre="Administration" />
}
