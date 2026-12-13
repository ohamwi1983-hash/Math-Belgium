import type { MotDuCours } from '../../types'

/**
 * « Mots du cours » du chapitre 5e (6h) « Géométrie vectorielle du plan et de l'espace » (manuel, p. 328–359). Mots propres
 * au chapitre (thème `vecteurs-espace` de `scripts/lisibilite/vocabulaire-cours.json` : repère orthonormé de l'espace, cote,
 * linéairement dépendants, carré scalaire, projection orthogonale, travail moteur ⁄ résistant, composante efficace,
 * inégalité de Cauchy-Schwarz, théorème d'Al Kashi…), puis ceux des thèmes `vecteurs` (4e) et `espace` (4e) employés dans
 * le chapitre. Rangés par point (`etape` = point où le mot est expliqué ou employé en premier). Voir
 * `.claude/rules/content-authoring.md`, « Français simple et mots du cours ».
 */
export const lexiqueGeometrieVectorielle: MotDuCours[] = [
  // Point 1 : repere-espace
  {
    mot: 'repère orthonormé de l\'espace',
    formes: ['repère orthonormé', 'repères orthonormés', 'repère de l\'espace'],
    definition: 'Trois axes gradués avec la même unité, de même origine $O$, perpendiculaires deux à deux.',
    exemple: 'Les axes $Ox$, $Oy$ et $Oz$ : abscisses, ordonnées et cotes.',
    etape: 'repere-espace',
  },
  {
    mot: 'cote',
    formes: ['cotes'],
    definition: 'La troisième coordonnée d\'un point de l\'espace : sa hauteur au-dessus du plan $xOy$.',
    exemple: 'Le point $A(1\\,;2\\,;3)$ a pour cote $3$.',
    etape: 'repere-espace',
  },
  {
    mot: 'plans de coordonnées',
    formes: ['plan de coordonnées'],
    definition: 'Les trois plans $xOy$, $yOz$ et $zOx$, formés par deux axes du repère.',
    exemple: 'Un point du plan $xOy$ a une cote nulle.',
    etape: 'repere-espace',
  },
  {
    mot: 'parallélépipède',
    formes: ['parallélépipèdes', 'parallélépipède rectangle'],
    definition: 'Un solide à six faces qui sont des parallélogrammes ; dans un parallélépipède rectangle, ce sont des rectangles.',
    exemple: 'Un pavé, une boîte à chaussures.',
    etape: 'repere-espace',
  },
  {
    mot: 'perspective cavalière',
    formes: ['cavalière'],
    definition: 'Une façon de dessiner l\'espace : la face avant en vraie grandeur, les arêtes vers le fond en oblique et raccourcies.',
    exemple: 'Les cubes de ce chapitre sont dessinés en perspective cavalière.',
    etape: 'repere-espace',
  },
  {
    mot: 'fuyante',
    formes: ['fuyantes'],
    definition: 'En perspective cavalière, une droite qui part vers le fond, dessinée en oblique.',
    exemple: 'L\'axe $Ox$ est dessiné comme une fuyante.',
    etape: 'repere-espace',
  },
  // Point 2 : vecteurs-espace
  {
    mot: 'vecteur',
    formes: ['vecteurs'],
    definition: 'Un objet qui a une direction, un sens et une longueur, dessiné par une flèche.',
    exemple: '$\\vec{AB}$ va de $A$ à $B$.',
    etape: 'vecteurs-espace',
  },
  {
    mot: 'norme',
    formes: ['normes'],
    definition: 'La longueur d\'un vecteur, notée $\\|\\vec{u}\\|$.',
    exemple: '$\\|\\vec{AB}\\| = |AB|$.',
    etape: 'vecteurs-espace',
  },
  {
    mot: 'origine',
    definition: 'Le point de départ d\'un vecteur, ou le point $O$ commun aux axes d\'un repère.',
    exemple: 'Dans $\\vec{AB}$, l\'origine est $A$.',
    etape: 'vecteurs-espace',
  },
  {
    mot: 'extrémité',
    formes: ['extrémités'],
    definition: 'Le point d\'arrivée d\'un vecteur.',
    exemple: 'Dans $\\vec{AB}$, l\'extrémité est $B$.',
    etape: 'vecteurs-espace',
  },
  {
    mot: 'vecteur nul',
    definition: 'Le vecteur $\\vec{AA}$, noté $\\vec{0}$ : sa norme vaut $0$.',
    exemple: '$\\vec{u} + (-\\vec{u}) = \\vec{0}$.',
    etape: 'vecteurs-espace',
  },
  {
    mot: 'représentant',
    formes: ['représentants'],
    definition: 'Une flèche qui dessine un vecteur à un endroit précis.',
    exemple: '$\\vec{AB}$ et $\\vec{DC}$ sont deux représentants du même vecteur dans un cube.',
    etape: 'vecteurs-espace',
  },
  {
    mot: 'vecteurs opposés',
    formes: ['vecteur opposé', 'opposés', 'opposé', 'opposée'],
    definition: 'Deux vecteurs de même direction, de même norme et de sens contraires.',
    exemple: '$\\vec{AB}$ et $\\vec{BA}$.',
    etape: 'vecteurs-espace',
    pasDans: ['sommet opposé', 'côtés opposés', 'sens opposés'],
  },
  {
    mot: 'translation',
    formes: ['translaté'],
    definition: 'Un glissement de tous les points selon un même vecteur.',
    exemple: '$B$ est l\'image de $A$ par la translation de vecteur $\\vec{AB}$.',
    etape: 'vecteurs-espace',
  },
  // Point 3 : somme-chasles
  {
    mot: 'relation de Chasles',
    formes: ['Chasles'],
    definition: 'La règle $\\vec{AB} + \\vec{BC} = \\vec{AC}$ : une chaîne de vecteurs se réduit au vecteur du premier au dernier point.',
    exemple: '$\\vec{AB} + \\vec{BC} + \\vec{CG} = \\vec{AG}$.',
    etape: 'somme-chasles',
  },
  {
    mot: 'méthode du parallélogramme',
    definition: 'Pour additionner deux vecteurs de même origine, on trace le parallélogramme construit sur eux : la somme est sa diagonale.',
    exemple: '$\\vec{AB} + \\vec{AC} = \\vec{AD}$ si $ABDC$ est un parallélogramme.',
    etape: 'somme-chasles',
  },
  {
    mot: 'associativité',
    formes: ['associative'],
    definition: 'On peut regrouper les termes d\'une somme comme on veut : $(\\vec{u} + \\vec{v}) + \\vec{w} = \\vec{u} + (\\vec{v} + \\vec{w})$.',
    exemple: 'La somme de trois vecteurs s\'écrit sans parenthèses.',
    etape: 'somme-chasles',
  },
  {
    mot: 'commutativité',
    formes: ['commutative'],
    definition: 'L\'ordre ne compte pas : $\\vec{u} + \\vec{v} = \\vec{v} + \\vec{u}$.',
    etape: 'somme-chasles',
  },
  {
    mot: 'télescoper',
    definition: 'Réduire une chaîne de vecteurs qui se suivent en gardant le premier et le dernier point.',
    exemple: '$\\vec{AB} + \\vec{BC} + \\vec{CD} = \\vec{AD}$.',
    etape: 'somme-chasles',
  },
  // Point 4 : produit-reel
  {
    mot: 'réel',
    formes: ['réels'],
    definition: 'Un nombre quelconque : positif, négatif ou nul, entier ou non.',
    exemple: '$-3$, $0$, $\\dfrac{1}{2}$ et $\\sqrt{2}$ sont des réels.',
    etape: 'produit-reel',
  },
  {
    mot: 'distributivité',
    formes: ['distributivités'],
    definition: 'La règle qui permet de développer : $r(\\vec{u} + \\vec{v}) = r\\vec{u} + r\\vec{v}$.',
    exemple: '$2(\\vec{u} - \\vec{v}) = 2\\vec{u} - 2\\vec{v}$.',
    etape: 'produit-reel',
  },
  {
    mot: 'associativité mixte',
    definition: 'La règle $r \\cdot (s \\cdot \\vec{v}) = (r \\cdot s) \\cdot \\vec{v}$, qui mélange nombres et vecteurs.',
    exemple: '$2 \\cdot (3\\vec{v}) = 6\\vec{v}$.',
    etape: 'produit-reel',
  },
  // Point 5 : composantes
  {
    mot: 'composantes',
    formes: ['composante'],
    definition: 'Les trois nombres qui décrivent un vecteur dans un repère de l\'espace, calculés par « arrivée moins départ ».',
    exemple: '$A(1\\,;-1\\,;2)$, $B(2\\,;3\\,;-1)$ : $\\vec{AB}$ a pour composantes $(1\\,;4\\,;-3)$.',
    etape: 'composantes',
    pasDans: ['composante efficace'],
  },
  {
    mot: 'centre de gravité',
    definition: 'Le point où se coupent les trois médianes d\'un triangle, aux deux tiers de chacune en partant du sommet.',
    exemple: 'Ses coordonnées sont les moyennes de celles des trois sommets.',
    etape: 'composantes',
  },
  {
    mot: 'médiane',
    formes: ['médianes'],
    definition: 'Le segment qui joint un sommet d\'un triangle au milieu du côté opposé.',
    exemple: '$[AM\']$, avec $M\'$ milieu de $[BC]$.',
    etape: 'composantes',
  },
  // Point 7 : colinearite-alignement
  {
    mot: 'colinéaires',
    formes: ['colinéaire', 'colinéarité'],
    definition: 'Deux vecteurs sont colinéaires quand l\'un est un multiple de l\'autre : $\\vec{v} = k\\vec{u}$.',
    exemple: '$(1\\,;-3\\,;1)$ et $(2\\,;-6\\,;2)$.',
    etape: 'colinearite-alignement',
  },
  {
    mot: 'vecteur directeur',
    formes: ['vecteurs directeurs'],
    definition: 'Un vecteur défini par deux points distincts d\'une droite : il donne la direction de cette droite.',
    exemple: '$\\vec{AG}$ est un vecteur directeur de la diagonale $(AG)$ d\'un cube.',
    etape: 'colinearite-alignement',
  },
  // Point 8 : coplanarite
  {
    mot: 'coplanaires',
    formes: ['coplanaire', 'coplanarité'],
    definition: 'Des points ou des vecteurs coplanaires sont dans un même plan, ou peuvent y être dessinés.',
    exemple: '$\\vec{AD} = r\\vec{AB} + s\\vec{AC}$ : $A$, $B$, $C$, $D$ sont coplanaires.',
    etape: 'coplanarite',
  },
  {
    mot: 'linéairement dépendants',
    formes: ['linéairement indépendants', 'linéairement dépendant'],
    definition: 'Trois vecteurs sont linéairement dépendants quand l\'un s\'écrit avec les deux autres. Sinon, ils sont linéairement indépendants.',
    exemple: '$\\vec{w} = 2\\vec{u} - \\vec{v}$ : $\\vec{u}$, $\\vec{v}$, $\\vec{w}$ sont linéairement dépendants.',
    etape: 'coplanarite',
  },
  {
    mot: 'décomposer',
    formes: ['décomposition', 'décompose'],
    definition: 'Écrire un vecteur comme une somme de multiples de vecteurs donnés.',
    exemple: '$\\vec{u} = 3\\vec{v} + 2\\vec{w} + 3\\vec{t}$.',
    etape: 'coplanarite',
  },
  {
    mot: 'sécantes',
    formes: ['sécante', 'sécants'],
    definition: 'Deux droites sécantes se coupent en un seul point.',
    exemple: '$(AB)$ et $(CD)$ se coupent en $E$.',
    etape: 'coplanarite',
  },
  {
    mot: 'incluse',
    formes: ['inclus'],
    definition: 'Une droite incluse dans un plan a tous ses points dans ce plan.',
    exemple: 'La parallèle à $(AC)$ menée par un point du plan $(ABC)$ est incluse dans ce plan.',
    etape: 'coplanarite',
  },
  {
    mot: 'losange',
    definition: 'Un parallélogramme qui a deux côtés voisins de même longueur.',
    exemple: 'Le quadrilatère $HIBJ$ du cube d\'arête $4$.',
    etape: 'coplanarite',
  },
  // Point 9 : travail-force
  {
    mot: 'travail',
    formes: ['travaux'],
    definition: 'L\'énergie qu\'une force donne à un objet qui se déplace, ou qu\'elle lui enlève. Il se mesure en joules.',
    exemple: '$W = F \\cdot d \\cdot \\cos\\theta$.',
    etape: 'travail-force',
    pasDans: ['au travail'],
  },
  {
    mot: 'travail moteur',
    definition: 'Un travail positif : la force aide le mouvement.',
    exemple: 'Un tracteur qui tire sa remorque.',
    etape: 'travail-force',
  },
  {
    mot: 'travail résistant',
    definition: 'Un travail négatif : la force freine le mouvement.',
    exemple: 'Les freins d\'un vélo dans une descente.',
    etape: 'travail-force',
  },
  {
    mot: 'composante efficace',
    definition: 'La partie d\'une force qui agit le long du déplacement : $F\\cos\\theta$.',
    exemple: 'Un cheval tire à $30^\\circ$ des rails : seule $F\\cos 30^\\circ$ fait avancer le wagonnet.',
    etape: 'travail-force',
  },
  {
    mot: 'joule',
    formes: ['joules'],
    definition: 'L\'unité de travail et d\'énergie, notée J : $1$ J $= 1$ N $\\cdot$ m.',
    exemple: 'Soulever $1$ kg de $1$ m demande environ $9{,}81$ J.',
    etape: 'travail-force',
  },
  {
    mot: 'newton',
    formes: ['newtons'],
    definition: 'L\'unité de force, notée N.',
    exemple: 'Le poids d\'une masse de $1$ kg vaut environ $9{,}81$ N.',
    etape: 'travail-force',
  },
  // Point 10 : produit-scalaire
  {
    mot: 'produit scalaire',
    formes: ['produits scalaires'],
    definition: 'Le nombre $\\vec{u} \\cdot \\vec{v} = \\|\\vec{u}\\| \\cdot \\|\\vec{v}\\| \\cdot \\cos\\theta$, où $\\theta$ est l\'angle entre les deux vecteurs.',
    exemple: '$\\|\\vec{u}\\| = 3$, $\\|\\vec{v}\\| = 2$, $\\theta = 60^\\circ$ : $\\vec{u} \\cdot \\vec{v} = 3$.',
    etape: 'produit-scalaire',
  },
  {
    mot: 'angle entre deux vecteurs',
    formes: ['angle entre les vecteurs', 'angle entre les deux vecteurs'],
    definition: 'L\'angle, entre $0^\\circ$ et $180^\\circ$, formé par deux vecteurs dessinés à partir d\'un même point.',
    exemple: 'Entre $\\vec{AB}$ et $\\vec{AC}$, c\'est l\'angle $\\widehat{BAC}$.',
    etape: 'produit-scalaire',
  },
  {
    mot: 'scalaire',
    definition: 'Un nombre réel, par opposition à un vecteur.',
    exemple: 'Le produit scalaire donne un scalaire.',
    etape: 'produit-scalaire',
    pasDans: ['produit scalaire', 'carré scalaire', 'produits scalaires', 'carrés scalaires'],
  },
  // Point 11 : projection-orthogonale
  {
    mot: 'projection orthogonale',
    formes: ['projeté orthogonal', 'projeté', 'projetés'],
    definition: 'La projection orthogonale d\'un point $C$ sur une droite est le pied de la perpendiculaire à cette droite menée par $C$.',
    exemple: '$\\vec{AB} \\cdot \\vec{AC} = \\vec{AB} \\cdot \\vec{AE}$, avec $E$ projection orthogonale de $C$ sur $(AB)$.',
    etape: 'projection-orthogonale',
  },
  {
    mot: 'tétraèdre',
    formes: ['tétraèdre régulier'],
    definition: 'Un solide à quatre faces triangulaires ; il est régulier si ses quatre faces sont des triangles équilatéraux.',
    exemple: 'La molécule de méthane a la forme d\'un tétraèdre régulier.',
    etape: 'projection-orthogonale',
  },
  // Point 12 : proprietes-produit-scalaire
  {
    mot: 'carré scalaire',
    formes: ['carrés scalaires'],
    definition: 'Le produit scalaire d\'un vecteur par lui-même : $\\vec{u}^{\\,2} = \\vec{u} \\cdot \\vec{u} = \\|\\vec{u}\\|^2$.',
    exemple: 'Si $\\|\\vec{u}\\| = 3$, alors $\\vec{u}^{\\,2} = 9$.',
    etape: 'proprietes-produit-scalaire',
  },
  {
    mot: 'symétrie',
    definition: 'Ici, la règle $\\vec{u} \\cdot \\vec{v} = \\vec{v} \\cdot \\vec{u}$ : l\'ordre ne compte pas.',
    etape: 'proprietes-produit-scalaire',
  },
  {
    mot: 'inégalité de Cauchy-Schwarz',
    formes: ['Cauchy-Schwarz'],
    definition: 'La valeur absolue d\'un produit scalaire ne dépasse jamais le produit des normes : $|\\vec{u} \\cdot \\vec{v}| \\leq \\|\\vec{u}\\| \\cdot \\|\\vec{v}\\|$.',
    exemple: 'Avec des normes $3$ et $2$, le produit scalaire est entre $-6$ et $6$.',
    etape: 'proprietes-produit-scalaire',
  },
  // Point 15 : vecteurs-orthogonaux
  {
    mot: 'orthogonaux',
    formes: ['orthogonal', 'orthogonale', 'orthogonales', 'orthogonalité'],
    definition: 'Deux vecteurs orthogonaux ont un produit scalaire nul : non nuls, ils forment un angle droit.',
    exemple: '$(3\\,;1\\,;1)$ et $(1\\,;2\\,;-5)$ : $3 + 2 - 5 = 0$.',
    etape: 'vecteurs-orthogonaux',
    pasDans: ['projection orthogonale', 'projeté orthogonal'],
  },
  // Point 16 : al-kashi
  {
    mot: 'théorème d\'Al Kashi',
    formes: ['Al Kashi', 'loi des cosinus'],
    definition: 'Dans un triangle, $a^2 = b^2 + c^2 - 2bc\\cos\\widehat{A}$ : un théorème de Pythagore pour tous les triangles.',
    exemple: 'Avec $\\widehat{A} = 90^\\circ$, on retrouve Pythagore.',
    etape: 'al-kashi',
  },
  {
    mot: 'résultante',
    definition: 'La force totale obtenue en additionnant plusieurs forces.',
    exemple: 'Deux forces de $50$ N et $30$ N à $60^\\circ$ : une résultante de $70$ N.',
    etape: 'al-kashi',
  },
  // Point 17 : applications-geometriques
  {
    mot: 'théorème de la médiane',
    definition: 'Si $M$ est le milieu de $[BC]$ : $|AB|^2 + |AC|^2 = 2|AM|^2 + \\dfrac{|BC|^2}{2}$.',
    etape: 'applications-geometriques',
  },
  {
    mot: 'sphère',
    definition: 'L\'ensemble des points de l\'espace situés à une même distance d\'un centre.',
    exemple: 'La sphère de diamètre $[AB]$ a pour centre le milieu de $[AB]$.',
    etape: 'applications-geometriques',
  },
  {
    mot: 'hauteur',
    formes: ['hauteurs'],
    definition: 'Dans un triangle, la droite issue d\'un sommet et perpendiculaire au côté opposé.',
    exemple: 'Les trois hauteurs d\'un triangle se coupent en un point.',
    etape: 'applications-geometriques',
    pasDans: ['à quelle hauteur', 'sa hauteur', 'même hauteur'],
  },
]
