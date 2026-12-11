/*
 * Vérification Playwright du lot 2 du traceur 2D (11/12/2026, `lib/projection/statistique.ts`, `TraceurStat.tsx`) : onglet « Stat »
 * (neuf onglets, point « nouveau »), nuage de points tapé (saisie libre jamais bloquée), collé d'un tableur dans une case et dans la
 * zone « Coller toute la série », point moyen, moindres carrés, Mayer (n impair), r, valeur estimée, effacer + Ctrl+Z ; loi normale
 * (μ, σ tapés, cadrage, P coloriée, repères, animation), loi binomiale (P(X = k), n = 100, normale superposée et approximation,
 * animation de p) ; conservation et rechargement, export PDF et PowerPoint relus, éléments abîmés ignorés, deux écrans (animation
 * calculée au tableau), téléphone 390 × 844, 870 × 400, thème sombre, 0 erreur console. Captures pour le professeur à 1 280 × 720,
 * dsf 2. NON importé par l'application.
 * Usage : node scripts/verif-projection/verif-traceur-stat.mjs <build> <dossier des captures>
 */
import { mkdir, stat, writeFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { BASE, capture, compteur, contexte, dansFenetre, lireConserve, navigateur, pluspetiteCible, projeter, serveur } from './commun.mjs'

const [, , BUILD, CAPTURES = 'captures-traceur-stat'] = process.argv
if (!BUILD) {
  console.error('Usage : node scripts/verif-projection/verif-traceur-stat.mjs <build> <captures>')
  process.exit(1)
}
await mkdir(CAPTURES, { recursive: true })
const { verifier, bilan } = compteur()
const srv = await serveur(BUILD)
const browser = await navigateur()
const STAT = '/5e-6h/statistique-a-deux-variables/projeter'
const LOIS = '/6e-6h/variables-aleatoires/projeter'
const CLE_STAT = '5e-6h/statistique-a-deux-variables'
const CLE_LOIS = '6e-6h/variables-aleatoires'
const toutesErreurs = []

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
async function mode(p, nom) {
  await onglet(p, 'Stat')
  await p.locator('.stat-modes [role="radio"]', { hasText: nom }).click()
  await p.waitForTimeout(250)
}
async function remplir(loc, v) {
  await loc.fill(v)
  await loc.press('Enter')
  await loc.page().waitForTimeout(300)
}
const cellule = (p, k, i) => p.getByRole('textbox', { name: `${k} de la ligne ${i}`, exact: true })
async function taperSerie(p, points) {
  for (const [i, [x, y]] of points.entries()) {
    await cellule(p, 'x', i + 1).fill(String(x).replace('.', ','))
    await cellule(p, 'y', i + 1).fill(String(y).replace('.', ','))
  }
  await cellule(p, 'y', points.length).press('Enter')
  await p.waitForTimeout(200)
}
/** Collage (presse-papiers simulé : événement « paste » avec ses données, comme un Ctrl+V venu d'un tableur). */
async function collerDans(loc, texte) {
  await loc.evaluate((el, texte) => {
    el.focus()
    const dt = new DataTransfer()
    dt.setData('text/plain', texte)
    el.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }))
  }, texte)
  await loc.page().waitForTimeout(400)
}
async function curseur(loc, v) {
  await loc.evaluate((el, v) => {
    const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set
    set.call(el, String(v))
    el.dispatchEvent(new Event('input', { bubbles: true }))
    el.dispatchEvent(new Event('change', { bubbles: true }))
  }, v)
  await loc.page().waitForTimeout(300)
}
/** Vue du repère de la page affichée (gardée dans IndexedDB) → point d'écran logique d'un point du repère. */
async function vueConservee(p, cle) {
  await p.waitForTimeout(900)
  const d = await lireConserve(p, cle)
  const pages = Object.values(d?.blanches ?? {}).flat()
  return pages.find((x) => x.fond === 'repere')?.vue ?? { ex: 1, ey: 1, cx: 0, cy: 0 }
}
/** Bord droit du panneau du traceur, en px logiques de la scène. */
const bordPanneau = (p) =>
  p.evaluate(() => {
    const pal = document.querySelector('.projection-palette--traceur').getBoundingClientRect()
    const c = document.querySelector('.projection-scene--principale .projection-scene-cadre').getBoundingClientRect()
    return ((pal.right - c.left) * 1280) / c.width
  })
const versEcran = (v, [x, y]) => [640 + ((x - v.cx) / v.ex) * 40, 360 - ((y - v.cy) / v.ey) * 40]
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
const BLEU = 'a > 150 && b > r + 60 && b > g + 30'
const ROUGE = 'a > 150 && r > g + 80 && r > b + 60'
const VIOLET = 'a > 150 && b > g + 50 && r > g + 20 && b > r'
const ORANGE = 'a > 60 && r > 180 && g > 100 && g < 190 && b < 120'
const MAGENTA = 'a > 150 && r > 140 && r > b + 25 && b > g + 40'
const elementsConserves = async (p, cle) => (await lireConserve(p, cle))?.pages.flatMap(([, l]) => l) ?? []
async function rechargerEcranBlanc(p) {
  await p.reload({ waitUntil: 'domcontentloaded' })
  await p.waitForSelector('.projection-scene-diapo .diapo, .projection-scene-diapo .projection-blanc', { timeout: 40000 })
  await p.waitForTimeout(900)
  if ((await p.locator('.traceur-calque--enrichi').count()) === 0) {
    await p.keyboard.press('b')
    await p.waitForTimeout(700)
  }
}
async function exporter(p, nomFichier) {
  await p.keyboard.press('b')
  await p.mouse.move(400, 400)
  await p.getByRole('button', { name: 'Télécharger le PowerPoint ou le PDF annoté' }).click()
  for (const [nom, ext] of [
    [/PowerPoint/, 'pptx'],
    [/PDF/, 'pdf'],
  ]) {
    const attente = p.waitForEvent('download', { timeout: 180000 })
    await p.locator('.projection-palette--export button', { hasText: nom }).first().click()
    const tel = await attente
    await tel.saveAs(join(CAPTURES, `${nomFichier}.${ext}`))
    verifier((await stat(join(CAPTURES, `${nomFichier}.${ext}`))).size > 20000, `Export ${nomFichier}.${ext} téléchargé`)
    await p.waitForTimeout(800)
  }
  await p.keyboard.press('Escape')
  const notes = execFileSync('python3', ['-c', 'import sys,zipfile;z=zipfile.ZipFile(sys.argv[1]);print("\\n".join(z.read(n).decode() for n in z.namelist() if "notesSlide" in n and n.endswith(".xml")))', join(CAPTURES, `${nomFichier}.pptx`)]).toString()
  const texte = execFileSync('pdftotext', [join(CAPTURES, `${nomFichier}.pdf`), '-']).toString()
  return { notes, texte }
}
async function pagePdf(fichier, motif, sortie) {
  const n = execFileSync('pdfinfo', [fichier]).toString().match(/Pages:\s+(\d+)/)?.[1]
  for (let i = 1; i <= Number(n); i++)
    if (motif.test(execFileSync('pdftotext', ['-f', String(i), '-l', String(i), fichier, '-']).toString())) {
      execFileSync('pdftoppm', ['-png', '-r', '100', '-f', String(i), '-l', String(i), fichier, sortie])
      return i
    }
  return 0
}
async function injecterAbimes(p, cle, abimes) {
  const d = await lireConserve(p, cle)
  const cleRepere = d.pages.find(([, l]) => l.some((e) => e.genre === 'nuage' || e.genre === 'loi'))[0]
  const d2 = { ...d, pages: d.pages.map(([k, l]) => [k, k === cleRepere ? [...l, ...abimes] : l]) }
  await p.evaluate(
    ({ cle, d2 }) =>
      new Promise((ok) => {
        const r = indexedDB.open('math-belgium-projection', 1)
        r.onsuccess = () => {
          const t = r.result.transaction('annotations', 'readwrite')
          t.objectStore('annotations').put(d2, cle)
          t.oncomplete = () => ok(true)
        }
      }),
    { cle, d2 },
  )
}

const SERIE_MAIN = [
  [1, 2],
  [2, 4],
  [3, 5],
  [4, 4],
  [5, 5],
]
const TABLEUR_VOITURES = 'Puissance (ch)\tConsommation (L/100 km)\n75\t4,8\n90\t5,2\n105\t5,6\n120\t6,0\n140\t6,5\n160\t7,1\n180\t7,5\n200\t8,2\n'
const COURS_MACHINE = '(1 ; 0,8), (2 ; 1,1), (3 ; 1,4), (4 ; 2,0), (5 ; 2,3), (6 ; 2,7), (7 ; 3,0)'

// ---------- 1 280 × 720 : nuage de points ----------
{
  const { ctx, page, erreurs } = await contexte(browser, { largeur: 1280, hauteur: 720, dsf: 2 })
  try {
    await projeter(page, STAT)
    await pageRepere(page)
    await ouvrirTraceur(page)
    const onglets = await page.locator('.traceur-onglet').allTextContents()
    verifier(onglets.length === 9 && onglets[8] === 'Stat', `Neuf onglets, « Stat » à la fin (${onglets.join(', ')})`)
    verifier((await page.locator('.traceur-onglet', { hasText: 'Stat' }).locator('.pastille-point').count()) === 1, 'Onglet Stat : point « nouveau » avant ouverture')
    // Maquette B du 11/12/2026 : plus de case « Réduire » (« — » de la fenêtre) ; neuf onglets sans trou — trois rangées de trois,
    // ou, en disposition compacte (deux colonnes), « Stat » seul sur la dernière rangée, sur les deux colonnes.
    const grille = await page.evaluate(() => {
      const t = [...document.querySelectorAll('.traceur-onglet')].map((e) => e.getBoundingClientRect())
      return { compacte: !!document.querySelector('.projection-palette--traceur.compacte'), rangs: new Set(t.map((r) => Math.round(r.top))).size, large: t[8].width > t[0].width * 1.6 }
    })
    verifier((grille.compacte ? grille.rangs === 5 && grille.large : grille.rangs === 3) && (await page.locator('.traceur-reduire').count()) === 0, `Neuf onglets sans trou, plus de case « Réduire » (${JSON.stringify(grille)})`)
    await capture(page, CAPTURES, '0-onglets', '.projection-palette--traceur')
    await onglet(page, 'Stat')
    verifier((await page.locator('.traceur-onglet .pastille-point').count()) <= 1 && (await page.locator('.traceur-onglet', { hasText: 'Stat' }).locator('.pastille-point').count()) === 0, 'Onglet Stat ouvert : sa pastille s’en va')
    const modes = await page.locator('.stat-modes [role="radio"]').allTextContents()
    verifier(modes.join('|') === 'Nuage de points|Loi normale|Loi binomiale', `Trois modes (${modes.join(', ')})`)
    verifier((await page.locator('.stat-modes [aria-checked="true"]').textContent()) === 'Nuage de points', 'Nuage de points d’office')
    verifier(await page.getByRole('button', { name: 'Tracer le nuage' }).isDisabled(), '« Tracer le nuage » grisé tant que le tableau est vide')

    // ----- saisie libre jamais bloquée -----
    await cellule(page, 'x', 1).fill('1,2,3')
    await cellule(page, 'y', 1).fill('−4')
    await cellule(page, 'y', 1).press('Enter')
    verifier((await cellule(page, 'x', 1).inputValue()) === '1,2,3', 'Saisie libre : « 1,2,3 » reste tel quel (rien d’effacé)')
    verifier((await cellule(page, 'y', 1).inputValue()) === '-4', 'Saisie libre : « − » typographique → « - » (seule transformation)')
    verifier(/Ligne 1 : x \(« 1,2,3 »\) n’est pas un nombre/.test(await page.locator('.stat-erreurs').textContent()), 'Cellule illisible : message clair, ligne ignorée')
    await cellule(page, 'x', 1).fill('')
    await cellule(page, 'y', 1).fill('')

    // ----- série tapée (cours : y = 0,6x + 2,2) -----
    await taperSerie(page, SERIE_MAIN)
    verifier((await page.locator('.stat-ligne').count()) === 6, 'Une ligne vide est ajoutée au bout du tableau')
    await page.getByRole('button', { name: 'Tracer le nuage' }).click()
    await page.waitForTimeout(400)
    let vue = await vueConservee(page, CLE_STAT)
    let ok = true
    for (const pt of SERIE_MAIN) ok = ok && (await trouve(page, versEcran(vue, pt), BLEU, 10))
    verifier(ok, 'Nuage : les cinq points dessinés à leur place (vue cadrée)')
    const [g0x] = versEcran(vue, [0, 0])
    const bord = await bordPanneau(page)
    verifier(g0x > bord && g0x < bord + 160, `Cadrage : le nuage à droite du panneau (bord ${Math.round(bord)} px), l’axe des y visible (x = 0 à ${Math.round(g0x)} px)`)
    await page.getByRole('checkbox', { name: /Point moyen/ }).check()
    await page.getByRole('checkbox', { name: /moindres carrés/ }).check()
    await page.waitForTimeout(300)
    let b = await boites(page)
    verifier(b.includes('y = 0{,}6x + 2{,}2'), `Moindres carrés : y = 0,6x + 2,2 exact (${b.join(' | ')})`)
    verifier((await libres(page)).some((t) => t === 'G(3\\,;4)'), 'Point moyen : G(3 ; 4) près de sa croix')
    verifier(await trouve(page, versEcran(vue, [4.5, 0.6 * 4.5 + 2.2]), ROUGE, 10), 'Droite des moindres carrés dessinée (rouge)')
    verifier(/a \\approx 0\{,\}6|a = 0\{,\}6|0\{,\}6/.test((await page.locator('.stat-mc').getAttribute('data-tex')) ?? ''), 'Panneau : équation des moindres carrés')
    await page.getByRole('checkbox', { name: /Mayer/ }).check()
    await page.getByRole('checkbox', { name: /corrélation/ }).check()
    await page.waitForTimeout(300)
    b = await boites(page)
    verifier(b.some((t) => t.startsWith('y \\approx 0{,}667x + 2')), `Mayer : y ≈ 0,667x + 2 (${b.join(' | ')})`)
    verifier(b.includes('r \\approx 0{,}77'), 'r ≈ 0,77')
    verifier(/corrélation positive moyenne/.test(await page.locator('.onglet-stat').textContent()), 'Panneau : « corrélation positive moyenne » (tableau du cours)')
    const lib = await libres(page)
    verifier(lib.includes('G_1') && lib.includes('G_2'), 'Mayer : G₁ et G₂ nommés')
    verifier(await trouve(page, versEcran(vue, [1.5, 3]), VIOLET, 14), 'Mayer : croix de G₁ (violet)')
    await page.getByRole('checkbox', { name: /Valeur estimée/ }).check()
    await remplir(page.locator('.onglet-stat .traceur-champ input').first(), '6')
    b = await boites(page)
    verifier(b.includes('x = 6 :\\ y = 5{,}8') && b.some((t) => t.startsWith('x = 6 :\\ y = 6')), `Valeur estimée x = 6 : y = 5,8 (moindres carrés) et 6 (Mayer) (${b.join(' | ')})`)
    await capture(page, CAPTURES, '1-nuage-cours')

    // ----- effacer, Ctrl+Z -----
    const avantEff = (await boites(page)).sort().join('|')
    await page.getByRole('button', { name: 'Effacer le nuage' }).click()
    await page.waitForTimeout(300)
    verifier((await boites(page)).length === 0, 'Effacer le nuage : plus rien au tableau')
    await page.mouse.click(900, 650)
    await page.keyboard.press('Control+z')
    await page.waitForTimeout(400)
    verifier((await boites(page)).sort().join('|') === avantEff, 'Ctrl+Z : le nuage revient avec ses options')

    // ----- collage depuis un tableur dans une case (voitures du cours) -----
    await onglet(page, 'Stat')
    await page.getByRole('checkbox', { name: /Mayer/ }).uncheck()
    await collerDans(cellule(page, 'x', 1), TABLEUR_VOITURES)
    verifier(/8 couples collés \(en-tête sauté\)/.test(await page.locator('.stat-message').textContent()), `Collage tableur : « 8 couples collés (en-tête sauté) »`)
    verifier((await cellule(page, 'y', 1).inputValue()) === '4,8' && (await cellule(page, 'x', 8).inputValue()) === '200', 'Collage tableur : tableau rempli (virgule décimale)')
    await remplir(page.locator('.onglet-stat .traceur-champ input').first(), '110')
    await page.getByRole('button', { name: 'Cadrer la vue' }).click()
    await page.waitForTimeout(400)
    b = await boites(page)
    verifier(b.includes('y \\approx 0{,}0267x + 2{,}79'), `Voitures : y ≈ 0,0267x + 2,79 (cours) (${b.join(' | ')})`)
    verifier(b.includes('x = 110 :\\ y \\approx 5{,}73'), 'Voitures : 110 ch → y ≈ 5,73 L/100 km (cours)')
    verifier(b.includes('r \\approx 0{,}998') || b.some((t) => /^r \\approx 0\{,\}99/.test(t)), `Voitures : r (${b.filter((t) => t.startsWith('r')).join(' | ')})`)
    vue = await vueConservee(page, CLE_STAT)
    verifier(await trouve(page, versEcran(vue, [200, 8.2]), BLEU, 12), 'Voitures : le point (200 ; 8,2) dans la vue cadrée')
    await capture(page, CAPTURES, '2-voitures-collees')

    // ----- zone « Coller toute la série » : texte du cours, n impair -----
    await page.locator('.stat-collage summary').click()
    await page.locator('.stat-zone').fill(COURS_MACHINE)
    await page.getByRole('button', { name: 'Lire la série' }).click()
    await page.waitForTimeout(300)
    await page.getByRole('checkbox', { name: /Mayer/ }).check()
    await page.getByRole('checkbox', { name: /Valeur estimée/ }).uncheck()
    await page.getByRole('checkbox', { name: /moindres carrés/ }).uncheck()
    await page.getByRole('button', { name: 'Cadrer la vue' }).click()
    await page.waitForTimeout(400)
    b = await boites(page)
    verifier(b.some((t) => t.startsWith('y = 0{,}4x + 0{,}3')), `Machine (n = 7) : Mayer y = 0,4x + 0,3 (${b.join(' | ')})`)
    verifier(/groupes de 3 et 4 données \(n impair : une de moins dans le premier\)/.test(await page.locator('.stat-mayer').textContent()), 'Mayer, n impair : groupes de 3 et 4 (cours)')
    verifier((await libres(page)).includes('G(4\\,;1{,}9)'), 'Machine : G(4 ; 1,9) sur la droite de Mayer')
    await capture(page, CAPTURES, '3-mayer-impair')
    const cible = await pluspetiteCible(page, '.traceur-onglet, .stat-modes .traceur-choix, .stat-cellule, .onglet-stat .traceur-retirer, .stat-actions .traceur-choix')
    verifier(cible >= 43.5, `Cibles ≥ 44 px (${cible})`)

    // ----- conservation, rechargement -----
    const els = await elementsConserves(page, CLE_STAT)
    const n = els.find((e) => e.genre === 'nuage')
    verifier(n && n.points.length === 7 && n.mayer === true && n.pointMoyen === true, `Conservation : le nuage (7 points, options) est gardé`)
    const avant = (await boites(page)).sort().join('|')
    const avantL = (await libres(page)).sort().join('|')
    await rechargerEcranBlanc(page)
    verifier((await boites(page)).sort().join('|') === avant && (await libres(page)).sort().join('|') === avantL, 'Rechargement : étiquettes identiques')

    // ----- export -----
    const { notes, texte } = await exporter(page, 'export-nuage')
    verifier(/Nuage de 7 points ; point moyen G\(4 ; 1,9\) ; droite de Mayer y = 0,4x \+ 0,3 \(G₁\(2 ; 1,1\), G₂\(5,5 ; 2,5\)\) ; r ≈ 0,99/.test(notes), `PowerPoint : le nuage dans les notes (${(notes.match(/Nuage[^<]*/g) ?? []).join(' | ')})`)
    verifier(/Nuage de 7 points ; point moyen G\(4 ; 1,9\) ; droite de Mayer y = 0,4x \+ 0,3 \(G1\(2 ; 1,1\), G2\(5,5 ; 2,5\)\)/.test(texte), `PDF : le nuage dans le texte (${(texte.match(/Nuage[^\n]*/g) ?? []).join(' | ')})`)
    verifier((await pagePdf(join(CAPTURES, 'export-nuage.pdf'), /Nuage de 7 points/, join(CAPTURES, 'pdf-nuage'))) > 0, 'PDF : page du nuage rendue en image')

    // ----- éléments abîmés -----
    await injecterAbimes(page, CLE_STAT, [
      { genre: 'nuage', id: 'abime', points: 'non' },
      { genre: 'loi', id: 'abime2', loi: 'normale', params: { 'μ': 3 } },
      { genre: 'loi', id: 'abime3', loi: 'cauchy', params: {} },
    ])
    await rechargerEcranBlanc(page)
    verifier((await boites(page)).sort().join('|') === avant, 'Éléments abîmés ajoutés : ignorés, le reste identique')
  } catch (e) {
    console.error(e)
    verifier(false, `Exception nuage : ${e.message}`)
    await page.screenshot({ path: join(CAPTURES, 'erreur-nuage.png') }).catch(() => {})
  }
  toutesErreurs.push(...erreurs)
  await ctx.close()
}

// ---------- 1 280 × 720 : lois normale et binomiale ----------
{
  const { ctx, page, erreurs } = await contexte(browser, { largeur: 1280, hauteur: 720, dsf: 2 })
  try {
    await projeter(page, LOIS)
    await pageRepere(page)
    await mode(page, 'Loi normale')
    await page.getByRole('button', { name: /^Tracer/ }).click()
    await page.waitForTimeout(400)
    let b = await boites(page)
    verifier(b.includes('X \\sim \\mathcal{N}(0\\,;1)'), `Loi normale : X ∼ 𝒩(0 ; 1) (${b.join(' | ')})`)
    await page.getByRole('radio', { name: 'entre a et b' }).click()
    await page.waitForTimeout(300)
    b = await boites(page)
    verifier(b.includes('P(-1 \\leq X \\leq 1) \\approx 0{,}6827'), `P(−1 ≤ X ≤ 1) ≈ 0,6827 (${b.join(' | ')})`)
    verifier(/= \\Phi\(1\) - \\Phi\(-1\)|Φ/.test(await page.locator('.stat-proba').innerHTML()) || (await page.locator('.stat-proba .tangente-detail').count()) > 0, 'Panneau : la standardisation Φ(1) − Φ(−1)')
    let vue = await vueConservee(page, CLE_LOIS)
    verifier(await trouve(page, versEcran(vue, [0, 0.15]), ORANGE, 10), 'Aire coloriée sous la cloche (orange)')
    verifier(!(await trouve(page, versEcran(vue, [2, 0.02]), ORANGE, 6)), 'Hors de [−1 ; 1] : pas coloriée')
    verifier(await trouve(page, versEcran(vue, [0, 0.3989]), BLEU, 12), 'Cloche dessinée (sommet 1/√(2π))')
    await page.getByRole('checkbox', { name: /Repères/ }).check()
    await page.waitForTimeout(300)
    const lr = await libres(page)
    verifier(lr.includes('\\mu') && lr.includes('\\mu + 2\\sigma') && lr.includes('\\mu - 3\\sigma'), `Repères μ ± kσ nommés (${lr.join(' | ')})`)
    verifier(/68,27 %/.test(await page.locator('.onglet-stat').textContent()), 'Panneau : 68,27 %, 95,45 %, 99,73 %')
    await capture(page, CAPTURES, '4-normale-centree-reduite')
    // μ et σ tapés (cours : tailles 𝒩(170 ; 8)), P(X ≤ 180).
    const champs = page.locator('.stat-parametres .traceur-champ input')
    await remplir(champs.nth(0), '170')
    await remplir(champs.nth(1), '8')
    await page.getByRole('radio', { name: 'au plus b' }).click()
    await page.waitForTimeout(200)
    await remplir(page.locator('.onglet-stat .aire-bornes input').first(), '180')
    b = await boites(page)
    verifier(b.includes('X \\sim \\mathcal{N}(170\\,;8)') && b.includes('P(X \\leq 180) \\approx 0{,}8944'), `𝒩(170 ; 8) : P(X ≤ 180) ≈ 0,8944 (cours : 1 − 0,8944 = 0,1056) (${b.join(' | ')})`)
    vue = await vueConservee(page, CLE_LOIS)
    const [xg] = versEcran(vue, [170 - 32, 0])
    const [xd] = versEcran(vue, [170 + 32, 0])
    const bordL = await bordPanneau(page)
    verifier(xg > bordL && xd < 1250, `Cadrage : μ ± 4σ à droite du panneau (bord ${Math.round(bordL)} px : ${Math.round(xg)} → ${Math.round(xd)} px)`)
    verifier(await trouve(page, versEcran(vue, [170, densiteNormaleJs(170, 170, 8)]), BLEU, 12), 'Cloche de 𝒩(170 ; 8) à sa place')
    await capture(page, CAPTURES, '5-normale-170-8')
    // Animation de σ : la loi change, puis ⏸ garde la valeur atteinte.
    await page.getByRole('button', { name: /^Animer σ/ }).click()
    await page.waitForTimeout(1200)
    const b1 = (await boites(page)).find((t) => t.startsWith('X \\sim'))
    await page.waitForTimeout(700)
    const b2 = (await boites(page)).find((t) => t.startsWith('X \\sim'))
    verifier(b1 && b2 && b1 !== b2, `Animation de σ : la loi change au tableau (${b1} → ${b2})`)
    await page.getByRole('button', { name: /^Arrêter l’animation de σ/ }).click()
    await page.waitForTimeout(300)
    const b3 = (await boites(page)).find((t) => t.startsWith('X \\sim'))
    await page.waitForTimeout(600)
    verifier((await boites(page)).find((t) => t.startsWith('X \\sim')) === b3, 'Arrêt : la valeur atteinte est gardée')
    await remplir(champs.nth(1), '8')

    // ----- loi binomiale -----
    await mode(page, 'Loi binomiale')
    await page.getByRole('button', { name: /^Tracer/ }).click()
    await page.waitForTimeout(400)
    await page.getByRole('radio', { name: 'égale à k' }).click()
    await page.waitForTimeout(300)
    b = await boites(page)
    verifier(b.includes('X \\sim \\mathcal{B}(10\\,;0{,}5)') && b.includes('P(X = 5) \\approx 0{,}2461'), `𝓑(10 ; 0,5) : P(X = 5) ≈ 0,2461 (252/1024) (${b.join(' | ')})`)
    vue = await vueConservee(page, CLE_LOIS)
    verifier(await trouve(page, versEcran(vue, [5, 0.12]), ORANGE, 10), 'Barre k = 5 coloriée')
    verifier(await trouve(page, versEcran(vue, [3, 0.05]), 'a > 20 && b > r + 30', 10) && !(await trouve(page, versEcran(vue, [3, 0.05]), ORANGE, 6)), 'Barre k = 3 non coloriée (bleu pâle)')
    await capture(page, CAPTURES, '6-binomiale-10')
    const champsB = page.locator('.stat-parametres .traceur-champ input')
    await remplir(champsB.nth(0), '100')
    await page.getByRole('radio', { name: 'au plus b' }).click()
    await page.waitForTimeout(200)
    await remplir(page.locator('.onglet-stat .aire-bornes input').first(), '55')
    await page.getByRole('checkbox', { name: /Normale superposée/ }).check()
    await page.waitForTimeout(400)
    b = await boites(page)
    verifier(b.includes('P(X \\leq 55) \\approx 0{,}8644'), `𝓑(100 ; 0,5) : P(X ≤ 55) ≈ 0,8644 (${b.join(' | ')})`)
    verifier(b.includes('\\mathcal{N}(50\\,;5) :\\ P(X \\leq 55) \\approx 0{,}8643'), 'Normale superposée 𝒩(50 ; 5) : approximation ≈ 0,8643 (cours : Φ(1,1))')
    verifier(/remplies/.test(await page.locator('.stat-approximation').textContent()), 'Conditions du cours remplies (n > 30, 0,3 < p < 0,7)')
    vue = await vueConservee(page, CLE_LOIS)
    verifier(await trouve(page, versEcran(vue, [50, 1 / (5 * Math.sqrt(2 * Math.PI))]), MAGENTA, 12), 'Normale superposée dessinée (magenta)')
    await capture(page, CAPTURES, '7-binomiale-100-normale')
    // Animation de p.
    await page.getByRole('button', { name: /^Animer p/ }).click()
    await page.waitForTimeout(1500)
    const p1 = (await boites(page)).find((t) => t.startsWith('X \\sim \\mathcal{B}'))
    await page.waitForTimeout(600)
    const p2 = (await boites(page)).find((t) => t.startsWith('X \\sim \\mathcal{B}'))
    verifier(p1 !== p2, `Animation de p (${p1} → ${p2})`)
    await page.getByRole('button', { name: /^Arrêter l’animation de p/ }).click()
    await curseur(page.locator('.params input[type="range"]').nth(1), 0.5)
    // n est un entier, même animé.
    await page.getByRole('button', { name: /^Animer n/ }).click()
    await page.waitForTimeout(900)
    const vn = await page.locator('.params .param-valeur').first().textContent()
    verifier(/^n = \d+$/.test(vn.trim()), `n animé reste entier (${vn})`)
    await page.getByRole('button', { name: /^Arrêter l’animation de n/ }).click()
    await remplir(champsB.nth(0), '100')
    await page.waitForTimeout(300)

    // ----- conservation, rechargement, export -----
    const els = await elementsConserves(page, CLE_LOIS)
    verifier(els.filter((e) => e.genre === 'loi').length === 2, 'Conservation : les deux lois gardées')
    const avant = (await boites(page)).sort().join('|')
    await rechargerEcranBlanc(page)
    verifier((await boites(page)).sort().join('|') === avant, 'Rechargement : étiquettes des lois identiques')
    await capture(page, CAPTURES, '8-lois-apres-rechargement')
    const { notes, texte } = await exporter(page, 'export-lois')
    verifier(/Loi normale N\(170 ; 8\) ; P\(X ≤ 180\) ≈ 0,8944 ; repères μ ± σ \(68,27 %\)/.test(notes), `PowerPoint : la loi normale dans les notes (${(notes.match(/Loi normale[^<]*/g) ?? []).join(' | ')})`)
    verifier(/Loi binomiale B\(100 ; 0,5\) ; P\(X ≤ 55\) ≈ 0,8644 ; normale superposée N\(50 ; 5\), approximation avec correction de continuité ≈ 0,8643/.test(notes), `PowerPoint : la loi binomiale dans les notes (${(notes.match(/Loi binomiale[^<]*/g) ?? []).join(' | ')})`)
    verifier(/Loi normale N\(170 ; 8\) ; P\(X <= 180\) environ 0,8944 ; repères mu/.test(texte), `PDF : la loi normale dans le texte (${(texte.match(/Loi normale[^\n]*/g) ?? []).join(' | ')})`)
    verifier((await pagePdf(join(CAPTURES, 'export-lois.pdf'), /Loi binomiale/, join(CAPTURES, 'pdf-lois'))) > 0, 'PDF : page des lois rendue en image')
  } catch (e) {
    console.error(e)
    verifier(false, `Exception lois : ${e.message}`)
    await page.screenshot({ path: join(CAPTURES, 'erreur-lois.png') }).catch(() => {})
  }
  toutesErreurs.push(...erreurs)
  await ctx.close()
}

function densiteNormaleJs(x, mu, s) {
  return Math.exp(-0.5 * ((x - mu) / s) ** 2) / (s * Math.sqrt(2 * Math.PI))
}

// ---------- deux écrans : l'animation est calculée sur l'écran de la classe ----------
{
  const { ctx, page: prof, erreurs } = await contexte(browser, { largeur: 1280, hauteur: 720, dsf: 1 })
  try {
    await prof.goto(`${BASE}${LOIS}?role=prof`, { waitUntil: 'domcontentloaded' })
    await prof.waitForSelector('.prof-scene .diapo', { timeout: 40000 })
    const classe = await ctx.newPage()
    await classe.setViewportSize({ width: 1280, height: 720 })
    await classe.goto(`${BASE}${LOIS}?role=diapos`, { waitUntil: 'domcontentloaded' })
    await classe.waitForSelector('.projection-scene-diapo .diapo', { timeout: 40000 })
    await classe.getByRole('button', { name: 'Continuer sans' }).click()
    await prof.waitForTimeout(800)
    await prof.getByRole('button', { name: /Écran blanc/ }).first().click()
    await prof.waitForTimeout(400)
    await prof.locator('.prof-scene-zone .blanc-fond').click()
    await prof.getByRole('menuitemradio', { name: /^Repère \(traceur\)/ }).click()
    await prof.waitForTimeout(300)
    await mode(prof, 'Loi normale')
    await prof.getByRole('button', { name: /^Tracer/ }).click()
    await prof.getByRole('radio', { name: 'au moins a' }).click()
    await prof.waitForTimeout(300)
    await prof.getByRole('button', { name: /^Animer μ/ }).click()
    await classe.waitForTimeout(1200)
    const c1 = (await boites(classe)).find((t) => t.startsWith('X \\sim'))
    await classe.waitForTimeout(800)
    const c2 = (await boites(classe)).find((t) => t.startsWith('X \\sim'))
    verifier(c1 && c2 && c1 !== c2, `Deux écrans : μ animé au tableau (${c1} → ${c2})`)
    verifier((await boites(classe)).some((t) => t.startsWith('P(X \\geq')), 'Deux écrans : la probabilité coloriée au tableau')
    verifier((await classe.locator('.projection-palette--traceur').count()) === 0, 'Deux écrans : le panneau reste chez le professeur')
    await capture(classe, CAPTURES, 'D-classe-animation')
    await prof.getByRole('button', { name: /^Arrêter l’animation de μ/ }).click()
    await mode(prof, 'Nuage de points')
    await prof.getByRole('button', { name: 'Exemple du cours' }).click()
    await prof.getByRole('button', { name: 'Tracer le nuage' }).click()
    await prof.getByRole('checkbox', { name: /moindres carrés/ }).check()
    await classe.waitForTimeout(800)
    verifier((await boites(classe)).some((t) => t.startsWith('y \\approx 1{,}46x + 6{,}4')), `Deux écrans : la droite des moindres carrés au tableau (${(await boites(classe)).join(' | ')})`)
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
  const suffixe = `${lg}x${ht}${sombre ? '-sombre' : ''}`
  const { ctx, page, erreurs } = await contexte(browser, { largeur: lg, hauteur: ht, sombre, dsf: 2, toucher: lg < 1000 })
  try {
    await projeter(page, STAT)
    await pageRepere(page)
    await onglet(page, 'Stat')
    await page.getByRole('button', { name: 'Exemple du cours' }).click()
    await page.getByRole('button', { name: 'Tracer le nuage' }).click()
    await page.getByRole('checkbox', { name: /moindres carrés/ }).check()
    await page.waitForTimeout(400)
    verifier((await boites(page)).some((t) => t.startsWith('y \\approx 1{,}46x')), `${nom} : nuage et droite posés depuis le panneau`)
    verifier(await dansFenetre(page, '.traceur-onglet'), `${nom} : onglets dans la fenêtre`)
    const debord = await page.evaluate(() => {
      const p = document.querySelector('.projection-palette--traceur')
      return p ? p.scrollWidth - p.clientWidth : -1
    })
    verifier(debord <= 1, `${nom} : le panneau ne défile pas en largeur (${debord})`)
    const cible = await pluspetiteCible(page, '.traceur-onglet, .stat-modes .traceur-choix, .stat-cellule, .onglet-stat .traceur-retirer, .stat-actions .traceur-choix')
    verifier(cible >= 43.5, `${nom} : cibles ≥ 44 px (${cible})`)
    await capture(page, CAPTURES, `9-${suffixe}-nuage`)
    await mode(page, 'Loi binomiale')
    await page.getByRole('button', { name: /^Tracer/ }).click()
    await page.getByRole('radio', { name: 'égale à k' }).click()
    await page.waitForTimeout(400)
    const debord2 = await page.evaluate(() => {
      const p = document.querySelector('.projection-palette--traceur')
      return p ? p.scrollWidth - p.clientWidth : -1
    })
    verifier(debord2 <= 1, `${nom} : panneau des lois sans défilement en largeur (${debord2})`)
    const cible2 = await pluspetiteCible(page, '.stat-calculs .traceur-choix, .onglet-stat .param-lire')
    verifier(cible2 >= 43.5, `${nom} : boutons des lois ≥ 44 px (${cible2})`)
    await capture(page, CAPTURES, `9-${suffixe}-binomiale`)
  } catch (e) {
    console.error(e)
    verifier(false, `Exception ${nom} : ${e.message}`)
    await page.screenshot({ path: join(CAPTURES, `erreur-${suffixe}.png`) }).catch(() => {})
  }
  toutesErreurs.push(...erreurs)
  await ctx.close()
}

verifier(toutesErreurs.length === 0, `0 erreur console (${toutesErreurs.slice(0, 5).join(' | ')})`)
await writeFile(join(CAPTURES, 'erreurs-console.txt'), toutesErreurs.join('\n'))
await browser.close()
srv.close()
process.exit(bilan() ? 1 : 0)
