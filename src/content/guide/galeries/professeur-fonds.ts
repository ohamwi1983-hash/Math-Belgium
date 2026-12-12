import type { Galerie } from '../types'

/**
 * Galerie des fonds de la page blanche (`/guide/professeur/galerie/fonds`) : le menu « fond ▾ » de l'écran blanc
 * (`FONDS` de `src/components/projection/BarreOutils.tsx`) et la taille des carreaux (`TAILLES_CARREAUX`). Même page,
 * même trait du stylo sur chaque fond (sauf repère et espace, montrés avec ce qu'on y trace).
 */
const galerie: Galerie = {
  public: 'professeur',
  id: 'fonds',
  titre: 'Les fonds de la page blanche',
  quoi: 'fonds de page',
  domaine: 'projeter',
  intro:
    'L’écran blanc ajoute des pages à la projection, autant que vous voulez. Chaque page a son fond, choisi dans le menu « fond ▾ » : on y écrit au stylo, on y pose des gabarits, des textes, des formes. Ici, le même trait de stylo sur chaque fond.',
  ouvrir: [
    'Pendant la projection, touche [[B]] : l’**écran blanc** s’ouvre sur une page vierge.',
    'Touchez le bouton du **fond** (son icône et ▾) dans la petite barre en haut, puis choisissez le fond.',
    '**+** ajoute une page (même fond) ; ‹ › passent d’une page à l’autre.',
  ],
  rapport: 0.5625,
  cartes: [
    { capture: 'ga-fond-uni', nom: 'Uni', texte: 'Une page blanche, sans rien : pour écrire librement.' },
    { capture: 'ga-fond-quadrille', nom: 'Quadrillé', texte: 'Des carreaux, comme une feuille de cahier ; l’équerre et le compas comptent en carreaux.' },
    { capture: 'ga-fond-carreaux-petits', nom: 'Quadrillé — petits carreaux', texte: '« Taille des carreaux » : petits, moyens (d’office) ou grands, sur les fonds quadrillé, pointé et repère vierge.' },
    { capture: 'ga-fond-carreaux-grands', nom: 'Quadrillé — grands carreaux', texte: 'Les grands carreaux se lisent du fond de la classe.' },
    { capture: 'ga-fond-pointe', nom: 'Papier pointé', texte: 'Un point à chaque nœud : pour les figures sans quadrillage qui charge la page.' },
    { capture: 'ga-fond-repereVierge', nom: 'Repère vierge', texte: 'Deux axes gradués sur un quadrillage, sans traceur : à compléter au stylo.' },
    { capture: 'ga-fond-repere', nom: 'Repère (traceur)', texte: 'Le repère du **traceur de fonctions** : tapez f(x), la courbe se dessine (ici x² − 2x − 3).' },
    { capture: 'ga-fond-espace', nom: 'Espace (3D)', texte: 'L’espace du **traceur 3D** : points, droites, plans, solides (ici un cube), qui tournent au doigt.' },
  ],
  voirAussi: [
    { lien: '/guide/professeur/galerie/gabarits', libelle: 'Les 23 gabarits de l’écran blanc', icone: 'tableau', ton: 'accent' },
    { lien: '/guide/professeur/domaine/traceur-2d', libelle: 'Le traceur 2D en images', icone: 'courbe', ton: 'sky' },
    { lien: '/guide/professeur/galerie/traceur-3d', libelle: 'Le traceur 3D, objet par objet', icone: 'cube', ton: 'sky' },
  ],
}

export default galerie
