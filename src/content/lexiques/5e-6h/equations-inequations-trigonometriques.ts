import type { MotDuCours } from '../../types'

/**
 * « Mots du cours » du chapitre 5e (6h) « Équations et inéquations trigonométriques » (français simple, déclaré dans
 * `scripts/lisibilite/chapitres-francais-simple.json`). Base : les mots des points « Équations », « Extremums » et
 * « Modéliser » du lexique 5e (4h) « Trigonométrie », relus pour ce chapitre, puis complétés (formules d'addition,
 * angle double, formules de Carnot et de Simpson, identité, équation homogène…). Rangé dans l'ordre des points ;
 * `etape` = point où le mot est expliqué. Voir `.claude/rules/content-authoring.md`, « Français simple et mots du cours ».
 */
export const lexiqueEquationsInequationsTrigonometriques: MotDuCours[] = [
  // Avant de commencer
  {
    mot: 'équation trigonométrique',
    formes: ['équations trigonométriques'],
    definition: "Une équation où l'inconnue est dans un sinus, un cosinus ou une tangente.",
    exemple: '$2\\cos\\left(3x - \\dfrac{\\pi}{4}\\right) = 1$.',
  },
  {
    mot: 'cercle trigonométrique',
    formes: ['cercles trigonométriques'],
    definition: "Le cercle de rayon 1, centré à l'origine d'un repère. Le point image d'un réel $x$ a pour coordonnées $(\\cos x\\,;\\sin x)$.",
    exemple: 'Le point image de $\\pi$ est le point $(-1\\,;0)$.',
  },
  {
    mot: 'sinus',
    definition: "L'ordonnée (la hauteur) du point image de $x$ sur le cercle trigonométrique. Elle est toujours entre −1 et 1.",
    exemple: '$\\sin\\dfrac{\\pi}{6} = \\dfrac{1}{2}$.',
  },
  {
    mot: 'cosinus',
    definition: "L'abscisse du point image de $x$ sur le cercle trigonométrique. Elle est toujours entre −1 et 1.",
    exemple: '$\\cos\\pi = -1$.',
  },
  {
    mot: 'tangente',
    formes: ['tangentes'],
    definition: "La fonction $\\tan x = \\dfrac{\\sin x}{\\cos x}$. Elle n'existe pas là où $\\cos x = 0$.",
    exemple: "$\\tan\\dfrac{\\pi}{4} = 1$ ; $\\tan\\dfrac{\\pi}{2}$ n'existe pas.",
  },
  // Point 1 : formules d'addition
  {
    mot: "formule d'addition",
    formes: ["formules d'addition"],
    definition: 'Une formule qui donne le sinus, le cosinus ou la tangente de $a + b$ ou de $a - b$ avec ceux de $a$ et de $b$.',
    exemple: '$\\cos(a - b) = \\cos a\\cos b + \\sin a\\sin b$.',
    etape: 'formules-addition',
  },
  {
    mot: 'corde',
    formes: ['cordes'],
    definition: "Un segment qui relie deux points d'un cercle.",
    exemple: 'Les cordes [AB] et [CP] du point [[#formules-addition]] ont la même longueur.',
    etape: 'formules-addition',
  },
  {
    mot: 'point image',
    formes: ['points images'],
    definition: 'Le point du cercle trigonométrique atteint en enroulant le réel $x$ depuis le point $(1\\,;0)$.',
    exemple: '$\\dfrac{\\pi}{3}$ et $\\dfrac{\\pi}{3} + 2\\pi$ ont le même point image.',
    etape: 'formules-addition',
  },
  {
    mot: 'radian',
    formes: ['radians', 'Radian'],
    definition: "L'unité d'angle de la trigonométrie : un tour complet mesure $2\\pi$ radians.",
    exemple: '$180^\\circ = \\pi$ radians.',
    etape: 'formules-addition',
  },
  {
    mot: 'loi des cosinus',
    definition: "Dans un triangle, elle donne un côté à partir des deux autres et de l'angle entre eux : $a^2 = b^2 + c^2 - 2bc\\cos\\hat{A}$.",
    exemple: 'Dans le triangle OAB, $AB^2 = 2 - 2\\cos(a - b)$.',
    etape: 'formules-addition',
  },
  {
    mot: 'valeur remarquable',
    formes: ['valeurs remarquables', 'angle remarquable', 'angles remarquables'],
    definition: 'Une valeur exacte de cos, sin ou tan à connaître par cœur, pour 0, $\\dfrac{\\pi}{6}$, $\\dfrac{\\pi}{4}$, $\\dfrac{\\pi}{3}$, $\\dfrac{\\pi}{2}$…',
    exemple: '$\\cos\\dfrac{\\pi}{3} = \\dfrac{1}{2}$.',
    etape: 'formules-addition',
  },
  {
    mot: 'quadrant',
    formes: ['quadrants'],
    definition: 'Un des quatre quarts du cercle trigonométrique, séparés par les deux axes.',
    exemple: 'Dans le troisième quadrant, le sinus et le cosinus sont négatifs.',
    etape: 'formules-addition',
  },
  {
    mot: 'angle aigu',
    formes: ['angles aigus', 'aigu'],
    definition: "Un angle plus petit qu'un angle droit (90°).",
    exemple: '30°, 45° et 60° sont des angles aigus.',
    etape: 'duplication-carnot',
  },
  // Point 2 : angle double et Carnot
  {
    mot: 'angle double',
    formes: ['angles doubles'],
    definition: "L'angle $2a$, le double de l'angle $a$.",
    exemple: '$\\sin 2a = 2\\sin a\\cos a$.',
    etape: 'duplication-carnot',
  },
  {
    mot: 'formules de duplication',
    formes: ['formule de duplication'],
    definition: "Les formules qui donnent $\\sin 2a$, $\\cos 2a$ et $\\tan 2a$ avec les nombres trigonométriques de $a$.",
    exemple: '$\\cos 2a = 2\\cos^2 a - 1$.',
    etape: 'duplication-carnot',
  },
  {
    mot: 'identité fondamentale',
    definition: 'La relation $\\cos^2 a + \\sin^2 a = 1$, vraie pour tout réel $a$.',
    exemple: 'Si $\\sin a = 0{,}6$, alors $\\cos^2 a = 0{,}64$.',
    etape: 'duplication-carnot',
  },
  {
    mot: 'formules de Carnot',
    formes: ['Carnot', 'formule de Carnot'],
    definition: 'Les formules $\\cos^2 a = \\dfrac{1 + \\cos 2a}{2}$ et $\\sin^2 a = \\dfrac{1 - \\cos 2a}{2}$.',
    exemple: '$\\cos^2 15^\\circ = \\dfrac{1 + \\cos 30^\\circ}{2}$.',
    etape: 'duplication-carnot',
    pasDans: ['Lazare Carnot', 'la Carnotstraat'],
  },
  {
    mot: 'linéariser',
    formes: ['linéarise', 'linéarisation'],
    definition: 'Remplacer un carré comme $\\cos^2 a$ par une expression sans carré, avec $\\cos 2a$.',
    exemple: '$\\sin^2 x = \\dfrac{1 - \\cos 2x}{2}$.',
    etape: 'duplication-carnot',
  },
  {
    mot: 'identité',
    formes: ['identités'],
    definition: 'Une égalité vraie pour toutes les valeurs où ses deux côtés existent.',
    exemple: '$\\sin 3a = 3\\sin a - 4\\sin^3 a$ est une identité.',
    etape: 'duplication-carnot',
  },
  // Point 3 : Simpson
  {
    mot: 'formules de Simpson',
    formes: ['formule de Simpson', 'Simpson'],
    definition: 'Les formules qui transforment une somme de deux sinus ou de deux cosinus en un produit.',
    exemple: '$\\sin p + \\sin q = 2\\sin\\dfrac{p + q}{2}\\cos\\dfrac{p - q}{2}$.',
    etape: 'produit-somme',
    pasDans: ['Thomas Simpson'],
  },
  {
    mot: 'mouvement harmonique',
    definition: "Un mouvement de va-et-vient décrit par une fonction sinusoïdale du temps.",
    exemple: 'Le point de la corde suit $5{,}99 \\cdot 10^{-5}\\cos 4t$.',
    etape: 'produit-somme',
  },
  {
    mot: 'fonction sinusoïdale',
    formes: ['fonctions sinusoïdales', 'sinusoïde', 'sinusoïdes'],
    definition: 'Une fonction de la forme $f(x) = A\\sin(\\omega x + \\varphi) + b$. Sa courbe, la sinusoïde, est une vague régulière.',
    exemple: '$f(x) = 3\\sin(2x - \\dfrac{\\pi}{3}) + 1$.',
    etape: 'produit-somme',
  },
  // Point 4 : équations élémentaires
  {
    mot: 'famille de solutions',
    formes: ['familles de solutions'],
    definition: 'Une liste infinie de solutions régulièrement espacées, écrite avec un entier $k$.',
    exemple: '$x = \\dfrac{\\pi}{6} + 2k\\pi$, $k \\in \\mathbb{Z}$.',
    etape: 'equations-elementaires',
  },
  {
    mot: 'argument',
    definition: "Ce qu'il y a entre les parenthèses du sinus, du cosinus ou de la tangente.",
    exemple: "Dans $\\sin(2x + 1)$, l'argument est $2x + 1$.",
    etape: 'equations-elementaires',
  },
  {
    mot: 'déphasage',
    definition: "Le nombre $\\varphi$ ajouté dans l'argument de $\\sin(\\omega x + \\varphi)$. Ce n'est pas le décalage horizontal.",
    exemple: 'Dans $3\\sin(2x - \\dfrac{\\pi}{3}) + 1$, le déphasage vaut $-\\dfrac{\\pi}{3}$.',
    etape: 'equations-elementaires',
  },
  {
    mot: 'décalage vertical',
    definition: "La valeur moyenne de la courbe : $b = \\dfrac{max + min}{2}$. C'est la hauteur de la ligne moyenne.",
    exemple: 'Maximum 4, minimum −2 : décalage vertical 1.',
    etape: 'equations-elementaires',
  },
  {
    mot: 'période',
    formes: ['périodes'],
    definition: 'La longueur après laquelle une courbe se répète exactement.',
    exemple: '$\\sin x$ a pour période $2\\pi$ ; $\\tan x$ a pour période $\\pi$.',
    etape: 'equations-elementaires',
  },
  {
    mot: 'angles complémentaires',
    formes: ['complémentaires', 'complémentaire', 'angle complémentaire'],
    definition: 'Deux angles dont la somme vaut un angle droit, $\\dfrac{\\pi}{2}$.',
    exemple: '$\\sin\\theta = \\cos\\left(\\dfrac{\\pi}{2} - \\theta\\right)$.',
    etape: 'equations-elementaires',
  },
  // Point 5 : équations avec formules
  {
    mot: 'produit nul',
    formes: ['produits nuls'],
    definition: "Un produit égal à 0. Il est nul dès qu'un de ses facteurs est nul.",
    exemple: '$\\sin x\\,(2\\cos x + 1) = 0$ : $\\sin x = 0$ ou $2\\cos x + 1 = 0$.',
    etape: 'equations-formules',
  },
  {
    mot: 'mettre en évidence',
    formes: ['met en évidence', 'mets en évidence', 'mets-le en évidence'],
    definition: 'Sortir un facteur commun devant des parenthèses.',
    exemple: '$\\sin 2x + 2\\sin 2x\\cos x = \\sin 2x\\,(1 + 2\\cos x)$.',
    etape: 'equations-formules',
  },
  {
    mot: 'changement de variable',
    formes: ['changements de variable'],
    definition: 'Remplacer une expression par une nouvelle lettre pour obtenir une équation plus simple.',
    exemple: 'On pose $t = \\cos x$ : $2\\cos^2 x + \\cos x - 3 = 0$ devient $2t^2 + t - 3 = 0$.',
    etape: 'equations-formules',
  },
  {
    mot: 'discriminant',
    definition: "Le nombre $\\Delta = b^2 - 4ac$ d'une équation du second degré. Il dit combien elle a de racines.",
    exemple: '$2t^2 + t - 3 = 0$ : $\\Delta = 1 + 24 = 25$.',
    etape: 'equations-formules',
  },
  {
    mot: 'racine',
    formes: ['racines'],
    definition: "Une solution d'une équation, ici de l'équation en $t$.",
    exemple: '$2t^2 + t - 3 = 0$ a pour racines $1$ et $-\\dfrac{3}{2}$.',
    etape: 'equations-formules',
    pasDans: ['racine carrée'],
  },
  {
    mot: 'équation homogène',
    formes: ['homogène', 'homogènes', 'équations homogènes'],
    definition: 'Une équation en sin x et cos x dont tous les termes ont le même degré (le même nombre de facteurs sin ou cos).',
    exemple: '$\\cos^2 x + \\sin x\\cos x - 2\\sin^2 x = 0$ est homogène de degré 2.',
    etape: 'equations-formules',
  },
  // Point 6 : a cos x + b sin x = c
  {
    mot: 'arcsin',
    definition: "L'angle de $\\left[-\\dfrac{\\pi}{2}\\,;\\dfrac{\\pi}{2}\\right]$ dont le sinus vaut un nombre donné. C'est la touche $\\sin^{-1}$ de la calculatrice.",
    exemple: '$\\arcsin\\left(\\dfrac{1}{2}\\right) = \\dfrac{\\pi}{6}$.',
    etape: 'a-cos-b-sin',
  },
  {
    mot: 'arctan',
    definition: "L'angle de $\\left]-\\dfrac{\\pi}{2}\\,;\\dfrac{\\pi}{2}\\right[$ dont la tangente vaut un nombre donné. C'est la touche $\\tan^{-1}$ de la calculatrice.",
    exemple: '$\\arctan 1 = \\dfrac{\\pi}{4}$.',
    etape: 'a-cos-b-sin',
  },
  // Point 7 : inéquations
  {
    mot: 'inéquation',
    formes: ['inéquations'],
    definition: 'Une inégalité qui contient une inconnue, avec ≥, ≤, > ou <.',
    exemple: '$\\sin 3x < \\dfrac{1}{2}$.',
    etape: 'inequations-trigonometriques',
  },
  {
    mot: 'arc',
    formes: ['arcs'],
    definition: "Une partie du cercle comprise entre deux de ses points.",
    exemple: "Pour $\\sin u < \\dfrac{1}{2}$, on garde l'arc du bas, de $\\dfrac{5\\pi}{6}$ à $\\dfrac{13\\pi}{6}$.",
    etape: 'inequations-trigonometriques',
  },
  {
    mot: 'sens positif',
    definition: "Le sens de rotation inverse des aiguilles d'une montre. On y tourne pour un réel positif.",
    exemple: 'En partant de $(1\\,;0)$, $\\dfrac{\\pi}{2}$ dans le sens positif arrive tout en haut du cercle.',
    etape: 'inequations-trigonometriques',
  },
  {
    mot: 'modèle',
    formes: ['modèles', 'modéliser', 'modélise'],
    definition: 'Une formule qui décrit une situation réelle.',
    exemple: '$15\\sin(\\dfrac{\\pi}{4}t - \\dfrac{\\pi}{2}) + 17$ décrit la hauteur d\'une nacelle de grande roue.',
    etape: 'inequations-trigonometriques',
  },
  {
    mot: 'amplitude',
    formes: ['amplitudes'],
    definition: "La moitié de l'écart entre le maximum et le minimum : $A = \\dfrac{max - min}{2}$.",
    exemple: 'Maximum 10 °C, minimum −2 °C : amplitude 6 °C.',
    etape: 'inequations-trigonometriques',
  },
  // Point 8 : extremums
  {
    mot: 'extremum',
    formes: ['extremums'],
    definition: "Un maximum ou un minimum d'une fonction.",
    exemple: '$2\\sin(3x + \\dfrac{\\pi}{6}) - 1$ a pour maximum 1 et pour minimum −3.',
    etape: 'extremums-sinusoide',
  },
]
