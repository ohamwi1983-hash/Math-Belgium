import type { ChapterContent } from '../../types'
import { lexiqueCercleTrigonometriqueTriangles } from '../../lexiques/4e/cercle-trigonometrique-triangles'

const D2R = Math.PI / 180

export const cercleTrigonometriqueTriangles: ChapterContent = {
  level: '4e',
  levelSlug: '4e',
  chapterNumber: 5,
  title: 'Cercle trigonométrique & triangles quelconques',
  slug: 'cercle-trigonometrique-triangles',
  lede:
    "Dans ce chapitre, tu vas d'abord apprendre à parler de n'importe quel angle. Même " +
    "au-delà de 90° ! Pour ça, tu vas utiliser le **cercle trigonométrique**. C'est le cercle qui " +
    "sert à définir sinus et cosinus pour tout angle. Ensuite, tu vas résoudre des triangles " +
    "quelconques : des triangles qui ne sont ni rectangles ni isocèles. Pour eux, les formules du " +
    "triangle rectangle ne suffisent pas.",

  intro: {
    title: 'Avant de commencer : pourquoi un cercle ?',
    blocks: [
      { kind: 'video', title: 'Avant de commencer : pourquoi un cercle ?', youtubeId: 'BEENBO9yI2s' },
      {
        kind: 'para',
        text:
          'Dans un triangle rectangle, sinus et cosinus n\'existent que pour des angles ' +
          '**entre 0° et 90°**. Ça pose problème : $\\sin(150°)$ ou $\\cos(215°)$ n\'ont alors ' +
          'aucun sens ! Le **cercle trigonométrique** résout ce problème. Il redéfinit sinus et ' +
          'cosinus comme de simples **coordonnées**. Grâce à lui, sinus et cosinus ont un sens ' +
          'pour **n\'importe quel angle**.',
      },
      {
        kind: 'rappel',
        label: 'Rappel — le cercle trigonométrique',
        items: [
          'C\'est le cercle de **rayon 1**, centré à l\'origine d\'un repère. Un angle θ se ' +
            'place en partant de la moitié droite de l\'axe horizontal. On tourne dans le **sens direct** ' +
            '(le sens inverse des aiguilles d\'une montre). On arrive alors sur un point du ' +
            'cercle, noté M(θ). Par définition, M(θ) a pour coordonnées (cos θ ; sin θ).',
          'Dans ce chapitre, on travaille toujours en **degrés** (les radians arrivent en 5e). ' +
            'On ramène toujours un angle dans l\'intervalle [0° ; 360°[, entre 0° compris et 360° non ' +
            'compris. On dit qu\'on **réduit** l\'angle : on obtient l\'angle réduit.',
          'Un angle **négatif** se place en tournant dans l\'autre sens : celui des aiguilles d\'une ' +
            'montre. Ainsi, −120° arrive au même point que 240°. Un angle **plus grand que 360°** fait ' +
            'plus d\'un tour : 430° arrive au même point que 70°.',
          'Un angle avec ce sens de rotation s\'appelle un **angle orienté**. C\'est différent ' +
            'd\'un angle ordinaire, qui n\'est qu\'une mesure, sans sens de rotation. ' +
            'Sur tous les schémas de ce chapitre, la **flèche** sur l\'arc d\'un angle montre ce ' +
            'sens direct.',
        ],
      },
      {
        kind: 'rappel',
        label: 'Rappel — que devient M(θ) tout près des axes ?',
        items: [
          'Dans le quadrant I (le quart de cercle en haut à droite), regarde ce qui se passe près ' +
            'des axes. Quand θ se rapproche de 0°, M(θ) se rapproche de l\'axe horizontal. Son ' +
            'cosinus se rapproche alors de 1, et son sinus de 0. Quand θ se rapproche de 90°, ' +
            'c\'est l\'inverse. M(θ) se rapproche de l\'axe vertical : son cosinus se rapproche de 0, ' +
            'et son sinus de 1. Retiens ça : ça t\'aide à retrouver de tête le sens d\'une valeur ' +
            'remarquable, sans recalculer (point [[#remarquables]]).',
        ],
      },
    ],
  },

  sections: [
    {
      id: 'cercle',
      number: 1,
      title: 'Le cercle trigonométrique : placer et lire un angle',
      kicker: "trouve le quadrant, le signe, et l'angle du premier quadrant",
      titreCourt: 'Placer un angle',
      partie: 'Le cercle trigonométrique',
      essentiel: [
        'Le quadrant de θ donne les signes. En I, sin, cos et tan sont positifs ; en II, seul sin est positif. En III, seule tan est positive ; en IV, seul cos est positif. $\\tan\\theta = \\dfrac{\\sin\\theta}{\\cos\\theta}$, sauf en 90° et 270°.',
        'Ramène d\'abord l\'angle dans [0° ; 360°[ par des tours de 360°. Angle du premier quadrant : θ (I), 180° − θ (II), θ − 180° (III), 360° − θ (IV).',
        '0°, 90°, 180° et 270° n\'appartiennent à aucun quadrant : on donne directement leur valeur exacte.',
      ],
      enTroisPhrases: [
        'Sur le cercle trigonométrique, on place un angle et on lit son sinus et son cosinus.',
        'Les signes : tout est positif en I ; seul sin en II, seule tan en III, seul cos en IV.',
        'Ramène d\'abord l\'angle dans [0° ; 360°[ en enlevant des tours de 360°.',
      ],
      cartes: [
        { question: 'Dans quel quadrant tombe 240°, et quels sont les signes ?', reponse: 'Quadrant III : sin et cos négatifs, tan positive.' },
        { question: 'Quel est l\'angle du premier quadrant de 150° ?', reponse: '180° − 150° = 30°.' },
        { question: 'Ramène −120° dans [0° ; 360°[.', reponse: '−120° + 360° = 240°.' },
        { question: 'Pourquoi tan 90° n\'existe-t-elle pas ?', reponse: '$\\cos 90^{\\circ} = 0$ : le quotient $\\dfrac{\\sin\\theta}{\\cos\\theta}$ n\'est pas défini.' },
      ],
      blocks: [
        { kind: 'video', title: 'Placer et lire un angle : quadrants, signes, angle du premier quadrant, tangente', youtubeId: '15kSJpPlfhs' },
        {
          kind: 'para',
          text:
            'Les deux axes découpent le cercle en **4 quadrants**, quatre quarts de cercle. Ils sont ' +
            'numérotés de I à IV dans le sens direct, à partir d\'en haut à droite. Le quadrant où tombe θ donne ' +
            'le **signe** de son sinus, de son cosinus et de sa tangente. Tu le sais donc avant même de ' +
            'calculer quoi que ce soit !',
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'circleAngles',
            showQuadrants: true,
            points: [{ angle: 150 * D2R, label: 'M(θ)', tone: 'accent' }],
            projectToXAxis: true,
            projectToYAxis: true,
            angleArcs: [
              { from: 0, to: 150 * D2R, tone: 'accent', radiusPx: 42, arrow: true, label: 'θ' },
              { from: 150 * D2R, to: 180 * D2R, tone: 'good', radiusPx: 26, label: 'réf=30°' },
            ],
            freeLabels: [
              { x: Math.cos(150 * D2R), y: -0.1, text: 'cos θ' },
              { x: -0.14, y: Math.sin(150 * D2R), text: 'sin θ' },
            ],
            caption:
              'θ = 150° est dans le quadrant II. Son angle du premier quadrant (l’angle de ' +
              'référence) vaut 180° − 150° = 30°.',
          },
        },
        {
          kind: 'historique',
          titre: 'L\'invention du sinus — un demi-accord, pas un angle',
          text:
            'Les astronomes grecs calculaient déjà avec des **cordes** plutôt qu\'avec des sinus. ' +
            'Une corde est un segment qui relie deux points d\'un cercle. Vers 500, l\'astronome et ' +
            'mathématicien indien **Âryabhata** introduit la notion de jyā, dans son livre ' +
            'Âryabhatiya. Jyā veut dire « corde d\'arc ». Après plusieurs traductions, en arabe puis ' +
            'en latin, ce mot est devenu « sinus ». La jyā, c\'est en gros la **moitié** d\'une corde. ' +
            'C\'est exactement le sin θ que tu lis aujourd\'hui comme une coordonnée sur le cercle ' +
            'trigonométrique. Âryabhata calcule aussi des tables de sinus très précises pour ' +
            'l\'époque, sans aucun instrument de calcul.',
          image: {
            src: '/images/historique/aryabhata.jpg',
            alt: 'Statue d\'Âryabhata',
            caption:
              'Statue d\'Âryabhata, Institut inter-universitaire d\'astronomie et ' +
              'd\'astrophysique (IUCAA), Pune, Inde. Domaine public.',
          },
        },
        {
          kind: 'definition',
          label: 'La tangente d\'un angle',
          items: [
            'Pour tout angle θ tel que $\\cos\\theta \\neq 0$ (donc sauf 90° et 270°), on définit ' +
              '$\\tan\\theta = \\dfrac{\\sin\\theta}{\\cos\\theta}$. Son signe est celui d\'une division : ' +
              '**+** si sin θ et cos θ ont le même signe, **−** sinon.',
          ],
        },
        {
          kind: 'featureTable',
          caption: 'Le signe de sin θ, cos θ et tan θ selon le quadrant',
          headers: ['Quadrant', 'sin θ', 'cos θ', 'tan θ'],
          rows: [
            ['I — ]0° ; 90°[', '+', '+', '+'],
            ['II — ]90° ; 180°[', '+', '−', '−'],
            ['III — ]180° ; 270°[', '−', '−', '+'],
            ['IV — ]270° ; 360°[', '−', '+', '−'],
          ],
        },
        {
          kind: 'piege',
          label: 'Les angles « sur les axes »',
          text:
            '0°, 90°, 180° et 270° n\'appartiennent à **aucun** quadrant ! Ils sont sur la ' +
            'frontière entre deux quadrants. Demander leur signe n\'a donc pas de sens. Il faut ' +
            'donner directement leur valeur exacte, sans arrondi (sin 90° = 1, cos 180° = −1, …).',
        },
        {
          kind: 'methode',
          label: 'Trouver l\'angle du premier quadrant',
          items: [
            'C\'est l\'angle aigu (plus petit que 90°) que fait OM(θ) avec l\'axe horizontal. On ' +
              'l\'appelle aussi l\'angle de référence. La formule dépend seulement du quadrant :',
            'Quadrant I — θ lui-même.',
            'Quadrant II — 180° − θ',
            'Quadrant III — θ − 180°',
            'Quadrant IV — 360° − θ',
          ],
        },
        {
          kind: 'exemple',
          badge: 'réduire puis situer',
          formula: 'Angle donné : 430°.',
          steps: [
            { tag: 'réduire dans [0° ; 360°[', text: '430° − 360° = 70°' },
            { tag: 'quadrant', text: '70° ∈ ]0° ; 90°[ → quadrant I' },
          ],
          result: { tag: 'résultat', text: 'angle réduit = 70°, quadrant I, angle du premier quadrant = 70° (déjà dans le premier quadrant), sin/cos/tan tous positifs' },
        },
        {
          kind: 'exemple',
          badge: 'angle négatif',
          formula: 'Angle donné : −120°.',
          steps: [
            { tag: 'réduire dans [0° ; 360°[', text: '−120° + 360° = 240°' },
            { tag: 'quadrant', text: '240° ∈ ]180° ; 270°[ → quadrant III' },
            { tag: 'angle du premier quadrant', text: '240° − 180° = 60°' },
          ],
          result: { tag: 'résultat', text: 'angle réduit = 240°, quadrant III, angle du premier quadrant = 60°, sin et cos négatifs, tan positive' },
        },
        {
          kind: 'exemple',
          badge: 'plus d\'un tour',
          formula: 'Angle donné : 1000°.',
          steps: [
            { tag: 'retirer des tours complets', text: '1000° − 2 × 360° = 1000° − 720° = 280°' },
            { tag: 'quadrant', text: '280° ∈ ]270° ; 360°[ → quadrant IV' },
            { tag: 'angle du premier quadrant', text: '360° − 280° = 80°' },
          ],
          result: { tag: 'résultat', text: 'angle réduit = 280°, quadrant IV, angle du premier quadrant = 80°, cos positif, sin et tan négatifs' },
        },
        {
          kind: 'atelier',
          tag: 'cercle-explorateur-widget',
          label: 'Manipule toi-même : explore le cercle',
          caption:
            'Choisis n\'importe quel angle, même négatif ou plus grand que 360°. La spirale ' +
            'compte les tours. Le panneau donne l\'angle réduit, le quadrant, l\'angle du ' +
            'premier quadrant et les signes de sin, cos et tan. Coche la tangente pour lire ' +
            'tan θ comme une longueur. En mode Défi, trouve le quadrant et les trois signes ' +
            'du premier coup.',
        },
        { kind: 'subheading', text: 'Pour aller plus loin — représenter tan θ sur le cercle' },
        {
          kind: 'intuition',
          label: 'Tu connais déjà ça',
          text:
            'Tu as déjà rencontré tan θ dans un triangle rectangle : c\'est opposé/adjacent. Là, il ' +
            'n\'y avait aucun cercle. Ici, c\'est exactement la même valeur, mais lue autrement. Ce ' +
            'n\'est plus une coordonnée, mais une **longueur**, ailleurs sur la figure. Le mot ' +
            '« tangente » vient d\'ailleurs de cette construction. Une tangente à un cercle est une ' +
            'droite qui le touche en un seul point.',
        },
        {
          kind: 'para',
          text:
            'sin θ et cos θ se lisent directement comme des **coordonnées** de M(θ). Pour tan θ, ' +
            'c\'est différent : il se lit comme une **longueur**, ailleurs sur la figure. Trace ' +
            'la droite verticale **tangente** au cercle, au point (1 ; 0). Prolonge le rayon ' +
            'OM(θ) : il coupe cette tangente en un point P(1 ; tan θ). La distance entre P et ' +
            'l\'axe horizontal vaut exactement tan θ.',
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'circleAngles',
            points: [{ angle: 45 * D2R, label: 'M', tone: 'accent' }],
            angleArcs: [{ from: 0, to: 45 * D2R, tone: 'accent', radiusPx: 22, arrow: true, label: 'α' }],
            tangentConstruction: { angle: 45 * D2R, label: 'tan α' },
            freeLabels: [
              { x: 1, y: -0.09, text: '1' },
              { x: -0.1, y: -0.1, text: 'O' },
              { x: Math.cos(45 * D2R), y: -0.1, text: 'A' },
              { x: 0.9, y: 1.02, text: 'P' },
            ],
            caption:
              'α = 45° : OA = cos 45° et AM = sin 45° sont les coordonnées de M. AP = tan 45° ' +
              '= 1 se lit comme une longueur, sur la tangente verticale au cercle.',
          },
        },
        {
          kind: 'astuce',
          text:
            'Cette construction montre, sans aucun calcul, deux faits que tu connais déjà. ' +
            'D\'abord, tan θ grandit sans limite quand θ se rapproche de 90°. Le point P ' +
            's\'échappe vers le haut de la figure. Ensuite, tan θ n\'est **pas définie** en ' +
            '90° ! Le rayon OM devient parallèle à la tangente : il ne la coupe plus jamais.',
        },
        {
          kind: 'entrainement',
          title: 'Placement et lecture sur le cercle trigonométrique',
          generatorId: 'gen14',
          description: [
            'Réduis un angle dans [0° ; 360°[. Situe-le dans son quadrant. Trouve son angle du ' +
              'premier quadrant, puis les signes de sin, cos et tan.',
          ],
          chantier: '4e',
          whereLabel: '4e → « 14. Placement et lecture sur le cercle trigonométrique »',
        },
      ],
    },
    {
      id: 'identite',
      number: 2,
      title: 'L\'identité fondamentale : retrouver sin ou cos',
      kicker: 'cos²θ + sin²θ = 1, un Pythagore caché',
      titreCourt: 'Identité fondamentale',
      partie: 'Le cercle trigonométrique',
      essentiel: [
        'Pour tout angle θ : $\\cos^2\\theta + \\sin^2\\theta = 1$, c\'est Pythagore dans le cercle de rayon 1.',
        'Si tu connais sin θ : $\\cos\\theta = \\pm\\sqrt{1-\\sin^2\\theta}$. Deux valeurs sont possibles, le quadrant choisit le signe ; puis $\\tan\\theta = \\dfrac{\\sin\\theta}{\\cos\\theta}$.',
      ],
      enTroisPhrases: [
        'Le sinus et le cosinus d\'un même angle sont liés par une égalité.',
        'Pour tout angle $\\theta$ : $\\cos^2\\theta + \\sin^2\\theta = 1$, c\'est Pythagore dans le cercle.',
        'On trouve deux valeurs $\\pm$ : le quadrant de l\'angle choisit le bon signe.',
      ],
      cartes: [
        { question: 'Que veut dire $\\cos^2\\theta$ ?', reponse: '$(\\cos\\theta)^2$, et non $\\cos(\\theta^2)$.' },
        { question: '$\\sin\\theta = \\dfrac{3}{5}$ et θ dans le quadrant II : que vaut cos θ ?', reponse: '$\\cos^2\\theta = \\dfrac{16}{25}$ et cos est négatif en II : $\\cos\\theta = -\\dfrac{4}{5}$.' },
        { question: 'Quel est le piège de l\'écriture $\\cos\\theta = \\sqrt{1-\\sin^2\\theta}$ ?', reponse: 'Elle oublie le ± : c\'est le quadrant qui choisit le signe.' },
        { question: 'Quelle relation permet de partir de tan θ ?', reponse: '$1 + \\tan^2\\theta = \\dfrac{1}{\\cos^2\\theta}$.' },
      ],
      blocks: [
        { kind: 'video', title: 'Identité fondamentale cos²θ + sin²θ = 1 — retrouver sin ou cos', youtubeId: 'OvQSK4L46dE' },
        {
          kind: 'para',
          text:
            'Par définition, le point M(θ) = (cos θ ; sin θ) est sur le cercle de rayon 1. Regarde ' +
            'le triangle rectangle OPM. Le point P est sur l\'axe horizontal, à la verticale de M. Ce ' +
            'triangle donne directement Pythagore.',
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'circleAngles',
            points: [{ angle: 55 * D2R, label: 'M', tone: 'accent' }],
            projectToXAxis: true,
            rightAngleMarkers: [{ x: Math.cos(55 * D2R), y: 0 }],
            angleArcs: [{ from: 0, to: 55 * D2R, tone: 'accent', radiusPx: 30, arrow: true, label: 'θ' }],
            freeLabels: [
              { x: -0.08, y: -0.1, text: 'O' },
              { x: Math.cos(55 * D2R) + 0.1, y: -0.1, text: 'P' },
              { x: Math.cos(55 * D2R) / 2, y: -0.11, text: 'cos θ' },
              { x: Math.cos(55 * D2R) + 0.14, y: Math.sin(55 * D2R) / 2, text: 'sin θ' },
            ],
            caption:
              'OP² + PM² = OM² devient cos²θ + sin²θ = 1². C\'est vrai pour tout angle θ, dans ' +
              'n\'importe quel quadrant.',
          },
        },
        {
          kind: 'exempleLibre',
          label: 'Formule',
          blocks: [
            { kind: 'para', text: '$\\cos^2\\theta + \\sin^2\\theta = 1$' },
            {
              kind: 'para',
              text:
                'Tu connais l\'un des deux (sin θ ou cos θ) ? Tu peux retrouver l\'autre. Il ' +
                'reste juste un signe à choisir, grâce au quadrant.',
            },
          ],
        },
        {
          kind: 'attention',
          label: 'Que veut dire cos²θ ?',
          text:
            '$\\cos^2\\theta$ est une façon courte d\'écrire $(\\cos\\theta)^2$ : on calcule d\'abord ' +
            'cos θ, puis on élève au carré. Ce n\'est **pas** $\\cos(\\theta^2)$, le cosinus de ' +
            'l\'angle élevé au carré.',
        },
        {
          kind: 'methode',
          items: [
            'Isole le carré cherché (laisse-le seul d\'un côté) : $\\cos^2\\theta = 1-\\sin^2\\theta$ (ou l\'inverse).',
            'Prends la racine carrée : $\\cos\\theta = \\pm\\sqrt{1-\\sin^2\\theta}$. Attention : **deux** valeurs sont possibles à ce stade !',
            'Choisis le signe grâce au quadrant (ou à l\'intervalle) de θ donné dans l\'énoncé.',
            'Si besoin, déduis-en $\\tan\\theta = \\sin\\theta/\\cos\\theta$.',
          ],
        },
        {
          kind: 'piege',
          label: 'Oublier le ±',
          text:
            'Une racine carrée donne toujours deux signes possibles. Imagine que tu réponds directement ' +
            '$\\cos\\theta = \\sqrt{1-\\sin^2\\theta}$, sans le ± et sans regarder le quadrant. Sans le ' +
            'dire, tu supposes alors que θ est dans un quadrant où cos θ est positif. C\'est faux une ' +
            'fois sur deux !',
        },
        {
          kind: 'exemple',
          badge: 'sin θ = 3⁄5, θ ∈ ]90° ; 180°[',
          steps: [
            { tag: 'quadrant de θ', text: ']90° ; 180°[ → quadrant II → cos négatif' },
            { tag: 'isoler cos²θ', text: '$\\cos^2\\theta = 1 - \\left(\\dfrac{3}{5}\\right)^2 = 1 - \\dfrac{9}{25} = \\dfrac{16}{25}$' },
            { tag: 'racine, signe imposé par le quadrant', text: '$\\cos\\theta = -\\sqrt{\\dfrac{16}{25}} = -\\dfrac{4}{5}$' },
            { tag: 'tan θ', text: '$\\tan\\theta = \\dfrac{\\sin\\theta}{\\cos\\theta} = \\dfrac{\\frac{3}{5}}{-\\frac{4}{5}} = -\\dfrac{3}{4}$' },
          ],
          result: { tag: 'résultat', text: '$\\cos\\theta = -\\dfrac{4}{5}$ et $\\tan\\theta = -\\dfrac{3}{4}$' },
        },
        {
          kind: 'atelier',
          tag: 'identite-signe-widget',
          label: 'Manipule toi-même : le piège du ±',
          caption:
            'Choisis la valeur connue (sin θ ou cos θ), puis le quadrant. L\'identité cos²θ ' +
            '+ sin²θ = 1 donne toujours deux valeurs possibles, + et −. Seul le quadrant permet de ' +
            'garder la bonne. Le triangle rectangle OPM, d\'hypoténuse 1, montre d\'où vient la ' +
            'formule. Les boutons donnent des valeurs exactes. Le réglage de départ ' +
            'reproduit le premier exemple ($\\sin\\theta = \\dfrac{3}{5}$, quadrant II).',
        },
        {
          kind: 'exemple',
          badge: 'cos θ = −1⁄3, θ ∈ ]180° ; 270°[',
          steps: [
            { tag: 'quadrant de θ', text: ']180° ; 270°[ → quadrant III → sin négatif' },
            { tag: 'isoler sin²θ', text: '$\\sin^2\\theta = 1 - \\left(-\\dfrac{1}{3}\\right)^2 = 1 - \\dfrac{1}{9} = \\dfrac{8}{9}$' },
            { tag: 'racine, signe imposé par le quadrant', text: '$\\sin\\theta = -\\sqrt{\\dfrac{8}{9}} = -\\dfrac{2\\sqrt{2}}{3}$' },
            { tag: 'tan θ', text: '$\\tan\\theta = \\dfrac{\\sin\\theta}{\\cos\\theta} = \\dfrac{-\\frac{2\\sqrt{2}}{3}}{-\\frac{1}{3}} = 2\\sqrt{2}$' },
          ],
          result: { tag: 'résultat', text: '$\\sin\\theta = -\\dfrac{2\\sqrt{2}}{3}$ et $\\tan\\theta = 2\\sqrt{2}$' },
        },
        { kind: 'subheading', text: 'Pour aller plus loin — partir de tan θ' },
        {
          kind: 'para',
          text:
            'Une autre relation permet de partir de tan θ : ' +
            '$1 + \\tan^2\\theta = \\dfrac{1}{\\cos^2\\theta}$. Si tu connais tan θ, tu obtiens donc ' +
            '$\\cos^2\\theta$, puis cos θ. Le quadrant choisit le signe. Tu trouves enfin sin θ = tan θ · cos θ.',
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — la relation entre tan θ et cos θ',
          blocks: [
            {
              kind: 'para',
              text:
                'On suppose $\\cos\\theta \\neq 0$, pour que $\\tan\\theta$ existe, et on part de ' +
                'l\'identité fondamentale : $\\cos^2\\theta + \\sin^2\\theta = 1$.',
            },
            {
              kind: 'para',
              text:
                'On divise les deux côtés de l\'égalité par $\\cos^2\\theta$ : ' +
                '$\\dfrac{\\cos^2\\theta}{\\cos^2\\theta} + \\dfrac{\\sin^2\\theta}{\\cos^2\\theta} = \\dfrac{1}{\\cos^2\\theta}$.',
            },
            {
              kind: 'para',
              text:
                'La première fraction vaut 1, et $\\dfrac{\\sin^2\\theta}{\\cos^2\\theta} = ' +
                '\\left(\\dfrac{\\sin\\theta}{\\cos\\theta}\\right)^2 = \\tan^2\\theta$. Donc ' +
                '$1 + \\tan^2\\theta = \\dfrac{1}{\\cos^2\\theta}$.',
            },
          ],
        },
        {
          kind: 'exemple',
          badge: 'à partir de tan θ = 2, θ ∈ ]180° ; 270°[',
          steps: [
            { tag: 'cos²θ', text: '$\\dfrac{1}{\\cos^2\\theta} = 1 + 2^2 = 5$, donc $\\cos^2\\theta = \\dfrac{1}{5}$' },
            { tag: 'quadrant III → cos négatif', text: '$\\cos\\theta = -\\dfrac{1}{\\sqrt{5}} = -\\dfrac{\\sqrt{5}}{5}$' },
            { tag: 'sin θ = tan θ · cos θ', text: '$\\sin\\theta = 2 \\cdot \\left(-\\dfrac{\\sqrt{5}}{5}\\right) = -\\dfrac{2\\sqrt{5}}{5}$' },
          ],
          result: { tag: 'résultat', text: '$\\cos\\theta = -\\dfrac{\\sqrt{5}}{5}$ et $\\sin\\theta = -\\dfrac{2\\sqrt{5}}{5}$ (les deux négatifs, cohérent avec le quadrant III)' },
        },
        {
          kind: 'entrainement',
          title: 'L\'un sans l\'autre',
          generatorId: 'gen16',
          description: [
            'Tu connais sin θ ou cos θ ? Retrouve l\'autre, à partir d\'un intervalle donné ' +
              'pour θ. Puis calcule tan θ. Ou pars de tan θ pour retrouver cos θ, puis sin θ.',
          ],
          chantier: '4e',
          whereLabel: '4e → « 16. L\'un sans l\'autre »',
        },
      ],
    },
    {
      id: 'remarquables',
      number: 3,
      title: 'Les valeurs remarquables',
      kicker: 'les 5 valeurs à connaître par cœur, puis comment les étendre par symétrie',
      titreCourt: 'Valeurs remarquables',
      partie: 'Le cercle trigonométrique',
      essentiel: [
        '$\\sin 30^{\\circ} = \\dfrac{1}{2}$, $\\sin 45^{\\circ} = \\dfrac{\\sqrt{2}}{2}$, $\\sin 60^{\\circ} = \\dfrac{\\sqrt{3}}{2}$ ; les cosinus sont les mêmes valeurs, dans l\'ordre inverse ; $\\tan 30^{\\circ} = \\dfrac{\\sqrt{3}}{3}$, $\\tan 45^{\\circ} = 1$, $\\tan 60^{\\circ} = \\sqrt{3}$.',
        'On les retrouve avec deux triangles : rectangle isocèle de côtés 1 (45°), moitié d\'un triangle équilatéral de côté 2 (30° et 60°).',
        'Hors du premier quadrant : la valeur de l\'angle du premier quadrant, avec le signe du quadrant de départ.',
      ],
      enTroisPhrases: [
        'Les angles de 30°, 45° et 60° ont un sinus et un cosinus exacts à connaître.',
        '$\\sin 30^{\\circ} = \\dfrac{1}{2}$, $\\sin 45^{\\circ} = \\dfrac{\\sqrt{2}}{2}$, $\\sin 60^{\\circ} = \\dfrac{\\sqrt{3}}{2}$ ; les cosinus, dans l\'ordre inverse.',
        'Hors du premier quadrant, prends la valeur du premier quadrant et le signe du quadrant de départ.',
      ],
      cartes: [
        { question: 'Que vaut $\\cos 30^{\\circ}$ ?', reponse: '$\\dfrac{\\sqrt{3}}{2}$.' },
        { question: 'Que vaut $\\tan 60^{\\circ}$ ?', reponse: '$\\sqrt{3}$.' },
        { question: 'Donne la valeur exacte de $\\cos 210^{\\circ}$.', reponse: '$-\\dfrac{\\sqrt{3}}{2}$ : quadrant III, angle du premier quadrant 30°, cos négatif.' },
        { question: 'Donne la valeur exacte de $\\sin 315^{\\circ}$.', reponse: '$-\\dfrac{\\sqrt{2}}{2}$ : quadrant IV, angle du premier quadrant 45°, sin négatif.' },
      ],
      blocks: [
        { kind: 'video', title: 'Valeurs remarquables de sin, cos, tan — 0°, 30°, 45°, 60°, 90° et leur extension', youtubeId: 'dQbD98E-ooQ' },
        {
          kind: 'para',
          text:
            'Cinq angles entre 0° et 90° ont un sinus, un cosinus et une tangente **exacts**, sans ' +
            'arrondi. Ces valeurs s\'appellent les **valeurs remarquables**. Elles reviennent tout le ' +
            'temps : apprends-les par cœur.',
        },
        { kind: 'subheading', text: 'Démonstration — d\'où viennent ces valeurs ?' },
        {
          kind: 'para',
          text:
            'Ces 5 valeurs ne s\'apprennent pas « par magie ». Tu peux les retrouver en ' +
            'quelques lignes, à partir de deux triangles classiques. Les deux se résolvent par ' +
            'Pythagore.',
        },
        {
          kind: 'para',
          text:
            '**45°, à partir d\'un triangle rectangle isocèle.** Les deux côtés de l\'angle ' +
            'droit valent 1. Par Pythagore, l\'hypoténuse vaut $\\sqrt{1^2+1^2}=\\sqrt{2}$. Le ' +
            'triangle est isocèle (deux côtés égaux), et la somme de ses angles fait 180°. Ses deux ' +
            'autres angles valent donc forcément 45° chacun.',
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'rightTriangle',
            legs: { horizontal: 1, vertical: 1 },
            sideLabels: { horizontal: '1', vertical: '1', hypotenuse: '√2' },
            angleLabels: { atLeft: '45°', atRight: '45°' },
            caption:
              'triangle rectangle isocèle, côtés 1 et 1, hypoténuse √2 : sin 45° = cos 45° = ' +
              '$\\dfrac{1}{\\sqrt{2}} = \\dfrac{\\sqrt{2}}{2}$',
          },
        },
        {
          kind: 'exemple',
          badge: 'triangle rectangle isocèle — 45°',
          steps: [
            { tag: 'sin 45°', text: '$\\dfrac{\\text{opposé}}{\\text{hypoténuse}} = \\dfrac{1}{\\sqrt{2}} = \\dfrac{\\sqrt{2}}{2}$' },
            { tag: 'cos 45°', text: '$\\dfrac{\\text{adjacent}}{\\text{hypoténuse}} = \\dfrac{1}{\\sqrt{2}} = \\dfrac{\\sqrt{2}}{2}$ (les deux côtés sont égaux)' },
          ],
          result: { tag: 'tan 45°', text: '$\\tan 45° = \\dfrac{\\sin 45°}{\\cos 45°} = 1$' },
        },
        {
          kind: 'para',
          text:
            '**30° et 60°, à partir d\'un triangle équilatéral coupé en deux.** Un triangle ' +
            'équilatéral (trois côtés égaux) de côté 2 a 3 angles de 60°. Trace sa hauteur depuis un ' +
            'sommet. Elle coupe le côté opposé en son milieu. Elle partage le triangle en 2 triangles ' +
            'rectangles identiques. Par Pythagore, cette hauteur vaut $\\sqrt{2^2-1^2}=\\sqrt{3}$.',
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'rightTriangle',
            legs: { horizontal: 1, vertical: Math.sqrt(3) },
            sideLabels: { horizontal: '1', vertical: '√3', hypotenuse: '2' },
            angleLabels: { atLeft: '60°', atRight: '30°' },
            caption:
              'moitié d\'un triangle équilatéral de côté 2 : demi-base 1, hauteur √3, ' +
              'hypoténuse 2 (le côté d\'origine)',
          },
        },
        {
          kind: 'exemple',
          badge: 'demi-triangle équilatéral — 30° et 60°',
          steps: [{ tag: 'à l\'angle de 60°', text: '$\\sin 60° = \\dfrac{\\sqrt{3}}{2}$, $\\cos 60° = \\dfrac{1}{2}$, $\\tan 60° = \\sqrt{3}$' }],
          result: { tag: 'à l\'angle de 30°', text: '$\\sin 30° = \\dfrac{1}{2}$, $\\cos 30° = \\dfrac{\\sqrt{3}}{2}$, $\\tan 30° = \\dfrac{1}{\\sqrt{3}} = \\dfrac{\\sqrt{3}}{3}$' },
        },
        {
          kind: 'para',
          text:
            'Restent 0° et 90°. Pas besoin de triangle ici : M(θ) est alors exactement sur un ' +
            'axe (rappel du début du chapitre). Donc cos 0° = 1 et sin 0° = 0 ; cos 90° = 0 et sin 90° = 1.',
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'circleAngles',
            points: [0, 30, 45, 60, 90].map((d) => ({ angle: d * D2R, label: `${d}°`, tone: 'accent' as const })),
            angleArcs: [{ from: 0, to: 90 * D2R, tone: 'accent', radiusPx: 100 }],
            caption: 'les 5 angles remarquables entre 0° et 90°, tous sur le cercle de rayon 1',
          },
        },
        {
          kind: 'featureTable',
          caption: 'Les valeurs exactes à connaître',
          headers: ['θ', '0°', '30°', '45°', '60°', '90°'],
          rows: [
            ['sin θ', '0', '$\\tfrac{1}{2}$', '$\\tfrac{\\sqrt{2}}{2}$', '$\\tfrac{\\sqrt{3}}{2}$', '1'],
            ['cos θ', '1', '$\\tfrac{\\sqrt{3}}{2}$', '$\\tfrac{\\sqrt{2}}{2}$', '$\\tfrac{1}{2}$', '0'],
            ['tan θ', '0', '$\\tfrac{\\sqrt{3}}{3}$', '1', '$\\sqrt{3}$', 'indéfinie'],
          ],
        },
        {
          kind: 'astuce',
          label: 'Retenir les 5 sinus dans l\'ordre',
          text:
            'Les 5 valeurs de sin θ (de 0° à 90°) suivent un motif régulier : ' +
            '$\\sqrt{0}/2, \\sqrt{1}/2, \\sqrt{2}/2, \\sqrt{3}/2, \\sqrt{4}/2$. Ça se simplifie ' +
            'en $0, 1/2, \\sqrt{2}/2, \\sqrt{3}/2, 1$. Le nombre sous la racine augmente juste ' +
            'de 1 à chaque angle. Et les cosinus ? Ce sont exactement les mêmes 5 valeurs, mais ' +
            'lues dans l\'ordre inverse (cos 0° = sin 90°, cos 30° = sin 60°, …). Un seul motif ' +
            'à retenir pour les deux lignes du tableau !',
        },
        {
          kind: 'methode',
          label: 'Étendre aux 3 autres quadrants',
          items: [
            'Une valeur remarquable hors du premier quadrant se retrouve en 2 étapes. D\'abord, ' +
              'cherche son **angle du premier quadrant** (point [[#cercle]]) et lis sa valeur dans le ' +
              'tableau ci-dessus. Ensuite, applique-lui le **signe** du quadrant de départ ' +
              '(tableau de signes, point [[#cercle]]).',
          ],
        },
        {
          kind: 'featureTable',
          caption: 'Les angles sur les axes — valeurs lues directement sur le cercle',
          headers: ['θ', '0°', '90°', '180°', '270°'],
          rows: [
            ['sin θ', '0', '1', '0', '−1'],
            ['cos θ', '1', '0', '−1', '0'],
            ['tan θ', '0', 'indéfinie', '0', 'indéfinie'],
          ],
        },
        {
          kind: 'exemple',
          badge: 'quadrant III',
          steps: [
            { tag: 'quadrant de 210°', text: '210° ∈ ]180° ; 270°[ → quadrant III' },
            { tag: 'angle du premier quadrant', text: '210° − 180° = 30°' },
            { tag: 'valeur en 30°', text: '$\\cos 30° = \\dfrac{\\sqrt{3}}{2}$' },
            { tag: 'signe en quadrant III', text: 'cos négatif en quadrant III' },
          ],
          result: { tag: 'résultat', text: '$\\cos 210° = -\\dfrac{\\sqrt{3}}{2}$' },
        },
        {
          kind: 'exemple',
          badge: 'quadrants II et IV',
          formula: 'Calcule la valeur exacte de tan 150° et de sin 315°.',
          steps: [
            { tag: 'tan 150°', text: 'quadrant II, angle du premier quadrant 180° − 150° = 30°, $\\tan 30° = \\dfrac{\\sqrt{3}}{3}$, tan négative en quadrant II' },
            { tag: 'sin 315°', text: 'quadrant IV, angle du premier quadrant 360° − 315° = 45°, $\\sin 45° = \\dfrac{\\sqrt{2}}{2}$, sin négatif en quadrant IV' },
          ],
          result: { tag: 'résultat', text: '$\\tan 150° = -\\dfrac{\\sqrt{3}}{3}$ et $\\sin 315° = -\\dfrac{\\sqrt{2}}{2}$' },
        },
        {
          kind: 'atelier',
          tag: 'valeurs-remarquables-widget',
          label: 'Manipule toi-même : la famille d\'un angle',
          caption:
            'Choisis un angle de référence. Ses quatre « cousins » (30°, 150°, 210°, ' +
            '330°…) ont les mêmes sinus, cosinus et tangentes, au signe près. Seul le ' +
            'signe change, selon le quadrant. En mode Défi, retrouve la valeur exacte d\'un ' +
            'des 16 angles remarquables, en un seul essai.',
        },
        {
          kind: 'entrainement',
          title: 'Valeurs remarquables',
          generatorId: 'gen15',
          description: [
            'Donne sin, cos ou tan d\'un angle remarquable (0°, 30°, 45°, 60°, 90° et leurs ' +
              'symétriques), dans n\'importe quel quadrant.',
          ],
          chantier: '4e',
          whereLabel: '4e → « 15. Valeurs remarquables »',
        },
        {
          kind: 'entrainement',
          title: 'Lire sur le cercle trigonométrique',
          generatorId: 'gen122',
          description: [
            'Le point M(θ) est placé sur le cercle, dans un quadrillage qui passe par les valeurs ' +
              'remarquables. Lis cos θ et sin θ, puis retrouve θ. Deux angles ont le même cosinus : ' +
              'le quadrant choisit le bon. Lis enfin tan θ sur la tangente verticale x = 1.',
          ],
          chantier: '4e',
          whereLabel: '4e → « 122. Lire sur le cercle trigonométrique »',
        },
      ],
    },
    {
      id: 'associes',
      number: 4,
      title: 'Les angles associés',
      kicker: '4 symétries autour de θ, pour ne jamais recalculer une valeur',
      titreCourt: 'Angles associés',
      partie: 'Le cercle trigonométrique',
      essentiel: [
        'Supplémentaire : $\\sin(180^{\\circ}-\\theta) = \\sin\\theta$ et $\\cos(180^{\\circ}-\\theta) = -\\cos\\theta$ ; anti-supplémentaire : $\\sin(180^{\\circ}+\\theta) = -\\sin\\theta$ et $\\cos(180^{\\circ}+\\theta) = -\\cos\\theta$.',
        'Opposé : $\\sin(-\\theta) = -\\sin\\theta$ et $\\cos(-\\theta) = \\cos\\theta$ (360° − θ suit les mêmes règles) ; complémentaire : sinus et cosinus s\'échangent, $\\sin(90^{\\circ}-\\theta) = \\cos\\theta$.',
        'Pour reconnaître la famille : le signe devant θ, puis 90° ou 180°, puis 180° − θ ou 180° + θ.',
      ],
      enTroisPhrases: [
        'Des angles **associés** ont des sinus et des cosinus égaux ou opposés.',
        'Exemple : $\\sin(180^{\\circ}-\\theta) = \\sin\\theta$ et $\\cos(180^{\\circ}-\\theta) = -\\cos\\theta$.',
        'Pour des angles complémentaires, sinus et cosinus s\'échangent : $\\sin(90^{\\circ}-\\theta) = \\cos\\theta$.',
      ],
      cartes: [
        { question: 'Que vaut $\\cos(180^{\\circ}-\\theta)$ ?', reponse: '$-\\cos\\theta$.' },
        { question: 'Dans quelle famille sinus et cosinus s\'échangent-ils ?', reponse: 'La famille complémentaire : $\\sin(90^{\\circ}-\\theta) = \\cos\\theta$ et $\\cos(90^{\\circ}-\\theta) = \\sin\\theta$.' },
        { question: '$\\sin 35^{\\circ} \\approx 0{,}574$ : que vaut $\\sin 145^{\\circ}$ ?', reponse: '$145^{\\circ} = 180^{\\circ} - 35^{\\circ}$, donc $\\sin 145^{\\circ} = \\sin 35^{\\circ} \\approx 0{,}574$.' },
        { question: 'Quelle symétrie du cercle donne l\'angle $180^{\\circ}+\\theta$ ?', reponse: 'La symétrie de centre O : $(x\\,;\\,y)$ devient $(-x\\,;\\,-y)$.' },
      ],
      blocks: [
        { kind: 'video', title: 'Angles associés — 90°−θ, 180°−θ, 180°+θ, −θ', youtubeId: '0UBfwtqxi6k' },
        {
          kind: 'para',
          text:
            'Certains angles se déduisent d\'un angle θ déjà connu, par une simple symétrie sur le ' +
            'cercle. Une symétrie, c\'est un reflet, comme dans un miroir. Ces angles s\'appellent les ' +
            '**angles associés** à θ. Pas besoin de tout recalculer ! Il suffit de connaître la règle ' +
            'de chaque symétrie. Par exemple, 180° − θ est le **supplémentaire** de θ : les deux angles ' +
            'font 180° ensemble.',
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'circleAngles',
            points: [
              { angle: 35 * D2R, label: 'θ', tone: 'accent' },
              { angle: 55 * D2R, label: '90°−θ', tone: 'good', dashed: true },
              { angle: 145 * D2R, label: '180°−θ', tone: 'bad', dashed: true },
              { angle: 215 * D2R, label: '180°+θ', tone: 'bad', dashed: true },
              { angle: -35 * D2R, label: '−θ', tone: 'good', dashed: true },
            ],
            angleArcs: [{ from: 0, to: 35 * D2R, tone: 'accent', radiusPx: 30, arrow: true }],
            caption: 'les 4 angles associés à θ, chacun obtenu par une symétrie précise du point M(θ) sur le cercle',
          },
        },
        {
          kind: 'intuition',
          label: 'Pour visualiser',
          text:
            'Chaque angle associé est un reflet de M(θ) dans un miroir placé à un endroit ' +
            'précis du cercle. 180°−θ : miroir vertical (l\'axe des sinus). −θ : miroir ' +
            'horizontal (l\'axe des cosinus). 180°+θ : reflet à travers le centre O, de l\'autre ' +
            'côté du cercle. 90°−θ : miroir selon la diagonale, qui échange les deux axes. C\'est ' +
            'justement pour ça que sinus et cosinus s\'échangent dans cette seule famille.',
        },
        {
          kind: 'featureTable',
          caption: 'Les 4 règles de transformation',
          headers: ['Famille', 'sin', 'cos', 'tan'],
          rows: [
            ['Complémentaire — 90°−θ', 'sin(90°−θ) = cos θ', 'cos(90°−θ) = sin θ', '$\\tan(90°-\\theta) = \\dfrac{1}{\\tan\\theta}$'],
            ['Supplémentaire — 180°−θ', 'sin(180°−θ) = sin θ', 'cos(180°−θ) = −cos θ', 'tan(180°−θ) = −tan θ'],
            ['Anti-supplémentaire — 180°+θ', 'sin(180°+θ) = −sin θ', 'cos(180°+θ) = −cos θ', 'tan(180°+θ) = tan θ'],
            ['Opposé — −θ', 'sin(−θ) = −sin θ', 'cos(−θ) = cos θ', 'tan(−θ) = −tan θ'],
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — les règles des angles associés',
          blocks: [
            {
              kind: 'para',
              text:
                'Note $M(\\theta) = (x\\,;\\,y)$, avec $x = \\cos\\theta$ et $y = \\sin\\theta$. Chaque ' +
                'angle associé arrive au symétrique de $M(\\theta)$ par une symétrie du cercle. Il suffit de ' +
                'lire les coordonnées de ce symétrique.',
            },
            {
              kind: 'para',
              text:
                '**Axe vertical.** Le symétrique de M est $(-x\\,;\\,y)$. Il fait le même angle θ avec la ' +
                'moitié gauche de l\'axe horizontal que M avec la moitié droite. C\'est donc $M(180°-\\theta)$. ' +
                'Donc $\\cos(180°-\\theta) = -\\cos\\theta$ et $\\sin(180°-\\theta) = \\sin\\theta$.',
            },
            {
              kind: 'para',
              text:
                '**Axe horizontal.** Le symétrique est $(x\\,;\\,-y)$ : on tourne de θ dans l\'autre sens, ' +
                'c\'est $M(-\\theta)$. Donc $\\cos(-\\theta) = \\cos\\theta$ et $\\sin(-\\theta) = -\\sin\\theta$.',
            },
            {
              kind: 'para',
              text:
                '**Centre O.** Le symétrique est $(-x\\,;\\,-y)$ : un demi-tour de plus, c\'est ' +
                '$M(180°+\\theta)$. Cet angle est l\'anti-supplémentaire de θ. Donc $\\cos(180°+\\theta) = -\\cos\\theta$ ' +
                'et $\\sin(180°+\\theta) = -\\sin\\theta$.',
            },
            {
              kind: 'para',
              text:
                '**Diagonale y = x.** Le symétrique est $(y\\,;\\,x)$. Il fait l\'angle θ avec la moitié ' +
                'haute de l\'axe vertical. Il fait donc l\'angle $90°-\\theta$ avec l\'axe horizontal. C\'est ' +
                '$M(90°-\\theta)$ : $\\cos(90°-\\theta) = \\sin\\theta$ et $\\sin(90°-\\theta) = \\cos\\theta$.',
            },
            {
              kind: 'para',
              text:
                '**La tangente** suit, car c\'est un quotient. Par exemple, ' +
                '$\\tan(180°-\\theta) = \\dfrac{\\sin\\theta}{-\\cos\\theta} = -\\tan\\theta$ et ' +
                '$\\tan(90°-\\theta) = \\dfrac{\\cos\\theta}{\\sin\\theta} = \\dfrac{1}{\\tan\\theta}$.',
            },
          ],
        },
        {
          kind: 'rappel',
          label: '360° − θ, c\'est −θ',
          items: [
            '360° − θ et −θ arrivent exactement au même point du cercle (ils diffèrent d\'un tour ' +
              'complet). Ils suivent donc les règles de la famille « opposé » : ' +
              '$\\sin(360°-\\theta) = -\\sin\\theta$, $\\cos(360°-\\theta) = \\cos\\theta$. C\'est ' +
              'cette écriture qu\'on rencontre dans les équations du point suivant.',
          ],
        },
        {
          kind: 'intuition',
          label: 'Ce que tu sais déjà (3e)',
          text:
            'Dans un triangle rectangle, les deux angles aigus sont **complémentaires** : ils font ' +
            '90° à eux deux. Et le côté opposé à l\'un est le côté adjacent à l\'autre ! Le sinus de ' +
            'l\'un est donc le cosinus de l\'autre : sin(90° − θ) = cos θ. La famille complémentaire ' +
            'prolonge à tout angle ce que tu connaissais déjà pour les angles aigus.',
        },
        {
          kind: 'atelier',
          tag: 'angles-associes-widget',
          label: 'Manipule toi-même : les quatre miroirs',
          caption:
            'Fais varier θ et choisis une famille. M′ est le reflet de M(θ) dans un miroir. Pour ' +
            '180° − θ, le miroir est l\'axe vertical ; pour −θ, l\'axe horizontal. Pour 180° + θ, ' +
            'c\'est le centre O ; pour 90° − θ, la diagonale y = x. Les coordonnées et les trois ' +
            'règles changent en direct. Vérifie aussi que 360° − θ tombe sur le même point que −θ.',
        },
        {
          kind: 'astuce',
          label: 'Reconnaître la bonne famille',
          text:
            'Trois questions suffisent. Le signe devant θ est **+** ou **−** ? Tu pars de ' +
            '**90°** ou de **180°** ? Et si c\'est 180°, est-ce **180°−θ** ou **180°+θ** ? Ces ' +
            'trois réponses te donnent la famille, sans hésiter.',
        },
        {
          kind: 'exemple',
          badge: 'à partir de sin 35° ≈ 0,574, cos 35° ≈ 0,819',
          steps: [
            { tag: 'sin 145°', text: '145° = 180° − 35° → famille supplémentaire → sin 145° = sin 35° ≈ 0,574' },
            { tag: 'cos 215°', text: '215° = 180° + 35° → famille anti-supplémentaire → cos 215° = −cos 35° ≈ −0,819' },
          ],
          result: { tag: 'résultat', text: 'sin 145° ≈ 0,574 — cos 215° ≈ −0,819' },
        },
        {
          kind: 'exemple',
          badge: 'enchaîner deux familles — à partir de sin 67° ≈ 0,921, cos 67° ≈ 0,391',
          steps: [
            { tag: '1re famille', text: '157° = 180° − 23° → famille supplémentaire → sin 157° = sin 23°' },
            { tag: '2e famille', text: '23° = 90° − 67° → famille complémentaire, sin et cos s\'échangent → sin 23° = cos 67° ≈ 0,391' },
          ],
          result: { tag: 'résultat', text: 'sin 157° = sin 23° = cos 67° ≈ 0,391' },
        },
        {
          kind: 'exemple',
          badge: 'retrouver la règle de 90° + θ',
          formula: 'Exprime sin(90° + θ) et cos(90° + θ) en fonction de sin θ et cos θ, puis applique à θ = 35°.',
          steps: [
            { tag: 'réécrire', text: '90° + θ = 180° − (90° − θ)' },
            { tag: 'famille supplémentaire', text: 'sin(90° + θ) = sin(90° − θ) et cos(90° + θ) = −cos(90° − θ)' },
            { tag: 'famille complémentaire', text: 'sin(90° − θ) = cos θ et cos(90° − θ) = sin θ' },
          ],
          result: { tag: 'résultat', text: 'sin(90° + θ) = cos θ et cos(90° + θ) = −sin θ — par exemple sin 125° = cos 35° ≈ 0,819 et cos 125° = −sin 35° ≈ −0,574' },
        },
        {
          kind: 'exemple',
          badge: 'appliquer 90° + θ — valeurs exactes de 120°',
          formula: 'Sans calculatrice, calcule $\\sin 120°$, $\\cos 120°$ et $\\tan 120°$ en écrivant $120° = 90° + 30°$.',
          steps: [
            { tag: 'sin(90° + θ) = cos θ', text: '$\\sin 120° = \\cos 30° = \\dfrac{\\sqrt{3}}{2}$' },
            { tag: 'cos(90° + θ) = −sin θ', text: '$\\cos 120° = -\\sin 30° = -\\dfrac{1}{2}$' },
            { tag: 'tan 120°, quotient', text: '$\\tan 120° = \\dfrac{\\frac{\\sqrt{3}}{2}}{-\\frac{1}{2}} = -\\sqrt{3}$' },
            { tag: 'contrôle', text: '120° est dans le quadrant II : sin positif, cos et tan négatifs. Et 120° = 180° − 60° redonne les mêmes valeurs.' },
          ],
          result: { tag: 'résultat', text: '$\\sin 120° = \\dfrac{\\sqrt{3}}{2}$, $\\cos 120° = -\\dfrac{1}{2}$, $\\tan 120° = -\\sqrt{3}$' },
        },
        {
          kind: 'entrainement',
          title: 'Angles associés',
          generatorId: 'gen17',
          description: [
            'Tu connais sin, cos ou tan d\'un angle de base ? Trouve la valeur pour un angle ' +
              'associé : complémentaire, supplémentaire, anti-supplémentaire ou opposé.',
          ],
          chantier: '4e',
          whereLabel: '4e → « 17. Angles associés »',
        },
        {
          kind: 'exemple',
          badge: 'valeur exacte d\'une expression, sans calculatrice',
          formula: 'Calcule la valeur exacte de $\\sin 150° + \\cos 240° \\cdot \\tan 315°$.',
          steps: [
            { tag: 'sin 150°', text: 'quadrant II, sin positif ; 150° est le supplémentaire de 30° → $\\sin 150° = \\sin 30° = \\dfrac{1}{2}$' },
            { tag: 'cos 240°', text: 'quadrant III, cos négatif ; 240° est l\'anti-supplémentaire de 60° → $\\cos 240° = -\\cos 60° = -\\dfrac{1}{2}$' },
            { tag: 'tan 315°', text: 'quadrant IV, tan négative ; 315° donne le même point que −45° → tan 315° = −tan 45° = −1' },
            { tag: 'calcul', text: 'le produit d\'abord : $\\dfrac{1}{2} + \\left(-\\dfrac{1}{2}\\right) \\cdot (-1) = \\dfrac{1}{2} + \\dfrac{1}{2}$' },
          ],
          result: { tag: 'résultat', text: 'sin 150° + cos 240° · tan 315° = 1' },
        },
        {
          kind: 'entrainement',
          title: 'Valeur exacte sans calculatrice',
          generatorId: 'gen76',
          description: [
            'Calcule la valeur exacte d\'une expression comme sin 150° + cos 240° · tan 315°. ' +
              'Pour chaque terme, ramène l\'angle dans [0° ; 360°[. Trouve le quadrant, le signe, ' +
              'l\'angle du premier quadrant et la valeur remarquable. Puis calcule l\'expression.',
          ],
          chantier: '4e',
          whereLabel: '4e → « 76. Valeur exacte sans calculatrice »',
        },
      ],
    },
    {
      id: 'equations',
      number: 5,
      title: 'Résoudre une équation trigonométrique',
      kicker: 'sin α = k / cos α = k / tan α = k, sur [0° ; 360°[',
      titreCourt: 'Équations trigonométriques',
      partie: 'Le cercle trigonométrique',
      essentiel: [
        'Sur [0° ; 360°[ : l\'angle de référence $\\alpha_0$, puis la seconde solution par symétrie. Si $k > 0$, $\\sin\\alpha = k$ donne $\\alpha_0$ et $180^{\\circ} - \\alpha_0$, $\\cos\\alpha = k$ donne $\\alpha_0$ et $360^{\\circ} - \\alpha_0$ ; $\\tan\\alpha = k$ a deux solutions espacées de 180°.',
        'Pour k = 1 ou k = −1, sin α = k et cos α = k n\'ont qu\'une solution. La calculatrice, en mode **degrés**, ne donne qu\'un angle : la seconde solution se trouve par symétrie.',
        'Une équation à transformer ($\\sin^2\\alpha = k$, produit nul…) se ramène à des équations de base ; ne jamais diviser par $\\sin\\alpha$.',
      ],
      enTroisPhrases: [
        'On cherche tous les angles qui ont un sinus, un cosinus ou une tangente donnés.',
        'La calculatrice, en mode **degrés**, donne un seul angle ; la seconde solution vient par symétrie.',
        'Pour $k > 0$, $\\sin\\alpha = k$ donne $\\alpha_0$ et $180^{\\circ} - \\alpha_0$ ; $\\cos\\alpha = k$ donne $\\alpha_0$ et $360^{\\circ} - \\alpha_0$.',
      ],
      cartes: [
        { question: 'Résous $\\sin\\alpha = \\dfrac{1}{2}$ sur [0° ; 360°[.', reponse: 'α = 30° ou α = 150°.' },
        { question: 'Résous $\\cos\\alpha = -\\dfrac{1}{2}$ sur [0° ; 360°[.', reponse: 'α = 120° ou α = 240°.' },
        { question: 'Combien de solutions a $\\tan\\alpha = k$ sur [0° ; 360°[ ?', reponse: 'Toujours exactement deux, espacées de 180°.' },
        { question: 'Pourquoi ne jamais diviser les deux côtés de l\'égalité par $\\sin\\alpha$ ?', reponse: 'On perdrait les solutions de $\\sin\\alpha = 0$.' },
      ],
      blocks: [
        { kind: 'video', title: 'Équations trigonométriques sin α = k, cos α = k, tan α = k sur [0° ; 360°[', youtubeId: 'B5XVyZQS2i8' },
        {
          kind: 'para',
          text:
            'Dans une **équation trigonométrique**, l\'inconnue est un angle, pris dans un sinus, un ' +
            'cosinus ou une tangente. En général, une équation comme sin α = k a **deux** solutions ' +
            'différentes sur [0° ; 360°[. La seconde solution vient toujours de la première par une ' +
            'symétrie du point précédent.',
        },
        {
          kind: 'intuition',
          label: 'Pourquoi (souvent) deux solutions ?',
          text:
            'Une droite horizontale coupe presque toujours un cercle en **deux** points ' +
            'distincts, comme sur la figure ci-dessous. Ces deux points sont les deux solutions ' +
            'de sin α = k. Un seul cas y échappe : la droite touche le cercle tout en haut ou tout en ' +
            'bas. Elle est alors tangente au cercle : un seul point de contact, donc une seule ' +
            'solution. C\'est le cas limite, un peu plus bas. Pour cos α = k, c\'est une droite ' +
            '**verticale** (x = k) qui coupe le cercle. Même raisonnement : les deux points sont ' +
            'alors symétriques par rapport à l\'axe horizontal.',
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'circleAngles',
            points: [
              { angle: 30 * D2R, label: 'α₁', tone: 'accent' },
              { angle: 150 * D2R, label: 'α₂', tone: 'accent' },
            ],
            horizontalLine: { y: 0.5, label: 'y = k' },
            angleArcs: [
              { from: 0, to: 30 * D2R, tone: 'good', radiusPx: 24 },
              { from: 150 * D2R, to: 180 * D2R, tone: 'good', radiusPx: 24 },
              { from: 0, to: 30 * D2R, tone: 'accent', radiusPx: 44, arrow: true },
              { from: 0, to: 150 * D2R, tone: 'accent', radiusPx: 58, arrow: true },
            ],
            caption: 'sin α = 0,5 sur [0° ; 360°[ : la droite horizontale coupe le cercle en 2 points, α₁ = 30° et α₂ = 180°−30° = 150°',
          },
        },
        {
          kind: 'methode',
          items: [
            'Trouve l\'angle de référence α₀. C\'est l\'angle aigu dont le sin, le cos ou la tan vaut |k| ' +
              '(k sans son signe). Utilise la table des valeurs remarquables (point [[#remarquables]]).',
            'Déduis-en les 2 solutions, par la symétrie adaptée. Pour sin α = k : α₀ et ' +
              '180° − α₀ si k > 0 (ou 180° + α₀ et 360° − α₀ si k < 0). Pour cos α = k : α₀ et ' +
              '360° − α₀ si k > 0 (ou 180° − α₀ et 180° + α₀ si k < 0).',
            'Pour tan α = k : α₀ et 180° + α₀ si k > 0, dans les quadrants I et III. Si k < 0 : ' +
              '180° − α₀ et 360° − α₀, dans les quadrants II et IV. Les 2 solutions sont toujours ' +
              'espacées de 180°. En effet, la tangente a une période de 180° : ses valeurs se répètent ' +
              'tous les 180°.',
          ],
        },
        {
          kind: 'attention',
          label: 'Cas limites — une seule solution, ou aucune',
          text:
            'Quand k vaut exactement 1 ou −1 pour sin ou cos, les 2 solutions se confondent en ' +
            '**une seule**. Par exemple, sin α = 1 a une seule solution (90°), et cos α = −1 aussi ' +
            '(180°). La tangente, elle, garde toujours **exactement 2** solutions sur [0° ; 360°[, ' +
            'quelle que soit la valeur de k. En effet, l\'intervalle couvre exactement 2 fois sa ' +
            'période de 180°. Pour k = 0, les 2 solutions tombent sur un axe. Ainsi, sin α = 0 donne ' +
            '0° et 180°, et cos α = 0 donne 90° et 270°. Enfin, tan α = 0 donne 0° et 180°. Si ' +
            '|k| > 1 pour sin ou cos, il n\'y a **aucune** solution. En effet, sin α et cos α restent ' +
            'toujours entre −1 et 1 : la droite ne coupe plus le cercle.',
        },
        {
          kind: 'exemple',
          badge: 'cos α = −1⁄2',
          steps: [
            { tag: 'angle de référence', text: '$\\cos\\alpha_0 = \\dfrac{1}{2}$, donc α₀ = 60°' },
            { tag: 'k négatif → famille 180°∓α₀', text: 'solutions : 180° − 60° = 120° et 180° + 60° = 240°' },
          ],
          result: { tag: 'résultat', text: 'α = 120° ou α = 240°' },
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'circleAngles',
            points: [
              { angle: 120 * D2R, label: 'α₁ = 120°', tone: 'accent' },
              { angle: 240 * D2R, label: 'α₂ = 240°', tone: 'accent' },
            ],
            verticalLine: { x: -0.5, label: 'k' },
            angleArcs: [
              { from: 120 * D2R, to: 180 * D2R, tone: 'good', radiusPx: 24 },
              { from: 180 * D2R, to: 240 * D2R, tone: 'good', radiusPx: 24 },
            ],
            caption: 'cos α = −0,5 sur [0° ; 360°[ : la droite verticale x = −0,5 coupe le cercle en 2 points. Ces points sont symétriques par rapport à l\'axe horizontal : α₁ = 180° − 60° = 120° et α₂ = 180° + 60° = 240°',
          },
        },
        {
          kind: 'atelier',
          tag: 'equation-trig-cas-limite-widget',
          label: 'Manipule toi-même : quand 2 solutions deviennent 1',
          caption:
            'Choisis sin, cos ou tan, puis une valeur de k. Les boutons donnent les valeurs ' +
            'remarquables. L\'atelier trouve l\'angle de référence α₀, puis la symétrie qui ' +
            'donne les deux solutions. Fais glisser k vers ±1 : pour sin et cos, les deux ' +
            'solutions se rejoignent, puis disparaissent au-delà. Pour tan, il y en a toujours ' +
            'exactement deux. Le réglage de départ ($\\cos\\alpha = -\\dfrac{1}{2}$) reproduit l\'exemple ' +
            'ci-dessus.',
        },
        {
          kind: 'exemple',
          badge: 'sin α = −√2⁄2',
          steps: [
            { tag: 'angle de référence', text: '$\\sin\\alpha_0 = \\dfrac{\\sqrt{2}}{2}$, donc α₀ = 45°' },
            { tag: 'k négatif → quadrants III et IV', text: 'solutions : 180° + 45° = 225° et 360° − 45° = 315°' },
          ],
          result: { tag: 'résultat', text: 'α = 225° ou α = 315°' },
        },
        {
          kind: 'exemple',
          badge: 'tan α = −√3',
          steps: [
            { tag: 'angle de référence', text: '$\\tan\\alpha_0 = \\sqrt{3}$, donc α₀ = 60°' },
            { tag: 'k négatif → quadrants II et IV', text: 'solutions : 180° − 60° = 120° et 360° − 60° = 300° (espacées de 180°)' },
          ],
          result: { tag: 'résultat', text: 'α = 120° ou α = 300°' },
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'circleAngles',
            points: [
              { angle: 45 * D2R, label: '', tone: 'accent' },
              { angle: 225 * D2R, label: '', tone: 'accent' },
            ],
            connectPoints: true,
            tangentConstruction: { angle: 45 * D2R },
            angleArcs: [
              { from: 0, to: 45 * D2R, tone: 'good', radiusPx: 30, arrow: true, label: 'α₁' },
              { from: 0, to: 225 * D2R, tone: 'accent', radiusPx: 48, arrow: true, label: 'α₂' },
            ],
            freeLabels: [
              { x: 0.42, y: 0.8, text: 'M₁', tone: 'accent' },
              { x: -0.45, y: -0.86, text: 'M₂', tone: 'accent' },
              { x: 0.75, y: 1.12, text: 'P(1 ; 1)', tone: 'good' },
            ],
            caption:
              'tan α = 1 sur [0° ; 360°[ : la droite (OM₁) prolongée coupe la tangente verticale en ' +
              'P(1 ; 1). Elle recoupe le cercle en M₂, à l\'opposé de M₁ sur le cercle. D\'où α₁ = 45° et ' +
              'α₂ = 45° + 180° = 225° : deux solutions espacées de 180°, pour toute valeur de k.',
          },
        },
        {
          kind: 'exemple',
          badge: 'sin α = sin 40°',
          steps: [
            { tag: 'une solution évidente', text: 'α = 40°' },
            { tag: 'la seconde, par la famille supplémentaire', text: 'sin(180° − 40°) = sin 40°, donc α = 140° convient aussi' },
          ],
          result: { tag: 'résultat', text: 'α = 40° ou α = 140°' },
        },
        {
          kind: 'exemple',
          badge: 'sin α = sin 200° — l\'angle donné n\'est pas aigu',
          steps: [
            { tag: 'une solution évidente', text: 'α = 200°' },
            { tag: 'la seconde, par la famille supplémentaire', text: '$\\sin(180° - 200°) = \\sin 200°$, donc $\\alpha = 180° - 200° = -20°$ convient aussi' },
            { tag: 'ramener dans [0° ; 360°[', text: '−20° + 360° = 340°' },
            { tag: 'contrôle', text: 'sin 200° est négatif (quadrant III) : les deux solutions sont bien dans les quadrants III et IV' },
          ],
          result: { tag: 'résultat', text: 'α = 200° ou α = 340°' },
        },
        {
          kind: 'astuce',
          label: 'Et cos α = cos β ?',
          text:
            'Même idée, avec la famille « opposé » : $\\cos(-\\beta) = \\cos\\beta$, donc les solutions ' +
            'sont β et −β, ramenés dans [0° ; 360°[. Par exemple, $\\cos\\alpha = \\cos 70°$ donne ' +
            'α = 70° ou α = −70° + 360° = 290°.',
        },
        {
          kind: 'rappel',
          label: 'La calculatrice : touches sin⁻¹, cos⁻¹ et tan⁻¹',
          items: [
            'Vérifie d\'abord que ta calculatrice est en mode **degrés** (DEG, souvent un petit D à ' +
              'l\'écran). En mode radians, tous les angles obtenus sont faux.',
            'Les touches sin⁻¹, cos⁻¹ et tan⁻¹ (parfois notées arcsin, arccos, arctan) ne donnent ' +
              'qu\'**un seul** angle. Cet angle est entre −90° et 90° pour sin⁻¹ et tan⁻¹, entre 0° et ' +
              '180° pour cos⁻¹. La seconde solution, c\'est à toi de la trouver par symétrie, comme dans la ' +
              'méthode ci-dessus. Un angle négatif renvoyé par sin⁻¹ ou tan⁻¹ se ramène dans ' +
              '[0° ; 360°[ en ajoutant 360°.',
            'C\'est aussi ce qui explique un piège du point suivant. Dans un triangle, un angle est ' +
              'toujours entre 0° et 180°. La touche cos⁻¹ couvre tout cet intervalle : une seule ' +
              'réponse possible. La touche sin⁻¹, elle, ne renvoie que l\'angle aigu. Elle « oublie » ' +
              'l\'angle obtus (entre 90° et 180°) qui a le même sinus.',
          ],
        },
        {
          kind: 'exemple',
          badge: 'cos α = 0,3, à la calculatrice',
          steps: [
            { tag: 'touche cos⁻¹', text: 'cos⁻¹(0,3) ≈ 72,5° : c\'est α₀ (k > 0)' },
            { tag: 'k positif → quadrants I et IV', text: 'seconde solution : 360° − 72,5° = 287,5°' },
          ],
          result: { tag: 'résultat', text: 'α ≈ 72,5° ou α ≈ 287,5°' },
        },
        {
          kind: 'entrainement',
          title: 'Quel angle ?',
          generatorId: 'gen18',
          description: [
            'Résous sin α = k, cos α = k ou tan α = k (k une valeur remarquable) sur ' +
              '[0° ; 360°[. Si tu bloques, une aide combine quadrants, candidats et projections.',
          ],
          chantier: '4e',
          whereLabel: '4e → « 18. Quel angle ? »',
        },
        { kind: 'subheading', text: 'Pour aller plus loin — des équations à transformer' },
        {
          kind: 'para',
          text:
            'Beaucoup d\'équations ne sont pas encore de la forme sin α = k. On les **transforme** ' +
            'd\'abord en une ou plusieurs **équations de base**. Ce sont les équations sin α = k, ' +
            'cos α = k ou tan α = k. ' +
            'On résout ensuite chacune comme ci-dessus. Enfin, on réunit toutes les solutions. Trois ' +
            'cas reviennent souvent :',
        },
        {
          kind: 'list',
          items: [
            '$a\\sin\\alpha + b = c$ : on isole $\\sin\\alpha$ (une équation de base).',
            '$\\sin^2\\alpha = k$ : si $k \\ge 0$, deux nombres opposés ont ce carré. Donc ' +
              '$\\sin\\alpha = \\sqrt{k}$ ou $\\sin\\alpha = -\\sqrt{k}$. Cela fait deux équations de base (une seule si $k = 0$).',
            'un **produit nul**, comme $\\sin\\alpha \\cdot (2\\cos\\alpha - 1) = 0$ : un produit est nul quand ' +
              'l\'un de ses facteurs est nul, et seulement dans ce cas. On écrit donc une équation de base par facteur.',
          ],
        },
        {
          kind: 'exemple',
          badge: '4 sin² α − 3 = 0',
          steps: [
            { tag: 'isoler le carré', text: '$4\\sin^2\\alpha = 3 \\iff \\sin^2\\alpha = \\dfrac{3}{4}$' },
            { tag: 'deux équations de base', text: '$\\sin\\alpha = \\dfrac{\\sqrt{3}}{2}$ ou $\\sin\\alpha = -\\dfrac{\\sqrt{3}}{2}$, même angle de référence $\\alpha_0 = 60^\\circ$' },
            { tag: 'résoudre chacune', text: '$\\sin\\alpha = \\dfrac{\\sqrt{3}}{2}$ : 60° et 120° — $\\sin\\alpha = -\\dfrac{\\sqrt{3}}{2}$ : 240° et 300°' },
          ],
          result: { tag: 'résultat', text: 'S = {60° ; 120° ; 240° ; 300°}' },
        },
        {
          kind: 'exemple',
          badge: 'sin α · (2 cos α − 1) = 0',
          steps: [
            { tag: 'produit nul', text: '$\\sin\\alpha = 0$ ou $2\\cos\\alpha - 1 = 0$, ce qui donne $\\cos\\alpha = \\dfrac{1}{2}$' },
            { tag: 'sin α = 0', text: 'solutions sur l\'axe horizontal : 0° et 180°' },
            { tag: 'cos α = 1⁄2', text: 'angle de référence 60°, cos positif dans les quadrants I et IV : 60° et 360° − 60° = 300°' },
          ],
          result: { tag: 'résultat', text: 'S = {0° ; 60° ; 180° ; 300°}' },
        },
        {
          kind: 'attention',
          label: 'Trois réflexes',
          text:
            'Un carré n\'est **jamais négatif** : $\\sin^2\\alpha = -\\dfrac{1}{4}$ n\'a aucune solution, inutile ' +
            'de chercher un angle. Ne pas oublier la **racine négative** : $\\sin^2\\alpha = k$ donne deux ' +
            'équations de base, donc souvent quatre solutions. Et ne **jamais diviser** les deux côtés de ' +
            'l\'égalité par $\\sin\\alpha$ (ou $\\cos\\alpha$). On perdrait les solutions de $\\sin\\alpha = 0$.',
        },
        {
          kind: 'entrainement',
          title: 'Équations trigonométriques à transformer',
          generatorId: 'gen78',
          description: [
            'Transforme a·sin α + b = c, sin² α = k ou un produit nul en équations de base. Puis ' +
              'résous chacune sur [0° ; 360°[ : angle de référence, solutions, ensemble des solutions. ' +
              'Parfois, l\'équation n\'a aucune solution.',
          ],
          chantier: '4e',
          whereLabel: '4e → « 78. Équations trigonométriques à transformer »',
        },
        {
          kind: 'para',
          text:
            'Le cercle trigonométrique sert aussi à décrire un mouvement circulaire réel. Par exemple : ' +
            'la nacelle (la cabine) d\'une grande roue, une aiguille d\'horloge, une pale d\'éolienne… On place ' +
            'l\'origine au **centre de rotation**. L\'axe X est horizontal vers la droite, l\'axe Y ' +
            'vertical vers le haut. Un point tourne à la distance r du centre, et on le repère par ' +
            'l\'angle θ. Ses coordonnées sont alors $(r\\cos\\theta\\,;\\,r\\sin\\theta)$. Si le centre ' +
            'est à la hauteur h, le point est à la hauteur $h + r\\sin\\theta$ au-dessus du sol. Quand ' +
            'le point passe-t-il à une hauteur H ? Il faut résoudre $h + r\\sin\\theta = H$. C\'est une ' +
            'équation du type $\\sin\\theta = k$ : en général, elle a deux solutions.',
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'vectorPlane',
            xMin: -12,
            xMax: 18,
            yMin: -2,
            yMax: 26.125,
            showAxes: false,
            circle: { cx: 0, cy: 12, r: 10, tone: 'faint' },
            vectors: [
              { from: { x: -12, y: 0 }, to: { x: 18, y: 0 }, tone: 'ink', arrow: false },
              { from: { x: -11.5, y: 12 }, to: { x: 11.5, y: 12 }, tone: 'faint', dashed: true },
              { from: { x: 0, y: 0 }, to: { x: 0, y: 23 }, tone: 'faint', dashed: true },
              { from: { x: 0, y: 12 }, to: { x: 8.66, y: 17 }, tone: 'accent', arrow: false },
              { from: { x: 8.66, y: 17 }, to: { x: 8.66, y: 0 }, tone: 'attn', dashed: true },
            ],
            points: [
              { x: 0, y: 12, label: '', tone: 'ink' },
              { x: 0, y: 2, label: 'départ', tone: 'ink', labelPos: 'left' },
              { x: 8.66, y: 17, label: 'P', tone: 'accent', labelPos: 'above' },
              { x: 4.33, y: 14.5, label: 'r', tone: 'accent', labelPos: 'above', node: false },
              { x: 0, y: 6, label: 'h', tone: 'ink', labelPos: 'left', node: false },
              { x: 8.66, y: 8.5, label: 'h + r sin θ', tone: 'attn', labelPos: 'right', node: false },
              { x: -9, y: 0, label: 'sol', tone: 'ink', labelPos: 'above', node: false },
            ],
            angleArcs: [
              { cx: 0, cy: 12, fromDeg: 270, toDeg: 390, radiusPx: 40, label: 'α', tone: 'attn' },
              { cx: 0, cy: 12, fromDeg: 0, toDeg: 30, radiusPx: 64, label: 'θ', tone: 'accent' },
            ],
            caption:
              'Grande roue de rayon r = 10 m, centre à h = 12 m du sol. La nacelle part du bas (θ₀ = 270°). ' +
              'Elle tourne de α = 120° dans le sens trigonométrique. Elle est alors en θ = 270° + 120° = 390°, ' +
              'soit 30°. Sa hauteur vaut $h + r\\sin\\theta = 12 + 10\\sin 30° = 17$ m.',
          },
        },
        {
          kind: 'attention',
          label: 'Le contexte ne part pas de 0°',
          text:
            'Une grande roue part du **bas** : 270° sur le cercle trigonométrique. Une aiguille ' +
            'd\'horloge part de midi (90°) et tourne dans le sens **horaire**, celui des aiguilles ' +
            'd\'une montre. Le point part de l\'angle $\\theta_0$ et tourne d\'un angle α. Dans le sens ' +
            'trigonométrique, $\\theta = \\theta_0 + \\alpha$ ; dans le sens horaire, ' +
            '$\\theta = \\theta_0 - \\alpha$. Ramène ensuite θ dans [0° ; 360°[. Dans l\'autre sens, une ' +
            'solution θ se retraduit en angle parcouru $\\alpha = \\theta - \\theta_0$ (ou ' +
            '$\\theta_0 - \\theta$). Tu la convertis ensuite en durée.',
        },
        {
          kind: 'atelier',
          tag: 'roue-hauteur-widget',
          label: 'Manipule toi-même : roue et hauteur',
          caption:
            'Choisis le départ et le sens de rotation. Fais tourner le point P d\'un angle α. Sa ' +
            'position θ = θ₀ ± α se calcule en direct, et sa hauteur h + r sin θ aussi. Règle la ' +
            'hauteur visée H. La droite verte montre les 0, 1 ou 2 positions où le point passe à cette ' +
            'hauteur. Elle montre aussi les angles parcourus pour y arriver. Au départ, c\'est la ' +
            'grande roue ci-dessus : r = 10 m, h = 12 m, départ en bas, α = 120°.',
        },
        {
          kind: 'entrainement',
          title: 'Le cercle dans le réel : rotations en contexte',
          generatorId: 'gen79',
          description: [
            'Grande roue, horloge, bras de robot, éolienne, valve de vélo : repère d\'abord la ' +
              'position de départ. Repère aussi le sens de rotation sur le cercle trigonométrique. ' +
              'Puis calcule une hauteur à un instant donné. Ou retrouve les deux instants où le point ' +
              'passe à une hauteur donnée.',
          ],
          chantier: '4e',
          whereLabel: '4e → « 79. Le cercle dans le réel : rotations en contexte »',
        },
      ],
    },
    {
      id: 'loi-sinus',
      number: 6,
      title: 'Le triangle quelconque : la loi des sinus',
      kicker: 'a / sin Â = b / sin B̂ = c / sin Ĉ — et le cas ambigu',
      titreCourt: 'Loi des sinus',
      partie: 'Les triangles quelconques',
      // Redécoupage du 15/12/2026 (synthèses du manuel) : héritier principal de l'ancien point « triangle ».
      anciensIds: ['triangle'],
      essentiel: [
        'Loi des sinus : $\\dfrac{a}{\\sin \\hat{A}} = \\dfrac{b}{\\sin \\hat{B}} = \\dfrac{c}{\\sin \\hat{C}}$. Elle sert pour 2 angles et 1 côté (AAS), ou 2 côtés et un angle non compris (SSA). SSA est le cas ambigu : 0, 1 ou 2 triangles.',
      ],
      enTroisPhrases: [
        'Dans n\'importe quel triangle, un côté divisé par le sinus de l\'angle en face donne toujours le même nombre.',
        'Loi des sinus : $\\dfrac{a}{\\sin \\hat{A}} = \\dfrac{b}{\\sin \\hat{B}} = \\dfrac{c}{\\sin \\hat{C}}$.',
        'Avec deux côtés et un angle non compris, teste les deux angles possibles : 0, 1 ou 2 triangles.',
      ],
      cartes: [
        { question: 'Écris la loi des sinus.', reponse: '$\\dfrac{a}{\\sin \\hat{A}} = \\dfrac{b}{\\sin \\hat{B}} = \\dfrac{c}{\\sin \\hat{C}}$ : chaque côté avec l\'angle qui lui fait face.' },
        { question: 'Avec quelles données utilise-t-on la loi des sinus ?', reponse: '2 angles et 1 côté (AAS), ou 2 côtés et un angle non compris (SSA).' },
        { question: 'Pourquoi le cas SSA est-il ambigu ?', reponse: '$\\hat{B}$ et $180^{\\circ} - \\hat{B}$ ont le même sinus : il faut tester les deux candidats.' },
      ],
      origineCartes: [null, null, 'triangle:1'],
      origineBlocs: ['triangle:0', 'triangle:2', 'triangle:3', 'triangle:4', 'triangle:5', 'triangle:6', 'triangle:7', 'triangle:8', 'triangle:9', 'triangle:10', 'triangle:11', 'triangle:12', 'triangle:13', 'triangle:14', 'triangle:15', 'triangle:16', 'triangle:17', 'triangle:18', 'triangle:19', 'triangle:20', 'triangle:21', 'triangle:22', 'triangle:58'],
      blocks: [
        { kind: 'video', title: 'Triangle quelconque — lois des sinus et des cosinus (1/2) : énoncés, cas ambigu, démonstration des sinus', youtubeId: 'G66-HKd81Zs' },
        {
          kind: 'para',
          text:
            'Un triangle quelconque n\'a pas forcément d\'angle droit. Sans angle droit, Pythagore ne ' +
            'marche plus. La trigonométrie « côté opposé / hypoténuse » non plus. Deux nouvelles lois ' +
            'prennent le relais (points [[#loi-sinus,#loi-cosinus]]). Chacune sert pour un type de données différent. Avec elles, tu vas ' +
            'résoudre des triangles. Résoudre un triangle, c\'est trouver tous ses côtés et tous ses angles.',
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'triangleGeneric',
            A: { x: 80, y: 220 },
            B: { x: 380, y: 220 },
            C: { x: 260, y: 50 },
            angleArcsAt: ['A', 'B', 'C'],
            sideLabels: { a: 'a', b: 'b', c: 'c' },
            caption: 'Même règle partout : un côté en minuscule fait face au sommet de même lettre en majuscule. Le côté a fait face à A, b à B, c à C.',
          },
        },
        {
          kind: 'historique',
          titre: 'Le mathématicien qui a libéré la trigonométrie de l\'astronomie',
          text:
            'Jusqu\'au 13e siècle, la trigonométrie n\'est qu\'un outil au service de l\'astronomie. ' +
            'Personne ne l\'étudie pour elle-même. Le savant perse **Nasir al-Din al-Tusi** change ' +
            'cela. Il dirige le grand observatoire de Maragha, dans l\'actuel Iran. Dans son Traité du ' +
            'quadrilatère, il traite la trigonométrie comme une branche des mathématiques à part ' +
            'entière. Il y établit la loi des sinus pour un triangle quelconque. C\'est exactement la ' +
            'forme que tu utilises dans ce point.',
          image: {
            src: '/images/historique/al-tusi.jpg',
            alt: 'Portrait de Nasir al-Din al-Tusi',
            caption: 'Nasir al-Din al-Tusi (1201–1274), timbre iranien. Domaine public (PD-Iran).',
          },
        },
        { kind: 'subheading', text: 'La loi des sinus' },
        {
          kind: 'para',
          text: '$\\dfrac{a}{\\sin \\hat{A}} = \\dfrac{b}{\\sin \\hat{B}} = \\dfrac{c}{\\sin \\hat{C}}$',
        },
        {
          kind: 'para',
          text:
            'Elle sert quand tu connais **2 angles et 1 côté** (AAS). Dans ces codes, A désigne un ' +
            'angle et S un côté. Elle sert aussi avec **2 côtés et un angle non compris** entre eux ' +
            '(SSA). « Non compris » veut dire que l\'angle n\'est pas entre ces deux côtés. Ce cas SSA ' +
            's\'appelle le « cas ambigu » : il peut donner 0, 1 ou 2 triangles.',
        },
        {
          kind: 'para',
          text:
            'Certains énoncés l\'écrivent **à l\'envers**, avec les fractions retournées : ' +
            '$\\sin \\hat{A}/a = \\sin \\hat{B}/b = \\sin \\hat{C}/c$. C\'est la même loi : les deux ' +
            'écritures répondent exactement aux mêmes questions.',
        },
        { kind: 'subheading', text: 'D\'où vient la loi des sinus ?' },
        {
          kind: 'para',
          text:
            'Trace la hauteur issue de C, de longueur h : elle part de C et tombe à angle droit sur ' +
            '[AB]. Elle coupe [AB] en un point H. Ça crée deux triangles rectangles, qui partagent ' +
            'cette hauteur.',
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'triangleGeneric',
            A: { x: 80, y: 220 },
            B: { x: 380, y: 220 },
            C: { x: 260, y: 50 },
            heightFromC: { hLabel: 'h', footLabel: 'H' },
            angleArcsAt: ['A', 'B'],
            sideLabels: { a: 'a', b: 'b', c: 'c' },
            caption: 'la hauteur h, commune aux deux triangles rectangles ACH et BCH, relie sin Â et sin B̂',
          },
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — la loi des sinus',
          blocks: [
            {
              kind: 'para',
              text: 'Dans le triangle ACH, rectangle en H : $\\sin\\hat{A} = \\dfrac{CH}{AC} = \\dfrac{h}{b}$, donc $h = b\\sin\\hat{A}$.',
            },
            {
              kind: 'para',
              text: 'Dans le triangle BCH, rectangle en H : $\\sin\\hat{B} = \\dfrac{CH}{BC} = \\dfrac{h}{a}$, donc $h = a\\sin\\hat{B}$.',
            },
            {
              kind: 'para',
              text:
                'On égale les deux expressions de h : $a\\sin\\hat{B} = b\\sin\\hat{A}$. On divise par ' +
                '$\\sin\\hat{A} \\cdot \\sin\\hat{B}$, non nul : $\\dfrac{a}{\\sin\\hat{A}} = \\dfrac{b}{\\sin\\hat{B}}$.',
            },
            {
              kind: 'para',
              text:
                'Le même raisonnement, avec la hauteur issue d\'un autre sommet, donne aussi l\'égalité avec ' +
                '$\\dfrac{c}{\\sin\\hat{C}}$.',
            },
          ],
        },
        {
          kind: 'rappel',
          label: 'Et si le triangle est obtus ?',
          items: [
            'Si un angle est obtus (plus grand que 90°), le pied H peut tomber à l\'extérieur du ' +
              'segment [AB]. Le raisonnement reste le même. Seule différence : un des angles utilisés ' +
              'dans le triangle rectangle est le **supplémentaire** de l\'angle du triangle ABC. Comme ' +
              'sin(180°−x) = sin x (angles associés, point [[#associes]]), la conclusion finale ne change pas.',
          ],
        },
        {
          kind: 'exemple',
          badge: 'AAS — Â = 40°, B̂ = 75°, c = 10',
          steps: [
            { tag: 'troisième angle', text: 'Ĉ = 180° − 40° − 75° = 65°' },
            { tag: 'côté a — loi des sinus', text: '$a = \\dfrac{c \\cdot \\sin \\hat{A}}{\\sin \\hat{C}} = \\dfrac{10 \\cdot \\sin 40°}{\\sin 65°} \\approx 7{,}09$' },
            { tag: 'côté b — loi des sinus', text: '$b = \\dfrac{c \\cdot \\sin \\hat{B}}{\\sin \\hat{C}} = \\dfrac{10 \\cdot \\sin 75°}{\\sin 65°} \\approx 10{,}66$' },
          ],
          result: { tag: 'résultat', text: 'Ĉ = 65° — a ≈ 7,09 — b ≈ 10,66' },
        },
        { kind: 'subheading', text: 'Le cas ambigu (SSA)' },
        {
          kind: 'para',
          text:
            'Avec 2 côtés et un angle **non compris**, la loi des sinus donne le sinus d\'un ' +
            'deuxième angle. Mais un sinus ne suffit pas à fixer un angle entre 0° et 180°. En ' +
            'effet, B̂ et 180° − B̂ ont le même sinus (angles supplémentaires, point [[#associes]]). Il faut donc ' +
            'tester les deux angles possibles, les deux « candidats ».',
        },
        {
          kind: 'atelier',
          tag: 'triangle-cas-ambigu-widget',
          label: 'Manipule toi-même : le cas ambigu (SSA)',
          caption:
            'A est fixé ; le côté b et l\'angle Â placent C. Fais glisser a, le côté opposé ' +
            'à Â. Selon sa longueur, le cercle de rayon a coupe la base en 0, 1 ou 2 points. ' +
            'Sous la figure, la loi des sinus donne les deux candidats B̂ et 180° − B̂. Puis le ' +
            'test Â + B̂ < 180° garde 0, 1 ou 2 triangles. Le réglage de départ est celui de ' +
            'l\'exemple ci-dessous.',
        },
        {
          kind: 'methode',
          label: 'Résoudre le cas ambigu',
          items: [
            'Calcule $\\sin \\hat{B} = \\dfrac{b \\cdot \\sin \\hat{A}}{a}$. Si ce nombre dépasse 1 : **aucun** ' +
              'triangle. S\'il vaut exactement 1 : **un** triangle, rectangle en B.',
            'Sinon, deux candidats : B̂₁ = sin⁻¹(…), aigu, et B̂₂ = 180° − B̂₁, obtus.',
            'Garde chaque candidat qui laisse de la place au troisième angle : il faut Â + B̂ < 180°. ' +
              'Quand Â est aigu, B̂₁ convient toujours ; B̂₂ convient seulement si Â + B̂₂ < 180°.',
            'Pour chaque triangle retenu : Ĉ = 180° − Â − B̂, puis c par la loi des sinus.',
          ],
        },
        {
          kind: 'illustrationGroup',
          items: [
              {
                kind: 'vectorPlane',
                xMin: -0.8,
                xMax: 11.6,
                yMin: -2.4,
                yMax: 9.225,
                showAxes: false,
                curves: [{ fn: (x: number) => 4 - Math.sqrt(Math.max(0, 9 - (x - 6.928) ** 2)), tone: 'bad', xMin: 3.978, xMax: 9.878 }],
                vectors: [
                  { from: { x: 0, y: 0 }, to: { x: 11.2, y: 0 }, tone: 'faint' },
                  { from: { x: 0, y: 0 }, to: { x: 6.928, y: 4 }, tone: 'accent', arrow: false },
                  { from: { x: 6.928, y: 4 }, to: { x: 6.928, y: 0 }, tone: 'faint', dashed: true },
                ],
                points: [
                  { x: 0, y: 0, label: 'A', tone: 'ink', labelPos: 'below' },
                  { x: 6.928, y: 4, label: 'C', tone: 'ink', labelPos: 'above' },
                  { x: 1.8, y: 1.04, label: 'b', tone: 'accent', labelPos: 'above', node: false },
                  { x: 6.928, y: 2.3, label: 'h', tone: 'ink', labelPos: 'right', node: false },
                ],
                angleArcs: [{ cx: 0, cy: 0, fromDeg: 0, toDeg: 30, radiusPx: 34, label: 'Â', tone: 'accent' }],
                caption: 'Â = 30°, b = 8, donc h = b sin Â = 4. Si a = 3 < h, l\'arc de rayon a ne touche pas la demi-droite : aucun triangle.',
              },
              {
                kind: 'vectorPlane',
                xMin: -0.8,
                xMax: 11.6,
                yMin: -2.4,
                yMax: 9.225,
                showAxes: false,
                curves: [{ fn: (x: number) => 4 - Math.sqrt(Math.max(0, 16 - (x - 6.928) ** 2)), tone: 'attn', xMin: 3.028, xMax: 10.828 }],
                vectors: [
                  { from: { x: 0, y: 0 }, to: { x: 11.2, y: 0 }, tone: 'faint' },
                  { from: { x: 0, y: 0 }, to: { x: 6.928, y: 4 }, tone: 'accent', arrow: false },
                  { from: { x: 6.928, y: 4 }, to: { x: 6.928, y: 0 }, tone: 'faint', dashed: true },
                  { from: { x: 6.928, y: 4 }, to: { x: 6.928, y: 0 }, tone: 'good', arrow: false },
                ],
                points: [
                  { x: 0, y: 0, label: 'A', tone: 'ink', labelPos: 'below' },
                  { x: 6.928, y: 4, label: 'C', tone: 'ink', labelPos: 'above' },
                  { x: 1.8, y: 1.04, label: 'b', tone: 'accent', labelPos: 'above', node: false },
                  { x: 6.928, y: 0, label: 'B', tone: 'good', labelPos: 'below' },
                ],
                angleArcs: [{ cx: 0, cy: 0, fromDeg: 0, toDeg: 30, radiusPx: 34, label: 'Â', tone: 'accent' }],
                rightAngleMarkers: [{ vertex: { x: 6.928, y: 0 }, arm1: { x: 5, y: 0 }, arm2: { x: 6.928, y: 2 } }],
                caption: 'Si a = h = 4, l\'arc touche la demi-droite en un seul point : un triangle, rectangle en B.',
              },
              {
                kind: 'vectorPlane',
                xMin: -0.8,
                xMax: 11.6,
                yMin: -2.4,
                yMax: 9.225,
                showAxes: false,
                curves: [{ fn: (x: number) => 4 - Math.sqrt(Math.max(0, 25 - (x - 6.928) ** 2)), tone: 'good', xMin: 2.728, xMax: 11.128 }],
                vectors: [
                  { from: { x: 0, y: 0 }, to: { x: 11.2, y: 0 }, tone: 'faint' },
                  { from: { x: 0, y: 0 }, to: { x: 6.928, y: 4 }, tone: 'accent', arrow: false },
                  { from: { x: 6.928, y: 4 }, to: { x: 6.928, y: 0 }, tone: 'faint', dashed: true },
                  { from: { x: 6.928, y: 4 }, to: { x: 3.928, y: 0 }, tone: 'good', arrow: false },
                  { from: { x: 6.928, y: 4 }, to: { x: 9.928, y: 0 }, tone: 'good', arrow: false },
                ],
                points: [
                  { x: 0, y: 0, label: 'A', tone: 'ink', labelPos: 'below' },
                  { x: 6.928, y: 4, label: 'C', tone: 'ink', labelPos: 'above' },
                  { x: 1.8, y: 1.04, label: 'b', tone: 'accent', labelPos: 'above', node: false },
                  { x: 3.928, y: 0, label: 'B₁', tone: 'good', labelPos: 'below' },
                  { x: 9.928, y: 0, label: 'B₂', tone: 'good', labelPos: 'below' },
                ],
                angleArcs: [{ cx: 0, cy: 0, fromDeg: 0, toDeg: 30, radiusPx: 34, label: 'Â', tone: 'accent' }],
                caption: 'Si h < a < b (ici a = 5), l\'arc coupe la demi-droite en B₁ et B₂ : deux triangles.',
              },
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — combien de triangles en SSA ?',
          blocks: [
            {
              kind: 'para',
              text:
                'On connaît un angle aigu Â, le côté b = AC et le côté a = BC, opposé à Â. Le sommet B est sur ' +
                'la demi-droite issue de A qui fait l\'angle Â avec [AC]. Il est aussi à la distance a de C. ' +
                'C\'est donc un point commun à cette demi-droite et au cercle de centre C, de rayon a. Ce ' +
                'cercle, c\'est l\'arc de compas.',
            },
            {
              kind: 'para',
              text:
                'Appelle H le pied de la perpendiculaire issue de C. Dans le triangle ACH, rectangle en H : ' +
                '$CH = h = b\\sin\\hat{A}$ et $AH = b\\cos\\hat{A}$. Prends un point de la droite (AH). Par ' +
                'Pythagore, il est à la distance a de C exactement quand il est à la distance ' +
                '$\\sqrt{a^2 - h^2}$ de H. Il faut donc $a \\geq h$.',
            },
            {
              kind: 'para',
              text:
                '**Si a < h**, le cercle ne touche pas la droite : aucun triangle. **Si a = h**, il la touche en ' +
                'H seulement : un seul triangle, rectangle en B = H.',
            },
            {
              kind: 'para',
              text:
                '**Si h < a < b**, il y a deux points, à la distance $d = \\sqrt{a^2 - h^2}$ de part et d\'autre ' +
                'de H. Comme $a < b$, on a $d < \\sqrt{b^2 - h^2} = AH$ : les deux points sont à $AH - d > 0$ et ' +
                '$AH + d$ de A, tous deux sur la demi-droite. Deux triangles.',
            },
            {
              kind: 'para',
              text:
                '**Si a ≥ b**, alors $d \\geq AH$. Le point situé à $AH - d$ de A tombe en A ou derrière A, ' +
                'hors de la demi-droite. Seul l\'autre convient : un seul triangle.',
            },
          ],
        },
        {
          kind: 'exemple',
          badge: 'SSA — Â = 30°, b = 8, a = 5 : deux triangles',
          steps: [
            { tag: 'sinus de B̂', text: '$\\sin \\hat{B} = \\dfrac{8 \\cdot \\sin 30°}{5} = \\dfrac{4}{5} = 0{,}8$ (inférieur à 1)' },
            { tag: 'deux candidats', text: 'B̂₁ = sin⁻¹(0,8) ≈ 53,1° et B̂₂ = 180° − 53,1° = 126,9°' },
            { tag: 'test du second', text: 'Â + B̂₂ = 30° + 126,9° = 156,9° < 180° : il convient aussi' },
            { tag: 'triangle 1', text: 'Ĉ₁ ≈ 180° − 30° − 53,1° = 96,9°, $c_1 = \\dfrac{5 \\cdot \\sin 96{,}9°}{\\sin 30°} \\approx 9{,}93$' },
            { tag: 'triangle 2', text: 'Ĉ₂ ≈ 180° − 30° − 126,9° = 23,1°, $c_2 = \\dfrac{5 \\cdot \\sin 23{,}1°}{\\sin 30°} \\approx 3{,}93$' },
          ],
          result: { tag: 'résultat', text: 'deux triangles : B̂ ≈ 53,1°, Ĉ ≈ 96,9°, c ≈ 9,93 — ou B̂ ≈ 126,9°, Ĉ ≈ 23,1°, c ≈ 3,93' },
        },
        {
          kind: 'application',
          titre: 'Trouver sa position en mer avec un sextant',
          illustrations: [
            {
              kind: 'vectorPlane',
              xMin: -0.5,
              xMax: 4,
              yMin: -0.5,
              yMax: 3,
              showAxes: false,
              vectors: [
                { from: { x: 0, y: 0 }, to: { x: 3.5, y: 0 }, tone: 'faint', arrow: true },
                { from: { x: 0, y: 0 }, to: { x: 2.8, y: 2 }, tone: 'accent', arrow: true },
              ],
              points: [
                { x: 3.5, y: 0, label: 'horizon', tone: 'ink', labelPos: 'below', node: false },
                { x: 2.8, y: 2, label: 'astre visé', tone: 'accent', labelPos: 'above' },
              ],
              angleArcs: [{ cx: 0, cy: 0, fromDeg: 0, toDeg: 35.5, radiusPx: 40, label: 'h', tone: 'accent' }],
              caption:
                "Ce que le sextant mesure : l'angle h entre l'horizon et un astre " +
                "visé (ici h ≈ 35°). Cette seule mesure, avec l'heure exacte, suffit à " +
                'reconstruire un triangle sphérique Pôle–Navire–Astre, tracé sur une sphère. La version ' +
                '« sphérique » de la loi des sinus résout ce triangle et donne la latitude.',
            },
          ],
          text:
            'Avant le GPS, les marins trouvaient leur position en mer grâce à la trigonométrie. Un ' +
            'sextant mesure précisément l\'angle entre l\'horizon et un astre (le Soleil, une étoile). ' +
            'C\'est comme quand tu mesures un angle sur le cercle trigonométrique. Le navigateur ' +
            'combine cet angle avec l\'heure exacte et des tables astronomiques. Il reconstruit ainsi ' +
            'un triangle entre sa position, le pôle et l\'astre visé. Ce triangle est tracé sur la ' +
            'sphère céleste, la grande boule du ciel vue depuis la Terre. Le navigateur le résout ' +
            'avec une cousine « sphérique » de la loi des sinus. Il en déduit sa latitude et sa ' +
            'longitude. Cette méthode, utilisée pendant des siècles, a permis de traverser les océans ' +
            'bien avant les satellites.',
          domaines: ['Navigation', 'Astronomie'],
          image: {
            src: '/images/application/sextant.jpg',
            alt: 'Sextant marin Plath',
            caption: 'Sextant Plath, utilisé pour mesurer l\'angle entre l\'horizon et un astre. NOAA, domaine public.',
          },
        },
        {
          kind: 'entrainement',
          title: 'Cas ambigu : 0, 1 ou 2 triangles ?',
          generatorId: 'gen74',
          description: [
            'Deux côtés et un angle non compris : calcule sin B̂. Garde ou écarte les candidats ' +
              'B̂ et 180° − B̂, et décide combien de triangles existent. Puis calcule le côté c de ' +
              'chacun. L\'arc de compas de la correction montre pourquoi.',
          ],
          chantier: '4e',
          whereLabel: '4e → « 74. Cas ambigu : 0, 1 ou 2 triangles ? »',
        },
      ],
    },
    {
      id: 'loi-cosinus',
      number: 7,
      title: 'La loi des cosinus (Al-Kashi)',
      kicker: 'a² = b² + c² − 2bc·cos Â, un Pythagore corrigé',
      titreCourt: 'Loi des cosinus',
      partie: 'Les triangles quelconques',
      essentiel: [
        'Loi des cosinus (Al-Kashi) : $a^2 = b^2 + c^2 - 2bc\\cos \\hat{A}$. Elle sert pour 2 côtés et l\'angle compris (SAS), ou les 3 côtés (SSS). Elle distingue un angle aigu d\'un angle obtus.',
      ],
      enTroisPhrases: [
        'La loi des cosinus, ou Al-Kashi, est un Pythagore corrigé pour n\'importe quel triangle.',
        'Loi des cosinus : $a^2 = b^2 + c^2 - 2bc\\cos \\hat{A}$.',
        'Avec les trois côtés, ou deux côtés et l\'angle compris, prends la loi des cosinus.',
      ],
      cartes: [
        { question: 'Quelle loi pour 2 côtés et l\'angle compris ?', reponse: 'Al-Kashi : $a^2 = b^2 + c^2 - 2bc\\cos \\hat{A}$.' },
        { question: 'Écris Al-Kashi pour le côté b.', reponse: '$b^2 = a^2 + c^2 - 2ac\\cos \\hat{B}$ : l\'angle $\\hat{B}$ fait face au côté $b$.' },
        { question: 'Que devient Al-Kashi quand $\\hat{A} = 90^{\\circ}$ ?', reponse: 'Pythagore : $a^2 = b^2 + c^2$, car $\\cos 90^{\\circ} = 0$.' },
      ],
      origineCartes: ['triangle:0', null, null],
      origineBlocs: ['triangle:1', 'triangle:23', 'triangle:24', 'triangle:25', 'triangle:26', null, 'triangle:27', 'triangle:28', 'triangle:29', 'triangle:30', 'triangle:31', 'triangle:32', 'triangle:33', 'triangle:34', 'triangle:35', 'triangle:36', 'triangle:37'],
      blocks: [
        { kind: 'video', title: 'Triangle quelconque — lois des sinus et des cosinus (2/2) : démonstrations, piège d\'Al-Kashi, exemple SAS', youtubeId: '8pkdfnzQPD4' },
        { kind: 'subheading', text: 'La loi des cosinus (Al-Kashi)' },
        {
          kind: 'historique',
          titre: 'Pourquoi la loi des cosinus porte le nom d\'Al-Kashi',
          text:
            'Ghiyath al-Din Jamshid al-Kashi est un astronome et mathématicien du 15e siècle. Il ' +
            'travaille à l\'observatoire de Samarcande, dans l\'actuel Ouzbékistan. Il est le premier à ' +
            'énoncer et démontrer clairement cette relation. Elle relie les trois côtés d\'un triangle ' +
            'et le cosinus d\'un angle. D\'où son nom, encore utilisé aujourd\'hui dans les pays ' +
            'francophones. Al-Kashi a aussi calculé π avec 16 décimales exactes. Ce record est resté ' +
            'imbattu pendant plus de 150 ans. Il a travaillé uniquement avec des polygones à des ' +
            'centaines de millions de côtés.',
          image: {
            src: '/images/historique/al-kashi.jpg',
            alt: 'Page manuscrite du Miftah al-Hisab d\'Al-Kashi',
            caption: 'Page du Miftah al-Hisab (« Clé de l\'arithmétique ») d\'Al-Kashi, copie manuscrite de 1656. Domaine public.',
          },
        },
        { kind: 'para', text: '$a^2 = b^2 + c^2 - 2bc\\cos \\hat{A}$' },
        {
          kind: 'para',
          text:
            'Elle sert quand tu connais **2 côtés et l\'angle compris** entre eux (SAS). L\'angle ' +
            'compris est l\'angle placé entre ces deux côtés. Elle sert aussi avec les **3 côtés** ' +
            '(SSS), en isolant le cosinus. Pythagore n\'en est qu\'un cas particulier. Si Â = 90°, ' +
            'alors cos Â = 0, et la formule redevient $a^2=b^2+c^2$.',
        },
        {
          kind: 'para',
          text:
            'La loi s\'écrit pour chacun des trois côtés. À gauche, le côté ; dans le cosinus, l\'angle qui lui fait face : ' +
            '$b^2 = a^2 + c^2 - 2ac\\cos \\hat{B}$ et $c^2 = a^2 + b^2 - 2ab\\cos \\hat{C}$.',
        },
        { kind: 'subheading', text: 'D\'où vient la loi des cosinus ?' },
        {
          kind: 'para',
          text:
            'Place A à l\'origine d\'un repère, et B sur l\'axe horizontal, à distance c. C a ' +
            'alors pour coordonnées (b cos Â ; b sin Â). C\'est exactement M(θ) sur le cercle ' +
            'trigonométrique (point [[#cercle]]), mais sur un cercle de rayon b au lieu de 1.',
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'triangleGeneric',
            A: { x: 60, y: 230 },
            B: { x: 340, y: 230 },
            C: { x: 175.7, y: 92.1 },
            coordinateConstruction: { horizontalLabel: 'b cos Â', verticalLabel: 'b sin Â' },
            angleArcsAt: ['A'],
            sideLabels: { a: 'a', c: 'c' },
            caption:
              'C = (b cos Â ; b sin Â). Les côtés a et c se lisent alors directement. On applique ' +
              'Pythagore, puis l\'aire d\'un triangle (base × hauteur, divisé par 2).',
          },
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — la loi des cosinus',
          blocks: [
            {
              kind: 'para',
              text: 'Applique Pythagore, avec l\'hypoténuse BC = a : $a^2 = (c-b\\cos \\hat{A})^2 + (b\\sin \\hat{A})^2$',
            },
            { kind: 'para', text: 'Développe : $a^2 = c^2 - 2bc\\cos \\hat{A} + b^2\\cos^2 \\hat{A} + b^2\\sin^2 \\hat{A}$' },
            {
              kind: 'para',
              text: 'Utilise l\'identité fondamentale (point [[#identite]]) : $b^2\\cos^2 \\hat{A} + b^2\\sin^2 \\hat{A} = b^2(\\cos^2 \\hat{A}+\\sin^2 \\hat{A}) = b^2$',
            },
            { kind: 'para', text: 'Résultat : $a^2 = b^2+c^2-2bc\\cos \\hat{A}$' },
          ],
        },
        {
          kind: 'intuition',
          label: 'Pourquoi le cercle était indispensable',
          text:
            'Dans cette démonstration, rien n\'oblige Â à être aigu. Si Â est obtus, C passe à ' +
            'gauche de A, et b cos Â devient négatif. C\'est comme cos θ dans le quadrant II du cercle ' +
            'trigonométrique. C\'est la définition de cos par le cercle (point [[#cercle]]) qui rend la formule ' +
            'valable pour **tous** les triangles. Le terme $-2bc\\cos\\hat{A}$ corrige Pythagore. Il ' +
            'est négatif si Â est aigu ($a^2 < b^2+c^2$), nul si Â est droit. Il est positif si Â est ' +
            'obtus ($a^2 > b^2+c^2$), comme pour la charpente plus bas, où cos 100° < 0.',
        },
        {
          kind: 'atelier',
          tag: 'triangle-deformable-widget',
          label: 'Manipule toi-même : un triangle qui se déforme',
          caption:
            'Fais glisser les sommets du triangle. Les trois rapports $\\dfrac{a}{\\sin\\hat{A}}$, $\\dfrac{b}{\\sin\\hat{B}}$ ' +
            'et $\\dfrac{c}{\\sin\\hat{C}}$ restent toujours égaux. Ils sont égaux au diamètre du cercle ' +
            'circonscrit, le cercle qui passe par les trois sommets. Al-Kashi apparaît comme un ' +
            'Pythagore corrigé. Le terme $-2bc\\cos\\hat{A}$ est négatif si Â est aigu, nul si Â est ' +
            'droit, positif si Â est obtus. Le ' +
            'réglage de départ est le triangle de l\'exemple SSS ($a = 7$, $b = 5$, $c = 8$).',
        },
        {
          kind: 'piege',
          label: 'Après Al-Kashi, ne pas retomber dans l\'ambiguïté',
          text:
            'Imagine que tu as trouvé un côté par Al-Kashi (cas SAS). Tu es peut-être tenté de passer ' +
            'à la loi des sinus pour calculer un angle restant. Ne le fais pas ! Le sinus donne ' +
            '**deux** angles possibles : un aigu et un obtus. Rien ne dit lequel est le bon, et la ' +
            'calculatrice ne te montre que l\'aigu. Le plus sûr : réutilise **Al-Kashi** une seconde ' +
            'fois, résolu en cosinus. La touche cos⁻¹ couvre tout ]0° ; 180°[ : un seul angle possible.',
        },
        {
          kind: 'exemple',
          badge: 'SAS — b = 8, c = 6, Â = 60°',
          steps: [
            { tag: 'côté a — Al-Kashi', text: 'a² = 8² + 6² − 2×8×6×cos 60° = 64 + 36 − 48 = 52 → a = √52 ≈ 7,21' },
            { tag: 'angle B̂ — Al-Kashi, pas la loi des sinus', text: '$\\cos\\hat{B} = \\dfrac{a^2+c^2-b^2}{2ac} = \\dfrac{52+36-64}{2 \\times 7{,}21 \\times 6} \\approx 0{,}277$, donc B̂ ≈ 73,9°' },
            { tag: 'angle Ĉ', text: 'Ĉ = 180° − 60° − 73,9° ≈ 46,1°' },
            { tag: 'aire (formule du point [[#aire-triangle]])', text: 'Aire = ½×8×6×sin 60° ≈ 20,78' },
          ],
          result: { tag: 'résultat', text: 'a ≈ 7,21 — B̂ ≈ 73,9° — Ĉ ≈ 46,1° — Aire ≈ 20,78' },
        },
        {
          kind: 'astuce',
          label: 'Deux contrôles rapides',
          text: 'Avant de conclure, vérifie la cohérence de tes résultats :',
          items: [
            'Le plus grand côté est toujours opposé au plus grand angle (et le plus petit côté au ' +
              'plus petit angle). Un résultat qui contredit ça cache une erreur.',
            'L\'angle opposé au **plus petit** côté est forcément aigu. Pour cet angle-là, la loi des ' +
              'sinus donne directement le bon résultat.',
          ],
        },
        {
          kind: 'exemple',
          badge: 'SSS — a = 7, b = 5, c = 8',
          steps: [
            { tag: 'angle Â — Al-Kashi résolue en cosinus', text: '$\\cos \\hat{A} = \\dfrac{b^2+c^2-a^2}{2bc} = \\dfrac{25+64-49}{80} = \\dfrac{40}{80} = \\dfrac{1}{2}$, donc Â = 60°' },
            { tag: 'angle B̂ — Al-Kashi', text: '$\\cos \\hat{B} = \\dfrac{a^2+c^2-b^2}{2ac} = \\dfrac{49+64-25}{112} = \\dfrac{88}{112} \\approx 0{,}786$, donc B̂ ≈ 38,2°' },
            { tag: 'angle Ĉ', text: 'Ĉ ≈ 180° − 60° − 38,2° = 81,8°' },
            { tag: 'contrôle', text: 'le plus grand côté, c = 8, est bien opposé au plus grand angle, Ĉ' },
          ],
          result: { tag: 'résultat', text: 'Â = 60° — B̂ ≈ 38,2° — Ĉ ≈ 81,8°' },
        },
        {
          kind: 'application',
          titre: 'Calculer les longueurs d\'une charpente de toit',
          illustrations: [
            {
              kind: 'triangleGeneric',
              A: { x: 60, y: 220 },
              B: { x: 335.76, y: 220 },
              C: { x: 197.88, y: 104.3 },
              angleArcsAt: ['C'],
              sideLabels: { a: 'a = 3 m', b: 'b = 3 m', c: 'c ≈ 4,6 m' },
              caption:
                'Les deux arbalétriers (a et b) sont les poutres en pente, déjà coupées à 3 m chacune. ' +
                'Ils forment un angle de 100° au faîtage (C), le sommet du toit. Cet angle est fixé par ' +
                "la pente voulue. La loi des cosinus donne la largeur de l'entrait c = AB, la poutre du bas. " +
                'Ici, c² = 3²+3²−2×3×3×cos100° ≈ 21,1, donc c ≈ 4,6 m.',
            },
          ],
          text:
            'Une charpente de toit est un assemblage de triangles. Les charpentiers choisissent ' +
            'cette forme parce qu\'un triangle est rigide : il ne se déforme pas, contrairement à un ' +
            'rectangle. Il faut couper chaque pièce de bois à la bonne longueur avant de monter la ' +
            'charpente. Pour cela, on résout ces triangles. On connaît la longueur des deux ' +
            'arbalétriers (les poutres en pente). On connaît aussi l\'angle qu\'ils forment au faîtage, ' +
            'le sommet du toit. Cet angle est fixé par la pente voulue. La loi des cosinus donne alors ' +
            'la longueur de l\'entrait, la poutre du bas, sans mesurer sur place.',
          domaines: ['Architecture', 'Construction'],
          image: {
            src: '/images/application/charpente.jpg',
            alt: 'Charpente de toit en bois',
            caption: 'Charpente de la cathédrale de Greifswald (Allemagne). Photo : WildO, CC BY-SA 4.0, via Wikimedia Commons.',
          },
        },
      ],
    },
    {
      id: 'quelle-formule',
      number: 8,
      title: 'Résoudre un triangle : quelle formule utiliser ?',
      kicker: 'deux angles et un côté, deux côtés et un angle, trois côtés',
      titreCourt: 'Quelle formule ?',
      partie: 'Les triangles quelconques',
      essentiel: [
        'Résoudre un triangle, c\'est trouver ses côtés et ses angles inconnus. 2 angles et 1 côté (AAS) ou 2 côtés et un angle non compris (SSA) : loi des sinus. 2 côtés et l\'angle compris (SAS) ou 3 côtés (SSS) : Al-Kashi.',
        'Cherche le plus grand angle par Al-Kashi : c\'est le seul qui peut être obtus, et $\\sin^{-1}$ ne renvoie jamais un angle obtus.',
      ],
      enTroisPhrases: [
        'Résoudre un triangle, c\'est trouver tous ses côtés et tous ses angles.',
        'Selon les données, prends la loi des sinus (AAS, SSA) ou Al-Kashi (SAS, SSS).',
        'Cherche le plus grand angle par Al-Kashi : avec $\\sin^{-1}$, la calculatrice ne donne jamais un angle obtus.',
      ],
      cartes: [
        { question: 'Tu connais 2 angles et 1 côté : par quoi commences-tu ?', reponse: 'Le troisième angle, par la somme des angles (180°), puis les côtés par la loi des sinus.' },
        { question: 'Tu connais les 3 côtés : quelle loi ?', reponse: 'Al-Kashi résolue en cosinus : $\\cos \\hat{A} = \\dfrac{b^2+c^2-a^2}{2bc}$.' },
        { question: 'Pourquoi chercher le plus grand angle par Al-Kashi, pas par la loi des sinus ?', reponse: 'C\'est le seul angle qui peut être obtus, et $\\sin^{-1}$ ne renvoie jamais un angle obtus.' },
      ],
      origineCartes: [null, null, 'triangle:2'],
      origineBlocs: [null, 'triangle:51', 'triangle:52', 'triangle:53', 'triangle:54', 'triangle:55', 'triangle:56', 'triangle:57', 'triangle:60'],
      blocks: [
        {
          kind: 'para',
          text:
            'Résoudre un triangle, c\'est trouver ses côtés et ses angles inconnus à partir de ceux que tu connais. ' +
            'Il faut trois données, dont au moins un côté. Avec trois angles seulement, la taille reste libre : ' +
            'on peut agrandir le triangle sans changer ses angles. Selon tes trois données, une méthode est la plus simple.',
        },
        { kind: 'subheading', text: 'Choisir la bonne loi' },
        {
          kind: 'featureTable',
          caption: 'Quelle formule utiliser ?',
          headers: ['Données connues', 'Méthode'],
          rows: [
            ['2 angles + 1 côté (AAS)', 'somme des angles = 180°, puis loi des sinus'],
            ['2 côtés + angle compris (SAS)', 'Al-Kashi pour le 3e côté, puis Al-Kashi à nouveau pour un angle'],
            ['3 côtés (SSS)', 'Al-Kashi, résolue en cosinus, pour chaque angle voulu'],
            ['2 côtés + angle non compris (SSA)', 'loi des sinus — cas ambigu, vérifier le nombre de solutions'],
          ],
        },
        {
          kind: 'atelier',
          tag: 'quelle-loi-widget',
          label: 'Manipule toi-même : quelle loi ?',
          caption:
            'Un triangle, trois données : quelle méthode choisis-tu ? Choisis entre : somme des ' +
            'angles et loi des sinus, Al-Kashi pour un côté, Al-Kashi résolue en cosinus. Ou bien : loi ' +
            'des sinus avec le cas ambigu. Un seul essai, puis la résolution complète s\'affiche ' +
            'pas à pas.',
        },
        {
          kind: 'application',
          titre: 'Reconstruire un objet en 3D à partir de simples photos',
          illustrations: [
            {
              kind: 'triangulation',
              labels: {
                A: 'appareil 1',
                B: 'appareil 2',
                F: 'F',
                S: 'point 3D',
                distanceLabel: 'd (connue)',
                heightLabel: 'position cherchée',
                angleAtA: 'θ₁',
                angleAtB: 'θ₂',
              },
              caption:
                'La distance d entre les deux appareils photo est connue. Chaque photo ' +
                'donne un angle de visée (θ₁, θ₂) vers le même point. Le triangle ' +
                "appareil1–appareil2–point est donc entièrement connu (AAS). La loi des " +
                'sinus calcule la position exacte du point. On répète ce calcul pour des millions de points.',
            },
          ],
          text:
            'La photogrammétrie reconstruit un modèle 3D d\'un objet ou d\'un bâtiment à partir de ' +
            'plusieurs photos. Ces photos sont prises sous des angles différents. Cette technique ' +
            'numérise aujourd\'hui des sites archéologiques ou des décors de jeux vidéo. Le principe : ' +
            'chaque point visible sur au moins deux photos est le sommet d\'un triangle. On connaît les ' +
            'deux autres sommets, les positions des deux appareils photo, et les angles de visée. Le ' +
            'logiciel résout ce triangle avec les lois vues dans ce point. Il calcule ainsi la position ' +
            'exacte du point en 3D. Répété des millions de fois, cela reconstruit la forme entière de ' +
            'l\'objet.',
          domaines: ['Informatique', 'Imagerie 3D'],
        },
        {
          kind: 'entrainement',
          title: 'Triangle quelconque',
          generatorId: 'gen19',
          description: [
            'Retrouve un côté ou un angle manquant, avec la loi des sinus ou Al-Kashi selon les ' +
              'données. Puis calcule l\'aire avec ½·a·b·sin Ĉ.',
          ],
          chantier: '4e',
          whereLabel: '4e → « 19. Triangle quelconque »',
        },
        {
          kind: 'methode',
          label: 'Résoudre complètement un triangle',
          items: [
            'Regarde quelles sont les trois données. Quatre cas : 2 angles et 1 côté ; 2 côtés et ' +
              'l\'angle compris ; 3 côtés ; 2 côtés et un angle non compris.',
            '**2 angles et 1 côté** : trouve le troisième angle par la somme des angles. Puis trouve ' +
              'chaque côté par la loi des sinus, avec le côté donné et l\'angle qui lui fait face.',
            '**2 côtés et l\'angle compris** : trouve le troisième côté par Al-Kashi. Puis trouve par ' +
              'Al-Kashi le **plus grand** des deux angles restants : il fait face au plus grand côté. ' +
              'Trouve le dernier par la somme des angles.',
            '**3 côtés** : commence par le **plus grand angle**, face au plus grand côté. Trouve-le par ' +
              'Al-Kashi résolue en cosinus. Puis trouve un deuxième angle, et le dernier par la somme.',
            '**2 côtés et un angle non compris** : regarde si l\'angle donné fait face au **plus grand** ' +
              'des deux côtés. Dans ce cas, il y a un seul triangle. Utilise la loi des sinus pour ' +
              'l\'angle qui fait face à l\'autre côté : il est aigu. Puis applique la somme des angles, et ' +
              'trouve le dernier côté.',
            'Pourquoi le plus grand angle d\'abord, par Al-Kashi ? C\'est le seul angle qui peut être ' +
              'obtus. Or $\\sin^{-1}$ ne renvoie jamais un angle obtus : la calculatrice donnerait ' +
              '$180^\\circ - x$ au lieu de $x$. Le cosinus, lui, distingue aigu et obtus.',
            'Contrôle : recalcule par Al-Kashi l\'angle obtenu par la somme. Tu dois retrouver la même ' +
              'valeur. Calculatrice en degrés, sans arrondir les valeurs intermédiaires.',
          ],
        },
        {
          kind: 'entrainement',
          title: 'Résoudre complètement un triangle',
          generatorId: 'gen73',
          description: [
            'Trois données, trois inconnues : reconnais la configuration, choisis la première loi, ' +
              'calcule les éléments manquants dans l\'ordre, puis contrôle. Gare à l\'angle obtus : ' +
              'arcsin ne renvoie que l\'angle aigu.',
          ],
          chantier: '4e',
          whereLabel: '4e → « 73. Résoudre complètement un triangle »',
        },
        {
          kind: 'entrainement',
          title: 'Le détective d\'erreurs',
          generatorId: 'gen81',
          description: [
            'Un élève a résolu un triangle, mais une ligne de sa copie est fausse. Ce peut être un ' +
              'angle obtus oublié, la calculatrice en radians, un arrondi trop tôt ou un côté mal ' +
              'associé. Ou encore Al-Kashi mal recopié, ou un second triangle oublié. Trouve la ligne, ' +
              'nomme l\'erreur et corrige.',
          ],
          chantier: '4e',
          whereLabel: '4e → « 81. Le détective d\'erreurs »',
        },
      ],
    },
    {
      id: 'aire-triangle',
      number: 9,
      title: 'L\'aire d\'un triangle quelconque',
      kicker: 'Aire = ½·ab·sin Ĉ : deux côtés et l\'angle compris',
      titreCourt: 'Aire d\'un triangle',
      partie: 'Les triangles quelconques',
      essentiel: [
        'Aire : $\\dfrac{1}{2}ab\\sin \\hat{C}$ — deux côtés et l\'angle compris suffisent.',
      ],
      enTroisPhrases: [
        'On calcule l\'aire d\'un triangle sans tracer sa hauteur.',
        'Aire : $\\dfrac{1}{2}ab\\sin \\hat{C}$, avec deux côtés et l\'angle compris entre eux.',
        'Retrouver un angle à partir de l\'aire donne deux réponses : $\\hat{C}$ et $180^{\\circ} - \\hat{C}$.',
      ],
      cartes: [
        { question: 'Que faut-il connaître pour calculer l\'aire avec un sinus ?', reponse: 'Deux côtés et l\'angle compris entre eux : Aire $= \\dfrac{1}{2}ab\\sin \\hat{C}$.' },
        { question: 'Aire d\'un triangle avec b = 8, c = 6 et $\\hat{A} = 60^{\\circ}$ ?', reponse: '$\\dfrac{1}{2} \\cdot 8 \\cdot 6 \\cdot \\sin 60^{\\circ} = 12\\sqrt{3} \\approx 20{,}78$.' },
        { question: 'Pourquoi l\'aire et deux côtés peuvent-ils donner deux triangles ?', reponse: '$\\hat{C}$ et $180^{\\circ} - \\hat{C}$ ont le même sinus : deux angles conviennent.' },
      ],
      origineCartes: [null, 'triangle:3', null],
      origineBlocs: ['triangle:38', 'triangle:39', 'triangle:40', 'triangle:41', 'triangle:42', null, 'triangle:43', 'triangle:44', 'triangle:45', 'triangle:46', 'triangle:47', 'triangle:48', 'triangle:49', 'triangle:50', 'triangle:59'],
      blocks: [
        { kind: 'subheading', text: 'L\'aire' },
        {
          kind: 'para',
          text: 'Aire = $\\dfrac{1}{2}ab\\sin \\hat{C} = \\dfrac{1}{2}bc\\sin \\hat{A} = \\dfrac{1}{2}ac\\sin \\hat{B}$',
        },
        {
          kind: 'para',
          text:
            'Deux côtés et l\'angle compris entre eux suffisent. Pas besoin de construire une ' +
            'hauteur ! Et les trois écritures donnent bien sûr la même aire.',
        },
        { kind: 'subheading', text: 'D\'où vient la formule de l\'aire ?' },
        {
          kind: 'para',
          text:
            'Reprends la figure de la démonstration d\'Al-Kashi (point [[#loi-cosinus]]), avec A à l\'origine et ' +
            'C = (b cos Â ; b sin Â). La voici à nouveau.',
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'triangleGeneric',
            A: { x: 60, y: 230 },
            B: { x: 340, y: 230 },
            C: { x: 175.7, y: 92.1 },
            coordinateConstruction: { horizontalLabel: 'b cos Â', verticalLabel: 'b sin Â' },
            angleArcsAt: ['A'],
            sideLabels: { a: 'a', c: 'c' },
            caption:
              'C = (b cos Â ; b sin Â). Sa deuxième coordonnée, b sin Â, est la hauteur du triangle issue de C : ' +
              'la base [AB] mesure c.',
          },
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — l\'aire d\'un triangle',
          blocks: [
            {
              kind: 'para',
              text:
                'La hauteur au-dessus de [AB], c\'est l\'ordonnée de C, sa deuxième coordonnée : elle vaut b sin Â. ' +
                'C\'est exactement la hauteur du triangle issue de C.',
            },
            { kind: 'para', text: '$\\text{Aire} = \\dfrac{\\text{base} \\times \\text{hauteur}}{2} = \\dfrac{c \\cdot b\\sin\\hat{A}}{2} = \\dfrac{1}{2}\\,bc\\sin\\hat{A}$' },
          ],
        },
        {
          kind: 'intuition',
          label: 'Pourquoi ça marche sans tracer la hauteur ?',
          text:
            'Dans un triangle rectangle, tu sais déjà que sin θ = opposé/hypoténuse, donc ' +
            'opposé = hypoténuse × sin θ. C\'est exactement ce qui se passe ici : la longueur b sin Â est la ' +
            'hauteur du triangle ABC issue de C. Le sinus la calcule directement. Pas besoin de la ' +
            'tracer, ni de mesurer quoi que ce soit en plus.',
        },
        {
          kind: 'rappel',
          label: 'Pour aller plus loin — la formule de Héron',
          items: [
            'Avec les 3 côtés seulement : $\\text{Aire} = \\sqrt{p(p-a)(p-b)(p-c)}$, où ' +
              '$p = \\dfrac{a+b+c}{2}$ est le demi-périmètre (la moitié du périmètre).',
            'Exemple : a = 7, b = 5 et c = 8 donnent p = 10 et ' +
              '$\\text{Aire} = \\sqrt{10 \\cdot 3 \\cdot 5 \\cdot 2} = \\sqrt{300} = 10\\sqrt{3} \\approx 17{,}32$. ' +
              'C\'est la même valeur que $\\dfrac{1}{2} \\cdot 5 \\cdot 8 \\cdot \\sin 60°$.',
          ],
        },
        {
          kind: 'attention',
          label: 'Retrouver un angle à partir de l\'aire : deux réponses',
          text:
            'Tu connais deux côtés et l\'aire ? La formule donne le sinus de l\'angle compris : ' +
            '$\\sin \\hat{C} = \\dfrac{2 \\cdot \\text{Aire}}{ab}$. Or un angle et son supplémentaire ont le ' +
            'même sinus. Donc $\\hat{C}$ et $180° - \\hat{C}$ conviennent tous les deux : deux triangles ' +
            'différents. Seule exception : si $\\sin \\hat{C} = 1$, seul l\'angle droit convient. La touche ' +
            'sin⁻¹ de la calculatrice ne donne que l\'angle aigu.',
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'vectorPlane',
            xMin: -4.4,
            xMax: 7.4,
            yMin: -3.2,
            yMax: 7.8625,
            showAxes: false,
            vectors: [
              { from: { x: -3.6, y: 0 }, to: { x: 0, y: 0 }, tone: 'faint', dashed: true },
              { from: { x: -3.6, y: 4.096 }, to: { x: 3.6, y: 4.096 }, tone: 'faint', dashed: true },
              { from: { x: 2.868, y: 4.096 }, to: { x: 2.868, y: 0 }, tone: 'faint', dashed: true },
              { from: { x: -2.868, y: 4.096 }, to: { x: -2.868, y: 0 }, tone: 'faint', dashed: true },
              { from: { x: 0, y: 0 }, to: { x: 6, y: 0 }, tone: 'ink', arrow: false },
              { from: { x: 0, y: 0 }, to: { x: 2.868, y: 4.096 }, tone: 'accent', arrow: false },
              { from: { x: 6, y: 0 }, to: { x: 2.868, y: 4.096 }, tone: 'accent', arrow: false },
              { from: { x: 0, y: 0 }, to: { x: -2.868, y: 4.096 }, tone: 'good', arrow: false },
              { from: { x: 6, y: 0 }, to: { x: -2.868, y: 4.096 }, tone: 'good', arrow: false },
            ],
            points: [
              { x: 0, y: 0, label: 'C', tone: 'ink', labelPos: 'below' },
              { x: 6, y: 0, label: 'A', tone: 'ink', labelPos: 'below' },
              { x: 2.868, y: 4.096, label: 'B', tone: 'accent', labelPos: 'above' },
              { x: -2.868, y: 4.096, label: 'B′', tone: 'good', labelPos: 'above' },
              { x: 3.4, y: 0, label: 'b', tone: 'ink', labelPos: 'below', node: false },
              { x: 2.2, y: 3.14, label: 'a', tone: 'accent', labelPos: 'left', node: false },
              { x: -0.86, y: 1.23, label: 'a', tone: 'good', labelPos: 'left', node: false },
              { x: 2.868, y: 1.6, label: 'h', tone: 'ink', labelPos: 'right', node: false },
              { x: -2.868, y: 1.6, label: 'h', tone: 'ink', labelPos: 'left', node: false },
              { x: 0, y: 1.3, label: '125°', tone: 'good', labelPos: 'above', node: false },
            ],
            angleArcs: [
              { cx: 0, cy: 0, fromDeg: 0, toDeg: 55, radiusPx: 30, label: '55°', tone: 'accent' },
              { cx: 0, cy: 0, fromDeg: 0, toDeg: 125, radiusPx: 18, tone: 'good' },
            ],
            caption:
              'Deux triangles de côtés CA = b = 6 et CB = CB′ = a = 5. L\'angle en C vaut Ĉ = 55° dans CAB ' +
              '(orange), et 180° − Ĉ = 125° dans CAB′ (vert). B et B′ sont à la même hauteur ' +
              '$h = a\\sin\\hat{C}$ au-dessus de (CA). Les deux aires sont donc égales : ' +
              '$\\dfrac{1}{2} \\cdot 6 \\cdot 5 \\cdot \\sin 55° \\approx 12{,}29$.',
          },
        },
        {
          kind: 'para',
          text:
            '**Aire d\'un quadrilatère.** Une diagonale découpe cette figure à quatre côtés en deux ' +
            'triangles. Son aire est la somme de leurs aires. Il manque parfois un côté à l\'un des ' +
            'triangles, souvent la diagonale elle-même. On le calcule alors d\'abord dans l\'autre ' +
            'triangle, avec Al-Kashi.',
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'vectorPlane',
            xMin: -1,
            xMax: 8,
            yMin: -1.2,
            yMax: 7.2375,
            showAxes: false,
            vectors: [
              { from: { x: 0, y: 0 }, to: { x: 6, y: 0 }, tone: 'accent', arrow: false },
              { from: { x: 0, y: 0 }, to: { x: 1.71, y: 4.698 }, tone: 'accent', arrow: false },
              { from: { x: 6, y: 0 }, to: { x: 6.653, y: 3.946 }, tone: 'good', arrow: false },
              { from: { x: 6.653, y: 3.946 }, to: { x: 1.71, y: 4.698 }, tone: 'good', arrow: false },
              { from: { x: 6, y: 0 }, to: { x: 1.71, y: 4.698 }, tone: 'ink', dashed: true },
            ],
            points: [
              { x: 0, y: 0, label: 'A', tone: 'ink', labelPos: 'left' },
              { x: 6, y: 0, label: 'B', tone: 'ink', labelPos: 'right' },
              { x: 6.653, y: 3.946, label: 'C', tone: 'ink', labelPos: 'right' },
              { x: 1.71, y: 4.698, label: 'D', tone: 'ink', labelPos: 'above' },
              { x: 3, y: 0, label: '6', tone: 'accent', labelPos: 'below', node: false },
              { x: 0.855, y: 2.349, label: '5', tone: 'accent', labelPos: 'left', node: false },
              { x: 6.327, y: 1.973, label: '4', tone: 'good', labelPos: 'right', node: false },
              { x: 4.182, y: 4.322, label: '5', tone: 'good', labelPos: 'above', node: false },
              { x: 3.855, y: 2.349, label: 'BD', tone: 'ink', labelPos: 'right', node: false },
            ],
            angleArcs: [{ cx: 0, cy: 0, fromDeg: 0, toDeg: 70, radiusPx: 28, label: '70°', tone: 'accent' }],
            caption:
              'La diagonale [BD] (pointillés) découpe ABCD en deux triangles. Pour ABD (orange), on connaît ' +
              'deux côtés et l\'angle compris. Pour BCD (vert), il manque le côté BD : on le calcule d\'abord dans ABD.',
          },
        },
        {
          kind: 'exemple',
          badge: 'aire d\'un quadrilatère — une diagonale, deux triangles',
          formula:
            'Le quadrilatère convexe (sans creux) ABCD a pour côtés AB = 6, AD = 5, BC = 4 et CD = 5, avec ' +
            '$\\hat{A} = 70°$. Calcule son aire.',
          steps: [
            { tag: 'découper par la diagonale [BD]', text: '$\\text{Aire}(ABCD) = \\text{Aire}(ABD) + \\text{Aire}(BCD)$' },
            { tag: 'triangle ABD — deux côtés et l\'angle compris', text: '$\\text{Aire}(ABD) = \\dfrac{1}{2} \\cdot 6 \\cdot 5 \\cdot \\sin 70° \\approx 14{,}10$' },
            { tag: 'côté BD — Al-Kashi dans ABD', text: '$BD^2 = 6^2 + 5^2 - 2 \\cdot 6 \\cdot 5 \\cdot \\cos 70° \\approx 40{,}48$, donc $BD \\approx 6{,}36$' },
            { tag: 'triangle BCD — trois côtés, Héron', text: '$p = \\dfrac{BD + 4 + 5}{2} \\approx 7{,}68$ et $\\text{Aire}(BCD) = \\sqrt{p(p - BD)(p - 4)(p - 5)} \\approx 10{,}00$' },
          ],
          result: { tag: 'résultat', text: 'Aire(ABCD) ≈ 24,09 (calculatrice, sans arrondir les valeurs intermédiaires)' },
        },
        {
          kind: 'entrainement',
          title: 'Aire d\'un triangle quelconque',
          generatorId: 'gen75',
          description: [
            'Calcule une aire avec ½·a·b·sin Ĉ. Retrouve un côté ou l\'angle compris à partir de ' +
              'l\'aire : attention aux deux angles possibles. Découpe un quadrilatère par une ' +
              'diagonale, ou applique la formule de Héron.',
          ],
          chantier: '4e',
          whereLabel: '4e → « 75. Aire d\'un triangle quelconque »',
        },
      ],
    },
    {
      id: 'triangulation',
      number: 10,
      title: 'Triangles liés : la triangulation',
      kicker: 'résous un triangle « pont » pour transférer un élément vers le triangle « cible »',
      titreCourt: 'Triangles liés',
      partie: 'Les triangles quelconques',
      essentiel: [
        'Triangulation : on résout d\'abord un triangle **pont**, qu\'on peut résoudre en entier avec les données. Puis on transfère un côté ou un angle vers le triangle **cible**, qui contient la grandeur cherchée.',
        'Résultante de deux forces qui font l\'angle θ : l\'angle intérieur du triangle vaut $180^{\\circ} - \\theta$, donc $F_R^2 = F_1^2 + F_2^2 - 2F_1F_2\\cos(180^{\\circ} - \\theta)$.',
        'Avant d\'appliquer une loi, traduis chaque angle de l\'énoncé (cap, élévation, dépression) en **angle intérieur** du triangle.',
      ],
      enTroisPhrases: [
        'On résout une figure faite de plusieurs triangles liés entre eux.',
        'On résout d\'abord un triangle **pont**, puis on passe un côté ou un angle au triangle **cible**.',
        'Avant d\'appliquer une loi, traduis chaque angle de l\'énoncé en angle intérieur du triangle.',
      ],
      cartes: [
        { question: 'Quels sont les deux triangles d\'une triangulation ?', reponse: 'Le triangle pont, résoluble avec les données, et le triangle cible, qui contient la grandeur cherchée.' },
        { question: 'Deux forces font l\'angle θ : quel angle mettre dans Al-Kashi pour la résultante ?', reponse: '$180^{\\circ} - \\theta$ ; avec θ, on obtient l\'autre diagonale du parallélogramme.' },
        { question: 'Un sommet est vu sous l\'élévation α depuis A (loin), puis β depuis B (près) : quel angle au sommet ?', reponse: '$\\beta - \\alpha$.' },
        { question: 'Cap 40° de A à B, puis cap 120° de B à C : quel angle intérieur en B ?', reponse: 'L\'écart des caps vaut 80°, donc l\'angle en B vaut 180° − 80° = 100°.' },
      ],
      utilise: [
        { cible: '4e/calcul-vectoriel#additionGeometrique', poids: 'utile', rappel: '**Même origine** (méthode du parallélogramme) : $\\vec{u} + \\vec{v}$ est la diagonale du parallélogramme construit sur $\\vec{u}$ et $\\vec{v}$.' },
      ],
      blocks: [
        { kind: 'video', title: 'Triangulation — mesurer une hauteur inaccessible avec deux triangles liés', youtubeId: 'fGwjUxVHL5s' },
        {
          kind: 'para',
          text:
            'Sur le terrain, tu ne peux pas toujours mesurer directement le côté qui t\'intéresse. ' +
            'C\'est le cas d\'une hauteur, ou d\'une distance entre deux points inaccessibles. La ' +
            '**triangulation** contourne ce problème, avec **deux triangles**. D\'abord, un triangle ' +
            '**pont**, qu\'on peut résoudre en entier avec les données de l\'énoncé. Tu en tires un ' +
            'côté ou un angle (parfois plusieurs valeurs). Ces valeurs deviennent des données du ' +
            'triangle **cible**. C\'est celui qui contient la grandeur demandée : tu le résous à la ' +
            'fin. Utilise la loi des sinus, Al-Kashi, ou la simple trigonométrie s\'il est rectangle.',
        },
        {
          kind: 'intuition',
          label: 'Tu connais déjà ce principe',
          text:
            'C\'est le même principe que ton GPS, ou que les géomètres sur le terrain. On ne peut pas ' +
            'mesurer directement une distance ou une hauteur inaccessible. Mais on combine les angles ' +
            'vus depuis deux points connus. La trigonométrie retrouve alors cette distance, sans la ' +
            'mesurer directement.',
        },
        {
          kind: 'methode',
          label: 'Les 3 façons de relier les deux triangles',
          items: [
            '**Côté partagé** — les deux triangles ont un vrai côté en commun (une diagonale, ' +
              'par exemple). Calcule sa longueur dans le triangle pont. Utilise-la ensuite ' +
              'comme côté connu du triangle cible, dont les 2 autres angles sont déjà donnés ' +
              'par l\'énoncé.',
            '**Angle partagé** — depuis un même point O, on vise un repère M de hauteur connue, ' +
              'puis le sommet T. Le triangle pont OFM, rectangle, donne OM. La ' +
              'différence des deux visées donne l\'angle en O du triangle cible OMT. Une seconde ' +
              'information, propre au contexte, ferme le triangle : ici, le support est vertical.',
            '**Sommet partagé** — les deux triangles ont un sommet commun O, et le même angle ' +
              'en O. C\'est le cas de deux trajets qui partent du même point, par exemple. Dans le ' +
              'triangle pont OAB, calcule l\'angle en O et les deux côtés qui en partent, OA et OB. ' +
              'Retranche à chacun la distance qui reste à parcourir. Tu obtiens les deux côtés OC et ' +
              'OD du triangle cible OCD. Avec l\'angle en O, compris entre eux, Al-Kashi donne ' +
              'le troisième côté.',
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'vectorPlane',
            xMin: -6,
            xMax: 16.4,
            yMin: -3,
            yMax: 18,
            showAxes: false,
            vectors: [
              { from: { x: 0, y: 0 }, to: { x: 12, y: 0 }, tone: 'faint', arrow: false },
              { from: { x: 12, y: 0 }, to: { x: 9.395, y: 14.772 }, tone: 'faint', arrow: false },
              { from: { x: 0, y: 0 }, to: { x: 9.395, y: 14.772 }, tone: 'accent', arrow: false },
              { from: { x: 0, y: 0 }, to: { x: -3.408, y: 15.323 }, tone: 'good', arrow: false },
              { from: { x: -3.408, y: 15.323 }, to: { x: 9.395, y: 14.772 }, tone: 'good', arrow: false },
            ],
            points: [
              { x: 0, y: 0, label: 'A', tone: 'ink', labelPos: 'left' },
              { x: 12, y: 0, label: 'B', tone: 'ink', labelPos: 'right' },
              { x: 9.395, y: 14.772, label: 'C', tone: 'ink', labelPos: 'right' },
              { x: -3.408, y: 15.323, label: 'D', tone: 'good', labelPos: 'left' },
              { x: 6, y: 0, label: '12 m', tone: 'ink', labelPos: 'below', node: false },
              { x: 10.7, y: 7.4, label: '15 m', tone: 'ink', labelPos: 'right', node: false },
            ],
            angleArcs: [
              { cx: 12, cy: 0, fromDeg: 100, toDeg: 180, radiusPx: 20, label: '80°', tone: 'accent' },
              { cx: 0, cy: 0, fromDeg: 57.54, toDeg: 102.54, radiusPx: 26, label: '45°', tone: 'good' },
              { cx: 9.395, cy: 14.772, fromDeg: 177.54, toDeg: 237.54, radiusPx: 22, label: '60°', tone: 'good' },
            ],
            caption:
              'côté partagé : la diagonale [AC] (en orange) appartient aux deux triangles. Le ' +
              'triangle pont ABC (gris) donne AC par Al-Kashi. Le triangle cible ACD (vert) ' +
              'donne ensuite CD par la loi des sinus.',
          },
        },
        {
          kind: 'exemple',
          badge: 'terrain ABCD, côté partagé',
          formula:
            'Un terrain a la forme du quadrilatère ABCD. La diagonale [AC] le partage en deux ' +
            'triangles. On mesure AB = 12 m, BC = 15 m et $\\widehat{ABC} = 80°$. On mesure aussi ' +
            '$\\widehat{CAD} = 45°$ et $\\widehat{ACD} = 60°$. Calcule la longueur du côté [CD].',
          steps: [
            { tag: 'triangle pont ABC — Al-Kashi', text: '$AC^2 = 12^2 + 15^2 - 2 \\times 12 \\times 15 \\times \\cos 80° \\approx 306{,}49$, donc $AC \\approx 17{,}51$ m' },
            { tag: 'triangle cible ACD — troisième angle', text: '$\\hat{D} = 180° - 45° - 60° = 75°$' },
            { tag: 'CD — loi des sinus', text: '$CD = \\dfrac{AC \\cdot \\sin 45°}{\\sin 75°} \\approx \\dfrac{17{,}51 \\times 0{,}707}{0{,}966} \\approx 12{,}82$ m' },
          ],
          result: { tag: 'résultat', text: 'CD ≈ 12,82 m' },
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'vectorPlane',
            xMin: -3,
            xMax: 21.5,
            yMin: -2,
            yMax: 21,
            showAxes: false,
            vectors: [
              { from: { x: -1, y: 0 }, to: { x: 20, y: 0 }, tone: 'faint', arrow: false },
              { from: { x: 16.485, y: 0 }, to: { x: 16.485, y: 19.646 }, tone: 'faint', arrow: false },
              { from: { x: 0, y: 0 }, to: { x: 16.485, y: 6 }, tone: 'accent', arrow: false },
              { from: { x: 0, y: 0 }, to: { x: 16.485, y: 19.646 }, tone: 'good', arrow: false },
              { from: { x: 16.485, y: 6 }, to: { x: 16.485, y: 19.646 }, tone: 'good', arrow: false },
            ],
            points: [
              { x: 0, y: 0, label: 'O', tone: 'ink', labelPos: 'below' },
              { x: 16.485, y: 0, label: 'F', tone: 'ink', labelPos: 'below' },
              { x: 16.485, y: 6, label: 'M', tone: 'accent', labelPos: 'right' },
              { x: 16.485, y: 19.646, label: 'T', tone: 'good', labelPos: 'right' },
              { x: 16.485, y: 3, label: '6 m', tone: 'ink', labelPos: 'right', node: false },
            ],
            angleArcs: [
              { cx: 0, cy: 0, fromDeg: 0, toDeg: 20, radiusPx: 40, label: '20°', tone: 'accent' },
              { cx: 0, cy: 0, fromDeg: 0, toDeg: 50, radiusPx: 72, label: '50°', tone: 'good' },
            ],
            rightAngleMarkers: [{ vertex: { x: 16.485, y: 0 }, arm1: { x: 15, y: 0 }, arm2: { x: 16.485, y: 1.5 } }],
            caption:
              'angle partagé : depuis O, on vise le repère M (20°) puis le sommet T (50°). Le ' +
              'triangle pont OFM, rectangle en F, donne OM. Le triangle cible OMT (vert) a un ' +
              'angle de 50° − 20° = 30° en O.',
          },
        },
        {
          kind: 'exemple',
          badge: 'mât, angle partagé depuis un seul point',
          formula:
            'Depuis un point O, on vise un repère M situé à 6 m de hauteur sur un mât vertical. Son ' +
            'angle d\'élévation, mesuré depuis l\'horizontale, vaut 20°. On vise ensuite le sommet T du ' +
            'mât : angle d\'élévation 50°. Calcule la hauteur totale du mât.',
          steps: [
            { tag: 'triangle pont OFM, rectangle en F', text: '$OM = \\dfrac{6}{\\sin 20°} \\approx 17{,}54$ m' },
            { tag: 'triangle cible OMT — angles', text: 'en O : 50° − 20° = 30° ; en M : 90° + 20° = 110° (F, M, T alignés sur la verticale) ; en T : 180° − 30° − 110° = 40°' },
            { tag: 'MT — loi des sinus', text: '$MT = \\dfrac{OM \\cdot \\sin 30°}{\\sin 40°} \\approx \\dfrac{17{,}54 \\times 0{,}5}{0{,}643} \\approx 13{,}65$ m' },
            { tag: 'hauteur totale', text: '6 + 13,65 = 19,65 m' },
          ],
          result: { tag: 'résultat', text: 'hauteur du mât ≈ 19,65 m' },
        },
        {
          kind: 'exemple',
          badge: 'hauteur inaccessible, deux visées depuis deux points',
          formula:
            'Depuis A, l\'angle d\'élévation vers le sommet S vaut α = 28°. On s\'approche de ' +
            'd = 40 m, jusqu\'au point B, aligné avec A et le pied F. L\'angle d\'élévation vaut alors β = 52°.',
          steps: [
            { tag: 'triangle pont ABS (quelconque) — angle en S', text: 'Ŝ = β − α = 52° − 28° = 24°' },
            { tag: 'angle en B (dans le triangle ABS)', text: '180° − β = 180° − 52° = 128° (angle en A = α = 28°, somme = 180° ✓)' },
            { tag: 'côté BS — loi des sinus', text: '$\\dfrac{BS}{\\sin\\hat{A}} = \\dfrac{AB}{\\sin\\hat{S}}$, donc $BS = \\dfrac{40 \\times \\sin 28°}{\\sin 24°} \\approx 46{,}2$ m' },
            { tag: 'triangle cible BFS, rectangle en F', text: '$h = BS \\times \\sin\\beta \\approx 46{,}2 \\times \\sin 52° \\approx 36{,}4$ m' },
          ],
          result: { tag: 'résultat', text: 'hauteur de la tour ≈ 36,4 m' },
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'triangulation',
            labels: { A: 'A', B: 'B', F: 'F', S: 'S', distanceLabel: 'd = 40 m', heightLabel: 'h', angleAtA: 'α', angleAtB: 'β' },
            caption:
              'deux visées depuis deux points : la différence β − α donne l\'angle en S du ' +
              'triangle pont ABS. On le résout par la loi des sinus. Le triangle cible BFS, ' +
              'rectangle, donne ensuite h.',
          },
        },
        {
          kind: 'atelier',
          tag: 'triangulation-widget',
          label: 'Manipule toi-même : la triangulation',
          caption:
            'Mesure une hauteur inaccessible avec deux triangles liés. Le triangle pont, en ' +
            'violet, se résout d\'abord avec les données. Il transmet un côté au triangle ' +
            'cible, en orange, qui contient la grandeur cherchée. Compare les deux ' +
            'situations : un seul point d\'observation et un repère de hauteur connue, ' +
            'ou deux visées depuis deux points. Les réglages de départ reproduisent les ' +
            'exemples ci-dessus.',
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'vectorPlane',
            xMin: -4,
            xMax: 42,
            yMin: -5,
            yMax: 36,
            showAxes: false,
            vectors: [
              { from: { x: 0, y: 0 }, to: { x: 36.86, y: 0 }, tone: 'faint', arrow: false },
              { from: { x: 0, y: 0 }, to: { x: 11.15, y: 30.64 }, tone: 'faint', arrow: false },
              { from: { x: 36.86, y: 0 }, to: { x: 11.15, y: 30.64 }, tone: 'faint', arrow: false },
              { from: { x: 0, y: 0 }, to: { x: 26.86, y: 0 }, tone: 'good', arrow: false },
              { from: { x: 0, y: 0 }, to: { x: 8.42, y: 23.13 }, tone: 'good', arrow: false },
              { from: { x: 26.86, y: 0 }, to: { x: 8.42, y: 23.13 }, tone: 'accent', arrow: false },
            ],
            points: [
              { x: 0, y: 0, label: 'O', tone: 'ink', labelPos: 'left' },
              { x: 36.86, y: 0, label: 'A', tone: 'ink', labelPos: 'right' },
              { x: 11.15, y: 30.64, label: 'B', tone: 'ink', labelPos: 'above' },
              { x: 26.86, y: 0, label: 'C', tone: 'good', labelPos: 'below' },
              { x: 8.42, y: 23.13, label: 'D', tone: 'good', labelPos: 'left' },
              { x: 31.86, y: 0, label: '10 km', tone: 'ink', labelPos: 'above', node: false },
              { x: 9.79, y: 26.89, label: '8 km', tone: 'ink', labelPos: 'left', node: false },
            ],
            angleArcs: [{ cx: 0, cy: 0, fromDeg: 0, toDeg: 70, radiusPx: 22, label: '70°', tone: 'accent' }],
            caption:
              'sommet partagé : le triangle pont OAB et le triangle cible OCD ont le même ' +
              'sommet O. Ils ont aussi le même angle en O. C et D sont les positions des navires, ' +
              'à 10 km de A et à 8 km de B.',
          },
        },
        {
          kind: 'exemple',
          badge: 'deux navires, sommet partagé',
          formula:
            'Deux navires quittent le même port O vers les destinations A et B, distantes de ' +
            '40 km. On connaît les angles $\\widehat{OAB} = 50°$ et $\\widehat{OBA} = 60°$. ' +
            'Il reste au premier navire 10 km à parcourir, au second 8 km. Quelle distance ' +
            'les sépare ?',
          steps: [
            { tag: 'triangle pont OAB — angle en O', text: '$\\hat{O} = 180° - 50° - 60° = 70°$' },
            { tag: 'OA — loi des sinus', text: '$OA = \\dfrac{40 \\times \\sin 60°}{\\sin 70°} \\approx 36{,}86$ km' },
            { tag: 'OB — loi des sinus', text: '$OB = \\dfrac{40 \\times \\sin 50°}{\\sin 70°} \\approx 32{,}61$ km' },
            {
              tag: 'soustraction — côtés du triangle cible',
              text: '$OC = 36{,}86 - 10 = 26{,}86$ km et $OD = 32{,}61 - 8 = 24{,}61$ km',
            },
            {
              tag: 'triangle cible OCD — Al-Kashi',
              text: '$CD^2 = 26{,}86^2 + 24{,}61^2 - 2 \\times 26{,}86 \\times 24{,}61 \\times \\cos 70° \\approx 874{,}9$',
            },
            { tag: 'racine carrée', text: '$CD \\approx \\sqrt{874{,}9} \\approx 29{,}58$ km' },
          ],
          result: { tag: 'résultat', text: 'distance entre les deux navires ≈ 29,58 km' },
        },
        {
          kind: 'astuce',
          label: 'Repérer le triangle cible',
          text:
            'La grandeur demandée par l\'énoncé (une hauteur, une distance, une aire) est presque ' +
            'toujours dans le triangle **cible**. C\'est celui qu\'on ne peut pas mesurer directement. ' +
            'Pars de cette grandeur, et remonte jusqu\'au triangle pont. Ça t\'aide à choisir dans ' +
            'quel ordre résoudre les deux triangles.',
        },
        {
          kind: 'entrainement',
          title: 'Triangles liés',
          generatorId: 'gen58',
          description: [
            'Résous un triangle pont (rectangle ou quelconque). Transfère un côté ou un angle ' +
              'vers un triangle cible. Il y a 11 contextes différents : terrains, hauteurs ' +
              'inaccessibles, câble, falaise, navires, randonneurs, avions... Puis interprète le résultat.',
          ],
          chantier: '4e',
          whereLabel: '4e → « 58. Triangles liés »',
        },
        {
          kind: 'subheading',
          text: 'Composer deux forces ou deux vitesses',
        },
        {
          kind: 'para',
          text:
            'Les mêmes outils servent en physique. Prends deux forces qui partent d\'un même point O. ' +
            'Ça marche aussi avec deux vitesses. Par exemple, la vitesse propre d\'un bateau (sa ' +
            'vitesse dans l\'eau) et celle du courant. Ou la vitesse d\'un avion et celle du vent. Ces ' +
            'forces s\'additionnent par la **règle du parallélogramme**, que ' +
            '[[4e/calcul-vectoriel#additionGeometrique]] reprend en détail. Leur somme s\'appelle la ' +
            '**résultante** : c\'est la force totale. La résultante $\\vec{F_R} = \\vec{F_1} + \\vec{F_2}$ ' +
            'est la diagonale [OC] du parallélogramme construit sur $\\vec{F_1}$ et $\\vec{F_2}$. ' +
            'Reporte $\\vec{F_2}$ au bout de $\\vec{F_1}$. Tu obtiens le triangle OAC, de côtés ' +
            '$F_1$, $F_2$ et $F_R$. C\'est lui qu\'on résout, avec Al-Kashi ou la loi des sinus.',
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'vectorPlane',
            xMin: -0.8,
            xMax: 7.2,
            yMin: -0.8,
            yMax: 3.6,
            showAxes: false,
            vectors: [
              { from: { x: 0, y: 0 }, to: { x: 5, y: 0 }, tone: 'accent' },
              { from: { x: 0, y: 0 }, to: { x: 1.5, y: 2.6 }, tone: 'good' },
              { from: { x: 5, y: 0 }, to: { x: 6.5, y: 2.6 }, tone: 'faint', dashed: true },
              { from: { x: 1.5, y: 2.6 }, to: { x: 6.5, y: 2.6 }, tone: 'faint', dashed: true },
              { from: { x: 0, y: 0 }, to: { x: 6.5, y: 2.6 }, tone: 'tip' },
            ],
            points: [
              { x: 0, y: 0, label: 'O', tone: 'ink', labelPos: 'left' },
              { x: 5, y: 0, label: 'A', tone: 'ink', labelPos: 'below' },
              { x: 1.5, y: 2.6, label: 'B', tone: 'ink', labelPos: 'above' },
              { x: 6.5, y: 2.6, label: 'C', tone: 'ink', labelPos: 'right' },
              { x: 2.5, y: -0.4, vectorLabel: [{ text: 'F', vector: true }, { text: '₁' }], tone: 'accent', node: false },
              { x: 0.35, y: 1.5, vectorLabel: [{ text: 'F', vector: true }, { text: '₂' }], tone: 'good', node: false, labelPos: 'left' },
              { x: 3.9, y: 1.95, vectorLabel: [{ text: 'F', vector: true }, { text: 'R' }], tone: 'tip', node: false },
            ],
            angleArcs: [
              { cx: 0, cy: 0, fromDeg: 0, toDeg: 60, radiusPx: 26, label: 'θ', tone: 'accent' },
              { cx: 5, cy: 0, fromDeg: 60, toDeg: 180, radiusPx: 22, label: '180° − θ', tone: 'attn' },
            ],
            caption:
              'le triangle OAC : $OA = F_1$, $AC = F_2$ (report de $\\vec{F_2}$) et $OC = F_R$. ' +
              'Son angle en A vaut $180° - \\theta$, pas $\\theta$',
          },
        },
        {
          kind: 'piege',
          label: 'Piège — l\'angle à mettre dans Al-Kashi',
          text:
            'L\'angle θ donné entre les deux vecteurs, mesuré en O, n\'est **pas** un angle du ' +
            'triangle OAC. Dans un parallélogramme, deux angles qui se suivent sont supplémentaires. ' +
            'L\'angle en A vaut donc $180° - \\theta$, et ' +
            '$F_R^2 = F_1^2 + F_2^2 - 2 F_1 F_2 \\cos(180° - \\theta)$. Mettre θ directement dans ' +
            'la formule donne la longueur de l\'**autre** diagonale [AB], pas la résultante.',
        },
        {
          kind: 'astuce',
          label: 'Quand c\'est la direction de la résultante qui est imposée',
          text:
            'Un pilote veut suivre une route précise malgré le vent. Il connaît la direction de ' +
            '$\\vec{v_R}$, mais pas son cap, la direction vers laquelle pointe l\'avion. Regarde le ' +
            'triangle formé par le vent, le report de la vitesse propre et la route. Dans ce ' +
            'triangle, l\'angle en O, entre le vent et la route, est connu directement. On commence ' +
            'donc par la **loi des sinus**, pour trouver l\'angle entre le cap et la route. Pour la ' +
            'direction d\'une résultante, cherche l\'angle avec le **plus grand** des deux vecteurs. ' +
            'Cet angle est opposé au plus petit côté, donc toujours aigu. La touche sin⁻¹ donne alors ' +
            'directement la bonne valeur.',
        },
        {
          kind: 'entrainement',
          title: 'Composer deux forces ou deux vitesses',
          generatorId: 'gen80',
          description: [
            'Bateau et courant, avion et vent, deux remorqueurs, deux personnes qui tirent une ' +
              'caisse. Repère le triangle à résoudre dans le parallélogramme et trouve son angle ' +
              'intérieur (180° − θ). Puis calcule l\'intensité et la direction de la résultante. Variante : ' +
              'le cap à prendre pour suivre une route malgré le vent ou le courant.',
          ],
          chantier: '4e',
          whereLabel: '4e → « 80. Composer deux forces ou deux vitesses »',
        },
        { kind: 'subheading', text: 'Du texte au triangle : traduire les angles de l\'énoncé' },
        {
          kind: 'para',
          text:
            'Dans un problème en contexte, les angles de l\'énoncé sont rarement des angles du ' +
            'triangle. Un **cap** se mesure depuis le nord, dans le sens des aiguilles d\'une ' +
            'montre. Un angle d\'**élévation** ou de **dépression** se mesure depuis l\'horizontale. On ' +
            'parle d\'élévation quand on regarde vers le haut, de dépression quand on regarde vers le bas. ' +
            'Avant d\'appliquer une loi, traduis chaque donnée en **angle intérieur** du triangle. ' +
            'Un angle intérieur est un angle du triangle lui-même, à l\'un de ses sommets.',
        },
        {
          kind: 'featureTable',
          caption: 'Traduire une donnée du texte en angle intérieur du triangle',
          headers: ['Situation', 'Donnée du texte', 'Angle intérieur'],
          rows: [
            ['Deux trajets successifs, virage en B', 'caps θ₁ puis θ₂', 'en B : 180° − écart des caps (écart pris entre 0° et 180° : 360° − différence si elle dépasse 180°)'],
            ['Deux routes qui partent du même point', 'caps θ₁ et θ₂', 'écart des caps (360° − différence si l\'on passe par le nord)'],
            ['Sommet vu depuis A (loin) puis B (près)', 'élévations α et β', 'en B : 180° − β ; au sommet : β − α'],
            ['Points A (loin) et B (près) vus d\'en haut', 'dépressions α et β', 'en A : α (alternes-internes) ; en B : 180° − β ; en haut : β − α'],
            ['Base [AB] orientée est-ouest', 'caps θA et θB vers C', 'en A : 90° − θA ; en B : θB − 270°'],
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'vectorPlane',
            xMin: -1.5,
            xMax: 10.5,
            yMin: -1.6,
            yMax: 9.65,
            showAxes: false,
            vectors: [
              { from: { x: 0, y: 0 }, to: { x: 0, y: 3 }, tone: 'ink' },
              { from: { x: 3.857, y: 4.596 }, to: { x: 3.857, y: 7.596 }, tone: 'ink' },
              { from: { x: 3.857, y: 4.596 }, to: { x: 5.528, y: 6.588 }, tone: 'faint', dashed: true },
              { from: { x: 0, y: 0 }, to: { x: 3.857, y: 4.596 }, tone: 'accent' },
              { from: { x: 3.857, y: 4.596 }, to: { x: 8.187, y: 2.096 }, tone: 'accent' },
            ],
            points: [
              { x: 0, y: 0, label: 'A', tone: 'ink', labelPos: 'below' },
              { x: 3.857, y: 4.596, label: 'B', tone: 'ink', labelPos: 'left' },
              { x: 8.187, y: 2.096, label: 'C', tone: 'ink', labelPos: 'right' },
              { x: 0, y: 3, label: 'N', tone: 'ink', labelPos: 'above', node: false },
              { x: 3.857, y: 7.596, label: 'N', tone: 'ink', labelPos: 'above', node: false },
            ],
            angleArcs: [
              { cx: 0, cy: 0, fromDeg: 50, toDeg: 90, radiusPx: 40, label: 'θ₁', tone: 'accent' },
              { cx: 3.857, cy: 4.596, fromDeg: -30, toDeg: 90, radiusPx: 22, label: 'θ₂', tone: 'accent' },
              { cx: 3.857, cy: 4.596, fromDeg: -30, toDeg: 50, radiusPx: 56, label: 'écart', tone: 'attn' },
              { cx: 3.857, cy: 4.596, fromDeg: 230, toDeg: 330, radiusPx: 26, label: '100°', tone: 'good' },
            ],
            caption:
              'Deux trajets successifs : cap θ₁ = 40° de A à B, puis cap θ₂ = 120° de B à C. Les caps se ' +
              'mesurent depuis le nord (N), dans le sens des aiguilles d\'une montre. L\'écart des caps, ' +
              '120° − 40° = 80°, est l\'angle entre le prolongement de [AB] (pointillés) et [BC]. L\'angle ' +
              'intérieur en B (vert) vaut 180° − 80° = 100°.',
          },
        },
        {
          kind: 'piege',
          label: 'Deux positions possibles',
          text:
            'Deux côtés et un angle **non compris**, c\'est le cas ambigu. En contexte, le bateau ou ' +
            'l\'avion repéré peut alors se trouver à **deux endroits**. Calcule les deux angles ' +
            'candidats ($\\hat{B}$ et $180° - \\hat{B}$), puis les deux distances. Choisis ensuite ' +
            'grâce à l\'information en plus donnée par l\'énoncé.',
        },
        {
          kind: 'entrainement',
          title: 'Du texte au triangle',
          generatorId: 'gen77',
          description: [
            'Traduis un énoncé réaliste en un seul triangle. Énoncés : caps de navigation, angles ' +
              'd\'élévation ou de dépression, distance inaccessible, parcelle, radar et ses deux ' +
              'positions possibles. Convertis les angles du texte en angles intérieurs, choisis la loi, ' +
              'calcule et réponds avec l\'unité et l\'arrondi demandés.',
          ],
          chantier: '4e',
          whereLabel: '4e → « 77. Du texte au triangle »',
        },
      ],
    },
    {
      id: 'revision',
      number: 11,
      title: 'Révision — quiz vrai/faux',
      kicker: '350 affirmations en 10 thèmes, tout le chapitre',
      titreCourt: 'Révision : vrai ou faux',
      partie: 'Les triangles quelconques',
      essentiel: [
        'Le quiz vrai/faux reprend tout le chapitre en 10 thèmes, dans l\'ordre des points. Un seul essai par question, et la justification est toujours affichée.',
      ],
      enTroisPhrases: [
        'Ce point reprend tout le chapitre : cercle trigonométrique et triangles.',
        'Tu révises les signes, les valeurs exactes, les angles associés, les équations et les deux lois.',
        'Lis la justification de chaque réponse, même quand tu as juste.',
      ],
      blocks: [
        { kind: 'video', title: 'Cercle trigonométrique et triangles quelconques — synthèse et points à vérifier', youtubeId: 'YjmwkQmAxsc' },
        {
          kind: 'para',
          text:
            'Un quiz vrai/faux qui couvre tout ce chapitre. Il a 10 thèmes, dans l\'ordre des points. ' +
            'Les points [[#cercle..#associes]] ont chacun leur thème. Le point [[#equations]] en a deux : équations de base, ' +
            'puis équations à transformer et rotations. Les points [[#loi-sinus..#aire-triangle]] en partagent deux : lois ' +
            'des sinus et des cosinus, puis aire et cas ambigu. Le point [[#triangulation]] en a deux : triangles liés, ' +
            'puis forces, caps et visées. Choisis-le librement.',
        },
        {
          kind: 'entrainement',
          title: 'Cercle trigonométrique & triangles quelconques — quiz vrai/faux',
          generatorId: 'gen63',
          description: [
            '350 affirmations pré-écrites, réparties en 10 thèmes (35 par thème), qui reprennent ' +
              'tout ce chapitre. Un seul essai par question. La justification est toujours révélée.',
          ],
          chantier: '4e',
          whereLabel: '4e → « 63. Cercle trigonométrique & triangles quelconques — quiz vrai/faux »',
        },
      ],
    },
  ],

  formulaire: {
    groups: [
      {
        title: 'Cercle trigonométrique',
        formulas: [
          { text: '$M(\\theta)=(\\cos\\theta\\,;\\,\\sin\\theta)$', condition: 'cercle de rayon 1' },
          {
            text: '$\\theta$ et $\\theta + k \\cdot 360°$ ($k$ entier) donnent le même point $M$',
            condition: 'réduire un angle dans $[0°\\,;\\,360°[$ : ajouter ou retirer des tours de $360°$',
          },
          {
            text:
              'quadrant I : $\\theta$ — quadrant II : $180°-\\theta$ — quadrant III : ' +
              '$\\theta-180°$ — quadrant IV : $360°-\\theta$',
            condition: 'angle du premier quadrant',
          },
          {
            text: 'I : $(+,+,+)$ — II : $(+,-,-)$ — III : $(-,-,+)$ — IV : $(-,+,-)$',
            condition: 'signes de $(\\sin\\theta,\\cos\\theta,\\tan\\theta)$ par quadrant',
          },
        ],
      },
      {
        title: 'Identité fondamentale & tangente',
        formulas: [
          { text: '$\\cos^2\\theta + \\sin^2\\theta = 1$' },
          { text: '$\\cos\\theta = \\pm\\sqrt{1-\\sin^2\\theta}$', condition: 'signe donné par le quadrant (de même pour $\\sin\\theta$)' },
          { text: '$\\tan\\theta = \\dfrac{\\sin\\theta}{\\cos\\theta}$', condition: '$\\cos\\theta \\neq 0$' },
          { text: '$1 + \\tan^2\\theta = \\dfrac{1}{\\cos^2\\theta}$', condition: 'pour partir de $\\tan\\theta$ ; puis $\\sin\\theta = \\tan\\theta \\cdot \\cos\\theta$' },
        ],
      },
      {
        title: 'Valeurs remarquables',
        formulas: [
          {
            text:
              '$\\sin 0°=0,\\ \\sin 30°=\\tfrac12,\\ \\sin 45°=\\tfrac{\\sqrt2}{2},\\ ' +
              '\\sin 60°=\\tfrac{\\sqrt3}{2},\\ \\sin 90°=1$',
          },
          { text: '$\\cos\\theta$ : mêmes 5 valeurs, dans l\'ordre inverse' },
          {
            text: '$\\tan 30°=\\tfrac{\\sqrt3}{3},\\ \\tan 45°=1,\\ \\tan 60°=\\sqrt3$',
            condition: '$\\tan 90°$ indéfinie',
          },
          {
            text: '$M(0°)=(1\\,;\\,0),\\ M(90°)=(0\\,;\\,1),\\ M(180°)=(-1\\,;\\,0),\\ M(270°)=(0\\,;\\,-1)$',
            condition: 'angles sur les axes ; $\\tan 90°$ et $\\tan 270°$ indéfinies',
          },
        ],
      },
      {
        title: 'Angles associés',
        formulas: [
          {
            text: '$\\sin(90°-\\theta)=\\cos\\theta,\\ \\cos(90°-\\theta)=\\sin\\theta,\\ \\tan(90°-\\theta)=\\dfrac{1}{\\tan\\theta}$',
            condition: 'complémentaire',
          },
          {
            text: '$\\sin(90°+\\theta)=\\cos\\theta,\\ \\cos(90°+\\theta)=-\\sin\\theta,\\ \\tan(90°+\\theta)=-\\dfrac{1}{\\tan\\theta}$',
            condition: '$90°+\\theta = 180°-(90°-\\theta)$',
          },
          {
            text: '$\\sin(180°-\\theta)=\\sin\\theta,\\ \\cos(180°-\\theta)=-\\cos\\theta,\\ \\tan(180°-\\theta)=-\\tan\\theta$',
            condition: 'supplémentaire',
          },
          {
            text: '$\\sin(180°+\\theta)=-\\sin\\theta,\\ \\cos(180°+\\theta)=-\\cos\\theta,\\ \\tan(180°+\\theta)=\\tan\\theta$',
            condition: 'anti-supplémentaire',
          },
          {
            text: '$\\sin(-\\theta)=-\\sin\\theta,\\ \\cos(-\\theta)=\\cos\\theta,\\ \\tan(-\\theta)=-\\tan\\theta$',
            condition: 'opposé ($360°-\\theta$ suit les mêmes règles)',
          },
        ],
      },
      {
        title: 'Équations trigonométriques',
        formulas: [
          {
            text: '$\\sin\\alpha=k$',
            condition:
              '$\\alpha_0$ : angle aigu tel que $\\sin\\alpha_0 = |k|$ — solutions $\\alpha_0$ et ' +
              '$180°-\\alpha_0$ si $k>0$, $180°+\\alpha_0$ et $360°-\\alpha_0$ si $k<0$',
          },
          {
            text: '$\\cos\\alpha=k$',
            condition:
              '$\\alpha_0$ : angle aigu tel que $\\cos\\alpha_0 = |k|$ — solutions $\\alpha_0$ et ' +
              '$360°-\\alpha_0$ si $k>0$, $180°-\\alpha_0$ et $180°+\\alpha_0$ si $k<0$',
          },
          {
            text: '$\\tan\\alpha=k$',
            condition:
              '$\\alpha_0$ : angle aigu tel que $\\tan\\alpha_0 = |k|$ — solutions $\\alpha_0$ et ' +
              '$180°+\\alpha_0$ si $k>0$, $180°-\\alpha_0$ et $360°-\\alpha_0$ si $k<0$ (toujours 2, ' +
              'espacées de 180°)',
          },
          {
            text: '$\\sin\\alpha = k$ ou $\\cos\\alpha = k$ avec $|k|>1$ : aucune solution',
            condition: '$k = \\pm 1$ : une seule solution sur $[0°\\,;\\,360°[$',
          },
          {
            text: '$\\sin^2\\alpha = k \\iff \\sin\\alpha = \\sqrt{k}$ ou $\\sin\\alpha = -\\sqrt{k}$',
            condition: '$k \\geq 0$ (aucune solution si $k<0$) ; de même pour $\\cos^2\\alpha$',
          },
          {
            text: '$A \\cdot B = 0 \\iff A = 0$ ou $B = 0$',
            condition: 'produit nul : une équation de base par facteur (ne jamais diviser par $\\sin\\alpha$)',
          },
        ],
      },
      {
        title: 'Mouvement circulaire',
        formulas: [
          { text: '$P=(r\\cos\\theta\\,;\\,r\\sin\\theta)$', condition: 'origine au centre de rotation, rayon $r$' },
          { text: '$\\text{hauteur} = h + r\\sin\\theta$', condition: 'centre de rotation à la hauteur $h$' },
          {
            text: '$\\theta = \\theta_0 + \\alpha$ (sens trigonométrique), $\\theta = \\theta_0 - \\alpha$ (sens horaire)',
            condition: 'départ en $\\theta_0$ (le bas : $270°$, le haut : $90°$), angle parcouru $\\alpha$',
          },
        ],
      },
      {
        title: 'Triangle quelconque',
        formulas: [
          {
            text: '$\\dfrac{a}{\\sin\\hat A}=\\dfrac{b}{\\sin\\hat B}=\\dfrac{c}{\\sin\\hat C}$',
            condition: 'loi des sinus — AAS ou SSA',
          },
          {
            text: '$a^2=b^2+c^2-2bc\\cos\\hat A$',
            condition: 'loi des cosinus (Al-Kashi) — SAS ou SSS',
          },
          { text: '$b^2=a^2+c^2-2ac\\cos\\hat B$', condition: 'Al-Kashi pour le côté $b$' },
          { text: '$c^2=a^2+b^2-2ab\\cos\\hat C$', condition: 'Al-Kashi pour le côté $c$' },
          {
            text: '$\\cos\\hat A=\\dfrac{b^2+c^2-a^2}{2bc}$',
            condition: 'Al-Kashi résolue en cosinus — pour un angle',
          },
          {
            text: '$\\sin\\hat B=\\dfrac{b\\sin\\hat A}{a}$',
            condition:
              'cas ambigu (SSA) : aucun triangle si ce nombre dépasse 1 ; sinon candidats $\\hat B$ et ' +
              '$180°-\\hat B$, garder ceux tels que $\\hat A+\\hat B<180°$',
          },
        ],
      },
      {
        title: 'Aire',
        formulas: [
          { text: '$\\text{Aire}=\\dfrac12\\,bc\\sin\\hat A=\\dfrac12\\,ac\\sin\\hat B=\\dfrac12\\,ab\\sin\\hat C$' },
          {
            text: '$\\sin\\hat C=\\dfrac{2\\cdot\\text{Aire}}{ab}$',
            condition: 'angle retrouvé à partir de l\'aire : $\\hat C$ et $180°-\\hat C$ conviennent (un seul si $\\sin\\hat C = 1$)',
          },
          {
            text: '$\\text{Aire}=\\sqrt{p(p-a)(p-b)(p-c)}$',
            condition: 'formule de Héron, $p=\\dfrac{a+b+c}{2}$',
          },
        ],
      },
      {
        title: 'Forces, caps et visées',
        formulas: [
          {
            text: '$F_R^2=F_1^2+F_2^2-2F_1F_2\\cos(180°-\\theta)$',
            condition: '$\\theta$ : angle entre $\\vec{F_1}$ et $\\vec{F_2}$, mesuré en leur origine commune',
          },
          {
            text: '$\\hat B = 180° - |\\theta_2-\\theta_1|$',
            condition:
              'deux trajets successifs de caps $\\theta_1$ puis $\\theta_2$ ; si $|\\theta_2-\\theta_1|>180°$, ' +
              'l\'écart vaut $360°-|\\theta_2-\\theta_1|$',
          },
          {
            text: '$\\hat B = 180° - \\beta$ et $\\hat S = \\beta - \\alpha$',
            condition: 'sommet S vu sous les élévations $\\alpha$ depuis A (loin) et $\\beta$ depuis B (près)',
          },
          {
            text: 'angle au sol $=$ angle de dépression',
            condition: 'angles alternes-internes (l\'horizontale de l\'observateur est parallèle au sol)',
          },
        ],
      },
    ],
  },

  recap: {
    items: [
      '**Cercle trigonométrique** — $M(\\theta) = (\\cos\\theta\\,;\\sin\\theta)$, rayon 1. Le quadrant ' +
        'donne le signe de $\\sin$, $\\cos$ et $\\tan$. L\'angle du premier quadrant vaut $\\theta$, ' +
        '$180^\\circ - \\theta$, $\\theta - 180^\\circ$ ou $360^\\circ - \\theta$, selon le quadrant.',
      '**Identité fondamentale** — $\\cos^2\\theta + \\sin^2\\theta = 1$. Toujours avec un $\\pm$ à ' +
        'trancher grâce au quadrant. À partir de $\\tan\\theta$ : $1 + \\tan^2\\theta = ' +
        '\\dfrac{1}{\\cos^2\\theta}$.',
      '**Valeurs remarquables** — $0^\\circ$, $30^\\circ$, $45^\\circ$, $60^\\circ$, $90^\\circ$, à ' +
        'connaître exactement. Tu les étends à tout angle via l\'angle du premier quadrant, puis le ' +
        'signe du quadrant.',
      '**Angles associés** — 4 familles ($90^\\circ - \\theta$, $180^\\circ - \\theta$, $180^\\circ + ' +
        '\\theta$, $-\\theta$), et $90^\\circ + \\theta$ en enchaînant deux familles. Chacune a sa propre ' +
        'règle de signe sur $\\sin$, $\\cos$ et $\\tan$.',
      '**Équations trigonométriques** — en général 2 solutions sur $[0^\\circ\\,;360^\\circ[$. ' +
        'Seulement 1 pour $\\sin$ ou $\\cos$ en $k = \\pm 1$, aucune si $|k| > 1$. Toujours 2 pour ' +
        '$\\tan$.',
      '**Équations à transformer et mouvements circulaires** — isole $\\sin\\alpha$ (ou ' +
        '$\\cos\\alpha$). Pense aux deux racines de $\\sin^2\\alpha = k$, et annule un facteur à la fois ' +
        'dans un produit. Un point qui tourne est à la hauteur $h + r\\sin\\theta$, avec $\\theta = ' +
        '\\theta_0 \\pm \\alpha$ selon le sens.',
      '**Triangle quelconque** — loi des sinus $\\dfrac{a}{\\sin\\hat A}=\\dfrac{b}{\\sin\\hat ' +
        'B}=\\dfrac{c}{\\sin\\hat C}$ pour AAS et SSA (cas ambigu : tester $\\hat B$ et $180^\\circ - \\hat ' +
        'B$). Loi des cosinus $a^2=b^2+c^2-2bc\\cos\\hat A$ pour SAS et SSS.',
      '**Aire** — $\\dfrac12\\,ab\\sin\\hat C$ avec deux côtés et l\'angle compris, Héron avec les trois ' +
        'côtés. Un angle retrouvé à partir de l\'aire a deux valeurs possibles, $\\hat C$ et ' +
        '$180^\\circ - \\hat C$. Un quadrilatère se découpe en deux triangles par une diagonale.',
      '**Triangulation** — résous d\'abord le triangle pont. Transfère un côté ou un angle ' +
        'vers le triangle cible, celui qui contient la grandeur demandée. Résous-le par la loi ' +
        'des sinus, par Al-Kashi, ou par la trigonométrie du triangle rectangle.',
      '**Forces et angles du texte** — la résultante est la diagonale du parallélogramme : dans ' +
        'Al-Kashi, l\'angle vaut $180^\\circ - \\theta$. Un cap se mesure depuis le nord, une élévation ' +
        'depuis l\'horizontale : traduis-les toujours en angles intérieurs du triangle.',
    ],
    checklist: {
      items: [
        'Ai-je bien réduit tout angle donné dans $[0^\\circ\\,;360^\\circ[$ avant de chercher son quadrant ?',
        'Ai-je gardé le $\\pm$ en isolant $\\cos\\theta$ ou $\\sin\\theta$ ? Ai-je choisi le signe ' +
          'grâce au quadrant, jamais par réflexe ?',
        'Après une loi des cosinus, ai-je réutilisé Al-Kashi (pas la loi des sinus) pour l\'angle restant ?',
        'Ma tangente a-t-elle bien exactement 2 solutions sur $[0^\\circ\\,;360^\\circ[$, quelle que ' +
          'soit la valeur de $k$ ?',
        'Ma calculatrice est-elle en mode degrés ? Ai-je cherché moi-même la seconde solution que ' +
          '$\\sin^{-1}$ ou $\\cos^{-1}$ ne donne pas ?',
        'Dans le cas SSA, ai-je testé le second candidat $180^\\circ - \\hat B$ (il faut $\\hat A + ' +
          '\\hat B < 180^\\circ$) ?',
        'Pour une résultante, ai-je mis $180^\\circ - \\theta$ (et pas $\\theta$) dans Al-Kashi ? ' +
          'Ai-je traduit chaque cap ou élévation en angle intérieur du triangle ?',
      ],
    },
    forward:
      'En 5e, le chapitre Trigonométrie reprend ce cercle en radians. Il en fait des fonctions ' +
      '(sinusoïdes) et résout les équations sur $\\mathbb{R}$ tout entier, plus seulement sur ' +
      '$[0^\\circ\\,;360^\\circ[$. La loi des sinus, Al-Kashi et le réflexe « quadrant → signe » ' +
      'restent des outils de base. Ils servent en géométrie comme en physique (forces, vecteurs, ondes).',
  },
  lexique: lexiqueCercleTrigonometriqueTriangles,
}
