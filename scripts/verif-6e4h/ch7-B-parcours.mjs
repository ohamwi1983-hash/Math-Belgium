/*
 * Vérification Playwright du chantier GÉNÉRATEURS B, 6e (4h) « Variables aléatoires et lois de probabilités » : 64gen90–64gen97
 * (15/12/2026 ; adaptation de `ch6-B-parcours.mjs`). Build de test servi en local (NODE_ENV=development … npx vite build --mode test --outDir <build>) :
 *   node scripts/verif-6e4h/ch7-B-parcours.mjs <build> [dossier des captures]
 * iPhone (390 px, clair, toucher) et 1 280 px sombre. Chaque générateur est ouvert par un `?code=` PAR VARIANTE (graine
 * fixe), puis parcouru jusqu'au bout : à chaque écran, « Aide » ouverte (deux niveaux), une saisie ILLISIBLE (« 12abc »)
 * doit être refusée avec un message au gabarit (« … non reconnu… ne compte pas comme une tentative »), puis des réponses
 * quelconques jusqu'à la clôture de l'écran (réponse révélée), corrigé détaillé visible, « Écran suivant » ; « Je bloque »
 * ouvert ⁄ fermé dès qu'il apparaît. Contrôles à chaque étape : 0 erreur console, scrollWidth = largeur, 0 .katex-error,
 * 0 « $ », 0 NaN ⁄ undefined, figures jamais rognées, en-tête « 6e (4h) — Entraînement », 0 mot interdit (Bayes,
 * continuité, Tchebychev, hypergéométrique, König, « Chapitre n », « cours, point » ; « Poisson » seulement dans 64gen95 et
 * 64gen96). Quiz 64gen97 : un thème complet (« Calculer une probabilité avec la loi normale ») et le thème Poisson.
 */
import { mkdirSync } from 'node:fs'
import { navigateur, serveur, contexte } from '../verif-projection/commun.mjs'
import * as commun from '../verif-projection/commun.mjs'

const BUILD = process.argv[2]
const CAP = process.argv[3] ?? null
if (CAP) mkdirSync(CAP, { recursive: true })
const srv = await serveur(BUILD)
const BASE = commun.BASE
const b = await navigateur()

const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'
function code(graine, idx) {
  let valeur = graine * 64 + (idx === null ? 0 : idx + 1)
  let c = ''
  for (let i = 0; i < 6; i++) {
    c = ALPHABET[valeur % 32] + c
    valeur = Math.floor(valeur / 32)
  }
  return c
}
// Saisie illisible : « abc ». « 12abc » est LU « 12 » par la lecture des copies de 6gen116–122 (« abc » pris pour une unité,
// comme « 172 cm » : `6e-6h/moteur6e/lectureVariablesAleatoires.ts`, partagée, gardée).
const ILLISIBLE = 'abc'
const DEBUG = !!process.env.DEBUG
const SEUL = process.env.SEUL ?? null
const log = (...a) => DEBUG && console.log(...a)
const VARIANTES = { '64gen90': 6, '64gen91': 6, '64gen92': 4, '64gen93': 2, '64gen94': 3, '64gen95': 5, '64gen96': 8 }
const POISSON_PERMIS = /64gen9[56]/

const bilan = { parcours: 0, ecrans: 0, controles: 0, illisiblesRefuses: 0, illisiblesAbsents: 0, aides: 0, corriges: 0, jeBloque: 0, defauts: [] }
const defaut = (m) => bilan.defauts.length < 80 && bilan.defauts.push(m)

async function controle(page, ctx) {
  bilan.controles++
  // l'accueil du quiz liste les 12 thèmes, dont « Loi de Poisson (complément) »
  const poissonPermis = POISSON_PERMIS.test(ctx) || /64gen97 (Poisson|accueil)/.test(ctx)
  const r = await page.evaluate((poissonPermis) => {
    const main = document.querySelector('main') ?? document.body
    const figs = [...document.querySelectorAll('main svg')].map((s) => s.getBoundingClientRect()).filter((r) => r.width > 150)
    const txt = main?.innerText ?? ''
    return {
      sw: document.documentElement.scrollWidth,
      w: innerWidth,
      katex: document.querySelectorAll('.katex-error').length,
      dollar: txt.includes('$'),
      nan: /NaN|undefined|Infinity|\[object/.test(txt),
      figureRognee: figs.some((f) => f.left < -1 || f.right > innerWidth + 1),
      entete: (document.querySelector('.app-eyebrow')?.textContent ?? '').trim(),
      // texte de la page SANS le sélecteur de variante du développement (build de test : il liste tout le catalogue)
      vieux: ((t) => /Chapitre \d|cours, point|Bayes|continuit|Tcheb|hypergéom|König|6gen\d/i.test(t) || (!poissonPermis && /Poisson/.test(t)))(
        document.body.innerText.replace(document.querySelector('.selecteur-variante-bloc')?.innerText ?? '\u0000', ''),
      ),
    }
  }, poissonPermis)
  if (r.sw > r.w + 1 || r.katex || r.dollar || r.nan || r.figureRognee || r.vieux || (r.entete && r.entete !== '6e (4h) — Entraînement')) defaut(`${ctx} ${JSON.stringify(r)}`)
}

const carte = (page) => page.locator('main.card')
async function visibleBouton(page, nom) {
  const l = carte(page).getByRole('button', { name: nom }).filter({ visible: true })
  return (await l.count()) ? l.first() : null
}

async function ouvrirAides(page, ctx) {
  for (let k = 0; k < 2; k++) {
    const aide = await visibleBouton(page, /^Aide/)
    if (!aide || (await aide.isDisabled())) break
    const ok = await aide.click().then(() => true, () => false)
    if (!ok) {
      await page.keyboard.press('Escape')
      break
    }
    await page.waitForTimeout(120)
    bilan.aides++
    // Sur téléphone, l'aide peut s'ouvrir dans une feuille : la refermer.
    const fermer = page.getByRole('button', { name: /Fermer/ }).filter({ visible: true })
    if (await fermer.count()) {
      await controle(page, `${ctx} aide`)
      await fermer.first().click().catch(() => {})
      await page.waitForTimeout(80)
    }
  }
}

async function jeBloque(page, ctx) {
  const jb = page.getByRole('button', { name: /^Je bloque/ }).filter({ visible: true })
  if (!(await jb.count())) return
  if (!(await jb.first().click().then(() => true, () => false))) return
  await page.waitForTimeout(250)
  bilan.jeBloque++
  await controle(page, `${ctx} je-bloque`)
  await page.keyboard.press('Escape')
  await page.waitForTimeout(120)
  const fermer = page.getByRole('dialog').getByRole('button', { name: /Fermer/ })
  if (await fermer.count()) await fermer.first().click().catch(() => {})
}

async function parcourir(page, id, ctx, cap) {
  let illisibleTeste = false
  let derniereCle = ''
  for (let pas = 0; pas < 80; pas++) {
    const fin = page.getByRole('button', { name: /^Un autre exercice$/ }).filter({ visible: true })
    if (await fin.count()) {
      await controle(page, `${ctx} fin d'exercice`)
      if (cap) await page.screenshot({ path: `${cap}-fin.png`, fullPage: true })
      return true
    }
    const suivant = (await visibleBouton(page, /^Écran suivant$/)) ?? (await visibleBouton(page, /^Nouvel exercice$/))
    if (suivant) {
      log(pas, 'suivant', await suivant.textContent())
      bilan.ecrans++
      const corrige = await page.locator('main').getByText(/Corrigé|Correction/).count()
      if (corrige) bilan.corriges++
      await controle(page, `${ctx} fin d'écran`)
      if (cap && bilan.ecrans % 3 === 1) await page.screenshot({ path: `${cap}-ecran${pas}.png`, fullPage: true })
      const nom = (await suivant.textContent()).trim()
      if (nom === 'Nouvel exercice') return true
      await suivant.click().catch(() => {})
      await page.waitForTimeout(200)
      illisibleTeste = false
      continue
    }
    const cle = await page.evaluate(() => (document.querySelector('main.card')?.innerText ?? '').slice(0, 400))
    if (cle !== derniereCle) {
      await ouvrirAides(page, ctx)
      derniereCle = cle
    }
    await jeBloque(page, ctx)
    const champs = carte(page).locator('input[type=text]:visible, input:not([type]):visible, textarea:visible')
    const n = await champs.count()
    if (n > 0 && !illisibleTeste) {
      illisibleTeste = true
      for (let i = 0; i < n; i++) await champs.nth(i).fill(ILLISIBLE)
      const v = await visibleBouton(page, /^Valider/)
      if (v && !(await v.isDisabled())) {
        await v.click().catch(() => {})
        await page.waitForTimeout(180)
        const msg = await page.locator('main').getByText(/non reconnu|ne compte pas comme une tentative/).count()
        msg ? bilan.illisiblesRefuses++ : bilan.illisiblesAbsents++
        if (!msg) defaut(`${ctx} illisible : pas de message au gabarit`)
        await controle(page, `${ctx} illisible`)
        continue
      }
    }
    // Écran « formule » (64gen77 A) : un nombre y est refusé SANS tentative (« On demande ici la formule ») ; on tape alors
    // une formule fausse pour consommer les tentatives jusqu'à la réponse révélée.
    const formule = (await page.locator('main').getByText(/On demande ici la formule/).count()) > 0
    // Écran « probabilité » : un entier y est un « arrondi trop grossier », refusé SANS tentative ; on tape une fraction fausse.
    const grossier = (await page.locator('main').getByText(/arrondi trop grossier/).count()) > 0
    // Socle combinatoire (64gen90, 64gen95) : « écris 2 décimales » est refusé SANS tentative → on tape ce nombre de décimales.
    const msgDec = ((await page.locator('main').innerText()).match(/écris (\d+) décimales/) ?? [])[1]
    const exacte = /On demande ici la valeur exacte/.test(await page.locator('main').innerText())
    for (let i = 0; i < n; i++) {
      const val = await champs.nth(i).inputValue()
      if (msgDec) await champs.nth(i).fill(`0,${'1'.repeat(Number(msgDec) - 1)}${3 + i}`)
      // « On demande ici la valeur exacte » (λ de 64gen95 : un entier proche de λ est un arrondi, refusé sans tentative)
      else if (exacte) await champs.nth(i).fill(`${17 + i}/3`)
      else if (formule) await champs.nth(i).fill('C(9;2)/C(30;4)')
      else if (grossier) await champs.nth(i).fill('1/3')
      else if (val === '' || val === ILLISIBLE) await champs.nth(i).fill(String(2 + i))
    }
    // Choix fermés : un bouton d'option non choisi (grilles d'options, vrai / faux, boutons de limite).
    const options = carte(page).locator('.options-grid button:visible, .options-grid-compact button:visible, [role=radiogroup] button:visible, .choix-graphiques button:visible, button.graphe-option:visible')
    // Un choix par GROUPE d'options (un écran peut en avoir plusieurs : limites du numérateur et du dénominateur).
    const groupes = carte(page).locator('.options-grid:visible, .options-grid-compact:visible, [role=radiogroup]:visible')
    const ng = await groupes.count()
    for (let g = 0; g < ng; g++) {
      const grp = groupes.nth(g)
      if (await grp.locator('button.toggle-active, [aria-pressed=true], [aria-checked=true]').count()) continue
      const bt = grp.locator('button:visible:not([disabled])')
      if (await bt.count()) await bt.nth(pas % Math.min(2, await bt.count())).click().catch(() => {})
    }
    if (ng === 0 && (await options.count()) > 0) await options.first().click().catch(() => {})
    // Choix par boutons radio (descriptions de l'erreur du détective) : un par groupe.
    const radios = carte(page).locator('input[type=radio]:visible')
    if ((await radios.count()) > 0 && (await carte(page).locator('input[type=radio]:checked').count()) === 0) await radios.nth(pas % 2).check({ force: true }).catch(() => {})
    const valider = await visibleBouton(page, /^Valider/)
    log(pas, 'champs', n, 'options', await options.count(), 'valider', !!valider && !(await valider.isDisabled()))
    if (valider && !(await valider.isDisabled())) {
      await valider.click().catch(() => {})
      await page.waitForTimeout(180)
      continue
    }
    // Écran sans « Valider » actif : cliquer le premier bouton d'action du cadre (choix immédiat).
    const autres = carte(page).locator('button:visible:not([disabled])')
    const k = await autres.count()
    let clique = false
    for (let i = 0; i < k; i++) {
      const t = ((await autres.nth(i).textContent()) ?? '').trim()
      if (/^Aide|Fermer|Je bloque|Écouter|Revoir|Lire ligne|Voir comment|Énoncé/.test(t)) continue
      log(pas, 'clic', t)
      await autres.nth(i).click().catch(() => {})
      clique = true
      break
    }
    await page.waitForTimeout(150)
    if (DEBUG && !clique) await page.screenshot({ path: '/tmp/claude-0/-home-user-Math-Belgium/66a25a49-cb49-5a35-985a-94043bdae42d/scratchpad/6e4h/ch7/generateurs-B/dbg.png', fullPage: true })
    if (!clique) {
      defaut(`${ctx} bloqué (aucune action) pas ${pas}`)
      return false
    }
  }
  defaut(`${ctx} parcours trop long`)
  return false
}

for (const mode of [
  { nom: 'tel-clair', largeur: 390, hauteur: 844, sombre: false, toucher: true },
  { nom: 'large-sombre', largeur: 1280, hauteur: 800, sombre: true, toucher: false },
].filter((m) => !process.env.MODE || m.nom === process.env.MODE)) {
  for (const [id, nv] of Object.entries(VARIANTES)) {
    if (SEUL && id !== SEUL) continue
    // Un contexte par générateur (mémoire du navigateur bornée).
    const { ctx, page, erreurs } = await contexte(b, mode)
    ctx.setDefaultTimeout(4000)
    for (let v = -1; v < nv; v++) {
      if (process.env.VAR && String(v) !== process.env.VAR) continue
      const c = code(4242 + v * 17, v < 0 ? null : v)
      const url = `${BASE}/entrainement/6e-4h/${id}?code=${c}`
      await page.goto(url).catch(() => {})
      await page.waitForSelector('main.card', { timeout: 20000 }).catch(() => defaut(`${id} ${c} : page non chargée`))
      await page.waitForTimeout(400)
      const ctxt = `${mode.nom} ${id} ${v < 0 ? 'libre' : `v${v}`} (${c})`
      await controle(page, `${ctxt} ouverture`)
      if (CAP && (v === -1 || v === 0)) await page.screenshot({ path: `${CAP}/${id}-${mode.nom}-${v < 0 ? 'libre' : 'v0'}.png`, fullPage: true })
      const ok = await parcourir(page, id, ctxt, CAP && v === 0 ? `${CAP}/${id}-${mode.nom}` : null).catch((e) => (defaut(`${ctxt} exception ${String(e).slice(0, 160)}`), false))
      if (ok) bilan.parcours++
      if (erreurs.length) {
        defaut(`${ctxt} console : ${erreurs.join(' | ').slice(0, 300)}`)
        erreurs.length = 0
      }
    }
    await ctx.close()
  }
  if (SEUL && SEUL !== '64gen97') continue
  const { ctx, page, erreurs } = await contexte(b, mode)
  ctx.setDefaultTimeout(4000)
  // Quiz : deux thèmes complets (9. calculer avec la loi normale ; 12. loi de Poisson, complément).
  for (const theme of ['9', '12']) {
    await page.goto(`${BASE}/entrainement/6e-4h/64gen97`)
    await page.waitForSelector('main.card')
    await controle(page, `${mode.nom} 64gen97 accueil`)
    if (CAP && theme === '9') await page.screenshot({ path: `${CAP}/64gen97-${mode.nom}-accueil.png`, fullPage: true })
    await carte(page).getByRole('button', { name: new RegExp(`^${theme}\\. `) }).click()
    let q = 0
    for (; q < 60; q++) {
      const vrai = await visibleBouton(page, /^Vrai$/)
      if (!vrai) break
      await (q % 2 ? vrai : await visibleBouton(page, /^Faux$/)).click()
      await page.waitForTimeout(120)
      const valider = page.getByRole('button', { name: /^Valider/ }).filter({ visible: true })
      if (await valider.count()) await valider.first().click()
      await page.waitForTimeout(120)
      await controle(page, `${mode.nom} 64gen97 ${theme === '12' ? 'Poisson' : 'normale'} q${q}`)
      const s = page.getByRole('button', { name: /Question suivante|Voir le résumé|Suivant|Voir le résultat/ }).filter({ visible: true })
      if (await s.count()) await s.first().click()
      await page.waitForTimeout(120)
    }
    if (CAP) await page.screenshot({ path: `${CAP}/64gen97-${mode.nom}-theme${theme}-fin.png`, fullPage: true })
    bilan.quiz = (bilan.quiz ?? '') + `${mode.nom} thème ${theme} : ${q} affirmations ; `
  }
  if (erreurs.length) defaut(`${mode.nom} 64gen97 console : ${erreurs.join(' | ').slice(0, 300)}`)
  await ctx.close()
}
console.log(JSON.stringify(bilan, null, 1))
await b.close()
srv.close()
