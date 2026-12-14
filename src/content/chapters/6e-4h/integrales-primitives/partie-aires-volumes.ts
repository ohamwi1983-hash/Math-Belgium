import type { ChapterSection } from '../../../types'

/**
 * 6e (4h) — Intégrales et primitives, partie « Aires et volumes » (points 9 à 11).
 * Manuel 4h, synthèses 9 à 11 (aire entre une courbe, Ox et deux verticales ; aire entre deux courbes ; volume d'un
 * solide de révolution comme limite d'une somme de cylindres), exploration 5, exercices 5, 6, 19 à 25 et 34 à 38
 * (repris avec d'autres nombres ; l'exercice 21, Archimède, est gardé : c'est un classique).
 * Aucune démonstration : le manuel n'en donne pas dans ces synthèses (la formule des volumes est expliquée par la
 * somme de cylindres, dans le texte du point). Ex. 37 : la tour de refroidissement n'est pas un vrai
 * « hyperboloïde de révolution » (forme « en col ») — le mot n'est jamais écrit.
 * Allégé depuis `6e-6h/primitives-integrales` : ni aire de plus de deux courbes (point de bascule), ni méthode des
 * rondelles, ni aire du disque ou tronc de cône démontrés, ni longueur d'un arc. Ateliers repris tels quels :
 * `aire-signee-widget`, `solide-revolution-widget`.
 * Cartes : 64gen23, 64gen22, 64gen24, 64gen25. Nombres recalculés : `scratchpad/6e4h/ch2/cours/calculs.py`.
 */

const R = String.raw

export const sectionsAiresVolumes: ChapterSection[] = [
  {
    id: 'aire-courbe',
    number: 9,
    title: 'Comment calculer l’aire entre une courbe, l’axe Ox et deux verticales ?',
    kicker: 'f ≥ 0 : aire = ∫ₐᵇ f(x) dx ; f ≤ 0 : aire = −∫ₐᵇ f(x) dx ; découper aux racines',
    titreCourt: 'Aire sous une courbe',
    partie: 'Aires et volumes',
    essentiel: [
      R`Si $f(x) \geq 0$ sur $[a\,;b]$, l'aire vaut $\mathcal{A} = \int_a^b f(x)\,dx$. Si $f(x) \leq 0$ sur $[a\,;b]$, elle vaut $\mathcal{A} = -\int_a^b f(x)\,dx$.`,
      R`Si $f$ change de signe, on découpe $[a\,;b]$ aux racines de $f$ et on additionne les aires des morceaux.`,
    ],
    enTroisPhrases: [
      R`Une aire est toujours positive, une intégrale pas toujours.`,
      R`Sous l'axe, on prend l'opposé de l'intégrale.`,
      R`Si la courbe traverse l'axe, on découpe aux racines et on additionne les aires.`,
    ],
    cartes: [
      { question: R`Aire sous $y = x^2 + 1$ entre $x = -1$ et $x = 2$ ?`, reponse: R`$\left[\dfrac{x^3}{3} + x\right]_{-1}^{2} = \dfrac{14}{3} - \left(-\dfrac{4}{3}\right) = 6$.` },
      { question: R`Aire entre $y = x^2 - 1$, l'axe et $x = 0$, $x = 2$ ?`, reponse: R`On découpe en 1 : $\dfrac{2}{3} + \dfrac{4}{3} = 2$, alors que l'intégrale vaut $\dfrac{2}{3}$.` },
      { question: R`$\int_0^{2\pi} \sin x\,dx = 0$. L'aire entre la courbe de sin et l'axe sur $[0\,;2\pi]$ vaut-elle 0 ?`, reponse: R`Non : elle vaut $2 + 2 = 4$.` },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`On colore la partie du plan limitée par la courbe de $f$, l'axe $Ox$ et les droites $x = a$ et $x = b$. On note $\mathcal{A}$ son aire. L'**unité d'aire** est l'aire du rectangle construit sur les unités des deux axes. Une aire est **toujours positive** ; une intégrale, elle, compte en négatif ce qui est sous l'axe (point [[#proprietes]]).`,
      },
      {
        kind: 'definition',
        label: 'Aire entre une courbe, l’axe Ox et deux verticales',
        items: [
          R`Si $f(x) \geq 0$ sur $[a\,;b]$, alors $\mathcal{A} = \int_a^b f(x)\,dx$.`,
          R`Si $f(x) \leq 0$ sur $[a\,;b]$, alors $\mathcal{A} = -\int_a^b f(x)\,dx$.`,
        ],
      },
      {
        kind: 'methode',
        label: 'Méthode — calculer une aire sous une courbe',
        items: [
          R`Cherche les racines de $f$ dans $[a\,;b]$ et le signe de $f$ entre elles. Un croquis aide beaucoup.`,
          R`Découpe $[a\,;b]$ aux racines. Sur chaque morceau, calcule l'intégrale.`,
          R`Additionne les aires des morceaux : l'intégrale si $f$ est positive, son opposé si $f$ est négative.`,
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — une courbe au-dessus de l’axe',
        blocks: [
          { kind: 'para', text: R`Calcule l'aire sous la parabole $y = -x^2 + 6x - 5$, au-dessus de l'axe $Ox$.` },
          { kind: 'para', text: R`**Racines** : $-x^2 + 6x - 5 = -(x - 1)(x - 5)$ s'annule en 1 et en 5. Entre les deux, la parabole est au-dessus de l'axe.` },
          { kind: 'para', text: R`$\mathcal{A} = \int_1^5 (-x^2 + 6x - 5)\,dx$ $= \left[-\dfrac{x^3}{3} + 3x^2 - 5x\right]_1^5$.` },
          { kind: 'para', text: R`$= \left(-\dfrac{125}{3} + 75 - 25\right)$ $ {}- \left(-\dfrac{1}{3} + 3 - 5\right)$ $= \dfrac{25}{3} - \left(-\dfrac{7}{3}\right) = \dfrac{32}{3}$ unités d'aire.` },
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — une courbe qui traverse l’axe',
        blocks: [
          { kind: 'para', text: R`Calcule l'aire entre la courbe $y = x^2 - 1$, l'axe $Ox$ et les droites $x = 0$ et $x = 2$.` },
          { kind: 'para', text: R`**Signe** : $x^2 - 1$ s'annule en 1. Elle est négative sur $[0\,;1]$ et positive sur $[1\,;2]$.` },
          { kind: 'para', text: R`$\int_0^1 (x^2 - 1)\,dx = \left[\dfrac{x^3}{3} - x\right]_0^1 = -\dfrac{2}{3}$ : l'aire de ce morceau vaut $\dfrac{2}{3}$.` },
          { kind: 'para', text: R`$\int_1^2 (x^2 - 1)\,dx$ $= \left(\dfrac{8}{3} - 2\right) - \left(\dfrac{1}{3} - 1\right) = \dfrac{4}{3}$.` },
          { kind: 'para', text: R`$\mathcal{A} = \dfrac{2}{3} + \dfrac{4}{3} = 2$ unités d'aire. L'intégrale sur tout $[0\,;2]$, elle, vaut $-\dfrac{2}{3} + \dfrac{4}{3} = \dfrac{2}{3}$ : ce n'est pas l'aire.` },
        ],
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'curvePlot',
          curves: [{ fn: (x) => x * x - 1, tone: 'accent', xMin: -0.6, xMax: 2.2 }],
          xMin: -0.8,
          xMax: 2.5,
          xTicks: [1, 2],
          yTicks: [-1, 1, 2, 3],
          fixedYRange: { min: -1.6, max: 3.6 },
          grid: true,
          shadedRegions: [
            { from: 0, to: 1, upper: () => 0, lower: (x) => x * x - 1, tone: 'bad' },
            { from: 1, to: 2, upper: (x) => x * x - 1, tone: 'good' },
          ],
          textLabels: [
            { x: 0.45, y: -0.45, text: '2/3', tone: 'bad', anchor: 'middle' },
            { x: 1.75, y: 0.7, text: '4/3', tone: 'good', anchor: 'middle' },
          ],
          xAxisLabel: 'x',
          yAxisLabel: 'y',
          caption: R`Le morceau sous l'axe (en rouge) a une aire de $\dfrac{2}{3}$, celui au-dessus (en vert) de $\dfrac{4}{3}$. L'aire totale vaut 2.`,
        },
      },
      {
        kind: 'piege',
        text: R`Si $f$ change de signe sur $[a\,;b]$, ne calcule jamais une seule intégrale de $a$ à $b$. Les morceaux sous l'axe et au-dessus s'annuleraient en partie. Découpe d'abord aux racines.`,
      },
      {
        kind: 'atelier',
        tag: 'aire-signee-widget',
        label: 'Manipule toi-même — intégrale ou aire ?',
        caption:
          'Règle les bornes a et b. L’intégrale additionne les parties vertes (au-dessus de l’axe) et retire les rouges. L’aire, elle, additionne toujours des valeurs positives. Dès que f change de signe entre a et b, les deux nombres diffèrent.',
      },
      {
        kind: 'application',
        titre: 'L’énergie produite par des panneaux solaires',
        domaines: ['Énergie', 'Physique'],
        image: {
          src: '/images/application/panneaux-solaires.jpg',
          alt: 'Panneaux solaires sur un toit',
          caption: 'Panneaux solaires sur un toit. Photo : Pujanak, domaine public, via Wikimedia Commons.',
        },
        illustrations: [
          {
            kind: 'curvePlot',
            curves: [{ fn: (t) => 0.05 * t * (12 - t), tone: 'accent', xMin: 0, xMax: 12 }],
            xMin: -0.8,
            xMax: 13,
            xTicks: [0, 3, 6, 9, 12],
            xTickLabels: { 0: '6 h', 3: '9 h', 6: '12 h', 9: '15 h', 12: '18 h' },
            yTicks: [0.5, 1, 1.5],
            yTickLabels: { 0.5: '0,5', 1: '1', 1.5: '1,5' },
            fixedYRange: { min: -0.15, max: 2.1 },
            grid: true,
            shadedRegions: [{ from: 0, to: 12, upper: (t) => 0.05 * t * (12 - t), tone: 'good' }],
            textLabels: [{ x: 6, y: 0.6, text: '14,4 kWh', tone: 'ink', anchor: 'middle' }],
            xAxisLabel: 'heure',
            yAxisLabel: 'kW',
            caption: R`La puissance des panneaux au fil de la journée. L'aire sous la courbe est l'énergie produite : 14,4 kWh.`,
          },
        ],
        text: R`Des panneaux solaires produisent une **puissance** $P(t)$, en kilowatts, qui change au cours de la journée. L'énergie produite, en kilowattheures, est l'aire sous la courbe de la puissance. Par une journée claire, on peut modéliser $P(t) = 0{,}05(t - 6)(18 - t)$, de 6 h à 18 h. Alors $\int_6^{18} 0{,}05(t - 6)(18 - t)\,dt = 14{,}4$ kWh. C'est ce que calculent les onduleurs des installations : ils additionnent la puissance mesurée, minute après minute.`,
      },
      {
        kind: 'entrainement',
        title: 'Calcul d’aires par intégrale',
        generatorId: '64gen22',
        description: ['Calcule l’aire entre une courbe et l’axe Ox : cherche les racines, découpe là où la courbe change de signe, puis additionne les aires.'],
        chantier: '6e-4h',
        whereLabel: '6e (4h) → « 2. Intégrales et primitives »',
      },
    ],
  },
  {
    id: 'aire-deux-courbes',
    number: 10,
    title: 'Comment calculer l’aire entre les graphiques de deux fonctions ?',
    kicker: 'f ≥ g sur [a ; b] : aire = ∫ₐᵇ (f(x) − g(x)) dx',
    titreCourt: 'Aire entre deux courbes',
    partie: 'Aires et volumes',
    essentiel: [
      R`Si $f(x) \geq g(x)$ sur $[a\,;b]$, l'aire entre les deux courbes et les droites $x = a$ et $x = b$ vaut $\mathcal{A} = \int_a^b \big(f(x) - g(x)\big)\,dx$.`,
      R`On cherche d'abord les points d'intersection des deux courbes : ils donnent souvent les bornes, ou les endroits où il faut découper.`,
    ],
    enTroisPhrases: [
      R`L'aire entre deux courbes se calcule avec une seule intégrale.`,
      R`On intègre « courbe du haut moins courbe du bas ».`,
      R`Si les courbes se croisent, on découpe à leurs points d'intersection.`,
    ],
    cartes: [
      { question: R`Aire entre $y = \sqrt{x}$ et $y = x^2$ sur $[0\,;1]$ ?`, reponse: R`$\int_0^1 (\sqrt{x} - x^2)\,dx = \dfrac{2}{3} - \dfrac{1}{3} = \dfrac{1}{3}$.` },
      { question: R`Aire entre $y = 4 - x^2$ et $y = x + 2$ ?`, reponse: R`Les courbes se coupent en $-2$ et en $1$ : $\int_{-2}^{1} (2 - x - x^2)\,dx = \dfrac{9}{2}$.` },
      { question: R`Aire entre $y = x^2$ et $y = 4$ ?`, reponse: R`$\int_{-2}^{2} (4 - x^2)\,dx = \dfrac{32}{3}$.` },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`On colore la partie du plan limitée par les graphiques de deux fonctions $f$ et $g$, et par les droites $x = a$ et $x = b$. Sur $[a\,;b]$, la courbe de $f$ est au-dessus de celle de $g$.`,
      },
      {
        kind: 'definition',
        label: 'Aire entre deux courbes',
        items: [R`Si $f(x) \geq g(x)$ sur $[a\,;b]$, alors $\mathcal{A} = \int_a^b \big(f(x) - g(x)\big)\,dx$.`],
      },
      {
        kind: 'intuition',
        label: 'Pourquoi « haut moins bas » ?',
        text: R`Découpe la surface en bandes verticales très fines. Chaque bande a pour hauteur la distance entre les deux courbes : $f(x) - g(x)$. Additionner ces bandes, c'est intégrer $f(x) - g(x)$. Ça marche même si les courbes passent sous l'axe : seule la distance entre elles compte.`,
      },
      {
        kind: 'methode',
        label: 'Méthode — aire entre deux courbes',
        items: [
          R`Cherche les points d'intersection : résous $f(x) = g(x)$.`,
          R`Sur chaque morceau, repère la courbe du haut. Calcule l'intégrale de « haut moins bas ».`,
          R`Additionne les aires des morceaux.`,
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — une parabole et une droite',
        blocks: [
          { kind: 'para', text: R`Calcule l'aire de la surface limitée par la parabole $y = 4 - x^2$ et la droite $y = x + 2$.` },
          { kind: 'para', text: R`**Intersections** : $4 - x^2 = x + 2$ donne $x^2 + x - 2 = 0$, donc $x = -2$ ou $x = 1$. Entre les deux, la parabole est au-dessus (en $x = 0$ : $4 > 2$).` },
          { kind: 'para', text: R`$\mathcal{A} = \int_{-2}^{1} \big(4 - x^2 - (x + 2)\big)\,dx$ $= \int_{-2}^{1} (2 - x - x^2)\,dx$.` },
          { kind: 'para', text: R`$= \left[2x - \dfrac{x^2}{2} - \dfrac{x^3}{3}\right]_{-2}^{1} = \dfrac{7}{6} - \left(-\dfrac{10}{3}\right)$ $= \dfrac{9}{2}$ unités d'aire.` },
        ],
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: (x) => 4 - x * x, tone: 'accent', xMin: -2.6, xMax: 2.2 },
            { fn: (x) => x + 2, tone: 'good', xMin: -2.8, xMax: 2.2 },
          ],
          xMin: -3,
          xMax: 2.5,
          xTicks: [-2, -1, 1, 2],
          yTicks: [-1, 1, 2, 3, 4],
          fixedYRange: { min: -1.6, max: 4.8 },
          grid: true,
          shadedRegions: [{ from: -2, to: 1, upper: (x) => 4 - x * x, lower: (x) => x + 2, tone: 'accent' }],
          points: [
            { x: -2, y: 0, label: '', tone: 'bad' },
            { x: 1, y: 3, label: '', tone: 'bad' },
          ],
          textLabels: [
            { x: -1.25, y: 4.3, text: 'y = 4 − x²', tone: 'accent', anchor: 'end' },
            { x: 2.4, y: 3.3, text: 'y = x + 2', tone: 'good', anchor: 'end' },
          ],
          xAxisLabel: 'x',
          yAxisLabel: 'y',
          caption: R`La surface entre la parabole et la droite, de leur point commun $(-2\,;0)$ à leur point commun $(1\,;3)$ : son aire vaut $\dfrac{9}{2}$.`,
        },
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — Archimède et les trois aires égales',
        blocks: [
          { kind: 'para', text: R`Dans un carré de côté 1, les courbes $y = x^2$ et $y = \sqrt{x}$ joignent deux sommets opposés. Vérifie qu'elles partagent le carré en trois parties de même aire.` },
          { kind: 'para', text: R`**Sous** $\boldsymbol{y = x^2}$ : $\int_0^1 x^2\,dx = \dfrac{1}{3}$.` },
          { kind: 'para', text: R`**Entre les deux courbes** ($\sqrt{x} \geq x^2$ sur $[0\,;1]$) : $\int_0^1 (\sqrt{x} - x^2)\,dx = \left[\dfrac{2}{3}x\sqrt{x} - \dfrac{x^3}{3}\right]_0^1$ $= \dfrac{1}{3}$.` },
          { kind: 'para', text: R`**Au-dessus de** $\boldsymbol{y = \sqrt{x}}$ : $1 - \int_0^1 \sqrt{x}\,dx = 1 - \dfrac{2}{3} = \dfrac{1}{3}$. Les trois aires valent bien $\dfrac{1}{3}$.` },
        ],
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: (x) => x * x, tone: 'accent', xMin: 0, xMax: 1 },
            { fn: (x) => Math.sqrt(Math.max(0, x)), tone: 'good', xMin: 0, xMax: 1 },
          ],
          xMin: -0.1,
          xMax: 1.15,
          xTicks: [1],
          yTicks: [1],
          fixedYRange: { min: -0.1, max: 1.15 },
          shadedRegions: [
            { from: 0, to: 1, upper: (x) => x * x, tone: 'accent' },
            { from: 0, to: 1, upper: (x) => Math.sqrt(Math.max(0, x)), lower: (x) => x * x, tone: 'good' },
            { from: 0, to: 1, upper: () => 1, lower: (x) => Math.sqrt(Math.max(0, x)), tone: 'bad' },
          ],
          textLabels: [
            { x: 0.2, y: 0.82, text: '1/3', tone: 'ink', anchor: 'middle' },
            { x: 0.5, y: 0.47, text: '1/3', tone: 'ink', anchor: 'middle' },
            { x: 0.8, y: 0.16, text: '1/3', tone: 'ink', anchor: 'middle' },
          ],
          xAxisLabel: 'x',
          yAxisLabel: 'y',
          caption: R`Les courbes $y = x^2$ et $y = \sqrt{x}$ partagent le carré en trois parties d'aire $\dfrac{1}{3}$.`,
        },
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — deux courbes qui se croisent trois fois',
        blocks: [
          { kind: 'para', text: R`Calcule l'aire de la surface limitée par les courbes $y = x^3$ et $y = x$.` },
          { kind: 'para', text: R`**Intersections** : $x^3 = x$ donne $x(x^2 - 1) = 0$, donc $x = -1$, $0$ ou $1$. Sur $[-1\,;0]$, $x^3 \geq x$ ; sur $[0\,;1]$, $x \geq x^3$.` },
          { kind: 'para', text: R`$\mathcal{A} = \int_{-1}^{0} (x^3 - x)\,dx + \int_0^1 (x - x^3)\,dx$ $= \dfrac{1}{4} + \dfrac{1}{4} = \dfrac{1}{2}$.` },
          { kind: 'para', text: R`Attention : $\int_{-1}^{1} (x^3 - x)\,dx = 0$. Sans découper, on aurait trouvé une aire nulle !` },
        ],
      },
      {
        kind: 'piege',
        text: R`Repère toujours la courbe du haut **sur chaque morceau** avant d'intégrer. Si les courbes se croisent entre $a$ et $b$, « haut » et « bas » échangent leurs rôles : il faut découper au point d'intersection.`,
      },
      {
        kind: 'historique',
        titre: 'Archimède et l’aire d’un morceau de parabole',
        text: R`Au 3e siècle avant notre ère, le savant grec **Archimède** calcule l'aire d'une surface limitée par une parabole et une droite. Il montre qu'elle vaut les $\dfrac{4}{3}$ de l'aire d'un triangle bien choisi placé à l'intérieur. Sa méthode remplit la surface de triangles de plus en plus petits, puis additionne leurs aires. C'est déjà l'idée d'une somme de morceaux de plus en plus nombreux, presque 2 000 ans avant le calcul intégral.`,
        image: {
          src: '/images/historique/archimedes.jpg',
          alt: 'Archimède pensif, peinture de Domenico Fetti',
          caption: 'Archimède pensif, par Domenico Fetti, 1620 (représentation posthume : aucun portrait contemporain d’Archimède n’existe).',
        },
      },
      {
        kind: 'entrainement',
        title: 'Calcul d’aires par intégrale',
        generatorId: '64gen22',
        description: ['Calcule l’aire sous une courbe ou entre deux courbes : cherche les racines ou les points d’intersection, découpe si besoin, puis additionne les aires.'],
        chantier: '6e-4h',
        whereLabel: '6e (4h) → « 2. Intégrales et primitives »',
      },
    ],
  },
  {
    id: 'volumes',
    number: 11,
    title: 'Comment calculer le volume d’un solide de révolution ?',
    kicker: 'une somme de cylindres fins : V = π ∫ₐᵇ (f(x))² dx',
    titreCourt: 'Volumes de révolution',
    partie: 'Aires et volumes',
    essentiel: [
      R`Un **solide de révolution** est engendré par la rotation d'une surface plane autour d'un axe.`,
      R`En tournant autour de l'axe $Ox$, la surface limitée par $y = f(x)$, l'axe $Ox$ et les droites $x = a$ et $x = b$ engendre un solide de volume $V = \pi \int_a^b \big(f(x)\big)^2\,dx$.`,
    ],
    enTroisPhrases: [
      R`On fait tourner une surface autour de l'axe $Ox$ : on obtient un solide.`,
      R`On le découpe en cylindres très fins de rayon $f(x)$.`,
      R`Son volume vaut $\pi \int_a^b \big(f(x)\big)^2\,dx$ : n'oublie ni $\pi$, ni le carré.`,
    ],
    cartes: [
      { question: R`Volume engendré par $y = x$ sur $[0\,;3]$, autour de $Ox$ ?`, reponse: R`$\pi\int_0^3 x^2\,dx = 9\pi$ : un cône de rayon 3 et de hauteur 3.` },
      { question: R`Volume engendré par $y = \sqrt{x}$ sur $[0\,;4]$ ?`, reponse: R`$\pi\int_0^4 x\,dx = 8\pi$.` },
      { question: R`Comment retrouver le volume d'une boule de rayon $R$ ?`, reponse: R`On fait tourner $y = \sqrt{R^2 - x^2}$ sur $[-R\,;R]$ : $\pi\int_{-R}^{R} (R^2 - x^2)\,dx = \dfrac{4}{3}\pi R^3$.` },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`Un **solide de révolution** est un solide engendré par la rotation d'une surface plane autour d'un axe. Certains te sont familiers : le cylindre, le cône et la boule.`,
      },
      {
        kind: 'para',
        text: R`Prends la surface limitée par la courbe $y = f(x)$, l'axe $Ox$ et les droites $x = a$ et $x = b$. Fais-la tourner autour de l'axe $Ox$. Chaque point de la courbe d'abscisse $x_i$ décrit un cercle de rayon $f(x_i)$.`,
      },
      {
        kind: 'intuition',
        label: 'Des tranches comme un saucisson',
        text: R`Coupe le solide en tranches très fines, perpendiculaires à l'axe $Ox$. Chaque tranche ressemble à un petit cylindre, comme une tranche de saucisson. Elle naît de la rotation d'un rectangle de base $\Delta x$ et de hauteur $f(x_i)$.`,
      },
      {
        kind: 'illustrationGroup',
        items: [
          {
            kind: 'curvePlot',
            curves: [{ fn: (x) => 1.2 + 0.8 * Math.sin(0.9 * x), tone: 'accent', xMin: -0.2, xMax: 4.4 }],
            xMin: -0.4,
            xMax: 4.6,
            xTicks: [0.4, 4],
            xTickLabels: { 0.4: 'a', 4: 'b' },
            yTicks: [],
            fixedYRange: { min: -0.3, max: 2.4 },
            shadedRegions: Array.from({ length: 9 }, (_, i) => {
              const g = 0.4 + i * 0.4
              const h = 1.2 + 0.8 * Math.sin(0.9 * (g + 0.2))
              return { from: g, to: g + 0.4, upper: () => h, tone: 'good' as const }
            }),
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption: R`Des rectangles de largeur $\Delta x$ et de hauteur $f(x_i)$ sous la courbe.`,
          },
          {
            kind: 'solidRevolution',
            variant: 'cone',
            outerRadius: 3,
            startLabel: 'x = a',
            endLabel: 'x = b',
            midLabel: 'tranche',
            caption: 'En tournant autour de l’axe Ox, chaque rectangle devient un cylindre fin, de rayon f(xᵢ) et d’épaisseur Δx.',
          },
        ],
      },
      {
        kind: 'para',
        text: R`Le volume d'un petit cylindre vaut $\pi \big(f(x_i)\big)^2 \cdot \Delta x$ : l'aire du disque, fois l'épaisseur. Le volume du solide est la limite de la somme de ces volumes quand le nombre de cylindres augmente sans fin.`,
      },
      {
        kind: 'para',
        text: R`$V$ $= \lim\limits_{n \to +\infty} \Big(\pi\big(f(x_1)\big)^2 \Delta x + \ldots$ $ {}+ \pi\big(f(x_n)\big)^2 \Delta x\Big)$. Cette limite est une intégrale.`,
      },
      {
        kind: 'definition',
        label: 'Volume d’un solide de révolution',
        items: [R`Prends la surface limitée par $y = f(x)$, l'axe $Ox$ et les droites $x = a$ et $x = b$. Sa rotation autour de l'axe $Ox$ engendre un solide de volume $V = \pi \int_a^b \big(f(x)\big)^2\,dx$.`],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — retrouver le volume d’un cône',
        blocks: [
          { kind: 'para', text: R`Un cône de rayon $R$ et de hauteur $h$ naît de la rotation du segment $y = \dfrac{R}{h}x$, pour $x$ de 0 à $h$.` },
          { kind: 'para', text: R`$V = \pi \int_0^h \left(\dfrac{R}{h}x\right)^2 dx = \pi\dfrac{R^2}{h^2} \int_0^h x^2\,dx$ $= \pi\dfrac{R^2}{h^2} \cdot \dfrac{h^3}{3}$.` },
          { kind: 'para', text: R`$V = \dfrac{\pi R^2 h}{3}$ : c'est la formule connue en géométrie. Par exemple, $y = x$ sur $[0\,;3]$ donne un cône de volume $9\pi$.` },
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — retrouver le volume d’une boule',
        blocks: [
          { kind: 'para', text: R`Une boule de rayon $R$ naît de la rotation du demi-cercle $y = \sqrt{R^2 - x^2}$, pour $x$ de $-R$ à $R$. Le carré fait disparaître la racine : $\big(f(x)\big)^2 = R^2 - x^2$.` },
          { kind: 'para', text: R`$V = \pi \int_{-R}^{R} (R^2 - x^2)\,dx$ $= \pi\left[R^2x - \dfrac{x^3}{3}\right]_{-R}^{R}$ $= \pi\left(\dfrac{2R^3}{3} + \dfrac{2R^3}{3}\right) = \dfrac{4}{3}\pi R^3$.` },
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — un réservoir sphérique rempli en partie',
        blocks: [
          { kind: 'para', text: R`Un réservoir a la forme d'une boule de rayon 5 m. L'eau y monte jusqu'à 3 m du fond. Quel volume d'eau contient-il ?` },
          { kind: 'para', text: R`On couche la boule le long de l'axe $Ox$ : elle naît de $y = \sqrt{25 - x^2}$ sur $[-5\,;5]$. Le fond est en $x = -5$, la surface de l'eau en $x = -2$.` },
          { kind: 'para', text: R`$V = \pi \int_{-5}^{-2} (25 - x^2)\,dx$ $= \pi\left[25x - \dfrac{x^3}{3}\right]_{-5}^{-2}$ $= \pi\left(-\dfrac{142}{3} + \dfrac{250}{3}\right) = 36\pi \approx 113{,}1$ m³.` },
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — un paraboloïde dans son cylindre',
        blocks: [
          { kind: 'para', text: R`On fait tourner $y = 2\sqrt{x}$ sur $[0\,;4]$ autour de $Ox$. On obtient un **paraboloïde**, la forme d'un bol pointu. Compare son volume à celui du cylindre de rayon 4 et de hauteur 4.` },
          { kind: 'para', text: R`$V = \pi \int_0^4 (2\sqrt{x})^2\,dx = \pi \int_0^4 4x\,dx$ $= \pi\big[2x^2\big]_0^4 = 32\pi$.` },
          { kind: 'para', text: R`Le cylindre a pour volume $\pi \cdot 4^2 \cdot 4 = 64\pi$. Le paraboloïde occupe exactement la moitié du cylindre.` },
        ],
      },
      {
        kind: 'piege',
        text: R`N'oublie ni le facteur $\pi$, ni le **carré** : c'est $\big(f(x)\big)^2$ qu'on intègre, pas $f(x)$. Et pour un objet creux, comme un pot, calcule le volume total puis retire le volume du creux.`,
      },
      {
        kind: 'atelier',
        tag: 'solide-revolution-widget',
        // Le manuel 4h ne fait tourner qu'une courbe : pas de préréglage « Rondelle » (deux courbes).
        attributs: { 'sans-rondelle': true },
        label: 'Manipule toi-même — fais tourner la surface',
        caption:
          'Fais tourner la surface autour de l’axe des abscisses. Chaque tranche verticale devient un disque de rayon f(x). Déplace x pour voir l’aire de la tranche : le volume est la somme de toutes ces tranches. Les réglages tout prêts retrouvent le cône et la boule.',
      },
      {
        kind: 'historique',
        titre: 'Kepler et les tonneaux de vin',
        text: R`En 1613, **Johannes Kepler** achète du vin pour son mariage. Le marchand mesure chaque tonneau avec une simple baguette, plongée en biais par le trou du tonneau. Intrigué, Kepler publie en 1615 un livre sur le volume des tonneaux. Il y découpe des solides de révolution en une infinité de tranches très fines. C'est l'idée de ce point, un demi-siècle avant Newton et Leibniz.`,
        image: {
          src: '/images/historique/kepler.jpg',
          alt: 'Portrait de Johannes Kepler',
          caption: 'Johannes Kepler (1571–1630), portrait d’après un original de 1620.',
        },
      },
      {
        kind: 'application',
        titre: 'Le volume d’une pièce tournée sur un tour',
        domaines: ['Fabrication', 'Ingénierie'],
        image: {
          src: '/images/application/tour-bois.jpg',
          alt: 'Artisan tournant une pièce de bois sur un tour, Gujarat',
          caption: 'Tournage sur bois, Gujarat (Inde), vers 1870. Domaine public (CC0), via Wikimedia Commons / Getty Museum.',
        },
        text: R`Un tour est une machine qui fait tourner un bloc de bois ou de métal autour d'un axe. Un outil enlève de la matière en suivant un profil : un pied de table, un pion d'échecs, une pièce de moteur. Ce profil est une courbe $y = f(x)$, et la pièce est un solide de révolution. Pour connaître la quantité de matière ou la masse de la pièce, on calcule $V = \pi\int_a^b \big(f(x)\big)^2\,dx$. Il suffit ensuite de multiplier par la masse d'un centimètre cube du matériau.`,
      },
      {
        kind: 'entrainement',
        title: 'Volumes de révolution',
        generatorId: '64gen24',
        description: ['Calcule le volume d’un solide engendré par la rotation d’une surface autour de l’axe Ox, avec la formule V = π ∫ f(x)² dx.'],
        chantier: '6e-4h',
        whereLabel: '6e (4h) → « 2. Intégrales et primitives »',
      },
      {
        kind: 'entrainement',
        title: 'Contenance d’objets de révolution',
        generatorId: '64gen25',
        description: ['Un verre ou un gobelet a la forme d’un solide de révolution. Calcule ce qu’il peut contenir, puis trouve la hauteur du liquide.'],
        chantier: '6e-4h',
        whereLabel: '6e (4h) → « 2. Intégrales et primitives »',
      },
    ],
  },
]
