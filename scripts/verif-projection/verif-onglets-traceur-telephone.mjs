// Vérification (09/12/2026) : chaque onglet du traceur sur téléphone 844 × 390, 870 × 400 et 1 280 × 720 — aucun bloc sous la colonne
// d'onglets, pas de défilement en largeur, panneau dans l'écran. Usage : node scripts/verif-projection/verif-onglets-traceur-telephone.mjs <build|dev> <captures>
import { join } from 'node:path'
const { contexte, navigateur, projeter, serveur } = await import('/home/user/Math-Belgium/scripts/verif-projection/commun.mjs')
const [, , BUILD, SORTIE] = process.argv
await serveur(BUILD)
const browser = await navigateur()
let ko = 0
for (const [l, h] of [[844, 390], [870, 400], [1280, 720]]) {
  const { page, erreurs } = await contexte(browser, { largeur: l, hauteur: h, dsf: 2, toucher: l < 900 })
  await projeter(page, '/6e-6h/coniques/projeter?etapes=excentricite')
  await page.keyboard.press('b'); await page.waitForTimeout(600)
  await page.locator('.blanc-fond').first().click()
  await page.getByRole('menuitemradio', { name: /^Repère \(traceur\)/ }).click(); await page.waitForTimeout(300)
  await page.mouse.move(300, 200)
  if ((await page.locator('.traceur-onglet').count()) === 0) await page.locator('.blanc-traceur').first().click()
  const noms = await page.locator('.traceur-onglet').allTextContents()
  for (const nom of noms) {
    await page.locator('.traceur-onglet', { hasText: nom }).first().click(); await page.waitForTimeout(350)
    const m = await page.evaluate(() => {
      const pal = document.querySelector('.projection-palette--traceur')
      const ong = pal.querySelector('.traceur-onglets').getBoundingClientRect()
      const blocsEl = [...pal.querySelectorAll('.traceur-bloc')].filter((b) => b.offsetParent); const blocs = blocsEl.map((b) => b.getBoundingClientRect()); 
      const pr = pal.getBoundingClientRect()
      const chev = pal.classList.contains('compacte') ? blocs.filter((b) => b.left < ong.right - 1).length : 0
      return { compacte: pal.classList.contains('compacte'), chev, debordeX: pal.scrollWidth > pal.clientWidth + 1, horsEcran: pr.right > innerWidth + 1 }
    })
    const bon = m.chev === 0 && !m.debordeX && !m.horsEcran
    if (!bon) ko++
    console.log(`${l}x${h} ${nom.trim().padEnd(10)} ${bon ? 'ok' : 'KO'} ${JSON.stringify(m)}`)
    if (l === 844 && /Lieu|Valeurs|Courbes|Points/.test(nom)) await page.screenshot({ path: join(SORTIE, `${nom.trim()}-${l}.png`) })
  }
  if (erreurs.length) { ko++; console.log('erreurs', erreurs.slice(0, 2)) }
}
console.log(ko ? `${ko} défaut(s)` : '0 défaut')
await browser.close(); process.exit(0)
