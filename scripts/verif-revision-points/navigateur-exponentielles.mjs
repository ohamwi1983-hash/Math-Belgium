/*
 * Redécoupage du 6e (6h) « Fonctions exponentielles » (17/12/2026, 7 → 12 points, synthèses du manuel) : des données écrites
 * AVANT, avec les anciens points `limites` (5 héritiers, principal `calcul-limites`), `derivee` (2 héritiers, principal
 * `deriver-exponentielle`) et `problemes` (2 héritiers, principal `modeles-exponentiels`), s'affichent au bon endroit.
 * Même parcours que `navigateur-logarithmes.mjs`. NON importé par l'application. Usage :
 *   NODE_ENV=development VITE_SUPABASE_URL=https://faux.supabase.co VITE_SUPABASE_ANON_KEY=sb_publishable_faux \
 *     npx vite build --mode test --outDir <build>
 *   PORT_VERIF=4199 node scripts/verif-revision-points/navigateur-exponentielles.mjs <build> [dossier des captures]
 * Faux client : `scripts/verif-espace/faux-supabase.js` + `donnees.mjs` (heure figée : vendredi 27/11/2026, 10 h ; classe 6e B).
 * Parcours :
 *  A. élève sans code (1 280 clair, 390 sombre) : ancienne progression (« limites », « graphique ») → héritiers cochés ;
 *     adresses des trois anciens points → leur héritier principal ; Réviser ;
 *  B. élève avec le code d'une page de classe publiée AVANT (interro sur l'ancien point 1, séance sur les anciens points 1
 *     et 2, ordre des points = l'ancien ordre du site, « etude » masqué) : lien d'étape → bon point, ordre de la classe, plan ;
 *  C. professeur : séance du carnet sur les anciens points 1 et 2, ordre des points (0023), annotations de projection (0020)
 *     sur des blocs déplacés → progression de la classe, ordre de la page, lanceur `?etape=limites` (héritier principal coché ;
 *     2 puis 3 diapos annotées).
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
  console.error('Usage : node scripts/verif-revision-points/navigateur-exponentielles.mjs <build> [captures]')
  process.exit(1)
}
await mkdir(CAPTURES, { recursive: true })

const SLUG = 'fonctions-exponentielles'
const CH = `/6e-6h/${SLUG}`
const CLE = `6e-6h/${SLUG}`
const P = 'limites'
const C = 'derivee'
const PB = 'problemes'
const LIMS = ['lineaire-ou-exponentielle', 'definir-exponentielle', 'courbe-exponentielle', 'puissances-reelles', 'calcul-limites']
// Ordre de la classe une fois traduit : héritiers de l'ancien point 1, puis les autres sans doublon (« etude » masqué).
const ORDRE_CLASSE = [...LIMS, 'deriver-exponentielle', 'graphique', 'equations', 'inequations', 'reconnaitre-exponentielle', 'modeles-exponentiels']
// L'ancien ordre du site, enregistré tel quel par un professeur qui avait masqué « etude ».
const ORDRE_AVANT = [P, C, 'graphique', 'equations', 'inequations', 'etude', PB]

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
    parties: [P, C],
    cree_le: '2026-11-27T09:20:00+01:00',
    modifie_le: '2026-11-27T09:20:00+01:00',
  })
  d.tables.carnet_reglages[0].ordre_points = { [CLE]: { ordre: ORDRE_AVANT, masques: ['etude'] } }
  const trait = (id) => ({ id, couleur: '#d1495b', gomme: false, points: [[200, 200], [600, 300], [900, 250]] })
  d.tables.projection_annotations = [
    {
      prof_id: UID,
      chapitre: CLE,
      classe_cle: C6B,
      format: 'json',
      // Titre et « L'essentiel » de l'ancien point 1 (→ calcul-limites) ; exemple « comparer les deux modèles » de l'ancien
      // point « limites » (bloc 3 → lineaire-ou-exponentielle:2 ; un exemple résolu est une diapo, une démonstration non).
      donnees: JSON.stringify({ v: 1, pages: [[`d:${P}:titre`, [trait('t1')]], [`d:${P}:essentiel`, [trait('t2')]], [`d:${P}:3`, [trait('t3')]]], blanches: {}, vues: {}, fond: 'uni', maj: Date.parse('2026-11-25T09:00:00+01:00') }),
      version: 1,
      maj: '2026-11-25T09:00:00+01:00',
    },
  ]
  // Page de classe publiée AVANT le redécoupage (interro sur l'ancien point 1, séance sur les points 1 et 2).
  const etape = { id: P, numero: 1, titre: 'Calcul de limites', precision: '' }
  const page = d.tables.pages_classe.find((p) => p.classe_id === C6B)
  page.contenu = {
    v: 1,
    interros: [{ date: '2026-12-04', type: 'interro', titre: 'Fonctions exponentielles', niveau: '6e-6h', chapitre: SLUG, etapes: [etape], generateurs: [] }],
    devoirs: [],
    seances: [{ date: '2026-11-25', niveau: '6e-6h', chapitre: SLUG, titre: 'Fonctions exponentielles', etapes: [etape, { id: C, numero: 2, titre: 'Domaine et dérivée', precision: '' }] }],
    points: { [CLE]: { ordre: ORDRE_AVANT, masques: ['etude'] } },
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
        [`parcours:${CLE}`]: JSON.stringify({ lues: [P, 'graphique'], derniere: P }),
        [`cartes:${CLE}`]: JSON.stringify({ [`${P}:2`]: 'su', [`${C}:2`]: 'revoir' }),
        'parcours:derniere-etape': JSON.stringify({ '6e-6h': { chapitre: SLUG, section: P, quand: Date.parse(MAINTENANT) - 3600e3 } }),
      },
    })
    // Carte AVANT toute visite : seuls les héritiers de la progression d'avant sont cochés.
    await page.goto(`${BASE}${CH}`)
    await page.waitForSelector('.liste-carte a.etape-lien')
    const liens = await liensCarte(page)
    verifier(liens.length === 12, `${nom} : carte de 12 points (${liens.length})`)
    const lues = liens.filter((l) => l.lue).map((l) => l.h)
    const attendues = [...LIMS.slice(0, 4), 'graphique', 'calcul-limites']
    verifier(lues.join() === ids(attendues), `${nom} : ancienne progression → héritiers de l'ancien point 1 + « graphique » compris (${lues})`)
    // Seuls les liens de CE chapitre comptent.
    const anciens = await page.$$eval('a[href]', (l, [slug, a]) => l.map((x) => x.getAttribute('href')).filter((h) => a.some((id) => h === `#${id}` || h.endsWith(`${slug}#${id}`))), [SLUG, [P, C, PB]])
    verifier(anciens.length === 0, `${nom} : aucun lien vers un ancien point (${anciens.join(' ')})`)
    const reprendre = await page.locator('.bloc-reprendre, .ge-reprendre, [class*="reprendre"]').first().innerText().catch(() => '')
    verifier(!/#limites|#derivee|#problemes/.test(reprendre), `${nom} : « Continuer » sans ancien id`)
    if (!mobile) await page.screenshot({ path: join(CAPTURES, 'carte-progression-avant.png') })
    for (const [ancien, principal, motif] of [[C, 'deriver-exponentielle', /dériver une fonction exponentielle/i], [P, 'calcul-limites', /calcul de limites/i], [PB, 'modeles-exponentiels', /exponentielles : problèmes/i]]) {
      await page.goto(`${BASE}${CH}#${ancien}`)
      await page.waitForFunction((h) => location.hash === `#${h}`, principal, { timeout: 15000 }).catch(() => {})
      verifier((await page.evaluate(() => location.hash)) === `#${principal}`, `${nom} : #${ancien} → #${principal}`)
      const titre = await page.locator(`#${principal} h2`).first().innerText().catch(() => '')
      verifier(motif.test(titre) && (await page.locator(`#${principal} h2`).first().isVisible()), `${nom} : le point « ${principal} » est affiché (« ${titre} »)`)
      if (ancien === P) await page.screenshot({ path: join(CAPTURES, `ancienne-adresse-${mobile ? 'telephone' : 'ordinateur'}.png`) })
    }
    await page.goto(`${BASE}${CH}#reviser`)
    await page.waitForSelector('.teste-toi-portee', { timeout: 10000 }).catch(() => {})
    const portee = await page.locator('.teste-toi-portee').first().innerText().catch(() => '')
    // Lus d'avant → points 1 à 4, 7 et 8 ; le point 12 vient d'être ouvert par `#problemes` (dernière adresse visitée).
    verifier(/points 1, 2, 3, 4, 7, 8 et 12/.test(portee), `${nom} : Réviser → cartes des points lus et ouvert 1–4, 7, 8, 12 (« ${portee.slice(0, 140)} »)`)
    verifier(erreurs.length === 0, `${nom} : 0 erreur console (${erreurs.slice(0, 3).join(' | ')})`)
    await ctx.close()
  }

  // ---------------------------------------------------------------- B. élève avec le code de la 6e B
  console.log('B. élève avec le code (page de classe publiée avant)')
  {
    const { ctx, page, erreurs } = await contexte(browser, { mobile: true, local: { 'classe:code': CODE_6B } })
    await page.goto(`${BASE}/classe`)
    await page.waitForSelector(`a[href*="${SLUG}#${P}"]`, { timeout: 15000 }).catch(() => {})
    const ancien = page.locator(`a[href*="${SLUG}#${P}"]`).first()
    verifier((await ancien.count()) > 0, `page de classe d'avant : lien d'étape « #${P} » présent`)
    await page.screenshot({ path: join(CAPTURES, 'page-classe-avant.png'), fullPage: false })
    const plan = await page.locator('a[href*="/suivi/plan?"]').first().getAttribute('href').catch(() => null)
    if ((await ancien.count()) > 0) {
      await ancien.click()
      await page.waitForFunction(() => location.hash === '#calcul-limites', null, { timeout: 15000 }).catch(() => {})
      verifier((await page.evaluate(() => location.pathname + location.hash)) === `${CH}#calcul-limites`, `lien « #${P} » de la page de classe → point « Calcul de limites »`)
    }
    await page.goto(`${BASE}${CH}`)
    await page.waitForSelector('.liste-carte a.etape-lien')
    const liens = await liensCarte(page)
    verifier(liens.slice(0, 5).map((l) => l.h).join() === ids(LIMS), `ordre de la classe : les cinq héritiers de l'ancien point 1 en tête (${liens.slice(0, 6).map((l) => l.h)})`)
    verifier(liens.map((l) => l.h).join() === ids(ORDRE_CLASSE), `ordre de la classe : puis les autres points sans doublon, 11 points (${liens.map((l) => l.h)})`)
    verifier(!liens.some((l) => l.h === '#etude'), 'ordre de la classe : point masqué (étude) absent pour l\'élève')
    verifier(plan !== null, `« Je prépare mon interro » présent (${plan})`)
    if (plan) {
      await page.goto(`${BASE}${plan}`)
      await page.waitForTimeout(1500)
      const texte = await page.locator('main').innerText().catch(() => '')
      verifier(/points 1 à 5 · annoncée/.test(texte), `plan de révision : l'interro sur l'ancien point 1 porte sur ses cinq héritiers, points 1 à 5 de la classe (« ${(texte.match(/[^\n]*annoncée[^\n]*/i) ?? [''])[0].slice(0, 100)} »)`)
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
    // Séance du jour sur « limites » et « derivee » (5 héritiers + la dérivée), plus les séances d'avant de `donnees.mjs`
    // (« equations, inequations », « etude », « problemes » → 2 héritiers) : tous les points sauf « graphique », 11 points.
    verifier(vues.length === 11 && /linéaire/i.test(v) && /calcul de limites/i.test(v) && /dériver/i.test(v) && /reconnaître/i.test(v) && !/graphique de la dérivée/i.test(v), `carnet : séance sur les anciens points 1 et 2 → 11 points vus (${vues.length} : ${vues.map((x) => x.slice(0, 22)).join(' | ')})`)
    await page.screenshot({ path: join(CAPTURES, 'carnet-classe.png') })
    await page.goto(`${BASE}${CH}`)
    await page.waitForSelector('.liste-carte a.etape-lien')
    const liens = await liensCarte(page)
    verifier(liens.slice(0, 5).map((l) => l.h).join() === ids(LIMS), `professeur : son ordre (0023) met les héritiers de l'ancien point 1 en tête (${liens.slice(0, 6).map((l) => l.h)})`)
    verifier(liens.find((l) => l.h === '#etude')?.masque === true, 'professeur : l\'ancien masque (étude) reste signalé')
    await page.goto(`${BASE}${CH}?etape=${P}#projeter`)
    await page.waitForSelector('.lanceur-projection', { timeout: 20000 }).catch(() => {})
    await page.waitForFunction(() => /diapos? annotées? dans ces points|Aucune dans ces points/.test(document.body.innerText), null, { timeout: 20000 }).catch(() => {})
    // `?etape=` = UN point choisi → l'héritier principal seul ; titre et « L'essentiel » y sont (2 diapos annotées),
    // l'exemple « comparer les deux modèles » de l'ancien point « limites » est dans « Croissance linéaire ou exponentielle ».
    const texte = await page.locator('.lanceur-projection').innerText().catch(() => '')
    verifier(/2 diapos annotées dans ces points/.test(texte), `lanceur ?etape=${P} : 2 diapos annotées d'avant dans « Calcul de limites » (« ${(texte.match(/[^\n]*annotée[^\n]*/) ?? [''])[0]} »)`)
    const coche = await page.locator('input[type="checkbox"]:checked').evaluateAll((l) => l.map((x) => x.closest('label')?.textContent?.trim().slice(0, 50)))
    verifier(coche.length >= 1 && /limites et dominance|calcul de limites/i.test(coche[0] ?? '') && !coche.some((t) => /linéaire|définir|graphique de a|puissances réelles/i.test(t ?? '')), `lanceur : l'héritier principal « Limites et dominance » est coché, seul (${coche.slice(0, 5).join(' | ')})`)
    await page.locator('label').filter({ hasText: /Linéaire ou exponentielle/ }).first().click()
    await page.waitForFunction(() => /3 diapos annotées dans ces points/.test(document.body.innerText), null, { timeout: 10000 }).catch(() => {})
    const texte3 = await page.locator('.lanceur-projection').innerText().catch(() => '')
    verifier(/3 diapos annotées dans ces points/.test(texte3), `lanceur : avec « Linéaire ou exponentielle », les 3 diapos annotées d'avant (« ${(texte3.match(/[^\n]*annotée[^\n]*/) ?? [''])[0]} »)`)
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
