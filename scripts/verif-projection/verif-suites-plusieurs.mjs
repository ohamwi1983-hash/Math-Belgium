/*
 * Vérification Playwright de « plusieurs suites sur le même graphique » (traceur de la projection, demande du professeur du
 * 08/12/2026) : uₙ₊₁ = 1,2 uₙ, u₀ = 1 (géométrique) et vₙ = 3 + 0,5n (arithmétique) — couleurs et formes distinctes, légendes,
 * « Terme suivant » pour toutes (un seul Ctrl+Z), tableau des termes côte à côte, points d'un même rang écartés, œil, ×,
 * « Modifier », toile par suite, limites, quatre suites (u, v, w, t), saisie jamais bloquée, Échap, cibles ≥ 44 px,
 * rechargement, export PowerPoint / PDF, deux écrans, téléphone 844 × 390 au doigt, thème sombre. Captures en dsf 2.
 * NON importé par l'application.
 * Usage : node scripts/verif-projection/verif-suites-plusieurs.mjs <build> <dossier des captures>
 */
import { mkdir, stat, writeFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { BASE, capture, compteur, contexte, lireConserve, navigateur, pluspetiteCible, projeter, serveur } from './commun.mjs'

const [, , BUILD, CAPTURES = 'captures-suites-plusieurs'] = process.argv
if (!BUILD) {
  console.error('Usage : node scripts/verif-projection/verif-suites-plusieurs.mjs <build> <captures>')
  process.exit(1)
}
await mkdir(CAPTURES, { recursive: true })
const { verifier, bilan } = compteur()
const srv = await serveur(BUILD)
const browser = await navigateur()
const CHAPITRE = '/6e-6h/coniques/projeter?etapes=excentricite'
const CLE = '6e-6h/coniques'
const BLEU = 'rgb(29, 82, 168)'
const ROUGE = 'rgb(178, 58, 58)'

const dataTex = (p, sel) => p.locator(sel).evaluateAll((els) => els.map((e) => e.getAttribute('data-tex') ?? ''))
async function ouvrirTraceur(p) {
  if ((await p.locator('.traceur-onglet').count()) === 0) {
    await p.mouse.move(300, 200)
    await p.mouse.move(320, 210)
    await p.waitForTimeout(250)
    await p.locator('.blanc-traceur').first().click()
  }
  await p.waitForTimeout(150)
}
async function ongletSuite(p) {
  await ouvrirTraceur(p)
  await p.locator('.traceur-onglet', { hasText: 'Suite' }).click()
  await p.waitForTimeout(200)
}
async function pageRepere(p, zone = '') {
  await p.keyboard.press('b')
  await p.waitForTimeout(600)
  await p.locator(`${zone} .blanc-fond`.trim()).first().click()
  await p.getByRole('menuitemradio', { name: /^Repère \(traceur\)/ }).click()
  await p.waitForTimeout(300)
}
/** Première suite par le panneau d'avant, puis les suivantes par « Ajouter une suite ». */
async function premiereSuite(p, saisie, u0) {
  await ongletSuite(p)
  await p.locator('.onglet-suite .traceur-saisie').first().fill(saisie)
  if (u0 !== undefined) await p.locator('.onglet-suite .suite-u0').first().fill(u0)
  await p.getByRole('button', { name: 'Tracer', exact: true }).click()
  await p.waitForTimeout(350)
}
async function ajouterSuite(p, saisie, u0) {
  await p.getByRole('button', { name: 'Ajouter une suite' }).click()
  await p.waitForTimeout(150)
  await p.locator('.suite-formulaire .traceur-saisie').first().fill(saisie)
  if (u0 !== undefined) await p.locator('.suite-formulaire .suite-u0').fill(u0)
  await p.locator('.suite-formulaire').getByRole('button', { name: 'Tracer', exact: true }).click()
  await p.waitForTimeout(350)
}
async function capturer(p, nom) {
  await capture(p, CAPTURES, `${nom}-panneau`)
  await p.locator('.blanc-traceur').first().click()
  await p.waitForTimeout(250)
  await capture(p, CAPTURES, nom)
  await ouvrirTraceur(p)
}
/** Couleurs du canvas des courbes autour d'un point logique. */
function pixel(p, [x, y], cote = 10, scene = '.projection-scene--principale') {
  return p.evaluate(
    ({ x, y, cote, scene }) => {
      const c = document.querySelector(`${scene} .projection-annotations--courbes`) ?? document.querySelector('.projection-annotations--courbes')
      const k = c.width / 1280
      const d = c.getContext('2d').getImageData(Math.round((x - cote / 2) * k), Math.round((y - cote / 2) * k), Math.round(cote * k), Math.round(cote * k)).data
      const n = { bleu: 0, rouge: 0, vert: 0, orange: 0, plein: 0 }
      for (let i = 0; i < d.length; i += 4) {
        const [r, g, b, a] = [d[i], d[i + 1], d[i + 2], d[i + 3]]
        if (a < 120) continue
        n.plein++
        if (r > 170 && g > 70 && g < 140 && b < 80) n.orange++
        else if (g > r + 30 && g > b) n.vert++
        else if (r > 160 && g < 90 && b < 90) n.rouge++
        else if (b > r + 60) n.bleu++
      }
      return n
    },
    { x, y, cote, scene },
  )
}
async function vuePage(p) {
  await p.waitForTimeout(1000)
  const c = await lireConserve(p, CLE)
  const pages = Object.values(c.blanches).flat()
  const derniere = pages[pages.length - 1]
  return { vue: derniere.vue ?? { ex: derniere.ex, ey: derniere.ey, cx: 0, cy: 0 }, conserve: c }
}
const versPx = (v, [x, y]) => [640 + ((x - v.cx) / v.ex) * 40, 360 - ((y - v.cy) / v.ey) * 40]
function boitesEtiquettes(p) {
  return p.evaluate(() => {
    const calque = document.querySelector('.projection-scene--principale .traceur-calque--lieux') ?? document.querySelector('.traceur-calque--lieux')
    if (!calque) return []
    const c = calque.getBoundingClientRect()
    const k = c.width / 1280
    return Array.from(calque.querySelectorAll(':scope > .traceur-boite, :scope > .traceur-libre')).map((e) => {
      const r = e.getBoundingClientRect()
      return { tex: e.getAttribute('data-tex') ?? '', g: (r.left - c.left) / k, h: (r.top - c.top) / k, d: (r.right - c.left) / k, b: (r.bottom - c.top) / k }
    })
  })
}
function chevauchements(boites) {
  const res = []
  for (let i = 0; i < boites.length; i++)
    for (let j = i + 1; j < boites.length; j++) {
      const [a, b] = [boites[i], boites[j]]
      if (Math.min(a.d, b.d) - Math.max(a.g, b.g) > 0.5 && Math.min(a.b, b.b) - Math.max(a.h, b.h) > 0.5) res.push(`${a.tex} / ${b.tex}`)
    }
  return res
}
const legendes = (p) => p.locator('.projection-scene--principale .suite-legende').evaluateAll((els) => els.map((e) => ({ tex: e.getAttribute('data-tex'), forme: e.getAttribute('data-forme'), bord: getComputedStyle(e).borderTopColor })))
const colonnes = (p) => dataTex(p, '.suite-tableau thead th')
const derniereLigne = (p) => dataTex(p, '.suite-tableau tbody tr:last-child td')
const nMontre = async (p) => (await dataTex(p, '.onglet-suites > .lieu-ligne .lieu-mot'))[0]

const { ctx, page, erreurs } = await contexte(browser, { dsf: 2 })
try {
  await projeter(page, CHAPITRE)
  await pageRepere(page)
  // ---------- une suite : le panneau d'avant, puis « Ajouter une suite » ----------
  await premiereSuite(page, '1,2u', '1')
  verifier((await dataTex(page, '.traceur-calque--lieux .traceur-boite')).some((t) => t === 'u_{n+1} = 1{,}2u_n,\\ u_0 = 1'), 'Une suite : relation uₙ₊₁ = 1,2 uₙ, u₀ = 1 sur le repère')
  verifier((await page.locator('.lieu-segmente [aria-checked="true"]').textContent()) === 'les deux' && (await page.locator('.suite-legende').count()) === 0, 'Une suite : panneau et affichage d’avant (les deux vues, pas de légende à forme)')
  await page.getByRole('button', { name: 'Ajouter une suite' }).click()
  await page.waitForTimeout(150)
  verifier((await dataTex(page, '.suite-formulaire .traceur-champ label')).includes('v_{n+1} ='), 'Ajouter : la nouvelle suite s’appelle v (« vₙ₊₁ = »)')
  const champ = page.locator('.suite-formulaire .traceur-saisie').first()
  verifier(await champ.evaluate((e) => e === document.activeElement), 'Ajouter : la case prend le focus')
  await champ.pressSequentially('3 + 0,5n')
  await page.waitForTimeout(150)
  verifier((await dataTex(page, '.suite-formulaire .traceur-champ label')).includes('v_n =') && (await page.locator('.suite-formulaire .suite-u0').count()) === 0, 'Forme explicite reconnue en tapant : « vₙ = », plus de case v₀')
  await page.keyboard.press('Escape')
  await page.waitForTimeout(150)
  verifier((await page.locator('.suite-formulaire').count()) === 0 && (await page.locator('.projection-palette--traceur').count()) === 1, 'Échap referme la case (le panneau reste)')
  await page.getByRole('button', { name: 'Ajouter une suite' }).click()
  await page.locator('.suite-formulaire .traceur-saisie').first().pressSequentially('1,2u − ')
  verifier((await page.locator('.suite-formulaire .traceur-saisie').first().inputValue()) === '1,2u - ', 'Saisie jamais bloquée : « − » et virgule gardés (seul le signe moins est normalisé)')
  await page.locator('.suite-formulaire .suite-u0').fill('1')
  await page.locator('.suite-formulaire').getByRole('button', { name: 'Tracer', exact: true }).click()
  await page.waitForTimeout(200)
  const err = await page.locator('.suite-formulaire .traceur-erreur').textContent().catch(() => '')
  verifier(/ /.test(err ?? '') && (await page.locator('.suite-formulaire .traceur-saisie').first().inputValue()) === '1,2u - ', `Saisie illisible : message clair, rien d’effacé (${err})`)
  await page.locator('.suite-formulaire .traceur-saisie').first().fill('1,2u')
  await page.locator('.suite-formulaire').getByRole('button', { name: 'Tracer', exact: true }).click()
  await page.waitForTimeout(200)
  const err2 = await page.locator('.suite-formulaire .traceur-erreur').textContent().catch(() => '')
  verifier(/suite v/.test(err2 ?? '') && /1,2v/.test(err2 ?? ''), `Lettre d’une autre suite : « ${err2} »`)
  await page.locator('.suite-formulaire .traceur-saisie').first().fill('vₙ = 3 + 0,5n')
  await page.locator('.suite-formulaire').getByRole('button', { name: 'Tracer', exact: true }).click()
  await page.waitForTimeout(500)

  // ---------- deux suites ----------
  verifier((await page.locator('.suite-ligne').count()) === 2, 'Deux suites dans la liste')
  let lg = await legendes(page)
  verifier(lg.length === 2 && lg[0].tex === 'u_{n+1} = 1{,}2u_n,\\ u_0 = 1' && lg[1].tex === 'v_n = 3 + 0{,}5n', `Légendes sur le repère (${lg.map((l) => l.tex).join(' | ')})`)
  verifier(lg[0]?.bord === BLEU && lg[1]?.bord === ROUGE && lg[0].forme === 'rond' && lg[1].forme === 'carre', `Couleurs et formes distinctes (${lg.map((l) => `${l.bord} ${l.forme}`).join(' | ')})`)
  verifier((await page.locator('.suite-encart').count()) === 0, 'Deux suites : termes en points sur le repère (n ; uₙ), pas de toile d’office')
  for (let i = 0; i < 13; i++) await page.getByRole('button', { name: 'Terme suivant pour toutes' }).click()
  await page.waitForTimeout(300)
  verifier((await nMontre(page)) === 'n = 13', `« Terme suivant pour toutes » : jusqu’à n = 13 (${await nMontre(page)})`)
  verifier((await colonnes(page)).join(',') === 'n,u_n,v_n' && (await page.locator('.suite-tableau tbody tr').count()) === 14, 'Tableau des termes côte à côte : n, uₙ, vₙ — 14 lignes')
  verifier((await derniereLigne(page)).join(' | ') === '\\approx 10{,}7 | 9{,}5', `n = 13 : u₁₃ ≈ 10,7 dépasse v₁₃ = 9,5 (${(await derniereLigne(page)).join(' | ')})`)
  const l12 = await dataTex(page, '.suite-tableau tbody tr:nth-child(13) td')
  verifier(l12.join(' | ') === '\\approx 8{,}92 | 9', `n = 12 : u₁₂ ≈ 8,92 encore sous v₁₂ = 9 (${l12.join(' | ')})`)
  await page.keyboard.press('Control+z')
  await page.waitForTimeout(250)
  verifier((await nMontre(page)) === 'n = 12' && (await page.locator('.suite-tableau tbody tr').count()) === 13, 'Ctrl+Z : les deux suites reculent d’un seul coup')
  await page.getByRole('button', { name: 'Terme suivant pour toutes' }).click()
  await page.getByRole('button', { name: 'Cadrer la vue' }).click()
  await page.waitForTimeout(300)
  const { vue: v } = await vuePage(page)
  const pu13 = await pixel(page, versPx(v, [13, 1.2 ** 13]), 10)
  const pv13 = await pixel(page, versPx(v, [13, 9.5]), 10)
  verifier(pu13.bleu > 20 && pv13.rouge > 20, `Points de n = 13 : u bleu (${pu13.bleu}), v rouge (${pv13.rouge})`)
  // n = 12 : 8,92 et 9 se toucheraient → écartés de part et d'autre du rang.
  const [x12, y12] = versPx(v, [12, 8.96])
  const gauche = await pixel(page, [x12 - 9, y12], 6)
  const droite = await pixel(page, [x12 + 9, y12], 6)
  verifier(gauche.bleu > 5 && droite.rouge > 5 && gauche.rouge === 0 && droite.bleu === 0, `n = 12 : points voisins écartés (bleu à gauche ${gauche.bleu}, rouge à droite ${droite.rouge})`)
  const pFantome = await pixel(page, versPx(v, [16, 1.2 ** 16]), 8)
  verifier(pFantome.bleu === 0, 'Termes suivants en gris clair (pas encore montrés)')
  {
    const ch = chevauchements(await boitesEtiquettes(page))
    verifier(ch.length === 0, `Deux suites : étiquettes sans chevauchement (${ch.join(' | ') || 'aucun'})`)
  }
  await capturer(page, '1-deux-suites')

  // ---------- œil, modifier, retirer ----------
  await page.getByRole('button', { name: 'Cacher la suite v' }).click()
  await page.waitForTimeout(300)
  lg = await legendes(page)
  const pv13c = await pixel(page, versPx(v, [13, 9.5]), 10)
  verifier(lg.length === 1 && pv13c.rouge === 0 && (await colonnes(page)).join(',') === 'n,u_n', `Œil : v cachée (légende, points et colonne partis) (${lg.length}, ${pv13c.rouge})`)
  verifier((await page.locator('.suite-ligne.cachee').count()) === 1 && (await page.getByRole('button', { name: 'Montrer la suite v' }).getAttribute('aria-pressed')) === 'false', 'Œil : la ligne de v reste dans la liste, en pointillé')
  await page.getByRole('button', { name: 'Montrer la suite v' }).click()
  await page.waitForTimeout(250)
  await page.getByRole('button', { name: 'Modifier la suite v' }).click()
  await page.waitForTimeout(150)
  const champModif = page.locator('.suite-formulaire .traceur-saisie').first()
  verifier((await champModif.inputValue()) === 'vₙ = 3 + 0,5n' && (await page.locator('.suite-ligne.en-modification').count()) === 1, 'Modifier : la relation revient dans la case, la ligne entourée')
  await champModif.fill('3 + 0,6n')
  await champModif.press('Enter')
  await page.waitForTimeout(300)
  lg = await legendes(page)
  verifier(lg[1]?.tex === 'v_n = 3 + 0{,}6n' && lg[1]?.bord === ROUGE && (await page.locator('.suite-formulaire').count()) === 0, `Modifier : v remplacée, même couleur (${lg[1]?.tex})`)
  await page.keyboard.press('Control+z')
  await page.waitForTimeout(250)
  verifier((await legendes(page))[1]?.tex === 'v_n = 3 + 0{,}5n', 'Ctrl+Z : l’ancienne relation de v revient')

  // ---------- toile par suite ----------
  await page.getByRole('button', { name: 'Réglages de la suite v' }).click()
  verifier(await page.getByLabel('Toile de v').isDisabled(), 'Toile de v grisée (forme explicite)')
  await page.getByRole('button', { name: 'Réglages de la suite u' }).click()
  await page.getByLabel('Toile de u').check()
  await page.waitForTimeout(400)
  const formesEncart = await page.locator('.projection-scene--principale .suite-encart [data-suite]').evaluateAll((els) => els.map((e) => `${e.getAttribute('data-suite')}:${e.tagName}`))
  verifier((await page.locator('.projection-scene--principale .suite-encart').count()) === 1 && formesEncart.some((f) => f === 'u:circle') && formesEncart.some((f) => f === 'v:rect'), `Toile de u : petit repère avec les points des deux suites (ronds et carrés : ${new Set(formesEncart).size} sortes)`)
  verifier((await dataTex(page, '.traceur-calque--lieux .suite-indice')).filter((t) => /^u_\{\d+\}$/.test(t)).length >= 10, 'Toile de u : u₀ … u₁₃ sur l’axe')
  verifier((await legendes(page)).length === 2, 'Toile de u : les deux légendes restent')
  {
    const ch = chevauchements(await boitesEtiquettes(page))
    verifier(ch.length === 0, `Toile : étiquettes sans chevauchement (${ch.join(' | ') || 'aucun'})`)
  }
  await capturer(page, '2-toile-de-u')
  await page.getByRole('button', { name: 'Réglages de la suite u' }).click()
  await page.getByLabel('Toile de u').uncheck()
  await page.waitForTimeout(300)
  verifier((await page.locator('.suite-encart').count()) === 0, 'Toile décochée : retour aux points')

  // ---------- trois puis quatre suites, limites ----------
  await ajouterSuite(page, '0,5w + 2', '0')
  await ajouterSuite(page, 't_{n+1} = -0,5t + 6', '0')
  verifier((await page.locator('.suite-ligne').count()) === 4 && (await page.getByRole('button', { name: 'Ajouter une suite' }).count()) === 0, 'Quatre suites (u, v, w, t) : plus de bouton « Ajouter »')
  lg = await legendes(page)
  verifier(new Set(lg.map((l) => l.bord)).size === 4 && new Set(lg.map((l) => l.forme)).size === 4, `Quatre couleurs, quatre formes (${lg.map((l) => l.forme).join(', ')})`)
  verifier((await colonnes(page)).join(',') === 'n,u_n,v_n,w_n,t_n', 'Tableau : n, uₙ, vₙ, wₙ, tₙ')
  verifier((await nMontre(page)) === 'n = 13', 'Les nouvelles suites partent au même rang que les autres')
  await page.getByRole('button', { name: 'Réglages de la suite w' }).click()
  await page.getByLabel('Limite de w').check()
  await page.getByRole('button', { name: 'Réglages de la suite t' }).click()
  await page.getByLabel('Limite de t').check()
  await page.getByRole('button', { name: 'Terme suivant de t' }).click()
  await page.waitForTimeout(300)
  const boitesLim = await dataTex(page, '.projection-scene--principale .traceur-boite')
  verifier(boitesLim.includes('\\ell_{w} = 4') && boitesLim.includes('\\ell_{t} = 4'), 'Limites ℓ_w = 4 et ℓ_t = 4')
  verifier((await dataTex(page, '.suite-tableau tbody tr:last-child td')).join(' | ').endsWith('| \\approx 4'), 'Terme suivant de t seule : une ligne de plus, t₁₄ ≈ 4 seul')
  await page.getByRole('button', { name: 'Cadrer la vue' }).click()
  await page.waitForTimeout(300)
  {
    const ch = chevauchements(await boitesEtiquettes(page))
    verifier(ch.length === 0, `Quatre suites, deux limites égales : étiquettes sans chevauchement (${ch.join(' | ') || 'aucun'})`)
  }
  const cible = await pluspetiteCible(page, '.onglet-suite button:not(.sr-only), .onglet-suite .traceur-case')
  verifier(cible >= 44, `Panneau des suites : cibles ≥ 44 px (${cible})`)
  verifier((await page.locator('.onglet-suite input[inputmode], .onglet-suite input[type="number"]').count()) === 0, 'Aucun clavier numérique imposé')
  await capturer(page, '3-quatre-suites')
  await page.getByRole('button', { name: 'Retirer la suite t' }).click()
  await page.waitForTimeout(250)
  verifier((await page.locator('.suite-ligne').count()) === 3, '× : t retirée')
  await page.keyboard.press('Control+z')
  await page.waitForTimeout(250)
  verifier((await page.locator('.suite-ligne').count()) === 4, 'Ctrl+Z : t revient')
  await page.getByRole('button', { name: 'Retirer la suite t' }).click()
  await page.getByRole('button', { name: 'Retirer la suite w' }).click()
  await page.waitForTimeout(250)

  // ---------- rechargement ----------
  const { conserve } = await vuePage(page)
  const gardees = conserve.pages.flatMap(([, l]) => l).filter((e) => e.genre === 'suite')
  verifier(gardees.length === 2 && gardees[1].nom === 'v' && gardees[0].nom === undefined, `Conservation : u (sans nom, comme avant) et v (${gardees.map((s) => s.nom ?? '∅').join(', ')})`)
  await page.reload({ waitUntil: 'domcontentloaded' })
  await page.waitForSelector('.projection-scene-diapo .diapo', { timeout: 40000 })
  await page.waitForTimeout(800)
  await page.keyboard.press('b')
  await page.waitForTimeout(700)
  lg = await legendes(page)
  verifier(lg.length === 2 && lg[1].forme === 'carre', 'Rechargement : les deux suites reviennent (légendes, formes)')
  await ongletSuite(page)
  verifier((await page.locator('.suite-tableau tbody tr').count()) === 14, 'Rechargement : tableau des termes (n = 13)')

  // ---------- export ----------
  await page.keyboard.press('b')
  await page.mouse.move(400, 400)
  await page.getByRole('button', { name: 'Télécharger le PowerPoint ou le PDF annoté' }).click()
  for (const [nom, ext] of [
    [/PowerPoint/, 'pptx'],
    [/PDF/, 'pdf'],
  ]) {
    const attente = page.waitForEvent('download', { timeout: 180000 })
    await page.locator('.projection-palette--export button', { hasText: nom }).first().click()
    const tel = await attente
    const f = join(CAPTURES, `export.${ext}`)
    await tel.saveAs(f)
    verifier((await stat(f)).size > 20000, `Export ${ext} téléchargé (${tel.suggestedFilename()})`)
    await page.waitForTimeout(800)
  }
  try {
    const n = execFileSync('pdfinfo', [join(CAPTURES, 'export.pdf')]).toString().match(/Pages:\s+(\d+)/)?.[1]
    // La page blanche des suites : la seule sans texte (relations et nombres sont dans l'image du repère).
    let k = 1
    while (k <= Number(n) && execFileSync('pdftotext', ['-f', String(k), '-l', String(k), join(CAPTURES, 'export.pdf'), '-']).toString().trim()) k++
    execFileSync('pdftoppm', ['-png', '-r', '90', '-f', String(k), '-l', String(k), join(CAPTURES, 'export.pdf'), join(CAPTURES, 'pdf-suites')])
    verifier(Number(n) >= 2 && k <= Number(n), `PDF annoté : ${n} pages, la page des suites (p. ${k}) rendue en PNG pour relecture`)
  } catch (e) {
    verifier(false, `PDF illisible : ${e.message}`)
  }
} catch (e) {
  console.error(e)
  verifier(false, `Exception : ${e.message}`)
  await page.screenshot({ path: join(CAPTURES, 'erreur.png') }).catch(() => {})
}
verifier(erreurs.length === 0, `0 erreur console (${erreurs.slice(0, 5).join(' | ')})`)
await writeFile(join(CAPTURES, 'erreurs-console.txt'), erreurs.join('\n'))
await ctx.close()

// ---------- téléphone 844 × 390 au doigt, thème sombre ----------
for (const sombre of [false, true]) {
  const { ctx: ct, page: tel, erreurs: et } = await contexte(browser, { largeur: 844, hauteur: 390, dsf: 2, toucher: true, sombre })
  const nom = sombre ? 'sombre' : 'clair'
  try {
    await projeter(tel, CHAPITRE)
    await pageRepere(tel)
    await premiereSuite(tel, '1,2u', '1')
    await tel.getByRole('button', { name: 'Ajouter une suite' }).tap()
    await tel.locator('.suite-formulaire .traceur-saisie').first().fill('3 + 0,5n')
    await tel.locator('.suite-formulaire').getByRole('button', { name: 'Tracer', exact: true }).tap()
    await tel.waitForTimeout(300)
    for (let i = 0; i < 5; i++) await tel.getByRole('button', { name: 'Terme suivant pour toutes' }).tap()
    await tel.waitForTimeout(300)
    verifier((await tel.locator('.suite-tableau tbody tr').count()) === 6, `Téléphone (${nom}) : « Terme suivant pour toutes » au doigt, 6 lignes`)
    const m = await tel.evaluate(() => {
      const pal = document.querySelector('.projection-palette--traceur')
      const p = pal.getBoundingClientRect()
      return { dans: p.left >= -1 && p.right <= innerWidth + 1 && p.top >= -1 && p.bottom <= innerHeight + 1, defile: pal.scrollHeight > pal.clientHeight, horiz: document.documentElement.scrollWidth <= innerWidth + 1 }
    })
    verifier(m.dans && m.horiz, `Téléphone (${nom}) : panneau dans l’écran, pas de défilement horizontal (${JSON.stringify(m)})`)
    await tel.locator('.suite-tableau-cadre').scrollIntoViewIfNeeded()
    const cibles = await pluspetiteCible(tel, '.onglet-suite button:not(.sr-only), .onglet-suite .traceur-case')
    verifier(cibles >= 44, `Téléphone (${nom}) : cibles ≥ 44 px (${cibles})`)
    await capture(tel, CAPTURES, `T-telephone-${nom}`)
    await tel.getByRole('button', { name: 'Cacher la suite v' }).tap()
    await tel.waitForTimeout(250)
    verifier((await legendes(tel)).length === 1, `Téléphone (${nom}) : œil au doigt`)
  } catch (e) {
    console.error(e)
    verifier(false, `Téléphone (${nom}), exception : ${e.message}`)
    await tel.screenshot({ path: join(CAPTURES, `erreur-telephone-${nom}.png`) }).catch(() => {})
  }
  verifier(et.length === 0, `Téléphone (${nom}) : 0 erreur console (${et.slice(0, 3).join(' | ')})`)
  await ct.close()
}

// ---------- deux écrans ----------
{
  const { ctx: c2, page: prof, erreurs: e2 } = await contexte(browser, { largeur: 1280, hauteur: 800 })
  try {
    await prof.goto(`${BASE}${CHAPITRE}&role=prof`, { waitUntil: 'domcontentloaded' })
    await prof.waitForSelector('.prof-scene .diapo', { timeout: 40000 })
    const classe = await c2.newPage()
    await classe.setViewportSize({ width: 1280, height: 720 })
    await classe.goto(`${BASE}${CHAPITRE}&role=diapos`, { waitUntil: 'domcontentloaded' })
    await classe.waitForSelector('.projection-scene-diapo .diapo', { timeout: 40000 })
    await classe.getByRole('button', { name: 'Continuer sans' }).click()
    await prof.waitForTimeout(800)
    await pageRepere(prof, '.prof-scene-zone')
    await premiereSuite(prof, '1,2u', '1')
    await ajouterSuite(prof, '3 + 0,5n')
    for (let i = 0; i < 4; i++) await prof.getByRole('button', { name: 'Terme suivant pour toutes' }).click()
    await prof.waitForTimeout(1200)
    const lc = await classe.locator('.suite-legende').evaluateAll((els) => els.map((e) => e.getAttribute('data-forme')))
    verifier(lc.join(',') === 'rond,carre', `Deux écrans : les deux légendes au tableau (${lc.join(',')})`)
    verifier((await classe.locator('.projection-palette--traceur').count()) === 0, 'Deux écrans : le panneau reste chez le professeur')
    await prof.keyboard.press('Control+z')
    await prof.waitForTimeout(800)
    const conserveClasse = await classe.evaluate(() => document.querySelectorAll('.suite-legende').length)
    verifier(conserveClasse === 2, 'Deux écrans : Ctrl+Z du professeur reçu (rien ne casse)')
    await capture(prof, CAPTURES, 'D-1-prof')
    await capture(classe, CAPTURES, 'D-2-classe')
  } catch (e) {
    console.error(e)
    verifier(false, `Deux écrans, exception : ${e.message}`)
  }
  verifier(e2.length === 0, `Deux écrans : 0 erreur console (${e2.slice(0, 3).join(' | ')})`)
  await c2.close()
}
await browser.close()
srv.close()
process.exit(bilan() ? 1 : 0)
