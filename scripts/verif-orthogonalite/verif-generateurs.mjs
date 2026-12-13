/*
 * Vérification Playwright des générateurs 56gen126–56gen130 (5e (6h), « Orthogonalité dans l'espace », 13/12/2026).
 * Build de test servi en local (NODE_ENV=development … npx vite build --mode test --outDir <build>) :
 *   node scripts/verif-orthogonalite/verif-generateurs.mjs <build> [dossier des captures]
 * iPhone 13 clair (dsf 2, toucher) et 1 280 px sombre ; chaque variante ouverte par ?code= (trois codes) ; réponse JUSTE
 * donnée par l'interface — choix, désignation en TOUCHANT les sommets de la figure (passe 0), en les TAPANT dans la case de
 * secours (passe 1), au CLAVIER (Tab + Entrée, passe 2, PC) —, une passe « illisible » sur le premier écran à champs, une
 * passe « fausse » (réponse révélée). Quiz 56gen130 : un thème entier. Contrôles : 0 erreur console, scrollWidth = largeur,
 * 0 .katex-error, 0 « $ », figure jamais rognée (dans l'écran), cibles des sommets ≥ 44 px, réponse juste jamais refusée.
 */
import { mkdirSync } from 'node:fs'
import { devices } from 'playwright'
import { navigateur, serveur, BASE as _BASE } from '../verif-projection/commun.mjs'
import * as commun from '../verif-projection/commun.mjs'

void _BASE
const BUILD = process.argv[2]
const CAP = process.argv[3] ?? null
if (CAP) mkdirSync(CAP, { recursive: true })
const srv = await serveur(BUILD)
const BASE = commun.BASE
const b = await navigateur()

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
const GENS = { '56gen126': 2, '56gen127': 2, '56gen128': 2, '56gen129': 3 }

function pgcd(a, b) {
  return b === 0 ? a : pgcd(b, a % b)
}
function distanceTapee(e) {
  const { k, m, q } = e.gabarit
  if (e.arete === null) return `${k === 1 ? '' : k}a${m === 1 ? '' : `√${m}`}${q === 1 ? '' : `/${q}`}`
  let n = e.arete * k
  let d = q
  const g = pgcd(n, d)
  n /= g
  d /= g
  return `${m === 1 ? n : `${n === 1 ? '' : n}√${m}`}${d === 1 ? '' : `/${d}`}`
}
const nomReel = (e, x) => e.nom?.[x] ?? x

/** Actions justes : { choix: i } ou { designer: [noms par champ] }, ou { champ: texte }. */
function juste(id, e, p) {
  if (id === '56gen126') return p === 'position' ? { choix: ['secantes', 'paralleles', 'gauches'].indexOf(e.pos) } : { choix: ['perpendiculaires', 'orthogonales', 'ni'].indexOf(e.qualif) }
  if (id === '56gen127') return p === 'verdict' ? { choix: e.perp ? 0 : 1 } : { designer: e.exemple.map((d) => d.join('')) }
  if (id === '56gen128') {
    if (p === 'verdict') return { choix: e.perp ? 0 : 1 }
    if (p === 'plan') return { designer: [e.beta.slice(0, 3).join('')] }
    return { designer: [e.g.join('')] }
  }
  const g = e.gabarit
  if (p === 'designation') return { designer: [g.pied ? nomReel(e, g.pied) : g.perpendiculaire.map((x) => nomReel(e, x)).join('')] }
  return { champ: distanceTapee(e) }
}

const bilan = { parcours: 0, ecrans: 0, faux: 0, defauts: [], cibles: [] }
async function controle(page, ctx) {
  const r = await page.evaluate(() => {
    const main = document.querySelector('main')
    const figs = [...document.querySelectorAll('main svg')].map((s) => s.getBoundingClientRect()).filter((r) => r.width > 150)
    return {
      sw: document.documentElement.scrollWidth,
      w: innerWidth,
      katex: document.querySelectorAll('.katex-error').length,
      dollar: (main?.innerText ?? '').includes('$'),
      nan: /NaN|undefined|Infinity/.test(main?.innerText ?? ''),
      figureRognee: figs.some((f) => f.left < -1 || f.right > innerWidth + 1),
    }
  })
  if (r.sw > r.w + 1 || r.katex || r.dollar || r.nan || r.figureRognee) bilan.defauts.push(`${ctx} ${JSON.stringify(r)}`)
}
const carte = (page) => page.locator('main.card')
async function valider(page, ctx = '') {
  const btn = carte(page).getByRole('button', { name: 'Valider' }).filter({ visible: true }).first()
  if (await btn.isDisabled()) {
    const valeurs = await carte(page).locator('input[type=text]').evaluateAll((l) => l.map((x) => x.value))
    bilan.defauts.push(`${ctx} « Valider » grisé (champs : ${JSON.stringify(valeurs)})`)
    if (CAP) await page.screenshot({ path: `${CAP}/DEFAUT-${ctx.replace(/[^a-z0-9]+/gi, '_')}.png`, fullPage: true })
    throw new Error('valider-grise')
  }
  await btn.click()
  await page.waitForTimeout(150)
}
async function suivant(page, ctx) {
  const btn = page.getByRole('button', { name: /Écran suivant|Nouvel exercice/ }).filter({ visible: true })
  if ((await btn.count()) === 0) {
    if ((await page.getByRole('button', { name: /Un autre exercice/ }).filter({ visible: true }).count()) === 0) bilan.defauts.push(`${ctx} écran non clos après la réponse`)
    return false
  }
  await btn.first().click()
  await page.waitForTimeout(150)
  return true
}
/** Touche un point de la figure (doigt sur téléphone, souris sur PC). */
async function toucher(page, nom, mobile) {
  const cible = carte(page).locator(`svg [aria-label^="sommet ${nom}"], svg [aria-label^="point ${nom}"]`).first()
  // Le point au milieu de l'écran : l'en-tête collant et la barre du bas ne le couvrent pas.
  await cible.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await page.waitForTimeout(200)
  const boite = await cible.boundingBox()
  if (!boite) throw new Error(`point ${nom} introuvable`)
  const x = boite.x + boite.width / 2
  const y = boite.y + boite.height / 2
  if (mobile) await page.touchscreen.tap(x, y)
  else await page.mouse.click(x, y)
  await page.waitForTimeout(40)
}
async function designer(page, champs, mode, mobile) {
  const inputs = carte(page).locator('input[type=text]')
  for (let i = 0; i < champs.length; i++) {
    if (mode === 'taper') {
      await inputs.nth(i).fill(champs[i].toLowerCase())
      continue
    }
    // Le champ actif est celui qu'on touche (ou le dernier tapé) : on le choisit d'abord.
    await inputs.nth(i).click()
    for (const n of champs[i].split('')) {
      if (mode === 'clavier') {
        const g = carte(page).locator(`svg [aria-label^="sommet ${n}"], svg [aria-label^="point ${n}"]`).first()
        await g.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
        await g.focus()
        await page.keyboard.press('Enter')
      } else await toucher(page, n, mobile)
    }
    const v = await inputs.nth(i).inputValue()
    if (v !== champs[i]) bilan.defauts.push(`désignation : champ ${i} = « ${v} » au lieu de « ${champs[i]} » (${mode})`)
  }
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
    for (let vi = 0; vi < nv; vi++) {
      for (const k of [0, 1, 2]) {
        const code = encoderCode(5000 + vi * 61 + k * 19 + (nom === 'pc' ? 11 : 0), vi)
        await page.goto(`${BASE}/entrainement/5e-6h/${id}?code=${code}&dev=1`, { waitUntil: 'networkidle' })
        await page.waitForTimeout(400)
        const c0 = `${nom}/${id}/v${vi}/${code}`
        bilan.parcours++
        let illisibleFait = false
        for (let garde = 0; garde < 6; garde++) {
          const dbg = await page.evaluate((cle) => {
            const d = window[cle]
            return d ? JSON.parse(JSON.stringify({ exercice: d.exercice, phase: d.phase })) : null
          }, `__debug${id}`)
          if (!dbg) {
            bilan.defauts.push(`${c0} pas de crochet debug`)
            break
          }
          const e = dbg.exercice
          const p = dbg.phase
          const ctxE = `${c0}/${p}`
          const a = juste(id, e, p)
          // Cibles des points touchables : 44 px au moins (zone de toucher invisible de 30 unités du repère).
          if (a.designer && garde < 2) {
            const larg = await carte(page).locator('svg[aria-label^="Figure : touche"]').first().boundingBox()
            if (larg) bilan.cibles.push(((2 * 30) / 400) * larg.width)
          }
          const aChamps = a.champ !== undefined || a.designer
          if (!illisibleFait && k === 0 && aChamps) {
            illisibleFait = true
            const champs = carte(page).locator('input[type=text]')
            const n = await champs.count()
            for (let i = 0; i < n; i++) await champs.nth(i).fill('A1?')
            await valider(page)
            const msg = await carte(page).locator('.alert-error').first().innerText().catch(() => '')
            if (!/ne compte pas comme une tentative/.test(msg)) bilan.defauts.push(`${ctxE} illisible : « ${msg} »`)
            if (/tentative \d/.test(await carte(page).innerText())) bilan.defauts.push(`${ctxE} illisible compté comme une tentative`)
            for (let i = 0; i < n; i++) await champs.nth(i).fill('')
          }
          if (k === 2 && garde === 1) {
            bilan.faux++
            if (a.choix !== undefined) {
              await carte(page).locator('.options-grid button').nth(a.choix === 0 ? 1 : 0).click()
              await valider(page)
            } else {
              for (let t = 0; t < 3; t++) {
                const champs = carte(page).locator('input[type=text]')
                const n = await champs.count()
                for (let i = 0; i < n; i++) await champs.nth(i).fill(a.designer ? (e.exempleChamp ?? (p === 'plan' ? e.exemplePlan : e.exempleDroite ?? e.exempleDesignation)) : '123')
                if ((await carte(page).getByRole('button', { name: 'Valider' }).filter({ visible: true }).count()) === 0) break
                await valider(page)
              }
            }
            const txt = await carte(page).innerText()
            if (!/(Écran suivant|Nouvel exercice|Un autre exercice)/.test(txt + (await page.locator('body').innerText()))) {
              // La réponse fausse tapée était peut-être juste (rare) : on ne le compte pas comme un défaut si l'écran est clos.
              bilan.defauts.push(`${ctxE} passe fausse : écran non clos`)
            }
            if (CAP && nom === 'iphone' && vi === 0) await page.screenshot({ path: `${CAP}/${id}-iphone-revele.png`, fullPage: true })
            await controle(page, ctxE)
            if (await page.getByRole('button', { name: /Nouvel exercice|Un autre exercice/ }).filter({ visible: true }).count()) break
            if (!(await suivant(page, ctxE))) break
            continue
          }
          if (CAP && k === 0 && vi === 0 && garde === 0) await page.screenshot({ path: `${CAP}/${id}-${nom}-ecran1.png`, fullPage: true })
          if (a.choix !== undefined) await carte(page).locator('.options-grid button').nth(a.choix).click()
          else if (a.designer) await designer(page, a.designer, k === 1 ? 'taper' : k === 2 && !mobile ? 'clavier' : 'toucher', mobile)
          else await carte(page).locator('input[type=text]').first().fill(a.champ)
          if (CAP && k === 0 && vi === 0 && a.designer) {
            // Aide (deux niveaux) et désignation en cours.
            const aide = carte(page).getByRole('button', { name: /Aide/ }).filter({ visible: true }).first()
            if (await aide.count()) {
              await aide.click()
              await page.waitForTimeout(80)
              if (await aide.count()) await aide.click().catch(() => {})
              await page.waitForTimeout(80)
            }
            await page.screenshot({ path: `${CAP}/${id}-${nom}-designation-aide.png`, fullPage: true })
            const fermer = page.getByRole('button', { name: 'Fermer' }).filter({ visible: true })
            if (await fermer.count()) await fermer.first().click()
          }
          try {
            await valider(page, ctxE)
          } catch {
            break
          }
          bilan.ecrans++
          const txt = await carte(page).innerText()
          const alerte = await carte(page).locator('.alert-error').count()
          if (alerte || /Ce n'était pas le bon choix|Incorrect/.test(txt)) bilan.defauts.push(`${ctxE} réponse juste refusée ${JSON.stringify(a)} — ${txt.slice(0, 200).replace(/\n/g, ' ')}`)
          await controle(page, ctxE)
          if (CAP && k === 0 && vi === 0) await page.screenshot({ path: `${CAP}/${id}-${nom}-${p}-corrige.png`, fullPage: true })
          if (await page.getByRole('button', { name: /Nouvel exercice|Un autre exercice/ }).filter({ visible: true }).count()) break
          if (!(await suivant(page, ctxE))) break
        }
      }
    }
  }
  // Quiz 56gen130 : un thème entier (« Vrai » à chaque fois), puis le résumé.
  await page.goto(`${BASE}/entrainement/5e-6h/56gen130`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(300)
  await controle(page, `${nom}/56gen130/accueil`)
  if (CAP) await page.screenshot({ path: `${CAP}/56gen130-${nom}-accueil.png`, fullPage: true })
  await page.getByRole('button', { name: /^1\. Droites orthogonales/ }).click()
  const vues = new Set()
  for (let q = 0; q < 30; q++) {
    const enonce = await carte(page).innerText()
    if (/Recommencer|Changer de thème/.test(enonce)) break
    vues.add(enonce)
    await carte(page).getByRole('button', { name: /^Vrai$/ }).click()
    await page.waitForTimeout(60)
    const v = carte(page).getByRole('button', { name: 'Valider' }).filter({ visible: true })
    if (await v.count()) await v.first().click()
    await page.waitForTimeout(60)
    if (CAP && q === 1) await page.screenshot({ path: `${CAP}/56gen130-${nom}-correction.png`, fullPage: true })
    await controle(page, `${nom}/56gen130/q${q}`)
    const s = page.getByRole('button', { name: /Question suivante|Voir le résumé/ }).filter({ visible: true })
    if (await s.count()) await s.first().click()
    await page.waitForTimeout(60)
  }
  if (vues.size !== 16) bilan.defauts.push(`${nom}/56gen130 : ${vues.size} affirmations différentes vues (16 attendues)`)
  if (CAP) await page.screenshot({ path: `${CAP}/56gen130-${nom}-resume.png`, fullPage: true })
  if (erreurs.length) bilan.defauts.push(`${nom} erreurs console : ${erreurs.slice(0, 5).join(' | ')}`)
  await ctx.close()
}
await b.close()
srv.close()
const c = bilan.cibles
console.log(`${bilan.parcours} parcours, ${bilan.ecrans} écrans validés juste, ${bilan.faux} passes fausses ; cibles des points : ${c.length ? `${Math.min(...c).toFixed(0)} à ${Math.max(...c).toFixed(0)} px` : '—'} ; ${bilan.defauts.length} défaut(s)`)
for (const d of bilan.defauts.slice(0, 60)) console.log(' - ' + d)
process.exit(bilan.defauts.length ? 1 : 0)
