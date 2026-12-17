/*
 * Captures du guide (`/guide/...`), reproductibles — NON importé par l'application.
 *
 * Usage :
 *   node scripts/guide/capturer.mjs --test <build de test> --prod <build de production> [id de scène…]
 *   (sans id : toutes les scènes ; `--liste` : affiche les scènes)
 *
 * - Professeur : build de TEST + faux Supabase de `scripts/verif-espace/` (heure figée au 27/11/2026, 10 h) :
 *     NODE_ENV=development VITE_SUPABASE_URL=https://faux.supabase.co VITE_SUPABASE_ANON_KEY=sb_publishable_faux_cle_de_test_1234 \
 *       npx vite build --mode test --outDir <dossier>
 * - Élève : build de PRODUCTION (`npm run build` → `dist`), visiteur sans compte (sauf « Ma classe », qui lit une page
 *   de classe : build de test + faux Supabase).
 *
 * Sorties : `public/guide/<id>.webp` (WebP compressé, encodé par le Chromium de Playwright : aucune dépendance) et
 * `src/content/guide/captures.ts` (fichier écrit par ce script) : taille de chaque image et REPÈRES (boîtes en % de l'image) mesurés sur la page au
 * moment de la capture. Les pastilles numérotées des fiches sont posées en HTML par-dessus l'image d'après ces repères
 * (`src/content/guide/fiches*.ts`, champ `pastilles: [{ n, repere }]`) : refaire une capture ne demande pas de refaire
 * les pastilles. Un repère introuvable est signalé (la fiche qui l'utilise le perd : `scripts/verifier-liens-guide.mjs`
 * le refuse au build).
 */
import { readFileSync, writeFileSync, existsSync, statSync, readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { chromium, devices } from 'playwright'
import { demarrerServeur } from '../verif-espace/serveur.mjs'
import { donnees, MAINTENANT, C6B, C5A, CODE_5A } from '../verif-espace/donnees.mjs'

const ICI = dirname(fileURLToPath(import.meta.url))
const RACINE = join(ICI, '..', '..')
const SORTIE_IMAGES = join(RACINE, 'public', 'guide')
const SORTIE_DONNEES = join(RACINE, 'src', 'content', 'guide', 'captures.ts')
const PORT_TEST = Number(process.env.PORT_GUIDE) || 5591
const PORT_PROD = PORT_TEST + 4

const args = process.argv.slice(2)
const option = (nom) => {
  const i = args.indexOf(nom)
  return i >= 0 ? args[i + 1] : null
}
const BUILD_TEST = option('--test')
const BUILD_PROD = option('--prod')
const voulues = args.filter((a, i) => !a.startsWith('--') && !['--test', '--prod'].includes(args[i - 1]))

/* ------------------------------------------------------------------------------------------ outils */

async function navigateur() {
  try {
    return await chromium.launch()
  } catch {
    const { default: c } = await import('@sparticuz/chromium')
    return chromium.launch({ executablePath: await c.executablePath(), args: c.args.filter((a) => a !== '--single-process'), headless: true })
  }
}

const pause = (p, ms) => p.waitForTimeout(ms)
async function reveiller(p) {
  await p.mouse.move(300, 200)
  await p.mouse.move(320, 210)
  await pause(p, 200)
}

/** Ouvre la projection du point « etudier » du chapitre de 4e sur le second degré (1 280 × 720). */
async function projeter(p, base, chemin = '/4e/fonction-second-degre/projeter?etapes=etudier') {
  await p.goto(base + chemin)
  await p.waitForSelector('.projection-scene-diapo .diapo, .projection-scene-diapo .projection-blanc', { timeout: 60000 })
  await pause(p, 1000)
}

/** Écran blanc → fond « Repère (traceur) » (ou autre fond). */
async function pageFond(p, fond = /^Repère \(traceur\)/, nouvelle = false) {
  if (nouvelle) {
    await reveiller(p)
    await p.getByRole('button', { name: 'Nouvelle page' }).click()
    await pause(p, 250)
  } else {
    await reveiller(p)
    await p.keyboard.press('b')
    await pause(p, 700)
    await reveiller(p)
  }
  await p.locator('.blanc-fond').first().click()
  await p.getByRole('menuitemradio', { name: fond }).click()
  await pause(p, 400)
}
async function ouvrirTraceur(p) {
  if ((await p.locator('.fenetre-traceur:not(.reduite) .traceur-onglet').count()) === 0) {
    await reveiller(p)
    await p.locator('.blanc-traceur').first().click()
    await pause(p, 350)
  }
}
async function onglet(p, nom) {
  await ouvrirTraceur(p)
  await p.locator('.traceur-onglet', { hasText: nom }).first().click()
  await pause(p, 300)
}
async function tracer(p, s) {
  await onglet(p, 'Courbes')
  await p.locator('.traceur-bloc--saisie .traceur-saisie').first().fill(s)
  await p.getByRole('button', { name: 'Tracer' }).click()
  await pause(p, 500)
}
async function placer(p, s) {
  await onglet(p, 'Points')
  await p.locator('.onglet-points .traceur-saisie').fill(s)
  await p.getByRole('button', { name: 'Placer' }).click()
  await pause(p, 250)
}
/** Compose et enregistre une évaluation (matière vue en 6e B) dans « Mes documents » du faux compte. */
async function enregistrerEvaluation(p, base) {
  await p.goto(base + '/evaluation?matiere=6e-6h~fonctions-logarithmes:proprietes,equations&classe=6e%20B')
  await p.waitForSelector('.conc-generer', { timeout: 60000 })
  await pause(p, 1500)
  await p.locator('#eval-titre').fill('Interro — logarithmes')
  await p.locator('.conc-generer').first().click()
  await p.waitForFunction(() => document.querySelectorAll('.admin-eval-documents li').length >= 2, null, { timeout: 120000 })
  await p.locator('.conc-actions-secondaires button', { hasText: 'Enregistrer dans mes documents' }).click()
  await p.waitForFunction(() => /enregistré dans vos documents/.test(document.querySelector('.conc-actions')?.textContent ?? ''), null, { timeout: 30000 })
}
async function panneau3d(p) {
  if ((await p.locator('.projection-palette--espace').count()) === 0) {
    await reveiller(p)
    await p.locator('.blanc-3d').first().click()
    await pause(p, 300)
  }
}
/** Id de la première étape d'un chapitre (lu dans le lanceur serait plus lent : la carte suffit). */
async function premiereEtape(p, base, niveau, slug) {
  const ids = { 'geometrie-dans-espace': null }
  void ids
  await p.goto(`${base}/${niveau}/${slug}`)
  await p.waitForSelector('.parcours', { timeout: 60000 })
  const id = await p.evaluate(() => document.querySelector('.parcours a[href*="#"]')?.getAttribute('href')?.split('#')[1] ?? '')
  return id
}
async function remplir(loc, v) {
  await loc.fill(v)
  await loc.press('Enter')
  await loc.page().waitForTimeout(250)
}
async function bornes(p, a, b) {
  const c = p.locator('.onglet-aire .aire-bornes input')
  await remplir(c.nth(0), a)
  await remplir(c.nth(1), b)
}

/* --------------------------------------------------------------------------------------- scènes */
/*
 * Scène : { id, qui: 'prof' | 'eleve' | 'eleve-classe', mobile?, vue?: [l, h], dsf?, url, attendre?, preparer?(p, base),
 *           cadre?: sélecteur (capture limitée à cet élément) | [x, y, l, h] (px CSS de la fenêtre), pleinePage?,
 *           reperes: { nom: sélecteur Playwright } }
 */
const BOUTON = (nom) => `button[aria-label="${nom}"]`
const REPERES_BARRE = {
  barre: '.projection-barre',
  copier: BOUTON('Copier un morceau de la diapo'),
  stylo: BOUTON("Stylo d'annotation"),
  texte: BOUTON('Texte ou formule'),
  equerre: BOUTON('Équerre'),
  compas: BOUTON('Compas'),
  calculatrice: BOUTON('Calculatrice'),
  minuteur: 'button[title="Minuteur"]',
  blanc: 'button[aria-label^="Écran blanc"]',
  ensemble: BOUTON("Vue d'ensemble"),
  telecharger: BOUTON('Télécharger le PowerPoint ou le PDF annoté'),
  plein: BOUTON('Plein écran'),
  video: BOUTON('Enregistrer la projection en vidéo'),
  participation: BOUTON('Points de participation'),
  suivant: BOUTON('Suivant'),
  quitter: BOUTON('Quitter la projection'),
}
const REPERES_TRACEUR = {
  fenetre: '.fenetre-traceur',
  onglets: '.traceur-onglets',
  courbes: '.traceur-onglet:has-text("Courbes")',
  points: '.traceur-onglet:has-text("Points")',
  tangente: '.traceur-onglet:has-text("Tangente")',
  aire: '.traceur-onglet:has-text("Aire")',
  lieu: '.traceur-onglet:has-text("Lieu")',
  suite: '.traceur-onglet:has-text("Suite")',
  valeurs: '.traceur-onglet:has-text("Valeurs")',
  stat: '.traceur-onglet:has-text("Stat")',
  saisie: '.traceur-bloc--saisie',
  reduire: '.fenetre-reduire',
  fx: '.blanc-traceur',
  fond: '.blanc-fond',
}

const SCENES = [
  /* ---------------------------------------------------------------- professeur : espace */
  {
    id: 'espace',
    qui: 'prof',
    vue: [1280, 900],
    url: '/espace',
    attendre: '.ep-aujourdhui',
    reperes: {
      menu: 'nav:has(.ep-porte-lien)',
      premiers: '.ep-carte.pp',
      aujourdhui: '.ep-aujourdhui',
      noter: '.ep-aujourdhui .ep-cours-action.principal',
      projeter: '.ep-aujourdhui .ep-cours-action.clair',
      avenir: '.ep-avenir',
      annoncer: '.ep-avenir-actions',
    },
  },
  {
    id: 'preparer',
    qui: 'prof',
    url: '/espace/preparer',
    attendre: '.ep-outil',
    reperes: {
      menu: 'nav:has(.ep-porte-lien)',
      projeter: '.ep-outil:has(h2:has-text("Projeter un chapitre"))',
      chapitre: '.ep-outil:has(h2:has-text("Projeter un chapitre")) label.chapitre',
      choisir: 'button:has-text("Choisir les points")',
      feuille: '.ep-outil:has(h2:has-text("feuille d"))',
      evaluation: '.ep-outil:has(h2:has-text("Créer une évaluation"))',
      remediation: '.ep-outil:has(h2:has-text("remédiation"))',
    },
  },
  {
    id: 'lanceur',
    qui: 'prof',
    vue: [1280, 1000],
    url: '/4e/fonction-second-degre#projeter',
    attendre: 'button.lanceur-lancer',
    preparer: async (p) => {
      await p.locator('.lanceur-classe select').selectOption({ label: '4e C' }).catch(() => {})
      await pause(p, 800)
    },
    cadre: '.lanceur-projection',
    pleinePage: true,
    reperes: {
      points: '.lanceur-projection fieldset:has(.lanceur-etape)',
      inclure: '.lanceur-projection fieldset:has(legend:text-is("Inclure"))',
      ecran: '.lanceur-projection fieldset:has(legend:text-is("Écran"))',
      deux: '.lanceur-puce:has-text("Deux")',
      classe: '.lanceur-classe',
      lancer: 'button.lanceur-lancer',
      publier: '.lanceur-projection label:has-text("Publier")',
      telecharger: '.lanceur-pptx >> nth=0',
    },
  },
  {
    id: 'diapo',
    qui: 'prof',
    vue: [1280, 720],
    url: null,
    preparer: async (p, base) => {
      await projeter(p, base)
      for (let i = 0; i < 3; i++) {
        await p.keyboard.press('ArrowRight')
        await pause(p, 350)
      }
      await reveiller(p)
    },
    reperes: REPERES_BARRE,
  },
  {
    id: 'instruments',
    qui: 'prof',
    vue: [1280, 720],
    url: null,
    preparer: async (p, base) => {
      await projeter(p, base)
      await p.keyboard.press('ArrowRight')
      await pause(p, 400)
      await reveiller(p)
      await p.keyboard.press('s')
      await pause(p, 300)
      await p.mouse.move(180, 560)
      await p.mouse.down()
      for (let i = 0; i <= 20; i++) await p.mouse.move(180 + i * 14, 560 + Math.sin(i / 3) * 18)
      await p.mouse.up()
      await p.keyboard.press('s')
      await p.keyboard.press('q')
      await pause(p, 300)
      await p.keyboard.press('k')
      await pause(p, 400)
      const champ = p.locator('.projection-calc input, .projection-calc [contenteditable="true"]').first()
      await champ.fill('1/3+1/6').catch(() => {})
      await champ.press('Enter').catch(() => {})
      await reveiller(p)
    },
    reperes: { ...REPERES_BARRE, equerreObjet: '.projection-equerre', calculatriceObjet: '.projection-calc' },
  },
  {
    id: 'gabarit-menu',
    qui: 'prof',
    vue: [1280, 720],
    url: null,
    preparer: async (p, base) => {
      await projeter(p, base)
      await reveiller(p)
      await p.keyboard.press('b')
      await pause(p, 700)
      await reveiller(p)
      await p.locator('.blanc-gabarit').first().click()
      await pause(p, 500)
    },
    reperes: { blanc: 'button[aria-label^="Écran blanc"]', gabarit: '.blanc-gabarit', menu: '.menu-gabarit .gabarit-liste', signes: '.gabarit-item:has-text("Tableau de signes")', reglages: '.menu-gabarit .gabarit-reglages', poser: '.menu-gabarit button:has-text("Poser sur la page")', fond: '.blanc-fond' },
  },
  {
    id: 'gabarit-signes',
    qui: 'prof',
    vue: [1280, 720],
    url: null,
    preparer: async (p, base) => {
      // Visite de la projection déjà faite (sa bulle couvrirait le petit clavier).
      await p.context().addInitScript(`try { localStorage.setItem('projection:visite', '1') } catch {}`)
      await projeter(p, base)
      await reveiller(p)
      await p.keyboard.press('b')
      await pause(p, 700)
      await reveiller(p)
      await p.locator('.blanc-gabarit').first().click()
      await pause(p, 400)
      await p.locator('.gabarit-item', { hasText: 'Tableau de signes' }).first().click()
      await p.locator('.menu-gabarit button', { hasText: 'Poser sur la page' }).click()
      await pause(p, 800)
      // En cours de remplissage, par l'interface (toucher une case, taper, Entrée) : (x + 3)(x − 1), comme la galerie.
      const champ = p.locator('.gabarit-clavier .clavier-champ')
      const cases = [['v1', '-3'], ['v2', '1'], ['l1', 'x+3'], ['s1-0', '-'], ['z1-1', '0'], ['s1-1', '+'], ['s1-2', '+'], ['l2', 'x-1'], ['s2-0', '-'], ['s2-1', '-'], ['z2-2', '0'], ['s2-2', '+'], ['l3', '(x+3)(x-1)']]
      for (const [id, t] of cases) {
        await p.locator(`.objet-pose [data-case="${id}"]`).first().click()
        await champ.fill(t)
        await champ.press('Enter')
        await pause(p, 120)
      }
      // Case suivante touchée : le petit clavier est ouvert, le signe du produit tapé.
      await p.locator('.objet-pose [data-case="s3-0"]').first().click()
      await champ.fill('+')
      // Souris immobile : la barre du bas se cache (elle passerait sous le petit clavier).
      await p.mouse.move(1270, 300)
      await pause(p, 3800)
    },
    reperes: { gabarit: '.blanc-gabarit', objet: '.gabarit >> nth=0', poignee: '.gabarit-poignee >> nth=0', clavier: '.gabarit-clavier' },
  },

  /* ---------------------------------------------------------------- traceur 2D */
  {
    id: 'tr-courbes',
    qui: 'prof',
    vue: [1280, 720],
    url: null,
    preparer: async (p, base) => {
      await projeter(p, base)
      await pageFond(p)
      await tracer(p, 'x^2 - 2x - 3')
      await onglet(p, 'Courbes')
      for (const t of ['Zéros', 'Sommet / extremums']) await p.getByText(t, { exact: true }).first().click().catch(() => {})
      await pause(p, 400)
    },
    reperes: { ...REPERES_TRACEUR, zeros: 'label:has-text("Zéros")' },
  },
  {
    id: 'tr-parametres',
    qui: 'prof',
    vue: [1280, 720],
    url: null,
    preparer: async (p, base) => {
      await projeter(p, base)
      await pageFond(p)
      await tracer(p, 'a(x-2)^2+k')
      await p.locator('.param-curseur').nth(1).fill('-1').catch(() => {})
      await p.getByText('Laisser une trace (la famille)').click().catch(() => {})
      await p.getByRole('button', { name: /^Animer a/ }).click()
      await pause(p, 6000)
      await p.getByRole('button', { name: /^Arrêter l’animation de a/ }).click().catch(() => {})
      await pause(p, 300)
    },
    reperes: { ...REPERES_TRACEUR, curseurs: '.traceur-bande, .bande-curseurs', animer: 'button[aria-label^="Animer"], button[aria-label^="Arrêter l’animation"]', trace: 'label:has-text("Laisser une trace")' },
  },
  {
    id: 'tr-conique',
    qui: 'prof',
    vue: [1280, 720],
    url: null,
    preparer: async (p, base) => {
      await projeter(p, base)
      await pageFond(p)
      await tracer(p, 'x^2/16+y^2/9=1')
      for (const c of ['sommets', 'foyers']) await p.locator(`.conique-case[data-commentaire="${c}"] input`).check().catch(() => {})
      await pause(p, 400)
    },
    reperes: REPERES_TRACEUR,
  },
  {
    id: 'tr-transformer',
    qui: 'prof',
    vue: [1280, 720],
    url: null,
    preparer: async (p, base) => {
      await projeter(p, base)
      await pageFond(p)
      await tracer(p, 'x^2')
      await onglet(p, 'Courbes')
      await p.locator('.courbes-modes [role="radio"]', { hasText: 'Transformer' }).evaluate((e) => e.click())
      await pause(p, 400)
      await p.getByRole('radio', { name: 'translation' }).evaluate((e) => e.click())
      await pause(p, 400)
      const b = p.getByRole('slider', { name: 'Valeur de b' })
      await b.fill('-3').catch(() => {})
      await pause(p, 300)
      const a = p.getByRole('slider', { name: 'Valeur de a' })
      await a.fill('2').catch(() => {})
      await pause(p, 400)
    },
    reperes: REPERES_TRACEUR,
  },
  {
    id: 'tr-asymptotes',
    qui: 'prof',
    vue: [1280, 720],
    url: null,
    preparer: async (p, base) => {
      await projeter(p, base)
      await pageFond(p)
      await tracer(p, '(2x^2+1)/(x-1)')
      await onglet(p, 'Courbes')
      await p.getByRole('checkbox', { name: /Asymptotes de f/ }).check()
      await pause(p, 500)
    },
    reperes: { ...REPERES_TRACEUR, asymptotes: 'label:has-text("Asymptotes de f")' },
  },
  {
    id: 'tr-liste',
    qui: 'prof',
    vue: [1280, 720],
    url: null,
    preparer: async (p, base) => {
      await projeter(p, base)
      await pageFond(p)
      await tracer(p, 'x^2 - 4')
      await tracer(p, '2x + 1')
      await tracer(p, 'f(x) - g(x)')
      await onglet(p, 'Courbes')
      await p.locator('.traceur-oeil').nth(1).click().catch(() => {})
      await pause(p, 400)
    },
    reperes: { ...REPERES_TRACEUR, oeil: '.traceur-oeil >> nth=1', liste: '.traceur-liste' },
  },
  {
    // Couleurs et styles de trait (15/12/2026) : cinq courbes aux cinq styles, une aire entre deux courbes recoloriée, le panneau
    // « Couleur et trait » de la dernière courbe ouvert.
    id: 'tr-styles',
    qui: 'prof',
    vue: [1280, 720],
    url: null,
    preparer: async (p, base) => {
      // Visite de la première projection marquée vue (sinon sa bulle couvre la capture).
      await p.context().addInitScript(`try { localStorage.setItem('projection:visite', '1') } catch {}`)
      await projeter(p, base)
      await pageFond(p)
      // Trois courbes : la liste et le panneau tiennent dans la fenêtre du traceur sans défiler.
      const choix = [
        ['x^2/4 - 3', 'violet', 'trait continu'],
        ['x/2 + 2', 'orange', 'traits discontinus'],
        ['2sin(x)', 'magenta', 'tirets et points'],
      ]
      for (const [s] of choix) await tracer(p, s)
      await onglet(p, 'Aire')
      await p.getByRole('radio', { name: 'Entre deux courbes' }).click()
      await pause(p, 300)
      await p.getByRole('checkbox', { name: /Aire entre/ }).check().catch(() => {})
      await p.getByRole('button', { name: 'Couleur de l’aire : vert', exact: true }).click().catch(() => {})
      await onglet(p, 'Courbes')
      const boutons = p.locator('.traceur-pastille-bouton')
      for (let i = 0; i < choix.length; i++) {
        await boutons.nth(i).click()
        await pause(p, 200)
        const panneau = p.locator('.choix-styles--courbe')
        await panneau.getByRole('button', { name: `Couleur de la courbe : ${choix[i][1]}`, exact: true }).click()
        await panneau.getByRole('button', { name: `Style du trait : ${choix[i][2]}`, exact: true }).click()
        if (i < choix.length - 1) await p.getByRole('button', { name: 'Fermer les réglages de couleur et de trait' }).click()
      }
      await p.locator('.choix-styles--courbe').evaluate((e) => e.scrollIntoView({ block: 'end' }))
      await p.mouse.move(900, 300)
      await pause(p, 3500)
    },
    reperes: { ...REPERES_TRACEUR, pastille: '.traceur-pastille-bouton >> nth=2', reglages: '.choix-styles--courbe' },
  },
  {
    id: 'tr-points',
    qui: 'prof',
    vue: [1280, 720],
    url: null,
    preparer: async (p, base) => {
      await projeter(p, base)
      await pageFond(p)
      for (const s of ['A(-3 ; 1)', 'B(2 ; 4)', 'C(4 ; -2)', 'vecteur AB', 'segment BC', 'droite AC']) await placer(p, s)
    },
    reperes: { ...REPERES_TRACEUR, champ: '.onglet-points .traceur-saisie' },
  },
  {
    id: 'tr-tangente',
    qui: 'prof',
    vue: [1280, 720],
    url: null,
    preparer: async (p, base) => {
      await projeter(p, base)
      await pageFond(p)
      await tracer(p, 'x^2')
      await onglet(p, 'Tangente')
      await p.getByText(/Tangente à/).first().click()
      await pause(p, 300)
      await p.getByText('Montrer le triangle de la pente').click().catch(() => {})
      await pause(p, 400)
    },
    reperes: REPERES_TRACEUR,
  },
  {
    id: 'tr-secante',
    qui: 'prof',
    vue: [1280, 720],
    url: null,
    preparer: async (p, base) => {
      await projeter(p, base)
      await pageFond(p)
      await tracer(p, 'x^2 - 2x')
      await onglet(p, 'Tangente')
      await p.locator('.tangente-modes [role="radio"]', { hasText: 'Sécante' }).click()
      await pause(p, 300)
      await p.getByRole('checkbox', { name: /Sécante à/ }).check().catch(() => {})
      await remplir(p.locator('.onglet-tangente .traceur-champ input').first(), '1').catch(() => {})
      await remplir(p.locator('.secante-actions .traceur-champ input'), '1').catch(() => {})
      await pause(p, 400)
    },
    reperes: { ...REPERES_TRACEUR, modes: '.tangente-modes' },
  },
  {
    id: 'tr-derivee',
    qui: 'prof',
    vue: [1280, 720],
    url: null,
    preparer: async (p, base) => {
      await projeter(p, base)
      await pageFond(p)
      await tracer(p, 'x^3/3 - x')
      await onglet(p, 'Tangente')
      await p.locator('.tangente-modes [role="radio"]', { hasText: 'Courbe de' }).click()
      await pause(p, 300)
      await p.getByRole('checkbox', { name: /Courbe de la dérivée/ }).check().catch(() => {})
      await pause(p, 9500)
    },
    reperes: { ...REPERES_TRACEUR, modes: '.tangente-modes' },
  },
  {
    id: 'tr-aire',
    qui: 'prof',
    vue: [1280, 720],
    url: null,
    preparer: async (p, base) => {
      await projeter(p, base)
      await pageFond(p)
      await tracer(p, 'e^x')
      await onglet(p, 'Aire')
      await p.getByText(/Aire sous/).first().click()
      await pause(p, 200)
      await bornes(p, '0', '1')
      await p.getByLabel('Montrer le calcul').check()
      await pause(p, 600)
    },
    reperes: {
      ...REPERES_TRACEUR,
      modesAire: '.onglet-aire [role="radiogroup"] >> nth=0',
      bornes: '.onglet-aire .aire-bornes',
      calcul: 'label:has-text("Montrer le calcul")',
      integrale: 'label:has-text("Écrire l’intégrale")',
      cadre: '.cadre-deplacable >> nth=0',
      tourner: 'button:has-text("Faire tourner")',
    },
  },
  {
    id: 'tr-rectangles',
    qui: 'prof',
    vue: [1280, 720],
    url: null,
    preparer: async (p, base) => {
      await projeter(p, base)
      await pageFond(p)
      await tracer(p, '0.5x^2 + 1')
      await onglet(p, 'Aire')
      await p.getByRole('checkbox', { name: /Aire sous f/ }).check()
      await bornes(p, '0', '3')
      await p.getByRole('checkbox', { name: /Rectangles sous la courbe/ }).check()
      await pause(p, 300)
      await p.locator('.rectangles-bloc input[type="range"]').fill('6').catch(() => {})
      await pause(p, 500)
    },
    reperes: { ...REPERES_TRACEUR, rectangles: '.rectangles-bloc' },
  },
  {
    id: 'tr-entre',
    qui: 'prof',
    vue: [1280, 720],
    url: null,
    preparer: async (p, base) => {
      await projeter(p, base)
      await pageFond(p)
      await tracer(p, 'x^2')
      await tracer(p, 'x + 2')
      await onglet(p, 'Aire')
      await p.getByRole('radio', { name: 'Entre deux courbes' }).click()
      await pause(p, 400)
      const champs = p.locator('.onglet-aire .aire-bornes input')
      if ((await champs.count()) >= 2) await bornes(p, '-1', '2')
      await p.getByRole('checkbox', { name: /Aire entre/ }).check().catch(() => {})
      await pause(p, 600)
    },
    reperes: { ...REPERES_TRACEUR, modesAire: '.onglet-aire [role="radiogroup"] >> nth=0' },
  },
  {
    id: 'tr-volume',
    qui: 'prof',
    vue: [1280, 720],
    url: null,
    preparer: async (p, base) => {
      await projeter(p, base)
      await pageFond(p)
      await tracer(p, 'sqrt(x)')
      await onglet(p, 'Aire')
      await p.getByText(/^Aire sous/).first().click()
      await bornes(p, '0', '4')
      await p.getByRole('button', { name: /Faire tourner/ }).first().click()
      await pause(p, 800)
      await p.locator('.rotation-axes').first().getByRole('radio', { name: 'axe des x' }).click().catch(() => {})
      await pause(p, 4500)
    },
    reperes: { ...REPERES_TRACEUR, axes: '.rotation-axes' },
  },
  {
    id: 'tr-lieu',
    qui: 'prof',
    vue: [1280, 720],
    url: null,
    preparer: async (p, base) => {
      await projeter(p, base)
      await pageFond(p)
      await tracer(p, 'x² + y² = 16')
      await placer(p, 'A(6 ; 0)')
      await onglet(p, 'Lieu')
      await p.locator('.lieu-courbe').first().click()
      await pause(p, 400)
      await p.getByRole('button', { name: 'Faire bouger M (P laisse sa trace)' }).click().catch(() => {})
      await pause(p, 4000)
      await p.getByRole('button', { name: 'Arrêter M' }).click().catch(() => {})
      await p.getByLabel(/Coordonnées de/).check().catch(() => {})
      await p.getByLabel('Équation du lieu').check().catch(() => {})
      await pause(p, 400)
    },
    reperes: { ...REPERES_TRACEUR, constructions: '.lieu-constructions', bouger: 'button:has-text("Faire bouger M")' },
  },
  {
    id: 'tr-suite',
    qui: 'prof',
    vue: [1280, 720],
    url: null,
    preparer: async (p, base) => {
      await projeter(p, base)
      await pageFond(p)
      await onglet(p, 'Suite')
      const champ = p.locator('.onglet-suite .traceur-saisie, .onglet-suites .traceur-saisie').first()
      await champ.fill('0,7u + 3').catch(() => {})
      await p.locator('.onglet-suite input, .onglet-suites input').nth(1).fill('1').catch(() => {})
      await p.getByRole('button', { name: 'Tracer' }).click().catch(() => {})
      await pause(p, 400)
      await p.getByRole('radio', { name: /toile|escalier/i }).first().click().catch(() => {})
      for (let i = 0; i < 6; i++) {
        await p.locator('.onglet-suite button', { hasText: 'Terme suivant' }).first().click().catch(() => {})
        await pause(p, 350)
      }
      await pause(p, 600)
    },
    reperes: REPERES_TRACEUR,
  },
  {
    id: 'tr-valeurs',
    qui: 'prof',
    vue: [1280, 720],
    url: null,
    preparer: async (p, base) => {
      await projeter(p, base)
      await pageFond(p)
      await tracer(p, 'x^2 - 2x - 3')
      await onglet(p, 'Valeurs')
      await p.locator('.onglet-valeurs button').first().click().catch(() => {})
      await pause(p, 500)
      await p.locator('.onglet-valeurs [role="radio"]', { hasText: /office/i }).first().click().catch(() => {})
      await pause(p, 600)
    },
    reperes: REPERES_TRACEUR,
  },
  {
    id: 'tr-resoudre',
    qui: 'prof',
    vue: [1280, 720],
    url: null,
    preparer: async (p, base) => {
      await projeter(p, base)
      await pageFond(p)
      await tracer(p, 'x^2 - 2x - 3')
      await onglet(p, 'Résoudre')
      await p.getByRole('radio', { name: 'supérieur ou égal' }).click()
      await p.locator('.onglet-resoudre input.traceur-saisie').fill('0')
      await p.getByRole('button', { name: 'Colorier les solutions' }).click()
      await pause(p, 600)
    },
    reperes: REPERES_TRACEUR,
  },
  {
    id: 'tr-nuage',
    qui: 'prof',
    vue: [1280, 720],
    url: null,
    preparer: async (p, base) => {
      await projeter(p, base)
      await pageFond(p)
      await onglet(p, 'Stat')
      const xs = [1, 2, 3, 4, 5, 6, 7, 8]
      const ys = [2.1, 2.9, 4.2, 4.8, 6.1, 6.8, 8.2, 8.9]
      for (let i = 0; i < xs.length; i++) {
        const cx = p.getByRole('textbox', { name: `x de la ligne ${i + 1}`, exact: true })
        if ((await cx.count()) === 0) break
        await cx.fill(String(xs[i]))
        await p.getByRole('textbox', { name: `y de la ligne ${i + 1}`, exact: true }).fill(String(ys[i]).replace('.', ','))
      }
      await p.getByRole('button', { name: 'Tracer le nuage' }).click().catch(() => {})
      await pause(p, 400)
      for (const c of [/Point moyen/, /moindres carrés/, /corrélation/]) await p.getByRole('checkbox', { name: c }).check().catch(() => {})
      await p.getByRole('button', { name: 'Cadrer la vue' }).click().catch(() => {})
      await pause(p, 600)
    },
    reperes: REPERES_TRACEUR,
  },
  {
    id: 'tr-reduit',
    qui: 'prof',
    vue: [1280, 720],
    url: null,
    preparer: async (p, base) => {
      await projeter(p, base)
      await pageFond(p)
      await tracer(p, 'a x^2 + b x + c')
      await p.locator('.fenetre-reduire').click()
      await pause(p, 800)
      await reveiller(p)
    },
    reperes: { tache: '.tache-traceur', bande: '.traceur-bande', barre: '.projection-barre' },
  },

  /* ---------------------------------------------------------------- traceur 3D */
  {
    id: '3d-section',
    qui: 'prof',
    vue: [1280, 720],
    url: null,
    preparer: async (p, base) => {
      await projeter(p, base, '/4e/geometrie-dans-espace/projeter?etapes=' + (await premiereEtape(p, base, '4e', 'geometrie-dans-espace')))
      await pageFond(p, /^Espace \(3D\)/)
      await panneau3d(p)
      await p.locator('.espace-onglet', { hasText: 'Solides' }).click()
      await pause(p, 200)
      await p.locator('.espace-puce', { hasText: 'cube' }).click()
      await pause(p, 300)
      await p.locator('.espace-onglet', { hasText: 'Objets' }).click()
      for (const t of ['I milieu de [AB]', 'J milieu de [BC]', 'K milieu de [CG]']) {
        await p.locator('.espace-champ').nth(0).fill(t)
        await p.locator('.espace-saisie').nth(0).getByRole('button', { name: 'Placer' }).click()
        await pause(p, 250)
      }
      await p.locator('.espace-onglet', { hasText: 'Solides' }).click()
      await pause(p, 200)
      await p.getByLabel('Section par le plan').check()
      await p.getByLabel(/^Nature de la section/).check().catch(() => {})
      await pause(p, 500)
    },
    reperes: { panneau: '.projection-palette--espace', onglets: '.espace-onglet >> nth=0', solides: '.espace-onglet:has-text("Solides")', vues: '.espace-vues', section: 'label:has-text("Section par le plan")', fx: '.blanc-3d' },
  },

  /* ---------------------------------------------------------------- exercices, évaluations */
  {
    id: 'exercice',
    qui: 'prof',
    vue: [1280, 900],
    url: '/exercice?matiere=6e-6h~fonctions-logarithmes:proprietes,equations',
    attendre: '.conc-generer',
    reperes: {
      menu: 'nav:has(.ep-porte-lien)',
      entete: '.conc-entete',
      catalogue: '.conc-catalogue',
      feuille: '.conc-document, section:has(h2:has-text("Ma feuille"))',
      generer: '.conc-generer',
    },
  },
  {
    id: 'evaluation',
    qui: 'prof',
    // 1 000 px de haut depuis le 17/12/2026 : la ligne « N° du document · Nom du fichier » pousse le catalogue (repère 2).
    vue: [1280, 1000],
    url: '/evaluation?matiere=6e-6h~fonctions-logarithmes:proprietes,equations&classe=6e%20B',
    attendre: '.conc-generer',
    preparer: async (p) => {
      await pause(p, 1500)
      await p.locator('#eval-titre').fill('Interro — logarithmes')
      await p.locator('button[aria-label="Augmenter — séries"]').first().click()
      await p.locator('button[aria-controls="conc-options"]').first().click()
      await p.locator('#eval-amenagee').check()
      await pause(p, 400)
      await p.evaluate(() => window.scrollTo(0, 0))
    },
    reperes: {
      nom: 'label:has-text("Titre (imprimé)")',
      chapitres: '.conc-entete',
      evaluationExamen: '.admin-eval-segment >> nth=0',
      series: 'button[aria-label="Augmenter — séries"]',
      catalogue: '.conc-catalogue',
      generer: '.conc-generer',
    },
  },
  {
    id: 'evaluation-options',
    qui: 'prof',
    vue: [1280, 900],
    url: '/evaluation?matiere=6e-6h~fonctions-logarithmes:proprietes,equations&classe=6e%20B',
    attendre: '.conc-generer',
    preparer: async (p) => {
      await pause(p, 1500)
      await p.locator('button[aria-controls="conc-options"]').first().click()
      await p.locator('#eval-amenagee').check()
      await pause(p, 300)
      await p.locator('#conc-options').scrollIntoViewIfNeeded()
      await p.evaluate(() => window.scrollBy(0, -120))
      await pause(p, 300)
    },
    reperes: {
      options: '#conc-options',
      amenagee: 'label:has(#eval-amenagee)',
      generer: '.conc-generer',
      enregistrer: '.conc-actions-secondaires button:has-text("Enregistrer dans mes documents")',
    },
  },
  {
    id: 'examen',
    qui: 'prof',
    vue: [1280, 900],
    url: '/evaluation',
    attendre: '.conc-generer',
    preparer: async (p) => {
      await pause(p, 1200)
      await p.locator('.admin-eval-segment', { hasText: 'Examen' }).first().click()
      await pause(p, 800)
      await p.evaluate(() => window.scrollTo(0, 260))
      await pause(p, 300)
    },
    reperes: { examen: '.admin-eval-segment:has-text("Examen")', parties: '.conc-recette, .conc-facons-tete', generer: '.conc-generer' },
  },
  {
    id: 'remediation',
    qui: 'prof',
    vue: [1280, 900],
    url: null,
    preparer: async (p, base) => {
      await enregistrerEvaluation(p, base)
      await p.goto(base + '/evaluation#remediation')
      await p.waitForSelector('#remediation', { timeout: 60000 })
      await pause(p, 2000)
      await p.evaluate(() => (document.querySelector('#remediation').open = true))
      await p.locator('#remediation button', { hasText: 'Feuille de remédiation' }).first().click()
      await pause(p, 600)
      const cases = p.locator('.admin-eval-remediation input[type="checkbox"]')
      for (const k of [0, 2]) await cases.nth(k).check().catch(() => {})
      await p.locator('.admin-eval-remediation').scrollIntoViewIfNeeded()
      await p.evaluate(() => window.scrollBy(0, -160))
      await pause(p, 400)
    },
    reperes: {
      liste: '#remediation summary',
      bouton: '#remediation button:has-text("Feuille de remédiation")',
      questions: '.admin-eval-remediation fieldset',
      creer: '.admin-eval-remediation button:has-text("Créer la feuille")',
    },
  },
  {
    id: 'imprimer',
    qui: 'prof',
    vue: [1280, 900],
    url: '/4e/fonction-second-degre/imprimer',
    attendre: '.imp-carte',
    reperes: {
      quoi: '.imp-carte:has(h2:has-text("Quoi imprimer"))',
      points: '.imp-quoi-choix:has-text("Des points choisis")',
      dansChaque: '.imp-carte:has(h2:has-text("Dans chaque point"))',
      apercu: 'h2:has-text("Aperçu")',
      imprimer: '.imp-bouton-plein',
      telecharger: '.imp-bouton:has-text("Télécharger")',
    },
  },
  {
    id: 'imprimer-completer',
    qui: 'prof',
    vue: [1280, 900],
    url: '/4e/fonction-second-degre/imprimer',
    attendre: '.imp-carte',
    preparer: async (p) => {
      await p.locator('.imp-carte:has(h2:has-text("Chapitre à compléter")) .imp-switch').first().click()
      await pause(p, 800)
      await p.locator('.imp-carte:has(h2:has-text("Chapitre à compléter"))').scrollIntoViewIfNeeded()
      await p.evaluate(() => window.scrollBy(0, -200))
      await pause(p, 600)
    },
    reperes: {
      completer: '.imp-carte:has(h2:has-text("Chapitre à compléter"))',
      miseEnPage: '.imp-carte:has(h2:has-text("Mise en page"))',
      imprimer: '.imp-bouton-plein',
      telecharger: '.imp-bouton:has-text("Télécharger")',
    },
  },

  /* ---------------------------------------------------------------- mes classes */
  {
    id: 'noter',
    qui: 'prof',
    vue: [1280, 900],
    url: '/carnet/aujourdhui',
    attendre: '.carnet-colonne',
    preparer: async (p) => {
      await p.locator('button:visible', { hasText: 'Noter la séance' }).first().click()
      await pause(p, 1200)
      // Bloc « Matière vue » replié : les autres blocs (Devoir, Évaluation, Remarque, aperçu) se voient.
      for (const bloc of ['Matière vue', 'Devoir']) {
        await p.locator('[role="dialog"] button[aria-expanded="true"]', { hasText: bloc }).first().click().catch(() => {})
        await pause(p, 400)
      }
    },
    reperes: {
      panneau: '[role="dialog"]',
      matiere: '[role="dialog"] button[aria-expanded]:has-text("Matière vue")',
      remarque: '[role="dialog"] button[aria-expanded]:has-text("Remarque")',
      devoir: '[role="dialog"] button[aria-expanded]:has-text("Devoir")',
      evaluation: '[role="dialog"] button[aria-expanded]:has-text("Évaluation")',
      enregistrerCopier: '[role="dialog"] button:has-text("Enregistrer et copier")',
      enregistrer: '[role="dialog"] button:text-is("Enregistrer")',
    },
  },
  {
    id: 'aujourdhui',
    qui: 'prof',
    vue: [1280, 900],
    url: '/carnet/aujourdhui',
    attendre: '.carnet-colonne',
    reperes: {
      menu: 'nav:has(.ep-porte-lien)',
      noter: 'button.principal:visible:has-text("Noter la séance")',
      rattraper: '.carnet-rattraper',
      evenement: '.agenda-bouton-evenement',
    },
  },
  {
    id: 'annoncer',
    qui: 'prof',
    vue: [1280, 1000],
    url: `/carnet/annoncer?classe=${C5A}`,
    attendre: '.annonce-carte',
    reperes: {
      classe: '.annonce-carte label:has-text("Classe") >> nth=0',
      quand: 'legend:has-text("Quand")',
      quoi: 'legend:has-text("Sur quoi")',
      competences: '.annonce-comp >> nth=0',
      chapitre: '.annonce-bloc-chap',
      apercu: '.annonce-apercu',
      publier: '.annonce-publier',
      devoir: 'a:has-text("Plutôt donner un devoir")',
    },
  },
  {
    id: 'horaire',
    qui: 'prof',
    vue: [1280, 900],
    url: '/carnet/horaire',
    attendre: '.carnet-semaine-bloc',
    reperes: { grille: 'button:has-text("Modifier la grille")', semaine: '.carnet-semaine-bloc', case: '.carnet-semaine-bloc select >> nth=0, .carnet-semaine-bloc td >> nth=1' },
  },
  {
    id: 'horaire-grille',
    qui: 'prof',
    vue: [1280, 900],
    url: '/carnet/horaire',
    attendre: '.carnet-semaine-bloc',
    preparer: async (p) => {
      await p.locator('button', { hasText: 'Modifier la grille' }).first().click()
      await pause(p, 800)
    },
    reperes: { debut: 'label:has-text("Début des cours")', h0: 'label:has-text("heure zéro")', pauses: 'text=Pauses', mercredi: 'text=Mercredi' },
  },
  {
    id: 'eleves',
    qui: 'prof',
    vue: [1280, 1000],
    url: `/carnet/classe/${C6B}/eleves`,
    attendre: '.pce',
    reperes: {
      code: '.pce svg >> nth=0',
      projeter: 'button:has-text("Projeter le code en classe")',
      nouveau: 'button:has-text("Nouveau code")',
      couper: 'button:has-text("Couper le code")',
      publie: 'h3:has-text("Ce que les élèves voient")',
      interrupteurs: '.pce-it-bouton >> nth=0',
      voir: 'a:has-text("Voir comme un élève")',
      cours: '.pce-cours',
    },
  },

  /* ---------------------------------------------------------------- documents, réglages */
  {
    id: 'coffre',
    qui: 'prof',
    url: null,
    preparer: async (p, base) => {
      await enregistrerEvaluation(p, base)
      await p.goto(base + '/coffre')
      await p.waitForSelector('.coffre-fiche', { timeout: 30000 })
      await pause(p, 800)
      await p.locator('.coffre-fiche button[data-action="partager"]').click()
      await pause(p, 1200)
      await p.evaluate(() => {
        const b = document.querySelector('.coffre-partage')
        if (b) window.scrollTo(0, b.getBoundingClientRect().top + window.scrollY - 420)
      })
      await pause(p, 400)
    },
    vue: [1280, 900],
    reperes: {
      menu: 'nav:has(.ep-porte-lien)',
      liste: '.coffre-ligne >> nth=0',
      fiche: '.coffre-fiche',
      ouvrir: '.coffre-fiche a:has-text("Ouvrir dans le panneau")',
      partage: '.coffre-partage',
      copier: '.coffre-partage button:has-text("Copier")',
      arreter: '.coffre-partage button:has-text("Arrêter")',
    },
  },
  {
    id: 'profil-ordre',
    qui: 'prof',
    vue: [1280, 900],
    url: '/profil#ordre-chapitres',
    attendre: '.ordre-carte',
    preparer: async (p) => {
      await pause(p, 600)
      await p.locator('.ordre-onglet').first().click()
      await p.locator('.ordre-fleche', { hasText: 'Descendre' }).first().click()
      await pause(p, 300)
      await p.locator('.ordre-carte').scrollIntoViewIfNeeded()
      await p.evaluate(() => {
        const c = document.querySelector('.ordre-carte')
        window.scrollTo(0, c.getBoundingClientRect().top + window.scrollY - 90)
      })
      await pause(p, 400)
    },
    reperes: {
      onglets: '.ordre-onglet >> nth=0',
      fleches: '.ordre-fleche >> nth=0',
      liste: '.ordre-carte ol',
      revenir: 'button:has-text("Revenir à l\'ordre du site")',
      numeroter: '.ordre-case',
      enregistrer: '.ordre-carte button:text-is("Enregistrer")',
    },
  },
  {
    id: 'profil-entete',
    qui: 'prof',
    vue: [1280, 900],
    url: '/profil',
    attendre: '.profil-carte',
    preparer: async (p) => {
      await pause(p, 800)
    },
    reperes: {
      nom: '.profil-carte:has(h2:has-text("Mon profil")) label:has-text("Nom affiché")',
      ecoles: '.profil-carte:has(h2:has-text("Mes écoles"))',
      ajouterEcole: 'button:has-text("+ Ajouter une école")',
      apercu: 'h2:has-text("En-tête des copies")',
      logo: '.profil-logo-bouton',
    },
  },

  /* ---------------------------------------------------------------- élève (téléphone) */
  {
    id: 'el-accueil',
    qui: 'eleve',
    mobile: true,
    url: '/',
    preparer: async (p) => {
      await p.evaluate(() => {
        try {
          localStorage.setItem('accueil:annee', '4e')
        } catch {}
      })
      await p.reload()
      await pause(p, 1500)
    },
    reperes: { annee: '[role="tablist"]', cours: 'a:has-text("Mon cours")', entrainer: 'a:has-text("M’entraîner"):visible >> nth=0', interro: 'main a:has-text("Préparer mon interro")', code: 'a:has-text("Entre le code")' },
  },
  {
    id: 'el-carte',
    qui: 'eleve',
    mobile: true,
    url: '/4e/fonction-second-degre',
    attendre: '.parcours',
    reperes: { continuer: 'a:has-text("Commencer"), a:has-text("Continuer"), button:has-text("Commencer")', onglets: '[role="tablist"], .parcours-onglets', points: '.carte-chapitre ol, .carte-etapes' },
  },
  {
    id: 'el-etape',
    qui: 'eleve',
    mobile: true,
    url: '/4e/fonction-second-degre#etudier',
    attendre: '.parcours',
    reperes: { essentiel: '.essentiel, [class*="essentiel"] >> nth=0', ecouter: 'button:has-text("Écouter") >> nth=0', compris: '.etape-nav .btn-compris', barre: '.etape-nav', suivant: '.etape-nav .nav-suiv' },
  },
  {
    id: 'el-reviser',
    qui: 'eleve',
    mobile: true,
    url: '/4e/fonction-second-degre#reviser',
    attendre: '.parcours',
    reperes: { onglets: '.onglets-chapitre', carte: '.teste-carte, [class*="teste"] >> nth=0', retourner: 'button:has-text("Voir la réponse")' },
  },
  {
    id: 'el-entrainer',
    qui: 'eleve',
    mobile: true,
    url: '/entrainer?niveau=4e&chapitre=fonction-second-degre',
    attendre: 'main',
    reperes: { chapitre: 'select >> nth=0', feuille: ':is(section, div):has(> h2:has-text("feuille")) >> nth=0' },
  },
  {
    id: 'el-plan',
    qui: 'eleve',
    mobile: true,
    url: '/suivi/plan',
    attendre: 'main',
    reperes: { date: 'input[type="date"] >> nth=0', go: 'button:has-text("Go")' },
  },
  {
    id: 'el-progression',
    qui: 'eleve',
    mobile: true,
    // Fenêtre plus haute plutôt que « pleine page » : la capture pleine page redimensionne la fenêtre, ce qui remet la
    // rangée des chapitres au début (l'onglet choisi sortirait de l'image).
    cadre: [0, 0, 390, 960],
    url: '/',
    // Progression d'exemple (4e « Statistique descriptive ») : deux points compris, gen30 réussi, gen31 raté deux fois.
    preparer: async (p, base) => {
      await p.evaluate(() => {
        const h = Date.now() - 86400000
        try {
          localStorage.setItem('accueil:annee', '4e')
          localStorage.setItem('parcours:4e/statistique-descriptive', JSON.stringify({ lues: ['frequences', 'histogramme'], derniere: 'moyenne' }))
          localStorage.setItem(
            'suivi:essais:v1',
            JSON.stringify({
              v: 1,
              g: {
                gen30: [{ t: h - 7200000, e: 'oo' }, { t: h - 3600000, e: 'ao' }, { t: h, e: 'oo' }],
                gen31: [{ t: h - 5400000, e: 'or' }, { t: h - 1800000, e: 'ar' }],
              },
            }),
          )
        } catch {}
      })
      await p.setViewportSize({ width: 390, height: 960 })
      await p.goto(base + '/suivi?niveau=4e&chapitre=statistique-descriptive', { waitUntil: 'networkidle' }).catch(() => {})
      await p.waitForSelector('.suivi-page', { timeout: 60000 })
      // La barre du bas (fixe) se poserait au milieu d'une capture pleine page ; l'onglet choisi est amené en vue.
      await p.addStyleTag({ content: '.ge-barre { display: none !important }' })
      await p.evaluate(() => {
        document.querySelector('.suivi-onglet[aria-selected="true"]')?.scrollIntoView({ block: 'nearest', inline: 'center' })
        window.scrollTo(0, 0)
      })
      await pause(p, 1200)
    },
    reperes: { onglets: '.suivi-onglets', retravailler: '.suivi-retravailler', etapes: '.suivi-etapes > li >> nth=0' },
  },
  {
    id: 'el-classe',
    qui: 'eleve-classe',
    mobile: true,
    url: null,
    preparer: async (p, base) => {
      // Le carnet publie la page de la 5e A (publication automatique), puis l'élève l'ouvre avec le code.
      await p.goto(base + '/carnet/aujourdhui')
      await p.waitForSelector('.carnet-colonne, main', { timeout: 60000 })
      await pause(p, 3000)
      await p.goto(base + `/classe?code=${CODE_5A}`)
      await p.waitForSelector('main', { timeout: 60000 })
      await pause(p, 2000)
    },
    reperes: { interro: '.classe-interro, [class*="interro"] >> nth=0' },
  },
  {
    id: 'el-classe-code',
    qui: 'eleve-classe',
    mobile: true,
    url: '/classe',
    attendre: 'main',
    preparer: async (p) => {
      await p.evaluate(() => {
        try {
          localStorage.removeItem('classe:code')
        } catch {}
      })
      await p.reload()
      await pause(p, 1200)
    },
    reperes: { champ: 'main input >> nth=0', valider: 'main button[type="submit"], main form button >> nth=0' },
  },
  {
    id: 'el-exercice',
    qui: 'eleve',
    mobile: true,
    url: '/entrainement/4e/gen30?depuis=point',
    attendre: '.entrainement main',
    reperes: { enonce: '.entrainement main h1, .entrainement main h2 >> nth=0', champ: '.tf-table input >> nth=0', aide: 'button:visible:has-text("Aide")', valider: '[data-barre="principal"]:visible', aa: '[data-bouton-lecture]:visible' },
  },
  {
    id: 'el-jebloque',
    qui: 'eleve',
    mobile: true,
    url: '/entrainement/4e/gen30?depuis=point',
    attendre: '.entrainement main',
    preparer: async (p) => {
      const champs = p.locator('.tf-table input')
      await champs.nth(0).fill('5')
      await champs.nth(1).fill('6 fois')
      for (let i = 0; i < 2; i++) {
        await p.locator('[data-barre="principal"]:visible').first().click()
        await pause(p, 600)
      }
      await pause(p, 400)
    },
    reperes: { aide: 'button:visible:has-text("Aide")', message: '.entrainement main .alert-error:visible', jebloque: '.je-bloque-bouton:visible', valider: '[data-barre="principal"]:visible' },
  },
  {
    id: 'el-jebloque-panneau',
    qui: 'eleve',
    mobile: true,
    url: '/entrainement/4e/gen30?depuis=point',
    attendre: '.entrainement main',
    preparer: async (p) => {
      const champs = p.locator('.tf-table input')
      await champs.nth(0).fill('5')
      await champs.nth(1).fill('6 fois')
      for (let i = 0; i < 2; i++) {
        await p.locator('[data-barre="principal"]:visible').first().click()
        await pause(p, 600)
      }
      await p.locator('.je-bloque-bouton:visible').first().click()
      await pause(p, 1200)
    },
    reperes: { panneau: '[role="dialog"]:visible', revoir: '[role="dialog"] a:has-text("Revoir"), [role="dialog"] button:has-text("Revoir")' },
  },
  {
    id: 'el-aa',
    qui: 'eleve',
    mobile: true,
    url: '/4e/fonction-second-degre#etudier',
    attendre: '.parcours',
    preparer: async (p) => {
      await pause(p, 800)
      await p.locator('button[aria-label^="Confort de lecture"]:visible').first().click()
      await pause(p, 1000)
    },
    reperes: { bouton: 'button[aria-label^="Confort de lecture"]:visible', onglets: '[role="tablist"]:visible', texte: '[role="tab"]:has-text("Texte")', couleurs: '[role="tab"]:has-text("Couleurs")', aides: '[role="tab"]:has-text("Aides")' },
  },
  {
    id: 'el-aides',
    qui: 'eleve',
    mobile: true,
    url: '/4e/fonction-second-degre#etudier',
    attendre: '.parcours',
    preparer: async (p) => {
      await pause(p, 800)
      await p.locator('button[aria-label^="Confort de lecture"]:visible').first().click()
      await pause(p, 900)
      await p.getByRole('tab', { name: 'Aides' }).click()
      await pause(p, 600)
    },
    reperes: { aides: '[role="tab"]:has-text("Aides")', ecouter: '[role="tabpanel"] :is(section, fieldset, div):has(> :text("Écouter")) >> nth=0' },
  },
]

/*
 * Scènes en plus, un fichier par lot dans `scripts/guide/scenes/*.mjs` (12/12/2026, pages « en images » et galeries) :
 * chaque fichier exporte `scenes(outils)` → tableau de scènes (même forme que ci-dessus). Les outils communs leur sont
 * passés (rien à dupliquer). Ids : un préfixe par lot, jamais un id déjà pris (contrôlé ci-dessous).
 */
const OUTILS_SCENES = { pause, reveiller, projeter, pageFond, ouvrirTraceur, onglet, tracer, placer, enregistrerEvaluation, panneau3d, premiereEtape, remplir, bornes, BOUTON, REPERES_BARRE, REPERES_TRACEUR, donnees, MAINTENANT, C6B, C5A, CODE_5A }
const DOSSIER_SCENES = join(ICI, 'scenes')
if (existsSync(DOSSIER_SCENES)) {
  for (const f of readdirSync(DOSSIER_SCENES).filter((x) => x.endsWith('.mjs')).sort()) {
    const m = await import(pathToFileURL(join(DOSSIER_SCENES, f)).href)
    for (const sc of m.scenes(OUTILS_SCENES)) {
      if (SCENES.some((x) => x.id === sc.id)) throw new Error(`scène « ${sc.id} » en double (${f})`)
      SCENES.push(sc)
    }
  }
}

/* --------------------------------------------------------------------------------------- moteur */

async function contexte(b, scene) {
  const vue = scene.vue ?? [1280, 800]
  const dsf = scene.dsf ?? (scene.mobile ? 2 : 1)
  const ctx = await b.newContext(
    scene.mobile
      ? { ...devices['iPhone 13'], deviceScaleFactor: dsf, colorScheme: 'light', locale: 'fr-BE', timezoneId: 'Europe/Brussels' }
      : { viewport: { width: vue[0], height: vue[1] }, deviceScaleFactor: dsf, colorScheme: 'light', locale: 'fr-BE', timezoneId: 'Europe/Brussels' },
  )
  if (scene.qui !== 'eleve') {
    await ctx.addInitScript(`window.__MB_DONNEES__ = ${JSON.stringify(donnees())}; window.__MB_OPTIONS__ = {};`)
    await ctx.addInitScript({ path: join(RACINE, 'scripts', 'verif-espace', 'faux-supabase.js') })
    // Session « stockée » : les pages publiques (feuille d'exercices) reconnaissent alors le professeur.
    if (scene.qui === 'prof') await ctx.addInitScript(`try { if (!localStorage.getItem('math-belgium-auth')) localStorage.setItem('math-belgium-auth', '{}') } catch {}`)
  }
  // Visite de l'accueil déjà faite (sinon sa bulle couvre la capture).
  await ctx.addInitScript(`try { localStorage.setItem('accueil:visite', '1') } catch {}`)
  const page = await ctx.newPage()
  const erreurs = []
  page.on('pageerror', (e) => erreurs.push(String(e)))
  // Heure figée pour les pages du carnet ; pas dans la projection (animations du traceur).
  if (scene.qui === 'eleve-classe' || (scene.qui === 'prof' && scene.url)) await page.clock.setFixedTime(new Date(MAINTENANT))
  return { ctx, page, erreurs, dsf }
}

/** PNG → WebP (qualité 0–1), largeur bornée, par le canvas du navigateur. */
async function versWebp(pageOutil, png, qualite, largeurMax) {
  const b64 = await pageOutil.evaluate(
    async ({ donnee, q, max }) => {
      const img = new Image()
      img.src = 'data:image/png;base64,' + donnee
      await img.decode()
      const k = Math.min(1, max / img.naturalWidth)
      const c = document.createElement('canvas')
      c.width = Math.round(img.naturalWidth * k)
      c.height = Math.round(img.naturalHeight * k)
      const g = c.getContext('2d')
      g.imageSmoothingQuality = 'high'
      g.drawImage(img, 0, 0, c.width, c.height)
      return { data: c.toDataURL('image/webp', q).split(',')[1], l: c.width, h: c.height }
    },
    { donnee: png.toString('base64'), q: qualite, max: largeurMax },
  )
  return { buffer: Buffer.from(b64.data, 'base64'), largeur: b64.l, hauteur: b64.h }
}

async function boite(page, sel) {
  const loc = page.locator(sel)
  const n = await loc.count().catch(() => 0)
  for (let i = 0; i < n; i++) {
    const b = await loc.nth(i).boundingBox().catch(() => null)
    if (b && b.width > 0 && b.height > 0 && (await loc.nth(i).isVisible().catch(() => false))) return b
  }
  return null
}

async function capturer(b, pageOutil, scene, bases) {
  const base = scene.qui === 'eleve' ? bases.prod : bases.test
  const { ctx, page, erreurs, dsf } = await contexte(b, scene)
  try {
    if (scene.url) {
      await page.goto(base + scene.url, { waitUntil: 'networkidle' }).catch(() => {})
      if (scene.attendre) await page.waitForSelector(scene.attendre, { timeout: 60000 })
      await pause(page, 1500)
    }
    if (scene.preparer) await scene.preparer(page, base)
    await page.evaluate(() => document.fonts.ready)
    await pause(page, 300)
    // Zone capturée, en px CSS de la page (pleine page) ou de la fenêtre.
    let zone
    const pleine = !!scene.pleinePage
    if (typeof scene.cadre === 'string') {
      const el = page.locator(scene.cadre).first()
      if (!pleine) await el.scrollIntoViewIfNeeded()
      const bb = await el.boundingBox()
      const sy = pleine ? await page.evaluate(() => window.scrollY) : 0
      zone = { x: Math.max(0, bb.x - 12), y: Math.max(0, bb.y + sy - 12), width: bb.width + 24, height: bb.height + 24 }
    } else if (Array.isArray(scene.cadre)) {
      const [x, y, l, h] = scene.cadre
      zone = { x, y, width: l, height: h }
    } else {
      const v = page.viewportSize()
      zone = { x: 0, y: 0, width: v.width, height: v.height }
    }
    const sy = pleine ? await page.evaluate(() => window.scrollY) : 0
    const reperes = {}
    const manquants = []
    for (const [nom, sel] of Object.entries(scene.reperes ?? {})) {
      const bb = await boite(page, sel)
      if (!bb) {
        manquants.push(nom)
        continue
      }
      const x = bb.x - zone.x
      const y = bb.y + sy - zone.y
      if (x + bb.width < 0 || y + bb.height < 0 || x > zone.width || y > zone.height) {
        manquants.push(nom + ' (hors image)')
        continue
      }
      const r = (v) => Math.round(v * 10) / 10
      reperes[nom] = { x: r((x / zone.width) * 100), y: r((y / zone.height) * 100), l: r((bb.width / zone.width) * 100), h: r((bb.height / zone.height) * 100) }
    }
    const png = await page.screenshot({ clip: zone, fullPage: pleine })
    const largeurMax = scene.mobile ? 780 : 1600
    const { buffer, largeur, hauteur } = await versWebp(pageOutil, png, scene.qualite ?? (scene.mobile ? 0.72 : 0.7), largeurMax)
    const fichier = `${scene.id}.webp`
    writeFileSync(join(SORTIE_IMAGES, fichier), buffer)
    console.log(`✓ ${scene.id} : ${largeur}×${hauteur}, ${Math.round(buffer.length / 1024)} Ko, dsf ${dsf}${manquants.length ? ` — repères introuvables : ${manquants.join(', ')}` : ''}${erreurs.length ? ` — erreurs : ${erreurs.join(' | ').slice(0, 300)}` : ''}`)
    return { fichier, largeur, hauteur, reperes }
  } catch (e) {
    console.log(`✗ ${scene.id} : ${String(e.message ?? e).split('\n')[0]}`)
    return null
  } finally {
    await ctx.close()
  }
}

if (args.includes('--liste')) {
  for (const s of SCENES) console.log(`${s.id}  (${s.qui}${s.mobile ? ', téléphone' : ''})`)
  process.exit(0)
}
if (!BUILD_TEST || !existsSync(BUILD_TEST)) {
  console.error('Build de test introuvable : --test <dossier> (voir l’en-tête du script).')
  process.exit(1)
}
const scenes = SCENES.filter((s) => voulues.length === 0 || voulues.includes(s.id))
if (scenes.some((s) => s.qui === 'eleve') && (!BUILD_PROD || !existsSync(BUILD_PROD))) {
  console.error('Build de production introuvable : --prod <dossier> (npm run build → dist).')
  process.exit(1)
}

const serveurs = [await demarrerServeur(BUILD_TEST, PORT_TEST)]
if (BUILD_PROD) serveurs.push(await demarrerServeur(BUILD_PROD, PORT_PROD))
const bases = { test: `http://localhost:${PORT_TEST}`, prod: `http://localhost:${PORT_PROD}` }
const b = await navigateur()
const pageOutil = await (await b.newContext()).newPage()
/** Données déjà écrites (le JSON est entre les marqueurs du fichier TS). */
function lireDonnees() {
  if (!existsSync(SORTIE_DONNEES)) return {}
  const t = readFileSync(SORTIE_DONNEES, 'utf8')
  const m = /\/\* DEBUT \*\/([\s\S]*)\/\* FIN \*\//.exec(t)
  return m ? JSON.parse(m[1]) : {}
}
const json = lireDonnees()
try {
  for (const s of scenes) {
    const r = await capturer(b, pageOutil, s, bases)
    if (r) json[s.id] = r
  }
} finally {
  await b.close()
  for (const s of serveurs) s.close()
}
const trie = Object.fromEntries(Object.keys(json).sort().map((k) => [k, json[k]]))
writeFileSync(
  SORTIE_DONNEES,
  `// Fichier ÉCRIT par scripts/guide/capturer.mjs (ne pas le modifier à la main) : images de public/guide/ et repères\n` +
    `// mesurés sur la page au moment de la capture (boîtes en % de l'image), lus par les pastilles des fiches.\n` +
    `import type { CaptureGuide } from './types'\n\n` +
    `export const CAPTURES: Record<string, CaptureGuide> = /* DEBUT */ ${JSON.stringify(trie, null, 1)} /* FIN */\n`,
)
const poids = Object.values(trie).reduce((t, c) => t + (existsSync(join(SORTIE_IMAGES, c.fichier)) ? statSync(join(SORTIE_IMAGES, c.fichier)).size : 0), 0)
console.log(`\n${Object.keys(trie).length} captures dans captures.ts, ${(poids / 1024 / 1024).toFixed(2)} Mo d'images.`)
