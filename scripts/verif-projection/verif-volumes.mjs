/*
 * Vérification Playwright des VOLUMES DE RÉVOLUTION du traceur (demande du professeur du 03/12/2026) : f(x) = √x sur [0 ; 4],
 * « Faire tourner » autour de l'axe des x (8π, disques), animation de 0 à 360°, pivoter (souris, clavier), zoom, tranche
 * (disque), « Écrire l'intégrale », axe des y (cylindres, 128π/5), droite y = −1 (rondelles, 56π/3), y = 1 (la région
 * traverse l'axe : message, 23π/6), annuler, rechargement, export PDF + PowerPoint relus ; curseur animé (a·x : le volume
 * suit) ; rondelles entre y = 3 et y = x (18π, rappel « on soustrait les carrés ») à 1 024 × 768, 870 × 400 au doigt, sombre ;
 * deux écrans (solide, orientation et angle au tableau). Captures en dsf 2. NON importé par l'application.
 * Usage : node scripts/verif-projection/verif-volumes.mjs <build> <dossier des captures>
 */
import { mkdir, stat, writeFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { BASE, capture, compteur, contexte, dansFenetre, ecran, lireConserve, navigateur, pluspetiteCible, projeter, serveur } from './commun.mjs'

const [, , BUILD, CAPTURES = 'captures-volumes'] = process.argv
if (!BUILD) {
  console.error('Usage : node scripts/verif-projection/verif-volumes.mjs <build> <captures>')
  process.exit(1)
}
await mkdir(CAPTURES, { recursive: true })
const { verifier, bilan } = compteur()
const srv = await serveur(BUILD)
const browser = await navigateur()
const CHAPITRE = '/6e-6h/primitives-integrales/projeter?etapes=volumes'
const CLE = '6e-6h/primitives-integrales'
const toutesErreurs = []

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
async function bornes(p, a, b) {
  const champs = p.locator('.onglet-aire .aire-bornes input')
  await champs.nth(0).fill(String(a))
  await champs.nth(0).press('Enter')
  await champs.nth(1).fill(String(b))
  await champs.nth(1).press('Enter')
  await p.waitForTimeout(300)
}
const scene = (p, s = '') => p.locator(`${s} .revolution-scene`.trim()).first()
const attr = (p, a, s) => scene(p, s).getAttribute(a)
const resultat = (p) => p.locator('.rotation-resultat').first().getAttribute('data-tex')
const boiteVolume = (p, s = '') => p.locator(`${s} .revolution-boite--volume`.trim()).first().getAttribute('data-tex')
/** Empreinte et nombre de pixels colorés du canvas du solide (zone du cadre). */
function toile(p, s = '') {
  return p.evaluate((s) => {
    const c = document.querySelector(`${s} .revolution-toile`.trim())
    if (!c) return null
    const k = c.width / 1280
    const d = c.getContext('2d').getImageData(Math.round(250 * k), Math.round(96 * k), Math.round(790 * k), Math.round(480 * k)).data
    let h = 0
    let colores = 0
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] > 30 && !(d[i] > 230 && d[i + 1] > 230 && d[i + 2] > 230)) colores++
      if (i % 64 === 0) h = (h * 31 + d[i] + 3 * d[i + 1] + 7 * d[i + 2] + d[i + 3]) | 0
    }
    return { h, colores }
  }, s)
}
async function faireTourner(p, axe) {
  const bouton = p.locator('.rotation-faire').first()
  if (await bouton.count()) {
    await bouton.click()
    await p.waitForTimeout(200)
  }
  await p.locator('.rotation-axes').first().getByRole('radio', { name: axe }).click()
  await p.waitForTimeout(500)
}
async function poserK(p, k) {
  const champ = p.locator('.rotation-k input').first()
  await champ.fill(k)
  await champ.press('Enter')
  await p.waitForTimeout(500)
}
async function finAnimation(p, s) {
  for (let i = 0; i < 40 && (await attr(p, 'data-angle', s)) !== '360'; i++) await p.waitForTimeout(250)
}

// ---------- 1 280 × 720 : le parcours complet ----------
{
  const { ctx, page, erreurs } = await contexte(browser, { largeur: 1280, hauteur: 720, dsf: 2 })
  try {
    await projeter(page, CHAPITRE)
    await pageRepere(page)
    await tracer(page, 'sqrt(x)')
    await mode(page, 'Sous une courbe')
    await page.getByText(/^Aire sous/).click()
    await page.waitForTimeout(250)
    await bornes(page, 0, 4)
    verifier((await page.locator('.rotation-faire').count()) === 1, 'Aire posée : bouton « Faire tourner… » près de l’aire')
    await page.locator('.rotation-faire').click()
    await page.waitForTimeout(200)
    const axes = await page.locator('.rotation-axes [role="radio"]').allTextContents()
    verifier(axes.join(',') === 'axe des x,droite y = k,axe des y', `Choix de l’axe : ${axes.join(', ')}`)
    await capture(page, CAPTURES, 'V-1-choix-axe')
    await page.locator('.rotation-axes').getByRole('radio', { name: 'axe des x' }).click()
    await page.waitForTimeout(500)
    verifier((await page.locator('.revolution-scene').count()) === 1, 'Axe des x : la vue 3D remplace le repère 2D')
    verifier((await page.locator('.traceur-calque--enrichi').count()) === 0, 'Vue 3D : étiquettes du repère 2D cachées')
    let r = await resultat(page)
    verifier(r === 'V = 8\\pi \\approx 25{,}13', `Disques : y = √x sur [0 ; 4] → V = 8π ≈ 25,13 (« ${r} »)`)
    verifier((await attr(page, 'data-methode')) === 'disques', 'Méthode des disques')
    verifier(/Méthode des disques, autour de l’axe des x/.test((await page.locator('.rotation-methode').textContent()) ?? ''), 'Panneau : « Méthode des disques, autour de l’axe des x »')
    verifier((await boiteVolume(page))?.includes('8\\pi'), 'Boîte du volume au tableau : 8π')
    // Animation de 0 à 360°.
    const a1 = Number(await attr(page, 'data-angle'))
    await page.waitForTimeout(1500)
    const a2 = Number(await attr(page, 'data-angle'))
    verifier(a1 < 180 && a2 > a1, `Animation : l’angle avance (${a1}° → ${a2}°)`)
    verifier((await page.getByRole('button', { name: 'Arrêter la rotation' }).count()) === 1, 'Animation : bouton ⏸')
    await page.getByRole('button', { name: 'Arrêter la rotation' }).click()
    await capture(page, CAPTURES, 'V-2-animation')
    await page.waitForTimeout(100)
    const a3 = Number(await attr(page, 'data-angle'))
    await page.waitForTimeout(600)
    verifier(Number(await attr(page, 'data-angle')) === a3 && a3 < 360, `⏸ : l’angle s’arrête (${a3}°)`)
    const curseurAngle = page.getByRole('slider', { name: 'Angle de rotation (degrés)' })
    await curseurAngle.fill('90')
    await page.waitForTimeout(300)
    verifier((await attr(page, 'data-angle')) === '90', 'Curseur d’angle : 90°')
    await capture(page, CAPTURES, 'V-3-angle-90')
    await page.getByRole('button', { name: 'Lancer la rotation' }).click()
    await finAnimation(page)
    verifier((await attr(page, 'data-angle')) === '360', 'Animation terminée : solide complet (360°)')
    verifier((await page.getByRole('button', { name: /Rejouer la rotation/ }).count()) === 1, 'Fin : bouton « Rejouer »')
    const t0 = await toile(page)
    verifier(t0 && t0.colores > 20000, `Solide peint (${t0?.colores} pixels colorés)`)
    await capture(page, CAPTURES, 'V-4-solide-complet')
    // Pivoter à la souris, puis au clavier ; zoom à la molette.
    const th0 = Number(await attr(page, 'data-theta'))
    const [gx, gy] = await ecran(page, [640, 360])
    await page.mouse.move(gx, gy)
    await page.mouse.down()
    for (let i = 1; i <= 10; i++) await page.mouse.move(gx + i * 12, gy + i * 4)
    await page.mouse.up()
    await page.waitForTimeout(300)
    const th1 = Number(await attr(page, 'data-theta'))
    const t1 = await toile(page)
    verifier(th1 !== th0 && t1.h !== t0.h, `Glisser : le solide pivote (θ ${th0} → ${th1})`)
    verifier((await page.locator('.revolution-scene').count()) === 1, 'Glisser : on reste sur la page (pas de diapo suivante)')
    await page.locator('.revolution-geste').focus()
    await page.keyboard.press('ArrowLeft')
    await page.keyboard.press('ArrowUp')
    await page.waitForTimeout(200)
    const th2 = Number(await attr(page, 'data-theta'))
    verifier(th2 === th1 - 5 || Math.abs(th2 - th1) === 5, `Clavier : ← fait pivoter de 5° (θ ${th1} → ${th2})`)
    const z0 = Number(await attr(page, 'data-zoom'))
    await page.keyboard.press('+')
    await page.waitForTimeout(150)
    await page.mouse.move(gx, gy)
    await page.mouse.wheel(0, -300)
    await page.waitForTimeout(300)
    const z1 = Number(await attr(page, 'data-zoom'))
    verifier(z1 > z0 * 1.2, `Zoom (+ et molette) : ${z0} → ${z1}`)
    verifier((await page.locator('.revolution-scene').count()) === 1, 'Touches de la vue 3D : pas de diapo suivante')
    await reveiller(page)
    const z2 = Number(await attr(page, 'data-zoom'))
    await page.getByRole('button', { name: 'Dézoomer' }).click()
    await page.waitForTimeout(200)
    verifier(Number(await attr(page, 'data-zoom')) < z2, 'Petite barre : − dézoome le solide')
    await page.getByRole('button', { name: 'Recentrer : vue de départ du solide' }).click()
    await page.waitForTimeout(200)
    verifier((await attr(page, 'data-zoom')) === '1', 'Vue de départ : zoom 1')
    await capture(page, CAPTURES, 'V-5-pivote')
    // Tranche.
    await page.getByRole('button', { name: 'Tranche' }).click()
    await page.waitForTimeout(300)
    let tr = await page.locator('.revolution-boite--tranche').getAttribute('data-tex')
    verifier(/\\text\{rayon \} f\(x\) = \\sqrt\{2\}/.test(tr ?? '') && tr.includes('épaisseur'), `Tranche (x = 2) : « rayon f(x) = √2 », « épaisseur dx » (${tr})`)
    await page.getByRole('slider', { name: 'Abscisse de la tranche' }).fill('1')
    await page.waitForTimeout(300)
    tr = await page.locator('.revolution-boite--tranche').getAttribute('data-tex')
    verifier(tr?.startsWith('x = 1 ;') && tr.includes('f(x) = 1'), `Tranche déplacée en x = 1 : rayon 1 (${tr})`)
    await capture(page, CAPTURES, 'V-6-tranche-disque')
    // Écrire l'intégrale.
    await page.getByText('Écrire l’intégrale (au tableau)').click()
    await page.waitForTimeout(300)
    const bi = await boiteVolume(page)
    verifier(bi?.includes('\\int_{0}^{4}') && bi.includes('\\left[f(x)\\right]^{2}'), `« Écrire l’intégrale » : π∫₀⁴ [f(x)]² dx au tableau (${bi})`)

    // ----- axe des y : cylindres -----
    await faireTourner(page, 'axe des y')
    r = await resultat(page)
    verifier(r === 'V = \\frac{128\\pi}{5} \\approx 80{,}42', `Axe des y : cylindres 2π∫x√x dx = 128π/5 (« ${r} »)`)
    verifier((await attr(page, 'data-methode')) === 'cylindres', 'Méthode des cylindres')
    verifier((await attr(page, 'data-angle')) !== '360', 'Changer d’axe : l’animation repart de 0')
    await finAnimation(page)
    tr = await page.locator('.revolution-boite--tranche').getAttribute('data-tex')
    verifier(tr?.includes('\\text{rayon } x = 1') && tr.includes('\\text{hauteur } f(x) = 1'), `Tranche cylindre : rayon x, hauteur f(x) (${tr})`)
    await capture(page, CAPTURES, 'V-7-cylindres')

    // ----- droite y = −1 : rondelles -----
    await poserK(page, '−1')
    await page.locator('.rotation-axes').getByRole('radio', { name: 'droite y = k' }).click()
    await page.waitForTimeout(500)
    r = await resultat(page)
    verifier(r === 'V = \\frac{56\\pi}{3} \\approx 58{,}64', `Droite y = −1 (saisie « −1 ») : rondelles, 56π/3 (« ${r} »)`)
    verifier((await page.locator('.rotation-rappel').textContent())?.includes('On soustrait les carrés'), 'Rondelles : rappel « on soustrait les carrés » au panneau')
    verifier((await page.locator('.revolution-rappel').count()) === 1, 'Rondelles : rappel au tableau')
    await finAnimation(page)
    await capture(page, CAPTURES, 'V-8-y-moins-1')

    // ----- piège : y = 1, la région traverse l'axe -----
    await poserK(page, '1')
    r = await resultat(page)
    verifier(r === 'V = \\frac{23\\pi}{6} \\approx 12{,}04', `y = 1 (la région traverse l’axe) : solide réel 23π/6 (« ${r} »)`)
    const msg = (await page.locator('.rotation-message').allTextContents()).join(' ')
    verifier(/traverse l’axe de rotation \(la droite y = 1\)/.test(msg) && /jamais la somme/.test(msg), `Piège dit en clair (${msg.slice(0, 120)}…)`)
    verifier((await page.locator('.revolution-alerte').count()) === 1, 'Au tableau : « la région traverse l’axe »')
    await finAnimation(page)
    await capture(page, CAPTURES, 'V-9-traverse')
    // Saisie illisible : message, saisie gardée.
    await poserK(page, '2+')
    verifier((await page.locator('.rotation-k .traceur-erreur').count()) === 1 && (await page.locator('.rotation-k input').inputValue()) === '2+', 'k illisible : message, saisie gardée (jamais filtrée)')

    // ----- annuler -----
    await page.locator('.revolution-geste').focus()
    await page.evaluate(() => document.activeElement?.blur())
    await page.keyboard.press('Control+z')
    await page.waitForTimeout(400)
    r = await resultat(page)
    verifier(r === 'V = \\frac{56\\pi}{3} \\approx 58{,}64', `Annuler : retour à y = −1 (« ${r} »)`)
    await page.locator('.rotation-retirer').click()
    await page.waitForTimeout(400)
    verifier((await page.locator('.revolution-scene').count()) === 0 && (await page.locator('.rotation-faire').count()) === 1, 'Retirer la rotation : retour au repère 2D')
    await page.keyboard.press('Control+z')
    await page.waitForTimeout(400)
    verifier((await resultat(page)) === 'V = \\frac{56\\pi}{3} \\approx 58{,}64', 'Annuler : la rotation revient')
    await page.locator('.rotation-voir').click()
    await page.waitForTimeout(300)
    verifier((await page.locator('.revolution-scene').count()) === 1, '« Voir le solide » : la vue 3D revient')
    await page.locator('.rotation-axes').getByRole('radio', { name: 'axe des x' }).click()
    await finAnimation(page)
    await page.getByRole('button', { name: 'Repère 2D', exact: true }).click()
    await page.waitForTimeout(300)
    verifier((await page.locator('.revolution-scene').count()) === 0 && (await page.locator('.traceur-calque--enrichi').count()) === 1, '« Repère 2D » : retour simple au repère')
    await page.locator('.rotation-voir').click()
    await page.waitForTimeout(400)

    // ----- conservation, rechargement -----
    await page.waitForTimeout(1200)
    const d = await lireConserve(page, CLE)
    const aire = d?.pages.flatMap(([, l]) => l).find((e) => e.genre === 'aire')
    const blanche = Object.values(d?.blanches ?? {}).flat().find((b) => b.revolution)
    verifier(aire?.rotation?.axe === 'x' && aire.rotation.integrale === true, `Conservation : rotation de l’aire gardée (${JSON.stringify(aire?.rotation)})`)
    verifier(blanche?.revolution?.ouverte === true && blanche.revolution.aire === aire?.id, 'Conservation : vue du solide gardée')
    const avant = await boiteVolume(page)
    await page.reload({ waitUntil: 'domcontentloaded' })
    await page.waitForSelector('.projection-scene-diapo .diapo, .projection-scene-diapo .projection-blanc', { timeout: 40000 })
    await page.waitForTimeout(800)
    if ((await page.locator('.revolution-scene').count()) === 0) {
      await page.keyboard.press('b')
      await page.waitForTimeout(700)
    }
    verifier((await page.locator('.revolution-scene').count()) === 1 && (await boiteVolume(page)) === avant, `Rechargement : le solide revient à l’identique (${await boiteVolume(page).catch(() => '?')})`)
    verifier((await attr(page, 'data-angle')) === '360', 'Rechargement : solide complet, animation arrêtée')
    await capture(page, CAPTURES, 'V-10-apres-rechargement')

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
    verifier(/V \(rotation de l’aire sous f autour de l’axe des x, méthode des disques\) : π ∫ de 0 à 4 \[f\(x\)\]² dx = 8π ≈ 25,13/.test(notes), `PowerPoint : calcul du volume dans les notes (${(notes.match(/V \(rotation[^<]*/) ?? ['absent'])[0]})`)
    const texte = execFileSync('pdftotext', [join(CAPTURES, 'export.pdf'), '-']).toString()
    verifier(/V \(rotation de l'aire sous f autour de l'axe des x, méthode des disques\) : pi intégrale de 0 à 4 \[f\(x\)\]² dx = 8pi environ 25,13/.test(texte), `PDF : calcul du volume dans le texte (${(texte.match(/V \(rotation[^\n]*/) ?? ['absent'])[0]})`)
    const n = Number(execFileSync('pdfinfo', [join(CAPTURES, 'export.pdf')]).toString().match(/Pages:\s+(\d+)/)?.[1])
    let pageVol = 0
    for (let i = 1; i <= n && !pageVol; i++) if (/V \(rotation/.test(execFileSync('pdftotext', ['-f', String(i), '-l', String(i), join(CAPTURES, 'export.pdf'), '-']).toString())) pageVol = i
    verifier(pageVol > 0, `PDF : page du solide trouvée (${pageVol})`)
    if (pageVol) execFileSync('pdftoppm', ['-png', '-r', '100', '-f', String(pageVol), '-l', String(pageVol), join(CAPTURES, 'export.pdf'), join(CAPTURES, 'pdf-solide')])
    // Image du PowerPoint de la page du solide : la plus grosse image (le solide peint), extraite pour relecture.
    execFileSync('python3', ['-c', 'import sys,zipfile,os;z=zipfile.ZipFile(sys.argv[1]);m=[n for n in z.namelist() if n.startswith("ppt/media/")];b=max(m,key=lambda n:z.getinfo(n).file_size);open(os.path.join(sys.argv[2],"pptx-plus-grande-image"+os.path.splitext(b)[1]),"wb").write(z.read(b))', join(CAPTURES, 'export.pptx'), CAPTURES])
    await page.keyboard.press('Escape')
  } catch (e) {
    console.error(e)
    verifier(false, `Exception 1 280 × 720 : ${e.message}`)
    await page.screenshot({ path: join(CAPTURES, 'erreur-1280.png') }).catch(() => {})
  }
  toutesErreurs.push(...erreurs)
  await ctx.close()
}

// ---------- curseur animé : le solide suit ----------
{
  const { ctx, page, erreurs } = await contexte(browser, { largeur: 1280, hauteur: 720, dsf: 1 })
  try {
    await projeter(page, CHAPITRE)
    await pageRepere(page)
    await tracer(page, 'a*x')
    await mode(page, 'Sous une courbe')
    await page.getByText(/^Aire sous/).click()
    await page.waitForTimeout(250)
    await bornes(page, 0, 3)
    await faireTourner(page, 'axe des x')
    verifier((await resultat(page)) === 'V = 9\\pi \\approx 28{,}27', 'a = 1 : cône 9π')
    await finAnimation(page)
    await onglet(page, 'Courbes')
    await page.getByRole('button', { name: /^Animer a/ }).click()
    await page.waitForTimeout(700)
    const v1 = await boiteVolume(page)
    const t1 = await toile(page)
    await page.waitForTimeout(900)
    const v2 = await boiteVolume(page)
    const t2 = await toile(page)
    verifier(!!v1 && !!v2 && v1 !== v2 && t1.h !== t2.h, `▶ a : le solide et son volume suivent (${v1} → ${v2})`)
    await capture(page, CAPTURES, 'V-11-curseur-anime')
    await page.getByRole('button', { name: /^Arrêter l’animation de a/ }).click()
  } catch (e) {
    console.error(e)
    verifier(false, `Exception curseur animé : ${e.message}`)
    await page.screenshot({ path: join(CAPTURES, 'erreur-curseur.png') }).catch(() => {})
  }
  toutesErreurs.push(...erreurs)
  await ctx.close()
}

// ---------- autres tailles, thème sombre : rondelles (exemple du cours) ----------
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
    await tracer(page, '3')
    await tracer(page, 'x')
    await mode(page, 'Entre deux courbes')
    await bornes(page, 0, 3).catch(() => {})
    if ((await page.locator('.rotation-faire').count()) === 0) {
      await page.getByText(/^Aire entre/).click()
      await page.waitForTimeout(300)
      await bornes(page, 0, 3)
    }
    const bouton = page.locator('.rotation-faire')
    if (l === 870) await bouton.tap()
    else await bouton.click()
    await page.waitForTimeout(200)
    const axe = page.locator('.rotation-axes').getByRole('radio', { name: 'axe des x' })
    if (l === 870) await axe.tap()
    else await axe.click()
    await page.waitForTimeout(500)
    const r = await resultat(page)
    verifier(r === 'V_{1} = 18\\pi \\approx 56{,}55', `${nom} : rondelles entre y = 3 et y = x → 18π (« ${r} »)`)
    verifier((await page.locator('.rotation-rappel').count()) === 1, `${nom} : rappel « on soustrait les carrés »`)
    await finAnimation(page)
    verifier(await dansFenetre(page, '.revolution-barre'), `${nom} : barre du solide dans la fenêtre`)
    verifier((await pluspetiteCible(page, '.revolution-barre button, .revolution-barre input')) >= 44, `${nom} : cibles de la barre ≥ 44 px`)
    await ouvrirTraceur(page)
    verifier((await pluspetiteCible(page, '.rotation-bloc button')) >= 44, `${nom} : cibles du bloc « Faire tourner » ≥ 44 px`)
    verifier(await dansFenetre(page, '.projection-palette--traceur'), `${nom} : panneau dans la fenêtre`)
    const deborde = await page.evaluate(() => {
      const p = document.querySelector('.projection-palette--traceur')
      return p ? p.scrollWidth > p.clientWidth + 1 : true
    })
    verifier(!deborde, `${nom} : pas de défilement horizontal du panneau`)
    if (l === 870) {
      // Pivoter au doigt.
      const th0 = await attr(page, 'data-theta')
      const [x0, y0] = await ecran(page, [700, 330])
      const cdp = await ctx.newCDPSession(page)
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x0, y: y0 }] })
      for (let i = 1; i <= 8; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x0 + i * 8, y: y0 }] })
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
      await page.waitForTimeout(300)
      verifier((await attr(page, 'data-theta')) !== th0, `${nom} : pivoter au doigt (θ ${th0} → ${await attr(page, 'data-theta')})`)
    }
    if (sombre) {
      const fond = await page.locator('.revolution-scene').evaluate((e) => getComputedStyle(e).backgroundColor)
      verifier(fond === 'rgb(255, 255, 255)', `Thème sombre : scène claire (${fond})`)
    }
    await capture(page, CAPTURES, `C-${nom}-panneau`)
    // Panneau réduit : le solide entier se voit.
    await page.locator('.traceur-reduire').click().catch(() => {})
    await page.waitForTimeout(900)
    const chevauche = await page.evaluate(() => {
      const a = document.querySelector('.revolution-boite--volume')?.getBoundingClientRect()
      const b = document.querySelector('.traceur-reduit-hote')?.getBoundingClientRect()
      if (!a || !b || b.height === 0) return false
      return !(a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top)
    })
    verifier(!chevauche, `${nom} : panneau réduit (curseurs seuls) et boîte du volume sans chevauchement`)
    await page.getByRole('button', { name: 'Tranche' }).click()
    await page.waitForTimeout(300)
    const tr = await page.locator('.revolution-boite--tranche').getAttribute('data-tex')
    verifier(tr?.includes('rayon extérieur') && tr.includes('rayon intérieur'), `${nom} : tranche = rondelle, rayons extérieur et intérieur nommés (${tr})`)
    await capture(page, CAPTURES, `C-${nom}-solide`)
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
    await tracer(prof, 'x')
    await mode(prof, 'Sous une courbe')
    await prof.getByText(/^Aire sous/).click()
    await prof.waitForTimeout(250)
    await bornes(prof, 0, 3)
    await faireTourner(prof, 'axe des x')
    await classe.waitForTimeout(900)
    verifier((await classe.locator('.revolution-scene').count()) === 1, 'Deux écrans : le solide au tableau')
    const ac = Number(await attr(classe, 'data-angle'))
    verifier(ac > 0 && ac < 360, `Deux écrans : l’animation tourne aussi au tableau (${ac}°)`)
    await finAnimation(prof)
    await finAnimation(classe)
    verifier((await boiteVolume(classe)) === (await boiteVolume(prof)) && (await boiteVolume(classe))?.includes('9\\pi'), `Deux écrans : même volume au tableau (${await boiteVolume(classe)})`)
    const [gx, gy] = await ecran(prof, [640, 360], '.prof-scene')
    await prof.mouse.move(gx, gy)
    await prof.mouse.down()
    for (let i = 1; i <= 8; i++) await prof.mouse.move(gx - i * 10, gy)
    await prof.mouse.up()
    await prof.waitForTimeout(700)
    verifier((await attr(classe, 'data-theta')) === (await attr(prof, 'data-theta')), `Deux écrans : orientation partagée (θ = ${await attr(classe, 'data-theta')})`)
    verifier((await classe.locator('.revolution-barre, .projection-palette--traceur').count()) === 0, 'Deux écrans : barre et panneau restent chez le professeur')
    const tc = await toile(classe)
    verifier(tc && tc.colores > 10000, `Deux écrans : solide peint au tableau (${tc?.colores})`)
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
