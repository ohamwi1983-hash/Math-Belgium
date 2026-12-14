/*
 * Vérification Playwright du chantier GÉNÉRATEURS B, 6e (4h) « Géométrie analytique de l'espace » : 64gen49–64gen56
 * (14/12/2026 ; adaptation de `verif-analytique/B-verif.mjs`). Build de test servi en local :
 *   NODE_ENV=development VITE_SUPABASE_URL=… npx vite build --mode test --outDir <build>
 *   node scripts/verif-6e4h/ch4-B-verif.mjs <build> [dossier des captures]
 * Réponses justes : recalculées en Node par `ch4-B-solveurs.ts` (indépendants des étapes) pour chaque `?code=`
 * (`ch4-B-reponses.ts`, compilé ici par esbuild). iPhone 13 clair (toucher) et 1 280 px sombre ; chaque variante ouverte par
 * deux codes : passe JUSTE (champs, opération + nouvelle ligne de Gauss, ensemble des solutions construit en r ⁄ s, liste,
 * choix), une passe « illisible » sur le premier écran à champs (message au gabarit, aucune tentative), une passe « fausse »
 * (trois essais, écran clos, réponse révélée), aides ouvertes (deux niveaux). Contrôles : 0 erreur console, scrollWidth =
 * largeur, 0 .katex-error, 0 « $ », 0 NaN, champs jamais rognés, cases de grille ≥ 40 × 44 px à 390 px, en-tête
 * « 6e (4h) — Entraînement », aucun mot interdit (λ, μ, « produit scalaire », « déterminant », « Cramer »…), boutons de
 * l'ensemble des solutions en r et s. Quiz 64gen56 : chaque thème ouvert, trois affirmations ; un thème en entier.
 */
import { mkdirSync, mkdtempSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { devices } from 'playwright'
import { navigateur, serveur } from '../verif-projection/commun.mjs'
import * as commun from '../verif-projection/commun.mjs'

const ICI = dirname(fileURLToPath(import.meta.url))
const RACINE = join(ICI, '..', '..')
const BUILD = process.argv[2]
const CAP = process.argv[3] ?? null
const SEUL = process.env.SEUL ?? null
if (CAP) mkdirSync(CAP, { recursive: true })

const tmp = mkdtempSync(join(tmpdir(), 'ch4B-'))
const REP = join(tmp, 'reponses.cjs')
execFileSync(join(RACINE, 'node_modules/.bin/esbuild'), [join(ICI, 'ch4-B-reponses.ts'), '--bundle', '--platform=node', `--alias:@src=${join(RACINE, 'src')}`, '--define:import.meta.env.DEV=false', '--loader:.css=empty', `--outfile=${REP}`, '--log-level=error'])
const reponses = (id, codes, style) => JSON.parse(execFileSync('node', [REP, id, codes.join(','), String(style)], { encoding: 'utf8' }))

const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'
function encoderCode(graine, vi) {
  const v = vi === null ? 0 : vi + 1
  // Même codage que `export/codeExercice.ts` (6 bits de variante, graine sur 24 bits).
  let valeur = (graine & 0xffffff) * 64 + v
  let code = ''
  for (let i = 0; i < 6; i++) {
    code = ALPHABET[valeur % 32] + code
    valeur = Math.floor(valeur / 32)
  }
  return code
}
const GENS = { '64gen49': 3, '64gen50': 3, '64gen51': 3, '64gen52': 4, '64gen53': 1, '64gen55': 4 }
const LIB_FORME = { unique: { hasText: /Un seul/ }, vide: { hasText: /Aucune solution/ }, lambda: { hasText: /en fonction de/, hasNotText: / et / }, lambdaMu: { hasText: /en fonction de.* et / } }

const srv = await serveur(BUILD)
const BASE = commun.BASE
const b = await navigateur()
const bilan = { parcours: 0, ecrans: 0, faux: 0, illisibles: 0, grilles: [], defauts: [] }
// Chaque défaut est aussi écrit tout de suite (un long passage interrompu garde ce qu'il a trouvé).
const pousser = bilan.defauts.push.bind(bilan.defauts)
bilan.defauts.push = (...d) => (d.forEach((x) => console.log('! ' + x)), pousser(...d))
const carte = (page) => page.locator('main.card')

async function controle(page, ctx, mobile) {
  const r = await page.evaluate(() => {
    const main = document.querySelector('main')
    const cases = [...document.querySelectorAll('main [role=group] input[type=text]')].map((i) => i.getBoundingClientRect()).filter((x) => x.width > 0)
    return {
      sw: document.documentElement.scrollWidth,
      w: innerWidth,
      katex: document.querySelectorAll('.katex-error').length,
      dollar: (main?.innerText ?? '').includes('$'),
      nan: /NaN|undefined|Infinity|\[object/.test(main?.innerText ?? ''),
      champsRognes: [...document.querySelectorAll('main input[type=text]')].some((i) => i.getBoundingClientRect().right > innerWidth + 1),
      cases: cases.length ? [Math.min(...cases.map((x) => x.width)), Math.min(...cases.map((x) => x.height))] : null,
      entete: (document.querySelector('.app-eyebrow')?.textContent ?? '').trim(),
      interdit: (/scalaire|•|déterminant|cramer|mineur|cofacteur|sarrus|λ|μ|lambda|distance|Chapitre \d|cours, point|56gen/i.exec(main?.innerText ?? '') ?? [null])[0],
      boutonsEnsemble: [...document.querySelectorAll('[data-champ-ensemble] .options-grid button')].map((x) => x.textContent ?? '').filter((t) => /en fonction de/.test(t) && !/ r/.test(t)),
    }
  })
  if (r.cases && mobile) bilan.grilles.push(r.cases)
  if (r.cases && mobile && (r.cases[0] < 40 || r.cases[1] < 44)) bilan.defauts.push(`${ctx} cases de grille trop petites ${r.cases}`)
  if (r.sw > r.w + 1 || r.katex || r.dollar || r.nan || r.champsRognes || r.interdit || r.boutonsEnsemble.length || r.entete !== '6e (4h) — Entraînement') bilan.defauts.push(`${ctx} ${JSON.stringify(r)}`)
}
async function valider(page, ctx) {
  const btn = carte(page).getByRole('button', { name: 'Valider' }).filter({ visible: true }).first()
  if (await btn.isDisabled()) {
    bilan.defauts.push(`${ctx} « Valider » grisé`)
    throw new Error('grise')
  }
  await btn.click()
  await page.waitForTimeout(140)
}
async function suivant(page) {
  const btn = page.getByRole('button', { name: /Écran suivant|Nouvel exercice/ }).filter({ visible: true })
  if ((await btn.count()) === 0) return false
  await btn.first().click()
  await page.waitForTimeout(140)
  return true
}
const bouton = (page, nom) => carte(page).getByRole('button', { name: nom, exact: typeof nom === 'string' }).filter({ visible: true }).first()

async function remplir(page, saisies) {
  const inputs = carte(page).locator('input[type=text]:not([disabled])')
  const n = await inputs.count()
  for (let i = 0; i < n; i++) await inputs.nth(i).fill(saisies[i] ?? '')
}
async function repondre(page, plan, valeurs) {
  if (plan.type === 'choix') {
    await carte(page).locator('.options-grid button').nth(valeurs.option).click()
    return
  }
  if (plan.type === 'ensemble') {
    await carte(page).locator('[data-champ-ensemble] .options-grid button').filter(LIB_FORME[valeurs.forme]).first().click()
    if (valeurs.forme !== 'vide') await remplir(page, valeurs.saisies)
    return
  }
  if (plan.type === 'existence') {
    const v = valeurs.valeurs[0]
    if (v === '\u0003nexistepas') return bouton(page, "N'existe pas").click()
    await bouton(page, 'Existe').click()
    return remplir(page, [v])
  }
  if (plan.type === 'liste') {
    const v = valeurs.valeurs[0]
    if (v === '\u0003aucune') return bouton(page, 'Aucune valeur').click()
    await bouton(page, 'Au moins une valeur').click()
    const morceaux = v.split(' ; ')
    for (let i = 0; i < morceaux.length; i++) {
      if (i > 0) await bouton(page, /Ajouter une valeur/).click()
      await carte(page).locator('input[type=text]').nth(i).fill(morceaux[i])
    }
    return
  }
  await remplir(page, valeurs.saisies)
}

for (const [nom, opts, theme, mobile] of [
  ['iphone', { ...devices['iPhone 13'], deviceScaleFactor: 2 }, 'light', true],
  ['pc', { viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 }, 'dark', false],
]) {
  const ctx = await b.newContext({ ...opts, colorScheme: theme })
  const page = await ctx.newPage()
  const erreurs = []
  page.on('pageerror', (e) => erreurs.push(String(e)))
  page.on('console', (m) => m.type() === 'error' && !/favicon|manifest|service worker|sw\.js|Failed to load resource|supabase/i.test(m.text()) && erreurs.push(m.text()))
  for (const [id, nv] of Object.entries(GENS)) {
    if (SEUL && id !== SEUL) continue
    console.log(`${nom} ${id}`)
    for (let vi = 0; vi < nv; vi++) {
      const codes = [0, 1].map((k) => encoderCode(7000 + vi * 97 + k * 31 + (nom === 'pc' ? 13 : 0), vi))
      const plans = reponses(id, codes, nom === 'pc' ? 1 : 0)
      for (const [k, code] of codes.entries()) {
        await page.goto(`${BASE}/entrainement/6e-4h/${id}?code=${code}&dev=1`, { waitUntil: 'networkidle' })
        await page.waitForTimeout(350)
        const c0 = `${nom}/${id}/v${vi}/${code}`
        bilan.parcours++
        await controle(page, `${c0}/accueil`, mobile)
        let illisibleFait = false
        let fausseFaite = false
        for (let garde = 0; garde < 9; garde++) {
          const phase = await page.evaluate((cle) => window[cle]?.phase ?? null, `__debug${id}`)
          if (!phase) {
            bilan.defauts.push(`${c0} pas de crochet debug`)
            break
          }
          const plan = plans[code][phase]
          const ctxE = `${c0}/${phase}`
          if (!plan) {
            bilan.defauts.push(`${ctxE} pas de plan`)
            break
          }
          const aChamps = plan.type === 'champs' || plan.type === 'grille'
          if (!illisibleFait && k === 0 && aChamps) {
            illisibleFait = true
            await remplir(page, plan.saisies.map(() => 'A1?'))
            await valider(page, ctxE)
            const msg = await carte(page).locator('.alert-error').first().innerText().catch(() => '')
            if (!/ne compte pas comme une tentative/.test(msg)) bilan.defauts.push(`${ctxE} illisible : « ${msg} »`)
            else bilan.illisibles++
            if (/tentative \d/.test(await carte(page).innerText())) bilan.defauts.push(`${ctxE} illisible compté comme une tentative`)
            if (CAP && vi === 0) await page.screenshot({ path: `${CAP}/${id}-${nom}-illisible.png`, fullPage: true })
            await remplir(page, plan.saisies.map(() => ''))
          }
          if (garde === 0 && k === 0) {
            for (let a = 0; a < 2; a++) {
              const aide = carte(page).getByRole('button', { name: /Aide/ }).filter({ visible: true }).first()
              if (await aide.count()) {
                await aide.click().catch(() => {})
                await page.waitForTimeout(80)
              }
            }
            await controle(page, `${ctxE}/aides`, mobile)
            if (CAP && vi === 0) await page.screenshot({ path: `${CAP}/${id}-${nom}-aides.png`, fullPage: true })
          }
          if (k === 1 && !fausseFaite && (garde === 1 || Object.keys(plans[code]).length === 1)) {
            fausseFaite = true
            bilan.faux++
            if (plan.type === 'choix') {
              await carte(page).locator('.options-grid button').nth(plan.fausse).click()
              await valider(page, ctxE)
            } else if (plan.type === 'existence' || plan.type === 'liste') {
              const inverse = plan.type === 'existence' ? (plan.valeurs[0] === '\u0003nexistepas' ? '999' : '\u0003nexistepas') : plan.valeurs[0] === '\u0003aucune' ? '999' : '\u0003aucune'
              await repondre(page, plan, { valeurs: [inverse] })
              await valider(page, ctxE)
              for (let t = 0; t < 2 && plan.type === 'liste'; t++) {
                if ((await carte(page).getByRole('button', { name: 'Valider' }).filter({ visible: true }).count()) === 0) break
                if (inverse === '999') await carte(page).locator('input[type=text]').first().fill(`99${7 - t}`)
                await valider(page, ctxE)
              }
            } else {
              for (let t = 0; t < 3; t++) {
                if ((await carte(page).getByRole('button', { name: 'Valider' }).filter({ visible: true }).count()) === 0) break
                if (plan.type === 'ensemble') await repondre(page, plan, { forme: plan.forme === 'vide' ? 'unique' : plan.forme, saisies: (plan.saisies.length ? plan.saisies : ['1', '2', '3']).map(() => '999') })
                else await remplir(page, plan.saisies.map((s, i) => (i === 0 && /[lL]\d/.test(s) ? '7L2+5L1' : /=/.test(s) ? 'x+y+z=999' : '999')))
                await valider(page, ctxE)
              }
            }
            const txt = (await carte(page).innerText()) + (await page.locator('body').innerText())
            if (!/(Écran suivant|Nouvel exercice|Un autre exercice)/.test(txt)) bilan.defauts.push(`${ctxE} passe fausse : écran non clos`)
            if (CAP && nom === 'iphone' && vi === 0) await page.screenshot({ path: `${CAP}/${id}-iphone-revele.png`, fullPage: true })
            await controle(page, `${ctxE}/faux`, mobile)
            if (await page.getByRole('button', { name: /Nouvel exercice|Un autre exercice/ }).filter({ visible: true }).count()) break
            if (!(await suivant(page))) break
            continue
          }
          if (CAP && k === 0 && vi === 0 && garde === 0) await page.screenshot({ path: `${CAP}/${id}-${nom}-ecran1.png`, fullPage: true })
          await repondre(page, plan, plan)
          await controle(page, `${ctxE}/rempli`, mobile)
          if (CAP && k === 0 && (plan.type === 'grille' || plan.type === 'ensemble')) await page.screenshot({ path: `${CAP}/${id}-${nom}-v${vi}-${phase}-rempli.png`, fullPage: true })
          try {
            await valider(page, ctxE)
          } catch {
            break
          }
          bilan.ecrans++
          const txt = await carte(page).innerText()
          if ((await carte(page).locator('.alert-error').count()) || /Ce n'était pas le bon choix|Incorrect/.test(txt)) bilan.defauts.push(`${ctxE} réponse juste refusée ${JSON.stringify(plan.saisies ?? plan.valeurs ?? plan.option)} — ${txt.slice(0, 160).replace(/\n/g, ' ')}`)
          await controle(page, ctxE, mobile)
          if (CAP && k === 0 && vi === 0) await page.screenshot({ path: `${CAP}/${id}-${nom}-${phase}.png`, fullPage: true })
          if (await page.getByRole('button', { name: /Nouvel exercice|Un autre exercice/ }).filter({ visible: true }).count()) break
          if (!(await suivant(page))) break
        }
      }
    }
  }
  // Quiz 64gen56 : chaque thème, trois affirmations ; puis le premier thème en entier (aucune répétition, bon dénominateur).
  if (!SEUL || SEUL === '64gen56') {
    await page.goto(`${BASE}/entrainement/6e-4h/64gen56`, { waitUntil: 'networkidle' })
    await page.waitForTimeout(300)
    await controle(page, `${nom}/64gen56/accueil`, mobile)
    if (CAP) await page.screenshot({ path: `${CAP}/64gen56-${nom}-accueil.png`, fullPage: true })
    const themes = await carte(page).locator('button').allInnerTexts()
    if (themes.length < 7) bilan.defauts.push(`${nom}/64gen56 : ${themes.length} thèmes`)
    for (let tI = 0; tI < Math.min(7, themes.length); tI++) {
      await page.goto(`${BASE}/entrainement/6e-4h/64gen56`, { waitUntil: 'networkidle' })
      await page.waitForTimeout(250)
      await carte(page).locator('button').nth(tI).click()
      await page.waitForTimeout(200)
      const vus = new Set()
      const total = tI === 0 ? 12 : 3
      for (let q = 0; q < total; q++) {
        await controle(page, `${nom}/64gen56/theme${tI}/q${q}`, mobile)
        vus.add(await carte(page).innerText())
        if (q === 0) {
          const lab = await page.locator('.progress-label').innerText().catch(() => '')
          if (!/\/ 12/.test(lab)) bilan.defauts.push(`${nom}/64gen56/theme${tI} dénominateur « ${lab} »`)
        }
        const vrai = carte(page).getByRole('button', { name: q % 2 ? 'Faux' : 'Vrai', exact: true })
        if (!(await vrai.count())) break
        await vrai.click()
        await page.waitForTimeout(80)
        const v = carte(page).getByRole('button', { name: 'Valider' }).filter({ visible: true })
        if (await v.count()) await v.first().click()
        await page.waitForTimeout(120)
        await controle(page, `${nom}/64gen56/theme${tI}/q${q}/resultat`, mobile)
        if (CAP && tI === 0 && q === 0) await page.screenshot({ path: `${CAP}/64gen56-${nom}-resultat.png`, fullPage: true })
        const s = page.getByRole('button', { name: /Question suivante|Voir le résumé|Suivant|Continuer/ }).filter({ visible: true })
        if (!(await s.count())) break
        await s.first().click()
        await page.waitForTimeout(120)
      }
      if (tI === 0 && vus.size !== 12) bilan.defauts.push(`${nom}/64gen56 : ${vus.size} affirmations distinctes vues sur 12`)
      if (tI === 0 && CAP) await page.screenshot({ path: `${CAP}/64gen56-${nom}-fin.png`, fullPage: true })
    }
  }
  if (erreurs.length) bilan.defauts.push(`${nom} erreurs console : ${erreurs.slice(0, 5).join(' | ')}`)
  await ctx.close()
}
await b.close()
srv.close()
const g = bilan.grilles
console.log(`${bilan.parcours} parcours, ${bilan.ecrans} écrans validés justes, ${bilan.faux} passes fausses, ${bilan.illisibles} passes illisibles ; cases de grille à 390 px : ${g.length ? `largeur ≥ ${Math.min(...g.map((x) => x[0])).toFixed(0)} px, hauteur ≥ ${Math.min(...g.map((x) => x[1])).toFixed(0)} px` : '—'} ; ${bilan.defauts.length} défaut(s)`)
for (const d of bilan.defauts.slice(0, 80)) console.log(' - ' + d)
process.exit(bilan.defauts.length ? 1 : 0)
