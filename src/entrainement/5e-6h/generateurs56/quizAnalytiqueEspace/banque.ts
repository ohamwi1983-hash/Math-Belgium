/**
 * Banque vrai/faux du quiz 56gen176 « Vrai ou faux : géométrie analytique de l'espace » (5e (6h), chantier GÉNÉRATEURS B du
 * 14/12/2026). Affirmations pré-écrites, un thème par partie du cours (droites, plans, vecteur normal, positions relatives,
 * matrices, déterminants, systèmes, Cramer et interprétation géométrique) plus les pièges classiques ; vraies et fausses à
 * parts presque égales. Exercice 2 du manuel (a–d), exercice 5 (« solutions possibles ? »), propriétés des déterminants
 * (synthèse 10) et pièges demandés par le brief : « un plan a une seule équation », « (a ; b ; c) est un vecteur directeur du
 * plan ax + by + cz = d », « |A| = 0 ⇒ aucune solution », « deux équations à trois inconnues ⇒ toujours une infinité de
 * solutions » (tous FAUX).
 *
 * Règle `.claude/rules/quiz-generators.md` : VÉRIFICATION RAPIDE (reconnaître une propriété, lire un coefficient, un
 * produit de deux nombres, remplacer un point dans une équation simple), jamais un calcul à plusieurs étapes. Chaque
 * affirmation chiffrée a été recalculée à la main ; `scripts/verif-analytique/B-quiz.ts` contrôle le KaTeX, les doublons et
 * l'équilibre vrai / faux de chaque thème (104 affirmations, 11 ou 12 par thème, au plus 7 d'une même réponse).
 *
 * Notation : chaînes `RichText` — `$…$` = KaTeX en ligne. Français simple : phrases courtes.
 */
import type { QuestionVraiFaux5e, VarianteQuizAnalytiqueEspace } from "./core/quizAnalytiqueEspace.types";

export const BANQUE_QUIZ_ANALYTIQUE_ESPACE: Record<VarianteQuizAnalytiqueEspace, QuestionVraiFaux5e[]> = {
  droites: [
    { enonce: "Une droite de l'espace est déterminée par un point et un vecteur directeur.", reponse: true, justification: "C'est la base de l'équation vectorielle $\\overrightarrow{AP}=\\lambda\\vec{u}$." },
    { enonce: "Tout multiple non nul d'un vecteur directeur d'une droite est encore un vecteur directeur de cette droite.", reponse: true, justification: "Il a la même direction : il est défini par deux points d'une droite parallèle." },
    { enonce: "Le vecteur nul peut être un vecteur directeur d'une droite.", reponse: false, justification: "Un vecteur directeur est défini par deux points distincts : il n'est jamais nul." },
    { enonce: "La droite $\\begin{cases}x=2+\\lambda\\\\y=-2\\lambda\\\\z=-1+3\\lambda\\end{cases}$ passe par le point $(2\\,;0\\,;-1)$.", reponse: true, justification: "Pour λ = 0, on obtient $(2\\,;0\\,;-1)$." },
    { enonce: "La droite $\\begin{cases}x=2+\\lambda\\\\y=-2\\lambda\\\\z=-1+3\\lambda\\end{cases}$ a pour vecteur directeur $\\begin{pmatrix}2\\\\0\\\\-1\\end{pmatrix}$.", reponse: false, justification: "Le vecteur directeur est formé des coefficients de λ : $\\begin{pmatrix}1\\\\-2\\\\3\\end{pmatrix}$." },
    { enonce: "Dans l'espace, une droite peut être décrite par une seule équation cartésienne $ax+by+cz=d$.", reponse: false, justification: "Une telle équation décrit un plan ; une droite demande un système de deux équations (deux plans sécants)." },
    { enonce: "Le système $\\begin{cases}x=1\\\\y=1\\end{cases}$ décrit une droite parallèle à l'axe $Oz$.", reponse: true, justification: "x et y sont fixés, z est libre : la droite a pour vecteur directeur $\\begin{pmatrix}0\\\\0\\\\1\\end{pmatrix}$." },
    { enonce: "Dans l'espace, l'équation $x=0$ décrit l'axe $Oy$.", reponse: false, justification: "Une seule équation décrit un plan : $x=0$ est le plan $Oyz$." },
    { enonce: "Une droite de l'espace a une infinité de systèmes d'équations paramétriques.", reponse: true, justification: "On peut changer le point de départ et multiplier le vecteur directeur." },
    { enonce: "La droite $\\dfrac{x-1}{2}=\\dfrac{y+3}{5}=\\dfrac{z}{-1}$ passe par le point $(1\\,;-3\\,;0)$.", reponse: true, justification: "Les trois numérateurs sont nuls en ce point." },
    { enonce: "La droite $\\dfrac{x-1}{2}=\\dfrac{y+3}{5}=\\dfrac{z}{-1}$ passe par le point $(1\\,;3\\,;0)$.", reponse: false, justification: "En ce point, $\\dfrac{y+3}{5}=\\dfrac{6}{5}$ alors que les deux autres rapports valent 0." },
    { enonce: "Le système $\\begin{cases}2x-4y+3z-1=0\\\\3x-6y+4{,}5z+7=0\\end{cases}$ est un système d'équations cartésiennes d'une droite.", reponse: false, justification: "Les coefficients sont proportionnels (× 1,5) mais pas les termes constants : ce sont deux plans parallèles distincts, sans droite commune." },
  ],
  plans: [
    { enonce: "Un plan de l'espace a une seule équation cartésienne.", reponse: false, justification: "Toute équation obtenue en multipliant par un réel non nul décrit le même plan." },
    { enonce: "Les équations $x+2y-z=3$ et $2x+4y-2z=6$ décrivent le même plan.", reponse: true, justification: "La seconde est la première multipliée par 2." },
    { enonce: "Un plan est déterminé par un point et deux vecteurs directeurs non parallèles.", reponse: true, justification: "C'est l'équation vectorielle $\\overrightarrow{AP}=\\lambda\\vec{u}+\\mu\\vec{v}$." },
    { enonce: "Trois points distincts quelconques déterminent toujours un plan.", reponse: false, justification: "Il faut qu'ils ne soient pas alignés : trois points alignés sont dans une infinité de plans." },
    { enonce: "Toute équation $ax+by+cz=d$, avec a, b, c non tous nuls, est l'équation d'un plan.", reponse: true, justification: "C'est la réciproque vue en synthèse (forme canonique)." },
    { enonce: "L'équation $0x+0y+0z=5$ est l'équation d'un plan.", reponse: false, justification: "a, b et c sont tous nuls : aucun point ne la vérifie." },
    { enonce: "Le point $(1\\,;1\\,;4)$ appartient au plan $x+y+z=6$.", reponse: true, justification: "$1+1+4=6$." },
    { enonce: "Le plan $z=2$ est parallèle au plan $Oxz$.", reponse: false, justification: "Tous ses points ont la même cote 2 : il est parallèle au plan $Oxy$, pas au plan $Oxz$." },
    { enonce: "Le plan $4x+3z=12$ est parallèle à l'axe $Oy$.", reponse: true, justification: "Le coefficient de y est nul : le vecteur $\\begin{pmatrix}0\\\\1\\\\0\\end{pmatrix}$ est un vecteur directeur du plan." },
    { enonce: "Le plan $4x+6y+3z=12$ coupe l'axe $Oy$ au point $(0\\,;3\\,;0)$.", reponse: false, justification: "Avec x = z = 0 : 6y = 12, donc y = 2 : le point est $(0\\,;2\\,;0)$." },
    { enonce: "Le plan $4x+6y+3z=12$ coupe l'axe $Oy$ au point $(0\\,;6\\,;0)$.", reponse: false, justification: "Avec x = z = 0 : 6y = 12, y = 2." },
    { enonce: "Une équation $\\begin{vmatrix}x-x_A&x_u&x_v\\\\y-y_A&y_u&y_v\\\\z-z_A&z_u&z_v\\end{vmatrix}=0$ décrit le plan passant par A, de vecteurs directeurs $\\vec{u}$ et $\\vec{v}$ non parallèles.", reponse: true, justification: "La première colonne est une combinaison des deux autres : le déterminant est nul." },
  ],
  vecteurNormal: [
    { enonce: "Le vecteur $\\begin{pmatrix}a\\\\b\\\\c\\end{pmatrix}$ est un vecteur directeur du plan $ax+by+cz=d$.", reponse: false, justification: "C'est un vecteur normal : il est orthogonal à tous les vecteurs directeurs du plan." },
    { enonce: "Le vecteur $\\begin{pmatrix}a\\\\b\\\\c\\end{pmatrix}$ est un vecteur normal au plan $ax+by+cz+d=0$.", reponse: true, justification: "Le terme constant ne change rien : les coefficients de x, y, z donnent un vecteur normal." },
    { enonce: "Le vecteur normal $\\vec{n}$ au plan π signifie que $\\vec{n}$ est un vecteur directeur d'une droite parallèle à π.", reponse: false, justification: "Il est vecteur directeur d'une droite perpendiculaire à π." },
    { enonce: "Un vecteur normal à un plan est orthogonal à tous les vecteurs directeurs de ce plan.", reponse: true, justification: "C'est la définition (synthèse 13)." },
    { enonce: "Le vecteur $\\begin{pmatrix}2\\\\-1\\\\3\\end{pmatrix}$ est normal au plan $2x-y+3z=7$.", reponse: true, justification: "Ce sont les coefficients de x, y et z." },
    { enonce: "Le vecteur $\\begin{pmatrix}4\\\\2\\\\6\\end{pmatrix}$ est normal au plan $2x-y+3z=7$.", reponse: false, justification: "Ce n'est pas un multiple de $\\begin{pmatrix}2\\\\-1\\\\3\\end{pmatrix}$ : le double serait $\\begin{pmatrix}4\\\\-2\\\\6\\end{pmatrix}$." },
    { enonce: "Le plan passant par $A(2\\,;5\\,;8)$ et de vecteur normal $\\begin{pmatrix}3\\\\9\\\\4\\end{pmatrix}$ a pour équation $3x+9y+4z=83$.", reponse: true, justification: "$3\\cdot 2+9\\cdot 5+4\\cdot 8=6+45+32=83$ (exemple du manuel)." },
    { enonce: "Le plan passant par $A(1\\,;0\\,;2)$ et de vecteur normal $\\begin{pmatrix}1\\\\1\\\\1\\end{pmatrix}$ a pour équation $x+y+z=0$.", reponse: false, justification: "Le membre de droite vaut $1+0+2=3$ : $x+y+z=3$." },
    { enonce: "Si $\\vec{n}$ est normal à π, alors un point P appartient à π si et seulement si $\\vec{n}\\bullet\\overrightarrow{AP}=0$ (A point de π).", reponse: true, justification: "C'est la conséquence vue en synthèse 14." },
    { enonce: "Deux plans qui ont des vecteurs normaux proportionnels sont confondus.", reponse: false, justification: "Ils sont parallèles ; confondus seulement si toute l'équation est proportionnelle." },
    { enonce: "Le vecteur $\\begin{pmatrix}1\\\\2\\\\-2\\end{pmatrix}$ est un vecteur directeur du plan $2x-y=5$.", reponse: true, justification: "Un vecteur normal est $\\begin{pmatrix}2\\\\-1\\\\0\\end{pmatrix}$ et $2\\cdot 1-1\\cdot 2+0\\cdot(-2)=0$ : le vecteur est orthogonal au vecteur normal, c'est un vecteur directeur du plan." },
  ],
  positions: [
    { enonce: "Les plans $3x+4{,}5y+4z=3$ et $6x+9y+8z=1$ sont parallèles.", reponse: true, justification: "$2\\cdot\\begin{pmatrix}3\\\\4{,}5\\\\4\\end{pmatrix}=\\begin{pmatrix}6\\\\9\\\\8\\end{pmatrix}$ (exemple du manuel)." },
    { enonce: "Les plans $3x+2y-z=1$ et $-x+4y+5z=0$ sont perpendiculaires.", reponse: true, justification: "$3\\cdot(-1)+2\\cdot 4+(-1)\\cdot 5=0$." },
    { enonce: "Les plans $x+y+z=1$ et $x-y+z=0$ sont perpendiculaires.", reponse: false, justification: "$1-1+1=1\\neq 0$." },
    { enonce: "Deux plans sont parallèles si un vecteur directeur de l'un est un vecteur directeur de l'autre.", reponse: false, justification: "Il faut un couple de vecteurs directeurs commun (ou des vecteurs normaux proportionnels) : deux plans sécants ont aussi un vecteur directeur commun." },
    { enonce: "Une droite est parallèle à un plan si son vecteur directeur est orthogonal à un vecteur normal du plan.", reponse: true, justification: "Le vecteur directeur est alors un vecteur directeur du plan." },
    { enonce: "Une droite est perpendiculaire à un plan si son vecteur directeur est un multiple d'un vecteur normal du plan.", reponse: true, justification: "Un vecteur normal est directeur de toute droite perpendiculaire au plan." },
    { enonce: "La droite de vecteur directeur $\\begin{pmatrix}2\\\\4\\\\-2\\end{pmatrix}$ est perpendiculaire au plan $x+2y-z=0$.", reponse: true, justification: "Le vecteur directeur est 2 fois le vecteur normal $\\begin{pmatrix}1\\\\2\\\\-1\\end{pmatrix}$." },
    { enonce: "La droite de vecteur directeur $\\begin{pmatrix}1\\\\-2\\\\3\\end{pmatrix}$ est parallèle au plan $x+2y-z=3$.", reponse: false, justification: "$1\\cdot 1+2\\cdot(-2)+(-1)\\cdot 3=-6\\neq 0$ : le vecteur directeur n'est pas orthogonal au vecteur normal, la droite coupe le plan." },
    { enonce: "Si deux droites de l'espace ne sont pas parallèles, elles sont sécantes.", reponse: false, justification: "Elles peuvent être gauches (ni parallèles, ni sécantes)." },
    { enonce: "Deux droites orthogonales de l'espace sont toujours sécantes.", reponse: false, justification: "Deux droites orthogonales peuvent être gauches." },
    { enonce: "Deux plans perpendiculaires ont des vecteurs normaux orthogonaux.", reponse: true, justification: "Dans un repère orthonormé : $aa'+bb'+cc'=0$." },
  ],
  matrices: [
    { enonce: "Une matrice de genre 3 × 4 a 3 lignes et 4 colonnes.", reponse: true, justification: "Le genre p × n : p lignes, puis n colonnes." },
    { enonce: "Une matrice de genre 2 × 5 a 2 colonnes.", reponse: false, justification: "Elle a 2 lignes et 5 colonnes." },
    { enonce: "Le terme $a_{23}$ est situé à la 2ᵉ ligne et à la 3ᵉ colonne.", reponse: true, justification: "Premier indice : la ligne ; second : la colonne." },
    { enonce: "Le terme $a_{32}$ est situé à la 3ᵉ colonne et à la 2ᵉ ligne.", reponse: false, justification: "$a_{32}$ : 3ᵉ ligne, 2ᵉ colonne." },
    { enonce: "Une matrice carrée a autant de lignes que de colonnes.", reponse: true, justification: "Ce nombre est son ordre." },
    { enonce: "La matrice $\\begin{pmatrix}1&2&0\\\\0&3&2\\end{pmatrix}$ est carrée.", reponse: false, justification: "Elle est de genre 2 × 3." },
    { enonce: "Dans la matrice $\\begin{pmatrix}4&-2&0\\\\1&3&-4\\end{pmatrix}$, $a_{13}=0$.", reponse: true, justification: "Ligne 1, colonne 3 : 0." },
    { enonce: "Dans la matrice $\\begin{pmatrix}4&-2&0\\\\1&3&-4\\end{pmatrix}$, $a_{21}=-2$.", reponse: false, justification: "Ligne 2, colonne 1 : $a_{21}=1$ ($-2$ est $a_{12}$)." },
    { enonce: "Une matrice nulle a tous ses termes égaux à 0.", reponse: true, justification: "C'est la définition." },
    { enonce: "La matrice du système $\\begin{cases}x+y=3\\\\2y-z=1\\end{cases}$ (inconnues x, y, z) est $\\left(\\begin{array}{rrr|r}1&1&0&3\\\\0&2&-1&1\\end{array}\\right)$.", reponse: true, justification: "Une inconnue absente a le coefficient 0." },
    { enonce: "La matrice du système $\\begin{cases}x+y=3\\\\2y-z=1\\end{cases}$ (inconnues x, y, z) est $\\left(\\begin{array}{rr|r}1&1&3\\\\2&-1&1\\end{array}\\right)$.", reponse: false, justification: "Il faut une colonne par inconnue (x, y, z), avec 0 pour une inconnue absente." },
  ],
  determinants: [
    { enonce: "On peut calculer le déterminant d'une matrice de genre 2 × 3.", reponse: false, justification: "Un déterminant n'existe que pour une matrice carrée." },
    { enonce: "$\\begin{vmatrix}1&3\\\\5&2\\end{vmatrix}=-13$.", reponse: true, justification: "$1\\cdot 2-5\\cdot 3=2-15=-13$ (exemple du manuel)." },
    { enonce: "$\\begin{vmatrix}2&1\\\\4&3\\end{vmatrix}=10$.", reponse: false, justification: "$2\\cdot 3-4\\cdot 1=2$." },
    { enonce: "La règle de Sarrus permet de calculer un déterminant d'ordre 4.", reponse: false, justification: "Elle ne vaut que pour l'ordre 3 ; pour l'ordre 4, on développe par les cofacteurs." },
    { enonce: "Si on permute deux lignes d'une matrice carrée, son déterminant change de signe.", reponse: true, justification: "Propriété a de la synthèse 10." },
    { enonce: "Si on multiplie une ligne d'une matrice par 3, son déterminant est multiplié par 3.", reponse: true, justification: "Propriété b : une seule rangée multipliée." },
    { enonce: "Si on multiplie tous les termes d'une matrice d'ordre 3 par 2, son déterminant est multiplié par 2.", reponse: false, justification: "Chacune des trois lignes est multipliée par 2 : le déterminant est multiplié par $2^3=8$." },
    { enonce: "Ajouter à une ligne un multiple d'une autre ligne ne change pas le déterminant.", reponse: true, justification: "Propriété c de la synthèse 10." },
    { enonce: "Le déterminant d'une matrice qui a deux colonnes égales est nul.", reponse: true, justification: "Propriété d 2 : rangées identiques." },
    { enonce: "Le déterminant $\\begin{vmatrix}1&2&3\\\\0&0&0\\\\4&5&6\\end{vmatrix}$ vaut 0.", reponse: true, justification: "Une ligne est nulle." },
    { enonce: "Le cofacteur d'un terme est toujours égal à son mineur.", reponse: false, justification: "Cofacteur $=(-1)^{i+j}\\times$ mineur : opposé du mineur si i + j est impair." },
    { enonce: "On peut développer un déterminant selon n'importe quelle ligne ou colonne.", reponse: true, justification: "Synthèse 9 (11.6) : le résultat est le même." },
  ],
  systemes: [
    { enonce: "$\\{(3\\,;4\\,;-2)\\}$ peut être l'ensemble des solutions d'un système linéaire à trois inconnues.", reponse: true, justification: "Un point : le système a une solution unique." },
    { enonce: "$\\{(3\\,;4\\,;-2)\\,;(1\\,;6\\,;-1)\\}$ peut être l'ensemble des solutions d'un système linéaire.", reponse: false, justification: "Avec deux solutions distinctes, toute la droite qui les joint est solution." },
    { enonce: "∅ peut être l'ensemble des solutions d'un système linéaire.", reponse: true, justification: "Un système impossible n'a aucune solution." },
    { enonce: "$\\mathbb{R}^3$ peut être l'ensemble des solutions d'un système linéaire à trois inconnues.", reponse: true, justification: "Par exemple si toutes les équations sont $0=0$." },
    { enonce: "$\\{4\\,;-2\\,;3\\}$ peut être l'ensemble des solutions d'un système linéaire à trois inconnues.", reponse: false, justification: "Ce sont des nombres, pas des triplets $(x\\,;y\\,;z)$." },
    { enonce: "Un système de deux équations à trois inconnues a toujours une infinité de solutions.", reponse: false, justification: "Il peut être impossible (deux plans parallèles distincts)." },
    { enonce: "Un système de deux équations à trois inconnues n'a jamais une solution unique.", reponse: true, justification: "Deux plans n'ont jamais un seul point commun : ∅, une droite ou un plan." },
    { enonce: "Multiplier les deux membres d'une équation par un réel non nul donne un système équivalent.", reponse: true, justification: "Les solutions ne changent pas (synthèse 20)." },
    { enonce: "Dans la méthode de Gauss, l'opération $L_2\\leftarrow 0\\,L_2+L_1$ est permise.", reponse: false, justification: "Le coefficient de la ligne remplacée doit être non nul, sinon on perd une équation." },
    { enonce: "Dans la méthode de Gauss, une opération sur une ligne s'applique aussi au terme indépendant.", reponse: true, justification: "On combine des équations entières, membres de droite compris." },
    { enonce: "Si la matrice échelonnée a une ligne $(0\\;0\\;0\\,|\\,0)$, le système est impossible.", reponse: false, justification: "$0=0$ est toujours vraie : une inconnue devient libre (indéterminé), si aucune autre ligne n'est impossible." },
    { enonce: "Si la matrice échelonnée a une ligne $(0\\;0\\;0\\,|\\,5)$, le système est impossible.", reponse: true, justification: "Elle correspond à $0=5$." },
  ],
  cramer: [
    { enonce: "Un système de Cramer a autant d'équations que d'inconnues et un déterminant $|A|$ non nul.", reponse: true, justification: "C'est la définition (11.12)." },
    { enonce: "Si $|A|=0$, le système n'a aucune solution.", reponse: false, justification: "Il peut aussi avoir une infinité de solutions : il faut l'étudier (Gauss)." },
    { enonce: "Si $|A|\\neq 0$, le système a une solution unique.", reponse: true, justification: "C'est un système de Cramer." },
    { enonce: "Dans la règle de Cramer, $|A_1|$ s'obtient en remplaçant la première ligne de A par les termes indépendants.", reponse: false, justification: "On remplace la première colonne (celle de $x_1$)." },
    { enonce: "Règle de Cramer : $x_i=\\dfrac{|A_i|}{|A|}$.", reponse: true, justification: "Formule 11.13." },
    { enonce: "Pour $\\begin{cases}2v+3w=3\\\\4v+5w=4\\end{cases}$, $|A|=22$.", reponse: false, justification: "$|A|=2\\cdot 5-4\\cdot 3=-2$ : on SOUSTRAIT le second produit (exemple du manuel)." },
    { enonce: "Deux droites du plan dont le système a $|A|\\neq 0$ sont sécantes.", reponse: true, justification: "Solution unique : un seul point commun." },
    { enonce: "Le système $\\begin{cases}2x+3y=1\\\\4x+6y=2\\end{cases}$ représente deux droites parallèles distinctes.", reponse: false, justification: "La seconde équation est le double de la première : les droites sont confondues." },
    { enonce: "Si un système de trois équations à trois inconnues est simplement indéterminé, les trois plans ont une droite commune.", reponse: true, justification: "Une inconnue libre : l'ensemble des solutions est une droite." },
    { enonce: "Si un système de trois équations à trois inconnues est impossible, les trois plans sont parallèles.", reponse: false, justification: "Ils peuvent aussi se couper deux à deux suivant des droites parallèles, ou deux plans parallèles être coupés par le troisième." },
    { enonce: "Si un système de trois équations à trois inconnues est doublement indéterminé, les trois plans sont confondus.", reponse: true, justification: "Les trois équations sont équivalentes : un plan de solutions." },
  ],
  piegesClassiques: [
    { enonce: "« Trois équations, trois inconnues » suffit pour avoir une solution unique.", reponse: false, justification: "Il faut $|A|\\neq 0$ ; sinon le système est impossible ou indéterminé." },
    { enonce: "$x+y+z=1$ et $2x+2y+2z=5$ sont deux plans parallèles distincts.", reponse: true, justification: "Coefficients proportionnels (× 2), termes constants non : $2\\neq 5$." },
    { enonce: "Pour la distance d'un point à un plan, on peut oublier la valeur absolue : le résultat est toujours positif.", reponse: false, justification: "Le numérateur $ax_P+by_P+cz_P-d$ peut être négatif ; une distance, jamais." },
    { enonce: "La distance du point $(0\\,;3\\,;2)$ au plan $z=0$ vaut 2.", reponse: true, justification: "C'est la cote du point (manuel, ex. 16 a)." },
    { enonce: "Dans $\\dfrac{|ax_P+by_P+cz_P-d|}{\\sqrt{a^2+b^2+c^2}}$, on peut remplacer la racine par $a^2+b^2+c^2$.", reponse: false, justification: "La racine est indispensable : c'est la norme du vecteur normal." },
    { enonce: "Pour éliminer λ et μ d'un système paramétrique de plan, on peut utiliser deux fois les équations (1) et (2).", reponse: false, justification: "Il faut utiliser les trois équations : reprendre le même groupe ne donne rien de nouveau (synthèse 7)." },
    { enonce: "Règle de Sarrus : on ajoute les produits descendants et on soustrait les produits montants.", reponse: true, justification: "C'est la règle du cours." },
    { enonce: "Le point $(a\\,;b\\,;c)$ appartient toujours au plan $ax+by+cz=d$.", reponse: false, justification: "$(a\\,;b\\,;c)$ est un vecteur normal, pas un point du plan." },
    { enonce: "« $0x_3=0$ » montre que le système est impossible.", reponse: false, justification: "Cette équation est toujours vraie : $x_3$ est libre." },
    { enonce: "Si $|A|=0$, on ne peut pas appliquer la règle de Cramer.", reponse: true, justification: "On abandonne la règle et on étudie le système autrement." },
    { enonce: "Le cofacteur de $a_{12}$ est l'opposé de son mineur.", reponse: true, justification: "Le signe vaut $(-1)^{1+2}=-1$." },
    { enonce: "Le mineur de $a_{12}$ s'obtient en supprimant la ligne 2 et la colonne 1.", reponse: false, justification: "On supprime la ligne 1 et la colonne 2 (la ligne et la colonne de $a_{12}$)." },
  ],
};
