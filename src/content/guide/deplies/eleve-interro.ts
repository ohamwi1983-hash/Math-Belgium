import type { Depliage } from '../types'

/**
 * Partie « Préparer mon interro » du guide élève en images (`/guide/eleve/domaine/interro`, vitrine lot B du 12/12/2026) : une carte par
 * possibilité, même rang que dans `catalogue.ts`, chacune avec une vraie capture d'un téléphone
 * (`scripts/guide/scenes/vitrine-b-eleve.mjs`, scènes `ee-*`). Tutoiement, français facile (phrases courtes, ≤ 20 mots) ;
 * chaque texte décrit ce que l'image montre.
 */
const depliage: Depliage = {
  public: 'eleve',
  domaine: 'interro',
  intro: 'Un peu chaque jour, plutôt que tout la veille. Chaque image est une vraie image du site.',
  ouvrir: ['Sur l’accueil, touche **Préparer mon interro**.'],
  cartes: [
    { rang: 0, capture: 'ee-progression', rapport: 1.4, texte: '« À retravailler » te dit pourquoi et quoi faire. Pour chaque point, tes derniers essais en cases.' },
    { rang: 1, capture: 'ee-plan', rapport: 1.4, texte: 'Chaque jour jusqu’à l’interro, trois choses au plus. Coche ce qui est fait, ou touche **Go** pour commencer.' },
    { rang: 2, capture: 'ee-je-prepare', rapport: 1.4, texte: 'Ton plan est déjà rempli : la date et les points viennent de ton professeur. Choisis tes minutes, puis **Faire mon plan**.' },
  ],
  voirAussi: [
    { lien: '/guide/eleve/preparer-interro', libelle: 'Comment préparer ton interro', icone: 'fiche', ton: 'plan' },
    { lien: '/guide/eleve/ma-progression', libelle: 'Comment lire ta progression', icone: 'tableau', ton: 'sky' },
    { lien: '/guide/eleve/domaine/classe', libelle: 'Ma classe, en images', icone: 'qr', ton: 'good' },
  ],
}

export default depliage
