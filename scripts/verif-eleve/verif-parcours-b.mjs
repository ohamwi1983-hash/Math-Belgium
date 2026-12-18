// Vérification du chantier B « parcours élève » (12/12/2026) : pages, cours, interro, plan, recherche.
//
// Build de PRODUCTION servi en local (le panneau « Aa » ne s'ouvre pas sur un build de développement) :
//   npm run build && npx vite preview --port 5551 --strictPort
//   node scripts/verif-eleve/verif-parcours-b.mjs
// Variables : BASE (défaut http://localhost:5551) ; AVANT (adresse d'un build d'avant le chantier, facultative : prend
// seulement les captures « avant », sans rien vérifier) ; CAPTURES (dossier des captures, facultatif : sans lui, aucune
// capture). Téléphone = iPhone 13 émulé, ordinateur = 1280 × 800 (dsf 2), thème sombre une fois. Aucune requête ne part
// vers Supabase (bloquées) : la carte « Ma classe » lit la version gardée sur l'appareil, comme hors ligne.
//
// Ce qui est prouvé (avant → après), point par point du brief :
//  1. retour en haut à chaque nouvelle page, position rendue au retour arrière ;
//  2. « Continuer » / « Reprendre » → premier point pas encore compris ; « Chapitre terminé » + chapitre suivant (ordre
//     du site, puis ordre du professeur de la classe) ;
//  3. porte « Préparer mon interro » et onglet « Mon interro » → plan prérempli si une interro est annoncée ; sinon le
//     plan sur le chapitre en cours ;
//  4. état « à revoir / nouveau / réussi » sur les cartes « À toi » et l'onglet Exercices ;
//  5. exercices corrigés avant la feuille (/entrainer, onglet Exercices) ;
//  6. « Teste-toi » sur les points lus ;
//  7. plan : nom de l'exercice + code, temps choisi tenu ou dit ;
//  8. « Interro blanche », « Créer une feuille ou une interro blanche » ;
//  9. recherche : mots du cours et codes d'exercices.
import { createRequire } from 'node:module'
import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'

const require = createRequire(import.meta.url)
const { chromium, devices } = require('playwright')

const BASE = process.env.BASE || 'http://localhost:5551'
const AVANT = process.env.AVANT || ''
const CAPTURES = process.env.CAPTURES || ''
/** Lundi 14 décembre 2026, 17 h à Bruxelles : dates du plan et de l'interro fixes. */
const MAINTENANT = '2026-12-14T17:00:00+01:00'
const CODE = 'ABC234'
const STAT = '/4e/statistique-descriptive'

let echecs = 0
let reussis = 0
function verifier(cond, message) {
  if (cond) {
    reussis++
    console.log(`  ok — ${message}`)
  } else {
    echecs++
    console.log(`  ÉCHEC — ${message}`)
  }
}

const json = (v) => JSON.stringify(v).replace(/</g, '\\u003c')
/** Interro annoncée (version gardée de la page de classe : `classe:derniere`). */
const PAGE_CLASSE = {
  code: CODE,
  recueLe: '2026-12-14T08:00:00.000Z',
  page: {
    classe: '4e B',
    mis_a_jour: '2026-12-13T18:00:00+01:00',
    interros: [
      {
        date: '2026-12-18', type: 'interro', titre: 'Statistique descriptive', niveau: '4e', chapitre: 'statistique-descriptive',
        etapes: [{ id: 'frequences', numero: 1, titre: 'Tableau de fréquences', precision: '' }, { id: 'moyenne', numero: 3, titre: 'Moyenne pondérée', precision: '' }],
        generateurs: [], id: 'interro-stat-1', nom: 'Interro',
        chapitres: [{ niveau: '4e', chapitre: 'statistique-descriptive', titre: 'Statistique descriptive', connaitre: null, points: [
          { id: 'frequences', numero: 1, titre: 'Tableau de fréquences', precision: '', exercices: [{ id: 'gen30', titre: 'Tableau de fréquences', competence: 2 }] },
          { id: 'moyenne', numero: 3, titre: 'Moyenne pondérée', precision: '', exercices: [{ id: 'gen32', titre: 'Moyenne pondérée', competence: 2 }] },
        ] }],
      },
    ],
    devoirs: [],
    seances: [],
  },
}

/** Script posé avant chaque chargement : année, visite déjà vue, puis l'état voulu (une seule fois par contexte). */
function init(etat = {}) {
  const base = { 'accueil:annee': '4e', 'accueil:visite': '1', ...etat }
  return `try { if (!sessionStorage.getItem('verif:init')) { sessionStorage.setItem('verif:init', '1'); const e = ${json(base)}; for (const k in e) localStorage.setItem(k, typeof e[k] === 'string' ? e[k] : JSON.stringify(e[k])) } } catch (e) {}`
}

const parcours = (lues, derniere) => ({ lues, derniere })
const STAT_TOUTES = ['vocabulaire', 'frequences', 'histogramme', 'moyenne', 'mediane-quartiles', 'polygone-cumule', 'mode', 'valeur-centrale', 'boite', 'etendue', 'variance-ecart-type', 'transformer-donnees', 'tchebychev', 'comparaison', 'revision']

async function contexte(b, { mode = 'tel', sombre = false, etat = {} } = {}) {
  const opts = mode === 'tel' ? { ...devices['iPhone 13'] } : { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 }
  delete opts.defaultBrowserType
  const ctx = await b.newContext({ ...opts, colorScheme: sombre ? 'dark' : 'light', locale: 'fr-BE', timezoneId: 'Europe/Brussels', serviceWorkers: 'block' })
  await ctx.route(/supabase\.co/, (r) => r.abort())
  await ctx.addInitScript(init(etat))
  const page = await ctx.newPage()
  page.setDefaultTimeout(8000)
  await page.clock.setFixedTime(new Date(MAINTENANT))
  const erreurs = []
  page.on('console', (m) => {
    if (m.type() === 'error' && !/favicon|Failed to load resource|supabase|ERR_FAILED/i.test(m.text())) erreurs.push(m.text().slice(0, 300))
  })
  page.on('pageerror', (e) => erreurs.push(String(e).slice(0, 300)))
  return { ctx, page, erreurs }
}

async function capture(page, nom, { plein = false } = {}) {
  if (!CAPTURES) return
  await mkdir(CAPTURES, { recursive: true })
  await page.screenshot({ path: join(CAPTURES, `${nom}.png`), fullPage: plein })
}

const attendre = (page, ms = 400) => page.waitForTimeout(ms)
async function aller(page, base, chemin) {
  await page.goto(`${base}${chemin}`, { waitUntil: 'networkidle' })
  await attendre(page, 500)
}

/** Les scénarios ; `verif` faux = captures « avant » seulement. */
async function scenarios(b, base, suffixe, verif) {
  const v = verif ? verifier : () => {}
  const toutesErreurs = []
  const fin = async (c) => {
    toutesErreurs.push(...c.erreurs)
    await c.ctx.close()
  }
  // Un scénario qui échoue (élément absent…) n'arrête pas les autres ; « avant », c'est attendu.
  const bloc = async (f) => {
    try {
      await f()
    } catch (e) {
      if (verif) v(false, `exception : ${String(e.message).split('\n')[0]}`)
      else console.log(`  (avant) ${String(e.message).split('\n')[0]}`)
    }
  }

  // 1. Retour en haut / position rendue au retour arrière (téléphone, barre du bas).
  console.log(`\n1. Défilement au changement de page (${suffixe})`)
  await bloc(async () => {
    const c = await contexte(b)
    const { page } = c
    await aller(page, base, '/')
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
    await attendre(page, 300)
    const yAccueil = await page.evaluate(() => window.scrollY)
    await page.locator('.ge-barre a', { hasText: 'M’entraîner' }).click()
    await page.waitForURL(/\/entrainer/)
    await attendre(page, 900)
    const yEntrainer = await page.evaluate(() => window.scrollY)
    v(yAccueil > 300, `accueil défilé jusqu'en bas (${yAccueil} px)`)
    v(yEntrainer === 0, `« M'entraîner » s'ouvre en haut de la page (scrollY = ${yEntrainer})`)
    await capture(page, `01-retour-en-haut-${suffixe}`)
    await page.locator('.ge-barre a', { hasText: 'Mon interro' }).click()
    await page.waitForURL(/\/suivi\/plan/)
    await attendre(page, 900)
    v((await page.evaluate(() => window.scrollY)) === 0, '« Mon interro » s’ouvre en haut de la page')
    await page.goBack()
    await page.waitForURL(/\/entrainer/)
    await page.goBack()
    await page.waitForURL((u) => new URL(u).pathname === '/')
    await attendre(page, 1200)
    const yRetour = await page.evaluate(() => window.scrollY)
    v(Math.abs(yRetour - yAccueil) <= 4, `retour arrière : l'accueil revient à sa position (${yRetour} px, avant ${yAccueil} px)`)
    // Un point du chapitre (fragment) : la logique de la page de chapitre (haut du point) reste.
    await aller(page, base, `${STAT}#histogramme`)
    v((await page.evaluate(() => window.scrollY)) === 0, 'point du chapitre (#histogramme) : haut du point, comme avant')
    await fin(c)
  })

  // 2. « Continuer » / « Reprendre » et fin de chapitre.
  console.log(`\n2. Continuer / Reprendre / Chapitre terminé (${suffixe})`)
  await bloc(async () => {
    const etat = {
      'parcours:4e/statistique-descriptive': parcours(['vocabulaire', 'frequences'], 'frequences'),
      'parcours:derniere-etape': { '4e': { chapitre: 'statistique-descriptive', section: 'frequences', quand: Date.parse(MAINTENANT) } },
    }
    const c = await contexte(b, { etat })
    const { page } = c
    await aller(page, base, STAT)
    const bouton = (await page.locator('.ge-reprendre .btn-reprendre').innerText()).replace(/\s+/g, ' ')
    v(/Continuer : Classes et histogramme/.test(bouton), `carte : « ${bouton} » (points 1 et 2 compris → point 3)`)
    v(/point 3 sur 15/.test(await page.locator('.ge-reprendre-titre').innerText()), 'carte : « Tu en es au point 3 sur 15 »')
    await capture(page, `02a-continuer-${suffixe}`)
    await aller(page, base, '/')
    const porte = (await page.locator('[data-annee-bloc="4e"] .ge-porte', { hasText: 'Mon cours' }).innerText()).replace(/\s+/g, ' ')
    v(/point 3/.test(porte), `accueil : « ${porte.trim()} »`)
    v((await page.locator('[data-annee-bloc="4e"] .ge-porte', { hasText: 'Mon cours' }).getAttribute('href'))?.endsWith('#histogramme'), 'accueil : « Reprendre » mène au point 3 (#histogramme)')
    await fin(c)
  })
  await bloc(async () => {
    const etat = {
      'parcours:4e/statistique-descriptive': parcours(STAT_TOUTES, 'revision'),
      'parcours:derniere-etape': { '4e': { chapitre: 'statistique-descriptive', section: 'revision', quand: Date.parse(MAINTENANT) } },
    }
    const c = await contexte(b, { etat })
    const { page } = c
    await aller(page, base, STAT)
    const bloc = page.locator('.ge-fin-chapitre')
    v((await bloc.count()) === 1, 'tous les points compris : bloc « Chapitre terminé »')
    if (await bloc.count()) {
      const t = (await bloc.innerText()).replace(/\s+/g, ' ')
      v(/Réviser/.test(t) && /S’entraîner/.test(t), 'avec « Réviser » et « S’entraîner »')
      v((await bloc.locator('a.btn-reprendre').getAttribute('href')) === '/4e/cercle-trigonometrique-triangles', 'chapitre suivant dans l’ordre de l’année : cercle trigonométrique')
    }
    await capture(page, `02b-chapitre-termine-${suffixe}`)
    await aller(page, base, '/')
    const porte = (await page.locator('[data-annee-bloc="4e"] .ge-porte', { hasText: 'Mon cours' }).innerText()).replace(/\s+/g, ' ')
    v(/Chapitre suivant/.test(porte), `accueil, chapitre fini : « ${porte.trim()} »`)
    await fin(c)
  })
  await bloc(async () => {
    // Élève avec le code d'une classe dont le professeur a rangé l'année : son ordre.
    const etat = {
      'parcours:4e/statistique-descriptive': parcours(STAT_TOUTES, 'revision'),
      'classe:code': CODE,
      'classe:ordre': { code: CODE, niveau: '4e', chapitres: ['fonction-second-degre', 'statistique-descriptive', 'calcul-vectoriel', 'equations-inequations-second-degre', 'caracteristiques-fonctions-reference', 'cercle-trigonometrique-triangles', 'geometrie-analytique-plane', 'geometrie-dans-espace'], numeroter: true },
    }
    const c = await contexte(b, { etat })
    const { page } = c
    await aller(page, base, STAT)
    const href = await page.locator('.ge-fin-chapitre a.btn-reprendre').getAttribute('href').catch(() => null)
    v(href === '/4e/calcul-vectoriel', `ordre du professeur de la classe : chapitre suivant = calcul vectoriel (${href})`)
    await fin(c)
  })

  // 3. « Préparer mon interro » / « Mon interro ».
  console.log(`\n3. Porte « Préparer mon interro » et onglet « Mon interro » (${suffixe})`)
  await bloc(async () => {
    const c = await contexte(b, { etat: { 'classe:code': CODE, 'classe:derniere': PAGE_CLASSE } })
    const { page } = c
    await aller(page, base, '/')
    await attendre(page, 1200)
    const carte = await page.locator('.ge-classe a', { hasText: 'Je prépare' }).getAttribute('href')
    const porte = await page.locator('[data-annee-bloc="4e"] .ge-porte', { hasText: 'Préparer' }).getAttribute('href')
    const barre = await page.locator('.ge-barre a', { hasText: 'Mon interro' }).getAttribute('href')
    v(porte === carte && /date=2026-12-18/.test(porte ?? ''), `porte = bouton de la carte « Ma classe » (${porte})`)
    v(barre === carte, `onglet « Mon interro » = même plan prérempli (${barre})`)
    await capture(page, `03a-accueil-interro-annoncee-${suffixe}`)
    await page.locator('[data-annee-bloc="4e"] .ge-porte', { hasText: 'Préparer' }).click()
    await page.waitForURL(/\/suivi\/plan/)
    await attendre(page, 800)
    const t = await page.locator('main').innerText()
    v(/annoncée par ton professeur/.test(t) && /Interro vendredi 18\/12/.test(t), 'la porte ouvre le plan prérempli « Interro vendredi 18/12 · annoncée par ton professeur »')
    await capture(page, `03b-porte-plan-prerempli-${suffixe}`)
    await fin(c)
  })
  await bloc(async () => {
    // Sans classe : le plan part du chapitre en cours (dernier point ouvert de l'année), pas du premier chapitre.
    const etat = { 'parcours:derniere-etape': { '4e': { chapitre: 'statistique-descriptive', section: 'moyenne', quand: Date.parse(MAINTENANT) } }, 'parcours:4e/statistique-descriptive': parcours([], 'moyenne') }
    const c = await contexte(b, { etat })
    const { page } = c
    await aller(page, base, '/')
    v((await page.locator('[data-annee-bloc="4e"] .ge-porte', { hasText: 'Préparer' }).getAttribute('href')) === '/suivi/plan', 'sans interro annoncée : la porte mène au plan (/suivi/plan)')
    await aller(page, base, '/suivi/plan')
    const choisi = await page.locator('select').nth(1).inputValue().catch(() => '')
    v(choisi === 'statistique-descriptive', `plan sans interro : chapitre en cours proposé (${choisi})`)
    await capture(page, `03c-plan-chapitre-en-cours-${suffixe}`)
    await fin(c)
  })

  // 4 + 5. État des exercices, exercices corrigés avant la feuille.
  console.log(`\n4-5. État des exercices et exercices corrigés d'abord (${suffixe})`)
  await bloc(async () => {
    const t0 = Date.parse(MAINTENANT) - 3600e3
    const etat = {
      'parcours:4e/statistique-descriptive': parcours(['vocabulaire', 'frequences'], 'histogramme'),
      'parcours:derniere-etape': { '4e': { chapitre: 'statistique-descriptive', section: 'histogramme', quand: Date.parse(MAINTENANT) } },
      'suivi:essais:v1': { v: 1, g: { gen30: [{ t: t0, e: 'or' }], gen111: [{ t: t0, e: 'oo' }] } },
    }
    const c = await contexte(b, { etat })
    const { page } = c
    await aller(page, base, `${STAT}#frequences`)
    const etats = await page.locator('.etape-active .carte-atoi .ge-etat').allInnerTexts()
    v(etats.some((x) => /à revoir/.test(x)) && etats.some((x) => /réussi/.test(x)), `cartes « À toi » du point 1 : ${etats.map((x) => x.replace('État : ', '')).join(', ')}`)
    await page.locator('.etape-active .carte-atoi').first().scrollIntoViewIfNeeded()
    await capture(page, `04a-carte-a-toi-etat-${suffixe}`)
    await aller(page, base, `${STAT}#entrainer`)
    const premier = page.locator('#panneau-entrainer .carte-atoi').first()
    const boite = await premier.boundingBox()
    const vh = page.viewportSize().height
    v(!!boite && boite.y < vh, `onglet Exercices : un exercice corrigé visible sur le premier écran (haut à ${Math.round(boite?.y ?? -1)} px, écran ${vh} px)`)
    const tete = (await page.locator('#panneau-entrainer h2').first().innerText()).trim()
    v(tete === 'Pour commencer', `onglet Exercices : commence par « ${tete} »`)
    const commencer = (await page.locator('.entrainer-commencer').innerText().catch(() => '')).replace(/\s+/g, ' ')
    v(/gen30/.test(commencer) && /gen31/.test(commencer), 'Pour commencer : gen30 (à revoir) puis gen31 (le point où tu en es)')
    const ordre = await page.evaluate(() => {
      const p = document.getElementById('panneau-entrainer')
      const f = p?.querySelector('.export-section')
      const e = p?.querySelector('.entrainer-etapes')
      return f && e ? f.getBoundingClientRect().top > e.getBoundingClientRect().top : false
    })
    v(ordre, 'onglet Exercices : la feuille à imprimer vient après les exercices')
    v((await page.locator('#panneau-entrainer .carte-atoi .ge-etat').count()) > 5, 'onglet Exercices : chaque carte porte son état')
    await capture(page, `05a-onglet-exercices-${suffixe}`)
    await aller(page, base, `/entrainer?niveau=4e&chapitre=statistique-descriptive`)
    const h2 = (await page.locator('main h2').first().innerText()).trim()
    v(h2 === 'Un exercice corrigé tout de suite', `/entrainer commence par « ${h2} »`)
    const premiereLigne = await page.locator('.ge-ent-gen').first().innerText()
    v(/gen30/.test(premiereLigne) && /à revoir/.test(premiereLigne), 'à revoir en tête')
    const deuxieme = await page.locator('.ge-ent-gen').nth(1).innerText()
    v(/gen31/.test(deuxieme), `puis le point où l'élève en est (point 2, gen31) : « ${deuxieme.replace(/\s+/g, ' ')} »`)
    const bLigne = await page.locator('.ge-ent-gen').first().boundingBox()
    v(!!bLigne && bLigne.y + bLigne.height < vh, 'premier écran de /entrainer : un exercice corrigé visible')
    await capture(page, `05b-entrainer-${suffixe}`)
    await fin(c)
  })

  // 6. Teste-toi sur les points lus.
  console.log(`\n6. « Teste-toi » sur les points lus (${suffixe})`)
  await bloc(async () => {
    const c = await contexte(b, { etat: { 'parcours:4e/statistique-descriptive': parcours(['frequences'], 'frequences') } })
    const { page } = c
    await aller(page, base, `${STAT}#reviser`)
    const tete = (await page.locator('.teste-toi-tete').innerText()).replace(/\s+/g, ' ')
    v(/1 \/ 4\b/.test(tete), `seulement les cartes du point lu : « ${tete} »`)
    v(/points que tu as lus/.test(await page.locator('.teste-toi-portee').innerText().catch(() => '')), 'une phrase dit quelles cartes')
    await capture(page, `06a-teste-toi-points-lus-${suffixe}`)
    if (verif) {
      await page.locator('.teste-toi-bascule').click()
      const tout = await page.locator('.teste-toi-tete').innerText()
      v(/1 \/ 51\b/.test(tout), `« Tout le chapitre (51 cartes) » reste possible : « ${tout.replace(/\s+/g, ' ')} »`)
    }
    await fin(c)
  })
  await bloc(async () => {
    const c = await contexte(b)
    const { page } = c
    await aller(page, base, `${STAT}#reviser`)
    const t = await page.locator('.teste-toi-portee').innerText().catch(() => '')
    const tete1 = await page.locator('.teste-toi-tete').innerText()
    v(/pas encore lu de point/.test(t) && /1 \/ \d+\b/.test(tete1), `aucun point lu : cartes du point 1 et une phrase qui le dit (« ${t.replace(/\s+/g, ' ')} » · « ${tete1.replace(/\s+/g, ' ')} »)`)
    await fin(c)
  })

  // 7 + 8. Plan : noms d'exercices, temps tenu ; « Interro blanche ».
  console.log(`\n7-8. Plan de révision et noms (${suffixe})`)
  await bloc(async () => {
    const plan = { debut: '2026-12-14', interro: '2026-12-21', minutes: 15, jourLibre: null, niveau: '4e', etapes: STAT_TOUTES.map((s) => `statistique-descriptive#${s}`), faites: [] }
    const c = await contexte(b, { etat: { 'suivi:plan:v1': plan } })
    const { page } = c
    await aller(page, base, '/suivi/plan')
    const main = (await page.locator('main').innerText()).replace(/[\u00a0\u202f]/g, ' ')
    v(/« [^»]+ » \(gen\d+\)/.test(main), `tâche : nom de l’exercice et son code (${(main.match(/[^\n]*gen\d+[^\n]*/) || ['aucun code'])[0]})`)
    const minutes = await page.locator('.plan-jour-titre, #plan-aujourdhui').allInnerTexts()
    const valeurs = minutes.map((x) => Number((/(\d+)\s*min/i.exec(x.replace(/[\u00a0\u202f]/g, ' ')) ?? [])[1])).filter((n) => n > 0)
    const plus = valeurs.filter((n) => n > 15)
    v(plus.every((n) => n === 20), `jours prévus : ${valeurs.join(', ')} min (seul au-delà de 15 : l’interro blanche, 20 min)`)
    v(/Ce jour-là, compte environ 20 min/.test(main), 'le jour de l’interro blanche, c’est dit : « Ce jour-là, compte environ 20 min. »')
    v(/interro blanche/i.test(main) && !/valuation blanche/.test(main), '« Interro blanche », plus « Évaluation blanche »')
    await capture(page, `07-plan-noms-temps-${suffixe}`, { plein: true })
    await fin(c)
  })
  await bloc(async () => {
    const c = await contexte(b)
    const { page } = c
    await aller(page, base, `${STAT}#entrainer`)
    const t = await page.locator('#panneau-entrainer').innerText()
    v(/Créer une feuille ou une interro blanche/.test(t) && !/Me préparer à l/.test(t), 'onglet Exercices : « Créer une feuille ou une interro blanche »')
    await page.locator('#panneau-entrainer .export-section').scrollIntoViewIfNeeded()
    await capture(page, `08a-nom-assistant-${suffixe}`)
    await aller(page, base, `${STAT}/exercices`)
    const h1 = (await page.locator('h1').first().innerText()).trim()
    v(h1 === 'Créer une feuille ou une interro blanche', `assistant : titre « ${h1} »`)
    v(/Une interro blanche/.test(await page.locator('main, .page-tool').first().innerText()), 'assistant : « Une interro blanche »')
    await capture(page, `08b-assistant-${suffixe}`)
    await fin(c)
  })

  // 9. Recherche (ordinateur : champ toujours visible).
  console.log(`\n9. Recherche : mots du cours et codes d'exercices (${suffixe})`)
  await bloc(async () => {
    const c = await contexte(b, { mode: 'ordi' })
    const { page } = c
    await aller(page, base, '/')
    const champ = page.locator('.recherche-champ input')
    for (const [q, attendu, nom] of [
      ['individu', /mot du cours/i, '09a-recherche-mot-du-cours'],
      ['gen33', /Paramètres de position \(gen33\)|\(gen33\)/, '09b-recherche-code-gen33'],
      ['6gen13', /\(6gen13\)/, '09c-recherche-code-6gen13'],
    ]) {
      await champ.click()
      await champ.fill(q)
      await attendre(page, 500)
      const premier = await page.locator('.recherche-liste li').first().innerText().catch(() => '')
      v(attendu.test(premier), `« ${q} » → ${premier.replace(/\s+/g, ' ').slice(0, 110) || 'aucun résultat'}`)
      await capture(page, `${nom}-${suffixe}`)
    }
    if (verif) {
      await champ.fill('gen33')
      await attendre(page, 400)
      await page.keyboard.press('Enter')
      await page.waitForURL(/\/entrainement\/4e\/gen33/, { timeout: 10000 }).catch(() => {})
      v(/\/entrainement\/4e\/gen33/.test(page.url()), 'Entrée sur « gen33 » ouvre le générateur')
    }
    await fin(c)
  })

  // Ordinateur et sombre : page de chapitre terminée, onglet Exercices, plan.
  console.log(`\nOrdinateur 1280 × 800 et thème sombre (${suffixe})`)
  await bloc(async () => {
    const t0 = Date.parse(MAINTENANT) - 3600e3
    const etat = { 'parcours:4e/statistique-descriptive': parcours(STAT_TOUTES, 'revision'), 'suivi:essais:v1': { v: 1, g: { gen30: [{ t: t0, e: 'or' }] } } }
    const c = await contexte(b, { mode: 'ordi', etat })
    const { page } = c
    await aller(page, base, STAT)
    await capture(page, `10a-ordinateur-chapitre-termine-${suffixe}`)
    await aller(page, base, `${STAT}#entrainer`)
    await capture(page, `10b-ordinateur-onglet-exercices-${suffixe}`)
    const large = await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)
    v(large, 'ordinateur : aucune page plus large que l’écran')
    await fin(c)
    const s = await contexte(b, { sombre: true, etat })
    await aller(s.page, base, STAT)
    await capture(s.page, `10c-sombre-chapitre-termine-${suffixe}`)
    await aller(s.page, base, `${STAT}#entrainer`)
    await capture(s.page, `10d-sombre-onglet-exercices-${suffixe}`)
    const etroit = await s.page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)
    v(etroit, 'téléphone sombre : aucune page plus large que l’écran')
    await fin(s)
  })
  v(toutesErreurs.length === 0, `0 erreur console (${toutesErreurs.length}${toutesErreurs.length ? ' : ' + toutesErreurs.slice(0, 3).join(' | ') : ''})`)
}

/** Chromium de Playwright, sinon `@sparticuz/chromium` (même repli que `scripts/verif-projection/commun.mjs`). */
async function lancer() {
  try {
    return await chromium.launch()
  } catch {
    const { default: c } = await import('@sparticuz/chromium')
    return chromium.launch({ executablePath: await c.executablePath(), args: c.args.filter((a) => a !== '--single-process'), headless: true })
  }
}

const b = await lancer()
if (AVANT) {
  console.log(`=== Captures « avant » (${AVANT}) — rien n'est vérifié ===`)
  await scenarios(b, AVANT, 'avant', false)
}
console.log(`\n=== Vérification (${BASE}) ===`)
await scenarios(b, BASE, 'apres', true)
await b.close()
console.log(`\n${reussis} vérifications réussies, ${echecs} en échec.`)
process.exit(echecs ? 1 : 0)
