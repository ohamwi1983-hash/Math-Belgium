/*
 * Vérification Playwright de la planche « Nouveaux gabarits » (29/11/2026) : boîte à moustaches, tableau à double entrée,
 * cercle trigonométrique, fonds (papier pointé, repère vierge, taille des carreaux) — rechargement, export PowerPoint /
 * PDF, 4e sans radians. NON importé par l'application.
 * Usage : node scripts/verif-projection/verif-gabarits-p1.mjs <build> <dossier des captures>
 */
import { mkdir, stat, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { capture, compteur, contexte, dansFenetre, lireConserve, navigateur, pluspetiteCible, projeter, serveur } from './commun.mjs'

const [, , BUILD, CAPTURES = 'captures-gabarits-p1'] = process.argv
if (!BUILD) {
  console.error('Usage : node scripts/verif-projection/verif-gabarits-p1.mjs <build> <captures>')
  process.exit(1)
}
await mkdir(CAPTURES, { recursive: true })
const { verifier, bilan } = compteur()
const srv = await serveur(BUILD)
const browser = await navigateur()
const CHAPITRE = '/6e-6h/coniques/projeter?etapes=excentricite'
const CLE = '6e-6h/coniques'
const SCENE = '.projection-scene--principale .projection-scene-cadre'

const { ctx, page, erreurs } = await contexte(browser, { dsf: 3 })
const texte = (sel) => page.locator(sel).first().textContent()
const katex = async (sel) => ((await page.locator(sel).count()) ? ((await page.locator(sel).first().getAttribute('data-tex')) ?? '') : '')
async function fermerClavier() {
  if ((await page.locator('.gabarit-clavier').count()) > 0) await page.getByRole('button', { name: 'valider' }).click()
}
async function remplir(id, valeur) {
  await fermerClavier()
  await page.locator(`.gabarit-case[data-case="${id}"]`).first().click()
  await page.waitForTimeout(120)
  const champ = page.locator('.clavier-champ')
  await champ.fill('')
  await champ.type(valeur)
}
async function nouvellePage() {
  // Machine chargée : une capture peut durer plus de 3 s et les barres se masquent — un mouvement les fait revenir.
  await page.mouse.move(640, 300)
  await page.mouse.move(650, 310)
  await page.waitForTimeout(150)
  await page.getByRole('button', { name: 'Nouvelle page' }).click()
  await page.waitForTimeout(300)
}
/** Désélectionner (Échap : clavier, puis objet) — toucher la page ferait « diapo suivante ». */
async function deselectionner() {
  for (let i = 0; i < 3 && (await page.locator('.objet-cadre, .gabarit-clavier').count()) > 0; i++) {
    await page.keyboard.press('Escape')
    await page.waitForTimeout(150)
  }
}
async function poser(nom) {
  await page.locator('.blanc-gabarit').click()
  await page.waitForTimeout(250)
  await page.getByRole('radio', { name: nom }).click()
  await page.getByRole('button', { name: 'Poser sur la page' }).click()
  await page.waitForTimeout(400)
}

try {
  await projeter(page, CHAPITRE)
  await page.keyboard.press('b')
  await page.waitForTimeout(600)
  verifier((await page.locator('.projection-blanc').count()) === 1, 'Écran blanc ouvert')

  // ---------- menu « Gabarit » ----------
  await page.locator('.blanc-gabarit').click()
  await page.waitForTimeout(300)
  const noms = await page.locator('.menu-gabarit .gabarit-item .gabarit-item-nom').allTextContents()
  // Lot 1 du 11/12/2026 : seize gabarits rangés en groupes (plus de trait) ; lot 2 : vingt-trois. Les trois de cette planche y sont toujours.
  verifier(noms.length === 23, `Menu : vingt-trois gabarits (${noms.length})`)
  verifier(['Boîte à moustaches', 'Tableau à double entrée', 'Cercle trigonométrique', 'Tableau de signes', 'Tableau de valeurs'].every((x) => noms.includes(x)), `Menu : les trois de la planche et ceux d’avant (${noms.join(' | ')})`)
  verifier((await page.locator('.menu-gabarit .gabarit-groupe-titre').count()) === 4, 'Menu : quatre groupes titrés')
  verifier((await page.locator('.menu-gabarit .pastille-nouveau').count()) === 16, 'Menu : pastille « nouveau » sur les trois (et les six du lot 1, les sept du lot 2)')
  verifier((await pluspetiteCible(page, '.menu-gabarit button')) >= 44, 'Menu : cibles ≥ 44 px')
  verifier(await dansFenetre(page, '.menu-gabarit'), 'Menu dans la fenêtre')
  const dernier = await page.evaluate(() => { const m = document.querySelector('.menu-gabarit'); const items = m.querySelectorAll('.gabarit-item'); m.scrollTop = m.scrollHeight; const r = items[items.length - 1].getBoundingClientRect(); const b = m.getBoundingClientRect(); m.scrollTop = 0; return { bas: Math.round(r.bottom), menu: Math.round(b.bottom) } })
  verifier(dernier.bas <= dernier.menu - 4, `Menu : dernier gabarit entièrement visible en bas de la liste (${JSON.stringify(dernier)})`)
  await page.getByRole('radio', { name: /Boîte à moustaches/ }).click()
  verifier((await page.locator('.gabarit-reglages').textContent()).includes('La boîte se dessine dès que les cinq nombres sont tapés.'), 'Menu : réglages de la boîte (axe, pas, séries) et aide')
  await capture(page, CAPTURES, '1-menu-gabarit')

  // ---------- boîte à moustaches ----------
  await page.getByRole('button', { name: 'Poser sur la page' }).click()
  await page.waitForTimeout(400)
  verifier((await page.locator('.gabarit--moustaches').count()) === 1, 'Boîte : posée')
  verifier((await page.locator('.gabarit--moustaches .gabarit-case[data-case]').count()) === 5, 'Boîte : cinq cases à remplir')
  verifier((await page.locator('.gabarit--moustaches [data-etiquette="etq1"] .katex').count()) === 1, 'Boîte : étiquette Q₁ en KaTeX')
  await remplir('a0', '2')
  await remplir('a1', '6')
  verifier((await page.locator('.gabarit--moustaches svg text', { hasText: 'dès que les cinq nombres' }).count()) === 1, 'Boîte : en attente, message clair')
  await remplir('a2', '6')
  await remplir('a3', '9')
  await remplir('a4', '12abc')
  verifier((await page.locator('.clavier-champ').inputValue()) === '12abc', 'Boîte : saisie illisible gardée (jamais effacée)')
  verifier((await page.locator('.gabarit--moustaches svg text', { hasText: "n'est pas un nombre" }).count()) === 1, 'Boîte : « 12abc » n’est pas un nombre (message)')
  verifier((await page.locator('.gabarit--moustaches svg rect').count()) === 0, 'Boîte : rien dessiné tant que c’est illisible')
  await page.locator('.clavier-champ').fill('12')
  await fermerClavier()
  await page.waitForTimeout(200)
  verifier((await page.locator('.gabarit--moustaches svg rect').count()) === 1, 'Boîte : dessinée dès que les cinq nombres sont tapés')
  const larg = await page.evaluate(() => Number(document.querySelector('.gabarit--moustaches svg rect').getAttribute('width')))
  verifier(larg > 0, `Boîte : rectangle de Q₁ à Q₃ (${Math.round(larg)} px)`)
  await page.getByRole('button', { name: '+ série B' }).click()
  await page.waitForTimeout(200)
  verifier((await page.locator('.gabarit--moustaches .gabarit-case[data-case]').count()) === 10, 'Boîte : « + série B » ajoute cinq cases')
  for (const [i, v] of ['3', '5', '8', '10', '13'].entries()) await remplir(`b${i}`, v)
  await fermerClavier()
  await page.waitForTimeout(200)
  verifier((await page.locator('.gabarit--moustaches svg rect').count()) === 2, 'Boîte : deux boîtes sur le même axe')
  verifier((await pluspetiteCible(page, '.objet-barre button')) >= 44, 'Boîte : boutons de la petite barre ≥ 44 px')
  await page.getByRole('button', { name: /^Axe : de 0 à 14/ }).click()
  await page.getByRole('textbox', { name: 'Pas des graduations' }).fill('0')
  await page.getByRole('button', { name: 'Appliquer' }).click()
  verifier((await texte('.droite-erreur')) === 'Le pas doit être positif.', 'Boîte : axe, pas nul refusé avec un message (saisie gardée)')
  await page.getByRole('textbox', { name: 'Dernière graduation de l’axe' }).fill('16')
  await page.getByRole('textbox', { name: 'Pas des graduations' }).fill('2')
  await page.getByRole('button', { name: 'Appliquer' }).click()
  await page.waitForTimeout(200)
  const nombresAxe = await page.locator('.gabarit--moustaches svg text.gabarit-mono').allTextContents()
  verifier(nombresAxe.join(' ') === '0 2 4 6 8 10 12 14 16', `Boîte : axe de 0 à 16, pas 2 (${nombresAxe.join(' ')})`)
  await page.getByRole('button', { name: /^Axe : de 0 à 16/ }).click()
  await deselectionner()
  await page.waitForTimeout(300)
  await capture(page, CAPTURES, '2-boite-a-moustaches', SCENE)

  // ---------- tableau à double entrée ----------
  await nouvellePage()
  await poser(/Tableau à double entrée/)
  verifier((await page.locator('.gabarit--doubleEntree').count()) === 1, 'Double entrée : posé')
  await remplir('c0-0', '6')
  await remplir('c0-1', '12')
  await remplir('c1-0', '9')
  await fermerClavier()
  await page.waitForTimeout(150)
  verifier((await katex('.gabarit--doubleEntree [data-etiquette="tl0"]')) === '18', 'Double entrée : total de ligne calculé (18)')
  verifier((await page.locator('.gabarit--doubleEntree [data-etiquette="tl0"].calcule .gabarit-calcule').count()) === 1, 'Double entrée : marqué « calculé », en gris')
  verifier((await page.locator('.gabarit--doubleEntree [data-etiquette="tl1"] .katex').count()) === 0, 'Double entrée : ligne incomplète, total pas encore écrit')
  await remplir('c1-1', '13')
  await remplir('r0', 'Fille')
  await fermerClavier()
  await page.waitForTimeout(150)
  verifier((await katex('.gabarit--doubleEntree [data-etiquette="tg"]')) === '40', 'Double entrée : total général 40')
  verifier((await page.locator('.gabarit--doubleEntree [data-case="r0"]').textContent()).includes('Fille'), 'Double entrée : en-tête renommé (« Fille »)')
  const couleurCalc = await page.evaluate(() => getComputedStyle(document.querySelector('.gabarit--doubleEntree [data-etiquette="tc0"]')).color)
  verifier(couleurCalc === 'rgb(107, 122, 134)', `Double entrée : totaux en gris (${couleurCalc})`)
  await page.getByRole('button', { name: '+ ligne' }).click()
  await page.getByRole('button', { name: '+ colonne' }).click()
  await page.waitForTimeout(200)
  verifier((await page.locator('.gabarit--doubleEntree [data-case="c2-2"]').count()) === 1, 'Double entrée : + ligne, + colonne (3 × 3)')
  verifier((await page.locator('.objet-retirer-rang').count()) === 6, 'Double entrée : une croix par ligne et par colonne')
  verifier((await pluspetiteCible(page, '.objet-retirer-rang')) >= 44 && (await pluspetiteCible(page, '.objet-barre button')) >= 44, 'Double entrée : croix et boutons ≥ 44 px')
  await page.getByRole('button', { name: /Retirer la ligne « A3 »/ }).click()
  await page.getByRole('button', { name: /Retirer la colonne « B3 »/ }).click()
  await page.waitForTimeout(200)
  verifier((await page.locator('.gabarit--doubleEntree [data-case="c2-0"]').count()) === 0 && (await page.locator('.objet-retirer-rang').count()) === 0, 'Double entrée : croix → retour à 2 × 2 (plus de croix)')
  verifier((await katex('.gabarit--doubleEntree [data-etiquette="tg"]')) === '40' && (await page.locator('.gabarit--doubleEntree [data-case="r0"]').textContent()).includes('Fille'), 'Double entrée : contenu gardé après le retrait')
  await page.keyboard.press('Control+z')
  await page.waitForTimeout(200)
  verifier((await page.locator('.gabarit--doubleEntree [data-case="k2"]').count()) === 1, 'Double entrée : Ctrl+Z remet la colonne retirée')
  await page.keyboard.press('Control+z')
  await page.keyboard.press('Control+z')
  await page.keyboard.press('Control+z')
  await page.waitForTimeout(200)
  verifier((await page.locator('.gabarit--doubleEntree [data-case="k2"]').count()) === 0 && (await page.locator('.gabarit--doubleEntree [data-case="r2"]').count()) === 0, 'Double entrée : Ctrl+Z défait aussi + ligne / + colonne')
  // Vérifier
  if ((await page.locator('.objet-barre').count()) === 0) await page.locator('.gabarit--doubleEntree [data-case="k0"]').click()
  await page.getByRole('button', { name: /^Totaux : calculés/ }).click()
  await page.getByRole('menuitemradio', { name: /vérifier/ }).click()
  await page.waitForTimeout(150)
  verifier((await page.locator('.gabarit--doubleEntree [data-case="tl0"]').count()) === 1, 'Double entrée : « vérifier » → la classe tape les totaux')
  await remplir('tl0', '18')
  await remplir('tl1', '21')
  await fermerClavier()
  await page.waitForTimeout(150)
  verifier((await page.locator('.gabarit--doubleEntree svg path[stroke="#009E73"]').count()) === 1, 'Double entrée : coche verte pour le total juste seulement')
  await page.getByRole('button', { name: /^Totaux : vérifier/ }).click()
  await page.getByRole('menuitemradio', { name: /^calculés/ }).click()
  await page.getByRole('button', { name: 'Probabilités', exact: true }).click()
  await page.waitForTimeout(200)
  verifier((await katex('.gabarit--doubleEntree [data-etiquette="c0-0"]')) === '\\frac{6}{40}', 'Probabilités : chaque case divisée par le total (6/40)')
  verifier((await katex('.gabarit--doubleEntree [data-etiquette="tg"]')) === '1', 'Probabilités : total général 1')
  verifier((await page.locator('.gabarit--doubleEntree [data-etiquette="etq-n"]').textContent()).includes('40'), 'Probabilités : N = 40 écrit sous le tableau')
  await capture(page, CAPTURES, '3-double-entree-probabilites', SCENE)
  await page.getByRole('button', { name: 'Écrire en décimal' }).click()
  await page.waitForTimeout(150)
  verifier((await katex('.gabarit--doubleEntree [data-etiquette="c0-0"]')) === '0{,}15', 'Probabilités : en décimal, virgule (0,15)')
  await page.getByRole('button', { name: 'Effectifs', exact: true }).click()
  await deselectionner()
  await page.waitForTimeout(250)
  await capture(page, CAPTURES, '3-double-entree-effectifs', SCENE)

  // ---------- cercle trigonométrique ----------
  await nouvellePage()
  await poser(/Cercle trigonométrique/)
  verifier((await page.locator('.gabarit--cercle').count()) === 1, 'Cercle : posé')
  verifier((await page.locator('.cercle-editeur').count()) === 1, 'Cercle : panneau à côté du cercle')
  verifier((await page.getByRole('button', { name: 'radians' }).count()) === 1, 'Cercle : radians proposés en 6e')
  const angle = page.getByRole('textbox', { name: 'Angle en degrés' })
  await angle.fill('15O')
  verifier((await texte('.cercle-editeur .droite-erreur'))?.includes('Écrivez un angle en degrés'), 'Cercle : angle illisible → message, saisie gardée')
  await angle.fill('150')
  await page.waitForTimeout(150)
  verifier((await page.locator('.gabarit--cercle [data-case="vcos"]').count()) === 1 && (await page.locator('.gabarit--cercle [data-case="vsin"]').count()) === 1, 'Cercle : cases de lecture du cosinus et du sinus')
  verifier((await katex('.gabarit--cercle [data-etiquette="etq-angle"]')) === '150^\\circ', 'Cercle : angle 150° en KaTeX')
  const largeurCercle = () => page.evaluate(() => Math.round(document.querySelector('.gabarit--cercle svg circle[r]')?.getBoundingClientRect().width ?? 0))
  const avantTan = await largeurCercle()
  // Décocher tangente / cotangente fait regrandir le cercle jusqu'à sa taille d'avant (demande du professeur).
  for (const nom of ['tangente', 'cotangente']) await page.getByRole('checkbox', { name: nom, exact: true }).check()
  await page.waitForTimeout(150)
  const avecTan = await largeurCercle()
  for (const nom of ['tangente', 'cotangente']) await page.getByRole('checkbox', { name: nom, exact: true }).uncheck()
  await page.waitForTimeout(150)
  const apresTan = await largeurCercle()
  verifier(avecTan < avantTan && Math.abs(apresTan - avantTan) <= 2, `Cercle : réduit avec tangente / cotangente (${avantTan} → ${avecTan}), puis regrandi en décochant (${apresTan})`)
  for (const nom of ['tangente', 'cotangente', 'Angle associé (symétrique)']) await page.getByRole('checkbox', { name: nom, exact: true }).check()
  await page.waitForTimeout(150)
  verifier((await page.locator('.gabarit--cercle [data-case="vtan"]').count()) === 1 && (await page.locator('.gabarit--cercle [data-case="vcot"]').count()) === 1, 'Cercle : tangente (axe x = 1) et cotangente (axe y = 1)')
  verifier((await page.locator('.gabarit--cercle [data-etiquette="etq-mp"]').count()) === 1, 'Cercle : point symétrique M′')
  const traits = await page.evaluate(() => [...document.querySelectorAll('.gabarit--cercle svg line')].filter((l) => Number(l.getAttribute('stroke-width')) >= 6).map((l) => `${l.getAttribute('stroke')}|${l.getAttribute('stroke-dasharray') ?? 'plein'}`))
  verifier(new Set(traits).size === 4, `Cercle : quatre lignes, couleur ET trait distincts (${[...new Set(traits)].join(', ')})`)
  verifier((await pluspetiteCible(page, '.cercle-editeur button, .cercle-coche')) >= 44, 'Cercle : cibles du panneau ≥ 44 px')
  verifier(await dansFenetre(page, '.cercle-editeur'), 'Cercle : panneau dans la fenêtre')
  verifier((await pluspetiteCible(page, '.gabarit-poignee')) >= 44, 'Cercle : poignée du point M ≥ 44 px')
  await deselectionner()
  await page.waitForTimeout(250)
  await capture(page, CAPTURES, '4-cercle-150', SCENE)
  await page.locator('.gabarit--cercle [data-etiquette="etq-m"]').click()
  await page.waitForTimeout(200)
  await page.getByRole('textbox', { name: 'Angle en degrés' }).fill('90')
  await page.waitForTimeout(150)
  verifier((await katex('.gabarit--cercle [data-etiquette="vtan"]')).includes('pas défini'), 'Cercle : tan 90° pas défini')
  await page.getByRole('textbox', { name: 'Angle en degrés' }).fill('180')
  await page.waitForTimeout(150)
  verifier((await katex('.gabarit--cercle [data-etiquette="vcot"]')).includes('pas défini'), 'Cercle : cot 180° pas défini')
  await page.getByRole('textbox', { name: 'Angle en degrés' }).fill('150')
  await page.getByRole('checkbox', { name: 'Valeurs exactes dans les cases' }).check()
  await page.waitForTimeout(150)
  verifier((await katex('.gabarit--cercle [data-etiquette="vcos"]')) === '-\\frac{\\sqrt{3}}{2}', 'Cercle : valeur exacte de cos 150° (−√3/2)')
  verifier((await katex('.gabarit--cercle [data-etiquette="vcot"]')) === '-\\sqrt{3}', 'Cercle : valeur exacte de cot 150° (−√3)')
  // Glisser M vers 58° : accroché à 60°.
  const geo = await page.evaluate(() => {
    const g = document.querySelector('.gabarit--cercle')
    const r = g.getBoundingClientRect()
    const k = r.width / g.offsetWidth
    const p = document.querySelector('.gabarit-poignee').getBoundingClientRect()
    return { cx: r.left + (g.offsetWidth / 2) * k, cy: r.top + (g.offsetHeight / 2) * k, R: 210 * k, px: p.left + p.width / 2, py: p.top + p.height / 2 }
  })
  await page.mouse.move(geo.px, geo.py)
  await page.mouse.down()
  const cible = [geo.cx + geo.R * Math.cos((58 * Math.PI) / 180), geo.cy - geo.R * Math.sin((58 * Math.PI) / 180)]
  for (let i = 1; i <= 10; i++) await page.mouse.move(geo.px + ((cible[0] - geo.px) * i) / 10, geo.py + ((cible[1] - geo.py) * i) / 10)
  await page.mouse.up()
  await page.waitForTimeout(200)
  verifier((await page.getByRole('textbox', { name: 'Angle en degrés' }).inputValue()) === '60', `Cercle : M glissé, accroché à 60° (${await page.getByRole('textbox', { name: 'Angle en degrés' }).inputValue()})`)
  await page.getByRole('button', { name: 'radians' }).click()
  await page.waitForTimeout(150)
  verifier((await page.getByRole('textbox', { name: /Angle en radians/ }).inputValue()) === 'π/3', 'Cercle : radians → « π/3 »')
  verifier((await katex('.gabarit--cercle [data-etiquette="etq-angle"]')) === '\\frac{\\pi}{3}', 'Cercle : angle π/3 en KaTeX')
  await page.getByRole('textbox', { name: /Angle en radians/ }).fill('5π/6')
  await page.waitForTimeout(150)
  await deselectionner()
  await page.waitForTimeout(250)
  await capture(page, CAPTURES, '4-cercle-radians-exactes', SCENE)

  // ---------- fonds ----------
  await nouvellePage()
  await page.locator('.blanc-fond').click()
  await page.waitForTimeout(200)
  const fonds = await page.locator('.projection-menu-fond .menu-fond-choix[role="menuitemradio"]').allTextContents()
  verifier(fonds.map((t) => t.replace('nouveau', '').trim()).join('|') === 'Uni|Quadrillé|Repère (traceur)|Papier pointé|Repère vierge|Espace (3D)', `Fond : nouvelles entrées à la fin (Espace (3D) de la planche 4 en dernier) (${fonds.join(' | ')})`)
  verifier((await page.locator('.projection-menu-fond .pastille-nouveau').count()) === 3, 'Fond : pastille « nouveau » sur les trois (papier pointé, repère vierge, espace)')
  await page.getByRole('menuitemradio', { name: /Papier pointé/ }).click()
  await page.waitForTimeout(200)
  verifier((await page.locator('.projection-blanc[aria-label*="papier pointé"]').count()) === 1, 'Fond : papier pointé')
  verifier((await page.locator('.projection-menu-fond .menu-carreau').count()) === 3, 'Fond : taille des carreaux (petits, moyens, grands)')
  verifier((await pluspetiteCible(page, '.projection-menu-fond button')) >= 44, 'Fond : cibles du menu ≥ 44 px')
  await page.getByRole('menuitemradio', { name: 'grands' }).click()
  await page.waitForTimeout(200)
  verifier((await page.locator('.projection-scene--principale .projection-blanc[data-carreau="56"]').count()) === 1, 'Fond : grands carreaux (56 px)')
  await capture(page, CAPTURES, '5-fond-papier-pointe-menu')
  await page.getByRole('menuitemradio', { name: /Repère vierge/ }).click()
  await page.getByRole('menuitemradio', { name: 'moyens' }).click()
  await page.waitForTimeout(200)
  verifier((await page.locator('.projection-blanc[aria-label*="repère vierge"]').count()) === 1, 'Fond : repère vierge')
  verifier((await page.locator('.blanc-traceur').count()) === 0, 'Fond : repère vierge sans traceur')
  await page.keyboard.press("Escape")
  await page.waitForTimeout(200)
  await capture(page, CAPTURES, '5-fond-repere-vierge', SCENE)
  // Le compas compte les carreaux de la page : rien à vérifier ici (unité), on s'assure seulement que la page reste propre.
  verifier(erreurs.length === 0, `Aucune erreur avant le rechargement (${erreurs.slice(0, 3).join(' | ')})`)

  // ---------- rechargement ----------
  await page.waitForTimeout(900)
  const avant = await lireConserve(page, CLE)
  const types = (d) => (d?.pages ?? []).flatMap(([, l]) => l).filter((e) => e.genre === 'gabarit').map((e) => e.type).sort().join(',')
  const fondsPages = (d) => Object.values(d?.blanches ?? {}).flat().map((p) => `${p.fond}${p.carreau ? `@${p.carreau}` : ''}`).join(',')
  verifier(types(avant) === 'cercle,doubleEntree,moustaches', `Conservation : trois gabarits (${types(avant)})`)
  verifier(/repereVierge@40/.test(fondsPages(avant)), `Conservation : fond et taille des carreaux de la page (${fondsPages(avant)})`)
  const cercleAvant = (avant?.pages ?? []).flatMap(([, l]) => l).find((e) => e.type === 'cercle')
  verifier(cercleAvant?.angle === '5π/6' && cercleAvant.unite === 'rad' && cercleAvant.voir.tan && cercleAvant.voir.exactes, 'Conservation : angle, unité et cases cochées du cercle')
  await page.reload({ waitUntil: 'domcontentloaded' })
  await page.waitForSelector('.projection-scene-diapo .diapo, .projection-scene-diapo .projection-blanc', { timeout: 40000 })
  await page.waitForTimeout(800)
  const apres = await lireConserve(page, CLE)
  verifier(types(apres) === types(avant) && fondsPages(apres) === fondsPages(avant), `Rechargement : mêmes gabarits et fonds (${types(apres)} ; ${fondsPages(apres)} / avant ${fondsPages(avant)})`)
  if ((await page.locator('.projection-blanc').count()) === 0) {
    await page.keyboard.press('b')
    await page.waitForTimeout(600)
  }
  for (let i = 0; i < 6 && (await page.locator('.gabarit--cercle').count()) === 0; i++) {
    if (await page.getByRole('button', { name: 'Page blanche précédente' }).isDisabled()) break
    await page.getByRole('button', { name: 'Page blanche précédente' }).click()
    await page.waitForTimeout(300)
  }
  verifier((await katex('.gabarit--cercle [data-etiquette="vcos"]')) === '-\\frac{\\sqrt{3}}{2}', 'Rechargement : le cercle est redessiné (5π/6, valeurs exactes)')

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
} catch (e) {
  console.error(e)
  verifier(false, `Exception : ${e.message}`)
  await page.screenshot({ path: join(CAPTURES, 'erreur.png') }).catch(() => {})
}
verifier(erreurs.length === 0, `0 erreur console (${erreurs.slice(0, 5).join(' | ')})`)
await writeFile(join(CAPTURES, 'erreurs-console.txt'), erreurs.join('\n'))
await ctx.close()

// ---------- 4e : jamais de radians ----------
const q = await contexte(browser)
try {
  await projeter(q.page, '/4e/fonction-second-degre/projeter?etapes=etudier')
  await q.page.keyboard.press('b')
  await q.page.waitForTimeout(600)
  await q.page.locator('.blanc-gabarit').click()
  await q.page.getByRole('radio', { name: /Cercle trigonométrique/ }).click()
  await q.page.getByRole('button', { name: 'Poser sur la page' }).click()
  await q.page.waitForTimeout(400)
  verifier((await q.page.locator('.cercle-editeur').count()) === 1 && (await q.page.getByRole('button', { name: 'radians' }).count()) === 0, '4e : cercle en degrés seulement (pas de bouton « radians »)')
} catch (e) {
  verifier(false, `Exception 4e : ${e.message}`)
}
verifier(q.erreurs.length === 0, `4e : 0 erreur console (${q.erreurs.slice(0, 3).join(' | ')})`)
await q.ctx.close()
await browser.close()
srv.close()
process.exit(bilan() ? 1 : 0)
