/*
 * Vérification Playwright (07/12/2026) — signalé par le professeur : « dans la projection sur smartphone, je n'arrive pas à
 * accéder au reste du menu en bas à droite, il dépasse la largeur de l'écran ». Téléphone en paysage (844 × 390, toucher) et
 * en portrait (390 × 844), PC 1 280 : la barre ne dépasse jamais l'écran, ses boutons défilent, « Quitter » est atteignable.
 * Usage : node scripts/verif-projection/verif-barre-telephone.mjs <build|dev> <dossier des captures>
 */
import { mkdir } from 'node:fs/promises'
import { capture, compteur, contexte, navigateur, projeter, serveur } from './commun.mjs'

const [, , BUILD, CAPTURES = 'captures-barre'] = process.argv
await mkdir(CAPTURES, { recursive: true })
const { verifier, bilan } = compteur()
const srv = await serveur(BUILD)
const browser = await navigateur()
const CHAPITRE = '/6e-6h/primitives-integrales/projeter'
try {
  for (const [nom, largeur, hauteur, toucher] of [['paysage', 844, 390, true], ['portrait', 390, 844, true], ['pc', 1280, 720, false]]) {
    const { ctx, page, erreurs } = await contexte(browser, { largeur, hauteur, toucher, dsf: 2 })
    await projeter(page, CHAPITRE)
    await page.mouse.move(200, 200)
    await page.mouse.move(210, 205)
    await page.waitForTimeout(300)
    const m = await page.evaluate(() => {
      const b = document.querySelector('.projection-barre').getBoundingClientRect()
      const d = document.querySelector('.projection-barre-defile')
      const q = document.querySelector('.projection-barre [aria-label="Quitter la projection"]')
      return { droite: b.right, l: innerWidth, sw: document.documentElement.scrollWidth, deborde: d.scrollWidth > d.clientWidth + 1, dq: q.getBoundingClientRect().right }
    })
    verifier(m.droite <= m.l + 0.5 && m.sw <= m.l, `${nom} : la barre tient dans l’écran (${Math.round(m.droite)} ≤ ${m.l}, page ${m.sw})`)
    await capture(page, CAPTURES, `barre-${nom}-debut`)
    // Faire défiler les boutons jusqu'au bout : « Quitter » visible et cliquable.
    await page.locator('.projection-barre-defile').evaluate((d) => (d.scrollLeft = d.scrollWidth))
    await page.waitForTimeout(200)
    const q = page.locator('.projection-barre [aria-label="Quitter la projection"]')
    const r = await q.boundingBox()
    verifier(r && r.x >= 0 && r.x + r.width <= largeur + 0.5, `${nom} : « Quitter » atteint après défilement (${r && Math.round(r.x + r.width)} ≤ ${largeur})${m.deborde ? '' : ' (pas de défilement nécessaire)'}`)
    const suiv = page.locator('.projection-barre [aria-label="Suivant"]')
    await suiv.click()
    await page.waitForTimeout(300)
    const compteur = await page.locator('.projection-compteur').textContent()
    verifier(/^2 \//.test((compteur ?? '').trim()), `${nom} : « Suivant » fonctionne après défilement (${compteur})`)
    await capture(page, CAPTURES, `barre-${nom}-fin`)
    verifier(erreurs.length === 0, `${nom} : 0 erreur console (${erreurs.join(' | ')})`)
    await ctx.close()
  }
} finally {
  await browser.close()
  srv.close?.()
  bilan()
}
