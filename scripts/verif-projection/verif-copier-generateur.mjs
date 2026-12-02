/*
 * Vérification Playwright : « Copier » l'énoncé du GÉNÉRATEUR projeté sur une page blanche (retours du professeur du
 * 02/12/2026, point 1). NON importé par l'application. Usage :
 *   NODE_ENV=development npx vite build --config <copie de vite.config.ts, précache 16 Mio> --mode test --outDir <build>
 *   node scripts/verif-projection/verif-copier-generateur.mjs <build> <dossier des captures>
 * Parcours : gen7 sur /4e/fonction-second-degre/projeter → saisie → outil Copier → rectangle sur l'énoncé → Coller sur une
 * page blanche (instantané HTML : texte, KaTeX sans erreur, nettoyé) → agrandir → annuler → Coller (presse-papier) →
 * retour à l'exercice (saisie gardée) → lasso → rechargement → export PDF / PowerPoint ; 1 024 × 768 ; thème sombre ;
 * zone hors du générateur ; copie piégée (scripts, on*, url externes) neutralisée ; deux écrans (copie sur l'écran de la
 * classe, puis depuis la vue du professeur avec l'aperçu).
 */
import { mkdir, writeFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { capture, compteur, contexte, glisser, lireConserve, navigateur, pluspetiteCible, projeter, serveur, dansFenetre } from './commun.mjs'

const [, , BUILD, CAPTURES = 'captures-copier-generateur'] = process.argv
if (!BUILD) {
  console.error('Usage : node scripts/verif-projection/verif-copier-generateur.mjs <build> <captures>')
  process.exit(1)
}
await mkdir(CAPTURES, { recursive: true })
const { verifier, bilan } = compteur()
const srv = await serveur(BUILD)
const browser = await navigateur()
const URL = '/4e/fonction-second-degre/projeter?etapes=etudier&inclure=entrainement'
const CLE = '4e/fonction-second-degre'
const attendre = (page, ms = 400) => page.waitForTimeout(ms)
const toutesErreurs = []

/** Ouvre le générateur gen7 par-dessus la diapo « S'entraîner » ; renvoie le cadre (frame) chargé. */
async function ouvrirGenerateur(page, scene = '') {
  await page.keyboard.press('End')
  await page.waitForSelector(`${scene} .diapo-entrainement-projeter`, { timeout: 30000 })
  await page.locator(`${scene} .diapo-entrainement-projeter`).click()
  return cadreGenerateur(page)
}

async function cadreGenerateur(page) {
  await page.waitForSelector('.exo-generateur iframe', { timeout: 20000 })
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
  await fr.waitForSelector('.entete-exercice .katex', { timeout: 30000 })
  await fr.waitForSelector('.text-input', { timeout: 20000 })
  await attendre(page, 700)
  return fr
}

/** Cadre de l'énoncé du générateur, en px logiques de la scène (1 280 × 720) de cette fenêtre. */
async function cadreEnonce(page) {
  return page.evaluate(() => {
    const iframe = document.querySelector('.exo-generateur iframe')
    const scene = iframe.closest('.projection-scene-cadre').getBoundingClientRect()
    const e = scene.width / 1280
    const ri = iframe.getBoundingClientRect()
    const s = ri.width / iframe.offsetWidth
    const r = iframe.contentDocument.querySelector('.entete-exercice').getBoundingClientRect()
    return { x: (ri.left + r.left * s - scene.left) / e, y: (ri.top + r.top * s - scene.top) / e, w: (r.width * s) / e, h: (r.height * s) / e }
  })
}

/** Texte de l'énoncé (sans le libellé « Énoncé » ni le bouton Écouter), formules lues dans leur TeX. */
async function texteEnonce(fr) {
  return fr.evaluate(() => {
    const c = document.querySelector('.entete-exercice .prompt-text')
    return (c?.textContent ?? '').replace(/\s+/g, ' ').trim()
  })
}

/** Prend l'outil Copier (barres réveillées), tire un cadre autour de l'énoncé (marge m). */
async function selectionnerEnonce(page, { m = 10, mode = 'rectangle' } = {}) {
  // Bouton « Copier » de la barre (le focus peut être dans le générateur : la touche X y serait tapée).
  await page.mouse.move(640, 8)
  await attendre(page, 150)
  await page.locator('button[aria-label="Copier un morceau de la diapo"]').first().click()
  await attendre(page, 300)
  const c = await cadreEnonce(page)
  if (mode === 'lasso') {
    await page.locator('.copie-barre button', { hasText: 'Lasso' }).click()
    const r = await page.locator('.projection-scene--principale .projection-scene-cadre, .prof-scene .projection-scene-cadre').first().boundingBox()
    const k = r.width / 1280
    const pts = []
    for (let i = 0; i <= 24; i++) {
      const a = (i / 24) * Math.PI * 2
      pts.push([c.x + c.w / 2 + Math.cos(a) * (c.w / 2 + 30), c.y + c.h / 2 + Math.sin(a) * (c.h / 2 + 30)])
    }
    await page.mouse.move(r.x + pts[0][0] * k, r.y + pts[0][1] * k)
    await page.mouse.down()
    for (const p of pts) await page.mouse.move(r.x + p[0] * k, r.y + p[1] * k)
    await page.mouse.up()
    await attendre(page, 250)
  } else {
    await glisser(page, [c.x - m, c.y - m], [c.x + c.w + m, c.y + c.h + m], { scene: page.__scene })
  }
  return c
}

/** Morceau du générateur collé : texte, formules, nettoyage. */
async function lireMorceau(page) {
  return page.evaluate(() => {
    const m = document.querySelector('.objet-pose .morceau-generateur')
    if (!m) return null
    const i = m.querySelector('.instantane')
    const k = [...i.querySelectorAll('.katex')]
    const r = m.getBoundingClientRect()
    return {
      texte: i.textContent.replace(/\s+/g, ' ').trim(),
      katex: k.length,
      katexVisibles: k.filter((x) => x.getBoundingClientRect().width > 4).length,
      erreurs: i.querySelectorAll('.katex-error').length,
      scripts: i.querySelectorAll('script, iframe, object, embed, link, meta, style').length,
      on: [...i.querySelectorAll('*')].filter((e) => [...e.attributes].some((a) => /^on/i.test(a.name))).length,
      urls: [...i.querySelectorAll('[style]')].filter((e) => /url\((?!\s*["']?(#|data:image))/i.test(e.getAttribute('style'))).length,
      liens: [...i.querySelectorAll('[href]')].filter((e) => !e.getAttribute('href').startsWith('#')).length,
      w: r.width,
      h: r.height,
      label: m.getAttribute('aria-label'),
    }
  })
}

// ------------------------------------------------------------------------------------------ un écran

async function unEcran({ largeur = 1280, hauteur = 720, sombre = false, complet = false, nom }) {
  console.log(`\n== Un écran ${largeur} × ${hauteur}${sombre ? ' sombre' : ''}`)
  const { ctx, page, erreurs } = await contexte(browser, { largeur, hauteur, sombre, dsf: 2 })
  try {
    await projeter(page, URL)
    const fr = await ouvrirGenerateur(page)
    const enonce = await texteEnonce(fr)
    verifier(enonce.length > 10, `${nom} : énoncé du générateur lu (${enonce.slice(0, 60)}…)`)
    // Saisie de l'élève (outil main) : gardée tout du long.
    const champ = fr.locator('.text-input').first()
    await champ.click()
    await page.keyboard.type('-3,5')
    await selectionnerEnonce(page)
    verifier((await page.locator('.copie-voile').count()) === 1, `${nom} : cadre tiré sur l'énoncé du générateur`)
    verifier((await pluspetiteCible(page, '.copie-bouton')) >= 44, `${nom} : boutons de la barre de copie ≥ 44 px`)
    verifier(await dansFenetre(page, '.copie-barre'), `${nom} : barre de copie dans la fenêtre`)
    await capture(page, CAPTURES, `${nom}-1-selection`)
    await page.getByRole('button', { name: /Coller sur une page blanche/ }).click()
    await page.waitForSelector('.objet-pose .morceau-generateur', { timeout: 8000 }).catch(() => {})
    await attendre(page, 600)
    verifier((await page.locator('.projection-blanc').count()) === 1, `${nom} : « Coller sur une page blanche » ouvre une page blanche`)
    verifier((await page.locator('.exo-generateur[aria-hidden="true"]').count()) === 1, `${nom} : le générateur est caché (pas par-dessus la page blanche), pas fermé`)
    const m = await lireMorceau(page)
    verifier(!!m, `${nom} : morceau du générateur collé`)
    const mots = enonce.split(/\s+/).filter((w) => w.length > 3 && !/[\\^{}=]/.test(w)).slice(0, 6)
    verifier(m && mots.every((w) => m.texte.includes(w)), `${nom} : texte de l'énoncé sur la page blanche (${mots.join(' ')} ⊂ « ${m?.texte.slice(0, 90)} »)`)
    verifier(m && m.katex > 0 && m.katexVisibles > 0 && m.erreurs === 0, `${nom} : formule KaTeX nette, sans erreur (${m?.katex} formule(s), ${m?.erreurs} erreur)`)
    verifier(m && m.scripts === 0 && m.on === 0 && m.urls === 0 && m.liens === 0, `${nom} : instantané nettoyé (aucun script, on*, url externe, lien)`)
    verifier((await page.locator('.objet-cadre').count()) === 1, `${nom} : morceau sélectionné (déplaçable, agrandissable)`)
    verifier((await page.locator('.copie-calque').count()) === 0, `${nom} : outil Copier rangé après le collage`)
    verifier(/S’entraîner/.test((await page.locator('.repere-rattache').textContent().catch(() => '')) ?? ''), `${nom} : « Page blanche de « S’entraîner · … » »`)
    // Fidélité : la formule du morceau a la même proportion que dans le générateur (largeur relative au morceau).
    const fid = await page.evaluate(() => {
      const iframe = document.querySelector('.exo-generateur iframe')
      const d = iframe.contentDocument
      const e = d.querySelector('.entete-exercice')
      const k = e.querySelector('.katex')
      const m = document.querySelector('.objet-pose .morceau-generateur')
      const km = m.querySelector('.katex')
      return { src: k.getBoundingClientRect().width / e.getBoundingClientRect().width, cop: km.getBoundingClientRect().width / m.getBoundingClientRect().width }
    })
    console.log(`  · ${nom} : formule ${(fid.src * 100).toFixed(1)} % de l'énoncé → ${(fid.cop * 100).toFixed(1)} % du morceau`)
    verifier(Math.abs(fid.src - fid.cop) / fid.src < 0.12, `${nom} : mise en page gardée (formule ${(fid.src * 100).toFixed(1)} % de l'énoncé → ${(fid.cop * 100).toFixed(1)} % du morceau, marge comprise)`)
    await capture(page, CAPTURES, `${nom}-2-colle`)
    if (complet) {
      const conserve = await lireConserve(page, CLE)
      const morceaux = (conserve?.pages ?? []).flatMap(([, l]) => l).filter((e) => e.genre === 'morceau' && e.generateur)
      const taille = morceaux[0]?.generateur?.html?.length ?? 0
      console.log(`  · instantané gardé : ${(taille / 1000).toFixed(1)} ko`)
      verifier(morceaux.length === 1 && taille > 200 && taille < 200000, `${nom} : instantané conservé, HTML de ${(taille / 1000).toFixed(1)} ko (< 200 ko)`)
      verifier(morceaux[0] && !/<script|\son\w+=|!important/i.test(morceaux[0].generateur.html), `${nom} : HTML gardé sans script ni on*, styles sans !important`)
      // Agrandir par la poignée du coin bas droit.
      const larg0 = (await page.locator('.objet-pose').first().boundingBox()).width
      const p = await page.locator('.objet-poignee[data-coin="11"]').boundingBox()
      await page.mouse.move(p.x + p.width / 2, p.y + p.height / 2)
      await page.mouse.down()
      await page.mouse.move(p.x + p.width / 2 + 160, p.y + p.height / 2 + 60, { steps: 6 })
      await page.mouse.up()
      await attendre(page, 300)
      const larg1 = (await page.locator('.objet-pose').first().boundingBox()).width
      verifier(larg1 > larg0 + 80, `${nom} : morceau agrandi (${Math.round(larg0)} → ${Math.round(larg1)} px)`)
      const m2 = await lireMorceau(page)
      verifier(m2.katexVisibles > 0 && m2.erreurs === 0, `${nom} : agrandi, la formule reste du KaTeX (net)`)
      await capture(page, CAPTURES, `${nom}-3-agrandi`)
      // Déplacer.
      const b0 = await page.locator('.objet-pose').first().boundingBox()
      await page.mouse.move(b0.x + b0.width / 2, b0.y + b0.height / 2)
      await page.mouse.down()
      await page.mouse.move(b0.x + b0.width / 2 - 60, b0.y + b0.height / 2 + 50, { steps: 6 })
      await page.mouse.up()
      await attendre(page, 300)
      const b1 = await page.locator('.objet-pose').first().boundingBox()
      verifier(Math.abs(b1.x - b0.x + 60) < 8 && Math.abs(b1.y - b0.y - 50) < 8, `${nom} : morceau déplacé (${Math.round(b1.x - b0.x)}, ${Math.round(b1.y - b0.y)})`)
      // Annuler : le déplacement, l'agrandissement, puis le morceau.
      await page.keyboard.press('Control+z')
      await attendre(page, 250)
      await page.keyboard.press('Control+z')
      await attendre(page, 250)
      const larg2 = (await page.locator('.objet-pose').first().boundingBox()).width
      verifier(Math.abs(larg2 - larg0) < 2, `${nom} : Ctrl+Z défait le déplacement puis l’agrandissement`)
      await page.keyboard.press('Control+z')
      await attendre(page, 300)
      verifier((await page.locator('.objet-pose').count()) === 0, `${nom} : Ctrl+Z retire ensuite le morceau collé`)
      // « Coller » de la petite barre : la copie du générateur est gardée en mémoire.
      const pp = await page.evaluate(() => JSON.parse(localStorage.getItem('projection:presse-papier') ?? 'null'))
      verifier(pp && pp.generateur && typeof pp.generateur.html === 'string', 'presse-papier : la copie du générateur est gardée')
      await page.mouse.move(640, 8)
      await page.locator('.blanc-coller').click()
      await attendre(page, 500)
      verifier((await page.locator('.objet-pose .morceau-generateur .katex').count()) > 0, `${nom} : « Coller » (petite barre) repose l'énoncé copié`)
      // Retour à l'exercice : générateur retrouvé tel quel (saisie gardée).
      await page.keyboard.press('Escape')
      await page.keyboard.press('b')
      await attendre(page, 600)
      verifier((await page.locator('.exo-generateur:not([aria-hidden])').count()) === 1, `${nom} : retour à l'exercice (B) : le générateur est là`)
      verifier((await champ.inputValue()) === '-3,5', `${nom} : saisie gardée (« ${await champ.inputValue()} »)`)
      verifier((await page.locator('.objet-pose').count()) === 0, `${nom} : le morceau reste sur la page blanche (pas sur le générateur)`)
      await capture(page, CAPTURES, `${nom}-4-retour-exercice`)
      // Lasso.
      await selectionnerEnonce(page, { mode: 'lasso' })
      await page.getByRole('button', { name: /Coller sur une page blanche/ }).click()
      await page.waitForSelector('.objet-pose .morceau-generateur', { timeout: 8000 }).catch(() => {})
      await attendre(page, 500)
      const clip = await page.evaluate(() => document.querySelector('.objet-pose .morceau-generateur')?.style.clipPath ?? '')
      verifier(/polygon/.test(clip), `${nom} : lasso → morceau découpé à main levée`)
      verifier(((await lireMorceau(page))?.katex ?? 0) > 0, `${nom} : lasso → énoncé copié (KaTeX)`)
      await capture(page, CAPTURES, `${nom}-5-lasso`)
      // (Zone hors du générateur : seule la bande sous lui, cachée par la barre, l'est — non testée au pointeur.)
      await page.keyboard.press('b')
      await attendre(page, 500)
      await page.keyboard.press('Escape')
      await page.keyboard.press('Escape')
      await attendre(page, 1200)
      // Rechargement : la page blanche et son morceau du générateur reviennent.
      await page.reload({ waitUntil: 'domcontentloaded' })
      await page.waitForSelector('.projection-scene-diapo .diapo', { timeout: 40000 })
      await attendre(page, 800)
      await page.keyboard.press('End')
      await attendre(page, 500)
      await page.keyboard.press('b')
      await attendre(page, 800)
      for (let i = 0; i < 4 && (await page.locator('.objet-pose .morceau-generateur').count()) === 0; i++) {
        const prec = page.getByRole('button', { name: 'Page blanche précédente' })
        if (!(await prec.count()) || (await prec.isDisabled())) break
        await prec.click()
        await attendre(page, 300)
      }
      const m3 = await lireMorceau(page)
      verifier(m3 && m3.katex > 0 && m3.erreurs === 0 && mots.every((w) => m3.texte.includes(w)), `${nom} : rechargement : l'énoncé copié est toujours là (texte, KaTeX)`)
      await capture(page, CAPTURES, `${nom}-7-apres-rechargement`)
      // Export PDF + PowerPoint : l'énoncé y est.
      await page.keyboard.press('b')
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
      verifier(/Énoncé copié du générateur gen7/.test(notes) && mots.slice(0, 3).every((w) => notes.includes(w)), `PowerPoint : notes « Énoncé copié du générateur gen7 : … » avec le texte`)
      const medias = execFileSync('sh', ['-c', `unzip -l "${join(CAPTURES, 'export.pptx')}" | grep -c 'ppt/media/' || true`]).toString().trim()
      verifier(Number(medias) > 0, `PowerPoint : pages en images nettes (${medias} images)`)
      const pdf = execFileSync('pdftotext', [join(CAPTURES, 'export.pdf'), '-']).toString()
      verifier(mots.slice(0, 3).every((w) => pdf.includes(w.replace(/[’]/g, "'"))), `PDF : texte de l'énoncé présent (cherchable)`)
      // Page du PDF qui contient l'énoncé : rendue en image pour relecture.
      const pages = pdf.split('\f')
      const n = pages.findIndex((t) => mots.slice(0, 2).every((w) => t.includes(w.replace(/[’]/g, "'")))) + 1
      if (n > 0) execFileSync('pdftoppm', ['-png', '-r', '110', '-f', String(n), '-l', String(n), join(CAPTURES, 'export.pdf'), join(CAPTURES, 'pdf-page')])
      verifier(n > 0, `PDF : page ${n} = page blanche avec l'énoncé (rendue en image)`)
    }
    verifier(erreurs.length === 0, `${nom} : 0 erreur console (${erreurs.slice(0, 3).join(' | ')})`)
    toutesErreurs.push(...erreurs)
  } catch (e) {
    console.error(e)
    verifier(false, `${nom} : exception ${e.message}`)
    await page.screenshot({ path: join(CAPTURES, `${nom}-erreur.png`) }).catch(() => {})
  }
  await ctx.close()
}

// ------------------------------------------------------------------------------------------ copie piégée

async function copiePiegee() {
  console.log('\n== Copie piégée (presse-papier modifié à la main) : rien ne s’exécute')
  const { ctx, page, erreurs } = await contexte(browser)
  try {
    await projeter(page, URL)
    await page.evaluate(() => {
      const html =
        '<div style="position:absolute;left:0;top:0;width:300px;height:80px;background:url(https://exemple.invalid/x.png);color:rgb(200,0,0)">Texte sûr' +
        '<script>window.__piege = 1</script><img src="x" onerror="window.__piege = 2"><a href="javascript:window.__piege=3">lien</a>' +
        '<svg width="50" height="50" onload="window.__piege=4"><use href="https://exemple.invalid/s.svg#a"/><circle cx="25" cy="25" r="20" fill="url(#g)"/></svg>' +
        '<iframe src="https://exemple.invalid"></iframe><span style="behavior:url(x.htc);width:expression(alert(1))">ok</span></div>'
      localStorage.setItem('projection:presse-papier', JSON.stringify({ source: 'x', pas: 0, cadre: { x: 0, y: 0, w: 300, h: 80 }, generateur: { html, w: 300, h: 80, gen: 'gen7', texte: 'Texte sûr' } }))
    })
    await page.reload({ waitUntil: 'domcontentloaded' })
    await page.waitForSelector('.projection-scene-diapo .diapo', { timeout: 40000 })
    await attendre(page, 600)
    await page.keyboard.press('b')
    await attendre(page, 500)
    await page.mouse.move(640, 8)
    await page.locator('.blanc-coller').click()
    await attendre(page, 800)
    const m = await lireMorceau(page)
    const piege = await page.evaluate(() => window.__piege ?? null)
    verifier(m && /Texte sûr/.test(m.texte), 'copie piégée : le texte est collé')
    verifier(piege === null, `copie piégée : aucun script exécuté (${piege})`)
    verifier(m && m.scripts === 0 && m.on === 0 && m.urls === 0 && m.liens === 0, `copie piégée : script, iframe, on*, url externe, javascript: retirés (${JSON.stringify(m && { s: m.scripts, on: m.on, u: m.urls, l: m.liens })})`)
    const reste = await page.evaluate(() => document.querySelector('.objet-pose .morceau-generateur .instantane').innerHTML)
    verifier(!/exemple\.invalid|expression|behavior|<img/i.test(reste), 'copie piégée : rien de l’extérieur dans le HTML affiché')
    verifier(erreurs.filter((e) => !/exemple\.invalid/.test(e)).length === 0, `copie piégée : 0 erreur console (${erreurs.slice(0, 2).join(' | ')})`)
  } catch (e) {
    console.error(e)
    verifier(false, `copie piégée : exception ${e.message}`)
  }
  await ctx.close()
}

// ------------------------------------------------------------------------------------------ deux écrans

async function deuxEcrans() {
  console.log('\n== Deux écrans')
  const { ctx, page: prof, erreurs } = await contexte(browser, { largeur: 1280, hauteur: 800, dsf: 2 })
  try {
    await projeter(prof, `${URL}&role=prof`)
    const classe = await ctx.newPage()
    await classe.setViewportSize({ width: 1280, height: 720 })
    await projeter(classe, `${URL}&role=diapos`)
    await classe.locator('.projection-accueil button', { hasText: 'Continuer sans' }).click().catch(() => {})
    await prof.bringToFront()
    await prof.keyboard.press('End')
    await prof.waitForSelector('.prof-scene .diapo-entrainement-projeter', { timeout: 30000 })
    await prof.locator('.prof-scene .diapo-entrainement-projeter').click()
    await prof.waitForSelector('.prof-scene .exo-ailleurs', { timeout: 20000 })
    const fr = await cadreGenerateur(classe)
    const enonce = await texteEnonce(fr)
    const mots = enonce.split(/\s+/).filter((w) => w.length > 3 && !/[\\^{}=]/.test(w)).slice(0, 5)
    // 1) Copie sur l'écran de la classe (la souris du professeur sur l'écran projeté).
    await classe.bringToFront()
    const champ = fr.locator('.text-input').first()
    await champ.click()
    await classe.keyboard.type('7')
    await selectionnerEnonce(classe)
    await classe.getByRole('button', { name: /Coller sur une page blanche/ }).click()
    await classe.waitForSelector('.objet-pose .morceau-generateur', { timeout: 8000 }).catch(() => {})
    await attendre(classe, 800)
    const mc = await lireMorceau(classe)
    verifier(mc && mc.katex > 0 && mots.every((w) => mc.texte.includes(w)), 'deux écrans : copié sur l’écran de la classe → page blanche avec l’énoncé')
    await prof.bringToFront()
    await prof.waitForSelector('.prof-scene .objet-pose .morceau-generateur', { timeout: 8000 }).catch(() => {})
    await attendre(prof, 500)
    const mp = await lireMorceau(prof)
    verifier(mp && mp.katex > 0 && mp.erreurs === 0 && mots.every((w) => mp.texte.includes(w)), 'deux écrans : la vue du professeur montre la même page blanche et l’énoncé')
    await capture(prof, CAPTURES, 'D-1-prof-page-blanche')
    await capture(classe, CAPTURES, 'D-2-classe-page-blanche')
    // Retour à l'exercice depuis la vue du professeur : le générateur reprend tel quel au tableau.
    await prof.keyboard.press('b')
    await attendre(prof, 800)
    verifier((await classe.locator('.exo-generateur:not([aria-hidden])').count()) === 1 && (await champ.inputValue()) === '7', `deux écrans : retour à l'exercice, saisie gardée au tableau (« ${await champ.inputValue()} »)`)
    // 2) Copie depuis la vue du professeur : aperçu figé de l'écran de la classe, puis copie demandée à la fenêtre projetée.
    prof.__scene = '.prof-scene'
    await prof.locator('.prof-scene').hover()
    await prof.locator('button[aria-label="Copier un morceau de la diapo"]').first().click()
    await prof.waitForSelector('.copie-apercu .instantane', { timeout: 8000 }).catch(() => {})
    await attendre(prof, 400)
    const apercu = await prof.evaluate(() => {
      const a = document.querySelector('.copie-apercu .instantane')
      return a ? { texte: a.textContent.replace(/\s+/g, ' '), katex: a.querySelectorAll('.katex').length } : null
    })
    verifier(apercu && apercu.katex > 0 && mots.every((w) => apercu.texte.includes(w)), 'vue du professeur : aperçu figé de l’écran de la classe sous la sélection')
    const barre = await prof.evaluate(() => {
      const b = document.querySelector('.copie-barre').getBoundingClientRect()
      const e = [...document.querySelectorAll('.copie-apercu .instantane *')].find((x) => /Étudie|Énoncé|ÉNONCÉ/i.test(x.textContent ?? '') && x.children.length === 0)?.getBoundingClientRect()
      const coupes = [...document.querySelectorAll('.copie-barre .copie-bouton')].filter((x) => x.scrollWidth > x.clientWidth + 1).length
      return { coupes, recouvre: e ? !(b.bottom < e.top || b.top > e.bottom || b.right < e.left || b.left > e.right) : null }
    })
    verifier(barre.coupes === 0 && barre.recouvre === false, `vue du professeur : barre de copie lisible (aucun bouton tronqué), sans cacher l’énoncé (${JSON.stringify(barre)})`)
    verifier((await pluspetiteCible(prof, '.copie-bouton')) >= 44, 'vue du professeur : boutons de la barre de copie ≥ 44 px réels')
    await capture(prof, CAPTURES, 'D-3-prof-apercu')
    // Cadre autour de l'énoncé, aux coordonnées de la scène de la classe (même scène logique 1 280 × 720).
    const c = await cadreEnonce(classe)
    await glisser(prof, [c.x - 10, c.y - 10], [c.x + c.w + 10, c.y + c.h + 10], { scene: '.prof-scene' })
    await capture(prof, CAPTURES, 'D-4-prof-selection')
    await prof.getByRole('button', { name: /Coller sur une page blanche/ }).click()
    await prof.waitForSelector('.prof-scene .objet-pose .morceau-generateur', { timeout: 10000 }).catch(() => {})
    await attendre(prof, 800)
    const mp2 = await lireMorceau(prof)
    verifier(mp2 && mp2.katex > 0 && mots.every((w) => mp2.texte.includes(w)), 'vue du professeur : « Coller sur une page blanche » → énoncé copié depuis l’écran de la classe')
    await attendre(classe, 500)
    const mc2 = await lireMorceau(classe)
    verifier(mc2 && mc2.katex > 0 && (await classe.locator('.exo-generateur[aria-hidden="true"]').count()) === 1, 'écran de la classe : la nouvelle page blanche et l’énoncé, générateur caché')
    verifier((await classe.locator('.copie-calque, .copie-apercu').count()) === 0, 'écran de la classe : ni sélection ni aperçu du professeur')
    await capture(prof, CAPTURES, 'D-5-prof-colle')
    await capture(classe, CAPTURES, 'D-6-classe-colle')
    verifier(erreurs.length === 0, `deux écrans : 0 erreur console (${erreurs.slice(0, 3).join(' | ')})`)
  } catch (e) {
    console.error(e)
    verifier(false, `deux écrans : exception ${e.message}`)
    await prof.screenshot({ path: join(CAPTURES, 'D-erreur.png') }).catch(() => {})
  }
  await ctx.close()
}

await unEcran({ nom: 'A-1280', complet: true })
await unEcran({ nom: 'B-1024', largeur: 1024, hauteur: 768 })
await unEcran({ nom: 'C-sombre', sombre: true })
await copiePiegee()
await deuxEcrans()
await writeFile(join(CAPTURES, 'erreurs-console.txt'), toutesErreurs.join('\n'))
await browser.close()
srv.close()
process.exit(bilan() ? 1 : 0)
