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
  // « Limites et asymptotes » (squelette du 04/12/2026, slug limites-et-asymptotes) : entrée VIDE, à remplir section par
  // section (chantier R final ; reprendre les `id` de 'limites-asymptotes' et 'fonctions-composees' de niveau5e.ts).
  'limites-et-asymptotes': {},
}
