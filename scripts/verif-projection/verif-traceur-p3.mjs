/*
 * Vérification Playwright de la planche 3 de « projection 2 » (29/11/2026) : traceur — lieu géométrique avec trace (M sur
 * x² + y² = 16, P milieu de [AM], trace animée, M glissé, constructions, coordonnées, équation reconnue cachée jusqu'au clic,
 * équation tapée), suites (uₙ₊₁ = 0,7 uₙ + 3 : un pas par clic, toile, limite 10, les deux vues), tableau de valeurs relié à
 * la courbe (colonne ↔ point, image fausse en rouge, d'office, courbe cachée), annuler, rechargement, export PowerPoint / PDF,
 * deux écrans. Captures en dsf 3. NON importé par l'application.
 * Usage : node scripts/verif-projection/verif-traceur-p3.mjs <build> <dossier des captures>
 */
import { mkdir, stat, writeFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { BASE, capture, compteur, contexte, dansFenetre, ecran, lireConserve, navigateur, pluspetiteCible, projeter, serveur } from './commun.mjs'

const [, , BUILD, CAPTURES = 'captures-traceur-p3'] = process.argv
if (!BUILD) {
  console.error('Usage : node scripts/verif-projection/verif-traceur-p3.mjs <build> <captures>')
  process.exit(1)
}
await mkdir(CAPTURES, { recursive: true })
const { verifier, bilan } = compteur()
const srv = await serveur(BUILD)
const browser = await navigateur()
const CHAPITRE = '/6e-6h/coniques/projeter?etapes=excentricite'
const CLE = '6e-6h/coniques'

const { ctx, page, erreurs } = await contexte(browser, { dsf: 3 })
const dataTex = (sel, p = page) => p.locator(sel).evaluateAll((els) => els.map((e) => e.getAttribute('data-tex') ?? ''))
async function ouvrirTraceur(p = page) {
  if ((await p.locator('.traceur-onglet').count()) === 0) {
    await p.mouse.move(300, 200)
    await p.mouse.move(320, 210)
    await p.waitForTimeout(250)
    await p.locator('.blanc-traceur').first().click()
  }
  await p.waitForTimeout(150)
}
async function onglet(nom, p = page) {
  await ouvrirTraceur(p)
  await p.locator('.traceur-onglet', { hasText: nom }).click()
  await p.waitForTimeout(200)
}
async function tracer(s, p = page) {
  await onglet('Courbes', p)
  await p.locator('.traceur-bloc--saisie .traceur-saisie').first().fill(s)
  await p.getByRole('button', { name: 'Tracer' }).click()
  await p.waitForTimeout(350)
}
async function placerPoint(s, p = page) {
  await onglet('Points', p)
  await p.locator('.onglet-points .traceur-saisie').fill(s)
  await p.getByRole('button', { name: 'Placer' }).click()
  await p.waitForTimeout(250)
}
async function nouvellePageRepere(p = page) {
  await p.mouse.move(300, 200)
  await p.mouse.move(320, 210)
  await p.getByRole('button', { name: 'Nouvelle page' }).click()
  await p.waitForTimeout(200)
  await p.locator('.blanc-fond').first().click()
  await p.getByRole('menuitemradio', { name: /^Repère \(traceur\)/ }).click()
  await p.waitForTimeout(300)
}
/** Repliée (comme au tableau) puis rouverte. */
async function capturer(nom, p = page) {
  await capture(p, CAPTURES, `${nom}-panneau`)
  await p.locator('.blanc-traceur').first().click()
  await p.waitForTimeout(250)
  await capture(p, CAPTURES, nom)
  await ouvrirTraceur(p)
}
function pixel(p, [x, y], cote = 10, scene = '.projection-scene--principale') {
  return p.evaluate(
    ({ x, y, cote, scene }) => {
      const c = document.querySelector(`${scene} .projection-annotations--courbes`) ?? document.querySelector('.projection-annotations--courbes')
      const k = c.width / 1280
      const d = c.getContext('2d').getImageData(Math.round((x - cote / 2) * k), Math.round((y - cote / 2) * k), Math.round(cote * k), Math.round(cote * k)).data
      let orange = 0
      let vert = 0
      let rouge = 0
      let bleu = 0
      let plein = 0
      for (let i = 0; i < d.length; i += 4) {
        const [r, g, b, a] = [d[i], d[i + 1], d[i + 2], d[i + 3]]
        if (a < 120) continue
        plein++
        if (r > 170 && g > 70 && g < 140 && b < 80) orange++
        else if (g > r + 30 && g > b) vert++
        else if (r > 160 && g < 90 && b < 90) rouge++
        else if (b > r + 60) bleu++
      }
      return { orange, vert, rouge, bleu, plein }
    },
    { x, y, cote, scene },
  )
}
/** Vue d'une page (conservée) → px logiques. */
async function vuePage(p = page) {
  await p.waitForTimeout(1000)
  const c = await lireConserve(p, CLE)
  const pages = Object.values(c.blanches).flat()
  const derniere = pages[pages.length - 1]
  return { vue: derniere.vue ?? { ex: derniere.ex, ey: derniere.ey, cx: 0, cy: 0 }, conserve: c }
}
/** Boîtes (px logiques de la page) des étiquettes posées sur le repère par la planche 3. */
function boitesEtiquettes(p = page) {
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
/** Paires d'étiquettes qui se chevauchent (plus d'un demi-pixel dans les deux sens). */
function chevauchements(boites) {
  const res = []
  for (let i = 0; i < boites.length; i++)
    for (let j = i + 1; j < boites.length; j++) {
      const [a, b] = [boites[i], boites[j]]
      if (Math.min(a.d, b.d) - Math.max(a.g, b.g) > 0.5 && Math.min(a.b, b.b) - Math.max(a.h, b.h) > 0.5) res.push(`${a.tex} / ${b.tex}`)
    }
  return res
}
const estIndice = (b) => /^u_\{\d+\}$/.test(b.tex)
const distanceRect =(r, [x, y]) => Math.hypot(Math.max(r.g - x, 0, x - r.d), Math.max(r.h - y, 0, y - r.b))
const versPx = (v, [x, y]) => [640 + ((x - v.cx) / v.ex) * 40, 360 - ((y - v.cy) / v.ey) * 40]
const PX = (x, y) => [640 + 40 * x, 360 - 40 * y]
const P_DE = (deg) => [(6 + 4 * Math.cos((deg * Math.PI) / 180)) / 2, (4 * Math.sin((deg * Math.PI) / 180)) / 2]

let milieuTrace = 0
try {
  await projeter(page, CHAPITRE)
  await page.keyboard.press('b')
  await page.waitForTimeout(600)
  await page.locator('.blanc-fond').first().click()
  await page.getByRole('menuitemradio', { name: /^Repère \(traceur\)/ }).click()
  await page.waitForTimeout(300)
  await ouvrirTraceur()
  const noms = await page.locator('.traceur-onglet').allTextContents()
  verifier(noms.join(',') === 'Courbes,Points,Tangente,Aire,Lieu,Suite,Valeurs,Résoudre,Stat', `Onglets : les quatre d’avant puis Lieu, Suite, Valeurs (et Résoudre, Stat, 11/12/2026) à la fin (${noms.join(', ')})`)

  // ---------- lieu géométrique ----------
  await onglet('Lieu')
  verifier((await page.locator('.onglet-lieu .traceur-aide').textContent())?.includes('Tracez d’abord'), 'Lieu sans courbe : on dit de tracer d’abord le cercle ou la droite')
  await tracer('x² + y² = 16')
  await placerPoint('A(6 ; 0)')
  await onglet('Lieu')
  await page.locator('.lieu-courbe').first().click()
  await page.waitForTimeout(300)
  verifier((await dataTex('.traceur-calque--lieux .traceur-boite')).includes('P = \\text{milieu de } [AM]'), 'Lieu : « P = milieu de [AM] » sur le repère (construction de la maquette)')
  verifier((await page.locator('.lieu-valeur').textContent()) === '110°', 'M à 110° au départ, comme sur la maquette')
  verifier((await page.locator('.lieu-constructions .traceur-choix').allTextContents()).join(',') === 'milieu,symétrique,projeté orthogonal,à une distance,génératrices', 'Cinq constructions : milieu, symétrique, projeté, distance, génératrices')
  const avant = (await dataTex('[data-tex]')).join('|')
  verifier(!avant.includes('x - 3'), 'Équation du lieu CACHÉE jusqu’au clic (nulle part sur la page)')
  verifier((await page.locator('.traceur-calque--lieux [data-tex="M"]').count()) === 1 && (await page.locator('.traceur-calque--lieux [data-tex="P"]').count()) === 1, 'Noms M et P sur le repère')
  // Animation : 4,2 s ≈ 190° (un tour en 8 s).
  await page.getByRole('button', { name: 'Faire bouger M (P laisse sa trace)' }).click()
  await page.waitForTimeout(2500)
  await page.getByRole('button', { name: 'Arrêter M' }).click()
  await page.waitForTimeout(300)
  let angle = Number((await page.locator('.lieu-valeur').textContent()).replace('°', ''))
  verifier(angle > 160 && angle < 340, `Animation : M a tourné (${angle}°, un tour en 8 s)`)
  const dansTrace = await pixel(page, PX(...P_DE(150)), 12)
  const horsTrace = await pixel(page, PX(...P_DE(70)), 12)
  verifier(dansTrace.orange > 20, `Trace orange laissée par P (${JSON.stringify(dansTrace)})`)
  verifier(horsTrace.orange === 0, `Pas de trace là où M n’est pas passé (${JSON.stringify(horsTrace)})`)
  const gris = await pixel(page, PX(1.5, 3.2), 30)
  void gris
  // Coordonnées puis équation (sur demande).
  await page.getByLabel(/Coordonnées de/).check()
  await page.waitForTimeout(200)
  verifier((await dataTex('.lieu-resultat')).includes('P = \\left(3 + 2\\,\\cos t\\,;\\,2\\,\\sin t\\right)'), 'Coordonnées de P = (3 + 2 cos t ; 2 sin t) dans le panneau')
  verifier((await dataTex('.traceur-calque--lieux .traceur-boite')).some((t) => t.startsWith('P = \\left(3')), 'Coordonnées de P aussi sur le repère (la classe les voit)')
  await page.getByLabel('Équation du lieu').check()
  await page.waitForTimeout(300)
  const eqs = await dataTex('.traceur-calque--lieux .traceur-boite')
  verifier(eqs.includes('{\\left(x - 3\\right)}^{2} + {y}^{2} = 4'), `Équation du lieu (x − 3)² + y² = 4 superposée (${eqs.join(' | ')})`)
  verifier((await dataTex('.lieu-nature')).some((t) => t.includes('cercle de centre') && t.includes('rayon } 2')), 'Nature : cercle de centre (3 ; 0) et de rayon 2')
  const pointille = await pixel(page, PX(5, 0), 16)
  verifier(pointille.vert > 10, `Équation en pointillé vert sur le repère (${JSON.stringify(pointille)})`)
  await capturer('2-lieu-equation')
  // Équation tapée par le professeur.
  const champEq = page.getByLabel('Équation tapée du lieu')
  await champEq.fill('(x-3)^2+y^2=5')
  await page.getByRole('button', { name: 'Dessiner' }).click()
  await page.waitForTimeout(300)
  verifier((await page.locator('.lieu-colle').getAttribute('data-colle')) === 'non', 'Équation tapée fausse : « elle ne passe pas par toute la trace »')
  await champEq.fill('(x−3)²+y²=4')
  await page.getByRole('button', { name: 'Dessiner' }).click()
  await page.waitForTimeout(300)
  verifier((await page.locator('.lieu-colle').getAttribute('data-colle')) === 'oui', 'Équation tapée juste (« − » et « ² » acceptés) : « elle passe par toute la trace »')
  await page.getByLabel('Équation du lieu').uncheck()
  await page.getByLabel(/Coordonnées de/).uncheck()
  await page.waitForTimeout(200)
  // M glissé au doigt jusqu'à (0 ; 4), puis Ctrl+Z.
  await page.locator('.blanc-traceur').first().click()
  await page.waitForTimeout(200)
  const Mx = 4 * Math.cos((angle * Math.PI) / 180)
  const My = 4 * Math.sin((angle * Math.PI) / 180)
  const [x0, y0] = await ecran(page, PX(Mx, My))
  const [x1, y1] = await ecran(page, PX(0, 4))
  await page.mouse.move(x0, y0)
  await page.mouse.down()
  for (let i = 1; i <= 14; i++) await page.mouse.move(x0 + ((x1 - x0) * i) / 14, y0 + ((y1 - y0) * i) / 14)
  await page.mouse.up()
  await page.waitForTimeout(300)
  await ouvrirTraceur()
  verifier((await page.locator('.lieu-valeur').textContent()) === '90°', `M glissé sur le cercle jusqu’à 90° (${await page.locator('.lieu-valeur').textContent()})`)
  await page.keyboard.press('Control+z')
  await page.waitForTimeout(300)
  verifier((await page.locator('.lieu-valeur').textContent()) === `${angle}°`, 'Ctrl+Z : M revient où il était')
  // Constructions.
  await page.locator('.lieu-constructions .traceur-choix', { hasText: 'symétrique' }).click()
  await page.waitForTimeout(250)
  verifier((await dataTex('.traceur-calque--lieux .traceur-boite')).some((t) => t.includes('symétrique de } M \\text{ par rapport à } A')), 'Symétrique de M par rapport à A')
  verifier(!(await page.getByLabel('Équation du lieu').isDisabled()), 'Symétrique : lieu reconnu (cercle), case cochable')
  await page.locator('.lieu-constructions .traceur-choix', { hasText: 'projeté' }).click()
  await page.waitForTimeout(250)
  verifier((await page.getByLabel('Droite').inputValue()) === 'Ox', 'Projeté : sur (Ox) d’office (un seul point placé)')
  await page.getByLabel('Équation du lieu').check()
  await page.waitForTimeout(250)
  verifier((await dataTex('.lieu-resultat')).includes('y = 0'), 'Projeté sur (Ox) : le lieu est la droite y = 0')
  await page.locator('.lieu-constructions .traceur-choix', { hasText: 'distance' }).click()
  await page.waitForTimeout(250)
  verifier(await page.getByLabel('Équation du lieu').isDisabled(), 'À une distance (conchoïde) : équation grisée, rien d’inventé')
  verifier((await page.locator('.onglet-lieu .traceur-case.grise').first().textContent())?.includes('pas'), 'Raison dite en clair (« pas reconnue ici » / « pas écrites ici »)')
  await page.locator('.lieu-constructions .traceur-choix', { hasText: 'génératrices' }).click()
  await page.waitForTimeout(250)
  verifier((await page.locator('.onglet-lieu .traceur-erreur').textContent())?.includes('B'), 'Génératrices sans point B : message clair')
  await page.getByLabel('Point fixe de la seconde droite').fill('(10 ; 0)')
  await page.getByLabel('Point fixe de la seconde droite').press('Enter')
  await page.waitForTimeout(250)
  verifier((await page.locator('.onglet-lieu .traceur-erreur').count()) === 0, 'Génératrices : point B tapé en coordonnées accepté')
  await capturer('3-lieu-generatrices')
  await page.locator('.lieu-constructions .traceur-choix', { hasText: 'milieu' }).click()
  await page.waitForTimeout(250)
  // Changer de construction efface la trace (celle d'un autre P) : on refait un bout de tour.
  verifier((await pixel(page, PX(...P_DE(150)), 12)).orange === 0, 'Changer de construction efface l’ancienne trace')
  await page.getByRole('button', { name: 'Faire bouger M (P laisse sa trace)' }).click()
  await page.waitForTimeout(1500)
  await page.getByRole('button', { name: 'Arrêter M' }).click()
  await page.waitForTimeout(200)
  const angle2 = Number((await page.locator('.lieu-valeur').textContent()).replace('°', ''))
  milieuTrace = angle + ((angle2 - angle + 360) % 360) / 2
  verifier((await page.locator('input[inputmode], input[type="number"]').count()) === 0, 'Saisie jamais filtrée : aucun inputmode ni type=number')
  const largeur = await page.evaluate(() => [document.querySelector('.projection-palette--traceur').getBoundingClientRect().width, document.querySelector('.projection-scene--principale .projection-scene-cadre').getBoundingClientRect().width])
  verifier(largeur[0] <= largeur[1] * 0.55 + 2, `Panneau du traceur : au plus 55 % de la largeur (${Math.round(largeur[0])} / ${Math.round(largeur[1])})`)
  verifier((await pluspetiteCible(page, '.projection-palette--traceur button:not(.sr-only), .projection-palette--traceur .traceur-case, .onglet-lieu input[type="text"]')) >= 44, 'Panneau Lieu : cibles ≥ 44 px')
  verifier(await dansFenetre(page, '.projection-palette--traceur'), 'Panneau du traceur dans la fenêtre')

  // ---------- suites ----------
  await nouvellePageRepere()
  await onglet('Suite')
  verifier((await dataTex('.onglet-suite .traceur-champ label')).some((t) => t.includes('u_{n+1}')), 'Suite : « uₙ₊₁ = » en KaTeX devant la case')
  await page.getByRole('button', { name: 'Tracer' }).click()
  await page.waitForTimeout(400)
  verifier((await dataTex('.traceur-calque--lieux .traceur-boite')).some((t) => t.includes('u_{n+1} = 0{,}7u_n + 3') && t.includes('u_0 = 2')), 'Relation uₙ₊₁ = 0,7 uₙ + 3, u₀ = 2 sur le repère')
  verifier((await page.locator('.lieu-segmente [aria-checked="true"]').textContent()) === 'les deux', 'Les deux vues d’office (comme la maquette)')
  for (let i = 0; i < 5; i++) await page.getByRole('button', { name: 'Terme suivant' }).click()
  await page.waitForTimeout(250)
  const termes = await dataTex('.suite-terme')
  verifier(termes.join(' | ') === 'u_{0} = 2 | u_{1} = 4{,}4 | u_{2} = 6{,}08 | u_{3} \\approx 7{,}26 | u_{4} \\approx 8{,}08 | u_{5} \\approx 8{,}66', `Termes calculés de la maquette (${termes.join(' | ')})`)
  verifier((await dataTex('.onglet-suite .lieu-mot')).some((t) => t === 'n = 5'), '« jusqu’à n = 5 »')
  const encart = await page.locator('.suite-encart circle').evaluateAll((els) => els.map((e) => e.getAttribute('fill')))
  verifier(encart.filter((f) => f !== '#fff').length === 6 && encart.filter((f) => f === '#fff').length === 5, `Petit repère (n ; uₙ) : 6 termes pleins, 5 suivants en gris clair (${encart.length})`)
  const indices = (await dataTex('.traceur-calque--lieux .suite-indice')).filter((t) => estIndice({ tex: t }))
  verifier(indices.join(',') === 'u_{0},u_{1},u_{2},u_{3},u_{4},u_{5}', `Toile : u₀ … u₅ TOUS sous l’axe, aucun ne saute (${indices.join(', ')})`)
  await page.getByLabel('Limite').check()
  await page.waitForTimeout(250)
  verifier((await dataTex('.traceur-calque--lieux .traceur-boite')).includes('\\ell = 10'), 'Limite : ℓ = 10')
  const { vue: vs } = await vuePage()
  {
    const boites = await boitesEtiquettes()
    const ch = chevauchements(boites)
    verifier(ch.length === 0, `Les deux vues : boîtes des étiquettes disjointes (${boites.length} étiquettes${ch.length ? ` ; ${ch.join(' | ')}` : ''})`)
    const bf = boites.find((b) => b.tex.startsWith('y = 0{,}7x'))
    const dl = bf ? distanceRect(bf, versPx(vs, [10, 10])) : 0
    verifier(!!bf && dl > 150, `« y = 0,7x + 3 » loin du croisement des deux droites près de ℓ (${Math.round(dl)} px)`)
    verifier(!!bf && bf.g >= 0 && bf.d <= 1280 && bf.h >= 60 && bf.b <= 600, `« y = 0,7x + 3 » dans la zone visible (${bf ? [bf.g, bf.h, bf.d, bf.b].map(Math.round).join(', ') : '—'})`)
    const bu = boites.filter(estIndice)
    verifier(bu.length === 6 && chevauchements(bu).length === 0, `u₀ … u₅ sans chevauchement (${bu.length})`)
  }
  const marche = await pixel(page, versPx(vs, [2, 3]), 10)
  verifier(marche.orange > 5, `Toile : première marche orange de (2 ; 0) à (2 ; 4,4) (${JSON.stringify(marche)})`)
  const pasEncore = await pixel(page, versPx(vs, [9, 9.06]), 8)
  verifier(pasEncore.orange === 0, 'Toile : rien au-delà du pas n = 5 (un pas par clic)')
  await capturer('4-suite-les-deux')
  // Termes très serrés (n = 9) : tous montrés quand même (deux rangées ou plus petits), toujours sans chevauchement.
  for (let i = 0; i < 4; i++) await page.getByRole('button', { name: 'Terme suivant' }).click()
  await page.waitForTimeout(300)
  {
    const boites = await boitesEtiquettes()
    const bu = boites.filter(estIndice)
    const ch = chevauchements(boites)
    verifier(bu.map((b) => b.tex).join(',') === Array.from({ length: 10 }, (_, k) => `u_{${k}}`).join(','), `n = 9 : u₀ … u₉ tous présents (${bu.length})`)
    verifier(ch.length === 0, `n = 9 : étiquettes sans chevauchement (${ch.join(' | ') || 'aucun'})`)
    verifier(Math.max(...bu.map((b) => b.b)) <= versPx(vs, [0, 0])[1] + 2, 'n = 9 : étiquettes des termes au-dessus de l’axe, pas sur ses graduations')
  }
  await capture(page, CAPTURES, '4b-suite-n9')
  for (let i = 0; i < 4; i++) {
    await page.keyboard.press('Control+z')
    await page.waitForTimeout(150)
  }
  await page.keyboard.press('Control+z')
  await page.waitForTimeout(250)
  verifier((await dataTex('.suite-terme')).length === 6, 'Ctrl+Z : la limite décochée, les termes restent')
  await page.keyboard.press('Control+z')
  await page.waitForTimeout(250)
  verifier((await dataTex('.suite-terme')).length === 5, 'Ctrl+Z : un pas de toile de moins')
  await page.locator('.lieu-segmente .traceur-choix', { hasText: 'points' }).click()
  await page.waitForTimeout(400)
  verifier((await page.locator('.suite-encart').count()) === 0, 'Vue « points » : termes en points dans le repère (pas de petit repère)')
  await capturer('5-suite-points')
  await page.locator('.lieu-segmente .traceur-choix', { hasText: 'toile' }).click()
  await page.waitForTimeout(300)
  await capturer('6-suite-toile')
  {
    const ch = chevauchements(await boitesEtiquettes())
    verifier(ch.length === 0, `Vue « toile » : étiquettes sans chevauchement (${ch.join(' | ') || 'aucun'})`)
  }
  const champSuite = page.locator('.onglet-suite .traceur-saisie').first()
  await champSuite.fill('2×1,5^n')
  await page.waitForTimeout(150)
  verifier((await dataTex('.onglet-suite .traceur-champ label')).some((t) => t.includes('u_n =')), 'Forme explicite : « uₙ = » devant la case')
  await champSuite.press('Enter')
  await page.waitForTimeout(300)
  verifier((await page.locator('.lieu-segmente [aria-checked="true"]').textContent()) === 'points', 'Forme explicite : termes en points (pas de toile)')
  await page.keyboard.press('Control+z')
  await page.waitForTimeout(300)

  // ---------- tableau de valeurs ----------
  await nouvellePageRepere()
  await tracer('x^2-2x-3')
  await onglet('Valeurs')
  await page.locator('.onglet-valeurs .lieu-courbe').first().click()
  await page.waitForTimeout(400)
  verifier((await page.locator('.valeurs-page .valeurs-x').count()) === 7, 'Tableau posé sur la page : 7 colonnes de −2 à 4')
  const h = await pluspetiteCible(page, '.valeurs-page .valeurs-cellule')
  verifier(h >= 44, `Cellules du tableau ≥ 44 px (${h})`)
  await page.locator('.blanc-traceur').first().click()
  await page.waitForTimeout(200)
  await page.locator('.valeurs-image').first().click()
  for (const v of ['5', '0', '-3', '−4', '−5']) {
    await page.keyboard.type(v)
    await page.keyboard.press('Enter')
    await page.waitForTimeout(120)
  }
  await page.keyboard.press('Escape')
  await page.waitForTimeout(300)
  verifier((await page.locator('.valeurs-cellule.fausse').count()) === 1, 'Image fausse (f(2) = −5) en rouge dans le tableau')
  verifier((await dataTex('.traceur-calque--lieux .traceur-boite')).some((t) => t.includes('2\\,;\\,-5') && t.includes('n’est pas sur la courbe')), 'Phrase « (2 ; −5) n’est pas sur la courbe »')
  const { vue: vv } = await vuePage()
  verifier(versPx(vv, [0, -4])[1] < 490, 'Vue cadrée : les points au-dessus du tableau')
  const faux = await pixel(page, versPx(vv, [2, -5]), 14)
  verifier(faux.rouge > 10, `Point rouge hors de la courbe (${JSON.stringify(faux)})`)
  const juste = await pixel(page, versPx(vv, [-2, 5]), 10)
  verifier(juste.bleu > 10, `Point juste placé sur la courbe (${JSON.stringify(juste)})`)
  await page.locator('.valeurs-x').nth(3).click()
  await page.waitForTimeout(250)
  verifier((await page.locator('.valeurs-x.choisie').count()) === 1, 'Toucher une colonne l’allume')
  const allume = await pixel(page, versPx(vv, [1, -4]), 12)
  verifier(allume.orange > 10, `… et allume son point sur la courbe (${JSON.stringify(allume)})`)
  const [px0, py0] = await ecran(page, versPx(vv, [-2, 5]))
  await page.mouse.click(px0, py0)
  await page.waitForTimeout(250)
  verifier((await page.locator('.valeurs-x').nth(0).getAttribute('aria-pressed')) === 'true', 'Toucher un point allume sa colonne')
  await capturer('7-valeurs')
  await page.keyboard.press('Control+z')
  await page.waitForTimeout(250)
  verifier((await page.locator('.valeurs-cellule.fausse').count()) === 0, 'Ctrl+Z : la dernière image tapée est retirée')
  await onglet('Valeurs')
  await page.getByRole('radio', { name: 'd’office' }).click()
  await page.waitForTimeout(250)
  verifier((await dataTex('.valeurs-image')).join(',') === '5,0,-3,-4,-3,0,5', `D’office : images exactes (${(await dataTex('.valeurs-image')).join(',')})`)
  const surCourbe = await pixel(page, versPx(vv, [3.5, 2.25]), 8)
  await page.getByLabel('Courbe cachée au début').check()
  await page.waitForTimeout(250)
  const cachee = await pixel(page, versPx(vv, [3.5, 2.25]), 8)
  verifier(surCourbe.bleu > 5 && cachee.bleu === 0, `Courbe cachée au début : seuls les points restent (${surCourbe.bleu} → ${cachee.bleu})`)
  await capturer('8-valeurs-office-cachee')
  await page.getByLabel('Courbe cachée au début').uncheck()
  await page.getByRole('radio', { name: 'par la classe' }).click()
  await page.waitForTimeout(250)
  // Image fausse très basse (f(3) = 0 tapé −40) : la vue se recadre, le point faux n'est jamais caché par le tableau.
  await page.locator('.blanc-traceur').first().click()
  await page.waitForTimeout(200)
  await page.locator('.valeurs-image').nth(5).click()
  await page.keyboard.type('-40')
  await page.keyboard.press('Enter')
  await page.keyboard.press('Escape')
  await page.waitForTimeout(400)
  const tableLogique = () =>
    page.evaluate(() => {
      const c = document.querySelector('.projection-scene--principale .projection-scene-cadre').getBoundingClientRect()
      const t = document.querySelector('.valeurs-page').getBoundingClientRect()
      const k = c.width / 1280
      return { g: (t.left - c.left) / k, h: (t.top - c.top) / k, d: (t.right - c.left) / k, b: (t.bottom - c.top) / k }
    })
  const fauxVisible = async (v) => {
    const t = await tableLogique()
    const [fx, fy] = versPx(v, [3, -40])
    const derriere = fx + 14 > t.g && fx - 14 < t.d && fy + 14 > t.h && fy - 14 < t.b
    return { ok: !derriere && fy > 14 && fy < 600, fy: Math.round(fy), haut: Math.round(t.h) }
  }
  let { vue: vb } = await vuePage()
  let fv = await fauxVisible(vb)
  verifier(fv.ok, `Image fausse très basse (3 ; −40) : vue recadrée, point au-dessus du tableau (y = ${fv.fy} px, tableau à ${fv.haut} px)`)
  verifier((await pixel(page, versPx(vb, [3, -40]), 14)).rouge > 10, 'Point faux (3 ; −40) dessiné en rouge, visible')
  verifier(versPx(vb, [-2, 5])[1] > 14, 'Recadrage : les points justes restent dans la page')
  // Vue déplacée à la main (le point passe derrière le tableau) : rien ne lutte ; « Cadrer la vue » le ramène au-dessus.
  const [gx0, gy0] = await ecran(page, [300, 160])
  const [, gy1] = await ecran(page, [300, 340])
  await page.mouse.move(gx0, gy0)
  await page.mouse.down()
  for (let i = 1; i <= 10; i++) await page.mouse.move(gx0, gy0 + ((gy1 - gy0) * i) / 10)
  await page.mouse.up()
  ;({ vue: vb } = await vuePage())
  fv = await fauxVisible(vb)
  verifier(!fv.ok, `Vue déplacée à la main : le point faux est passé derrière le tableau (y = ${fv.fy} px), pas de recadrage forcé`)
  await onglet('Valeurs')
  await page.getByRole('button', { name: 'Cadrer la vue' }).click()
  await page.waitForTimeout(300)
  ;({ vue: vb } = await vuePage())
  fv = await fauxVisible(vb)
  verifier(fv.ok, `« Cadrer la vue » tient compte du point faux tapé : au-dessus du tableau (y = ${fv.fy} px)`)
  await capturer('9-valeurs-faux-bas')
  await page.keyboard.press('Control+z')
  await page.waitForTimeout(300)

  // ---------- conservation, rechargement ----------
  const { conserve } = await vuePage()
  const genres = conserve.pages.flatMap(([, l]) => l).map((e) => e.genre)
  verifier(genres.includes('lieu') && genres.includes('suite') && genres.includes('valeurs'), 'Conservation : lieu, suite et tableau gardés')
  await page.reload({ waitUntil: 'domcontentloaded' })
  await page.waitForSelector('.projection-scene-diapo .diapo', { timeout: 40000 })
  await page.waitForTimeout(800)
  await page.keyboard.press('b')
  await page.waitForTimeout(700)
  verifier((await page.locator('.valeurs-page .valeurs-cellule').count()) === 14, 'Rechargement : le tableau revient')
  await page.getByRole('button', { name: 'Page blanche précédente' }).click()
  await page.waitForTimeout(400)
  verifier((await dataTex('.traceur-calque--lieux .traceur-boite')).some((t) => t.includes('u_{n+1}')), 'Rechargement : la suite revient')
  await page.getByRole('button', { name: 'Page blanche précédente' }).click()
  await page.waitForTimeout(400)
  verifier((await dataTex('.traceur-calque--lieux .traceur-boite')).includes('P = \\text{milieu de } [AM]'), 'Rechargement : le lieu revient')
  const trace2 = await pixel(page, PX(...P_DE(milieuTrace)), 12)
  verifier(trace2.orange > 20, 'Rechargement : la trace de P revient')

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
    execFileSync('pdftoppm', ['-png', '-r', '60', '-f', '2', '-l', String(n), join(CAPTURES, 'export.pdf'), join(CAPTURES, 'pdf')])
    verifier(Number(n) >= 4, `PDF annoté : ${n} pages (pages blanches comprises), rendues en PNG pour relecture`)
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

// ---------- disposition compacte (écran bas 1 280 × 560) ----------
{
  const { ctx: c3, page: bas, erreurs: e3 } = await contexte(browser, { largeur: 1280, hauteur: 560, dsf: 3 })
  try {
    await projeter(bas, CHAPITRE)
    await bas.keyboard.press('b')
    await bas.waitForTimeout(600)
    await bas.locator('.blanc-fond').first().click()
    await bas.getByRole('menuitemradio', { name: /^Repère \(traceur\)/ }).click()
    await bas.waitForTimeout(300)
    await tracer('x^2-2x-3', bas)
    for (const nom of ['Courbes', 'Lieu', 'Suite', 'Valeurs', 'Points']) {
      await onglet(nom, bas)
      // Onglets remplis comme en classe : M posé sur la parabole, suite tracée et avancée, tableau posé.
      if (nom === 'Lieu') await bas.locator('.lieu-courbe').first().click()
      if (nom === 'Suite') {
        await bas.getByRole('button', { name: 'Tracer' }).click()
        for (let i = 0; i < 3; i++) await bas.getByRole('button', { name: 'Terme suivant' }).click()
      }
      if (nom === 'Valeurs') await bas.locator('.onglet-valeurs .lieu-courbe').first().click()
      await bas.waitForTimeout(300)
      const m = await bas.evaluate(() => {
        const pal = document.querySelector('.projection-palette--traceur')
        const cadre = document.querySelector('.projection-scene--principale .projection-scene-cadre').getBoundingClientRect()
        const mesurer = () => {
          const p = pal.getBoundingClientRect()
          const o = Array.from(pal.querySelectorAll('.traceur-onglet')).map((e) => e.getBoundingClientRect())
          return { p, o, visibles: o.every((r) => r.top >= p.top - 0.5 && r.bottom <= p.bottom + 0.5 && r.left >= p.left - 0.5 && r.right <= p.right + 0.5 && r.bottom <= innerHeight && r.top >= 0) }
        }
        const haut = mesurer()
        const hauteurOnglets = Math.max(...haut.o.map((r) => r.bottom)) - haut.p.top
        pal.scrollTop = pal.scrollHeight
        const apres = mesurer()
        const defile = pal.scrollTop > 0
        pal.scrollTop = 0
        const bloc = pal.querySelector(':scope > :not(.traceur-onglets)')?.getBoundingClientRect()
        const aCote = !bloc || bloc.left >= Math.max(...haut.o.map((r) => r.right)) - 1
        return { compacte: pal.classList.contains('compacte'), aCote, n: haut.o.length, enHaut: haut.visibles, apresDefilement: apres.visibles, hauteurOnglets: Math.round(hauteurOnglets), hauteurPanneau: pal.clientHeight, defile, l: haut.p.width, lc: cadre.width }
      })
      verifier(m.n === 9 && m.enHaut && m.hauteurOnglets <= m.hauteurPanneau, `1 280 × 560, onglet ${nom} : les neuf onglets (Résoudre, Stat depuis le 11/12/2026) tiennent dans le panneau, sans défilement (${JSON.stringify(m)})`)
      if (m.compacte) verifier(m.aCote, `1 280 × 560, onglet ${nom} : en disposition compacte, le contenu à côté des onglets (pas dessous)`)
      verifier(m.apresDefilement,`1 280 × 560, onglet ${nom} : contenu défilé jusqu’en bas, les onglets restent visibles`)
      verifier(m.l <= m.lc * 0.55 + 2, `1 280 × 560, onglet ${nom} : panneau ≤ 55 % de la largeur (${Math.round(m.l)} / ${Math.round(m.lc)})`)
      await capture(bas, CAPTURES, `C-compacte-${nom.toLowerCase()}`)
    }
    const cible = await pluspetiteCible(bas, '.traceur-onglet')
    verifier(cible >= 44, `1 280 × 560 : onglets ≥ 44 px (${cible})`)
  } catch (e) {
    console.error(e)
    verifier(false, `Disposition compacte, exception : ${e.message}`)
  }
  verifier(e3.length === 0, `Disposition compacte : 0 erreur console (${e3.slice(0, 3).join(' | ')})`)
  await c3.close()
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
    await prof.keyboard.press('b')
    await prof.waitForTimeout(400)
    await prof.locator('.prof-scene-zone .blanc-fond').click()
    await prof.getByRole('menuitemradio', { name: /^Repère \(traceur\)/ }).click()
    await prof.waitForTimeout(300)
    await tracer('x^2+y^2=16', prof)
    await placerPoint('A(6 ; 0)', prof)
    await onglet('Lieu', prof)
    await prof.locator('.lieu-courbe').first().click()
    await prof.getByRole('button', { name: 'Faire bouger M (P laisse sa trace)' }).click()
    await prof.waitForTimeout(2500)
    verifier((await classe.locator('.traceur-calque--lieux [data-tex="P = \\\\text{milieu de } [AM]"]').count()) === 1, 'Deux écrans : construction reçue au tableau')
    const cl = await pixel(classe, PX(...P_DE(160)), 14, '.projection-scene')
    verifier(cl.orange > 10, `Deux écrans : la trace avance aussi au tableau (${JSON.stringify(cl)})`)
    verifier((await classe.locator('.projection-palette--traceur').count()) === 0, 'Deux écrans : le panneau reste chez le professeur')
    await capture(prof, CAPTURES, 'D-1-prof')
    await capture(classe, CAPTURES, 'D-2-classe')
    await prof.getByRole('button', { name: 'Arrêter M' }).click()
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
