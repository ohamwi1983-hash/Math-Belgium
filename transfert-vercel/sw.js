// Service worker « tueur » de l'ancienne adresse (math-belgium.vercel.app), 13/12/2026 — le site a déménagé sur
// math-belgium.com (Cloudflare). L'ancien service worker du site (Workbox) vérifie `/sw.js` à chaque visite et est
// remplacé par celui-ci, qui : s'active tout de suite, vide tous les caches de l'ancienne adresse, se désinscrit, puis
// recharge les onglets ouverts — qui tombent alors sur la page de transfert (index.html), sans service worker.
self.addEventListener('install', () => {
  self.skipWaiting()
})

self.addEventListener('activate', (evenement) => {
  evenement.waitUntil(
    (async () => {
      try {
        const cles = await caches.keys()
        await Promise.all(cles.map((cle) => caches.delete(cle)))
      } catch {}
      try {
        await self.clients.claim()
      } catch {}
      try {
        await self.registration.unregister()
      } catch {}
      const fenetres = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
      for (const fenetre of fenetres) {
        try {
          await fenetre.navigate(fenetre.url)
        } catch {}
      }
    })(),
  )
})
