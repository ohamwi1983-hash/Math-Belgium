/*
 * Vérification Playwright de l'aire EXACTE du traceur 2D (décision du professeur du 11/12/2026, `lib/projection/primitive.ts`) :
 * eˣ sur [0 ; 1] = e − 1 ≈ 1,72 ; case « Montrer le calcul » décochée d'office, puis cochée : [eˣ]₀¹ = e¹ − e⁰ = e − 1 au panneau
 * et au tableau ; 1/x sur [1 ; 2] = ln 2 ; sin sur [0 ; π] (borne tapée « π ») = 2 ; x³ − x sur [−1 ; 1] (aire coupée par l'axe :
 * une ligne par morceau, puis l'aire) ; x·eˣ (pas de primitive simple : case grisée, valeur approchée d'avant) ; rechargement ;
 * entre x² et x (1/6) et entre eˣ et 1 (e − 2) avec le calcul ; export PDF relu (texte et page rendue) ; deux écrans ; aucune
 * formule en erreur (KaTeX), 0 erreur console. Captures en dsf 2. NON importé par l'application.
 * Usage : PORT_VERIF=<port> node scripts/verif-projection/verif-aire-exacte.mjs <build> <dossier des captures>
 */
import { mkdir, stat, writeFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { BASE, capture, compteur, contexte, lireConserve, navigateur, projeter, serveur } from './commun.mjs'

const [, , BUILD, CAPTURES = 'captures-aire-exacte'] = process.argv
if (!BUILD) {
  console.error('Usage : node scripts/verif-projection/verif-aire-exacte.mjs <build> <captures>')
  process.exit(1)
}
await mkdir(CAPTURES, { recursive: true })
const { verifier, bilan } = compteur()
const srv = await serveur(BUILD)
const browser = await navigateur()
const CHAPITRE = '/4e/fonction-second-degre/projeter?etapes=etudier'
const CLE = '4e/fonction-second-degre'
const toutesErreurs = []

const dataTex = (p, sel) => p.locator(sel).evaluateAll((els) => els.map((e) => e.getAttribute('data-tex') ?? ''))
const boites = (p) => dataTex(p, '.traceur-calque--enrichi .traceur-boite')
const resultat = async (p) => (await dataTex(p, '.onglet-aire .tangente-resultat'))[0] ?? ''
const lignes = (p) => dataTex(p, '.onglet-aire .aire-calcul .aire-morceau-calcul')
const erreursKatex = (p) => p.locator('.katex-error').count()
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
async function modifier(p, rang, s) {
  await onglet(p, 'Courbes')
  await p.locator('.traceur-editer').nth(rang).click()
  await p.locator('.traceur-bloc--saisie .traceur-saisie').first().fill(s)
  await p.getByRole('button', { name: 'Modifier', exact: true }).click()
  await p.waitForTimeout(400)
}
async function mode(p, nom) {
  await onglet(p, 'Aire')
  await p.getByRole('radio', { name: nom }).click()
  await p.waitForTimeout(250)
}
async function bornes(p, a, b) {
  for (const [i, v] of [
    [0, a],
    [1, b],
  ]) {
    const champ = p.locator('.onglet-aire .aire-bornes input').nth(i)
    await champ.fill(v)
    await champ.press('Enter')
    await p.waitForTimeout(250)
  }
  await p.waitForTimeout(250)
}
const caseCalcul = (p) => p.getByLabel('Montrer le calcul')
async function rouvrir(p) {
  await p.waitForSelector('.projection-scene-diapo .diapo, .projection-scene-diapo .projection-blanc', { timeout: 40000 })
  await p.waitForTimeout(800)
  if ((await p.locator('.traceur-calque--enrichi').count()) === 0) {
    await p.keyboard.press('b')
    await p.waitForTimeout(700)
  }
}

// ---------- 1 280 × 720 : sous une courbe ----------
{
  const { ctx, page, erreurs } = await contexte(browser, { largeur: 1280, hauteur: 720, dsf: 2 })
  try {
    await projeter(page, CHAPITRE)
    await pageRepere(page)
    await tracer(page, 'e^x')
    await onglet(page, 'Aire')
    await page.getByText(/Aire sous/).click()
    await page.waitForTimeout(300)
    await bornes(page, '0', '1')
    let r = await resultat(page)
    verifier(r === '= \\mathrm{e} - 1 \\approx 1{,}72', `eˣ sur [0 ; 1] : « Aire = e − 1 ≈ 1,72 » (« ${r} »)`)
    verifier((await caseCalcul(page).count()) === 1 && !(await caseCalcul(page).isChecked()) && (await caseCalcul(page).isEnabled()), '« Montrer le calcul » : présente, décochée d’office, active')
    verifier((await lignes(page)).length === 0, 'Case décochée : aucune ligne de calcul au panneau')
    let b = await boites(page)
    verifier(b.length === 1 && b[0] === '\\text{Aire} = \\mathrm{e} - 1 \\approx 1{,}72', `Tableau : « Aire = e − 1 ≈ 1,72 » seul (${b.join(' | ')})`)
    await capture(page, CAPTURES, '1-ex-sans-calcul')

    await caseCalcul(page).check()
    await page.waitForTimeout(400)
    let l = await lignes(page)
    const attendu = '\\int_{0}^{1} {\\mathrm{e}}^{x}\\,\\mathrm{d}x = \\left[\\mathrm{e}^{x}\\right]_{0}^{1} = \\mathrm{e}^{1} - \\mathrm{e}^{0} = \\mathrm{e} - 1'
    verifier(l.length === 1 && l[0] === attendu, `Case cochée : ∫₀¹ eˣ dx = [eˣ]₀¹ = e¹ − e⁰ = e − 1 au panneau (${l.join(' | ')})`)
    b = await boites(page)
    verifier(b.length === 1 && b[0].startsWith('\\begin{array}{l} \\text{Aire} = \\mathrm{e} - 1') && b[0].includes('&\\textstyle = \\left[\\mathrm{e}^{x}\\right]_{0}^{1} \\\\ &\\textstyle = \\mathrm{e}^{1} - \\mathrm{e}^{0} = \\mathrm{e} - 1'), `Tableau : la valeur puis le calcul sur deux rangées alignées (${b[0]})`)
    verifier((await erreursKatex(page)) === 0, 'Aucune formule en erreur (KaTeX)')
    await capture(page, CAPTURES, '2-ex-avec-calcul')

    // 1/x sur [1 ; 2] : ln 2 (la case reste cochée : réglage de l'aire).
    await modifier(page, 0, '1/x')
    await onglet(page, 'Aire')
    await bornes(page, '1', '2')
    r = await resultat(page)
    l = await lignes(page)
    verifier(r === '= \\ln 2 \\approx 0{,}69' && l[0]?.endsWith('\\left[\\ln x\\right]_{1}^{2} = \\ln 2 - \\ln 1 = \\ln 2'), `1/x sur [1 ; 2] : ln 2, [ln x]₁² = ln 2 − ln 1 (« ${r} » ; ${l.join(' | ')})`)
    await capture(page, CAPTURES, '3-un-sur-x-ln2')

    // sin sur [0 ; π], borne tapée « π ».
    await modifier(page, 0, 'sin(x)')
    await onglet(page, 'Aire')
    await bornes(page, '0', 'π')
    r = await resultat(page)
    l = await lignes(page)
    verifier(r === '= 2' && l[0]?.includes('\\right]_{0}^{\\pi}') && l[0]?.endsWith('= 2'), `sin sur [0 ; π] : 2, borne π lue exacte (« ${r} » ; ${l.join(' | ')})`)
    await capture(page, CAPTURES, '4-sin-0-pi')

    // Aire coupée par l'axe : x³ − x sur [−1 ; 1].
    await modifier(page, 0, 'x^3 - x')
    await onglet(page, 'Aire')
    await bornes(page, '-1', '1')
    r = await resultat(page)
    l = await lignes(page)
    verifier(r === '= 0' && l.length === 3 && l[0].endsWith('= \\frac{1}{4}') && l[1].endsWith('= -\\frac{1}{4}') && l[2] === '\\text{Aire} = \\frac{1}{4} + \\left|-\\frac{1}{4}\\right| = \\frac{1}{2}', `x³ − x sur [−1 ; 1] : intégrale 0 ; calcul : deux morceaux, puis l’aire 1/2 (${l.join(' | ')})`)
    verifier((await page.locator('.onglet-aire .aire-negative').count()) === 1, 'Aire coupée par l’axe : la note d’avant reste')
    b = await boites(page)
    verifier(b[0]?.startsWith('\\begin{array}{l} \\text{Intégrale} = 0 \\\\ \\begin{aligned}') && b[0].includes('\\text{Aire} &\\textstyle = '), `Tableau : l’intégrale, puis le calcul aligné (${b[0]})`)
    verifier((await erreursKatex(page)) === 0, 'Aire coupée : aucune formule en erreur')
    await capture(page, CAPTURES, '5-coupee-par-axe-calcul')

    // Pas de primitive simple : x·eˣ sur [0 ; 2].
    await modifier(page, 0, 'x e^x')
    await onglet(page, 'Aire')
    await bornes(page, '0', '2')
    r = await resultat(page)
    verifier(r === '\\approx 8{,}39', `x·eˣ sur [0 ; 2] : valeur approchée d’avant (« ${r} »)`)
    verifier(!(await caseCalcul(page).isEnabled()) && !(await caseCalcul(page).isChecked()), 'Pas de primitive simple : case grisée (décochée à l’écran)')
    verifier(/Pas de primitive simple/.test((await page.locator('.onglet-aire .aire-sans-primitive').textContent()) ?? ''), 'Petite note « Pas de primitive simple : valeur approchée »')
    b = await boites(page)
    verifier(b.length === 1 && b[0] === '\\text{Aire} \\approx 8{,}39', `Tableau : la valeur seule, comme avant (${b.join(' | ')})`)
    await capture(page, CAPTURES, '6-sans-primitive')

    // Retour à eˣ ; conservation et rechargement.
    await modifier(page, 0, 'e^x')
    await onglet(page, 'Aire')
    await bornes(page, '0', '1')
    await page.waitForTimeout(1000)
    const aire = ((await lireConserve(page, CLE))?.pages.flatMap(([, x]) => x) ?? []).find((e) => e.genre === 'aire')
    verifier(aire?.calcul === true, `Conservation : « calcul » gardé dans l’aire (${JSON.stringify(aire)})`)
    const avant = (await boites(page)).join('|')
    await page.reload({ waitUntil: 'domcontentloaded' })
    await rouvrir(page)
    const apres = (await boites(page)).join('|')
    verifier(apres === avant && apres.includes('\\left[\\mathrm{e}^{x}\\right]_{0}^{1}'), `Rechargement : l’étiquette revient avec le calcul (${apres})`)
    await capture(page, CAPTURES, '7-apres-rechargement')

    // Export PDF : texte (invisible) et page rendue.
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
    verifier(notes.includes('Aire sous f de 0 à 1 : = e − 1 ≈ 1,72') && notes.includes('Calcul : ∫ de 0 à 1 eˣ dx = [eˣ] de 0 à 1 = e¹ − e⁰ = e − 1'), `Export PowerPoint : valeur exacte et calcul dans les notes (${(notes.match(/(Aire sous|Calcul :)[^<]*/g) ?? []).join(' | ')})`)
    const texte = execFileSync('pdftotext', [join(CAPTURES, 'export.pdf'), '-']).toString()
    verifier(/Aire sous f de 0 à 1 : = e - 1 environ 1,72/.test(texte) && /Calcul : intégrale de 0 à 1 e\^x dx = \[e\^x\] de 0 à 1 = e¹ - e\^0 = e - 1/.test(texte), `Export PDF : valeur exacte et calcul dans le texte (${(texte.match(/(Aire sous|Calcul :)[^\n]*/g) ?? []).join(' | ')})`)
    const n = Number(execFileSync('pdfinfo', [join(CAPTURES, 'export.pdf')]).toString().match(/Pages:\s+(\d+)/)?.[1])
    let pageAire = 0
    for (let i = 1; i <= n && !pageAire; i++) if (/Calcul :/.test(execFileSync('pdftotext', ['-f', String(i), '-l', String(i), join(CAPTURES, 'export.pdf'), '-']).toString())) pageAire = i
    verifier(pageAire > 0, `PDF : page du repère trouvée (${pageAire} sur ${n})`)
    if (pageAire) execFileSync('pdftoppm', ['-png', '-r', '110', '-f', String(pageAire), '-l', String(pageAire), join(CAPTURES, 'export.pdf'), join(CAPTURES, '9-pdf-page-aire')])
    await page.keyboard.press('Escape')
  } catch (e) {
    console.error(e)
    verifier(false, `Exception sous une courbe : ${e.message}`)
    await page.screenshot({ path: join(CAPTURES, 'erreur-sous.png') }).catch(() => {})
  }
  toutesErreurs.push(...erreurs)
  await ctx.close()
}

// ---------- entre deux courbes ----------
{
  const { ctx, page, erreurs } = await contexte(browser, { largeur: 1280, hauteur: 720, dsf: 2 })
  try {
    await projeter(page, CHAPITRE)
    await pageRepere(page)
    await tracer(page, 'x^2')
    await tracer(page, 'x')
    await mode(page, 'Entre deux courbes')
    await page.locator('.aire-proposees button').first().click()
    await page.waitForTimeout(400)
    let r = (await dataTex(page, '.onglet-aire .aire-resultat'))[0] ?? ''
    verifier(r === 'A_{1} = \\frac{1}{6} \\approx 0{,}17', `Entre x² et x : A₁ = 1/6 (« ${r} »)`)
    verifier(!(await caseCalcul(page).isChecked()) && (await caseCalcul(page).isEnabled()), 'Entre deux courbes : « Montrer le calcul » décochée d’office')
    await caseCalcul(page).check()
    await page.waitForTimeout(400)
    let l = await lignes(page)
    verifier(l.length === 1 && l[0].startsWith('\\int_{0}^{1} \\left(g(x) - f(x)\\right)\\,\\mathrm{d}x = \\left[-\\frac{x^{3}}{3} + \\frac{x^{2}}{2}\\right]_{0}^{1}') && l[0].endsWith('= \\frac{1}{6}'), `Entre x² et x : primitive de g − f, [ … ]₀¹ = 1/6 (${l.join(' | ')})`)
    let b = await boites(page)
    verifier(b.some((t) => t.startsWith('\\begin{array}{l} A_{1} = \\frac{1}{6}') && t.includes('&\\textstyle = \\left[-\\frac{x^{3}}{3}')), `Tableau : A₁ puis le calcul aligné (${b.join(' | ')})`)
    verifier((await erreursKatex(page)) === 0, 'Entre deux courbes : aucune formule en erreur')
    await capture(page, CAPTURES, '8-entre-x2-x-calcul')

    // eˣ et 1 sur [0 ; 1] : e − 2.
    await modifier(page, 0, 'e^x')
    await modifier(page, 1, '1')
    await mode(page, 'Entre deux courbes')
    await bornes(page, '0', '1')
    r = (await dataTex(page, '.onglet-aire .aire-resultat'))[0] ?? ''
    l = await lignes(page)
    verifier(r === 'A_{1} = \\mathrm{e} - 2 \\approx 0{,}72' && l[0]?.endsWith('= \\mathrm{e} - 2'), `Entre eˣ et 1 sur [0 ; 1] : e − 2 (« ${r} » ; ${l.join(' | ')})`)
    await capture(page, CAPTURES, '8b-entre-ex-1-calcul')
  } catch (e) {
    console.error(e)
    verifier(false, `Exception entre deux courbes : ${e.message}`)
    await page.screenshot({ path: join(CAPTURES, 'erreur-entre.png') }).catch(() => {})
  }
  toutesErreurs.push(...erreurs)
  await ctx.close()
}

// ---------- deux écrans ----------
{
  const { ctx, page: prof, erreurs } = await contexte(browser, { largeur: 1280, hauteur: 720, dsf: 2 })
  try {
    await prof.goto(`${BASE}${CHAPITRE}&role=prof`, { waitUntil: 'domcontentloaded' })
    await prof.waitForSelector('.prof-scene .diapo', { timeout: 40000 })
    const classe = await ctx.newPage()
    await classe.setViewportSize({ width: 1280, height: 720 })
    await classe.goto(`${BASE}${CHAPITRE}&role=diapos`, { waitUntil: 'domcontentloaded' })
    await classe.waitForSelector('.projection-scene-diapo .diapo', { timeout: 40000 })
    await classe.getByRole('button', { name: 'Continuer sans' }).click()
    await prof.waitForTimeout(800)
    await prof.getByRole('button', { name: /Écran blanc/ }).first().click()
    await prof.waitForTimeout(400)
    await prof.locator('.prof-scene-zone .blanc-fond').click()
    await prof.getByRole('menuitemradio', { name: /^Repère \(traceur\)/ }).click()
    await prof.waitForTimeout(300)
    await tracer(prof, 'e^x')
    await onglet(prof, 'Aire')
    await prof.getByText(/Aire sous/).click()
    await prof.waitForTimeout(300)
    await bornes(prof, '0', '1')
    await classe.waitForTimeout(700)
    let b = await boites(classe)
    verifier(b.length === 1 && b[0] === '\\text{Aire} = \\mathrm{e} - 1 \\approx 1{,}72', `Deux écrans : la valeur exacte au tableau (${b.join(' | ')})`)
    await caseCalcul(prof).check()
    await classe.waitForTimeout(800)
    b = await boites(classe)
    verifier(b.length === 1 && b[0].includes('&\\textstyle = \\left[\\mathrm{e}^{x}\\right]_{0}^{1} \\\\ &\\textstyle = \\mathrm{e}^{1} - \\mathrm{e}^{0} = \\mathrm{e} - 1'), `Deux écrans : « Montrer le calcul » coché chez le professeur → le calcul au tableau (${b.join(' | ')})`)
    verifier((await classe.locator('.projection-palette--traceur').count()) === 0, 'Deux écrans : le panneau reste chez le professeur')
    verifier((await erreursKatex(classe)) === 0, 'Écran de la classe : aucune formule en erreur')
    await capture(prof, CAPTURES, '10-deux-ecrans-prof')
    await capture(classe, CAPTURES, '10-deux-ecrans-classe')
  } catch (e) {
    console.error(e)
    verifier(false, `Exception deux écrans : ${e.message}`)
    await prof.screenshot({ path: join(CAPTURES, 'erreur-deux-ecrans.png') }).catch(() => {})
  }
  toutesErreurs.push(...erreurs)
  await ctx.close()
}

verifier(toutesErreurs.length === 0, `0 erreur console (${toutesErreurs.slice(0, 5).join(' | ')})`)
await writeFile(join(CAPTURES, 'erreurs-console.txt'), toutesErreurs.join('\n'))
await browser.close()
srv.close()
process.exit(bilan() ? 1 : 0)
