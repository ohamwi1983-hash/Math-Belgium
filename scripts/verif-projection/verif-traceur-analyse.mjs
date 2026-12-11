/*
 * Vérification Playwright du lot 1 du traceur 2D (11/12/2026, `lib/projection/analyse.ts`, `TraceurAnalyse.tsx`) : sécante →
 * tangente (taux exact, h tapé, animation vers 0 puis tangente limite), courbe de la dérivée qui se dessine (f′ puis f″),
 * asymptotes sur demande ((2x² + 1)/(x − 1) : AV x = 1, AO y = 2x + 2), résolution graphique (x² ≥ 4, x² < 2, x² = x + 2),
 * rectangles sous la courbe (n, trapèzes, animation de n), conservation et rechargement, annuler, export PDF et PowerPoint relus,
 * élément abîmé ignoré, deux écrans (animation calculée sur l'écran de la classe), téléphone 390 × 844, 870 × 400, thème sombre.
 * Captures pour le professeur à 1 280 × 720, dsf 2. NON importé par l'application.
 * Usage : node scripts/verif-projection/verif-traceur-analyse.mjs <build> <dossier des captures>
 */
import { mkdir, stat, writeFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { BASE, capture, compteur, contexte, dansFenetre, ecran, glisser, lireConserve, navigateur, pluspetiteCible, projeter, serveur } from './commun.mjs'

const [, , BUILD, CAPTURES = 'captures-traceur-analyse'] = process.argv
if (!BUILD) {
  console.error('Usage : node scripts/verif-projection/verif-traceur-analyse.mjs <build> <captures>')
  process.exit(1)
}
await mkdir(CAPTURES, { recursive: true })
const { verifier, bilan } = compteur()
const srv = await serveur(BUILD)
const browser = await navigateur()
const CHAPITRE = '/5e-6h/derivees-et-applications/projeter'
const toutesErreurs = []

const PX = (x, y) => [640 + 40 * x, 360 - 40 * y]
const dataTex = (p, sel) => p.locator(sel).evaluateAll((els) => els.map((e) => e.getAttribute('data-tex') ?? ''))
const boites = (p) => dataTex(p, '.traceur-calque--enrichi .traceur-boite')
const libres = (p) => dataTex(p, '.traceur-calque--enrichi .traceur-libre')
async function reveiller(p) {
  await p.mouse.move(300, 200)
  await p.mouse.move(320, 210)
  await p.waitForTimeout(200)
}
async function ouvrirTraceur(p) {
  if ((await p.locator('.traceur-onglet').count()) === 0) {
    await reveiller(p)
    await p.locator('.blanc-traceur').first().click()
    await p.waitForTimeout(250)
  }
}
async function pageRepere(p) {
  await p.keyboard.press('b')
  await p.waitForTimeout(600)
  await p.locator('.blanc-fond').first().click()
  await p.getByRole('menuitemradio', { name: /^Repère \(traceur\)/ }).click()
  await p.waitForTimeout(300)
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
async function retirerCourbes(p) {
  await onglet(p, 'Courbes')
  while ((await p.locator('.traceur-liste .traceur-retirer').count()) > 0) {
    await p.locator('.traceur-liste .traceur-retirer').first().click()
    await p.waitForTimeout(150)
  }
}
async function modeTangente(p, nom) {
  await onglet(p, 'Tangente')
  await p.locator('.tangente-modes [role="radio"]', { hasText: nom }).click()
  await p.waitForTimeout(250)
}
/** Curseur `range` réglé comme au doigt (valeur posée, événement « input » : React le reçoit). */
async function curseur(loc, v) {
  await loc.evaluate((el, v) => {
    const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set
    set.call(el, String(v))
    el.dispatchEvent(new Event('input', { bubbles: true }))
    el.dispatchEvent(new Event('change', { bubbles: true }))
  }, v)
  await loc.page().waitForTimeout(350)
}
async function remplir(loc, v) {
  await loc.fill(v)
  await loc.press('Enter')
  await loc.page().waitForTimeout(350)
}
/** Couleur moyenne [r, g, b, a] du canvas des courbes autour d'un point logique. */
function pixel(p, [x, y], cote = 8, scene = '.projection-scene--principale') {
  return p.evaluate(
    ({ x, y, cote, scene }) => {
      const c = document.querySelector(`${scene} .projection-annotations--courbes`) ?? document.querySelector('.projection-annotations--courbes')
      const k = c.width / 1280
      const d = c.getContext('2d').getImageData(Math.round((x - cote / 2) * k), Math.round((y - cote / 2) * k), Math.round(cote * k), Math.round(cote * k)).data
      const s = [0, 0, 0, 0]
      for (let i = 0; i < d.length; i += 4) for (let j = 0; j < 4; j++) s[j] += d[i + j]
      return s.map((v) => Math.round(v / (d.length / 4)))
    },
    { x, y, cote, scene },
  )
}
/** Un pixel de la couleur voulue dans un carré (traits fins, tirets). */
function trouve(p, [x, y], test, cote = 16, scene = '.projection-scene--principale') {
  return p.evaluate(
    ({ x, y, cote, scene, test }) => {
      const c = document.querySelector(`${scene} .projection-annotations--courbes`) ?? document.querySelector('.projection-annotations--courbes')
      const k = c.width / 1280
      const d = c.getContext('2d').getImageData(Math.round((x - cote / 2) * k), Math.round((y - cote / 2) * k), Math.round(cote * k), Math.round(cote * k)).data
      const f = new Function('r', 'g', 'b', 'a', `return ${test}`)
      for (let i = 0; i < d.length; i += 4) if (f(d[i], d[i + 1], d[i + 2], d[i + 3])) return true
      return false
    },
    { x, y, cote, scene, test },
  )
}
const VIOLET = 'a > 150 && b > g + 50 && r > g + 20 && b > r'
const ROUGE = 'a > 150 && r > g + 80 && r > b + 60'
const MAGENTA = 'a > 150 && r > 140 && r > b + 25 && b > g + 40'
const SARCELLE = 'a > 150 && g > r + 60 && b > r + 60'
const garde = ([r, g, b, a]) => a > 40 && g > r + 40 && g >= b - 10
const exclu = ([r, g, b, a]) => a > 40 && r > g + 30 && r > b + 30
const elementsConserves = async (p, cle) => (await lireConserve(p, cle))?.pages.flatMap(([, l]) => l) ?? []
const CLE = '5e-6h/derivees-et-applications'

// ---------- 1 280 × 720 : les cinq outils ----------
{
  const { ctx, page, erreurs } = await contexte(browser, { largeur: 1280, hauteur: 720, dsf: 2 })
  try {
    await projeter(page, CHAPITRE)
    await pageRepere(page)
    await tracer(page, 'x^2')
    await onglet(page, 'Tangente')
    const modes = await page.locator('.tangente-modes [role="radio"]').allTextContents()
    verifier(modes.length === 3 && modes[0] === 'Tangente' && /^Sécante → tangente/.test(modes[1]) && /^Courbe de f′/.test(modes[2]), `Onglet Tangente : trois modes (${modes.join(', ')})`)
    verifier((await page.locator('.tangente-modes [role="radio"][aria-checked="true"]').textContent()) === 'Tangente', 'Onglet Tangente : « Tangente » d’office (l’écran d’avant)')
    verifier((await page.locator('.tangente-modes .pastille-nouveau').count()) === 2, 'Pastilles « nouveau » sur Sécante et Courbe de f′')
    const onglets = await page.locator('.traceur-onglet').allTextContents()
    verifier(onglets.length === 9 && onglets[7] === 'Résoudre' && onglets[8] === 'Stat', `Neuf onglets, « Résoudre » puis « Stat » (lot 2) à la fin (${onglets.join(', ')})`)
    verifier((await page.locator('.traceur-onglet', { hasText: 'Résoudre' }).locator('.pastille-point').count()) === 1, 'Onglet Résoudre : point « nouveau »')

    // ----- 1. sécante → tangente -----
    await modeTangente(page, 'Sécante')
    await page.getByRole('checkbox', { name: /Sécante à/ }).check()
    await page.waitForTimeout(300)
    await remplir(page.locator('.onglet-tangente .traceur-champ input').first(), '1')
    await remplir(page.locator('.secante-actions .traceur-champ input'), '1')
    let t = await dataTex(page, '.secante-resultat')
    verifier(t[0] === '= 3', `Sécante à x² en a = 1, h = 1 : taux exact 3 (« ${t[0]} »)`)
    let b = await boites(page)
    verifier(b.some((x) => x.includes('\\dfrac{f(2) - f(1)}{1} = 3')), `Étiquette : [f(2) − f(1)] / 1 = 3 (${b.join(' | ')})`)
    let l = await libres(page)
    verifier(l.includes('A') && l.includes('B') && l.includes('h = 1') && l.includes('+3'), `A, B, h = 1, +3 sur le repère (${l.join(' | ')})`)
    verifier(await trouve(page, PX(0, -2), VIOLET), 'Sécante tracée (violette) : passe par (0 ; −2)')
    await capture(page, CAPTURES, '1-secante')
    // h tapé négatif, puis 0 interdit.
    await remplir(page.locator('.secante-actions .traceur-champ input'), '-0,5')
    t = await dataTex(page, '.secante-resultat')
    verifier(t[0] === '= 1{,}5', `h = −0,5 : taux 1,5 (« ${t[0]} »)`)
    await remplir(page.locator('.secante-actions .traceur-champ input'), '0')
    verifier((await page.locator('.secante-h [data-h]').getAttribute('data-h')) === '-0.01', `h = 0 tapé → −0,01 (même côté) (${await page.locator('.secante-h [data-h]').getAttribute('data-h')})`)
    await remplir(page.locator('.secante-actions .traceur-champ input'), '2')
    // Animation : h → 0,01, puis la tangente limite (y = 2x − 1).
    await page.getByRole('button', { name: /Animer h vers 0/ }).click()
    await page.waitForTimeout(2500)
    const hMilieu = Number(await page.locator('.secante-h [data-h]').getAttribute('data-h'))
    verifier(hMilieu < 2 && hMilieu > 0.01, `Animation en cours : h décroît (${hMilieu})`)
    await capture(page, CAPTURES, '1-secante-animation')
    await page.waitForTimeout(4500)
    b = await boites(page)
    verifier(b.some((x) => x.startsWith('y = 2x - 1')) && b.some((x) => x.includes('h = 0{,}01')), `À la limite : h = 0,01 et la tangente y = 2x − 1 (${b.join(' | ')})`)
    verifier((await dataTex(page, '.secante-limite'))[0] === 'y = 2x - 1', 'Panneau : la tangente limite et sa pente f′(1) = 2')
    verifier(await trouve(page, PX(-2, -5), ROUGE), 'Tangente limite dessinée (rouge, comme l’outil Tangente)')
    await capture(page, CAPTURES, '1-secante-limite')
    // Glisser B : h change.
    const avantB = await page.locator('.secante-h [data-h]').getAttribute('data-h')
    await glisser(page, PX(1.01, 1.02), PX(2, 4))
    const apresB = Number(await page.locator('.secante-h [data-h]').getAttribute('data-h'))
    verifier(avantB === '0.01' && Math.abs(apresB - 1) < 0.15, `B glissé : h passe de 0,01 à ≈ 1 (${apresB})`)
    await page.evaluate(() => document.activeElement?.blur())
    await page.keyboard.press('Control+z')
    await page.waitForTimeout(300)
    verifier((await page.locator('.secante-h [data-h]').getAttribute('data-h')) === '0.01', 'Ctrl+Z : h revient à 0,01')
    await page.getByRole('checkbox', { name: /Sécante à/ }).uncheck()

    // ----- 2. courbe de la dérivée -----
    await modeTangente(page, 'Courbe de f′')
    await page.getByRole('checkbox', { name: /Courbe de la dérivée/ }).check()
    await page.waitForTimeout(3600)
    verifier(await trouve(page, PX(-6, -12) .map((v, i) => (i ? Math.min(712, v) : v)), MAGENTA, 24) || (await trouve(page, PX(-4, -8), MAGENTA)), 'Trace de f′ en cours (−4 ; −8)')
    verifier(!(await trouve(page, PX(6, 12).map((v, i) => (i ? Math.max(8, v) : v)), MAGENTA, 24)), 'Pas encore de trace à droite (le point avance)')
    await capture(page, CAPTURES, '2-derivee-en-cours')
    await page.waitForTimeout(5200)
    verifier(await trouve(page, PX(1, 2), MAGENTA) && (await trouve(page, PX(3, 6), MAGENTA)), 'Trace complète de f′(x) = 2x : passe par (1 ; 2) et (3 ; 6)')
    l = await libres(page)
    verifier(l.includes("f'"), `Nom f′ au début de la trace visible (${l.join(' | ')})`)
    await curseur(page.locator('.onglet-tangente input[type="range"]'), 1)
    verifier(/f'\(1\) = 2/.test((await libres(page)).join('|')), 'Curseur x = 1 : f′(1) = 2')
    await page.getByRole('checkbox', { name: /Aussi/ }).check()
    await page.getByRole('button', { name: /Redessiner|Faire avancer/ }).click()
    await page.waitForTimeout(8600)
    verifier(await trouve(page, PX(-3, 2), SARCELLE), 'f″ (= 2) dessinée : passe par (−3 ; 2)')
    await capture(page, CAPTURES, '2-derivee')
    await page.getByRole('checkbox', { name: /Courbe de la dérivée/ }).uncheck()

    // ----- 3. asymptotes -----
    await retirerCourbes(page)
    await tracer(page, '(2x^2+1)/(x-1)')
    await onglet(page, 'Courbes')
    const caseA = page.getByRole('checkbox', { name: /Asymptotes de f/ })
    verifier((await caseA.count()) === 1 && !(await caseA.isChecked()), 'Case « Asymptotes de f » décochée d’office')
    await caseA.check()
    await page.waitForTimeout(400)
    const eqs = await dataTex(page, '.asymptotes-liste li')
    verifier(eqs.join('|') === 'x = 1|y = 2x + 2', `Asymptotes : x = 1 et y = 2x + 2 (${eqs.join(' | ')})`)
    l = await libres(page)
    verifier(l.includes('x = 1') && l.includes('y = 2x + 2'), `Équations écrites sur le repère (${l.join(' | ')})`)
    verifier(await trouve(page, PX(1, 7), 'a > 150 && b > r + 40', 30), 'AV x = 1 en tirets (couleur de la courbe)')
    verifier(await trouve(page, PX(3, 8), 'a > 150 && b > r + 40', 30), 'AO y = 2x + 2 en tirets')
    await capture(page, CAPTURES, '3-asymptotes')
    await tracer(page, '(x^2-1)/(x-1)')
    await onglet(page, 'Courbes')
    await page.getByRole('checkbox', { name: /Asymptotes de g/ }).check()
    await page.waitForTimeout(300)
    verifier((await page.locator('.asymptotes-courbe').nth(1).locator('.asymptotes-aucune').count()) === 1, '(x² − 1)/(x − 1) : aucune asymptote (le site n’en invente pas)')

    // ----- 4. résolution graphique -----
    await retirerCourbes(page)
    await tracer(page, 'x^2')
    await onglet(page, 'Résoudre')
    verifier((await page.locator('.traceur-onglet', { hasText: 'Résoudre' }).locator('.pastille-point').count()) === 0, 'Onglet Résoudre ouvert : plus de point « nouveau »')
    await page.getByRole('radio', { name: 'supérieur ou égal' }).click()
    await page.locator('.onglet-resoudre input.traceur-saisie').fill('4')
    await capture(page, CAPTURES, '6-panneau-resoudre-avant', '.projection-palette--traceur')
    await page.getByRole('button', { name: 'Colorier les solutions' }).click()
    await page.waitForTimeout(400)
    let s = await dataTex(page, '.resoudre-resultat')
    verifier(s[0] === 'S = \\mathopen{]}-\\infty\\,;\\,-2\\mathclose{]} \\cup \\mathopen{[}2\\,;\\,+\\infty\\mathclose{[}', `x² ≥ 4 : S = ]−∞ ; −2] ∪ [2 ; +∞[ (« ${s[0]} »)`)
    verifier(garde(await pixel(page, PX(5, 0))) && garde(await pixel(page, PX(-5, 0))), 'Axe des x : solutions en vert bleuté (gardé)')
    verifier(exclu(await pixel(page, PX(1.2, 0))), `Axe des x : le reste en vermillon (exclu) (${await pixel(page, PX(1.2, 0))})`)
    b = await boites(page)
    verifier(b.some((x) => x.startsWith('f(x) \\geqslant 4') && x.includes('\\cup')), `Ensemble écrit sur le repère (${b.join(' | ')})`)
    l = await libres(page)
    verifier(l.includes('-2') && l.includes('2'), `Bornes −2 et 2 sous l’axe (${l.join(' | ')})`)
    await capture(page, CAPTURES, '4-resolution')
    await capture(page, CAPTURES, '6-panneau-resoudre', '.projection-palette--traceur')
    await page.getByRole('radio', { name: 'strictement inférieur' }).click()
    await page.locator('.onglet-resoudre input.traceur-saisie').fill('2')
    await page.locator('.onglet-resoudre input.traceur-saisie').press('Enter')
    await page.waitForTimeout(400)
    s = await dataTex(page, '.resoudre-resultat')
    verifier(s[0] === 'S = \\mathopen{]}-\\sqrt{2}\\,;\\,\\sqrt{2}\\mathclose{[}', `x² < 2 : S = ]−√2 ; √2[ (« ${s[0]} »)`)
    await capture(page, CAPTURES, '4-resolution-racine')
    await tracer(page, 'x+2')
    await onglet(page, 'Résoudre')
    await page.getByRole('radio', { name: 'une courbe' }).click()
    await page.getByRole('radio', { name: 'égal', exact: true }).click()
    await page.waitForTimeout(400)
    s = await dataTex(page, '.resoudre-resultat')
    verifier(s[0] === 'S = \\left\\{-1\\,;\\,2\\right\\}', `x² = x + 2 : S = {−1 ; 2} (« ${s[0]} »)`)
    await capture(page, CAPTURES, '4-resolution-egal')
    await page.getByRole('radio', { name: 'supérieur ou égal' }).click()
    await page.getByRole('radio', { name: 'un nombre' }).click()
    await page.locator('.onglet-resoudre input.traceur-saisie').fill('4')
    await page.locator('.onglet-resoudre input.traceur-saisie').press('Enter')
    await page.waitForTimeout(300)
    // Annuler : retirer puis Ctrl+Z.
    await page.getByRole('button', { name: 'Effacer la résolution' }).click()
    await page.waitForTimeout(250)
    verifier((await page.locator('.resoudre-resultat').count()) === 0, 'Résolution effacée')
    await page.evaluate(() => document.activeElement?.blur())
    await page.keyboard.press('Control+z')
    await page.waitForTimeout(400)
    verifier((await page.locator('.resoudre-resultat').count()) === 1, 'Ctrl+Z : la résolution revient')

    // ----- 5. rectangles -----
    await onglet(page, 'Aire')
    await page.getByRole('checkbox', { name: /Aire sous f/ }).check()
    await remplir(page.locator('.onglet-aire .aire-bornes input').nth(0), '0')
    await remplir(page.locator('.onglet-aire .aire-bornes input').nth(1), '3')
    const caseR = page.getByRole('checkbox', { name: /Rectangles sous la courbe/ })
    verifier(!(await caseR.isChecked()), 'Case « Rectangles » décochée d’office')
    await caseR.check()
    await curseur(page.locator('.rectangles-bloc input[type="range"]'), 6)
    let r = await dataTex(page, '.rectangles-resultat')
    verifier(r[0] === '= 6{,}875', `6 rectangles à gauche sous x² de 0 à 3 : S = 6,875 (« ${r[0]} »)`)
    b = await boites(page)
    verifier(b.some((x) => x.startsWith('S_{6} = 6{,}875')) && b.some((x) => x.includes('= 9')), `Somme à côté de l’aire (= 9) (${b.join(' | ')})`)
    verifier(await trouve(page, PX(0.5, 0.12), 'a > 150 && b > r + 60 && b > g', 12), 'Rectangles dessinés (bords bleus)')
    await capture(page, CAPTURES, '5-rectangles')
    await page.getByRole('radio', { name: 'trapèzes' }).click()
    await page.waitForTimeout(300)
    r = await dataTex(page, '.rectangles-resultat')
    verifier(r[0] === '= 9{,}125', `6 trapèzes : T = 9,125 (« ${r[0]} »)`)
    await page.getByRole('radio', { name: 'à gauche' }).click()
    await page.getByRole('button', { name: /Animer n de 6 à 100/ }).click()
    await page.waitForTimeout(8800)
    r = await dataTex(page, '.rectangles-resultat')
    verifier(r[0] === '\\approx 8{,}865', `n animé jusqu’à 100 : S₁₀₀ ≈ 8,865 (« ${r[0]} »)`)
    await capture(page, CAPTURES, '5-rectangles-100')
    await curseur(page.locator('.rectangles-bloc input[type="range"]'), 10)

    // Asymptotes et sécante aussi, pour la conservation et l'export.
    await tracer(page, '1/(x-2)')
    await onglet(page, 'Courbes')
    await page.getByRole('checkbox', { name: /Asymptotes de/ }).last().check()
    await modeTangente(page, 'Sécante')
    await page.locator('.choix-courbe [role="radio"]').first().click()
    await page.getByRole('checkbox', { name: /Sécante à/ }).check()
    await remplir(page.locator('.onglet-tangente .traceur-champ input').first(), '-2')
    await remplir(page.locator('.secante-actions .traceur-champ input'), '1')
    await capture(page, CAPTURES, '7-tout')

    // ----- conservation, rechargement -----
    await page.waitForTimeout(1000)
    const els = await elementsConserves(page, CLE)
    const genres = els.map((e) => e.genre)
    verifier(genres.includes('secante') && genres.includes('resolution') && els.some((e) => e.genre === 'aire' && e.rectangles?.n === 10) && els.some((e) => e.genre === 'courbe' && e.asymptotes === true), `Conservation : sécante, résolution, rectangles, asymptotes gardés (${genres.join(', ')})`)
    const avant = (await boites(page)).sort().join('|')
    const avantL = (await libres(page)).sort().join('|')
    await page.reload({ waitUntil: 'domcontentloaded' })
    await page.waitForSelector('.projection-scene-diapo .diapo, .projection-scene-diapo .projection-blanc', { timeout: 40000 })
    await page.waitForTimeout(900)
    if ((await page.locator('.traceur-calque--enrichi').count()) === 0) {
      await page.keyboard.press('b')
      await page.waitForTimeout(700)
    }
    verifier((await boites(page)).sort().join('|') === avant && (await libres(page)).sort().join('|') === avantL, 'Rechargement : toutes les étiquettes reviennent à l’identique')
    verifier(garde(await pixel(page, PX(5, 0))), 'Rechargement : solutions de nouveau coloriées')
    await capture(page, CAPTURES, '7-apres-rechargement')

    // ----- export PowerPoint et PDF -----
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
      await tel.saveAs(join(CAPTURES, `export.${ext}`))
      verifier((await stat(join(CAPTURES, `export.${ext}`))).size > 20000, `Export ${ext} téléchargé`)
      await page.waitForTimeout(800)
    }
    const notes = execFileSync('python3', ['-c', 'import sys,zipfile;z=zipfile.ZipFile(sys.argv[1]);print("\\n".join(z.read(n).decode() for n in z.namelist() if "notesSlide" in n and n.endswith(".xml")))', join(CAPTURES, 'export.pptx')]).toString()
    verifier(/Résolution graphique de f\(x\) ≥ 4 : S = \]−∞ ; −2\] ∪ \[2 ; \+∞\[/.test(notes), 'PowerPoint : la résolution dans les notes')
    verifier(/10 rectangles à gauche sous f de 0 à 3 : S = 7,695/.test(notes), `PowerPoint : les rectangles dans les notes (${(notes.match(/\d+ rectangles[^<]*/g) ?? []).join(' | ')})`)
    verifier(/Asymptotes de [gh] : AV x = 2 ; AH y = 0/.test(notes) && /Sécante à f en a = −2, h = 1 : taux de variation = −3/.test(notes), `PowerPoint : asymptotes et sécante dans les notes (${(notes.match(/(Asymptotes|Sécante)[^<]*/g) ?? []).join(' | ')})`)
    const texte = execFileSync('pdftotext', [join(CAPTURES, 'export.pdf'), '-']).toString()
    verifier(/Résolution graphique de f\(x\) >= 4 : S = \]-infini ; -2\] union \[2 ; \+infini\[/.test(texte), `PDF : la résolution dans le texte (${(texte.match(/Résolution[^\n]*/g) ?? []).join(' | ')})`)
    const n = execFileSync('pdfinfo', [join(CAPTURES, 'export.pdf')]).toString().match(/Pages:\s+(\d+)/)?.[1]
    let pageRep = 0
    for (let i = 1; i <= Number(n) && !pageRep; i++) if (/Résolution graphique/.test(execFileSync('pdftotext', ['-f', String(i), '-l', String(i), join(CAPTURES, 'export.pdf'), '-']).toString())) pageRep = i
    verifier(pageRep > 0, `PDF : page du repère trouvée (${pageRep})`)
    if (pageRep) execFileSync('pdftoppm', ['-png', '-r', '100', '-f', String(pageRep), '-l', String(pageRep), join(CAPTURES, 'export.pdf'), join(CAPTURES, 'pdf-repere')])
    await page.keyboard.press('Escape')

    // ----- élément abîmé : ignoré, aucune erreur -----
    const d = await lireConserve(page, CLE)
    const cleRepere = d.pages.find(([, l]) => l.some((e) => e.genre === 'courbe'))[0]
    const d2 = { ...d, pages: d.pages.map(([k, l]) => [k, k === cleRepere ? [...l, { genre: 'secante', id: 'abime', courbe: 'personne', a: 'x' }, { genre: 'resolution', id: 'abime2', f: 3, relation: '≈' }, { genre: 'derivee', id: 'abime3' }, { genre: 'aire', id: 'abime4', courbe: 'nul', a: 0, b: 1, integrale: false, rectangles: 'n' }] : l]) }
    await page.evaluate(
      ({ cle, d2 }) =>
        new Promise((ok) => {
          const r = indexedDB.open('math-belgium-projection', 1)
          r.onsuccess = () => {
            const t = r.result.transaction('annotations', 'readwrite')
            t.objectStore('annotations').put(d2, cle)
            t.oncomplete = () => ok(true)
          }
        }),
      { cle: CLE, d2 },
    )
    await page.reload({ waitUntil: 'domcontentloaded' })
    await page.waitForSelector('.projection-scene-diapo .diapo, .projection-scene-diapo .projection-blanc', { timeout: 40000 })
    await page.waitForTimeout(900)
    if ((await page.locator('.traceur-calque--enrichi').count()) === 0) {
      await page.keyboard.press('b')
      await page.waitForTimeout(700)
    }
    verifier((await boites(page)).sort().join('|') === avant, 'Éléments abîmés ajoutés : ignorés, le reste identique')
  } catch (e) {
    console.error(e)
    verifier(false, `Exception 1 280 × 720 : ${e.message}`)
    await page.screenshot({ path: join(CAPTURES, 'erreur-principal.png') }).catch(() => {})
  }
  toutesErreurs.push(...erreurs)
  await ctx.close()
}

// ---------- deux écrans : l'animation est calculée sur l'écran de la classe ----------
{
  const { ctx, page: prof, erreurs } = await contexte(browser, { largeur: 1280, hauteur: 720, dsf: 1 })
  try {
    await prof.goto(`${BASE}${CHAPITRE}?role=prof`, { waitUntil: 'domcontentloaded' })
    await prof.waitForSelector('.prof-scene .diapo', { timeout: 40000 })
    const classe = await ctx.newPage()
    await classe.setViewportSize({ width: 1280, height: 720 })
    await classe.goto(`${BASE}${CHAPITRE}?role=diapos`, { waitUntil: 'domcontentloaded' })
    await classe.waitForSelector('.projection-scene-diapo .diapo', { timeout: 40000 })
    await classe.getByRole('button', { name: 'Continuer sans' }).click()
    await prof.waitForTimeout(800)
    await prof.getByRole('button', { name: /Écran blanc/ }).first().click()
    await prof.waitForTimeout(400)
    await prof.locator('.prof-scene-zone .blanc-fond').click()
    await prof.getByRole('menuitemradio', { name: /^Repère \(traceur\)/ }).click()
    await prof.waitForTimeout(300)
    await tracer(prof, 'x^2')
    await onglet(prof, 'Résoudre')
    await prof.getByRole('radio', { name: 'strictement inférieur' }).click()
    await prof.locator('.onglet-resoudre input.traceur-saisie').fill('2')
    await prof.getByRole('button', { name: 'Colorier les solutions' }).click()
    await modeTangente(prof, 'Sécante')
    await prof.getByRole('checkbox', { name: /Sécante à/ }).check()
    await remplir(prof.locator('.onglet-tangente .traceur-champ input').first(), '1')
    await prof.getByRole('button', { name: /Animer h vers 0/ }).click()
    await classe.waitForTimeout(2000)
    const bm = await boites(classe)
    verifier(bm.some((x) => x.includes('\\cap') === false && x.includes('\\sqrt{2}')), `Deux écrans : l’ensemble ]−√2 ; √2[ au tableau (${bm.join(' | ')})`)
    verifier(!bm.some((x) => x.startsWith('y = 2x - 1')), 'Deux écrans : pendant l’animation, pas encore de tangente au tableau')
    await capture(classe, CAPTURES, 'D-classe-animation')
    await classe.waitForTimeout(5500)
    const bf = await boites(classe)
    verifier(bf.some((x) => x.startsWith('y = 2x - 1')), `Deux écrans : à la fin de l’animation, la tangente limite au tableau (${bf.join(' | ')})`)
    verifier(garde(await pixel(classe, PX(1, 0), 8, '.projection-scene')), 'Deux écrans : solutions coloriées au tableau')
    verifier((await classe.locator('.projection-palette--traceur').count()) === 0, 'Deux écrans : le panneau reste chez le professeur')
    await capture(prof, CAPTURES, 'D-prof')
    await capture(classe, CAPTURES, 'D-classe')
  } catch (e) {
    console.error(e)
    verifier(false, `Exception deux écrans : ${e.message}`)
    await prof.screenshot({ path: join(CAPTURES, 'erreur-deux-ecrans.png') }).catch(() => {})
  }
  toutesErreurs.push(...erreurs)
  await ctx.close()
}

// ---------- téléphone 390 × 844, écran bas 870 × 400, thème sombre ----------
for (const [lg, ht, sombre] of [
  [390, 844, false],
  [870, 400, false],
  [1280, 720, true],
]) {
  const nom = `${lg}×${ht}${sombre ? ' sombre' : ''}`
  const { ctx, page, erreurs } = await contexte(browser, { largeur: lg, hauteur: ht, sombre, dsf: 2, toucher: lg < 1000 })
  try {
    await projeter(page, CHAPITRE)
    await pageRepere(page)
    await tracer(page, 'x^2')
    await onglet(page, 'Résoudre')
    await page.locator('.onglet-resoudre input.traceur-saisie').fill('4')
    await page.getByRole('button', { name: 'Colorier les solutions' }).click()
    await page.waitForTimeout(400)
    verifier((await page.locator('.resoudre-resultat').count()) === 1, `${nom} : résolution posée depuis le panneau`)
    verifier(await dansFenetre(page, '.traceur-onglet'), `${nom} : onglets dans la fenêtre`)
    const debord = await page.evaluate(() => {
      const p = document.querySelector('.projection-palette--traceur')
      return p ? p.scrollWidth - p.clientWidth : -1
    })
    verifier(debord <= 1, `${nom} : le panneau ne défile pas en largeur (${debord})`)
    const cible = await pluspetiteCible(page, '.traceur-onglet, .onglet-resoudre .traceur-choix, .onglet-resoudre .resoudre-lancer, .onglet-resoudre .traceur-retirer')
    verifier(cible >= 43.5, `${nom} : cibles ≥ 44 px (${cible})`)
    await capture(page, CAPTURES, `8-${lg}x${ht}${sombre ? '-sombre' : ''}-resoudre`)
    await modeTangente(page, 'Sécante')
    await page.getByRole('checkbox', { name: /Sécante à/ }).check()
    await page.waitForTimeout(300)
    verifier(await dansFenetre(page, '.secante-h input[type="range"]') || lg === 870, `${nom} : curseur h visible`)
    await capture(page, CAPTURES, `8-${lg}x${ht}${sombre ? '-sombre' : ''}-secante`)
    await onglet(page, 'Courbes')
    await page.getByRole('checkbox', { name: /Asymptotes de f/ }).check()
    await page.waitForTimeout(300)
    await capture(page, CAPTURES, `8-${lg}x${ht}${sombre ? '-sombre' : ''}-courbes`)
  } catch (e) {
    console.error(e)
    verifier(false, `Exception ${nom} : ${e.message}`)
    await page.screenshot({ path: join(CAPTURES, `erreur-${lg}x${ht}.png`) }).catch(() => {})
  }
  toutesErreurs.push(...erreurs)
  await ctx.close()
}

verifier(toutesErreurs.length === 0, `0 erreur console (${toutesErreurs.slice(0, 5).join(' | ')})`)
await writeFile(join(CAPTURES, 'erreurs-console.txt'), toutesErreurs.join('\n'))
await browser.close()
srv.close()
process.exit(bilan() ? 1 : 0)
