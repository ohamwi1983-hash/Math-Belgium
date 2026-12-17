/*
 * Redécoupage du 4e « Géométrie analytique plane » (17/12/2026, 11 → 15 points, synthèses du manuel) : des données écrites
 * AVANT, avec les anciens points `reperer` (3 héritiers, principal `vectorielle-parametriques`), `relations` (2 héritiers,
 * principal `paralleles`) et `parabole` (2 héritiers, principal `foyer-directrice`), s'affichent au bon endroit. Même parcours
 * que `navigateur.mjs` (4e « Cercle trigonométrique »). NON importé par l'application. Usage :
 *   NODE_ENV=development VITE_SUPABASE_URL=https://faux.supabase.co VITE_SUPABASE_ANON_KEY=sb_publishable_faux \
 *     npx vite build --mode test --outDir <build>
 *   PORT_VERIF=4195 node scripts/verif-revision-points/navigateur-geometrie-analytique.mjs <build> [dossier des captures]
 * Faux client : `scripts/verif-espace/faux-supabase.js` + `donnees.mjs` (heure figée : vendredi 27/11/2026, 10 h ; classe 4e C).
 * Parcours :
 *  A. élève sans code (1 280 clair, 390 sombre) : ancienne progression (« reperer », « lire-tracer ») → héritiers cochés ;
 *     adresses des trois anciens points → leur héritier principal ; Réviser ;
 *  B. élève avec le code d'une page de classe publiée AVANT (interro sur l'ancien point 1, séance sur les anciens points 1
 *     et 4, ordre des points avec « relations » en tête, « revision » masqué) : lien d'étape → bon point, ordre, plan ;
 *  C. professeur : séance du carnet sur les anciens points 1 et 4, ordre des points (0023), annotations de projection (0020)
 *     sur des blocs déplacés → progression de la classe, ordre de la page, lanceur `?etape=relations` (2 puis 3 diapos).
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
  console.error('Usage : node scripts/verif-revision-points/navigateur-geometrie-analytique.mjs <build> [captures]')
  process.exit(1)
}
await mkdir(CAPTURES, { recursive: true })

const SLUG = 'geometrie-analytique-plane'
const CH = `/4e/${SLUG}`
const CLE = `4e/${SLUG}`
const CODE_4C = 'T4R9GQ'
const RP = 'reperer'
const RE = 'relations'
const PA = 'parabole'
const H_RP = ['vectorielle-parametriques', 'equation-cartesienne', 'ecrire-equation']
const H_RE = ['paralleles', 'perpendiculaires']
const H_PA = ['foyer-directrice', 'equation-parabole']
// L'ancien ordre d'un professeur : « relations » en tête, « revision » masqué.
const ORDRE_AVANT = [RE, RP, 'lire-tracer', 'caracteristiques', 'intersection', 'distance', 'notion-lieu', 'cercle', PA, 'lieux', 'revision']
// Une fois traduit : héritiers à la place de chaque ancien point, sans doublon ; la révision masquée n'est pas montrée à l'élève.
const ORDRE_CLASSE = [...H_RE, ...H_RP, 'lire-tracer', 'caracteristiques', 'intersection', 'distance', 'notion-lieu', 'cercle', ...H_PA, 'lieux']
const ids = (l) => l.map((x) => `#${x}`).join()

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
    parties: [RP, RE],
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
      // Titre de l'ancien point « relations » (→ paralleles) ; exemple « parallèle par un point » (bloc 7 → paralleles:5) ;
      // exemple « reconnaître la relation » (bloc 9 → perpendiculaires:4). Un exemple résolu est une diapo.
      donnees: JSON.stringify({ v: 1, pages: [[`d:${RE}:titre`, [trait('t1')]], [`d:${RE}:7`, [trait('t2')]], [`d:${RE}:9`, [trait('t3')]]], blanches: {}, vues: {}, fond: 'uni', maj: Date.parse('2026-11-25T09:00:00+01:00') }),
      version: 1,
      maj: '2026-11-25T09:00:00+01:00',
    },
  ]
  // Page de classe publiée AVANT le redécoupage (interro sur l'ancien point 1, séance sur les anciens points 1 et 4).
  const etape = { id: RP, numero: 1, titre: 'Point et vecteur directeur', precision: '' }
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
      interros: [{ date: '2026-12-04', type: 'interro', titre: 'Géométrie analytique plane', niveau: '4e', chapitre: SLUG, etapes: [etape], generateurs: [] }],
      devoirs: [],
      seances: [{ date: '2026-11-25', niveau: '4e', chapitre: SLUG, titre: 'Géométrie analytique plane', etapes: [etape, { id: RE, numero: 4, titre: 'Parallèles, perpendiculaires', precision: '' }] }],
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
        [`parcours:${CLE}`]: JSON.stringify({ lues: [RP, 'lire-tracer'], derniere: RP }),
        [`cartes:${CLE}`]: JSON.stringify({ [`${RP}:0`]: 'su', [`${RE}:1`]: 'revoir' }),
        'parcours:derniere-etape': JSON.stringify({ '4e': { chapitre: SLUG, section: RP, quand: Date.parse(MAINTENANT) - 3600e3 } }),
      },
    })
    // Carte AVANT toute visite : seuls les héritiers de la progression d'avant sont cochés.
    await page.goto(`${BASE}${CH}`)
    await page.waitForSelector('.liste-carte a.etape-lien')
    const liens = await liensCarte(page)
    verifier(liens.length === 15, `${nom} : carte de 15 points (${liens.length})`)
    const lues = liens.filter((l) => l.lue).map((l) => l.h)
    verifier(lues.join() === ids(['vectorielle-parametriques', 'equation-cartesienne', 'ecrire-equation', 'lire-tracer']), `${nom} : ancienne progression → héritiers de « reperer » + « lire-tracer » compris (${lues})`)
    // Seuls les liens de CE chapitre comptent.
    const anciens = await page.$$eval('a[href]', (l, [slug, a]) => l.map((x) => x.getAttribute('href')).filter((h) => a.some((id) => h === `#${id}` || h.endsWith(`${slug}#${id}`))), [SLUG, [RP, RE, PA]])
    verifier(anciens.length === 0, `${nom} : aucun lien vers un ancien point (${anciens.join(' ')})`)
    const reprendre = await page.locator('.bloc-reprendre, .ge-reprendre, [class*="reprendre"]').first().innerText().catch(() => '')
    verifier(!/#reperer|#relations|#parabole\b/.test(reprendre), `${nom} : « Continuer » sans ancien id`)
    if (!mobile) await page.screenshot({ path: join(CAPTURES, 'carte-progression-avant.png') })
    for (const [ancien, principal, motif] of [[RE, 'paralleles', /droites parallèles/i], [PA, 'foyer-directrice', /foyer, directrice et construction/i], [RP, 'vectorielle-parametriques', /équation vectorielle/i]]) {
      await page.goto(`${BASE}${CH}#${ancien}`)
      await page.waitForFunction((h) => location.hash === `#${h}`, principal, { timeout: 15000 }).catch(() => {})
      verifier((await page.evaluate(() => location.hash)) === `#${principal}`, `${nom} : #${ancien} → #${principal}`)
      const titre = await page.locator(`#${principal} h2`).first().innerText().catch(() => '')
      verifier(motif.test(titre) && (await page.locator(`#${principal} h2`).first().isVisible()), `${nom} : le point « ${principal} » est affiché (« ${titre} »)`)
      if (ancien === RP) await page.screenshot({ path: join(CAPTURES, `ancienne-adresse-${mobile ? 'telephone' : 'ordinateur'}.png`) })
    }
    await page.goto(`${BASE}${CH}#reviser`)
    await page.waitForSelector('.teste-toi-portee', { timeout: 10000 }).catch(() => {})
    const portee = await page.locator('.teste-toi-portee').first().innerText().catch(() => '')
    // Lus d'avant → points 1, 2, 4 et 5 (la dernière adresse visitée, `#reperer`, mène au point 1, déjà lu).
    verifier(/points 1, 2, 4 et 5 \(12 cartes\)/.test(portee), `${nom} : Réviser → cartes des points lus 1, 2, 4 et 5 (« ${portee.slice(0, 140)} »)`)
    verifier(erreurs.length === 0, `${nom} : 0 erreur console (${erreurs.slice(0, 3).join(' | ')})`)
    await ctx.close()
  }

  // ---------------------------------------------------------------- B. élève avec le code de la 4e C
  console.log('B. élève avec le code (page de classe publiée avant)')
  {
    const { ctx, page, erreurs } = await contexte(browser, { mobile: true, local: { 'classe:code': CODE_4C } })
    await page.goto(`${BASE}/classe`)
    await page.waitForSelector(`a[href*="${SLUG}#${RP}"]`, { timeout: 15000 }).catch(() => {})
    const ancien = page.locator(`a[href*="${SLUG}#${RP}"]`).first()
    verifier((await ancien.count()) > 0, `page de classe d'avant : lien d'étape « #${RP} » présent`)
    await page.screenshot({ path: join(CAPTURES, 'page-classe-avant.png'), fullPage: false })
    const plan = await page.locator('a[href*="/suivi/plan?"]').first().getAttribute('href').catch(() => null)
    if ((await ancien.count()) > 0) {
      await ancien.click()
      await page.waitForFunction(() => location.hash === '#vectorielle-parametriques', null, { timeout: 15000 }).catch(() => {})
      verifier((await page.evaluate(() => location.pathname + location.hash)) === `${CH}#vectorielle-parametriques`, `lien « #${RP} » de la page de classe → point « Équation vectorielle et équations paramétriques »`)
    }
    await page.goto(`${BASE}${CH}`)
    await page.waitForSelector('.liste-carte a.etape-lien')
    const liens = await liensCarte(page)
    verifier(liens.map((l) => l.h).join() === ids(ORDRE_CLASSE), `ordre de la classe : héritiers de « relations », puis de « reperer », puis les autres sans doublon, 14 points (${liens.map((l) => l.h)})`)
    verifier(!liens.some((l) => l.h === '#revision'), 'ordre de la classe : point masqué (révision) absent pour l\'élève')
    verifier(plan !== null, `« Je prépare mon interro » présent (${plan})`)
    if (plan) {
      await page.goto(`${BASE}${plan}`)
      await page.waitForTimeout(1500)
      const texte = await page.locator('main').innerText().catch(() => '')
      // Numéros de la CLASSE : parallèles 1, perpendiculaires 2, puis les trois héritiers de « reperer » → points 3 à 5.
      verifier(/points 3 à 5 · annoncée/.test(texte), `plan de révision : l'interro sur « reperer » porte sur ses trois héritiers, points 3 à 5 de la classe (« ${(texte.match(/[^\n]*annoncée[^\n]*/i) ?? [''])[0].slice(0, 100)} »)`)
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
    verifier(vues.length === 5 && /vectorielle/i.test(v) && /cartésienne/i.test(v) && /écrire/i.test(v) && /parallèles/i.test(v) && /perpendiculaires/i.test(v), `carnet : séance sur les anciens points 1 et 4 → 5 points vus (${vues.length} : ${vues.map((x) => x.slice(0, 26)).join(' | ')})`)
    await page.screenshot({ path: join(CAPTURES, 'carnet-classe.png') })
    await page.goto(`${BASE}${CH}`)
    await page.waitForSelector('.liste-carte a.etape-lien')
    const liens = await liensCarte(page)
    verifier(liens.slice(0, 5).map((l) => l.h).join() === ids([...H_RE, ...H_RP]), `professeur : son ordre (0023) met les héritiers de « relations » puis de « reperer » en tête (${liens.slice(0, 6).map((l) => l.h)})`)
    verifier(liens.find((l) => l.h === '#revision')?.masque === true, 'professeur : l\'ancien masque (révision) reste signalé')
    await page.goto(`${BASE}${CH}?etape=${RE}#projeter`)
    await page.waitForSelector('.lanceur-projection', { timeout: 20000 }).catch(() => {})
    await page.waitForFunction(() => /diapos? annotées? dans ces points|Aucune dans ces points/.test(document.body.innerText), null, { timeout: 20000 }).catch(() => {})
    // `?etape=` = UN point choisi → l'héritier principal seul : titre et exemple « parallèle par un point » (2 diapos).
    const texte = await page.locator('.lanceur-projection').innerText().catch(() => '')
    verifier(/2 diapos annotées dans ces points/.test(texte), `lanceur ?etape=${RE} : 2 diapos annotées d'avant dans « Droites parallèles » (« ${(texte.match(/[^\n]*annotée[^\n]*/) ?? [''])[0]} »)`)
    const coche = await page.locator('input[type="checkbox"]:checked').evaluateAll((l) => l.map((x) => x.closest('label')?.textContent?.trim().slice(0, 50)))
    verifier(coche.length >= 1 && /droites parallèles/i.test(coche[0] ?? '') && !coche.some((t) => /perpendiculaires/i.test(t ?? '')), `lanceur : l'héritier principal « Droites parallèles » est coché, seul (${coche.slice(0, 5).join(' | ')})`)
    await page.locator('label').filter({ hasText: /Droites perpendiculaires/ }).first().click()
    await page.waitForFunction(() => /3 diapos annotées dans ces points/.test(document.body.innerText), null, { timeout: 10000 }).catch(() => {})
    const texte3 = await page.locator('.lanceur-projection').innerText().catch(() => '')
    verifier(/3 diapos annotées dans ces points/.test(texte3), `lanceur : avec « Droites perpendiculaires », les 3 diapos annotées d'avant (« ${(texte3.match(/[^\n]*annotée[^\n]*/) ?? [''])[0]} »)`)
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
