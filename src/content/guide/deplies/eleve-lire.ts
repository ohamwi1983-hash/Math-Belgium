import type { Depliage } from '../types'

/**
 * Partie « Lire plus facilement » du guide élève en images (`/guide/eleve/domaine/lire`, vitrine lot B du 12/12/2026) : une carte par
 * possibilité, même rang que dans `catalogue.ts`, chacune avec une vraie capture d'un téléphone
 * (`scripts/guide/scenes/vitrine-b-eleve.mjs`, scènes `ee-*`). Tutoiement, français facile (phrases courtes, ≤ 20 mots) ;
 * chaque texte décrit ce que l'image montre.
 */
const depliage: Depliage = {
  public: 'eleve',
  domaine: 'lire',
  intro: 'Le texte, les couleurs et des aides pour lire, réglés pour toi. Chaque image est une vraie image du site.',
  ouvrir: ['Dans un chapitre, touche **Aa** en haut.', 'Choisis l’onglet Texte, Couleurs ou Aides.'],
  cartes: [
    { rang: 0, capture: 'ee-texte', rapport: 1.4, texte: 'Bouton **Aa**, onglet Texte : des réglages en un clic, comme **Dys** ou **Lecture confortable**. **Grand texte** agrandit tout d’un coup.' },
    { rang: 1, capture: 'ee-couleurs', rapport: 1.4, texte: 'Onglet Couleurs : clair, sombre, crème ou très contrasté. Ici, le thème Crème.' },
    { rang: 2, capture: 'ee-regle', rapport: 1.4, texte: 'Une bande claire suit la ligne que tu lis. Touche le texte pour la poser ; les flèches la déplacent.' },
    { rang: 3, capture: 'ee-un-bloc', rapport: 1.4, texte: 'Un seul bloc est net, le reste est pâle. **Bloc suivant** passe au bloc d’après.' },
    { rang: 4, capture: 'ee-loupe', rapport: 1.4, texte: 'Touche une formule : elle grandit. Dessous, tu lis comment elle se dit, et **Écouter**.' },
    { rang: 5, capture: 'ee-signes', rapport: 1.4, texte: 'Plus d’espace autour des signes. Les morceaux qui vont ensemble ont la même couleur et le même trait.' },
    { rang: 6, capture: 'ee-ecouter', rapport: 1.4, texte: '**Écouter le point** lit le cours à voix haute. La phrase lue est surlignée ; tu choisis la vitesse.' },
  ],
  voirAussi: [
    { lien: '/guide/eleve/lire-facilement', libelle: 'Comment régler la lecture', icone: 'fiche', ton: 'plan' },
    { lien: '/guide/eleve/ecouter', libelle: 'Comment écouter le cours', icone: 'haut-parleur', ton: 'sky' },
    { lien: '/guide/eleve/domaine/cours', libelle: 'Mon cours, en images', icone: 'livre', ton: 'accent' },
  ],
}

export default depliage
