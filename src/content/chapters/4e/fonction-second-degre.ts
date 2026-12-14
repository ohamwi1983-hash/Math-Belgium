import type { ChapterContent } from '../../types'
import { lexiqueFonctionSecondDegre } from '../../lexiques/4e/fonction-second-degre'

export const fonctionSecondDegre: ChapterContent = {
  level: '4e',
  levelSlug: '4e',
  chapterNumber: 1,
  title: 'La fonction du second degré',
  slug: 'fonction-second-degre',
  lede:
    'La courbe de $f(x) = ax^2 + bx + c$ est toujours une parabole, une courbe en forme de « U ». ' +
    'Dans ce chapitre, tu vas apprendre trois choses : la **lire**, la **transformer**, puis t\'en ' +
    '**servir**. À la fin de chaque partie, un exercice t\'attend pour t\'entraîner tout de suite.',

  intro: {
    title: 'Avant de commencer : qu\'est-ce qu\'une fonction du second degré ?',
    blocks: [
        { kind: 'video', title: 'Introduction : rappel du premier degré et définition', youtubeId: 'KprphYChaDk' },
      {
        kind: 'para',
        text:
          'Avant d\'attaquer le second degré, un petit rappel. La fonction $f(x) = mx + p$ est une fonction ' +
          'du **premier degré** : x n\'y est jamais au carré. Son graphique, c\'est toujours une ' +
          '**droite**.',
      },
      {
        kind: 'rappel',
        label: 'Paramètres m et p',
        items: [
          'm, c\'est le **taux d\'accroissement** de f. C\'est la **pente** de la droite : elle dit de ' +
            'combien f(x) monte quand x augmente de 1. On la calcule ainsi : $m = \\dfrac{f(x_2) - ' +
            'f(x_1)}{x_2 - x_1}$.',
          'p, c\'est l\'**ordonnée à l\'origine**. C\'est la valeur de f quand $x = 0$. Donc $f(0) = p$. ' +
          'Sur le graphique, c\'est la hauteur où la droite coupe l\'axe des y.',
        ],
      },
      {
        kind: 'para',
        text:
          'Le **zéro** de f, c\'est la valeur de x où la droite coupe l\'axe des x. Pour le trouver, résous ' +
          '$mx + p = 0$. Tu obtiens $x = -p/m$.',
      },
      {
        kind: 'exemple',
        badge: 'f(x) = 2x − 3',
        steps: [
          { tag: 'm — taux d\'accroissement', text: '$m = 2$' },
          { tag: 'p — ordonnée à l\'origine', text: '$p = -3$, donc $f(0) = -3$' },
        ],
        result: { tag: 'zéro de f', text: '$x = -(-3)/2 = 1{,}5$' },
      },
      {
        kind: 'para',
        text:
          'La fonction $f(x) = x^2$ est une **fonction de référence** : la plus simple de sa famille. Son ' +
          'graphique s\'appelle une **parabole**. On la note P. Elle est tournée vers le haut. Son ' +
          '**sommet**, c\'est son point le plus bas : ici, l\'origine du repère.',
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'curvePlot',
          curves: [{ fn: (x) => x * x, tone: 'accent', xMin: -2.9, xMax: 2.9 }],
          xMin: -3,
          xMax: 3,
          xTicks: [-3, -2, -1, 1, 2, 3],
          yTicks: [1, 2, 3, 4, 5, 6, 7, 8],
          // 'right' plutôt que le défaut 'above' : le sommet est sur l'axe des y, et "(0 ; 0)"
          // centré au-dessus chevauchait la graduation "1" de l'axe des y — constaté à l'écran.
          points: [{ x: 0, y: 0, label: '(0 ; 0)', tone: 'good', labelPos: 'right' }],
          xAxisLabel: 'x',
          yAxisLabel: 'y',
          caption: 'f(x) = x² : sommet (0 ; 0), tournée vers le haut',
        },
      },
      {
        kind: 'featureTable',
        caption: 'Caractéristiques de f(x) = x²',
        headers: ['Caractéristique', 'Valeur'],
        rows: [
          ['Domaine de f', 'ℝ'],
          ['Sommet de P', '(0 ; 0)'],
          ['Tournée vers', 'le haut'],
          ['Racine de f', 'x = 0'],
          ['Axe de symétrie de P', 'x = 0'],
        ],
      },
      {
        kind: 'para',
        text:
          'Une **fonction du second degré** (ou fonction quadratique) contient x au carré, mais jamais x à ' +
          'une puissance plus grande. On peut toujours l\'écrire sous cette forme :',
      },
      {
        kind: 'rappel',
        label: 'Forme générale',
        items: ['$f(x) = ax^2 + bx + c$, où a, b et c sont des nombres réels et $a \\neq 0$. Ces trois nombres ' +
        's\'appellent les **coefficients**. Le nombre c, seul, s\'appelle le **terme constant**.'],
      },
      {
        kind: 'para',
        text:
          'Le coefficient a ne peut **jamais** valoir 0. Sans lui, il ne reste que $bx + c$ : une fonction ' +
          'du premier degré ! Le graphique d\'une fonction du second degré est **toujours** une parabole. ' +
          'Ce n\'est jamais un segment, ni une courbe bizarre. Son domaine (les valeurs de x qu\'on peut ' +
          'utiliser) est toujours ℝ, tous les réels. C\'est vrai sans exception, quels que soient a, b et ' +
          'c.',
      },
      {
        kind: 'exemple',
        badge: 'reconnaître a, b, c',
        formula: '$f(x) = -2x^2 + 5x - 3$',
        steps: [
          { tag: 'a — coefficient de x²', text: '$a = -2$' },
          { tag: 'b — coefficient de x', text: '$b = 5$' },
        ],
        result: { tag: 'c — terme constant', text: '$c = -3$' },
      },
      {
        kind: 'attention',
        label: 'Attention — développer avant de conclure',
        text:
          'Une expression peut **ressembler** à une fonction du second degré sans en être une ! Développer, ' +
          'c\'est enlever les parenthèses en faisant les multiplications. Parfois, les termes en $x^2$ (les ' +
          'morceaux qui le contiennent) s\'annulent quand on développe. Exemple : $f(x) = (x+2)^2 - x^2$ se ' +
          'développe en $f(x) = 4x + 4$. Le $x^2$ a disparu : c\'est une fonction du **premier** degré ! ' +
          'Développe toujours avant de conclure.',
      },
    ],
  },

  sections: [
    {
      id: 'etudier',
      number: 1,
      title: 'Étudier une parabole',
      kicker: 'lire les propriétés d\'une parabole sur son équation',
      titreCourt: 'Étudier une parabole',
      partie: 'La parabole : la lire, la transformer',
      essentiel: [
        'Le signe de a donne la forme de la parabole. Si $a > 0$, elle est ouverte vers le haut et a un ' +
        '**minimum**. Si $a < 0$, elle est ouverte vers le bas et a un **maximum**. Le terme c est ' +
        'l\'ordonnée à l\'origine : $f(0) = c$.',
        'Le sommet : $x_S = -\\dfrac{b}{2a}$ et $y_S = f(x_S)$. L\'axe de symétrie est la droite $x = ' +
        'x_S$. Le domaine est toujours ℝ. L\'image vaut $[y_S\\,;\\,{+\\infty}[$ si $a > 0$ et ' +
        '$]{-\\infty}\\,;\\,y_S]$ si $a < 0$.',
        'Tableau de signes : à l\'extérieur des zéros, f(x) a le signe de a. Entre les zéros, il a le ' +
        'signe opposé.',
      ],
      enTroisPhrases: [
        'La courbe de $f(x) = ax^2+bx+c$ est une **parabole**.',
        'Si $a > 0$, elle est tournée vers le haut ; si $a < 0$, vers le bas.',
        'Son sommet a pour abscisse $x_S = -\\dfrac{b}{2a}$ et pour ordonnée $y_S = f(x_S)$.',
      ],
      cartes: [
        { question: 'Que t\'apprend le signe de a ?', reponse: 'Le sens d\'ouverture : vers le haut si $a > 0$ (un minimum), vers le bas si $a < 0$ (un maximum).' },
        { question: 'Comment calcule-t-on le sommet de $f(x) = ax^2 + bx + c$ ?', reponse: '$x_S = -\\dfrac{b}{2a}$, puis $y_S = f(x_S)$.' },
        { question: 'Quelle est l\'image de $f(x) = 3(x+1)^2 - 3$ ?', reponse: '$[-3\\,;\\,{+\\infty}[$ : $a = 3 > 0$, le sommet $S(-1\\,;\\,-3)$ est un minimum.' },
        { question: 'Quel est le signe de $f(x) = (x-1)(x-4)$ entre 1 et 4 ?', reponse: 'Négatif : entre les zéros, f(x) a le signe opposé à a, et ici $a = 1 > 0$.' },
      ],
      blocks: [
        { kind: 'video', title: 'Étudier une parabole (1/2) : allure, sommet et axe de symétrie', youtubeId: 'B4ht8n3qdV4' },
        { kind: 'video', title: 'Étudier une parabole (2/2) : domaine, image, zéros, signes et variations', youtubeId: 'LLeP6JrBbqA' },
        { kind: 'subheading', text: 'Le rôle du coefficient a — l\'allure de la parabole' },
        {
          kind: 'intuition',
          label: 'Une image pour ne jamais confondre',
          text:
            'Lance une balle en l\'air : elle monte, ralentit, puis redescend. Son chemin a un point le plus ' +
            '**haut**, jamais de point le plus bas. À l\'inverse, lâche une bille dans un bol. Elle roule ' +
            'vers le fond, puis remonte de l\'autre côté. Elle a un point le plus **bas**, jamais de point le ' +
            'plus haut. Une parabole fait exactement pareil. Ouverte vers le bas, elle a toujours un maximum. ' +
            'Ouverte vers le haut, elle a toujours un minimum.',
        },
        {
          kind: 'historique',
          titre: 'Galilée et la première preuve que les projectiles dessinent une parabole',
          text:
            'Pendant des siècles, on pensait qu\'un objet lancé montait en ligne droite, puis retombait d\'un ' +
            'coup. Par exemple, une flèche ou un boulet de canon. On voyait deux mouvements bien séparés. Le ' +
            'physicien italien **Galilée** prouve le contraire en 1638, dans son livre Discours concernant ' +
            'deux sciences nouvelles. Pour la première fois, il montre que le vrai chemin de l\'objet est une ' +
            'seule courbe continue : une **parabole**. Son idée clé : séparer le mouvement en deux ' +
            'directions. À l\'horizontale, l\'objet avance à vitesse constante. À la verticale, il tombe de ' +
            'plus en plus vite, à cause de la gravité. Galilée montre que ces deux mouvements ensemble ' +
            'dessinent exactement la courbe de ce chapitre. C\'est l\'un des premiers exemples d\'expérience ' +
            'de physique expliquée par une seule équation. Pense à une bille qu\'on lâche, ou à un jet ' +
            'd\'eau.',
          image: {
            src: '/images/historique/galilee.jpg',
            alt: 'Portrait de Galilée',
            caption: 'Galilée (1564–1642), portrait par Justus Sustermans, 1636.',
          },
        },
        {
          kind: 'atelier',
          tag: 'galilee-trajectoire-widget',
          label: 'Manipule toi-même — l\'expérience de Galilée',
          caption:
            'Lance un objet à l\'horizontale depuis une hauteur h₀, avec une vitesse v. Observe ses positions ' +
            'toutes les 0,2 s. À l\'horizontale, il avance de pas réguliers (x = v·t). À la verticale, il ' +
            'tombe de plus en plus vite (y = h₀ − 5t²). Réunis les deux mouvements, comme l\'a fait Galilée : ' +
            'tu obtiens une parabole.',
        },
        {
          kind: 'para',
          text:
            'Le signe et la valeur de a donnent la forme générale de la parabole. Tu le sais ' +
            'avant même de connaître b et c !',
        },
        {
          kind: 'list',
          items: [
            '**Signe de a** — si $a > 0$, la parabole est ouverte vers le haut. Elle a un **minimum** : son ' +
              'point le plus bas. Si $a < 0$, elle est ouverte vers le bas. Elle a un **maximum** : son point ' +
              'le plus haut.',
            '**Valeur de |a|** — |a| est la valeur absolue de a : le nombre a sans son signe. Plus |a| est ' +
              'grand, plus la parabole est **resserrée** (étroite). Plus |a| est proche de 0, plus elle est ' +
              '**aplatie** (large).',
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'curvePlot',
            curves: [
              { fn: (x) => 2 * x * x, tone: 'accent', xMin: -1.9, xMax: 1.9 },
              { fn: (x) => 0.4 * x * x, tone: 'faint', xMin: -3, xMax: 3 },
              { fn: (x) => -1 * x * x + 6, tone: 'bad', xMin: -2.7, xMax: 2.7 },
            ],
            xMin: -3,
            xMax: 3,
            xTicks: [-3, -2, -1, 1, 2],
            yTicks: [-2, -1, 1, 2, 3, 4, 5, 6],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption:
              'trois valeurs de a : positive et grande (étroite), positive et petite (large), ' +
              'négative (renversée)',
          },
        },
        {
          kind: 'piege',
          text:
            'b et c n\'ont **aucun effet** sur le sens d\'ouverture ! Seul le signe de a compte. Un grand c ' +
            'ne fait que décaler la courbe. Il ne la retourne jamais.',
        },
        { kind: 'subheading', text: 'Lire les signes de a, b et c sur un graphique' },
        {
          kind: 'methode',
          label: 'Méthode — trois lectures, dans cet ordre',
          items: [
            '**a** : la parabole est ouverte vers le haut ? $a > 0$. Vers le bas ? $a < 0$.',
            '**c** : c\'est l\'**ordonnée à l\'origine**, car $f(0) = c$. Regarde où la courbe coupe l\'axe ' +
              'des y. Au-dessus de l\'origine, $c > 0$. En dessous, $c < 0$.',
            '**b** : utilise $x_S = -\\dfrac{b}{2a}$. C\'est l\'abscisse du sommet : sa valeur de x. L\'axe ' +
              'de symétrie est la droite verticale qui passe par le sommet. Il est à **gauche** de l\'axe des y ' +
              '($x_S < 0$) ? Alors a et b ont le **même** signe. Il est à droite ? Ils ont des signes ' +
              '**opposés**. Il est sur l\'axe des y ? Alors $b = 0$.',
          ],
        },
        {
          kind: 'exemple',
          badge: 'lire a, b, c sur un graphique',
          formula: 'Une parabole est ouverte vers le bas, coupe l\'axe des y en 3, et son sommet a pour abscisse −1. Donne le signe de a, b et c.',
          steps: [
            { tag: 'ouverture', text: 'ouverte vers le bas : $a < 0$' },
            { tag: 'ordonnée à l\'origine', text: '$f(0) = c = 3$ : $c > 0$' },
            { tag: 'axe à gauche', text: '$x_S = -1 < 0$ : a et b ont le même signe, donc $b < 0$. En effet, $-\\dfrac{b}{2a} = -1 \\iff b = 2a$.' },
          ],
          result: { tag: 'résultat', text: '$a < 0$, $b < 0$ et $c > 0$. Par exemple : $f(x) = -x^2 - 2x + 3$.' },
          illustration: {
            kind: 'curvePlot',
            curves: [{ fn: (x) => -x * x - 2 * x + 3, tone: 'accent', xMin: -3.6, xMax: 1.6 }],
            xMin: -4,
            xMax: 2.5,
            xTicks: [-3, -2, -1, 1, 2],
            yTicks: [-2, 2, 4],
            fixedYRange: { min: -3, max: 5 },
            axisOfSymmetry: { x: -1, label: 'x = −1' },
            points: [
              { x: 0, y: 3, label: '(0 ; 3)', tone: 'good', labelPos: 'right' },
              { x: -1, y: 4, label: 'S', tone: 'accent', labelPos: 'above' },
            ],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption: 'ouverte vers le bas (a < 0), coupe Oy en 3 (c > 0), axe à gauche de Oy (b de même signe que a)',
          },
        },
        {
          kind: 'piege',
          text:
            'Le signe de b ne se lit **jamais seul** : il dépend aussi de a. Un axe à gauche donne ' +
            '$b > 0$ si $a > 0$, mais $b < 0$ si $a < 0$.',
        },
        {
          kind: 'entrainement',
          title: 'Lire une parabole sur un graphique',
          generatorId: 'gen123',
          description: [
            'Une parabole est tracée sur un quadrillage. Retrouve les signes de a, b et c avec les trois ' +
              'lectures du cours. Puis lis le sommet et l\'axe de symétrie, les zéros, l\'ordonnée à l\'origine ' +
              'et l\'image.',
          ],
          chantier: '4e',
          whereLabel: '4e → « 123. Lire une parabole sur un graphique »',
        },
        { kind: 'subheading', text: 'Reconnaître une fonction à partir d\'un tableau de valeurs' },
        {
          kind: 'para',
          text:
            'Parfois, tu ne connais une fonction que par un tableau de valeurs, avec des x régulièrement ' +
            'espacés. Tu peux quand même reconnaître son type, sans connaître son équation. Un ' +
            '**accroissement**, c\'est de combien f(x) change d\'une colonne à la suivante. Regarde ces ' +
            'accroissements :',
        },
        {
          kind: 'list',
          items: [
            'accroissements de f(x) constants (toujours le même nombre) → f est du **premier degré**',
            'accroissements des accroissements constants → f est du **second degré**',
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'reconnaître via un tableau',
          blocks: [
            {
              kind: 'featureTable',
              headers: ['x', '0', '1', '2', '3', '4'],
              rows: [['f(x)', '1', '2', '5', '10', '17']],
            },
            { kind: 'para', text: 'Accroissements de f(x) : 1, 3, 5, 7. Pas constants.' },
            {
              kind: 'rappel',
              label: 'Accroissements des accroissements',
              items: ['2, 2, 2 — constants → f est du second degré.'],
            },
          ],
        },
        {
          kind: 'rappel',
          label: 'Retrouver a, b et c à partir du tableau (x de 1 en 1)',
          items: [
            'Les accroissements s\'appellent aussi les **différences premières**. Les accroissements des ' +
              'accroissements sont les **différences secondes**. Avec un pas de 1 (x augmente de 1 d\'une ' +
              'colonne à l\'autre), la différence seconde constante vaut **2a**. Ici, $2 = 2a$, donc $a = 1$. ' +
              'En effet, $f(x+1) - f(x) = 2ax + a + b$ augmente de $2a$ quand x augmente de 1.',
            '$c = f(0) = 1$, puis $f(1) = a + b + c = 2$ donne $b = 0$ : $f(x) = x^2 + 1$.',
          ],
        },
        {
          kind: 'atelier',
          tag: 'differences-secondes-widget',
          label: 'Manipule toi-même — premier ou second degré ?',
          caption:
            'Choisis une fonction ou laisse le hasard décider. Puis calcule les différences premières et ' +
            'secondes de son tableau de valeurs. Des différences premières constantes montrent une fonction ' +
            'du premier degré. Des différences secondes constantes montrent une fonction du second degré. ' +
            'Dans ce cas, la différence seconde vaut 2a. Elle permet de retrouver a, puis b et c.',
        },
        {
          kind: 'entrainement',
          title: 'Premier ou second degré ? Différences secondes',
          generatorId: 'gen124',
          description: [
            'Un tableau de valeurs : calcule les différences premières, puis secondes. Décide si la fonction ' +
              'est du premier degré, du second degré ou ni l\'un ni l\'autre. Puis retrouve son expression (la ' +
              'différence seconde vaut 2a, c = f(0), f(1) = a + b + c).',
          ],
          chantier: '4e',
          whereLabel: '4e → « 124. Premier ou second degré ? Différences secondes »',
        },
        { kind: 'subheading', text: 'Sommet et axe de symétrie' },
        {
          kind: 'intuition',
          label: 'Tu as déjà vu ça',
          text:
            'Pense à un ballon lancé en l\'air, à un jet d\'eau ou à un tir au basket. Leur chemin dessine ' +
            'cette même forme. Il passe par un point plus haut que tous les autres. Ce point, c\'est ' +
            'exactement le **sommet** de la parabole. Un vrai ballon lancé revient d\'ailleurs à la fin de ce ' +
            'chapitre (point [[#utiliser]]), puis dans [[4e/equations-inequations-second-degre#contexte]].',
        },
        {
          kind: 'para',
          text:
            'Toute parabole est **symétrique** : une droite verticale la coupe en deux moitiés qui se ' +
            'reflètent comme dans un miroir. Cette droite s\'appelle l\'axe de symétrie. Elle passe par le ' +
            'point le plus bas (si $a > 0$) ou le plus haut (si $a < 0$). Ce point, c\'est le **sommet** ' +
            '$S(x_S\\,;\\,y_S)$. L\'axe de symétrie a pour équation $x = x_S$.',
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'curvePlot',
            curves: [{ fn: (x) => 0.5 * (x - 2) * (x - 2) - 1, tone: 'accent', xMin: -1.8, xMax: 5.8 }],
            xMin: -2,
            xMax: 6,
            xTicks: [-2, -1, 1, 3, 4, 5],
            yTicks: [-2, -1, 1, 2, 3, 4, 5],
            axisOfSymmetry: { x: 2, label: 'x = 2' },
            points: [{ x: 2, y: -1, label: 'S(2 ; −1)', tone: 'accent' }],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption:
              'le sommet S(2 ; −1) est le minimum de la parabole ; l’axe x = 2 partage la ' +
              'courbe en deux moitiés identiques',
          },
        },
        {
          kind: 'astuce',
          label: 'Astuce — retrouver l\'axe sans a, b, c',
          text:
            'Tu connais deux points de même hauteur ? $f(x_1) = f(x_2)$ ? Alors l\'axe de symétrie passe par ' +
            'leur **milieu** : $\\dfrac{x_1+x_2}{2}$. Exemple : $f(0) = 5$ et $f(6) = 5$. L\'axe est $x = ' +
            '\\dfrac{0+6}{2} = 3$. Pas besoin de connaître a, b ni c !',
        },
        { kind: 'subheading', text: 'D\'où vient la formule de l\'abscisse du sommet ?' },
        {
          kind: 'para',
          text:
            'Cette astuce du milieu permet aussi de trouver $x_S$ à partir de a, b et c. Pas besoin de ' +
            'dessiner la courbe.',
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — l\'abscisse du sommet',
          blocks: [
            {
              kind: 'para',
              text:
                'On veut démontrer (prouver dans tous les cas) que la parabole de $f(x) = ax^2+bx+c$ (avec $a ' +
                '\\neq 0$) a son sommet en $x_S = -\\dfrac{b}{2a}$.',
            },
            {
              kind: 'para',
              text:
                '**Étape 1 — on se débarrasse de c.** Pose $g(x) = ax^2+bx$ : la même expression, avec 0 à la ' +
                'place de c. Pour tout x, $f(x) = g(x) + c$. La courbe de f est donc celle de g, décalée ' +
                'verticalement de c. Un tel décalage ne change **jamais** l\'abscisse du sommet. Donc f et g ont ' +
                'le même $x_S$.',
            },
            {
              kind: 'para',
              text:
                '**Étape 2 — les zéros de g.** On met x en évidence (vu en 3e) : on écrit x une seule fois, ' +
                'devant une parenthèse. $ax^2+bx = x(ax+b)$, et $x(ax+b) = 0 \\iff x = 0$ ou $x = ' +
                '-\\dfrac{b}{a}$. Ce sont deux points de la courbe de g à la même hauteur : 0.',
            },
            {
              kind: 'para',
              text:
                '**Étape 3 — le milieu.** Deux points de même hauteur sont symétriques par rapport à l\'axe. ' +
                'L\'axe passe donc par leur milieu (astuce ci-dessus). Alors $x_S = \\dfrac{0 + ' +
                '\\left(-\\frac{b}{a}\\right)}{2} = -\\dfrac{b}{2a}$.',
            },
            {
              kind: 'para',
              text:
                '**Conclusion.** Ce $x_S$ est celui de g, donc aussi celui de f (étape 1). L\'ordonnée $y_S$ (la ' +
                'hauteur du sommet), elle, dépend de c. On la calcule en remplaçant x par $x_S$ dans f : $y_S = ' +
                'f(x_S)$.',
            },
          ],
        },
        {
          kind: 'rappel',
          label: 'Formules du sommet',
          items: [
            '$x_S = -\\dfrac{b}{2a}$',
            '$AS \\equiv x = x_S$ (axe de symétrie)',
            '$S(x_S\\,;\\,y_S)$, avec $y_S = f(x_S)$',
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'curvePlot',
            curves: [
              { fn: (x) => x * x - 4 * x, tone: 'faint', xMin: -0.6, xMax: 4.6 },
              { fn: (x) => x * x - 4 * x + 6, tone: 'accent', xMin: -0.6, xMax: 4.6 },
            ],
            xMin: -1,
            xMax: 5,
            xTicks: [-1, 1, 3],
            yTicks: [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6, 7, 8],
            axisOfSymmetry: { x: 2, label: 'x = 2' },
            // Racine x=0 volontairement sans label : sa position coïncide avec la graduation
            // y=-1 de l'axe des y juste en dessous (collision constatée à l'écran) — la valeur 0
            // reste de toute façon la plus évidente du graphe (origine des axes).
            roots: [{ x: 0 }, { x: 4, label: '4' }],
            points: [{ x: 2, y: 2, label: 'S(2 ; 2)', tone: 'accent' }],
            // x=2.5 (plutôt que 3.2) et y=-3.4 (plutôt que -3) : le label "g(x) = ..." empiétait
            // sur la racine "4" tracée sous l'axe en x=4 — chevauchement constaté à l'écran.
            textLabels: [
              { x: 2.5, y: -3.4, text: 'g(x) = x² − 4x', tone: 'ink' },
              { x: 2.3, y: 7.2, text: 'f(x) = x² − 4x + 6', tone: 'accent' },
            ],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption:
              'g(x) = x² − 4x (racines 0 et 4) et f(x) = x² − 4x + 6 (aucune racine réelle). Ajouter c ' +
              'translate la courbe verticalement, sans jamais déplacer $x_S = 2$.',
          },
        },
        {
          kind: 'exemple',
          badge: 'application directe',
          formula: '$f(x) = 2x^2-8x+3$',
          steps: [{ tag: 'abscisse du sommet', text: '$x_S = -\\dfrac{-8}{2 \\cdot 2} = 2$' }],
          result: {
            tag: 'ordonnée et sommet',
            text:
              '$y_S = f(2) = 8-16+3 = -5 \\to S(2\\,;\\,-5)$. Tu retrouveras ce résultat avec la forme ' +
              'canonique, plus loin dans ce chapitre.',
          },
        },
        {
          kind: 'atelier',
          tag: 'parabole-widget',
          label: 'Manipule toi-même — fais varier a, b et c',
          caption:
            'Fais varier a, b et c : la parabole, ses zéros et son image changent en direct. Coche AS, S ou ' +
            'OAO pour afficher l\'axe de symétrie, le sommet et l\'ordonnée à l\'origine. Passe ensuite en ' +
            'mode Défi des signes. Retrouve le signe de a, de b et de c en lisant seulement le graphique. Tu ' +
            'as un seul essai, puis la correction explique chaque signe.',
        },
        { kind: 'subheading', text: 'Domaine et image' },
        {
          kind: 'intuition',
          label: 'Pourquoi le domaine est-il toujours ℝ ?',
          text:
            'Une fonction du second degré n\'a ni dénominateur (un bas de fraction), ni racine carrée. Rien ' +
            'ne peut donc bloquer le calcul, quelle que soit la valeur de x. La machine $ax^2+bx+c$ accepte ' +
            'n\'importe quel nombre réel en entrée, sans jamais planter. Plus tard, tu rencontreras des ' +
            'fonctions où ce n\'est plus vrai. Par exemple, un dénominateur peut valoir 0. Pour ces ' +
            'fonctions, trouver le domaine demandera un vrai calcul.',
        },
        {
          kind: 'para',
          text:
            'Le **domaine**, c\'est l\'ensemble des valeurs de x qu\'on peut utiliser. Ici, c\'est toujours ' +
            'ℝ. C\'est l\'un des rares faits de ce chapitre qui ne dépend d\'aucun coefficient ! ' +
            'L\'**image**, c\'est l\'ensemble des valeurs prises par f(x). Elle dépend du sommet ' +
            '$S(x_S\\,;\\,y_S)$ et du signe de a :',
        },
        {
          kind: 'list',
          items: [
            '$a > 0$ — le sommet est un minimum, donc $\\operatorname{im} f = [y_S\\,;\\,{+\\infty}[$.',
            '$a < 0$ — le sommet est un maximum, donc $\\operatorname{im} f = ]{-\\infty}\\,;\\,y_S]$.',
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'curvePlot',
            curves: [{ fn: (x) => -0.6 * (x + 1) * (x + 1) + 4, tone: 'accent', xMin: -4.4, xMax: 2.4 }],
            xMin: -5,
            xMax: 3,
            xTicks: [-5, -4, -3, -2, 1, 2],
            yTicks: [-3, -2, -1, 1, 2, 3],
            points: [{ x: -1, y: 4, label: 'S(−1 ; 4)', tone: 'accent' }],
            imageBand: { from: 4, direction: 'down', tone: 'good' },
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption:
              'le maximum vaut 4 : la courbe ne dépasse jamais cette valeur, d’où l’image ]−∞ ; 4]',
          },
        },
        {
          kind: 'exemple',
          badge: 'cas a > 0',
          formula: '$f(x) = 3(x+1)^2 - 3$',
          steps: [
            { tag: 'sommet', text: '$S(-1\\,;\\,-3)$' },
            { tag: 'signe de a', text: '$a = 3 > 0$ → minimum' },
          ],
          result: {
            tag: 'image',
            text:
              '$\\operatorname{im} f = [-3\\,;\\,{+\\infty}[$ : la courbe ne descend jamais sous $-3$, mais ' +
              'elle monte sans fin.',
          },
        },
        { kind: 'subheading', text: 'Les zéros (racines) de la fonction' },
        {
          kind: 'para',
          text:
            'Les **zéros** de f (on dit aussi les **racines**) sont les valeurs de x où $f(x) = 0$. Ce sont ' +
            'les abscisses des points où la courbe coupe l\'axe des x. Une parabole peut en avoir **0, 1 ou ' +
            '2**. Cela dépend de la place du sommet par rapport à cet axe.',
        },
        {
          kind: 'illustrationGroup',
          items: [
            {
              kind: 'curvePlot',
              curves: [{ fn: (x) => 0.5 * (x - 2.5) * (x - 2.5) - 1.125, tone: 'accent' }],
              xMin: -1,
              xMax: 5,
              xTicks: [],
              showYAxis: false,
              roots: [
                { x: 1, label: '1' },
                { x: 4, label: '4' },
              ],
              xAxisLabel: '',
              yAxisLabel: '',
              caption: '2 racines distinctes',
            },
            {
              kind: 'curvePlot',
              curves: [{ fn: (x) => 0.5 * (x - 2) * (x - 2), tone: 'accent' }],
              xMin: -1,
              xMax: 5,
              xTicks: [],
              showYAxis: false,
              roots: [{ x: 2, label: '2' }],
              xAxisLabel: '',
              yAxisLabel: '',
              caption: '1 racine (double)',
            },
            {
              kind: 'curvePlot',
              curves: [{ fn: (x) => 0.5 * (x - 2) * (x - 2) + 1.5, tone: 'bad' }],
              xMin: -1,
              xMax: 5,
              xTicks: [],
              showYAxis: false,
              xAxisLabel: '',
              yAxisLabel: '',
              caption: 'aucune racine réelle',
            },
          ],
        },
        {
          kind: 'para',
          text: 'f(x) se factorise facilement ? Factoriser, c\'est écrire f(x) comme un produit de facteurs. Les ' +
          'zéros se lisent alors directement dans cette forme factorisée :',
        },
        {
          kind: 'exemple',
          badge: 'zéros par factorisation',
          formula: '$f(x) = (x-1)(x-4)$',
          steps: [{ tag: 'un produit est nul si un de ses facteurs l\'est', text: '$x-1=0$ ou $x-4=0$' }],
          result: { tag: 'zéros de f', text: '$x=1$ et $x=4$' },
        },
        {
          kind: 'astuce',
          label: 'Astuce — le lien avec le sommet',
          text:
            'La parabole est symétrique. Deux zéros $x_1$ et $x_2$ sont donc toujours à la même distance de ' +
            'l\'axe. Leur milieu donne directement l\'abscisse du sommet ! Pour $f(x) = (x-1)(x-4)$ : axe de ' +
            'symétrie $= \\dfrac{1+4}{2} = 2{,}5$. Aucun autre calcul n\'est nécessaire.',
        },
        {
          kind: 'historique',
          titre: 'Trouver les racines... 3500 ans avant la factorisation',
          text:
            'Factoriser pour trouver les zéros d\'une fonction peut sembler une technique moderne. Pourtant, ' +
            'elle est bien plus ancienne que l\'algèbre elle-même ! Des tablettes d\'argile babyloniennes ' +
            'datent d\'environ 1800 avant J.-C. On y voit déjà des scribes résoudre des problèmes concrets : ' +
            'partager un champ, calculer une aire. Aujourd\'hui, on écrirait ces problèmes avec des équations ' +
            'du second degré. Les scribes ne connaissaient ni le signe =, ni les lettres x, a, b, c. Ils ' +
            'résolvaient chaque problème avec une méthode géométrique, étape par étape. Ils travaillaient ' +
            'avec de vraies longueurs et de vraies aires, pas avec des symboles. La photo montre une tablette ' +
            'babylonienne de la même époque. Elle est gravée en écriture cunéiforme, faite de petits traits ' +
            'en forme de clous. Ses nombres sont écrits en base 60 : on compte par paquets de 60. Cette base ' +
            'nous a donné les 60 minutes d\'une heure.',
          image: {
            src: '/images/historique/tablette-babylonienne.jpg',
            alt: 'Tablette d\'argile babylonienne couverte d\'écriture cunéiforme',
            caption:
              'Tablette babylonienne YBC 7289 (c. 1800–1600 av. J.-C.), un exemple de corpus ' +
              'mathématique cunéiforme de la même époque. Photo : Bill Casselman, CC BY-SA ' +
              '3.0, via Wikimedia Commons.',
          },
        },
        { kind: 'subheading', text: 'Tableau de signes et tableau de variation' },
        {
          kind: 'para',
          text:
            'Tu connais les zéros ? Alors tu peux faire le **tableau de signes**, grâce au signe de a. Ce ' +
            'tableau dit où f(x) est positif et où il est négatif. Entre les zéros, f(x) a le signe opposé à ' +
            'a. À l\'extérieur, il a le signe de a.',
        },
        {
          kind: 'methode',
          items: [
            'Place les zéros (s\'il y en a) sur une ligne graduée, du plus petit au plus grand.',
            'Trouve le signe **à l’extérieur** des zéros : c’est celui de a.',
            'Trouve le signe **entre** les zéros (s’il y en a deux) : c’est l’opposé de a.',
          ],
        },
        {
          kind: 'signTable',
          caption: 'Signe de f(x) = (x − 1)(x − 4), a > 0',
          rows: [
            {
              label: 'x',
              cells: [
                { text: '−∞', tone: 'plain' },
                { text: '', tone: 'plain' },
                { text: '1', tone: 'zero' },
                { text: '', tone: 'plain' },
                { text: '4', tone: 'zero' },
                { text: '', tone: 'plain' },
                { text: '+∞', tone: 'plain' },
              ],
            },
            {
              label: 'f(x)',
              cells: [
                { text: '', tone: 'plain' },
                { text: '+', tone: 'pos' },
                { text: '0', tone: 'zero' },
                { text: '−', tone: 'neg' },
                { text: '0', tone: 'zero' },
                { text: '+', tone: 'pos' },
                { text: '', tone: 'plain' },
              ],
            },
          ],
        },
        {
          kind: 'para',
          text:
            'Avec un seul zéro ou sans zéro, il n\'y a pas d\'« entre les zéros ». Un zéro seul s\'appelle un ' +
            '**zéro double**. Alors f(x) a le signe de a partout, sauf au zéro double, où il vaut 0. Le ' +
            'dernier tableau ci-dessous est un **tableau de variation**. Il montre où f est **croissante** ' +
            '(elle monte, ↗) et où elle est **décroissante** (elle descend, ↘).',
        },
        {
          kind: 'signTable',
          caption: 'Signe de f(x) = (x − 2)², a > 0, un zéro double',
          rows: [
            {
              label: 'x',
              cells: [
                { text: '−∞', tone: 'plain' },
                { text: '', tone: 'plain' },
                { text: '2', tone: 'zero' },
                { text: '', tone: 'plain' },
                { text: '+∞', tone: 'plain' },
              ],
            },
            {
              label: 'f(x)',
              cells: [
                { text: '', tone: 'plain' },
                { text: '+', tone: 'pos' },
                { text: '0', tone: 'zero' },
                { text: '+', tone: 'pos' },
                { text: '', tone: 'plain' },
              ],
            },
          ],
        },
        {
          kind: 'signTable',
          caption: 'Signe de f(x) = −x² − 1, a < 0, aucun zéro',
          rows: [
            {
              label: 'x',
              cells: [
                { text: '−∞', tone: 'plain' },
                { text: '', tone: 'plain' },
                { text: '+∞', tone: 'plain' },
              ],
            },
            {
              label: 'f(x)',
              cells: [
                { text: '', tone: 'plain' },
                { text: '−', tone: 'neg' },
                { text: '', tone: 'plain' },
              ],
            },
          ],
        },
        {
          kind: 'signTable',
          caption: 'Variation de f(x) = (x − 1)(x − 4) : décroissante (↘) puis croissante (↗), minimum en x = 2,5',
          rows: [
            {
              label: 'x',
              cells: [
                { text: '−∞', tone: 'plain' },
                { text: '', tone: 'plain' },
                { text: '2,5', tone: 'zero' },
                { text: '', tone: 'plain' },
                { text: '+∞', tone: 'plain' },
              ],
            },
            {
              label: 'f',
              cells: [
                { text: '', tone: 'plain' },
                { text: '↘', tone: 'plain' },
                { text: 'min', tone: 'zero' },
                { text: '↗', tone: 'plain' },
                { text: '', tone: 'plain' },
              ],
            },
          ],
        },
        {
          kind: 'entrainement',
          title: 'Analyse d\'une fonction du second degré',
          generatorId: 'gen7',
          description: [
            'Cet exercice réunit les 6 notions de cette partie : coefficients, allure, axe et sommet, domaine ' +
              'et image. Il y a aussi les racines, le tableau de signes et le tableau de variation. Ton ' +
              'professeur peut les activer une par une.',
          ],
          chantier: '4e',
          whereLabel: '4e → « 7. Analyse d’une fonction du second degré »',
        },
        {
          kind: 'application',
          titre: 'Pourquoi la distance d\'arrêt grandit si vite avec la vitesse',
          domaines: ['Sécurité routière', 'Physique'],
          illustrations: [
            {
              kind: 'curvePlot',
              curves: [
                { fn: (v) => v + (v * v) / 14, tone: 'accent', xMin: 0, xMax: 30 },
              ],
              xMin: 0,
              xMax: 30,
              xTicks: [10, 14, 20, 28],
              yTicks: [28, 84],
              points: [
                { x: 14, y: 28, label: '', tone: 'good' },
                { x: 28, y: 84, label: '', tone: 'bad' },
              ],
              textLabels: [
                { x: 13, y: 40, text: '14 m/s : 28 m', tone: 'good', anchor: 'end' },
                { x: 27, y: 86, text: '28 m/s : 84 m', tone: 'bad', anchor: 'end' },
              ],
              xAxisLabel: 'vitesse v (m/s)',
              yAxisLabel: 'distance d\'arrêt (m)',
              caption:
                'La distance d\'arrêt $d(v) = v + \\dfrac{v^2}{14}$ : un morceau de parabole tournée vers le haut. ' +
                'Vitesse doublée, distance triplée.',
            },
          ],
          text:
            'Une voiture roule à la vitesse $v$, en mètres par seconde. Le conducteur voit un obstacle. ' +
            'Pendant environ une seconde, il réagit : la voiture parcourt $v$ mètres. ' +
            'Puis elle freine et perd par exemple $7$ m/s chaque seconde. ' +
            'Elle parcourt encore $\\dfrac{v^2}{14}$ mètres. ' +
            'La distance d\'arrêt vaut donc $d(v) = \\dfrac{1}{14}v^2 + v$ : ' +
            'une fonction du second degré, avec $a = \\dfrac{1}{14}$, $b = 1$ et $c = 0$. ' +
            'Son coefficient $a$ est positif : la courbe monte de plus en plus vite. ' +
            'À $14$ m/s (environ $50$ km/h), $d = 14 + 14 = 28$ m. ' +
            'À $28$ m/s (environ $100$ km/h), $d = 28 + 56 = 84$ m. ' +
            'La vitesse a doublé, mais la distance a triplé ! ' +
            'C\'est pourquoi le code de la route insiste tant sur la vitesse.',
        },
      ],
    },
    {
      id: 'transformer',
      number: 2,
      title: 'Transformer une parabole',
      kicker: 'de y = x² à n\'importe quelle parabole, sans tableau de valeurs',
      titreCourt: 'Transformer une parabole',
      partie: 'La parabole : la lire, la transformer',
      essentiel: [
        'Toute parabole vient de $y = x^2$. $y = (x-p)^2$ la translate de p à l\'horizontale : attention, ' +
        '$(x-3)^2$ va vers la **droite**. $y = x^2 + q$ la translate de q à la verticale. Le coefficient ' +
        'a l\'étire si $|a| > 1$, la comprime si $0 < |a| < 1$, la retourne si $a < 0$.',
        'La **forme canonique** $f(x) = a(x-x_S)^2+y_S$ montre le sommet $S(x_S\\,;\\,y_S)$. On ' +
        'l\'obtient en complétant le carré. Si $a \\neq 1$, on met d\'abord a en évidence.',
        'Sur la forme développée, on lit le point $(0\\,;\\,c)$. Sur la canonique, on lit le sommet. Sur ' +
        'la factorisée $a(x-x_1)(x-x_2)$, on lit les zéros.',
      ],
      enTroisPhrases: [
        'Toute parabole s\'obtient en déplaçant, en étirant ou en retournant la courbe de $y = x^2$.',
        'La **forme canonique** $f(x) = a(x-x_S)^2+y_S$ donne directement le sommet $S(x_S\\,;\\,y_S)$.',
        'Attention au signe : $(x-3)^2$ déplace la courbe de 3 vers la **droite**.',
      ],
      cartes: [
        { question: 'Dans quel sens $y = (x-3)^2$ déplace-t-il la courbe de $y = x^2$ ?', reponse: 'De 3 unités vers la droite : le signe dans la parenthèse est l\'opposé du sens du déplacement.' },
        { question: 'Quel est le sommet de $f(x) = 3(x+2)^2 - 1$ ?', reponse: '$S(-2\\,;\\,-1)$, car $x + 2 = x - (-2)$.' },
        { question: 'Écris $f(x) = x^2 - 6x + 5$ sous forme canonique.', reponse: '$f(x) = (x-3)^2 - 4$, de sommet $S(3\\,;\\,-4)$.' },
        { question: 'Une parabole a pour zéros −1 et 3 : quelle forme poser pour retrouver son équation ?', reponse: 'La forme factorisée $f(x) = a(x+1)(x-3)$ ; un point de la courbe donne a.' },
      ],
      blocks: [
        { kind: 'video', title: 'Transformer une parabole : translations, étirement, forme canonique', youtubeId: 'RyQDXGNNJO8' },
        {
          kind: 'para',
          text:
            'Toutes les paraboles viennent d\'une seule courbe de départ : $y = x^2$, de sommet l\'origine ' +
            '$(0\\,;\\,0)$. On les obtient en la déplaçant, en l\'étirant ou en la retournant. Chacune de ces ' +
            'actions s\'appelle une transformation.',
        },
        { kind: 'subheading', text: 'Les translations' },
        {
          kind: 'list',
          items: [
            '**Translation horizontale (TH)** — $y = (x-p)^2$ fait glisser la courbe de p unités, à ' +
            'l\'horizontale. Une translation déplace la courbe sans la tourner ni la déformer.',
            '**Translation verticale (TV)** — $y = x^2 + q$ fait glisser la courbe de q unités, à la ' +
            'verticale.',
          ],
        },
        {
          kind: 'attention',
          label: 'Le piège du signe',
          text:
            '$y = (x-3)^2$ déplace la courbe de **3 unités vers la droite**, pas vers la gauche ! Le signe ' +
            'dans la parenthèse est l\'opposé du sens du déplacement. À l\'inverse, $y = (x+3)^2$ déplace la ' +
            'courbe vers la **gauche**.',
        },
        {
          kind: 'illustrationGroup',
          items: [
            {
              kind: 'curvePlot',
              curves: [
                { fn: (x) => x * x, tone: 'faint', xMin: -2, xMax: 2.5 },
                { fn: (x) => (x - 3) * (x - 3), tone: 'accent', xMin: 0.5, xMax: 5 },
              ],
              xMin: -2,
              xMax: 5,
              xTicks: [],
              showYAxis: false,
              points: [{ x: 3, y: 0, label: '3', tone: 'accent', labelPos: 'below' }],
              xAxisLabel: '',
              yAxisLabel: '',
              caption: 'TH : y = (x−3)²',
            },
            {
              kind: 'curvePlot',
              curves: [
                { fn: (x) => x * x, tone: 'faint', xMin: -2.6, xMax: 2.6 },
                { fn: (x) => x * x + 2, tone: 'accent', xMin: -2.2, xMax: 2.2 },
              ],
              xMin: -3,
              xMax: 3,
              xTicks: [],
              showYAxis: false,
              points: [{ x: 0, y: 2, label: '2', tone: 'accent', labelPos: 'right' }],
              xAxisLabel: '',
              yAxisLabel: '',
              caption: 'TV : y = x² + 2',
            },
          ],
        },
        {
          kind: 'exemple',
          badge: 'translations combinées',
          formula: '$y = (x-3)^2+2$ (TH de 3, TV de 2)',
          steps: [
            { tag: 'sommet', text: '$S(3\\,;\\,2)$ : la TH déplace le sommet de 3 vers la droite, et la TV de 2 vers le haut.' },
            { tag: 'axe de symétrie', text: '$x = 3$' },
          ],
          result: { tag: 'image de x = 5', text: '$(5-3)^2+2 = 4+2 = 6$' },
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'curvePlot',
            curves: [
              { fn: (x) => x * x, tone: 'faint', xMin: -2.6, xMax: 2.6 },
              { fn: (x) => (x - 3) * (x - 3) + 2, tone: 'accent', xMin: 0.8, xMax: 5.2 },
            ],
            xMin: -3,
            xMax: 7,
            xTicks: [-3, -2, -1, 1, 2, 4, 5, 6],
            yTicks: [-1, 1, 3, 4, 5, 6],
            points: [
              { x: 0, y: 0, label: 'S(0 ; 0)', tone: 'good' },
              { x: 3, y: 2, label: 'S(3 ; 2)', tone: 'accent' },
            ],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption:
              'le sommet passe de (0 ; 0) à (3 ; 2) : la courbe est translatée, sans changer de ' +
              'forme (a=1 ici)',
          },
        },
        { kind: 'subheading', text: 'Étirement, compression et symétrie' },
        {
          kind: 'intuition',
          label: 'Une image pour retenir l\'effet de a',
          text:
            'Imagine une bande élastique tenue par le sommet. Plus tu tires fort dessus (|a| grand), plus ' +
            'elle se resserre autour de son axe. Elle devient étroite. Plus tu la relâches (|a| proche de 0), ' +
            'plus elle s\'étale. Elle devient large et aplatie.',
        },
        {
          kind: 'para',
          text: 'Le coefficient devant le carré change la **forme** de la courbe — pas seulement sa position !',
        },
        {
          kind: 'list',
          items: [
            '**Étirement vertical (EV)** — si $|a| > 1$, la courbe se resserre.',
            '**Compression verticale (CV)** — si $0 < |a| < 1$, la courbe s\'aplatit.',
            '**Symétrie d\'axe Ox (SOX)** — si a devient négatif, la courbe se retourne. C\'est une symétrie ' +
              'par rapport à l\'axe des x. La courbe se reflète comme dans un miroir posé sur cet axe.',
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'curvePlot',
            curves: [
              { fn: (x) => x * x, tone: 'faint', xMin: -2.6, xMax: 2.6 },
              { fn: (x) => 2 * x * x, tone: 'accent', xMin: -1.8, xMax: 1.8 },
              { fn: (x) => 0.5 * x * x, tone: 'good', xMin: -3, xMax: 3 },
              { fn: (x) => -x * x, tone: 'bad', xMin: -2.2, xMax: 2.2 },
            ],
            xMin: -3.2,
            xMax: 3.2,
            xTicks: [-2, -1, 1, 2],
            yTicks: [-4, -2, 2, 4, 6],
            fixedYRange: { min: -5, max: 6.5 },
            points: [
              { x: 1.6, y: 5.12, label: 'y = 2x²', tone: 'accent', labelPos: 'left' },
              { x: 3, y: 4.5, label: 'y = 0,5x²', tone: 'good', labelPos: 'below' },
              { x: 2, y: -4, label: 'y = −x²', tone: 'bad', labelPos: 'right' },
            ],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption:
              'Même sommet (0 ; 0), même axe : y = 2x² est étirée (EV), y = 0,5x² comprimée (CV), y = −x² ' +
              'retournée (SOX). La courbe grise y = x² sert de référence.',
          },
        },
        {
          kind: 'astuce',
          label: 'Astuce — lire a sur le graphique',
          text:
            'Pars du sommet et avance de 1 vers la droite : la courbe monte de a. Elle descend si $a < 0$. ' +
            'Pourquoi ? Sur $y = ax^2$, le point d\'abscisse 1 est $(1\\,;\\,a)$. Il est à 1 vers la droite ' +
            'et à a vers le haut du sommet $(0\\,;\\,0)$. Les translations déplacent ce point avec le sommet. ' +
            'Le point « croix » est donc $(x_S+1\\,;\\,y_S+a)$. Un EV et une CV peuvent aussi se combiner. ' +
            'Seul leur rapport (EV divisé par CV) compte : $|a| = \\dfrac{\\text{EV}}{\\text{CV}}$. Par ' +
            'exemple, EV = 2 et CV = 4 donnent $|a| = \\dfrac{1}{2}$.',
        },
        {
          kind: 'illustration',
          illustration: {
            // f(x) = 2(x − 1)² − 3 : S(1 ; −3), point croix (2 ; −1) = (x_S + 1 ; y_S + a).
            // Domaine isotrope (8 × 7,5, rapport 320/300 du cadre) : un carreau = 1 dans les deux
            // directions, sinon a paraîtrait plus grand ou plus petit qu'il n'est.
            kind: 'vectorPlane',
            xMin: -3,
            xMax: 5,
            yMin: -4,
            yMax: 3.5,
            grid: true,
            curves: [{ fn: (x) => 2 * (x - 1) * (x - 1) - 3, tone: 'accent', xMin: -0.78, xMax: 2.78 }],
            vectors: [
              { from: { x: 1, y: -3 }, to: { x: 2, y: -3 }, tone: 'attn' },
              { from: { x: 2, y: -3 }, to: { x: 2, y: -1 }, tone: 'good' },
            ],
            points: [
              { x: 1, y: -3, label: 'S(1 ; −3)', tone: 'accent', labelPos: 'left' },
              { x: 2, y: -1, label: '(2 ; −1)', tone: 'good', labelPos: 'right' },
              { x: 1.5, y: -3, label: '1', tone: 'attn', labelPos: 'below', node: false },
              { x: 2, y: -2, label: '2', tone: 'good', labelPos: 'right', node: false },
            ],
            caption:
              'Du sommet S(1 ; −3), on avance de 1 vers la droite, puis de 2 vers le haut. La courbe passe par ' +
              '(2 ; −1), donc a = 2 et f(x) = 2(x − 1)² − 3. Pour y = x², on ne monterait que de 1.',
          },
        },
        {
          kind: 'atelier',
          tag: 'transformations-widget',
          label: 'Manipule toi-même — fais varier TH, EV/CV et TV',
          caption:
            'Règle TH, EV/CV et TV. Un a négatif retourne la courbe. Compare la forme canonique avec la forme ' +
            'développée ax² + bx + c. Dans la forme canonique, le sommet est le point (TH ; TV). Le mode Pas ' +
            'à pas reconstruit la parabole depuis y = x², une transformation à la fois, en suivant le sommet.',
        },
        {
          kind: 'entrainement',
          title: 'Transformations graphiques',
          generatorId: 'gen8',
          description: [
            'Lis les translations p et q, l\'étirement ou la compression (EV/CV) et la symétrie (SOX) sur un ' +
              'graphique interactif.',
          ],
          chantier: '4e',
          whereLabel: '4e → « 8. Transformations graphiques »',
        },
        { kind: 'subheading', text: 'La forme canonique' },
        {
          kind: 'para',
          text:
            'Réunis les deux translations et l\'étirement dans une seule écriture. Tu obtiens la **forme ' +
            'canonique**. C\'est la vraie carte d\'identité d\'une parabole : elle montre directement son ' +
            'sommet !',
        },
        {
          kind: 'rappel',
          label: 'Forme canonique',
          items: ['$f(x) = a(x-x_S)^2+y_S$, de sommet $S(x_S\\,;\\,y_S)$.'],
        },
        {
          kind: 'application',
          titre: 'Reconnaître une parabole dans un pont suspendu',
          illustrations: [
            {
              kind: 'curvePlot',
              curves: [
                { fn: (x) => 0.008 * x * x, tone: 'good', xMin: -40, xMax: 40 },
                { fn: (x) => 0.02 * x * x, tone: 'bad', xMin: -40, xMax: 40 },
              ],
              xMin: -45,
              xMax: 64,
              xTicks: [-40, 40],
              yTicks: [10, 20, 30],
              points: [
                { x: 0, y: 0, label: 'S', tone: 'accent', labelPos: 'below' },
                { x: 40, y: 12.8, label: 'câble tendu', tone: 'good', labelPos: 'right' },
                { x: 40, y: 32, label: 'câble relâché', tone: 'bad', labelPos: 'right' },
              ],
              xAxisLabel: 'distance au centre (m)',
              yAxisLabel: 'hauteur (m)',
              caption:
                'Deux câbles entre les mêmes pylônes (à ±40 m du centre). Ils ont le même sommet S, au point le ' +
                'plus bas. Plus a est grand (rouge), plus le câble est relâché et remonte haut vers les pylônes. ' +
                'Plus a est petit (vert), plus il reste tendu, proche de l\'horizontale.',
            },
          ],
          text:
            'Un pont suspendu est tenu par de grands câbles (ou chaînes). Ces câbles portent le tablier, la ' +
            'route du pont, dont le poids est réparti de façon égale. Ils prennent alors tout seuls la forme ' +
            'd\'une parabole. Les ingénieurs utilisent directement la forme canonique pour la décrire. Le ' +
            'sommet $S(x_S\\,;\\,y_S)$ est le point le plus bas du câble, souvent au centre du pont. Le ' +
            'coefficient a dit si le câble est « tendu » ou « relâché » entre les deux pylônes, les grandes ' +
            'tours du pont. Grâce à cette équation, les ingénieurs calculent la longueur exacte de câble ' +
            'nécessaire à chaque endroit. Ils calculent aussi la force (la tension) que le câble doit ' +
            'supporter. Sans elle, impossible de choisir la bonne taille pour chaque pièce du pont.',
          domaines: ['Ingénierie', 'Architecture'],
          image: {
            src: '/images/application/pont-suspendu.jpg',
            alt: 'Chaînes du pont suspendu de Clifton dessinant une courbe parabolique',
            caption:
              'Les chaînes du pont suspendu de Clifton (Bristol, Royaume-Uni) dessinent une ' +
              'courbe proche d\'une parabole. Photo : Tom Jolliffe, CC BY-SA 2.0, via ' +
              'Geograph/Wikimedia Commons.',
          },
        },
        { kind: 'para', text: 'La forme développée, c\'est l\'écriture sans parenthèses. Pour passer de la forme développée à la forme canonique, on **complète le carré**. On fait apparaître un carré parfait : le carré d\'une parenthèse. Voici comment :' },
        {
          kind: 'exemple',
          badge: 'a = 1',
          steps: [
            { tag: '1 — forme développée', text: '$f(x) = x^2-6x+5$' },
            { tag: '2 — on ajoute puis on retranche la moitié du coefficient de x, au carré', text: '$f(x)=x^2-6x+9-9+5$' },
            { tag: '3 — on reconnaît un carré parfait', text: '$f(x)=(x-3)^2-4$' },
          ],
          result: { tag: 'sommet', text: '$S(3\\,;\\,-4)$' },
        },
        {
          kind: 'atelier',
          tag: 'completer-le-carre-widget',
          label: 'Manipule toi-même — pourquoi « compléter le carré » ?',
          caption:
            'La méthode porte bien son nom. $x^2 + bx$ se dessine comme un carré et deux rectangles. Il ' +
            'manque un petit carré $\\left(\\dfrac{b}{2}\\right)^2$ pour obtenir un grand carré de côté $x + ' +
            '\\dfrac{b}{2}$. C\'est exactement le « $+\\,9 - 9$ » de l\'exemple ci-dessus ($b = 6$, ' +
            '$\\left(\\dfrac{6}{2}\\right)^2 = 9$).',
        },
        {
          kind: 'para',
          text:
            'a ≠ 1 ? Alors il faut d\'abord le **mettre en évidence** sur les deux premiers termes : ' +
            'l\'écrire une seule fois, devant une parenthèse. Ensuite seulement, tu complètes le carré :',
        },
        {
          kind: 'exemple',
          badge: 'a ≠ 1',
          steps: [
            { tag: '1 — a mis en évidence sur x² et x', text: '$f(x)=2x^2-8x+3=2(x^2-4x)+3$' },
            { tag: '2 — carré complété dans la parenthèse', text: '$f(x)=2(x^2-4x+4-4)+3=2[(x-2)^2-4]+3$' },
            { tag: '3 — a redistribué sur les deux termes', text: '$f(x)=2(x-2)^2-8+3=2(x-2)^2-5$' },
          ],
          result: { tag: 'sommet', text: '$S(2\\,;\\,-5)$' },
        },
        {
          kind: 'piege',
          text:
            'À l\'étape 3, le $-4$ sorti de la parenthèse doit être **multiplié par a** ! Fais-le avant de ' +
            'l\'ajouter au c de départ. L\'erreur la plus fréquente : le sortir tel quel, sans le multiplier ' +
            'par a.',
        },
        {
          kind: 'attention',
          label: 'Attention — lire le sommet sur la forme canonique',
          text:
            'Dans $f(x) = 3(x+2)^2 - 1$, le sommet est $S(-2\\,;\\,-1)$, et non $(2\\,;\\,-1)$. Écris $x + 2 ' +
            '= x - (-2)$ pour t\'en souvenir. C\'est le même piège du signe que pour la translation ' +
            'horizontale.',
        },
        {
          kind: 'para',
          text:
            'La méthode marche-t-elle pour **toutes** les fonctions du second degré ? Oui : refais ' +
            'les mêmes étapes avec des lettres à la place des nombres.',
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — la forme canonique générale',
          blocks: [
            {
              kind: 'para',
              text:
                'On veut démontrer que toute fonction $f(x) = ax^2+bx+c$ (avec $a \\neq 0$) peut s\'écrire $f(x) ' +
                '= a(x-x_S)^2+y_S$. On veut aussi trouver $x_S$ et $y_S$.',
            },
            {
              kind: 'para',
              text:
                '**Étape 1 — a mis en évidence sur les deux premiers termes** (possible car ' +
                '$a \\neq 0$) : $f(x) = a\\left(x^2+\\dfrac{b}{a}x\\right)+c$.',
            },
            {
              kind: 'para',
              text:
                '**Étape 2 — carré complété dans la parenthèse.** La moitié du coefficient de x vaut ' +
                '$\\dfrac{b}{2a}$. Comme $\\left(x+\\dfrac{b}{2a}\\right)^2 = x^2+\\dfrac{b}{a}x+\\dfrac{b^2}{4a^2}$, ' +
                'on a $x^2+\\dfrac{b}{a}x = \\left(x+\\dfrac{b}{2a}\\right)^2-\\dfrac{b^2}{4a^2}$.',
            },
            {
              kind: 'para',
              text:
                '**Étape 3 — a redistribué** sur les deux termes : ' +
                '$f(x) = a\\left(x+\\dfrac{b}{2a}\\right)^2 - a \\cdot \\dfrac{b^2}{4a^2} + c ' +
                '= a\\left(x+\\dfrac{b}{2a}\\right)^2 + c - \\dfrac{b^2}{4a}$.',
            },
            {
              kind: 'para',
              text:
                '**Conclusion.** On écrit $x + \\dfrac{b}{2a} = x - \\left(-\\dfrac{b}{2a}\\right)$. C\'est la ' +
                'forme canonique, avec $x_S = -\\dfrac{b}{2a}$ et $y_S = c - \\dfrac{b^2}{4a}$. On retrouve ' +
                'ainsi, d\'une autre façon, la formule du point [[#etudier]].',
            },
          ],
        },
        {
          kind: 'para',
          text:
            'La forme canonique explique aussi la règle de l\'image vue au point [[#etudier]]. Tout repose sur un carré, ' +
            'qui n\'est jamais négatif.',
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — l\'image, grâce à un carré positif',
          blocks: [
            {
              kind: 'para',
              text:
                'On veut démontrer que si $f(x) = a(x-x_S)^2+y_S$ avec $a > 0$, alors ' +
                '$\\operatorname{im} f = [y_S\\,;\\,{+\\infty}[$ (et ' +
                '$\\operatorname{im} f = ]{-\\infty}\\,;\\,y_S]$ si $a < 0$).',
            },
            {
              kind: 'para',
              text:
                '**Étape 1 — un carré n\'est jamais négatif.** Pour tout x, $(x-x_S)^2 \\geq 0$, et ' +
                'il vaut 0 seulement pour $x = x_S$.',
            },
            {
              kind: 'para',
              text:
                '**Étape 2 — on multiplie par a.** Comme $a > 0$, le sens de l\'inégalité ne change pas : ' +
                '$a(x-x_S)^2 \\geq 0$. On ajoute $y_S$ : $f(x) \\geq y_S$ pour tout x. Et $f(x_S) = a \\cdot 0 + ' +
                'y_S = y_S$. La valeur $y_S$ est donc atteinte : c\'est le minimum.',
            },
            {
              kind: 'para',
              text:
                '**Étape 3 — toute valeur au-dessus est atteinte.** Prends un nombre $k \\geq y_S$. Pour $x = x_S ' +
                '+ \\sqrt{\\dfrac{k-y_S}{a}}$, on a $(x-x_S)^2 = \\dfrac{k-y_S}{a}$, donc $f(x) = a \\cdot ' +
                '\\dfrac{k-y_S}{a} + y_S = k$. Ainsi, $\\operatorname{im} f = [y_S\\,;\\,{+\\infty}[$.',
            },
            {
              kind: 'para',
              text:
                '**Autre cas.** Si $a < 0$, multiplier par a renverse l\'inégalité : $a(x-x_S)^2 \\leq 0$, donc ' +
                '$f(x) \\leq y_S$. Alors $y_S$ est le maximum. De la même façon, $\\operatorname{im} f = ' +
                ']{-\\infty}\\,;\\,y_S]$.',
            },
          ],
        },
        {
          kind: 'historique',
          titre: 'Le mathématicien qui a donné son nom à l\'algèbre',
          text:
            'La technique que tu viens d\'utiliser, compléter le carré, vient d\'un seul homme : **Muhammad ' +
            'ibn Musa al-Khwarizmi**. Il travaille à Bagdad vers 820. Son livre s\'intitule Al-Jabr (« la ' +
            'réunion », en parlant des termes d\'une équation). C\'est le premier livre à présenter cette ' +
            'méthode de façon complète et ordonnée. Il l\'explique avec des mots plutôt qu\'avec des ' +
            'symboles. Le mot « al-jabr » a donné le mot français **algèbre**. Son propre nom, devenu « ' +
            'algorismi » en latin, a donné le mot **algorithme**. Le plus étonnant : ta méthode pour montrer ' +
            'le sommet suit la même idée géométrique que la sienne. Il la décrivait déjà il y a plus de 1200 ' +
            'ans.',
          image: {
            src: '/images/historique/al-khwarizmi.jpg',
            alt: 'Page d\'un manuscrit de l\'Al-Jabr d\'al-Khwarizmi',
            caption:
              'Page d\'un manuscrit de l\'Al-Jabr d\'al-Khwarizmi (copie de 1342), montrant une ' +
              'résolution géométrique d\'équations du second degré. Bibliothèque bodléienne, ' +
              'domaine public.',
          },
        },
        { kind: 'subheading', text: 'Trois écritures, trois informations' },
        {
          kind: 'featureTable',
          caption: 'Une même parabole, trois écritures',
          headers: ['Écriture', 'Forme', 'Ce qu\'on y lit'],
          rows: [
            ['développée', '${ax^2+bx+c}$', 'le point $(0\\,;\\,c)$'],
            ['canonique', '${a(x-x_S)^2+y_S}$', 'le sommet $S(x_S\\,;\\,y_S)$, l\'axe $x = x_S$'],
            ['factorisée', '${a(x-x_1)(x-x_2)}$', 'les zéros $x_1$ et $x_2$ (s\'il y en a)'],
          ],
        },
        {
          kind: 'exemple',
          badge: 'de la forme canonique aux deux autres',
          formula: 'Écris $f(x) = 2(x-3)^2 - 8$ sous forme développée, puis sous forme factorisée.',
          steps: [
            { tag: 'développer', text: '$2(x^2 - 6x + 9) - 8 = 2x^2 - 12x + 10$' },
            { tag: 'zéros, depuis la forme canonique', text: '$2(x-3)^2 = 8 \\iff (x-3)^2 = 4 \\iff x - 3 = \\pm 2 \\iff x = 1$ ou $x = 5$' },
          ],
          result: { tag: 'résultat', text: '$f(x) = 2x^2 - 12x + 10 = 2(x-1)(x-5)$' },
        },
        {
          kind: 'atelier',
          tag: 'trois-formes-widget',
          label: 'Manipule toi-même — une parabole, trois écritures',
          caption:
            'Une même parabole, trois écritures. Règle-la par son sommet ou par ses zéros. Puis clique sur ' +
            'une forme pour voir ce qu\'on y lit directement. On lit c sur la développée, le sommet sur la ' +
            'canonique, les zéros sur la factorisée.',
        },
        { kind: 'subheading', text: 'Retrouver l\'équation d\'une parabole' },
        {
          kind: 'exemple',
          badge: 'sommet et un point',
          formula: 'Une parabole a pour sommet $S(2\\,;\\,-1)$ et passe par le point $(0\\,;\\,3)$. Détermine son équation.',
          steps: [
            { tag: 'forme canonique avec le sommet', text: '$f(x) = a(x-2)^2 - 1$' },
            { tag: 'le point donne a', text: '$f(0) = 4a - 1 = 3 \\iff a = 1$' },
          ],
          result: { tag: 'résultat', text: '$f(x) = (x-2)^2 - 1 = x^2 - 4x + 3$' },
          illustration: {
            // f(x) = (x − 2)² − 1 : S(2 ; −1), P(0 ; 3), zéros 1 et 3.
            kind: 'curvePlot',
            curves: [{ fn: (x) => (x - 2) * (x - 2) - 1, tone: 'accent', xMin: -0.4, xMax: 4.4 }],
            xMin: -1,
            xMax: 5,
            xTicks: [-1, 1, 2, 3, 4, 5],
            yTicks: [-1, 1, 2, 3, 4],
            fixedYRange: { min: -2, max: 5 },
            points: [
              { x: 2, y: -1, label: 'S(2 ; −1)', tone: 'accent', labelPos: 'below' },
              { x: 0, y: 3, label: 'P(0 ; 3)', tone: 'good', labelPos: 'right' },
            ],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption: 'le sommet donne la forme a(x − 2)² − 1, le point P donne a = 1',
          },
        },
        {
          kind: 'exemple',
          badge: 'deux zéros et un point',
          formula: 'Une parabole coupe l\'axe des x en −1 et en 3, et passe par le point $(1\\,;\\,-8)$. Détermine son équation.',
          steps: [
            { tag: 'forme factorisée avec les zéros', text: '$f(x) = a(x+1)(x-3)$' },
            { tag: 'le point donne a', text: '$f(1) = a \\cdot 2 \\cdot (-2) = -4a = -8 \\iff a = 2$' },
          ],
          result: { tag: 'résultat', text: '$f(x) = 2(x+1)(x-3) = 2x^2 - 4x - 6$' },
          illustration: {
            // f(x) = 2(x + 1)(x − 3) : zéros −1 et 3, P(1 ; −8) (c'est aussi le sommet : 1 est le
            // milieu de −1 et 3).
            kind: 'curvePlot',
            curves: [{ fn: (x) => 2 * (x + 1) * (x - 3), tone: 'accent', xMin: -1.7, xMax: 3.7 }],
            xMin: -2,
            xMax: 4,
            xTicks: [-2, 1, 2, 4],
            yTicks: [-8, -6, -4, -2, 2, 4, 6],
            fixedYRange: { min: -10, max: 8 },
            roots: [
              { x: -1, label: '−1' },
              { x: 3, label: '3' },
            ],
            points: [{ x: 1, y: -8, label: 'P(1 ; −8)', tone: 'good', labelPos: 'right' }],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption: 'les zéros −1 et 3 donnent la forme a(x + 1)(x − 3), le point P donne a = 2',
          },
        },
        {
          kind: 'atelier',
          tag: 'parabole-par-points-widget',
          label: 'Manipule toi-même — retrouver l\'équation',
          caption:
            'Un sommet (ou deux zéros) et un point suffisent pour retrouver l\'équation d\'une parabole. Suis ' +
            'le calcul de a pas à pas. En mode Défi, lis S et P sur le quadrillage et trouve a du premier ' +
            'coup.',
        },
        {
          kind: 'entrainement',
          title: 'Retrouver l’équation d’une parabole',
          generatorId: 'gen125',
          description: [
            'Tu reçois un sommet et un point, deux zéros et un point, trois points ou une parabole tracée. ' +
              'Choisis la forme de départ : canonique, factorisée ou développée. Calcule a (ou a et b, grâce à ' +
              'un système de deux équations). Puis écris l\'équation sous forme développée.',
          ],
          chantier: '4e',
          whereLabel: '4e → « 125. Retrouver l’équation d’une parabole »',
        },
        {
          kind: 'entrainement',
          title: 'Forme canonique et transformations',
          generatorId: 'gen9',
          description: [
            'Un exercice complet et guidé : forme canonique, translation horizontale, étirement ou ' +
              'compression et symétrie, puis translation verticale. Les courbes déjà confirmées restent ' +
              'tracées.',
          ],
          chantier: '4e',
          whereLabel: '4e → « 9. Forme canonique et transformations »',
        },
        {
          kind: 'entrainement',
          title: 'Trois écritures d\'une parabole',
          generatorId: 'gen126',
          description: [
            'Passe d\'une écriture à l\'autre. Développe une forme canonique ou factorisée. Cherche les zéros ' +
              'sur la forme canonique, ou vois qu\'il n\'y en a pas. Mets a en évidence et complète le carré. ' +
              'Lis ou calcule le sommet. Toute écriture juste est acceptée, mais la forme demandée est ' +
              'contrôlée.',
          ],
          chantier: '4e',
          whereLabel: '4e → « 126. Trois écritures d\'une parabole »',
        },
        {
          kind: 'entrainement',
          title: 'Associer paraboles et équations',
          generatorId: 'gen128',
          description: [
            'Quatre équations, quatre paraboles dans le désordre. Retrouve laquelle va avec laquelle. Lis le ' +
              'sommet, le sens, les zéros ou l\'ordonnée à l\'origine. Les pièges : le signe dans la ' +
              'parenthèse, a et −a, a et 1⁄a, les signes des zéros.',
          ],
          chantier: '4e',
          whereLabel: '4e → « 128. Associer paraboles et équations »',
        },
      ],
    },
    {
      id: 'utiliser',
      number: 3,
      title: 'Utiliser la fonction du second degré',
      kicker: 'modéliser une situation concrète, trouver un optimum',
      titreCourt: 'Modéliser et optimiser',
      partie: 'S\'en servir, puis réviser',
      essentiel: [
        'Modéliser se fait toujours en 3 étapes. On choisit la variable x. On écrit la grandeur à étudier ' +
        'avec cette seule variable. On fixe le **domaine de validité**.',
        'L\'optimum est au sommet si son abscisse appartient au domaine de validité. Sinon, il est à une ' +
        'des **bornes** du domaine.',
      ],
      enTroisPhrases: [
        'On se sert de la parabole pour trouver le meilleur résultat dans un problème.',
        'On choisit la variable $x$, on écrit la grandeur avec $x$, puis on fixe le **domaine de validité**.',
        'Le maximum ou le minimum est au sommet ; si le sommet sort du domaine, il est à une **borne**.',
      ],
      cartes: [
        { question: 'Quelles sont les 3 étapes pour modéliser une situation ?', reponse: 'Choisir la variable x, exprimer la grandeur avec x, définir le domaine de validité.' },
        { question: 'Le sommet tombe hors du domaine de validité : où est l\'optimum réel ?', reponse: 'À une des bornes du domaine, jamais au sommet théorique.' },
        { question: 'Pour quelle largeur x l\'aire $A(x) = -2x^2 + 40x$ est-elle maximale, sur $]0\\,;\\,20[$ ?', reponse: '$x = -\\dfrac{40}{2 \\cdot (-2)} = 10$, dans le domaine : $A(10) = 200$ m².' },
      ],
      blocks: [
        { kind: 'video', title: 'Utiliser la fonction : modéliser, optimiser, résoudre en contexte', youtubeId: 'qXbyPY-Y1A0' },
        {
          kind: 'para',
          text:
            'La fonction du second degré n\'est pas juste un objet de maths ! Elle décrit des situations ' +
            'réelles : une aire, un revenu selon un prix, la trajectoire d\'un objet. Il faut alors savoir ' +
            'trouver le meilleur résultat, un maximum ou un minimum. Ce meilleur résultat s\'appelle un ' +
            '**optimum**.',
        },
        { kind: 'subheading', text: 'Modéliser une situation concrète' },
        {
          kind: 'para',
          text: '**Modéliser**, c\'est traduire un énoncé en une fonction $f(x)=ax^2+bx+c$. On le fait toujours ' +
          'en 3 étapes :',
        },
        {
          kind: 'methode',
          items: [
            'Choisis une **variable** x : la quantité qui change (une longueur, un prix, un temps…).',
            'Écris la grandeur à étudier avec cette seule variable. Une grandeur, c\'est ce qu\'on mesure : ' +
            'une aire, un revenu, une hauteur…',
            'Définis le **domaine de validité** : les valeurs de x qui ont un sens dans la vraie ' +
              'situation. Jamais une longueur négative, par exemple !',
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'fencedEnclosure',
            wallLabel: 'mur existant',
            sideLabel: 'x',
            baseLabel: 'L − 2x',
            caption:
              'un enclos rectangulaire, collé à un mur. La longueur de clôture L est fixée. L\'aire A(x) = x(L ' +
              '− 2x) est une fonction du second degré de la largeur x.',
          },
        },
        {
          kind: 'exemple',
          badge: 'en contexte — aire d\'un enclos',
          steps: [
            { tag: '1 — variable', text: 'x = la largeur des deux côtés perpendiculaires au mur (en mètres)' },
            { tag: '2 — fonction, avec L = 40 m de clôture disponible', text: '$A(x) = x(40-2x) = -2x^2+40x$' },
          ],
          result: {
            tag: '3 — domaine de validité',
            text: '$x>0$ (une largeur) et $40-2x>0$ (une longueur) → $x \\in\\ ]0\\,;\\,20[$',
          },
        },
        { kind: 'subheading', text: 'Trouver l\'optimum' },
        {
          kind: 'intuition',
          label: 'Pourquoi il faut vérifier le domaine',
          text:
            'Imagine un sentier de randonnée qui grimpe vers un sommet, mais qui s\'arrête avant de ' +
            'l\'atteindre. Le point le plus haut du sentier n\'est pas le sommet de la montagne. C\'est ' +
            'l\'endroit où le sentier s\'arrête : le point le plus haut que tu peux vraiment atteindre. ' +
            'C\'est pareil pour une fonction limitée à un domaine de validité. Le sommet théorique, c\'est ' +
            'celui de la parabole entière. S\'il tombe hors de ce domaine, l\'optimum réel est là où le ' +
            'domaine s\'arrête. Il est à une borne : un bout du domaine.',
        },
        {
          kind: 'para',
          text:
            'La fonction est posée ? L\'optimum mathématique, c\'est simplement son **sommet**. ' +
            'Mais attention : il faut toujours vérifier qu\'il tombe **dans** le domaine de ' +
            'validité !',
        },
        {
          kind: 'list',
          items: [
            'L\'abscisse du sommet appartient au domaine de validité ? Alors l\'optimum réel est au sommet.',
            'Sinon, la fonction est monotone sur tout le domaine : toujours croissante, ou toujours ' +
              'décroissante. L\'optimum réel est alors à une des **bornes** du domaine, jamais au sommet ' +
              'théorique !',
          ],
        },
        {
          kind: 'exemple',
          badge: 'cas 1 — le sommet tombe dans le domaine',
          formula: '$A(x) = -2x^2+40x$ (l’enclos ci-dessus), domaine $]0\\,;\\,20[$',
          steps: [{ tag: 'sommet', text: '$x=10$, qui appartient bien à $]0\\,;\\,20[$' }],
          result: { tag: 'aire maximale', text: '$A(10) = -200+400 = 200$ m²' },
        },
        {
          kind: 'exemple',
          badge: 'cas 2 — le sommet tombe hors du domaine',
          formula:
            'Même enclos, avec une contrainte en plus : un massif de fleurs impose $x \\ge 12$, donc ' +
            '$x \\in [12\\,;\\,20[$. Quelle est l\'aire maximale ?',
          steps: [
            { tag: 'le sommet x = 10 est hors du domaine', text: 'sur $[12\\,;\\,20[$, la fonction est entièrement décroissante : le sommet est déjà passé' },
            { tag: 'optimum à la borne gauche', text: '$A(12) = -288 + 480 = 192$' },
          ],
          result: { tag: 'aire maximale', text: '192 m², atteinte en $x = 12$. C\'est moins que les 200 m² du sommet, jamais plus.' },
          illustration: {
            // A(x) = −2x² + 40x : sommet (10 ; 200) hors de [12 ; 20[, A(12) = 192, A(20) = 0 (exclu).
            kind: 'curvePlot',
            curves: [
              { fn: (x) => -2 * x * x + 40 * x, tone: 'faint', xMin: 0, xMax: 12 },
              { fn: (x) => -2 * x * x + 40 * x, tone: 'accent', xMin: 12, xMax: 20 },
            ],
            shadedRegions: [{ from: 12, to: 20, upper: (x) => -2 * x * x + 40 * x, tone: 'good' }],
            xMin: 0,
            xMax: 23,
            xTicks: [5, 10, 12, 15, 20],
            yTicks: [50, 100, 150, 200],
            fixedYRange: { min: -15, max: 250 },
            points: [
              { x: 10, y: 200, label: 'sommet (10 ; 200)', tone: 'bad', labelPos: 'above' },
              { x: 12, y: 192, label: '', tone: 'good' },
              { x: 20, y: 0, label: '', tone: 'accent', style: 'open' },
            ],
            textLabels: [{ x: 14, y: 222, text: 'optimum (12 ; 192)', tone: 'good', anchor: 'start' }],
            xAxisLabel: 'x (m)',
            yAxisLabel: 'aire (m²)',
            caption:
              'Domaine de validité [12 ; 20[ (zone verte) : la courbe y descend tout du long. Le sommet x = 10 ' +
              'est hors du domaine. L\'optimum réel est donc à la borne x = 12 : 192 m².',
          },
        },
        {
          kind: 'exemple',
          badge: 'trajectoire — hauteur maximale',
          formula:
            'Un ballon est lancé depuis 25 m de haut. Après t secondes, sa hauteur (en m) vaut $h(t) = -5t^2 ' +
            '+ 20t + 25$, pour $t \\in [0\\,;\\,5]$. Quelle hauteur maximale atteint-il, et quand ?',
          steps: [
            { tag: 'abscisse du sommet', text: '$t_S = -\\dfrac{20}{2\\cdot(-5)} = 2$, qui appartient au domaine' },
            { tag: 'ordonnée du sommet', text: '$h(2) = -20 + 40 + 25 = 45$' },
          ],
          result: { tag: 'résultat', text: '45 m, au bout de 2 s. Quand touche-t-il le sol ? Il faut résoudre $h(t) = 0$ : c\'est le sujet de [[4e/equations-inequations-second-degre#resoudre]].' },
          illustration: {
            // h(t) = −5t² + 20t + 25 sur [0 ; 5] : départ (0 ; 25), sommet (2 ; 45), sol en t = 5.
            kind: 'curvePlot',
            curves: [{ fn: (t) => -5 * t * t + 20 * t + 25, tone: 'accent', xMin: 0, xMax: 5 }],
            xMin: 0,
            xMax: 5.5,
            xTicks: [1, 2, 3, 4, 5],
            yTicks: [10, 20, 25, 30, 40, 45],
            fixedYRange: { min: -4, max: 52 },
            points: [
              { x: 0, y: 25, label: 'départ (0 ; 25)', tone: 'good', labelPos: 'right' },
              { x: 2, y: 45, label: 'S(2 ; 45)', tone: 'accent', labelPos: 'above' },
            ],
            xAxisLabel: 't (s)',
            yAxisLabel: 'h (m)',
            caption: 'la hauteur monte jusqu\'au sommet S(2 ; 45), puis redescend jusqu\'au sol en t = 5',
          },
        },
        {
          kind: 'atelier',
          tag: 'optimisation-enclos-widget',
          label: 'Manipule toi-même — chercher l\'optimum',
          caption:
            'Fais varier la largeur, le prix ou le temps. Observe la grandeur à optimiser sur la scène et sur ' +
            'la courbe. Le maximum est au sommet… sauf si le sommet sort du domaine. Réduis le domaine et ' +
            'regarde l\'optimum glisser à la borne.',
        },
        {
          kind: 'application',
          titre: 'Fixer un prix de vente qui maximise un revenu',
          illustrations: [
            {
              kind: 'curvePlot',
              curves: [{ fn: (p) => -2 * p * p + 80 * p, tone: 'accent' }],
              xMin: 0,
              xMax: 40,
              xTicks: [10, 20, 30],
              yTicks: [200, 400, 600, 800],
              points: [
                { x: 20, y: 800, label: 'prix optimal', tone: 'good', labelPos: 'above' },
                { x: 10, y: 600, label: '', tone: 'bad' },
                { x: 30, y: 600, label: '', tone: 'bad' },
              ],
              xAxisLabel: 'prix (€)',
              yAxisLabel: 'revenu (€)',
              caption:
                'Exemple avec une demande $q(p)=80-2p$ : c\'est le nombre d\'objets vendus au prix p. Le revenu ' +
                '$R(p)=p(80-2p)=-2p^2+80p$ est le plus haut à $p=20\\,€$ (revenu de 800 €). À 10 € comme à 30 €, ' +
                'le revenu retombe au même niveau (600 €). Ces deux prix sont pourtant très différents, de chaque ' +
                'côté du sommet. S\'éloigner du sommet, dans un sens ou dans l\'autre, coûte toujours.',
            },
          ],
          text:
            'Une entreprise qui baisse son prix de vente attire plus de clients, mais gagne moins sur chaque ' +
            'vente. Et c\'est l\'inverse si elle augmente son prix. Supposons que le nombre d\'acheteurs soit ' +
            'une fonction du premier degré du prix. Alors le revenu total (prix × quantité vendue) est une ' +
            'fonction du second degré du prix. C\'est exactement comme l\'aire de l\'enclos, qui était une ' +
            'fonction de sa largeur. Trouver le prix qui donne le plus grand revenu revient donc à trouver le ' +
            'sommet de cette parabole. C\'est la même démarche que pour l\'enclos, appliquée cette fois à une ' +
            'décision commerciale. Au-delà de ce sommet, chaque euro de plus fait perdre plus de clients ' +
            'qu\'il n\'en rapporte.',
          domaines: ['Économie', 'Gestion'],
        },
        {
          kind: 'entrainement',
          title: 'Problèmes d\'optimisation',
          generatorId: 'gen55',
          description: [
            'Modélise une grandeur du second degré à partir d’une histoire (aire, revenu, ' +
              'trajectoire, coût de production…). Trouve son domaine de validité. Puis décide : ' +
              'l’optimum réel est-il au sommet ou à une borne ?',
          ],
          chantier: '4e',
          whereLabel: '4e → « 55. Problèmes d’optimisation »',
        },
        {
          kind: 'para',
          text:
            'Une situation concrète peut aussi demander **quand** une grandeur atteint ou dépasse un seuil, ' +
            'une valeur fixée. On résout alors une équation ou une inéquation du second degré. Une inéquation ' +
            'ressemble à une équation, mais avec <, >, ≤ ou ≥ à la place de =. Tu l\'apprendras dans ' +
            '[[4e/equations-inequations-second-degre#contexte]], une fois les méthodes de résolution vues.',
        },
      ],
    },
    {
      id: 'revision',
      number: 4,
      title: 'Révision — vrai ou faux',
      kicker: '350 affirmations, 10 thèmes, tout le chapitre à réviser',
      titreCourt: 'Révision : vrai ou faux',
      partie: 'S\'en servir, puis réviser',
      essentiel: [
        'Le quiz vrai/faux reprend tout le chapitre en 10 thèmes de 35 affirmations, dans l\'ordre des 3 ' +
        'parties. Tu as un seul essai par question, et la justification est toujours donnée.',
      ],
      enTroisPhrases: [
        'Ce point reprend tout le chapitre sur la fonction du second degré.',
        'Tu révises l\'allure, le sommet, la forme canonique et les problèmes de maximum ou de minimum.',
        'Pour chaque phrase vrai ou faux, lis la justification, même si tu as bien répondu.',
      ],
      cartes: [
        { question: 'Une copie transforme $2[(x-2)^2 - 4] + 3$ en $2(x-2)^2 - 4 + 3$. Quelle est l\'erreur ?', reponse: 'Le $-4$ doit être multiplié par a : $2(x-2)^2 - 8 + 3 = 2(x-2)^2 - 5$.' },
        { question: 'Sommet $S(2\\,;\\,-5)$, $a > 0$ : une copie donne $\\operatorname{im} f = [2\\,;\\,{+\\infty}[$. Quelle est l\'erreur ?', reponse: 'Elle a pris l\'abscisse du sommet : l\'image est $[-5\\,;\\,{+\\infty}[$.' },
      ],
      blocks: [
        { kind: 'video', title: 'Révision : la synthèse du chapitre en 2 minutes', youtubeId: 'vpgVztac-9g' },
        {
          kind: 'para',
          text:
            '350 affirmations, en 10 thèmes de 35, dans l\'ordre des 3 parties du chapitre. Point [[#etudier]] : ' +
            'coefficients et allure, lecture de a, b et c sur un graphique, tableau de valeurs et différences ' +
            'secondes. Toujours au point [[#etudier]] : zéros par factorisation, domaine, image et tableaux. Point [[#transformer]] : ' +
            'transformations, forme canonique et sommet, compléter le carré, trois écritures, retrouver ' +
            'l\'équation. Point [[#utiliser]] : optimisation. Les équations et inéquations en contexte sont révisées dans ' +
            'le quiz de [[4e/equations-inequations-second-degre#revision]]. Tu as un seul essai par question. ' +
            'La justification est toujours donnée.',
        },
        {
          kind: 'astuce',
          text:
            'Aucune affirmation ne demande de formule générale pour les zéros. Tu ne l\'as pas encore vue ! ' +
            'Tous les zéros s\'obtiennent en factorisant, ou en réfléchissant à la place du sommet.',
        },
        {
          kind: 'entrainement',
          title: 'La fonction du second degré — quiz vrai/faux',
          generatorId: 'gen60',
          description: [
            'Choisis un thème et teste-toi sur 350 affirmations déjà écrites. Tu as un seul essai par ' +
              'question, et la justification est toujours montrée.',
          ],
          chantier: '4e',
          whereLabel: '4e → « 60. Quiz vrai/faux — La fonction du second degré »',
        },
        {
          kind: 'entrainement',
          title: 'Détective d\'erreurs : fonction du second degré',
          generatorId: 'gen127',
          description: [
            'Un élève a cherché un sommet, une forme canonique, une image ou un maximum. Une ligne de sa ' +
              'copie est fausse : trouve-la et nomme l\'erreur. Par exemple : b recopié sans son signe, « − » ' +
              'de la formule oublié, nombre non multiplié par a. Ou encore : (x + 2)² lu S(2 ; …), image avec ' +
              'l\'abscisse du sommet, sommet hors du domaine… Puis donne le résultat correct.',
          ],
          chantier: '4e',
          whereLabel: '4e → « 127. Détective d\'erreurs : fonction du second degré »',
        },
      ],
    },
  ],

  formulaire: {
    groups: [
      {
        title: 'Coefficients et allure',
        formulas: [
          { text: '$a>0$ → minimum — $a<0$ → maximum' },
          { text: '$c = f(0)$ : ordonnée à l\'origine, point $(0\\,;\\,c)$' },
          { text: 'axe à gauche de Oy ⟺ a et b de même signe ; axe à droite ⟺ signes opposés ; axe = Oy ⟺ $b = 0$' },
          { text: '$|a|$ grand → parabole resserrée, $|a|$ proche de 0 → aplatie' },
        ],
      },
      {
        title: 'Tableau de valeurs',
        formulas: [
          { text: 'différences premières constantes → premier degré ; différences secondes constantes → second degré' },
          { text: 'différence seconde $= 2a$', condition: 'x de 1 en 1' },
          { text: '$c = f(0)$, puis $f(1) = a + b + c$ donne b' },
        ],
      },
      {
        title: 'Sommet et axe de symétrie',
        formulas: [
          { text: '$x_S = -\\dfrac{b}{2a}$' },
          { text: '$y_S = f(x_S)$' },
          { text: 'axe de symétrie : $x = x_S$' },
          { text: '$x_S = \\dfrac{x_1+x_2}{2}$', condition: 'si $f(x_1) = f(x_2)$, par exemple deux zéros' },
        ],
      },
      {
        title: 'Domaine et image',
        formulas: [
          { text: '$\\operatorname{dom} f = \\mathbb{R}$' },
          { text: '$\\operatorname{im} f = [y_S\\,;\\,{+\\infty}[$', condition: 'si $a>0$' },
          { text: '$\\operatorname{im} f = ]{-\\infty}\\,;\\,y_S]$', condition: 'si $a<0$' },
        ],
      },
      {
        title: 'Zéros et signe',
        formulas: [
          { text: '$f(x) = a(x-x_1)(x-x_2)$ : zéros $x_1$ et $x_2$', condition: 'un produit est nul si un facteur l\'est' },
          { text: 'entre les zéros : signe opposé à $a$' },
          { text: 'à l\'extérieur des zéros : signe de $a$' },
          { text: 'aucun zéro : signe de $a$ partout ; un zéro double : signe de $a$ des deux côtés' },
        ],
      },
      {
        title: 'Transformations',
        formulas: [
          { text: '$y=(x-p)^2+q$ — translation horizontale $p$, verticale $q$' },
          { text: '$(x-p)^2$ : vers la droite si $p>0$, vers la gauche si $p<0$ ; $(x+3)^2 = (x-(-3))^2$' },
          { text: '$|a|>1$ étire (EV), $0<|a|<1$ comprime (CV) ; $a<0$ retourne la courbe (SOX)' },
          { text: '$|a| = \\dfrac{\\text{EV}}{\\text{CV}}$', condition: 'EV et CV combinés' },
          { text: 'du sommet, 1 vers la droite : la courbe passe par $(x_S+1\\,;\\,y_S+a)$', condition: 'lire a sur un graphique' },
        ],
      },
      {
        title: 'Forme canonique',
        formulas: [
          { text: '$f(x)=a(x-x_S)^2+y_S$, sommet $S(x_S\\,;\\,y_S)$' },
          { text: '$x^2+bx = \\left(x+\\dfrac{b}{2}\\right)^2-\\left(\\dfrac{b}{2}\\right)^2$', condition: 'compléter le carré' },
          { text: '$ax^2+bx+c = a\\left(x^2+\\dfrac{b}{a}x\\right)+c$', condition: 'si $a \\neq 1$ : a mis en évidence d\'abord' },
          { text: '$ax^2+bx+c = a\\left(x+\\dfrac{b}{2a}\\right)^2+c-\\dfrac{b^2}{4a}$' },
        ],
      },
      {
        title: 'Trois écritures et équation',
        formulas: [
          { text: '$ax^2+bx+c$ (lit c) — $a(x-x_S)^2+y_S$ (lit S) — $a(x-x_1)(x-x_2)$ (lit les zéros)', condition: 'trois écritures' },
          { text: 'sommet connu : $f(x) = a(x-x_S)^2+y_S$, puis un point donne a' },
          { text: 'zéros connus : $f(x) = a(x-x_1)(x-x_2)$, puis un point donne a' },
        ],
      },
      {
        title: 'Optimiser en contexte',
        formulas: [
          { text: 'domaine de validité : chaque longueur, prix, durée… $> 0$ (ex. $x>0$ et $40-2x>0$)' },
          { text: 'optimum réel $=$ sommet', condition: 'si $x_S$ appartient au domaine de validité' },
          { text: 'sinon, optimum réel à une borne du domaine de validité : comparer les valeurs aux bornes' },
        ],
      },
    ],
  },

  recap: {
    items: [
      '**Coefficient** $\\boldsymbol{a}$ — son signe donne le sens d\'ouverture (minimum ou maximum). ' +
        'Sa valeur absolue donne l\'allure (resserrée ou aplatie). $b$ et $c$ n\'y changent rien.',
      '**Lire et reconnaître** — sur un graphique : $a$ par l\'ouverture, $c = f(0)$, $b$ par la ' +
        'position de l\'axe et le signe de $a$. Dans un tableau de valeurs ($x$ de 1 en 1) : ' +
        'différences secondes constantes, égales à $2a$.',
      '**Sommet et axe** — $S(x_S\\,;\\,y_S)$ est le point le plus bas ou le plus haut, $x=x_S$ son axe ' +
        'de symétrie. $x_S = -\\dfrac{b}{2a}$, $y_S = f(x_S)$. Deux points de même hauteur suffisent ' +
        'aussi à le retrouver par leur milieu.',
      '**Domaine et image** — $\\operatorname{dom} f = \\mathbb{R}$, toujours. ' +
        '$\\operatorname{im} f = [y_S\\,;\\,{+\\infty}[$ si $a>0$, $]{-\\infty}\\,;\\,y_S]$ si $a<0$.',
      '**Zéros et signe** — 0, 1 ou 2 racines réelles. Entre les racines : signe opposé à $a$. À ' +
        'l\'extérieur : signe de $a$.',
      '**Transformations** — $y = a(x-p)^2+q$ : translation horizontale $p$ (vers la droite si $p > ' +
        '0$), verticale $q$ ; $|a| > 1$ étire, $0 < |a| < 1$ comprime, $a < 0$ retourne la courbe.',
      '**Forme canonique** — $f(x)=a(x-x_S)^2+y_S$. On l\'obtient en complétant le carré. Si $a \\neq ' +
        '1$, on met $a$ en évidence avant.',
      '**Trois écritures** — développée (lit $c$), canonique (lit le sommet), factorisée (lit les ' +
        'zéros). Pour retrouver une équation : sommet + un point, ou zéros + un point, donnent $a$.',
      '**En contexte** — modélise (variable → grandeur → domaine de validité). Puis vérifie si ' +
        'le sommet théorique tombe dans ce domaine, avant de conclure à un optimum réel.',
    ],
    checklist: {
      items: [
        'Ai-je développé l\'expression, avant de dire que c\'est bien une fonction du second degré ?',
        'Ai-je vérifié le signe de $a$, avant de parler de minimum ou de maximum ?',
        'Pour lire le signe de $b$ sur un graphique, ai-je tenu compte du signe de $a$ ?',
        'Dans $a(x+2)^2-1$, ai-je bien lu $x_S = -2$, et non $2$ ?',
        'En complétant le carré, ai-je bien redistribué $a$ sur le terme sorti de la parenthèse ?',
        'En contexte, ai-je vérifié le domaine de validité réel, et pas seulement le domaine mathématique ' +
          '? Le sommet (ou la borne choisie) doit y être.',
      ],
    },
    forward:
      'La forme canonique et les racines reviennent dans le chapitre sur les équations du ' +
      'second degré. Une formule générale y donne les zéros, même quand la factorisation ' +
      'directe n\'est pas évidente.',
  },
  lexique: lexiqueFonctionSecondDegre,
}
