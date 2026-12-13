/*
 * Vérification Playwright : l'écran du générateur projeté FIGÉ sous les traits du professeur (10/12/2026 : « lorsque je
 * projette un générateur et que je fais des annotations dessus, ce générateur projeté ainsi que les annotations dessus
 * n'apparaissent pas dans les diapos que je partage avec les élèves »). NON importé par l'application. Usage :
 *   NODE_ENV=development npx vite build --mode test --outDir <build>
 *   PORT_VERIF=5491 node scripts/verif-projection/verif-generateur-publie.mjs <build> <dossier des captures>
 * Parcours : gen7 projeté (classe 4e C, faux Supabase) → saisie + trait sur l'écran 1 (iframe défilée) → Valider (écran 1
 * figé avec la réponse) → écran 2 en A+ + trait → Fermer → instantanés conservés (IndexedDB, rechargement) → export annoté
 * PDF + PowerPoint (pages relues en PNG, texte, notes) → publication → élève (« Revoir le cours ») : l'énoncé ET les traits
 * sur la même page, alignés (formule mesurée, capture côte à côte) ; téléphone 390 × 844 ; PDF publié relu ; ancienne
 * publication sans instantané = fond blanc + titre ; instantané piégé neutralisé ; deux écrans (traits et publication depuis
 * la vue du professeur) ; générateur à figure SVG (gen12) ; 0 erreur console.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { gunzipSync } from 'node:zlib'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import * as C from './commun.mjs'
import { donnees as donneesBase, UID, C4C } from '../verif-espace/donnees.mjs'

const ICI = dirname(fileURLToPath(import.meta.url))
const [, , BUILD, CAPTURES = 'captures-generateur-publie'] = process.argv
if (!BUILD) {
  console.error('Usage : node scripts/verif-projection/verif-generateur-publie.mjs <build> <captures>')
  process.exit(1)
}
await mkdir(CAPTURES, { recursive: true })
const { verifier, bilan } = C.compteur()
const FAUX = await readFile(join(ICI, '..', 'verif-espace', 'faux-supabase.js'), 'utf8')
const CODE = 'H7P2QR'
const MAINTENANT = new Date('2026-12-09T08:40:00+01:00')
const URL7 = `/4e/fonction-second-degre/projeter?etapes=etudier&inclure=essentiel,entrainement&classe=${C4C}`
const CLE7 = `4e/fonction-second-degre@${C4C}`
const attendre = (p, ms = 400) => p.waitForTimeout(ms)
const toutesErreurs = []

function donnees() {
  const d = donneesBase()
  d.tables.pages_classe.push({ classe_id: C4C, proprietaire: UID, code: CODE, code_cree_le: '2026-09-01T08:00:00+02:00', publier_interros: true, publier_devoirs: true, publier_matiere: true, publier_heure: true, publier_nom: false, contenu: {}, publie_le: null })
  return d
}

const srv = await C.serveur(BUILD)
const browser = await C.navigateur()

async function contexte({ anonyme = false, tables = null, code = null, largeur = 1280, hauteur = 720, dsf = 1, toucher = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width: largeur, height: hauteur }, deviceScaleFactor: dsf, hasTouch: toucher, locale: 'fr-BE', timezoneId: 'Europe/Brussels', acceptDownloads: true })
  const d = donnees()
  if (tables) d.tables = tables
  await ctx.addInitScript(`window.__MB_DONNEES__ = ${JSON.stringify(d)}; window.__MB_OPTIONS__ = ${JSON.stringify(anonyme ? { anonyme: true } : {})};${code ? ` try { localStorage.setItem('classe:code', ${JSON.stringify(code)}) } catch {}` : ''}`)
  // Visite de la projection (12/12/2026, après cette suite) : déjà vue, comme `commun.mjs` — sinon ses bulles couvrent la barre.
  await ctx.addInitScript(`try { localStorage.setItem('projection:visite', '1') } catch {}`)
  await ctx.addInitScript(FAUX)
  await ctx.addInitScript(() => {
    window.__longues = []
    try {
      new PerformanceObserver((l) => {
        for (const e of l.getEntries()) window.__longues.push(Math.round(e.duration))
      }).observe({ type: 'longtask', buffered: true })
    } catch {}
  })
  const erreurs = []
  const suivre = (page) => {
    page.on('console', (m) => {
      if (m.type() === 'error' && !/favicon|ERR_INVALID_URL|Failed to load resource|fonts\.g|stockage\.faux/.test(m.text())) erreurs.push(m.text())
    })
    page.on('pageerror', (e) => erreurs.push(String(e)))
  }
  ctx.on('page', suivre)
  const page = await ctx.newPage()
  await page.clock.setFixedTime(MAINTENANT)
  return { ctx, page, erreurs }
}

async function cadreGenerateur(page, rang = 0) {
  await page.waitForSelector('.exo-generateur iframe', { timeout: 30000 })
  let fr = null
  for (let i = 0; i < 100 && !fr; i++) {
    const el = await page.$('.exo-generateur iframe')
    fr = el ? await el.contentFrame() : null
    if (!fr || !fr.url().includes('projection=1')) {
      fr = null
      await attendre(page, 200)
    }
  }
  await fr.waitForSelector('html[data-projection-generateur]', { timeout: 20000 })
  await fr.waitForSelector('.entete-exercice .katex, .entrainement svg', { timeout: 30000 })
  await attendre(page, 1200)
  void rang
  return fr
}

/** Boîte d'un élément de l'iframe, en px logiques de la scène (1 280 × 720). */
async function dansScene(page, loc, scene = '.projection-scene--principale') {
  const b = await loc.boundingBox()
  const s = await page.locator(`${scene} .projection-scene-cadre`).first().boundingBox()
  const k = s.width / 1280
  return b && { x: (b.x - s.x) / k, y: (b.y - s.y) / k, w: b.width / k, h: b.height / k }
}

/** Bouton de la petite barre du générateur (réveillée par la souris en haut de la scène). */
async function outil(page, nom) {
  await page.mouse.move(640, 6)
  await attendre(page, 250)
  await page.locator('.exo-barre button', { hasText: nom }).click()
  await attendre(page, 200)
}

async function etapeGenerateur(fr) {
  return (await fr.locator('.gen-barre-etape').innerText().catch(() => '')).replace(/\s+/g, ' ')
}

/** Coefficients a, b, c lus dans la formule f(x) = … de l'énoncé (KaTeX), écrits à la belge (outils-o.mjs). */
async function coefficients(fr) {
  const tex = await fr.evaluate(() => [...document.querySelectorAll('annotation')].map((a) => a.textContent).find((t) => /f\s*\(\s*x\s*\)\s*=/.test(t)) ?? '')
  const s = tex.split('=').slice(1).join('=').replace(/\s|\\,|\\;|\\!/g, '').replace(/\{,\}/g, ',').replace(/x\^\{2\}/g, 'x^2')
  if (!s || /[a-wyz\\(]/i.test(s.replace(/x/g, ''))) return null
  const r = { a: '0', b: '0', c: '0' }
  for (const m of s.matchAll(/([+-]?)([^+-]+)/g)) {
    const signe = m[1] === '-' ? '-' : ''
    const t = m[2]
    const coef = (u) => (u === '' ? '1' : u)
    if (t.endsWith('x^2')) r.a = signe + coef(t.slice(0, -3))
    else if (t.endsWith('x')) r.b = signe + coef(t.slice(0, -1))
    else r.c = signe + t
  }
  return { ...r, tex }
}

function lireDb(page) {
  return page.evaluate(
    () =>
      new Promise((ok) => {
        const r = indexedDB.open('math-belgium-projection', 1)
        r.onsuccess = () => {
          const t = r.result.transaction('annotations', 'readonly').objectStore('annotations').getAll()
          t.onsuccess = () => ok(t.result)
        }
      }),
  )
}

function decoder(pub) {
  const texte = pub.format === 'gzip-base64' ? gunzipSync(Buffer.from(pub.donnees, 'base64')).toString('utf8') : pub.donnees
  return JSON.parse(texte)
}

/** Image côte à côte (projection | élève) pour relecture. */
async function coteACote(chemin, a, b, legendes) {
  const p = await browser.newPage({ viewport: { width: 1600, height: 520 } })
  const img = async (f) => `data:image/png;base64,${(await readFile(f)).toString('base64')}`
  await p.setContent(
    `<body style="margin:0;font:600 15px system-ui;background:#eef2f5;display:flex;gap:12px;padding:10px">${[a, b]
      .map((f, i) => `<figure style="margin:0;flex:1"><figcaption style="margin-bottom:6px">${legendes[i]}</figcaption><img src="${'@' + i}" style="width:100%;border:1px solid #9aa"></figure>`)
      .join('')}</body>`,
  )
  await p.evaluate(([x, y]) => {
    const im = document.querySelectorAll('img')
    im[0].src = x
    im[1].src = y
  }, [await img(a), await img(b)])
  await p.waitForTimeout(400)
  await p.screenshot({ path: chemin, fullPage: true })
  await p.close()
}

/** Ouvre « Revoir le cours » de l'élève et parcourt les pages ; renvoie les pages d'écran du générateur rencontrées. */
async function eleve(tables, nom, { largeur = 1280, hauteur = 720, toucher = false } = {}) {
  const E = await contexte({ anonyme: true, tables, code: CODE, largeur, hauteur, toucher, dsf: largeur < 500 ? 2 : 1 })
  const el = E.page
  const res = []
  try {
    await el.goto(`${C.BASE}/classe`, { waitUntil: 'domcontentloaded' })
    await el.waitForSelector('.cl-revoir-cours', { timeout: 40000 })
    await el.locator('.cl-revoir-cours').first().click()
    await el.waitForSelector('.rc-scene .lecture-page', { timeout: 60000 })
    await attendre(el, 1500)
    const n = Number((await el.locator('.rc-compteur').textContent()).match(/\/\s*(\d+)/)[1])
    for (let i = 0; i < n; i++) {
      if (await el.locator('.rc-scene [data-page-exercice]').count()) {
        await attendre(el, 600)
        const info = await el.evaluate(() => {
          const page = document.querySelector('.rc-scene .lecture-page')
          const r = page.getBoundingClientRect()
          const k = r.width / 1280
          const fige = page.querySelector('[data-ecran-fige]')
          const inst = page.querySelector('.instantane')
          const formule = [...(inst?.querySelectorAll('.katex') ?? [])].find((x) => /f\(x\)/.test(x.querySelector('.katex-html')?.textContent ?? ''))
          const f = formule?.getBoundingClientRect()
          let encre = 0
          for (const c of page.querySelectorAll('canvas')) {
            const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data
            for (let j = 3; j < d.length; j += 16) if (d[j] > 0) encre++
          }
          return {
            fige: !!fige,
            titre: page.querySelector('.exo-export-titre')?.textContent ?? '',
            texte: inst?.textContent ?? '',
            katex: inst?.querySelectorAll('.katex').length ?? 0,
            svg: inst?.querySelectorAll('svg').length ?? 0,
            valeurs: [...(inst?.querySelectorAll('input') ?? [])].map((x) => x.getAttribute('value') ?? ''),
            formule: f ? { x: (f.left - r.left) / k, y: (f.top - r.top) / k, w: f.width / k, h: f.height / k } : null,
            dangereux: inst ? inst.querySelectorAll('script, iframe, a, object, embed, [onerror], [onclick], [onload]').length : 0,
            urlsExternes: inst ? [...inst.querySelectorAll('[style]')].filter((x) => /url\((?!["']?#|["']?data:image)/i.test(x.getAttribute('style'))).length : 0,
            pirate: !!window.__pirate,
            encre,
            sw: document.documentElement.scrollWidth,
            w: innerWidth,
          }
        })
        info.compteur = (await el.locator('.rc-compteur').textContent()).trim()
        await el.locator('.rc-scene').first().scrollIntoViewIfNeeded()
        const fichier = join(CAPTURES, `${nom}-page-${i + 1}.png`)
        await el.screenshot({ path: fichier })
        info.capture = fichier
        res.push(info)
      }
      if (i < n - 1) {
        await el.getByRole('button', { name: 'Diapo suivante' }).click()
        await attendre(el, 400)
      }
    }
  } catch (e) {
    console.error(e)
    verifier(false, `${nom} : exception ${e.message}`)
  }
  verifier(E.erreurs.length === 0, `${nom} : 0 erreur console (${E.erreurs.slice(0, 3).join(' | ')})`)
  toutesErreurs.push(...E.erreurs)
  await E.ctx.close()
  return res
}

const proche = (a, b, tol = 3) => a && b && Math.abs(a.x - b.x) <= tol && Math.abs(a.y - b.y) <= tol && Math.abs(a.w - b.w) <= tol * 2 && Math.abs(a.h - b.h) <= tol * 2

// ------------------------------------------------------------------------------------------ un écran : gen7
async function unEcran() {
  console.log('\n== Un écran : gen7, traits sur deux écrans, export, publication, élève')
  const { ctx, page, erreurs } = await contexte()
  let tables = null
  const mesures = {}
  try {
    await page.goto(`${C.BASE}${URL7}`, { waitUntil: 'domcontentloaded' })
    await page.waitForSelector('.projection-scene--principale .diapo', { timeout: 60000 })
    await attendre(page, 1000)
    // Diapo ordinaire annotée aussi (rien ne change pour elle).
    await page.keyboard.press('s')
    await C.glisser(page, [200, 400], [700, 430])
    await page.keyboard.press('Escape')
    await page.keyboard.press('End')
    await page.waitForSelector('.diapo-entrainement-projeter', { timeout: 30000 })
    await page.locator('.diapo-entrainement-projeter').click()
    const fr = await cadreGenerateur(page)
    // Écran sans annotation : rien n'est capturé.
    await attendre(page, 1200)
    let db = (await lireDb(page)).find((d) => d.pages?.some(([k]) => k.startsWith('d:')))
    verifier(!db?.ecrans, `écran sans trait : aucun écran figé (${Object.keys(db?.ecrans ?? {}).length})`)
    // Saisie dans le premier champ (l'iframe défile pour le montrer).
    const champ = fr.locator('.text-input').first()
    await champ.click()
    await page.keyboard.type('-3,5')
    const defile = await fr.evaluate(() => document.scrollingElement.scrollTop)
    await page.mouse.move(640, 300)
    const f1 = await dansScene(page, fr.locator('.entete-exercice .katex').first())
    mesures.f1 = f1
    await outil(page, 'Écrire')
    await attendre(page, 200)
    await page.evaluate(() => (window.__longues = []))
    await C.glisser(page, [f1.x - 30, f1.y + f1.h / 2], [f1.x + f1.w + 30, f1.y + f1.h / 2])
    const c1 = await dansScene(page, champ)
    await C.glisser(page, [c1.x - 10, c1.y + c1.h + 6], [c1.x + c1.w + 10, c1.y + c1.h + 6])
    await attendre(page, 1600)
    const longues = await page.evaluate(() => window.__longues)
    await page.mouse.move(640, 10)
    await C.capture(page, CAPTURES, 'proj-1-ecran1-annote')
    db = (await lireDb(page)).find((d) => d.ecrans)
    const cles1 = Object.keys(db?.ecrans ?? {})
    const e1 = db?.ecrans?.[cles1[0]]
    verifier(cles1.length === 1 && /^x:[a-z0-9]+$/.test(cles1[0]), `écran 1 annoté : un écran figé sous sa page (${cles1.join(', ')})`)
    verifier(e1 && e1.inst.html.includes('value="-3,5"'), 'écran 1 figé : la réponse tapée dans le champ s’y voit (valeur en texte du champ inerte)')
    verifier(e1 && Math.abs(e1.cadre.w - 1280) < 1 && e1.cadre.h > 600 && e1.cadre.h <= 720, `cadre = partie visible de l'iframe (${JSON.stringify(e1?.cadre)}, défilement ${defile}px)`)
    verifier(e1 && !/<script|<iframe|\son\w+=/i.test(e1.inst.html), 'écran figé nettoyé à la capture (ni script, ni iframe, ni on*)')
    mesures.taille7 = e1 ? { html: e1.inst.html.length, gzip: gzipLen(JSON.stringify(e1)) } : null
    console.log(`    écran gen7 : ${mesures.taille7?.html} car. de HTML, ${mesures.taille7?.gzip} o compressé ; tâches longues ${JSON.stringify(longues)}`)
    verifier(longues.every((d) => d < 400), `capture sans gel visible (tâches longues ${JSON.stringify(longues)} ms)`)
    // Valider (bonnes réponses) : l'écran 1 est figé AVANT, avec les réponses tapées.
    await outil(page, 'Manipuler')
    const abc = await coefficients(fr)
    mesures.abc = abc
    const champs = fr.locator('.text-input')
    await champs.nth(0).fill(abc.a)
    await champs.nth(1).fill(abc.b)
    await champs.nth(2).fill(abc.c)
    await fr.locator('button', { hasText: /^\s*Valider/ }).first().click()
    await attendre(page, 1200)
    for (let i = 0; i < 4 && /Étape 1 \//.test(await etapeGenerateur(fr)); i++) {
      const suite = fr.locator('button', { hasText: /Continuer|Écran suivant|Suivant|Étape suivante/ }).first()
      if (await suite.count()) await suite.click()
      await attendre(page, 900)
    }
    verifier(/Étape 2 \//.test(await etapeGenerateur(fr)), `écran 2 du générateur atteint (${await etapeGenerateur(fr)})`)
    db = (await lireDb(page)).find((d) => d.ecrans)
    const e1b = db?.ecrans?.[cles1[0]]
    verifier(e1b && e1b.inst.html.includes(`value="${abc.a}"`) && e1b.inst.html.includes(`value="${abc.c}"`) && !/Étape 2/.test(e1b.inst.texte), `écran 1 refigé juste avant « Valider » : réponses ${abc.a} ; ${abc.b} ; ${abc.c} visibles, pas l'écran 2`)
    // Écran 2 en A+ (taille différente), trait sur le premier texte KaTeX visible.
    await outil(page, 'A+')
    await attendre(page, 1200)
    await outil(page, 'Écrire')
    const cible2 = fr.locator('.entrainement .katex').first()
    const f2 = await dansScene(page, cible2)
    mesures.f2 = f2
    await C.glisser(page, [Math.max(10, f2.x - 30), f2.y + f2.h / 2], [Math.min(1270, f2.x + f2.w + 60), f2.y + f2.h / 2 + 8])
    await attendre(page, 1500)
    await page.mouse.move(640, 10)
    await C.capture(page, CAPTURES, 'proj-2-ecran2-A+-annote')
    db = (await lireDb(page)).find((d) => d.ecrans)
    const cles2 = Object.keys(db?.ecrans ?? {}).sort()
    const k2 = cles2.find((k) => /:e0-2$/.test(k))
    verifier(cles2.length === 2 && !!k2, `écran 2 annoté : sa propre page figée (${cles2.join(', ')})`)
    const e2 = db?.ecrans?.[k2]
    verifier(e2 && e2.inst.w < e1.inst.w - 20, `A+ : instantané de l'écran 2 rendu plus petit puis agrandi (${e1?.inst.w} → ${e2?.inst.w} px CSS)`)
    // Fermer (dernière capture avant de quitter) puis rechargement : conservé.
    await outil(page, 'Manipuler')
    await outil(page, 'Fermer')
    await attendre(page, 1200)
    await page.reload({ waitUntil: 'domcontentloaded' })
    await page.waitForSelector('.projection-scene--principale .diapo', { timeout: 60000 })
    await attendre(page, 1500)
    const conserve = await C.lireConserve(page, CLE7)
    verifier(conserve && Object.keys(conserve.ecrans ?? {}).length === 2, `rechargement : écrans figés conservés (IndexedDB, ${Object.keys(conserve?.ecrans ?? {}).length})`)
    // Export annoté PDF + PowerPoint.
    await page.mouse.move(400, 400)
    await page.getByRole('button', { name: 'Télécharger le PowerPoint ou le PDF annoté' }).click()
    for (const [bouton, ext] of [
      [/PowerPoint/, 'pptx'],
      [/PDF/, 'pdf'],
    ]) {
      const att = page.waitForEvent('download', { timeout: 180000 })
      await page.locator('.projection-palette--export button', { hasText: bouton }).first().click()
      const tel = await att
      await tel.saveAs(join(CAPTURES, `export.${ext}`))
      await attendre(page, 800)
    }
    const notes = execFileSync('sh', ['-c', `unzip -p "${join(CAPTURES, 'export.pptx')}" 'ppt/notesSlides/*.xml' | sed 's/<[^>]*>/ /g'`]).toString()
    verifier(/Écran du générateur : /.test(notes) && /second degré/.test(notes), 'PowerPoint : notes « Écran du générateur : … » (texte de l’écran figé)')
    const pdfTexte = execFileSync('pdftotext', [join(CAPTURES, 'export.pdf'), '-']).toString().split('\f')
    const pagesExo = pdfTexte.map((t, i) => (/[ÉE]tudie cette fonction/.test(t) ? i + 1 : 0)).filter(Boolean)
    verifier(pagesExo.length >= 1, `PDF annoté : texte de l'écran figé cherchable (pages ${pagesExo.join(', ')})`)
    const derniere = pdfTexte.length - 1
    execFileSync('pdftoppm', ['-png', '-r', '96', '-f', String(derniere - 1), '-l', String(derniere), join(CAPTURES, 'export.pdf'), join(CAPTURES, 'export-pdf-page')])
    execFileSync('sh', ['-c', `cd "${CAPTURES}" && rm -rf pptx && mkdir pptx && cd pptx && unzip -q ../export.pptx 'ppt/media/*' && ls ppt/media | wc -l`])
    // Publication.
    await page.keyboard.press('Escape')
    await page.mouse.move(640, 690)
    await page.getByRole('button', { name: /Quitter/ }).first().click()
    await page.waitForSelector('.projection-publier', { timeout: 15000 })
    await page.getByRole('button', { name: 'Oui, publier' }).click()
    await page.waitForSelector('.projection-publier-etat:has-text("Publié")', { timeout: 180000 })
    tables = await page.evaluate(() => window.__MB_FAUX_DB__())
    const pub = tables.projection_publications.at(-1)
    const dp = decoder(pub)
    verifier(Object.keys(dp.ecrans ?? {}).length === 2, `publication : copie figée avec les 2 écrans (format ${pub.format}, ${pub.taille} car.)`)
    mesures.publication = pub.taille
    // PDF publié (allégé), relu en image.
    const b64 = await page.evaluate(async () => {
      const f = Object.entries(window.__MB_FAUX_STOCKAGE__ ?? {}).at(-1)?.[1]
      if (!f) return null
      const u = new Uint8Array(await f.arrayBuffer())
      let s = ''
      for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000))
      return btoa(s)
    })
    if (b64) {
      await writeFile(join(CAPTURES, 'publie.pdf'), Buffer.from(b64, 'base64'))
      const t = execFileSync('pdftotext', [join(CAPTURES, 'publie.pdf'), '-']).toString().split('\f')
      const n = t.findIndex((x) => /[ÉE]tudie cette fonction/.test(x)) + 1
      if (n > 0) execFileSync('pdftoppm', ['-png', '-r', '96', '-f', String(n), '-l', String(n), join(CAPTURES, 'publie.pdf'), join(CAPTURES, 'pdf-publie-page')])
      verifier(n > 0, `PDF publié : page de l'écran du générateur (texte cherchable, page ${n}, rendue en image)`)
    } else verifier(false, 'PDF publié introuvable')
    verifier(erreurs.length === 0, `projection : 0 erreur console (${erreurs.slice(0, 3).join(' | ')})`)
    toutesErreurs.push(...erreurs)
  } catch (e) {
    console.error(e)
    verifier(false, `un écran : exception ${e.message}`)
    await page.screenshot({ path: join(CAPTURES, 'un-ecran-erreur.png') }).catch(() => {})
  }
  await ctx.close()
  return { tables, mesures }
}

function gzipLen(s) {
  return execFileSync('gzip', ['-c'], { input: s }).length
}

// ------------------------------------------------------------------------------------------ élève
async function cote_eleve(tables, mesures) {
  console.log('\n== Élève : « Revoir le cours »')
  const pages = await eleve(tables, 'eleve')
  const [p1, p2] = pages
  verifier(pages.length === 2 && pages.every((p) => p.fige), `élève : 2 pages d'écran du générateur, chacune avec l'écran figé (${pages.map((p) => p.compteur).join(' | ')})`)
  verifier(p1 && /second degré/.test(p1.texte) && p1.katex > 0 && p1.encre > 0, `élève : énoncé (texte + ${p1?.katex} formules KaTeX) ET traits sur la même page (${p1?.encre} px d'encre)`)
  verifier(p1 && mesures.abc && p1.valeurs.includes(mesures.abc.a) && p1.valeurs.includes(mesures.abc.c), `élève : réponses tapées visibles dans les champs figés (${p1?.valeurs.join(' ; ')})`)
  verifier(proche(p1?.formule, mesures.f1, 3), `élève : formule f(x) = … au même endroit qu'au tableau (tableau ${fmt(mesures.f1)} / élève ${fmt(p1?.formule)})`)
  verifier(p1 && p1.dangereux === 0 && p1.urlsExternes === 0, 'élève : aucune balise / attribut dangereux dans l’écran figé')
  verifier(p2 && p2.katex > 0 && p2.encre > 0, `élève : écran 2 (A+) figé avec ses traits (${p2?.katex} formules)`)
  if (p1) await coteACote(join(CAPTURES, 'cote-a-cote-ecran1.png'), join(CAPTURES, 'proj-1-ecran1-annote.png'), p1.capture, ['Au tableau (projection, écran 1)', 'Chez l’élève (« Revoir le cours »)'])
  if (p2) await coteACote(join(CAPTURES, 'cote-a-cote-ecran2.png'), join(CAPTURES, 'proj-2-ecran2-A+-annote.png'), p2.capture, ['Au tableau (écran 2, A+)', 'Chez l’élève'])
  const tel = await eleve(tables, 'eleve-telephone', { largeur: 390, hauteur: 844, toucher: true })
  verifier(tel.length === 2 && tel.every((p) => p.fige && p.katex > 0 && p.encre > 0) && tel.every((p) => p.sw <= p.w), `téléphone 390 × 844 : écran figé + traits, sans défilement horizontal (${tel.map((p) => `${p.sw}/${p.w}`).join(', ')})`)
  verifier(proche(tel[0]?.formule, mesures.f1, 4), `téléphone : formule alignée (${fmt(tel[0]?.formule)})`)
}

const fmt = (b) => (b ? `${Math.round(b.x)},${Math.round(b.y)} ${Math.round(b.w)}×${Math.round(b.h)}` : '—')

// ------------------------------------------------------------------------------------------ ancienne publication, instantané piégé
async function anciennesEtPiegees(tables) {
  console.log('\n== Ancienne publication sans écran figé ; écran figé piégé')
  const pub = tables.projection_publications.at(-1)
  const d = decoder(pub)
  const sans = structuredClone(tables)
  const ancien = { ...d }
  delete ancien.ecrans
  Object.assign(sans.projection_publications.at(-1), { format: 'json', donnees: JSON.stringify(ancien), taille: JSON.stringify(ancien).length })
  const vieilles = await eleve(sans, 'eleve-ancienne')
  verifier(vieilles.length === 2 && vieilles.every((p) => !p.fige && /Exercice du générateur/.test(p.titre) && p.encre > 0), `ancienne publication : fond blanc + titre « Exercice du générateur — … » comme avant (${vieilles.map((p) => p.titre).join(' | ')})`)
  const piege = structuredClone(tables)
  const dp = structuredClone(d)
  const k = Object.keys(dp.ecrans)[0]
  dp.ecrans[k].inst.html =
    '<script>window.__pirate=1</script><img src="x" onerror="window.__pirate=1"><iframe src="https://exemple.invalid"></iframe><a href="https://exemple.invalid">lien</a>' +
    '<div style="background:url(https://exemple.invalid/x.png);color:red" onclick="window.__pirate=1">piège</div><svg><use href="https://exemple.invalid/#a"></use></svg>' +
    dp.ecrans[k].inst.html
  Object.assign(piege.projection_publications.at(-1), { format: 'json', donnees: JSON.stringify(dp), taille: JSON.stringify(dp).length })
  const pp = await eleve(piege, 'eleve-piege')
  verifier(pp[0] && pp[0].fige && pp[0].dangereux === 0 && pp[0].urlsExternes === 0 && !pp[0].pirate && /piège/.test(pp[0].texte), `écran figé piégé : nettoyé à l'affichage (script, on*, iframe, lien, url externe retirés ; texte gardé)`)
}

// ------------------------------------------------------------------------------------------ deux écrans
async function deuxEcrans() {
  console.log('\n== Deux écrans : traits et publication depuis la vue du professeur')
  const { ctx, page: prof, erreurs } = await contexte({ largeur: 1280, hauteur: 800 })
  try {
    await prof.goto(`${C.BASE}${URL7}&role=prof`, { waitUntil: 'domcontentloaded' })
    await prof.waitForSelector('.prof-scene .diapo', { timeout: 60000 })
    const classe = await ctx.newPage()
    await classe.clock.setFixedTime(MAINTENANT)
    await classe.setViewportSize({ width: 1280, height: 720 })
    await classe.goto(`${C.BASE}${URL7}&role=diapos`, { waitUntil: 'domcontentloaded' })
    await classe.waitForSelector('.projection-scene--principale .diapo', { timeout: 60000 })
    await classe.locator('.projection-accueil button', { hasText: 'Continuer sans' }).click().catch(() => {})
    await prof.bringToFront()
    await attendre(prof, 800)
    await prof.keyboard.press('End')
    await prof.waitForSelector('.prof-scene .diapo-entrainement-projeter', { timeout: 30000 })
    await prof.locator('.prof-scene .diapo-entrainement-projeter').click()
    await prof.waitForSelector('.prof-scene .exo-ailleurs', { timeout: 20000 })
    const fr = await cadreGenerateur(classe)
    const f = await dansScene(classe, fr.locator('.entete-exercice .katex').first())
    await prof.bringToFront()
    await prof.keyboard.press('s')
    await C.glisser(prof, [f.x - 30, f.y + f.h / 2], [f.x + f.w + 30, f.y + f.h / 2], { scene: '.prof-scene' })
    await attendre(prof, 2000)
    await classe.screenshot({ path: join(CAPTURES, 'deux-ecrans-classe.png') })
    await prof.screenshot({ path: join(CAPTURES, 'deux-ecrans-prof.png') })
    // Fermer depuis la vue du professeur, puis publier depuis elle.
    await prof.keyboard.press('Escape')
    await prof.getByRole('button', { name: /Fermer le générateur/ }).first().click()
    await attendre(prof, 1000)
    await prof.mouse.move(640, 760)
    await prof.getByRole('button', { name: /Quitter/ }).first().click()
    await prof.waitForSelector('.projection-publier', { timeout: 15000 })
    await prof.getByRole('button', { name: 'Oui, publier' }).click()
    await prof.waitForSelector('.projection-publier-etat:has-text("Publié")', { timeout: 180000 })
    const tables = await prof.evaluate(() => window.__MB_FAUX_DB__())
    const dp = decoder(tables.projection_publications.at(-1))
    const ec = Object.values(dp.ecrans ?? {})
    verifier(ec.length === 1 && /second degré/.test(ec[0].inst.texte), `deux écrans : écran figé dans la fenêtre projetée, publié depuis la vue du professeur (${ec.length})`)
    const pages = await eleve(tables, 'eleve-deux-ecrans')
    verifier(pages.length === 1 && pages[0].fige && pages[0].encre > 0 && proche(pages[0].formule, f, 3), `deux écrans : chez l'élève, énoncé + traits alignés (${fmt(f)} / ${fmt(pages[0]?.formule)})`)
    verifier(erreurs.length === 0, `deux écrans : 0 erreur console (${erreurs.slice(0, 3).join(' | ')})`)
    toutesErreurs.push(...erreurs)
  } catch (e) {
    console.error(e)
    verifier(false, `deux écrans : exception ${e.message}`)
  }
  await ctx.close()
}

// ------------------------------------------------------------------------------------------ générateur à figure SVG
async function figureSvg() {
  console.log('\n== Générateur à figure SVG : gen12 (lecture graphique)')
  const URL12 = `/4e/caracteristiques-fonctions-reference/projeter?etapes=lire&inclure=entrainement&classe=${C4C}`
  const { ctx, page, erreurs } = await contexte()
  try {
    await page.goto(`${C.BASE}${URL12}`, { waitUntil: 'domcontentloaded' })
    await page.waitForSelector('.projection-scene--principale .diapo', { timeout: 60000 })
    await attendre(page, 800)
    for (let i = 0; i < 15; i++) {
      const texte = (await page.locator('.projection-scene--principale .diapo').first().innerText()) ?? ''
      if ((await page.locator('.diapo-entrainement-projeter').count()) && /lecture graphique/i.test(texte)) break
      await page.keyboard.press('ArrowRight')
      await attendre(page, 500)
    }
    await page.locator('.diapo-entrainement-projeter').first().click()
    const fr = await cadreGenerateur(page)
    await fr.waitForSelector('.entrainement svg', { timeout: 30000 })
    await attendre(page, 1500)
    const svg = await dansScene(page, fr.locator('.entrainement svg').first())
    await outil(page, 'Écrire')
    await C.glisser(page, [svg.x + 40, svg.y + 40], [Math.min(svg.x + svg.w - 40, 1200), Math.min(svg.y + svg.h - 20, 520)])
    await attendre(page, 1800)
    await page.mouse.move(640, 10)
    await C.capture(page, CAPTURES, 'proj-svg-gen12')
    const db = (await lireDb(page)).find((d) => d.ecrans)
    const e = Object.values(db?.ecrans ?? {})[0]
    const g = e ? gzipLen(JSON.stringify(e)) : 0
    console.log(`    écran gen12 : ${e?.inst.html.length} car. de HTML, ${g} o compressé`)
    verifier(e && /<svg/i.test(e.inst.html) && /<path|<line|<polyline/i.test(e.inst.html), `gen12 : écran figé avec la figure SVG (${e?.inst.html.length} car., ${g} o compressé)`)
    await outil(page, 'Manipuler')
    await outil(page, 'Fermer')
    await attendre(page, 800)
    await page.mouse.move(640, 690)
    await page.getByRole('button', { name: /Quitter/ }).first().click()
    await page.waitForSelector('.projection-publier', { timeout: 15000 })
    await page.getByRole('button', { name: 'Oui, publier' }).click()
    await page.waitForSelector('.projection-publier-etat:has-text("Publié")', { timeout: 180000 })
    const tables = await page.evaluate(() => window.__MB_FAUX_DB__())
    const pages = await eleve(tables, 'eleve-svg')
    const s = pages.at(-1)
    verifier(s && s.fige && s.svg > 0 && s.encre > 0, `gen12 chez l'élève : figure SVG figée sous les traits (${s?.svg} svg)`)
    if (s) await coteACote(join(CAPTURES, 'cote-a-cote-svg.png'), join(CAPTURES, 'proj-svg-gen12.png'), s.capture, ['Au tableau (gen12)', 'Chez l’élève'])
    verifier(erreurs.length === 0, `gen12 : 0 erreur console (${erreurs.slice(0, 3).join(' | ')})`)
    toutesErreurs.push(...erreurs)
    return { html: e?.inst.html.length, gzip: g }
  } catch (e) {
    console.error(e)
    verifier(false, `gen12 : exception ${e.message}`)
  } finally {
    await ctx.close()
  }
}

try {
  const { tables, mesures } = await unEcran()
  if (tables) {
    await cote_eleve(tables, mesures)
    await anciennesEtPiegees(tables)
  }
  await deuxEcrans()
  const svg = await figureSvg()
  console.log(`\nTailles : gen7 ${JSON.stringify(mesures.taille7)} ; gen12 ${JSON.stringify(svg)} ; publication gen7 ${mesures.publication} car.`)
} finally {
  await browser.close()
  srv.close?.()
}
verifier(toutesErreurs.length === 0, `0 erreur console au total (${toutesErreurs.length})`)
process.exit(bilan() ? 1 : 0)
