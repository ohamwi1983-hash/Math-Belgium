/*
 * Vérification Playwright du panneau des évaluations (09/12/2026) : remise à zéro, total par compétence, document en
 * cours (nom, classe, date), reprendre / récents, « Préparer le document » depuis la fiche du carnet et document
 * rattaché, versions (revenir), version de rattrapage, ancien document relu à l'identique. NON importé par l'application.
 * Usage :
 *   NODE_ENV=development npx vite build --mode test --outDir <build>
 *   node scripts/verif-panneau-eval/verif-panneau.mjs <build> [dossier des captures]
 * Faux client et données : `scripts/verif-espace/faux-supabase.js` (table `plans_versions`, filtre jsonb, option
 * `sans0021`), `scripts/verif-espace/donnees.mjs` (vendredi 27/11/2026 10 h ; 6e B, 5e A et son interro du 3/12).
 */
import { createRequire } from 'node:module'
import { mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { demarrerServeur } from '../verif-espace/serveur.mjs'
import { MAINTENANT, donnees, C6B, C5A, EV_5A } from '../verif-espace/donnees.mjs'

const { chromium, devices } = createRequire('/opt/node22/lib/node_modules/')('playwright')
const ICI = dirname(fileURLToPath(import.meta.url))
const ESPACE = join(ICI, '..', 'verif-espace')
const BUILD = process.argv[2]
const CAPTURES = process.argv[3] || join(ICI, 'captures')
const PORT = 5447
const BASE = `http://localhost:${PORT}`
if (!BUILD) {
  console.error('Usage : node scripts/verif-panneau-eval/verif-panneau.mjs <build> [captures]')
  process.exit(1)
}
const MATIERE = `/evaluation?matiere=6e-6h~fonctions-logarithmes:proprietes,equations&classe=6e%20B&cid=${C6B}`

let ok = 0
const echecs = []
function verifier(cond, quoi) {
  if (cond) ok++
  else {
    echecs.push(quoi)
    console.log(`  ✗ ${quoi}`)
  }
}
const norm = (t) => (t ?? '').replace(/\s+/g, ' ').trim()

async function contexte(browser, { mobile = false, sombre = false, options = {}, base = donnees() } = {}) {
  const ctx = await browser.newContext({
    ...(mobile ? { ...devices['iPhone 13'], defaultBrowserType: undefined } : { viewport: { width: 1280, height: 900 } }),
    colorScheme: sombre ? 'dark' : 'light',
    locale: 'fr-BE',
    timezoneId: 'Europe/Brussels',
    deviceScaleFactor: 2,
  })
  await ctx.addInitScript(`window.__MB_DONNEES__ = ${JSON.stringify(base)}; window.__MB_OPTIONS__ = ${JSON.stringify(options)};`)
  await ctx.addInitScript({ path: join(ESPACE, 'faux-supabase.js') })
  const page = await ctx.newPage()
  await page.clock.setFixedTime(new Date(MAINTENANT))
  const erreurs = []
  page.on('console', (m) => {
    if (m.type() === 'error' && !/favicon|ERR_INVALID_URL|Failed to load resource|fonts\.g/.test(m.text()) && !(m.location().url === 'about:srcdoc' && /^Blocked script execution/.test(m.text()))) erreurs.push(m.text())
  })
  page.on('pageerror', (e) => erreurs.push(String(e)))
  page.on('dialog', (d) => {
    erreurs.push(`fenêtre inattendue : ${d.message()}`)
    void d.dismiss()
  })
  return { ctx, page, erreurs }
}

async function aller(page, chemin, attendre, delai = 700) {
  await page.goto(`${BASE}${chemin}`, { waitUntil: 'domcontentloaded' })
  if (attendre) await page.waitForSelector(attendre, { timeout: 90000 })
  await page.waitForTimeout(delai)
}
const db = (page) => page.evaluate(() => JSON.parse(JSON.stringify(window.__MB_FAUX_DB__())))
async function capture(page, nom, el) {
  await page.waitForTimeout(400)
  if (el) return page.locator(el).first().screenshot({ path: join(CAPTURES, `${nom}.png`) })
  return page.screenshot({ path: join(CAPTURES, `${nom}.png`) })
}
async function largeurOk(page, quoi) {
  const r = await page.evaluate(() => ({ s: document.documentElement.scrollWidth, w: window.innerWidth }))
  verifier(r.s <= r.w, `${quoi} : scrollWidth ${r.s} ≤ largeur ${r.w}`)
}
async function cibles(page, selecteur, quoi) {
  const petites = await page.evaluate(
    (sel) =>
      [...document.querySelectorAll(sel)]
        .filter((e) => e.offsetParent !== null)
        .map((e) => ({ t: e.textContent.trim().slice(0, 30), h: Math.round(e.getBoundingClientRect().height) }))
        .filter((x) => x.h < 44),
    selecteur,
  )
  verifier(petites.length === 0, `${quoi} : cibles ≥ 44 px ${petites.length ? JSON.stringify(petites) : ''}`)
}
const nombreImprime = async (page) => Number(norm(await page.locator('.conc-chiffres div').first().locator('b').textContent()))
/** Points par compétence lus dans « Total par compétence » (1, 2, 3). */
async function pointsCompetences(page) {
  const t = await page.locator('.conc-ajuster-comp-nom b').allInnerTexts()
  return t.map((x) => Number(x.replace(/\s*pts?/, '').replace(',', '.')))
}
async function totalAffiche(page) {
  const b = norm(await page.locator('.conc-chiffres div').nth(3).locator('b').textContent())
  return Number(b.replace(',', '.'))
}
async function generer(page) {
  await page.locator('.conc-generer:visible, .conc-barre-mobile .conc-bouton-principal:visible').first().click()
  await page.waitForFunction(() => document.querySelectorAll('.admin-eval-documents li').length >= 3, null, { timeout: 180000 })
  await page.waitForTimeout(500)
}
async function enregistrer(page, nouveau = false) {
  const avant = norm(await page.locator('.conc-actions').innerText())
  await page.locator(nouveau ? 'button[data-action="enregistrer-nouveau"]' : 'button[data-action="enregistrer"]').click()
  await page.waitForFunction((a) => {
    const t = (document.querySelector('.conc-actions')?.textContent ?? '').replace(/\s+/g, ' ')
    return /(enregistré|mis à jour) dans vos documents/.test(t) && t !== a
  }, avant, { timeout: 60000 })
  await page.waitForTimeout(500)
  return norm(await page.locator('.conc-actions .admin-eval-lien').last().innerText())
}

/* --------------------------------------------------------------------------------------- panneau */

async function phasePanneau(browser) {
  console.log('\n== Panneau : nom / classe / date, remise à zéro, total par compétence, enregistrer, versions (1 280 px, clair)')
  const { page, ctx, erreurs } = await contexte(browser)
  await aller(page, MATIERE, '.conc-generer', 1500)

  // Nom proposé d'office avec la classe du carnet.
  const nom = await page.locator('#eval-titre').inputValue()
  verifier(/^Évaluation 6e B — /.test(nom), `titre proposé : « ${nom} »`)
  // Nom du fichier (17/12/2026) : « numéro – classe – titre », distinct du titre imprimé.
  verifier(/^1 – 6e B – Évaluation — /.test(await page.locator('#eval-nom-fichier').inputValue()), `nom du fichier proposé : « ${await page.locator('#eval-nom-fichier').inputValue()} »`)
  verifier((await page.locator('#eval-classe').inputValue()) === C6B, 'classe : 6e B (lien du carnet)')
  verifier((await page.locator('#eval-classe option').allInnerTexts()).includes('6e B') && !(await page.locator('#eval-classe option').allInnerTexts()).includes('5e A'), 'classes de l’année (6e) seulement')
  verifier((await page.locator('#eval-date').inputValue()) === '2026-11-27', 'date du jour')
  verifier(/Nouveau document/i.test(await page.locator('.conc-document-barre').innerText()), 'barre : « Nouveau document »')
  await capture(page, '01-document-nom-classe-date-ordinateur', '.conc-document')
  // Changer de classe : le nom proposé suit ; « Aucune » : titre d'avant.
  await page.locator('#eval-classe').selectOption('')
  verifier(/^Évaluation — /.test(await page.locator('#eval-titre').inputValue()), 'sans classe : nom d’avant (« Évaluation — … »)')
  await page.locator('#eval-classe').selectOption(C6B)
  verifier(/^Évaluation 6e B — /.test(await page.locator('#eval-titre').inputValue()), 'classe remise : le nom proposé suit')

  // ---- Remise à zéro + annuler
  const n0 = await nombreImprime(page)
  verifier(n0 > 0, `sélection du carnet : ${n0} questions`)
  await page.locator('.conc-tout-effacer').click()
  const dlg = page.locator('.conc-panier .conc-confirmer[role="alertdialog"]')
  verifier(await dlg.isVisible(), 'confirmation DANS le panneau')
  verifier(await page.evaluate(() => document.activeElement?.textContent?.trim() === 'Garder'), 'focus sur « Garder »')
  await capture(page, '02-tout-effacer-confirmation-ordinateur', '.conc-panier')
  await page.keyboard.press('Escape')
  verifier((await dlg.count()) === 0 && (await nombreImprime(page)) === n0, 'Échap : rien n’est effacé')
  await page.locator('.conc-tout-effacer').click()
  await page.locator('.conc-confirmer button', { hasText: 'Tout effacer' }).click()
  verifier((await nombreImprime(page)) === 0, 'Tout effacer : 0 question')
  verifier(/^Évaluation 6e B — /.test(await page.locator('#eval-titre').inputValue()) && (await page.locator('#eval-classe').inputValue()) === C6B, 'Tout effacer : nom et classe gardés')
  verifier(await page.locator('.conc-panier .conc-annulable').isVisible(), '« Annuler » proposé')
  await capture(page, '03-tout-effacer-annuler-ordinateur', '.conc-panier')
  await page.locator('.conc-panier .conc-annulable button', { hasText: 'Annuler' }).click()
  verifier((await nombreImprime(page)) === n0, `Annuler : la sélection revient (${n0})`)

  // ---- Total par compétence
  const avant = await pointsCompetences(page)
  verifier(avant.length === 3, `trois compétences affichées (${avant.join(' / ')})`)
  const principale = avant.indexOf(Math.max(...avant)) + 1
  const noms = { 1: 'Connaître', 2: 'Appliquer', 3: 'Transférer' }
  for (const cible of ['20', '12,5']) {
    await page.locator(`#eval-total-p${principale}`).fill(cible)
    await page.locator(`button[aria-label="Ajuster le total ${noms[principale]}"]`).click()
    await page.waitForTimeout(400)
    const apres = await pointsCompetences(page)
    const v = Number(cible.replace(',', '.'))
    verifier(apres[principale - 1] === v, `${noms[principale]} → ${cible} : ${apres[principale - 1]} pts`)
    verifier(apres.every((x, i) => i === principale - 1 || x === avant[i]), `${noms[principale]} → ${cible} : les autres compétences n’ont pas bougé`)
    const total = await totalAffiche(page)
    verifier(Math.abs(total - (apres[0] + apres[1] + apres[2])) < 1e-9, `${cible} : le total général suit (${total})`)
    const msg = norm(await page.locator(`#eval-total-p${principale}-aide`).innerText())
    verifier(new RegExp(`${noms[principale]} : ${cible.replace(',', ',')} pts`).test(msg), `message : ${msg}`)
  }
  await capture(page, '04-total-par-competence-ordinateur', '.conc-ajuster')
  // Une compétence sans question : message.
  const vide = avant.findIndex((x) => x === 0) + 1
  if (vide > 0) {
    await page.locator(`#eval-total-p${vide}`).fill('5')
    await page.locator(`button[aria-label="Ajuster le total ${noms[vide]}"]`).click()
    await page.waitForTimeout(300)
    verifier(/Aucune question .* ajoutez-en/.test(norm(await page.locator(`#eval-total-p${vide}-aide`).innerText())), `${noms[vide]} sans question : message`)
  }
  // Saisie illisible : message, rien n'est écrasé.
  await page.locator(`#eval-total-p${principale}`).fill('vingt')
  await page.locator(`button[aria-label="Ajuster le total ${noms[principale]}"]`).click()
  await page.waitForTimeout(300)
  verifier((await pointsCompetences(page))[principale - 1] === 12.5 && (await page.locator(`#eval-total-p${principale}-aide`).getAttribute('role')) === 'alert', 'saisie illisible : message, rien n’est changé')
  // Total général ensuite : il l'emporte (proportions gardées).
  await page.locator('#eval-total-voulu').fill('30')
  await page.locator('.conc-ajuster button', { hasText: /^Ajuster au total/ }).click()
  await page.waitForTimeout(400)
  verifier((await totalAffiche(page)) === 30, 'total général 30 ensuite : il l’emporte')
  verifier(/proportions entre compétences sont gardées/.test(norm(await page.locator('#eval-ajuster-aide').innerText())), 'message du total général : proportions gardées')
  verifier((await page.locator('input[type="number"]').count()) === 0, 'aucun champ numérique')

  // ---- Générer, enregistrer (document rattaché à la classe), versions
  await page.locator('#eval-titre').fill('Évaluation 6e B — logarithmes')
  await generer(page)
  const pointsPanneau = await totalAffiche(page)
  const msg1 = await enregistrer(page)
  verifier(/« 1 – 6e B – Évaluation — logarithmes » enregistré dans vos documents \(version 1\)/.test(msg1), `enregistré (version 1) : ${msg1.slice(0, 90)}`)
  let base = await db(page)
  let plan = base.plans.find((p) => p.titre === '1 – 6e B – Évaluation — logarithmes')
  verifier(plan && plan.contenu.rattachement?.classeId === C6B && plan.contenu.rattachement?.classeNom === '6e B', 'plan : rattaché à la 6e B')
  verifier(plan?.contenu.entete.titre === 'Évaluation 6e B — logarithmes' && plan?.contenu.numeroDocument === 1, 'titre imprimé gardé (le nom du fichier est à part), numéro 1')
  verifier(base.plans_versions?.filter((v) => v.plan_id === plan?.id).length === 1 && base.plans_versions[0].motif === 'creation', 'version 1 (premier enregistrement)')
  verifier(/Document ouvert/i.test(await page.locator('.conc-document-barre').innerText()), 'barre : « Document ouvert »')
  verifier(/Enregistrer les modifications/.test(await page.locator('button[data-action="enregistrer"]').innerText()), 'bouton : « Enregistrer les modifications »')
  const msg2 = await enregistrer(page)
  base = await db(page)
  verifier(/mis à jour dans vos documents \(version 2\)/.test(msg2) && base.plans.length === 1 && base.plans_versions.length === 2, `deuxième « Enregistrer » : même document, version 2 (${base.plans.length} document)`)
  const codesA = norm(await page.locator('.admin-eval-codes').innerText())
  const msg3 = await enregistrer(page, true)
  base = await db(page)
  verifier(/enregistré dans vos documents \(version 1\)/.test(msg3) && base.plans.length === 2, '« Enregistrer comme nouveau document » : deuxième document')
  await capture(page, '05-enregistre-document-ouvert-ordinateur', '.conc-document')

  // ---- Reprendre / récents
  await aller(page, '/evaluation', '.conc-document', 1500)
  const barre = norm(await page.locator('.conc-document-barre').innerText())
  verifier(/Reprendre 1 – 6e B – Évaluation — logarithmes \(modifiée aujourd’hui\)/i.test(barre), `« Reprendre : … (modifiée aujourd’hui) » (${barre.slice(0, 80)})`)
  await page.locator('.conc-document-actions button', { hasText: 'Récents' }).click()
  verifier((await page.locator('#conc-recents li').count()) === 2, 'récents : 2 documents du même type')
  await capture(page, '06-reprendre-recents-ordinateur', '.conc-document')
  await page.locator('.conc-document-reprendre').click()
  await page.waitForFunction(() => document.querySelectorAll('.admin-eval-documents li').length >= 3, null, { timeout: 120000 })
  verifier((await page.locator('#eval-titre').inputValue()) === 'Évaluation 6e B — logarithmes' && (await page.locator('#eval-classe').inputValue()) === C6B, 'repris : nom et classe reviennent')
  verifier(norm(await page.locator('.admin-eval-codes').innerText()) === codesA, 'repris : mêmes exercices (codes identiques)')
  verifier((await totalAffiche(page)) === pointsPanneau, `repris : mêmes points (${pointsPanneau})`)

  // ---- Nouveau document + annuler
  const nRepris = await nombreImprime(page)
  await page.locator('.conc-document-actions button', { hasText: 'Nouveau document' }).click()
  await capture(page, '07-nouveau-document-confirmation-ordinateur', '.conc-document')
  await page.locator('.conc-document .conc-confirmer button', { hasText: 'Nouveau document' }).click()
  verifier((await nombreImprime(page)) === 0 && (await page.locator('#eval-classe').inputValue()) === '' && /^Évaluation — /.test(await page.locator('#eval-titre').inputValue()), 'Nouveau document : sélection, classe et nom remis à zéro')
  verifier((await page.locator('.admin-eval-documents').count()) === 0, 'Nouveau document : documents générés retirés')
  await page.locator('.conc-document .conc-annulable button', { hasText: 'Annuler' }).click()
  verifier((await nombreImprime(page)) === nRepris && (await page.locator('#eval-titre').inputValue()) === 'Évaluation 6e B — logarithmes', 'Annuler : tout revient')
  verifier(erreurs.length === 0, `0 erreur console (${erreurs.slice(0, 3).join(' | ')})`)
  await ctx.close()
  return { plan, base }
}

/* ------------------------------------------------------------------ carnet → panneau → fiche → coffre */

async function phaseCarnet(browser, { mobile = false, sombre = false } = {}) {
  const suffixe = `${mobile ? 'telephone' : 'ordinateur'}-${sombre ? 'sombre' : 'clair'}`
  console.log(`\n== Fiche du carnet → « Préparer le document » → document rattaché → versions → rattrapage (${suffixe})`)
  const { page, ctx, erreurs } = await contexte(browser, { mobile, sombre })
  await aller(page, `/carnet/classe/${C5A}?fiche=${EV_5A}`, '.carnet-panneau[role="dialog"]', 1500)
  const lien = page.locator('.carnet-panneau a[data-action="preparer-document"]')
  verifier(/Préparer le document/.test(await lien.innerText()), 'fiche : « Préparer le document »')
  const href = decodeURIComponent((await lien.getAttribute('href')) ?? '')
  verifier(href.includes(`evenement=${EV_5A}`) && href.includes('date=2026-12-03') && href.includes('nom=Interro') && href.includes(`cid=${C5A}`), 'lien : évaluation, date, nom, classe')
  await lien.click()
  await page.waitForSelector('.conc-document', { timeout: 90000 })
  await page.waitForTimeout(1500)
  verifier((await page.locator('#eval-titre').inputValue()) === 'Interro 5e A — Suites', `nom proposé : « ${await page.locator('#eval-titre').inputValue()} »`)
  verifier((await page.locator('#eval-classe').inputValue()) === C5A && (await page.locator('#eval-date').inputValue()) === '2026-12-03', 'prérempli : classe 5e A, date du 3/12')
  verifier(/Pour l’évaluation annoncée dans Mes classes/.test(await page.locator('.conc-document').innerText()), 'rattachement annoncé')
  verifier((await nombreImprime(page)) > 0, 'points et exercices de l’annonce préremplis')
  await capture(page, `08-panneau-depuis-fiche-${suffixe}`, '.conc-document')
  if (mobile) {
    await cibles(page, '.conc-document .conc-bouton, #eval-classe, #eval-date, #eval-titre', 'bloc document (téléphone)')
    await largeurOk(page, 'panneau (téléphone)')
  }
  await generer(page)
  if (mobile) {
    await page.locator('.conc-barre-ouvrir').click()
    await page.waitForTimeout(400)
    await cibles(page, '.conc-panier .conc-tout-effacer, .conc-ajuster-comp .conc-bouton', 'panier (téléphone)')
    await capture(page, `09-panier-telephone-${sombre ? 'sombre' : 'clair'}`)
  }
  await enregistrer(page)
  let base = await db(page)
  const plan = base.plans.find((p) => p.titre === '1 – 5e A – Interro — Suites')
  verifier(plan?.contenu.entete.titre === 'Interro 5e A — Suites', 'titre imprimé « Interro 5e A — Suites », nom « 1 – 5e A – Interro — Suites »')
  verifier(plan?.contenu.rattachement?.evenementId === EV_5A && plan?.contenu.rattachement?.classeId === C5A, 'document rattaché à l’évaluation annoncée (et à la 5e A)')

  // Fiche : « Document : … — Ouvrir / Imprimer »
  await aller(page, `/carnet/classe/${C5A}?fiche=${EV_5A}`, '.carnet-panneau[role="dialog"]', 1500)
  await page.waitForSelector('.fi-documents li', { timeout: 15000 })
  const fiche = norm(await page.locator('.fi-documents').innerText())
  verifier(/1 – 5e A – Interro — Suites/.test(fiche) && /Ouvrir/.test(fiche) && /Imprimer/.test(fiche), `fiche : document rattaché (${fiche.slice(0, 60)})`)
  verifier((await page.locator('.fi-documents a', { hasText: 'Ouvrir' }).getAttribute('href')) === `/evaluation?plan=${plan.id}`, 'Ouvrir → panneau (?plan=)')
  verifier((await page.locator('.fi-documents a', { hasText: 'Imprimer' }).getAttribute('href')) === `/coffre?id=${plan.id}&voir=questions`, 'Imprimer → Mes documents, section Questions')
  verifier(/Préparer un autre document/.test(await page.locator('.carnet-panneau a[data-action="preparer-document"]').innerText()), 'bouton : « Préparer un autre document »')
  await capture(page, `10-fiche-carnet-document-${suffixe}`, '.carnet-panneau')
  if (mobile) await cibles(page, '.fi-documents a', 'fiche (téléphone)')

  // Panneau : un deuxième enregistrement → version 2.
  await aller(page, `/evaluation?plan=${plan.id}`, '.admin-eval-documents li', 1500)
  if (mobile) {
    await page.locator('.conc-barre-ouvrir').click()
    await page.waitForTimeout(300)
  }
  await page.locator('#eval-nom-fichier').fill('1 – 5e A – Interro — Suites (v2)')
  await enregistrer(page)
  base = await db(page)
  verifier(base.plans_versions.filter((v) => v.plan_id === plan.id).length === 2 && base.plans.find((p) => p.id === plan.id).titre === '1 – 5e A – Interro — Suites (v2)', 'version 2 (nom changé)')

  // Coffre : « Versions » → revenir à la version 1.
  await aller(page, `/coffre?id=${plan.id}`, mobile ? '.coffre-tiroir' : '.coffre-fiche', 1500)
  if (mobile) {
    await page.locator('.coffre-tiroir-poignee').click()
    await page.waitForTimeout(500)
  }
  const etiq = norm(await page.locator('.coffre-etiquettes').first().innerText())
  verifier(/Classe 5e A/.test(etiq) && /Date du document : 03\/12\/2026/.test(etiq) && /Lié à une évaluation de Mes classes/.test(etiq), `coffre : classe, date, lien (${etiq.slice(0, 120)})`)
  await page.waitForSelector('.coffre-versions-liste li', { timeout: 15000 })
  verifier((await page.locator('.coffre-versions-liste li').count()) === 2, 'Versions : 2')
  await page.locator('.coffre-versions-liste button', { hasText: 'Revenir à cette version' }).first().click()
  await capture(page, `11-versions-coffre-${suffixe}`, '.coffre-versions')
  await page.locator('.coffre-versions .coffre-confirmation button', { hasText: 'Revenir à cette version' }).click()
  await page.waitForFunction(() => /est revenu à la version 1/.test(document.body.innerText), null, { timeout: 20000 })
  base = await db(page)
  const apres = base.plans.find((p) => p.id === plan.id)
  const v1 = base.plans_versions.find((v) => v.plan_id === plan.id && v.numero === 1)
  verifier(apres.titre === '1 – 5e A – Interro — Suites' && JSON.stringify(apres.contenu.series) === JSON.stringify(v1.contenu.series), 'revenu à la version 1 (titre et exercices)')
  verifier(base.plans_versions.filter((v) => v.plan_id === plan.id).length === 3 && base.plans_versions.some((v) => v.plan_id === plan.id && v.motif === 'retour'), 'version « retour » gardée (3 versions)')

  // Rattrapage.
  await page.locator('.coffre-fiche button[data-action="rattrapage"]').first().click()
  await page.waitForFunction(() => /Version de rattrapage créée/.test(document.body.innerText), null, { timeout: 60000 })
  base = await db(page)
  // Numéro neuf (17/12/2026) : « 2 – 5e A – Interro — Suites — rattrapage ».
  const ratt = base.plans.find((p) => p.titre === '2 – 5e A – Interro — Suites — rattrapage' && p.contenu.numeroDocument === 2)
  const structure = (c) => c.series.map((s) => s.elements.map((e) => (e.type === 'exercice' ? `${e.generatorId}:${e.instances.map((i) => i.points).join(',')}` : `${e.type}:${e.points ?? e.pointsParAffirmation ?? ''}`)))
  const graines = (c) => JSON.stringify(c.series.map((s) => s.elements.map((e) => (e.type === 'exercice' ? e.instances.map((i) => i.graine) : []))))
  verifier(!!ratt, 'rattrapage : « … — rattrapage » dans Mes documents')
  verifier(ratt && JSON.stringify(structure(ratt.contenu)) === JSON.stringify(structure(apres.contenu)), 'rattrapage : même structure, mêmes points')
  verifier(ratt && graines(ratt.contenu) !== graines(apres.contenu), 'rattrapage : autre tirage')
  verifier(ratt?.contenu.rattachement?.role === 'rattrapage' && ratt?.contenu.rattachement?.evenementId === EV_5A && ratt?.contenu.entete.titre.endsWith('— rattrapage'), 'rattrapage : rattaché à la même évaluation, titre imprimé « … — rattrapage »')
  // Fiche : document + rattrapage.
  await aller(page, `/carnet/classe/${C5A}?fiche=${EV_5A}`, '.carnet-panneau[role="dialog"]', 1500)
  await page.waitForSelector('.fi-documents li', { timeout: 15000 })
  verifier((await page.locator('.fi-documents li').count()) === 2 && /rattrapage/.test(await page.locator('.fi-documents li').nth(1).innerText()), 'fiche : document puis rattrapage')
  if (!mobile && !sombre) await capture(page, '12-fiche-carnet-document-et-rattrapage', '.carnet-panneau')
  // Partage : ni classe ni évaluation.
  if (!mobile && !sombre) {
    await aller(page, `/coffre?id=${plan.id}`, '.coffre-fiche', 1500)
    await page.locator('.coffre-fiche button[data-action="partager"]').click()
    await page.waitForTimeout(1500)
    base = await db(page)
    verifier((base.partages_plans ?? []).length === 1 && !('rattachement' in base.partages_plans[0].contenu), 'partage : le rattachement ne part pas')
  }
  if (mobile) await largeurOk(page, 'fiche (téléphone)')
  verifier(erreurs.length === 0, `0 erreur console (${erreurs.slice(0, 3).join(' | ')})`)
  await ctx.close()
}

/* -------------------------------------------------------------------------- ancien document, sans 0021 */

async function phaseAncien(browser, planRef) {
  console.log('\n== Ancien document (sans rattachement) relu à l’identique ; sans 0021')
  const base = donnees()
  const ancien = JSON.parse(JSON.stringify(planRef.contenu))
  delete ancien.rattachement
  delete ancien.numeroDocument // un document d'avant le 17/12/2026 n'a pas de numéro
  base.tables.plans = [{ id: 'dddddddd-0000-4000-8000-000000000001', proprietaire: base.utilisateur.id, type: 'evaluation', titre: 'Ancien document', contenu: ancien, cree_le: '2026-11-02T10:00:00+01:00', modifie_le: '2026-11-02T10:00:00+01:00' }]
  const { page, ctx, erreurs } = await contexte(browser, { base, options: { sans0021: true } })
  await aller(page, '/evaluation?plan=dddddddd-0000-4000-8000-000000000001', '.admin-eval-documents li', 1500)
  verifier((await page.locator('#eval-nom-fichier').inputValue()) === 'Ancien document' && (await page.locator('#eval-classe').inputValue()) === '', 'ancien : nom = nom du coffre, aucune classe')
  verifier((await page.locator('#eval-titre').inputValue()) === planRef.contenu.entete.titre && (await page.locator('#eval-numero-document').inputValue()) === '', 'ancien : titre imprimé du plan, aucun numéro')
  verifier(/Document ouvert Ancien document/i.test(norm(await page.locator('.conc-document-barre').innerText())), 'ancien : document ouvert')
  const codes = norm(await page.locator('.admin-eval-codes').innerText())
  await enregistrer(page)
  const apres = (await db(page)).plans.find((p) => p.id === 'dddddddd-0000-4000-8000-000000000001')
  verifier(JSON.stringify(apres.contenu.series) === JSON.stringify(ancien.series) && JSON.stringify(apres.contenu.lignes) === JSON.stringify(ancien.lignes), 'ancien : mêmes exercices et mêmes lignes après « Enregistrer »')
  verifier(!('rattachement' in apres.contenu), 'ancien sans classe : aucune clé « rattachement » ajoutée')
  verifier(!('numeroDocument' in apres.contenu) && apres.titre === 'Ancien document', 'ancien : ni numéro ajouté, ni nom changé')
  verifier(/appliquez la migration 0021/.test(norm(await page.locator('.conc-actions').innerText())), 'sans 0021 : enregistré, message de migration')
  verifier(norm(await page.locator('.admin-eval-codes').innerText()) === codes, 'ancien : codes identiques')
  await aller(page, '/coffre?id=dddddddd-0000-4000-8000-000000000001', '.coffre-versions', 1500)
  verifier(/appliquez la migration 0021/.test(norm(await page.locator('.coffre-versions').innerText())), 'coffre sans 0021 : message dans « Versions »')
  verifier(erreurs.length === 0, `0 erreur console (${erreurs.slice(0, 3).join(' | ')})`)
  await ctx.close()
}

/* ---------------------------------------------------------------------------------------------- */

async function phaseSombre(browser) {
  console.log('\n== Panneau : rendu sombre et téléphone (captures)')
  for (const [mobile, sombre] of [
    [false, true],
    [true, false],
    [true, true],
  ]) {
    const { page, ctx, erreurs } = await contexte(browser, { mobile, sombre })
    const suffixe = `${mobile ? 'telephone' : 'ordinateur'}-${sombre ? 'sombre' : 'clair'}`
    await aller(page, MATIERE, '.conc-document', 2000)
    await capture(page, `13-document-${suffixe}`, '.conc-document')
    if (mobile) {
      await page.locator('.conc-barre-ouvrir').click()
      await page.waitForTimeout(400)
    }
    await page.locator('.conc-tout-effacer').click()
    await capture(page, `14-tout-effacer-${suffixe}`, '.conc-panier')
    await page.keyboard.press('Escape')
    await page.locator('#eval-total-p2').fill('12,5')
    await page.locator('button[aria-label="Ajuster le total Appliquer"]').click()
    await page.waitForTimeout(300)
    await capture(page, `15-total-competence-${suffixe}`, '.conc-ajuster')
    if (mobile) {
      await cibles(page, '.conc-panier .conc-tout-effacer, .conc-ajuster .conc-bouton, .conc-confirmer .conc-bouton', `panier ${suffixe}`)
      await largeurOk(page, suffixe)
    }
    verifier(erreurs.length === 0, `${suffixe} : 0 erreur console (${erreurs.slice(0, 3).join(' | ')})`)
    await ctx.close()
  }
}

await mkdir(CAPTURES, { recursive: true })
const serveur = await demarrerServeur(BUILD, PORT)
const browser = await chromium.launch()
try {
  const { plan } = await phasePanneau(browser)
  await phaseCarnet(browser)
  await phaseCarnet(browser, { mobile: true, sombre: true })
  await phaseAncien(browser, plan)
  await phaseSombre(browser)
} finally {
  await browser.close()
  serveur.close()
}
console.log(`\n${ok} vérifications réussies, ${echecs.length} échec(s)`)
if (echecs.length) process.exit(1)
