/*
 * Vérification Playwright de l'aide de la projection (12/12/2026, chantier « Guide et aides » G3) :
 * - planche « Raccourcis et outils » (`AideProjection.tsx`) : touche « ? » et bouton « ? » (ouvre / referme), Échap, contenu
 *   (Rétablir, outils dans l'ordre RÉEL de la barre du bas), liens vers le guide, « Revoir la visite » ; ouverte, elle ne capte
 *   aucun tracé (un trait commencé dessus n'existe pas, la diapo ne change pas) et le stylo marche à côté ; fermée, rien ;
 * - deux écrans, dans les deux sens : jamais montrée à l'écran de la classe, rien de la planche sur le canal de diffusion ;
 * - « Rétablir » (Ctrl+Y, Ctrl+Maj+Z, bouton de la colonne du dessin) : trait, courbe du traceur, cadre déplaçable, gabarit ;
 *   nouvelle action après une annulation = plus rien à rétablir ; deux écrans : la classe suit (et l'inverse) ;
 * - visite guidée (5 bulles) à la première projection, mémorisée, relancée par `?visite=projection` et depuis la planche,
 *   jamais à l'écran de la classe ;
 * - 1 280 × 800, iPhone 13 (390 × 664, dsf 3, toucher), thème sombre une fois, aucune page plus large que l'écran, 0 erreur
 *   console. Captures (dsf 2) dans le dossier donné.
 * NON importé par l'application.
 * Usage : PORT_VERIF=<port> node scripts/verif-projection/verif-planche-aide.mjs <build de test> <dossier des captures>
 */
import { mkdir } from 'node:fs/promises'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { devices } from 'playwright'
import { BASE, compteur, contexte, glisser, lireConserve, navigateur, projeter, serveur } from './commun.mjs'
import { donnees } from '../verif-espace/donnees.mjs'

const ICI = dirname(fileURLToPath(import.meta.url))
const [, , BUILD, CAPTURES = 'captures-planche-aide'] = process.argv
if (!BUILD) {
  console.error('Usage : node scripts/verif-projection/verif-planche-aide.mjs <build> <captures>')
  process.exit(1)
}
await mkdir(CAPTURES, { recursive: true })
const { verifier, bilan } = compteur()
const srv = await serveur(BUILD)
const browser = await navigateur()
const CH4 = '/4e/caracteristiques-fonctions-reference/projeter'
const CLE4 = '4e/caracteristiques-fonctions-reference'
const DEUX = '/6e-6h/coniques/projeter?etapes=excentricite'
const toutesErreurs = []
const pause = (p, ms = 250) => p.waitForTimeout(ms)

async function reveiller(p) {
  await p.mouse.move(640, 300)
  await p.mouse.move(650, 310)
  await pause(p, 200)
}
const planche = (p) => p.locator('.pl')
const bulle = (p) => p.locator('.pv-bulle')
const largeurOk = (p) => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)
const dansFenetre = (p, sel) =>
  p.evaluate((sel) => {
    const e = document.querySelector(sel)
    if (!e) return false
    const r = e.getBoundingClientRect()
    return r.left >= -1 && r.top >= -1 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1
  }, sel)
/** Éléments de toutes les pages, lus dans la conservation (après l'enregistrement différé de 600 ms). */
async function elements(p, cle = CLE4) {
  await pause(p, 1000)
  const d = await lireConserve(p, cle)
  return d?.pages.flatMap(([, l]) => l) ?? []
}
const compter = async (p, genre) => (await elements(p)).filter((e) => (genre === 'trait' ? e.genre === undefined || e.genre === 'trait' : e.genre === genre)).length
/** Encre du canvas du stylo (somme des alphas) : un trait reçu de l'autre fenêtre s'y voit. */
const encre = (p, scene = '.projection-scene--principale') =>
  p.evaluate((scene) => {
    const c = document.querySelector(`${scene} canvas.projection-annotations:not(.projection-annotations--courbes):not(.projection-annotations--fluo)`)
    if (!c) return -1
    const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data
    let s = 0
    for (let i = 3; i < d.length; i += 4) s += d[i]
    return s
  }, scene)
const touche = async (p, k) => {
  await p.keyboard.press(k)
  await pause(p, 300)
}
async function ouvrirCourbes(p) {
  if ((await p.locator('.traceur-onglet').count()) === 0) {
    await reveiller(p)
    await p.locator('.blanc-traceur').first().click()
    await pause(p)
  }
  if ((await p.locator('.traceur-onglet').count()) === 0) await p.screenshot({ path: join(CAPTURES, 'zz-traceur-absent.png') })
  await p.locator('.traceur-onglet', { hasText: 'Courbes' }).click()
  await pause(p)
  if ((await p.locator('.traceur-bloc--saisie .traceur-saisie').count()) === 0) await p.screenshot({ path: join(CAPTURES, 'zz-saisie-absente.png') })
}
const indexDiapo = (p) => p.locator('.projection-compteur').first().innerText()

// ---------- 1 280 × 800 : visite, planche, Rétablir (trait, courbe, gabarit) ----------
{
  const { page, ctx, erreurs } = await contexte(browser, { largeur: 1280, hauteur: 800, dsf: 2, visite: true })
  try {
    await projeter(page, CH4)
    await pause(page, 1200)
    // Visite à la première projection.
    verifier((await bulle(page).count()) === 1, 'Visite : la première bulle apparaît à la première projection')
    verifier((await bulle(page).locator('.pv-compte').innerText()).trim() === '1 / 5', 'Visite : « 1 / 5 »')
    const titres = []
    for (let i = 0; i < 5; i++) {
      await pause(page, 300)
      titres.push((await bulle(page).locator('.pv-titre').innerText()).trim())
      verifier(await dansFenetre(page, '.pv-bulle'), `Visite, bulle ${i + 1} : dans la fenêtre`)
      verifier((await page.locator('.pv-cadre').count()) === 1, `Visite, bulle ${i + 1} : cible entourée`)
      if (i === 0) {
        await pause(page, 3400)
        verifier(!(await page.locator('.projection-barre').getAttribute('class')).includes('masquee'), 'Visite : la barre du bas ne se cache pas pendant la visite (3,4 s sans bouger)')
        await page.screenshot({ path: join(CAPTURES, '01-visite-bulle-1-barre.png') })
      }
      if (i === 4) await page.screenshot({ path: join(CAPTURES, '02-visite-bulle-5-touche-aide.png') })
      await bulle(page).getByRole('button', { name: i === 4 ? 'C’est parti' : 'Suivant' }).click()
    }
    verifier(JSON.stringify(titres) === JSON.stringify(['La barre du bas', 'Écran blanc et traceur', 'Stylo et instruments', 'Deux écrans', 'La touche « ? »']), `Visite : cinq bulles dans l'ordre (${titres.join(' · ')})`)
    verifier((await bulle(page).count()) === 0, 'Visite : finie')
    verifier((await page.evaluate(() => localStorage.getItem('projection:visite'))) === '1', 'Visite : mémorisée sur l’appareil')
    await page.reload({ waitUntil: 'domcontentloaded' })
    await page.waitForSelector('.projection-scene-diapo .diapo', { timeout: 40000 })
    await pause(page, 1800)
    verifier((await bulle(page).count()) === 0, 'Visite : pas de nouveau au rechargement')
    await page.goto(`${BASE}${CH4}?visite=projection`, { waitUntil: 'domcontentloaded' })
    await page.waitForSelector('.projection-scene-diapo .diapo', { timeout: 40000 })
    await pause(page, 1500)
    verifier((await bulle(page).count()) === 1, 'Visite : relancée par ?visite=projection')
    await touche(page, 'Escape')
    verifier((await bulle(page).count()) === 0 && (await page.locator('.projection-ensemble').count()) === 0, 'Visite : Échap la ferme (sans ouvrir la vue d’ensemble)')

    // Planche : touche « ? ».
    const avant = await indexDiapo(page)
    await touche(page, '?')
    verifier((await planche(page).count()) === 1, 'Planche : « ? » l’ouvre')
    verifier((await planche(page).getAttribute('role')) === 'dialog' && (await planche(page).getAttribute('aria-modal')) === 'false', 'Planche : dialogue non modal')
    verifier(await dansFenetre(page, '.pl'), 'Planche : dans la fenêtre')
    const texte = await planche(page).innerText()
    for (const m of ['Raccourcis et outils', 'Rétablir', 'Annuler', 'Suivant', 'Écran blanc', 'Cadres du traceur', 'Un seul écran : la classe voit aussi cette planche']) verifier(texte.toLowerCase().includes(m.toLowerCase()), `Planche : « ${m} »`)
    verifier((await planche(page).locator('.pl-ligne', { hasText: 'Rétablir' }).locator('.pl-k').allInnerTexts()).join('+') === 'Ctrl+Y', 'Planche : Rétablir = Ctrl + Y')
    // Outils dans l'ordre réel des boutons de la barre.
    const NOMS = [
      [/^Copier un morceau/, 'Copier un morceau'],
      [/^Stylo d'annotation/, 'Stylo'],
      [/^Texte ou formule/, 'Texte ou formule'],
      [/^Équerre/, 'Équerre'],
      [/^Compas/, 'Compas'],
      [/^Calculatrice/, 'Calculatrice'],
      [/^Minuteur/, 'Minuteur'],
      [/^Écran blanc/, 'Écran blanc'],
      [/^Vue d'ensemble/, 'Vue d’ensemble'],
      [/^Télécharger/, 'Télécharger'],
      [/[Pp]lein écran$/, 'Plein écran'],
      [/^Enregistrer la projection/, 'Enregistrer en vidéo'],
      [/^Points de participation/, 'Points de participation'],
      [/^Raccourcis et outils/, 'Cette planche'],
      [/^Précédent$/, 'Précédent, suivant'],
      [/^Quitter la projection/, 'Quitter'],
    ]
    const barre = await page.locator('.projection-barre-defile button').evaluateAll((els) => els.map((e) => e.getAttribute('aria-label') ?? ''))
    const attendu = barre.map((l) => NOMS.find(([r]) => r.test(l))?.[1]).filter(Boolean)
    const lus = (await planche(page).locator('.pl-col-outils .pl-outil').allInnerTexts()).map((t) => t.split('\n')[0].replace(/\s+[A-Z?←→·\s]+$/, '').trim())
    verifier(JSON.stringify(lus) === JSON.stringify(attendu), `Planche : outils dans l'ordre de la barre (${lus.join(' · ')} | barre : ${attendu.join(' · ')})`)
    verifier((await planche(page).getByRole('link', { name: /Fiche « Instruments »/ }).getAttribute('href')) === '/guide/professeur/instruments', 'Planche : lien vers la fiche « Instruments »')
    verifier((await planche(page).getByRole('link', { name: /Fiche « Préparer et projeter »/ }).getAttribute('href')) === '/guide/professeur/preparer-projeter', 'Planche : lien vers la fiche « Préparer et projeter »')
    verifier((await planche(page).getByRole('link', { name: /Fiche « Instruments »/ }).getAttribute('target')) === '_blank', 'Planche : fiche en nouvel onglet (la projection reste)')
    const cibles = await planche(page).locator('button, a').evaluateAll((els) => Math.min(...els.map((e) => e.getBoundingClientRect().height)))
    verifier(cibles >= 44, `Planche : boutons et liens ≥ 44 px (${cibles})`)
    await page.screenshot({ path: join(CAPTURES, '03-planche-un-ecran-1280.png') })
    await pause(page, 3400)
    verifier(!(await page.locator('.projection-barre').getAttribute('class')).includes('masquee'), 'Planche ouverte : la barre du bas reste')
    await touche(page, '?')
    verifier((await planche(page).count()) === 0, 'Planche : « ? » la referme')
    await reveiller(page)
    await page.locator('.projection-barre [data-aide-projection]').click()
    await pause(page)
    verifier((await planche(page).count()) === 1, 'Planche : le bouton « ? » de la barre l’ouvre')
    verifier((await page.locator('.projection-barre [data-aide-projection]').getAttribute('aria-expanded')) === 'true', 'Bouton « ? » : aria-expanded')
    await touche(page, 'Escape')
    verifier((await planche(page).count()) === 0 && (await page.locator('.projection-ensemble').count()) === 0, 'Planche : Échap la ferme (sans ouvrir la vue d’ensemble)')
    verifier((await indexDiapo(page)) === avant, 'Planche : la diapo n’a pas changé')
    // « Revoir la visite » depuis la planche.
    await touche(page, '?')
    await planche(page).getByRole('button', { name: 'Revoir la visite' }).click()
    await pause(page, 500)
    verifier((await planche(page).count()) === 0 && (await bulle(page).count()) === 1, 'Planche : « Revoir la visite » ferme la planche et relance la visite')
    await bulle(page).getByRole('button', { name: 'Passer' }).click()
    await pause(page)

    // Ouverte, la planche ne capte aucun tracé ; le stylo marche à côté.
    await touche(page, 's')
    await touche(page, '?')
    const pl = await planche(page).boundingBox()
    const t0 = await compter(page, 'trait')
    await page.mouse.move(pl.x + 200, pl.y + 120)
    await page.mouse.down()
    for (let i = 1; i <= 10; i++) await page.mouse.move(pl.x + 200 + i * 30, pl.y + 120 + i * 6)
    await page.mouse.up()
    verifier((await compter(page, 'trait')) === t0 && (await indexDiapo(page)) === avant && (await planche(page).count()) === 1, 'Planche ouverte : un trait commencé dessus n’existe pas (ni diapo suivante)')
    await glisser(page, [200, 110], [520, 150])
    verifier((await compter(page, 'trait')) === t0 + 1, 'Planche ouverte : le stylo écrit à côté d’elle')
    await touche(page, '?')
    await glisser(page, [200, 170], [520, 210])
    verifier((await compter(page, 'trait')) === t0 + 2, 'Planche fermée : le stylo écrit comme avant')

    // Rétablir : trait.
    await touche(page, 'Control+z')
    verifier((await compter(page, 'trait')) === t0 + 1, 'Trait : Ctrl+Z l’annule')
    await touche(page, 'Control+y')
    verifier((await compter(page, 'trait')) === t0 + 2, 'Trait : Ctrl+Y le rétablit')
    await touche(page, 'Control+z')
    await touche(page, 'Control+Shift+z')
    verifier((await compter(page, 'trait')) === t0 + 2, 'Trait : Ctrl+Maj+Z le rétablit')
    await touche(page, 'Control+z')
    await touche(page, 'Control+z')
    verifier((await compter(page, 'trait')) === t0, 'Trait : deux Ctrl+Z, deux traits annulés')
    await touche(page, 'Control+y')
    await touche(page, 'Control+y')
    verifier((await compter(page, 'trait')) === t0 + 2, 'Trait : deux Ctrl+Y, les deux reviennent (dans l’ordre)')
    await touche(page, 'Control+z')
    await glisser(page, [200, 260], [520, 300])
    await touche(page, 'Control+y')
    verifier((await compter(page, 'trait')) === t0 + 2, 'Trait : une nouvelle action après Ctrl+Z vide la pile (Ctrl+Y ne fait rien)')
    // Bouton « Rétablir » de la colonne du dessin.
    await reveiller(page)
    await page.locator('.projection-pastille').click()
    await pause(page)
    verifier((await page.getByRole('button', { name: 'Rétablir' }).count()) === 1, 'Colonne du dessin : bouton « Rétablir » à côté d’« Annuler »')
    await page.getByRole('button', { name: 'Annuler le dernier trait' }).click()
    verifier((await compter(page, 'trait')) === t0 + 1, 'Bouton « Annuler » : un trait de moins')
    await page.screenshot({ path: join(CAPTURES, '04-colonne-annuler-retablir.png') })
    await page.locator('.projection-colonne').screenshot({ path: join(CAPTURES, '05-colonne-detail.png') })
    await page.getByRole('button', { name: 'Rétablir' }).click()
    verifier((await compter(page, 'trait')) === t0 + 2, 'Bouton « Rétablir » : le trait revient')
    await touche(page, 'Escape')
    await touche(page, 's')

    // Rétablir : courbe du traceur.
    await touche(page, 'b')
    await pause(page, 400)
    await page.locator('.blanc-fond').first().click()
    await page.getByRole('menuitemradio', { name: /^Repère \(traceur\)/ }).click()
    await pause(page, 300)
    await ouvrirCourbes(page)
    const champ = page.locator('.traceur-bloc--saisie .traceur-saisie').first()
    await champ.fill('x^2')
    await champ.press('Enter')
    await pause(page, 500)
    await page.evaluate(() => document.activeElement instanceof HTMLElement && document.activeElement.blur())
    verifier((await compter(page, 'courbe')) === 1, 'Courbe : tracée')
    await touche(page, 'Control+z')
    verifier((await compter(page, 'courbe')) === 0, 'Courbe : Ctrl+Z la retire')
    await touche(page, 'Control+y')
    verifier((await compter(page, 'courbe')) === 1, 'Courbe : Ctrl+Y la remet')
    await touche(page, 'Control+z')
    await touche(page, 'Control+Shift+z')
    const courbes = (await elements(page)).filter((e) => e.genre === 'courbe')
    verifier(courbes.length === 1 && courbes[0].saisie?.replace(/\s/g, '') === 'x^2', `Courbe : Ctrl+Maj+Z la remet telle quelle (${courbes.map((c) => c.saisie).join(', ')})`)
    // Ctrl+Z dans un champ : le champ garde la main.
    await ouvrirCourbes(page)
    await champ.fill('x+1')
    await champ.press('Control+z')
    await pause(page, 300)
    verifier((await compter(page, 'courbe')) === 1, 'Courbe : Ctrl+Z tapé dans un champ ne touche pas aux annotations')
    await champ.fill('')
    await page.evaluate(() => document.activeElement instanceof HTMLElement && document.activeElement.blur())

    // Rétablir : gabarit (une saisie de case).
    await reveiller(page)
    for (let i = 0; i < 3 && (await page.locator('.objet-cadre, .gabarit-clavier').count()) > 0; i++) await touche(page, 'Escape')
    await page.getByRole('button', { name: 'Nouvelle page' }).click()
    await pause(page, 300)
    await page.locator('.blanc-gabarit').first().click()
    await pause(page)
    await page.getByRole('radio', { name: /Tableau de signes/ }).click()
    await page.getByRole('button', { name: 'Poser sur la page' }).click()
    await pause(page, 400)
    await page.locator('.gabarit-case[data-case="v1"]').first().click()
    await pause(page, 150)
    await page.locator('.clavier-champ').type('-3')
    if ((await page.locator('.gabarit-clavier').count()) > 0) await page.getByRole('button', { name: 'valider' }).click()
    await pause(page)
    for (let i = 0; i < 3 && (await page.locator('.objet-cadre, .gabarit-clavier').count()) > 0; i++) await touche(page, 'Escape')
    const tex = async () => (await page.locator('.gabarit-case[data-case="v1"]').first().getAttribute('data-tex')) ?? ''
    verifier((await tex()) === '-3', `Gabarit : case remplie (${await tex()})`)
    await touche(page, 'Control+z')
    verifier((await tex()) === '', 'Gabarit : Ctrl+Z vide la case')
    await touche(page, 'Control+y')
    verifier((await tex()) === '-3', 'Gabarit : Ctrl+Y la remplit de nouveau')
    await touche(page, 'Control+z')
    await touche(page, 'Control+Shift+z')
    verifier((await tex()) === '-3', 'Gabarit : Ctrl+Maj+Z la remplit de nouveau')
    verifier(await largeurOk(page), '1 280 : aucune page plus large que l’écran')
    verifier(erreurs.length === 0, `1 280 : 0 erreur console (${erreurs.slice(0, 3).join(' | ')})`)
  } finally {
    toutesErreurs.push(...erreurs)
    await ctx.close()
  }
}

// ---------- 1 280 × 720 : cadre déplaçable (boîte de l'aire) ----------
{
  const { page, ctx, erreurs } = await contexte(browser, { largeur: 1280, hauteur: 720 })
  const ecrireConserve = (p, cle, d) =>
    p.evaluate(
      ({ cle, d }) =>
        new Promise((ok) => {
          const r = indexedDB.open('math-belgium-projection', 1)
          r.onsuccess = () => {
            const t = r.result.transaction('annotations', 'readwrite')
            t.objectStore('annotations').put(d, cle)
            t.oncomplete = () => ok(true)
          }
        }),
      { cle, d },
    )
  try {
    await projeter(page, CH4)
    await touche(page, 'b')
    await page.locator('.blanc-fond').first().click()
    await page.getByRole('menuitemradio', { name: /^Repère \(traceur\)/ }).click()
    await pause(page, 300)
    await ouvrirCourbes(page)
    const champ = page.locator('.traceur-bloc--saisie .traceur-saisie').first()
    await champ.fill('x^2')
    await champ.press('Enter')
    await pause(page, 1300)
    const d = await lireConserve(page, CLE4)
    const [cle, liste] = d.pages.find(([, l]) => l.some((e) => e.genre === 'courbe'))
    const modele = liste.find((e) => e.genre === 'courbe')
    const els = [{ ...modele, id: 'c2', nom: 'h', saisie: 'x/2+1' }, { genre: 'aire', id: 'a1', courbe: 'c2', a: 0, b: 2, integrale: false }]
    await ecrireConserve(page, CLE4, { ...d, pages: d.pages.map(([k, l]) => [k, k === cle ? els : l]) })
    await page.reload({ waitUntil: 'domcontentloaded' })
    await page.waitForSelector('.projection-scene-diapo .diapo, .projection-scene-diapo .projection-blanc', { timeout: 40000 })
    await pause(page, 1500)
    const choix = page.getByRole('button', { name: 'Reprendre l’autre' })
    if (await choix.count()) {
      await choix.first().click()
      await pause(page, 900)
    }
    if ((await page.locator('.traceur-calque--enrichi').count()) === 0) await touche(page, 'b')
    if ((await page.locator('.traceur-onglet').count()) > 0) await touche(page, 'Escape')
    const sel = '.projection-scene--principale .traceur-boite[data-cadre="tr:aa1"]'
    const place = () => page.locator(sel).evaluate((e) => [parseFloat(e.style.left), parseFloat(e.style.top)])
    verifier((await page.locator(sel).count()) === 1, 'Cadre : boîte de l’aire présente')
    const auto = await place()
    const b = await page.locator(sel).boundingBox()
    await page.mouse.move(b.x + 20, b.y + b.height / 2)
    await page.mouse.down()
    for (let i = 1; i <= 10; i++) await page.mouse.move(b.x + 20 - 25 * i, b.y + b.height / 2 + 15 * i)
    await page.mouse.up()
    await pause(page, 300)
    const deplacee = await place()
    verifier(Math.abs(deplacee[0] - auto[0] + 250) < 3 && Math.abs(deplacee[1] - auto[1] - 150) < 3, `Cadre : glissé (${auto} → ${deplacee})`)
    await touche(page, 'Control+z')
    const p1 = await place()
    verifier(Math.abs(p1[0] - auto[0]) < 1 && Math.abs(p1[1] - auto[1]) < 1, 'Cadre : Ctrl+Z le remet à sa place')
    await touche(page, 'Control+y')
    const p2 = await place()
    verifier(Math.abs(p2[0] - deplacee[0]) < 1 && Math.abs(p2[1] - deplacee[1]) < 1, 'Cadre : Ctrl+Y le redéplace')
    await touche(page, 'Control+z')
    await touche(page, 'Control+Shift+z')
    const p3 = await place()
    verifier(Math.abs(p3[0] - deplacee[0]) < 1 && Math.abs(p3[1] - deplacee[1]) < 1, 'Cadre : Ctrl+Maj+Z le redéplace')
    verifier(erreurs.length === 0, `Cadre : 0 erreur console (${erreurs.slice(0, 3).join(' | ')})`)
  } finally {
    toutesErreurs.push(...erreurs)
    await ctx.close()
  }
}

// ---------- deux écrans (vue du professeur + fenêtre des diapos), thème sombre ----------
{
  const { ctx, page: prof, erreurs } = await contexte(browser, { largeur: 1280, hauteur: 800, sombre: true, dsf: 2, visite: true })
  // Canal des deux écrans : tout message envoyé est relevé (clés comprises), pour vérifier que rien de l'aide n'y passe.
  await ctx.addInitScript(() => {
    window.__bc = []
    const post = BroadcastChannel.prototype.postMessage
    BroadcastChannel.prototype.postMessage = function (m) {
      try {
        window.__bc.push(JSON.stringify(m))
      } catch {
        window.__bc.push('?')
      }
      return post.call(this, m)
    }
  })
  try {
    await prof.goto(`${BASE}${DEUX}&role=prof`, { waitUntil: 'domcontentloaded' })
    await prof.waitForSelector('.prof-scene .diapo', { timeout: 40000 })
    const classe = await ctx.newPage()
    await classe.setViewportSize({ width: 1280, height: 720 })
    await classe.goto(`${BASE}${DEUX}&role=diapos`, { waitUntil: 'domcontentloaded' })
    await classe.waitForSelector('.projection-scene-diapo .diapo', { timeout: 40000 })
    await classe.getByRole('button', { name: 'Continuer sans' }).click()
    await pause(prof, 1500)
    verifier((await bulle(prof).count()) === 1, 'Deux écrans : la visite s’ouvre sur l’écran du professeur')
    verifier((await bulle(classe).count()) === 0, 'Deux écrans : jamais de visite à l’écran de la classe')
    await prof.screenshot({ path: join(CAPTURES, '06-visite-prof-sombre.png') })
    const titresProf = []
    for (let i = 0; i < 5 && (await bulle(prof).count()); i++) {
      titresProf.push((await bulle(prof).locator('.pv-titre').innerText()).trim())
      await bulle(prof).getByRole('button', { name: /Suivant|C’est parti/ }).click()
      await pause(prof, 300)
    }
    verifier(titresProf.length === 5 && titresProf[3] === 'Deux écrans', `Deux écrans : cinq bulles chez le professeur (${titresProf.join(' · ')})`)
    verifier((await classe.locator('[data-aide-projection]').count()) === 0, 'Écran de la classe : pas de bouton « ? »')
    verifier((await prof.locator('.prof-tete [data-aide-projection]').count()) === 1, 'Vue du professeur : bouton « ? » en haut')

    // Planche ouverte chez le professeur : rien chez la classe, rien sur le canal.
    const n0 = await prof.evaluate(() => window.__bc.length)
    await prof.locator('.prof-tete [data-aide-projection]').click()
    await pause(prof, 600)
    verifier((await planche(prof).count()) === 1, 'Deux écrans : la planche s’ouvre chez le professeur')
    verifier((await planche(classe).count()) === 0, 'Deux écrans : la planche n’est pas à l’écran de la classe')
    verifier((await planche(prof).innerText()).includes('Deux écrans : seul votre écran montre cette planche'), 'Planche (professeur) : « la classe ne la voit pas »')
    verifier(await dansFenetre(prof, '.pl'), 'Planche (professeur) : dans la fenêtre')
    await prof.screenshot({ path: join(CAPTURES, '07-planche-prof-deux-ecrans-sombre.png') })
    await classe.screenshot({ path: join(CAPTURES, '08-classe-pendant-planche.png') })
    await touche(prof, 'Escape')
    verifier((await planche(prof).count()) === 0, 'Deux écrans : Échap ferme la planche du professeur')
    const msgs = await prof.evaluate((n) => window.__bc.slice(n), n0)
    verifier(msgs.every((m) => !/planche|aide|visite|raccourci/i.test(m)), `Canal des deux écrans : rien de la planche (${msgs.length} message(s) pendant ouverture et fermeture)`)
    verifier(msgs.length === 0, `Canal des deux écrans : aucun message envoyé en ouvrant / fermant la planche (${msgs.length})`)
    // « ? » tapé dans la fenêtre de la classe : rien, nulle part.
    await classe.bringToFront()
    await touche(classe, '?')
    verifier((await planche(classe).count()) === 0 && (await planche(prof).count()) === 0, 'Écran de la classe : « ? » n’ouvre rien (ni là, ni chez le professeur)')
    await prof.bringToFront()

    // Rétablir, du professeur vers la classe.
    const e0 = await encre(classe)
    await touche(prof, 's')
    await glisser(prof, [200, 120], [600, 160], { scene: '.prof-scene' })
    await pause(prof, 500)
    const e1 = await encre(classe)
    verifier(e1 > e0, 'Deux écrans : le trait du professeur arrive au tableau')
    await touche(prof, 'Control+z')
    await pause(prof, 400)
    verifier((await encre(classe)) === e0, 'Deux écrans : Ctrl+Z du professeur, le tableau suit')
    await touche(prof, 'Control+y')
    await pause(prof, 400)
    verifier((await encre(classe)) === e1, 'Deux écrans : Ctrl+Y du professeur, le trait revient au tableau')
    await touche(prof, 's')
    // … et de la classe vers le professeur.
    await classe.bringToFront()
    const f0 = await encre(prof, '.prof-scene')
    await touche(classe, 's')
    await glisser(classe, [200, 300], [600, 340])
    await pause(classe, 500)
    const f1 = await encre(prof, '.prof-scene')
    verifier(f1 > f0, 'Deux écrans (sens inverse) : un trait écrit au tableau arrive chez le professeur')
    await touche(classe, 'Control+z')
    await pause(classe, 400)
    verifier((await encre(prof, '.prof-scene')) === f0, 'Deux écrans (sens inverse) : Ctrl+Z au tableau, le professeur suit')
    await touche(classe, 'Control+Shift+z')
    await pause(classe, 400)
    verifier((await encre(prof, '.prof-scene')) === f1, 'Deux écrans (sens inverse) : Ctrl+Maj+Z au tableau, le professeur suit')
    verifier(await largeurOk(prof), 'Vue du professeur : pas plus large que l’écran')
    // Le bouton « ? » ne fait pas passer les boutons de l'en-tête sur une ligne de plus (« Quitter » sur la même ligne).
    const lignes = await prof.locator('.prof-actions > *').evaluateAll((els) => new Set(els.map((e) => Math.round(e.getBoundingClientRect().top))).size)
    verifier(lignes === 1, `Vue du professeur : boutons de l'en-tête sur une ligne à 1 280 px (${lignes})`)
    verifier(erreurs.length === 0, `Deux écrans : 0 erreur console (${erreurs.slice(0, 3).join(' | ')})`)
  } finally {
    toutesErreurs.push(...erreurs)
    await ctx.close()
  }
}

// ---------- iPhone 13 (un écran, au doigt) ----------
{
  const ctx = await browser.newContext({ ...devices['iPhone 13'], locale: 'fr-BE', timezoneId: 'Europe/Brussels' })
  await ctx.addInitScript(`window.__MB_DONNEES__ = ${JSON.stringify(donnees())}; window.__MB_OPTIONS__ = {};`)
  await ctx.addInitScript({ path: join(ICI, '..', 'verif-espace', 'faux-supabase.js') })
  const erreurs = []
  const page = await ctx.newPage()
  page.on('console', (m) => m.type() === 'error' && !/favicon|ERR_INVALID_URL|Failed to load resource|fonts\.g/.test(m.text()) && erreurs.push(m.text()))
  page.on('pageerror', (e) => erreurs.push(String(e)))
  try {
    await projeter(page, CH4)
    await pause(page, 1300)
    verifier((await bulle(page).count()) === 1, 'iPhone : visite à la première projection')
    verifier(await dansFenetre(page, '.pv-bulle'), 'iPhone : bulle dans l’écran')
    await page.screenshot({ path: join(CAPTURES, '09-iphone-visite.png') })
    await bulle(page).getByRole('button', { name: 'Passer' }).tap()
    await pause(page)
    verifier((await bulle(page).count()) === 0, 'iPhone : « Passer » au doigt')
    await page.touchscreen.tap(200, 300)
    await pause(page)
    const bouton = page.locator('.projection-barre [data-aide-projection]')
    await bouton.scrollIntoViewIfNeeded()
    const bb = await bouton.boundingBox()
    verifier(bb && bb.width >= 44 && bb.height >= 44, `iPhone : bouton « ? » ≥ 44 px (${bb && Math.round(bb.width)} × ${bb && Math.round(bb.height)})`)
    await bouton.tap()
    await pause(page, 400)
    verifier((await planche(page).count()) === 1, 'iPhone : le bouton « ? » ouvre la planche au doigt')
    verifier(await dansFenetre(page, '.pl'), 'iPhone : planche dans l’écran (elle défile seule)')
    verifier(await largeurOk(page), 'iPhone : aucune page plus large que l’écran')
    const debordePlanche = await planche(page).evaluate((e) => e.scrollWidth <= e.clientWidth + 1)
    verifier(debordePlanche, 'iPhone : rien ne déborde à l’horizontale dans la planche')
    await page.screenshot({ path: join(CAPTURES, '10-iphone-planche.png') })
    await planche(page).getByRole('button', { name: 'Fermer les raccourcis' }).tap()
    await pause(page)
    verifier((await planche(page).count()) === 0, 'iPhone : × ferme la planche')
    verifier(erreurs.length === 0, `iPhone : 0 erreur console (${erreurs.slice(0, 3).join(' | ')})`)
  } finally {
    toutesErreurs.push(...erreurs)
    await ctx.close()
  }
}

await browser.close()
srv.close()
const echecs = bilan()
console.log(`Erreurs console (total) : ${toutesErreurs.length}`)
process.exit(echecs ? 1 : 0)
