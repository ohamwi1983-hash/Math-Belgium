import type { ChapterContent } from '../../types'
import { lexiqueFonctionsExponentielles } from '../../lexiques/6e-6h/fonctions-exponentielles'

const R = String.raw

export const fonctionsExponentielles: ChapterContent = {
  level: '6e (6h)',
  levelSlug: '6e-6h',
  chapterNumber: 2,
  title: 'Fonctions exponentielles',
  slug: 'fonctions-exponentielles',
  lede:
    'Une population qui double, une épidémie qui explose, un capital qui grossit tout seul : ' +
    'partout, on retrouve $a^x$. Sa vitesse de croissance est toujours proportionnelle à sa propre ' +
    'valeur : plus elle est grande, plus elle grandit vite. C\'est ce qui rend $e^x$ à part. Parmi ' +
    'toutes les exponentielles $a^x$, c\'est la seule qui est sa propre dérivée.',

  sections: [
    {
      id: 'lineaire-ou-exponentielle',
      number: 1,
      title: R`Croissance linéaire ou exponentielle ?`,
      kicker: R`ajouter la même quantité, ou multiplier par le même facteur, à pas de temps égaux`,
      titreCourt: R`Linéaire ou exponentielle`,
      partie: R`Définir et représenter`,
      // Redécoupage du 17/12/2026 (synthèses du manuel) : point nouveau, fait de blocs d'anciens points.
      essentiel: [
        R`Croissance **linéaire** : à pas de temps égaux, on **ajoute** toujours la même quantité. Son graphique est une droite.`,
        R`Croissance **exponentielle** : à pas de temps égaux, on **multiplie** toujours par le même facteur. Avec un facteur entre 0 et 1, c'est une décroissance exponentielle.`,
        R`Une surface qui double chaque semaine vaut $S_0 \cdot 2^t$ pour tout $t$ rationnel. En un jour, elle est multipliée par $2^{1/7}$.`,
      ],
      enTroisPhrases: [
        R`Une quantité peut grandir en ajoutant ou en multipliant.`,
        R`Ajouter la même quantité donne une croissance linéaire ; multiplier par le même facteur, une croissance exponentielle.`,
        R`Un facteur entre 0 et 1 donne une décroissance exponentielle, comme pour le carbone 14.`,
      ],
      cartes: [
        { question: R`Une quantité augmente de 3 unités par heure : croissance linéaire ou exponentielle ?`, reponse: R`Linéaire : on ajoute la même quantité à chaque pas de temps.` },
        { question: R`Une surface double chaque semaine. Par quel facteur est-elle multipliée en un jour ?`, reponse: R`$2^{1/7} = \sqrt[7]{2} \approx 1{,}104$.` },
        { question: R`Un médicament perd 20 % par heure : par quel facteur est-il multiplié chaque heure ?`, reponse: R`Par $0{,}8$ : c'est une décroissance exponentielle.` },
      ],
      origineCartes: [null, null, null],
      origineBlocs: ['limites:1', 'limites:2', 'limites:3', 'limites:4', 'limites:5', null, null, null],
      blocks: [
        {
          kind: 'intuition',
          label: 'Une bactérie qui se divise',
          text:
            'Imagine une seule bactérie dans une boîte. Elle se divise en deux toutes les heures : 1, puis ' +
            '2, puis 4, puis 8… Après une journée, il y en a déjà des millions ! Un capital placé à intérêts ' +
            'composés suit la même règle : les intérêts gagnés rapportent à leur tour des intérêts. Une ' +
            'rumeur qui se propage ou une épidémie qui démarre aussi. À chaque pas de temps, on n\'ajoute pas ' +
            'une quantité fixe. On multiplie ce qu\'il y avait déjà par un même nombre, un facteur constant. ' +
            'C\'est l\'idée de toute fonction exponentielle.',
        },
        {
          kind: 'para',
          text:
            'Une quantité peut évoluer de deux façons, à intervalles de temps égaux. Façon **linéaire** : ' +
            'elle augmente toujours de la même valeur. Façon **exponentielle** : elle est multipliée chaque ' +
            'fois par le même nombre, le même **facteur**.',
        },
        {
          kind: 'exempleLibre',
          label: 'Exemple résolu — comparer les deux modèles',
          blocks: [
            {
              kind: 'para',
              text:
                'Un robinet remplit une citerne à débit constant $d$ : il verse chaque minute la même quantité ' +
                'd\'eau. La quantité d\'eau suit $f(t) = d \\cdot t + q_0$. C\'est une fonction du premier degré, ' +
                'donc une croissance **linéaire**.',
            },
            {
              kind: 'para',
              text:
                'Une surface d\'algues double chaque semaine. Note $S_0$ la surface du départ. Après $t$ semaines ' +
                'entières, elle vaut $S_0 \\cdot 2^t$. Dans cette puissance, 2 est la **base** (le nombre qu\'on ' +
                'multiplie) et l\'**exposant** est le petit nombre écrit en haut. Ici, on n\'ajoute pas une ' +
                'quantité fixe chaque semaine : on multiplie par un **facteur** constant (×2). C\'est ça, une ' +
                'croissance **exponentielle**.',
            },
            {
              kind: 'para',
              text:
                'Mais rien n\'oblige à s\'arrêter aux semaines entières ! Chaque jour, la surface est multipliée ' +
                'par un même facteur $k$. Sept jours de suite doivent redonner le facteur d\'une semaine : $k^7 = ' +
                '2$, donc $k = \\sqrt[7]{2} = 2^{1/7}$. Après 3 jours, la surface est multipliée par ' +
                '$\\left(2^{1/7}\\right)^3 = 2^{3/7}$. Après 7 jours, elle est multipliée par ' +
                '$\\left(2^{1/7}\\right)^7 = 2$ : on retrouve bien le facteur d\'une semaine.',
            },
            {
              kind: 'para',
              text:
                'De la même façon, pour une durée de $\\dfrac{n}{p}$ semaines, la surface est multipliée par ' +
                '$2^{n/p}$. Et **avant** le départ, il faut au contraire **diviser** par $2^{n/p}$, donc ' +
                'multiplier par $2^{-n/p}$. Un nombre **rationnel** est un nombre qui s\'écrit comme une fraction ' +
                'de deux entiers. Pour tout $t$ rationnel, positif ou négatif, tu obtiens donc la même écriture ' +
                ': $f(t) = S_0 \\cdot 2^t$.',
            },
            {
              kind: 'para',
              text:
                'Les années précédentes, tu as vu des puissances avec un exposant entier, fractionnaire, positif ' +
                'ou négatif. Toutes ces définitions racontent en fait la même histoire. Il reste un dernier pas ' +
                ': donner un sens à $2^t$ quand $t$ est **irrationnel**. Un nombre irrationnel ne s\'écrit pas ' +
                'comme une fraction. C\'est ce que fait la définition qui suit.',
            },
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'curvePlot',
            curves: [
              { fn: (t) => 1.2 * t + 3, tone: 'faint' },
              { fn: (t) => Math.pow(2, t), tone: 'accent' },
            ],
            xMin: -0.6,
            xMax: 3.5,
            xTicks: [1, 2, 3],
            fixedYRange: { min: -1, max: 10 },
            textLabels: [
              { x: 3.45, y: 2.4, text: 'S₀·2ᵗ : ×2 par semaine', tone: 'accent', anchor: 'end' },
              { x: 0.2, y: 6.1, text: '1,2t+3 : +1,2 par semaine', tone: 'faint', anchor: 'start' },
            ],
            points: [
              { x: 0, y: 1, label: 'S₀', tone: 'accent' },
              { x: 1, y: 2, label: '2S₀', tone: 'accent' },
              { x: 2, y: 4, label: '4S₀', tone: 'accent' },
              { x: 3, y: 8, label: '8S₀', tone: 'accent' },
            ],
            xAxisLabel: 't',
            yAxisLabel: 'S',
            caption:
              'Les deux modèles sur les mêmes axes. En fané, le modèle linéaire : à chaque pas de temps, on ' +
              '**ajoute** toujours la même quantité (+1,2). Son graphique est une droite. En accent, le modèle ' +
              'exponentiel : à chaque pas, on **multiplie** par le même facteur (×2). Les valeurs S₀, 2S₀, ' +
              '4S₀, 8S₀ se suivent. Le modèle linéaire part pourtant plus haut. L\'exponentiel ne le rattrape ' +
              'que vers t ≈ 2,6, puis ne se laisse plus jamais rejoindre.',
          },
        },
        {
          kind: 'historique',
          titre: 'Quand la croissance exponentielle a changé la vision du monde',
          text:
            'En 1798, l\'économiste anglais **Thomas Malthus** publie un livre qui va beaucoup compter pour ' +
            'l\'économie et les sciences. Il affirme que la population humaine croît de façon ' +
            '**exponentielle** : elle double régulièrement. Les ressources en nourriture, elles, ne peuvent ' +
            'croître que de façon **linéaire**. Un champ cultivé en plus ajoute toujours la même quantité de ' +
            'nourriture : il ne la multiplie pas. Sa conclusion est sombre : la population finira toujours ' +
            'par dépasser ce que la terre peut nourrir. C\'est ce que tu viens de voir sur le graphique ' +
            'ci-dessus. Le modèle exponentiel finit toujours par dépasser le modèle linéaire, même s\'il part ' +
            'plus bas. Son livre influencera beaucoup Charles Darwin dans sa théorie de l\'évolution par ' +
            'sélection naturelle.',
          image: {
            src: '/images/historique/malthus.jpg',
            alt: 'Portrait de Thomas Robert Malthus',
            caption: 'Thomas Robert Malthus (1766–1834), portrait du 19e siècle.',
          },
        },
        {
          kind: 'para',
          text: R`La même idée vaut quand une quantité **diminue**. Si elle est multipliée chaque fois par un même facteur compris entre 0 et 1, on parle de **décroissance exponentielle**. Une quantité de médicament qui baisse de 20 % par heure est multipliée par $0{,}8$ chaque heure. Avec un modèle linéaire, elle perdrait au contraire la même quantité chaque heure.`,
        },
        {
          kind: 'exemple',
          badge: 'avancer et reculer de quelques jours',
          formula: R`Une tache de lentilles d'eau couvre $3$ m² d'un étang et double chaque semaine. Quelle surface couvre-t-elle 10 jours plus tard ? Et 2 jours plus tôt ?`,
          steps: [
            { tag: 'le modèle, avec t en semaines', text: R`$S(t) = 3 \cdot 2^t$, et 10 jours font $\dfrac{10}{7}$ semaine` },
            { tag: 'le facteur pour un jour', text: R`$2^{1/7} \approx 1{,}104$ : chaque jour, la surface grandit d'environ $10{,}4\,\%$` },
            { tag: '10 jours plus tard', text: R`$S\left(\dfrac{10}{7}\right) = 3 \cdot 2^{10/7} \approx 8{,}08$` },
            { tag: '2 jours plus tôt : un exposant négatif', text: R`$S\left(-\dfrac{2}{7}\right) = 3 \cdot 2^{-2/7} \approx 2{,}46$` },
          ],
          result: { tag: 'résultat', text: R`environ $8{,}08$ m² 10 jours plus tard, et environ $2{,}46$ m² 2 jours plus tôt` },
        },
        {
          kind: 'application',
          titre: 'Dater un os grâce au carbone 14',
          illustrations: [
            {
              kind: 'curvePlot',
              curves: [{ fn: (t) => 100 * Math.pow(0.5, t / 5730), tone: 'accent', xMin: 0, xMax: 20000 }],
              xMin: -600,
              xMax: 20000,
              xTicks: [5730, 11460, 17190],
              xTickLabels: { 5730: '5 730', 11460: '11 460', 17190: '17 190' },
              yTicks: [25, 50, 100],
              fixedYRange: { min: -6, max: 112 },
              points: [
                { x: 5730, y: 50, label: '50 %', tone: 'accent', labelPos: 'right' },
                { x: 11460, y: 25, label: '25 %', tone: 'accent', labelPos: 'above' },
                { x: 17190, y: 12.5, label: '12,5 %', tone: 'accent', labelPos: 'above' },
              ],
              xAxisLabel: 't (années)',
              yAxisLabel: '% restant',
              caption: R`Le pourcentage de carbone 14 qui reste dans un os. Il en reste la moitié après 5 730 ans, le quart après 11 460 ans, le huitième après 17 190 ans. La courbe se rapproche de 0 sans jamais l'atteindre.`,
            },
          ],
          text: R`Tout être vivant contient un peu de **carbone 14**, un carbone radioactif. Après sa mort, ce carbone 14 n'est plus renouvelé : il se transforme peu à peu en azote. Sa quantité est divisée par 2 tous les 5 730 ans environ, à 40 ans près : c'est sa **demi-vie**. C'est une décroissance exponentielle : $N(t) = N_0 \cdot \left(\dfrac{1}{2}\right)^{t/5730}$, avec $t$ en années. Un os qui a gardé 25 % de son carbone 14 a donc traversé deux demi-vies : il a environ 11 460 ans. Le chimiste américain **Willard Libby** a mis cette méthode au point en 1949. Il avait mesuré une demi-vie de 5 568 ans, une valeur encore utilisée par convention pour donner les âges au carbone 14. Il a reçu le prix Nobel de chimie en 1960.`,
          domaines: ['Archéologie', 'Physique'],
        },
      ],
    },
    {
      id: 'definir-exponentielle',
      number: 2,
      title: R`Définir une fonction exponentielle`,
      kicker: R`a > 0 et a ≠ 1 : donner un sens à aˣ quand x est irrationnel`,
      titreCourt: R`Définir aˣ`,
      partie: R`Définir et représenter`,
      // Redécoupage du 17/12/2026 (synthèses du manuel) : point nouveau, fait de blocs d'anciens points.
      essentiel: [
        R`Pour $a > 0$ et $a \neq 1$, $\exp_a$ est la seule fonction continue sur $\mathbb{R}$ qui vaut $a^x$ pour tout $x$ rationnel. On pose $a^x = \exp_a(x)$ pour tout réel $x$.`,
        R`On pose aussi $1^x = 1$ pour tout réel $x$, et $0^x = 0$ pour tout réel $x > 0$.`,
      ],
      enTroisPhrases: [
        R`On donne un sens à $a^x$ quand l'exposant $x$ est un nombre irrationnel.`,
        R`La fonction exponentielle de base $a$ prolonge les puissances à exposant rationnel, sans lever le crayon.`,
        R`La base doit être positive et différente de 1 : $1^x$ vaut toujours 1.`,
      ],
      cartes: [
        { question: R`Pourquoi demande-t-on $a \neq 1$ pour une fonction exponentielle ?`, reponse: R`$1^x = 1$ pour tout $x$ : la fonction serait constante.` },
        { question: R`Que vaut $0^{\sqrt{2}}$ ?`, reponse: R`$0$ : $0^x = 0$ pour tout réel $x > 0$.` },
        { question: R`$\left(\dfrac{1}{3}\right)^x$ est-elle une fonction exponentielle ?`, reponse: R`Oui, de base $\dfrac{1}{3}$, comprise entre 0 et 1.` },
      ],
      origineCartes: [null, null, null],
      origineBlocs: ['limites:6', null, null, null, 'limites:7'],
      blocks: [
        {
          kind: 'definition',
          label: 'Définition — fonction exponentielle de base a',
          items: [
            'Prends $a \\in \\mathbb{R}_0^+ \\setminus \\{1\\}$. Il existe une seule fonction $f : \\mathbb{R} \\to ' +
            '\\mathbb{R}$, continue, telle que $f(x) = a^x$ pour tout $x$ rationnel. Continue veut dire que ' +
            'sa courbe se trace sans lever le crayon. Ce théorème est admis. Cette fonction, notée $\\exp_a$, ' +
            '**prolonge naturellement** la puissance $a^x$ à tout exposant réel, irrationnel compris : on ' +
            'pose $a^x = \\exp_a(x)$, par définition.',
            'Pour $a = 1$, la fonction est constante : elle vaut toujours 1. Ce n\'est donc pas vraiment une ' +
            'exponentielle. C\'est pour cela qu\'on demande $a \\neq 1$.',
          ],
        },
        {
          kind: 'definition',
          label: 'Puissances irrationnelles de 1 et de 0',
          items: [
            R`Pour tout irrationnel $x$, on pose $1^x = 1$. Ainsi, $1^x = 1$ pour **tout** réel $x$ : la fonction constante 1 n'est pas une fonction exponentielle.`,
            R`Pour tout irrationnel $x > 0$, on pose $0^x = 0$. Ainsi, $0^x = 0$ pour tout réel $x > 0$. Avec un exposant négatif, $0^x$ n'existe pas : on diviserait par 0.`,
          ],
        },
        {
          kind: 'intuition',
          label: 'Pourquoi une base positive ?',
          text: R`Avec une base négative, une même puissance pourrait avoir deux valeurs. Par exemple, $\dfrac{1}{3} = \dfrac{2}{6}$. Or $\sqrt[3]{-8} = -2$, alors que $\sqrt[6]{(-8)^2} = \sqrt[6]{64} = 2$. Laquelle choisir pour $(-8)^{1/3}$ ? Aucune règle ne permet de choisir. C'est pour cela qu'une fonction exponentielle a toujours une base $a > 0$.`,
        },
        {
          kind: 'exemple',
          badge: 'reconnaître une fonction exponentielle',
          formula: R`$5^x$ ; $x^5$ ; $2^{x-3}$ ; $\dfrac{1}{3^x}$ ; $(\cos 1)^x$ ; $\left(\sin\dfrac{\pi}{2}\right)^x$ : lesquelles sont des fonctions exponentielles ? Lesquelles sont un multiple d'une fonction exponentielle ?`,
          steps: [
            { tag: '5ˣ', text: R`La variable est dans l'exposant, et la base 5 est positive et différente de 1 : fonction exponentielle de base 5.` },
            { tag: 'x⁵', text: R`La variable est dans la base : c'est une fonction puissance, pas une fonction exponentielle.` },
            { tag: '2ˣ⁻³', text: R`$2^{x-3} = 2^x \cdot 2^{-3} = \dfrac{1}{8} \cdot 2^x$ : un multiple de la fonction exponentielle $2^x$.` },
            { tag: '1 ⁄ 3ˣ', text: R`$\dfrac{1}{3^x} = \left(\dfrac{1}{3}\right)^x$ : fonction exponentielle de base $\dfrac{1}{3}$.` },
            { tag: '(cos 1)ˣ', text: R`$\cos 1 \approx 0{,}540$ est compris entre 0 et 1 : fonction exponentielle de base $\cos 1$.` },
            { tag: '(sin π⁄2)ˣ', text: R`$\sin\dfrac{\pi}{2} = 1$, donc la fonction vaut toujours $1^x = 1$ : elle est constante, ce n'est pas une fonction exponentielle.` },
          ],
          result: { tag: 'bilan', text: R`fonctions exponentielles : $5^x$, $\dfrac{1}{3^x}$ et $(\cos 1)^x$ ; multiple d'une fonction exponentielle : $2^{x-3}$` },
        },
        {
          kind: 'application',
          titre: 'Pourquoi chaque note de musique est une puissance de 2',
          image: {
            src: '/images/application/piano-keys.jpg',
            alt: 'Clavier de piano vu de dessus',
            caption:
              'Les touches du piano sont accordées sur la gamme tempérée, construite avec des puissances de 2. ' +
              'Photo : Scott Detwiler, CC BY-SA 3.0, via Wikimedia Commons.',
          },
          illustrations: [
            {
              kind: 'curvePlot',
              curves: [{ fn: (n) => 440 * Math.pow(2, n / 12), tone: 'accent' }],
              xMin: 0,
              xMax: 12,
              xTicks: [0, 6, 12],
              fixedYRange: { min: 0, max: 920 },
              points: [
                { x: 0, y: 440, label: '440 Hz (la)', tone: 'accent', labelPos: 'above' },
                { x: 12, y: 880, label: '880 Hz (la, octave+)', tone: 'accent', labelPos: 'left' },
              ],
              xAxisLabel: 'n (demi-tons)',
              yAxisLabel: 'fréquence (Hz)',
              caption:
                '$f(n) = 440 \\cdot 2^{n/12}$ : 12 demi-tons égaux multiplient bien la fréquence ' +
                'par 2 au total (doublement = une octave).',
            },
            {
              kind: 'curvePlot',
              curves: [
                { fn: (n) => 440 * Math.pow(2, n / 12), tone: 'accent' },
                { fn: (n) => 440 + ((880 - 440) * n) / 12, tone: 'faint' },
              ],
              xMin: 0,
              xMax: 12,
              xTicks: [0, 6, 12],
              fixedYRange: { min: 0, max: 920 },
              textLabels: [
                { x: 3.2, y: 560, text: 'linéaire (faux)', tone: 'faint', anchor: 'start' },
                { x: 1, y: 820, text: 'vraie gamme', tone: 'accent', anchor: 'start' },
              ],
              xAxisLabel: 'n (demi-tons)',
              yAxisLabel: 'fréquence (Hz)',
              caption:
                'Si les fréquences augmentaient par **pas égaux** (droite grise), les demi-tons ne sonneraient ' +
                'pas à égale distance pour l\'oreille. C\'est le **rapport** constant entre deux notes voisines ' +
                '($\\times 2^{1/12}$) qui donne une gamme régulière, pas leur différence. D\'où la vraie courbe ' +
                'exponentielle, en orange.',
            },
          ],
          text:
            'Le piano moderne (et presque tous les instruments occidentaux) utilise la **gamme tempérée**. ' +
            'L\'octave y est coupée en 12 demi-tons **égaux** : chaque demi-ton multiplie la fréquence par le ' +
            'même facteur. Or 12 demi-tons doivent doubler exactement la fréquence (une octave plus haut). ' +
            'Ce facteur vaut donc $2^{1/12} = \\sqrt[12]{2} \\approx 1{,}0595$. C\'est un nombre irrationnel, ' +
            'mais l\'exposant est **rationnel** : c\'est une racine douzième de 2, déjà définie avant les ' +
            'exposants réels. Un nombre comme $2^{\\sqrt{2}}$, lui, n\'a de sens que grâce à la définition ' +
            'ci-dessus. Prends une fréquence de départ $f_0$ (souvent le la à 440 Hz). La note placée $n$ ' +
            'demi-tons plus haut a pour fréquence $f(n) = f_0 \\cdot 2^{n/12}$. C\'est une vraie fonction ' +
            'exponentielle : son exposant $n$ parcourt les touches du clavier.',
          domaines: ['Musique', 'Acoustique'],
        },
      ],
    },
    {
      id: 'courbe-exponentielle',
      number: 3,
      title: R`Le graphique d'une fonction exponentielle`,
      kicker: R`domaine ℝ, image ]0 ; +∞[, point (0 ; 1), asymptote y = 0 — croissante si a > 1`,
      titreCourt: R`Graphique de aˣ`,
      partie: R`Définir et représenter`,
      // Redécoupage du 17/12/2026 (synthèses du manuel) : point nouveau, fait de blocs d'anciens points.
      essentiel: [
        R`$\text{dom}\,\exp_a = \mathbb{R}$ et $\text{im}\,\exp_a = \mathbb{R}_0^+$. Toutes les courbes passent par $(0\,;1)$ et par $(1\,;a)$.`,
        'En l\'infini, tout dépend de la base. Si $a > 1$, $a^x$ tend vers 0 en −∞ et vers +∞ en +∞ ; si ' +
        '$0 < a < 1$, c\'est l\'inverse. La droite $y = 0$ est asymptote horizontale.',
        R`$\exp_a$ est croissante si $a > 1$, et décroissante si $0 < a < 1$.`,
      ],
      enTroisPhrases: [
        'On cherche ce que devient $a^x$ quand $x$ devient très grand ou très petit.',
        'Si $a > 1$, $a^x$ tend vers 0 en $-\\infty$ et vers $+\\infty$ en $+\\infty$.',
        'Si $0 < a < 1$, c\'est l\'inverse ; la droite $y = 0$ est asymptote horizontale.',
      ],
      cartes: [
        { question: '$\\lim\\limits_{x \\to -\\infty} 0{,}5^x$ ?', reponse: '$+\\infty$ : la base est comprise entre 0 et 1.' },
        { question: R`Quel point est commun à toutes les courbes $y = a^x$ ?`, reponse: R`Le point $(0\,;1)$, car $a^0 = 1$.` },
        { question: R`Quelle est l'image de la fonction $\exp_a$ ?`, reponse: R`$\mathbb{R}_0^+ = \left]0\,;+\infty\right[$ : $a^x$ est toujours strictement positif.` },
      ],
      origineCartes: ['limites:2', null, null],
      origineBlocs: [null, 'limites:12', 'limites:13', 'limites:14', 'limites:15', 'limites:16', null, null, null, 'limites:17', null, null, 'limites:18', 'limites:19'],
      blocks: [
        {
          kind: 'para',
          text: R`Toutes les fonctions exponentielles ont un graphique de la même forme. Ce point décrit ce graphique : son domaine, son image, ses limites et son sens de variation.`,
        },
        {
          kind: 'para',
          text:
            'Que devient $a^x$ ($a>0$, $a \\neq 1$) quand l\'exposant devient très grand ou très petit ? C\'est ' +
            'ce qu\'on appelle sa **limite** en l\'infini. Elle ne dépend que d\'une seule chose : où se trouve ' +
            '$a$ par rapport à 1.',
        },
        {
          kind: 'intuition',
          label: 'Pourquoi la courbe ne touche jamais l’axe des x',
          text:
            'Pense à une substance radioactive : la moitié disparaît à chaque durée fixe, appelée ' +
            '**demi-vie**. Après une demi-vie, il en reste la moitié ; après deux, un quart ; après trois, ' +
            'un huitième… La quantité restante est toujours divisée par deux : elle ne peut jamais tomber à ' +
            'zéro. Elle s\'en approche sans fin, sans jamais l\'atteindre. Une exponentielle $a^x$ avec ' +
            '$0<a<1$ fait pareil quand $x$ grandit. Elle **tend vers** 0 : elle se rapproche de 0 sans ' +
            'jamais le toucher. La droite $y=0$ est une **asymptote horizontale** : une droite horizontale ' +
            'dont la courbe se rapproche sans fin.',
        },
        {
          kind: 'featureTable',
          headers: ['Base', 'limite en −∞', 'limite en +∞'],
          rows: [
            ['a > 1', '0', '+∞'],
            ['0 < a < 1', '+∞', '0'],
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'curvePlot',
            curves: [{ fn: (x) => Math.pow(2, x), tone: 'accent' }],
            xMin: -3,
            xMax: 3,
            xTicks: [-2, -1, 1, 2],
            fixedYRange: { min: -0.5, max: 9 },
            horizontalAsymptotes: [{ y: 0, label: 'asymptote y=0' }],
            points: [
              { x: 0, y: 1, label: '(0;1)', tone: 'accent' },
              { x: 1, y: 2, label: '(1;2)', tone: 'accent' },
            ],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption: 'a > 1 (ici a=2) : croissante, tend vers 0 en −∞ et vers +∞ en +∞',
          },
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'curvePlot',
            curves: [{ fn: (x) => Math.pow(0.5, x), tone: 'accent' }],
            xMin: -3,
            xMax: 3,
            xTicks: [-2, -1, 1, 2],
            fixedYRange: { min: -0.5, max: 9 },
            horizontalAsymptotes: [{ y: 0, label: 'asymptote y=0' }],
            points: [
              { x: 0, y: 1, label: '(0;1)', tone: 'accent' },
              { x: 1, y: 0.5, label: '(1;0,5)', tone: 'accent' },
            ],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption: '0 < a < 1 (ici a=0,5) : décroissante, comportement inversé',
          },
        },
        {
          kind: 'definition',
          label: 'Caractéristiques graphiques de expₐ (a > 0, a ≠ 1)',
          items: [
            R`$\text{dom}\,\exp_a = \mathbb{R}$ : on peut calculer $a^x$ pour tout réel $x$.`,
            R`$\text{im}\,\exp_a = \mathbb{R}_0^+ = \left]0\,;+\infty\right[$ : $a^x$ prend toutes les valeurs strictement positives, et seulement elles (démonstration au point [[#puissances-reelles]]).`,
            R`Toutes les courbes passent par le point $(0\,;1)$, car $a^0 = 1$. Elles passent aussi par $(1\,;a)$, car $a^1 = a$ : ce point permet de lire la base.`,
            R`La droite $y = 0$, l'axe des abscisses, est une asymptote horizontale. C'est la seule asymptote de la courbe.`,
            R`Si $a > 1$, $\exp_a$ est strictement croissante. Si $0 < a < 1$, elle est strictement décroissante. Ici, on le lit sur les graphiques ; le point [[#deriver-exponentielle]] le démontre.`,
          ],
        },
        {
          kind: 'signTable',
          caption: 'Tableau de variations de aˣ quand a > 1 : la fonction est croissante',
          rows: [
            {
              label: 'x',
              cells: [
                { text: '−∞', tone: 'zero' },
                { text: '', tone: 'plain' },
                { text: '0', tone: 'zero' },
                { text: '', tone: 'plain' },
                { text: '1', tone: 'zero' },
                { text: '', tone: 'plain' },
                { text: '+∞', tone: 'zero' },
              ],
            },
            {
              label: 'aˣ',
              cells: [
                { text: '0', tone: 'plain' },
                { text: '↗', tone: 'plain' },
                { text: '1', tone: 'zero' },
                { text: '↗', tone: 'plain' },
                { text: 'a', tone: 'zero' },
                { text: '↗', tone: 'plain' },
                { text: '+∞', tone: 'plain' },
              ],
            },
          ],
        },
        {
          kind: 'signTable',
          caption: 'Tableau de variations de aˣ quand 0 < a < 1 : la fonction est décroissante',
          rows: [
            {
              label: 'x',
              cells: [
                { text: '−∞', tone: 'zero' },
                { text: '', tone: 'plain' },
                { text: '0', tone: 'zero' },
                { text: '', tone: 'plain' },
                { text: '1', tone: 'zero' },
                { text: '', tone: 'plain' },
                { text: '+∞', tone: 'zero' },
              ],
            },
            {
              label: 'aˣ',
              cells: [
                { text: '+∞', tone: 'plain' },
                { text: '↘', tone: 'plain' },
                { text: '1', tone: 'zero' },
                { text: '↘', tone: 'plain' },
                { text: 'a', tone: 'zero' },
                { text: '↘', tone: 'plain' },
                { text: '0', tone: 'plain' },
              ],
            },
          ],
        },
        {
          kind: 'atelier',
          tag: 'exponentielle-widget',
          label: 'Manipule toi-même — fais varier la base a',
          caption:
            'Le graphe se met à jour en direct. Repère le point (0;1), toujours présent. Repère aussi le ' +
            'point (1;a), qui bouge avec le curseur : ses pointillés donnent sa valeur sur les deux axes. ' +
            'Observe le passage de croissante à décroissante autour de a=1.',
        },
        {
          kind: 'exemple',
          badge: 'lire la base sur la courbe',
          formula: R`La courbe d'une fonction $f(x) = a^x$ passe par le point $\left(2\,;\dfrac{9}{4}\right)$. Trouve la base $a$. La fonction est-elle croissante ?`,
          steps: [
            { tag: 'le point donne une équation', text: R`$f(2) = a^2 = \dfrac{9}{4}$` },
            { tag: 'la base est positive', text: R`$a > 0$, donc $a = \sqrt{\dfrac{9}{4}} = \dfrac{3}{2}$` },
            { tag: 'contrôle avec le point (1 ; a)', text: R`$f(1) = \dfrac{3}{2} = 1{,}5$ : la courbe passe aussi par $(1\,;1{,}5)$` },
          ],
          result: { tag: 'résultat', text: R`$f(x) = \left(\dfrac{3}{2}\right)^x$ ; $a = 1{,}5 > 1$, donc $f$ est croissante` },
        },
        {
          kind: 'exemple',
          badge: 'déplacer la courbe de 2ˣ',
          formula: R`Pars de la courbe de $y = 2^x$. Décris la courbe de $f(x) = 2^x + 3$, puis celle de $g(x) = 2^{x-1}$.`,
          steps: [
            { tag: '+ 3 à la fin : la courbe monte de 3', text: R`Chaque point de la courbe de $2^x$ monte de 3. L'asymptote $y = 0$ devient $y = 3$, et le point $(0\,;1)$ devient $(0\,;4)$.` },
            { tag: '− 1 dans l\'exposant : la courbe glisse vers la droite', text: R`$g(1) = 2^0 = 1$ : la courbe de $2^x$ glisse de 1 vers la droite. Le point $(0\,;1)$ devient $(1\,;1)$, et l'asymptote reste $y = 0$.` },
            { tag: 'une autre écriture de g', text: R`$g(x) = 2^x \cdot 2^{-1} = \dfrac{1}{2} \cdot 2^x$ : $g(0) = \dfrac{1}{2}$` },
          ],
          result: { tag: 'résultat', text: R`$f$ : asymptote $y = 3$, passe par $(0\,;4)$ ; $g$ : asymptote $y = 0$, passe par $(1\,;1)$ et $\left(0\,;\dfrac{1}{2}\right)$` },
        },
        {
          kind: 'entrainement',
          title: 'Lire une courbe exponentielle',
          generatorId: '6gen148',
          description: [
            'Sur le graphique de f(x) = k·aˣ + c, retrouve l\'asymptote, puis k (grâce à f(0)). Trouve la ' +
            'base a grâce au rapport des écarts à l\'asymptote, puis l\'expression de f.',
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 148. Lire une courbe exponentielle »',
        },
        {
          kind: 'astuce',
          label: '💡 Le cas de e',
          text:
            '$e \\approx 2{,}718 > 1$ (ce nombre est défini au point [[#deriver-exponentielle]]). La fonction $e^x$ suit donc toujours le premier cas du tableau ' +
            'ci-dessus. Elle est croissante, tend vers 0 en −∞ et vers +∞ en +∞.',
        },
      ],
    },
    {
      id: 'puissances-reelles',
      number: 4,
      title: R`Calculer avec des exposants réels`,
      kicker: R`les quatre règles des puissances valent pour tout exposant réel`,
      titreCourt: R`Puissances réelles`,
      partie: R`Définir et représenter`,
      // Redécoupage du 17/12/2026 (synthèses du manuel) : point nouveau, fait de blocs d'anciens points.
      essentiel: [
        'Pour $a > 0$ et $a \\neq 1$, $a^x$ est définie sur $\\mathbb{R}$ et toujours strictement ' +
        'positive. Les règles des puissances valent pour tout exposant réel.',
        R`$a^r \cdot a^s = a^{r+s}$, $\dfrac{a^r}{a^s} = a^{r-s}$, $(a \cdot b)^r = a^r \cdot b^r$ et $(a^r)^s = a^{r \cdot s}$, pour $a, b > 0$.`,
      ],
      enTroisPhrases: [
        R`On calcule avec des puissances dont l'exposant est un réel, même irrationnel.`,
        R`Les quatre règles des puissances restent vraies, avec des bases strictement positives.`,
        R`Une exponentielle est toujours strictement positive : $a^x = -3$ n'a aucune solution.`,
      ],
      cartes: [
        { question: 'Pourquoi $a^x = -3$ n\'a-t-elle aucune solution ?', reponse: 'Une exponentielle est toujours strictement positive.' },
        { question: R`Calcule $2^{\sqrt{3}} \cdot 2^{1-\sqrt{3}}$.`, reponse: R`$2^{\sqrt{3}+1-\sqrt{3}} = 2^1 = 2$, par la règle (1).` },
        { question: R`Écris $\dfrac{1}{a^x}$ comme une seule puissance.`, reponse: R`$a^{-x}$, car $a^x \cdot a^{-x} = a^0 = 1$.` },
      ],
      origineCartes: ['limites:3', null, null],
      origineBlocs: ['limites:8', 'limites:9', 'limites:10', null, 'limites:11'],
      blocks: [
        {
          kind: 'methode',
          label: 'Propriétés des puissances à exposants réels',
          items: [
            'Pour $a, b \\in \\mathbb{R}_0^+$ et $r, s \\in \\mathbb{R}$, ce sont les mêmes règles qu\'avec des ' +
            'exposants entiers ou rationnels. Rien de nouveau à apprendre :',
            "**(1)** $a^r \\cdot a^s = a^{r+s} \\qquad$ **(2)** $\\dfrac{a^r}{a^s} = a^{r-s}$",
            "**(3)** $(a \\cdot b)^r = a^r \\cdot b^r \\qquad$ **(4)** $(a^r)^s = a^{r \\cdot s}$",
            'Ces quatre règles **prolongent** aux exposants réels des règles que tu connais déjà pour les ' +
            'exposants rationnels. On les admet ici sans démonstration : une preuve complète demande des ' +
            'outils d\'analyse plus avancés. Tu les retrouveras citées par leur numéro, (1) à (4), dans ' +
            'toutes les démonstrations du chapitre.',
            'Attention à la condition sur les bases ! Si $a$ ou $b$ n\'est pas strictement positif, ces ' +
            'égalités ne sont plus vraies pour tous $r$ et $s$. Strictement positif veut dire plus grand que ' +
            '0, et jamais égal à 0. Les égalités restent parfois vraies, mais seulement pour certaines ' +
            'valeurs. Et la règle (2) ne marche **jamais** si $a = 0$ : diviser par $0^s = 0$ n\'a aucun sens.',
          ],
        },
        {
          kind: 'intuition',
          label: 'Pourquoi a⁰ vaut-il 1 ?',
          text:
            'Tu connais déjà cette règle, mais d\'où vient-elle vraiment ? Prends n\'importe quel nombre $a ' +
            '\\neq 0$ et regarde $\\dfrac{a^n}{a^n}$ : ce rapport vaut bien sûr 1, quel que soit $n$. Or la ' +
            'règle (2) donne aussi $\\dfrac{a^n}{a^n} = a^{n-n} = a^0$. Les deux écritures désignent le même ' +
            'nombre : $a^0$ vaut donc 1. La raison est simple : une quantité divisée par elle-même vaut ' +
            'toujours 1. Ce n\'est pas une convention tombée du ciel, juste une conséquence des règles des ' +
            'puissances.',
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — une exponentielle est toujours strictement positive',
          blocks: [
            {
              kind: 'para',
              text:
                'Prends $a \\in \\mathbb{R}_0^+$ et $x \\in \\mathbb{R}$. On montre que $a^x > 0$ en deux temps : ' +
                '$a^x$ n\'est jamais négatif, puis $a^x$ n\'est jamais nul.',
            },
            {
              kind: 'para',
              text:
                "**1) Jamais négatif.** On écrit $x = \\dfrac{x}{2} + \\dfrac{x}{2}$ et on " +
                'applique la règle **(1)** :',
            },
            { kind: 'para', text: '$a^x = a^{\\frac{x}{2}} \\cdot a^{\\frac{x}{2}} = \\left(a^{\\frac{x}{2}}\\right)^2 \\ge 0$' },
            {
              kind: 'para',
              text: 'car un carré n\'est jamais négatif.',
            },
            {
              kind: 'para',
              text:
                "**2) Jamais nul.** Toujours par la règle **(1)**, puis $a^0 = 1$ :",
            },
            { kind: 'para', text: '$a^x \\cdot a^{-x} = a^{x + (-x)} = a^0 = 1$' },
            {
              kind: 'para',
              text:
                'Si $a^x$ valait 0, le côté gauche de l\'égalité vaudrait 0, et non 1. Donc $a^x \\neq 0$.',
            },
            {
              kind: 'para',
              text:
                'Un nombre positif ou nul qui n\'est pas nul est strictement positif. Donc $a^x > 0$ pour tout ' +
                'réel $x$. $\\qquad \\blacksquare$',
            },
            {
              kind: 'para',
              text:
                'Deux conséquences servent dans tout le chapitre. La courbe de $a^x$ reste entièrement au-dessus ' +
                'de l\'axe des abscisses (l\'axe horizontal). Une équation comme $a^x = 0$ ou $a^x = -3$ n\'a ' +
                'aucune solution. La deuxième égalité donne aussi $a^{-x} = \\dfrac{1}{a^x}$.',
            },
          ],
        },
        {
          kind: 'exemple',
          badge: 'une seule puissance, sans calculatrice',
          formula: R`Écris chaque nombre comme une seule puissance, puis calcule-le : $A = 3^{\sqrt{2}+1} \cdot 3^{1-\sqrt{2}}$ ; $B = \dfrac{5^{2+\pi}}{5^{\pi}}$ ; $C = \left(7^{\sqrt{3}}\right)^{\sqrt{3}}$ ; $D = 2^{\sqrt{5}} \cdot 0{,}5^{\sqrt{5}}$.`,
          steps: [
            { tag: 'règle (1) : on additionne les exposants', text: R`$A = 3^{\sqrt{2}+1+1-\sqrt{2}} = 3^2 = 9$` },
            { tag: 'règle (2) : on soustrait les exposants', text: R`$B = 5^{2+\pi-\pi} = 5^2 = 25$` },
            { tag: 'règle (4) : on multiplie les exposants', text: R`$C = 7^{\sqrt{3} \cdot \sqrt{3}} = 7^3 = 343$` },
            { tag: 'règle (3) : même exposant, on multiplie les bases', text: R`$D = (2 \cdot 0{,}5)^{\sqrt{5}} = 1^{\sqrt{5}} = 1$` },
          ],
          result: { tag: 'résultat', text: R`$A = 9$ ; $B = 25$ ; $C = 343$ ; $D = 1$` },
        },
        {
          kind: 'entrainement',
          title: 'Puissances à exposant réel sans calculatrice',
          generatorId: '6gen146',
          description: [
            'Applique les règles (1) à (4) à des exposants irrationnels. Par exemple : 2 exposant √3 · 2 ' +
            'exposant (1 − √3), (5 exposant √2) exposant √2, 4 exposant √2 · 2 exposant (3 − 2√2)… Écris-les ' +
            'comme une seule puissance, puis donne leur valeur exacte. Compare 3 exposant √2 et 3 exposant ' +
            '1,4 sans calculatrice. Attention aux bases entre 0 et 1. Réécris aussi (1⁄2)⁻ˣ, 0,5ˣ · 8ˣ ou ' +
            '9ˣ⁄3ˣ⁺¹ comme une puissance de 2 ou de 3.',
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 146. Puissances à exposant réel sans calculatrice »',
        },
      ],
    },
    {
      id: 'reconnaitre-exponentielle',
      number: 5,
      title: R`Reconnaître un accroissement de type exponentiel`,
      kicker: R`à pas constant, des rapports constants : f(t) = b·aᵗ`,
      titreCourt: R`Reconnaître le modèle`,
      partie: R`Définir et représenter`,
      // Redécoupage du 17/12/2026 (synthèses du manuel) : point nouveau, fait de blocs d'anciens points.
      essentiel: [
        'Modèle $Q(t) = Q_0 \\cdot r^t$ : $r > 1$ pour une croissance, $0 < r < 1$ pour une décroissance.',
        'Dans un tableau à pas constant, des **rapports** constants entre valeurs qui se suivent ' +
        'signalent un modèle exponentiel. Des différences constantes signalent un modèle linéaire.',
        R`Pour $f(x) = k \cdot a^x$, $\dfrac{f(s)}{f(r)} = a^{s-r}$ : le rapport ne dépend que de l'écart $s - r$.`,
      ],
      enTroisPhrases: [
        'Une exponentielle décrit une grandeur multipliée par le même nombre à chaque unité de temps.',
        'Dans $Q(t) = Q_0 \\cdot r^t$, $r > 1$ donne une croissance et $0 < r < 1$ une décroissance.',
        'Dans un tableau à pas constant, des rapports constants signalent un modèle exponentiel.',
      ],
      cartes: [
        { question: 'Mesures 100 ; 150 ; 225 ; 337,5 à pas constant : quel modèle ?', reponse: 'Rapports constants égaux à 1,5 : $Q(t) = 100 \\cdot 1{,}5^t$.' },
        { question: '1000 individus, +5 % par an : combien après 10 ans ?', reponse: '$1000 \\cdot 1{,}05^{10} \\approx 1629$ individus.' },
        { question: R`Des mesures prises tous les 2 ans ont un rapport constant de $1{,}21$. Quel est le facteur pour un an ?`, reponse: R`$\sqrt{1{,}21} = 1{,}1$ : environ $+10\,\%$ par an.` },
      ],
      origineCartes: ['problemes:0', 'problemes:1', null],
      origineBlocs: ['problemes:1', 'problemes:2', 'problemes:3', 'problemes:4', 'problemes:5', 'problemes:6', 'problemes:7', 'problemes:8', null, 'problemes:9', 'problemes:10', 'problemes:11'],
      blocks: [
        {
          kind: 'para',
          text:
            'Croissance d\'une population, désintégration radioactive, propagation d\'une épidémie, intérêts ' +
            'composés : tous ces phénomènes ont le **même** modèle mathématique. Seul le contexte change.',
        },
        {
          kind: 'definition',
          label: 'Modèle de croissance/décroissance',
          items: [
            '$Q(t) = Q_0 \\cdot r^t$',
            '$Q_0$ est la quantité au départ (en $t=0$) ; $r>1$ pour une croissance, $0<r<1$ pour une ' +
            'décroissance.',
          ],
        },
        {
          kind: 'application',
          titre: 'Pourquoi les ordinateurs doublent de puissance tous les deux ans',
          image: {
            src: '/images/application/microprocessor.jpg',
            alt: "Gros plan sur la puce d'un microprocesseur",
            caption:
              "Le nombre de transistors gravés sur une puce a suivi la loi de Moore pendant " +
              'des décennies. Photo : Krzysztof Gojowy, CC BY 4.0, via Wikimedia Commons.',
          },
          illustrations: [
            {
              kind: 'curvePlot',
              curves: [{ fn: (t) => Math.pow(2, t / 2), tone: 'accent' }],
              xMin: 0,
              xMax: 20,
              xTicks: [0, 10, 20],
              fixedYRange: { min: 0, max: 1100 },
              points: [
                { x: 0, y: 1, label: 'N₀', tone: 'accent', labelPos: 'right' },
                { x: 20, y: 1024, label: '×1024 en 20 ans', tone: 'accent', labelPos: 'left' },
              ],
              xAxisLabel: 't (années)',
              yAxisLabel: 'N(t) / N₀',
              caption:
                '$N(t) = N_0 \\cdot 2^{t/2}$ sur une échelle normale : presque plat pendant 10 ans, puis une ' +
                'explosion. C\'est l\'allure typique d\'une exponentielle : si on regarde seulement le début, on ne ' +
                'la voit **jamais** venir à temps.',
            },
            {
              kind: 'curvePlot',
              curves: [{ fn: (t) => t / 2, tone: 'good' }],
              xMin: 0,
              xMax: 20,
              xTicks: [0, 10, 20],
              fixedYRange: { min: 0, max: 10 },
              xAxisLabel: 't (années)',
              yAxisLabel: 'nombre de doublements',
              caption:
                'La **même** croissance, mais en comptant les doublements plutôt que $N(t)$ lui-même : on ' +
                'obtient une droite. C\'est pour cela que les graphiques de la loi de Moore sont presque toujours ' +
                'tracés en échelle logarithmique. Une exponentielle y devient une droite, beaucoup plus facile à ' +
                'lire.',
            },
          ],
          text:
            'En 1965, l\'ingénieur américain **Gordon Moore** (cofondateur d\'Intel) fait une observation. Le ' +
            'nombre de transistors qu\'on peut placer sur une puce électronique **double** environ tous les ' +
            'deux ans. Et le coût reste à peu près le même. Cette prédiction est connue sous le nom de **loi ' +
            'de Moore**. C\'est un modèle exponentiel pur, $N(t) = N_0 \\cdot 2^{t/2}$ ($t$ en années). Il ' +
            's\'est vérifié avec une précision étonnante pendant plus de 50 ans. Un processeur de smartphone ' +
            'actuel contient des milliards de transistors. Les premiers microprocesseurs des années 1970 en ' +
            'comptaient à peine quelques milliers. Cette croissance exponentielle explique pourquoi ' +
            'l\'informatique a progressé aussi vite. Mais une exponentielle, elle, ne ralentit jamais : c\'est ' +
            'le phénomène réel qui finit par s\'écarter du modèle. La loi de Moore touche aujourd\'hui ses ' +
            'limites physiques : des transistors de quelques atomes.',
          domaines: ['Informatique', 'Technologie'],
        },
        { kind: 'subheading', text: 'Reconnaître un accroissement de type exponentiel' },
        {
          kind: 'exempleLibre',
          label: "Démonstration — le rapport ne dépend que de l'écart",
          blocks: [
            {
              kind: 'para',
              text:
                'Prends $a \\in \\mathbb{R}_0^+ \\setminus \\{1\\}$ et $r, s \\in \\mathbb{R}$ deux instants. Calcule ' +
                'le rapport des images de $r$ et $s$ par $\\exp_a$, en une seule ligne :',
            },
            {
              kind: 'para',
              text:
                "$\\dfrac{\\exp_a(s)}{\\exp_a(r)} = \\dfrac{a^{s}}{a^{r}} = a^{s-r}$",
            },
            {
              kind: 'para',
              text:
                'La première égalité n\'est que la définition de $\\exp_a$. La seconde est la règle des puissances ' +
                '**(2)**, $\\dfrac{a^{r}}{a^{s}} = a^{r-s}$, vue au point [[#puissances-reelles]]. Le résultat ne dépend plus de $r$ et ' +
                '$s$ que par leur **différence** $s-r$. Le rapport est donc constant dès que l\'écart entre les ' +
                'deux instants l\'est.',
            },
            {
              kind: 'para',
              text:
                '**Le résultat reste vrai avec un facteur constant.** Prends maintenant $f : \\mathbb{R} \\to ' +
                '\\mathbb{R} : x \\mapsto k \\cdot a^{x}$, avec $k \\ne 0$ réel. Le même calcul donne, pour tous $r, s$ :',
            },
            {
              kind: 'para',
              text:
                "$\\dfrac{f(s)}{f(r)} = \\dfrac{k \\cdot a^{s}}{k \\cdot a^{r}} = " +
                "\\dfrac{a^{s}}{a^{r}} = a^{s-r}$",
            },
            {
              kind: 'para',
              text:
                'Le facteur $k$ apparaît en haut **et** en bas de la fraction : il se **simplifie** ! Le rapport ' +
                'obtenu est exactement le même que pour $\\exp_a$ toute seule. Autrement dit, la valeur de départ ' +
                'd\'une grandeur ne change rien à son taux de croissance. Deux populations de tailles très ' +
                'différentes peuvent très bien croître au même rythme. $\\qquad \\blacksquare$',
            },
            {
              kind: 'para',
              text:
                '**Dans l\'autre sens, c\'est vrai aussi**, et on l\'admet ici. Prends une fonction **continue** et ' +
                '**jamais nulle** sur $\\mathbb{R}$, dont le rapport $f(s)/f(r)$ ne dépend que de la différence ' +
                '$s-r$. C\'est forcément une fonction exponentielle ou un multiple d\'une fonction exponentielle. ' +
                'Ou bien une fonction constante, si ce rapport vaut toujours 1. C\'est ce résultat qui te permet ' +
                'de **conclure** à un modèle exponentiel à partir d\'un simple tableau de mesures.',
            },
          ],
        },
        {
          kind: 'astuce',
          label: '💡 En pratique, dans un tableau de données',
          text:
            'Dans un tableau de mesures, choisis des valeurs prises à **intervalles de temps égaux**. La ' +
            'variable augmente alors à pas constant. Puis calcule le rapport de deux valeurs **qui se ' +
            'suivent**. Si ce rapport reste à peu près constant, la situation se modélise par $f(t) = b ' +
            '\\cdot a^{t}$. Ici, $a$ est une valeur approchée de ce rapport et $b$ la valeur de départ (celle ' +
            'lue en $t=0$). Attention : c\'est bien le **rapport** qu\'il faut calculer, jamais la différence ' +
            '! Une différence constante signale plutôt un modèle linéaire.',
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'curvePlot',
            curves: [{ fn: (t) => 100 * Math.pow(1.5, t), tone: 'accent', xMin: 0, xMax: 3.5 }],
            xMin: -0.4,
            xMax: 3.6,
            xTicks: [1, 2, 3],
            fixedYRange: { min: -40, max: 420 },
            textLabels: [
              { x: 0.15, y: 330, text: 'Q(t)=100·1,5ᵗ', tone: 'accent', anchor: 'start' },
              { x: 0.5, y: 190, text: '×1,5', tone: 'good', anchor: 'middle' },
              { x: 1.5, y: 260, text: '×1,5', tone: 'good', anchor: 'middle' },
              { x: 2.5, y: 370, text: '×1,5', tone: 'good', anchor: 'middle' },
              { x: 0.05, y: 55, text: '100', tone: 'accent', anchor: 'start' },
              { x: 1.05, y: 105, text: '150', tone: 'accent', anchor: 'start' },
              { x: 2.05, y: 168, text: '225', tone: 'accent', anchor: 'start' },
              { x: 3.05, y: 258, text: '337,5', tone: 'accent', anchor: 'start' },
            ],
            points: [
              { x: 0, y: 100, label: '', tone: 'accent' },
              { x: 1, y: 150, label: '', tone: 'accent' },
              { x: 2, y: 225, label: '', tone: 'accent' },
              { x: 3, y: 337.5, label: '', tone: 'accent' },
            ],
            xAxisLabel: 't',
            yAxisLabel: 'Q',
            caption:
              'Quatre mesures prises à intervalles de temps égaux : 100, 150, 225 et 337,5. Les ' +
              '**différences** (+50, +75, +112,5) ne sont pas constantes. Mais les **rapports** le sont : ' +
              '$\\dfrac{150}{100} = \\dfrac{225}{150} = \\dfrac{337{,}5}{225} = 1{,}5$. Le modèle est donc ' +
              'exponentiel, de facteur $a = 1{,}5$ et de valeur de départ $b = 100$. D\'où $Q(t) = 100 \\cdot ' +
              '1{,}5^t$, la courbe qui passe exactement par les quatre points.',
          },
        },
        {
          kind: 'atelier',
          tag: 'rapports-differences-widget',
          label: 'Manipule toi-même — rapports ou différences ?',
          caption:
            'Pour chaque tableau de mesures prises à pas constant, compare la ligne des différences et celle ' +
            'des rapports. Laquelle est constante ? Le verdict et le modèle, f(t) = m·t + p ou Q(t) = Q₀·rᵗ, ' +
            's\'affichent quand l\'un des deux existe. Attention aux pas de 2 ou 3 unités et aux tableaux qui ' +
            'commencent en t = 1.',
        },
        {
          kind: 'exemple',
          badge: 'des mesures tous les 5 ans',
          formula: R`Le nombre d'abonnés à un service de vélos partagés est relevé tous les 5 ans : $12\,000$ ; $15\,000$ ; $18\,800$ ; $23\,400$. Ces mesures suivent-elles un modèle exponentiel ? Si oui, prévois le nombre d'abonnés 5 ans après le dernier relevé.`,
          steps: [
            { tag: 'les rapports de deux valeurs qui se suivent', text: R`$\dfrac{15\,000}{12\,000} = 1{,}25$ ; $\dfrac{18\,800}{15\,000} \approx 1{,}253$ ; $\dfrac{23\,400}{18\,800} \approx 1{,}245$` },
            { tag: 'presque constants : facteur 1,25 tous les 5 ans', text: R`$f(t) = 12\,000 \cdot 1{,}25^{t/5}$, avec $t$ en années ($t = 0$ au premier relevé)` },
            { tag: 'le facteur pour une seule année', text: R`$1{,}25^{1/5} \approx 1{,}046$ : environ $+4{,}6\,\%$ par an` },
            { tag: 'prévision, 5 ans après le dernier relevé', text: R`$f(20) = 12\,000 \cdot 1{,}25^{4} \approx 29\,300$` },
          ],
          result: { tag: 'résultat', text: R`modèle exponentiel $f(t) = 12\,000 \cdot 1{,}25^{t/5}$ ; environ $29\,300$ abonnés` },
        },
        {
          kind: 'entrainement',
          title: 'Modèle exponentiel lu dans un tableau',
          generatorId: '6gen147',
          description: [
            'Quatre mesures prises à intervalles égaux (bactéries, médicament, capital, machine…) : calcule ' +
            'les rapports successifs. Décide entre modèle exponentiel et modèle linéaire, puis trouve b et a ' +
            'de f(t) = b·aᵗ. Attention : si les mesures sont prises toutes les deux unités, le rapport vaut ' +
            'a². Puis prévois une valeur.',
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 147. Modèle exponentiel lu dans un tableau »',
        },
        {
          kind: 'exempleLibre',
          blocks: [
            {
              kind: 'para',
              text: 'Une population de 1000 individus croît de 5 % par an : $Q(t) = 1000 \\cdot 1{,}05^t$.',
            },
            { kind: 'para', text: 'Après 10 ans : $Q(10) = 1000 \\cdot 1{,}05^{10} \\approx 1629$ individus.' },
          ],
        },
        {
          kind: 'astuce',
          label: '💡 Doublements : remonter le temps',
          text:
            'Quand une quantité double à chaque période, reculer de $k$ périodes revient à la **diviser** ' +
            'par $2^k$. Un nénuphar double chaque jour et couvre tout l\'étang le jour 30. Il en couvrait la ' +
            'moitié le jour 29 et le quart le jour 28. Il en couvrait seulement $\\dfrac{1}{2^{k}}$ de ' +
            'l\'étang le jour $30 - k$. De même pour une demi-vie : $k$ demi-vies divisent la quantité par $2^k$.',
        },
      ],
    },
    {
      id: 'deriver-exponentielle',
      number: 6,
      title: R`Dériver une fonction exponentielle`,
      kicker: R`(aˣ)' = ln(a)·aˣ — et le cas particulier de e`,
      titreCourt: R`Dérivée et nombre e`,
      partie: R`Dériver et calculer des limites`,
      // Redécoupage du 17/12/2026 (synthèses du manuel) : héritier principal de l'ancien point « derivee ».
      anciensIds: ['derivee'],
      essentiel: [
        '$(a^x)\' = \\ln(a) \\cdot a^x$ ; comme $\\ln(e) = 1$, $(e^x)\' = e^x$. Exposant composé : $\\left(a^{f(x)}\\right)\' = f\'(x) \\cdot a^{f(x)} \\cdot \\ln(a)$.',
        '$\\ln(a)$ est, par définition, la pente de la tangente à la courbe de $a^x$ en $(0\\,;1)$ . Il ' +
        'est positif si $a > 1$ (croissante), négatif si $0 < a < 1$ (décroissante).',
        R`$e = \lim\limits_{x \to +\infty} \left(1+\dfrac{1}{x}\right)^x \approx 2{,}718$ et $\ln(e) = 1$ : la fonction $\exp$ est sa propre dérivée.`,
      ],
      enTroisPhrases: [
        'On dérive une fonction exponentielle.',
        '$(a^x)\' = \\ln(a) \\cdot a^x$ ; comme $\\ln(e) = 1$, on a $(e^x)\' = e^x$.',
        'Avec un exposant composé : $\\left(a^{f(x)}\\right)\' = f\'(x) \\cdot a^{f(x)} \\cdot \\ln(a)$.',
      ],
      cartes: [
        { question: 'Dérive $2^x$.', reponse: '$\\ln(2) \\cdot 2^x$, et non $2^x$ : seule la base e se dérive sans facteur.' },
        { question: 'Dérive $e^{3x-1}$.', reponse: '$3e^{3x-1}$, par la règle de la chaîne.' },
        { question: 'Comment le nombre e est-il défini ?', reponse: '$e = \\lim\\limits_{x \\to +\\infty} \\left(1+\\dfrac{1}{x}\\right)^x \\approx 2{,}718$.' },
        { question: R`Quel est le signe de $\ln(0{,}5)$ ?`, reponse: R`Négatif, car $0 < 0{,}5 < 1$ : la fonction $0{,}5^x$ est décroissante.` },
      ],
      origineCartes: ['derivee:0', 'derivee:1', 'derivee:3', null],
      origineBlocs: ['derivee:0', 'derivee:1', 'derivee:2', 'derivee:3', 'derivee:4', 'derivee:5', 'derivee:6', 'derivee:7', 'derivee:8', 'derivee:9', 'derivee:10', 'derivee:11', 'derivee:12', 'derivee:13', 'derivee:14', 'derivee:15', 'derivee:16', 'derivee:17', 'derivee:18', 'derivee:19', 'derivee:20', 'derivee:21', 'derivee:22', 'derivee:23', 'derivee:24', null, 'derivee:25', 'derivee:26', 'derivee:27', null, null, 'derivee:39', 'derivee:40', null],
      blocks: [
        { kind: 'video', title: 'Domaine et dérivée', youtubeId: 'M2Bk_FhjiQ4' },
        {
          kind: 'para',
          text:
            '$a^x$ est définie sur $\\mathbb{R}$ tout entier, quelle que soit la base $a>0$ ($a \\neq 1$). Son ' +
            '**domaine**, l\'ensemble des valeurs où on peut la calculer, est donc complet. Seule une ' +
            'composition avec une autre fonction (racine, fraction…) peut réduire ce domaine.',
        },
        {
          kind: 'definition',
          label: 'Formule générale',
          items: [
            "$(a^x)' = \\ln(a) \\cdot a^x$",
            'Cas particulier essentiel : $\\ln(e) = 1$, donc $(e^x)\' = e^x$. $e^x$ est sa propre dérivée (la ' +
            'fonction qui donne la pente de la courbe en chaque point). Et $e$ est la seule base $a$ dans ce ' +
            'cas. (Les fonctions $k \\cdot e^x$ sont elles aussi égales à leur dérivée. Mais ce ne sont pas ' +
            'des exponentielles $a^x$ si $k \\neq 1$.)',
            'Ces deux formules ne sont pas à apprendre par cœur sans comprendre. Elles sont **démontrées** à ' +
            'la fin de ce point, à partir de la seule définition du nombre dérivé.',
          ],
        },
        {
          kind: 'piege',
          text:
            '$(2^x)\'$ **n\'est pas** $2^x$ ! Il manque le facteur $\\ln(2)$ : $(2^x)\' = \\ln(2) \\cdot 2^x$. ' +
            'Seule la base $e$ se dérive « sans rien changer ».',
        },
        { kind: 'subheading', text: 'Exemples résolus' },
        {
          kind: 'exempleLibre',
          blocks: [
            { kind: 'para', text: "$f(x) = 5^x \\implies f'(x) = \\ln(5) \\cdot 5^x$." },
            {
              kind: 'para',
              text:
                '$g(x) = e^{3x-1} \\implies$ règle de la chaîne (la règle pour dériver une fonction dans une ' +
                'fonction), avec $u=3x-1$, $u\'=3$ : $g\'(x) = 3e^{3x-1}$.',
            },
            {
              kind: 'para',
              text:
                '$k(x) = 3^{x^4-x}$ : la base $\\ne e$ **et** l\'exposant est composé (c\'est lui-même une ' +
                'fonction). Les deux facteurs apparaissent donc. Avec $u(x) = x^4-x$ :',
            },
            {
              kind: 'para',
              text:
                "$k'(x) = u'(x) \\cdot 3^{u(x)} \\cdot \\ln(3) = \\left(4x^3-1\\right) \\cdot " +
                '3^{x^4-x} \\cdot \\ln(3)$',
            },
            {
              kind: 'para',
              text:
                '$m(x) = e^{\\sin(x)}$ : la base est $e$, donc pas de facteur $\\ln$. Mais la règle de la chaîne ' +
                'reste quand même ! $m\'(x) = \\left(\\sin x\\right)\' \\cdot e^{\\sin x} = \\cos(x) \\cdot e^{\\sin x}$.',
            },
          ],
        },
        {
          kind: 'featureTable',
          caption: 'Les quatre formules de dérivation, en notations fonctionnelles et en pratique',
          headers: ['Notation fonctionnelle', 'En pratique', 'Exemple'],
          rows: [
            ["$\\exp_a' = \\ln(a) \\cdot \\exp_a$", "$(a^x)' = a^x \\cdot \\ln(a)$", "$(3^x)' = 3^x \\cdot \\ln(3)$"],
            ["$(\\exp_a \\circ f)' = \\ln(a) \\cdot f' \\cdot (\\exp_a \\circ f)$", "$\\left(a^{f(x)}\\right)' = f'(x) \\cdot a^{f(x)} \\cdot \\ln(a)$", "$\\left(3^{x^4-x}\\right)' = (4x^3-1) \\cdot 3^{x^4-x} \\cdot \\ln(3)$"],
            ["$\\exp' = \\exp$", "$(e^x)' = e^x$", "$(e^x)' = e^x$"],
            ["$(\\exp \\circ f)' = f' \\cdot (\\exp \\circ f)$", "$\\left(e^{f(x)}\\right)' = f'(x) \\cdot e^{f(x)}$", "$\\left(e^{\\sin x}\\right)' = \\cos(x) \\cdot e^{\\sin x}$"],
          ],
        },
        { kind: 'subheading', text: "Composer une exponentielle peut restreindre le domaine" },
        {
          kind: 'exempleLibre',
          blocks: [
            { kind: 'para', text: '$h(x) = e^{\\sqrt{x-2}}$' },
            {
              kind: 'para',
              text:
                '$e^{\\ldots}$ est définie partout. Mais la racine carrée, elle, demande $x-2 \\ge 0$. Domaine de ' +
                '$h$ : $[2\\,;\\,+\\infty[$.',
            },
          ],
        },
        {
          kind: 'methode',
          label: 'Astuce méthodologique',
          items: [
            'Pour dériver $a^{g(x)}$, c\'est toujours le même schéma, quelle que soit la base $a$. Tu ' +
            'multiplies par $g\'(x)$ et par $\\ln(a)$.',
          ],
        },
        { kind: 'subheading', text: "Pour aller plus loin — d'où vient le facteur ln(a) ?" },
        {
          kind: 'exempleLibre',
          label: "Démonstration — la dérivée de aˣ est un multiple de aˣ",
          blocks: [
            {
              kind: 'para',
              text:
                'Prends $a \\in \\mathbb{R}_0^+$ et $f : \\mathbb{R} \\to \\mathbb{R} : x \\mapsto a^x$. On ne suppose ' +
                'rien de connu sur la dérivée de $f$ : on repart de zéro. On part de la **définition** du nombre ' +
                'dérivé : la limite du taux d\'accroissement. Le taux d\'accroissement est la pente de la droite ' +
                'qui relie deux points de la courbe.',
            },
            {
              kind: 'para',
              text:
                '**Étape 1.** On écrit le taux d\'accroissement de $f$ entre $x$ et $x+h$, directement à partir ' +
                'de la définition :',
            },
            {
              kind: 'para',
              text: "$\\dfrac{f(x+h) - f(x)}{h} = \\dfrac{a^{x+h} - a^x}{h}$",
            },
            {
              kind: 'para',
              text:
                '**Étape 2.** Le numérateur (le haut de la fraction) se factorise. Par la règle **(1)**, ' +
                '$a^{x+h} = a^x \\cdot a^h$. Les deux termes ont donc $a^x$ en facteur commun.',
            },
            {
              kind: 'para',
              text:
                "$= \\dfrac{a^x \\cdot a^h - a^x}{h} = \\dfrac{a^x \\left(a^h - 1\\right)}{h}$",
            },
            {
              kind: 'para',
              text:
                '**Étape 3.** On réécrit le $1$ comme $a^0$ : même valeur (voir le point [[#puissances-reelles]]). Mais cette ' +
                'écriture fait apparaître un taux d\'accroissement de $f$ **entre 0 et** $0+h$ :',
            },
            {
              kind: 'para',
              text:
                "$= a^x \\cdot \\dfrac{a^h - a^0}{h} = a^x \\cdot \\dfrac{f(0+h) - f(0)}{h}$",
            },
            {
              kind: 'para',
              text:
                '**Étape 4.** On passe à la limite quand $h \\to 0$. Le facteur $a^x$ ne dépend **pas** de $h$. ' +
                'C\'est une constante pour cette limite : il sort donc devant.',
            },
            {
              kind: 'para',
              text:
                "$f'(x) = \\displaystyle\\lim_{h \\to 0} \\dfrac{f(x+h)-f(x)}{h} = a^x \\cdot " +
                "\\displaystyle\\lim_{h \\to 0} \\dfrac{f(0+h) - f(0)}{h}$",
            },
            {
              kind: 'para',
              text:
                '**Étape 5.** La limite qui reste, c\'est mot pour mot la définition du nombre dérivé de $f$ **en ' +
                '0**. Elle vaut donc $f\'(0)$, à condition qu\'elle existe. Il faut que $f$ soit dérivable en 0 : ' +
                'qu\'elle ait un nombre dérivé en 0. C\'est ce qu\'affirme le théorème admis ci-dessous.',
            },
            { kind: 'para', text: "$f'(x) = f'(0) \\cdot a^x \\qquad \\blacksquare$" },
            {
              kind: 'para',
              text:
                'Conclusion remarquable : **la dérivée d\'une exponentielle est un multiple d\'elle-même** ! Le ' +
                'nombre par lequel on multiplie est le même pour tout $x$. C\'est la pente de la courbe au point ' +
                '$(0\\,;1)$. Il ne dépend que de la base $a$. Cette pente est celle de la tangente : la droite ' +
                'qui touche la courbe en ce point en suivant sa direction. Reste à lui donner un nom : ce sera ' +
                '$\\ln(a)$.',
            },
          ],
        },
        {
          kind: 'definition',
          label: 'Théorème admis — dérivabilité en 0',
          items: [
            'Pour tout $a \\in \\mathbb{R}_0^+$, la fonction $f : \\mathbb{R} \\to \\mathbb{R} : x \\mapsto a^x$ ' +
            'est dérivable en 0. Ce théorème est admis sans démonstration. C\'est lui qui permet l\'étape 5 ' +
            'ci-dessus.',
          ],
        },
        {
          kind: 'definition',
          label: 'Définition — logarithme népérien',
          items: [
            'On appelle **logarithme népérien** de $a$, noté $\\ln(a)$, le nombre dérivé en 0 de la fonction ' +
            '$x \\mapsto a^x$. Autrement dit, $\\ln(a)$ n\'est **rien d\'autre qu\'un nom** donné au nombre ' +
            '$f\'(0)$ trouvé ci-dessus.',
            'Reporte ce nom dans le résultat de la démonstration, $f\'(x) = f\'(0) \\cdot a^x$. Tu retrouves ' +
            'aussitôt la formule annoncée au début de ce point :',
            "$\\forall x \\in \\mathbb{R} : (a^x)' = \\ln(a) \\cdot a^x$",
            'Le facteur $\\ln(a)$ n\'est donc ni un hasard, ni une constante tombée du ciel. Il **est**, par ' +
            'définition, la pente de la courbe en $(0\\,;1)$.',
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'curvePlot',
            curves: [
              { fn: (x) => Math.pow(2, x), tone: 'good' },
              { fn: Math.exp, tone: 'accent', xMax: 1.42 },
              { fn: (x) => 1 + Math.LN2 * x, tone: 'faint' },
              { fn: (x) => 1 + x, tone: 'faint' },
            ],
            xMin: -1.5,
            xMax: 1.6,
            xTicks: [-1, 1],
            fixedYRange: { min: -0.6, max: 4.2 },
            textLabels: [
              { x: -1.45, y: 4.0, text: 'y=eˣ', tone: 'accent', anchor: 'start' },
              { x: -1.45, y: 3.45, text: 'y=2ˣ', tone: 'good', anchor: 'start' },
              { x: -1.45, y: 2.9, text: 'tangente à eˣ : pente 1', tone: 'faint', anchor: 'start' },
              { x: -1.45, y: 2.35, text: 'tangente à 2ˣ : pente ln(2)≈0,69', tone: 'faint', anchor: 'start' },
            ],
            points: [{ x: 0, y: 1, label: '(0;1)', tone: 'accent', labelPos: 'right' }],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption:
              'Toutes les exponentielles passent par (0;1), mais pas avec la même pente. Les deux droites ' +
              'grises sont les tangentes en ce point. La plus pentue est celle de eˣ, de pente exactement 1. ' +
              'L\'autre est celle de 2ˣ, de pente ln(2) ≈ 0,69. C\'est cette pente, et rien d\'autre, que l\'on ' +
              'appelle ln(a). La base e est la seule pour laquelle elle vaut 1.',
          },
        },
        {
          kind: 'atelier',
          tag: 'tangente-exponentielle-widget',
          label: 'Manipule toi-même — trouve la base dont la tangente a une pente de 1',
          caption:
            'Fais varier a et observe comment la tangente en (0;1) tourne. Coche « Tangente en x=0 » pour la ' +
            'voir, et « f\'(x) » pour voir la fonction dérivée tout entière. Peux-tu régler a pour que f\'(0) ' +
            'affiche exactement 1 ? La valeur que tu trouves, c\'est e. Le bloc ci-dessous explique pourquoi.',
        },
        {
          kind: 'entrainement',
          title: 'Tangente à une exponentielle et nombre ln a',
          generatorId: '6gen149',
          description: [
            'ln a est la pente de la tangente en (0 ; 1) à la courbe de aˣ. Trouve son signe et sa valeur. ' +
            'Puis écris l\'équation de la tangente à k·aˣ ou à k·eᵐˣ en un point d\'abscisse x₀.',
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 149. Tangente à une exponentielle et nombre ln a »',
        },
        {
          kind: 'exempleLibre',
          label: "Conséquence — pourquoi exp est sa propre dérivée",
          blocks: [
            {
              kind: 'para',
              text:
                'Le **nombre d\'Euler** $e$ est défini par $e = \\displaystyle\\lim_{x \\to +\\infty} ' +
                '\\left(1+\\dfrac{1}{x}\\right)^x \\approx 2{,}71828\\ldots$ On admet que cette limite existe. La ' +
                'fonction exponentielle de base $e$ porte un nom à part, **fonction exponentielle népérienne**. ' +
                'On la note $\\exp$ plutôt que $\\exp_e$.',
            },
            {
              kind: 'illustration',
              illustration: {
                kind: 'curvePlot',
                curves: [{ fn: (x) => Math.pow(1 + 1 / x, x), tone: 'accent', xMin: 0.05 }],
                xMin: 0,
                xMax: 25,
                xTicks: [5, 10, 15, 20],
                fixedYRange: { min: 0, max: 3.2 },
                horizontalAsymptotes: [{ y: Math.E, label: 'asymptote y=e≈2,718' }],
                points: [
                  { x: 1, y: 2, label: '(1;2)', tone: 'accent' },
                  { x: 10, y: Math.pow(1.1, 10), label: '(10;2,594)', tone: 'accent' },
                ],
                xAxisLabel: 'x',
                yAxisLabel: 'y',
                caption:
                  'La fonction $(1+1/x)^x$ pour $x>0$ : croissante, elle se rapproche de plus en plus de $e$ sans ' +
                  'jamais l\'atteindre. C\'est la limite qui définit le nombre d\'Euler.',
              },
            },
            {
              kind: 'para',
              text:
                'On **admet** que cette base $e$ est aussi celle dont la tangente en $(0\\,;1)$ a une pente égale ' +
                'à 1. C\'est ce que l\'atelier ci-dessus laisse deviner. Autrement dit, on admet $\\ln(e) = 1$ : ce ' +
                'n\'est pas une conséquence évidente de la définition de $e$.',
            },
            {
              kind: 'para',
              text:
                'Une fois ce résultat admis, il ne reste qu\'un remplacement à faire. La formule $(a^x)\' = \\ln(a) ' +
                '\\cdot a^x$, avec $a = e$, donne pour tout $x$ réel :',
            },
            {
              kind: 'para',
              text: "$\\exp'(x) = \\ln(e) \\cdot \\exp(x) = 1 \\cdot \\exp(x) = \\exp(x)$",
            },
            {
              kind: 'para',
              text:
                'Soit, en notation habituelle, $(e^x)\' = e^x$. $\\qquad \\blacksquare$ Ce qui rend $e$ spéciale, ' +
                'c\'est seulement que **son** facteur $\\ln$ vaut 1. Toutes les autres bases gardent un facteur en ' +
                'plus à chaque dérivation.',
            },
          ],
        },
        {
          kind: 'astuce',
          label: "💡 Retenir les décimales de e",
          text:
            'Un truc pour s\'en souvenir : « Je renonce à calculer la suivante ». Le nombre de lettres de ' +
            'chaque mot donne 2, 7, 1, 8, 2, 8. Et ce n\'est qu\'une valeur approchée de $e$ (à moins de $2 ' +
            '\\cdot 10^{-6}$ près), pas la valeur exacte !',
        },
        {
          kind: 'historique',
          titre: "Le nombre e, découvert en voulant s'enrichir",
          text:
            'C\'est le mathématicien suisse **Jacob Bernoulli** qui, en 1683, tombe sur ce nombre pour la ' +
            'première fois, sans le chercher. Il étudie les **intérêts composés** : les intérêts gagnés ' +
            's\'ajoutent au capital et rapportent à leur tour. Et si une banque ajoute les intérêts au ' +
            'capital de plus en plus souvent : par mois, par jour, par seconde… ? Bernoulli calcule que le ' +
            'capital final ne grandit pas sans fin. Il se rapproche d\'une limite précise : ' +
            '$\\left(1+\\dfrac{1}{x}\\right)^x$ quand $x$ tend vers l\'infini, la limite que tu viens de voir. ' +
            'Bernoulli avait donc repéré ce nombre près d\'un demi-siècle avant **Leonhard Euler**. Euler lui ' +
            'donne son nom, la lettre $e$, vers 1728, et en démontre les propriétés de base.',
          image: {
            src: '/images/historique/bernoulli-jacob.jpg',
            alt: 'Portrait de Jacob Bernoulli',
            caption: 'Jacob Bernoulli (1655–1705), portrait d\'époque.',
          },
        },
        {
          kind: 'atelier',
          tag: 'vers-e-widget',
          label: 'Manipule toi-même — vers e : (1 + 1⁄n)ⁿ et les intérêts composés',
          caption:
            'Premier mode : fais grandir n jusqu\'à un milliard avec le curseur. Regarde les chiffres de e ' +
            'apparaître un à un. Second mode : 1 000 € sont placés un an à 100 %, et les intérêts sont ' +
            'versés de plus en plus souvent. Le capital grandit, mais ne dépasse jamais 1 000·e ≈ 2 718,28 €.',
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — la limite de (1 + k⁄x)ˣ',
          blocks: [
            {
              kind: 'para',
              text:
                'Prends $k > 0$. On montre que $\\displaystyle\\lim_{x \\to +\\infty} \\left(1+\\dfrac{k}{x}\\right)^x ' +
                '= e^k$, à partir de la définition de $e$.',
            },
            {
              kind: 'para',
              text:
                "**Étape 1.** On pose $u = \\dfrac{x}{k}$, donc $x = k \\cdot u$ et " +
                "$\\dfrac{k}{x} = \\dfrac{1}{u}$. Comme $k > 0$, $u \\to +\\infty$ quand " +
                '$x \\to +\\infty$.',
            },
            {
              kind: 'para',
              text:
                "**Étape 2.** On réécrit la puissance avec la règle **(4)**, " +
                '$a^{r \\cdot s} = (a^r)^s$ :',
            },
            {
              kind: 'para',
              text:
                "$\\left(1+\\dfrac{k}{x}\\right)^x = \\left(1+\\dfrac{1}{u}\\right)^{u \\cdot k} = " +
                '\\left[\\left(1+\\dfrac{1}{u}\\right)^{u}\\right]^k$',
            },
            {
              kind: 'para',
              text:
                "**Étape 3.** Quand $u \\to +\\infty$, le crochet tend vers $e$ (définition de " +
                '$e$), et la fonction $t \\mapsto t^k$ est continue en $e$. Donc :',
            },
            {
              kind: 'para',
              text:
                "$\\displaystyle\\lim_{x \\to +\\infty} \\left(1+\\dfrac{k}{x}\\right)^x = e^k " +
                '\\qquad \\blacksquare$',
            },
            {
              kind: 'para',
              text:
                'Le résultat reste vrai pour $k < 0$ (on l\'admet ici). Avec un exposant $m \\cdot x$, la règle ' +
                '**(4)** donne encore $\\left(1+\\dfrac{k}{x}\\right)^{mx} = ' +
                '\\left[\\left(1+\\dfrac{k}{x}\\right)^x\\right]^m$, qui tend vers $\\left(e^k\\right)^m = e^{km}$. ' +
                'Pour Bernoulli, un taux annuel $r$ ajouté $n$ fois par an multiplie le capital par ' +
                '$\\left(1+\\dfrac{r}{n}\\right)^n$. Ce nombre se rapproche de $e^r$ quand $n$ devient très grand.',
            },
          ],
        },
        { kind: 'subheading', text: 'Le signe de ln(a) et la monotonie de aˣ' },
        {
          kind: 'para',
          text:
            'Comme $a^x > 0$ pour tout $x$ (point [[#puissances-reelles]]), le signe de $(a^x)\' = \\ln(a) \\cdot a^x$ est celui de ' +
            '$\\ln(a)$. Le point [[#courbe-exponentielle]] a seulement **observé** sur des graphes que $a^x$ est croissante si $a > ' +
            '1$ et décroissante si $0 < a < 1$. Il reste à le démontrer, en trouvant le signe de $\\ln(a)$.',
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — le signe de ln(a)',
          blocks: [
            {
              kind: 'para',
              text:
                "On montre : $\\ln(a) > 0$ si $a > 1$, et $\\ln(a) < 0$ si $0 < a < 1$. " +
                '(Pour $a = 1$, $1^x = 1$ est constante, de dérivée nulle : $\\ln(1) = 0$.)',
            },
            {
              kind: 'para',
              text:
                '**1) Si** $a > 1$ **et** $h > 0$**, alors** $a^h > 1$. Prends d\'abord $h = \\dfrac{p}{q}$ ' +
                'rationnel ($p, q$ entiers strictement positifs). Alors $a^p > 1$, car c\'est un produit de $p$ ' +
                'facteurs plus grands que 1. Et $a^{p/q} = \\sqrt[q]{a^p}$ est la racine $q$-ième d\'un nombre ' +
                'plus grand que 1 : elle aussi est plus grande que 1. Pour $h$ réel, n\'importe lequel, on ' +
                'choisit un rationnel $r$ tel que $0 < r < h$. Par la règle **(1)**, $a^h = a^{h-r} \\cdot a^r$. ' +
                'Comme $\\exp_a$ est continue, $a^{h-r} \\ge 1$ (limite de puissances rationnelles plus grandes ' +
                'que 1). Et $a^r > 1$ : le produit est donc strictement plus grand que 1.',
            },
            {
              kind: 'para',
              text:
                '**2) Donc** $\\ln(a) \\ge 0$ **si** $a > 1$. Par définition, $\\ln(a)$ est la limite du taux ' +
                'd\'accroissement $\\dfrac{a^h - 1}{h}$ quand $h \\to 0$. Pour $h > 0$, ce quotient est strictement ' +
                'positif par le point 1 de la démonstration. Une limite de nombres positifs ne peut pas être ' +
                'négative : $\\ln(a) \\ge 0$.',
            },
            {
              kind: 'para',
              text:
                '**3) Et même** $\\ln(a) > 0$. On raisonne **par l\'absurde** : on suppose le contraire et on ' +
                'arrive à une contradiction. Si $\\ln(a) = 0$, alors $(a^x)\' = 0 \\cdot a^x = 0$ pour tout $x$. ' +
                'Donc $a^x$ serait constante sur $\\mathbb{R}$, égale à $a^0 = 1$. Mais $a^1 = a \\neq 1$ : ' +
                'contradiction.',
            },
            {
              kind: 'para',
              text:
                '**4) Si** $0 < a < 1$, on pose $b = \\dfrac{1}{a} > 1$. Ainsi $a^x = b^{-x}$ (règle **(4)**, car ' +
                '$a = b^{-1}$). La règle de la chaîne donne $(a^x)\' = (b^{-x})\' = -\\ln(b) \\cdot b^{-x} = -\\ln(b) ' +
                '\\cdot a^x$. On compare avec $(a^x)\' = \\ln(a) \\cdot a^x$ en $x = 0$ : $\\ln(a) = -\\ln(b) < 0$ par ' +
                'le point 3. $\\qquad \\blacksquare$',
            },
          ],
        },
        {
          kind: 'signTable',
          caption: 'Signe de ln(a) selon la base a : négatif entre 0 et 1, nul en 1, positif après 1',
          rows: [
            {
              label: 'a',
              cells: [
                { text: '0', tone: 'zero' },
                { text: '', tone: 'plain' },
                { text: '1', tone: 'zero' },
                { text: '', tone: 'plain' },
                { text: '+∞', tone: 'zero' },
              ],
            },
            {
              label: 'ln(a)',
              cells: [
                { text: '', tone: 'indef' },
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
            'Conséquence : la dérivée de $a^x$ garde le même signe sur l\'intervalle $\\mathbb{R}$. Elle est ' +
            'strictement positive si $a > 1$, et strictement négative si $0 < a < 1$. La fonction $\\exp_a$ ' +
            'est donc **strictement croissante** si $a > 1$ : elle monte toujours, sans jamais rester plate. ' +
            'Elle est **strictement décroissante** si $0 < a < 1$. Ce sens de variation, observé au point [[#courbe-exponentielle]], ' +
            'est maintenant démontré. Il sert aux points [[#equations,#inequations]].',
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'curvePlot',
            curves: [
              { fn: (x) => Math.pow(2, x), tone: 'accent' },
              { fn: (x) => Math.LN2 * Math.pow(2, x), tone: 'good' },
            ],
            xMin: -2.2,
            xMax: 2.2,
            xTicks: [-2, -1, 1, 2],
            fixedYRange: { min: -0.6, max: 5 },
            textLabels: [
              { x: -2.15, y: 4.6, text: 'y=2ˣ', tone: 'accent', anchor: 'start' },
              { x: -2.15, y: 3.95, text: 'y=ln(2)·2ˣ', tone: 'good', anchor: 'start' },
            ],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption:
              'Base a=2 > 1 : ln(2) ≈ 0,69 est positif mais plus petit que 1. Donc la dérivée (en vert) reste ' +
              'positive (la fonction croît), tout en passant sous la courbe.',
          },
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'curvePlot',
            curves: [
              { fn: (x) => Math.pow(0.5, x), tone: 'accent' },
              { fn: (x) => Math.log(0.5) * Math.pow(0.5, x), tone: 'good' },
            ],
            xMin: -2.2,
            xMax: 2.2,
            xTicks: [-2, -1, 1, 2],
            fixedYRange: { min: -3.5, max: 5 },
            textLabels: [
              { x: 2.15, y: 4.6, text: 'y=0,5ˣ', tone: 'accent', anchor: 'end' },
              { x: 2.15, y: 3.9, text: 'y=ln(0,5)·0,5ˣ', tone: 'good', anchor: 'end' },
            ],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption:
              'Base a=0,5 < 1 : ln(0,5) ≈ −0,69 est négatif. Donc la dérivée (en vert) est entièrement sous ' +
              'l\'axe : la fonction décroît partout.',
          },
        },
        {
          kind: 'methode',
          label: 'En pratique — une vitesse qui suit la valeur',
          items: [
            R`Pour $f(x) = k \cdot a^x$ ($k$ réel, $a > 0$, $a \neq 1$), on trouve $f'(x) = k \cdot \ln(a) \cdot a^x = \ln(a) \cdot f(x)$.`,
            R`La vitesse de variation de $f$ est donc **proportionnelle** à $f$ : plus la quantité est grande, plus elle change vite.`,
            R`Dans l'autre sens, on l'admet : une grandeur dont la vitesse de variation est proportionnelle à sa valeur suit un modèle $k \cdot a^t$. C'est une autre façon de reconnaître un modèle exponentiel.`,
          ],
        },
        {
          kind: 'exemple',
          badge: 'une vitesse proportionnelle à la quantité',
          formula: R`Le corps élimine un médicament à une vitesse proportionnelle à la quantité encore présente. Deux heures après la prise, il en reste $40$ mg ; quatre heures après, $32$ mg. Combien en reste-t-il après 8 heures ? Quelle dose a été prise ?`,
          steps: [
            { tag: 'vitesse proportionnelle à la quantité : modèle exponentiel', text: R`$Q(t) = Q_0 \cdot a^t$, avec $t$ en heures` },
            { tag: 'le rapport sur 2 heures', text: R`$\dfrac{Q(4)}{Q(2)} = a^{2} = \dfrac{32}{40} = 0{,}8$` },
            { tag: 'de 4 h à 8 h : deux fois 2 heures', text: R`$Q(8) = Q(4) \cdot a^4 = 32 \cdot 0{,}8^2 = 20{,}48$` },
            { tag: 'de 2 h à 0 h : on recule de 2 heures', text: R`$Q_0 = \dfrac{Q(2)}{a^2} = \dfrac{40}{0{,}8} = 50$` },
          ],
          result: { tag: 'résultat', text: R`environ $20{,}5$ mg après 8 heures ; la dose prise était de $50$ mg` },
        },
        {
          kind: 'entrainement',
          title: 'Domaine et dérivée',
          generatorId: '6gen7',
          description: [
            'Détermine le domaine d\'une fonction exponentielle composée. Puis calcule sa dérivée avec la ' +
            'règle de la chaîne et le facteur ln(a).',
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 7. Domaine et dérivée »',
        },
        {
          kind: 'entrainement',
          title: 'Intérêts composés et nombre e',
          generatorId: '6gen151',
          description: [
            'Le problème de Bernoulli : verser les intérêts plus souvent rapporte plus, mais le capital ' +
            'reste limité. Il tend vers K₀·eʳᵗ. Calcule trois capitaux, la limite et le taux équivalent.',
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 151. Intérêts composés et nombre e »',
        },
        {
          kind: 'historique',
          titre: 'La lettre e, choisie par Euler',
          text: R`Le mathématicien suisse **Leonhard Euler** (1707–1783) est le premier à noter ce nombre par la lettre $e$. On la trouve dans un manuscrit sur des tirs de canon, écrit vers 1727 ou 1728. Euler l'emploie ensuite dans une lettre de 1731. Le premier livre imprimé qui l'utilise est sa **Mechanica**, un traité de mécanique paru en 1736. Pourquoi la lettre e ? On a proposé l'initiale de son nom, ou celle du mot « exponentielle ». Aucune source ne permet de le savoir.`,
          image: {
            src: '/images/historique/euler.jpg',
            alt: 'Portrait de Leonhard Euler',
            caption: 'Leonhard Euler (1707–1783), portrait attribué à Jakob Emanuel Handmann, vers 1753.',
          },
        },
      ],
    },
    {
      id: 'graphique',
      number: 7,
      title: 'Graphique de la dérivée',
      kicker: 'lire f′ pour connaître f ; fonction paire, dérivée impaire',
      titreCourt: 'Graphique de la dérivée',
      partie: 'Dériver et calculer des limites',
      essentiel: [
        'Courbe de f′ au-dessus de l\'axe : f croissante ; en dessous : f décroissante. Un zéro de f′ ' +
        'avec changement de signe donne un extremum de f.',
        'f′ croissante : f convexe ; f′ décroissante : f concave ; un extremum de f′ donne un point ' +
        'd\'inflexion de f. Le graphique de f′ ne dit ni le signe ni la hauteur de f.',
        'La dérivée d\'une fonction **paire** est **impaire** ; celle d\'une fonction **impaire** est **paire**.',
      ],
      enTroisPhrases: [
        'On lit les variations de $f$ sur le graphique de sa dérivée $f\'$.',
        'Courbe de $f\'$ au-dessus de l\'axe : $f$ croissante ; en dessous : $f$ décroissante.',
        'Le graphique de $f\'$ ne dit ni le signe ni la hauteur de $f$.',
      ],
      cartes: [
        { question: 'f′ s\'annule en passant de − à + : que dire de f ?', reponse: 'f admet un minimum en ce point.' },
        { question: 'f′ s\'annule sans changer de signe : y a-t-il un extremum ?', reponse: 'Non : une tangente horizontale, mais pas d\'extremum.' },
        { question: '$f(x) = \\dfrac{e^x+e^{-x}}{2}$ est paire : quelle parité pour f′ ?', reponse: 'Impaire : $f\'(x) = \\dfrac{e^x-e^{-x}}{2}$.' },
        { question: 'f′ est partout positive : f est-elle positive ?', reponse: 'Pas forcément : $e^x - 2$ a une dérivée positive, mais vaut −1 en 0.' },
      ],
      blocks: [
        { kind: 'video', title: 'Graphique de la dérivée', youtubeId: 'NKY7Nsu1THM' },
        {
          kind: 'para',
          text:
            'Le lien entre une fonction et sa dérivée se lit directement sur un graphique. Le signe de $f\'$ ' +
            'donne le sens de variation de $f$. Un changement de signe de $f\'$ repère un extremum de $f$ : ' +
            'un maximum ou un minimum.',
        },
        { kind: 'subheading', text: 'Lire le graphique de f′ pour connaître f' },
        {
          kind: 'methode',
          label: 'Lire le graphique de f′, étape par étape',
          items: [
            'Repère les **zéros** de $f\'$ : les abscisses où la courbe de $f\'$ coupe ou touche l\'axe horizontal.',
            'Entre deux zéros, lis le **signe** de $f\'$ : courbe au-dessus ou en dessous de l\'axe. Il donne ' +
            'le sens de variation de $f$ sur cet intervalle.',
            'En chaque zéro, regarde si $f\'$ **change de signe**. De $+$ à $-$ : maximum de $f$. De $-$ à ' +
            '$+$ : minimum. Sans changement de signe : tangente horizontale, mais pas d\'extremum.',
            'Lis ensuite les **variations** de $f\'$. Là où $f\'$ croît, $f$ est convexe (en forme de bol). Là ' +
            'où elle décroît, $f$ est concave (en forme de dôme). Un extremum de $f\'$ donne un point ' +
            'd\'inflexion de $f$ : un point où la courbe change de forme.',
            'Résume le tout dans le tableau de variations de $f$ : le tableau qui montre où la fonction ' +
            'monte et où elle descend. Pour placer la courbe de $f$ en hauteur, il faut **en plus** une ' +
            'valeur de $f$. Le graphique de $f\'$ ne la donne pas.',
          ],
        },
        {
          kind: 'featureTable',
          caption: "Méthode : ce que dit le graphique de f′, et ce qu'on en déduit pour f (sur un intervalle)",
          headers: ['Sur le graphique de f′', 'Pour la fonction f'],
          rows: [
            ["courbe **au-dessus** de l'axe des abscisses : $f' > 0$", '$f$ strictement croissante'],
            ["courbe **en dessous** de l'axe : $f' < 0$", '$f$ strictement décroissante'],
            ["$f'$ s'annule en passant de $+$ à $-$", 'maximum de $f$ en ce point'],
            ["$f'$ s'annule en passant de $-$ à $+$", 'minimum de $f$ en ce point'],
            ["$f'$ s'annule **sans** changer de signe", "tangente horizontale, mais **pas** d'extremum"],
            ["$f'$ croissante (courbe de $f'$ qui monte)", "$f$ convexe ($f'' > 0$)"],
            ["$f'$ décroissante", "$f$ concave ($f'' < 0$)"],
            ["extremum de $f'$", "point d'inflexion de $f$"],
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            // f(x) = (x − 1)eˣ, f′(x) = x·eˣ, f″(x) = (x + 1)eˣ : f′ s'annule en 0 (de − à +),
            // minimum de f en (0 ; −1) ; f′ minimale en −1 (−1/e ≈ −0,37), inflexion de f en (−1 ; −2/e ≈ −0,74).
            kind: 'curvePlot',
            curves: [
              { fn: (x) => (x - 1) * Math.exp(x), tone: 'accent' },
              { fn: (x) => x * Math.exp(x), tone: 'good' },
            ],
            xMin: -4.5,
            xMax: 1.6,
            xTicks: [-4, 1],
            yTicks: [1, 2],
            fixedYRange: { min: -1.4, max: 3 },
            axisOfSymmetry: { x: -1, label: 'x=−1' },
            textLabels: [
              { x: -0.15, y: 1.5, text: 'f′(x)=x·eˣ', tone: 'good', anchor: 'end' },
              { x: -4.4, y: 0.55, text: 'f(x)=(x−1)·eˣ', tone: 'accent', anchor: 'start' },
            ],
            points: [
              { x: 0, y: -1, label: 'min de f', tone: 'accent', labelPos: 'right' },
              { x: 0, y: 0, label: '', tone: 'good' },
              { x: -1, y: -1 / Math.E, label: 'min de f′', tone: 'good', labelPos: 'right' },
              { x: -1, y: -2 / Math.E, label: 'inflexion', tone: 'accent', labelPos: 'left' },
            ],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption:
              'En vert, le graphique de $f\'(x) = x \\cdot e^x$ ; en orange, celui de $f(x) = (x-1) \\cdot e^x$. ' +
              'À gauche de 0, $f\'$ est sous l\'axe : $f$ décroît. À droite, $f\'$ est au-dessus : $f$ croît. ' +
              '$f\'$ s\'annule en 0 en passant de $-$ à $+$ : minimum de $f$ en $(0\\,;-1)$. Le minimum de $f\'$, ' +
              'en $x = -1$, donne le point d\'inflexion de $f$. À sa droite, $f\'$ monte et $f$ est convexe.',
          },
        },
        { kind: 'subheading', text: "Ce que le graphique de f′ dit, et ce qu'il ne dit pas" },
        {
          kind: 'exempleLibre',
          label: "Exemple résolu — les variations de f lues sur le graphique de f′",
          blocks: [
            {
              kind: 'para',
              text:
                'On ne connaît que le graphique vert, celui de $f\'(x) = x \\cdot e^x$. Que peut-on dire de $f$, ' +
                'sans aucune formule pour $f$ ?',
            },
            {
              kind: 'para',
              text:
                '**Signe de** $f\'$ : la courbe verte est sous l\'axe pour $x < 0$ et au-dessus pour $x > 0$. Donc ' +
                '$f$ est **décroissante** sur $]-\\infty\\,;0]$ et **croissante** sur $[0\\,;+\\infty[$.',
            },
            {
              kind: 'para',
              text:
                "**Zéro de** $f'$ : en $x = 0$, $f'$ s'annule en passant de $-$ à $+$ : " +
                '$f$ admet un **minimum** en $x = 0$.',
            },
            {
              kind: 'para',
              text:
                '**Variations de** $f\'$ : $f\'$ décroît jusqu\'à $x = -1$, puis croît. Donc $f$ est concave sur ' +
                '$]-\\infty\\,;-1]$ et convexe sur $[-1\\,;+\\infty[$, avec un **point d\'inflexion** en $x = -1$.',
            },
            {
              kind: 'para',
              text:
                'Ce que le graphique de $f\'$ ne dit **pas** : la valeur du minimum. Toute fonction $f + c$ a la ' +
                'même dérivée. Il faut un point de $f$ (ici $f(0) = -1$) pour placer la courbe en hauteur.',
            },
          ],
        },
        {
          kind: 'piege',
          text:
            'Le graphique de $f\'$ renseigne sur la **croissance** de $f$, jamais sur son **signe**. Par ' +
            'exemple, $f(x) = e^x - 2$ a une dérivée partout positive, et pourtant $f(0) = -1 < 0$.',
        },
        { kind: 'subheading', text: 'f et f′ côte à côte' },
        {
          kind: 'atelier',
          tag: 'f-fprime-exponentielle-widget',
          label: 'Manipule toi-même — f et f′ côte à côte',
          caption:
            'Déplace le point sur f, avec le curseur ou le doigt sur un graphique. Sa tangente et sa pente ' +
            's\'affichent. Le point de même abscisse sur f′ a cette pente pour ordonnée (hauteur). Vert : f′ ' +
            '> 0 et f croissante ; rouge : f′ < 0 et f décroissante. La dernière fonction, eˣ − 2, reprend ' +
            'le piège ci-dessus.',
        },
        { kind: 'subheading', text: 'Parité et dérivée' },
        {
          kind: 'methode',
          label: 'À retenir',
          items: [
            'Une fonction **paire** a une courbe symétrique par rapport à l\'axe vertical ; une fonction ' +
            '**impaire**, par rapport à l\'origine. Savoir si une fonction est paire ou impaire, c\'est ' +
            'connaître sa **parité**. La dérivée d\'une fonction paire est impaire ; la dérivée d\'une ' +
            'fonction impaire est paire.',
            'Le sens inverse ne marche pas toujours : $f\'(x) = 1$ est paire. Mais $f(x) = x + 1$, qui a ' +
            'cette dérivée, n\'est pas impaire.',
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — parité et dérivée',
          blocks: [
            {
              kind: 'para',
              text:
                'Prends $f$ dérivable sur $\\mathbb{R}$. On montre : si $f$ est paire, $f\'$ est impaire ; si $f$ ' +
                'est impaire, $f\'$ est paire.',
            },
            {
              kind: 'para',
              text:
                '**1)** $f$ **paire.** Pour tout $x$, $f(-x) = f(x)$. Les deux côtés de l\'égalité sont des ' +
                'fonctions de $x$ égales : leurs dérivées sont égales. À gauche, la règle de la chaîne (avec ' +
                '$u(x) = -x$, $u\'(x) = -1$) donne :',
            },
            { kind: 'para', text: "$\\left(f(-x)\\right)' = -f'(-x) \\qquad$ donc $\\qquad -f'(-x) = f'(x)$" },
            {
              kind: 'para',
              text: "Soit $f'(-x) = -f'(x)$ pour tout $x$ : $f'$ est **impaire**.",
            },
            {
              kind: 'para',
              text:
                '**2)** $f$ **impaire.** Pour tout $x$, $f(-x) = -f(x)$. On dérive les deux côtés de la même façon :',
            },
            { kind: 'para', text: "$-f'(-x) = -f'(x) \\qquad$ donc $\\qquad f'(-x) = f'(x)$" },
            {
              kind: 'para',
              text: "$f'$ est **paire**. $\\qquad \\blacksquare$",
            },
          ],
        },
        { kind: 'subheading', text: 'Exemple résolu — parité et dérivée' },
        {
          kind: 'exempleLibre',
          blocks: [
            {
              kind: 'para',
              text:
                "$f(x) = \\dfrac{e^x+e^{-x}}{2}$ (paire) $\\implies$ $f'(x) = \\dfrac{e^x-e^{-x}}{2}$ (impaire)",
            },
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'curvePlot',
            curves: [
              { fn: (x) => (Math.exp(x) + Math.exp(-x)) / 2, tone: 'accent' },
              { fn: (x) => (Math.exp(x) - Math.exp(-x)) / 2, tone: 'faint' },
            ],
            xMin: -2.2,
            xMax: 2.2,
            xTicks: [-2, -1, 1, 2],
            fixedYRange: { min: -4, max: 4.5 },
            points: [{ x: 0, y: 1, label: '(0;1)', tone: 'accent' }],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption: "en accent, f (symétrique par rapport à l'axe y) ; en fané, f′ (symétrique par rapport à l'origine)",
          },
        },
        {
          kind: 'atelier',
          tag: 'parite-derivee-widget',
          label: 'Manipule toi-même — f(x) et f(−x), leurs deux tangentes',
          caption:
            'Fais glisser x : son symétrique −x suit tout seul. Compare les deux pentes affichées : elles ' +
            'sont toujours opposées. C\'est ce que dit « la dérivée d\'une fonction paire est impaire ».',
        },
        {
          kind: 'piege',
          text:
            'Oublier le signe moins en dérivant $e^{-kx}$ change par erreur une fonction impaire en fonction ' +
            'paire ! Applique toujours la règle de la chaîne jusqu\'au bout, signe compris.',
        },
        {
          kind: 'entrainement',
          title: 'Graphique de la dérivée',
          generatorId: '6gen8',
          description: [
            'Associe une fonction exponentielle à sa dérivée à partir de leur graphique. Sers-toi de la ' +
            'parité, du signe et des extremums.',
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 8. Graphique de la dérivée »',
        },
      ],
    },
    {
      id: 'calcul-limites',
      number: 8,
      title: R`Calcul de limites`,
      kicker: R`l'exponentielle domine toute puissance de x ; limite fondamentale en 0 ; règle de L'Hôpital`,
      titreCourt: R`Limites et dominance`,
      partie: R`Dériver et calculer des limites`,
      // Redécoupage du 17/12/2026 (synthèses du manuel) : héritier principal de l'ancien point « limites ».
      anciensIds: ['limites'],
      essentiel: [
        'Dominance ($a > 1$) : $\\lim\\limits_{x \\to +\\infty} \\dfrac{x^n}{a^x} = 0$. Limite fondamentale : $\\lim\\limits_{x \\to 0} \\dfrac{e^x - 1}{x} = 1$.',
        'Règle de L\'Hôpital : pour une forme $\\dfrac{0}{0}$ ou $\\dfrac{\\infty}{\\infty}$, si $\\dfrac{f\'(x)}{g\'(x)}$ tend vers L, alors $\\dfrac{f(x)}{g(x)}$ aussi. Vérifie toujours la forme d\'abord.',
      ],
      enTroisPhrases: [
        R`On calcule des limites où une exponentielle affronte une puissance de $x$.`,
        R`Si $a > 1$, $a^x$ l'emporte toujours : $\dfrac{x^n}{a^x}$ tend vers 0 en $+\infty$.`,
        R`Pour une forme $\dfrac{0}{0}$ ou $\dfrac{\infty}{\infty}$, la règle de L'Hôpital utilise le quotient des dérivées.`,
      ],
      cartes: [
        { question: '$\\lim\\limits_{x \\to +\\infty} (2^x - x^{1000})$ ?', reponse: '$+\\infty$ : l\'exponentielle finit toujours par l\'emporter.' },
        { question: '$\\lim\\limits_{x \\to +\\infty} x^2 \\cdot e^{-x}$ ?', reponse: '$x^2 \\cdot e^{-x} = \\dfrac{x^2}{e^x} \\to 0$, par dominance.' },
        { question: '$\\lim\\limits_{x \\to 0} \\dfrac{\\sin(4x)}{e^{2x} - 1}$ ?', reponse: 'Forme $\\dfrac{0}{0}$ ; L\'Hôpital : $\\dfrac{4\\cos(4x)}{2e^{2x}} \\to 2$.' },
      ],
      origineCartes: ['limites:0', 'limites:1', 'derivee:2'],
      origineBlocs: ['limites:0', null, 'limites:20', 'limites:21', 'limites:22', 'limites:23', 'limites:24', 'limites:25', 'limites:26', 'limites:27', 'limites:28', 'limites:29', 'limites:30', 'derivee:28', 'derivee:29', 'derivee:30', 'derivee:31', 'derivee:32', 'derivee:33', 'derivee:34', 'derivee:35', 'derivee:36', 'derivee:37', 'derivee:38', 'limites:31', 'limites:32'],
      blocks: [
        { kind: 'video', title: 'Calcul de limites', youtubeId: '6s2MCrsEoTw' },
        {
          kind: 'para',
          text: R`Le point [[#courbe-exponentielle]] donne les limites de $a^x$ en $-\infty$ et en $+\infty$. Ce point traite des cas plus difficiles : une exponentielle face à une puissance de $x$, et les quotients où le calcul direct ne conclut pas. La dérivée (point [[#deriver-exponentielle]]) sert à démontrer ces règles.`,
        },
        { kind: 'subheading', text: 'La règle de dominance' },
        {
          kind: 'intuition',
          label: 'Ce que tu sais déjà, et ce qui change',
          text:
            'Une fonction du premier degré grandit toujours **du même pas** : chaque unité de x ajoute la ' +
            'même valeur. Une fonction exponentielle, elle, grandit d\'un pas qui **grossit lui-même** à ' +
            'chaque fois. En effet, ce pas est multiplié par un facteur constant, au lieu d\'être additionné. ' +
            'Au début, un polynôme comme $x^{1000}$ peut sembler beaucoup plus grand. Mais l\'écart entre ' +
            'deux valeurs d\'une exponentielle grandit sans fin, plus vite que celui d\'un polynôme. Tôt ou ' +
            'tard, l\'exponentielle rattrape et dépasse n\'importe quel polynôme, même très grand au départ. ' +
            'On dit que l\'exponentielle **domine** le polynôme : c\'est la **dominance**.',
        },
        {
          kind: 'historique',
          titre: "La légende qui a fait comprendre la puissance de l'exponentielle",
          text:
            'Une vieille légende, sans doute inventée, raconte l\'histoire d\'un roi indien. Il voulut ' +
            'récompenser l\'inventeur du jeu d\'échecs et lui demanda ce qu\'il souhaitait. Le sage demanda une ' +
            'récompense qui semblait modeste. Un grain de riz sur la première case de l\'échiquier, deux sur ' +
            'la deuxième, quatre sur la troisième… Et ainsi de suite, en doublant à chaque case, pour les 64 ' +
            'cases. Le roi, amusé par une demande qui lui semblait minuscule, accepta aussitôt. Puis il ' +
            'découvrit que la dernière case à elle seule demandait $2^{63}$ grains de riz. C\'est bien plus ' +
            'de riz que l\'humanité n\'en a jamais produit. Cette histoire montre ce que tu es en train ' +
            'd\'apprendre. Une croissance exponentielle part lentement, presque sans se voir, puis explose ' +
            'bien au-delà de ce qu\'on imagine.',
        },
        {
          kind: 'methode',
          label: 'À retenir',
          items: [
            'Pour toute base $a > 1$, l\'exponentielle $a^x$ finit **toujours** par l\'emporter sur n\'importe ' +
            'quelle puissance de $x$. C\'est vrai même avec un très grand degré (l\'exposant) ou un très grand ' +
            'coefficient (le nombre devant) :',
            "$\\displaystyle\\lim_{x \\to +\\infty} \\dfrac{x^n}{a^x} = 0 \\quad$ pour tout entier $n$",
            'Du côté de $-\\infty$, la même dominance donne, en posant $x = -u$ (donc $u \\to +\\infty$) : $x^n ' +
            '\\cdot a^x = \\dfrac{(-u)^n}{a^u}$, d\'où $\\displaystyle\\lim_{x \\to -\\infty} x^n \\cdot a^x = 0$.',
            'Cette règle est **démontrée** plus bas dans ce point (« Retour aux limites »), grâce à la dérivée de $a^x$ (point [[#deriver-exponentielle]]).',
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            // eˣ = x³ : croisements calculés par dichotomie, x ≈ 1,857 (y ≈ 6,41) et x ≈ 4,536 (y ≈ 93,3).
            kind: 'curvePlot',
            curves: [
              { fn: (x) => x * x * x, tone: 'faint' },
              { fn: Math.exp, tone: 'accent' },
            ],
            xMin: -0.4,
            xMax: 5.3,
            xTicks: [1.857, 3, 4.536],
            xTickLabels: { 1.857: '1,86', 4.536: '4,54' },
            yTicks: [50, 100, 150],
            fixedYRange: { min: -10, max: 175 },
            textLabels: [
              { x: 3.05, y: 45, text: 'x³', tone: 'faint', anchor: 'start' },
              { x: 2.75, y: 10, text: 'eˣ', tone: 'accent', anchor: 'start' },
              { x: 4.85, y: 150, text: 'eˣ repasse devant', tone: 'accent', anchor: 'end' },
            ],
            points: [
              { x: 1.857, y: Math.exp(1.857), label: '', tone: 'good' },
              { x: 4.536, y: Math.exp(4.536), label: '', tone: 'good' },
            ],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption:
              'En accent, $e^x$ ; en fané, $x^3$. Entre $x \\approx 1{,}86$ et $x \\approx 4{,}54$, le polynôme ' +
              'est devant (par exemple $3^3 = 27 > e^3 \\approx 20$). Mais à partir de $x \\approx 4{,}54$, ' +
              'l\'exponentielle le dépasse pour de bon : $e^5 \\approx 148 > 5^3 = 125$.',
          },
        },
        {
          kind: 'atelier',
          tag: 'rattrapage-exponentielle-widget',
          label: 'Manipule toi-même — le rattrapage : aˣ contre xⁿ',
          caption:
            'Choisis la base a et l\'exposant n. Les points verts marquent les croisements. Le plus à droite ' +
            'est le dernier dépassement : à partir de lui, aˣ reste au-dessus de xⁿ. En échelle ' +
            'logarithmique, aˣ devient une droite et le rattrapage reste visible même quand il arrive très ' +
            'loin. La fenêtre ne change que par les sélecteurs, jamais par a ou n.',
        },
        {
          kind: 'piege',
          text:
            '$\\displaystyle\\lim_{x \\to +\\infty} (2^x - x^{1000}) = +\\infty$, **pas** $-\\infty$ ! Même avec ' +
            'un exposant énorme dans le polynôme, l\'exponentielle finit toujours par gagner. Le signe devant ' +
            'le terme polynomial ne change jamais la conclusion.',
        },
        {
          kind: 'exemple',
          badge: 'forme ∞ · 0',
          formula: '$\\displaystyle\\lim_{x \\to +\\infty} x^2 \\cdot e^{-x}$',
          steps: [
            {
              tag: 'réécrire en quotient pour faire apparaître la dominance',
              text: '$x^2 \\cdot e^{-x} = \\dfrac{x^2}{e^x}$',
            },
            {
              tag: 'les deux limites, forme indéterminée ∞⁄∞',
              text: '$\\displaystyle\\lim_{x \\to +\\infty} x^2 = +\\infty \\quad$ et $\\quad \\displaystyle\\lim_{x \\to +\\infty} e^x = +\\infty$',
            },
          ],
          result: { tag: 'eˣ domine : résultat', text: '$\\displaystyle\\lim_{x \\to +\\infty} \\dfrac{x^2}{e^x} = 0$' },
        },
        { kind: 'subheading', text: 'La limite fondamentale en 0' },
        {
          kind: 'definition',
          label: 'À retenir',
          items: [
            '$\\displaystyle\\lim_{x \\to 0} \\dfrac{e^x - 1}{x} = 1$',
            'Cette limite, c\'est en fait le nombre dérivé de $e^x$ en 0 : la pente de sa tangente en 0. Elle ' +
            'est démontrée plus bas dans ce point, avec sa version pour n\'importe quelle base $a$ : ' +
            '$\\displaystyle\\lim_{x \\to 0} \\dfrac{a^x - 1}{x} = \\ln(a)$.',
          ],
        },
        {
          kind: 'para',
          text:
            'On parle de **forme indéterminée** quand le calcul direct ne permet pas de conclure, comme ' +
            '$\\dfrac{0}{0}$ ou $\\dfrac{\\infty}{\\infty}$. Certaines de ces formes ne se ramènent ni à la ' +
            'dominance ni à cette limite de référence. La fin de ce point donne pour elles un outil général, qui ' +
            'utilise les dérivées : la **règle de L\'Hôpital**.',
        },
        { kind: 'subheading', text: 'Retour aux limites : ce que la dérivée permet de démontrer' },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — la limite fondamentale en 0',
          blocks: [
            {
              kind: 'para',
              text:
                'Prends $a \\in \\mathbb{R}_0^+$. On montre que $\\displaystyle\\lim_{x \\to 0} \\dfrac{a^x - 1}{x} = ' +
                '\\ln(a)$. Puis on en déduit $\\displaystyle\\lim_{x \\to 0} \\dfrac{e^x - 1}{x} = 1$.',
            },
            {
              kind: 'para',
              text:
                "**Étape 1.** Avec $f(x) = a^x$ et $a^0 = 1$, le quotient est un taux " +
                "d'accroissement de $f$ entre 0 et $x$ :",
            },
            { kind: 'para', text: '$\\dfrac{a^x - 1}{x} = \\dfrac{a^x - a^0}{x - 0} = \\dfrac{f(x) - f(0)}{x - 0}$' },
            {
              kind: 'para',
              text:
                '**Étape 2.** $f$ est dérivable en 0 (théorème admis au point [[#deriver-exponentielle]]). Ce taux tend donc vers le ' +
                'nombre dérivé $f\'(0)$, qui est par définition $\\ln(a)$.',
            },
            {
              kind: 'para',
              text:
                "**Étape 3.** Pour $a = e$, $\\ln(e) = 1$ : " +
                "$\\displaystyle\\lim_{x \\to 0} \\dfrac{e^x - 1}{x} = 1. \\qquad \\blacksquare$",
            },
            {
              kind: 'para',
              text:
                'Avec $u = kx$ ($k \\neq 0$), on obtient aussi $\\dfrac{e^{kx} - 1}{x} = k \\cdot \\dfrac{e^{u} - ' +
                '1}{u}$, qui tend vers $k$. Par exemple, $\\displaystyle\\lim_{x \\to 0} \\dfrac{e^{3x} - 1}{2x} = ' +
                '\\dfrac{3}{2}$.',
            },
          ],
        },
        {
          kind: 'exempleLibre',
          label: "Démonstration — l'exponentielle domine toute puissance de x",
          blocks: [
            {
              kind: 'para',
              text:
                'Prends $a > 1$ et $n$ un entier naturel. On montre que $\\displaystyle\\lim_{x \\to +\\infty} ' +
                '\\dfrac{x^n}{a^x} = 0$ : c\'est la règle de dominance, au début de ce point. On note $c = \\ln(a)$. Ce nombre ' +
                'est strictement positif, par la démonstration du signe de $\\ln(a)$ (point [[#deriver-exponentielle]]).',
            },
            {
              kind: 'para',
              text:
                '**Étape 1 — un nombre plus petit que** $a^x$. Sur $[0\\,;+\\infty[$, on étudie $g(x) = a^x - ' +
                '\\dfrac{c^2 x^2}{2}$. On dérive deux fois :',
            },
            { kind: 'para', text: "$g'(x) = c \\cdot a^x - c^2 x \\qquad g''(x) = c^2 \\cdot a^x - c^2 = c^2\\left(a^x - 1\\right)$" },
            {
              kind: 'para',
              text:
                'Pour $x > 0$, $a^x > 1$, donc $g\'\'(x) > 0$ : $g\'$ est strictement croissante sur ' +
                '$[0\\,;+\\infty[$. Comme $g\'(0) = c > 0$, $g\'$ reste strictement positive : $g$ est strictement ' +
                'croissante. Comme $g(0) = 1 > 0$, $g$ reste strictement positive. Donc, pour tout $x > 0$ :',
            },
            { kind: 'para', text: '$a^x > \\dfrac{c^2 x^2}{2}$' },
            {
              kind: 'para',
              text: '**Étape 2 — le cas** $n = 1$. Pour $x > 0$, l\'inégalité de l\'étape 1 donne :',
            },
            { kind: 'para', text: '$0 < \\dfrac{x}{a^x} < \\dfrac{x}{\\frac{c^2 x^2}{2}} = \\dfrac{2}{c^2 x}$' },
            {
              kind: 'para',
              text:
                'Le côté droit tend vers 0 quand $x \\to +\\infty$. Par le théorème des gendarmes, $\\dfrac{x}{a^x} ' +
                '\\to 0$.',
            },
            {
              kind: 'para',
              text:
                '**Étape 3 — un entier** $n \\ge 1$ **, n\'importe lequel.** Par la règle **(4)**, $a^x = ' +
                '\\left(a^{x/n}\\right)^n$. Donc, en posant $u = \\dfrac{x}{n}$ :',
            },
            {
              kind: 'para',
              text:
                "$\\dfrac{x^n}{a^x} = \\left(\\dfrac{x}{a^{x/n}}\\right)^n = " +
                '\\left(n \\cdot \\dfrac{u}{a^{u}}\\right)^n$',
            },
            {
              kind: 'para',
              text:
                'Quand $x \\to +\\infty$, $u \\to +\\infty$ et $\\dfrac{u}{a^u} \\to 0$ par l\'étape 2. La parenthèse ' +
                'tend vers 0, sa puissance $n$-ième aussi. (Pour $n = 0$, $\\dfrac{1}{a^x} \\to 0$ directement.) ' +
                '$\\qquad \\blacksquare$',
            },
          ],
        },
        { kind: 'subheading', text: "Lever une forme indéterminée avec les dérivées : la règle de L'Hôpital" },
        {
          kind: 'intuition',
          label: 'Pourquoi le quotient des dérivées ?',
          text:
            'Si $f(a) = g(a) = 0$, près de $a$ chaque courbe se confond presque avec sa tangente : $f(x) ' +
            '\\approx f\'(a)(x-a)$ et $g(x) \\approx g\'(a)(x-a)$. Le facteur $(x-a)$, qui tend vers 0 en haut ' +
            'comme en bas, se simplifie. Il reste $\\dfrac{f(x)}{g(x)} \\approx \\dfrac{f\'(a)}{g\'(a)}$. La ' +
            'règle de L\'Hôpital rend cette idée rigoureuse, avec des conditions précises.',
        },
        {
          kind: 'definition',
          label: "Théorème admis — règle de L'Hôpital",
          items: [
            'Prends $f$ et $g$ deux fonctions **dérivables au voisinage de** $a$ . Cela veut dire : sur un ' +
            'intervalle ouvert contenant $a$, sauf peut-être en $a$ lui-même. On demande aussi $g\'(x) \\neq ' +
            '0$ pour tout $x \\neq a$ de ce voisinage. Si les deux conditions suivantes sont remplies :',
            '**(1)** $\\dfrac{f(x)}{g(x)}$ est une **forme indéterminée** en $a$. Soit $f(x) \\to 0$ et $g(x) ' +
            '\\to 0$ (forme $\\dfrac{0}{0}$), soit $f(x)$ et $g(x)$ tendent vers l\'infini (forme ' +
            '$\\dfrac{\\infty}{\\infty}$) ;',
            "**(2)** la limite du quotient des dérivées **existe** : " +
              "$\\displaystyle\\lim_{x \\to a} \\dfrac{f'(x)}{g'(x)} = L$, avec $L$ réel, " +
              '$+\\infty$ ou $-\\infty$ ;',
            "alors $\\displaystyle\\lim_{x \\to a} \\dfrac{f(x)}{g(x)} = L$.",
            'Le théorème reste vrai pour une limite à gauche ou à droite, et pour $a = +\\infty$ ou $a = ' +
            '-\\infty$. Il est admis : sa démonstration va plus loin que ce cours.',
          ],
        },
        {
          kind: 'exemple',
          badge: 'forme 0⁄0 — règle de L’Hôpital',
          formula: '$\\displaystyle\\lim_{x \\to 0} \\dfrac{\\sin(4x)}{e^{2x} - 1}$',
          steps: [
            {
              tag: 'reconnaître la forme',
              text: '$\\sin(4 \\cdot 0) = 0$ et $e^{0} - 1 = 0$ : forme indéterminée $\\dfrac{0}{0}$',
            },
            {
              tag: 'vérifier les conditions',
              text:
                "$f(x) = \\sin(4x)$ et $g(x) = e^{2x} - 1$ sont dérivables sur $\\mathbb{R}$, et " +
                "$g'(x) = 2e^{2x} \\neq 0$",
            },
            {
              tag: 'limite du quotient des dérivées',
              text:
                "$\\dfrac{f'(x)}{g'(x)} = \\dfrac{4\\cos(4x)}{2e^{2x}} \\to \\dfrac{4 \\cdot 1}{2 \\cdot 1} = 2$",
            },
          ],
          result: { tag: "la règle de L'Hôpital conclut", text: '$\\displaystyle\\lim_{x \\to 0} \\dfrac{\\sin(4x)}{e^{2x} - 1} = 2$' },
        },
        {
          kind: 'exemple',
          badge: 'deux applications successives',
          formula: '$\\displaystyle\\lim_{x \\to 0} \\dfrac{e^{x} - 1 - x}{x^2}$',
          steps: [
            {
              tag: 'reconnaître la forme',
              text: '$e^0 - 1 - 0 = 0$ et $0^2 = 0$ : forme $\\dfrac{0}{0}$',
            },
            {
              tag: 'premier quotient des dérivées',
              text: "$\\dfrac{e^x - 1}{2x}$ : encore une forme $\\dfrac{0}{0}$, la règle ne conclut pas encore",
            },
            {
              tag: 'on applique la règle à ce quotient',
              text: "$\\dfrac{(e^x - 1)'}{(2x)'} = \\dfrac{e^x}{2} \\to \\dfrac{1}{2}$, et $(2x)' = 2 \\neq 0$",
            },
            {
              tag: 'on remonte',
              text:
                '$\\dfrac{e^x - 1}{2x} \\to \\dfrac{1}{2}$ (la limite fondamentale le donne aussi), donc la ' +
                'condition (2) est remplie pour le quotient de départ',
            },
          ],
          result: { tag: 'résultat', text: '$\\displaystyle\\lim_{x \\to 0} \\dfrac{e^{x} - 1 - x}{x^2} = \\dfrac{1}{2}$' },
        },
        {
          kind: 'piege',
          label: "Piège — la règle hors d'une forme indéterminée",
          text:
            'Avant de dériver, **vérifie toujours la forme**. Pour $\\displaystyle\\lim_{x \\to 0} \\dfrac{e^x + ' +
            '1}{x + 1}$, le remplacement direct donne $\\dfrac{2}{1} = 2$ : ce n\'est pas une forme ' +
            'indéterminée. Dériver quand même donnerait $\\dfrac{e^x}{1} \\to 1$, un résultat **faux**.',
        },
        {
          kind: 'attention',
          text:
            'La condition (2) compte aussi : si le quotient des dérivées n\'a pas de limite, la règle ne dit ' +
            'rien. Par exemple, $\\dfrac{x + \\sin x}{x} = 1 + \\dfrac{\\sin x}{x}$ tend vers 1 en $+\\infty$. ' +
            'Pourtant, $\\dfrac{1 + \\cos x}{1}$ n\'a pas de limite.',
        },
        {
          kind: 'methode',
          label: "Quelle méthode pour une limite ? L'Hôpital ou croissances comparées",
          items: [
            '**Remplace d\'abord** : si le résultat n\'est pas une forme indéterminée, c\'est fini. Aucune ' +
            'règle à appliquer.',
            '**Exponentielle contre polynôme** (formes $\\dfrac{\\infty}{\\infty}$ ou $0 \\cdot \\infty$, en ' +
            '$\\pm\\infty$) . Les **croissances comparées** du début de ce point donnent la limite tout de suite. On ' +
            'appelle ainsi la règle de dominance. L\'Hôpital y arrive aussi, mais en dérivant $n$ fois ' +
            '$\\dfrac{x^n}{e^x}$ : c\'est plus long, et inutile.',
            "**Forme** $\\dfrac{e^{u} - 1}{u}$ **avec** $u \\to 0$ : la **limite fondamentale** " +
              'suffit.',
            '**Sinon**, pour une forme $\\dfrac{0}{0}$ ou $\\dfrac{\\infty}{\\infty}$ : utilise la **règle de ' +
            'L\'Hôpital**. Vérifie ses conditions : dérivabilité, $g\' \\neq 0$, limite du quotient des ' +
            'dérivées. Une forme $0 \\cdot \\infty$ se réécrit d\'abord en quotient.',
          ],
        },
        {
          kind: 'entrainement',
          title: 'Calcul de limites',
          generatorId: '6gen6',
          description: [
            'Calcule des limites de fonctions exponentielles. Joue d\'abord avec la position de la base par ' +
            'rapport à 1. Puis utilise la règle de dominance sur tout polynôme. Certaines limites demandent ' +
            'la règle de L\'Hôpital, vue à la fin de ce point.',
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 6. Calcul de limites »',
        },
        {
          kind: 'entrainement',
          title: 'Limites de référence et croissances comparées',
          generatorId: '6gen145',
          description: [
            'Reconnais la forme : 0⁄0, ∞⁄∞, 0·∞, ∞ − ∞… ou pas indéterminée du tout. Choisis la limite de ' +
            'référence qui conclut. Par exemple : (eᵘ − 1) / u → 1, (aˣ − 1) / x → ln a, xⁿ⁄aˣ → 0 en +∞, ' +
            'xⁿ·aˣ → 0 en −∞. Puis donne la valeur exacte de la limite.',
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 145. Limites de référence et croissances comparées »',
        },
      ],
    },
    {
      id: 'equations',
      number: 9,
      title: 'Résoudre une équation exponentielle',
      kicker: 'même base d\'abord, substitution ensuite',
      titreCourt: 'Équations exponentielles',
      partie: 'Résoudre des équations et des inéquations',
      essentiel: [
        'Même base : $a^x = a^y \\iff x = y$ (pour $a > 0$, $a \\neq 1$). En effet, une exponentielle est ' +
        'injective : deux nombres différents ont deux images différentes.',
        'Substitution : si $a^x$ et son carré apparaissent, pose $t = a^x$ ; rejette toute racine $t \\le 0$.',
        'Une somme de quantités strictement positives ne vaut jamais 0. Ainsi, $5 \\cdot 2^x + 3 = 0$ n\'a ' +
        'aucune solution.',
      ],
      enTroisPhrases: [
        'On résout une équation où l\'inconnue est dans un exposant.',
        'Avec la même base : $a^x = a^y$ donne $x = y$.',
        'Si $a^x$ et son carré apparaissent, pose $t = a^x$ et rejette toute racine $t \\le 0$.',
      ],
      cartes: [
        { question: 'Résous $3^{2x-1} = 3^5$.', reponse: '$2x - 1 = 5$, donc $x = 3$.' },
        { question: 'Résous $4^x - 3 \\cdot 2^x + 2 = 0$.', reponse: 'Avec $t = 2^x$ : $t = 1$ ou $t = 2$, donc $x = 0$ ou $x = 1$.' },
        { question: 'Résous $5^{4t^2} = 5^{3t+1}$.', reponse: '$4t^2 - 3t - 1 = 0$ : $t = 1$ ou $t = -\\dfrac{1}{4}$.' },
        { question: 'Avec $t = 2^x$, on trouve $t = -3$ : que faire ?', reponse: 'Rejeter cette racine : $2^x > 0$, aucun x réel ne convient.' },
      ],
      blocks: [
        { kind: 'video', title: 'Résoudre une équation exponentielle', youtubeId: 'n7QfEIp463w' },
        {
          kind: 'methode',
          label: 'Méthode 1 — même base',
          items: [
            'Une exponentielle de base fixée est **injective** : deux nombres différents ont toujours deux ' +
            'images différentes. Donc $a^u = a^v$ équivaut à $u = v$. Pas besoin de logarithme !',
          ],
        },
        {
          kind: 'definition',
          label: "Principe d'équivalence — égalité de deux images par une exponentielle",
          items: [
            "$\\forall a \\in \\mathbb{R}_0^+ \\setminus \\{1\\}, \\forall x,y \\in \\mathbb{R} : " +
              '\\quad a^x = a^y \\iff x = y$',
          ],
        },
        {
          kind: 'exempleLibre',
          label: "Démonstration — principe d'équivalence",
          blocks: [
            {
              kind: 'para',
              text:
                'Prends $a \\in \\mathbb{R}_0^+ \\setminus \\{1\\}$ et $x,y \\in \\mathbb{R}$. C\'est une ' +
                '**équivalence** (« si et seulement si ») : il faut démontrer les deux implications séparément, ' +
                'dans un sens puis dans l\'autre.',
            },
            {
              kind: 'para',
              text:
                '**1) Sens** $\\implies$ : de $a^x = a^y$ vers $x = y$. C\'est le sens utile en pratique : celui ' +
                'qui te permet de « supprimer les deux bases » dans une équation.',
            },
            {
              kind: 'para',
              text:
                'Le point [[#deriver-exponentielle]] a démontré que $\\exp_a$ est **strictement monotone** : elle va toujours dans le même ' +
                'sens. Elle est strictement croissante si $a > 1$, et strictement décroissante si $0 < a < 1$. ' +
                'Comme $a = 1$ est exclu, ce sont bien les deux seuls cas possibles.',
            },
            {
              kind: 'para',
              text:
                'Or une fonction strictement monotone ne prend **jamais deux fois la même valeur**. Prends deux ' +
                'réels **distincts** (différents) $x$ et $y$. Quitte à échanger leurs noms, on peut supposer $x ' +
                '< y$. Alors :',
            },
            {
              kind: 'list',
              items: [
                "si $a > 1$, la stricte croissance donne $a^x < a^y$ ;",
                'si $0 < a < 1$, la stricte décroissance donne $a^x > a^y$.',
              ],
            },
            {
              kind: 'para',
              text:
                'Dans les deux cas, $a^x \\neq a^y$. Deux réels différents ne peuvent donc jamais avoir la même ' +
                'image par $\\exp_a$. C\'est exactement ça, être **injective**.',
            },
            {
              kind: 'para',
              text:
                'On vient de démontrer la **contraposée** de ce qui est demandé : $x \\neq y \\implies a^x \\neq ' +
                'a^y$. La contraposée de « si A, alors B » est « si pas B, alors pas A ». Une implication et sa ' +
                'contraposée disent la même chose. Donc on a bien $a^x = a^y \\implies x = y$.',
            },
            {
              kind: 'para',
              text:
                '**2) Sens** $\\impliedby$ : de $x = y$ vers $a^x = a^y$. C\'est évident : $\\exp_a$ est une ' +
                '**fonction**, elle associe une seule image à chaque antécédent (chaque nombre de départ). Deux ' +
                'écritures du même nombre ont donc forcément la même image. $\\qquad \\blacksquare$',
            },
            {
              kind: 'para',
              text:
                'La condition $a \\neq 1$ est **indispensable**, et seulement pour le sens $\\implies$. Avec $a = ' +
                '1$, en effet, $1^x = 1^y = 1$ pour tous $x$ et $y$. L\'égalité des images est toujours vraie : ' +
                'elle n\'apprend donc rien sur les exposants.',
            },
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'curvePlot',
            curves: [{ fn: (x) => Math.pow(2, x), tone: 'accent' }],
            xMin: -1,
            xMax: 4.2,
            xTicks: [1, 2, 3, 4],
            fixedYRange: { min: -1, max: 11 },
            axisOfSymmetry: { x: 3, label: 'x=3' },
            testLine: { y: 8, points: [{ x: 3 }] },
            textLabels: [
              { x: -0.9, y: 8.5, text: 'y=8', tone: 'faint', anchor: 'start' },
              { x: 2.3, y: 9.6, text: 'y=2ˣ', tone: 'accent', anchor: 'end' },
            ],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption:
              'Lecture graphique de l\'injectivité. Résoudre 2ˣ = 8, c\'est chercher les abscisses où la courbe ' +
              'rencontre la droite horizontale y = 8. Comme 2ˣ est strictement croissante, elle ne coupe cette ' +
              'droite qu\'une fois. Il y a donc au plus une solution. Et comme 8 = 2³, c\'est x = 3. Toute ' +
              'horizontale y = k avec k > 0 donnerait de même exactement un point.',
          },
        },
        {
          kind: 'exemple',
          formula: '$3^{2x-1} = 3^5$',
          steps: [],
          result: { tag: 'résultat', text: '$2x-1 = 5 \\implies x = 3$' },
        },
        {
          kind: 'exemple',
          badge: 'exposant du second degré',
          formula: '$5^{4t^2} = 5^{3t+1}$',
          steps: [
            { tag: 'même base', text: '$4t^2 = 3t+1 \\implies 4t^2-3t-1=0$' },
            { tag: 'discriminant', text: '$\\Delta = 9+16=25$' },
          ],
          result: { tag: 'résultat', text: '$t = \\dfrac{3+5}{8} = 1$ ou $t = \\dfrac{3-5}{8} = -\\dfrac{1}{4}$' },
        },
        {
          kind: 'methode',
          label: 'Méthode 2 — substitution',
          items: [
            'Quand l\'équation fait apparaître $a^x$ et son carré, pose $t = a^x$. Cette **substitution** ' +
            '(remplacer une expression par une nouvelle lettre) donne une équation du second degré en $t$.',
          ],
        },
        {
          kind: 'exemple',
          formula: '$4^x - 3 \\cdot 2^x + 2 = 0$',
          steps: [
            { tag: 'reconnaître le carré', text: '$4^x = \\left(2^2\\right)^x = \\left(2^x\\right)^2$ (règle (4))' },
            { tag: 'substitution t = 2ˣ (donc t > 0)', text: '$t^2-3t+2=0 \\implies (t-1)(t-2)=0 \\implies t=1$ ou $t=2$' },
            { tag: 'les deux racines sont strictement positives, donc valides', text: '$2^x = 1 = 2^0$ ou $2^x = 2 = 2^1$' },
          ],
          result: { tag: 'même base : on identifie les exposants', text: '$x=0$ ou $x=1$' },
        },
        {
          kind: 'piege',
          text:
            'Une racine $t$ négative ou nulle doit toujours être **rejetée** ! En effet, $a^x$ est ' +
            'strictement positif. Donc $t \\le 0$ ne correspond à aucun $x$ réel.',
        },
        {
          kind: 'astuce',
          label: "💡 Reconnaître l'impossible",
          text: '$5 \\cdot 2^x + 3 = 0$ n\'a aucune solution : une somme de quantités strictement positives ne ' +
            'peut jamais valoir 0 !',
        },
        {
          kind: 'entrainement',
          title: 'Équations exponentielles',
          generatorId: '6gen9',
          description: [
            'Résous une équation exponentielle en rendant les bases égales ou par substitution. Rejette les ' +
            'racines qui ne conviennent pas, s\'il y en a.',
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 9. Équations exponentielles »',
        },
        {
          kind: 'exemple',
          badge: 'le côté droit à réécrire',
          formula: R`$4^{x-1} = \dfrac{\sqrt{2}}{8}$`,
          steps: [
            { tag: 'tout écrire avec la base 2', text: R`$4^{x-1} = \left(2^2\right)^{x-1} = 2^{2x-2}$ et $\dfrac{\sqrt{2}}{8} = \dfrac{2^{1/2}}{2^3} = 2^{-5/2}$` },
            { tag: 'même base : on égale les exposants', text: R`$2x - 2 = -\dfrac{5}{2}$` },
            { tag: 'résoudre', text: R`$2x = -\dfrac{1}{2}$` },
          ],
          result: { tag: 'résultat', text: R`$x = -\dfrac{1}{4}$, soit $S = \left\{-\dfrac{1}{4}\right\}$` },
        },
        {
          kind: 'exemple',
          badge: 'une puissance en évidence',
          formula: R`$2^{x+3} - 2^{x} = 56$`,
          steps: [
            { tag: 'règle (1) : faire apparaître 2ˣ', text: R`$2^{x+3} = 2^x \cdot 2^3 = 8 \cdot 2^x$` },
            { tag: 'mettre 2ˣ en évidence', text: R`$8 \cdot 2^x - 2^x = 7 \cdot 2^x = 56$` },
            { tag: 'isoler la puissance', text: R`$2^x = 8 = 2^3$` },
          ],
          result: { tag: 'même base : on égale les exposants', text: R`$x = 3$, soit $S = \{3\}$` },
        },
      ],
    },
    {
      id: 'inequations',
      number: 10,
      title: 'Résoudre une inéquation exponentielle',
      kicker: 'le sens du comparateur dépend de la base',
      titreCourt: 'Inéquations exponentielles',
      partie: 'Résoudre des équations et des inéquations',
      essentiel: [
        'Si $a > 1$, l\'inégalité sur les exposants garde le même sens. Si $0 < a < 1$, il faut ' +
        '**inverser** le comparateur.',
        '$e \\approx 2{,}718 > 1$ : une inéquation en $e^{\\ldots}$ garde toujours son comparateur.',
        'Une quantité strictement positive n\'est jamais plus petite ou égale à un nombre négatif : S = ' +
        '∅, sans calcul.',
      ],
      enTroisPhrases: [
        'On résout une inéquation où l\'inconnue est dans un exposant.',
        'Si $a > 1$, le sens de l\'inégalité reste le même ; si $0 < a < 1$, il faut l\'**inverser**.',
        'Comme $e > 1$, une inéquation en $e^{\\ldots}$ garde toujours son sens.',
      ],
      cartes: [
        { question: 'Résous $2^{x-1} \\ge 8$.', reponse: '$8 = 2^3$, donc $x - 1 \\ge 3$ et $x \\ge 4$.' },
        { question: 'Résous $(1/2)^x < 8$.', reponse: '$8 = (1/2)^{-3}$ et la base est entre 0 et 1 : $x > -3$.' },
        { question: 'Résous $e^{4t-2} < e^{6t-5}$.', reponse: '$4t - 2 < 6t - 5$, donc $t > \\dfrac{3}{2}$.' },
        { question: '$0{,}315^{x^2} < 0{,}315^{2x+3}$ : quelle inéquation sur les exposants ?', reponse: '$x^2 > 2x + 3$, sens inversé : $S = ]-\\infty\\,;\\,-1[ \\cup ]3\\,;\\,+\\infty[$.' },
      ],
      blocks: [
        { kind: 'video', title: 'Résoudre une inéquation exponentielle', youtubeId: 'KEfl8oqQJMg' },
        {
          kind: 'piege',
          label: 'Piège central du chapitre',
          text:
            'Une **inéquation** est une inégalité qui contient une inconnue. Si $a > 1$, l\'inégalité sur les ' +
            'exposants garde le même sens. Si $0 < a < 1$, il faut **inverser** le comparateur (le signe ' +
            'd\'inégalité) ! C\'est pareil pour toute fonction strictement décroissante.',
        },
        {
          kind: 'featureTable',
          headers: ['Base a', 'aᵘ ≥ aᵛ équivaut à'],
          rows: [
            ['a > 1', 'u ≥ v'],
            ['0 < a < 1', 'u ≤ v (inversé)'],
          ],
        },
        {
          kind: 'exemple',
          badge: 'base 2 > 1',
          formula: '$2^{x-1} \\ge 8 = 2^3$',
          steps: [],
          result: { tag: 'résultat', text: '$x-1 \\ge 3 \\implies x \\ge 4$' },
        },
        {
          kind: 'exemple',
          badge: 'base 1⁄2, entre 0 et 1',
          formula: '$(1/2)^x < (1/2)^{-3} = 8$',
          steps: [],
          result: { tag: 'base 1⁄2 < 1 : on inverse le comparateur', text: '$x > -3$' },
        },
        {
          kind: 'definition',
          label: "Principes d'équivalence — inégalité de deux images par une exponentielle",
          items: [
            'Les huit cas se rangent en deux colonnes, selon la position de $a$ par rapport à 1. Pour tous ' +
            '$x, y \\in \\mathbb{R}$ :',
            "**Si** $0 < a < 1$ **(le sens s'inverse) :** **(a)** $a^x < a^y \\iff x > y$ ; " +
              '**(b)** $a^x \\le a^y \\iff x \\ge y$ ; **(c)** $a^x > a^y \\iff x < y$ ; ' +
              '**(d)** $a^x \\ge a^y \\iff x \\le y$.',
            "**Si** $a > 1$ **(le sens est conservé) :** **(e)** $a^x < a^y \\iff x < y$ ; " +
              '**(f)** $a^x \\le a^y \\iff x \\le y$ ; **(g)** $a^x > a^y \\iff x > y$ ; ' +
              '**(h)** $a^x \\ge a^y \\iff x \\ge y$.',
          ],
        },
        {
          kind: 'featureTable',
          headers: ['', '0 < a < 1', 'a > 1'],
          rows: [
            ['aˣ < aʸ', 'x > y  (a)', 'x < y  (e)'],
            ['aˣ ≤ aʸ', 'x ≥ y  (b)', 'x ≤ y  (f)'],
            ['aˣ > aʸ', 'x < y  (c)', 'x > y  (g)'],
            ['aˣ ≥ aʸ', 'x ≤ y  (d)', 'x ≥ y  (h)'],
          ],
        },
        {
          kind: 'exempleLibre',
          label: "Démonstration — cas 0 < a < 1 (le sens s'inverse)",
          blocks: [
            {
              kind: 'para',
              text:
                'Prends $0 < a < 1$ et $x, y \\in \\mathbb{R}$. Il suffit de démontrer **entièrement** le cas ' +
                '**(a)**, $a^x < a^y \\iff x > y$. Les trois autres cas s\'en déduisent ensuite sans nouveau ' +
                'raisonnement. Les deux sens de l\'équivalence se traitent séparément, avec des méthodes différentes.',
            },
            {
              kind: 'para',
              text:
                '**(a), sens** $\\impliedby$ : de $x > y$ vers $a^x < a^y$. C\'est immédiat : comme $0 < a < 1$, ' +
                'la fonction $\\exp_a$ est strictement **décroissante** (point [[#deriver-exponentielle]]). Appliquée aux deux côtés de $x ' +
                '> y$, elle en **inverse** le sens. Cela donne directement $a^x < a^y$.',
            },
            {
              kind: 'para',
              text:
                '**(a), sens** $\\implies$ : de $a^x < a^y$ vers $x > y$. Ici, on ne peut pas appliquer une ' +
                'fonction aux deux côtés : on raisonne **par l\'absurde**.',
            },
            {
              kind: 'para',
              text:
                'Supposons donc $a^x < a^y$ (hypothèse). Supposons **en plus**, pour arriver à une ' +
                'contradiction, que $x \\le y$.',
            },
            {
              kind: 'para',
              text:
                'Comme $0 < a < 1$, la fonction $\\exp_a$ est strictement décroissante. Appliquée à $x \\le y$, ' +
                'elle inverse le sens de cette inégalité large et donnerait :',
            },
            { kind: 'para', text: '$a^x \\ge a^y$' },
            {
              kind: 'para',
              text:
                'Cela **contredit** l\'hypothèse $a^x < a^y$ . Un nombre ne peut pas être à la fois plus petit et ' +
                'plus grand ou égal à un autre. L\'hypothèse en plus, $x \\le y$, est donc impossible. Comme $x$ ' +
                'et $y$ sont deux réels, il ne reste qu\'une possibilité : $x > y$. $\\qquad \\blacksquare$',
            },
            {
              kind: 'para',
              text:
                '**(b) découle de (a) et du principe d\'équivalence du point [[#equations]].** L\'inégalité large $a^x \\le a^y$ ' +
                'veut dire « $a^x < a^y$ **ou** $a^x = a^y$ ». Le premier cas équivaut à $x > y$ par (a). Le ' +
                'second équivaut à $x = y$ par le principe d\'équivalence du point [[#equations]]. En réunissant les deux ' +
                'conclusions, on obtient « $x > y$ ou $x = y$ », soit $x \\ge y$.',
            },
            {
              kind: 'para',
              text:
                '**(c) est équivalent à (a)**, lu en échangeant les noms des deux variables. Écrire $a^x > a^y$, ' +
                'c\'est écrire $a^y < a^x$. Le cas (a), appliqué au couple $(y\\,;x)$, donne $y > x$, soit $x < y$.',
            },
            {
              kind: 'para',
              text:
                '**(d) est équivalent à (b)**, par le même échange de $x$ et $y$. $a^x \\ge a^y$ s\'écrit $a^y \\le ' +
                'a^x$, et (b) appliqué au couple $(y\\,;x)$ donne $y \\ge x$, soit $x \\le y$.',
            },
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — cas a > 1 (le sens est conservé)',
          blocks: [
            {
              kind: 'para',
              text:
                'Prends $a > 1$ et $x, y \\in \\mathbb{R}$. Le raisonnement est **exactement le même** que dans la ' +
                'colonne précédente. Seul le sens de variation de $\\exp_a$ change, et avec lui le sens de toutes ' +
                'les inégalités obtenues. On démontre ici le cas **(e)**, $a^x < a^y \\iff x < y$.',
            },
            {
              kind: 'para',
              text:
                '**(e), sens** $\\impliedby$ : de $x < y$ vers $a^x < a^y$. C\'est immédiat : comme $a > 1$, la ' +
                'fonction $\\exp_a$ est strictement **croissante** (point [[#deriver-exponentielle]]). Appliquée aux deux côtés de $x < ' +
                'y$, elle en **conserve** le sens.',
            },
            {
              kind: 'para',
              text:
                '**(e), sens** $\\implies$ : de $a^x < a^y$ vers $x < y$, de nouveau **par l\'absurde**. Supposons ' +
                '$a^x < a^y$ (hypothèse), et supposons en plus $x \\ge y$.',
            },
            {
              kind: 'para',
              text:
                'Comme $a > 1$, la fonction $\\exp_a$ est strictement croissante. Appliquée à $x \\ge y$, elle ' +
                'garde le sens et donnerait :',
            },
            { kind: 'para', text: '$a^x \\ge a^y$' },
            {
              kind: 'para',
              text:
                'Cela contredit l\'hypothèse $a^x < a^y$. L\'hypothèse en plus, $x \\ge y$, est donc impossible, et ' +
                'il reste $x < y$. $\\qquad \\blacksquare$',
            },
            {
              kind: 'para',
              text:
                '**(f) découle de (e) et du principe d\'équivalence du point [[#equations]].** $a^x \\le a^y$ se coupe en deux ' +
                'cas, « $<$ ou $=$ ». Le premier est traité par (e), le second par le point [[#equations]]. Cela donne « $x < ' +
                'y$ ou $x = y$ », soit $x \\le y$. **(g) est équivalent à (e)** et **(h) est équivalent à (f)**. ' +
                'On échange les rôles de $x$ et $y$, comme dans la colonne de gauche.',
            },
            {
              kind: 'para',
              text:
                'Le cas $a = e$ est toujours dans cette colonne, car $e \\approx 2{,}718 > 1$. Une inéquation en ' +
                '$e^{\\ldots}$ garde donc toujours son comparateur.',
            },
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'curvePlot',
            curves: [
              { fn: (x) => Math.pow(2, x), tone: 'accent' },
              { fn: (x) => Math.pow(0.5, x), tone: 'bad' },
            ],
            xMin: -3.4,
            xMax: 3.4,
            xTicks: [-2, 2],
            fixedYRange: { min: -1, max: 9 },
            testLine: { y: 4, points: [{ x: 2 }, { x: -2 }] },
            textLabels: [
              { x: -3.3, y: 5.4, text: '0,5ˣ', tone: 'bad', anchor: 'start' },
              { x: -3.3, y: 4.4, text: 'y=4', tone: 'faint', anchor: 'start' },
              { x: 3.3, y: 5.4, text: '2ˣ', tone: 'accent', anchor: 'end' },
              { x: 2.05, y: 3.3, text: 'x=2', tone: 'accent', anchor: 'start' },
              { x: -2.05, y: 3.3, text: 'x=−2', tone: 'bad', anchor: 'end' },
            ],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption:
              'Une même comparaison au nombre 4, dans deux bases. $2^x$ (base 2 > 1) est croissante : elle ' +
              'dépasse 4 à **droite** du point où elle le rencontre. Donc $2^x \\ge 4 \\iff x \\ge 2$. $0{,}5^x$ ' +
              '(base 0,5 < 1) est décroissante : elle dépasse 4 à **gauche** de ce point. Donc $0{,}5^x \\ge 4 ' +
              '\\iff x \\le -2$. Le comparateur écrit est le même, mais l\'ensemble des solutions part du côté opposé.',
          },
        },
        {
          kind: 'atelier',
          tag: 'inequation-exponentielle-widget',
          label: 'Manipule toi-même — le piège central, en direct',
          caption:
            'Fais glisser a d\'un côté puis de l\'autre de 1. Regarde S basculer de « x ≥ … » à « x ≤ … », ' +
            'sans que tu aies changé le symbole ◇ ni k. C\'est le principe (a)-(h) ci-dessus, ici rendu visible.',
        },
        {
          kind: 'exemple',
          badge: 'base entre 0 et 1, exposant du second degré',
          formula: '$0{,}315^{x^2} < 0{,}315^{2x+3}$',
          steps: [
            {
              tag: 'identifier la base',
              text: '$a = 0{,}315$, donc $0 < a < 1$ : on est dans le cas (a) du principe ci-dessus',
            },
            { tag: 'appliquer (a) : le sens s\'inverse', text: '$x^2 > 2x+3$' },
            { tag: 'tout ramener dans un membre', text: '$x^2-2x-3 > 0$' },
            {
              tag: 'résoudre le second degré',
              text: '$\\Delta = 4+12 = 16$, donc $x = \\dfrac{2 \\pm 4}{2}$ : racines $3$ et $-1$',
            },
            {
              tag: 'signe du trinôme',
              text:
                'coefficient de $x^2$ positif : le trinôme est $> 0$ à **l\'extérieur** des racines',
            },
          ],
          result: { tag: 'résultat', text: '$S = ]-\\infty\\,;\\,-1[ \\cup ]3\\,;\\,+\\infty[$' },
        },
        {
          kind: 'exemple',
          badge: 'base e > 1 : le sens est conservé',
          formula: '$e^{4t-2} < e^{6t-5}$',
          steps: [
            {
              tag: 'identifier la base',
              text: '$a = e \\approx 2{,}718 > 1$ : cas (e) du principe, le comparateur est conservé',
            },
            { tag: 'appliquer (e)', text: '$4t-2 < 6t-5$' },
            { tag: 'regrouper', text: '$-2+5 < 6t-4t \\implies 3 < 2t$' },
          ],
          result: { tag: 'résultat', text: '$t > \\dfrac{3}{2}$, soit $S = \\left]\\dfrac{3}{2}\\,;\\,+\\infty\\right[$' },
        },
        {
          kind: 'methode',
          label: 'Cas particuliers à reconnaître',
          items: [
            'Une quantité strictement positive ne peut jamais être ≤ un nombre strictement négatif. ' +
            'Certaines inéquations n\'ont donc **aucune solution** (∅), sans le moindre calcul !',
            'À l\'inverse, une inégalité toujours vraie (discriminant négatif, quantité toujours positive…) ' +
            'peut avoir **ℝ tout entier** comme ensemble des solutions.',
          ],
        },
        {
          kind: 'entrainement',
          title: 'Inéquations exponentielles',
          generatorId: '6gen10',
          description: [
            'Résous une inéquation exponentielle en tenant compte de la base : il faut savoir s\'il faut ' +
            'inverser le comparateur, ou pas.',
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 10. Inéquations exponentielles »',
        },
        {
          kind: 'exemple',
          badge: 'signe d\'un produit avec une exponentielle',
          formula: R`$(x-2)\left(e^{x}-1\right) < 0$`,
          steps: [
            { tag: 'signe du premier facteur', text: R`$x - 2 < 0$ si $x < 2$, et $x - 2 > 0$ si $x > 2$` },
            { tag: 'signe du second facteur, base e > 1', text: R`$e^x - 1 > 0 \iff e^x > e^0 \iff x > 0$ ; il s'annule en $x = 0$` },
            { tag: 'signe du produit', text: R`$x < 0$ : $(-) \cdot (-) = +$ ; $0 < x < 2$ : $(-) \cdot (+) = -$ ; $x > 2$ : $(+) \cdot (+) = +$` },
          ],
          result: { tag: 'résultat', text: R`$S = \left]0\,;2\right[$` },
        },
      ],
    },
    {
      id: 'etude',
      number: 11,
      title: 'Étudier une fonction exponentielle',
      kicker: 'domaine, limites, asymptotes, variation, concavité',
      titreCourt: 'Étude complète',
      partie: 'Étudier et modéliser',
      essentiel: [
        'Dans l\'ordre : domaine, limites, asymptotes, sens de variation (signe de f′), concavité (signe de f″).',
        'Un changement de signe de f′ donne un extremum ; de f″, un point d\'inflexion. Comme $e^{u} > 0$, le signe d\'un produit par $e^{u}$ est celui de l\'autre facteur.',
        'Asymptote oblique $y = mx + p$ si $f(x) - (mx + p)$ tend vers 0 : par exemple, $f(x) = 2x - 1 + e^{-x}$ en $+\\infty$.',
      ],
      enTroisPhrases: [
        'On fait l\'étude complète d\'une fonction exponentielle.',
        'Dans l\'ordre : domaine, limites, asymptotes, signe de $f\'$, puis signe de $f\'\'$.',
        'Comme $e^{u} > 0$, le signe d\'un produit par $e^{u}$ est celui de l\'autre facteur.',
      ],
      cartes: [
        { question: '$f(x) = x \\cdot e^x$ : où est son minimum ?', reponse: '$f\'(x) = e^x(1+x)$ : minimum en $x = -1$, de valeur $-\\dfrac{1}{e}$.' },
        { question: '$f(x) = x \\cdot e^x$ : asymptote en $-\\infty$ ?', reponse: '$y = 0$ : $x \\cdot e^x \\to 0$ par dominance.' },
        { question: '$f(x) = e^{-x^2}$ : points d\'inflexion ?', reponse: '$f\'\'(x) = (4x^2-2)e^{-x^2}$ change de signe en $x = \\pm\\dfrac{\\sqrt{2}}{2}$.' },
        { question: 'Peut-on déduire la limite en −∞ de celle en +∞ ?', reponse: 'Non : chaque côté se calcule séparément ; $e^x - 2x$ tend vers +∞ des deux côtés.' },
      ],
      blocks: [
        { kind: 'video', title: 'Étudier une fonction exponentielle', youtubeId: '8yEwf862Z3Q' },
        {
          kind: 'para',
          text:
            'Étudier complètement une fonction, c\'est trouver, dans l\'ordre : domaine, limites, asymptotes, ' +
            'sens de variation et concavité. La concavité dit si la courbe a la forme d\'un bol ou d\'un dôme.',
        },
        {
          kind: 'definition',
          label: 'Concavité',
          items: [
            'Le signe de $f\'\'$ donne la concavité : $f\'\' > 0 \\implies$ convexe ; $f\'\' < 0 \\implies$ concave. ' +
            'Un changement de signe de $f\'\'$ repère un **point d\'inflexion**. Ne le confonds pas avec un ' +
            'extremum, qui vient d\'un changement de signe de $f\'$ !',
          ],
        },
        { kind: 'subheading', text: 'Exemple résolu — étude complète' },
        {
          kind: 'exempleLibre',
          blocks: [
            { kind: 'para', text: '$f(x) = x \\cdot e^x$' },
            {
              kind: 'para',
              text: "**1) Domaine :** $\\mathbb{R}$ — un produit de deux fonctions définies partout.",
            },
            {
              kind: 'para',
              text:
                '**2) Limites et asymptotes :** en $-\\infty$, on a la forme $(-\\infty) \\cdot 0$. La dominance en ' +
                '$-\\infty$ (point [[#calcul-limites]], $x^n \\cdot a^x \\to 0$) la règle : $f(x) \\to 0$, asymptote horizontale $y = ' +
                '0$ en $-\\infty$. En $+\\infty$, $f(x) \\to +\\infty$. Comme $\\dfrac{f(x)}{x} = e^x \\to +\\infty$, ' +
                'il n\'y a pas d\'asymptote de ce côté.',
            },
            {
              kind: 'para',
              text:
                '**3) Variation :** $f\'(x) = e^x(1+x)$ a le signe de $(1+x)$, puisque $e^x > 0$ toujours. $f\' < ' +
                '0$ avant $x=-1$, $> 0$ après : **minimum** en $x=-1$, de valeur $f(-1) = -\\dfrac{1}{e}$.',
            },
            {
              kind: 'para',
              text:
                '**4) Concavité :** $f\'\'(x) = e^x(2+x)$ change de signe en $x=-2$. Il y a donc un **point ' +
                'd\'inflexion** en $x=-2$, avant le minimum : concave avant, convexe après.',
            },
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'curvePlot',
            curves: [{ fn: (x) => x * Math.exp(x), tone: 'accent' }],
            xMin: -4.5,
            xMax: 2,
            xTicks: [-4, -3, -2, -1, 1],
            fixedYRange: { min: -1, max: 3 },
            horizontalAsymptotes: [{ y: 0, label: 'asymptote y=0' }],
            points: [
              { x: -1, y: -1 / Math.E, label: 'min (−1;−0,37)', tone: 'accent', labelPos: 'right' },
              { x: -2, y: -2 / Math.exp(2), label: 'PI (−2;−0,27)', tone: 'bad', labelPos: 'left' },
            ],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption:
              "$f(x) = x \\cdot e^x$ : minimum (en orange) en $x = -1$, point d'inflexion (en rouge) " +
              'en $x = -2$, asymptote $y = 0$ en $-\\infty$.',
          },
        },
        {
          kind: 'piege',
          text:
            'Une fonction peut très bien avoir ses deux limites, en $-\\infty$ et en $+\\infty$, égales à ' +
            '$+\\infty$ (par exemple $f(x) = e^x - 2x$). Ne déduis jamais la limite d\'un côté de celle de ' +
            'l\'autre. Chaque côté se calcule à part, souvent pour des raisons différentes.',
        },
        { kind: 'subheading', text: "Exemple résolu — une fonction paire, deux points d'inflexion" },
        {
          kind: 'exempleLibre',
          blocks: [
            { kind: 'para', text: '$f(x) = e^{-x^2}$' },
            {
              kind: 'para',
              text:
                "**1) Domaine.** $-x^2$ est défini pour tout réel, et $\\exp$ aussi : " +
                "$\\text{dom } f = \\mathbb{R}$.",
            },
            {
              kind: 'para',
              text:
                '**2) Signe.** Une exponentielle ne s\'annule jamais et reste strictement positive (point [[#puissances-reelles]]) : ' +
                '$f$ est strictement positive sur $\\mathbb{R}$. La courbe est donc entièrement au-dessus de ' +
                'l\'axe des abscisses.',
            },
            {
              kind: 'para',
              text:
                '**3) Limites et asymptote.** En $\\pm\\infty$, $-x^2 \\to -\\infty$, donc $e^{-x^2} \\to 0$. La ' +
                'droite $y = 0$ est asymptote horizontale **des deux côtés**. La courbe ne coupe jamais cette ' +
                'asymptote, puisque $f$ ne s\'annule jamais (étape 2).',
            },
            {
              kind: 'para',
              text:
                '**4) Variation, avec la dérivée première.** $f$ est de la forme $e^{u}$ avec $u(x) = -x^2$, ' +
                'donc $u\'(x) = -2x$. La règle de la chaîne $(e^{u})\' = u\' \\cdot e^{u}$ donne :',
            },
            { kind: 'para', text: "$f'(x) = -2x \\cdot e^{-x^2}$" },
            {
              kind: 'para',
              text:
                'Comme $e^{-x^2} > 0$, le signe de $f\'$ est celui de $-2x$, donc **opposé** à celui de $x$ : $f\' ' +
                '> 0$ avant 0, $f\' < 0$ après. $f$ a donc un **maximum** en $x = 0$, de valeur $f(0) = e^{0} = 1$.',
            },
            {
              kind: 'para',
              text:
                '**5) Concavité, avec la dérivée seconde** (la dérivée de la dérivée). Cette fois, $f\'$ est un ' +
                '**produit** de deux fonctions : $f\' = p \\cdot q$ avec $p(x) = -2x$ et $q(x) = e^{-x^2}$. On ' +
                'applique la règle du produit $(pq)\' = p\'q + pq\'$. Pour $q\'$, on reprend le calcul de l\'étape 4 ' +
                ': $p\'(x) = -2$ et $q\'(x) = -2x \\cdot e^{-x^2}$.',
            },
            {
              kind: 'para',
              text:
                "$f''(x) = \\underbrace{(-2)}_{p'} \\cdot \\underbrace{e^{-x^2}}_{q} + " +
                "\\underbrace{(-2x)}_{p} \\cdot \\underbrace{\\left(-2x\\,e^{-x^2}\\right)}_{q'}$",
            },
            {
              kind: 'para',
              text:
                '$= -2e^{-x^2} + 4x^2 e^{-x^2}$ : on développe le second produit, $(-2x) \\cdot (-2x) = 4x^2$',
            },
            {
              kind: 'para',
              text:
                '$= \\left(4x^2-2\\right) e^{-x^2}$ : on met en évidence le facteur commun $e^{-x^2}$ (on le sort ' +
                'devant)',
            },
            {
              kind: 'para',
              text:
                'Comme $e^{-x^2} > 0$, le signe de $f\'\'$ est celui de $4x^2-2$. Il s\'annule pour $4x^2 = 2$, ' +
                'soit $x^2 = \\dfrac{1}{2}$, soit $x = \\pm\\dfrac{\\sqrt{2}}{2} \\approx \\pm 0{,}71$. Le trinôme ' +
                '$4x^2-2$ change bien de signe en ces deux valeurs : ce sont donc **deux points d\'inflexion**. ' +
                'Ils sont symétriques par rapport à l\'axe $y$, comme il se doit puisque $f$ est paire.',
            },
          ],
        },
        {
          kind: 'signTable',
          caption: "Tableau de variations de f(x) = e⁻ˣ² — variation et concavité réunies",
          rows: [
            {
              label: 'x',
              cells: [
                { text: '−∞', tone: 'zero' },
                { text: '', tone: 'plain' },
                { text: '−√2⁄2', tone: 'zero' },
                { text: '', tone: 'plain' },
                { text: '0', tone: 'zero' },
                { text: '', tone: 'plain' },
                { text: '√2⁄2', tone: 'zero' },
                { text: '', tone: 'plain' },
                { text: '+∞', tone: 'zero' },
              ],
            },
            {
              label: "signe de f′(x)",
              cells: [
                { text: '', tone: 'plain' },
                { text: '+', tone: 'pos' },
                { text: '+', tone: 'pos' },
                { text: '+', tone: 'pos' },
                { text: '0', tone: 'zero' },
                { text: '−', tone: 'neg' },
                { text: '−', tone: 'neg' },
                { text: '−', tone: 'neg' },
                { text: '', tone: 'plain' },
              ],
            },
            {
              label: "signe de f″(x)",
              cells: [
                { text: '', tone: 'plain' },
                { text: '+', tone: 'pos' },
                { text: '0', tone: 'zero' },
                { text: '−', tone: 'neg' },
                { text: '−', tone: 'neg' },
                { text: '−', tone: 'neg' },
                { text: '0', tone: 'zero' },
                { text: '+', tone: 'pos' },
                { text: '', tone: 'plain' },
              ],
            },
            {
              label: 'variations de f',
              cells: [
                { text: 'AH y=0', tone: 'plain' },
                { text: '↗ convexe', tone: 'plain' },
                { text: 'PI', tone: 'zero' },
                { text: '↗ concave', tone: 'plain' },
                { text: 'M (0;1)', tone: 'zero' },
                { text: '↘ concave', tone: 'plain' },
                { text: 'PI', tone: 'zero' },
                { text: '↘ convexe', tone: 'plain' },
                { text: 'AH y=0', tone: 'plain' },
              ],
            },
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'curvePlot',
            curves: [{ fn: (x) => Math.exp(-x * x), tone: 'accent' }],
            xMin: -2.6,
            xMax: 2.6,
            xTicks: [-2, -1, 1, 2],
            fixedYRange: { min: -0.15, max: 1.25 },
            points: [
              { x: 0, y: 1, label: 'max (0;1)', tone: 'accent' },
              { x: Math.SQRT2 / 2, y: Math.exp(-0.5), label: 'PI (0,71;0,61)', tone: 'bad', labelPos: 'right' },
              { x: -Math.SQRT2 / 2, y: Math.exp(-0.5), label: 'PI', tone: 'bad', labelPos: 'left' },
            ],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption:
              '$f(x) = e^{-x^2}$ : maximum en 0 (en orange), deux points d\'inflexion (en rouge) en $x = ' +
              '\\pm\\dfrac{\\sqrt{2}}{2}$. C\'est la fameuse « courbe en cloche ».',
          },
        },
        { kind: 'subheading', text: 'Asymptote oblique' },
        {
          kind: 'definition',
          label: 'Définition — asymptote oblique',
          items: [
            'La droite d\'équation $y = mx + p$ ($m \\neq 0$) est **asymptote oblique** (penchée) à la courbe ' +
            'de $f$ en $+\\infty$ si $\\displaystyle\\lim_{x \\to +\\infty} \\left[f(x) - (mx + p)\\right] = 0$. ' +
            'Autrement dit, l\'écart vertical entre la courbe et la droite tend vers 0. Même définition en ' +
            '$-\\infty$.',
            'Avec une exponentielle, le cas typique est $f(x) = mx + p + (\\text{terme qui tend vers } 0)$, ' +
            'par exemple $e^{-x}$ en $+\\infty$. Une exponentielle **croissante** ($a > 1$) en $+\\infty$, au ' +
            'contraire, l\'emporte sur tout terme du premier degré. Il n\'y a alors pas d\'asymptote oblique de ' +
            'ce côté.',
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Exemple résolu — une asymptote oblique',
          blocks: [
            { kind: 'para', text: '$f(x) = 2x - 1 + e^{-x}$' },
            {
              kind: 'para',
              text:
                '**En** $+\\infty$ : $e^{-x} \\to 0$, donc $f(x) - (2x - 1) = e^{-x} \\to 0$. La droite $y = 2x - ' +
                '1$ est asymptote oblique en $+\\infty$. Comme $e^{-x} > 0$, la courbe reste **au-dessus** de ' +
                'cette droite.',
            },
            {
              kind: 'para',
              text:
                '**En** $-\\infty$ : $e^{-x} \\to +\\infty$ et l\'emporte sur $2x - 1$ (dominance) : $f(x) \\to ' +
                '+\\infty$. Il n\'y a pas d\'asymptote oblique de ce côté, car $f(x) - (2x - 1) = e^{-x}$ ne tend ' +
                'pas vers 0.',
            },
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            // f(x) = 2x − 1 + e^{−x}, asymptote y = 2x − 1 en +∞ (écart e^{−x} > 0 : courbe au-dessus).
            kind: 'curvePlot',
            curves: [{ fn: (x) => 2 * x - 1 + Math.exp(-x), tone: 'accent' }],
            // fenêtre : la droite vaut −5 en x = −2, elle reste donc dans le cadre (pas de découpe).
            xMin: -2,
            xMax: 3.5,
            xTicks: [-2, -1, 1, 2, 3],
            yTicks: [-4, -2, 2, 4, 6],
            fixedYRange: { min: -5.2, max: 7 },
            obliqueAsymptotes: [{ a: 2, b: -1, label: 'y=2x−1' }],
            textLabels: [{ x: -1.9, y: 6.4, text: 'f(x)=2x−1+e⁻ˣ', tone: 'accent', anchor: 'start' }],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption:
              '$f(x) = 2x - 1 + e^{-x}$ : en $+\\infty$, la courbe se rapproche par au-dessus de la droite $y = ' +
              '2x - 1$ (en pointillés). En $-\\infty$, le terme $e^{-x}$ l\'emporte et la courbe remonte vers ' +
              '$+\\infty$.',
          },
        },
        {
          kind: 'entrainement',
          title: 'Étudier une fonction exponentielle',
          generatorId: '6gen11',
          description: [
            'Mène une étude complète d\'une fonction exponentielle composée : domaine, limites, asymptotes, ' +
            'variation, concavité.',
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 11. Étudier une fonction exponentielle »',
        },
        {
          kind: 'application',
          titre: 'La courbe en cloche des probabilités',
          illustrations: [
            {
              kind: 'curvePlot',
              curves: [
                { fn: (x) => Math.exp(-x * x), tone: 'faint' },
                { fn: (x) => Math.exp((-x * x) / 2) / Math.sqrt(2 * Math.PI), tone: 'accent' },
              ],
              xMin: -3.2,
              xMax: 3.2,
              xTicks: [-2, -1, 1, 2],
              fixedYRange: { min: -0.08, max: 1.15 },
              textLabels: [
                { x: 0.45, y: 1.02, text: 'y = e⁻ˣ²', tone: 'faint', anchor: 'start' },
                { x: 1.25, y: 0.42, text: 'loi normale', tone: 'accent', anchor: 'start' },
              ],
              points: [
                { x: -1, y: Math.exp(-0.5) / Math.sqrt(2 * Math.PI), label: 'PI', tone: 'accent', labelPos: 'left' },
                { x: 1, y: Math.exp(-0.5) / Math.sqrt(2 * Math.PI), label: 'PI', tone: 'accent', labelPos: 'right' },
              ],
              xAxisLabel: 'x',
              yAxisLabel: 'y',
              caption: R`En fané, $e^{-x^2}$ ; en accent, la courbe de la loi normale de moyenne 0 et d'écart-type 1. Même forme de cloche, avec ses deux points d'inflexion (PI) en $x = -1$ et en $x = 1$.`,
            },
          ],
          text: R`La courbe de $e^{-x^2}$ a la forme d'une **cloche**. On la retrouve en probabilités, dans la loi normale ([[6e-6h/variables-aleatoires#courbe-de-gauss]]). Cette loi décrit par exemple la taille des élèves d'une école ou des erreurs de mesure. Sa courbe de référence est $y = \dfrac{1}{\sqrt{2\pi}} \cdot e^{-x^2/2}$. La même étude qu'au-dessus donne un maximum en $x = 0$ et deux points d'inflexion, ici en $x = -1$ et en $x = 1$. Ils sont à un écart-type de la moyenne. Le facteur $\dfrac{1}{\sqrt{2\pi}}$ rend l'aire sous la courbe égale à 1.`,
          domaines: ['Probabilités', 'Statistique'],
        },
      ],
    },
    {
      id: 'modeles-exponentiels',
      number: 12,
      title: R`Exponentielles : problèmes`,
      kicker: R`saturation, plafond ou plancher, pic — des modèles construits avec l'exponentielle`,
      titreCourt: R`Problèmes et modèles`,
      partie: R`Étudier et modéliser`,
      // Redécoupage du 17/12/2026 (synthèses du manuel) : héritier principal de l'ancien point « problemes ».
      anciensIds: ['problemes'],
      essentiel: [
        R`Saturation : $p(t) = 1 - e^{-kt}$ ($k > 0$) tend vers 1 sans jamais l'atteindre. Pour trouver un instant précis, isole le terme exponentiel, puis utilise la touche ln.`,
        '$T(t) = L + C \\cdot q^t$, avec $0 < q < 1$, tend vers L : asymptote $y = L$. Le maximum de $t^n \\cdot e^{-at}$ est atteint en $t = \\dfrac{n}{a}$.',
      ],
      enTroisPhrases: [
        R`Certaines grandeurs se rapprochent d'une valeur limite sans jamais l'atteindre.`,
        R`$T(t) = L + C \cdot q^t$, avec $0 < q < 1$, tend vers $L$.`,
        R`Le maximum de $t^n \cdot e^{-at}$ est atteint en $t = \dfrac{n}{a}$.`,
      ],
      cartes: [
        { question: '$p(t) = 1 - e^{-0{,}1t}$ : vers quelle valeur tend-elle ?', reponse: 'Vers 1, soit 100 %, sans jamais l\'atteindre.' },
        { question: '$C(t) = 5t \\cdot e^{-0{,}5t}$ : quand la concentration est-elle maximale ?', reponse: 'En $t = \\dfrac{1}{0{,}5} = 2$ h.' },
        { question: R`Un café à 80 °C refroidit dans une pièce à 20 °C : quel modèle ?`, reponse: R`$T(t) = 20 + 60 \cdot q^t$, avec $0 < q < 1$ : la température tend vers 20 °C.` },
      ],
      origineCartes: ['problemes:2', 'problemes:3', null],
      origineBlocs: ['problemes:0', null, 'problemes:12', 'problemes:13', 'problemes:14', 'problemes:15', 'problemes:16', 'problemes:17', null, 'problemes:18', 'problemes:19', 'problemes:20', 'problemes:21', 'problemes:22', 'problemes:23', 'problemes:24', 'problemes:25', 'problemes:26', 'problemes:27'],
      blocks: [
        { kind: 'video', title: 'Exponentielles : problèmes', youtubeId: 'b5wBE_3U9nA' },
        {
          kind: 'para',
          text: R`Un modèle exponentiel pur, $Q_0 \cdot r^t$, grandit ou diminue sans fin (point [[#reconnaitre-exponentielle]]). Beaucoup de grandeurs réelles se rapprochent pourtant d'une valeur limite. Ce point montre comment l'exponentielle décrit aussi ces situations.`,
        },
        { kind: 'subheading', text: 'Modèle de saturation' },
        {
          kind: 'intuition',
          label: 'Une rumeur qui plafonne',
          text:
            'Une rumeur se propage vite au début, puis ralentit, car presque tout le monde est déjà au ' +
            'courant. Elle s\'approche de 100 % de la population sans jamais l\'atteindre parfaitement. Une ' +
            'épidémie qui sature, un objet qui refroidit vers la température de la pièce : même logique. ' +
            'C\'est ce que décrit $p(t) = 1 - e^{-0{,}1t}$. Le terme $e^{-0{,}1t}$ décroît vers 0, comme dans ' +
            'l\'exemple de la radioactivité (point [[#courbe-exponentielle]]). Donc $p(t)$ grimpe vers 1 sans jamais y arriver ' +
            'tout à fait.',
        },
        {
          kind: 'exempleLibre',
          blocks: [
            { kind: 'para', text: '$p(t) = 1 - e^{-0{,}1t}$' },
            {
              kind: 'para',
              text:
                'Quand $t$ augmente, $e^{-0,1t}$ tend vers 0, donc $p(t)$ tend vers 1 (100 %) sans jamais ' +
                'l\'atteindre ! Après 10 unités de temps : $p(10) = 1-e^{-1} \\approx 0{,}632$, soit environ 63 %.',
            },
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'curvePlot',
            curves: [{ fn: (t) => 1 - Math.exp(-0.1 * t), tone: 'accent', xMin: 0, xMax: 30 }],
            xMin: -1,
            xMax: 30,
            xTicks: [10, 20, 30],
            fixedYRange: { min: -0.08, max: 1.2 },
            horizontalAsymptotes: [{ y: 1, label: 'asymptote y=1' }],
            points: [
              { x: 0, y: 0, label: '(0;0)', tone: 'accent' },
              { x: 10, y: 1 - Math.exp(-1), label: '(10;0,63)', tone: 'accent' },
              { x: 20, y: 1 - Math.exp(-2), label: '(20;0,86)', tone: 'accent' },
            ],
            xAxisLabel: 't',
            yAxisLabel: 'y',
            caption:
              'Modèle de **saturation** (une grandeur qui plafonne) $p(t) = 1 - e^{-0{,}1t}$ de l\'exemple : ' +
              '$p(10) \\approx 0{,}63$ et $p(20) \\approx 0{,}86$. La courbe s\'approche de l\'asymptote $y = 1$ ' +
              'sans jamais l\'atteindre.',
          },
        },
        {
          kind: 'atelier',
          tag: 'croissance-saturation-widget',
          label: 'Manipule toi-même — un seul modèle, deux visages',
          caption:
            'Passe de la croissance libre à la saturation et règle les paramètres. Déplace le curseur t pour ' +
            'lire la valeur à un instant précis. Les réglages de départ reprennent l\'exemple 100·1,5ᵗ du point [[#reconnaitre-exponentielle]] ' +
            'et la saturation résolue ci-dessus.',
        },
        {
          kind: 'astuce',
          label: '💡 Trouver un instant précis',
          text:
            'Pour répondre à « à partir de quel instant $t$ la quantité dépasse-t-elle un seuil donné ? », ' +
            'isole le terme exponentiel. Puis utilise le logarithme népérien à la calculatrice. C\'est la ' +
            'seule situation du chapitre où ln sert vraiment en pratique.',
        },
        {
          kind: 'exemple',
          badge: 'un pneu qui se dégonfle',
          formula: R`Un pneu de vélo a une petite fuite. Sa pression vaut $p(t) = 2 + 4e^{-0{,}25t}$, en bar, avec $t$ en heures. Vers quelle pression tend-elle ? Après combien de temps descend-elle à 3 bar ?`,
          steps: [
            { tag: 'au départ', text: R`$p(0) = 2 + 4 \cdot e^0 = 6$` },
            { tag: 'le terme exponentiel tend vers 0', text: R`$e^{-0{,}25t} \to 0$, donc $p(t) \to 2$ : la droite $y = 2$ est asymptote horizontale` },
            { tag: 'isoler le terme exponentiel', text: R`$2 + 4e^{-0{,}25t} = 3 \iff e^{-0{,}25t} = \dfrac{1}{4}$` },
            { tag: 'touche ln de la calculatrice', text: R`Le nombre $y$ tel que $e^y = \dfrac{1}{4}$ vaut $\ln\left(\dfrac{1}{4}\right) \approx -1{,}386$ ([[6e-6h/fonctions-logarithmes#logarithme-neperien]]). Donc $-0{,}25t \approx -1{,}386$, et $t \approx 5{,}55$.` },
          ],
          result: { tag: 'résultat', text: R`la pression tend vers 2 bar ; elle atteint 3 bar après environ $5{,}55$ h, soit à peu près 5 h 33 min` },
        },
        { kind: 'subheading', text: 'Plafond ou plancher : le modèle T(t) = L + C·qᵗ' },
        {
          kind: 'definition',
          label: 'Modèle avec valeur limite',
          items: [
            '$T(t) = L + C \\cdot q^t$ avec $0 < q < 1$ et $C \\neq 0$ : le terme $C \\cdot q^t$ tend vers 0. ' +
            'Donc $T(t) \\to L$, et la droite $y = L$ est asymptote horizontale. Ce nombre est la **valeur ' +
            'limite**. Si $C > 0$, la grandeur descend vers $L$ (un objet qui refroidit vers la température ' +
            'de la pièce). Si $C < 0$, elle monte vers $L$ (un plafond).',
            'Cas particulier $L = Q_0$ et $C = -Q_0$ : $Q(t) = Q_0\\left(1 - q^t\\right)$ part de 0 et monte ' +
            'vers $Q_0$. C\'est le modèle de saturation ci-dessus, puisque $e^{-kt} = \\left(e^{-k}\\right)^t$ ' +
            '(règle (4)) : $q = e^{-k}$.',
            '**Trois mesures à intervalles égaux** $d$ (instants $t_0$, $t_0 + d$, $t_0 + 2d$) suffisent ' +
            'pour retrouver le modèle. $L$ disparaît des écarts : $T(t_0 + d) - T(t_0) = C q^{t_0}\\left(q^d ' +
            '- 1\\right)$ et $T(t_0 + 2d) - T(t_0 + d) = C q^{t_0 + d}\\left(q^d - 1\\right)$. Le rapport des ' +
            'deux écarts vaut donc $q^d$. On en tire $q$, puis $C$, puis $L$.',
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Exemple résolu — un café qui refroidit',
          blocks: [
            {
              kind: 'para',
              text:
                'Un café est servi à 84 °C. Il mesure 36 °C après une demi-heure et 24 °C après une heure. On ' +
                'prend $t$ en quarts d\'heure et le modèle $T(t) = L + C \\cdot q^t$ : $T(0) = 84$, $T(2) = 36$, ' +
                '$T(4) = 24$.',
            },
            {
              kind: 'para',
              text:
                '**Rapport des écarts** (sur $d = 2$ quarts d\'heure) : $\\dfrac{T(4) - T(2)}{T(2) - T(0)} = ' +
                '\\dfrac{24 - 36}{36 - 84} = \\dfrac{-12}{-48} = \\dfrac{1}{4}$. Donc $q^2 = \\dfrac{1}{4}$ et $q = ' +
                '\\dfrac{1}{2}$.',
            },
            {
              kind: 'para',
              text:
                "**Coefficient** $C$ : $T(2) - T(0) = C\\left(q^2 - 1\\right)$, soit " +
                "$-48 = C \\cdot \\left(-\\dfrac{3}{4}\\right)$, d'où $C = 64$.",
            },
            {
              kind: 'para',
              text:
                '**Valeur limite** $L$ : $L = T(0) - C = 84 - 64 = 20$. La pièce est à 20 °C, et $T(t) = 20 + 64 ' +
                '\\cdot \\left(\\dfrac{1}{2}\\right)^t$.',
            },
            {
              kind: 'para',
              text:
                "**Prévision** : après une heure et demie ($t = 6$), " +
                "$T(6) = 20 + \\dfrac{64}{64} = 21$ °C. Le café ne descendra jamais sous 20 °C.",
            },
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            // T(t) = 20 + 64·(1/2)^t : T(0) = 84, T(2) = 36, T(4) = 24, T(6) = 21 ; asymptote y = 20.
            kind: 'curvePlot',
            curves: [{ fn: (t) => 20 + 64 * Math.pow(0.5, t), tone: 'accent', xMin: 0, xMax: 7 }],
            xMin: -0.4,
            xMax: 7.2,
            xTicks: [1, 2, 3, 4, 5, 6, 7],
            yTicks: [40, 60, 80],
            fixedYRange: { min: -5, max: 95 },
            horizontalAsymptotes: [{ y: 20, label: 'y=20' }],
            points: [
              { x: 0, y: 84, label: '(0;84)', tone: 'accent', labelPos: 'right' },
              { x: 2, y: 36, label: '(2;36)', tone: 'accent', labelPos: 'above' },
              { x: 4, y: 24, label: '(4;24)', tone: 'accent', labelPos: 'above' },
            ],
            xAxisLabel: 't (quarts d’heure)',
            yAxisLabel: 'T (°C)',
            caption:
              'Les trois mesures et le modèle $T(t) = 20 + 64 \\cdot 0{,}5^t$. Les écarts à 20 °C (64, puis 16, ' +
              'puis 4) sont divisés par 4 tous les deux quarts d\'heure. La courbe s\'approche de l\'asymptote $y ' +
              '= 20$.',
          },
        },
        { kind: 'subheading', text: 'Le maximum d’un modèle tⁿ·e⁻ᵃᵗ' },
        {
          kind: 'exempleLibre',
          label: "Exemple résolu — le pic de concentration d'un médicament",
          blocks: [
            {
              kind: 'para',
              text:
                'Après une prise, la concentration d\'un médicament dans le sang vaut $C(t) = 5t \\cdot ' +
                'e^{-0{,}5t}$ (en mg/L, $t$ en heures, $t \\ge 0$). Quand est-elle maximale ?',
            },
            {
              kind: 'para',
              text:
                '**Dérivée** (règle du produit, puis on met en évidence $5e^{-0{,}5t}$) : $C\'(t) = 5e^{-0{,}5t} ' +
                '+ 5t \\cdot \\left(-0{,}5\\right) e^{-0{,}5t} = 5e^{-0{,}5t}\\left(1 - 0{,}5t\\right)$.',
            },
            {
              kind: 'para',
              text:
                '**Signe** : $5e^{-0{,}5t} > 0$, donc $C\'$ a le signe de $1 - 0{,}5t$ : positive avant $t = 2$, ' +
                'négative après. La concentration est **maximale** en $t = 2$ h. Elle vaut $C(2) = 10e^{-1} ' +
                '\\approx 3{,}68$ mg/L (calculatrice).',
            },
            {
              kind: 'para',
              text:
                '**En général**, pour $f(t) = t^n \\cdot e^{-at}$ ($a > 0$, $n \\ge 1$) : $f\'(t) = t^{n-1} ' +
                'e^{-at}\\left(n - at\\right)$. Elle change de signe en $t = \\dfrac{n}{a}$ : c\'est là que se ' +
                'trouve le maximum. Ici, $n = 1$ et $a = 0{,}5$ redonnent $t = 2$.',
            },
          ],
        },
        {
          kind: 'application',
          titre: "L'interrupteur « doux » qui fait fonctionner l'intelligence artificielle",
          image: {
            src: '/images/application/neural-network.png',
            alt: 'Schéma d\'un réseau de neurones artificiels à 3 couches',
            caption:
              'Chaque neurone applique une fonction sigmoïde à la somme pondérée de ses ' +
              'entrées. Diagramme : Cburnett, CC BY-SA 3.0, via Wikimedia Commons.',
          },
          illustrations: [
            {
              kind: 'curvePlot',
              curves: [
                { fn: (x) => 1 / (1 + Math.exp(-x)), tone: 'accent' },
                { fn: (x) => (x < 0 ? 0 : 1), tone: 'bad' },
              ],
              xMin: -6,
              xMax: 6,
              xTicks: [-6, 0, 6],
              horizontalAsymptotes: [{ y: 0 }, { y: 1 }],
              points: [{ x: 0, y: 0.5, label: '', tone: 'accent' }],
              textLabels: [
                { x: -5.5, y: 0.85, text: 'sigmoïde (douce)', tone: 'accent', anchor: 'start' },
                { x: 1.5, y: 0.15, text: 'tout-ou-rien (brutal)', tone: 'bad', anchor: 'start' },
              ],
              xAxisLabel: 'x (entrée pondérée)',
              yAxisLabel: 'σ(x)',
              caption:
                '$\\sigma(x) = \\dfrac{1}{1+e^{-x}}$ (orange) passe peu à peu de 0 à 1 autour de $x = 0$. Il n\'y a ' +
                'pas de saut brutal "tout ou rien" (rouge). C\'est ce qui permet au réseau d\'ajuster ses réponses ' +
                'petit à petit plutôt que par à-coups.',
            },
          ],
          text:
            'Les réseaux de neurones artificiels sont au cœur de l\'intelligence artificielle moderne. Ils ' +
            'ont besoin d\'une fonction qui transforme n\'importe quel nombre réel en une valeur entre 0 et 1. ' +
            'C\'est un peu comme le modèle de saturation que tu viens de voir. Cette fonction, appelée ' +
            '**sigmoïde**, s\'écrit $\\sigma(x) = \\dfrac{1}{1+e^{-x}}$. On y retrouve le même ingrédient, ' +
            '$e^{-x}$, que dans ton modèle de saturation $p(t)=1-e^{-0{,}1t}$. Quand $x$ est très négatif, ' +
            '$\\sigma(x)$ vaut presque 0 ; quand $x$ est très positif, elle vaut presque 1. Autour de 0, elle ' +
            'passe peu à peu de l\'un à l\'autre. Chaque « neurone » d\'un réseau utilise ce passage pour ' +
            'décider à quel point il doit « s\'activer », sans à-coup. C\'est une des briques mathématiques de ' +
            'base derrière la reconnaissance d\'image ou les assistants conversationnels.',
          domaines: ['Intelligence artificielle', 'Informatique'],
        },
        {
          kind: 'entrainement',
          title: "Problèmes d'exponentielles",
          generatorId: '6gen12',
          description: [
            'Modélise une situation de croissance, décroissance ou saturation exponentielle à partir d\'une ' +
            'histoire. Puis réponds à une question sur un instant précis.',
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 12. Problèmes d\'exponentielles »',
        },
        {
          kind: 'entrainement',
          title: 'Modèle L + C·qᵗ : se rapprocher d\'une valeur limite',
          generatorId: '6gen150',
          description: [
            'Un thé qui refroidit, une bouteille qui se réchauffe, des inscrits qui plafonnent. Avec trois ' +
            'mesures, trouve le rapport des écarts, la valeur limite L et le facteur q. Puis fais une ' +
            'prévision et trouve un seuil.',
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 150. Modèle L + C·qᵗ »',
        },
        {
          kind: 'entrainement',
          title: "Détective d'erreurs : exponentielles",
          generatorId: '6gen144',
          description: [
            'La résolution d\'un élève contient une seule ligne fausse : trouve-la, nomme l\'erreur et corrige ' +
            'le résultat. Erreurs possibles : facteur ln a oublié, signe de e⁻ᵏˣ perdu, sens non inversé ' +
            'pour une base entre 0 et 1. Ou une racine négative gardée après t = aˣ. Ou encore : règles des ' +
            'puissances, dominance renversée, r = 1 + p pour une baisse, différence prise pour un rapport.',
          ],
          chantier: '6e-6h',
          whereLabel: "6e (6h) → « 144. Détective d'erreurs : exponentielles »",
        },
      ],
    },
  ],

  lexique: lexiqueFonctionsExponentielles,

  formulaire: {
    groups: [
      {
        title: 'Puissances à exposants réels',
        formulas: [
          { text: '$a^r \\cdot a^s = a^{r+s} \\qquad \\dfrac{a^r}{a^s} = a^{r-s}$', condition: '$a > 0$, $r, s$ réels' },
          { text: '$(a \\cdot b)^r = a^r \\cdot b^r \\qquad (a^r)^s = a^{r \\cdot s}$', condition: '$a, b > 0$' },
          { text: '$a^x > 0 \\qquad a^{-x} = \\dfrac{1}{a^x}$', condition: 'pour tout réel $x$' },
          { text: '$1^x = 1 \\qquad 0^x = 0$', condition: 'pour tout réel $x$ ; pour $0^x$, seulement si $x > 0$' },
          { text: '$\\text{dom}\\,\\exp_a = \\mathbb{R} \\qquad \\text{im}\\,\\exp_a = \\mathbb{R}_0^+$', condition: 'courbe par $(0\\,;1)$ et $(1\\,;a)$, asymptote $y = 0$' },
        ],
      },
      {
        title: 'Limites',
        formulas: [
          {
            text: '$\\displaystyle\\lim_{x \\to -\\infty} a^x = 0 \\qquad \\displaystyle\\lim_{x \\to +\\infty} a^x = +\\infty$',
            condition: 'si $a>1$',
          },
          {
            text: '$\\displaystyle\\lim_{x \\to -\\infty} a^x = +\\infty \\qquad \\displaystyle\\lim_{x \\to +\\infty} a^x = 0$',
            condition: 'si $0<a<1$',
          },
          {
            text: '$\\displaystyle\\lim_{x \\to +\\infty} \\dfrac{x^n}{a^x} = 0$',
            condition: "pour $a>1$ et tout entier $n$ — l'exponentielle domine",
          },
          {
            text: '$\\displaystyle\\lim_{x \\to -\\infty} x^n \\cdot a^x = 0$',
            condition: 'pour $a>1$ et tout entier $n$ — dominance en $-\\infty$',
          },
          { text: '$\\displaystyle\\lim_{x \\to 0} \\dfrac{e^x - 1}{x} = 1$', condition: 'limite fondamentale' },
          { text: '$\\displaystyle\\lim_{x \\to 0} \\dfrac{a^x - 1}{x} = \\ln(a)$', condition: 'nombre dérivé de $a^x$ en 0' },
          { text: '$e = \\displaystyle\\lim_{x \\to +\\infty} \\left(1+\\dfrac{1}{x}\\right)^x \\approx 2{,}718$', condition: 'définition de $e$' },
          { text: '$\\displaystyle\\lim_{x \\to +\\infty} \\left(1+\\dfrac{k}{x}\\right)^{mx} = e^{km}$', condition: '$k, m$ réels' },
        ],
      },
      {
        title: 'Dérivée',
        formulas: [
          { text: "$(a^x)' = \\ln(a) \\cdot a^x$" },
          { text: "$(e^x)' = e^x$", condition: "$e$ est la seule base $a$ pour laquelle $a^x$ est égale à sa dérivée" },
          { text: "$(a^{g(x)})' = g'(x) \\cdot a^{g(x)} \\cdot \\ln(a)$", condition: 'règle de la chaîne' },
          { text: "$(e^{u(x)})' = u'(x) \\cdot e^{u(x)}$", condition: 'règle de la chaîne, base $e$' },
          {
            text: '$\\ln(a) > 0$ si $a > 1 \\qquad \\ln(1) = 0 \\qquad \\ln(a) < 0$ si $0 < a < 1$',
            condition: "signe de la dérivée de $a^x$ : croissante si $a > 1$, décroissante si $0 < a < 1$",
          },
        ],
      },
      {
        title: "Règle de L'Hôpital",
        formulas: [
          {
            text: "$\\displaystyle\\lim_{x \\to a} \\dfrac{f(x)}{g(x)} = \\displaystyle\\lim_{x \\to a} \\dfrac{f'(x)}{g'(x)}$",
            condition:
              "si la forme est $\\dfrac{0}{0}$ ou $\\dfrac{\\infty}{\\infty}$, si $f$ et $g$ sont dérivables au voisinage de $a$ " +
              "avec $g' \\neq 0$, et si la limite de droite existe ; aussi en $\\pm\\infty$",
          },
        ],
      },
      {
        title: 'Graphique de la dérivée',
        formulas: [
          { text: "$f' > 0$ : $f$ strictement croissante ; $f' < 0$ : $f$ strictement décroissante", condition: 'sur un intervalle' },
          { text: "$f'$ s'annule en changeant de signe : extremum de $f$", condition: "de $+$ à $-$ : maximum ; de $-$ à $+$ : minimum" },
          { text: "$f$ paire $\\Rightarrow f'$ impaire ; $f$ impaire $\\Rightarrow f'$ paire" },
        ],
      },
      {
        title: 'Équation exponentielle',
        formulas: [
          { text: '$a^x = a^y \\iff x = y$', condition: '$a>0$, $a \\neq 1$' },
          { text: 'substitution $t = a^x$', condition: 'toujours $t>0$ — rejette toute racine $t \\le 0$' },
        ],
      },
      {
        title: 'Inéquation exponentielle',
        formulas: [
          { text: '$a^x \\le a^y \\iff x \\le y$', condition: 'si $a>1$ — sens conservé' },
          { text: '$a^x \\le a^y \\iff x \\ge y$', condition: 'si $0<a<1$ — sens inversé' },
        ],
      },
      {
        title: 'Étude de fonction',
        formulas: [
          { text: "$f'' > 0$ : $f$ convexe ; $f'' < 0$ : $f$ concave", condition: "changement de signe de $f''$ : point d'inflexion" },
          {
            text: '$y = mx + p$ asymptote oblique en $+\\infty$ si $\\displaystyle\\lim_{x \\to +\\infty} \\left[f(x) - (mx + p)\\right] = 0$',
            condition: 'même définition en $-\\infty$',
          },
        ],
      },
      {
        title: 'Modèles exponentiels',
        formulas: [
          { text: '$Q(t) = Q_0 \\cdot r^t$', condition: '$r>1$ croissance, $0<r<1$ décroissance ; $p$ % par période : $r = 1 \\pm \\dfrac{p}{100}$' },
          { text: '$\\dfrac{f(s)}{f(r)} = a^{s-r}$', condition: 'pour $f(x) = k \\cdot a^x$ : rapport constant à écart constant' },
          { text: '$k$ périodes plus tôt : quantité divisée par $2^k$', condition: 'quantité qui double à chaque période' },
          { text: '$p(t) = 1 - e^{-kt}$', condition: 'modèle de saturation, tend vers 1' },
          { text: '$T(t) = L + C \\cdot q^t$', condition: '$0<q<1$ : tend vers $L$ ; cas $Q_0\\left(1 - q^t\\right)$, qui tend vers $Q_0$' },
          {
            text: '$\\dfrac{T(t_0 + 2d) - T(t_0 + d)}{T(t_0 + d) - T(t_0)} = q^d$',
            condition: 'trois mesures à intervalles égaux $d$',
          },
          { text: "maximum de $t^n \\cdot e^{-at}$ en $t = \\dfrac{n}{a}$", condition: '$a > 0$, $t \\ge 0$' },
        ],
      },
    ],
  },

  recap: {
    table: {
      headers: ['Base', 'limite en $-\\infty$', 'limite en $+\\infty$', 'Dérivée'],
      rows: [
        ['$a > 1$', '$0$', '$+\\infty$', '$\\ln(a)\\cdot a^x$'],
        ['$0 < a < 1$', '$+\\infty$', '$0$', '$\\ln(a)\\cdot a^x$'],
        ['$a = e$', '$0$', '$+\\infty$', '$e^x$ (dérivée = fonction)'],
      ],
    },
    forward:
      'À retenir : l\'exponentielle domine toujours tout polynôme en $+\\infty$. Pour les équations et ' +
      'les inéquations, tu raisonnes en rendant les bases égales ou par substitution. Jamais par ' +
      'logarithme, pas encore à ce stade. Dans ce chapitre, $\\ln$ ne sert qu\'avec la touche de la ' +
      'calculatrice. Elle sert à trouver un instant précis dans un problème (point [[#modeles-exponentiels]]).',
    entrainement: {
      kind: 'entrainement',
      title: 'Quiz vrai/faux : réviser tout le chapitre',
      generatorId: '6gen65',
      description: [
        'Choisis un thème et teste-toi sur tout le chapitre : des affirmations déjà écrites, une seule ' +
        'tentative par question. La justification est toujours montrée.',
      ],
      chantier: '6e-6h',
      whereLabel: '6e (6h) → « 65. Quiz vrai/faux — Fonctions exponentielles »',
    },
  },
}
