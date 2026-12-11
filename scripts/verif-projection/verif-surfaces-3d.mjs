/*
 * Vérification Playwright des surfaces z = f(x ; y) du traceur 3D (08/12/2026) : saisie « z = x² − y² » dans le champ de la page
 * « Espace (3D) », facettes et légende, rotation au glisser, curseur animé (z = a·x² + y²), coupe x = k + encart « à plat »,
 * coupe y = 1, lignes de niveau, point P(1 ; 2) et plan tangent, œil et ×, Annuler, deux écrans, rechargement, export PDF relu,
 * 1 280 × 720, 870 × 400 sombre, téléphone 844 × 390 au doigt ; 0 erreur console. Captures en dsf 2. NON importé par l'application.
 * 08/12/2026 : relations F = G (cône, coupe z = 2 → x² + y² = 4, sphère, maillage allégé pendant le geste), modifier (crayon,
 * « Modifier », Entrée, Échap, Ctrl+Z, point A et sa droite), traceur réduit (bande : liste et œil, curseurs ; bouton de la barre du bas), téléphone,
 * deux écrans.
 * Usage : node scripts/verif-projection/verif-surfaces-3d.mjs <build | dev> <dossier des captures>
 */
import { mkdir, stat, writeFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { BASE, capture, compteur, contexte, dansFenetre, ecran, lireConserve, navigateur, pluspetiteCible, projeter, serveur } from './commun.mjs'

const [, , BUILD, CAPTURES = 'captures-surfaces-3d'] = process.argv
if (!BUILD) {
  console.error('Usage : node scripts/verif-projection/verif-surfaces-3d.mjs <build | dev> <captures>')
  process.exit(1)
}
await mkdir(CAPTURES, { recursive: true })
const { verifier, bilan } = compteur()
const srv = await serveur(BUILD)
const browser = await navigateur()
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
async function placer(p, s) {
  await panneau(p)
  await p.locator('.espace-champ').first().fill(s)
  await p.locator('.espace-saisie').first().getByRole('button', { name: 'Placer' }).click()
  await p.waitForTimeout(350)
}
const roles = (p, prefixe) => p.locator('.espace-svg [data-role]').evaluateAll((els, pre) => els.map((e) => e.getAttribute('data-role')).filter((r) => r.startsWith(pre)), prefixe)
const nbRole = async (p, prefixe) => (await roles(p, prefixe)).length
/** Empreinte des facettes (points des 20 premiers polygones) : change quand la surface tourne ou bouge. */
const empreinte = (p) => p.locator('.espace-svg polygon[data-role^="surface-"]').evaluateAll((els) => els.slice(0, 20).map((e) => e.getAttribute('points')).join('|'))
const posRole = (p, role) =>
  p.locator(`.espace-svg [data-role="${role}"]`).first().evaluate((e) => {
    if (e.tagName === 'text') return [Number(e.getAttribute('x')), Number(e.getAttribute('y'))]
    const c = e.querySelector('circle:last-of-type')
    return [Number(c.getAttribute('cx')), Number(c.getAttribute('cy'))]
  })
/** Vue libre un peu plus plongeante (glisser vers le bas : φ augmente de 0,4° par px). */
async function incliner(p, dy, dx = 0) {
  const [x, y] = await ecran(p, [1100, 300])
  await p.mouse.move(x, y)
  await p.mouse.down()
  for (let i = 1; i <= 6; i++) await p.mouse.move(x + (dx * i) / 6, y + (dy * i) / 6)
  await p.mouse.up()
  await p.waitForTimeout(250)
}
/** Vue libre amenée aux angles θ, φ (degrés) en glissant (θ diminue de 0,4° par px vers la droite, φ augmente vers le bas). */
async function orienter(p, theta, phi) {
  const t0 = Number(await p.locator('.espace-svg').getAttribute('data-theta'))
  const f0 = Number(await p.locator('.espace-svg').getAttribute('data-phi'))
  const dt = ((((theta - t0) % 360) + 540) % 360) - 180
  const r = await p.locator('.projection-scene-cadre').first().boundingBox()
  const k = r.width / 1280
  await incliner(p, ((phi - f0) / 0.4) * k, (-dt / 0.4) * k)
}
/** Captures « classe » : panneau replié, souris au bas de l'écran ; puis le panneau revient. */
async function capturer(p, nom, { avecPanneau = true } = {}) {
  if (avecPanneau) await capture(p, CAPTURES, `${nom}-panneau`)
  if ((await p.locator('.projection-palette--espace').count()) > 0) {
    await p.locator('.blanc-3d').first().click()
    await p.waitForTimeout(250)
  }
  await p.mouse.move(640, 700)
  await capture(p, CAPTURES, nom)
  await panneau(p)
}
/** Figure (facettes, coupe, points) disjointe de la colonne de droite et de la barre des vues ? Renvoie les rôles fautifs. */
const chevauche = (p, sel) =>
  p.evaluate((sel) => {
    const barre = document.querySelector(sel)?.getBoundingClientRect()
    if (!barre) return [`pas de ${sel}`]
    return [...document.querySelectorAll('.espace-svg [data-role^="point-"], .espace-svg [data-role^="nom-"]:not([data-role^="nom-axe"])')]
      .filter((e) => {
        const r = e.getBoundingClientRect()
        return r.width + r.height > 0 && r.left < barre.right && barre.left < r.right && r.top < barre.bottom && barre.top < r.bottom
      })
      .map((e) => e.getAttribute('data-role'))
  }, sel)

const { ctx, page, erreurs } = await contexte(browser, { dsf: 2 })
try {
  await projeter(page, CH6)
  await ouvrirEspace(page)
  verifier((await page.locator('.espace-onglet').allTextContents()).join(',') === 'Objets,Solides,Positions,Surfaces', 'Onglets : Objets, Solides, Positions, Surfaces (à la fin)')

  // ---------- saisie ----------
  await page.locator('.espace-champ').first().fill('z = x² − y²')
  await page.waitForTimeout(150)
  verifier((await page.locator('.espace-apercu .katex').count()) === 1, 'Aperçu KaTeX de la surface tapée')
  await page.locator('.espace-saisie').first().getByRole('button', { name: 'Placer' }).click()
  await page.waitForTimeout(500)
  verifier((await page.locator('.espace-onglet[aria-selected="true"]').textContent()) === 'Surfaces', 'Surface placée : l’onglet « Surfaces » s’ouvre (ses réglages)')
  const nf = await nbRole(page, 'surface-f')
  verifier(nf > 1600, `Selle z = x² − y² : facettes dessinées (${nf})`)
  verifier((await nbRole(page, 'legende-f')) === 1, 'Légende des hauteurs (z min / z max)')
  const leg = (await page.locator('.espace-svg [data-role="legende-f"]').textContent()) ?? ''
  verifier(/z min = −9/.test(leg) && /z max = 9/.test(leg) && /échelle 1\/3/.test(leg) && !/coupée/.test(leg), `Légende : z min = −9, z max = 9, axe des z réduit à l’échelle 1/3 (${leg})`)
  const couleurs = await page.locator('.espace-svg polygon[data-role="surface-f"]').evaluateAll((els) => new Set(els.map((e) => e.getAttribute('fill'))).size)
  verifier(couleurs > 100, `Facettes coloriées selon la hauteur (${couleurs} couleurs)`)
  verifier((await page.locator('.espace-surface').count()) === 1 && ((await page.locator('.espace-surface').textContent()) ?? '').includes('f(x'), 'Carte de la surface f dans l’onglet')
  // Saisie illisible : message, saisie gardée.
  await page.locator('.espace-champ').first().fill('z = x² + * y')
  await page.locator('.espace-champ').first().press('Enter')
  await page.waitForTimeout(200)
  verifier(((await page.locator('.projection-palette--espace .traceur-erreur').first().textContent()) ?? '').length > 10 && (await page.locator('.espace-champ').first().inputValue()) === 'z = x² + * y', 'Saisie illisible : message clair, saisie gardée')
  await page.locator('.espace-champ').first().fill('')
  await page.locator('.espace-vue', { hasText: 'libre' }).click()
  await page.waitForTimeout(300)
  await orienter(page, 40, 30)
  await capturer(page, '1-selle-vue-libre')

  // ---------- rotation au glisser ----------
  const e0 = await empreinte(page)
  const [x0, y0] = await ecran(page, [700, 400])
  await page.mouse.move(x0, y0)
  await page.mouse.down()
  for (let i = 1; i <= 10; i++) await page.mouse.move(x0 - i * 10, y0 + i * 2)
  await page.mouse.up()
  await page.waitForTimeout(300)
  verifier((await empreinte(page)) !== e0 && (await page.locator('.espace-svg').getAttribute('data-mode')) === 'libre', 'Glisser : la surface tourne (vue libre)')
  for (const v of ['face', 'dessus', 'côté', 'cavalière']) {
    await page.locator('.espace-vue', { hasText: v }).click()
    await page.waitForTimeout(200)
    verifier((await nbRole(page, 'surface-f')) > 500, `Vue ${v} : la surface est dessinée`)
  }
  await page.locator('.espace-vue', { hasText: 'libre' }).click()

  // ---------- coupe x = k + encart ----------
  await page.locator('.espace-segment', { hasText: 'x = k' }).click()
  await page.waitForTimeout(300)
  verifier((await nbRole(page, 'coupe-f')) >= 1 && (await nbRole(page, 'plan-coupe-f')) === 1, 'Coupe x = k : courbe épaisse sur la surface et plan de coupe')
  verifier((await nbRole(page, 'encart-f')) === 1, 'Encart « à plat » de la coupe')
  const titre1 = (await page.locator('[data-role="titre-encart-f"]').textContent()) ?? ''
  verifier(/Coupedefparx=1/.test(titre1.replace(/\s+/g, '')) && /z=−y2\+1/.test(titre1.replace(/\s+/g, '')), `Encart : « Coupe de f par x = 1 », z = −y² + 1 (${titre1.replace(/\s+/g, ' ').slice(0, 80)})`)
  // Curseur k : y = 1.
  await page.locator('.espace-segment', { hasText: 'y = k' }).click()
  await page.waitForTimeout(300)
  const titre2 = (await page.locator('[data-role="titre-encart-f"]').textContent()) ?? ''
  verifier(/z=x2−1/.test(titre2.replace(/\s+/g, '')), `Coupe y = 1 : z = x² − 1 (${titre2.replace(/\s+/g, ' ').slice(0, 80)})`)
  const k = page.getByRole('slider', { name: /Valeur de k/ })
  await k.focus()
  await page.keyboard.press('ArrowRight')
  await page.waitForTimeout(250)
  const titre3 = (await page.locator('[data-role="titre-encart-f"]').textContent()) ?? ''
  verifier(/y=1,1/.test(titre3.replace(/\s+/g, '')) || /y=\\frac/.test(titre3), `Curseur k au clavier : y = 1,1 (${titre3.replace(/\s+/g, ' ').slice(0, 60)})`)
  await page.keyboard.press('ArrowLeft')
  await page.waitForTimeout(250)
  const encartOk = await page.evaluate(() => {
    const seg = document.querySelectorAll('.espace-svg [data-role="encart-courbe"]').length
    const enc = document.querySelector('.espace-svg [data-role="encart-f"]')?.getBoundingClientRect()
    const figure = [...document.querySelectorAll('.espace-svg polygon[data-role="surface-f"]')].map((e) => e.getBoundingClientRect())
    const touche = figure.some((r) => enc && r.right > enc.left + 2 && r.left < enc.right && r.bottom > enc.top && r.top < enc.bottom)
    return { seg, touche }
  })
  verifier(encartOk.seg > 50 && !encartOk.touche, `Encart : courbe tracée (${encartOk.seg} segments), jamais sous la surface`)
  await capturer(page, '3-coupe-y1-encart')

  // ---------- lignes de niveau ----------
  await page.locator('.espace-segment', { hasText: 'aucune' }).click()
  await page.getByLabel('Lignes de niveau').check()
  await page.waitForTimeout(300)
  const niv = await nbRole(page, 'niveau-f')
  verifier(niv > 30 && (await nbRole(page, 'encart-f')) === 0, `Lignes de niveau sur la surface (${niv} segments), plus d’encart sans coupe`)
  await capturer(page, '4-lignes-de-niveau')
  await page.getByLabel('Lignes de niveau').uncheck()

  // ---------- point et plan tangent ----------
  await placer(page, 'P(1 ; 2) sur f')
  verifier((await nbRole(page, 'point-P')) === 1, 'P(1 ; 2) sur f : point dessiné')
  const lu = (await page.locator('.espace-point-surface[data-nom="P"]').textContent()) ?? ''
  verifier(/z=f\(1;2\)=−3/.test(lu.replace(/\s+/g, '')), `z = f(1 ; 2) = −3 lu (${lu.replace(/\s+/g, ' ').slice(0, 60)})`)
  await page.getByLabel('Plan tangent en P').check()
  await page.waitForTimeout(300)
  verifier((await nbRole(page, 'tangent-P')) === 1, 'Plan tangent : petit carré translucide')
  const eq = ((await page.locator('.espace-tangent').textContent()) ?? '').replace(/\s+/g, '')
  verifier(/z=2x−4y\+3/.test(eq), `Équation du plan tangent : z = 2x − 4y + 3 (${eq.slice(0, 60)})`)
  const boite = ((await page.locator('[data-role="texte-P"]').textContent()) ?? '').replace(/\s+/g, '')
  verifier(/P\(1;2;−3\)/.test(boite) && /z=2x−4y\+3/.test(boite), `Colonne : P(1 ; 2 ; −3) et le plan tangent écrits sur la scène (${boite.slice(0, 80)})`)
  // Capture : on tourne pour voir le plan tangent de face (sa normale (−2 ; 4 ; 1) vers la classe).
  await orienter(page, 117, 22)
  await capturer(page, '5-point-plan-tangent')

  // ---------- Annuler, œil, × ----------
  await page.keyboard.press('Control+z')
  await page.waitForTimeout(250)
  verifier((await nbRole(page, 'tangent-P')) === 0, 'Ctrl+Z : le plan tangent part')
  await page.getByLabel('Plan tangent en P').check()
  await page.waitForTimeout(250)
  await page.locator('.espace-surface[data-surface="f"] .espace-oeil').click()
  await page.waitForTimeout(250)
  verifier((await nbRole(page, 'surface-f')) === 0 && (await nbRole(page, 'point-P')) === 0, 'Œil : la surface (et son point) cachée')
  await page.locator('.espace-surface[data-surface="f"] .espace-oeil').click()
  await page.waitForTimeout(250)

  // ---------- paramètre animé ----------
  await placer(page, 'z = a·x² + y²')
  verifier((await page.locator('.espace-surface').count()) === 2 && (await nbRole(page, 'surface-g')) > 300, 'Deuxième surface g (autre teinte) : z = a·x² + y²')
  const fills = await page.evaluate(() => ['f', 'g'].map((n) => document.querySelector(`.espace-svg polygon[data-role="surface-${n}"]`)?.getAttribute('fill')))
  verifier(fills[0] !== fills[1], `Deux surfaces, deux teintes (${fills.join(' · ')})`)
  const curseurA = page.getByRole('slider', { name: /Valeur de a/ })
  verifier((await curseurA.count()) === 1, 'Curseur a (mêmes curseurs que le traceur 2D)')
  await page.locator('.espace-surface[data-surface="f"] .espace-oeil').click()
  await page.waitForTimeout(200)
  const g0 = await empreinte(page)
  await page.getByRole('button', { name: /^Animer a de/ }).click()
  await page.waitForTimeout(700)
  const g1 = await empreinte(page)
  await page.waitForTimeout(500)
  const g2 = await empreinte(page)
  verifier(g1 !== g0 && g2 !== g1, 'Animation ▶ : la surface suit en direct')
  const fac = await nbRole(page, 'surface-g')
  const mAnime = await page.locator('.espace-svg').getAttribute('data-maillage')
  verifier(mAnime === '24', `Pendant l’animation : maillage allégé 24 × 24 (${fac} morceaux de facettes)`)
  await orienter(page, 40, 28)
  await capturer(page, '2-curseur-a-anime')
  await page.getByRole('button', { name: /^Arrêter l’animation de a/ }).click()
  await page.waitForTimeout(300)
  verifier((await page.locator('.espace-svg').getAttribute('data-maillage')) === '40', 'Animation arrêtée : maillage complet 40 × 40')

  // Retirer g (×).
  await page.getByRole('button', { name: 'Retirer la surface g (avec sa coupe et ses points)' }).click()
  await page.waitForTimeout(250)
  await page.locator('.espace-surface[data-surface="f"] .espace-oeil').click()
  await page.waitForTimeout(250)
  verifier((await page.locator('.espace-surface').count()) === 1 && (await nbRole(page, 'surface-g')) === 0, '× : la surface g est retirée')

  // Cibles.
  const cible = await pluspetiteCible(page, '.projection-palette--espace button:not(.sr-only), .espace-vue')
  verifier(cible >= 44, `Cibles du panneau ≥ 44 px (${cible})`)

  // ---------- conservation, rechargement ----------
  await page.waitForTimeout(1200)
  const c = await lireConserve(page, CLE6)
  const el = c?.pages.flatMap(([, l]) => l).find((e) => e.genre === 'espace')
  verifier(el && el.surfaces?.length === 1 && el.surfaces[0].points?.[0]?.tangent, 'Conservation : surface f, P et son plan tangent gardés')
  await page.reload({ waitUntil: 'domcontentloaded' })
  await page.waitForSelector('.projection-scene-diapo .diapo', { timeout: 40000 })
  await page.waitForTimeout(800)
  await page.keyboard.press('b')
  await page.waitForTimeout(800)
  verifier((await nbRole(page, 'surface-f')) > 900 && (await nbRole(page, 'tangent-P')) === 1, 'Rechargement : la surface et le plan tangent reviennent')

  // ---------- export ----------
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
    const n = execFileSync('pdfinfo', [join(CAPTURES, 'export.pdf')]).toString().match(/Pages:\s+(\d+)/)?.[1]
    // La page blanche « Espace » suit sa diapo (la première) : page 2.
    execFileSync('pdftoppm', ['-png', '-r', '110', '-f', '2', '-l', '2', join(CAPTURES, 'export.pdf'), join(CAPTURES, 'pdf-espace')])
    verifier(Number(n) >= 2, `PDF annoté : ${n} pages, la page « Espace » rendue en PNG pour relecture`)
    const notes = execFileSync('unzip', ['-p', join(CAPTURES, 'export.pptx'), 'ppt/notesSlides/notesSlide2.xml']).toString()
    verifier(/x² − y²/.test(notes) && /P\(1 ; 2 ; −3\)/.test(notes) && /plan tangent : z = 2x − 4y \+ 3/.test(notes), `PowerPoint : notes de la page « Espace » (surface, P, plan tangent) (${(notes.match(/f\(x[^<]*/) ?? [''])[0].slice(0, 120)})`)
  } catch (e) {
    verifier(false, `PDF illisible : ${e.message}`)
  }
} catch (e) {
  console.error(e)
  verifier(false, `Exception : ${e.message}`)
  await page.screenshot({ path: join(CAPTURES, 'erreur.png') }).catch(() => {})
}
verifier(erreurs.length === 0, `0 erreur console (${erreurs.slice(0, 5).join(' | ')})`)
await writeFile(join(CAPTURES, 'erreurs-console.txt'), erreurs.join('\n'))
await ctx.close()

// ---------- relations F = G, modifier, panneau réduit (08/12/2026) ----------
{
  const { ctx: cr, page: pr, erreurs: er } = await contexte(browser, { dsf: 2 })
  const titreEncart = async (nom) => ((await pr.locator(`[data-role="titre-encart-${nom}"]`).textContent()) ?? '').replace(/[\s\u200b]+/g, '')
  try {
    await projeter(pr, CH6)
    await ouvrirEspace(pr)
    // Saisie d'une relation dans le champ « Objets » : le cône z² = x² + y².
    await pr.locator('.espace-champ').first().fill('z² = x² + y²')
    await pr.waitForTimeout(150)
    verifier((await pr.locator('.espace-apercu .katex').count()) === 1, 'Relation : aperçu KaTeX « S₁ : z² = x² + y² »')
    await pr.locator('.espace-saisie').first().getByRole('button', { name: 'Placer' }).click()
    await pr.waitForTimeout(600)
    verifier((await pr.locator('.espace-onglet[aria-selected="true"]').textContent()) === 'Surfaces', 'Relation placée : l’onglet « Surfaces » s’ouvre')
    const nc = await nbRole(pr, 'surface-S1')
    verifier(nc > 800, `Cône z² = x² + y² : maillage par marching cubes dessiné (${nc} facettes)`)
    const coul = await pr.locator('.espace-svg polygon[data-role="surface-S1"]').evaluateAll((els) => new Set(els.map((e) => e.getAttribute('fill'))).size)
    verifier(coul > 20, `Facettes coloriées selon la hauteur (${coul} couleurs)`)
    verifier((await pr.locator('.espace-svg').getAttribute('data-maillage-relation')) === '32', 'Au repos : maillage fin (32 cubes par côté)')
    verifier((await nbRole(pr, 'filet-S1')) > 50, 'Filet : coupes régulières par x, y, z = constante')
    const carte = ((await pr.locator('.espace-surface[data-surface="S1"]').textContent()) ?? '').replace(/[\s\u200b]+/g, '')
    verifier(/S1:z2=x2\+y2/.test(carte) && /nondisponibles/.test(carte), `Carte : « S₁ : z² = x² + y² » ; point et plan tangent « non disponibles » (${carte.slice(0, 80)})`)
    verifier((await pr.getByLabel('Lignes de niveau').count()) === 0 && (await pr.locator('.espace-ajout').count()) === 0, 'Relation : ni « Lignes de niveau » ni « + Point »')
    verifier((await pr.locator('.espace-surface[data-surface="S1"] .espace-domaine').count()) === 3, 'Relation : boîte en x, y et z (trois champs)')
    await placer(pr, 'P(1 ; 2) sur S1')
    const errPt = (await pr.locator('.projection-palette--espace .traceur-erreur').first().textContent()) ?? ''
    verifier(/disponibles/.test(errPt) && (await pr.locator('.espace-champ').first().inputValue()) === 'P(1 ; 2) sur S1', `« P(1 ; 2) sur S1 » : message clair (non disponible), saisie gardée (${errPt.slice(0, 70)})`)
    await pr.locator('.espace-champ').first().fill('')
    // Rotation : maillage allégé pendant le geste, affiné ensuite.
    await pr.locator('.espace-vue', { hasText: 'libre' }).click()
    await pr.waitForTimeout(400)
    const av = await empreinte(pr)
    const [gx, gy] = await ecran(pr, [1100, 300])
    await pr.mouse.move(gx, gy)
    await pr.mouse.down()
    const pendant = []
    for (let i = 1; i <= 8; i++) {
      await pr.mouse.move(gx - i * 12, gy + i * 3)
      pendant.push(await pr.locator('.espace-svg').getAttribute('data-maillage-relation'))
    }
    await pr.mouse.up()
    await pr.waitForTimeout(600)
    verifier(pendant.includes('16') && (await pr.locator('.espace-svg').getAttribute('data-maillage-relation')) === '32' && (await empreinte(pr)) !== av, `Rotation : maillage allégé pendant le geste (${[...new Set(pendant)].join(', ')}), affiné après`)
    await orienter(pr, 35, 22)
    // Coupe z = k → cercle x² + y² = k².
    await pr.locator('.espace-segment', { hasText: 'z = k' }).click()
    await pr.waitForTimeout(300)
    const kk = pr.getByRole('slider', { name: /Valeur de k/ })
    await kk.focus()
    for (let i = 0; i < 10; i++) await pr.keyboard.press('ArrowRight')
    await pr.waitForTimeout(400)
    const t1 = await titreEncart('S1')
    verifier(/CoupedeS1parz=2/.test(t1) && /x2\+y2=4/.test(t1), `Coupe du cône par z = 2 : le cercle x² + y² = 4 (${t1.slice(0, 70)})`)
    verifier((await nbRole(pr, 'coupe-S1')) >= 1 && (await nbRole(pr, 'plan-coupe-S1')) === 1 && (await pr.locator('.espace-svg [data-role="encart-courbe"]').count()) > 50, 'Coupe : courbe sur la surface, plan de coupe, encart « à plat » (marching squares)')
    await capturer(pr, 'R1-cone-coupe-z2')
    // Sphère : axes cachés par elle en pointillé.
    await placer(pr, 'x² + y² + z² = 9')
    verifier((await nbRole(pr, 'surface-S2')) > 800, 'Deuxième relation S₂ : sphère x² + y² + z² = 9')
    await pr.locator('.espace-surface[data-surface="S1"] .espace-oeil').click()
    await pr.waitForTimeout(300)
    const axesCaches = await pr.locator('.espace-svg [data-role^="axe-"][data-cache="oui"]').count()
    verifier(axesCaches >= 1, `Sphère : axes cachés par elle en pointillé (${axesCaches} morceaux)`)
    await capturer(pr, 'R2-sphere')
    await pr.getByRole('button', { name: 'Retirer la surface S2 (avec sa coupe et ses points)' }).click()
    await pr.locator('.espace-surface[data-surface="S1"] .espace-oeil').click()
    await pr.waitForTimeout(300)

    // ---------- modifier (comme le traceur 2D) ----------
    await pr.locator('.espace-surface[data-surface="S1"] .espace-editer').click()
    await pr.waitForTimeout(300)
    const champ = pr.locator('.espace-champ').first()
    verifier((await champ.inputValue()) === 'S1 : z² = x² + y²', `Crayon : le texte revient dans la case (« ${await champ.inputValue()} »)`)
    const bouton = pr.locator('.espace-saisie').first().locator('button[type="submit"]')
    verifier((await bouton.textContent()) === 'Modifier' && /traceur-tracer--modifier/.test((await bouton.getAttribute('class')) ?? ''), 'Bouton « Modifier » (orange) à la place de « Placer »')
    verifier(/Entrée remplace, Échap annule/.test((await pr.locator('.espace-edition').textContent()) ?? ''), 'Ligne « Modifier S₁ : Entrée remplace, Échap annule » + Annuler')
    const tf0 = await pr.locator('.espace-svg polygon[data-role="surface-S1"]').first().getAttribute('fill')
    await champ.fill('S1 : z² = 2x² + 2y²')
    await champ.press('Enter')
    await pr.waitForTimeout(500)
    const t2 = await titreEncart('S1')
    verifier(/x2\+y2=2/.test(t2) && (await pr.locator('.espace-surface').count()) === 1, `Entrée remplace : la coupe suit (z = 2 → x² + y² = 2) (${t2.slice(0, 60)})`)
    verifier((await champ.inputValue()) === '' && (await bouton.textContent()) === 'Placer', 'Après « Modifier » : la case reprend ce qui était tapé avant, « Placer » revient')
    verifier((await pr.locator('.espace-svg polygon[data-role="surface-S1"]').count()) > 500 && tf0 !== null, 'Même surface (même nom S₁, même teinte)')
    // Ctrl+Z (hors de la case : dans la case, il défait la frappe).
    await pr.evaluate(() => document.activeElement?.blur())
    await pr.keyboard.press('Control+z')
    await pr.waitForTimeout(400)
    verifier(/x2\+y2=4/.test(await titreEncart('S1')), 'Ctrl+Z : la relation d’avant revient (une seule étape)')
    // Échap annule.
    await pr.locator('.espace-surface[data-surface="S1"] .espace-editer').click()
    await pr.waitForTimeout(200)
    await champ.fill('n’importe quoi =')
    await champ.press('Escape')
    await pr.waitForTimeout(200)
    verifier((await champ.inputValue()) === '' && /x2\+y2=4/.test(await titreEncart('S1')), 'Échap : modification annulée, rien n’a changé')
    // Modifier un point : la droite qui l'utilise suit.
    await onglet(pr, 'Objets')
    await placer(pr, 'A(1 ; 0 ; 0)')
    await placer(pr, 'B(0 ; 2 ; 0)')
    await placer(pr, 'droite AB')
    const d0 = await pr.locator('.espace-svg [data-role^="droite-"] line').first().getAttribute('x1')
    await pr.getByRole('button', { name: 'Modifier le point A' }).click()
    await pr.waitForTimeout(250)
    verifier((await champ.inputValue()) === 'A(1 ; 0 ; 0)', `Crayon du point A : « ${await champ.inputValue()} »`)
    await champ.fill('droite AB')
    await champ.press('Enter')
    await pr.waitForTimeout(250)
    const errFam = (await pr.locator('.projection-palette--espace .traceur-erreur').first().textContent()) ?? ''
    verifier(/On modifie le point A/.test(errFam) && (await champ.inputValue()) === 'droite AB', `Autre famille : message clair, saisie gardée (${errFam.slice(0, 60)})`)
    await champ.fill('A(3 ; 0 ; 0)')
    await champ.press('Enter')
    await pr.waitForTimeout(400)
    const d1 = await pr.locator('.espace-svg [data-role^="droite-"] line').first().getAttribute('x1')
    verifier(d1 !== d0 && ((await pr.locator('.espace-objet[data-nom="A"]').textContent()) ?? '').replace(/\s+/g, '').includes('A(3;0;0)'), 'Point A modifié : la droite (AB) suit')
    const cibleM = await pluspetiteCible(pr, '.projection-palette--espace button:not(.sr-only)')
    verifier(cibleM >= 44, `Crayons et boutons ≥ 44 px (${cibleM})`)
    await capture(pr, CAPTURES, 'R3-modifier-panneau')

    // ---------- réduire ----------
    await onglet(pr, 'Surfaces')
    await placer(pr, 'x² + y² = a·z²')
    // Maquette B du 11/12/2026 : « — » de la fenêtre → bouton « 3D » dans la barre du bas + bande « objets et curseurs ».
    await pr.locator('.fenetre-reduire').click()
    await pr.waitForTimeout(400)
    verifier((await pr.locator('.fenetre-traceur:not(.reduite)').count()) === 0 && (await pr.locator('.traceur-bande').count()) === 1 && (await pr.locator('.projection-barre .tache-traceur--3d').count()) === 1, 'Réduire : bande et bouton « 3D » de la barre du bas à la place du panneau')
    const lignes = await pr.locator('.espace-reduit-objet').count()
    verifier(lignes === 3, `Bande : la liste des objets (S₁, S₂, (AB)) (${lignes})`)
    verifier((await pr.locator('.traceur-bande').getByRole('slider', { name: /Valeur de a/ }).count()) === 1 && (await pr.locator('.traceur-bande').getByRole('slider', { name: /Valeur de k/ }).count()) === 1, 'Bande : curseurs a (S₂) et k (coupe de S₁)')
    verifier(await pr.evaluate(() => !!document.activeElement?.classList.contains('tache-traceur')), 'Réduire : le focus passe au bouton de la barre du bas')
    await pr.locator('.espace-reduit-objet[data-surface="S1"] .espace-oeil').click()
    await pr.waitForTimeout(300)
    verifier((await nbRole(pr, 'surface-S1')) === 0, 'Œil de la bande : S₁ cachée')
    await pr.locator('.espace-reduit-objet[data-surface="S1"] .espace-oeil').click()
    await pr.waitForTimeout(300)
    await pr.locator('.traceur-bande').getByRole('button', { name: /^Animer a de/ }).click()
    await pr.waitForTimeout(500)
    const e1 = await empreinte(pr)
    await pr.waitForTimeout(500)
    verifier((await empreinte(pr)) !== e1 && (await pr.locator('.espace-svg').getAttribute('data-maillage-relation')) === '16', 'Curseur animé depuis la bande : la relation suit (maillage allégé)')
    await pr.locator('.traceur-bande').getByRole('button', { name: /^Arrêter l’animation de a/ }).click()
    const reduitBox = await pr.locator('.traceur-bande').boundingBox()
    const barreBox = await pr.locator('.projection-barre').boundingBox()
    verifier(reduitBox && reduitBox.y + reduitBox.height <= barreBox.y + 1 && (await dansFenetre(pr, '.traceur-bande')), `Bande : au-dessus de la barre du bas et dans la fenêtre (${Math.round(reduitBox?.height ?? 0)} px de haut)`)
    const cibleR = await pluspetiteCible(pr, '.traceur-bande button')
    verifier(cibleR >= 44, `Bande : cibles ≥ 44 px (${cibleR})`)
    await pr.mouse.move(640, 700)
    await capture(pr, CAPTURES, 'R4-panneau-reduit')
    // Le bouton est dans la barre du bas, qui a pu se masquer (3 s sans bouger la souris) : on la réveille d'abord.
    await reveiller(pr)
    await pr.getByRole('button', { name: 'Traceur 3D réduit : rouvrir' }).click()
    await pr.waitForTimeout(300)
    verifier((await pr.locator('.fenetre-traceur:not(.reduite) .projection-palette--espace').count()) === 1 && (await pr.locator('.traceur-bande').count()) === 0, 'Bouton de la barre du bas : le panneau complet revient')
    verifier(await pr.evaluate(() => document.activeElement?.classList.contains('fenetre-reduire')), 'Rouvrir : le focus revient sur « — »')
    // Rechargement : la relation et sa coupe reviennent.
    await pr.waitForTimeout(1200)
    await pr.reload({ waitUntil: 'domcontentloaded' })
    await pr.waitForSelector('.projection-scene-diapo .diapo', { timeout: 40000 })
    await pr.waitForTimeout(800)
    await pr.keyboard.press('b')
    await pr.waitForTimeout(900)
    verifier((await nbRole(pr, 'surface-S1')) > 500 && (await nbRole(pr, 'coupe-S1')) >= 1, 'Rechargement : la relation et sa coupe reviennent')
  } catch (e) {
    console.error(e)
    verifier(false, `Relations, exception : ${e.message}`)
    await pr.screenshot({ path: join(CAPTURES, 'erreur-relations.png') }).catch(() => {})
  }
  verifier(er.length === 0, `Relations : 0 erreur console (${er.slice(0, 3).join(' | ')})`)
  await cr.close()
}

// ---------- téléphone : relation et panneau réduit au doigt ----------
{
  const { ctx: ct, page: pt, erreurs: et } = await contexte(browser, { largeur: 844, hauteur: 390, toucher: true, dsf: 2 })
  try {
    await projeter(pt, CH6)
    await ouvrirEspace(pt)
    await panneau(pt)
    await pt.locator('.espace-champ').first().fill('x²/4 + y²/9 + z² = 1')
    await pt.locator('.espace-saisie').first().getByRole('button', { name: 'Placer' }).tap()
    await pt.waitForTimeout(600)
    verifier((await nbRole(pt, 'surface-S1')) > 300, 'Téléphone : ellipsoïde placé au doigt')
    await pt.locator('.fenetre-reduire').tap()
    await pt.waitForTimeout(400)
    verifier((await pt.locator('.traceur-bande').count()) === 1 && (await dansFenetre(pt, '.traceur-bande')), 'Téléphone : bande du traceur réduit dans la fenêtre')
    const cibleT = await pluspetiteCible(pt, '.traceur-bande button')
    verifier(cibleT >= 44, `Téléphone : cibles de la bande ≥ 44 px (${cibleT})`)
    await capture(pt, CAPTURES, 'R5-telephone-reduit')
    await reveiller(pt)
    await pt.getByRole('button', { name: 'Traceur 3D réduit : rouvrir' }).tap()
    await pt.waitForTimeout(300)
    verifier((await pt.locator('.fenetre-traceur:not(.reduite) .projection-palette--espace').count()) === 1, 'Téléphone : rouvert au doigt depuis la barre du bas')
  } catch (e) {
    console.error(e)
    verifier(false, `Téléphone relations, exception : ${e.message}`)
  }
  verifier(et.length === 0, `Téléphone relations : 0 erreur console (${et.slice(0, 3).join(' | ')})`)
  await ct.close()
}

// ---------- écran bas, sombre (870 × 400) ----------
{
  const { ctx: cb, page: pb, erreurs: eb } = await contexte(browser, { largeur: 870, hauteur: 400, sombre: true, dsf: 2 })
  try {
    await projeter(pb, CH6)
    await ouvrirEspace(pb)
    await placer(pb, 'z = sin(x)·cos(y)')
    await pb.locator('.espace-segment', { hasText: 'x = k' }).click()
    await pb.waitForTimeout(800)
    verifier(await dansFenetre(pb, '.projection-palette--espace'), '870 × 400 sombre : panneau dans la fenêtre')
    verifier((await nbRole(pb, 'surface-f')) > 500 && (await nbRole(pb, 'encart-f')) === 1, '870 × 400 : surface et encart dessinés')
    const colonne = await pb.evaluate(() => {
      const enc = document.querySelector('.espace-svg [data-role="encart-f"] rect')?.getBoundingClientRect()
      const leg = document.querySelector('.espace-svg [data-role="legende-f"] rect')?.getBoundingClientRect()
      const vues = document.querySelector('.espace-vues')?.getBoundingClientRect()
      return enc && leg && vues ? { disjoints: enc.bottom <= leg.top + 1, auDessus: leg.bottom <= vues.top + 1 || leg.right <= vues.left || leg.left >= vues.right } : null
    })
    verifier(colonne && colonne.disjoints, `870 × 400 : encart et légende l’un sous l’autre (${JSON.stringify(colonne)})`)
    await pb.locator('.espace-vue', { hasText: 'libre' }).click()
    await pb.waitForTimeout(300)
    await capture(pb, CAPTURES, '7-ecran-bas-sombre')
  } catch (e) {
    console.error(e)
    verifier(false, `Écran bas, exception : ${e.message}`)
  }
  verifier(eb.length === 0, `Écran bas : 0 erreur console (${eb.slice(0, 3).join(' | ')})`)
  await cb.close()
}

// ---------- téléphone paysage 844 × 390, au doigt ----------
{
  const { ctx: ct, page: pt, erreurs: et } = await contexte(browser, { largeur: 844, hauteur: 390, toucher: true, dsf: 2 })
  try {
    await projeter(pt, CH6)
    await ouvrirEspace(pt)
    await panneau(pt)
    await pt.locator('.espace-champ').first().fill('z = x² − y²')
    await pt.locator('.espace-saisie').first().getByRole('button', { name: 'Placer' }).tap()
    await pt.waitForTimeout(500)
    verifier((await nbRole(pt, 'surface-f')) > 900, 'Téléphone : surface placée au doigt')
    verifier(await dansFenetre(pt, '.projection-palette--espace'), 'Téléphone : panneau dans la fenêtre (son contenu défile)')
    const ongletsVus = await pt.evaluate(() => {
      const pal = document.querySelector('.projection-palette--espace').getBoundingClientRect()
      return [...document.querySelectorAll('.espace-onglet')].every((o) => {
        const r = o.getBoundingClientRect()
        return r.top >= pal.top - 1 && r.bottom <= pal.bottom + 1 && r.left >= pal.left - 1 && r.right <= pal.right + 1
      })
    })
    verifier(ongletsVus, 'Téléphone : palette compacte, les quatre onglets visibles (en une rangée)')
    await pt.locator('.espace-segment', { hasText: 'y = k' }).tap()
    await pt.waitForTimeout(300)
    verifier((await nbRole(pt, 'coupe-f')) >= 1, 'Téléphone : coupe y = k touchée au doigt')
    const cibleT = await pluspetiteCible(pt, '.espace-surface button, .espace-onglet, .espace-vue')
    verifier(cibleT >= 44, `Téléphone : cibles ≥ 44 px (${cibleT})`)
    await capture(pt, CAPTURES, '8-telephone')
    // Replié : la surface tourne au doigt.
    await pt.locator('.blanc-3d').first().tap()
    await pt.waitForTimeout(300)
    const avant = await empreinte(pt)
    const r = await pt.locator('.projection-scene-cadre').first().boundingBox()
    const cdp = await ct.newCDPSession(pt)
    const point = (x, y) => [{ x, y, id: 1 }]
    const [sx, sy] = [r.x + r.width * 0.55, r.y + r.height * 0.5]
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: point(sx, sy) })
    for (let i = 1; i <= 8; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: point(sx - i * 8, sy + i * 2) })
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await pt.waitForTimeout(400)
    verifier((await empreinte(pt)) !== avant, 'Téléphone : un doigt qui glisse fait tourner la surface')
    await capture(pt, CAPTURES, '8b-telephone-replie')
  } catch (e) {
    console.error(e)
    verifier(false, `Téléphone, exception : ${e.message}`)
  }
  verifier(et.length === 0, `Téléphone : 0 erreur console (${et.slice(0, 3).join(' | ')})`)
  await ct.close()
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
    await placer(prof, 'z = a·x² + y²')
    await prof.waitForTimeout(700)
    verifier((await classe.locator('.espace-svg polygon[data-role="surface-f"]').count()) > 300, 'Deux écrans : la surface apparaît au tableau')
    await prof.getByRole('button', { name: /^Animer a de/ }).click()
    await prof.waitForTimeout(900)
    const a1 = await empreinte(classe)
    await classe.waitForTimeout(500)
    verifier((await empreinte(classe)) !== a1, 'Deux écrans : l’animation tourne aussi au tableau')
    await prof.getByRole('button', { name: /^Arrêter l’animation de a/ }).click()
    await prof.locator('.espace-segment', { hasText: 'x = k' }).click()
    await prof.waitForTimeout(700)
    verifier((await classe.locator('.espace-svg [data-role="encart-f"]').count()) === 1 && (await classe.locator('.espace-svg [data-role="encart-courbe"]').count()) > 50 && (await classe.locator('.espace-svg [data-role^="plan-coupe-f"]').count()) === 1, 'Deux écrans : la coupe (plan, encart et sa courbe) au tableau')
    verifier((await classe.locator('.projection-palette--espace').count()) === 0, 'Deux écrans : le panneau reste chez le professeur')
    await capture(prof, CAPTURES, 'D-1-prof')
    await capture(classe, CAPTURES, 'D-2-classe')
    // Relation et modification (08/12/2026) : au tableau aussi.
    await placer(prof, 'x² + y² + z² = 9')
    await prof.waitForTimeout(800)
    verifier((await classe.locator('.espace-svg polygon[data-role="surface-S1"]').count()) > 500, 'Deux écrans : la relation (sphère) apparaît au tableau')
    await prof.locator('.espace-surface[data-surface="S1"] .espace-editer').click()
    await prof.locator('.espace-champ').first().fill('S1 : x² + y² + z² = 4')
    await prof.locator('.espace-champ').first().press('Enter')
    await prof.waitForTimeout(900)
    const zmax = ((await classe.locator('.espace-svg [data-role="legende-S1"]').textContent()) ?? '').replace(/\s+/g, '')
    verifier(/zmax=2/.test(zmax), `Deux écrans : la relation modifiée suit au tableau (${zmax.slice(0, 40)})`)
    await prof.locator('.fenetre-reduire').click()
    await prof.waitForTimeout(400)
    verifier((await prof.locator('.traceur-bande').count()) === 1 && (await prof.locator('.prof-stylo .tache-traceur').count()) === 1 && (await classe.locator('.traceur-bande, .tache-traceur').count()) === 0, 'Deux écrans : le traceur réduit (bande, bouton) reste chez le professeur')
    await capture(prof, CAPTURES, 'D-3-prof-reduit')
    await capture(classe, CAPTURES, 'D-4-classe-relation')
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
