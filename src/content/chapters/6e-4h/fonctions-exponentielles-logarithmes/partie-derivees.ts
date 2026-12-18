import type { ChapterSection } from '../../../types'

/**
 * 6e (4h) — Fonctions exponentielles et logarithmes, partie « Dérivées, limites et échelles » (points 12 à 15).
 * Manuel 4h, synthèses 11 à 13 (dérivées 1.15 et 1.16, règle de l'Hospital 1.17, repère semi-logarithmique),
 * explorations 6 et 7, exercices 12 à 14, 25 à 29, 43 à 48, puis « Pour aller plus loin » 49 et 50 (inéquations,
 * exercices résolus repris avec d'autres nombres).
 * Démonstrations gardées = celles du manuel : dérivée de aˣ (par aˣ = e^(x·ln a)) et dérivée de logₐ x (par le
 * changement de base) ; (eˣ)′ = eˣ et (ln x)′ = 1/x sont admises, comme dans le manuel. Écart au manuel corrigé :
 * l'exercice 46 compare une magnitude 5 à la bombe d'Hiroshima ; avec sa formule (log E = 4,8 + 1,5 M), cette bombe
 * (≈ 6·10¹³ J) correspond à une magnitude d'environ 6 — c'est ce qui est écrit ici. Eau pure : 10⁻⁷ mol/L (pH 7),
 * pas la valeur 10⁻⁸ du tableau de l'exercice 19.
 * Allégé depuis `6e-6h/fonctions-exponentielles` et `6e-6h/fonctions-logarithmes` : ni limite fondamentale démontrée,
 * ni dominance démontrée, ni dérivation logarithmique, ni étude complète, ni démonstrations des inéquations.
 * Cartes : 64gen7, 64gen10, 64gen9, 64gen12, 64gen13, 64gen6. Nombres recalculés : `scratchpad/6e4h/cours/calculs.py`.
 */

const R = String.raw

export const sectionsDerivees: ChapterSection[] = [
  {
    id: 'derivees',
    number: 12,
    title: 'Dérivées des exponentielles et des logarithmes',
    kicker: '(eˣ)′ = eˣ, (aˣ)′ = aˣ·ln a, (ln x)′ = 1/x, (logₐ x)′ = 1/(x·ln a)',
    titreCourt: 'Dérivées',
    partie: 'Dérivées, limites et échelles',
    essentiel: [
      R`$(e^x)' = e^x$ et $\left(e^{f(x)}\right)' = f'(x) \cdot e^{f(x)}$. Pour une base $a$ : $(a^x)' = a^x \cdot \ln a$ et $\left(a^{f(x)}\right)' = f'(x) \cdot a^{f(x)} \cdot \ln a$.`,
      R`$(\ln x)' = \dfrac{1}{x}$ et $\big(\ln f(x)\big)' = \dfrac{f'(x)}{f(x)}$. Pour une base $a$ : $(\log_a x)' = \dfrac{1}{x \cdot \ln a}$.`,
    ],
    enTroisPhrases: [
      R`La fonction $e^x$ est égale à sa dérivée.`,
      R`Pour une autre base $a$, on multiplie par $\ln a$ : $(a^x)' = a^x \cdot \ln a$.`,
      R`La dérivée de $\ln x$ est $\dfrac{1}{x}$ ; avec la règle de la chaîne, celle de $\ln f(x)$ est $\dfrac{f'(x)}{f(x)}$.`,
    ],
    cartes: [
      { question: R`Dérive $e^{3x^2+1}$.`, reponse: R`$6x \cdot e^{3x^2+1}$.` },
      { question: R`Dérive $2^x$.`, reponse: R`$2^x \cdot \ln 2$ (et non $2^x$, ni $x \cdot 2^{x-1}$).` },
      { question: R`Dérive $\ln(x^2 + 3)$.`, reponse: R`$\dfrac{2x}{x^2 + 3}$.` },
      { question: R`Quelle est la tangente à la courbe de $e^x$ au point $(0\,;1)$ ?`, reponse: R`$y = x + 1$ : sa pente vaut $e^0 = 1$.` },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`Un logiciel trace une exponentielle et sa dérivée. On remarque que la dérivée de $a^x$ ressemble à $a^x$ elle-même, multipliée par un nombre : $(a^x)' = k \cdot a^x$. Pour $a = 2$, $k \approx 0{,}69$ ; pour $a = 3$, $k \approx 1{,}10$. Une base entre 2 et 3 donne $k = 1$ : c'est $e$. On admet que $e^x$ est **égale à sa dérivée**.`,
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: (x) => Math.exp(x), tone: 'accent', xMax: 1.9 },
            { fn: (x) => x + 1, tone: 'good' },
            { fn: (x) => Math.pow(2, x), tone: 'faint', xMax: 2.5 },
            { fn: (x) => 1 + Math.log(2) * x, tone: 'faint' },
          ],
          xMin: -3,
          xMax: 2.6,
          xTicks: [-2, -1, 1, 2],
          yTicks: [1, 2, 3, 4, 5],
          fixedYRange: { min: -1.5, max: 6.5 },
          grid: true,
          textLabels: [
            { x: 1.9, y: 6.2, text: 'y = eˣ', tone: 'accent', anchor: 'end' },
            { x: 2.55, y: 3.1, text: 'y = x + 1', tone: 'good', anchor: 'end' },
            { x: 2.55, y: 5.0, text: 'y = 2ˣ', tone: 'faint', anchor: 'end' },
          ],
          points: [{ x: 0, y: 1, label: '(0 ; 1)', tone: 'accent', labelPos: 'left' }],
          xAxisLabel: 'x',
          yAxisLabel: 'y',
          caption: R`En $(0\,;1)$, la tangente à $e^x$ (en vert) a pour pente $e^0 = 1$ : c'est la droite $y = x + 1$. La tangente à $2^x$ (en gris) est moins pentue : sa pente vaut $\ln 2 \approx 0{,}69$.`,
        },
      },
      {
        kind: 'atelier',
        tag: 'tangente-exponentielle-widget',
        label: 'Manipule toi-même — trouve la base dont la tangente a une pente de 1',
        caption:
          'Fais varier a et observe la tangente en (0 ; 1) tourner. Coche « Tangente en x=0 » pour la voir, et « f′(x) » pour ' +
          'voir la dérivée tout entière. Règle a pour que f′(0) affiche exactement 1 : la valeur trouvée, c’est e.',
      },
      {
        kind: 'definition',
        label: 'Dérivées des fonctions exponentielles',
        items: [
          R`$(e^x)' = e^x$ et, avec la **règle de la chaîne** ([[5e-4h/derivees-applications#fonction-derivee]]), $\left(e^{f(x)}\right)' = f'(x) \cdot e^{f(x)}$.`,
          R`Pour une base $a \in \mathbb{R}_0^+ \setminus \{1\}$ : $(a^x)' = a^x \cdot \ln a$ et $\left(a^{f(x)}\right)' = f'(x) \cdot a^{f(x)} \cdot \ln a$.`,
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — dérivée de aˣ',
        blocks: [
          { kind: 'para', text: R`On veut montrer que $(a^x)' = a^x \cdot \ln a$, en partant de $(e^x)' = e^x$ (admis).` },
          { kind: 'para', text: R`**Étape 1.** Par la relation de réciprocité, $a = e^{\ln a}$. Donc $a^x = \left(e^{\ln a}\right)^x = e^{x \cdot \ln a}$, par la règle (4) des puissances.` },
          { kind: 'para', text: R`**Étape 2.** On dérive avec la règle de la chaîne. L'exposant $x \cdot \ln a$ a pour dérivée $\ln a$, car $\ln a$ est un nombre fixe : $\left(e^{x \cdot \ln a}\right)' = e^{x \cdot \ln a} \cdot \ln a$.` },
          { kind: 'para', text: R`**Étape 3.** On remplace $e^{x \cdot \ln a}$ par $a^x$ : $(a^x)' = a^x \cdot \ln a$. $\qquad \blacksquare$` },
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — dériver des exponentielles',
        blocks: [
          { kind: 'para', text: R`$\left(e^{3x^2+1}\right)' = (3x^2 + 1)' \cdot e^{3x^2+1}$ $= 6x \cdot e^{3x^2+1}$.` },
          { kind: 'para', text: R`$\left(5^{2x-1}\right)' = (2x - 1)' \cdot 5^{2x-1} \cdot \ln 5$ $= 2 \cdot 5^{2x-1} \cdot \ln 5$.` },
          { kind: 'para', text: R`$(x \cdot e^x)' = 1 \cdot e^x + x \cdot e^x = (1 + x)\,e^x$, par la règle du produit.` },
        ],
      },
      {
        kind: 'piege',
        text: R`$(2^x)'$ n'est **pas** $x \cdot 2^{x-1}$ : cette règle vaut pour $x^n$, où la variable est la base. Ce n'est pas non plus $2^x$ : il manque le facteur $\ln 2$. Seule la base $e$ donne une fonction égale à sa dérivée.`,
      },
      {
        kind: 'definition',
        label: 'Dérivées des fonctions logarithmes',
        items: [
          R`$(\ln x)' = \dfrac{1}{x}$ pour $x > 0$ (admis), et $\big(\ln f(x)\big)' = \dfrac{f'(x)}{f(x)}$ là où $f(x) > 0$.`,
          R`Pour une base $a \in \mathbb{R}_0^+ \setminus \{1\}$ : $(\log_a x)' = \dfrac{1}{x \cdot \ln a}$ et $\big(\log_a f(x)\big)' = \dfrac{f'(x)}{f(x) \cdot \ln a}$.`,
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — dérivée de logₐ x',
        blocks: [
          { kind: 'para', text: R`On veut montrer que $(\log_a x)' = \dfrac{1}{x \cdot \ln a}$, en partant de $(\ln x)' = \dfrac{1}{x}$ (admis).` },
          { kind: 'para', text: R`**Étape 1.** Par le changement de base (point [[#proprietes]]), $\log_a x = \dfrac{\ln x}{\ln a}$. C'est $\ln x$ multiplié par le nombre fixe $\dfrac{1}{\ln a}$.` },
          { kind: 'para', text: R`**Étape 2.** On dérive : un facteur fixe reste devant. $(\log_a x)' = \dfrac{1}{\ln a} \cdot (\ln x)'$ $= \dfrac{1}{\ln a} \cdot \dfrac{1}{x} = \dfrac{1}{x \cdot \ln a}$. $\qquad \blacksquare$` },
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — dériver des logarithmes',
        blocks: [
          { kind: 'para', text: R`$\big(\ln(x^2 + 3)\big)' = \dfrac{(x^2 + 3)'}{x^2 + 3} = \dfrac{2x}{x^2 + 3}$, pour tout réel $x$ (car $x^2 + 3 > 0$).` },
          { kind: 'para', text: R`$\big(\log(4x - 1)\big)' = \dfrac{4}{(4x - 1) \cdot \ln 10}$, pour $x > \dfrac{1}{4}$.` },
          { kind: 'para', text: R`$\left(\dfrac{\ln x}{x}\right)' = \dfrac{\frac{1}{x} \cdot x - \ln x \cdot 1}{x^2} = \dfrac{1 - \ln x}{x^2}$, pour $x > 0$, par la règle du quotient.` },
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — tangente et sens de variation',
        blocks: [
          { kind: 'para', text: R`**Tangente à** $\ln x$ **en** $(1\,;0)$. La pente vaut $\dfrac{1}{1} = 1$. La tangente est $y = 1 \cdot (x - 1) + 0$, soit $y = x - 1$.` },
          { kind: 'para', text: R`**Tangente à** $\ln x$ **en** $(e\,;1)$. La pente vaut $\dfrac{1}{e}$. La tangente est $y = \dfrac{1}{e}(x - e) + 1 = \dfrac{x}{e}$. Elle passe par l'origine du repère.` },
          { kind: 'para', text: R`**Sens de variation de** $f(x) = x\ln x - x$ **sur** $]0\,;+\infty[$. $f'(x) = 1 \cdot \ln x + x \cdot \dfrac{1}{x} - 1 = \ln x$. $f'$ est négative sur $]0\,;1[$ et positive sur $]1\,;+\infty[$. $f$ décroît puis croît : son minimum vaut $f(1) = -1$.` },
        ],
      },
      {
        kind: 'historique',
        titre: 'Deux savants flamands sous une hyperbole',
        text: R`**Grégoire de Saint-Vincent** (1584–1667), né à Bruges, enseigne les mathématiques à Anvers, Louvain et Gand. En 1647, il étudie l'aire sous la courbe $y = \dfrac{1}{x}$. Il remarque que l'aire entre 1 et 2 est la même qu'entre 2 et 4, ou entre 4 et 8. Multiplier les bornes par un même nombre ajoute toujours la même aire. En 1649, son élève **Alphonse Antoine de Sarasa**, né à Nieuport, fait le lien : cette aire change les produits en sommes, comme un logarithme ! On le comprend aujourd'hui grâce à $(\ln x)' = \dfrac{1}{x}$.`,
        image: {
          src: '/images/historique/saint-vincent.jpg',
          alt: 'Portrait gravé de Grégoire de Saint-Vincent, de profil, dans un médaillon ovale',
          caption: 'Grégoire de Saint-Vincent, gravure de Gerard de Groos (Rijksmuseum, Amsterdam, CC0). Domaine public.',
        },
      },
      {
        kind: 'entrainement',
        title: 'Domaine et dérivée de fonctions exponentielles',
        generatorId: '64gen7',
        description: [
          'Donne le domaine, puis dérive des fonctions avec eˣ ou aˣ, en utilisant la règle de la chaîne.',
        ],
        chantier: '6e-4h',
        whereLabel: '6e (4h) → « 1. Fonctions exponentielles et logarithmes »',
      },
      {
        kind: 'entrainement',
        title: 'Domaine et dérivée de fonctions logarithmes',
        generatorId: '64gen8',
        description: [
          'Donne le domaine, puis dérive des fonctions avec ln x ou logₐ x, en utilisant la règle de la chaîne.',
        ],
        chantier: '6e-4h',
        whereLabel: '6e (4h) → « 1. Fonctions exponentielles et logarithmes »',
      },
      {
        kind: 'entrainement',
        title: 'Graphique de la fonction dérivée',
        generatorId: '64gen10',
        description: [
          'Associe une fonction exponentielle ou logarithme au graphique de sa dérivée, en lisant le signe et les zéros de f′.',
        ],
        chantier: '6e-4h',
        whereLabel: '6e (4h) → « 1. Fonctions exponentielles et logarithmes »',
      },
    ],
  },
  {
    id: 'hospital',
    number: 13,
    title: 'La règle de l’Hospital et les croissances comparées',
    kicker: 'lever une forme 0/0 ou ∞/∞ en dérivant le haut et le bas',
    titreCourt: 'Règle de l’Hospital',
    partie: 'Dérivées, limites et échelles',
    essentiel: [
      R`**Règle de l'Hospital** : si $\dfrac{f(x)}{g(x)}$ donne une forme $\dfrac{0}{0}$ ou $\dfrac{\infty}{\infty}$, et si $\dfrac{f'(x)}{g'(x)}$ a une limite (finie ou infinie), alors $\lim \dfrac{f(x)}{g(x)} = \lim \dfrac{f'(x)}{g'(x)}$.`,
      R`On dérive le haut et le bas **séparément**, jamais le quotient. On vérifie d'abord la forme indéterminée.`,
      R`En $+\infty$, $e^x$ l'emporte sur toute puissance $x^n$, et toute puissance $x^n$ ($n > 0$) l'emporte sur $\ln x$.`,
    ],
    enTroisPhrases: [
      R`La règle de l'Hospital lève une forme $\dfrac{0}{0}$ ou $\dfrac{\infty}{\infty}$.`,
      R`On dérive le haut et le bas séparément, puis on recalcule la limite.`,
      R`On vérifie toujours la forme indéterminée avant d'appliquer la règle.`,
    ],
    cartes: [
      { question: R`$\lim\limits_{x \to 1} \dfrac{\ln x}{x - 1}$ ?`, reponse: R`Forme $\dfrac{0}{0}$ ; l'Hospital donne $\lim\limits_{x \to 1} \dfrac{1/x}{1} = 1$.` },
      { question: R`$\lim\limits_{x \to +\infty} \dfrac{e^x}{x^2}$ ?`, reponse: R`$+\infty$ : l'exponentielle l'emporte (l'Hospital deux fois).` },
      { question: R`$\lim\limits_{x \to 0^+} x\ln x$ ?`, reponse: R`$0$ : on écrit $\dfrac{\ln x}{1/x}$, forme $\dfrac{\infty}{\infty}$, puis l'Hospital.` },
      { question: R`Peut-on appliquer la règle à $\lim\limits_{x \to 0} \dfrac{e^x + 1}{x + 1}$ ?`, reponse: R`Non : ce n'est pas une forme indéterminée. La limite vaut $\dfrac{2}{1} = 2$.` },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`Certaines limites donnent une **forme indéterminée** : $\dfrac{0}{0}$ ou $\dfrac{\infty}{\infty}$. Le calcul direct ne permet pas de conclure. Tu as déjà levé de telles formes en factorisant ([[5e-4h/limites-asymptotes#operations-limites]]). Avec $e^x$ ou $\ln x$, factoriser ne suffit plus. Les dérivées viennent à l'aide.`,
      },
      {
        kind: 'intuition',
        label: 'Pourquoi le quotient des dérivées ?',
        text: R`Si $f(a) = g(a) = 0$, près de $a$ chaque courbe se confond presque avec sa tangente. Donc $f(x) \approx f'(a)(x - a)$ et $g(x) \approx g'(a)(x - a)$. Dans le quotient, le facteur $(x - a)$ se simplifie : $\dfrac{f(x)}{g(x)} \approx \dfrac{f'(a)}{g'(a)}$. Le quotient des valeurs ressemble au quotient des pentes.`,
      },
      {
        kind: 'definition',
        label: 'Règle de l’Hospital',
        items: [
          R`Prends deux fonctions $f$ et $g$ dérivables près de $a$ (sauf peut-être en $a$). On suppose :`,
          R`**(1)** $\lim\limits_{x \to a} f(x) = 0$ et $\lim\limits_{x \to a} g(x) = 0$, ou bien $\lim\limits_{x \to a} f(x) = \pm\infty$ et $\lim\limits_{x \to a} g(x) = \pm\infty$ ;`,
          R`**(2)** $g'(x) \neq 0$ près de $a$, sauf peut-être en $a$ ; **(3)** $\lim\limits_{x \to a} \dfrac{f'(x)}{g'(x)}$ existe, ou vaut $+\infty$ ou $-\infty$.`,
          R`Alors $\lim\limits_{x \to a} \dfrac{f(x)}{g(x)} = \lim\limits_{x \to a} \dfrac{f'(x)}{g'(x)}$. La règle vaut aussi à gauche, à droite, et en $\pm\infty$.`,
        ],
      },
      {
        kind: 'methode',
        label: 'Méthode — appliquer la règle',
        items: [
          R`Remplace $x$ par sa valeur : si tu n'obtiens pas $\dfrac{0}{0}$ ou $\dfrac{\infty}{\infty}$, la règle ne sert pas.`,
          R`Dérive le numérateur et le dénominateur **séparément** (ce n'est pas la règle du quotient). On note $\overset{H}{=}$ ce passage.`,
          R`Calcule la nouvelle limite. Si elle est encore indéterminée, recommence.`,
          R`Une forme $0 \cdot \infty$ s'écrit d'abord comme un quotient : $x\ln x = \dfrac{\ln x}{1/x}$.`,
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — une forme 0 ⁄ 0',
        blocks: [
          { kind: 'para', text: R`Calcule $\lim\limits_{x \to 2} \dfrac{x^3 - 3x - 2}{x^2 - 4}$.` },
          { kind: 'para', text: R`En $x = 2$ : $8 - 6 - 2 = 0$ et $4 - 4 = 0$. C'est une forme $\dfrac{0}{0}$.` },
          { kind: 'para', text: R`$\lim\limits_{x \to 2} \dfrac{x^3 - 3x - 2}{x^2 - 4}$ $\overset{H}{=} \lim\limits_{x \to 2} \dfrac{3x^2 - 3}{2x}$ $= \dfrac{12 - 3}{4} = \dfrac{9}{4}$.` },
          { kind: 'para', text: R`Autre exemple : $\lim\limits_{x \to 1} \dfrac{\ln x}{x - 1} \overset{H}{=} \lim\limits_{x \to 1} \dfrac{1/x}{1} = 1$.` },
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — une forme ∞ ⁄ ∞, deux fois',
        blocks: [
          { kind: 'para', text: R`Calcule $\lim\limits_{x \to +\infty} \dfrac{e^x}{x^2}$. C'est une forme $\dfrac{+\infty}{+\infty}$.` },
          { kind: 'para', text: R`$\lim\limits_{x \to +\infty} \dfrac{e^x}{x^2} \overset{H}{=} \lim\limits_{x \to +\infty} \dfrac{e^x}{2x}$ : encore $\dfrac{+\infty}{+\infty}$.` },
          { kind: 'para', text: R`On recommence : $\overset{H}{=} \lim\limits_{x \to +\infty} \dfrac{e^x}{2} = +\infty$. L'exponentielle l'emporte sur $x^2$.` },
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — une forme 0 · ∞ réécrite en quotient',
        blocks: [
          { kind: 'para', text: R`Calcule $\lim\limits_{x \to 0^+} x\ln x$. C'est une forme $0 \cdot (-\infty)$ : la règle ne s'applique pas encore.` },
          { kind: 'para', text: R`On écrit un quotient : $x\ln x = \dfrac{\ln x}{1/x}$, forme $\dfrac{-\infty}{+\infty}$.` },
          { kind: 'para', text: R`$\lim\limits_{x \to 0^+} \dfrac{\ln x}{1/x}$ $\overset{H}{=} \lim\limits_{x \to 0^+} \dfrac{1/x}{-1/x^2}$ $= \lim\limits_{x \to 0^+} (-x) = 0^-$.` },
        ],
      },
      {
        kind: 'piege',
        text: R`Vérifie **toujours** la forme avant de dériver. $\lim\limits_{x \to 0} \dfrac{e^x + 1}{x + 1} = \dfrac{2}{1} = 2$. Si on applique la règle quand même, on trouve $\dfrac{e^0}{1} = 1$ : c'est faux !`,
      },
      { kind: 'subheading', text: 'Croissances comparées' },
      {
        kind: 'definition',
        label: 'Qui l’emporte en +∞ ?',
        items: [
          R`Pour tout entier $n \geq 1$ : $\lim\limits_{x \to +\infty} \dfrac{e^x}{x^n} = +\infty$ et $\lim\limits_{x \to -\infty} x^n \cdot e^x = 0$. L'exponentielle l'emporte sur toute puissance.`,
          R`Pour tout $n > 0$ : $\lim\limits_{x \to +\infty} \dfrac{\ln x}{x^n} = 0$ et $\lim\limits_{x \to 0^+} x^n \ln x = 0$. Toute puissance l'emporte sur le logarithme.`,
          R`Chacune se calcule avec la règle de l'Hospital, comme dans les exemples ci-dessus.`,
        ],
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: (x) => Math.log(x), tone: 'good', xMin: 0.05 },
            { fn: (x) => Math.sqrt(Math.max(0, x)), tone: 'faint', xMin: 0 },
            { fn: (x) => x, tone: 'bad' },
            { fn: (x) => Math.exp(x), tone: 'accent', xMax: 2.2 },
          ],
          xMin: 0,
          xMax: 9,
          xTicks: [1, 2, 3, 4, 5, 6, 7, 8],
          yTicks: [1, 2, 3, 4, 5, 6, 7, 8],
          fixedYRange: { min: -1.5, max: 9 },
          grid: true,
          textLabels: [
            { x: 2.25, y: 8.6, text: 'eˣ', tone: 'accent', anchor: 'start' },
            { x: 8.3, y: 8.6, text: 'x', tone: 'bad', anchor: 'end' },
            { x: 8.9, y: 3.4, text: '√x', tone: 'faint', anchor: 'end' },
            { x: 8.9, y: 1.7, text: 'ln x', tone: 'good', anchor: 'end' },
          ],
          xAxisLabel: 'x',
          yAxisLabel: 'y',
          caption: R`Quatre fonctions qui tendent vers $+\infty$, mais pas à la même vitesse. $e^x$ (orange) file vers le haut ; $x$ (rouge) et $\sqrt{x}$ (gris) suivent. $\ln x$ (vert) monte très lentement.`,
        },
      },
      {
        kind: 'atelier',
        tag: 'rattrapage-exponentielle-widget',
        label: 'Manipule toi-même — le rattrapage : aˣ contre xⁿ',
        caption:
          'Choisis la base a et l’exposant n. Les points verts marquent les croisements. Le plus à droite est le dernier : ' +
          'à partir de lui, aˣ reste au-dessus de xⁿ. Même avec un grand n, l’exponentielle finit toujours par gagner.',
      },
      {
        kind: 'historique',
        titre: 'Une règle achetée à un professeur',
        text: R`En 1696, le marquis **Guillaume de l'Hospital** publie le premier manuel d'analyse : « Analyse des infiniment petits ». La règle de ce point y figure. Mais elle n'est pas de lui ! Quelques années plus tôt, il payait le jeune mathématicien suisse **Jean Bernoulli** pour qu'il lui envoie ses découvertes. Bernoulli avait accepté de ne pas les publier lui-même. Le marquis l'a d'ailleurs remercié dans sa préface. La règle a gardé le nom de l'Hospital, que l'on écrit aussi L'Hôpital.`,
      },
      {
        kind: 'entrainement',
        title: 'Limites et règle de l’Hospital',
        generatorId: '64gen9',
        description: [
          'Calcule des limites d’exponentielles et de logarithmes : reconnais la forme indéterminée, puis applique la règle de l’Hospital ou les croissances comparées.',
        ],
        chantier: '6e-4h',
        whereLabel: '6e (4h) → « 1. Fonctions exponentielles et logarithmes »',
      },
    ],
  },
  {
    id: 'echelles',
    number: 14,
    title: 'Repère semi-logarithmique et échelles logarithmiques',
    kicker: 'un nombre N placé à la distance log N : une exponentielle devient une droite',
    titreCourt: 'Échelles logarithmiques',
    partie: 'Dérivées, limites et échelles',
    essentiel: [
      R`Sur une **échelle logarithmique** de base 10, le nombre $N$ est placé à la distance $\log N$ de l'origine. L'origine porte 1, car $\log 1 = 0$. Multiplier par 10, c'est avancer d'une unité.`,
      R`Un **repère semi-logarithmique** a un axe ordinaire et un axe logarithmique. Une croissance exponentielle y devient une droite ; deux droites de même pente ont le même taux de croissance.`,
    ],
    enTroisPhrases: [
      R`Sur une échelle logarithmique, le nombre $N$ est placé à la distance $\log N$ de l'origine.`,
      R`Dans un repère semi-logarithmique, une croissance exponentielle devient une droite.`,
      R`Même pente veut dire même taux de croissance, quelle que soit la taille de départ.`,
    ],
    cartes: [
      { question: R`Sur une échelle logarithmique, à quelle distance de l'origine place-t-on 1 000 ?`, reponse: R`À 3 unités, car $\log 1\,000 = 3$.` },
      { question: R`Un point est à 3,2 unités de l'origine d'une échelle logarithmique. Quel nombre représente-t-il ?`, reponse: R`$10^{3{,}2} \approx 1\,585$.` },
      { question: R`Que devient $f(x) = b \cdot a^x$ dans un repère semi-logarithmique ?`, reponse: R`Une droite : $\log f(x) = \log b + x\log a$.` },
      { question: R`Le pH d'une solution baisse de 1. Que devient sa concentration en ions $\text{H}^+$ ?`, reponse: R`Elle est multipliée par 10.` },
    ],
    blocks: [
      {
        kind: 'intuition',
        label: 'Pourquoi tant de grandeurs passent par le logarithme',
        text: R`Un séisme peut libérer une énergie mille ou un million de fois plus grande qu'un autre. Une population passe de quelques milliers à des milliards. Sur un axe ordinaire, les petites valeurs sont écrasées contre l'origine. Le logarithme range ces nombres par **multiplications** : 1, 10, 100, 1 000 sont placés à distances égales. Tout tient alors sur une même feuille.`,
      },
      {
        kind: 'definition',
        label: 'Échelle logarithmique',
        items: [
          R`Sur une **échelle logarithmique** de base 10, le nombre $N > 0$ est placé à la distance $\log N$ de l'origine. L'origine porte le nombre 1, car $\log 1 = 0$.`,
          R`Deux graduations dont le **rapport** vaut 10 sont toujours à une unité l'une de l'autre. Sur une échelle ordinaire (**linéaire**), ce sont deux graduations dont la **différence** est fixe.`,
          R`Un **repère semi-logarithmique** a un axe linéaire (souvent $Ox$) et un axe logarithmique (souvent $Oy$). Si les deux axes sont logarithmiques, c'est un repère **log-log**.`,
        ],
      },
      {
        kind: 'featureTable',
        caption: 'Sur une échelle logarithmique, la position d’un nombre est son logarithme décimal.',
        headers: ['nombre N', '0,01', '0,1', '1', '2', '10', '30', '100', '1 000'],
        rows: [['position log N', '$-2$', '$-1$', '$0$', '$\\approx 0{,}30$', '$1$', '$\\approx 1{,}48$', '$2$', '$3$']],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — lire une échelle logarithmique',
        blocks: [
          { kind: 'para', text: R`Un point est placé à 3,2 unités au-dessus de l'origine d'une échelle logarithmique. Il représente $10^{3{,}2} \approx 1\,585$.` },
          { kind: 'para', text: R`Où placer 40 000 ? À la distance $\log 40\,000 \approx 4{,}602$ de l'origine : un peu après le milieu entre 10 000 (à 4 unités) et 100 000 (à 5 unités).` },
          { kind: 'para', text: R`Entre 1 et 10, les graduations 2, 3, 4… se resserrent vers 10. On retrouve le même dessin entre 10 et 100, puis entre 100 et 1 000.` },
        ],
      },
      { kind: 'subheading', text: 'Une exponentielle devient une droite' },
      {
        kind: 'para',
        text: R`Prends $f(x) = b \cdot a^x$. Par les règles du produit et de la puissance : $\log f(x) = \log b + x \cdot \log a$. En fonction de $x$, c'est une expression du premier degré : dans un repère semi-logarithmique, les points sont **alignés**. La pente vaut $\log a$ : elle ne dépend que du taux de croissance, pas de la valeur de départ $b$.`,
      },
      {
        kind: 'methode',
        label: 'Méthode — lire un repère semi-logarithmique',
        items: [
          R`Des points alignés dans un repère semi-logarithmique : la grandeur suit une croissance exponentielle.`,
          R`Deux droites **parallèles** : les deux grandeurs ont le même taux de croissance, même si leurs tailles sont très différentes.`,
          R`Une droite plus pentue : un taux de croissance plus grand.`,
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — deux entreprises, même taux de croissance',
        blocks: [
          { kind: 'para', text: R`Deux entreprises ont des chiffres d'affaires de 40 000 € et de 900 000 €. Chacun augmente de 12 % par an.` },
          { kind: 'para', text: R`Dans un repère ordinaire, la petite entreprise semble ne pas bouger : la grande écrase le dessin. Dans un repère semi-logarithmique, chaque année ajoute $\log 1{,}12 \approx 0{,}049$ à la position. Les deux droites sont **parallèles** : même pente, même taux.` },
          {
            kind: 'illustration',
            illustration: {
              kind: 'curvePlot',
              curves: [
                { fn: (x) => Math.log10(900000 * Math.pow(1.12, x)), tone: 'accent', xMin: 0, xMax: 10 },
                { fn: (x) => Math.log10(40000 * Math.pow(1.12, x)), tone: 'good', xMin: 0, xMax: 10 },
              ],
              xMin: 0,
              xMax: 10.5,
              xTicks: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
              yTicks: [4, 5, 6, 7],
              yTickLabels: { 4: '10⁴', 5: '10⁵', 6: '10⁶', 7: '10⁷' },
              fixedYRange: { min: 3.8, max: 7.2 },
              grid: true,
              points: [
                { x: 0, y: Math.log10(900000), label: '900 000', tone: 'accent', labelPos: 'right' },
                { x: 0, y: Math.log10(40000), label: '40 000', tone: 'good', labelPos: 'right' },
              ],
              xAxisLabel: 'années',
              yAxisLabel: 'euros',
              caption: R`Repère semi-logarithmique : l'axe vertical est gradué en puissances de 10 ($10^6$ vaut un million). Les deux chiffres d'affaires croissent de 12 % par an : leurs courbes sont deux droites parallèles.`,
            },
          },
        ],
      },
      {
        kind: 'atelier',
        tag: 'echelle-semi-log-widget',
        label: 'Manipule toi-même — repère normal ou semi-logarithmique',
        caption:
          'La même croissance exponentielle, dans deux repères. En repère normal, la courbe se creuse et une série en écrase ' +
          'vite une autre. En repère semi-logarithmique, chaque série devient une droite. Ajoute une 2ᵉ série pour comparer deux taux.',
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — linéariser des données',
        blocks: [
          { kind: 'para', text: R`Une grandeur $y$ est mesurée chaque année. On calcule $z = \ln y$ pour chaque mesure.` },
          {
            kind: 'featureTable',
            headers: ['année x', '1', '2', '3', '4', '5'],
            rows: [
              ['mesure y', '$65$', '$84{,}5$', '$109{,}9$', '$142{,}8$', '$185{,}6$'],
              ['z = ln y', '$4{,}174$', '$4{,}437$', '$4{,}700$', '$4{,}961$', '$5{,}224$'],
            ],
          },
          { kind: 'para', text: R`Les valeurs de $z$ augmentent chaque fois d'environ $0{,}262$ : les points $(x\,;z)$ sont alignés. La droite est $z \approx 3{,}912 + 0{,}262x$.` },
          { kind: 'para', text: R`On revient à $y$ : $y = e^z \approx e^{3{,}912} \cdot \left(e^{0{,}262}\right)^x \approx 50 \cdot 1{,}30^x$. La grandeur augmente d'environ 30 % par an.` },
        ],
      },
      { kind: 'subheading', text: 'Des échelles logarithmiques de la vie courante' },
      {
        kind: 'application',
        titre: 'Le pH : l’acidité en un seul chiffre',
        domaines: ['Chimie', 'Santé'],
        text: R`L'acidité d'une solution dépend de sa concentration $C$ en ions $\text{H}^+$, en moles par litre. Cette concentration va de 1 à $10^{-14}$ : un nombre très peu pratique. Les chimistes utilisent le **pH** : $\text{pH} = -\log C$. L'eau pure a $C = 10^{-7}$, donc un pH de 7 : elle est neutre. Un cola a $C \approx 0{,}003\,2$, soit un pH d'environ $2{,}5$ : il est acide. Quand le pH baisse de 1, la concentration est multipliée par 10.`,
      },
      {
        kind: 'application',
        titre: 'L’échelle de Richter et l’énergie des séismes',
        domaines: ['Géologie', 'Physique'],
        text: R`La magnitude $M$ d'un séisme est liée à l'énergie $E$ libérée, en joules : $\log E = 4{,}8 + 1{,}5M$. Une magnitude de plus multiplie l'énergie par $10^{1{,}5} \approx 31{,}6$. Deux magnitudes de plus la multiplient par $10^3 = 1\,000$. Un séisme de magnitude 6 libère environ $6 \cdot 10^{13}$ J, à peu près l'énergie de la bombe d'Hiroshima en 1945. Le séisme de Sumatra de 2004, de magnitude supérieure à 9, en a libéré des dizaines de milliers de fois plus.`,
      },
      {
        kind: 'historique',
        titre: 'La règle à calcul : une échelle logarithmique dans la poche',
        text: R`Vers 1622, le pasteur anglais **William Oughtred** a une idée simple. Il grave deux réglettes selon une échelle logarithmique. En les faisant glisser l'une contre l'autre, on additionne des longueurs, donc des logarithmes : on multiplie ! C'est la **règle à calcul**. Ingénieurs et architectes s'en servent pendant plus de trois siècles, jusqu'aux missions Apollo. Vers 1975, la calculatrice électronique de poche la remplace presque du jour au lendemain.`,
        image: {
          src: '/images/historique/oughtred.jpg',
          alt: 'Portrait de William Oughtred',
          caption: 'William Oughtred (1574–1660), gravure de Wenceslaus Hollar.',
        },
      },
      {
        kind: 'atelier',
        tag: 'regle-a-calcul-widget',
        label: 'Manipule toi-même — la règle à calcul',
        caption:
          'Chaque nombre N est placé à la distance log N. Place l’index de la réglette mobile sous a, puis lis au-dessus de b : ' +
          'log a + log b = log(ab). Si le produit dépasse 10, prends l’index 10 et multiplie la lecture par 10.',
      },
      {
        kind: 'entrainement',
        title: 'Échelles logarithmiques',
        generatorId: '64gen12',
        description: [
          'Place et lis des nombres sur une échelle logarithmique, puis calcule avec le pH, les décibels ou la magnitude d’un séisme.',
        ],
        chantier: '6e-4h',
        whereLabel: '6e (4h) → « 1. Fonctions exponentielles et logarithmes »',
      },
      {
        kind: 'entrainement',
        title: 'Linéariser des données',
        generatorId: '64gen13',
        description: [
          'Passe aux logarithmes pour voir si des mesures sont alignées, puis retrouve le modèle exponentiel y = b·aˣ.',
        ],
        chantier: '6e-4h',
        whereLabel: '6e (4h) → « 1. Fonctions exponentielles et logarithmes »',
      },
    ],
  },
  {
    id: 'inequations',
    number: 15,
    title: 'Pour aller plus loin : inéquations',
    kicker: 'le sens se garde si a > 1, il s’inverse si 0 < a < 1',
    titreCourt: 'Inéquations',
    partie: 'Dérivées, limites et échelles',
    essentiel: [
      R`Si $a > 1$, $\exp_a$ et $\log_a$ sont croissantes : le sens de l'inégalité se **garde**. Si $0 < a < 1$, elles sont décroissantes : le sens s'**inverse**.`,
      R`Avec des logarithmes, écris d'abord la condition d'existence ; l'ensemble des solutions doit rester dedans.`,
    ],
    enTroisPhrases: [
      R`Une inéquation compare deux expressions avec $<$, $\leq$, $>$ ou $\geq$.`,
      R`Si la base est plus grande que 1, le sens se garde ; entre 0 et 1, il s'inverse.`,
      R`Avec un logarithme, on écrit d'abord la condition d'existence.`,
    ],
    cartes: [
      { question: R`Résous $0{,}5^{3x} \geq 0{,}5^6$.`, reponse: R`La base est entre 0 et 1 : $3x \leq 6$, donc $S = \,]-\infty\,;2]$.` },
      { question: R`Résous $\log_2(x - 3) \leq 3$.`, reponse: R`Condition : $x > 3$. Puis $x - 3 \leq 8$, donc $S = \,]3\,;11]$.` },
      { question: R`$\ln u > 0$ veut dire…`, reponse: R`$u > 1$.` },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`Une **inéquation** est une inégalité qui contient une inconnue. Pour passer des puissances aux exposants, ou des logarithmes aux arguments, tout dépend du sens de variation de la fonction (points [[#graphique-exponentielle,#graphique-logarithme]]).`,
      },
      {
        kind: 'methode',
        label: 'À retenir — le sens dépend de la base',
        items: [
          R`Si $a > 1$ : $a^u < a^v \iff u < v$ et, pour $u, v > 0$, $\log_a u < \log_a v \iff u < v$. Le sens se garde.`,
          R`Si $0 < a < 1$ : $a^u < a^v \iff u > v$ et, pour $u, v > 0$, $\log_a u < \log_a v \iff u > v$. Le sens s'inverse.`,
          R`Avec $e$ ou 10, la base est plus grande que 1 : le sens se garde toujours.`,
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — inéquation exponentielle, base plus grande que 1',
        blocks: [
          { kind: 'para', text: R`Résous $2^{x^2 - 3} \leq 2$.` },
          { kind: 'para', text: R`On écrit $2 = 2^1$. La base 2 est plus grande que 1 : le sens se garde. $x^2 - 3 \leq 1$, donc $x^2 - 4 \leq 0$.` },
          { kind: 'para', text: R`Le trinôme $x^2 - 4$ s'annule en $-2$ et $2$ ; il est négatif entre ses racines. $S = [-2\,;2]$.` },
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — base entre 0 et 1 : le sens s’inverse',
        blocks: [
          { kind: 'para', text: R`Résous $0{,}5^{3x} \geq 0{,}5^6$. La base $0{,}5$ est entre 0 et 1 : le sens s'inverse. $3x \leq 6$, donc $x \leq 2$. $S = \,]-\infty\,;2]$.` },
          { kind: 'para', text: R`Résous $\left(\dfrac{1}{3}\right)^x < 5$. On prend $\log_{\frac{1}{3}}$, une fonction décroissante : le sens s'inverse. $x > \log_{\frac{1}{3}} 5 = \dfrac{\ln 5}{\ln \frac{1}{3}} = -\dfrac{\ln 5}{\ln 3} \approx -1{,}465$. $S = \left]-\dfrac{\ln 5}{\ln 3}\,;+\infty\right[$.` },
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — inéquation logarithmique',
        blocks: [
          { kind: 'para', text: R`Résous $\log_2(x - 3) \leq 3$.` },
          { kind: 'para', text: R`**Condition d'existence.** $x - 3 > 0$, donc $x > 3$.` },
          { kind: 'para', text: R`On écrit $3 = \log_2 2^3 = \log_2 8$. La base 2 est plus grande que 1 : le sens se garde. $x - 3 \leq 8$, donc $x \leq 11$.` },
          { kind: 'para', text: R`On garde la condition d'existence : $S = \,]3\,;11]$.` },
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — base 1 ⁄ 2 et condition d’existence',
        blocks: [
          { kind: 'para', text: R`Résous $\log_{\frac{1}{2}}(2x - 1) > -2$.` },
          { kind: 'para', text: R`**Condition d'existence.** $2x - 1 > 0$, donc $x > \dfrac{1}{2}$.` },
          { kind: 'para', text: R`$-2 = \log_{\frac{1}{2}} 4$, car $\left(\dfrac{1}{2}\right)^{-2} = 4$. La base est entre 0 et 1 : le sens s'inverse. $2x - 1 < 4$, donc $x < \dfrac{5}{2}$.` },
          { kind: 'para', text: R`Avec la condition d'existence : $S = \left]\dfrac{1}{2}\,;\dfrac{5}{2}\right[$.` },
        ],
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: (x) => Math.pow(2, x), tone: 'accent', xMax: 3.1 },
            { fn: (x) => Math.pow(0.5, x), tone: 'good', xMin: -3.1 },
            { fn: () => 4, tone: 'faint' },
          ],
          xMin: -4,
          xMax: 4,
          xTicks: [-3, -2, -1, 1, 2, 3],
          yTicks: [1, 2, 4, 6, 8],
          fixedYRange: { min: -0.8, max: 9 },
          grid: true,
          textLabels: [
            { x: 3.15, y: 8.6, text: '2ˣ', tone: 'accent', anchor: 'start' },
            { x: -3.15, y: 8.6, text: '0,5ˣ', tone: 'good', anchor: 'end' },
            { x: 3.9, y: 4.4, text: 'y = 4', tone: 'faint', anchor: 'end' },
          ],
          points: [
            { x: 2, y: 4, label: '(2 ; 4)', tone: 'accent', labelPos: 'right' },
            { x: -2, y: 4, label: '(−2 ; 4)', tone: 'good', labelPos: 'left' },
          ],
          xAxisLabel: 'x',
          yAxisLabel: 'y',
          caption: R`Une même comparaison au nombre 4, dans deux bases. $2^x \geq 4$ pour $x \geq 2$ : à droite. $0{,}5^x \geq 4$ pour $x \leq -2$ : à gauche. Avec une base entre 0 et 1, le sens s'inverse.`,
        },
      },
      {
        kind: 'atelier',
        tag: 'inequation-logarithmique-widget',
        label: 'Manipule toi-même — domaine d’abord, solution ensuite',
        caption:
          'Fais glisser a d’un côté puis de l’autre de 1 : S change de sens sans que le symbole ni k changent. Décale ensuite ' +
          'l’argument avec c. La zone hachurée est hors du domaine : la solution (en vert) se cherche toujours dans le domaine.',
      },
      {
        kind: 'piege',
        text: R`Deux oublis fréquents. Garder le sens de l'inégalité alors que la base est entre 0 et 1. Et oublier la condition d'existence : $\log_2(x - 3) \leq 3$ ne donne pas $]-\infty\,;11]$, car $\log_2(x - 3)$ n'existe que pour $x > 3$.`,
      },
      {
        kind: 'entrainement',
        title: 'Inéquations exponentielles et logarithmiques',
        generatorId: '64gen6',
        description: [
          'Résous des inéquations exponentielles et logarithmiques : garde ou inverse le sens selon la base, et tiens compte de la condition d’existence.',
        ],
        chantier: '6e-4h',
        whereLabel: '6e (4h) → « 1. Fonctions exponentielles et logarithmes »',
      },
    ],
  },
]
