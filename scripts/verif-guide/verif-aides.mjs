/*
 * Vérification Playwright des aides contextuelles (chantier « Guide et aides », lot G2, 12/12/2026) : bouton « ? » côté
 * élève et côté professeur (deux phrases + « En savoir plus » vers la fiche du contrat), visite guidée du tableau de
 * bord (5 bulles, première arrivée, « ? », `?visite=espace`), carte « Nouveautés », entrée « Guide et aide » du menu,
 * lien « Guide » de l'accueil. NON importé par l'application. Usage :
 *   npm run build && npx vite preview --port 5592 --strictPort          (build de PRODUCTION : pages élève)
 *   NODE_ENV=development VITE_SUPABASE_URL=https://faux.supabase.co VITE_SUPABASE_ANON_KEY=sb_publishable_faux_cle_de_test_1234 \
 *     npx vite build --mode test --outDir <build de test>                (pages professeur, faux client)
 *   node scripts/verif-guide/verif-aides.mjs <build de test> [dossier des captures]
 * Téléphone (iPhone 13) et ordinateur 1 280 × 800, thème sombre une fois ; 0 erreur console, aucune page plus large que
 * l'écran. Faux client et données : `scripts/verif-espace/` (heure figée au vendredi 27/11/2026 10 h).
 */
import { chromium, devices } from 'playwright'
import { mkdir } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { demarrerServeur } from '../verif-espace/serveur.mjs'
import { C5A, MAINTENANT, donnees } from '../verif-espace/donnees.mjs'

const ICI = dirname(fileURLToPath(import.meta.url))
const BUILD_TEST = process.argv[2]
const CAPTURES = process.argv[3] || join(ICI, 'captures')
const PROD = 'http://localhost:5592'
const PORT_TEST = 5594
const TEST = `http://localhost:${PORT_TEST}`
if (!BUILD_TEST) {
  console.error('Usage : node scripts/verif-guide/verif-aides.mjs <build de test> [captures]')
  process.exit(1)
}
await mkdir(CAPTURES, { recursive: true })

let ok = 0
const echecs = []
function verifier(cond, quoi) {
  if (cond) ok++
  else {
    echecs.push(quoi)
    console.log(`  ✗ ${quoi}`)
  }
}

async function navigateur() {
  try {
    return await chromium.launch()
  } catch {
    const { default: c } = await import('@sparticuz/chromium')
    return chromium.launch({ executablePath: await c.executablePath(), args: c.args.filter((a) => a !== '--single-process'), headless: true })
  }
}

const IGNORE = /favicon|ERR_INVALID_URL|Failed to load resource|ERR_CONNECTION_REFUSED|net::ERR/
async function contexte(browser, { mobile = false, sombre = false, faux = false } = {}) {
  const ctx = await browser.newContext({
    ...(mobile ? { ...devices['iPhone 13'], defaultBrowserType: undefined } : { viewport: { width: 1280, height: 800 } }),
    deviceScaleFactor: 2,
    colorScheme: sombre ? 'dark' : 'light',
    locale: 'fr-BE',
    timezoneId: 'Europe/Brussels',
  })
  if (faux) {
    await ctx.addInitScript(`window.__MB_DONNEES__ = ${JSON.stringify(donnees())}; window.__MB_OPTIONS__ = {};`)
    await ctx.addInitScript({ path: join(ICI, '../verif-espace/faux-supabase.js') })
  }
  const page = await ctx.newPage()
  if (faux) await page.clock.setFixedTime(new Date(MAINTENANT))
  const erreurs = []
  page.on('console', (m) => {
    if (m.type() === 'error' && !IGNORE.test(m.text())) erreurs.push(m.text())
  })
  page.on('pageerror', (e) => erreurs.push(String(e)))
  return { ctx, page, erreurs }
}

async function aller(page, url, attendre) {
  await page.goto(url, { waitUntil: 'domcontentloaded' })
  if (attendre) await page.waitForSelector(attendre, { timeout: 30000 })
  await page.waitForTimeout(700)
}

/** Navigation interne (sans recharger) : la session du faux client reste ouverte — `/exercice` ne la démarre pas
 * lui-même (le vrai site la retrouve par le jeton stocké). */
async function allerSpa(page, chemin, attendre) {
  await page.evaluate((c) => {
    history.pushState({}, '', c)
    window.dispatchEvent(new PopStateEvent('popstate'))
  }, chemin)
  if (attendre) await page.waitForSelector(attendre, { timeout: 30000 })
  await page.waitForTimeout(700)
}

async function largeurOk(page, quoi) {
  const r = await page.evaluate(() => ({ s: document.documentElement.scrollWidth, w: window.innerWidth }))
  verifier(r.s <= r.w, `${quoi} : scrollWidth ${r.s} ≤ largeur ${r.w}`)
}

async function capture(page, nom) {
  await page.waitForTimeout(350)
  await page.screenshot({ path: join(CAPTURES, `${nom}.png`) })
}

/** Ouvre la bulle « ? » visible et renvoie ce qu'elle contient. */
async function ouvrirAide(page, quoi) {
  const bouton = page.locator('.ge-aide-bouton:visible').first()
  await bouton.waitFor({ timeout: 20000 })
  const taille = await bouton.boundingBox()
  verifier(taille && taille.width >= 44 && taille.height >= 44, `${quoi} : bouton « ? » ≥ 44 px`)
  await bouton.click()
  const bulle = page.locator('.ge-aide-bulle')
  await bulle.waitFor({ timeout: 5000 })
  const info = await bulle.evaluate((b) => ({
    titre: b.querySelector('.ge-aide-titre')?.textContent ?? '',
    phrases: [...b.querySelectorAll(':scope > p:not(.ge-aide-titre):not(.ge-aide-guide)')].map((p) => p.textContent),
    lien: b.querySelector('.ge-aide-lien')?.getAttribute('href') ?? null,
    lienTexte: b.querySelector('.ge-aide-lien')?.textContent ?? '',
    visite: [...b.querySelectorAll('button')].some((x) => x.textContent?.includes('Revoir la visite')),
    focus: b.contains(document.activeElement) || document.activeElement === b,
    dedans: (() => {
      const r = b.getBoundingClientRect()
      return r.left >= 0 && r.right <= window.innerWidth + 0.5
    })(),
  }))
  verifier(info.phrases.length === 2, `${quoi} : deux phrases (${info.phrases.length})`)
  verifier(info.focus, `${quoi} : focus dans la bulle`)
  verifier(info.dedans, `${quoi} : bulle dans l'écran`)
  return info
}

async function fermerAide(page, quoi) {
  await page.keyboard.press('Escape')
  await page.waitForTimeout(150)
  const r = await page.evaluate(() => ({ bulle: !!document.querySelector('.ge-aide-bulle'), focus: document.activeElement?.classList.contains('ge-aide-bouton') }))
  verifier(!r.bulle && r.focus, `${quoi} : Échap ferme la bulle et rend le focus au bouton`)
}

const browser = await navigateur()
const serveur = await demarrerServeur(BUILD_TEST, PORT_TEST)
const toutesErreurs = []

try {
  /* ------------------------------------------------------------- côté élève (build de production) */
  const ELEVE = [
    ['/', '/guide/eleve', 'L’accueil'],
    ['/5e-4h/suites', '/guide/eleve/suivre-chapitre', 'Le chapitre'],
    ['/5e-4h/suites#reviser', '/guide/eleve/teste-toi', 'Réviser'],
    ['/5e-4h/suites#entrainer', '/guide/eleve/faire-exercice', 'Exercices'],
    ['/entrainer', '/guide/eleve/faire-exercice', 'M’entraîner'],
    ['/suivi/plan', '/guide/eleve/preparer-interro', 'Préparer mon interro'],
    ['/classe', '/guide/eleve/rejoindre-classe', 'Ma classe'],
    ['/suivi', '/guide/eleve/ma-progression', 'Ma progression'],
    ['/exercice', '/guide/eleve', 'Créer une feuille'],
  ]
  for (const mobile of [true, false]) {
    const { ctx, page, erreurs } = await contexte(browser, { mobile })
    const app = mobile ? 'téléphone' : 'ordinateur'
    // Pas de visite d'accueil qui recouvre la page.
    await page.addInitScript(() => {
      try {
        localStorage.setItem('accueil:visite', '1')
        localStorage.setItem('accueil:annee', '5e-4h')
      } catch {}
    })
    for (const [chemin, fiche, titre] of ELEVE) {
      await aller(page, `${PROD}${chemin}`, '.ge-aide-bouton')
      const info = await ouvrirAide(page, `${app} ${chemin}`)
      verifier(info.titre.startsWith(titre), `${app} ${chemin} : titre « ${info.titre} »`)
      verifier(info.lien === fiche, `${app} ${chemin} : « En savoir plus » → ${fiche} (${info.lien})`)
      verifier(info.lienTexte.trim().startsWith('En savoir plus') && !info.lienTexte.includes('guide'), `${app} ${chemin} : libellé élève « En savoir plus › »`)
      verifier(!/\b(vous|votre|vos)\b/i.test(info.phrases.join(' ')), `${app} ${chemin} : tutoiement`)
      if (chemin === '/') verifier(info.visite, `${app} accueil : « Revoir la visite guidée »`)
      if (chemin === '/' && mobile) await capture(page, 'eleve-aide-accueil-telephone')
      if (chemin === '/5e-4h/suites' && !mobile) await capture(page, 'eleve-aide-chapitre-ordi')
      await fermerAide(page, `${app} ${chemin}`)
      await largeurOk(page, `${app} ${chemin}`)
    }
    // Lien discret vers le guide en bas de l'accueil.
    await aller(page, `${PROD}/`, '.accueil-guide a')
    const lienGuide = await page.locator('.accueil-guide a').evaluate((a) => ({ href: a.getAttribute('href'), h: a.getBoundingClientRect().height, vu: a.getClientRects().length > 0 }))
    verifier(lienGuide.href === '/guide/eleve' && lienGuide.vu && lienGuide.h >= 44, `${app} accueil : lien « Guide » → /guide/eleve, ≥ 44 px`)
    // Générateur : « ? » dans la barre, à côté de « Aa ».
    await aller(page, `${PROD}/entrainement/4e/gen7`, '.gen-barre')
    await page.waitForSelector('.gen-barre .ge-aide-bouton', { timeout: 30000 })
    const barre = await page.evaluate(() => {
      const b = document.querySelector('.gen-barre').getBoundingClientRect()
      const enfants = [...document.querySelectorAll('.gen-barre > *')].map((e) => e.getBoundingClientRect())
      return { h: b.height, uneLigne: enfants.every((r) => r.top >= b.top - 1 && r.bottom <= b.bottom + 1) }
    })
    verifier(barre.uneLigne && barre.h <= 80, `${app} générateur : barre sur une ligne (${Math.round(barre.h)} px)`)
    const infoGen = await ouvrirAide(page, `${app} générateur`)
    verifier(infoGen.lien === '/guide/eleve/faire-exercice', `${app} générateur : → faire-exercice (${infoGen.lien})`)
    if (mobile) await capture(page, 'eleve-aide-generateur-telephone')
    await fermerAide(page, `${app} générateur`)
    await largeurOk(page, `${app} générateur`)
    verifier(erreurs.length === 0, `${app} élève : 0 erreur console (${erreurs.slice(0, 3).join(' | ')})`)
    toutesErreurs.push(...erreurs)
    await ctx.close()
  }

  // Visite de l'accueil, toujours là (mécanique commune `Visite`).
  {
    const { ctx, page, erreurs } = await contexte(browser, { mobile: true })
    await page.addInitScript(() => {
      try {
        localStorage.setItem('accueil:annee', '5e-4h')
      } catch {}
    })
    await aller(page, `${PROD}/`, '.ge-visite')
    verifier((await page.locator('.ge-visite-compte').textContent())?.includes('1 / 3'), 'accueil : visite de l’élève (1 / 3) à la première venue')
    await page.keyboard.press('Escape')
    await page.waitForTimeout(200)
    verifier((await page.locator('.ge-visite').count()) === 0, 'accueil : Échap quitte la visite')
    verifier(erreurs.length === 0, 'accueil (visite) : 0 erreur console')
    toutesErreurs.push(...erreurs)
    await ctx.close()
  }

  /* ---------------------------------------------------------- côté professeur (build de test) */
  const PROF = [
    ['/espace', '/guide/professeur/tableau-de-bord', 'Tableau de bord', '.ep-aujourdhui'],
    ['/espace/preparer', '/guide/professeur/preparer-projeter', 'Préparer un cours', '.ep-menu'],
    ['/carnet', '/guide/professeur/noter-seance', 'Mes classes', '.ep-menu'],
    ['/carnet/aujourdhui', '/guide/professeur/noter-seance', 'Aujourd’hui', '.ep-menu'],
    ['/carnet/semaine', '/guide/professeur/noter-seance', 'Ma semaine', '.ep-menu'],
    [`/carnet/classe/${C5A}`, '/guide/professeur/noter-seance', 'Une classe', '.ep-menu'],
    [`/carnet/classe/${C5A}/eleves`, '/guide/professeur/page-classe', 'Page des élèves', '.ep-menu'],
    ['/carnet/annoncer', '/guide/professeur/annoncer', 'Annoncer', '.ep-menu'],
    ['/carnet/agenda', '/guide/professeur/annoncer', 'Agenda', '.ep-menu'],
    ['/carnet/horaire', '/guide/professeur/horaire', 'Mon horaire', '.ep-menu'],
    ['/carnet/reglages', '/guide/professeur/horaire', 'Réglages de l’agenda', '.ep-menu'],
    ['/coffre', '/guide/professeur/partager', 'Mes documents', '.ep-menu'],
    ['/profil', '/guide/professeur/en-tete-copies', 'Réglages', '.ep-menu'],
    ['/profil#ordre-chapitres', '/guide/professeur/ordre-chapitres', 'Mon ordre des chapitres', '.ep-menu'],
    ['/evaluation', '/guide/professeur/evaluation-series', 'Évaluation ou examen', '.ep-menu'],
    ['/exercice', '/guide/professeur/feuille-exercices', 'Feuille d’exercices', '.ep-menu'],
    ['/5e-4h/suites/imprimer', '/guide/professeur/imprimer-chapitre', 'Imprimer le chapitre', '.imp-barre .ge-aide-bouton'],
  ]
  for (const mobile of [false, true]) {
    const app = mobile ? 'téléphone' : 'ordinateur'
    const { ctx, page, erreurs } = await contexte(browser, { mobile, faux: true })
    // Première arrivée : la visite démarre d'office.
    await aller(page, `${TEST}/espace`, '.ep-aujourdhui')
    await page.waitForSelector('.ge-visite', { timeout: 10000 })
    const cibles = []
    for (let i = 0; i < 5; i++) {
      await page.waitForTimeout(250)
      const etat = await page.evaluate(() => {
        const b = document.querySelector('.ge-visite')
        if (!b) return null
        const r = b.getBoundingClientRect()
        const cadre = document.querySelector('.ge-visite-cadre')?.getBoundingClientRect()
        return {
          compte: b.querySelector('.ge-visite-compte')?.textContent?.trim(),
          titre: b.querySelector('.ge-visite-titre')?.textContent,
          focus: b === document.activeElement || b.contains(document.activeElement),
          dedans: r.left >= 0 && r.right <= window.innerWidth + 0.5 && r.top >= 0 && r.bottom <= window.innerHeight + 0.5,
          cadre: !!cadre && cadre.width > 0,
          voile: [...document.body.querySelectorAll('*')].some((e) => {
            const s = getComputedStyle(e)
            return s.position === 'fixed' && e.getBoundingClientRect().width >= window.innerWidth && e.getBoundingClientRect().height >= window.innerHeight && parseFloat(s.opacity) > 0 && s.backgroundColor !== 'rgba(0, 0, 0, 0)' && !e.classList.contains('ge-visite')
          }),
        }
      })
      if (!etat) break
      cibles.push(etat.titre)
      verifier(etat.focus, `${app} visite ${etat.compte} : focus sur la bulle`)
      verifier(etat.dedans, `${app} visite ${etat.compte} : bulle dans l'écran`)
      verifier(etat.cadre, `${app} visite ${etat.compte} : cible entourée`)
      verifier(!etat.voile, `${app} visite ${etat.compte} : sans voile`)
      if (i === 0) await capture(page, `prof-visite-1-${mobile ? 'telephone' : 'ordi'}`)
      if (i === 4) await capture(page, `prof-visite-5-${mobile ? 'telephone' : 'ordi'}`)
      await page.locator('.ge-visite .ge-bouton-plein').click()
    }
    verifier(cibles.length === 5, `${app} visite : 5 bulles (${cibles.join(' · ')})`)
    verifier((await page.locator('.ge-visite').count()) === 0, `${app} visite : « Terminer » la ferme`)
    verifier((await page.evaluate(() => localStorage.getItem('espace:visite'))) === '1', `${app} visite : mémorisée sur l'appareil`)
    await aller(page, `${TEST}/espace`, '.ep-aujourdhui')
    await page.waitForTimeout(1200)
    verifier((await page.locator('.ge-visite').count()) === 0, `${app} visite : pas remontrée à la seconde arrivée`)

    // Relance par le « ? » (« Revoir la visite guidée »), puis Échap.
    const info = await ouvrirAide(page, `${app} /espace`)
    verifier(info.visite, `${app} /espace : « Revoir la visite guidée »`)
    verifier(info.lienTexte.includes('En savoir plus dans le guide'), `${app} /espace : libellé professeur`)
    if (!mobile) await capture(page, 'prof-aide-tableau-de-bord-ordi')
    await page.locator('.ge-aide-bulle button', { hasText: 'Revoir la visite' }).click()
    await page.waitForSelector('.ge-visite', { timeout: 5000 })
    verifier((await page.locator('.ge-visite-compte').textContent())?.includes('1 / 5'), `${app} : « Revoir la visite guidée » relance la visite`)
    await page.keyboard.press('Escape')
    await page.waitForTimeout(250)
    verifier((await page.locator('.ge-visite').count()) === 0, `${app} : Échap quitte la visite`)
    const focusRendu = await page.evaluate(() => document.activeElement?.tagName ?? '')
    verifier(focusRendu !== 'BODY' && focusRendu !== '', `${app} : focus rendu après la visite (${focusRendu})`)

    // Relance par l'adresse (lien du guide), paramètre retiré.
    await aller(page, `${TEST}/espace?visite=espace`, '.ep-aujourdhui')
    await page.waitForSelector('.ge-visite', { timeout: 10000 })
    verifier(!page.url().includes('visite='), `${app} : ?visite=espace relance la visite puis quitte l'adresse`)
    await page.locator('.ge-visite .ge-bouton-discret').click()

    // Carte « Nouveautés ».
    await page.evaluate(() => window.scrollTo(0, 0))
    const nv = await page.evaluate(() => {
      const c = document.querySelector('.ep-carte.nv')
      return c ? { lignes: c.querySelectorAll('.nv-ligne').length, liens: [...c.querySelectorAll('a')].map((a) => a.getAttribute('href')), titre: c.querySelector('h2')?.textContent } : null
    })
    verifier(nv && nv.lignes === 3, `${app} Nouveautés : 3 lignes`)
    verifier(nv && nv.liens.includes('/guide/professeur/traceur') && nv.liens.includes('/guide/professeur'), `${app} Nouveautés : liens vers le guide (${nv?.liens.join(', ')})`)
    await capture(page, `prof-nouveautes-${mobile ? 'telephone' : 'ordi'}`)
    await page.locator('.nv-masquer').click()
    await page.waitForTimeout(200)
    const apres = await page.evaluate(() => ({ carte: !!document.querySelector('.ep-carte.nv'), note: document.activeElement?.classList.contains('nv-masque-note'), cle: localStorage.getItem('espace:nouveautes-masquees') }))
    verifier(!apres.carte && apres.note && apres.cle === '2026-12-12', `${app} Nouveautés : « Masquer » → note (focus), version mémorisée`)
    await aller(page, `${TEST}/espace`, '.ep-aujourdhui')
    verifier((await page.locator('.ep-carte.nv').count()) === 0, `${app} Nouveautés : masquée au rechargement`)

    // Entrée « Guide et aide » : colonne (ordinateur) ou menu du compte (téléphone).
    if (!mobile) {
      const href = await page.locator('.ep-menu a', { hasText: 'Guide et aide' }).getAttribute('href')
      verifier(href === '/guide/professeur', `ordinateur : « Guide et aide » du menu → /guide/professeur (${href})`)
    }
    await page.locator('button[aria-label="Mon compte"]').click()
    await page.waitForTimeout(300)
    const hrefCompte = await page.locator('a', { hasText: 'Guide et aide' }).last().getAttribute('href')
    verifier(hrefCompte === '/guide/professeur', `${app} : « Guide et aide » du menu du compte (${hrefCompte})`)
    await page.keyboard.press('Escape')

    // « ? » de chaque page professeur.
    for (const [chemin, fiche, titre, attendreOrdi] of PROF) {
      // Téléphone : le menu de gauche est caché, la barre du bas le remplace.
      const attendre = mobile && attendreOrdi === '.ep-menu' ? '.ep-barre' : attendreOrdi
      try {
        if (chemin === '/exercice') await allerSpa(page, chemin, attendre)
        else await aller(page, `${TEST}${chemin}`, attendre)
      } catch {
        verifier(false, `${app} ${chemin} : page non chargée (${attendre} absent)`)
        await capture(page, `echec-${app}-${chemin.replace(/[^a-z0-9]+/gi, '-')}`)
        continue
      }
      const i = await ouvrirAide(page, `${app} ${chemin}`)
      verifier(i.titre.startsWith(titre), `${app} ${chemin} : titre « ${i.titre} »`)
      verifier(i.lien === fiche, `${app} ${chemin} : → ${fiche} (${i.lien})`)
      verifier(!/(^|[^\p{L}])(tu|ton|ta|tes|toi)(?=[^\p{L}]|$)/iu.test(i.phrases.join(' ')), `${app} ${chemin} : vouvoiement`)
      if (chemin === '/carnet/annoncer' && mobile) await capture(page, 'prof-aide-annoncer-telephone')
      if (chemin === '/evaluation' && !mobile) await capture(page, 'prof-aide-evaluation-ordi')
      await fermerAide(page, `${app} ${chemin}`)
      await largeurOk(page, `${app} ${chemin}`)
    }
    verifier(erreurs.length === 0, `${app} professeur : 0 erreur console (${erreurs.slice(0, 3).join(' | ')})`)
    toutesErreurs.push(...erreurs)
    await ctx.close()
  }

  // Thème sombre une fois : tableau de bord (visite + Nouveautés) et une page élève.
  {
    const { ctx, page, erreurs } = await contexte(browser, { faux: true, sombre: true })
    await aller(page, `${TEST}/espace`, '.ep-aujourdhui')
    await page.waitForSelector('.ge-visite', { timeout: 10000 })
    await capture(page, 'prof-visite-1-ordi-sombre')
    await page.keyboard.press('Escape')
    await capture(page, 'prof-nouveautes-ordi-sombre')
    await ouvrirAide(page, 'sombre /espace')
    await capture(page, 'prof-aide-tableau-de-bord-ordi-sombre')
    await largeurOk(page, 'sombre /espace')
    verifier(erreurs.length === 0, `sombre professeur : 0 erreur console (${erreurs.slice(0, 3).join(' | ')})`)
    toutesErreurs.push(...erreurs)
    await ctx.close()
    const e2 = await contexte(browser, { mobile: true, sombre: true })
    await e2.page.addInitScript(() => {
      try {
        localStorage.setItem('accueil:visite', '1')
        localStorage.setItem('accueil:annee', '5e-4h')
      } catch {}
    })
    await aller(e2.page, `${PROD}/5e-4h/suites#reviser`, '.ge-aide-bouton')
    await ouvrirAide(e2.page, 'sombre Réviser')
    await capture(e2.page, 'eleve-aide-reviser-telephone-sombre')
    await largeurOk(e2.page, 'sombre Réviser')
    verifier(e2.erreurs.length === 0, `sombre élève : 0 erreur console (${e2.erreurs.slice(0, 3).join(' | ')})`)
    await e2.ctx.close()
  }
} finally {
  await browser.close()
  serveur.close()
}

console.log(`\n${ok} vérifications réussies, ${echecs.length} échec(s).`)
if (echecs.length) process.exit(1)
