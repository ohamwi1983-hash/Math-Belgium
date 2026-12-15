/*
 * Vérification Playwright des COULEURS et STYLES DE TRAIT de la projection (demande du professeur du 15/12/2026,
 * `lib/projection/stylesTrait.ts`, `components/projection/ChoixStyles.tsx`) :
 * - traceur 2D : cinq courbes, couleur et style choisis par la pastille de chaque courbe (continu, traits discontinus, traits
 *   pointillés, pointillé, tirets et points) — motif relevé à chaque `stroke()` du canvas des courbes (`getLineDash`, l'équivalent
 *   du `stroke-dasharray` pour un canvas) et dans l'aperçu SVG des boutons (`stroke-dasharray`) ; couleur d'une aire « sous » et
 *   « entre » (remplissage relevé à chaque `fill()`) ; annuler ; une courbe neuve reste en trait continu ;
 * - formes posées : style choisi dans la colonne avant de poser (trait droit, flèche, rectangle, ellipse), forme choisie →
 *   « Trait, fond » : style, remplissage (aucun d'office), curseur d'intensité (30 % d'office, 50 % au glisser), une étape
 *   d'« Annuler » par geste ; figure remplie choisie en touchant son intérieur ; deux écrans ; export PDF ;
 * - 1 280 × 720 (clair et sombre) et 390 × 844 (téléphone) ; aucune erreur de console.
 * Captures en dsf 2. NON importé par l'application.
 * Usage : node scripts/verif-projection/styles-traits.mjs <build> <dossier des captures>
 */
import { mkdir, stat } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { BASE, capture, compteur, contexte, dansFenetre, ecran, glisser, lireConserve, navigateur, pluspetiteCible, projeter, serveur } from './commun.mjs'

const [, , BUILD, CAPTURES = 'captures-styles-traits'] = process.argv
if (!BUILD) {
  console.error('Usage : node scripts/verif-projection/styles-traits.mjs <build> <captures>')
  process.exit(1)
}
await mkdir(CAPTURES, { recursive: true })
const { verifier, bilan } = compteur()
const srv = await serveur(BUILD)
const browser = await navigateur()
const CHAPITRE = '/4e/fonction-second-degre/projeter?etapes=etudier'
const CLE = '4e/fonction-second-degre'
const toutesErreurs = []

/** Chaque `stroke()` / `fill()` d'un canvas (couleur, épaisseur, motif, opacité, canvas) relevé quand `window.__tracer` est vrai. */
const ESPION = `(() => {
  window.__traces = []
  const P = CanvasRenderingContext2D.prototype
  const s0 = P.stroke, f0 = P.fill
  P.stroke = function (...a) { if (window.__tracer) window.__traces.push({ g: 's', c: String(this.strokeStyle), w: this.lineWidth, d: this.getLineDash(), cl: String(this.canvas.className || '') }); return s0.apply(this, a) }
  P.fill = function (...a) { if (window.__tracer) window.__traces.push({ g: 'f', c: String(this.fillStyle), a: this.globalAlpha, cl: String(this.canvas.className || '') }); return f0.apply(this, a) }
})()`
const espionner = (p) => p.evaluate(() => {
  window.__traces = []
  window.__tracer = true
})
const traces = (p) => p.evaluate(() => window.__traces)

/** Style reconnu d'après le motif et l'épaisseur (motifs de `motifTrait`, bouts ronds). */
function styleDe(d, w) {
  const q = (v) => Math.round(v * 100) / 100
  const eq = (a, b) => a.length === b.length && a.every((v, i) => Math.abs(v - q(b[i])) < 0.02)
  if (!d.length) return 'continu'
  if (eq(d, [4 * w, 4 * w])) return 'discontinu'
  if (eq(d, [w, 3 * w])) return 'tirets'
  if (eq(d, [0, 2.2 * w])) return 'points'
  if (eq(d, [3 * w, 2.2 * w, 0, 2.2 * w])) return 'mixte'
  return `inconnu(${d.join(',')} ; ${w})`
}
/** Styles des traits peints dans une couleur sur un canvas (classe contenant `cl`). */
async function stylesPeints(p, couleur, cl) {
  const t = (await traces(p)).filter((x) => x.g === 's' && x.c.toLowerCase() === couleur.toLowerCase() && x.cl.includes(cl))
  return [...new Set(t.map((x) => styleDe(x.d, x.w)))]
}

const NOMS = { continu: 'trait continu', discontinu: 'traits discontinus', tirets: 'traits pointillés', points: 'pointillé', mixte: 'tirets et points' }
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
async function fermerTraceur(p) {
  if ((await p.locator('.traceur-onglet').count()) > 0) {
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
const elementsConserves = async (p, genre) => {
  await p.waitForTimeout(900)
  return ((await lireConserve(p, CLE))?.pages ?? []).flatMap(([, l]) => l).filter((e) => !genre || e.genre === genre)
}
async function prendreForme(p, nom, zone = '') {
  if ((await p.locator(`${zone} .projection-colonne`).count()) === 0) await p.locator(`${zone} .projection-pastille`).click()
  // Colonne compacte : formes repliées sous « Formes ▸ ».
  const replier = p.locator(`${zone} .projection-colonne .colonne-replier`)
  if ((await replier.count()) && (await replier.getAttribute('aria-expanded')) === 'false') await replier.click()
  // Déjà en main : le re-toucher rendrait le stylo.
  const b = p.getByRole('button', { name: nom, exact: true })
  if ((await b.getAttribute('aria-pressed')) !== 'true') await b.click()
  await p.waitForTimeout(150)
}
/** Style des formes à poser : un bouton par style (colonne normale), ou le bouton « style suivant » (colonne compacte). */
async function styleColonne(p, st, zone = '') {
  const col = p.locator(`${zone} .projection-colonne`)
  if ((await col.locator('.colonne-styles button').count()) > 0) {
    await col.locator(`.colonne-styles button[data-style="${st}"]`).click()
  } else {
    const b = col.locator('.colonne-style--suivant')
    for (let i = 0; i < 6 && (await b.getAttribute('data-style')) !== st; i++) await b.click()
  }
  await p.waitForTimeout(100)
}
async function annuler(p) {
  await p.evaluate(() => document.activeElement instanceof HTMLElement && document.activeElement.blur())
  await p.keyboard.press('Control+z')
  await p.waitForTimeout(300)
}
const sansDefilementHorizontal = (p) => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)

// ---------- 1 280 × 720 : traceur, formes, export ----------
{
  const { ctx, page, erreurs } = await contexte(browser, { largeur: 1280, hauteur: 720, dsf: 2 })
  await ctx.addInitScript(ESPION)
  try {
    await projeter(page, CHAPITRE)
    await pageRepere(page)
    await espionner(page)
    // Cinq courbes : f, g, h, k, m (nom suivant libre).
    for (const s of ['x^2/4-3', 'x/2+2', '-x/2+1', '2sin(x)', 'x^3/10']) await tracer(page, s)
    await onglet(page, 'Courbes')
    let courbes = (await elementsConserves(page, 'courbe')).filter((c) => !c.sorte)
    verifier(courbes.length === 5 && courbes.every((c) => c.trait === undefined), `Cinq courbes tracées, aucune n’a de champ « trait » (${courbes.map((c) => c.nom).join(', ')})`)
    const avant = await stylesPeints(page, courbes[0].couleur, 'courbes')
    verifier(avant.length === 1 && avant[0] === 'continu', `Courbe neuve : trait continu, motif vide comme avant (${avant.join(', ')})`)
    const pastilles = page.locator('.traceur-pastille-bouton')
    verifier((await pastilles.count()) === 5, `Une pastille-bouton par courbe (${await pastilles.count()})`)
    verifier((await pluspetiteCible(page, '.traceur-pastille-bouton')) >= 30 && (await page.locator('.traceur-pastille-bouton').first().boundingBox()).height >= 44, 'Pastille : 44 px de haut au doigt')
    const noms = courbes.map((c) => c.nom)
    const choix = [
      ['Violet', '#6b3fa0', 'continu'],
      ['Orange', '#c4621d', 'discontinu'],
      ['Sarcelle', '#0f7c80', 'tirets'],
      ['Magenta', '#b0307a', 'points'],
      ['Noir', '#182430', 'mixte'],
    ]
    for (let i = 0; i < 5; i++) {
      const [nomCouleur, hex, st] = choix[i]
      await page.getByRole('button', { name: `Couleur et trait de ${noms[i]}`, exact: true }).click()
      await page.waitForTimeout(200)
      const panneau = page.locator('.choix-styles--courbe')
      verifier((await panneau.count()) === 1, `${noms[i]} : « Couleur et trait » ouvert sous la liste`)
      if (i === 0) {
        verifier((await pluspetiteCible(page, '.choix-styles--courbe button')) >= 44, `Panneau d’une courbe : cibles ≥ 44 px (${await pluspetiteCible(page, '.choix-styles--courbe button')})`)
        const tirets = await panneau.locator('.choix-style line').evaluateAll((ls) => ls.map((l) => l.getAttribute('stroke-dasharray')))
        verifier(tirets.length === 5 && tirets[0] === null && new Set(tirets).size === 5, `Cinq aperçus du trait (stroke-dasharray : ${tirets.map((t) => t ?? 'aucun').join(' | ')})`)
        const libelles = await panneau.locator('.choix-style').evaluateAll((b) => b.map((x) => x.getAttribute('aria-label')))
        verifier(libelles.join('|') === Object.values(NOMS).map((n) => `Style du trait : ${n}`).join('|'), `aria-label en français (${libelles.join(' ; ')})`)
        await capture(page, CAPTURES, '2-panneau-courbe', '.projection-palette--traceur')
      }
      if (st === 'continu') await espionner(page)
      await panneau.getByRole('button', { name: `Couleur de la courbe : ${nomCouleur.toLowerCase()}`, exact: true }).click()
      await page.waitForTimeout(250)
      if (st !== 'continu') await espionner(page)
      await panneau.getByRole('button', { name: `Style du trait : ${NOMS[st]}`, exact: true }).click()
      await page.waitForTimeout(350)
      const peints = await stylesPeints(page, hex, 'courbes')
      verifier(peints.length === 1 && peints[0] === st, `${noms[i]} : peinte en ${nomCouleur.toLowerCase()}, ${NOMS[st]} (${peints.join(', ') || 'rien'})`)
      const pastilleTrait = await page.getByRole('button', { name: `Couleur et trait de ${noms[i]}`, exact: true }).getAttribute('data-trait')
      const couleurLi = await page.locator('.traceur-courbe').nth(i).evaluate((e) => getComputedStyle(e).getPropertyValue('--c').trim())
      verifier(pastilleTrait === st && couleurLi.toLowerCase() === hex, `${noms[i]} : pastille et cadre de la liste suivent (${pastilleTrait}, ${couleurLi})`)
    }
    courbes = (await elementsConserves(page, 'courbe')).filter((c) => !c.sorte)
    verifier(
      courbes.map((c) => `${c.couleur}/${c.trait ?? 'continu'}`).join(' ') === choix.map(([, h, s]) => `${h}/${s}`).join(' ') && courbes[0].trait === undefined,
      `Conservés : couleur et style de chaque courbe, rien pour le trait continu (${courbes.map((c) => `${c.nom} ${c.couleur} ${c.trait ?? '—'}`).join(' ; ')})`,
    )
    // Étiquette du nom sur le repère dans la nouvelle couleur.
    const nomsRepere = await page.locator('.traceur-nom').evaluateAll((e) => e.map((x) => getComputedStyle(x).color))
    verifier(nomsRepere.includes('rgb(107, 63, 160)'), `Nom de f sur le repère dans sa nouvelle couleur (${nomsRepere.join(' ; ')})`)
    // Annuler : le style d'avant revient ; rétablir.
    await annuler(page)
    courbes = (await elementsConserves(page, 'courbe')).filter((c) => !c.sorte)
    verifier(courbes[4].trait === undefined && courbes[4].couleur === '#182430', `Ctrl+Z : le style d’avant revient (${courbes[4].trait ?? 'continu'})`)
    await annuler(page)
    courbes = (await elementsConserves(page, 'courbe')).filter((c) => !c.sorte)
    verifier(courbes[4].couleur !== '#182430', `Ctrl+Z encore : la couleur d’avant revient (${courbes[4].couleur})`)
    await page.getByRole('button', { name: `Couleur et trait de ${noms[4]}`, exact: true }).click().catch(() => {})
    if ((await page.locator('.choix-styles--courbe').count()) === 0) await page.getByRole('button', { name: `Couleur et trait de ${noms[4]}`, exact: true }).click()
    await page.locator('.choix-styles--courbe').getByRole('button', { name: 'Couleur de la courbe : noir', exact: true }).click()
    await page.locator('.choix-styles--courbe').getByRole('button', { name: 'Style du trait : tirets et points', exact: true }).click()
    await page.getByRole('button', { name: 'Fermer les réglages de couleur et de trait' }).click()
    verifier((await page.locator('.choix-styles--courbe').count()) === 0, '× : le panneau se ferme')

    // ----- aires -----
    await onglet(page, 'Aire')
    await page.getByRole('radio', { name: 'Sous une courbe' }).click()
    await page.getByRole('checkbox', { name: /Aire sous/ }).check()
    await page.waitForTimeout(300)
    await espionner(page)
    await page.getByRole('button', { name: 'Couleur de l’aire : bleu', exact: true }).click()
    await page.waitForTimeout(350)
    let fills = (await traces(page)).filter((x) => x.g === 'f' && x.cl.includes('courbes'))
    verifier(fills.some((x) => x.c === '#4a86d4' && Math.abs(x.a - 0.38) < 0.01) && !fills.some((x) => x.c === '#e0913f'), `Aire sous f : remplie en bleu, plus en orange (${[...new Set(fills.map((x) => x.c))].join(', ')})`)
    const borne = await page.locator('.aire-borne').first().evaluate((e) => getComputedStyle(e).borderColor)
    verifier(borne === 'rgb(34, 80, 143)', `Bornes a et b de l’aire sous f dans le trait du bleu (${borne})`)
    await page.getByRole('checkbox', { name: /Aire sous/ }).uncheck()
    await page.getByRole('radio', { name: 'Entre deux courbes' }).click()
    await page.waitForTimeout(250)
    await page.getByRole('checkbox', { name: /Aire entre/ }).check()
    await page.waitForTimeout(300)
    await espionner(page)
    await page.getByRole('button', { name: 'Couleur de l’aire : vert', exact: true }).click()
    await page.waitForTimeout(350)
    fills = (await traces(page)).filter((x) => x.g === 'f' && x.cl.includes('courbes'))
    verifier(fills.some((x) => x.c === '#4fae5c'), `Aire entre f et g : remplie en vert (${[...new Set(fills.map((x) => x.c))].join(', ')})`)
    const aire = (await elementsConserves(page, 'aire')).find((a) => a.mode === 'entre')
    verifier(aire?.couleur === '#4fae5c', `Aire entre f et g conservée en vert (${aire?.couleur})`)
    const boite = await page.locator('.traceur-calque--enrichi .traceur-boite').last().evaluate((e) => getComputedStyle(e).borderColor).catch(() => '')
    verifier(boite === 'rgb(43, 117, 55)', `Étiquette « A₁ = … » bordée du vert foncé (${boite})`)
    await annuler(page)
    verifier((await elementsConserves(page, 'aire')).find((a) => a.mode === 'entre')?.couleur !== '#4fae5c', 'Ctrl+Z : l’aire reprend sa couleur d’avant')
    await page.getByRole('button', { name: 'Couleur de l’aire : vert', exact: true }).click()
    await capture(page, CAPTURES, '3-panneau-aire', '.projection-palette--traceur')
    await fermerTraceur(page)
    await page.mouse.move(640, 700)
    await page.waitForTimeout(2500)
    await capture(page, CAPTURES, '1-traceur-cinq-styles')

    // ----- formes posées sur une diapo -----
    await page.keyboard.press('b')
    await page.waitForTimeout(600)
    // Chromium sans écran garde parfois l'image du canvas des courbes de la page quittée : une lecture d'un pixel la rafraîchit
    // (même parade que `Tableau.tsx` pour le stylo ; l'application n'est pas touchée).
    await page.evaluate(() => document.querySelectorAll('canvas').forEach((c) => c.getContext('2d')?.getImageData(0, 0, 1, 1)))
    await page.keyboard.press('s')
    await page.locator('.projection-pastille').click()
    await page.getByRole('button', { name: 'Stylo rouge', exact: true }).click()
    await prendreForme(page, 'Trait droit')
    const nbStyles = (await page.locator('.projection-colonne .colonne-styles button').count()) + (await page.locator('.projection-colonne .colonne-style--suivant').count())
    verifier(nbStyles === 5 || nbStyles === 1, `Colonne : style du trait des formes, forme en main (${nbStyles} bouton(s))`)
    verifier((await pluspetiteCible(page, '.projection-colonne .colonne-style')) >= 44, 'Colonne : boutons de style ≥ 44 px')
    verifier((await page.locator('.projection-colonne').evaluate((c) => c.scrollHeight <= c.clientHeight + 1)), 'Colonne avec le style : sans défilement')
    await styleColonne(page, 'discontinu')
    await capture(page, CAPTURES, '4-colonne-style', '.projection-colonne')
    await glisser(page, [460, 600], [760, 600])
    await prendreForme(page, 'Trait droit')
    await styleColonne(page, 'mixte')
    await glisser(page, [460, 660], [760, 660])
    await prendreForme(page, 'Flèche')
    await page.getByRole('button', { name: 'Stylo bleu', exact: true }).click()
    await styleColonne(page, 'tirets')
    await glisser(page, [820, 660], [1100, 560])
    await prendreForme(page, 'Rectangle')
    await styleColonne(page, 'continu')
    await glisser(page, [820, 300], [1100, 480])
    await prendreForme(page, 'Ellipse')
    await page.getByRole('button', { name: 'Stylo vert', exact: true }).click()
    await styleColonne(page, 'points')
    await glisser(page, [460, 380], [760, 520])
    let formes = await elementsConserves(page, 'forme')
    verifier(
      formes.map((f) => `${f.forme}:${f.trait ?? 'continu'}`).join(' ') === 'ligne:discontinu ligne:mixte fleche:tirets rectangle:continu ellipse:points' && formes.every((f) => f.remplissage === undefined),
      `Formes posées avec le style de la colonne, sans remplissage (${formes.map((f) => `${f.forme}:${f.trait ?? '—'}`).join(' ')})`,
    )
    verifier(formes.find((f) => f.forme === 'rectangle').trait === undefined, 'Rectangle en trait continu : pas de champ « trait » (forme d’avant)')
    for (let i = 0; i < 3 && (await page.locator('.projection-pastille').count()); i++) await page.keyboard.press('Escape')
    await page.waitForTimeout(200)
    // Choisir le rectangle par son bord → « Trait, fond ».
    await espionner(page)
    const [rx, ry] = await ecran(page, [820, 400])
    await page.mouse.click(rx, ry)
    await page.waitForTimeout(250)
    const bouton = page.getByRole('button', { name: 'Trait et remplissage de la forme' })
    verifier((await bouton.count()) === 1 && (await bouton.getAttribute('aria-expanded')) === 'false', 'Rectangle choisi : bouton « Trait, fond » (fermé d’office)')
    await bouton.click()
    await page.waitForTimeout(200)
    const reglages = page.locator('.posee-reglages')
    verifier((await reglages.count()) === 1, 'Réglages de la forme ouverts')
    verifier((await reglages.getByRole('button', { name: 'Remplissage : aucun' }).getAttribute('aria-pressed')) === 'true' && (await reglages.locator('input[type="range"]').count()) === 0, 'Remplissage : « Aucun » d’office, pas de curseur')
    await reglages.getByRole('button', { name: 'Remplissage : bleu', exact: true }).click()
    await page.waitForTimeout(300)
    const curseur = reglages.locator('input[type="range"]')
    verifier((await curseur.count()) === 1 && (await curseur.inputValue()) === '30', `Couleur choisie : curseur d’intensité à 30 % (${await curseur.inputValue().catch(() => '?')})`)
    let f = (await traces(page)).filter((x) => x.g === 'f' && x.c === '#1d52a8' && !x.cl.includes('courbes'))
    verifier(f.some((x) => Math.abs(x.a - 0.3) < 0.001), `Rectangle rempli de bleu à 30 % (${f.map((x) => x.a).join(', ')})`)
    verifier((await dansFenetre(page, '.posee-reglages')) && (await pluspetiteCible(page, '.posee-reglages button')) >= 44, `Réglages dans la fenêtre, cibles ≥ 44 px (${await pluspetiteCible(page, '.posee-reglages button')})`)
    // Glisser le curseur vers 50 % : une seule étape d'annuler.
    const b = await curseur.boundingBox()
    await page.mouse.move(b.x + b.width * 0.3, b.y + b.height / 2)
    await page.mouse.down()
    for (const t of [0.35, 0.4, 0.45, 0.5]) await page.mouse.move(b.x + b.width * t, b.y + b.height / 2)
    await page.mouse.up()
    await page.waitForTimeout(300)
    let rect = (await elementsConserves(page, 'forme')).find((x) => x.forme === 'rectangle')
    verifier(rect.remplissage === '#1d52a8' && Math.abs(rect.opacite - 0.5) < 0.051, `Curseur glissé : intensité ${Math.round(rect.opacite * 100)} %`)
    await capture(page, CAPTURES, '6-panneau-forme')
    await annuler(page)
    rect = (await elementsConserves(page, 'forme')).find((x) => x.forme === 'rectangle')
    verifier(rect.remplissage === '#1d52a8' && rect.opacite === undefined, `Ctrl+Z : un seul pas, l’intensité d’avant (30 %) revient (${rect.opacite ?? 'absente'})`)
    await annuler(page)
    rect = (await elementsConserves(page, 'forme')).find((x) => x.forme === 'rectangle')
    verifier(rect.remplissage === undefined, 'Ctrl+Z encore : plus de remplissage (forme d’avant)')
    await page.keyboard.press('Control+y')
    await page.waitForTimeout(400)
    rect = (await elementsConserves(page, 'forme')).find((x) => x.forme === 'rectangle')
    verifier(rect.remplissage === '#1d52a8', `Ctrl+Y : le remplissage revient (${rect.remplissage})`)
    // Figure remplie : on la choisit en touchant son intérieur.
    await page.mouse.click(...(await ecran(page, [640, 200])))
    await page.waitForTimeout(250)
    await page.mouse.click(...(await ecran(page, [960, 390])))
    await page.waitForTimeout(250)
    verifier((await page.locator('.posee-cadre').count()) === 1, 'Rectangle rempli choisi en touchant son intérieur')
    verifier((await page.locator('.posee-reglages').count()) === 1, 'Réglages rouverts d’office (ouverts à la forme précédente)')
    // Ellipse : style changé dans les réglages.
    await page.keyboard.press('Escape')
    await page.waitForTimeout(200)
    const [ex, ey] = await ecran(page, [460, 450])
    await page.mouse.click(ex, ey)
    await page.waitForTimeout(250)
    verifier((await page.locator('.posee-reglages').getByRole('button', { name: 'Style du trait : pointillé' }).getAttribute('aria-pressed')) === 'true', 'Ellipse choisie : « pointillé » marqué')
    await espionner(page)
    await page.locator('.posee-reglages').getByRole('button', { name: 'Style du trait : traits discontinus' }).click()
    await page.waitForTimeout(300)
    const st = await stylesPeints(page, '#2f7a4f', 'projection-annotations')
    verifier(st.includes('discontinu') && !st.includes('points'), `Ellipse repeinte en traits discontinus (${st.join(', ')})`)
    await annuler(page)
    verifier((await elementsConserves(page, 'forme')).find((x) => x.forme === 'ellipse').trait === 'points', 'Ctrl+Z : l’ellipse redevient en pointillé')
    // Trait droit choisi : style seulement (pas de remplissage).
    await page.keyboard.press('Escape')
    await page.mouse.click(...(await ecran(page, [610, 600])))
    await page.waitForTimeout(250)
    const bt = page.getByRole('button', { name: 'Style du trait de la forme' })
    verifier((await bt.count()) === 1 && (await page.locator('.posee-reglages').getByText('Remplissage').count()) === 0, 'Trait droit choisi : style seulement, pas de remplissage')
    await page.keyboard.press('Escape')
    await page.waitForTimeout(200)
    // Peinture des formes : chaque style relevé.
    await espionner(page)
    await page.keyboard.press('b')
    await page.waitForTimeout(500)
    await page.keyboard.press('b')
    await page.waitForTimeout(600)
    const tous = (await traces(page)).filter((x) => x.g === 's' && x.cl.includes('projection-annotations') && !x.cl.includes('courbes') && !x.cl.includes('fluo'))
    const vus = new Set(tous.map((x) => styleDe(x.d, x.w)))
    verifier(['discontinu', 'mixte', 'tirets', 'points', 'continu'].every((s) => vus.has(s)), `Diapo : les cinq styles peints (${[...vus].join(', ')})`)
    await page.mouse.move(640, 710)
    await page.waitForTimeout(2500)
    await capture(page, CAPTURES, '5-diapo-formes')

    // ----- export PDF : la même peinture -----
    await espionner(page)
    await reveiller(page)
    await page.getByRole('button', { name: 'Télécharger le PowerPoint ou le PDF annoté' }).click()
    const attente = page.waitForEvent('download', { timeout: 180000 })
    await page.locator('.projection-palette--export button', { hasText: /PDF/ }).first().click()
    const tel = await attente
    const chemin = join(CAPTURES, 'export.pdf')
    await tel.saveAs(chemin)
    verifier((await stat(chemin)).size > 20000, `Export PDF téléchargé (${tel.suggestedFilename()})`)
    const ex2 = await traces(page)
    const stylesExport = new Set(ex2.filter((x) => x.g === 's').map((x) => styleDe(x.d, x.w)))
    verifier(['discontinu', 'tirets', 'points', 'mixte'].every((s) => stylesExport.has(s)) && ex2.some((x) => x.g === 'f' && x.c === '#1d52a8' && Math.abs(x.a - 0.3) < 0.001) && ex2.some((x) => x.g === 'f' && x.c === '#4fae5c'), `Export : styles, remplissage à 30 % et aire verte peints (${[...stylesExport].join(', ')})`)
    try {
      execFileSync('pdftoppm', ['-png', '-r', '80', chemin, join(CAPTURES, 'export-pdf')])
    } catch {
      // pdftoppm absent : le PDF reste à regarder.
    }
  } catch (e) {
    console.error(e)
    verifier(false, `Exception (1 280) : ${e.message}`)
    await page.screenshot({ path: join(CAPTURES, 'erreur-1280.png') }).catch(() => {})
  }
  toutesErreurs.push(...erreurs)
  await ctx.close()
}

// ---------- deux écrans : style et remplissage reçus au tableau ----------
{
  const d = await contexte(browser, { dsf: 2 })
  await d.ctx.addInitScript(ESPION)
  try {
    const prof = d.page
    await prof.goto(`${BASE}${CHAPITRE}&role=prof`, { waitUntil: 'domcontentloaded' })
    await prof.waitForSelector('.prof-scene .diapo', { timeout: 40000 })
    const classe = await d.ctx.newPage()
    await classe.setViewportSize({ width: 1280, height: 720 })
    await classe.goto(`${BASE}${CHAPITRE}&role=diapos`, { waitUntil: 'domcontentloaded' })
    await classe.waitForSelector('.projection-scene-diapo .diapo', { timeout: 40000 })
    await classe.getByRole('button', { name: 'Continuer sans' }).click()
    await prof.waitForTimeout(800)
    await prof.keyboard.press('s')
    await prof.locator('.prof-scene-zone .projection-pastille').click()
    await prof.waitForTimeout(300)
    await prof.getByRole('button', { name: 'Stylo rouge', exact: true }).click()
    const colonne = prof.locator('.prof-scene-zone .projection-colonne')
    await prof.getByRole('button', { name: 'Formes', exact: true }).click()
    await prof.waitForTimeout(200)
    const hAvant = await colonne.evaluate((c) => c.scrollHeight)
    await prendreForme(prof, 'Rectangle', '.prof-scene-zone')
    verifier((await colonne.locator('.colonne-style--suivant').count()) === 1, 'Vue du professeur (colonne compacte) : bouton « style suivant » au bout de la rangée des formes')
    const hApres = await colonne.evaluate((c) => c.scrollHeight)
    const largeur = (await colonne.boundingBox()).width
    verifier(hApres === hAvant && largeur <= 352.5 && (await pluspetiteCible(prof, '.prof-scene-zone .projection-colonne button')) >= 44, `Colonne compacte : largeur d’avant (${largeur} ≤ 352 px), aucune hauteur de plus (${hAvant} → ${hApres} px), cibles ≥ 44 px (${await pluspetiteCible(prof, '.prof-scene-zone .projection-colonne button')})`)
    await styleColonne(prof, 'discontinu', '.prof-scene-zone')
    verifier(/traits discontinus/.test(await colonne.locator('.colonne-style--suivant').getAttribute('aria-label')), 'Bouton « style suivant » : « Style du trait : traits discontinus »')
    await capture(prof, CAPTURES, '7-prof-colonne-compacte')
    await espionner(classe)
    await glisser(prof, [700, 380], [1000, 600], { scene: '.prof-scene' })
    await prof.waitForTimeout(700)
    const recu = await stylesPeints(classe, '#b23a3a', 'projection-annotations')
    verifier(recu.includes('discontinu'), `Tableau : rectangle reçu en traits discontinus (${recu.join(', ')})`)
    for (let i = 0; i < 3 && (await prof.locator('.prof-scene-zone .projection-pastille').count()); i++) await prof.keyboard.press('Escape')
    await prof.waitForTimeout(200)
    const [x, y] = await ecran(prof, [700, 480], '.prof-scene')
    await prof.mouse.click(x, y)
    await prof.waitForTimeout(250)
    const ouvrir = prof.getByRole('button', { name: 'Trait et remplissage de la forme' })
    if ((await ouvrir.getAttribute('aria-expanded')) !== 'true') await ouvrir.click()
    await prof.locator('.posee-reglages').getByRole('button', { name: 'Remplissage : jaune', exact: true }).click()
    await prof.waitForTimeout(700)
    verifier((await pluspetiteCible(prof, '.posee-reglages button')) >= 44 && (await dansFenetre(prof, '.posee-reglages')), `Vue du professeur : réglages de la forme ≥ 44 px réels, dans la fenêtre (${await pluspetiteCible(prof, '.posee-reglages button')})`)
    const fondRecu = (await traces(classe)).filter((t) => t.g === 'f' && t.c === '#a87900')
    verifier(fondRecu.some((t) => Math.abs(t.a - 0.3) < 0.001) && (await classe.locator('.posee-reglages, .posee-cadre').count()) === 0, 'Tableau : remplissage jaune à 30 % reçu, sans les réglages ni la sélection du professeur')
    await capture(prof, CAPTURES, '8-prof-forme-choisie')
    await capture(classe, CAPTURES, '9-tableau-classe')
    toutesErreurs.push(...d.erreurs)
  } catch (e) {
    console.error(e)
    verifier(false, `Exception deux écrans : ${e.message}`)
  }
  await d.ctx.close()
}

// ---------- thème sombre (1 280) et téléphone (390 × 844) ----------
for (const [nom, opts] of [
  ['sombre', { largeur: 1280, hauteur: 720, sombre: true, dsf: 2 }],
  ['telephone', { largeur: 390, hauteur: 844, toucher: true, dsf: 2 }],
]) {
  const { ctx, page, erreurs } = await contexte(browser, opts)
  try {
    await projeter(page, CHAPITRE)
    await pageRepere(page)
    await tracer(page, 'x^2-2')
    await onglet(page, 'Courbes')
    await page.locator('.traceur-pastille-bouton').first().click()
    await page.waitForTimeout(300)
    const panneau = page.locator('.choix-styles--courbe')
    await panneau.scrollIntoViewIfNeeded()
    const fond = await panneau.evaluate((e) => getComputedStyle(e).backgroundColor)
    verifier(fond === 'rgb(255, 255, 255)', `${nom} : panneau clair, couleurs fixes (${fond})`)
    verifier((await sansDefilementHorizontal(page)) && (await panneau.evaluate((e) => e.getBoundingClientRect().right <= innerWidth + 1 && e.getBoundingClientRect().left >= -1)), `${nom} : « Couleur et trait » tient en largeur, pas de défilement horizontal`)
    verifier((await pluspetiteCible(page, '.choix-styles--courbe button')) >= 44, `${nom} : cibles ≥ 44 px (${await pluspetiteCible(page, '.choix-styles--courbe button')})`)
    await panneau.getByRole('button', { name: 'Style du trait : pointillé' }).click()
    await page.waitForTimeout(200)
    await page.locator('.choix-style').first().focus()
    await page.keyboard.press('Tab')
    const contour = await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle)
    verifier(contour === 'solid', `${nom} : focus clavier visible (${contour})`)
    await capture(page, CAPTURES, `10-${nom}-panneau-courbe`)
    if (nom === 'telephone') {
      // Le rectangle est posé en grand écran (geste à la souris), puis choisi au téléphone.
      await fermerTraceur(page)
      await page.setViewportSize({ width: 1280, height: 720 })
      await page.waitForTimeout(600)
      await page.keyboard.press('b')
      await page.waitForTimeout(600)
      await page.keyboard.press('s')
      await prendreForme(page, 'Rectangle')
      await glisser(page, [400, 200], [900, 520])
      for (let i = 0; i < 3 && (await page.locator('.projection-pastille').count()); i++) await page.keyboard.press('Escape')
      await page.setViewportSize({ width: 390, height: 844 })
      await page.waitForTimeout(800)
      await page.mouse.click(...(await ecran(page, [400, 360])))
      await page.waitForTimeout(250)
      const ouvrir = page.getByRole('button', { name: 'Trait et remplissage de la forme' })
      if ((await ouvrir.getAttribute('aria-expanded')) !== 'true') await ouvrir.click()
      await page.locator('.posee-reglages').getByRole('button', { name: 'Remplissage : vert', exact: true }).click()
      await page.waitForTimeout(250)
      verifier((await dansFenetre(page, '.posee-reglages')) && (await pluspetiteCible(page, '.posee-reglages button')) >= 44, `téléphone : réglages de la forme dans la fenêtre, cibles ≥ 44 px (${await pluspetiteCible(page, '.posee-reglages button')})`)
      await capture(page, CAPTURES, '11-telephone-forme')
    }
  } catch (e) {
    console.error(e)
    verifier(false, `Exception (${nom}) : ${e.message}`)
    await page.screenshot({ path: join(CAPTURES, `erreur-${nom}.png`) }).catch(() => {})
  }
  toutesErreurs.push(...erreurs)
  await ctx.close()
}

verifier(toutesErreurs.length === 0, `Aucune erreur de console (${toutesErreurs.slice(0, 3).join(' | ')})`)
await browser.close()
srv.close()
process.exit(bilan() ? 1 : 0)
