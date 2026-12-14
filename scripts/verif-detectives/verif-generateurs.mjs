/*
 * Vérification Playwright des « Détective d'erreurs » 56gen177–56gen180 (chantier DÉTECTIVES, 14/12/2026). Build de test
 * servi en local (NODE_ENV=development … npx vite build --mode test --outDir <build>) ; réponses attendues écrites par
 * `attentes.ts` (instance rejouée comme l'appli, solveurs indépendants) :
 *   node scripts/verif-detectives/verif-generateurs.mjs <build> <attentes.json> [dossier des captures]
 * iPhone 13 clair (toucher) et 1 280 px sombre ; chaque variante ouverte par trois `?code=` : k = 0 parcours juste (aides
 * ouvertes, saisie illisible « A1? » sans tentative, désignation EN TOUCHANT la figure), k = 1 réponse de la copie deux
 * fois puis « Je bloque » (dialogue « Point n » du bon point, fermé) puis réponse juste, k = 2 mauvaise ligne (choix fermé
 * clos, réponse révélée). Contrôles : 0 erreur console, scrollWidth = largeur, 0 .katex-error, 0 « $ », 0 NaN, figure
 * jamais rognée, réponse juste jamais refusée, corrigé affiché après chaque écran ; carte de chaque détective visible dans
 * son chapitre (titre, lien) aux deux largeurs.
 */
import { mkdirSync, readFileSync } from 'node:fs'
import { devices } from 'playwright'
import { navigateur, serveur } from '../verif-projection/commun.mjs'
import * as commun from '../verif-projection/commun.mjs'

const BUILD = process.argv[2]
const ATTENTES = JSON.parse(readFileSync(process.argv[3], 'utf8'))
const CAP = process.argv[4] ?? null
if (CAP) mkdirSync(CAP, { recursive: true })
const srv = await serveur(BUILD)
const BASE = commun.BASE
const b = await navigateur()

/** Point du cours où est posée la carte (renvoi attendu dans « Je bloque »). */
const POINT = { '56gen177': 5, '56gen178': 8, '56gen179': 7, '56gen180': 17 }
const CHAPITRE = { '56gen177': 'continuite', '56gen178': 'equations-inequations-trigonometriques', '56gen179': 'orthogonalite-espace', '56gen180': 'geometrie-vectorielle' }
const SECTION = { '56gen177': 'valeurs-intermediaires', '56gen178': 'extremums-sinusoide', '56gen179': 'plan-mediateur', '56gen180': 'applications-geometriques' }

const bilan = { parcours: 0, ecrans: 0, controles: 0, jeBloque: 0, illisibles: 0, defauts: [] }
const defaut = (m) => bilan.defauts.push(m)
async function controle(page, ctx) {
  bilan.controles++
  const r = await page.evaluate(() => {
    const main = document.querySelector('main') ?? document.body
    const figs = [...document.querySelectorAll('main svg')].map((s) => s.getBoundingClientRect()).filter((r) => r.width > 150)
    return {
      sw: document.documentElement.scrollWidth,
      w: innerWidth,
      katex: document.querySelectorAll('.katex-error').length,
      dollar: (main?.innerText ?? '').includes('$'),
      nan: /NaN|undefined|Infinity|\[object/.test(main?.innerText ?? ''),
      figureRognee: figs.some((f) => f.left < -1 || f.right > innerWidth + 1),
    }
  })
  if (r.sw > r.w + 1 || r.katex || r.dollar || r.nan || r.figureRognee) defaut(`${ctx} ${JSON.stringify(r)}`)
}
const carte = (page) => page.locator('main.card')
const champs = (page) => carte(page).locator('input[type=text]:visible')
async function valider(page, ctx) {
  const btn = carte(page).getByRole('button', { name: 'Valider' }).filter({ visible: true }).first()
  if ((await btn.count()) === 0) return defaut(`${ctx} pas de « Valider »`)
  if (await btn.isDisabled()) {
    defaut(`${ctx} « Valider » grisé`)
    if (CAP) await page.screenshot({ path: `${CAP}/DEFAUT-${ctx.replace(/[^a-z0-9]+/gi, '_')}.png`, fullPage: true })
    throw new Error('valider-grise')
  }
  await btn.click()
  await page.waitForTimeout(160)
}
async function suivant(page) {
  const btn = page.getByRole('button', { name: /Écran suivant/ }).filter({ visible: true })
  if ((await btn.count()) === 0) return false
  await btn.first().click()
  await page.waitForTimeout(160)
  return true
}
async function bouton(page, nom) {
  await carte(page).getByRole('button', { name: nom, exact: true }).filter({ visible: true }).first().click()
  await page.waitForTimeout(60)
}
async function toucher(page, nom, mobile) {
  const cible = carte(page).locator(`svg [aria-label^="sommet ${nom}"], svg [aria-label^="point ${nom}"]`).first()
  await cible.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await page.waitForTimeout(150)
  const boite = await cible.boundingBox()
  if (!boite) throw new Error(`point ${nom} introuvable`)
  if (mobile) await page.touchscreen.tap(boite.x + boite.width / 2, boite.y + boite.height / 2)
  else await page.mouse.click(boite.x + boite.width / 2, boite.y + boite.height / 2)
  await page.waitForTimeout(40)
}
async function effacerChamps(page) {
  const n = await champs(page).count()
  for (let i = 0; i < n; i++) await champs(page).nth(i).fill('')
}
/** Joue une action de correction ; `saisie` : désignation tapée dans la case (secours). */
async function agir(page, a, mobile) {
  if (a.choix !== undefined) return carte(page).locator('.options-grid button').nth(a.choix).click()
  if (a.designer) {
    await champs(page).first().click()
    for (const n of a.designer.split('')) await toucher(page, n, mobile)
    return
  }
  if (a.saisie) return champs(page).first().fill(a.saisie[0])
  if (a.liste) {
    if (a.liste.length === 0) return bouton(page, a.aucune)
    const deja = await champs(page).count()
    if (deja === 0) await bouton(page, a.bouton)
    let n = await champs(page).count()
    while (n > a.liste.length) {
      await carte(page).getByRole('button', { name: /Retirer|×/ }).filter({ visible: true }).last().click()
      n = await champs(page).count()
    }
    while (n < a.liste.length) {
      await bouton(page, a.ajouter)
      n = await champs(page).count()
    }
    for (let i = 0; i < a.liste.length; i++) await champs(page).nth(i).fill(a.liste[i])
    return
  }
  for (let i = 0; i < a.champs.length; i++) await champs(page).nth(i).fill(a.champs[i])
}
async function ouvrirAides(page) {
  for (let i = 0; i < 2; i++) {
    const aide = carte(page).getByRole('button', { name: /Aide/ }).filter({ visible: true }).first()
    if (!(await aide.count()) || (await aide.isDisabled())) break
    await aide.click()
    await page.waitForTimeout(80)
  }
  // Sur téléphone, l'aide s'ouvre dans une feuille du bas qui couvre la figure : on la ferme comme l'élève.
  const fermer = page.getByRole('button', { name: 'Fermer', exact: true }).filter({ visible: true })
  if (await fermer.count()) {
    await fermer.first().click()
    await page.waitForTimeout(200)
  }
}
const texteCarte = (page) => carte(page).innerText()

for (const [nom, opts, theme, mobile] of [
  ['iphone', { ...devices['iPhone 13'], deviceScaleFactor: 2 }, 'light', true],
  ['pc', { viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 }, 'dark', false],
]) {
  const ctx = await b.newContext({ ...opts, colorScheme: theme })
  const page = await ctx.newPage()
  const erreurs = []
  page.on('pageerror', (e) => erreurs.push(String(e)))
  page.on('console', (m) => m.type() === 'error' && !/favicon|manifest|service worker|sw\.js|Failed to load resource|supabase/i.test(m.text()) && erreurs.push(m.text()))

  // Cartes dans les chapitres.
  for (const id of Object.keys(CHAPITRE)) {
    await page.goto(`${BASE}/5e-6h/${CHAPITRE[id]}#${SECTION[id]}`, { waitUntil: 'networkidle' })
    await page.waitForTimeout(500)
    const lien = page.locator(`a[href*="/entrainement/5e-6h/${id}"]`).first()
    if ((await lien.count()) === 0) defaut(`${nom} ${id} : carte absente du point ${POINT[id]}`)
    else {
      await lien.scrollIntoViewIfNeeded()
      if (!(await lien.isVisible())) defaut(`${nom} ${id} : carte invisible`)
      const bloc = lien.locator('xpath=ancestor::*[contains(@class,"entrainement") or contains(@class,"carte")][1]')
      if (CAP) await ((await bloc.count()) ? bloc.first() : lien).screenshot({ path: `${CAP}/carte-${id}-${nom}.png` }).catch(() => {})
      const texte = await page.locator('body').innerText()
      if (!/Détective d.erreurs/.test(texte)) defaut(`${nom} ${id} : titre de la carte`)
    }
    await controle(page, `${nom}/chapitre/${id}`)
  }

  for (const att of ATTENTES) {
    const c0 = `${nom}/${att.id}/${att.variante}/k${att.k}/${att.code}`
    bilan.parcours++
    try {
      await page.goto(`${BASE}/entrainement/5e-6h/${att.id}?code=${att.code}&dev=1`, { waitUntil: 'networkidle' })
      await page.waitForTimeout(300)
      const capt = CAP && att.k === 0 && (att.vi === 0 || nom === 'iphone')
      const pref = `${CAP}/${att.id}-${att.variante}-${nom}`
      // Écran 1 : la ligne fausse.
      if (att.k === 2) {
        await carte(page).locator('.options-grid button').nth(att.ligne === 0 ? 1 : 0).click()
        await valider(page, `${c0}/ligne`)
        const t = await texteCarte(page)
        if (!/première erreur est à la ligne/.test(t)) defaut(`${c0}/ligne fausse : réponse non révélée`)
        await controle(page, `${c0}/ligne-faux`)
        if (CAP && att.vi === 0) await page.screenshot({ path: `${CAP}/${att.id}-${nom}-ligne-revelee.png`, fullPage: true })
        continue
      }
      if (capt) await page.screenshot({ path: `${pref}-1-ligne.png`, fullPage: true })
      if (att.k === 0 && att.vi === 0) await ouvrirAides(page)
      await carte(page).locator('.options-grid button').nth(att.ligne).click()
      await valider(page, `${c0}/ligne`)
      bilan.ecrans++
      if (/Ce n'était pas le bon choix|Incorrect/.test(await texteCarte(page))) defaut(`${c0}/ligne : juste refusée`)
      await controle(page, `${c0}/ligne`)
      if (!(await suivant(page))) defaut(`${c0}/ligne : pas d'écran suivant`)
      // Écran 2 : l'erreur.
      if (att.k === 0) await ouvrirAides(page)
      if (capt) await page.screenshot({ path: `${pref}-2-erreur.png`, fullPage: true })
      await carte(page).locator('.options-grid button').nth(att.erreur).click()
      await valider(page, `${c0}/erreur`)
      bilan.ecrans++
      if (/Ce n'était pas le bon choix|Incorrect/.test(await texteCarte(page))) defaut(`${c0}/erreur : juste refusée`)
      await controle(page, `${c0}/erreur`)
      if (!(await suivant(page))) defaut(`${c0}/erreur : pas d'écran suivant`)
      // Écran 3 : la correction.
      const a = att.correction
      const estChamp = a.choix === undefined
      if (att.k === 0) {
        await ouvrirAides(page)
        if (estChamp) {
          if (a.designer) await champs(page).first().fill('A1?')
          else {
            if (a.liste) await agir(page, { ...a, liste: a.liste.length ? a.liste.map(() => 'A1?') : ['A1?'] }, mobile)
            else {
              const n = await champs(page).count()
              for (let i = 0; i < n; i++) await champs(page).nth(i).fill('A1?')
            }
          }
          await valider(page, `${c0}/illisible`)
          const msg = await carte(page).locator('.alert-error').first().innerText().catch(() => '')
          bilan.illisibles++
          if (!/ne compte pas comme une tentative/.test(msg)) defaut(`${c0}/illisible : « ${msg} »`)
          if (/tentative \d/.test(await texteCarte(page))) defaut(`${c0}/illisible compté`)
          if (CAP && att.vi % 3 === 0) await page.screenshot({ path: `${pref}-3-illisible.png`, fullPage: true })
          await effacerChamps(page)
        }
        if (capt) await page.screenshot({ path: `${pref}-3-correction.png`, fullPage: true })
      }
      if (att.k === 1 && estChamp) {
        // Réponse de la copie deux fois : message ciblé, puis « Je bloque ».
        for (let t = 0; t < 2; t++) {
          await effacerChamps(page)
          await agir(page, att.fausse, mobile)
          await valider(page, `${c0}/faux${t}`)
          await page.waitForTimeout(250)
        }
        const txt = await texteCarte(page)
        if (!/tentative 2\/3|réessaie/i.test(txt)) defaut(`${c0}/faux : pas de « tentative 2/3 » — ${txt.slice(-200).replace(/\n/g, ' ')}`)
        const jb = page.getByRole('button', { name: /^Je bloque/ }).filter({ visible: true }).first()
        await page.waitForTimeout(300)
        if ((await jb.count()) === 0) defaut(`${c0} : pas de « Je bloque » après deux essais`)
        else {
          await jb.click()
          await page.waitForTimeout(700)
          const dlg = page.locator('dialog[open]').first()
          const t = (await dlg.count()) ? await dlg.innerText() : ''
          bilan.jeBloque++
          if (!new RegExp(`Point ${POINT[att.id]}\\b`).test(t)) defaut(`${c0} : « Je bloque » sans « Point ${POINT[att.id]} » — ${t.slice(0, 120).replace(/\n/g, ' ')}`)
          if (CAP && att.vi <= 1) await page.screenshot({ path: `${CAP}/${att.id}-${att.variante}-${nom}-jebloque.png`, fullPage: false })
          await page.keyboard.press('Escape')
          await page.waitForTimeout(250)
        }
        await effacerChamps(page)
      }
      if (att.k === 1 && !estChamp) {
        // Conclusion fausse : choix fermé clos, réponse révélée.
        await agir(page, att.fausse, mobile)
        await valider(page, `${c0}/conclusion-fausse`)
        const t = await texteCarte(page)
        if (!/Nouvel exercice|Un autre exercice/.test(t + (await page.locator('body').innerText()))) defaut(`${c0}/conclusion fausse : écran non clos`)
        await controle(page, `${c0}/conclusion-fausse`)
        if (CAP && att.vi <= 3) await page.screenshot({ path: `${CAP}/${att.id}-${att.variante}-${nom}-conclusion-revelee.png`, fullPage: true })
        continue
      }
      await agir(page, a, mobile)
      if (CAP && att.k === 0 && a.designer) await page.screenshot({ path: `${pref}-3-designation.png`, fullPage: true })
      await valider(page, `${c0}/correction`)
      bilan.ecrans++
      const t = await texteCarte(page)
      const alerte = await carte(page).locator('.alert-error').count()
      if (alerte || /Ce n'était pas le bon choix|Incorrect/.test(t)) defaut(`${c0}/correction : juste refusée ${JSON.stringify(a)} — ${t.slice(-240).replace(/\n/g, ' ')}`)
      // Le corrigé est replié derrière « Voir comment on y arrive » : on l'ouvre, puis on cherche ses blocs.
      const voir = carte(page).getByRole('button', { name: /Voir comment on y arrive/ }).filter({ visible: true })
      if (await voir.count()) {
        await voir.first().click()
        await page.waitForTimeout(250)
      }
      const tc = await texteCarte(page)
      if (!/Ce qu.on utilise/.test(tc) || !/Ligne \d/.test(tc)) defaut(`${c0}/correction : corrigé absent — ${tc.slice(-200).replace(/\n/g, ' ')}`)
      await controle(page, `${c0}/correction`)
      if (capt) await page.screenshot({ path: `${pref}-4-corrige.png`, fullPage: true })
    } catch (err) {
      defaut(`${c0} exception ${String(err).slice(0, 160)}`)
    }
  }
  if (erreurs.length) defaut(`${nom} erreurs console : ${erreurs.slice(0, 5).join(' | ')}`)
  await ctx.close()
}
await b.close()
srv.close()
console.log(`${bilan.parcours} parcours, ${bilan.ecrans} écrans validés juste, ${bilan.illisibles} saisies illisibles, ${bilan.jeBloque} « Je bloque », ${bilan.controles} contrôles de page ; ${bilan.defauts.length} défaut(s)`)
for (const d of bilan.defauts.slice(0, 80)) console.log(' - ' + d)
process.exit(bilan.defauts.length ? 1 : 0)
