/**
 * Banque vrai/faux du quiz 64gen56 « Géométrie analytique de l'espace » (6e (4h), chantier GÉNÉRATEURS B du 14/12/2026).
 * Banque PROPRE, triée et réécrite depuis celle de 56gen176 (5e (6h)) : matière du manuel 4h seulement — jamais de
 * matrice comme objet d'étude, de déterminant, de règle de Cramer, de distance ni de « produit scalaire » (le manuel écrit
 * aa′ + bb′ + cc′ = 0). Un thème par partie de la synthèse (droites, plans et traces, vecteur normal, parallélisme et
 * orthogonalité, intersection de plans et positions de trois plans, méthode de Gauss et interprétation) plus les pièges
 * classiques ; paramètres r et s comme le manuel. Sources : exercices 7 (a, b, c) et 8 (a à i) du manuel, synthèses 1 à 12,
 * reprises de 56gen176 réécrites.
 *
 * Règle `.claude/rules/quiz-generators.md` : VÉRIFICATION RAPIDE (reconnaître une propriété, lire un coefficient, un
 * produit de deux nombres, remplacer un point dans une équation simple), jamais un calcul à plusieurs étapes. Chaque
 * affirmation chiffrée est recalculée par `scripts/verif-6e4h/ch4-B-collecteur.ts` (84 affirmations, 12 par thème, au plus
 * 7 d'une même réponse).
 *
 * Notation : chaînes `RichText` — `$…$` = KaTeX en ligne. Français simple : phrases courtes.
 */
import type { QuestionVraiFaux5e, VarianteQuizAnalytiqueEspace64 } from "./core/quizAnalytiqueEspace64.types";

const DROITE_L = "\\begin{cases}x=2+r\\\\y=-2r\\\\z=-1+3r\\end{cases}";

export const BANQUE_QUIZ_ANALYTIQUE_ESPACE_64: Record<VarianteQuizAnalytiqueEspace64, QuestionVraiFaux5e[]> = {
  droites: [
    { enonce: "Une droite de l'espace est déterminée par un point et un vecteur directeur.", reponse: true, justification: "C'est l'équation vectorielle $\\overrightarrow{AP}=r\\,\\vec{u}$." },
    { enonce: "Tout multiple non nul d'un vecteur directeur d'une droite est encore un vecteur directeur de cette droite.", reponse: true, justification: "Il a la même direction que la droite." },
    { enonce: "Le vecteur nul peut être un vecteur directeur d'une droite.", reponse: false, justification: "Un vecteur directeur est défini par deux points distincts de la droite : il n'est jamais nul." },
    { enonce: `La droite $d\\equiv ${DROITE_L}$ passe par le point $(2\\,;0\\,;-1)$.`, reponse: true, justification: "Pour r = 0, on obtient $(2\\,;0\\,;-1)$." },
    { enonce: `La droite $d\\equiv ${DROITE_L}$ a pour vecteur directeur $\\begin{pmatrix}2\\\\0\\\\-1\\end{pmatrix}$.`, reponse: false, justification: "Le vecteur directeur est formé des coefficients de r : $\\begin{pmatrix}1\\\\-2\\\\3\\end{pmatrix}$." },
    { enonce: "Dans l'espace, une droite peut être décrite par une seule équation cartésienne $ax+by+cz=d$.", reponse: false, justification: "Une telle équation décrit un plan ; une droite demande deux équations (deux plans sécants)." },
    { enonce: "Le système $\\begin{cases}x=1\\\\y=1\\end{cases}$ décrit une droite parallèle à l'axe $Oz$.", reponse: true, justification: "x et y sont fixés, z est libre : la droite a pour vecteur directeur $\\begin{pmatrix}0\\\\0\\\\1\\end{pmatrix}$." },
    { enonce: "Dans l'espace, l'équation $x=0$ décrit l'axe $Oy$.", reponse: false, justification: "Une seule équation décrit un plan : $x=0$ est le plan $yOz$." },
    { enonce: "La droite $\\dfrac{x-1}{2}=\\dfrac{y+3}{5}=\\dfrac{z}{-1}$ passe par le point $(1\\,;-3\\,;0)$.", reponse: true, justification: "Les trois numérateurs sont nuls en ce point." },
    { enonce: "La droite $\\dfrac{x-1}{2}=\\dfrac{y+3}{5}=\\dfrac{z}{-1}$ passe par le point $(1\\,;3\\,;0)$.", reponse: false, justification: "En ce point, $\\dfrac{y+3}{5}=\\dfrac{6}{5}$ alors que les deux autres rapports valent 0." },
    { enonce: "Le système $\\begin{cases}2x-4y+3z-1=0\\\\3x-6y+4{,}5z+7=0\\end{cases}$ est un système d'équations cartésiennes d'une droite.", reponse: false, justification: "Les coefficients sont proportionnels (× 1,5) mais pas les termes indépendants : ce sont deux plans parallèles distincts, sans droite commune." },
    { enonce: "La droite AB, avec $A(1\\,;2\\,;3)$ et $B(3\\,;2\\,;5)$, a pour vecteur directeur $\\begin{pmatrix}1\\\\0\\\\1\\end{pmatrix}$.", reponse: true, justification: "$\\overrightarrow{AB}=\\begin{pmatrix}2\\\\0\\\\2\\end{pmatrix}=2\\begin{pmatrix}1\\\\0\\\\1\\end{pmatrix}$." },
  ],
  plans: [
    { enonce: "Un plan de l'espace a une seule équation cartésienne.", reponse: false, justification: "Toute équation obtenue en multipliant par un réel non nul décrit le même plan." },
    { enonce: "Les équations $x+2y-z=3$ et $2x+4y-2z=6$ décrivent le même plan.", reponse: true, justification: "La seconde est la première multipliée par 2." },
    { enonce: "Un plan est déterminé par un point et deux vecteurs directeurs non colinéaires.", reponse: true, justification: "C'est l'équation vectorielle $\\overrightarrow{AP}=r\\,\\vec{u}+s\\,\\vec{v}$." },
    { enonce: "Trois points distincts quelconques déterminent toujours un plan.", reponse: false, justification: "Il faut qu'ils ne soient pas alignés : trois points alignés sont dans une infinité de plans." },
    { enonce: "Toute équation $ax+by+cz+d=0$, avec a, b, c non tous nuls, est l'équation d'un plan.", reponse: true, justification: "C'est la forme de l'équation cartésienne d'un plan." },
    { enonce: "L'équation $0x+0y+0z=5$ est l'équation d'un plan.", reponse: false, justification: "a, b et c sont tous nuls : aucun point ne la vérifie." },
    { enonce: "Le point $(1\\,;1\\,;4)$ appartient au plan $x+y+z=6$.", reponse: true, justification: "$1+1+4=6$." },
    { enonce: "Le plan $z=2$ est parallèle au plan $xOz$.", reponse: false, justification: "Tous ses points ont la même cote 2 : il est parallèle au plan $xOy$." },
    { enonce: "Le plan $4x+3z=12$ est parallèle à l'axe $Oy$.", reponse: true, justification: "Le coefficient de y est nul : le vecteur $\\begin{pmatrix}0\\\\1\\\\0\\end{pmatrix}$ est un vecteur directeur du plan." },
    { enonce: "Le plan $4x+6y+3z=12$ coupe l'axe $Oy$ au point $(0\\,;3\\,;0)$.", reponse: false, justification: "Avec x = z = 0 : 6y = 12, donc y = 2 : le point est $(0\\,;2\\,;0)$." },
    { enonce: "Le plan $3x+2y+2z=6$ coupe l'axe $Ox$ au point $(2\\,;0\\,;0)$.", reponse: true, justification: "Avec y = z = 0 : 3x = 6, donc x = 2." },
    { enonce: "Le plan $x+\\dfrac{y}{3}-\\dfrac{z}{2}=1$ coupe l'axe $Oz$ au point $(0\\,;0\\,;2)$.", reponse: false, justification: "Avec x = y = 0 : $-\\dfrac{z}{2}=1$, donc z = −2 : le point est $(0\\,;0\\,;-2)$." },
  ],
  vecteurNormal: [
    { enonce: "Le vecteur $\\begin{pmatrix}a\\\\b\\\\c\\end{pmatrix}$ est un vecteur directeur du plan $ax+by+cz=d$.", reponse: false, justification: "C'est un vecteur normal : il est orthogonal à tous les vecteurs directeurs du plan." },
    { enonce: "Si $\\pi\\equiv ax+by+cz=d$ (a, b et c non tous nuls), alors le vecteur $\\begin{pmatrix}a\\\\b\\\\c\\end{pmatrix}$ est normal au plan π.", reponse: true, justification: "Les coefficients de x, y et z donnent un vecteur normal (le second membre ne change rien)." },
    { enonce: "« $\\vec{n}$ est normal au plan π » signifie que $\\vec{n}$ est un vecteur directeur d'une droite parallèle à π.", reponse: false, justification: "$\\vec{n}$ est un vecteur directeur d'une droite perpendiculaire à π." },
    { enonce: "Un vecteur normal à un plan est orthogonal à tous les vecteurs directeurs de ce plan.", reponse: true, justification: "C'est la définition d'un vecteur normal." },
    { enonce: "Le vecteur $\\begin{pmatrix}2\\\\-1\\\\3\\end{pmatrix}$ est normal au plan $2x-y+3z=7$.", reponse: true, justification: "Ce sont les coefficients de x, y et z." },
    { enonce: "Le vecteur $\\begin{pmatrix}4\\\\2\\\\6\\end{pmatrix}$ est normal au plan $2x-y+3z=7$.", reponse: false, justification: "Ce n'est pas un multiple de $\\begin{pmatrix}2\\\\-1\\\\3\\end{pmatrix}$ : le double serait $\\begin{pmatrix}4\\\\-2\\\\6\\end{pmatrix}$." },
    { enonce: "Le plan passant par $A(2\\,;5\\,;8)$ et de vecteur normal $\\begin{pmatrix}3\\\\9\\\\4\\end{pmatrix}$ a pour équation $3x+9y+4z=83$.", reponse: true, justification: "$3\\cdot 2+9\\cdot 5+4\\cdot 8=6+45+32=83$." },
    { enonce: "Le plan passant par $A(1\\,;0\\,;2)$ et de vecteur normal $\\begin{pmatrix}1\\\\1\\\\1\\end{pmatrix}$ a pour équation $x+y+z=0$.", reponse: false, justification: "Le membre de droite vaut $1+0+2=3$ : $x+y+z=3$." },
    { enonce: "Le plan passant par $A(2\\,;-1\\,;-1)$ et de vecteur normal $\\begin{pmatrix}1\\\\0\\\\1\\end{pmatrix}$ a pour équation $x+z=1$.", reponse: true, justification: "$1\\cdot 2+0\\cdot(-1)+1\\cdot(-1)=1$." },
    { enonce: "Deux plans qui ont des vecteurs normaux colinéaires sont confondus.", reponse: false, justification: "Ils sont parallèles ; confondus seulement si toute l'équation est proportionnelle." },
    { enonce: "Le vecteur $\\begin{pmatrix}1\\\\2\\\\-2\\end{pmatrix}$ est un vecteur directeur du plan $2x-y=5$.", reponse: true, justification: "Un vecteur normal est $\\begin{pmatrix}2\\\\-1\\\\0\\end{pmatrix}$ et $2\\cdot 1-1\\cdot 2+0\\cdot(-2)=0$ : le vecteur est orthogonal au vecteur normal." },
    { enonce: "Le vecteur $\\begin{pmatrix}3\\\\0\\\\0\\end{pmatrix}$ est normal au plan $z=3$.", reponse: false, justification: "Le plan $0x+0y+1z=3$ a pour vecteur normal $\\begin{pmatrix}0\\\\0\\\\1\\end{pmatrix}$." },
  ],
  positions: [
    { enonce: "Deux droites sont parallèles si elles ont un même vecteur directeur.", reponse: true, justification: "Deux droites sont parallèles quand leurs vecteurs directeurs sont colinéaires." },
    { enonce: "Deux plans sont parallèles si un vecteur directeur de l'un est un vecteur directeur de l'autre.", reponse: false, justification: "Il faut une même PAIRE de vecteurs directeurs non colinéaires : deux plans sécants ont aussi un vecteur directeur commun." },
    { enonce: "Deux plans sont perpendiculaires si un vecteur normal à l'un est un vecteur directeur de l'autre.", reponse: true, justification: "Le second plan contient alors une droite perpendiculaire au premier." },
    { enonce: "Deux plans sont perpendiculaires si un vecteur normal à l'un est orthogonal à un vecteur normal à l'autre.", reponse: true, justification: "Dans un repère orthonormé : $aa'+bb'+cc'=0$." },
    { enonce: "Une droite est perpendiculaire à un plan si un vecteur directeur de la droite est un vecteur normal au plan.", reponse: true, justification: "C'est la traduction vectorielle de « droite perpendiculaire à un plan »." },
    { enonce: "Deux droites parallèles à un même plan sont parallèles.", reponse: false, justification: "Elles peuvent être sécantes ou gauches : deux droites d'un plan parallèle à π ne sont pas forcément parallèles." },
    { enonce: "Si une droite $d_1$ est orthogonale à une droite $d_2$ d'un plan π, alors elle est orthogonale au plan π.", reponse: false, justification: "Il faut qu'elle soit orthogonale à deux droites sécantes du plan." },
    { enonce: "Les plans $3x+4{,}5y+4z=3$ et $6x+9y+8z=1$ sont parallèles.", reponse: true, justification: "$2\\cdot\\begin{pmatrix}3\\\\4{,}5\\\\4\\end{pmatrix}=\\begin{pmatrix}6\\\\9\\\\8\\end{pmatrix}$ : les vecteurs normaux sont colinéaires." },
    { enonce: "Les plans $x+y+z=1$ et $x-y+z=0$ sont perpendiculaires.", reponse: false, justification: "$aa'+bb'+cc'=1-1+1=1\\neq 0$." },
    { enonce: "Les plans $3x+2y-z=1$ et $-x+4y+5z=0$ sont perpendiculaires.", reponse: true, justification: "$aa'+bb'+cc'=3\\cdot(-1)+2\\cdot 4+(-1)\\cdot 5=0$." },
    { enonce: "Si deux droites de l'espace ne sont pas parallèles, elles sont sécantes.", reponse: false, justification: "Elles peuvent être gauches (ni parallèles, ni sécantes)." },
    { enonce: "Deux droites orthogonales de l'espace sont toujours sécantes.", reponse: false, justification: "Deux droites orthogonales peuvent être gauches." },
  ],
  troisPlans: [
    { enonce: "Deux plans non parallèles ont une droite commune.", reponse: true, justification: "Ils sont sécants : leur intersection est une droite." },
    { enonce: "Il faut deux équations cartésiennes de plans pour définir une droite de l'espace.", reponse: true, justification: "Une droite est toujours vue comme l'intersection de deux plans." },
    { enonce: "Deux plans distincts peuvent avoir un seul point commun.", reponse: false, justification: "Deux plans distincts sont parallèles (aucun point commun) ou sécants (une droite commune)." },
    { enonce: "Le système $\\begin{cases}x-y+2z=1\\\\2x-2y+4z=3\\end{cases}$ n'a aucune solution.", reponse: true, justification: "Coefficients proportionnels (× 2) mais $2\\cdot 1\\neq 3$ : deux plans parallèles distincts." },
    { enonce: "Trois plans qui n'ont aucun point commun sont toujours parallèles.", reponse: false, justification: "Ils peuvent se couper deux à deux suivant des droites parallèles, ou deux plans parallèles peuvent être coupés par le troisième." },
    { enonce: "Trois plans peuvent se couper deux à deux suivant trois droites parallèles.", reponse: true, justification: "C'est un des cas où le système est impossible (comme les faces d'un prisme)." },
    { enonce: "Si deux des trois plans sont parallèles et distincts, les trois plans n'ont aucun point commun.", reponse: true, justification: "Ces deux plans n'ont déjà aucun point commun." },
    { enonce: "Trois plans distincts peuvent avoir une droite commune.", reponse: true, justification: "Comme les pages d'un livre ouvert autour de sa reliure." },
    { enonce: "Si trois plans ont un point commun, ils en ont exactement un.", reponse: false, justification: "Ils peuvent avoir une droite commune, ou être confondus." },
    { enonce: "Trois plans deux à deux sécants ont toujours un seul point commun.", reponse: false, justification: "Ils peuvent aussi avoir une droite commune, ou aucun point commun (trois droites parallèles)." },
    { enonce: "Deux plans parallèles distincts ont une droite commune.", reponse: false, justification: "Ils n'ont aucun point commun." },
    { enonce: "Les plans $z=0$ et $x=0$ se coupent suivant l'axe $Ox$.", reponse: false, justification: "Les points communs ont x = 0 et z = 0 : c'est l'axe $Oy$." },
  ],
  systemes: [
    { enonce: "Dans la méthode de Gauss, on peut permuter deux lignes de la matrice du système.", reponse: true, justification: "C'est une transformation élémentaire : elle donne un système équivalent." },
    { enonce: "Multiplier une ligne de la matrice par 0 est une transformation élémentaire.", reponse: false, justification: "On multiplie une ligne par un réel NON NUL, sinon on perd une équation." },
    { enonce: "Dans la méthode de Gauss, l'opération $L_2\\leftarrow 0\\,L_2+L_1$ est permise.", reponse: false, justification: "Le multiple de la ligne remplacée doit être non nul, sinon on perd une équation." },
    { enonce: "Dans la méthode de Gauss, une opération sur une ligne s'applique aussi au terme indépendant.", reponse: true, justification: "On combine des équations entières, membres de droite compris." },
    { enonce: "Si la matrice échelonnée a une ligne $(0\\;0\\;0\\,|\\,0)$, le système est impossible.", reponse: false, justification: "$0=0$ est toujours vraie : une inconnue devient libre, si aucune autre ligne n'est impossible." },
    { enonce: "Si la matrice échelonnée a une ligne $(0\\;0\\;0\\,|\\,5)$, le système est impossible.", reponse: true, justification: "Elle correspond à l'équation $0=5$." },
    { enonce: "La matrice du système $\\begin{cases}2x+3y+4z=53\\\\3x+5y-4z=2\\\\4x+7y-2z=31\\end{cases}$ a pour première ligne $(2\\;3\\;4\\,|\\,53)$.", reponse: true, justification: "Les coefficients de x, y, z, puis le terme indépendant après la barre." },
    { enonce: "Si un système de trois équations à trois inconnues est simplement indéterminé, les trois plans ont une droite commune.", reponse: true, justification: "Une inconnue libre r : l'ensemble des solutions est une droite." },
    { enonce: "Si un système de trois équations à trois inconnues est impossible, les trois plans sont parallèles.", reponse: false, justification: "Ils peuvent aussi se couper deux à deux suivant des droites parallèles, ou deux plans parallèles être coupés par le troisième." },
    { enonce: "Si un système de trois équations à trois inconnues est doublement indéterminé, les trois plans sont confondus.", reponse: true, justification: "Il ne reste qu'une équation utile : un plan de solutions." },
    { enonce: "Un système simplement indéterminé a exactement deux solutions.", reponse: false, justification: "Il en a une infinité : une par valeur de r." },
    { enonce: "Le triplet $(1\\,;3\\,;2)$ est solution du système $\\begin{cases}x+y+z=6\\\\x-y=-1\\\\2x-z=-1\\end{cases}$.", reponse: false, justification: "$1-3=-2\\neq -1$ : la deuxième équation n'est pas vérifiée." },
  ],
  piegesClassiques: [
    { enonce: "« Trois équations, trois inconnues » suffit pour avoir une solution unique.", reponse: false, justification: "Le système peut aussi être impossible ou indéterminé : la méthode de Gauss le dit." },
    { enonce: "Les plans $x+y+z=1$ et $2x+2y+2z=5$ sont parallèles et distincts.", reponse: true, justification: "Coefficients proportionnels (× 2), termes indépendants non : $2\\cdot 1\\neq 5$." },
    { enonce: "Le point $(a\\,;b\\,;c)$ appartient toujours au plan $ax+by+cz=d$.", reponse: false, justification: "$(a\\,;b\\,;c)$ donne un vecteur normal, pas un point du plan." },
    { enonce: "L'équation « $0z=0$ » montre que le système est impossible.", reponse: false, justification: "Cette équation est toujours vraie : z est libre." },
    { enonce: "Pour éliminer r et s des équations paramétriques d'un plan, on peut utiliser deux fois les équations (1) et (2).", reponse: false, justification: "Il faut utiliser les trois équations : reprendre le même groupe ne donne rien de nouveau." },
    { enonce: "Dans $d\\equiv\\begin{cases}x=2+3r\\\\y=-1+r\\\\z=4-2r\\end{cases}$, les coefficients de r forment un vecteur directeur de d.", reponse: true, justification: "$\\vec{u}\\begin{pmatrix}3\\\\1\\\\-2\\end{pmatrix}$ ; les nombres seuls donnent le point $(2\\,;-1\\,;4)$." },
    { enonce: "Le point $(3\\,;1\\,;-2)$ est sur la droite $d\\equiv\\begin{cases}x=2+3r\\\\y=-1+r\\\\z=4-2r\\end{cases}$.", reponse: false, justification: "$(3\\,;1\\,;-2)$ donne le vecteur directeur, pas un point : x = 3 demande $r=\\dfrac{1}{3}$, et alors $y=-\\dfrac{2}{3}\\neq 1$." },
    { enonce: "Deux droites perpendiculaires de l'espace sont sécantes.", reponse: true, justification: "Perpendiculaires = orthogonales ET dans un même plan : elles se coupent." },
    { enonce: "Deux plans dont les coefficients de x, y et z sont proportionnels sont toujours confondus.", reponse: false, justification: "Ils sont parallèles ; confondus seulement si les termes indépendants suivent le même rapport." },
    { enonce: "Un vecteur non nul orthogonal au vecteur normal d'un plan π est un vecteur directeur de π.", reponse: true, justification: "Les vecteurs directeurs d'un plan sont exactement les vecteurs (non nuls) orthogonaux à son vecteur normal." },
    { enonce: "La droite de vecteur directeur $\\begin{pmatrix}2\\\\4\\\\-2\\end{pmatrix}$ est perpendiculaire au plan $x+2y-z=0$.", reponse: true, justification: "Le vecteur directeur vaut 2 fois le vecteur normal $\\begin{pmatrix}1\\\\2\\\\-1\\end{pmatrix}$." },
    { enonce: "La droite de vecteur directeur $\\begin{pmatrix}1\\\\-2\\\\3\\end{pmatrix}$ est parallèle au plan $x+2y-z=3$.", reponse: false, justification: "$1\\cdot 1+2\\cdot(-2)+(-1)\\cdot 3=-6\\neq 0$ : le vecteur directeur n'est pas orthogonal au vecteur normal, la droite coupe le plan." },
  ],
};
