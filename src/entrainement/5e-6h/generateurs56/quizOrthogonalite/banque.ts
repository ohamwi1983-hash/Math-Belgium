/**
 * Banque vrai/faux du quiz 56gen130 « Orthogonalité dans l'espace » (5e (6h), chantier GÉNÉRATEURS du 13/12/2026).
 * Affirmations pré-écrites, un thème par point du chapitre (droites orthogonales, droite perpendiculaire à un plan,
 * plans perpendiculaires, perpendiculaire commune, distances, plan médiateur) plus les pièges classiques ; vraies et
 * fausses à parts presque égales. Les propriétés de l'exercice 2 du manuel (a à k) y sont, avec leurs fausses variantes.
 *
 * Règle `.claude/rules/quiz-generators.md` : une VÉRIFICATION RAPIDE (lire une figure de cube connue, reconnaître une
 * définition, un critère, une longueur a√2 ou a√3), jamais un calcul à plusieurs étapes. Chaque affirmation est
 * vérifiée (coordonnées d'un cube ABCDEFGH, arêtes AE, BF, CG, DH parallèles).
 *
 * Notation : chaînes `RichText` — `$…$` = KaTeX en ligne (`TexteRiche5e` à l'écran, `lib/banquesVraiFaux.ts` pour le
 * papier). Français simple : phrases courtes.
 */
import type { QuestionVraiFaux5e, VarianteQuizOrthogonalite } from "./core/quizOrthogonalite.types";

const CUBE = "Dans un cube $ABCDEFGH$ (arêtes $AE$, $BF$, $CG$, $DH$ parallèles)";
const cubeArete = (a: string) => `Dans un cube $ABCDEFGH$ d'arête $${a}$ (arêtes $AE$, $BF$, $CG$, $DH$ parallèles)`;

export const BANQUE_QUIZ_ORTHOGONALITE: Record<VarianteQuizOrthogonalite, QuestionVraiFaux5e[]> = {
  droitesOrthogonales: [
    { enonce: "Deux droites de l'espace sont orthogonales si la parallèle à l'une, menée par un point de l'autre, est perpendiculaire à cette autre droite.", reponse: true, justification: "C'est la définition du cours." },
    { enonce: "Deux droites orthogonales sont toujours sécantes.", reponse: false, justification: "Deux droites gauches peuvent être orthogonales : par exemple $AB$ et $CG$ dans un cube." },
    { enonce: "Deux droites perpendiculaires sont orthogonales.", reponse: true, justification: "Perpendiculaires veut dire orthogonales ET sécantes." },
    { enonce: "Deux droites orthogonales sont toujours perpendiculaires.", reponse: false, justification: "Elles ne sont perpendiculaires que si elles sont aussi sécantes." },
    { enonce: `${CUBE}, les droites $AB$ et $CG$ sont orthogonales.`, reponse: true, justification: "$CG$ est perpendiculaire à la face $ABCD$, qui contient $AB$." },
    { enonce: `${CUBE}, les droites $AB$ et $CG$ sont perpendiculaires.`, reponse: false, justification: "Elles sont gauches (aucun point commun, pas dans un même plan) : orthogonales, mais pas perpendiculaires." },
    { enonce: `${CUBE}, les droites $AB$ et $EH$ sont orthogonales.`, reponse: true, justification: "$EH$ est parallèle à $AD$, et $AD \\perp AB$." },
    { enonce: `${CUBE}, les droites $BD$ et $AF$ sont orthogonales.`, reponse: false, justification: "$DG$ est parallèle à $AF$, et le triangle $BDG$ est équilatéral : l'angle vaut $60^\\circ$." },
    { enonce: `${CUBE}, les droites $AC$ et $FH$ sont orthogonales.`, reponse: true, justification: "$FH$ est parallèle à $BD$, et les diagonales du carré $ABCD$ sont perpendiculaires." },
    { enonce: "Dans un cube, une arête est orthogonale à exactement quatre autres arêtes.", reponse: false, justification: "Elle est orthogonale à huit arêtes : quatre perpendiculaires et quatre gauches." },
    { enonce: "Dans un cube, une arête est orthogonale à huit autres arêtes.", reponse: true, justification: "Les huit arêtes des deux autres directions : quatre la coupent, quatre sont gauches." },
    { enonce: "Dans un cube, une arête et une diagonale du cube peuvent être orthogonales.", reponse: false, justification: "Jamais : la diagonale fait un angle aigu avec chaque arête (triangle rectangle formé avec une diagonale de face)." },
    { enonce: "La notation $a \\perp b$ veut dire que les droites $a$ et $b$ sont orthogonales.", reponse: true, justification: "On dit aussi perpendiculaires quand elles sont sécantes." },
    { enonce: "Deux droites gauches ne peuvent pas être orthogonales.", reponse: false, justification: "Contre-exemple : $AB$ et $CG$ dans un cube." },
    { enonce: "Si $a \\perp b$ et si $b \\parallel c$, alors $a \\perp c$.", reponse: true, justification: "L'orthogonalité ne dépend que des directions des droites." },
    { enonce: "Deux droites orthogonales à une même droite sont parallèles entre elles.", reponse: false, justification: "Dans un cube, $AB$ et $AD$ sont orthogonales à $AE$, mais elles sont sécantes." },
  ],
  droitePlan: [
    { enonce: "Une droite est perpendiculaire à un plan si elle est orthogonale à toutes les droites de ce plan.", reponse: true, justification: "C'est la définition du cours." },
    { enonce: "Pour montrer qu'une droite est perpendiculaire à un plan, il suffit qu'elle soit orthogonale à deux droites sécantes de ce plan.", reponse: true, justification: "C'est le critère du cours." },
    { enonce: "Pour montrer qu'une droite est perpendiculaire à un plan, il suffit qu'elle soit orthogonale à une droite de ce plan.", reponse: false, justification: "Une seule droite ne suffit pas : il en faut deux sécantes." },
    { enonce: "Une droite orthogonale à deux droites parallèles d'un plan est perpendiculaire à ce plan.", reponse: false, justification: "Il faut deux droites SÉCANTES. Dans un cube, $AH$ est orthogonale à $AB$ et à $DC$, mais pas perpendiculaire au plan $ABCD$." },
    { enonce: "Par un point donné, il passe une seule droite perpendiculaire à un plan donné.", reponse: true, justification: "C'est une propriété admise du cours." },
    { enonce: "Par un point donné, il passe un seul plan perpendiculaire à une droite donnée.", reponse: true, justification: "C'est une propriété admise du cours." },
    { enonce: "Par un point d'une droite, il passe une seule droite perpendiculaire à cette droite.", reponse: false, justification: "Il en passe une infinité : toutes celles du plan perpendiculaire à la droite en ce point." },
    { enonce: `${CUBE}, la droite $AE$ est perpendiculaire au plan $ABC$.`, reponse: true, justification: "$AE$ est orthogonale aux droites sécantes $AB$ et $AD$ de ce plan." },
    { enonce: `${CUBE}, la diagonale $AG$ est perpendiculaire au plan $BDE$.`, reponse: true, justification: "$AG$ est orthogonale à $BD$ et à $BE$ (chacune est perpendiculaire à un plan diagonal qui contient $AG$)." },
    { enonce: "Dans un parallélépipède rectangle $ABCDEFGH$ qui n'est pas un cube, la diagonale $AG$ est toujours perpendiculaire au plan $BDE$.", reponse: false, justification: "Si la face $ABCD$ n'est pas un carré, $BD$ n'est pas orthogonale à $AG$." },
    { enonce: `${CUBE}, la droite $BD$ est perpendiculaire au plan $ABF$.`, reponse: false, justification: "$BD$ n'est pas orthogonale à $AB$ : elles font un angle de $45^\\circ$." },
    { enonce: "Deux droites sont orthogonales si et seulement si l'une est incluse dans un plan perpendiculaire à l'autre.", reponse: true, justification: "C'est le critère d'orthogonalité de deux droites." },
    { enonce: "Si une droite est perpendiculaire à un plan, elle est parallèle à toutes les droites de ce plan.", reponse: false, justification: "Elle est orthogonale à toutes les droites de ce plan, pas parallèle." },
    { enonce: "Deux droites perpendiculaires à un même plan sont parallèles.", reponse: true, justification: "Propriété du cours (exercice de démonstration)." },
    { enonce: "Deux plans perpendiculaires à une même droite sont sécants.", reponse: false, justification: "Ils sont parallèles." },
    { enonce: "Si deux droites sont parallèles, tout plan perpendiculaire à l'une est perpendiculaire à l'autre.", reponse: true, justification: "Propriété du cours (exercice de démonstration)." },
  ],
  plansPerpendiculaires: [
    { enonce: "Deux plans sont perpendiculaires si l'un contient une droite perpendiculaire à l'autre.", reponse: true, justification: "C'est la définition du cours." },
    { enonce: "Deux plans sécants sont toujours perpendiculaires.", reponse: false, justification: "Ils peuvent faire un autre angle : la face $ABCD$ d'un cube et le plan $BDE$ par exemple." },
    { enonce: "Dans un cube, deux faces qui ont une arête commune sont dans des plans perpendiculaires.", reponse: true, justification: "Une arête de l'une, issue d'un sommet commun, est perpendiculaire à l'autre." },
    { enonce: "Dans un cube, deux faces opposées sont dans des plans perpendiculaires.", reponse: false, justification: "Deux faces opposées sont dans des plans parallèles." },
    { enonce: `${CUBE}, les plans $ACG$ et $BDF$ sont perpendiculaires.`, reponse: true, justification: "$BD$ est perpendiculaire au plan $ACG$ ($BD \\perp AC$ et $BD \\perp AE$), et $BD$ est dans le plan $BDF$." },
    { enonce: "Dans un parallélépipède rectangle $ABCDEFGH$ dont la face $ABCD$ n'est pas un carré, les plans $ACG$ et $BDF$ sont perpendiculaires.", reponse: false, justification: "Les diagonales $AC$ et $BD$ d'un rectangle qui n'est pas un carré ne sont pas perpendiculaires." },
    { enonce: "Si deux plans sont perpendiculaires, toute droite de l'un est perpendiculaire à l'autre.", reponse: false, justification: "Seules certaines droites le sont. Dans un cube, $AB$ est dans la face $ABFE$ mais pas perpendiculaire au plan $ABCD$." },
    { enonce: "Si deux plans sont perpendiculaires, toute droite perpendiculaire à l'un est parallèle à l'autre (ou incluse dans l'autre).", reponse: true, justification: "Propriété du cours (exercice de démonstration)." },
    { enonce: "Si deux plans sont perpendiculaires, tout plan parallèle à l'un est perpendiculaire à l'autre.", reponse: true, justification: "Propriété du cours (exercice de démonstration)." },
    { enonce: "Deux plans perpendiculaires à un même troisième plan sont parallèles.", reponse: false, justification: "Deux murs perpendiculaires au sol peuvent se couper (un coin de la pièce)." },
    { enonce: "Si deux plans sécants sont perpendiculaires à un même troisième plan, leur droite d'intersection est perpendiculaire à ce troisième plan.", reponse: true, justification: "Propriété du cours : l'arête d'un coin de pièce est verticale." },
    { enonce: "Deux plans sécants suivant une droite $d$ sont perpendiculaires si un plan perpendiculaire à $d$ les coupe suivant deux droites perpendiculaires.", reponse: true, justification: "C'est le critère de perpendicularité de deux plans." },
    { enonce: "Un plan vertical et un plan horizontal ne sont jamais perpendiculaires.", reponse: false, justification: "Ils le sont toujours : le plan vertical contient une droite verticale, perpendiculaire au plan horizontal." },
    { enonce: "Si une droite d'un plan $\\alpha$ est orthogonale à une droite d'un plan $\\beta$, alors $\\alpha$ et $\\beta$ sont perpendiculaires.", reponse: false, justification: "Dans un cube, $AB$ (face du bas) est orthogonale à $EH$ (face du haut), mais ces deux faces sont parallèles." },
  ],
  perpendiculaireCommune: [
    { enonce: "Deux droites gauches ont une et une seule perpendiculaire commune.", reponse: true, justification: "C'est le théorème du cours." },
    { enonce: "Deux droites gauches n'ont aucune perpendiculaire commune.", reponse: false, justification: "Elles en ont toujours une, et une seule." },
    { enonce: "Deux droites gauches ont une infinité de perpendiculaires communes.", reponse: false, justification: "Une seule droite est perpendiculaire aux deux à la fois (elle les coupe toutes les deux)." },
    { enonce: "La perpendiculaire commune à deux droites gauches coupe chacune d'elles.", reponse: true, justification: "Elle est perpendiculaire à chacune : elle les coupe à angle droit." },
    { enonce: "Une droite orthogonale à deux droites gauches est toujours leur perpendiculaire commune.", reponse: false, justification: "Elle doit aussi couper les deux droites : toutes ses parallèles sont orthogonales aux deux." },
    { enonce: `${CUBE}, la droite $BC$ est la perpendiculaire commune à $AB$ et $CG$.`, reponse: true, justification: "$BC$ coupe $AB$ en $B$ et $CG$ en $C$, à angle droit." },
    { enonce: `${CUBE}, la droite $AC$ est la perpendiculaire commune à $AB$ et $CG$.`, reponse: false, justification: "$AC$ n'est pas perpendiculaire à $AB$ : l'angle vaut $45^\\circ$." },
    { enonce: "Dans un tétraèdre régulier, deux arêtes opposées sont orthogonales.", reponse: true, justification: "L'une est dans le plan médiateur de l'autre." },
    { enonce: "Dans un tétraèdre régulier, la droite qui joint les milieux de deux arêtes opposées est leur perpendiculaire commune.", reponse: true, justification: "Elle coupe les deux arêtes en leur milieu, et elle est perpendiculaire à chacune (triangles isocèles)." },
    { enonce: "Dans un tétraèdre régulier, deux arêtes opposées sont sécantes.", reponse: false, justification: "Elles n'ont aucun sommet commun et ne sont pas dans un même plan : elles sont gauches." },
    { enonce: "Pour construire la perpendiculaire commune à deux droites gauches $a$ et $b$, on peut commencer par le plan qui contient $b$ et qui est parallèle à $a$.", reponse: true, justification: "C'est la première étape de la construction du cours." },
    { enonce: "Deux droites parallèles distinctes ont une seule perpendiculaire commune.", reponse: false, justification: "Elles en ont une infinité : toutes les droites de leur plan perpendiculaires à leur direction." },
  ],
  distances: [
    { enonce: "La distance d'un point à un plan est la longueur du segment qui joint ce point au pied de la perpendiculaire au plan.", reponse: true, justification: "C'est la définition du cours." },
    { enonce: "La distance d'un point à un plan est la longueur de n'importe quel segment qui joint ce point à un point du plan.", reponse: false, justification: "Seul le segment perpendiculaire au plan donne la distance ; les autres sont plus longs." },
    { enonce: "La distance d'un point à un plan est la plus petite des longueurs des segments qui joignent ce point aux points du plan.", reponse: true, justification: "Tout autre segment est l'hypoténuse d'un triangle rectangle : il est plus long." },
    { enonce: "Dans un cube d'arête $a$, une diagonale de face mesure $a\\sqrt{2}$.", reponse: true, justification: "Pythagore dans une face carrée : $a^2 + a^2 = 2a^2$." },
    { enonce: "Dans un cube d'arête $a$, une diagonale du cube mesure $a\\sqrt{3}$.", reponse: true, justification: "Pythagore : $a^2 + 2a^2 = 3a^2$." },
    { enonce: "Dans un cube d'arête $a$, une diagonale du cube mesure $a\\sqrt{2}$.", reponse: false, justification: "C'est la diagonale d'une face. Celle du cube mesure $a\\sqrt{3}$." },
    { enonce: `${cubeArete("4")}, la distance du sommet $A$ au plan $BCG$ est $4$.`, reponse: true, justification: "$AB$ est perpendiculaire à la face $BCGF$ : la distance est $|AB| = 4$." },
    { enonce: `${cubeArete("4")}, la distance du sommet $A$ à la droite $CG$ est $4$.`, reponse: false, justification: "Le pied est $C$ : la distance est $|AC| = 4\\sqrt{2}$." },
    { enonce: `${cubeArete("a")}, la distance entre les droites $AB$ et $CG$ est $a$.`, reponse: true, justification: "Leur perpendiculaire commune est $BC$, de longueur $a$." },
    { enonce: "La distance entre deux droites gauches est la longueur de n'importe quel segment qui joint un point de l'une à un point de l'autre.", reponse: false, justification: "C'est la longueur du segment de leur perpendiculaire commune (le plus court)." },
    { enonce: `${cubeArete("2")}, la distance du sommet $B$ au plan $ACG$ est $\\sqrt{2}$.`, reponse: true, justification: "Le pied est le centre $O$ de la face $ABCD$ : $|BO|$ est la moitié de la diagonale $2\\sqrt{2}$." },
    { enonce: `${cubeArete("6")}, la distance du sommet $A$ au plan $BDE$ est $6\\sqrt{3}$.`, reponse: false, justification: "$6\\sqrt{3}$ est la longueur de toute la diagonale $AG$ ; le pied est au tiers de $AG$." },
  ],
  planMediateur: [
    { enonce: "Le plan médiateur d'un segment $[AB]$ est le plan perpendiculaire à la droite $AB$ qui passe par le milieu de $[AB]$.", reponse: true, justification: "C'est la définition du cours." },
    { enonce: "Un point est à égale distance de $A$ et de $B$ si et seulement s'il est dans le plan médiateur de $[AB]$.", reponse: true, justification: "C'est le lieu des points équidistants de deux points." },
    { enonce: "Dans l'espace, le lieu des points à égale distance de $A$ et de $B$ est une droite.", reponse: false, justification: "Dans le plan, c'est la médiatrice ; dans l'espace, c'est un plan : le plan médiateur." },
    { enonce: "Le plan médiateur de $[AB]$ contient la droite $AB$.", reponse: false, justification: "Il est perpendiculaire à $AB$ : il ne la coupe qu'en son milieu." },
    { enonce: "Le plan médiateur de $[AB]$ est perpendiculaire à la droite $AB$.", reponse: true, justification: "Par définition." },
    { enonce: "Le plan médiateur de $[AB]$ passe par $A$.", reponse: false, justification: "$A$ est à la distance $0$ de $A$, mais pas de $B$." },
    { enonce: `${CUBE}, le plan médiateur de $[AB]$ passe par les milieux des arêtes $[AB]$, $[DC]$, $[HG]$ et $[EF]$.`, reponse: true, justification: "Ces milieux sont dans le plan perpendiculaire à $AB$ qui passe par le milieu de $[AB]$." },
    { enonce: `${CUBE}, le plan médiateur de la diagonale $[BD]$ est le plan $ACG$.`, reponse: true, justification: "$A$ et $C$ sont à égale distance de $B$ et de $D$, ainsi que $E$ et $G$." },
    { enonce: `${CUBE}, le plan médiateur de $[BD]$ est le plan $ABF$.`, reponse: false, justification: "$B$ est dans le plan $ABF$, et $B$ n'est pas à égale distance de $B$ et de $D$." },
    { enonce: `${CUBE}, les sommets $B$, $D$ et $E$ sont à égale distance de $A$ et de $G$.`, reponse: false, justification: "$B$ est à la distance $a$ de $A$ et $a\\sqrt{2}$ de $G$." },
    { enonce: `${CUBE}, le sommet $A$ est à égale distance de $B$, de $D$ et de $E$.`, reponse: true, justification: "$AB$, $AD$ et $AE$ sont trois arêtes du cube." },
    { enonce: "Si $P$ est à égale distance de $A$ et de $B$, alors $P$ est le milieu de $[AB]$.", reponse: false, justification: "$P$ peut être n'importe quel point du plan médiateur." },
    { enonce: "Dans un tétraèdre régulier $SABC$, les points $S$ et $C$ sont dans le plan médiateur de $[AB]$.", reponse: true, justification: "$|SA| = |SB|$ et $|CA| = |CB|$ : toutes les arêtes ont la même longueur." },
  ],
  piegesClassiques: [
    { enonce: "Si deux droites de l'espace ne sont pas parallèles, elles sont sécantes.", reponse: false, justification: "Elles peuvent être gauches : aucun point commun et pas dans un même plan." },
    { enonce: "Deux droites qui semblent se couper sur un dessin en perspective sont sécantes.", reponse: false, justification: "Sur un dessin, deux droites gauches peuvent sembler se croiser." },
    { enonce: "Une droite orthogonale à une droite d'un plan est perpendiculaire à ce plan.", reponse: false, justification: "Il faut qu'elle soit orthogonale à deux droites sécantes du plan." },
    { enonce: "Une droite verticale et une droite horizontale sont toujours perpendiculaires.", reponse: false, justification: "Elles sont toujours orthogonales, mais perpendiculaires seulement si elles sont sécantes." },
    { enonce: "Une droite verticale et une droite horizontale sont toujours orthogonales.", reponse: true, justification: "La droite verticale est perpendiculaire au plan horizontal qui contient (une parallèle à) l'autre." },
    { enonce: "Une droite horizontale est toujours perpendiculaire à un plan vertical.", reponse: false, justification: "Elle peut être parallèle à ce plan, comme une étagère le long d'un mur." },
    { enonce: "Une droite verticale est perpendiculaire à tout plan horizontal.", reponse: true, justification: "C'est ce que montre le fil à plomb." },
    { enonce: "Deux droites orthogonales à une même droite sont orthogonales entre elles.", reponse: false, justification: "Dans un cube, $AB$ et $EF$ sont orthogonales à $AE$, mais elles sont parallèles." },
    { enonce: "Deux droites parallèles sont dans un même plan.", reponse: true, justification: "Deux droites parallèles sont coplanaires." },
    { enonce: "Deux droites gauches ne sont pas dans un même plan.", reponse: true, justification: "C'est la définition de droites gauches." },
    { enonce: "Deux plans perpendiculaires à un même troisième plan sont perpendiculaires entre eux.", reponse: false, justification: "Deux murs opposés d'une pièce sont perpendiculaires au sol, mais parallèles entre eux." },
    { enonce: "Si une droite est perpendiculaire à un plan, toute droite parallèle à elle est aussi perpendiculaire à ce plan.", reponse: true, justification: "Propriété du cours : l'orthogonalité ne dépend que de la direction." },
  ],
};
