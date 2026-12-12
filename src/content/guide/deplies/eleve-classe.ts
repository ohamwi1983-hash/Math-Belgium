import type { Depliage } from '../types'

/**
 * Partie « Ma classe, avec un code » du guide élève en images (`/guide/eleve/domaine/classe`, vitrine lot B du 12/12/2026) : une carte par
 * possibilité, même rang que dans `catalogue.ts`, chacune avec une vraie capture d'un téléphone
 * (`scripts/guide/scenes/vitrine-b-eleve.mjs`, scènes `ee-*`). Tutoiement, français facile (phrases courtes, ≤ 20 mots) ;
 * chaque texte décrit ce que l'image montre.
 */
const depliage: Depliage = {
  public: 'eleve',
  domaine: 'classe',
  intro: 'Le code de ton professeur ouvre la page de ta classe. Pas de nom, pas de compte. Chaque image est une vraie image du site.',
  ouvrir: ['Sur l’accueil, touche **Entre le code donné par ton professeur**.'],
  cartes: [
    { rang: 0, capture: 'ee-code', rapport: 1.4, texte: 'Tape le code de ton professeur, puis **Ouvrir la page de ma classe**. Tu le tapes une seule fois.' },
    { rang: 1, capture: 'ee-classe', rapport: 1.4, texte: 'Tes prochains jours : ici, un devoir pour mercredi. Puis le chapitre en cours et ce que ta classe a vu.' },
    { rang: 2, capture: 'ee-revoir', rapport: 1.4, texte: 'Les diapos de ton professeur, avec ce qu’il a écrit au tableau. Tu les regardes une par une.' },
    { rang: 3, capture: 'ee-ordre', rapport: 1.4, texte: 'Les chapitres de ton année sont dans l’ordre de ton professeur, avec ses numéros.' },
  ],
  voirAussi: [
    { lien: '/guide/eleve/rejoindre-classe', libelle: 'Comment rejoindre ta classe', icone: 'fiche', ton: 'plan' },
    { lien: '/guide/eleve/domaine/interro', libelle: 'Préparer mon interro, en images', icone: 'calendrier', ton: 'rose' },
    { lien: '/guide/eleve/domaine/reperer', libelle: 'Me repérer, en images', icone: 'boussole', ton: 'accent' },
  ],
}

export default depliage
