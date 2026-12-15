/*
 * Vérification Playwright des générateurs 64gen83–64gen89 (6e (4h), « Variables aléatoires et lois de probabilités », chantier
 * GÉNÉRATEURS A du chapitre 7, 15/12/2026). Reprise de `ch6-A-verif.mjs` (`?code=` sur 6 bits de variante, × 64). Build de test servi en local :
 *   NODE_ENV=development VITE_SUPABASE_URL=… npx vite build --mode test --outDir <build>
 *   node scripts/verif-6e4h/ch7-A-verif.mjs <build> [dossier des captures]
 * Réponses justes : recalculées en Node par `ch7-A-solveurs.ts` (indépendants des générateurs) pour chaque `?code=`.
 * iPhone 13 clair (toucher, dsf 2) et 1 280 px sombre ; chaque variante ouverte par deux codes : passe JUSTE, une passe
 * « illisible » (message au gabarit, aucune tentative comptée), une passe « fausse » (trois essais, réponse révélée), aides
 * ouvertes (deux niveaux). Contrôles : 0 erreur console, scrollWidth = largeur, 0 .katex-error, 0 « $ », 0 NaN, cibles des
 * options ≥ 44 px, en-tête « 6e (4h) — Entraînement » ⁄ « Variables aléatoires et lois de probabilités », placeholders « ex : … », 0 mot interdit.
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
const tmp = mkdtempSync(join(process.env.TMPDIR || tmpdir(), 'ch7A-'))
const REP = join(tmp, 'reponses.cjs')
execFileSync(join(RACINE, 'node_modules/.bin/esbuild'), [join(ICI, 'ch7-A-reponses.ts'), '--bundle', '--platform=node', `--alias:@src=${join(RACINE, 'src')}`, '--define:import.meta.env.DEV=false', `--outfile=${REP}`, '--log-level=error'])
const reponses = (id, codes) => JSON.parse(execFileSync('node', [REP, id, codes.join(',')], { encoding: 'utf8' }))

const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'
function encoderCode(graine, vi) {
  const v = vi === null ? 0 : vi + 1
  // 6 bits de variante (× 64), 24 bits de graine : comme `export/codeExercice.ts`.
  let valeur = (graine & 0xffffff) * 64 + v
  let code = ''
  for (let i = 0; i < 6; i++) {
    code = ALPHABET[valeur % 32] + code
    valeur = Math.floor(valeur / 32)
  }
  return code
}
/** Nombre de variantes par générateur. */
const GENS = { '64gen83': 5, '64gen84': 1, '64gen85': 8, '64gen86': 2, '64gen87': 2, '64gen88': 2, '64gen89': 1 }
/** Variantes retirées (gardées au catalogue pour les `?code=`) : jamais ouvertes. */
const RETIREES = { '64gen85': [1, 2, 3, 4, 5] }

const srv = await serveur(BUILD)
const BASE = commun.BASE
const b = await navigateur()
const bilan = { parcours: 0, ecrans: 0, faux: 0, illisibles: 0, jeBloque: 0, jeBloqueSansCours: 0, defauts: [], cibles: [] }
const carte = (page) => page.locator('main.card')
const INTERDITS = /hyperg[ée]om[ée]trique|Bayes|correction de continuit[ée]|Tchebychev|K[öo]nig|Poisson|risqu[ée]|\(cours, point|Chapitre \d/i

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
    }
  })
  if (r.sw > r.w + 1 || r.katex || r.dollar || r.nan || r.figureRognee || r.champsRognes) bilan.defauts.push(`${ctx} ${JSON.stringify(r)}`)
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
      if (RETIREES[id]?.includes(vi)) continue
      const codes = [0, 1].map((k) => encoderCode(7000 + vi * 97 + k * 31 + (nom === 'pc' ? 13 : 0), vi))
      const plans = reponses(id, codes)
      for (const [k, code] of codes.entries()) {
        await page.goto(`${BASE}/entrainement/6e-4h/${id}?code=${code}&dev=1`, { waitUntil: 'networkidle' })
        await page.waitForTimeout(350)
        // Premier chargement à froid (morceau du générateur chargé à la demande) : on attend le crochet de débogage.
        await page.waitForFunction((cle) => !!window[cle], `__debug${id}`, { timeout: 20000 }).catch(() => {})
        const c0 = `${nom}/${id}/v${vi}/${code}`
        bilan.parcours++
        await controle(page, `${c0}/accueil`)
        const corps = await page.locator('body').innerText()
        // En-tête en petites capitales (CSS) : comparaison sans la casse.
        if (!/6e \(4h\)/i.test(corps) || !/variables aléatoires et lois de probabilités/i.test(corps)) bilan.defauts.push(`${c0} en-tête 6e (4h) absent`)
        if (INTERDITS.test(corps)) bilan.defauts.push(`${c0} mot interdit affiché : ${corps.match(INTERDITS)[0]}`)
        const phs = await carte(page).locator('input[type=text]').evaluateAll((l) => l.map((i) => i.placeholder))
        if (phs.some((p) => !/^ex : /.test(p))) bilan.defauts.push(`${c0} placeholder ${JSON.stringify(phs)}`)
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
          if (plan.type === 'choix') {
            const h = await carte(page).locator('.options-grid button').evaluateAll((l) => l.map((b) => b.getBoundingClientRect().height))
            bilan.cibles.push(...h)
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
                const faux = plan.type === 'sommets' ? { valeurs: [plan.exemple] } : { valeurs: plan.faux }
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
  if (erreurs.length) bilan.defauts.push(`${nom} erreurs console : ${erreurs.slice(0, 5).join(' | ')}`)
  await ctx.close()
}
await b.close()
srv.close()
const c = bilan.cibles
console.log(`${bilan.parcours} parcours, ${bilan.ecrans} écrans validés justes, ${bilan.faux} passes fausses (« Je bloque » vu ${bilan.jeBloque} fois, absent faute de carte du cours ${bilan.jeBloqueSansCours} fois), ${bilan.illisibles} passes illisibles ; hauteur des options : ${c.length ? `${Math.min(...c).toFixed(0)} à ${Math.max(...c).toFixed(0)} px` : '—'} ; ${bilan.defauts.length} défaut(s)`)
for (const d of bilan.defauts.slice(0, 80)) console.log(' - ' + d)
process.exit(bilan.defauts.length ? 1 : 0)
