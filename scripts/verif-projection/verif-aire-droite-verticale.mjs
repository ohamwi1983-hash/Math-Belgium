/*
 * Vérification Playwright (07/12/2026) — signalé par le professeur : « f(x) = x, la droite x = 3 : ça ne veut pas sélectionner
 * l'aire entre ces courbes ; même avec y = 0 ». « Toucher une zone » : y = x, x = 3 (équation), l'axe → A₁ = 9/2 ; puis sans
 * l'axe, avec y = 0 tapé → 9/2. Captures en dsf 2. NON importé par l'application.
 * Usage : node scripts/verif-projection/verif-aire-droite-verticale.mjs <build> <dossier des captures>
 */
import { mkdir } from 'node:fs/promises'
import { capture, compteur, contexte, ecran, navigateur, projeter, serveur } from './commun.mjs'

const [, , BUILD, CAPTURES = 'captures-aire-droite'] = process.argv
await mkdir(CAPTURES, { recursive: true })
const { verifier, bilan } = compteur()
const srv = await serveur(BUILD)
const browser = await navigateur()
const CHAPITRE = '/4e/fonction-second-degre/projeter?etapes=etudier'
const PX = (x, y) => [640 + 40 * x, 360 - 40 * y]
const resultats = (p) => p.locator('.onglet-aire .aire-resultat').evaluateAll((els) => els.map((e) => e.getAttribute('data-tex') ?? ''))
async function ouvrirTraceur(p) {
  if ((await p.locator('.traceur-onglet').count()) === 0) {
    await p.mouse.move(300, 200)
    await p.mouse.move(320, 210)
    await p.waitForTimeout(200)
    await p.locator('.blanc-traceur').first().click()
    await p.waitForTimeout(250)
  }
}
async function onglet(p, nom) {
  await ouvrirTraceur(p)
  await p.locator('.traceur-onglet', { hasText: nom }).click()
  await p.waitForTimeout(250)
}
async function tracer(p, s) {
  await onglet(p, 'Courbes')
  await p.locator('.traceur-bloc--saisie .traceur-saisie').first().fill(s)
  await p.getByRole('button', { name: 'Tracer' }).click()
  await p.waitForTimeout(350)
}
async function toucher(p, pt) {
  const [x, y] = await ecran(p, PX(...pt))
  await p.mouse.click(x, y)
  await p.waitForTimeout(400)
}
const { page, erreurs } = await contexte(browser, { largeur: 1280, hauteur: 720, dsf: 2 })
try {
  await projeter(page, CHAPITRE)
  await page.keyboard.press('b')
  await page.waitForTimeout(600)
  await page.locator('.blanc-fond').first().click()
  await page.getByRole('menuitemradio', { name: /^Repère \(traceur\)/ }).click()
  await page.waitForTimeout(300)
  await tracer(page, 'x')
  await tracer(page, 'x = 3')
  await onglet(page, 'Aire')
  await page.getByRole('radio', { name: 'Toucher une zone' }).click()
  await page.waitForTimeout(250)
  await toucher(page, [2, 0.5])
  let r = await resultats(page)
  const msg = (await page.locator('.aire-message').textContent().catch(() => '')) ?? ''
  verifier(r.length === 1 && r[0].includes('\\frac{9}{2}'), `y = x, x = 3 et l’axe : A₁ = 9/2 (« ${r[0] ?? msg} »)`)
  await capture(page, CAPTURES, 'zone-x-droite-x3-axe')
  // Sans l'axe : la zone n'est plus fermée ; avec y = 0 tapé, elle l'est de nouveau.
  await page.getByLabel('L’axe des x compte comme un bord').uncheck()
  await page.waitForTimeout(300)
  await tracer(page, 'y = 0')
  await onglet(page, 'Aire')
  await toucher(page, [2, 0.7])
  r = await resultats(page)
  verifier(r.some((t) => t.includes('\\frac{9}{2}')), `Sans l’axe, avec y = 0 tapé : 9/2 (${r.join(' | ')})`)
  verifier(erreurs.length === 0, `0 erreur console (${erreurs.join(' | ')})`)
  await capture(page, CAPTURES, 'zone-x-droite-x3-y0')
} finally {
  await browser.close()
  srv.close?.()
  bilan()
}
