import type { Galerie } from '../types'

/**
 * Galerie du traceur 3D (`/guide/professeur/galerie/traceur-3d`) : un objet par carte, sur la page « Espace (3D) » de
 * l'écran blanc, fenêtre du traceur fermée (l'objet seul, vue cavalière). Noms recopiés de `NOMS_SOLIDES`
 * (`lib/projection/espace.ts`), des onglets de `Traceur3D.tsx` et des outils d'`OutilsEspace3D.tsx`.
 */
const galerie: Galerie = {
  public: 'professeur',
  id: 'traceur-3d',
  titre: 'Le traceur 3D, objet par objet',
  quoi: 'objets 3D',
  domaine: 'traceur-3d',
  intro:
    'Le traceur 3D pose l’espace du cours de géométrie sur une page de l’écran blanc. Chaque image montre un objet tel qu’il apparaît devant la classe : les arêtes cachées sont en pointillé, tout se fait tourner au doigt.',
  ouvrir: [
    'Pendant la projection, touche [[B]], puis menu du **fond** : **Espace (3D)**.',
    'Touchez **3D** : la fenêtre « Traceur 3D » s’ouvre, avec ses onglets **Objets**, **Solides**, **Positions**, **Surfaces**.',
    'Choisissez un solide, tapez un objet ou une surface, puis **Placer** (ou Entrée).',
  ],
  filtres: ['Solides', 'Constructions', 'Positions', 'Surfaces'],
  rapport: 0.6,
  fiche: 'traceur-3d',
  cartes: [
    { capture: 'ga-3d-solide-cube', nom: 'Cube', filtre: 'Solides', texte: 'Sommets nommés comme au cours : ABCD en bas, EFGH en haut.' },
    { capture: 'ga-3d-solide-pave', nom: 'Pavé', filtre: 'Solides', texte: 'Un parallélépipède rectangle ABCDEFGH.' },
    { capture: 'ga-3d-solide-pyramide', nom: 'Pyramide', filtre: 'Solides', texte: 'Pyramide à base carrée et son sommet S.' },
    { capture: 'ga-3d-solide-tetraedre', nom: 'Tétraèdre', filtre: 'Solides', texte: 'Quatre faces triangulaires.' },
    { capture: 'ga-3d-solide-prisme', nom: 'Prisme droit', filtre: 'Solides', texte: 'Prisme droit à base triangulaire.' },
    { capture: 'ga-3d-solide-octaedre', nom: 'Octaèdre', filtre: 'Solides', texte: 'Huit faces triangulaires, deux pyramides collées par leur base.' },
    { capture: 'ga-3d-solide-cylindre', nom: 'Cylindre', filtre: 'Solides', texte: 'Ses deux bases et ses contours ; le cercle caché en pointillé.' },
    { capture: 'ga-3d-solide-cone', nom: 'Cône', filtre: 'Solides', texte: 'Le cône de révolution, son sommet S et le centre O de la base.' },
    { capture: 'ga-3d-solide-sphere', nom: 'Sphère', filtre: 'Solides', texte: 'La sphère de centre O, avec son équateur.' },
    { capture: 'ga-3d-solide-coneDouble', nom: 'Cône double', filtre: 'Solides', texte: 'Pour les coniques (pas en 4e) : un plan le coupe d’office, la nature de la section est écrite (ici, un cercle).' },
    { capture: 'ga-3d-objets', nom: 'Points, vecteurs, droites, plans', filtre: 'Constructions', texte: 'Tapés comme au cours : « A(4 ; 0 ; 0) », « vecteur AB », « droite AC », « plan ABC » (nommé π₁).' },
    { capture: 'ga-3d-section', nom: 'Section plane', filtre: 'Constructions', texte: 'Section du cube par le plan IJK (milieux d’arêtes), d’un coup ou face par face ; « Nature de la section » la nomme.' },
    { capture: 'ga-3d-patron', nom: 'Patron', filtre: 'Constructions', texte: '« Patron (dépliage animé) » : le solide se déplie sous les yeux de la classe (ici, le cube à 60 % du dépliage).' },
    { capture: 'ga-3d-ombre', nom: 'Ombre au soleil', filtre: 'Constructions', texte: 'L’ombre du solide sur le sol ; hauteur et direction du soleil réglables.' },
    { capture: 'ga-3d-trois-plans', nom: 'Trois plans (système 3 × 3)', filtre: 'Positions', texte: 'Pas en 4e : trois équations de plans, leur position et leur intersection (ici, un point).' },
    { capture: 'ga-3d-deux-droites', nom: 'Deux droites', filtre: 'Positions', texte: 'Position de deux droites de l’espace et leur perpendiculaire commune.' },
    { capture: 'ga-3d-surface-selle', nom: 'Surface z = x² − y²', filtre: 'Surfaces', texte: 'Une surface z = f(x ; y), colorée selon la hauteur ; la légende donne z min et z max.' },
    { capture: 'ga-3d-surface-onde', nom: 'Surface z = sin(x)·cos(y)', filtre: 'Surfaces', texte: 'Toute fonction de x et y se trace ; une lettre de plus devient un curseur.' },
    { capture: 'ga-3d-relation-sphere', nom: 'Relation x² + y² + z² = 9', filtre: 'Surfaces', texte: 'Une relation en x, y, z (surface implicite) : ici, la sphère de rayon 3.' },
    { capture: 'ga-3d-relation-cone', nom: 'Relation z² = x² + y²', filtre: 'Surfaces', texte: 'Le cône de révolution, donné par son équation.' },
    { capture: 'ga-3d-quatre-vues', nom: 'Les quatre vues', filtre: 'Positions', texte: 'Barre des vues : cavalière, face, dessus, côté… « les quatre » les montre ensemble.' },
  ],
  voirAussi: [
    { lien: '/guide/professeur#traceur-3d', libelle: 'Le traceur 3D dans le catalogue', icone: 'cube', ton: 'sky' },
    { lien: '/guide/professeur/galerie/fonds', libelle: 'Les fonds de la page blanche', icone: 'ecran', ton: 'accent' },
    { lien: '/guide/professeur/traceur-3d', libelle: 'Fiche « Utiliser le traceur 3D »', icone: 'fiche', ton: 'plan' },
  ],
}

export default galerie
