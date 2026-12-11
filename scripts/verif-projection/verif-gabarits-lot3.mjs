/*
 * Vérification Playwright du lot 3 des gabarits de « projection 3 » (11/12/2026) : arbre de probabilités plus grand (3 × 3,
 * 4 niveaux, case « produit » en option, nœuds repliés), diagramme de Venn avec probabilités (n / N comme le tableau à double
 * entrée), droite graduée à 1–3 droites superposées (nom de chaque condition, dernière droite « ∩ » / « ∪ » vide) — réglages
 * d'avant identiques, pose, petit clavier, annuler, déplacer / agrandir, rechargement, export PDF + PowerPoint relus,
 * tablette (menu, boutons « − / + »), thème sombre, deux écrans ; captures avant / après pour le professeur.
 * NON importé par l'application.
 * Usage : node scripts/verif-projection/verif-gabarits-lot3.mjs <build> <dossier des captures>
 */
import { execFileSync } from 'node:child_process'
import { mkdir, readdir, stat, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { BASE, capture, compteur, contexte, dansFenetre, lireConserve, navigateur, pluspetiteCible, projeter, serveur } from './commun.mjs'

const [, , BUILD, CAPTURES = 'captures-gabarits-lot3'] = process.argv
if (!BUILD) {
  console.error('Usage : node scripts/verif-projection/verif-gabarits-lot3.mjs <build> <captures>')
  process.exit(1)
}
await mkdir(CAPTURES, { recursive: true })
const { verifier, bilan } = compteur()
const srv = await serveur(BUILD)
const browser = await navigateur()
const CHAPITRE = '/6e-6h/coniques/projeter?etapes=excentricite'
const CLE = '6e-6h/coniques'
const SCENE = '.projection-scene--principale .projection-scene-cadre'
const NOMS = { arbre: /^Arbre de probabilités/, venn: /^Diagramme de Venn/, droite: /^Droite graduée/ }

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
    /** Règle un « Pas » du menu à la valeur voulue. */
    async regler(nom, valeur) {
      for (let i = 0; i < 12; i++) {
        const v = Number(await page.locator(`.gabarit-pas[aria-label="${nom}"] b`).textContent())
        if (v === valeur) return
        await page.getByRole('button', { name: `${nom} : ${v < valeur ? 'un de plus' : 'un de moins'}` }).click()
      }
    },
    async poserMenu() {
      await page.getByRole('button', { name: 'Poser sur la page' }).click()
      await page.waitForTimeout(400)
    },
    async poser(nom) {
      await o.ouvrirMenu(nom)
      await o.poserMenu()
    },
    async nouvellePage() {
      await o.deselectionner()
      await page.mouse.move(640, 400)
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

async function glisserEcran(page, [x0, y0], [x1, y1], pas = 10) {
  await page.mouse.move(x0, y0)
  await page.mouse.down()
  for (let i = 1; i <= pas; i++) await page.mouse.move(x0 + ((x1 - x0) * i) / pas, y0 + ((y1 - y0) * i) / pas)
  await page.mouse.up()
  await page.waitForTimeout(250)
}

/** Le gabarit tient dans la scène (sous la petite barre, au-dessus de la barre du bas). */
const dansScene = (page, s) =>
  page.evaluate((s) => {
    const r = document.querySelector(s)?.getBoundingClientRect()
    const c = document.querySelector('.projection-scene--principale .projection-scene-cadre')?.getBoundingClientRect()
    return !!r && !!c && r.left >= c.left - 1 && r.right <= c.right + 1 && r.top >= c.top - 1 && r.bottom <= c.bottom + 1
  }, s)
/** Plus petite taille de texte RÉELLE (px à l'écran) des cases d'un gabarit. */
const plusPetitTexte = (page, s) =>
  page.evaluate((s) => {
    let m = Infinity
    for (const e of document.querySelectorAll(`${s} .gabarit-case`)) {
      const k = e.getBoundingClientRect().height / e.offsetHeight
      m = Math.min(m, parseFloat(getComputedStyle(e).fontSize) * k)
    }
    return Math.round(m * 10) / 10
  }, s)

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
  await o.ouvrirMenu(NOMS.arbre)
  const noms = await page.locator('.menu-gabarit .gabarit-item .gabarit-item-nom').allTextContents()
  verifier(noms.length === 23, `Menu : toujours vingt-trois gabarits (${noms.length})`)
  verifier((await page.locator('.menu-gabarit .pastille-nouveau').count()) === 16, `Menu : seize pastilles « nouveau », inchangées (${await page.locator('.menu-gabarit .pastille-nouveau').count()})`)
  await o.regler('Niveaux', 2)
  await o.regler('Branches', 2)
  verifier((await o.compte('.gabarit-apercu .gabarit--arbre .gabarit-case')) === 16, 'Menu : arbre 2 × 2 par défaut (16 cases dans l’aperçu)')
  await o.regler('Branches', 3)
  await o.regler('Niveaux', 3)
  verifier(Number(await page.locator('.gabarit-pas[aria-label="Niveaux"] b').textContent()) === 3 && Number(await page.locator('.gabarit-pas[aria-label="Branches"] b').textContent()) === 3, 'Menu : 3 × 3 permis')
  verifier(await page.getByRole('button', { name: 'Niveaux : un de plus' }).isDisabled(), 'Menu : 3 branches → pas de 4e niveau (81 chemins refusés)')
  verifier((await o.compte('.gabarit-apercu .gabarit--arbre .gabarit-case')) === 105, `Menu : aperçu réel 3 × 3 (${await o.compte('.gabarit-apercu .gabarit--arbre .gabarit-case')} cases)`)
  verifier((await page.locator('.gabarit-reglages .gabarit-aide').textContent()).includes('27 chemins'), 'Menu : « 27 chemins » et l’aide « − » dite')
  verifier(await dansFenetre(page, '.menu-gabarit'), 'Menu dans la fenêtre')
  const poserVisible = await page.evaluate(() => {
    const r = document.querySelector('.gabarit-poser').getBoundingClientRect()
    return r.bottom <= innerHeight + 1
  })
  verifier(poserVisible, 'Menu : « Poser sur la page » visible')
  await capture(page, CAPTURES, '01-menu-arbre-3x3')
  await page.getByRole('radio', { name: NOMS.venn }).click()
  await page.getByRole('radio', { name: 'Chaque zone divisée par l’effectif total N' }).click()
  verifier((await page.locator('.gabarit-apercu .gabarit--venn [data-etiquette="etq-n"]').count()) === 1, 'Menu : Venn « Probabilités » dans l’aperçu')
  await capture(page, CAPTURES, '01-menu-venn-probabilites')
  await page.getByRole('radio', { name: 'Effectifs tapés dans les zones' }).click()
  await page.getByRole('radio', { name: NOMS.droite }).click()
  await o.regler('Droites', 3)
  await page.getByRole('radio', { name: /Dernière droite « ∩ »/ }).click()
  verifier((await o.compte('.gabarit-apercu .gabarit--droite .gabarit-case')) === 4, 'Menu : trois droites et la dernière « ∩ » dans l’aperçu')
  await capture(page, CAPTURES, '01-menu-droites')
  await o.regler('Droites', 1)
  await page.getByRole('radio', { name: 'Pas de dernière droite' }).click()
  await page.locator('.blanc-gabarit').first().click()
  await page.waitForTimeout(200)

  // ---------- arbre : AVANT (3 × 2, le plus grand d'avant) ----------
  await o.ouvrirMenu(NOMS.arbre)
  await o.regler('Branches', 2)
  await o.regler('Niveaux', 3)
  await o.poserMenu()
  verifier((await o.compte('.gabarit--arbre .gabarit-case[data-case]')) === 36, `Arbre 3 × 2 (d’avant) : 36 cases (${await o.compte('.gabarit--arbre .gabarit-case[data-case]')})`)
  const dimAvant = await page.evaluate(() => {
    const e = document.querySelector('.gabarit--arbre')
    return [e.offsetWidth, e.offsetHeight]
  })
  verifier(dimAvant.join('×') === '876×660', `Arbre 3 × 2 : disposition d’avant (${dimAvant.join(' × ')})`)
  for (const [id, v] of [
    ['n1-0', 'R'],
    ['n1-1', 'B'],
    ['p1-0', '5/8'],
    ['p1-1', '3/8'],
    ['p2-0', '4/7'],
  ])
    await o.remplir(id, v)
  await o.fermerClavier()
  verifier((await o.compte('.objet-replier')) === 6, `Arbre 3 × 2 : « − » à côté des six nœuds intérieurs (${await o.compte('.objet-replier')})`)
  await o.deselectionner()
  await capture(page, CAPTURES, '02-arbre-avant-3x2', SCENE)

  // ---------- arbre : APRÈS (3 × 3) ----------
  await o.nouvellePage()
  await o.ouvrirMenu(NOMS.arbre)
  await o.regler('Branches', 3)
  await o.regler('Niveaux', 3)
  await o.poserMenu()
  verifier((await o.compte('.gabarit--arbre .gabarit-case[data-case]')) === 105, `Arbre 3 × 3 : 105 cases (39 événements, 39 probabilités, 27 produits) (${await o.compte('.gabarit--arbre .gabarit-case[data-case]')})`)
  verifier(await dansScene(page, '.objet-pose.choisi'), 'Arbre 3 × 3 : posé dans la page')
  const texte33 = await plusPetitTexte(page, '.gabarit--arbre')
  verifier(texte33 >= 11, `Arbre 3 × 3 déplié : texte réduit d’office (${texte33} px au plus petit)`)
  for (const [id, v] of [
    ['n1-0', 'R'],
    ['p1-0', '1/3'],
    ['p2-0', '0,5'],
    ['n3-0', 'V'],
    ['f3-0', '1/18'],
  ])
    await o.remplir(id, v)
  verifier(await dansFenetre(page, '.gabarit-clavier'), 'Arbre 3 × 3 : petit clavier dans la fenêtre')
  verifier((await o.compte('.gabarit-clavier .clavier-touche[aria-label="sachant (barre verticale)"]')) === 1, 'Arbre : rangée « probabilités » du petit clavier (P(, |, ∩…)')
  await page.locator('.clavier-champ').fill('')
  await page.getByRole('button', { name: 'P( (probabilité de)' }).click()
  await page.locator('.clavier-champ').type('B')
  await page.getByRole('button', { name: 'sachant (barre verticale)' }).click()
  await page.locator('.clavier-champ').type('A)')
  await o.fermerClavier()
  verifier((await o.tex('.gabarit--arbre [data-case="f3-0"]')) === 'P(B|A)', `Arbre : notation du cours P(B|A) au clavier (${await o.tex('.gabarit--arbre [data-case="f3-0"]')})`)
  verifier((await o.tex('.gabarit--arbre [data-case="p1-0"]')) === '\\frac{1}{3}', 'Arbre : probabilité tapée (fraction)')
  verifier((await o.compte('.objet-replier')) === 12, `Arbre 3 × 3 : « − » à côté des douze nœuds intérieurs (${await o.compte('.objet-replier')})`)
  verifier((await pluspetiteCible(page, '.objet-replier')) >= 44, 'Arbre : boutons « − » ≥ 44 px')
  await o.deselectionner()
  await capture(page, CAPTURES, '03-arbre-apres-3x3', SCENE)
  // Replier deux branches : l'arbre regrandit, ce qui est tapé reste.
  await o.selectionner('n1-0')
  await page.locator('.objet-replier[data-noeud="1-1"]').click()
  await page.waitForTimeout(150)
  await page.locator('.objet-replier[data-noeud="1-2"]').click()
  await page.waitForTimeout(200)
  verifier((await o.compte('.gabarit--arbre .gabarit-case[data-case]')) === 39, `Arbre replié : 39 cases visibles (${await o.compte('.gabarit--arbre .gabarit-case[data-case]')})`)
  const texteReplie = await plusPetitTexte(page, '.gabarit--arbre')
  verifier(texteReplie > texte33 + 4, `Arbre replié : l’arbre regrandit (${texte33} → ${texteReplie} px)`)
  verifier((await o.compte('.gabarit--arbre svg circle[r="3.5"]')) === 6, 'Arbre replié : trois points après chaque nœud replié')
  verifier((await page.locator('.objet-replier[data-noeud="1-1"]').getAttribute('aria-expanded')) === 'false', 'Arbre replié : bouton « + » (déplier)')
  await o.deselectionner()
  await capture(page, CAPTURES, '03-arbre-apres-3x3-replie', SCENE)
  await page.keyboard.press('Control+z')
  await page.waitForTimeout(200)
  verifier((await o.compte('.gabarit--arbre .gabarit-case[data-case]')) === 72, `Arbre : Ctrl+Z déplie la dernière branche repliée (${await o.compte('.gabarit--arbre .gabarit-case[data-case]')})`)
  await o.selectionner('n1-0')
  await page.getByRole('button', { name: 'Tout déplier' }).click()
  await page.waitForTimeout(200)
  verifier((await o.compte('.gabarit--arbre .gabarit-case[data-case]')) === 105 && (await o.tex('.gabarit--arbre [data-case="p2-0"]')) === '0{,}5', 'Arbre : « Tout déplier », ce qui était tapé revient')
  await page.getByRole('button', { name: 'Produits', exact: true }).click()
  await page.waitForTimeout(150)
  verifier((await o.compte('.gabarit--arbre .gabarit-case[data-case^="f"]')) === 0, 'Arbre : « Produits » retire les cases produit')
  await page.getByRole('button', { name: 'Produits', exact: true }).click()
  await page.waitForTimeout(150)
  verifier((await o.tex('.gabarit--arbre [data-case="f3-0"]')) === 'P(B|A)', 'Arbre : produits remis, contenu gardé')
  // Déplacer, agrandir, annuler.
  const avantDep = await o.boite('.objet-pose.choisi')
  const dep = await o.boite('.objet-deplacer')
  await glisserEcran(page, [dep.x + dep.width / 2, dep.y + dep.height / 2], [dep.x + dep.width / 2 - 60, dep.y + dep.height / 2 + 20])
  const apresDep = await o.boite('.objet-pose.choisi')
  verifier(apresDep && Math.abs(apresDep.x - avantDep.x + 60) < 4 && Math.abs(apresDep.y - avantDep.y - 20) < 4, `Arbre : déplacé (${Math.round(apresDep?.x - avantDep.x)}, ${Math.round(apresDep?.y - avantDep.y)})`)
  const coin = await o.boite('.objet-poignee[data-coin="00"]')
  await glisserEcran(page, [coin.x + coin.width / 2, coin.y + coin.height / 2], [coin.x + coin.width / 2 + 80, coin.y + coin.height / 2 + 60])
  const reduit = await o.boite('.objet-pose.choisi')
  verifier(reduit && reduit.width < apresDep.width - 30, `Arbre : réduit (${Math.round(apresDep.width)} → ${Math.round(reduit?.width)} px)`)
  await page.keyboard.press('Control+z')
  await page.waitForTimeout(200)
  verifier(Math.abs((await o.boite('.objet-pose')).width - apresDep.width) < 3, 'Arbre : Ctrl+Z défait la réduction')
  await o.deselectionner()

  // ---------- arbre : 4 niveaux ----------
  await o.nouvellePage()
  await o.ouvrirMenu(NOMS.arbre)
  await o.regler('Branches', 2)
  await o.regler('Niveaux', 4)
  verifier(await page.getByRole('button', { name: 'Branches : un de plus' }).isDisabled(), 'Menu : 4 niveaux → 2 branches seulement')
  await o.poserMenu()
  verifier((await o.compte('.gabarit--arbre .gabarit-case[data-case]')) === 76, `Arbre 4 niveaux : 76 cases (30 + 30 + 16) (${await o.compte('.gabarit--arbre .gabarit-case[data-case]')})`)
  verifier(await dansScene(page, '.objet-pose.choisi'), 'Arbre 4 niveaux : posé dans la page')
  const texte42 = await plusPetitTexte(page, '.gabarit--arbre')
  verifier(texte42 >= 16, `Arbre 4 niveaux : texte lisible (${texte42} px au plus petit)`)
  for (const [id, v] of [
    ['p1-0', '0,6'],
    ['p1-1', '0,4'],
    ['n4-0', 'D'],
    ['p4-0', '0,9'],
    ['f4-0', '0,6 × 0,7 × 0,8 × 0,9'],
  ])
    await o.remplir(id, v)
  await o.fermerClavier()
  await o.deselectionner()
  await capture(page, CAPTURES, '04-arbre-apres-4-niveaux', SCENE)

  // ---------- Venn : AVANT (effectifs) puis APRÈS (probabilités) ----------
  await o.nouvellePage()
  await o.ouvrirMenu(NOMS.venn)
  await o.regler('Ensembles', 2)
  await page.getByRole('radio', { name: 'Effectifs tapés dans les zones' }).click()
  await o.poserMenu()
  const dimVenn = await page.evaluate(() => {
    const e = document.querySelector('.gabarit--venn')
    return [e.offsetWidth, e.offsetHeight]
  })
  verifier(dimVenn.join('×') === '560×390' && (await o.compte('.gabarit--venn .gabarit-case[data-case]')) === 6, `Venn d’avant : 560 × 390, 6 cases (${dimVenn.join(' × ')})`)
  for (const [id, v] of [
    ['e0', 'F'],
    ['e1', 'L'],
    ['z10', '12'],
    ['z11', '8'],
    ['z01', '15'],
  ])
    await o.remplir(id, v)
  await o.fermerClavier()
  await page.getByRole('button', { name: 'Probabilités', exact: true }).click()
  await page.waitForTimeout(200)
  verifier((await o.tex('.gabarit--venn [data-etiquette="z10"]')) === '' && (await o.tex('.gabarit--venn [data-etiquette="etq-n"]')).includes('Tapez'), 'Venn probabilités : une zone vide → rien, phrase claire')
  await page.getByRole('button', { name: 'Effectifs', exact: true }).click()
  await page.waitForTimeout(150)
  await o.remplir('z00', '5')
  await o.fermerClavier()
  await o.deselectionner()
  await capture(page, CAPTURES, '05-venn-avant-effectifs', SCENE)
  await o.selectionner('z10')
  await page.getByRole('button', { name: 'Probabilités', exact: true }).click()
  await page.waitForTimeout(200)
  const zones = await Promise.all(['z10', 'z11', 'z01', 'z00'].map((id) => o.tex(`.gabarit--venn [data-etiquette="${id}"]`)))
  verifier(zones.join(' ') === '\\frac{12}{40} \\frac{8}{40} \\frac{15}{40} \\frac{5}{40}', `Venn probabilités : n / N dans les zones (${zones.join(' ')})`)
  verifier((await o.tex('.gabarit--venn [data-etiquette="etq-n"]')).includes('N = 40'), 'Venn probabilités : « N = 40 » sous le diagramme')
  verifier((await o.compte('.gabarit--venn .gabarit-case[data-case^="z"]')) === 0, 'Venn probabilités : zones sans clavier (on tape les effectifs dans l’autre vue)')
  const deborde = await page.evaluate(() => {
    const g = document.querySelector('.gabarit--venn')
    const k = g.querySelector('[data-etiquette="etq-n"] .katex')
    return Math.round(k.getBoundingClientRect().width - g.getBoundingClientRect().width)
  })
  verifier(deborde <= 0, `Venn probabilités : la phrase tient dans la largeur (${deborde})`)
  await o.deselectionner()
  await capture(page, CAPTURES, '05-venn-apres-probabilites', SCENE)
  await o.selectionner('e0')
  await page.getByRole('button', { name: 'Écrire en décimal' }).click()
  await page.waitForTimeout(150)
  verifier((await o.tex('.gabarit--venn [data-etiquette="z10"]')) === '0{,}3' && (await o.tex('.gabarit--venn [data-etiquette="z00"]')) === '0{,}125', 'Venn probabilités : en décimal')
  await page.keyboard.press('Control+z')
  await page.waitForTimeout(150)
  verifier((await o.tex('.gabarit--venn [data-etiquette="z10"]')) === '\\frac{12}{40}', 'Venn : Ctrl+Z revient à la fraction')
  await o.deselectionner()
  // Trois ensembles, vue « probabilités » posée d'office : zones vides.
  await o.nouvellePage()
  await o.ouvrirMenu(NOMS.venn)
  await o.regler('Ensembles', 3)
  await page.getByRole('radio', { name: 'Chaque zone divisée par l’effectif total N' }).click()
  await o.poserMenu()
  verifier((await o.compte('.gabarit--venn [data-etiquette^="z"]')) === 8 && (await page.locator('.gabarit--venn [data-etiquette^="z"] .katex').count()) === 0, 'Venn 3 ensembles, probabilités : huit zones vides d’office')
  await page.getByRole('button', { name: 'Effectifs', exact: true }).click()
  await page.waitForTimeout(150)
  for (const [id, v] of [
    ['z100', '3'],
    ['z010', '4'],
    ['z001', '5'],
    ['z110', '2'],
    ['z101', '1'],
    ['z011', '2'],
    ['z111', '1'],
    ['z000', '2'],
  ])
    await o.remplir(id, v)
  await o.fermerClavier()
  await page.getByRole('button', { name: 'Probabilités', exact: true }).click()
  await page.waitForTimeout(200)
  verifier((await o.tex('.gabarit--venn [data-etiquette="z111"]')) === '\\frac{1}{20}', `Venn 3 ensembles : 1 / 20 au centre (${await o.tex('.gabarit--venn [data-etiquette="z111"]')})`)
  await o.deselectionner()
  await capture(page, CAPTURES, '05-venn-apres-3-ensembles', SCENE)

  // ---------- droite graduée : AVANT (une droite) ----------
  await o.nouvellePage()
  await o.ouvrirMenu(NOMS.droite)
  await o.regler('Droites', 1)
  await page.getByRole('radio', { name: 'Pas de dernière droite' }).click()
  await o.poserMenu()
  const dimDroite = await page.evaluate(() => {
    const e = document.querySelector('.gabarit--droite')
    return [e.offsetWidth, e.offsetHeight, e.querySelectorAll('.gabarit-case').length]
  })
  verifier(dimDroite.join('×') === '1140×170×0', `Droite d’avant : 1 140 × 170, sans case (${dimDroite.join(' × ')})`)
  verifier((await page.getByRole('textbox', { name: 'Borne de gauche de l’intervalle 1' }).inputValue()) === '−2', 'Droite d’avant : éditeur d’avant (bornes)')
  await o.deselectionner()
  await capture(page, CAPTURES, '06-droite-avant', SCENE)

  // ---------- droites superposées : APRÈS ----------
  await o.nouvellePage()
  await o.ouvrirMenu(NOMS.droite)
  await o.regler('Droites', 3)
  await page.getByRole('radio', { name: /Dernière droite « ∩ »/ }).click()
  await o.poserMenu()
  verifier((await o.compte('.gabarit--droite .gabarit-case[data-case^="cond-"]')) === 3 && (await o.tex('.gabarit--droite [data-etiquette="etq-op"]')) === '\\cap', 'Droites : trois noms de condition et « ∩ »')
  verifier(await dansScene(page, '.objet-pose.choisi'), 'Droites : posées dans la page')
  const barreDessus = await page.evaluate(() => document.querySelector('.objet-barre').getBoundingClientRect().bottom <= document.querySelector('.objet-pose.choisi').getBoundingClientRect().top)
  verifier(barreDessus, 'Droites : petite barre au-dessus (le nom de la première condition reste à toucher)')
  verifier((await o.compte('.objet-crayon')) === 4 && (await o.compte('.droite-editeur')) === 0, 'Droites : « ✎ » au bout de chaque droite, rien ne cache les droites')
  verifier((await pluspetiteCible(page, '.objet-crayon')) >= 44, 'Droites : « ✎ » ≥ 44 px')
  await page.locator('.objet-crayon[data-droite="1"]').click()
  await page.waitForTimeout(150)
  const ed = await page.evaluate(() => {
    const e = document.querySelector('.droite-editeur').getBoundingClientRect()
    const c = document.querySelector('.objet-crayon[data-droite="1"]').getBoundingClientRect()
    return { titre: document.querySelector('.droite-editeur .droite-titre').textContent, sous: e.top >= c.bottom - 2, haut: Math.round(e.height) }
  })
  verifier(ed.titre === 'Droite 2' && ed.sous, `Droites : « ✎ » de la droite 2 → son éditeur, sous elle (${JSON.stringify(ed)})`)
  verifier(await dansFenetre(page, '.droite-editeur'), 'Droites : éditeur dans la fenêtre')
  verifier((await page.getByRole('textbox', { name: 'Borne de gauche de l’intervalle 1 de la droite 2' }).inputValue()) === '1', 'Droites : droite 2 proposée ]1 ; +∞[')
  await capture(page, CAPTURES, '07-droites-editeur-droite-2', SCENE)
  await page.getByRole('button', { name: 'OK', exact: true }).click()
  await page.waitForTimeout(150)
  await page.locator('.objet-crayon[data-droite="resultat"]').click()
  await page.waitForTimeout(150)
  verifier((await page.locator('.droite-editeur .droite-vide').count()) === 1, 'Droites : dernière droite vide d’office')
  await page.getByRole('button', { name: 'OK', exact: true }).click()
  await page.waitForTimeout(150)
  await o.remplir('cond-0', 'x > -2')
  verifier((await o.compte('.gabarit-clavier .clavier-touche[aria-label="plus grand ou égal"]')) === 1, 'Droites : rangée « conditions » du petit clavier (<, ≤, ≥, et, ou…)')
  verifier((await page.locator('.droite-editeur').count()) === 0, 'Droites : éditeur caché tant que le clavier est ouvert')
  await o.remplir('cond-1', 'x')
  await page.getByRole('button', { name: 'strictement plus grand' }).click()
  await page.locator('.clavier-champ').type('1')
  await o.remplir('cond-2', 'x')
  await page.getByRole('button', { name: 'plus petit ou égal' }).click()
  await page.locator('.clavier-champ').type('4')
  await o.fermerClavier()
  verifier((await o.tex('.gabarit--droite [data-case="cond-2"]')) === 'x\\ \\leq \\ 4' && (await o.tex('.gabarit--droite [data-case="cond-1"]')) === 'x\\ >\\ 1', `Droites : conditions au clavier (${await o.tex('.gabarit--droite [data-case="cond-2"]')})`)
  const rectsAvant = await o.compte('.gabarit--droite svg rect')
  verifier(rectsAvant === 7, `Droites : blocs gardé / exclu des trois conditions, aucun sur la dernière (${rectsAvant})`)
  verifier((await o.compte('.gabarit--droite svg line[stroke-dasharray]')) === 0, 'Droites : aucun pointillé vertical aux bornes (ils souffleraient la réponse)')
  await capture(page, CAPTURES, '07-droites-apres-vides', SCENE)
  // La classe donne la réponse : ]1 ; 4] tapé dans la dernière droite.
  await page.locator('.objet-crayon[data-droite="resultat"]').click()
  await page.waitForTimeout(150)
  await page.getByRole('button', { name: 'Ajouter un intervalle de la dernière droite' }).click()
  await page.getByRole('textbox', { name: 'Borne de gauche de l’intervalle 1 de la dernière droite' }).fill('1')
  await page.getByRole('textbox', { name: 'Borne de droite de l’intervalle 1 de la dernière droite' }).fill('4')
  await page.getByRole('button', { name: 'Borne de gauche comprise de la dernière droite : toucher pour l’exclure' }).click()
  await page.waitForTimeout(200)
  verifier((await o.compte('.gabarit--droite svg rect')) === rectsAvant + 3, `Droites : réponse de la classe dessinée sur la dernière droite (${await o.compte('.gabarit--droite svg rect')})`)
  await page.getByRole('button', { name: 'OK', exact: true }).click()
  await o.deselectionner()
  await capture(page, CAPTURES, '07-droites-apres-rempli', SCENE)
  // Retirer la droite 2 (les suivantes remontent), Ctrl+Z.
  await o.selectionner('cond-0')
  await page.locator('.objet-crayon[data-droite="1"]').click()
  await page.waitForTimeout(150)
  await page.getByRole('button', { name: 'Retirer la droite 2' }).click()
  await page.waitForTimeout(200)
  verifier((await o.compte('.gabarit--droite .gabarit-case[data-case^="cond-"]')) === 2 && (await o.tex('.gabarit--droite [data-case="cond-1"]')) === 'x\\ \\leq \\ 4', 'Droites : droite 2 retirée, la droite 3 remonte (nom compris)')
  await page.keyboard.press('Control+z')
  await page.waitForTimeout(200)
  verifier((await o.compte('.gabarit--droite .gabarit-case[data-case^="cond-"]')) === 3 && (await o.tex('.gabarit--droite [data-case="cond-1"]')) === 'x\\ >\\ 1', 'Droites : Ctrl+Z remet la droite 2')
  await page.getByRole('button', { name: /^Dernière droite : / }).click()
  await page.waitForTimeout(150)
  verifier((await o.tex('.gabarit--droite [data-etiquette="etq-op"]')) === '\\cup', 'Droites : « Dernière droite : ∪ » (petite barre)')
  await page.keyboard.press('Control+z')
  await page.waitForTimeout(150)
  // Déplacer (la petite barre), annuler.
  await o.selectionner('cond-0')
  const d0 = await o.boite('.objet-pose.choisi')
  const depD = await o.boite('.objet-deplacer')
  await glisserEcran(page, [depD.x + depD.width / 2, depD.y + depD.height / 2], [depD.x + depD.width / 2 + 30, depD.y + depD.height / 2 + 10])
  const d1 = await o.boite('.objet-pose.choisi')
  verifier(Math.abs(d1.x - d0.x - 30) < 4, 'Droites : déplacées')
  await page.keyboard.press('Control+z')
  await page.waitForTimeout(200)
  verifier(Math.abs((await o.boite('.objet-pose')).x - d0.x) < 3, 'Droites : Ctrl+Z les remet en place')
  await o.deselectionner()
  // Une seule droite d'avant + « + droite » dans son éditeur.
  await o.nouvellePage()
  await o.ouvrirMenu(NOMS.droite)
  await o.regler('Droites', 1)
  await page.getByRole('radio', { name: 'Pas de dernière droite' }).click()
  await o.poserMenu()
  await page.getByRole('button', { name: '+ droite', exact: true }).click()
  await page.waitForTimeout(200)
  verifier((await o.compte('.gabarit--droite .gabarit-case[data-case^="cond-"]')) === 2, 'Droite d’avant : « + droite » la rend superposée (deux noms de condition)')
  await page.keyboard.press('Control+z')
  await page.waitForTimeout(200)
  verifier((await o.compte('.gabarit--droite .gabarit-case')) === 0, 'Droite : Ctrl+Z revient à la droite d’avant')
  await o.deselectionner()
  verifier(erreurs.length === 0, `Aucune erreur avant le rechargement (${erreurs.slice(0, 3).join(' | ')})`)

  // ---------- rechargement ----------
  await page.waitForTimeout(900)
  const avant = await lireConserve(page, CLE)
  const gabs = (d) => (d?.pages ?? []).flatMap(([, l]) => l).filter((e) => e.genre === 'gabarit')
  const g3 = gabs(avant)
  const sup = g3.find((e) => e.type === 'droite' && e.r.droitesNb === 3)
  const vp = g3.find((e) => e.type === 'venn' && e.r.ensembles === 2)
  verifier(g3.length === 8, `Conservation : huit gabarits (${g3.length})`)
  verifier(sup && sup.autresDroites?.length === 2 && sup.resultat?.length === 1 && sup.cases['cond-2'] === 'x ≤ 4' && vp?.r.vueVenn === 'probabilites', 'Conservation : droites (intervalles, dernière droite, noms) et vue du Venn')
  await page.reload({ waitUntil: 'domcontentloaded' })
  await page.waitForSelector('.projection-scene-diapo .diapo, .projection-scene-diapo .projection-blanc', { timeout: 40000 })
  await page.waitForTimeout(800)
  verifier(gabs(await lireConserve(page, CLE)).length === 8, 'Rechargement : mêmes gabarits')
  if ((await page.locator('.projection-blanc').count()) === 0) {
    await page.keyboard.press('b')
    await page.waitForTimeout(600)
  }
  const vus = new Set()
  for (let i = 0; i < 12; i++) {
    const s = '.projection-scene--principale'
    if ((await o.tex(`${s} .gabarit--arbre [data-case="f4-0"]`)).includes('\\times')) vus.add('arbre4')
    if ((await o.tex(`${s} .gabarit--arbre [data-case="f3-0"]`)) === 'P(B|A)') vus.add('arbre33')
    if ((await o.tex(`${s} .gabarit--venn [data-etiquette="z10"]`)) === '\\frac{12}{40}') vus.add('venn')
    if ((await o.tex(`${s} .gabarit--droite [data-case="cond-2"]`)) === 'x\\ \\leq \\ 4' && (await o.compte(`${s} .gabarit--droite svg rect`)) === 10) vus.add('droites')
    const prec = page.getByRole('button', { name: 'Page blanche précédente' })
    if ((await prec.count()) === 0 || (await prec.isDisabled())) break
    await prec.click()
    await page.waitForTimeout(300)
  }
  verifier(vus.size === 4, `Rechargement : arbres, Venn et droites redessinés avec leur contenu (${[...vus].join(', ')})`)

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
    verifier(n >= 8, `PDF relu : ${n} page(s) rendue(s) en PNG`)
    const dPptx = join(CAPTURES, 'export-pptx')
    await mkdir(dPptx, { recursive: true })
    execFileSync('unzip', ['-o', '-q', join(CAPTURES, 'export.pptx'), 'ppt/*', '-d', dPptx])
    const m = (await readdir(join(dPptx, 'ppt', 'media'))).length
    verifier(m > 0, `PowerPoint relu : ${m} image(s) extraite(s)`)
    const xml = execFileSync('sh', ['-c', `cat ${join(dPptx, 'ppt')}/slides/*.xml ${join(dPptx, 'ppt')}/notesSlides/*.xml 2>/dev/null; true`]).toString()
    const absents = ['Arbre de probabilités', 'Diagramme de Venn', 'Droite graduée'].filter((x) => !xml.includes(x))
    verifier(absents.length === 0, `PowerPoint : les gabarits nommés (texte de remplacement) (absents : ${absents.join(', ')})`)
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
// Tablette, téléphone, thème sombre : menu, pose, boutons « − / + », clavier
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
    await t.ouvrirMenu(NOMS.arbre)
    await t.regler('Branches', 3)
    await t.regler('Niveaux', 3)
    verifier(await dansFenetre(p, '.menu-gabarit'), `${nom} : menu dans la fenêtre`)
    const deborde = await p.evaluate(() => {
      const m = document.querySelector('.menu-gabarit')
      const r = document.querySelector('.gabarit-poser').getBoundingClientRect()
      return { large: m.scrollWidth - m.clientWidth, poser: Math.round(r.right - m.getBoundingClientRect().right) }
    })
    verifier(deborde.large <= 1 && deborde.poser <= 0, `${nom} : menu sans défilement en largeur, réglages entiers (${JSON.stringify(deborde)})`)
    verifier((await pluspetiteCible(p, '.menu-gabarit button')) >= 44, `${nom} : cibles du menu ≥ 44 px`)
    await capture(p, CAPTURES, `08-menu-arbre-${nom}`)
    await t.poserMenu()
    verifier((await t.compte('.gabarit--arbre')) === 1, `${nom} : arbre 3 × 3 posé`)
    verifier(await dansFenetre(p, '.objet-barre'), `${nom} : petite barre dans la fenêtre`)
    verifier((await pluspetiteCible(p, '.objet-replier')) >= 44, `${nom} : boutons « − » ≥ 44 px`)
    await p.locator('.objet-replier[data-noeud="1-2"]').click()
    await p.waitForTimeout(200)
    verifier((await t.compte('.gabarit--arbre .gabarit-case[data-case]')) === 72, `${nom} : une branche repliée au doigt`)
    await t.remplir('p1-0', '1/3')
    verifier(await dansFenetre(p, '.gabarit-clavier'), `${nom} : clavier (rangée probabilités) dans la fenêtre`)
    verifier((await pluspetiteCible(p, '.clavier-touche')) >= 44, `${nom} : touches ≥ 44 px`)
    await capture(p, CAPTURES, `08-arbre-${nom}`)
    await t.fermerClavier()
    await t.nouvellePage()
    await t.ouvrirMenu(NOMS.droite)
    await t.regler('Droites', 2)
    await p.getByRole('radio', { name: /Dernière droite « ∪ »/ }).click()
    await t.poserMenu()
    await p.locator('.objet-crayon[data-droite="0"]').click()
    await p.waitForTimeout(150)
    verifier(await dansFenetre(p, '.droite-editeur') && (await dansFenetre(p, '.objet-crayon')), `${nom} : éditeur d’une droite et « ✎ » dans la fenêtre`)
    verifier((await pluspetiteCible(p, '.droite-editeur button')) >= 44, `${nom} : boutons de l’éditeur ≥ 44 px`)
    await capture(p, CAPTURES, `08-droites-${nom}`)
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
    await t.ouvrirMenu(NOMS.venn)
    await t.regler('Ensembles', 2)
    await prof.getByRole('radio', { name: 'Effectifs tapés dans les zones' }).click()
    await t.poserMenu()
    for (const [id, v] of [
      ['z10', '6'],
      ['z11', '4'],
      ['z01', '7'],
      ['z00', '3'],
    ])
      await t.remplir(id, v)
    await t.fermerClavier()
    await prof.getByRole('button', { name: 'Probabilités', exact: true }).click()
    await prof.waitForTimeout(800)
    verifier((await ct.tex('.gabarit--venn [data-etiquette="z11"]')) === '\\frac{4}{20}', `Deux écrans : vue « probabilités » du Venn au tableau de la classe (${await ct.tex('.gabarit--venn [data-etiquette="z11"]')})`)
    await t.deselectionner()
    await t.nouvellePage()
    await t.ouvrirMenu(NOMS.arbre)
    await t.regler('Branches', 3)
    await t.regler('Niveaux', 3)
    await t.poserMenu()
    await prof.locator('.objet-replier[data-noeud="1-0"]').click()
    await prof.waitForTimeout(800)
    verifier((await classe.locator('.gabarit--arbre .gabarit-case').count()) === 72 && (await classe.locator('.objet-replier').count()) === 0, 'Deux écrans : branche repliée au tableau, boutons « − » chez le professeur seulement')
    await t.deselectionner()
    await t.nouvellePage()
    await t.ouvrirMenu(NOMS.droite)
    await t.regler('Droites', 2)
    await prof.getByRole('radio', { name: /Dernière droite « ∩ »/ }).click()
    await t.poserMenu()
    await t.remplir('cond-0', 'x ≥ -2')
    await t.fermerClavier()
    await prof.waitForTimeout(800)
    verifier((await ct.tex('.gabarit--droite [data-case="cond-0"]')) === 'x\\ \\geq \\ -2' && (await classe.locator('.droite-editeur').count()) === 0, 'Deux écrans : droites superposées au tableau, éditeur chez le professeur')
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
