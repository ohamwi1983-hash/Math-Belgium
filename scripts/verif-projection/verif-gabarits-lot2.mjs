/*
 * Vérification Playwright du lot 2 des gabarits de « projection 3 » (11/12/2026) : histogramme / bâtons (barres dessinées
 * depuis les effectifs tapés, polygone des effectifs cumulés en option), tableau à deux variables, tableau de dichotomie,
 * chaîne de composition, solutions sur le cercle (α et π − α / −α / α + π), principe multiplicatif, cadres du cours —
 * menu (vingt-trois gabarits, trois colonnes), pose, petit clavier, annuler, déplacer / agrandir, rechargement, export PDF +
 * PowerPoint relus, tablette / téléphone (menu), thème sombre, deux écrans. NON importé par l'application.
 * Usage : node scripts/verif-projection/verif-gabarits-lot2.mjs <build> <dossier des captures>
 */
import { execFileSync } from 'node:child_process'
import { mkdir, readdir, stat, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { BASE, capture, compteur, contexte, dansFenetre, lireConserve, navigateur, pluspetiteCible, projeter, serveur } from './commun.mjs'

const [, , BUILD, CAPTURES = 'captures-gabarits-lot2'] = process.argv
if (!BUILD) {
  console.error('Usage : node scripts/verif-projection/verif-gabarits-lot2.mjs <build> <captures>')
  process.exit(1)
}
await mkdir(CAPTURES, { recursive: true })
const { verifier, bilan } = compteur()
const srv = await serveur(BUILD)
const browser = await navigateur()
const CHAPITRE = '/6e-6h/coniques/projeter?etapes=excentricite'
const CLE = '6e-6h/coniques'
const SCENE = '.projection-scene--principale .projection-scene-cadre'
const NOUVEAUX = ['histogramme', 'deuxVariables', 'dichotomie', 'composition', 'solutions', 'multiplicatif', 'cadre']
const NOMS = {
  histogramme: /^Histogramme \/ bâtons/,
  deuxVariables: /^Tableau à deux variables/,
  dichotomie: /^Tableau de dichotomie/,
  composition: /^Chaîne de composition/,
  solutions: /^Solutions sur le cercle/,
  multiplicatif: /^Principe multiplicatif/,
  cadre: /^Cadre du cours/,
}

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

  // ---------- menu ----------
  await o.ouvrirMenu()
  const noms = await page.locator('.menu-gabarit .gabarit-item .gabarit-item-nom').allTextContents()
  verifier(noms.length === 23, `Menu : vingt-trois gabarits (${noms.length})`)
  const groupes = await page.locator('.menu-gabarit .gabarit-groupe-titre').allTextContents()
  verifier(groupes.join('|') === 'Fonctions et algèbre|Statistique et probabilités|Géométrie et nombres|Autres', `Menu : quatre groupes titrés (${groupes.join(' | ')})`)
  for (const [g, attendus] of [
    ['Fonctions et algèbre', ['Tableau de signes', 'Tableau de variations', 'Tableau de valeurs', 'Grille de Horner', 'Chaîne de composition', 'Tableau de dichotomie']],
    ['Statistique et probabilités', ['Tableau statistique', 'Histogramme / bâtons', 'Tableau à deux variables', 'Boîte à moustaches', 'Tableau à double entrée', 'Tableau de la loi de X', 'Arbre de probabilités', 'Diagramme de Venn', 'Triangle de Pascal', 'Principe multiplicatif']],
    ['Géométrie et nombres', ['Droite graduée', 'Triangle annoté', 'Cercle trigonométrique', 'Solutions sur le cercle', 'Plan de Gauss']],
    ['Autres', ['Tableau libre', 'Cadre du cours']],
  ]) {
    const l = await page.locator(`.gabarit-groupe[aria-label="${g}"] .gabarit-item-nom`).allTextContents()
    verifier(l.join('|') === attendus.join('|'), `Menu : groupe « ${g} » (${l.join(', ')})`)
  }
  verifier((await page.locator('.menu-gabarit .pastille-nouveau').count()) === 16, `Menu : pastille « nouveau » sur les seize nouveaux (${await page.locator('.menu-gabarit .pastille-nouveau').count()})`)
  verifier((await pluspetiteCible(page, '.menu-gabarit button')) >= 44, 'Menu : cibles ≥ 44 px')
  verifier(await dansFenetre(page, '.menu-gabarit'), 'Menu dans la fenêtre')
  const colonnes = await page.evaluate(() => new Set([...document.querySelectorAll('.gabarit-groupe[aria-label="Statistique et probabilités"] .gabarit-item')].map((e) => Math.round(e.getBoundingClientRect().left))).size)
  verifier(colonnes === 3, `Menu : trois colonnes par groupe à 1 280 × 720 (${colonnes})`)
  const menuDim = await page.evaluate(() => {
    const m = document.querySelector('.menu-gabarit')
    const items = m.querySelectorAll('.gabarit-item')
    const r = items[items.length - 1].getBoundingClientRect()
    const b = m.getBoundingClientRect()
    return { bas: Math.round(r.bottom), menu: Math.round(b.bottom), defile: m.scrollHeight - m.clientHeight, large: m.scrollWidth - m.clientWidth }
  })
  verifier(menuDim.bas <= menuDim.menu && menuDim.large <= 1, `Menu : tous les gabarits visibles sans défiler en largeur (${JSON.stringify(menuDim)})`)
  const debordeNom = await page.evaluate(() => [...document.querySelectorAll('.gabarit-item-nom')].filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent))
  verifier(debordeNom.length === 0, `Menu : aucun nom coupé (${debordeNom.join(', ')})`)
  await capture(page, CAPTURES, '01-menu')
  for (const t of NOUVEAUX) {
    await page.getByRole('radio', { name: NOMS[t] }).click()
    verifier((await page.locator(`.gabarit-apercu .gabarit--${t}`).count()) === 1, `Menu : aperçu réel (${t})`)
  }
  await page.getByRole('radio', { name: NOMS.cadre }).click()
  await page.getByRole('radio', { name: 'Méthode' }).click()
  verifier((await page.locator('.gabarit-apercu .gabarit--cadre svg text', { hasText: 'Méthode' }).count()) === 1, 'Menu : cadre « Méthode » dans l’aperçu')
  await page.getByRole('radio', { name: 'Définition' }).click()
  await capture(page, CAPTURES, '01-menu-cadre')
  await page.getByRole('radio', { name: NOMS.histogramme }).click()
  await capture(page, CAPTURES, '01-menu-histogramme')
  await page.locator('.blanc-gabarit').first().click()
  await page.waitForTimeout(200)

  // ---------- histogramme ----------
  await o.poser(NOMS.histogramme)
  verifier((await o.compte('.gabarit--histogramme')) === 1, 'Histogramme : posé')
  verifier((await o.compte('.gabarit--histogramme .gabarit-case[data-case]')) === 12, `Histogramme : 12 cases (axes, 5 bornes, effectifs) (${await o.compte('.gabarit--histogramme .gabarit-case[data-case]')})`)
  verifier((await o.compte('.gabarit--histogramme svg rect[stroke="#1d52a8"]')) === 0, 'Histogramme : aucune barre tant que rien n’est tapé')
  await o.deselectionner()
  await capture(page, CAPTURES, '02-histogramme-vide', SCENE)
  for (const [id, v] of [
    ['b-0', '0'],
    ['b-1', '2'],
    ['b-2', '4'],
    ['b-3', '6'],
    ['b-4', '8'],
    ['n-0', '6'],
    ['n-1', '7'],
    ['n-2', '4'],
    ['n-3', '3'],
  ])
    await o.remplir(id, v)
  verifier(await dansFenetre(page, '.gabarit-clavier') && (await pasSousBarre(page)), 'Histogramme : petit clavier dans la fenêtre, pas sous la petite barre')
  await o.fermerClavier()
  const hauteurs = await page.evaluate(() => [...document.querySelectorAll('.gabarit--histogramme svg rect[stroke="#1d52a8"]')].map((r) => Math.round(Number(r.getAttribute('height')))))
  verifier(hauteurs.join(',') === '180,210,120,90', `Histogramme : quatre barres dessinées aux effectifs tapés (${hauteurs.join(', ')})`)
  await o.remplir('n-1', 'sept')
  await o.fermerClavier()
  verifier((await o.compte('.gabarit--histogramme svg rect[stroke="#1d52a8"]')) === 3 && (await o.tex('.gabarit--histogramme [data-etiquette="etq-message"]')).includes('sept'), 'Histogramme : effectif illisible → pas de barre, message clair')
  await page.keyboard.press('Control+z')
  await page.waitForTimeout(200)
  verifier((await o.compte('.gabarit--histogramme svg rect[stroke="#1d52a8"]')) === 4, 'Histogramme : Ctrl+Z remet « 7 » et sa barre')
  await o.selectionner('n-0')
  await page.getByRole('button', { name: 'Polygone cumulé' }).click()
  await page.waitForTimeout(200)
  verifier((await o.tex('.gabarit--histogramme [data-etiquette="etq-message"]')).includes('montent jusqu'), 'Histogramme : cumuls au-dessus de l’axe → message, pas de polygone')
  await page.getByRole('button', { name: /^Axe : jusqu/ }).click()
  await page.getByRole('textbox', { name: 'Haut de l’axe vertical' }).fill('20')
  await page.getByRole('textbox', { name: 'Pas des graduations de l’axe vertical' }).fill('2')
  await page.getByRole('button', { name: 'Appliquer' }).click()
  await page.waitForTimeout(250)
  verifier((await o.compte('.gabarit--histogramme svg path[stroke="#b65c1f"]')) === 1, 'Histogramme : axe jusqu’à 20 → polygone des effectifs cumulés')
  const cum = await Promise.all([0, 1, 2, 3].map((j) => o.tex(`.gabarit--histogramme [data-etiquette="cum-${j}"]`)))
  verifier(cum.join(',') === '6,13,17,20' && (await o.compte('.gabarit--histogramme [data-etiquette^="cum-"].calcule')) === 4, `Histogramme : effectifs cumulés en gris « calculé » (${cum.join(', ')})`)
  await o.deselectionner()
  await capture(page, CAPTURES, '02-histogramme-rempli', SCENE)
  await o.selectionner('n-0')
  await page.getByRole('button', { name: 'Forme : histogramme' }).click()
  await page.waitForTimeout(200)
  verifier((await o.compte('.gabarit--histogramme svg rect[fill="#1d52a8"]')) === 4 && (await o.tex('.gabarit--histogramme [data-case="n-1"]')) === '7', 'Histogramme : forme « bâtons » — quatre bâtons, effectifs gardés')
  verifier((await o.compte('.gabarit--histogramme [data-case="v-0"]')) === 1, 'Bâtons : ligne des valeurs xᵢ')
  await o.remplir('v-0', '3')
  await o.remplir('v-1', '5')
  await o.remplir('v-2', '7')
  await o.remplir('v-3', '12')
  await o.fermerClavier()
  await o.deselectionner()
  await capture(page, CAPTURES, '02-batons-rempli', SCENE)
  // Déplacer, agrandir, annuler.
  await o.selectionner('n-0')
  const avantDep = await o.boite('.objet-pose.choisi')
  const dep = await o.boite('.objet-deplacer')
  await glisserEcran(page, [dep.x + dep.width / 2, dep.y + dep.height / 2], [dep.x + dep.width / 2 + 60, dep.y + dep.height / 2 + 30])
  const apresDep = await o.boite('.objet-pose.choisi')
  verifier(apresDep && Math.abs(apresDep.x - avantDep.x - 60) < 4 && Math.abs(apresDep.y - avantDep.y - 30) < 4, `Histogramme : déplacé (${Math.round(apresDep?.x - avantDep.x)}, ${Math.round(apresDep?.y - avantDep.y)})`)
  const coin = await o.boite('.objet-poignee[data-coin="00"]')
  await glisserEcran(page, [coin.x + coin.width / 2, coin.y + coin.height / 2], [coin.x + coin.width / 2 + 80, coin.y + coin.height / 2 + 40])
  const reduit = await o.boite('.objet-pose.choisi')
  verifier(reduit && reduit.width < apresDep.width - 30, `Histogramme : réduit (${Math.round(apresDep.width)} → ${Math.round(reduit?.width)} px)`)
  await page.keyboard.press('Control+z')
  await page.waitForTimeout(200)
  const defait = await o.boite('.objet-pose')
  verifier(defait && Math.abs(defait.width - apresDep.width) < 3, 'Histogramme : Ctrl+Z défait la réduction')
  await o.deselectionner()

  // ---------- tableau à deux variables ----------
  await o.nouvellePage()
  await o.poser(NOMS.deuxVariables)
  verifier((await o.compte('.gabarit--deuxVariables .gabarit-case[data-case]')) === 27, `Deux variables : 27 cases (4 en-têtes, 5 points, ligne Σ) (${await o.compte('.gabarit--deuxVariables .gabarit-case[data-case]')})`)
  verifier((await o.tex('.gabarit--deuxVariables [data-etiquette="t-x"]')) === '\\Sigma', 'Deux variables : ligne Σ')
  await o.deselectionner()
  await capture(page, CAPTURES, '03-deux-variables-vide', SCENE)
  for (const [i, x, y] of [
    [0, '1', '2'],
    [1, '2', '3'],
    [2, '3', '5'],
  ]) {
    await o.remplir(`c-x-${i}`, x)
    await o.remplir(`c-y-${i}`, y)
  }
  await o.remplir('c-xy-0', '2')
  await o.remplir('c-x2-0', '1')
  await page.getByRole('button', { name: 'au carré' }).click()
  verifier((await page.locator('.clavier-champ').inputValue()) === '1²', 'Deux variables : rangée « maths » du petit clavier (²)')
  await o.remplir('c-x2-0', '1')
  await o.fermerClavier()
  verifier((await o.tex('.gabarit--deuxVariables [data-case="t-xy"]')) === '', 'Deux variables : Σ jamais calculée')
  await page.getByRole('button', { name: '+ ligne' }).click()
  await page.waitForTimeout(150)
  verifier((await o.compte('.gabarit--deuxVariables [data-case="c-x-5"]')) === 1, 'Deux variables : « + ligne » = un point de plus')
  await o.deselectionner()
  await capture(page, CAPTURES, '03-deux-variables-rempli', SCENE)
  await o.selectionner('c-x-0')
  await page.getByRole('button', { name: /^Tourner le tableau/ }).click()
  await page.waitForTimeout(250)
  const t0 = await o.boite('.gabarit--deuxVariables [data-case="c-x-0"]')
  const t1 = await o.boite('.gabarit--deuxVariables [data-case="c-x-1"]')
  verifier(t0 && t1 && Math.abs(t0.y - t1.y) < 2 && t1.x > t0.x && (await o.tex('.gabarit--deuxVariables [data-case="c-y-2"]')) === '5', 'Deux variables : tourné (une colonne par point), cases gardées')
  await page.keyboard.press('Control+z')
  await page.waitForTimeout(200)
  await o.deselectionner()

  // ---------- tableau de dichotomie ----------
  await o.nouvellePage()
  await o.poser(NOMS.dichotomie)
  verifier((await o.compte('.gabarit--dichotomie .gabarit-case[data-case]')) === 32, `Dichotomie : 32 cases (f, intervalle, 6 en-têtes, 4 étapes) (${await o.compte('.gabarit--dichotomie .gabarit-case[data-case]')})`)
  await o.deselectionner()
  await capture(page, CAPTURES, '04-dichotomie-vide', SCENE)
  for (const [id, v] of [
    ['fx', 'x³ + x − 1'],
    ['i0', '[0 ; 1]'],
    ['a-0', '0'],
    ['b-0', '1'],
    ['m-0', '0,5'],
    ['fm-0', '-0,375'],
  ])
    await o.remplir(id, v)
  await o.remplir('s-0', '')
  await page.getByRole('button', { name: 'signe moins' }).click()
  await o.remplir('int-0', ']0,5 ; 1]')
  await o.fermerClavier()
  verifier((await o.tex('.gabarit--dichotomie [data-case="s-0"]')) === '-' && (await o.tex('.gabarit--dichotomie [data-case="fm-0"]')).includes('0{,}375'), 'Dichotomie : signe et f(m) tapés')
  verifier((await o.tex('.gabarit--dichotomie [data-case="a-1"]')) === '' && (await o.tex('.gabarit--dichotomie [data-case="m-1"]')) === '', 'Dichotomie : rien n’est calculé (étape suivante vide)')
  await page.getByRole('button', { name: '+ ligne' }).click()
  await page.getByRole('button', { name: 'Colonne b − a' }).click()
  await page.waitForTimeout(150)
  verifier((await o.compte('.gabarit--dichotomie [data-case="int-4"]')) === 1 && (await o.compte('.gabarit--dichotomie [data-case="lg-0"]')) === 1, 'Dichotomie : « + ligne » (étape 5) et colonne b − a')
  await page.keyboard.press('Control+z')
  await page.waitForTimeout(150)
  verifier((await o.compte('.gabarit--dichotomie [data-case="lg-0"]')) === 0 && (await o.tex('.gabarit--dichotomie [data-case="s-0"]')) === '-', 'Dichotomie : Ctrl+Z retire la colonne, contenu gardé')
  verifier((await pluspetiteCible(page, '.objet-barre button')) >= 44 && (await dansFenetre(page, '.objet-barre')), 'Dichotomie : petite barre dans la fenêtre, boutons ≥ 44 px')
  await o.deselectionner()
  await capture(page, CAPTURES, '04-dichotomie-rempli', SCENE)

  // ---------- chaîne de composition ----------
  await o.nouvellePage()
  await o.poser(NOMS.composition)
  verifier((await o.compte('.gabarit--composition .gabarit-case[data-case]')) === 11, `Composition : 11 cases (${await o.compte('.gabarit--composition .gabarit-case[data-case]')})`)
  verifier((await o.tex('.gabarit--composition [data-etiquette="etq-e2"]')) === 'f(g(x))' && (await o.tex('.gabarit--composition [data-etiquette="etq-compo"]')) === '(f \\circ g)(x) =', 'Composition : x → g → g(x) → f → f(g(x)), « (f∘g)(x) = »')
  await o.deselectionner()
  await capture(page, CAPTURES, '05-composition-vide', SCENE)
  for (const [id, v] of [
    ['e-0', '2'],
    ['e-1', '5'],
    ['e-2', '26'],
    ['expr-0', 'x² + 1'],
    ['dom-0', 'ℝ'],
    ['expr-1', 'x² + 1'],
    ['compo', '(x² + 1)² + 1'],
  ])
    await o.remplir(id, v)
  await o.fermerClavier()
  verifier((await o.tex('.gabarit--composition [data-case="expr-0"]')).includes('^{2}'), 'Composition : expression tapée (KaTeX)')
  await page.getByRole('button', { name: 'Ordre : f∘g' }).click()
  await page.waitForTimeout(150)
  verifier((await o.tex('.gabarit--composition [data-etiquette="etq-e2"]')) === 'g(f(x))' && (await o.tex('.gabarit--composition [data-case="e-1"]')) === '5', 'Composition : ordre g∘f — noms symboliques suivent, cases gardées')
  await page.keyboard.press('Control+z')
  await page.waitForTimeout(150)
  verifier((await o.tex('.gabarit--composition [data-etiquette="etq-e2"]')) === 'f(g(x))', 'Composition : Ctrl+Z revient à f∘g')
  await o.remplir('nom-1', 'h')
  await o.fermerClavier()
  verifier((await o.tex('.gabarit--composition [data-etiquette="etq-compo"]')) === '(h \\circ g)(x) =', 'Composition : machine renommée → « (h∘g)(x) = »')
  await o.remplir('nom-1', 'f')
  await o.fermerClavier()
  await o.deselectionner()
  await capture(page, CAPTURES, '05-composition-rempli', SCENE)

  // ---------- solutions sur le cercle ----------
  await o.nouvellePage()
  await o.poser(NOMS.solutions)
  verifier((await o.compte('.gabarit--solutions')) === 1 && (await o.compte('.cercle-editeur[aria-label="Solutions sur le cercle"]')) === 1, 'Solutions : posé, panneau à côté')
  verifier((await o.compte('.gabarit--solutions .gabarit-poignee')) === 0 && (await o.compte('.gabarit--solutions [data-case="x2"]')) === 1, 'Solutions : pas de point tant que α n’est pas tapé ; cases « x = … + k·360° »')
  verifier(await dansFenetre(page, '.cercle-editeur') && (await pluspetiteCible(page, '.cercle-editeur button')) >= 44, 'Solutions : panneau dans la fenêtre, cibles ≥ 44 px')
  await o.deselectionner()
  await capture(page, CAPTURES, '06-solutions-vide', SCENE)
  await o.selectionner('x1')
  await page.getByRole('textbox', { name: 'Angle α en degrés' }).fill('30')
  await page.keyboard.press('Enter')
  await page.waitForTimeout(200)
  verifier((await o.compte('.gabarit--solutions .gabarit-poignee')) === 1 && (await o.tex('.gabarit--solutions [data-etiquette="etq-p2"]')) === '180^{\\circ} - \\alpha', 'Solutions : α = 30° → second point 180° − α placé')
  await o.remplir('va', '1/2')
  await o.remplir('x1', '30°')
  await o.remplir('x2', '150°')
  await o.fermerClavier()
  verifier((await o.tex('.gabarit--solutions [data-case="x2"]')) === '150^{\\circ}', 'Solutions : solutions tapées par la classe (jamais calculées)')
  await o.deselectionner()
  await capture(page, CAPTURES, '06-solutions-rempli', SCENE)
  await o.selectionner('x1')
  await page.getByRole('button', { name: 'cos x = cos α' }).click()
  await page.waitForTimeout(200)
  verifier((await o.tex('.gabarit--solutions [data-etiquette="etq-p2"]')) === '-\\alpha' && (await o.tex('.gabarit--solutions [data-case="x2"]')) === '150^{\\circ}', 'Solutions : équation cos → second point −α, cases gardées')
  await page.getByRole('button', { name: 'tan x = tan α' }).click()
  await page.waitForTimeout(200)
  verifier((await o.compte('.gabarit--solutions [data-case="x2"]')) === 0 && (await o.tex('.gabarit--solutions [data-etiquette="etq-k1"]')) === '+ k \\cdot 180^{\\circ}', 'Solutions : tangente → une seule famille « + k·180° »')
  await capture(page, CAPTURES, '06-solutions-tangente', SCENE)
  await page.keyboard.press('Control+z')
  await page.keyboard.press('Control+z')
  await page.waitForTimeout(200)
  verifier((await o.tex('.gabarit--solutions [data-etiquette="etq-eq"]')) === '\\sin x = \\sin \\alpha', 'Solutions : Ctrl+Z revient au sinus')
  // Glisser le point α jusqu'à 45°.
  const geo = await page.evaluate(() => {
    const g = document.querySelector('.gabarit--solutions')
    const r = g.getBoundingClientRect()
    const k = r.width / g.offsetWidth
    const p = g.querySelector('.gabarit-poignee').getBoundingClientRect()
    return { cx: r.left + 340 * k, cy: r.top + 290 * k, R: 210 * k, px: p.left + p.width / 2, py: p.top + p.height / 2 }
  })
  await glisserEcran(page, [geo.px, geo.py], [geo.cx + geo.R * Math.cos(Math.PI / 4), geo.cy - geo.R * Math.sin(Math.PI / 4)])
  verifier((await page.getByRole('textbox', { name: 'Angle α en degrés' }).inputValue()) === '45', `Solutions : point α glissé, accroché à 45° (${await page.getByRole('textbox', { name: 'Angle α en degrés' }).inputValue()})`)
  await page.keyboard.press('Control+z')
  await page.waitForTimeout(200)
  verifier((await page.getByRole('textbox', { name: 'Angle α en degrés' }).inputValue()) === '30', 'Solutions : Ctrl+Z ramène α à 30°')
  await o.deselectionner()

  // ---------- principe multiplicatif ----------
  await o.nouvellePage()
  await o.poser(NOMS.multiplicatif)
  verifier((await o.compte('.gabarit--multiplicatif .gabarit-case[data-case]')) === 7, 'Multiplicatif : 3 cases, 3 nombres de choix, produit')
  await o.deselectionner()
  await capture(page, CAPTURES, '07-multiplicatif-vide', SCENE)
  await page.locator('.gabarit--multiplicatif [data-case="s-0"]').click()
  await page.waitForTimeout(150)
  await o.fermerClavier()
  await page.getByRole('button', { name: 'Libellés des étapes' }).click()
  await page.getByRole('button', { name: '+ colonne' }).click()
  await page.waitForTimeout(150)
  verifier((await o.compte('.gabarit--multiplicatif [data-case="e-3"]')) === 1 && (await o.compte('.gabarit--multiplicatif [data-case="n-3"]')) === 1, 'Multiplicatif : libellés et une case de plus (4)')
  for (const [id, v] of [
    ['e-0', '1er chiffre'],
    ['e-1', '2e chiffre'],
    ['e-2', '3e chiffre'],
    ['e-3', '4e chiffre'],
    ['n-0', '9'],
    ['n-1', '10'],
    ['n-2', '10'],
    ['n-3', '10'],
    ['p', '9000'],
  ])
    await o.remplir(id, v)
  await o.fermerClavier()
  verifier((await o.tex('.gabarit--multiplicatif [data-case="p"]')) === '9000', 'Multiplicatif : produit tapé par la classe')
  await o.deselectionner()
  await capture(page, CAPTURES, '07-multiplicatif-rempli', SCENE)

  // ---------- cadre du cours ----------
  await o.nouvellePage()
  await o.poser(NOMS.cadre)
  verifier((await o.compte('.gabarit--cadre .gabarit-case[data-case]')) === 4, 'Cadre : titre et trois lignes')
  verifier((await o.compte('.gabarit--cadre svg text', { hasText: 'Définition' })) === 1 || (await page.locator('.gabarit--cadre svg text', { hasText: 'Définition' }).count()) === 1, 'Cadre : « Définition » écrit')
  await o.deselectionner()
  await capture(page, CAPTURES, '08-cadre-vide', SCENE)
  await o.remplir('titre', 'Théorème de Pythagore')
  // 13/12/2026 : le cadre s'écrit comme une zone de texte (éditeur du cadre, plus le petit clavier des signes).
  verifier((await o.compte('.editeur-cadre')) === 1 && (await o.compte('.gabarit-clavier [aria-label="signe moins"]')) === 0, 'Cadre : éditeur de texte (pas le petit clavier des signes)')
  await o.remplir('t-0', 'Dans un triangle rectangle,')
  await o.remplir('t-1', 'le carré de l’hypoténuse vaut')
  await o.remplir('t-2', 'a^2 = b^2 + c^2')
  await page.getByRole('button', { name: 'Formule', exact: true }).click()
  await o.fermerClavier()
  const gauche = await page.evaluate(() => {
    const c = document.querySelector('.gabarit--cadre [data-case="t-0"]').getBoundingClientRect()
    const m = document.querySelector('.gabarit--cadre [data-case="t-0"] > *').getBoundingClientRect()
    return Math.round(m.left - c.left)
  })
  verifier(gauche >= 0 && gauche < 30, `Cadre : lignes alignées à gauche (${gauche} px)`)
  await page.getByRole('button', { name: 'Cadre : Définition' }).click()
  await page.waitForTimeout(150)
  verifier((await page.locator('.gabarit--cadre svg text', { hasText: 'Propriété' }).count()) === 1 && (await o.tex('.gabarit--cadre [data-case="t-2"]')).includes('^2'), 'Cadre : « Propriété », texte gardé')
  await page.getByRole('button', { name: '+ ligne' }).click()
  await page.waitForTimeout(150)
  verifier((await o.compte('.gabarit--cadre [data-case="t-3"]')) === 1, 'Cadre : « + ligne »')
  await page.keyboard.press('Control+z')
  await page.waitForTimeout(150)
  await o.deselectionner()
  await capture(page, CAPTURES, '08-cadre-rempli', SCENE)
  verifier(erreurs.length === 0, `Aucune erreur avant le rechargement (${erreurs.slice(0, 3).join(' | ')})`)

  // ---------- pastilles « nouveau » retirées après la pose ----------
  await o.ouvrirMenu()
  verifier((await page.locator('.menu-gabarit .pastille-nouveau').count()) === 9, `Menu : pastilles des sept posés retirées (${await page.locator('.menu-gabarit .pastille-nouveau').count()} restantes)`)
  await page.locator('.blanc-gabarit').first().click()

  // ---------- rechargement ----------
  await page.waitForTimeout(900)
  const avant = await lireConserve(page, CLE)
  const types = (d) => (d?.pages ?? []).flatMap(([, l]) => l).filter((e) => e.genre === 'gabarit').map((e) => e.type).sort().join(',')
  verifier(types(avant) === [...NOUVEAUX].sort().join(','), `Conservation : sept gabarits (${types(avant)})`)
  const solAvant = (avant?.pages ?? []).flatMap(([, l]) => l).find((e) => e.type === 'solutions')
  const histAvant = (avant?.pages ?? []).flatMap(([, l]) => l).find((e) => e.type === 'histogramme')
  verifier(solAvant?.angle === '30' && solAvant.r.equationCercle === 'sin' && histAvant?.r.maxHisto === 20 && histAvant.r.cumulHisto === true, 'Conservation : angle, équation, axe et option du polygone')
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
    histogramme: ['[data-case="n-1"]', '7'],
    deuxVariables: ['[data-case="c-y-2"]', '5'],
    dichotomie: ['[data-case="s-0"]', '-'],
    composition: ['[data-case="e-2"]', '26'],
    solutions: ['[data-case="x2"]', '150^{\\circ}'],
    multiplicatif: ['[data-case="p"]', '9000'],
    cadre: ['[data-case="t-2"]', 'a^2 = b^2 + c^2'],
  }
  for (let i = 0; i < 9; i++) {
    for (const t of NOUVEAUX) if ((await o.compte(`.projection-scene--principale .gabarit--${t}`)) && (await o.tex(`.projection-scene--principale .gabarit--${t} ${attendus[t][0]}`)) === attendus[t][1]) vus.add(t)
    const prec = page.getByRole('button', { name: 'Page blanche précédente' })
    if ((await prec.count()) === 0 || (await prec.isDisabled())) break
    await prec.click()
    await page.waitForTimeout(300)
  }
  verifier(vus.size === 7, `Rechargement : les sept gabarits redessinés avec leur contenu (${[...vus].join(', ')})`)
  verifier((await o.compte('.projection-scene--principale .gabarit--histogramme svg path[stroke="#b65c1f"]')) <= 1, 'Rechargement : histogramme relu')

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
    verifier(n >= 7, `PDF relu : ${n} page(s) rendue(s) en PNG`)
    const dPptx = join(CAPTURES, 'export-pptx')
    await mkdir(dPptx, { recursive: true })
    execFileSync('unzip', ['-o', '-q', join(CAPTURES, 'export.pptx'), 'ppt/*', '-d', dPptx])
    const m = (await readdir(join(dPptx, 'ppt', 'media'))).length
    verifier(m > 0, `PowerPoint relu : ${m} image(s) extraite(s)`)
    const xml = execFileSync('sh', ['-c', `cat ${join(dPptx, 'ppt')}/slides/*.xml ${join(dPptx, 'ppt')}/notesSlides/*.xml 2>/dev/null; true`]).toString()
    const absents = ['Histogramme / bâtons', 'Tableau à deux variables', 'Tableau de dichotomie', 'Chaîne de composition', 'Solutions sur le cercle', 'Principe multiplicatif', 'Cadre du cours'].filter((x) => !xml.includes(x))
    verifier(absents.length === 0, `PowerPoint : les sept gabarits nommés (texte de remplacement) (absents : ${absents.join(', ')})`)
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
    await t.ouvrirMenu(NOMS.histogramme)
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
    verifier(atteint, `${nom} : dernier gabarit du menu (Cadre du cours) atteignable`)
    await p.evaluate(() => (document.querySelector('.menu-gabarit').scrollTop = 0))
    await capture(p, CAPTURES, `09-menu-${nom}`)
    await p.getByRole('button', { name: 'Poser sur la page' }).click()
    await p.waitForTimeout(400)
    verifier((await t.compte('.gabarit--histogramme')) === 1, `${nom} : histogramme posé`)
    verifier(await dansFenetre(p, '.objet-barre'), `${nom} : petite barre dans la fenêtre`)
    await t.remplir('n-0', '5')
    verifier(await dansFenetre(p, '.gabarit-clavier'), `${nom} : clavier dans la fenêtre`)
    await t.fermerClavier()
    await t.deselectionner()
    await t.nouvellePage()
    await t.poser(NOMS.cadre)
    await t.remplir('t-0', 'Une fonction f est continue en a si')
    verifier(await dansFenetre(p, '.gabarit-clavier'), `${nom} : clavier du cadre (quatre rangées) dans la fenêtre`)
    verifier((await pluspetiteCible(p, '.clavier-touche')) >= 44, `${nom} : touches ≥ 44 px`)
    await capture(p, CAPTURES, `09-cadre-clavier-${nom}`)
    await t.fermerClavier()
    await t.deselectionner()
    await t.nouvellePage()
    await t.poser(NOMS.solutions)
    verifier(await dansFenetre(p, '.cercle-editeur'), `${nom} : panneau des solutions dans la fenêtre`)
    await capture(p, CAPTURES, `09-solutions-${nom}`)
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
    await t.ouvrirMenu(NOMS.histogramme)
    const debordeProf = await prof.evaluate(() => {
      const m = document.querySelector('.menu-gabarit')
      return m.scrollWidth - m.clientWidth
    })
    verifier(debordeProf <= 1 && (await pluspetiteCible(prof, '.menu-gabarit button')) >= 44, `Deux écrans : menu de la vue du professeur sans défilement en largeur, cibles ≥ 44 px (${debordeProf})`)
    await capture(prof, CAPTURES, '10-deux-ecrans-menu-prof')
    await prof.getByRole('button', { name: 'Poser sur la page' }).click()
    await prof.waitForTimeout(400)
    await t.remplir('n-0', '6')
    await t.remplir('n-1', '3')
    await t.fermerClavier()
    await prof.waitForTimeout(700)
    verifier((await ct.compte('.gabarit--histogramme svg rect[stroke="#1d52a8"]')) === 2, 'Deux écrans : barres dessinées au tableau de la classe')
    verifier((await classe.locator('.objet-barre, .gabarit-clavier').count()) === 0, 'Deux écrans : barre et clavier restent chez le professeur')
    await t.deselectionner()
    await t.nouvellePage()
    await t.poser(NOMS.solutions)
    await prof.getByRole('textbox', { name: 'Angle α en degrés' }).fill('60')
    await prof.keyboard.press('Enter')
    await prof.waitForTimeout(800)
    verifier((await ct.tex('.gabarit--solutions [data-etiquette="etq-p2"]')) === '180^{\\circ} - \\alpha' && (await ct.tex('.gabarit--solutions [data-etiquette="etq-angle"]')).includes('60'), 'Deux écrans : α et le second point reçus au tableau')
    verifier((await classe.locator('.cercle-editeur').count()) === 0, 'Deux écrans : le panneau reste chez le professeur')
    await capture(prof, CAPTURES, '10-deux-ecrans-prof')
    await capture(classe, CAPTURES, '10-deux-ecrans-classe')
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
