import type { MotDuCours } from '../../types'

/**
 * « Mots du cours » du chapitre 6e (4h) « Géométrie analytique de l'espace » (manuel 4h, chapitre 4). Repris pour
 * l'essentiel du lexique de `5e-6h/geometrie-analytique-espace` (définitions en français facile), limité aux mots que ce
 * chapitre emploie : thèmes `analytique-espace`, `geometrie-analytique`, `espace` et `orthogonalite` de
 * `scripts/lisibilite/vocabulaire-cours.json`. Jamais « produit scalaire », « déterminant » ni « Cramer » (absents du
 * manuel 4h). Paramètres notés comme le manuel : r, s (k pour la droite AB). Rangés par point (`etape` = point où le mot
 * est expliqué ou employé en premier). Voir `.claude/rules/content-authoring.md`, « Français simple et mots du cours ».
 */
export const lexiqueAnalytiqueEspace: MotDuCours[] = [
  // Point 1 : vecteur-directeur
  {
    mot: 'vecteur directeur',
    formes: ['vecteurs directeurs'],
    definition: 'Un vecteur non nul parallèle à une droite (ou à un plan) : il en donne la direction.',
    exemple: '$\\vec{AB}$ est un vecteur directeur de la droite $AB$.',
    etape: 'vecteur-directeur',
  },
  {
    mot: 'colinéaires',
    formes: ['colinéaire'],
    definition: 'Deux vecteurs sont colinéaires quand l\'un est un multiple de l\'autre.',
    exemple: '$\\begin{pmatrix} 4 \\\\ 2 \\\\ -2 \\end{pmatrix} = 2 \\cdot \\begin{pmatrix} 2 \\\\ 1 \\\\ -1 \\end{pmatrix}$ : ces vecteurs sont colinéaires.',
    etape: 'vecteur-directeur',
  },
  {
    mot: 'parallélépipède',
    formes: ['parallélépipèdes'],
    definition: 'Un solide à six faces qui sont des parallélogrammes.',
    exemple: 'Une boîte à chaussures est un parallélépipède droit : un pavé.',
    etape: 'vecteur-directeur',
  },
  // Point 2 : equations-droite
  {
    mot: 'équation vectorielle',
    formes: ['équations vectorielles'],
    definition: 'Une égalité de vecteurs qui décrit tous les points d\'une droite ou d\'un plan.',
    exemple: '$\\vec{AP} = k \\cdot \\vec{AB}$ pour la droite $AB$.',
    etape: 'equations-droite',
  },
  {
    mot: 'paramètre',
    formes: ['paramètres'],
    definition: 'Une lettre qui peut prendre n\'importe quelle valeur réelle, comme $r$ ou $s$ : chaque valeur donne un point.',
    exemple: 'Dans $x = 1 + 2r$, $r$ est le paramètre.',
    etape: 'equations-droite',
  },
  {
    mot: 'équations paramétriques',
    formes: ['équation paramétrique', 'paramétriques'],
    definition: 'Les égalités qui donnent $x$, $y$ et $z$ en fonction d\'un ou de deux paramètres.',
    exemple: '$x = 1 + r$, $y = 1 - 2r$, $z = -3 + r$.',
    etape: 'equations-droite',
  },
  {
    mot: 'équation cartésienne',
    formes: ['équations cartésiennes', 'cartésienne', 'cartésiennes'],
    definition: 'Une équation en $x$, $y$, $z$, sans paramètre. Un plan en a une ; une droite en a deux.',
    exemple: '$x + 2y - 3z - 6 = 0$ est une équation cartésienne de plan.',
    etape: 'equations-droite',
  },
  {
    mot: 'coplanaires',
    formes: ['coplanaire'],
    definition: 'Des points (ou des vecteurs) sont coplanaires quand ils sont dans un même plan.',
    exemple: 'Le point $P$ est dans le plan $ABC$ quand $A$, $B$, $C$ et $P$ sont coplanaires.',
    etape: 'equations-plan',
  },
  // Point 4 : traces-plan
  {
    mot: 'trace',
    formes: ['traces'],
    definition: 'La trace d\'un plan sur un plan du repère est la droite où ces deux plans se coupent.',
    exemple: 'La trace de $4x + 6y + 3z - 12 = 0$ sur $xOy$ est la droite $4x + 6y - 12 = 0$.',
    etape: 'traces-plan',
    pasDans: ['tracer'],
  },
  // Point 5 : vecteur-normal
  {
    mot: 'vecteur normal',
    formes: ['vecteurs normaux'],
    definition: 'Un vecteur non nul orthogonal à tout vecteur d\'un plan.',
    exemple: '$(2\\,;-2\\,;1)$ est un vecteur normal au plan $2x - 2y + z = 18$.',
    etape: 'vecteur-normal',
  },
  {
    mot: 'orthogonal',
    formes: ['orthogonaux', 'orthogonale', 'orthogonales', 'orthogonalité'],
    definition: 'Deux vecteurs non nuls sont orthogonaux quand leurs directions font un angle droit. Deux droites sont orthogonales quand leurs vecteurs directeurs le sont.',
    exemple: '$\\begin{pmatrix} 2 \\\\ -1 \\\\ 1 \\end{pmatrix}$ et $\\begin{pmatrix} 1 \\\\ 1 \\\\ -1 \\end{pmatrix}$ : $2 - 1 - 1 = 0$, ils sont orthogonaux.',
    etape: 'vecteur-normal',
  },
  {
    mot: 'droite perpendiculaire à un plan',
    formes: ['perpendiculaire à un plan', 'perpendiculaire au plan', 'perpendiculaires à un plan'],
    definition: 'Une droite dont un vecteur directeur est un vecteur normal du plan.',
    exemple: 'Une droite verticale est perpendiculaire au plan $xOy$.',
    etape: 'vecteur-normal',
  },
  // Point 6 : droites-orthogonales
  {
    mot: 'droites gauches',
    formes: ['gauches'],
    definition: 'Deux droites de l\'espace qui ne sont pas dans un même plan : elles ne sont ni parallèles, ni sécantes.',
    exemple: 'Dans un pavé, les droites $AB$ et $CG$ sont gauches.',
    etape: 'droites-orthogonales',
    pasDans: ['à gauche', 'de gauche', 'en bas à gauche', 'vers la gauche'],
  },
  {
    mot: 'sécants',
    formes: ['sécant', 'sécante', 'sécantes'],
    definition: 'Deux droites, deux plans ou une droite et un plan sont sécants quand ils se coupent, sans être confondus.',
    exemple: 'Deux plans sécants ont une droite commune.',
    etape: 'droites-orthogonales',
  },
  // Point 7 : parallelisme-orthogonalite
  {
    mot: 'confondus',
    formes: ['confondues', 'confondue', 'confondu'],
    definition: 'Deux droites ou deux plans sont confondus quand ils ont tous leurs points en commun.',
    exemple: '$x + y + z = 1$ et $2x + 2y + 2z = 2$ décrivent deux plans confondus.',
    etape: 'parallelisme-orthogonalite',
  },
  {
    mot: 'parallèles distincts',
    formes: ['parallèles distinctes', 'parallèle et distinct'],
    definition: 'Deux droites (ou deux plans) parallèles qui n\'ont aucun point commun.',
    exemple: '$x + y + z = 1$ et $2x + 2y + 2z = 5$ sont des plans parallèles distincts.',
    etape: 'parallelisme-orthogonalite',
  },
  {
    mot: 'plans perpendiculaires',
    formes: ['plans sont perpendiculaires'],
    definition: 'Deux plans dont les vecteurs normaux sont orthogonaux.',
    exemple: '$x - 2z = 5$ et $2x - 5y + z = 3$ : $2 + 0 - 2 = 0$.',
    etape: 'parallelisme-orthogonalite',
  },
  {
    mot: 'incluse',
    formes: ['inclus', 'incluses'],
    definition: 'Une droite est incluse dans un plan quand tous ses points sont dans ce plan.',
    exemple: 'En remplaçant ses équations dans celle du plan, on trouve $0 = 0$ pour tous les $r$.',
    etape: 'parallelisme-orthogonalite',
  },
  // Point 8 : intersection-deux-plans
  {
    mot: 'droite d\'intersection',
    formes: ['droites d\'intersection'],
    definition: 'La droite commune à deux plans sécants.',
    exemple: 'Le faîtage d\'un toit est la droite d\'intersection de ses deux pans.',
    etape: 'intersection-deux-plans',
  },
  {
    mot: 'point de percée',
    formes: ['points de percée'],
    definition: 'Le point où une droite traverse un plan.',
    exemple: 'La droite $AB$ perce le plan $2x - y + 3z - 2 = 0$ en $(-1\\,;2\\,;2)$.',
    etape: 'intersection-deux-plans',
  },
  {
    mot: 'substitution',
    definition: 'On isole une inconnue dans une équation et on la remplace par son expression dans les autres.',
    exemple: '$y = 1 - r - x$, puis on remplace $y$ dans l\'autre équation.',
    etape: 'intersection-deux-plans',
  },
  // Point 10 : methode-gauss
  {
    mot: 'matrice',
    formes: ['matrices'],
    definition: 'Un tableau de nombres rangés en lignes et en colonnes.',
    exemple: 'La matrice du système a trois lignes, une par équation.',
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
    exemple: 'Dans $2x - y + 3z = 8$, le terme indépendant est $8$.',
    etape: 'methode-gauss',
  },
  {
    mot: 'matrice échelonnée',
    formes: ['matrices échelonnées'],
    definition: 'Une matrice du système avec des zéros sous la diagonale.',
    exemple: 'Un triangle de zéros en bas à gauche.',
    etape: 'methode-gauss',
  },
  {
    mot: 'transformation élémentaire',
    formes: ['transformations élémentaires'],
    definition: 'Une opération sur les lignes qui garde un système équivalent : permuter, multiplier par un réel non nul, ajouter un multiple d\'une autre ligne.',
    exemple: '$L_2 \\leftarrow L_2 - 2L_1$.',
    etape: 'methode-gauss',
  },
  {
    mot: 'systèmes équivalents',
    formes: ['système équivalent'],
    definition: 'Deux systèmes qui ont les mêmes solutions.',
    exemple: 'Chaque transformation élémentaire donne un système équivalent.',
    etape: 'methode-gauss',
  },
  {
    mot: 'méthode de Gauss',
    definition: 'Une méthode de résolution : on combine les lignes de la matrice du système pour faire apparaître des zéros sous la diagonale.',
    exemple: 'Elle donne $S = \\{(-2\\,;3\\,;5)\\}$ pour le système de l\'exploration.',
    etape: 'methode-gauss',
  },
  // Point 11 : interpretation-solutions
  {
    mot: 'impossible',
    definition: 'Un système impossible n\'a aucune solution : $S = \\varnothing$.',
    exemple: 'Une ligne $(0\\ \\ 0\\ \\ 0 \\mid 3)$ donne $0 = 3$.',
    etape: 'interpretation-solutions',
  },
  {
    mot: 'simplement indéterminé',
    definition: 'Un système dont les solutions dépendent d\'un paramètre : les points d\'une droite.',
    exemple: 'Une ligne complète de zéros dans la matrice échelonnée.',
    etape: 'interpretation-solutions',
  },
  {
    mot: 'doublement indéterminé',
    definition: 'Un système dont les solutions dépendent de deux paramètres : les points d\'un plan.',
    exemple: 'Deux lignes complètes de zéros dans la matrice échelonnée.',
    etape: 'interpretation-solutions',
  },
  // Point 12 : problemes
  {
    mot: 'tétraèdre',
    formes: ['tétraèdres'],
    definition: 'Un solide à quatre faces triangulaires.',
    exemple: '$O$, $A(3\\,;0\\,;3)$, $B(3\\,;3\\,;0)$ et $C(0\\,;3\\,;3)$ forment un tétraèdre régulier.',
    etape: 'problemes',
  },
]
