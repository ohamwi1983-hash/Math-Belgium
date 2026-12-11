/*
 * Vérification Playwright de la maquette B du 11/12/2026 (« Réduire » le traceur comme une application Windows) : panneau du
 * traceur (2D et 3D) dans une FENÊTRE (barre de titre foncée, pastille, titre, « — », « × ») ; « — » → bouton f(x) / 3D dans la
 * barre d'outils du bas avec un trait orange + bande des curseurs collée au-dessus de la barre (groupée par courbe) ; ▶ depuis la
 * bande ; rouvrir (même onglet, même saisie, même défilement) ; clavier (« — » ↔ bouton de la barre du bas) ; f(x) du haut ;
 * × de la bande ; barre du bas masquée ; deux écrans ; 1 280 × 720, 1 024 × 768, 870 × 400, 390 × 844, thème sombre,
 * `prefers-reduced-motion` ; 0 erreur console. Captures en dsf 2. NON importé par l'application.
 * Usage : PORT_VERIF=<port> node scripts/verif-projection/verif-reduire-barre.mjs <build> <dossier des captures>
 */
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { BASE, capture, compteur, contexte, dansFenetre, navigateur, pluspetiteCible, projeter, serveur } from './commun.mjs'

const [, , BUILD, CAPTURES = 'captures-reduire-barre'] = process.argv
if (!BUILD) {
  console.error('Usage : node scripts/verif-projection/verif-reduire-barre.mjs <build> <captures>')
  process.exit(1)
}
await mkdir(CAPTURES, { recursive: true })
const { verifier, bilan } = compteur()
const srv = await serveur(BUILD)
const browser = await navigateur()
const CH2D = '/4e/fonction-second-degre/projeter?etapes=etudier'
const CH3D = '/6e-6h/coniques/projeter?etapes=excentricite'
const ORANGE = 'rgb(182, 92, 31)'
const FONCE = 'rgb(27, 39, 51)'
const toutesErreurs = []

async function reveiller(p) {
  await p.mouse.move(300, 200)
  await p.mouse.move(320, 210)
  await p.waitForTimeout(200)
}
async function pageRepere(p, zone = '') {
  await p.keyboard.press('b')
  await p.waitForTimeout(600)
  await reveiller(p)
  await p.locator(`${zone} .blanc-fond`).first().click()
  await p.getByRole('menuitemradio', { name: /^Repère \(traceur\)/ }).click()
  await p.waitForTimeout(300)
}
async function ouvrir2D(p) {
  if ((await p.locator('.fenetre-traceur:not(.reduite)').count()) === 0) {
    await reveiller(p)
    await p.locator('.blanc-traceur').first().click()
    await p.waitForTimeout(300)
  }
}
async function tracer(p, s) {
  await ouvrir2D(p)
  await p.locator('.traceur-onglet', { hasText: 'Courbes' }).click()
  await p.locator('.traceur-bloc--saisie .traceur-saisie').first().fill(s)
  await p.getByRole('button', { name: 'Tracer' }).click()
  await p.waitForTimeout(350)
}
/** Rectangle (px réels) d'un élément, ou null. */
const rect = (p, sel) =>
  p.evaluate((sel) => {
    const e = document.querySelector(sel)
    if (!e) return null
    const r = e.getBoundingClientRect()
    return { x: r.left, y: r.top, l: r.width, h: r.height, d: r.right, b: r.bottom, sh: e.scrollHeight, ch: e.clientHeight }
  }, sel)
const disjoints = (a, b) => !a || !b || a.x + a.l <= b.x || b.x + b.l <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y
const boites = (p) => p.locator('.traceur-calque--enrichi .traceur-boite').evaluateAll((els) => els.map((e) => e.getAttribute('data-tex') ?? ''))
const focusSur = (p, classe) => p.evaluate((c) => !!document.activeElement?.classList.contains(c), classe)
/** Bouton de la barre du bas : trait orange dessous, visible dans la partie qui défile. */
async function verifierTache(p, nom, zone = '.projection-barre') {
  const t = p.locator(`${zone} .tache-traceur`)
  verifier((await t.count()) === 1, `${nom} : bouton du traceur réduit dans la barre ${zone === '.projection-barre' ? 'du bas' : 'd’outils du professeur'}`)
  if ((await t.count()) !== 1) return
  const trait = await t.evaluate((e) => getComputedStyle(e, '::after').backgroundColor)
  verifier(trait === ORANGE, `${nom} : trait orange sous le bouton (${trait})`)
  verifier((await t.getAttribute('aria-expanded')) === 'false' && /réduit : rouvrir$/.test((await t.getAttribute('aria-label')) ?? ''), `${nom} : libellé « … réduit : rouvrir », aria-expanded="false"`)
  const visible = await t.evaluate((e) => {
    const r = e.getBoundingClientRect()
    const d = e.closest('.projection-barre-defile')?.getBoundingClientRect() ?? { left: 0, right: innerWidth }
    return r.width > 0 && r.left >= d.left - 1 && r.right <= d.right + 1 && r.right <= innerWidth + 1
  })
  verifier(visible, `${nom} : bouton visible (pas caché dans la partie qui défile)`)
}
/** Fenêtre : barre de titre foncée, titre, « — » et « × », cibles ≥ 44 px, dans la fenêtre. */
async function verifierFenetre(p, nom, titre) {
  verifier((await p.locator('.fenetre-traceur:not(.reduite) .fenetre-titre').count()) === 1, `${nom} : barre de titre de la fenêtre`)
  const fond = await p.locator('.fenetre-titre').first().evaluate((e) => getComputedStyle(e).backgroundColor)
  verifier(fond === FONCE, `${nom} : barre de titre foncée (${fond})`)
  verifier(((await p.locator('.fenetre-nom').first().textContent()) ?? '') === titre, `${nom} : titre « ${titre} »`)
  verifier((await p.getByRole('button', { name: /^Réduire le traceur/ }).count()) === 1 && (await p.getByRole('button', { name: /^Fermer le traceur/ }).count()) === 1, `${nom} : « — » et « × »`)
  const cible = await pluspetiteCible(p, '.fenetre-titre button')
  verifier(cible >= 44, `${nom} : « — » et « × » ≥ 44 px (${cible})`)
  verifier(await dansFenetre(p, '.fenetre-traceur'), `${nom} : la fenêtre ne déborde pas`)
  const r = await rect(p, '.fenetre-titre')
  verifier(r && r.h <= 52, `${nom} : barre de titre compacte (${Math.round(r?.h ?? 0)} px)`)
}
/** Bande des curseurs : fond, filet, étiquette, au-dessus de la barre du bas, sur toute la largeur. */
async function verifierBande(p, nom, { etiquette = 'Curseurs', pleine = true } = {}) {
  const b = await rect(p, '.traceur-bande')
  verifier(!!b, `${nom} : bande des curseurs`)
  if (!b) return
  const style = await p.locator('.traceur-bande').evaluate((e) => {
    const s = getComputedStyle(e)
    return { fond: s.backgroundColor, filet: s.borderTopColor, epaisseur: s.borderTopWidth }
  })
  verifier(style.fond === 'rgb(238, 241, 244)' && style.filet === FONCE && parseFloat(style.epaisseur) >= 1, `${nom} : fond #eef1f4, filet foncé en haut (${style.fond}, ${style.filet})`)
  verifier(((await p.locator('.bande-etiquette').textContent()) ?? '') === etiquette, `${nom} : étiquette « ${etiquette} »`)
  const barre = await rect(p, '.projection-barre')
  if (barre) verifier(b.b <= barre.y + 1, `${nom} : bande collée au-dessus de la barre du bas (${Math.round(b.b)} ≤ ${Math.round(barre.y)})`)
  if (pleine) verifier(b.x <= 1 && b.d >= (await p.evaluate(() => innerWidth)) - 1, `${nom} : bande sur toute la largeur`)
  verifier(await dansFenetre(p, '.traceur-bande'), `${nom} : bande dans la fenêtre`)
  const cible = await pluspetiteCible(p, '.traceur-bande button, .traceur-bande .param-curseur')
  verifier(cible >= 44, `${nom} : cibles de la bande ≥ 44 px (${cible})`)
  verifier(b.sh <= b.ch + 1 && b.h <= 66, `${nom} : une seule rangée, entière (${Math.round(b.h)} px)`)
  const c = await p.locator('.bande-contenu').evaluate((e) => ({ sw: e.scrollWidth, cw: e.clientWidth, droite: e.classList.contains('cache-droite') }))
  verifier(c.sw <= c.cw + 1 || c.droite, `${nom} : curseurs qui dépassent → défilement horizontal, fondu à droite (${c.sw} / ${c.cw})`)
}

// ---------- 2D, 1 280 × 720 : le parcours complet ----------
{
  const { ctx, page, erreurs } = await contexte(browser, { largeur: 1280, hauteur: 720, dsf: 2 })
  try {
    await projeter(page, CH2D)
    await pageRepere(page)
    await tracer(page, 'a x^2 + b x + c')
    await tracer(page, 'b x + c')
    await verifierFenetre(page, '2D', 'Traceur de fonctions')
    verifier((await page.locator('.traceur-reduire').count()) === 0 && (await page.getByRole('tab').count()) === 9, '2D : neuf onglets, plus de case « Réduire »')
    // Grille des onglets sans trou : trois rangées de trois ; disposition compacte (deux colonnes) : « Stat » seul prend les deux.
    const grille = await page.evaluate(() => {
      const t = [...document.querySelectorAll('.traceur-onglet')].map((e) => e.getBoundingClientRect())
      const compacte = !!document.querySelector('.projection-palette--traceur.compacte')
      return { compacte, rangs: new Set(t.map((r) => Math.round(r.top))).size, large: t[8].width > t[0].width * 1.6, gauche: Math.abs(t[8].left - t[0].left) < 2 }
    })
    verifier(grille.compacte ? grille.rangs === 5 && grille.large && grille.gauche : grille.rangs === 3, `2D : grille des onglets sans trou (${JSON.stringify(grille)})`)
    // Un brouillon dans la case et un défilement : retrouvés à la réouverture.
    const champ = page.locator('.traceur-bloc--saisie .traceur-saisie').first()
    await champ.fill('x^3 - 2')
    await page.locator('.projection-palette--traceur').evaluate((e) => (e.scrollTop = 40))
    const defile0 = await page.locator('.projection-palette--traceur').evaluate((e) => e.scrollTop)
    await capture(page, CAPTURES, '01-2d-ouvert')

    // « — » à la souris : animation (≈ 200 ms), puis bouton de la barre du bas et bande.
    await page.locator('.fenetre-reduire').click()
    const anime = await page.locator('.fenetre-traceur').evaluate((e) => e.getAnimations().length)
    verifier(anime > 0, `2D : la fenêtre rétrécit vers la barre du bas (animation : ${anime})`)
    await page.waitForTimeout(450)
    verifier((await page.locator('.fenetre-traceur.reduite').count()) === 1 && (await page.locator('.fenetre-traceur').evaluate((e) => getComputedStyle(e).visibility)) === 'hidden', '2D : la fenêtre disparaît (gardée, cachée)')
    await verifierTache(page, '2D')
    verifier(await focusSur(page, 'tache-traceur'), '2D : « — » met le focus sur le bouton de la barre du bas')
    await verifierBande(page, '2D')
    const groupes = await page.locator('.traceur-bande .reduit-courbe').evaluateAll((els) => els.map((e) => ({ nom: e.dataset.courbe, couleur: getComputedStyle(e.querySelector('.reduit-nom')).color, filet: getComputedStyle(e).borderLeftWidth })))
    verifier(groupes.map((g) => g.nom).join(',') === 'f,g' && groupes[0].couleur === 'rgb(29, 82, 168)', `2D : curseurs groupés par courbe, nom dans sa couleur (${JSON.stringify(groupes)})`)
    verifier(parseFloat(groupes[1]?.filet ?? '0') > 0, '2D : filet entre deux courbes')
    verifier((await page.locator('.traceur-bande .reduit-param').count()) === 5, '2D : a, b, c de f ; b, c de g')
    const etiquettes = await page.locator('.traceur-calque--enrichi .traceur-boite').evaluateAll((els) => els.map((e) => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, l: r.width, h: r.height } }))
    const bande = await rect(page, '.traceur-bande')
    verifier(etiquettes.length > 0 && etiquettes.every((b) => disjoints(b, bande)), '2D : les boîtes « a = … : f(x) = … » passent au-dessus de la bande')
    verifier(disjoints(await rect(page, '.projection-blanc-barre'), bande), '2D : bande pas sur la petite barre')
    // ▶ depuis la bande.
    await page.getByRole('button', { name: /^Animer a .*\(courbe f\)/ }).click()
    await page.waitForTimeout(700)
    const t1 = (await boites(page)).join('|')
    await page.waitForTimeout(700)
    verifier(t1 !== (await boites(page)).join('|'), '2D : ▶ de la bande anime a (étiquette du repère qui change)')
    await capture(page, CAPTURES, '02-2d-reduit-curseurs')
    await page.getByRole('button', { name: /^Arrêter l’animation de a/ }).click()
    await page.waitForTimeout(200)
    // Barre du bas masquée (inactivité) : la bande descend avec elle, reste visible.
    await page.evaluate(() => document.activeElement?.blur())
    await page.waitForTimeout(3600)
    const masquee = await page.locator('.projection-barre').evaluate((e) => e.classList.contains('masquee'))
    const bandeBas = await rect(page, '.traceur-bande')
    const hauteur = await page.evaluate(() => innerHeight)
    verifier(masquee && Math.abs(bandeBas.b - hauteur) <= 2, `2D : barre du bas masquée → la bande descend au bord (${Math.round(bandeBas.b)} / ${hauteur})`)
    await reveiller(page)
    await page.waitForTimeout(400)
    // Rouvrir depuis la barre du bas (souris) : même onglet, même saisie, même défilement ; jamais deux traceurs.
    await page.getByRole('button', { name: 'Traceur réduit : rouvrir' }).click()
    const anime2 = await page.locator('.fenetre-traceur').evaluate((e) => e.getAnimations().length)
    await page.waitForTimeout(400)
    verifier(anime2 > 0, '2D : la fenêtre ressort du bouton (animation inverse)')
    verifier((await page.locator('.fenetre-traceur:not(.reduite)').count()) === 1 && (await page.locator('.tache-traceur, .traceur-bande').count()) === 0, '2D : rouverte, bouton et bande partis')
    verifier((await champ.inputValue()) === 'x^3 - 2', `2D : même saisie (« ${await champ.inputValue()} »)`)
    const defile1 = await page.locator('.projection-palette--traceur').evaluate((e) => e.scrollTop)
    verifier(defile1 === defile0, `2D : même défilement (${defile0} → ${defile1})`)
    verifier(await focusSur(page, 'fenetre-reduire'), '2D : le focus revient sur « — »')
    await champ.fill('')
    // Même onglet : Points, réduire, rouvrir.
    await page.locator('.traceur-onglet', { hasText: 'Points' }).click()
    await page.locator('.fenetre-reduire').click()
    await page.waitForTimeout(350)
    await page.getByRole('button', { name: 'Traceur réduit : rouvrir' }).click()
    await page.waitForTimeout(350)
    verifier(((await page.locator('.traceur-onglet[aria-selected="true"]').textContent()) ?? '') === 'Points', '2D : même onglet (Points)')
    await page.locator('.traceur-onglet', { hasText: 'Courbes' }).click()
    // Clavier : « — » (Entrée) → bouton de la barre du bas (Entrée) → « — ».
    await page.locator('.fenetre-reduire').focus()
    await page.keyboard.press('Enter')
    await page.waitForTimeout(350)
    verifier(await focusSur(page, 'tache-traceur'), '2D clavier : Entrée sur « — » → focus sur le bouton de la barre du bas')
    await page.keyboard.press('Enter')
    await page.waitForTimeout(350)
    verifier((await page.locator('.fenetre-traceur:not(.reduite)').count()) === 1 && (await focusSur(page, 'fenetre-reduire')), '2D clavier : Entrée sur le bouton → fenêtre rouverte, focus sur « — »')
    // f(x) du haut pendant la réduction : rouvre (un seul traceur).
    await page.locator('.fenetre-reduire').click()
    await page.waitForTimeout(350)
    const fx = page.locator('.blanc-traceur')
    verifier((await fx.getAttribute('aria-expanded')) === 'false', 'f(x) du haut : aria-expanded="false" pendant la réduction')
    await reveiller(page)
    await fx.click()
    await page.waitForTimeout(350)
    verifier((await page.locator('.fenetre-traceur').count()) === 1 && (await page.locator('.fenetre-traceur:not(.reduite)').count()) === 1 && (await page.locator('.tache-traceur').count()) === 0, 'f(x) du haut : la fenêtre réduite revient (jamais deux traceurs)')
    // × de la bande : seule la bande se masque, le bouton de la barre du bas reste.
    await page.locator('.fenetre-reduire').click()
    await page.waitForTimeout(350)
    await page.getByRole('button', { name: 'Masquer la bande des curseurs' }).click()
    await page.waitForTimeout(200)
    verifier((await page.locator('.traceur-bande').count()) === 0 && (await page.locator('.tache-traceur').count()) === 1, '× de la bande : bande masquée, bouton gardé')
    verifier(await focusSur(page, 'tache-traceur'), '× de la bande : le focus passe au bouton de la barre du bas')
    await page.getByRole('button', { name: 'Traceur réduit : rouvrir' }).click()
    await page.waitForTimeout(350)
    await page.locator('.fenetre-reduire').click()
    await page.waitForTimeout(350)
    verifier((await page.locator('.traceur-bande').count()) === 1, 'Réduire de nouveau : la bande revient')
    // Stylo pris : la pastille du dessin passe au-dessus de la bande.
    await page.keyboard.press('s')
    await page.waitForTimeout(300)
    verifier(disjoints(await rect(page, '.projection-pastille'), await rect(page, '.traceur-bande')), 'Pastille du dessin : au-dessus de la bande')
    await page.keyboard.press('s')
    // × de la fenêtre : fermé.
    await page.getByRole('button', { name: 'Traceur réduit : rouvrir' }).click()
    await page.waitForTimeout(350)
    await page.getByRole('button', { name: /^Fermer le traceur/ }).click()
    await page.waitForTimeout(300)
    verifier((await page.locator('.fenetre-traceur, .tache-traceur, .traceur-bande').count()) === 0, '× de la fenêtre : traceur fermé')
  } catch (e) {
    console.error(e)
    verifier(false, `Exception 2D : ${e.message}`)
    await page.screenshot({ path: join(CAPTURES, 'erreur-2d.png') }).catch(() => {})
  }
  toutesErreurs.push(...erreurs)
  await ctx.close()
}

// ---------- 2D sans paramètre : bouton seul, pas de bande ----------
{
  const { ctx, page, erreurs } = await contexte(browser, { largeur: 1280, hauteur: 720, dsf: 2 })
  try {
    await projeter(page, CH2D)
    await pageRepere(page)
    await tracer(page, 'x^2 - 3')
    await ouvrir2D(page)
    await page.locator('.fenetre-reduire').click()
    await page.waitForTimeout(450)
    verifier((await page.locator('.traceur-bande').count()) === 0, 'Sans paramètre : pas de bande')
    await verifierTache(page, 'Sans paramètre')
    await capture(page, CAPTURES, '03-2d-reduit-sans-parametre')
  } catch (e) {
    console.error(e)
    verifier(false, `Exception sans paramètre : ${e.message}`)
  }
  toutesErreurs.push(...erreurs)
  await ctx.close()
}

// ---------- 3D ----------
{
  const { ctx, page, erreurs } = await contexte(browser, { largeur: 1280, hauteur: 720, dsf: 2 })
  try {
    await projeter(page, CH3D)
    await page.keyboard.press('b')
    await page.waitForTimeout(600)
    await reveiller(page)
    await page.locator('.blanc-fond').first().click()
    await page.getByRole('menuitemradio', { name: /^Espace \(3D\)/ }).click()
    await page.waitForTimeout(500)
    if ((await page.locator('.projection-palette--espace').count()) === 0) await page.locator('.blanc-3d').click()
    await page.locator('.espace-champ').first().fill('z = a x² − y²')
    await page.locator('.espace-saisie').first().getByRole('button', { name: 'Placer' }).click()
    await page.waitForTimeout(500)
    await verifierFenetre(page, '3D', 'Traceur 3D')
    verifier(((await page.locator('.fenetre-pastille').textContent()) ?? '') === '3D', '3D : pastille « 3D »')
    verifier((await page.locator('.espace-reduire').count()) === 0, '3D : plus de bouton « Réduire » sous les onglets')
    const ongletAvant = (await page.locator('.espace-onglet[aria-selected="true"]').textContent()) ?? ''
    await capture(page, CAPTURES, '04-3d-ouvert')
    await page.locator('.fenetre-reduire').click()
    await page.waitForTimeout(450)
    await verifierTache(page, '3D')
    verifier((await page.locator('.tache-traceur--3d').textContent()) === '3D', '3D : bouton « 3D » dans la barre du bas')
    await verifierBande(page, '3D', { etiquette: 'Objets et curseurs' })
    verifier((await page.locator('.traceur-bande .espace-reduit-objet').count()) === 1 && (await page.locator('.traceur-bande').getByRole('slider', { name: /Valeur de a/ }).count()) === 1, '3D : objets (œil) et curseur a dans la bande')
    const empreinte = () => page.locator('.espace-svg polygon[data-role^="surface-"]').evaluateAll((els) => els.slice(0, 20).map((e) => e.getAttribute('points')).join('|'))
    await page.locator('.traceur-bande').getByRole('button', { name: /^Animer a de/ }).click()
    await page.waitForTimeout(500)
    const e1 = await empreinte()
    await page.waitForTimeout(500)
    verifier((await empreinte()) !== e1, '3D : ▶ de la bande anime la surface')
    await capture(page, CAPTURES, '05-3d-reduit')
    await page.locator('.traceur-bande').getByRole('button', { name: /^Arrêter l’animation de a/ }).click()
    // Œil depuis la bande.
    await page.locator('.traceur-bande .espace-oeil').first().click()
    await page.waitForTimeout(300)
    verifier((await page.locator('.espace-svg polygon[data-role^="surface-S1"]').count()) === 0, '3D : l’œil de la bande cache la surface')
    await page.locator('.traceur-bande .espace-oeil').first().click()
    // f(x)… « 3D » du haut : rouvre.
    verifier((await page.locator('.blanc-3d').getAttribute('aria-expanded')) === 'false', '3D : bouton 3D du haut aria-expanded="false" pendant la réduction')
    await page.getByRole('button', { name: 'Traceur 3D réduit : rouvrir' }).click()
    await page.waitForTimeout(400)
    verifier((await page.locator('.fenetre-traceur:not(.reduite) .projection-palette--espace').count()) === 1 && (await focusSur(page, 'fenetre-reduire')), '3D : rouverte depuis la barre du bas, focus sur « — »')
    verifier(((await page.locator('.espace-onglet[aria-selected="true"]').textContent()) ?? '') === ongletAvant, `3D : même onglet (${ongletAvant})`)
  } catch (e) {
    console.error(e)
    verifier(false, `Exception 3D : ${e.message}`)
    await page.screenshot({ path: join(CAPTURES, 'erreur-3d.png') }).catch(() => {})
  }
  toutesErreurs.push(...erreurs)
  await ctx.close()
}

// ---------- autres tailles, thème sombre, mouvement réduit ----------
for (const [l, h, sombre, toucher, nomCapture] of [
  [1024, 768, false, false, null],
  [870, 400, false, true, '06-870x400'],
  [390, 844, false, true, '07-telephone'],
  [1280, 720, true, false, '08-sombre'],
]) {
  const nom = `${l}x${h}${sombre ? '-sombre' : ''}`
  const { ctx, page, erreurs } = await contexte(browser, { largeur: l, hauteur: h, sombre, toucher, dsf: 2 })
  try {
    await projeter(page, CH2D)
    await pageRepere(page)
    await tracer(page, 'a x^2 + b x + c')
    await tracer(page, 'b x + c')
    await verifierFenetre(page, nom, 'Traceur de fonctions')
    if (nomCapture) await capture(page, CAPTURES, `${nomCapture}-ouvert`)
    if (toucher) await page.locator('.fenetre-reduire').tap()
    else await page.locator('.fenetre-reduire').click()
    await page.waitForTimeout(500)
    await verifierTache(page, nom)
    await verifierBande(page, nom)
    if (sombre) {
      const fen = await page.locator('.fenetre-traceur').evaluate((e) => getComputedStyle(e).backgroundColor)
      verifier(fen === 'rgb(255, 255, 255)', `${nom} : fenêtre claire (${fen})`)
    }
    // Curseur au doigt / au clavier : la courbe suit.
    const avant = (await boites(page)).join('|')
    await page.getByLabel('Valeur de b (courbe g)').focus()
    await page.keyboard.press('ArrowRight')
    await page.waitForTimeout(300)
    verifier((await boites(page)).join('|') !== avant, `${nom} : curseur de la bande → étiquette du repère changée`)
    if (nomCapture) await capture(page, CAPTURES, `${nomCapture}-reduit`)
    const tache = page.getByRole('button', { name: 'Traceur réduit : rouvrir' })
    // La barre du bas a pu se masquer (3 s sans bouger la souris) : on la réveille, comme la main du professeur.
    await reveiller(page)
    if (toucher) await tache.tap()
    else await tache.click()
    await page.waitForTimeout(400)
    verifier((await page.locator('.fenetre-traceur:not(.reduite)').count()) === 1 && (await dansFenetre(page, '.fenetre-traceur')), `${nom} : rouverte, dans la fenêtre`)
    const pageL = await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)
    verifier(pageL, `${nom} : pas de défilement horizontal de la page`)
  } catch (e) {
    console.error(e)
    verifier(false, `Exception ${nom} : ${e.message}`)
    await page.screenshot({ path: join(CAPTURES, `erreur-${nom}.png`) }).catch(() => {})
  }
  toutesErreurs.push(...erreurs)
  await ctx.close()
}

// ---------- prefers-reduced-motion : aucune animation ----------
{
  const { ctx, page, erreurs } = await contexte(browser, { largeur: 1280, hauteur: 720 })
  try {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await projeter(page, CH2D)
    await pageRepere(page)
    await tracer(page, 'a x + b')
    await page.locator('.fenetre-reduire').click()
    const n = await page.locator('.fenetre-traceur').evaluate((e) => e.getAnimations().length)
    verifier(n === 0, `Mouvement réduit : aucune animation à la réduction (${n})`)
    const transition = await page.locator('.traceur-bande').evaluate((e) => getComputedStyle(e).transitionDuration)
    verifier(/^0s/.test(transition), `Mouvement réduit : la bande ne glisse pas (${transition})`)
    await page.getByRole('button', { name: 'Traceur réduit : rouvrir' }).click()
    const n2 = await page.locator('.fenetre-traceur').evaluate((e) => e.getAnimations().length)
    verifier(n2 === 0 && (await page.locator('.fenetre-traceur:not(.reduite)').count()) === 1, `Mouvement réduit : rouverte sans animation (${n2})`)
  } catch (e) {
    console.error(e)
    verifier(false, `Exception mouvement réduit : ${e.message}`)
  }
  toutesErreurs.push(...erreurs)
  await ctx.close()
}

// ---------- deux écrans ----------
{
  const { ctx, page: prof, erreurs } = await contexte(browser, { largeur: 1280, hauteur: 720, dsf: 2 })
  try {
    await prof.goto(`${BASE}${CH2D}&role=prof`, { waitUntil: 'domcontentloaded' })
    await prof.waitForSelector('.prof-scene .diapo', { timeout: 40000 })
    const classe = await ctx.newPage()
    await classe.setViewportSize({ width: 1280, height: 720 })
    await classe.goto(`${BASE}${CH2D}&role=diapos`, { waitUntil: 'domcontentloaded' })
    await classe.waitForSelector('.projection-scene-diapo .diapo', { timeout: 40000 })
    await classe.getByRole('button', { name: 'Continuer sans' }).click()
    await prof.waitForTimeout(800)
    await prof.getByRole('button', { name: /Écran blanc/ }).first().click()
    await prof.waitForTimeout(400)
    await prof.locator('.prof-scene-zone .blanc-fond').click()
    await prof.getByRole('menuitemradio', { name: /^Repère \(traceur\)/ }).click()
    await prof.waitForTimeout(300)
    await prof.locator('.traceur-saisie').first().fill('a x^2 + b x + c')
    await prof.getByRole('button', { name: 'Tracer' }).click()
    await prof.waitForTimeout(400)
    verifier((await prof.locator('.prof-scene-zone .fenetre-titre').count()) === 1, 'Deux écrans : fenêtre avec sa barre de titre chez le professeur')
    await prof.locator('.fenetre-reduire').click()
    await prof.waitForTimeout(500)
    await verifierTache(prof, 'Deux écrans (professeur)', '.prof-stylo')
    verifier(await focusSur(prof, 'tache-traceur'), 'Deux écrans : focus sur le bouton du traceur réduit')
    await verifierBande(prof, 'Deux écrans (professeur)', { pleine: false })
    const zone = await rect(prof, '.prof-scene-zone')
    const b = await rect(prof, '.traceur-bande')
    verifier(Math.abs(b.b - zone.b) <= 2 && Math.abs(b.x - zone.x) <= 2 && Math.abs(b.d - zone.d) <= 2, 'Deux écrans : bande en bas de la diapo du professeur, sur toute sa largeur')
    verifier((await classe.locator('.traceur-bande, .tache-traceur, .fenetre-traceur').count()) === 0, 'Deux écrans : rien chez la classe (commandes du professeur, réglage local)')
    const avant = (await boites(classe)).join('|')
    await prof.getByRole('slider', { name: 'Valeur de a' }).focus()
    await prof.keyboard.press('ArrowRight')
    await prof.waitForTimeout(600)
    verifier((await boites(classe)).join('|') !== avant, 'Deux écrans : curseur de la bande → courbe changée au tableau')
    await prof.getByRole('button', { name: /^Animer a/ }).click()
    await prof.waitForTimeout(800)
    const c1 = (await boites(classe)).join('|')
    await prof.waitForTimeout(700)
    verifier(c1 !== (await boites(classe)).join('|'), 'Deux écrans : ▶ de la bande → animation au tableau')
    await capture(prof, CAPTURES, '09-deux-ecrans-professeur')
    await capture(classe, CAPTURES, '10-ecran-de-la-classe')
    await prof.getByRole('button', { name: /^Arrêter l’animation de a/ }).click()
    await prof.getByRole('button', { name: 'Traceur réduit : rouvrir' }).click()
    await prof.waitForTimeout(400)
    verifier((await prof.locator('.prof-scene-zone .fenetre-traceur:not(.reduite)').count()) === 1, 'Deux écrans : rouverte chez le professeur')
  } catch (e) {
    console.error(e)
    verifier(false, `Exception deux écrans : ${e.message}`)
    await prof.screenshot({ path: join(CAPTURES, 'erreur-deux-ecrans.png') }).catch(() => {})
  }
  toutesErreurs.push(...erreurs)
  await ctx.close()
}

verifier(toutesErreurs.length === 0, `0 erreur console (${toutesErreurs.slice(0, 5).join(' | ')})`)
await writeFile(join(CAPTURES, 'erreurs-console.txt'), toutesErreurs.join('\n'))
await browser.close()
srv.close()
process.exit(bilan() ? 1 : 0)
