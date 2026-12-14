import type { ChapterSection } from '../../../types'

/**
 * 6e (4h) — Fonctions exponentielles et logarithmes, partie « Le pont : la réciproque » (points 1 et 2).
 * Manuel 4h, synthèses 1 et 2 (réciproque d'une fonction, fonction injective), exploration 1, exercice 1.
 * Allégé depuis `6e-6h/fonctions-reciproques-cyclometriques` (point 1) : ni surjective ni bijective, ni dérivée d'une
 * réciproque, ni homographique, ni arcfonctions — le manuel 4h ne les fait pas. Aucune démonstration (le manuel n'en
 * donne pas dans ces deux synthèses). Carte : 64gen1. Nombres recalculés : `scratchpad/6e4h/cours/calculs.py`.
 */

const R = String.raw

export const sectionsReciproque: ChapterSection[] = [
  {
    id: 'reciproque',
    number: 1,
    title: "La réciproque d'une fonction",
    kicker: 'défaire ce que fait une fonction : permuter x et y',
    titreCourt: 'Réciproque',
    partie: 'Le pont : la réciproque',
    essentiel: [
      R`La **réciproque** de $f$ fait le trajet inverse : à un nombre $x$ de l'image de $f$, elle associe le ou les $y$ tels que $f(y) = x$.`,
      R`Pour trouver son expression : écris $y = f(x)$, permute $x$ et $y$, puis isole $y$.`,
      R`Dans un repère orthonormé, le graphique de $f$ et celui de sa réciproque sont symétriques par rapport à la droite $y = x$.`,
    ],
    enTroisPhrases: [
      R`Une réciproque défait ce que fait une fonction.`,
      R`Pour la trouver, écris $y = f(x)$, permute $x$ et $y$, puis isole $y$.`,
      R`Son graphique est le symétrique de celui de $f$ par rapport à $y = x$.`,
    ],
    cartes: [
      { question: R`$f(x) = \dfrac{5}{x-1}$ : que vaut $f^{-1}(x)$ ?`, reponse: R`$f^{-1}(x) = 1 + \dfrac{5}{x}$.` },
      { question: R`Le point $(2\,;7)$ est sur le graphique de $f$. Quel point est sur celui de sa réciproque ?`, reponse: R`Le point $(7\,;2)$ : on permute les deux coordonnées.` },
      { question: R`$f^{-1}(x)$ est-il égal à $\dfrac{1}{f(x)}$ ?`, reponse: R`Non. $f^{-1}$ défait $f$ ; $\dfrac{1}{f(x)}$ est seulement l'inverse du nombre $f(x)$.` },
      { question: R`Quelle est la réciproque de $x \mapsto x^2$ sur $\mathbb{R}$ ?`, reponse: R`La relation $y = \pm\sqrt{x}$ : deux valeurs pour un même $x > 0$, donc ce n'est pas une fonction.` },
    ],
    blocks: [
      {
        kind: 'intuition',
        label: 'La machine qui défait',
        text: R`Une fonction $f$, c'est une machine : tu entres $x$, elle ressort $f(x)$. Sa réciproque est une deuxième machine qui fait le trajet **inverse**. Tu lui donnes $f(x)$, elle te rend $x$. Pense à une clé qui ferme un cadenas et à la même clé tournée dans l'autre sens.`,
      },
      {
        kind: 'para',
        text: R`Un exemple de tous les jours. Imagine qu'un euro vaut $1{,}2$ dollar. La fonction $f(x) = 1{,}2x$ convertit $x$ euros en dollars. Pour faire le trajet inverse, des dollars vers les euros, on divise par $1{,}2$ : $g(x) = \dfrac{x}{1{,}2}$. La fonction $g$ défait ce que fait $f$ : $g$ est la **réciproque** de $f$.`,
      },
      {
        kind: 'operationChain',
        direction: 'forward',
        nodes: [R`$x$ euros`, R`$1{,}2x$ dollars`, R`$x$ euros`],
        operations: ['× 1,2', '÷ 1,2'],
      },
      {
        kind: 'definition',
        label: 'Réciproque d’une fonction — définition',
        items: [
          R`Prends une fonction $f$ de $\mathbb{R}$ dans $\mathbb{R}$. Sa **relation réciproque** part de chaque réel $x$ de l'image de $f$. Elle lui associe le ou les réels $y$ tels que $f(y) = x$.`,
          R`Cette relation n'est pas toujours une fonction. Quand elle en est une, on l'appelle **fonction réciproque** de $f$ et on la note $f^{-1}$.`,
        ],
      },
      {
        kind: 'piege',
        text: R`La notation $f^{-1}$ ressemble à un exposant, mais ce n'en est pas un. $f^{-1}(x)$ et $\dfrac{1}{f(x)}$ sont deux choses différentes. Pour $f(x) = \dfrac{5}{x-1}$, tu vas voir que $f^{-1}(x) = 1 + \dfrac{5}{x}$, alors que $\dfrac{1}{f(x)} = \dfrac{x-1}{5}$.`,
      },
      { kind: 'subheading', text: 'Trouver l’expression de la réciproque' },
      {
        kind: 'methode',
        label: 'Méthode — permuter x et y',
        items: [
          R`Écris la fonction sous la forme $y = f(x)$.`,
          R`Permute $x$ et $y$ : écris $x$ à la place de $y$, et $y$ à la place de $x$.`,
          R`Isole $y$ : tu obtiens l'expression de la réciproque.`,
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — la réciproque de 5 ⁄ (x − 1)',
        blocks: [
          { kind: 'para', text: R`On cherche la réciproque de la fonction $f$ définie par $y = \dfrac{5}{x-1}$.` },
          { kind: 'para', text: R`**Permuter.** On échange $x$ et $y$ : $x = \dfrac{5}{y-1}$.` },
          { kind: 'para', text: R`**Isoler** $y$. On multiplie par $y - 1$ : $x(y - 1) = 5$. On divise par $x$ : $y - 1 = \dfrac{5}{x}$. Donc $y = 1 + \dfrac{5}{x}$.` },
          { kind: 'para', text: R`Chaque $x$ non nul donne une seule valeur de $y$ : la réciproque est une fonction. On écrit $f^{-1}(x) = 1 + \dfrac{5}{x}$.` },
          { kind: 'para', text: R`**Contrôle.** $f(6) = \dfrac{5}{5} = 1$ et $f^{-1}(1) = 1 + 5 = 6$ : la réciproque nous ramène bien au départ.` },
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — la réciproque de x² n’est pas une fonction',
        blocks: [
          { kind: 'para', text: R`On cherche la réciproque de la fonction $f$ définie par $y = x^2$.` },
          { kind: 'para', text: R`**Permuter.** On échange $x$ et $y$ : $x = y^2$.` },
          { kind: 'para', text: R`**Isoler** $y$. Pour $x \geq 0$, deux nombres ont pour carré $x$ : $y = \sqrt{x}$ ou $y = -\sqrt{x}$. On écrit $y = \pm\sqrt{x}$.` },
          { kind: 'para', text: R`Pour $x = 4$, la relation donne deux valeurs : $2$ et $-2$. Une fonction ne donne jamais deux images à un même nombre. La réciproque de $x \mapsto x^2$ n'est donc **pas** une fonction. Le point [[#injective]] explique comment la réparer.` },
        ],
      },
      { kind: 'subheading', text: 'Le graphique de la réciproque' },
      {
        kind: 'para',
        text: R`Passer de $f$ à sa réciproque, c'est permuter $x$ et $y$. Sur le graphique, on échange l'abscisse et l'ordonnée de chaque point : le point $(a\,;b)$ de $f$ devient le point $(b\,;a)$. Prends un **repère orthonormé** : axes perpendiculaires et même unité sur les deux axes. Les deux graphiques y sont **symétriques** par rapport à la droite $y = x$.`,
      },
      {
        kind: 'intuition',
        label: 'Un miroir posé sur y = x',
        text: R`Pose un miroir le long de la droite $y = x$. Le reflet du graphique de $f$ dans ce miroir, c'est le graphique de sa réciproque. Retiens cette image : tu la retrouveras pour l'exponentielle et le logarithme, plus loin dans ce chapitre.`,
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: (x) => x, tone: 'faint' },
            { fn: (x) => 5 / (x - 1), tone: 'accent', xMin: -4, xMax: -0.25 },
            { fn: (x) => 5 / (x - 1), tone: 'accent', xMin: 1.84, xMax: 6 },
            { fn: (x) => 1 + 5 / x, tone: 'good', xMin: -4, xMax: -1.01 },
            { fn: (x) => 1 + 5 / x, tone: 'good', xMin: 1.01, xMax: 6 },
          ],
          xMin: -4,
          xMax: 6,
          xTicks: [-3, -2, -1, 1, 2, 3, 4, 5],
          yTicks: [-3, -2, -1, 1, 2, 3, 4, 5],
          fixedYRange: { min: -4, max: 6 },
          grid: true,
          verticalAsymptotes: [{ x: 1 }],
          horizontalAsymptotes: [{ y: 1 }],
          textLabels: [
            { x: 5.9, y: 5.4, text: 'y = x', tone: 'faint', anchor: 'end' },
            { x: 2.3, y: 4.6, text: 'f', tone: 'accent', anchor: 'start' },
            { x: 4.6, y: 2.6, text: 'f⁻¹', tone: 'good', anchor: 'start' },
          ],
          points: [
            { x: 6, y: 1, label: '(6 ; 1)', tone: 'accent', labelPos: 'below' },
            { x: 1, y: 6, label: '(1 ; 6)', tone: 'good', labelPos: 'right' },
          ],
          xAxisLabel: 'x',
          yAxisLabel: 'y',
          caption: R`En orange, $f(x) = \dfrac{5}{x-1}$. En vert, sa réciproque $f^{-1}(x) = 1 + \dfrac{5}{x}$. Les deux courbes sont symétriques par rapport à la droite $y = x$ (en gris). Le point $(6\,;1)$ de $f$ a pour reflet le point $(1\,;6)$ de $f^{-1}$.`,
        },
      },
      {
        kind: 'atelier',
        tag: 'reciproque-miroir-widget',
        label: 'Manipule toi-même — le miroir f / f⁻¹',
        caption:
          "Fais glisser le point sur f (en orange). Son reflet suit tout seul sur f⁻¹ (en vert), de l'autre côté de la " +
          'droite y = x. Passe d’une droite à une fonction cubique : le miroir marche pour les deux.',
      },
    ],
  },
  {
    id: 'injective',
    number: 2,
    title: 'Quand la réciproque est-elle une fonction ?',
    kicker: 'fonction injective, test de la droite horizontale, restriction du domaine',
    titreCourt: 'Fonction injective',
    partie: 'Le pont : la réciproque',
    essentiel: [
      R`$f$ est **injective** si deux réels différents de son domaine ont toujours des images différentes : $f(x_1) = f(x_2) \implies x_1 = x_2$.`,
      R`Sur un graphique : $f$ est injective si toute droite horizontale coupe sa courbe en un point au plus.`,
      R`Si $f$ est injective, sa réciproque est une fonction $f^{-1}$. Sinon, on peut **restreindre** son domaine : $x \mapsto x^2$ sur $\mathbb{R}^+$ a pour réciproque $\sqrt{x}$.`,
    ],
    enTroisPhrases: [
      R`Une fonction **injective** ne donne jamais la même image à deux nombres différents.`,
      R`Alors sa réciproque est une fonction ; on la note $f^{-1}$.`,
      R`Sinon, on garde un morceau du domaine où elle devient injective.`,
    ],
    cartes: [
      { question: R`$x \mapsto x^2$ est-elle injective sur $\mathbb{R}$ ?`, reponse: R`Non : $3$ et $-3$ ont la même image $9$.` },
      { question: R`Quelle est la réciproque de $x \mapsto x^3$ ?`, reponse: R`$x \mapsto \sqrt[3]{x}$, définie sur $\mathbb{R}$.` },
      { question: R`Sur quel ensemble faut-il restreindre $x \mapsto x^2$ pour que sa réciproque soit $\sqrt{x}$ ?`, reponse: R`Sur $\mathbb{R}^+$.` },
      { question: R`Comment voir sur un graphique qu'une fonction est injective ?`, reponse: R`Toute droite horizontale coupe la courbe en un point au plus.` },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`Au point [[#reciproque]], la réciproque de $\dfrac{5}{x-1}$ était une fonction, celle de $x^2$ non. Qu'est-ce qui fait la différence ? Avec $x^2$, deux nombres différents, $2$ et $-2$, ont la même image $4$. En sens inverse, on ne sait plus lequel choisir.`,
      },
      {
        kind: 'definition',
        label: 'Fonction injective',
        items: [
          R`Une fonction $f$ est **injective** si deux réels de son domaine qui ont la même image sont égaux : $f(x_1) = f(x_2) \implies x_1 = x_2$.`,
          R`Autrement dit : deux réels différents du domaine ont toujours des images différentes. $x_1 \neq x_2 \implies f(x_1) \neq f(x_2)$.`,
        ],
      },
      {
        kind: 'astuce',
        label: '💡 Lire l’injectivité sur un graphique',
        text: R`Un test rapide, sans calcul. Une fonction est injective quand **toute droite horizontale coupe sa courbe en un point au plus**.`,
      },
      {
        kind: 'illustrationGroup',
        items: [
          {
            kind: 'curvePlot',
            curves: [{ fn: (x) => (x * x * x) / 4, tone: 'accent' }],
            xMin: -2,
            xMax: 2,
            xTicks: [],
            testLine: { y: 0.5, points: [{ x: Math.cbrt(2) }] },
            xAxisLabel: '',
            yAxisLabel: '',
            caption: 'Une seule intersection : injective.',
          },
          {
            kind: 'curvePlot',
            curves: [{ fn: (x) => x * x - 1, tone: 'accent' }],
            xMin: -2,
            xMax: 2,
            xTicks: [],
            testLine: { y: 0.5, points: [{ x: -Math.sqrt(1.5) }, { x: Math.sqrt(1.5) }] },
            xAxisLabel: '',
            yAxisLabel: '',
            caption: 'Deux intersections : pas injective.',
          },
        ],
      },
      {
        kind: 'para',
        text: R`La fonction $\dfrac{5}{x-1}$ du point [[#reciproque]] est injective : regarde sa courbe, aucune droite horizontale ne la coupe deux fois. La fonction $x \mapsto x^2$ ne l'est pas : $3$ et $-3$ ont la même image $9$.`,
      },
      {
        kind: 'definition',
        label: 'Injective, donc réciproque',
        items: [
          R`Si $f$ est injective, sa relation réciproque est une fonction. On la note $f^{-1}$ et on l'appelle **fonction réciproque** de $f$.`,
          R`Son domaine est l'image de $f$, et son image est le domaine de $f$ : les deux ensembles échangent leur rôle.`,
        ],
      },
      {
        kind: 'atelier',
        tag: 'droite-horizontale-widget',
        label: 'Manipule toi-même — la droite horizontale',
        caption:
          'Fais glisser la droite horizontale y = k et compte ses intersections avec la courbe. Choisis ensuite un ' +
          'morceau du domaine à garder : la partie jetée passe en gris. Le verdict dit si la fonction devient injective.',
      },
      { kind: 'subheading', text: 'Deux exemples : le cube et le carré' },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — le cube et la racine cubique',
        blocks: [
          { kind: 'para', text: R`La fonction $f(x) = x^3$ est injective sur $\mathbb{R}$ : deux réels différents ont des cubes différents.` },
          { kind: 'para', text: R`Pour tout réel $a$, l'équation $x^3 = a$ a une seule solution : $x = \sqrt[3]{a}$. La réciproque de $f$ est donc la fonction **racine cubique**.` },
          { kind: 'para', text: R`$f : \mathbb{R} \to \mathbb{R} : x \mapsto x^3$ et $f^{-1} : \mathbb{R} \to \mathbb{R} : x \mapsto \sqrt[3]{x}$` },
          {
            kind: 'illustration',
            illustration: {
              kind: 'curvePlot',
              curves: [
                { fn: (x) => x, tone: 'faint' },
                { fn: (x) => x * x * x, tone: 'accent', xMin: -1.4, xMax: 1.4 },
                { fn: Math.cbrt, tone: 'good' },
              ],
              xMin: -2.6,
              xMax: 2.6,
              xTicks: [-2, -1, 1, 2],
              yTicks: [-2, -1, 1, 2],
              fixedYRange: { min: -2.6, max: 2.6 },
              grid: true,
              textLabels: [
                { x: 1.45, y: 2.35, text: 'y = x³', tone: 'accent', anchor: 'start' },
                { x: 2.5, y: 1.05, text: 'y = ∛x', tone: 'good', anchor: 'end' },
              ],
              points: [
                { x: 1.2, y: 1.728, label: '(1,2 ; 1,728)', tone: 'accent', labelPos: 'left' },
                { x: 1.728, y: 1.2, label: '(1,728 ; 1,2)', tone: 'good', labelPos: 'below' },
              ],
              xAxisLabel: 'x',
              yAxisLabel: 'y',
              caption: R`En orange, $y = x^3$ ; en vert, sa réciproque $y = \sqrt[3]{x}$. Elles sont symétriques par rapport à $y = x$ (en gris). Les points $(1{,}2\,;1{,}728)$ et $(1{,}728\,;1{,}2)$ se répondent dans le miroir.`,
            },
          },
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — restreindre le carré pour l’inverser',
        blocks: [
          { kind: 'para', text: R`La fonction $x \mapsto x^2$ n'est pas injective sur $\mathbb{R}$. Pour lui donner une réciproque, on la **restreint** : on garde seulement un morceau de son domaine où elle est injective.` },
          { kind: 'para', text: R`**Sur** $\mathbb{R}^+$, deux réels différents ont des carrés différents. La fonction $f : \mathbb{R}^+ \to \mathbb{R}^+ : x \mapsto x^2$ a pour réciproque $f^{-1} : \mathbb{R}^+ \to \mathbb{R}^+ : x \mapsto \sqrt{x}$.` },
          { kind: 'para', text: R`**Sur** $\mathbb{R}^-$, c'est pareil. La fonction $g : \mathbb{R}^- \to \mathbb{R}^+ : x \mapsto x^2$ a pour réciproque $g^{-1} : \mathbb{R}^+ \to \mathbb{R}^- : x \mapsto -\sqrt{x}$.` },
          {
            kind: 'illustrationGroup',
            items: [
              {
                kind: 'curvePlot',
                curves: [
                  { fn: (x) => x, tone: 'faint' },
                  { fn: (x) => x * x, tone: 'faint', xMin: -1.6, xMax: 0 },
                  { fn: (x) => x * x, tone: 'accent', xMin: 0, xMax: 1.6 },
                  { fn: (x) => Math.sqrt(Math.max(0, x)), tone: 'good', xMin: 0, xMax: 2.5 },
                ],
                xMin: -1.6,
                xMax: 2.5,
                xTicks: [1, 2],
                yTicks: [-1, 1, 2],
                fixedYRange: { min: -1.6, max: 2.5 },
                grid: true,
                xAxisLabel: 'x',
                yAxisLabel: 'y',
                caption: R`Sur $\mathbb{R}^+$ : $x^2$ (orange) et $\sqrt{x}$ (vert).`,
              },
              {
                kind: 'curvePlot',
                curves: [
                  { fn: (x) => x, tone: 'faint' },
                  { fn: (x) => x * x, tone: 'faint', xMin: 0, xMax: 1.6 },
                  { fn: (x) => x * x, tone: 'accent', xMin: -1.6, xMax: 0 },
                  { fn: (x) => -Math.sqrt(Math.max(0, x)), tone: 'good', xMin: 0, xMax: 2.5 },
                ],
                xMin: -1.6,
                xMax: 2.5,
                xTicks: [-1, 1, 2],
                yTicks: [-1, 1, 2],
                fixedYRange: { min: -1.6, max: 2.5 },
                grid: true,
                xAxisLabel: 'x',
                yAxisLabel: 'y',
                caption: R`Sur $\mathbb{R}^-$ : $x^2$ (orange) et $-\sqrt{x}$ (vert).`,
              },
            ],
          },
        ],
      },
      {
        kind: 'piege',
        text: R`$x \mapsto x^2$ sur $\mathbb{R}$ et $x \mapsto x^2$ sur $\mathbb{R}^+$ ont la même formule, mais pas le même domaine. Ce sont deux fonctions différentes : seule la seconde a une réciproque.`,
      },
      {
        kind: 'historique',
        titre: 'Une fonction, une seule image',
        text: R`Pendant longtemps, une « fonction » n'était qu'une formule, comme $x^2$. En 1837, le mathématicien allemand **Peter Gustav Lejeune Dirichlet** propose une idée plus large. Une fonction associe à chaque nombre de départ **une seule** valeur d'arrivée. Peu importe qu'on la donne par une formule, un graphique ou un tableau. C'est cette définition qui permet de dire que $y = \pm\sqrt{x}$ n'est pas une fonction. Elle donne deux valeurs à un même $x$.`,
        image: {
          src: '/images/historique/dirichlet.jpg',
          alt: 'Portrait de Peter Gustav Lejeune Dirichlet',
          caption: 'Peter Gustav Lejeune Dirichlet (1805–1859), lithographie d’époque.',
        },
      },
      {
        kind: 'entrainement',
        title: 'Graphique de la réciproque',
        generatorId: '64gen1',
        description: [
          'Reconnais le graphique de la réciproque grâce à la symétrie par rapport à la droite y = x. Place le point A′, puis donne le domaine et l’ensemble image de la réciproque.',
        ],
        chantier: '6e-4h',
        whereLabel: '6e (4h) → « 1. Fonctions exponentielles et logarithmes »',
      },
    ],
  },
]
