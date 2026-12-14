/*
 * Vérification Playwright du chantier GÉNÉRATEURS B, 6e (4h) « Calcul vectoriel dans l'espace » : 64gen35–64gen42
 * (14/12/2026 ; adaptation de `verif-vectorielle/generateursA-verif.mjs`). Build de test servi en local :
 *   NODE_ENV=development VITE_SUPABASE_URL=… npx vite build --mode test --outDir <build>
 *   node scripts/verif-6e4h/ch3-B-verif.mjs <build> [dossier des captures]
 * Réponses justes : recalculées en Node par `ch3-B-solveurs.ts` (indépendants des étapes) pour chaque `?code=` (outil
 * `ch3-B-reponses.ts`, compilé ici par esbuild).
 * iPhone 13 clair (toucher, dsf 2) et 1 280 px sombre ; chaque variante ouverte par deux codes : passe JUSTE (champs côte à
 * côte, existence, choix), une passe « illisible » sur le premier écran à champs (message au gabarit, aucune tentative
 * comptée), une passe « fausse » (trois essais : « Je bloque » apparaît après deux quand le chapitre pose la carte du
 * générateur, réponse révélée, corrigé détaillé), aides ouvertes (deux niveaux). Quiz 64gen42 : un thème complet.
 * Contrôles : 0 erreur console, scrollWidth = largeur, 0 .katex-error, 0 « $ », 0 NaN, figure et champs jamais rognés,
 * en-tête « 6e (4h) — Entraînement », jamais « scalaire ».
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

// Outil des réponses justes (TypeScript → CommonJS).
const tmp = mkdtempSync(join(tmpdir(), 'ch3B-'))
const REP = join(tmp, 'reponses.cjs')
execFileSync(join(RACINE, 'node_modules/.bin/esbuild'), [join(ICI, 'ch3-B-reponses.ts'), '--bundle', '--platform=node', `--alias:@src=${join(RACINE, 'src')}`, '--define:import.meta.env.DEV=false', `--outfile=${REP}`, '--log-level=error', '--loader:.css=empty', '--loader:.woff2=empty', '--loader:.woff=empty', '--loader:.ttf=empty', '--loader:.svg=text', '--loader:.png=empty'])
const reponses = (id, codes, style) => JSON.parse(execFileSync('node', [REP, id, codes.join(','), String(style)], { encoding: 'utf8' }))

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
/** Nombre de variantes par générateur. */
const GENS = { '64gen35': 2, '64gen36': 4, '64gen37': 1, '64gen38': 3, '64gen39': 2, '64gen40': 3, '64gen41': 5 }

const srv = await serveur(BUILD)
const BASE = commun.BASE
const b = await navigateur()
const bilan = { parcours: 0, ecrans: 0, faux: 0, illisibles: 0, jeBloque: 0, jeBloqueSansCours: 0, corriges: 0, quiz: '', defauts: [], cibles: [] }
const carte = (page) => page.locator('main.card')

async function controle(page, ctx) {
  const r = await page.evaluate(() => {
    const main = document.querySelector('main')
    const figs = [...document.querySelectorAll('main svg')].map((s) => s.getBoundingClientRect()).filter((x) => x.width > 150)
    return {
      sw: document.documentElement.scrollWidth,
      w: innerWidth,
      katex: document.querySelectorAll('.katex-error').length,
      dollar: (main?.innerText ?? '').includes('$'),
      nan: /NaN|undefined|Infinity|\[object/.test(main?.innerText ?? ''),
      figureRognee: figs.some((f) => f.left < -1 || f.right > innerWidth + 1),
      champsRognes: [...document.querySelectorAll('main input[type=text]')].some((i) => i.getBoundingClientRect().right > innerWidth + 1),
      entete: (document.querySelector('.app-eyebrow')?.textContent ?? '').trim(),
      interdit: /scalaire|•|Chapitre \d|cours, point|56gen/i.test(document.body.innerText),
    }
  })
  if (r.sw > r.w + 1 || r.katex || r.dollar || r.nan || r.figureRognee || r.champsRognes || r.interdit || r.entete !== '6e (4h) — Entraînement') bilan.defauts.push(`${ctx} ${JSON.stringify(r)}`)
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
async function toucher(page, nom, mobile) {
  const cible = carte(page).locator(`svg [aria-label^="sommet ${nom}"], svg [aria-label^="point ${nom}"]`).first()
  await cible.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await page.waitForTimeout(120)
  const boite = await cible.boundingBox()
  if (!boite) throw new Error(`point ${nom} introuvable`)
  if (mobile) await page.touchscreen.tap(boite.x + boite.width / 2, boite.y + boite.height / 2)
  else await page.mouse.click(boite.x + boite.width / 2, boite.y + boite.height / 2)
  await page.waitForTimeout(40)
}
const bouton = (page, nom) => carte(page).getByRole('button', { name: nom, exact: typeof nom === 'string' }).filter({ visible: true }).first()

/** Saisit une réponse (juste ou fausse) selon le type d'écran. */
async function repondre(page, plan, valeurs, mobile, ctx) {
  const inputs = carte(page).locator('input[type=text]')
  if (plan.type === 'choix') {
    await carte(page).locator('.options-grid button').nth(valeurs.option).click()
    return
  }
  if (plan.type === 'sommets') {
    const v = valeurs.valeurs[0]
    await inputs.first().click()
    for (const n of v.split('')) await toucher(page, n, mobile)
    const lu = await inputs.first().inputValue()
    if (lu !== v) bilan.defauts.push(`${ctx} désignation « ${lu} » au lieu de « ${v} »`)
    return
  }
  if (plan.type === 'existence') {
    const v = valeurs.valeurs[0]
    if (v === '\u0003nexistepas') {
      await bouton(page, "N'existe pas").click()
      return
    }
    await bouton(page, 'Existe').click()
    await inputs.first().fill(v)
    return
  }
  if (plan.type === 'liste') {
    const v = valeurs.valeurs[0]
    if (v === '\u0003aucune') {
      await bouton(page, 'Aucune valeur').click()
      return
    }
    await bouton(page, 'Au moins une valeur').click()
    const morceaux = v.split(' ; ')
    for (let i = 0; i < morceaux.length; i++) {
      if (i > 0) await bouton(page, /Ajouter une valeur/).click()
      await carte(page).locator('input[type=text]').nth(i).fill(morceaux[i])
    }
    return
  }
  const n = await inputs.count()
  for (let i = 0; i < n; i++) await inputs.nth(i).fill(valeurs.valeurs[i] ?? '')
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
    for (let vi = 0; vi < nv; vi++) {
      const codes = [0, 1].map((k) => encoderCode(7000 + vi * 97 + k * 31 + (nom === 'pc' ? 13 : 0), vi))
      const plans = reponses(id, codes, nom === 'pc' ? 1 : 0)
      for (const [k, code] of codes.entries()) {
        await page.goto(`${BASE}/entrainement/6e-4h/${id}?code=${code}&dev=1`, { waitUntil: 'networkidle' })
        await page.waitForTimeout(350)
        const c0 = `${nom}/${id}/v${vi}/${code}`
        bilan.parcours++
        await controle(page, `${c0}/accueil`)
        let illisibleFait = false
        let fausseFaite = false
        for (let garde = 0; garde < 8; garde++) {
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
          if (plan.type === 'sommets' && garde < 3) {
            const larg = await carte(page).locator('svg[aria-label^="Figure : touche"]').first().boundingBox()
            if (larg) bilan.cibles.push(((2 * 30) / 400) * larg.width)
          }
          const champsSimples = plan.type === 'champs'
          // Passe « illisible » : premier écran à champs simples du premier code.
          if (!illisibleFait && k === 0 && champsSimples) {
            illisibleFait = true
            const champs = carte(page).locator('input[type=text]')
            const n = await champs.count()
            for (let i = 0; i < n; i++) await champs.nth(i).fill('A1?')
            await valider(page, ctxE)
            const msg = await carte(page).locator('.alert-error').first().innerText().catch(() => '')
            if (!/ne compte pas comme une tentative/.test(msg)) bilan.defauts.push(`${ctxE} illisible : « ${msg} »`)
            else bilan.illisibles++
            if (/tentative \d/.test(await carte(page).innerText())) bilan.defauts.push(`${ctxE} illisible compté comme une tentative`)
            if (CAP && vi === 0) await page.screenshot({ path: `${CAP}/${id}-${nom}-illisible.png`, fullPage: true })
            for (let i = 0; i < n; i++) await champs.nth(i).fill('')
          }
          // Aides (deux niveaux) sur le premier écran.
          if (garde === 0 && k === 0) {
            for (let a = 0; a < 2; a++) {
              const aide = carte(page).getByRole('button', { name: /Aide/ }).filter({ visible: true }).first()
              if (await aide.count()) {
                await aide.click().catch(() => {})
                await page.waitForTimeout(80)
              }
            }
            await controle(page, `${ctxE}/aides`)
            if (CAP && vi === 0) await page.screenshot({ path: `${CAP}/${id}-${nom}-aides.png`, fullPage: true })
            const fermer = page.getByRole('button', { name: 'Fermer' }).filter({ visible: true })
            if (await fermer.count()) await fermer.first().click()
          }
          // Passe « fausse » : second code, deuxième écran (ou premier s'il n'y en a qu'un).
          if (k === 1 && !fausseFaite && (garde === 1 || Object.keys(plans[code]).length === 1)) {
            fausseFaite = true
            bilan.faux++
            if (plan.type === 'choix') {
              await carte(page).locator('.options-grid button').nth(plan.fausse).click()
              await valider(page, ctxE)
            } else if (plan.type === 'existence' || plan.type === 'liste') {
              const inverse = plan.type === 'existence' ? (plan.valeurs[0] === '\u0003nexistepas' ? '999' : '\u0003nexistepas') : plan.valeurs[0] === '\u0003aucune' ? '999' : '\u0003aucune'
              await repondre(page, plan, { valeurs: [inverse] }, mobile, ctxE)
              await valider(page, ctxE)
              // Liste : « Aucune valeur » faux compte comme une tentative sur trois (mode `liste` du socle).
              for (let t = 0; t < 2 && plan.type === 'liste'; t++) {
                if ((await carte(page).getByRole('button', { name: 'Valider' }).filter({ visible: true }).count()) === 0) break
                if (inverse === '999') await carte(page).locator('input[type=text]').first().fill(`99${7 - t}`)
                await valider(page, ctxE)
              }
            } else {
              for (let t = 0; t < 3; t++) {
                if ((await carte(page).getByRole('button', { name: 'Valider' }).filter({ visible: true }).count()) === 0) break
                const faux = plan.type === 'sommets' ? { valeurs: [plan.exemple] } : { valeurs: plan.valeurs.map(() => '999') }
                if (plan.type === 'sommets') {
                  await carte(page).locator('input[type=text]').first().fill(plan.exemple)
                } else await repondre(page, plan, faux, mobile, ctxE)
                await valider(page, ctxE)
                if (t === 1) {
                  const jb = await page.getByRole('button', { name: /Je bloque/ }).filter({ visible: true }).count()
                  if (jb) bilan.jeBloque++
                  // « Je bloque » n'apparaît que si le chapitre du cours pose la carte du générateur (chantier COURS) :
                  // compté à part tant que le chapitre n'est pas fusionné.
                  else bilan.jeBloqueSansCours++
                }
              }
            }
            const txt = (await carte(page).innerText()) + (await page.locator('body').innerText())
            if (!/(Écran suivant|Nouvel exercice|Un autre exercice)/.test(txt)) bilan.defauts.push(`${ctxE} passe fausse : écran non clos`)
            if (/Corrigé|Étape|Utilise|Calcul/.test(txt)) bilan.corriges++
            if (CAP && nom === 'iphone' && vi === 0) await page.screenshot({ path: `${CAP}/${id}-iphone-revele.png`, fullPage: true })
            await controle(page, `${ctxE}/faux`)
            if (await page.getByRole('button', { name: /Nouvel exercice|Un autre exercice/ }).filter({ visible: true }).count()) break
            if (!(await suivant(page))) break
            continue
          }
          if (CAP && k === 0 && vi === 0 && garde === 0) await page.screenshot({ path: `${CAP}/${id}-${nom}-ecran1.png`, fullPage: true })
          await repondre(page, plan, plan, mobile, ctxE)
          try {
            await valider(page, ctxE)
          } catch {
            break
          }
          bilan.ecrans++
          const txt = await carte(page).innerText()
          if ((await carte(page).locator('.alert-error').count()) || /Ce n'était pas le bon choix|Incorrect/.test(txt)) bilan.defauts.push(`${ctxE} réponse juste refusée ${JSON.stringify(plan.valeurs ?? plan.option)} — ${txt.slice(0, 160).replace(/\n/g, ' ')}`)
          await controle(page, ctxE)
          if (CAP && k === 0 && vi === 0) await page.screenshot({ path: `${CAP}/${id}-${nom}-${phase}.png`, fullPage: true })
          if (await page.getByRole('button', { name: /Nouvel exercice|Un autre exercice/ }).filter({ visible: true }).count()) break
          if (!(await suivant(page))) break
        }
      }
    }
  }
  // Quiz 64gen42 : le thème le plus court, en entier (aucune répétition, bon dénominateur).
  if (!SEUL || SEUL === '64gen42') {
    await page.goto(`${BASE}/entrainement/6e-4h/64gen42`, { waitUntil: 'networkidle' })
    await page.waitForTimeout(300)
    await controle(page, `${nom}/64gen42/accueil`)
    if (CAP) await page.screenshot({ path: `${CAP}/64gen42-${nom}-accueil.png`, fullPage: true })
    await page.getByRole('button', { name: /^8\. Pièges classiques/ }).click()
    await page.waitForTimeout(200)
    const vus = new Set()
    let q = 0
    for (; q < 40; q++) {
      const lab = await page.locator('.progress-label').innerText().catch(() => '')
      if (q === 0 && !/\/ 12/.test(lab)) bilan.defauts.push(`${nom}/64gen42 dénominateur « ${lab} »`)
      const enonce = await carte(page).innerText()
      vus.add(enonce)
      await carte(page).getByRole('button', { name: q % 2 ? 'Faux' : 'Vrai', exact: true }).click()
      await carte(page).getByRole('button', { name: 'Valider' }).click()
      await page.waitForTimeout(120)
      await controle(page, `${nom}/64gen42/q${q}`)
      if (CAP && q === 0) await page.screenshot({ path: `${CAP}/64gen42-${nom}-resultat.png`, fullPage: true })
      const fin = await page.getByRole('button', { name: 'Voir le résumé' }).count()
      await page.getByRole('button', { name: /Voir le résumé|Question suivante/ }).click()
      await page.waitForTimeout(120)
      if (fin) break
    }
    if (vus.size !== 12) bilan.defauts.push(`${nom}/64gen42 : ${vus.size} affirmations distinctes vues sur 12`)
    await controle(page, `${nom}/64gen42/fin`)
    if (CAP) await page.screenshot({ path: `${CAP}/64gen42-${nom}-fin.png`, fullPage: true })
    bilan.quiz += `${nom} : ${q + 1} affirmations ; `
  }
  if (erreurs.length) bilan.defauts.push(`${nom} erreurs console : ${erreurs.slice(0, 5).join(' | ')}`)
  await ctx.close()
}
await b.close()
srv.close()
console.log(`${bilan.parcours} parcours, ${bilan.ecrans} écrans validés justes, ${bilan.faux} passes fausses (« Je bloque » vu ${bilan.jeBloque} fois, absent ${bilan.jeBloqueSansCours} fois ; corrigé détaillé ${bilan.corriges} fois), ${bilan.illisibles} passes illisibles ; quiz : ${bilan.quiz} ${bilan.defauts.length} défaut(s)`)
for (const d of bilan.defauts.slice(0, 80)) console.log(' - ' + d)
process.exit(bilan.defauts.length ? 1 : 0)
