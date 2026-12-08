/*
 * « Une ancienne page à une seule suite s'affiche exactement comme avant » (plusieurs suites, 08/12/2026) : la même page — suite
 * uₙ₊₁ = 0,7 uₙ + 3, u₀ = 2, cinq pas, limite — est faite dans le build d'AVANT, sa conservation relue telle quelle par le build
 * d'APRÈS, et les deux rendus de la scène sont comparés au pixel près (vues « les deux », « points », « toile »). NON importé par
 * l'application.
 * Usage : node scripts/verif-projection/verif-suites-ancienne.mjs <build d'avant> <build d'après> <dossier des captures>
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { compteur, contexte, lireConserve, navigateur } from './commun.mjs'
import { demarrerServeur } from '../verif-espace/serveur.mjs'

const [, , AVANT, APRES, CAPTURES = 'captures-suites-ancienne'] = process.argv
if (!AVANT || !APRES) {
  console.error('Usage : node scripts/verif-projection/verif-suites-ancienne.mjs <build d’avant> <build d’après> <captures>')
  process.exit(1)
}
await mkdir(CAPTURES, { recursive: true })
const { verifier, bilan } = compteur()
const P1 = Number(process.env.PORT_VERIF) || 5462
const srvA = await demarrerServeur(AVANT, P1)
const srvB = await demarrerServeur(APRES, P1 + 1)
const browser = await navigateur()
const CHEMIN = '/6e-6h/coniques/projeter?etapes=excentricite'
const CLE = '6e-6h/coniques'

async function ouvrir(page, base) {
  await page.goto(`${base}${CHEMIN}`, { waitUntil: 'domcontentloaded' })
  await page.waitForSelector('.projection-scene-diapo .diapo', { timeout: 40000 })
  await page.waitForTimeout(800)
}
async function ouvrirTraceur(page) {
  if ((await page.locator('.traceur-onglet').count()) === 0) {
    await page.mouse.move(300, 200)
    await page.mouse.move(320, 210)
    await page.waitForTimeout(250)
    await page.locator('.blanc-traceur').first().click()
  }
  await page.waitForTimeout(150)
}
/** Panneau replié, barres masquées (3 s sans bouger), scène seule. */
async function rendu(page, nom) {
  if ((await page.locator('.traceur-onglet').count()) > 0) await page.locator('.blanc-traceur').first().click()
  await page.mouse.move(1279, 719)
  await page.waitForTimeout(4200)
  const f = join(CAPTURES, `${nom}.png`)
  await page.locator('.projection-scene--principale .projection-scene-cadre').first().screenshot({ path: f })
  return f
}
async function vue(page, v) {
  await ouvrirTraceur(page)
  await page.locator('.traceur-onglet', { hasText: 'Suite' }).click()
  await page.locator('.lieu-segmente .traceur-choix', { hasText: v }).click()
  await page.waitForTimeout(400)
}
/** Pixels différents entre deux PNG (comparés dans le navigateur). */
async function difference(page, a, b) {
  const [da, db] = await Promise.all([readFile(a), readFile(b)])
  return page.evaluate(
    async ({ a, b }) => {
      const charger = (src) =>
        new Promise((ok) => {
          const i = new Image()
          i.onload = () => ok(i)
          i.src = src
        })
      const [ia, ib] = await Promise.all([charger(a), charger(b)])
      if (ia.width !== ib.width || ia.height !== ib.height) return { taille: false, diff: -1, total: 0 }
      const lire = (i) => {
        const c = document.createElement('canvas')
        c.width = i.width
        c.height = i.height
        const x = c.getContext('2d')
        x.drawImage(i, 0, 0)
        return x.getImageData(0, 0, i.width, i.height).data
      }
      const [pa, pb] = [lire(ia), lire(ib)]
      let diff = 0
      const boite = [Infinity, Infinity, -Infinity, -Infinity]
      for (let k = 0; k < pa.length; k += 4)
        if (pa[k] !== pb[k] || pa[k + 1] !== pb[k + 1] || pa[k + 2] !== pb[k + 2]) {
          diff++
          const [x, y] = [(k / 4) % ia.width, Math.floor(k / 4 / ia.width)]
          boite[0] = Math.min(boite[0], x)
          boite[1] = Math.min(boite[1], y)
          boite[2] = Math.max(boite[2], x)
          boite[3] = Math.max(boite[3], y)
        }
      return { taille: true, diff, total: pa.length / 4, boite: diff ? boite.map((v) => Math.round(v / 2)).join(', ') : '' }
    },
    { a: `data:image/png;base64,${da.toString('base64')}`, b: `data:image/png;base64,${db.toString('base64')}` },
  )
}

const { ctx: cA, page: a, erreurs: eA } = await contexte(browser, { dsf: 2 })
const { ctx: cB, page: b, erreurs: eB } = await contexte(browser, { dsf: 2 })
try {
  // ---------- AVANT : la page est faite comme en classe ----------
  await ouvrir(a, `http://localhost:${P1}`)
  await a.keyboard.press('b')
  await a.waitForTimeout(600)
  await a.locator('.blanc-fond').first().click()
  await a.getByRole('menuitemradio', { name: /^Repère \(traceur\)/ }).click()
  await a.waitForTimeout(300)
  await ouvrirTraceur(a)
  await a.locator('.traceur-onglet', { hasText: 'Suite' }).click()
  await a.getByRole('button', { name: 'Tracer', exact: true }).click()
  for (let i = 0; i < 5; i++) await a.getByRole('button', { name: 'Terme suivant' }).click()
  await a.getByLabel('Limite').check()
  await a.waitForTimeout(400)
  await a.waitForTimeout(1000)
  const conserve = await lireConserve(a, CLE)
  const suiteAvant = conserve.pages.flatMap(([, l]) => l).find((e) => e.genre === 'suite')
  verifier(!!suiteAvant && !('nom' in suiteAvant), `Build d’avant : une suite sans nom gardée (${JSON.stringify(suiteAvant)})`)

  // ---------- APRÈS : la conservation d'avant relue telle quelle ----------
  const baseB = `http://localhost:${P1 + 1}`
  await b.goto(`${baseB}/manifest.webmanifest`, { waitUntil: 'domcontentloaded' })
  await b.evaluate(
    ({ d, cle }) =>
      new Promise((ok, ko) => {
        const r = indexedDB.open('math-belgium-projection', 1)
        r.onupgradeneeded = () => r.result.createObjectStore('annotations')
        r.onsuccess = () => {
          const t = r.result.transaction('annotations', 'readwrite')
          t.objectStore('annotations').put(d, cle)
          t.oncomplete = () => ok(true)
          t.onerror = () => ko(t.error)
        }
      }),
    { d: conserve, cle: CLE },
  )
  await ouvrir(b, baseB)
  await b.keyboard.press('b')
  await b.waitForTimeout(800)
  verifier((await b.locator('.traceur-calque--lieux .traceur-boite').count()) >= 2, 'Build d’après : la page d’avant revient (relation, limite)')
  // Vue par vue, les deux builds dans le même état. Chromium sans carte graphique arrondit parfois autrement une ombre portée
  // d'un rendu à l'autre (bruit) : jusqu'à trois rendus avant de conclure — une vraie différence, elle, reste.
  for (const [nom, v] of [
    ['les deux', null],
    ['points', 'points'],
    ['toile', 'toile'],
  ]) {
    if (v) {
      await vue(a, v)
      await vue(b, v)
    }
    let d = null
    let essais = 0
    while (essais < 3 && (!d || d.diff !== 0)) {
      essais++
      const x = await rendu(a, `A-avant-${nom.replace(' ', '-')}`)
      const y = await rendu(b, `B-apres-${nom.replace(' ', '-')}`)
      d = await difference(b, x, y)
    }
    verifier(d.taille && d.diff === 0, `Vue « ${nom} » : rendu identique au pixel près (${d.diff} pixel(s) différent(s) sur ${d.total}${d.boite ? ` ; zone ${d.boite} en px logiques` : ''} ; ${essais} rendu(s))`)
  }
  await b.waitForTimeout(1000)
  const apres = (await lireConserve(b, CLE)).pages.flatMap(([, l]) => l).find((e) => e.genre === 'suite')
  const sansN = (s) => JSON.stringify({ ...s, n: 0, vue: '' })
  verifier(sansN(apres) === sansN(suiteAvant) && !('nom' in apres) && !('toile' in apres), `Build d’après : la suite d’avant reste telle quelle, sans champ nouveau (${JSON.stringify(apres)})`)
  // Panneau d'une ancienne page : le même qu'avant (une case, les trois vues), « Ajouter une suite » en plus.
  await ouvrirTraceur(b)
  await b.locator('.traceur-onglet', { hasText: 'Suite' }).click()
  verifier((await b.locator('.lieu-segmente .traceur-choix').count()) === 3 && (await b.locator('.suite-liste').count()) === 0 && (await b.getByRole('button', { name: 'Ajouter une suite' }).count()) === 1, 'Panneau d’une ancienne page : celui d’avant, plus « Ajouter une suite »')
} catch (e) {
  console.error(e)
  verifier(false, `Exception : ${e.message}`)
}
verifier(eA.length === 0 && eB.length === 0, `0 erreur console (${[...eA, ...eB].slice(0, 4).join(' | ')})`)
await writeFile(join(CAPTURES, 'erreurs-console.txt'), [...eA, ...eB].join('\n'))
await cA.close()
await cB.close()
await browser.close()
srvA.close()
srvB.close()
process.exit(bilan() ? 1 : 0)
