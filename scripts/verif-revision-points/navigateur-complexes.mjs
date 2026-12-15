/*
 * Redécoupage du 6e (6h) « Nombres complexes » (15/12/2026, 9 → 15 points) : des données écrites AVANT, avec les anciens
 * points `operationsbase`, `affixesracines` et `formetrigonometrique`, s'affichent au bon endroit. Même parcours que
 * `navigateur.mjs` (4e). NON importé par l'application. Usage :
 *   NODE_ENV=development VITE_SUPABASE_URL=https://faux.supabase.co VITE_SUPABASE_ANON_KEY=sb_publishable_faux \
 *     npx vite build --mode test --outDir <build>
 *   PORT_VERIF=4197 node scripts/verif-revision-points/navigateur-complexes.mjs <build> [dossier des captures]
 * Faux client : `scripts/verif-espace/faux-supabase.js` + `donnees.mjs` (heure figée : vendredi 27/11/2026, 10 h ; classe 6e B).
 * Parcours :
 *  A. élève sans code (1 280 clair, 390 sombre) : adresses `#formetrigonometrique` et `#operationsbase` → leur héritier
 *     principal ; ancienne progression → héritiers cochés ; cartes « Teste-toi » à leur nouvelle place ;
 *  B. élève avec le code d'une page de classe publiée AVANT (interro et séance sur « formetrigonometrique », ordre des points
 *     avec lui en tête et « problemesavances » masqué) : lien d'étape → bon point, ordre de la classe, plan de révision ;
 *  C. professeur : séance du carnet sur « operationsbase » et « affixesracines », ordre des points (0023), annotations de
 *     projection (0020) sur des blocs déplacés → progression de la classe, ordre de la page, lanceur `?etape=formetrigonometrique`
 *     (héritier principal coché ; 2 puis 3 diapos annotées).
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
const PORT = Number(process.env.PORT_VERIF) || 4197
const BASE = `http://localhost:${PORT}`
if (!BUILD) {
  console.error('Usage : node scripts/verif-revision-points/navigateur-complexes.mjs <build> [captures]')
  process.exit(1)
}
await mkdir(CAPTURES, { recursive: true })

const SLUG = 'nombres-complexes'
const CH = `/6e-6h/${SLUG}`
const CLE = `6e-6h/${SLUG}`
const TRIGO = ['module-argument', 'forme-exponentielle', 'proprietes-trigo']
const OPERATIONS = ['ensemble-c', 'addition', 'multiplication', 'inverse-quotient']
const ORDRE_AVANT = ['formetrigonometrique', 'operationsbase', 'affixesracines', 'equationscomplexes', 'formulemoivre', 'racinesniemes', 'transformationsplan', 'trianglescomplexes', 'problemesavances']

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
    parties: ['operationsbase', 'affixesracines'],
    cree_le: '2026-11-27T09:20:00+01:00',
    modifie_le: '2026-11-27T09:20:00+01:00',
  })
  d.tables.carnet_reglages[0].ordre_points = { [CLE]: { ordre: ORDRE_AVANT, masques: ['problemesavances'] } }
  const trait = (id) => ({ id, couleur: '#d1495b', gomme: false, points: [[200, 200], [600, 300], [900, 250]] })
  d.tables.projection_annotations = [
    {
      prof_id: UID,
      chapitre: CLE,
      classe_cle: C6B,
      format: 'json',
      // Titre et « L'essentiel » de l'ancien point (→ module-argument), exemple cos(π/12) (bloc 22 → proprietes-trigo:14).
      donnees: JSON.stringify({ v: 1, pages: [['d:formetrigonometrique:titre', [trait('t1')]], ['d:formetrigonometrique:essentiel', [trait('t2')]], ['d:formetrigonometrique:22', [trait('t3')]]], blanches: {}, vues: {}, fond: 'uni', maj: Date.parse('2026-11-25T09:00:00+01:00') }),
      version: 1,
      maj: '2026-11-25T09:00:00+01:00',
    },
  ]
  // Page de classe publiée AVANT le redécoupage (interro sur l'ancien point 4, séance sur les points 1 et 4).
  const etape = { id: 'formetrigonometrique', numero: 4, titre: 'Forme trigonométrique, module, argument', precision: '' }
  const page = d.tables.pages_classe.find((p) => p.classe_id === C6B)
  page.contenu = {
    v: 1,
    interros: [{ date: '2026-12-04', type: 'interro', titre: 'Nombres complexes', niveau: '6e-6h', chapitre: SLUG, etapes: [etape], generateurs: [] }],
    devoirs: [],
    seances: [{ date: '2026-11-25', niveau: '6e-6h', chapitre: SLUG, titre: 'Nombres complexes', etapes: [{ id: 'operationsbase', numero: 1, titre: 'Opérations de base et puissances de i', precision: '' }, etape] }],
    points: { [CLE]: { ordre: ORDRE_AVANT, masques: ['problemesavances'] } },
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
        [`parcours:${CLE}`]: JSON.stringify({ lues: ['operationsbase', 'formetrigonometrique'], derniere: 'formetrigonometrique' }),
        [`cartes:${CLE}`]: JSON.stringify({ 'operationsbase:3': 'su', 'formetrigonometrique:2': 'revoir' }),
        'parcours:derniere-etape': JSON.stringify({ '6e-6h': { chapitre: SLUG, section: 'formetrigonometrique', quand: Date.parse(MAINTENANT) - 3600e3 } }),
      },
    })
    for (const [ancien, principal, motif] of [['formetrigonometrique', 'module-argument', /module, argument/i], ['operationsbase', 'ensemble-c', /ensemble/i], ['affixesracines', 'plan-gauss', /plan de Gauss/i]]) {
      await page.goto(`${BASE}${CH}#${ancien}`)
      await page.waitForFunction((h) => location.hash === `#${h}`, principal, { timeout: 15000 }).catch(() => {})
      verifier((await page.evaluate(() => location.hash)) === `#${principal}`, `${nom} : #${ancien} → #${principal}`)
      const titre = await page.locator(`#${principal} h2`).first().innerText().catch(() => '')
      verifier(motif.test(titre) && (await page.locator(`#${principal} h2`).first().isVisible()), `${nom} : le point « ${principal} » est affiché (« ${titre} »)`)
      if (ancien === 'formetrigonometrique') await page.screenshot({ path: join(CAPTURES, `ancienne-adresse-${mobile ? 'telephone' : 'ordinateur'}.png`) })
    }
    await page.goto(`${BASE}${CH}`)
    await page.waitForSelector('.liste-carte a.etape-lien')
    const liens = await liensCarte(page)
    verifier(liens.length === 15, `${nom} : carte de 15 points (${liens.length})`)
    const lues = liens.filter((l) => l.lue).map((l) => l.h)
    verifier(lues.join() === ids([...OPERATIONS, ...TRIGO]), `${nom} : ancienne progression → héritiers des points 1 et 4 compris (${lues})`)
    verifier(!(await page.$('a[href$="#formetrigonometrique"], a[href$="#operationsbase"], a[href$="#affixesracines"]')), `${nom} : aucun lien vers un ancien point`)
    const reprendre = await page.locator('.bloc-reprendre, .ge-reprendre, [class*="reprendre"]').first().innerText().catch(() => '')
    verifier(!/formetrigonometrique|operationsbase/.test(reprendre), `${nom} : « Continuer » sans ancien id`)
    await page.goto(`${BASE}${CH}#reviser`)
    await page.waitForSelector('.teste-toi-portee', { timeout: 10000 }).catch(() => {})
    const portee = await page.locator('.teste-toi-portee').first().innerText().catch(() => '')
    // Lus d'avant (operationsbase, formetrigonometrique) → 1, 3, 4, 5 et 8, 9, 10 ; le point 2 vient d'être ouvert par `#affixesracines`.
    verifier(/points? 1 à 5 et 8 à 10|points? 1, 2, 3, 4, 5, 8, 9 et 10/.test(portee), `${nom} : Réviser → cartes des points lus 1–5, 8–10 (« ${portee.slice(0, 100)} »)`)
    verifier(erreurs.length === 0, `${nom} : 0 erreur console (${erreurs.slice(0, 3).join(' | ')})`)
    await ctx.close()
  }

  // ---------------------------------------------------------------- B. élève avec le code de la 6e B
  console.log('B. élève avec le code (page de classe publiée avant)')
  {
    const { ctx, page, erreurs } = await contexte(browser, { mobile: true, local: { 'classe:code': CODE_6B } })
    await page.goto(`${BASE}/classe`)
    await page.waitForSelector(`a[href*="${SLUG}#formetrigonometrique"]`, { timeout: 15000 }).catch(() => {})
    const ancien = page.locator(`a[href*="${SLUG}#formetrigonometrique"]`).first()
    verifier((await ancien.count()) > 0, 'page de classe d\'avant : lien d\'étape « #formetrigonometrique » présent')
    await page.screenshot({ path: join(CAPTURES, 'page-classe-avant.png'), fullPage: false })
    const plan = await page.locator('a[href*="/suivi/plan?"]').first().getAttribute('href').catch(() => null)
    if ((await ancien.count()) > 0) {
      await ancien.click()
      await page.waitForFunction(() => location.hash === '#module-argument', null, { timeout: 15000 }).catch(() => {})
      verifier((await page.evaluate(() => location.pathname + location.hash)) === `${CH}#module-argument`, 'lien « #formetrigonometrique » de la page de classe → point « Module, argument »')
    }
    await page.goto(`${BASE}${CH}`)
    await page.waitForSelector('.liste-carte a.etape-lien')
    const liens = await liensCarte(page)
    verifier(liens.slice(0, 3).map((l) => l.h).join() === ids(TRIGO), `ordre de la classe : les trois héritiers de l'ancien point 4 en tête (${liens.slice(0, 4).map((l) => l.h)})`)
    verifier(liens.slice(3, 7).map((l) => l.h).join() === ids(OPERATIONS), `ordre de la classe : puis les héritiers de l'ancien point 1 (${liens.slice(3, 8).map((l) => l.h)})`)
    verifier(!liens.some((l) => l.h === '#problemesavances'), 'ordre de la classe : point masqué (problèmes avancés) absent pour l\'élève')
    verifier(plan !== null, `« Je prépare mon interro » présent (${plan})`)
    if (plan) {
      await page.goto(`${BASE}${plan}`)
      await page.waitForTimeout(1500)
      const texte = await page.locator('main').innerText().catch(() => '')
      verifier(/points 1 à 3 · annoncée/.test(texte), `plan de révision : l'interro sur « formetrigonometrique » porte sur ses trois héritiers, points 1 à 3 de la classe (« ${(texte.match(/[^\n]*annoncée[^\n]*/i) ?? [''])[0].slice(0, 100)} »)`)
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
    // Les points du professeur commencent par les héritiers de l'ancien point 4 (pas vus) : la liste n'en montre que 3,
    // « + n points » déplie le reste.
    await page.locator('.carnet-progression-resume button[aria-expanded="false"]').first().click().catch(() => {})
    await page.waitForSelector('ol.carnet-sections-prog li.vue', { timeout: 10000 }).catch(() => {})
    const vues = await page.$$eval('ol.carnet-sections-prog li.vue', (l) => l.map((x) => x.textContent ?? ''))
    const v = vues.join(' | ')
    // 4 héritiers de « operationsbase » + 3 de « affixesracines », dont « addition » en commun : 6 points.
    verifier(vues.length === 6 && /ensemble/i.test(v) && /addition/i.test(v) && /plan de Gauss/i.test(v) && /racines carrées/i.test(v), `carnet : séance « operationsbase + affixesracines » → leurs 6 héritiers vus (${vues.length} : ${vues.map((x) => x.slice(0, 22)).join(' | ')})`)
    await page.screenshot({ path: join(CAPTURES, 'carnet-classe.png') })
    await page.goto(`${BASE}${CH}`)
    await page.waitForSelector('.liste-carte a.etape-lien')
    const liens = await liensCarte(page)
    verifier(liens.slice(0, 3).map((l) => l.h).join() === ids(TRIGO), `professeur : son ordre (0023) met les héritiers de l'ancien point 4 en tête (${liens.slice(0, 4).map((l) => l.h)})`)
    verifier(liens.find((l) => l.h === '#problemesavances')?.masque === true, 'professeur : l\'ancien masque (problèmes avancés) reste signalé')
    await page.goto(`${BASE}${CH}?etape=formetrigonometrique#projeter`)
    await page.waitForSelector('.lanceur-projection', { timeout: 20000 }).catch(() => {})
    await page.waitForFunction(() => /diapos? annotées? dans ces points|Aucune dans ces points/.test(document.body.innerText), null, { timeout: 20000 }).catch(() => {})
    // `?etape=` = UN point choisi (bouton « Projeter » du tableau de bord) → l'héritier principal seul ; titre et « L'essentiel »
    // « module et argument » y sont (2 diapos annotées), l'exemple cos(π/12) est dans « propriétés » (point 3 du professeur).
    const texte = await page.locator('.lanceur-projection').innerText().catch(() => '')
    verifier(/2 diapos annotées dans ces points/.test(texte), `lanceur ?etape=formetrigonometrique : 2 diapos annotées d'avant dans « module et argument » (« ${(texte.match(/[^\n]*annotée[^\n]*/) ?? [''])[0]} »)`)
    const coche = await page.locator('input[type="checkbox"]:checked').evaluateAll((l) => l.map((x) => x.closest('label')?.textContent?.trim().slice(0, 50)))
    verifier(coche.length >= 1 && /module et argument/i.test(coche[0] ?? '') && !coche.some((t) => /exponentielle|produit et quotient/i.test(t ?? '')), `lanceur : l'héritier principal « module et argument » est coché, seul (${coche.slice(0, 5).join(' | ')})`)
    await page.locator('label').filter({ hasText: /produit et quotient/i }).first().click()
    await page.waitForFunction(() => /3 diapos annotées dans ces points/.test(document.body.innerText), null, { timeout: 10000 }).catch(() => {})
    const texte3 = await page.locator('.lanceur-projection').innerText().catch(() => '')
    verifier(/3 diapos annotées dans ces points/.test(texte3), `lanceur : avec « produit et quotient », les 3 diapos annotées d'avant (« ${(texte3.match(/[^\n]*annotée[^\n]*/) ?? [''])[0]} »)`)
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
