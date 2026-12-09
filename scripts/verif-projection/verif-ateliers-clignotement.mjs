/*
 * Ateliers qui « clignotent » sur les diapos de la projection (09/12/2026). NON importé par l'application.
 * Pour CHAQUE diapo d'atelier de CHAQUE chapitre (toutes les années ; `/{niveau}/{slug}/projeter?inclure=ateliers`) :
 * diapo montée, disposition attendue (≤ 6 s), 1 s de stabilisation, puis 6 s d'observation pendant lesquelles la
 * souris bouge (barre du bas qui revient), s'arrête (la barre se masque après 3 s), puis bouge encore. Relevés
 * (MutationObserver sur le DOM de la diapo, aucun code de l'application instrumenté) :
 *  - passages d'opacité à 0 de `.diapo-atelier-place` (chaque `choisir()` commence par là) ;
 *  - changements de `zoom` de `.diapo-atelier-hote`, de `left` / `top` de l'enveloppe, de `data-disposition`.
 * Un atelier « clignote » s'il y a, pendant l'observation, au moins un passage d'opacité à 0, un changement de
 * disposition, ou au moins 2 changements de zoom / de position. Puis les deux premiers curseurs sont poussés (min, max,
 * milieu) : un recalcul complet (opacité à 0) ou un va-et-vient du défilement (deux bascules à moins de 200 ms) pendant
 * la manipulation compte aussi.
 * Barres de défilement CLASSIQUES (celles de Chrome / Edge sous Windows) : `--hide-scrollbars` que Playwright met
 * d'office en headless est retiré (sinon la boucle zone ↔ barre de défilement ne se voit pas). `BARRES=cachees` le remet.
 *
 * Usage : node scripts/verif-projection/verif-ateliers-clignotement.mjs <build|dev> <sortie.json> [filtre niveau/slug] [tailles]
 *   tailles : « 1280x720,1920x1080,870x400 » (défaut) ; TRAVAILLEURS=4 (pages en parallèle).
 */
import { createRequire } from 'node:module'
import { writeFile } from 'node:fs/promises'
import { createServer } from 'vite'
import { BASE, contexte, serveur } from './commun.mjs'

const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright')

const [, , BUILD, SORTIE = 'clignotement.json', FILTRE = '', TAILLES_BRUT = '1280x720,1920x1080,870x400'] = process.argv
if (!BUILD) {
  console.error('Usage : node scripts/verif-projection/verif-ateliers-clignotement.mjs <build|dev> <sortie.json> [filtre] [tailles]')
  process.exit(1)
}
const TAILLES = TAILLES_BRUT.split(',').map((t) => t.split('x').map(Number))
const TRAVAILLEURS = Number(process.env.TRAVAILLEURS) || 4

// Liste des diapos d'atelier : même calcul que la projection (`construireDiapos`, ateliers seulement).
const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' })
const { LEVELS } = await vite.ssrLoadModule('/src/content/chaptersIndex.ts')
const { construireDiapos } = await vite.ssrLoadModule('/src/lib/projection/diapos.ts')
const chapitres = []
for (const l of LEVELS)
  for (const c of l.chapters) {
    const id = `${c.levelSlug}/${c.slug}`
    if (FILTRE && !FILTRE.split(',').some((f) => id.includes(f))) continue
    const d = construireDiapos(c, { etapes: c.sections.map((s) => s.id), inclure: ['ateliers'] })
    const ateliers = d.map((x, i) => ({ i, tag: x.tag, label: x.label, cle: x.cle, type: x.type })).filter((x) => x.type === 'atelier')
    if (ateliers.length) chapitres.push({ id, total: d.length, ateliers })
  }
await vite.close()
console.log(`${chapitres.reduce((n, c) => n + c.ateliers.length, 0)} diapos d'atelier dans ${chapitres.length} chapitres, ${TAILLES.length} taille(s).`)

// Journal des mutations, posé avant l'application (aucun code de l'application modifié).
const SONDE = `(() => {
  const journal = []
  window.__clig = journal
  const t0 = performance.now()
  const lire = (style, prop) => { const m = new RegExp('(?:^|;)\\\\s*' + prop + ':\\\\s*([^;]*)').exec(style || ''); return m ? m[1].trim() : '' }
  const brancher = () => {
    const mo = new MutationObserver((recs) => {
      for (const r of recs) {
        const el = r.target
        if (!(el instanceof HTMLElement)) continue
        const t = performance.now() - t0
        const apres = el.getAttribute(r.attributeName)
        if (el.classList.contains('diapo-atelier-place') && r.attributeName === 'style') {
          for (const p of ['opacity', 'left', 'top']) { const a = lire(r.oldValue, p), b = lire(apres, p); if (a !== b) journal.push({ t, k: p, a, b }) }
        } else if (el.classList.contains('diapo-atelier-hote') && r.attributeName === 'style') {
          const a = lire(r.oldValue, 'zoom'), b = lire(apres, 'zoom'); if (a !== b) journal.push({ t, k: 'zoom', a, b })
          const la = lire(r.oldValue, 'width'), lb = lire(apres, 'width'); if (la !== lb) journal.push({ t, k: 'largeur', a: la, b: lb })
        } else if (el.classList.contains('diapo-atelier')) {
          if (r.attributeName === 'data-disposition' && r.oldValue !== apres) journal.push({ t, k: 'disposition', a: r.oldValue, b: apres })
          if (r.attributeName === 'class') { const a = / defile/.test(' ' + (r.oldValue || '')), b = el.classList.contains('defile'); if (a !== b) journal.push({ t, k: 'defile', a, b }) }
        }
      }
    })
    mo.observe(document.documentElement, { subtree: true, attributes: true, attributeOldValue: true, attributeFilter: ['style', 'class', 'data-disposition'] })
  }
  if (document.documentElement) brancher(); else addEventListener('DOMContentLoaded', brancher)
})()`

const browser = await chromium.launch(process.env.BARRES === 'cachees' ? {} : { ignoreDefaultArgs: ['--hide-scrollbars'] })
const srv = await serveur(BUILD)
const resultats = []
const travaux = []
for (const [l, h] of TAILLES) for (const c of chapitres) travaux.push({ c, l, h })

const maintenant = (page) => page.evaluate(() => performance.now())

async function observerChapitre({ c, l, h }) {
  const { ctx, page, erreurs } = await contexte(browser, { largeur: l, hauteur: h })
  await ctx.addInitScript(SONDE)
  const res = []
  try {
    await page.goto(`${BASE}/${c.id}/projeter?inclure=ateliers`, { waitUntil: 'domcontentloaded' })
    await page.waitForSelector('.projection-scene-diapo .diapo', { timeout: 60000 })
    await page.waitForTimeout(400)
    let courant = 0
    for (const a of c.ateliers) {
      let debut = 0
      while (courant < a.i) {
        if (courant === a.i - 1) debut = await page.evaluate(() => window.__clig.length)
        await page.keyboard.press('ArrowRight')
        courant++
      }
      await page.waitForSelector(`.projection-scene-diapo .diapo[data-cle="${a.cle}"]`, { timeout: 10000 })
      // Disposition posée (premier choix fini) : ≤ 6 s.
      const pose = await page
        .waitForFunction(
          (cle) => {
            const d = document.querySelector(`.projection-scene-diapo .diapo[data-cle="${cle}"]`)
            const z = d?.querySelector('.diapo-atelier')
            const p = d?.querySelector('.diapo-atelier-place')
            return !!z?.dataset.disposition && p && p.style.opacity !== '0'
          },
          a.cle,
          { timeout: 6000, polling: 50 },
        )
        .then(() => true)
        .catch(() => false)
      await page.waitForTimeout(1000)
      const premier = await page.evaluate(() => window.__clig.length)
      const t0 = await maintenant(page)
      // Souris qui bouge (barre visible), puis immobile 5 s (la barre se masque à 3 s), puis qui bouge encore.
      for (let k = 0; k < 6; k++) await page.mouse.move(l * 0.3 + k * 15, h * 0.4 + k * 5)
      await page.waitForTimeout(5000)
      for (let k = 0; k < 6; k++) await page.mouse.move(l * 0.5 + k * 15, h * 0.85 - k * 5)
      await page.waitForTimeout(1000)
      const t1 = await maintenant(page)
      const etat = await page.evaluate(
        ({ cle, debut, premier }) => {
          const d = document.querySelector(`.projection-scene-diapo .diapo[data-cle="${cle}"]`)
          const z = d?.querySelector('.diapo-atelier')
          const j = window.__clig
          return {
            mode: z?.dataset.disposition ?? null,
            zoom: z?.dataset.zoom ?? null,
            defile: !!z?.classList.contains('defile'),
            avant: j.slice(debut, premier),
            pendant: j.slice(premier),
          }
        },
        { cle: a.cle, debut, premier },
      )
      const compter = (liste, k, f = () => true) => liste.filter((e) => e.k === k && f(e)).length
      const p = etat.pendant
      const mesure = {
        chapitre: c.id,
        taille: `${l}x${h}`,
        i: a.i,
        tag: a.tag,
        label: a.label,
        pose,
        mode: etat.mode,
        zoom: etat.zoom,
        defile: etat.defile,
        duree: Math.round(t1 - t0),
        // Montée (de l'arrivée sur la diapo à la fin de la stabilisation).
        montee: { opacite0: compter(etat.avant, 'opacity', (e) => e.b === '0'), zoom: compter(etat.avant, 'zoom'), disposition: compter(etat.avant, 'disposition') },
        // Observation (6 s, souris bouge / s'arrête / bouge).
        opacite0: compter(p, 'opacity', (e) => e.b === '0'),
        zooms: compter(p, 'zoom'),
        positions: compter(p, 'left') + compter(p, 'top'),
        dispositions: compter(p, 'disposition'),
        defiles: compter(p, 'defile'),
        exemples: p.slice(0, 8).map((e) => `${Math.round(e.t)}:${e.k}:${e.a}→${e.b}`),
      }
      mesure.clignote = mesure.opacite0 > 0 || mesure.dispositions > 0 || mesure.zooms >= 2 || mesure.positions >= 4 || mesure.defiles > 0
      // Manipulation : les deux premiers curseurs (input range) du Shadow DOM poussés au minimum, au maximum puis au
      // milieu (événements input + change, comme un glissé), 1,5 s d'observation ensuite. Un changement de zoom peut être
      // légitime (le contenu grandit) ; une disposition entièrement recalculée (opacité à 0) ou un va-et-vient du
      // défilement ne l'est pas.
      const m0 = await page.evaluate(() => window.__clig.length)
      const curseurs = await page.evaluate((cle) => {
        const w = document.querySelector(`.projection-scene-diapo .diapo[data-cle="${cle}"] .widget-host > *`)
        return [...(w?.shadowRoot?.querySelectorAll('input[type="range"]') ?? [])].filter((r) => r.getBoundingClientRect().width > 0).length
      }, a.cle)
      for (let n = 0; n < Math.min(2, curseurs); n++) {
        for (const quoi of ['min', 'max', 'milieu']) {
          await page.evaluate(
            ({ cle, n, quoi }) => {
              const w = document.querySelector(`.projection-scene-diapo .diapo[data-cle="${cle}"] .widget-host > *`)
              const r = [...(w?.shadowRoot?.querySelectorAll('input[type="range"]') ?? [])].filter((x) => x.getBoundingClientRect().width > 0)[n]
              if (!r) return
              const min = parseFloat(r.min || '0')
              const max = parseFloat(r.max || '100')
              const v = quoi === 'min' ? min : quoi === 'max' ? max : (min + max) / 2
              Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(r, String(v))
              r.dispatchEvent(new Event('input', { bubbles: true, composed: true }))
              r.dispatchEvent(new Event('change', { bubbles: true, composed: true }))
            },
            { cle: a.cle, n, quoi },
          )
          await page.waitForTimeout(250)
        }
      }
      if (curseurs) await page.waitForTimeout(1500)
      const manip = await page.evaluate((m0) => window.__clig.slice(m0), m0)
      mesure.manipulation = {
        curseurs: Math.min(2, curseurs),
        opacite0: compter(manip, 'opacity', (e) => e.b === '0'),
        zooms: compter(manip, 'zoom'),
        defiles: compter(manip, 'defile'),
        exemples: manip.slice(0, 6).map((e) => `${Math.round(e.t)}:${e.k}:${e.a}→${e.b}`),
        instantsDefile: manip.filter((e) => e.k === 'defile').map((e) => `${Math.round(e.t)}:${e.a}→${e.b}`),
      }
      // Va-et-vient du défilement = deux bascules à moins de 200 ms (une bascule par cran de curseur, à 250 ms d'écart,
      // suit le contenu qui rapetisse puis grandit : légitime).
      const bascules = manip.filter((e) => e.k === 'defile').map((e) => e.t)
      mesure.manipulation.vaEtVient = bascules.filter((t, i) => i > 0 && t - bascules[i - 1] < 200).length
      mesure.clignoteManip = mesure.manipulation.opacite0 > 0 || mesure.manipulation.vaEtVient > 0
      if (mesure.clignoteManip && !mesure.clignote) console.log(`  MANIP    ${mesure.taille.padEnd(9)} ${c.id} #${a.i} ${a.tag} — curseurs : opacité→0 ×${mesure.manipulation.opacite0}, zoom ×${mesure.manipulation.zooms}, défilement ×${mesure.manipulation.defiles} (va-et-vient ×${mesure.manipulation.vaEtVient})`)
      res.push(mesure)
      const drapeau = mesure.clignote ? 'CLIGNOTE' : 'ok'
      if (mesure.clignote || !pose) console.log(`  ${drapeau.padEnd(8)} ${mesure.taille.padEnd(9)} ${c.id} #${a.i} ${a.tag} — opacité→0 ×${mesure.opacite0}, zoom ×${mesure.zooms}, position ×${mesure.positions}, disposition ×${mesure.dispositions}${pose ? '' : ' (disposition jamais posée)'} [${mesure.mode} ${mesure.zoom}]`)
    }
  } catch (e) {
    console.log(`  ERREUR ${c.id} ${l}x${h} : ${e.message.split('\n')[0]}`)
    res.push({ chapitre: c.id, taille: `${l}x${h}`, erreur: e.message.split('\n')[0] })
  } finally {
    if (erreurs.length) res.push({ chapitre: c.id, taille: `${l}x${h}`, erreursConsole: erreurs.slice(0, 5) })
    await ctx.close()
  }
  return res
}

let suivant = 0
let faits = 0
async function travailleur() {
  while (suivant < travaux.length) {
    const t = travaux[suivant++]
    const r = await observerChapitre(t)
    resultats.push(...r)
    // Écrit au fil de l’eau (une coupure en cours de route garde ce qui est fait).
    await writeFile(`${SORTIE}.partiel`, JSON.stringify(resultats))
    faits++
    console.log(`[${faits}/${travaux.length}] ${t.c.id} ${t.l}x${t.h} : ${r.filter((m) => m.clignote).length} / ${t.c.ateliers.length} clignotent au repos, ${r.filter((m) => m.clignoteManip && !m.clignote).length} de plus aux curseurs`)
  }
}
await Promise.all(Array.from({ length: TRAVAILLEURS }, travailleur))
await browser.close()
srv.close()

const mesures = resultats.filter((m) => m.tag)
const clig = mesures.filter((m) => m.clignote)
const cligManip = mesures.filter((m) => m.clignoteManip && !m.clignote)
const erreurs = resultats.filter((m) => m.erreur || m.erreursConsole)
await writeFile(SORTIE, JSON.stringify({ date: new Date().toISOString(), barres: process.env.BARRES === 'cachees' ? 'cachees' : 'classiques', mesures, erreurs }, null, 1))
console.log(`\n${mesures.length} diapos observées : ${clig.length} clignotent au repos, ${cligManip.length} de plus en manipulant les curseurs, ${mesures.filter((m) => !m.pose).length} sans disposition posée, ${erreurs.length} erreur(s).`)
for (const m of clig) console.log(`  - ${m.taille} ${m.chapitre} #${m.i} ${m.tag} : opacité→0 ×${m.opacite0}, zoom ×${m.zooms}, position ×${m.positions}, disposition ×${m.dispositions} [${m.mode} ${m.zoom}]`)
for (const m of cligManip) console.log(`  - (curseurs) ${m.taille} ${m.chapitre} #${m.i} ${m.tag} : opacité→0 ×${m.manipulation.opacite0}, zoom ×${m.manipulation.zooms}, défilement ×${m.manipulation.defiles} [${m.mode} ${m.zoom}]`)
process.exit(clig.length || cligManip.length || erreurs.some((e) => e.erreur) ? 1 : 0)
