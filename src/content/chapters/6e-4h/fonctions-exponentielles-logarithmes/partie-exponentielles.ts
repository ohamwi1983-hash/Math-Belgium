import type { ChapterSection } from '../../../types'

/**
 * 6e (4h) — Fonctions exponentielles et logarithmes, partie « Croissance et fonctions exponentielles » (points 3 à 6).
 * Manuel 4h, synthèses 3 à 7 (croissance exponentielle, définition 1.3, propriétés 1.4, caractéristiques graphiques,
 * nombre d'Euler 1.5 et exponentielle népérienne 1.6), explorations 2 et 3, exercices 2 à 6, 15, 37.
 * Allégé depuis `6e-6h/fonctions-exponentielles` : pas de dominance démontrée, pas de ln défini comme nombre dérivé,
 * pas d'étude complète ni d'asymptote oblique. La définition de e suit le manuel 4h (limite de (1 + 1/x)^x ; la
 * coquille « (x + 1/x)^x » de la p. 17 n'est pas recopiée). Aucune démonstration (le manuel n'en donne pas ici).
 * Cartes : 64gen2, 64gen3. Nombres recalculés : `scratchpad/6e4h/cours/calculs.py`.
 */

const R = String.raw
const E = Math.E

export const sectionsExponentielles: ChapterSection[] = [
  {
    id: 'croissance-exponentielle',
    number: 3,
    title: 'Reconnaître une croissance exponentielle',
    kicker: 'à pas constant, multiplier toujours par le même nombre',
    titreCourt: 'Croissance exponentielle',
    partie: 'Croissance et fonctions exponentielles',
    essentiel: [
      R`Une grandeur a une **croissance exponentielle** (ou une décroissance) quand, sur des intervalles de temps égaux, elle est multipliée par le même nombre.`,
      R`Dans un tableau à pas constant, calcule les **rapports** de valeurs qui se suivent. S'ils valent presque tous $a$, le modèle est $f(x) = b \cdot a^x$, où $b$ est la valeur en $x = 0$.`,
    ],
    enTroisPhrases: [
      R`Une croissance exponentielle multiplie toujours par le même nombre à pas constant.`,
      R`Dans un tableau, on calcule les rapports de valeurs qui se suivent.`,
      R`S'ils valent presque tous $a$, le modèle est $f(x) = b \cdot a^x$.`,
    ],
    cartes: [
      { question: R`Une population de 200 bactéries double toutes les demi-heures. Quel est son modèle, $x$ en heures ?`, reponse: R`$f(x) = 200 \cdot 4^x$ : en une heure, elle double deux fois.` },
      { question: R`Dans un tableau à pas constant, les différences valent toutes $+50$. Le modèle est-il exponentiel ?`, reponse: R`Non : des différences constantes donnent un modèle linéaire (une droite).` },
      { question: R`Dans $f(x) = b \cdot a^x$, que représente $b$ ?`, reponse: R`La valeur de départ, en $x = 0$ : $f(0) = b$.` },
    ],
    blocks: [
      {
        kind: 'intuition',
        label: 'Une bactérie qui se divise',
        text: R`Imagine une seule bactérie. Elle se divise en deux toutes les heures : 1, puis 2, puis 4, puis 8… Après une journée, il y en a déjà plus de seize millions ! À chaque pas de temps, on n'ajoute pas une quantité fixe. On **multiplie** ce qu'il y avait par le même nombre. C'est l'idée de toute croissance exponentielle.`,
      },
      {
        kind: 'para',
        text: R`Une grandeur peut évoluer de deux façons, à pas de temps égaux. Façon **linéaire** : elle augmente toujours de la même quantité. Façon **exponentielle** : elle est multipliée chaque fois par le même nombre, le même **facteur**.`,
      },
      {
        kind: 'rappel',
        label: 'Ce que tu sais déjà',
        items: [
          R`En 5e, tu as vu les suites géométriques ([[5e-4h/suites#geometrique-formule]]). Chaque terme y est le précédent multiplié par la même raison $q$ : $u_{n+1} = q \cdot u_n$.`,
          R`Une suite géométrique décrit une croissance exponentielle **pas à pas** (1, 2, 3…). Ici, la variable $x$ peut prendre toutes les valeurs réelles : demi-heures, minutes, secondes…`,
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — des bactéries qui doublent toutes les demi-heures',
        blocks: [
          { kind: 'para', text: R`Une culture compte 200 bactéries au départ. Leur nombre double toutes les demi-heures. On note $x$ le nombre d'heures écoulées.` },
          {
            kind: 'featureTable',
            headers: ['x (heures)', '0', '0,5', '1', '1,5', '2'],
            rows: [['nombre de bactéries', '$200$', '$400$', '$800$', '$1\\,600$', '$3\\,200$']],
          },
          { kind: 'para', text: R`Toutes les demi-heures, le nombre est multiplié par 2. En une heure, il est donc multiplié par $2 \cdot 2 = 4$.` },
          { kind: 'para', text: R`Le modèle est $f(x) = 200 \cdot 4^x$. Contrôle : $f(1{,}5) = 200 \cdot 4^{1{,}5} = 200 \cdot 8 = 1\,600$.` },
        ],
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'curvePlot',
          curves: [{ fn: (x) => 200 * Math.pow(4, x), tone: 'accent', xMin: -0.3, xMax: 2.1 }],
          xMin: -0.3,
          xMax: 2.3,
          xTicks: [0.5, 1, 1.5, 2],
          xTickLabels: { 0.5: '0,5', 1: '1', 1.5: '1,5', 2: '2' },
          yTicks: [400, 800, 1600, 3200],
          fixedYRange: { min: -200, max: 3600 },
          points: [
            { x: 0, y: 200, label: '200', tone: 'accent', labelPos: 'left' },
            { x: 0.5, y: 400, label: '×2', tone: 'accent', labelPos: 'above' },
            { x: 1, y: 800, label: '×2', tone: 'accent', labelPos: 'left' },
            { x: 1.5, y: 1600, label: '×2', tone: 'accent', labelPos: 'left' },
            { x: 2, y: 3200, label: '×2', tone: 'accent', labelPos: 'left' },
          ],
          xAxisLabel: 'x (heures)',
          yAxisLabel: 'bactéries',
          caption: R`Le modèle $f(x) = 200 \cdot 4^x$. Toutes les demi-heures (pas constant), le nombre de bactéries est multiplié par 2 (facteur constant).`,
        },
      },
      {
        kind: 'methode',
        label: 'Méthode — reconnaître une croissance exponentielle dans un tableau',
        items: [
          R`Vérifie que les mesures sont prises à **pas constant** : la variable augmente toujours de la même quantité.`,
          R`Calcule les **rapports** de deux valeurs qui se suivent : la deuxième divisée par la première.`,
          R`Si ces rapports valent presque tous le même nombre $a$, le modèle est $f(x) = b \cdot a^x$. Ici, $b$ est la valeur au départ, en $x = 0$.`,
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — les abonnés d’une chaîne vidéo',
        blocks: [
          { kind: 'para', text: R`Une chaîne vidéo compte ses abonnés au début de chaque mois. Le mois 0 est le mois où elle commence à compter.` },
          {
            kind: 'featureTable',
            headers: ['mois', '0', '1', '2', '3', '4'],
            rows: [
              ['abonnés', '$1\\,200$', '$1\\,500$', '$1\\,870$', '$2\\,350$', '$2\\,930$'],
              ['différence', '', '$+300$', '$+370$', '$+480$', '$+580$'],
              ['rapport', '', '$1{,}25$', '$\\approx 1{,}247$', '$\\approx 1{,}257$', '$\\approx 1{,}247$'],
            ],
          },
          { kind: 'para', text: R`Les différences grandissent : le modèle n'est pas linéaire. Les rapports, eux, valent presque tous $1{,}25$.` },
          { kind: 'para', text: R`Le modèle est $f(x) = 1\,200 \cdot 1{,}25^x$. Le nombre d'abonnés augmente d'environ 25 % par mois. Si cela continue, au mois 6 : $f(6) = 1\,200 \cdot 1{,}25^6 \approx 4\,578$ abonnés.` },
        ],
      },
      {
        kind: 'atelier',
        tag: 'rapports-differences-widget',
        label: 'Manipule toi-même — rapports ou différences ?',
        caption:
          'Pour chaque tableau de mesures prises à pas constant, compare la ligne des différences et celle des rapports. ' +
          'Laquelle est constante ? Le verdict et le modèle s’affichent quand l’un des deux existe.',
      },
      {
        kind: 'piege',
        text: R`Ne confonds pas les deux modèles. Des **différences** constantes donnent une croissance linéaire : $f(x) = mx + p$. Des **rapports** constants donnent une croissance exponentielle : $f(x) = b \cdot a^x$.`,
      },
      {
        kind: 'historique',
        titre: 'Malthus : une population qui double',
        text: R`En 1798, l'économiste anglais **Thomas Malthus** publie un livre qui fait beaucoup de bruit. Selon lui, une population humaine sans contrainte double à intervalles réguliers : c'est une croissance exponentielle. La nourriture, elle, ne peut croître que de façon linéaire : un champ de plus ajoute toujours la même récolte. Sa conclusion est sombre : la population finira par dépasser ce que la terre peut nourrir. L'histoire lui a donné tort, grâce aux progrès de l'agriculture. Mais son idée a marqué Charles Darwin.`,
        image: {
          src: '/images/historique/malthus.jpg',
          alt: 'Portrait de Thomas Robert Malthus',
          caption: 'Thomas Robert Malthus (1766–1834), portrait du 19e siècle.',
        },
      },
      {
        kind: 'application',
        titre: 'Des puces qui doublent tous les deux ans',
        domaines: ['Informatique', 'Technologie'],
        text: R`En 1965, l'ingénieur américain **Gordon Moore** remarque que le nombre de transistors gravés sur une puce électronique double à intervalles réguliers. En 1975, il fixe ce rythme à environ deux ans. On parle de **loi de Moore**. C'est un modèle exponentiel : $N(t) = N_0 \cdot 2^{t/2}$, avec $t$ en années. En dix ans, le nombre est multiplié par $2^5 = 32$. Un processeur des années 1970 comptait quelques milliers de transistors ; celui d'un smartphone actuel en compte des milliards. Aujourd'hui, la loi ralentit : les transistors ne mesurent plus que quelques atomes.`,
        image: {
          src: '/images/application/microprocessor.jpg',
          alt: 'Gros plan sur la puce d’un microprocesseur',
          caption: 'Le nombre de transistors d’une puce a suivi la loi de Moore pendant des décennies. Photo : Krzysztof Gojowy, CC BY 4.0, via Wikimedia Commons.',
        },
      },
    ],
  },
  {
    id: 'exponentielle',
    number: 4,
    title: 'La fonction exponentielle de base a',
    kicker: 'expₐ(x) = aˣ, et les règles des puissances pour tout exposant réel',
    titreCourt: 'Fonction exponentielle',
    partie: 'Croissance et fonctions exponentielles',
    essentiel: [
      R`Pour $a > 0$ et $a \neq 1$, la **fonction exponentielle de base** $a$ associe à tout réel $x$ la puissance $a^x$ : $\exp_a : \mathbb{R} \to \mathbb{R}_0^+ : x \mapsto a^x$.`,
      R`La variable est dans l'**exposant** : $3^x$ est une exponentielle, $x^3$ est une puissance.`,
      R`Pour $a, b > 0$ et $r, s$ réels : $a^r \cdot a^s = a^{r+s}$, $\dfrac{a^r}{a^s} = a^{r-s}$, $(a \cdot b)^r = a^r \cdot b^r$ et $(a^r)^s = a^{r \cdot s}$.`,
    ],
    enTroisPhrases: [
      R`Une **fonction exponentielle** a sa variable dans l'**exposant** : $f(x) = a^x$.`,
      R`La **base** $a$ doit être plus grande que 0 et différente de 1.`,
      R`Les règles des puissances restent vraies pour tout exposant réel.`,
    ],
    cartes: [
      { question: R`$f(x) = x^5$ est-elle une fonction exponentielle ?`, reponse: R`Non : la variable est la base, pas l'exposant. C'est une fonction puissance.` },
      { question: R`Pourquoi exclut-on la base $a = 1$ ?`, reponse: R`$1^x = 1$ pour tout $x$ : c'est une fonction constante.` },
      { question: R`Calcule $8^{\frac{2}{3}}$ sans calculatrice.`, reponse: R`$8^{\frac{2}{3}} = \left(\sqrt[3]{8}\right)^2 = 2^2 = 4$.` },
      { question: R`Complète : $(a^r)^s = \ldots$`, reponse: R`$a^{r \cdot s}$.` },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`Les années passées, tu as calculé des puissances avec des exposants entiers ($2^3$, $2^{-1}$), puis fractionnaires ($2^{\frac{1}{2}} = \sqrt{2}$). On peut aller plus loin et donner un sens à $2^x$ pour **tout** réel $x$, même $2^{\sqrt{2}}$. Ta calculatrice le fait déjà : $2^{\sqrt{2}} \approx 2{,}665$.`,
      },
      {
        kind: 'definition',
        label: 'Fonction exponentielle de base a',
        items: [
          R`Prends un réel $a$ plus grand que 0 et différent de 1 : $a \in \mathbb{R}_0^+ \setminus \{1\}$.`,
          R`La **fonction exponentielle de base** $a$, notée $\exp_a$, associe à tout réel $x$ la puissance $a^x$ : $\exp_a : \mathbb{R} \to \mathbb{R}_0^+ : x \mapsto a^x$.`,
        ],
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: (x) => Math.pow(2, x), tone: 'accent' },
            { fn: (x) => Math.pow(10, x), tone: 'good', xMax: 0.85 },
            { fn: (x) => Math.pow(0.5, x), tone: 'bad' },
          ],
          xMin: -3,
          xMax: 3,
          xTicks: [-2, -1, 1, 2],
          yTicks: [1, 2, 4, 6],
          fixedYRange: { min: -0.5, max: 7 },
          grid: true,
          textLabels: [
            { x: 2.75, y: 6.4, text: 'y = 2ˣ', tone: 'accent', anchor: 'end' },
            { x: 0.9, y: 6.6, text: 'y = 10ˣ', tone: 'good', anchor: 'start' },
            { x: -2.9, y: 5.3, text: 'y = (1/2)ˣ', tone: 'bad', anchor: 'start' },
          ],
          xAxisLabel: 'x',
          yAxisLabel: 'y',
          caption: R`Trois fonctions exponentielles : $2^x$ (orange), $10^x$ (vert) et $\left(\dfrac{1}{2}\right)^x$ (rouge). Elles passent toutes par le point $(0\,;1)$, car $a^0 = 1$.`,
        },
      },
      {
        kind: 'attention',
        label: 'Exponentielle ou puissance ?',
        text: R`Regarde où se trouve la variable $x$.`,
        items: [
          R`$f(x) = 3^x$ : $x$ est dans l'exposant, c'est une **fonction exponentielle**.`,
          R`$f(x) = x^3$ : $x$ est la base, c'est une **fonction puissance**.`,
          R`Si $a = 1$, $f(x) = 1^x = 1$ pour tout $x$ : c'est une fonction constante. On l'exclut.`,
          R`Une base négative ne marche pas : $(-4)^{\frac{1}{2}} = \sqrt{-4}$ n'existe pas dans $\mathbb{R}$.`,
        ],
      },
      { kind: 'subheading', text: 'Les propriétés des puissances' },
      {
        kind: 'methode',
        label: 'Propriétés des puissances à exposants réels',
        items: [
          R`Pour $a, b > 0$ et pour tous réels $r, s$ : ce sont les mêmes règles qu'avec des exposants entiers.`,
          R`**(1)** $a^r \cdot a^s = a^{r+s}$ : on multiplie, on additionne les exposants.`,
          R`**(2)** $\dfrac{a^r}{a^s} = a^{r-s}$ : on divise, on soustrait les exposants.`,
          R`**(3)** $(a \cdot b)^r = a^r \cdot b^r$ : la puissance d'un produit.`,
          R`**(4)** $(a^r)^s = a^{r \cdot s}$ : la puissance d'une puissance.`,
        ],
      },
      {
        kind: 'intuition',
        label: 'Pourquoi a⁰ vaut-il 1 ?',
        text: R`Divise une puissance par elle-même. D'un côté, $\dfrac{a^3}{a^3} = 1$. De l'autre, la règle (2) donne $\dfrac{a^3}{a^3} = a^{3-3} = a^0$. Pour que les règles restent vraies, il faut donc $a^0 = 1$. De la même façon, $a^{-x} = \dfrac{a^0}{a^x} = \dfrac{1}{a^x}$.`,
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — calculer des puissances sans calculatrice',
        blocks: [
          { kind: 'para', text: R`$8^{\frac{2}{3}} = \left(8^{\frac{1}{3}}\right)^2 = 2^2 = 4$, par la règle (4), car $\sqrt[3]{8} = 2$.` },
          { kind: 'para', text: R`$27^{-\frac{1}{3}} = \dfrac{1}{27^{\frac{1}{3}}} = \dfrac{1}{3}$.` },
          { kind: 'para', text: R`$2^{1{,}5} \cdot 2^{0{,}5} = 2^{1{,}5 + 0{,}5} = 2^2 = 4$, par la règle (1).` },
          { kind: 'para', text: R`$\left(5^{\sqrt{2}}\right)^{\sqrt{2}} = 5^{\sqrt{2} \cdot \sqrt{2}} = 5^2 = 25$, par la règle (4).` },
          { kind: 'para', text: R`$4^{0{,}5} \cdot 9^{0{,}5} = (4 \cdot 9)^{0{,}5} = \sqrt{36} = 6$, par la règle (3).` },
        ],
      },
      {
        kind: 'application',
        titre: 'Les frettes d’une guitare',
        domaines: ['Musique', 'Acoustique'],
        text: R`Sur le manche d'une guitare, des barrettes de métal, les **frettes**, découpent la corde. Chaque frette fait monter la note d'un demi-ton. Douze demi-tons donnent l'octave : la corde est alors deux fois plus courte. Pour que tous les demi-tons soient égaux, chaque frette multiplie la longueur de corde par le même nombre $q$. Douze fois de suite, on doit obtenir $\dfrac{1}{2}$ : $q^{12} = \dfrac{1}{2}$, donc $q = 2^{-\frac{1}{12}} \approx 0{,}944$. Avec une corde de 63 cm, la longueur à la frette $n$ vaut $63 \cdot 2^{-\frac{n}{12}}$ cm. Cela donne environ $59{,}46$ cm à la première frette et $31{,}5$ cm à la douzième.`,
        image: {
          src: '/images/application/piano-keys.jpg',
          alt: 'Clavier de piano vu de dessus',
          caption: 'Le piano utilise la même gamme : douze demi-tons égaux par octave. Photo : Scott Detwiler, CC BY-SA 3.0, via Wikimedia Commons.',
        },
      },
      {
        kind: 'entrainement',
        title: 'Puissances à exposant réel sans calculatrice',
        generatorId: '64gen2',
        description: [
          'Calcule des puissances à exposant fractionnaire ou réel avec les règles des puissances, sans calculatrice.',
        ],
        chantier: '6e-4h',
        whereLabel: '6e (4h) → « 1. Fonctions exponentielles et logarithmes »',
      },
    ],
  },
  {
    id: 'graphique-exponentielle',
    number: 5,
    title: 'Le graphique d’une fonction exponentielle',
    kicker: 'point (0 ; 1), asymptote y = 0, croissante si a > 1, décroissante si 0 < a < 1',
    titreCourt: 'Graphique de aˣ',
    partie: 'Croissance et fonctions exponentielles',
    essentiel: [
      R`Pour toute base $a$ : $\text{dom}\,\exp_a = \mathbb{R}$, $\text{im}\,\exp_a = \mathbb{R}_0^+$. La courbe passe par $(0\,;1)$ et la droite $y = 0$ est une **asymptote horizontale**.`,
      R`Si $a > 1$, $\exp_a$ est strictement croissante : elle tend vers 0 en $-\infty$ et vers $+\infty$ en $+\infty$. Si $0 < a < 1$, elle est strictement décroissante et c'est l'inverse.`,
    ],
    enTroisPhrases: [
      R`La courbe de $a^x$ passe toujours par le point $(0\,;1)$ et reste au-dessus de l'axe.`,
      R`Si $a > 1$, elle monte ; si $0 < a < 1$, elle descend.`,
      R`La droite $y = 0$ est une asymptote horizontale.`,
    ],
    cartes: [
      { question: R`Quelle est l'image de $\exp_a$ ?`, reponse: R`$\mathbb{R}_0^+$ : une exponentielle est toujours strictement positive.` },
      { question: R`$\lim\limits_{x \to -\infty} 0{,}5^x$ ?`, reponse: R`$+\infty$ : la base est entre 0 et 1.` },
      { question: R`Quel point ont en commun toutes les courbes $y = a^x$ ?`, reponse: R`Le point $(0\,;1)$, car $a^0 = 1$.` },
      { question: R`Quelle est l'asymptote de $y = 2^{x-1} + 3$ ?`, reponse: R`La droite $y = 3$ : la courbe de $2^x$ est montée de 3.` },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`Toutes les fonctions exponentielles ont la même allure. Une seule chose décide de leur sens : la position de la base $a$ par rapport à 1.`,
      },
      {
        kind: 'illustrationGroup',
        items: [
          {
            kind: 'curvePlot',
            curves: [{ fn: (x) => Math.pow(0.5, x), tone: 'accent' }],
            xMin: -3,
            xMax: 4,
            xTicks: [-2, -1, 1, 2, 3],
            yTicks: [1, 2, 4, 6],
            fixedYRange: { min: -0.8, max: 7 },
            grid: true,
            horizontalAsymptotes: [{ y: 0, label: 'y = 0' }],
            points: [
              { x: 0, y: 1, label: '(0 ; 1)', tone: 'accent', labelPos: 'right' },
              { x: 1, y: 0.5, label: '(1 ; a)', tone: 'good', labelPos: 'above' },
            ],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption: R`$0 < a < 1$ (ici $a = 0{,}5$) : strictement décroissante.`,
          },
          {
            kind: 'curvePlot',
            curves: [{ fn: (x) => Math.pow(2, x), tone: 'accent' }],
            xMin: -4,
            xMax: 3,
            xTicks: [-3, -2, -1, 1, 2],
            yTicks: [1, 2, 4, 6],
            fixedYRange: { min: -0.8, max: 7 },
            grid: true,
            horizontalAsymptotes: [{ y: 0, label: 'y = 0' }],
            points: [
              { x: 0, y: 1, label: '(0 ; 1)', tone: 'accent', labelPos: 'left' },
              { x: 1, y: 2, label: '(1 ; a)', tone: 'good', labelPos: 'left' },
            ],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption: R`$a > 1$ (ici $a = 2$) : strictement croissante.`,
          },
        ],
      },
      {
        kind: 'featureTable',
        caption: 'Les caractéristiques de la fonction exponentielle de base a.',
        headers: ['', '0 < a < 1', 'a > 1'],
        rows: [
          ['domaine', '$\\mathbb{R}$', '$\\mathbb{R}$'],
          ['image', '$\\mathbb{R}_0^+$', '$\\mathbb{R}_0^+$'],
          ['point commun', '$(0\\,;1)$', '$(0\\,;1)$'],
          ['asymptote', '$y = 0$', '$y = 0$'],
          ['sens de variation', 'strictement décroissante', 'strictement croissante'],
          ['limite en $-\\infty$', '$+\\infty$', '$0^+$'],
          ['limite en $+\\infty$', '$0^+$', '$+\\infty$'],
        ],
      },
      {
        kind: 'intuition',
        label: 'Pourquoi la courbe ne touche jamais l’axe',
        text: R`Prends $0{,}5^x$ et fais grandir $x$ : $0{,}5$, $0{,}25$, $0{,}125$… À chaque pas, on divise encore par 2. On se rapproche de 0 autant qu'on veut, mais on ne l'atteint jamais. La courbe **tend vers** 0 sans toucher l'axe : la droite $y = 0$ est une **asymptote horizontale**. Le petit « $+$ » de $0^+$ rappelle que les valeurs restent au-dessus de 0.`,
      },
      {
        kind: 'astuce',
        label: '💡 Deux bases inverses',
        text: R`$\left(\dfrac{1}{2}\right)^x = \dfrac{1}{2^x} = 2^{-x}$. Le graphique de $\left(\dfrac{1}{a}\right)^x$ est donc le symétrique de celui de $a^x$ par rapport à l'axe vertical. Compare les deux graphiques ci-dessus.`,
      },
      {
        kind: 'atelier',
        tag: 'exponentielle-widget',
        label: 'Manipule toi-même — fais varier la base a',
        caption:
          'Le graphique se met à jour en direct. Repère le point (0 ; 1), toujours présent, et le point (1 ; a), qui bouge avec ' +
          'le curseur. Observe le passage de décroissante à croissante autour de a = 1.',
      },
      { kind: 'subheading', text: 'Transformer le graphique' },
      {
        kind: 'rappel',
        label: 'Ce que tu sais déjà',
        items: [
          R`Les transformations de la 4e ([[4e/caracteristiques-fonctions-reference#transformations]]) marchent aussi ici. $f(x - c)$ : **translation** de $c$ vers la droite. $f(x) + d$ : translation de $d$ vers le haut.`,
          R`$k \cdot f(x)$ : **étirement** vertical de facteur $k$. $-f(x)$ : **symétrie** par rapport à l'axe horizontal.`,
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — le graphique de 2ˣ⁻¹ + 3',
        blocks: [
          { kind: 'para', text: R`On part du graphique de $y = 2^x$. On le déplace de 1 vers la droite ($x - 1$), puis de 3 vers le haut ($+3$).` },
          { kind: 'para', text: R`Le point $(0\,;1)$ devient $(1\,;4)$. L'asymptote $y = 0$ devient $y = 3$.` },
          { kind: 'para', text: R`**Caractéristiques.** Domaine $\mathbb{R}$. Image $]3\,;+\infty[$. Strictement croissante. Limite en $-\infty$ : $3$. Limite en $+\infty$ : $+\infty$. Pas de racine : la courbe reste au-dessus de $y = 3$.` },
          {
            kind: 'illustration',
            illustration: {
              kind: 'curvePlot',
              curves: [
                { fn: (x) => Math.pow(2, x), tone: 'faint' },
                { fn: (x) => Math.pow(2, x - 1) + 3, tone: 'accent' },
              ],
              xMin: -4,
              xMax: 4,
              xTicks: [-3, -2, -1, 1, 2, 3],
              yTicks: [1, 3, 4, 5, 7],
              fixedYRange: { min: -0.8, max: 8 },
              grid: true,
              horizontalAsymptotes: [{ y: 3, label: 'y = 3' }],
              points: [
                { x: 0, y: 1, label: '(0 ; 1)', tone: 'good', labelPos: 'right' },
                { x: 1, y: 4, label: '(1 ; 4)', tone: 'accent', labelPos: 'left' },
              ],
              xAxisLabel: 'x',
              yAxisLabel: 'y',
              caption: R`En gris, $y = 2^x$. En orange, $y = 2^{x-1} + 3$ : la même courbe, déplacée de 1 vers la droite et de 3 vers le haut.`,
            },
          },
        ],
      },
      {
        kind: 'piege',
        text: R`$2^{x+3}$ n'est pas $2^x + 3$. Par la règle (1), $2^{x+3} = 2^3 \cdot 2^x = 8 \cdot 2^x$. Un déplacement de 3 vers la gauche donne ici le même graphique qu'un étirement vertical de facteur 8.`,
      },
      {
        kind: 'entrainement',
        title: 'Lire une courbe exponentielle',
        generatorId: '64gen3',
        description: [
          'Lis sur un graphique la base, le point (0 ; 1), l’asymptote et les déplacements d’une fonction exponentielle, puis retrouve son expression.',
        ],
        chantier: '6e-4h',
        whereLabel: '6e (4h) → « 1. Fonctions exponentielles et logarithmes »',
      },
    ],
  },
  {
    id: 'nombre-e',
    number: 6,
    title: 'Le nombre e et l’exponentielle népérienne',
    kicker: 'e = lim (1 + 1/x)ˣ ≈ 2,718, base de la fonction eˣ',
    titreCourt: 'Le nombre e',
    partie: 'Croissance et fonctions exponentielles',
    essentiel: [
      R`Le **nombre d'Euler** $e$ est défini par $e = \lim\limits_{x \to +\infty} \left(1 + \dfrac{1}{x}\right)^x \approx 2{,}718\,28$. C'est un nombre irrationnel.`,
      R`La fonction exponentielle de base $e$ s'appelle l'**exponentielle népérienne** : $\exp_e : \mathbb{R} \to \mathbb{R}_0^+ : x \mapsto e^x$. Comme $e > 1$, elle est strictement croissante.`,
    ],
    enTroisPhrases: [
      R`Le nombre $e \approx 2{,}718$ apparaît quand on verse des intérêts de plus en plus souvent.`,
      R`On le définit par la limite de $\left(1 + \dfrac{1}{x}\right)^x$ quand $x$ tend vers $+\infty$.`,
      R`La fonction $e^x$ est l'exponentielle népérienne ; elle est strictement croissante.`,
    ],
    cartes: [
      { question: R`Donne la définition de $e$ par une limite.`, reponse: R`$e = \lim\limits_{x \to +\infty} \left(1 + \dfrac{1}{x}\right)^x$.` },
      { question: R`Comment afficher $e$ sur la calculatrice ?`, reponse: R`Calcule $e^x$ en $x = 1$ : $e^1 \approx 2{,}718\,28$.` },
      { question: R`$e^x$ est-elle croissante ou décroissante ?`, reponse: R`Strictement croissante, car $e \approx 2{,}718 > 1$.` },
    ],
    blocks: [
      {
        kind: 'intuition',
        label: 'Un placement à 100 %',
        text: R`Imagine une banque très généreuse : 100 % d'intérêts par an. Tu places 1 €. Au bout d'un an, tu as 2 €. Et si la banque verse les intérêts deux fois par an, à 50 % ? Les intérêts du premier semestre rapportent à leur tour : $1 \cdot 1{,}5^2 = 2{,}25$ €. Plus les versements sont fréquents, plus tu gagnes. Mais gagnes-tu sans limite ?`,
      },
      {
        kind: 'featureTable',
        caption: 'Capital obtenu après un an, en plaçant 1 € à 100 % par an, selon le nombre n de versements.',
        headers: ['versements', 'n', 'capital (1 + 1/n)ⁿ'],
        rows: [
          ['chaque année', '$1$', '$2$'],
          ['chaque semestre', '$2$', '$2{,}25$'],
          ['chaque trimestre', '$4$', '$\\approx 2{,}441\\,41$'],
          ['chaque mois', '$12$', '$\\approx 2{,}613\\,04$'],
          ['chaque jour', '$365$', '$\\approx 2{,}714\\,57$'],
          ['chaque heure', '$8\\,760$', '$\\approx 2{,}718\\,13$'],
          ['chaque minute', '$525\\,600$', '$\\approx 2{,}718\\,28$'],
        ],
      },
      {
        kind: 'para',
        text: R`Le capital grandit, mais de moins en moins vite. Il se rapproche d'un nombre précis, sans jamais le dépasser : $2{,}718\,28\ldots$ Ce nombre est si important qu'il a reçu un nom : $e$.`,
      },
      {
        kind: 'definition',
        label: 'Nombre d’Euler',
        items: [
          R`Le nombre $e$, appelé **nombre d'Euler**, est défini par $e = \lim\limits_{x \to +\infty} \left(1 + \dfrac{1}{x}\right)^x$.`,
          R`$e \approx 2{,}718\,28$. C'est un nombre **irrationnel** : il ne s'écrit pas comme une fraction, et ses décimales ne s'arrêtent jamais.`,
        ],
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'curvePlot',
          curves: [{ fn: (x) => Math.pow(1 + 1 / x, x), tone: 'accent', xMin: 0.05, xMax: 25 }],
          xMin: 0,
          xMax: 25,
          xTicks: [1, 5, 10, 15, 20],
          yTicks: [1, 2],
          fixedYRange: { min: 0, max: 3.2 },
          horizontalAsymptotes: [{ y: E, label: 'y = e' }],
          points: [
            { x: 1, y: 2, label: '(1 ; 2)', tone: 'accent', labelPos: 'right' },
            { x: 10, y: Math.pow(1.1, 10), label: '(10 ; 2,594)', tone: 'accent', labelPos: 'below' },
          ],
          xAxisLabel: 'x',
          yAxisLabel: 'y',
          caption: R`La fonction $\left(1 + \dfrac{1}{x}\right)^x$ pour $x > 0$. Elle se rapproche de plus en plus de $e \approx 2{,}718$ sans l'atteindre : la droite $y = e$ est une asymptote horizontale.`,
        },
      },
      {
        kind: 'atelier',
        tag: 'vers-e-widget',
        label: 'Manipule toi-même — vers e : (1 + 1⁄n)ⁿ et les intérêts composés',
        caption:
          'Premier mode : fais grandir n jusqu’à un milliard avec le curseur. Regarde les chiffres de e apparaître un à un. ' +
          'Second mode : 1 000 € sont placés un an à 100 %, avec des versements de plus en plus fréquents. Le capital ne ' +
          'dépasse jamais 1 000·e ≈ 2 718,28 €.',
      },
      {
        kind: 'definition',
        label: 'Exponentielle népérienne',
        items: [
          R`La fonction exponentielle de base $e$ s'appelle la **fonction exponentielle népérienne**. On la note $\exp_e$, ou simplement $\exp$ : $\exp_e : \mathbb{R} \to \mathbb{R}_0^+ : x \mapsto e^x$.`,
        ],
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: (x) => Math.pow(2, x), tone: 'faint' },
            { fn: (x) => Math.pow(3, x), tone: 'faint', xMax: 1.85 },
            { fn: (x) => Math.exp(x), tone: 'accent', xMax: 1.95 },
          ],
          xMin: -3,
          xMax: 2.6,
          xTicks: [-2, -1, 1, 2],
          yTicks: [1, 2, 3, 4, 5],
          fixedYRange: { min: -0.5, max: 7 },
          grid: true,
          textLabels: [
            { x: 1.95, y: 6.5, text: 'y = eˣ', tone: 'accent', anchor: 'end' },
            { x: 2.55, y: 4.8, text: 'y = 2ˣ', tone: 'faint', anchor: 'end' },
          ],
          points: [
            { x: 0, y: 1, label: '(0 ; 1)', tone: 'accent', labelPos: 'left' },
            { x: 1, y: E, label: '(1 ; e)', tone: 'accent', labelPos: 'left' },
          ],
          xAxisLabel: 'x',
          yAxisLabel: 'y',
          caption: R`La courbe de $e^x$ (en orange) passe entre celles de $2^x$ et de $3^x$ (en gris), car $2 < e < 3$. Elle passe par $(0\,;1)$ et par $(1\,;e)$.`,
        },
      },
      {
        kind: 'astuce',
        label: '💡 Sur la calculatrice',
        text: R`La touche $e^x$ (souvent la deuxième fonction de la touche $\ln$) calcule l'exponentielle népérienne. Pour afficher $e$, calcule $e^1$ : tu obtiens $2{,}718\,281\,828\ldots$ Comme $e > 1$, la fonction $e^x$ est strictement croissante. Tout ce que tu as vu au point [[#graphique-exponentielle]] pour $a > 1$ reste vrai.`,
      },
      {
        kind: 'historique',
        titre: 'Le nombre e, trouvé en voulant s’enrichir',
        text: R`En 1683, le mathématicien suisse **Jacob Bernoulli** étudie les intérêts composés. Il se pose la question de l'encadré « Un placement à 100 % » : que se passe-t-il si on verse les intérêts de plus en plus souvent ? Il découvre que le capital ne grandit pas sans fin. Il se rapproche d'un nombre compris entre 2 et 3. Environ cinquante ans plus tard, **Leonhard Euler** lui donne le nom de $e$. Il en calcule les premières décimales et montre son rôle dans toute l'analyse.`,
        image: {
          src: '/images/historique/euler.jpg',
          alt: 'Portrait de Leonhard Euler',
          caption: 'Leonhard Euler (1707–1783), portrait attribué à Jakob Emanuel Handmann, vers 1753.',
        },
      },
    ],
  },
]
