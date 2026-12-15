/*
 * Redécoupage du 4e « Cercle trigonométrique et triangles quelconques » (15/12/2026) : des données écrites AVANT, avec
 * l'ancien point `triangle` (aujourd'hui loi-sinus, loi-cosinus, quelle-formule, aire-triangle), s'affichent au bon
 * endroit. NON importé par l'application. Usage :
 *   NODE_ENV=development VITE_SUPABASE_URL=https://faux.supabase.co VITE_SUPABASE_ANON_KEY=sb_publishable_faux \
 *     npx vite build --mode test --outDir <build>
 *   PORT_VERIF=4195 node scripts/verif-revision-points/navigateur.mjs <build> [dossier des captures]
 * Faux client : `scripts/verif-espace/faux-supabase.js` + `donnees.mjs` (heure figée : vendredi 27/11/2026, 10 h).
 * Parcours :
 *  A. élève sans code (1 280 clair, 390 sombre) : adresse `#triangle` → point « loi des sinus » ; ancienne progression
 *     (« triangle » compris) → les quatre héritiers cochés ; Réviser → cartes des points 1, 6, 7, 8 et 9 ;
 *  B. élève avec le code d'une page de classe publiée AVANT (interro et séance sur « triangle », ordre des points avec
 *     « triangle » en tête et la révision masquée) : lien d'étape → bon point, ordre de la classe, plan de révision
 *     (« points 1 à 4 » : numéros de la classe) ;
 *  C. professeur : séance du carnet sur « triangle », ordre des points (0023), annotations de projection (0020) sur des blocs
 *     déplacés → progression de la classe, ordre de la page du chapitre, lanceur `?etape=triangle` (« 2 diapos annotées »).
 * 0 erreur console partout.
 */
import { mkdir } from 'node:fs/promises'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { navigateur } from '../verif-projection/commun.mjs'
import { demarrerServeur } from '../verif-espace/serveur.mjs'
import { C4C, MAINTENANT, UID, donnees } from '../verif-espace/donnees.mjs'

const ICI = dirname(fileURLToPath(import.meta.url))
const FAUX = join(ICI, '..', 'verif-espace', 'faux-supabase.js')
const BUILD = process.argv[2]
const CAPTURES = process.argv[3] || join(ICI, 'captures')
const PORT = Number(process.env.PORT_VERIF) || 4195
const BASE = `http://localhost:${PORT}`
if (!BUILD) {
  console.error('Usage : node scripts/verif-revision-points/navigateur.mjs <build> [captures]')
  process.exit(1)
}
await mkdir(CAPTURES, { recursive: true })

const SLUG = 'cercle-trigonometrique-triangles'
const CH = `/4e/${SLUG}`
const CLE = `4e/${SLUG}`
const HERITIERS = ['loi-sinus', 'loi-cosinus', 'quelle-formule', 'aire-triangle']
const CODE_4C = 'T4R9GQ'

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
    ...d.tables.seances.find((s) => s.classe_id === C4C),
    id: 'b0000000-0000-4000-8000-0000000004c9',
    date_seance: '2026-11-25',
    numero_heure: 1,
    heure_debut: '08:25',
    heure_fin: '09:15',
    chapitre: SLUG,
    parties: ['cercle', 'triangle'],
    devoir: '',
    devoir_pour: null,
    devoir_generateurs: [],
  })
  d.tables.carnet_reglages[0].ordre_points = { [CLE]: { ordre: ['triangle', 'cercle', 'identite', 'remarquables', 'associes', 'equations', 'triangulation', 'revision'], masques: ['revision'] } }
  const trait = (id) => ({ id, couleur: '#d1495b', gomme: false, points: [[200, 200], [600, 300], [900, 250]] })
  d.tables.projection_annotations = [
    {
      prof_id: UID,
      chapitre: CLE,
      classe_cle: C4C,
      format: 'json',
      donnees: JSON.stringify({ v: 1, pages: [['d:triangle:titre', [trait('t1')]], ['d:triangle:14', [trait('t2')]], ['d:triangle:47', [trait('t3')]]], blanches: {}, vues: {}, fond: 'uni', maj: Date.parse('2026-11-25T09:00:00+01:00') }),
      version: 1,
      maj: '2026-11-25T09:00:00+01:00',
    },
  ]
  // Page de classe publiée AVANT le redécoupage (ancien format d'interro : chapitre + étapes).
  const etape = { id: 'triangle', numero: 6, titre: 'Le triangle quelconque', precision: '' }
  d.tables.pages_classe.push({
    classe_id: C4C,
    proprietaire: UID,
    code: CODE_4C,
    code_cree_le: '2026-09-01T08:00:00+02:00',
    publier_interros: true,
    publier_devoirs: true,
    publier_matiere: true,
    publier_heure: false,
    publier_nom: false,
    contenu: {
      v: 1,
      interros: [{ date: '2026-12-04', type: 'interro', titre: 'Cercle trigonométrique', niveau: '4e', chapitre: SLUG, etapes: [etape], generateurs: [] }],
      devoirs: [],
      seances: [{ date: '2026-11-25', niveau: '4e', chapitre: SLUG, titre: 'Cercle trigonométrique', etapes: [{ id: 'cercle', numero: 1, titre: 'Le cercle trigonométrique', precision: '' }, etape] }],
      points: { [CLE]: { ordre: ['triangle', 'cercle', 'identite', 'remarquables', 'associes', 'equations', 'triangulation', 'revision'], masques: ['revision'] } },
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
  const init = { 'accueil:visite': '1', 'projection:visite': '1', 'accueil:annee': '4e', ...(anonyme ? {} : { 'math-belgium-auth': '{"faux":true}' }), ...local }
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
        [`parcours:${CLE}`]: JSON.stringify({ lues: ['cercle', 'triangle'], derniere: 'triangle' }),
        [`cartes:${CLE}`]: JSON.stringify({ 'triangle:0': 'su', 'triangle:3': 'revoir' }),
        'parcours:derniere-etape': JSON.stringify({ '4e': { chapitre: SLUG, section: 'triangle', quand: Date.parse(MAINTENANT) - 3600e3 } }),
      },
    })
    await page.goto(`${BASE}${CH}#triangle`)
    await page.waitForFunction(() => location.hash === '#loi-sinus', null, { timeout: 15000 }).catch(() => {})
    verifier((await page.evaluate(() => location.hash)) === '#loi-sinus', `${nom} : #triangle → #loi-sinus`)
    const titre = await page.locator('#loi-sinus h2').first().innerText().catch(() => '')
    verifier(/loi des sinus/i.test(titre) && (await page.locator('#loi-sinus h2').first().isVisible()), `${nom} : le point « loi des sinus » est affiché (« ${titre} »)`)
    await page.screenshot({ path: join(CAPTURES, `ancienne-adresse-${mobile ? 'telephone' : 'ordinateur'}.png`) })
    await page.goto(`${BASE}${CH}`)
    await page.waitForSelector('.liste-carte a.etape-lien')
    const liens = await liensCarte(page)
    verifier(liens.length === 11, `${nom} : carte de 11 points (${liens.length})`)
    verifier(JSON.stringify(liens.filter((l) => l.lue).map((l) => l.h)) === JSON.stringify(['#cercle', ...HERITIERS.map((h) => `#${h}`)]), `${nom} : ancienne progression → cercle + quatre héritiers compris (${liens.filter((l) => l.lue).map((l) => l.h)})`)
    verifier(!(await page.$('a[href$="#triangle"]')), `${nom} : aucun lien vers #triangle`)
    await page.goto(`${BASE}${CH}#reviser`)
    await page.waitForSelector('.teste-toi-portee', { timeout: 10000 }).catch(() => {})
    const portee = await page.locator('.teste-toi-portee').first().innerText().catch(() => '')
    verifier(/points 1, 6, 7, 8 et 9/.test(portee), `${nom} : Réviser → cartes des points 1, 6, 7, 8 et 9 (« ${portee.slice(0, 90)} »)`)
    verifier(erreurs.length === 0, `${nom} : 0 erreur console (${erreurs.slice(0, 3).join(' | ')})`)
    await ctx.close()
  }

  // ---------------------------------------------------------------- B. élève avec le code de la 4e C
  console.log('B. élève avec le code (page de classe publiée avant)')
  {
    const { ctx, page, erreurs } = await contexte(browser, { mobile: true, local: { 'classe:code': CODE_4C } })
    await page.goto(`${BASE}/classe`)
    await page.waitForSelector(`a[href*="${SLUG}#triangle"]`, { timeout: 15000 }).catch(() => {})
    const ancien = page.locator(`a[href*="${SLUG}#triangle"]`).first()
    verifier((await ancien.count()) > 0, 'page de classe d\'avant : lien d\'étape « #triangle » présent')
    await page.screenshot({ path: join(CAPTURES, 'page-classe-avant.png'), fullPage: false })
    const plan = await page.locator('a[href*="/suivi/plan?"]').first().getAttribute('href').catch(() => null)
    if ((await ancien.count()) > 0) {
      await ancien.click()
      await page.waitForFunction(() => location.hash === '#loi-sinus', null, { timeout: 15000 }).catch(() => {})
      verifier((await page.evaluate(() => location.pathname + location.hash)) === `${CH}#loi-sinus`, 'lien « #triangle » de la page de classe → point « loi des sinus »')
    }
    await page.goto(`${BASE}${CH}`)
    await page.waitForSelector('.liste-carte a.etape-lien')
    const liens = await liensCarte(page)
    verifier(liens[0]?.h === '#loi-sinus' && liens.slice(0, 4).map((l) => l.h).join() === HERITIERS.map((h) => `#${h}`).join(), `ordre de la classe : les quatre héritiers en tête (${liens.slice(0, 5).map((l) => l.h)})`)
    verifier(!liens.some((l) => l.h === '#revision'), 'ordre de la classe : point masqué (révision) absent pour l\'élève')
    verifier(plan !== null, `« Je prépare mon interro » présent (${plan})`)
    if (plan) {
      await page.goto(`${BASE}${plan}`)
      await page.waitForTimeout(1500)
      const texte = await page.locator('main').innerText().catch(() => '')
      // Numéros de la CLASSE (ordre des points du professeur : les quatre héritiers en tête → points 1 à 4).
      verifier(/points 1 à 4 · annoncée/.test(texte), `plan de révision : l'interro sur « triangle » porte sur les quatre héritiers, points 1 à 4 de la classe (« ${(texte.match(/[^\n]*annoncée[^\n]*/i) ?? [''])[0].slice(0, 100)} »)`)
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
      local: { [`projection-classe:${CLE}`]: C4C, 'carnet:page-classe:blocs': JSON.stringify({ ouverts: { ou: true }, vue: 'points' }) },
    })
    await page.goto(`${BASE}/carnet/classe/${C4C}`)
    await page.waitForSelector('ol.carnet-sections-prog li', { timeout: 20000 }).catch(() => {})
    const vues = await page.$$eval('ol.carnet-sections-prog li.vue', (l) => l.map((x) => x.textContent ?? ''))
    verifier(vues.length >= 5 && /sinus/i.test(vues.join()) && /aire/i.test(vues.join()), `carnet : séance « triangle » → points vus dont sinus, cosinus, formule, aire (${vues.length} : ${vues.map((v) => v.slice(0, 25)).join(' | ')})`)
    await page.screenshot({ path: join(CAPTURES, 'carnet-classe.png') })
    await page.goto(`${BASE}${CH}`)
    await page.waitForSelector('.liste-carte a.etape-lien')
    const liens = await liensCarte(page)
    verifier(liens.slice(0, 4).map((l) => l.h).join() === HERITIERS.map((h) => `#${h}`).join(), `professeur : son ordre (0023) met les héritiers en tête (${liens.slice(0, 5).map((l) => l.h)})`)
    verifier(liens.find((l) => l.h === '#revision')?.masque === true, 'professeur : l\'ancien masque (révision) reste signalé')
    await page.goto(`${BASE}${CH}?etape=triangle#projeter`)
    await page.waitForSelector('.lanceur-projection', { timeout: 20000 }).catch(() => {})
    await page.waitForFunction(() => /diapos? annotées? dans ces points|Aucune dans ces points/.test(document.body.innerText), null, { timeout: 20000 }).catch(() => {})
    const texte = await page.locator('.lanceur-projection').innerText().catch(() => '')
    verifier(/2 diapos annotées dans ces points/.test(texte), `lanceur ?etape=triangle : annotations d'avant retrouvées sur « loi des sinus » (« ${(texte.match(/[^\n]*annot[^\n]*/) ?? [''])[0]} »)`)
    const coche = await page.locator('input[type="checkbox"]:checked').evaluateAll((l) => l.map((x) => x.closest('label')?.textContent?.trim().slice(0, 40)))
    verifier(coche.some((t) => /sinus/i.test(t ?? '')), `lanceur : le point « loi des sinus » est coché (${coche.slice(0, 4).join(' | ')})`)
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
