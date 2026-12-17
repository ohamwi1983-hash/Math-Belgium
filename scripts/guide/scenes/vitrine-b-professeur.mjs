/*
 * Captures de la vitrine du guide, lot B, côté PROFESSEUR (12/12/2026) — préfixe `pb-` : une image par possibilité des
 * domaines « Mes classes », « La page de classe pour vos élèves », « Mes documents » et « Réglages »
 * (`src/content/guide/deplies/professeur-{classes,page-classe,documents,reglages}.ts`).
 *
 * Build de TEST + faux Supabase (`scripts/verif-espace/`), heure figée au vendredi 27/11/2026 10 h. Chaque scène part
 * de `url: null` : `aller()` pose d'abord la visite de l'espace comme faite (sa bulle couvrirait l'image), fige
 * l'heure et, au besoin, remplace les données du faux serveur (`semer()` : `faux-supabase:db-suivante`). L'image est
 * recadrée au format de la carte (16:9) autour de ce qui montre la fonction (`cadrer()`, qui écrit `scene.cadre`).
 */
import { ADRESSE_SITE, DOMAINE_SITE } from '../../adresse-site.mjs'

/** Annotations d'exemple d'une projection (stylo + surligneur sur l'essentiel du point « equations »). */
const ANNOTATIONS = {
  v: 1,
  pages: [
    [
      'd:equations:essentiel',
      [
        { id: 'pb-a1', couleur: '#f2c94c', gomme: false, fluo: true, epaisseur: 22, points: Array.from({ length: 12 }, (_, i) => [128 + i * 9, 290]) },
        { id: 'pb-a2', couleur: '#b23a3a', gomme: false, fluo: false, epaisseur: 5, points: Array.from({ length: 16 }, (_, i) => [518 + i * 10, 418 + Math.sin(i / 2) * 3]) },
        { id: 'pb-a3', couleur: '#b23a3a', gomme: false, fluo: false, epaisseur: 5, points: Array.from({ length: 33 }, (_, i) => [655 + 150 * Math.cos(i / 5.1), 228 + 52 * Math.sin(i / 5.1)]) },
      ],
    ],
  ],
  blanches: {},
  vues: {},
  fond: 'uni',
  maj: Date.parse('2026-11-26T11:20:00+01:00'),
}

export function scenes(o) {
  const { pause, donnees, MAINTENANT, C6B, C5A, enregistrerEvaluation } = o
  const UID = donnees().utilisateur.id
  const C4C = donnees().tables.classes.find((c) => c.nom === '4e C').id
  const S_DEVOIR = donnees().tables.seances.find((s) => s.devoir).id

  /** Données de ce lot : « pas encore compris » reçus par la 5e A, un cours projeté publié pour la 6e B. */
  function tablesLot() {
    const t = donnees().tables
    t.pages_classe = t.pages_classe.map((pg) => ({ ...pg, recevoir_pas_compris: pg.classe_id === C5A }))
    const sig = (n, section, reponse, jour, bloc = null, bloc_type = null, question = null) => ({
      id: `pb-s${n}`,
      classe_id: C5A,
      proprietaire: UID,
      chapitre: '5e-4h/suites',
      section,
      reponse,
      jour,
      bloc,
      bloc_type,
      question,
      lot: `20000000-0000-4000-8000-00000000000${n % 10}`,
    })
    t.pas_compris_signalements = [
      sig(1, 'suites-geometriques', 'exemple', '2026-11-24', 6, 'exemple', 'Pourquoi on divise par u₁ et pas par u₀ ?'),
      sig(2, 'suites-geometriques', 'exemple', '2026-11-25', 6, 'exemple'),
      sig(3, 'suites-geometriques', 'mot', '2026-11-25'),
      sig(4, 'suites-geometriques', 'exemple', '2026-11-26', 6, 'exemple'),
      sig(5, 'suites-arithmetiques', 'avant', '2026-11-21'),
      sig(6, 'suites-geometriques', 'sais-pas', '2026-11-26'),
    ]
    const json = JSON.stringify(ANNOTATIONS)
    t.projection_publications = [
      {
        id: 'd0000000-0000-4000-8000-000000000001',
        prof_id: UID,
        proprietaire: UID,
        classe_id: C6B,
        chapitre: '6e-6h/fonctions-logarithmes',
        titre: 'Fonctions logarithmes',
        jour: '2026-11-26',
        publie_le: '2026-11-26T11:25:00+01:00',
        choix: { etapes: ['equations'], inclure: [] },
        format: 'json',
        donnees: json,
        taille: json.length,
        pdf_chemin: `${UID}/${C6B}/d0000000-0000-4000-8000-000000000001.pdf`,
        pdf_taille: 418000,
        pdf_url: 'https://stockage.faux.test/projections/cours.pdf',
        pdf_expire: null,
      },
    ]
    return t
  }

  /** Visite de l'espace faite, heure figée, données du lot (ou d'origine), puis la page. */
  async function aller(p, base, chemin, attendre, { tables = tablesLot(), horloge = true } = {}) {
    if (horloge) await p.clock.setFixedTime(new Date(MAINTENANT))
    await p.goto(base + '/guide', { waitUntil: 'domcontentloaded' })
    await p.evaluate((t) => {
      try {
        localStorage.setItem('espace:visite', '1')
        localStorage.setItem('faux-supabase:db-suivante', t)
      } catch {}
    }, JSON.stringify(tables))
        await p.goto(base + chemin, { waitUntil: 'networkidle' }).catch(() => {})
    if (attendre) await p.waitForSelector(attendre, { timeout: 60000 })
    await pause(p, 1500)
  }

  /**
   * Cadre 16:9 (ou `rapport`) autour de l'élément : largeur = la sienne + marges (au moins `min`), haut de l'élément en
   * haut de l'image ; l'élément est d'abord amené vers le haut de la fenêtre. `x` / `largeur` forcent la zone.
   */
  async function cadrer(p, sc, sel, { rapport = 0.5625, marge = 16, min = 720, x, largeur, haut = 96, decalage = 0 } = {}) {
    const el = p.locator(sel).first()
    await el.evaluate((e, h) => window.scrollBy(0, e.getBoundingClientRect().top - h), haut)
    await pause(p, 400)
    const bb = await el.boundingBox()
    const v = p.viewportSize()
    const l = Math.min(v.width, largeur ?? Math.max(min, bb.width + 2 * marge))
    const h = Math.round(l * rapport)
    const gauche = Math.max(0, Math.min(v.width - l, x ?? bb.x + bb.width / 2 - l / 2))
    const y = Math.max(0, Math.min(v.height - h, bb.y - marge + decalage))
    sc.cadre = [Math.round(gauche), Math.round(y), Math.round(l), h]
  }

  /** L'adresse du serveur local (« localhost:5631 ») devient celle du site, comme le voit un professeur en ligne. */
  async function hote(p) {
    await p.evaluate(([domaine, adresse]) => {
      const it = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
      for (let n = it.nextNode(); n; n = it.nextNode()) if (/localhost:\d+/.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(/localhost:\d+/g, domaine)
      for (const c of document.querySelectorAll('input')) if (/localhost:\d+/.test(c.value)) c.value = c.value.replace(/http:\/\/localhost:\d+/g, adresse)
    }, [DOMAINE_SITE, ADRESSE_SITE])
  }

  /** Logo d'exemple de l'école (dessiné par le navigateur), envoyé par le vrai bouton « Ajouter le logo de l'école ». */
  async function poserLogo(p) {
    const png = await p.evaluate(() => {
      const c = document.createElement('canvas')
      c.width = 240
      c.height = 240
      const g = c.getContext('2d')
      g.fillStyle = '#1f4e79'
      g.beginPath()
      g.arc(120, 120, 112, 0, Math.PI * 2)
      g.fill()
      g.fillStyle = '#ffffff'
      g.font = 'bold 92px Georgia, serif'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.fillText('AE', 120, 128)
      return c.toDataURL('image/png').split(',')[1]
    })
    await p.setInputFiles('.profil-logo-ligne input[type="file"]', { name: 'logo-athenee.png', mimeType: 'image/png', buffer: Buffer.from(png, 'base64') })
    await pause(p, 2000)
  }

  /** Une évaluation enregistrée dans « Mes documents » (et, au besoin, une seconde version), puis la page du coffre. */
  async function coffre(p, base, { deuxVersions = false } = {}) {
    await aller(p, base, '/guide', null)
    await enregistrerEvaluation(p, base)
    if (deuxVersions) {
      await p.clock.setFixedTime(new Date('2026-11-27T10:20:00+01:00'))
      await p.locator('.conc-generer').first().click()
      await pause(p, 4000)
      await p.locator('.conc-actions-secondaires button', { hasText: 'Enregistrer les modifications' }).first().click()
      await p.waitForFunction(() => /version 2/.test(document.querySelector('.conc-actions')?.textContent ?? ''), null, { timeout: 30000 })
    }
    await p.goto(base + '/coffre', { waitUntil: 'networkidle' }).catch(() => {})
    await p.waitForSelector('.coffre-fiche', { timeout: 30000 })
    await pause(p, 1500)
  }

  /** Scène professeur : `prep(p, base, sc)` fait tout (aller + gestes + cadrer). */
  const scene = (id, prep, vue = [1280, 1100]) => {
    const sc = { id, qui: 'prof', vue, url: null, reperes: {} }
    sc.preparer = (p, base) => prep(p, base, sc)
    return sc
  }

  const PAGE_5A = `/carnet/classe/${C5A}`

  return [
    /* ------------------------------------------------------------------ Mes classes */
    scene('pb-tableau', async (p, base, sc) => {
      await aller(p, base, '/espace', '.ep-aujourdhui')
      await cadrer(p, sc, '.ep-aujourdhui', { x: 280, largeur: 990 })
    }),
    scene('pb-premiers', async (p, base, sc) => {
      await aller(p, base, '/espace', '.ep-carte.pp')
      await p.locator('.ep-carte.pp button', { hasText: /Voir les \d étapes/ }).first().click()
      await pause(p, 600)
      await cadrer(p, sc, '.ep-carte.pp', { x: 280, largeur: 990 })
    }),
    scene('pb-ensemble', async (p, base, sc) => {
      await aller(p, base, '/carnet', 'h1')
      await cadrer(p, sc, 'h1', { x: 280, largeur: 990, marge: 30 })
    }),
    scene('pb-horaire', async (p, base, sc) => {
      await aller(p, base, '/carnet/horaire', '.carnet-semaine-bloc')
      await cadrer(p, sc, 'button:has-text("Modifier la grille")', { x: 280, largeur: 990, marge: 70 })
    }),
    scene('pb-noter', async (p, base, sc) => {
      await aller(p, base, '/carnet/aujourdhui', '.carnet-colonne')
      await p.locator('button:visible', { hasText: 'Noter la séance' }).first().click()
      await pause(p, 1500)
      await cadrer(p, sc, '[role="dialog"]', { largeur: 780, haut: 0 })
    }),
    scene('pb-texte-agenda', async (p, base, sc) => {
      sc.qualite = 0.62
      await aller(p, base, PAGE_5A, '.pc-grille')
      await p.locator('button[aria-label^="Autres actions — séance"]').first().click()
      await pause(p, 400)
      await p.getByRole('menuitem', { name: /Texte pour l’agenda scolaire/ }).click()
      await pause(p, 1800)
      await cadrer(p, sc, '[role="dialog"]', { largeur: 1240, haut: 0 })
    }),
    scene('pb-semaine', async (p, base, sc) => {
      await aller(p, base, '/carnet/semaine', 'h1')
      await cadrer(p, sc, 'h1', { x: 280, largeur: 990, marge: 30 })
    }),
    scene('pb-agenda', async (p, base, sc) => {
      await aller(p, base, '/carnet/agenda', 'h1')
      await cadrer(p, sc, 'h1', { x: 280, largeur: 990, marge: 30 })
    }),
    scene('pb-evenement', async (p, base, sc) => {
      await aller(p, base, '/carnet/semaine', 'h1')
      await p.locator('button', { hasText: 'Événement' }).first().click()
      await pause(p, 1200)
      await cadrer(p, sc, '[role="dialog"]', { largeur: 780, haut: 0 })
    }),
    scene('pb-periodes', async (p, base, sc) => {
      await aller(p, base, '/espace', '.ep-aujourdhui')
      await cadrer(p, sc, 'h2:has-text("Évaluations et devoirs de la période")', { x: 280, largeur: 990, marge: 40 })
    }),
    scene('pb-heures', async (p, base, sc) => {
      await aller(p, base, PAGE_5A, '.pc-grille')
      const bloc = p.locator('.pc-g-heures')
      await bloc.locator('button[aria-expanded="false"]').first().click().catch(() => {})
      await pause(p, 800)
      await cadrer(p, sc, '.pc-g-heures', { x: 276, largeur: 816, marge: 16 })
    }, [1100, 1100]),
    scene('pb-progression', async (p, base, sc) => {
      await aller(p, base, PAGE_5A, '.pc-grille')
      await cadrer(p, sc, '.pc-g-ou', { x: 276, largeur: 816, marge: 16 })
    }, [1100, 1100]),
    scene('pb-annoncer', async (p, base, sc) => {
      await aller(p, base, `/carnet/annoncer?classe=${C5A}`, '.annonce-carte')
      await cadrer(p, sc, 'h1', { x: 280, largeur: 990, marge: 30 })
    }),
    scene('pb-devoir', async (p, base, sc) => {
      await aller(p, base, `/carnet/classe/${C4C}?devoir=${S_DEVOIR}`, '[role="dialog"]')
      await cadrer(p, sc, '[role="dialog"]', { largeur: 780, haut: 0 })
    }),
    scene('pb-coince', async (p, base, sc) => {
      await aller(p, base, PAGE_5A, '.pc-grille')
      const bloc = p.locator('.pc-g-diff')
      await bloc.locator('button[aria-expanded="false"]').first().click().catch(() => {})
      await pause(p, 800)
      await cadrer(p, sc, '.pc-g-diff', { x: 276, largeur: 816, marge: 16 })
    }, [1100, 1100]),

    /* ------------------------------------------------------------------ La page de classe pour vos élèves */
    scene(
      'pb-code',
      async (p, base) => {
        await aller(p, base, `/carnet/classe/${C6B}/eleves`, '.pce')
        await p.locator('button', { hasText: 'Projeter le code en classe' }).first().click()
        await pause(p, 1500)
        await hote(p)
      },
      [1280, 720],
    ),
    scene('pb-couper', async (p, base, sc) => {
      sc.qualite = 0.62
      await aller(p, base, `/carnet/classe/${C6B}/eleves`, '.pce')
      await p.locator('button', { hasText: 'Couper le code' }).first().click()
      await pause(p, 600)
      await hote(p)
      await cadrer(p, sc, '.pce-confirmer', { x: 290, largeur: 990, marge: 330 })
    }),
    scene('pb-publie', async (p, base, sc) => {
      await aller(p, base, `/carnet/classe/${C6B}/eleves`, '.pce')
      await hote(p)
      await cadrer(p, sc, 'h3:has-text("Ce que les élèves voient")', { x: 290, largeur: 990, marge: 24 })
    }),
    scene('pb-apercu', async (p, base, sc) => {
      await aller(p, base, '/carnet/aujourdhui', '.carnet-colonne')
      await pause(p, 2500)
      await p.goto(`${base}/classe?code=${donnees().tables.pages_classe.find((x) => x.classe_id === C6B).code}&apercu=1`, { waitUntil: 'networkidle' }).catch(() => {})
      await p.waitForSelector('main', { timeout: 60000 })
      await pause(p, 2500)
      await cadrer(p, sc, 'main', { x: 96, largeur: 1088, marge: 0, haut: 0 })
    }),
    scene('pb-cours-projetes', async (p, base, sc) => {
      await aller(p, base, `/carnet/classe/${C6B}/eleves`, '.pce-cours')
      await cadrer(p, sc, '.pce-cours', { x: 280, largeur: 990, marge: 30 })
    }),
    scene('pb-recevoir', async (p, base, sc) => {
      await aller(p, base, `/carnet/classe/${C5A}/eleves`, '.pce')
      await hote(p)
      await cadrer(p, sc, '.pce-it-bouton[aria-label*="pas encore compris"], :text("Recevoir les « pas encore compris »")', { x: 290, largeur: 990, marge: 200 })
    }),

    /* ------------------------------------------------------------------ Mes documents */
    scene('pb-docs-liste', async (p, base, sc) => {
      await aller(p, base, '/guide', null)
      await enregistrerEvaluation(p, base)
      // Deux autres documents rattachés à une classe (17/12/2026) : noms « numéro – classe – titre », filtre « Classe ».
      for (const [classe, cid, titre] of [
        ['6e B', C6B, 'Interro — équations logarithmiques'],
        ['6e B', C6B, 'Bilan — logarithmes'],
      ]) {
        await p.goto(base + `/evaluation?matiere=6e-6h~fonctions-logarithmes:proprietes,equations&classe=${encodeURIComponent(classe)}&cid=${cid}`)
        await p.waitForSelector('.conc-generer', { timeout: 60000 })
        await pause(p, 1500)
        await p.locator('#eval-titre').fill(titre)
        await p.locator('.conc-generer').first().click()
        await p.waitForFunction(() => document.querySelectorAll('.admin-eval-documents li').length >= 2, null, { timeout: 120000 })
        await p.locator('.conc-actions-secondaires button', { hasText: 'Enregistrer dans mes documents' }).click()
        await p.waitForFunction(() => /enregistré dans vos documents/.test(document.querySelector('.conc-actions')?.textContent ?? ''), null, { timeout: 30000 })
      }
      await p.goto(base + '/coffre', { waitUntil: 'networkidle' }).catch(() => {})
      await p.waitForSelector('.coffre-fiche', { timeout: 30000 })
      await pause(p, 800)
      await p.locator('select[data-action="trier"]').selectOption('nom')
      await pause(p, 600)
      await cadrer(p, sc, 'h1', { x: 280, largeur: 990, marge: 30 })
    }),
    scene(
      'pb-docs-reimprimer',
      async (p, base, sc) => {
        await coffre(p, base)
        await pause(p, 2500)
        await cadrer(p, sc, '.coffre-fiche :text("Questions figées")', { x: 280, largeur: 708, marge: 40 })
      },
      [1000, 1100],
    ),
    scene(
      'pb-docs-actions',
      async (p, base, sc) => {
        await coffre(p, base)
        await p.locator('.coffre-fiche button', { hasText: 'Renommer' }).first().click()
        await pause(p, 600)
        await p.keyboard.press('End')
        await p.keyboard.type(' (6e B)')
        await pause(p, 300)
        await cadrer(p, sc, '.coffre-fiche', { x: 280, largeur: 708, marge: 12 })
      },
      [1000, 1100],
    ),
    scene(
      'pb-docs-versions',
      async (p, base, sc) => {
        await coffre(p, base, { deuxVersions: true })
        await cadrer(p, sc, '.coffre-fiche :text-is("Versions")', { x: 280, largeur: 708, marge: 24 })
      },
      [1000, 1100],
    ),
    scene(
      'pb-docs-partage',
      async (p, base, sc) => {
        await coffre(p, base)
        await p.locator('.coffre-fiche button[data-action="partager"]').click()
        await pause(p, 1500)
        await hote(p)
        await cadrer(p, sc, '.coffre-partage', { x: 280, largeur: 708, marge: 16 })
      },
      [1000, 1100],
    ),
    scene('pb-docs-projections', async (p, base, sc) => {
      await aller(p, base, '/guide', null, { horloge: false })
      // Deux projections annotées dans ce navigateur (stylo), sans classe.
      for (const chemin of ['/6e-6h/fonctions-logarithmes/projeter?etapes=equations', '/4e/fonction-second-degre/projeter?etapes=etudier']) {
        await p.goto(base + chemin, { waitUntil: 'domcontentloaded' })
        await p.waitForSelector('.projection-scene-diapo .diapo', { timeout: 60000 })
        await pause(p, 1200)
        await p.keyboard.press('ArrowRight')
        await pause(p, 400)
        await p.mouse.move(640, 600)
        await p.keyboard.press('s')
        await pause(p, 300)
        await p.mouse.move(300, 420)
        await p.mouse.down()
        for (let i = 0; i <= 20; i++) await p.mouse.move(300 + i * 20, 430 + Math.sin(i / 3) * 8)
        await p.mouse.up()
        await pause(p, 2500)
      }
      await p.goto(base + '/coffre#projections', { waitUntil: 'networkidle' }).catch(() => {})
      await p.waitForSelector('#projections', { timeout: 30000 })
      await pause(p, 2000)
      await cadrer(p, sc, '#projections', { x: 280, largeur: 990, marge: 30 })
    }),

    /* ------------------------------------------------------------------ Réglages */
    scene('pb-profil', async (p, base, sc) => {
      await aller(p, base, '/profil', '.profil-carte')
      await cadrer(p, sc, 'h1', { x: 280, largeur: 990, marge: 30 })
    }),
    scene('pb-entete', async (p, base, sc) => {
      await aller(p, base, '/profil', '.profil-carte')
      await poserLogo(p)
      await cadrer(p, sc, 'h2:has-text("En-tête des copies")', { x: 280, largeur: 708, marge: 12 })
    }, [1000, 1000]),
    scene('pb-ordre', async (p, base, sc) => {
      await aller(p, base, '/profil#ordre-chapitres', '.ordre-carte')
      await pause(p, 600)
      await p.locator('.ordre-fleche', { hasText: 'Descendre' }).first().click()
      await pause(p, 300)
      await p.locator('.ordre-fleche', { hasText: 'Descendre' }).nth(1).click()
      await pause(p, 400)
      await cadrer(p, sc, '.ordre-carte ol', { x: 280, largeur: 990, marge: 150 })
    }),
    scene('pb-nom-documents', async (p, base, sc) => {
      await aller(p, base, '/profil#nom-documents', '#nom-documents .nom-docs-liste')
      await pause(p, 600)
      // Les éléments du nom, « Ajouter », le séparateur et l'aperçu (le texte d'introduction reste au-dessus).
      await cadrer(p, sc, '#nom-documents .nom-docs-liste', { x: 280, largeur: 990, marge: 56 })
    }),
    scene('pb-ordre-points', async (p, base, sc) => {
      await aller(p, base, '/profil#ordre-chapitres', '.ordre-carte')
      await pause(p, 600)
      await p.locator('.ordre-carte button', { hasText: 'Ordre des points' }).first().click()
      await p.waitForSelector('.ordre-points-liste')
      await pause(p, 400)
      await p.locator('.ordre-points-liste .ordre-fleche[data-quoi="descendre"]').first().click()
      await pause(p, 300)
      await p.locator('.ordre-points-liste .ordre-masquer').nth(3).click()
      await pause(p, 400)
      await cadrer(p, sc, '.ordre-points', { x: 280, largeur: 990, marge: 60 })
    }),
    scene('pb-reglages-agenda', async (p, base, sc) => {
      await aller(p, base, '/carnet/reglages', 'h1')
      await cadrer(p, sc, 'h1', { x: 280, largeur: 990, marge: 30 })
    }),
    scene('pb-compte', async (p, base, sc) => {
      await aller(p, base, '/profil', '.profil-carte')
      await p.locator('.profil-carte:has(h2:has-text("Mon compte")) :text("Supprimer mon compte")').first().click().catch(() => {})
      await pause(p, 500)
      await cadrer(p, sc, '.profil-carte:has(h2:has-text("Mon compte"))', { x: 282, largeur: 646, marge: 10 })
    }),
  ]
}
