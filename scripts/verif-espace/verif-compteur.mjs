/*
 * Vérification Playwright du compteur d'évaluations et de devoirs PAR CLASSE pendant la période du bulletin
 * (02/12/2026, décision « Tableau de bord + classe »). NON importé par l'application. Usage :
 *   NODE_ENV=development npx vite build --mode test --outDir <build>
 *   node scripts/verif-espace/verif-compteur.mjs <build> [dossier des captures]
 * Faux client : `faux-supabase.js` (options `sans0006`, `sans0007`) ; données : `donnees.mjs` (vendredi 27/11/2026 10 h)
 * ÉTENDUES ici seulement (les autres suites gardent leurs données) : P1 remise le 23/10 (P2 = du 24/10 au 18/12), une
 * deuxième école SANS période (3e D), pour la 5e A une interro passée de l'agenda (13/11) + une interro « faite » notée le
 * même jour (une seule évaluation), une interro « faite » le 17/11, un contrôle en P1 (15/10) et deux devoirs.
 * iPhone 13 et 1 280 px (dsf 2), clair et sombre : carte du tableau de bord (ordre, chiffres, période, repère de la
 * remise, note « fixez vos dates de remise », lien vers la classe), page de la classe (compteur, liste, ‹ P1 ›, fiches
 * `?fiche=` / `?devoir=`, séance d'une interro faite), sans période, 0006 absente, 0007 absente, cibles ≥ 44 px,
 * `scrollWidth` = largeur, 0 erreur console.
 */
import { createRequire } from 'node:module'
import { mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { demarrerServeur } from './serveur.mjs'
import { C4C, C5A, C6B, ECOLE, EV_5A, MAINTENANT, UID, donnees } from './donnees.mjs'

const ICI = dirname(fileURLToPath(import.meta.url))
const BUILD = process.argv[2]
const CAPTURES = process.argv[3] || join(ICI, 'captures-compteur')
const PORT = Number(process.env.PORT_VERIF) || 5467
const BASE = `http://localhost:${PORT}`
if (!BUILD) {
  console.error('Usage : node scripts/verif-espace/verif-compteur.mjs <build> [captures]')
  process.exit(1)
}
const ECOLE2 = 'e0000000-0000-4000-8000-000000000002'
const C3D = 'c0000000-0000-4000-8000-0000000003d0'
const EV_5A_PASSEE = 'a0000000-0000-4000-8000-0000000005a2'
const EV_5A_P1 = 'a0000000-0000-4000-8000-0000000005a3'
const S_FAITE = 'b0000000-0000-4000-8000-0000000005f1'
const S_DEVOIR_5A = 'b0000000-0000-4000-8000-0000000005d2'
const { chromium, devices } = createRequire('/opt/node22/lib/node_modules/')('playwright')

let ok = 0
const echecs = []
function verifier(cond, quoi) {
  if (cond) ok++
  else {
    echecs.push(quoi)
    console.log(`  ✗ ${quoi}`)
  }
}

function donneesCompteur() {
  const d = donnees()
  const ancien = '2026-09-01T08:00:00+02:00'
  d.tables.periodes_bulletin.push({ id: 'p0000000-0000-4000-8000-000000000001', proprietaire: UID, ecole_id: ECOLE, annee_scolaire: '2026-2027', numero: 1, remise: '2026-10-23' })
  d.tables.ecoles.push({ id: ECOLE2, proprietaire: UID, nom: 'Institut du second essai', adresse: '', par_defaut: false, logo: null, cree_le: ancien })
  d.tables.classes.push({ id: C3D, proprietaire: UID, ecole_id: ECOLE2, nom: '3e D', niveau: '4e', cree_le: ancien })
  const interro = (id, classe, ecole, du, intitule, chapitre) => ({ id, proprietaire: UID, ecole_id: ecole, type: 'interrogation', intitule, du, au: du, journee_entiere: true, heure_debut: null, heure_fin: null, toutes_classes: false, accompagne: false, classe_id: classe, chapitre, cree_le: `${du}T08:00:00+01:00` })
  d.tables.evenements.push(interro(EV_5A_PASSEE, C5A, ECOLE, '2026-11-13', '', '5e-4h/suites'), interro(EV_5A_P1, C5A, ECOLE, '2026-10-15', 'Contrôle', '5e-4h/suites'))
  const base = d.tables.seances.find((s) => s.classe_id === C5A)
  const s = (id, classe, date, extra) => ({ ...base, id, classe_id: classe, date_seance: date, parties: [], cree_le: `${date}T12:00:00+01:00`, modifie_le: `${date}T12:00:00+01:00`, ...extra })
  d.tables.seances.push(
    s(S_FAITE, C5A, '2026-11-17', { parties: ['suites-arithmetiques'], evaluation_type: 'faite', evaluation_parties: ['suites-arithmetiques'] }),
    s('b0000000-0000-4000-8000-0000000005f2', C5A, '2026-11-13', { evaluation_type: 'faite', evaluation_parties: ['suites-arithmetiques'] }), // même jour que l'interro de l'agenda
    s('b0000000-0000-4000-8000-0000000005d1', C5A, '2026-11-05', { devoir: 'Exercices 1 à 3 page 12', devoir_pour: '2026-11-09' }),
    s(S_DEVOIR_5A, C5A, '2026-11-20', { devoir: 'Fiche « suites arithmétiques »', devoir_pour: '2026-11-24', devoir_generateurs: [] }),
    s('b0000000-0000-4000-8000-0000000003f1', C3D, '2026-10-01', { niveau: '4e', chapitre: 'fonction-second-degre', evaluation_type: 'faite' }),
  )
  return d
}

async function navigateur() {
  return chromium.launch()
}

async function contexte(browser, { mobile = false, sombre = false, options = {} } = {}) {
  const ctx = await browser.newContext({
    ...(mobile ? { ...devices['iPhone 13'], deviceScaleFactor: 2, defaultBrowserType: undefined } : { viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2 }),
    colorScheme: sombre ? 'dark' : 'light',
    locale: 'fr-BE',
    timezoneId: 'Europe/Brussels',
  })
  await ctx.addInitScript(`window.__MB_DONNEES__ = ${JSON.stringify(donneesCompteur())}; window.__MB_OPTIONS__ = ${JSON.stringify(options)};`)
  await ctx.addInitScript({ path: join(ICI, 'faux-supabase.js') })
  const page = await ctx.newPage()
  await page.clock.setFixedTime(new Date(MAINTENANT))
  const erreurs = []
  page.on('console', (m) => {
    if (m.type() === 'error' && !/favicon|ERR_INVALID_URL|Failed to load resource/.test(m.text())) erreurs.push(m.text())
  })
  page.on('pageerror', (e) => erreurs.push(String(e)))
  return { ctx, page, erreurs }
}

async function aller(page, chemin, attendre) {
  await page.goto(`${BASE}${chemin}`, { waitUntil: 'domcontentloaded' })
  if (attendre) await page.waitForSelector(attendre, { timeout: 20000 })
  await page.waitForTimeout(600)
}

async function largeurOk(page, quoi) {
  const r = await page.evaluate(() => ({ s: document.documentElement.scrollWidth, w: window.innerWidth }))
  verifier(r.s <= r.w, `${quoi} : scrollWidth ${r.s} = largeur ${r.w}`)
}

async function ciblesOk(page, sel, quoi) {
  const petites = await page.locator(sel).evaluateAll((l) =>
    l
      .filter((e) => e.offsetParent !== null)
      .map((e) => {
        const r = e.getBoundingClientRect()
        return { t: (e.textContent || e.getAttribute('aria-label') || '').trim().slice(0, 30), h: Math.round(r.height), w: Math.round(r.width) }
      })
      .filter((r) => r.h < 44 || r.w < 44),
  )
  verifier(petites.length === 0, `${quoi} : cibles ≥ 44 px (${JSON.stringify(petites.slice(0, 3))})`)
}

const texte = (page, sel) => page.locator(sel).first().innerText().then((t) => t.replace(/\s+/g, ' ').trim())

async function parcours(browser, { mobile, sombre }) {
  const combo = `${mobile ? 'telephone' : 'ordinateur'}-${sombre ? 'sombre' : 'clair'}`
  console.log(`\n== Compteur (${combo})`)
  const { ctx, page, erreurs } = await contexte(browser, { mobile, sombre })

  // 1. Tableau de bord : une ligne par classe, dans l'ordre du carnet.
  await aller(page, '/espace', '.ep-compteur')
  verifier((await texte(page, '.ep-compteur h2')) === 'Évaluations et devoirs de la période', 'carte « Évaluations et devoirs de la période »')
  const lignes = await page.locator('.ep-compteur-ligne').evaluateAll((l) => l.map((a) => ({ t: a.textContent.replace(/\s+/g, ' ').trim(), h: a.getAttribute('href') })))
  verifier(lignes.length === 4, `quatre classes (${lignes.length})`)
  verifier(lignes.map((l) => l.t.split(' : ')[0]).join('|') === '3e D|4e C|5e A|6e B', `ordre du carnet (${lignes.map((l) => l.t.split(' : ')[0]).join('|')})`)
  const l5 = lignes.find((l) => l.t.startsWith('5e A')) ?? { t: '', h: '' }
  verifier(/5e A : 2 évaluations \(\+ 1 à venir\) · 2 devoirs — P2, remise le 18\/12/.test(l5.t), `5e A : « 2 évaluations (+ 1 à venir) · 2 devoirs — P2, remise le 18/12 » (${l5.t})`)
  verifier(/remise dans 15 jours de classe/.test(l5.t), `5e A : repère « remise dans 15 jours de classe » (${l5.t})`)
  verifier(l5.h === `/carnet/classe/${C5A}#evaluation`, 'la ligne mène au compteur de la page de la classe')
  const l4 = lignes.find((l) => l.t.startsWith('4e C'))?.t ?? ''
  verifier(/4e C : 0 évaluation · 1 devoir \(dont 1 à rendre\) — P2, remise le 18\/12/.test(l4), `4e C : 0 évaluation · 1 devoir (dont 1 à rendre) (${l4})`)
  const l6 = lignes.find((l) => l.t.startsWith('6e B'))?.t ?? ''
  verifier(/6e B : 0 évaluation · 0 devoir — P2/.test(l6), `6e B : 0 évaluation · 0 devoir (${l6})`)
  const l3 = lignes.find((l) => l.t.startsWith('3e D'))?.t ?? ''
  verifier(/3e D : 1 évaluation · 0 devoir — Depuis la rentrée/.test(l3) && /dates de remise à fixer/.test(l3), `3e D (autre école, sans période) : depuis la rentrée (${l3})`)
  const note = await texte(page, '.ep-compteur-note')
  verifier(/fixez vos dates de remise dans les réglages/.test(note) && (await page.locator('.ep-compteur-note a[href="/carnet/reglages"]').count()) === 1, 'note « fixez vos dates de remise dans les réglages » + lien')
  verifier(!/\btu\b|\bton\b|\btes\b/i.test(await texte(page, '.ep-compteur')), 'vouvoiement')
  const couleurs = await page.locator('.ep-compteur-classe').evaluateAll((l) => l.map((e) => getComputedStyle(e).backgroundColor))
  verifier(new Set(couleurs).size === 4, `pastilles aux couleurs des classes (${new Set(couleurs).size})`)
  if (mobile) await ciblesOk(page, '.ep-compteur-ligne, .ep-compteur-note a', 'tableau de bord')
  else {
    const h = await page.locator('.ep-compteur-ligne').first().evaluate((e) => e.getBoundingClientRect().height)
    verifier(h >= 44, `ligne ≥ 44 px (${Math.round(h)})`)
  }
  await largeurOk(page, 'tableau de bord')
  await page.locator('.ep-compteur').scrollIntoViewIfNeeded()
  await page.locator('.ep-compteur').screenshot({ path: join(CAPTURES, `01-tableau-de-bord-${combo}.png`) })

  // 2. Lien → page de la classe, bloc « Évaluations et devoirs » ouvert, compteur à l'écran.
  await page.locator('.ep-compteur-ligne', { hasText: '5e A' }).click()
  await page.waitForSelector('.pc-compteur', { timeout: 20000 })
  await page.waitForTimeout(700)
  verifier(page.url().endsWith(`/carnet/classe/${C5A}#evaluation`), 'arrivée sur la page de la 5e A')
  verifier((await page.locator('#evaluation .pc-bloc-tete').getAttribute('aria-expanded')) === 'true', 'bloc « Évaluations et devoirs » ouvert')
  const vu = await page.locator('.pc-compteur').evaluate((e) => {
    const r = e.getBoundingClientRect()
    return r.top < innerHeight && r.bottom > 0
  })
  verifier(vu, 'compteur à l’écran')
  const tete = await texte(page, '.pc-compteur-periode')
  verifier(/P2 · du 24\/10 au 18\/12 · remise dans 15 jours de classe/.test(tete), `période « P2 · du 24/10 au 18/12 · remise dans 15 jours de classe » (${tete})`)
  verifier((await texte(page, '.pc-compteur-nom')) === 'P2 · en cours', 'nom de la période « P2 · en cours »')
  const chiffres = await page.locator('.pc-compteur-chiffre').allInnerTexts()
  verifier(/^2\s*évaluations \(\+ 1 à venir\)$/.test(chiffres[0].replace(/\s+/g, ' ').trim()), `chiffre des évaluations (${chiffres[0]})`)
  verifier(/^2\s*devoirs$/.test(chiffres[1].replace(/\s+/g, ' ').trim()), `chiffre des devoirs (${chiffres[1]})`)
  const evals = await page.locator('.pc-compteur-listes section').nth(0).locator('.pc-compteur-ligne').allInnerTexts()
  const e1 = evals.map((t) => t.replace(/\s+/g, ' ').trim())
  verifier(e1.length === 3, `trois évaluations listées, sans double compte du 13/11 (${e1.join(' | ')})`)
  verifier(/13 nov\. Interro · Suites$/.test(e1[0] ?? '') && /17 nov\. Interro · Suites faite en classe/.test(e1[1] ?? '') && /3 déc\. Interro · Suites à venir$/.test(e1[2] ?? ''), `liste : 13/11 interro, 17/11 faite en classe, 3/12 à venir (${e1.join(' | ')})`)
  const dv = (await page.locator('.pc-compteur-listes section').nth(1).locator('.pc-compteur-ligne').allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').trim())
  verifier(dv.length === 2 && /pour le lun\. 9\/11/.test(dv[0]) && /Exercices 1 à 3 page 12/.test(dv[0]) && /pour le mar\. 24\/11/.test(dv[1]), `devoirs : date, « pour le … », résumé (${dv.join(' | ')})`)
  const liens = await page.locator('.pc-compteur a.pc-compteur-ligne').evaluateAll((l) => l.map((a) => a.getAttribute('href')))
  verifier(liens.includes(`/carnet/classe/${C5A}?fiche=${EV_5A_PASSEE}`) && liens.includes(`/carnet/classe/${C5A}?fiche=${EV_5A}`) && liens.includes(`/carnet/classe/${C5A}?devoir=${S_DEVOIR_5A}`), 'liens vers les fiches (?fiche= / ?devoir=)')
  if (mobile) await ciblesOk(page, '.pc-compteur a, .pc-compteur button:not(:disabled)', 'page de la classe')
  await largeurOk(page, 'page de la classe')
  await page.locator('.pc-compteur').screenshot({ path: join(CAPTURES, `02-page-classe-${combo}.png`) })

  // 3. Fiche d'une évaluation, d'un devoir, séance d'une interro faite.
  await page.locator('.pc-compteur a.pc-compteur-ligne', { hasText: '13' }).first().click()
  const fiche = await page.waitForSelector('.carnet-panneau[role="dialog"]', { timeout: 8000 }).then(() => true, () => false)
  verifier(fiche && /Interro/.test(await texte(page, '.carnet-panneau')) && /5e A/.test(await texte(page, '.carnet-panneau')), 'ligne d’évaluation → fiche de l’évaluation')
  if (!mobile && !sombre) await page.screenshot({ path: join(CAPTURES, `03-fiche-depuis-compteur-${combo}.png`) })
  await page.keyboard.press('Escape')
  await page.waitForTimeout(300)
  await page.locator('.pc-compteur button.pc-compteur-ligne', { hasText: 'faite en classe' }).click()
  const seance = await page.waitForSelector('.carnet-panneau[role="dialog"]', { timeout: 8000 }).then(() => true, () => false)
  verifier(seance && /17/.test(await texte(page, '.carnet-panneau')), 'interro faite → séance du 17/11')
  await page.keyboard.press('Escape')
  await page.waitForTimeout(300)
  await page.locator('.pc-compteur a.pc-compteur-ligne', { hasText: '24/11' }).click()
  const fd = await page.waitForSelector('.carnet-panneau[role="dialog"]', { timeout: 8000 }).then(() => true, () => false)
  verifier(fd && /suites arithmétiques/.test(await texte(page, '.carnet-panneau')), 'ligne de devoir → fiche du devoir')
  await page.keyboard.press('Escape')
  await page.waitForTimeout(300)

  // 4. Période précédente (‹ P1) puis retour.
  await page.locator('.pc-compteur-fleche[aria-label="Période précédente : P1"]').click()
  await page.waitForTimeout(200)
  verifier((await texte(page, '.pc-compteur-nom')) === 'P1 · passée', 'P1 · passée')
  verifier(/P1 · du 24\/08 au 23\/10 · remise passée$/.test(await texte(page, '.pc-compteur-periode')), `P1 depuis la rentrée FWB (${await texte(page, '.pc-compteur-periode')})`)
  const e0 = (await page.locator('.pc-compteur-listes section').nth(0).locator('.pc-compteur-ligne').allInnerTexts()).map((t) => t.replace(/\s+/g, ' '))
  verifier(e0.length === 1 && /Contrôle/.test(e0[0]), `P1 : le contrôle du 15/10 (${e0.join(' | ')})`)
  verifier(await page.locator('.pc-compteur-fleche[aria-label="Pas de période précédente"]').isDisabled(), 'pas de période avant P1')
  if (!mobile && !sombre) await page.locator('.pc-compteur').screenshot({ path: join(CAPTURES, `04-periode-precedente-${combo}.png`) })
  await page.locator('.pc-compteur-fleche[aria-label="Période suivante : P2"]').click()
  verifier((await texte(page, '.pc-compteur-nom')) === 'P2 · en cours', 'retour à P2')

  // 5. Classe sans période (autre école).
  await aller(page, `/carnet/classe/${C3D}#evaluation`, '.pc-compteur')
  const p3 = await texte(page, '.pc-compteur-periode')
  verifier(/^Depuis la rentrée \(24\/08\) — fixez vos dates de remise dans les réglages$/.test(p3), `3e D : « Depuis la rentrée — fixez vos dates de remise dans les réglages » (${p3})`)
  verifier((await page.locator('.pc-compteur-periode a[href="/carnet/reglages"]').count()) === 1, '3e D : lien vers les réglages')
  verifier((await page.locator('.pc-compteur-nav').count()) === 0, '3e D : pas de navigation entre périodes')
  verifier(/^1\s*évaluation$/.test((await page.locator('.pc-compteur-chiffre').first().innerText()).replace(/\s+/g, ' ').trim()), '3e D : 1 évaluation (faite en classe)')
  if (mobile && !sombre) await page.locator('.pc-compteur').screenshot({ path: join(CAPTURES, `05-sans-periode-${combo}.png`) })
  await largeurOk(page, '3e D')

  verifier(erreurs.length === 0, `0 erreur console (${erreurs.slice(0, 3).join(' | ')})`)
  await ctx.close()
}

async function sansMigration(browser, { mobile, option }) {
  const combo = `${mobile ? 'telephone' : 'ordinateur'}-${option}`
  console.log(`\n== Compteur (${combo})`)
  const { ctx, page, erreurs } = await contexte(browser, { mobile, options: { [option]: true } })
  await aller(page, '/espace', '.ep-compteur')
  const lignes = await page.locator('.ep-compteur-ligne').evaluateAll((l) => l.map((a) => a.textContent.replace(/\s+/g, ' ').trim()))
  const l5 = lignes.find((t) => t.startsWith('5e A')) ?? ''
  if (option === 'sans0006') {
    verifier(lignes.length === 4 && lignes.every((t) => /Depuis la rentrée/.test(t)), `0006 absente : toutes les classes « depuis la rentrée » (${lignes.length})`)
    verifier(/5e A : 2 évaluations · 2 devoirs/.test(l5), `0006 absente : 5e A — les deux interros faites, 2 devoirs (${l5})`)
    verifier((await page.locator('.ep-compteur-note').count()) === 1, '0006 absente : note des dates de remise')
    await aller(page, `/carnet/classe/${C5A}#evaluation`, '.pc-compteur')
    verifier(/^Depuis la rentrée/.test(await texte(page, '.pc-compteur-periode')), '0006 absente : page de la classe depuis la rentrée')
    verifier((await page.locator('.pc-compteur-listes section').nth(0).locator('.pc-compteur-ligne').count()) === 2, '0006 absente : deux interros faites listées')
  } else {
    verifier(/5e A : 1 évaluation \(\+ 1 à venir\) · 2 devoirs — P2/.test(l5), `0007 absente : interros de l’agenda seulement, devoirs par la consigne (${l5})`)
    const l4 = lignes.find((t) => t.startsWith('4e C')) ?? ''
    verifier(/4e C : 0 évaluation · 1 devoir — P2/.test(l4), `0007 absente : 4e C, 1 devoir sans « à rendre » (${l4})`)
    await aller(page, `/carnet/classe/${C5A}#evaluation`, '.pc-compteur')
    verifier((await page.locator('.pc-compteur-listes section').nth(0).locator('.pc-compteur-ligne').count()) === 2, '0007 absente : interros de l’agenda (13/11, 3/12)')
  }
  await largeurOk(page, combo)
  verifier(erreurs.length === 0, `${combo} : 0 erreur console (${erreurs.slice(0, 3).join(' | ')})`)
  await ctx.close()
}

await mkdir(CAPTURES, { recursive: true })
const serveur = await demarrerServeur(BUILD, PORT)
const browser = await navigateur()
try {
  for (const mobile of [true, false]) for (const sombre of [false, true]) await parcours(browser, { mobile, sombre })
  for (const option of ['sans0006', 'sans0007']) await sansMigration(browser, { mobile: true, option })
  await sansMigration(browser, { mobile: false, option: 'sans0006' })
} finally {
  await browser.close()
  serveur.close()
}
void C4C
void C6B
console.log(`\n${ok} vérifications réussies, ${echecs.length} échec(s).`)
if (echecs.length) process.exit(1)
