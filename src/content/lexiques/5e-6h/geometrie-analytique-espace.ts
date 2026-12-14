import type { MotDuCours } from '../../types'

/**
 * « Mots du cours » du chapitre 5e (6h) « Géométrie analytique de l'espace » (manuel, p. 360–420). Mots propres au
 * chapitre (thème `analytique-espace` de `scripts/lisibilite/vocabulaire-cours.json` : équations paramétriques et
 * cartésiennes, trace, matrice, déterminant, mineur, cofacteur, systèmes, méthode de Gauss, règle de Cramer…), puis ceux
 * des thèmes `geometrie-analytique` (4e), `espace` (4e), `vecteurs-espace` et `orthogonalite` (5e 6h) employés dans le
 * chapitre. Rangés par point (`etape` = point où le mot est expliqué ou employé en premier). Voir
 * `.claude/rules/content-authoring.md`, « Français simple et mots du cours ».
 */
export const lexiqueGeometrieAnalytiqueEspace: MotDuCours[] = [
  // Point 1 : vecteur-directeur-droite
  {
    mot: 'vecteur directeur',
    formes: ['vecteurs directeurs'],
    definition: 'Un vecteur non nul défini par deux points distincts d\'une droite (ou d\'un plan) : il en donne la direction.',
    exemple: '$\\vec{AB}$ est un vecteur directeur de la droite $(AB)$.',
    etape: 'vecteur-directeur-droite',
  },
  {
    mot: 'équation vectorielle',
    formes: ['équations vectorielles'],
    definition: 'Une égalité de vecteurs qui décrit tous les points d\'une droite ou d\'un plan.',
    exemple: '$\\vec{AP} = \\lambda\\vec{u}$ pour une droite.',
    etape: 'vecteur-directeur-droite',
  },
  {
    mot: 'paramètre',
    formes: ['paramètres'],
    definition: 'Une lettre qui peut prendre n\'importe quelle valeur réelle, comme $\\lambda$ ou $\\mu$ : chaque valeur donne un point. Dans une discussion, c\'est une lettre des coefficients, comme $m$.',
    exemple: 'Dans $x = 2 + 2\\lambda$, le paramètre est $\\lambda$.',
    etape: 'vecteur-directeur-droite',
  },
  {
    mot: 'colinéaires',
    formes: ['colinéaire'],
    definition: 'Deux vecteurs sont colinéaires quand l\'un est un multiple de l\'autre.',
    exemple: '$(2\\,;4\\,;-2)$ et $(1\\,;2\\,;-1)$ sont colinéaires.',
    etape: 'vecteur-directeur-droite',
  },
  {
    mot: 'parallélépipède',
    formes: ['parallélépipèdes'],
    definition: 'Un solide à six faces qui sont des parallélogrammes.',
    exemple: 'Un pavé, une boîte à chaussures.',
    etape: 'vecteur-directeur-droite',
  },
  // Point 2 : equations-parametriques-droite
  {
    mot: 'équations paramétriques',
    formes: ['équation paramétrique', 'paramétriques'],
    definition: 'Les égalités qui donnent $x$, $y$ et $z$ en fonction d\'un ou de deux paramètres.',
    exemple: '$x = 2 + 2\\lambda$, $y = 3 + 2\\lambda$, $z = 9 - 7\\lambda$.',
    etape: 'equations-parametriques-droite',
  },
  {
    mot: 'repère orthonormé',
    formes: ['repère de l\'espace', 'repères orthonormés'],
    definition: 'Trois axes gradués avec la même unité, de même origine, perpendiculaires deux à deux.',
    exemple: 'Les axes $Ox$, $Oy$ et $Oz$.',
    etape: 'equations-parametriques-droite',
  },
  // Point 3 : equations-cartesiennes-droite
  {
    mot: 'équation cartésienne',
    formes: ['équations cartésiennes', 'cartésienne', 'cartésiennes'],
    definition: 'Une équation en $x$, $y$, $z$, sans paramètre. Un plan en a une ; une droite en a deux.',
    exemple: '$14x - 22y + 13z = 39$.',
    etape: 'equations-cartesiennes-droite',
  },
  // Point 4 : equations-plan
  {
    mot: 'couple de vecteurs directeurs',
    definition: 'Deux vecteurs directeurs d\'un plan qui ne sont pas parallèles.',
    exemple: '$\\vec{AB}$ et $\\vec{AC}$, pour trois points $A$, $B$, $C$ non alignés.',
    etape: 'equations-plan',
  },
  {
    mot: 'coplanaires',
    formes: ['coplanaire', 'coplanarité'],
    definition: 'Des points (ou des vecteurs) sont coplanaires quand ils sont dans un même plan.',
    exemple: '$P$ est dans le plan $(ABC)$ quand $\\vec{AP} = \\lambda\\vec{AB} + \\mu\\vec{AC}$.',
    etape: 'equations-plan',
  },
  // Point 5 : equation-cartesienne-plan
  {
    mot: 'forme canonique',
    definition: 'L\'écriture $ax + by + cz = d$ de l\'équation cartésienne d\'un plan.',
    exemple: '$3x + 9y + 4z = 83$.',
    etape: 'equation-cartesienne-plan',
  },
  {
    mot: 'sécants',
    formes: ['sécant', 'sécante', 'sécantes'],
    definition: 'Deux droites, deux plans ou une droite et un plan sont sécants quand ils se coupent, sans être confondus.',
    exemple: 'Deux plans sécants se coupent le long d\'une droite.',
    etape: 'equation-cartesienne-plan',
  },
  {
    mot: 'confondus',
    formes: ['confondues', 'confondue', 'confondu'],
    definition: 'Deux droites ou deux plans sont confondus quand ils ont tous leurs points en commun.',
    exemple: '$2x - y = 1$ et $4x - 2y = 2$ décrivent des droites confondues.',
    etape: 'equation-cartesienne-plan',
  },
  // Point 6 : vecteur-normal
  {
    mot: 'vecteur normal',
    formes: ['vecteurs normaux'],
    definition: 'Un vecteur directeur d\'une droite perpendiculaire à un plan.',
    exemple: '$(3\\,;9\\,;4)$ est normal au plan $3x + 9y + 4z = 83$.',
    etape: 'vecteur-normal',
  },
  {
    mot: 'orthogonal',
    formes: ['orthogonaux', 'orthogonale', 'orthogonales', 'orthogonalité'],
    definition: 'Deux vecteurs non nuls sont orthogonaux quand leurs directions font un angle droit : leur produit scalaire est nul.',
    exemple: '$(1\\,;-2\\,;3)$ et $(1\\,;2\\,;1)$ : $1 - 4 + 3 = 0$.',
    etape: 'vecteur-normal',
  },
  {
    mot: 'produit scalaire',
    formes: ['produits scalaires'],
    definition: 'Le nombre $x_u x_v + y_u y_v + z_u z_v$, dans un repère orthonormé.',
    exemple: '$\\vec{n} \\cdot \\vec{AP} = 0$ pour un point $P$ du plan.',
    etape: 'vecteur-normal',
  },
  {
    mot: 'droite perpendiculaire à un plan',
    formes: ['perpendiculaire à un plan', 'perpendiculaire au plan', 'perpendiculaires à un plan'],
    definition: 'Une droite qui coupe le plan et qui est orthogonale à toutes les droites de ce plan.',
    exemple: 'Un fil à plomb et une table horizontale.',
    etape: 'vecteur-normal',
  },
  // Point 7 : traces-plan
  {
    mot: 'trace',
    formes: ['traces'],
    definition: 'La trace d\'un plan sur un plan du repère est la droite où ces deux plans se coupent.',
    exemple: 'Avec $z = 0$, le plan $4x + 6y + 3z = 12$ laisse la trace $4x + 6y = 12$ sur $xOy$.',
    etape: 'traces-plan',
    pasDans: ['tracer'],
  },
  // Point 8 : matrices-determinants
  {
    mot: 'matrice',
    formes: ['matrices'],
    definition: 'Un tableau de nombres rangés en lignes et en colonnes.',
    exemple: '$\\begin{pmatrix} 1 & 2 \\\\ 3 & 4 \\end{pmatrix}$ est une matrice à deux lignes et deux colonnes.',
    etape: 'matrices-determinants',
  },
  {
    mot: 'genre',
    definition: 'Le genre $p \\times n$ d\'une matrice dit son nombre de lignes $p$ et son nombre de colonnes $n$.',
    exemple: 'Une matrice à $3$ lignes et $4$ colonnes est de genre $3 \\times 4$.',
    etape: 'matrices-determinants',
  },
  {
    mot: 'matrice carrée',
    formes: ['matrices carrées'],
    definition: 'Une matrice qui a autant de lignes que de colonnes.',
    exemple: 'Une matrice $3 \\times 3$.',
    etape: 'matrices-determinants',
  },
  {
    mot: 'ordre',
    definition: 'L\'ordre d\'une matrice carrée est son nombre de lignes (égal à son nombre de colonnes).',
    exemple: 'Une matrice $3 \\times 3$ est d\'ordre $3$.',
    etape: 'matrices-determinants',
    pasDans: ['dans l\'ordre', 'l\'ordre inverse'],
  },
  {
    mot: 'déterminant',
    formes: ['déterminants'],
    definition: 'Un nombre calculé à partir des termes d\'une matrice carrée. On le note $\\det A$.',
    exemple: '$\\begin{vmatrix} 1 & 3 \\\\ 5 & 2 \\end{vmatrix} = 2 - 15 = -13$.',
    etape: 'matrices-determinants',
  },
  {
    mot: 'règle de Sarrus',
    formes: ['Sarrus'],
    definition: 'Pour un déterminant d\'ordre 3 seulement : produits des diagonales qui descendent, moins produits des diagonales qui montent.',
    exemple: '$\\begin{vmatrix} 3 & 0 & 1 \\\\ 4 & 2 & -1 \\\\ 2 & 1 & -2 \\end{vmatrix} = -8 - 1 = -9$.',
    etape: 'matrices-determinants',
  },
  // Point 9 : mineurs-cofacteurs
  {
    mot: 'mineur',
    formes: ['mineurs'],
    definition: 'Le mineur du terme $a_{ij}$ est le déterminant obtenu en supprimant la ligne $i$ et la colonne $j$.',
    exemple: 'Dans $\\begin{pmatrix} 2 & 6 & 3 \\\\ 1 & 4 & 1 \\\\ 0 & 5 & 1 \\end{pmatrix}$, le mineur de $a_{22}$ vaut $2$.',
    etape: 'mineurs-cofacteurs',
  },
  {
    mot: 'cofacteur',
    formes: ['cofacteurs'],
    definition: 'Le cofacteur de $a_{ij}$ vaut $(-1)^{i+j}$ fois son mineur.',
    exemple: 'Mineur $10$ pour $a_{23}$ : cofacteur $-10$.',
    etape: 'mineurs-cofacteurs',
  },
  // Point 13 : intersections
  {
    mot: 'point de percée',
    formes: ['points de percée'],
    definition: 'Le point où une droite traverse un plan.',
    exemple: 'La droite $d$ perce le plan $\\gamma$ en $I\\left(\\dfrac{19}{7}\\,;\\dfrac{22}{7}\\,;-\\dfrac{3}{7}\\right)$.',
    etape: 'intersections',
  },
  {
    mot: 'droites gauches',
    formes: ['gauches'],
    definition: 'Deux droites de l\'espace qui ne sont pas dans un même plan : elles ne sont ni parallèles, ni sécantes.',
    exemple: 'Une arête du sol et une arête verticale qui ne la touche pas, dans un cube.',
    etape: 'intersections',
    pasDans: ['à gauche', 'de gauche', 'en bas à gauche', 'vers la gauche'],
  },
  {
    mot: 'incluse',
    formes: ['inclus', 'incluses'],
    definition: 'Une droite est incluse dans un plan quand tous ses points sont dans ce plan.',
    exemple: 'La droite $\\begin{cases} 5x - 3y + 2z = 5 \\\\ 2x - y - z = 1 \\end{cases}$ est incluse dans $4x - 3y + 7z = 7$.',
    etape: 'intersections',
  },
  {
    mot: 'parallèles distinctes',
    formes: ['parallèles distincts'],
    definition: 'Deux droites (ou deux plans) parallèles qui n\'ont aucun point commun.',
    exemple: '$2x + 3y = -3$ et $2x + 3y = 2$.',
    etape: 'intersections',
  },
  // Point 14 : distances
  {
    mot: 'distance d\'un point à un plan',
    formes: ['distance au plan'],
    definition: 'La plus petite distance entre ce point et un point du plan : on la mesure au pied de la perpendiculaire.',
    exemple: 'La distance de $B(-2\\,;-4\\,;3)$ au plan $2x - y + 2z + 3 = 0$ vaut $3$.',
    etape: 'distances',
  },
  {
    mot: 'distance d\'un point à une droite',
    formes: ['distance à une droite'],
    definition: 'La plus petite distance entre ce point et un point de la droite.',
    exemple: 'La distance de $A(1\\,;1\\,;1)$ à la droite de l\'exemple vaut $\\sqrt{101}$.',
    etape: 'distances',
  },
  {
    mot: 'projection orthogonale',
    formes: ['projeté orthogonal'],
    definition: 'Le pied de la perpendiculaire menée d\'un point à une droite ou à un plan.',
    exemple: '$Q(-4\\,;-3\\,;1)$ est la projection orthogonale de $B$ sur le plan.',
    etape: 'distances',
  },
  {
    mot: 'pied de la perpendiculaire',
    definition: 'Le point où la perpendiculaire menée d\'un point à un plan (ou à une droite) coupe ce plan (ou cette droite).',
    exemple: '$Q(-4\\,;-3\\,;1)$ est le pied de la perpendiculaire au plan issue de $B$.',
    etape: 'distances',
  },
  {
    mot: 'tétraèdre',
    formes: ['tétraèdres'],
    definition: 'Un solide à quatre faces triangulaires.',
    exemple: '$OABC$ avec $A(3\\,;0\\,;3)$, $B(3\\,;3\\,;0)$, $C(0\\,;3\\,;3)$.',
    etape: 'distances',
  },
  // Point 15 : perpendiculaire-commune
  {
    mot: 'perpendiculaire commune',
    formes: ['perpendiculaires communes'],
    definition: 'La droite qui coupe deux droites gauches en faisant un angle droit avec chacune.',
    exemple: 'Elle donne la distance entre les deux droites.',
    etape: 'perpendiculaire-commune',
  },
  {
    mot: 'distance entre deux droites gauches',
    formes: ['distance entre les deux droites', 'distance entre ces droites'],
    definition: 'La longueur du segment de leur perpendiculaire commune, entre les deux droites.',
    exemple: '$\\dfrac{3\\sqrt{5}}{5}$ pour les droites de l\'exemple.',
    etape: 'perpendiculaire-commune',
  },
  // Point 16 : systemes-substitution
  {
    mot: 'système d\'équations linéaires',
    formes: ['systèmes d\'équations linéaires', 'système linéaire', 'systèmes linéaires'],
    definition: 'Plusieurs équations du premier degré à résoudre en même temps.',
    exemple: '$\\begin{cases} x + y + z = 6 \\\\ 2x - y + 3z = 8 \\end{cases}$',
    etape: 'systemes-substitution',
  },
  {
    mot: 'systèmes équivalents',
    formes: ['système équivalent'],
    definition: 'Deux systèmes qui ont le même ensemble de solutions.',
    exemple: 'Multiplier une équation par $2$ donne un système équivalent.',
    etape: 'systemes-substitution',
  },
  {
    mot: 'substitution',
    definition: 'On isole une inconnue dans une équation et on la remplace par son expression dans les autres.',
    exemple: '$x_3 = -12 + 2x_1 + 3x_2$, remplacé dans les deux autres équations.',
    etape: 'systemes-substitution',
  },
  {
    mot: 'impossible',
    definition: 'Un système impossible n\'a aucune solution : $S = \\varnothing$.',
    exemple: '$x + y + z = -1$ et $x + y + z = 7$.',
    etape: 'systemes-substitution',
  },
  {
    mot: 'simplement indéterminé',
    definition: 'Un système dont les solutions dépendent d\'un paramètre : il en a une infinité.',
    exemple: 'Trois plans qui ont une droite commune.',
    etape: 'systemes-substitution',
  },
  {
    mot: 'doublement indéterminé',
    definition: 'Un système dont les solutions dépendent de deux paramètres.',
    exemple: 'Trois équations du même plan.',
    etape: 'systemes-substitution',
  },
  // Point 17 : methode-gauss
  {
    mot: 'méthode de Gauss',
    definition: 'Une méthode de résolution : on combine les lignes de la matrice du système pour faire apparaître des zéros sous la diagonale.',
    exemple: '$L_2 \\leftarrow L_2 - 2L_1$, puis $L_3 \\leftarrow 3L_3 - 4L_2$.',
    etape: 'methode-gauss',
  },
  {
    mot: 'matrice du système',
    definition: 'La matrice des coefficients des inconnues, suivie, après un trait vertical, des termes indépendants.',
    exemple: '$\\left(\\begin{array}{ccc|c} 1 & 1 & 1 & 6 \\\\ 2 & -1 & 3 & 8 \\\\ 2 & -2 & 1 & -5 \\end{array}\\right)$',
    etape: 'methode-gauss',
  },
  {
    mot: 'terme indépendant',
    formes: ['termes indépendants'],
    definition: 'Le nombre sans inconnue d\'une équation, à droite du signe égal.',
    exemple: 'Dans $2x - y + 3z = 8$, c\'est $8$.',
    etape: 'methode-gauss',
  },
  {
    mot: 'matrice échelonnée',
    formes: ['matrices échelonnées'],
    definition: 'Une matrice du système avec des zéros sous la diagonale.',
    exemple: '$\\left(\\begin{array}{ccc|c} 1 & 1 & 1 & 6 \\\\ 0 & -3 & 1 & -4 \\\\ 0 & 0 & -7 & -35 \\end{array}\\right)$',
    etape: 'methode-gauss',
  },
  {
    mot: 'transformation élémentaire',
    formes: ['transformations élémentaires'],
    definition: 'Une opération sur les lignes qui garde un système équivalent : multiplier par un réel non nul, ajouter un multiple d\'une autre ligne, permuter.',
    exemple: '$L_2 \\leftarrow L_2 - 2L_1$.',
    etape: 'methode-gauss',
  },
  {
    mot: 'système rectangulaire',
    formes: ['systèmes rectangulaires', 'rectangulaire'],
    definition: 'Un système qui n\'a pas autant d\'équations que d\'inconnues.',
    exemple: 'Deux équations à trois inconnues.',
    etape: 'methode-gauss',
  },
  // Point 18 : regle-cramer
  {
    mot: 'système de Cramer',
    formes: ['systèmes de Cramer'],
    definition: 'Un système de $n$ équations à $n$ inconnues dont la matrice des coefficients a un déterminant non nul.',
    exemple: '$\\det A = 82 \\neq 0$.',
    etape: 'regle-cramer',
  },
  {
    mot: 'règle de Cramer',
    definition: 'Dans un système de Cramer, chaque inconnue vaut $x_i = \\dfrac{\\det A_i}{\\det A}$.',
    exemple: '$x_2 = \\dfrac{164}{82} = 2$.',
    etape: 'regle-cramer',
  },
  {
    mot: 'droite d\'intersection',
    formes: ['droites d\'intersection'],
    definition: 'La droite commune à deux plans sécants.',
    exemple: 'Trois plans peuvent se couper deux à deux suivant trois droites d\'intersection parallèles.',
    etape: 'interpretation-geometrique',
  },
  // Point 20 : discussion-parametre
  {
    mot: 'discuter',
    formes: ['discussion', 'discute'],
    definition: 'Discuter un système, c\'est dire, selon les valeurs d\'un paramètre, combien il a de solutions, et les donner.',
    exemple: '$m \\neq 1$ : une solution ; $m = 1$ : aucune.',
    etape: 'discussion-parametre',
  },
]
