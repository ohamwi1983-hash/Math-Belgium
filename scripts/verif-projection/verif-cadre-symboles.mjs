/*
 * Vérification Playwright du chantier « cadre du cours comme une zone de texte + page Symboles » (13/12/2026) :
 * - cadre du cours : éditeur de texte (phrase avec $…$ et **gras**, bascule « Formule », aperçu, Tab / Maj+Tab, boutons de
 *   ligne, Entrée, Échap), page Symboles dans l'éditeur, au DOIGT (hasTouch) le champ reçoit le focus et accepte du texte,
 *   ancien cadre (données d'avant injectées) rendu à l'identique, rendu gardé au rechargement ;
 * - petits claviers (tableau de signes) : page Symboles (bascule « αβ… » / « 123 », taille du clavier inchangée, ∄ / tan / ℝ / =
 *   insérés et rendus), mot « tan » tapé au clavier ;
 * - outil « Texte » : même page Symboles (insertion au curseur, phrase et Formule, Échap), deux écrans (local à la fenêtre) ;
 * - 1 280 × 720 et 1 024 × 600, clair et sombre, cibles ≥ 44 px, aucun défilement horizontal, 0 erreur console.
 * NON importé par l'application. Usage : node scripts/verif-projection/verif-cadre-symboles.mjs <build> <dossier des captures>
 */
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { BASE, capture, compteur, contexte, dansFenetre, lireConserve, navigateur, pluspetiteCible, projeter, serveur } from './commun.mjs'

const [, , BUILD, CAPTURES = 'captures-cadre-symboles'] = process.argv
if (!BUILD) {
  console.error('Usage : node scripts/verif-projection/verif-cadre-symboles.mjs <build> <captures>')
  process.exit(1)
}
await mkdir(CAPTURES, { recursive: true })
const { verifier, bilan } = compteur()
const srv = await serveur(BUILD)
const browser = await navigateur()
const CHAPITRE = '/6e-6h/coniques/projeter?etapes=excentricite'
const CLE = '6e-6h/coniques'
const SCENE = '.projection-scene--principale .projection-scene-cadre'
/** LaTeX des anciennes lignes, relevé sur le code d'avant (d65f997, `purs-symboles.test.ts`). */
const ANCIEN = {
  titre: ['Théorème de Pythagore', '\\text{Théorème}\\ \\text{de}\\ \\text{Pythagore}'],
  't-0': ['Dans un triangle rectangle,', '\\text{Dans}\\ \\text{un}\\ \\text{triangle}\\ \\text{rectangle}{,}'],
  't-1': ['le carré de l’hypoténuse vaut', '\\text{le}\\ \\text{carré}\\ \\text{de}\\ \\text{l’}\\text{hypoténuse}\\ \\text{vaut}'],
  't-2': ['a² = b² + c²', 'a^2\\ =\\ b^2\\ +\\ c^2'],
}

const pause = (p, ms = 150) => p.waitForTimeout(ms)
const pasDeDefilement = (p) => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)
const actif = (p) => p.evaluate(() => (document.activeElement?.className ?? '') + '')
const boite = async (p, s) => {
  const b = await p.locator(s).first().boundingBox()
  return b ? [Math.round(b.width), Math.round(b.height)] : [0, 0]
}

function outils(page) {
  const o = {
    async deselectionner() {
      for (let i = 0; i < 4 && (await page.locator('.objet-cadre, .gabarit-clavier').count()) > 0; i++) {
        await page.keyboard.press('Escape')
        await pause(page)
      }
    },
    async poser(nom) {
      await page.locator('.blanc-gabarit').first().click()
      await pause(page, 250)
      await page.getByRole('radio', { name: nom }).click()
      await page.getByRole('button', { name: 'Poser sur la page' }).click()
      await pause(page, 400)
    },
    async nouvellePage() {
      await o.deselectionner()
      await page.getByRole('button', { name: 'Nouvelle page' }).click()
      await pause(page, 300)
    },
    async ouvrir(id, gabarit = 'cadre') {
      await page.locator(`.projection-scene--principale .gabarit--${gabarit} .gabarit-case[data-case="${id}"]`).first().click()
      await pause(page)
    },
    tex: (id, g = 'cadre') => page.locator(`.projection-scene--principale .gabarit--${g} [data-case="${id}"]`).first().getAttribute('data-tex'),
    rendu: (id) => page.locator(`.projection-scene--principale .gabarit--cadre [data-case="${id}"]`).first().getAttribute('data-rendu'),
    champ: () => page.locator('.gabarit-clavier .clavier-champ'),
  }
  return o
}

/** Dialogue « Deux versions de vos annotations » (copie du compte du faux client) : garder celle qui est affichée. */
async function garderCelleCi(page) {
  const b = page.getByRole('button', { name: 'Garder celle-ci' })
  if (await b.count()) {
    await b.click()
    await pause(page, 300)
  }
}

async function cadreDansDonnees(page, n = -1) {
  await page.waitForTimeout(900)
  const d = await lireConserve(page, CLE)
  const l = (d?.pages ?? []).flatMap(([, x]) => x).filter((e) => e.genre === 'gabarit' && e.type === 'cadre')
  return n < 0 ? l[l.length + n] : l[n]
}

// =====================================================================================================================
// 1. Cadre du cours au clavier (1 280 × 720, dsf 2)
// =====================================================================================================================
const { ctx, page, erreurs } = await contexte(browser, { dsf: 2 })
const o = outils(page)
try {
  await projeter(page, CHAPITRE)
  await page.keyboard.press('b')
  await pause(page, 600)
  verifier((await page.locator('.projection-blanc').count()) === 1, 'Écran blanc ouvert')

  // ---------- ancien cadre : données d'avant injectées ----------
  await o.poser(/^Cadre du cours/)
  await o.deselectionner()
  await page.waitForTimeout(900)
  const d0 = await lireConserve(page, CLE)
  let injecte = false
  for (const [, l] of d0?.pages ?? [])
    for (const e of l)
      if (e.genre === 'gabarit' && e.type === 'cadre') {
        e.cases = Object.fromEntries(Object.entries(ANCIEN).map(([k, [v]]) => [k, v]))
        delete e.rendus
        injecte = true
      }
  // Plus récente que la copie du compte (faux client) : c'est elle qui s'affiche (« Garder celle-ci » si on le demande).
  if (d0) d0.maj = Date.now() + 60000
  verifier(injecte, 'Ancien cadre : données relues et remplacées par des lignes d’avant (sans « rendus »)')
  await page.evaluate(
    ({ cle, d }) =>
      new Promise((ok) => {
        const r = indexedDB.open('math-belgium-projection', 1)
        r.onsuccess = () => {
          const t = r.result.transaction('annotations', 'readwrite')
          t.objectStore('annotations').put(d, cle)
          t.oncomplete = () => ok(true)
          t.onerror = () => ok(false)
        }
      }),
    { cle: CLE, d: d0 },
  )
  await page.reload({ waitUntil: 'domcontentloaded' })
  await page.waitForSelector('.projection-scene-diapo .diapo, .projection-scene-diapo .projection-blanc', { timeout: 40000 })
  await pause(page, 800)
  await garderCelleCi(page)
  if ((await page.locator('.projection-blanc').count()) === 0) {
    await page.keyboard.press('b')
    await pause(page, 600)
  }
  for (const [id, [, l]] of Object.entries(ANCIEN)) {
    verifier((await o.tex(id)) === l, `Ancien cadre : « ${id} » rendu comme avant (${await o.tex(id)})`)
    verifier((await o.rendu(id)) === null, `Ancien cadre : « ${id} » sans rendu nouveau`)
  }
  verifier((await page.locator('.projection-scene--principale .gabarit--cadre [data-case="t-0"] .katex').count()) === 1, 'Ancien cadre : ligne en KaTeX (rendu d’avant)')
  await capture(page, CAPTURES, 'ancien-cadre', SCENE)
  // Ouvrir une ancienne ligne, passer à la suivante, fermer : rien ne change tant qu'on ne la modifie pas.
  await o.ouvrir('t-0')
  verifier((await page.locator('.editeur-cadre').count()) === 1, 'Ancien cadre : éditeur de texte ouvert (pas le petit clavier des signes)')
  verifier((await page.locator('.gabarit-clavier [aria-label="signe moins"]').count()) === 0, 'Cadre : plus de touches de signes (+ − 0 ‖ ↗ ↘)')
  verifier((await page.locator('.editeur-cadre .posee-aide').textContent()).includes('Ligne écrite avant'), 'Ancien cadre : l’éditeur dit que la ligne garde son rendu')
  verifier((await page.locator('.editeur-cadre .editeur-cadre-apercu .katex').count()) === 1, 'Ancien cadre : aperçu = rendu d’avant')
  await page.keyboard.press('Tab')
  await pause(page)
  await page.keyboard.press('Escape')
  await pause(page)
  await o.deselectionner()
  const c1 = await cadreDansDonnees(page)
  verifier(!c1?.rendus || Object.keys(c1.rendus).length === 0, `Ancien cadre ouvert puis fermé : aucune donnée nouvelle (${JSON.stringify(c1?.rendus)})`)
  // Modifier une ligne : elle seule passe au nouveau rendu.
  await o.ouvrir('t-2')
  await o.champ().press('End')
  await page.keyboard.type(' (Pythagore)')
  await pause(page)
  verifier((await o.rendu('t-2')) === 'phrase' && (await o.rendu('t-0')) === null && (await o.tex('t-0')) === ANCIEN['t-0'][1], 'Ancien cadre : seule la ligne modifiée prend le rendu « phrase »')
  await page.keyboard.press('Control+z')
  await o.deselectionner()
  await page.keyboard.press('Control+z')
  await pause(page)
  verifier((await o.rendu('t-2')) === null && (await o.tex('t-2')) === ANCIEN['t-2'][1], 'Ancien cadre : Ctrl+Z rend la ligne d’avant et son rendu')

  // ---------- nouveau cadre : phrase, gras, formule ----------
  await o.nouvellePage()
  await o.poser(/^Cadre du cours/)
  await o.ouvrir('t-0')
  verifier((await page.locator('.editeur-cadre').count()) === 1 && (await actif(page)).includes('clavier-champ'), 'Nouveau cadre : éditeur ouvert, champ en focus')
  verifier(await o.champ().evaluate((e) => e.type === 'text' && !e.hasAttribute('inputmode')), 'Champ : type="text", pas d’inputmode')
  await page.keyboard.type('Soit $f(x)=\\frac{1}{x}$ une **fonction**')
  await pause(page)
  verifier((await o.champ().inputValue()) === 'Soit $f(x)=\\frac{1}{x}$ une **fonction**', 'Phrase tapée gardée telle quelle')
  const l0 = '.projection-scene--principale .gabarit--cadre [data-case="t-0"]'
  verifier((await o.rendu('t-0')) === 'phrase', 'Ligne 1 : rendu « phrase »')
  verifier((await page.locator(`${l0} .katex .mfrac`).count()) === 1, 'Ligne 1 : fraction 1/x en KaTeX')
  verifier((await page.locator(`${l0} strong`).textContent()) === 'fonction', 'Ligne 1 : « fonction » en gras')
  verifier((await page.locator('.editeur-cadre-apercu .katex .mfrac').count()) === 1, 'Aperçu en direct dans l’éditeur')
  verifier((await pluspetiteCible(page, '.editeur-cadre button, .editeur-cadre .clavier-champ')) >= 44, `Éditeur du cadre : cibles ≥ 44 px (${await pluspetiteCible(page, '.editeur-cadre button, .editeur-cadre .clavier-champ')})`)
  verifier(await dansFenetre(page, '.editeur-cadre'), 'Éditeur du cadre dans la fenêtre')
  await capture(page, CAPTURES, 'cadre-ecriture')
  // Tab : ligne suivante ; ligne en « Formule ».
  await page.keyboard.press('Tab')
  await pause(page)
  verifier((await page.locator('.gabarit--cadre .gabarit-case.active[data-case="t-1"]').count()) === 1 && (await actif(page)).includes('clavier-champ'), 'Tab : ligne 2, champ en focus')
  await page.getByRole('button', { name: 'Formule', exact: true }).click()
  await page.keyboard.type('f(x) = 2,5x^2 - 1')
  await pause(page)
  verifier((await o.rendu('t-1')) === 'formule' && (await o.tex('t-1')) === 'f(x) = 2{,}5x^2 - 1', `Ligne 2 : « Formule » (${await o.tex('t-1')})`)
  verifier((await page.getByRole('button', { name: 'Formule', exact: true }).getAttribute('aria-pressed')) === 'true', 'Bouton « Formule » enfoncé')
  await page.keyboard.press('Shift+Tab')
  await pause(page)
  verifier((await o.champ().inputValue()).startsWith('Soit') && (await page.getByRole('button', { name: 'Formule', exact: true }).getAttribute('aria-pressed')) === 'false', 'Maj+Tab : retour à la ligne 1 (phrase)')
  await page.getByRole('button', { name: 'ligne suivante' }).click()
  await page.getByRole('button', { name: 'ligne suivante' }).click()
  await pause(page)
  verifier((await page.locator('.gabarit--cadre .gabarit-case.active[data-case="t-2"]').count()) === 1, 'Bouton « ligne → » : ligne 3')
  // Page Symboles dans l'éditeur du cadre.
  const tailleEditeur = await boite(page, '.editeur-cadre')
  await page.keyboard.type('Pour tout x ')
  await page.getByRole('button', { name: 'αβ… : page Symboles' }).click()
  await pause(page)
  verifier((await page.locator('.editeur-cadre .page-symboles').count()) === 1, 'Cadre : page Symboles ouverte')
  verifier(JSON.stringify(await boite(page, '.editeur-cadre')) === JSON.stringify(tailleEditeur), `Cadre : éditeur de même taille avec la page Symboles (${tailleEditeur} → ${await boite(page, '.editeur-cadre')})`)
  await page.getByRole('button', { name: '∈ ℝ : Ensembles' }).click()
  await page.getByRole('button', { name: 'appartient à', exact: true }).click()
  await page.getByRole('button', { name: 'réels privés de zéro' }).click()
  await pause(page)
  verifier((await o.champ().inputValue()) === 'Pour tout x $\\in \\mathbb{R}_0$', `Cadre : symboles réunis dans une formule ($…$) (${await o.champ().inputValue()})`)
  verifier((await actif(page)).includes('clavier-champ'), 'Cadre : le focus reste dans le champ')
  await page.keyboard.type(', ')
  await page.getByRole('button', { name: '⇒ ∀ : Logique' }).click()
  await page.getByRole('button', { name: 'il n’existe pas' }).click()
  await pause(page)
  verifier((await o.champ().inputValue()).endsWith(', $\\nexists $'), 'Cadre : ∄ en phrase')
  verifier((await page.locator('.projection-scene--principale .gabarit--cadre [data-case="t-2"] .katex .mathbb, .projection-scene--principale .gabarit--cadre [data-case="t-2"] .katex .amsrm').count()) >= 1, 'Cadre : ℝ rendu (mathbb)')
  await page.getByRole('button', { name: 'αβ… : page Symboles' }).click()
  // Titre et gras par le bouton « G ».
  await page.keyboard.press('Shift+Tab')
  await page.keyboard.press('Shift+Tab')
  await page.keyboard.press('Shift+Tab')
  await pause(page)
  verifier((await page.locator('.gabarit--cadre .gabarit-case.active[data-case="titre"]').count()) === 1, 'Maj+Tab : case du titre')
  await page.keyboard.type('Fonction ')
  await page.getByRole('button', { name: 'Gras (**…**)' }).click()
  await page.keyboard.type('inverse')
  await pause(page)
  verifier((await o.champ().inputValue()) === 'Fonction **inverse**', `Bouton « G » : gras autour du curseur (${await o.champ().inputValue()})`)
  await page.keyboard.press('Enter')
  await pause(page)
  verifier((await page.locator('.editeur-cadre').count()) === 0 && (await page.locator('.objet-cadre').count()) === 1, 'Entrée : éditeur fermé, cadre encore choisi')
  await o.ouvrir('t-1')
  await page.keyboard.press('Escape')
  await pause(page)
  verifier((await page.locator('.editeur-cadre').count()) === 0 && (await page.locator('.objet-cadre').count()) === 1, 'Échap : éditeur fermé d’abord')
  await page.keyboard.press('Escape')
  await pause(page)
  verifier((await page.locator('.objet-cadre').count()) === 0, 'Échap encore : cadre désélectionné')
  await capture(page, CAPTURES, 'cadre-pose', SCENE)
  // Rechargement : texte et rendus gardés.
  const c2 = await cadreDansDonnees(page)
  verifier(c2?.rendus?.['t-0'] === 'phrase' && c2.rendus['t-1'] === 'formule' && c2.rendus.titre === 'phrase', `Données : rendus par case (${JSON.stringify(c2?.rendus)})`)
  await page.reload({ waitUntil: 'domcontentloaded' })
  await page.waitForSelector('.projection-scene-diapo .diapo, .projection-scene-diapo .projection-blanc', { timeout: 40000 })
  await pause(page, 800)
  await garderCelleCi(page)
  if ((await page.locator('.projection-blanc').count()) === 0) {
    await page.keyboard.press('b')
    await pause(page, 600)
  }
  // La dernière page blanche ouverte est celle du nouveau cadre.
  for (let i = 0; i < 4 && (await page.locator('.projection-scene--principale .gabarit--cadre [data-rendu="formule"]').count()) === 0; i++) {
    const suiv = page.getByRole('button', { name: 'Page blanche suivante' })
    if ((await suiv.count()) === 0 || (await suiv.isDisabled())) break
    await suiv.click()
    await pause(page, 300)
  }
  verifier((await o.rendu('t-1')) === 'formule' && (await page.locator(`${l0} .katex .mfrac`).count()) === 1 && (await page.locator('.projection-scene--principale .gabarit--cadre [data-case="titre"] strong').count()) === 1, 'Rechargement : phrase, formule et gras gardés')

  // ---------- tableau de signes : page Symboles ----------
  await o.nouvellePage()
  await o.poser(/^Tableau de signes/)
  await o.ouvrir('v1', 'signes')
  const normal = await boite(page, '.gabarit-clavier')
  verifier((await page.locator('.clavier-touches [aria-label="signe moins"]').count()) === 1, 'Signes : touches habituelles')
  await page.getByRole('button', { name: 'αβ… : page Symboles' }).click()
  await pause(page)
  verifier((await page.locator('.gabarit-clavier .page-symboles').count()) === 1 && (await page.locator('.clavier-touches [aria-label="signe moins"]').count()) === 0, 'Signes : page Symboles à la place des touches')
  verifier(JSON.stringify(await boite(page, '.gabarit-clavier')) === JSON.stringify(normal), `Signes : clavier de même taille (${normal} → ${await boite(page, '.gabarit-clavier')})`)
  verifier((await page.locator('.page-symboles .symboles-onglet').count()) === 6, 'Page Symboles : six familles')
  verifier((await pluspetiteCible(page, '.gabarit-clavier button')) >= 44, `Page Symboles : cibles ≥ 44 px (${await pluspetiteCible(page, '.gabarit-clavier button')})`)
  const noms = await page.locator('.page-symboles .clavier-touche').evaluateAll((l) => l.every((b) => (b.getAttribute('aria-label') ?? '').length > 1))
  verifier(noms, 'Page Symboles : chaque touche a un nom accessible')
  await page.getByRole('button', { name: '⇒ ∀ : Logique' }).click()
  await capture(page, CAPTURES, 'signes-symboles')
  await page.getByRole('button', { name: 'il n’existe pas' }).click()
  await pause(page)
  verifier((await o.champ().inputValue()) === '∄' && (await o.tex('v1', 'signes')) === '\\nexists ', `Signes : ∄ inséré et rendu (${await o.tex('v1', 'signes')})`)
  verifier((await page.locator('.projection-scene--principale .gabarit--signes [data-case="v1"] .katex').count()) === 1, 'Signes : ∄ en KaTeX dans la case')
  await capture(page, CAPTURES, 'case-nexists', SCENE)
  // Case suivante (touche → de la page), tan, ℝ, =.
  await page.getByRole('button', { name: 'case suivante' }).click()
  await pause(page)
  const id2 = await page.locator('.gabarit--signes .gabarit-case.active').getAttribute('data-case')
  await page.getByRole('button', { name: 'f(x) : Fonctions' }).click()
  await page.getByRole('button', { name: 'tangente', exact: true }).click()
  await page.keyboard.type('x')
  await pause(page)
  verifier((await o.tex(id2, 'signes'))?.startsWith('\\tan'), `Signes : tan inséré et rendu droit (${await o.tex(id2, 'signes')})`)
  await o.champ().fill('')
  await page.getByRole('button', { name: '∈ ℝ : Ensembles' }).click()
  await page.getByRole('button', { name: 'ensemble des réels' }).click()
  await page.getByRole('button', { name: '= ≠ : Relations' }).click()
  await page.getByRole('button', { name: 'égal', exact: true }).click()
  await pause(page)
  verifier((await o.champ().inputValue()) === 'ℝ = ' && (await o.tex(id2, 'signes')) === '\\mathbb{R}\\ =', `Signes : ℝ et = insérés et rendus (${await o.tex(id2, 'signes')})`)
  await page.getByRole('button', { name: '123 : revenir aux touches habituelles' }).click()
  await pause(page)
  verifier((await page.locator('.clavier-touches [aria-label="signe moins"]').count()) === 1 && JSON.stringify(await boite(page, '.gabarit-clavier')) === JSON.stringify(normal), 'Signes : « 123 » rend les touches habituelles, même taille')
  // Tapé au clavier de l'ordinateur.
  await o.champ().fill('')
  await page.keyboard.type('tan')
  await pause(page)
  verifier((await o.tex(id2, 'signes')) === '\\tan ', 'Signes : « tan » tapé → rendu droit')
  await page.getByRole('button', { name: 'valider' }).click()
  await o.deselectionner()
  verifier(await pasDeDefilement(page), 'Aucun défilement horizontal')
  verifier(erreurs.length === 0, `Parcours au clavier : 0 erreur console (${erreurs.slice(0, 3).join(' | ')})`)
} catch (e) {
  console.error(e)
  verifier(false, `Exception : ${e.message}`)
  await page.screenshot({ path: join(CAPTURES, 'erreur-1.png') }).catch(() => {})
}
await ctx.close()

// =====================================================================================================================
// 2. Outil « Texte » : page Symboles
// =====================================================================================================================
{
  const t = await contexte(browser, { dsf: 2 })
  const p = t.page
  try {
    await projeter(p, CHAPITRE)
    await p.keyboard.press('t')
    await pause(p, 300)
    const champ = p.locator('.posee-champ')
    verifier((await p.locator('.posee-editeur').count()) === 1, 'Texte : éditeur ouvert')
    await p.getByRole('button', { name: 'αβ… : page Symboles' }).click()
    await pause(p)
    verifier((await p.locator('.posee-editeur .page-symboles').count()) === 1, 'Texte : page Symboles ouverte (même composant)')
    verifier((await pluspetiteCible(p, '.posee-editeur button')) >= 44, `Texte : cibles ≥ 44 px (${await pluspetiteCible(p, '.posee-editeur button')})`)
    verifier(await dansFenetre(p, '.posee-editeur'), 'Texte : éditeur dans la fenêtre')
    // Formule (d'office) : LaTeX tel quel.
    const formule = (await p.getByRole('button', { name: 'Formule', exact: true }).getAttribute('aria-pressed')) === 'true'
    if (!formule) await p.getByRole('button', { name: 'Formule', exact: true }).click()
    await champ.fill('x')
    await p.getByRole('button', { name: '∈ ℝ : Ensembles' }).click()
    await p.getByRole('button', { name: 'appartient à', exact: true }).click()
    await p.getByRole('button', { name: 'ensemble des réels' }).click()
    await pause(p)
    verifier((await champ.inputValue()) === 'x\\in \\mathbb{R}', `Texte (Formule) : LaTeX inséré (${await champ.inputValue()})`)
    verifier((await p.locator('.posee-apercu-case .katex .mathbb, .posee-apercu-case .katex .amsrm').count()) >= 1, 'Texte (Formule) : ℝ rendu dans l’aperçu')
    verifier((await p.evaluate(() => document.activeElement?.classList.contains('posee-champ'))) === true, 'Texte : le focus revient au champ')
    // Phrase : $…$ ; insertion au curseur, sélection remplacée.
    await p.getByRole('button', { name: 'Formule', exact: true }).click()
    await champ.fill('Il  de solution')
    await champ.evaluate((e) => e.setSelectionRange(3, 3))
    await p.getByRole('button', { name: '⇒ ∀ : Logique' }).click()
    await p.getByRole('button', { name: 'il n’existe pas' }).click()
    await pause(p)
    verifier((await champ.inputValue()) === 'Il $\\nexists $ de solution', `Texte (phrase) : ∄ inséré au curseur entre $…$ (${await champ.inputValue()})`)
    verifier((await p.locator('.posee-apercu-case .katex').count()) === 1, 'Texte (phrase) : aperçu avec la formule')
    await champ.evaluate((e) => e.setSelectionRange(0, 2))
    await p.getByRole('button', { name: 'α β : Lettres grecques' }).click()
    await p.getByRole('button', { name: 'alpha', exact: true }).click()
    await pause(p)
    verifier((await champ.inputValue()) === '$\\alpha $ $\\nexists $ de solution', `Texte : sélection remplacée (${await champ.inputValue()})`)
    await capture(p, CAPTURES, 'texte-symboles')
    await p.keyboard.press('Escape')
    await pause(p)
    verifier((await p.locator('.posee-editeur').count()) === 0 && (await p.locator('.posee-texte:not(.apercu)').count()) === 0, 'Texte : Échap ferme sans rien poser')
    await p.keyboard.press('t')
    await pause(p, 300)
    await champ.fill('Si ')
    if ((await p.locator('.posee-editeur .page-symboles').count()) === 0) await p.getByRole('button', { name: 'αβ… : page Symboles' }).click()
    await p.getByRole('button', { name: '⇒ ∀ : Logique' }).click()
    await p.getByRole('button', { name: 'il n’existe pas' }).click()
    await p.getByRole('button', { name: 'Poser', exact: true }).click()
    await pause(p, 300)
    verifier((await p.locator('.posee-texte:not(.apercu) .katex').count()) === 1, 'Texte : posé avec le symbole rendu')
    verifier(t.erreurs.length === 0, `Outil Texte : 0 erreur console (${t.erreurs.slice(0, 3).join(' | ')})`)
  } catch (e) {
    console.error(e)
    verifier(false, `Texte : exception ${e.message}`)
    await p.screenshot({ path: join(CAPTURES, 'erreur-2.png') }).catch(() => {})
  }
  await t.ctx.close()
}

// =====================================================================================================================
// 3. Au doigt (hasTouch) : 1 024 × 600 (tablette), clair puis sombre
// =====================================================================================================================
for (const sombre of [false, true]) {
  const nom = sombre ? 'tablette-sombre' : 'tablette'
  const t = await contexte(browser, { largeur: 1024, hauteur: 600, toucher: true, sombre, dsf: 2 })
  const p = t.page
  const q = outils(p)
  try {
    await projeter(p, CHAPITRE)
    await p.keyboard.press('b')
    await pause(p, 600)
    await p.locator('.blanc-gabarit').first().tap()
    await pause(p, 250)
    await p.getByRole('radio', { name: /^Cadre du cours/ }).tap()
    await p.getByRole('button', { name: 'Poser sur la page' }).tap()
    await pause(p, 400)
    await p.locator('.projection-scene--principale .gabarit--cadre .gabarit-case[data-case="t-0"]').tap()
    await pause(p, 250)
    verifier((await actif(p)).includes('clavier-champ'), `${nom} : au doigt, le champ du cadre reçoit le focus (clavier de l’appareil)`)
    await p.keyboard.type('Au doigt : $x^2$ et **gras**')
    await pause(p)
    verifier((await q.champ().inputValue()) === 'Au doigt : $x^2$ et **gras**' && (await q.rendu('t-0')) === 'phrase', `${nom} : texte accepté au doigt`)
    verifier(await dansFenetre(p, '.editeur-cadre'), `${nom} : éditeur du cadre dans la fenêtre`)
    verifier((await pluspetiteCible(p, '.editeur-cadre button')) >= 44, `${nom} : cibles ≥ 44 px`)
    await p.getByRole('button', { name: 'αβ… : page Symboles' }).tap()
    await pause(p)
    await p.getByRole('button', { name: '⇒ ∀ : Logique' }).tap()
    await p.getByRole('button', { name: 'il n’existe pas' }).tap()
    await pause(p)
    verifier((await q.champ().inputValue()).includes('\\nexists'), `${nom} : symbole touché au doigt inséré`)
    await capture(p, CAPTURES, `cadre-${nom}`)
    await p.getByRole('button', { name: 'valider' }).tap()
    await pause(p)
    // Tableau de signes au doigt : le petit clavier ne prend pas le focus (inchangé) ; page Symboles dans la fenêtre.
    await q.nouvellePage()
    await p.locator('.blanc-gabarit').first().tap()
    await pause(p, 250)
    await p.getByRole('radio', { name: /^Tableau de signes/ }).tap()
    await p.getByRole('button', { name: 'Poser sur la page' }).tap()
    await pause(p, 400)
    await p.locator('.projection-scene--principale .gabarit--signes .gabarit-case[data-case="v1"]').tap()
    await pause(p, 250)
    verifier(!(await actif(p)).includes('clavier-champ'), `${nom} : signes au doigt, le petit clavier ne prend pas le focus (comme avant)`)
    const normal = await boite(p, '.gabarit-clavier')
    await p.getByRole('button', { name: 'αβ… : page Symboles' }).tap()
    await pause(p)
    verifier(JSON.stringify(await boite(p, '.gabarit-clavier')) === JSON.stringify(normal), `${nom} : page Symboles, clavier de même taille`)
    verifier(await dansFenetre(p, '.gabarit-clavier'), `${nom} : clavier dans la fenêtre`)
    await p.getByRole('button', { name: '⇒ ∀ : Logique' }).tap()
    await p.getByRole('button', { name: 'il n’existe pas' }).tap()
    await pause(p)
    verifier((await q.tex('v1', 'signes')) === '\\nexists ', `${nom} : ∄ inséré au doigt`)
    await capture(p, CAPTURES, `signes-symboles-${nom}`)
    verifier(await pasDeDefilement(p), `${nom} : aucun défilement horizontal`)
    verifier(t.erreurs.length === 0, `${nom} : 0 erreur console (${t.erreurs.slice(0, 3).join(' | ')})`)
  } catch (e) {
    console.error(e)
    verifier(false, `${nom} : exception ${e.message}`)
    await p.screenshot({ path: join(CAPTURES, `erreur-${nom}.png`) }).catch(() => {})
  }
  await t.ctx.close()
}

// 1 280 × 720 sombre : page Symboles d'un petit clavier.
{
  const t = await contexte(browser, { sombre: true, dsf: 2 })
  const p = t.page
  const q = outils(p)
  try {
    await projeter(p, CHAPITRE)
    await p.keyboard.press('b')
    await pause(p, 600)
    await q.poser(/^Tableau de signes/)
    await q.ouvrir('v1', 'signes')
    await p.getByRole('button', { name: 'αβ… : page Symboles' }).click()
    await p.getByRole('button', { name: 'α β : Lettres grecques' }).click()
    await p.getByRole('button', { name: 'delta majuscule' }).click()
    await pause(p)
    verifier((await q.tex('v1', 'signes'))?.startsWith('\\Delta'), 'Sombre 1 280 × 720 : Δ inséré')
    verifier(await dansFenetre(p, '.gabarit-clavier'), 'Sombre 1 280 × 720 : clavier dans la fenêtre')
    const fond = await p.locator('.page-symboles .clavier-touche.symbole').first().evaluate((e) => getComputedStyle(e).backgroundColor)
    verifier(fond === 'rgb(238, 242, 245)', `Sombre : touches claires comme le reste de l’écran blanc (${fond})`)
    await capture(p, CAPTURES, 'signes-symboles-sombre')
    verifier(t.erreurs.length === 0, `Sombre : 0 erreur console (${t.erreurs.slice(0, 3).join(' | ')})`)
  } catch (e) {
    verifier(false, `Sombre : exception ${e.message}`)
  }
  await t.ctx.close()
}

// =====================================================================================================================
// 4. Deux écrans : éditeurs et page Symboles LOCAUX à la fenêtre du professeur
// =====================================================================================================================
{
  const d = await contexte(browser, { dsf: 1 })
  try {
    const prof = d.page
    await prof.goto(`${BASE}${CHAPITRE}&role=prof`, { waitUntil: 'domcontentloaded' })
    await prof.waitForSelector('.prof-scene .diapo', { timeout: 40000 })
    const classe = await d.ctx.newPage()
    await classe.setViewportSize({ width: 1280, height: 720 })
    await classe.goto(`${BASE}${CHAPITRE}&role=diapos`, { waitUntil: 'domcontentloaded' })
    await classe.waitForSelector('.projection-scene-diapo .diapo', { timeout: 40000 })
    await classe.getByRole('button', { name: 'Continuer sans' }).click()
    await prof.waitForTimeout(800)
    await prof.locator('.prof-stylo').getByRole('button', { name: 'Texte ou formule' }).click()
    await prof.getByRole('button', { name: 'αβ… : page Symboles' }).click()
    await prof.locator('.posee-champ').fill('x')
    await prof.getByRole('button', { name: '∈ ℝ : Ensembles' }).click()
    await prof.getByRole('button', { name: 'appartient à', exact: true }).click()
    await prof.waitForTimeout(500)
    verifier((await prof.locator('.posee-editeur .page-symboles').count()) === 1, 'Deux écrans : page Symboles chez le professeur')
    verifier((await classe.locator('.page-symboles, .posee-editeur').count()) === 0, 'Deux écrans : rien de l’éditeur ni de la page Symboles au tableau')
    verifier((await pluspetiteCible(prof, '.posee-editeur .page-symboles button')) >= 44, `Deux écrans : touches ≥ 44 px réels (${await pluspetiteCible(prof, '.posee-editeur .page-symboles button')})`)
    await capture(prof, CAPTURES, 'deux-ecrans-prof-texte')
    await prof.locator('.posee-champ').press('Enter')
    await prof.waitForTimeout(700)
    verifier((await classe.locator('.posee-texte .katex').count()) === 1, 'Deux écrans : texte posé reçu au tableau')
    await prof.keyboard.press('Escape')
    // Cadre posé depuis la vue du professeur.
    await prof.keyboard.press('b')
    await prof.waitForTimeout(600)
    await prof.locator('.blanc-gabarit').first().click()
    await prof.getByRole('radio', { name: /^Cadre du cours/ }).click()
    await prof.getByRole('button', { name: 'Poser sur la page' }).click()
    await prof.waitForTimeout(400)
    await prof.locator('.prof-scene .gabarit--cadre .gabarit-case[data-case="t-0"]').click()
    await prof.locator('.clavier-champ').type('Cadre : $\\sqrt{2}$')
    await prof.waitForTimeout(700)
    verifier((await classe.locator('.gabarit--cadre [data-case="t-0"][data-rendu="phrase"] .katex').count()) === 1, 'Deux écrans : ligne du cadre reçue au tableau (phrase + formule)')
    verifier((await classe.locator('.editeur-cadre, .gabarit-clavier').count()) === 0, 'Deux écrans : l’éditeur du cadre reste chez le professeur')
    verifier((await pluspetiteCible(prof, '.editeur-cadre button')) >= 44, 'Deux écrans : éditeur du cadre, cibles ≥ 44 px réels')
    await capture(classe, CAPTURES, 'deux-ecrans-classe-cadre')
    verifier(d.erreurs.length === 0, `Deux écrans : 0 erreur console (${d.erreurs.slice(0, 3).join(' | ')})`)
  } catch (e) {
    console.error(e)
    verifier(false, `Deux écrans : exception ${e.message}`)
  }
  await d.ctx.close()
}

await browser.close()
srv.close()
const echecs = bilan()
await writeFile(join(CAPTURES, 'bilan.txt'), `${echecs} échec(s)\n`)
process.exit(echecs ? 1 : 0)
