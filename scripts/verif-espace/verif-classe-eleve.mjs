/*
 * Vérification Playwright de la page de classe des ÉLÈVES (`/classe`), refaite le 04/12/2026 (maquette A « Ma semaine
 * d'abord » + deux emprunts à B). NON importé par l'application. Usage :
 *   NODE_ENV=development VITE_SUPABASE_URL=https://faux.supabase.co VITE_SUPABASE_ANON_KEY=sb_publishable_faux \
 *     npx vite build --mode test --outDir <build>
 *   node scripts/verif-espace/verif-classe-eleve.mjs <build> [dossier des captures]
 * Faux client : `faux-supabase.js` (élève sans session) ; heure figée au vendredi 27/11/2026 10 h (`donnees.mjs`). La copie
 * publiée de la 6e B est posée directement (état plein : une interro + deux devoirs + quatre séances dont une ancienne du
 * chapitre en cours ; état calme : rien d'annoncé). iPhone 13 et 1 280 px, clair et sombre : phrase-résumé, frise, tickets,
 * carte de nuit (contraste ≥ 4,5:1 dans les deux thèmes), chapitre en cours (barre, repère, états, pastille « interro
 * mardi »), dernières séances (3 sur 4 publiées, regroupées), raccourcis (ordinateur seulement), case « J'ai fait mon
 * devoir » gardée après rechargement SANS écriture serveur, « Prévenir sans mon nom » seulement si activé, aperçu professeur,
 * hors ligne / trop d'essais / 0010 absente, saisie du code (focus sur le titre sans contour), code inconnu, quitter ;
 * cibles ≥ 44 px, `scrollWidth` = largeur, 0 erreur console, jamais « étape », jamais un numéro de chapitre du site.
 * Captures (dsf 2) : plein et calme × iPhone 13 et 1 280 px en clair, plein iPhone en sombre.
 */
import { chromium, devices } from 'playwright'
import { mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { demarrerServeur } from './serveur.mjs'
import { C6B, CODE_6B, MAINTENANT, donnees } from './donnees.mjs'

const ICI = dirname(fileURLToPath(import.meta.url))
const BUILD = process.argv[2]
const CAPTURES = process.argv[3] || join(ICI, 'captures-classe-eleve')
const PORT = 5431
const BASE = `http://localhost:${PORT}`
if (!BUILD) {
  console.error('Usage : node scripts/verif-espace/verif-classe-eleve.mjs <build> [captures]')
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

/* ------------------------------------------------------------------------------------------ données */

const point = (id, numero, titre, precision = '', exercices = []) => ({ id, numero, titre, precision, exercices })
const LOG = { niveau: '6e-6h', chapitre: 'fonctions-logarithmes' }
// Redécoupage des « Fonctions logarithmes » en 16 points (16/12/2026) : page publiée avec les points d'aujourd'hui (point 4
// « Calculer avec les logarithmes », point 7 « Résoudre une équation »). Une page publiée AVANT (anciens ids) est vérifiée
// par verif-revision-points/navigateur-logarithmes.mjs.
const INTERRO = {
  date: '2026-12-01',
  heure: '2e heure',
  type: 'interro',
  titre: 'Fonctions logarithmes',
  ...LOG,
  etapes: [point('calculer-logarithmes', 4, 'Calculer avec les logarithmes'), point('equations', 7, 'Résoudre une équation exponentielle ou logarithmique')],
  generateurs: [],
  id: 'a0000000-0000-4000-8000-0000000006c1',
  nom: 'Interro',
  competences: [2],
  chapitres: [
    {
      ...LOG,
      titre: 'Fonctions logarithmes',
      connaitre: null,
      points: [
        point('calculer-logarithmes', 4, 'Calculer avec les logarithmes', '', [
          { id: '6gen13', titre: 'Propriétés du logarithme', competence: 2 },
          { id: '6gen92', titre: 'Grands nombres et logarithme décimal', competence: 3 },
        ]),
        point('equations', 7, 'Résoudre une équation exponentielle ou logarithmique', '', [{ id: '6gen14', titre: 'Résoudre une équation exponentielle ou logarithmique', competence: 2 }]),
      ],
    },
  ],
}
const DEVOIRS = [
  { pour: '2026-11-30', donne_le: '2026-11-26', texte: 'Exercices 4, 5 et 7 page 38.', ...LOG, generateurs: [{ id: '6gen13', titre: 'Propriétés du logarithme' }] },
  { pour: '2026-12-03', donne_le: '2026-11-25', texte: 'Finir la fiche « Équations » :\nexercices 1 à 6.', ...LOG, generateurs: [] },
]
const SEANCES = [
  { date: '2026-11-26', heure: '3e heure', ...LOG, titre: 'Logarithmes', etapes: [point('equations', 7, 'Résoudre une équation exponentielle ou logarithmique')] },
  { date: '2026-11-25', heure: '2e heure', ...LOG, titre: 'Logarithmes', etapes: [point('calculer-logarithmes', 4, 'Calculer avec les logarithmes', 'la définition, le produit et le quotient')] },
  { date: '2026-11-23', heure: '4e heure', niveau: '6e-6h', chapitre: 'fonctions-exponentielles', titre: 'Exponentielles', etapes: [point('reconnaitre-exponentielle', 5, 'Reconnaître un accroissement de type exponentiel')] },
  // Séance antérieure du chapitre en cours (publiée depuis le 04/12/2026 pour « Le chapitre en cours »), jamais dans « Mes dernières séances ».
  { date: '2026-11-05', heure: '3e heure', ...LOG, titre: 'Logarithmes', etapes: [point('calculer-logarithmes', 4, 'Calculer avec les logarithmes')] },
]

function donneesPage(etat, { pasCompris = false, sansAnnonces = false } = {}) {
  const d = donnees()
  d.tables.pages_classe = d.tables.pages_classe.map((p) =>
    p.classe_id === C6B
      ? {
          ...p,
          publier_heure: true,
          ...(sansAnnonces ? { publier_interros: false, publier_devoirs: false } : {}),
          recevoir_pas_compris: pasCompris,
          publie_le: '2026-11-27T10:00:00+01:00',
          contenu: { v: 1, interros: etat === 'plein' ? [INTERRO] : [], devoirs: etat === 'plein' ? DEVOIRS : [], seances: SEANCES },
        }
      : p,
  )
  return d
}

/* ------------------------------------------------------------------------------------------ outils */

async function navigateur() {
  try {
    return await chromium.launch()
  } catch {
    const { default: c } = await import('@sparticuz/chromium')
    return chromium.launch({ executablePath: await c.executablePath(), args: c.args.filter((a) => a !== '--single-process'), headless: true })
  }
}

async function contexte(browser, { mobile = false, sombre = false, etat = 'plein', pasCompris = false, sansAnnonces = false, progression = true, codeGarde = true } = {}) {
  const ctx = await browser.newContext({
    ...(mobile ? { ...devices['iPhone 13'], defaultBrowserType: undefined } : { viewport: { width: 1280, height: 900 } }),
    deviceScaleFactor: 2,
    colorScheme: sombre ? 'dark' : 'light',
    locale: 'fr-BE',
    timezoneId: 'Europe/Brussels',
  })
  await ctx.addInitScript(`window.__MB_DONNEES__ = ${JSON.stringify(donneesPage(etat, { pasCompris, sansAnnonces }))}; window.__MB_OPTIONS__ = ${JSON.stringify({ anonyme: true })};`)
  await ctx.addInitScript({ path: join(ICI, 'faux-supabase.js') })
  // Progression personnelle (pages de chapitre) et code gardé : posés une fois, comme sur un vrai téléphone.
  await ctx.addInitScript(
    `try { if (!sessionStorage.getItem('verif:init')) { sessionStorage.setItem('verif:init', '1'); localStorage.setItem('accueil:visite', '1');
      ${codeGarde ? `localStorage.setItem('classe:code', '${CODE_6B}');` : ''}
      ${progression ? `localStorage.setItem('parcours:6e-6h/fonctions-logarithmes', JSON.stringify({ lues: ['calculer-logarithmes'], derniere: 'equations' }));` : ''} } } catch {}`,
  )
  const page = await ctx.newPage()
  await page.clock.setFixedTime(new Date(MAINTENANT))
  const erreurs = []
  page.on('console', (m) => {
    if (m.type() === 'error' && !/favicon|ERR_INVALID_URL|Failed to load resource/.test(m.text())) erreurs.push(m.text())
  })
  page.on('pageerror', (e) => erreurs.push(String(e)))
  return { ctx, page, erreurs }
}

async function aller(page, chemin, attendre = '.cl-classe-nom') {
  await page.goto(`${BASE}${chemin}`, { waitUntil: 'domcontentloaded' })
  if (attendre) await page.waitForSelector(attendre, { timeout: 20000 })
  await page.waitForTimeout(500)
}

async function largeurOk(page, quoi) {
  const r = await page.evaluate(() => ({ s: document.documentElement.scrollWidth, w: window.innerWidth }))
  verifier(r.s <= r.w, `${quoi} : scrollWidth ${r.s} = largeur ${r.w}`)
}

/** Cibles visibles de la page de classe plus petites que 44 px (liens, boutons, cases). */
async function ciblesTropPetites(page) {
  return page.evaluate(() =>
    [...document.querySelectorAll('.cl-page a, .cl-page button, .cl-page label.cl-fait')]
      .filter((el) => {
        const r = el.getBoundingClientRect()
        return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden'
      })
      .filter((el) => {
        const r = el.getBoundingClientRect()
        return r.height < 43.5 || r.width < 43.5
      })
      .map((el) => `${el.tagName} « ${(el.textContent || '').trim().slice(0, 40)} » ${Math.round(el.getBoundingClientRect().width)}×${Math.round(el.getBoundingClientRect().height)}`),
  )
}

/** Contraste texte / fond de la carte de nuit (premier texte de chaque sorte). */
async function contrastesNuit(page) {
  return page.evaluate(() => {
    const rgb = (c) => {
      const n = (c.match(/[\d.]+/g) || []).slice(0, 3).map(Number)
      return c.startsWith('color(') ? n.map((x) => x * 255) : n
    }
    const lum = ([r, g, b]) => {
      const f = (v) => {
        v /= 255
        return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
      }
      return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
    }
    const ratio = (a, b) => {
      const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m)
      return (x + 0.05) / (y + 0.05)
    }
    const carte = document.querySelector('.cl-interro')
    if (!carte) return null
    const fond = rgb(getComputedStyle(carte).backgroundColor)
    const res = { fond: lum(fond) }
    for (const sel of ['.cl-interro-titre', '.cl-interro-date', '.cl-tag-interro', '.cl-sous', '.cl-points-interro .txt a', '.cl-gen .t small', '.cl-gen .t', '.cl-etat-nuit', '.cl-decompte b']) {
      const el = carte.querySelector(sel)
      if (!el) continue
      const fondEl = rgb(getComputedStyle(el).backgroundColor)
      const base = getComputedStyle(el).backgroundColor.includes('0, 0, 0, 0') || getComputedStyle(el).backgroundColor === 'transparent' ? fond : fondEl
      res[sel] = Math.round(ratio(rgb(getComputedStyle(el).color), sel === '.cl-gen .t small' || sel === '.cl-gen .t' ? rgb(getComputedStyle(el.closest('.cl-gen')).backgroundColor) : base) * 100) / 100
    }
    const bouton = carte.querySelector('.cl-preparer')
    if (bouton) res.bouton = Math.round(ratio(rgb(getComputedStyle(bouton).color), rgb(getComputedStyle(bouton).backgroundColor)) * 100) / 100
    return res
  })
}

async function capture(page, nom) {
  await page.addStyleTag({ content: '.ge-barre { visibility: hidden !important; }' })
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.waitForTimeout(400)
  await page.screenshot({ path: join(CAPTURES, `${nom}.png`), fullPage: true })
  await page.addStyleTag({ content: '.ge-barre { visibility: visible !important; }' })
}

const journalEcritures = (page) => page.evaluate(() => (window.__MB_JOURNAL__ || []).filter((j) => j.op !== 'select' && !(j.op === 'rpc' && /^lire_/.test(j.table))))  // lectures par code (lire_cours_projetes, 0020) : pas des écritures
const clesClasse = (page) => page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('classe:')).sort())
const texteMain = (page) => page.locator('main').innerText()

/* ------------------------------------------------------------------------------------------ scénarios */

async function etatPlein(browser, { mobile, sombre }) {
  const nom = `${mobile ? 'iphone' : 'pc'}-${sombre ? 'sombre' : 'clair'}`
  console.log(`\n== Plein (${nom})`)
  const { ctx, page, erreurs } = await contexte(browser, { mobile, sombre })
  await aller(page, '/classe', '.cl-semaine')

  // En-tête et phrase-résumé.
  verifier((await page.locator('h1.cl-classe-nom').innerText()) === '6e B', 'titre : nom de la classe')
  verifier(/Ma classe · Maths/i.test(await page.locator('.cl-tete-sur').innerText()), 'surtitre « Ma classe · Maths »')
  const resume = await page.locator('.cl-resume').innerText()
  verifier(resume === 'Interro mardi, dans 4 jours. Avant, 1 devoir pour lundi.', `phrase-résumé (${resume})`)
  verifier((await page.locator('.cl-resume strong').first().innerText()) === 'Interro mardi' && (await page.locator('.cl-resume-tps').innerText()) === 'dans 4 jours', 'résumé : gras + accent')
  verifier(/Publié par ton professeur · mis à jour aujourd’hui à 10\sh\s00/.test(await page.locator('.cl-tete .cl-maj').innerText()), '« Publié par ton professeur · mis à jour aujourd’hui à 10 h 00 »')
  const focus = await page.evaluate(() => ({ actif: document.activeElement?.classList.contains('cl-classe-nom'), contour: getComputedStyle(document.activeElement).outlineStyle }))
  verifier(focus.actif && focus.contour === 'none', `focus sur le titre, sans contour visible (${JSON.stringify(focus)})`)

  // Frise.
  verifier((await page.locator('.cl-h2-suite').count()) === 0 || /3 à venir/.test(await page.locator('.cl-h2-suite').innerText()), '« 3 à venir »')
  verifier(/Aujourd’hui · vendredi 27 novembre/.test(await page.locator('.cl-aujourdhui').innerText()), '« Aujourd’hui · vendredi 27 novembre » (date réelle)')
  const ordre = await page.locator('.cl-frise > li').evaluateAll((lis) => lis.map((li) => (li.querySelector('.cl-interro') ? 'interro' : li.querySelector('.cl-ticket') ? 'devoir' : 'jour')))
  verifier(JSON.stringify(ordre) === JSON.stringify(['jour', 'devoir', 'interro', 'devoir']), `frise : aujourd’hui, devoir lundi, interro mardi, devoir jeudi (${ordre})`)
  const ticket = await page.locator('.cl-ticket').first().innerText()
  verifier(/Devoir/i.test(ticket) && /Exercices 4, 5 et 7 page 38\./.test(ticket) && /dans 3 jours/.test(ticket) && /Exercice : Propriétés du logarithme/.test(ticket), 'ticket : Devoir, texte, dans 3 jours, exercice joint')
  verifier((await page.locator('.cl-ticket').first().locator('a.cl-ticket-gen').getAttribute('href'))?.includes('6gen13'), 'exercice joint : lien vers 6gen13')
  verifier(/exercices 1 à 6/.test(await page.locator('.cl-ticket').nth(1).innerText()), 'texte du devoir sur deux lignes gardé')
  const carte = await page.locator('.cl-interro').innerText()
  verifier(/Interro · 2e heure/i.test(carte) && /Fonctions logarithmes/.test(carte) && /Mardi 1er décembre/.test(carte), 'carte de nuit : interro, heure, chapitre, date')
  verifier((await page.locator('.cl-decompte').getAttribute('aria-label')) === 'dans 4 jours', 'compte à rebours « dans 4 jours »')
  verifier(/✓ compris/.test(carte) && /en cours/.test(carte), 'points à savoir avec l’état de l’élève')
  verifier((await page.locator('.cl-interro a.cl-gen').count()) === 3 && carte.includes('6gen92'), 'exercices de l’interro (3, codes)')
  const plan = await page.locator('.cl-interro a.cl-preparer').getAttribute('href')
  verifier(/^\/suivi\/plan\?date=2026-12-01/.test(plan ?? '') && /etapes=calculer-logarithmes,equations/.test(plan ?? ''), `« Préparer mon interro » → plan (${plan})`)
  const c = await contrastesNuit(page)
  verifier(c && c.fond < 0.03, `carte de nuit sombre (luminance ${c?.fond?.toFixed(3)})`)
  const faibles = c ? Object.entries(c).filter(([k, x]) => k !== 'fond' && x < 4.5) : [['carte', 0]]
  verifier(faibles.length === 0, `carte de nuit : contrastes ≥ 4,5:1 (${JSON.stringify(c)})`)

  // Chapitre en cours.
  const chap = await page.locator('.cl-chapitre').innerText()
  verifier(/Le chapitre en cours/.test(chap) && /Fonctions logarithmes/.test(chap), 'chapitre en cours : titre')
  verifier((await page.locator('.cl-chap-sur').count()) === 0, 'pas de « Chapitre n » (aucun numéro du professeur publié)')
  verifier((await page.locator('.cl-segments > span').count()) === 16, 'barre : 16 segments (un par point)')
  verifier(JSON.stringify(await page.locator('.cl-segments > span').evaluateAll((s) => s.map((x) => x.className))) === JSON.stringify(['', '', '', 'ok', '', '', 'cours', '', '', '', '', '', '', '', '', '']), 'segments : compris, en cours, rien')
  verifier((await page.locator('.cl-segments').getAttribute('aria-label')) === 'Toi : 1 point compris. Ta classe : 2 points vus sur 16.', 'barre lue en mots')
  verifier(/ta classe en est ici/.test(chap), 'repère « ta classe en est ici »')
  verifier(/Toi : 1 point compris/.test(chap) && /Ta classe : 2 points vus sur 16/.test(chap), 'légende Toi / Ta classe')
  verifier((await page.locator('.cl-points > li').count()) === 2, 'deux points vus en classe (séance antérieure comprise, sans doublon)')
  verifier(/vu en classe mercredi/.test(chap) && /vu en classe hier/.test(chap), '« vu en classe mercredi / hier »')
  verifier((await page.locator('.cl-points .cl-pill.interro').count()) === 2 && /interro mardi/.test(chap), 'pastille « interro mardi » sur les deux points (emprunt à B)')
  verifier(/Reprendre au point 7/.test(chap), '« Reprendre au point 7 »')
  verifier((await page.locator('.cl-chapitre .cl-actions a', { hasText: 'M’entraîner sur ce point' }).getAttribute('href'))?.includes('6gen14'), '« M’entraîner sur ce point » → 6gen14')
  verifier((await page.locator('.cl-chapitre a', { hasText: 'Voir les 16 points du chapitre' }).getAttribute('href')) === '/6e-6h/fonctions-logarithmes', '« Voir les 16 points du chapitre »')
  verifier(!/Prévenir sans mon nom/.test(chap), '« Prévenir sans mon nom » absent (option coupée)')
  verifier(/Ta progression reste sur cet appareil\. Rien n’est envoyé\./.test(chap), '« Ta progression reste sur cet appareil »')

  // Dernières séances.
  verifier((await page.locator('.cl-seance').count()) === 3, 'trois dernières séances seulement (quatre publiées)')
  const groupes = await page.locator('.cl-groupe-titre').allInnerTexts()
  verifier(groupes.length === 2 && /Logarithmes/.test(groupes[0]) && /en cours/.test(groupes[0]) && /Exponentielles/.test(groupes[1]) && !/en cours/.test(groupes[1]), `regroupées par chapitre, « en cours » (${groupes.join(' | ')})`)
  const seances = await page.locator('.cl-zone-seances').innerText()
  verifier(/Jeu\. 26 nov\./.test(seances) && /3e heure/.test(seances) && /seulement\s:\sla définition, le produit et le quotient/.test(seances), 'séance : date, heure, « seulement : … »')
  verifier((await page.locator('.cl-zone-seances a', { hasText: 'Revoir le point' }).count()) === 3, '« Revoir le point » × 3')
  const entr = await page.locator('.cl-zone-seances a', { hasText: 'M’entraîner' }).evaluateAll((a) => a.map((x) => x.getAttribute('href')))
  verifier(entr.length === 3 && entr[0].includes('6gen14') && entr[1].includes('6gen13') && entr[2].includes('6gen'), `« M’entraîner » = premier générateur du point (${entr.join(', ')})`)

  // Raccourcis.
  const racc = await page.locator('.cl-raccourcis').isVisible()
  verifier(mobile ? !racc : racc, `raccourcis ${mobile ? 'absents sur téléphone' : 'présents sur ordinateur'}`)
  if (!mobile) verifier(/Ton plan de révision jusqu’à mardi\./.test(await page.locator('.cl-raccourcis').innerText()), 'raccourci « … jusqu’à mardi. »')
  if (!mobile) {
    const colonnes = await page.evaluate(() => {
      const f = document.querySelector('.cl-zone-frise').getBoundingClientRect()
      const d = document.querySelector('.cl-zone-droite').getBoundingClientRect()
      const s = document.querySelector('.cl-zone-seances').getBoundingClientRect()
      const t = document.querySelector('.cl-tete').getBoundingClientRect()
      return { deux: d.left > f.right, seancesADroite: s.left > f.right, teteLarge: t.width > f.width + d.width }
    })
    verifier(colonnes.deux && colonnes.seancesADroite && colonnes.teteLarge, `ordinateur : deux colonnes, séances à droite, en-tête sur toute la largeur (${JSON.stringify(colonnes)})`)
  }

  // Textes interdits, cibles, largeur.
  const tout = await texteMain(page)
  verifier(!/[Éé]tape/.test(tout), 'jamais « étape »')
  verifier(!/Chapitre\s*\d/.test(tout), 'jamais un numéro de chapitre (site)')
  verifier(/Rien ne t’est demandé, aucun nom\./.test(tout) && /Code de la classe : K7Q-4MX/.test(tout) && /Quitter cette classe sur cet appareil/.test(tout), 'pied inchangé')
  if (mobile) {
    const petites = await ciblesTropPetites(page)
    verifier(petites.length === 0, `cibles ≥ 44 px (${petites.join(' ; ')})`)
  }
  await largeurOk(page, `plein ${nom}`)
  // Un des deux devoirs coché (celui de jeudi), comme sur la maquette.
  await page.locator('.cl-ticket').nth(1).locator('.cl-fait-input').check()
  await page.waitForTimeout(150)
  if (!sombre || mobile) await capture(page, `A-plein-${mobile ? 'iphone' : 'pc'}-${sombre ? 'sombre' : 'clair'}`)

  // Case « J'ai fait mon devoir » : gardée sur l'appareil, rien envoyé.
  if (!sombre) {
    const avant = (await journalEcritures(page)).length
    await page.locator('.cl-ticket').nth(1).locator('.cl-fait-input').check()
    await page.waitForTimeout(200)
    verifier(await page.locator('.cl-ticket').nth(1).evaluate((t) => t.classList.contains('est-fait')), 'devoir de jeudi coché')
    verifier(/Devoir fait/i.test(await page.locator('.cl-ticket').nth(1).innerText()), '« ✓ Devoir fait »')
    const garde = await page.evaluate(() => JSON.parse(localStorage.getItem('classe:devoirs-faits') || 'null'))
    verifier(garde?.v === 1 && garde.f.length === 1 && /^2026-11-25\|2026-12-03\|[0-9a-f]{8}$/.test(garde.f[0]), `clé du devoir gardée (${JSON.stringify(garde)})`)
    await aller(page, '/classe', '.cl-semaine')
    verifier(await page.locator('.cl-ticket').nth(1).locator('.cl-fait-input').isChecked(), 'coche gardée après rechargement')
    verifier((await page.locator('.cl-resume').innerText()) === 'Interro mardi, dans 4 jours. Avant, 1 devoir pour lundi.', 'résumé inchangé (devoir de jeudi après l’interro)')
    await page.locator('.cl-ticket').first().locator('.cl-fait-input').check()
    await page.waitForTimeout(200)
    verifier((await page.locator('.cl-resume').innerText()) === 'Interro mardi, dans 4 jours.', 'devoir de lundi coché : le résumé ne l’annonce plus')
    await page.locator('.cl-ticket').first().locator('.cl-fait-input').uncheck()
    await page.waitForTimeout(200)
    verifier((await page.locator('.cl-resume').innerText()) === 'Interro mardi, dans 4 jours. Avant, 1 devoir pour lundi.', 'décoché : à nouveau annoncé')
    const ecritures = await journalEcritures(page)
    verifier(ecritures.length === avant && ecritures.length === 0, `aucune écriture serveur (${JSON.stringify(ecritures)})`)
    const cles = await clesClasse(page)
    verifier(JSON.stringify(cles) === JSON.stringify(['classe:code', 'classe:derniere', 'classe:devoirs-faits']), `clés locales : code, dernière version, devoirs faits (${cles})`)
    if (mobile) {
      const nomCase = await page.locator('.cl-ticket').first().locator('.cl-fait-input').getAttribute('aria-label')
      verifier(/^J’ai fait mon devoir : Exercices 4, 5 et 7 page 38\. \(pour lundi 30 novembre\) — pour toi seul, gardé sur ce téléphone$/.test(nomCase ?? ''), `nom de la case (${nomCase})`)
      // Hors ligne : la version gardée, datée, avec la coche.
      await page.evaluate(() => localStorage.setItem('faux-supabase:panne-page', 'hors-ligne'))
      await aller(page, '/classe', '.cl-encadre-hors-ligne')
      const avis = await page.locator('.cl-encadre-hors-ligne').innerText()
      verifier(/Pas de connexion au serveur/.test(avis) && /reçue aujourd’hui à 10\sh\s00/.test(avis), `hors ligne : version gardée datée (${avis.replace(/\n/g, ' ')})`)
      verifier((await page.locator('.cl-interro').count()) === 1 && (await page.locator('.cl-ticket').nth(1).locator('.cl-fait-input').isChecked()), 'hors ligne : page et coche gardées')
      await page.evaluate(() => localStorage.setItem('faux-supabase:panne-page', 'trop-essais'))
      await aller(page, '/classe', '.cl-encadre-attention')
      verifier(/Trop d’essais/.test(await page.locator('.cl-encadre-attention').innerText()), 'trop d’essais : avis + version gardée')
      await page.evaluate(() => localStorage.setItem('faux-supabase:panne-page', 'absente'))
      await aller(page, '/classe', '.cl-encadre-attention')
      verifier(/pas encore activée/.test(await page.locator('.cl-encadre-attention').innerText()), '0010 absente : « pas encore activée »')
      await page.evaluate(() => localStorage.removeItem('faux-supabase:panne-page'))
      // Quitter : tout est oublié, coches comprises.
      await aller(page, '/classe', '.cl-semaine')
      await page.locator('button', { hasText: 'Quitter cette classe sur cet appareil' }).click()
      await page.waitForSelector('.cl-champ input')
      verifier((await clesClasse(page)).length === 0, 'quitter : code, dernière version et coches oubliés')
    }
  }
  verifier(erreurs.length === 0, `0 erreur console (${erreurs.slice(0, 3).join(' | ')})`)
  await ctx.close()
}

async function etatCalme(browser, { mobile }) {
  const nom = mobile ? 'iphone' : 'pc'
  console.log(`\n== Calme (${nom})`)
  const { ctx, page, erreurs } = await contexte(browser, { mobile, etat: 'calme' })
  await aller(page, '/classe', '.cl-rien')
  const resume = await page.locator('.cl-resume').innerText()
  verifier(resume === 'Rien à rendre cette semaine. En classe, vous êtes sur le chapitre Logarithmes.', `résumé calme (${resume})`)
  verifier((await page.locator('.cl-resume strong').innerText()) === 'Logarithmes', 'chapitre en gras')
  verifier(/Rien d’annoncé : ni interro, ni devoir\./.test(await page.locator('.cl-rien').innerText()), '« Rien d’annoncé : ni interro, ni devoir. »')
  verifier((await page.locator('.cl-frise').count()) === 0 && (await page.locator('.cl-interro').count()) === 0, 'calme : ni frise ni carte de nuit')
  verifier((await page.locator('.cl-points .cl-pill.interro').count()) === 0, 'calme : pas de pastille d’interro')
  verifier(/Un plan de révision jour par jour\./.test(await page.locator('.cl-raccourcis').innerText()), 'raccourci calme')
  if (!mobile) {
    const g = await page.evaluate(() => {
      const f = document.querySelector('.cl-zone-frise').getBoundingClientRect()
      const s = document.querySelector('.cl-zone-seances').getBoundingClientRect()
      const d = document.querySelector('.cl-zone-droite').getBoundingClientRect()
      return { seancesSousFrise: s.top > f.bottom && Math.abs(s.left - f.left) < 2, droite: d.left > f.right }
    })
    verifier(g.seancesSousFrise && g.droite, `calme ordinateur : séances sous les prochains jours, chapitre à droite (${JSON.stringify(g)})`)
  } else {
    const petites = await ciblesTropPetites(page)
    verifier(petites.length === 0, `cibles ≥ 44 px (${petites.join(' ; ')})`)
  }
  await largeurOk(page, `calme ${nom}`)
  await capture(page, `A-calme-${nom}-clair`)
  verifier(erreurs.length === 0, `0 erreur console (${erreurs.slice(0, 3).join(' | ')})`)
  await ctx.close()
}

async function autres(browser) {
  console.log('\n== « Prévenir sans mon nom », aperçu, saisie')
  // Option « pas encore compris » activée : le lien mène aux aides du point où reprendre.
  {
    const { ctx, page, erreurs } = await contexte(browser, { mobile: true, pasCompris: true })
    await aller(page, '/classe', '.cl-chapitre')
    const lien = page.locator('.cl-chapitre a', { hasText: 'Un point pas clair ? Prévenir sans mon nom' })
    verifier((await lien.count()) === 1, '« Prévenir sans mon nom » présent (option activée)')
    verifier((await lien.getAttribute('href')) === '/6e-6h/fonctions-logarithmes?aides=1#equations', 'branché sur les aides du point (« Je n’ai pas compris ce point »)')
    verifier((await page.evaluate(() => JSON.parse(localStorage.getItem('classe:derniere'))?.page?.pas_compris)) === true, 'option gardée dans la dernière version (bouton du point)')
    verifier(erreurs.length === 0, `0 erreur console (${erreurs.slice(0, 3).join(' | ')})`)
    await ctx.close()
  }
  // Aperçu professeur : rien gardé, pas de progression, pas de « Quitter ».
  {
    const { ctx, page, erreurs } = await contexte(browser, { mobile: false, codeGarde: false })
    await aller(page, `/classe?apercu=1&code=${CODE_6B}`, '.cl-semaine')
    verifier(/Aperçu professeur/.test(await page.locator('.cl-apercu').innerText()), 'aperçu : bandeau')
    verifier((await page.locator('button', { hasText: 'Quitter cette classe' }).count()) === 0, 'aperçu : pas de « Quitter »')
    verifier((await page.locator('.cl-pill.ok, .cl-etat-nuit').count()) === 0, 'aperçu : la progression de l’appareil n’est pas montrée')
    verifier(/Commencer au point 4/.test(await page.locator('.cl-chapitre').innerText()), 'aperçu : « Commencer au point 4 » (premier point vu en classe)')
    await page.locator('.cl-ticket').first().locator('.cl-fait-input').check()
    await page.waitForTimeout(200)
    verifier(await page.locator('.cl-ticket').first().evaluate((t) => t.classList.contains('est-fait')), 'aperçu : la case se coche')
    verifier((await clesClasse(page)).length === 0, 'aperçu : rien gardé (ni code, ni version, ni coche)')
    verifier(!new URL(page.url()).searchParams.has('code'), 'aperçu : code retiré de l’adresse')
    verifier(erreurs.length === 0, `0 erreur console (${erreurs.slice(0, 3).join(' | ')})`)
    await ctx.close()
  }
  // Saisie du code, code inconnu, puis ouverture : focus sur le titre, sans contour.
  {
    const { ctx, page, erreurs } = await contexte(browser, { mobile: true, codeGarde: false })
    await aller(page, '/classe', '.cl-champ input')
    await page.locator('.cl-champ input').fill('zzz-zzz')
    await page.locator('button', { hasText: 'Ouvrir la page de ma classe' }).click()
    await page.waitForSelector('.cl-encadre-attention')
    verifier(/ne correspond à aucune classe/.test(await page.locator('.cl-encadre-attention').innerText()), 'code inconnu')
    await page.locator('.cl-champ input').fill('k7q-4mx')
    await page.locator('button', { hasText: 'Ouvrir la page de ma classe' }).click()
    await page.waitForSelector('.cl-classe-nom')
    await page.waitForTimeout(400)
    const f = await page.evaluate(() => ({ actif: document.activeElement?.classList.contains('cl-classe-nom'), contour: getComputedStyle(document.activeElement).outlineStyle, visible: document.activeElement?.matches(':focus-visible') }))
    verifier(f.actif && f.contour === 'none', `après la saisie : focus sur le titre sans contour (${JSON.stringify(f)})`)
    verifier((await page.locator('.cl-classe-nom').getAttribute('tabindex')) === '-1', 'titre : tabIndex −1')
    verifier((await clesClasse(page)).includes('classe:code'), 'code gardé')
    // QR code : `?code=` retiré de l'adresse.
    await aller(page, `/classe?code=${CODE_6B}`, '.cl-semaine')
    verifier(!new URL(page.url()).searchParams.has('code'), 'QR : code retiré de l’adresse')
    verifier((await journalEcritures(page)).length === 0, 'saisie : aucune écriture serveur')
    verifier(erreurs.length === 0, `0 erreur console (${erreurs.slice(0, 3).join(' | ')})`)
    await ctx.close()
  }
  // Rubriques non publiées : absentes.
  {
    const { ctx, page, erreurs } = await contexte(browser, { mobile: true, sansAnnonces: true })
    await aller(page, '/classe', '.cl-chapitre')
    verifier((await page.locator('.cl-semaine, .cl-rien').count()) === 0, 'interros et devoirs non publiés : pas de « Mes prochains jours »')
    verifier((await page.locator('.cl-resume').innerText()) === 'En classe, vous êtes sur le chapitre Logarithmes.', 'résumé : seulement le chapitre')
    verifier(erreurs.length === 0, `0 erreur console (${erreurs.slice(0, 3).join(' | ')})`)
    await ctx.close()
  }
}

/* ------------------------------------------------------------------------------------------ lancement */

await mkdir(CAPTURES, { recursive: true })
const serveur = await demarrerServeur(BUILD, PORT)
const browser = await navigateur()
try {
  for (const mobile of [true, false]) for (const sombre of [false, true]) await etatPlein(browser, { mobile, sombre })
  for (const mobile of [true, false]) await etatCalme(browser, { mobile })
  await autres(browser)
} finally {
  await browser.close()
  serveur.close()
}
console.log(`\n${ok} vérifications réussies, ${echecs.length} échec(s).`)
if (echecs.length) process.exit(1)
