import type { Depliage } from '../types'

/**
 * Partie « Réviser » du guide élève en images (`/guide/eleve/domaine/reviser`, vitrine lot B du 12/12/2026) : une carte par
 * possibilité, même rang que dans `catalogue.ts`, chacune avec une vraie capture d'un téléphone
 * (`scripts/guide/scenes/vitrine-b-eleve.mjs`, scènes `ee-*`). Tutoiement, français facile (phrases courtes, ≤ 20 mots) ;
 * chaque texte décrit ce que l'image montre.
 */
const depliage: Depliage = {
  public: 'eleve',
  domaine: 'reviser',
  intro: 'Pour vérifier que tu sais, avant l’interro. Chaque image est une vraie image du site.',
  ouvrir: ['Dans un chapitre, touche l’onglet **Réviser**.'],
  cartes: [
    { rang: 0, capture: 'ee-teste', rapport: 1.4, texte: 'Une question, puis **Voir la réponse**. Ensuite, dis **Je savais** ou **À revoir**.' },
    { rang: 1, capture: 'ee-fiche', rapport: 1.4, texte: 'Pour chaque point, ce qu’il faut retenir. Touche le numéro pour revoir le point.' },
    { rang: 2, capture: 'ee-imprimer', rapport: 1.4, texte: 'En bas du chapitre, **Imprimer** : le chapitre entier, une version aménagée, ou le formulaire seul.' },
  ],
  voirAussi: [
    { lien: '/guide/eleve/teste-toi', libelle: 'Comment utiliser Teste-toi', icone: 'fiche', ton: 'plan' },
    { lien: '/guide/eleve/domaine/interro', libelle: 'Préparer mon interro, en images', icone: 'calendrier', ton: 'rose' },
    { lien: '/guide/eleve/domaine/cours', libelle: 'Mon cours, en images', icone: 'livre', ton: 'accent' },
  ],
}

export default depliage
