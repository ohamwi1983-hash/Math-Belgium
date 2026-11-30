/*
 * Vérification Playwright de la planche 5 de « projection 2 » (outils des diapos, sans le cache ni la loupe refusés) :
 * texte tapé (T / bouton « Texte » après le stylo, case jamais filtrée, aperçu KaTeX, posé là où l'on touche, déplacé,
 * retaillé, rouvert par double clic / double toucher, couleur, A+, phrase avec gras), formes de la palette du stylo
 * (rectangle, cercle avec Maj, flèche, trait droit ; déplacées, retaillées, retirées, gommées entières), annuler,
 * rechargement, page blanche, export PowerPoint (texte modifiable) / PDF, deux écrans, toucher, outils d'avant intacts.
 * Correctifs P5 (30/11/2026) : colonne compacte du professeur pas plus large qu'avant les formes (« Formes ▸ »), jaune
 * lisible (contraste ≥ 3), « Police : site / manuscrite » (Caveat chargée à la demande, PowerPoint « Caveat »), nouveau
 * texte posé dans la plus grande zone libre (jamais sur le texte de la diapo).
 * Captures en dsf 3. NON importé par l'application.
 * Usage : node scripts/verif-projection/verif-outils-p5.mjs <build> <dossier des captures>
 */
import { mkdir, stat, writeFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { BASE, capture, compteur, contexte, ecran, glisser, lireConserve, navigateur, pluspetiteCible, projeter, serveur } from './commun.mjs'

const [, , BUILD, CAPTURES = 'captures-outils-p5'] = process.argv
if (!BUILD) {
  console.error('Usage : node scripts/verif-projection/verif-outils-p5.mjs <build> <captures>')
  process.exit(1)
}
await mkdir(CAPTURES, { recursive: true })
const { verifier, bilan } = compteur()
const srv = await serveur(BUILD)
const browser = await navigateur()
const CHAPITRE = '/4e/fonction-second-degre/projeter?etapes=etudier'
const CLE = '4e/fonction-second-degre'
const STYLO = '.projection-scene--principale canvas.projection-annotations:not(.projection-annotations--fluo):not(.projection-annotations--courbes)'

/** Pixels « encre » (opaques) d'un carré du canvas du stylo, et combien sont rouges. */
function encre(p, [x, y], cote = 8, sel = STYLO) {
  return p.evaluate(
    ({ x, y, cote, sel }) => {
      const c = document.querySelector(sel)
      const k = c.width / 1280
      const d = c.getContext('2d').getImageData(Math.round((x - cote / 2) * k), Math.round((y - cote / 2) * k), Math.round(cote * k), Math.round(cote * k)).data
      let plein = 0
      let rouge = 0
      for (let i = 0; i < d.length; i += 4) {
        if (d[i + 3] < 120) continue
        plein++
        if (d[i] > 140 && d[i + 1] < 90 && d[i + 2] < 90) rouge++
      }
      return { plein, rouge }
    },
    { x, y, cote, sel },
  )
}
const compteurDiapo = (p) => p.locator('.projection-compteur').first().innerText()
async function elementsConserves(p, genre) {
  await p.waitForTimeout(900)
  const c = await lireConserve(p, CLE)
  return (c?.pages ?? []).flatMap(([, l]) => l).filter((e) => e.genre === genre)
}
/** Boîte (px logiques) d'un élément de la scène. */
function boiteLogique(p, sel) {
  return p.evaluate((sel) => {
    const s = document.querySelector('.projection-scene--principale .projection-scene-cadre').getBoundingClientRect()
    const e = document.querySelector(sel)
    if (!e) return null
    const r = e.getBoundingClientRect()
    const k = s.width / 1280
    return { x: (r.left - s.left) / k, y: (r.top - s.top) / k, w: r.width / k, h: r.height / k }
  }, sel)
}
async function reveiller(p) {
  await p.mouse.move(640, 300)
  await p.mouse.move(650, 310)
  await p.waitForTimeout(150)
}
/** Boîtes (px logiques) des lignes de texte et des formules de la diapo principale (Range, comme `ancreLibre`). */
function boitesTexteDiapo(p, figures = true) {
  return p.evaluate((figures) => {
    const s = document.querySelector('.projection-scene--principale .projection-scene-cadre').getBoundingClientRect()
    const k = s.width / 1280
    const diapo = document.querySelector('.projection-scene--principale .diapo')
    const res = []
    const ajouter = (r) => r.width > 1 && r.height > 1 && res.push({ x: (r.left - s.left) / k, y: (r.top - s.top) / k, w: r.width / k, h: r.height / k })
    const parcours = document.createTreeWalker(diapo, NodeFilter.SHOW_TEXT)
    const plage = document.createRange()
    for (let n = parcours.nextNode(); n; n = parcours.nextNode()) {
      if (!n.textContent.trim()) continue
      plage.selectNodeContents(n)
      for (const r of plage.getClientRects()) ajouter(r)
    }
    diapo.querySelectorAll(figures ? '.katex, img, svg' : '.katex').forEach((e) => ajouter(e.getBoundingClientRect()))
    return res.filter((b) => b.x < 1280 && b.y < 720 && b.x + b.w > 0 && b.y + b.h > 0)
  }, figures)
}
const chevauche = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h
/** Fichiers de la police manuscrite (Caveat) demandés par la page. */
const fichiersCaveat = (p) => p.evaluate(() => performance.getEntriesByType('resource').map((e) => e.name).filter((n) => /caveat/i.test(n)))
/** Rapport de contraste WCAG (couleurs « rgb(…) » ou « #rrggbb »). */
function contrasteWcag(a, b) {
  const rgb = (c) => (c.startsWith('#') ? [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) : c.match(/\d+(\.\d+)?/g).slice(0, 3).map(Number))
  const lum = (c) => {
    const [r, g, bl] = rgb(c).map((v) => v / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl
  }
  const [x, y] = [lum(a), lum(b)]
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
}
/** Largeur (px CSS) de la colonne compacte de la vue du professeur au commit bfa2cb0 (avant les formes), mesurée le
 * 30/11/2026 avec la même vue (1 280 × 720, « 4e/fonction-second-degre », pastille ouverte) : 352 px, compacte. */
const LARGEUR_COLONNE_AVANT_FORMES = 352

async function prendreForme(p, nom) {
  if ((await p.locator('.projection-colonne').count()) === 0) await p.locator('.projection-pastille').click()
  await p.getByRole('button', { name: nom, exact: true }).click()
  await p.waitForTimeout(150)
}

const { ctx, page, erreurs } = await contexte(browser, { dsf: 3 })
try {
  await projeter(page, CHAPITRE)
  await page.keyboard.press('ArrowRight')
  await page.waitForTimeout(500)
  const depart = await compteurDiapo(page)

  // ---------- rangement : « Texte » juste après le stylo ----------
  const noms = await page.locator('.projection-barre > button').evaluateAll((b) => b.map((x) => x.getAttribute('aria-label')))
  const iStylo = noms.indexOf("Stylo d'annotation")
  verifier(iStylo >= 0 && noms[iStylo + 1] === 'Texte ou formule', `Bouton « Texte ou formule » juste après le stylo (${noms.slice(iStylo, iStylo + 3).join(' · ')})`)
  verifier((await page.getByRole('button', { name: /Poser/ }).count()) === 0 && (await page.getByText(/^Cache$|^Loupe$/).count()) === 0, 'Pas de menu « Poser », ni cache ni loupe')

  // ---------- texte tapé : T, saisie au clavier sans cliquer ----------
  await page.keyboard.press('t')
  await page.waitForTimeout(300)
  verifier((await page.locator('.posee-editeur').count()) === 1, 'T ouvre l’éditeur du texte')
  verifier(await page.locator('.posee-champ').evaluate((e) => e === document.activeElement && e.type === 'text' && !e.hasAttribute('inputmode')), 'Case en focus, type="text", pas d’inputmode')
  await page.keyboard.type('f(x) = (x-1)^2 - 4')
  await page.waitForTimeout(200)
  verifier((await page.locator('.posee-champ').inputValue()) === 'f(x) = (x-1)^2 - 4', 'Saisie gardée telle quelle (rien filtré)')
  verifier((await page.locator('.posee-apercu-case .katex').count()) === 1 && (await page.locator('.posee-texte.apercu .katex').count()) === 1, 'Aperçu KaTeX dans la case et sur la diapo (pointillé)')
  verifier((await pluspetiteCible(page, '.posee-editeur button, .posee-champ')) >= 44, `Cibles de l’éditeur ≥ 44 px (${await pluspetiteCible(page, '.posee-editeur button, .posee-champ')})`)
  {
    const g = await boiteLogique(page, '.posee-texte.apercu')
    const prises = (await boitesTexteDiapo(page)).filter((b) => chevauche(b, g))
    verifier(g && prises.length === 0, `Texte posé d’office dans une zone libre : aucun texte de la diapo dessous (${g && [g.x, g.y, g.w, g.h].map(Math.round).join(',')} ; ${prises.length} chevauchement(s))`)
  }
  verifier((await fichiersCaveat(page)).length === 0 && (await page.getByRole('radio', { name: 'site', exact: true }).getAttribute('aria-checked')) === 'true', 'Police : « site » d’office, police manuscrite PAS téléchargée')
  // Toucher la diapo : le texte sera posé là ; pas de diapo suivante.
  const [ax, ay] = await ecran(page, [700, 560])
  await page.mouse.click(ax, ay)
  await page.waitForTimeout(250)
  const ghost = await boiteLogique(page, '.posee-texte.apercu')
  verifier(ghost && Math.abs(ghost.x - 700) < 2, `L’aperçu suit le toucher (x = ${ghost?.x.toFixed(1)})`)
  verifier((await compteurDiapo(page)) === depart, 'Toucher pendant la saisie : pas de diapo suivante')
  await capture(page, CAPTURES, '1-editeur-texte')
  await page.keyboard.press('Enter')
  await page.waitForTimeout(400)
  verifier((await page.locator('.posee-editeur').count()) === 0 && (await page.locator('.posee-texte:not(.apercu) .katex').count()) === 1, 'Entrée : formule posée, éditeur fermé')
  const tex = await page.locator('.posee-texte:not(.apercu)').first().getAttribute('data-tex')
  verifier(tex.includes('(x-1)^2 - 4'), `Rendu KaTeX de la saisie (${tex})`)
  verifier((await page.locator('.posee-texte.choisi').count()) === 1 && (await page.locator('.posee-poignee').count()) === 1, 'Texte posé choisi (pointillé, poignée)')
  verifier((await pluspetiteCible(page, '.posee-poignee, .posee-barre .objet-bouton')) >= 44, 'Poignée et petite barre ≥ 44 px')
  await capture(page, CAPTURES, '2-texte-pose')

  // Déplacer, retailler.
  const b0 = await boiteLogique(page, '.posee-texte.choisi')
  await glisser(page, [b0.x + 30, b0.y + b0.h / 2], [b0.x - 270, b0.y + b0.h / 2 - 40])
  const b1 = await boiteLogique(page, '.posee-texte.choisi')
  verifier(Math.abs(b1.x - (b0.x - 300)) < 3 && Math.abs(b1.y - (b0.y - 40)) < 3, `Texte déplacé (${b0.x.toFixed(0)} → ${b1.x.toFixed(0)})`)
  const taille0 = await page.locator('.posee-texte.choisi').evaluate((e) => parseFloat(e.style.fontSize))
  const poignee = await boiteLogique(page, '.posee-poignee')
  await glisser(page, [poignee.x + poignee.w / 2, poignee.y + poignee.h / 2], [poignee.x + poignee.w / 2 + 120, poignee.y + poignee.h / 2 + 30])
  const taille1 = await page.locator('.posee-texte.choisi').evaluate((e) => parseFloat(e.style.fontSize))
  verifier(taille1 > taille0 * 1.2, `Texte retaillé par sa poignée (${taille0} → ${taille1} px)`)
  await page.keyboard.press('Control+z')
  await page.waitForTimeout(250)
  verifier((await page.locator('.posee-texte:not(.apercu)').first().evaluate((e) => parseFloat(e.style.fontSize))) === taille0, 'Ctrl+Z : taille d’avant')
  await page.keyboard.press('Escape')
  await page.waitForTimeout(200)
  verifier((await page.locator('.posee-texte.choisi').count()) === 0 && (await page.locator('.projection-ensemble').count()) === 0, 'Échap : plus rien de choisi (pas de vue d’ensemble)')

  // Deuxième texte : une phrase avec gras et virgule (bouton « Texte », bascule « Formule » retirée).
  await reveiller(page)
  await page.getByRole('button', { name: 'Texte ou formule' }).click()
  await page.waitForTimeout(250)
  const formuleActive = await page.locator('.posee-formule').getAttribute('aria-pressed')
  if (formuleActive === 'true') await page.locator('.posee-formule').click()
  await page.locator('.posee-champ').fill('forme **canonique** : $x=2,5$ et plus')
  await page.locator('.posee-champ').fill('forme **canonique** − 2,5')
  await page.getByRole('radio', { name: 'manuscrite', exact: true }).click()
  await page.waitForTimeout(600)
  verifier((await fichiersCaveat(page)).length >= 1, `« manuscrite » : police chargée à ce moment-là (${(await fichiersCaveat(page)).map((n) => n.split('/').pop()).join(', ')})`)
  await capture(page, CAPTURES, '1b-police-manuscrite')
  await page.getByRole('button', { name: 'Poser', exact: true }).click()
  await page.waitForTimeout(400)
  const phrase = page.locator('.posee-texte:not(.apercu)').nth(1)
  {
    const police = await phrase.evaluate((e) => [getComputedStyle(e).fontFamily, document.fonts.check(`500 40px Caveat`), getComputedStyle(e.querySelector('strong, b')).fontFamily])
    verifier(/^"?Caveat/.test(police[0]) && police[1], `Phrase en police manuscrite appliquée et chargée (${police[0]} ; prête : ${police[1]})`)
  }
  verifier((await phrase.locator('strong, b').count()) === 1 && (await phrase.locator('.katex').count()) === 0, 'Phrase posée : gras rendu, pas de KaTeX')
  verifier((await phrase.innerText()).includes('2,5') && (await phrase.innerText()).includes('−'), `Phrase : virgule décimale et « − » gardés (${await phrase.innerText()})`)

  // Double clic sur la formule : rouverte, couleur rouge, A+.
  await page.keyboard.press('Escape')
  const f0 = await boiteLogique(page, '.posee-texte:not(.apercu)')
  const [dx, dy] = await ecran(page, [f0.x + 20, f0.y + f0.h / 2])
  await page.mouse.dblclick(dx, dy)
  await page.waitForTimeout(350)
  verifier((await page.locator('.posee-editeur').count()) === 1 && (await page.locator('.posee-champ').inputValue()) === 'f(x) = (x-1)^2 - 4', 'Double clic : texte rouvert avec sa saisie')
  await page.getByRole('radio', { name: 'Rouge' }).click()
  await page.getByRole('button', { name: /Taille suivante/ }).click()
  await page.getByRole('button', { name: 'Valider' }).click()
  await page.waitForTimeout(350)
  const style = await page.locator('.posee-texte:not(.apercu)').first().evaluate((e) => [getComputedStyle(e).color, parseFloat(e.style.fontSize)])
  verifier(style[0] === 'rgb(178, 58, 58)' && style[1] === 56, `Couleur rouge, taille suivante (${style.join(' · ')})`)
  await page.keyboard.press('Escape')
  await page.keyboard.press('Control+z')
  await page.waitForTimeout(250)
  const style2 = await page.locator('.posee-texte:not(.apercu)').first().evaluate((e) => [getComputedStyle(e).color, parseFloat(e.style.fontSize)])
  verifier(style2[0] === 'rgb(29, 82, 168)' && style2[1] === 40, `Ctrl+Z : modification défaite (${style2.join(' · ')})`)
  verifier((await compteurDiapo(page)) === depart, 'Toujours sur la même diapo')

  // ---------- formes ----------
  await page.keyboard.press('s')
  await page.locator('.projection-pastille').click()
  await page.waitForTimeout(200)
  const groupes = await page.locator('.projection-colonne .colonne-groupe').evaluateAll((g) => g.map((x) => x.querySelector('.colonne-nom')?.textContent?.trim()))
  verifier(groupes[groupes.length - 1] === 'Formes', `Formes à la fin de la palette du stylo (${groupes.join(' · ')})`)
  verifier((await pluspetiteCible(page, '.colonne-formes button')) >= 44, 'Boutons des formes ≥ 44 px')
  await page.getByRole('button', { name: 'Stylo rouge', exact: true }).click()
  await prendreForme(page, 'Rectangle')
  {
    const jaune = page.getByRole('button', { name: 'Stylo jaune', exact: true })
    const [c, fond] = await jaune.evaluate((b) => [getComputedStyle(b).getPropertyValue('--c').trim(), getComputedStyle(document.querySelector('.projection-scene--principale .diapo')).backgroundColor])
    const k = contrasteWcag(c, fond)
    verifier((await jaune.count()) === 1 && k >= 3 && contrasteWcag(c, '#ffffff') >= 3, `Jaune dans la palette des formes, nom « jaune », contraste ${k.toFixed(2)} sur la diapo (${fond}), ${contrasteWcag(c, '#ffffff').toFixed(2)} sur la page blanche`)
    await jaune.click()
    await page.waitForTimeout(100)
    verifier(/Rectangle jaune/.test(await page.locator('.projection-pastille').getAttribute('aria-label')), 'Jaune choisi : la forme reste en main (pastille « Rectangle jaune »)')
    await capture(page, CAPTURES, '3-palette-formes')
    await page.getByRole('button', { name: 'Stylo rouge', exact: true }).click()
  }
  await glisser(page, [300, 300], [500, 400])
  verifier((await page.locator('.projection-colonne').count()) === 0, 'Palette repliée au premier glisser')
  const bord = await encre(page, [300, 350])
  const dedans = await encre(page, [400, 350])
  verifier(bord.rouge > 20 && dedans.plein === 0, `Rectangle rouge posé (bord ${bord.rouge}, intérieur ${dedans.plein})`)
  await prendreForme(page, 'Ellipse')
  const [ex0, ey0] = await ecran(page, [620, 260])
  const [ex1, ey1] = await ecran(page, [760, 330])
  await page.keyboard.down('Shift')
  await page.mouse.move(ex0, ey0)
  await page.mouse.down()
  await page.mouse.move(ex1, ey1, { steps: 10 })
  await page.mouse.up()
  await page.keyboard.up('Shift')
  await page.waitForTimeout(200)
  await prendreForme(page, 'Flèche')
  await glisser(page, [860, 520], [1040, 420])
  await prendreForme(page, 'Trait droit')
  await glisser(page, [860, 600], [1100, 600])
  let formes = await elementsConserves(page, 'forme')
  const cercle = formes.find((f) => f.forme === 'ellipse')
  verifier(formes.length === 4 && cercle && Math.abs(Math.abs(cercle.x1 - cercle.x0) - Math.abs(cercle.y1 - cercle.y0)) < 0.2, `Quatre formes ; Maj : cercle (${formes.map((f) => f.forme).join(', ')})`)
  verifier((await encre(page, [1040, 420], 10)).rouge > 10, 'Pointe de la flèche peinte')
  // Le stylo marche toujours.
  await page.locator('.projection-pastille').click()
  await page.getByRole('button', { name: 'Stylo bleu', exact: true }).click()
  await page.getByRole('button', { name: 'Trait libre', exact: true }).click()
  await glisser(page, [200, 660], [260, 680])
  verifier((await encre(page, [230, 670], 12)).plein > 10, 'Stylo : trait libre après les formes')
  // Gomme : la flèche part entière ; Ctrl+Z la remet.
  await page.locator('.projection-pastille').click()
  await page.getByRole('button', { name: 'Gomme', exact: true }).click()
  await glisser(page, [940, 440], [960, 500])
  formes = await elementsConserves(page, 'forme')
  verifier(formes.length === 3 && !formes.some((f) => f.forme === 'fleche') && (await encre(page, [1040, 420], 10)).plein === 0, 'Gomme : flèche retirée entière (pointe comprise)')
  await page.keyboard.press('Control+z')
  formes = await elementsConserves(page, 'forme')
  verifier(formes.some((f) => f.forme === 'fleche'), 'Ctrl+Z : la flèche revient')
  await capture(page, CAPTURES, '4-formes')
  for (let i = 0; i < 3 && (await page.locator('.projection-pastille').count()); i++) await page.keyboard.press('Escape')
  verifier((await page.locator('.projection-pastille').count()) === 0, 'Échap : outil rangé')

  // Choisir le rectangle par son bord, le retailler, le déplacer, le retirer, Ctrl+Z.
  await page.waitForTimeout(150)
  const [rx, ry] = await ecran(page, [300, 350])
  await page.mouse.click(rx, ry)
  await page.waitForTimeout(250)
  verifier((await page.locator('.posee-cadre').count()) === 1 && (await page.locator('.posee-poignee').count()) === 4 && (await compteurDiapo(page)) === depart, 'Rectangle choisi par son bord : cadre, quatre poignées, pas de diapo suivante')
  await capture(page, CAPTURES, '5-forme-choisie')
  const se = await boiteLogique(page, '.posee-poignee[data-poignee="se"]')
  await glisser(page, [se.x + se.w / 2, se.y + se.h / 2], [se.x + se.w / 2 + 60, se.y + se.h / 2 + 40])
  formes = await elementsConserves(page, 'forme')
  let rect = formes.find((f) => f.forme === 'rectangle')
  verifier(Math.max(rect.x0, rect.x1) === 560 && Math.max(rect.y0, rect.y1) === 440 && Math.min(rect.x0, rect.x1) === 300, `Rectangle retaillé, coin opposé fixe (${rect.x0},${rect.y0} → ${rect.x1},${rect.y1})`)
  await glisser(page, [300, 380], [340, 380])
  formes = await elementsConserves(page, 'forme')
  rect = formes.find((f) => f.forme === 'rectangle')
  verifier(Math.min(rect.x0, rect.x1) === 340, 'Rectangle déplacé en glissant son bord')
  await page.keyboard.press('Delete')
  formes = await elementsConserves(page, 'forme')
  verifier(!formes.some((f) => f.forme === 'rectangle'), 'Suppr : rectangle retiré')
  await page.keyboard.press('Control+z')
  formes = await elementsConserves(page, 'forme')
  verifier(formes.some((f) => f.forme === 'rectangle'), 'Ctrl+Z : rectangle remis')
  // Toucher ailleurs pendant une sélection : désélectionne, pas de diapo suivante.
  const [rx2, ry2] = await ecran(page, [340, 380])
  await page.mouse.click(rx2, ry2)
  await page.waitForTimeout(200)
  const [vx, vy] = await ecran(page, [640, 470])
  await page.mouse.click(vx, vy)
  await page.waitForTimeout(250)
  verifier((await page.locator('.posee-cadre').count()) === 0 && (await compteurDiapo(page)) === depart, 'Toucher ailleurs : plus de sélection, même diapo')

  // ---------- rechargement ----------
  await page.waitForTimeout(800)
  await page.reload({ waitUntil: 'domcontentloaded' })
  await page.waitForSelector('.projection-scene-diapo .diapo', { timeout: 40000 })
  await page.waitForTimeout(1200)
  if ((await compteurDiapo(page)) !== depart) {
    await page.keyboard.press('ArrowRight')
    await page.waitForTimeout(500)
  }
  verifier((await page.locator('.posee-texte').count()) === 2 && (await encre(page, [1040, 420], 10)).rouge > 10, 'Rechargement : textes et formes revenus')

  // ---------- page blanche : texte et forme ----------
  await page.keyboard.press('b')
  await page.waitForTimeout(500)
  await page.keyboard.press('t')
  await page.keyboard.type('x^2 + 2,5')
  await page.keyboard.press('Enter')
  await page.waitForTimeout(300)
  verifier((await page.locator('.posee-texte .katex').count()) === 1, 'Page blanche : formule posée (celles de la diapo restent à la diapo)')
  const texBlanc = await page.locator('.posee-texte').first().getAttribute('data-tex')
  verifier(texBlanc.includes('2{,}5'), `Virgule décimale sans espace en formule (${texBlanc})`)
  await page.keyboard.press('Escape')
  await page.keyboard.press('s')
  await prendreForme(page, 'Rectangle')
  await glisser(page, [400, 300], [600, 420])
  verifier((await encre(page, [400, 360])).plein > 10, 'Page blanche : rectangle posé')
  await capture(page, CAPTURES, '6-page-blanche')
  await page.keyboard.press('Escape')
  await page.keyboard.press('b')
  await page.waitForTimeout(400)

  // ---------- export ----------
  await reveiller(page)
  await page.getByRole('button', { name: 'Télécharger le PowerPoint ou le PDF annoté' }).click()
  for (const [nom, ext] of [
    [/PowerPoint/, 'pptx'],
    [/PDF/, 'pdf'],
  ]) {
    const attente = page.waitForEvent('download', { timeout: 180000 })
    await page.locator('.projection-palette--export button', { hasText: nom }).first().click()
    const tel = await attente
    const chemin = join(CAPTURES, `export.${ext}`)
    await tel.saveAs(chemin)
    verifier((await stat(chemin)).size > 20000, `Export ${ext} téléchargé (${tel.suggestedFilename()})`)
    if (ext === 'pptx') {
      const liste = execFileSync('unzip', ['-Z1', chemin]).toString().split('\n').filter((l) => /^ppt\/slides\/slide\d+\.xml$/.test(l))
      const xml = liste.map((l) => execFileSync('unzip', ['-p', chemin, l]).toString()).join('\n')
      verifier(/<a:t>canonique<\/a:t>/.test(xml) && /b="1"[^>]*>(?:(?!<\/a:r>).)*<a:t>canonique/s.test(xml), 'PowerPoint : la phrase est une zone de texte modifiable (gras compris)')
      verifier(!xml.includes('(x-1)^2'), 'PowerPoint : la formule est dans l’image (pas de texte LaTeX brut)')
      verifier(/typeface="Caveat"(?:(?!<\/a:r>).)*<a:t>canonique/s.test(xml), 'PowerPoint : la phrase manuscrite nomme la police « Caveat »')
    } else {
      const txt = execFileSync('pdftotext', [chemin, '-']).toString()
      verifier(txt.includes('canonique'), 'PDF : la phrase reste cherchable (texte invisible)')
      execFileSync('pdftoppm', ['-png', '-r', '150', '-f', '2', '-l', '2', chemin, join(CAPTURES, 'export-pdf')])
    }
    await page.waitForTimeout(800)
  }
} catch (e) {
  console.error(e)
  verifier(false, `Exception : ${e.message}`)
  await page.screenshot({ path: join(CAPTURES, 'erreur.png') }).catch(() => {})
}
verifier(erreurs.length === 0, `0 erreur console (${erreurs.slice(0, 5).join(' | ')})`)
await writeFile(join(CAPTURES, 'erreurs-console.txt'), erreurs.join('\n'))
await ctx.close()

// ---------- toucher : double toucher rouvre le texte ----------
const t = await contexte(browser, { toucher: true, dsf: 3 })
try {
  await projeter(t.page, CHAPITRE)
  await t.page.keyboard.press('t')
  await t.page.locator('.posee-champ').fill('y = 2x')
  await t.page.getByRole('button', { name: 'Poser', exact: true }).click()
  await t.page.waitForTimeout(300)
  await t.page.keyboard.press('Escape')
  const b = await t.page.locator('.posee-texte').first().boundingBox()
  await t.page.touchscreen.tap(b.x + 10, b.y + b.height / 2)
  await t.page.waitForTimeout(120)
  await t.page.touchscreen.tap(b.x + 10, b.y + b.height / 2)
  await t.page.waitForTimeout(350)
  verifier((await t.page.locator('.posee-editeur').count()) === 1, 'Toucher : deux touchers rouvrent le texte')
} catch (e) {
  verifier(false, `Exception toucher : ${e.message}`)
}
verifier(t.erreurs.length === 0, `Toucher : 0 erreur console (${t.erreurs.slice(0, 3).join(' | ')})`)
await t.ctx.close()

// ---------- place d'un nouveau texte sur une diapo chargée (correctif P5) ----------
const z = await contexte(browser, { dsf: 3 })
try {
  await projeter(z.page, CHAPITRE)
  // Deux diapos chargées parmi les premières : la plus remplie de TEXTE, et la plus remplie tout compris (figure).
  const releve = []
  for (let i = 0; i < 10; i++) {
    const aire = (l) => l.reduce((s, b) => s + b.w * b.h, 0)
    releve.push({ n: await compteurDiapo(z.page), texte: aire(await boitesTexteDiapo(z.page, false)), tout: aire(await boitesTexteDiapo(z.page)) })
    await z.page.keyboard.press('ArrowRight')
    await z.page.waitForTimeout(250)
  }
  const parTexte = releve.reduce((m, r) => (r.texte > m.texte ? r : m))
  const parTout = releve.reduce((m, r) => (r.tout > m.tout ? r : m))
  for (const [cas, cible] of [['texte', parTexte], ['figure', parTout]]) {
    const numero = (c) => parseInt(c, 10)
    for (let i = 0; i < 20 && (await compteurDiapo(z.page)) !== cible.n; i++) {
      await z.page.keyboard.press(numero(await compteurDiapo(z.page)) > numero(cible.n) ? 'ArrowLeft' : 'ArrowRight')
      await z.page.waitForTimeout(200)
    }
    await z.page.waitForTimeout(400)
    const texteDiapo = await boitesTexteDiapo(z.page)
    // L'ancienne place (en bas à gauche, 120 ; 560) tombait-elle sur le texte de cette diapo ?
    const ancienne = texteDiapo.some((b) => chevauche(b, { x: 120, y: 560, w: 300, h: 50 }))
    const poses = []
    for (const saisie of ['f(x) = a(x-p)^2 + q', 'y_S = f(x_S)']) {
      await z.page.keyboard.press('t')
      await z.page.waitForTimeout(250)
      await z.page.keyboard.type(saisie)
      await z.page.waitForTimeout(250)
      const g = await boiteLogique(z.page, '.posee-texte.apercu')
      const sur = texteDiapo.filter((b) => chevauche(b, g)).length
      const surPose = poses.filter((b) => chevauche(b, g)).length
      const entier = g && g.x >= 0 && g.y >= 0 && g.x + g.w <= 1280 && g.y + g.h <= 720
      verifier(g && sur === 0 && surPose === 0 && entier, `Diapo chargée (${cas}, ${cible.n.replace(/\s+/g, '')}, ${texteDiapo.length} boîtes${ancienne ? ', ancienne place occupée' : ''}) : « ${saisie} » posé d’office hors du texte de la diapo et des textes déjà posés, entier sur la scène (${g && [g.x, g.y, g.w, g.h].map(Math.round).join(',')})`)
      await z.page.keyboard.press('Enter')
      await z.page.waitForTimeout(300)
      poses.push(await boiteLogique(z.page, '.posee-texte.choisi'))
      await z.page.keyboard.press('Escape')
    }
    await capture(z.page, CAPTURES, `9-zone-libre-${cas}`)
  }
  verifier((await fichiersCaveat(z.page)).length === 0, 'Sans le choix « manuscrite » : fichier de la police jamais chargé')
} catch (e) {
  verifier(false, `Exception zone libre : ${e.message}`)
}
verifier(z.erreurs.length === 0, `Zone libre : 0 erreur console (${z.erreurs.slice(0, 3).join(' | ')})`)
await z.ctx.close()

// ---------- deux écrans : la classe ne voit que ce qui est posé ----------
const d = await contexte(browser, { dsf: 3 })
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
  await prof.locator('.prof-stylo').getByRole('button', { name: 'Texte ou formule' }).click()
  await prof.locator('.posee-champ').fill('\\dfrac{-b}{2a}')
  await prof.waitForTimeout(300)
  verifier((await pluspetiteCible(prof, '.posee-editeur button, .posee-champ')) >= 44, `Vue du professeur : cibles de l’éditeur ≥ 44 px réels (${await pluspetiteCible(prof, '.posee-editeur button, .posee-champ')})`)
  verifier((await classe.locator('.posee-editeur, .posee-texte').count()) === 0, 'Pendant la saisie : rien au tableau')
  await capture(prof, CAPTURES, '7-deux-ecrans-prof-saisie')
  await prof.locator('.posee-champ').press('Enter')
  await prof.waitForTimeout(600)
  verifier((await classe.locator('.posee-texte .katex').count()) === 1 && (await classe.locator('.posee-cadre').count()) === 0, 'Texte posé reçu au tableau (sans la sélection du professeur)')
  await prof.keyboard.press('Escape')
  await prof.keyboard.press('s')
  await prof.locator('.prof-scene-zone .projection-pastille').click()
  await prof.waitForTimeout(300)
  const colonne = prof.locator('.prof-scene-zone .projection-colonne')
  const largeurFermee = (await colonne.boundingBox()).width
  verifier(
    (await colonne.getAttribute('class')).includes('compacte') && largeurFermee <= LARGEUR_COLONNE_AVANT_FORMES + 0.5,
    `Vue du professeur : colonne compacte pas plus large qu’avant les formes (${largeurFermee} ≤ ${LARGEUR_COLONNE_AVANT_FORMES} px)`,
  )
  const replier = prof.getByRole('button', { name: 'Formes', exact: true })
  verifier((await replier.getAttribute('aria-expanded')) === 'false' && (await prof.getByRole('button', { name: 'Ellipse', exact: true }).count()) === 0, 'Colonne compacte : formes repliées sous « Formes ▸ »')
  await replier.click()
  await prof.waitForTimeout(200)
  const largeurOuverte = (await colonne.boundingBox()).width
  verifier(largeurOuverte <= LARGEUR_COLONNE_AVANT_FORMES + 0.5 && (await replier.getAttribute('aria-expanded')) === 'true', `« Formes ▸ » ouvert : même largeur (${largeurOuverte} px)`)
  const sansDefiler = await colonne.evaluate((c) => {
    const r = c.getBoundingClientRect()
    return c.scrollHeight <= c.clientHeight + 1 && [...c.querySelectorAll('.colonne-formes button')].every((b) => b.getBoundingClientRect().bottom <= r.bottom + 0.5)
  })
  verifier(sansDefiler, '« Formes ▸ » ouvert : toutes les formes visibles, sans défilement')
  verifier((await pluspetiteCible(prof, '.prof-scene-zone .projection-colonne button')) >= 44, `Colonne compacte : cibles ≥ 44 px (${await pluspetiteCible(prof, '.prof-scene-zone .projection-colonne button')})`)
  await capture(prof, CAPTURES, '7b-colonne-compacte-formes')
  await prof.getByRole('button', { name: 'Stylo rouge', exact: true }).click()
  await prof.getByRole('button', { name: 'Ellipse', exact: true }).click()
  await glisser(prof, [820, 450], [1100, 600], { scene: '.prof-scene' })
  await prof.waitForTimeout(500)
  verifier((await encre(classe, [1100, 525], 10, 'canvas.projection-annotations:not(.projection-annotations--fluo):not(.projection-annotations--courbes)')).rouge > 5, 'Forme tracée chez le professeur reçue au tableau')
  await capture(classe, CAPTURES, '8-deux-ecrans-classe')
} catch (e) {
  verifier(false, `Exception deux écrans : ${e.message}`)
}
verifier(d.erreurs.length === 0, `Deux écrans : 0 erreur console (${d.erreurs.slice(0, 3).join(' | ')})`)
await d.ctx.close()

await browser.close()
srv.close()
process.exit(bilan() ? 1 : 0)
