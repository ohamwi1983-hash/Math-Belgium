/*
 * Vérification Playwright des cadres DÉPLAÇABLES du traceur 2D (11/12/2026, `lib/projection/cadres.ts`, `CadresDeplacables.tsx`) :
 * boîte de l'aire, des paramètres, d'une droite d'ajustement (lot 2) et d'une transformée (lot 3) glissées ; la pile ne saute pas ;
 * simple toucher sans effet ; Ctrl+Z (une étape par déplacement) ; double-clic (place automatique) ; Échap pendant le glissement ;
 * bornage ; clavier (flèches, Maj, Origine) ; stylo pris : on écrit par-dessus ; conservation et rechargement ; clés stables et
 * uniques ; rôle et nom accessibles ; deux écrans (le tableau suit, et l'inverse) ; export PDF relu (position respectée) ;
 * 870 × 400, 390 × 844, thème sombre ; 0 erreur console. Captures à 1 280 × 720, dsf 2.
 * NON importé par l'application.
 * Usage : PORT_VERIF=<port> node scripts/verif-projection/verif-cadres-deplacables.mjs <build> <dossier des captures>
 */
import { mkdir, stat } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { BASE, compteur, contexte, lireConserve, navigateur, projeter, serveur } from './commun.mjs'

const [, , BUILD, CAPTURES = 'captures-cadres-deplacables'] = process.argv
if (!BUILD) {
  console.error('Usage : node scripts/verif-projection/verif-cadres-deplacables.mjs <build> <captures>')
  process.exit(1)
}
await mkdir(CAPTURES, { recursive: true })
const { verifier, bilan } = compteur()
const srv = await serveur(BUILD)
const browser = await navigateur()
const CH4 = '/4e/caracteristiques-fonctions-reference/projeter'
const CLE4 = '4e/caracteristiques-fonctions-reference'
const toutesErreurs = []

const AIRE = 'tr:aa1'
const PARAMS = 'tr:cc1'
const STAT = 'tr:nmcn1'
const TRANSF = 'tr:tftf1'
const sel = (k, scene = '.projection-scene--principale') => `${scene} .traceur-boite[data-cadre="${k}"]`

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
async function tracer(p, expr) {
  await ouvrirTraceur(p)
  await p.locator('.traceur-onglet', { hasText: 'Courbes' }).click()
  await p.waitForTimeout(250)
  const champ = p.locator('.traceur-bloc--saisie .traceur-saisie').first()
  await champ.fill(expr)
  await champ.press('Enter')
  await p.waitForTimeout(400)
}
async function ecrireConserve(p, cle, d) {
  await p.evaluate(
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
}
async function rechargerEcranBlanc(p, { injecte = false } = {}) {
  await p.reload({ waitUntil: 'domcontentloaded' })
  await p.waitForSelector('.projection-scene-diapo .diapo, .projection-scene-diapo .projection-blanc', { timeout: 40000 })
  await p.waitForTimeout(1500)
  // Faux compte connecté : la version injectée dans ce navigateur est « l'autre » version (conflit 0020) — on la reprend.
  const choix = p.getByRole('button', { name: injecte ? 'Reprendre l’autre' : 'Garder celle-ci' })
  if (await choix.count()) {
    await choix.first().click()
    await p.waitForTimeout(900)
  }
  if ((await p.locator('.traceur-calque--enrichi').count()) === 0) {
    await p.keyboard.press('b')
    await p.waitForTimeout(700)
  }
  // Panneau du traceur replié : il ne cache pas les boîtes.
  if ((await p.locator('.traceur-onglet').count()) > 0) await p.keyboard.press('Escape')
  await p.waitForTimeout(300)
}
/** Page « repère » préparée : une courbe tracée à la main (la page existe), puis les outils posés dans la conservation. */
async function preparer(p) {
  await projeter(p, CH4)
  await pageRepere(p)
  await tracer(p, 'x^2')
  await p.waitForTimeout(1200)
  const d = await lireConserve(p, CLE4)
  const [cle, liste] = d.pages.find(([, l]) => l.some((e) => e.genre === 'courbe'))
  const modele = liste.find((e) => e.genre === 'courbe')
  const elements = [
    { ...modele, id: 'c1', nom: 'f', saisie: 'a*x^2+b', params: { a: { v: 1, min: -5, max: 5, pas: 0.5 }, b: { v: 1, min: -5, max: 5, pas: 0.5 } } },
    { ...modele, id: 'c2', nom: 'h', saisie: 'x/2+1', couleur: '#2f8a5f' },
    { genre: 'aire', id: 'a1', courbe: 'c2', a: 0, b: 2, integrale: false },
    { genre: 'transformee', id: 'tf1', courbe: 'c2', transformation: 'translation', params: { a: { v: 2, min: -5, max: 5, pas: 0.5 }, b: { v: 1, min: -5, max: 5, pas: 0.5 } }, animation: null, nom: 'g', couleur: '#2f8a5f' },
    { genre: 'nuage', id: 'n1', points: [[-4, -2], [-3, -1], [-2, -1.5], [-1, 0], [1, 0.5]], moindresCarres: true, correlation: true },
  ]
  await ecrireConserve(p, CLE4, { ...d, pages: d.pages.map(([k, l]) => [k, k === cle ? elements : l]) })
  await rechargerEcranBlanc(p, { injecte: true })
  return cle
}
/** Place (left, top) des boîtes, en px de la page. */
const places = (p, scene = '.projection-scene--principale') =>
  p.locator(`${scene} .traceur-boite[data-cadre]`).evaluateAll((els) => Object.fromEntries(els.map((e) => [e.dataset.cadre, [parseFloat(e.style.left), parseFloat(e.style.top)]])))
const echelleDe = async (p, scene = '.projection-scene--principale') => {
  const r = await p.locator(`${scene} .projection-scene-cadre`).first().boundingBox()
  return r.width / 1280
}
/** Glisse une boîte de (dx, dy) px DE LA PAGE ; `garder` : bouton laissé enfoncé (capture « pendant »). */
async function glisserBoite(p, k, [dx, dy], { scene, garder = false, pas = 10 } = {}) {
  const b = await p.locator(sel(k, scene)).boundingBox()
  const s = await echelleDe(p, scene)
  const [x0, y0] = [b.x + Math.min(30, b.width / 2), b.y + b.height / 2]
  await p.mouse.move(x0, y0)
  await p.mouse.down()
  for (let i = 1; i <= pas; i++) await p.mouse.move(x0 + (dx * s * i) / pas, y0 + (dy * s * i) / pas)
  if (garder) return
  await p.mouse.up()
  await p.waitForTimeout(250)
}
const proche = (a, b, tol = 2) => !!a && !!b && Math.abs(a[0] - b[0]) <= tol && Math.abs(a[1] - b[1]) <= tol
const positionsConservees = async (p) => {
  await p.waitForTimeout(1000)
  const d = await lireConserve(p, CLE4)
  const l = d?.pages.flatMap(([, x]) => x) ?? []
  return [...l].reverse().find((e) => e.genre === 'cadres')?.positions ?? null
}
/** La boîte est-elle l'élément le plus haut sous son centre (saisissable) ? */
const saisissable = (p, k) =>
  p.locator(sel(k)).evaluate((el) => {
    const r = el.getBoundingClientRect()
    const t = document.elementFromPoint(r.left + Math.min(30, r.width / 2), r.top + r.height / 2)
    return !!t && (t === el || el.contains(t))
  })

// ---------- 1 280 × 720 ----------
{
  const { ctx, page, erreurs } = await contexte(browser, { largeur: 1280, hauteur: 720, dsf: 2 })
  try {
    await preparer(page)
    const auto = await places(page)
    const cles = Object.keys(auto)
    verifier([AIRE, PARAMS, STAT, TRANSF].every((k) => k in auto), `Les quatre boîtes visées sont là (${cles.join(', ')})`)
    const cles2 = await page.locator('.projection-scene--principale .traceur-boite[data-cadre]').evaluateAll((els) => els.map((e) => e.dataset.cadre))
    verifier(new Set(cles2).size === cles2.length, 'Clés des boîtes uniques sur la page')
    await page.waitForTimeout(600)
    verifier(JSON.stringify(Object.keys(await places(page))) === JSON.stringify(cles), 'Clés stables d’un rendu à l’autre')
    // Accessibilité.
    const a11y = await page.locator(sel(AIRE)).evaluate((e) => ({ role: e.getAttribute('role'), nom: e.getAttribute('aria-label'), titre: e.title, tab: e.tabIndex, calque: e.closest('.traceur-calque')?.getAttribute('aria-hidden') }))
    verifier(a11y.role === 'button' && /^Cadre : Aire .* — déplaçable$/.test(a11y.nom ?? '') && a11y.tab === 0, `Rôle et nom : ${a11y.role} « ${a11y.nom} »`)
    verifier(/Glisser pour déplacer · double-clic : place d’origine/.test(a11y.titre), `Bulle : « ${a11y.titre} »`)
    verifier(a11y.calque === null, 'Calque interactif : plus aria-hidden (les étiquettes libres le restent une à une)')
    verifier((await page.locator('.projection-scene--principale .traceur-calque--enrichi .traceur-libre:not([aria-hidden="true"])').count()) === 0, 'Étiquettes libres aria-hidden')
    verifier(await saisissable(page, AIRE), 'Boîte de l’aire saisissable (au-dessus du repère)')
    await page.screenshot({ path: join(CAPTURES, '01-avant.png') })

    // Simple toucher : rien.
    await page.locator(sel(AIRE)).click({ position: { x: 20, y: 10 } })
    await page.waitForTimeout(700)
    verifier(proche((await places(page))[AIRE], auto[AIRE], 0) && (await positionsConservees(page)) === null, 'Simple toucher sans glisser : rien ne change, rien d’écrit')

    // Glisser la boîte de l'aire (capture pendant le glissement).
    await glisserBoite(page, AIRE, [-260, 180], { garder: true })
    await page.waitForTimeout(150)
    verifier((await page.locator(`${sel(AIRE)}.traceur-boite--glisse`).count()) === 1, 'Pendant le glissement : relief (classe « glisse »)')
    verifier((await page.locator(sel(AIRE)).evaluate((e) => getComputedStyle(e).cursor)) === 'grabbing', 'Pendant le glissement : curseur « grabbing »')
    await page.screenshot({ path: join(CAPTURES, '02-pendant.png') })
    await page.mouse.up()
    await page.waitForTimeout(300)
    let apres = await places(page)
    verifier(proche(apres[AIRE], [auto[AIRE][0] - 260, auto[AIRE][1] + 180]), `Aire glissée de (−260 ; +180) : ${auto[AIRE]} → ${apres[AIRE]}`)
    verifier(cles.filter((k) => k !== AIRE).every((k) => proche(apres[k], auto[k], 0)), 'Les autres boîtes n’ont pas bougé (la pile garde ses places)')
    verifier((await page.locator(`${sel(AIRE)}[data-deplacee]`).count()) === 1, 'Boîte marquée « déplacée »')
    let pos = await positionsConservees(page)
    verifier(proche(pos?.[AIRE], apres[AIRE], 0), `Position gardée dans la page (conservation : ${JSON.stringify(pos)})`)
    await page.screenshot({ path: join(CAPTURES, '03-apres.png') })

    // Ctrl+Z : UNE étape.
    await page.keyboard.press('Control+z')
    await page.waitForTimeout(300)
    verifier(proche((await places(page))[AIRE], auto[AIRE], 0), 'Ctrl+Z : l’aire revient à sa place automatique (une seule étape)')
    verifier((await page.locator('.projection-scene--principale .traceur-calque--enrichi .traceur-boite').count()) === cles.length, 'Ctrl+Z : aucune boîte perdue')
    await glisserBoite(page, AIRE, [-260, 180])

    // Double-clic : place automatique, puis Ctrl+Z la remet.
    await page.locator(sel(AIRE)).dblclick({ position: { x: 20, y: 10 } })
    await page.waitForTimeout(300)
    verifier(proche((await places(page))[AIRE], auto[AIRE], 0), 'Double-clic : place automatique')
    await page.keyboard.press('Control+z')
    await page.waitForTimeout(300)
    verifier(proche((await places(page))[AIRE], [auto[AIRE][0] - 260, auto[AIRE][1] + 180]), 'Ctrl+Z après le double-clic : la place choisie revient')

    // Échap pendant le glissement.
    await glisserBoite(page, PARAMS, [-300, -250], { garder: true })
    await page.keyboard.press('Escape')
    await page.waitForTimeout(200)
    await page.mouse.up()
    await page.waitForTimeout(250)
    verifier(proche((await places(page))[PARAMS], auto[PARAMS], 0), 'Échap pendant le glissement : la boîte revient, rien d’écrit')
    pos = await positionsConservees(page)
    verifier(pos && !(PARAMS in pos), 'Échap : aucune position gardée pour elle')

    // Paramètres, statistique, transformée.
    await glisserBoite(page, PARAMS, [-300, -420])
    await glisserBoite(page, STAT, [-450, -60])
    await glisserBoite(page, TRANSF, [-700, 420])
    apres = await places(page)
    verifier(proche(apres[PARAMS], [auto[PARAMS][0] - 300, auto[PARAMS][1] - 420]), `Paramètres glissés : ${auto[PARAMS]} → ${apres[PARAMS]}`)
    verifier(proche(apres[STAT], [auto[STAT][0] - 450, auto[STAT][1] - 60]), `Droite d’ajustement glissée : ${auto[STAT]} → ${apres[STAT]}`)
    verifier(proche(apres[TRANSF], [auto[TRANSF][0] - 700, auto[TRANSF][1] + 420]), `Transformée (lot 3) glissée : ${auto[TRANSF]} → ${apres[TRANSF]}`)
    verifier(cles.filter((k) => ![AIRE, PARAMS, STAT, TRANSF].includes(k)).every((k) => proche(apres[k], auto[k], 0)), 'Les boîtes restées dans la pile n’ont pas sauté')
    await page.screenshot({ path: join(CAPTURES, '04-plusieurs-deplacees.png') })

    // Bornage : la boîte reste entière dans la page.
    await glisserBoite(page, TRANSF, [-2000, 2000])
    const borne = await page.locator(sel(TRANSF)).evaluate((e) => [parseFloat(e.style.left), parseFloat(e.style.top), e.offsetWidth, e.offsetHeight])
    verifier(borne[0] === 4 && borne[1] + borne[3] <= 720 && borne[1] > 600, `Bornée dans la page : (${borne.join(', ')})`)
    await page.keyboard.press('Control+z')
    await page.waitForTimeout(250)

    // Clavier : flèches (10), Maj (1), une étape par rafale, Origine.
    await page.locator(sel(PARAMS)).focus()
    const k0 = (await places(page))[PARAMS]
    await page.keyboard.press('ArrowRight')
    await page.keyboard.press('ArrowRight')
    await page.keyboard.press('Shift+ArrowDown')
    await page.waitForTimeout(250)
    verifier(proche((await places(page))[PARAMS], [k0[0] + 20, k0[1] + 1], 0), `Clavier : → → Maj+↓ = (+20 ; +1) (${(await places(page))[PARAMS]})`)
    verifier((await page.evaluate(() => document.activeElement?.dataset?.cadre)) === PARAMS, 'Clavier : le focus reste sur la boîte (pas de diapo suivante)')
    await page.keyboard.press('Control+z')
    await page.waitForTimeout(250)
    verifier(proche((await places(page))[PARAMS], [k0[0] + 20, k0[1]], 0), 'Ctrl+Z : défait la dernière touche (une étape par appui)')
    await page.locator(sel(PARAMS)).focus()
    await page.keyboard.press('Home')
    await page.waitForTimeout(250)
    verifier(proche((await places(page))[PARAMS], auto[PARAMS], 0), 'Touche Origine : place automatique')
    await page.keyboard.press('Control+z')
    await page.waitForTimeout(250)

    // Rechargement : les positions restent.
    const avantRecharge = await places(page)
    await page.waitForTimeout(900)
    await rechargerEcranBlanc(page)
    const recharge = await places(page)
    verifier([AIRE, PARAMS, STAT, TRANSF].every((k) => proche(recharge[k], avantRecharge[k], 0)), 'Rechargement : les quatre positions sont gardées')
    verifier(JSON.stringify(Object.keys(recharge).sort()) === JSON.stringify([...cles].sort()), 'Rechargement : mêmes clés')

    // Stylo pris : on écrit par-dessus, la boîte ne bouge pas.
    await page.keyboard.press('s')
    await page.waitForTimeout(300)
    verifier((await page.locator(`${sel(AIRE)}[role="button"]`).count()) === 0, 'Stylo pris : la boîte n’est plus saisissable (ni rôle ni focus)')
    const nTraits = async () => ((await lireConserve(page, CLE4))?.pages.flatMap(([, l]) => l) ?? []).filter((e) => e.genre === undefined || e.genre === 'trait').length
    await page.waitForTimeout(900)
    const t0 = await nTraits()
    await glisserBoite(page, AIRE, [120, 40])
    await page.waitForTimeout(1000)
    verifier(proche((await places(page))[AIRE], recharge[AIRE], 0), 'Stylo : la boîte n’a pas bougé')
    verifier((await nTraits()) === t0 + 1, 'Stylo : un trait écrit par-dessus la boîte')
    await page.keyboard.press('Control+z')
    await page.keyboard.press('s')
    await page.waitForTimeout(300)
    verifier((await page.locator(`${sel(AIRE)}[role="button"]`).count()) === 1, 'Stylo reposé : la boîte redevient saisissable')
    verifier(await saisissable(page, AIRE), 'Stylo reposé : rien ne la couvre')

    // Export PDF : la position est respectée (boîte de l'aire posée dans un coin libre du graphique).
    const cur = (await places(page))[AIRE]
    await glisserBoite(page, AIRE, [820 - cur[0], 500 - cur[1]])
    const cible = (await places(page))[AIRE]
    verifier(proche(cible, [820, 500]), `Aire posée en (820 ; 500) pour l’export (${cible})`)
    await page.waitForTimeout(900)
    await reveiller(page)
    await page.getByRole('button', { name: 'Télécharger le PowerPoint ou le PDF annoté' }).click()
    const attente = page.waitForEvent('download', { timeout: 180000 })
    await page.locator('.projection-palette--export button', { hasText: /PDF/ }).first().click()
    const tel = await attente
    const pdf = join(CAPTURES, 'cadres-deplaces.pdf')
    await tel.saveAs(pdf)
    verifier((await stat(pdf)).size > 20000, 'Export PDF téléchargé')
    await page.keyboard.press('Escape')
    // Page de la page blanche : celle dont le texte invisible parle de l'aire.
    const n = Number(execFileSync('pdfinfo', [pdf]).toString().match(/Pages:\s+(\d+)/)?.[1])
    let numero = 0
    for (let i = 1; i <= n && !numero; i++) if (/Aire sous h/.test(execFileSync('pdftotext', ['-f', String(i), '-l', String(i), pdf, '-']).toString())) numero = i
    verifier(numero > 0, `Export PDF : page du repère trouvée (${numero}/${n})`)
    if (numero) {
      execFileSync('pdftoppm', ['-png', '-scale-to-x', '1280', '-scale-to-y', '720', '-f', String(numero), '-l', String(numero), '-singlefile', pdf, join(CAPTURES, '05-page-pdf')])
      // Bord orangé de la boîte de l'aire (#b65c1f) : à la place choisie, plus à la place automatique.
      const orange = await page.evaluate(
        async ({ src, choisie, auto }) => {
          const img = new Image()
          img.src = src
          await img.decode()
          const c = document.createElement('canvas')
          c.width = img.width
          c.height = img.height
          const x = c.getContext('2d')
          x.drawImage(img, 0, 0)
          const k = img.width / 1280
          const compte = ([gx, gy]) => {
            const d = x.getImageData(Math.round(gx * k), Math.round(gy * k), Math.round(120 * k), Math.round(40 * k)).data
            let n = 0
            for (let i = 0; i < d.length; i += 4) if (d[i] > 140 && d[i] - d[i + 2] > 90 && d[i + 1] > 55 && d[i + 1] < 140) n++
            return n
          }
          return { choisie: compte(choisie), auto: compte(auto) }
        },
        { src: `data:image/png;base64,${(await import('node:fs')).readFileSync(join(CAPTURES, '05-page-pdf.png')).toString('base64')}`, choisie: [cible[0] - 4, cible[1] - 4], auto: [auto[AIRE][0] - 4, auto[AIRE][1] - 4] },
      )
      verifier(orange.choisie > 20 && orange.auto < orange.choisie / 4, `Export PDF : boîte de l’aire à la place choisie (${orange.choisie} px orangés là, ${orange.auto} à la place automatique)`)
    }
    toutesErreurs.push(...erreurs)
  } catch (e) {
    verifier(false, `1 280 × 720 : ${e.message}`)
    await page.screenshot({ path: join(CAPTURES, 'erreur-1280.png') }).catch(() => {})
  } finally {
    await ctx.close()
  }
}

// ---------- deux écrans : le tableau suit (et l'inverse) ----------
{
  const { ctx, page, erreurs } = await contexte(browser, { largeur: 1280, hauteur: 720, dsf: 2 })
  try {
    await preparer(page)
    const auto = await places(page)
    await page.close()
    const prof = await ctx.newPage()
    await prof.goto(`${BASE}${CH4}?role=prof`, { waitUntil: 'domcontentloaded' })
    await prof.waitForSelector('.prof-scene .diapo, .prof-scene .projection-blanc', { timeout: 40000 })
    const classe = await ctx.newPage()
    await classe.setViewportSize({ width: 1280, height: 720 })
    await classe.goto(`${BASE}${CH4}?role=diapos`, { waitUntil: 'domcontentloaded' })
    await classe.waitForSelector('.projection-scene-diapo .diapo, .projection-scene-diapo .projection-blanc', { timeout: 40000 })
    const sans = classe.getByRole('button', { name: 'Continuer sans' })
    if (await sans.count()) await sans.click()
    await prof.waitForTimeout(800)
    await prof.bringToFront()
    if ((await prof.locator('.prof-scene .traceur-calque--enrichi').count()) === 0) {
      await prof.keyboard.press('b')
      await prof.waitForTimeout(900)
    }
    if ((await prof.locator('.traceur-onglet').count()) > 0) await prof.keyboard.press('Escape')
    await classe.waitForSelector('.traceur-boite[data-cadre]', { timeout: 15000 })
    const SP = '.prof-scene'
    const SC = '.projection-scene--principale'
    const pProf = await places(prof, SP)
    verifier(proche(pProf[AIRE], auto[AIRE], 0), 'Deux écrans : vue du professeur à la place automatique')
    await glisserBoite(prof, AIRE, [-260, 180], { scene: SP })
    await classe.waitForTimeout(600)
    const pClasse = await places(classe, SC)
    const pProf2 = await places(prof, SP)
    verifier(proche(pProf2[AIRE], [auto[AIRE][0] - 260, auto[AIRE][1] + 180]) && proche(pClasse[AIRE], pProf2[AIRE], 0), `Deux écrans : le tableau suit (prof ${pProf2[AIRE]}, classe ${pClasse[AIRE]})`)
    await classe.screenshot({ path: join(CAPTURES, '06-ecran-classe.png') })
    // Depuis le tableau (stylet du tableau) : le professeur suit.
    await classe.bringToFront()
    await glisserBoite(classe, PARAMS, [-300, -200], { scene: SC })
    await prof.waitForTimeout(600)
    verifier(proche((await places(prof, SP))[PARAMS], (await places(classe, SC))[PARAMS], 0) && !proche((await places(prof, SP))[PARAMS], auto[PARAMS], 0), 'Deux écrans : glissée au tableau, suivie chez le professeur')
    await prof.bringToFront()
    await prof.keyboard.press('Control+z')
    await classe.waitForTimeout(600)
    verifier(proche((await places(classe, SC))[PARAMS], auto[PARAMS], 0), 'Deux écrans : Ctrl+Z chez le professeur, défait au tableau aussi')
    toutesErreurs.push(...erreurs)
  } catch (e) {
    verifier(false, `Deux écrans : ${e.message}`)
  } finally {
    await ctx.close()
  }
}

// ---------- 870 × 400, 390 × 844, thème sombre ----------
for (const [largeur, hauteur, sombre, toucher] of [
  [870, 400, false, false],
  [390, 844, false, true],
  [1280, 720, true, false],
]) {
  const nom = `${largeur} × ${hauteur}${sombre ? ' sombre' : ''}`
  const { ctx, page, erreurs } = await contexte(browser, { largeur, hauteur, sombre, toucher, dsf: 2 })
  try {
    await preparer(page)
    const auto = await places(page)
    verifier(await saisissable(page, AIRE), `${nom} : boîte de l’aire saisissable`)
    await glisserBoite(page, AIRE, [-300, 150])
    const apres = await places(page)
    verifier(proche(apres[AIRE], [auto[AIRE][0] - 300, auto[AIRE][1] + 150]), `${nom} : aire glissée (${auto[AIRE]} → ${apres[AIRE]})`)
    const dedans = await page.locator(sel(AIRE)).evaluate((e) => {
      const r = e.getBoundingClientRect()
      const c = e.closest('.projection-scene-cadre').getBoundingClientRect()
      return r.left >= c.left - 1 && r.right <= c.right + 1 && r.top >= c.top - 1 && r.bottom <= c.bottom + 1
    })
    verifier(dedans, `${nom} : la boîte reste dans la scène`)
    if (sombre) {
      const fond = await page.locator(sel(AIRE)).evaluate((e) => getComputedStyle(e).backgroundColor)
      verifier(fond === 'rgb(255, 255, 255)', `${nom} : boîte toujours claire et lisible (${fond})`)
    }
    await page.screenshot({ path: join(CAPTURES, `07-${largeur}x${hauteur}${sombre ? '-sombre' : ''}.png`) })
    toutesErreurs.push(...erreurs)
  } catch (e) {
    verifier(false, `${nom} : ${e.message}`)
    await page.screenshot({ path: join(CAPTURES, `erreur-${largeur}x${hauteur}.png`) }).catch(() => {})
  } finally {
    await ctx.close()
  }
}

verifier(toutesErreurs.length === 0, `0 erreur console (${toutesErreurs.slice(0, 3).join(' | ')})`)
await browser.close()
srv.close()
process.exit(bilan() ? 1 : 0)
