// « Choisir les pages à partager » (13/12/2026) : tests purs (`purs-choix-pages.test.ts`), chargés par Vite (SSR).
//   node scripts/verif-projection/tester-choix-pages.mjs
import { createServer } from 'vite'

const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, entries: [] } })
let ko = 1
try {
  const { resultat } = await vite.ssrLoadModule('/scripts/verif-projection/purs-choix-pages.test.ts')
  console.log(`${resultat.ok} vérifications réussies, ${resultat.ko} échec(s)`)
  ko = resultat.ko
} finally {
  await vite.close()
}
process.exit(ko ? 1 : 0)
