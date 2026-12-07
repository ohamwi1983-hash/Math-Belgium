import type { MotDuCours } from '../../types'

/**
 * « Mots du cours » du chapitre 5e (6h) « Dérivées et applications » (slug derivees-et-applications). Squelette du
 * coordinateur (06/12/2026) : COPIE du lexique de la 5e (4h) « Dérivées et applications » (56 mots), `etape` remappée
 * sur les 16 points, rangée en QUATRE listes — une par partie, chacune propriété d'un chantier de rédaction (ajouts
 * dans SA liste seulement : nombre dérivé formel, dérivable, exposant rationnel, radical, Lagrange, Rolle, point
 * critique, concavité tournée vers le haut ⁄ le bas, règle de L'Hospital, Newton-Raphson, taux liés, débit…).
 * Définitions SIMPLES (1 ou 2 phrases courtes), exemples tirés du chapitre. Voir `.claude/rules/content-authoring.md`,
 * « Français simple et mots du cours ». ⚠ Relire « asymptote » (notation y = mx + p de « Limites et asymptotes »).
 */

// Partie A (points 1–2, chantier R1).
const motsNombreDerive: MotDuCours[] = [
  {
    mot: 'pente',
    formes: ['pentes'],
    definition: 'L\'inclinaison d\'une droite : de combien elle monte (ou descend) quand on avance de 1 vers la droite.',
    exemple: 'La droite $y = 4x - 8$ a une pente de 4.',
    etape: 'nombre-derive',
  },
  {
    mot: 'dérivée',
    formes: ['dérivées'],
    definition: 'La pente exacte de la courbe d\'une fonction en un point. On la note f′(a) en a, ou f′(x) quand on la calcule pour tout x.',
    exemple: 'Pour $f(x) = x^2-3$, la dérivée en 2 vaut $f\'(2) = 4$.',
    etape: 'nombre-derive',
  },
  {
    mot: 'taux d\'accroissement',
    definition: 'Le quotient $\\dfrac{f(a+h)-f(a)}{h}$ : de combien f change, divisé par de combien x change. C\'est la pente de la sécante.',
    exemple: 'Pour $f(x) = x^2-3$ en 2, le taux d\'accroissement simplifié vaut $4+h$.',
    etape: 'nombre-derive',
  },
  {
    mot: 'sécante',
    formes: ['sécantes'],
    definition: 'Une droite qui relie deux points différents d\'une courbe.',
    exemple: 'La sécante qui relie $(2\\,;1)$ et $(3\\,;6)$ sur la courbe de $x^2-3$ a une pente de 5.',
    etape: 'nombre-derive',
  },
  {
    mot: 'tangente',
    formes: ['tangentes'],
    definition: 'La droite qui frôle la courbe en un point, avec la même pente qu\'elle à cet endroit. C\'est la position limite des sécantes.',
    exemple: 'La tangente à $f(x) = x^2-2x+1$ au point d\'abscisse 3 est $y = 4x-8$.',
    etape: 'nombre-derive',
  },
  {
    mot: 'limite',
    formes: ['limites'],
    definition: 'La valeur dont une expression se rapproche autant qu\'on veut, quand la variable se rapproche d\'un nombre.',
    exemple: 'Quand h tend vers 0, $4+h$ a pour limite 4.',
    etape: 'nombre-derive',
  },
  {
    mot: 'nombre dérivé',
    formes: ['nombres dérivés'],
    definition: 'La limite du taux d\'accroissement quand h tend vers 0. On le note f′(a) : c\'est la pente de la tangente en a.',
    exemple: '$f\'(2) = \\lim\\limits_{h \\to 0} (4+h) = 4$ pour $f(x) = x^2-3$.',
    etape: 'nombre-derive',
  },
  {
    mot: 'forme indéterminée',
    formes: ['formes indéterminées'],
    definition: 'Un calcul de limite qui donne, tel quel, une forme comme $\\frac{0}{0}$ : on ne peut pas conclure sans transformer l\'expression.',
    exemple: 'Le taux d\'accroissement brut vaut toujours $\\frac{0}{0}$ en $h = 0$.',
    etape: 'nombre-derive',
  },
  {
    mot: 'expression conjuguée',
    definition: 'La même expression avec un + au lieu du − (ou l\'inverse) devant la racine. On multiplie par elle pour faire disparaître la racine du numérateur.',
    exemple: 'L\'expression conjuguée de $\\sqrt{9+h}-3$ est $\\sqrt{9+h}+3$.',
    etape: 'nombre-derive',
  },
  {
    mot: 'polynôme',
    formes: ['polynômes', 'polynomiale', 'fonction polynomiale', 'polynomiales'],
    definition: 'Une somme de termes de la forme $k\\,x^n$, avec n entier positif ou nul.',
    exemple: '$x^3-3x^2-3x+1$ est un polynôme.',
    etape: 'nombre-derive',
  },
  {
    mot: 'taux de variation',
    definition: 'De combien une grandeur change par unité de la variable. Il est moyen entre deux points, instantané en un point.',
    exemple: 'La température d\'une serre monte de 1 °C/h à 11 h : $T\'(3) = 1$.',
    etape: 'nombre-derive',
  },
  {
    mot: 'abscisse',
    formes: ['abscisses'],
    definition: 'La première coordonnée d\'un point : sa position sur l\'axe des x.',
    exemple: 'Le point $A(1\\,;2)$ a pour abscisse 1.',
    etape: 'equation-tangente',
  },
  {
    mot: 'ordonnée',
    formes: ['ordonnées'],
    definition: 'La seconde coordonnée d\'un point : sa hauteur, sur l\'axe des y.',
    exemple: 'Le point $A(1\\,;2)$ a pour ordonnée $f(1) = 2$.',
    etape: 'equation-tangente',
  },
  {
    mot: 'tangente horizontale',
    formes: ['tangentes horizontales'],
    definition: 'Une tangente de pente nulle, parallèle à l\'axe des x. Elle apparaît exactement là où $f\'(a) = 0$.',
    exemple: 'Pour $f(x) = x^2-2x+1$, la tangente en 1 est horizontale : c\'est la droite $y = 0$.',
    etape: 'equation-tangente',
  },
  {
    mot: 'double tangence',
    definition: 'Une même droite est tangente à la courbe en deux points différents.',
    exemple: 'La droite $y = 2x$ est tangente à $f(x) = x^4-2x^2+2x+1$ en $x = 1$ et en $x = -1$.',
    etape: 'equation-tangente',
  },
  {
    mot: 'racine double',
    formes: ['racines doubles'],
    definition: 'Un zéro d\'un polynôme qu\'on peut mettre en facteur deux fois : le polynôme contient $(x-a)^2$.',
    exemple: '$x^4-2x^2+1 = (x-1)^2(x+1)^2$ a deux racines doubles, 1 et −1.',
    etape: 'equation-tangente',
  },
  {
    mot: 'accroissement',
    formes: ['accroissements'],
    definition: 'La différence $\\Delta x = b-a$ quand x passe de a à b (ou la variation $\\Delta y$ qui lui correspond). Il peut être négatif ou nul.',
    exemple: 'Quand x passe de 2 à $1{,}6$ : $\\Delta x = -0{,}4$.',
    etape: 'nombre-derive',
  },
  {
    mot: 'taux moyen',
    definition: 'Le quotient $\\dfrac{\\Delta y}{\\Delta x}$ entre deux valeurs de la variable : la pente de la sécante.',
    exemple: 'Pour l\'épidémie, le taux moyen sur $[0\\,;3]$ vaut 63 malades par jour.',
    etape: 'nombre-derive',
  },
  {
    mot: 'taux instantané',
    formes: ['taux ponctuel'],
    definition: 'Le taux en une seule valeur de la variable : la limite du taux moyen quand h tend vers 0. C\'est le nombre dérivé.',
    exemple: 'La vitesse instantanée du ressort en $t = 1$ vaut environ $0{,}427$ cm/s.',
    etape: 'nombre-derive',
  },
  {
    mot: 'réel isolé',
    formes: ['réels isolés'],
    definition: 'Un réel du domaine qui est seul, loin des autres réels du domaine. Une fonction n\'est jamais dérivable en un réel isolé.',
    exemple: 'Dans $\\{0\\} \\cup [1\\,;2]$, le réel 0 est isolé.',
    etape: 'nombre-derive',
  },
  // ⟨mots à ajouter (points 1–2, chantier R1)⟩
]

// Partie B (points 3–5, chantier R1).
const motsCalculer: MotDuCours[] = [
  {
    mot: 'domaine',
    formes: ['domaines'],
    definition: 'L\'ensemble des x pour lesquels f(x) se calcule. On le note dom f.',
    exemple: 'Pour $f(x) = (x-1)+\\dfrac{4}{x-1}$, $\\text{dom}\\, f = \\mathbb{R} \\setminus \\{1\\}$.',
    etape: 'fonction-derivee-usuelles',
  },
  {
    mot: 'dérivable',
    formes: ['dérivables'],
    definition: 'f est dérivable en a si son nombre dérivé f′(a) existe et est un nombre réel.',
    exemple: '$\\sqrt{x}$ est définie en 0, mais pas dérivable en 0.',
    etape: 'fonction-derivee-usuelles',
  },
  {
    mot: 'domaine de dérivabilité',
    definition: 'L\'ensemble des réels où f est dérivable, noté $\\text{dom}_d f$. Il peut être plus petit que le domaine.',
    exemple: 'Pour $\\sqrt{x}$ : le domaine contient 0, le domaine de dérivabilité non.',
    etape: 'fonction-derivee-usuelles',
  },
  {
    mot: 'fonction dérivée',
    formes: ['fonctions dérivées'],
    definition: 'La fonction f′ qui associe à chaque x le nombre dérivé f′(x).',
    exemple: 'Pour $f(x) = 2x^2-3x$, la fonction dérivée est $f\'(x) = 4x-3$.',
    etape: 'fonction-derivee-usuelles',
  },
  {
    mot: 'continue',
    formes: ['continuité'],
    definition: 'f est continue en a si sa courbe ne fait pas de saut en a. Une fonction dérivable est toujours continue.',
    exemple: '$|x-2|$ est continue en 2, mais pas dérivable en 2.',
    etape: 'regles-derivation',
  },
  {
    mot: 'composée',
    formes: ['composées', 'fonction composée', 'fonctions composées', 'composition'],
    definition: 'Une fonction appliquée au résultat d\'une autre : $f(x) = g(u(x))$.',
    exemple: '$(2x-1)^3$ : on calcule d\'abord $u = 2x-1$, puis $u^3$.',
    etape: 'derivee-composee',
  },
  {
    mot: 'règle de la chaîne',
    definition: 'La règle pour dériver une composée : si $f(x) = g(u(x))$, alors $f\'(x) = u\'(x) \\cdot g\'(u(x))$.',
    exemple: '$\\big((2x-1)^3\\big)\' = 2 \\cdot 3(2x-1)^2 = 6(2x-1)^2$.',
    etape: 'derivee-composee',
  },
  {
    mot: 'exposant rationnel',
    formes: ['exposants rationnels', 'puissance à exposant rationnel', 'puissances à exposant rationnel'],
    definition: 'Un exposant qui est une fraction d\'entiers. Pour $a > 0$, $a^{\\frac{m}{n}} = \\sqrt[n]{a^m}$.',
    exemple: '$\\sqrt{2} = 2^{\\frac{1}{2}}$ et $8^{\\frac{2}{3}} = \\sqrt[3]{64} = 4$.',
    etape: 'fonction-derivee-usuelles',
  },
  {
    mot: 'radical',
    formes: ['radicaux'],
    definition: 'Une racine n-ième, notée $\\sqrt[n]{b}$. Le nombre n est l\'indice du radical.',
    exemple: '$\\sqrt[3]{5^5} \\cdot \\sqrt[6]{5^2} = 5^{\\frac{5}{3}} \\cdot 5^{\\frac{1}{3}} = 25$.',
    etape: 'fonction-derivee-usuelles',
  },
  {
    mot: 'raisonnement par récurrence',
    definition: 'On montre qu\'une formule est vraie pour 1, puis qu\'elle passe de n à $n+1$. Elle est alors vraie pour tous les entiers.',
    exemple: '$(x^n)\' = n\\,x^{n-1}$, de proche en proche grâce à $x^{n+1} = x \\cdot x^n$.',
    etape: 'regles-derivation',
  },
  // ⟨mots à ajouter (points 3–5, chantier R1)⟩
]

// Partie C (points 6–11, chantier R2).
const motsEtudier: MotDuCours[] = [
  {
    mot: 'point anguleux',
    formes: ['points anguleux'],
    definition: 'Un coin de la courbe : les pentes à gauche et à droite sont différentes, donc f′(a) n\'existe pas.',
    exemple: '$|x|$ en 0 : pentes −1 et 1.',
    etape: 'points-non-derivables',
  },
  {
    mot: 'point de rebroussement',
    formes: ['rebroussement', 'rebroussements'],
    definition: 'Une pointe : les deux morceaux de la courbe arrivent en devenant verticaux, puis repartent en arrière.',
    exemple: '$\\sqrt{|x|}$ en 0.',
    etape: 'points-non-derivables',
  },
  {
    mot: 'tangente verticale',
    formes: ['tangentes verticales'],
    definition: 'Une tangente droite debout : le taux d\'accroissement tend vers l\'infini, donc f′(a) n\'existe pas.',
    exemple: '$\\sqrt[3]{x}$ en 0, ou $\\sqrt{x}$ en 0.',
    etape: 'points-non-derivables',
  },
  {
    mot: 'croissante',
    formes: ['croissantes'],
    definition: 'Une fonction croissante monte : quand x augmente, f(x) augmente. C\'est le cas quand $f\' > 0$.',
    exemple: '$f(x) = x^3-3x$ est croissante avant −1.',
    etape: 'lagrange-croissance',
  },
  {
    mot: 'décroissante',
    formes: ['décroissantes'],
    definition: 'Une fonction décroissante descend : quand x augmente, f(x) diminue. C\'est le cas quand $f\' < 0$.',
    exemple: '$f(x) = x^3-3x$ est décroissante entre −1 et 1.',
    etape: 'lagrange-croissance',
  },
  {
    mot: 'maximum',
    formes: ['maximums', 'maximum local', 'maximums locaux'],
    definition: 'Le point le plus haut de la courbe, tout près (maximum local) ou sur tout l\'intervalle. En un maximum local, f′ passe de + à −.',
    exemple: '$f(x) = x^3-3x$ a un maximum local 2 en $x = -1$.',
    etape: 'extremums-etude-locale',
  },
  {
    mot: 'minimum',
    formes: ['minimums', 'minimum local', 'minimums locaux'],
    definition: 'Le point le plus bas de la courbe, tout près (minimum local) ou sur tout l\'intervalle. En un minimum local, f′ passe de − à +.',
    exemple: '$f(x) = x^3-3x$ a un minimum local −2 en $x = 1$.',
    etape: 'extremums-etude-locale',
  },
  {
    mot: 'extremum',
    formes: ['extremums', 'extremum local', 'extremums locaux', 'extrema'],
    definition: 'Un maximum ou un minimum. « Local » veut dire : le plus haut ou le plus bas tout près du point.',
    exemple: '$x^3-3x$ a deux extremums locaux, en −1 et en 1.',
    etape: 'extremums-etude-locale',
  },
  {
    mot: 'zéro',
    formes: ['zéros'],
    definition: 'Une valeur de x qui annule une fonction.',
    exemple: 'Les zéros de $f\'(x) = 3(x-1)(x+1)$ sont −1 et 1.',
    etape: 'extremums-etude-locale',
  },
  {
    mot: 'tableau de signes',
    formes: ['tableaux de signes'],
    definition: 'Un tableau qui montre, intervalle par intervalle, où une fonction est positive (+), négative (−), nulle (0) ou n\'existe pas (∄).',
    exemple: 'Le tableau de signes de $f\'(x) = 3(x-1)(x+1)$ : +, 0, −, 0, +.',
    etape: 'extremums-etude-locale',
  },
  {
    mot: 'point critique',
    formes: ['points critiques'],
    definition: 'Un point où $f\'(a) = 0$. C\'est un candidat extremum, mais il ne l\'est que si f′ change de signe.',
    exemple: '$f(x) = x^3+2$ a un point critique en 0, sans extremum.',
    etape: 'extremums-etude-locale',
  },
  {
    mot: 'borne',
    formes: ['bornes'],
    definition: 'Une extrémité d\'un intervalle.',
    exemple: 'Les bornes de $[0\\,;5]$ sont 0 et 5.',
    etape: 'extremums-etude-locale',
  },
  {
    mot: 'intervalle fermé',
    formes: ['intervalles fermés'],
    definition: 'Un intervalle qui contient ses deux bornes, noté avec des crochets tournés vers l\'intérieur.',
    exemple: '$[0\\,;5]$ contient 0 et 5.',
    etape: 'extremums-etude-locale',
  },
  {
    mot: 'extremum absolu',
    formes: ['extremums absolus', 'maximum absolu', 'minimum absolu', 'maximums absolus', 'minimums absolus'],
    definition: 'La plus grande (maximum absolu) ou la plus petite (minimum absolu) valeur de f sur tout l\'intervalle.',
    exemple: 'Sur $[0\\,;5]$, $f(t) = t^3-6t^2+9t+2$ a pour maximum absolu 22, en $t = 5$.',
    etape: 'extremums-etude-locale',
  },
  {
    mot: 'dérivée seconde',
    definition: 'La dérivée de la dérivée, notée f″. Son signe donne la forme de la courbe.',
    exemple: 'Pour $f(x) = x^3-3x$ : $f\'(x) = 3x^2-3$ et $f\'\'(x) = 6x$.',
    etape: 'concavite-inflexion',
  },
  {
    mot: 'concavité',
    definition: 'La forme de la courbe : en bol (convexe) ou en dôme (concave). Elle se lit sur le signe de f″.',
    exemple: '$x^3-3x$ est concave pour $x < 0$ et convexe pour $x > 0$.',
    etape: 'concavite-inflexion',
  },
  {
    mot: 'convexe',
    formes: ['convexes', 'concavité vers le haut', 'concavité tournée vers le haut'],
    definition: 'En forme de bol (∪) : on dit aussi « concavité tournée vers le haut ». La courbe reste au-dessus de ses tangentes, et f′ est croissante.',
    exemple: '$f(x) = x^3-3x$ est convexe pour $x > 0$, car $f\'\'(x) = 6x > 0$.',
    etape: 'concavite-inflexion',
  },
  {
    mot: 'concave',
    formes: ['concaves', 'concavité vers le bas', 'concavité tournée vers le bas'],
    definition: 'En forme de dôme (∩) : on dit aussi « concavité tournée vers le bas ». La courbe reste en dessous de ses tangentes, et f′ est décroissante.',
    exemple: '$f(x) = x^3-3x$ est concave pour $x < 0$.',
    etape: 'concavite-inflexion',
  },
  {
    mot: 'point d\'inflexion',
    formes: ['points d\'inflexion'],
    definition: 'Un point où f″ change de signe : la courbe passe de bol à dôme (ou l\'inverse) et traverse sa tangente.',
    exemple: '$(0\\,;0)$ est un point d\'inflexion de $x^3-3x$.',
    etape: 'concavite-inflexion',
  },
  {
    mot: 'parabole',
    formes: ['paraboles'],
    definition: 'La courbe d\'une fonction du second degré, en forme de U (parfois à l\'envers).',
    exemple: 'La courbe de $f\'(x) = x^2-x-2$ est une parabole.',
    etape: 'lecture-graphique-fprime',
  },
  {
    mot: 'asymptote',
    formes: ['asymptotes'],
    definition: 'Une droite dont la courbe se rapproche de plus en plus, quand x tend vers l\'infini ou vers une valeur exclue.',
    exemple: '$f(x) = (x-1)+\\dfrac{4}{x-1}$ a pour asymptotes $x = 1$ et $y = x-1$.',
    etape: 'etude-complete-derivees',
  },
  // Mots ajoutés par le chantier R2 (points 6–11, 07/12/2026).
  {
    mot: 'demi-tangente',
    formes: ['demi-tangentes'],
    definition: 'La tangente d\'un seul côté d\'un point : sa pente est la limite du taux d\'accroissement à gauche, ou à droite.',
    exemple: '$|x^2-1|$ a deux demi-tangentes en $-1$, de pentes $-2$ et $2$.',
    etape: 'points-non-derivables',
  },
  {
    mot: 'théorème de Lagrange',
    formes: ['théorème des accroissements finis'],
    definition: 'Si f est continue sur $[a\\,;b]$ et dérivable sur $]a\\,;b[$, une tangente est parallèle à la sécante : il existe c avec $f\'(c) = \\dfrac{f(b)-f(a)}{b-a}$.',
    exemple: 'Pour $x^3-3x$ sur $[-2\\,;2]$ : $c = \\pm\\dfrac{2\\sqrt{3}}{3}$.',
    etape: 'lagrange-croissance',
  },
  {
    mot: 'théorème de Rolle',
    definition: 'Si f est continue sur $[a\\,;b]$, dérivable sur $]a\\,;b[$ et si $f(a) = f(b)$, il existe c dans $]a\\,;b[$ avec $f\'(c) = 0$.',
    exemple: 'La tangente en c est horizontale.',
    etape: 'lagrange-croissance',
  },
  {
    mot: 'strictement',
    formes: ['strictement croissante', 'strictement croissantes', 'strictement décroissante', 'strictement décroissantes'],
    definition: 'Au sens strict, sans égalité. Strictement croissante : si $x_1 < x_2$, alors $f(x_1) < f(x_2)$.',
    exemple: 'Si $f\' > 0$ sur un intervalle, f y est strictement croissante.',
    etape: 'lagrange-croissance',
  },
  {
    mot: 'intervalle ouvert',
    formes: ['intervalles ouverts'],
    definition: 'Un intervalle qui ne contient pas ses bornes, noté avec des crochets tournés vers l\'extérieur.',
    exemple: '$]a-1\\,;a+1[$ ne contient ni $a-1$ ni $a+1$.',
    etape: 'extremums-etude-locale',
  },
  {
    mot: 'tableau récapitulatif',
    definition: 'Un seul tableau qui réunit les signes de f′ et de f″, les variations et la concavité de f.',
    exemple: 'Pour $\\dfrac{x^2-3x+2}{x^2}$ : minimum en $\\frac{4}{3}$, point d\'inflexion en $2$.',
    etape: 'etude-complete-derivees',
  },
  {
    mot: 'fonction paire',
    formes: ['fonctions paires'],
    definition: 'Une fonction telle que $f(-x) = f(x)$ : sa courbe est la même à gauche et à droite de l\'axe vertical.',
    exemple: '$x^2$ et $x^4 - 3x^2$ sont des fonctions paires.',
    etape: 'etude-complete-derivees',
  },
  {
    mot: 'fonction impaire',
    formes: ['fonctions impaires'],
    definition: 'Une fonction telle que $f(-x) = -f(x)$.',
    exemple: '$x^3 - 3x$ est une fonction impaire.',
    etape: 'etude-complete-derivees',
  },
  {
    mot: 'paramètre',
    formes: ['paramètres'],
    definition: 'Une lettre qui remplace un nombre fixe dans l\'expression d\'une fonction.',
    exemple: 'Dans $9x^3 + px - 2$, p est un paramètre.',
    etape: 'etude-complete-derivees',
  },
]

// Partie D (points 12–16, chantier R3).
const motsAppliquer: MotDuCours[] = [
  {
    mot: 'approximation affine',
    formes: ['approximation'],
    definition: 'Une valeur approchée de f juste à côté de a, obtenue avec la tangente : $f(a+h) \\approx f(a) + f\'(a)\\,h$.',
    exemple: '$1{,}02^3 \\approx 1 + 3 \\cdot 0{,}02 = 1{,}06$.',
    etape: 'approximation-newton',
  },
  {
    mot: 'radian',
    formes: ['radians'],
    definition: 'Une autre unité d\'angle que le degré : 360° valent $2\\pi$ radians. Les dérivées de sin, cos et tan ne sont vraies qu\'en radians.',
    exemple: '$\\sin(0{,}1) \\approx 0{,}1$, avec 0,1 radian.',
    etape: 'approximation-newton',
  },
  {
    mot: 'optimiser',
    formes: ['optimisation', 'optimise'],
    definition: 'Chercher la plus grande ou la plus petite valeur possible d\'une grandeur.',
    exemple: 'Trouver le rectangle de périmètre 40 m qui a la plus grande aire.',
    etape: 'optimiser-geometrie',
  },
  {
    mot: 'optimum',
    formes: ['optimal', 'optimale', 'optimaux'],
    definition: 'La meilleure valeur : le maximum ou le minimum cherché.',
    exemple: 'L\'aire est optimale en $x = 10$ : un carré de 100 m².',
    etape: 'optimiser-geometrie',
  },
  {
    mot: 'contrainte',
    formes: ['contraintes'],
    definition: 'Une condition imposée par l\'énoncé. Elle sert à n\'avoir plus qu\'une seule variable.',
    exemple: 'Périmètre de 40 m : $2x + 2y = 40$, donc $y = 20-x$.',
    etape: 'optimiser-geometrie',
  },
  {
    mot: 'coût marginal',
    formes: ['coûts marginaux'],
    definition: 'Le coût d\'une unité produite en plus. On l\'estime par la dérivée du coût total, $C\'(q)$.',
    exemple: 'Pour $C(q) = q^2+4q+100$ : $C\'(10) = 24$ €, proche de $C(11)-C(10) = 25$ €.',
    etape: 'cout-marginal-benefice',
  },
  {
    mot: 'recette',
    formes: ['recettes'],
    definition: 'L\'argent rapporté par les ventes : le prix multiplié par la quantité vendue.',
    exemple: '$R(x) = x(50-x)$ si le prix vaut $50-x$ €.',
    etape: 'cout-marginal-benefice',
  },
  {
    mot: 'recette marginale',
    definition: 'La dérivée de la recette, $R\'(x)$ : ce que rapporte à peu près une unité vendue en plus.',
    exemple: '$R\'(10) = 30$ € pour $R(x) = 50x-x^2$.',
    etape: 'cout-marginal-benefice',
  },
  {
    mot: 'coût moyen',
    definition: 'Le coût par unité produite : $C_M(q) = \\dfrac{C(q)}{q}$.',
    exemple: 'Il est minimal quand le coût marginal égale le coût moyen.',
    etape: 'cout-marginal-benefice',
  },
  {
    mot: 'dichotomie',
    definition: 'Une méthode qui coupe un intervalle en deux, encore et encore, pour s\'approcher d\'une solution.',
    exemple: 'De $[4\\,;5]$ à $[4{,}3125\\,;4{,}375]$ en 4 étapes : $q \\approx 4{,}34$.',
    etape: 'cout-marginal-benefice',
  },
  {
    mot: 'mobile',
    formes: ['mobiles'],
    definition: 'En physique, un objet qui se déplace.',
    exemple: 'Un mobile de position $s(t) = -t^2+8t$ fait demi-tour à $t = 4$ s.',
    etape: 'vitesses-taux-lies',
  },
  {
    mot: 'accélération',
    formes: ['accélérations'],
    definition: 'De combien la vitesse change à chaque seconde : c\'est la dérivée de la vitesse, $a(t) = v\'(t)$.',
    exemple: 'Pour $v(t) = -2t+8$, l\'accélération vaut $-2$ m/s².',
    etape: 'vitesses-taux-lies',
  },
  // ⟨mots à ajouter (points 12–16, chantier R3)⟩
]

export const lexiqueDeriveesEtApplications: MotDuCours[] = [...motsNombreDerive, ...motsCalculer, ...motsEtudier, ...motsAppliquer]
