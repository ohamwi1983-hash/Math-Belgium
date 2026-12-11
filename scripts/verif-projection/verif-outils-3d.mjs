/*
 * Vérification Playwright du lot 3 des traceurs 3D (11/12/2026) : fond « Espace (3D) » — ombre au soleil (curseurs α, θ animés,
 * construction, piquet, pyramide), patron animé (cube 0 / 50 / 100 %, cylindre, cône), deux droites (cas du cours, sécantes,
 * saisie illisible gardée), trois plans (6e : un point, une droite, prisme, parallèles ; absent en 4e), tour automatique (arrêté
 * par un toucher, relancé), rechargement, export PowerPoint (notes) / PDF relus, deux écrans (animations et tour au même
 * instant), 0 erreur console. Captures 1 280 × 720, dsf 2. NON importé par l'application.
 * Usage : node scripts/verif-projection/verif-outils-3d.mjs <build> <dossier des captures>
 */
import { mkdir, stat, writeFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { BASE, capture, compteur, contexte, lireConserve, navigateur, projeter, serveur } from './commun.mjs'

const [, , BUILD, CAPTURES = 'captures-outils-3d'] = process.argv
if (!BUILD) {
  console.error('Usage : node scripts/verif-projection/verif-outils-3d.mjs <build> <captures>')
  process.exit(1)
}
await mkdir(CAPTURES, { recursive: true })
const { verifier, bilan } = compteur()
const srv = await serveur(BUILD)
const browser = await navigateur()
const CH4 = '/4e/geometrie-dans-espace/projeter?etapes=section'
const CLE4 = '4e/geometrie-dans-espace'
const CH6 = '/6e-6h/coniques/projeter?etapes=excentricite'

const reveiller = async (p) => {
  await p.mouse.move(300, 200)
  await p.mouse.move(320, 210)
  await p.waitForTimeout(200)
}
async function ouvrirEspace(p, zone = '') {
  await p.keyboard.press('b')
  await p.waitForTimeout(600)
  await reveiller(p)
  await p.locator(`${zone} .blanc-fond`).first().click()
  await p.getByRole('menuitemradio', { name: /^Espace \(3D\)/ }).click()
  await p.waitForTimeout(400)
}
async function panneau(p) {
  if ((await p.locator('.projection-palette--espace').count()) === 0) {
    await reveiller(p)
    await p.locator('.blanc-3d').first().click()
    await p.waitForTimeout(200)
  }
}
async function onglet(p, nom) {
  await panneau(p)
  await p.locator('.espace-onglet', { hasText: nom }).click()
  await p.waitForTimeout(150)
}
const puce = (p, nom) => p.locator('.espace-puces').getByRole('button', { name: nom, exact: true })
const roles = (p, prefixe, zone = '') => p.locator(`${zone} .espace-svg [data-role]`).evaluateAll((els, pre) => els.map((e) => e.getAttribute('data-role')).filter((r) => r.startsWith(pre)), prefixe)
const info = async (p, role, ligne = 0, zone = '') => {
  const l = p.locator(`${zone} .espace-svg [data-role="${role}"] text[data-ligne="${ligne}"]`)
  return (await l.count()) ? ((await l.first().textContent()) ?? '').trim() : ''
}
const alphaLu = async (p, zone = '') => Number((await info(p, 'info-ombre', 0, zone)).match(/α = ([\d,]+)°/)?.[1]?.replace(',', '.') ?? NaN)
const thetaVue = async (p, zone = '') => Number((await p.locator(`${zone} .espace-svg`).first().getAttribute('data-theta')) ?? NaN)
async function curseur(p, sel, crans) {
  const c = p.locator(sel).first()
  await c.focus()
  await c.press('Home')
  for (let i = 0; i < crans; i++) await c.press('ArrowRight')
  await p.waitForTimeout(250)
}
/** Curseur de t (patron) à une valeur (0 à 100) : Début puis crans (pas de 1) — avec Page suivante pour aller vite. */
async function curseurT(p, v) {
  const c = p.locator('.espace-regle--patron input[type="range"]').first()
  await c.focus()
  await c.press('Home')
  await c.evaluate((el, v) => {
    const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set
    set.call(el, String(v))
    el.dispatchEvent(new Event('input', { bubbles: true }))
  }, v)
  await p.waitForTimeout(300)
}
async function capturer(p, nom) {
  await capture(p, CAPTURES, `${nom}-panneau`)
  await p.locator('.blanc-3d').first().click()
  await p.waitForTimeout(250)
  await p.mouse.move(640, 700)
  await capture(p, CAPTURES, nom)
  await panneau(p)
}
const sansNaN = (p) => p.evaluate(() => !/NaN/.test(document.querySelector('.espace-svg')?.outerHTML ?? 'NaN'))

// ---------- 4e : ombre, patron, deux droites, tour ----------
{
  const { ctx, page, erreurs } = await contexte(browser, { dsf: 2 })
  try {
    await projeter(page, CH4)
    await ouvrirEspace(page)
    await onglet(page, 'Positions')
    verifier((await page.locator('[data-outil="systeme"]').count()) === 0, '4e : pas d’outil « Trois plans » (pas d’équations de plans)')
    verifier((await page.locator('[data-outil="deux-droites"]').count()) === 1, '4e : outil « Deux droites » proposé')

    // Ombre au soleil : piquet seul (sans solide).
    await onglet(page, 'Solides')
    await page.getByRole('checkbox', { name: 'Ombre au soleil' }).check()
    await page.waitForTimeout(400)
    verifier((await roles(page, 'piquet')).length === 1 && (await roles(page, 'ombre-piquet')).length === 1, 'Ombre sans solide : piquet et son ombre')
    verifier(/ombre de \[P₀P\] : 3 \/ tan 40° ≈ 3,58/.test(await info(page, 'info-ombre', 1)), `Ombre du piquet : « ${await info(page, 'info-ombre', 1)} »`)
    await capturer(page, '1-ombre-piquet')
    // Cube : ombre construite comme au corrigé.
    await puce(page, 'cube').click()
    await page.waitForTimeout(400)
    verifier((await roles(page, 'ombre')).length >= 1 && (await roles(page, 'rayon')).length === 5 && (await roles(page, 'trace-sol')).length === 5, `Cube + piquet : ombre, 5 rayons, 5 traces au sol (${(await roles(page, 'rayon')).length})`)
    verifier((await roles(page, 'nom-ombre-')).length === 5, 'Ombres des sommets nommées E′, F′, G′, H′, P′')
    verifier((await info(page, 'info-ombre')) === 'ombre au soleil : hauteur α = 40°, direction θ = 240°', `Boîte : « ${await info(page, 'info-ombre')} »`)
    await page.getByRole('checkbox', { name: 'Piquet vertical' }).uncheck()
    await page.waitForTimeout(300)
    verifier((await roles(page, 'piquet')).length === 0 && (await roles(page, 'rayon')).length === 4, 'Piquet retiré : 4 rayons (sommets E, F, G, H)')
    await curseur(page, '.espace-regle--soleil input[aria-label^="Valeur de α "]', 15)
    verifier((await alphaLu(page)) === 30, `Curseur α au cran 15 : α = ${await alphaLu(page)}°`)
    await capturer(page, '2-ombre-cube-construction')
    await page.getByRole('checkbox', { name: /Traits de construction/ }).uncheck()
    await page.waitForTimeout(300)
    verifier((await roles(page, 'rayon')).length === 0 && (await roles(page, 'ombre')).length >= 1, 'Sans construction : l’ombre seule')
    await page.getByRole('checkbox', { name: /Traits de construction/ }).check()
    // Animation de θ : l'ombre tourne.
    await page.getByRole('button', { name: /^Animer θ/ }).first().click()
    const vus = new Set()
    for (let i = 0; i < 8; i++) {
      await page.waitForTimeout(300)
      vus.add(await info(page, 'info-ombre'))
    }
    verifier(vus.size >= 4, `Animation de θ : la direction change en direct (${vus.size} valeurs)`)
    await page.getByRole('button', { name: /^Arrêter l’animation de θ/ }).first().click()
    // Ctrl+Z : la case « construction » décochée puis recochée s'annule.
    await page.keyboard.press('Control+z')
    await page.waitForTimeout(300)
    verifier((await roles(page, 'rayon')).length === 0, 'Ctrl+Z : retour sans construction')
    await page.keyboard.press('Control+y')
    await page.waitForTimeout(300)
    await page.getByRole('checkbox', { name: /Traits de construction/ }).check()
    await page.waitForTimeout(300)
    // Pyramide : pied O, diagonales.
    await puce(page, 'pyramide').click()
    await page.waitForTimeout(400)
    verifier((await roles(page, 'nom-pied-O')).length === 1 && (await roles(page, 'diagonale')).length === 2, 'Pyramide : pied O (centre de la base) et diagonales [AC], [BD]')
    verifier(await sansNaN(page), 'Pyramide : scène sans NaN')
    await capturer(page, '3-ombre-pyramide')

    // Patron du cube : 0 %, 50 %, 100 %.
    await puce(page, 'cube').click()
    await page.waitForTimeout(300)
    await page.getByRole('checkbox', { name: /^Patron/ }).check()
    await page.waitForTimeout(400)
    verifier((await roles(page, 'patron-face-')).length === 6 && (await roles(page, 'arete-')).length === 0, 'Patron du cube : 6 faces ombrées (à la place des arêtes)')
    verifier((await roles(page, 'ombre')).length === 0 && (await page.locator('[data-outil="ombre"] .espace-aide', { hasText: 'patron est ouvert' }).count()) === 1, 'Patron ouvert : l’ombre attend (message dans le panneau)')
    // Captures en vue libre (en cavalière, une face à 45° se voit par la tranche) ; à 100 %, aussi vue de dessus (vraie grandeur).
    await page.locator('.espace-vue', { hasText: 'libre' }).click()
    for (const [v, nom] of [
      [0, '4-patron-cube-0'],
      [50, '5-patron-cube-50'],
      [100, '6-patron-cube-100'],
    ]) {
      await curseurT(page, v)
      verifier((await page.locator('.espace-regle--patron .param-valeur').first().textContent())?.trim() === `t = ${v}`, `Patron : t = ${v}`)
      await capturer(page, nom)
    }
    await page.locator('.espace-vue', { hasText: 'dessus' }).click()
    await capturer(page, '6b-patron-cube-100-dessus')
    await page.locator('.espace-vue', { hasText: 'libre' }).click()
    const nomsSommets = (await roles(page, 'patron-sommet-')).length
    verifier(nomsSommets === 14, `Patron à plat (croix latine) : 14 places de sommets nommées (${nomsSommets})`)
    // Animation : t avance (même instant sur deux écrans : vérifié plus bas).
    await page.getByRole('button', { name: /^Animer t/ }).first().click()
    const ts = new Set()
    for (let i = 0; i < 6; i++) {
      await page.waitForTimeout(300)
      ts.add((await page.locator('.espace-regle--patron .param-valeur').first().textContent())?.trim())
    }
    verifier(ts.size >= 4, `Patron animé : t change (${[...ts].join(', ')})`)
    await page.getByRole('button', { name: /^Arrêter l’animation de t/ }).first().click()
    await curseurT(page, 100)
    for (const so of ['pavé', 'prisme droit', 'tétraèdre', 'octaèdre']) {
      await puce(page, so).click()
      await page.waitForTimeout(300)
      verifier((await roles(page, 'patron-face-')).length >= 4 && (await sansNaN(page)), `Patron : ${so} déplié, sans NaN`)
    }
    await capturer(page, '7-patron-octaedre-100')
    await puce(page, 'cylindre').click()
    await page.waitForTimeout(300)
    await curseurT(page, 50)
    verifier((await roles(page, 'patron-surface')).length === 1, 'Patron du cylindre : surface déroulée')
    await capturer(page, '8-patron-cylindre-50')
    await curseurT(page, 100)
    await capturer(page, '9-patron-cylindre-100')
    await puce(page, 'cône').click()
    await page.waitForTimeout(300)
    await curseurT(page, 100)
    await capturer(page, '10-patron-cone-100')
    await page.locator('.espace-vue', { hasText: 'dessus' }).click()
    await capturer(page, '10b-patron-cone-100-dessus')
    await curseurT(page, 50)
    await page.locator('.espace-vue', { hasText: 'libre' }).click()
    await capturer(page, '10c-patron-cone-50')
    await page.locator('.espace-vue', { hasText: 'cavalière' }).click()
    await puce(page, 'sphère').click()
    await page.waitForTimeout(300)
    verifier(await page.getByRole('checkbox', { name: /^Patron/ }).isDisabled(), 'Sphère : patron impossible (case grisée, explication)')
    verifier((await roles(page, 'patron')).length === 0, 'Sphère : dessinée comme avant')

    // Deux droites : exemple du cours (pose le cube), sécantes, saisie illisible gardée.
    await puce(page, 'cube').click()
    await page.waitForTimeout(300)
    await page.getByRole('checkbox', { name: /^Patron/ }).uncheck()
    await page.getByRole('checkbox', { name: 'Ombre au soleil' }).uncheck()
    await onglet(page, 'Positions')
    await page.getByRole('checkbox', { name: /^Deux droites/ }).check()
    await page.getByRole('button', { name: /\(AB\) et \(CG\)/ }).click()
    await page.waitForTimeout(400)
    verifier((await info(page, 'info-deux-droites')) === 'd₁ et d₂ : gauches' && (await info(page, 'info-deux-droites', 1)) === 'distance : HK = 4', `(AB) et (CG) : « ${await info(page, 'info-deux-droites')} · ${await info(page, 'info-deux-droites', 1)} »`)
    verifier((await roles(page, 'perpendiculaire-commune')).length === 1 && (await roles(page, 'angle-droit')).length === 4 && (await roles(page, 'pied-')).length === 2, 'Perpendiculaire commune [HK], angles droits, pieds H et K')
    verifier((await page.locator('[data-role="deux-droites-panneau"]').textContent()).includes('gauches'), 'Panneau : « gauches », HK et pieds')
    await capturer(page, '11-droites-gauches-cube')
    const d2 = page.locator('[data-droite="2"]')
    await d2.getByRole('button', { name: 'point + vecteur' }).click()
    await page.waitForTimeout(200)
    const champV = d2.getByRole('textbox', { name: /Vecteur directeur/ })
    await champV.fill('(1 ; 2)')
    await champV.press('Enter')
    await page.waitForTimeout(300)
    verifier((await d2.locator('.traceur-erreur').textContent())?.includes('trois coordonnées'), `Saisie illisible : message clair (« ${await d2.locator('.traceur-erreur').textContent()} »)`)
    verifier((await champV.inputValue()) === '(1 ; 2)', 'Saisie illisible gardée dans la case')
    await champV.fill('(1 ; 0 ; 0)')
    await champV.press('Enter')
    await page.waitForTimeout(300)
    verifier((await info(page, 'info-deux-droites')) === 'd₁ et d₂ : sécantes' && (await roles(page, 'intersection-deux')).length === 1, `C + k(1 ; 0 ; 0) et (AB) : « ${await info(page, 'info-deux-droites')} »`)
    // Ctrl+Z hors d'une case (dans une case : l'annulation du texte, comme partout) : trois étapes → (CG) revient.
    await page.evaluate(() => document.activeElement?.blur())
    for (let i = 0; i < 3; i++) await page.keyboard.press('Control+z')
    await page.waitForTimeout(400)
    verifier((await info(page, 'info-deux-droites')) === 'd₁ et d₂ : gauches' && (await d2.getByRole('button', { name: 'deux points' }).getAttribute('aria-pressed')) === 'true', 'Ctrl+Z (trois étapes) : (AB) et (CG) gauches reviennent')

    // Tour automatique : la vue tourne, un toucher l'arrête, le bouton le relance.
    await page.locator('.espace-tour').click()
    await page.waitForTimeout(300)
    const t1 = await thetaVue(page)
    await page.waitForTimeout(1200)
    const t2 = await thetaVue(page)
    verifier((await page.locator('.espace-tour').getAttribute('aria-pressed')) === 'true' && Math.abs(t2 - t1) >= 6, `Tour automatique : θ avance (${t1}° → ${t2}°)`)
    await capture(page, CAPTURES, '12-tour-automatique')
    await page.locator('.blanc-3d').first().click()
    await page.waitForTimeout(200)
    await page.mouse.click(760, 360)
    await page.waitForTimeout(300)
    const t3 = await thetaVue(page)
    await page.waitForTimeout(800)
    verifier((await page.locator('.espace-tour').getAttribute('aria-pressed')) === 'false' && (await thetaVue(page)) === t3, `Un toucher arrête le tour (θ figé à ${t3}°)`)
    await reveiller(page)
    await page.locator('.espace-tour').click()
    await page.waitForTimeout(900)
    verifier((await thetaVue(page)) !== t3, 'Le bouton relance le tour')
    await page.locator('.espace-vue', { hasText: 'cavalière' }).click()
    await page.waitForTimeout(300)
    verifier((await page.locator('.espace-tour').getAttribute('aria-pressed')) === 'false', 'Choisir une autre vue arrête le tour')

    // Ombre de retour (avec deux droites) pour le rechargement et l'export.
    await onglet(page, 'Solides')
    await page.getByRole('checkbox', { name: 'Ombre au soleil' }).check()
    await page.waitForTimeout(1500)
    const c = await lireConserve(page, CLE4)
    const el = c?.pages.flatMap(([, l]) => l).find((x) => x.genre === 'espace')
    verifier(el && el.soleil?.params?.['α'] && el.deuxDroites?.d?.[0]?.a === 'A', 'Conservation : soleil et deux droites gardés (des nombres et des textes)')
    await page.reload({ waitUntil: 'domcontentloaded' })
    await page.waitForSelector('.projection-scene-diapo .diapo', { timeout: 40000 })
    await page.waitForTimeout(800)
    await page.keyboard.press('b')
    await page.waitForTimeout(900)
    verifier((await roles(page, 'ombre')).length >= 1 && (await roles(page, 'perpendiculaire-commune')).length === 1, 'Rechargement : ombre et perpendiculaire commune reviennent')
    // Export.
    await page.keyboard.press('b')
    await page.mouse.move(400, 400)
    await page.getByRole('button', { name: 'Télécharger le PowerPoint ou le PDF annoté' }).click()
    for (const [nom, ext] of [
      [/PowerPoint/, 'pptx'],
      [/PDF/, 'pdf'],
    ]) {
      const attente = page.waitForEvent('download', { timeout: 180000 })
      await page.locator('.projection-palette--export button', { hasText: nom }).first().click()
      const tel = await attente
      const f = join(CAPTURES, `export.${ext}`)
      await tel.saveAs(f)
      verifier((await stat(f)).size > 20000, `Export ${ext} téléchargé (${tel.suggestedFilename()})`)
      await page.waitForTimeout(800)
    }
    try {
      const notes = execFileSync('sh', ['-c', `unzip -p '${join(CAPTURES, 'export.pptx')}' 'ppt/notesSlides/*.xml' | sed 's/<[^>]*>/ /g'`]).toString()
      verifier(/Ombre au soleil : hauteur du soleil α = 40°/.test(notes) && /Ombre du solide : polygone/.test(notes), 'PowerPoint : notes de l’ombre (α, contour)')
      verifier(/Deux droites : d1 par A et B, d2 par C et G : gauches \(distance : HK = 4, perpendiculaire commune \[HK\]\)/.test(notes), 'PowerPoint : notes des deux droites')
      const n = execFileSync('pdfinfo', [join(CAPTURES, 'export.pdf')]).toString().match(/Pages:\s+(\d+)/)?.[1]
      execFileSync('pdftoppm', ['-png', '-r', '60', '-f', '2', '-l', '2', join(CAPTURES, 'export.pdf'), join(CAPTURES, 'pdf-espace')])
      const png = execFileSync('sh', ['-c', `ls '${CAPTURES}'/pdf-espace*.png`]).toString().trim()
      verifier(Number(n) >= 2 && (await stat(png)).size > 15000, `PDF annoté : ${n} pages, la page « Espace » rendue en PNG (${Math.round((await stat(png)).size / 1000)} ko)`)
      const texte = execFileSync('pdftotext', [join(CAPTURES, 'export.pdf'), '-']).toString()
      verifier(/Ombre au soleil : hauteur du soleil alpha = 40/.test(texte), 'PDF : texte invisible de l’ombre (« alpha »)')
    } catch (e) {
      verifier(false, `Export illisible : ${e.message}`)
    }
  } catch (e) {
    console.error(e)
    verifier(false, `4e, exception : ${e.message}`)
    await page.screenshot({ path: join(CAPTURES, 'erreur-4e.png') }).catch(() => {})
  }
  verifier(erreurs.length === 0, `4e : 0 erreur console (${erreurs.slice(0, 5).join(' | ')})`)
  await writeFile(join(CAPTURES, 'erreurs-console-4e.txt'), erreurs.join('\n'))
  await ctx.close()
}

// ---------- 6e : trois plans ----------
{
  const { ctx, page, erreurs } = await contexte(browser, { dsf: 2 })
  try {
    await projeter(page, CH6)
    await ouvrirEspace(page)
    await onglet(page, 'Positions')
    await page.getByRole('checkbox', { name: 'Trois plans (système 3 × 3)' }).check()
    await page.waitForTimeout(200)
    const champs = page.locator('[data-outil="systeme"] input[type="text"]')
    for (const [i, t] of ['x + y + z = 6', 'x − y + 2z = 5', '2x + y − z = 1'].entries()) {
      await champs.nth(i).fill(t)
      await champs.nth(i).press('Enter')
      await page.waitForTimeout(150)
    }
    await page.waitForTimeout(300)
    verifier((await info(page, 'info-systeme')) === 'trois plans : un seul point commun' && (await info(page, 'info-systeme', 1)) === 'I(1 ; 2 ; 3)', `Un point : « ${await info(page, 'info-systeme')} · ${await info(page, 'info-systeme', 1)} »`)
    verifier((await roles(page, 'plan-systeme-')).length === 3 && (await roles(page, 'intersection-systeme')).length === 1, 'Trois plans dessinés, point commun surligné')
    verifier((await page.locator('[data-role="systeme-panneau"]').textContent()).includes('un seul point commun'), 'Panneau : la nature en mots')
    await capturer(page, '13-trois-plans-point')
    const cas = [
      ['une droite', 'trois plans : une droite commune', /^\(x ; y ; z\) = \(2 ; 1 ; 0\) \+ k\(1 ; 0 ; −1\)$/, '14-trois-plans-droite'],
      ['prisme', 'trois plans : aucun point commun', /prisme/, '15-trois-plans-prisme'],
      ['parallèles', 'trois plans : aucun point commun', /π₁ et π₂ sont parallèles/, null],
    ]
    for (const [ex, titre, detail, nom] of cas) {
      await page.locator('[data-outil="systeme"] .espace-exemples').getByRole('button', { name: ex, exact: true }).click()
      await page.waitForTimeout(400)
      verifier((await info(page, 'info-systeme')) === titre && detail.test(await info(page, 'info-systeme', 1)), `Exemple « ${ex} » : « ${await info(page, 'info-systeme')} · ${await info(page, 'info-systeme', 1)} »`)
      if (nom) await capturer(page, nom)
    }
    // Saisie illisible : message, saisie gardée ; Ctrl+Z.
    await champs.nth(0).fill('x + y + = 6')
    await champs.nth(0).press('Enter')
    await page.waitForTimeout(300)
    verifier((await page.locator('[data-outil="systeme"] .traceur-erreur').count()) === 1 && (await champs.nth(0).inputValue()) === 'x + y + = 6', 'Équation illisible : message, saisie gardée')
    verifier((await info(page, 'info-systeme')) === '', 'Équation illisible : plus de nature écrite')
    await page.evaluate(() => document.activeElement?.blur())
    await page.keyboard.press('Control+z')
    await page.waitForTimeout(300)
    verifier((await info(page, 'info-systeme')) === 'trois plans : aucun point commun' && (await champs.nth(0).inputValue()) === 'x + y + z = 3', 'Ctrl+Z : la saisie d’avant revient (dans la case aussi)')
    verifier(await sansNaN(page), 'Trois plans : scène sans NaN')
  } catch (e) {
    console.error(e)
    verifier(false, `6e, exception : ${e.message}`)
    await page.screenshot({ path: join(CAPTURES, 'erreur-6e.png') }).catch(() => {})
  }
  verifier(erreurs.length === 0, `6e : 0 erreur console (${erreurs.slice(0, 5).join(' | ')})`)
  await ctx.close()
}

// ---------- deux écrans ----------
{
  const { ctx: c2, page: prof, erreurs: e2 } = await contexte(browser, { largeur: 1280, hauteur: 800 })
  try {
    await prof.goto(`${BASE}${CH6}&role=prof`, { waitUntil: 'domcontentloaded' })
    await prof.waitForSelector('.prof-scene .diapo', { timeout: 40000 })
    const classe = await c2.newPage()
    await classe.setViewportSize({ width: 1280, height: 720 })
    await classe.goto(`${BASE}${CH6}&role=diapos`, { waitUntil: 'domcontentloaded' })
    await classe.waitForSelector('.projection-scene-diapo .diapo', { timeout: 40000 })
    await classe.getByRole('button', { name: 'Continuer sans' }).click()
    await prof.waitForTimeout(800)
    await prof.keyboard.press('b')
    await prof.waitForTimeout(400)
    await prof.locator('.prof-scene-zone .blanc-fond').click()
    await prof.getByRole('menuitemradio', { name: /^Espace \(3D\)/ }).click()
    await prof.waitForTimeout(300)
    await onglet(prof, 'Solides')
    await puce(prof, 'cube').click()
    await prof.getByRole('checkbox', { name: 'Ombre au soleil' }).check()
    await prof.waitForTimeout(800)
    verifier((await roles(classe, 'ombre')).length >= 1, 'Deux écrans : l’ombre apparaît au tableau')
    verifier((await classe.locator('.espace-regle').count()) === 0, 'Deux écrans : les curseurs restent chez le professeur')
    await prof.getByRole('button', { name: /^Animer α/ }).first().click()
    await prof.waitForTimeout(900)
    const ecarts = []
    const vus = []
    for (let i = 0; i < 6; i++) {
      const [a, b] = await Promise.all([alphaLu(prof, '.prof-scene-zone'), alphaLu(classe)])
      ecarts.push(Math.abs(a - b))
      vus.push(a)
      await prof.waitForTimeout(400)
    }
    // α parcourt 65° en 3 s (≈ 22° par seconde) : les deux lectures sont séparées de quelques centaines de ms sur la machine de
    // vérification (≈ 6 images par seconde pour deux fenêtres) — même tolérance en temps que le lot 1 (≈ une demi-seconde).
    verifier(ecarts.every((x) => x <= 12) && new Set(vus).size >= 4, `Deux écrans : animation de α au même instant (écarts ${ecarts.join(', ')}° ; α lus ${vus.join(', ')})`)
    await prof.getByRole('button', { name: /^Arrêter l’animation de α/ }).first().click()
    await prof.waitForTimeout(900)
    const [fa, fb] = await Promise.all([alphaLu(prof, '.prof-scene-zone'), alphaLu(classe)])
    verifier(fa === fb, `Deux écrans : animation arrêtée, même α (${fa}° / ${fb}°)`)
    // Tour automatique : même angle au même instant.
    await prof.locator('.prof-scene-zone .espace-tour').click()
    await prof.waitForTimeout(900)
    const ecT = []
    for (let i = 0; i < 5; i++) {
      const [a, b] = await Promise.all([thetaVue(prof, '.prof-scene-zone'), thetaVue(classe)])
      ecT.push(Math.abs(((a - b + 540) % 360) - 180))
      await prof.waitForTimeout(300)
    }
    verifier(ecT.every((x) => x <= 4), `Deux écrans : tour automatique au même angle (écarts ${ecT.join(', ')}°)`)
    await capture(prof, CAPTURES, 'D-1-prof')
    await capture(classe, CAPTURES, 'D-2-classe')
    await prof.locator('.prof-scene-zone .espace-tour').click()
    await prof.waitForTimeout(900)
    const [ta, tb] = await Promise.all([thetaVue(prof, '.prof-scene-zone'), thetaVue(classe)])
    verifier(ta === tb, `Deux écrans : tour arrêté, même angle (${ta}° / ${tb}°)`)
    // Patron animé au tableau.
    await prof.getByRole('checkbox', { name: /^Patron/ }).check()
    await prof.waitForTimeout(700)
    verifier((await roles(classe, 'patron-face-')).length === 6 && (await roles(classe, 'ombre')).length === 0, 'Deux écrans : le patron remplace le cube au tableau (l’ombre attend)')
  } catch (e) {
    console.error(e)
    verifier(false, `Deux écrans, exception : ${e.message}`)
  }
  verifier(e2.length === 0, `Deux écrans : 0 erreur console (${e2.slice(0, 3).join(' | ')})`)
  await c2.close()
}
await browser.close()
srv.close()
process.exit(bilan() ? 1 : 0)
