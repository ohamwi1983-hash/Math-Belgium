/*
 * Scènes « Ma préparation » (26/12/2026, préfixe `pp-`) : lanceur avec le bloc « Ma préparation », mode préparation, en classe
 * avec « J'écris dans ». Chargé par `scripts/guide/capturer.mjs`. La préparation est faite PAR L'INTERFACE (mode préparation,
 * stylo bleu), jamais injectée ; la classe est la 4e C des données d'essai (`verif-espace/donnees.mjs`).
 */

import { C4C } from '../../verif-espace/donnees.mjs'
import { cadrer } from './pa-professeur-a.mjs'

const CH = '/4e/fonction-second-degre/projeter?etapes=sommet-axe&inclure=essentiel,figures,exemples'

export function scenes(o) {
  const { pause, reveiller } = o
  async function projeter(p, base, chemin) {
    await p.context().addInitScript(`try { localStorage.setItem('projection:visite', '1') } catch {}`)
    await o.projeter(p, base, chemin)
  }
  /** Va à la diapo n (compteur « n / N »). */
  async function diapo(p, n) {
    await p.keyboard.press('Home')
    await pause(p, 300)
    for (let i = 0; i < 40; i++) {
      const c = (await p.locator('.projection-compteur').first().textContent()) ?? ''
      if (c.trim().startsWith(`${n} /`)) break
      await p.keyboard.press('ArrowRight')
      await pause(p, 120)
    }
    await pause(p, 700)
  }
  async function trait(p, points) {
    await p.mouse.move(points[0][0], points[0][1])
    await p.mouse.down()
    for (const [x, y] of points.slice(1)) await p.mouse.move(x, y, { steps: 4 })
    await p.mouse.up()
    await pause(p, 150)
  }
  /** Couleur du stylo par la palette (pastille en bas à gauche). */
  async function couleur(p, nom) {
    await reveiller(p)
    await p.locator('.projection-pastille').first().click()
    await pause(p, 250)
    await p.locator('.projection-colonne').getByRole('button', { name: `Stylo ${nom}`, exact: true }).click()
    await p.locator('.projection-pastille').first().click()
    await pause(p, 250)
  }
  /** Préparation faite à l'avance, par l'interface : diapo 4 (exemple résolu), stylo bleu. */
  async function preparer(p, base, rester = false) {
    await projeter(p, base, CH + '&preparation=1')
    await diapo(p, 4)
    await p.keyboard.press('s')
    await couleur(p, 'bleu')
    // Le coefficient a entouré, une flèche vers la marge, un cadre « méthode ».
    await trait(p, [[250, 175], [330, 150], [400, 175], [380, 215], [300, 225], [245, 200], [250, 175]])
    await trait(p, [[410, 165], [560, 140], [700, 150]])
    await trait(p, [[690, 140], [705, 150], [690, 162]])
    await trait(p, [[760, 330], [1220, 330], [1220, 450], [760, 450], [760, 330]])
    await trait(p, [[790, 380], [880, 370], [960, 385], [1060, 372], [1170, 380]])
    await pause(p, 1500)
    if (!rester) await p.keyboard.press('s')
  }

  return [
    {
      id: 'pp-lanceur',
      qui: 'prof',
      vue: [1280, 900],
      url: null,
      preparer: async (p, base) => {
        await preparer(p, base)
        await p.goto(base + '/4e/fonction-second-degre#projeter')
        await p.waitForSelector('.lanceur-prep-groupe', { timeout: 60000 })
        await pause(p, 1800)
        await cadrer(p, '.lanceur-prep-groupe', { largeur: 760, haut: 120 })
      },
      cadre: '#pa-cadre',
      reperes: { bloc: '.lanceur-prep', afficher: '.lanceur-prep-afficher', preparer: '.lanceur-prep-bouton' },
    },
    {
      id: 'pp-mode',
      qui: 'prof',
      vue: [1280, 720],
      url: null,
      preparer: async (p, base) => {
        await preparer(p, base, true)
        await reveiller(p)
        await pause(p, 400)
      },
      reperes: { bandeau: '.projection-bandeau-prep', terminer: '.bandeau-prep-terminer' },
    },
    {
      id: 'pp-ecrire-dans',
      qui: 'prof',
      vue: [1280, 720],
      url: null,
      preparer: async (p, base) => {
        await preparer(p, base)
        await projeter(p, base, CH + '&classe=' + C4C)
        await diapo(p, 4)
        await p.keyboard.press('s')
        // Annotation du jour (rouge) par-dessus la préparation.
        await trait(p, [[230, 340], [420, 335], [640, 342]])
        await trait(p, [[720, 560], [760, 590], [820, 520]])
        await reveiller(p)
        await p.locator('.projection-pastille').first().click()
        await pause(p, 600)
      },
      reperes: { ecrire: '.projection-couches', legende: '.projection-legende-couches' },
    },
  ]
}
