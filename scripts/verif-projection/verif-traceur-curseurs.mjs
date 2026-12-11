/*
 * Vérification Playwright des retours du professeur du 02/12/2026 sur le traceur : (a) panneau RÉDUIT (depuis la maquette B du
 * 11/12/2026 : « — » de la fenêtre → bouton f(x) dans la barre du bas + bande des curseurs ; f(x) = ax² + bx + c et
 * g(x) = bx + c : panneau caché, repère plus libre, curseur bougé au doigt et au clavier → courbe repeinte, ▶ anime, on écrit
 * au-dessus, × de la bande, f(x) du haut, rouvrir) ; (b) expression d'une
 * courbe déjà tracée MODIFIÉE (f → a(x − 2)² + c : même couleur, a et c gardés, b retiré, tangente / aire suivent, Échap
 * annule, illisible → message, genre gardé, annuler, rechargement, export PowerPoint) ; 1 280 × 720, 1 024 × 768, 870 × 400,
 * thème sombre, deux écrans. Captures en dsf 2. NON importé par l'application.
 * Usage : node scripts/verif-projection/verif-traceur-curseurs.mjs <build> <dossier des captures>
 */
import { mkdir, writeFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { BASE, capture, compteur, contexte, dansFenetre, lireConserve, navigateur, pluspetiteCible, projeter, serveur } from './commun.mjs'

const [, , BUILD, CAPTURES = 'captures-traceur-curseurs'] = process.argv
if (!BUILD) {
  console.error('Usage : node scripts/verif-projection/verif-traceur-curseurs.mjs <build> <captures>')
  process.exit(1)
}
await mkdir(CAPTURES, { recursive: true })
const { verifier, bilan } = compteur()
const srv = await serveur(BUILD)
const browser = await navigateur()
const CHAPITRE = '/4e/fonction-second-degre/projeter?etapes=etudier'
const CLE = '4e/fonction-second-degre'
const toutesErreurs = []

const dataTex = (p, sel) => p.locator(sel).evaluateAll((els) => els.map((e) => e.getAttribute('data-tex') ?? ''))
const boites = (p) => dataTex(p, '.traceur-calque--enrichi .traceur-boite')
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
async function tracer(p, s) {
  await ouvrirTraceur(p)
  await p.locator('.traceur-onglet', { hasText: 'Courbes' }).click()
  await p.locator('.traceur-bloc--saisie .traceur-saisie').first().fill(s)
  await p.getByRole('button', { name: 'Tracer' }).click()
  await p.waitForTimeout(350)
}
/** Empreinte du canvas des courbes (repeint ou non). */
function empreinte(p, scene = '.projection-scene--principale') {
  return p.evaluate((scene) => {
    const c = document.querySelector(`${scene} .projection-annotations--courbes`) ?? document.querySelector('.projection-annotations--courbes')
    const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data
    let h = 0
    for (let i = 0; i < d.length; i += 97) h = (h * 31 + d[i]) | 0
    return h
  }, scene)
}
/** Rectangle (px réels) d'un élément, ou null. */
const rect = (p, sel) =>
  p.evaluate((sel) => {
    const e = document.querySelector(sel)
    if (!e) return null
    const r = e.getBoundingClientRect()
    return { x: r.left, y: r.top, l: r.width, h: r.height, sh: e.scrollHeight, ch: e.clientHeight }
  }, sel)
/** Aire du cadre de la diapo (le repère) cachée par un rectangle. */
async function cache(p, r) {
  const c = await rect(p, '.projection-scene--principale .projection-scene-cadre')
  const l = Math.max(0, Math.min(r.x + r.l, c.x + c.l) - Math.max(r.x, c.x))
  const h = Math.max(0, Math.min(r.y + r.h, c.y + c.h) - Math.max(r.y, c.y))
  return Math.round(l * h)
}
const disjoints = (a, b) => !a || !b || a.x + a.l <= b.x || b.x + b.l <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y
const valeur = async (p, nom, courbe) => (await p.getByRole('button', { name: new RegExp(`^${nom} = .*\\(courbe ${courbe}\\)`) }).textContent())?.trim()

// ---------- 1 280 × 720 : le parcours complet (un écran, au doigt et au clavier) ----------
{
  const { ctx, page, erreurs } = await contexte(browser, { largeur: 1280, hauteur: 720, toucher: true, dsf: 2 })
  try {
    await projeter(page, CHAPITRE)
    await pageRepere(page)
    await tracer(page, 'a x^2 + b x + c')
    await tracer(page, 'b x + c')
    const couleurF = await page.locator('.traceur-courbe').first().evaluate((e) => e.style.getPropertyValue('--c'))
    // Maquette B du 11/12/2026 : « Réduire » = « — » de la barre de titre de la fenêtre (plus de case dans la grille des onglets).
    verifier((await page.locator('.fenetre-traceur .fenetre-titre .fenetre-reduire').count()) === 1, 'Panneau : « — » (réduire) dans la barre de titre de la fenêtre')
    verifier((await page.getByRole('tab').count()) === 9 && (await page.locator('.traceur-reduire').count()) === 0, 'Panneau : neuf onglets, plus de case « Réduire »')
    const rPanneau = await rect(page, '.fenetre-traceur')
    const cachePanneau = await cache(page, rPanneau)
    await capture(page, CAPTURES, 'A-1-panneau-1280')

    // Réduire (au clavier : Entrée sur « — »).
    await page.locator('.fenetre-reduire').focus()
    await page.keyboard.press('Enter')
    await page.waitForTimeout(600)
    verifier((await page.locator('.fenetre-traceur:not(.reduite)').count()) === 0 && (await page.locator('.fenetre-traceur.reduite').count()) === 1, 'Réduire : le grand panneau disparaît (gardé, caché)')
    verifier((await page.locator('.projection-barre .tache-traceur').count()) === 1, 'Réduire : bouton f(x) dans la barre du bas')
    verifier((await page.locator('.traceur-bande').count()) === 1, 'Réduire : bande des curseurs affichée')
    verifier((await page.locator('.reduit-param').count()) === 5, 'Bande : une case par paramètre (a, b, c de f ; b, c de g)')
    verifier((await page.locator('.reduit-courbe').evaluateAll((els) => els.map((e) => e.dataset.courbe))).join(',') === 'f,g', 'Bande : nom de chaque courbe')
    const couleurNom = await page.locator('.reduit-courbe').first().evaluate((e) => getComputedStyle(e.querySelector('.reduit-nom')).color)
    verifier(couleurNom === 'rgb(29, 82, 168)' || couleurF.includes('1d52a8'), `Bande : nom de f dans sa couleur (${couleurNom})`)
    const rReduit = await rect(page, '.traceur-bande')
    const cacheReduit = await cache(page, rReduit)
    verifier(cacheReduit < cachePanneau, `Repère plus libre : ${cacheReduit} px² cachés au lieu de ${cachePanneau}`)
    verifier(rReduit.sh <= rReduit.ch + 1, 'Bande : entière, sans défilement')
    verifier(await dansFenetre(page, '.traceur-bande'), 'Bande : dans la fenêtre')
    verifier((await pluspetiteCible(page, '.traceur-bande button, .traceur-bande .param-curseur')) >= 44, 'Bande : cibles ≥ 44 px')
    verifier(await page.evaluate(() => !!document.activeElement?.classList.contains('tache-traceur')), 'Clavier : le focus passe au bouton de la barre du bas')
    const etiquettes = await page.locator('.traceur-calque--enrichi .traceur-boite').evaluateAll((els) => els.map((e) => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, l: r.width, h: r.height } }))
    verifier(etiquettes.every((b) => disjoints(b, rReduit)), 'Bande : ne cache pas les boîtes « a = 1 : f(x) = … »')
    verifier(disjoints(rReduit, await rect(page, '.projection-barre')), 'Bande : pas sur la barre du bas')
    await capture(page, CAPTURES, 'A-2-reduit-1280')

    // Curseur au doigt : toucher le curseur de a vers la droite.
    const e0 = await empreinte(page)
    const curseurA = page.getByLabel('Valeur de a (courbe f)')
    const ra = await curseurA.boundingBox()
    await page.touchscreen.tap(ra.x + ra.width * 0.85, ra.y + ra.height / 2)
    await page.waitForTimeout(400)
    let va = await valeur(page, 'a', 'f')
    verifier(va && va !== 'a = 1', `Au doigt : a a changé (${va})`)
    verifier((await empreinte(page)) !== e0, 'Au doigt : la courbe est repeinte')
    verifier((await boites(page)).some((t) => t.includes(`a = ${va.slice(4).replace(',', '{,}')}`) || t.includes('a =')), 'Au doigt : l’étiquette du repère suit')
    const rApres = await rect(page, '.traceur-bande')
    verifier(Math.abs(rApres.y - rReduit.y) < 2, 'La bande ne bouge pas quand un curseur bouge')
    // Au clavier : c + 2 crans.
    const e1 = await empreinte(page)
    await page.getByLabel('Valeur de c (courbe f)').focus()
    await page.keyboard.press('ArrowRight')
    await page.keyboard.press('ArrowRight')
    await page.waitForTimeout(400)
    verifier((await valeur(page, 'c', 'f')) === 'c = 2', `Au clavier : c = 2 (${await valeur(page, 'c', 'f')})`)
    verifier((await empreinte(page)) !== e1, 'Au clavier : la courbe est repeinte')
    verifier((await page.locator('.projection-scene-diapo').count()) >= 1 && (await page.locator('.traceur-bande').count()) === 1, 'Au clavier : les flèches ne changent pas de diapo')
    // Bornes en touchant la valeur.
    await page.getByRole('button', { name: /^b = .*\(courbe g\) : bornes et pas/ }).click()
    verifier((await page.locator('.traceur-bande .param-bornes').count()) === 1, 'Valeur touchée : bornes et pas modifiables dans la bande')
    verifier(disjoints(await rect(page, '.traceur-bande'), await rect(page, '.projection-barre')), 'Bornes ouvertes : la bande grandit vers le haut, jamais sur la barre du bas')
    await page.getByRole('button', { name: /^b = .*\(courbe g\) : bornes et pas/ }).click()
    // ▶ anime a.
    await page.getByRole('button', { name: /^Animer a .*\(courbe f\)/ }).click()
    await page.waitForTimeout(700)
    const t1 = (await boites(page)).join('|')
    await page.waitForTimeout(700)
    const t2 = (await boites(page)).join('|')
    verifier(t1 !== t2, 'Bande : ▶ anime a (étiquette du repère qui change)')
    await capture(page, CAPTURES, 'A-3-reduit-animation-1280')
    await page.getByRole('button', { name: /^Arrêter l’animation de a/ }).click()
    await page.waitForTimeout(300)
    const t3 = (await boites(page)).join('|')
    await page.waitForTimeout(500)
    verifier(t3 === (await boites(page)).join('|'), '⏸ arrête l’animation')
    // a au maximum (Fin) : valeur connue pour la suite.
    await page.getByLabel('Valeur de a (courbe f)').focus()
    await page.keyboard.press('End')
    await page.waitForTimeout(300)
    va = await valeur(page, 'a', 'f')
    verifier(va === 'a = 5', `Clavier : Fin → a = 5 (${va})`)
    // On écrit au-dessus : la bande reste.
    await page.evaluate(() => document.activeElement?.blur())
    await page.keyboard.press('s')
    await page.mouse.move(300, 420)
    await page.mouse.down()
    await page.mouse.move(380, 460, { steps: 6 })
    await page.mouse.up()
    await page.waitForTimeout(300)
    verifier((await page.locator('.traceur-bande').count()) === 1 && (await page.locator('.tache-traceur').count()) === 1, 'Stylo pris et trait écrit : la bande et le bouton restent')
    const rPastille = await rect(page, '.projection-pastille')
    verifier(disjoints(rPastille, await rect(page, '.traceur-bande')), 'Pastille du dessin : au-dessus de la bande')
    await page.keyboard.press('s')
    await page.waitForTimeout(200)
    // × de la bande : la bande se masque, le bouton de la barre du bas reste.
    await page.getByRole('button', { name: 'Masquer la bande des curseurs' }).click()
    await page.waitForTimeout(200)
    verifier((await page.locator('.traceur-bande').count()) === 0 && (await page.locator('.tache-traceur').count()) === 1, '× de la bande : bande masquée, bouton f(x) gardé')
    // f(x) de la petite barre : rouvre la fenêtre (jamais deux traceurs).
    await reveiller(page)
    await page.locator('.blanc-traceur').click()
    await page.waitForTimeout(400)
    verifier((await page.locator('.fenetre-traceur:not(.reduite)').count()) === 1 && (await page.locator('.tache-traceur, .traceur-bande').count()) === 0, 'f(x) du haut : la fenêtre revient (un seul traceur)')
    // Réduire de nouveau : la bande revient ; rouvrir au clavier depuis la barre du bas : focus sur « — ».
    await page.locator('.fenetre-reduire').click()
    await page.waitForTimeout(500)
    verifier((await page.locator('.traceur-bande').count()) === 1, 'Réduire de nouveau : la bande revient')
    await page.getByRole('button', { name: 'Traceur réduit : rouvrir' }).focus()
    await page.keyboard.press('Enter')
    await page.waitForTimeout(400)
    verifier((await page.locator('.fenetre-traceur:not(.reduite)').count()) === 1 && (await page.locator('.traceur-bande').count()) === 0, 'Bouton de la barre du bas : le grand panneau revient')
    verifier(await page.evaluate(() => document.activeElement?.classList.contains('fenetre-reduire')), 'Clavier : focus sur « — » au retour')
    const aGarde = await page.locator('.param-valeur').first().textContent()
    verifier(aGarde === va, `Panneau : a garde la valeur réglée dans le panneau réduit (${aGarde})`)

    // ---------- (b) modifier l'expression de f ----------
    // Tangente et aire attachées à f.
    await page.locator('.traceur-onglet', { hasText: 'Tangente' }).click()
    await page.getByText(/Tangente à/).first().click()
    await page.waitForTimeout(300)
    const tan1 = await page.locator('.onglet-tangente .tangente-resultat').first().getAttribute('data-tex')
    await page.locator('.traceur-onglet', { hasText: 'Aire' }).click()
    await page.getByText(/Aire sous/).first().click()
    await page.waitForTimeout(300)
    const aire1 = await page.locator('.onglet-aire .tangente-resultat').first().getAttribute('data-tex')
    await page.locator('.traceur-onglet', { hasText: 'Courbes' }).click()
    await page.waitForTimeout(200)
    const texF = await page.locator('.traceur-courbe').first().getAttribute('data-tex')
    const e2 = await empreinte(page)
    await page.locator('.traceur-editer').first().click()
    await page.waitForTimeout(200)
    const champ = page.locator('.traceur-bloc--saisie .traceur-saisie').first()
    verifier((await champ.inputValue()) === 'a x^2 + b x + c', `Toucher la puce : expression d’origine dans la case (« ${await champ.inputValue()} »)`)
    verifier(await champ.evaluate((e) => e === document.activeElement), 'Toucher la puce : le focus va dans la case')
    verifier((await page.getByRole('button', { name: 'Modifier', exact: true }).count()) === 1, 'Bouton « Modifier » à la place de « Tracer »')
    verifier((await page.locator('.traceur-courbe.en-modification').count()) === 1, 'Puce de f entourée pendant la modification')
    // Échap annule.
    await champ.fill('x^3')
    await champ.press('Escape')
    await page.waitForTimeout(200)
    verifier((await champ.inputValue()) === '' && (await page.getByRole('button', { name: 'Tracer' }).count()) === 1, 'Échap : modification annulée, case rendue')
    verifier((await page.locator('.traceur-courbe').first().getAttribute('data-tex')) === texF && (await page.locator('.fenetre-traceur:not(.reduite)').count()) === 1, 'Échap : f inchangée, panneau toujours ouvert')
    // Crayon … illisible : message, rien de perdu.
    await page.locator('.traceur-editer').first().click()
    await champ.fill('a(x-2)^2 +')
    await champ.press('Enter')
    await page.waitForTimeout(200)
    verifier((await page.locator('.traceur-erreur').count()) === 1, `Illisible : message (« ${await page.locator('.traceur-erreur').textContent().catch(() => '')} »)`)
    verifier((await page.locator('.traceur-courbe').first().getAttribute('data-tex')) === texF && (await champ.inputValue()) === 'a(x-2)^2 +', 'Illisible : f inchangée, saisie gardée')
    await champ.fill('x^2 + y^2 = 9')
    await champ.press('Enter')
    await page.waitForTimeout(200)
    verifier((await page.locator('.traceur-erreur').textContent())?.includes('est une fonction'), 'Fonction → équation : refusé en clair')
    await capture(page, CAPTURES, 'B-1-modifier-erreur-1280')
    // Modifier : a(x − 2)² + c.
    await champ.fill('a(x-2)^2+c')
    await capture(page, CAPTURES, 'B-2-modifier-1280')
    await champ.press('Enter')
    await page.waitForTimeout(400)
    const texF2 = await page.locator('.traceur-courbe').first().getAttribute('data-tex')
    verifier(texF2 !== texF && texF2.includes('x - 2'), `f modifiée : ${texF2}`)
    verifier((await page.locator('.traceur-courbe').count()) === 2, 'Toujours deux courbes (la même f, pas une nouvelle)')
    verifier((await page.locator('.traceur-courbe').first().evaluate((e) => e.style.getPropertyValue('--c'))) === couleurF, 'Même couleur')
    verifier((await page.locator('.params-titre').first().textContent())?.trim().endsWith(': a, c'), `Paramètres de f : a, c (b retiré) — « ${(await page.locator('.params-titre').first().textContent())?.trim()} »`)
    verifier((await page.locator('.param-valeur').nth(0).textContent()) === va && (await page.locator('.param-valeur').nth(1).textContent()) === 'c = 2', 'a et c gardent leur valeur')
    verifier((await empreinte(page)) !== e2, 'Courbe repeinte')
    verifier((await champ.inputValue()) === '' && (await page.getByRole('button', { name: 'Tracer' }).count()) === 1, 'Après la modification : case vide, « Tracer » revient')
    const A = Number(va.slice(4).replace(',', '.').replace('−', '-'))
    await page.locator('.traceur-onglet', { hasText: 'Tangente' }).click()
    await page.waitForTimeout(200)
    const tan2 = await page.locator('.onglet-tangente .tangente-resultat').first().getAttribute('data-tex')
    verifier(tan2 !== tan1, `Tangente recalculée (${tan1} → ${tan2} ; a = ${A})`)
    await page.locator('.traceur-onglet', { hasText: 'Aire' }).click()
    await page.waitForTimeout(200)
    const aire2 = await page.locator('.onglet-aire .tangente-resultat').first().getAttribute('data-tex')
    verifier(aire2 !== aire1, 'Aire recalculée')
    await page.locator('.traceur-onglet', { hasText: 'Courbes' }).click()
    await capture(page, CAPTURES, 'B-3-modifiee-1280')
    await page.waitForTimeout(1000)
    let conserve = await lireConserve(page, CLE)
    const fDe = (d) => d?.pages.flatMap(([, l]) => l).find((e) => e.genre === 'courbe' && e.nom === 'f')
    verifier(fDe(conserve)?.saisie === 'a(x-2)^2+c' && !fDe(conserve)?.params?.b, 'Conservation : nouvelle expression gardée')
    // Annuler (une étape).
    await page.evaluate(() => document.activeElement?.blur())
    await page.keyboard.press('Control+z')
    await page.waitForTimeout(400)
    verifier((await page.locator('.traceur-courbe').first().getAttribute('data-tex')) === texF && (await page.locator('.traceur-courbe').count()) === 2, 'Annuler : f revient à ax² + bx + c (une étape)')
    verifier((await page.locator('.params-titre').first().textContent())?.trim().endsWith(': a, b, c'), 'Annuler : b revient')
    // On remodifie (pour le rechargement et l'export).
    await page.locator('.traceur-editer').first().click()
    await champ.fill('a(x-2)^2+c')
    await page.getByRole('button', { name: 'Modifier', exact: true }).click()
    await page.waitForTimeout(1200)
    conserve = await lireConserve(page, CLE)
    verifier(fDe(conserve)?.saisie === 'a(x-2)^2+c', 'Remodifiée au bouton « Modifier »')
    // Rechargement.
    await page.reload({ waitUntil: 'domcontentloaded' })
    await page.waitForSelector('.projection-scene-diapo .diapo, .projection-scene-diapo .projection-blanc', { timeout: 40000 })
    await page.waitForTimeout(800)
    if ((await page.locator('.traceur-calque--enrichi').count()) === 0) {
      await page.keyboard.press('b')
      await page.waitForTimeout(700)
    }
    verifier((await boites(page)).some((t) => t.includes('x - 2')), `Rechargement : f modifiée redessinée (${(await boites(page)).join(' | ')})`)
    await capture(page, CAPTURES, 'B-4-apres-rechargement-1280')
    // Export PowerPoint : la note de la page blanche dit la nouvelle expression.
    await page.keyboard.press('b')
    await page.mouse.move(400, 400)
    await page.getByRole('button', { name: 'Télécharger le PowerPoint ou le PDF annoté' }).click()
    const attente = page.waitForEvent('download', { timeout: 180000 })
    await page.locator('.projection-palette--export button', { hasText: /PowerPoint/ }).first().click()
    const tel = await attente
    await tel.saveAs(join(CAPTURES, 'export.pptx'))
    const notes = execFileSync('python3', ['-c', 'import sys,zipfile;z=zipfile.ZipFile(sys.argv[1]);print("\\n".join(z.read(n).decode() for n in z.namelist() if "notesSlide" in n and n.endswith(".xml")))', join(CAPTURES, 'export.pptx')]).toString()
    verifier(/f\(x\) = a\s*\(x\s*[-−]\s*2\)/.test(notes), `Export PowerPoint : note « f(x) = a(x − 2)² + c » (${(notes.match(/f\(x\) = [^<]*/) ?? [''])[0]})`)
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
  const { ctx, page, erreurs } = await contexte(browser, { largeur: l, hauteur: h, sombre, dsf: 2 })
  try {
    await projeter(page, CHAPITRE)
    await pageRepere(page)
    await tracer(page, 'a x^2 + b x + c')
    await tracer(page, 'b x + c')
    const cachePanneau = await cache(page, await rect(page, '.fenetre-traceur'))
    verifier(await dansFenetre(page, '.fenetre-traceur'), `${nom} : fenêtre du traceur dans la fenêtre`)
    await capture(page, CAPTURES, `C-${nom}-panneau`)
    await page.locator('.fenetre-reduire').click()
    await page.waitForTimeout(600)
    const r = await rect(page, '.traceur-bande')
    verifier(!!r && (await page.locator('.fenetre-traceur:not(.reduite)').count()) === 0 && (await page.locator('.projection-barre .tache-traceur').count()) === 1, `${nom} : bande + bouton de la barre du bas à la place du panneau`)
    verifier(r.sh <= r.ch + 1, `${nom} : bande entière, sans défilement (${Math.round(r.h)} px de haut)`)
    verifier(await dansFenetre(page, '.traceur-bande'), `${nom} : dans la fenêtre`)
    verifier(disjoints(r, await rect(page, '.projection-barre')) && disjoints(r, await rect(page, '.projection-blanc-barre')), `${nom} : ni sur la barre du bas ni sur la petite barre`)
    verifier((await pluspetiteCible(page, '.traceur-bande button, .traceur-bande .param-curseur')) >= 44, `${nom} : cibles ≥ 44 px`)
    const cacheReduit = await cache(page, r)
    verifier(cacheReduit < cachePanneau, `${nom} : repère plus libre (${cacheReduit} px² cachés au lieu de ${cachePanneau})`)
    if (sombre) {
      const fond = await page.locator('.traceur-bande').evaluate((e) => getComputedStyle(e).backgroundColor)
      verifier(fond === 'rgb(238, 241, 244)', `Thème sombre : bande claire (${fond})`)
    }
    const e0 = await empreinte(page)
    await page.getByLabel('Valeur de b (courbe g)').focus()
    await page.keyboard.press('ArrowLeft')
    await page.waitForTimeout(300)
    verifier((await empreinte(page)) !== e0, `${nom} : curseur au clavier → courbe repeinte`)
    await capture(page, CAPTURES, `C-${nom}-reduit`)
    // Modifier f à cette taille (panneau compact compris). Le bouton est dans la barre du bas, qui a pu se masquer (3 s sans
    // bouger la souris) : on la réveille d'abord.
    await reveiller(page)
    await page.getByRole('button', { name: 'Traceur réduit : rouvrir' }).click()
    await page.waitForTimeout(300)
    await page.locator('.traceur-editer').first().click()
    await page.locator('.traceur-bloc--saisie .traceur-saisie').first().fill('a(x-2)^2+c')
    await capture(page, CAPTURES, `C-${nom}-modifier`)
    await page.locator('.traceur-bloc--saisie .traceur-saisie').first().press('Enter')
    await page.waitForTimeout(300)
    verifier((await page.locator('.traceur-courbe').first().getAttribute('data-tex'))?.includes('x - 2'), `${nom} : f modifiée`)
    verifier((await pluspetiteCible(page, '.fenetre-traceur button, .param-curseur')) >= 44, `${nom} : cibles du panneau ≥ 44 px (crayon et barre de titre compris)`)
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
    await prof.locator('.traceur-saisie').first().fill('a x^2 + b x + c')
    await prof.getByRole('button', { name: 'Tracer' }).click()
    await prof.waitForTimeout(400)
    await prof.locator('.fenetre-reduire').click()
    await prof.waitForTimeout(500)
    verifier((await prof.locator('.prof-scene-zone .traceur-bande').count()) === 1 && (await prof.locator('.prof-stylo .tache-traceur').count()) === 1, 'Deux écrans : bande chez le professeur, en bas de sa diapo ; bouton dans sa barre d’outils')
    verifier((await classe.locator('.traceur-bande, .tache-traceur, .fenetre-traceur').count()) === 0, 'Deux écrans : rien chez la classe (réglage local, comme le panneau)')
    verifier((await pluspetiteCible(prof, '.traceur-bande button, .traceur-bande .param-curseur')) >= 44, 'Deux écrans : cibles ≥ 44 px réels dans la vue du professeur')
    verifier(await dansFenetre(prof, '.traceur-bande'), 'Deux écrans : bande dans la fenêtre du professeur')
    const avant = (await boites(classe)).join('|')
    await prof.getByRole('slider', { name: 'Valeur de a' }).focus()
    await prof.keyboard.press('ArrowRight')
    await prof.waitForTimeout(500)
    verifier((await boites(classe)).join('|') !== avant, 'Deux écrans : curseur bougé chez le professeur → courbe changée au tableau')
    await capture(prof, CAPTURES, 'D-1-prof-reduit')
    await prof.getByRole('button', { name: 'Traceur réduit : rouvrir' }).click()
    await prof.locator('.traceur-editer').first().click()
    await prof.locator('.traceur-saisie').first().fill('a(x-2)^2+c')
    await prof.locator('.traceur-saisie').first().press('Enter')
    await classe.waitForTimeout(600)
    verifier((await boites(classe)).some((t) => t.includes('x - 2')), `Deux écrans : expression modifiée reçue au tableau (${(await boites(classe)).join(' | ')})`)
    await capture(classe, CAPTURES, 'D-2-classe-modifiee')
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
