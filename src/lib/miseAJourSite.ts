// Nouvelle version du site : quand recharger la page (voir `vite.config.ts`, `workbox`).
//
// Les pages HTML sont demandées au réseau (la page gardée ne sert que hors connexion) : un chargement
// normal montre donc déjà la dernière version. Le nouveau service worker, lui, s'installe quelques secondes
// plus tard et prend la main (`activated`) : `vite-plugin-pwa` rechargerait alors la page à chaque
// déploiement, même quand elle est déjà à jour — un élève qui a commencé un exercice le perdrait.
// Ici, on ne recharge que si la page affichée est vraiment ancienne (son script principal n'est plus
// celui du site) : tout de suite si elle vient de s'ouvrir, sinon au prochain changement de page ou au
// retour sur l'onglet après une longue absence — jamais pendant une projection.

/** Script principal de la page affichée (`/assets/index-<empreinte>.js`). */
function scriptPrincipal(doc: Document): string | null {
  const s = doc.querySelector<HTMLScriptElement>('script[type="module"][src*="/assets/"]')
  return s ? new URL(s.src, location.href).pathname : null
}

/** La page affichée est-elle plus ancienne que le site en ligne ? (sans réseau : on ne sait pas → non) */
export async function pageAncienne(): Promise<boolean> {
  const actuel = scriptPrincipal(document)
  if (!actuel) return false
  try {
    const rep = await fetch('/', { cache: 'no-store' })
    if (!rep.ok) return false
    const html = await rep.text()
    const enLigne = scriptPrincipal(new DOMParser().parseFromString(html, 'text/html'))
    return !!enLigne && enLigne !== actuel
  } catch {
    return false
  }
}

let enAttente = false
/** Moment (`performance.now()`) où la page a été ouverte ou retrouvée après une longue absence. */
let ouverte = 0

function enProjection(): boolean {
  // Page de projection, ou générateur projeté dans son iframe (`?projection=1`, « Projeter un exercice ») : un
  // rechargement effacerait la saisie de la classe.
  return /\/projeter\/?$/.test(location.pathname) || new URLSearchParams(location.search).get('projection') === '1' || document.documentElement.hasAttribute('data-projection-generateur')
}

/** Appelé quand un nouveau service worker a pris la main. */
export async function nouvelleVersionActive(): Promise<void> {
  if (!(await pageAncienne())) return
  // Page ouverte (ou retrouvée après une longue absence) il y a moins de 15 s : rien n'est commencé.
  if (performance.now() - ouverte < 15000 && !enProjection()) {
    location.reload()
    return
  }
  enAttente = true
}

/** Changement de page dans le site (React Router) : recharger si une nouvelle version attend. */
export function changementDePage(): void {
  if (enAttente && !enProjection()) location.reload()
}

/** Onglet caché au moins 30 min puis revenu : chercher une nouvelle version (téléphones : onglet restauré). */
export function surveillerRetourOnglet(verifier: () => void): void {
  let cacheDepuis = 0
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      cacheDepuis = Date.now()
      return
    }
    if (cacheDepuis && Date.now() - cacheDepuis >= 30 * 60 * 1000) {
      if (enAttente && !enProjection()) location.reload()
      else {
        ouverte = performance.now()
        verifier()
      }
    }
    cacheDepuis = 0
  })
}

// ---------- Morceau introuvable (13/12/2026, Cloudflare) ----------
//
// Chez Cloudflare (`wrangler.jsonc`, `not_found_handling: single-page-application`), un fichier absent n'est pas une
// erreur 404 : la page d'accueil est renvoyée (200, `text/html`). Une page ouverte AVANT un déploiement qui charge ensuite
// un morceau (`/assets/…-<ancienne empreinte>.js`, retiré par ce déploiement) reçoit donc du HTML : l'`import()` échoue et
// Vite émet `vite:preloadError`. On recharge alors la page (nouvelle version, nouveaux morceaux) — UNE fois : une seconde
// panne dans les 5 minutes laisse l'erreur suivre son cours (jamais de boucle de rechargements). Jamais en projection
// (un rechargement effacerait la saisie de la classe, même règle que `nouvelleVersionActive`). Le service worker, lui, ne
// garde jamais une réponse HTML pour un fichier de `/assets/` (`vite.config.ts`, `cacheWillUpdate`).
const CLE_MORCEAU = 'morceau-introuvable'
const DELAI_ENTRE_RECHARGEMENTS = 5 * 60 * 1000

/** Écouteur de `vite:preloadError` (`main.tsx`). */
export function morceauIntrouvable(evenement: Event): void {
  if (enProjection()) return
  try {
    const avant = Number(sessionStorage.getItem(CLE_MORCEAU) || 0)
    if (Date.now() - avant < DELAI_ENTRE_RECHARGEMENTS) return
    sessionStorage.setItem(CLE_MORCEAU, String(Date.now()))
  } catch {
    return // sans stockage, pas de garde contre une boucle : on ne recharge pas
  }
  evenement.preventDefault()
  location.reload()
}
