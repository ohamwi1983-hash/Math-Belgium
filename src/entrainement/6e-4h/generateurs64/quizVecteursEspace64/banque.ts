/**
 * Banque vrai/faux du quiz 64gen42 « Calcul vectoriel dans l'espace — vrai ou faux » (6e (4h), chantier GÉNÉRATEURS B du
 * 14/12/2026). Mécanique copiée de 56gen152 ; la banque de 56gen152 portait sur le produit scalaire (absent du manuel 4h) :
 * elle est remplacée par une banque PROPRE, un thème par notion du manuel 4h dans l'ordre de la synthèse (repère ;
 * distances et norme ; vecteurs ; colinéaires ⁄ alignés ; coplanaires ; composantes et milieu ; orthogonaux) plus les
 * pièges classiques. Reprises de 56gen152 (réécrites sans « produit scalaire ») : la norme de (2 ; −1 ; 2), la distance
 * entre (1 ; 0 ; 0) et (0 ; 0 ; 1), « origine moins extrémité », les exemples d'orthogonalité (3 ; 1 ; 1) ⁄ (1 ; 2 ; −5),
 * (1 ; 1 ; 1) ⁄ (1 ; −1 ; 1), (−2 ; −3) ⁄ (2 ; 3) passé en 3D, « ‖−2u⃗‖ ». Sources du manuel : synthèse 1 (plans xOy, yOz,
 * zOx ; projections), 3.1, 3.2, 3.3 (ABDC), 3.4, 3.5 (condition CORRIGÉE : u⃗, v⃗ non colinéaires ; A, B, C non alignés ;
 * r et s peuvent être nuls), 3.6–3.10, 3.11–3.12, exemple p. 114, ex. 1 d, 3 a, 5 a, 8, 9 a, exploration 5.
 *
 * Règle `.claude/rules/quiz-generators.md` : une VÉRIFICATION RAPIDE (reconnaître une propriété, un produit de trois
 * composantes simples, une somme de trois carrés), jamais un calcul à plusieurs étapes. Chaque affirmation chiffrée est
 * recalculée par le collecteur du chantier (`scripts/verif-6e4h/ch3-B-collecteur.ts`).
 *
 * Cube ABCDEFGH : base ABCD, E, F, G, H au-dessus de A, B, C, D (figure du manuel). Jamais « produit scalaire ».
 * Notation : chaînes `RichText` — `$…$` = KaTeX en ligne (`TexteRiche5e` à l'écran, `lib/banquesVraiFaux.ts` pour le papier).
 */
import type { QuestionVraiFaux5e, VarianteQuizVecteursEspace64 } from "./core/quizVecteursEspace64.types";

const col = (a: number | string, b: number, c: number) => `\\begin{pmatrix}${a}\\\\${b}\\\\${c}\\end{pmatrix}`;

export const BANQUE_QUIZ_VECTEURS_ESPACE_64: Record<VarianteQuizVecteursEspace64, QuestionVraiFaux5e[]> = {
  repere: [
    { enonce: "Un repère orthonormé de l'espace a trois axes perpendiculaires deux à deux, de même origine, avec la même unité sur les trois axes.", reponse: true, justification: "C'est la définition du cours." },
    { enonce: "Dans l'espace, un point est repéré par deux coordonnées.", reponse: false, justification: "Il en faut trois : $(x\\,;y\\,;z)$, dans cet ordre." },
    { enonce: "Dans le repère du cours, le plan horizontal est le plan xOy.", reponse: true, justification: "xOy est horizontal, yOz est frontal et zOx est vertical." },
    { enonce: "Le plan xOy contient les axes Ox et Oy.", reponse: true, justification: "Il est formé par ces deux axes." },
    { enonce: "Tous les points du plan xOy ont une cote nulle.", reponse: true, justification: "Dans le plan xOy, $z=0$." },
    { enonce: "Le point $C(0\\,;0\\,;4)$ est dans le plan xOy.", reponse: false, justification: "Sa cote vaut 4, pas 0 : il est sur l'axe Oz." },
    { enonce: "Le point $A(3\\,;0\\,;0)$ est dans le plan yOz.", reponse: false, justification: "Dans le plan yOz, $x=0$. Ici $x=3$ : A est sur l'axe Ox." },
    { enonce: "Le point $B(0\\,;2\\,;0)$ est sur l'axe Oy.", reponse: true, justification: "Ses coordonnées x et z sont nulles." },
    { enonce: "Le point $D(3\\,;2\\,;4)$ se projette sur le plan xOy au point $D'(3\\,;2\\,;0)$.", reponse: true, justification: "On projette parallèlement à Oz : on garde x et y, la cote devient 0." },
    { enonce: "Le point $D(3\\,;2\\,;4)$ se projette sur l'axe Oz au point $(3\\,;2\\,;0)$.", reponse: false, justification: "Sur l'axe Oz, x et y sont nuls : le projeté est $(0\\,;0\\,;4)$." },
    { enonce: "Les points $M(1\\,;-1\\,;2)$ et $N(1\\,;-1\\,;-2)$ ont le même projeté sur le plan xOy.", reponse: true, justification: "Les deux se projettent en $(1\\,;-1\\,;0)$ : seule la cote change." },
    { enonce: "Si les trois coordonnées d'un point sont non nulles, ce point est le sommet d'un parallélépipède rectangle construit sur ses coordonnées.", reponse: true, justification: "C'est la remarque du cours : l'autre sommet est l'origine." },
  ],
  distances: [
    { enonce: "La distance d'un point $P(x\\,;y\\,;z)$ à l'origine vaut $\\sqrt{x^2+y^2+z^2}$.", reponse: true, justification: "C'est la formule du cours (repère orthonormé)." },
    { enonce: "La formule de la distance d'un point à l'origine se démontre en appliquant deux fois le théorème de Pythagore.", reponse: true, justification: "Une fois dans le plan xOy, une fois dans le triangle vertical." },
    { enonce: "La distance d'un point $P(x\\,;y\\,;z)$ à l'origine vaut $x+y+z$.", reponse: false, justification: "C'est la racine de la somme des carrés : $\\sqrt{x^2+y^2+z^2}$." },
    { enonce: "La distance du point $P(-2\\,;-3\\,;4)$ à l'origine vaut $\\sqrt{29}$.", reponse: true, justification: "$4+9+16=29$." },
    { enonce: "La distance du point $Q(3\\,;2\\,;-2)$ à l'origine vaut $\\sqrt{13}$.", reponse: false, justification: "$9+4+4=17$ : la distance vaut $\\sqrt{17}$ (la cote compte aussi)." },
    { enonce: `La norme de $\\vec{u}${col(2, -1, 2)}$ vaut 3.`, reponse: true, justification: "$\\sqrt{4+1+4}=\\sqrt{9}=3$." },
    { enonce: `La norme de $\\vec{u}${col(2, -1, 2)}$ vaut 9.`, reponse: false, justification: "9 est le carré de la norme ; la norme vaut 3." },
    { enonce: "La distance entre $A(1\\,;0\\,;0)$ et $B(0\\,;0\\,;1)$ vaut $\\sqrt{2}$.", reponse: true, justification: "$\\overrightarrow{AB}$ a pour composantes $(-1\\,;0\\,;1)$ : norme $\\sqrt{2}$." },
    { enonce: "La distance entre $A(0\\,;0\\,;0)$ et $B(1\\,;1\\,;1)$ vaut 3.", reponse: false, justification: "Elle vaut $\\sqrt{1+1+1}=\\sqrt{3}$." },
    { enonce: "La distance entre $A(1\\,;2\\,;3)$ et $B(1\\,;2\\,;7)$ vaut 4.", reponse: true, justification: "Seule la cote change, de 4 : $\\sqrt{0+0+16}=4$." },
    { enonce: "La distance entre deux points A et B est la norme du vecteur $\\overrightarrow{AB}$ : $|AB|=\\|\\overrightarrow{AB}\\|$.", reponse: true, justification: "C'est la définition de la norme du cours." },
    { enonce: "Dans un cube d'arête 1, la grande diagonale mesure $\\sqrt{3}$.", reponse: true, justification: "$\\sqrt{1^2+1^2+1^2}=\\sqrt{3}$." },
    { enonce: "Dans un cube d'arête 2, la diagonale d'une face mesure 2.", reponse: false, justification: "Elle mesure $\\sqrt{2^2+2^2}=2\\sqrt{2}$." },
  ],
  vecteurs: [
    { enonce: "Un vecteur de l'espace est caractérisé par une direction, un sens et une longueur.", reponse: true, justification: "Comme dans le plan ; sa longueur est sa norme." },
    { enonce: "Pour un point O et un vecteur $\\vec{u}$ donnés, il existe un seul point A tel que $\\overrightarrow{OA}=\\vec{u}$.", reponse: true, justification: "C'est l'unicité du représentant d'origine O." },
    { enonce: "$\\overrightarrow{AB}=\\overrightarrow{CD}$ lorsque ABDC est un parallélogramme.", reponse: true, justification: "Attention à l'ordre des lettres : A, B, D, C." },
    { enonce: "$\\overrightarrow{AB}=\\overrightarrow{CD}$ lorsque ABCD est un parallélogramme.", reponse: false, justification: "Dans le parallélogramme ABCD, $\\overrightarrow{AB}=\\overrightarrow{DC}$, pas $\\overrightarrow{CD}$." },
    { enonce: "Pour tous points A, B et C de l'espace, $\\overrightarrow{AB}+\\overrightarrow{BC}=\\overrightarrow{AC}$.", reponse: true, justification: "C'est la relation de Chasles, vraie aussi dans l'espace." },
    { enonce: "Pour tous points A, B et C de l'espace, $\\overrightarrow{AB}+\\overrightarrow{AC}=\\overrightarrow{BC}$.", reponse: false, justification: "Chasles : l'extrémité du premier vecteur doit être l'origine du second. Ici $\\overrightarrow{AC}-\\overrightarrow{AB}=\\overrightarrow{BC}$." },
    { enonce: "Dans le cube ABCDEFGH, $\\overrightarrow{AE}=\\overrightarrow{CG}$.", reponse: true, justification: "Deux arêtes verticales, même longueur, même sens (vers le haut)." },
    { enonce: "Dans le cube ABCDEFGH, $\\overrightarrow{AB}=\\overrightarrow{GH}$.", reponse: false, justification: "$\\overrightarrow{GH}=\\overrightarrow{CD}$ : même direction, mais sens contraire. On a $\\overrightarrow{AB}=\\overrightarrow{HG}$." },
    { enonce: "Dans le cube ABCDEFGH, $\\overrightarrow{AB}+\\overrightarrow{BF}=\\overrightarrow{AF}$.", reponse: true, justification: "Relation de Chasles." },
    { enonce: "Dans le cube ABCDEFGH, $\\overrightarrow{EF}-\\overrightarrow{BF}=\\overrightarrow{EB}$.", reponse: true, justification: "$\\overrightarrow{EF}-\\overrightarrow{BF}=\\overrightarrow{EF}+\\overrightarrow{FB}=\\overrightarrow{EB}$." },
    { enonce: "Si $\\vec{u}\\neq\\vec{0}$, les vecteurs $2\\vec{u}$ et $\\vec{u}$ ont des sens contraires.", reponse: false, justification: "2 est positif : même sens, longueur doublée." },
    { enonce: "Si $\\vec{u}\\neq\\vec{0}$, le vecteur $-3\\vec{u}$ a la même direction que $\\vec{u}$, mais le sens contraire.", reponse: true, justification: "Le réel $-3$ est négatif : il change le sens et triple la longueur." },
    { enonce: "La norme d'un vecteur peut être négative.", reponse: false, justification: "C'est une longueur : elle est positive ou nulle." },
  ],
  colineaires: [
    { enonce: "Deux vecteurs non nuls $\\vec{u}$ et $\\vec{v}$ sont colinéaires s'il existe un réel $k$ tel que $\\vec{v}=k\\,\\vec{u}$.", reponse: true, justification: "C'est la définition du cours." },
    { enonce: "Le vecteur nul est colinéaire à tout vecteur.", reponse: true, justification: "C'est la remarque du cours : $\\vec{0}=0\\cdot\\vec{u}$." },
    { enonce: `$${col(2, -4, 6)}$ et $${col(-1, 2, -3)}$ sont colinéaires.`, reponse: true, justification: "Le premier vaut $-2$ fois le second, pour les trois composantes." },
    { enonce: `$${col(1, 2, 3)}$ et $${col(2, 4, 5)}$ sont colinéaires.`, reponse: false, justification: "Le rapport vaut 2 pour x et y, mais pas pour z : $2\\cdot 3=6\\neq 5$." },
    { enonce: "Dans l'espace, si les composantes x et y de deux vecteurs sont proportionnelles, les vecteurs sont colinéaires.", reponse: false, justification: "Il faut le MÊME rapport pour les trois composantes : la troisième peut tout changer." },
    { enonce: "Trois points distincts A, B, C sont alignés si et seulement s'il existe un réel $k$ tel que $\\overrightarrow{AC}=k\\,\\overrightarrow{AB}$.", reponse: true, justification: "C'est la propriété du cours." },
    { enonce: "Les points $A(1\\,;1\\,;1)$, $B(2\\,;3\\,;4)$ et $C(3\\,;5\\,;7)$ sont alignés.", reponse: true, justification: "$\\overrightarrow{AB}(1\\,;2\\,;3)$ et $\\overrightarrow{AC}(2\\,;4\\,;6)$ : $\\overrightarrow{AC}=2\\,\\overrightarrow{AB}$." },
    { enonce: "Les points $O(0\\,;0\\,;0)$, $B(1\\,;2\\,;3)$ et $C(2\\,;4\\,;5)$ sont alignés.", reponse: false, justification: "Le rapport 2 marche pour x et y, pas pour z ($5\\neq 6$)." },
    { enonce: "Deux vecteurs colinéaires ont toujours la même norme.", reponse: false, justification: "$2\\vec{u}$ est colinéaire à $\\vec{u}$, mais deux fois plus long." },
    { enonce: "Dans le cube ABCDEFGH, les vecteurs $\\overrightarrow{AB}$ et $\\overrightarrow{HG}$ sont colinéaires.", reponse: true, justification: "Ils sont même égaux : $k=1$." },
    { enonce: "Dans le cube ABCDEFGH, les vecteurs $\\overrightarrow{AB}$ et $\\overrightarrow{AG}$ sont colinéaires.", reponse: false, justification: "$\\overrightarrow{AG}$ est une grande diagonale : sa direction n'est pas celle de l'arête AB." },
    { enonce: "Si $\\overrightarrow{AC}=-2\\,\\overrightarrow{AB}$, alors les points A, B et C sont alignés.", reponse: true, justification: "Il existe un réel $k=-2$ : les points sont alignés (A est entre B et C)." },
  ],
  coplanaires: [
    { enonce: "Deux vecteurs sont toujours coplanaires.", reponse: true, justification: "On peut toujours les dessiner dans un même plan à partir d'un même point." },
    { enonce: "Trois vecteurs de l'espace sont toujours coplanaires.", reponse: false, justification: "Dans un cube, $\\overrightarrow{AB}$, $\\overrightarrow{AD}$ et $\\overrightarrow{AE}$ ne sont pas coplanaires." },
    { enonce: "Si $\\vec{u}$ et $\\vec{v}$ ne sont pas colinéaires, $\\vec{w}$ est coplanaire à $\\vec{u}$ et $\\vec{v}$ si et seulement s'il existe deux réels $r$ et $s$ tels que $\\vec{w}=r\\,\\vec{u}+s\\,\\vec{v}$.", reponse: true, justification: "C'est la propriété du cours." },
    { enonce: "Si $\\vec{w}=r\\,\\vec{u}+s\\,\\vec{v}$, les réels $r$ et $s$ ne peuvent pas être nuls tous les deux.", reponse: false, justification: "Avec $r=s=0$, on obtient $\\vec{w}=\\vec{0}$, qui est bien coplanaire à $\\vec{u}$ et $\\vec{v}$." },
    { enonce: "Le vecteur nul est coplanaire à deux vecteurs quelconques.", reponse: true, justification: "$\\vec{0}=0\\cdot\\vec{u}+0\\cdot\\vec{v}$." },
    { enonce: "Si A, B et C ne sont pas alignés, le point D est dans le plan ABC si et seulement s'il existe deux réels $r$ et $s$ tels que $\\overrightarrow{AD}=r\\,\\overrightarrow{AB}+s\\,\\overrightarrow{AC}$.", reponse: true, justification: "C'est la propriété du cours pour les points." },
    { enonce: "Trois points de l'espace sont toujours coplanaires.", reponse: true, justification: "Il existe toujours un plan qui passe par trois points." },
    { enonce: "Quatre points de l'espace sont toujours coplanaires.", reponse: false, justification: "Dans un cube, A, B, D et E ne sont pas dans un même plan." },
    { enonce: "Dans le cube ABCDEFGH, les points A, B, G et H sont coplanaires.", reponse: true, justification: "$\\overrightarrow{AH}=\\overrightarrow{BG}$ : ABGH est un parallélogramme (un rectangle), donc il est plan." },
    { enonce: "Dans le cube ABCDEFGH, les vecteurs $\\overrightarrow{AB}$, $\\overrightarrow{AD}$ et $\\overrightarrow{AC}$ sont coplanaires.", reponse: true, justification: "$\\overrightarrow{AC}=\\overrightarrow{AB}+\\overrightarrow{AD}$ : ils sont tous dans la face ABCD." },
    { enonce: "Dans le cube ABCDEFGH, les vecteurs $\\overrightarrow{AB}$, $\\overrightarrow{AD}$ et $\\overrightarrow{AE}$ sont coplanaires.", reponse: false, justification: "$\\overrightarrow{AE}$ sort du plan de la base ABCD." },
    { enonce: "Pour prouver que $\\vec{w}=r\\,\\vec{u}+s\\,\\vec{v}$, il suffit de trouver $r$ et $s$ avec deux composantes.", reponse: false, justification: "Avec deux équations, on trouve presque toujours $r$ et $s$ : il faut contrôler la troisième composante." },
  ],
  composantes: [
    { enonce: "Les composantes du vecteur $\\overrightarrow{OM}$ sont les coordonnées du point M.", reponse: true, justification: "C'est la définition du cours." },
    { enonce: "Les composantes de $\\overrightarrow{AB}$ s'obtiennent par « coordonnées de B moins coordonnées de A ».", reponse: true, justification: "Extrémité moins origine : $x_B-x_A$, $y_B-y_A$, $z_B-z_A$." },
    { enonce: "Les composantes de $\\overrightarrow{AB}$ s'obtiennent par « coordonnées de A moins coordonnées de B ».", reponse: false, justification: "C'est l'inverse : B moins A (sinon on obtient $\\overrightarrow{BA}$)." },
    { enonce: `Si $\\vec{u}${col(1, 2, -1)}$ et $\\vec{v}${col(0, -2, 5)}$, alors $\\vec{u}+\\vec{v}$ a pour composantes $${col(1, 0, 4)}$.`, reponse: true, justification: "On additionne composante par composante : $1+0$, $2-2$, $-1+5$." },
    { enonce: `Si $\\vec{u}${col(1, 2, -1)}$, alors $3\\vec{u}$ a pour composantes $${col(3, 6, -1)}$.`, reponse: false, justification: "On multiplie les TROIS composantes par 3 : $(3\\,;6\\,;-3)$." },
    { enonce: `Avec $A(1\\,;2\\,;-1)$ et $B(2\\,;1\\,;0)$, le vecteur $\\overrightarrow{AB}$ a pour composantes $${col(1, -1, 1)}$.`, reponse: true, justification: "$2-1=1$, $1-2=-1$, $0-(-1)=1$." },
    { enonce: `Avec $C(3\\,;2\\,;-7)$ et $D(1\\,;1\\,;1)$, le vecteur $\\overrightarrow{CD}$ a pour composantes $${col(2, 1, -8)}$.`, reponse: false, justification: "Ce sont les composantes de $\\overrightarrow{DC}$. Pour $\\overrightarrow{CD}$ : $(-2\\,;-1\\,;8)$." },
    { enonce: "Deux vecteurs sont égaux si et seulement s'ils ont les mêmes composantes.", reponse: true, justification: "Composante par composante." },
    { enonce: "Le milieu de $[AB]$, avec $A(2\\,;0\\,;4)$ et $B(4\\,;6\\,;-2)$, est le point $M(3\\,;3\\,;1)$.", reponse: true, justification: "On fait la moyenne de chaque coordonnée : $\\frac{2+4}{2}$, $\\frac{0+6}{2}$, $\\frac{4-2}{2}$." },
    { enonce: "Le milieu de $[AB]$ a pour coordonnées $\\left(\\frac{x_B-x_A}{2}\\,;\\frac{y_B-y_A}{2}\\,;\\frac{z_B-z_A}{2}\\right)$.", reponse: false, justification: "Ce sont des SOMMES divisées par 2 : $\\left(\\frac{x_A+x_B}{2}\\,;\\frac{y_A+y_B}{2}\\,;\\frac{z_A+z_B}{2}\\right)$." },
    { enonce: "Si M est le milieu de $[AB]$, alors $\\overrightarrow{AM}=\\overrightarrow{MB}$.", reponse: true, justification: "Même direction, même sens, même longueur (la moitié de AB)." },
    { enonce: "Un cube de côté 2 a un sommet en O et trois arêtes sur les demi-axes positifs. Son centre est le point $(2\\,;2\\,;2)$.", reponse: false, justification: "Le centre est le milieu d'une grande diagonale : $(1\\,;1\\,;1)$." },
  ],
  orthogonaux: [
    { enonce: "Deux vecteurs sont orthogonaux lorsque leurs directions sont celles de droites perpendiculaires.", reponse: true, justification: "C'est la définition du cours." },
    { enonce: "Dans un repère orthonormé, $\\vec{u}$ et $\\vec{v}$ sont orthogonaux si et seulement si $x_ux_v+y_uy_v+z_uz_v=0$.", reponse: true, justification: "C'est la propriété du cours." },
    { enonce: "Le critère $x_ux_v+y_uy_v+z_uz_v=0$ se démontre avec le théorème de Pythagore.", reponse: true, justification: "Dans le triangle OMP rectangle en O, $|MP|^2=|OM|^2+|OP|^2$ ; on développe et on simplifie." },
    { enonce: `$${col(3, 1, 1)}$ et $${col(1, 2, -5)}$ sont orthogonaux.`, reponse: true, justification: "$3+2-5=0$." },
    { enonce: `$${col(1, 1, 1)}$ et $${col(1, -1, 1)}$ sont orthogonaux.`, reponse: false, justification: "$1-1+1=1\\neq 0$." },
    { enonce: `$${col(2, 0, -1)}$ et $${col(1, 5, 2)}$ sont orthogonaux.`, reponse: true, justification: "$2+0-2=0$." },
    { enonce: `$${col(-2, -3, 1)}$ et $${col(2, 3, -1)}$ sont orthogonaux.`, reponse: false, justification: "$-4-9-1=-14\\neq 0$ : ces vecteurs sont colinéaires (de sens contraires)." },
    { enonce: `Pour que $${col(1, -2, 0)}$ et $${col("m", 1, 3)}$ soient orthogonaux, il faut $m=2$.`, reponse: true, justification: "$1\\cdot m+(-2)\\cdot 1+0\\cdot 3=m-2=0$." },
    { enonce: "Deux vecteurs non nuls orthogonaux ont des composantes proportionnelles.", reponse: false, justification: "Des composantes proportionnelles, c'est la colinéarité, pas l'orthogonalité." },
    { enonce: "Pour tester l'orthogonalité dans l'espace, on peut oublier la troisième composante.", reponse: false, justification: "Les trois produits comptent : $x_ux_v+y_uy_v+z_uz_v$." },
    { enonce: "Dans le cube ABCDEFGH, $\\overrightarrow{AB}$ et $\\overrightarrow{AE}$ sont orthogonaux.", reponse: true, justification: "Deux arêtes issues de A : elles sont perpendiculaires." },
    { enonce: "Dans le cube ABCDEFGH, $\\overrightarrow{AB}$ et $\\overrightarrow{EH}$ sont orthogonaux.", reponse: true, justification: "$\\overrightarrow{EH}=\\overrightarrow{AD}$, perpendiculaire à AB (même si les droites AB et EH ne se coupent pas)." },
    { enonce: "Dans le cube ABCDEFGH, $\\overrightarrow{AB}$ et $\\overrightarrow{AG}$ sont orthogonaux.", reponse: false, justification: "Avec une arête de 1 : $(1\\,;0\\,;0)$ et $(1\\,;1\\,;1)$ donnent $1\\neq 0$." },
  ],
  piegesClassiques: [
    { enonce: "La distance du point $A(1\\,;2\\,;2)$ à l'origine vaut $\\sqrt{5}$.", reponse: false, justification: "La cote compte : $\\sqrt{1+4+4}=3$." },
    { enonce: "La distance du point $A(1\\,;2\\,;2)$ à l'origine vaut 3.", reponse: true, justification: "$\\sqrt{1+4+4}=\\sqrt{9}=3$." },
    { enonce: "Le carré d'une coordonnée négative est négatif.", reponse: false, justification: "$(-3)^2=9$ : un carré n'est jamais négatif." },
    { enonce: "$\\|-2\\vec{u}\\|=-2\\|\\vec{u}\\|$.", reponse: false, justification: "Une norme est positive : $\\|-2\\vec{u}\\|=2\\|\\vec{u}\\|$." },
    { enonce: "$\\|-2\\vec{u}\\|=2\\|\\vec{u}\\|$.", reponse: true, justification: "On multiplie la longueur par $|-2|=2$." },
    { enonce: "Deux vecteurs non nuls orthogonaux sont colinéaires.", reponse: false, justification: "Des directions perpendiculaires ne sont jamais les mêmes." },
    { enonce: "Deux vecteurs de même norme et de même direction peuvent être différents.", reponse: true, justification: "Ils peuvent avoir des sens contraires : $\\vec{u}$ et $-\\vec{u}$." },
    { enonce: "Dans un repère dont l'unité est le kilomètre, une altitude de 700 m donne la composante 700.", reponse: false, justification: "Il faut la même unité sur les trois axes : 700 m = 0,7 km." },
    { enonce: "Dans un repère dont l'unité est le kilomètre, une altitude de 700 m donne la composante 0,7.", reponse: true, justification: "1 km = 1 000 m." },
    { enonce: "Le milieu de $[AB]$, avec $A(1\\,;3\\,;5)$ et $B(3\\,;5\\,;7)$, est le point $(4\\,;8\\,;12)$.", reponse: false, justification: "On a oublié de diviser par 2 : le milieu est $(2\\,;4\\,;6)$." },
    { enonce: "Pour les points, la propriété de coplanarité demande que A, B et C ne soient pas alignés.", reponse: true, justification: "Sinon $\\overrightarrow{AB}$ et $\\overrightarrow{AC}$ sont colinéaires et ne suffisent pas à décrire un plan." },
    { enonce: "Quatre points dont trois sont alignés ne sont jamais coplanaires.", reponse: false, justification: "Ils sont toujours coplanaires : un plan contient la droite des trois points et le quatrième point." },
  ],
};
