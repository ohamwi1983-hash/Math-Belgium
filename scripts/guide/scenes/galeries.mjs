/*
 * Scènes des GALERIES du guide (lot V3, 12/12/2026) : une capture par variante (gabarit, fond, instrument, objet 3D…),
 * préfixe d'id `ga-`. Lancées par `scripts/guide/capturer.mjs` (outils communs passés en argument). Une galerie = même
 * page, même cadrage pour toutes ses variantes (on compare d'un coup d'œil).
 */

/** Les 23 gabarits de l'écran blanc (`NOMS_GABARITS` de `src/lib/projection/gabarits.ts`). */
export const GABARITS = [
  ['signes', 'Tableau de signes'],
  ['variations', 'Tableau de variations'],
  ['valeurs', 'Tableau de valeurs'],
  ['horner', 'Grille de Horner'],
  ['composition', 'Chaîne de composition'],
  ['dichotomie', 'Tableau de dichotomie'],
  ['statistique', 'Tableau statistique'],
  ['histogramme', 'Histogramme / bâtons'],
  ['deuxVariables', 'Tableau à deux variables'],
  ['moustaches', 'Boîte à moustaches'],
  ['doubleEntree', 'Tableau à double entrée'],
  ['loi', 'Tableau de la loi de X'],
  ['arbre', 'Arbre de probabilités'],
  ['venn', 'Diagramme de Venn'],
  ['pascal', 'Triangle de Pascal'],
  ['multiplicatif', 'Principe multiplicatif'],
  ['droite', 'Droite graduée'],
  ['triangle', 'Triangle annoté'],
  ['cercle', 'Cercle trigonométrique'],
  ['solutions', 'Solutions sur le cercle'],
  ['gauss', 'Plan de Gauss'],
  ['libre', 'Tableau libre'],
  ['cadre', 'Cadre du cours'],
]

/** Fonds de la page blanche (`FONDS` de `src/components/projection/BarreOutils.tsx`). */
export const FONDS = [
  ['uni', 'Uni'],
  ['quadrille', 'Quadrillé'],
  ['repere', 'Repère (traceur)'],
  ['pointe', 'Papier pointé'],
  ['repereVierge', 'Repère vierge'],
  ['espace', 'Espace (3D)'],
]

const echapper = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

export function scenes(o) {
  const { pause, reveiller, projeter } = o

  /** Visite guidée de la projection déjà faite (sa bulle couvrirait la capture). */
  async function sansVisite(p) {
    await p.context().addInitScript(`try { localStorage.setItem('projection:visite', '1') } catch {}`)
  }
  /** Cache les barres de la projection (elles couvriraient l'objet capturé). */
  async function sansBarres(p, petiteBarre = true) {
    await p.addStyleTag({ content: `.projection-barre${petiteBarre ? ', .projection-blanc-barre, .espace-vues' : ''} { visibility: hidden !important; }` })
    await pause(p, 150)
  }

  /** Écran blanc ouvert (touche B), sur la projection de 4e « fonction du second degré ». */
  async function ecranBlanc(p, base) {
    await sansVisite(p)
    await projeter(p, base)
    await reveiller(p)
    await p.keyboard.press('b')
    await pause(p, 700)
    await reveiller(p)
  }

  /** Pose un gabarit (réglages par défaut) au milieu de la page blanche, puis le désélectionne. */
  async function poserGabarit(p, base, nom) {
    await ecranBlanc(p, base)
    await p.locator('.blanc-gabarit').first().click()
    await pause(p, 400)
    await p.locator('.gabarit-item', { has: p.locator('.gabarit-item-nom', { hasText: new RegExp(`^${echapper(nom)}$`) }) }).first().click()
    await pause(p, 250)
    await p.locator('.menu-gabarit button', { hasText: 'Poser sur la page' }).click()
    await pause(p, 700)
    await p.keyboard.press('Escape')
    await pause(p, 300)
    await sansBarres(p)
  }

  const gabarits = GABARITS.map(([type, nom]) => ({
    id: `ga-gab-${type}`,
    qui: 'prof',
    vue: [1280, 720],
    url: null,
    preparer: (p, base) => poserGabarit(p, base, nom),
    cadre: '.gabarit',
    qualite: 0.8,
  }))

  /* -------------------------------------------------------------- fonds de la page blanche */

  /** Petit dessin commun à toutes les pages (même place) : un trait du stylo (rouge d'office), pour voir le papier sous
   * l'encre. */
  async function dessinCommun(p) {
    await p.keyboard.press('s')
    await pause(p, 250)
    await trait(p, ondulation(300, 680, 470, 40))
    await p.keyboard.press('s')
    await pause(p, 200)
  }
  /** Referme le menu du fond s'il est resté ouvert (fonds à carreaux : il garde la taille des carreaux). */
  async function fermerMenuFond(p) {
    if (await p.locator('.projection-menu-fond').isVisible().catch(() => false)) await p.locator('.blanc-fond').first().click()
    await pause(p, 250)
  }
  const fonds = FONDS.map(([v, nom]) => ({
    id: `ga-fond-${v}`,
    qui: 'prof',
    vue: [1280, 720],
    url: null,
    preparer: async (p, base) => {
      await ecranBlanc(p, base)
      await p.locator('.blanc-fond').first().click()
      await p.getByRole('menuitemradio', { name: new RegExp(`^${echapper(nom)}`) }).click()
      await pause(p, 500)
      await fermerMenuFond(p)
      if (v === 'repere') {
        await o.tracer(p, 'x^2-2x-3')
        await p.locator('.fenetre-traceur .fenetre-fermer').click().catch(() => {})
        await pause(p, 400)
      } else if (v === 'espace') {
        await o.panneau3d(p)
        await p.locator('.espace-onglet', { hasText: 'Solides' }).click()
        await pause(p, 200)
        await p.locator('.espace-puce', { hasText: 'cube' }).click()
        await pause(p, 400)
        await p.locator('.blanc-3d').first().click().catch(() => {})
        await pause(p, 400)
      } else await dessinCommun(p)
      await sansBarres(p)
    },
    qualite: 0.62,
  }))
  const carreaux = ['petits', 'grands'].map((t) => ({
    id: `ga-fond-carreaux-${t}`,
    qui: 'prof',
    vue: [1280, 720],
    url: null,
    preparer: async (p, base) => {
      await ecranBlanc(p, base)
      await p.locator('.blanc-fond').first().click()
      await p.getByRole('menuitemradio', { name: /^Quadrillé/ }).click()
      await pause(p, 300)
      await p.locator('.menu-carreau', { hasText: t }).click()
      await pause(p, 300)
      await fermerMenuFond(p)
      await dessinCommun(p)
      await sansBarres(p)
    },
    qualite: 0.62,
  }))

  /* -------------------------------------------------------------- instruments (même diapo pour tous) */

  async function diapo(p, base) {
    await sansVisite(p)
    await projeter(p, base)
    await p.keyboard.press('ArrowRight')
    await pause(p, 500)
    await reveiller(p)
  }
  async function palette(p) {
    const b = p.locator('button[aria-label$="ouvrir la palette"]').first()
    if (await b.count()) await b.click().catch(() => {})
    await pause(p, 250)
  }
  const instrument = (id, preparer, extra = {}) => ({ id: `ga-ins-${id}`, qui: 'prof', vue: [1280, 720], url: null, preparer: async (p, base) => { await diapo(p, base); await preparer(p, base); await reveiller(p) }, qualite: 0.6, ...extra })
  const instruments = [
    instrument('stylo', async (p) => {
      await p.keyboard.press('s')
      await pause(p, 250)
      const noms = ['rouge', 'bleu', 'vert', 'noir', 'jaune']
      for (let i = 0; i < noms.length; i++) {
        await palette(p)
        await p.locator(`button[aria-label="Stylo ${noms[i]}"]`).first().click()
        await trait(p, ondulation(560 + i * 70, 560 + i * 70 + 50, 520, 26, 5))
      }
      await palette(p)
    }),
    instrument('surligneur', async (p) => {
      await p.keyboard.press('h')
      await pause(p, 250)
      const noms = ['jaune', 'vert', 'rose', 'bleu']
      const y = [217, 262, 307, 545]
      for (let i = 0; i < noms.length; i++) {
        await palette(p)
        await p.locator(`button[aria-label="Surligneur ${noms[i]}"]`).first().click()
        await trait(p, [[440, y[i]], [880, y[i]]])
      }
      await palette(p)
    }),
    instrument('epaisseurs', async (p) => {
      await p.keyboard.press('s')
      await pause(p, 250)
      const e = ['fin', 'moyen', 'épais']
      for (let i = 0; i < e.length; i++) {
        await palette(p)
        await p.locator('button[aria-label="Stylo noir"]').first().click()
        await p.locator(`button[aria-label="Trait ${e[i]}"]`).first().click()
        await trait(p, ondulation(560, 880, 470 + i * 50, 10))
      }
      await palette(p)
    }),
    instrument('nuancier', async (p) => {
      await p.keyboard.press('s')
      await pause(p, 250)
      await palette(p)
      await p.locator('.colonne-nuancier', { hasText: 'Nuancier' }).first().click()
      await pause(p, 400)
    }),
    instrument('gomme', async (p) => {
      await p.keyboard.press('s')
      await pause(p, 250)
      await trait(p, ondulation(560, 900, 470, 20))
      await trait(p, ondulation(560, 900, 540, 20))
      await palette(p)
      await p.locator('button[aria-label="Gomme"]').first().click()
      await trait(p, [[700, 530], [760, 550]])
      await palette(p)
    }),
    instrument('formes', async (p) => {
      await p.keyboard.press('s')
      await pause(p, 250)
      const formes = [['Trait droit', [600, 470], [760, 520]], ['Flèche', [800, 520], [940, 460]], ['Rectangle', [600, 550], [740, 620]], ['Ellipse', [790, 550], [950, 625]]]
      for (const [nom, a, b] of formes) {
        await palette(p)
        const replier = p.locator('.colonne-replier[aria-expanded="false"]')
        if (await replier.count()) await replier.first().click()
        await pause(p, 200)
        await p.locator(`button[aria-label="${nom}"]`).first().click()
        await trait(p, [a, b])
      }
      await p.mouse.click(1200, 120)
      await palette(p)
    }),
    instrument('texte', async (p) => {
      await p.keyboard.press('t')
      await pause(p, 400)
      await p.locator('.posee-champ').fill('forme canonique : $a(x-p)^2+q$')
      await pause(p, 600)
    }),
    instrument('equerre', async (p) => {
      await p.keyboard.press('q')
      await pause(p, 500)
    }),
    instrument('compas', async (p) => {
      await p.keyboard.press('c')
      await pause(p, 300)
      await trait(p, [[700, 500], [820, 500]])
      await pause(p, 200)
      await trait(p, arc(700, 500, 120, -0.2, -2.6))
      await pause(p, 300)
    }),
    instrument('calculatrice', async (p) => {
      await p.keyboard.press('k')
      await pause(p, 400)
      const champ = p.locator('.projection-calc input').first()
      await champ.fill('1/3+1/6').catch(() => {})
      await champ.press('Enter').catch(() => {})
      await pause(p, 300)
    }),
    instrument('copier', async (p) => {
      await p.keyboard.press('x')
      await pause(p, 300)
      await trait(p, [[110, 360], [900, 500]])
      await pause(p, 500)
    }),
    instrument('minuteur', async (p) => {
      await p.locator('button[title="Minuteur"]').first().click()
      await pause(p, 300)
      await p.locator('.projection-duree', { hasText: /^5/ }).first().click().catch(() => {})
      await pause(p, 1200)
    }),
  ]

  /* -------------------------------------------------------------- traceur 3D : un objet par carte */

  /** Page « Espace (3D) » de la projection de 4e « géométrie dans l'espace », fenêtre « Traceur 3D » ouverte. */
  async function espace3d(p, base, [niveau, slug] = ['4e', 'geometrie-dans-espace']) {
    await sansVisite(p)
    await projeter(p, base, `/${niveau}/${slug}/projeter?etapes=` + (await o.premiereEtape(p, base, niveau, slug)))
    await o.pageFond(p, /^Espace \(3D\)/)
    await o.panneau3d(p)
  }
  async function ongletEspace(p, nom) {
    await p.locator('.espace-onglet', { hasText: nom }).click()
    await pause(p, 250)
  }
  async function placerEspace(p, textes) {
    for (const t of textes) {
      await p.locator('.espace-champ').first().fill(t)
      await p.locator('.espace-champ').first().press('Enter')
      await pause(p, 300)
    }
  }
  /** Ferme la fenêtre du traceur (l'objet reste dessiné) et cache les barres : l'objet seul. */
  async function objetSeul(p) {
    await p.locator('.fenetre-traceur button[aria-label^="Fermer"], .fenetre-traceur .fenetre-fermer').first().click().catch(async () => {
      await p.locator('.blanc-3d').first().click().catch(() => {})
    })
    await pause(p, 400)
    await p.addStyleTag({ content: '.projection-barre, .projection-blanc-barre, .espace-vues { visibility: hidden !important; }' })
    await p.mouse.move(1275, 715)
    await pause(p, 600)
  }
  const CADRE_3D = [240, 20, 1000, 600]
  /** Surfaces : un peu plus à droite, pour garder la légende des couleurs (z min, z max). */
  const CADRE_SURFACE = [270, 20, 1010, 606]
  /** Outils qui écrivent leur résultat en haut à droite (ombre, positions) : cadre calé en haut à droite. */
  const CADRE_ETIQUETTE = [270, 0, 1010, 606]
  const objet3d = (id, preparer, extra = {}) => ({ id: `ga-3d-${id}`, qui: 'prof', vue: [1280, 720], url: null, preparer: async (p, base) => { await espace3d(p, base, extra.chapitre); await preparer(p, base); await objetSeul(p) }, cadre: CADRE_3D, qualite: 0.66, ...extra })
  /** Case d'un outil de l'onglet (patron, ombre, trois plans, deux droites) : `data-outil` d'`OutilsEspace3D.tsx`. */
  const outil = (p, nom) => p.locator(`[data-outil="${nom}"] label.espace-case input[type="checkbox"]`).first().check()
  const SOLIDES = ['cube', 'pave', 'pyramide', 'tetraedre', 'prisme', 'octaedre', 'cylindre', 'cone', 'sphere', 'coneDouble']
  const NOMS_PUCES = { cube: 'cube', pave: 'pavé', pyramide: 'pyramide', tetraedre: 'tétraèdre', prisme: 'prisme droit', octaedre: 'octaèdre', cylindre: 'cylindre', cone: 'cône', sphere: 'sphère', coneDouble: 'cône double' }
  // Le cône double (coniques) n'est proposé qu'en 6e : projection du chapitre « Les coniques ».
  const solides = SOLIDES.map((so) =>
    objet3d(
      `solide-${so}`,
      async (p) => {
        await ongletEspace(p, 'Solides')
        await p.locator('.espace-puce', { hasText: new RegExp(`^${NOMS_PUCES[so]}$`) }).first().click()
        await pause(p, 600)
      },
      so === 'coneDouble' ? { chapitre: ['6e-6h', 'coniques'] } : {},
    ),
  )
  const autres3d = [
    objet3d('objets', async (p) => {
      await ongletEspace(p, 'Objets')
      await placerEspace(p, ['A(4 ; 0 ; 0)', 'B(0 ; 3 ; 0)', 'C(0 ; 0 ; 2)', 'vecteur AB', 'droite AC', 'plan ABC'])
    }),
    objet3d('section', async (p) => {
      await ongletEspace(p, 'Solides')
      await p.locator('.espace-puce', { hasText: /^cube$/ }).click()
      await pause(p, 300)
      await ongletEspace(p, 'Objets')
      await placerEspace(p, ['I milieu de [AB]', 'J milieu de [BC]', 'K milieu de [CG]'])
      await ongletEspace(p, 'Solides')
      await p.getByLabel('Section par le plan').check()
      await p.getByLabel(/^Nature de la section/).check().catch(() => {})
      await pause(p, 500)
    }),
    objet3d('patron', async (p) => {
      await ongletEspace(p, 'Solides')
      await p.locator('.espace-puce', { hasText: /^cube$/ }).click()
      await pause(p, 300)
      await outil(p, 'patron')
      await pause(p, 400)
      await p.locator('[data-outil="patron"] input[type="range"]').first().fill('60')
      await pause(p, 800)
    }),
    objet3d('ombre', async (p) => {
      await ongletEspace(p, 'Solides')
      await p.locator('.espace-puce', { hasText: /^pyramide$/ }).click()
      await pause(p, 300)
      await outil(p, 'ombre')
      await pause(p, 800)
    }, { cadre: CADRE_ETIQUETTE }),
    objet3d('trois-plans', async (p) => {
      await ongletEspace(p, 'Positions')
      await outil(p, 'systeme')
      await pause(p, 300)
      await p.locator('.espace-lien', { hasText: 'un point' }).first().click()
      await pause(p, 600)
    }, { cadre: CADRE_ETIQUETTE, chapitre: ['6e-6h', 'coniques'] }),
    objet3d('deux-droites', async (p) => {
      await ongletEspace(p, 'Positions')
      await outil(p, 'deux-droites')
      await pause(p, 300)
      await p.locator('[data-outil="deux-droites"] .espace-lien').first().click()
      await pause(p, 600)
    }, { cadre: CADRE_ETIQUETTE }),
    objet3d('surface-selle', async (p) => {
      await ongletEspace(p, 'Surfaces')
      await placerEspace(p, ['z = x^2 - y^2'])
      await pause(p, 600)
    }, { cadre: CADRE_SURFACE }),
    objet3d('surface-onde', async (p) => {
      await ongletEspace(p, 'Surfaces')
      await placerEspace(p, ['z = sin(x)*cos(y)'])
      await pause(p, 600)
    }, { cadre: CADRE_SURFACE }),
    objet3d('relation-sphere', async (p) => {
      await ongletEspace(p, 'Surfaces')
      await placerEspace(p, ['x^2 + y^2 + z^2 = 9'])
      await pause(p, 1200)
    }, { cadre: CADRE_SURFACE }),
    objet3d('relation-cone', async (p) => {
      await ongletEspace(p, 'Surfaces')
      await placerEspace(p, ['z^2 = x^2 + y^2'])
      await pause(p, 1200)
    }, { cadre: CADRE_SURFACE }),
    objet3d('quatre-vues', async (p) => {
      await ongletEspace(p, 'Solides')
      await p.locator('.espace-puce', { hasText: /^pyramide$/ }).click()
      await pause(p, 300)
      await p.locator('.espace-vues button', { hasText: 'les quatre' }).click()
      await pause(p, 800)
    }, { cadre: undefined }),
  ]

  /* -------------------------------------------------------------- panneau des évaluations : façons, documents, options */

  const MATIERE = '6e-6h~fonctions-logarithmes:proprietes,equations'
  async function panneau(p, base, chemin = `/evaluation?matiere=${MATIERE}&classe=6e%20B`) {
    await p.goto(base + chemin)
    await p.waitForSelector('.conc-generer', { timeout: 60000 })
    await pause(p, 1500)
    const titre = p.locator('#eval-titre')
    if (await titre.count()) await titre.fill('Interro — logarithmes')
  }
  async function generer(p) {
    await p.locator('.conc-generer').first().click()
    await p.waitForFunction(() => document.querySelectorAll('.admin-eval-documents li').length >= 1, null, { timeout: 180000 })
    await pause(p, 500)
  }
  /** Ouvre un document généré DANS la page (son HTML autonome), à la place du panneau : ce que voit le professeur
   * après « Ouvrir ». `ou` : texte à amener en haut (« Annexe », « Je vérifie »…). */
  async function ouvrirDocument(p, libelle, ou) {
    await p.evaluate(() => {
      window.__docs = []
      window.open = (u) => {
        window.__docs.push(u)
        return null
      }
    })
    await p.locator('.admin-eval-documents li', { hasText: libelle }).first().getByRole('button', { name: 'Ouvrir' }).click()
    const html = await p.evaluate(async () => (await fetch(window.__docs.at(-1))).text())
    await p.setContent(html, { waitUntil: 'load' })
    await pause(p, 800)
    if (ou) {
      await p.evaluate((t) => {
        const el = [...document.querySelectorAll('h1, h2, h3, .annexe, section, div')].find((e) => e.children.length < 40 && (e.textContent ?? '').trim().startsWith(t))
        if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 16)
      }, ou)
      await pause(p, 300)
    }
  }
  const DOC = { vue: [1000, 1000], cadre: [100, 0, 800, 1000], qualite: 0.5 }
  const documentScene = (id, preparer, extra = {}) => ({ id, qui: 'prof', url: null, preparer, ...DOC, ...extra })
  const facon = (id, nom, apres) => ({
    id: `ga-co-${id}`,
    qui: 'prof',
    vue: [1280, 900],
    url: null,
    preparer: async (p, base) => {
      await panneau(p, base)
      await p.locator('.conc-recette', { hasText: nom }).first().click()
      await pause(p, 900)
      if (apres) await apres(p)
      await p.locator('.conc-facons').first().evaluate((e) => window.scrollTo(0, e.getBoundingClientRect().top + window.scrollY - 70))
      await pause(p, 500)
    },
    cadre: [92, 0, 1188, 860],
    qualite: 0.46,
  })
  const composer = [
    facon('equilibree', 'Évaluation équilibrée'),
    facon('notions', 'Sur quelques notions', async (p) => {
      const n = p.locator('.conc-notion')
      for (const k of [0, 2]) await n.nth(k).click().catch(() => {})
      await pause(p, 600)
    }),
    facon('preparer', 'Préparer l’évaluation', async (p) => {
      await p.locator('.conc-recette-modifier').first().click().catch(() => {})
      await pause(p, 600)
    }),
    facon('mesure', 'Sur mesure'),
    documentScene('ga-co-feuille', async (p, base) => {
      await panneau(p, base, `/exercice?matiere=${MATIERE}`)
      await generer(p)
      await ouvrirDocument(p, 'Feuille d’exercices')
    }),
    documentScene('ga-co-evaluation', async (p, base) => {
      await panneau(p, base)
      await generer(p)
      await ouvrirDocument(p, 'Série A — copie')
    }),
    documentScene('ga-co-examen', async (p, base) => {
      await panneau(p, base)
      await p.locator('.admin-eval-segment', { hasText: 'Examen' }).first().click()
      await pause(p, 800)
      await generer(p)
      await ouvrirDocument(p, 'Série A — copie')
    }),
    {
      id: 'ga-co-series',
      qui: 'prof',
      vue: [1280, 900],
      url: null,
      preparer: async (p, base) => {
        await panneau(p, base)
        await p.locator('button[aria-label="Augmenter — séries"]').first().click()
        await pause(p, 300)
        await generer(p)
        await p.locator('.admin-eval-documents').first().evaluate((e) => window.scrollTo(0, e.getBoundingClientRect().top + window.scrollY - 120))
        await pause(p, 400)
      },
      cadre: '.admin-eval-documents',
      pleinePage: true,
      qualite: 0.7,
    },
  ]

  /** Évaluation générée avec une option cochée, puis le document voulu ouvert. */
  const option = (id, { coche, libelle = 'Série A — copie', ou, exercice = false }, extra = {}) =>
    documentScene(
      `ga-op-${id}`,
      async (p, base) => {
        await panneau(p, base, exercice ? `/exercice?matiere=${MATIERE}` : undefined)
        if (coche) {
          await p.locator('button[aria-controls="conc-options"]').first().click().catch(() => {})
          await pause(p, 300)
          await p.locator(`#${coche}`).check()
          await pause(p, 300)
        }
        await generer(p)
        await ouvrirDocument(p, libelle, ou)
      },
      extra,
    )
  const options = [
    option('corrige', { libelle: 'Série A — corrigé' }),
    option('grille', { libelle: 'Série A — grille' }),
    option('amenagee', { coche: 'eval-amenagee', libelle: 'version aménagée' }),
    option('formulaire', { coche: 'eval-joindre-formulaire', ou: 'Annexe' }),
    option('deux-colonnes', { coche: 'eval-deux-colonnes' }),
    option('duree', { coche: 'eval-afficher-duree' }, { cadre: [100, 0, 800, 420], vue: [1000, 600] }),
    option('titres', { coche: 'eval-titres-section' }),
    option('je-verifie', { exercice: true, libelle: 'Feuille d’exercices', ou: 'Je vérifie' }),
    {
      id: 'ga-op-word',
      qui: 'prof',
      vue: [1280, 900],
      url: null,
      preparer: async (p, base) => {
        await panneau(p, base)
        await generer(p)
      },
      cadre: '.admin-eval-documents',
      pleinePage: true,
      qualite: 0.7,
    },
  ]

  /* -------------------------------------------------------------- « Imprimer le chapitre » : les trois premières pages */

  /** Panneau d'impression de 4e « fonction du second degré » ; `regler` change UN réglage ; l'aperçu (iframe des pages à
   * taille réelle, réduit d'office à une bande) est montré en grand : ses trois premières pages, à 50 %. */
  const impression = (id, regler, { page = 0, cadre, echelle = 0.5, cherche } = {}) => ({
    id: `ga-imp-${id}`,
    qui: 'prof',
    vue: [1280, 900],
    url: '/4e/fonction-second-degre/imprimer',
    attendre: '.imp-carte',
    preparer: async (p) => {
      const fini = () => p.waitForFunction(() => !/calcul/.test(document.querySelector('.imp-apercu-pages')?.textContent ?? 'calcul'), null, { timeout: 90000 })
      await fini()
      if (regler) {
        await regler(p)
        await pause(p, 1500)
        await fini()
      }
      await p.waitForFunction(() => (document.querySelector('.imp-cadre-apercu')?.contentDocument?.querySelector('.imp-feuilles')?.children.length ?? 0) > 0, null, { timeout: 60000 })
      await pause(p, 1500)
      await p.evaluate(([rangDemande, k, texte]) => {
        const f = document.querySelector('.imp-cadre-apercu')
        const d = f.contentDocument
        d.documentElement.style.background = d.body.style.background = '#e4e8ee'
        const nb = Math.max(1, Number((document.querySelector('.imp-apercu-pages')?.textContent ?? '').replace(/\D+/g, '')) || 1)
        const pas = d.documentElement.scrollWidth / nb
        // `cherche` : la page où se trouve ce texte (encadré « Le sais-tu ? »…) vient en premier.
        let rang = rangDemande
        if (texte) {
          const el = [...d.querySelectorAll('body *')].find((e) => e.children.length < 6 && (e.textContent ?? '').trim().startsWith(texte))
          if (el) rang = Math.max(0, Math.floor(el.getBoundingClientRect().left / pas))
        }
        Object.assign(f.style, { position: 'fixed', left: `${-rang * pas * k}px`, top: '0', zIndex: '99999', transform: `scale(${k})`, transformOrigin: '0 0', background: '#e4e8ee' })
        document.body.style.background = '#e4e8ee'
        // Fond uni derrière l'aperçu (un chapitre de deux pages ne couvre pas toute la largeur).
        const voile = document.createElement('div')
        Object.assign(voile.style, { position: 'fixed', inset: '0', zIndex: '99998', background: '#e4e8ee' })
        f.parentElement.insertBefore(voile, f) // même contexte d'empilement que l'aperçu
      }, [page, echelle, cherche ?? null])
      await pause(p, 600)
    },
    cadre: cadre ?? [0, 0, 1240, 566],
    qualite: 0.66,
  })
  const quoi = (titre) => async (p) => p.locator('.imp-quoi-choix', { hasText: titre }).first().click()
  const bascule = (titre) => async (p) => p.locator('.imp-ligne', { has: p.locator('.imp-ligne-titre', { hasText: titre }) }).first().locator('.imp-switch').click()
  const segment = (titre, choix) => async (p) => p.locator('.imp-ligne', { has: p.locator('.imp-ligne-titre', { hasText: titre }) }).first().locator('.imp-segments button', { hasText: choix }).click()
  const impressions = [
    impression('entier', null),
    impression('points', async (p) => {
      await quoi('Des points choisis')(p)
      await pause(p, 500)
      const cases = p.locator('.imp-points input[type="checkbox"]')
      for (const k of [0, 1]) await cases.nth(k).uncheck().catch(() => {})
    }),
    impression('essentiel', quoi('L’essentiel')),
    impression('formulaire', quoi('Le formulaire'), { cadre: [50, 0, 1190, 566] }),
    impression('lexique', quoi('Les mots du cours')),
    impression('sans-solution', segment('Exemples résolus', 'Sans')),
    impression('sais-tu', bascule('« Le sais-tu ? »'), { cherche: 'Le sais-tu' }),
    impression('completer', async (p) => p.locator('.imp-carte:has(h2:has-text("Chapitre à compléter")) .imp-switch').first().click(), { page: 1 }),
    impression('amenagee', segment('Version', 'Aménagée')),
    impression('grande', segment('Taille du texte', 'Grande')),
    impression('noir-blanc', segment('Couleurs', 'Noir et blanc'), { page: 1 }),
    impression('saut-points', bascule('Chaque point sur une nouvelle page')),
    impression('page-garde', bascule('Page de garde avec sommaire')),
    impression('nom', bascule('Ligne « Nom, classe, date »'), { echelle: 1 }),
    impression('cartouche', bascule('Cartouche de l’école'), { echelle: 1 }),
  ]

  /* -------------------------------------------------------------- élève : lire plus facilement (une page, un réglage) */

  /** Voix de synthèse factice (Chromium sans tête n'en a pas) : elle « parle » sans jamais finir, la barre reste. */
  const FAUSSE_VOIX = `(() => {
    class FauxEnonce { constructor(t) { this.text = t; this.lang = 'fr-BE'; this.rate = 1; this.voice = null } addEventListener(n, f) { this['on' + n] = f } removeEventListener() {} }
    const voix = [{ name: 'Voix', lang: 'fr-BE', localService: true, default: true, voiceURI: 'voix' }]
    const faux = { speaking: false, pending: false, paused: false, onvoiceschanged: null, getVoices: () => voix,
      speak(u) { this.speaking = true; setTimeout(() => u.onstart && u.onstart({}), 10) }, cancel() { this.speaking = false }, pause() {}, resume() {}, addEventListener() {}, removeEventListener() {} }
    Object.defineProperty(window, 'speechSynthesis', { value: faux, configurable: true })
    window.SpeechSynthesisUtterance = FauxEnonce
  })()`
  const PAGE_LECTURE = '/5e-4h/suites#suites-arithmetiques'
  const lecture = (id, reglages, apres, extra = {}) => ({
    id: `ga-lec-${id}`,
    qui: 'eleve',
    mobile: true,
    url: null,
    preparer: async (p, base) => {
      await p.context().addInitScript(`try { localStorage.setItem('lecture:reglages', ${JSON.stringify(JSON.stringify(reglages))}) } catch {}`)
      if (extra.voix) await p.context().addInitScript(FAUSSE_VOIX)
      await p.goto(base + PAGE_LECTURE)
      await p.waitForSelector('.parcours', { timeout: 60000 })
      await pause(p, 1800)
      if (apres) await apres(p)
      await pause(p, 500)
    },
    qualite: 0.66,
    ...extra,
  })
  /** Ouvre l'exemple « retrouver la raison » et montre sa première étape, en haut de l'écran. */
  async function exemple(p, tout = false) {
    const t = p.locator('.tiroir-bouton', { hasText: 'retrouver la raison' }).first()
    await t.scrollIntoViewIfNeeded()
    await t.click()
    await pause(p, 400)
    await p.getByRole('button', { name: tout ? 'Tout montrer' : /Montrer l.étape suivante/ }).first().click()
    await pause(p, 500)
    await t.evaluate((e) => window.scrollTo(0, e.getBoundingClientRect().top + window.scrollY - 70))
    await pause(p, 500)
  }
  const lectures = [
    lecture('site', {}),
    lecture('confort', { police: 'andika', taille: '2', interligne: '2', espacement: '2', largeur: 'moyenne' }),
    lecture('dys', { police: 'atkinson', taille: '2', interligne: '3', espacement: '3', largeur: 'etroite' }),
    lecture('grand', { police: 'atkinson', taille: '4', interligne: '2', espacement: '2', largeur: 'moyenne' }),
    lecture('atkinson', { police: 'atkinson' }),
    lecture('opendyslexic', { police: 'opendyslexic' }, async (p) => pause(p, 1200)),
    lecture('sombre', { theme: 'sombre' }),
    lecture('creme', { theme: 'creme' }),
    lecture('contraste', { theme: 'contraste' }),
    lecture('regle', { ligne: 'regle' }, async (p) => {
      await p.mouse.move(150, 430)
      await pause(p, 200)
      await p.mouse.move(160, 432)
    }),
    lecture('masque', { ligne: 'masque' }, async (p) => {
      await p.mouse.move(150, 430)
      await pause(p, 200)
      await p.mouse.move(160, 432)
    }),
    lecture('unbloc', { unbloc: 'oui' }, async (p) => {
      await p.locator('button', { hasText: 'Bloc suivant' }).first().click().catch(() => {})
      await pause(p, 800)
    }),
    lecture('guides', {}, async (p) => exemple(p)),
    lecture('loupe', { loupe: 'oui' }, async (p) => {
      await p.locator('.parcours .section-body .math-inline').nth(1).click()
      await pause(p, 800)
    }),
    lecture('signes', { signes: 'oui' }, async (p) => exemple(p, true)),
    lecture('correspondances', { correspondances: 'oui' }, async (p) => exemple(p, true)),
    lecture('voix', {}, async (p) => {
      await p.getByRole('button', { name: /Écouter le point/ }).first().click()
      await pause(p, 1500)
    }, { voix: true }),
  ]

  return [...gabarits, ...fonds, ...carreaux, ...instruments, ...solides, ...autres3d, ...composer, ...options, ...impressions, ...lectures]
}

/** Points d'une ondulation de x0 à x1 autour de y. */
function ondulation(x0, x1, y, amp = 18, n = 24) {
  const pts = []
  for (let i = 0; i <= n; i++) pts.push([x0 + ((x1 - x0) * i) / n, y + Math.sin((i / n) * Math.PI * 2) * amp])
  return pts
}
/** Points d'un arc de cercle (angles en radians, sens de l'écran). */
function arc(cx, cy, r, a0, a1, n = 30) {
  const pts = []
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((a1 - a0) * i) / n
    pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)])
  }
  return pts
}
/** Trait à la souris, point par point. */
async function trait(p, pts) {
  await p.mouse.move(pts[0][0], pts[0][1])
  await p.mouse.down()
  for (const [x, y] of pts.slice(1)) await p.mouse.move(x, y, { steps: 2 })
  await p.mouse.up()
  await p.waitForTimeout(200)
}
