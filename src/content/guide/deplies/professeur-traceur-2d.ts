import type { CarteDepliee, Depliage } from '../types'

/**
 * Page « domaine déplié » du traceur 2D (`/guide/professeur/domaine/traceur-2d`, maquette 03 du 12/12/2026) : une carte
 * par possibilité du domaine `traceur-2d` du catalogue (même rang), une vraie capture chacune. `cadre` = recadrage en %
 * de l'image : [x, y, largeur] (la hauteur suit le format 16:9 de la carte).
 */
const ONGLETS_TRACEUR = ['Courbes', 'Points', 'Tangente', 'Aire', 'Lieu', 'Suite', 'Valeurs', 'Résoudre', 'Stat', 'Fenêtre'] as const

const CARTES: CarteDepliee[] = [
  { rang: 0, capture: 'tr-courbes', cadre: [0.8, 5.5, 75], onglet: 'Courbes', texte: 'Tapez f(x) : l’aperçu s’écrit en direct, une faute est dite en clair. Cochez « Zéros », « Sommet / extremums », « Intersections » : les valeurs exactes s’affichent.' },
  { rang: 1, capture: 'tr-parametres', cadre: [0, 5.3, 94], onglet: 'Courbes', texte: 'Toute lettre autre que x devient un curseur (bornes et pas réglables) ; le bouton ▶ l’anime ; « Laisser une trace » garde la famille de courbes en gris.' },
  { rang: 2, capture: 'tr-conique', cadre: [0.8, 9, 82], onglet: 'Courbes', texte: 'Dans la même case : une équation (x² + y² = 9), une inéquation (une région), une courbe paramétrée. Pour une conique : sommets, foyers, directrices à cocher.' },
  { rang: 3, capture: 'tr-transformer', cadre: [0.8, 0, 97], onglet: 'Courbes', texte: 'Transformer (f(x − a) + b, −f(x), f(−x), k·f(x), |f(x)|) avec curseurs ; réciproque ; fonction par morceaux ; cercle trigonométrique et sinusoïde.' },
  { rang: 4, capture: 'tr-asymptotes', cadre: [0.8, 0, 99], onglet: 'Courbes', texte: 'Case « Asymptotes de f » : asymptotes verticales, horizontales, obliques en tirets, avec leur équation sur le repère et dans le panneau.' },
  { rang: 5, capture: 'tr-liste', cadre: [0.8, 5.5, 78], onglet: 'Courbes', texte: 'L’œil cache une courbe (elle reste dans la liste) ; le crayon la modifie ; × la retire. h(x) = f(x) − g(x) se construit à partir des autres.' },
  { rang: 6, capture: 'tr-points', cadre: [0.8, 5.5, 78], onglet: 'Points', texte: 'Tapez A(−3 ; 1), puis « vecteur AB », « segment BC », « droite AC ». Les points se déplacent au doigt, accrochés à la grille.' },
  { rang: 7, capture: 'tr-tangente', cadre: [0.8, 5.5, 78], onglet: 'Tangente', texte: 'Tangente en x = 1 ou en touchant la courbe : équation exacte, pente, triangle de la pente ; le point glisse le long de la courbe.' },
  { rang: 8, capture: 'tr-secante', cadre: [0.8, 5.5, 84], onglet: 'Tangente', texte: 'Mode « Sécante → tangente » : h tend vers 0 (▶), le taux de variation s’écrit, la tangente apparaît à la limite.' },
  { rang: 9, capture: 'tr-derivee', cadre: [0.8, 4.2, 78], onglet: 'Tangente', texte: 'Mode « Courbe de f′ » : le point glisse sur f, sa pente dessine f′ en direct ; « Aussi f″ » en option.' },
  { rang: 10, capture: 'tr-aire', cadre: [0.8, 4.2, 84], onglet: 'Aire', texte: 'Bornes a et b : l’aire en valeur exacte (e − 1 ≈ 1,72). « Montrer le calcul » écrit la primitive ; « Écrire l’intégrale » ajoute ∫.' },
  { rang: 11, capture: 'tr-rectangles', cadre: [0.8, 4.2, 84], onglet: 'Aire', texte: 'Case « Rectangles sous la courbe » : à gauche, à droite, au milieu ou trapèzes ; le nombre de rectangles s’anime vers l’aire.' },
  { rang: 12, capture: 'tr-entre', cadre: [0.8, 4.2, 84], onglet: 'Aire', texte: '« Entre deux courbes » : l’aire entre f et g. « Toucher une zone » : touchez l’intérieur d’une zone fermée, elle se colorie et son aire s’écrit.' },
  { rang: 13, capture: 'tr-volume', cadre: [0.8, 0, 99], onglet: 'Aire', texte: '« Faire tourner l’aire… » autour de l’axe des x, d’une droite y = k ou de l’axe des y : le solide en 3D, à faire pivoter, et son volume.' },
  { rang: 14, capture: 'tr-lieu', cadre: [0.8, 0, 76], onglet: 'Lieu', texte: 'M se déplace sur une courbe ; le point construit (milieu, symétrique, projeté…) laisse sa trace. L’équation du lieu reste cachée jusqu’au clic.' },
  { rang: 15, capture: 'tr-suite', cadre: [0, 0, 100], onglet: 'Suite', texte: 'Tapez uₙ₊₁ = 0,7uₙ + 3 : les termes un par un, en points ou en toile (escalier), plusieurs suites ensemble, la limite.' },
  { rang: 16, capture: 'tr-valeurs', cadre: [15, 1.4, 85], onglet: 'Valeurs', texte: 'Le tableau se pose sur la page ; les images sont remplies par la classe ou d’office. Un point faux apparaît hors de la courbe.' },
  { rang: 17, capture: 'tr-resoudre', cadre: [0.8, 0, 99], onglet: 'Résoudre', texte: 'Choisissez f, la relation (=, <, ≤, >, ≥) et un nombre ou une courbe : les solutions se colorient sur l’axe et s’écrivent.' },
  { rang: 18, capture: 'tr-nuage', cadre: [0.8, 0, 99], onglet: 'Stat', texte: 'Nuage de points, point moyen, moindres carrés, Mayer, coefficient de corrélation, valeur estimée. Aussi : loi normale et loi binomiale.' },
  { rang: 19, capture: 'tr-reduit', cadre: [0, 0, 100], onglet: 'Fenêtre', etiquette: 'Fenêtre du traceur', texte: '« — » range le traceur dans la barre du bas comme une application ; les curseurs restent au-dessus. Les cadres de valeurs se glissent où vous voulez.' },
  { rang: 20, capture: 'tr-courbes', cadre: [0, 5.5, 55], onglet: 'Courbes', texte: 'Radians ou degrés, échelle de chaque axe (« 1 carreau = »), noms des axes ; le repère se zoome et se déplace.' },
  { rang: 21, capture: 'tr-styles', cadre: [0, 0, 100], onglet: 'Courbes', texte: 'Touchez la pastille d’une courbe : sa couleur et son trait (continu, traits discontinus, traits pointillés, pointillé, tirets et points). Onglet Aire : la couleur de chaque aire (ici, en vert).' },
]

const depliage: Depliage = {
  public: 'professeur',
  domaine: 'traceur-2d',
  intro: 'Le traceur dessine vos fonctions sur une page blanche de la projection, en direct devant la classe. Une carte par possibilité ; chaque image est une vraie capture du site.',
  ouvrir: [
    'Pendant la projection, ouvrez l’**écran blanc** : touche [[B]].',
    'Menu du **fond** de la page : choisissez **« Repère (traceur) »**.',
    'Touchez **f(x)** : la fenêtre « Traceur de fonctions » s’ouvre, avec ses neuf onglets.',
  ],
  note: 'Tout ce que vous tracez suit vos annotations : **annuler** (Ctrl+Z) et **rétablir** (Ctrl+Y), **deux écrans**, **PowerPoint et PDF**, gardé **pour chaque classe**.',
  onglets: ONGLETS_TRACEUR,
  prefixeOnglet: 'Onglet ',
  ficheParDefaut: 'traceur',
  cartes: CARTES,
  voirAussi: [
    { lien: '/guide/professeur#traceur-3d', libelle: 'Le traceur 3D', icone: 'cube', ton: 'sky' },
    { lien: '/guide/professeur#projeter', libelle: 'Préparer et projeter un cours', icone: 'ecran', ton: 'accent' },
    { lien: '/guide/professeur/traceur', libelle: 'Fiche « Utiliser le traceur »', icone: 'fiche', ton: 'plan' },
  ],
}

export default depliage
