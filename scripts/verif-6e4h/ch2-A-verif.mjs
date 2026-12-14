/*
 * Vérification Playwright des générateurs 64gen16–64gen21 (6e (4h), « Intégrales et primitives », chantier GÉNÉRATEURS A du
 * chapitre 2, 14/12/2026 ; même parcours que `A-verif.mjs` du chapitre 1). Build de test servi en local :
 *   NODE_ENV=development VITE_SUPABASE_URL=… npx vite build --mode test --outDir <build>
 *   node scripts/verif-6e4h/ch2-A-verif.mjs <build> [dossier des captures]
 * Chaque variante est ouverte par son `?code=` (deux graines) à 390 px (iPhone 13, clair, toucher) et à 1 280 px (sombre).
 * Parcours de TOUS les écrans : aides ouvertes (deux niveaux), une saisie illisible (« abc » : message au gabarit, aucune
 * tentative), puis des réponses fausses jusqu'à la réponse révélée (corrigé « comme au tableau » affiché, « Je bloque »
 * proposé après deux essais), « Écran suivant » jusqu'à « Nouvel exercice » ; choix fermés : une option. En-tête 6e (4h),
 * sous-titre du chapitre, sélecteur de variantes = catalogue réduit. Contrôles : 0 erreur console, scrollWidth = largeur,
 * 0 .katex-error, 0 « $ », 0 NaN / undefined, figures non rognées (SVG dans la carte), jamais de constante d'intégration C
 * (k en 6e (4h), 14/12/2026 : source TeX des formules et texte de l'écran).
 */
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { devices } from 'playwright'
import { navigateur, serveur } from '../verif-projection/commun.mjs'
import * as commun from '../verif-projection/commun.mjs'

const BUILD = process.argv[2]
const CAP = process.argv[3] ?? null
const SEUL = process.env.SEUL ?? null
if (CAP) mkdirSync(CAP, { recursive: true })

const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'
function encoderCode(graine, vi) {
  const v = vi === null ? 0 : vi + 1
  let valeur = (graine & 0x7fffff) * 32 + v
  let code = ''
  for (let i = 0; i < 6; i++) {
    code = ALPHABET[valeur % 32] + code
    valeur = Math.floor(valeur / 32)
  }
  return code
}
const GENS = { '64gen16': 12, '64gen17': 4, '64gen18': 5, '64gen19': 10, '64gen20': 6, '64gen21': 7 }

const srv = await serveur(BUILD)
const BASE = commun.BASE
const b = await navigateur()
const bilan = { parcours: 0, ecrans: 0, illisibles: 0, reveles: 0, corriges: 0, jeBloque: 0, aides: 0, defauts: [] }
const defaut = (d) => (console.log('! ' + d), bilan.defauts.push(d))

const C_CONSTANTE_TEX = /\+\s*C(?![A-Za-z(′'_])|(?<![A-Za-z\\{])C\s*=|=\s*C(?![A-Za-z(′'_])/

async function controle(page, ctx) {
  const r = await page.evaluate(() => {
    const main = document.querySelector('main.card') ?? document.querySelector('main')
    const texte = main?.innerText ?? ''
    const carte = main?.getBoundingClientRect()
    const rognes = [...(main?.querySelectorAll('svg') ?? [])].filter((s) => {
      const r = s.getBoundingClientRect()
      return r.width > 40 && carte && (r.right > carte.right + 2 || r.left < carte.left - 2)
    }).length
    // Constante d'intégration (14/12/2026) : k en 6e (4h), jamais C — source TeX des formules et texte de l'écran.
    const tex = [...(main?.querySelectorAll('annotation[encoding="application/x-tex"]') ?? [])].map((x) => x.textContent ?? '')
    return { sw: document.documentElement.scrollWidth, w: innerWidth, katex: document.querySelectorAll('.katex-error').length, dollar: /\$/.test(texte), nan: /NaN|undefined|\[object/.test(texte), rognes, tex }
  })
  const c = r.tex.find((t) => C_CONSTANTE_TEX.test(t)) ?? (await page.evaluate(() => (document.querySelector('main')?.innerText ?? '').match(/(?:constante|lettre|isole[rz]?|en|de) C(?![\p{L}\d(′'_])/u)?.[0] ?? null))
  if (c) defaut(`${ctx} : constante d'intégration C (« ${c.slice(0, 80)} »)`)
  if (r.sw > r.w + 1) defaut(`${ctx} : scrollWidth ${r.sw} > ${r.w}`)
  if (r.katex) defaut(`${ctx} : ${r.katex} .katex-error`)
  if (r.dollar) defaut(`${ctx} : « $ » visible`)
  if (r.nan) defaut(`${ctx} : NaN / undefined visible`)
  if (r.rognes) defaut(`${ctx} : ${r.rognes} figure(s) qui sortent de la carte`)
}

async function parcourir(page, ctx, capture) {
  const carte = page.locator('body')
  for (let ecran = 0; ecran < 12; ecran++) {
    const suivant = page.getByRole('button', { name: /Écran suivant|Nouvel exercice|Exercice suivant|Un autre exercice/ })
    // aides (deux niveaux)
    const aide = carte.getByRole('button', { name: /^Aide/ }).first()
    for (let k = 0; k < 2; k++) if (await aide.isVisible().catch(() => false)) { await aide.click().catch(() => {}); bilan.aides++; await page.waitForTimeout(80) }
    // téléphone : l'aide s'ouvre en feuille du bas — la refermer
    const fermer = page.getByRole('button', { name: /^Fermer$/ }).first()
    if (await fermer.isVisible().catch(() => false)) await fermer.click().catch(() => {})
    // ensemble construit : « Intervalle(s) » ouvre les champs de bornes
    const intervalles = carte.locator('button, [role="radio"], label', { hasText: 'Intervalle(s)' }).first()
    if (await intervalles.isVisible().catch(() => false)) {
      await intervalles.click().catch(() => {})
      await page.waitForTimeout(700)
      // crochets à choisir (« ? » des bornes, `MorceauFractionInput`)
      for (let k = 0; k < 6; k++) {
        const q = page.locator('.bracket-btn:visible', { hasText: /^\s*\?\s*$/ }).first()
        if (!(await q.count())) break
        await q.click().catch(() => {})
        await page.waitForTimeout(120)
      }
      await page.waitForTimeout(150)
    }
    const champs = carte.locator('input[type="text"]:visible, input:not([type]):visible')
    const nChamps = await champs.count()
    const valider = carte.getByRole('button', { name: /^Valider/ }).first()
    if (nChamps > 0) {
      // saisie illisible : message au gabarit, aucune tentative
      for (let i = 0; i < nChamps; i++) await champs.nth(i).fill('abc')
      if (await valider.isEnabled().catch(() => false)) {
        await valider.click()
        await page.waitForTimeout(150)
        const t = await carte.innerText()
        if (/non reconnue? ?:|ne compte pas comme une tentative/i.test(t)) bilan.illisibles++
        else if (!(await suivant.isVisible().catch(() => false))) defaut(`${ctx} écran ${ecran + 1} : « abc » sans message d'illisible`)
      }
      // réponses fausses jusqu'à la révélation
      // réponses fausses de formes variées (nombre, équation, expression) : une forme illisible pour l'écran ne compte pas,
      // on passe à la suivante ; une forme lisible est gardée jusqu'à la réponse révélée.
      const FORMES = [(v) => String(v), (v) => `x = ${v}`, (v) => `${v}*t^2+t+1=0`, (v) => `(x+${v})*ln(2)=x*ln(3)`, (v) => `${v}x + 1`]
      let f = 0
      for (let essai = 0; essai < 14 && f < FORMES.length && !(await suivant.isVisible().catch(() => false)); essai++) {
        const n = await champs.count()
        for (let i = 0; i < n; i++) await champs.nth(i).fill(FORMES[f]((i + 1) * 1000 + essai))
        if (!(await valider.isEnabled().catch(() => false))) break
        await valider.click()
        await page.waitForTimeout(150)
        if (/non reconnue? ?:/i.test(await carte.innerText())) f++
        if (await page.getByRole('button', { name: /Je bloque/ }).isVisible().catch(() => false)) bilan.jeBloque++
      }
    }
    if (!(await suivant.isVisible().catch(() => false))) {
      // choix fermé, ensemble construit ou écran sans champ texte : une option, puis Valider
      const options = carte.locator('.options-grid button:visible, .options-grid-compact button:visible, button.toggle:visible')
      if (await options.count()) await options.first().click().catch(() => {})
      // écrans propres aux copies du chapitre 2 : une rangée « croissante ⁄ décroissante » par intervalle (64gen18), lignes de
      // la copie « Ligne n » puis descriptions de l'erreur (64gen21) — une réponse par rangée, puis Valider.
      if (!(await valider.isEnabled().catch(() => false))) {
        const rangees = carte.locator('main button:visible', { hasText: /croissante/ }).filter({ hasNotText: /décroissante/ })
        for (let k = 0; k < (await rangees.count()); k++) await rangees.nth(k).click().catch(() => {})
      }
      if (!(await valider.isEnabled().catch(() => false))) {
        const boutons = carte.locator('main button:visible').filter({ hasNotText: /^\s*(Aide|Valider|Écouter|Écran suivant|Lire ligne par ligne|Nouvel exercice|Fermer|Je bloque)/ })
        for (let k = 0; k < (await boutons.count()) && !(await valider.isEnabled().catch(() => false)); k++) {
          const t = (await boutons.nth(k).innerText().catch(() => '')).trim()
          if (!t || /variante|^\?$|^Aa$/.test(t)) continue
          await boutons.nth(k).click().catch(() => {})
        }
      }
      const vide = carte.getByRole('button', { name: /∅|vide/ }).first()
      if (!(await valider.isEnabled().catch(() => false)) && (await vide.isVisible().catch(() => false))) await vide.click().catch(() => {})
      for (let essai = 0; essai < 4 && !(await suivant.isVisible().catch(() => false)); essai++) {
        if (!(await valider.isEnabled().catch(() => false))) {
          const rIR = carte.getByRole('button', { name: /ℝ \(tout\)|ℝ/ }).first()
          if (await rIR.isVisible().catch(() => false)) await rIR.click().catch(() => {})
        }
        if (!(await valider.isEnabled().catch(() => false))) break
        await valider.click()
        await page.waitForTimeout(150)
      }
    }
    if (!(await suivant.isVisible().catch(() => false))) {
      defaut(`${ctx} écran ${ecran + 1} : bloqué (aucun « Écran suivant »)`)
      if (capture) await page.screenshot({ path: capture.replace('.png', `-bloque${ecran + 1}.png`), fullPage: true })
      return
    }
    bilan.ecrans++
    const t = await carte.innerText()
    if (/Réponse attendue|La bonne réponse|Réponse correcte/i.test(t)) bilan.reveles++
    if ((await carte.locator('.corrige-detaille, [class*="corrige"]').count()) > 0) bilan.corriges++
    await controle(page, `${ctx} écran ${ecran + 1}`)
    if (capture && ecran === 0) await page.screenshot({ path: capture, fullPage: true })
    const label = await suivant.innerText()
    if (/Nouvel exercice|Exercice suivant|Un autre exercice/.test(label)) return
    await suivant.click()
    await page.waitForTimeout(200)
  }
  defaut(`${ctx} : plus de 12 écrans`)
}

for (const [id, nv] of Object.entries(GENS)) {
  if (SEUL && !SEUL.split(',').includes(id)) continue
  for (const mode of [{ nom: '390', options: { ...devices['iPhone 13'], colorScheme: 'light' } }, { nom: '1280', options: { viewport: { width: 1280, height: 900 }, colorScheme: 'dark' } }]) {
    const ctxN = await b.newContext({ ...mode.options, locale: 'fr-BE' })
    const erreurs = []
    ctxN.on('page', (p) => {
      p.on('console', (m) => m.type() === 'error' && !/favicon|Failed to load resource|fonts\.g/.test(m.text()) && erreurs.push(m.text()))
      p.on('pageerror', (e) => erreurs.push(String(e)))
    })
    const page = await ctxN.newPage()
    for (let vi = 0; vi < nv; vi++) {
      for (const graine of mode.nom === '390' ? [101, 202] : [303]) {
        const code = encoderCode(graine + vi, vi)
        const ctx = `${id} ${mode.nom} v${vi} ${code}`
        await page.goto(`${BASE}/entrainement/6e-4h/${id}?code=${code}`, { waitUntil: 'domcontentloaded' })
        try {
          await page.waitForSelector('main.card', { timeout: 30000 })
        } catch {
          defaut(`${ctx} : page sans main.card`)
          continue
        }
        await page.waitForTimeout(400)
        const tete = (await page.locator('body').innerText().catch(() => '')).slice(0, 400)
        if (!/6e \(4h\)/i.test(tete)) defaut(`${ctx} : en-tête sans « 6e (4h) »`)
        if (!/Intégrales et primitives/i.test(tete)) defaut(`${ctx} : sous-titre du chapitre absent`)
        if (/Chapitre \d/.test(tete)) defaut(`${ctx} : numéro de chapitre dans l'en-tête`)
        if (/arctan|arcsin|éléments simples|cyclométrique|paramètre m/i.test(await page.locator('body').innerText())) defaut(`${ctx} : matière hors 4h à l'écran`)
        await controle(page, ctx)
        await parcourir(page, ctx, CAP ? join(CAP, `${id}-${mode.nom}-v${vi}-${graine}.png`) : null)
        bilan.parcours++
      }
    }
    // sélecteur de variantes : catalogue RÉDUIT
    await page.goto(`${BASE}/entrainement/6e-4h/${id}`, { waitUntil: 'domcontentloaded' })
    await page.waitForSelector('main.card', { timeout: 30000 }).catch(() => {})
    const opts = await page.locator('header select option').allInnerTexts().catch(() => [])
    if (opts.length !== nv) defaut(`${id} ${mode.nom} : sélecteur de variantes à ${opts.length} options (attendu ${nv})`)
    bilan[`${id} sélecteur`] = opts.length
    if (erreurs.length) defaut(`${id} ${mode.nom} : ${erreurs.length} erreur(s) console : ${erreurs.slice(0, 2).join(' | ').slice(0, 300)}`)
    await ctxN.close()
  }
}
await b.close()
await srv.close?.()
console.log(JSON.stringify({ ...bilan, defauts: bilan.defauts.length }, null, 1))
process.exit(bilan.defauts.length ? 1 : 0)
