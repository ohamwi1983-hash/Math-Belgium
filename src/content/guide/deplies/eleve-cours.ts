import type { Depliage } from '../types'

/**
 * Partie « Mon cours » du guide élève en images (`/guide/eleve/domaine/cours`, vitrine lot B du 12/12/2026) : une carte par
 * possibilité, même rang que dans `catalogue.ts`, chacune avec une vraie capture d'un téléphone
 * (`scripts/guide/scenes/vitrine-b-eleve.mjs`, scènes `ee-*`). Tutoiement, français facile (phrases courtes, ≤ 20 mots) ;
 * chaque texte décrit ce que l'image montre.
 */
const depliage: Depliage = {
  public: 'eleve',
  domaine: 'cours',
  intro: 'Ton cours, un point à la fois, sur ton téléphone. Chaque image est une vraie image du site.',
  ouvrir: ['Sur l’accueil, choisis ton année.', 'Touche **Mon cours**, ou un chapitre de la liste.'],
  cartes: [
    { rang: 0, capture: 'ee-annee', rapport: 1.4, texte: 'Choisis ton année en haut. **Mon cours** te dit où reprendre : ici, Calcul vectoriel, point 6.' },
    { rang: 1, capture: 'ee-point', rapport: 1.4, texte: 'Un seul point à l’écran, avec « L’essentiel » en haut. En bas : le point d’avant, **J’ai compris**, le point suivant.' },
    { rang: 2, capture: 'ee-exemple', rapport: 1.4, texte: 'Touche un **Exemple résolu** : il s’ouvre. **Montrer l’étape suivante** ajoute une étape à la fois.' },
    { rang: 3, capture: 'ee-manipuler', rapport: 1.4, texte: '**Ouvrir l’atelier** : la figure s’ouvre en grand. Tu la fais bouger et tu réponds toi-même.' },
    { rang: 4, capture: 'ee-mots', rapport: 1.4, texte: 'Un mot souligné en pointillés est un mot du cours. Touche-le : sa définition et un exemple s’affichent.' },
    { rang: 5, capture: 'ee-avant', rapport: 1.4, texte: '« Ce point utilise » : une chose vue dans un autre point. Touche-la : le rappel s’ouvre ici.' },
    { rang: 6, capture: 'ee-pas-compris', rapport: 1.4, texte: 'À la fin du point, touche **Pas encore**. Tu dis ce qui coince : un mot, un passage, une chose d’avant.' },
    { rang: 7, capture: 'ee-fin-point', rapport: 1.4, texte: 'Tu as fini le point : dis si tout est clair. Puis choisis un exercice sur ce point.' },
  ],
  voirAussi: [
    { lien: '/guide/eleve/suivre-chapitre', libelle: 'Comment suivre un chapitre', icone: 'fiche', ton: 'plan' },
    { lien: '/guide/eleve/domaine/lire', libelle: 'Lire plus facilement, en images', icone: 'aa', ton: 'tip' },
    { lien: '/guide/eleve/domaine/reviser', libelle: 'Réviser, en images', icone: 'cartes', ton: 'plan' },
  ],
}

export default depliage
