/*
 * Vérification Playwright du lot 3 du traceur 2D (11/12/2026, `lib/projection/fonctionsOutils.ts`, `TraceurFonctions.tsx`) : modes de
 * l'onglet Courbes (Tracer d'office, Transformer, Réciproque, Par morceaux, Cercle et sinus ; pastilles « nouveau »), transformée
 * (translation tapée et animée, symétries, étirement, valeur absolue, originale en gris, P glissé + Ctrl+Z, × + Ctrl+Z), réciproque
 * (x² non bijective → restreinte, M animé, M′), fonction par morceaux (case f(x), panneau, tableau, raccords pleins / creux,
 * continuité dite, modification), cercle et sinusoïde (animation jusqu'à 2π, x = π/2, cos), noms des axes ; conservation et
 * rechargement, export PDF et PowerPoint relus (notes), éléments abîmés ignorés, deux écrans (animation calculée au tableau),
 * téléphone 390 × 844, 870 × 400, thème sombre, 0 erreur console. Captures pour le professeur à 1 280 × 720, dsf 2.
 * NON importé par l'application.
 * Usage : node scripts/verif-projection/verif-traceur-fonctions.mjs <build> <dossier des captures>
 */
import { mkdir, stat, writeFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { BASE, capture, compteur, contexte, dansFenetre, glisser, lireConserve, navigateur, pluspetiteCible, projeter, serveur } from './commun.mjs'

const [, , BUILD, CAPTURES = 'captures-traceur-fonctions'] = process.argv
if (!BUILD) {
  console.error('Usage : node scripts/verif-projection/verif-traceur-fonctions.mjs <build> <captures>')
  process.exit(1)
}
await mkdir(CAPTURES, { recursive: true })
const { verifier, bilan } = compteur()
const srv = await serveur(BUILD)
const browser = await navigateur()
const CH4 = '/4e/caracteristiques-fonctions-reference/projeter'
const CLE4 = '4e/caracteristiques-fonctions-reference'
const TRIGO = '/5e-4h/trigonometrie/projeter'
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
  await onglet(p, 'Courbes')
  await p.locator('.courbes-modes [role="radio"]', { hasText: nom }).click()
  await p.waitForTimeout(300)
}
async function tracer(p, expr) {
  await mode(p, 'Tracer')
  const champ = p.locator('.traceur-bloc--saisie .traceur-saisie').first()
  await champ.fill(expr)
  await champ.press('Enter')
  await p.waitForTimeout(400)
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
const versEcran = (v, [x, y]) => [640 + ((x - v.cx) / v.ex) * 40, 360 - ((y - v.cy) / v.ey) * 40]
async function vueConservee(p, cle) {
  await p.waitForTimeout(900)
  const d = await lireConserve(p, cle)
  const pages = Object.values(d?.blanches ?? {}).flat()
  return pages.find((x) => x.fond === 'repere')?.vue ?? { ex: 1, ey: 1, cx: 0, cy: 0 }
}
/** Couleur d'un pixel du canvas des courbes (px logiques). */
function pixel(p, [x, y], scene = '.projection-scene--principale') {
  return p.evaluate(
    ({ x, y, scene }) => {
      const c = document.querySelector(`${scene} .projection-annotations--courbes`) ?? document.querySelector('.projection-annotations--courbes')
      const k = c.width / 1280
      return [...c.getContext('2d').getImageData(Math.round(x * k), Math.round(y * k), 1, 1).data]
    },
    { x, y, scene },
  )
}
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
const GRIS = 'a > 150 && Math.abs(r - g) < 14 && Math.abs(g - b) < 14 && r > 130 && r < 190'
const ORANGE = 'a > 150 && r > 150 && g > 70 && g < 130 && b < 70'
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
function pagePdf(fichier, motif, sortie) {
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
  const cleRepere = d.pages.find(([, l]) => l.some((e) => e.genre === 'transformee' || e.genre === 'parMorceaux'))[0]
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

// ---------- 1 280 × 720 : les cinq outils sur une page « repère » ----------
{
  const { ctx, page, erreurs } = await contexte(browser, { largeur: 1280, hauteur: 720, dsf: 2 })
  try {
    await projeter(page, CH4)
    await pageRepere(page)
    await onglet(page, 'Courbes')
    // ----- modes de l'onglet Courbes -----
    const modes = await page.locator('.courbes-modes [role="radio"]').allTextContents()
    verifier(modes.length === 5 && /^Tracer/.test(modes[0]) && /^Transformer/.test(modes[1]) && /^Réciproque/.test(modes[2]) && /^Par morceaux/.test(modes[3]) && /^Cercle et sinus/.test(modes[4]), `Onglet Courbes : cinq modes (${modes.join(' | ')})`)
    verifier((await page.locator('.courbes-modes .pastille-nouveau').count()) === 4, 'Quatre pastilles « nouveau » sur les outils')
    verifier((await page.locator('.courbes-modes [aria-checked="true"]').textContent()).startsWith('Tracer'), '« Tracer » choisi d’office')
    verifier((await page.locator('.traceur-onglet').count()) === 9, 'Toujours neuf onglets (pas de dixième)')
    verifier((await page.locator('.traceur-bloc--saisie').count()) === 1 && (await page.locator('.traceur-bloc--marques').count()) === 1, 'Mode « Tracer » : la case f(x) et les réglages d’avant')

    // ----- transformer -----
    await tracer(page, 'x^2')
    await mode(page, 'Transformer')
    verifier((await page.locator('.courbes-modes .pastille-nouveau').count()) === 3, 'La pastille du mode ouvert s’en va')
    await page.getByRole('radio', { name: 'translation' }).click()
    await page.waitForTimeout(400)
    let b = await boites(page)
    verifier(b.includes('g(x) = f(x - 2) + 1 = {\\left(x - 2\\right)}^{2} + 1'), `Translation : g(x) = f(x − 2) + 1 = (x − 2)² + 1 au tableau (${b.join(' | ')})`)
    let l = await libres(page)
    verifier(l.includes('P\\left(0\\,;\\,0\\right)') && l.includes("P'\\left(2\\,;\\,1\\right)"), `Sommet P(0 ; 0) et image P′(2 ; 1) (${l.join(' | ')})`)
    verifier(l.some((t) => t.startsWith('\\vec{v}\\left(2\\,;\\,1\\right)')), 'Vecteur v(2 ; 1) écrit sur la flèche')
    const v0 = await vueConservee(page, CLE4)
    // Originale en gris : en x = −2, y = 4 (tirets : on cherche autour).
    verifier(await trouve(page, versEcran(v0, [-2.5, 6.25]), GRIS, 24), 'L’originale est grise')
    // Flèche orange entre P et P′.
    const [px, py] = versEcran(v0, [0, 0])
    const [qx, qy] = versEcran(v0, [2, 1])
    verifier(await trouve(page, [(px + qx) / 2, (py + qy) / 2], ORANGE, 12), 'Flèche orange de P vers P′')
    await capture(page, CAPTURES, 'T1-translation')
    // Curseur b tapé (glissé).
    await curseur(page.getByRole('slider', { name: 'Valeur de b' }), -3)
    b = await boites(page)
    verifier(b.includes('g(x) = f(x - 2) - 3 = {\\left(x - 2\\right)}^{2} - 3'), `b = −3 : f(x − 2) − 3 (${b.join(' | ')})`)
    // Animation de a.
    await page.getByRole('button', { name: /^Animer a/ }).click()
    await page.waitForTimeout(700)
    const a1 = (await boites(page))[0]
    await page.waitForTimeout(700)
    const a2 = (await boites(page))[0]
    verifier(a1 && a2 && a1 !== a2, `Animation de a : la transformée glisse (${a1} → ${a2})`)
    await page.getByRole('button', { name: /^Arrêter l’animation de a/ }).click()
    await curseur(page.getByRole('slider', { name: 'Valeur de a' }), 2)
    // P glissé sur l'originale, puis Ctrl+Z.
    const v1 = await vueConservee(page, CLE4)
    await glisser(page, versEcran(v1, [0, 0]), versEcran(v1, [1, 1]))
    l = await libres(page)
    verifier(l.includes('P\\left(1\\,;\\,1\\right)') && l.includes("P'\\left(3\\,;\\,-2\\right)"), `P glissé en (1 ; 1) : P′(3 ; −2) (${l.join(' | ')})`)
    await page.waitForTimeout(1200)
    verifier((await elementsConserves(page, CLE4)).some((e) => e.genre === 'transformee' && e.point === 1), 'P choisi gardé dans l’élément (point = 1)')
    await page.keyboard.press('Control+z')
    await page.waitForTimeout(300)
    verifier((await libres(page)).includes('P\\left(0\\,;\\,0\\right)'), 'Ctrl+Z : P revient au sommet')
    // Les autres sortes.
    for (const [nom, attendu, cap] of [
      ['symétrie d’axe Ox', 'g(x) = -f(x) = -{x}^{2}', 'T2-symetrie-ox'],
      ['étirement / compression vertical', 'g(x) = 2\\,f(x) = 2\\,{x}^{2}', null],
    ]) {
      await page.getByRole('radio', { name: nom }).click()
      await page.waitForTimeout(400)
      b = await boites(page)
      verifier(b.includes(attendu), `${nom} : ${attendu} (${b.join(' | ')})`)
      if (cap) await capture(page, CAPTURES, cap)
    }
    // Valeur absolue d'une courbe qui passe sous l'axe : x² − 4 (deuxième courbe, choisie dans la liste).
    await tracer(page, 'x^2-2x-3')
    await mode(page, 'Transformer')
    await page.locator('.onglet-fonctions .choix-courbe [role="radio"]').nth(1).click()
    await page.getByRole('radio', { name: 'valeur absolue' }).click()
    await page.waitForTimeout(400)
    b = await boites(page)
    verifier(b.some((t) => /\(x\) = \\left\|f\(x\)\\right\| = \\left\|\{x\}\^\{2\} - 2x - 3\\right\|/.test(t) || /\\left\|h\(x\)\\right\|/.test(t) || /\\left\|g\(x\)\\right\|/.test(t)), `Valeur absolue : |…(x)| = |x² − 2x − 3| (${b.join(' | ')})`)
    l = await libres(page)
    verifier(l.includes('P\\left(1\\,;\\,-4\\right)') && l.includes("P'\\left(1\\,;\\,4\\right)"), `|f| : sommet (1 ; −4) → (1 ; 4) (${l.join(' | ')})`)
    await capture(page, CAPTURES, 'T3-valeur-absolue')
    // × puis Ctrl+Z.
    const nAvant = (await boites(page)).length
    await page.locator('.onglet-fonctions .traceur-retirer').last().click()
    await page.waitForTimeout(300)
    verifier((await boites(page)).length === nAvant - 1, '× : la transformée disparaît')
    await page.keyboard.press('Control+z')
    await page.waitForTimeout(300)
    verifier((await boites(page)).length === nAvant, 'Ctrl+Z : elle revient')
    // Retire la deuxième transformée (la page reste lisible pour la suite).
    await page.locator('.onglet-fonctions .traceur-retirer').last().click()
    await page.waitForTimeout(300)

    // ----- réciproque -----
    await mode(page, 'Réciproque')
    await page.locator('.onglet-fonctions .choix-courbe [role="radio"]').first().click()
    await page.getByRole('checkbox', { name: /Réciproque/ }).check()
    await page.waitForTimeout(400)
    const err = await page.locator('.reciproque-erreur').textContent()
    verifier(/f n’est pas bijective sur \[/.test(err) && /change de sens de variation/.test(err), `x² : « f n’est pas bijective sur … » (${err})`)
    const props = await page.locator('.reciproque-erreur button').allTextContents()
    verifier(props.length === 2 && props[0] === 'Restreindre à x ≤ 0' && props[1] === 'Restreindre à x ≥ 0', `Deux intervalles proposés : x ≤ 0, x ≥ 0 (${props.join(' | ')})`)
    await capture(page, CAPTURES, 'R1-non-bijective')
    await page.locator('.reciproque-erreur button').nth(1).click()
    await page.waitForTimeout(500)
    const ok = await page.locator('.reciproque-resultat').textContent()
    verifier(/strictement croissante sur \[0 ;/.test(ok) && /bijective/.test(ok), `Restreinte à x ≥ 0 : bijective (${ok})`)
    verifier((await page.locator('.reciproque-restriction .traceur-saisie').first().inputValue()) === '0' && (await page.locator('.reciproque-restriction .traceur-saisie').nth(1).inputValue()) === '', 'Restriction écrite : x ≥ 0 (l’autre borne vide = la vue)')
    l = await libres(page)
    verifier(l.includes('f^{-1}') && l.includes('y = x'), `f⁻¹ et « y = x » nommés (${l.join(' | ')})`)
    await curseur(page.getByRole('slider', { name: /Valeur de a/ }), 2)
    l = await libres(page)
    verifier(l.includes('M\\left(2\\,;\\,4\\right)') && l.includes("M'\\left(4\\,;\\,2\\right)"), `M(2 ; 4) et M′(4 ; 2) (${l.join(' | ')})`)
    const v2 = await vueConservee(page, CLE4)
    // f⁻¹ (sarcelle) passe par (4 ; 2) : √4 = 2.
    verifier(await trouve(page, versEcran(v2, [9, 3]), 'a > 150 && g > r + 40 && b > r + 40 && g > 90', 14), 'f⁻¹ = √x tracée (point (9 ; 3))')
    await capture(page, CAPTURES, 'R2-reciproque')
    await page.getByRole('button', { name: /^Animer a/ }).click()
    await page.waitForTimeout(600)
    const m1 = (await libres(page)).find((t) => t.startsWith('M\\left'))
    await page.waitForTimeout(600)
    const m2 = (await libres(page)).find((t) => t.startsWith('M\\left'))
    verifier(m1 && m2 && m1 !== m2, `M animé (${m1} → ${m2})`)
    await page.getByRole('button', { name: /^Arrêter l’animation de a/ }).click()
    await page.getByRole('checkbox', { name: /Réciproque/ }).uncheck()
    await page.waitForTimeout(300)

    // ----- fonction par morceaux : la case f(x), puis le panneau -----
    await tracer(page, 'x² si x < 1 ; 2x − 1 sinon')
    await page.waitForTimeout(1200)
    let els = await elementsConserves(page, CLE4)
    const pm = els.find((e) => e.genre === 'parMorceaux')
    verifier(pm && pm.morceaux.length === 2 && pm.morceaux[1].cond === 'sinon', 'Case f(x) : « x² si x < 1 ; 2x − 1 sinon » → fonction par morceaux')
    verifier((await page.locator('.traceur-courbe--morceaux').count()) === 1, 'Elle est dans la liste des courbes')
    await mode(page, 'Par morceaux')
    await page.getByRole('checkbox', { name: /Dire la continuité/ }).check()
    await page.waitForTimeout(400)
    b = await boites(page)
    verifier(b.some((t) => t === `${pm.nom} \\text{ est continue en } 1`), `Continue en 1 (${b.join(' | ')})`)
    const champ = page.locator('.onglet-morceaux .traceur-saisie').first()
    await champ.fill('2x + 3 si x < 2 ; 4x − 5 si x ≥ 2')
    await champ.press('Enter')
    await page.waitForTimeout(500)
    b = await boites(page)
    verifier(b.some((t) => t === `${pm.nom} \\text{ est discontinue en } 2`), `Modifiée (exemple du cours) : discontinue en 2 (${b.join(' | ')})`)
    l = await libres(page)
    verifier(l.some((t) => /= 7 \\neq 3 =/.test(t)), 'Limites à gauche 7 et à droite 3 écrites')
    const v3 = await vueConservee(page, CLE4)
    const creux = await pixel(page, versEcran(v3, [2, 7]))
    const plein = await pixel(page, versEcran(v3, [2, 3]))
    verifier(creux[0] > 240 && creux[1] > 240 && creux[2] > 240, `Point creux en (2 ; 7) : centre blanc (${creux})`)
    verifier(plein[0] < 200 || plein[1] < 200, `Point plein en (2 ; 3) : centre coloré (${plein})`)
    await capture(page, CAPTURES, 'M1-morceaux-saut')
    // Tableau morceau / condition.
    await page.getByRole('button', { name: 'Tableau morceau / condition' }).click()
    verifier((await page.locator('.morceaux-tableau tbody tr').count()) === 2, 'Tableau : deux lignes')
    await page.getByRole('button', { name: '+ Ajouter un morceau' }).click()
    await page.getByRole('textbox', { name: 'Condition du morceau 2' }).fill('2 <= x < 4')
    await page.getByRole('textbox', { name: 'Expression du morceau 3' }).fill('3')
    await page.getByRole('textbox', { name: 'Condition du morceau 3' }).fill('sinon')
    verifier(/si 2 <= x < 4 ; 3 sinon$/.test(await champ.inputValue()), `Le tableau écrit la saisie (${await champ.inputValue()})`)
    await page.getByRole('button', { name: 'Modifier' }).click()
    await page.waitForTimeout(500)
    const rac = await page.locator('.morceaux-raccords li').count()
    verifier(rac === 2, `Trois morceaux : deux raccords (${rac})`)
    await capture(page, CAPTURES, 'M2-morceaux-tableau')
    // Saisie illisible : message, rien d'effacé.
    await champ.fill('x² si x << 1')
    await champ.press('Enter')
    await page.waitForTimeout(300)
    verifier(/illisible/.test(await page.locator('.onglet-morceaux .traceur-erreur').textContent()) && (await champ.inputValue()) === 'x² si x << 1', 'Condition illisible : message, saisie gardée')
    // « Nouvelle fonction » : la case trace une deuxième fonction, la première reste.
    await page.getByRole('button', { name: 'Nouvelle fonction' }).click()
    verifier((await champ.inputValue()) === '' && (await page.locator('.onglet-morceaux button[type="submit"]').textContent()) === 'Tracer', '« Nouvelle fonction » : case vide, bouton « Tracer »')
    await champ.fill('-1 si x < -3 ; 1 si x > 4')
    await champ.press('Enter')
    await page.waitForTimeout(400)
    verifier((await page.locator('.onglet-morceaux .choix-courbe [role="radio"]').count()) === 2, 'Deux fonctions par morceaux : on choisit laquelle modifier')
    await page.locator('.onglet-morceaux .traceur-retirer').last().click()
    await page.waitForTimeout(300)
    await page.locator('.onglet-morceaux .choix-courbe [role="radio"]').first().click().catch(() => {})
    // Exemple du point isolé pour les captures.
    await champ.fill('sin(x)/x si x ≠ 0 ; 2 si x = 0')
    await page.getByRole('button', { name: 'Modifier' }).click()
    await page.waitForTimeout(500)
    b = await boites(page)
    verifier(b.some((t) => t === `${pm.nom} \\text{ est discontinue en } 0`), `sin(x)/x et f(0) = 2 : discontinue en 0 (${b.join(' | ')})`)

    // ----- noms des axes -----
    await mode(page, 'Tracer')
    await page.locator('.noms-axes-bouton').click()
    const cx = page.getByRole('textbox', { name: 'axe des x' })
    await cx.fill('temps (s)')
    await cx.press('Enter')
    const cy = page.getByRole('textbox', { name: 'axe des y' })
    await cy.fill('hauteur (m)')
    await cy.press('Enter')
    await page.waitForTimeout(400)
    const ax = await page.locator('.projection-scene--principale [data-axe="x"]').textContent()
    const ay = await page.locator('.projection-scene--principale [data-axe="y"]').textContent()
    verifier(ax === 'temps (s)' && ay === 'hauteur (m)', `Noms au bout des axes (${ax} · ${ay})`)
    verifier((await page.locator('.projection-scene--principale .rp-nom').count()) === 0, '« x » et « y » remplacés')
    await capture(page, CAPTURES, 'N1-noms-des-axes')
    await cy.evaluate((e) => e.blur())
    await page.keyboard.press('Control+z')
    await page.waitForTimeout(300)
    verifier((await page.locator('.projection-scene--principale [data-axe="y"]').count()) === 0 && (await page.locator('.projection-scene--principale [data-axe="x"]').count()) === 1, 'Ctrl+Z : le nom de l’axe des y s’en va')
    await cy.fill('hauteur (m)')
    await cy.press('Enter')
    await page.waitForTimeout(300)

    // ----- conservation, rechargement -----
    els = await elementsConserves(page, CLE4)
    verifier(['transformee', 'parMorceaux', 'nomsAxes'].every((g) => els.some((e) => e.genre === g)), 'Conservation : transformée, fonction par morceaux, noms des axes gardés')
    const avant = (await boites(page)).sort().join('|')
    await rechargerEcranBlanc(page)
    verifier((await boites(page)).sort().join('|') === avant, 'Rechargement : mêmes étiquettes')
    verifier((await page.locator('.projection-scene--principale [data-axe="x"]').textContent()) === 'temps (s)', 'Rechargement : noms des axes')

    // ----- export -----
    const { notes, texte } = await exporter(page, 'export-fonctions')
    verifier(/Transformée \(symétrie d’axe Ox\)|Transformée \(étirement/.test(notes) || /Transformée \(/.test(notes), 'PowerPoint : note de la transformée')
    verifier(/est discontinue en 0/.test(notes), 'PowerPoint : continuité dite en note')
    verifier(/Noms des axes : axe des x « temps \(s\) », axe des y « hauteur \(m\) »/.test(notes), 'PowerPoint : noms des axes en note')
    verifier(/Transformée/.test(texte) && /discontinue en 0/.test(texte) && /temps \(s\)/.test(texte), 'PDF : texte des notes (transformée, continuité, noms des axes)')
    verifier(pagePdf(join(CAPTURES, 'export-fonctions.pdf'), /Noms des axes/, join(CAPTURES, 'pdf-fonctions')) > 0, 'PDF : page rendue en image')

    // ----- éléments abîmés -----
    await rechargerEcranBlanc(page)
    const avant2 = (await boites(page)).sort().join('|')
    await injecterAbimes(page, CLE4, [
      { genre: 'transformee', id: 'x1', courbe: 'nulle-part', transformation: 'translation', params: {} },
      { genre: 'transformee', id: 'x2', courbe: 3 },
      { genre: 'reciproque', id: 'x3', courbe: 'c', params: { a: 'n' } },
      { genre: 'parMorceaux', id: 'x4', nom: 'z', couleur: '#000', morceaux: 'x' },
      { genre: 'cercleSinus', id: 'x5', fonction: 'tan', x: 1, fin: 2, centre: 0 },
      { genre: 'nomsAxes', id: 'x6', x: 12 },
    ])
    await rechargerEcranBlanc(page)
    const apres2 = (await boites(page)).sort().join('|')
    verifier(apres2 === avant2, `Éléments abîmés : ignorés, le reste identique (${avant2} ≠ ${apres2})`)
  } catch (e) {
    console.error(e)
    verifier(false, `Exception 1 280 × 720 : ${e.message}`)
    await page.screenshot({ path: join(CAPTURES, 'erreur-principal.png') }).catch(() => {})
  }
  toutesErreurs.push(...erreurs)
  await ctx.close()
}

// ---------- ajouts : cacher une courbe, fonction construite à partir d'autres ----------
{
  const { ctx, page, erreurs } = await contexte(browser, { largeur: 1280, hauteur: 720, dsf: 2 })
  try {
    await projeter(page, CH4)
    await pageRepere(page)
    await tracer(page, 'x^2')
    await tracer(page, 'e^x')
    await tracer(page, 'f(x)/g(x)')
    await mode(page, 'Tracer')
    const liste = await page.locator('.traceur-courbe--fonction').evaluateAll((els) => els.map((e) => e.getAttribute('data-tex')))
    verifier(liste.includes('\\dfrac{f\\left(x\\right)}{g\\left(x\\right)}'), `h(x) = f(x)/g(x) écrite telle que tapée (${liste.join(' | ')})`)
    await page.waitForTimeout(1200)
    let els = await elementsConserves(page, CLE4)
    const h = els.find((e) => e.genre === 'courbe' && e.nom === 'h')
    verifier(h && JSON.stringify(h.appels) === '["f","g"]' && !h.params, `h garde ses appels (f, g) et n’a pas de curseur f, g (${JSON.stringify(h)})`)
    const v = await vueConservee(page, CLE4)
    const couleurPres = (c) => `a > 150 && Math.abs(r - ${parseInt(c.slice(1, 3), 16)}) < 40 && Math.abs(g - ${parseInt(c.slice(3, 5), 16)}) < 40 && Math.abs(b - ${parseInt(c.slice(5, 7), 16)}) < 40`
    verifier(await trouve(page, versEcran(v, [2, 4 / Math.E ** 2]), couleurPres(h.couleur), 10), 'h tracée : passe par (2 ; 4/e²)')
    await capture(page, CAPTURES, 'B1-h-f-sur-g')
    // f modifiée → h suit.
    await mode(page, 'Tracer')
    await page.getByRole('button', { name: 'Modifier l’expression de f' }).click()
    const champ = page.locator('.traceur-bloc--saisie .traceur-saisie').first()
    await champ.fill('x^3')
    await champ.press('Enter')
    await page.waitForTimeout(500)
    verifier(await trouve(page, versEcran(v, [2, 8 / Math.E ** 2]), couleurPres(h.couleur), 10), 'f devient x³ : h suit (passe par (2 ; 8/e²))')
    await mode(page, 'Tracer')
    // Œil : f cachée, h toujours tracée, Ctrl+Z.
    const f = els.find((e) => e.genre === 'courbe' && e.nom === 'f')
    await page.getByRole('button', { name: 'Cacher f' }).click()
    await page.waitForTimeout(400)
    verifier(!(await trouve(page, versEcran(v, [-1.5, -3.375]), couleurPres(f.couleur), 10)), 'f cachée : plus dessinée')
    verifier(!(await page.locator('.traceur-nom').allTextContents()).some((t) => t.trim() === 'f'), 'f cachée : son nom n’est plus écrit')
    verifier(await trouve(page, versEcran(v, [2, 8 / Math.E ** 2]), couleurPres(h.couleur), 10), 'f cachée : h (qui l’utilise) reste tracée')
    verifier((await page.locator('.traceur-courbe--masquee').count()) === 1 && (await page.getByRole('button', { name: 'Réafficher f' }).count()) === 1, 'f grisée dans la liste, bouton « Réafficher f »')
    await capture(page, CAPTURES, 'A1-f-cachee')
    await page.mouse.click(900, 650)
    await page.keyboard.press('Control+z')
    await page.waitForTimeout(400)
    verifier(await trouve(page, versEcran(v, [-1.5, -3.375]), couleurPres(f.couleur), 10), 'Ctrl+Z : f réaffichée')
    await mode(page, 'Tracer')
    // Tangente sur f cachée : cachée avec elle.
    await page.getByRole('button', { name: 'Cacher f' }).click()
    await page.waitForTimeout(300)
    // Dérivée : k(x) = f′(x) = 3x².
    await tracer(page, 'f′(x)')
    await page.waitForTimeout(1200)
    els = await elementsConserves(page, CLE4)
    const k = els.find((e) => e.genre === 'courbe' && e.saisie === 'f′(x)')
    verifier(k && (await trouve(page, versEcran(v, [1, 3]), couleurPres(k.couleur), 10)), 'f′(x) tracée (passe par (1 ; 3))')
    // Boucle : h modifiée en h(x) + 1.
    await mode(page, 'Tracer')
    await page.getByRole('button', { name: 'Modifier l’expression de h' }).click()
    await champ.fill('h(x)+1')
    await champ.press('Enter')
    await page.waitForTimeout(300)
    verifier((await page.locator('.traceur-bloc--saisie .traceur-erreur').first().textContent()) === 'h utilise h : impossible.', '« h utilise h : impossible. »')
    await champ.press('Escape')
    // Une lettre de fonction inconnue reste un curseur (lecture d'avant), message clair.
    await champ.fill('m(x-2)^2+1')
    await page.waitForTimeout(200)
    verifier(/m n’existe pas sur cette page/.test(await page.locator('.traceur-appels-note').textContent()), '« m n’existe pas sur cette page » (lu comme un curseur)')
    await champ.fill('')
    // g retirée : h n'est plus tracée, message.
    await mode(page, 'Tracer')
    await page.getByRole('button', { name: 'Retirer la courbe g' }).click()
    await page.waitForTimeout(400)
    await mode(page, 'Tracer')
    verifier(/g n’existe plus sur cette page : h n’est pas tracée/.test(await page.locator('.traceur-appels-erreur').first().textContent()), 'g retirée : message sous h dans la liste')
    verifier((await boites(page)).some((t) => /g n’existe plus/.test(t)), 'g retirée : message au tableau')
    await capture(page, CAPTURES, 'B2-g-retiree')
    // Une nouvelle g (même nom) : h revit (dépendance par le nom).
    await tracer(page, 'e^x')
    await mode(page, 'Tracer')
    verifier((await page.locator('.traceur-appels-erreur').count()) === 0 && (await trouve(page, versEcran(v, [2, 8 / Math.E ** 2]), couleurPres(h.couleur), 10)), 'g retracée : h revient (2 ; 8/e²)')
    const { notes } = await exporter(page, 'export-appels')
    verifier(/h\(x\) = f\(x\)\/g\(x\)/.test(notes) && /f\(x\) = x\^\{3\}.*\(cachée\)|\(cachée\)/.test(notes), `PowerPoint : h telle que tapée, f « (cachée) »`)
    await rechargerEcranBlanc(page)
    verifier(await trouve(page, versEcran(v, [2, 8 / Math.E ** 2]), couleurPres(h.couleur), 10), 'Rechargement : h retracée d’après f et g')
  } catch (e) {
    console.error(e)
    verifier(false, `Exception ajouts : ${e.message}`)
    await page.screenshot({ path: join(CAPTURES, 'erreur-ajouts.png') }).catch(() => {})
  }
  toutesErreurs.push(...erreurs)
  await ctx.close()
}

// ---------- cercle trigonométrique et sinusoïde (5e) ----------
{
  const { ctx, page, erreurs } = await contexte(browser, { largeur: 1280, hauteur: 720, dsf: 2 })
  try {
    await projeter(page, TRIGO)
    await pageRepere(page)
    await mode(page, 'Cercle et sinus')
    await page.locator('.onglet-fonctions [role="radio"]').first().click()
    await page.waitForTimeout(1500)
    const t1 = (await boites(page)).find((t) => t.startsWith('x '))
    await page.waitForTimeout(800)
    const t2 = (await boites(page)).find((t) => t.startsWith('x '))
    verifier(t1 && t2 && t1 !== t2, `Le point tourne : x avance (${t1} → ${t2})`)
    await capture(page, CAPTURES, 'C1-cercle-en-cours')
    await page.waitForTimeout(7000)
    const fin = (await boites(page)).find((t) => t.startsWith('x '))
    verifier(fin === 'x = 2\\pi\\ \\text{rad} :\\quad \\sin x = 0', `Arrêt à 2π (${fin})`)
    const grad = await libres(page)
    verifier(['\\frac{\\pi}{2}', '\\pi', '\\frac{3\\pi}{2}', '2\\pi'].every((g) => grad.includes(g)), `Graduations en radians (${grad.join(' | ')})`)
    // x = π/2 tapé.
    const champ = page.locator('.onglet-fonctions .traceur-champ .traceur-saisie')
    await champ.fill('π/2')
    await champ.press('Enter')
    await page.waitForTimeout(400)
    verifier((await boites(page)).includes('x = \\frac{\\pi}{2}\\ \\text{rad} :\\quad \\sin x = 1'), 'x = π/2 : sin x = 1')
    const vue = await vueConservee(page, '5e-4h/trigonometrie')
    verifier(Math.abs(vue.ex - vue.ey) < 1e-9, 'Vue cadrée : axes de même échelle (cercle rond)')
    // Le point de la courbe (π/2 ; 1) et le point du cercle (−1,6 ; 1) : même hauteur, pointillé entre les deux.
    const [qx, qy] = versEcran(vue, [Math.PI / 2, 1])
    const [ppx, ppy] = versEcran(vue, [-1.6, 1])
    verifier(Math.abs(qy - ppy) < 0.5 && (await trouve(page, [(qx + ppx) / 2, qy], 'a > 100 && r < 140 && g < 150', 12)), 'Liaison horizontale entre le point du cercle et le point de la courbe')
    await capture(page, CAPTURES, 'C2-cercle-sinus')
    await curseur(page.getByRole('slider', { name: 'Angle x (radians)' }), (2 * Math.PI) / 3 + 0.01)
    verifier((await boites(page)).some((t) => t.startsWith('x = \\frac{2\\pi}{3}')), 'Curseur posé sur 2π/3 (multiple de π/12)')
    await page.locator('.onglet-fonctions [role="radio"]').nth(1).click()
    await page.waitForTimeout(400)
    verifier((await boites(page)).some((t) => /\\cos x = -0\{,\}5/.test(t)), `cos : cos(2π/3) = −0,5 (${(await boites(page)).join(' | ')})`)
    await capture(page, CAPTURES, 'C3-cercle-cosinus')
    // Le point du cercle se glisse (poignée).
    const [cx, cy] = versEcran(vue, [-1.6 + Math.cos((2 * Math.PI) / 3), Math.sin((2 * Math.PI) / 3)])
    const [dx, dy] = versEcran(vue, [-1.6 + Math.cos(Math.PI), Math.sin(Math.PI)])
    await glisser(page, [cx, cy], [dx, dy])
    verifier((await boites(page)).some((t) => t.startsWith('x = \\pi\\ ')), `Point glissé sur le cercle jusqu’à π (${(await boites(page)).join(' | ')})`)
    const { notes } = await exporter(page, 'export-cercle')
    verifier(/Cercle trigonométrique et courbe de cos : x = π rad, cos x = −1/.test(notes), 'PowerPoint : note du cercle')
    await page.keyboard.press('b')
    await page.waitForTimeout(400)
  } catch (e) {
    console.error(e)
    verifier(false, `Exception cercle : ${e.message}`)
    await page.screenshot({ path: join(CAPTURES, 'erreur-cercle.png') }).catch(() => {})
  }
  toutesErreurs.push(...erreurs)
  await ctx.close()
}

// ---------- deux écrans : l'animation est calculée sur l'écran de la classe ----------
{
  const { ctx, page: prof, erreurs } = await contexte(browser, { largeur: 1280, hauteur: 720, dsf: 1 })
  try {
    await prof.goto(`${BASE}${CH4}?role=prof`, { waitUntil: 'domcontentloaded' })
    await prof.waitForSelector('.prof-scene .diapo', { timeout: 40000 })
    const classe = await ctx.newPage()
    await classe.setViewportSize({ width: 1280, height: 720 })
    await classe.goto(`${BASE}${CH4}?role=diapos`, { waitUntil: 'domcontentloaded' })
    await classe.waitForSelector('.projection-scene-diapo .diapo', { timeout: 40000 })
    await classe.getByRole('button', { name: 'Continuer sans' }).click()
    await prof.waitForTimeout(800)
    await prof.getByRole('button', { name: /Écran blanc/ }).first().click()
    await prof.waitForTimeout(400)
    await prof.locator('.prof-scene-zone .blanc-fond').click()
    await prof.getByRole('menuitemradio', { name: /^Repère \(traceur\)/ }).click()
    await prof.waitForTimeout(300)
    await tracer(prof, '1/x')
    await mode(prof, 'Transformer')
    await prof.getByRole('radio', { name: 'translation' }).click()
    await prof.getByRole('button', { name: /^Animer b/ }).click()
    await classe.waitForTimeout(1200)
    const c1 = (await boites(classe)).find((t) => t.startsWith('g(x)'))
    await classe.waitForTimeout(800)
    const c2 = (await boites(classe)).find((t) => t.startsWith('g(x)'))
    verifier(c1 && c2 && c1 !== c2, `Deux écrans : b animé au tableau (${c1} → ${c2})`)
    verifier((await classe.locator('.projection-palette--traceur').count()) === 0, 'Deux écrans : le panneau reste chez le professeur')
    await prof.getByRole('button', { name: /^Arrêter l’animation de b/ }).click()
    await mode(prof, 'Tracer')
    await prof.locator('.noms-axes-bouton').click()
    const cx = prof.getByRole('textbox', { name: 'axe des x' })
    await cx.fill('t (s)')
    await cx.press('Enter')
    await classe.waitForTimeout(700)
    verifier((await classe.locator('[data-axe="x"]').first().textContent()) === 't (s)', 'Deux écrans : nom de l’axe des x au tableau')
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
    await projeter(page, CH4)
    await pageRepere(page)
    await tracer(page, 'x^2-1')
    const debord = () =>
      page.evaluate(() => {
        const p = document.querySelector('.projection-palette--traceur')
        return p ? p.scrollWidth - p.clientWidth : -1
      })
    for (const [m, sel] of [
      ['Transformer', '.transformer-sortes .traceur-choix'],
      ['Réciproque', '.onglet-fonctions .traceur-case'],
      ['Par morceaux', '.morceaux-tableau-bouton'],
      ['Cercle et sinus', '.onglet-fonctions [role="radio"]'],
    ]) {
      await mode(page, m)
      if (m === 'Transformer') await page.getByRole('radio', { name: 'translation' }).click()
      if (m === 'Cercle et sinus') await page.locator('.onglet-fonctions [role="radio"]').first().click()
      await page.waitForTimeout(300)
      const d = await debord()
      verifier(d <= 1, `${nom} · ${m} : le panneau ne défile pas en largeur (${d})`)
      const cible = await pluspetiteCible(page, `.courbes-modes .traceur-choix, ${sel}`)
      verifier(cible >= 43.5, `${nom} · ${m} : cibles ≥ 44 px (${cible})`)
      verifier(await dansFenetre(page, '.projection-palette--traceur'), `${nom} · ${m} : panneau dans la fenêtre`)
      await capture(page, CAPTURES, `9-${suffixe}-${m.split(' ')[0].toLowerCase()}`)
    }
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
