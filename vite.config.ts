import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'
import { readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

// Dossier de sortie réel (`--outDir` des builds de test compris), lu par le tri du précache ci-dessous.
let dossierSortie = resolve('dist')

// Mode « Énoncé complet » des générateurs (17/12/2026, `src/lib/modeExercices.ts`) : liste des générateurs qui ont un
// adaptateur papier, lue dans le SOURCE du registre (clés `gen1:`, `'6gen1':`, `REGISTRE_56['56gen14'] =`) pour que la page
// d'un générateur sache, sans charger le registre (≈ 2 Mo), si l'interrupteur s'affiche. Toujours à jour : recalculée à
// chaque build. Contrôle : `scripts/verif-enonce-complet/purs.test.ts` (même liste que le registre chargé).
function generateursEnonceComplet(): string[] {
  const source = readFileSync(resolve('src/lib/evaluationAdapterRegistry.ts'), 'utf8')
  const ids = new Set<string>()
  for (const m of source.matchAll(/^\s+'?([0-9a-z]*gen\d+)'?\s*:/gm)) ids.add(m[1])
  for (const m of source.matchAll(/REGISTRY_[0-9A-Z]+\['([0-9a-z]*gen\d+)'\]\s*=/g)) ids.add(m[1])
  return [...ids].sort()
}

// https://vite.dev/config/
export default defineConfig({
  define: { __GENERATEURS_ENONCE_COMPLET__: JSON.stringify(generateursEnonceComplet()) },
  plugins: [
    react(),
    { name: 'retenir-dossier-sortie', configResolved: (c) => { dossierSortie = resolve(c.root, c.build.outDir) } },
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'icons/apple-touch-icon.png'],
      manifest: {
        name: 'Chapitres de maths — FWB',
        short_name: 'Maths FWB',
        description: 'Chapitres de cours de mathématiques interactifs pour la FWB (4e, 5e, 6e).',
        lang: 'fr',
        theme_color: '#ffffff',
        background_color: '#ffffff',
        display: 'standalone',
        start_url: '/',
        scope: '/',
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Contenu de cours mis à jour régulièrement (voir l'historique de commits) — `autoUpdate`
        // ci-dessus fait réactiver le nouveau service worker sans prompt manuel, et les assets
        // bâtis par Vite sont tous suffixés par un hash de contenu, donc un déploiement n'entre
        // jamais en collision avec le cache précédent.
        cleanupOutdatedCaches: true,
        // 28/11/2026 (« je vois toujours l'ancienne version ») : avant, TOUTE navigation était servie par
        // l'`index.html` précaché (NavigationRoute, cache d'abord) → ancienne page + ancien paquet, la
        // nouvelle version n'arrivant qu'après le rechargement du service worker suivant. Désormais les
        // pages HTML sont demandées au réseau (`NetworkOnly`, comme un site sans service worker ; Workbox
        // n'admet `networkTimeoutSeconds` qu'avec `NetworkFirst`) ; l'`index.html` précaché ne sert que hors
        // connexion — jamais une page gardée d'une version plus ancienne, dont
        // le paquet ne serait plus dans le précache. `directoryIndex: null` :
        // `/` ne doit pas tomber sur l'`index.html` précaché (la route du précache passe avant les autres).
        // Rechargement d'une page déjà ouverte : `src/lib/miseAJourSite.ts`.
        // 02/12/2026 (compte Vercel suspendu : 1 000 000 de requêtes CDN dépassées sur 30 jours) : avant, le précache
        // contenait TOUS les js/css (≈ 1 580 fichiers, ≈ 30 Mo), retéléchargés par chaque appareil à la première visite
        // et en grande partie après CHAQUE déploiement. Désormais : seulement le squelette — `index.html` et les
        // fichiers qu'il charge d'office (script d'entrée, modulepreload, feuilles de style) ; tout le reste (chapitres
        // à la demande, générateurs, ateliers, projection, polices) est gardé AU PASSAGE (`CacheFirst` ci-dessous,
        // fichiers à empreinte donc immuables) : hors connexion, ce qui a déjà été ouvert reste disponible. Ne pas
        // revenir à un précache de tous les fichiers.
        globPatterns: ['**/*.{js,css}', 'index.html'],
        manifestTransforms: [
          async (entrees) => {
            let html = ''
            try {
              html = readFileSync(join(dossierSortie, 'index.html'), 'utf8')
            } catch {
              return { manifest: entrees, warnings: ['index.html introuvable : précache complet gardé'] }
            }
            const garder = entrees.filter((e) => e.url === 'index.html' || html.includes(`/${e.url}`) || !/\.(js|css)$/.test(e.url))
            return { manifest: garder, warnings: [] }
          },
        ],
        navigateFallback: null,
        directoryIndex: null,
        runtimeCaching: [
          {
            urlPattern: ({ request }) => request.mode === 'navigate',
            handler: 'NetworkOnly',
            options: {
              precacheFallback: { fallbackURL: 'index.html' },
            },
          },
          {
            // Fichiers à empreinte (`/assets/…-<hash>.js|css|woff2|…`) : immuables, gardés quand la page les demande.
            urlPattern: ({ url, sameOrigin }) => sameOrigin && url.pathname.startsWith('/assets/'),
            handler: 'CacheFirst',
            options: {
              cacheName: 'fichiers-du-site',
              expiration: { maxEntries: 400, maxAgeSeconds: 60 * 24 * 60 * 60, purgeOnQuotaError: true },
              cacheableResponse: { statuses: [200] },
              // 13/12/2026 (Cloudflare : un fichier absent renvoie la page d'accueil, 200 `text/html`, pas une 404) :
              // jamais de page HTML gardée à la place d'un fichier de `/assets/` — sinon un ancien morceau disparu
              // resterait cassé dans le cache 60 jours. La page, elle, recharge une fois (`lib/miseAJourSite.ts`,
              // `morceauIntrouvable`). Fonction recopiée telle quelle dans `sw.js` : rien d'extérieur à elle.
              plugins: [
                {
                  cacheWillUpdate: async ({ response }) =>
                    response && response.status === 200 && !(response.headers.get('content-type') || '').includes('text/html') ? response : null,
                },
              ],
            },
          },
        ],
        // Le paquet principal contient le texte de TOUS les chapitres (chaptersIndex les importe
        // statiquement) : il a dépassé la limite par défaut de 2 Mio en novembre 2026, ce qui fait
        // échouer le build (le fichier ne serait plus précaché, donc plus disponible hors ligne).
        // Si la limite devait encore être atteinte, charger le contenu des chapitres à la demande.
        // 28/11/2026 : 4 Mio → 6 Mio avant la réécriture « français simple » + lexiques de tous les
        // chapitres (paquet principal à 4,0 Mo, ≈ 190 ko de marge seulement).
        // 13/12/2026 : 6 Mio → 10 Mio — paquet principal à 5,8 Mo en production (6,3 Mo dans le build de test, qui
        // échouait déjà), avec les chapitres « Orthogonalité dans l'espace » et « Géométrie vectorielle » à venir.
        maximumFileSizeToCacheInBytes: 10 * 1024 * 1024,
      },
    }),
  ],
})
