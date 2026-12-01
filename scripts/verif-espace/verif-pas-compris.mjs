/*
 * Vérification Playwright de « Je n'ai pas compris ce point » (29/11/2026, planches 1 à 5). NON importé par l'application.
 * Usage :
 *   NODE_ENV=development npx vite build --mode test --outDir <build>
 *   node scripts/verif-espace/verif-pas-compris.mjs <build> [dossier des captures]
 * Élève : sans session (faux client `anonyme`), code de classe gardé dont la page dit `pas_compris: true`.
 * Professeur : faux client connecté (`donnees.mjs` + page des élèves de la 4e C avec l'option et des signalements).
 * iPhone 13 et 1 280 px (dsf 3), clair et sombre.
 * 30/11/2026 — « Montre-moi ce que tu n'as pas compris » : liste des passages, toucher dans la page, exemple 2 (≠ « Je
 * bloque »), démonstration, paragraphe seul + « Écouter ce passage » (faux moteur de voix) + mots du cours, Ma progression,
 * signalement avec passage, carte détaillée par passage, anciennes données, sans 0015 (professeur et élève).
 * 01/12/2026 — question ENVOYÉE (0016) : case « Joindre ma question » décochée d'office, avertissement, compteur, 201
 * caractères refusés sans bloquer la frappe, envoi avec la question, « Déjà signalé », carte du professeur (texte brut :
 * `<b>x</b>` et `$x$` affichés tels quels), suppression confirmée (Échap, focus), sans 0016 (professeur et élève).
 */
import { chromium, devices } from 'playwright'
import { mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { demarrerServeur } from './serveur.mjs'
import { C4C, MAINTENANT, UID, donnees } from './donnees.mjs'

const ICI = dirname(fileURLToPath(import.meta.url))
const BUILD = process.argv[2]
const CAPTURES = process.argv[3] || join(ICI, 'captures-pas-compris')
const PORT = 5421
const BASE = `http://localhost:${PORT}`
const CODE_4C = 'D4E7FG'
const CHAP = '/4e/statistique-descriptive'
/** Question d'élève qui ressemble à du HTML et à une formule : affichée TELLE QUELLE (texte brut). */
const QUESTION_BRUTE = 'Pourquoi <b>x</b> et $x$ ici ?'
if (!BUILD) {
  console.error('Usage : node scripts/verif-espace/verif-pas-compris.mjs <build> [captures]')
  process.exit(1)
}

let ok = 0
const echecs = []
function verifier(cond, quoi) {
  if (cond) ok++
  else {
    echecs.push(quoi)
    console.log(`  ✗ ${quoi}`)
  }
}

function donneesPasCompris(sans0014 = false, sans0015 = false, sans0016 = false) {
  const d = donnees()
  if (sans0014) return d
  const ancien = '2026-09-01T08:00:00+02:00'
  d.tables.pages_classe = d.tables.pages_classe.map((p) => ({ ...p, recevoir_pas_compris: false }))
  d.tables.pages_classe.push({ classe_id: C4C, proprietaire: UID, code: CODE_4C, code_cree_le: ancien, publier_interros: true, publier_devoirs: true, publier_matiere: true, publier_heure: false, publier_nom: false, contenu: {}, publie_le: null, recevoir_pas_compris: true })
  // 0015 : passage désigné (rang du bloc + type) ; sans 0015, les colonnes n'existent pas.
  const s = (section, reponse, jour = '2026-11-26', bloc = null, bloc_type = null, question = null, id = `s-${Math.random()}`) => ({ id, classe_id: C4C, proprietaire: UID, chapitre: '4e/statistique-descriptive', section, reponse, jour, ...(sans0015 ? {} : { bloc, bloc_type }), ...(sans0015 || sans0016 ? {} : { question }) })
  d.tables.pas_compris_signalements = [
    s('position', 'exemple', '2026-11-26', 10, 'exempleLibre', QUESTION_BRUTE, 'q-brute'),
    s('position', 'exemple', '2026-11-26', 10, 'exempleLibre', 'Je ne vois pas d’où vient le 13.', 'q-treize'),
    s('position', 'exemple', '2026-11-27', 10, 'exempleLibre'),
    s('position', 'exemple', '2026-11-27', 4, 'methode'),
    ...['mot', 'mot', 'avant'].map((r) => s('position', r)),
    s('histogramme', 'avant'),
    s('histogramme', 'sais-pas', '2026-11-20'),
    s('frequences', 'mot', '2026-11-01'), // plus de 14 jours : pas compté
  ]
  return d
}

/** Faux moteur de synthèse vocale (Chromium sans écran n'a pas de voix) : chaque phrase dite est gardée dans `__dits`. */
const FAUSSE_VOIX = `(() => {
  window.__dits = []
  class FauxEnonce { constructor(t) { this.text = t; this.lang = 'fr-BE'; this.rate = 1; this.voice = null } addEventListener(n, f) { this['on' + n] = f } removeEventListener() {} }
  const voix = [{ name: 'Voix test', lang: 'fr-BE', localService: true, default: true, voiceURI: 'test' }]
  const faux = { speaking: false, pending: false, paused: false, onvoiceschanged: null, getVoices: () => voix,
    speak(u) { window.__dits.push(u.text); this.speaking = true; setTimeout(() => { this.speaking = false; u.onend && u.onend({}) }, 30) },
    cancel() { this.speaking = false }, pause() {}, resume() {}, addEventListener() {}, removeEventListener() {} }
  Object.defineProperty(window, 'speechSynthesis', { value: faux, configurable: true })
  window.SpeechSynthesisUtterance = FauxEnonce
})()`

async function navigateur() {
  try {
    return await chromium.launch()
  } catch {
    const { default: c } = await import('@sparticuz/chromium')
    return chromium.launch({ executablePath: await c.executablePath(), args: c.args.filter((a) => a !== '--single-process'), headless: true })
  }
}

async function contexte(browser, { mobile = false, sombre = false, options = {}, eleve = false } = {}) {
  const ctx = await browser.newContext({
    ...(mobile ? { ...devices['iPhone 13'], defaultBrowserType: undefined } : { viewport: { width: 1280, height: 900 }, deviceScaleFactor: 3 }),
    colorScheme: sombre ? 'dark' : 'light',
    locale: 'fr-BE',
    timezoneId: 'Europe/Brussels',
  })
  await ctx.addInitScript(FAUSSE_VOIX)
  await ctx.addInitScript(`window.__MB_DONNEES__ = ${JSON.stringify(donneesPasCompris(!!options.sans0014, !!options.sans0015, !!options.sans0016))}; window.__MB_OPTIONS__ = ${JSON.stringify({ ...options, ...(eleve ? { anonyme: true } : {}) })};`)
  if (eleve) {
    const page = { classe: '4e C', mis_a_jour: null, pas_compris: true }
    await ctx.addInitScript(`try { if (!sessionStorage.getItem('pc-init')) { sessionStorage.setItem('pc-init', '1'); localStorage.setItem('classe:code', ${JSON.stringify(CODE_4C)}); localStorage.setItem('classe:derniere', ${JSON.stringify(JSON.stringify({ code: CODE_4C, recueLe: '2026-11-27T08:00:00.000Z', page }))}); localStorage.setItem('accueil:visite', '1') } } catch {}`)
  }
  await ctx.addInitScript({ path: join(ICI, 'faux-supabase.js') })
  const page = await ctx.newPage()
  if (!eleve) await page.clock.setFixedTime(new Date(MAINTENANT))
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
  await page.waitForTimeout(500)
}

async function largeurOk(page, quoi) {
  const r = await page.evaluate(() => ({ s: document.documentElement.scrollWidth, w: window.innerWidth }))
  verifier(r.s <= r.w, `${quoi} : scrollWidth ${r.s} ≤ largeur ${r.w}`)
}

async function ciblesOk(page, selecteur, quoi) {
  const petites = await page.evaluate((sel) => [...document.querySelectorAll(sel)].filter((e) => e.getClientRects().length).map((e) => ({ t: e.textContent.trim().slice(0, 30), h: e.getBoundingClientRect().height })).filter((x) => x.h < 43.5), selecteur)
  verifier(petites.length === 0, `${quoi} : cibles ≥ 44 px ${petites.length ? JSON.stringify(petites) : ''}`)
}

async function capture(page, nom, ecran = true) {
  await page.waitForTimeout(350)
  await page.screenshot({ path: join(CAPTURES, `${nom}.png`), fullPage: !ecran })
}

const dialogue = (page) => page.locator('dialog.pc-panneau[open]')
const stockage = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('pasCompris:v1') || 'null'))
const journal = (page) => page.evaluate(() => window.__MB_JOURNAL__ || [])

async function choisir(page, texte) {
  await dialogue(page).locator('.pc-choix-bouton', { hasText: texte }).click()
  await page.waitForTimeout(250)
}
async function retour(page) {
  await dialogue(page).locator('.pc-retour').click()
  await page.waitForTimeout(200)
}

const norm = (t) => (t ?? '').replace(/[  ]/g, ' ').replace(/\s+/g, ' ').trim()
const titreDialogue = async (page) => norm(await dialogue(page).locator('h2').first().innerText())

/** Mode « Touche le passage dans la page » : commencer (le panneau se met de côté). */
async function commencerToucher(page) {
  await dialogue(page).locator('.pc-toucher').click()
  await page.waitForSelector('.pc-designation')
  await page.waitForFunction(() => document.querySelectorAll('[data-pc-cible]').length > 0, null, { timeout: 5000 })
  await page.waitForTimeout(400)
}

/* --------------------------------------------- « Montre-moi ce que tu n'as pas compris » (passage, 30/11/2026) */

async function passages(page, { mobile, sombre, combo, principal }) {
  await choisir(page, 'Montre-moi ce que tu n’as pas compris')
  verifier((await titreDialogue(page)) === 'Montre-moi ce que tu n’as pas compris', 'aide « Montre-moi ce que tu n’as pas compris » : titre')
  const boutons = dialogue(page).locator('.pc-passage-bouton')
  verifier((await boutons.count()) === 21, `liste : les 21 passages du point 4 (${await boutons.count()})`)
  verifier(norm(await boutons.first().innerText()).startsWith('L’essentiel du point'), 'liste : « L’essentiel du point » en premier')
  const ex2 = dialogue(page).locator('.pc-passage-bouton[data-passage="10:exempleLibre"]')
  verifier(norm(await ex2.innerText()).startsWith('Exemple résolu 2 — lire la médiane sur le polygone'), `liste : « Exemple résolu 2 — … » (${norm(await ex2.innerText())})`)
  verifier(/^« Ces paramètres décrivent/.test(norm(await dialogue(page).locator('.pc-passage-bouton[data-passage="3:para"]').innerText())), 'liste : début du paragraphe en une ligne')
  verifier(norm(await dialogue(page).locator('.pc-passage-bouton[data-passage="4:methode"]').innerText()).startsWith('Méthode — La règle du seuil'), 'liste : « Méthode — La règle du seuil »')
  verifier((await dialogue(page).locator('.pc-partie').allInnerTexts()).map(norm).includes('Données en classes : le polygone des effectifs cumulés'), 'liste : rangée par partie du point (sous-titres)')
  verifier((await dialogue(page).locator('.pc-mieux').count()) === 0, 'liste : pas encore de « Ça va mieux ? »')
  await ciblesOk(page, 'dialog.pc-panneau[open] .pc-passage-bouton, dialog.pc-panneau[open] .pc-toucher', 'liste des passages')
  await capture(page, `10-liste-passages-${combo}`)
  await largeurOk(page, 'liste des passages')

  // Exemple 2 choisi dans la liste : refait pas à pas — ce n'est PAS l'exemple de « Je bloque » (« deux modes »).
  await ex2.click()
  await page.waitForTimeout(300)
  verifier((await titreDialogue(page)) === 'On refait cet exemple ensemble', 'exemple choisi : « On refait cet exemple ensemble »')
  const titreEx = norm(await dialogue(page).locator('.pc-exemple-titre').innerText())
  verifier(titreEx.startsWith('Exemple résolu 2') && !/deux modes/.test(titreEx), `exemple 2 (et non celui de « Je bloque ») : ${titreEx}`)
  verifier((await dialogue(page).locator('.pc-exemple .pas-a-pas').count()) === 1, 'exemple refait avec le composant du cours')
  const avant = (await dialogue(page).locator('.pc-exemple').innerText()).length
  await dialogue(page).locator('button', { hasText: 'Montrer l’étape suivante' }).first().click()
  await page.waitForTimeout(200)
  verifier((await dialogue(page).locator('.pc-exemple').innerText()).length > avant, '« Montrer l’étape suivante » ajoute une étape')
  verifier((await dialogue(page).locator('.pas-ecouter').count()) === 1, '« Écouter l’étape » de l’exemple')
  verifier((await dialogue(page).locator('.pc-mieux').count()) === 1, '« Ça va mieux ? » sous l’exemple')
  if (principal) await capture(page, `11-exemple-2-${combo}`)
  await largeurOk(page, 'exemple 2')
  await retour(page)
  verifier((await titreDialogue(page)) === 'Montre-moi ce que tu n’as pas compris', '« ‹ Retour » d’un passage ramène à la liste')

  // Toucher dans la page : le panneau se met de côté, les blocs deviennent touchables ; Échap annule.
  await commencerToucher(page)
  verifier((await dialogue(page).count()) === 0, 'toucher : le panneau se met de côté')
  verifier(/Touche le passage dans la page/.test(await page.locator('.pc-designation').innerText()), 'barre « Touche le passage dans la page »')
  const nbCibles = await page.locator('[data-pc-cible]').count()
  verifier(nbCibles >= 15, `blocs du point touchables (${nbCibles})`)
  const para = page.locator('[data-pc-cible="3"]')
  verifier((await para.count()) === 1 && (await para.getAttribute('role')) === 'button' && (await para.getAttribute('tabindex')) === '0', 'paragraphe touchable : role="button", tabindex="0"')
  verifier(/^Choisir ce passage : « Ces paramètres/.test(norm(await para.getAttribute('aria-label'))), 'nom accessible « Choisir ce passage : … »')
  verifier((await page.locator('[data-pc-cible="-1"]').count()) === 1, '« L’essentiel » touchable')
  verifier((await page.locator('.tiroir[data-pc-cible="10"]').count()) === 1, 'tiroir de l’exemple 2 touchable')
  verifier((await page.locator('[data-pc-cible="12"]').count()) === 1, 'carte de l’atelier touchable')
  const parties = await page.evaluate(() => [...document.querySelectorAll('[data-pc-cible]')].every((e) => !e.closest('dialog, .site-header, .nav-etape, .ge-fin-etape')))
  verifier(parties, 'seuls les blocs du point sont touchables')
  if (!mobile) {
    await para.hover()
    const contour = await para.evaluate((e) => getComputedStyle(e).outlineStyle)
    verifier(contour === 'solid', `contour plein au survol (${contour})`)
  }
  await ciblesOk(page, '.pc-designation button', 'barre de désignation')
  await largeurOk(page, 'désignation')
  if (principal || sombre) await capture(page, `12-toucher-la-page-${combo}`)
  const avantUrl = page.url()
  await page.locator('.site-header a').first().click()
  await page.waitForTimeout(300)
  verifier(page.url() === avantUrl && (await page.locator('.pc-designation').count()) === 1, 'un clic hors d’un passage ne fait rien (pas de navigation)')
  await page.keyboard.press('Escape')
  await page.waitForTimeout(300)
  verifier((await page.locator('.pc-designation').count()) === 0 && (await page.locator('[data-pc-cible], [data-pc-repere], [data-pc-bloc]').count()) === 0, 'Échap : désignation annulée, tout est retiré de la page')
  verifier((await dialogue(page).count()) === 1 && (await titreDialogue(page)) === 'Montre-moi ce que tu n’as pas compris', 'Échap : le panneau revient sur la liste')

  // Clavier : Entrée sur le passage qui a le focus (« L'essentiel », premier passage).
  if (!mobile) {
    await commencerToucher(page)
    const focus = await page.evaluate(() => document.activeElement?.getAttribute('data-pc-cible'))
    verifier(focus === '-1', `toucher : focus sur le premier passage (${focus})`)
    await page.keyboard.press('Enter')
    await page.waitForSelector('dialog.pc-panneau[open] .pc-passage-nom', { timeout: 5000 })
    verifier(norm(await dialogue(page).locator('.pc-passage-nom').innerText()) === 'L’essentiel du point', 'Entrée choisit le passage qui a le focus')
    await retour(page)
  }

  // Toucher le paragraphe : il s'entoure, le panneau revient, montré SEUL.
  await commencerToucher(page)
  await page.locator('[data-pc-cible="3"]').click()
  await page.waitForTimeout(150)
  verifier(/Passage choisi/.test(await page.locator('.pc-designation').innerText().catch(() => '')), 'passage touché : « Passage choisi »')
  verifier((await page.locator('[data-pc-choisi]').count()) >= 1, 'le passage touché s’entoure')
  await page.waitForSelector('dialog.pc-panneau[open] .pc-passage-nom', { timeout: 5000 })
  await page.waitForTimeout(250)
  verifier((await titreDialogue(page)) === 'Le passage que tu as montré', 'le panneau revient : « Le passage que tu as montré »')
  verifier((await page.locator('[data-pc-choisi]').count()) >= 1, 'le passage reste entouré dans la page tant que le panneau le montre')
  verifier((await page.locator('[data-pc-cible], [data-pc-repere]').count()) === 0, 'plus de cible dans la page après le choix')
  const seul = norm(await dialogue(page).locator('.pc-passage-bloc').innerText())
  verifier(seul.startsWith('Ces paramètres décrivent une série par le rang'), `paragraphe montré seul (${seul.slice(0, 50)})`)
  verifier((await dialogue(page).locator('.pc-passage-bloc > p').count()) === 1, 'un seul bloc, même rendu que le cours')
  const motsP = (await dialogue(page).locator('.pc-mot-bouton > span:first-child').allInnerTexts()).map(norm)
  verifier(/Les mots du cours de ce passage/.test(await dialogue(page).innerText()) && motsP.includes('quartile'), `mots du cours repérés dans ce passage (${motsP.join(', ')})`)
  verifier((await dialogue(page).locator('.essentiel').count()) === 1 && /Pour le replacer dans le point/.test(await dialogue(page).innerText()), '« L’essentiel » du point pour le replacer')
  verifier((await dialogue(page).locator('.mot-cours').count()) === 0, 'pas de bulle de mot dans le panneau')
  await page.evaluate(() => (window.__dits.length = 0))
  await dialogue(page).locator('.pc-ecouter-passage').click()
  await page.waitForTimeout(400)
  const dits = await page.evaluate(() => window.__dits.slice())
  verifier(dits.length >= 1 && /Ces paramètres décrivent/.test(dits[0]) && !dits.some((d) => /quartile, définition|L’essentiel/.test(d)), `« Écouter ce passage » lit les phrases du bloc seulement (${dits.length} : ${(dits[0] ?? '').slice(0, 40)})`)
  verifier(!dits.some((d) => /[\\{}$]/.test(d)), 'texte lu sans LaTeX')
  await ciblesOk(page, 'dialog.pc-panneau[open] .pc-corps button, dialog.pc-panneau[open] .pc-corps a', 'passage montré')
  await capture(page, `13-paragraphe-seul-${combo}`)
  await largeurOk(page, 'paragraphe seul')
  await retour(page)
}

/* ------------------------------------------------------------------------------------------ élève */

/** 0016 : « Joindre ma question » sur le point 2 (histogramme), par « Un mot » → « Pas encore ». */
async function envoyerQuestion(page, { combo, principal }) {
  await aller(page, `${CHAP}#histogramme`, '.ge-clair')
  await page.locator('.ge-clair button', { hasText: 'Pas encore' }).click()
  await page.waitForSelector('dialog.pc-panneau[open]')
  await choisir(page, 'Un mot que je ne comprends pas')
  await dialogue(page).locator('.pc-non').click()
  await page.waitForTimeout(250)
  const d = dialogue(page)
  const caseQ = d.locator('.pc-joindre input[type="checkbox"]')
  verifier((await caseQ.count()) === 1 && !(await caseQ.isChecked()), '0016 : case « Joindre ma question » présente, JAMAIS cochée d’office')
  const avert = d.locator('.pc-avertissement')
  verifier((await avert.isVisible()) && norm(await avert.innerText()).includes('N’écris pas ton nom ni celui d’un camarade. Ton professeur lira ta question sans savoir qui l’a écrite.'), '0016 : avertissement visible')
  const ordre = await d.evaluate((el) => { const a = el.querySelector('.pc-avertissement'); const c = el.querySelector('.pc-joindre'); return !!(a && c && a.compareDocumentPosition(c) & Node.DOCUMENT_POSITION_FOLLOWING) })
  verifier(ordre, '0016 : avertissement juste au-dessus de la case')
  verifier(norm(await d.locator('.pc-prevenir-bouton').innerText()) === 'Prévenir sans mon nom', '0016 : case décochée → « Prévenir sans mon nom »')
  verifier((await d.locator('.pc-compteur').count()) === 0, '0016 : pas de compteur tant que la case est décochée')
  await ciblesOk(page, 'dialog.pc-panneau[open] .pc-joindre, dialog.pc-panneau[open] .pc-prevenir-bouton', 'case et bouton')
  await caseQ.check()
  verifier(norm(await d.locator('.pc-prevenir-bouton').innerText()) === 'Prévenir et envoyer ma question, sans mon nom', '0016 : case cochée → « Prévenir et envoyer ma question, sans mon nom »')
  verifier(norm(await d.locator('.pc-compteur').innerText()) === '0 / 200', `0016 : compteur « 0 / 200 » (${norm(await d.locator('.pc-compteur').innerText())})`)
  // Vide : refusé, rien envoyé.
  await d.locator('.pc-prevenir-bouton').click()
  await page.waitForTimeout(200)
  verifier(/Écris d’abord ta question/.test(await d.locator('.pc-prevenir-erreur').innerText().catch(() => '')), '0016 : case cochée sans question → message, rien envoyé')
  const champ = d.locator('textarea.pc-question')
  verifier((await champ.getAttribute('maxlength')) === null, '0016 : pas de maxLength')
  // 201 caractères : la frappe n'est jamais bornée ; compteur, message, envoi refusé.
  await champ.click()
  await champ.fill('a'.repeat(195))
  await page.keyboard.type('bcdef!')
  verifier((await champ.inputValue()).length === 201, `0016 : 201 caractères tapés, rien de retiré (${(await champ.inputValue()).length})`)
  const compteur = d.locator('.pc-compteur')
  verifier(/^201 \/ 200/.test(norm(await compteur.innerText())) && (await compteur.getAttribute('class')).includes('trop') && (await champ.getAttribute('aria-invalid')) === 'true', `0016 : compteur « 201 / 200 » en rouge (${norm(await compteur.innerText())})`)
  if (principal) await capture(page, `16-question-trop-longue-${combo}`)
  await d.locator('.pc-prevenir-bouton').click()
  await page.waitForTimeout(200)
  verifier(/201 caractères, 200 au plus/.test(await d.locator('.pc-prevenir-erreur').innerText().catch(() => '')), '0016 : 201 caractères → envoi refusé avec message')
  verifier((await page.evaluate(() => document.activeElement?.classList.contains('pc-question'))), '0016 : focus remis dans le champ')
  verifier((await journal(page)).filter((j) => j.table === 'signaler_pas_compris').length === 1, '0016 : rien envoyé (vide, trop long)')
  // Question valide (avec retour à la ligne et espaces) : nettoyée à l'envoi.
  await champ.fill('  <b>x</b> et $x$ :\n   pourquoi ?  ')
  verifier(norm(await compteur.innerText()) === '28 / 200', `0016 : compteur sur la question nettoyée (${norm(await compteur.innerText())})`)
  await d.locator('.pc-joindre').scrollIntoViewIfNeeded()
  await capture(page, `15-joindre-ma-question-${combo}`)
  await d.locator('.pc-prevenir-bouton').click()
  await page.waitForSelector('.pc-prevenir-fait')
  verifier(norm(await d.locator('.pc-prevenir-fait').innerText()) === '✓ Ta question est envoyée, sans ton nom.', `0016 : « Ta question est envoyée, sans ton nom. » (${norm(await d.locator('.pc-prevenir-fait').innerText())})`)
  const envois = (await journal(page)).filter((j) => j.table === 'signaler_pas_compris')
  const v = envois[envois.length - 1]?.valeurs ?? {}
  verifier(envois.length === 2 && JSON.stringify(Object.keys(v).sort()) === JSON.stringify(['p_bloc', 'p_bloc_type', 'p_chapitre', 'p_code', 'p_question', 'p_reponse', 'p_section']) && v.p_question === '<b>x</b> et $x$ : pourquoi ?' && v.p_section === 'histogramme' && v.p_reponse === 'mot' && v.p_bloc === null && v.p_bloc_type === null, `0016 : envoyé avec la question nettoyée (${JSON.stringify(v)})`)
  const db = await page.evaluate(() => window.__MB_FAUX_DB__())
  verifier(db.pas_compris_signalements.some((x) => x.section === 'histogramme' && x.question === '<b>x</b> et $x$ : pourquoi ?'), '0016 : question enregistrée avec le signalement')
  verifier(/Gardée aussi sur cet appareil/.test(await d.locator('.pc-note').innerText()), '0016 : « Gardée aussi sur cet appareil »')
  await largeurOk(page, 'question envoyée')
  if (principal) await capture(page, `17-question-envoyee-${combo}`)
  await page.keyboard.press('Escape')
  await page.waitForTimeout(200)
  // Une question par point et par appareil.
  await page.locator('.ge-clair button', { hasText: 'Pas encore' }).click()
  await page.waitForSelector('dialog.pc-panneau[open]')
  await choisir(page, 'Un mot que je ne comprends pas')
  await dialogue(page).locator('.pc-non').click()
  await page.waitForTimeout(200)
  verifier(norm(await dialogue(page).locator('.pc-prevenir-bouton').innerText()) === 'Déjà signalé' && (await dialogue(page).locator('.pc-joindre').count()) === 0, '0016 : 2e fois « Déjà signalé », plus de case (une question par point et par appareil)')
  await page.keyboard.press('Escape')
  // Le point 2 quitte la liste « pas encore compris » (la suite du parcours ne suit que le point 4) ; la trace « déjà
  // signalé » reste.
  await page.evaluate(() => {
    const e = JSON.parse(localStorage.getItem('pasCompris:v1'))
    delete e.p['4e/statistique-descriptive#histogramme']
    localStorage.setItem('pasCompris:v1', JSON.stringify(e))
  })
}

async function parcoursEleve(browser, { mobile, sombre }) {
  const combo = `${mobile ? 'telephone' : 'ordinateur'}-${sombre ? 'sombre' : 'clair'}`
  console.log(`\n== Élève (${combo})`)
  const { ctx, page, erreurs } = await contexte(browser, { mobile, sombre, eleve: true })
  const principal = !sombre

  // 1. Fin du point 4 : « Tout est clair dans ce point ? »
  await aller(page, `${CHAP}#position`, '.ge-fin-etape')
  const clair = page.locator('.ge-clair')
  verifier((await clair.count()) === 1, 'fin du point : bloc « Tout est clair dans ce point ? »')
  verifier(/Tout est clair dans ce point \?/.test(await clair.innerText()), 'texte « Tout est clair dans ce point ? »')
  const ordre = await page.evaluate(() => {
    const f = document.querySelector('.ge-fin-etape')
    return [...f.children].map((e) => e.className.split(' ')[0])
  })
  verifier(ordre[0] === 'ge-fin-bravo' && ordre[1] === 'ge-clair', `juste sous « Tu as fini le point 4 » (${ordre.slice(0, 2).join(', ')})`)
  await ciblesOk(page, '.ge-clair button', 'fin du point')
  await clair.scrollIntoViewIfNeeded()
  if (principal) await capture(page, `01-fin-du-point-${combo}`)
  await largeurOk(page, 'fin du point')

  // 2. Panneau « Qu'est-ce qui coince ? »
  await clair.locator('button', { hasText: 'Pas encore' }).click()
  await page.waitForSelector('dialog.pc-panneau[open]')
  await page.waitForTimeout(300)
  verifier(/Pas de souci\. Qu’est-ce qui coince \?/.test(await dialogue(page).locator('h2').innerText()), 'panneau : « Pas de souci. Qu’est-ce qui coince ? »')
  verifier((await dialogue(page).locator('.pc-choix-bouton').count()) === 4, 'quatre réponses')
  verifier(/« [^»]+ »/.test(await dialogue(page).locator('.pc-choix-sous').first().innerText()), 'réponse « Un mot » : mots du cours du point en exemple')
  const geo = await dialogue(page).evaluate((d) => {
    const r = d.getBoundingClientRect()
    return { l: r.left, r: r.right, w: r.width, b: r.bottom, h: r.height, vw: window.innerWidth, vh: window.innerHeight }
  })
  if (mobile) verifier(Math.abs(geo.b - geo.vh) < 2 && geo.w >= geo.vw - 1, `téléphone : feuille du bas pleine largeur (${JSON.stringify(geo)})`)
  else verifier(Math.abs(geo.w - 560) < 2 && Math.abs(geo.r - geo.vw) < 2 && geo.h >= geo.vh - 2, `ordinateur : panneau de 560 px à droite (${JSON.stringify(geo)})`)
  await ciblesOk(page, 'dialog.pc-panneau[open] button, dialog.pc-panneau[open] a', 'panneau')
  await capture(page, `02-qu-est-ce-qui-coince-${combo}`)
  await largeurOk(page, 'panneau ouvert')

  // 3. Les quatre aides
  await choisir(page, 'Un mot')
  verifier(/Les mots du cours de ce point/.test(await dialogue(page).locator('h2').innerText()), 'aide « Un mot » : titre')
  const nbMots = await dialogue(page).locator('.pc-mot').count()
  verifier(nbMots >= 1 && nbMots <= 5, `aide « Un mot » : mots du point (${nbMots}, 5 au plus d’abord)`)
  verifier((await dialogue(page).locator('.pc-mot.ouvert .pc-mot-corps').count()) === 1, 'premier mot ouvert (définition)')
  if ((await dialogue(page).locator('.pc-lien-bouton').count()) > 0) {
    await dialogue(page).locator('.pc-lien-bouton').click()
    verifier((await dialogue(page).locator('.pc-mot').count()) > 5, '« + n autres mots » montre la suite')
  }
  await dialogue(page).locator('.pc-mot-bouton').nth(1).click()
  verifier((await dialogue(page).locator('.pc-mot.ouvert').count()) === 2, 'toucher un mot l’ouvre')
  verifier((await dialogue(page).locator('.pc-mieux').count()) === 1 && /Ça va mieux \?/.test(await dialogue(page).locator('.pc-mieux').innerText()), '« Ça va mieux ? » sous l’aide')
  verifier((await dialogue(page).locator('.mot-cours').count()) === 0, 'pas de mot souligné (bulle) dans le panneau')
  if (principal) await capture(page, `03a-aide-mot-${combo}`)
  await largeurOk(page, 'aide mot')
  await retour(page)
  verifier((await dialogue(page).locator('.pc-choix-bouton').count()) === 4, '« ‹ Retour » ramène aux quatre choix')

  await passages(page, { mobile, sombre, combo, principal })
  await retour(page)

  await choisir(page, 'quelque chose d’avant')
  verifier(/Ce point s’appuie sur/.test(await dialogue(page).locator('h2').innerText()), 'aide « avant » : titre')
  const cartes = await dialogue(page).locator('.pc-avant-carte').allInnerTexts()
  verifier(cartes.length >= 2 && /Ce chapitre · point 2/.test(cartes.join('\n')) && /Ce chapitre · point 3/.test(cartes.join('\n')), `points d’avant du chapitre (${cartes.length})`)
  const lien = dialogue(page).locator('.pc-avant-revoir').first()
  verifier((await lien.getAttribute('target')) === '_blank' && /Revoir le point \d/.test(await lien.innerText()), '« Revoir le point n ↗ » dans un nouvel onglet')
  if (principal) await capture(page, `03c-aide-avant-${combo}`)
  await largeurOk(page, 'aide avant')
  await retour(page)

  await choisir(page, 'Je ne sais pas dire quoi')
  verifier(/^1 sur 3 · L’essentiel/.test(await dialogue(page).locator('.pc-etape-sur').innerText()), 'mini-parcours : « 1 sur 3 · L’essentiel… »')
  verifier((await dialogue(page).locator('.pc-phrases li').count()) >= 1, 'étape 1 : phrases numérotées')
  if (principal) await capture(page, `03d-aide-sais-pas-${combo}`)
  await dialogue(page).locator('.pc-bouton-plein', { hasText: 'L’exemple guidé' }).click()
  verifier(/^2 sur 3/.test(await dialogue(page).locator('.pc-etape-sur').innerText()) && (await dialogue(page).locator('.pc-exemple').count()) === 1, 'étape 2 : exemple guidé')
  await dialogue(page).locator('.pc-bouton-plein', { hasText: 'Un exercice facile' }).click()
  const ex = dialogue(page).locator('a.pc-exercice')
  verifier(/^3 sur 3/.test(await dialogue(page).locator('.pc-etape-sur').innerText()) && (await ex.count()) === 1 && (await ex.getAttribute('target')) === '_blank', 'étape 3 : un exercice du générateur (nouvel onglet)')
  await largeurOk(page, 'mini-parcours')
  await retour(page)

  // 4. Passage choisi dans la liste (la méthode « La règle du seuil »), puis « Pas encore » → on le garde avec le passage ;
  //    question libre ; prévenir sans nom (le passage part : rang + type, jamais de texte)
  await choisir(page, 'Montre-moi ce que tu n’as pas compris')
  await dialogue(page).locator('.pc-passage-bouton[data-passage="4:methode"]').click()
  await page.waitForTimeout(250)
  verifier((await dialogue(page).locator('.pc-passage-bloc .callout').count()) === 1, 'méthode montrée seule (encadré du cours)')
  await dialogue(page).locator('.pc-non').click()
  await page.waitForTimeout(250)
  verifier(/Ce n’est pas grave\. On le garde pour plus tard\./.test(await dialogue(page).locator('h2').innerText()), '« Ce n’est pas grave. On le garde pour plus tard. »')
  verifier(/passage : Méthode — La règle du seuil/.test(norm(await dialogue(page).locator('.pc-garde').innerText())), '« Ce qui se passe » nomme le passage')
  let st = await stockage(page)
  verifier(st && st.p['4e/statistique-descriptive#position']?.r === 'exemple' && JSON.stringify(st.p['4e/statistique-descriptive#position']?.b) === '{"i":4,"k":"methode"}', `point gardé « pas encore compris » avec la réponse et le passage (${JSON.stringify(st?.p?.['4e/statistique-descriptive#position'])})`)
  const question = 'Je ne comprends pas pourquoi 13 et pas 5 — (−3,5) ?'
  const champ = dialogue(page).locator('textarea.pc-question')
  verifier((await champ.getAttribute('inputmode')) === null, 'champ libre : pas d’inputmode')
  await champ.fill(question)
  verifier((await champ.inputValue()) === question, 'saisie jamais filtrée')
  verifier((await dialogue(page).locator('.pc-prevenir').count()) === 1, 'option du professeur : « Prévenir ton professeur ? » (code gardé + option active)')
  verifier((await dialogue(page).locator('.pc-prevenir-bouton').innerText()).trim() === 'Prévenir sans mon nom', 'bouton « Prévenir sans mon nom » (rien d’envoyé d’office)')
  verifier((await journal(page)).every((j) => j.table !== 'signaler_pas_compris'), 'rien envoyé avant le bouton')
  await capture(page, `04-on-le-garde-${combo}`)
  await dialogue(page).locator('.pc-prevenir-bouton').click()
  await page.waitForSelector('.pc-prevenir-fait')
  verifier(/C’est envoyé, sans ton nom\./.test(await dialogue(page).locator('.pc-prevenir-fait').innerText()), '« C’est envoyé, sans ton nom. »')
  const envoi = (await journal(page)).filter((j) => j.table === 'signaler_pas_compris')
  verifier(envoi.length === 1, 'un seul envoi')
  const v = envoi[0]?.valeurs ?? {}
  verifier(
    JSON.stringify(Object.keys(v).sort()) === JSON.stringify(['p_bloc', 'p_bloc_type', 'p_chapitre', 'p_code', 'p_reponse', 'p_section']) && v.p_code === CODE_4C && v.p_chapitre === '4e/statistique-descriptive' && v.p_section === 'position' && v.p_reponse === 'exemple' && v.p_bloc === 4 && v.p_bloc_type === 'methode',
    `envoyé : code, chapitre, point, réponse, passage (rang + type) — rien d’autre (${JSON.stringify(v)})`,
  )
  verifier(!/seuil|Méthode/.test(JSON.stringify(v)), 'aucun texte du passage n’est envoyé')
  verifier(!JSON.stringify(v).includes('13 et pas 5'), 'la question n’est jamais envoyée')
  if (principal) await capture(page, `05-prevenir-envoye-${combo}`)
  await dialogue(page).locator('.pc-bouton-plein', { hasText: 'C’est noté' }).click()
  await page.waitForTimeout(300)
  verifier((await dialogue(page).count()) === 0, '« C’est noté » ferme le panneau')
  st = await stockage(page)
  verifier(st.p['4e/statistique-descriptive#position']?.q === question && st.s.includes('4e/statistique-descriptive#position'), 'question gardée sur l’appareil, point « déjà signalé »')
  const focus = await page.evaluate(() => document.activeElement?.textContent?.trim())
  verifier(focus === 'Pas encore', `focus rendu au bouton « Pas encore » (${focus})`)

  // Échap ferme ; « Déjà signalé » la 2e fois
  await page.locator('.ge-clair button', { hasText: 'Pas encore' }).click()
  await page.waitForSelector('dialog.pc-panneau[open]')
  await page.keyboard.press('Escape')
  await page.waitForTimeout(250)
  verifier((await dialogue(page).count()) === 0, 'Échap ferme le panneau')
  await page.locator('.ge-clair button', { hasText: 'Pas encore' }).click()
  await page.waitForSelector('dialog.pc-panneau[open]')
  await choisir(page, 'Montre-moi ce que tu n’as pas compris')
  await dialogue(page).locator('.pc-passage-bouton[data-passage="10:exempleLibre"]').click()
  await dialogue(page).locator('.pc-non').click()
  verifier((await dialogue(page).locator('.pc-prevenir-bouton').innerText()).trim() === 'Déjà signalé' && (await dialogue(page).locator('.pc-prevenir-bouton').isDisabled()), '2e fois : « Déjà signalé » (une fois par point et par appareil)')
  verifier((await dialogue(page).locator('textarea.pc-question').inputValue()) === question, 'question retrouvée')
  st = await stockage(page)
  verifier(st.p['4e/statistique-descriptive#position']?.r === 'exemple' && st.p['4e/statistique-descriptive#position']?.b?.i === 10, 'passage mis à jour (exemple résolu 2)')
  await page.keyboard.press('Escape')

  // 4 bis. (0016) Question ENVOYÉE avec le signalement, sur un autre point (« Déjà signalé » vaut par point).
  await envoyerQuestion(page, { combo, principal })

  // 5. Liste des points : pastille rose + légende
  await aller(page, CHAP, '.liste-carte')
  const ligne = page.locator('.liste-carte .etape-lien.pas-compris')
  verifier((await ligne.count()) === 1 && /pas encore compris/.test(await ligne.innerText()), 'liste des points : pastille « pas encore compris »')
  verifier(/pas encore compris/.test(await page.locator('.parcours-carte .ge-legende').innerText()), 'légende avec la pastille rose')
  await ligne.scrollIntoViewIfNeeded()
  await capture(page, `06-liste-des-points-${combo}`)
  await largeurOk(page, 'liste des points')

  // 6. Ma progression : « Pas encore compris »
  await aller(page, '/suivi?niveau=4e&chapitre=statistique-descriptive', '.suivi-pas-compris')
  const bloc = page.locator('.suivi-pas-compris')
  verifier(/Point 4/.test(await bloc.innerText()) && (await bloc.innerText()).includes('13 et pas 5'), 'Ma progression : point 4 et la question')
  verifier(/— passage : Exemple résolu 2 — lire la médiane sur le polygone/.test(norm(await bloc.innerText())), `Ma progression : « … — passage : Exemple résolu 2 » (${norm(await bloc.locator('.suivi-retravail-titre').first().innerText())})`)
  verifier(!(await page.locator('.suivi-retravailler').innerText().catch(() => '')).includes('Point 4'), '« À retravailler » ne le répète pas')
  await ciblesOk(page, '.suivi-pas-compris a, .suivi-pas-compris button', 'Ma progression')
  if (principal) await capture(page, `07-ma-progression-${combo}`)
  await largeurOk(page, 'Ma progression')
  await bloc.locator('a', { hasText: 'Réessayer les aides' }).click()
  await page.waitForSelector('dialog.pc-panneau[open]', { timeout: 10000 })
  verifier(new URL(page.url()).search === '' && page.url().endsWith('#position'), '« Réessayer les aides » : panneau ouvert, adresse nettoyée')
  await page.keyboard.press('Escape')
  await aller(page, '/suivi?niveau=4e&chapitre=statistique-descriptive', '.suivi-pas-compris')
  await page.locator('.suivi-pas-compris button', { hasText: 'C’est bon, j’ai compris' }).click()
  await page.waitForTimeout(300)
  verifier((await page.locator('.suivi-pas-compris').count()) === 0, '« C’est bon, j’ai compris » : retiré')
  const parcours = await page.evaluate(() => JSON.parse(localStorage.getItem('parcours:4e/statistique-descriptive') || '{}'))
  verifier(parcours.lues?.includes('position'), 'et le point est compris')

  // 7. Point compris : « ✓ Compris » ; « Oui, j'ai compris » ; « Oui, c'est clair »
  await aller(page, `${CHAP}#position`, '.ge-fin-etape')
  verifier((await page.locator('.ge-clair').count()) === 0 && (await page.locator('.ge-clair-fait').count()) === 1, 'point déjà compris : « ✓ Compris », la question ne revient pas')
  await aller(page, `${CHAP}#boite`, '.ge-clair')
  await page.locator('.ge-clair-oui').click()
  await page.waitForTimeout(200)
  verifier((await page.locator('.ge-clair-fait').count()) === 1 && (await page.locator('.btn-compris.fait').count()) === 1, '« Oui, j’ai compris » = « J’ai compris » de la barre')
  await aller(page, `${CHAP}#dispersion`, '.ge-clair')
  await page.locator('.ge-clair-non').click()
  await page.waitForSelector('dialog.pc-panneau[open]')
  await choisir(page, 'Montre-moi ce que tu n’as pas compris')
  await dialogue(page).locator('.pc-passage-bouton').nth(2).click()
  await page.waitForTimeout(200)
  await dialogue(page).locator('.pc-oui').click()
  await page.waitForTimeout(250)
  verifier(/Super ! Le point 6 est compris\./.test(await dialogue(page).locator('h2').innerText()), '« Super ! Le point 6 est compris. »')
  verifier((await dialogue(page).locator('a.pc-exercice').count()) === 1, 'un exercice proposé')
  if (principal) await capture(page, `08-ca-va-mieux-oui-${combo}`)
  await dialogue(page).locator('button', { hasText: 'Revenir au cours' }).click()
  await page.waitForTimeout(250)
  verifier((await page.locator('.ge-clair-fait').count()) === 1, 'panneau fermé, point compris')

  if (!mobile && !sombre) {
    // 8. Plan de révision : un point « pas encore compris » est signalé et compte comme « à retravailler »
    await page.evaluate(() => localStorage.setItem('pasCompris:v1', JSON.stringify({ v: 1, p: { '4e/statistique-descriptive#histogramme': { t: Date.now(), r: 'mot' } }, s: [] })))
    await aller(page, '/suivi/plan?niveau=4e&chapitre=statistique-descriptive', '.plan-questions, form, main')
    const details = page.locator('details', { hasText: 'Tous les points' })
    if (await details.count()) await details.first().locator('summary').click()
    verifier((await page.locator('.suivi-pas-compris-pill').count()) >= 1, 'plan de révision : point 2 marqué « pas encore compris »')
    // 9. Effacer ma progression efface aussi la clé
    await aller(page, '/suivi?niveau=4e&chapitre=statistique-descriptive', '.suivi-effacer')
    await page.locator('button', { hasText: 'Effacer ma progression' }).click()
    verifier((await page.locator('.suivi-case-a-cocher', { hasText: 'pas encore compris' }).locator('input').isChecked()), 'case « points pas encore compris » cochée d’office')
    await page.locator('button', { hasText: 'Oui, effacer' }).click()
    await page.waitForTimeout(200)
    verifier((await stockage(page)) === null, '« Effacer ma progression » efface « pasCompris:v1 »')

    // 10. Anciennes données (sans passage) et passage qui n'existe plus : lues sans erreur.
    await page.evaluate(() => localStorage.setItem('pasCompris:v1', JSON.stringify({ v: 1, p: { '4e/statistique-descriptive#histogramme': { t: Date.now(), r: 'exemple' }, '4e/statistique-descriptive#moyenne': { t: Date.now(), r: 'exemple', b: { i: 3, k: 'para' } } }, s: [] })))
    await aller(page, '/suivi?niveau=4e&chapitre=statistique-descriptive', '.suivi-pas-compris')
    const titres = (await page.locator('.suivi-pas-compris .suivi-retravail-titre').allInnerTexts()).map(norm)
    verifier(titres.length === 2 && titres.every((t) => !/passage/.test(t)), `anciennes données et passage disparu : affichés sans passage (${titres.join(' | ')})`)

    // 11. Démonstration (6e, analyse combinatoire) : refaite pas à pas.
    await aller(page, '/6e-6h/analyse-combinatoire?aides=1#denombrementfondamental', 'dialog.pc-panneau[open]')
    await choisir(page, 'Montre-moi ce que tu n’as pas compris')
    const demo = dialogue(page).locator('.pc-passage-bouton', { hasText: 'Démonstration' }).first()
    verifier((await demo.count()) === 1, 'liste : une démonstration du point')
    await demo.click()
    await page.waitForTimeout(250)
    verifier((await titreDialogue(page)) === 'On refait la démonstration ensemble' && (await dialogue(page).locator('.pc-exemple .pas-libre').count()) === 1, 'démonstration refaite étape par étape')
    await dialogue(page).locator('button', { hasText: 'Montrer l’étape suivante' }).first().click()
    verifier((await dialogue(page).locator('.pc-exemple .pas-blocs > *').count()) >= 2, 'démonstration : étape suivante')
    await capture(page, `14-demonstration-${combo}`)
    await page.keyboard.press('Escape')
  }

  verifier(erreurs.length === 0, `élève ${combo} : 0 erreur console ${erreurs.slice(0, 3).join(' | ')}`)
  await ctx.close()
}

/* ------------------------------------------------------------------------------------------ professeur */

async function parcoursProfesseur(browser, { mobile, sombre }) {
  const combo = `${mobile ? 'telephone' : 'ordinateur'}-${sombre ? 'sombre' : 'clair'}`
  console.log(`\n== Professeur (${combo})`)
  const { ctx, page, erreurs } = await contexte(browser, { mobile, sombre })
  // Vue d'ensemble : bouton « Difficultés signalées » juste sous « Matière vue » (demande du professeur, 29/11/2026).
  await aller(page, '/carnet', '.ep-classe-actions')
  const carteClasse = page.locator('.ep-classe-actions').filter({ has: page.locator(`a[href="/carnet/classe/${C4C}#ce-qui-coince"]`) })
  const boutons = await carteClasse.locator('a.ep-bouton').allInnerTexts()
  verifier(/^Matière vue/.test(boutons[0] ?? '') && /^Difficultés signalées \(\d+\)/.test(boutons[1] ?? ''), `vue d'ensemble : « Difficultés signalées (n) » juste sous « Matière vue » (${boutons.slice(0, 2).join(' | ').replace(/\n/g, ' ')})`)
  await carteClasse.locator(`a[href="/carnet/classe/${C4C}#ce-qui-coince"]`).click()
  await page.waitForSelector('.cqc')
  await page.waitForTimeout(400)
  const vue = await page.evaluate(() => { const r = document.getElementById('ce-qui-coince').getBoundingClientRect(); return { top: Math.round(r.top), vh: innerHeight } })
  verifier(vue.top >= 0 && vue.top < vue.vh / 2, `clic : la page défile jusqu'à la carte (${JSON.stringify(vue)})`)
  if (!sombre && mobile) await carteClasse.screenshot({ path: join(CAPTURES, `10-bouton-ce-qui-coince-${combo}.png`) }).catch(() => {})
  await aller(page, `/carnet/classe/${C4C}`, '.cqc')
  const carte = page.locator('.cqc')
  const texte = await carte.innerText()
  verifier(/Difficultés signalées · 14 derniers jours/.test(texte), 'carte « Difficultés signalées · 14 derniers jours »')
  verifier(/Signalé par vos élèves, sans nom/.test(texte), 'sous-titre « Signalé par vos élèves, sans nom »')
  const lignes = await carte.locator('.cqc-ligne').allInnerTexts()
  verifier(lignes.length === 2, `deux points (le signalement de plus de 14 jours n’est pas compté) : ${lignes.length}`)
  verifier(/Statistique descriptive[^·\n]* · point 4/.test(lignes[0] ?? '') && /7\s*élèves/.test(lignes[0] ?? ''), `point 4 · 7 élèves en premier (${(lignes[0] ?? '').replace(/\n/g, ' ')})`)
  verifier(/4 un passage · 2 un mot · 1 avant/.test(lignes[0] ?? ''), 'répartition par réponse')
  const detail = norm(await carte.locator('.cqc-ligne').first().locator('.cqc-passages').innerText().catch(() => ''))
  verifier(detail === 'Passages montrés : 3 élèves sur l’exemple résolu 2, 1 sur la méthode « La règle du seuil ».', `détail par passage, libellé recalculé (${detail})`)
  verifier((await carte.locator('.cqc-ligne').nth(1).locator('.cqc-passages').count()) === 0, 'point sans passage : pas de détail')
  verifier((await journal(page)).some((j) => j.op === 'select' && j.table === 'pas_compris_signalements' && /bloc_type/.test(j.cols)), 'lecture avec les colonnes du passage (0015)')
  // 0016 : questions reçues sous le point, texte BRUT.
  const qs = carte.locator('.cqc-ligne').first().locator('.cqc-questions')
  verifier((await qs.count()) === 1 && (await qs.locator('.cqc-question').count()) === 2, '0016 : deux questions sous le point 4')
  verifier((await carte.locator('.cqc-ligne').nth(1).locator('.cqc-questions').count()) === 0, '0016 : point sans question : rien')
  verifier(norm(await qs.locator('.cqc-questions-note').innerText()) === 'Envoyées sans nom par vos élèves. Supprimez celles qui ne conviennent pas.', '0016 : mention « Envoyées sans nom par vos élèves… »')
  const brute = qs.locator('.cqc-question[data-question="q-brute"]')
  verifier((await brute.locator('.cqc-q-texte').innerText()) === QUESTION_BRUTE, `0016 : question affichée telle quelle (${await brute.locator('.cqc-q-texte').innerText()})`)
  verifier((await brute.locator('.cqc-q-texte b, .cqc-q-texte .katex').count()) === 0, '0016 : jamais interprétée (ni HTML, ni formule)')
  verifier(/jeu\. 26\/11 · passage : l’exemple résolu 2/.test(norm(await brute.locator('.cqc-q-meta').innerText())), `0016 : jour et passage (${norm(await brute.locator('.cqc-q-meta').innerText())})`)
  await ciblesOk(page, '.cqc-q-bouton', '0016 : boutons des questions')
  await qs.scrollIntoViewIfNeeded()
  await page.locator('.cqc').screenshot({ path: join(CAPTURES, `18-questions-carte-${combo}.png`) })
  // Supprimer : confirmation dans la carte, focus sur Annuler, Échap annule.
  await brute.locator('.cqc-q-bouton', { hasText: 'Supprimer' }).click()
  await page.waitForTimeout(200)
  verifier((await brute.locator('.cqc-q-confirmer').count()) === 1 && (await page.evaluate(() => document.activeElement?.textContent?.trim())) === 'Annuler', '0016 : confirmation dans la carte, focus sur « Annuler »')
  if (!sombre) await page.locator('.cqc').screenshot({ path: join(CAPTURES, `19-supprimer-question-${combo}.png`) })
  await page.keyboard.press('Escape')
  await page.waitForTimeout(200)
  verifier((await brute.locator('.cqc-q-confirmer').count()) === 0 && (await page.evaluate(() => document.activeElement?.textContent?.trim())) === 'Supprimer', '0016 : Échap annule, focus rendu à « Supprimer »')
  verifier(!(await journal(page)).some((j) => j.table === 'supprimer_question_pas_compris'), '0016 : rien supprimé après Échap')
  await brute.locator('.cqc-q-bouton', { hasText: 'Supprimer' }).click()
  await brute.locator('.cqc-q-bouton.danger').click()
  await page.waitForFunction(() => !document.querySelector('.cqc-question[data-question="q-brute"]'), null, { timeout: 5000 }).catch(() => {})
  const sup = (await journal(page)).filter((j) => j.table === 'supprimer_question_pas_compris')
  verifier(sup.length === 1 && sup[0].valeurs.p_id === 'q-brute', `0016 : suppression envoyée (${JSON.stringify(sup.map((x) => x.valeurs))})`)
  verifier((await page.locator('.cqc .cqc-question').count()) === 1 && /7\s*élèves/.test(await page.locator('.cqc .cqc-ligne').first().innerText()), '0016 : question retirée, le signalement reste compté (7 élèves)')
  const focusApres = await page.evaluate(() => document.activeElement?.className ?? '')
  verifier(/cqc-questions-titre/.test(focusApres), `0016 : focus sur le titre des questions après suppression (${focusApres})`)
  const lien = carte.locator('a', { hasText: 'Projeter le point 4' })
  verifier((await lien.count()) === 1 && /\/4e\/statistique-descriptive\/projeter\?etapes=position/.test((await lien.getAttribute('href')) ?? ''), '« Projeter le point 4 » (lien de projection)')
  await ciblesOk(page, '.cqc a', 'carte du professeur')
  await carte.scrollIntoViewIfNeeded()
  if (!sombre || !mobile) await page.locator('.cqc').screenshot({ path: join(CAPTURES, `09-ce-qui-coince-${combo}.png`) })
  await largeurOk(page, 'vue de la classe')

  await aller(page, `/carnet/classe/${C4C}/eleves`, '.pce-publier')
  const inter = page.locator('.pce-interrupteur', { hasText: 'Recevoir les « pas encore compris »' })
  const bouton = inter.locator('[role="switch"]')
  verifier((await bouton.getAttribute('aria-checked')) === 'true', 'Page des élèves : interrupteur « Recevoir les « pas encore compris » de cette classe » (activé)')
  await bouton.click()
  await page.waitForTimeout(800)
  const pageDb = (await page.evaluate(() => window.__MB_FAUX_DB__())).pages_classe.find((p) => p.classe_id === 'c0000000-0000-4000-8000-0000000004c0')
  verifier(pageDb?.recevoir_pas_compris === false, 'coupé : enregistré')
  if (!mobile && !sombre) await inter.screenshot({ path: join(CAPTURES, `10-interrupteur-${combo}.png`) })
  await aller(page, `/carnet/classe/${C4C}`, '.cqc')
  verifier(/Réception coupée/.test(await page.locator('.cqc').innerText()), 'option coupée : la carte le dit (signalements gardés)')
  // Les autres classes (option désactivée d'office, aucun signalement) : rien.
  await aller(page, '/carnet/classe/c0000000-0000-4000-8000-0000000005a0', '.carnet-vue-classe')
  verifier((await page.locator('.cqc').count()) === 0, 'classe sans l’option : pas de carte')
  verifier(erreurs.length === 0, `professeur ${combo} : 0 erreur console ${erreurs.slice(0, 3).join(' | ')}`)
  await ctx.close()

  if (!mobile && !sombre) {
    console.log('\n== Professeur sans 0014')
    const s = await contexte(browser, { options: { sans0014: true } })
    await aller(s.page, `/carnet/classe/${C4C}`, '.carnet-vue-classe')
    verifier((await s.page.locator('.cqc').count()) === 0, 'sans 0014 : pas de carte')
    await aller(s.page, `/carnet/classe/c0000000-0000-4000-8000-0000000006b0/eleves`, '.pce-publier')
    verifier((await s.page.locator('.pce-interrupteur', { hasText: 'pas encore compris' }).count()) === 0, 'sans 0014 : pas d’interrupteur')
    verifier((await s.page.locator('.pce-interrupteur').count()) === 5, 'sans 0014 : les cinq interrupteurs d’avant')
    verifier(s.erreurs.length === 0, `sans 0014 : 0 erreur console ${s.erreurs.slice(0, 3).join(' | ')}`)
    await s.ctx.close()

    console.log('\n== Professeur sans 0015')
    const t = await contexte(browser, { options: { sans0015: true } })
    await aller(t.page, `/carnet/classe/${C4C}`, '.cqc')
    const l0 = norm(await t.page.locator('.cqc .cqc-ligne').first().innerText())
    verifier(/point 4/.test(l0) && /7 élèves/.test(l0) && /4 un passage · 2 un mot · 1 avant/.test(l0), `sans 0015 : la carte reste comme avant (${l0})`)
    verifier((await t.page.locator('.cqc-passages').count()) === 0, 'sans 0015 : pas de détail par passage')
    const sel = (await journal(t.page)).filter((j) => j.op === 'select' && j.table === 'pas_compris_signalements')
    verifier(sel.length >= 1 && sel.every((j) => !/bloc/.test(j.cols)), 'sans 0015 : relu sans les colonnes du passage')
    verifier(t.erreurs.length === 0, `sans 0015 (professeur) : 0 erreur console ${t.erreurs.slice(0, 3).join(' | ')}`)
    await t.ctx.close()

    console.log('\n== Professeur sans 0016')
    const u = await contexte(browser, { options: { sans0016: true } })
    await aller(u.page, `/carnet/classe/${C4C}`, '.cqc')
    verifier((await u.page.locator('.cqc-questions').count()) === 0 && (await u.page.locator('.cqc-passages').count()) >= 1, 'sans 0016 : carte avec les passages, sans questions')
    const sel16 = (await journal(u.page)).filter((j) => j.op === 'select' && j.table === 'pas_compris_signalements')
    // (le faux client ne journalise que les lectures réussies : celle avec `question`, refusée 42703, n'y est pas)
    verifier(sel16.length >= 1 && sel16.every((j) => !/question/.test(j.cols) && /bloc_type/.test(j.cols)), 'sans 0016 : relu sans la colonne de la question (passage gardé)')
    verifier(u.erreurs.length === 0, `sans 0016 (professeur) : 0 erreur console ${u.erreurs.slice(0, 3).join(' | ')}`)
    await u.ctx.close()

    console.log('\n== Élève sans 0016')
    const w = await contexte(browser, { options: { sans0016: true }, eleve: true })
    await aller(w.page, `${CHAP}#position`, '.ge-clair')
    await w.page.locator('.ge-clair button', { hasText: 'Pas encore' }).click()
    await w.page.waitForSelector('dialog.pc-panneau[open]')
    await choisir(w.page, 'Montre-moi ce que tu n’as pas compris')
    await dialogue(w.page).locator('.pc-passage-bouton[data-passage="10:exempleLibre"]').click()
    await dialogue(w.page).locator('.pc-non').click()
    await dialogue(w.page).locator('textarea.pc-question').fill('Ma question')
    await dialogue(w.page).locator('.pc-joindre input').check()
    await dialogue(w.page).locator('.pc-prevenir-bouton').click()
    await w.page.waitForSelector('.pc-prevenir-fait', { timeout: 5000 })
    const j16 = (await journal(w.page)).filter((x) => x.table === 'signaler_pas_compris')
    verifier(j16.length === 2 && j16[0].op === 'rpc-refuse' && 'p_question' in j16[0].valeurs && j16[1].op === 'rpc' && JSON.stringify(Object.keys(j16[1].valeurs).sort()) === JSON.stringify(['p_bloc', 'p_bloc_type', 'p_chapitre', 'p_code', 'p_reponse', 'p_section']), `sans 0016 : renvoyé sans la question, passage gardé (${j16.map((x) => x.op).join(', ')})`)
    const fait = norm(await dialogue(w.page).locator('.pc-prevenir-fait').innerText())
    verifier(/C’est envoyé, sans ton nom\./.test(fait) && /Ta question n’a pas pu partir : montre-la à ton professeur en classe\./.test(fait), `sans 0016 : envoyé, l’élève sait que la question n’est pas partie (${fait})`)
    await capture(w.page, '20-sans-0016-eleve-ordinateur-clair')
    verifier(w.erreurs.length === 0, `sans 0016 (élève) : 0 erreur console ${w.erreurs.slice(0, 3).join(' | ')}`)
    await w.ctx.close()

    console.log('\n== Élève sans 0015')
    const e = await contexte(browser, { options: { sans0015: true }, eleve: true })
    await aller(e.page, `${CHAP}#position`, '.ge-clair')
    await e.page.locator('.ge-clair button', { hasText: 'Pas encore' }).click()
    await e.page.waitForSelector('dialog.pc-panneau[open]')
    await choisir(e.page, 'Montre-moi ce que tu n’as pas compris')
    await dialogue(e.page).locator('.pc-passage-bouton[data-passage="10:exempleLibre"]').click()
    await dialogue(e.page).locator('.pc-non').click()
    await dialogue(e.page).locator('.pc-prevenir-bouton').click()
    await e.page.waitForSelector('.pc-prevenir-fait', { timeout: 5000 })
    const j = (await journal(e.page)).filter((x) => x.table === 'signaler_pas_compris')
    verifier(j.length === 2 && j[0].op === 'rpc-refuse' && j[1].op === 'rpc' && JSON.stringify(Object.keys(j[1].valeurs).sort()) === JSON.stringify(['p_chapitre', 'p_code', 'p_reponse', 'p_section']), `sans 0015 : renvoyé sans le passage par l’ancienne fonction (${j.map((x) => x.op).join(', ')})`)
    verifier(/C’est envoyé, sans ton nom\./.test(await dialogue(e.page).locator('.pc-prevenir-fait').innerText()), 'sans 0015 : « C’est envoyé, sans ton nom. »')
    verifier(e.erreurs.length === 0, `sans 0015 (élève) : 0 erreur console ${e.erreurs.slice(0, 3).join(' | ')}`)
    await e.ctx.close()
  }
}

/* ------------------------------------------------------------------------------------------ lancement */

await mkdir(CAPTURES, { recursive: true })
const serveur = await demarrerServeur(BUILD, PORT)
const browser = await navigateur()
try {
  for (const mobile of [true, false])
    for (const sombre of [false, true]) {
      await parcoursEleve(browser, { mobile, sombre })
      await parcoursProfesseur(browser, { mobile, sombre })
    }
} finally {
  await browser.close()
  serveur.close()
}
console.log(`\n${ok} vérifications réussies, ${echecs.length} échec(s).`)
if (echecs.length) process.exit(1)
