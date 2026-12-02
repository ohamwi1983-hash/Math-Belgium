/*
 * Vérification Playwright de l'onglet « Corrections du cours » de l'administration (mode correction, 0018).
 * NON importé par l'application. Usage :
 *   NODE_ENV=development npx vite build --mode test --outDir <build>
 *   node scripts/verif-corrections/verif-admin.mjs <build> [dossier des captures]
 * Faux client : `scripts/verif-espace/faux-supabase.js` (profil administrateur) ; données : `donnees-admin.ts`
 * (heure figée au mardi 08/12/2026, 10 h, Bruxelles).
 */
import { createRequire } from 'node:module'
import { mkdir } from 'node:fs/promises'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { dirname, join } from 'node:path'
import { tmpdir } from 'node:os'
import { build } from 'esbuild'
import { demarrerServeur } from '../verif-espace/serveur.mjs'
import { donnees as donneesEspace } from '../verif-espace/donnees.mjs'

// Playwright installé avec ses navigateurs (celui du projet peut ne pas avoir les siens).
const { chromium, devices } = createRequire('/opt/node22/lib/node_modules/')('playwright')

const ICI = dirname(fileURLToPath(import.meta.url))
const BUILD = process.argv[2]
const CAPTURES = process.argv[3] || join(ICI, 'captures')
const PORT = 5431
const BASE = `http://localhost:${PORT}`
if (!BUILD) {
  console.error('Usage : node scripts/verif-corrections/verif-admin.mjs <build> [captures]')
  process.exit(1)
}

// Données fictives + valeurs attendues, calculées sur le chapitre du code (esbuild → module temporaire).
const AIDE = join(tmpdir(), 'verif-admin-corrections-aide.mjs')
await build({
  stdin: {
    contents: `
      export * from './donnees-admin'
      import { versionsFictives, MAINTENANT } from './donnees-admin'
      import { texteListePourAssistant, empreinteTexte } from '../../src/lib/correctionsCours'
      import { lignesCorrections, lignesPourAssistant } from '../../src/lib/correctionsCoursListe'
      export { empreinteTexte }
      export const TEXTE_COPIE = texteListePourAssistant(lignesPourAssistant(lignesCorrections(versionsFictives(), { maintenant: Date.parse(MAINTENANT) })))
    `,
    resolveDir: ICI,
    loader: 'ts',
  },
  bundle: true,
  platform: 'node',
  format: 'esm',
  outfile: AIDE,
  loader: { '.css': 'empty' },
  logLevel: 'error',
})
const D = await import(pathToFileURL(AIDE).href)
const { ATTENDU, IDS, MAINTENANT, POS_CODE, POS_FUSION, C_POS, C_BOITE, TEXTE_COPIE, UID_ADMIN, empreinteTexte, versionsFictives } = D

let ok = 0
const echecs = []
function verifier(cond, quoi) {
  if (cond) ok++
  else {
    echecs.push(quoi)
    console.log(`  ✗ ${quoi}`)
  }
}

function donnees({ admin = true, corrections = versionsFictives() } = {}) {
  const d = donneesEspace()
  d.tables.profils = d.tables.profils.map((p) => ({ ...p, est_admin: admin }))
  d.tables.corrections_cours = corrections
  return d
}

// Les RPC de l'onglet Professeurs / Codes (absentes du faux client commun) : listes minimales.
const RPC_ADMIN = `(() => {
  const c = window.__MB_FAUX_SUPABASE__
  if (!c) return
  const rpc = c.rpc
  c.rpc = (nom, args) => {
    if (nom === 'admin_lister_professeurs') return Promise.resolve({ data: [{ id: '${UID_ADMIN}', nom_affiche: 'M. Essai', email: 'prof.essai@exemple.be', est_admin: true, actif: true, inscrit_le: '2026-09-01T08:00:00Z', derniere_connexion: '2026-12-08T08:00:00Z', nombre_plans: 3, nombre_ecoles: 1 }], error: null })
    if (nom === 'admin_lister_invitations') return Promise.resolve({ data: [], error: null })
    return rpc(nom, args)
  }
})()`

const COPIE_REFUSEE = `(() => {
  Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.reject(new Error('refus')), readText: () => Promise.resolve('') }, configurable: true })
  document.execCommand = () => false
})()`

async function contexte(browser, { mobile = false, sombre = false, options = {}, admin = true, corrections, copieRefusee = false } = {}) {
  const ctx = await browser.newContext({
    ...(mobile ? { ...devices['iPhone 13'], defaultBrowserType: undefined } : { viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2 }),
    colorScheme: sombre ? 'dark' : 'light',
    locale: 'fr-BE',
    timezoneId: 'Europe/Brussels',
    permissions: ['clipboard-read', 'clipboard-write'],
  })
  await ctx.addInitScript(`window.__MB_DONNEES__ = ${JSON.stringify(donnees({ admin, corrections }))}; window.__MB_OPTIONS__ = ${JSON.stringify(options)};`)
  await ctx.addInitScript({ path: join(ICI, '../verif-espace/faux-supabase.js') })
  await ctx.addInitScript(RPC_ADMIN)
  if (copieRefusee) await ctx.addInitScript(COPIE_REFUSEE)
  const page = await ctx.newPage()
  await page.clock.setFixedTime(new Date(MAINTENANT))
  const erreurs = []
  page.on('console', (m) => {
    if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) erreurs.push(m.text())
  })
  page.on('pageerror', (e) => erreurs.push(String(e)))
  return { ctx, page, erreurs }
}

async function aller(page, chemin, attendre) {
  await page.goto(`${BASE}${chemin}`, { waitUntil: 'domcontentloaded' })
  if (attendre) await page.waitForSelector(attendre, { timeout: 25000 })
  await page.waitForTimeout(500)
}

const db = (page) => page.evaluate(() => window.__MB_FAUX_DB__())
const presse = (page) => page.evaluate(() => navigator.clipboard.readText())
async function largeurOk(page, quoi) {
  const r = await page.evaluate(() => ({ s: document.documentElement.scrollWidth, w: window.innerWidth }))
  verifier(r.s <= r.w, `${quoi} : scrollWidth ${r.s} = largeur ${r.w}`)
}
async function capture(page, nom, el) {
  await page.waitForTimeout(300)
  if (el) await page.locator(el).first().screenshot({ path: join(CAPTURES, `${nom}.png`) })
  else await page.screenshot({ path: join(CAPTURES, `${nom}.png`) })
}
const lignesVisibles = (page) => page.locator('.adco-liste .adco-ligne')
const etatsVisibles = (page) => page.evaluate(() => Object.fromEntries([...document.querySelectorAll('.adco-liste .adco-ligne')].map((l) => [l.dataset.correction, l.dataset.etat])))
const compter = (etats) => Object.values(etats).reduce((m, e) => ((m[e] = (m[e] ?? 0) + 1), m), {})
const ligne = (page, idv) => page.locator(`.adco-ligne[data-correction="${idv}"]`)
async function puces(page) {
  return Object.fromEntries((await page.locator('.adco-barre .admin-puce').allInnerTexts()).map((t) => {
    const m = /^(.*?)\s*(\d+)$/s.exec(t.trim())
    return [m[1].trim(), Number(m[2])]
  }))
}
async function attendreRechargement(page) {
  await page.waitForFunction(() => document.querySelector('.adco .admin-message'), null, { timeout: 10000 })
  await page.waitForTimeout(300)
}
async function cibles44(page, quoi) {
  const petites = await page.evaluate(() => {
    const r = []
    for (const el of document.querySelectorAll('.adco button, .adco a, .adco select, .adco summary, [role="tablist"] button')) {
      const b = el.getBoundingClientRect()
      if (b.width === 0 || b.height === 0) continue
      if (b.height < 44 || b.width < 44) r.push(`${el.tagName} « ${(el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 30)} » ${Math.round(b.width)}×${Math.round(b.height)}`)
    }
    return r
  })
  verifier(petites.length === 0, `${quoi} : cibles ≥ 44 px (${petites.slice(0, 4).join(' ; ')})`)
}

/* ------------------------------------------------------------------------------------------ parcours */

async function parcoursOrdinateur(browser, sombre) {
  const nom = `ordinateur-${sombre ? 'sombre' : 'clair'}`
  console.log(`\n== ${nom}`)
  const { ctx, page, erreurs } = await contexte(browser, { sombre })
  await aller(page, '/admin?onglet=corrections', '.adco-liste .adco-ligne')

  // Onglet, bandeau, compteurs
  verifier((await page.locator('[role="tab"][aria-selected="true"]').innerText()).startsWith('Corrections du cours'), 'onglet « Corrections du cours » choisi')
  verifier((await page.locator('[role="tab"][aria-selected="true"] .admin-onglet-compte').innerText()) === String(ATTENDU.toutes), `compteur de l’onglet = ${ATTENDU.toutes}`)
  verifier((await page.locator('.admin-bandeau h1').innerText()) === 'Corrections du cours', 'bandeau : « Corrections du cours »')
  const pastilles = (await page.locator('.admin-bandeau-pastille').allInnerTexts()).map((t) => t.trim())
  verifier(pastilles.join(' | ') === `${ATTENDU.enLigne} en ligne | ${ATTENDU.misesDeCote} mises de côté | ${ATTENDU.aArchiver} à archiver`, `pastilles du bandeau (${pastilles.join(' | ')})`)
  const etats = await etatsVisibles(page)
  const n = compter(etats)
  verifier(Object.keys(etats).length === ATTENDU.toutes, `${ATTENDU.toutes} lignes visibles (${Object.keys(etats).length})`)
  verifier(n['en-ligne'] === ATTENDU.enLigne && n['mise-de-cote'] === ATTENDU.misesDeCote && n['a-archiver'] === ATTENDU.aArchiver && n.retiree === ATTENDU.retirees, `états : ${JSON.stringify(n)}`)
  for (const [idv, e] of Object.entries(ATTENDU.etats)) if (e !== 'archivee') verifier(etats[idv] === e, `état de ${idv} : ${etats[idv]} (attendu ${e})`)
  verifier(!etats[IDS.archivee] && !etats[IDS.moyAncienne], 'archivée et ancienne version absentes de la liste')
  const p = await puces(page)
  verifier(p.Toutes === ATTENDU.toutes && p['En ligne'] === ATTENDU.enLigne && p['Mises de côté'] === ATTENDU.misesDeCote && p['À archiver'] === ATTENDU.aArchiver, `puces ${JSON.stringify(p)}`)

  // Groupes, lieux
  const titres = await page.locator('.adco-liste .adco-groupe-tete h3').allInnerTexts()
  verifier(titres.join(' | ') === '4e · La fonction du second degré | 4e · Statistique descriptive à une variable | 6e (6h) · Les coniques', `groupes (${titres.join(' | ')})`)
  verifier((await ligne(page, IDS.moy).locator('.adco-ou strong').innerText()) === 'Point 3 · paragraphe 1', 'lieu : « Point 3 · paragraphe 1 »')
  verifier((await ligne(page, IDS.ajout).locator('.adco-ou').innerText()).includes('Point 3 · ajout'), 'lieu : ajout')
  verifier((await ligne(page, IDS.masque).locator('.adco-change').innerText()).includes('bloc masqué pour les élèves'), 'masquage : « bloc masqué pour les élèves »')
  verifier((await ligne(page, IDS.deplacee).innerText()).includes('texte retrouvé ailleurs dans le point'), 'déplacée signalée')
  verifier((await ligne(page, IDS.retiree).innerText()).includes('retour au texte d’origine'), 'retirée : retour au texte d’origine')
  verifier((await ligne(page, IDS.moy).locator('ins').innerText()).includes('Pour la calculer'), 'avant / après : ajout surligné')
  verifier((await ligne(page, IDS.moy).locator('.adco-quand').innerText()).includes('01/12 · 14 h 32'), 'date « 01/12 · 14 h 32 »')
  verifier((await ligne(page, IDS.moy).locator('.adco-voir').getAttribute('href')) === '/4e/statistique-descriptive#moyenne', 'lien « Voir » vers le point')
  // KaTeX
  verifier((await ligne(page, IDS.essentiel).locator('.katex').count()) > 0 && (await ligne(page, IDS.carte).locator('.katex').count()) > 0, 'formules rendues en KaTeX (essentiel, carte)')
  verifier((await page.locator('.adco .katex-error').count()) === 0, '0 .katex-error')

  // Rappel + copie
  const integrer = await page.locator('.adco-integrer').innerText()
  verifier((await page.locator('.adco-integrer.rappel').count()) === 1, 'rappel « Intègre mes corrections » affiché')
  verifier(integrer.includes(`${ATTENDU.enLigne} corrections à intégrer dans le code du site`), 'titre « 12 corrections à intégrer dans le code du site »')
  verifier(integrer.includes('plus de 10 corrections attendent') && integrer.includes('la plus ancienne attend depuis le 20/10 (plus d’un mois)'), 'rappel : plus de 10, et plus d’un mois')
  verifier((await page.locator('pre.adco-apercu').textContent()) === TEXTE_COPIE, 'aperçu de la liste = texte copié')
  if (!sombre) await capture(page, `01-rappel-${nom}`, '.adco-integration')
  await page.locator('button', { hasText: 'Copier la liste pour l’assistant' }).click()
  await page.waitForTimeout(300)
  verifier((await presse(page)) === TEXTE_COPIE, 'presse-papiers relu : texte exact')
  verifier(TEXTE_COPIE.startsWith(`Intègre mes corrections (${ATTENDU.enLigne})`) && TEXTE_COPIE.includes('s:frequences/blocks/1/text') && !TEXTE_COPIE.includes('Première idée'), 'liste : 12 corrections, cible réelle, version en vigueur')
  verifier((await page.locator('.adco-copie[role="status"]').innerText()).includes('Liste copiée (12 corrections)'), 'message « Liste copiée »')

  // Filtres
  for (const [libelle, attendu] of [['En ligne', 'en-ligne'], ['Mises de côté', 'mise-de-cote'], ['À archiver', 'a-archiver']]) {
    await page.locator('.adco-barre .admin-puce', { hasText: libelle }).click()
    const e = await etatsVisibles(page)
    verifier(Object.values(e).length > 0 && Object.values(e).every((x) => x === attendu) && Object.values(e).length === p[libelle], `filtre « ${libelle} » : ${Object.values(e).length} lignes ${attendu}`)
  }
  await page.locator('.adco-barre .admin-puce', { hasText: 'Toutes' }).click()
  await page.locator('.adco-chapitre select').selectOption('4e/fonction-second-degre')
  await page.waitForTimeout(200)
  verifier(page.url().includes('chapitre=4e%2Ffonction-second-degre') || page.url().includes('chapitre=4e/fonction-second-degre'), '?chapitre= dans l’adresse')
  verifier((await lignesVisibles(page).count()) === 2, 'filtre de chapitre : 2 lignes')
  await page.locator('.adco-chapitre select').selectOption('')
  await page.waitForTimeout(200)
  { const nb = await lignesVisibles(page).count(); verifier(nb === ATTENDU.toutes, `tous les chapitres de nouveau (${nb}, ${page.url()})`) }

  // Historique
  await ligne(page, IDS.moy).locator('.adco-historique').click()
  const hist = await ligne(page, IDS.moy).locator('.adco-historique-liste').innerText()
  verifier(/2 versions/i.test(hist) && hist.includes('Première idée') && hist.includes('en vigueur'), `historique : 2 versions (${hist.slice(0, 200)})`)
  await ligne(page, IDS.moy).locator('.adco-historique').click()

  if (!sombre) {
    await page.evaluate(() => window.scrollTo(0, 0))
    await capture(page, `02-liste-${nom}`)
    await page.screenshot({ path: join(CAPTURES, `02b-liste-complete-${nom}.png`), fullPage: true })
  }

  // Mise de côté : réappliquer sur le nouveau texte
  await ligne(page, IDS.cote).locator('.adco-revoir').click()
  const cote = ligne(page, IDS.cote).locator('.adco-cote')
  verifier((await cote.locator('.adco-colonne').count()) === 3, 'mise de côté : trois colonnes')
  const prop = await cote.locator('.adco-proposition').innerText()
  verifier(prop.includes('On ne calcule pas avec les valeurs elles-mêmes') && prop.includes('La médiane coupe la série') && !prop.includes('partage'), 'proposition : nouveau texte + votre phrase')
  verifier((await cote.locator('.katex-error').count()) === 0, 'mise de côté : 0 .katex-error')
  if (!sombre) await capture(page, `03-mise-de-cote-${nom}`, `.adco-ligne[data-correction="${IDS.cote}"]`)
  await cote.locator('.adco-reappliquer').click()
  const champ = cote.locator('textarea.adco-champ')
  verifier(await champ.evaluate((el) => el === document.activeElement), 'éditeur : focus dans le champ')
  verifier((await champ.inputValue()) === POS_FUSION, 'éditeur prérempli avec la proposition')
  await page.keyboard.press('Escape')
  verifier((await cote.locator('textarea').count()) === 0, 'Échap : éditeur fermé')
  verifier(await cote.locator('.adco-reappliquer').evaluate((el) => el === document.activeElement), 'Échap : focus rendu au bouton')
  await cote.locator('.adco-reappliquer').click()
  await cote.locator('button', { hasText: 'Enregistrer et réappliquer' }).click()
  await attendreRechargement(page)
  let base = await db(page)
  const nouvelle = base.corrections_cours.filter((c) => c.cible === C_POS && c.niveau === '4e').sort((a, b) => (a.cree_le < b.cree_le ? 1 : -1))[0]
  verifier(nouvelle && nouvelle.id !== IDS.cote, 'réappliquer : nouvelle version en base')
  verifier(nouvelle?.empreinte === empreinteTexte(POS_CODE) && nouvelle?.origine === POS_CODE && nouvelle?.valeur === POS_FUSION && nouvelle?.nature === 'texte', 'réappliquer : empreinte et origine du texte ACTUEL du code, valeur = proposition')
  verifier(nouvelle?.auteur === UID_ADMIN, 'réappliquer : auteur = administrateur')
  verifier((await ligne(page, nouvelle?.id).getAttribute('data-etat')) === 'en-ligne', 'réappliquée : la ligne passe « en ligne »')
  verifier((await page.locator('.adco .admin-message[role="status"]').innerText()).includes('réappliquée'), 'message de réussite')

  // Garder le nouveau texte du code
  await ligne(page, IDS.cote2).locator('.adco-revoir').click()
  const cote2 = ligne(page, IDS.cote2).locator('.adco-cote')
  await cote2.locator('button', { hasText: 'Garder le nouveau texte du code' }).click()
  verifier(await cote2.locator('.adco-confirmation .adco-annuler').evaluate((el) => el === document.activeElement), 'confirmation dans la page : focus sur Annuler')
  await page.keyboard.press('Escape')
  verifier((await cote2.locator('.adco-confirmation').count()) === 0, 'Échap : confirmation annulée')
  verifier(await cote2.locator('button', { hasText: 'Garder le nouveau texte du code' }).evaluate((el) => el === document.activeElement), 'Échap : focus rendu')
  await cote2.locator('button', { hasText: 'Garder le nouveau texte du code' }).click()
  await cote2.locator('.adco-confirmer').click()
  await attendreRechargement(page)
  base = await db(page)
  const garde = base.corrections_cours.filter((c) => c.cible === C_BOITE).sort((a, b) => (a.cree_le < b.cree_le ? 1 : -1))[0]
  verifier(garde && garde.id !== IDS.cote2 && garde.valeur === null, 'garder le nouveau : version valeur NULL sur l’ancienne cible')
  verifier((await ligne(page, garde?.id).getAttribute('data-etat')) === 'retiree', 'garder le nouveau : ligne « retirée »')

  // Ajout mis de côté : abandonner
  await ligne(page, IDS.coteAjout).locator('.adco-revoir').click()
  const coteAj = ligne(page, IDS.coteAjout).locator('.adco-cote')
  verifier((await coteAj.innerText()).includes('Le bloc où vous aviez ajouté un paragraphe a changé ou n’existe plus'), 'ajout mis de côté : explication')
  await coteAj.locator('button', { hasText: 'Abandonner cet ajout' }).click()
  await coteAj.locator('.adco-confirmer').click()
  await attendreRechargement(page)
  base = await db(page)
  verifier(base.corrections_cours.some((c) => c.cible === 's:histogramme/blocks/apres/3/1' && c.valeur === null), 'abandonner l’ajout : valeur NULL')

  const p2 = await puces(page)
  verifier(p2['En ligne'] === ATTENDU.enLigne + 1 && p2['Mises de côté'] === ATTENDU.misesDeCote - 3, `après les actions : ${JSON.stringify(p2)}`)

  // Marquer comme intégrées (toutes d'un coup)
  await page.locator('.adco-archiver-tout button').click()
  await attendreRechargement(page)
  base = await db(page)
  verifier([IDS.integree, IDS.integree2].every((x) => base.corrections_cours.find((c) => c.id === x)?.etat === 'integree'), 'marquer les 2 comme intégrées : etat « integree » en base')
  verifier(base.corrections_cours.filter((c) => c.etat === 'integree').length === 3, 'seules ces deux-là (+ l’archivée) sont intégrées')
  verifier((await page.locator('.adco-liste .adco-ligne[data-etat="a-archiver"]').count()) === 0, 'plus rien « à archiver »')
  await page.locator('.adco-archives-bouton').click()
  verifier((await page.locator('.adco-archives-bouton').innerText()).includes('Archivées (3)') && (await page.locator('.adco-archives .adco-ligne').count()) === 3, 'Archivées (3) dépliées')

  // Onglets au clavier
  await page.locator('[role="tab"][aria-selected="true"]').focus()
  await page.keyboard.press('ArrowRight')
  await page.waitForTimeout(200)
  verifier((await page.evaluate(() => document.activeElement?.textContent)).startsWith('Professeurs') && !page.url().includes('onglet='), 'flèche droite : Professeurs (boucle)')
  const pastillesProfs = (await page.locator('.admin-bandeau-pastille').allInnerTexts()).join(' | ')
  verifier(pastillesProfs.includes('13 corrections à intégrer') && pastillesProfs.includes('1 correction mise de côté'), `bandeau des autres onglets : pastilles des corrections (${pastillesProfs})`)
  await page.keyboard.press('ArrowLeft')
  await page.waitForTimeout(200)
  verifier(page.url().includes('onglet=corrections') && (await page.evaluate(() => document.activeElement?.textContent)).startsWith('Corrections'), 'flèche gauche : Corrections du cours')
  await page.keyboard.press('Home')
  await page.waitForTimeout(150)
  verifier((await page.evaluate(() => document.activeElement?.textContent)).startsWith('Professeurs'), 'Début : Professeurs')
  await page.keyboard.press('End')
  await page.waitForTimeout(150)
  verifier((await page.evaluate(() => document.activeElement?.textContent)).startsWith('Corrections') && (await page.locator('[role="tabpanel"]').getAttribute('id'))?.endsWith('panneau-corrections'), 'Fin : Corrections du cours')
  await page.keyboard.press('ArrowLeft')
  await page.waitForTimeout(150)
  verifier(page.url().includes('onglet=codes'), 'flèche gauche : Codes d’invitation')

  await largeurOk(page, nom)
  verifier(erreurs.length === 0, `${nom} : 0 erreur console (${erreurs.slice(0, 2).join(' / ')})`)
  await ctx.close()
}

async function parcoursSombreEtRepli(browser) {
  console.log('\n== ordinateur-sombre (copie refusée)')
  const { ctx, page, erreurs } = await contexte(browser, { sombre: true, copieRefusee: true })
  await aller(page, '/admin?onglet=corrections', '.adco-liste .adco-ligne')
  verifier((await page.locator('.adco .katex-error').count()) === 0, 'sombre : 0 .katex-error')
  await page.locator('button', { hasText: 'Copier la liste pour l’assistant' }).click()
  const repli = page.locator('.adco-copie textarea')
  await repli.waitFor({ timeout: 3000 })
  verifier((await repli.inputValue()) === TEXTE_COPIE, 'copie refusée : texte à copier à la main (exact)')
  verifier(await repli.evaluate((el) => el === document.activeElement && el.selectionEnd - el.selectionStart === el.value.length), 'repli : texte sélectionné, focus dedans')
  await page.evaluate(() => window.scrollTo(0, 0))
  await capture(page, '04-liste-ordinateur-sombre')
  await ligne(page, IDS.cote).locator('.adco-revoir').click()
  await capture(page, '05-mise-de-cote-ordinateur-sombre', `.adco-ligne[data-correction="${IDS.cote}"]`)
  await largeurOk(page, 'ordinateur sombre')
  verifier(erreurs.length === 0, `ordinateur sombre : 0 erreur console (${erreurs.slice(0, 2).join(' / ')})`)
  await ctx.close()
}

async function parcoursTelephone(browser, sombre) {
  const nom = `telephone-${sombre ? 'sombre' : 'clair'}`
  console.log(`\n== ${nom}`)
  const { ctx, page, erreurs } = await contexte(browser, { mobile: true, sombre })
  await aller(page, '/admin?onglet=corrections', '.adco-liste .adco-ligne')
  const etats = await etatsVisibles(page)
  verifier(Object.keys(etats).length === ATTENDU.toutes, `${nom} : ${ATTENDU.toutes} cartes`)
  verifier((await page.locator('.adco-entetes').count()) === 0, `${nom} : pas d’en-têtes de tableau (cartes)`)
  const largeurs = await page.evaluate(() => {
    const l = document.querySelector('.adco-ligne .adco-rangee')
    const ou = l.querySelector('.adco-ou').getBoundingClientRect()
    const ch = l.querySelector('.adco-change').getBoundingClientRect()
    return { ouHaut: ou.top, chHaut: ch.top, chLarge: ch.width, rang: l.getBoundingClientRect().width }
  })
  verifier(largeurs.chHaut > largeurs.ouHaut && largeurs.chLarge > largeurs.rang * 0.8, `${nom} : carte empilée (où, puis ce qui a changé sur toute la largeur)`)
  verifier((await page.locator('.adco .katex-error').count()) === 0, `${nom} : 0 .katex-error`)
  await cibles44(page, nom)
  await largeurOk(page, nom)
  if (!sombre) {
    await page.evaluate(() => window.scrollTo(0, 0))
    await capture(page, `06-${nom}-haut`)
    await page.locator('.adco-groupe').nth(1).scrollIntoViewIfNeeded()
    await capture(page, `07-${nom}-cartes`)
    // Marquer UNE correction comme intégrée (bouton de la carte)
    await ligne(page, IDS.integree).locator('.adco-archiver').click()
    await attendreRechargement(page)
    const base = await db(page)
    verifier(base.corrections_cours.find((c) => c.id === IDS.integree)?.etat === 'integree' && base.corrections_cours.find((c) => c.id === IDS.integree2)?.etat === 'active', 'téléphone : une seule marquée comme intégrée')
    await ligne(page, IDS.cote).locator('.adco-revoir').click()
    await ligne(page, IDS.cote).locator('.adco-cote').scrollIntoViewIfNeeded()
    await cibles44(page, `${nom} (mise de côté dépliée)`)
    await largeurOk(page, `${nom} (mise de côté dépliée)`)
    await capture(page, `08-${nom}-mise-de-cote`, `.adco-ligne[data-correction="${IDS.cote}"]`)
  }
  verifier(erreurs.length === 0, `${nom} : 0 erreur console (${erreurs.slice(0, 2).join(' / ')})`)
  await ctx.close()
}

async function casParticuliers(browser) {
  console.log('\n== cas particuliers')
  {
    const { ctx, page, erreurs } = await contexte(browser, { options: { sans0018: true } })
    await aller(page, '/admin?onglet=corrections', '.adco-absente')
    const t = await page.locator('.adco-absente').innerText()
    verifier(t.includes('collez le fichier 0018_corrections_cours.sql dans Supabase'), '0018 absente : message à la place de la liste')
    verifier((await page.locator('.adco-ligne').count()) === 0 && (await page.locator('[role="tab"][aria-selected="true"] .admin-onglet-compte').count()) === 0, '0018 absente : aucune ligne, pas de compteur')
    await page.locator('[role="tab"]', { hasText: 'Professeurs' }).click()
    await page.waitForTimeout(300)
    verifier((await page.locator('[role="tabpanel"]').getAttribute('id'))?.endsWith('panneau-professeurs'), '0018 absente : les autres onglets marchent')
    verifier(erreurs.length === 0, `0018 absente : 0 erreur console (${erreurs.slice(0, 2).join(' / ')})`)
    await ctx.close()
  }
  {
    const { ctx, page, erreurs } = await contexte(browser, { corrections: [] })
    await aller(page, '/admin?onglet=corrections', '.adco-vide')
    verifier((await page.locator('.adco-vide').innerText()) === 'Aucune correction pour l’instant : ouvrez un chapitre, puis « Corriger ce texte ».', 'liste vide : état vide clair')
    verifier(erreurs.length === 0, 'liste vide : 0 erreur console')
    await ctx.close()
  }
  {
    const { ctx, page, erreurs } = await contexte(browser, { admin: false })
    await aller(page, '/admin?onglet=corrections')
    await page.waitForTimeout(1500)
    verifier((await page.locator('body').innerText()).includes('Page réservée à l\'administrateur du site.'), 'non-admin : page refusée')
    verifier((await page.locator('.adco, [role="tablist"]').count()) === 0, 'non-admin : ni onglet ni liste')
    const journal = await page.evaluate(() => (window.__MB_JOURNAL__ || []).filter((j) => j.table === 'corrections_cours'))
    verifier(journal.length === 0, 'non-admin : aucune écriture')
    verifier(erreurs.length === 0, 'non-admin : 0 erreur console')
    await ctx.close()
  }
}

await mkdir(CAPTURES, { recursive: true })
const serveur = await demarrerServeur(BUILD, PORT)
const browser = await chromium.launch()
try {
  await parcoursOrdinateur(browser, false)
  await parcoursOrdinateur(browser, true)
  await parcoursSombreEtRepli(browser)
  await parcoursTelephone(browser, false)
  await parcoursTelephone(browser, true)
  await casParticuliers(browser)
} finally {
  await browser.close()
  serveur.close()
}
console.log(`\n${ok} vérifications réussies, ${echecs.length} échec(s)`)
if (echecs.length) process.exit(1)
