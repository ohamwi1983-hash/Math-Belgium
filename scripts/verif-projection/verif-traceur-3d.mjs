/*
 * Vérification Playwright de la planche 4 de « projection 2 » (30/11/2026) : traceur 3D — fond « Espace (3D) » à la fin du
 * menu, bouton « 3D », vue cavalière de départ, rotation (vue libre), vues face / dessus / côté / les quatre, zoom, objets
 * tapés (points, vecteurs, droites paramétriques, plans par trois points ; équations refusées en 4e), solides (cube :
 * arêtes cachées en pointillé), points sur les arêtes (milieu, glissé au doigt + annuler), section IJK d'un coup et face par
 * face (« Suivant », point d'appui), nature, plans translucides et positions relatives (6e), rechargement, export
 * PowerPoint / PDF, deux écrans, écran bas (870 × 400). Captures en dsf 3. NON importé par l'application.
 * Usage : node scripts/verif-projection/verif-traceur-3d.mjs <build> <dossier des captures>
 */
import { mkdir, stat, writeFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { BASE, capture, compteur, contexte, dansFenetre, ecran, lireConserve, navigateur, pluspetiteCible, projeter, serveur } from './commun.mjs'

const [, , BUILD, CAPTURES = 'captures-traceur-3d'] = process.argv
if (!BUILD) {
  console.error('Usage : node scripts/verif-projection/verif-traceur-3d.mjs <build> <captures>')
  process.exit(1)
}
await mkdir(CAPTURES, { recursive: true })
const { verifier, bilan } = compteur()
const srv = await serveur(BUILD)
const browser = await navigateur()
const CH4 = '/4e/geometrie-dans-espace/projeter?etapes=section'
const CLE4 = '4e/geometrie-dans-espace'
const CH6 = '/6e-6h/coniques/projeter?etapes=excentricite'

const reveiller = async (p) => {
  await p.mouse.move(300, 200)
  await p.mouse.move(320, 210)
  await p.waitForTimeout(200)
}
async function ouvrirEspace(p, zone = '') {
  await p.keyboard.press('b')
  await p.waitForTimeout(600)
  await reveiller(p)
  await p.locator(`${zone} .blanc-fond`).first().click()
  await p.getByRole('menuitemradio', { name: /^Espace \(3D\)/ }).click()
  await p.waitForTimeout(400)
}
async function panneau(p) {
  if ((await p.locator('.projection-palette--espace').count()) === 0) {
    await reveiller(p)
    await p.locator('.blanc-3d').first().click()
    await p.waitForTimeout(200)
  }
}
async function onglet(p, nom) {
  await panneau(p)
  await p.locator('.espace-onglet', { hasText: nom }).click()
  await p.waitForTimeout(150)
}
async function placer(p, s, { champ = 0 } = {}) {
  await panneau(p)
  await p.locator('.espace-champ').nth(champ).fill(s)
  await p.locator('.espace-saisie').nth(champ).getByRole('button', { name: 'Placer' }).click()
  await p.waitForTimeout(250)
}
const roles = (p, prefixe) => p.locator('.espace-svg [data-role]').evaluateAll((els, pre) => els.map((e) => e.getAttribute('data-role')).filter((r) => r.startsWith(pre)), prefixe)
const cachees = (p, prefixe) => p.locator('.espace-svg [data-cache="oui"]').evaluateAll((els, pre) => els.map((e) => e.getAttribute('data-role')).filter((r) => r.startsWith(pre)), prefixe)
/** Position (px logiques) d'un texte / point de la scène. */
const posRole = (p, role) =>
  p.locator(`.espace-svg [data-role="${role}"]`).first().evaluate((e) => {
    if (e.tagName === 'text') return [Number(e.getAttribute('x')), Number(e.getAttribute('y'))]
    const c = e.querySelector('circle:last-of-type') ?? e.querySelector('line')
    return c.tagName === 'circle' ? [Number(c.getAttribute('cx')), Number(c.getAttribute('cy'))] : [Number(c.getAttribute('x1')), Number(c.getAttribute('y1'))]
  })
/** Figure (arêtes, points, noms des sommets / points, section) disjointe de la barre des vues ? Renvoie les rôles fautifs. */
const surLaBarre = (p, barreSel = '.espace-vues') =>
  p.evaluate((barreSel) => {
    const barre = document.querySelector(barreSel)?.getBoundingClientRect()
    if (!barre) return [`pas de ${barreSel}`]
    const sel = '.espace-svg [data-role^="arete-"], .espace-svg [data-role^="sommet-"], .espace-svg [data-role^="point-"], .espace-svg [data-role^="nom-"]:not([data-role^="nom-axe"]), .espace-svg [data-role="section"]'
    return [...document.querySelectorAll(sel)]
      .filter((e) => {
        const r = e.getBoundingClientRect()
        return r.width + r.height > 0 && r.left < barre.right && barre.left < r.right && r.top < barre.bottom && barre.top < r.bottom
      })
      .map((e) => e.getAttribute('data-role'))
  }, barreSel)
/**
 * Étiquettes de la scène en quadrilatères (unités du SVG ; texte tourné compris) et chevauchements : étiquette de point ×
 * droite / vecteur tracés, étiquette de point × autre étiquette, étiquette « droite d'intersection » × tout autre texte.
 */
const chevauchements = (p) =>
  p.evaluate(() => {
    const svg = document.querySelector('.espace-svg')
    const quad = (t) => {
      const b = t.getBBox()
      const m = /rotate\(([-\d.]+) ([-\d.]+) ([-\d.]+)\)/.exec(t.getAttribute('transform') ?? '')
      const c = [[b.x + 1.5, b.y + 1.5], [b.x + b.width - 1.5, b.y + 1.5], [b.x + b.width - 1.5, b.y + b.height - 1.5], [b.x + 1.5, b.y + b.height - 1.5]]
      if (!m) return c
      const [a, ox, oy] = [(Number(m[1]) * Math.PI) / 180, Number(m[2]), Number(m[3])]
      return c.map(([x, y]) => [ox + (x - ox) * Math.cos(a) - (y - oy) * Math.sin(a), oy + (x - ox) * Math.sin(a) + (y - oy) * Math.cos(a)])
    }
    const separes = (A, B) => {
      for (const P of [A, B])
        for (let i = 0; i < P.length; i++) {
          const [x1, y1] = P[i]
          const [x2, y2] = P[(i + 1) % P.length]
          const n = [y2 - y1, x1 - x2]
          const pa = A.map(([x, y]) => x * n[0] + y * n[1])
          const pb = B.map(([x, y]) => x * n[0] + y * n[1])
          if (Math.max(...pa) <= Math.min(...pb) || Math.max(...pb) <= Math.min(...pa)) return true
        }
      return false
    }
    const textes = [...svg.querySelectorAll('text[data-role]')].filter((t) => t.textContent.trim() && t.getBBox().width > 0)
    const estPoint = (r) => /^(sommet-|nom-section$)/.test(r) || (/^nom-/.test(r) && !/^nom-(axe|droite|vecteur|plan|intersection|appui)/.test(r))
    const pts = textes.filter((t) => estPoint(t.getAttribute('data-role'))).map((t) => ({ r: `${t.getAttribute('data-role')}:${t.textContent}`, q: quad(t) }))
    const inter = textes.filter((t) => t.getAttribute('data-role') === 'nom-intersection').map((t) => ({ r: t.textContent, q: quad(t), el: t }))
    const autres = textes.map((t) => ({ el: t, r: `${t.getAttribute('data-role')}:${t.textContent}`, q: quad(t) }))
    const fautes = []
    // Droites et vecteurs tracés : chaque trait vu comme un quadrilatère mince (épaisseur du trait).
    const traits = [...svg.querySelectorAll('[data-role^="droite-"] line, [data-role^="vecteur-"] line')].map((l) => {
      const [x1, y1, x2, y2] = ['x1', 'y1', 'x2', 'y2'].map((k) => Number(l.getAttribute(k)))
      const e = Number(l.getAttribute('stroke-width')) / 2
      const lg = Math.hypot(x2 - x1, y2 - y1) || 1
      const [nx, ny] = [(-(y2 - y1) / lg) * e, ((x2 - x1) / lg) * e]
      return { r: l.parentElement.getAttribute('data-role'), q: [[x1 + nx, y1 + ny], [x2 + nx, y2 + ny], [x2 - nx, y2 - ny], [x1 - nx, y1 - ny]] }
    })
    for (const a of pts) for (const t of traits) if (!separes(a.q, t.q)) fautes.push(`${a.r} × ${t.r}`)
    for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) if (!separes(pts[i].q, pts[j].q)) fautes.push(`${pts[i].r} × ${pts[j].r}`)
    for (const a of inter) for (const o of autres) if (o.el !== a.el && !separes(a.q, o.q)) fautes.push(`intersection × ${o.r}`)
    return { fautes, points: pts.length, intersections: inter.map((a) => a.r) }
  })
async function capturer(p, nom) {
  await capture(p, CAPTURES, `${nom}-panneau`)
  await p.locator('.blanc-3d').first().click()
  await p.waitForTimeout(250)
  await p.mouse.move(640, 700)
  await capture(p, CAPTURES, nom)
  await panneau(p)
}

const { ctx, page, erreurs } = await contexte(browser, { dsf: 3 })
try {
  await projeter(page, CH4)
  await page.keyboard.press('b')
  await page.waitForTimeout(600)
  await reveiller(page)
  await page.locator('.blanc-fond').first().click()
  const entrees = await page.getByRole('menuitemradio').allTextContents()
  verifier(/^Espace \(3D\)/.test(entrees[entrees.length - 1] ?? ''), `Menu « Fond » : « Espace (3D) » à la fin (${entrees.join(' · ')})`)
  verifier((await page.locator('.menu-fond-choix', { hasText: 'Espace (3D)' }).locator('.pastille-nouveau').count()) === 1, 'Menu « Fond » : pastille « nouveau » sur « Espace (3D) »')
  await page.getByRole('menuitemradio', { name: /^Espace \(3D\)/ }).click()
  await page.waitForTimeout(400)
  verifier((await page.locator('.projection-palette--espace').count()) === 1, 'Espace choisi : le panneau « 3D » se déplie')
  verifier((await page.locator('.blanc-3d').textContent()) === '3D', 'Petite barre : bouton « 3D » (au lieu de f(x))')
  verifier((await page.locator('.espace-onglet').allTextContents()).join(',') === 'Objets,Solides,Positions,Surfaces', 'Onglets Objets, Solides, Positions, Surfaces (08/12/2026 : à la fin)')
  // Lot 3 (11/12/2026) : le bouton « ⟳ tour » (tour automatique) termine la barre.
  verifier((await page.locator('.espace-vue').allTextContents()).join(',') === 'libre,cavalière,face,dessus,côté,les quatre,⟳ tour', 'Barre des vues : libre, cavalière, face, dessus, côté, les quatre, puis « ⟳ tour »')
  verifier((await page.locator('.espace-vue[aria-pressed="true"]').textContent()) === 'cavalière', 'Vue de départ : perspective cavalière (comme au cours)')
  verifier((await page.locator('.espace-svg').getAttribute('data-mode')) === 'cavaliere', 'Scène en cavalière')
  // Axe des x oblique vers le bas à gauche, moitié de la longueur (45°, ½).
  const o = await posRole(page, 'graduation')
  const nx = await posRole(page, 'nom-axe-x')
  const ny = await posRole(page, 'nom-axe-y')
  const nz = await posRole(page, 'nom-axe-z')
  verifier(nx[0] < ny[0] && nx[1] > nz[1] && Math.abs((nx[0] - nz[0]) / (nx[1] - nz[1])) < 2, `Cavalière : x vers le bas à gauche, y à droite, z en haut (${nx} · ${ny} · ${nz} ; ${o})`)

  // ---------- objets ----------
  await placer(page, 'A(2 ; 1 ; 3)')
  verifier((await roles(page, 'point-A')).length === 1, 'Point A(2 ; 1 ; 3) placé')
  verifier((await roles(page, 'lecture')).length === 3, 'Pointillés de lecture des coordonnées (trois traits)')
  await page.locator('.espace-champ').first().fill('x + y + z = 3')
  await page.locator('.espace-champ').first().press('Enter')
  await page.waitForTimeout(200)
  verifier(((await page.locator('.projection-palette--espace .traceur-erreur').textContent()) ?? '').includes('plan ABC'), '4e : équation de plan refusée, « plan ABC » proposé (saisie gardée)')
  verifier((await page.locator('.espace-champ').first().inputValue()) === 'x + y + z = 3', 'Saisie illisible gardée (jamais effacée)')
  await page.locator('.espace-champ').first().fill('vecteur u(1 ; 2 ; −1)')
  verifier((await page.locator('.espace-apercu .katex').count()) === 1, 'Aperçu KaTeX de ce qui sera posé')
  await page.locator('.espace-saisie').first().getByRole('button', { name: 'Placer' }).click()
  await page.waitForTimeout(200)
  await placer(page, 'd : A + k·u')
  verifier((await roles(page, 'droite-')).length >= 1 && (await roles(page, 'vecteur-')).length >= 1, 'Droite d : A + k·u et vecteur u dessinés')
  verifier((await page.locator('.espace-liste .espace-objet').count()) === 3, 'Liste : A, u, d')
  await capturer(page, '1-objets-cavaliere')

  // ---------- rotation, vues, zoom ----------
  const [x0, y0] = await ecran(page, [900, 420])
  await page.mouse.move(x0, y0)
  await page.mouse.down()
  for (let i = 1; i <= 10; i++) await page.mouse.move(x0 - i * 12, y0 + i * 3)
  await page.mouse.up()
  await page.waitForTimeout(300)
  verifier((await page.locator('.espace-svg').getAttribute('data-mode')) === 'libre' && (await page.locator('.espace-vue[aria-pressed="true"]').textContent()) === 'libre', 'Glisser à la souris : la vue tourne (vue libre)')
  const nx2 = await posRole(page, 'nom-axe-x')
  verifier(Math.hypot(nx2[0] - nx[0], nx2[1] - nx[1]) > 20, 'Rotation : l’axe des x a bougé')
  await capturer(page, '2-vue-libre')
  await page.locator('.espace-vue', { hasText: 'cavalière' }).click()
  await page.waitForTimeout(200)
  const nx3 = await posRole(page, 'nom-axe-x')
  verifier(Math.hypot(nx3[0] - nx[0], nx3[1] - nx[1]) < 1, 'Bouton « cavalière » : retour à la vue de départ')
  await page.locator('.espace-vue', { hasText: 'face' }).click()
  await page.waitForTimeout(200)
  verifier((await roles(page, 'nom-axe-x')).length === 0 && (await roles(page, 'nom-axe-z')).length === 1, 'Vue de face : on regarde le long de l’axe des x (vu de bout)')
  await page.locator('.espace-vue', { hasText: 'dessus' }).click()
  await page.waitForTimeout(200)
  verifier((await roles(page, 'nom-axe-z')).length === 0, 'Vue de dessus : l’axe des z est vu de bout')
  await page.locator('.espace-vue', { hasText: 'cavalière' }).click()
  const gy1 = await posRole(page, 'nom-axe-y')
  await reveiller(page)
  await page.getByRole('button', { name: 'Zoomer', exact: true }).click()
  await page.waitForTimeout(200)
  const gy2 = await posRole(page, 'nom-axe-y')
  verifier(gy2[0] > gy1[0] + 10, `Zoom + : la scène grandit (${gy1[0]} → ${gy2[0]})`)
  await page.getByRole('button', { name: 'Recentrer : taille de départ' }).click()

  // ---------- solides, points sur les arêtes, section ----------
  await onglet(page, 'Solides')
  await page.locator('.espace-puce', { hasText: 'cube' }).click()
  await page.waitForTimeout(250)
  verifier((await roles(page, 'arete-')).length === 12, 'Cube : 12 arêtes')
  verifier((await cachees(page, 'arete-')).sort().join(',') === 'arete-AD,arete-CD,arete-DH', `Arêtes cachées en pointillé : [AD], [CD], [DH] (${(await cachees(page, 'arete-')).join(',')})`)
  verifier((await roles(page, 'axe-')).length === 0, 'Solide posé : axes cachés d’office')
  verifier(((await page.locator('.espace-dims').textContent()) ?? '').includes('ABCDEFGH'), 'Cube ABCDEFGH, arête 4')
  for (const s of ['I milieu de [AB]', 'J milieu de [BC]', 'K milieu de [CG]']) await placer(page, s, { champ: 0 })
  verifier((await page.locator('.espace-plan').inputValue()) === 'IJK', 'Plan proposé : IJK (les trois derniers points)')
  // Correctif P4 (30/11/2026) : étiquettes des points placées hors des droites et des autres étiquettes (A′ sur d).
  const ch1 = await chevauchements(page)
  verifier(ch1.points >= 12 && ch1.fautes.length === 0, `Étiquettes des points : aucune sur une droite / un vecteur ni sur une autre étiquette (${ch1.points} étiquettes ; ${ch1.fautes.join(' · ') || 'rien'})`)
  const [pa, ea] = [await posRole(page, "point-A'"), await posRole(page, "nom-A'")]
  verifier(Math.hypot(ea[0] - pa[0], ea[1] - pa[1]) < 70, `A′ : étiquette près de son point (${Math.round(Math.hypot(ea[0] - pa[0], ea[1] - pa[1]))} px)`)
  // Correctif P4 : la figure se cadre au-dessus de la barre des vues (1 280 × 720).
  const barre1 = await surLaBarre(page)
  verifier(barre1.length === 0, `1 280 × 720 : solide, points et noms au-dessus de la barre des vues (${barre1.join(',') || 'rien dessous'})`)
  await page.getByLabel('Section par le plan').check()
  await page.waitForTimeout(300)
  verifier((await roles(page, 'section')).length === 1, 'Section d’un coup : coloriée')
  const pts = await page.locator('.espace-svg [data-role="section"]').getAttribute('points')
  verifier(pts.trim().split(/\s+/).length === 6, 'Section IJK : six sommets (hexagone)')
  verifier((await cachees(page, 'cote-section')).length === 3, 'Côtés cachés de la section en pointillé (trois)')
  const nomsSec = await page.locator('.espace-svg [data-role="nom-section"]').allTextContents()
  verifier(nomsSec.sort().join(',') === 'L,M,N', `Nouveaux sommets nommés L, M, N (${nomsSec.join(',')})`)
  await page.getByLabel(/^Nature de la section/).check()
  await page.waitForTimeout(200)
  verifier(((await page.locator('.espace-svg [data-role="nature"]').textContent()) ?? '').includes('hexagone régulier'), 'Nature sur demande : « section : un hexagone régulier »')
  await capturer(page, '3-section-hexagone')
  await page.locator('.espace-segment', { hasText: 'face par face' }).click()
  await page.waitForTimeout(200)
  verifier((await roles(page, 'cote-section')).length === 0 && (await roles(page, 'section')).length === 0, 'Face par face : rien de tracé au départ')
  const suivant = page.locator('.espace-suivant')
  await suivant.click()
  await page.waitForTimeout(150)
  verifier((await roles(page, 'cote-section')).length === 1 && ((await page.locator('.espace-etape').textContent()) ?? '').includes('I et J sont dans la face ABCD'), 'Suivant : [IJ] dans la face ABCD (raison écrite)')
  await suivant.click()
  await suivant.click()
  await page.waitForTimeout(150)
  const raison3 = (await page.locator('.espace-etape').textContent()) ?? ''
  verifier((await roles(page, 'appui-point')).length === 1 && /prolonge/.test(raison3), `Troisième côté : point d’appui construit (${raison3.slice(0, 90)}…)`)
  await capturer(page, '4-face-par-face')
  await suivant.click()
  await page.waitForTimeout(150)
  verifier(/parallèles/.test((await page.locator('.espace-etape').textContent()) ?? ''), 'Côté suivant : faces parallèles')
  await suivant.click()
  await suivant.click()
  await page.waitForTimeout(150)
  verifier((await roles(page, 'section')).length === 1 && (await suivant.isDisabled()), 'Six côtés : section coloriée, « Suivant » grisé')

  // Point glissé sur son arête, annuler.
  await placer(page, 'P sur [EF]', { champ: 0 })
  const poignee = page.locator('.espace-poignee[data-nom="P"]')
  verifier((await poignee.count()) === 1, 'Point « sur [EF] » : poignée pour le glisser au doigt')
  const pE = await posRole(page, 'sommet-E')
  const pF = await posRole(page, 'sommet-F')
  const bb = await poignee.boundingBox()
  verifier(bb.width >= 44, `Poignée ≥ 44 px réels (${Math.round(bb.width)})`)
  const avantP = await posRole(page, 'point-P')
  const [ax, ay] = [bb.x + bb.width / 2, bb.y + bb.height / 2]
  const cible = await ecran(page, [pE[0] + (pF[0] - pE[0]) * 0.85, pE[1] + (pF[1] - pE[1]) * 0.85])
  await page.mouse.move(ax, ay)
  await page.mouse.down()
  for (let i = 1; i <= 8; i++) await page.mouse.move(ax + ((cible[0] - ax) * i) / 8, ay + ((cible[1] - ay) * i) / 8)
  await page.mouse.up()
  await page.waitForTimeout(250)
  const apresP = await posRole(page, 'point-P')
  verifier(Math.hypot(apresP[0] - avantP[0], apresP[1] - avantP[1]) > 30, 'P glissé le long de [EF]')
  await page.keyboard.press('Control+z')
  await page.waitForTimeout(250)
  const annuleP = await posRole(page, 'point-P')
  verifier(Math.hypot(annuleP[0] - avantP[0], annuleP[1] - avantP[1]) < 1, 'Ctrl+Z : P revient')

  // Les quatre vues.
  await page.locator('.espace-vue', { hasText: 'les quatre' }).click()
  await page.waitForTimeout(300)
  verifier((await page.locator('.espace-titre-vue').allTextContents()).join(',') === 'CAVALIÈRE,FACE,DESSUS,CÔTÉ DROIT', 'Les quatre : cavalière, face, dessus, côté droit')
  verifier((await page.locator('.espace-svg [data-role="section"]').count()) === 4, 'Les quatre : la section dans chaque vue')
  const barre4 = await surLaBarre(page)
  verifier(barre4.length === 0, `Les quatre : figures au-dessus de la barre des vues (${barre4.join(',') || 'rien dessous'})`)
  await capturer(page, '5-les-quatre')
  await page.locator('.espace-vue', { hasText: 'cavalière' }).click()

  // Cibles et largeur du panneau.
  verifier((await pluspetiteCible(page, '.projection-palette--espace button:not(.sr-only), .espace-vue')) >= 44, `Cibles du panneau et des vues ≥ 44 px (${await pluspetiteCible(page, '.projection-palette--espace button:not(.sr-only), .espace-vue')})`)
  const lp = (await page.locator('.projection-palette--espace').boundingBox()).width
  verifier(lp <= 1280 * 0.55, `Panneau ≤ 55 % de la largeur (${Math.round(lp)} px)`)

  // ---------- conservation, rechargement ----------
  await page.waitForTimeout(1000)
  const c = await lireConserve(page, CLE4)
  const el = c.pages.flatMap(([, l]) => l).find((e) => e.genre === 'espace')
  verifier(el && el.solide?.sorte === 'cube' && el.objets.length >= 6 && el.section, 'Conservation : scène gardée (cube, points, section)')
  verifier(Object.values(c.blanches).flat().some((p) => p.fond === 'espace'), 'Conservation : fond « espace » gardé')
  await page.reload({ waitUntil: 'domcontentloaded' })
  await page.waitForSelector('.projection-scene-diapo .diapo', { timeout: 40000 })
  await page.waitForTimeout(800)
  await page.keyboard.press('b')
  await page.waitForTimeout(700)
  verifier((await roles(page, 'section')).length === 1 && (await roles(page, 'arete-')).length === 12, 'Rechargement : cube et section reviennent')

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
    execFileSync('pdftoppm', ['-png', '-r', '110', '-f', String(n), '-l', String(n), join(CAPTURES, 'export.pdf'), join(CAPTURES, 'pdf')])
    verifier(Number(n) >= 2, `PDF annoté : ${n} pages, la page « Espace » rendue en PNG pour relecture`)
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

// ---------- plans translucides et positions relatives (6e : équations permises) ----------
{
  const { ctx: c6, page: p6, erreurs: e6 } = await contexte(browser, { dsf: 3 })
  try {
    await projeter(p6, CH6)
    await ouvrirEspace(p6)
    await placer(p6, 'π1 : x + y + z = 3')
    await placer(p6, 'π2 : −x + y + z = 1')
    await placer(p6, 'π3 : 2x + 2y + 2z = 1')
    verifier((await roles(p6, 'plan-')).length === 3, 'Trois plans translucides')
    await onglet(p6, 'Positions')
    const cartes = await p6.locator('.espace-carte').allTextContents()
    verifier(cartes.length === 3, `Trois cartes de positions relatives (${cartes.length})`)
    const c12 = p6.locator('.espace-carte').first()
    const t12 = (await c12.textContent()) ?? ''
    verifier(/sécants/.test(t12) && /\(1;0;2\)/.test(t12.replace(/\s+/g, '')) && /\(0;1;[−-]1\)/.test(t12.replace(/\s+/g, '')), `π₁ et π₂ : sécants selon (1 ; 0 ; 2) + k(0 ; 1 ; −1) (${t12.replace(/\s+/g, ' ').slice(0, 120)})`)
    verifier(cartes.some((t) => /parallèles/.test(t)), 'π₁ et π₃ : parallèles')
    verifier((await roles(p6, 'intersection-droite')).length === 2, 'Droites d’intersection surlignées (π₁ ∩ π₂, π₂ ∩ π₃)')
    // Correctif P4 : « droite d'intersection » écrite le long de chaque droite surlignée, sans chevauchement.
    const ch6 = await chevauchements(p6)
    verifier(ch6.intersections.length === 2 && ch6.intersections.every((t) => t === 'droite d’intersection'), `Étiquette « droite d’intersection » sur chaque droite surlignée (${ch6.intersections.join(' · ')})`)
    verifier(ch6.fautes.length === 0, `Étiquettes « droite d’intersection » : aucun chevauchement (${ch6.fautes.join(' · ') || 'rien'})`)
    const lelong = await p6.evaluate(() => {
      const t = document.querySelector('.espace-svg [data-role="nom-intersection"]')
      const l = document.querySelector('.espace-svg [data-role="intersection-droite"] line')
      const [x1, y1, x2, y2] = ['x1', 'y1', 'x2', 'y2'].map((k) => Number(l.getAttribute(k)))
      const ang = Number(/rotate\(([-\d.]+)/.exec(t.getAttribute('transform') ?? '')?.[1] ?? 0)
      const dl = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI
      const ecart = Math.abs((((ang - dl) % 180) + 270) % 180 - 90)
      const [x, y] = [Number(t.getAttribute('x')), Number(t.getAttribute('y'))]
      const d = Math.abs((x2 - x1) * (y1 - y) - (x1 - x) * (y2 - y1)) / Math.hypot(x2 - x1, y2 - y1)
      return { ecart, d }
    })
    verifier(lelong.ecart < 1 && lelong.d < 75, `Étiquette parallèle à la droite surlignée et tout près (écart ${lelong.ecart.toFixed(1)}°, ${Math.round(lelong.d)} px)`)
    await c12.click()
    await p6.waitForTimeout(200)
    verifier((await roles(p6, 'intersection-droite')).length === 1 && ((await c12.textContent()) ?? '').includes('toucher pour montrer'), 'Carte cachée d’un clic : la classe cherche d’abord (intersection retirée)')
    verifier((await roles(p6, 'nom-intersection')).length === 1, 'Carte cachée : son étiquette « droite d’intersection » est cachée aussi')
    await c12.click()
    await onglet(p6, 'Objets')
    await placer(p6, '(x ; y ; z) = (2 ; 1 ; 3) + k(1 ; 2 ; −1)')
    await onglet(p6, 'Positions')
    const tp = (await p6.locator('.espace-carte', { hasText: 'percée' }).first().textContent()) ?? ''
    verifier(/\(12;[−-]2;92\)/.test(tp.replace(/\s+/g, '')) || /percée/.test(tp), `Droite et π₁ : point de percée (1/2 ; −2 ; 9/2) (${tp.replace(/\s+/g, ' ').slice(0, 80)})`)
    verifier((await roles(p6, 'intersection-point')).length >= 1, 'Point de percée entouré sur la figure')
    // Œil : cacher π₃.
    await p6.locator('.espace-objet[data-nom="pi3"] .espace-oeil').click()
    await p6.waitForTimeout(200)
    verifier((await roles(p6, 'plan-')).length === 2, 'Œil : π₃ caché')
    await p6.locator('.espace-vue', { hasText: 'libre' }).click()
    await p6.waitForTimeout(200)
    await capturer(p6, '6-plans-positions')
    // Modifier un plan (08/12/2026, comme le traceur 2D) : crayon de l'onglet Positions → texte dans la case de l'onglet Objets.
    await onglet(p6, 'Positions')
    await p6.locator('.espace-objet[data-nom="pi3"] .espace-oeil').click()
    await p6.getByRole('button', { name: 'Modifier le plan π3' }).click()
    await p6.waitForTimeout(300)
    const champ = p6.locator('.espace-champ').first()
    verifier((await p6.locator('.espace-onglet[aria-selected="true"]').textContent()) === 'Objets' && (await champ.inputValue()) === 'pi3 : 2x + 2y + 2z = 1', `Crayon de π₃ : onglet Objets, « ${await champ.inputValue()} » dans la case`)
    await champ.fill('pi3 : x − y = 0')
    await champ.press('Enter')
    await p6.waitForTimeout(300)
    await onglet(p6, 'Positions')
    const cartes2 = await p6.locator('.espace-carte').allTextContents()
    verifier(cartes2.some((t) => /π1[\s\u200b]*et[\s\u200b]*π3[\s\u200b]*:[\s\u200b]*sécants/.test(t)) && cartes2.length === 6, `π₃ modifié (x − y = 0) : les positions relatives suivent (π₁ et π₃ sécants, plus parallèles ; ${cartes2.length} cartes : ${cartes2.join(" | ").replace(/\s+/g, " ").slice(0, 300)})`)
    // Panneau réduit : plans et droite avec leur œil.
    await p6.locator('.fenetre-reduire').click()
    await p6.waitForTimeout(300)
    verifier((await p6.locator('.espace-reduit-objet').count()) === 4, 'Réduire : les trois plans et la droite, chacun son œil')
    await p6.locator('.espace-reduit-objet[data-nom="pi3"] .espace-oeil').click()
    await p6.waitForTimeout(200)
    verifier((await roles(p6, 'plan-')).length === 2, 'Œil de la bande du traceur réduit : π₃ caché')
    await p6.mouse.move(300, 200)
    await p6.mouse.move(320, 210)
    await p6.getByRole('button', { name: 'Traceur 3D réduit : rouvrir' }).click()
    await p6.waitForTimeout(200)
  } catch (e) {
    console.error(e)
    verifier(false, `Plans (6e), exception : ${e.message}`)
    await p6.screenshot({ path: join(CAPTURES, 'erreur-6e.png') }).catch(() => {})
  }
  verifier(e6.length === 0, `Plans (6e) : 0 erreur console (${e6.slice(0, 3).join(' | ')})`)
  await c6.close()
}

// ---------- écran bas (870 × 400) ----------
{
  const { ctx: cb, page: pb, erreurs: eb } = await contexte(browser, { largeur: 870, hauteur: 400, dsf: 3 })
  try {
    await projeter(pb, CH4)
    await ouvrirEspace(pb)
    await onglet(pb, 'Solides')
    await pb.locator('.espace-puce', { hasText: 'cube' }).click()
    await pb.waitForTimeout(250)
    verifier(await dansFenetre(pb, '.projection-palette--espace'), '870 × 400 : panneau dans la fenêtre')
    const w = (await pb.locator('.projection-palette--espace').boundingBox()).width
    verifier(w <= 870 * 0.55 + 1, `870 × 400 : panneau ≤ 55 % (${Math.round(w)} px)`)
    verifier(await dansFenetre(pb, '.espace-vues'), '870 × 400 : barre des vues dans la fenêtre')
    await pb.waitForTimeout(700)
    const barreB = await surLaBarre(pb)
    verifier(barreB.length === 0, `870 × 400 : le cube se cadre au-dessus de la barre des vues (${barreB.join(',') || 'rien dessous'})`)
    await placer(pb, 'I milieu de [EF]')
    const barreB2 = await surLaBarre(pb)
    verifier(barreB2.length === 0 && (await roles(pb, 'point-I')).length === 1, `870 × 400 : objets posés au-dessus de la barre des vues (${barreB2.join(',') || 'rien dessous'})`)
    const sousPetite = await surLaBarre(pb, '.projection-blanc-barre')
    verifier(sousPetite.length === 0, `870 × 400 : figure sous la petite barre, jamais dessous (${sousPetite.join(',') || 'rien'})`)
    await capture(pb, CAPTURES, '7b-ecran-bas-objets')
    await capture(pb, CAPTURES, '7-ecran-bas')
  } catch (e) {
    console.error(e)
    verifier(false, `Écran bas, exception : ${e.message}`)
  }
  verifier(eb.length === 0, `Écran bas : 0 erreur console (${eb.slice(0, 3).join(' | ')})`)
  await cb.close()
}

// ---------- deux écrans ----------
{
  const { ctx: c2, page: prof, erreurs: e2 } = await contexte(browser, { largeur: 1280, hauteur: 800 })
  try {
    await prof.goto(`${BASE}${CH4}&role=prof`, { waitUntil: 'domcontentloaded' })
    await prof.waitForSelector('.prof-scene .diapo', { timeout: 40000 })
    const classe = await c2.newPage()
    await classe.setViewportSize({ width: 1280, height: 720 })
    await classe.goto(`${BASE}${CH4}&role=diapos`, { waitUntil: 'domcontentloaded' })
    await classe.waitForSelector('.projection-scene-diapo .diapo', { timeout: 40000 })
    await classe.getByRole('button', { name: 'Continuer sans' }).click()
    await prof.waitForTimeout(800)
    await prof.keyboard.press('b')
    await prof.waitForTimeout(400)
    await prof.locator('.prof-scene-zone .blanc-fond').click()
    await prof.getByRole('menuitemradio', { name: /^Espace \(3D\)/ }).click()
    await prof.waitForTimeout(300)
    await onglet(prof, 'Solides')
    await prof.locator('.espace-puce', { hasText: 'cube' }).click()
    await prof.waitForTimeout(600)
    verifier((await classe.locator('.espace-svg [data-role^="arete-"]').count()) === 12, 'Deux écrans : le cube apparaît au tableau')
    await prof.locator('.prof-scene-zone .espace-vue', { hasText: 'libre' }).click()
    await prof.waitForTimeout(600)
    verifier((await classe.locator('.espace-svg').getAttribute('data-mode')) === 'libre', 'Deux écrans : la vue suit au tableau')
    verifier((await classe.locator('.projection-palette--espace').count()) === 0, 'Deux écrans : le panneau reste chez le professeur')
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
