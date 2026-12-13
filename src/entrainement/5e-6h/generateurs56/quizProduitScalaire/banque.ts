/**
 * Banque vrai/faux du quiz 56gen152 « Vrai ou faux : produit scalaire » (5e (6h), « Géométrie vectorielle du plan et de
 * l'espace », chantier GÉNÉRATEURS B du 13/12/2026). Affirmations pré-écrites, un thème par notion de la partie
 * « produit scalaire » du cours (nombre ou vecteur, définition et signe, projection, propriétés, repère orthonormé,
 * orthogonalité, Al Kashi, travail d'une force) plus les pièges classiques ; vraies et fausses à parts presque égales.
 * L'exercice 5 du manuel (« Nombre ou vecteur ? ») et les propriétés 10.13 y sont, avec leurs fausses variantes.
 *
 * Règle `.claude/rules/quiz-generators.md` : une VÉRIFICATION RAPIDE (reconnaître une définition, une propriété, un
 * signe, un produit de deux ou trois composantes simples), jamais un calcul à plusieurs étapes. Chaque affirmation
 * chiffrée a été recalculée (collecteur du chantier).
 *
 * Notation : chaînes `RichText` — `$…$` = KaTeX en ligne (`TexteRiche5e` à l'écran, `lib/banquesVraiFaux.ts` pour le
 * papier). Produit scalaire noté u⃗ • v⃗ (`\bullet`), comme le manuel. Français simple : phrases courtes.
 */
import type { QuestionVraiFaux5e, VarianteQuizProduitScalaire } from "./core/quizProduitScalaire.types";

const UV = "$\\vec{u}\\bullet\\vec{v}$";

export const BANQUE_QUIZ_PRODUIT_SCALAIRE: Record<VarianteQuizProduitScalaire, QuestionVraiFaux5e[]> = {
  nombreOuVecteur: [
    { enonce: `Le produit scalaire ${UV} est un nombre réel.`, reponse: true, justification: "C'est un nombre, pas un vecteur : la somme de deux vecteurs et le produit d'un vecteur par un réel sont des vecteurs, le produit scalaire non." },
    { enonce: `Le produit scalaire ${UV} est un vecteur.`, reponse: false, justification: "C'est un nombre réel : $\\|\\vec{u}\\|\\cdot\\|\\vec{v}\\|\\cdot\\cos\\theta$." },
    { enonce: "$3\\vec{u}+\\vec{v}$ est un vecteur.", reponse: true, justification: "Un réel fois un vecteur, plus un vecteur : c'est un vecteur." },
    { enonce: "$(3\\vec{u}\\bullet\\vec{v})\\cdot\\vec{w}$ est un nombre.", reponse: false, justification: "$3\\vec{u}\\bullet\\vec{v}$ est un nombre ; ce nombre multiplie le vecteur $\\vec{w}$ : on obtient un vecteur." },
    { enonce: "$(\\vec{v}\\bullet\\vec{w})\\cdot 3\\vec{u}$ est un vecteur.", reponse: true, justification: "Un nombre ($\\vec{v}\\bullet\\vec{w}$) multiplie le vecteur $3\\vec{u}$." },
    { enonce: "$(\\vec{u}+\\vec{v})\\bullet(\\vec{u}-\\vec{v})$ est un vecteur.", reponse: false, justification: "C'est le produit scalaire de deux vecteurs : un nombre." },
    { enonce: "$(3\\vec{u}+2\\vec{v})\\bullet\\vec{w}$ est un nombre.", reponse: true, justification: "C'est le produit scalaire du vecteur $3\\vec{u}+2\\vec{v}$ par le vecteur $\\vec{w}$." },
    { enonce: "$\\big(\\vec{u}\\bullet(\\vec{u}+\\vec{v})\\big)\\cdot(\\vec{r}-\\vec{s})$ est un nombre.", reponse: false, justification: "Le premier facteur est un nombre, le second un vecteur : le résultat est un vecteur." },
    { enonce: "L'écriture $(\\vec{u}\\bullet\\vec{v})\\bullet\\vec{w}$ a un sens.", reponse: false, justification: "$\\vec{u}\\bullet\\vec{v}$ est un nombre : on ne peut pas faire le produit scalaire d'un nombre par un vecteur." },
    { enonce: "Le carré scalaire $\\vec{u}^{2}=\\vec{u}\\bullet\\vec{u}$ est un nombre positif ou nul.", reponse: true, justification: "C'est le carré de la norme : $\\|\\vec{u}\\|^{2}\\geq 0$." },
    { enonce: "Le travail d'une force est un vecteur, car la force et le déplacement sont des vecteurs.", reponse: false, justification: "Le travail $W=\\vec{F}\\bullet\\vec{d}$ est un produit scalaire : un nombre (en joules)." },
  ],
  definition: [
    { enonce: "Si $\\vec{u}$ et $\\vec{v}$ ne sont pas nuls, $\\vec{u}\\bullet\\vec{v}=\\|\\vec{u}\\|\\cdot\\|\\vec{v}\\|\\cdot\\cos\\theta$, où θ est l'angle entre les deux vecteurs.", reponse: true, justification: "C'est la définition du cours." },
    { enonce: "Si $\\vec{u}=\\vec{0}$, alors $\\vec{u}\\bullet\\vec{v}=0$ pour tout vecteur $\\vec{v}$.", reponse: true, justification: "Par définition, le produit scalaire d'un vecteur nul par un vecteur est nul." },
    { enonce: "Si $\\|\\vec{u}\\|=6$, $\\|\\vec{v}\\|=7$ et θ = 60°, alors $\\vec{u}\\bullet\\vec{v}=21$.", reponse: true, justification: "$6\\cdot 7\\cdot\\cos 60^\\circ=42\\cdot\\frac{1}{2}=21$." },
    { enonce: "Si $\\|\\vec{u}\\|=3$, $\\|\\vec{v}\\|=2$ et θ = 0°, alors $\\vec{u}\\bullet\\vec{v}=0$.", reponse: false, justification: "$\\cos 0^\\circ=1$ : $\\vec{u}\\bullet\\vec{v}=6$." },
    { enonce: "Si $\\|\\vec{u}\\|=8$, $\\|\\vec{v}\\|=2$ et θ = 180°, alors $\\vec{u}\\bullet\\vec{v}=-16$.", reponse: true, justification: "$\\cos 180^\\circ=-1$ : $8\\cdot 2\\cdot(-1)=-16$." },
    { enonce: "Si l'angle entre deux vecteurs non nuls est obtus, leur produit scalaire est négatif.", reponse: true, justification: "Le cosinus d'un angle obtus est négatif, les normes sont positives." },
    { enonce: "Si l'angle entre deux vecteurs non nuls est aigu, leur produit scalaire est négatif.", reponse: false, justification: "Le cosinus d'un angle aigu est positif : le produit scalaire est positif." },
    { enonce: "Le produit scalaire de deux vecteurs ne dépend que de leurs normes et de l'angle qu'ils forment.", reponse: true, justification: "C'est ce que dit la définition $\\|\\vec{u}\\|\\cdot\\|\\vec{v}\\|\\cdot\\cos\\theta$." },
    { enonce: "Pour calculer $\\overrightarrow{AB}\\bullet\\overrightarrow{BC}$, on utilise l'angle $\\widehat{ABC}$.", reponse: false, justification: "L'angle entre deux vecteurs se lit quand ils partent du même point : $\\overrightarrow{AB}$ et $\\overrightarrow{BC}$ font l'angle $180^\\circ-\\widehat{ABC}$." },
    { enonce: "Le produit scalaire de deux vecteurs de l'espace se définit comme dans le plan : deux vecteurs ont toujours des représentants dans un même plan.", reponse: true, justification: "On les fait partir d'un même point : ils sont dans un même plan, où l'on mesure leur angle." },
    { enonce: "Si $\\|\\vec{u}\\|=3$, $\\|\\vec{v}\\|=2$ et $\\vec{u}\\bullet\\vec{v}=7$, ces données sont possibles.", reponse: false, justification: "$|\\vec{u}\\bullet\\vec{v}|\\leq\\|\\vec{u}\\|\\cdot\\|\\vec{v}\\|=6$ : un cosinus ne dépasse pas 1." },
    { enonce: "Si $\\|\\vec{u}\\|=4$, $\\|\\vec{v}\\|=5$ et θ = 45°, alors $\\vec{u}\\bullet\\vec{v}=10\\sqrt{2}$.", reponse: true, justification: "$20\\cdot\\frac{\\sqrt{2}}{2}=10\\sqrt{2}$." },
  ],
  projection: [
    { enonce: "Si E est le projeté orthogonal de C sur la droite AB, alors $\\overrightarrow{AB}\\bullet\\overrightarrow{AC}=\\overrightarrow{AB}\\bullet\\overrightarrow{AE}$.", reponse: true, justification: "C'est la propriété « produit scalaire et projection orthogonale »." },
    { enonce: "Si $\\overrightarrow{AB}$ et $\\overrightarrow{AE}$ sont de même sens, $\\overrightarrow{AB}\\bullet\\overrightarrow{AE}=|AB|\\cdot|AE|$.", reponse: true, justification: "L'angle vaut 0°, son cosinus vaut 1." },
    { enonce: "Si $\\overrightarrow{AB}$ et $\\overrightarrow{AE}$ sont de sens contraires, $\\overrightarrow{AB}\\bullet\\overrightarrow{AE}=|AB|\\cdot|AE|$.", reponse: false, justification: "L'angle vaut 180° : $\\overrightarrow{AB}\\bullet\\overrightarrow{AE}=-|AB|\\cdot|AE|$." },
    { enonce: "Dans un carré ABCD de côté 3, $\\overrightarrow{AB}\\bullet\\overrightarrow{AC}=9$.", reponse: true, justification: "Le projeté de C sur la droite AB est B : $\\overrightarrow{AB}\\bullet\\overrightarrow{AB}=9$." },
    { enonce: "Dans un carré ABCD de côté 3, $\\overrightarrow{AB}\\bullet\\overrightarrow{AD}=9$.", reponse: false, justification: "Les côtés AB et AD sont perpendiculaires : le produit scalaire est nul." },
    { enonce: "Dans un cube ABCDEFGH d'arête 2, $\\overrightarrow{AB}\\bullet\\overrightarrow{AG}=4$.", reponse: true, justification: "Le projeté de G sur la droite AB est B : $\\overrightarrow{AB}\\bullet\\overrightarrow{AB}=4$." },
    { enonce: "Dans un cube ABCDEFGH d'arête 2, $\\overrightarrow{AB}\\bullet\\overrightarrow{GH}=4$.", reponse: false, justification: "$\\overrightarrow{GH}=\\overrightarrow{BA}$ : le produit vaut $-4$." },
    { enonce: "Dans un triangle équilatéral ABC de côté 1, $\\overrightarrow{AB}\\bullet\\overrightarrow{AC}=\\frac{1}{2}$.", reponse: true, justification: "Le projeté de C sur AB est le milieu de [AB] (ou : $1\\cdot 1\\cdot\\cos 60^\\circ$)." },
    { enonce: "Dans un triangle équilatéral ABC de côté 1, $\\overrightarrow{AB}\\bullet\\overrightarrow{BC}=\\frac{1}{2}$.", reponse: false, justification: "Les vecteurs $\\overrightarrow{AB}$ et $\\overrightarrow{BC}$ font un angle de 120° : le produit vaut $-\\frac{1}{2}$." },
    { enonce: "Pour utiliser la projection, on peut projeter n'importe lequel des deux vecteurs sur la droite de l'autre.", reponse: true, justification: "Le produit scalaire est symétrique : $\\vec{u}\\bullet\\vec{v}=\\vec{v}\\bullet\\vec{u}$." },
    { enonce: "Si le projeté orthogonal de C sur la droite AB est A, alors $\\overrightarrow{AB}\\bullet\\overrightarrow{AC}=0$.", reponse: true, justification: "Alors $\\overrightarrow{AB}\\bullet\\overrightarrow{AA}=0$ : les droites AB et AC sont perpendiculaires." },
  ],
  proprietes: [
    { enonce: "Pour tous vecteurs, $\\vec{u}\\bullet\\vec{v}=\\vec{v}\\bullet\\vec{u}$.", reponse: true, justification: "Le produit scalaire est commutatif (symétrique)." },
    { enonce: "Pour tous vecteurs, $\\vec{u}\\bullet(\\vec{v}+\\vec{w})=\\vec{u}\\bullet\\vec{v}+\\vec{u}\\bullet\\vec{w}$.", reponse: true, justification: "Distributivité par rapport à l'addition des vecteurs." },
    { enonce: "Pour tout réel k, $k(\\vec{v}\\bullet\\vec{w})=(k\\vec{v})\\bullet\\vec{w}$.", reponse: true, justification: "Associativité mixte." },
    { enonce: "Pour tout réel k, $(k\\vec{v})\\bullet(k\\vec{w})=k(\\vec{v}\\bullet\\vec{w})$.", reponse: false, justification: "Le réel sort deux fois : $(k\\vec{v})\\bullet(k\\vec{w})=k^{2}(\\vec{v}\\bullet\\vec{w})$." },
    { enonce: "$\\vec{u}\\bullet\\vec{u}=\\|\\vec{u}\\|^{2}$.", reponse: true, justification: "L'angle entre $\\vec{u}$ et lui-même vaut 0°." },
    { enonce: "$\\|\\vec{u}\\|=\\vec{u}\\bullet\\vec{u}$.", reponse: false, justification: "$\\|\\vec{u}\\|=\\sqrt{\\vec{u}\\bullet\\vec{u}}$." },
    { enonce: "Si $\\|\\vec{u}\\|=3$, alors $\\vec{u}\\bullet\\vec{u}=9$.", reponse: true, justification: "Carré scalaire : $3^{2}=9$." },
    { enonce: "Pour tous vecteurs, $\\vec{u}\\bullet\\vec{v}\\leq\\|\\vec{u}\\|\\cdot\\|\\vec{v}\\|$.", reponse: true, justification: "Inégalité de Cauchy-Schwarz : un cosinus vaut au plus 1." },
    { enonce: "Pour tous vecteurs, $\\vec{u}\\bullet\\vec{v}\\geq\\|\\vec{u}\\|\\cdot\\|\\vec{v}\\|$.", reponse: false, justification: "C'est l'inverse : $\\vec{u}\\bullet\\vec{v}\\leq\\|\\vec{u}\\|\\cdot\\|\\vec{v}\\|$ (Cauchy-Schwarz)." },
    { enonce: "$\\|\\vec{u}+\\vec{v}\\|^{2}=\\|\\vec{u}\\|^{2}+\\|\\vec{v}\\|^{2}+2\\,\\vec{u}\\bullet\\vec{v}$.", reponse: true, justification: "On développe $(\\vec{u}+\\vec{v})\\bullet(\\vec{u}+\\vec{v})$." },
    { enonce: "$\\|\\vec{u}+\\vec{v}\\|=\\|\\vec{u}\\|+\\|\\vec{v}\\|$ pour tous vecteurs.", reponse: false, justification: "Seulement si les vecteurs ont même direction et même sens ; en général, on développe le carré scalaire." },
    { enonce: "$(\\vec{u}+\\vec{v})\\bullet(\\vec{u}-\\vec{v})=\\|\\vec{u}\\|^{2}-\\|\\vec{v}\\|^{2}$.", reponse: true, justification: "On développe : les termes $\\vec{u}\\bullet\\vec{v}$ se compensent." },
  ],
  composantes: [
    { enonce: "Dans un repère orthonormé, $\\begin{pmatrix}3\\\\1\\end{pmatrix}\\bullet\\begin{pmatrix}2\\\\3\\end{pmatrix}=9$.", reponse: true, justification: "$3\\cdot 2+1\\cdot 3=9$." },
    { enonce: "Dans un repère orthonormé, $\\begin{pmatrix}1\\\\-1\\\\2\\end{pmatrix}\\bullet\\begin{pmatrix}2\\\\3\\\\-1\\end{pmatrix}=-3$.", reponse: true, justification: "$2-3-2=-3$." },
    { enonce: "Dans un repère orthonormé, $\\begin{pmatrix}1\\\\2\\\\3\\end{pmatrix}\\bullet\\begin{pmatrix}1\\\\1\\\\1\\end{pmatrix}=\\begin{pmatrix}1\\\\2\\\\3\\end{pmatrix}$.", reponse: false, justification: "Le produit scalaire est un nombre : $1+2+3=6$." },
    { enonce: "Dans un repère orthonormé de l'espace, $\\|\\vec{u}\\|=\\sqrt{x^{2}+y^{2}+z^{2}}$.", reponse: true, justification: "$\\|\\vec{u}\\|=\\sqrt{\\vec{u}\\bullet\\vec{u}}$ et $\\vec{u}\\bullet\\vec{u}=x^{2}+y^{2}+z^{2}$." },
    { enonce: "La norme de $\\begin{pmatrix}2\\\\-1\\\\2\\end{pmatrix}$ vaut 3.", reponse: true, justification: "$\\sqrt{4+1+4}=\\sqrt{9}=3$." },
    { enonce: "La norme de $\\begin{pmatrix}2\\\\-1\\\\2\\end{pmatrix}$ vaut 9.", reponse: false, justification: "9 est le carré de la norme ; la norme vaut 3." },
    { enonce: "La formule $xx'+yy'+zz'$ du produit scalaire est valable dans n'importe quel repère.", reponse: false, justification: "Seulement dans un repère ORTHONORMÉ (axes perpendiculaires, même unité)." },
    { enonce: "La distance entre $A(1\\,;\\,0\\,;\\,0)$ et $B(0\\,;\\,0\\,;\\,1)$ vaut $\\sqrt{2}$.", reponse: true, justification: "$\\overrightarrow{AB}=(-1\\,;0\\,;1)$, norme $\\sqrt{2}$." },
    { enonce: "Dans un repère orthonormé, $\\cos\\theta=\\dfrac{\\vec{u}\\bullet\\vec{v}}{\\|\\vec{u}\\|\\cdot\\|\\vec{v}\\|}$ pour deux vecteurs non nuls.", reponse: true, justification: "On isole le cosinus dans la définition." },
    { enonce: "Si $\\vec{u}\\bullet\\vec{v}=5$, $\\|\\vec{u}\\|=\\sqrt{13}$ et $\\|\\vec{v}\\|=\\sqrt{17}$, l'angle entre les vecteurs est obtus.", reponse: false, justification: "Le produit scalaire est positif : l'angle est aigu." },
    { enonce: "Les composantes de $\\overrightarrow{AB}$ s'obtiennent en faisant « coordonnées de A moins coordonnées de B ».", reponse: false, justification: "C'est l'inverse : arrivée moins départ, B − A." },
  ],
  orthogonalite: [
    { enonce: "Deux vecteurs sont orthogonaux si et seulement si leur produit scalaire est nul.", reponse: true, justification: "C'est la caractérisation du cours (le vecteur nul est orthogonal à tous)." },
    { enonce: "$\\begin{pmatrix}2\\\\5\\end{pmatrix}$ et $\\begin{pmatrix}5\\\\-2\\end{pmatrix}$ sont orthogonaux.", reponse: true, justification: "$10-10=0$." },
    { enonce: "$\\begin{pmatrix}2\\\\3\\end{pmatrix}$ et $\\begin{pmatrix}-6\\\\4\\end{pmatrix}$ sont orthogonaux.", reponse: true, justification: "$-12+12=0$." },
    { enonce: "$\\begin{pmatrix}-2\\\\-3\\end{pmatrix}$ et $\\begin{pmatrix}2\\\\3\\end{pmatrix}$ sont orthogonaux.", reponse: false, justification: "$-4-9=-13\\neq 0$ : ils sont colinéaires, de sens contraires." },
    { enonce: "$\\begin{pmatrix}1\\\\2\\\\-5\\end{pmatrix}$ et $\\begin{pmatrix}3\\\\1\\\\1\\end{pmatrix}$ sont orthogonaux.", reponse: true, justification: "$3+2-5=0$." },
    { enonce: "$\\begin{pmatrix}1\\\\1\\\\1\\end{pmatrix}$ et $\\begin{pmatrix}1\\\\-1\\\\1\\end{pmatrix}$ sont orthogonaux.", reponse: false, justification: "$1-1+1=1\\neq 0$." },
    { enonce: "Le vecteur nul est orthogonal à tous les vecteurs.", reponse: true, justification: "Son produit scalaire avec n'importe quel vecteur est nul." },
    { enonce: "Si $\\vec{u}\\perp\\vec{v}$, alors $\\|\\vec{u}+\\vec{v}\\|^{2}=\\|\\vec{u}\\|^{2}+\\|\\vec{v}\\|^{2}$.", reponse: true, justification: "Le terme $2\\,\\vec{u}\\bullet\\vec{v}$ est nul : c'est Pythagore." },
    { enonce: "Si $\\vec{u}\\perp\\vec{v}$, alors $\\|\\vec{u}+\\vec{v}\\|^{2}=\\|\\vec{u}\\|^{2}\\cdot\\|\\vec{v}\\|^{2}$.", reponse: false, justification: "C'est une SOMME : $\\|\\vec{u}\\|^{2}+\\|\\vec{v}\\|^{2}$." },
    { enonce: "Pour que $\\begin{pmatrix}1\\\\-2\\end{pmatrix}$ et $\\begin{pmatrix}m\\\\1\\end{pmatrix}$ soient orthogonaux, il faut m = 2.", reponse: true, justification: "$m-2=0$." },
    { enonce: "Deux vecteurs non nuls de l'espace orthogonaux à un même vecteur sont colinéaires.", reponse: false, justification: "Dans un cube, $\\overrightarrow{AB}$ et $\\overrightarrow{AD}$ sont orthogonaux à $\\overrightarrow{AE}$ sans être colinéaires." },
    { enonce: "Deux vecteurs non nuls $\\overrightarrow{AB}$ et $\\overrightarrow{CD}$ du plan sont orthogonaux si et seulement si les droites AB et CD sont perpendiculaires.", reponse: true, justification: "C'est une conséquence du cours." },
  ],
  alKashi: [
    { enonce: "Dans un triangle ABC (a = |BC|, b = |CA|, c = |AB|), $a^{2}=b^{2}+c^{2}-2bc\\cos\\widehat{A}$.", reponse: true, justification: "C'est le théorème d'Al Kashi." },
    { enonce: "Dans un triangle ABC, $a^{2}=b^{2}+c^{2}+2bc\\cos\\widehat{A}$.", reponse: false, justification: "Le signe est « − » devant $2bc\\cos\\widehat{A}$." },
    { enonce: "Si $\\widehat{A}=90^\\circ$, le théorème d'Al Kashi redonne le théorème de Pythagore.", reponse: true, justification: "$\\cos 90^\\circ=0$ : $a^{2}=b^{2}+c^{2}$." },
    { enonce: "Le théorème d'Al Kashi se démontre en calculant le carré scalaire de $\\overrightarrow{BC}=\\overrightarrow{BA}+\\overrightarrow{AC}$.", reponse: true, justification: "C'est la démonstration du cours." },
    { enonce: "Le théorème d'Al Kashi ne s'applique qu'aux triangles rectangles.", reponse: false, justification: "Il s'applique à tout triangle (on l'appelle aussi « Pythagore généralisé »)." },
    { enonce: "Si b = 3, c = 5 et $\\widehat{A}=60^\\circ$, alors $a^{2}=19$.", reponse: true, justification: "$9+25-2\\cdot 3\\cdot 5\\cdot\\frac{1}{2}=34-15=19$." },
    { enonce: "Si b = 3, c = 5 et $\\widehat{A}=60^\\circ$, alors a = 19.", reponse: false, justification: "$a^{2}=19$, donc $a=\\sqrt{19}$." },
    { enonce: "Si $\\widehat{A}$ est obtus, alors $a^{2}>b^{2}+c^{2}$.", reponse: true, justification: "$\\cos\\widehat{A}<0$ : on retire un nombre négatif." },
    { enonce: "Si $a^{2}<b^{2}+c^{2}$, alors l'angle $\\widehat{A}$ est obtus.", reponse: false, justification: "Alors $\\cos\\widehat{A}>0$ : l'angle est aigu." },
    { enonce: "Connaissant les trois côtés d'un triangle, le théorème d'Al Kashi permet de calculer ses angles.", reponse: true, justification: "On isole le cosinus de chaque angle." },
    { enonce: "Dans le théorème d'Al Kashi, l'angle utilisé est celui qui est opposé au côté calculé.", reponse: true, justification: "$a$ est opposé au sommet A : on utilise $\\widehat{A}$, l'angle entre les côtés b et c." },
  ],
  travail: [
    { enonce: "Le travail d'une force constante $\\vec{F}$ pendant le déplacement $\\vec{d}$ vaut $W=\\vec{F}\\bullet\\vec{d}$.", reponse: true, justification: "C'est la définition : $W=F\\cdot d\\cdot\\cos\\theta$." },
    { enonce: "Un travail se mesure en joules ; une force en newtons ; un déplacement en mètres.", reponse: true, justification: "1 J = 1 N · 1 m." },
    { enonce: "Un tracteur tire une remorque avec 1 800 N sur 100 m, dans le sens du déplacement : le travail vaut 180 000 J.", reponse: true, justification: "$1\\,800\\cdot 100\\cdot\\cos 0^\\circ=180\\,000$." },
    { enonce: "Un cycliste freine avec 50 N sur 10 m : le travail de la force de freinage vaut 500 J.", reponse: false, justification: "La force est opposée au déplacement : $W=-500$ J (travail résistant)." },
    { enonce: "Une force perpendiculaire au déplacement ne travaille pas.", reponse: true, justification: "$\\cos 90^\\circ=0$ : son travail est nul." },
    { enonce: "Le fil qui retient un lustre immobile fournit un travail positif.", reponse: false, justification: "Il n'y a pas de déplacement : le travail est nul." },
    { enonce: "Un travail moteur est positif.", reponse: true, justification: "La force aide le mouvement : l'angle est aigu, le cosinus positif." },
    { enonce: "Quand on monte un objet, le travail de son poids est positif.", reponse: false, justification: "Le poids va vers le bas, le déplacement vers le haut : le travail du poids est résistant (négatif)." },
    { enonce: "Le poids d'un objet de 50 kg vaut environ 490 N (avec g = 9,81 N/kg).", reponse: true, justification: "$50\\cdot 9{,}81=490{,}5$ N." },
    { enonce: "Pour monter un meuble de 50 kg de 6 m, il faut fournir environ 300 J.", reponse: false, justification: "$50\\cdot 9{,}81\\cdot 6\\approx 2\\,943$ J : on oublie souvent g." },
    { enonce: "Seule la composante de la force dans la direction du déplacement travaille.", reponse: true, justification: "C'est la composante efficace : $F\\cos\\theta$." },
  ],
  piegesClassiques: [
    { enonce: "Si $\\vec{u}\\bullet\\vec{v}=0$, alors $\\vec{u}=\\vec{0}$ ou $\\vec{v}=\\vec{0}$.", reponse: false, justification: "Deux vecteurs non nuls orthogonaux ont un produit scalaire nul." },
    { enonce: "Si $\\vec{u}\\bullet\\vec{v}=\\vec{u}\\bullet\\vec{w}$ avec $\\vec{u}\\neq\\vec{0}$, alors $\\vec{v}=\\vec{w}$.", reponse: false, justification: "On a seulement $\\vec{u}\\bullet(\\vec{v}-\\vec{w})=0$ : $\\vec{v}-\\vec{w}$ est orthogonal à $\\vec{u}$." },
    { enonce: "Si $k\\vec{v}=\\vec{0}$, alors $k=0$ ou $\\vec{v}=\\vec{0}$.", reponse: true, justification: "C'est vrai pour le produit d'un vecteur par un réel (« produit nul »)." },
    { enonce: "$(\\vec{u}\\bullet\\vec{v})\\cdot\\vec{w}=\\vec{u}\\cdot(\\vec{v}\\bullet\\vec{w})$ pour tous vecteurs.", reponse: false, justification: "Le premier est un vecteur colinéaire à $\\vec{w}$, le second un vecteur colinéaire à $\\vec{u}$." },
    { enonce: "Le produit scalaire de deux vecteurs peut être négatif.", reponse: true, justification: "Quand l'angle entre eux est obtus." },
    { enonce: "Le carré scalaire d'un vecteur peut être négatif.", reponse: false, justification: "$\\vec{u}\\bullet\\vec{u}=\\|\\vec{u}\\|^{2}\\geq 0$." },
    { enonce: "Deux vecteurs colinéaires de même sens ont un produit scalaire égal au produit de leurs normes.", reponse: true, justification: "L'angle vaut 0°, le cosinus 1." },
    { enonce: "Deux vecteurs orthogonaux sont colinéaires.", reponse: false, justification: "Sauf si l'un est nul, deux vecteurs orthogonaux ne sont jamais colinéaires." },
    { enonce: "Pour l'angle d'un triangle en A, on utilise les vecteurs $\\overrightarrow{BA}$ et $\\overrightarrow{AC}$.", reponse: false, justification: "Les deux vecteurs doivent partir de A : $\\overrightarrow{AB}$ et $\\overrightarrow{AC}$." },
    { enonce: "Pour trouver un angle avec la calculatrice, elle doit être réglée en degrés si on veut un angle en degrés.", reponse: true, justification: "Sinon, cos⁻¹ donne l'angle en radians." },
    { enonce: "$\\|-2\\vec{u}\\|=-2\\|\\vec{u}\\|$.", reponse: false, justification: "Une norme est positive : $\\|-2\\vec{u}\\|=2\\|\\vec{u}\\|$." },
  ],
};
