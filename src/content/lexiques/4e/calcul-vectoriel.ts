import type { MotDuCours } from '../../types'

/**
 * « Mots du cours » du chapitre 4e « Calcul vectoriel » (français simple, 01/12/2026). Définitions SIMPLES
 * (1 ou 2 phrases courtes), exemples tirés du chapitre quand c'est possible, `etape` = section où le mot est
 * expliqué (bouton « Revoir le point n » ; absent pour « Avant de commencer » et pour les mots expliqués dans un
 * autre chapitre). Voir `.claude/rules/content-authoring.md`, « Français simple et mots du cours ».
 */
export const lexiqueCalculVectoriel: MotDuCours[] = [
  // Avant de commencer
  {
    mot: 'vecteur',
    formes: ['vecteurs'],
    definition: 'Un déplacement représenté par une flèche. Il a une direction, un sens et une longueur.',
    exemple: '$\\vec{AB}$ va de A vers B.',
  },
  {
    mot: 'direction',
    formes: ['directions'],
    definition: 'La droite qui porte le vecteur. Deux vecteurs portés par des droites parallèles ont la même direction.',
    exemple: 'La direction de $\\vec{AB}$ est la droite (AB).',
  },
  {
    mot: 'sens',
    definition: 'Le côté vers lequel va la flèche, sur sa droite. Sur une même droite, il y a deux sens possibles.',
    exemple: '$\\vec{AB}$ va de A vers B ; $\\vec{BA}$ va en sens contraire.',
    pasDans: ['dans les deux sens', 'les deux sens d\'un coup', 'qu\'un sens', 'en sens inverse', 'autre sens', 'sens de parcours'],
  },
  {
    mot: 'translation',
    formes: ['translations'],
    definition: 'Un glissement de toute une figure : chaque point bouge de la même façon, selon un même vecteur.',
    exemple: 'B = A + $\\vec{u}$ : la translation de vecteur $\\vec{u}$ envoie A sur B.',
  },
  {
    mot: 'repère',
    formes: ['repères'],
    definition: 'Deux axes gradués qui se coupent. Chaque point y a des coordonnées.',
    exemple: 'Dans un repère, le point A(2 ; −1) a pour abscisse 2 et pour ordonnée −1.',
    pasDans: ['terrain repéré'],
  },
  // Point 1
  {
    mot: 'origine',
    definition: 'Le point de départ d\'un vecteur.',
    exemple: 'Dans $\\vec{AB}$, l\'origine est A.',
    etape: 'definition',
    pasDans: ['origine du repère', 'dont l\'origine'],
  },
  {
    mot: 'extrémité',
    formes: ['extrémités'],
    definition: 'Le point d\'arrivée d\'un vecteur, là où se trouve la pointe de la flèche.',
    exemple: 'Dans $\\vec{AB}$, l\'extrémité est B.',
    etape: 'definition',
  },
  {
    mot: 'norme',
    formes: ['normes'],
    definition: 'La longueur d\'un vecteur. Elle est toujours positive ou nulle.',
    exemple: '$\\vec{u}\\begin{pmatrix} 3 \\\\ 4 \\end{pmatrix}$ a pour norme $\\|\\vec{u}\\| = 5$.',
    etape: 'definition',
  },
  {
    mot: 'vecteur nul',
    definition: 'Le vecteur qui part d\'un point et y revient. Sa longueur vaut 0.',
    exemple: '$\\vec{AA} = \\vec{0}$.',
    etape: 'definition',
  },
  {
    mot: 'représentant',
    formes: ['représentants'],
    definition: 'Une flèche qui dessine un vecteur à un endroit précis. Un même vecteur a beaucoup de représentants.',
    exemple: '$\\vec{AB}$ et $\\vec{CD}$ représentent le même vecteur quand ABDC est un parallélogramme.',
    etape: 'definition',
  },
  {
    mot: 'parallélogramme',
    formes: ['parallélogrammes'],
    definition: 'Un quadrilatère dont les côtés opposés sont parallèles deux à deux.',
    exemple: 'ABCD est un parallélogramme exactement quand $\\vec{AB} = \\vec{DC}$.',
    etape: 'definition',
  },
  // Point 2
  {
    mot: 'vecteur opposé',
    formes: ['vecteurs opposés', 'opposé de', 'opposée de', 'son opposé'],
    definition: 'Un vecteur de même direction et de même longueur, mais de sens contraire.',
    exemple: 'L\'opposé de $\\vec{AB}$ est $\\vec{BA} = -\\vec{AB}$.',
    etape: 'oppose',
  },
  // Point 3
  {
    mot: 'réel',
    formes: ['réels', 'nombre réel'],
    definition: 'N\'importe quel nombre : positif, négatif ou nul, entier ou non.',
    exemple: '$-3$, $0{,}5$ et $\\sqrt{2}$ sont des réels.',
    etape: 'multiplicationGeometrique',
  },
  {
    mot: 'colinéaires',
    formes: ['colinéaire'],
    definition: 'Deux vecteurs sont colinéaires quand ils ont la même direction.',
    exemple: '$\\vec{AB}$ et $2\\vec{AB}$ sont colinéaires.',
    etape: 'multiplicationGeometrique',
  },
  {
    mot: 'colinéarité',
    definition: 'Le fait que deux vecteurs aient la même direction.',
    exemple: 'On teste la colinéarité de $\\vec{AB}$ et $\\vec{AC}$ pour savoir si A, B et C sont alignés.',
    etape: 'multiplicationGeometrique',
  },
  {
    mot: 'alignés',
    formes: ['aligné', 'alignées', 'alignement'],
    definition: 'Des points sont alignés quand ils sont sur une même droite.',
    exemple: 'A, B et C sont alignés quand $\\vec{AC} = k \\cdot \\vec{AB}$.',
    etape: 'multiplicationGeometrique',
  },
  // Point 4
  {
    mot: 'bout à bout',
    definition: 'Placés l\'un à la suite de l\'autre : le second vecteur part de l\'arrivée du premier.',
    exemple: '$\\vec{AB}$ puis $\\vec{BC}$, bout à bout, donnent $\\vec{AC}$.',
    etape: 'additionGeometrique',
  },
  {
    mot: 'méthode du triangle',
    definition: 'Additionner deux vecteurs en les plaçant bout à bout. La somme va du départ du premier à l\'arrivée du second.',
    exemple: '$\\vec{AB} + \\vec{BC} = \\vec{AC}$.',
    etape: 'additionGeometrique',
  },
  {
    mot: 'méthode du parallélogramme',
    definition: 'Additionner deux vecteurs qui ont la même origine. La somme est la diagonale du parallélogramme construit sur eux.',
    exemple: 'Deux forces qui tirent sur un même objet.',
    etape: 'additionGeometrique',
  },
  {
    mot: 'vitesse propre',
    definition: 'La vitesse d\'un avion par rapport à l\'air, ou d\'un nageur par rapport à l\'eau.',
    exemple: 'Le nageur nage à 0,8 m/s : c\'est sa vitesse propre.',
    etape: 'additionGeometrique',
  },
  // Point 6
  {
    mot: 'relation de Chasles',
    formes: ['Chasles'],
    definition: 'Une chaîne de vecteurs qui se suivent se réduit à un seul vecteur, du premier point au dernier.',
    exemple: '$\\vec{AB} + \\vec{BC} = \\vec{AC}$.',
    etape: 'chasles',
  },
  {
    mot: 'télescoper',
    formes: ['télescopage', 'télescope'],
    definition: 'Raccourcir une chaîne de vecteurs : on garde seulement son premier et son dernier point.',
    exemple: '$\\vec{AB} + \\vec{BC} + \\vec{CD}$ se télescope en $\\vec{AD}$.',
    etape: 'chasles',
  },
  {
    mot: 'chaîne fermée',
    definition: 'Une chaîne de vecteurs qui revient à son point de départ. Elle vaut le vecteur nul.',
    exemple: '$\\vec{AB} + \\vec{BC} + \\vec{CA} = \\vec{0}$.',
    etape: 'chasles',
  },
  {
    mot: 'coefficient',
    formes: ['coefficients'],
    definition: 'Le nombre écrit devant un vecteur.',
    exemple: 'Dans $3\\vec{v} + 2\\vec{w}$, les coefficients sont 3 et 2.',
    etape: 'chasles',
  },
  // Point 7
  {
    mot: 'décomposer',
    formes: ['décomposition', 'décompose', 'décomposée'],
    definition: 'Écrire un vecteur comme la somme de deux vecteurs aux directions imposées.',
    exemple: '$\\vec{u} = 3\\vec{v} + 2\\vec{w}$.',
    etape: 'decompositionGeometrique',
  },
  // Point 8
  {
    mot: 'composantes',
    formes: ['composante'],
    definition: 'Les deux nombres qui décrivent un vecteur dans un repère : de combien on avance, de combien on monte.',
    exemple: '$\\vec{AB}\\begin{pmatrix} 3 \\\\ 4 \\end{pmatrix}$ : 3 vers la droite, 4 vers le haut.',
    etape: 'composantes',
  },
  {
    mot: 'arrivée moins départ',
    definition: 'La règle pour calculer les composantes de $\\vec{AB}$ : les coordonnées de B moins celles de A.',
    exemple: 'A(2 ; −1) et B(5 ; 3) donnent $\\vec{AB}\\begin{pmatrix} 3 \\\\ 4 \\end{pmatrix}$.',
    etape: 'composantes',
  },
  // Point 11
  {
    mot: 'distance',
    formes: ['distances'],
    definition: 'La longueur du segment qui relie deux points. C\'est la norme du vecteur qui les relie.',
    exemple: 'A(1 ; 1) et B(4 ; 5) : AB = 5.',
    etape: 'norme',
    pasDans: ['distance parcourue'],
  },
  {
    mot: 'distance à vol d\'oiseau',
    formes: ['à vol d\'oiseau'],
    definition: 'En ligne droite, du départ à l\'arrivée.',
    exemple: '3 km vers l\'est puis 4 km vers le nord : on est à 5 km du départ à vol d\'oiseau.',
    etape: 'norme',
  },
  {
    mot: 'pas en diagonale',
    definition: 'Un pas qui va en biais d\'une case à la case voisine. Il mesure $\\sqrt{2}$ cases.',
    exemple: 'Un pas vers le nord-ouest : $\\begin{pmatrix} -1 \\\\ 1 \\end{pmatrix}$.',
    etape: 'norme',
  },
  {
    mot: 'réciproque de Pythagore',
    definition: 'Si le carré du plus grand côté est égal à la somme des carrés des deux autres, le triangle est rectangle.',
    exemple: '$AB^2 + AC^2 = 10 + 10 = 20 = BC^2$ : ABC est rectangle en A.',
    etape: 'norme',
  },
  {
    mot: 'isocèle',
    definition: 'Un triangle isocèle a au moins deux côtés de même longueur.',
    exemple: '$AB = AC = \\sqrt{10}$ : ABC est isocèle en A.',
    etape: 'norme',
  },
  {
    mot: 'équilatéral',
    definition: 'Un triangle équilatéral a ses trois côtés de même longueur.',
    exemple: 'Trois côtés de 4 cm.',
    etape: 'norme',
  },
  {
    mot: 'scalène',
    definition: 'Un triangle scalène a trois côtés de longueurs toutes différentes.',
    exemple: 'Des côtés de 3, 4 et 6 cm.',
    etape: 'norme',
  },
  // Point 12
  {
    mot: 'translaté',
    formes: ['translatée'],
    definition: 'Le point obtenu en faisant glisser un point selon un vecteur.',
    exemple: 'Le translaté de A(1 ; 1) par $\\vec{u}\\begin{pmatrix} 4 \\\\ 2 \\end{pmatrix}$ est B(5 ; 3).',
    etape: 'relation',
  },
  {
    mot: 'milieu',
    formes: ['milieux'],
    definition: 'Le point d\'un segment situé à la même distance des deux bouts. Ses coordonnées sont les moyennes de celles des bouts.',
    exemple: 'A(1 ; 1) et B(5 ; 3) : le milieu de [AB] est M(3 ; 2).',
    etape: 'relation',
    pasDans: ['au milieu'],
  },
  {
    mot: 'symétrique',
    definition: 'Le symétrique de A par rapport à B est le point A′ tel que B soit le milieu de [AA′].',
    exemple: 'A(1 ; 2) et B(4 ; 3) donnent A′(7 ; 4).',
    etape: 'relation',
  },
  // Point 13
  {
    mot: 'critère de colinéarité',
    definition: 'Le test $x_u \\cdot y_v - y_u \\cdot x_v = 0$. S\'il est vrai, les deux vecteurs sont colinéaires.',
    exemple: '$2 \\times 3 - 1 \\times 6 = 0$ : $\\begin{pmatrix} 2 \\\\ 1 \\end{pmatrix}$ et $\\begin{pmatrix} 6 \\\\ 3 \\end{pmatrix}$ sont colinéaires.',
    etape: 'colinearite',
  },
  {
    mot: 'produits en croix',
    formes: ['produit en croix'],
    definition: 'Pour deux vecteurs, ce sont $x_u \\cdot y_v$ et $y_u \\cdot x_v$. Ils sont égaux quand les vecteurs sont colinéaires.',
    exemple: 'Pour $\\begin{pmatrix} 2 \\\\ 1 \\end{pmatrix}$ et $\\begin{pmatrix} 6 \\\\ 3 \\end{pmatrix}$ : $2 \\times 3 = 1 \\times 6$.',
    etape: 'colinearite',
  },
  {
    mot: 'base',
    formes: ['bases'],
    definition: 'Deux vecteurs non colinéaires qui servent à écrire tous les autres.',
    exemple: '$(\\vec{AB}\\,;\\,\\vec{AD})$ dans un parallélogramme ABCD.',
    etape: 'colinearite',
  },
  // Point 14
  {
    mot: 'orthogonaux',
    formes: ['orthogonal', 'orthogonale', 'orthogonales'],
    definition: 'Deux vecteurs sont orthogonaux quand ils forment un angle droit.',
    exemple: '$\\vec{AB}\\begin{pmatrix} 3 \\\\ 4 \\end{pmatrix}$ et $\\vec{AC}\\begin{pmatrix} -4 \\\\ 3 \\end{pmatrix}$ sont orthogonaux.',
    etape: 'orthogonalite',
  },
  {
    mot: 'orthogonalité',
    definition: 'Le fait que deux vecteurs forment un angle droit.',
    exemple: 'On teste l\'orthogonalité avec le produit scalaire.',
    etape: 'orthogonalite',
  },
  {
    mot: 'produit scalaire',
    definition: 'Le nombre $x_u \\cdot x_v + y_u \\cdot y_v$. Il est nul exactement quand les deux vecteurs sont orthogonaux.',
    exemple: '$3 \\times (-4) + 4 \\times 3 = 0$.',
    etape: 'orthogonalite',
  },
  {
    mot: 'Pythagore généralisé',
    definition: 'La formule $BC^2 = AB^2 + AC^2 - 2(x_1x_2+y_1y_2)$ : Pythagore, avec un terme en plus.',
    exemple: 'Si le produit scalaire est nul, le terme en plus disparaît : on retrouve Pythagore.',
    etape: 'orthogonalite',
  },
  // Point 15
  {
    mot: 'vecteur directeur',
    formes: ['vecteurs directeurs'],
    definition: 'Un vecteur qui donne la direction d\'une droite. Deux points différents de la droite en donnent un.',
    exemple: '$\\begin{pmatrix} 1 \\\\ 2 \\end{pmatrix}$ pour la droite $y = 2x - 1$.',
    etape: 'directeur',
  },
  // Point 17
  {
    mot: 'résultante',
    definition: 'La somme de plusieurs forces ou de plusieurs vitesses : la force totale.',
    exemple: '50 N et 30 N, à 60° l\'une de l\'autre, donnent une résultante de 70 N.',
    etape: 'applications',
  },
  {
    mot: 'déviation',
    definition: 'L\'angle entre la résultante et l\'un des deux vecteurs.',
    exemple: 'Environ 21,8° par rapport à $\\vec{F_1}$.',
    etape: 'applications',
  },
  {
    mot: 'loi des cosinus',
    formes: ['Al-Kashi'],
    definition: 'Dans un triangle : $a^2 = b^2 + c^2 - 2bc\\cos\\hat{A}$. On l\'appelle aussi Al-Kashi.',
    exemple: 'Elle donne la norme de la résultante de deux forces.',
  },
  {
    mot: 'loi des sinus',
    definition: 'Dans un triangle : $\\dfrac{a}{\\sin \\hat{A}} = \\dfrac{b}{\\sin \\hat{B}} = \\dfrac{c}{\\sin \\hat{C}}$.',
    exemple: 'Elle donne la déviation de la résultante.',
  },
  {
    mot: 'supplémentaires',
    definition: 'Deux angles sont supplémentaires quand leur somme vaut 180°.',
    exemple: 'θ et 180° − θ.',
    etape: 'applications',
  },
  {
    mot: 'direction cardinale',
    definition: 'Une direction donnée avec les points cardinaux : nord, sud, est, ouest.',
    exemple: 'Nord-est.',
    etape: 'applications',
  },
  {
    mot: 'intensité',
    definition: 'La valeur d\'une force, en newtons (N). C\'est la norme du vecteur force.',
    exemple: '$\\|\\vec{F_3}\\| \\approx 106{,}3$ N.',
    etape: 'applications',
  },
  {
    mot: 'équilibre',
    definition: 'Un objet est en équilibre quand les forces qu\'il subit se compensent : leur somme est le vecteur nul.',
    exemple: '$\\vec{F_1} + \\vec{F_2} + \\vec{F_3} = \\vec{0}$.',
    etape: 'applications',
  },
  {
    mot: 'tension',
    definition: 'La force avec laquelle un câble tire.',
    exemple: 'Un câble de pont tire avec une tension de 50 kN.',
    etape: 'applications',
  },
  {
    mot: 'amont',
    definition: 'Le côté d\'où vient le courant d\'une rivière.',
    exemple: 'Pour arriver juste en face, le nageur vise vers l\'amont.',
    etape: 'applications',
  },
  {
    mot: 'aval',
    definition: 'Le côté où va le courant d\'une rivière.',
    exemple: 'Le nageur accoste 30 m en aval.',
    etape: 'applications',
  },
]
