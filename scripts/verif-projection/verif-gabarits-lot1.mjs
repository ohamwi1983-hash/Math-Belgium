/*
 * Vérification Playwright du lot 1 des gabarits de « projection 3 » (11/12/2026) : grille de Horner, triangle annoté,
 * tableau de la loi de X (contrôle Σ P = 1), plan de Gauss (point tapé / glissé), triangle de Pascal, tableau libre —
 * menu en groupes, pose, petit clavier (rangée « maths »), annuler, déplacer / agrandir, rechargement, export PDF +
 * PowerPoint relus, tablette / téléphone (menu), thème sombre, deux écrans. NON importé par l'application.
 * Usage : node scripts/verif-projection/verif-gabarits-lot1.mjs <build> <dossier des captures>
 */
import { execFileSync } from 'node:child_process'
import { mkdir, readdir, stat, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { BASE, capture, compteur, contexte, dansFenetre, lireConserve, navigateur, pluspetiteCible, projeter, serveur } from './commun.mjs'

const [, , BUILD, CAPTURES = 'captures-gabarits-lot1'] = process.argv
if (!BUILD) {
  console.error('Usage : node scripts/verif-projection/verif-gabarits-lot1.mjs <build> <captures>')
  process.exit(1)
}
await mkdir(CAPTURES, { recursive: true })
const { verifier, bilan } = compteur()
const srv = await serveur(BUILD)
const browser = await navigateur()
const CHAPITRE = '/6e-6h/coniques/projeter?etapes=excentricite'
const CLE = '6e-6h/coniques'
const SCENE = '.projection-scene--principale .projection-scene-cadre'
const NOUVEAUX = ['horner', 'triangle', 'loi', 'gauss', 'pascal', 'libre']

/** Outils liés à une page (vue normale : `racine` = '' ; vue du professeur : '.prof-scene'). */
function outils(page, racine = '') {
  const sel = (s) => `${racine} ${s}`.trim()
  const o = {
    async fermerClavier() {
      if ((await page.locator('.gabarit-clavier').count()) > 0) await page.getByRole('button', { name: 'valider' }).click()
      await page.waitForTimeout(80)
    },
    async remplir(id, valeur) {
      await o.fermerClavier()
      await page.locator(sel(`.gabarit-case[data-case="${id}"]`)).first().click()
      await page.waitForTimeout(120)
      const champ = page.locator('.clavier-champ')
      await champ.fill('')
      await champ.type(valeur)
    },
    async deselectionner() {
      for (let i = 0; i < 4 && (await page.locator('.objet-cadre, .gabarit-clavier').count()) > 0; i++) {
        await page.keyboard.press('Escape')
        await page.waitForTimeout(150)
      }
    },
    async ouvrirMenu(nom) {
      await page.locator('.blanc-gabarit').first().click()
      await page.waitForTimeout(250)
      if (nom) await page.getByRole('radio', { name: nom }).click()
    },
    async poser(nom) {
      await o.ouvrirMenu(nom)
      await page.getByRole('button', { name: 'Poser sur la page' }).click()
      await page.waitForTimeout(400)
    },
    async nouvellePage() {
      await o.deselectionner()
      await page.getByRole('button', { name: 'Nouvelle page' }).click()
      await page.waitForTimeout(300)
    },
    tex: async (s) => ((await page.locator(sel(s)).count()) ? ((await page.locator(sel(s)).first().getAttribute('data-tex')) ?? '') : ''),
    compte: (s) => page.locator(sel(s)).count(),
    boite: (s) => page.locator(sel(s)).first().boundingBox(),
    async selectionner(id) {
      if ((await page.locator('.objet-barre').count()) === 0) {
        await page.locator(sel(`.gabarit-case[data-case="${id}"]`)).first().click()
        await page.waitForTimeout(150)
        await o.fermerClavier()
      }
    },
  }
  return o
}

/** Le petit clavier ne passe pas sous la petite barre de l'écran blanc. */
function pasSousBarre(page) {
  return page.evaluate(() => {
    const k = document.querySelector('.gabarit-clavier')?.getBoundingClientRect()
    const b = document.querySelector('.projection-scene--principale .projection-blanc-barre, .prof-scene .projection-blanc-barre')?.getBoundingClientRect()
    if (!k || !b) return true
    return k.top >= b.bottom - 1 || k.left >= b.right - 1
  })
}

async function glisserEcran(page, [x0, y0], [x1, y1], pas = 10) {
  await page.mouse.move(x0, y0)
  await page.mouse.down()
  for (let i = 1; i <= pas; i++) await page.mouse.move(x0 + ((x1 - x0) * i) / pas, y0 + ((y1 - y0) * i) / pas)
  await page.mouse.up()
  await page.waitForTimeout(250)
}

// =====================================================================================================================
// Parcours principal (1 280 × 720, dsf 2)
// =====================================================================================================================
const { ctx, page, erreurs } = await contexte(browser, { dsf: 2 })
const o = outils(page)
try {
  await projeter(page, CHAPITRE)
  await page.keyboard.press('b')
  await page.waitForTimeout(600)
  verifier((await page.locator('.projection-blanc').count()) === 1, 'Écran blanc ouvert')

  // ---------- menu en groupes ----------
  await o.ouvrirMenu()
  const noms = await page.locator('.menu-gabarit .gabarit-item .gabarit-item-nom').allTextContents()
  // Lot 2 du 11/12/2026 : vingt-trois gabarits, mêmes quatre groupes.
  verifier(noms.length === 23, `Menu : vingt-trois gabarits (${noms.length})`)
  const groupes = await page.locator('.menu-gabarit .gabarit-groupe-titre').allTextContents()
  verifier(groupes.join('|') === 'Fonctions et algèbre|Statistique et probabilités|Géométrie et nombres|Autres', `Menu : quatre groupes titrés (${groupes.join(' | ')})`)
  for (const [g, attendus] of [
    ['Fonctions et algèbre', ['Tableau de signes', 'Tableau de variations', 'Tableau de valeurs', 'Grille de Horner', 'Chaîne de composition', 'Tableau de dichotomie']],
    ['Géométrie et nombres', ['Droite graduée', 'Triangle annoté', 'Cercle trigonométrique', 'Solutions sur le cercle', 'Plan de Gauss']],
  ]) {
    const l = await page.locator(`.gabarit-groupe[aria-label="${g}"] .gabarit-item-nom`).allTextContents()
    verifier(l.join('|') === attendus.join('|'), `Menu : groupe « ${g} » (${l.join(', ')})`)
  }
  verifier((await page.locator('.menu-gabarit .pastille-nouveau').count()) === 16, `Menu : pastille « nouveau » sur les seize nouveaux (${await page.locator('.menu-gabarit .pastille-nouveau').count()})`)
  verifier((await pluspetiteCible(page, '.menu-gabarit button')) >= 44, 'Menu : cibles ≥ 44 px')
  verifier(await dansFenetre(page, '.menu-gabarit'), 'Menu dans la fenêtre')
  const colonnes = await page.evaluate(() => {
    const it = [...document.querySelectorAll('.gabarit-groupe[aria-label="Statistique et probabilités"] .gabarit-item')].map((e) => Math.round(e.getBoundingClientRect().left))
    return new Set(it).size
  })
  // Lot 2 : trois colonnes quand la fenêtre est large (1 280 × 720).
  verifier(colonnes === 3, `Menu : trois colonnes par groupe (${colonnes})`)
  const dernier = await page.evaluate(() => {
    const m = document.querySelector('.menu-gabarit')
    const items = m.querySelectorAll('.gabarit-item')
    m.scrollTop = m.scrollHeight
    const r = items[items.length - 1].getBoundingClientRect()
    const b = m.getBoundingClientRect()
    m.scrollTop = 0
    return { bas: Math.round(r.bottom), menu: Math.round(b.bottom) }
  })
  verifier(dernier.bas <= dernier.menu, `Menu : dernier gabarit visible (${JSON.stringify(dernier)})`)
  await page.getByRole('radio', { name: /Grille de Horner/ }).click()
  verifier((await page.locator('.gabarit-apercu .gabarit--horner').count()) === 1, 'Menu : aperçu réel de la grille de Horner')
  await page.getByRole('button', { name: 'Degré du polynôme : un de plus' }).click()
  verifier((await page.locator('.gabarit-apercu .gabarit--horner [data-case="c-4"]').count()) === 1, 'Menu : degré 4 → cinq coefficients dans l’aperçu')
  await page.getByRole('button', { name: 'Degré du polynôme : un de moins' }).click()
  await capture(page, CAPTURES, '01-menu')
  for (const [nom, classe] of [
    [/Triangle annoté/, 'triangle'],
    [/Tableau de la loi de X/, 'loi'],
    [/Plan de Gauss/, 'gauss'],
    [/Triangle de Pascal/, 'pascal'],
    [/Tableau libre/, 'libre'],
  ]) {
    await page.getByRole('radio', { name: nom }).click()
    verifier((await page.locator(`.gabarit-apercu .gabarit--${classe}`).count()) === 1, `Menu : aperçu réel (${classe})`)
  }
  await page.getByRole('radio', { name: /Triangle annoté/ }).click()
  await page.getByRole('radio', { name: 'rectangle' }).click()
  verifier((await page.locator('.gabarit-apercu .gabarit--triangle [data-etiquette="etq-hyp"]').count()) === 1, 'Menu : triangle rectangle → étiquette « hypoténuse » dans l’aperçu')
  await page.getByRole('radio', { name: 'acutangle' }).click()
  await capture(page, CAPTURES, '01-menu-triangle')
  await page.locator('.blanc-gabarit').first().click()
  await page.waitForTimeout(200)

  // ---------- grille de Horner ----------
  await o.poser(/Grille de Horner/)
  verifier((await o.compte('.gabarit--horner')) === 1, 'Horner : posée')
  verifier((await o.compte('.gabarit--horner .gabarit-case[data-case]')) === 12, `Horner : 12 cases au degré 3 (${await o.compte('.gabarit--horner .gabarit-case[data-case]')})`)
  verifier((await o.compte('.gabarit--horner svg rect[stroke="#b65c1f"]')) === 1, 'Horner : coin du reste encadré')
  await o.deselectionner()
  await capture(page, CAPTURES, '02-horner-vide', SCENE)
  for (const [id, v] of [
    ['c-0', '1'],
    ['c-1', '-6'],
    ['c-2', '11'],
    ['c-3', '-6'],
    ['r', '1'],
    ['p-1', '1'],
    ['s-0', '1'],
    ['s-1', '-5'],
  ])
    await o.remplir(id, v)
  verifier(await dansFenetre(page, '.gabarit-clavier'), 'Horner : petit clavier dans la fenêtre')
  verifier(await pasSousBarre(page), 'Horner : clavier pas sous la petite barre de l’écran blanc')
  await o.fermerClavier()
  verifier((await o.tex('.gabarit--horner [data-case="c-1"]')) === '-6' && (await o.tex('.gabarit--horner [data-case="s-1"]')) === '-5', 'Horner : coefficients et sommes tapés (KaTeX)')
  verifier((await o.tex('.gabarit--horner [data-case="s-3"]')) === '' && (await o.tex('.gabarit--horner [data-case="p-2"]')) === '', 'Horner : rien n’est calculé (reste et produits vides)')
  await page.keyboard.press('Control+z')
  await page.waitForTimeout(200)
  verifier((await o.tex('.gabarit--horner [data-case="s-1"]')) === '', 'Horner : Ctrl+Z défait la dernière saisie')
  await page.keyboard.press('Control+y')
  await page.waitForTimeout(200)
  if ((await o.tex('.gabarit--horner [data-case="s-1"]')) !== '-5') {
    await o.remplir('s-1', '-5')
    await o.fermerClavier()
  }
  await o.selectionner('c-0')
  await page.getByRole('button', { name: '+ colonne' }).click()
  await page.waitForTimeout(200)
  verifier((await o.compte('.gabarit--horner [data-case="c-4"]')) === 1, 'Horner : « + colonne » = un degré de plus')
  await page.keyboard.press('Control+z')
  await page.waitForTimeout(200)
  verifier((await o.compte('.gabarit--horner [data-case="c-4"]')) === 0 && (await o.tex('.gabarit--horner [data-case="c-1"]')) === '-6', 'Horner : Ctrl+Z retire la colonne, contenu gardé')
  // Déplacer et agrandir.
  await o.selectionner('c-0')
  const avantDep = await o.boite('.objet-pose.choisi')
  const dep = await o.boite('.objet-deplacer')
  await glisserEcran(page, [dep.x + dep.width / 2, dep.y + dep.height / 2], [dep.x + dep.width / 2 + 60, dep.y + dep.height / 2 + 50])
  const apresDep = await o.boite('.objet-pose.choisi')
  verifier(apresDep && Math.abs(apresDep.x - avantDep.x - 60) < 4 && Math.abs(apresDep.y - avantDep.y - 50) < 4, `Horner : déplacée (${Math.round(apresDep?.x - avantDep.x)}, ${Math.round(apresDep?.y - avantDep.y)})`)
  const coin = await o.boite('.objet-poignee[data-coin="11"]')
  await glisserEcran(page, [coin.x + coin.width / 2, coin.y + coin.height / 2], [coin.x + coin.width / 2 + 120, coin.y + coin.height / 2 + 50])
  const agrandi = await o.boite('.objet-pose.choisi')
  verifier(agrandi && agrandi.width > apresDep.width + 40, `Horner : agrandie (${Math.round(apresDep.width)} → ${Math.round(agrandi?.width)} px)`)
  await page.keyboard.press('Control+z')
  await page.waitForTimeout(200)
  const defait = await o.boite('.objet-pose')
  verifier(defait && Math.abs(defait.width - apresDep.width) < 3, 'Horner : Ctrl+Z défait l’agrandissement')
  await o.deselectionner()
  await capture(page, CAPTURES, '02-horner-rempli', SCENE)

  // ---------- triangle annoté ----------
  await o.nouvellePage()
  await o.poser(/Triangle annoté/)
  verifier((await o.compte('.gabarit--triangle .gabarit-case[data-case]')) === 9, 'Triangle : neuf cases (sommets, côtés, angles)')
  verifier((await o.tex('.gabarit--triangle [data-case="alpha"]')).trim() === '\\alpha', `Triangle : angle α par défaut (${await o.tex('.gabarit--triangle [data-case="alpha"]')})`)
  await o.deselectionner()
  await capture(page, CAPTURES, '03-triangle-vide', SCENE)
  await o.remplir('alpha', '40')
  verifier((await o.compte('.clavier-touches .clavier-touche')) === 37, `Triangle : petit clavier à quatre rangées (rangée « maths ») (${await o.compte('.clavier-touches .clavier-touche')})`)
  await page.getByRole('button', { name: 'degré', exact: true }).click()
  verifier((await page.locator('.clavier-champ').inputValue()) === '40°', 'Triangle : touche « ° » ajoutée à la saisie')
  verifier(await dansFenetre(page, '.gabarit-clavier') && (await pasSousBarre(page)), 'Triangle : clavier (quatre rangées) dans la fenêtre, pas sous la petite barre')
  verifier((await pluspetiteCible(page, '.clavier-touche')) >= 44, 'Triangle : touches ≥ 44 px')
  await o.remplir('a', '7 cm')
  await o.remplir('B', 'M')
  await o.remplir('beta', 'beta')
  await o.fermerClavier()
  verifier((await o.tex('.gabarit--triangle [data-case="alpha"]')) === '40^{\\circ}' && (await o.tex('.gabarit--triangle [data-case="beta"]')) === '\\beta', 'Triangle : « 40° » et « beta » → β (KaTeX)')
  await o.selectionner('alpha')
  await page.getByRole('button', { name: 'Forme : acutangle' }).click()
  await page.getByRole('button', { name: 'Forme : obtusangle' }).click()
  await page.waitForTimeout(200)
  verifier((await o.compte('.gabarit--triangle [data-etiquette="etq-hyp"]')) === 1, 'Triangle : forme rectangle → hypoténuse')
  verifier((await o.tex('.gabarit--triangle [data-etiquette="etq-opp"]')) === '\\text{côté opposé à }\\widehat{M}', `Triangle : « côté opposé à M̂ » (sommet renommé) (${await o.tex('.gabarit--triangle [data-etiquette="etq-opp"]')})`)
  verifier((await o.tex('.gabarit--triangle [data-case="alpha"]')) === '40^{\\circ}' && (await o.tex('.gabarit--triangle [data-case="a"]')).includes('cm'), 'Triangle : cases gardées en changeant de forme')
  await page.getByRole('button', { name: 'Opposé / adjacent : angle M' }).click()
  await page.waitForTimeout(150)
  verifier((await o.tex('.gabarit--triangle [data-etiquette="etq-opp"]')) === '\\text{côté opposé à }\\widehat{C}', 'Triangle : angle de référence → Ĉ')
  await page.keyboard.press('Control+z')
  await page.waitForTimeout(150)
  verifier((await o.tex('.gabarit--triangle [data-etiquette="etq-opp"]')).includes('widehat{M}'), 'Triangle : Ctrl+Z revient à l’angle M̂')
  await o.deselectionner()
  await capture(page, CAPTURES, '03-triangle-rempli', SCENE)

  // ---------- tableau de la loi de X ----------
  await o.nouvellePage()
  await o.poser(/Tableau de la loi de X/)
  verifier((await o.compte('.gabarit--loi .gabarit-case[data-case]')) === 11, `Loi : 11 cases (${await o.compte('.gabarit--loi .gabarit-case[data-case]')})`)
  verifier((await o.tex('.gabarit--loi [data-etiquette="t-x"]')) === '\\Sigma', 'Loi : colonne Σ')
  await o.deselectionner()
  await capture(page, CAPTURES, '04-loi-vide', SCENE)
  for (const [j, x, p] of [
    [0, '0', '1/8'],
    [1, '1', '3/8'],
    [2, '2', '3/8'],
  ]) {
    await o.remplir(`c-x-${j}`, x)
    await o.remplir(`c-p-${j}`, p)
  }
  await o.remplir('c-x-3', '3')
  await o.fermerClavier()
  verifier((await o.tex('.gabarit--loi [data-case="t-p"]')) === '', 'Loi : sans contrôle, la somme n’est pas calculée')
  await o.selectionner('c-x-0')
  await page.getByRole('button', { name: 'Contrôle Σ P = 1' }).click()
  await page.waitForTimeout(200)
  verifier((await o.compte('.gabarit--loi [data-etiquette="t-p"]')) === 1 && (await o.tex('.gabarit--loi [data-etiquette="t-p"]')) === '', 'Loi : contrôle, une probabilité manque → rien')
  verifier((await o.tex('.gabarit--loi [data-etiquette="etq-controle"]')).includes('dès que toutes'), 'Loi : contrôle en attente, dit en clair')
  await o.remplir('c-p-3', '0,2')
  await o.fermerClavier()
  verifier((await o.tex('.gabarit--loi [data-etiquette="etq-controle"]')).includes('doit valoir 1'), 'Loi : somme ≠ 1 → message')
  await o.remplir('c-p-3', '1/8')
  await o.fermerClavier()
  verifier((await o.tex('.gabarit--loi [data-etiquette="t-p"]')) === '1' && (await o.compte('.gabarit--loi [data-etiquette="t-p"].calcule')) === 1, 'Loi : Σ P = 1, en gris « calculé »')
  verifier((await o.compte('.gabarit--loi svg path[stroke="#009E73"]')) === 1, 'Loi : coche verte')
  await o.deselectionner()
  await capture(page, CAPTURES, '04-loi-rempli', SCENE)
  await o.selectionner('c-x-0')
  await page.getByRole('button', { name: /^Tourner le tableau/ }).click()
  await page.waitForTimeout(250)
  const a0 = await o.boite('.gabarit--loi [data-case="c-x-0"]')
  const a1 = await o.boite('.gabarit--loi [data-case="c-x-1"]')
  verifier(a0 && a1 && Math.abs(a0.x - a1.x) < 2 && a1.y > a0.y && (await o.tex('.gabarit--loi [data-case="c-p-1"]')) === '\\frac{3}{8}', 'Loi : tournée (une ligne par valeur), cases gardées')
  await page.getByRole('button', { name: '+ colonne' }).click()
  await page.waitForTimeout(200)
  verifier((await o.compte('.gabarit--loi [data-case="l-xp"]')) === 1, 'Loi verticale : « + colonne » ajoute xᵢ·P (espérance)')
  await o.remplir('c-xp-1', '3/8')
  await o.fermerClavier()
  await o.deselectionner()
  await capture(page, CAPTURES, '04-loi-verticale', SCENE)

  // ---------- plan de Gauss ----------
  await o.nouvellePage()
  await o.poser(/Plan de Gauss/)
  verifier((await o.compte('.gabarit--gauss')) === 1 && (await o.compte('.gauss-editeur')) === 1, 'Gauss : posé, éditeur « Placer le point » ouvert')
  verifier((await o.compte('.gabarit--gauss .gabarit-poignee')) === 0, 'Gauss : pas de point tant que rien n’est tapé')
  verifier((await pluspetiteCible(page, '.gauss-editeur button, .gauss-editeur .cercle-coche')) >= 44, 'Gauss : cibles de l’éditeur ≥ 44 px')
  verifier(await dansFenetre(page, '.gauss-editeur'), 'Gauss : éditeur dans la fenêtre')
  await o.deselectionner()
  await capture(page, CAPTURES, '05-gauss-vide', SCENE)
  await o.selectionner('a')
  if ((await o.compte('.gauss-editeur')) === 0) await page.getByRole('button', { name: 'Placer le point' }).click()
  await page.getByRole('textbox', { name: 'Partie réelle du point (abscisse)' }).fill('3')
  await page.getByRole('textbox', { name: 'Partie imaginaire du point (ordonnée)' }).fill('deux')
  verifier(((await page.locator('.gauss-editeur .droite-erreur').textContent()) ?? '').includes('Écrivez deux nombres'), 'Gauss : coordonnée illisible → message, saisie gardée')
  await page.getByRole('textbox', { name: 'Partie imaginaire du point (ordonnée)' }).fill('2')
  await page.keyboard.press('Enter')
  await page.waitForTimeout(150)
  verifier((await o.compte('.gabarit--gauss .gabarit-poignee')) === 1 && (await o.compte('.gabarit--gauss [data-case="nz"]')) === 1, 'Gauss : point z placé aux coordonnées tapées')
  await page.getByRole('checkbox', { name: 'argument' }).check()
  await page.getByRole('checkbox', { name: 'conjugué z̄' }).check()
  await page.waitForTimeout(150)
  verifier((await o.compte('.gabarit--gauss [data-case="nzb"]')) === 1, 'Gauss : conjugué z̄ montré')
  await o.remplir('a', '3')
  await o.remplir('b', '2')
  await o.remplir('mod', '√13')
  await o.remplir('arg', '33,7')
  await page.getByRole('button', { name: 'degré', exact: true }).click()
  await o.remplir('trig', '√13(cos 33,7° + i sin 33,7°)')
  await o.fermerClavier()
  verifier((await o.tex('.gabarit--gauss [data-case="mod"]')) === '\\sqrt{13}' && (await o.tex('.gabarit--gauss [data-case="arg"]')) === '33{,}7^{\\circ}', 'Gauss : |z| et arg z tapés par la classe (jamais calculés)')
  verifier((await o.tex('.gabarit--gauss [data-case="trig"]')).includes('\\cos'), 'Gauss : forme trigonométrique (cos, sin droits)')
  await o.deselectionner()
  await capture(page, CAPTURES, '05-gauss-rempli', SCENE)
  // Glisser le point vers (−2 ; 1,5).
  const geo = await page.evaluate(() => {
    const g = document.querySelector('.gabarit--gauss')
    const r = g.getBoundingClientRect()
    const k = r.width / g.offsetWidth
    const p = g.querySelector('.gabarit-poignee').getBoundingClientRect()
    return { x0: r.left + 270 * k, y0: r.top + 270 * k, U: (540 / 11.4) * k, px: p.left + p.width / 2, py: p.top + p.height / 2 }
  })
  await glisserEcran(page, [geo.px, geo.py], [geo.x0 - 2 * geo.U, geo.y0 - 1.5 * geo.U])
  if ((await o.compte('.gauss-editeur')) === 0) await page.getByRole('button', { name: 'Placer le point' }).click()
  const re = await page.getByRole('textbox', { name: 'Partie réelle du point (abscisse)' }).inputValue()
  const im = await page.getByRole('textbox', { name: 'Partie imaginaire du point (ordonnée)' }).inputValue()
  verifier(re === '−2' && im === '1,5', `Gauss : point glissé, accroché au demi-carreau (${re} ; ${im})`)
  verifier((await o.tex('.gabarit--gauss [data-case="a"]')) === '3', 'Gauss : glisser le point ne touche pas aux cases de la classe')
  await page.keyboard.press('Control+z')
  await page.waitForTimeout(200)
  verifier((await page.getByRole('textbox', { name: 'Partie réelle du point (abscisse)' }).inputValue()) === '3', 'Gauss : Ctrl+Z ramène le point en (3 ; 2)')
  await o.deselectionner()

  // ---------- triangle de Pascal ----------
  await o.nouvellePage()
  await o.poser(/Triangle de Pascal/)
  verifier((await o.compte('.gabarit--pascal .gabarit-case[data-case]')) === 21, 'Pascal : 21 cases (6 lignes), vides')
  verifier((await o.compte('.gabarit--pascal [data-etiquette^="etq-n"]')) === 6, 'Pascal : numéros n = 0…5')
  await o.deselectionner()
  await capture(page, CAPTURES, '06-pascal-vide', SCENE)
  for (const id of ['k0-0', 'k1-0', 'k1-1', 'k2-0', 'k2-2', 'k3-0', 'k3-3']) await o.remplir(id, '1')
  await o.remplir('k2-1', '2')
  await o.remplir('k3-1', '3')
  await o.fermerClavier()
  await page.getByRole('button', { name: /^Ligne en évidence : aucune/ }).click()
  for (let i = 0; i < 3; i++) await page.getByRole('button', { name: /^Ligne en évidence : n =/ }).click()
  await page.waitForTimeout(150)
  verifier((await page.getByRole('button', { name: /^Ligne en évidence : n = 3/ }).count()) === 1 && (await o.compte('.gabarit--pascal svg rect[stroke="#b65c1f"]')) === 1, 'Pascal : ligne n = 3 mise en évidence')
  await page.getByRole('button', { name: '+ ligne' }).click()
  await page.waitForTimeout(150)
  verifier((await o.compte('.gabarit--pascal [data-case="k6-6"]')) === 1, 'Pascal : « + ligne » (n = 6)')
  await o.deselectionner()
  await capture(page, CAPTURES, '06-pascal-rempli', SCENE)

  // ---------- tableau libre ----------
  await o.nouvellePage()
  await o.poser(/Tableau libre/)
  verifier((await o.compte('.gabarit--libre .gabarit-case[data-case]')) === 12, 'Libre : 3 × 4 cases')
  await o.deselectionner()
  await capture(page, CAPTURES, '07-libre-vide', SCENE)
  for (const [id, v] of [
    ['c0-0', 'x'],
    ['c0-1', 'y'],
    ['c0-2', 'x·y'],
    ['c1-0', '2'],
    ['c1-1', '−3'],
  ])
    await o.remplir(id, v)
  await o.fermerClavier()
  verifier((await o.tex('.gabarit--libre [data-case="c0-2"]')) === 'x\\cdot y', `Libre : « x·y » (${await o.tex('.gabarit--libre [data-case="c0-2"]')})`)
  await page.getByRole('button', { name: '+ colonne' }).click()
  await page.getByRole('button', { name: '+ ligne' }).click()
  await page.getByRole('button', { name: 'En-tête à gauche' }).click()
  await page.waitForTimeout(150)
  verifier((await o.compte('.gabarit--libre [data-case="c3-4"]')) === 1, 'Libre : + colonne, + ligne (4 × 5)')
  verifier((await page.getByRole('button', { name: 'En-tête à gauche' }).getAttribute('aria-pressed')) === 'true' && (await o.compte('.gabarit--libre svg rect[fill="#f1f5f8"]')) === 2, 'Libre : en-têtes en haut et à gauche (fond léger)')
  verifier((await pluspetiteCible(page, '.objet-barre button')) >= 44 && (await dansFenetre(page, '.objet-barre')), 'Libre : petite barre dans la fenêtre, boutons ≥ 44 px')
  await o.deselectionner()
  await capture(page, CAPTURES, '07-libre-rempli', SCENE)
  verifier(erreurs.length === 0, `Aucune erreur avant le rechargement (${erreurs.slice(0, 3).join(' | ')})`)

  // ---------- pastilles « nouveau » retirées après la pose ----------
  await o.ouvrirMenu()
  verifier((await page.locator('.menu-gabarit .pastille-nouveau').count()) === 10, `Menu : pastilles des six posés retirées (${await page.locator('.menu-gabarit .pastille-nouveau').count()} restantes)`)
  await page.locator('.blanc-gabarit').first().click()

  // ---------- rechargement ----------
  await page.waitForTimeout(900)
  const avant = await lireConserve(page, CLE)
  const types = (d) => (d?.pages ?? []).flatMap(([, l]) => l).filter((e) => e.genre === 'gabarit').map((e) => e.type).sort().join(',')
  verifier(types(avant) === [...NOUVEAUX].sort().join(','), `Conservation : six gabarits (${types(avant)})`)
  const gaussAvant = (avant?.pages ?? []).flatMap(([, l]) => l).find((e) => e.type === 'gauss')
  verifier(gaussAvant?.zRe === '3' && gaussAvant?.zIm === '2' && gaussAvant.r.gaussConjugue === true, 'Conservation : point et options du plan de Gauss')
  await page.reload({ waitUntil: 'domcontentloaded' })
  await page.waitForSelector('.projection-scene-diapo .diapo, .projection-scene-diapo .projection-blanc', { timeout: 40000 })
  await page.waitForTimeout(800)
  verifier(types(await lireConserve(page, CLE)) === types(avant), 'Rechargement : mêmes gabarits')
  if ((await page.locator('.projection-blanc').count()) === 0) {
    await page.keyboard.press('b')
    await page.waitForTimeout(600)
  }
  const vus = new Set()
  const attendus = {
    horner: ['[data-case="c-1"]', '-6'],
    triangle: ['[data-case="alpha"]', '40^{\\circ}'],
    loi: ['[data-case="c-p-1"]', '\\frac{3}{8}'],
    gauss: ['[data-case="mod"]', '\\sqrt{13}'],
    pascal: ['[data-case="k3-1"]', '3'],
    libre: ['[data-case="c1-0"]', '2'],
  }
  for (let i = 0; i < 8; i++) {
    for (const t of NOUVEAUX) if ((await o.compte(`.projection-scene--principale .gabarit--${t}`)) && (await o.tex(`.projection-scene--principale .gabarit--${t} ${attendus[t][0]}`)) === attendus[t][1]) vus.add(t)
    const prec = page.getByRole('button', { name: 'Page blanche précédente' })
    if ((await prec.count()) === 0 || (await prec.isDisabled())) break
    await prec.click()
    await page.waitForTimeout(300)
  }
  verifier(vus.size === 6, `Rechargement : les six gabarits redessinés avec leur contenu (${[...vus].join(', ')})`)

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
    const chemin = join(CAPTURES, `export.${ext}`)
    await tel.saveAs(chemin)
    verifier((await stat(chemin)).size > 20000, `Export ${ext} téléchargé (${tel.suggestedFilename()})`)
    await page.waitForTimeout(800)
  }
  try {
    const dPdf = join(CAPTURES, 'export-pdf')
    await mkdir(dPdf, { recursive: true })
    execFileSync('pdftoppm', ['-r', '60', '-png', join(CAPTURES, 'export.pdf'), join(dPdf, 'page')])
    const n = (await readdir(dPdf)).length
    verifier(n >= 6, `PDF relu : ${n} page(s) rendue(s) en PNG`)
    const dPptx = join(CAPTURES, 'export-pptx')
    await mkdir(dPptx, { recursive: true })
    execFileSync('unzip', ['-o', '-q', join(CAPTURES, 'export.pptx'), 'ppt/*', '-d', dPptx])
    const m = (await readdir(join(dPptx, 'ppt', 'media'))).length
    verifier(m > 0, `PowerPoint relu : ${m} image(s) extraite(s)`)
    const xml = execFileSync('sh', ['-c', `cat ${join(dPptx, 'ppt')}/slides/*.xml ${join(dPptx, 'ppt')}/notesSlides/*.xml 2>/dev/null; true`]).toString()
    verifier(['Grille de Horner', 'Triangle annoté', 'Tableau de la loi de X', 'Plan de Gauss', 'Triangle de Pascal', 'Tableau libre'].every((x) => xml.includes(x)), 'PowerPoint : les six gabarits nommés (texte de remplacement / notes)')
  } catch (e) {
    verifier(false, `Relecture des exports : ${e.message}`)
  }
} catch (e) {
  console.error(e)
  verifier(false, `Exception : ${e.message}`)
  await page.screenshot({ path: join(CAPTURES, 'erreur.png') }).catch(() => {})
}
verifier(erreurs.length === 0, `0 erreur console (${erreurs.slice(0, 5).join(' | ')})`)
await writeFile(join(CAPTURES, 'erreurs-console.txt'), erreurs.join('\n'))
await ctx.close()

// =====================================================================================================================
// Tablette, téléphone, thème sombre : menu, pose, clavier
// =====================================================================================================================
for (const { largeur, hauteur, sombre, toucher } of [
  { largeur: 1024, hauteur: 768, sombre: false, toucher: true },
  { largeur: 768, hauteur: 1024, sombre: false, toucher: true },
  { largeur: 844, hauteur: 390, sombre: false, toucher: true },
  { largeur: 1280, hauteur: 720, sombre: true, toucher: false },
]) {
  const nom = `${largeur}x${hauteur}${sombre ? '-sombre' : ''}`
  const q = await contexte(browser, { largeur, hauteur, sombre, toucher, dsf: 2 })
  const p = q.page
  const t = outils(p)
  try {
    await projeter(p, CHAPITRE)
    await p.keyboard.press('b')
    await p.waitForTimeout(600)
    await t.ouvrirMenu(/Plan de Gauss/)
    verifier(await dansFenetre(p, '.menu-gabarit'), `${nom} : menu dans la fenêtre`)
    const deborde = await p.evaluate(() => {
      const m = document.querySelector('.menu-gabarit')
      const r = document.querySelector('.gabarit-poser').getBoundingClientRect()
      return { large: m.scrollWidth - m.clientWidth, poser: Math.round(r.right - m.getBoundingClientRect().right) }
    })
    verifier(deborde.large <= 1 && deborde.poser <= 0, `${nom} : menu sans défilement en largeur, réglages entiers (${JSON.stringify(deborde)})`)
    verifier((await pluspetiteCible(p, '.menu-gabarit button')) >= 44, `${nom} : cibles du menu ≥ 44 px`)
    const atteint = await p.evaluate(() => {
      const m = document.querySelector('.menu-gabarit')
      const items = [...m.querySelectorAll('.gabarit-item')]
      const l = items[items.length - 1]
      l.scrollIntoView({ block: 'nearest' })
      const r = l.getBoundingClientRect()
      return r.bottom <= innerHeight + 1 && r.right <= innerWidth + 1 && r.height >= 44
    })
    verifier(atteint, `${nom} : dernier gabarit du menu atteignable (défilement)`)
    await p.evaluate(() => (document.querySelector('.menu-gabarit').scrollTop = 0))
    await capture(p, CAPTURES, `08-menu-${nom}`)
    await p.getByRole('button', { name: 'Poser sur la page' }).click()
    await p.waitForTimeout(400)
    verifier((await t.compte('.gabarit--gauss')) === 1, `${nom} : plan de Gauss posé`)
    verifier(await dansFenetre(p, '.objet-barre'), `${nom} : petite barre dans la fenêtre`)
    await t.deselectionner()
    await t.nouvellePage()
    await t.poser(/Triangle annoté/)
    await t.remplir('gamma', '60°')
    verifier(await dansFenetre(p, '.gabarit-clavier'), `${nom} : clavier (quatre rangées) dans la fenêtre`)
    verifier((await pluspetiteCible(p, '.clavier-touche')) >= 44, `${nom} : touches ≥ 44 px`)
    await capture(p, CAPTURES, `08-triangle-clavier-${nom}`)
  } catch (e) {
    verifier(false, `${nom} : exception ${e.message}`)
    await p.screenshot({ path: join(CAPTURES, `erreur-${nom}.png`) }).catch(() => {})
  }
  verifier(q.erreurs.length === 0, `${nom} : 0 erreur console (${q.erreurs.slice(0, 3).join(' | ')})`)
  await q.ctx.close()
}

// =====================================================================================================================
// Deux écrans : vue du professeur → tableau de la classe
// =====================================================================================================================
{
  const q = await contexte(browser, { largeur: 1280, hauteur: 720 })
  const prof = q.page
  const t = outils(prof, '.prof-scene')
  try {
    await prof.goto(`${BASE}${CHAPITRE}&role=prof`, { waitUntil: 'domcontentloaded' })
    await prof.waitForSelector('.prof-scene .diapo', { timeout: 40000 })
    const classe = await q.ctx.newPage()
    await classe.setViewportSize({ width: 1280, height: 720 })
    await classe.goto(`${BASE}${CHAPITRE}&role=diapos`, { waitUntil: 'domcontentloaded' })
    await classe.waitForSelector('.projection-scene-diapo .diapo', { timeout: 40000 })
    await classe.getByRole('button', { name: 'Continuer sans' }).click()
    await prof.waitForTimeout(800)
    await prof.keyboard.press('b')
    await prof.waitForTimeout(600)
    if ((await prof.locator('.prof-scene .projection-blanc').count()) === 0) await prof.getByRole('button', { name: /Écran blanc/ }).first().click()
    await prof.waitForTimeout(400)
    const ct = outils(classe)
    await t.ouvrirMenu(/Tableau de la loi de X/)
    const debordeProf = await prof.evaluate(() => {
      const m = document.querySelector('.menu-gabarit')
      return m.scrollWidth - m.clientWidth
    })
    verifier(debordeProf <= 1 && (await pluspetiteCible(prof, '.menu-gabarit button')) >= 44, `Deux écrans : menu de la vue du professeur sans défilement en largeur, cibles ≥ 44 px (${debordeProf})`)
    await capture(prof, CAPTURES, '09-deux-ecrans-menu-prof')
    await prof.locator('.blanc-gabarit').first().click()
    await prof.waitForTimeout(200)
    await t.poser(/Tableau de la loi de X/)
    await t.remplir('c-x-0', '5')
    await t.fermerClavier()
    await prof.getByRole('button', { name: 'Contrôle Σ P = 1' }).click()
    await prof.waitForTimeout(700)
    verifier((await ct.tex('.gabarit--loi [data-case="c-x-0"]')) === '5' && (await ct.compte('.gabarit--loi [data-etiquette="etq-controle"]')) === 1, 'Deux écrans : loi de X reçue au tableau (case et contrôle)')
    verifier((await classe.locator('.objet-barre, .gabarit-clavier').count()) === 0, 'Deux écrans : barre et clavier restent chez le professeur')
    await t.deselectionner()
    await t.nouvellePage()
    await t.poser(/Plan de Gauss/)
    await prof.getByRole('textbox', { name: 'Partie réelle du point (abscisse)' }).fill('-1')
    await prof.getByRole('textbox', { name: 'Partie imaginaire du point (ordonnée)' }).fill('4')
    await prof.keyboard.press('Enter')
    await prof.waitForTimeout(800)
    verifier((await ct.compte('.gabarit--gauss [data-case="nz"]')) === 1, 'Deux écrans : point z placé au tableau de la classe')
    verifier((await classe.locator('.gauss-editeur').count()) === 0, 'Deux écrans : l’éditeur du point reste chez le professeur')
    await capture(prof, CAPTURES, '09-deux-ecrans-prof')
    await capture(classe, CAPTURES, '09-deux-ecrans-classe')
  } catch (e) {
    verifier(false, `Deux écrans : exception ${e.message}`)
    await prof.screenshot({ path: join(CAPTURES, 'erreur-deux-ecrans.png') }).catch(() => {})
  }
  verifier(q.erreurs.length === 0, `Deux écrans : 0 erreur console (${q.erreurs.slice(0, 3).join(' | ')})`)
  await q.ctx.close()
}

await browser.close()
srv.close()
process.exit(bilan() ? 1 : 0)
