/*
 * Scènes du lot V1 « domaines professeur en images » (12/12/2026) : projeter, traceur 3D, exercices, évaluations,
 * impression. Préfixe `pa-`. Chargé par `scripts/guide/capturer.mjs` (outils communs passés en argument).
 * Images de carte : 16:9, cadrées sur la fonction (≤ 45 Ko visé).
 */

import { C4C } from '../../verif-espace/donnees.mjs'

const CH3D = '/4e/geometrie-dans-espace/projeter?etapes=section'
const CH6 = '/6e-6h/coniques/projeter?etapes=excentricite'

/**
 * Cadre 16:9 autour d'un élément (pages du panneau, de l'impression) : la page défile pour le montrer, puis un repère
 * invisible `#pa-cadre` (position fixe, sans effet sur la mise en page) donne à `capturer.mjs` la zone à capturer
 * (`cadre: '#pa-cadre'` ; le script ajoute 12 px de chaque côté, retirés ici). `largeur` = largeur voulue (px CSS),
 * agrandie si l'élément ne tient pas ; `haut` = place gardée au-dessus de l'élément.
 */
export async function cadrer(p, sel, { largeur = 960, haut = 24, gauche = null } = {}) {
  const loc = p.locator(sel).first()
  await loc.scrollIntoViewIfNeeded()
  const el = await loc.elementHandle()
  await el.evaluate(
    (el, { largeur, haut, gauche }) => {
      const vw = document.documentElement.clientWidth
      const vh = window.innerHeight
      let r = el.getBoundingClientRect()
      let w = Math.min(vw, Math.max(largeur, r.width + 48))
      let h = (w * 9) / 16
      if (h > vh) {
        h = vh
        w = (h * 16) / 9
      }
      window.scrollBy(0, r.top - haut)
      r = el.getBoundingClientRect()
      let x = gauche ?? r.left + r.width / 2 - w / 2
      x = Math.max(0, Math.min(vw - w, x))
      const y = Math.max(0, Math.min(vh - h, r.top - haut))
      let d = document.getElementById('pa-cadre')
      if (!d) {
        d = document.createElement('div')
        d.id = 'pa-cadre'
        document.body.appendChild(d)
      }
      Object.assign(d.style, { position: 'fixed', left: `${x + 12}px`, top: `${y + 12}px`, width: `${w - 24}px`, height: `${h - 24}px`, opacity: '0', pointerEvents: 'none', zIndex: '-1' })
    },
    { largeur, haut, gauche },
  )
  await p.waitForTimeout(300)
}

export function scenes(o) {
  const { pause, reveiller, pageFond } = o
  /** Projection sans la visite de 5 bulles (marquée vue, comme les suites Playwright de la projection). */
  async function projeter(p, base, chemin) {
    await p.context().addInitScript(`try { localStorage.setItem('projection:visite', '1') } catch {}`)
    await o.projeter(p, base, chemin)
  }

  /* ------------------------------------------------------------------ traceur 3D : outils communs */
  async function espace(p, base, chemin = CH3D) {
    await projeter(p, base, chemin)
    await pageFond(p, /^Espace \(3D\)/)
    await o.panneau3d(p)
  }
  async function onglet3d(p, nom) {
    await o.panneau3d(p)
    await p.locator('.espace-onglet', { hasText: nom }).click()
    await pause(p, 250)
  }
  async function placer3d(p, s) {
    await o.panneau3d(p)
    await p.locator('.espace-champ').first().fill(s)
    await p.locator('.espace-saisie').first().getByRole('button', { name: 'Placer' }).click()
    await pause(p, 350)
  }

  /* ------------------------------------------------------------------ projection : outils communs */
  const CH2 = '/4e/fonction-second-degre/projeter?etapes=etudier&inclure=essentiel,figures,exemples,teste,ateliers,entrainement,videos'
  /** Va à la diapo n (compteur « n / N »), au début de ses étapes de révélation. */
  async function diapo(p, n) {
    await p.keyboard.press('Home')
    await pause(p, 300)
    for (let i = 0; i < 80; i++) {
      const c = (await p.locator('.projection-compteur').first().textContent()) ?? ''
      if (c.trim().startsWith(`${n} /`)) break
      await p.keyboard.press('ArrowRight')
      await pause(p, 120)
    }
    await pause(p, 700)
  }
  /** Trait à main levée (px CSS de la fenêtre). */
  async function trait(p, points) {
    await p.mouse.move(points[0][0], points[0][1])
    await p.mouse.down()
    for (const [x, y] of points.slice(1)) await p.mouse.move(x, y, { steps: 4 })
    await p.mouse.up()
    await pause(p, 150)
  }
  /** Laisse la barre du bas se cacher (3 s sans mouvement). */
  const sansBarre = (p) => pause(p, 3600)

  /* ------------------------------------------------------------------ exercices, évaluations : outils communs */
  const EXO = '/exercice?matiere=6e-6h~fonctions-logarithmes:proprietes,equations'
  const EVAL = '/evaluation?matiere=6e-6h~fonctions-logarithmes:proprietes,equations&classe=6e%20B'
  /** Génère les documents du panneau (feuille ou évaluation). */
  async function generer(p) {
    await p.locator('.conc-generer').first().click()
    await p.waitForSelector('.admin-eval-documents li', { timeout: 120000 })
    await pause(p, 1200)
  }
  /** Ouvre un document généré (onglet blob) et recopie son contenu dans la page capturée. */
  async function ouvrirDocument(p, libelle) {
    const li = p.locator('.admin-eval-documents li', { hasText: libelle }).first()
    const [q] = await Promise.all([p.waitForEvent('popup'), li.getByRole('button', { name: 'Ouvrir' }).click()])
    await q.waitForLoadState('load')
    await pause(q, 1500)
    const html = await q.content()
    await q.close()
    await p.setContent(html, { waitUntil: 'load' })
    await p.evaluate(() => document.fonts.ready)
    await pause(p, 1200)
  }
  /** Déplie un point du catalogue du panneau. */
  async function deplierPoint(p, titre) {
    await p.getByRole('button', { name: titre }).first().click()
    await pause(p, 1500)
  }
  const puce = (p, nom) => p.locator('.espace-puces').getByRole('button', { name: nom, exact: true })
  const vue3d = async (p, nom) => {
    await p.locator('.espace-vue', { hasText: nom }).first().click()
    await pause(p, 400)
  }

  return [

    /* ================================================================ projeter */
    {
      id: 'pa-lanceur',
      qui: 'prof',
      vue: [1280, 900],
      url: '/4e/fonction-second-degre#projeter',
      attendre: 'button.lanceur-lancer',
      preparer: async (p) => {
        await p.locator('.lanceur-projection').getByText('Tous', { exact: true }).first().click()
        await pause(p, 500)
        await cadrer(p, '.lanceur-projection fieldset:has(.lanceur-etape)', { largeur: 780, haut: 28 })
      },
      cadre: '#pa-cadre',
      reperes: { points: '.lanceur-projection fieldset:has(.lanceur-etape)' },
    },
    {
      id: 'pa-diapo',
      qui: 'prof',
      vue: [1280, 720],
      url: null,
      preparer: async (p, base) => {
        await projeter(p, base, CH2)
        await diapo(p, 5)
        for (let i = 0; i < 2; i++) {
          await p.keyboard.press('ArrowRight')
          await pause(p, 500)
        }
        await sansBarre(p)
      },
      reperes: {},
    },
    {
      id: 'pa-deux-ecrans',
      qui: 'prof',
      vue: [1280, 720],
      url: null,
      preparer: async (p, base) => {
        await p.context().addInitScript(`try { localStorage.setItem('projection:visite', '1') } catch {}`)
        await p.goto(base + CH2 + '&role=prof')
        await p.waitForSelector('.diapo', { timeout: 60000 })
        await pause(p, 1500)
        const [q] = await Promise.all([p.waitForEvent('popup'), p.getByRole('button', { name: 'Ouvrir la fenêtre des diapos' }).click()])
        await q.setViewportSize({ width: 1280, height: 720 })
        await q.waitForSelector('.diapo', { timeout: 60000 })
        await pause(q, 1200)
        await q.getByRole('button', { name: 'Continuer sans' }).click().catch(() => {})
        await pause(q, 600)
        await p.bringToFront()
        for (let i = 0; i < 5; i++) {
          await p.keyboard.press('ArrowRight')
          await pause(p, 400)
        }
        await pause(p, 1500)
        await q.mouse.move(5, 5)
        await pause(q, 3600)
        const classe = (await q.screenshot()).toString('base64')
        const prof = (await p.screenshot()).toString('base64')
        await q.close()
        await p.setContent(`<!doctype html><html><body style="margin:0;width:1280px;height:720px;background:#dfe5eb;font:600 15px/1.2 system-ui,sans-serif;color:#1b2733;position:relative;overflow:hidden">
          <figure style="position:absolute;left:28px;top:26px;margin:0;width:600px">
            <figcaption style="margin:0 0 8px 4px">Écran de la classe (projecteur)</figcaption>
            <img src="data:image/png;base64,${classe}" style="display:block;width:600px;height:338px;border-radius:8px;box-shadow:0 10px 30px rgba(20,30,40,.28)">
          </figure>
          <figure style="position:absolute;right:28px;bottom:24px;margin:0;width:760px">
            <figcaption style="margin:0 0 8px 4px;text-align:right">Votre écran (vue du professeur)</figcaption>
            <img src="data:image/png;base64,${prof}" style="display:block;width:760px;height:428px;border-radius:8px;box-shadow:0 14px 36px rgba(20,30,40,.34)">
          </figure></body></html>`)
        await pause(p, 600)
      },
      reperes: {},
    },
    {
      id: 'pa-stylo',
      qualite: 0.6,
      qui: 'prof',
      vue: [1280, 720],
      url: null,
      preparer: async (p, base) => {
        await projeter(p, base, CH2)
        await diapo(p, 2)
        await reveiller(p)
        await p.keyboard.press('h')
        await pause(p, 200)
        await trait(p, [[728, 262], [960, 264], [1200, 262]])
        await reveiller(p)
        await p.locator('.projection-pastille').first().click()
        await pause(p, 300)
        await p.getByRole('button', { name: 'Stylo rouge' }).click()
        await pause(p, 200)
        await trait(p, [[500, 238], [560, 236], [590, 262], [560, 288], [490, 290], [425, 280], [420, 250], [470, 236], [510, 238]])
        await trait(p, [[1000, 470], [1050, 474], [1100, 470]])
        await reveiller(p)
        await p.locator('.projection-pastille').first().click()
        await pause(p, 500)
      },
      reperes: { pastille: '.projection-pastille', colonne: '.projection-colonne' },
    },
    {
      id: 'pa-texte',
      qui: 'prof',
      vue: [1280, 720],
      url: null,
      preparer: async (p, base) => {
        await projeter(p, base, CH2)
        await diapo(p, 9)
        await reveiller(p)
        await p.keyboard.press('t')
        await pause(p, 500)
        await p.locator('.posee-champ').fill('Sommet : $x_S = \\frac{-b}{2a} = 2$')
        await pause(p, 300)
        await p.locator('.posee-poser').click()
        await pause(p, 500)
        await p.keyboard.press('s')
        await pause(p, 200)
        const forme = async (nom, pts) => {
          await reveiller(p)
          await p.locator('.projection-pastille').first().click()
          await pause(p, 300)
          const b = p.getByRole('button', { name: nom, exact: true })
          if ((await b.count()) === 0) await p.getByRole('button', { name: 'Formes' }).click()
          await pause(p, 200)
          await p.getByRole('button', { name: nom, exact: true }).click()
          await pause(p, 200)
          await trait(p, pts)
        }
        await forme('Flèche', [[880, 95], [780, 300], [690, 470]])
        await forme('Ellipse', [[585, 455], [660, 500], [745, 540]])
        await p.keyboard.press('s')
        await pause(p, 300)
        await sansBarre(p)
      },
      reperes: {},
    },
    {
      id: 'pa-instruments',
      qui: 'prof',
      vue: [1280, 720],
      url: null,
      preparer: async (p, base) => {
        await projeter(p, base, CH2)
        await pageFond(p, /^Quadrillé/)
        await p.keyboard.press('q')
        await pause(p, 400)
        await trait(p, [[400, 467], [600, 467], [840, 467]])
        await p.keyboard.press('c')
        await pause(p, 200)
        await trait(p, [[220, 240], [300, 240], [340, 240]])
        const pts = []
        for (let a = 0; a <= 240; a += 10) pts.push([220 + 120 * Math.cos((a * Math.PI) / 180), 240 - 120 * Math.sin((a * Math.PI) / 180)])
        await trait(p, pts)
        await p.keyboard.press('c')
        await p.keyboard.press('k')
        await pause(p, 500)
        const champ = p.locator('.projection-calc input').first()
        await champ.fill('2/3+1/6')
        await champ.press('Enter')
        await pause(p, 400)
        await p.getByRole('button', { name: /Épingler le résultat/ }).click().catch(() => {})
        await pause(p, 400)
        await reveiller(p)
      },
      reperes: { equerre: '.projection-equerre', calculatrice: '.projection-calc' },
    },
    {
      id: 'pa-blanc',
      qui: 'prof',
      vue: [1280, 720],
      url: null,
      preparer: async (p, base) => {
        await projeter(p, base, CH2)
        await pageFond(p, /^Quadrillé/)
        await p.keyboard.press('s')
        await trait(p, [[300, 300], [500, 300], [500, 460], [300, 300]])
        await p.keyboard.press('s')
        await pageFond(p, /^Papier pointé/, true)
        await p.keyboard.press('s')
        await trait(p, [[400, 200], [640, 200], [760, 400], [520, 400], [400, 200]])
        await p.keyboard.press('s')
        await pageFond(p, /^Repère vierge/, true)
        await reveiller(p)
        await p.getByRole('button', { name: 'Page blanche précédente' }).first().click()
        await pause(p, 600)
        await reveiller(p)
        await p.locator('.blanc-fond').first().click()
        await pause(p, 600)
      },
      reperes: { fond: '.blanc-fond' },
    },
    {
      id: 'pa-copier',
      qui: 'prof',
      vue: [1280, 720],
      url: null,
      preparer: async (p, base) => {
        await projeter(p, base, CH2)
        await diapo(p, 4)
        await reveiller(p)
        await p.keyboard.press('x')
        await pause(p, 500)
        await trait(p, [[640, 150], [900, 350], [1200, 560]])
        await pause(p, 400)
        await p.getByRole('button', { name: /Coller sur une page blanche/ }).click()
        await pause(p, 1500)
        await p.keyboard.press('s')
        await trait(p, [[200, 560], [400, 600], [600, 560]])
        await p.keyboard.press('s')
        await reveiller(p)
      },
      reperes: {},
    },
    {
      id: 'pa-minuteur',
      qui: 'prof',
      vue: [1280, 720],
      url: null,
      preparer: async (p, base) => {
        await projeter(p, base, CH2)
        await reveiller(p)
        await p.locator('button[title="Minuteur"]').click()
        await pause(p, 300)
        await p.getByRole('button', { name: '5 min', exact: true }).click()
        await pause(p, 2500)
        await reveiller(p)
        await p.locator('button[title="Minuteur"]').click()
        await pause(p, 500)
      },
      reperes: {},
    },
    {
      id: 'pa-planche',
      qualite: 0.52,
      qui: 'prof',
      vue: [1280, 720],
      url: null,
      preparer: async (p, base) => {
        await projeter(p, base, CH2)
        await reveiller(p)
        await p.keyboard.press('?')
        await pause(p, 800)
      },
      reperes: {},
    },
    {
      id: 'pa-planche-annuler',
      qui: 'prof',
      vue: [1280, 720],
      dsf: 2,
      url: null,
      preparer: async (p, base) => {
        await projeter(p, base, CH2)
        await reveiller(p)
        await p.keyboard.press('?')
        await pause(p, 800)
      },
      cadre: [300, 270, 640, 360],
      reperes: {},
    },
    {
      id: 'pa-atelier',
      qui: 'prof',
      vue: [1280, 720],
      url: null,
      preparer: async (p, base) => {
        await projeter(p, base, CH2)
        await diapo(p, 12)
        await pause(p, 2500)
        await sansBarre(p)
      },
      reperes: {},
    },
    {
      id: 'pa-exercice',
      qui: 'prof',
      vue: [1280, 720],
      url: null,
      preparer: async (p, base) => {
        await projeter(p, base, CH2)
        // Première diapo « S'entraîner » qui a « Projeter un exercice » (son rang change avec le contenu du chapitre).
        await p.keyboard.press('Home')
        await pause(p, 300)
        const bouton = p.getByRole('button', { name: /Projeter un exercice/ }).first()
        for (let i = 0; i < 80 && !(await bouton.isVisible().catch(() => false)); i++) {
          await p.keyboard.press('ArrowRight')
          await pause(p, 150)
        }
        await bouton.click()
        await pause(p, 4000)
        await sansBarre(p)
      },
      reperes: {},
    },
    {
      id: 'pa-participation',
      qui: 'prof',
      vue: [1280, 720],
      url: null,
      preparer: async (p, base) => {
        await projeter(p, base, CH2)
        await reveiller(p)
        await p.locator('button[aria-label="Points de participation"]').click()
        await pause(p, 800)
        const liste = p.locator('textarea').first()
        await liste.fill(['Amélie', 'Bastien', 'Chloé', 'Dylan', 'Emma', 'Farah', 'Gabriel', 'Hugo', 'Inès', 'Jules', 'Léa', 'Mehdi'].join('\n'))
        await liste.blur()
        await pause(p, 500)
        await p.getByText('Individuel, podium').click()
        await pause(p, 300)
        await p.getByRole('button', { name: 'Commencer' }).click()
        await pause(p, 1000)
        await reveiller(p)
        await p.locator('button[aria-label="Points de participation"]').click()
        await pause(p, 800)
        for (const [nom, n] of [['Chloé', 4], ['Hugo', 3], ['Inès', 3], ['Amélie', 2], ['Mehdi', 1], ['Jules', 1]]) {
          for (let i = 0; i < n; i++) {
            await p.getByRole('button', { name: `+1 bonne réponse : ${nom}` }).click()
            await pause(p, 150)
          }
        }
        await pause(p, 500)
        await p.getByRole('button', { name: 'Replier le panneau des points' }).click().catch(() => {})
        await pause(p, 1500)
        await reveiller(p)
      },
      dsf: 2,
      cadre: [640, 24, 640, 360],
      reperes: {},
    },
    {
      id: 'pa-video',
      qui: 'prof',
      vue: [1280, 720],
      url: null,
      preparer: async (p, base) => {
        await projeter(p, base, CH2)
        await reveiller(p)
        await p.locator('button[aria-label="Enregistrer la projection en vidéo"]').click()
        await pause(p, 1500)
      },
      reperes: {},
    },
    {
      id: 'pa-telecharger',
      qui: 'prof',
      vue: [1280, 720],
      url: null,
      preparer: async (p, base) => {
        await projeter(p, base, CH2 + '&classe=' + C4C)
        await diapo(p, 4)
        await reveiller(p)
        await p.keyboard.press('s')
        await trait(p, [[700, 200], [900, 260], [1100, 200]])
        await trait(p, [[120, 560], [300, 570], [480, 560]])
        await p.keyboard.press('s')
        await pause(p, 800)
        await reveiller(p)
        await p.locator('button[aria-label="Télécharger le PowerPoint ou le PDF annoté"]').click()
        await pause(p, 1500)
      },
      reperes: {},
    },
    {
      id: 'pa-classes',
      qui: 'prof',
      vue: [1280, 900],
      url: null,
      preparer: async (p, base) => {
        await projeter(p, base, CH2 + '&classe=' + C4C)
        await diapo(p, 4)
        await reveiller(p)
        await p.keyboard.press('s')
        await trait(p, [[700, 200], [900, 260], [1100, 200]])
        await p.keyboard.press('s')
        await pause(p, 2500)
        await p.goto(base + '/4e/fonction-second-degre#projeter')
        await p.waitForSelector('button.lanceur-lancer', { timeout: 60000 })
        await pause(p, 1500)
        await p.locator('.lanceur-classe select').selectOption({ label: '4e C' }).catch(() => {})
        await pause(p, 1500)
        await cadrer(p, '.lanceur-classe', { largeur: 760, haut: 18 })
      },
      cadre: '#pa-cadre',
      reperes: {},
    },
    {
      id: 'pa-quitter',
      qui: 'prof',
      vue: [1280, 720],
      url: null,
      preparer: async (p, base) => {
        await p.clock.setFixedTime(new Date('2026-11-27T11:15:00+01:00'))
        await projeter(p, base, CH2 + '&classe=' + C4C)
        await diapo(p, 6)
        await reveiller(p)
        await p.keyboard.press('s')
        await trait(p, [[700, 200], [900, 260], [1100, 200]])
        await p.keyboard.press('s')
        await pause(p, 1200)
        await reveiller(p)
        await p.locator('button[aria-label="Quitter la projection"]').click()
        await pause(p, 1800)
      },
      reperes: {},
    },
    {
      id: 'pa-publier',
      qui: 'prof',
      vue: [1280, 720],
      url: null,
      preparer: async (p, base) => {
        await p.clock.setFixedTime(new Date('2026-11-27T11:15:00+01:00'))
        await projeter(p, base, CH2 + '&classe=' + C4C)
        await diapo(p, 6)
        await reveiller(p)
        await p.keyboard.press('s')
        await trait(p, [[700, 200], [900, 260], [1100, 200]])
        await p.keyboard.press('s')
        await pause(p, 1200)
        await reveiller(p)
        await p.locator('button[aria-label="Quitter la projection"]').click()
        await pause(p, 1800)
        await p.locator('.projection-publier').first().scrollIntoViewIfNeeded()
        await pause(p, 600)
      },
      reperes: {},
    },
    {
      // « Choisir les pages à partager » (13/12/2026) : deux diapos annotées, une feuille ajoutée écrite, puis le panneau
      // ouvert depuis la palette « Télécharger », une diapo sans annotation décochée.
      id: 'pa-choix-pages',
      qui: 'prof',
      vue: [1280, 720],
      url: null,
      preparer: async (p, base) => {
        await projeter(p, base, CH2 + '&classe=' + C4C)
        await diapo(p, 2)
        await reveiller(p)
        await p.keyboard.press('s')
        await trait(p, [[300, 330], [520, 380], [760, 330]])
        await p.keyboard.press('s')
        await pageFond(p, /^Quadrillé/)
        await p.keyboard.press('s')
        await trait(p, [[300, 300], [500, 300], [500, 460], [300, 300]])
        await p.keyboard.press('s')
        await p.keyboard.press('b')
        await diapo(p, 4)
        await reveiller(p)
        await p.keyboard.press('s')
        await trait(p, [[700, 200], [900, 260], [1100, 200]])
        await p.keyboard.press('s')
        await pause(p, 800)
        await reveiller(p)
        await p.locator('button[aria-label="Télécharger le PowerPoint ou le PDF annoté"]').click()
        await pause(p, 500)
        await p.locator('.projection-palette--export .choix-pages-bouton').click()
        await p.waitForSelector('.cp-vignette-page .lecture-page', { timeout: 30000 })
        await p.locator('.cp-page[data-genre="diapo"] input').first().uncheck()
        await p.mouse.move(1270, 10)
        await pause(p, 2000)
      },
      reperes: { panneau: '.cp-panneau', raccourcis: '.cp-raccourcis', point: '.cp-tout-point', valider: '.cp-bouton-plein' },
    },
    /* ================================================================ exercices */
    {
      id: 'pa-generateur',
      qui: 'prof',
      vue: [1280, 720],
      url: '/entrainement/4e/gen30?depuis=point',
      attendre: '.entrainement main',
      preparer: async (p) => {
        const champs = p.locator('.tf-table input')
        await champs.nth(0).fill('12')
        await champs.nth(1).fill('5')
        await p.locator('[data-barre="principal"]:visible').first().click()
        await pause(p, 800)
        await p.locator('button:visible', { hasText: /^\s*Aide\s*$/ }).first().click()
        await pause(p, 800)
      },
      reperes: {},
    },
    {
      id: 'pa-feuille-qr',
      qui: 'prof',
      vue: [1280, 900],
      url: EXO,
      attendre: '.conc-generer',
      preparer: async (p) => {
        await pause(p, 1500)
        await generer(p)
        await ouvrirDocument(p, 'Feuille d')
        await cadrer(p, 'section.ex', { largeur: 780, haut: 14 })
      },
      cadre: '#pa-cadre',
      reperes: {},
    },
    {
      id: 'pa-feuille-corrige',
      qui: 'prof',
      vue: [1280, 900],
      url: EXO,
      attendre: '.conc-generer',
      preparer: async (p) => {
        await pause(p, 1500)
        await generer(p)
        await ouvrirDocument(p, 'Feuille d')
        await cadrer(p, 'section.corr', { largeur: 780, haut: 90 })
      },
      cadre: '#pa-cadre',
      reperes: {},
    },
    {
      id: 'pa-feuille-niveaux',
      qualite: 0.6,
      qui: 'prof',
      vue: [1280, 900],
      url: EXO,
      attendre: '.conc-generer',
      preparer: async (p) => {
        await pause(p, 1500)
        await deplierPoint(p, /Calculer avec les logarithmes/)
        await pause(p, 2500)
        await cadrer(p, '#section-fonctions-logarithmes--calculer-logarithmes', { largeur: 1110, haut: 70, gauche: 96 })
      },
      cadre: '#pa-cadre',
      reperes: {},
    },
    {
      // « Voir des exemples » (20/12/2026) : panneau latéral ouvert sur la boîte à moustaches (gen36).
      id: 'pa-exemples',
      qualite: 0.6,
      qui: 'prof',
      vue: [1280, 720],
      url: '/4e/statistique-descriptive/exercices',
      attendre: '.conc-section-tete',
      preparer: async (p) => {
        await pause(p, 1500)
        await deplierPoint(p, /La boîte à moustaches/)
        await p.locator('.conc-gen', { hasText: 'gen36' }).first().locator('.conc-exemples-bouton').click()
        await p.waitForFunction(() => [...document.querySelectorAll('.exv-papier')].filter((h) => h.shadowRoot?.textContent?.trim()).length >= 2, null, { timeout: 30000 })
        await pause(p, 1500)
      },
      reperes: {},
    },
    {
      id: 'pa-feuille-amenagee',
      qui: 'prof',
      vue: [1280, 900],
      url: EXO,
      attendre: '.conc-generer',
      preparer: async (p) => {
        await pause(p, 1500)
        await p.locator('button[aria-controls="conc-options"]').first().click()
        await p.locator('#eval-amenagee').check()
        await generer(p)
        await ouvrirDocument(p, 'Version aménagée')
        await cadrer(p, 'body > *', { largeur: 900, haut: 0 })
      },
      cadre: '#pa-cadre',
      reperes: {},
    },

    /* ================================================================ évaluations */
    {
      id: 'pa-ev-catalogue',
      qui: 'prof',
      vue: [1280, 900],
      url: EVAL,
      attendre: '.conc-generer',
      preparer: async (p) => {
        await pause(p, 1500)
        await p.getByPlaceholder(/Notion ou générateur/).first().fill('équation')
        await pause(p, 800)
        await cadrer(p, 'input[placeholder^="Notion ou générateur"]', { largeur: 960, haut: 36, gauche: 96 })
      },
      cadre: '#pa-cadre',
      reperes: {},
    },
    {
      id: 'pa-ev-points',
      qui: 'prof',
      vue: [1280, 900],
      dsf: 2,
      url: EVAL,
      attendre: '.conc-generer',
      preparer: async (p) => {
        await pause(p, 1500)
        await p.locator('button[aria-label="Augmenter — séries"]').first().click()
        await pause(p, 400)
        await deplierPoint(p, /Calculer avec les logarithmes/)
        await p.locator('.conc-different').first().scrollIntoViewIfNeeded()
        await p.evaluate(() => window.scrollBy(0, -300))
        await pause(p, 600)
        await p.locator('.conc-panier fieldset:has(legend:has-text("Total par compétence"))').first().scrollIntoViewIfNeeded()
        await pause(p, 400)
      },
      cadre: [790, 320, 480, 270],
      reperes: {},
    },
    {
      id: 'pa-ev-series',
      qui: 'prof',
      vue: [1280, 900],
      url: EVAL,
      attendre: '.conc-generer',
      preparer: async (p) => {
        await pause(p, 1500)
        await p.locator('button[aria-label="Augmenter — séries"]').first().click()
        await pause(p, 400)
        await deplierPoint(p, /Calculer avec les logarithmes/)
        await p.getByRole('button', { name: /^Produit \+ Quotient \+ Racine\b/ }).first().click().catch(() => {})
        await pause(p, 600)
        await p.getByText('Différent pour chaque série').first().click()
        await pause(p, 1200)
        await cadrer(p, '.conc-different', { largeur: 900, haut: 330, gauche: 96 })
      },
      cadre: '#pa-cadre',
      reperes: {},
    },
    {
      id: 'pa-ev-amenagee',
      qui: 'prof',
      vue: [1280, 900],
      url: EVAL,
      attendre: '.conc-generer',
      preparer: async (p) => {
        await pause(p, 1500)
        await p.locator('button[aria-controls="conc-options"]').first().click()
        await p.locator('#eval-amenagee').check()
        await generer(p)
        await ouvrirDocument(p, 'version aménagée')
        await cadrer(p, 'body > *', { largeur: 900, haut: 0 })
      },
      cadre: '#pa-cadre',
      reperes: {},
    },
    {
      id: 'pa-ev-grille',
      qui: 'prof',
      vue: [1280, 900],
      url: EVAL,
      attendre: '.conc-generer',
      preparer: async (p) => {
        await pause(p, 1500)
        await generer(p)
        await ouvrirDocument(p, 'grille de correction')
        await cadrer(p, 'body > *', { largeur: 900, haut: 0 })
      },
      cadre: '#pa-cadre',
      reperes: {},
    },
    {
      id: 'pa-ev-documents',
      qui: 'prof',
      vue: [1280, 900],
      url: EVAL,
      attendre: '.conc-generer',
      preparer: async (p) => {
        await pause(p, 1500)
        await p.locator('button[aria-label="Augmenter — séries"]').first().click()
        await p.locator('button[aria-controls="conc-options"]').first().click()
        await p.locator('#eval-amenagee').check()
        await generer(p)
        await cadrer(p, '.admin-eval-documents', { largeur: 960, haut: 20, gauche: 96 })
      },
      cadre: '#pa-cadre',
      reperes: {},
    },
    {
      id: 'pa-ev-options',
      qui: 'prof',
      vue: [1280, 900],
      url: EVAL,
      attendre: '.conc-generer',
      preparer: async (p) => {
        await pause(p, 1500)
        await p.locator('button[aria-controls="conc-options"]').first().click()
        await p.locator('#eval-amenagee').check()
        await p.getByLabel(/Joindre le formulaire du chapitre/).check().catch(() => {})
        await pause(p, 400)
        await p.locator('#conc-options').scrollIntoViewIfNeeded()
        await pause(p, 300)
        await cadrer(p, '#conc-options', { largeur: 600, haut: 12 })
      },
      dsf: 2,
      cadre: '#pa-cadre',
      reperes: {},
    },
    {
      id: 'pa-ev-connaitre',
      qui: 'prof',
      vue: [1280, 900],
      url: EVAL,
      attendre: '.conc-generer',
      preparer: async (p) => {
        await pause(p, 1500)
        await deplierPoint(p, /Calculer avec les logarithmes/)
        await cadrer(p, '#section-fonctions-logarithmes--calculer-logarithmes', { largeur: 900, haut: 70, gauche: 96 })
      },
      cadre: '#pa-cadre',
      reperes: {},
    },
    {
      id: 'pa-ev-document',
      qui: 'prof',
      vue: [1280, 900],
      url: null,
      preparer: async (p, base) => {
        await p.clock.setFixedTime(new Date(o.MAINTENANT))
        await o.enregistrerEvaluation(p, base)
        await p.goto(base + '/evaluation')
        await p.waitForSelector('.conc-generer', { timeout: 60000 })
        await pause(p, 2500)
        await cadrer(p, '.conc-document', { largeur: 1100, haut: 16, gauche: 96 })
      },
      cadre: '#pa-cadre',
      reperes: {},
    },
    {
      id: 'pa-ev-versions',
      qui: 'prof',
      vue: [1280, 900],
      url: null,
      preparer: async (p, base) => {
        await p.clock.setFixedTime(new Date(o.MAINTENANT))
        await o.enregistrerEvaluation(p, base)
        await p.locator('#eval-titre').fill('Interro — logarithmes (série B corrigée)')
        await p.locator('.conc-actions-secondaires button', { hasText: /Enregistrer/ }).first().click()
        await pause(p, 2500)
        await p.goto(base + '/coffre')
        await p.waitForSelector('.coffre-fiche', { timeout: 30000 })
        await pause(p, 1500)
        await cadrer(p, '.coffre-versions', { largeur: 760, haut: 16 })
      },
      cadre: '#pa-cadre',
      reperes: {},
    },
    {
      id: 'pa-ev-periode',
      qui: 'prof',
      vue: [1280, 900],
      url: `/evaluation?matiere=6e-6h~fonctions-logarithmes:proprietes,equations&classe=6e%20B&cid=${o.C6B}`,
      attendre: '.conc-generer',
      preparer: async (p) => {
        await pause(p, 2000)
        await p.locator('#eval-date').fill('2026-12-16')
        await p.locator('#eval-date').blur()
        await p.mouse.click(5, 300)
        await pause(p, 2500)
        await cadrer(p, '.eval-agenda-avertissements', { largeur: 1100, haut: 260, gauche: 96 })
      },
      cadre: '#pa-cadre',
      reperes: {},
    },

    {
      id: 'pa-remediation',
      qui: 'prof',
      vue: [1280, 900],
      url: null,
      preparer: async (p, base) => {
        await p.clock.setFixedTime(new Date(o.MAINTENANT))
        await o.enregistrerEvaluation(p, base)
        await p.goto(base + '/evaluation#remediation')
        await p.waitForSelector('#remediation', { timeout: 60000 })
        await pause(p, 2000)
        await p.evaluate(() => (document.querySelector('#remediation').open = true))
        await p.locator('#remediation button', { hasText: 'Feuille de remédiation' }).first().click()
        await pause(p, 600)
        const cases = p.locator('.admin-eval-remediation input[type="checkbox"]')
        for (const k of [0, 2]) await cases.nth(k).check().catch(() => {})
        await cadrer(p, '.admin-eval-remediation', { largeur: 1100, haut: 104, gauche: 110 })
      },
      cadre: '#pa-cadre',
      reperes: {},
    },
    {
      id: 'pa-examen',
      qui: 'prof',
      vue: [1280, 900],
      url: '/evaluation',
      attendre: '.conc-generer',
      preparer: async (p) => {
        await pause(p, 1200)
        await p.locator('.admin-eval-segment', { hasText: 'Examen' }).first().click()
        await pause(p, 1000)
        await cadrer(p, '.admin-eval-segment:has-text("Examen")', { largeur: 1160, haut: 70, gauche: 100 })
      },
      cadre: '#pa-cadre',
      reperes: {},
    },
    /* ================================================================ imprimer */
    {
      id: 'pa-imp-menu',
      qui: 'prof',
      vue: [1280, 900],
      url: '/4e/fonction-second-degre',
      attendre: '.parcours',
      preparer: async (p) => {
        await pause(p, 1500)
        const b = p.locator('button.lecture-outil[title="Imprimer"]:visible').first()
        await b.scrollIntoViewIfNeeded()
        await b.click()
        await pause(p, 600)
        await cadrer(p, '.lecture-menu-impression', { largeur: 560, haut: 40 })
      },
      dsf: 2,
      cadre: '#pa-cadre',
      reperes: {},
    },
    {
      id: 'pa-imp-quoi',
      qui: 'prof',
      vue: [1280, 900],
      url: '/4e/fonction-second-degre/imprimer',
      attendre: '.imp-carte',
      preparer: async (p) => {
        await p.locator('.imp-quoi-choix', { hasText: 'Des points choisis' }).click()
        await pause(p, 1200)
        await cadrer(p, '.imp-carte:has(h2:has-text("Quoi imprimer"))', { largeur: 900, haut: 20 })
      },
      cadre: '#pa-cadre',
      reperes: {},
    },
    {
      id: 'pa-imp-dans',
      qui: 'prof',
      vue: [1280, 900],
      url: '/4e/fonction-second-degre/imprimer',
      attendre: '.imp-carte',
      preparer: async (p) => {
        const carte = p.locator('.imp-carte:has(h2:has-text("Dans chaque point"))')
        await carte.getByRole('radio', { name: 'Sans' }).first().click().catch(async () => carte.getByText('Sans', { exact: true }).first().click())
        await pause(p, 300)
        await carte.locator('.imp-switch').nth(3).click().catch(() => {})
        await pause(p, 1000)
        await cadrer(p, '.imp-carte:has(h2:has-text("Dans chaque point"))', { largeur: 900, haut: 20 })
      },
      cadre: '#pa-cadre',
      reperes: {},
    },
    {
      id: 'pa-imp-completer',
      qui: 'prof',
      vue: [1280, 900],
      url: '/4e/fonction-second-degre/imprimer',
      attendre: '.imp-carte',
      preparer: async (p) => {
        await p.locator('.imp-carte:has(h2:has-text("Chapitre à compléter")) .imp-switch').first().click()
        await pause(p, 1200)
        await cadrer(p, '.imp-carte:has(h2:has-text("Chapitre à compléter"))', { largeur: 900, haut: 20 })
      },
      cadre: '#pa-cadre',
      reperes: {},
    },
    {
      id: 'pa-imp-mise',
      qui: 'prof',
      vue: [1280, 900],
      url: '/4e/fonction-second-degre/imprimer',
      attendre: '.imp-carte',
      preparer: async (p) => {
        await pause(p, 800)
        await cadrer(p, '.imp-carte:has(h2:has-text("Mise en page"))', { largeur: 900, haut: 20 })
      },
      cadre: '#pa-cadre',
      reperes: {},
    },
    {
      id: 'pa-imp-fichier',
      qui: 'prof',
      vue: [1280, 900],
      url: '/4e/fonction-second-degre/imprimer',
      attendre: '.imp-carte',
      preparer: async (p) => {
        await p.locator('.imp-carte:has(h2:has-text("Chapitre à compléter")) .imp-switch').first().click()
        await pause(p, 2500)
        await p.evaluate(() => window.scrollTo(0, 0))
        await pause(p, 600)
        await cadrer(p, '.imp-apercu .imp-bouton-plein', { largeur: 560, haut: 96 })
      },
      dsf: 2,
      cadre: '#pa-cadre',
      reperes: {},
    },

    /* ================================================================ traceur 3D */
    {
      id: 'pa-3d-objets',
      qui: 'prof',
      vue: [1280, 720],
      url: null,
      preparer: async (p, base) => {
        await espace(p, base, CH6)
        for (const s of ['A(2 ; 0 ; 1)', 'B(0 ; 3 ; 2)', 'vecteur AB', 'π : x + y + z = 3', 'd : (x ; y ; z) = (0 ; 0 ; 0) + k(1 ; 1 ; 2)']) await placer3d(p, s)
        await onglet3d(p, 'Objets')
        await reveiller(p)
      },
      reperes: { panneau: '.projection-palette--espace' },
    },
    {
      id: 'pa-3d-solides',
      qui: 'prof',
      vue: [1280, 720],
      url: null,
      preparer: async (p, base) => {
        await espace(p, base)
        await onglet3d(p, 'Solides')
        await puce(p, 'pyramide').click()
        await pause(p, 500)
        await reveiller(p)
      },
      reperes: { panneau: '.projection-palette--espace' },
    },
    {
      id: 'pa-3d-positions',
      qui: 'prof',
      vue: [1280, 720],
      url: null,
      preparer: async (p, base) => {
        await espace(p, base, CH6)
        for (const s of ['π1 : x + y + z = 3', 'π2 : −x + y + z = 1', 'π3 : 2x + 2y + 2z = 1']) await placer3d(p, s)
        await onglet3d(p, 'Positions')
        await reveiller(p)
      },
      reperes: { panneau: '.projection-palette--espace' },
    },
    {
      id: 'pa-3d-vues',
      qui: 'prof',
      vue: [1280, 720],
      url: null,
      preparer: async (p, base) => {
        await espace(p, base)
        await onglet3d(p, 'Solides')
        await puce(p, 'pyramide').click()
        await pause(p, 300)
        await p.locator('.fenetre-reduire').first().click()
        await pause(p, 600)
        await vue3d(p, 'les quatre')
        await reveiller(p)
      },
      reperes: { vues: '.espace-vues' },
    },
    {
      id: 'pa-3d-patron',
      qui: 'prof',
      vue: [1280, 720],
      url: null,
      preparer: async (p, base) => {
        await espace(p, base)
        await onglet3d(p, 'Solides')
        await puce(p, 'cube').click()
        await pause(p, 300)
        await p.getByRole('checkbox', { name: /^Patron/ }).check()
        await pause(p, 300)
        const c = p.locator('.espace-regle--patron input[type="range"]').first()
        await c.evaluate((el) => {
          const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set
          set.call(el, '60')
          el.dispatchEvent(new Event('input', { bubbles: true }))
        })
        await pause(p, 300)
        await vue3d(p, 'libre')
        await p.locator('.fenetre-reduire').first().click()
        await pause(p, 700)
        await reveiller(p)
      },
      reperes: { panneau: '.projection-palette--espace' },
    },
    {
      id: 'pa-3d-surface',
      qui: 'prof',
      vue: [1280, 720],
      url: null,
      preparer: async (p, base) => {
        await espace(p, base, CH6)
        await placer3d(p, 'z = x² − y²')
        await pause(p, 400)
        await p.locator('.espace-segment', { hasText: 'x = k' }).first().click()
        await pause(p, 500)
        await reveiller(p)
      },
      reperes: { panneau: '.projection-palette--espace' },
    },
    {
      id: 'pa-3d-cachees',
      qui: 'prof',
      vue: [1280, 720],
      url: null,
      preparer: async (p, base) => {
        await espace(p, base)
        await onglet3d(p, 'Solides')
        await puce(p, 'cube').click()
        await pause(p, 300)
        await onglet3d(p, 'Objets')
        for (const s of ['I milieu de [AB]', 'J milieu de [FG]', 'droite IJ']) await placer3d(p, s)
        await p.locator('.espace-objet .espace-oeil').last().click()
        await pause(p, 400)
        await reveiller(p)
      },
      reperes: { panneau: '.projection-palette--espace' },
    },
  ]
}
