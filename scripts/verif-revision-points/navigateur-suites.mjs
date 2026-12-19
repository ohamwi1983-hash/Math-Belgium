/*
 * Redécoupage du 5e (4h) « Suites » (19/12/2026 : 6 points → 14 points, synthèses du manuel) : des données écrites AVANT,
 * avec les anciens points `suites-geometriques` (5 héritiers, principal `geometrique-formule`) et `convergence` (3 héritiers,
 * principal `limite-convergence`), s'affichent au bon endroit. Même parcours que `navigateur-composees.mjs`.
 * NON importé par l'application. Usage :
 *   NODE_ENV=development VITE_SUPABASE_URL=https://faux.supabase.co VITE_SUPABASE_ANON_KEY=sb_publishable_faux \
 *     npx vite build --mode test --outDir <build>
 *   PORT_VERIF=4199 node scripts/verif-revision-points/navigateur-suites.mjs <build> [dossier des captures]
 * Faux client : `scripts/verif-espace/faux-supabase.js` + `donnees.mjs` (heure figée : vendredi 27/11/2026, 10 h ; classe 5e A,
 * qui a déjà deux séances sur les « Suites » : anciens points 1 puis 2).
 * Parcours :
 *  A. élève sans code (1 280 clair, 390 sombre) : ancienne progression (« suites-geometriques », « comparaison-suites ») →
 *     héritiers cochés ; adresses `#suites-geometriques` → suite géométrique, `#convergence` → limite ; Réviser ;
 *  B. élève avec le code d'une page de classe publiée AVANT (interro sur l'ancien point 2, séance sur les anciens points 2
 *     et 3, ordre des points « convergence » en tête, « problemes-classiques » masqué) : lien d'étape → bon point, ordre, plan ;
 *  C. professeur : séance du carnet sur les anciens points 2 et 3, ordre des points (0023), annotations de projection (0020)
 *     sur l'ancien point 2 (titre, « L'essentiel », l'exemple « retrouver la raison », l'exemple « somme des 8 premiers
 *     termes ») → progression de la classe, ordre de la page, lanceur `?etape=suites-geometriques` (héritier principal coché ;
 *     3 puis 4 diapos annotées).
 * 0 erreur console partout.
 */
import { mkdir } from 'node:fs/promises'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { navigateur } from '../verif-projection/commun.mjs'
import { demarrerServeur } from '../verif-espace/serveur.mjs'
import { C5A, CODE_5A, MAINTENANT, UID, donnees } from '../verif-espace/donnees.mjs'

const ICI = dirname(fileURLToPath(import.meta.url))
const FAUX = join(ICI, '..', 'verif-espace', 'faux-supabase.js')
const BUILD = process.argv[2]
const CAPTURES = process.argv[3] || join(ICI, 'captures')
const PORT = Number(process.env.PORT_VERIF) || 4199
const BASE = `http://localhost:${PORT}`
if (!BUILD) {
  console.error('Usage : node scripts/verif-revision-points/navigateur-suites.mjs <build> [captures]')
  process.exit(1)
}
await mkdir(CAPTURES, { recursive: true })

const SLUG = 'suites'
const CH = `/5e-4h/${SLUG}`
const CLE = `5e-4h/${SLUG}`
const P = 'suites-geometriques'
const T = 'convergence'
const HER = ['suite-numerique', 'geometrique-formule', 'pourcentages-raison', 'somme-geometrique', 'inconnue-geometrique']
const HER_T = ['limite-convergence', 'somme-infinie-geometrique', 'comparer-degres']
// Ancien ordre enregistré par un professeur : « convergence » en tête, « problemes-classiques » masqué.
const ORDRE_AVANT = [T, P, 'suites-arithmetiques', 'problemes-classiques', 'comparaison-suites', 'recurrente-affine']
// Traduit : les héritiers à la place de l'ancien point (sans doublon : « suite-numerique », héritier des suites arithmétiques
// ET géométriques, une fois, au rang du premier cité). Vu par l'élève : sans le point masqué.
const ORDRE_CLASSE = [...HER_T, ...HER, 'arithmetique-formule', 'somme-arithmetique', 'inconnue-arithmetique', 'comparaison-suites', 'recurrente-affine']

let ok = 0
const echecs = []
function verifier(cond, quoi) {
  if (cond) ok++
  else {
    echecs.push(quoi)
    console.log(`  ✗ ${quoi}`)
  }
}

function tables() {
  const d = donnees()
  d.tables.seances.push({
    ...d.tables.seances.find((s) => s.classe_id === C5A),
    id: 'b0000000-0000-4000-8000-0000000005c8',
    date_seance: '2026-11-26',
    numero_heure: 1,
    heure_debut: '08:25',
    heure_fin: '09:15',
    chapitre: SLUG,
    parties: [P, T],
    devoir: '',
    devoir_pour: null,
    devoir_generateurs: [],
    evaluation_type: null,
    evaluation_parties: [],
    evaluation_evenement: null,
  })
  d.tables.carnet_reglages[0].ordre_points = { [CLE]: { ordre: ORDRE_AVANT, masques: ['problemes-classiques'] } }
  const trait = (id) => ({ id, couleur: '#d1495b', gomme: false, points: [[200, 200], [600, 300], [900, 250]] })
  d.tables.projection_annotations = [
    {
      prof_id: UID,
      chapitre: CLE,
      classe_cle: C5A,
      format: 'json',
      // Titre et « L'essentiel » de l'ancien point (→ geometrique-formule) ; exemple « retrouver la raison » (bloc 5 →
      // geometrique-formule:6) ; exemple « somme des 8 premiers termes » (bloc 18 → somme-geometrique:4).
      donnees: JSON.stringify({ v: 1, pages: [[`d:${P}:titre`, [trait('t1')]], [`d:${P}:essentiel`, [trait('t2')]], [`d:${P}:5`, [trait('t3')]], [`d:${P}:18`, [trait('t4')]]], blanches: {}, vues: {}, fond: 'uni', maj: Date.parse('2026-11-25T09:00:00+01:00') }),
      version: 1,
      maj: '2026-11-25T09:00:00+01:00',
    },
  ]
  const etape = { id: P, numero: 2, titre: 'Suites géométriques', precision: '' }
  const pc = d.tables.pages_classe.find((x) => x.classe_id === C5A)
  Object.assign(pc, {
    contenu: {
      v: 1,
      interros: [{ date: '2026-12-04', type: 'interro', titre: 'Suites', niveau: '5e-4h', chapitre: SLUG, etapes: [etape], generateurs: [] }],
      devoirs: [],
      seances: [{ date: '2026-11-26', niveau: '5e-4h', chapitre: SLUG, titre: 'Suites', etapes: [etape, { id: T, numero: 3, titre: 'Convergence et divergence des suites', precision: '' }] }],
      points: { [CLE]: { ordre: ORDRE_AVANT, masques: ['problemes-classiques'] } },
    },
    publie_le: '2026-11-25T18:00:00+01:00',
  })
  return d
}

async function contexte(browser, { mobile = false, sombre = false, anonyme = true, local = {} } = {}) {
  const ctx = await browser.newContext({
    viewport: mobile ? { width: 390, height: 844 } : { width: 1280, height: 800 },
    deviceScaleFactor: mobile ? 3 : 1,
    isMobile: mobile,
    hasTouch: mobile,
    colorScheme: sombre ? 'dark' : 'light',
    locale: 'fr-BE',
    timezoneId: 'Europe/Brussels',
  })
  await ctx.addInitScript(`window.__MB_DONNEES__ = ${JSON.stringify(tables())}; window.__MB_OPTIONS__ = ${JSON.stringify({ anonyme })};`)
  await ctx.addInitScript({ path: FAUX })
  const init = { 'accueil:visite': '1', 'projection:visite': '1', 'accueil:annee': '5e-4h', ...(anonyme ? {} : { 'math-belgium-auth': '{"faux":true}' }), ...local }
  await ctx.addInitScript(`try { if (!sessionStorage.getItem('verif:init')) { sessionStorage.setItem('verif:init', '1'); const o = ${JSON.stringify(init)}; for (const k in o) localStorage.setItem(k, o[k]) } } catch {}`)
  const page = await ctx.newPage()
  await page.clock.setFixedTime(new Date(MAINTENANT))
  const erreurs = []
  page.on('console', (m) => {
    if (m.type() === 'error' && !/favicon|ERR_INVALID_URL|Failed to load resource|i\.ytimg|youtube/.test(m.text())) erreurs.push(m.text())
  })
  page.on('pageerror', (e) => erreurs.push(String(e)))
  return { ctx, page, erreurs }
}

const liensCarte = (page) => page.$$eval('.liste-carte a.etape-lien', (l) => l.map((a) => ({ h: a.getAttribute('href'), lue: a.classList.contains('lue'), masque: a.classList.contains('masque') })))
const ids = (l) => l.map((x) => `#${x}`).join()

const srv = await demarrerServeur(BUILD, PORT)
const browser = await navigateur()
try {
  // ---------------------------------------------------------------- A. élève sans code
  for (const [mobile, sombre] of [[false, false], [true, true]]) {
    const nom = mobile ? 'téléphone sombre' : '1 280 clair'
    console.log(`A. élève, ${nom}`)
    const { ctx, page, erreurs } = await contexte(browser, {
      mobile,
      sombre,
      local: {
        [`parcours:${CLE}`]: JSON.stringify({ lues: [P, 'comparaison-suites'], derniere: P }),
        [`cartes:${CLE}`]: JSON.stringify({ [`${P}:0`]: 'su', [`${P}:3`]: 'revoir', [`${T}:3`]: 'revoir' }),
        'parcours:derniere-etape': JSON.stringify({ '5e-4h': { chapitre: SLUG, section: P, quand: Date.parse(MAINTENANT) - 3600e3 } }),
      },
    })
    await page.goto(`${BASE}${CH}`)
    await page.waitForSelector('.liste-carte a.etape-lien')
    const liens = await liensCarte(page)
    verifier(liens.length === 14, `${nom} : carte de 14 points (${liens.length})`)
    const lues = liens.filter((l) => l.lue).map((l) => l.h)
    verifier(lues.join() === ids([...HER, 'comparaison-suites']), `${nom} : ancienne progression → les cinq héritiers de « suites-geometriques » + « comparaison-suites » compris (${lues})`)
    const ANC = ['suites-arithmetiques', 'suites-geometriques', 'convergence']
    const anciens = await page.$$eval('a[href]', (l, [slug, anc]) => l.map((x) => x.getAttribute('href')).filter((h) => anc.some((a) => h === `#${a}` || h.endsWith(`${slug}#${a}`))), [SLUG, ANC])
    verifier(anciens.length === 0, `${nom} : aucun lien vers un ancien point (${anciens.join(' ')})`)
    if (!mobile) await page.screenshot({ path: join(CAPTURES, 'carte-progression-avant.png') })
    for (const [ancien, nouveau, re] of [[P, 'geometrique-formule', /suite géométrique : raison/i], [T, 'limite-convergence', /limite d.une suite/i], ['suites-arithmetiques', 'arithmetique-formule', /suite arithmétique : raison/i]]) {
      await page.goto(`${BASE}${CH}#${ancien}`)
      await page.waitForFunction((h) => location.hash === `#${h}`, nouveau, { timeout: 15000 }).catch(() => {})
      verifier((await page.evaluate(() => location.hash)) === `#${nouveau}`, `${nom} : #${ancien} → #${nouveau}`)
      const titre = await page.locator(`#${nouveau} h2`).first().innerText().catch(() => '')
      verifier(re.test(titre) && (await page.locator(`#${nouveau} h2`).first().isVisible()), `${nom} : le point « ${nouveau} » est affiché (« ${titre} »)`)
      if (ancien === P) await page.screenshot({ path: join(CAPTURES, `ancienne-adresse-${mobile ? 'telephone' : 'ordinateur'}.png`) })
    }
    await page.goto(`${BASE}${CH}#reviser`)
    await page.waitForSelector('.teste-toi-portee', { timeout: 10000 }).catch(() => {})
    const portee = await page.locator('.teste-toi-portee').first().innerText().catch(() => '')
    verifier(/points 1, 2, 5, 6, 7, 8 et 13/.test(portee), `${nom} : Réviser → cartes des points lus (héritiers de « suites-geometriques », « comparaison-suites ») et du dernier ouvert (« suites-arithmetiques », par l'ancienne adresse) : 1, 2, 5 à 8 et 13 (« ${portee.slice(0, 120)} »)`)
    verifier(erreurs.length === 0, `${nom} : 0 erreur console (${erreurs.slice(0, 3).join(' | ')})`)
    await ctx.close()
  }

  // ---------------------------------------------------------------- B. élève avec le code de la 5e A
  console.log('B. élève avec le code (page de classe publiée avant)')
  {
    const { ctx, page, erreurs } = await contexte(browser, { mobile: true, local: { 'classe:code': CODE_5A } })
    await page.goto(`${BASE}/classe`)
    await page.waitForSelector(`a[href$="${SLUG}#${P}"]`, { timeout: 15000 }).catch(() => {})
    const ancien = page.locator(`a[href$="${SLUG}#${P}"]`).first()
    verifier((await ancien.count()) > 0, `page de classe d'avant : lien d'étape « #${P} » présent`)
    await page.screenshot({ path: join(CAPTURES, 'page-classe-avant.png'), fullPage: false })
    const plan = await page.locator('a[href*="/suivi/plan?"]').first().getAttribute('href').catch(() => null)
    if ((await ancien.count()) > 0) {
      await ancien.click()
      await page.waitForFunction(() => location.hash === '#geometrique-formule', null, { timeout: 15000 }).catch(() => {})
      verifier((await page.evaluate(() => location.pathname + location.hash)) === `${CH}#geometrique-formule`, `lien « #${P} » de la page de classe → point « Suite géométrique »`)
    }
    await page.goto(`${BASE}${CH}`)
    await page.waitForSelector('.liste-carte a.etape-lien')
    const liens = await liensCarte(page)
    verifier(liens.map((l) => l.h).join() === ids(ORDRE_CLASSE), `ordre de la classe : héritiers à la place des anciens points, « suite-numerique » une fois (${liens.map((l) => l.h)})`)
    verifier(!liens.some((l) => l.h === '#problemes-classiques'), 'ordre de la classe : point masqué (problèmes classiques) absent pour l\'élève')
    verifier(plan !== null, `« Je prépare mon interro » présent (${plan})`)
    if (plan) {
      await page.goto(`${BASE}${plan}`)
      await page.waitForTimeout(1500)
      const texte = await page.locator('main').innerText().catch(() => '')
      verifier(/points 4 à 8 · annoncée/.test(texte), `plan de révision : l'interro sur l'ancien point 2 porte sur ses cinq héritiers, points 4 à 8 de la classe (« ${(texte.match(/[^\n]*annoncée[^\n]*/i) ?? [''])[0].slice(0, 100)} »)`)
      await page.screenshot({ path: join(CAPTURES, 'plan-revision-avant.png') })
    }
    verifier(erreurs.length === 0, `élève avec code : 0 erreur console (${erreurs.slice(0, 3).join(' | ')})`)
    await ctx.close()
  }

  // ---------------------------------------------------------------- C. professeur
  console.log('C. professeur (carnet, ordre des points, annotations de projection)')
  {
    const { ctx, page, erreurs } = await contexte(browser, {
      anonyme: false,
      local: { [`projection-classe:${CLE}`]: C5A, 'carnet:page-classe:blocs': JSON.stringify({ ouverts: { ou: true }, vue: 'points' }) },
    })
    await page.goto(`${BASE}/carnet/classe/${C5A}`)
    await page.waitForSelector('ol.carnet-sections-prog li', { timeout: 20000 }).catch(() => {})
    await page.locator('.carnet-progression-resume button[aria-expanded="false"]').first().click().catch(() => {})
    await page.waitForSelector('ol.carnet-sections-prog li.vue', { timeout: 10000 }).catch(() => {})
    const vues = await page.$$eval('ol.carnet-sections-prog li.vue', (l) => l.map((x) => x.textContent ?? ''))
    const v = vues.join(' | ')
    // Séances d'avant de la 5e A : ancien point 1 (20/11), ancien point 2 (24/11) ; celle du scénario : anciens points 2 et 3.
    verifier(/suite numérique/i.test(v) && /suite arithmétique/i.test(v) && /suite géométrique/i.test(v) && /pourcentages/i.test(v) && /somme infinie/i.test(v) && /polynômes/i.test(v) && !/problèmes classiques|comparaison numérique|récurrente affine/i.test(v), `carnet : séances sur les anciens points 1, 2 et 3 → leurs onze héritiers vus, pas les points gardés (${vues.length} : ${vues.map((x) => x.slice(0, 28)).join(' | ')})`)
    verifier(vues.length === 11, `carnet : 11 points vus (${vues.length})`)
    await page.screenshot({ path: join(CAPTURES, 'carnet-classe.png') })
    await page.goto(`${BASE}${CH}`)
    await page.waitForSelector('.liste-carte a.etape-lien')
    const liens = await liensCarte(page)
    verifier(liens.slice(0, 3).map((l) => l.h).join() === ids(HER_T), `professeur : son ordre (0023) garde « convergence » (ses trois héritiers) en tête (${liens.slice(0, 4).map((l) => l.h)})`)
    verifier(liens.find((l) => l.h === '#problemes-classiques')?.masque === true, 'professeur : l\'ancien masque (problèmes classiques) reste signalé')
    await page.goto(`${BASE}${CH}?etape=${P}#projeter`)
    await page.waitForSelector('.lanceur-projection', { timeout: 20000 }).catch(() => {})
    await page.waitForFunction(() => /diapos? annotées? dans ces points|Aucune dans ces points/.test(document.body.innerText), null, { timeout: 20000 }).catch(() => {})
    const texte = await page.locator('.lanceur-projection').innerText().catch(() => '')
    verifier(/3 diapos annotées dans ces points/.test(texte), `lanceur ?etape=${P} : 3 diapos annotées d'avant dans « Suite géométrique » (« ${(texte.match(/[^\n]*annotée[^\n]*/) ?? [''])[0]} »)`)
    const coche = await page.locator('input[type="checkbox"]:checked').evaluateAll((l) => l.map((x) => x.closest('label')?.textContent?.trim().slice(0, 50)))
    verifier(coche.length >= 1 && /suite géométrique/i.test(coche[0] ?? '') && !coche.some((t) => /suite numérique|pourcentages|somme géométrique|inconnue/i.test(t ?? '')), `lanceur : l'héritier principal « Suite géométrique » est coché, seul de ses héritiers (${coche.slice(0, 5).join(' | ')})`)
    await page.locator('label.lanceur-etape').filter({ hasText: /Somme géométrique/ }).first().click()
    await page.waitForFunction(() => /4 diapos annotées dans ces points/.test(document.body.innerText), null, { timeout: 10000 }).catch(() => {})
    const texte4 = await page.locator('.lanceur-projection').innerText().catch(() => '')
    verifier(/4 diapos annotées dans ces points/.test(texte4), `lanceur : avec « Somme géométrique », les 4 diapos annotées d'avant (« ${(texte4.match(/[^\n]*annotée[^\n]*/) ?? [''])[0]} »)`)
    await page.screenshot({ path: join(CAPTURES, 'lanceur-projection.png') })
    verifier(erreurs.length === 0, `professeur : 0 erreur console (${erreurs.slice(0, 3).join(' | ')})`)
    await ctx.close()
  }
} finally {
  await browser.close()
  srv.close()
}
console.log(`\n${ok} vérifications réussies, ${echecs.length} échec(s).`)
process.exit(echecs.length ? 1 : 0)
