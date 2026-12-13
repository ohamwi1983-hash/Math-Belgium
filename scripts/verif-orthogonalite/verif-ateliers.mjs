// Les cinq ateliers du chapitre 5e (6h) « Orthogonalité dans l'espace », ouverts dans leur panneau sur la vraie page
// (outil de vérification, non importé par l'application). Contrôles génériques du Shadow DOM (textes interdits, aria,
// étiquettes SVG rognées, cibles < 44 px, KaTeX qui déborde, défilement du panneau), scénarios de chaque atelier
// (exemples, étapes, curseurs au clavier, rotation au clavier et au doigt), captures.
// Usage : node scripts/verif-orthogonalite/verif-ateliers.mjs <base> <dossier captures>
import { devices } from 'playwright'
import { navigateur } from '../verif-projection/commun.mjs'
const [base, dossier] = process.argv.slice(2)
const CH = '/5e-6h/orthogonalite-espace'
let ok = 0
const echecs = []
const verifier = (c, m) => { if (c) ok++; else echecs.push(m) }
const ATELIERS = [
  { tag: 'orthogonalite-cube-widget', section: 'droites-orthogonales' },
  { tag: 'droite-plan-widget', section: 'droite-perpendiculaire-plan' },
  { tag: 'perpendiculaire-commune-widget', section: 'perpendiculaire-commune' },
  { tag: 'distances-cube-widget', section: 'distances' },
  { tag: 'plan-mediateur-widget', section: 'plan-mediateur' },
]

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
const choisir = (page, tag, id, valeur) => page.evaluate(([tag, id, valeur]) => {
  const s = document.querySelector('dialog[open] ' + tag).shadowRoot.getElementById(id)
  s.value = valeur
  s.dispatchEvent(new Event('change'))
}, [tag, id, valeur])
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
      const attendre = (motif, quoi) => ['', async (r) => verifier(motif.test(r.carte + ' ' + r.lecture), `${vp.nom}/${theme} ${T} ${quoi} : « ${(r.carte + ' ' + r.lecture).slice(0, 160)} »`)]
      if (T === 'orthogonalite-cube-widget') {
        etats.push(['depart', null, /Gauches et orthogonales/])
        etats.push(['ex-AB-BG', () => clic(page, T, '[data-ex]', '(AB) et (BG)'), /Sécantes et perpendiculaires/])
        etats.push(['ex-DC-EB', () => clic(page, T, '[data-ex]', '(DC) et (EB)'), /Gauches, pas orthogonales[\s\S]*45°/])
        etats.push(['ex-ED-BG', () => clic(page, T, '[data-ex]', '(ED) et (BG)'), /Gauches et orthogonales/])
        etats.push(['ex-AG-BD', () => clic(page, T, '[data-ex]', '(AG) et (BD)'), /Gauches et orthogonales/])
        etats.push(['paralleles', async () => { await choisir(page, T, 'a1', 'A'); await choisir(page, T, 'a2', 'B'); await choisir(page, T, 'b1', 'H'); await choisir(page, T, 'b2', 'G') }, /Droites parallèles/])
        etats.push(['secantes-hors', async () => { await choisir(page, T, 'a1', 'A'); await choisir(page, T, 'a2', 'J'); await choisir(page, T, 'b1', 'E'); await choisir(page, T, 'b2', 'F') }, /Sécantes, pas perpendiculaires[\s\S]*hors du cube/])
        etats.push(['tourne-clavier', async () => { await touche(page, T, 'svg', 'ArrowLeft', 3); await touche(page, T, 'svg', 'ArrowUp', 1) }, /Sécantes/])
      } else if (T === 'droite-plan-widget') {
        etats.push(['depart', null, /pas perpendiculaire/])
        etats.push(['seul-a', () => clic(page, T, '#seul-a'), /Un seul angle droit ne suffit pas/])
        etats.push(['a-et-b', () => clic(page, T, '#verticale'), /d ⊥ α/])
        etats.push(['c-tourne', () => touche(page, T, 'gam', 'ArrowRight', 7), /d ⊥ α/])
        etats.push(['inclinee', () => touche(page, T, 'phi', 'ArrowRight', 20), /pas perpendiculaire|Un seul/])
      } else if (T === 'perpendiculaire-commune-widget') {
        etats.push(['depart', null, /sont gauches/])
        etats.push(['etape1', () => clic(page, T, '#suiv'), /Étape 1/])
        etats.push(['etape2', () => clic(page, T, '#suiv'), /Étape 2/])
        etats.push(['retour', () => clic(page, T, '#prec'), /Étape 1/])
        etats.push(['tout-DE-CH', () => clic(page, T, '#tout'), /Étape 4[\s\S]*racine carrée de 3/])
        etats.push(['DH-CE', async () => { await clic(page, T, '[data-ex]', '(DH) et (CE)'); await clic(page, T, '#tout') }, /racine carrée de 2/])
        etats.push(['EF-CH', async () => { await clic(page, T, '[data-ex]', '(EF) et (CH)'); await clic(page, T, '#tout') }, /au sommet E/])
        etats.push(['CE-BG', async () => { await clic(page, T, '[data-ex]', '(CE) et (BG)'); await clic(page, T, '#tout') }, /racine carrée de 6/])
        etats.push(['paralleles', () => clic(page, T, '[data-ex]', '(BC) et (EH)'), /parallèles[\s\S]*infinité/])
      } else if (T === 'distances-cube-widget') {
        etats.push(['depart-A-BDE', null, /racine carrée de 3, sur 3/])
        etats.push(['droite-B-AG', () => clic(page, T, '[data-mode="droite"]'), /racine carrée de 6, sur 3/])
        etats.push(['droites-DE-CH', () => clic(page, T, '[data-mode="droites"]'), /racine carrée de 3, sur 3/])
        etats.push(['droites-AE-BD', async () => { await choisir(page, T, 'm1', 'A'); await choisir(page, T, 'm2', 'E'); await choisir(page, T, 'l1', 'B'); await choisir(page, T, 'l2', 'D') }, /racine carrée de 2, sur 2/])
        etats.push(['droites-AB-CH', async () => { await choisir(page, T, 'm1', 'A'); await choisir(page, T, 'm2', 'B'); await choisir(page, T, 'l1', 'C'); await choisir(page, T, 'l2', 'H') }, /gauches[\s\S]*: a /])
        etats.push(['plan-A-BDHF', async () => { await clic(page, T, '[data-mode="plan"]'); await choisir(page, T, 'p1', 'B'); await choisir(page, T, 'p2', 'D'); await choisir(page, T, 'p3', 'H') }, /racine carrée de 2, sur 2/])
        etats.push(['point-dans-plan', () => choisir(page, T, 'x', 'B'), /distance vaut 0/])
      } else if (T === 'plan-mediateur-widget') {
        etats.push(['depart', null, /\|PA\| ≠ \|PB\|/])
        etats.push(['placer', () => clic(page, T, '#placer'), /\|PA\| = \|PB\|/])
        etats.push(['plan', () => clic(page, T, '#plan'), /\|PA\| = \|PB\|/])
        etats.push(['bouge-y', () => touche(page, T, 'y', 'ArrowRight', 5), /\|PA\| = \|PB\|/])
        etats.push(['bouge-x', () => touche(page, T, 'x', 'ArrowLeft', 3), /≠/])
      }
      let avant = await svgD(page, T)
      for (const [nom, action, motif] of etats) {
        if (action) { await action(); await page.waitForTimeout(250) }
        const r = await page.evaluate(mesures, T)
        const ici = `${vp.nom}/${theme} ${T} [${nom}]`
        verifier(motif.test(r.carte + ' ' + r.lecture), `${ici} verdict attendu ${motif} : « ${(r.carte + ' ' + r.lecture).replace(/\s+/g, ' ').slice(0, 200)} »`)
        verifier(r.interdits.length === 0, `${ici} textes interdits ${r.interdits.join(' | ')}`)
        verifier(r.aria.length === 0, `${ici} aria ${r.aria.join(' | ')}`)
        verifier(r.kerr === 0, `${ici} katex-error ${r.kerr}`)
        verifier(r.rognes.length === 0, `${ici} étiquettes rognées ${r.rognes.join(' | ')}`)
        verifier(r.petits.length === 0, `${ici} cibles < 44 px ${r.petits.join(' | ')}`)
        verifier(r.kdeb === 0, `${ici} formules qui débordent ${r.kdeb}`)
        verifier(r.scroll <= 1, `${ici} défilement horizontal du panneau ${r.scroll}`)
        if (action) { const apres = await svgD(page, T); verifier(apres !== avant || /tourne/.test(nom) === false, `${ici} figure inchangée`); avant = apres }
        if (dossier && (theme === 'light' || nom === 'depart' || nom === 'depart-A-BDE') && (vp.nom === 'iphone13' || /depart|tout|placer|a-et-b|ex-AB-BG|droite-B-AG/.test(nom))) {
          await page.locator('dialog[open]').screenshot({ path: `${dossier}/atelier-${T.replace('-widget', '')}-${nom}-${vp.nom}-${theme}.png` })
        }
      }
      // rotation au doigt / à la souris sur les ateliers à cube
      const svgBox = await page.evaluate((tag) => { const b = document.querySelector('dialog[open] ' + tag).shadowRoot.getElementById('svg').getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2] }, T)
      const d1 = await svgD(page, T)
      await page.mouse.move(svgBox[0], svgBox[1]); await page.mouse.down(); await page.mouse.move(svgBox[0] + 60, svgBox[1] + 20, { steps: 6 }); await page.mouse.up()
      await page.waitForTimeout(200)
      verifier((await svgD(page, T)) !== d1, `${vp.nom}/${theme} ${T} : la figure ne tourne pas au glisser`)
      await page.keyboard.press('Escape')
    }
    verifier(errs.length === 0, `${vp.nom}/${theme} erreurs console : ${errs.slice(0, 4).join(' | ')}`)
    await ctx.close()
  }
}
await browser.close()
console.log(`${ok} vérifications réussies, ${echecs.length} échec(s).`)
for (const e of echecs) console.log('  ✗ ' + e)
