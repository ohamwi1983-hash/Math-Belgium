import type { BanqueFormules } from './types'

const r = String.raw

/**
 * Questions « Formule » de 6e (4h) — voir `types.ts`. Un seul chapitre pour l'instant, « Fonctions exponentielles et
 * logarithmes » (14/12/2026) : une entrée par point où une formule est enseignée (`id` de section du chapitre), dans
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
}
