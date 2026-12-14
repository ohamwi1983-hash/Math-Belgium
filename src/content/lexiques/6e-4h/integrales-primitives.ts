import type { MotDuCours } from '../../types'

const R = String.raw

/**
 * « Mots du cours » du chapitre 6e (4h) « Intégrales et primitives » (français simple, 14/12/2026). Définitions
 * SIMPLES (1 ou 2 phrases courtes), exemples tirés du chapitre, `etape` = point où le mot est expliqué (bouton
 * « Revoir le point n »). Repris en partie du lexique 6e (6h) du même sujet, avec la notation du manuel 4h
 * (constante k). Voir `.claude/rules/content-authoring.md`, « Français simple et mots du cours ».
 */
export const lexiqueIntegralesPrimitives: MotDuCours[] = [
  // Avant de commencer
  {
    mot: 'nombre dérivé',
    formes: ['nombres dérivés'],
    definition: R`La pente de la tangente à la courbe en un point : la limite d'un quotient qui devient de plus en plus petit.`,
    exemple: R`Le nombre dérivé de $x^2$ en 3 vaut 6.`,
  },
  // Point 1 : intégrale définie
  {
    mot: 'continue',
    formes: ['continues'],
    definition: R`Une fonction est continue sur un intervalle si on peut tracer son graphique sans lever le crayon : sans coupure et sans saut.`,
    exemple: R`$x^2$, $\sin x$ et $e^x$ sont continues sur $\mathbb{R}$.`,
    etape: 'integrale-definie',
  },
  {
    mot: 'intervalle',
    formes: ['intervalles', 'sous-intervalle', 'sous-intervalles'],
    definition: R`Un morceau de la droite des réels, sans trou, comme $[1\,;2]$. Un sous-intervalle est un plus petit morceau d'un intervalle.`,
    exemple: R`On découpe $[1\,;2]$ en 4 sous-intervalles de largeur $0{,}25$.`,
    etape: 'integrale-definie',
  },
  {
    mot: 'aire sous la courbe',
    formes: ['aires sous la courbe', 'aire sous une courbe'],
    definition: R`L'aire de la surface limitée par la courbe de $f$, l'axe des abscisses et deux droites verticales $x = a$ et $x = b$.`,
    exemple: R`L'aire sous $y = x^2$ entre 1 et 2 vaut $\dfrac{7}{3}$.`,
    etape: 'integrale-definie',
  },
  {
    mot: 'rectangles inférieurs',
    formes: ['rectangle inférieur'],
    definition: R`Les rectangles dont la hauteur est le minimum de $f$ sur chaque morceau : ils restent sous la courbe.`,
    exemple: R`Pour $y = x^2$ sur $[1\,;2]$, quatre rectangles inférieurs donnent $1{,}96875$.`,
    etape: 'integrale-definie',
  },
  {
    mot: 'rectangles supérieurs',
    formes: ['rectangle supérieur'],
    definition: R`Les rectangles dont la hauteur est le maximum de $f$ sur chaque morceau : ils dépassent la courbe.`,
    exemple: R`Pour $y = x^2$ sur $[1\,;2]$, quatre rectangles supérieurs donnent $2{,}71875$.`,
    etape: 'integrale-definie',
  },
  {
    mot: 'intégrale définie',
    formes: ['intégrales définies'],
    definition: R`Le nombre $\int_a^b f(x)\,dx$ : la limite des sommes de rectangles sous la courbe, de $a$ à $b$, quand ils deviennent très fins.`,
    exemple: R`$\int_1^2 x^2\,dx = \dfrac{7}{3}$.`,
    etape: 'integrale-definie',
  },
  {
    mot: 'borne',
    formes: ['bornes'],
    definition: R`Les bornes d'une intégrale sont les nombres $a$ et $b$ écrits en bas et en haut du signe $\int$.`,
    exemple: R`Dans $\int_1^2 x^2\,dx$, la borne inférieure est 1 et la borne supérieure est 2.`,
    etape: 'integrale-definie',
    pasDans: ['bornes du domaine'],
  },
  {
    mot: 'variable muette',
    formes: ['variables muettes'],
    definition: R`La lettre écrite après le $d$ de l'intégrale : on peut la changer sans changer la valeur de l'intégrale.`,
    exemple: R`$\int_a^b f(x)\,dx = \int_a^b f(t)\,dt$.`,
    etape: 'integrale-definie',
  },
  {
    mot: 'somme de Riemann',
    formes: ['sommes de Riemann'],
    definition: R`Une somme d'aires de rectangles qui approche l'aire sous une courbe.`,
    exemple: R`$f(a_1) \cdot \Delta x + f(a_2) \cdot \Delta x + \ldots$ $ {}+ f(a_n) \cdot \Delta x$.`,
    etape: 'integrale-definie',
  },
  // Point 2 : approximation
  {
    mot: 'point milieu',
    formes: ['points milieux'],
    definition: R`Le milieu d'un sous-intervalle. Dans la méthode du point milieu, la hauteur du rectangle est l'image de ce milieu.`,
    exemple: R`Le point milieu de $[1\,;1{,}25]$ est $1{,}125$.`,
    etape: 'approximation',
  },
  {
    mot: 'méthode des trapèzes',
    definition: R`Une façon d'approcher une intégrale : on relie les points de la courbe par des segments et on additionne les aires des trapèzes obtenus.`,
    exemple: R`Avec 4 trapèzes, $\int_1^2 x^2\,dx \approx 2{,}34375$.`,
    etape: 'approximation',
  },
  {
    mot: 'valeur approchée',
    formes: ['valeurs approchées'],
    definition: R`Un nombre proche de la valeur exacte, obtenu par un calcul plus simple.`,
    exemple: R`$2{,}328125$ est une valeur approchée de $\dfrac{7}{3}$.`,
    etape: 'approximation',
  },
  // Point 3 : propriétés
  {
    mot: 'relation de Chasles',
    definition: R`La propriété qui coupe l'intervalle en deux : $\int_a^b f(x)\,dx = \int_a^c f(x)\,dx + \int_c^b f(x)\,dx$.`,
    exemple: R`Si $\int_0^3 f = 5$ et $\int_3^7 f = -2$, alors $\int_0^7 f = 3$.`,
    etape: 'proprietes',
  },
  {
    mot: 'aire signée',
    formes: ['aires signées'],
    definition: R`Une aire comptée en positif au-dessus de l'axe et en négatif en dessous. C'est ce que mesure une intégrale.`,
    exemple: R`$\int_1^6 (-x + 4)\,dx = 4{,}5 - 2 = 2{,}5$.`,
    etape: 'proprietes',
  },
  // Point 4 : primitive
  {
    mot: 'dérivée',
    formes: ['dérivées'],
    definition: R`La fonction qui donne la pente de la courbe en chaque point. On note $f'$ la dérivée de $f$.`,
    exemple: R`La dérivée de $x^3 - 2x + 7$ est $3x^2 - 2$.`,
    etape: 'primitive',
  },
  {
    mot: 'primitive',
    formes: ['primitives'],
    definition: R`Une primitive de $f$ est une fonction $F$ dont la dérivée est $f$ : $F' = f$.`,
    exemple: R`$\sin x$ est une primitive de $\cos x$.`,
    etape: 'primitive',
  },
  {
    mot: 'intégrale indéfinie',
    formes: ['intégrales indéfinies'],
    definition: R`L'ensemble de toutes les primitives de $f$, noté $\int f(x)\,dx$, sans bornes. C'est une famille de fonctions, pas un nombre.`,
    exemple: R`$\int 2x\,dx = x^2 + k$.`,
    etape: 'primitive',
  },
  // Point 5 : théorème fondamental
  {
    mot: 'théorème fondamental',
    formes: ["théorème fondamental de l'analyse"],
    definition: R`Le théorème qui relie intégrale et primitive : la fonction aire est une primitive de $f$, et $\int_a^b f(x)\,dx = F(b) - F(a)$.`,
    exemple: R`$\int_0^{\pi} \sin x\,dx = [-\cos x]_0^{\pi} = 2$.`,
    etape: 'theoreme-fondamental',
  },
  {
    mot: "théorème d'existence",
    definition: R`Le théorème, admis, qui dit que la fonction aire $A(x) = \int_a^x f(t)\,dt$ d'une fonction continue a pour dérivée $f$.`,
    exemple: R`$A'(x) = f(x)$.`,
    etape: 'theoreme-fondamental',
  },
  {
    mot: 'fonction aire',
    definition: R`La fonction $A(x) = \int_a^x f(t)\,dt$ : l'aire sous la courbe de $f$, de $a$ jusqu'à $x$. C'est la primitive de $f$ qui s'annule en $a$.`,
    exemple: R`Sa pente en $x$ vaut exactement $f(x)$.`,
    etape: 'theoreme-fondamental',
  },
  {
    mot: 'dérivable',
    formes: ['dérivables'],
    definition: R`Une fonction est dérivable sur un intervalle si on peut calculer sa dérivée en chaque point de cet intervalle.`,
    exemple: R`La fonction aire d'une fonction continue est dérivable.`,
    etape: 'theoreme-fondamental',
  },
  {
    mot: "taux d'accroissement",
    definition: R`Le quotient $\dfrac{A(x+h) - A(x)}{h}$ : de combien la fonction change, divisé par de combien $x$ change. Sa limite donne la dérivée.`,
    exemple: R`Pour la fonction aire, il est proche de $f(x)$.`,
    etape: 'theoreme-fondamental',
  },
  // Point 6 : primitives usuelles
  {
    mot: 'valeur absolue',
    formes: ['valeurs absolues'],
    definition: R`La distance d'un nombre à 0, toujours positive ou nulle. On la note $|x|$.`,
    exemple: R`$|-2| = 2$ : c'est pour cela qu'on écrit $\ln|x|$.`,
    etape: 'primitives-usuelles',
  },
  {
    mot: 'division euclidienne',
    formes: ['divisions euclidiennes'],
    definition: R`La division d'un polynôme par un autre, avec un quotient et un reste, comme pour les nombres entiers.`,
    exemple: R`$x^2 + 1 = (x - 2)(x + 2) + 5$ : quotient $x + 2$, reste 5.`,
    etape: 'primitives-usuelles',
  },
  {
    mot: 'fonction composée',
    formes: ['fonctions composées', 'composée'],
    definition: R`Une fonction obtenue en appliquant une fonction à une autre : $f\big(g(x)\big)$.`,
    exemple: R`$\cos(x^3)$ est la composée de $\cos$ et de $x^3$.`,
    etape: 'primitives-usuelles',
  },
  {
    mot: 'règle de la chaîne',
    definition: R`La règle pour dériver une fonction composée : $\Big(F\big(g(x)\big)\Big)' = F'\big(g(x)\big) \cdot g'(x)$.`,
    exemple: R`$\big(\sin(x^3)\big)' = \cos(x^3) \cdot 3x^2$.`,
    etape: 'primitives-usuelles',
  },
  {
    mot: 'ajuster',
    formes: ['ajuste', 'ajustement numérique'],
    definition: R`Faire apparaître un facteur numérique qui manque : on multiplie et on divise par le même nombre.`,
    exemple: R`$\int x\,e^{x^2}\,dx = \dfrac{1}{2}\int 2x\,e^{x^2}\,dx = \dfrac{1}{2}e^{x^2} + k$.`,
    etape: 'primitives-usuelles',
  },
  // Point 7 : méthodes
  {
    mot: 'substitution',
    formes: ['substitutions'],
    definition: R`La méthode qui pose $t = g(x)$ et $dt = g'(x)\,dx$, pour transformer l'intégrale en une intégrale plus simple en $t$.`,
    exemple: R`Pour $\int 2x\sqrt{x^2 + 1}\,dx$, on pose $t = x^2 + 1$.`,
    etape: 'methodes',
  },
  {
    mot: 'changement de variable',
    formes: ['changements de variable'],
    definition: R`La méthode qui remplace $x$ par une fonction d'une autre variable : $x = g(t)$ et $dx = g'(t)\,dt$.`,
    exemple: R`Pour $\int \dfrac{x}{(x - 2)^2}\,dx$, on pose $t = x - 2$, donc $x = t + 2$.`,
    etape: 'methodes',
  },
  {
    mot: 'intégration par parties',
    formes: ['intégrations par parties'],
    definition: R`La méthode pour un produit : $\int f \cdot g'\,dx = f \cdot g - \int f' \cdot g\,dx$. On dérive le facteur qui se simplifie.`,
    exemple: R`$\int x\sin x\,dx = -x\cos x + \sin x + k$.`,
    etape: 'methodes',
  },
  // Point 9 : aires
  {
    mot: 'racine',
    formes: ['racines'],
    definition: R`Une racine de $f$ est une valeur de $x$ où $f$ s'annule. On découpe une aire aux racines de $f$.`,
    exemple: R`La racine de $x^2 - 1$ dans $[0\,;2]$ est 1.`,
    etape: 'aire-courbe',
    pasDans: ['racine carrée', 'racines carrées'],
  },
  {
    mot: "unité d'aire",
    formes: ["unités d'aire"],
    definition: R`L'aire du rectangle construit sur les unités des deux axes. Une aire calculée par une intégrale s'exprime dans cette unité.`,
    exemple: R`L'aire sous $y = x^2 + 1$ entre $-1$ et 2 vaut 6 unités d'aire.`,
    etape: 'aire-courbe',
  },
  // Point 10 : aire entre deux courbes
  {
    mot: "point d'intersection",
    formes: ["points d'intersection"],
    definition: R`Un point commun à deux courbes. Ses abscisses sont les solutions de $f(x) = g(x)$.`,
    exemple: R`$y = 4 - x^2$ et $y = x + 2$ se coupent en $x = -2$ et $x = 1$.`,
    etape: 'aire-deux-courbes',
  },
  // Point 11 : volumes
  {
    mot: 'solide de révolution',
    formes: ['solides de révolution', 'volume de révolution', 'volumes de révolution'],
    definition: R`Un solide obtenu en faisant tourner une surface plane autour d'un axe.`,
    exemple: R`En tournant autour de $Ox$, la surface sous $y = x$ sur $[0\,;3]$ donne un cône.`,
    etape: 'volumes',
  },
  {
    mot: 'paraboloïde',
    formes: ['paraboloïdes'],
    definition: R`Le solide obtenu en faisant tourner un morceau de parabole autour de son axe : la forme d'un bol pointu.`,
    exemple: R`La rotation de $y = 2\sqrt{x}$ sur $[0\,;4]$ donne un paraboloïde de volume $32\pi$.`,
    etape: 'volumes',
  },
  // Point 12 : applications
  {
    mot: 'valeur moyenne',
    formes: ['valeurs moyennes'],
    definition: R`Le nombre $\dfrac{1}{b-a}\int_a^b f(x)\,dx$ : la hauteur du rectangle qui a la même aire que la surface sous $f$.`,
    exemple: R`La valeur moyenne de $x$ sur $[0\,;4]$ vaut 2.`,
    etape: 'applications',
  },
  {
    mot: 'distance parcourue',
    formes: ['distances parcourues'],
    definition: R`Le chemin fait par un objet. S'il avance toujours dans le même sens, c'est l'intégrale de sa vitesse.`,
    exemple: R`Avec $v(t) = 20 - 4t$ jusqu'à l'arrêt, elle vaut 50 m.`,
    etape: 'applications',
  },
  {
    mot: 'accélération',
    formes: ['accélérations'],
    definition: R`De combien la vitesse change à chaque instant. C'est la dérivée de la vitesse.`,
    exemple: R`La vitesse est une primitive de l'accélération.`,
    etape: 'applications',
  },
  {
    mot: 'décélération',
    formes: ['décélérations'],
    definition: R`La vitesse perdue à chaque seconde quand un objet freine.`,
    exemple: R`Pour s'arrêter en 20 m à partir de 15 m/s, il faut au moins 5,625 m/s².`,
    etape: 'applications',
  },
  {
    mot: 'constante de raideur',
    definition: R`Le nombre $k$ de la force $f(x) = kx$ d'un ressort : plus il est grand, plus le ressort est dur à étirer.`,
    exemple: R`Une force de 60 N pour 2 cm donne $k = 30$ N/cm.`,
    etape: 'applications',
  },
  {
    mot: 'travail',
    definition: R`L'énergie dépensée par une force qui déplace un objet, en joules. Pour une force qui change, c'est une intégrale.`,
    exemple: R`Étirer le ressort de 3 cm à 7 cm demande un travail de 6 J.`,
    etape: 'applications',
    pasDans: ['le travail à fournir'],
  },
  {
    mot: 'coût marginal',
    formes: ['coûts marginaux'],
    definition: R`Le coût pour produire une unité de plus. C'est la dérivée du coût total.`,
    exemple: R`Avec $C_m(q) = 3 - 0{,}002q$ et 50 € de frais fixes, $C(q) = 50 + 3q - 0{,}001q^2$.`,
    etape: 'applications',
  },
  {
    mot: 'coût moyen',
    formes: ['coûts moyens'],
    definition: R`Le coût d'une unité, en moyenne : le coût total divisé par le nombre d'unités.`,
    exemple: R`Pour 100 unités et un coût total de 340 €, il vaut 3,40 €.`,
    etape: 'applications',
  },
  {
    mot: 'surplus des consommateurs',
    definition: R`L'économie faite par les acheteurs prêts à payer plus que le prix du marché : l'aire entre la courbe de demande et ce prix.`,
    exemple: R`Avec $f(x) = 8e^{-0{,}5x}$ et un prix de 2 €, il vaut $12 - 8\ln 2$ milliers d'euros.`,
    etape: 'applications',
  },
  {
    mot: 'courbe de demande',
    formes: ['courbes de demande'],
    definition: R`La courbe qui donne le prix que les acheteurs sont prêts à payer pour chaque quantité.`,
    exemple: R`Plus le prix est bas, plus la quantité demandée est grande.`,
    etape: 'applications',
  },
]
