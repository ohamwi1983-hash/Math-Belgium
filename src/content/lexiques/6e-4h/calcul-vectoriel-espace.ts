import type { MotDuCours } from '../../types'

/**
 * « Mots du cours » du chapitre 6e (4h) « Calcul vectoriel dans l'espace » (manuel 4h, chapitre 3). Repris pour
 * l'essentiel du lexique de `5e-6h/geometrie-vectorielle` (définitions en français facile), limité aux mots que ce
 * chapitre emploie : thèmes `vecteurs`, `espace` et `vecteurs-espace` de `scripts/lisibilite/vocabulaire-cours.json`.
 * Jamais « produit scalaire » (le manuel 4h ne prononce pas ce mot). Le mot « cote » est repéré sans accents : le texte
 * du chapitre n'emploie donc jamais « côté » (on dit « arête », « segment »…). Rangés par point (`etape` = point où le
 * mot est expliqué ou employé en premier). Voir `.claude/rules/content-authoring.md`, « Français simple et mots du cours ».
 */
export const lexiqueCalculVectorielEspace: MotDuCours[] = [
  // Point 1 : repere
  {
    mot: 'repère orthonormé de l\'espace',
    formes: ['repère orthonormé', 'repères orthonormés', 'repère de l\'espace'],
    definition: 'Trois axes gradués avec la même unité, de même origine $O$, perpendiculaires deux à deux.',
    exemple: 'Les axes $Ox$, $Oy$ et $Oz$ : abscisses, ordonnées et cotes.',
    etape: 'repere',
  },
  {
    mot: 'cote',
    formes: ['cotes'],
    definition: 'La troisième coordonnée d\'un point de l\'espace : sa hauteur au-dessus du plan $xOy$.',
    exemple: 'Le point $A(2\\,;3\\,;1)$ a pour cote $1$.',
    etape: 'repere',
  },
  {
    mot: 'plans de coordonnées',
    formes: ['plan de coordonnées'],
    definition: 'Les trois plans $xOy$ (horizontal), $yOz$ (frontal) et $zOx$ (vertical), formés par deux axes du repère.',
    exemple: 'Un point du plan $xOy$ a une cote nulle.',
    etape: 'repere',
  },
  {
    mot: 'origine',
    formes: ['origines'],
    definition: 'Le point de départ : celui d\'un repère (le point $O$, où les axes se coupent) ou celui d\'un vecteur.',
    exemple: 'L\'origine du vecteur $\\vec{AB}$ est le point $A$.',
    etape: 'repere',
  },
  {
    mot: 'perspective cavalière',
    formes: ['cavalière'],
    definition: 'Une façon de dessiner l\'espace : la face avant en vraie grandeur, les arêtes vers le fond en oblique et raccourcies.',
    exemple: 'Les cubes de ce chapitre sont dessinés en perspective cavalière.',
    etape: 'repere',
  },
  {
    mot: 'fuyante',
    formes: ['fuyantes'],
    definition: 'En perspective cavalière, une droite qui part vers le fond, dessinée en oblique.',
    exemple: 'L\'axe $Ox$ est dessiné comme une fuyante.',
    etape: 'repere',
  },
  {
    mot: 'parallélépipède',
    formes: ['parallélépipèdes', 'parallélépipède rectangle'],
    definition: 'Un solide à six faces qui sont des parallélogrammes ; dans un parallélépipède rectangle, ce sont des rectangles.',
    exemple: 'Un pavé, une boîte à chaussures, une valise.',
    etape: 'repere',
  },
  // Point 3 : vecteurs
  {
    mot: 'vecteur',
    formes: ['vecteurs'],
    definition: 'Un objet qui a une direction, un sens et une longueur, dessiné par une flèche.',
    exemple: '$\\vec{AB}$ va de $A$ à $B$.',
    etape: 'vecteurs',
  },
  {
    mot: 'norme',
    formes: ['normes'],
    definition: 'La longueur d\'un vecteur. Elle est toujours positive ou nulle.',
    exemple: '$\\|\\vec{AB}\\| = |AB|$.',
    etape: 'vecteurs',
  },
  {
    mot: 'extrémité',
    formes: ['extrémités'],
    definition: 'Le point d\'arrivée d\'un vecteur.',
    exemple: 'L\'extrémité du vecteur $\\vec{AB}$ est le point $B$.',
    etape: 'vecteurs',
  },
  {
    mot: 'vecteur nul',
    definition: 'Le vecteur $\\vec{AA}$, de longueur $0$, noté $\\vec{0}$.',
    exemple: '$\\vec{AB} + \\vec{BA} = \\vec{0}$.',
    etape: 'vecteurs',
  },
  {
    mot: 'représentant',
    formes: ['représentants'],
    definition: 'Une flèche qui dessine un vecteur à partir d\'un point choisi.',
    exemple: 'Dans un cube, $\\vec{AB}$ et $\\vec{EF}$ sont deux représentants du même vecteur.',
    etape: 'vecteurs',
  },
  {
    mot: 'relation de Chasles',
    formes: ['Chasles'],
    definition: 'La règle $\\vec{AB} + \\vec{BC} = \\vec{AC}$ : mettre deux vecteurs bout à bout.',
    exemple: 'Dans un cube, $\\vec{AB} + \\vec{BF} = \\vec{AF}$.',
    etape: 'vecteurs',
  },
  {
    mot: 'méthode du parallélogramme',
    definition: 'Pour additionner deux vecteurs de même origine, on construit le parallélogramme bâti sur eux : la somme est sa diagonale.',
    exemple: '$\\vec{AB} + \\vec{AC} = \\vec{AD}$ quand $ABDC$ est un parallélogramme.',
    etape: 'vecteurs',
  },
  // Point 4 : colineaires-coplanaires
  {
    mot: 'colinéaires',
    formes: ['colinéaire', 'colinéarité'],
    definition: 'Deux vecteurs non nuls sont colinéaires quand l\'un est égal à l\'autre multiplié par un réel : ils ont la même direction.',
    exemple: '$\\begin{pmatrix} 2 \\\\ -6 \\\\ 2 \\end{pmatrix} = 2 \\cdot \\begin{pmatrix} 1 \\\\ -3 \\\\ 1 \\end{pmatrix}$.',
    etape: 'colineaires-coplanaires',
  },
  {
    mot: 'linéairement dépendants',
    formes: ['linéairement dépendant'],
    definition: 'Des vecteurs dont l\'un s\'écrit avec les autres. Deux vecteurs non nuls linéairement dépendants sont colinéaires.',
    exemple: '$\\vec{v} = 3\\vec{u}$ : $\\vec{u}$ et $\\vec{v}$ sont linéairement dépendants.',
    etape: 'colineaires-coplanaires',
  },
  {
    mot: 'coplanaires',
    formes: ['coplanaire'],
    definition: 'Des points ou des vecteurs qui tiennent dans un même plan.',
    exemple: 'Trois points sont toujours coplanaires ; quatre points, pas forcément.',
    etape: 'colineaires-coplanaires',
  },
  {
    mot: 'sécantes',
    formes: ['sécante', 'sécants', 'sécant'],
    definition: 'Deux droites sécantes se coupent en un seul point.',
    exemple: 'Deux droites sécantes déterminent un plan.',
    etape: 'colineaires-coplanaires',
  },
  {
    mot: 'tétraèdre',
    formes: ['tétraèdres'],
    definition: 'Un solide à quatre faces triangulaires : une pyramide à base triangulaire.',
    exemple: 'Le tétraèdre $SABC$ a pour sommets $S$, $A$, $B$ et $C$.',
    etape: 'colineaires-coplanaires',
  },
  // Point 5 : composantes
  {
    mot: 'composantes',
    formes: ['composante'],
    definition: 'Les trois nombres qui décrivent un vecteur dans un repère : les coordonnées du point $M$ quand le vecteur vaut $\\vec{OM}$.',
    exemple: '$\\vec{AB}\\begin{pmatrix} 1 \\\\ 4 \\\\ -3 \\end{pmatrix}$ a pour composantes $1$, $4$ et $-3$.',
    etape: 'composantes',
  },
  // Point 8 : orthogonaux
  {
    mot: 'orthogonaux',
    formes: ['orthogonal', 'orthogonalité'],
    definition: 'Deux vecteurs non nuls sont orthogonaux quand, dessinés à partir d\'un même point, ils forment un angle droit.',
    exemple: '$\\begin{pmatrix} 3 \\\\ 1 \\\\ 1 \\end{pmatrix}$ et $\\begin{pmatrix} 1 \\\\ 2 \\\\ -5 \\end{pmatrix}$ : $3 + 2 - 5 = 0$.',
    etape: 'orthogonaux',
  },
]
