/*
 * Vérification Playwright des générateurs 56gen143–56gen152 (5e (6h), « Géométrie vectorielle du plan et de l'espace »,
 * chantier GÉNÉRATEURS B, 13/12/2026). Build de test servi en local (NODE_ENV=development … npx vite build --mode test
 * --outDir <build>) :
 *   node scripts/verif-vectorielle/B-verif-generateurs.mjs <build> [dossier des captures]
 * iPhone 13 clair (dsf 2, toucher) et 1 280 px sombre ; chaque variante ouverte par ?code= (trois codes) ; réponse JUSTE
 * donnée par l'interface — champs, choix, « L'angle existe / n'existe pas », listes « Aucune valeur / Au moins une
 * valeur », projeté désigné en TOUCHANT la figure (56gen145) —, une passe « illisible » sur le premier écran à champs, une
 * passe « fausse » (réponse révélée), aides ouvertes. Quiz 56gen152 : un thème entier. Contrôles : 0 erreur console,
 * scrollWidth = largeur, 0 .katex-error, 0 « $ », figure jamais rognée, réponse juste jamais refusée.
 */
import { mkdirSync } from 'node:fs'
import { devices } from 'playwright'
import { navigateur, serveur } from '../verif-projection/commun.mjs'
import * as commun from '../verif-projection/commun.mjs'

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
const GENS = { '56gen143': 4, '56gen144': 2, '56gen145': 3, '56gen146': 4, '56gen147': 3, '56gen148': 4, '56gen149': 4, '56gen150': 4, '56gen151': 2 }

const cosd = (d) => Math.cos((d * Math.PI) / 180)
const nat = (W) => (Math.abs(W) < 1e-9 ? 2 : W > 0 ? 0 : 1)
const frac6 = (x) => `${Math.round(x * 6)}/6`
function cotes(e) {
  const S = { a: e.a, b: e.b, c: e.c }
  const [k1, k2, k3] = e.sommet === 'A' ? ['b', 'c', 'a'] : e.sommet === 'B' ? ['a', 'c', 'b'] : ['a', 'b', 'c']
  return [S[k1], S[k2], S[k3]]
}
function polyTexte(p, L) {
  return p.map((c, d) => (c === 0 ? '' : `${c >= 0 ? '+' : ''}${c}${d === 0 ? '' : d === 1 ? L : `${L}^${d}`}`)).join('') || '0'
}

/** Actions justes : { choix: i } | { champs: [...] } | { designer: [noms] } | { existence: 'oui'|'non', champ } | { liste: [...] }. */
function juste(id, e, p) {
  switch (id) {
    case '56gen143':
      if (p === 'signe') return { choix: Math.abs(e.theta - 90) < 1e-9 ? 2 : e.theta < 90 ? 0 : 1 }
      if (p === 'produit') return { champs: [e.famille === 'remarquable' ? `${e.produitExact.p}*sqrt(${e.produitExact.m})/${e.produitExact.q}` : e.produit.toFixed(2)] }
      if (p === 'cos') return { champs: [`${e.produit}/${e.nu * e.nv}`] }
      return e.theta === null ? { existence: 'non' } : { existence: 'oui', champ: e.theta.toFixed(1) }
    case '56gen144':
      if (p === 'projection') return { champs: [`${e.lProj}`] }
      if (p === 'sens') return { choix: e.memeSens ? 0 : 1 }
      return { champs: [`${e.produit}`] }
    case '56gen145':
      if (p === 'angle') return { champs: [`${e.gabarit.angle}`] }
      if (p === 'pied') return { designer: [e.gabarit.pied] }
      return { champs: [`${e.coef[0] * e.a * e.a}/${e.coef[1]}`] }
    case '56gen146': {
      const s = (u, v) => u.x * v.x + u.y * v.y + u.z * v.z
      if (p === 'produit' || p === 'produitPoints') return { champs: [`${s(e.u, e.v)}`] }
      if (p === 'normes') return { champs: [`sqrt(${s(e.u, e.u)})`, `sqrt(${s(e.v, e.v)})`] }
      if (p === 'compAB') return { champs: [e.u.x, e.u.y, e.u.z].map(String) }
      if (p === 'compCD') return { champs: [e.v.x, e.v.y, e.v.z].map(String) }
      if (p === 'carre') return { champs: [`${s(e.u, e.u)}`] }
      if (p === 't') return { champs: [`${e.t[0]}/${e.t[1]}`] }
      return { champs: [e.E.x, e.E.y, e.E.z].map(frac6) }
    }
    case '56gen147': {
      const s = (u, v) => u.x * v.x + u.y * v.y + u.z * v.z
      if (p === 'produit') return { champs: [`${s(e.u, e.v)}`] }
      if (p === 'normes') return { champs: [`sqrt(${s(e.u, e.u)})`, `sqrt(${s(e.v, e.v)})`] }
      return { champs: [e.theta.toFixed(1)] }
    }
    case '56gen148': {
      if (p === 'produit') return { champs: [`${e.produit[0]}`] }
      if (p === 'verdict') return { choix: e.produit[0] === 0 ? 0 : 1 }
      if (p === 'expression') return { champs: [polyTexte(e.produit, e.lettre)] }
      if (p === 'solution') return { champs: [`${e.solutions[0][0]}/${e.solutions[0][1]}`] }
      if (p === 'valeurs') return { liste: e.solutions.map((s) => `${s[0] / s[1]}`) }
      if (p === 'produits') {
        const T = e.triangle
        return {
          champs: ['A', 'B', 'C'].map((n) => {
            const [x, y] = ['A', 'B', 'C'].filter((m) => m !== n)
            return String((T[x].x - T[n].x) * (T[y].x - T[n].x) + (T[x].y - T[n].y) * (T[y].y - T[n].y) + (T[x].z - T[n].z) * (T[y].z - T[n].z))
          }),
        }
      }
      return { choix: e.droit === null ? 3 : ['A', 'B', 'C'].indexOf(e.droit) }
    }
    case '56gen149': {
      const [x, y, z] = cotes(e)
      if (p === 'carre') return { champs: [e.exact ? `${Math.round(z * z)}` : (z * z).toFixed(2)] }
      if (p === 'cote') return { champs: [e.exact ? `sqrt(${Math.round(z * z)})` : z.toFixed(2)] }
      if (p === 'cos') return { champs: [`${Math.round(x * x + y * y - z * z)}/${Math.round(2 * x * y)}`] }
      if (p === 'angle') return { champs: [e.angle.toFixed(1)] }
      if (p === 'longueurs') return { champs: [e.c, e.b, e.a].map((l) => `sqrt(${Math.round(l * l)})`) }
      if (p === 'produit') return { champs: [(e.f1 * e.f2 * cosd(e.angle)).toFixed(2)] }
      return { champs: [e.a.toFixed(1)] }
    }
    case '56gen150':
      if (p === 'nature' || p === 'natureComp') return { choix: nat(e.W) }
      if (p === 'travail' || p === 'travailComp') return { champs: [`${Math.round(e.W)}`] }
      if (p === 'poids') return { champs: [(e.m * 9.81).toFixed(2)] }
      return { champs: [`${e.theta}`] }
    case '56gen151':
      if (p === 'composantes') return { champs: [e.F3.x, e.F3.y, e.F3.z].map(String) }
      return { champs: [Math.hypot(e.F3.x, e.F3.y, e.F3.z).toFixed(1)] }
  }
}

const bilan = { parcours: 0, ecrans: 0, faux: 0, defauts: [] }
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
    bilan.defauts.push(`${ctx} « Valider » grisé`)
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
async function toucher(page, nom, mobile) {
  const cible = carte(page).locator(`svg [aria-label^="sommet ${nom}"], svg [aria-label^="point ${nom}"]`).first()
  await cible.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await page.waitForTimeout(200)
  const boite = await cible.boundingBox()
  if (!boite) throw new Error(`point ${nom} introuvable`)
  if (mobile) await page.touchscreen.tap(boite.x + boite.width / 2, boite.y + boite.height / 2)
  else await page.mouse.click(boite.x + boite.width / 2, boite.y + boite.height / 2)
  await page.waitForTimeout(40)
}
const champsVisibles = (page) => carte(page).locator('input[type=text]:visible')
async function bouton(page, nom) {
  await carte(page).getByRole('button', { name: nom }).filter({ visible: true }).first().click()
  await page.waitForTimeout(60)
}
async function agir(page, a, mobile, k) {
  if (a.choix !== undefined) return carte(page).locator('.options-grid button').nth(a.choix).click()
  if (a.designer) {
    await champsVisibles(page).first().click()
    if (k === 1) return champsVisibles(page).first().fill(a.designer[0].toLowerCase())
    for (const n of a.designer[0].split('')) await toucher(page, n, mobile)
    return
  }
  if (a.existence) {
    await bouton(page, a.existence === 'oui' ? "L'angle existe" : "L'angle n'existe pas")
    if (a.existence === 'oui') await champsVisibles(page).first().fill(a.champ)
    return
  }
  if (a.liste) {
    if (a.liste.length === 0) return bouton(page, 'Aucune valeur')
    await bouton(page, 'Au moins une valeur')
    for (let i = 0; i < a.liste.length; i++) {
      if (i > 0) await bouton(page, '+ Ajouter une valeur')
      await champsVisibles(page).nth(i).fill(a.liste[i])
    }
    return
  }
  for (let i = 0; i < a.champs.length; i++) await champsVisibles(page).nth(i).fill(a.champs[i])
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
        const code = encoderCode(7000 + vi * 61 + k * 19 + (nom === 'pc' ? 11 : 0), vi)
        await page.goto(`${BASE}/entrainement/5e-6h/${id}?code=${code}&dev=1`, { waitUntil: 'networkidle' })
        await page.waitForTimeout(350)
        const c0 = `${nom}/${id}/v${vi}/${code}`
        bilan.parcours++
        let illisibleFait = false
        for (let garde = 0; garde < 6; garde++) {
          const dbg = await page.evaluate((cle) => {
            const d = window[cle]
            if (!d) return null
            const e = { ...d.exercice }
            delete e.svg
            delete e.touchable
            return JSON.parse(JSON.stringify({ exercice: e, phase: d.phase }))
          }, `__debug${id}`)
          if (!dbg) {
            bilan.defauts.push(`${c0} pas de crochet debug`)
            break
          }
          const e = dbg.exercice
          const p = dbg.phase
          const ctxE = `${c0}/${p}`
          const a = juste(id, e, p)
          if (!illisibleFait && k === 0 && a.champs) {
            illisibleFait = true
            const n = await champsVisibles(page).count()
            for (let i = 0; i < n; i++) await champsVisibles(page).nth(i).fill('A1?')
            await valider(page, ctxE)
            const msg = await carte(page).locator('.alert-error').first().innerText().catch(() => '')
            if (!/ne compte pas comme une tentative/.test(msg)) bilan.defauts.push(`${ctxE} illisible : « ${msg} »`)
            if (/tentative \d/.test(await carte(page).innerText())) bilan.defauts.push(`${ctxE} illisible compté comme une tentative`)
            for (let i = 0; i < n; i++) await champsVisibles(page).nth(i).fill('')
          }
          if (k === 2 && garde === 1) {
            bilan.faux++
            if (a.choix !== undefined) {
              await carte(page).locator('.options-grid button').nth(a.choix === 0 ? 1 : 0).click()
              await valider(page, ctxE)
            } else if (a.existence) {
              await agir(page, a.existence === 'oui' ? { existence: 'non' } : { existence: 'oui', champ: '45' }, mobile, k)
              await valider(page, ctxE)
              for (let t = 0; t < 2 && (await carte(page).getByRole('button', { name: 'Valider' }).filter({ visible: true }).count()); t++) await valider(page, ctxE)
            } else if (a.liste) {
              await agir(page, { liste: a.liste.length ? [] : ['99'] }, mobile, k)
              for (let t = 0; t < 3 && (await carte(page).getByRole('button', { name: 'Valider' }).filter({ visible: true }).count()); t++) await valider(page, ctxE)
            } else {
              for (let t = 0; t < 3; t++) {
                if (a.designer) await champsVisibles(page).first().fill(e.exemplePied)
                else {
                  const n = await champsVisibles(page).count()
                  for (let i = 0; i < n; i++) await champsVisibles(page).nth(i).fill('123')
                }
                if ((await carte(page).getByRole('button', { name: 'Valider' }).filter({ visible: true }).count()) === 0) break
                await valider(page, ctxE)
              }
            }
            const txt = (await carte(page).innerText()) + (await page.locator('body').innerText())
            if (!/(Écran suivant|Nouvel exercice|Un autre exercice)/.test(txt)) bilan.defauts.push(`${ctxE} passe fausse : écran non clos`)
            if (CAP && nom === 'iphone' && vi === 0) await page.screenshot({ path: `${CAP}/${id}-iphone-revele.png`, fullPage: true })
            await controle(page, ctxE)
            if (await page.getByRole('button', { name: /Nouvel exercice|Un autre exercice/ }).filter({ visible: true }).count()) break
            if (!(await suivant(page, ctxE))) break
            continue
          }
          if (CAP && k === 0 && garde === 0) await page.screenshot({ path: `${CAP}/${id}-v${vi}-${nom}-ecran1.png`, fullPage: true })
          await agir(page, a, mobile, k)
          if (CAP && k === 0 && vi === 0 && garde === 0) {
            const aide = carte(page).getByRole('button', { name: /Aide/ }).filter({ visible: true }).first()
            if (await aide.count()) {
              await aide.click()
              await page.waitForTimeout(80)
              if (await aide.count()) await aide.click().catch(() => {})
              await page.waitForTimeout(80)
            }
            await controle(page, `${ctxE}/aides`)
            await page.screenshot({ path: `${CAP}/${id}-${nom}-aides.png`, fullPage: true })
          }
          try {
            await valider(page, ctxE)
          } catch {
            break
          }
          bilan.ecrans++
          const txt = await carte(page).innerText()
          const alerte = await carte(page).locator('.alert-error').count()
          if (alerte || /Ce n'était pas le bon choix|Incorrect/.test(txt)) bilan.defauts.push(`${ctxE} réponse juste refusée ${JSON.stringify(a)} — ${txt.slice(0, 220).replace(/\n/g, ' ')}`)
          await controle(page, ctxE)
          if (CAP && k === 0 && vi === 0) await page.screenshot({ path: `${CAP}/${id}-${nom}-${p}-corrige.png`, fullPage: true })
          if (await page.getByRole('button', { name: /Nouvel exercice|Un autre exercice/ }).filter({ visible: true }).count()) break
          if (!(await suivant(page, ctxE))) break
        }
      }
    }
  }
  // Quiz 56gen152 : un thème entier (« Vrai » à chaque fois), puis le résumé.
  await page.goto(`${BASE}/entrainement/5e-6h/56gen152`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(300)
  await controle(page, `${nom}/56gen152/accueil`)
  if (CAP) await page.screenshot({ path: `${CAP}/56gen152-${nom}-accueil.png`, fullPage: true })
  await page.getByRole('button', { name: /^1\. Nombre ou vecteur/ }).click()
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
    if (CAP && q === 1) await page.screenshot({ path: `${CAP}/56gen152-${nom}-correction.png`, fullPage: true })
    await controle(page, `${nom}/56gen152/q${q}`)
    const s = page.getByRole('button', { name: /Question suivante|Voir le résumé/ }).filter({ visible: true })
    if (await s.count()) await s.first().click()
    await page.waitForTimeout(60)
  }
  if (vues.size !== 11) bilan.defauts.push(`${nom}/56gen152 : ${vues.size} affirmations différentes vues (11 attendues)`)
  if (CAP) await page.screenshot({ path: `${CAP}/56gen152-${nom}-resume.png`, fullPage: true })
  if (erreurs.length) bilan.defauts.push(`${nom} erreurs console : ${erreurs.slice(0, 5).join(' | ')}`)
  await ctx.close()
}
await b.close()
srv.close()
console.log(`${bilan.parcours} parcours, ${bilan.ecrans} écrans validés juste, ${bilan.faux} passes fausses ; ${bilan.defauts.length} défaut(s)`)
for (const d of bilan.defauts.slice(0, 80)) console.log(' - ' + d)
process.exit(bilan.defauts.length ? 1 : 0)
