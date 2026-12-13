/*
 * « Passer à la nouvelle année scolaire » (0024, 13/12/2026) — vérification Playwright. NON importé par l'application.
 * Usage :
 *   NODE_ENV=development VITE_SUPABASE_URL=https://faux.supabase.co VITE_SUPABASE_ANON_KEY=sb_publishable_faux_cle_de_test_1234 \
 *     npx vite build --mode test --outDir <build>
 *   node scripts/verif-nouvelle-annee/verif-nouvelle-annee.mjs <build> [dossier des captures]
 * Faux client : `scripts/verif-espace/faux-supabase.js` (option `sans0024`) ; données : `donnees.mjs` étendues ICI : une
 * « 4Gb » (4e) avec séances, page des élèves publiée (code) et annotations de projection dans le compte (2 chapitres) +
 * une annotation gardée seulement dans le navigateur ; 4e C avec une annotation. Heure figée : lundi 5 juillet 2027 10 h
 * (rentrée en vue : toutes les classes sont de 2026-2027) ; contrôle de la carte en décembre (13/12/2026).
 * Parcours (1 280 px et 390 px, clair et sombre) : carte du tableau de bord (juillet : visible, « Plus tard » mémorisé ;
 * décembre : cachée), entrée des Réglages, assistant complet (toutes cochées d'office, 6e B et 5e A décochées → 4Gb et
 * 4e C archivées ; liste vide de nouvelles classes ; « 4Gb » recréée malgré l'ancienne, annotations proposées d'office =
 * l'ancienne 4Gb du même niveau ; « 5e A » refusée tant qu'elle reste active ; ordre ; horaire remis à zéro et rappel des
 * dates de remise ; récapitulatif ; résultat), base (archivage, année, code coupé, horaire vidé, grilles gardées,
 * annotations reprises sans écraser), ancien code refusé côté élève, projection de la nouvelle 4Gb (annotations là),
 * « Années précédentes », classe archivée en lecture seule, « Remettre dans mes classes » (refusé pour l'ancienne 4Gb —
 * même nom —, accepté pour la 4e C), classes archivées absentes des sélecteurs (annoncer, horaire, projection, compteur
 * du tableau de bord), sans 0024 (message, rien ne casse), cibles ≥ 44 px, `scrollWidth` = largeur, 0 erreur console.
 */
import { createRequire } from 'node:module'
import { mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { demarrerServeur } from '../verif-espace/serveur.mjs'
import { C4C, C5A, C6B, ECOLE, UID, donnees } from '../verif-espace/donnees.mjs'

const ICI = dirname(fileURLToPath(import.meta.url))
const BUILD = process.argv[2]
const CAPTURES = process.argv[3] || join(ICI, 'captures')
const PORT = Number(process.env.PORT_VERIF) || 5481
const BASE = `http://localhost:${PORT}`
if (!BUILD) {
  console.error('Usage : node scripts/verif-nouvelle-annee/verif-nouvelle-annee.mjs <build> [captures]')
  process.exit(1)
}
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright')

const JUILLET = '2027-07-05T10:00:00+02:00'
const DECEMBRE = '2026-12-13T10:00:00+01:00'
const C4GB = 'c0000000-0000-4000-8000-0000000004b0'
const CODE_4GB = 'Q4GB7Z'
const CHAP = '4e/fonction-second-degre'
const annot = (cle) => JSON.stringify({ v: 1, pages: [[cle, [{ id: 't1', couleur: '#b23a3a', gomme: false, points: [[100, 100], [300, 140], [500, 120]] }]]], blanches: {}, vues: {}, fond: 'uni', maj: 1 })

let ok = 0
const echecs = []
function verifier(cond, quoi) {
  if (cond) ok++
  else {
    echecs.push(quoi)
    console.log(`  ✗ ${quoi}`)
  }
}

function donneesAnnee() {
  const d = donnees()
  const ancien = '2026-09-01T08:00:00+02:00'
  d.tables.classes.push({ id: C4GB, proprietaire: UID, ecole_id: ECOLE, nom: '4Gb', niveau: '4e', cree_le: ancien })
  const base = d.tables.seances.find((s) => s.classe_id === C4C)
  const s = (n, date, chapitre, parties, extra = {}) => ({ ...base, id: `b0000000-0000-4000-8000-4b${String(n).padStart(10, '0')}`, classe_id: C4GB, date_seance: date, chapitre, parties, devoir: '', devoir_pour: null, devoir_generateurs: [], cree_le: `${date}T12:00:00+02:00`, modifie_le: `${date}T12:00:00+02:00`, ...extra })
  d.tables.seances.push(
    s(1, '2027-05-10', 'fonction-second-degre', ['etudier']),
    s(2, '2027-05-17', 'fonction-second-degre', ['transformer'], { devoir: 'Exercices 1 à 4', devoir_pour: '2027-05-20' }),
    s(3, '2027-06-14', 'fonction-second-degre', ['utiliser'], { evaluation_type: 'faite', evaluation_parties: ['etudier'] }),
  )
  d.tables.horaire_cases.push({ id: 'h0000000-0000-4000-8000-0000000004b1', proprietaire: UID, ecole_id: ECOLE, jour: 2, heure: 5, classe_id: C4GB, semaine: null, cree_le: ancien })
  d.tables.pages_classe.push({ classe_id: C4GB, proprietaire: UID, code: CODE_4GB, code_cree_le: ancien, publier_interros: true, publier_devoirs: true, publier_matiere: true, publier_heure: false, publier_nom: false, contenu: {}, publie_le: null })
  const ligne = (classe, chapitre, cle, n) => ({ id: `d0000000-0000-4000-8000-00000000000${n}`, prof_id: UID, proprietaire: UID, chapitre, classe_id: classe, classe_cle: classe, format: 'json', donnees: annot(cle), taille: 200, version: 1, maj: ancien, cree_le: ancien })
  d.tables.projection_annotations = [
    ligne(C4GB, CHAP, 'd:etudier:titre', 1),
    ligne(C4GB, '4e/calcul-vectoriel', 'd:x:titre', 2),
    ligne(C4C, CHAP, 'd:etudier:titre', 3),
  ]
  d.tables.projection_publications = []
  return d
}

async function contexte(browser, { mobile = false, sombre = false, options = {}, heure = JUILLET } = {}) {
  const ctx = await browser.newContext({
    viewport: mobile ? { width: 390, height: 844 } : { width: 1280, height: 900 },
    deviceScaleFactor: mobile ? 2 : 1,
    hasTouch: mobile,
    isMobile: mobile,
    colorScheme: sombre ? 'dark' : 'light',
    locale: 'fr-BE',
    timezoneId: 'Europe/Brussels',
  })
  await ctx.addInitScript(`window.__MB_DONNEES__ = ${JSON.stringify(donneesAnnee())}; window.__MB_OPTIONS__ = ${JSON.stringify(options)};`)
  await ctx.addInitScript({ path: join(ICI, '..', 'verif-espace', 'faux-supabase.js') })
  // Visites guidées déjà vues (leurs bulles se poseraient sur ce que l'on touche).
  await ctx.addInitScript(`try { localStorage.setItem('espace:visite', '1'); localStorage.setItem('projection:visite', '1'); localStorage.setItem('espace:nouveautes-masquees', 'x') } catch {}`)
  const page = await ctx.newPage()
  await page.clock.setFixedTime(new Date(heure))
  const erreurs = []
  page.on('console', (m) => {
    if (m.type() === 'error' && !/favicon|ERR_INVALID_URL|Failed to load resource/.test(m.text())) erreurs.push(m.text())
  })
  page.on('pageerror', (e) => erreurs.push(String(e)))
  return { ctx, page, erreurs }
}

async function aller(page, chemin, attendre) {
  await page.goto(`${BASE}${chemin}`, { waitUntil: 'domcontentloaded' })
  if (attendre) await page.waitForSelector(attendre, { timeout: 30000 })
  await page.waitForTimeout(500)
}
/** Navigation interne (sans recharger : la base du faux client reste celle de l'onglet). */
async function interne(page, chemin, attendre) {
  await page.evaluate((c) => {
    window.history.pushState({}, '', c)
    window.dispatchEvent(new PopStateEvent('popstate'))
  }, chemin)
  if (attendre) await page.waitForSelector(attendre, { timeout: 30000 })
  await page.waitForTimeout(400)
}
const db = (page) => page.evaluate(() => window.__MB_FAUX_DB__())
const texte = (page, sel) => page.locator(sel).first().innerText().then((t) => t.replace(/\s+/g, ' ').trim())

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
async function capture(page, nom) {
  await page.screenshot({ path: join(CAPTURES, `${nom}.png`), fullPage: true })
}
function lireIdb(page, cle) {
  return page.evaluate(
    (cle) =>
      new Promise((ok) => {
        const r = indexedDB.open('math-belgium-projection', 1)
        r.onupgradeneeded = () => r.result.createObjectStore('annotations')
        r.onsuccess = () => {
          const t = r.result.transaction('annotations', 'readonly').objectStore('annotations').get(cle)
          t.onsuccess = () => ok(t.result ?? null)
          t.onerror = () => ok(null)
        }
        r.onerror = () => ok(null)
      }),
    cle,
  )
}
function ecrireIdb(page, cle, valeur) {
  return page.evaluate(
    ([cle, valeur]) =>
      new Promise((ok) => {
        const r = indexedDB.open('math-belgium-projection', 1)
        r.onupgradeneeded = () => r.result.createObjectStore('annotations')
        r.onsuccess = () => {
          const t = r.result.transaction('annotations', 'readwrite')
          t.objectStore('annotations').put(valeur, cle)
          t.oncomplete = () => ok(true)
          t.onerror = () => ok(false)
        }
        r.onerror = () => ok(false)
      }),
    [cle, valeur],
  )
}

async function parcours(browser, { mobile, sombre }) {
  const combo = `${mobile ? 'telephone' : 'ordinateur'}-${sombre ? 'sombre' : 'clair'}`
  const cap = (n) => capture(page, `${n}-${combo}`)
  console.log(`\n== Nouvelle année (${combo})`)
  const { ctx, page, erreurs } = await contexte(browser, { mobile, sombre })

  // ---- A. Carte saisonnière (juillet).
  await aller(page, '/espace', '.ep-aujourdhui')
  await page.waitForSelector('.na-carte-rentree', { timeout: 15000 }).catch(() => null)
  verifier((await page.locator('.na-carte-rentree').count()) === 1, 'juillet : carte « Nouvelle année scolaire » sur le tableau de bord')
  verifier(/Nouvelle année scolaire : préparer vos classes/.test(await texte(page, '.na-carte-rentree h2').catch(() => '')), 'titre de la carte')
  verifier(/4 classes de l’an passé sont encore dans vos classes/.test(await texte(page, '.na-carte-rentree').catch(() => '')), 'la carte compte les 4 classes de l’an passé')
  verifier((await page.locator('.na-carte-rentree a[href="/carnet/nouvelle-annee"]').count()) === 1, 'la carte mène à l’assistant')
  await ciblesOk(page, '.na-carte-rentree a, .na-carte-rentree button', `${combo} carte`)
  await cap('1-carte-tableau-de-bord')
  if (!mobile && !sombre) {
    await page.getByRole('button', { name: 'Plus tard' }).click()
    verifier((await page.locator('.na-carte-rentree').count()) === 0, '« Plus tard » : carte cachée')
    verifier((await page.evaluate(() => localStorage.getItem('espace:nouvelle-annee-plus-tard'))) === '2027-2028', '« Plus tard » mémorisé pour 2027-2028')
    await aller(page, '/espace', '.ep-aujourdhui')
    verifier((await page.locator('.na-carte-rentree').count()) === 0, '« Plus tard » : toujours cachée après rechargement')
    await page.evaluate(() => localStorage.removeItem('espace:nouvelle-annee-plus-tard'))
  }

  // ---- B. Entrée permanente : Réglages de l'agenda → assistant.
  await aller(page, '/carnet/reglages', '#nouvelle-annee')
  const lien = page.locator('#nouvelle-annee a[href="/carnet/nouvelle-annee"]')
  verifier((await lien.count()) === 1 && /Passer à la nouvelle année scolaire/.test(await lien.innerText()), 'Réglages : « Passer à la nouvelle année scolaire… »')
  await lien.click()
  await page.waitForSelector('.na-titre-etape', { timeout: 15000 })
  verifier(new URL(page.url()).pathname === '/carnet/nouvelle-annee', 'assistant sur /carnet/nouvelle-annee')
  verifier((await page.locator('meta[name="robots"][content*="noindex"]').count()) >= 1, 'assistant : noindex')

  // ---- C. Étape 1 : toutes les classes de l'année finie cochées d'office.
  verifier((await texte(page, '.na-titre-etape')) === 'Classes à archiver', 'étape 1 : « Classes à archiver »')
  verifier(/Rien n’est effacé : vous pourrez toujours les consulter dans « Années précédentes »/.test(await texte(page, '.na-carte')), 'étape 1 : « Rien n’est effacé… Années précédentes »')
  const cases = page.locator('.na-case input[type="checkbox"]')
  verifier((await cases.count()) === 4, `étape 1 : 4 classes listées (${await cases.count()})`)
  const cochees = await cases.evaluateAll((l) => l.filter((e) => e.checked).length)
  verifier(cochees === 4, `étape 1 : les 4 classes de 2026-2027 cochées d’office (${cochees})`)
  verifier(/dernier cours le 14 juin 2027/.test(await texte(page, '.na-liste li:has-text("4Gb")')), 'étape 1 : résumé (dernier cours) de la 4Gb')
  await ciblesOk(page, '.na-case', `${combo} étape 1`)
  await cap('2-etape-1')
  await page.locator('.na-case', { hasText: '6e B' }).click()
  await page.locator('.na-case', { hasText: '5e A' }).click()
  verifier(/2 classes à archiver sur 4/.test(await texte(page, '.na-carte')), 'étape 1 : 6e B et 5e A décochées → 2 sur 4')
  await page.getByRole('button', { name: /Suivant/ }).click()

  // ---- D. Étape 2 : liste vide, 4Gb recréée, annotations par niveau.
  await page.waitForSelector('.na-titre-etape:has-text("Nouvelles classes")')
  verifier((await page.evaluate(() => document.activeElement?.classList.contains('na-titre-etape'))) === true, 'étape 2 : focus sur le titre de l’étape')
  verifier((await page.locator('.na-ligne').count()) === 0, 'étape 2 : la liste des nouvelles classes part VIDE')
  verifier((await page.getByText(/Reprendre les noms/).count()) === 0, 'étape 2 : pas de « Reprendre les noms de l’an passé »')
  const ajouter = page.getByRole('button', { name: /Ajouter une nouvelle classe/ })
  await ajouter.click()
  verifier((await page.evaluate(() => document.activeElement?.id ?? '')).includes('-nom-'), 'nouvelle ligne : focus sur son nom')
  const l1 = page.locator('.na-ligne').nth(0)
  await l1.getByLabel('Nom de la classe').fill('4Gb')
  await l1.getByLabel('Niveau').selectOption('4e')
  const annot1 = l1.getByLabel('Reprendre les annotations de projection de')
  verifier((await annot1.inputValue()) === C4GB, 'annotations proposées d’office : l’ancienne 4Gb (même niveau, la plus annotée)')
  const groupes = await annot1.locator('optgroup').evaluateAll((g) => g.map((x) => ({ l: x.label, o: [...x.querySelectorAll('option')].map((o) => o.textContent) })))
  verifier(groupes[0]?.l === 'Même niveau (4e)' && /^4Gb/.test(groupes[0]?.o[0] ?? '') && /2 chapitres annotés/.test(groupes[0]?.o[0] ?? '') && /^4e C/.test(groupes[0]?.o[1] ?? ''), `liste : même niveau d’abord, la plus annotée en tête (${JSON.stringify(groupes)})`)
  verifier(!JSON.stringify(groupes).includes('6e B') && !JSON.stringify(groupes).includes('5e A'), 'liste : seulement les anciennes classes (pas celles qui restent)')
  verifier(/explications de l’an passé pour ce niveau/.test(await texte(page, '.na-carte')), 'étape 2 : l’intérêt est dit (« explications de l’an passé pour ce niveau »)')
  await ajouter.click()
  const l2 = page.locator('.na-ligne').nth(1)
  await l2.getByLabel('Nom de la classe').fill('5B')
  await l2.getByLabel('Niveau').selectOption('5e-4h')
  verifier((await l2.getByLabel('Reprendre les annotations de projection de').inputValue()) === '', '5B (5e) : aucune ancienne classe de ce niveau → « Aucune »')
  await ajouter.click()
  const l3 = page.locator('.na-ligne').nth(2)
  await l3.getByLabel('Nom de la classe').fill('5e A')
  await page.getByRole('button', { name: /Suivant/ }).click()
  verifier(/reste dans vos classes/.test(await texte(page, '.na-ligne:nth-child(3) .compte-erreur-champ').catch(() => '')), '« 5e A » refusée : elle reste active')
  verifier((await texte(page, '.na-titre-etape')) === 'Nouvelles classes', 'erreur : on reste à l’étape 2')
  await ciblesOk(page, '.na-ligne input, .na-ligne select, .na-ligne button, .na-ajouter', `${combo} étape 2`)
  await largeurOk(page, `${combo} étape 2`)
  await cap('3-etape-2')
  await l3.getByRole('button', { name: /Retirer/ }).click()
  verifier((await page.locator('.na-ligne').count()) === 2, 'ligne retirée')
  await page.getByRole('button', { name: /Suivant/ }).click()

  // ---- E. Étape 3 : ordre.
  await page.waitForSelector('.na-titre-etape:has-text("Ordre des chapitres")')
  verifier(/Rien à copier/.test(await texte(page, '.na-carte')) && /par année \(niveau\)/.test(await texte(page, '.na-carte')), 'étape 3 : ordre par professeur et par année, rien à copier')
  verifier((await page.locator('.na-carte a[href="/profil#ordre-chapitres"]').count()) === 1, 'étape 3 : lien vers Mon ordre des chapitres')
  await cap('4-etape-3')
  await page.getByRole('button', { name: /Suivant/ }).click()

  // ---- F. Étape 4 : horaire remis à zéro d'office + dates de remise.
  await page.waitForSelector('.na-titre-etape:has-text("Horaire et périodes")')
  const t4 = await texte(page, '.na-carte')
  verifier(/Votre horaire de la semaine repart vide : vous le referez avec vos nouvelles classes/.test(t4), 'étape 4 : « Votre horaire de la semaine repart vide… »')
  verifier((await page.locator('.na-carte input[type="checkbox"]').count()) === 0, 'étape 4 : pas de case à cocher (remis à zéro d’office)')
  verifier(/début des cours, durée des heures, pauses/.test(t4), 'étape 4 : les réglages de l’horaire de l’école sont gardés')
  verifier((await page.locator('.na-carte a[href="/carnet/horaire"]').count()) >= 1, 'étape 4 : lien vers Mon horaire')
  verifier((await page.locator('.na-carte a[href="/carnet/reglages"]', { hasText: 'Fixez les dates de remise de la nouvelle année' }).count()) === 1, 'étape 4 : « Fixez les dates de remise de la nouvelle année »')
  await cap('5-etape-4')
  await page.getByRole('button', { name: /Suivant/ }).click()

  // ---- G. Récapitulatif puis passage.
  await page.waitForSelector('.na-titre-etape:has-text("Récapitulatif")')
  const recap = await texte(page, '.na-recap')
  verifier(/Classes archivées 4Gb, 4e C/.test(recap) && /Restent dans vos classes 5e A, 6e B|Restent dans vos classes 6e B, 5e A/.test(recap), `récapitulatif : archivées et restantes (${recap.slice(0, 120)})`)
  verifier(/4Gb · 4e · annotations de la 4Gb/.test(recap) && /5B · 5e \(4h\) · sans annotations reprises/.test(recap), 'récapitulatif : nouvelles classes et annotations')
  await cap('6-recapitulatif')
  // Annotation gardée SEULEMENT dans ce navigateur pour l'ancienne 4Gb (chapitre absent du compte).
  await ecrireIdb(page, `4e/geometrie-dans-espace@${C4GB}`, JSON.parse(annot('d:y:titre')))
  await page.getByRole('button', { name: 'Passer à la nouvelle année' }).click()
  await page.waitForSelector('.na-titre-etape:has-text("Bienvenue en 2027-2028")', { timeout: 20000 })
  const res = await texte(page, '.na-carte')
  verifier(/2 classes archivées : 4Gb, 4e C/.test(res), 'résultat : 2 classes archivées')
  verifier(/1 page des élèves coupée/.test(res), 'résultat : la page des élèves de la 4Gb coupée')
  verifier(/Horaire de la semaine remis à zéro/.test(res), 'résultat : horaire remis à zéro')
  verifier(/2 nouvelles classes/.test(res) && /annotations de la 4Gb reprises \(3 chapitres\)/.test(res), `résultat : 2 nouvelles classes, annotations reprises (3 chapitres : 2 du compte + 1 du navigateur) (${res.slice(0, 300)})`)
  verifier((await page.locator('.na-carte a[href="/carnet#annees-precedentes"]').count()) === 1 && (await page.locator('.na-carte a[href="/carnet/reglages"]').count()) >= 1, 'résultat : liens « Années précédentes » et dates de remise')
  await largeurOk(page, `${combo} résultat`)
  await cap('7-resultat')

  // ---- H. La base.
  let d = await db(page)
  const ancienne = d.classes.find((c) => c.id === C4GB)
  const ex4c = d.classes.find((c) => c.id === C4C)
  const nouvelle = d.classes.find((c) => c.nom === '4Gb' && c.id !== C4GB)
  const cinqB = d.classes.find((c) => c.nom === '5B')
  verifier(!!ancienne?.archivee_le && ancienne.annee_scolaire === '2026-2027', 'base : ancienne 4Gb archivée, année 2026-2027')
  verifier(!!ex4c?.archivee_le && ex4c.annee_scolaire === '2026-2027', 'base : 4e C archivée')
  verifier(!d.classes.find((c) => c.id === C6B).archivee_le && !d.classes.find((c) => c.id === C5A).archivee_le, 'base : 6e B et 5e A restent')
  verifier(!!nouvelle && nouvelle.niveau === '4e' && nouvelle.annee_scolaire === '2027-2028' && !nouvelle.archivee_le, 'base : nouvelle « 4Gb » créée malgré l’ancienne archivée (année 2027-2028)')
  verifier(!!cinqB && cinqB.niveau === '5e-4h', 'base : 5B créée')
  verifier(d.seances.filter((s) => s.classe_id === C4GB).length === 3, 'base : séances de l’ancienne 4Gb gardées')
  verifier(d.pages_classe.find((p) => p.classe_id === C4GB)?.code === null, 'base : code de la page de l’ancienne 4Gb coupé')
  verifier(d.horaire_cases.length === 0, `base : horaire de la semaine vidé (${d.horaire_cases.length})`)
  verifier(d.horaires_ecoles.length === 1 && d.horaires_ecoles[0].debut === '08:25', 'base : grille de l’école gardée')
  const reprises = d.projection_annotations.filter((r) => r.classe_cle === nouvelle?.id)
  verifier(reprises.length === 2 && reprises.some((r) => r.chapitre === CHAP), `base : 2 chapitres d’annotations repris pour la nouvelle 4Gb (${reprises.length})`)
  verifier(d.projection_annotations.filter((r) => r.classe_cle === C4GB).length === 2, 'base : annotations de l’ancienne 4Gb gardées')
  verifier(!d.projection_annotations.some((r) => r.classe_cle === cinqB?.id), 'base : rien repris pour la 5B')
  verifier(((await lireIdb(page, `4e/geometrie-dans-espace@${nouvelle?.id}`))?.pages ?? []).length === 1, 'navigateur : l’annotation gardée seulement ici est copiée pour la nouvelle 4Gb')

  // ---- I. L'ancien code ne marche plus côté élève.
  await interne(page, `/classe?code=${CODE_4GB}`, 'main')
  await page.waitForTimeout(1200)
  verifier(/ne correspond à aucune classe|ne marche plus/.test(await texte(page, 'main')), 'élève : l’ancien code de la 4Gb ne marche plus')

  // ---- J. « Années précédentes » et quotidien.
  await interne(page, '/carnet', '.ep-vue-classes')
  const cartes = await page.locator('.ep-classe h3').allInnerTexts()
  verifier(cartes.length === 4 && cartes.includes('4Gb') && cartes.includes('5B') && !cartes.includes('4e C'), `Mes classes : 6e B, 5e A, 4Gb (nouvelle), 5B — pas la 4e C (${cartes.join(', ')})`)
  const details = page.locator('details#annees-precedentes')
  verifier((await details.count()) === 1 && /Années précédentes \(2 classes archivées\)/.test(await texte(page, 'details#annees-precedentes summary')), '« Années précédentes » repliée en bas de Mes classes')
  verifier((await details.evaluate((e) => e.open)) === false, '« Années précédentes » repliée d’office')
  await page.locator('details#annees-precedentes summary').click()
  verifier(/2026-2027/.test(await texte(page, '.na-annee h3')) && (await page.locator('.na-annee a').count()) === 2, '« Années précédentes » : 2026-2027, deux classes')
  await ciblesOk(page, 'details#annees-precedentes summary, .na-annee a, .na-pied-ensemble a', `${combo} années précédentes`)
  await page.locator('details#annees-precedentes').scrollIntoViewIfNeeded()
  await cap('8-annees-precedentes')

  // ---- K. Classe archivée : lecture seule.
  await page.locator(`.na-annee a[href="/carnet/classe/${C4GB}"]`).click()
  await page.waitForSelector('.na-bandeau-archive')
  verifier(/Classe archivée — 2026-2027/.test(await texte(page, '.na-bandeau-archive')), 'classe archivée : bandeau « Classe archivée — 2026-2027 »')
  verifier((await page.getByRole('button', { name: /Noter la séance/ }).count()) === 0 && (await page.getByRole('link', { name: /Annoncer|Donner un devoir|Page des élèves/ }).count()) === 0, 'classe archivée : aucun bouton d’ajout / de modification')
  verifier((await page.locator('.na-fil').first().locator('li').count()) === 3, 'classe archivée : matière vue (3 séances)')
  verifier(/Interro faite en classe/.test(await texte(page, '.na-archivee')) && /Exercices 1 à 4/.test(await texte(page, '.na-archivee')), 'classe archivée : évaluations et devoirs')
  await page.waitForTimeout(600)
  verifier(/Fonction du second degré|second degré/i.test(await texte(page, `section[aria-labelledby$="-annot"]`)), 'classe archivée : chapitres annotés listés')
  await largeurOk(page, `${combo} classe archivée`)
  await cap('9-classe-archivee')
  await page.getByRole('button', { name: /Plus d’actions/ }).click()
  await page.getByRole('menuitem', { name: 'Remettre dans mes classes' }).click()
  verifier(/Une autre classe « 4Gb » est déjà dans vos classes/.test(await texte(page, '.na-confirmer')), '« Remettre » : avertissement (une 4Gb active existe)')
  await page.locator('.na-confirmer').getByRole('button', { name: 'Remettre dans mes classes' }).click()
  await page.waitForTimeout(600)
  verifier(/Une classe porte déjà ce nom/.test(await texte(page, '.carnet-messages').catch(() => '')), '« Remettre » refusé par le serveur (même nom) : message clair')
  d = await db(page)
  verifier(!!d.classes.find((c) => c.id === C4GB).archivee_le, 'ancienne 4Gb toujours archivée')

  // ---- L. Classes archivées absentes des sélecteurs.
  await interne(page, '/carnet/annoncer', '.annonce')
  const optAnnonce = await page.locator('.annonce-classe select option').allInnerTexts().catch(() => [])
  verifier(optAnnonce.length > 0 && !optAnnonce.includes('4e C') && optAnnonce.filter((t) => t === '4Gb').length <= 1, `Annoncer : classes actives seulement (${optAnnonce.join(', ')})`)
  await interne(page, '/carnet/horaire', '.carnet-page-simple')
  const optHoraire = await page.locator('.carnet-page-simple select option').allInnerTexts()
  verifier(!optHoraire.includes('4e C'), 'Mon horaire : la 4e C n’est plus proposée')
  await interne(page, '/espace', '.ep-aujourdhui')
  await page.waitForTimeout(800)
  const compteur = await page.locator('.ep-compteur-ligne').allInnerTexts()
  verifier(compteur.length === 4 && !compteur.some((t) => t.startsWith('4e C')), `tableau de bord, compteur : classes actives seulement (${compteur.length})`)
  verifier(/2 classes de l’an passé sont encore dans vos classes/.test(await texte(page, '.na-carte-rentree').catch(() => '')), 'tableau de bord : la carte reste pour les 2 classes gardées (6e B, 5e A)')

  // ---- M. « Remettre dans mes classes » : la 4e C revient.
  await interne(page, `/carnet/classe/${C4C}`, '.na-bandeau-archive')
  await page.getByRole('button', { name: /Plus d’actions/ }).click()
  await page.getByRole('menuitem', { name: 'Remettre dans mes classes' }).click()
  await page.locator('.na-confirmer').getByRole('button', { name: 'Remettre dans mes classes' }).click()
  await page.waitForSelector('.pc-g-jour', { timeout: 15000 })
  verifier((await page.locator('.na-bandeau-archive').count()) === 0 && (await page.locator('.pc-g-jour').count()) === 1, '4e C remise : sa page normale revient')
  d = await db(page)
  verifier(d.classes.find((c) => c.id === C4C).archivee_le === null, 'base : 4e C remise (archivee_le NULL)')

  // ---- N. Projection de la nouvelle 4Gb : les annotations sont là.
  await interne(page, '/4e/fonction-second-degre#projeter', '.lanceur-classe select')
  const optProj = await page.locator('.lanceur-classe option').allInnerTexts()
  verifier(optProj.filter((t) => t === '4Gb').length === 1, `projection : une seule « 4Gb » proposée (la nouvelle) (${optProj.join(', ')})`)
  await page.locator('.lanceur-classe select').selectOption(nouvelle.id)
  await page.waitForSelector('.lanceur-annotations', { timeout: 15000 }).catch(() => null)
  verifier(/diapo annotée/.test(await texte(page, '.lanceur-annotations').catch(() => '')), 'projection de la nouvelle 4Gb : ses annotations (reprises) sont là')

  verifier(erreurs.length === 0, `${combo} : 0 erreur console (${erreurs.slice(0, 3).join(' | ')})`)
  await ctx.close()
}

async function decembre(browser) {
  console.log('\n== Décembre (carte cachée)')
  const { ctx, page, erreurs } = await contexte(browser, { heure: DECEMBRE })
  await aller(page, '/espace', '.ep-aujourdhui')
  await page.waitForTimeout(800)
  verifier((await page.locator('.na-carte-rentree').count()) === 0, 'décembre : pas de carte saisonnière')
  await aller(page, '/carnet/nouvelle-annee', '.na-titre-etape')
  const cochees = await page.locator('.na-case input').evaluateAll((l) => l.filter((e) => e.checked).length)
  verifier(cochees === 0 && (await page.locator('.na-case').count()) === 4, 'décembre : classes de l’année en cours, aucune cochée d’office')
  verifier(/année en cours \(2026-2027\)/.test(await texte(page, '.na-liste')), 'décembre : « année en cours (2026-2027) »')
  verifier(erreurs.length === 0, `décembre : 0 erreur console (${erreurs.slice(0, 3).join(' | ')})`)
  await ctx.close()
}

async function sans0024(browser, mobile) {
  const combo = `sans0024-${mobile ? 'telephone' : 'ordinateur'}`
  console.log(`\n== Sans 0024 (${combo})`)
  const { ctx, page, erreurs } = await contexte(browser, { mobile, options: { sans0024: true } })
  await aller(page, '/carnet/nouvelle-annee', '.compte-encadre')
  verifier(/Pour utiliser cette fonction, collez d’abord 0024_nouvelle_annee\.sql dans Supabase/.test(await texte(page, '.compte-encadre')), 'sans 0024 : message « collez d’abord 0024_nouvelle_annee.sql »')
  verifier((await page.locator('.na-case, .na-titre-etape').count()) === 0, 'sans 0024 : aucune étape')
  await cap0024(page, combo)
  await interne(page, '/carnet', '.ep-vue-classes')
  verifier((await page.locator('.ep-classe').count()) === 4, 'sans 0024 : Mes classes intact (4 classes)')
  verifier((await page.locator('details#annees-precedentes').count()) === 0, 'sans 0024 : pas d’« Années précédentes »')
  verifier(/demande la migration 0024/.test(await texte(page, '.na-pied-ensemble')), 'sans 0024 : le lien dit qu’il faut la migration')
  await interne(page, `/carnet/classe/${C4GB}`, '.pc-g-jour')
  verifier((await page.locator('.na-bandeau-archive').count()) === 0, 'sans 0024 : page de classe normale')
  await aller(page, '/espace', '.ep-aujourdhui')
  await page.waitForTimeout(800)
  verifier((await page.locator('.ep-compteur-ligne').count()) === 4, 'sans 0024 : tableau de bord intact')
  verifier(!(await page.evaluate(() => window.__MB_JOURNAL__)).some((j) => j.table === 'classes' && j.op !== 'select'), 'sans 0024 : aucune écriture sur les classes')
  await largeurOk(page, combo)
  verifier(erreurs.length === 0, `${combo} : 0 erreur console (${erreurs.slice(0, 3).join(' | ')})`)
  await ctx.close()
}
async function cap0024(page, combo) {
  await capture(page, `10-sans-0024-${combo}`)
}

await mkdir(CAPTURES, { recursive: true })
const serveur = await demarrerServeur(BUILD, PORT)
const browser = await chromium.launch()
try {
  for (const mobile of [false, true]) for (const sombre of [false, true]) await parcours(browser, { mobile, sombre })
  await decembre(browser)
  for (const mobile of [false, true]) await sans0024(browser, mobile)
} finally {
  await browser.close()
  serveur.close()
}
console.log(`\n${ok} vérifications réussies, ${echecs.length} échec(s).`)
if (echecs.length) process.exit(1)
