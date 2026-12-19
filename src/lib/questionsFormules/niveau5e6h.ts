import type { BanqueFormules } from './types'

const r = String.raw

/**
 * Questions « Formule » de 5e (6h) — voir `types.ts`. Tant qu'une section n'a pas de questions, la ligne
 * « Formule » du panneau des évaluations ne propose rien pour elle (même comportement qu'une section sans
 * formule). À remplir section par section (`id` de section du chapitre), dans l'ordre du cours.
 */
export const FORMULES_5E_6H: BanqueFormules = {
  'nombres-reels-suites': {},
  // « Fonctions trigonométriques » (chantier R4, 02/12/2026) : questions des points copiés de la 5e (4h) reprises
  // telles quelles (mêmes `id`), puis celles des points nouveaux (cercle, fonctions, angles associés, physique).
  'fonctions-trigonometriques': {
    'encadrer-pi': [
      {
        id: r`$n\sin\alpha \leq \pi \leq n\tan\alpha$`,
        enonce: r`Archimède encadre le cercle de rayon $r$ entre deux polygones réguliers à $n$ côtés, l'un inscrit et l'autre circonscrit. Donne la longueur d'un côté de chacun, puis l'encadrement de $\pi$ qui en découle.`,
        corrige: r`Côté inscrit $2r\sin\alpha$, côté circonscrit $2r\tan\alpha$, avec $\alpha = \dfrac{180^\circ}{n}$ ; donc $n\sin\alpha \leq \pi \leq n\tan\alpha$.`,
      },
    ],
    'arcs-secteurs': [
      {
        id: r`$\text{angle}_{rad} = \text{angle}_{deg} \times \dfrac{\pi}{180}$`,
        enonce: r`Comment convertit-on un angle de degrés en radians ? Et de radians en degrés ?`,
        corrige: r`$\text{angle}_{rad} = \text{angle}_{deg} \times \dfrac{\pi}{180}$ et $\text{angle}_{deg} = \text{angle}_{rad} \times \dfrac{180}{\pi}$.`,
      },
      {
        id: r`$s = \dfrac{\alpha}{360^\circ} \times 2\pi r$`,
        enonce: r`Un secteur circulaire de rayon $r$ a un angle au centre $\alpha$, en degrés. Donne la longueur $s$ de son arc et son aire $A$.`,
        corrige: r`$s = \dfrac{\alpha}{360^\circ} \times 2\pi r$ et $A = \dfrac{\alpha}{360^\circ} \times \pi r^2$.`,
      },
      {
        id: r`$s = r\theta$`,
        enonce: r`Un secteur circulaire de rayon $r$ a un angle au centre $\theta$, en radians. Donne la longueur $s$ de son arc et son aire $A$.`,
        corrige: r`$s = r\theta$ et $A = \dfrac{1}{2}r^2\theta$ ($\theta$ toujours en radians).`,
      },
      {
        id: r`$\theta = \dfrac{s}{r}$`,
        enonce: r`Dans un secteur circulaire, comment retrouve-t-on l'angle $\theta$ à partir de l'arc $s$ et du rayon $r$ ? Le rayon à partir de l'aire $A$ et de l'arc $s$ ? Le rayon à partir de l'aire $A$ et de l'angle $\theta$ ?`,
        corrige: r`$\theta = \dfrac{s}{r}$ ; $r = \dfrac{2A}{s}$ (car $A = \dfrac{1}{2}r \cdot s$) ; $r = \sqrt{\dfrac{2A}{\theta}}$.`,
      },
    ],
    polygones: [
      {
        id: r`$\theta = \dfrac{2\pi}{n}$`,
        enonce: r`Un polygone régulier à $n$ côtés est inscrit dans un cercle de rayon $r$. Donne l'angle au centre qui intercepte un côté, puis la longueur de l'arc et l'aire du secteur qui couvrent $k$ côtés.`,
        corrige: r`$\theta = \dfrac{2\pi}{n}$ ; arc $s = k \cdot \dfrac{2\pi r}{n}$ ; secteur $A = k \cdot \dfrac{\pi r^2}{n}$.`,
      },
    ],
    'geometrie-cercle': [
      {
        id: r`$A_{segment} = \dfrac{1}{2}r^2(\theta - \sin\theta)$`,
        enonce: r`Donne l'aire d'un triangle isocèle dont les côtés égaux mesurent $r$ et forment l'angle $\theta$, puis l'aire du segment circulaire de rayon $r$ et d'angle au centre $\theta$ (en radians).`,
        corrige: r`$A_{triangle} = \dfrac{1}{2}r^2\sin\theta$ ; $A_{segment} = \dfrac{1}{2}r^2(\theta - \sin\theta)$ (secteur moins triangle).`,
      },
      {
        id: r`$c^2 = 2r^2(1-\cos\theta)$`,
        enonce: r`Dans un cercle de rayon $r$, une corde de longueur $c$ est interceptée par l'angle au centre $\theta$. Exprime $c^2$ en fonction de $r$ et $\theta$, puis $\cos\theta$ en fonction de $c$ et $r$.`,
        corrige: r`$c^2 = 2r^2(1-\cos\theta)$ (loi des cosinus) ; $\cos\theta = 1 - \dfrac{c^2}{2r^2}$.`,
      },
      {
        id: r`$A_{balayée} = \dfrac{1}{2}\theta(r_1^2 - r_2^2)$`,
        enonce: r`Un essuie-glace pivote d'un angle $\theta$ (en radians) ; son balai racle la vitre entre les distances $r_2$ et $r_1$ du pivot ($r_2 < r_1$). Donne l'aire balayée.`,
        corrige: r`$A_{\text{balayée}} =\dfrac{1}{2}\theta(r_1^2 - r_2^2)$ (différence de deux secteurs).`,
      },
      {
        id: r`$r^2 = \left(\dfrac{c}{2}\right)^2 + (r - f)^2$`,
        enonce: r`Un arc de cercle a une corde de longueur $c$ et une flèche $f$ (la hauteur de l'arc au-dessus du milieu de la corde). Quelle égalité permet de trouver le rayon $r$ du cercle ?`,
        corrige: r`$r^2 = \left(\dfrac{c}{2}\right)^2 + (r - f)^2$ (Pythagore dans le triangle formé par le centre, le milieu de la corde et une extrémité de la corde).`,
      },
    ],
    'cercle-radian': [
      {
        id: r`$M(\cos x\,;\sin x)$`,
        enonce: r`Sur le cercle trigonométrique, quelles sont les coordonnées du point image $M$ d'un réel $x$ ? Quels réels ont le même point image que $x$ ?`,
        corrige: r`$M(\cos x\,;\sin x)$ ; les réels $x + 2k\pi$, avec $k \in \mathbb{Z}$.`,
      },
      {
        id: r`mesure principale dans $]-\pi\,;\pi]$`,
        enonce: r`Dans quel intervalle se trouve la mesure principale d'un angle orienté ? Comment l'obtient-on à partir d'une mesure quelconque de cet angle ?`,
        corrige: r`Dans $]-\pi\,;\pi]$ ; on ajoute ou on retire $2\pi$ autant de fois qu'il le faut pour y arriver.`,
      },
      {
        id: r`$1 \text{ rad} = \dfrac{180^\circ}{\pi}$`,
        enonce: r`Combien de degrés vaut un angle de 1 radian ? Combien de radians vaut un angle de 1 degré ?`,
        corrige: r`$1 \text{ rad} = \dfrac{180^\circ}{\pi} \approx 57{,}3^\circ$ et $1^\circ = \dfrac{\pi}{180}$ rad.`,
      },
    ],
    'sinus-cosinus': [
      {
        id: r`$\sin^2 x + \cos^2 x = 1$`,
        enonce: r`Quelle relation relie $\sin x$ et $\cos x$ pour tout réel $x$ ? D'où vient-elle ?`,
        corrige: r`$\sin^2 x + \cos^2 x = 1$ : le point $M(\cos x\,;\sin x)$ est sur le cercle de rayon 1 (Pythagore).`,
      },
      {
        id: r`sin et cos : période $2\pi$, image $[-1\,;1]$`,
        enonce: r`Donne la période, l'ensemble image et les racines des fonctions sinus et cosinus.`,
        corrige: r`Période $2\pi$ et ensemble image $[-1\,;1]$ pour les deux ; racines $x = k\pi$ pour sin, $x = \dfrac{\pi}{2} + k\pi$ pour cos ($k \in \mathbb{Z}$).`,
      },
      {
        id: r`$\cos(-a) = \cos a$, $\sin(-a) = -\sin a$`,
        enonce: r`Complète avec $\sin a$ ou $\cos a$ : $\cos(-a) = \ldots$, $\sin(-a) = \ldots$, $\sin(\pi - a) = \ldots$, $\cos(\pi - a) = \ldots$, $\sin(\pi + a) = \ldots$, $\cos(\pi + a) = \ldots$.`,
        corrige: r`$\cos(-a) = \cos a$, $\sin(-a) = -\sin a$, $\sin(\pi - a) = \sin a$, $\cos(\pi - a) = -\cos a$, $\sin(\pi + a) = -\sin a$, $\cos(\pi + a) = -\cos a$.`,
      },
      {
        id: r`$\sin\left(\dfrac{\pi}{2} - a\right) = \cos a$`,
        enonce: r`Complète : $\sin\left(\dfrac{\pi}{2} - a\right) = \ldots$, $\cos\left(\dfrac{\pi}{2} - a\right) = \ldots$, et $\cos x = \sin(\ldots)$.`,
        corrige: r`$\sin\left(\dfrac{\pi}{2} - a\right) = \cos a$, $\cos\left(\dfrac{\pi}{2} - a\right) = \sin a$, et $\cos x = \sin\left(x + \dfrac{\pi}{2}\right)$.`,
      },
    ],
    tangente: [
      {
        id: r`$\tan x = \dfrac{\sin x}{\cos x}$`,
        enonce: r`Définis $\tan x$ à l'aide de $\sin x$ et $\cos x$. Pour quels réels $x$ la tangente n'existe-t-elle pas ?`,
        corrige: r`$\tan x = \dfrac{\sin x}{\cos x}$ ; elle n'existe pas si $\cos x = 0$, c'est-à-dire en $x = \dfrac{\pi}{2} + k\pi$ ($k \in \mathbb{Z}$).`,
      },
      {
        id: r`$\tan(x + \pi) = \tan x$`,
        enonce: r`Donne la période, l'ensemble image, les racines et les asymptotes de la fonction tangente.`,
        corrige: r`Période $\pi$ ($\tan(x + \pi) = \tan x$), ensemble image $\mathbb{R}$, racines $x = k\pi$, asymptotes verticales $x = \dfrac{\pi}{2} + k\pi$.`,
      },
    ],
    parametres: [
      {
        id: r`$A = \dfrac{max-min}{2} \quad b = \dfrac{max+min}{2}$`,
        enonce: r`Pour $f(x) = A\sin(\omega x + \varphi) + b$, comment calcule-t-on l'amplitude $A$ et la valeur moyenne $b$ à partir du maximum et du minimum de $f$ ?`,
        corrige: r`$A = \dfrac{max-min}{2}$ et $b = \dfrac{max+min}{2}$.`,
      },
      {
        id: r`$T = \dfrac{2\pi}{\omega}$`,
        enonce: r`Donne la période $T$ et la fréquence de $f(x) = A\sin(\omega x + \varphi) + b$ en fonction de $\omega$.`,
        corrige: r`$T = \dfrac{2\pi}{\omega}$ (jamais l'inverse de $\omega$) ; $\text{fréquence} = \dfrac{1}{T} = \dfrac{\omega}{2\pi}$.`,
      },
      {
        id: r`$\Phi = -\dfrac{\varphi}{\omega}$`,
        enonce: r`De combien la courbe de $f(x) = A\sin(\omega x + \varphi) + b$ est-elle décalée horizontalement ? Donne ce décalage $\Phi$ en fonction de $\varphi$ et $\omega$, et l'intervalle où l'on choisit le déphasage $\varphi$.`,
        corrige: r`$\Phi = -\dfrac{\varphi}{\omega}$ (vers la droite si $\Phi > 0$) ; $\varphi \in \, ]{-\pi}\,;\pi]$ (on ajoute ou retranche $2\pi$ pour l'y ramener).`,
      },
      {
        id: r`$\cos u = \sin\left(u + \dfrac{\pi}{2}\right)$`,
        enonce: r`Pour réécrire un cosinus avec un sinus, complète : $\cos u = \sin(\ldots)$ et $-\cos u = \sin(\ldots)$.`,
        corrige: r`$\cos u = \sin\left(u + \dfrac{\pi}{2}\right)$ et $-\cos u = \sin\left(u - \dfrac{\pi}{2}\right)$.`,
      },
    ],
    'lecture-graphique': [
      {
        id: r`$\varphi = -\omega \cdot x_0$`,
        enonce: r`Sur le graphique de $f(x) = A\sin(\omega x + \varphi) + b$, avec $A > 0$, comment obtient-on $\varphi$ à partir de l'abscisse $x_0$ d'une traversée montante de la ligne moyenne ? Et à partir de l'abscisse $x_{max}$ d'un maximum ?`,
        corrige: r`$\varphi = -\omega \cdot x_0$ ; $\varphi = \dfrac{\pi}{2} - \omega x_{max}$ (puis ramené dans $]{-\pi}\,;\pi]$).`,
      },
    ],
    modeliser: [
      {
        id: r`$\omega = \dfrac{2\pi}{T}$`,
        enonce: r`Un phénomène est modélisé par $f(t) = A\sin(\omega t + \varphi) + b$, avec $A > 0$. Comment calcule-t-on $\omega$ à partir de la durée $T$ d'un cycle complet ? Quelle équation donne $\varphi$ si le maximum est atteint en $t_0$ ?`,
        corrige: r`$\omega = \dfrac{2\pi}{T}$ ; $\omega t_0 + \varphi = \dfrac{\pi}{2}$ (pour un minimum atteint en $t_0$ : $-\dfrac{\pi}{2}$).`,
      },
      {
        id: r`$\sin\varphi = m$ : $\varphi = \arcsin m$ ou $\varphi = \pi - \arcsin m$`,
        enonce: r`Au départ, la grandeur n'est pas à un extremum et l'on obtient $\sin\varphi = m$. Quelles sont les deux valeurs possibles de $\varphi$ dans $]{-\pi}\,;\pi]$ ? Comment choisit-on ?`,
        corrige: r`$\varphi = \arcsin m$ ou $\varphi = \pi - \arcsin m$ ; le sens de variation au départ (monte ou descend) tranche.`,
      },
      {
        id: r`$\omega = \dfrac{\alpha_2 - \alpha_1}{t_2 - t_1}$, $\ \varphi = \alpha_1 - \omega t_1$`,
        enonce: r`Deux points $(t_1\,;f_1)$ et $(t_2\,;f_2)$ d'une même montée donnent $\omega t_1 + \varphi = \alpha_1$ et $\omega t_2 + \varphi = \alpha_2$. Comment obtient-on $\omega$, puis $\varphi$ ?`,
        corrige: r`On soustrait côté par côté : $\omega = \dfrac{\alpha_2 - \alpha_1}{t_2 - t_1}$ ; puis on remplace : $\varphi = \alpha_1 - \omega t_1$.`,
      },
      {
        id: r`$\omega = 2\pi f = \dfrac{2\pi}{T}$`,
        enonce: r`En physique, $f(t) = A\sin(\omega t + \varphi) + b$ décrit un mouvement ($t$ en secondes). Comment s'appellent $|\omega|$ et $\varphi$ ? Relie $\omega$, la période $T$ et la fréquence $f$, et donne l'unité de $f$.`,
        corrige: r`$|\omega|$ : vitesse angulaire (rad/s) ; $\varphi$ : phase à l'origine ; $T = \dfrac{2\pi}{|\omega|}$, $f = \dfrac{1}{T}$ en hertz (Hz) et $\omega = 2\pi f = \dfrac{2\pi}{T}$.`,
      },
    ],
    'ondes-marees': [
      {
        id: r`$\lambda = v \cdot T$`,
        enonce: r`Un son pur a une période $T$ (en secondes). Donne sa fréquence $f$, sa pulsation $\omega$ et sa longueur d'onde $\lambda$ dans l'air.`,
        corrige: r`$f = \dfrac{1}{T}$ (en hertz), $\omega = 2\pi f$ et $\lambda = v \cdot T$, avec $v \approx 344$ m/s dans l'air.`,
      },
      {
        id: r`réseau électrique : $f = 50$ Hz, $\omega = 100\pi$`,
        enonce: r`La tension du réseau électrique belge a une fréquence de 50 Hz. Donne sa période et sa pulsation.`,
        corrige: r`$T = \dfrac{1}{50} = 0{,}02$ s et $\omega = 2\pi \cdot 50 = 100\pi$ rad/s.`,
      },
      {
        id: r`règle des douzièmes : $\dfrac{1}{12}$, $\dfrac{2}{12}$, $\dfrac{3}{12}$, $\dfrac{3}{12}$, $\dfrac{2}{12}$, $\dfrac{1}{12}$`,
        enonce: r`Énonce la règle des douzièmes : comment calcule-t-on l'heure-marée et le marnage, et de quelle part du marnage la mer monte-t-elle pendant chaque heure-marée ?`,
        corrige: r`Heure-marée = $\dfrac{1}{6}$ de la durée entre basse mer et pleine mer ; marnage = hauteur de pleine mer − hauteur de basse mer ; la mer monte de $\dfrac{1}{12}$, $\dfrac{2}{12}$, $\dfrac{3}{12}$, $\dfrac{3}{12}$, $\dfrac{2}{12}$ puis $\dfrac{1}{12}$ du marnage.`,
      },
    ],
  },
  // « Limites et asymptotes » (chantier R5, 04/12/2026) : questions des points copiés de la 5e (4h) reprises de
  // 'fonctions-composees' et 'limites-asymptotes' (mêmes `id` ; asymptote oblique y = mx + p), puis celles des points
  // nouveaux (suites, définitions avec ε et δ, sandwich, composée, trigonométrie, irrationnelles, étude complète).
  'limites-et-asymptotes': {
    'domaine-operations': [
      {
        id: r`dénominateur : $D(x) \neq 0$`,
        enonce: r`Quelle condition d'existence pose-t-on pour un dénominateur ? Pour une racine d'indice pair ? Pour une racine d'indice pair située au dénominateur ?`,
        corrige: r`Dénominateur : $D(x) \neq 0$. Racine d'indice pair : radicande $\ge 0$. Racine au dénominateur : radicande $> 0$ (à la fois $\ge 0$ et $\neq 0$).`,
      },
      {
        id: r`plusieurs CE : intersection de leurs solutions`,
        enonce: r`Quelles expressions n'imposent aucune condition d'existence ? Quand une fonction impose plusieurs conditions, comment combine-t-on leurs solutions ?`,
        corrige: r`Racine d'indice impair et valeur absolue : aucune CE. Plusieurs CE : on prend l'intersection de leurs solutions (toutes les conditions à la fois, jamais une union).`,
      },
      {
        id: r`signe de $\dfrac{N(x)}{D(x)}$ : tableau de signes de $N$ et de $D$, règle des signes colonne par colonne`,
        enonce: r`Comment étudie-t-on le signe de $\dfrac{N(x)}{D(x)}$ ? Qu'écrit-on dans la dernière ligne du tableau sous les zéros de $D$, et sous ceux de $N$ ?`,
        corrige: r`Tableau de signes de $N$ et de $D$, puis règle des signes colonne par colonne ; double barre sous les zéros de $D$ (valeurs interdites), $0$ sous ceux de $N$.`,
      },
      {
        id: r`$\sqrt{\dfrac{N(x)}{D(x)}}$ : garder les colonnes « + » et les zéros de N`,
        enonce: r`Pour trouver le domaine de $\sqrt{\dfrac{N(x)}{D(x)}}$, que garde-t-on dans le tableau de signes de $\dfrac{N(x)}{D(x)}$ ?`,
        corrige: r`Les colonnes « $+$ » et les zéros de $N$ — jamais la double barre (zéros de $D$).`,
      },
      {
        id: r`$\operatorname{Im} f$ : l’ensemble des valeurs $f(x)$ atteintes quand x parcourt $\operatorname{dom} f$`,
        enonce: r`Qu'appelle-t-on l'image $\operatorname{Im} f$ d'une fonction $f$ ? Comment la lit-on sur un graphique ?`,
        corrige: r`L'ensemble des valeurs $f(x)$ atteintes quand $x$ parcourt $\operatorname{dom} f$ ; sur un graphique, la projection de la courbe sur l'axe des $y$.`,
      },
      {
        id: r`$\operatorname{dom}(f+g) = \operatorname{dom} f \cap \operatorname{dom} g$`,
        enonce: r`Donne le domaine de $f + g$, de $f \cdot g$ et de $\dfrac{f}{g}$ à partir de $\operatorname{dom} f$ et de $\operatorname{dom} g$.`,
        corrige: r`$\operatorname{dom}(f+g) = \operatorname{dom}(f \cdot g) = \operatorname{dom} f \cap \operatorname{dom} g$ ; pour $\dfrac{f}{g}$, on retire en plus les zéros de $g$.`,
      },
      {
        id: r`$c(x) = \dfrac{C(x)}{x}$`,
        enonce: r`Le coût total de production de $x$ objets vaut $C(x)$. Comment obtient-on le coût unitaire $c(x)$ ? De quoi se compose le coût total ?`,
        corrige: r`$c(x) = \dfrac{C(x)}{x}$ (un quotient, pas une composition) ; coût total $=$ coût fixe $+$ coûts qui dépendent de la quantité $x$.`,
      },
      {
        id: r`$B(x) = CA(x) - C(x)$`,
        enonce: r`$CA(x)$ est le chiffre d'affaires et $C(x)$ le coût total pour $x$ objets. Comment définit-on le bénéfice $B(x)$ ? Qu'appelle-t-on le seuil de rentabilité ?`,
        corrige: r`$B(x) = CA(x) - C(x)$ ; le seuil de rentabilité est la plus petite solution de $B(x) = 0$.`,
      },
    ],
    'composer-decomposer': [
      {
        id: r`$(f\circ g)(x) = f(g(x))$`,
        enonce: r`Donne la définition de $(f\circ g)(x)$. Laquelle des deux fonctions agit en premier ?`,
        corrige: r`$(f\circ g)(x) = f(g(x))$ : $g$ agit en premier, $f$ en second.`,
      },
      {
        id: r`$f(x) = mx + p$, $g(x) = m'x + p'$ : $(f\circ g)(x) = mm'x + (mp' + p)$`,
        enonce: r`Pour $f(x) = mx + p$ et $g(x) = m'x + p'$, donne $(f\circ g)(x)$. Quel type de fonction obtient-on, et quelle est sa pente ?`,
        corrige: r`$(f\circ g)(x) = mm'x + (mp' + p)$ : une fonction affine, de pente $mm'$ (produit des pentes).`,
      },
      {
        id: r`décomposer : repérer la dernière opération effectuée, l’éplucher, recommencer`,
        enonce: r`Comment décompose-t-on une écriture composée $h(x)$ en fonctions de référence ?`,
        corrige: r`On repère la dernière opération effectuée, on l'« épluche », puis on recommence sur ce qui reste ; chaque étage est une fonction de référence (affine, polynôme simple, puissance, racine, inverse, valeur absolue).`,
      },
      {
        id: r`$\operatorname{dom}(f\circ g) = \{x \in \operatorname{dom} g : g(x) \in \operatorname{dom} f\}$`,
        enonce: r`Exprime le domaine de $f\circ g$ à l'aide de $\operatorname{dom} g$ et de $\operatorname{dom} f$. Que se passe-t-il si l'image de $g$ n'a aucun point commun avec $\operatorname{dom} f$ ?`,
        corrige: r`$\operatorname{dom}(f\circ g) = \{x \in \operatorname{dom} g : g(x) \in \operatorname{dom} f\}$ (les deux conditions à la fois) ; sinon $\operatorname{dom}(f\circ g) = \varnothing$ : la composée n'est définie nulle part.`,
      },
      {
        id: r`$(g\circ f)(a) = g(f(a))$`,
        enonce: r`Comment lit-on $(g\circ f)(a)$ à partir des graphiques $C_f$ et $C_g$ ? Quand cette valeur n'existe-t-elle pas ?`,
        corrige: r`$(g\circ f)(a) = g(f(a))$ : on lit $f(a)$ sur $C_f$, puis on reporte cette valeur sur l'axe des $x$ de $C_g$. Elle n'existe pas si $f(a)$ sort du domaine de $g$ (une portion simplement non tracée n'est pas « n'existe pas »).`,
      },
    ],
    'limite-reel': [
      {
        id: r`$\lim_{x\to a} f(x) = L \iff \lim_{x\to a^-} f(x) = \lim_{x\to a^+} f(x) = L$`,
        enonce: r`Que notent $x \to a^-$ et $x \to a^+$ ? Quand la limite de $f$ en $a$ existe-t-elle ?`,
        corrige: r`$x \to a^-$ : $x$ tend vers $a$ en restant plus petit que $a$ (à gauche) ; $x \to a^+$ : en restant plus grand (à droite). La limite en $a$ existe et vaut $L$ si les limites à gauche et à droite existent et valent toutes deux $L$.`,
      },
      {
        id: r`suites $a - \dfrac{1}{10^n}$ et $a + \dfrac{1}{10^n}$`,
        enonce: r`Comment devine-t-on une limite en $a$ à l'aide de suites ? Pourquoi une seule suite ne suffit-elle pas ?`,
        corrige: r`On calcule les images de $a - \dfrac{1}{10^n}$ (à gauche) et de $a + \dfrac{1}{10^n}$ (à droite), pour $n = 1, 2, 3\ldots$ Une suite permet de deviner ; si deux suites qui tendent vers $a$ donnent deux résultats différents, la limite n'existe pas.`,
      },
    ],
    'limites-infinies': [
      {
        id: r`$\lim_{x\to+\infty} x^n = +\infty$`,
        enonce: r`Donne les limites de $x^n$ ($n \ge 1$ entier) en $+\infty$ et en $-\infty$.`,
        corrige: r`$\displaystyle\lim_{x\to+\infty} x^n = +\infty$ ; en $-\infty$ : $+\infty$ si $n$ est pair, $-\infty$ si $n$ est impair.`,
      },
      {
        id: r`$\lim_{x\to\pm\infty} 1/x = 0$`,
        enonce: r`Donne les limites de $\dfrac{1}{x}$ en $\pm\infty$, en $0^+$ et en $0^-$.`,
        corrige: r`$\displaystyle\lim_{x\to\pm\infty} \dfrac{1}{x} = 0$ ; $\displaystyle\lim_{x\to 0^+} \dfrac{1}{x} = +\infty$ ; $\displaystyle\lim_{x\to 0^-} \dfrac{1}{x} = -\infty$.`,
      },
      {
        id: r`$\lim_{x\to\pm\infty} \dfrac{k}{x^n} = 0$`,
        enonce: r`Donne la limite de $\dfrac{k}{x^n}$ ($k$ réel, $n \ge 1$ entier) en $\pm\infty$, puis celle de $\dfrac{1}{x^n}$ en $0^+$ et en $0^-$.`,
        corrige: r`$\displaystyle\lim_{x\to\pm\infty} \dfrac{k}{x^n} = 0$ ; en $0^+$, $\dfrac{1}{x^n} \to +\infty$ ; en $0^-$ : $+\infty$ si $n$ est pair, $-\infty$ si $n$ est impair.`,
      },
    ],
    'definition-formelle': [
      {
        id: r`$\lim_{x\to a} f(x) = b$ : $(\forall \varepsilon > 0)(\exists \delta > 0)(\forall x \in \mathrm{dom}\, f) : |x - a| < \delta \Rightarrow |f(x) - b| < \varepsilon$`,
        enonce: r`Écris la définition de $\lim\limits_{x\to a} f(x) = b$ ($a$ et $b$ réels) avec $\varepsilon$ et $\delta$. Quelle condition pose-t-on sur $a$ ?`,
        corrige: r`$a$ adhère au domaine de $f$ et $(\forall \varepsilon > 0)(\exists \delta > 0)(\forall x \in \mathrm{dom}\, f) : |x - a| < \delta \Rightarrow |f(x) - b| < \varepsilon$.`,
      },
      {
        id: r`$\lim_{x\to a} f(x) = +\infty$ : $(\forall s > 0)(\exists \delta > 0)\ldots$`,
        enonce: r`Écris la définition de $\lim\limits_{x\to a} f(x) = +\infty$, puis celle de $\lim\limits_{x\to +\infty} f(x) = b$.`,
        corrige: r`$+\infty$ en $a$ : $(\forall s > 0)(\exists \delta > 0)(\forall x \in \mathrm{dom}\, f) : |x - a| < \delta \Rightarrow f(x) > s$. $b$ en $+\infty$ (domaine non majoré) : $(\forall \varepsilon > 0)(\exists r > 0)(\forall x \in \mathrm{dom}\, f) : x > r \Rightarrow |f(x) - b| < \varepsilon$.`,
      },
      {
        id: r`$|f(x) - b| \le k\,|x - a| \Rightarrow \delta = \dfrac{\varepsilon}{k}$`,
        enonce: r`Si $|f(x) - b| \le k\,|x - a|$ près de $a$ ($k > 0$), quelle distance $\delta$ convient pour une marge $\varepsilon$ donnée ?`,
        corrige: r`$\delta = \dfrac{\varepsilon}{k}$ (ou plus petit) : si $|x - a| < \delta$, alors $|f(x) - b| \le k\,|x - a| < k\delta = \varepsilon$.`,
      },
    ],
    'sandwich-comparaison': [
      {
        id: r`$g(x) \le f(x) \le h(x)$ et $\lim g = \lim h = L \Rightarrow \lim f = L$`,
        enonce: r`Énonce le théorème du sandwich.`,
        corrige: r`Si $g(x) \le f(x) \le h(x)$ pour tout $x$ assez proche de $\alpha$ et si $\lim\limits_{x\to\alpha} g(x) = \lim\limits_{x\to\alpha} h(x) = L$, alors $\lim\limits_{x\to\alpha} f(x) = L$.`,
      },
      {
        id: r`$g(x) \le f(x)$ et $\lim g = +\infty \Rightarrow \lim f = +\infty$`,
        enonce: r`Énonce le théorème de comparaison pour une limite $+\infty$, puis pour une limite $-\infty$.`,
        corrige: r`Si $g(x) \le f(x)$ près de $\alpha$ et $\lim\limits_{x\to\alpha} g(x) = +\infty$, alors $\lim\limits_{x\to\alpha} f(x) = +\infty$. Si $f(x) \le h(x)$ près de $\alpha$ et $\lim\limits_{x\to\alpha} h(x) = -\infty$, alors $\lim\limits_{x\to\alpha} f(x) = -\infty$.`,
      },
    ],
    'regles-calcul': [
      {
        id: r`$\dfrac{0}{0}$ — factoriser le facteur commun, puis simplifier`,
        enonce: r`Comment lève-t-on une forme indéterminée $\dfrac{0}{0}$ ? Une forme $\dfrac{\infty}{\infty}$ ? Une forme $\infty - \infty$ ?`,
        corrige: r`$\dfrac{0}{0}$ : on factorise numérateur et dénominateur par leur facteur commun, puis on simplifie. $\dfrac{\infty}{\infty}$ : on met en évidence le terme de plus haut degré, en haut et en bas. $\infty - \infty$ : terme dominant (polynômes) ou expression conjuguée (racines).`,
      },
      {
        id: r`formes indéterminées : $\infty - \infty$, $0 \cdot \infty$, $\dfrac{0}{0}$, $\dfrac{\infty}{\infty}$`,
        enonce: r`Cite les quatre formes indéterminées. Pourquoi $\dfrac{k}{0}$ ($k \neq 0$) n'en est-elle pas une ?`,
        corrige: r`$\infty - \infty$, $0 \cdot \infty$, $\dfrac{0}{0}$ et $\dfrac{\infty}{\infty}$. $\dfrac{k}{0}$ donne $+\infty$, $-\infty$ ou pas de limite, selon le signe du dénominateur de chaque côté : le résultat se lit, ce n'est pas une forme indéterminée.`,
      },
      {
        id: r`$\lim_{x\to a} f(x) = b$ et $\lim_{y\to b} g(y) = c \Rightarrow \lim_{x\to a} g(f(x)) = c$`,
        enonce: r`Énonce le théorème de la limite d'une fonction composée.`,
        corrige: r`Si $\lim\limits_{x\to a} f(x) = b$ et $\lim\limits_{y\to b} g(y) = c$ ($a$, $b$, $c$ dans $\overline{\mathbb{R}}$), et si $a$ adhère au domaine de $g \circ f$, alors $\lim\limits_{x\to a} g(f(x)) = c$.`,
      },
    ],
    'rationnelles-reel': [
      {
        id: r`polynôme : $\lim_{x\to a} P(x) = P(a)$`,
        enonce: r`Quelle est la limite d'un polynôme $P$ en un réel $a$ ? Et d'une fonction rationnelle $\dfrac{N}{D}$ quand $D(a) \neq 0$ ?`,
        corrige: r`$\lim\limits_{x\to a} P(x) = P(a)$ ; si $D(a) \neq 0$, $\lim\limits_{x\to a} \dfrac{N(x)}{D(x)} = \dfrac{N(a)}{D(a)}$.`,
      },
      {
        id: r`$\dfrac{k}{0}$ : limite infinie, signe de chaque côté`,
        enonce: r`Que fait-on quand une fonction rationnelle donne la forme $\dfrac{k}{0}$ ($k \neq 0$) en $a$ ? Et la forme $\dfrac{0}{0}$ ?`,
        corrige: r`$\dfrac{k}{0}$ : la limite est infinie de chaque côté ; son signe se lit sur le signe du dénominateur à gauche et à droite de $a$ (asymptote verticale $x = a$). $\dfrac{0}{0}$ : on factorise par $x - a$, on simplifie, puis on remplace (souvent un point vide).`,
      },
    ],
    'rationnelles-infini': [
      {
        id: r`à l'infini : limite du quotient des termes de plus haut degré`,
        enonce: r`Comment calcule-t-on la limite d'un polynôme en $\pm\infty$ ? Celle d'une fonction rationnelle ?`,
        corrige: r`Polynôme : limite de son terme de plus haut degré. Fonction rationnelle : limite du quotient des termes de plus haut degré du numérateur et du dénominateur (seulement en $\pm\infty$).`,
      },
    ],
    'binome-conjugue': [
      {
        id: r`$(\sqrt{A} - B)(\sqrt{A} + B) = A - B^2$`,
        enonce: r`Par quoi multiplie-t-on $\sqrt{A} - B$ pour faire disparaître la racine carrée ? Que vaut $\sqrt{x^2}$ en $-\infty$ ?`,
        corrige: r`Par l'expression conjuguée $\sqrt{A} + B$, en haut et en bas : $(\sqrt{A} - B)(\sqrt{A} + B) = A - B^2$. En $-\infty$, $\sqrt{x^2} = |x| = -x$.`,
      },
    ],
    'limites-trigonometriques': [
      {
        id: r`$\lim_{x\to 0} \dfrac{\sin x}{x} = 1$`,
        enonce: r`Donne $\lim\limits_{x\to 0} \dfrac{\sin x}{x}$ et $\lim\limits_{x\to +\infty} \dfrac{\sin x}{x}$. Dans quelle unité d'angle ?`,
        corrige: r`$\lim\limits_{x\to 0} \dfrac{\sin x}{x} = 1$ ($x$ en radians) ; $\lim\limits_{x\to +\infty} \dfrac{\sin x}{x} = 0$ (théorème du sandwich).`,
      },
      {
        id: r`$\tan$ : asymptotes $x = \dfrac{\pi}{2} + k\pi$`,
        enonce: r`Quelles sont les asymptotes de la fonction tangente ? Les fonctions sinus et cosinus ont-elles une limite en $+\infty$ ?`,
        corrige: r`Asymptotes verticales $x = \dfrac{\pi}{2} + k\pi$ ($k$ entier) : $\tan x \to +\infty$ à gauche, $-\infty$ à droite. $\sin x$ et $\cos x$ oscillent entre $-1$ et $1$ : pas de limite en $\pm\infty$.`,
      },
    ],
    'asymptotes-cauchy': [
      {
        id: r`AV : $x=a$`,
        enonce: r`À quelle condition la courbe de $f$ admet-elle une asymptote verticale $x = a$ ? Une asymptote horizontale $y = b$ ? Une asymptote oblique $y = mx + p$ ?`,
        corrige: r`AV $x = a$ : $\displaystyle\lim_{x\to a^-} f(x) = \pm\infty$ ou $\displaystyle\lim_{x\to a^+} f(x) = \pm\infty$. AH $y = b$ : $\displaystyle\lim_{x\to\pm\infty} f(x) = b$. AO $y = mx + p$ ($m \neq 0$) : $\displaystyle\lim_{x\to\pm\infty} [f(x)-(mx+p)] = 0$.`,
      },
      {
        id: r`$m = \lim_{x\to\pm\infty} \dfrac{f(x)}{x}$`,
        enonce: r`Donne les formules de Cauchy pour l'asymptote oblique $y = mx + p$ de la courbe de $f$.`,
        corrige: r`$m = \displaystyle\lim_{x\to\pm\infty} \dfrac{f(x)}{x}$ (réel non nul), puis $p = \displaystyle\lim_{x\to\pm\infty} [f(x)-mx]$ (réel), du même côté.`,
      },
      {
        id: r`deg(N) < deg(D)`,
        enonce: r`Pour une fonction rationnelle $f(x) = \dfrac{N(x)}{D(x)}$, quelle asymptote obtient-on en $\pm\infty$ selon les degrés de $N$ et de $D$ ?`,
        corrige: r`Degré de $N$ < degré de $D$ : AH $y = 0$ ; degrés égaux : AH $y = b$, $b$ rapport des coefficients dominants ; degré de $N$ = degré de $D$ $+ 1$ : asymptote oblique ; au-delà : aucune asymptote.`,
      },
      {
        id: r`recoupement : $f(x)=mx+p$`,
        enonce: r`Comment cherche-t-on le point où la courbe de $f$ recoupe son asymptote oblique $y = mx + p$ ?`,
        corrige: r`On résout $f(x) = mx + p$ : c'est là où le reste de la division euclidienne s'annule.`,
      },
    ],
    'asymptotes-irrationnelles': [
      {
        id: r`racine carrée : asymptotes en $+\infty$ et en $-\infty$ séparément`,
        enonce: r`Pour une fonction avec une racine carrée, comment cherche-t-on ses asymptotes à l'infini ?`,
        corrige: r`En $+\infty$ et en $-\infty$ séparément (en $-\infty$, $\sqrt{x^2} = -x$) ; expression conjuguée devant $\infty - \infty$ ; formules de Cauchy du côté sans asymptote horizontale ; une asymptote verticale peut n'exister que d'un côté.`,
      },
    ],
    'lecture-graphique': [
      {
        id: r`$f(x) = mx + p + \dfrac{c}{x - r}$`,
        enonce: r`Quelle fonction a pour asymptotes la droite $x = r$ et la droite $y = mx + p$ ?`,
        corrige: r`Par exemple $f(x) = mx + p + \dfrac{c}{x - r}$ ($c \neq 0$) ; avec $m = 0$, l'asymptote $y = p$ est horizontale.`,
      },
    ],
    'contexte-etude': [
      {
        id: r`$f(x)=\dfrac{bx+q}{x+d} = b+\dfrac{a}{x+d}$`,
        enonce: r`Par division euclidienne, écris $f(x) = \dfrac{bx+q}{x+d}$ sous la forme $b + \dfrac{a}{x+d}$. Quelle asymptote horizontale en découle ?`,
        corrige: r`$f(x) = b + \dfrac{a}{x+d}$ avec $a = q - bd$ ; asymptote horizontale $y = b$.`,
      },
    ],
    'etude-fonction': [
      {
        id: r`étude complète : domaine, AV, AH ou AO, limites aux bornes, recoupement`,
        enonce: r`Dans quel ordre mène-t-on l'étude complète d'une fonction rationnelle ?`,
        corrige: r`Domaine ; pour chaque valeur exclue, on teste le numérateur ; s'il s'annule aussi, on simplifie, puis on calcule la limite (finie : point vide ; infinie : asymptote verticale) ; asymptote horizontale ou oblique ; limites à chaque borne ; recoupement de l'asymptote ; synthèse (esquisse).`,
      },
      {
        id: r`$f(100) \approx 100m + p$`,
        enonce: r`Comment estime-t-on $f(100)$ à l'aide de l'asymptote $y = mx + p$ ?`,
        corrige: r`Loin de l'origine, l'écart $f(x) - (mx+p)$ tend vers $0$ : $f(100) \approx 100m + p$.`,
      },
    ],
  },
  // « Continuité » (chantier COURS, 06/12/2026) : définitions, critère ε–δ, opérations, partie entière, théorèmes.
  continuite: {
    'continuite-reel': [
      {
        id: r`continue en a`,
        enonce: r`Quelles sont les deux conditions pour qu'une fonction $f$ soit continue en un réel $a$ ?`,
        corrige: r`$a \in \mathrm{dom}\, f$ et $\lim\limits_{x \to a} f(x) = f(a)$.`,
      },
      {
        id: r`domaine de continuité`,
        enonce: r`Qu'appelle-t-on le domaine de continuité d'une fonction $f$ ? Comment le note-t-on, et quel lien a-t-il avec le domaine de $f$ ?`,
        corrige: r`L'ensemble des réels en lesquels $f$ est continue, noté $\mathrm{dom}_c f$ ; on a $\mathrm{dom}_c f \subset \mathrm{dom}\, f$.`,
      },
      {
        id: r`paramètre au point de raccord`,
        enonce: r`Une fonction par morceaux dépend d'un paramètre. Quelle équation écris-tu au point de raccord $a$ pour la rendre continue ?`,
        corrige: r`$f(a)$, calculée avec le morceau qui contient $a$, égale la limite de l'autre morceau en $a$.`,
      },
    ],
    'critere-epsilon-delta': [
      {
        id: r`critère de continuité`,
        enonce: r`Énonce le critère de continuité d'une fonction $f$ en un réel $a$, avec $\varepsilon$ et $\delta$.`,
        corrige: r`$a \in \mathrm{dom}\, f$ et $(\forall \varepsilon \in \mathbb{R}_0^+)$ $(\exists \delta \in \mathbb{R}_0^+)$ $(\forall x \in \mathrm{dom}\, f) :$ $|x - a| < \delta \Rightarrow |f(x) - f(a)| < \varepsilon$.`,
      },
      {
        id: r`delta pour mx + p`,
        enonce: r`Pour démontrer que $f(x) = mx + p$ ($m \neq 0$) est continue en $a$, quel $\delta$ peut-on associer à une marge $\varepsilon$ ?`,
        corrige: r`$|f(x) - f(a)| = |m|\,|x - a|$, donc $\delta = \dfrac{\varepsilon}{|m|}$ convient.`,
      },
    ],
    'continuite-intervalle': [
      {
        id: r`continue sur un intervalle`,
        enonce: r`Soit $I$ un intervalle inclus dans le domaine de $f$. Quand dit-on que $f$ est continue sur $I$ ?`,
        corrige: r`Quand $f$ est continue en tout réel de $I$.`,
      },
      {
        id: r`opérations sur les fonctions continues`,
        enonce: r`$f$ et $g$ sont continues en $a$. Que peut-on dire de $f + g$, de $f \cdot g$ et de $\dfrac{f}{g}$ en $a$ ?`,
        corrige: r`$f + g$ et $f \cdot g$ sont continues en $a$ ; $\dfrac{f}{g}$ aussi, si $g(a) \neq 0$.`,
      },
    ],
    'partie-entiere': [
      {
        id: r`partie entière`,
        enonce: r`Donne la définition de la partie entière $E(x)$ d'un réel $x$, puis la double inégalité qui la caractérise.`,
        corrige: r`$E(x) = \max\{n \in \mathbb{Z} : n \leq x\}$, le plus grand entier inférieur ou égal à $x$ ; $E(x) = n \iff n \in \mathbb{Z}$ et $n \leq x < n + 1$.`,
      },
      {
        id: r`domaine de continuité de E`,
        enonce: r`Quel est le domaine de continuité de la fonction partie entière $E$ ?`,
        corrige: r`$\mathrm{dom}_c E = \mathbb{R} \setminus \mathbb{Z}$ : $E$ est discontinue en chaque entier.`,
      },
    ],
    'valeurs-intermediaires': [
      {
        id: r`théorème des valeurs intermédiaires`,
        enonce: r`Énonce le théorème des valeurs intermédiaires pour une fonction $f$ et deux réels $a$, $b$ de son domaine.`,
        corrige: r`Si $f$ est continue sur $[a\,;b]$ et si $f(a) < k < f(b)$ ou $f(a) > k > f(b)$, alors il existe $c \in \left]a\,;b\right[$ tel que $f(c) = k$.`,
      },
      {
        id: r`théorème de Bolzano`,
        enonce: r`Énonce le théorème de Bolzano.`,
        corrige: r`Si $f$ est continue sur $[a\,;b]$ et si $f(a) \cdot f(b) < 0$, alors il existe $c \in \left]a\,;b\right[$ tel que $f(c) = 0$.`,
      },
      {
        id: r`longueur après n étapes de dichotomie`,
        enonce: r`On applique la dichotomie à partir de l'intervalle $[a\,;b]$. Quelle est la longueur de l'intervalle obtenu après $n$ étapes ?`,
        corrige: r`$\dfrac{b - a}{2^n}$.`,
      },
    ],
  },
  // « Dérivées et applications » (chantiers R1, R2, R3, 07/12/2026 ; slug derivees-et-applications) : mêmes `id` que
  // 'derivees-applications' (niveau5e.ts) pour les formules reprises de la 5e (4h), puis les formules nouvelles.
  'derivees-et-applications': {
    // Chantier R1 (points 1–5) : mêmes `id` que 'derivees-applications' (niveau5e.ts) pour les formules reprises,
    // puis les formules nouvelles (taux moyen, exposant rationnel, dérivable ⇒ continue, g ∘ f).
    'nombre-derive': [
      {
        id: r`$\dfrac{\Delta y}{\Delta x} = \dfrac{f(a+h)-f(a)}{h}$`,
        enonce: r`Donne le taux moyen de $f$ sur l'intervalle $[a\,;a+h]$. Que représente-t-il sur le graphique ?`,
        corrige: r`$\dfrac{\Delta y}{\Delta x} = \dfrac{f(a+h)-f(a)}{h}$ : c'est la pente de la sécante qui passe par $(a\,;f(a))$ et $(a+h\,;f(a+h))$.`,
      },
      {
        id: r`$f'(a) = \displaystyle\lim_{h \to 0} \dfrac{f(a+h)-f(a)}{h}$`,
        enonce: r`Donne la définition du nombre dérivé $f'(a)$ comme limite d'un taux d'accroissement. Quand dit-on que $f$ est dérivable en $a$ ?`,
        corrige: r`$f'(a) = \displaystyle\lim_{h \to 0} \dfrac{f(a+h)-f(a)}{h}$ ; $f$ est dérivable en $a$ si cette limite existe et est un nombre réel.`,
      },
    ],
    'equation-tangente': [
      {
        id: r`$y = f(a) + f'(a)(x-a)$`,
        enonce: r`Donne l'équation de la tangente à la courbe de $f$ au point d'abscisse $a$. Quand cette tangente est-elle horizontale ?`,
        corrige: r`$y = f(a) + f'(a)(x-a)$ ; elle est horizontale si $f'(a) = 0$.`,
      },
      {
        id: r`$f(x) - t(x) = (x-a)^2 \cdot Q(x)$`,
        enonce: r`$f$ est une fonction polynomiale et $t$ sa tangente au point d'abscisse $a$. Quelle forme a $f(x) - t(x)$ ?`,
        corrige: r`$f(x) - t(x) = (x-a)^2 \cdot Q(x)$ : racine (au moins) double au point de contact ; une racine double de $Q$ donne un second point de tangence.`,
      },
      {
        id: r`$f'(a) = m$`,
        enonce: r`On cherche les points de la courbe de $f$ où la tangente a une pente $m$ donnée. Quelle équation résout-on ?`,
        corrige: r`$f'(a) = m$ : ses solutions sont les abscisses $a$ des points de contact ; la tangente y est $y = f(a) + m(x-a)$.`,
      },
      {
        id: r`$y_P = f(a) + f'(a)(x_P - a)$`,
        enonce: r`Une tangente à la courbe de $f$, au point d'abscisse $a$, passe par un point $P(x_P\,;y_P)$ hors de la courbe. Quelle équation vérifie $a$ ?`,
        corrige: r`$y_P = f(a) + f'(a)(x_P - a)$ : on remplace $x$ et $y$ par les coordonnées de $P$ dans l'équation de la tangente, puis on résout en $a$.`,
      },
    ],
    'fonction-derivee-usuelles': [
      {
        id: r`$(x^n)' = n x^{n-1} \quad (\sqrt{x})' = \dfrac{1}{2\sqrt{x}} \quad \left(\frac{1}{x}\right)' = -\dfrac{1}{x^2}$`,
        enonce: r`Donne les dérivées de $x^n$, de $\sqrt{x}$ et de $\dfrac{1}{x}$.`,
        corrige: r`$(x^n)' = n x^{n-1}$, $(\sqrt{x})' = \dfrac{1}{2\sqrt{x}}$, $\left(\dfrac{1}{x}\right)' = -\dfrac{1}{x^2}$.`,
      },
      {
        id: r`$(\sin x)' = \cos x \quad (\cos x)' = -\sin x \quad (\tan x)' = \dfrac{1}{\cos^2 x}$`,
        enonce: r`Donne les dérivées de $\sin x$, de $\cos x$ et de $\tan x$. Dans quelle unité d'angle ces formules sont-elles vraies ?`,
        corrige: r`$(\sin x)' = \cos x$, $(\cos x)' = -\sin x$, $(\tan x)' = \dfrac{1}{\cos^2 x}$, avec $x$ en radians.`,
      },
      {
        id: r`$a^{\frac{m}{n}} = \sqrt[n]{a^m}$`,
        enonce: r`Comment définit-on $a^{\frac{m}{n}}$ ($m$ entier, $n$ naturel non nul) ? Pour quels réels $a$ ?`,
        corrige: r`$a^{\frac{m}{n}} = \sqrt[n]{a^m}$, pour $a > 0$.`,
      },
      {
        id: r`$(x^r)' = r\,x^{r-1}$`,
        enonce: r`Que vaut la dérivée de $x^r$, pour $r$ rationnel et $x > 0$ ?`,
        corrige: r`$(x^r)' = r\,x^{r-1}$. Par exemple, $\left(x^{\frac{7}{11}}\right)' = \dfrac{7}{11}\,x^{-\frac{4}{11}}$.`,
      },
    ],
    'regles-derivation': [
      {
        id: r`dérivable en $a$ ⇒ continue en $a$`,
        enonce: r`Quel lien y a-t-il entre « $f$ est dérivable en $a$ » et « $f$ est continue en $a$ » ?`,
        corrige: r`Si $f$ est dérivable en $a$, alors $f$ est continue en $a$. L'inverse est faux : $|x|$ est continue en $0$, mais pas dérivable en $0$.`,
      },
      {
        id: r`$(uv)' = u'v+uv'$`,
        enonce: r`Donne la dérivée d'un produit $uv$ et celle d'un quotient $\dfrac{u}{v}$.`,
        corrige: r`$(uv)' = u'v+uv'$ et $\left(\dfrac{u}{v}\right)' = \dfrac{u'v-uv'}{v^2}$, là où $v \neq 0$.`,
      },
    ],
    'derivee-composee': [
      {
        id: r`$(g \circ f)'(x) = g'(f(x)) \cdot f'(x)$`,
        enonce: r`Que vaut la dérivée de la composée $g \circ f$ (« $g$ après $f$ ») en un réel $x$ ?`,
        corrige: r`$(g \circ f)'(x) = g'(f(x)) \cdot f'(x)$, si $f$ est dérivable en $x$ et $g$ dérivable en $f(x)$.`,
      },
      {
        id: r`$f(x)=g(u(x)) \Rightarrow f'(x) = u'(x) \cdot g'(u(x))$`,
        enonce: r`Si $f(x) = g(u(x))$, que vaut $f'(x)$ ?`,
        corrige: r`$f'(x) = u'(x) \cdot g'(u(x))$ (règle de la chaîne).`,
      },
      {
        id: r`$(u^n)' = n u^{n-1} u' \quad (\sqrt{u})' = \dfrac{u'}{2\sqrt{u}} \quad \left(\frac{1}{u}\right)' = -\dfrac{u'}{u^2}$`,
        enonce: r`Donne les dérivées de $u^n$, de $\sqrt{u}$ et de $\dfrac{1}{u}$, où $u$ est une fonction de $x$.`,
        corrige: r`$(u^n)' = n u^{n-1} u'$, $(\sqrt{u})' = \dfrac{u'}{2\sqrt{u}}$, $\left(\dfrac{1}{u}\right)' = -\dfrac{u'}{u^2}$.`,
      },
    ],
    // Chantier R2 (points 6–11, 07/12/2026) : `id` de 'derivees-applications' repris pour les formules copiées.
    'points-non-derivables': [
      {
        id: r`$\lim\limits_{h \to 0} \dfrac{f(a+h)-f(a)}{h} = \pm\infty$`,
        enonce: r`$f$ est continue en $a$. Que disent les limites du taux d'accroissement à gauche et à droite pour une tangente verticale, un point de rebroussement et un point anguleux ?`,
        corrige: r`Tangente verticale : $\lim\limits_{h \to 0} \dfrac{f(a+h)-f(a)}{h} = +\infty$ ou $-\infty$. Rebroussement : limites à gauche et à droite infinies et différentes. Point anguleux : limites à gauche et à droite différentes, pas toutes deux infinies.`,
      },
    ],
    'lagrange-croissance': [
      {
        id: r`$f'(c) = \dfrac{f(b)-f(a)}{b-a}$`,
        enonce: r`Énonce le théorème de Lagrange, puis le théorème de Rolle.`,
        corrige: r`Si $f$ est continue sur $[a\,;b]$ et dérivable sur $]a\,;b[$, il existe $c \in\, ]a\,;b[$ tel que $f'(c) = \dfrac{f(b)-f(a)}{b-a}$. Si de plus $f(a) = f(b)$, il existe $c \in\, ]a\,;b[$ tel que $f'(c) = 0$ (Rolle).`,
      },
      {
        id: r`$f'(x) > 0$`,
        enonce: r`Que peut-on dire de $f$ sur un intervalle où $f'(x) > 0$ ? Où $f'(x) < 0$ ? Où $f''(x) > 0$ ? Où $f''(x) < 0$ ?`,
        corrige: r`$f' > 0$ : $f$ strictement croissante ; $f' < 0$ : $f$ strictement décroissante ; $f'' > 0$ : concavité vers le haut, $f$ convexe (« bol », $\cup$) ; $f'' < 0$ : concavité vers le bas, $f$ concave (« dôme », $\cap$).`,
      },
    ],
    'extremums-etude-locale': [
      {
        id: r`$f'(a) = 0$ et f' change de signe`,
        enonce: r`À quelle condition $f$ a-t-elle un extremum local en $a$ ? Et un point d'inflexion en $a$ ?`,
        corrige: r`Extremum local : $f'(a) = 0$ et $f'$ change de signe en $a$. Point d'inflexion : $f''(a) = 0$ et $f''$ change de signe en $a$.`,
      },
      {
        id: r`$f(x) \leq f(a)$ sur un intervalle ouvert contenant $a$`,
        enonce: r`Quand dit-on que $f(a)$ est un maximum local de $f$ ? Et un minimum local ?`,
        corrige: r`Maximum local : il existe un intervalle ouvert $I$ contenant $a$ tel que $f(x) \leq f(a)$ pour tout $x \in I \cap \text{dom}\, f$. Minimum local : $f(x) \geq f(a)$.`,
      },
    ],
    'concavite-inflexion': [
      {
        id: r`concavité vers le haut : $f'$ croissante`,
        enonce: r`Quand dit-on que $f$ tourne sa concavité vers le haut sur un intervalle $I$ ? Vers le bas ? Qu'est-ce qu'un point d'inflexion ?`,
        corrige: r`Vers le haut ($\cup$) : $f'$ est croissante sur $I$. Vers le bas ($\cap$) : $f'$ est décroissante sur $I$. Un point d'inflexion est un point où $f$ est continue et où la concavité change de sens (la tangente peut y être verticale).`,
      },
    ],
    'etude-complete-derivees': [
      {
        id: r`conditions sur $ax^3+bx^2+cx+d$`,
        enonce: r`On cherche $f(x) = ax^3+bx^2+cx+d$. Quelle équation traduit chaque condition : la courbe passe par $(x_0\,;y_0)$ ; la tangente en $x_0$ a la pente $m$ ; la tangente en $x_0$ est horizontale ; la courbe a un point d'inflexion en $x_1$ ?`,
        corrige: r`$f(x_0) = y_0$ ; $f'(x_0) = m$ ; $f'(x_0) = 0$ ; $f''(x_1) = 0$, avec $f'(x) = 3ax^2+2bx+c$ et $f''(x) = 6ax+2b$.`,
      },
    ],
    // Chantier R3 (points 12–16) : `id` de 'derivees-applications' (niveau5e.ts) pour les blocs copiés, sauf l'approximation
    // affine et l'unité d'un taux (ids propres).
    'regle-hospital': [
      {
        id: r`$\lim\limits_{x \to a} \dfrac{f(x)}{g(x)} = \lim\limits_{x \to a} \dfrac{f'(x)}{g'(x)}$`,
        enonce: r`Énonce la règle de L'Hospital : pour quelles formes s'applique-t-elle, et à quelles conditions ?`,
        corrige: r`Pour une forme $\dfrac{0}{0}$ ou $\dfrac{\infty}{\infty}$ en $a$ : si $f$ et $g$ sont dérivables près de $a$, si $g'(x) \neq 0$ près de $a$ et si $\lim\limits_{x \to a} \dfrac{f'(x)}{g'(x)}$ existe, alors $\lim\limits_{x \to a} \dfrac{f(x)}{g(x)} = \lim\limits_{x \to a} \dfrac{f'(x)}{g'(x)}$. Elle vaut aussi à gauche, à droite et en $\pm\infty$.`,
      },
    ],
    'approximation-newton': [
      {
        id: r`approximation affine : $f(a+h) \approx f(a) + f'(a)\,h$`,
        enonce: r`Donne l'approximation affine de $f(a+h)$ pour $h$ petit.`,
        corrige: r`$f(a+h) \approx f(a) + f'(a)\,h$ : on remplace la courbe par sa tangente en $a$.`,
      },
      {
        id: r`$x_2 = x_1 - \dfrac{f(x_1)}{f'(x_1)}$`,
        enonce: r`Méthode de Newton-Raphson : comment obtient-on $x_2$ à partir de $x_1$ ? D'où vient cette formule ?`,
        corrige: r`$x_2 = x_1 - \dfrac{f(x_1)}{f'(x_1)}$ : c'est l'abscisse du point où la tangente en $(x_1\,;f(x_1))$ coupe l'axe des abscisses, avec $f'(x_1) \neq 0$. On recommence depuis $x_2$.`,
      },
    ],
    'optimiser-geometrie': [
      {
        id: r`$AM^2 = (x-x_A)^2 + (f(x)-y_A)^2$`,
        enonce: r`$M(x\,;f(x))$ est un point de la courbe de $f$ et $A(x_A\,;y_A)$ un point fixe. Comment exprime-t-on la distance $AM$, et quelle fonction minimise-t-on pour trouver le point le plus proche ?`,
        corrige: r`$AM^2 = (x-x_A)^2 + (f(x)-y_A)^2$ (Pythagore) ; on minimise $D(x) = AM^2$, qui a le même point optimal que $AM$, puis on prend la racine.`,
      },
      {
        id: r`$t = \dfrac{d}{v}$`,
        enonce: r`Quel temps faut-il pour parcourir une distance $d$ à vitesse constante $v$ ? Et pour un trajet en deux portions, à deux vitesses différentes ?`,
        corrige: r`$t = \dfrac{d}{v}$ ; sur un trajet en deux portions, on additionne les deux temps : $t = \dfrac{d_1}{v_1} + \dfrac{d_2}{v_2}$.`,
      },
    ],
    'cout-marginal-benefice': [
      {
        id: r`$C'(q) \approx C(q+1) - C(q)$`,
        enonce: r`Que représente $C'(q)$ pour une fonction de coût $C$ ? Comment calcule-t-on l'écart en pourcentage entre $C'(q)$ et $C(q+1) - C(q)$ ?`,
        corrige: r`Le coût marginal : $C'(q) \approx C(q+1) - C(q)$ ; $\text{écart} = \dfrac{|C(q+1)-C(q)-C'(q)|}{|C'(q)|} \times 100\,\%$.`,
      },
      {
        id: r`$R'(x) = C'(x)$`,
        enonce: r`$R$ est la recette et $C$ le coût de production de $x$ unités. Quelle égalité vérifie la production qui rend le bénéfice maximal ?`,
        corrige: r`$R'(x) = C'(x)$ : recette marginale $=$ coût marginal (car $B'(x) = R'(x) - C'(x) = 0$).`,
      },
      {
        id: r`$C_M(q) = \dfrac{C(q)}{q}$`,
        enonce: r`Donne le coût moyen $C_M(q)$. Quand est-il minimal ?`,
        corrige: r`$C_M(q) = \dfrac{C(q)}{q}$ ; il est minimal quand $C'(q) = C_M(q)$.`,
      },
    ],
    'vitesses-taux-lies': [
      {
        id: r`unité d'un taux de variation`,
        enonce: r`Une température $T(t)$ est mesurée en °C, le temps $t$ en heures. Dans quelle unité s'exprime le taux de variation instantané $T'(a)$, et que dit son signe ?`,
        corrige: r`En °C/h : unité de $T$ par unité de $t$. Si $T'(a) > 0$, la température augmente à l'instant $a$ ; si $T'(a) < 0$, elle diminue.`,
      },
      {
        id: r`$v(t) = s'(t) \quad a(t) = v'(t) = s''(t)$`,
        enonce: r`La position $s(t)$ décrit un mouvement en ligne droite. Exprime la vitesse $v(t)$ et l'accélération $a(t)$ à l'aide de $s$. Comment convertit-on une vitesse de m/s en km/h ?`,
        corrige: r`$v(t) = s'(t)$ et $a(t) = v'(t) = s''(t)$ ; $1$ m/s $= 3{,}6$ km/h (on multiplie par $3{,}6$).`,
      },
      {
        id: r`$d = \dfrac{v_0^2}{2a}$`,
        enonce: r`Une voiture roule à la vitesse $v_0$ (en m/s) quand elle freine, avec une décélération constante $a$ (en m/s²). Quelle est sa distance de freinage ? Que devient-elle si la vitesse double ?`,
        corrige: r`$d = \dfrac{v_0^2}{2a}$ : elle est proportionnelle au carré de la vitesse, donc multipliée par 4 si la vitesse double.`,
      },
      {
        id: r`taux liés : $2x\,x' + 2y\,y' = 0$`,
        enonce: r`Deux grandeurs $x$ et $y$, fonctions du temps, vérifient $x^2 + y^2 = 100$. Quelle relation lie leurs vitesses de variation $x'$ et $y'$ ?`,
        corrige: r`On dérive par rapport au temps avec la règle de la chaîne : $2x\,x' + 2y\,y' = 0$, donc $y' = -\dfrac{x\,x'}{y}$ (avec $y \neq 0$). On remplace par les valeurs de l'instant seulement après avoir dérivé.`,
      },
    ],
  },
  // 5e (6h), « Statistique à deux variables » : questions reprises telles quelles de la 5e (4h) (08/12/2026), ids des points renommés.
  'statistique-a-deux-variables': {
    'nuage-et-point-moyen': [
      {
        id: r`$G(\bar{x}\,;\bar{y})$`,
        enonce: r`Donne les coordonnées du point moyen $G$ d'un nuage de $n$ points $(x_i\,;y_i)$.`,
        corrige: r`$G(\bar{x}\,;\bar{y})$, avec $\bar{x} = \dfrac{1}{n}\sum x_i$ et $\bar{y} = \dfrac{1}{n}\sum y_i$ (des moyennes, jamais des médianes).`,
      },
      {
        id: r`$\sum x_i = n\,\bar{x}$`,
        enonce: r`On connaît le point moyen $G(\bar{x}\,;\bar{y})$ d'une série de $n$ couples dont une abscisse est effacée. Quelle relation permet de la retrouver ?`,
        corrige: r`$\sum x_i = n\,\bar{x}$ : la valeur manquante vaut $n\,\bar{x}$ moins la somme des abscisses connues (de même pour les ordonnées).`,
      },
    ],
    'ajuster-affine-ou-pas': [
      {
        id: r`interpolation : $x$ dans l'intervalle des données ; extrapolation : en dehors`,
        enonce: r`Quand parle-t-on d'interpolation, et quand d'extrapolation ? Laquelle demande de la prudence ?`,
        corrige: r`Interpolation : on estime pour une valeur de $x$ dans l'intervalle des données ; extrapolation : en dehors. L'extrapolation demande de la prudence, d'autant plus qu'on s'éloigne des données.`,
      },
      {
        id: r`nuage aligné : affine ; en arc : second degré ; qui décolle : exponentielle`,
        enonce: r`Quel type d'ajustement envisage-t-on pour un nuage à peu près aligné ? En arc ? Qui « décolle » de plus en plus vite ?`,
        corrige: r`Aligné : ajustement affine (une droite $y = ax + b$) ; en arc : fonction du second degré ; qui décolle : fonction exponentielle.`,
      },
    ],
    'droite-de-mayer': [
      {
        id: r`droite de Mayer : $(G_1G_2)$`,
        enonce: r`Décris la méthode de Mayer pour obtenir une droite d'ajustement.`,
        corrige: r`Trier les données selon les $x_i$, les partager en deux groupes d'effectifs égaux (à une unité près), calculer les points moyens $G_1$ et $G_2$ des groupes : la droite de Mayer est $(G_1G_2)$.`,
      },
      {
        id: r`$a = \dfrac{\bar{y}_2 - \bar{y}_1}{\bar{x}_2 - \bar{x}_1}$`,
        enonce: r`Donne la pente de la droite de Mayer à partir de $G_1(\bar{x}_1\,;\bar{y}_1)$ et $G_2(\bar{x}_2\,;\bar{y}_2)$. Comment obtient-on ensuite $b$ ?`,
        corrige: r`$a = \dfrac{\bar{y}_2 - \bar{y}_1}{\bar{x}_2 - \bar{x}_1}$ ; puis $\bar{y}_1 = a\bar{x}_1 + b$ donne $b$ (avec la pente non arrondie).`,
      },
      {
        id: r`la droite de Mayer passe par $G$`,
        enonce: r`Par quel point remarquable passe toujours la droite de Mayer ? Est-ce le milieu de $[G_1G_2]$ ?`,
        corrige: r`Par le point moyen $G(\bar{x}\,;\bar{y})$ du nuage ; c'est le milieu de $[G_1G_2]$ seulement si les deux groupes ont le même effectif.`,
      },
    ],
    'droite-moindres-carres': [
      {
        id: r`$S = \sum \big(y_i - (ax_i + b)\big)^2$ minimale`,
        enonce: r`Quelle quantité la droite des moindres carrés rend-elle minimale ?`,
        corrige: r`La somme des carrés des écarts verticaux $S = \sum \big(y_i - (ax_i + b)\big)^2$.`,
      },
      {
        id: r`$a = \dfrac{\sum (x_i-\bar{x})(y_i-\bar{y})}{\sum (x_i-\bar{x})^2}$`,
        enonce: r`Donne la formule de la pente $a$ de la droite des moindres carrés (coefficient de régression).`,
        corrige: r`$a = \dfrac{\sum (x_i-\bar{x})(y_i-\bar{y})}{\sum (x_i-\bar{x})^2}$.`,
      },
      {
        id: r`$y - \bar{y} = a(x - \bar{x})$, $b = \bar{y} - a\bar{x}$`,
        enonce: r`Donne l'équation de la droite des moindres carrés à l'aide de sa pente $a$ et du point moyen. Que vaut $b$ ?`,
        corrige: r`$y - \bar{y} = a(x - \bar{x})$ : elle passe par $G$, donc $b = \bar{y} - a\bar{x}$.`,
      },
      {
        id: r`$\sigma_x$ divise par $n$, $S_x$ par $n - 1$`,
        enonce: r`La calculatrice affiche $S_x$ et $\sigma_x$. Lequel utilise-t-on dans ce cours, et pourquoi ?`,
        corrige: r`$\sigma_x$, qui divise par $n$ (comme en 4e) ; $S_x$ divise par $n - 1$.`,
      },
    ],
    'covariance-et-correlation': [
      {
        id: r`$V(x) = \dfrac{1}{n}\sum (x_i-\bar{x})^2 = \dfrac{1}{n}\sum x_i^2 - \bar{x}^2$`,
        enonce: r`Donne les deux formules de la variance $V(x)$ et le lien avec l'écart-type $\sigma_x$.`,
        corrige: r`$V(x) = \dfrac{1}{n}\sum (x_i-\bar{x})^2 = \dfrac{1}{n}\sum x_i^2 - \bar{x}^2$ et $\sigma_x = \sqrt{V(x)}$.`,
      },
      {
        id: r`$\operatorname{Cov}(x,y) = \dfrac{1}{n}\sum x_iy_i - \bar{x}\,\bar{y}$`,
        enonce: r`Donne les deux formules de la covariance $\operatorname{Cov}(x,y)$. Que dit son signe ?`,
        corrige: r`$\operatorname{Cov}(x,y) = \dfrac{1}{n}\sum (x_i-\bar{x})(y_i-\bar{y}) = \dfrac{1}{n}\sum x_iy_i - \bar{x}\,\bar{y}$ ; positive : $x$ et $y$ varient dans le même sens ; négative : en sens contraire.`,
      },
      {
        id: r`$r = \dfrac{\operatorname{Cov}(x,y)}{\sigma_x\,\sigma_y}$`,
        enonce: r`Donne la formule du coefficient de corrélation linéaire $r$. Entre quelles valeurs est-il compris ? Quand vaut-il $\pm 1$ ?`,
        corrige: r`$r = \dfrac{\operatorname{Cov}(x,y)}{\sigma_x\,\sigma_y}$, compris entre $-1$ et $1$ ; $r = \pm 1$ exactement quand les points sont alignés.`,
      },
      {
        id: r`$a = \dfrac{\operatorname{Cov}(x,y)}{V(x)}$`,
        enonce: r`Exprime la pente $a$ de la droite des moindres carrés à l'aide de la covariance. Qu'en déduit-on pour le signe de $a$, de $\operatorname{Cov}(x,y)$ et de $r$ ?`,
        corrige: r`$a = \dfrac{\operatorname{Cov}(x,y)}{V(x)}$ : $a$, la covariance et $r$ ont toujours le même signe.`,
      },
      {
        id: r`$|r| = \sqrt{R^2}$`,
        enonce: r`Un tableur affiche le coefficient de détermination $R^2$ d'un ajustement affine. Comment retrouve-t-on $r$ ?`,
        corrige: r`$|r| = \sqrt{R^2}$ ; le signe de $r$ est celui de la pente (nuage qui monte ou qui descend).`,
      },
      {
        id: r`seuils : $0{,}35$ ; $0{,}60$ ; $0{,}80$ ; $0{,}98$`,
        enonce: r`Donne le tableau d'interprétation de $|r|$ : corrélation nulle, faible, moyenne, forte, très forte, parfaite.`,
        corrige: r`Nulle : $|r| < 0{,}35$ ; faible : $0{,}35 \le |r| < 0{,}60$ ; moyenne : $0{,}60 \le |r| < 0{,}80$ ; forte : $0{,}80 \le |r| < 0{,}98$ ; très forte : $0{,}98 \le |r| < 1$ ; parfaite : $|r| = 1$.`,
      },
      {
        id: r`$x' = kx + c$ ($k > 0$) : $r$ inchangé`,
        enonce: r`On change d'unité ou d'origine : $x'_i = kx_i + c$ avec $k > 0$. Que deviennent le coefficient de corrélation et la pente de la droite ?`,
        corrige: r`$r$ ne change pas ; la pente, elle, change (elle est divisée par $k$). Si $k < 0$, $r$ change de signe.`,
      },
    ],
    'interpreter-la-liaison': [
      {
        id: r`prévision fiable : $|r|$ proche de $1$, interpolation, même contexte`,
        enonce: r`À quelles trois conditions une prévision faite avec une droite d'ajustement est-elle raisonnable ?`,
        corrige: r`$|r|$ proche de $1$ (nuage à peu près aligné) ; interpolation plutôt qu'extrapolation ; un contexte qui reste celui des données.`,
      },
      {
        id: r`corrélation ≠ causalité : cause commune, coïncidence, causalité inverse, effet décalé`,
        enonce: r`Une forte corrélation ne prouve pas une causalité. Cite les quatre explications possibles d'une corrélation sans causalité directe.`,
        corrige: r`Une cause commune (troisième variable), une coïncidence, une causalité dans l'autre sens, ou un effet décalé dans le temps.`,
      },
    ],
  },
  // « Équations et inéquations trigonométriques » (chantier COURS, 08/12/2026) : questions des points 4, 5, 7 et 8 reprises
  // de la 5e (4h) (mêmes `id`), puis celles des formules nouvelles (addition, angle double, Carnot, Simpson, a cos x + b sin x).
  'equations-inequations-trigonometriques': {
    'formules-addition': [
      {
        id: r`$\cos(a - b) = \cos a\cos b + \sin a\sin b$`,
        enonce: r`Donne les formules de $\cos(a - b)$ et de $\cos(a + b)$.`,
        corrige: r`$\cos(a - b) = \cos a\cos b + \sin a\sin b$ et $\cos(a + b) = \cos a\cos b - \sin a\sin b$.`,
      },
      {
        id: r`$\sin(a + b) = \sin a\cos b + \cos a\sin b$`,
        enonce: r`Donne les formules de $\sin(a + b)$ et de $\sin(a - b)$.`,
        corrige: r`$\sin(a + b) = \sin a\cos b + \cos a\sin b$ et $\sin(a - b) = \sin a\cos b - \cos a\sin b$.`,
      },
      {
        id: r`$\tan(a \pm b) = \dfrac{\tan a \pm \tan b}{1 \mp \tan a\tan b}$`,
        enonce: r`Donne les formules de $\tan(a + b)$ et de $\tan(a - b)$, avec leur condition.`,
        corrige: r`$\tan(a + b) = \dfrac{\tan a + \tan b}{1 - \tan a\tan b}$ et $\tan(a - b) = \dfrac{\tan a - \tan b}{1 + \tan a\tan b}$, quand les tangentes existent.`,
      },
    ],
    'duplication-carnot': [
      {
        id: r`$\sin 2a = 2\sin a\cos a$`,
        enonce: r`Donne les formules de $\sin 2a$ et de $\tan 2a$.`,
        corrige: r`$\sin 2a = 2\sin a\cos a$ et $\tan 2a = \dfrac{2\tan a}{1 - \tan^2 a}$.`,
      },
      {
        id: r`$\cos 2a = \cos^2 a - \sin^2 a$`,
        enonce: r`Donne les trois écritures de $\cos 2a$.`,
        corrige: r`$\cos 2a = \cos^2 a - \sin^2 a = 2\cos^2 a - 1 = 1 - 2\sin^2 a$.`,
      },
      {
        id: r`$\cos^2 a = \dfrac{1 + \cos 2a}{2}$`,
        enonce: r`Donne les formules de Carnot : $\cos^2 a$ et $\sin^2 a$ en fonction de $\cos 2a$.`,
        corrige: r`$\cos^2 a = \dfrac{1 + \cos 2a}{2}$ et $\sin^2 a = \dfrac{1 - \cos 2a}{2}$.`,
      },
    ],
    'produit-somme': [
      {
        id: r`$\sin a\cos b = \dfrac{1}{2}\big(\sin(a - b) + \sin(a + b)\big)$`,
        enonce: r`Écris les produits $\sin a\cos b$, $\cos a\cos b$ et $\sin a\sin b$ comme des sommes.`,
        corrige: [
          r`$\sin a\cos b = \dfrac{1}{2}\big(\sin(a - b) + \sin(a + b)\big)$`,
          r`$\cos a\cos b = \dfrac{1}{2}\big(\cos(a - b) + \cos(a + b)\big)$`,
          r`$\sin a\sin b = \dfrac{1}{2}\big(\cos(a - b) - \cos(a + b)\big)$`,
        ],
      },
      {
        id: r`$\sin p + \sin q = 2\sin\dfrac{p + q}{2}\cos\dfrac{p - q}{2}$`,
        enonce: r`Donne les formules de Simpson pour $\sin p + \sin q$ et $\sin p - \sin q$.`,
        corrige: r`$\sin p + \sin q = 2\sin\dfrac{p + q}{2}\cos\dfrac{p - q}{2}$ et $\sin p - \sin q = 2\cos\dfrac{p + q}{2}\sin\dfrac{p - q}{2}$.`,
      },
      {
        id: r`$\cos p - \cos q = -2\sin\dfrac{p + q}{2}\sin\dfrac{p - q}{2}$`,
        enonce: r`Donne les formules de Simpson pour $\cos p + \cos q$ et $\cos p - \cos q$.`,
        corrige: r`$\cos p + \cos q = 2\cos\dfrac{p + q}{2}\cos\dfrac{p - q}{2}$ et $\cos p - \cos q = -2\sin\dfrac{p + q}{2}\sin\dfrac{p - q}{2}$.`,
      },
    ],
    'equations-elementaires': [
      {
        id: r`$\sin x = c \Rightarrow x=\alpha+2k\pi$ ou $x=(\pi-\alpha)+2k\pi$`,
        enonce: r`Donne toutes les solutions de $\sin x = c$, à l'aide d'une solution particulière $\alpha$ ($k \in \mathbb{Z}$). Quand cette équation n'a-t-elle aucune solution ?`,
        corrige: r`$x = \alpha + 2k\pi$ ou $x = (\pi - \alpha) + 2k\pi$ ; aucune solution si $|c| > 1$.`,
      },
      {
        id: r`$\cos x = c \Rightarrow x=\alpha+2k\pi$ ou $x=-\alpha+2k\pi$`,
        enonce: r`Donne toutes les solutions de $\cos x = c$, puis celles de $\tan x = c$, à l'aide d'une solution particulière $\alpha$ ($k \in \mathbb{Z}$).`,
        corrige: r`$\cos x = c$ : $x = \alpha + 2k\pi$ ou $x = -\alpha + 2k\pi$ (aucune solution si $|c| > 1$) ; $\tan x = c$ : $x = \alpha + k\pi$ (une seule famille).`,
      },
      {
        id: r`$\sin\theta = \cos\left(\frac{\pi}{2}-\theta\right)$, $\;-\tan\theta = \tan(-\theta)$`,
        enonce: r`Complète : $\sin\theta = \cos(\ldots)$ et $-\tan\theta = \tan(\ldots)$.`,
        corrige: r`$\sin\theta = \cos\left(\dfrac{\pi}{2}-\theta\right)$ et $-\tan\theta = \tan(-\theta)$.`,
      },
      {
        id: r`$\tan u$ existe $\iff u \neq \frac{\pi}{2}+k\pi$`,
        enonce: r`Pour quelles valeurs de $u$ l'expression $\tan u$ existe-t-elle ?`,
        corrige: r`$\tan u$ existe $\iff u \neq \dfrac{\pi}{2}+k\pi$, $k \in \mathbb{Z}$.`,
      },
    ],
    'equations-formules': [
      {
        id: r`$\sin^2 x + \cos^2 x = 1$`,
        enonce: r`Pour résoudre une équation du second degré en $\sin x$ et $\cos x$, quelle identité et quelle substitution utilise-t-on ? Quelles valeurs de l'inconnue auxiliaire rejette-t-on ?`,
        corrige: r`$\sin^2 x + \cos^2 x = 1$ pour n'avoir plus qu'une seule fonction, puis on pose $t = \cos x$ (ou $t = \sin x$) ; on rejette les valeurs telles que $|t| > 1$.`,
      },
      {
        id: r`homogène : $t = \tan x$`,
        enonce: r`Comment résout-on une équation homogène en $\sin x$ et $\cos x$, comme $\cos^2 x + \sin x\cos x - 2\sin^2 x = 0$ ?`,
        corrige: r`On vérifie que $\cos x = 0$ ne donne aucune solution, on divise par $\cos^2 x$, puis on pose $t = \tan x$ : $1 + t - 2t^2 = 0$.`,
      },
    ],
    'a-cos-b-sin': [
      {
        id: r`$a\cos x + b\sin x = r\sin(x + \theta)$`,
        enonce: r`Comment écrit-on $a\cos x + b\sin x$ avec un seul sinus ? Quand l'équation $a\cos x + b\sin x = c$ a-t-elle des solutions ?`,
        corrige: r`$a\cos x + b\sin x = r\sin(x + \theta)$, avec $r = \sqrt{a^2 + b^2}$, $\cos\theta = \dfrac{b}{r}$ et $\sin\theta = \dfrac{a}{r}$ ; des solutions seulement si $c^2 \leq a^2 + b^2$.`,
      },
    ],
    'inequations-trigonometriques': [
      {
        id: r`$\sin u \geq m \iff u \in [\arcsin m\,;\pi-\arcsin m]+2k\pi$`,
        enonce: r`Pour $-1 < m < 1$, donne les solutions de l'inéquation $\sin u \ge m$.`,
        corrige: r`$\sin u \ge m \iff u \in [\arcsin m\,;\pi-\arcsin m]+2k\pi$, $k \in \mathbb{Z}$ (l'arc du haut du cercle).`,
      },
      {
        id: r`$\tan u < m \iff u \in \left]-\frac{\pi}{2}\,;\arctan m\right[+k\pi$`,
        enonce: r`Donne les solutions de l'inéquation $\tan u < m$.`,
        corrige: r`$\tan u < m \iff u \in \left]-\dfrac{\pi}{2}\,;\arctan m\right[+k\pi$, $k \in \mathbb{Z}$.`,
      },
    ],
    'extremums-sinusoide': [
      {
        id: r`$max = b + |A|$, $\ min = b - |A|$`,
        enonce: r`Donne le maximum et le minimum de $f(x) = A\sin(\omega x + \varphi) + b$.`,
        corrige: r`$max = b + |A|$ et $min = b - |A|$ (si $A < 0$, le maximum correspond à $\sin(u) = -1$).`,
      },
      {
        id: r`$\sin(u) = 1$`,
        enonce: r`Avec $u = \omega x + \varphi$ et $A > 0$, quelle équation en $u$ donne les maximums seuls de $A\sin(u) + b$ ? Les minimums seuls ? Tous les extremums ?`,
        corrige: r`Maximums : $\sin(u) = 1 \iff u = \dfrac{\pi}{2} + 2k\pi$ ; minimums : $\sin(u) = -1 \iff u = -\dfrac{\pi}{2} + 2k\pi$ ; tous : $|\sin(u)| = 1 \iff u = \dfrac{\pi}{2} + k\pi$.`,
      },
    ],
  },
  // « Orthogonalité dans l'espace » (chantier COURS, 13/12/2026) : définitions et critères à énoncer.
  'orthogonalite-espace': {
    'droites-orthogonales': [
      {
        id: r`$a \perp b$ : droites orthogonales`,
        enonce: r`Quand dit-on que deux droites de l'espace sont orthogonales ? Que deviennent-elles si elles sont coplanaires ?`,
        corrige: r`Deux droites sont orthogonales si et seulement si la parallèle à l'une, menée par un point de l'autre, est perpendiculaire à cette autre ; on note $a \perp b$. Coplanaires, elles sont perpendiculaires.`,
      },
    ],
    'droite-perpendiculaire-plan': [
      {
        id: r`$d \perp \alpha$ : définition`,
        enonce: r`Quand une droite $d$ est-elle perpendiculaire à un plan $\alpha$ ?`,
        corrige: r`$d \perp \alpha$ si et seulement si $d$ est orthogonale à toutes les droites incluses dans $\alpha$.`,
      },
      {
        id: r`$d \perp \alpha$ : critère`,
        enonce: r`Énonce le critère de perpendicularité d'une droite et d'un plan.`,
        corrige: r`Une droite est perpendiculaire à un plan si et seulement si elle est orthogonale à deux droites sécantes de ce plan.`,
      },
    ],
    'critere-droites-orthogonales': [
      {
        id: r`critère d'orthogonalité de deux droites`,
        enonce: r`Énonce le critère d'orthogonalité de deux droites.`,
        corrige: r`Deux droites sont orthogonales si et seulement si l'une est incluse dans un plan perpendiculaire à l'autre.`,
      },
    ],
    'plans-perpendiculaires': [
      {
        id: r`$\alpha \perp \beta$ : définition`,
        enonce: r`Quand deux plans sont-ils perpendiculaires ?`,
        corrige: r`Deux plans sont perpendiculaires si et seulement si l'un contient une droite perpendiculaire à l'autre.`,
      },
      {
        id: r`$\alpha \perp \beta$ : critère`,
        enonce: r`Deux plans $\alpha$ et $\beta$ se coupent suivant une droite $d$. Énonce le critère de leur perpendicularité.`,
        corrige: r`$\alpha \perp \beta$ si et seulement si tout plan $\gamma$ perpendiculaire à $d$ coupe $\alpha$ et $\beta$ suivant deux droites perpendiculaires.`,
      },
    ],
    'perpendiculaire-commune': [
      {
        id: r`perpendiculaire commune : construction`,
        enonce: r`Énonce le théorème de la perpendiculaire commune à deux droites gauches $a$ et $b$, puis donne les trois étapes de sa construction.`,
        corrige: r`Il existe une et une seule droite perpendiculaire à deux droites gauches. Par $b$, le plan $\beta \parallel a$ ; par $a$, le plan $\alpha \perp \beta$ ; $b$ perce $\alpha$ en $C$ et, par $C$, la perpendiculaire à $a$ dans $\alpha$.`,
      },
    ],
    distances: [
      {
        id: r`$d(A, \alpha) = |AB|$`,
        enonce: r`Définis la distance d'un point $A$ à un plan $\alpha$, puis la distance entre deux droites gauches.`,
        corrige: r`$d(A, \alpha) = |AB|$, où $B$ est le pied de la perpendiculaire à $\alpha$ menée par $A$. Entre deux droites gauches : la longueur du segment défini par leurs points d'intersection avec leur perpendiculaire commune.`,
      },
      {
        id: r`$d(B, (AG)) = \dfrac{a\sqrt{6}}{3}$`,
        enonce: r`Dans un cube $ABCDEFGH$ d'arête $a$, que valent la distance du sommet $B$ à la diagonale $(AG)$ et celle du sommet $A$ au plan $(BDE)$ ?`,
        corrige: r`$d(B, (AG)) = \dfrac{a\sqrt{6}}{3}$ et $d(A, (BDE)) = \dfrac{a\sqrt{3}}{3}$.`,
      },
    ],
    'plan-mediateur': [
      {
        id: r`plan médiateur de $[AB]$`,
        enonce: r`Quel est le lieu des points de l'espace à égale distance de deux points distincts $A$ et $B$ ? Comment s'appelle-t-il ?`,
        corrige: r`Le plan perpendiculaire à la droite $(AB)$ qui passe par le milieu de $[AB]$ : le plan médiateur de $[AB]$.`,
      },
    ],
  },
  'geometrie-vectorielle': {
    'repere-espace': [
      {
        id: r`$P(x_P\,;y_P\,;z_P)$ : coordonnées d'un point de l'espace`,
        enonce: r`Comment lit-on les coordonnées d'un point $P$ dans un repère orthonormé de l'espace ?`,
        corrige: r`On projette $P$ sur le plan $xOy$ parallèlement à $Oz$ : $P'$ donne l'abscisse $x_P$ et l'ordonnée $y_P$. La cote $z_P$ est la hauteur de $P$ au-dessus de $xOy$. On écrit $P(x_P\,;y_P\,;z_P)$.`,
      },
    ],
    'vecteurs-espace': [
      {
        id: r`$\vec{AB} = \vec{CD}$ : vecteurs égaux`,
        enonce: r`Quand deux vecteurs non nuls $\vec{AB}$ et $\vec{CD}$ de l'espace sont-ils égaux ?`,
        corrige: r`Quand ils ont la même direction, le même sens et la même norme, autrement dit quand $ABDC$ est un parallélogramme.`,
      },
    ],
    'somme-chasles': [
      {
        id: r`$\vec{AB} + \vec{BC} = \vec{AC}$ : relation de Chasles`,
        enonce: r`Énonce la relation de Chasles.`,
        corrige: r`Pour tous points $A$, $B$, $C$ de l'espace : $\vec{AB} + \vec{BC} = \vec{AC}$.`,
      },
    ],
    'produit-reel': [
      {
        id: r`$\|k \cdot \vec{u}\| = |k| \cdot \|\vec{u}\|$`,
        enonce: r`Quelle est la norme de $k \cdot \vec{u}$ ? Quel est son sens ?`,
        corrige: r`$\|k \cdot \vec{u}\| = |k| \cdot \|\vec{u}\|$ ; même sens que $\vec{u}$ si $k > 0$, sens contraire si $k < 0$, même direction.`,
      },
    ],
    'composantes': [
      {
        id: r`$\vec{AB}\begin{pmatrix} x_B-x_A \\ y_B-y_A \\ z_B-z_A \end{pmatrix}$ : composantes`,
        enonce: r`Quelles sont les composantes du vecteur $\vec{AB}$ dans un repère de l'espace ?`,
        corrige: r`$\vec{AB}\begin{pmatrix} x_B-x_A \\ y_B-y_A \\ z_B-z_A \end{pmatrix}$ : « arrivée moins départ ».`,
      },
      {
        id: r`Milieu d'un segment de l'espace`,
        enonce: r`Quelles sont les coordonnées du milieu $M$ de $[AB]$ ?`,
        corrige: r`$M\left(\dfrac{x_A+x_B}{2}\,;\dfrac{y_A+y_B}{2}\,;\dfrac{z_A+z_B}{2}\right)$.`,
      },
      {
        id: r`Centre de gravité d'un triangle`,
        enonce: r`Quelles sont les coordonnées du centre de gravité $G$ du triangle $ABC$ ?`,
        corrige: r`$G\left(\dfrac{x_A+x_B+x_C}{3}\,;\dfrac{y_A+y_B+y_C}{3}\,;\dfrac{z_A+z_B+z_C}{3}\right)$.`,
      },
    ],
    'norme-distance': [
      {
        id: r`$\|\vec{u}\| = \sqrt{x_u^2+y_u^2+z_u^2}$`,
        enonce: r`Que vaut la norme du vecteur $\vec{u}\begin{pmatrix} x_u \\ y_u \\ z_u \end{pmatrix}$ dans un repère orthonormé de l'espace ?`,
        corrige: r`$\|\vec{u}\| = \sqrt{x_u^2 + y_u^2 + z_u^2}$.`,
      },
      {
        id: r`Distance entre deux points de l'espace`,
        enonce: r`Que vaut la distance entre $A$ et $B$ dans un repère orthonormé de l'espace ?`,
        corrige: r`$|AB| = \sqrt{(x_B-x_A)^2 + (y_B-y_A)^2 + (z_B-z_A)^2}$.`,
      },
    ],
    'colinearite-alignement': [
      {
        id: r`$\vec{AC} = k \cdot \vec{AB}$ : points alignés`,
        enonce: r`Quand trois points distincts $A$, $B$, $C$ sont-ils alignés ?`,
        corrige: r`Quand il existe un réel $k \neq 0$ tel que $\vec{AC} = k \cdot \vec{AB}$ (le même $k$ pour les trois composantes).`,
      },
    ],
    'coplanarite': [
      {
        id: r`$\vec{AD} = r\vec{AB} + s\vec{AC}$ : points coplanaires`,
        enonce: r`$A$, $B$, $C$ sont non alignés. Quand le point $D$ est-il dans le plan $(ABC)$ ?`,
        corrige: r`Quand il existe deux réels $r$ et $s$ tels que $\vec{AD} = r\vec{AB} + s\vec{AC}$.`,
      },
      {
        id: r`$\vec{w} = r\vec{u} + s\vec{v}$ : vecteurs coplanaires`,
        enonce: r`Quand trois vecteurs $\vec{u}$, $\vec{v}$ (non colinéaires) et $\vec{w}$ sont-ils coplanaires ?`,
        corrige: r`Quand $\vec{w} = r\vec{u} + s\vec{v}$ pour deux réels $r$ et $s$ : ils sont linéairement dépendants.`,
      },
    ],
    'travail-force': [
      {
        id: r`$W = F \cdot d \cdot \cos\theta$ : travail d'une force`,
        enonce: r`Quel est le travail d'une force constante d'intensité $F$ pendant un déplacement $d$, si $\theta$ est l'angle entre la force et le déplacement ?`,
        corrige: r`$W = F \cdot d \cdot \cos\theta$, en joules : moteur si $\theta < 90^\circ$, résistant si $\theta > 90^\circ$, nul si $\theta = 90^\circ$.`,
      },
    ],
    'produit-scalaire': [
      {
        id: r`$\vec{u} \cdot \vec{v} = \|\vec{u}\| \cdot \|\vec{v}\| \cdot \cos\theta$`,
        enonce: r`Donne la définition du produit scalaire de deux vecteurs non nuls.`,
        corrige: r`$\vec{u} \cdot \vec{v} = \|\vec{u}\| \cdot \|\vec{v}\| \cdot \cos\theta$, où $\theta$ est l'angle entre $\vec{u}$ et $\vec{v}$ ; c'est un nombre. Si un des vecteurs est nul, il vaut $0$.`,
      },
    ],
    'projection-orthogonale': [
      {
        id: r`$\vec{AB} \cdot \vec{AC} = \vec{AB} \cdot \vec{AE}$ : projection orthogonale`,
        enonce: r`Comment calcule-t-on $\vec{AB} \cdot \vec{AC}$ à l'aide de la projection orthogonale $E$ de $C$ sur $(AB)$ ?`,
        corrige: r`$\vec{AB} \cdot \vec{AC} = \vec{AB} \cdot \vec{AE}$ : $|AB| \cdot |AE|$ si $\vec{AB}$ et $\vec{AE}$ ont le même sens, $-|AB| \cdot |AE|$ sinon.`,
      },
    ],
    'proprietes-produit-scalaire': [
      {
        id: r`$\vec{u} \cdot \vec{u} = \|\vec{u}\|^2$ : carré scalaire`,
        enonce: r`Que vaut le carré scalaire $\vec{u} \cdot \vec{u}$ ?`,
        corrige: r`$\vec{u} \cdot \vec{u} = \vec{u}^{\,2} = \|\vec{u}\|^2$, donc $\|\vec{u}\| = \sqrt{\vec{u} \cdot \vec{u}}$.`,
      },
      {
        id: r`$|\vec{u} \cdot \vec{v}| \leq \|\vec{u}\| \cdot \|\vec{v}\|$ : Cauchy-Schwarz`,
        enonce: r`Énonce l'inégalité de Cauchy-Schwarz.`,
        corrige: r`$|\vec{u} \cdot \vec{v}| \leq \|\vec{u}\| \cdot \|\vec{v}\|$.`,
      },
      {
        id: r`$\|\vec{u} + \vec{v}\|^2$ développé`,
        enonce: r`Développe $\|\vec{u} + \vec{v}\|^2$.`,
        corrige: r`$\|\vec{u} + \vec{v}\|^2 = \|\vec{u}\|^2 + 2\,\vec{u} \cdot \vec{v} + \|\vec{v}\|^2$.`,
      },
    ],
    'produit-scalaire-composantes': [
      {
        id: r`$\vec{u} \cdot \vec{v} = x_u x_v + y_u y_v + z_u z_v$`,
        enonce: r`Que vaut $\vec{u} \cdot \vec{v}$ dans un repère orthonormé de l'espace ?`,
        corrige: r`$\vec{u} \cdot \vec{v} = x_u x_v + y_u y_v + z_u z_v$ (dans le plan : $x_u x_v + y_u y_v$).`,
      },
    ],
    'angle-vecteurs': [
      {
        id: r`$\cos\theta = \dfrac{\vec{u} \cdot \vec{v}}{\|\vec{u}\| \cdot \|\vec{v}\|}$`,
        enonce: r`Comment calcule-t-on l'angle $\theta$ entre deux vecteurs non nuls ?`,
        corrige: r`$\cos\theta = \dfrac{\vec{u} \cdot \vec{v}}{\|\vec{u}\| \cdot \|\vec{v}\|}$, puis $\theta$ à la calculatrice (en degrés).`,
      },
    ],
    'vecteurs-orthogonaux': [
      {
        id: r`$\vec{u} \perp \vec{v} \iff \vec{u} \cdot \vec{v} = 0$`,
        enonce: r`Quand deux vecteurs de l'espace sont-ils orthogonaux ? Traduis avec les composantes.`,
        corrige: r`$\vec{u} \perp \vec{v} \iff \vec{u} \cdot \vec{v} = 0 \iff x_u x_v + y_u y_v + z_u z_v = 0$ (repère orthonormé).`,
      },
    ],
    'al-kashi': [
      {
        id: r`$a^2 = b^2 + c^2 - 2bc\cos\widehat{A}$ : Al Kashi`,
        enonce: r`Énonce le théorème d'Al Kashi pour le côté $a = |BC|$ du triangle $ABC$.`,
        corrige: r`$a^2 = b^2 + c^2 - 2bc\cos\widehat{A}$, avec $b = |AC|$ et $c = |AB|$.`,
      },
      {
        id: r`$R^2 = F_1^2 + F_2^2 + 2F_1F_2\cos\theta$`,
        enonce: r`Deux forces d'intensités $F_1$ et $F_2$ font un angle $\theta$. Quelle est l'intensité $R$ de leur somme ?`,
        corrige: r`$R^2 = F_1^2 + F_2^2 + 2F_1F_2\cos\theta$.`,
      },
    ],
    'applications-geometriques': [
      {
        id: r`Théorème de la médiane`,
        enonce: r`$M$ est le milieu de $[BC]$. Énonce le théorème de la médiane.`,
        corrige: r`$|AB|^2 + |AC|^2 = 2|AM|^2 + \dfrac{|BC|^2}{2}$.`,
      },
    ],
  },
  'geometrie-analytique-espace': {
    'vecteur-directeur-droite': [
      {
        id: r`$\vec{AP} = \lambda\vec{u}$ : équation vectorielle d'une droite`,
        enonce: r`Écris l'équation vectorielle de la droite $d$ qui passe par $A$, de vecteur directeur $\vec{u}$.`,
        corrige: r`$d \equiv \vec{AP} = \lambda\vec{u}$, avec $\lambda \in \mathbb{R}$.`,
      },
    ],
    'equations-parametriques-droite': [
      {
        id: r`Équations paramétriques d'une droite`,
        enonce: r`Écris des équations paramétriques de la droite par $A(x_A\,;y_A\,;z_A)$, de vecteur directeur $\vec{u}(x_u\,;y_u\,;z_u)$.`,
        corrige: r`$\begin{cases} x = x_A + \lambda x_u \\ y = y_A + \lambda y_u \\ z = z_A + \lambda z_u \end{cases}$ avec $\lambda \in \mathbb{R}$.`,
      },
    ],
    'equations-cartesiennes-droite': [
      {
        id: r`Équations cartésiennes d'une droite`,
        enonce: r`Écris des équations cartésiennes de la droite par $A$, de vecteur directeur $\vec{u}$, quand $x_u$, $y_u$ et $z_u$ ne sont pas nuls.`,
        corrige: r`$\dfrac{x - x_A}{x_u} = \dfrac{y - y_A}{y_u} = \dfrac{z - z_A}{z_u}$.`,
      },
      {
        id: r`Droite parallèle à l'axe Oz`,
        enonce: r`Quelles sont les équations cartésiennes de la droite par $A$, de vecteur directeur $(0\,;0\,;z_u)$ ?`,
        corrige: r`$x = x_A$ et $y = y_A$.`,
      },
    ],
    'equations-plan': [
      {
        id: r`$\vec{AP} = \lambda\vec{u} + \mu\vec{v}$ : équation vectorielle d'un plan`,
        enonce: r`Écris l'équation vectorielle du plan par $A$, de vecteurs directeurs non parallèles $\vec{u}$ et $\vec{v}$.`,
        corrige: r`$\pi \equiv \vec{AP} = \lambda\vec{u} + \mu\vec{v}$, avec $\lambda, \mu \in \mathbb{R}$.`,
      },
      {
        id: r`Équations paramétriques d'un plan`,
        enonce: r`Écris des équations paramétriques du plan par $A$, de vecteurs directeurs $\vec{u}$ et $\vec{v}$.`,
        corrige: r`$\begin{cases} x = x_A + \lambda x_u + \mu x_v \\ y = y_A + \lambda y_u + \mu y_v \\ z = z_A + \lambda z_u + \mu z_v \end{cases}$`,
      },
    ],
    'equation-cartesienne-plan': [
      {
        id: r`$ax + by + cz = d$ : forme canonique`,
        enonce: r`Quelle est la forme canonique de l'équation cartésienne d'un plan ? Quelle condition sur les coefficients ?`,
        corrige: r`$ax + by + cz = d$, avec $(a\,;b\,;c) \neq (0\,;0\,;0)$.`,
      },
    ],
    'vecteur-normal': [
      {
        id: r`Plan par un point et un vecteur normal`,
        enonce: r`Dans un repère orthonormé, écris l'équation du plan par $A(x_A\,;y_A\,;z_A)$, de vecteur normal $\vec{n}(a\,;b\,;c)$.`,
        corrige: r`$a(x - x_A) + b(y - y_A) + c(z - z_A) = 0$.`,
      },
      {
        id: r`Vecteur normal au plan $ax + by + cz = d$`,
        enonce: r`Donne un vecteur normal au plan $ax + by + cz = d$.`,
        corrige: r`$\vec{n}(a\,;b\,;c)$ (repère orthonormé).`,
      },
    ],
    'traces-plan': [
      {
        id: r`$\dfrac{x}{a} + \dfrac{y}{b} + \dfrac{z}{c} = 1$`,
        enonce: r`Quel plan coupe les axes en $(a\,;0\,;0)$, $(0\,;b\,;0)$ et $(0\,;0\,;c)$, avec $a$, $b$, $c$ non nuls ?`,
        corrige: r`$\dfrac{x}{a} + \dfrac{y}{b} + \dfrac{z}{c} = 1$.`,
      },
    ],
    'matrices-determinants': [
      {
        id: r`Déterminant d'ordre 2`,
        enonce: r`Que vaut $\begin{vmatrix} a & b \\ c & d \end{vmatrix}$ ?`,
        corrige: r`$ad - cb$.`,
      },
      {
        id: r`Règle de Sarrus`,
        enonce: r`Explique la règle de Sarrus pour un déterminant d'ordre 3.`,
        corrige: r`On recopie les deux premières colonnes à droite. On ajoute les produits des trois diagonales qui descendent et on retire ceux des trois diagonales qui montent.`,
      },
    ],
    'mineurs-cofacteurs': [
      {
        id: r`Cofacteur de $a_{ij}$`,
        enonce: r`Définis le cofacteur du terme $a_{ij}$ d'une matrice carrée.`,
        corrige: r`C'est $(-1)^{i+j}$ fois le mineur de $a_{ij}$, le déterminant obtenu en supprimant la ligne $i$ et la colonne $j$.`,
      },
      {
        id: r`Développer un déterminant`,
        enonce: r`Comment calcule-t-on un déterminant avec les cofacteurs ?`,
        corrige: r`On fait la somme des produits des termes d'une même ligne (ou colonne) par leurs cofacteurs.`,
      },
    ],
    'proprietes-determinants': [
      {
        id: r`Propriétés des déterminants`,
        enonce: r`Que devient un déterminant si on permute deux lignes ? si on multiplie une ligne par $r$ ? si on ajoute à une ligne un multiple d'une autre ?`,
        corrige: r`Il change de signe ; il est multiplié par $r$ ; il ne change pas.`,
      },
    ],
    'plan-par-determinant': [
      {
        id: r`Plan par un déterminant`,
        enonce: r`Écris, avec un déterminant, l'équation du plan par $A$, de vecteurs directeurs $\vec{u}$ et $\vec{v}$.`,
        corrige: r`$\begin{vmatrix} x - x_A & x_u & x_v \\ y - y_A & y_u & y_v \\ z - z_A & z_u & z_v \end{vmatrix} = 0$.`,
      },
    ],
    'parallelisme-orthogonalite': [
      {
        id: r`Plans parallèles, plans perpendiculaires`,
        enonce: r`À quelle condition les plans $ax + by + cz = d$ et $a'x + b'y + c'z = d'$ sont-ils parallèles ? perpendiculaires ?`,
        corrige: r`Parallèles : $(a\,;b\,;c) = k\,(a'\,;b'\,;c')$. Perpendiculaires : $aa' + bb' + cc' = 0$.`,
      },
      {
        id: r`Droite parallèle ou perpendiculaire à un plan`,
        enonce: r`Une droite de vecteur directeur $\vec{u}$ et un plan de vecteur normal $\vec{n}$ : à quelle condition sont-ils parallèles ? perpendiculaires ?`,
        corrige: r`Parallèles : $\vec{u} \cdot \vec{n} = 0$. Perpendiculaires : $\vec{u}$ et $\vec{n}$ colinéaires.`,
      },
    ],
    'intersections': [
      {
        id: r`Point de percée`,
        enonce: r`Comment calcule-t-on le point de percée d'une droite dans un plan ?`,
        corrige: r`On remplace $x$, $y$, $z$ des équations paramétriques de la droite dans l'équation du plan, on trouve $\lambda$, puis le point.`,
      },
    ],
    'distances': [
      {
        id: r`Distance d'un point à un plan`,
        enonce: r`Donne la distance du point $P(x_P\,;y_P\,;z_P)$ au plan $ax + by + cz = d$ (repère orthonormé).`,
        corrige: r`$\dfrac{|ax_P + by_P + cz_P - d|}{\sqrt{a^2 + b^2 + c^2}}$.`,
      },
    ],
    'perpendiculaire-commune': [
      {
        id: r`Perpendiculaire commune`,
        enonce: r`Quelles conditions donnent les pieds $P_1$, $P_2$ de la perpendiculaire commune à deux droites gauches ?`,
        corrige: r`$\vec{P_1P_2} \cdot \vec{u_1} = 0$ et $\vec{P_1P_2} \cdot \vec{u_2} = 0$.`,
      },
    ],
    'methode-gauss': [
      {
        id: r`Transformations élémentaires`,
        enonce: r`Quelles transformations sur les lignes peut-on faire dans la méthode de Gauss ?`,
        corrige: r`Multiplier une ligne par un réel non nul, lui ajouter un multiple d'une autre ligne, permuter deux lignes.`,
      },
    ],
    'regle-cramer': [
      {
        id: r`$x_i = \dfrac{\det A_i}{\det A}$ : règle de Cramer`,
        enonce: r`Énonce la règle de Cramer.`,
        corrige: r`Si $\det A \neq 0$, le système a une seule solution : $x_i = \dfrac{\det A_i}{\det A}$, où $A_i$ est $A$ dont la colonne $i$ est remplacée par les termes indépendants.`,
      },
    ],
    'interpretation-geometrique': [
      {
        id: r`Trois plans`,
        enonce: r`Quelles sont les intersections possibles de trois plans, et les systèmes correspondants ?`,
        corrige: r`Un point (solution unique), une droite (simplement indéterminé), un plan (doublement indéterminé) ou rien (impossible).`,
      },
    ],
  },
}
