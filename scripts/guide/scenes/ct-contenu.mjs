/*
 * Scènes du lot « Tout le contenu du site » (`/guide/contenu`, 12/12/2026, préfixe `ct-`) : deux images en tête de la
 * page — un exercice interactif et un atelier « Manipule toi-même ». Visiteur sans compte, build de PRODUCTION.
 *   node scripts/guide/capturer.mjs --test <build de test> --prod <dist> ct-generateur ct-atelier
 */
export function scenes({ pause }) {
  return [
    {
      // Un exercice interactif (4e, « Statistique descriptive », gen30) : énoncé, saisie, barre [Aide] [Valider].
      id: 'ct-generateur',
      qui: 'eleve',
      vue: [1100, 688],
      url: '/entrainement/4e/gen30',
      attendre: '.entrainement input, .entrainement button',
      preparer: async (p) => {
        // « Aide » de l'écran (pas le « ? » de la page) : l'image montre l'exercice et son aide.
        await p.locator('.entrainement .btn-aide').first().click()
        await pause(p, 800)
        await p.mouse.move(5, 5)
        await pause(p, 400)
      },
      qualite: 0.62,
      reperes: { exercice: '.entrainement', aide: '.btn-aide' },
    },
    {
      // Un atelier (4e, « La fonction du second degré », point 1 : « Fais varier a, b et c »), ouvert dans son panneau.
      id: 'ct-atelier',
      qui: 'eleve',
      vue: [1100, 688],
      url: '/4e/fonction-second-degre#sommet-axe',
      attendre: '.carte-manipuler:visible',
      preparer: async (p) => {
        await p.locator('.carte-manipuler', { hasText: 'Fais varier a, b et c' }).getByRole('button', { name: 'Ouvrir l’atelier' }).first().click()
        await p.waitForSelector('dialog.panneau-modal[open] .panneau-corps', { timeout: 30000 })
        await pause(p, 2000)
        await p.mouse.move(5, 5)
        await pause(p, 300)
      },
      qualite: 0.62,
      reperes: { atelier: 'dialog.panneau-modal[open]' },
    },
  ]
}
