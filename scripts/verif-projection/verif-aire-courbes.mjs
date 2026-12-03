/*
 * Vérification Playwright de l'aire ENTRE COURBES du traceur (demande du professeur du 03/12/2026) : f(x) = x², g(x) = x + 2 —
 * entre deux courbes avec les bornes proposées (points d'intersection −1 et 2 → 9/2), découpage quand les courbes se croisent
 * (de −2 à 2 : 11/6 + 9/2 = 19/3), « Écrire l'intégrale », borne glissée ; h(x) = 2 − x : zone fermée par trois courbes et l'axe
 * touchée (5/6), zone non fermée (message), deux aires de couleurs différentes, zone déjà coloriée ; g modifiée (x + k) puis k
 * animé (la valeur change) ; annuler ; rechargement ; ancienne aire « sous une courbe » relue à l'identique ; export PDF et
 * PowerPoint relus ; 1 024 × 768, 870 × 400, thème sombre ; deux écrans. Captures en dsf 2. NON importé par l'application.
 * Usage : node scripts/verif-projection/verif-aire-courbes.mjs <build> <dossier des captures>
 */
import { mkdir, stat, writeFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { BASE, capture, compteur, contexte, dansFenetre, ecran, lireConserve, navigateur, pluspetiteCible, projeter, serveur } from './commun.mjs'

const [, , BUILD, CAPTURES = 'captures-aire-courbes'] = process.argv
if (!BUILD) {
  console.error('Usage : node scripts/verif-projection/verif-aire-courbes.mjs <build> <captures>')
  process.exit(1)
}
await mkdir(CAPTURES, { recursive: true })
const { verifier, bilan } = compteur()
const srv = await serveur(BUILD)
const browser = await navigateur()
const CHAPITRE = '/4e/fonction-second-degre/projeter?etapes=etudier'
const CLE = '4e/fonction-second-degre'
const toutesErreurs = []

const PX = (x, y) => [640 + 40 * x, 360 - 40 * y]
const dataTex = (p, sel) => p.locator(sel).evaluateAll((els) => els.map((e) => e.getAttribute('data-tex') ?? ''))
const boites = (p) => dataTex(p, '.traceur-calque--enrichi .traceur-boite')
const resultats = (p) => dataTex(p, '.onglet-aire .aire-resultat')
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
async function mode(p, nom) {
  await onglet(p, 'Aire')
  await p.getByRole('radio', { name: nom }).click()
  await p.waitForTimeout(250)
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
const orange = ([r, , b, a]) => a > 40 && r > b + 40
const violet = ([r, g, b, a]) => a > 40 && b > g + 30 && r > g
async function toucher(p, pt, scene) {
  const [x, y] = await ecran(p, PX(...pt), scene)
  await p.mouse.click(x, y)
  await p.waitForTimeout(400)
}
const elementsConserves = async (p) => (await lireConserve(p, CLE))?.pages.flatMap(([, l]) => l) ?? []

// ---------- 1 280 × 720 : le parcours complet ----------
{
  const { ctx, page, erreurs } = await contexte(browser, { largeur: 1280, hauteur: 720, dsf: 2 })
  try {
    await projeter(page, CHAPITRE)
    await pageRepere(page)
    await tracer(page, 'x^2')
    await tracer(page, 'x+2')
    await onglet(page, 'Aire')
    const modes = await page.locator('.aire-modes [role="radio"]').allTextContents()
    verifier(modes.join(',') === 'Sous une courbe,Entre deux courbes,Toucher une zone', `Onglet Aire : trois modes (${modes.join(', ')})`)
    verifier((await page.getByRole('radio', { name: 'Sous une courbe' }).getAttribute('aria-checked')) === 'true', 'Onglet Aire : « Sous une courbe » d’office (comme avant)')
    verifier((await page.getByText(/Aire sous/).count()) === 1, 'Sous une courbe : la case « Aire sous f » d’avant')

    // ----- entre deux courbes -----
    await mode(page, 'Entre deux courbes')
    const inter = await page.locator('.aire-intersections').getAttribute('data-tex')
    verifier(inter === '-1;2', `Entre deux courbes : points d’intersection trouvés (« ${inter} »)`)
    const proposees = page.locator('.aire-proposees button')
    verifier((await proposees.count()) === 1 && /de/.test(await proposees.first().textContent()), 'Bornes proposées : « de −1 à 2 »')
    await capture(page, CAPTURES, 'A-1-entre-avant')
    await proposees.first().click()
    await page.waitForTimeout(400)
    let r = await resultats(page)
    verifier(r.length === 1 && r[0].includes('\\frac{9}{2}') && r[0].includes('4{,}5'), `Aire entre f et g de −1 à 2 = 9/2 = 4,5 (« ${r[0]} »)`)
    verifier((await page.locator('.aire-morceau-texte').first().textContent())?.includes('g au-dessus, f en dessous'), 'En clair : g au-dessus, f en dessous')
    verifier((await proposees.first().getAttribute('aria-pressed')) === 'true', 'Borne proposée marquée choisie')
    let b = await boites(page)
    verifier(b.some((t) => t.includes('A_{1}') && t.includes('\\frac{9}{2}')), `Étiquette sur le repère « A₁ = 9/2 = 4,5 » (${b.join(' | ')})`)
    const pIn = await pixel(page, PX(0.5, 1))
    const pOut = await pixel(page, PX(0.5, 4))
    verifier(orange(pIn), `Zone entre les courbes coloriée (orange : ${pIn})`)
    verifier(pOut[3] < 10, `Rien de colorié hors de la zone (${pOut})`)
    await capture(page, CAPTURES, 'A-2-entre-9-2')

    // Découpage : de −2 à 2, les courbes se croisent en −1.
    await page.locator('.onglet-aire .aire-bornes input').nth(0).fill('-2')
    await page.locator('.onglet-aire .aire-bornes input').nth(0).press('Enter')
    await page.waitForTimeout(400)
    r = await resultats(page)
    verifier(r[0]?.includes('\\frac{19}{3}'), `Découpage : de −2 à 2, aire = 19/3 (« ${r[0]} »)`)
    const morceaux = await page.locator('.aire-morceau-texte').allTextContents()
    verifier(morceaux.length === 2 && morceaux[0].includes('f au-dessus, g en dessous') && morceaux[1].includes('g au-dessus, f en dessous'), `Découpage : deux morceaux, la courbe du dessus dite en clair (${morceaux.join(' / ')})`)
    const calculs = await dataTex(page, '.aire-morceau-calcul')
    verifier(calculs[0]?.includes('f(x) - g(x)') && calculs[1]?.includes('g(x) - f(x)'), `Découpage : ∫(f − g) puis ∫(g − f) (${calculs.join(' | ')})`)
    verifier(orange(await pixel(page, PX(-1.6, 2.2))), 'Découpage : le morceau de gauche (f au-dessus) colorié aussi')
    await page.getByText('Écrire l’intégrale').click()
    await page.waitForTimeout(300)
    b = await boites(page)
    const integ = b.find((t) => t.includes('A_{1}')) ?? ''
    verifier((integ.match(/\\int/g) ?? []).length === 2 && integ.includes('\\frac{19}{3}') && integ.includes('aligned'), `« Écrire l’intégrale » : les deux intégrales au tableau, un morceau par ligne (${integ})`)
    await capture(page, CAPTURES, 'A-3-entre-decoupage-integrale')

    // Borne glissée : b de 2 à 1, puis rapprochée de 2 (accrochée au point d'intersection).
    const [bx, by] = PX(2, 0)
    const glisser = async (de, a) => {
      const [x0, y0] = await ecran(page, de)
      const [x1, y1] = await ecran(page, a)
      await page.mouse.move(x0, y0)
      await page.mouse.down()
      for (let i = 1; i <= 10; i++) await page.mouse.move(x0 + ((x1 - x0) * i) / 10, y0 + ((y1 - y0) * i) / 10)
      await page.mouse.up()
      await page.waitForTimeout(300)
    }
    await glisser([bx, by], PX(1, 0))
    r = await resultats(page)
    verifier(!!r[0] && !r[0].includes('\\frac{19}{3}'), `Borne b glissée jusqu’à 1 : aire recalculée (« ${r[0]} »)`)
    await glisser(PX(1, 0), PX(2.12, 0))
    r = await resultats(page)
    verifier(r[0]?.includes('\\frac{19}{3}'), `Borne b rapprochée de 2 : accrochée au point d’intersection (« ${r[0]} »)`)

    // ----- toucher une zone -----
    await tracer(page, '2-x')
    await mode(page, 'Toucher une zone')
    verifier(await page.getByLabel('L’axe des x compte comme un bord').isChecked(), 'Toucher une zone : « l’axe des x compte comme un bord » coché d’office')
    await toucher(page, [0.5, 0.1])
    r = await resultats(page)
    verifier(r.length === 1 && r[0].startsWith('A_{2}') && r[0].includes('\\frac{5}{6}'), `Zone de trois bords (x², 2 − x, axe) : A₂ = 5/6 (« ${r[0]} »)`)
    const mz = await page.locator('.aire-zone .aire-morceau-texte').allTextContents()
    verifier(mz.length === 2 && mz[0].includes('f au-dessus, l’axe des x en dessous') && mz[1].includes('h au-dessus, l’axe des x en dessous'), `Zone : décomposition nommée (${mz.join(' / ')})`)
    const pz = await pixel(page, PX(1.5, 0.2))
    verifier(violet(pz), `Zone coloriée d’une autre couleur (violet : ${pz})`)
    verifier(orange(await pixel(page, PX(0.5, 1))), 'La première aire garde sa couleur (orange)')
    b = await boites(page)
    verifier(b.some((t) => t.includes('A_{2}')) && b.some((t) => t.includes('A_{1}')), `Deux étiquettes A₁ et A₂ sur le repère (${b.join(' | ')})`)
    const rects = await page.locator('.traceur-calque--enrichi .traceur-boite').evaluateAll((els) =>
      els.filter((e) => (e.getAttribute('data-tex') ?? '').includes('A_{')).map((e) => {
        const r = e.getBoundingClientRect()
        return { x: r.left, y: r.top, l: r.width, h: r.height }
      }),
    )
    const [r1, r2] = rects
    verifier(rects.length === 2 && (r1.x + r1.l <= r2.x + 1 || r2.x + r2.l <= r1.x + 1 || r1.y + r1.h <= r2.y + 1 || r2.y + r2.h <= r1.y + 1), `Étiquettes A₁ et A₂ sans chevauchement (${JSON.stringify(rects.map((r) => Object.values(r).map(Math.round)))})`)
    await capture(page, CAPTURES, 'A-4-zone-trois-courbes')
    // Zone non fermée.
    await toucher(page, [5, 3])
    const msg = await page.locator('.aire-message').textContent()
    verifier(/pas fermée dans la fenêtre/.test(msg ?? ''), `Zone non fermée : message (« ${msg} »)`)
    verifier((await page.locator('.aire-zone').count()) === 1, 'Zone non fermée : aucune aire ajoutée')
    await capture(page, CAPTURES, 'A-5-zone-non-fermee')
    await toucher(page, [0.5, 0.15])
    verifier(/déjà coloriée/.test((await page.locator('.aire-message').textContent()) ?? ''), 'Toucher une zone déjà coloriée : dit, rien en double')
    // Annuler (Ctrl+Z) : la zone part, puis on la remet.
    await page.evaluate(() => document.activeElement?.blur())
    await page.keyboard.press('Control+z')
    await page.waitForTimeout(400)
    verifier((await page.locator('.aire-zone').count()) === 0 && !(await boites(page)).some((t) => t.includes('A_{2}')), 'Annuler : la zone touchée est retirée')
    await toucher(page, [0.5, 0.1])
    verifier((await page.locator('.aire-zone').count()) === 1, 'Zone touchée de nouveau')

    // ----- g modifiée, puis paramètre animé -----
    await onglet(page, 'Courbes')
    await page.locator('.traceur-editer').nth(1).click()
    await page.locator('.traceur-bloc--saisie .traceur-saisie').first().fill('x+k')
    await page.getByRole('button', { name: 'Modifier', exact: true }).click()
    await page.waitForTimeout(400)
    b = await boites(page)
    const a1 = b.find((t) => t.includes('A_{1}')) ?? ''
    verifier(!!a1 && !a1.includes('\\frac{19}{3}'), `g modifiée (x + k, k = 1) : l’aire entre f et g suit (${a1})`)
    await page.getByRole('button', { name: /^Animer k/ }).click()
    await page.waitForTimeout(900)
    const t1 = (await boites(page)).find((t) => t.includes('A_{1}'))
    await page.waitForTimeout(900)
    const t2 = (await boites(page)).find((t) => t.includes('A_{1}'))
    verifier(!!t1 && !!t2 && t1 !== t2, `▶ k : la valeur de l’aire change pendant l’animation (${t1} → ${t2})`)
    await capture(page, CAPTURES, 'A-6-animation-k')
    await page.getByRole('button', { name: /^Arrêter l’animation de k/ }).click()
    await page.waitForTimeout(300)
    // k arrêté n'importe où : la zone A₂ a pu changer (g la traverse) ; g redevient x + 2 pour la suite.
    await page.locator('.traceur-editer').nth(1).click()
    await page.locator('.traceur-bloc--saisie .traceur-saisie').first().fill('x+2')
    await page.getByRole('button', { name: 'Modifier', exact: true }).click()
    await page.waitForTimeout(400)
    b = await boites(page)
    verifier(b.some((t) => t.includes('A_{1}') && t.includes('\\frac{19}{3}')) && b.some((t) => t.includes('A_{2}') && t.includes('\\frac{5}{6}')), `g redevenue x + 2 : A₁ = 19/3 et A₂ = 5/6 recalculées (${b.join(' | ')})`)

    // ----- conservation, rechargement -----
    await page.waitForTimeout(1000)
    let els = await elementsConserves(page)
    const aires = els.filter((e) => e.genre === 'aire')
    verifier(aires.some((a) => a.mode === 'entre' && a.courbe2) && aires.some((a) => a.mode === 'zone' && Array.isArray(a.point) && a.axe === true), `Conservation : aire entre deux courbes et zone touchée gardées (${JSON.stringify(aires.map((a) => a.mode))})`)
    const avant = (await boites(page)).filter((t) => t.includes('A_')).sort().join('|')
    await page.reload({ waitUntil: 'domcontentloaded' })
    await page.waitForSelector('.projection-scene-diapo .diapo, .projection-scene-diapo .projection-blanc', { timeout: 40000 })
    await page.waitForTimeout(800)
    if ((await page.locator('.traceur-calque--enrichi').count()) === 0) {
      await page.keyboard.press('b')
      await page.waitForTimeout(700)
    }
    const apres = (await boites(page)).filter((t) => t.includes('A_')).sort().join('|')
    verifier(apres === avant && apres.includes('A_{2}'), `Rechargement : les deux aires reviennent à l’identique (${apres})`)
    verifier(violet(await pixel(page, PX(1.5, 0.2))), 'Rechargement : la zone est de nouveau coloriée')
    await capture(page, CAPTURES, 'A-7-apres-rechargement')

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
    verifier(/A₁ \(entre f et g\) : ∫ de −2 à/.test(notes) && /A₂ \(zone entre [^)]*\) : ∫ de 0 à 1 f\(x\) dx \+ ∫ de 1 à 2 h\(x\) dx = 5\/6/.test(notes), `Export PowerPoint : calcul des aires dans les notes (${(notes.match(/A[₁₂][^<]*/g) ?? []).join(' | ')})`)
    const texte = execFileSync('pdftotext', [join(CAPTURES, 'export.pdf'), '-']).toString()
    verifier(/A2 \(zone entre[^)]*\) : intégrale de 0 à 1/.test(texte) && /5\/6/.test(texte), `Export PDF : calcul des aires dans le texte (${(texte.match(/A[12] [^\n]*/g) ?? []).join(' | ')})`)
    const n = execFileSync('pdfinfo', [join(CAPTURES, 'export.pdf')]).toString().match(/Pages:\s+(\d+)/)?.[1]
    // Page du repère : celle dont le texte (invisible) porte le calcul des aires.
    let pageAires = 0
    for (let i = 1; i <= Number(n) && !pageAires; i++) if (/A2 \(zone/.test(execFileSync('pdftotext', ['-f', String(i), '-l', String(i), join(CAPTURES, 'export.pdf'), '-']).toString())) pageAires = i
    verifier(pageAires > 0, `PDF : page du repère trouvée (${pageAires})`)
    execFileSync('pdftoppm', ['-png', '-r', '100', '-f', String(pageAires), '-l', String(pageAires), join(CAPTURES, 'export.pdf'), join(CAPTURES, 'pdf-repere')])
    verifier(Number(n) >= 2, `PDF : ${n} pages, la page du repère rendue en PNG pour relecture`)
    const pptxImg = execFileSync('python3', ['-c', 'import sys,zipfile;z=zipfile.ZipFile(sys.argv[1]);print(len([n for n in z.namelist() if n.startswith("ppt/media/")]))', join(CAPTURES, 'export.pptx')]).toString().trim()
    verifier(Number(pptxImg) >= 2, `PowerPoint : images des pages (${pptxImg})`)
    await page.keyboard.press('Escape')

    // ----- ancienne aire « sous une courbe » (sans les champs du 03/12/2026) relue à l'identique -----
    const d = await lireConserve(page, CLE)
    const f = d.pages.flatMap(([, l]) => l).find((e) => e.genre === 'courbe' && e.nom === 'f')
    const cleRepere = d.pages.find(([, l]) => l.some((e) => e.genre === 'courbe'))[0]
    const ancienne = { genre: 'aire', id: 'ancienne', courbe: f.id, a: 0, b: 2, integrale: false }
    const d2 = { ...d, pages: d.pages.map(([k, l]) => [k, k === cleRepere ? [f, ancienne] : l]) }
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
    await page.waitForTimeout(800)
    if ((await page.locator('.traceur-calque--enrichi').count()) === 0) {
      await page.keyboard.press('b')
      await page.waitForTimeout(700)
    }
    b = await boites(page)
    verifier(b.length === 1 && b[0] === '\\text{Aire} = \\frac{8}{3} \\approx 2{,}67', `Ancienne aire relue à l’identique : « Aire = 8/3 ≈ 2,67 » (${b.join(' | ')})`)
    verifier(orange(await pixel(page, PX(1.5, 0.5))), 'Ancienne aire : orange comme avant')
    await capture(page, CAPTURES, 'A-8-ancienne-aire')
  } catch (e) {
    console.error(e)
    verifier(false, `Exception 1 280 × 720 : ${e.message}`)
    await page.screenshot({ path: join(CAPTURES, 'erreur-1280.png') }).catch(() => {})
  }
  toutesErreurs.push(...erreurs)
  await ctx.close()
}

// ---------- autres tailles, thème sombre ----------
for (const [l, h, sombre] of [
  [1024, 768, false],
  [870, 400, false],
  [1280, 720, true],
]) {
  const nom = `${l}x${h}${sombre ? '-sombre' : ''}`
  const { ctx, page, erreurs } = await contexte(browser, { largeur: l, hauteur: h, sombre, dsf: 2, toucher: l === 870 })
  try {
    await projeter(page, CHAPITRE)
    await pageRepere(page)
    await tracer(page, 'x^2')
    await tracer(page, 'x+2')
    await tracer(page, '2-x')
    await mode(page, 'Entre deux courbes')
    verifier((await page.locator('.aire-paire').count()) === 2, `${nom} : trois courbes → choix de f et de g`)
    // f = x², g = x + 2 : « et » propose g puis h ; on prend g.
    await page.locator('.aire-paire').nth(1).getByRole('radio').first().click()
    await page.waitForTimeout(200)
    await page.locator('.aire-proposees button').first().click()
    await page.waitForTimeout(300)
    const r = await resultats(page)
    verifier(r[0]?.includes('\\frac{9}{2}'), `${nom} : entre f et g = 9/2 (« ${r[0]} »)`)
    verifier(await dansFenetre(page, '.projection-palette--traceur'), `${nom} : panneau dans la fenêtre`)
    verifier((await pluspetiteCible(page, '.onglet-aire button, .onglet-aire .traceur-case')) >= 44, `${nom} : cibles de l’onglet Aire ≥ 44 px`)
    const deborde = await page.evaluate(() => {
      const p = document.querySelector('.projection-palette--traceur')
      return p.scrollWidth > p.clientWidth + 1
    })
    verifier(!deborde, `${nom} : pas de défilement horizontal du panneau`)
    // Clavier : Tab jusqu'au mode « Toucher une zone », Entrée.
    await page.getByRole('radio', { name: 'Entre deux courbes' }).focus()
    await page.keyboard.press('Tab')
    await page.keyboard.press('Enter')
    await page.waitForTimeout(300)
    verifier((await page.getByRole('radio', { name: 'Toucher une zone' }).getAttribute('aria-checked')) === 'true', `${nom} : mode choisi au clavier`)
    await capture(page, CAPTURES, `C-${nom}-entre`)
    // Toucher la zone : au doigt sur l'écran bas (le point n'est ni sous le panneau ni sur la poignée de la borne b = 2).
    const [zx, zy] = await ecran(page, PX(1, 0.4))
    const sous = await page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.className?.baseVal ?? document.elementFromPoint(x, y)?.className, [zx, zy])
    if (l === 870) await page.touchscreen.tap(zx, zy)
    else await page.mouse.click(zx, zy)
    await page.waitForTimeout(400)
    const z = await resultats(page)
    verifier(z.some((t) => t.includes('\\frac{5}{6}')), `${nom} : zone touchée (${l === 870 ? 'au doigt' : 'souris'}) = 5/6 (« ${z.join(' | ')} » ; sous le doigt : ${sous})`)
    if (sombre) {
      const fond = await page.locator('.projection-palette--traceur').evaluate((e) => getComputedStyle(e).backgroundColor)
      verifier(/rgba?\(255, 255, 255/.test(fond), `Thème sombre : panneau clair (${fond})`)
    }
    await capture(page, CAPTURES, `C-${nom}-zone`)
    await page.locator('.projection-palette--traceur').evaluate((e) => e.scrollTo(0, e.scrollHeight))
    await capture(page, CAPTURES, `C-${nom}-zone-bas`)
  } catch (e) {
    console.error(e)
    verifier(false, `Exception ${nom} : ${e.message}`)
    await page.screenshot({ path: join(CAPTURES, `erreur-${nom}.png`) }).catch(() => {})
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
    for (const s of ['x^2', 'x+2', '2-x']) await tracer(prof, s)
    await mode(prof, 'Entre deux courbes')
    await prof.locator('.aire-paire').nth(1).getByRole('radio').first().click()
    await prof.locator('.aire-proposees button').first().click()
    await prof.waitForTimeout(400)
    await mode(prof, 'Toucher une zone')
    await toucher(prof, [0.5, 0.1], '.prof-scene')
    await classe.waitForTimeout(700)
    const b = await boites(classe)
    verifier(b.some((t) => t.includes('A_{1}') && t.includes('\\frac{9}{2}')) && b.some((t) => t.includes('A_{2}') && t.includes('\\frac{5}{6}')), `Deux écrans : les deux aires recalculées au tableau (${b.join(' | ')})`)
    verifier(orange(await pixel(classe, PX(0.5, 1), 8, '.projection-scene')) && violet(await pixel(classe, PX(1.5, 0.2), 8, '.projection-scene')), 'Deux écrans : zones coloriées au tableau, chacune de sa couleur')
    verifier((await classe.locator('.projection-palette--traceur').count()) === 0, 'Deux écrans : le panneau reste chez le professeur')
    await capture(prof, CAPTURES, 'D-1-prof')
    await capture(classe, CAPTURES, 'D-2-classe')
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
