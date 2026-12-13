import type { MotDuCours } from '../../types'

/**
 * « Mots du cours » du chapitre 5e (6h) « Orthogonalité dans l'espace » (manuel, chapitre « Orthogonalité dans
 * l'espace », p. 310–327). Mots propres au chapitre (thème `orthogonalite` de `scripts/lisibilite/vocabulaire-cours.json` :
 * orthogonales, droite perpendiculaire à un plan, pied de la perpendiculaire, plans perpendiculaires, perpendiculaire
 * commune, distances, plan médiateur, lieu, condition nécessaire ⁄ suffisante, critère, hypothèse, thèse…), puis les mots
 * du thème `espace` (4e) employés dans le chapitre. Rangés par point (`etape` = point où le mot est expliqué ou employé
 * en premier). Voir `.claude/rules/content-authoring.md`, « Français simple et mots du cours ».
 */
export const lexiqueOrthogonaliteEspace: MotDuCours[] = [
  // Point 1 : droites-orthogonales
  {
    mot: 'orthogonales',
    formes: ['droites orthogonales', 'orthogonale', 'orthogonal', 'orthogonaux', 'orthogonalité'],
    definition: 'Deux droites sont orthogonales si la parallèle à l\'une, menée par un point de l\'autre, est perpendiculaire à cette autre. On note $a \\perp b$.',
    exemple: 'Dans un cube $ABCDEFGH$, $(AB)$ et $(CG)$ sont orthogonales : $(CG) \\parallel (BF)$ et $(BF) \\perp (AB)$.',
    etape: 'droites-orthogonales',
  },
  {
    mot: 'droites perpendiculaires',
    formes: ['perpendiculaires'],
    definition: 'Deux droites perpendiculaires se coupent en formant un angle droit. Elles sont orthogonales et coplanaires.',
    exemple: '$(AB)$ et $(BC)$, deux arêtes d\'un cube qui partent de $B$.',
    etape: 'droites-orthogonales',
    pasDans: ['plans perpendiculaires', 'deux perpendiculaires', 'des perpendiculaires'],
  },
  {
    mot: 'droites gauches',
    formes: ['gauches', 'gauche'],
    definition: 'Deux droites gauches ne sont dans aucun plan commun. Elles ne se coupent pas et ne sont pas parallèles.',
    exemple: '$(AB)$ et $(CG)$ dans un cube.',
    etape: 'droites-orthogonales',
    pasDans: ['à gauche', 'de gauche', 'vers la gauche', 'mur de gauche'],
  },
  {
    mot: 'coplanaires',
    formes: ['coplanaire'],
    definition: 'Des droites ou des points sont coplanaires s\'ils sont dans un même plan.',
    exemple: 'Deux droites parallèles sont toujours coplanaires.',
    etape: 'droites-orthogonales',
  },
  {
    mot: 'sécantes',
    formes: ['sécante', 'sécant', 'sécants'],
    definition: 'Deux droites sécantes se coupent en un seul point. Deux plans sécants se coupent suivant une droite.',
    exemple: '$(BC)$ et $(BF)$ sont sécantes en $B$.',
    etape: 'droites-orthogonales',
  },
  {
    mot: 'parallélépipède rectangle',
    formes: ['parallélépipède', 'parallélépipèdes', 'parallélépipèdes rectangles'],
    definition: 'Une boîte dont les six faces sont des rectangles. Un cube est un parallélépipède rectangle dont les faces sont des carrés.',
    exemple: 'Une boîte à chaussures.',
    etape: 'droites-orthogonales',
  },
  {
    mot: 'confondues',
    formes: ['confondus', 'confondue', 'confondu'],
    definition: 'Deux droites (ou deux plans) confondues sont en fait la même droite (le même plan).',
    exemple: 'Deux parallèles qui passent par un même point sont confondues.',
    etape: 'droites-orthogonales',
  },
  // Point 2 : droite-perpendiculaire-plan
  {
    mot: 'droite perpendiculaire à un plan',
    formes: ['perpendiculaire à un plan', 'perpendiculaire au plan', 'perpendiculaires au plan', 'perpendiculaire à un même plan', 'perpendiculaires à un même plan'],
    definition: 'Une droite est perpendiculaire à un plan si elle est orthogonale à toutes les droites de ce plan. On note $d \\perp \\alpha$.',
    exemple: 'Un mât planté bien droit est perpendiculaire au sol.',
    etape: 'droite-perpendiculaire-plan',
  },
  {
    mot: 'pied de la perpendiculaire',
    formes: ['pied', 'pieds'],
    definition: 'Le point où la perpendiculaire à un plan (ou à une droite) coupe ce plan (ou cette droite).',
    exemple: 'Le pied de la perpendiculaire menée de $A$ au plan $(BDHF)$ est le centre $O$ de la face $ABCD$.',
    etape: 'droite-perpendiculaire-plan',
    pasDans: ['les pieds d\'une table'],
  },
  {
    mot: 'point de percée',
    formes: ['points de percée'],
    definition: 'Le seul point commun à une droite et à un plan qu\'elle traverse.',
    exemple: 'La droite $b$ perce le plan $\\alpha$ en $C$ : $C$ est le point de percée.',
    etape: 'droite-perpendiculaire-plan',
  },
  {
    mot: 'critère',
    formes: ['critères'],
    definition: 'Une condition simple à vérifier qui suffit pour conclure, et qui est aussi nécessaire.',
    exemple: 'Critère : $d \\perp \\alpha$ si et seulement si $d$ est orthogonale à deux droites sécantes de $\\alpha$.',
    etape: 'droite-perpendiculaire-plan',
  },
  {
    mot: 'hypothèse',
    formes: ['hypothèses'],
    definition: 'Ce qu\'on suppose vrai au départ d\'une démonstration.',
    exemple: 'Hypothèse : $d$ est orthogonale à deux droites sécantes de $\\alpha$.',
    etape: 'droite-perpendiculaire-plan',
  },
  {
    mot: 'thèse',
    definition: 'Ce qu\'on veut démontrer.',
    exemple: 'Thèse : $d \\perp \\alpha$.',
    etape: 'droite-perpendiculaire-plan',
  },
  {
    mot: 'isométriques',
    formes: ['isométrique'],
    definition: 'Deux triangles isométriques ont exactement la même forme et la même taille. Leurs côtés et leurs angles sont égaux deux à deux.',
    exemple: 'Deux triangles qui ont leurs trois côtés égaux deux à deux sont isométriques.',
    etape: 'droite-perpendiculaire-plan',
  },
  {
    mot: 'incluse',
    formes: ['inclus', 'incluses', 'incluse dans'],
    definition: 'Une droite est incluse dans un plan si tous ses points sont dans ce plan.',
    exemple: 'La diagonale $(BG)$ est incluse dans le plan de la face $BCGF$.',
    etape: 'droite-perpendiculaire-plan',
  },
  {
    mot: 'pyramide régulière',
    formes: ['pyramide', 'pyramides'],
    definition: 'Une pyramide dont la base est un polygone régulier et dont le sommet est à la même distance de tous les sommets de la base.',
    exemple: '$SABCD$, à base carrée, avec $|SA| = |SB| = |SC| = |SD|$.',
    etape: 'droite-perpendiculaire-plan',
  },
  // Point 3 : critere-droites-orthogonales
  {
    mot: 'tétraèdre',
    formes: ['tétraèdres', 'tétraèdre régulier'],
    definition: 'Un solide à quatre faces triangulaires. Un tétraèdre régulier a ses six arêtes de même longueur.',
    exemple: 'Dans un tétraèdre régulier $SABC$, les arêtes opposées $[AB]$ et $[SC]$ sont orthogonales.',
    etape: 'critere-droites-orthogonales',
  },
  {
    mot: 'vraie grandeur',
    definition: 'Une figure dessinée en vraie grandeur garde ses vraies longueurs et ses vrais angles, sans perspective.',
    exemple: 'Le rectangle $DBFH$ d\'un cube, dessiné à plat avec $|DB| = 4\\sqrt{2}$ cm.',
    etape: 'critere-droites-orthogonales',
  },
  // Point 4 : plans-perpendiculaires
  {
    mot: 'plans perpendiculaires',
    formes: ['plan perpendiculaire', 'plans sont perpendiculaires'],
    definition: 'Deux plans sont perpendiculaires si l\'un contient une droite perpendiculaire à l\'autre.',
    exemple: 'Un mur et le sol d\'une pièce.',
    etape: 'plans-perpendiculaires',
  },
  {
    mot: 'prisme',
    formes: ['prismes', 'prisme droit'],
    definition: 'Un solide qui a deux bases identiques et parallèles, reliées par des faces latérales. Dans un prisme droit, les arêtes latérales sont perpendiculaires aux bases.',
    exemple: 'Le prisme droit $ABCDEFGH$ à base quadrilatère.',
    etape: 'plans-perpendiculaires',
  },
  {
    mot: 'condition suffisante',
    formes: ['conditions suffisantes'],
    definition: '$P$ est une condition suffisante pour $Q$ si « $P$ vrai » entraîne « $Q$ vrai ».',
    exemple: 'Être un carré est une condition suffisante pour être un rectangle.',
    etape: 'plans-perpendiculaires',
  },
  {
    mot: 'condition nécessaire',
    formes: ['conditions nécessaires', 'condition nécessaire et suffisante'],
    definition: '$P$ est une condition nécessaire pour $Q$ si « $Q$ vrai » entraîne « $P$ vrai ». Sans $P$, pas de $Q$.',
    exemple: 'Avoir quatre angles droits est une condition nécessaire pour être un carré.',
    etape: 'plans-perpendiculaires',
  },
  {
    mot: 'équivalentes',
    formes: ['équivalente', 'équivalents', 'équivalent'],
    definition: 'Deux affirmations sont équivalentes si chacune entraîne l\'autre : on dit « si et seulement si ».',
    exemple: 'Dans un prisme droit, « $(AB) \\perp (BC)$ » et « $(EF) \\perp (FG)$ » sont équivalentes.',
    etape: 'plans-perpendiculaires',
  },
  // Point 5 : perpendiculaire-commune
  {
    mot: 'perpendiculaire commune',
    formes: ['perpendiculaires communes'],
    definition: 'Une droite qui coupe deux droites gauches à angle droit. Il y en a une seule.',
    exemple: 'Dans un cube, l\'arête $(EH)$ est la perpendiculaire commune à $(EF)$ et $(CH)$.',
    etape: 'perpendiculaire-commune',
  },
  // Point 6 : distances
  {
    mot: 'distance d\'un point à un plan',
    formes: ['distance du point', 'distance du sommet'],
    definition: 'La longueur du segment qui joint le point au pied de la perpendiculaire au plan menée par ce point.',
    exemple: 'Dans un cube d\'arête $a$, $d(A, (BDHF)) = \\dfrac{a\\sqrt{2}}{2}$.',
    etape: 'distances',
  },
  {
    mot: 'distance d\'un point à une droite',
    definition: 'La longueur du segment qui joint le point au pied de la perpendiculaire menée de ce point à la droite.',
    exemple: 'Dans un cube d\'arête $a$, $d(B, (AG)) = \\dfrac{a\\sqrt{6}}{3}$.',
    etape: 'distances',
  },
  {
    mot: 'distance entre deux droites gauches',
    definition: 'La longueur du segment de leur perpendiculaire commune compris entre les deux droites.',
    exemple: 'Dans un cube d\'arête $a$, $d((DE), (CH)) = \\dfrac{a\\sqrt{3}}{3}$.',
    etape: 'distances',
  },
  {
    mot: 'hypoténuse',
    definition: 'Le côté opposé à l\'angle droit dans un triangle rectangle. C\'est son plus long côté.',
    exemple: 'Dans le triangle $ABX$ rectangle en $B$, l\'hypoténuse est $[AX]$.',
    etape: 'distances',
  },
  // Point 7 : plan-mediateur
  {
    mot: 'plan médiateur',
    formes: ['plans médiateurs'],
    definition: 'Le plan médiateur de $[AB]$ est le plan perpendiculaire à $(AB)$ qui passe par le milieu de $[AB]$.',
    exemple: 'Dans un cube, le plan médiateur de $[BD]$ est le plan $(ACGE)$.',
    etape: 'plan-mediateur',
  },
  {
    mot: 'lieu',
    formes: ['lieu de points'],
    definition: 'L\'ensemble de tous les points qui ont une même propriété.',
    exemple: 'Le lieu des points à égale distance de $A$ et de $B$ est le plan médiateur de $[AB]$.',
    etape: 'plan-mediateur',
    pasDans: ['au lieu de', 'avoir lieu'],
  },
  {
    mot: 'médiatrice',
    definition: 'Dans un plan, la droite perpendiculaire à un segment en son milieu. Ses points sont à égale distance des extrémités.',
    exemple: 'Dans le plan, les points à égale distance de $A$ et de $B$ forment la médiatrice de $[AB]$.',
    etape: 'plan-mediateur',
  },
]
