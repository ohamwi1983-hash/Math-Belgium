/*
 * Redécoupage du 6e (6h) « Variables aléatoires et lois de probabilités » (16/12/2026, 8 → 13 points, synthèses du
 * manuel) : des données écrites AVANT, avec les anciens points `variablesdiscretes` (4 héritiers), `loibinomiale`
 * (→ `bernoulli-binomiale`), `loinormale` (3 héritiers) et `extensionsbayes` (2 héritiers), s'affichent au bon endroit. Même
 * parcours que le script de l'analyse combinatoire. NON importé par l'application. Usage :
 *   NODE_ENV=development VITE_SUPABASE_URL=https://faux.supabase.co VITE_SUPABASE_ANON_KEY=sb_publishable_faux \
 *     npx vite build --mode test --outDir <build>
 *   PORT_VERIF=4199 node scripts/verif-revision-points/navigateur-variables-aleatoires.mjs <build> [dossier des captures]
 * Faux client : `scripts/verif-espace/faux-supabase.js` + `donnees.mjs` (heure figée : vendredi 27/11/2026, 10 h ; classe 6e B).
 * Parcours :
 *  A. élève sans code (1 280 clair, 390 sombre) : ancienne progression (« variablesdiscretes », « loipoisson ») → héritiers
 *     cochés ; adresses des quatre anciens points → leur héritier principal ; Réviser ;
 *  B. élève avec le code d'une page de classe publiée AVANT (interro sur l'ancien point 1, séance sur les anciens points 1
 *     et 6, ordre des points = l'ancien ordre du site, « loipoisson » masqué) : lien d'étape → bon point, ordre de la
 *     classe, plan ;
 *  C. professeur : séance du carnet sur les anciens points 1 et 6, ordre des points (0023), annotations de projection (0020)
 *     sur des blocs déplacés (dont un de l'ancien point 6) → progression de la classe, ordre de la page, lanceur
 *     `?etape=variablesdiscretes` (héritier principal coché ; 2 puis 3 diapos annotées).
 * 0 erreur console partout.
 */
import { mkdir } from 'node:fs/promises'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { navigateur } from '../verif-projection/commun.mjs'
import { demarrerServeur } from '../verif-espace/serveur.mjs'
import { C6B, CODE_6B, MAINTENANT, UID, donnees } from '../verif-espace/donnees.mjs'

const ICI = dirname(fileURLToPath(import.meta.url))
const FAUX = join(ICI, '..', 'verif-espace', 'faux-supabase.js')
const BUILD = process.argv[2]
const CAPTURES = process.argv[3] || join(ICI, 'captures')
const PORT = Number(process.env.PORT_VERIF) || 4199
const BASE = `http://localhost:${PORT}`
if (!BUILD) {
  console.error('Usage : node scripts/verif-revision-points/navigateur-variables-aleatoires.mjs <build> [captures]')
  process.exit(1)
}
await mkdir(CAPTURES, { recursive: true })

const SLUG = 'variables-aleatoires'
const CH = `/6e-6h/${SLUG}`
const CLE = `6e-6h/${SLUG}`
const VD = 'variablesdiscretes'
const BI = 'loibinomiale'
const NO = 'loinormale'
const EX = 'extensionsbayes'
const DISCRETES = ['loi-et-repartition', 'esperance-ecart-type', 'uniforme-discrete', 'bernoulli-binomiale']
const NORMALE = ['courbe-de-gauss', 'calculer-avec-phi', 'tester-normalite']
// Ordre de la classe une fois traduit : héritiers de l'ancien point 1 (le point 4 compris, sans doublon pour l'ancien
// point 2), puis les points gardés 5 à 7, les héritiers de l'ancien point 6, puis ceux du 7 ; « loipoisson » masqué.
const ORDRE_CLASSE = [...DISCRETES, 'variablecontinue', 'discreteoucontinue', 'loiuniformecontinue', ...NORMALE, 'binomiale-vers-normale', 'epreuves-composees-bayes']
// L'ancien ordre du site, enregistré tel quel par un professeur qui avait masqué « loipoisson ».
const ORDRE_AVANT = [VD, BI, 'variablecontinue', 'discreteoucontinue', 'loiuniformecontinue', NO, EX, 'loipoisson']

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
  const modele = d.tables.seances.find((s) => s.classe_id === C6B)
  d.tables.seances.push({
    ...modele,
    id: 'b0000000-0000-4000-8000-0000000006c9',
    date_seance: '2026-11-27',
    numero_heure: 1,
    heure_debut: '08:25',
    heure_fin: '09:15',
    chapitre: SLUG,
    parties: [VD, NO],
    cree_le: '2026-11-27T09:20:00+01:00',
    modifie_le: '2026-11-27T09:20:00+01:00',
  })
  d.tables.carnet_reglages[0].ordre_points = { [CLE]: { ordre: ORDRE_AVANT, masques: ['loipoisson'] } }
  const trait = (id) => ({ id, couleur: '#d1495b', gomme: false, points: [[200, 200], [600, 300], [900, 250]] })
  d.tables.projection_annotations = [
    {
      prof_id: UID,
      chapitre: CLE,
      classe_cle: C6B,
      format: 'json',
      // Titre et « L'essentiel » de l'ancien point 1 (→ loi-et-repartition) ; exemple « P(X ≤ 65), P(X ≥ 65), P(X ≤ 35) »
      // de l'ancien point 6 (bloc 22 → calculer-avec-phi:9).
      donnees: JSON.stringify({ v: 1, pages: [[`d:${VD}:titre`, [trait('t1')]], [`d:${VD}:essentiel`, [trait('t2')]], [`d:${NO}:22`, [trait('t3')]]], blanches: {}, vues: {}, fond: 'uni', maj: Date.parse('2026-11-25T09:00:00+01:00') }),
      version: 1,
      maj: '2026-11-25T09:00:00+01:00',
    },
  ]
  // Page de classe publiée AVANT le redécoupage (interro sur l'ancien point 1, séance sur les points 1 et 6).
  const etape = { id: VD, numero: 1, titre: 'Variables aléatoires discrètes et espérance', precision: '' }
  const page = d.tables.pages_classe.find((p) => p.classe_id === C6B)
  page.contenu = {
    v: 1,
    interros: [{ date: '2026-12-04', type: 'interro', titre: 'Variables aléatoires', niveau: '6e-6h', chapitre: SLUG, etapes: [etape], generateurs: [] }],
    devoirs: [],
    seances: [{ date: '2026-11-25', niveau: '6e-6h', chapitre: SLUG, titre: 'Variables aléatoires', etapes: [etape, { id: NO, numero: 6, titre: 'Loi normale', precision: '' }] }],
    points: { [CLE]: { ordre: ORDRE_AVANT, masques: ['loipoisson'] } },
  }
  page.publie_le = '2026-11-25T18:00:00+01:00'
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
  const init = { 'accueil:visite': '1', 'projection:visite': '1', 'accueil:annee': '6e-6h', ...(anonyme ? {} : { 'math-belgium-auth': '{"faux":true}' }), ...local }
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
        [`parcours:${CLE}`]: JSON.stringify({ lues: [VD, 'loipoisson'], derniere: VD }),
        [`cartes:${CLE}`]: JSON.stringify({ [`${VD}:2`]: 'su', [`${NO}:3`]: 'revoir' }),
        'parcours:derniere-etape': JSON.stringify({ '6e-6h': { chapitre: SLUG, section: VD, quand: Date.parse(MAINTENANT) - 3600e3 } }),
      },
    })
    // Carte AVANT toute visite : seuls les héritiers de la progression d'avant sont cochés.
    await page.goto(`${BASE}${CH}`)
    await page.waitForSelector('.liste-carte a.etape-lien')
    const liens = await liensCarte(page)
    verifier(liens.length === 13, `${nom} : carte de 13 points (${liens.length})`)
    const lues = liens.filter((l) => l.lue).map((l) => l.h)
    const attendues = [...DISCRETES, 'loipoisson']
    verifier(lues.join() === ids(attendues), `${nom} : ancienne progression → héritiers de l'ancien point 1 + « loipoisson » compris (${lues})`)
    verifier(!(await page.$(`a[href$="#${VD}"], a[href$="#${BI}"], a[href$="#${NO}"], a[href$="#${EX}"]`)), `${nom} : aucun lien vers un ancien point`)
    const reprendre = await page.locator('.bloc-reprendre, .ge-reprendre, [class*="reprendre"]').first().innerText().catch(() => '')
    verifier(!/variablesdiscretes|loibinomiale|loinormale|extensionsbayes/.test(reprendre), `${nom} : « Continuer » sans ancien id`)
    if (!mobile) await page.screenshot({ path: join(CAPTURES, 'carte-progression-avant.png') })
    for (const [ancien, principal, motif] of [[VD, 'loi-et-repartition', /fonction de répartition/i], [BI, 'bernoulli-binomiale', /Bernoulli/i], [NO, 'courbe-de-gauss', /loi normale/i], [EX, 'epreuves-composees-bayes', /Bayes/i]]) {
      await page.goto(`${BASE}${CH}#${ancien}`)
      await page.waitForFunction((h) => location.hash === `#${h}`, principal, { timeout: 15000 }).catch(() => {})
      verifier((await page.evaluate(() => location.hash)) === `#${principal}`, `${nom} : #${ancien} → #${principal}`)
      const titre = await page.locator(`#${principal} h2`).first().innerText().catch(() => '')
      verifier(motif.test(titre) && (await page.locator(`#${principal} h2`).first().isVisible()), `${nom} : le point « ${principal} » est affiché (« ${titre} »)`)
      if (ancien === NO) await page.screenshot({ path: join(CAPTURES, `ancienne-adresse-${mobile ? 'telephone' : 'ordinateur'}.png`) })
    }
    await page.goto(`${BASE}${CH}#reviser`)
    await page.waitForSelector('.teste-toi-portee', { timeout: 10000 }).catch(() => {})
    const portee = await page.locator('.teste-toi-portee').first().innerText().catch(() => '')
    // Lus d'avant → points 1 à 4 et 13 ; le point 12 vient d'être ouvert par `#extensionsbayes` (dernière adresse visitée).
    verifier(/points 1, 2, 3, 4, 12 et 13/.test(portee), `${nom} : Réviser → cartes des points lus et ouvert 1–4, 12, 13 (« ${portee.slice(0, 120)} »)`)
    verifier(erreurs.length === 0, `${nom} : 0 erreur console (${erreurs.slice(0, 3).join(' | ')})`)
    await ctx.close()
  }

  // ---------------------------------------------------------------- B. élève avec le code de la 6e B
  console.log('B. élève avec le code (page de classe publiée avant)')
  {
    const { ctx, page, erreurs } = await contexte(browser, { mobile: true, local: { 'classe:code': CODE_6B } })
    await page.goto(`${BASE}/classe`)
    await page.waitForSelector(`a[href*="${SLUG}#${VD}"]`, { timeout: 15000 }).catch(() => {})
    const ancien = page.locator(`a[href*="${SLUG}#${VD}"]`).first()
    verifier((await ancien.count()) > 0, `page de classe d'avant : lien d'étape « #${VD} » présent`)
    await page.screenshot({ path: join(CAPTURES, 'page-classe-avant.png'), fullPage: false })
    const plan = await page.locator('a[href*="/suivi/plan?"]').first().getAttribute('href').catch(() => null)
    if ((await ancien.count()) > 0) {
      await ancien.click()
      await page.waitForFunction(() => location.hash === '#loi-et-repartition', null, { timeout: 15000 }).catch(() => {})
      verifier((await page.evaluate(() => location.pathname + location.hash)) === `${CH}#loi-et-repartition`, `lien « #${VD} » de la page de classe → point « Loi et répartition »`)
    }
    await page.goto(`${BASE}${CH}`)
    await page.waitForSelector('.liste-carte a.etape-lien')
    const liens = await liensCarte(page)
    verifier(liens.slice(0, 4).map((l) => l.h).join() === ids(DISCRETES), `ordre de la classe : les quatre héritiers de l'ancien point 1 en tête (${liens.slice(0, 5).map((l) => l.h)})`)
    verifier(liens.map((l) => l.h).join() === ids(ORDRE_CLASSE), `ordre de la classe : puis les points gardés et les héritiers des anciens points 6 et 7, 12 points (${liens.map((l) => l.h)})`)
    verifier(!liens.some((l) => l.h === '#loipoisson'), 'ordre de la classe : point masqué (loi de Poisson) absent pour l\'élève')
    verifier(plan !== null, `« Je prépare mon interro » présent (${plan})`)
    if (plan) {
      await page.goto(`${BASE}${plan}`)
      await page.waitForTimeout(1500)
      const texte = await page.locator('main').innerText().catch(() => '')
      verifier(/points 1 à 4 · annoncée/.test(texte), `plan de révision : l'interro sur l'ancien point 1 porte sur ses quatre héritiers, points 1 à 4 de la classe (« ${(texte.match(/[^\n]*annoncée[^\n]*/i) ?? [''])[0].slice(0, 100)} »)`)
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
      local: { [`projection-classe:${CLE}`]: C6B, 'carnet:page-classe:blocs': JSON.stringify({ ouverts: { ou: true }, vue: 'points' }) },
    })
    await page.goto(`${BASE}/carnet/classe/${C6B}`)
    await page.waitForSelector('ol.carnet-sections-prog li', { timeout: 20000 }).catch(() => {})
    // La liste n'en montre que quelques-uns : « + n points » déplie le reste.
    await page.locator('.carnet-progression-resume button[aria-expanded="false"]').first().click().catch(() => {})
    await page.waitForSelector('ol.carnet-sections-prog li.vue', { timeout: 10000 }).catch(() => {})
    const vues = await page.$$eval('ol.carnet-sections-prog li.vue', (l) => l.map((x) => x.textContent ?? ''))
    const v = vues.join(' | ')
    // 4 héritiers de « variablesdiscretes » + 3 de « loinormale » : 7 points.
    verifier(vues.length === 7 && /répartition/i.test(v) && /espérance/i.test(v) && /binomiale/i.test(v) && /cloche/i.test(v) && /distribution/i.test(v), `carnet : séance sur les anciens points 1 et 6 → leurs 7 héritiers vus (${vues.length} : ${vues.map((x) => x.slice(0, 22)).join(' | ')})`)
    await page.screenshot({ path: join(CAPTURES, 'carnet-classe.png') })
    await page.goto(`${BASE}${CH}`)
    await page.waitForSelector('.liste-carte a.etape-lien')
    const liens = await liensCarte(page)
    verifier(liens.slice(0, 4).map((l) => l.h).join() === ids(DISCRETES), `professeur : son ordre (0023) met les héritiers de l'ancien point 1 en tête (${liens.slice(0, 5).map((l) => l.h)})`)
    verifier(liens.find((l) => l.h === '#loipoisson')?.masque === true, 'professeur : l\'ancien masque (loi de Poisson) reste signalé')
    await page.goto(`${BASE}${CH}?etape=${VD}#projeter`)
    await page.waitForSelector('.lanceur-projection', { timeout: 20000 }).catch(() => {})
    await page.waitForFunction(() => /diapos? annotées? dans ces points|Aucune dans ces points/.test(document.body.innerText), null, { timeout: 20000 }).catch(() => {})
    // `?etape=` = UN point choisi → l'héritier principal seul ; titre et « L'essentiel » y sont (2 diapos annotées),
    // l'exemple de l'ancien point 6 est dans « Calculer une probabilité avec une loi normale ».
    const texte = await page.locator('.lanceur-projection').innerText().catch(() => '')
    verifier(/2 diapos annotées dans ces points/.test(texte), `lanceur ?etape=${VD} : 2 diapos annotées d'avant dans « Loi et répartition » (« ${(texte.match(/[^\n]*annotée[^\n]*/) ?? [''])[0]} »)`)
    const coche = await page.locator('input[type="checkbox"]:checked').evaluateAll((l) => l.map((x) => x.closest('label')?.textContent?.trim().slice(0, 50)))
    verifier(coche.length >= 1 && /répartition/i.test(coche[0] ?? '') && !coche.some((t) => /espérance|binomiale|uniforme|normale/i.test(t ?? '')), `lanceur : l'héritier principal « Loi et répartition » est coché, seul (${coche.slice(0, 5).join(' | ')})`)
    await page.locator('label').filter({ hasText: /Calculer une probabilité avec une loi normale|Calculer avec Φ/i }).first().click()
    await page.waitForFunction(() => /3 diapos annotées dans ces points/.test(document.body.innerText), null, { timeout: 10000 }).catch(() => {})
    const texte3 = await page.locator('.lanceur-projection').innerText().catch(() => '')
    verifier(/3 diapos annotées dans ces points/.test(texte3), `lanceur : avec « Calculer avec Φ », les 3 diapos annotées d'avant (« ${(texte3.match(/[^\n]*annotée[^\n]*/) ?? [''])[0]} »)`)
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
