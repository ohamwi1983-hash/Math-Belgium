/*
 * Captures de la vitrine du guide, lot B, côté ÉLÈVE (12/12/2026) — préfixe `ee-` : une image par possibilité des sept
 * parties du guide élève (`src/content/guide/deplies/eleve-*.ts`).
 *
 * Téléphone (iPhone 13, dsf 2), build de PRODUCTION, visiteur sans compte ; « Ma classe » (`qui: 'eleve-classe'`) : build
 * de test + faux Supabase (le carnet publie la page de classe, puis l'élève l'ouvre avec le code). Heure figée au vendredi
 * 27/11/2026 10 h. Données d'exemple posées dans le navigateur avant la page (`aller()`), comme la scène `el-progression`.
 * L'image est recadrée sur ce qui montre la fonction (`cadrer()` écrit `scene.cadre`, en px CSS de la fenêtre).
 */

/** Moteur de voix factice (Chromium sans voix) : une voix française, la phrase reste « en cours ». */
const FAUSSE_VOIX = `(() => {
  class FauxEnonce { constructor(t) { this.text = t; this.lang = 'fr-BE'; this.rate = 1; this.voice = null } addEventListener(n, f) { this['on' + n] = f } removeEventListener() {} }
  const voix = [{ name: 'Voix de l’appareil', lang: 'fr-BE', localService: true, default: true, voiceURI: 'v' }]
  const faux = { speaking: false, pending: false, paused: false, onvoiceschanged: null, getVoices: () => voix,
    speak(u) { this.speaking = true; setTimeout(() => u.onstart && u.onstart({}), 10) },
    cancel() { this.speaking = false }, pause() {}, resume() {}, addEventListener() {}, removeEventListener() {} }
  Object.defineProperty(window, 'speechSynthesis', { value: faux, configurable: true })
  window.SpeechSynthesisUtterance = FauxEnonce
})()`

export function scenes(o) {
  const { pause, donnees, MAINTENANT, C6B, C5A, CODE_5A } = o
  const UID = donnees().utilisateur.id
  const CODE_6B = donnees().tables.pages_classe.find((x) => x.classe_id === C6B).code
  const C4C = donnees().tables.classes.find((c) => c.nom === '4e C').id
  const CODE_4C = 'H7P2QR'

  /** Progression d'exemple : 4e « Calcul vectoriel » (5 points compris, au point 6) et « Statistique descriptive ». */
  const STOCKAGE = () => {
    const h = Date.parse(MAINTENANT) - 86400000
    return {
      'accueil:annee': '4e',
      'accueil:visite': '1',
      'parcours:4e/calcul-vectoriel': JSON.stringify({ lues: ['definition', 'oppose', 'multiplicationGeometrique', 'additionGeometrique', 'soustractionGeometrique'], derniere: 'chasles' }),
      'parcours:4e/statistique-descriptive': JSON.stringify({ lues: ['frequences', 'histogramme'], derniere: 'moyenne' }),
      'parcours:derniere-etape': JSON.stringify({ '4e': { chapitre: 'calcul-vectoriel', section: 'chasles', quand: h } }),
      'suivi:essais:v1': JSON.stringify({
        v: 1,
        g: {
          gen30: [{ t: h - 7200000, e: 'oo' }, { t: h - 3600000, e: 'ao' }, { t: h, e: 'oo' }],
          gen31: [{ t: h - 5400000, e: 'or' }, { t: h - 1800000, e: 'ar' }],
        },
      }),
    }
  }

  /** Heure figée, données d'exemple dans le navigateur, puis la page. */
  async function aller(p, base, chemin, attendre, { stockage = {}, horloge = true } = {}) {
    if (horloge) await p.clock.setFixedTime(new Date(MAINTENANT))
    await p.goto(base + '/guide', { waitUntil: 'domcontentloaded' })
    await p.evaluate((s) => {
      try {
        for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v)
      } catch {}
    }, { ...STOCKAGE(), ...stockage })
    await p.goto(base + chemin, { waitUntil: 'networkidle' }).catch(() => {})
    if (attendre) await p.waitForSelector(attendre, { timeout: 60000 })
    await pause(p, 1500)
  }

  /**
   * Cadre de la carte (largeur de l'écran, hauteur = largeur × `rapport`) : l'élément est amené à `haut` px du haut de la
   * fenêtre, l'image commence `marge` px au-dessus de lui. `bas` : l'image finit au bas de la fenêtre (barres du bas).
   */
  async function cadrer(p, sc, sel, { rapport = 1.4, haut = 70, marge = 12, bas = false } = {}) {
    const v = p.viewportSize()
    const h = Math.round(v.width * rapport)
    if (bas || !sel) {
      sc.cadre = [0, bas ? v.height - h : 0, v.width, h]
      return
    }
    const el = p.locator(sel).first()
    await el.evaluate((e, y) => window.scrollBy(0, e.getBoundingClientRect().top - y), haut)
    await pause(p, 500)
    const bb = await el.boundingBox()
    const y = Math.max(0, Math.min(v.height - h, Math.round(bb.y - marge)))
    sc.cadre = [0, y, v.width, h]
  }

  const scene = (id, prep, qui = 'eleve') => {
    const sc = { id, qui, mobile: true, url: null, reperes: {}, qualite: 0.66 }
    sc.preparer = (p, base) => prep(p, base, sc)
    return sc
  }

  const CHASLES = '/4e/calcul-vectoriel#chasles'
  const VOIR = async (p, sel) => {
    await p.locator(sel).first().scrollIntoViewIfNeeded()
    await p.locator(sel).first().click()
    await pause(p, 700)
  }

  /** Données du faux serveur pour « Ma classe » : un cours projeté publié (6e B), l'ordre du professeur (5e). */
  function tablesClasse({ ordre = false } = {}) {
    const t = donnees().tables
    const annotations = {
      v: 1,
      pages: [['d:equations:essentiel', [{ id: 'ee-a1', couleur: '#b23a3a', gomme: false, fluo: false, epaisseur: 5, points: Array.from({ length: 16 }, (_, i) => [518 + i * 10, 418 + Math.sin(i / 2) * 3]) }, { id: 'ee-a2', couleur: '#f2c94c', gomme: false, fluo: true, epaisseur: 22, points: Array.from({ length: 12 }, (_, i) => [128 + i * 9, 290]) }]]],
      blanches: {},
      vues: {},
      fond: 'uni',
      maj: Date.parse('2026-11-26T11:20:00+01:00'),
    }
    const json = JSON.stringify(annotations)
    t.projection_publications = [
      { id: 'd0000000-0000-4000-8000-000000000002', prof_id: UID, proprietaire: UID, classe_id: C6B, chapitre: '6e-6h/fonctions-logarithmes', titre: 'Fonctions logarithmes', jour: '2026-11-26', publie_le: '2026-11-26T11:25:00+01:00', choix: { etapes: ['equations'], inclure: [] }, format: 'json', donnees: json, taille: json.length, pdf_chemin: null, pdf_taille: null, pdf_url: null, pdf_expire: null },
    ]
    // 4e C : un devoir donné (données d'exemple du carnet) ; sa page des élèves, avec l'heure.
    t.pages_classe.push({ classe_id: C4C, proprietaire: UID, code: CODE_4C, code_cree_le: '2026-09-01T08:00:00+02:00', publier_interros: true, publier_devoirs: true, publier_matiere: true, publier_heure: true, publier_nom: false, contenu: {}, publie_le: null })
    if (ordre) t.carnet_reglages = t.carnet_reglages.map((r) => ({ ...r, ordre_chapitres: { '5e-4h': ['suites', 'trigonometrie', 'fonctions-composees', 'statistique-deux-variables', 'limites-asymptotes', 'derivees-applications'] } }))
    return t
  }

  /** Le carnet du professeur publie les pages de classe (faux serveur), puis l'élève ouvre la sienne avec le code. */
  async function classe(p, base, code, { ordre = false } = {}) {
    await p.clock.setFixedTime(new Date(MAINTENANT))
    await p.goto(base + '/guide', { waitUntil: 'domcontentloaded' })
    await p.evaluate((t) => {
      try {
        localStorage.setItem('faux-supabase:db-suivante', t)
        localStorage.setItem('espace:visite', '1')
      } catch {}
    }, JSON.stringify(tablesClasse({ ordre })))
    await p.goto(base + '/carnet/aujourdhui', { waitUntil: 'networkidle' }).catch(() => {})
    await p.waitForSelector('.carnet-colonne, main', { timeout: 60000 })
    await pause(p, 3500)
    await p.goto(`${base}/classe?code=${code}`, { waitUntil: 'networkidle' }).catch(() => {})
    await p.waitForSelector('main', { timeout: 60000 })
    await pause(p, 2500)
  }

  /** Termine un exercice de gen30 (réponses fausses, puis « Écran suivant ») jusqu'à la carte de fin. */
  async function finirExercice(p) {
    for (let k = 0; k < 40; k++) {
      if (await p.locator('.ge-fin-ex-carte').count()) return
      const suivant = p.locator('.entrainement button:visible', { hasText: /^Écran suivant/ })
      if (await suivant.count()) {
        await suivant.first().click()
        await pause(p, 700)
        continue
      }
      const champs = p.locator('.entrainement main input[type="text"]:visible, .entrainement main input:not([type]):visible')
      const n = await champs.count()
      for (let i = 0; i < n; i++) await champs.nth(i).fill('1').catch(() => {})
      const choix = p.locator('.entrainement main [role="radio"]:visible, .entrainement main input[type="radio"]:visible')
      if (n === 0 && (await choix.count())) await choix.first().click().catch(() => {})
      const valider = p.locator('[data-barre="principal"]:visible, .entrainement button:visible:text-is("Valider"), .entrainement button:visible:text-is("Vérifier")')
      if (await valider.count()) await valider.first().click().catch(() => {})
      await pause(p, 600)
    }
  }

  return [
    /* ------------------------------------------------------------------ Mon cours */
    scene('ee-annee', async (p, base, sc) => {
      await aller(p, base, '/', '[role="tablist"]')
      await cadrer(p, sc, null)
    }),
    scene('ee-point', async (p, base, sc) => {
      await aller(p, base, CHASLES, '.etape-nav')
      await cadrer(p, sc, null, { bas: true })
    }),
    scene('ee-exemple', async (p, base, sc) => {
      await aller(p, base, CHASLES, '.etape-nav')
      await VOIR(p, '.tiroir-bouton:has-text("Exemple résolu")')
      for (let i = 0; i < 2; i++) {
        await p.locator('.btn-parcours:visible', { hasText: 'Montrer l’étape suivante' }).first().click().catch(() => {})
        await pause(p, 500)
      }
      await cadrer(p, sc, '.tiroir-bouton[aria-expanded="true"]', { haut: 60 })
    }),
    scene('ee-manipuler', async (p, base, sc) => {
      await aller(p, base, CHASLES, '.etape-nav')
      await VOIR(p, '.carte-manipuler button:visible')
      await pause(p, 2500)
      await cadrer(p, sc, null)
    }),
    scene('ee-mots', async (p, base, sc) => {
      sc.qualite = 0.6
      await aller(p, base, CHASLES, '.etape-nav')
      await p.locator('.mot-cours:visible').first().evaluate((e) => window.scrollBy(0, e.getBoundingClientRect().top - 200))
      await pause(p, 400)
      await p.locator('.mot-cours:visible').first().click()
      await pause(p, 900)
      await cadrer(p, sc, null, { bas: true })
    }),
    scene('ee-avant', async (p, base, sc) => {
      sc.qualite = 0.62
      await aller(p, base, '/4e/geometrie-analytique-plane#lire-tracer', '.etape-nav')
      await VOIR(p, '.etape-utilise:visible .utilise-ligne')
      await cadrer(p, sc, '.etape-utilise:visible', { haut: 90, marge: 70 })
    }),
    scene('ee-pas-compris', async (p, base, sc) => {
      await aller(p, base, CHASLES, '.etape-nav')
      await VOIR(p, '.ge-clair-non')
      await pause(p, 1500)
      await cadrer(p, sc, null, { bas: true })
    }),
    scene('ee-fin-point', async (p, base, sc) => {
      await aller(p, base, CHASLES, '.etape-nav')
      await cadrer(p, sc, '.ge-fin-bravo', { haut: 70, marge: 10 })
    }),

    /* ------------------------------------------------------------------ Réviser */
    scene('ee-teste', async (p, base, sc) => {
      await aller(p, base, '/4e/calcul-vectoriel#reviser', '.teste-toi')
      await p.locator('.teste-toi button', { hasText: 'Voir la réponse' }).first().click().catch(() => {})
      await pause(p, 800)
      await cadrer(p, sc, '.teste-toi', { haut: 70, marge: 12 })
    }),
    scene('ee-fiche', async (p, base, sc) => {
      sc.qualite = 0.5
      await aller(p, base, '/4e/calcul-vectoriel#reviser', '.fiche-chapitre')
      await cadrer(p, sc, '.fiche-chapitre', { haut: 70, marge: 12 })
    }),
    scene('ee-imprimer', async (p, base, sc) => {
      await aller(p, base, '/4e/calcul-vectoriel', '.parcours')
      const b = p.locator('button.lecture-outil[title="Imprimer"]:visible').first()
      await b.evaluate((e) => window.scrollBy(0, e.getBoundingClientRect().top - 420))
      await pause(p, 400)
      await b.click()
      await pause(p, 800)
      await cadrer(p, sc, '.lecture-menu-impression', { haut: 120, marge: 110 })
    }),

    /* ------------------------------------------------------------------ M'entraîner */
    scene('ee-corriges', async (p, base, sc) => {
      await aller(p, base, '/entrainer?niveau=4e&chapitre=statistique-descriptive', 'main h1')
      await cadrer(p, sc, 'main h2 >> nth=0', { haut: 70, marge: 16 })
    }),
    scene('ee-aide', async (p, base, sc) => {
      await aller(p, base, '/entrainement/4e/gen30?depuis=point', '.entrainement main')
      const champs = p.locator('.tf-table input')
      await champs.nth(0).fill('16')
      await champs.nth(1).fill('3')
      await p.locator('[data-barre="principal"]:visible').first().click()
      await pause(p, 700)
      await p.locator('button:visible', { hasText: /^Aide$/ }).first().click().catch(() => {})
      await pause(p, 900)
      await cadrer(p, sc, null, { bas: true })
    }),
    scene('ee-corrige', async (p, base, sc) => {
      await aller(p, base, '/entrainement/4e/gen30?depuis=point', '.entrainement main')
      for (let i = 0; i < 3; i++) {
        const champs = p.locator('.tf-table input')
        await champs.nth(0).fill('1')
        await champs.nth(1).fill('1')
        await p.locator('[data-barre="principal"]:visible').first().click()
        await pause(p, 700)
      }
      await p.locator('button:visible', { hasText: 'Lire ligne par ligne' }).first().click()
      await pause(p, 600)
      for (let i = 0; i < 2; i++) {
        await p.locator('button:visible', { hasText: 'Ligne suivante' }).first().click().catch(() => {})
        await pause(p, 500)
      }
      await cadrer(p, sc, null, { bas: true })
    }),
    scene('ee-fin-exercice', async (p, base, sc) => {
      await aller(p, base, '/entrainement/4e/gen30?depuis=point', '.entrainement main')
      await finirExercice(p)
      await pause(p, 800)
      await cadrer(p, sc, '.ge-fin-ex-tete', { haut: 70, marge: 14 })
    }),
    scene('ee-feuille', async (p, base, sc) => {
      await aller(p, base, '/entrainer?niveau=4e&chapitre=statistique-descriptive', 'main h1')
      await cadrer(p, sc, '[role="radiogroup"]', { haut: 120, marge: 80 })
    }),
    // « Voir un exemple de chaque type » (20/12/2026) : feuille du bas ouverte sur la boîte à moustaches.
    scene('ee-exemples', async (p, base, sc) => {
      await aller(p, base, '/4e/statistique-descriptive/exercices', '.eleve-carte')
      await p.getByRole('radio', { name: /feuille d.exercices/i }).first().click()
      await p.getByRole('button', { name: 'Choisir exercice par exercice' }).click()
      const lien = p.locator('.eleve-types-notion', { hasText: 'boîte à moustaches' }).locator('.eleve-lien-exemples')
      await lien.waitFor({ timeout: 60000 })
      await lien.click()
      await p.waitForFunction(() => [...document.querySelectorAll('.exv-papier')].some((h) => h.shadowRoot?.textContent?.trim()), null, { timeout: 30000 })
      await pause(p, 1500)
      await cadrer(p, sc, null, { bas: true })
    }),
    // « Type d'exercice » (17/12/2026) : feuille du bas ouverte, une situation et « ce qu'on cherche » choisis.
    scene('ee-type', async (p, base, sc) => {
      await aller(p, base, '/entrainement/4e/gen79?depuis=point', '.choix-type .ct-declencheur')
      await p.locator('.choix-type .ct-declencheur').click()
      await pause(p, 600)
      const axes = p.locator('.ct-feuille[open] .ct-axe')
      await axes.nth(0).locator('.ct-pastille').nth(1).click()
      await axes.nth(1).locator('.ct-pastille:enabled').nth(1).click()
      await pause(p, 400)
      await cadrer(p, sc, null, { bas: true })
    }),

    /* ------------------------------------------------------------------ Préparer mon interro */
    scene('ee-progression', async (p, base, sc) => {
      await aller(p, base, '/suivi?niveau=4e&chapitre=statistique-descriptive', '.suivi-page')
      await p.evaluate(() => document.querySelector('.suivi-onglet[aria-selected="true"]')?.scrollIntoView({ block: 'nearest', inline: 'center' }))
      await cadrer(p, sc, '.suivi-onglets', { haut: 70, marge: 10 })
    }),
    scene('ee-plan', async (p, base, sc) => {
      await aller(p, base, '/suivi/plan?date=2026-12-04&niveau=4e&chapitre=statistique-descriptive&etapes=frequences,histogramme,moyenne,mediane', 'main h1')
      await p.locator('button', { hasText: 'Faire mon plan' }).first().click()
      await pause(p, 1500)
      await cadrer(p, sc, '.plan-rangee', { haut: 70, marge: 60 })
    }),
    scene('ee-je-prepare', async (p, base, sc) => {
      await aller(p, base, '/suivi/plan?date=2026-12-04&niveau=4e&chapitre=statistique-descriptive&etapes=frequences,histogramme,moyenne,mediane', 'main h1')
      await cadrer(p, sc, null)
    }),

    /* ------------------------------------------------------------------ Ma classe, avec un code */
    scene(
      'ee-code',
      async (p, base, sc) => {
        await p.clock.setFixedTime(new Date(MAINTENANT))
        await p.goto(base + '/classe', { waitUntil: 'networkidle' }).catch(() => {})
        await p.waitForSelector('main input', { timeout: 60000 })
        await pause(p, 1000)
        await p.locator('main input').first().fill('B3C 5DE')
        await pause(p, 400)
        await cadrer(p, sc, null)
      },
      'eleve-classe',
    ),
    scene(
      'ee-classe',
      async (p, base, sc) => {
        await classe(p, base, CODE_4C)
        await cadrer(p, sc, 'main h2 >> nth=0', { haut: 70, marge: 12 })
      },
      'eleve-classe',
    ),
    scene(
      'ee-revoir',
      async (p, base, sc) => {
        await classe(p, base, CODE_6B)
        await p.locator('a', { hasText: 'Revoir le cours de ce jour' }).first().click()
        await p.waitForSelector('.rc-encadre, main', { timeout: 60000 })
        await pause(p, 4000)
        // Diapo 2 : « L'essentiel » du point, avec ce que le professeur y a écrit.
        await p.keyboard.press('ArrowRight')
        await pause(p, 2500)
        await cadrer(p, sc, null)
      },
      'eleve-classe',
    ),
    scene(
      'ee-ordre',
      async (p, base, sc) => {
        await classe(p, base, CODE_5A, { ordre: true })
        await p.evaluate(() => {
          try {
            localStorage.setItem('accueil:annee', '5e-4h')
          } catch {}
        })
        await p.goto(base + '/', { waitUntil: 'networkidle' }).catch(() => {})
        await pause(p, 2500)
        await cadrer(p, sc, '#chapitres-5e-4h', { haut: 70, marge: 60 })
      },
      'eleve-classe',
    ),

    /* ------------------------------------------------------------------ Lire plus facilement */
    scene('ee-texte', async (p, base, sc) => {
      await aller(p, base, CHASLES, '.etape-nav')
      await p.locator('button[aria-label^="Confort de lecture"]:visible').first().click()
      await pause(p, 1000)
      await p.locator('[role="dialog"] button, dialog button', { hasText: 'Grand texte' }).first().click().catch(() => {})
      await pause(p, 1000)
      await cadrer(p, sc, null, { bas: true })
    }),
    scene('ee-couleurs', async (p, base, sc) => {
      await aller(p, base, CHASLES, '.etape-nav', { stockage: { 'lecture:reglages': JSON.stringify({ theme: 'creme' }) } })
      await p.locator('button[aria-label^="Confort de lecture"]:visible').first().click()
      await pause(p, 1000)
      await p.getByRole('tab', { name: 'Couleurs' }).click()
      await pause(p, 700)
      await cadrer(p, sc, null, { bas: true })
    }),
    scene('ee-regle', async (p, base, sc) => {
      sc.qualite = 0.48
      await aller(p, base, CHASLES, '.etape-nav', { stockage: { 'lecture:reglages': JSON.stringify({ ligne: 'regle' }) } })
      const para = p.locator('.parcours .section-body > p:visible').nth(1)
      await para.evaluate((e) => window.scrollBy(0, e.getBoundingClientRect().top - 240))
      await pause(p, 600)
      const bb = await para.boundingBox()
      await p.touchscreen.tap(bb.x + 60, bb.y + 8)
      await pause(p, 900)
      await cadrer(p, sc, null)
    }),
    scene('ee-un-bloc', async (p, base, sc) => {
      await aller(p, base, CHASLES, '.etape-nav', { stockage: { 'lecture:reglages': JSON.stringify({ unbloc: 'oui' }) } })
      await pause(p, 800)
      for (let i = 0; i < 2; i++) {
        await p.locator('button:visible', { hasText: 'Bloc suivant' }).first().click().catch(() => {})
        await pause(p, 900)
      }
      await cadrer(p, sc, null, { bas: true })
    }),
    scene('ee-loupe', async (p, base, sc) => {
      await aller(p, base, CHASLES, '.etape-nav', { stockage: { 'lecture:reglages': JSON.stringify({ loupe: 'oui' }) } })
      const f = p.locator('.parcours .section-body .math-inline:visible').nth(2)
      await f.evaluate((e) => window.scrollBy(0, e.getBoundingClientRect().top - 300))
      await pause(p, 500)
      await f.click()
      await pause(p, 1200)
      await cadrer(p, sc, 'dialog[open]', { marge: 24 })
    }),
    scene('ee-signes', async (p, base, sc) => {
      await aller(p, base, '/5e-4h/suites#suites-arithmetiques', '.etape-nav', { stockage: { 'accueil:annee': '5e-4h', 'lecture:reglages': JSON.stringify({ signes: 'oui', correspondances: 'oui' }) } })
      const t = p.locator('.tiroir-bouton', { hasText: 'Exemple résolu' }).filter({ hasText: /raison/i }).first()
      await t.scrollIntoViewIfNeeded()
      await t.click()
      await pause(p, 600)
      await p.locator('.btn-parcours:visible', { hasText: 'Tout montrer' }).first().click().catch(() => {})
      await pause(p, 700)
      await cadrer(p, sc, '.tiroir-bouton[aria-expanded="true"]', { haut: 60 })
    }),
    scene('ee-ecouter', async (p, base, sc) => {
      await p.context().addInitScript(FAUSSE_VOIX)
      await aller(p, base, CHASLES, '.etape-nav')
      await p.locator('button:visible', { hasText: 'Écouter le point' }).first().click()
      await pause(p, 1500)
      await p.locator('button:visible[aria-label*="suivante"], button:visible[title*="suivante"]').first().click().catch(() => {})
      await pause(p, 1200)
      await cadrer(p, sc, null, { bas: true })
    }),

    /* ------------------------------------------------------------------ Me repérer */
    scene('ee-chercher', async (p, base, sc) => {
      await aller(p, base, '/', '[role="tablist"]')
      await p.locator('.recherche-loupe:visible').first().click()
      await pause(p, 600)
      await p.locator('.recherche-champ input:visible').first().fill('médiane')
      await pause(p, 1800)
      await cadrer(p, sc, null)
    }),
    scene('ee-aide-page', async (p, base, sc) => {
      await aller(p, base, '/4e/calcul-vectoriel', '.parcours')
      await p.locator('.ge-aide-bouton:visible').first().click()
      await pause(p, 800)
      await cadrer(p, sc, null)
    }),
    scene('ee-barre', async (p, base, sc) => {
      await aller(p, base, '/entrainer?niveau=4e&chapitre=statistique-descriptive', 'main h1')
      await cadrer(p, sc, null, { bas: true })
    }),
    scene('ee-appareil', async (p, base, sc) => {
      await aller(p, base, '/suivi?niveau=4e&chapitre=statistique-descriptive', '.suivi-page')
      await cadrer(p, sc, null)
    }),
  ]
}
