/*
 * Vérification Playwright de la planche 2 de « projection 2 » (29/11/2026) : traceur — une seule case (fonction, équation,
 * inéquation, paramétrée), courbes d'équation avec curseur, coniques commentées (décochées d'office, M glissé), régions
 * (et / ou, exclu, motifs, bord pointillé), courbes paramétrées (t qui avance, trace, équation cartésienne sur demande),
 * annuler, rechargement, export PowerPoint / PDF, deux écrans. Captures en dsf 3. NON importé par l'application.
 * Usage : node scripts/verif-projection/verif-traceur-p2.mjs <build> <dossier des captures>
 */
import { mkdir, stat, writeFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { BASE, capture, compteur, contexte, dansFenetre, ecran, lireConserve, navigateur, pluspetiteCible, projeter, serveur } from './commun.mjs'

const [, , BUILD, CAPTURES = 'captures-traceur-p2'] = process.argv
if (!BUILD) {
  console.error('Usage : node scripts/verif-projection/verif-traceur-p2.mjs <build> <captures>')
  process.exit(1)
}
await mkdir(CAPTURES, { recursive: true })
const { verifier, bilan } = compteur()
const srv = await serveur(BUILD)
const browser = await navigateur()
const CHAPITRE = '/6e-6h/coniques/projeter?etapes=excentricite'
const CLE = '6e-6h/coniques'

const { ctx, page, erreurs } = await contexte(browser, { dsf: 3 })
const dataTex = (sel) => page.locator(sel).evaluateAll((els) => els.map((e) => e.getAttribute('data-tex') ?? ''))
async function ouvrirTraceur(p = page) {
  if ((await p.locator('.traceur-saisie').count()) === 0) {
    // La petite barre se cache après 3 s sans mouvement : on la réveille.
    await p.mouse.move(300, 200)
    await p.mouse.move(320, 210)
    await p.waitForTimeout(250)
    await p.locator('.blanc-traceur').first().click()
  }
  await p.waitForTimeout(150)
  if ((await p.locator('.traceur-onglet[aria-selected="true"]', { hasText: 'Courbes' }).count()) === 0) await p.locator('.traceur-onglet', { hasText: 'Courbes' }).click()
  await p.waitForTimeout(150)
}
async function tracer(s, p = page) {
  await ouvrirTraceur(p)
  await p.locator('.traceur-bloc--saisie .traceur-saisie').first().fill(s)
  await p.getByRole('button', { name: 'Tracer' }).click()
  await p.waitForTimeout(350)
}
async function nouvellePageRepere(p = page) {
  await p.getByRole('button', { name: 'Nouvelle page' }).click()
  await p.waitForTimeout(200)
  await p.locator('.blanc-fond').first().click()
  await p.getByRole('menuitemradio', { name: /^Repère \(traceur\)/ }).click()
  await p.waitForTimeout(300)
  await ouvrirTraceur(p)
}
async function images(p = page) {
  return p.evaluate(
    () =>
      new Promise((ok) => {
        let n = 0
        const t0 = performance.now()
        const tour = () => {
          n++
          if (performance.now() - t0 < 1500) requestAnimationFrame(tour)
          else ok(Math.round((n * 1000) / (performance.now() - t0)))
        }
        requestAnimationFrame(tour)
      }),
  )
}
/** Capture du panneau, puis du repère panneau replié (comme au tableau), puis panneau rouvert. */
async function capturer(nom, p = page) {
  await capture(p, CAPTURES, `${nom}-panneau`)
  await p.locator('.blanc-traceur').first().click()
  await p.waitForTimeout(250)
  await capture(p, CAPTURES, nom)
  await ouvrirTraceur(p)
}
/** Couleur moyenne (r, g, b, a) du canvas des courbes autour d'un point logique (1 280 × 720). */
function pixel(p, [x, y], cote = 10, scene = '.projection-scene--principale') {
  return p.evaluate(
    ({ x, y, cote, scene }) => {
      const c = document.querySelector(`${scene} .projection-annotations--courbes`) ?? document.querySelector('.projection-annotations--courbes')
      const k = c.width / 1280
      const d = c.getContext('2d').getImageData(Math.round((x - cote / 2) * k), Math.round((y - cote / 2) * k), Math.round(cote * k), Math.round(cote * k)).data
      const s = [0, 0, 0, 0]
      const n = d.length / 4
      for (let i = 0; i < d.length; i += 4) for (let j = 0; j < 4; j++) s[j] += d[i + j]
      return s.map((v) => Math.round(v / n))
    },
    { x, y, cote, scene },
  )
}
const PX = (x, y) => [640 + 40 * x, 360 - 40 * y]

try {
  await projeter(page, CHAPITRE)
  await page.keyboard.press('b')
  await page.waitForTimeout(600)
  await page.locator('.blanc-fond').first().click()
  await page.getByRole('menuitemradio', { name: /^Repère \(traceur\)/ }).click()
  await page.waitForTimeout(300)
  verifier((await page.locator('.traceur-onglet').allTextContents()).slice(0, 4).join(',') === 'Courbes,Points,Tangente,Aire', 'Traceur ouvert : les quatre onglets d’avant en tête, aucun ajouté au milieu (planche 3 : Lieu, Suite, Valeurs à la fin)')

  // ---------- une seule case : fonction comme avant ----------
  await page.locator('.traceur-saisie').first().fill('x^2-2x')
  await page.waitForTimeout(150)
  verifier((await page.locator('.traceur-genre').textContent())?.includes('fonction de'), 'Case unique : « fonction de x » reconnue')
  verifier((await page.locator('.traceur-etiquette .katex').count()) === 1, 'Fonction : « f(x) = » devant la case, comme avant')
  await page.getByRole('button', { name: 'Tracer' }).click()
  await page.waitForTimeout(350)
  verifier((await page.locator('.traceur-saisie').count()) === 0, 'Fonction tracée : le panneau se replie comme avant')
  verifier((await page.locator('.traceur-nom').count()) === 1, 'Fonction : son nom f sur le repère')
  await ouvrirTraceur()
  await page.locator('.traceur-retirer').first().click()
  await page.waitForTimeout(200)
  // Référence de fluidité : une fonction à paramètre animée (traceur d'avant), dans ce navigateur sans carte graphique.
  await tracer('a x^2')
  await page.getByRole('button', { name: /^Animer a/ }).click()
  await page.waitForTimeout(300)
  const ipsReference = await images()
  await page.getByRole('button', { name: /^Arrêter l’animation de a/ }).click()
  await page.locator('.traceur-retirer').first().click()
  await page.waitForTimeout(200)

  // ---------- courbes d'équation ----------
  await page.locator('.traceur-saisie').first().fill('x² + y² = 9')
  await page.waitForTimeout(150)
  const badge = (await page.locator('.traceur-genre').textContent()) ?? ''
  verifier(/équation en\s*x\s*et\s*y/.test(badge.replace(/\s+/g, ' ')), `Case unique : « équation en x et y » dit en clair (${badge})`)
  verifier((await page.locator('.traceur-genre .katex').count()) === 2, 'Badge : x et y en KaTeX')
  verifier((await page.locator('.traceur-apercu .katex').count()) === 1 && (await page.locator('.traceur-etiquette').count()) === 0, 'Équation : aperçu KaTeX, pas de « f(x) = »')
  await page.getByRole('button', { name: 'Tracer' }).click()
  await page.waitForTimeout(400)
  verifier((await page.locator('.traceur-saisie').count()) > 0, 'Équation tracée : le panneau reste ouvert (commentaires à cocher)')
  const largeurPanneau = await page.evaluate(() => { const el = document.querySelector('.projection-palette--traceur'); const r = el.getBoundingClientRect(); const s = document.querySelector('.projection-scene, .scene, body').getBoundingClientRect(); return { w: Math.round(r.width), scene: Math.round(s.width) } })
  verifier(largeurPanneau.w <= Math.round(largeurPanneau.scene * 0.56) + 2, `Panneau du traceur : au plus 55 % de la largeur, le repère reste visible (${largeurPanneau.w} / ${largeurPanneau.scene} px)`)
  verifier((await page.locator('li[data-sorte="equation"]').count()) === 1, 'Équation dans la liste des courbes')
  const surCercle = await pixel(page, PX(3, 0), 6)
  const centre = await pixel(page, PX(0, 0), 6)
  verifier(surCercle[3] > 60 && centre[3] === 0, `Cercle tracé en entier : (3 ; 0) colorié (${surCercle}), centre vide`)
  verifier((await page.locator('.conique-resume').textContent())?.includes('Cercle'), 'Cercle reconnu (résumé)')
  await tracer('x^2/16+y^2/9=1')
  await tracer('y^2=4x')
  const resume = (await page.locator('.conique-resume').getAttribute('data-tex')) ?? ''
  verifier((await page.locator('.conique-resume').textContent())?.includes('Parabole'), 'Parabole reconnue')
  void resume
  await tracer('x*y=k')
  verifier((await page.locator('li[data-sorte="equation"]').count()) === 4, 'Quatre équations listées')
  verifier((await page.locator('li[data-sorte="equation"]').last().getAttribute('data-tex')) === 'xy = k', '« x*y=k » s’écrit xy = k (KaTeX)')
  verifier((await page.locator('.param').count()) === 1 && (await page.locator('.param-valeur').first().textContent()) === 'k = 1', 'xy = k : un curseur pour k (pas pour y)')
  await page.locator('.param-curseur').first().fill('2')
  await page.waitForTimeout(250)
  const boites = await dataTex('.traceur-calque--equations .traceur-boite')
  verifier(boites.some((t) => t.includes('k = 2') && t.includes('xy = 2')), `Étiquette « k = 2 : xy = 2 » (${boites.join(' | ')})`)
  verifier((await page.locator('.conique-resume').textContent())?.includes('Hyperbole équilatère'), 'xy = 2 : hyperbole équilatère reconnue')
  const surHyp = await pixel(page, PX(2, 1), 6)
  const surAxe = await pixel(page, PX(0, 4), 6)
  verifier(surHyp[3] > 60 && surAxe[3] === 0, `xy = 2 : (2 ; 1) colorié (${surHyp}), aucun faux trait sur l’axe (${surAxe})`)
  verifier((await pluspetiteCible(page, '.projection-palette--traceur button, .projection-palette--traceur .traceur-case')) >= 44, 'Panneau : cibles ≥ 44 px')
  await capturer('P2-1-equations')
  // Animation fluide : images par seconde pendant que k défile.
  await page.getByRole('button', { name: /^Animer k/ }).click()
  await page.waitForTimeout(300)
  const ips = await images()
  verifier(ips >= 0.6 * ipsReference, `Animation de k : ${ips} images par seconde avec quatre courbes d'équation (une fonction animée seule : ${ipsReference})`)
  const k1 = await page.locator('.param-valeur').first().textContent()
  await page.waitForTimeout(600)
  const k2 = await page.locator('.param-valeur').first().textContent()
  verifier(k1 !== k2, `▶ fait défiler k (${k1} → ${k2})`)
  await capturer('P2-1b-equations-animation')
  await page.getByRole('button', { name: /^Arrêter l’animation de k/ }).click()
  await page.waitForTimeout(200)

  // Saisies illisibles : message clair, rien effacé.
  for (const [s, mot] of [
    ['x^2 + y^2', 'Il manque'],
    ['x^2+y^2=9abc$', ''],
    ['1 < x < 2', 'Une seule inégalité'],
  ]) {
    await page.locator('.traceur-bloc--saisie .traceur-saisie').first().fill(s)
    await page.getByRole('button', { name: 'Tracer' }).click()
    await page.waitForTimeout(150)
    const err = (await page.locator('.traceur-bloc--saisie > .traceur-erreur').first().textContent().catch(() => '')) ?? ''
    verifier(err.length > 5 && err.includes(mot) && (await page.locator('.traceur-bloc--saisie .traceur-saisie').first().inputValue()) === s, `« ${s} » : message (${err}), saisie gardée`)
  }
  await page.locator('.traceur-bloc--saisie .traceur-saisie').first().fill('')

  // ---------- conique commentée ----------
  await nouvellePageRepere()
  await tracer('x^2/16+y^2/9=1')
  const tex = (await page.locator('.conique-resume').getAttribute('data-tex')) ?? ''
  verifier(tex.includes('a = 4') && tex.includes('b = 3') && tex.includes('c = \\sqrt{7} \\approx 2{,}65'), `Ellipse : a = 4, b = 3, c = √7 ≈ 2,65 (${tex})`)
  const cases = page.locator('.conique-case input')
  verifier((await cases.count()) === 5, 'Cinq commentaires')
  verifier((await page.locator('.conique-case input:checked').count()) === 0, 'Commentaires TOUS décochés d’office')
  verifier(await page.locator('.conique-case[data-commentaire="asymptotes"] input').isDisabled(), 'Asymptotes grisées pour une ellipse')
  verifier((await page.locator('.conique-case[data-commentaire="asymptotes"]').textContent())?.includes('pas pour une ellipse'), 'Raison écrite : « pas pour une ellipse »')
  verifier((await page.locator('.traceur-calque--equations').count()) === 0, 'Rien d’affiché tant que rien n’est coché')
  for (const c of ['sommets', 'foyers', 'directrices', 'excentricite']) {
    await page.locator(`.conique-case[data-commentaire="${c}"] input`).check()
    await page.waitForTimeout(120)
  }
  const etiq = await dataTex('.traceur-calque--equations [data-tex]')
  verifier(["A", "A'", 'B', "B'", 'F', "F'", 'M'].every((n) => etiq.includes(n)), `Sommets A, A′, B, B′, foyers F, F′, point M (${etiq.filter((t) => t.length < 3).join(' ')})`)
  verifier(etiq.includes('e = \\frac{c}{a} = \\frac{\\sqrt{7}}{4} \\approx 0{,}66'), 'Excentricité exacte : e = c/a = √7/4 ≈ 0,66')
  verifier(etiq.filter((t) => /^d'? \\equiv x = /.test(t) && t.includes('\\sqrt{7}')).length === 2, 'Deux directrices d ≡ x = …√7… (exactes)')
  const rf = etiq.find((t) => t.includes("MF + MF' = 8 = 2a")) ?? ''
  verifier(!!rf, `Rayons focaux : « MF + MF′ = 8 = 2a » (${rf})`)
  const foyer = await pixel(page, PX(Math.sqrt(7), 0), 6)
  verifier(foyer[0] > foyer[2] && foyer[3] > 100, `Foyer F dessiné (orange) en (√7 ; 0) (${foyer})`)
  await capturer('P2-2-conique-commentee')
  // Le point M glisse sur la courbe : MF et MF′ changent, la somme reste 8.
  // Panneau replié (il couvrirait M), comme le professeur au tableau.
  await page.locator('.blanc-traceur').first().click()
  await page.waitForTimeout(200)
  const m = page.locator('.poignee-m').first()
  verifier((await m.count()) === 1, 'Poignée du point M')
  const b = await m.boundingBox()
  verifier(b && b.width >= 44, `Poignée de M ≥ 44 px réels (${b && Math.round(b.width)})`)
  const [cx, cy] = [b.x + b.width / 2, b.y + b.height / 2]
  const [vx, vy] = await ecran(page, PX(-3, -2.5))
  await page.mouse.move(cx, cy)
  await page.mouse.down()
  for (let i = 1; i <= 10; i++) await page.mouse.move(cx + ((vx - cx) * i) / 10, cy + ((vy - cy) * i) / 10)
  await page.mouse.up()
  await page.waitForTimeout(250)
  const rf2 = (await dataTex('.traceur-calque--equations [data-tex]')).find((t) => t.includes('2a')) ?? ''
  verifier(rf2 !== rf && rf2.includes("MF + MF' = 8 = 2a"), `M glissé : MF, MF′ changent, la somme reste 8 (${rf2})`)
  await page.keyboard.press('Control+z')
  await page.waitForTimeout(250)
  const rf3 = (await dataTex('.traceur-calque--equations [data-tex]')).find((t) => t.includes('2a')) ?? ''
  verifier(rf3 === rf, `Ctrl+Z : M revient (${rf3})`)
  await page.keyboard.press('Control+z')
  await page.waitForTimeout(250)
  await ouvrirTraceur()
  verifier((await page.locator('.conique-case[data-commentaire="excentricite"] input:checked').count()) === 0, 'Ctrl+Z : le dernier commentaire coché est décoché')
  await page.locator('.conique-case[data-commentaire="excentricite"] input').check()

  // Hyperbole : asymptotes.
  await tracer('x^2/9-y^2/16=1')
  await page.locator('.conique-case[data-commentaire="asymptotes"] input').check()
  await page.waitForTimeout(150)
  const asy = await dataTex('.traceur-calque--equations [data-tex]')
  verifier(asy.includes('a_1 \\equiv y = \\frac{4}{3}x') && asy.includes('a_2 \\equiv y = -\\frac{4}{3}x'), 'Hyperbole : asymptotes y = ±4/3 x exactes')
  await capturer('P2-2b-hyperbole-asymptotes')

  // ---------- régions ----------
  await nouvellePageRepere()
  await page.locator('.traceur-saisie').first().fill('x^2+y^2<=9')
  await page.waitForTimeout(120)
  verifier((await page.locator('.traceur-genre').textContent())?.includes('région'), 'Case unique : « inéquation : région »')
  await page.getByRole('button', { name: 'Tracer' }).click()
  await page.waitForTimeout(300)
  await tracer('y > x^2')
  verifier((await page.locator('li[data-sorte="region"]').count()) === 2, 'Deux inéquations listées')
  verifier((await page.locator('li[data-sorte="region"] .traceur-pastille--tirets').count()) === 1, 'y > x² : pastille en pointillé (inégalité stricte)')
  verifier((await page.getByRole('radio', { name: 'les deux (et)' }).getAttribute('aria-checked')) === 'true', 'Système : « les deux (et) » d’office')
  verifier(await page.getByLabel('Montrer aussi l’exclu').isChecked(), '« Montrer aussi l’exclu » coché d’office')
  verifier((await page.locator('.traceur-mot-region--garde').count()) === 1 && (await page.locator('.traceur-mot-region--exclu').count()) === 1, 'Mots « gardé » et « exclu » écrits sur le repère')
  const garde = await pixel(page, PX(0, 1.5), 14)
  const exclu = await pixel(page, PX(0, -2), 14)
  verifier(garde[1] > garde[0] && garde[3] > 20, `(0 ; 1,5) gardé : vert bleuté (${garde})`)
  verifier(exclu[0] > exclu[1] && exclu[3] > 15, `(0 ; −2) exclu : vermillon (${exclu})`)
  // Bord strict en pointillé : quelques trous le long de la parabole.
  const bord = await page.evaluate(() => {
    const c = document.querySelector('.projection-annotations--courbes')
    const k = c.width / 1280
    const x = c.getContext('2d')
    let vides = 0
    let pleins = 0
    for (let i = 0; i < 60; i++) {
      const u = 1.2 + i * 0.012
      const px = 640 + 40 * u
      const py = 360 - 40 * u * u
      const d = x.getImageData(Math.round(px * k), Math.round(py * k), 1, 1).data
      if (d[3] >= 250) pleins++
      else vides++
    }
    return { vides, pleins }
  })
  verifier(bord.vides > 5 && bord.pleins > 5, `Bord de y > x² en pointillé (${JSON.stringify(bord)})`)
  await capturer('P2-3-regions-et')
  await page.getByRole('radio', { name: 'l’une ou l’autre (ou)' }).click()
  await page.waitForTimeout(300)
  const ou = await pixel(page, PX(0, -2), 14)
  verifier(ou[1] > ou[0], `« l’une ou l’autre (ou) » : (0 ; −2) devient gardé (${ou})`)
  await page.getByLabel('Montrer aussi l’exclu').uncheck()
  await page.waitForTimeout(300)
  const loin = await pixel(page, PX(12, -6), 14)
  verifier(loin[3] === 0 && (await page.locator('.traceur-mot-region--exclu').count()) === 0, `Exclu caché : rien colorié hors des régions (${loin}), mot « exclu » retiré`)
  await capturer('P2-3b-regions-ou')
  await page.getByLabel('Montrer aussi l’exclu').check()
  await page.getByRole('radio', { name: 'les deux (et)' }).click()

  // ---------- courbe paramétrée ----------
  await nouvellePageRepere()
  await page.locator('.traceur-saisie').first().fill('(3cos t ; 2sin t)')
  await page.waitForTimeout(120)
  verifier((await page.locator('.traceur-genre').textContent())?.includes('courbe paramétrée'), 'Case unique : « courbe paramétrée »')
  await page.getByRole('button', { name: 'Tracer' }).click()
  await page.waitForTimeout(300)
  const champs = page.locator('.parametree .traceur-saisie')
  verifier((await champs.nth(0).inputValue()) === '3cos t' && (await champs.nth(1).inputValue()) === '2sin t', 'Deux cases x(t), y(t) remplies')
  verifier((await champs.nth(2).inputValue()) === '0' && (await champs.nth(3).inputValue()) === '2π', 't de 0 à 2π')
  verifier(await page.getByLabel(/Point/).first().isChecked(), '« Point M(t) et sa trace » coché')
  verifier(!(await page.locator('.parametree .traceur-case').nth(1).locator('input').isChecked()) && !(await page.locator('.parametree .traceur-case').nth(1).locator('input').isDisabled()), '« Équation cartésienne » décochée d’office (connue : case active)')
  await page.getByLabel('Valeur de t').fill('2.1')
  await page.waitForTimeout(250)
  verifier((await page.locator('.parametree-t').textContent()) === 't = 2,1', `t = 2,1 affiché (${await page.locator('.parametree-t').textContent()})`)
  const lab = await dataTex('.traceur-calque--equations [data-tex]')
  verifier(lab.includes('t = 2{,}1') && lab.includes('M'), 'Sur le repère : M et « t = 2,1 »')
  verifier(lab.some((t) => t.startsWith('M(t) = \\left(')), 'Boîte « M(t) = (3 cos t ; 2 sin t) »')
  const fait = await pixel(page, PX(0, 2), 6)
  const pasFait = await pixel(page, PX(0, -2), 6)
  verifier(fait[3] > 60 && pasFait[3] === 0, `Trace de t = 0 à 2,1 seulement : (0 ; 2) tracé, (0 ; −2) pas encore (${fait} / ${pasFait})`)
  await page.locator('.parametree .traceur-case').nth(1).locator('input').check()
  await page.waitForTimeout(200)
  verifier((await dataTex('.traceur-calque--equations [data-tex]')).includes('\\frac{x^2}{9} + \\frac{y^2}{4} = 1'), 'Équation cartésienne sur demande : x²/9 + y²/4 = 1')
  await capturer('P2-4-parametree')
  await page.getByRole('button', { name: /Faire avancer t/ }).click()
  await page.waitForTimeout(700)
  const t1 = await page.locator('.parametree-t').textContent()
  await page.waitForTimeout(700)
  const t2 = await page.locator('.parametree-t').textContent()
  verifier(t1 !== t2, `▶ fait avancer t (${t1} → ${t2})`)
  await capturer('P2-4b-parametree-animation')
  await page.getByRole('button', { name: 'Arrêter t' }).click()
  // Bornes : « pi » accepté, mauvais ordre refusé (saisie gardée).
  await champs.nth(3).fill('pi')
  await champs.nth(3).press('Enter')
  await page.waitForTimeout(200)
  verifier((await page.getByLabel('Valeur de t').getAttribute('max'))?.startsWith('3.14'), 't de 0 à π (« pi » accepté)')
  await champs.nth(3).fill('-1')
  await champs.nth(3).press('Enter')
  await page.waitForTimeout(150)
  verifier((await page.locator('.parametree .traceur-erreur').count()) === 1 && (await champs.nth(3).inputValue()) === '-1', 'Bornes dans le mauvais ordre : message, saisie gardée')
  await champs.nth(3).fill('2π')
  await champs.nth(3).press('Enter')
  // Équation cartésienne inconnue : rien d'inventé.
  await tracer('(t ; e^t)')
  verifier(await page.locator('.parametree .traceur-case').nth(1).locator('input').isDisabled(), '(t ; eᵗ) : équation cartésienne pas connue → case grisée')
  verifier((await page.locator('.parametree .traceur-case').nth(1).textContent())?.includes('pas connue ici'), 'Raison : « pas connue ici »')
  verifier(await dansFenetre(page, '.projection-palette--traceur'), 'Panneau du traceur dans la fenêtre')

  // ---------- conservation, rechargement ----------
  await page.waitForTimeout(900)
  const conserve = await lireConserve(page, CLE)
  const courbes = conserve.pages.flatMap(([, l]) => l).filter((e) => e.genre === 'courbe')
  const sortes = courbes.map((c) => c.sorte ?? 'fonction').join(',')
  verifier(courbes.filter((c) => c.sorte === 'equation').length === 6 && courbes.filter((c) => c.sorte === 'region').length === 2 && courbes.filter((c) => c.sorte === 'parametree').length === 2, `Conservation : 6 équations, 2 régions, 2 paramétrées (${sortes})`)
  const ell = courbes.find((c) => c.commentaires?.sommets)
  verifier(ell && ell.commentaires.foyers && ell.commentaires.directrices, 'Conservation : commentaires cochés gardés')
  await page.reload({ waitUntil: 'domcontentloaded' })
  await page.waitForSelector('.projection-scene-diapo .diapo', { timeout: 40000 })
  await page.waitForTimeout(800)
  await page.keyboard.press('b')
  await page.waitForTimeout(700)
  verifier((await page.locator('.traceur-calque--equations [data-tex^="M(t)"]').count()) >= 1, 'Rechargement : la page de la courbe paramétrée revient (M(t))')
  await page.getByRole('button', { name: 'Page blanche précédente' }).click()
  await page.waitForTimeout(400)
  verifier((await page.locator('.traceur-mot-region').count()) === 2, 'Rechargement : régions et mots revenus')
  await page.getByRole('button', { name: 'Page blanche précédente' }).click()
  await page.waitForTimeout(400)
  verifier((await dataTex('.traceur-calque--equations [data-tex]')).some((t) => t.includes('2a')), 'Rechargement : conique commentée revenue')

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
    verifier(Number(n) >= 5, `PDF annoté : ${n} pages (pages blanches comprises), rendues en PNG pour relecture`)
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

// ---------- deux écrans ----------
{
  const { ctx: c2, page: prof, erreurs: e2 } = await contexte(browser, { largeur: 1280, hauteur: 800 })
  const URL = `${CHAPITRE}`
  try {
    await prof.goto(`${BASE}${URL}&role=prof`, { waitUntil: 'domcontentloaded' })
    await prof.waitForSelector('.prof-scene .diapo', { timeout: 40000 })
    const classe = await c2.newPage()
    await classe.setViewportSize({ width: 1280, height: 720 })
    await classe.goto(`${BASE}${URL}&role=diapos`, { waitUntil: 'domcontentloaded' })
    await classe.waitForSelector('.projection-scene-diapo .diapo', { timeout: 40000 })
    await classe.getByRole('button', { name: 'Continuer sans' }).click()
    await prof.waitForTimeout(800)
    await prof.keyboard.press('b')
    await prof.waitForTimeout(400)
    await prof.locator('.prof-scene-zone .blanc-fond').click()
    await prof.getByRole('menuitemradio', { name: /^Repère \(traceur\)/ }).click()
    await prof.waitForTimeout(300)
    await tracer('x^2+y^2<=9', prof)
    await tracer('x^2/16+y^2/9=1', prof)
    await prof.locator('.conique-case[data-commentaire="sommets"] input').check()
    await prof.waitForTimeout(900)
    verifier((await classe.locator('.traceur-mot-region--garde').count()) === 1, 'Deux écrans : région et mot « gardé » reçus au tableau')
    verifier((await classe.locator('.traceur-calque--equations [data-tex="B\'"]').count()) === 1, 'Deux écrans : sommets de l’ellipse reçus au tableau')
    verifier((await classe.locator('.conique, .projection-palette--traceur').count()) === 0, 'Deux écrans : le panneau reste chez le professeur')
    const cl = await pixel(classe, PX(0, 1), 10, '.projection-scene')
    verifier(cl[1] > cl[0] && cl[3] > 20, `Deux écrans : gardé vert au tableau (${cl})`)
    await prof.getByLabel('Montrer aussi l’exclu').uncheck()
    await prof.waitForTimeout(900)
    verifier((await classe.locator('.traceur-mot-region--exclu').count()) === 0, 'Deux écrans : « Montrer aussi l’exclu » décoché suivi au tableau')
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
