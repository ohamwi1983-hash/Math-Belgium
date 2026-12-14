// Atelier « solide de révolution » (14/12/2026, outil de vérification, non importé) : en 6e (4h) « Intégrales et
// primitives » (point `volumes`, bloc `attributs: { 'sans-rondelle': true }`), PAS de préréglage « Rondelle » ; en 6e (6h)
// « Intégrales et primitives » (point `volumes`, sans attribut), les quatre préréglages, Rondelle comprise. Contrôlé :
//  - page du chapitre, panneau « Ouvrir l'atelier » (390 px et 1 280 px) : boutons de préréglage du Shadow DOM, chaque bouton
//    cliqué (aria-pressed, bilan), aucun texte « rondelle » en 4h, « rondelle » dans le bilan du préréglage Rondelle en 6h ;
//  - diapo « Atelier » du mode projection (session de faux professeur) : mêmes préréglages qu'en page ;
//  - légende de l'atelier 4h sans « rondelle » ; aucune erreur console.
// Usage : node scripts/verif-6e4h/ch2-atelier-sans-rondelle.mjs <dossier du build de test>
import { contexte, navigateur, serveur } from '../verif-projection/commun.mjs'
import * as commun from '../verif-projection/commun.mjs'

const build = process.argv[2]
if (!build) throw new Error('usage : ch2-atelier-sans-rondelle.mjs <build>')
const srv = await serveur(build)
const BASE = commun.BASE
const browser = await navigateur()
let problemes = 0
const verdict = (ok, texte) => {
  if (!ok) problemes++
  console.log(ok ? 'OK ' : '✗  ', texte)
}

const CAS = [
  { annee: '6e (4h)', chemin: '/6e-4h/integrales-primitives', point: 'volumes', attendus: ['Cône', 'Paraboloïde', 'Boule'] },
  { annee: '6e (6h)', chemin: '/6e-6h/primitives-integrales', point: 'volumes', attendus: ['Cône', 'Paraboloïde', 'Boule', 'Rondelle'] },
]

/** Lit les préréglages de l'atelier monté dans la page, clique chacun et relève bilan et état. */
async function lireAtelier(page) {
  return page.evaluate(async () => {
    const w = document.querySelector('solide-revolution-widget')
    if (!w || !w.shadowRoot) return null
    const boutons = [...w.shadowRoot.querySelectorAll('.presets button')]
    const res = { labels: boutons.map((b) => b.textContent.trim()), attribut: w.hasAttribute('sans-rondelle'), clics: [] }
    for (const b of boutons) {
      b.click()
      await new Promise((r) => setTimeout(r, 60))
      res.clics.push({ label: b.textContent.trim(), presse: b.getAttribute('aria-pressed'), bilan: w.shadowRoot.getElementById('bilan')?.textContent ?? '' })
    }
    w.shadowRoot.getElementById('reset')?.click()
    res.texte = w.shadowRoot.textContent ?? ''
    return res
  })
}

function controler(nom, cas, r) {
  if (!r) return verdict(false, `${nom} : atelier introuvable`)
  verdict(JSON.stringify(r.labels) === JSON.stringify(cas.attendus), `${nom} : préréglages ${r.labels.join(' ⁄ ')}`)
  verdict(r.attribut === (cas.annee === '6e (4h)'), `${nom} : attribut sans-rondelle ${r.attribut ? 'posé' : 'absent'}`)
  verdict(r.clics.every((c) => c.presse === 'true' && c.bilan.length > 20), `${nom} : chaque préréglage s'active (aria-pressed, bilan)`)
  const rondelle = r.clics.find((c) => c.label === 'Rondelle')
  if (cas.annee === '6e (4h)') verdict(!/rondelle/i.test(r.texte) && r.clics.every((c) => !/rondelle/i.test(c.bilan)), `${nom} : aucun texte « rondelle »`)
  else verdict(!!rondelle && /rondelle de rayons/.test(rondelle.bilan), `${nom} : bilan du préréglage Rondelle (« ${rondelle?.bilan.slice(0, 60)}… »)`)
}

for (const [taille, largeur, hauteur] of [['390', 390, 844], ['1280', 1280, 900]]) {
  for (const cas of CAS) {
    const { ctx, page, erreurs } = await contexte(browser, { largeur, hauteur })
    await page.goto(`${BASE}${cas.chemin}#${cas.point}`, { waitUntil: 'load' })
    await page.waitForTimeout(1500)
    // Le bouton « Ouvrir l'atelier » de l'atelier solide de révolution (le point peut en avoir plusieurs).
    const boutons = page.getByRole('button', { name: /Ouvrir l.atelier/ })
    let r = null
    let legende = ''
    for (let i = 0; i < (await boutons.count()) && !r; i++) {
      await boutons.nth(i).click()
      await page.waitForTimeout(1800)
      r = await lireAtelier(page)
      if (r) legende = (await page.locator('dialog[open] .panneau-legende').textContent().catch(() => '')) ?? ''
      if (!r) {
        await page.keyboard.press('Escape')
        await page.waitForTimeout(300)
      }
    }
    controler(`${cas.annee} page ${taille}`, cas, r)
    if (cas.annee === '6e (4h)') verdict(legende.length > 20 && !/rondelle/i.test(legende), `${cas.annee} page ${taille} : légende sans « rondelle » (« ${legende.slice(0, 70)}… »)`)
    else verdict(/rondelle/i.test(legende), `${cas.annee} page ${taille} : légende 6h inchangée (parle de rondelle)`)
    verdict(erreurs.length === 0, `${cas.annee} page ${taille} : erreurs console ${erreurs.length} ${erreurs.slice(0, 2).join(' | ')}`)
    await ctx.close()
  }
}

// Mode projection : la diapo « Atelier » du point volumes reçoit les mêmes attributs.
for (const cas of CAS) {
  const { ctx, page, erreurs } = await contexte(browser, { largeur: 1280, hauteur: 720 })
  await page.goto(`${BASE}${cas.chemin}/projeter?etapes=${cas.point}`, { waitUntil: 'domcontentloaded' })
  await page.waitForSelector('.projection-scene-diapo .diapo, .projection-scene-diapo .projection-blanc', { timeout: 40000 })
  await page.waitForTimeout(800)
  let r = null
  for (let i = 0; i < 80 && !r; i++) {
    r = await lireAtelier(page)
    if (r) break
    await page.keyboard.press('ArrowRight')
    await page.waitForTimeout(250)
  }
  if (r) await page.waitForTimeout(500)
  controler(`${cas.annee} projection`, cas, r ? await lireAtelier(page) : null)
  verdict(erreurs.length === 0, `${cas.annee} projection : erreurs console ${erreurs.length} ${erreurs.slice(0, 2).join(' | ')}`)
  await ctx.close()
}

console.log(problemes === 0 ? 'TOUT OK' : `PROBLÈMES : ${problemes}`)
await browser.close()
srv.close()
process.exit(problemes ? 1 : 0)
