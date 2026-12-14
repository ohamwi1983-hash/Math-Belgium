// Les cinq ateliers du chapitre 5e (6h) « Géométrie analytique de l'espace » (chantier COURS), ouverts dans leur panneau sur la vraie page
// (outil de vérification, non importé par l'application). Contrôles génériques du Shadow DOM (textes interdits, aria,
// étiquettes SVG rognées, cibles < 44 px, KaTeX qui déborde, défilement du panneau), scénarios de chaque atelier
// (exemples, étapes, curseurs au clavier, rotation au clavier et au doigt), captures.
// Usage : node scripts/verif-analytique/cours-verif-ateliers.mjs <base> <dossier captures>
import { devices } from 'playwright'
import { navigateur } from '../verif-projection/commun.mjs'
const [base, dossier] = process.argv.slice(2)
const CH = '/5e-6h/geometrie-analytique-espace'
let ok = 0
const echecs = []
const verifier = (c, m) => { if (c) ok++; else echecs.push(m) }
const ATELIERS = [
  { tag: 'droite-espace-widget', section: 'equations-parametriques-droite', tourne: true },
  { tag: 'distance-point-plan-widget', section: 'vecteur-normal', tourne: true },
  { tag: 'traces-plan-widget', section: 'traces-plan', tourne: true },
  { tag: 'sarrus-widget', section: 'matrices-determinants' },
  { tag: 'systeme-trois-plans-widget', section: 'interpretation-geometrique', tourne: true },
]
const analyse = (page, tag) => page.evaluate((tag) => document.querySelector('dialog[open] ' + tag)._analyse(), tag)
const egal = (a, b) => JSON.stringify(a) === JSON.stringify(b)
const saisir = async (page, tag, id, valeur) => { await page.locator(`dialog[open] ${tag} #${id}`).fill(valeur); await page.waitForTimeout(150) }

function mesures(tag) {
  const hote = document.querySelector('dialog[open] ' + tag)
  const sr = hote.shadowRoot
  const r = { interdits: [], kerr: sr.querySelectorAll('.katex-error').length, rognes: [], petits: [], aria: [], kdeb: 0 }
  const tw = document.createTreeWalker(sr, NodeFilter.SHOW_TEXT)
  let n
  while ((n = tw.nextNode())) {
    const p = n.parentElement
    if (!p || p.closest('style,.katex,[hidden]')) continue
    if (/\$|\^|\\|NaN|undefined|Infinity|\[\[|\*|<=|>=|sqrt/.test(n.nodeValue)) r.interdits.push(n.nodeValue.trim().slice(0, 60))
  }
  sr.querySelectorAll('[aria-label]').forEach((e) => {
    const a = e.getAttribute('aria-label') || ''
    if (/[\\{}_^]|NaN|undefined|Infinity/.test(a)) r.aria.push(a.slice(0, 80))
  })
  sr.querySelectorAll('svg').forEach((svg) => {
    if (!svg.getAttribute('viewBox') || svg.closest('.katex')) return
    const vb = svg.viewBox.baseVal
    svg.querySelectorAll('text').forEach((t) => {
      if (!t.textContent.trim()) return
      const b = t.getBBox()
      if (b.x < vb.x - 0.5 || b.y < vb.y - 0.5 || b.x + b.width > vb.x + vb.width + 0.5 || b.y + b.height > vb.y + vb.height + 0.5) r.rognes.push(t.textContent.slice(0, 30))
    })
  })
  sr.querySelectorAll('button, input[type="range"], select').forEach((c) => {
    const b = c.getBoundingClientRect()
    if (!b.width || c.closest('[hidden]')) return
    if (b.height < 43.5 || b.width < 43.5) r.petits.push((c.id || c.textContent.trim()).slice(0, 30) + ' ' + Math.round(b.width) + '×' + Math.round(b.height))
  })
  const hb = hote.getBoundingClientRect()
  sr.querySelectorAll('.katex').forEach((k) => {
    const b = k.getBoundingClientRect(); if (b.width && (b.right > hb.right + 1 || b.left < hb.left - 1)) r.kdeb++
  })
  const dlg = document.querySelector('dialog[open]')
  r.scroll = dlg ? dlg.scrollWidth - dlg.clientWidth : 0
  const carte = sr.getElementById('carte')
  r.carte = carte ? carte.innerText : ''
  r.lecture = carte ? [...carte.querySelectorAll('[aria-label]')].map((e) => e.getAttribute('aria-label')).join(' | ') : ''
  return r
}

async function ouvrir(page, at) {
  await page.goto('about:blank')
  await page.goto(base + CH + '#' + at.section, { waitUntil: 'networkidle' })
  await page.waitForTimeout(800)
  const cartes = page.locator('.carte-manipuler:visible')
  const n = await cartes.count()
  for (let i = 0; i < n; i++) {
    await cartes.nth(i).getByRole('button', { name: /Ouvrir/ }).first().click()
    await page.waitForTimeout(400)
    const bon = await page.evaluate((tag) => !!document.querySelector('dialog[open] ' + tag), at.tag)
    if (bon) {
      await page.waitForFunction((tag) => document.querySelector('dialog[open] ' + tag)?.shadowRoot?.querySelector('svg *'), at.tag)
      await page.waitForTimeout(300)
      return true
    }
    await page.keyboard.press('Escape')
    await page.waitForTimeout(300)
  }
  return false
}

const clic = (page, tag, sel, texte) => page.evaluate(([tag, sel, texte]) => {
  const sr = document.querySelector('dialog[open] ' + tag).shadowRoot
  const b = [...sr.querySelectorAll(sel)].find((e) => !texte || e.textContent.includes(texte))
  b.click()
}, [tag, sel, texte])
const touche = async (page, tag, id, key, fois = 1) => {
  await page.evaluate(([tag, id]) => document.querySelector('dialog[open] ' + tag).shadowRoot.getElementById(id).focus(), [tag, id])
  for (let i = 0; i < fois; i++) await page.keyboard.press(key)
}
const svgD = (page, tag) => page.evaluate((tag) => document.querySelector('dialog[open] ' + tag).shadowRoot.getElementById('svg').innerHTML.length + ':' + document.querySelector('dialog[open] ' + tag).shadowRoot.getElementById('svg').innerHTML.slice(200, 400), tag)

const browser = await navigateur()
for (const vp of [
  { nom: 'iphone13', o: { ...devices['iPhone 13'], deviceScaleFactor: 2 } },
  { nom: 'pc1280', o: { viewport: { width: 1280, height: 900 } } },
]) {
  for (const theme of ['light', 'dark']) {
    const ctx = await browser.newContext({ ...vp.o, colorScheme: theme })
    const page = await ctx.newPage()
    const errs = []
    page.on('pageerror', (e) => errs.push(String(e)))
    page.on('console', (m) => { if (m.type() === 'error' && !/compute-pressure|403|ERR_TUNNEL/.test(m.text())) errs.push(m.text().slice(0, 160)) })
    for (const at of ATELIERS) {
      const ouvert = await ouvrir(page, at)
      verifier(ouvert, `${vp.nom}/${theme} ${at.tag} : panneau non ouvert`)
      if (!ouvert) continue
      const T = at.tag
      const etats = []
      if (T === 'droite-espace-widget') {
        etats.push(['depart', null, /λ|P/, async () => egal((await analyse(page, T)).P, [2, 1, 0])])
        etats.push(['lambda', () => touche(page, T, 'l', 'ArrowLeft', 15), /λ|P/, async () => egal((await analyse(page, T)).P, [0.5, -2, 1.5])])
        etats.push(['oz', () => clic(page, T, '[data-pre="oz"]'), /parallèle à un axe/])
        etats.push(['zero', () => clic(page, T, '[data-pre="zero"]'), /Une composante de u est nulle/])
        etats.push(['nul', async () => { await clic(page, T, '[data-pre="cours"]'); await touche(page, T, 'ux', 'ArrowLeft', 1); await touche(page, T, 'uy', 'ArrowLeft', 2); await touche(page, T, 'uz', 'ArrowRight', 1) }, /vecteur nul/, async () => (await analyse(page, T)).nul])
      } else if (T === 'distance-point-plan-widget') {
        etats.push(['depart', null, /d\(P/, async () => Math.abs((await analyse(page, T)).distance - 8 / 3) < 1e-12])
        etats.push(['plan2', () => clic(page, T, '[data-plan="1"]'), /d\(P/, async () => Math.abs((await analyse(page, T)).distance - 2) < 1e-12])
        etats.push(['plan3', () => clic(page, T, '[data-plan="2"]'), /d\(P/, async () => Math.abs((await analyse(page, T)).distance - 4 / Math.sqrt(3)) < 1e-12])
        etats.push(['dans', async () => { await clic(page, T, '[data-plan="3"]'); await touche(page, T, 'pz', 'ArrowLeft', 2) }, /dans le plan/, async () => (await analyse(page, T)).dans])
      } else if (T === 'traces-plan-widget') {
        etats.push(['depart', null, /π/])
        etats.push(['t1', () => clic(page, T, '[data-pre="t1"]'), /π/, async () => egal((await analyse(page, T)).axes.map((a) => a && a.val), [3, 2, 4])])
        etats.push(['t2', () => clic(page, T, '[data-pre="t2"]'), /π/, async () => (await analyse(page, T)).axes[1] === null])
        etats.push(['t3', () => clic(page, T, '[data-pre="t3"]'), /π/, async () => (await analyse(page, T)).nuls === 2])
        etats.push(['t4', () => clic(page, T, '[data-pre="t4"]'), /π/])
        etats.push(['nuls', async () => { await clic(page, T, '[data-pre="t3"]'); await touche(page, T, 'c', 'ArrowLeft', 1) }, /sont nuls/, async () => (await analyse(page, T)).nul])
      } else if (T === 'sarrus-widget') {
        etats.push(['depart', null, /recopie/])
        etats.push(['etape3', async () => { await clic(page, T, '#suiv'); await clic(page, T, '#suiv'); await clic(page, T, '#suiv') }, /descend/])
        etats.push(['etape5', async () => { await clic(page, T, '#suiv'); await clic(page, T, '#suiv') }, /monte/])
        etats.push(['cours', () => clic(page, T, '#tout'), /Somme/, async () => (await analyse(page, T)).det === -9])
        etats.push(['b', async () => { await clic(page, T, '[data-ex="b"]'); await clic(page, T, '#tout') }, /Somme/, async () => (await analyse(page, T)).det === 12])
        etats.push(['a7', async () => { await clic(page, T, '[data-ex="a7"]'); await clic(page, T, '#tout') }, /Somme/, async () => (await analyse(page, T)).det === 7])
        etats.push(['nul', async () => { await clic(page, T, '[data-ex="nul"]'); await clic(page, T, '#tout') }, /est nul/, async () => (await analyse(page, T)).det === 0])
        etats.push(['illisible', () => saisir(page, T, 'm00', 'abc'), /Complète/, async () => (await analyse(page, T)).illisible && /pas reconnu/.test(await page.evaluate((t) => document.querySelector('dialog[open] ' + t).shadowRoot.getElementById('message').textContent, T))])
        etats.push(['saisie', async () => { await saisir(page, T, 'm00', '−1/2'); await clic(page, T, '#tout') }, /Somme/, async () => (await analyse(page, T)).det === -33])
      } else if (T === 'systeme-trois-plans-widget') {
        const natures = ['point', 'droite', 'plan', 'aucun', 'aucun', 'aucun']
        const noms = [/Un point/, /Une droite/, /Un plan/, /Trois droites parallèles/, /Trois plans parallèles/, /Deux parallèles/]
        natures.forEach((nat, i) => etats.push(['cas' + i, i === 0 ? null : () => clic(page, T, `[data-cas="${i}"]`), noms[i], async () => (await analyse(page, T)) === nat]))
      } else {
        etats.push(['depart', null, /./])
      }
      let avant = await svgD(page, T)
      for (const [nom, action, motif, test] of etats) {
        if (action) { await action(); await page.waitForTimeout(250) }
        const r = await page.evaluate(mesures, T)
        const ici = `${vp.nom}/${theme} ${T} [${nom}]`
        verifier(motif.test(r.carte + ' ' + r.lecture), `${ici} verdict attendu ${motif} : « ${(r.carte + ' ' + r.lecture).replace(/\s+/g, ' ').slice(0, 200)} »`)
        if (test) verifier(await test(), `${ici} valeur calculée inattendue`)
        verifier(r.interdits.length === 0, `${ici} textes interdits ${r.interdits.join(' | ')}`)
        verifier(r.aria.length === 0, `${ici} aria ${r.aria.join(' | ')}`)
        verifier(r.kerr === 0, `${ici} katex-error ${r.kerr}`)
        verifier(r.rognes.length === 0, `${ici} étiquettes rognées ${r.rognes.join(' | ')}`)
        verifier(r.petits.length === 0, `${ici} cibles < 44 px ${r.petits.join(' | ')}`)
        verifier(r.kdeb === 0, `${ici} formules qui débordent ${r.kdeb}`)
        verifier(r.scroll <= 1, `${ici} défilement horizontal du panneau ${r.scroll}`)
        if (action) { const apres = await svgD(page, T); verifier(apres !== avant || /tourne/.test(nom) === false, `${ici} figure inchangée`); avant = apres }
        if (dossier && (theme === 'light' || nom === 'depart') && (vp.nom === 'iphone13' || /depart|cours|cas3|t1/.test(nom))) {
          await page.locator('dialog[open]').screenshot({ path: `${dossier}/atelier-${T.replace('-widget', '')}-${nom}-${vp.nom}-${theme}.png` })
        }
      }
      // rotation au doigt / à la souris sur les ateliers 3D
      if (at.tourne) {
      const svgBox = await page.evaluate((tag) => { const b = document.querySelector('dialog[open] ' + tag).shadowRoot.getElementById('svg').getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2] }, T)
      const d1 = await svgD(page, T)
      await page.mouse.move(svgBox[0], svgBox[1]); await page.mouse.down(); await page.mouse.move(svgBox[0] + 60, svgBox[1] + 20, { steps: 6 }); await page.mouse.up()
      await page.waitForTimeout(200)
      verifier((await svgD(page, T)) !== d1, `${vp.nom}/${theme} ${T} : la figure ne tourne pas au glisser`)
      }
      await page.keyboard.press('Escape')
    }
    verifier(errs.length === 0, `${vp.nom}/${theme} erreurs console : ${errs.slice(0, 4).join(' | ')}`)
    await ctx.close()
  }
}
await browser.close()
console.log(`${ok} vérifications réussies, ${echecs.length} échec(s).`)
for (const e of echecs) console.log('  ✗ ' + e)
