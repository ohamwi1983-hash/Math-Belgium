import type { BanqueFormules } from './types'

const r = String.raw

/**
 * Questions « Formule » de 6e (4h) — voir `types.ts`. Chapitres « Fonctions exponentielles et logarithmes », « Intégrales et primitives », « Calcul vectoriel dans l'espace », « Géométrie analytique de l'espace », « Probabilité », « Analyse combinatoire » et « Variables aléatoires et lois de probabilités »
 * (14/12/2026) : une entrée par point où une formule est enseignée (`id` de section du chapitre), dans
 * l'ordre du cours, avec les notations du manuel 4h ($\exp_a$, $\log_a$, $\ln$, règle de l'Hospital).
 */
export const FORMULES_6E_4H: BanqueFormules = {
  'fonctions-exponentielles-logarithmes': {
    reciproque: [
      {
        id: r`réciproque : permuter $x$ et $y$`,
        enonce: r`Comment détermine-t-on l'expression de la réciproque d'une fonction $f$ donnée par $y = f(x)$ ? Quelle symétrie relie leurs graphiques dans un repère orthonormé ?`,
        corrige: r`On permute $x$ et $y$ dans $y = f(x)$, puis on isole $y$. Les deux graphiques sont symétriques par rapport à la droite $y = x$.`,
      },
    ],
    injective: [
      {
        id: r`$f(x_1) = f(x_2) \implies x_1 = x_2$`,
        enonce: r`Quand dit-on qu'une fonction $f$ est injective ? Comment le voit-on sur son graphique ?`,
        corrige: r`$f(x_1) = f(x_2) \implies x_1 = x_2$ : deux réels différents ont des images différentes. Sur le graphique, toute droite horizontale coupe la courbe en un point au plus.`,
      },
    ],
    'croissance-exponentielle': [
      {
        id: r`$f(x) = b \cdot a^x$`,
        enonce: r`Dans un tableau de mesures à pas constant, les rapports de deux valeurs qui se suivent valent presque tous $a$. Quel modèle choisit-on, et que représente sa constante $b$ ?`,
        corrige: r`$f(x) = b \cdot a^x$, où $b = f(0)$ est la valeur de départ.`,
      },
    ],
    exponentielle: [
      {
        id: r`$\exp_a : \mathbb{R} \to \mathbb{R}_0^+ : x \mapsto a^x$`,
        enonce: r`Définis la fonction exponentielle de base $a$ : quelles bases sont permises, quel est son domaine et quelle est son image ?`,
        corrige: r`Pour $a \in \mathbb{R}_0^+ \setminus \{1\}$ : $\exp_a : \mathbb{R} \to \mathbb{R}_0^+ : x \mapsto a^x$.`,
      },
      {
        id: r`$a^r \cdot a^s = a^{r+s} \qquad \dfrac{a^r}{a^s} = a^{r-s}$`,
        enonce: r`Pour $a, b > 0$ et $r, s$ réels, complète : $a^r \cdot a^s = \ldots$, $\dfrac{a^r}{a^s} = \ldots$, $(a \cdot b)^r = \ldots$ et $(a^r)^s = \ldots$`,
        corrige: r`$a^r \cdot a^s = a^{r+s}$, $\dfrac{a^r}{a^s} = a^{r-s}$, $(a \cdot b)^r = a^r \cdot b^r$, $(a^r)^s = a^{r \cdot s}$.`,
      },
    ],
    'graphique-exponentielle': [
      {
        id: r`$\lim\limits_{x \to -\infty} a^x \qquad \lim\limits_{x \to +\infty} a^x$`,
        enonce: r`Donne les limites de $a^x$ en $-\infty$ et en $+\infty$, d'abord si $a > 1$, puis si $0 < a < 1$. Quelle est l'asymptote de sa courbe ?`,
        corrige: [
          r`Si $a > 1$ : $\lim\limits_{x \to -\infty} a^x = 0^+$ et $\lim\limits_{x \to +\infty} a^x = +\infty$.`,
          r`Si $0 < a < 1$ : $\lim\limits_{x \to -\infty} a^x = +\infty$ et $\lim\limits_{x \to +\infty} a^x = 0^+$. Asymptote horizontale : $y = 0$.`,
        ],
      },
    ],
    'nombre-e': [
      {
        id: r`$e = \lim\limits_{x \to +\infty} \left(1 + \dfrac{1}{x}\right)^x$`,
        enonce: r`Donne la définition du nombre $e$ par une limite, et sa valeur approchée au millième.`,
        corrige: r`$e = \lim\limits_{x \to +\infty} \left(1 + \dfrac{1}{x}\right)^x \approx 2{,}718$.`,
      },
    ],
    logarithme: [
      {
        id: r`$y = \log_a x \iff x = a^y$`,
        enonce: r`Énonce la relation de réciprocité entre $\log_a$ et $\exp_a$, puis ses deux conséquences.`,
        corrige: r`$y = \log_a x \iff x = a^y$ ; donc $a^{\log_a x} = x$ pour $x > 0$ et $\log_a\left(a^x\right) = x$ pour tout réel $x$.`,
      },
      {
        id: r`$\log = \log_{10} \qquad \ln = \log_e$`,
        enonce: r`Quelles sont les bases du logarithme décimal $\log$ et du logarithme népérien $\ln$ ? Complète : $y = \ln x \iff \ldots$`,
        corrige: r`$\log$ est le logarithme de base 10, $\ln$ celui de base $e$ ; $y = \ln x \iff x = e^y$.`,
      },
    ],
    'graphique-logarithme': [
      {
        id: r`$\text{dom}\,\log_a = \mathbb{R}_0^+ \qquad \text{im}\,\log_a = \mathbb{R}$`,
        enonce: r`Donne le domaine, l'image, le point commun et l'asymptote de la fonction $\log_a$.`,
        corrige: r`$\text{dom}\,\log_a = \mathbb{R}_0^+$, $\text{im}\,\log_a = \mathbb{R}$, point commun $(1\,;0)$, asymptote verticale $x = 0$.`,
      },
    ],
    proprietes: [
      {
        id: r`$\log_a 1 = 0 \qquad \log_a a = 1$`,
        enonce: r`Que valent $\log_a 1$, $\log_a a$, $\log_a a^r$ et $a^{\log_a x}$ (avec $x > 0$) ?`,
        corrige: r`$\log_a 1 = 0$, $\log_a a = 1$, $\log_a a^r = r$, $a^{\log_a x} = x$.`,
      },
      {
        id: r`$\log_a(x \cdot y) = \log_a x + \log_a y$`,
        enonce: r`Pour $x, y > 0$ et $r$ réel, complète : $\log_a(x \cdot y) = \ldots$, $\log_a \dfrac{x}{y} = \ldots$ et $\log_a x^r = \ldots$`,
        corrige: r`$\log_a(x \cdot y) = \log_a x + \log_a y$, $\log_a \dfrac{x}{y} = \log_a x - \log_a y$, $\log_a x^r = r \cdot \log_a x$.`,
      },
      {
        id: r`$\log_a x = \dfrac{\log_b x}{\log_b a}$`,
        enonce: r`Écris la formule du changement de base, puis exprime $\log_a x$ avec $\ln$ et avec $\log$.`,
        corrige: r`$\log_a x = \dfrac{\log_b x}{\log_b a}$ ; en particulier $\log_a x = \dfrac{\ln x}{\ln a} = \dfrac{\log x}{\log a}$.`,
      },
    ],
    equations: [
      {
        id: r`$a^u = a^v \iff u = v$`,
        enonce: r`Complète, pour $a \in \mathbb{R}_0^+ \setminus \{1\}$ : $a^u = a^v \iff \ldots$ et, pour $u, v > 0$, $\log_a u = \log_a v \iff \ldots$`,
        corrige: r`$a^u = a^v \iff u = v$ et $\log_a u = \log_a v \iff u = v$.`,
      },
    ],
    problemes: [
      {
        id: r`$Q(t) = Q_0 \cdot \left(1 \pm \dfrac{p}{100}\right)^t$`,
        enonce: r`Une grandeur vaut $Q_0$ au départ et augmente de $p$ % par période. Écris son modèle. Que change une baisse de $p$ % par période ?`,
        corrige: r`$Q(t) = Q_0 \cdot \left(1 + \dfrac{p}{100}\right)^t$ ; pour une baisse, $Q(t) = Q_0 \cdot \left(1 - \dfrac{p}{100}\right)^t$.`,
      },
      {
        id: r`$T = \dfrac{\ln 2}{\lambda}$`,
        enonce: r`Pour une quantité qui suit $N(t) = N_0 \cdot e^{-\lambda t}$, exprime la demi-vie $T$ en fonction de $\lambda$.`,
        corrige: r`$T = \dfrac{\ln 2}{\lambda}$ (car $e^{-\lambda T} = \dfrac{1}{2}$).`,
      },
    ],
    derivees: [
      {
        id: r`$(e^x)' = e^x \qquad (a^x)' = a^x \cdot \ln a$`,
        enonce: r`Donne les dérivées de $e^x$, de $e^{f(x)}$, de $a^x$ et de $a^{f(x)}$.`,
        corrige: r`$(e^x)' = e^x$, $\left(e^{f(x)}\right)' = f'(x) \cdot e^{f(x)}$, $(a^x)' = a^x \cdot \ln a$, $\left(a^{f(x)}\right)' = f'(x) \cdot a^{f(x)} \cdot \ln a$.`,
      },
      {
        id: r`$(\ln x)' = \dfrac{1}{x} \qquad (\log_a x)' = \dfrac{1}{x \cdot \ln a}$`,
        enonce: r`Donne les dérivées de $\ln x$, de $\ln f(x)$, de $\log_a x$ et de $\log_a f(x)$.`,
        corrige: r`$(\ln x)' = \dfrac{1}{x}$, $\big(\ln f(x)\big)' = \dfrac{f'(x)}{f(x)}$, $(\log_a x)' = \dfrac{1}{x \cdot \ln a}$, $\big(\log_a f(x)\big)' = \dfrac{f'(x)}{f(x) \cdot \ln a}$.`,
      },
    ],
    hospital: [
      {
        id: r`$\lim\limits_{x \to a} \dfrac{f(x)}{g(x)} = \lim\limits_{x \to a} \dfrac{f'(x)}{g'(x)}$`,
        enonce: r`Énonce la règle de l'Hospital : par quoi peut-on remplacer $\lim\limits_{x \to a} \dfrac{f(x)}{g(x)}$, et à quelles conditions ?`,
        corrige: r`$\lim\limits_{x \to a} \dfrac{f(x)}{g(x)} = \lim\limits_{x \to a} \dfrac{f'(x)}{g'(x)}$ si la forme est $\dfrac{0}{0}$ ou $\dfrac{\infty}{\infty}$, si $g'(x) \neq 0$ près de $a$ et si la limite de droite existe (ou vaut $\pm\infty$) ; aussi en $\pm\infty$.`,
      },
      {
        id: r`$\lim\limits_{x \to +\infty} \dfrac{e^x}{x^n} = +\infty \qquad \lim\limits_{x \to +\infty} \dfrac{\ln x}{x^n} = 0$`,
        enonce: r`Pour $n > 0$, que valent $\lim\limits_{x \to +\infty} \dfrac{e^x}{x^n}$ et $\lim\limits_{x \to +\infty} \dfrac{\ln x}{x^n}$ ?`,
        corrige: r`$\lim\limits_{x \to +\infty} \dfrac{e^x}{x^n} = +\infty$ et $\lim\limits_{x \to +\infty} \dfrac{\ln x}{x^n} = 0$.`,
      },
    ],
    echelles: [
      {
        id: r`$N$ à la distance $\log N$`,
        enonce: r`Sur une échelle logarithmique de base 10, à quelle distance de l'origine place-t-on le nombre $N$ ? Quel nombre porte l'origine ?`,
        corrige: r`À la distance $\log N$ ; l'origine porte 1, car $\log 1 = 0$.`,
      },
      {
        id: r`$\text{pH} = -\log C$`,
        enonce: r`Donne la formule du pH d'une solution de concentration $C$ en ions $\text{H}^+$, et celle du niveau sonore $L$ d'un son d'intensité $I$.`,
        corrige: r`$\text{pH} = -\log C$ et $L = 10 \cdot \log \dfrac{I}{I_0}$ (en décibels).`,
      },
    ],
    inequations: [
      {
        id: r`$a^u < a^v$ : sens gardé si $a > 1$, inversé si $0 < a < 1$`,
        enonce: r`Complète $a^u < a^v \iff \ldots$ et, pour $u, v > 0$, $\log_a u < \log_a v \iff \ldots$, d'abord si $a > 1$, puis si $0 < a < 1$.`,
        corrige: r`Si $a > 1$ : $u < v$ dans les deux cas (sens gardé). Si $0 < a < 1$ : $u > v$ dans les deux cas (sens inversé).`,
      },
    ],
  },
  'integrales-primitives': {
    'integrale-definie': [
      {
        id: r`$\int_a^b f(x)\,dx = \lim\limits_{n \to +\infty} \big(f(a_1) + \ldots + f(a_n)\big) \cdot \Delta x$`,
        enonce: r`Comment définit-on l'intégrale définie $\int_a^b f(x)\,dx$ d'une fonction continue sur $[a\,;b]$ ? Que représente-t-elle si $f$ est positive ?`,
        corrige: r`C'est la limite, quand $n \to +\infty$, de la somme $f(a_1) \cdot \Delta x + \ldots + f(a_n) \cdot \Delta x$, avec $\Delta x = \dfrac{b-a}{n}$. Si $f \geq 0$, c'est l'aire sous la courbe entre $x = a$ et $x = b$.`,
      },
    ],
    approximation: [
      {
        id: r`$\dfrac{1}{2}\big(f(x_i) + f(x_{i+1})\big) \cdot \Delta x$`,
        enonce: r`Dans la méthode des trapèzes, quelle quantité additionne-t-on pour chaque sous-intervalle $[x_i\,;x_{i+1}]$ ?`,
        corrige: r`L'aire du trapèze : $\dfrac{1}{2}\big(f(x_i) + f(x_{i+1})\big) \cdot \Delta x$.`,
      },
    ],
    proprietes: [
      {
        id: r`$\int_a^b f(x)\,dx = \int_a^c f(x)\,dx + \int_c^b f(x)\,dx$`,
        enonce: r`Énonce la relation de Chasles pour les intégrales, puis complète : $\int_a^a f(x)\,dx = \ldots$ et $\int_b^a f(x)\,dx = \ldots$`,
        corrige: r`$\int_a^b f(x)\,dx = \int_a^c f(x)\,dx + \int_c^b f(x)\,dx$ ; $\int_a^a f(x)\,dx = 0$ ; $\int_b^a f(x)\,dx = -\int_a^b f(x)\,dx$.`,
      },
    ],
    primitive: [
      {
        id: r`$\int f(x)\,dx = F(x) + k$`,
        enonce: r`Qu'est-ce qu'une primitive $F$ d'une fonction $f$ ? Comment s'écrit l'intégrale indéfinie de $f$ ?`,
        corrige: r`$F' = f$. L'intégrale indéfinie est l'ensemble des primitives : $\int f(x)\,dx = F(x) + k$, avec $k$ réel.`,
      },
    ],
    'theoreme-fondamental': [
      {
        id: r`$\int_a^b f(x)\,dx = [F(x)]_a^b = F(b) - F(a)$`,
        enonce: r`Si $f$ est continue sur $[a\,;b]$, que vaut la dérivée de $A(x) = \int_a^x f(t)\,dt$ ? Comment calcule-t-on $\int_a^b f(x)\,dx$ avec une primitive $F$ de $f$ ?`,
        corrige: r`$A'(x) = f(x)$ (théorème d'existence) ; $\int_a^b f(x)\,dx = [F(x)]_a^b = F(b) - F(a)$.`,
      },
    ],
    'primitives-usuelles': [
      {
        id: r`$\int x^n\,dx = \dfrac{x^{n+1}}{n+1} + k$ ; $\int \dfrac{1}{x}\,dx = \ln|x| + k$`,
        enonce: r`Donne les primitives de $x^n$ (pour $n \neq -1$), de $\dfrac{1}{x}$, de $e^x$, de $\sin x$ et de $\cos x$.`,
        corrige: r`$\dfrac{x^{n+1}}{n+1} + k$ ; $\ln|x| + k$ ; $e^x + k$ ; $-\cos x + k$ ; $\sin x + k$.`,
      },
      {
        id: r`$\int f\big(g(x)\big) \cdot g'(x)\,dx = F\big(g(x)\big) + k$`,
        enonce: r`Si $F$ est une primitive de $f$, que vaut $\int f\big(g(x)\big) \cdot g'(x)\,dx$ ? Donne les primitives de $u' u^n$ ($n \neq -1$) et de $\dfrac{u'}{u}$.`,
        corrige: r`$F\big(g(x)\big) + k$ ; $\dfrac{u^{n+1}}{n+1} + k$ ; $\ln|u| + k$.`,
      },
    ],
    methodes: [
      {
        id: r`$\int f(x) \cdot g'(x)\,dx = f(x) \cdot g(x) - \int f'(x) \cdot g(x)\,dx$`,
        enonce: r`Écris la formule de l'intégration par parties.`,
        corrige: r`$\int f(x) \cdot g'(x)\,dx = f(x) \cdot g(x) - \int f'(x) \cdot g(x)\,dx$.`,
      },
    ],
    'changement-bornes': [
      {
        id: r`$t = g(x)$ : bornes $g(a)$ et $g(b)$`,
        enonce: r`On calcule $\int_a^b f\big(g(x)\big) \cdot g'(x)\,dx$ en posant $t = g(x)$ et en adaptant les bornes. Quelles sont les nouvelles bornes, et quelle intégrale obtient-on ?`,
        corrige: r`Les bornes deviennent $g(a)$ et $g(b)$ : $\int_a^b f\big(g(x)\big) \cdot g'(x)\,dx = \int_{g(a)}^{g(b)} f(t)\,dt$.`,
      },
    ],
    'aire-courbe': [
      {
        id: r`$\mathcal{A} = \int_a^b f(x)\,dx$ si $f \geq 0$ ; $\mathcal{A} = -\int_a^b f(x)\,dx$ si $f \leq 0$`,
        enonce: r`Comment calcule-t-on l'aire de la surface limitée par la courbe de $f$, l'axe $Ox$ et les droites $x = a$ et $x = b$, si $f \geq 0$ puis si $f \leq 0$ sur $[a\,;b]$ ?`,
        corrige: r`Si $f \geq 0$ : $\mathcal{A} = \int_a^b f(x)\,dx$. Si $f \leq 0$ : $\mathcal{A} = -\int_a^b f(x)\,dx$. Si $f$ change de signe, on découpe aux racines.`,
      },
    ],
    'aire-deux-courbes': [
      {
        id: r`$\mathcal{A} = \int_a^b \big(f(x) - g(x)\big)\,dx$`,
        enonce: r`Si $f(x) \geq g(x)$ sur $[a\,;b]$, comment calcule-t-on l'aire de la surface comprise entre les deux courbes et les droites $x = a$ et $x = b$ ?`,
        corrige: r`$\mathcal{A} = \int_a^b \big(f(x) - g(x)\big)\,dx$.`,
      },
    ],
    volumes: [
      {
        id: r`$V = \pi \int_a^b \big(f(x)\big)^2\,dx$`,
        enonce: r`Donne le volume du solide engendré par la rotation autour de l'axe $Ox$ de la surface limitée par $y = f(x)$, l'axe $Ox$ et les droites $x = a$ et $x = b$.`,
        corrige: r`$V = \pi \int_a^b \big(f(x)\big)^2\,dx$.`,
      },
    ],
    applications: [
      {
        id: r`valeur moyenne $= \dfrac{1}{b-a}\int_a^b f(x)\,dx$`,
        enonce: r`Donne la formule de la valeur moyenne d'une fonction $f$ sur l'intervalle $[a\,;b]$.`,
        corrige: r`$\dfrac{1}{b-a}\int_a^b f(x)\,dx$.`,
      },
    ],
  },
  'calcul-vectoriel-espace': {
    repere: [
      {
        id: r`$P(x_P\,;y_P\,;z_P)$`,
        enonce: r`Comment lit-on les coordonnées d'un point $P$ dans un repère orthonormé de l'espace ? Dans quel ordre les écrit-on ?`,
        corrige: r`On projette $P$ sur le plan $xOy$ parallèlement à $Oz$ (point $P'$), puis $P'$ sur $Ox$ et sur $Oy$ ; la cote se lit sur $Oz$. On écrit $P(x_P\,;y_P\,;z_P)$ : abscisse, ordonnée, cote.`,
      },
    ],
    'distance-origine': [
      {
        id: r`$|OA| = \sqrt{x_A^2 + y_A^2 + z_A^2}$`,
        enonce: r`Donne la distance du point $A(x_A\,;y_A\,;z_A)$ à l'origine d'un repère orthonormé de l'espace.`,
        corrige: r`$|OA| = \sqrt{x_A^2 + y_A^2 + z_A^2}$.`,
      },
    ],
    vecteurs: [
      {
        id: r`$\vec{AB} = \vec{CD} \iff ABDC$ parallélogramme`,
        enonce: r`Quand deux vecteurs $\vec{AB}$ et $\vec{CD}$ de l'espace sont-ils égaux ?`,
        corrige: r`Quand ils ont la même direction, le même sens et la même longueur ; autrement dit quand $ABDC$ est un parallélogramme.`,
      },
    ],
    'colineaires-coplanaires': [
      {
        id: r`$\vec{v} = k \cdot \vec{u}$ ; $\vec{w} = r\vec{u} + s\vec{v}$`,
        enonce: r`Quand deux vecteurs non nuls sont-ils colinéaires ? Si $\vec{u}$ et $\vec{v}$ ne sont pas colinéaires, quand $\vec{u}$, $\vec{v}$ et $\vec{w}$ sont-ils coplanaires ?`,
        corrige: r`Colinéaires : il existe un réel $k \neq 0$ tel que $\vec{v} = k \cdot \vec{u}$. Coplanaires : il existe deux réels $r$ et $s$ tels que $\vec{w} = r\vec{u} + s\vec{v}$.`,
      },
    ],
    composantes: [
      {
        id: r`$\vec{u} + \vec{v}$ et $k\vec{u}$ en composantes`,
        enonce: r`Soit $\vec{u}\begin{pmatrix} x_u \\ y_u \\ z_u \end{pmatrix}$ et $\vec{v}\begin{pmatrix} x_v \\ y_v \\ z_v \end{pmatrix}$. Donne les composantes de $\vec{u} + \vec{v}$ et de $k\vec{u}$.`,
        corrige: r`$\vec{u} + \vec{v}\begin{pmatrix} x_u+x_v \\ y_u+y_v \\ z_u+z_v \end{pmatrix}$ et $k\vec{u}\begin{pmatrix} k x_u \\ k y_u \\ k z_u \end{pmatrix}$.`,
      },
    ],
    'composantes-ab-milieu': [
      {
        id: r`$\vec{AB}\begin{pmatrix} x_B-x_A \\ y_B-y_A \\ z_B-z_A \end{pmatrix}$`,
        enonce: r`Donne les composantes du vecteur $\vec{AB}$, avec $A(x_A\,;y_A\,;z_A)$ et $B(x_B\,;y_B\,;z_B)$.`,
        corrige: r`$\vec{AB}\begin{pmatrix} x_B-x_A \\ y_B-y_A \\ z_B-z_A \end{pmatrix}$ : « arrivée moins départ ».`,
      },
      {
        id: r`milieu $\left(\dfrac{x_A+x_B}{2}\,;\dfrac{y_A+y_B}{2}\,;\dfrac{z_A+z_B}{2}\right)$`,
        enonce: r`Donne les coordonnées du milieu $M$ du segment $[AB]$, avec $A(x_A\,;y_A\,;z_A)$ et $B(x_B\,;y_B\,;z_B)$.`,
        corrige: r`$M\left(\dfrac{x_A+x_B}{2}\,;\dfrac{y_A+y_B}{2}\,;\dfrac{z_A+z_B}{2}\right)$.`,
      },
    ],
    'distance-norme': [
      {
        id: r`$|AB| = \sqrt{(x_B-x_A)^2 + (y_B-y_A)^2 + (z_B-z_A)^2}$`,
        enonce: r`Donne la distance entre les points $A(x_A\,;y_A\,;z_A)$ et $B(x_B\,;y_B\,;z_B)$ d'un repère orthonormé, puis la norme du vecteur $\vec{u}\begin{pmatrix} x_u \\ y_u \\ z_u \end{pmatrix}$.`,
        corrige: r`$|AB| = \|\vec{AB}\| = \sqrt{(x_B-x_A)^2 + (y_B-y_A)^2 + (z_B-z_A)^2}$ et $\|\vec{u}\| = \sqrt{x_u^2 + y_u^2 + z_u^2}$.`,
      },
    ],
    orthogonaux: [
      {
        id: r`$\vec{u} \perp \vec{v} \iff x_u x_v + y_u y_v + z_u z_v = 0$`,
        enonce: r`Dans un repère orthonormé de l'espace, quelle condition sur les composantes de $\vec{u}$ et $\vec{v}$ dit qu'ils sont orthogonaux ?`,
        corrige: r`$x_u x_v + y_u y_v + z_u z_v = 0$.`,
      },
    ],
  },
  'analytique-espace': {
    'equations-droite': [
      {
        id: r`$x = x_A + r\,x_u$, $y = y_A + r\,y_u$, $z = z_A + r\,z_u$`,
        enonce: r`Donne des équations paramétriques de la droite $d$ qui passe par $A(x_A\,;y_A\,;z_A)$ et de vecteur directeur $\vec{u}\begin{pmatrix} x_u \\ y_u \\ z_u \end{pmatrix}$, puis ses équations cartésiennes canoniques quand $x_u$, $y_u$, $z_u$ sont non nuls.`,
        corrige: r`$d \equiv \begin{cases} x = x_A + r\,x_u \\ y = y_A + r\,y_u \\ z = z_A + r\,z_u \end{cases}$ et $d \equiv \dfrac{x - x_A}{x_u} = \dfrac{y - y_A}{y_u} = \dfrac{z - z_A}{z_u}$.`,
      },
    ],
    'equations-plan': [
      {
        id: r`$\vec{AP} = r\,\vec{AB} + s\,\vec{AC}$`,
        enonce: r`Donne l'équation vectorielle du plan qui passe par trois points non alignés $A$, $B$ et $C$. Quelle est la forme d'une équation cartésienne d'un plan ?`,
        corrige: r`$\vec{AP} = r\,\vec{AB} + s\,\vec{AC}$, avec $r$ et $s$ réels ; une équation cartésienne s'écrit $ax + by + cz + d = 0$, avec $a$, $b$, $c$ pas tous nuls.`,
      },
    ],
    'vecteur-normal': [
      {
        id: r`$a(x - x_A) + b(y - y_A) + c(z - z_A) = 0$`,
        enonce: r`Dans un repère orthonormé, donne une équation du plan qui passe par $A(x_A\,;y_A\,;z_A)$ et de vecteur normal $\vec{n}\begin{pmatrix} a \\ b \\ c \end{pmatrix}$.`,
        corrige: r`$a(x - x_A) + b(y - y_A) + c(z - z_A) = 0$.`,
      },
    ],
    'parallelisme-orthogonalite': [
      {
        id: r`plans parallèles ⁄ perpendiculaires`,
        enonce: r`À quelles conditions les plans $ax + by + cz = d$ et $a'x + b'y + c'z = d'$ sont-ils parallèles ? confondus ? perpendiculaires ?`,
        corrige: r`Parallèles si $(a\,;b\,;c) = k\,(a'\,;b'\,;c')$ ; confondus si, en plus, $d = k\,d'$ ; perpendiculaires si $aa' + bb' + cc' = 0$.`,
      },
    ],
    'methode-gauss': [
      {
        id: r`transformations élémentaires`,
        enonce: r`Quelles transformations élémentaires peut-on appliquer aux lignes de la matrice d'un système dans la méthode de Gauss ?`,
        corrige: r`Permuter deux lignes ; multiplier une ligne par un réel non nul ; remplacer une ligne par la somme d'un multiple non nul de cette ligne et d'un multiple d'une autre ligne, par exemple $L_2 \leftarrow L_2 - 2L_1$.`,
      },
    ],
  },
  probabilite: {
    'experience-aleatoire': [
      {
        id: r`$\overline{A}$ : événement contraire`,
        enonce: r`Qu'appelle-t-on catégorie d'épreuves $\Omega$ d'une expérience aléatoire ? Quand deux événements $A$ et $\overline{A}$ sont-ils contraires ?`,
        corrige: r`$\Omega$ est l'ensemble de tous les résultats possibles. $A$ et $\overline{A}$ sont contraires quand ils se partagent tous les résultats de $\Omega$, sans en avoir aucun en commun.`,
      },
    ],
    'operations-evenements': [
      {
        id: r`$A \cup B$ et $A \cap B$`,
        enonce: r`Que désignent les événements $A \cup B$ et $A \cap B$ ? Quand $A$ et $B$ sont-ils incompatibles ?`,
        corrige: r`$A \cup B$ (« $A$ ou $B$ ») est réalisé quand $A$, $B$ ou les deux se réalisent ; $A \cap B$ (« $A$ et $B$ ») quand les deux se réalisent en même temps. Incompatibles : $A \cap B = \emptyset$.`,
      },
    ],
    proprietes: [
      {
        id: r`$P(A \cup B) = P(A) + P(B) - P(A \cap B)$`,
        enonce: r`Donne $P(A \cup B)$ pour deux événements $A$ et $B$ de n'importe quel type, puis quand ils sont incompatibles.`,
        corrige: r`$P(A \cup B) = P(A) + P(B) - P(A \cap B)$ ; s'ils sont incompatibles, $P(A \cup B) = P(A) + P(B)$.`,
      },
      {
        id: r`$P(\overline{A}) = 1 - P(A)$ ; $P(A \cap B) = P(A) \times P(B)$`,
        enonce: r`Donne la probabilité du contraire de $A$, puis $P(A \cap B)$ quand $A$ et $B$ sont indépendants.`,
        corrige: r`$P(\overline{A}) = 1 - P(A)$ et, si $A$ et $B$ sont indépendants, $P(A \cap B) = P(A) \times P(B)$.`,
      },
    ],
    equiprobabilite: [
      {
        id: r`$P(A) = \dfrac{\text{cas favorables}}{\text{cas possibles}}$`,
        enonce: r`Les résultats d'une expérience aléatoire sont équiprobables. Comment calcule-t-on la probabilité d'un événement $A$ ?`,
        corrige: r`$P(A) = \dfrac{\text{nombre de cas favorables}}{\text{nombre de cas possibles}}$, seulement si les résultats sont équiprobables.`,
      },
    ],
    'arbre-pondere': [
      {
        id: r`arbre pondéré : produit sur un chemin, somme des chemins`,
        enonce: r`Sur un arbre pondéré, comment obtient-on la probabilité d'un événement élémentaire ? Et celle d'un événement formé de plusieurs chemins ?`,
        corrige: r`Élémentaire : on multiplie les probabilités rencontrées sur son chemin. Plusieurs chemins : on additionne les probabilités de ces chemins.`,
      },
    ],
    'probabilite-conditionnelle': [
      {
        id: r`$P(B|A) = \dfrac{P(A \cap B)}{P(A)}$`,
        enonce: r`Donne la formule de la probabilité conditionnelle de $B$ sachant $A$. Quand $E$ et $F$ sont-ils indépendants ?`,
        corrige: r`Si $P(A) \neq 0$ : $P(B|A) = \dfrac{P(A \cap B)}{P(A)}$, notée aussi $P(B \text{ si } A)$. $E$ et $F$ sont indépendants quand $P(E|F) = P(E)$ et $P(F|E) = P(F)$.`,
      },
    ],
  },
  combinatoire: {
    groupements: [
      {
        id: r`petites cases`,
        enonce: r`Explique le procédé des petites cases pour dénombrer des groupements. Par quelle case commence-t-on ?`,
        corrige: r`Une case par élément choisi ; dans chaque case, le nombre de choix ; on multiplie (principe multiplicatif). On commence par la case qui a une contrainte.`,
      },
    ],
    arrangements: [
      {
        id: r`$A_n^p = n(n-1)\cdots(n-p+1)$ ; $B_n^p = n^p$`,
        enonce: r`Donne le nombre d'arrangements simples de $n$ éléments pris $p$ à $p$, puis le nombre d'arrangements avec répétitions.`,
        corrige: r`$A_n^p = n(n-1)(n-2)\cdots(n-p+1)$ et $B_n^p = n^p$.`,
      },
    ],
    permutations: [
      {
        id: r`$P_n = n!$ ; $A_n^p = \dfrac{n!}{(n-p)!}$`,
        enonce: r`Donne le nombre de permutations simples de $n$ éléments, puis $A_n^p$ à l'aide de factorielles. Que vaut $0!$ ?`,
        corrige: r`$P_n = n! = n \cdot (n-1) \cdots 2 \cdot 1$ ; $A_n^p = \dfrac{n!}{(n-p)!}$ ; $0! = 1$.`,
      },
    ],
    'permutations-repetitions': [
      {
        id: r`$Q_n^{n_1,\ldots,n_p} = \dfrac{n!}{n_1!\,n_2!\cdots n_p!}$`,
        enonce: r`Donne le nombre de permutations avec répétitions de $n$ éléments, dont $n_1$ identiques, $n_2$ identiques, …, $n_p$ identiques.`,
        corrige: r`$Q_n^{n_1,n_2,\ldots,n_p} = \dfrac{n!}{n_1!\,n_2!\cdots n_p!}$, avec $n = n_1 + n_2 + \cdots + n_p$.`,
      },
    ],
    combinaisons: [
      {
        id: r`$C_n^p = \dfrac{A_n^p}{P_p} = \dfrac{n!}{p!\,(n-p)!}$`,
        enonce: r`Donne le nombre de combinaisons simples de $n$ éléments pris $p$ à $p$, de deux façons.`,
        corrige: r`$C_n^p = \dfrac{A_n^p}{P_p} = \dfrac{n!}{p!\,(n-p)!}$, avec $p \leq n$.`,
      },
    ],
    probabilites: [
      {
        id: r`$P(A) = \dfrac{\text{cas favorables}}{\text{cas possibles}}$`,
        enonce: r`Quand les issues ont toutes la même chance, comment calcule-t-on la probabilité d'un événement $A$ ? Et celle de « au moins un » ?`,
        corrige: r`$P(A) = \dfrac{\text{nombre de cas favorables}}{\text{nombre de cas possibles}}$, comptés avec le même groupement ; $P(\text{au moins un}) = 1 - P(\text{aucun})$.`,
      },
    ],
    'triangle-pascal': [
      {
        id: r`$C_n^p = C_{n-1}^{p-1} + C_{n-1}^p$`,
        enonce: r`Écris la relation de Pascal et la propriété de symétrie des nombres $C_n^p$.`,
        corrige: r`$C_n^p = C_{n-1}^{p-1} + C_{n-1}^p$ (pour $1 \leq p \leq n-1$) et $C_n^p = C_n^{n-p}$ ; de plus $C_n^0 = C_n^n = 1$.`,
      },
    ],
  },
  'lois-probabilite': {
    'variable-discrete': [
      {
        id: r`$F(x) = P(X \leq x)$`,
        enonce: r`Quelle propriété vérifient les probabilités d'une loi de probabilité discrète ? Comment définit-on sa fonction de répartition ?`,
        corrige: r`$p_1 + p_2 + \cdots + p_n = 1$, avec $p_i = P(X = x_i)$ ; $F(x) = P(X \leq x)$ pour tout réel $x$.`,
      },
    ],
    'esperance-variance': [
      {
        id: r`$E(X) = \sum p_i\,x_i$ ; $V(X) = E(X^2) - [E(X)]^2$`,
        enonce: r`Donne l'espérance, la variance (deux formules) et l'écart-type d'une variable aléatoire discrète.`,
        corrige: r`$E(X) = p_1x_1 + \cdots + p_nx_n$ ; $V(X) = \displaystyle\sum p_i\,[x_i - E(X)]^2 = E(X^2) - [E(X)]^2$ ; $\sigma(X) = \sqrt{V(X)}$.`,
      },
    ],
    'loi-uniforme-discrete': [
      {
        id: r`$E(X) = \dfrac{n+1}{2}$ ; $V(X) = \dfrac{n^2-1}{12}$`,
        enonce: r`$X$ suit la loi uniforme sur $\{1\,;2\,;\ldots\,;n\}$. Donne $P(X = k)$, $E(X)$ et $V(X)$.`,
        corrige: r`$P(X = k) = \dfrac{1}{n}$ ; $E(X) = \dfrac{n+1}{2}$ ; $V(X) = \dfrac{n^2-1}{12}$.`,
      },
    ],
    'loi-binomiale': [
      {
        id: r`$P(X = k) = C_n^k\,p^k(1-p)^{n-k}$`,
        enonce: r`$X$ suit la loi binomiale $\mathcal{B}(n\,;p)$. Donne $P(X = k)$, $E(X)$, $V(X)$ et $\sigma(X)$.`,
        corrige: r`$P(X = k) = C_n^k\,p^k(1-p)^{n-k}$ ; $E(X) = np$ ; $V(X) = np(1-p)$ ; $\sigma(X) = \sqrt{np(1-p)}$.`,
      },
    ],
    'variable-continue': [
      {
        id: r`$P(a \leq X \leq b) = \int_a^b f(t)\,dt$`,
        enonce: r`Quelles conditions vérifie une densité de probabilité $f$ sur $[u\,;v]$ ? Comment calcule-t-on $P(a \leq X \leq b)$ et $E(X)$ ?`,
        corrige: r`$f$ est continue et positive, et $\displaystyle\int_u^v f(t)\,dt = 1$ ; $P(a \leq X \leq b) = \displaystyle\int_a^b f(t)\,dt = F(b) - F(a)$ ; $E(X) = \displaystyle\int_u^v t\,f(t)\,dt$.`,
      },
    ],
    'loi-uniforme-continue': [
      {
        id: r`$E(X) = \dfrac{a+b}{2}$ ; $V(X) = \dfrac{(b-a)^2}{12}$`,
        enonce: r`$X$ suit la loi uniforme sur $[a\,;b]$. Donne sa densité, $E(X)$, $V(X)$ et $\sigma(X)$.`,
        corrige: r`$f(x) = \dfrac{1}{b-a}$ sur $[a\,;b]$ et 0 ailleurs ; $E(X) = \dfrac{a+b}{2}$ ; $V(X) = \dfrac{(b-a)^2}{12}$ ; $\sigma(X) = \dfrac{b-a}{2\sqrt{3}}$.`,
      },
    ],
    'loi-normale': [
      {
        id: r`$68{,}3\,\%$ ; $95{,}4\,\%$ ; $99{,}7\,\%$`,
        enonce: r`Pour une loi normale $\mathcal{N}(\mu\,;\sigma)$, quelle part des valeurs se trouve dans $[\mu - \sigma\,;\mu + \sigma]$, $[\mu - 2\sigma\,;\mu + 2\sigma]$ et $[\mu - 3\sigma\,;\mu + 3\sigma]$ ?`,
        corrige: r`Environ $68{,}3\,\%$, $95{,}4\,\%$ et $99{,}7\,\%$.`,
      },
    ],
    'calculer-loi-normale': [
      {
        id: r`$T = \dfrac{X - \mu}{\sigma}$ ; $\Phi(-t) = 1 - \Phi(t)$`,
        enonce: r`$X$ suit la loi $\mathcal{N}(\mu\,;\sigma)$. Par quelle variable se ramène-t-on à la loi $\mathcal{N}(0\,;1)$ ? Comment calcule-t-on $P(X \leq a)$, $P(X > a)$ et $\Phi(-t)$ ?`,
        corrige: r`$T = \dfrac{X - \mu}{\sigma}$ suit $\mathcal{N}(0\,;1)$ ; $P(X \leq a) = \Phi\!\left(\dfrac{a - \mu}{\sigma}\right)$ ; $P(X > a) = 1 - P(X \leq a)$ ; $\Phi(-t) = 1 - \Phi(t)$.`,
      },
    ],
    'approximation-normale': [
      {
        id: r`$\mathcal{B}(n\,;p) \approx \mathcal{N}\big(np\,;\sqrt{np(1-p)}\big)$`,
        enonce: r`À quelles conditions (celles du cours) approche-t-on la loi $\mathcal{B}(n\,;p)$ par une loi normale ? Avec quels paramètres ?`,
        corrige: r`Si $n > 30$ et $0{,}3 < p < 0{,}7$ : $\mu = np$ et $\sigma = \sqrt{np(1-p)}$.`,
      },
    ],
    'loi-poisson': [
      {
        id: r`$P(X = k) = \dfrac{\lambda^k}{k!}\,e^{-\lambda}$`,
        enonce: r`$X$ suit la loi de Poisson de paramètre $\lambda$. Donne $P(X = k)$, $E(X)$ et $V(X)$.`,
        corrige: r`$P(X = k) = \dfrac{\lambda^k}{k!}\,e^{-\lambda}$ pour tout entier $k \geq 0$ ; $E(X) = V(X) = \lambda$.`,
      },
    ],
  },
}
