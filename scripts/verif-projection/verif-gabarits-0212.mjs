/*
 * Vérification Playwright des retours du professeur du 02/12/2026 sur les gabarits de l'écran blanc :
 * 3) tableau statistique horizontal / vertical (menu avec aperçu, « Tourner » après la pose, cases transposées,
 *    « + colonne » / « + ligne » dans chaque orientation, annuler) ;
 * 4) tableau de variations avec une ligne f″ (menu, « + ligne f″ » / ×), signes, ∪ ∩ et les quatre flèches courbées au
 *    petit clavier et en mots courts, « P.I. » ;
 * rechargement, export PDF + PowerPoint (pages rendues en PNG pour les relire), deux écrans, 1 280 × 720 (dsf 2),
 * 1 024 × 768, 870 × 400, thème sombre. NON importé par l'application.
 * Usage : node scripts/verif-projection/verif-gabarits-0212.mjs <build> <dossier des captures>
 */
import { execFileSync } from 'node:child_process'
import { mkdir, readdir, stat, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { BASE, capture, compteur, contexte, dansFenetre, lireConserve, navigateur, pluspetiteCible, projeter, serveur } from './commun.mjs'

const [, , BUILD, CAPTURES = 'captures-gabarits-0212'] = process.argv
if (!BUILD) {
  console.error('Usage : node scripts/verif-projection/verif-gabarits-0212.mjs <build> <captures>')
  process.exit(1)
}
await mkdir(CAPTURES, { recursive: true })
const { verifier, bilan } = compteur()
const srv = await serveur(BUILD)
const browser = await navigateur()
const CHAPITRE = '/6e-6h/coniques/projeter?etapes=excentricite'
const CLE = '6e-6h/coniques'
const SCENE = '.projection-scene--principale .projection-scene-cadre'

/** Outils liés à une page (vue normale : `racine` = '' ; vue du professeur : '.prof-scene'). */
function outils(page, racine = '') {
  const sel = (s) => `${racine} ${s}`.trim()
  const o = {
    async fermerClavier() {
      if ((await page.locator('.gabarit-clavier').count()) > 0) await page.getByRole('button', { name: 'valider' }).click()
    },
    async remplir(id, valeur) {
      await o.fermerClavier()
      await page.locator(sel(`.gabarit-case[data-case="${id}"]`)).first().click()
      await page.waitForTimeout(120)
      const champ = page.locator('.clavier-champ')
      await champ.fill('')
      await champ.type(valeur)
    },
    async touche(id, nom) {
      await o.fermerClavier()
      await page.locator(sel(`.gabarit-case[data-case="${id}"]`)).first().click()
      await page.waitForTimeout(120)
      await page.getByRole('button', { name: nom, exact: true }).click()
    },
    async deselectionner() {
      for (let i = 0; i < 3 && (await page.locator('.objet-cadre, .gabarit-clavier').count()) > 0; i++) {
        await page.keyboard.press('Escape')
        await page.waitForTimeout(150)
      }
    },
    async ouvrirMenu(nom) {
      await page.locator('.blanc-gabarit').first().click()
      await page.waitForTimeout(250)
      await page.getByRole('radio', { name: nom }).click()
    },
    async poser() {
      await page.getByRole('button', { name: 'Poser sur la page' }).click()
      await page.waitForTimeout(400)
    },
    async nouvellePage() {
      await page.getByRole('button', { name: 'Nouvelle page' }).click()
      await page.waitForTimeout(300)
    },
    tex: async (s) => ((await page.locator(sel(s)).count()) ? ((await page.locator(sel(s)).first().getAttribute('data-tex')) ?? '') : ''),
    symbole: async (id) => ((await page.locator(sel(`.gabarit-case[data-case="${id}"]`)).count()) ? ((await page.locator(sel(`.gabarit-case[data-case="${id}"]`)).first().getAttribute('data-symbole')) ?? '') : ''),
    boite: (id) => page.locator(sel(`.gabarit-case[data-case="${id}"]`)).first().boundingBox(),
    compte: (s) => page.locator(sel(s)).count(),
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

/** Tableau statistique : vertical ⇔ la valeur 1 est SOUS la valeur 0 (même colonne). */
async function estVertical(o) {
  const a = await o.boite('c-valeur-0')
  const b = await o.boite('c-valeur-1')
  return !!a && !!b && Math.abs(a.x - b.x) < 2 && b.y > a.y + 5
}
async function estHorizontal(o) {
  const a = await o.boite('c-valeur-0')
  const b = await o.boite('c-valeur-1')
  return !!a && !!b && Math.abs(a.y - b.y) < 2 && b.x > a.x + 5
}

/** Le petit clavier ne passe pas sous la petite barre de l'écran blanc (en haut à gauche). */
function pasSousBarre(page) {
  return page.evaluate(() => {
    const k = document.querySelector('.gabarit-clavier')?.getBoundingClientRect()
    const b = document.querySelector('.projection-scene--principale .projection-blanc-barre, .prof-scene .projection-blanc-barre')?.getBoundingClientRect()
    if (!k || !b) return true
    return k.top >= b.bottom - 1 || k.left >= b.right - 1
  })
}

const QUATRE = [
  ['croissante et convexe', 'croissanteConvexe'],
  ['croissante et concave', 'croissanteConcave'],
  ['décroissante et convexe', 'decroissanteConvexe'],
  ['décroissante et concave', 'decroissanteConcave'],
]
const EN_S = [
  ['croissante, concave puis convexe', 'croissanteConcaveConvexe'],
  ['croissante, convexe puis concave', 'croissanteConvexeConcave'],
  ['décroissante, concave puis convexe', 'decroissanteConcaveConvexe'],
  ['décroissante, convexe puis concave', 'decroissanteConvexeConcave'],
]

// =====================================================================================================================
// 1 280 × 720, dsf 2 : parcours complet
// =====================================================================================================================
const { ctx, page, erreurs } = await contexte(browser, { dsf: 2 })
const o = outils(page)
try {
  await projeter(page, CHAPITRE)
  await page.keyboard.press('b')
  await page.waitForTimeout(600)
  verifier((await page.locator('.projection-blanc').count()) === 1, 'Écran blanc ouvert')

  // ---------- 3) tableau statistique ----------
  await o.ouvrirMenu(/Tableau statistique/)
  const disposition = page.getByRole('radiogroup', { name: 'Disposition du tableau' })
  verifier((await disposition.count()) === 1, 'Menu : réglage « Disposition » du tableau statistique')
  verifier((await disposition.getByRole('radio', { name: /^Horizontal : une colonne par valeur/ }).getAttribute('aria-checked')) === 'true', 'Menu : « Horizontal » (une colonne par valeur) choisi d’office, comme avant')
  await disposition.getByRole('radio', { name: /^Vertical : une ligne par valeur/ }).click()
  await page.waitForTimeout(150)
  const ap = (id) => page.locator(`.gabarit-apercu [data-case="${id}"]`).first().boundingBox()
  const [a0, a1] = [await ap('c-valeur-0'), await ap('c-valeur-1')]
  verifier(!!a0 && !!a1 && Math.abs(a0.x - a1.x) < 1 && a1.y > a0.y, 'Menu : l’aperçu montre le tableau vertical (une ligne par valeur)')
  verifier((await page.locator('.menu-gabarit .gabarit-coche', { hasText: 'Ligne « Total »' }).count()) === 1, 'Menu : en vertical, « Ligne « Total » »')
  verifier((await pluspetiteCible(page, '.menu-gabarit .gabarit-segments-ctl button')) >= 44, 'Menu : boutons Horizontal / Vertical ≥ 44 px')
  await capture(page, CAPTURES, '01-menu-statistique-vertical')
  await disposition.getByRole('radio', { name: /^Horizontal/ }).click()
  await page.waitForTimeout(100)
  await o.poser()
  verifier((await o.compte('.gabarit--statistique')) === 1 && (await estHorizontal(o)), 'Statistique : posé horizontal')
  await o.remplir('c-valeur-0', '12')
  await o.remplir('c-valeur-1', '15')
  await o.remplir('c-effectif-0', '3')
  await o.remplir('c-effectif-1', '5')
  await o.remplir('t-effectif', '8')
  await o.fermerClavier()
  await page.waitForTimeout(150)
  verifier((await page.getByRole('button', { name: /^Tourner le tableau : une ligne par valeur/ }).count()) === 1, 'Statistique : bouton « Tourner » dans la petite barre')
  verifier((await pluspetiteCible(page, '.objet-barre button')) >= 44, 'Statistique : boutons de la petite barre ≥ 44 px')
  await page.getByRole('button', { name: /^Tourner le tableau/ }).click()
  await page.waitForTimeout(250)
  verifier(await estVertical(o), 'Tourner : le tableau devient vertical (une ligne par valeur)')
  verifier((await o.tex('[data-case="c-valeur-0"]')) === '12' && (await o.tex('[data-case="c-effectif-1"]')) === '5', 'Tourner : les cases tapées suivent (transposition)')
  const [tE, c1] = [await o.boite('t-effectif'), await o.boite('c-effectif-4')]
  verifier(!!tE && !!c1 && tE.y > c1.y && Math.abs(tE.x - c1.x) < 2 && (await o.tex('[data-case="t-effectif"]')) === '8', '« Total » suit : dernière ligne, total tapé gardé')
  verifier((await page.locator('.gabarit--statistique [data-case="t-valeur"]').textContent())?.includes('Total'), '« Total » écrit en bas de la première colonne')
  verifier(await dansFenetre(page, '.gabarit--statistique'), 'Tourné : le tableau tient dans la fenêtre')
  await capture(page, CAPTURES, '02-statistique-vertical', SCENE)
  // + ligne (valeur) et + colonne (caractéristique) en vertical.
  await page.getByRole('button', { name: '+ ligne', exact: true }).click()
  await page.waitForTimeout(150)
  verifier((await o.compte('[data-case="c-valeur-5"]')) === 1 && (await estVertical(o)), 'Vertical : « + ligne » ajoute une valeur (une ligne)')
  const titreCol = await page.getByRole('button', { name: '+ colonne', exact: true }).getAttribute('title')
  verifier(titreCol === 'Ajouter « Effectif cumulé »', `Vertical : « + colonne » ajoute une caractéristique (${titreCol})`)
  await page.getByRole('button', { name: '+ colonne', exact: true }).click()
  await page.waitForTimeout(150)
  const lCum = await o.boite('l-cumule')
  const lEff = await o.boite('l-effectif')
  verifier(!!lCum && !!lEff && Math.abs(lCum.y - lEff.y) < 2 && lCum.x > lEff.x, 'Vertical : « Effectif cumulé » est une nouvelle COLONNE')
  await page.keyboard.press('Control+z')
  await page.keyboard.press('Control+z')
  await page.waitForTimeout(200)
  verifier((await o.compte('[data-case="c-valeur-5"]')) === 0 && (await o.compte('[data-case="l-cumule"]')) === 0 && (await estVertical(o)), 'Ctrl+Z défait « + colonne » puis « + ligne » (toujours vertical)')
  // Retourner : horizontal, cases gardées ; + colonne = une valeur.
  await o.selectionner('c-valeur-0')
  await page.getByRole('button', { name: /^Tourner le tableau : une colonne par valeur/ }).click()
  await page.waitForTimeout(200)
  verifier((await estHorizontal(o)) && (await o.tex('[data-case="c-valeur-1"]')) === '15' && (await o.tex('[data-case="t-effectif"]')) === '8', 'Retourné : horizontal, cases et total gardés')
  await page.getByRole('button', { name: '+ colonne', exact: true }).click()
  await page.waitForTimeout(150)
  verifier((await o.compte('[data-case="c-valeur-5"]')) === 1 && (await estHorizontal(o)), 'Horizontal : « + colonne » ajoute une valeur (une colonne)')
  await page.getByRole('button', { name: '+ ligne', exact: true }).click()
  await page.waitForTimeout(150)
  const lCum2 = await o.boite('l-cumule')
  verifier(!!lCum2 && !!lEff && lCum2.y > (await o.boite('l-effectif')).y, 'Horizontal : « + ligne » ajoute « Effectif cumulé » (une ligne)')
  await page.keyboard.press('Control+z')
  await page.keyboard.press('Control+z')
  await page.keyboard.press('Control+z')
  await page.waitForTimeout(200)
  verifier((await estVertical(o)) && (await o.tex('[data-case="c-valeur-0"]')) === '12', 'Ctrl+Z défait aussi « Tourner » (revient au vertical, cases gardées)')
  await o.deselectionner()

  // Posé vertical directement depuis le menu.
  await o.nouvellePage()
  await o.ouvrirMenu(/Tableau statistique/)
  await page.getByRole('radio', { name: /^Vertical : une ligne par valeur/ }).click()
  await o.poser()
  verifier(await estVertical(o), 'Menu « Vertical » : posé vertical d’emblée')
  await o.remplir('c-valeur-0', '1')
  await o.remplir('c-effectif-0', '4')
  await o.fermerClavier()
  await o.deselectionner()
  // Le réglage du menu revient à « Horizontal » pour la suite du parcours (il est retenu).
  await o.ouvrirMenu(/Tableau statistique/)
  await page.getByRole('radio', { name: /^Horizontal/ }).click()
  await page.locator('.blanc-gabarit').click()
  await page.waitForTimeout(150)

  // ---------- 4) tableau de variations avec f″ ----------
  await o.nouvellePage()
  await o.ouvrirMenu(/Tableau de variations/)
  const inter = page.getByRole('switch', { name: 'Ligne du signe de f″ (concavité)' })
  verifier((await inter.count()) === 1 && !(await inter.isChecked()), 'Menu : interrupteur « Ligne du signe de f″ » (éteint d’office)')
  await inter.check()
  // Quatre intervalles dès le menu (quatre flèches côte à côte).
  for (let i = 0; i < 2; i++) await page.getByRole('button', { name: 'Intervalles : un de plus' }).click()
  await page.waitForTimeout(150)
  verifier((await page.locator('.gabarit-apercu [data-case="ld2"]').count()) === 1, 'Menu : l’aperçu montre la ligne f″')
  await capture(page, CAPTURES, '03-menu-variations-f2')
  await o.poser()
  verifier((await o.compte('.gabarit--variations [data-case="ld2"]')) === 1, 'Variations : posé avec la ligne f″')
  verifier((await page.locator('.gabarit--variations [data-case="ld2"] .katex').textContent())?.includes('′′') || (await o.tex('[data-case="ld2"]')).includes("''") || (await o.tex('[data-case="ld2"]')).includes('prime'), `Variations : nom « f″(x) » (${await o.tex('[data-case="ld2"]')})`)
  verifier(await dansFenetre(page, '.gabarit--variations'), 'Variations : quatre intervalles, tient dans la fenêtre')
  verifier((await o.compte('.gabarit--variations [data-case="fl-3"]')) === 1 && (await o.compte('.gabarit--variations [data-case="d2-3"]')) === 1, 'Variations : quatre intervalles, la ligne f″ suit')
  for (const [i, v] of ['-1', '0', '1'].entries()) await o.remplir(`v${i + 1}`, v)
  // Signes de f′ et de f″ au petit clavier.
  await o.touche('d-0', 'signe plus')
  verifier((await page.locator('.clavier-touche', { hasText: 'P.I.' }).count()) === 1, 'Clavier : rangées ajoutées (variations) avec « P.I. »')
  for (const [nom] of [...QUATRE, ...EN_S]) verifier((await page.getByRole('button', { name: nom, exact: true }).count()) === 1, `Clavier : touche « ${nom} » (libellé lu)`)
  verifier((await page.getByRole('button', { name: 'convexe (∪)', exact: true }).count()) === 1 && (await page.getByRole('button', { name: 'concave (∩)', exact: true }).count()) === 1, 'Clavier : touches ∪ (convexe) et ∩ (concave)')
  verifier((await pluspetiteCible(page, '.clavier-touche')) >= 44, 'Clavier : touches ≥ 44 px (quatre rangées)')
  verifier(await dansFenetre(page, '.gabarit-clavier'), 'Clavier : dans la fenêtre')
  verifier(await pasSousBarre(page), 'Clavier : pas sous la petite barre de l’écran blanc')
  await capture(page, CAPTURES, '04-variations-clavier')
  await page.getByRole('button', { name: 'case suivante' }).click()
  await page.getByRole('button', { name: 'signe moins' }).click()
  await o.touche('d2-0', 'signe moins')
  await o.touche('d2-1', 'signe moins')
  await o.touche('d2z-2', 'zéro')
  await o.touche('d2-2', 'signe plus')
  await o.touche('d2-3', 'signe plus')
  verifier((await o.tex('[data-case="d2-0"]')) === '-' && (await o.tex('[data-case="d2z-2"]')) === '0', 'Ligne f″ : signes − et 0 au petit clavier')
  // Les quatre flèches courbées (elles REMPLACENT le contenu).
  await o.remplir('fl-0', 'abc')
  for (const [i, [nom, s]] of QUATRE.entries()) {
    await o.touche(`fl-${i}`, nom)
    await page.waitForTimeout(80)
    verifier((await o.symbole(`fl-${i}`)) === s, `Flèche ${i + 1} : « ${nom} » dessinée (${await o.symbole(`fl-${i}`)})`)
  }
  verifier((await page.locator('.clavier-champ').inputValue()) === '↘ concave', `La touche remplace le contenu et s’écrit en clair (« ${await page.locator('.clavier-champ').inputValue()} »)`)
  verifier((await page.locator('.gabarit--variations [data-case="fl-0"] svg[role="img"][aria-label="croissante et convexe"]').count()) === 1, 'Flèche : SVG avec libellé lu (croissante et convexe)')
  // ∪ / ∩ au clavier, puis en mots courts et avec un signe devant.
  await o.touche('d2-2', 'convexe (∪)')
  await o.touche('d2-1', 'concave (∩)')
  verifier((await o.symbole('d2-2')) === 'convexe' && (await o.symbole('d2-1')) === 'concave', 'Ligne f″ : ∪ et ∩ au petit clavier')
  await o.remplir('d2-1', '- ccv')
  await o.remplir('d2-2', '+cvx')
  await o.fermerClavier()
  await page.waitForTimeout(100)
  verifier((await o.symbole('d2-2')) === 'convexe' && (await page.locator('.gabarit--variations [data-case="d2-2"] .katex').count()) === 1, 'Mots courts : « +cvx » = signe + et ∪')
  verifier((await o.tex('[data-case="d2-1"]')) === '-\\,\\cap', `Mots courts : « - ccv » = − ∩ (${await o.tex('[data-case="d2-1"]')})`)
  await o.remplir('fl-1', '/ccv')
  await o.fermerClavier()
  verifier((await o.symbole('fl-1')) === 'croissanteConcave', 'Mots courts : « /ccv » = flèche croissante et concave')
  // Flèches en S (ajout du professeur : changement de courbure au point d'inflexion), au clavier puis en mots courts.
  for (const [nom, s] of EN_S) {
    await o.touche('fl-1', nom)
    await page.waitForTimeout(80)
    verifier((await o.symbole('fl-1')) === s && (await page.locator(`.gabarit--variations [data-case="fl-1"] svg[aria-label="${nom}"] circle`).count()) === 1, `Flèche en S : « ${nom} » dessinée, rond au point d’inflexion`)
  }
  await o.remplir('fl-1', '/ccv cvx')
  await o.fermerClavier()
  verifier((await o.symbole('fl-1')) === 'croissanteConcaveConvexe', 'Mots courts : « /ccv cvx » = flèche en S croissante, concave puis convexe')
  // Point d'inflexion à mi-hauteur.
  await o.remplir('fm-2', '2')
  await page.locator('.clavier-touche', { hasText: 'P.I.' }).click()
  await o.fermerClavier()
  await page.waitForTimeout(100)
  verifier((await o.tex('[data-case="fm-2"]')) === '2\\ \\text{P.I.}', `Point d’inflexion : « 2 P.I. » (${await o.tex('[data-case="fm-2"]')})`)
  await o.remplir('fh-1', '3')
  await o.remplir('fb-3', '-1')
  await o.fermerClavier()
  const tailleFleche = await page.locator('.gabarit--variations [data-case="fl-2"] svg').boundingBox()
  verifier(!!tailleFleche && tailleFleche.height >= 50, `Flèches lisibles de loin (${Math.round(tailleFleche?.height ?? 0)} px de haut à 1 280 × 720)`)
  await o.deselectionner()
  await page.waitForTimeout(200)
  await capture(page, CAPTURES, '05-variations-f2-rempli', SCENE)
  // Retirer / remettre la ligne f″ (contenu gardé), annuler.
  await page.locator('.gabarit--variations [data-case="x"]').click()
  await page.waitForTimeout(150)
  await o.fermerClavier()
  verifier((await pluspetiteCible(page, '.objet-retirer-rang')) >= 44, 'Croix « Retirer la ligne f″ » ≥ 44 px')
  await page.getByRole('button', { name: 'Retirer la ligne f″' }).click()
  await page.waitForTimeout(200)
  verifier((await o.compte('.gabarit--variations [data-case="ld2"]')) === 0 && (await o.symbole('fl-0')) === 'croissanteConvexe', 'Retirer la ligne f″ : elle disparaît, les flèches restent')
  await page.getByRole('button', { name: '+ ligne f″', exact: true }).click()
  await page.waitForTimeout(200)
  verifier((await o.tex('[data-case="d2-0"]')) === '-' && (await o.symbole('d2-2')) === 'convexe', '« + ligne f″ » : la ligne revient avec ses signes')
  await page.keyboard.press('Control+z')
  await page.waitForTimeout(200)
  verifier((await o.compte('.gabarit--variations [data-case="ld2"]')) === 0, 'Ctrl+Z défait « + ligne f″ »')
  await page.keyboard.press('Control+z')
  await page.waitForTimeout(200)
  verifier((await o.compte('.gabarit--variations [data-case="ld2"]')) === 1, 'Ctrl+Z défait le retrait de la ligne f″')
  await o.deselectionner()
  verifier(erreurs.length === 0, `Aucune erreur avant le rechargement (${erreurs.slice(0, 3).join(' | ')})`)

  // ---------- rechargement ----------
  await page.waitForTimeout(900)
  const avant = await lireConserve(page, CLE)
  const gabarits = (d) => (d?.pages ?? []).flatMap(([, l]) => l).filter((e) => e.genre === 'gabarit')
  const stat1 = gabarits(avant).filter((e) => e.type === 'statistique')
  const vari = gabarits(avant).find((e) => e.type === 'variations')
  verifier(stat1.length === 2 && stat1.every((e) => e.r.orientationStat === 'vertical'), `Conservation : orientation des tableaux statistiques (${stat1.map((e) => e.r.orientationStat).join(', ')})`)
  verifier(vari?.r.derivee2 === true && vari.cases['fl-3'] === '↘ concave' && vari.cases['d2-2'] === '+cvx' && vari.cases['fl-1'] === '/ccv cvx', 'Conservation : ligne f″ et symboles tapés')
  await page.reload({ waitUntil: 'domcontentloaded' })
  await page.waitForSelector('.projection-scene-diapo .diapo, .projection-scene-diapo .projection-blanc', { timeout: 40000 })
  await page.waitForTimeout(800)
  if ((await page.locator('.projection-blanc').count()) === 0) {
    await page.keyboard.press('b')
    await page.waitForTimeout(600)
  }
  for (let i = 0; i < 6 && (await page.locator('.gabarit--variations').count()) === 0; i++) {
    if (await page.getByRole('button', { name: 'Page blanche précédente' }).isDisabled().catch(() => true)) break
    await page.getByRole('button', { name: 'Page blanche précédente' }).click()
    await page.waitForTimeout(300)
  }
  verifier((await o.symbole('fl-3')) === 'decroissanteConcave' && (await o.symbole('fl-1')) === 'croissanteConcaveConvexe' && (await o.compte('.gabarit--variations [data-case="ld2"]')) === 1, 'Rechargement : variations redessiné (ligne f″, flèches courbées et en S)')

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
  // Relecture : pages du PDF en PNG, images du PowerPoint extraites (à regarder).
  try {
    const dPdf = join(CAPTURES, 'export-pdf')
    await mkdir(dPdf, { recursive: true })
    execFileSync('pdftoppm', ['-r', '60', '-png', join(CAPTURES, 'export.pdf'), join(dPdf, 'page')])
    const n = (await readdir(dPdf)).length
    verifier(n > 0, `PDF relu : ${n} page(s) rendue(s) en PNG`)
    const dPptx = join(CAPTURES, 'export-pptx')
    await mkdir(dPptx, { recursive: true })
    execFileSync('unzip', ['-o', '-q', join(CAPTURES, 'export.pptx'), 'ppt/media/*', '-d', dPptx])
    const m = (await readdir(join(dPptx, 'ppt', 'media'))).length
    verifier(m > 0, `PowerPoint relu : ${m} image(s) extraite(s)`)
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
// Autres tailles et thème sombre : poser, tourner, clavier des variations
// =====================================================================================================================
for (const { largeur, hauteur, sombre } of [
  { largeur: 1024, hauteur: 768, sombre: false },
  { largeur: 870, hauteur: 400, sombre: false },
  { largeur: 1280, hauteur: 720, sombre: true },
]) {
  const nom = `${largeur}x${hauteur}${sombre ? '-sombre' : ''}`
  const q = await contexte(browser, { largeur, hauteur, sombre, dsf: 2 })
  const p = q.page
  const t = outils(p)
  try {
    await projeter(p, CHAPITRE)
    await p.keyboard.press('b')
    await p.waitForTimeout(600)
    await t.ouvrirMenu(/Tableau statistique/)
    verifier(await dansFenetre(p, '.menu-gabarit'), `${nom} : menu dans la fenêtre`)
    verifier((await pluspetiteCible(p, '.menu-gabarit button')) >= 44, `${nom} : cibles du menu ≥ 44 px`)
    if (sombre) await capture(p, CAPTURES, `06-menu-${nom}`)
    await t.poser()
    await t.remplir('c-valeur-0', '7')
    await t.fermerClavier()
    await p.getByRole('button', { name: /^Tourner le tableau/ }).click()
    await p.waitForTimeout(200)
    verifier((await estVertical(t)) && (await t.tex('[data-case="c-valeur-0"]')) === '7', `${nom} : tourné, case gardée`)
    verifier(await dansFenetre(p, '.objet-barre'), `${nom} : petite barre dans la fenêtre`)
    verifier((await pluspetiteCible(p, '.objet-barre button')) >= 44, `${nom} : boutons de la petite barre ≥ 44 px`)
    await capture(p, CAPTURES, `06-statistique-${nom}`)
    await t.deselectionner()
    await t.nouvellePage()
    await t.ouvrirMenu(/Tableau de variations/)
    await p.getByRole('switch', { name: 'Ligne du signe de f″ (concavité)' }).check()
    await t.poser()
    await t.touche('fl-0', 'croissante et concave')
    verifier((await t.symbole('fl-0')) === 'croissanteConcave', `${nom} : flèche courbée au petit clavier`)
    verifier(await dansFenetre(p, '.gabarit-clavier'), `${nom} : clavier (quatre rangées) dans la fenêtre`)
    verifier(await pasSousBarre(p), `${nom} : clavier pas sous la petite barre de l’écran blanc`)
    verifier((await pluspetiteCible(p, '.clavier-touche')) >= 44, `${nom} : touches ≥ 44 px`)
    await capture(p, CAPTURES, `07-variations-clavier-${nom}`)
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
    await t.ouvrirMenu(/Tableau statistique/)
    await t.poser()
    await t.remplir('c-valeur-0', '9')
    await t.fermerClavier()
    await prof.getByRole('button', { name: /^Tourner le tableau/ }).click()
    await prof.waitForTimeout(700)
    const ct = outils(classe)
    verifier((await estVertical(ct)) && (await ct.tex('[data-case="c-valeur-0"]')) === '9', 'Deux écrans : le tableau tourné au tableau de la classe, case gardée')
    verifier((await classe.locator('.objet-barre').count()) === 0, 'Deux écrans : la petite barre reste chez le professeur')
    await t.deselectionner()
    await t.nouvellePage()
    await t.ouvrirMenu(/Tableau de variations/)
    await prof.getByRole('switch', { name: 'Ligne du signe de f″ (concavité)' }).check()
    await t.poser()
    await t.touche('fl-1', 'décroissante et convexe')
    await t.touche('d2-0', 'concave (∩)')
    await t.touche('fl-0', 'décroissante, convexe puis concave')
    verifier((await pluspetiteCible(prof, '.clavier-touche')) >= 44, 'Deux écrans : touches ≥ 44 px réels (vue réduite, quatre rangées)')
    await prof.waitForTimeout(700)
    verifier((await ct.symbole('fl-1')) === 'decroissanteConvexe' && (await ct.symbole('d2-0')) === 'concave' && (await ct.symbole('fl-0')) === 'decroissanteConvexeConcave', 'Deux écrans : flèche courbée, flèche en S et ∩ reçus au tableau')
    verifier((await classe.locator('.gabarit-clavier').count()) === 0, 'Deux écrans : le petit clavier reste chez le professeur')
    await capture(prof, CAPTURES, '08-deux-ecrans-prof')
    await capture(classe, CAPTURES, '08-deux-ecrans-classe')
    await t.fermerClavier()
    await prof.getByRole('button', { name: 'Retirer la ligne f″' }).click()
    await prof.waitForTimeout(700)
    verifier((await classe.locator('.gabarit--variations [data-case="ld2"]').count()) === 0, 'Deux écrans : ligne f″ retirée au tableau aussi')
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
