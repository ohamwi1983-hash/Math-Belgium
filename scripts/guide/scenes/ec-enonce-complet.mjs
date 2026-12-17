/*
 * Captures du guide pour le mode « Énoncé complet » des générateurs (17/12/2026) — préfixe `ec-` :
 * - `ec-eleve` (élève, téléphone, build de PRODUCTION) : un générateur en « Énoncé complet », résolution détaillée ouverte
 *   (`src/content/guide/deplies/eleve-entrainer.ts`, carte « Pas à pas ou énoncé complet ») ;
 * - `ec-classe` (professeur, build de test + faux Supabase) : « Exercices en ligne » de la page des élèves, « Énoncé complet »
 *   choisi (`deplies/professeur-page-classe.ts`).
 * Usage : node scripts/guide/capturer.mjs --test <build de test> --prod <dist> ec-eleve ec-classe
 */
import { DOMAINE_SITE } from '../../adresse-site.mjs'

export function scenes(o) {
  const { pause, MAINTENANT, C6B } = o

  return [
    {
      id: 'ec-eleve',
      qui: 'eleve',
      mobile: true,
      url: null,
      reperes: {},
      qualite: 0.66,
      async preparer(p, base) {
        await p.clock.setFixedTime(new Date(MAINTENANT))
        await p.goto(base + '/guide', { waitUntil: 'domcontentloaded' })
        await p.evaluate(() => {
          try {
            localStorage.setItem('generateur:mode', 'enonce-complet')
          } catch {}
        })
        await p.goto(base + '/entrainement/4e/gen1', { waitUntil: 'networkidle' }).catch(() => {})
        await p.waitForSelector('.ec-enonce', { timeout: 60000 })
        await pause(p, 800)
        await p.locator('button:visible', { hasText: 'Voir la résolution détaillée' }).first().click()
        await pause(p, 900)
        // Cadre 1,4 : l'énoncé, la réponse finale et le début de la résolution détaillée.
        const el = p.locator('.ec-enonce')
        await el.evaluate((e) => window.scrollBy(0, e.getBoundingClientRect().top - 80))
        await pause(p, 500)
        const bb = await el.boundingBox()
        const v = p.viewportSize()
        const h = Math.min(v.height, Math.round(v.width * 1.4))
        this.cadre = [0, Math.max(0, Math.min(v.height - h, Math.round(bb.y - 12))), v.width, h]
      },
    },
    {
      id: 'ec-classe',
      qui: 'prof',
      vue: [1280, 1100],
      url: null,
      reperes: {},
      async preparer(p, base) {
        await p.clock.setFixedTime(new Date(MAINTENANT))
        await p.goto(base + '/guide', { waitUntil: 'domcontentloaded' })
        await p.evaluate(() => {
          try {
            localStorage.setItem('espace:visite', '1')
          } catch {}
        })
        await p.goto(`${base}/carnet/classe/${C6B}/eleves`, { waitUntil: 'networkidle' }).catch(() => {})
        await p.waitForSelector('.pce-mode', { timeout: 60000 })
        await pause(p, 800)
        await p.locator('.pce-mode label', { hasText: 'Énoncé complet' }).click()
        await pause(p, 1500)
        // L'adresse du serveur local (sous le QR code) devient celle du site, comme pour les scènes `pb-*`.
        await p.evaluate((domaine) => {
          const it = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
          for (let n = it.nextNode(); n; n = it.nextNode()) if (/localhost:\d+/.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(/localhost:\d+/g, domaine)
        }, DOMAINE_SITE)
        const el = p.locator('.pce-mode')
        await el.evaluate((e) => window.scrollBy(0, e.getBoundingClientRect().top - 330))
        await pause(p, 400)
        const bb = await el.boundingBox()
        const l = 990
        const h = Math.round(l * 0.5625)
        const v = p.viewportSize()
        this.cadre = [Math.max(0, Math.min(v.width - l, Math.round(bb.x + bb.width / 2 - l / 2))), Math.max(0, Math.round(bb.y - 300)), l, h]
      },
    },
  ]
}
