import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import 'katex/dist/katex.min.css'
// Polices d'IMPRESSION des chapitres, servies par le site lui-même (pas Google Fonts) : un
// `@font-face` de même origine est recopié et inliné par l'export « Télécharger ce chapitre »
// (`lib/export/buildHtml.ts`), ce qui n'est pas possible avec une feuille Google cross-origin.
// Sous-ensemble latin seulement (français, « − », tirets) ; le navigateur ne télécharge un fichier
// que lorsqu'un élément l'utilise réellement, donc rien de plus à l'écran.
// - Andika : impression normale (choix de l'utilisateur) ;
// - Atkinson Hyperlegible : impression aménagée (même police que les évaluations aménagées).
import '@fontsource/andika/latin-400.css'
import '@fontsource/andika/latin-700.css'
import '@fontsource/andika/latin-400-italic.css'
import '@fontsource/andika/latin-700-italic.css'
import '@fontsource/atkinson-hyperlegible/latin-400.css'
import '@fontsource/atkinson-hyperlegible/latin-700.css'
import './index.css'
// Confort de lecture (panneau « Aa », thèmes, réglages) — après `index.css` : `.claude/rules/cote-eleve.md`.
import './lecture.css'
import App from './App.tsx'
import { appliquerReglages, reglagesCourants } from './lib/reglagesLecture'
import { surveillerFormulesDebordantes } from './lib/formulesDebordantes'
import { morceauIntrouvable, nouvelleVersionActive, surveillerRetourOnglet } from './lib/miseAJourSite'

// Réception des données de l'ancienne adresse en cours (script en ligne d'`index.html`, `#mb-transfert=`) : l'application
// ne démarre PAS — elle pourrait écrire des valeurs par défaut avant l'import, et la page va se recharger aussitôt après.
const transfertEnCours = (window as Window & { __mbTransfert?: boolean }).__mbTransfert === true

if (!transfertEnCours) {
  // Sans cet appel explicite, `vite-plugin-pwa` injecte un script d'enregistrement minimal
  // (juste `serviceWorker.register(...)`, sans aucune détection/rechargement automatique sur mise à
  // jour) — le contenu du site se mettant à jour régulièrement (voir historique de commits), un
  // visiteur qui revient sur un onglet déjà ouvert resterait sinon bloqué sur l'ancien bundle en
  // cache jusqu'à une fermeture/réouverture complète de l'onglet. `registerSW({ immediate: true })`
  // active la vraie logique de `registerType: 'autoUpdate'` (vite.config.ts) : rechargement
  // automatique dès qu'un nouveau service worker prend la main.
  //
  // 28/11/2026 : les pages HTML sont demandées au réseau d'abord (`vite.config.ts`), la page s'ouvre donc
  // déjà à jour ; `onNeedReload` remplace le rechargement systématique par `nouvelleVersionActive` (ne
  // recharge que si la page affichée est ancienne) — voir `lib/miseAJourSite.ts`.
  registerSW({
    immediate: true,
    onNeedReload: () => void nouvelleVersionActive(),
    onRegisteredSW: (_url, r) => {
      if (r) surveillerRetourOnglet(() => void r.update().catch(() => {}))
    },
  })

  // L'application a démarré : on retire la garde du filet de sécurité de index.html, pour qu'il
  // puisse rejouer une récupération si un problème survient plus tard dans le même onglet.
  try {
    sessionStorage.removeItem('recovery-reload')
  } catch {
    // stockage indisponible (navigation privée stricte…) : sans conséquence
  }

  // Réglages de lecture de l'élève : déjà posés avant l'affichage par le script en ligne d'`index.html` ;
  // réappliqués ici (couleur de la barre du navigateur, police OpenDyslexic chargée si elle est choisie).
  appliquerReglages(reglagesCourants())
  surveillerFormulesDebordantes()

  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )

  // Un morceau du site chargé à la demande est introuvable (ancien morceau retiré par un déploiement : Cloudflare répond
  // alors par la page d'accueil, pas par une erreur 404) : recharger la page une fois — voir `lib/miseAJourSite.ts`.
  window.addEventListener('vite:preloadError', morceauIntrouvable)
}
