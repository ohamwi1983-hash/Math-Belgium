/*
 * Redécoupage du 4e « Statistique descriptive à une variable » (17/12/2026 : introduction + 9 points → 15 points, synthèses
 * du manuel) : des données écrites AVANT, avec les anciens points `position` (4 héritiers, principal `mediane-quartiles`) et
 * `dispersion` (3 héritiers, principal `variance-ecart-type`), s'affichent au bon endroit ; l'ancienne introduction « Avant
 * de commencer » est devenue le point 1 `vocabulaire`, rangé en tête d'un ordre enregistré avant. Même parcours que
 * `navigateur-fonctions-reference.mjs`. NON importé par l'application. Usage :
 *   NODE_ENV=development VITE_SUPABASE_URL=https://faux.supabase.co VITE_SUPABASE_ANON_KEY=sb_publishable_faux \
 *     npx vite build --mode test --outDir <build>
 *   PORT_VERIF=4199 node scripts/verif-revision-points/navigateur-statistique.mjs <build> [dossier des captures]
 * Faux client : `scripts/verif-espace/faux-supabase.js` + `donnees.mjs` (heure figée : vendredi 27/11/2026, 10 h ; classe 4e C).
 * Parcours :
 *  A. élève sans code (1 280 clair, 390 sombre) : ancienne progression (« position », « boite ») → héritiers cochés ;
 *     adresses `#position` → médiane et quartiles, `#dispersion` → variance et écart-type ; plus d'introduction ; Réviser ;
 *  B. élève avec le code d'une page de classe publiée AVANT (interro sur l'ancien point 4, séance sur les anciens points 4
 *     et 6, ordre des points « dispersion » en tête, « revision » masqué) : lien d'étape → bon point, ordre, plan ;
 *  C. professeur : séance du carnet sur les anciens points 4 et 6, ordre des points (0023), annotations de projection
 *     (0020) sur l'ancien point 4 (titre, « L'essentiel », l'exemple « liste brute ordonnée ») → progression de la classe,
 *     ordre de la page, lanceur `?etape=position` (héritier principal coché ; 2 puis 3 diapos annotées).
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
const PORT = Number(process.env.PORT_VERIF) || 4199
const BASE = `http://localhost:${PORT}`
if (!BUILD) {
  console.error('Usage : node scripts/verif-revision-points/navigateur-statistique.mjs <build> [captures]')
  process.exit(1)
}
await mkdir(CAPTURES, { recursive: true })

const SLUG = 'statistique-descriptive'
const CH = `/4e/${SLUG}`
const CLE = `4e/${SLUG}`
const P = 'position'
const T = 'dispersion'
const HER = ['mediane-quartiles', 'polygone-cumule', 'mode', 'valeur-centrale']
const HER_T = ['etendue', 'variance-ecart-type', 'transformer-donnees']
const CODE_4C = 'T4R9GQ'
// Ancien ordre enregistré par un professeur : « dispersion » en tête, « revision » masqué.
const ORDRE_AVANT = [T, 'frequences', 'histogramme', 'moyenne', P, 'boite', 'tchebychev', 'comparaison', 'revision']
// Traduit : héritiers à la place de l'ancien point ; le point né de l'introduction (« vocabulaire ») en tête, car aucun point
// ne le précède dans le site. Vu par l'élève : sans le point masqué.
const ORDRE_CLASSE = ['vocabulaire', ...HER_T, 'frequences', 'histogramme', 'moyenne', ...HER, 'boite', 'tchebychev', 'comparaison']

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
    id: 'b0000000-0000-4000-8000-0000000004c8',
    date_seance: '2026-11-25',
    numero_heure: 1,
    heure_debut: '08:25',
    heure_fin: '09:15',
    chapitre: SLUG,
    parties: [P, T],
    devoir: '',
    devoir_pour: null,
    devoir_generateurs: [],
  })
  d.tables.carnet_reglages[0].ordre_points = { [CLE]: { ordre: ORDRE_AVANT, masques: ['revision'] } }
  const trait = (id) => ({ id, couleur: '#d1495b', gomme: false, points: [[200, 200], [600, 300], [900, 250]] })
  d.tables.projection_annotations = [
    {
      prof_id: UID,
      chapitre: CLE,
      classe_cle: C4C,
      format: 'json',
      // Titre et « L'essentiel » de l'ancien point (→ mediane-quartiles) ; exemple « liste brute ordonnée » (bloc 15 →
      // mode:2 ; un exemple résolu est une diapo).
      donnees: JSON.stringify({ v: 1, pages: [[`d:${P}:titre`, [trait('t1')]], [`d:${P}:essentiel`, [trait('t2')]], [`d:${P}:15`, [trait('t3')]]], blanches: {}, vues: {}, fond: 'uni', maj: Date.parse('2026-11-25T09:00:00+01:00') }),
      version: 1,
      maj: '2026-11-25T09:00:00+01:00',
    },
  ]
  const etape = { id: P, numero: 4, titre: 'Médiane, quartiles et mode', precision: '' }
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
      interros: [{ date: '2026-12-04', type: 'interro', titre: 'Statistique', niveau: '4e', chapitre: SLUG, etapes: [etape], generateurs: [] }],
      devoirs: [],
      seances: [{ date: '2026-11-25', niveau: '4e', chapitre: SLUG, titre: 'Statistique', etapes: [etape, { id: T, numero: 6, titre: 'Étendue, variance et écart-type', precision: '' }] }],
      points: { [CLE]: { ordre: ORDRE_AVANT, masques: ['revision'] } },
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
        [`parcours:${CLE}`]: JSON.stringify({ lues: [P, 'boite'], derniere: P }),
        [`cartes:${CLE}`]: JSON.stringify({ [`${P}:0`]: 'su', [`${P}:3`]: 'revoir', [`${T}:3`]: 'revoir' }),
        'parcours:derniere-etape': JSON.stringify({ '4e': { chapitre: SLUG, section: P, quand: Date.parse(MAINTENANT) - 3600e3 } }),
      },
    })
    await page.goto(`${BASE}${CH}`)
    await page.waitForSelector('.liste-carte a.etape-lien')
    const liens = await liensCarte(page)
    verifier(liens.length === 15, `${nom} : carte de 15 points (${liens.length})`)
    const lues = liens.filter((l) => l.lue).map((l) => l.h)
    verifier(lues.join() === ids([...HER, 'boite']), `${nom} : ancienne progression → les quatre héritiers de « position » + « boite » compris (${lues})`)
    verifier((await page.locator('.intro-section').count()) === 0, `${nom} : plus d'introduction « Avant de commencer »`)
    const anciens = await page.$$eval('a[href]', (l, slug) => l.map((x) => x.getAttribute('href')).filter((h) => ['#position', '#dispersion'].includes(h) || h.endsWith(`${slug}#position`) || h.endsWith(`${slug}#dispersion`)), SLUG)
    verifier(anciens.length === 0, `${nom} : aucun lien vers un ancien point (${anciens.join(' ')})`)
    if (!mobile) await page.screenshot({ path: join(CAPTURES, 'carte-progression-avant.png') })
    for (const [ancien, nouveau, re] of [[P, 'mediane-quartiles', /médiane et quartiles/i], [T, 'variance-ecart-type', /variance et l.écart-type/i]]) {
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
    verifier(/points 5, 6, 7, 8, 9 et 11/.test(portee), `${nom} : Réviser → cartes des points lus (héritiers de « position », « boite ») et du dernier ouvert (« variance », par l'ancienne adresse) : 5, 6, 7, 8, 9 et 11 (« ${portee.slice(0, 120)} »)`)
    verifier(erreurs.length === 0, `${nom} : 0 erreur console (${erreurs.slice(0, 3).join(' | ')})`)
    await ctx.close()
  }

  // ---------------------------------------------------------------- B. élève avec le code de la 4e C
  console.log('B. élève avec le code (page de classe publiée avant)')
  {
    const { ctx, page, erreurs } = await contexte(browser, { mobile: true, local: { 'classe:code': CODE_4C } })
    await page.goto(`${BASE}/classe`)
    await page.waitForSelector(`a[href*="${SLUG}#${P}"]`, { timeout: 15000 }).catch(() => {})
    const ancien = page.locator(`a[href*="${SLUG}#${P}"]`).first()
    verifier((await ancien.count()) > 0, `page de classe d'avant : lien d'étape « #${P} » présent`)
    await page.screenshot({ path: join(CAPTURES, 'page-classe-avant.png'), fullPage: false })
    const plan = await page.locator('a[href*="/suivi/plan?"]').first().getAttribute('href').catch(() => null)
    if ((await ancien.count()) > 0) {
      await ancien.click()
      await page.waitForFunction(() => location.hash === '#mediane-quartiles', null, { timeout: 15000 }).catch(() => {})
      verifier((await page.evaluate(() => location.pathname + location.hash)) === `${CH}#mediane-quartiles`, `lien « #${P} » de la page de classe → point « Médiane et quartiles »`)
    }
    await page.goto(`${BASE}${CH}`)
    await page.waitForSelector('.liste-carte a.etape-lien')
    const liens = await liensCarte(page)
    verifier(liens.map((l) => l.h).join() === ids(ORDRE_CLASSE), `ordre de la classe : héritiers à la place des anciens points, le point né de l'introduction en tête (${liens.map((l) => l.h)})`)
    verifier(!liens.some((l) => l.h === '#revision'), 'ordre de la classe : point masqué (révision) absent pour l\'élève')
    verifier(plan !== null, `« Je prépare mon interro » présent (${plan})`)
    if (plan) {
      await page.goto(`${BASE}${plan}`)
      await page.waitForTimeout(1500)
      const texte = await page.locator('main').innerText().catch(() => '')
      verifier(/points 8, 9, 10 et 11 · annoncée/.test(texte), `plan de révision : l'interro sur l'ancien point 4 porte sur ses quatre héritiers, points 8, 9, 10 et 11 de la classe (« ${(texte.match(/[^\n]*annoncée[^\n]*/i) ?? [''])[0].slice(0, 100)} »)`)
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
    await page.locator('.carnet-progression-resume button[aria-expanded="false"]').first().click().catch(() => {})
    await page.waitForSelector('ol.carnet-sections-prog li.vue', { timeout: 10000 }).catch(() => {})
    const vues = await page.$$eval('ol.carnet-sections-prog li.vue', (l) => l.map((x) => x.textContent ?? ''))
    const v = vues.join(' | ')
    verifier(/médiane et quartiles/i.test(v) && /polygone/i.test(v) && /étendue/i.test(v) && /transformer toutes/i.test(v) && !/vocabulaire de la statistique/i.test(v), `carnet : séance sur les anciens points 4 et 6 → leurs sept héritiers vus, pas le point né de l'introduction (${vues.length} : ${vues.map((x) => x.slice(0, 28)).join(' | ')})`)
    verifier(vues.length === 7, `carnet : 7 points vus (${vues.length})`)
    await page.screenshot({ path: join(CAPTURES, 'carnet-classe.png') })
    await page.goto(`${BASE}${CH}`)
    await page.waitForSelector('.liste-carte a.etape-lien')
    const liens = await liensCarte(page)
    verifier(liens.slice(0, 4).map((l) => l.h).join() === ids(['vocabulaire', ...HER_T]), `professeur : son ordre (0023) garde « dispersion » en tête, après le point 1 né de l'introduction (${liens.slice(0, 5).map((l) => l.h)})`)
    verifier(liens.find((l) => l.h === '#revision')?.masque === true, 'professeur : l\'ancien masque (révision) reste signalé')
    await page.goto(`${BASE}${CH}?etape=${P}#projeter`)
    await page.waitForSelector('.lanceur-projection', { timeout: 20000 }).catch(() => {})
    await page.waitForFunction(() => /diapos? annotées? dans ces points|Aucune dans ces points/.test(document.body.innerText), null, { timeout: 20000 }).catch(() => {})
    const texte = await page.locator('.lanceur-projection').innerText().catch(() => '')
    verifier(/2 diapos annotées dans ces points/.test(texte), `lanceur ?etape=${P} : 2 diapos annotées d'avant dans « Médiane et quartiles » (« ${(texte.match(/[^\n]*annotée[^\n]*/) ?? [''])[0]} »)`)
    const coche = await page.locator('input[type="checkbox"]:checked').evaluateAll((l) => l.map((x) => x.closest('label')?.textContent?.trim().slice(0, 50)))
    verifier(coche.length >= 1 && /médiane et quartiles/i.test(coche[0] ?? '') && !coche.some((t) => /^le mode/i.test(t ?? '')), `lanceur : l'héritier principal « Médiane et quartiles » est coché, seul (${coche.slice(0, 5).join(' | ')})`)
    await page.locator('label.lanceur-etape').filter({ hasText: /^\s*\d*\.?\s*Le mode/ }).first().click()
    await page.waitForFunction(() => /3 diapos annotées dans ces points/.test(document.body.innerText), null, { timeout: 10000 }).catch(() => {})
    const texte3 = await page.locator('.lanceur-projection').innerText().catch(() => '')
    verifier(/3 diapos annotées dans ces points/.test(texte3), `lanceur : avec « Le mode », les 3 diapos annotées d'avant (« ${(texte3.match(/[^\n]*annotée[^\n]*/) ?? [''])[0]} »)`)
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
