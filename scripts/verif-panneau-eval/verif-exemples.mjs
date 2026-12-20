/*
 * Vérification Playwright de « Voir des exemples » (20/12/2026) : panneau du professeur (feuille d'exercices, évaluation,
 * variante exclue, groupe à verdict) et assistant de l'élève (feuille « exercice par exercice », interro blanche) —
 * 1 280 px et iPhone 13, clair et sombre. NON importé par l'application.
 * Usage :
 *   NODE_ENV=development VITE_SUPABASE_URL=https://faux.supabase.co VITE_SUPABASE_ANON_KEY=sb_publishable_faux_cle_de_test_1234 \
 *     npx vite build --mode test --outDir <build>
 *   node scripts/verif-panneau-eval/verif-exemples.mjs <build> [dossier des captures]
 * Faux client et données : `scripts/verif-espace/faux-supabase.js`, `scripts/verif-espace/donnees.mjs`.
 */
import { createRequire } from 'node:module'
import { mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { demarrerServeur } from '../verif-espace/serveur.mjs'
import { MAINTENANT, donnees } from '../verif-espace/donnees.mjs'

const { chromium, devices } = createRequire('/opt/node22/lib/node_modules/')('playwright')
const ICI = dirname(fileURLToPath(import.meta.url))
const ESPACE = join(ICI, '..', 'verif-espace')
const BUILD = process.argv[2]
const CAPTURES = process.argv[3] || join(ICI, 'captures-exemples')
const PORT = Number(process.env.PORT_VERIF || 5461)
const BASE = `http://localhost:${PORT}`
if (!BUILD) {
  console.error('Usage : node scripts/verif-panneau-eval/verif-exemples.mjs <build> [captures]')
  process.exit(1)
}

let ok = 0
const echecs = []
function verifier(cond, quoi) {
  if (cond) ok++
  else {
    echecs.push(quoi)
    console.log(`  ✗ ${quoi}`)
  }
}
const mesures = []

async function contexte(browser, { mobile = false, sombre = false, prof = true } = {}) {
  const ctx = await browser.newContext({
    ...(mobile ? { ...devices['iPhone 13'], defaultBrowserType: undefined } : { viewport: { width: 1280, height: 900 } }),
    colorScheme: sombre ? 'dark' : 'light',
    locale: 'fr-BE',
    timezoneId: 'Europe/Brussels',
    deviceScaleFactor: 2,
  })
  if (prof) {
    await ctx.addInitScript(`window.__MB_DONNEES__ = ${JSON.stringify(donnees())}; window.__MB_OPTIONS__ = {};`)
    // Session stockée : les pages publiques (feuille d'un chapitre) ne démarrent le compte que s'il y en a une.
    await ctx.addInitScript(`try { if (!localStorage.getItem('math-belgium-auth')) localStorage.setItem('math-belgium-auth', '{"faux":true}') } catch {}`)
    await ctx.addInitScript({ path: join(ESPACE, 'faux-supabase.js') })
  }
  const page = await ctx.newPage()
  if (prof) await page.clock.setFixedTime(new Date(MAINTENANT))
  const erreurs = []
  page.on('console', (m) => {
    if (m.type() === 'error' && !/favicon|ERR_INVALID_URL|Failed to load resource|fonts\.g|faux\.supabase/.test(m.text())) erreurs.push(m.text())
  })
  page.on('pageerror', (e) => erreurs.push(String(e)))
  page.on('dialog', (d) => {
    erreurs.push(`fenêtre inattendue : ${d.message()}`)
    void d.dismiss()
  })
  return { ctx, page, erreurs }
}

async function aller(page, chemin, attendre, delai = 800) {
  await page.goto(`${BASE}${chemin}`, { waitUntil: 'domcontentloaded' })
  if (attendre) await page.waitForSelector(attendre, { timeout: 120000 })
  await page.waitForTimeout(delai)
}
/** Évaluation pré-sélectionnée par le lien du carnet (`?matiere=`) : le point choisi est déplié. */
async function allerEvaluation(page, chemin) {
  await aller(page, chemin, '.conc-section-tete', 1500)
  await page.locator('.conc-section', { hasText: /\d+ choisis?\b/ }).first().locator('.conc-section-tete').click()
  await page.waitForSelector('.conc-gen', { timeout: 30000 })
}
async function capture(page, nom) {
  await page.waitForTimeout(300)
  await page.screenshot({ path: join(CAPTURES, `${nom}.png`) })
}

/** Ouvre le panneau d'exemples par un bouton ; renvoie le temps jusqu'au premier énoncé rendu. */
async function ouvrir(page, bouton) {
  await bouton.scrollIntoViewIfNeeded()
  const t0 = Date.now()
  await bouton.click()
  await page.waitForSelector('.exv-fond [role="dialog"]', { timeout: 20000 })
  await page.waitForFunction(() => [...document.querySelectorAll('.exv-papier')].some((h) => h.shadowRoot?.querySelector('.papier')?.textContent?.trim()), null, { timeout: 30000 })
  return Date.now() - t0
}

/** Fait défiler le panneau jusqu'en bas (cartes paresseuses), attend que toutes les cartes aient leur énoncé. */
async function toutTirer(page) {
  for (let i = 0; i < 80; i++) {
    const fini = await page.evaluate(() => {
      const corps = document.querySelector('.exv-corps')
      corps.scrollTop += corps.clientHeight * 0.8
      return [...document.querySelectorAll('.exv-carte')].every((c) => c.querySelector('.exv-papier') || /Pas d’exemple|Aucun exemple/.test(c.textContent))
    })
    if (fini) break
    await page.waitForTimeout(350)
  }
  await page.evaluate(() => (document.querySelector('.exv-corps').scrollTop = 0))
}

/** Mesures communes du panneau ouvert. */
async function controlerPanneau(page, quoi, mobile) {
  const r = await page.evaluate(() => {
    const dlg = document.querySelector('.exv-fond [role="dialog"]')
    const cartes = [...document.querySelectorAll('.exv-carte')]
    const papiers = [...document.querySelectorAll('.exv-papier')]
    const debord = papiers.filter((h) => h.scrollWidth > h.clientWidth + 1 || (h.shadowRoot?.querySelector('.papier')?.scrollWidth ?? 0) > (h.shadowRoot?.querySelector('.papier')?.clientWidth ?? 0) + 1).length
    const katex = papiers.reduce((t, h) => t + (h.shadowRoot?.querySelectorAll('.katex-error').length ?? 0), 0)
    const svgKatexPlats = papiers.reduce((t, h) => t + [...(h.shadowRoot?.querySelectorAll('.katex svg') ?? [])].filter((g) => g.getBoundingClientRect().height < 2 || g.getBoundingClientRect().width < 2).length, 0)
    const vides = papiers.filter((h) => !h.shadowRoot?.querySelector('.papier')?.textContent?.trim()).length
    const petites = [...dlg.querySelectorAll('button')].filter((b) => b.offsetParent && b.getBoundingClientRect().height < 44).map((b) => b.textContent.trim())
    const reponse = papiers.some((h) => !!h.shadowRoot?.querySelector('.etapes, .calcul, .correction-bloc, .resultat, .carte, .qr-bloc, .pts, .niveau'))
    const fond = getComputedStyle(papiers[0] ?? document.body).backgroundColor
    return {
      modal: dlg?.getAttribute('aria-modal') === 'true',
      titre: document.getElementById(dlg?.getAttribute('aria-labelledby') ?? '')?.textContent ?? '',
      cartes: cartes.length,
      papiers: papiers.length,
      debord,
      katex,
      vides,
      svgKatexPlats,
      petites,
      reponse,
      fond,
      largeur: document.documentElement.scrollWidth,
      vue: window.innerWidth,
      basDialog: Math.round(dlg.getBoundingClientRect().bottom),
      hautVue: window.innerHeight,
      gaucheDialog: Math.round(dlg.getBoundingClientRect().left),
    }
  })
  verifier(r.modal, `${quoi} : role="dialog" aria-modal`)
  verifier(/^Exemples — /.test(r.titre), `${quoi} : titre « Exemples — … » (${r.titre})`)
  verifier(r.papiers === r.cartes && r.cartes > 0, `${quoi} : un énoncé par carte (${r.papiers}/${r.cartes})`)
  verifier(r.debord === 0, `${quoi} : aucun énoncé ne déborde (${r.debord})`)
  verifier(r.katex === 0, `${quoi} : 0 .katex-error`)
  verifier(r.vides === 0, `${quoi} : aucun énoncé vide`)
  verifier(r.svgKatexPlats === 0, `${quoi} : signes KaTeX dessinés (√ …) visibles (${r.svgKatexPlats} aplatis)`)
  verifier(!r.reponse, `${quoi} : énoncé seul (ni réponse ni corrigé)`)
  verifier(r.petites.length === 0, `${quoi} : cibles ≥ 44 px (${r.petites.join(' | ')})`)
  verifier(r.fond === 'rgb(255, 255, 255)', `${quoi} : papier blanc (${r.fond})`)
  verifier(r.largeur <= r.vue, `${quoi} : scrollWidth ${r.largeur} ≤ ${r.vue}`)
  if (mobile) verifier(Math.abs(r.basDialog - r.hautVue) <= 1 && r.gaucheDialog === 0, `${quoi} : feuille du bas (bas ${r.basDialog} / ${r.hautVue})`)
  else verifier(r.gaucheDialog > 600, `${quoi} : panneau à droite (gauche ${r.gaucheDialog})`)
  return r
}

async function texteCarte(page, i) {
  return page.evaluate((i) => document.querySelectorAll('.exv-carte')[i]?.querySelector('.exv-papier')?.shadowRoot?.textContent ?? '', i)
}

async function autreExemple(page, quoi) {
  const avant = await texteCarte(page, 0)
  await page.locator('.exv-carte').first().getByRole('button', { name: /Autre exemple/ }).click()
  await page.waitForFunction((a) => (document.querySelector('.exv-carte .exv-papier')?.shadowRoot?.textContent ?? '') !== a, avant, { timeout: 15000 }).catch(() => {})
  verifier((await texteCarte(page, 0)) !== avant, `${quoi} : « Autre exemple » change l'énoncé`)
}

async function focusEtFermeture(page, bouton, quoi) {
  // Focus piégé : 40 tabulations restent dans le panneau.
  let dehors = 0
  for (let i = 0; i < 40; i++) {
    await page.keyboard.press('Tab')
    if (!(await page.evaluate(() => !!document.activeElement?.closest('.exv-fond')))) dehors++
  }
  verifier(dehors === 0, `${quoi} : focus piégé (${dehors} sorties)`)
  verifier((await bouton.getAttribute('aria-expanded')) === 'true', `${quoi} : aria-expanded="true" pendant l'ouverture`)
  await page.keyboard.press('Escape')
  await page.waitForTimeout(250)
  verifier((await page.locator('.exv-fond').count()) === 0, `${quoi} : Échap ferme`)
  verifier(await bouton.evaluate((b) => b === document.activeElement), `${quoi} : focus rendu au bouton`)
  verifier((await bouton.getAttribute('aria-expanded')) === 'false', `${quoi} : aria-expanded="false" après`)
}

async function professeur(browser, { mobile, sombre }) {
  const suf = `${mobile ? 'telephone' : 'ordinateur'}-${sombre ? 'sombre' : 'clair'}`
  const { ctx, page, erreurs } = await contexte(browser, { mobile, sombre })
  console.log(`— professeur ${suf}`)

  // Feuille d'exercices (page d'un chapitre, professeur connecté).
  await aller(page, '/4e/statistique-descriptive/exercices', '.conc-section-tete', 1200)
  await page.getByRole('button', { name: /La boîte à moustaches/ }).first().click()
  const gen = page.locator('.conc-gen', { hasText: 'gen36' }).first()
  const bouton = gen.locator('.conc-exemples-bouton')
  verifier((await bouton.getAttribute('aria-haspopup')) === 'dialog', 'feuille : bouton « Voir des exemples » (aria-haspopup="dialog")')
  if (mobile) verifier((await bouton.boundingBox()).height >= 44, 'feuille : bouton ≥ 44 px sur téléphone')
  const pastilles = await gen.locator('.conc-var').count()
  const temps = await ouvrir(page, bouton)
  mesures.push({ quoi: `ouverture feuille gen36 ${suf}`, ms: temps })
  await toutTirer(page)
  const r = await controlerPanneau(page, `feuille ${suf}`, mobile)
  verifier(r.cartes === pastilles, `feuille : une carte par pastille (${r.cartes}/${pastilles})`)
  verifier(/Un exemple tiré au hasard pour chaque variante/.test(await page.locator('.exv-fond .carnet-panneau-resume').innerText()), 'feuille : sous-titre au vouvoiement')
  await capture(page, `prof-feuille-${suf}`)
  await autreExemple(page, 'feuille')
  // + Ajouter = clic sur la pastille.
  const carte2 = page.locator('.exv-carte').nth(1)
  await carte2.getByRole('button', { name: /Ajouter à la feuille/ }).click()
  await page.waitForTimeout(300)
  verifier(/Dans la feuille ×1/.test(await carte2.innerText()), 'feuille : « ✓ Dans la feuille ×1 » après « Ajouter »')
  verifier(await carte2.evaluate((c) => c.classList.contains('choisie')), 'feuille : carte choisie encadrée')
  await capture(page, `prof-feuille-ajoute-${suf}`)
  await focusEtFermeture(page, bouton, `feuille ${suf}`)
  verifier((await gen.locator('.conc-var').nth(1).getAttribute('aria-pressed')) === 'true', 'feuille : la pastille est choisie')
  verifier(/Sous-total : 1 exercice/.test(await gen.locator('.conc-soustotal').innerText()), 'feuille : sous-total « 1 exercice »')

  // Évaluation : gen36 pré-sélectionné par le lien du carnet (première variante).
  await allerEvaluation(page, '/evaluation?matiere=4e~statistique-descriptive:boite')
  const genE = page.locator('.conc-gen', { hasText: 'gen36' }).first()
  const boutonE = genE.locator('.conc-exemples-bouton')
  const tE = await ouvrir(page, boutonE)
  mesures.push({ quoi: `ouverture évaluation gen36 ${suf}`, ms: tE })
  await toutTirer(page)
  await controlerPanneau(page, `évaluation ${suf}`, mobile)
  verifier(/Dans l’évaluation ×1/.test(await page.locator('.exv-carte').first().innerText()), 'évaluation : variante déjà choisie « ✓ Dans l’évaluation ×1 »')
  await page.locator('.exv-carte').nth(2).getByRole('button', { name: /Ajouter à l’évaluation/ }).click()
  await page.waitForTimeout(300)
  await capture(page, `prof-evaluation-${suf}`)
  await page.keyboard.press('Escape')
  await page.waitForTimeout(300)
  const sousTotal = await genE.locator('.conc-soustotal').innerText()
  verifier(/2 exercices/.test(sousTotal) && /pts?/.test(sousTotal), `évaluation : sous-total 2 exercices et points (${sousTotal.trim()})`)
  const panneau = mobile ? null : await page.locator('.conc-recap, .conc-droite, aside').first().innerText().catch(() => '')
  if (panneau !== null) verifier(/gen36|moustaches/i.test(panneau), 'évaluation : « Mon évaluation » liste les exercices ajoutés')

  // Variante exclue (calculatrice interdite) : gen75 « quadrilatère ».
  await allerEvaluation(page, '/evaluation?matiere=4e~cercle-trigonometrique-triangles:aire-triangle')
  const gen75 = page.locator('.conc-gen', { hasText: 'gen75' }).first()
  await ouvrir(page, gen75.locator('.conc-exemples-bouton'))
  await toutTirer(page)
  const exclue = page.locator('.exv-carte.exclue')
  verifier((await exclue.count()) >= 1, 'variante exclue : carte grisée')
  if ((await exclue.count()) >= 1) {
    verifier(/Demande une calculatrice/.test(await exclue.first().innerText()), 'variante exclue : raison (« Demande une calculatrice… »)')
    verifier((await exclue.first().getByRole('button', { name: /Ajouter/ }).count()) === 0, 'variante exclue : pas de « Ajouter »')
    verifier((await exclue.first().locator('.exv-papier').count()) === 1, 'variante exclue : un exemple quand même')
  }
  await capture(page, `prof-exclue-${suf}`)
  await page.getByRole('button', { name: 'Fermer les exemples' }).click()
  await page.waitForTimeout(250)
  verifier((await page.locator('.exv-fond').count()) === 0, 'variante exclue : × ferme')

  // Groupe à verdict : gen1.
  await allerEvaluation(page, '/evaluation?matiere=4e~equations-inequations-second-degre:formule-discriminant')
  const gen1 = page.locator('.conc-gen', { hasText: 'gen1)' }).first()
  await ouvrir(page, gen1.locator('.conc-exemples-bouton'))
  await toutTirer(page)
  const note = page.locator('.exv-note')
  verifier((await note.count()) >= 1 && /le verdict change d’une question à l’autre/.test(await note.first().innerText()), 'groupe à verdict : phrase « Exemple d’une des variantes du groupe… »')
  await capture(page, `prof-groupe-${suf}`)
  await page.keyboard.press('Escape')

  verifier(erreurs.length === 0, `professeur ${suf} : 0 erreur console (${erreurs.slice(0, 3).join(' | ')})`)
  await ctx.close()
}

async function eleve(browser, { mobile, sombre }) {
  const suf = `${mobile ? 'telephone' : 'ordinateur'}-${sombre ? 'sombre' : 'clair'}`
  const { ctx, page, erreurs } = await contexte(browser, { mobile, sombre, prof: false })
  console.log(`— élève ${suf}`)
  await aller(page, '/4e/statistique-descriptive/exercices', '.eleve-carte', 1500)

  // Interro blanche (type par défaut) : un lien pour tous les types des points retenus, sans « Ajouter ».
  const lienB = page.locator('.eleve-lien-exemples').first()
  await lienB.waitFor({ timeout: 120000 })
  const tB = await ouvrir(page, lienB)
  mesures.push({ quoi: `ouverture élève interro blanche ${suf}`, ms: tB })
  await toutTirer(page)
  const rB = await controlerPanneau(page, `élève interro ${suf}`, mobile).catch(() => null)
  verifier((await page.getByRole('button', { name: /Ajouter/ }).count()) === 0, 'élève interro : aucun « Ajouter » (interro composée au temps)')
  verifier((await page.locator('.exv-intertitre').count()) >= 2, 'élève interro : intertitres par point du chapitre')
  verifier(/ton interro peut tirer/.test(await page.locator('.exv-fond .carnet-panneau-resume').innerText()), 'élève interro : sous-titre au tutoiement')
  await capture(page, `eleve-interro-${suf}`)
  await autreExemple(page, 'élève interro')
  await focusEtFermeture(page, lienB, `élève interro ${suf}`)
  void rB

  // Feuille, exercice par exercice.
  await page.getByRole('radio', { name: /feuille d.exercices/i }).first().click()
  await page.getByRole('button', { name: 'Choisir exercice par exercice' }).click()
  const notion = page.locator('.eleve-types-notion', { hasText: 'boîte à moustaches' }).first()
  const lienF = notion.locator('.eleve-lien-exemples')
  await lienF.waitFor({ timeout: 60000 })
  const tF = await ouvrir(page, lienF)
  mesures.push({ quoi: `ouverture élève feuille ${suf}`, ms: tF })
  await toutTirer(page)
  await controlerPanneau(page, `élève feuille ${suf}`, mobile)
  verifier(/Un exemple de chaque type, comme sur ta feuille/.test(await page.locator('.exv-fond .carnet-panneau-resume').innerText()), 'élève feuille : sous-titre')
  // « Choisir exercice par exercice » part de la composition en cours : certains types ont déjà 1 exercice
  // (« ✓ Dans ma feuille ×1 », sans « Ajouter »). On prend le premier type qui en a un.
  const k = await page.evaluate(() => [...document.querySelectorAll('.exv-carte')].findIndex((c) => [...c.querySelectorAll('button')].some((b) => /Ajouter à ma feuille/.test(b.textContent))))
  verifier(k >= 0, 'élève feuille : un type à ajouter')
  const carte = page.locator('.exv-carte').nth(Math.max(0, k))
  const nomType = (await carte.locator('.exv-nom').innerText()).split(' — ').pop().trim()
  const ligneType = notion.locator('.eleve-type', { hasText: nomType }).first()
  const avant = Number(await ligneType.locator('.eleve-compteur-valeur').innerText())
  await carte.getByRole('button', { name: /Ajouter à ma feuille/ }).click()
  await page.waitForTimeout(300)
  verifier(new RegExp(`Dans ma feuille ×${avant + 1}`).test(await carte.innerText()), `élève feuille : « ✓ Dans ma feuille ×${avant + 1} »`)
  await capture(page, `eleve-feuille-${suf}`)
  await page.keyboard.press('Escape')
  await page.waitForTimeout(300)
  const valeur = await ligneType.locator('.eleve-compteur-valeur').innerText()
  verifier(Number(valeur) === avant + 1, `élève feuille : compteur du type ${avant} → ${valeur} (« Un de plus »)`)
  verifier(erreurs.length === 0, `élève ${suf} : 0 erreur console (${erreurs.slice(0, 3).join(' | ')})`)
  await ctx.close()
}

await mkdir(CAPTURES, { recursive: true })
const serveur = await demarrerServeur(BUILD, PORT)
const browser = await chromium.launch()
try {
  for (const mobile of [false, true])
    for (const sombre of [false, true]) {
      const seul = process.env.SEUL
      if (!seul || seul === 'professeur') await professeur(browser, { mobile, sombre })
      if (!seul || seul === 'eleve') await eleve(browser, { mobile, sombre })
    }
} finally {
  await browser.close()
  serveur.close()
}
console.log(JSON.stringify(mesures))
console.log(`${ok} vérifications réussies, ${echecs.length} échec(s)`)
process.exit(echecs.length ? 1 : 0)
