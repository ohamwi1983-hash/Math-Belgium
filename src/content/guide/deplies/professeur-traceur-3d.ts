import type { CarteDepliee, Depliage } from '../types'

/**
 * Domaine « traceur-3d » du catalogue professeur en images (vitrine du 12/12/2026) : une carte par possibilité, même rang
 * que dans `catalogue.ts`, chacune avec une vraie capture (scènes `pa-3d-…` de `scripts/guide/scenes/pa-professeur-a.mjs`,
 * et `3d-section`, scène commune). Vouvoiement ; libellés recopiés du code.
 */
const ONGLETS = ['Objets', 'Solides', 'Positions', 'Surfaces', 'Vues'] as const

const CARTES: CarteDepliee[] = [
  { rang: 0, capture: 'pa-3d-objets', onglet: 'Objets', texte: 'Tapez A(2 ; 0 ; 1), « vecteur AB », un plan π : x + y + z = 3, une droite d, puis **Placer** : tout se dessine dans le repère, en perspective cavalière, avec les pointillés de lecture des coordonnées.' },
  { rang: 1, capture: 'pa-3d-solides', onglet: 'Solides', texte: 'Onglet **Solides** : cube, pavé, pyramide, tétraèdre, prisme droit, octaèdre, cylindre, cône, sphère. Ici la pyramide SABCD, base et hauteur réglables.' },
  { rang: 2, capture: '3d-section', onglet: 'Solides', texte: 'Cochez **Section par le plan** (IJK) : la section du cube se colorie, **d’un coup** ou **face par face**, et « Nature de la section » la nomme — un hexagone régulier.' },
  { rang: 3, capture: 'pa-3d-positions', onglet: 'Positions', texte: 'Trois plans tapés, puis l’onglet **Positions** : π₁ et π₂ sécants, avec la droite d’intersection surlignée sur la figure ; π₁ et π₃ parallèles. Toucher une carte cache sa réponse : la classe cherche d’abord.' },
  { rang: 4, capture: 'pa-3d-vues', onglet: 'Vues', texte: '**Les quatre** vues d’une pyramide à la fois : cavalière, face, dessus, côté droit. La barre des vues propose aussi **libre** (tourner au doigt) et « ⟳ tour ».' },
  { rang: 5, capture: 'pa-3d-patron', onglet: 'Solides', texte: 'Case **Patron (dépliage animé)** : le cube se déplie, ici à 60 % ; le curseur t et ▶ animent le dépliage, la fenêtre du traceur réduite en bas. L’ombre au soleil est juste au-dessus, dans le même onglet.' },
  { rang: 6, capture: 'pa-3d-surface', onglet: 'Surfaces', texte: 'Onglet **Surfaces** : z = x² − y² en couleurs, coupée par x = 1 ; l’encart dessine la coupe à plat. **Couper par** x = k, y = k ou z = k, lignes de niveau, point sur la surface.' },
  { rang: 7, capture: 'pa-3d-cachees', onglet: 'Objets', texte: 'Les arêtes cachées du cube sont en pointillé, d’office. L’œil barré cache la droite (IJ) sans la retirer de la liste.' },
]

const depliage: Depliage = {
  public: 'professeur',
  domaine: 'traceur-3d',
  intro: 'L’espace du cours de géométrie, posé sur une page blanche de la projection et qu’on fait tourner au doigt. Une carte par possibilité ; chaque image est une vraie capture du site.',
  ouvrir: [
    'Pendant la projection, ouvrez l’**écran blanc** : touche [[B]].',
    'Menu du **fond** de la page : choisissez **Espace (3D)**.',
    'Touchez **3D** : la fenêtre « Traceur 3D » s’ouvre, avec ses quatre onglets.',
  ],
  note: '« — » range la fenêtre en bas, comme une application : les curseurs restent au-dessus de la barre. Tout suit vos annotations : annuler, deux écrans, PowerPoint et PDF.',
  onglets: ONGLETS,
  ficheParDefaut: 'traceur-3d',
  cartes: CARTES,
  voirAussi: [
    { lien: '/guide/professeur/domaine/traceur-2d', libelle: 'Le traceur 2D en images', icone: 'courbe', ton: 'sky' },
    { lien: '/guide/professeur/traceur-3d', libelle: 'Fiche « Utiliser le traceur 3D »', icone: 'fiche', ton: 'plan' },
    { lien: '/guide/professeur/domaine/projeter', libelle: 'Préparer et projeter un cours, en images', icone: 'ecran', ton: 'accent' },
  ],
}

export default depliage
