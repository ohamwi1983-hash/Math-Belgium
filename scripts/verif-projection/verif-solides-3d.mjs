/*
 * Vérification Playwright du lot 1 des traceurs 3D (11/12/2026) : autres solides du fond « Espace (3D) » (prisme droit,
 * octaèdre, cylindre, cône, sphère — menu, dimensions, rotation, section par plan réglé ou par trois points, nature dite) et
 * cône double des coniques (6e : plan sécant réglé, quatre natures, cas dégénérés, animation, cran aimanté), rechargement,
 * export PowerPoint (notes) / PDF annoté, deux écrans, 0 erreur console. Captures 1 280 × 720, dsf 2. NON importé par
 * l'application.
 * Usage : node scripts/verif-projection/verif-solides-3d.mjs <build> <dossier des captures>
 *   (build : NODE_ENV=development npx vite build --config <copie de vite.config.ts, précache 16 Mio> --mode test --outDir <build>)
 */
import { mkdir, stat, writeFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { BASE, capture, compteur, contexte, glisser, lireConserve, navigateur, projeter, serveur } from './commun.mjs'

const [, , BUILD, CAPTURES = 'captures-solides-3d'] = process.argv
if (!BUILD) {
  console.error('Usage : node scripts/verif-projection/verif-solides-3d.mjs <build> <captures>')
  process.exit(1)
}
await mkdir(CAPTURES, { recursive: true })
const { verifier, bilan } = compteur()
const srv = await serveur(BUILD)
const browser = await navigateur()
const CH4 = '/4e/geometrie-dans-espace/projeter?etapes=section'
const CH6 = '/6e-6h/coniques/projeter?etapes=excentricite'
const CLE6 = '6e-6h/coniques'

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
const roles = (p, prefixe) => p.locator('.espace-svg [data-role]').evaluateAll((els, pre) => els.map((e) => e.getAttribute('data-role')).filter((r) => r.startsWith(pre)), prefixe)
const cachees = (p, prefixe) => p.locator('.espace-svg [data-cache="oui"]').evaluateAll((els, pre) => els.map((e) => e.getAttribute('data-role')).filter((r) => r.startsWith(pre)), prefixe)
const nature = async (p, zone = '') => ((await p.locator(`${zone} .espace-svg [data-role="nature"] .espace-nature-texte`).count()) ? (await p.locator(`${zone} .espace-svg [data-role="nature"] .espace-nature-texte`).first().textContent()).trim() : '')
/** Inclinaison du plan lue dans le détail de la nature (« plan incliné de 72,7° … »). */
const betaLu = async (p, zone = '') => Number(((await p.locator(`${zone} .espace-svg [data-role="nature-detail"]`).first().textContent()) ?? '').match(/incliné de ([\d,]+)°/)?.[1]?.replace(',', '.') ?? NaN)
/** Curseur du plan réglé à une valeur (clavier : Début, puis crans vers la droite). */
async function curseur(p, n, crans, zone = '') {
  const c = p.locator(`${zone} .espace-regle input[type="range"][aria-label^="Valeur de ${n} "]`).first()
  await c.focus()
  await c.press('Home')
  for (let i = 0; i < crans; i++) await c.press('ArrowRight')
  await p.waitForTimeout(250)
}
async function capturer(p, nom) {
  await capture(p, CAPTURES, `${nom}-panneau`)
  await p.locator('.blanc-3d').first().click()
  await p.waitForTimeout(250)
  await p.mouse.move(640, 700)
  await capture(p, CAPTURES, nom)
  await panneau(p)
}
/** Tourne la figure depuis la vue cavalière (la vue est un réglage de la page : sinon les rotations s'additionnent). */
async function tournerDepuisCavaliere(p, de, a) {
  await p.locator('.espace-vue', { hasText: 'cavalière' }).click()
  await p.waitForTimeout(200)
  await glisser(p, de, a)
}
/** Aucune coordonnée NaN dans la scène. */
const sansNaN = (p) => p.evaluate(() => !/NaN/.test(document.querySelector('.espace-svg')?.outerHTML ?? 'NaN'))

// ---------- 4e : autres solides ----------
{
  const { ctx, page, erreurs } = await contexte(browser, { dsf: 2 })
  try {
    await projeter(page, CH4)
    await ouvrirEspace(page)
    await onglet(page, 'Solides')
    const puces = (await page.locator('.espace-puces .espace-puce').allTextContents()).filter(Boolean)
    verifier(puces.join(',') === 'cube,pavé,pyramide,tétraèdre,prisme droit,octaèdre,cylindre,cône,sphère', `Menu des solides (4e) : ${puces.join(', ')} (pas de cône double)`)
    await capture(page, CAPTURES, '0-menu-des-solides')

    // Prisme droit (base triangulaire) : sommets ABC-DEF, 9 arêtes, section réglée à mi-hauteur = triangle équilatéral.
    await puce(page, 'prisme droit').click()
    await page.waitForTimeout(400)
    const aretesP = (await roles(page, 'arete-')).length
    verifier(aretesP === 9, `Prisme droit : 9 arêtes (${aretesP})`)
    verifier((await roles(page, 'sommet-')).sort().join(',') === 'sommet-A,sommet-B,sommet-C,sommet-D,sommet-E,sommet-F', 'Prisme droit : sommets A, B, C, D, E, F')
    verifier((await cachees(page, 'arete-')).length >= 1, 'Prisme droit : arête(s) cachée(s) en pointillé')
    verifier((await page.locator('.espace-dims .espace-dim span').allTextContents()).join(',') === 'côtés de la base,côté,hauteur', 'Prisme : dimensions « côtés de la base, côté, hauteur »')
    // Base hexagonale (6 côtés).
    const champN = page.locator('.espace-dims input').first()
    await champN.fill('7,5')
    await champN.press('Enter')
    await page.waitForTimeout(200)
    verifier((await page.locator('.espace-dims .traceur-erreur').textContent())?.includes('entier de 3 à 8'), 'Prisme : « 7,5 côtés » → message clair (saisie gardée)')
    verifier((await champN.inputValue()) === '7,5', 'Prisme : la saisie illisible reste dans la case')
    await champN.fill('6')
    await champN.press('Enter')
    await page.waitForTimeout(300)
    verifier((await roles(page, 'arete-')).length === 18, `Prisme à base hexagonale : 18 arêtes (${(await roles(page, 'arete-')).length})`)
    await page.getByRole('button', { name: 'plan réglé' }).click()
    await page.waitForTimeout(300)
    await page.getByRole('checkbox', { name: /Nature de la section/ }).check()
    await page.waitForTimeout(300)
    verifier((await nature(page)) === 'section : un hexagone régulier', `Prisme hexagonal, plan réglé à mi-hauteur : « ${await nature(page)} »`)
    verifier((await roles(page, 'plan-section')).length === 1, 'Plan réglé dessiné (translucide)')
    // Plan incliné : la section change.
    await curseur(page, 'β', 25)
    const natInc = await nature(page)
    verifier(natInc !== 'section : un hexagone régulier' && natInc.startsWith('section : '), `Prisme, plan incliné de 25° : « ${natInc} »`)
    await tournerDepuisCavaliere(page, [900, 300], [870, 370])
    verifier((await page.locator('.espace-svg').getAttribute('data-mode')) === 'libre', 'Prisme tourné (vue libre)')
    await capturer(page, '1-prisme-hexagonal-section')

    // Octaèdre : 12 arêtes, section médiane = carré.
    await puce(page, 'octaèdre').click()
    await page.waitForTimeout(400)
    verifier((await roles(page, 'arete-')).length === 12, `Octaèdre : 12 arêtes (${(await roles(page, 'arete-')).length})`)
    verifier((await roles(page, 'section')).length === 0, 'Changer de solide retire la section')
    await page.getByRole('button', { name: 'plan réglé' }).click()
    await page.waitForTimeout(300)
    await page.getByRole('checkbox', { name: /Nature de la section/ }).check()
    await page.waitForTimeout(300)
    verifier((await nature(page)) === 'section : un carré', `Octaèdre, plan médian : « ${await nature(page)} »`)
    // Section par trois points (mécanisme existant) : milieux de [AE], [BE], [CE] → plan parallèle au carré.
    for (const s of ['I milieu de [AE]', 'J milieu de [BE]', 'K milieu de [CE]']) {
      await page.locator('.espace-champ').first().fill(s)
      await page.locator('.espace-saisie').first().getByRole('button', { name: 'Placer' }).click()
      await page.waitForTimeout(200)
    }
    const champPlan = page.locator('.espace-plan')
    await champPlan.fill('IJK')
    await champPlan.press('Enter')
    await page.waitForTimeout(300)
    verifier((await nature(page)) === 'section : un carré' && (await roles(page, 'plan-section')).length === 0, `Octaèdre, section par IJK : « ${await nature(page)} » (plus de plan réglé)`)
    await capturer(page, '2-octaedre-section-IJK')

    // Cylindre : surface ombrée, cercles des bases (moitié cachée en pointillé), section cercle → ellipse → rectangle.
    await puce(page, 'cylindre').click()
    await page.waitForTimeout(400)
    verifier((await roles(page, 'surface-solide')).length === 1, 'Cylindre : surface ombrée (groupe translucide)')
    verifier((await cachees(page, 'arete-cercle')).length >= 1 && (await roles(page, 'arete-generatrice')).length === 2, 'Cylindre : cercle du bas en partie caché (pointillé), deux génératrices du contour')
    verifier((await roles(page, 'sommet-')).sort().join(',') === "sommet-O,sommet-O'", 'Cylindre : centres des bases O et O′')
    await page.getByRole('checkbox', { name: 'Section par le plan' }).check()
    await page.waitForTimeout(300)
    await page.getByRole('checkbox', { name: /Nature de la section/ }).check()
    await page.waitForTimeout(300)
    verifier((await nature(page)) === 'section : un cercle de rayon 2', `Cylindre, plan ⟂ axe : « ${await nature(page)} »`)
    await curseur(page, 'β', 30)
    verifier((await nature(page)) === 'section : une ellipse', `Cylindre, plan incliné de 30° : « ${await nature(page)} »`)
    verifier((await cachees(page, 'bord-section')).length >= 1 && (await roles(page, 'bord-section')).length >= 2, 'Cylindre : bord de l’ellipse caché en pointillé derrière')
    await tournerDepuisCavaliere(page, [900, 300], [870, 380])
    verifier(await sansNaN(page), 'Cylindre tourné : scène sans NaN')
    await capturer(page, '3-cylindre-ellipse')
    await curseur(page, 'β', 90)
    await curseur(page, 'd', 4 + 4)
    verifier((await nature(page)) === 'section : un rectangle de 2√3 ≈ 3,46 sur 4', `Cylindre, plan parallèle à l’axe (d = 1) : « ${await nature(page)} »`)

    // Cône : cercle → ellipse ; cran aimanté : parabole.
    await puce(page, 'cône').click()
    await page.waitForTimeout(400)
    verifier((await roles(page, 'sommet-')).sort().join(',') === 'sommet-O,sommet-S', 'Cône : sommet S, centre de la base O')
    await page.getByRole('checkbox', { name: 'Section par le plan' }).check()
    await page.waitForTimeout(300)
    await page.getByRole('checkbox', { name: /Nature de la section/ }).check()
    await page.waitForTimeout(300)
    verifier((await nature(page)) === 'section : un cercle de rayon 1', `Cône, plan ⟂ axe à mi-hauteur : « ${await nature(page)} »`)
    await curseur(page, 'β', 63)
    verifier((await nature(page)) === 'section : un morceau de parabole (fermé par la base)', `Cône, β au cran 63 (aimanté à 63,4°) : « ${await nature(page)} »`)
    await curseur(page, 'β', 20)
    verifier((await nature(page)) === 'section : une ellipse', `Cône, β = 20° : « ${await nature(page)} »`)
    await tournerDepuisCavaliere(page, [900, 300], [880, 350])
    await capturer(page, '4-cone-ellipse')

    // Sphère : cercle de rayon √(R² − d²).
    await puce(page, 'sphère').click()
    await page.waitForTimeout(400)
    verifier((await roles(page, 'arete-contour')).length === 1 && (await roles(page, 'arete-equateur')).length >= 1, 'Sphère : contour apparent et équateur')
    await page.getByRole('checkbox', { name: 'Section par le plan' }).check()
    await page.waitForTimeout(300)
    await page.getByRole('checkbox', { name: /Nature de la section/ }).check()
    await page.waitForTimeout(300)
    verifier((await nature(page)) === 'section : un cercle de rayon 2', `Sphère, plan par le centre : « ${await nature(page)} »`)
    await curseur(page, 'h', 12)
    verifier((await nature(page)) === 'section : un cercle de rayon √3 ≈ 1,73', `Sphère, plan à 1 du centre : « ${await nature(page)} »`)
    await curseur(page, 'β', 35)
    await tournerDepuisCavaliere(page, [900, 300], [880, 360])
    verifier(await sansNaN(page), 'Sphère tournée : scène sans NaN')
    await capturer(page, '5-sphere-cercle')
  } catch (e) {
    console.error(e)
    verifier(false, `4e, exception : ${e.message}`)
    await page.screenshot({ path: join(CAPTURES, 'erreur-4e.png') }).catch(() => {})
  }
  verifier(erreurs.length === 0, `4e : 0 erreur console (${erreurs.slice(0, 5).join(' | ')})`)
  await ctx.close()
}

// ---------- 6e : cône double et coniques ----------
{
  const { ctx, page, erreurs } = await contexte(browser, { dsf: 2 })
  try {
    await projeter(page, CH6)
    await ouvrirEspace(page)
    await onglet(page, 'Solides')
    verifier((await puce(page, 'cône double').count()) === 1, 'Menu des solides (6e) : « cône double » proposé')
    await puce(page, 'cône double').click()
    await page.waitForTimeout(500)
    verifier((await page.locator('.espace-regle input[type="range"]').count()) === 3, 'Cône double : plan sécant posé d’office, trois curseurs h, β, d')
    verifier((await nature(page)).startsWith('section : un cercle'), `Cône double, plan ⟂ axe : « ${await nature(page)} » (nature d’office)`)
    verifier((await page.locator('[data-role="nature-detail"]').textContent()) === 'plan perpendiculaire à l’axe', 'Détail : « plan perpendiculaire à l’axe »')
    await capturer(page, '6-cone-double-cercle')
    const cas = [
      [40, 'section : une ellipse', 'plan incliné de 40° < 60° (génératrices)', 1, '7-cone-double-ellipse'],
      [60, 'section : une parabole', 'plan incliné de 60°, comme les génératrices', 1, '8-cone-double-parabole'],
      [75, 'section : une hyperbole (deux branches)', 'plan incliné de 75° > 60° (génératrices)', 2, '9-cone-double-hyperbole'],
    ]
    for (const [b, nat, det, branches, nom] of cas) {
      await curseur(page, 'β', b)
      verifier((await nature(page)) === nat, `Cône double, β = ${b}° : « ${await nature(page)} »`)
      verifier((await page.locator('[data-role="nature-detail"]').textContent()) === det, `Détail : « ${await page.locator('[data-role="nature-detail"]').textContent()} »`)
      const sec = (await roles(page, 'section')).length
      verifier(sec === branches, `β = ${b}° : ${sec} morceau(x) de courbe colorié(s) (${branches} attendu(s))`)
      verifier((await page.locator('[data-role="nature-panneau"]').textContent()).includes(nat.replace(/^section : une? /, '')), 'La nature est aussi écrite dans le panneau')
      await capturer(page, nom)
    }
    verifier((await cachees(page, 'conique')).length >= 1, 'Hyperbole : partie sur la face cachée du cône en pointillé')
    // Cas dégénérés : le plan passe par le sommet (h = 0).
    await curseur(page, 'h', 16)
    verifier((await nature(page)) === 'section : deux droites sécantes (deux génératrices)', `Par le sommet, β = 75° : « ${await nature(page)} »`)
    await curseur(page, 'β', 60)
    verifier((await nature(page)) === 'section : une droite (une génératrice)', `Par le sommet, β = 60° : « ${await nature(page)} »`)
    await curseur(page, 'β', 30)
    verifier((await nature(page)) === 'section : un point (le sommet)', `Par le sommet, β = 30° : « ${await nature(page)} »`)
    await curseur(page, 'h', 24)
    // Rotation.
    await tournerDepuisCavaliere(page, [900, 360], [980, 340])
    verifier((await page.locator('.espace-svg').getAttribute('data-mode')) === 'libre' && (await sansNaN(page)), 'Cône double tourné (vue libre), sans NaN')
    // Animation de β : la nature change en direct.
    await page.getByRole('button', { name: /^Animer β/ }).first().click()
    const vues = new Set()
    for (let i = 0; i < 14; i++) {
      await page.waitForTimeout(450)
      vues.add(await nature(page))
    }
    // β parcourt 30° → 90° → 0° : ellipse puis hyperbole (la parabole n'est dite qu'à ± 0,25° près : un instant ; au curseur, son
    // cran aimanté la donne — vérifié plus haut).
    verifier(vues.has('section : une ellipse') && vues.has('section : une hyperbole (deux branches)'), `Animation de β : la nature change en direct (${[...vues].join(' · ')})`)
    await page.getByRole('button', { name: /^Arrêter l’animation de β/ }).first().click()
    await page.waitForTimeout(300)
    await curseur(page, 'β', 40)
    // Rechargement.
    await page.waitForTimeout(1200)
    const c = await lireConserve(page, CLE6)
    const el = c?.pages.flatMap(([, l]) => l).find((x) => x.genre === 'espace')
    verifier(el && el.solide?.sorte === 'coneDouble' && el.section?.regle === true && el.section.params['β'].v === 40, 'Conservation : cône double et plan réglé (β = 40) gardés')
    await page.reload({ waitUntil: 'domcontentloaded' })
    await page.waitForSelector('.projection-scene-diapo .diapo', { timeout: 40000 })
    await page.waitForTimeout(800)
    await page.keyboard.press('b')
    await page.waitForTimeout(800)
    verifier((await nature(page)) === 'section : une ellipse' && (await roles(page, 'surface-solide')).length === 1, `Rechargement : cône double et ellipse reviennent (« ${await nature(page)} »)`)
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
      verifier(/Cône double de sommet S/.test(notes) && /Plan sécant réglé \(h = 2, β = 40°, d = 0\) : ellipse \(plan incliné de 40° &lt; 60° \(génératrices\)\)/.test(notes), 'PowerPoint : notes « Cône double… Plan sécant réglé (h = 2, β = 40°, d = 0) : ellipse (…) »')
      const n = execFileSync('pdfinfo', [join(CAPTURES, 'export.pdf')]).toString().match(/Pages:\s+(\d+)/)?.[1]
      // La page blanche suit la diapo où on l'a ouverte (page 2) : rendue en PNG et relue (pas une page vide).
      execFileSync('pdftoppm', ['-png', '-r', '60', '-f', '2', '-l', '2', join(CAPTURES, 'export.pdf'), join(CAPTURES, 'pdf-espace')])
      const png = execFileSync('sh', ['-c', `ls '${CAPTURES}'/pdf-espace*.png`]).toString().trim()
      verifier(Number(n) >= 2 && (await stat(png)).size > 15000, `PDF annoté : ${n} pages, la page « Espace » rendue en PNG pour relecture (${Math.round((await stat(png)).size / 1000)} ko)`)
    } catch (e) {
      verifier(false, `Export illisible : ${e.message}`)
    }
  } catch (e) {
    console.error(e)
    verifier(false, `6e, exception : ${e.message}`)
    await page.screenshot({ path: join(CAPTURES, 'erreur-6e.png') }).catch(() => {})
  }
  verifier(erreurs.length === 0, `6e : 0 erreur console (${erreurs.slice(0, 5).join(' | ')})`)
  await writeFile(join(CAPTURES, 'erreurs-console.txt'), erreurs.join('\n'))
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
    await puce(prof, 'cône double').click()
    await prof.waitForTimeout(700)
    verifier((await classe.locator('.espace-svg [data-role="surface-solide"]').count()) === 1, 'Deux écrans : le cône double apparaît au tableau')
    await curseur(prof, 'β', 75)
    await prof.waitForTimeout(700)
    verifier((await nature(classe)) === 'section : une hyperbole (deux branches)', `Deux écrans : la nature suit au tableau (« ${await nature(classe)} »)`)
    verifier((await classe.locator('.espace-regle').count()) === 0, 'Deux écrans : les curseurs restent chez le professeur')
    // Animation : même instant, même plan sur les deux écrans.
    await prof.getByRole('button', { name: /^Animer β/ }).first().click()
    await prof.waitForTimeout(900)
    // Même instant, même plan : l'inclinaison lue sur les deux écrans ne diffère que du délai entre les deux lectures
    // (β parcourt 180° en 6 s : 3° ≈ 100 ms) ; elle avance pendant ce temps.
    const ecarts = []
    const vus = []
    for (let i = 0; i < 6; i++) {
      const [a, b] = await Promise.all([betaLu(prof, '.prof-scene-zone'), betaLu(classe)])
      ecarts.push(Math.abs(a - b))
      vus.push(a)
      await prof.waitForTimeout(400)
    }
    // Machine de vérification lente (≈ 6 images par seconde pour deux fenêtres) : un écart d'une image au plus.
    verifier(ecarts.every((x) => x <= 12) && new Set(vus).size >= 4, `Deux écrans : animation au même instant (écarts ${ecarts.map((x) => x.toFixed(1)).join(', ')}° ; β lus ${vus.join(', ')})`)
    await capture(prof, CAPTURES, 'D-1-prof')
    await capture(classe, CAPTURES, 'D-2-classe')
    await prof.getByRole('button', { name: /^Arrêter l’animation de β/ }).first().click()
    await prof.waitForTimeout(900)
    const [fa, fb] = await Promise.all([betaLu(prof, '.prof-scene-zone'), betaLu(classe)])
    verifier(fa === fb, `Deux écrans : animation arrêtée, même plan au tableau (β = ${fa}° / ${fb}°)`)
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
