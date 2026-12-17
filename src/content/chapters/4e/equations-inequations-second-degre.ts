import type { ChapterContent } from '../../types'
import { lexiqueEquationsInequationsSecondDegre } from '../../lexiques/4e/equations-inequations-second-degre'

const R = String.raw

export const equationsInequationsSecondDegre: ChapterContent = {
  level: '4e',
  levelSlug: '4e',
  chapterNumber: 2,
  title: 'Équations et inéquations du second degré',
  slug: 'equations-inequations-second-degre',
  lede:
    'Lire une parabole ne suffit pas toujours. Dans ce chapitre, tu vas apprendre à ' +
    'résoudre, vite et sans te tromper. Pour une équation $ax^2+bx+c=0$, tu vas reconnaître ' +
    'la bonne technique. Tu en tireras le signe d\'un trinôme ou d\'un produit de facteurs. ' +
    'Puis tu utiliseras ces outils avec des fractions et des inéquations.',

  intro: {
    title: 'Avant de commencer : équation, racine, solution',
    blocks: [
        { kind: 'video', title: 'Avant de commencer : équation, racine, solution', youtubeId: 'jxrUxZS1DFQ' },
      {
        kind: 'para',
        text:
          'Résoudre $ax^2+bx+c=0$, c\'est trouver les valeurs de x qui donnent 0 quand on les ' +
          'remplace dans l\'expression. Cette expression s\'appelle un **trinôme** : elle a ' +
          'trois termes. Une telle équation s\'appelle une **équation du second degré** : x ' +
          'apparaît au carré, sans puissance plus grande. Sur un graphique, ces valeurs se ' +
          'lisent là où la parabole (la courbe en « U ») coupe l\'axe des x. Ce sont ses ' +
          '**zéros** ([[4e/fonction-second-degre#zeros]]). Ici, tu vas les calculer ' +
          'directement, sans dessiner.',
      },
      {
        kind: 'para',
        text:
          'Attention : l\'équation ne se présente pas toujours sous cette forme toute simple. ' +
          'Elle peut être cachée derrière une fraction, ou derrière un carré déjà développé. ' +
          'Ou alors, le côté droit de l\'égalité n\'est pas 0. Le vrai but de ce chapitre : ' +
          'reconnaître, à chaque fois, la méthode la plus rapide.',
      },
      {
        kind: 'rappel',
        label: 'Vocabulaire',
        items: [
          'Une **racine** annule une expression qu\'on rencontre pendant un calcul (un ' +
          'facteur, un numérateur…). Une **solution** rend vraie l\'équation de l\'énoncé, ou ' +
          'l\'**inéquation** (la même chose avec <, >, ≤ ou ≥ à la place de =). Le plus ' +
          'souvent, c\'est la même chose. Mais pas toujours : une racine peut aussi annuler ' +
          'un dénominateur. Elle devient alors une **racine étrangère**, qu\'il faut rejeter. ' +
          'Tu verras ça au point [[#inconnue-denominateur]], « L\'inconnue au dénominateur ».',
        ],
      },
    ],
  },

  sections: [
    {
      id: 'sans-discriminant',
      number: 1,
      title: R`Reconnaître une équation du second degré et la résoudre sans discriminant`,
      kicker: R`tout à gauche, réduire, puis les raccourcis : produit nul, mise en évidence, différence de deux carrés, carré parfait`,
      titreCourt: R`Sans discriminant`,
      partie: R`Résoudre une équation du second degré`,
      // Redécoupage du 17/12/2026 (synthèses du manuel) : héritier principal de l'ancien point « resoudre ».
      anciensIds: ['resoudre'],
      essentiel: [
        R`Une équation est du second degré si, une fois tout passé à gauche et réduit, elle s'écrit $ax^2+bx+c=0$ avec $a \neq 0$.`,
        'Essaie d\'abord les raccourcis. Si $c = 0$, mets x en évidence. Si $b = 0$, utilise ' +
        'la différence de deux carrés (aucune solution si a et c ont le même signe). Un ' +
        'carré parfait donne une racine double. La même expression des deux côtés ? Mets-la ' +
        'en évidence (le cas caché).',
      ],
      enTroisPhrases: [
        R`Une équation du second degré s'écrit $ax^2+bx+c=0$, avec $a \neq 0$, une fois réduite.`,
        R`Avant le discriminant, essaie les raccourcis : mise en évidence, différence de deux carrés, carré parfait.`,
        R`Un produit est nul si l'un de ses facteurs est nul : c'est la clé des raccourcis.`,
      ],
      cartes: [
        { question: 'Quel raccourci pour résoudre $2x^2 - 6x = 0$ ?', reponse: '$c = 0$ : on met x en évidence, $2x(x-3) = 0$, donc $x = 0$ ou $x = 3$.' },
        { question: R`Pourquoi $(x+2)^2 = x^2+5$ n'est-elle pas une équation du second degré ?`, reponse: R`Une fois réduite, les termes en $x^2$ s'annulent : il reste $4x-1 = 0$, du premier degré.` },
        { question: R`Pourquoi ne divise-t-on pas $3x^2 = 5x$ par x ?`, reponse: R`On perdrait la solution $x = 0$. On écrit plutôt $x(3x-5) = 0$ : $x = 0$ ou $x = \dfrac{5}{3}$.` },
      ],
      origineCartes: ['resoudre:0', null, null],
      origineBlocs: ['resoudre:0', null, null, 'resoudre:3', 'resoudre:4', 'resoudre:5', null, null, 'resoudre:6', 'resoudre:7', null, 'resoudre:8', 'resoudre:9', 'resoudre:10', 'resoudre:11', 'resoudre:26', 'resoudre:27', 'resoudre:28', 'resoudre:29'],
      blocks: [
        { kind: 'video', title: 'Résoudre une équation du second degré (1/3) : les raccourcis avant le discriminant', youtubeId: '6WDdAWpUZW8' },
        {
          kind: 'methode',
          label: 'Méthode — reconnaître une équation du second degré',
          items: [
            R`Passe tout du même côté : le côté droit de l'égalité doit valoir 0.`,
            R`Développe, puis réduis : regroupe les termes en $x^2$, les termes en x et les nombres.`,
            R`Regarde ce que tu obtiens. C'est une équation du second degré si elle s'écrit $ax^2+bx+c=0$, avec $a \neq 0$.`,
          ],
        },
        {
          kind: 'exemple',
          badge: R`reconnaître — réduire d'abord`,
          formula: R`Ces équations sont-elles du second degré ? $(x+1)^2 = 3x+7$, puis $(x+2)^2 = x^2+5$.`,
          steps: [
            { tag: 'tout à gauche, puis réduire', text: R`$x^2+2x+1-3x-7 = 0 \iff x^2-x-6 = 0$ : oui, avec $a = 1$, $b = -1$ et $c = -6$` },
            { tag: 'seconde équation', text: R`$x^2+4x+4-x^2-5 = 0 \iff 4x-1 = 0$ : les termes en $x^2$ s'annulent, donc $a = 0$` },
          ],
          result: { tag: 'conclusion', text: R`La première est du second degré. La seconde en a seulement l'air : elle est du premier degré, et $x = \dfrac{1}{4}$.` },
        },
        {
          kind: 'para',
          text:
            'Une méthode marche à chaque fois : le **discriminant**. C\'est un nombre, noté ' +
            'Δ, qu\'on calcule avec a, b et c. Ces trois nombres sont les **coefficients** de ' +
            'l\'équation. Mais cette méthode demande beaucoup de calculs. Avant de ' +
            'l\'utiliser, regarde toujours le tableau ci-dessous. Il donne **3 raccourcis**. ' +
            'Il donne aussi **1 cas** où l\'on voit tout de suite qu\'il n\'y a aucune ' +
            'solution. Le **cas général** se traite au discriminant. Reste **1 cas caché**, ' +
            'dans la forme de l\'énoncé : il est à la fin de ce point. Le discriminant, lui, est au ' +
            'point [[#formule-discriminant]].',
        },
        {
          kind: 'intuition',
          label: 'Le bon réflexe',
          text:
            'Face à une porte fermée, tu n\'attaques pas tout de suite le mur au marteau. Tu ' +
            'essaies d\'abord la poignée. Le **discriminant**, c\'est le mur : il marche à ' +
            'chaque fois, mais il demande le plus de calculs. Les 3 raccourcis du tableau ' +
            'ci-dessous, ce sont les poignées. Ils sont plus rapides : essaie-les en premier.',
        },
        {
          kind: 'featureTable',
          caption: 'Reconnaître la technique avant de calculer quoi que ce soit',
          headers: ['Ce que tu vois dans l\'équation', 'Ce que tu fais'],
          rows: [
            ['raccourci 1 — c = 0 : pas de terme constant', 'tu mets x en évidence'],
            ['raccourci 2 — b = 0, et a et c de signes opposés', 'différence de deux carrés'],
            ['raccourci 3 — un carré parfait se reconnaît (b² = 4ac), ex. x² − 6x + 9', 'tu l\'écris (x − 3)² = 0 : une racine double'],
            ['sans solution visible — b = 0, et a et c de même signe', 'aucune solution : $x^2 = -\\dfrac{c}{a}$ est négatif'],
            ['cas général — aucune des conditions ci-dessus', 'le discriminant'],
          ],
        },
        {
          kind: 'rappel',
          label: 'Règle du produit nul',
          items: [
            R`Un produit est nul si l'un de ses facteurs est nul. Une équation écrite comme un produit égal à 0 se résout donc facteur par facteur.`,
            R`C'est pour cela qu'on cherche d'abord à **factoriser** : les trois raccourcis du tableau donnent tous un produit.`,
          ],
        },
        {
          kind: 'exemple',
          badge: 'produit déjà factorisé',
          formula: R`Résous $5(2x-3)(4-x) = 0$.`,
          steps: [
            { tag: R`le facteur 5 n'est jamais nul`, text: R`$2x-3 = 0$ ou $4-x = 0$` },
            { tag: 'chaque facteur', text: R`$x = \dfrac{3}{2}$ ou $x = 4$` },
          ],
          result: { tag: 'solutions', text: R`$S = \left\{\dfrac{3}{2}\,;4\right\}$` },
        },
        {
          kind: 'exemple',
          badge: 'mise en évidence — c = 0',
          formula: '$2x^2 - 6x = 0$',
          steps: [{ tag: 'x apparaît dans les deux termes', text: '$2x(x-3) = 0$' }],
          result: { tag: 'solutions', text: '$x = 0$ ou $x = 3$' },
        },
        {
          kind: 'piege',
          text:
            'Mettre en évidence, c\'est sortir un facteur commun devant des parenthèses. Le ' +
            'facteur x doit être bien visible. $-2x^2+6x=0$ devient $2x(3-x)=0$, ou ' +
            '$-2x(x-3)=0$. Mais jamais $-x(2x-6)=0$ ! Le signe moins doit toujours être dans ' +
            'un des facteurs, et pas oublié devant le x.',
        },
        {
          kind: 'piege',
          label: 'Ne divise jamais par x',
          text: R`Pour $3x^2 = 5x$, tu pourrais diviser les deux côtés par x. Tu trouverais $3x = 5$, donc seulement $x = \dfrac{5}{3}$. Tu as perdu une solution : $x = 0$ ! Passe plutôt tout à gauche, puis mets x en évidence : $x(3x-5) = 0$. Donc $x = 0$ ou $x = \dfrac{5}{3}$.`,
        },
        {
          kind: 'exemple',
          badge: 'différence de deux carrés — b = 0',
          formula: '$2x^2 - 18 = 0$',
          steps: [{ tag: 'différence de deux carrés', text: '$2(x^2-9) = 2(x-3)(x+3) = 0$' }],
          result: { tag: 'solutions', text: '$x = -3$ ou $x = 3$' },
        },
        {
          kind: 'attention',
          label: 'Attention — quand −c⁄a n\'est pas un carré',
          text:
            'Une différence de deux carrés, c\'est « un carré moins un carré ». Cette méthode ' +
            'marche toujours, même si les nombres ne « tombent pas juste » : isole $x^2$. ' +
            '$2x^2 - 5 = 0 \\iff x^2 = \\dfrac{5}{2} \\iff x = \\pm\\sqrt{\\dfrac{5}{2}} = ' +
            '\\pm\\dfrac{\\sqrt{10}}{2}$. Et si a et c sont de **même signe** ($2x^2 + 5 = 0$), ' +
            '$x^2$ devrait être négatif : aucune solution, sans le moindre calcul.',
        },
        {
          kind: 'exemple',
          badge: 'carré parfait — Δ = 0',
          formula: '$2x^2-12x+18=0$',
          steps: [
            { tag: 'mettre 2 en évidence', text: '$2(x^2-6x+9) = 0$' },
            { tag: 'reconnaître (a − b)² = a² − 2ab + b²', text: '$x^2-6x+9 = x^2 - 2 \\cdot 3 \\cdot x + 3^2 = (x-3)^2$, donc $2(x-3)^2 = 0$' },
          ],
          result: { tag: 'solution (racine double)', text: '$x = 3$' },
        },
        {
          kind: 'historique',
          titre: 'D\'où vient la notation x², a, b, c que tu utilises partout ?',
          text:
            'La notation de ce chapitre ($x^2$, les coefficients a, b, c, le signe =) n\'a ' +
            'pas toujours existé. Pendant des siècles, les mathématiciens écrivaient leurs ' +
            'équations en phrases entières. Par exemple : « le carré de la chose, plus cinq ' +
            'fois la chose, moins six, égale zéro ». Les calculs étaient longs, et les ' +
            'erreurs fréquentes. Le Français **René Descartes** change cela dans son livre ' +
            'La Géométrie, publié en 1637. Il utilise partout des lettres : a, b, c pour les ' +
            'nombres connus, x, y, z pour les inconnues. Il écrit aussi l\'exposant $x^2$ ' +
            'pour « x au carré ». Cette notation est si pratique qu\'elle est restée presque ' +
            'la même jusqu\'à aujourd\'hui. Sans elle, résoudre une équation du second degré ' +
            'demanderait encore des paragraphes entiers de texte.',
          image: {
            src: '/images/historique/descartes.jpg',
            alt: 'Portrait de René Descartes',
            caption: 'René Descartes (1596–1650), portrait d\'après Frans Hals, 1649.',
          },
        },
        { kind: 'subheading', text: 'Le cas caché — mettre une expression entière en évidence' },
        {
          kind: 'para',
          text:
            'Reste le cas caché. Tu ne le vois pas en regardant a, b et c une fois ' +
            'l\'équation développée. Tu le vois dans la **forme de l\'énoncé**, avant de développer.',
        },
        {
          kind: 'exemple',
          badge: 'mise en évidence généralisée',
          formula: '$(x+2)^2 = 3(x+2)$',
          steps: [
            {
              tag: 'ne développe jamais — (x+2) est un facteur commun',
              text: '$(x+2)^2-3(x+2)=0 \\iff (x+2)[(x+2)-3]=0=(x+2)(x-1)=0$',
            },
          ],
          result: { tag: 'solutions', text: '$x = -2$ ou $x = 1$' },
        },
        {
          kind: 'astuce',
          text:
            'Tu vois la même expression entre parenthèses des deux côtés du signe = ? Ici, ' +
            'c\'est $(x+2)$. Alors ne développe pas le carré ! Passe tout d\'un côté, et mets ' +
            'cette expression en facteur commun. C\'est exactement ce que tu as fait avec x, ' +
            'dans l\'exemple « mise en évidence — c = 0 », plus haut.',
        },
      ],
    },

    {
      id: 'formule-discriminant',
      number: 2,
      title: R`La formule du discriminant`,
      kicker: R`Δ = b² − 4ac : deux solutions, une racine double ou aucune — et la lecture sur un graphique`,
      titreCourt: R`Le discriminant`,
      partie: R`Résoudre une équation du second degré`,
      // Redécoupage du 17/12/2026 (synthèses du manuel) : point nouveau, fait de blocs d'anciens points.
      essentiel: [
        'Cas général : $\\Delta = b^2 - 4ac$. Si $\\Delta > 0$, deux solutions $x = \\dfrac{-b \\pm \\sqrt{\\Delta}}{2a}$ ; si $\\Delta = 0$, une racine double ; si $\\Delta < 0$, aucune solution réelle.',
        R`Sur un graphique, les solutions de $f(x) = 0$ sont les abscisses des points où la parabole coupe l'axe des x.`,
      ],
      enTroisPhrases: [
        R`Le discriminant $\Delta = b^2-4ac$ marche pour toutes les équations du second degré.`,
        'Cas général : on calcule $\\Delta = b^2-4ac$ ; si $\\Delta > 0$, $x = \\dfrac{-b \\pm \\sqrt{\\Delta}}{2a}$.',
        'Si $\\Delta = 0$, il y a une racine double ; si $\\Delta < 0$, aucune solution réelle.',
      ],
      cartes: [
        { question: 'Quelles sont les solutions de $ax^2 + bx + c = 0$ quand $\\Delta > 0$ ?', reponse: '$x = \\dfrac{-b \\pm \\sqrt{\\Delta}}{2a}$, avec $\\Delta = b^2 - 4ac$.' },
        { question: R`Que vaut $\Delta$ pour $x^2+3x-1 = 0$ ? Combien de solutions ?`, reponse: R`$\Delta = 9+4 = 13 > 0$ : deux solutions.` },
        { question: R`Comment lit-on les solutions de $f(x) = 0$ sur un graphique ?`, reponse: R`Ce sont les abscisses des points où la courbe coupe l'axe des x.` },
      ],
      origineCartes: ['resoudre:1', null, null],
      utilise: [
        { cible: '4e/fonction-second-degre#zeros', poids: 'utile', rappel: 'Les **zéros** de $f(x) = ax^2+bx+c$ sont les abscisses des points où la parabole coupe l\'axe des x : il y en a 0, 1 (au sommet) ou 2.' },
      ],
      origineBlocs: ['resoudre:1', null, 'resoudre:12', 'resoudre:13', 'resoudre:14', 'resoudre:15', 'resoudre:16', null, 'resoudre:17', 'resoudre:18', 'resoudre:19', 'resoudre:20', 'resoudre:21', 'resoudre:22', 'resoudre:23', 'resoudre:24', 'resoudre:25', null, 'resoudre:58', 'resoudre:59'],
      blocks: [
        { kind: 'video', title: 'Résoudre une équation du second degré (2/3) : le discriminant', youtubeId: 'Vv3ZyYvgF5A' },
        {
          kind: 'para',
          text: R`Les raccourcis du point [[#sans-discriminant]] ne marchent pas pour toutes les équations. Par exemple, $x^2+3x-1 = 0$ n'a aucun raccourci. Pour ces équations, une formule marche toujours : celle du discriminant.`,
        },
        { kind: 'subheading', text: 'Le cas général — la formule du discriminant' },
        {
          kind: 'intuition',
          label: 'Lien avec la parabole',
          text:
            'Sur une parabole ([[4e/fonction-second-degre#zeros]]), on lit son nombre de ' +
            'zéros : les points où elle touche l\'axe des x. Elle peut couper l\'axe deux ' +
            'fois, le toucher une seule fois, ou ne jamais le toucher. Si elle le touche une ' +
            'fois, c\'est à son sommet (son point le plus bas ou le plus haut). Le signe de ' +
            '$\\Delta$ te donne la même information, mais par le calcul, sans dessiner. ' +
            '$\\Delta>0$ donne deux solutions. $\\Delta=0$ en donne une seule : on l\'appelle ' +
            '**racine double**. $\\Delta<0$ ne donne aucune solution réelle : la parabole ne ' +
            'touche jamais l\'axe.',
        },
        {
          kind: 'illustrationGroup',
          items: [
            {
              kind: 'curvePlot',
              curves: [{ fn: (x) => 2 * x * x - 10 * x + 8, tone: 'accent' }],
              xMin: 0,
              xMax: 5,
              xTicks: [],
              showYAxis: false,
              roots: [
                { x: 1, label: '1' },
                { x: 4, label: '4' },
              ],
              xAxisLabel: '',
              yAxisLabel: '',
              caption: '$\\Delta > 0$ : deux solutions. La parabole de $2x^2-10x+8$ coupe l\'axe en 1 et en 4.',
            },
            {
              kind: 'curvePlot',
              curves: [{ fn: (x) => 2 * x * x - 12 * x + 18, tone: 'accent' }],
              xMin: 1,
              xMax: 5,
              xTicks: [],
              showYAxis: false,
              roots: [{ x: 3, label: '3' }],
              xAxisLabel: '',
              yAxisLabel: '',
              caption: '$\\Delta = 0$ : une racine double. La parabole de $2x^2-12x+18$ touche l\'axe en 3, à son sommet.',
            },
            {
              kind: 'curvePlot',
              curves: [{ fn: (x) => x * x - 2 * x + 5, tone: 'bad' }],
              xMin: -1,
              xMax: 3,
              xTicks: [],
              showYAxis: false,
              xAxisLabel: '',
              yAxisLabel: '',
              caption: '$\\Delta < 0$ : aucune solution. La parabole de $x^2-2x+5$ ne touche jamais l\'axe.',
            },
          ],
        },
        {
          kind: 'para',
          text:
            'Aucun des 3 raccourcis ne marche ? Et on ne voit pas tout de suite qu\'il n\'y a ' +
            'aucune solution ? Pas de souci : utilise la formule du discriminant. Elle ' +
            'marche **toujours**. Voici comment on la retrouve, étape par étape.',
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — formule du discriminant',
          blocks: [
            {
              kind: 'para',
              text:
                'On part de l\'équation générale $ax^2+bx+c=0$ (avec $a \\neq 0$). On va faire ' +
                'apparaître un **carré parfait** : une expression qui s\'écrit comme un ' +
                'carré. Il permettra d\'isoler x. Cette technique s\'appelle **compléter le ' +
                'carré**.',
            },
            {
              kind: 'para',
              text:
                '**Étape 1 — mettre a en évidence.** Attention, seulement sur les deux premiers ' +
                'termes, jamais sur c : $ax^2+bx+c = a\\left(x^2+\\dfrac{b}{a}x\\right)+c$.',
            },
            {
              kind: 'para',
              text:
                '**Étape 2 — repérer le carré parfait à faire apparaître.** On veut ' +
                'transformer $x^2+\\dfrac{b}{a}x$ en un carré de la forme $(x+k)^2 = ' +
                'x^2+2kx+k^2$. On compare les deux : $2k=\\dfrac{b}{a}$, donc ' +
                '$k=\\dfrac{b}{2a}$. C\'est la **moitié** de $b/a$, pas $b/a$ tout court : ' +
                'piège classique.',
            },
            {
              kind: 'para',
              text:
                'Donc $\\left(x+\\dfrac{b}{2a}\\right)^2 = ' +
                'x^2+\\dfrac{b}{a}x+\\dfrac{b^2}{4a^2}$. Cela donne $x^2+\\dfrac{b}{a}x = ' +
                '\\left(x+\\dfrac{b}{2a}\\right)^2-\\dfrac{b^2}{4a^2}$ : le carré complet, moins ' +
                'le terme en trop qu\'on vient d\'ajouter.',
            },
            {
              kind: 'para',
              text:
                '**Étape 3 — remplacer dans l\'expression de départ.** ' +
                '$a\\left(x^2+\\dfrac{b}{a}x\\right)+c = ' +
                'a\\left[\\left(x+\\dfrac{b}{2a}\\right)^2-\\dfrac{b^2}{4a^2}\\right]+c = ' +
                'a\\left(x+\\dfrac{b}{2a}\\right)^2-\\dfrac{b^2}{4a}+c$ (en distribuant le a ' +
                'dans les crochets : $a\\cdot\\dfrac{b^2}{4a^2}=\\dfrac{b^2}{4a}$).',
            },
            {
              kind: 'para',
              text:
                '**Étape 4 — regrouper les deux termes constants.** Même dénominateur $4a$ : ' +
                '$-\\dfrac{b^2}{4a}+c = -\\dfrac{b^2}{4a}+\\dfrac{4ac}{4a} = ' +
                '\\dfrac{4ac-b^2}{4a} = -\\dfrac{b^2-4ac}{4a} = -\\dfrac{\\Delta}{4a}$, en posant ' +
                '$\\Delta=b^2-4ac$.',
            },
            {
              kind: 'para',
              text:
                "L'équation $ax^2+bx+c=0$ s'écrit donc " +
                '$a\\left(x+\\dfrac{b}{2a}\\right)^2-\\dfrac{\\Delta}{4a}=0$, soit ' +
                '$a\\left(x+\\dfrac{b}{2a}\\right)^2=\\dfrac{\\Delta}{4a}$.',
            },
            {
              kind: 'para',
              text:
                '**Étape 5 — isoler le carré.** On divise les deux côtés de l\'égalité par ' +
                '$a$ (on peut, car $a \\neq 0$) : ' +
                '$\\left(x+\\dfrac{b}{2a}\\right)^2=\\dfrac{\\Delta}{4a^2}$.',
            },
            {
              kind: 'para',
              text:
                '**Étape 6 — prendre la racine carrée.** On ne peut le faire que si le côté ' +
                'droit est positif ou nul. Comme $4a^2$ est toujours plus grand que 0, il ' +
                'faut donc $\\Delta \\geq 0$. Si $\\Delta < 0$ : l\'équation n\'a **aucune ' +
                'solution réelle**.',
            },
            {
              kind: 'para',
              text:
                'Si $\\Delta \\geq 0$ : $x+\\dfrac{b}{2a}=\\pm\\dfrac{\\sqrt{\\Delta}}{2a}$, donc ' +
                '$x=-\\dfrac{b}{2a}\\pm\\dfrac{\\sqrt{\\Delta}}{2a}=\\dfrac{-b\\pm\\sqrt{\\Delta}}{2a}$. ' +
                '$\\qquad \\blacksquare$',
            },
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — une autre façon : multiplier par 4a',
          blocks: [
            {
              kind: 'para',
              text: R`Voici un chemin plus court, sans fractions. On part de $ax^2+bx+c=0$, avec $a \neq 0$.`,
            },
            {
              kind: 'para',
              text: R`**Étape 1 — multiplier par 4a.** On multiplie les deux côtés par $4a$, qui n'est pas nul : $4a^2x^2+4abx+4ac = 0$.`,
            },
            {
              kind: 'para',
              text: R`**Étape 2 — faire apparaître un carré parfait.** On ajoute $b^2$ des deux côtés : $4a^2x^2+4abx+b^2+4ac = b^2$. Or $4a^2x^2+4abx+b^2 = (2ax+b)^2$. Donc $(2ax+b)^2+4ac = b^2$.`,
            },
            {
              kind: 'para',
              text: R`**Étape 3 — isoler le carré.** On enlève $4ac$ des deux côtés : $(2ax+b)^2 = b^2-4ac = \Delta$.`,
            },
            {
              kind: 'para',
              text: R`**Étape 4 — conclure.** Un carré n'est jamais négatif. Si $\Delta < 0$, il n'y a donc aucune solution. Si $\Delta \geq 0$, on a $2ax+b = \pm\sqrt{\Delta}$. On isole x : $x = \dfrac{-b \pm \sqrt{\Delta}}{2a}$. $\qquad \blacksquare$`,
            },
          ],
        },
        {
          kind: 'exemple',
          badge: 'cas général',
          formula: '$\\htmlClass{m1}{2}x^2 - \\htmlClass{m2}{10}x + \\htmlClass{m3}{8} = 0$',
          correspondances: [['a', '2'], ['b', '-10'], ['c', '8']],
          steps: [
            { tag: 'discriminant', text: '$\\Delta = (-\\htmlClass{m2}{10})^2 - 4 \\cdot \\htmlClass{m1}{2} \\cdot \\htmlClass{m3}{8} = 100 - 64 = 36$' },
            { tag: 'racine carrée de Δ', text: '$\\sqrt{36} = 6$' },
          ],
          result: { tag: 'solutions', text: '$x = \\dfrac{10+6}{4} = 4$ ou $x = \\dfrac{10-6}{4} = 1$' },
        },
        {
          kind: 'piege',
          label: 'Erreur de signe classique',
          text:
            'Regarde bien : c\'est **−b**, pas b ! Si tu oublies le signe moins, tu écris ' +
            '$x = \\dfrac{b \\pm \\sqrt{\\Delta}}{2a}$. Ici, ça donne $x=-4$ ou $x=-1$ : deux ' +
            'réponses fausses, même si Δ était bien calculé.',
        },
        {
          kind: 'exemple',
          badge: 'coefficients irrationnels',
          formula: 'Résous $x^2 + 2\\sqrt{2}\\,x - 6 = 0$, puis $x^2 + 6\\sqrt{2}\\,x + 18 = 0$.',
          steps: [
            { tag: 'Δ : élever le coefficient au carré', text: '$\\Delta = \\left(2\\sqrt{2}\\right)^2 - 4 \\cdot 1 \\cdot (-6) = 4 \\cdot 2 + 24 = 32$' },
            { tag: 'simplifier √Δ', text: '$\\sqrt{32} = \\sqrt{16 \\cdot 2} = 4\\sqrt{2}$' },
            { tag: 'racines', text: '$x = \\dfrac{-2\\sqrt{2} \\pm 4\\sqrt{2}}{2}$ : $x = \\dfrac{2\\sqrt{2}}{2} = \\sqrt{2}$ ou $x = \\dfrac{-6\\sqrt{2}}{2} = -3\\sqrt{2}$' },
            { tag: 'seconde équation', text: '$\\Delta = \\left(6\\sqrt{2}\\right)^2 - 4 \\cdot 1 \\cdot 18 = 72 - 72 = 0$ : racine double $x = -\\dfrac{6\\sqrt{2}}{2} = -3\\sqrt{2}$' },
          ],
          result: { tag: 'solutions', text: '$x = \\sqrt{2}$ ou $x = -3\\sqrt{2}$ ; puis $x = -3\\sqrt{2}$ (racine double)' },
        },
        {
          kind: 'astuce',
          label: 'Astuce — un coefficient avec une racine carrée',
          text:
            'La méthode ne change pas : seul le calcul de Δ demande un peu de soin. Élève au carré ' +
            'chaque morceau, $\\left(k\\sqrt{n}\\right)^2 = k^2 \\cdot n$, puis simplifie $\\sqrt{\\Delta}$ en ' +
            'sortant le plus grand carré possible : $\\sqrt{32} = \\sqrt{16 \\cdot 2} = 4\\sqrt{2}$. Les ' +
            'racines se simplifient alors comme des fractions ordinaires.',
        },
        {
          kind: 'exemple',
          badge: 'équation sans solution',
          formula: 'Résous $3x^2 + 12 = 0$, puis $x^2 - 2x + 5 = 0$.',
          steps: [
            { tag: 'b = 0, a et c de même signe', text: '$3x^2 = -12 \\iff x^2 = -4$ : un carré n\'est jamais négatif' },
            { tag: 'seconde équation : le discriminant', text: '$\\Delta = (-2)^2 - 4 \\cdot 1 \\cdot 5 = 4 - 20 = -16 < 0$' },
          ],
          result: { tag: 'solutions', text: 'aucune solution réelle, dans les deux cas : $S = \\varnothing$' },
        },
        {
          kind: 'atelier',
          tag: 'discriminant-racines-widget',
          label: 'Manipule toi-même — a, b, c et le discriminant',
          caption:
            'Fais varier a, b et c : Δ se recalcule en direct. La parabole change de couleur ' +
            'selon le signe de Δ. Quand il y a des racines, regarde S et P (relations de ' +
            'Viète) et la forme factorisée a(x − x₁)(x − x₂). Regarde aussi le sommet : il ' +
            'est toujours à mi-chemin des deux racines ($x_s = \\dfrac{S}{2}$).',
        },
        {
          kind: 'historique',
          titre: 'Un mathématicien indien résolvait déjà ce cas il y a 900 ans',
          text:
            'La formule générale que tu viens de démontrer apparaît déjà vers 1150, sous une ' +
            'autre forme. On la trouve dans le livre Bijaganita du mathématicien indien ' +
            '**Bhāskara II**. Elle donne les deux solutions possibles ' +
            '$\\dfrac{-b\\pm\\sqrt{\\Delta}}{2a}$. Bhāskara est l\'un des premiers à accepter les ' +
            'solutions négatives et irrationnelles (avec une racine qui ne tombe pas juste). ' +
            'Il calcule avec elles sans hésiter. À son époque, et bien après lui, beaucoup ' +
            'de mathématiciens rejetaient encore les nombres négatifs. Ils les trouvaient « ' +
            'absurdes », ou refusaient de les compter comme de vraies solutions. Il faudra ' +
            'encore plusieurs siècles avant que l\'Europe accepte pleinement ce genre de ' +
            'solutions.',
        },
        {
          kind: 'historique',
          titre: 'Un carré, dix racines, trente-neuf : la démonstration en dessin',
          text:
            '**Al-Khwārizmī** apparaît aussi dans [[4e/fonction-second-degre#forme-canonique]]. ' +
            'Vers 820, il résolvait « un carré et dix racines égalent trente-neuf » ($x^2 + ' +
            '10x = 39$), sans aucune lettre. Voici comment. Il dessine un carré de côté x. ' +
            'Il colle contre lui deux rectangles de largeur 5. Puis il ajoute le petit carré ' +
            'qui manque, d\'aire 25. Le grand carré obtenu a pour aire 39 + 25 = 64, donc ' +
            'pour côté 8, et x = 8 − 5 = 3. Remplace 10 par $\\dfrac{b}{a}$ et 39 par ' +
            '$-\\dfrac{c}{a}$. C\'est exactement la démonstration du discriminant ci-dessus, ' +
            'faite avec des figures. La solution négative (−13), elle, n\'avait aucun sens ' +
            'pour lui : une longueur ne peut pas être négative.',
        },
        {
          kind: 'atelier',
          tag: 'completer-le-carre-widget',
          label: 'Manipule toi-même — compléter un vrai carré',
          caption:
            'Al-Khwārizmī résolvait $x^2 + bx = c$ avec un vrai dessin : un carré $x^2$, ' +
            'deux rectangles de largeur $\\dfrac{b}{2}$, et un coin vide. Appuie sur « ' +
            'Compléter le carré ». On ajoute le petit carré $\\left(\\dfrac{b}{2}\\right)^2$ ' +
            'des deux côtés. On obtient un grand carré de côté $x + \\dfrac{b}{2}$, dont on ' +
            'lit la longueur. C\'est exactement l\'étape « compléter le carré » de la ' +
            'démonstration du discriminant.',
        },
        {
          kind: 'exempleLibre',
          label: 'Exemple résolu — lire les solutions sur un graphique',
          blocks: [
            {
              kind: 'para',
              text: R`Les solutions de $f(x) = 0$ se lisent aussi sur le graphique de f. Les points où la courbe coupe l'axe des x ont une ordonnée (une valeur de y) égale à 0. Leurs abscisses (leurs valeurs de x) sont donc les solutions.`,
            },
            {
              kind: 'illustration',
              illustration: {
                kind: 'curvePlot',
                curves: [{ fn: (x) => 0.5 * x * x + x - 1.5, tone: 'accent', xMin: -4.5, xMax: 2.5 }],
                xMin: -4.5,
                xMax: 2.5,
                xTicks: [],
                roots: [
                  { x: -3, label: '−3' },
                  { x: 1, label: '1' },
                ],
                xAxisLabel: 'x',
                yAxisLabel: 'y',
                caption: R`La parabole de $f(x) = 0{,}5x^2+x-1{,}5$ coupe l'axe des x en $-3$ et en $1$.`,
              },
            },
            {
              kind: 'para',
              text: R`**Lecture.** La courbe coupe l'axe des x en deux points, d'abscisses $-3$ et $1$. On lit donc $S = \{-3\,;1\}$.`,
            },
            {
              kind: 'para',
              text: R`**Vérification par le calcul.** $\Delta = 1^2 - 4 \cdot 0{,}5 \cdot (-1{,}5) = 1+3 = 4$. Donc $x = \dfrac{-1 \pm 2}{2 \cdot 0{,}5}$ : $x = 1$ ou $x = -3$. On retrouve les deux lectures.`,
            },
            {
              kind: 'para',
              text: R`Une lecture peut être fausse si la courbe ne coupe pas l'axe sur un trait du quadrillage. Vérifie toujours une solution lue : remplace x par cette valeur dans $f(x)$, tu dois trouver 0.`,
            },
          ],
        },
        {
          kind: 'application',
          titre: 'Trouver le seuil de rentabilité d\'une entreprise',
          illustrations: [
            {
              kind: 'curvePlot',
              curves: [{ fn: (x) => -x * x + 60 * x - 500, tone: 'accent' }],
              shadedRegions: [{ from: 10, to: 50, upper: (x) => -x * x + 60 * x - 500, lower: () => 0, tone: 'good' }],
              xMin: 0,
              xMax: 60,
              xTicks: [10, 30, 50],
              yTicks: [200, 400],
              points: [
                { x: 10, y: 0, label: 'seuil bas', tone: 'bad', labelPos: 'below' },
                { x: 50, y: 0, label: 'seuil haut', tone: 'bad', labelPos: 'below' },
                { x: 30, y: 400, label: 'bénéfice max', tone: 'good', labelPos: 'above' },
              ],
              xAxisLabel: 'quantité vendue x',
              yAxisLabel: 'bénéfice B(x) (€)',
              caption:
                'Exemple avec $B(x)=-x^2+60x-500$ : les deux racines x=10 et x=50 sont les ' +
                'seuils de rentabilité. L\'entreprise gagne de l\'argent entre les deux (zone ' +
                'verte), et elle en perd en dehors.',
            },
          ],
          text:
            'En gestion d\'entreprise, le bénéfice pour $x$ unités vendues s\'écrit souvent ' +
            'avec une fonction du second degré $B(x) = ax^2+bx+c$. Le prix de vente baisse ' +
            'quand on produit plus : c\'est ce qui donne cette forme. Le **seuil de ' +
            'rentabilité** est la quantité à partir de laquelle l\'entreprise commence à ' +
            'gagner de l\'argent. Il correspond aux racines de cette équation : $B(x)=0$. ' +
            'Résoudre $ax^2+bx+c=0$, comme dans ce point, donne directement les deux ' +
            'quantités où le bénéfice vaut 0. Entre ces deux valeurs (ou en dehors, selon le ' +
            'signe de a), l\'entreprise gagne de l\'argent. Sans la formule du discriminant, ' +
            'un gestionnaire devrait tester les quantités une par une pour trouver ce seuil. ' +
            'Avec elle, un seul calcul suffit.',
          domaines: ['Économie', 'Gestion'],
        },
        {
          kind: 'entrainement',
          title: 'Méthode la plus rapide',
          generatorId: 'gen1',
          description: [
            'Reconnais la technique la plus rapide pour résoudre une équation du second ' +
            'degré, puis résous-la. Les techniques : mise en évidence, différence de deux ' +
            'carrés, carré parfait, cas général, mise en évidence généralisée.',
          ],
          chantier: '4e',
          whereLabel: '4e → « 1. Méthode la plus rapide »',
        },
      ],
    },

    {
      id: 'somme-produit',
      number: 3,
      title: R`Somme et produit des racines`,
      kicker: R`x₁ + x₂ = −b⁄a et x₁·x₂ = c⁄a : vérifier, trouver une racine évidente, prévoir les signes`,
      titreCourt: R`Somme et produit`,
      partie: R`Résoudre une équation du second degré`,
      // Redécoupage du 17/12/2026 (synthèses du manuel) : point nouveau, fait de blocs d'anciens points.
      essentiel: [
        R`Relations de Viète : $x_1 + x_2 = -\dfrac{b}{a}$ et $x_1 \cdot x_2 = \dfrac{c}{a}$, sans calculer les racines.`,
        R`Si $a+b+c = 0$, 1 est une racine évidente et l'autre vaut $\dfrac{c}{a}$. Si $P < 0$, les racines sont de signes opposés.`,
      ],
      enTroisPhrases: [
        R`La somme et le produit des racines se calculent sans connaître les racines.`,
        R`$x_1 + x_2 = -\dfrac{b}{a}$ et $x_1 \cdot x_2 = \dfrac{c}{a}$ : ce sont les relations de Viète.`,
        R`Si $a+b+c = 0$, alors 1 est une racine évidente.`,
      ],
      cartes: [
        { question: 'Résous $3x^2 - 5x + 2 = 0$ sans calculer le discriminant.', reponse: '$3 - 5 + 2 = 0$, donc $x_1 = 1$ ; le produit donne $x_2 = \\dfrac{c}{a} = \\dfrac{2}{3}$.' },
        { question: R`Que valent la somme et le produit des racines de $2x^2-6x+1 = 0$ ?`, reponse: R`$S = -\dfrac{b}{a} = 3$ et $P = \dfrac{c}{a} = \dfrac{1}{2}$.` },
        { question: R`Le produit des racines $P = \dfrac{c}{a}$ est négatif : que sais-tu des racines ?`, reponse: R`Elles existent, et elles sont de signes opposés.` },
      ],
      origineCartes: ['resoudre:2', null, null],
      origineBlocs: ['resoudre:2', 'resoudre:30', 'resoudre:31', 'resoudre:32', 'resoudre:33', 'resoudre:34', 'resoudre:35', 'resoudre:36', 'resoudre:37', 'resoudre:38', 'resoudre:39', 'resoudre:40', 'resoudre:41', 'resoudre:42', 'resoudre:43', 'resoudre:63', 'resoudre:64'],
      blocks: [
        { kind: 'video', title: 'Résoudre une équation du second degré (3/3) : cas caché, Viète, factorisation', youtubeId: 'PvUzvCBSqks' },
        { kind: 'subheading', text: 'Somme et produit des racines (relations de Viète)' },
        {
          kind: 'para',
          text:
            'Connaître la somme et le produit des racines, ça sert à vérifier une solution. ' +
            'Ou à retrouver une racine si tu connais déjà l\'autre. Pas besoin de refaire ' +
            'tout le calcul du discriminant ! Ces deux formules s\'appellent les **relations ' +
            'de Viète**.',
        },
        {
          kind: 'rappel',
          label: 'Relations de Viète',
          items: [
            'Pour une équation $ax^2+bx+c=0$ ($\\Delta \\geq 0$ ; si $\\Delta = 0$, la racine double ' +
              'compte deux fois), la somme des racines vaut ' +
              '$x_1+x_2 = -\\dfrac{b}{a}$.',
            'Le produit des racines vaut $x_1 \\cdot x_2 = \\dfrac{c}{a}$.',
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — relations de Viète',
          blocks: [
            {
              kind: 'para',
              text:
                'On part des deux racines données par la formule du discriminant (avec ' +
                '$\\Delta > 0$) : $x_1 = \\dfrac{-b+\\sqrt{\\Delta}}{2a}$ et ' +
                '$x_2 = \\dfrac{-b-\\sqrt{\\Delta}}{2a}$.',
            },
            {
              kind: 'para',
              text:
                '**Somme.** On additionne les deux fractions, même dénominateur $2a$ : ' +
                '$x_1+x_2 = \\dfrac{(-b+\\sqrt{\\Delta})+(-b-\\sqrt{\\Delta})}{2a}$. Au numérateur, ' +
                'les termes en $\\sqrt{\\Delta}$ s\'annulent ($+\\sqrt{\\Delta}-\\sqrt{\\Delta}=0$), ' +
                'il reste $-b-b=-2b$ : $x_1+x_2 = \\dfrac{-2b}{2a} = -\\dfrac{b}{a}$.',
            },
            {
              kind: 'para',
              text:
                '**Produit.** On multiplie les deux fractions : ' +
                '$x_1 \\cdot x_2 = \\dfrac{(-b+\\sqrt{\\Delta})(-b-\\sqrt{\\Delta})}{(2a)^2}$. Le ' +
                'numérateur est de la forme $(u+v)(u-v)=u^2-v^2$ avec $u=-b$ et ' +
                '$v=\\sqrt{\\Delta}$ : $(-b)^2-(\\sqrt{\\Delta})^2 = b^2-\\Delta$.',
            },
            {
              kind: 'para',
              text:
                'On remplace $\\Delta$ par $b^2-4ac$ : $b^2-\\Delta = b^2-(b^2-4ac) = 4ac$. ' +
                'Donc $x_1 \\cdot x_2 = \\dfrac{4ac}{4a^2} = \\dfrac{c}{a}$.',
            },
            {
              kind: 'para',
              text:
                '**Cas Δ = 0.** Les deux racines sont confondues : $x_1 = x_2 = -\\dfrac{b}{2a}$. ' +
                'Donc $x_1+x_2 = -\\dfrac{2b}{2a} = -\\dfrac{b}{a}$ et ' +
                '$x_1 \\cdot x_2 = \\dfrac{b^2}{4a^2}$. Or $\\Delta = 0$ veut dire $b^2 = 4ac$ : ' +
                '$x_1 \\cdot x_2 = \\dfrac{4ac}{4a^2} = \\dfrac{c}{a}$. Les deux relations valent ' +
                'donc pour $\\Delta \\geq 0$. $\\qquad \\blacksquare$',
            },
          ],
        },
        {
          kind: 'historique',
          titre: 'Pourquoi ces relations portent le nom de Viète',
          text:
            'Ces relations entre les racines et les coefficients a, b, c portent le nom d\'un ' +
            'mathématicien français. Il s\'agit de **François Viète** (1540–1603), qui les ' +
            'établit à la fin du 16e siècle. Mais il a fait bien plus que ces deux formules. ' +
            'Viète est le premier à utiliser partout des **lettres**, pour les nombres ' +
            'connus comme pour les inconnues. Avant lui, les mathématiciens résolvaient ' +
            'chaque équation au cas par cas, avec des nombres précis. Ils n\'avaient pas de ' +
            'méthode générale, écrite une fois pour toutes. Avec ce langage de lettres, ' +
            'Viète invente ce qu\'on appelle aujourd\'hui l\'algèbre « littérale ». C\'est ' +
            'l\'algèbre que tu pratiques dans tout ce chapitre.',
          image: {
            src: '/images/historique/viete.jpg',
            alt: 'Portrait de François Viète',
            caption: 'François Viète (1540–1603), portrait d\'époque.',
          },
        },
        { kind: 'subheading', text: 'Deux raccourcis tirés de Viète' },
        {
          kind: 'rappel',
          label: 'Racine évidente',
          items: [
            'Si $a + b + c = 0$, alors $x_1 = 1$ est racine : remplace x par 1, il reste $a ' +
            '+ b + c$. On dit que c\'est une **racine évidente** : on la trouve sans calcul. ' +
            'Le produit des racines donne l\'autre : $x_2 = \\dfrac{c}{a}$.',
            'Si $a - b + c = 0$, alors $x_1 = -1$ est racine, et $x_2 = -\\dfrac{c}{a}$.',
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — racine évidente',
          blocks: [
            {
              kind: 'para',
              text:
                'On suppose $a+b+c=0$, avec $a \\neq 0$. **Étape 1 — 1 est racine.** On remplace x ' +
                'par 1 : $a \\cdot 1^2 + b \\cdot 1 + c = a+b+c = 0$.',
            },
            {
              kind: 'para',
              text:
                '**Étape 2 — factoriser.** De $a+b+c=0$, on tire $b = -a-c$. Donc ' +
                '$ax^2+bx+c = ax^2-(a+c)x+c = ax^2-ax-cx+c = ax(x-1)-c(x-1) = (x-1)(ax-c)$.',
            },
            {
              kind: 'para',
              text:
                '**Étape 3 — produit nul.** $(x-1)(ax-c) = 0 \\iff x = 1$ ou $ax = c$, soit ' +
                '$x = \\dfrac{c}{a}$ (possible car $a \\neq 0$).',
            },
            {
              kind: 'para',
              text:
                'Même chemin si $a-b+c=0$ : x = −1 donne $a-b+c=0$, et $b = a+c$ donne ' +
                '$ax^2+bx+c = (x+1)(ax+c)$, d\'où $x=-1$ ou $x=-\\dfrac{c}{a}$. $\\qquad \\blacksquare$',
            },
          ],
        },
        {
          kind: 'exemple',
          badge: 'racine évidente — a + b + c = 0',
          formula: 'Résous $3x^2 - 5x + 2 = 0$ sans calculer le discriminant.',
          steps: [
            { tag: 'tester a + b + c', text: '$3 - 5 + 2 = 0$ : $x_1 = 1$ est racine' },
            { tag: 'l\'autre racine par le produit', text: '$x_1 \\cdot x_2 = \\dfrac{c}{a} = \\dfrac{2}{3}$, donc $x_2 = \\dfrac{2}{3}$' },
          ],
          result: { tag: 'solutions', text: '$x = 1$ ou $x = \\dfrac{2}{3}$' },
        },
        {
          kind: 'astuce',
          label: 'Racine évidente ou discriminant ? Les deux sont justes',
          text:
            'Quand $a+b+c=0$ (ou $a-b+c=0$), tu as le choix. La racine évidente est plus ' +
            'rapide, mais le discriminant marche aussi. Par exemple, l\'équation du cas ' +
            'général $2x^2-10x+8=0$ vérifie $2-10+8=0$. Donc $x_1 = 1$ et $x_2 = ' +
            '\\dfrac{8}{2} = 4$, sans calculer Δ. Ce sont les mêmes solutions qu\'avec le ' +
            'discriminant, au point [[#formule-discriminant]].',
        },
        {
          kind: 'atelier',
          tag: 'methodes-resolution-widget',
          label: 'Manipule toi-même — les 6 situations en un coup d\'œil',
          caption:
            'Règle a, b et c, ou choisis une équation du cours. L\'atelier allume la ' +
            'situation qui s\'applique, et affiche la résolution qui va avec. Les situations ' +
            ': c = 0, ou b = 0 avec a et c de signes opposés, ou de même signe. Il y a aussi ' +
            'le carré parfait, la racine évidente et le cas général. Quand plusieurs ' +
            'situations marchent, elles s\'allument toutes. Le cas caché, lui, ne se voit que ' +
            'dans la forme de l\'énoncé.',
        },
        {
          kind: 'rappel',
          label: 'Le signe des racines, sans les calculer',
          items: [
            'Si $P = \\dfrac{c}{a} < 0$, les deux racines existent et sont de **signes opposés** (inutile ' +
              'de vérifier Δ : il est forcément positif).',
            'Si $\\Delta > 0$ et $P > 0$, elles ont le même signe : celui de $S = -\\dfrac{b}{a}$.',
          ],
        },
        {
          kind: 'exemple',
          badge: 'signe des racines',
          formula: 'Sans les calculer, donne le signe des racines de $x^2 - 3x - 10 = 0$, puis de $2x^2 + 7x + 3 = 0$.',
          steps: [
            { tag: 'première équation', text: '$P = -10 < 0$ : deux racines de signes opposés (ce sont 5 et −2)' },
            { tag: 'seconde équation', text: '$\\Delta = 49 - 24 = 25 > 0$, $P = \\dfrac{3}{2} > 0$ et $S = -\\dfrac{7}{2} < 0$ : deux racines négatives (ce sont $-\\dfrac{1}{2}$ et $-3$)' },
          ],
          result: { tag: 'à retenir', text: 'Le signe de P, puis celui de S, suffisent.' },
        },
        {
          kind: 'atelier',
          tag: 'viete-racines-widget',
          label: 'Manipule toi-même — racines, somme et produit',
          caption:
            'Fais glisser les deux racines : la parabole a(x − x₁)(x − x₂) se redessine. Tu ' +
            'vois aussi S = x₁ + x₂, P = x₁·x₂ et l\'équation x² − Sx + P = 0. Sans calculer ' +
            'les racines, les signes de P et de S disent déjà si elles ont le même signe. ' +
            'Quand $a + b + c = 0$, $x = 1$ est une racine évidente, et l\'autre vaut ' +
            '$\\dfrac{c}{a}$.',
        },
        {
          kind: 'entrainement',
          title: 'Méthode et nombre de solutions',
          generatorId: 'gen113',
          description: [
            'Série rapide. Pour chaque équation, reconnais le raccourci ou le cas général. ' +
            'Les raccourcis : mise en évidence, différence de deux carrés, aucune solution, ' +
            'carré parfait, racine évidente. Donne le nombre de solutions en une ligne, puis ' +
            'les solutions quand elles sont évidentes.',
          ],
          chantier: '4e',
          whereLabel: '4e → « 113. Méthode et nombre de solutions »',
        },
        {
          kind: 'entrainement',
          title: 'Signe des racines sans les calculer',
          generatorId: 'gen114',
          description: [
            'Sans résoudre l\'équation, décide du signe de ses racines. Regarde le produit P ' +
            '= c⁄a, puis Δ si P > 0, puis la somme S = −b⁄a. Variante : une racine évidente, ' +
            'puis l\'autre par le produit.',
          ],
          chantier: '4e',
          whereLabel: '4e → « 114. Signe des racines sans les calculer »',
        },
      ],
    },

    {
      id: 'factoriser-ecrire',
      number: 4,
      title: R`Factoriser un trinôme et écrire une équation à partir de ses solutions`,
      kicker: R`a(x − x₁)(x − x₂), puis x² − Sx + P = 0`,
      titreCourt: R`Factoriser, écrire l'équation`,
      partie: R`Résoudre une équation du second degré`,
      // Redécoupage du 17/12/2026 (synthèses du manuel) : point nouveau, fait de blocs d'anciens points.
      essentiel: [
        R`Si $\Delta \geq 0$, $ax^2+bx+c = a(x-x_1)(x-x_2)$ : c'est la forme factorisée.`,
        R`Une équation de solutions $x_1$ et $x_2$ s'écrit $a(x-x_1)(x-x_2)=0$, ou $x^2 - Sx + P = 0$ à un facteur près.`,
      ],
      enTroisPhrases: [
        R`Les racines servent à écrire le trinôme comme un produit de facteurs.`,
        R`Si $\Delta \geq 0$ : $ax^2+bx+c = a(x-x_1)(x-x_2)$.`,
        R`Dans l'autre sens, deux solutions données donnent l'équation $x^2 - Sx + P = 0$.`,
      ],
      cartes: [
        { question: 'Écris une équation de solutions 2 et 5 sous la forme $x^2 - Sx + P = 0$.', reponse: '$S = 7$ et $P = 10$ : $x^2 - 7x + 10 = 0$.' },
        { question: R`Factorise $x^2-5x+6$ à l'aide de ses racines.`, reponse: R`Ses racines sont 2 et 3 : $x^2-5x+6 = (x-2)(x-3)$.` },
        { question: R`Quelle équation a pour solutions 3 et −7 ?`, reponse: R`$a(x-3)(x+7) = 0$, avec $a \neq 0$.` },
      ],
      origineCartes: ['resoudre:3', null, null],
      origineBlocs: ['resoudre:44', 'resoudre:45', 'resoudre:46', 'resoudre:47', null, 'resoudre:48', 'resoudre:49', 'resoudre:50', 'resoudre:51', 'resoudre:52', 'resoudre:60'],
      blocks: [
        { kind: 'subheading', text: 'Factoriser un trinôme grâce à ses racines' },
        {
          kind: 'para',
          text:
            'Il y a encore une chose à savoir sur $x_1$ et $x_2$. Ils permettent aussi ' +
            'd\'**écrire le trinôme sous forme factorisée**, sans jamais développer. La forme ' +
            'factorisée écrit le trinôme comme un produit de **facteurs** : des expressions ' +
            'multipliées entre elles. Elle rendra l\'étude du signe d\'un trinôme ' +
            '(point [[#etudier-signe]]) beaucoup plus simple. Le signe d\'un produit de deux facteurs du ' +
            'premier degré se lit bien plus facilement que celui de $ax^2+bx+c$.',
        },
        {
          kind: 'rappel',
          label: 'Forme factorisée du trinôme',
          items: [
            "Si $\\Delta \\geq 0$, avec $x_1$ et $x_2$ les racines de $ax^2+bx+c=0$ (éventuellement " +
              "confondues si $\\Delta=0$), alors pour tout x réel : " +
              '$ax^2+bx+c = a(x-x_1)(x-x_2)$.',
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — forme factorisée',
          blocks: [
            {
              kind: 'para',
              text:
                'Cette fois, on part de la forme factorisée elle-même. On va retrouver ' +
                '$ax^2+bx+c$ en la distribuant. Puis on utilisera les relations de Viète, ' +
                'démontrées au point [[#somme-produit]].',
            },
            {
              kind: 'para',
              text:
                "**Étape 1 — distribuer** $(x-x_1)(x-x_2)$. Chaque terme du premier facteur " +
                'multiplie chaque terme du second : ' +
                '$(x-x_1)(x-x_2) = x \\cdot x - x \\cdot x_2 - x_1 \\cdot x + x_1 \\cdot x_2 = ' +
                'x^2 - (x_1+x_2)x + x_1 x_2$, en regroupant les deux termes en x.',
            },
            {
              kind: 'para',
              text:
                '**Étape 2 — remultiplier par a.** ' +
                '$a(x-x_1)(x-x_2) = a\\left[x^2 - (x_1+x_2)x + x_1 x_2\\right]$.',
            },
            {
              kind: 'para',
              text:
                '**Étape 3 — remplacer par les relations de Viète.** On a démontré ' +
                'au point [[#somme-produit]] que $x_1+x_2 = -\\dfrac{b}{a}$ et $x_1 \\cdot x_2 = \\dfrac{c}{a}$ : ' +
                '$a\\left[x^2 - \\left(-\\dfrac{b}{a}\\right)x + \\dfrac{c}{a}\\right] = ' +
                'a\\left[x^2 + \\dfrac{b}{a}x + \\dfrac{c}{a}\\right]$.',
            },
            {
              kind: 'para',
              text:
                '**Étape 4 — distribuer le a.** ' +
                '$a \\cdot x^2 + a \\cdot \\dfrac{b}{a}x + a \\cdot \\dfrac{c}{a} = ax^2+bx+c$, ' +
                'puisque $a$ se simplifie avec le $a$ du dénominateur dans les deux derniers termes.',
            },
            {
              kind: 'para',
              text:
                'Donc, pour $\\Delta \\geq 0$ : $a(x-x_1)(x-x_2) = ax^2+bx+c$. $\\qquad \\blacksquare$',
            },
          ],
        },
        {
          kind: 'exemple',
          badge: R`factoriser à l'aide des racines`,
          formula: R`Factorise $2x^2+x-6$, puis $x^2+x+1$.`,
          steps: [
            { tag: 'racines du premier trinôme', text: R`$\Delta = 1+48 = 49$, donc $x = \dfrac{-1 \pm 7}{4}$ : $x_1 = \dfrac{3}{2}$ et $x_2 = -2$` },
            { tag: 'a(x − x₁)(x − x₂), avec a = 2', text: R`$2x^2+x-6 = 2\left(x-\dfrac{3}{2}\right)(x+2) = (2x-3)(x+2)$` },
            { tag: 'second trinôme', text: R`$\Delta = 1-4 = -3 < 0$ : aucune racine, donc pas de factorisation de cette forme` },
          ],
          result: { tag: 'à retenir', text: R`Pour factoriser avec les racines, il faut $\Delta \geq 0$.` },
        },
        { kind: 'subheading', text: 'Écrire une équation à partir de ses solutions' },
        {
          kind: 'rappel',
          label: 'Forme factorisée',
          items: [
            'Si $x_1$ et $x_2$ sont les solutions d\'une équation du second degré, alors cette ' +
              'équation s\'écrit : $a(x-x_1)(x-x_2)=0$, avec $a \\neq 0$.',
          ],
        },
        {
          kind: 'para',
          text:
            'Par exemple : 3 et −7 sont solutions ? Alors l\'équation est $a(x-3)(x+7)=0$, avec ' +
            '$a \\neq 0$.',
        },
        {
          kind: 'rappel',
          label: 'Forme x² − Sx + P = 0',
          items: [
            'S, c\'est la somme des racines. P, c\'est leur produit. On peut aussi écrire ' +
              'l\'équation comme ça, à un facteur a près : $x^2 - Sx + P = 0$.',
          ],
        },
        {
          kind: 'exemple',
          badge: 'application directe',
          steps: [
            { tag: 'racines données', text: '$x_1=2$ et $x_2=5$' },
            { tag: 'somme et produit', text: '$S = x_1+x_2 = 7$, $P = x_1 \\cdot x_2 = 10$' },
          ],
          result: { tag: 'équation', text: '$x^2 - 7x + 10 = 0$' },
        },
        {
          kind: 'entrainement',
          title: 'Relations entre racines et coefficients',
          generatorId: 'gen67',
          description: [
            'Calcule la somme et le produit des racines (relations de Viète). Factorise le ' +
            'côté gauche à partir de ses racines. Puis construis une équation à partir de ' +
            'ses solutions.',
          ],
          chantier: '4e',
          whereLabel: '4e → « 67. Relations entre racines et coefficients »',
        },
      ],
    },

    {
      id: 'parametre-bicarree',
      number: 5,
      title: R`Une équation avec un paramètre, une équation bicarrée`,
      kicker: R`Δ dépend de m ; poser t = x²`,
      titreCourt: R`Paramètre et bicarrée`,
      partie: R`Résoudre une équation du second degré`,
      // Redécoupage du 17/12/2026 (synthèses du manuel) : point nouveau, fait de blocs d'anciens points.
      essentiel: [
        R`Avec un paramètre m, Δ dépend de m. Pour une racine double, on résout $\Delta = 0$. Puis on discute selon le signe de Δ.`,
        R`Équation bicarrée : on pose $t = x^2$ (avec $t \geq 0$), on résout en t, puis on revient à x.`,
      ],
      enTroisPhrases: [
        R`Un paramètre est un nombre fixé, mais inconnu, dans l'équation.`,
        R`Le nombre de solutions dépend alors du signe de $\Delta$, qui dépend du paramètre.`,
        R`Pour une équation bicarrée, on pose $t = x^2$ et on rejette les valeurs de t négatives.`,
      ],
      cartes: [
        { question: R`Pour quelles valeurs de m l'équation $x^2+mx+4 = 0$ a-t-elle une racine double ?`, reponse: R`$\Delta = m^2-16 = 0$ : $m = 4$ ou $m = -4$.` },
        { question: R`Comment résoudre $x^4-5x^2+4 = 0$ ?`, reponse: R`On pose $t = x^2$ : $t^2-5t+4 = 0$ donne $t = 1$ ou $t = 4$. Puis $x = \pm 1$ ou $x = \pm 2$.` },
      ],
      origineCartes: [null, null],
      origineBlocs: ['resoudre:53', 'resoudre:54', 'resoudre:55', 'resoudre:56', 'resoudre:57', 'resoudre:61', 'resoudre:62'],
      blocks: [
        { kind: 'subheading', text: 'Une équation avec un paramètre' },
        {
          kind: 'exemple',
          badge: 'paramètre m — racine double',
          formula: 'Le réel m est un **paramètre** : un nombre fixé, mais qu\'on ne connaît ' +
                   'pas. Pour quelles valeurs de m l\'équation $x^2 + mx + 4 = 0$ a-t-elle ' +
                   'une racine double ? Combien de solutions a-t-elle selon m ?',
          steps: [
            { tag: 'Δ dépend de m', text: '$\\Delta = m^2 - 4\\cdot1\\cdot4 = m^2 - 16$' },
            { tag: 'racine double : Δ = 0', text: '$m^2 = 16 \\iff m = 4$ ou $m = -4$ (racine double $x = -2$, puis $x = 2$)' },
            { tag: 'discussion', text: '$\\Delta > 0 \\iff m < -4$ ou $m > 4$ : deux solutions ; $-4 < m < 4$ : aucune solution' },
          ],
          result: { tag: 'résultat', text: 'racine double pour $m = \\pm 4$ ; deux solutions si $|m| > 4$, aucune si $|m| < 4$.' },
        },
        {
          kind: 'atelier',
          tag: 'parametre-m-widget',
          label: 'Manipule toi-même — faire varier le paramètre',
          caption:
            'Fais varier m : la parabole se déplace et le nombre de solutions change. Le ' +
            'graphique du bas trace Δ en fonction de m. Là où il coupe l\'axe, on lit les ' +
            'valeurs de m qui donnent une racine double. Avec mx² + 2x + 1, regarde ce qui ' +
            'se passe en m = 0.',
        },
        {
          kind: 'exemple',
          badge: 'pour aller plus loin — équation bicarrée',
          formula: 'Résous $x^4 - 5x^2 + 4 = 0$ (une équation **bicarrée** : seulement x⁴, x² et un nombre).',
          steps: [
            { tag: 'poser t = x² (avec t ≥ 0)', text: '$t^2 - 5t + 4 = 0$ : $a + b + c = 0$, donc $t = 1$ ou $t = 4$' },
            { tag: 'revenir à x', text: '$x^2 = 1 \\iff x = \\pm 1$ ; $x^2 = 4 \\iff x = \\pm 2$ — une valeur de t négative aurait été rejetée' },
          ],
          result: { tag: 'solutions', text: '$x \\in \\{-2;-1;1;2\\}$' },
        },
        {
          kind: 'atelier',
          tag: 'bicarree-widget',
          label: 'Manipule toi-même — équation bicarrée : poser t = x²',
          caption:
            'Règle b et c dans x⁴ + bx² + c = 0. En haut, tu vois la parabole en t et ses ' +
            'racines t₁ et t₂. En bas, chaque valeur de t positive donne deux solutions sur ' +
            'l\'axe des x : −√t et √t. Si t = 0, il n\'y en a qu\'une. Une valeur de t négative ' +
            'est barrée, car x² ne peut pas être négatif. Le premier exemple est celui du ' +
            'cours.',
        },
        {
          kind: 'entrainement',
          title: 'Équation à paramètre m',
          generatorId: 'gen115',
          description: [
            'Calcule le discriminant Δ(m) d’une équation qui dépend d’un réel m. Trouve les ' +
            'valeurs de m qui donnent une racine double. Étudie le signe de Δ(m), puis ' +
            'discute le nombre de solutions selon m.',
          ],
          chantier: '4e',
          whereLabel: '4e → « 115. Équation à paramètre m »',
        },
        {
          kind: 'entrainement',
          title: 'Bicarrées et changement de variable',
          generatorId: 'gen116',
          description: [
            'Résous une équation bicarrée (x⁴, x²) ou du type (x² − 1)² − 5(x² − 1) + 4 = 0. ' +
            'Pose une nouvelle inconnue t, et résous en t. Rejette les valeurs impossibles ' +
            '(un carré n’est jamais négatif), puis reviens à x.',
          ],
          chantier: '4e',
          whereLabel: '4e → « 116. Bicarrées et changement de variable »',
        },
      ],
    },

    {
      id: 'etudier-signe',
      number: 6,
      title: "Étudier le signe d'un trinôme",
      kicker: 'un tableau de signes en 3 étapes, toujours dans le même ordre',
      titreCourt: 'Signe d\'un trinôme',
      partie: R`Étudier un signe`,
      // Redécoupage du 17/12/2026 (synthèses du manuel) : héritier principal de l'ancien point « signe-trinome ».
      anciensIds: ['signe-trinome'],
      essentiel: [
        'Trois étapes, toujours dans le même ordre. Calcule les racines. Regarde le signe de ' +
        'a : c\'est le signe du trinôme **à l\'extérieur** des racines. Trouve ' +
        'l\'intervalle-solution selon le symbole.',
        'Si $\\Delta < 0$, le trinôme a toujours le signe de a. Si $\\Delta = 0$, il a le ' +
        'signe de a partout, et il est nul en la racine double. Si $\\Delta > 0$, il a le ' +
        'signe opposé à a entre les racines.',
      ],
      enTroisPhrases: [
        'On cherche où le trinôme $ax^2+bx+c$ est positif, négatif ou nul.',
        'On calcule les racines : à l\'**extérieur** des racines, le trinôme a le signe de $a$.',
        'Entre les racines, il a le signe contraire ; si $\\Delta < 0$, il a partout le signe de $a$.',
      ],
      cartes: [
        { question: 'Quel est le signe de $ax^2 + bx + c$ entre ses deux racines ?', reponse: 'Le signe opposé à celui de a.' },
        { question: R`Quel est le signe de $-x^2+2x+3$ entre ses racines −1 et 3 ?`, reponse: R`Positif : entre les racines, c'est le signe opposé à celui de $a = -1$.` },
        { question: R`Quel est le signe de $ax^2+bx+c$ si $\Delta < 0$ ?`, reponse: R`Toujours le signe de a, et il n'est jamais nul.` },
      ],
      origineCartes: ['signe-trinome:0', null, null],
      utilise: [
        { cible: '4e/fonction-second-degre#signes-variations', poids: 'utile', rappel: 'Le signe de a donne l\'allure : si $a > 0$, la parabole est ouverte vers le haut et a un **minimum** ; si $a < 0$, elle est ouverte vers le bas et a un **maximum**. Le terme c est l\'ordonnée à l\'origine : $f(0) = c$. Tableau de signes : à l\'extérieur des zéros, f(x) a le signe de a ; entre les zéros, le signe opposé.' },
      ],
      origineBlocs: ['signe-trinome:0', 'signe-trinome:1', 'signe-trinome:2', 'signe-trinome:3', 'signe-trinome:4', 'signe-trinome:5', null],
      blocks: [
        { kind: 'video', title: 'Étudier le signe d\'un trinôme', youtubeId: 'gZ82w5l4vWQ' },
        {
          kind: 'para',
          text:
            'Pour résoudre $ax^2+bx+c \\lozenge 0$ (◇ veut dire $<, >, \\le, \\ge$), il faut ' +
            'savoir où le trinôme est positif, négatif ou nul. Un **tableau de signes** le ' +
            'montre. Pour le remplir, fais toujours les 3 mêmes étapes :',
        },
        {
          kind: 'methode',
          items: [
            "Calcule les racines du trinôme, s'il y en a.",
            'Regarde le signe de a. C\'est le signe du trinôme **à l\'extérieur** des racines.',
            'Trouve l\'intervalle-solution, selon le symbole ◇.',
          ],
        },
        {
          kind: 'featureTable',
          caption: 'Les trois cas possibles, selon le signe de Δ',
          headers: ['Discriminant', 'Signe du trinôme'],
          rows: [
            ['Δ < 0', 'toujours le signe de a, jamais nul'],
            ['Δ = 0 (racine double r)', 'signe de a partout, nul seulement en x = r'],
            ['Δ > 0 (racines r₁ < r₂)', 'signe de a à l\'extérieur de [r₁;r₂], signe opposé entre les deux'],
          ],
        },
        {
          kind: 'illustrationGroup',
          items: [
            {
              kind: 'curvePlot',
              curves: [
                { fn: (x) => x * x - x - 6, tone: 'good', xMin: -3.5, xMax: -2 },
                { fn: (x) => x * x - x - 6, tone: 'bad', xMin: -2, xMax: 3 },
                { fn: (x) => x * x - x - 6, tone: 'good', xMin: 3, xMax: 4.5 },
              ],
              xMin: -3.5,
              xMax: 4.5,
              xTicks: [],
              showYAxis: false,
              roots: [
                { x: -2, label: '−2' },
                { x: 3, label: '3' },
              ],
              xAxisLabel: '',
              yAxisLabel: '',
              caption:
                '$\\Delta > 0$ : $x^2-x-6$ est positif (vert) hors de $[-2;3]$, négatif (rouge) entre. ' +
                '$x^2-x-6 \\geq 0$ : $S = ]-\\infty;-2] \\cup [3;+\\infty[$.',
            },
            {
              kind: 'curvePlot',
              curves: [{ fn: (x) => (x - 3) * (x - 3), tone: 'good', xMin: 0.5, xMax: 5.5 }],
              xMin: 0.5,
              xMax: 5.5,
              xTicks: [],
              showYAxis: false,
              roots: [{ x: 3, label: '3' }],
              xAxisLabel: '',
              yAxisLabel: '',
              caption:
                '$\\Delta = 0$ : $x^2-6x+9$ est positif, sauf en 3 où il est nul. ' +
                '$> 0$ : $S = \\mathbb{R} \\setminus \\{3\\}$ ; $\\le 0$ : $S = \\{3\\}$.',
            },
            {
              kind: 'curvePlot',
              curves: [{ fn: (x) => x * x + x + 1, tone: 'good', xMin: -3, xMax: 2 }],
              xMin: -3,
              xMax: 2,
              xTicks: [],
              showYAxis: false,
              xAxisLabel: '',
              yAxisLabel: '',
              caption:
                '$\\Delta < 0$ : $x^2+x+1$ est toujours positif. ' +
                '$> 0$ : $S = \\mathbb{R}$ ; $< 0$ : $S = \\varnothing$.',
            },
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — signe du trinôme',
          blocks: [
            {
              kind: 'para',
              text:
                'On suppose d\'abord $\\Delta > 0$, avec deux racines $x_1 < x_2$. On a ' +
                'démontré au point [[#factoriser-ecrire]] que $ax^2+bx+c = a(x-x_1)(x-x_2)$. Le signe du trinôme ' +
                'est donc celui d\'un produit de trois facteurs : $a$, $x-x_1$ et $x-x_2$.',
            },
            {
              kind: 'signTable',
              caption: 'Signe de (x − x₁)(x − x₂), avec x₁ < x₂',
              rows: [
                {
                  label: 'x',
                  cells: [
                    { text: '−∞', tone: 'plain' },
                    { text: '', tone: 'plain' },
                    { text: 'x₁', tone: 'zero' },
                    { text: '', tone: 'plain' },
                    { text: 'x₂', tone: 'zero' },
                    { text: '', tone: 'plain' },
                    { text: '+∞', tone: 'plain' },
                  ],
                },
                {
                  label: 'x − x₁',
                  cells: [
                    { text: '', tone: 'plain' },
                    { text: '−', tone: 'neg' },
                    { text: '0', tone: 'zero' },
                    { text: '+', tone: 'pos' },
                    { text: '+', tone: 'zero' },
                    { text: '+', tone: 'pos' },
                    { text: '', tone: 'plain' },
                  ],
                },
                {
                  label: 'x − x₂',
                  cells: [
                    { text: '', tone: 'plain' },
                    { text: '−', tone: 'neg' },
                    { text: '−', tone: 'zero' },
                    { text: '−', tone: 'neg' },
                    { text: '0', tone: 'zero' },
                    { text: '+', tone: 'pos' },
                    { text: '', tone: 'plain' },
                  ],
                },
                {
                  label: 'produit',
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
                '**À l\'extérieur des racines** ($x < x_1$ ou $x > x_2$), les deux facteurs ' +
                'ont le même signe. Leur produit est positif, et le trinôme a le signe de ' +
                '$a$. **Entre les racines**, ils ont des signes opposés. Le produit est ' +
                'négatif, et le trinôme a le signe opposé à celui de $a$. Il est nul en ' +
                '$x_1$ et en $x_2$.',
            },
            {
              kind: 'para',
              text:
                '**Si Δ = 0**, avec la racine double $x_1$ : $ax^2+bx+c = a(x-x_1)^2$. Un ' +
                'carré est positif, et nul seulement en $x_1$. Le trinôme a donc le signe de ' +
                '$a$ partout, et il s\'annule seulement en $x_1$.',
            },
            {
              kind: 'para',
              text:
                '**Si Δ < 0**, on reprend l\'étape 4 de la démonstration de la formule du ' +
                'discriminant : $ax^2+bx+c = a\\left[\\left(x+\\dfrac{b}{2a}\\right)^2 - ' +
                '\\dfrac{\\Delta}{4a^2}\\right]$. Comme $\\Delta < 0$, le nombre ' +
                '$-\\dfrac{\\Delta}{4a^2}$ est positif, et jamais nul. Le crochet est la somme ' +
                'd\'un carré et de ce nombre : il est donc toujours plus grand que 0. Le ' +
                'trinôme a donc le signe de $a$ partout, et ne s\'annule jamais. $\\qquad ' +
                '\\blacksquare$',
            },
          ],
        },
        {
          kind: 'exemple',
          badge: R`a < 0 : les signes s'inversent`,
          formula: R`Étudie le signe de $-x^2+2x+3$, puis celui de $-(x-3)^2$.`,
          steps: [
            { tag: '1 — racines', text: R`$\Delta = 4+12 = 16$, donc $x = \dfrac{-2 \pm 4}{-2}$ : $x_1 = -1$ et $x_2 = 3$` },
            { tag: '2 — signe de a', text: R`$a = -1 < 0$ : le trinôme est négatif à l'extérieur des racines, positif entre elles` },
            { tag: 'second trinôme', text: R`$-(x-3)^2$ a une racine double, 3, et $a = -1 < 0$ : il est négatif partout, et nul seulement en 3` },
          ],
          result: { tag: 'à retenir', text: R`Le signe de a décide de tout : si $a < 0$, tous les signes s'inversent.` },
        },
      ],
    },

    {
      id: 'inequation-second-degre',
      number: 7,
      title: R`Résoudre une inéquation du second degré`,
      kicker: R`tout à gauche, tableau de signes, intervalles — la notation à crochets inversés`,
      titreCourt: R`Inéquation du second degré`,
      partie: R`Étudier un signe`,
      // Redécoupage du 17/12/2026 (synthèses du manuel) : point nouveau, fait de blocs d'anciens points.
      essentiel: [
        R`Pour résoudre une inéquation : tout à gauche, tableau de signes, intervalles qui conviennent au symbole, puis S.`,
        'Crochet ouvert vers l\'intérieur : borne exclue ; vers l\'extérieur : borne incluse. $-\\infty$ et $+\\infty$ ne sont jamais inclus.',
      ],
      enTroisPhrases: [
        R`Une inéquation du second degré se résout avec le tableau de signes du trinôme.`,
        R`On passe tout à gauche, puis on garde les intervalles qui conviennent au symbole.`,
        R`Crochet ouvert vers l'intérieur : borne exclue ; $-\infty$ et $+\infty$ ne sont jamais inclus.`,
      ],
      cartes: [
        { question: 'Résous $x^2 - x - 6 \\geq 0$.', reponse: 'Racines −2 et 3, $a > 0$ : $S = ]-\\infty;-2] \\cup [3;+\\infty[$.' },
        { question: 'Résous $x^2 + x + 1 < 0$.', reponse: '$\\Delta = -3 < 0$ et $a > 0$ : le trinôme est toujours positif, donc $S = \\varnothing$.' },
        { question: 'Dans $]-2;3]$, quelles bornes sont incluses ?', reponse: 'Seulement 3 : −2 est exclu (crochet ouvert vers l\'intérieur).' },
        { question: R`Quelle est la première chose à faire pour résoudre $x^2 < 4x$ ?`, reponse: R`Tout passer à gauche : $x^2-4x < 0$, puis $x(x-4) < 0$.` },
      ],
      origineCartes: ['signe-trinome:1', 'signe-trinome:2', 'signe-trinome:3', null],
      origineBlocs: [null, 'signe-trinome:6', 'signe-trinome:7', 'signe-trinome:8', null, null, 'signe-trinome:9', 'signe-trinome:10', 'signe-trinome:11', 'signe-trinome:12', 'signe-trinome:13', 'signe-trinome:14', 'signe-trinome:15', 'signe-trinome:16', 'signe-trinome:17', 'signe-trinome:18', 'signe-trinome:19', 'signe-trinome:20', 'signe-trinome:21', 'signe-trinome:22', 'signe-trinome:23'],
      blocks: [
        {
          kind: 'para',
          text: R`Une inéquation du second degré se résout avec le signe d'un trinôme (point [[#etudier-signe]]). Il reste à bien écrire la réponse : avec des intervalles.`,
        },
        { kind: 'subheading', text: 'La notation à crochets inversés' },
        {
          kind: 'para',
          text:
            'Une solution s\'écrit toujours avec des **intervalles**. Un intervalle contient ' +
            'tous les nombres compris entre deux **bornes** : son début et sa fin. On ' +
            'l\'écrit avec des crochets, jamais avec des parenthèses ( ) comme dans les pays ' +
            'anglo-saxons. Un crochet ouvert **vers l\'intérieur** de l\'intervalle : la borne ' +
            'est exclue. Un crochet ouvert **vers l\'extérieur** : la borne est incluse. ' +
            'Entre deux bornes, on met un point-virgule. La virgule sert seulement aux ' +
            'nombres décimaux, comme 2,5. $-\\infty$ et $+\\infty$ ont toujours un crochet ' +
            'ouvert vers l\'extérieur : on ne les atteint jamais !',
        },
        {
          kind: 'rappel',
          label: 'Exemples de lecture',
          items: [
            ']−2 ; 3[ — intervalle ouvert, les deux bornes exclues.',
            '[−2 ; 3] — intervalle fermé, les deux bornes incluses.',
            ']−∞ ; −2] ∪ [3 ; +∞[ — un « extérieur » fermé, en deux morceaux réunis par ∪ (on lit « union »).',
          ],
        },
        {
          kind: 'methode',
          label: 'Méthode — résoudre une inéquation du second degré',
          items: [
            R`Passe tout du même côté : le côté droit doit valoir 0.`,
            R`Calcule les racines du trinôme, puis fais son tableau de signes.`,
            R`Repère dans le tableau les intervalles qui conviennent au symbole.`,
            R`Écris l'ensemble-solution S, avec les bons crochets.`,
          ],
        },
        {
          kind: 'exemple',
          badge: 'les 4 temps, avec a < 0',
          formula: R`Résous $-x^2+5 \le -4x$.`,
          steps: [
            { tag: '1 — tout à gauche', text: R`$-x^2+4x+5 \le 0$` },
            { tag: '2 — racines et signes', text: R`$\Delta = 16+20 = 36$, donc $x = \dfrac{-4 \pm 6}{-2}$ : $-1$ et $5$. Comme $a < 0$, le trinôme est négatif à l'extérieur des racines.` },
            { tag: '3 — intervalles qui conviennent', text: R`$x \le -1$ ou $x \ge 5$` },
          ],
          result: { tag: '4 — solution', text: R`$S = ]-\infty;-1] \cup [5;+\infty[$` },
        },
        {
          kind: 'exemple',
          badge: 'Δ > 0, symbole large',
          formula: '$x^2 - x - 6 \\ge 0$',
          steps: [
            { tag: '1 — racines', text: '$\\Delta = 1+24=25$, $x=(1\\pm5)/2 \\to x_1=-2, x_2=3$' },
            { tag: '2 — signe de a', text: '$a = 1 > 0$ : positif à l\'extérieur des racines' },
          ],
          result: { tag: '3 — solution (≥, bornes incluses)', text: ']−∞ ; −2] ∪ [3 ; +∞[' },
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'domainLine',
            min: -6,
            max: 7,
            segments: [
              { from: 'min', to: -2 },
              { from: 3, to: 'max' },
            ],
            points: [
              { value: -2, closed: true, label: '−2', tone: 'good' },
              { value: 3, closed: true, label: '3', tone: 'good' },
            ],
            signLabels: [
              { value: -4, sign: '+' },
              { value: 0.5, sign: '−' },
              { value: 5, sign: '+' },
            ],
            axisLabel: '',
            caption: 'trait plein + rond plein = valeurs incluses dans la solution ]−∞;−2] ∪ [3;+∞[',
          },
        },
        {
          kind: 'signTable',
          caption: 'Tableau de signes de x² − x − 6 = (x + 2)(x − 3)',
          rows: [
            {
              label: 'x',
              cells: [
                { text: '−∞', tone: 'plain' },
                { text: '', tone: 'plain' },
                { text: '−2', tone: 'zero' },
                { text: '', tone: 'plain' },
                { text: '3', tone: 'zero' },
                { text: '', tone: 'plain' },
                { text: '+∞', tone: 'plain' },
              ],
            },
            {
              label: 'x² − x − 6',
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
          kind: 'exemple',
          badge: 'Δ < 0 : toujours du signe de a',
          formula: 'Résous $x^2 + x + 1 > 0$, puis $x^2 + x + 1 < 0$.',
          steps: [
            { tag: '1 — racines', text: '$\\Delta = 1 - 4 = -3 < 0$ : aucune racine' },
            { tag: '2 — signe de a', text: '$a = 1 > 0$ : le trinôme est **toujours** positif, jamais nul' },
          ],
          result: { tag: '3 — solutions', text: '$x^2 + x + 1 > 0$ : $S = \\mathbb{R}$ ; $x^2 + x + 1 < 0$ : $S = \\varnothing$' },
        },
        {
          kind: 'exemple',
          badge: 'Δ = 0 : nul en un seul point',
          formula: 'Résous $x^2 - 6x + 9 > 0$, puis $x^2 - 6x + 9 \\le 0$.',
          steps: [
            { tag: '1 — racine double', text: '$x^2 - 6x + 9 = (x-3)^2$ : nul en $x = 3$ seulement' },
            { tag: '2 — signe de a', text: 'positif partout ailleurs' },
          ],
          result: { tag: '3 — solutions', text: '$> 0$ : $S = \\mathbb{R} \\setminus \\{3\\}$ ; $\\le 0$ : $S = \\{3\\}$ (un seul nombre, pas un intervalle)' },
        },
        {
          kind: 'exemple',
          badge: 'ramener à 0 d\'abord',
          formula: 'Résous $x^2 < 4x$.',
          steps: [
            { tag: 'tout passer à gauche', text: '$x^2 - 4x < 0 \\iff x(x-4) < 0$' },
            { tag: 'racines 0 et 4, a > 0', text: 'le trinôme est négatif entre ses racines' },
          ],
          result: { tag: 'solution', text: '$S = ]0;4[$ — surtout pas « $x < 4$ » en divisant par x : x peut être négatif ou nul.' },
        },
        {
          kind: 'astuce',
          text:
            'Le symbole ne te dit pas automatiquement le crochet à utiliser ! Une inégalité ' +
            '**large** (≤ ou ≥, avec « ou égal ») inclut la borne **seulement si** cette ' +
            'borne est une vraie racine. Pose-toi toujours la question : ne réponds pas par ' +
            'automatisme.',
        },
        {
          kind: 'atelier',
          tag: 'signe-trinome-widget',
          label: 'Manipule toi-même — le tableau de signes en direct',
          caption:
            'Règle a, b et c, choisis le symbole : le tableau de signes et ' +
            'l\'ensemble-solution se construisent en direct. Les boutons d\'exemple montrent ' +
            'les cas Δ = 0 et Δ < 0, où S peut valoir ℝ, ∅, ℝ \\ {r} ou {r}. En mode Défi, ' +
            'trouve S à partir de la parabole : un seul essai.',
        },
        {
          kind: 'exempleLibre',
          label: 'Exemple résolu — lire f(x) ≥ k sur la parabole',
          blocks: [
            {
              kind: 'para',
              text:
                'Sur une parabole, on lit des valeurs ([[4e/fonction-second-degre#lire-coefficients]]). On peut aussi y lire la ' +
                'solution d\'une inéquation. Soit $f(x) = -x^2+4x+1$ : pour quelles valeurs de x ' +
                'a-t-on $f(x) \\geq 4$ ?',
            },
            {
              kind: 'illustration',
              illustration: {
                kind: 'curvePlot',
                curves: [
                  { fn: (x) => -x * x + 4 * x + 1, tone: 'faint', xMin: -1, xMax: 5 },
                  { fn: (x) => -x * x + 4 * x + 1, tone: 'good', xMin: 1, xMax: 3 },
                ],
                shadedRegions: [{ from: 1, to: 3, upper: (x) => -x * x + 4 * x + 1, lower: () => 4, tone: 'good' }],
                horizontalAsymptotes: [{ y: 4, label: 'y = 4' }],
                xMin: -1,
                xMax: 5,
                xTicks: [],
                points: [
                  { x: 1, y: 4, label: '(1 ; 4)', tone: 'good', labelPos: 'left' },
                  { x: 3, y: 4, label: '(3 ; 4)', tone: 'good', labelPos: 'right' },
                ],
                roots: [
                  { x: 1, label: '1' },
                  { x: 3, label: '3' },
                ],
                xAxisLabel: 'x',
                yAxisLabel: 'y',
                caption:
                  'La parabole de $f(x)=-x^2+4x+1$ est **au-dessus** de la droite $y=4$ (en ' +
                  'vert). C\'est le cas pour x entre 1 et 3, bornes comprises.',
              },
            },
            {
              kind: 'para',
              text:
                '**Lecture.** La parabole et la droite $y=4$ se coupent en deux points. ' +
                'Leurs **abscisses** (leurs valeurs de x) sont 1 et 3. Entre les deux, la ' +
                'parabole est au-dessus de la droite : $f(x) \\geq 4$ pour $x \\in [1;3]$.',
            },
            {
              kind: 'para',
              text:
                '**Vérification par le calcul.** $f(x) \\geq 4 \\iff -x^2+4x-3 \\geq 0$. ' +
                '$\\Delta = 16 - 12 = 4$, racines $\\dfrac{-4 \\pm 2}{-2}$ : 1 et 3. Comme $a = -1 < 0$, ' +
                'le trinôme est positif **entre** ses racines : $S = [1;3]$, la même réponse qu\'avec ' +
                'le graphique.',
            },
            {
              kind: 'para',
              text:
                'Le graphique donne vite une idée de la réponse. Mais une lecture n\'est pas toujours ' +
                'précise (une abscisse non entière, par exemple) : c\'est le calcul qui prouve.',
            },
          ],
        },
        {
          kind: 'atelier',
          tag: 'parabole-droite-widget',
          label: 'Manipule toi-même — parabole et droite',
          caption:
            'Règle la parabole y = ax² + bx + c et la droite y = mx + p, puis choisis le ' +
            'symbole. L\'ensemble où la parabole est au-dessus (ou en dessous) de la droite ' +
            'apparaît en couleur sur l\'axe des x. Tu vois aussi le trinôme f(x) − g(x) : on ' +
            'étudie son signe pour trouver cet ensemble par le calcul. Le réglage par défaut ' +
            'est l\'exemple ci-dessus.',
        },
        {
          kind: 'application',
          titre: 'Garantir une aire minimale avec une clôture limitée',
          illustrations: [
            {
              kind: 'curvePlot',
              curves: [{ fn: (x) => x * (20 - x), tone: 'accent' }],
              shadedRegions: [{ from: 5, to: 15, upper: (x) => x * (20 - x), lower: () => 75, tone: 'good' }],
              horizontalAsymptotes: [{ y: 75, label: 'A = 75 m²' }],
              xMin: 0,
              xMax: 20,
              xTicks: [5, 15],
              yTicks: [75, 100],
              points: [
                { x: 5, y: 75, label: 'x = 5', tone: 'bad', labelPos: 'below' },
                { x: 15, y: 75, label: 'x = 15', tone: 'bad', labelPos: 'below' },
              ],
              xAxisLabel: 'largeur x (m)',
              yAxisLabel: 'aire A(x) (m²)',
              caption:
                'A(x) = x(20−x) : l\'aire dépasse 75 m² (ligne en pointillé) exactement entre ' +
                'x = 5 et x = 15. La zone verte, au-dessus de 75 m², **est** ' +
                'l\'ensemble-solution de l\'inéquation $-x^2+20x-75 \\geq 0$.',
            },
          ],
          text:
            'Un agriculteur a 40 mètres de clôture pour faire un enclos rectangulaire. Il ' +
            'veut que sa surface atteigne **au moins** 75 m². Si x est la longueur d\'un ' +
            'côté, l\'autre côté vaut $20-x$. C\'est le périmètre total divisé par 2, moins x. ' +
            'L\'aire vaut donc $A(x)=x(20-x)$ : une fonction du second degré. La question est ' +
            ': « pour quelles valeurs de x l\'aire est-elle d\'au moins 75 m² ? ». C\'est ' +
            'exactement une **inéquation** du second degré : $x(20-x) \\geq 75$, soit ' +
            '$-x^2+20x-75 \\geq 0$. Le tableau de signes que tu viens d\'apprendre donne ' +
            'directement l\'intervalle des largeurs possibles. Sans lui, il faudrait tester ' +
            'des dizaines de valeurs de x une par une.',
          domaines: ['Architecture', 'Agriculture'],
        },
        {
          kind: 'entrainement',
          title: 'Tableau de signes',
          generatorId: 'gen2',
          description: [
            'Étudie le signe de ax²+bx+c avec un tableau de signes guidé : racines, puis ' +
            'signe de a. Construis l\'ensemble-solution pas à pas, avec la notation à ' +
            'crochets inversés.',
          ],
          chantier: '4e',
          whereLabel: '4e → « 2. Tableau de signes »',
        },
        {
          kind: 'entrainement',
          title: 'Construire une inéquation à partir de sa solution',
          generatorId: 'gen120',
          description: [
            'La démarche à l’envers : on te donne l’ensemble des solutions. Écris une ' +
            'inéquation (ou une équation) du second degré qui a ces solutions. Puis écris la ' +
            'même avec un coefficient de x² imposé. Enfin, retrouve une parabole à partir de ' +
            'ses racines et d’un point.',
          ],
          chantier: '4e',
          whereLabel: '4e → « 120. Construire une inéquation à partir de sa solution »',
        },
        {
          kind: 'entrainement',
          title: 'Parabole et droite : intersection et position',
          generatorId: 'gen118',
          description: [
            'Trouve les points communs à une parabole et à une droite : ramène f(x) = g(x) à ' +
            '0. Puis résous f(x) ≥ g(x) (ou ≤, <, >) grâce au signe de f − g.',
          ],
          chantier: '4e',
          whereLabel: '4e → « 118. Parabole et droite : intersection et position »',
        },
        {
          kind: 'entrainement',
          title: 'Lire une inéquation sur un graphique',
          generatorId: 'gen117',
          description: [
            'Une parabole et une droite sont tracées (l\'axe des x, y = k ou y = mx + p). Lis ' +
            'sur la grille les abscisses des points communs, puis la position de la ' +
            'parabole. Écris ensuite l\'ensemble-solution de l\'inéquation avec les bons ' +
            'crochets.',
          ],
          chantier: '4e',
          whereLabel: '4e → « 117. Lire une inéquation sur un graphique »',
        },
      ],
    },

    {
      id: 'signe-produit',
      number: 8,
      title: 'Signe d\'un produit de plusieurs facteurs',
      kicker: 'le même principe, appliqué à 2 ou 3 facteurs à la fois',
      titreCourt: 'Signe d\'un produit',
      partie: 'Étudier un signe',
      essentiel: [
        'Chaque facteur a sa ligne dans le tableau. Le produit se lit colonne par colonne. ' +
        'Un nombre **impair** de facteurs négatifs donne un produit négatif ; sinon, il est ' +
        'positif.',
        'Un facteur du second degré **irréductible** ($\\Delta < 0$) ne s\'annule jamais. Sa ' +
        'ligne garde partout le signe de son propre a, sans colonne en plus.',
      ],
      enTroisPhrases: [
        'On cherche le signe d\'un produit de plusieurs facteurs, avec un tableau de signes.',
        'Chaque facteur a sa ligne ; un nombre **impair** de facteurs négatifs rend le produit négatif.',
        'Un facteur avec $\\Delta < 0$ ne s\'annule jamais : il garde partout le signe de son $a$.',
      ],
      cartes: [
        { question: 'Dans une colonne, trois facteurs sont négatifs : quel est le signe du produit ?', reponse: 'Négatif : le nombre de facteurs négatifs est impair.' },
        { question: 'Quelles colonnes le facteur $x^2 + 2x + 5$ ajoute-t-il au tableau ?', reponse: 'Aucune : $\\Delta = -16 < 0$, il ne s\'annule jamais et reste positif.' },
        { question: 'Résous $(x-1) \\cdot x \\cdot (x-3) > 0$.', reponse: '$S = ]0;1[ \\cup ]3;+\\infty[$.' },
      ],
      blocks: [
        { kind: 'video', title: 'Signe d\'un produit de plusieurs facteurs', youtubeId: '2jApAPJkfRw' },
        {
          kind: 'para',
          text:
            'Le principe reste le même avec plusieurs facteurs. Ils peuvent être du premier ' +
            'degré (**linéaires**). Ou du second degré (**quadratiques**), qu\'on peut ' +
            'factoriser. Ou du second degré **irréductibles** : on ne peut pas les ' +
            'factoriser, car Δ < 0. Un tel facteur ne s\'annule jamais : il garde toujours le ' +
            'signe de son propre a. Chaque facteur a sa ligne dans le tableau. Le produit se ' +
            'lit en multipliant les signes, colonne par colonne.',
        },
        {
          kind: 'exempleLibre',
          label: 'Exemple résolu — 3 facteurs',
          blocks: [
            { kind: 'para', text: '$(x-1) \\cdot x \\cdot (x-3) > 0$' },
            { kind: 'para', text: 'Racines de chaque facteur, triées : 0, 1, 3.' },
            {
              kind: 'signTable',
              caption: 'Signe de (x−1)·x·(x−3)',
              rows: [
                {
                  label: 'x',
                  cells: [
                    { text: '−∞', tone: 'plain' },
                    { text: '', tone: 'plain' },
                    { text: '0', tone: 'zero' },
                    { text: '', tone: 'plain' },
                    { text: '1', tone: 'zero' },
                    { text: '', tone: 'plain' },
                    { text: '3', tone: 'zero' },
                    { text: '', tone: 'plain' },
                    { text: '+∞', tone: 'plain' },
                  ],
                },
                {
                  label: 'x − 1',
                  cells: [
                    { text: '', tone: 'plain' },
                    { text: '−', tone: 'neg' },
                    { text: '−', tone: 'zero' },
                    { text: '−', tone: 'neg' },
                    { text: '0', tone: 'zero' },
                    { text: '+', tone: 'pos' },
                    { text: '+', tone: 'zero' },
                    { text: '+', tone: 'pos' },
                    { text: '', tone: 'plain' },
                  ],
                },
                {
                  label: 'x',
                  cells: [
                    { text: '', tone: 'plain' },
                    { text: '−', tone: 'neg' },
                    { text: '0', tone: 'zero' },
                    { text: '+', tone: 'pos' },
                    { text: '+', tone: 'zero' },
                    { text: '+', tone: 'pos' },
                    { text: '+', tone: 'zero' },
                    { text: '+', tone: 'pos' },
                    { text: '', tone: 'plain' },
                  ],
                },
                {
                  label: 'x − 3',
                  cells: [
                    { text: '', tone: 'plain' },
                    { text: '−', tone: 'neg' },
                    { text: '−', tone: 'zero' },
                    { text: '−', tone: 'neg' },
                    { text: '−', tone: 'zero' },
                    { text: '−', tone: 'neg' },
                    { text: '0', tone: 'zero' },
                    { text: '+', tone: 'pos' },
                    { text: '', tone: 'plain' },
                  ],
                },
                {
                  label: 'produit',
                  cells: [
                    { text: '', tone: 'plain' },
                    { text: '−', tone: 'neg' },
                    { text: '0', tone: 'zero' },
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
            { kind: 'para', text: 'Solution (> 0) : ]0 ; 1[ ∪ ]3 ; +∞[' },
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'curvePlot',
            curves: [
              { fn: (x) => (x - 1) * x * (x - 3), tone: 'bad', xMin: -0.45, xMax: 0 },
              { fn: (x) => (x - 1) * x * (x - 3), tone: 'good', xMin: 0, xMax: 1 },
              { fn: (x) => (x - 1) * x * (x - 3), tone: 'bad', xMin: 1, xMax: 3 },
              { fn: (x) => (x - 1) * x * (x - 3), tone: 'good', xMin: 3, xMax: 3.4 },
            ],
            fixedYRange: { min: -2.6, max: 3.6 },
            xMin: -0.6,
            xMax: 3.6,
            xTicks: [],
            showYAxis: false,
            roots: [
              { x: 0, label: '0' },
              { x: 1, label: '1' },
              { x: 3, label: '3' },
            ],
            xAxisLabel: 'x',
            yAxisLabel: '',
            caption:
              'La courbe de $y=(x-1) \\cdot x \\cdot (x-3)$ est au-dessus de l\'axe (en vert) ' +
              'là où la ligne « produit » du tableau porte +. Elle est en dessous (en rouge) ' +
              'là où cette ligne porte −. Elle coupe l\'axe en 0, 1 et 3. Solution de $(x-1) ' +
              '\\cdot x \\cdot (x-3) > 0$ : $\\left]0;1\\right[ \\cup \\left]3;+\\infty\\right[$.',
          },
        },
        {
          kind: 'intuition',
          label: 'Pour retenir la règle des signes',
          text:
            'Imagine chaque facteur négatif comme un interrupteur qui inverse le signe du ' +
            'produit, de + à − ou de − à +. Aucun ou deux facteurs négatifs (nombre ' +
            '**pair**), tu reviens au signe de départ. Un ou trois (nombre **impair**), tu ' +
            'termines sur le signe inversé. C\'est exactement la règle « compter les négatifs ' +
            '» ci-dessous.',
        },
        {
          kind: 'methode',
          label: 'Méthode — compter les signes négatifs',
          items: [
            'Sur chaque colonne, compte les facteurs négatifs. Un nombre **impair** de ' +
            'facteurs négatifs → le produit est négatif. Sinon → il est positif. Pas besoin ' +
            'de multiplier les signes un par un : compte-les ! Un facteur vaut 0 dans une ' +
            'colonne ? Alors tout le produit vaut 0, peu importe les autres facteurs.',
          ],
        },
        {
          kind: 'attention',
          label: 'Facteur quadratique irréductible',
          text:
            '$x^2+2x+5$ (Δ = 4 − 20 = −16 < 0) ne s\'annule **jamais**. Sa ligne garde le même ' +
            'signe partout : celui de son propre a. Pas de colonne en plus pour ce facteur ! ' +
            'C\'est différent d\'un facteur qu\'on peut factoriser : lui, il ajoute ses propres ' +
            'racines au tableau.',
        },
        {
          kind: 'exemple',
          badge: 'facteur irréductible et facteur de pente négative',
          formula: 'Résous $(2 - x)\\left(x^2 + 2x + 5\\right) \\ge 0$.',
          steps: [
            { tag: 'facteur irréductible', text: '$x^2 + 2x + 5$ : $\\Delta = -16 < 0$, toujours positif — il ne change rien au signe' },
            { tag: 'facteur de pente négative', text: '$2 - x$ s\'annule en 2. Il est ' +
                                                      '**positif à gauche** de 2 et négatif ' +
                                                      'à droite, car son coefficient de x ' +
                                                      'est −1.' },
          ],
          result: { tag: 'solution', text: '$S = ]-\\infty;2]$' },
        },
        {
          kind: 'atelier',
          tag: 'signe-produit-widget',
          label: 'Manipule toi-même — 2 ou 3 facteurs à la fois',
          caption:
            'En mode Produit, règle les racines de 2 ou 3 facteurs : la grille se construit ' +
            'ligne par ligne. Le réglage par défaut reprend l\'exemple (x − 1)·x·(x − 3). En ' +
            'mode Quotient, passe un facteur au dénominateur : sa valeur devient ‖, jamais ' +
            'une solution, même avec ≤ ou ≥ (point [[#inequations-rationnelles]]).',
        },
        {
          kind: 'application',
          titre: 'Vérifier qu\'un système reste sûr sous plusieurs contraintes à la fois',
          illustrations: [
            {
              kind: 'curvePlot',
              curves: [{ fn: (n) => (n - 500) * (3000 - n), tone: 'accent' }],
              shadedRegions: [{ from: 500, to: 3000, upper: (n) => (n - 500) * (3000 - n), lower: () => 0, tone: 'good' }],
              xMin: 0,
              xMax: 3500,
              xTicks: [500, 3000],
              points: [
                { x: 500, y: 0, label: 'mini (lubrification)', tone: 'bad', labelPos: 'below' },
                { x: 3000, y: 0, label: 'maxi (sécurité)', tone: 'bad', labelPos: 'below' },
              ],
              xAxisLabel: 'vitesse de rotation N (tr/min)',
              yAxisLabel: '(N−500)(3000−N)',
              caption:
                'Deux contraintes à la fois : N ≥ 500 (facteur N − 500) et N ≤ 3000 (facteur ' +
                '3000 − N). La zone verte est la plage où les **deux** facteurs sont ' +
                'positifs en même temps. Ici, c\'est aussi la zone où le produit ' +
                '$(N-500)(3000-N)$ est positif. En effet, les deux facteurs ne peuvent ' +
                'jamais être négatifs ensemble.',
            },
          ],
          text:
            'Un ingénieur conçoit un système (électrique, mécanique, chimique...). Il doit ' +
            'souvent garantir que **plusieurs** grandeurs restent sûres **en même temps** : ' +
            'une pression, une température, une tension. Chaque contrainte s\'écrit parfois « ' +
            'tel facteur du premier ou du second degré est positif ». Alors le tableau de ' +
            'signes de ce point montre, colonne par colonne, où **chaque** facteur a le bon ' +
            'signe. La plage sûre est celle où toutes les lignes portent « + » à la fois. ' +
            'Attention : en général, le signe du produit seul ne suffit pas. En effet, deux ' +
            'facteurs négatifs donnent aussi un produit positif. Dans l\'exemple ci-dessous, ' +
            'il suffit, parce que $N-500$ et $3000-N$ ne peuvent pas être négatifs en même ' +
            'temps. Il faudrait $N < 500$ et $N > 3000$. L\'ingénieur repère ainsi d\'un coup ' +
            'd\'œil les plages de fonctionnement sûres. Il n\'a pas besoin de vérifier chaque ' +
            'contrainte à chaque valeur testée.',
          domaines: ['Ingénierie', 'Sécurité'],
        },
        {
          kind: 'entrainement',
          title: 'Tableau de signes à plusieurs facteurs',
          generatorId: 'gen5',
          description: [
            'Étudie le signe d\'un produit de 2 ou 3 facteurs avec une grille de signes ' +
            'interactive. Les facteurs : du premier degré, du second degré à factoriser, ou ' +
            'du second degré irréductible.',
          ],
          chantier: '4e',
          whereLabel: '4e → « 5. Tableau de signes à plusieurs facteurs »',
        },
        {
          kind: 'exemple',
          badge: R`degré 3 : factoriser d'abord`,
          formula: R`Résous $x^3 \le x^2+6x$.`,
          steps: [
            { tag: 'tout à gauche, puis x en évidence', text: R`$x^3-x^2-6x \le 0 \iff x(x^2-x-6) \le 0 \iff x(x+2)(x-3) \le 0$` },
            { tag: 'racines triées', text: R`$-2$, $0$ et $3$ : une ligne par facteur dans le tableau de signes` },
            { tag: 'signe du produit', text: R`négatif pour $x < -2$, positif entre $-2$ et $0$, négatif entre $0$ et $3$, positif après $3$` },
          ],
          result: { tag: 'solution', text: R`$S = ]-\infty;-2] \cup [0;3]$` },
        },
      ],
    },

    {
      id: 'simplifier',
      number: 9,
      title: 'Simplifier une fraction rationnelle',
      kicker: 'tout factoriser d\'abord, éliminer ensuite ce qui est identique',
      titreCourt: 'Simplifier une fraction',
      partie: 'Quand x est au dénominateur',
      essentiel: [
        'On factorise d\'abord tout : le numérateur **et** le dénominateur. Puis on enlève un ' +
        'facteur identique des deux côtés, jamais des termes au hasard.',
        'La condition d\'existence se pose sur le dénominateur **avant** de simplifier : un facteur enlevé reste interdit.',
        'Deux facteurs opposés ne se simplifient pas en 1 : $\\dfrac{3-x}{x-3} = -1$.',
      ],
      enTroisPhrases: [
        'Simplifier une fraction rationnelle, c\'est enlever un même facteur en haut et en bas.',
        'On factorise d\'abord le numérateur **et** le dénominateur ; on ne barre jamais des termes.',
        'Pose la condition d\'existence avant de simplifier ; et $\\dfrac{3-x}{x-3} = -1$, pas 1.',
      ],
      cartes: [
        { question: 'Quand pose-t-on la CE d\'une fraction rationnelle ?', reponse: 'Sur le dénominateur, avant de simplifier.' },
        { question: 'Simplifie $\\dfrac{x^2-4}{x+2}$.', reponse: '$x - 2$, pour $x \\neq -2$ : la CE reste écrite à côté.' },
        { question: 'Que vaut $\\dfrac{3-x}{x-3}$ ?', reponse: '$-1$, car $3 - x = -(x-3)$.' },
      ],
      blocks: [
        { kind: 'video', title: 'Simplifier une fraction rationnelle', youtubeId: '0Sp2z_qx-S8' },
        {
          kind: 'para',
          text:
            'Une **fraction rationnelle** a une expression en x en haut et en bas. Le haut ' +
            's\'appelle le **numérateur**, le bas le **dénominateur**. On ne simplifie ' +
            '**jamais** une telle fraction en effaçant des termes au hasard. On factorise ' +
            'd\'abord tout : le numérateur **et** le dénominateur. Ensuite, on enlève un ' +
            'facteur identique des deux côtés. La **condition d\'existence** (CE) écarte les ' +
            '**valeurs interdites** : celles qui annulent le dénominateur. Elle se pose ' +
            '**avant** de simplifier. Un facteur qu\'on enlève reste quand même interdit !',
        },
        {
          kind: 'exemple',
          badge: 'racine commune, deux polynômes de degré 2',
          formula: '$\\dfrac{2x^2-6x}{x^2-x-6}$',
          steps: [
            { tag: 'numérateur factorisé', text: '$2x^2-6x = 2x(x-3)$' },
            { tag: 'dénominateur factorisé', text: '$x^2-x-6 = (x-3)(x+2)$' },
            { tag: 'CE — sur le dénominateur non simplifié', text: '$x \\neq 3$ et $x \\neq -2$' },
          ],
          result: {
            tag: 'fraction simplifiée',
            text: '$\\dfrac{2x(x-3)}{(x-3)(x+2)} = \\dfrac{2x}{x+2}$',
          },
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'curvePlot',
            curves: [
              { fn: (x) => (2 * x) / (x + 2), tone: 'accent', xMin: -6, xMax: -2 - 2 / 3 },
              { fn: (x) => (2 * x) / (x + 2), tone: 'accent', xMin: -1.5, xMax: 6 },
            ],
            fixedYRange: { min: -6.5, max: 8.5 },
            verticalAsymptotes: [{ x: -2, label: 'x = −2' }],
            xMin: -6,
            xMax: 6,
            xTicks: [3],
            points: [{ x: 3, y: 1.2, label: 'trou en x = 3', tone: 'bad', style: 'open', labelPos: 'above' }],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption:
              'La courbe de $\\dfrac{2x^2-6x}{x^2-x-6}$ est celle de $\\dfrac{2x}{x+2}$, ' +
              '**sauf** en $x=3$, où il manque un point (rond vide). La CE $x \\neq 3$ reste ' +
              'vraie après la simplification. En $x=-2$ (pointillés), la fraction n\'existe ' +
              'pas non plus : la courbe s\'envole des deux côtés.',
          },
        },
        {
          kind: 'atelier',
          tag: 'simplification-trou-widget',
          label: 'Manipule toi-même — le point creux',
          caption:
            'La fraction de départ et sa forme simplifiée ont la même courbe. Sauf en x = r, ' +
            'où la première a un trou. Simplifier par (x − r) ne rend pas x = r permis. ' +
            'Coche « Afficher la forme simplifiée seule » : le trou se bouche, et ce n\'est ' +
            'plus la même fonction. Le préréglage est l\'exemple ci-dessus.',
        },
        {
          kind: 'piege',
          label: 'Un carré parfait au dénominateur ne se simplifie jamais complètement',
          text:
            'Le dénominateur est $(x-p)^2$ ? Si tu simplifies **une seule fois** $(x-p)$ ' +
            'avec le numérateur, il en reste encore un au dénominateur. Donc $x=p$ reste ' +
            'toujours interdit. Ce facteur reste toujours au dénominateur.',
        },
        {
          kind: 'exemple',
          badge: 'facteurs opposés',
          formula: 'Simplifie $\\dfrac{6-2x}{x^2-9}$.',
          steps: [
            { tag: 'CE', text: '$x \\neq 3$ et $x \\neq -3$' },
            { tag: 'faire apparaître le même facteur', text: '$6 - 2x = -2(x-3)$ et $x^2 - 9 = (x-3)(x+3)$' },
          ],
          result: { tag: 'fraction simplifiée', text: '$\\dfrac{-2(x-3)}{(x-3)(x+3)} = -\\dfrac{2}{x+3}$' },
        },
        {
          kind: 'piege',
          label: 'Deux facteurs opposés ne se simplifient pas en 1',
          text:
            '$\\dfrac{3-x}{x-3} = -1$, et non 1 : $3 - x = -(x - 3)$. Sors le signe moins ' +
            '**avant** de simplifier, sinon le résultat a le mauvais signe partout. Deux ' +
            'facteurs sont **opposés** quand l\'un vaut « moins » l\'autre.',
        },
        {
          kind: 'exemple',
          badge: 'différence de deux carrés au numérateur',
          formula: 'Simplifie $\\dfrac{x^2-4}{x+2}$.',
          steps: [
            { tag: 'CE', text: '$x \\neq -2$' },
            { tag: 'factoriser le numérateur', text: '$x^2 - 4 = (x-2)(x+2)$' },
          ],
          result: { tag: 'fraction simplifiée', text: '$x - 2$, pour $x \\neq -2$ — la CE reste écrite à côté' },
        },
        {
          kind: 'astuce',
          label: 'Astuce — forme de référence',
          text:
            'Une fois la fraction simplifiée, mets-la sous sa forme la plus simple. Divise ' +
            'les coefficients par leur PGCD, leur plus grand diviseur commun (jamais ' +
            '$2(x-3)/4$, toujours $\\dfrac{x-3}{2}$). Une racine égale à 0 s\'écrit x tout ' +
            'court, jamais $(x-0)$.',
        },
        {
          kind: 'entrainement',
          title: 'Simplifier des fractions',
          generatorId: 'gen3',
          description: [
            'Simplifie une fraction rationnelle (numérateur et dénominateur de degré 1 ou ' +
            '2). Factorise d\'abord complètement les deux, et donne ses conditions ' +
            'd\'existence.',
          ],
          chantier: '4e',
          whereLabel: '4e → « 3. Simplifier des fractions »',
        },
      ],
    },

    {
      id: 'inconnue-denominateur',
      number: 10,
      title: 'L\'inconnue au dénominateur',
      kicker: 'résoudre, puis toujours écarter les racines étrangères',
      titreCourt: 'L\'inconnue au dénominateur',
      partie: 'Quand x est au dénominateur',
      essentiel: [
        'Toujours le même chemin. Pose la CE (chaque dénominateur ≠ 0). Multiplie les deux ' +
        'côtés par le dénominateur commun, puis résous. Vérifie enfin **chaque** solution ' +
        'avec la CE.',
        'Une solution qui viole la CE est une **racine étrangère** : on la rejette.',
      ],
      enTroisPhrases: [
        'Ici, l\'inconnue $x$ se trouve au dénominateur d\'une fraction.',
        'On pose la CE, on multiplie les deux côtés par le dénominateur commun, puis on résout.',
        'Une solution interdite par la CE est une **racine étrangère** : on la rejette.',
      ],
      cartes: [
        { question: 'Qu\'est-ce qu\'une racine étrangère ?', reponse: 'Une solution de l\'équation obtenue qui ne respecte pas la CE de départ : on la rejette.' },
        { question: 'Pourquoi préférer le dénominateur commun au produit en croix ?', reponse: 'Le produit en croix multiplie par un dénominateur de trop et fait monter le degré.' },
        { question: 'Résous $\\dfrac{1}{x-2} + \\dfrac{1}{x+2} = \\dfrac{4}{x^2-4}$.', reponse: 'On trouve $x = 2$, interdit par la CE : $S = \\varnothing$.' },
      ],
      blocks: [
        { kind: 'video', title: 'L\'inconnue au dénominateur', youtubeId: '-9pfuHh_OLI' },
        {
          kind: 'para',
          text:
            'Une équation avec x au dénominateur s\'appelle une **équation rationnelle**. ' +
            'Pour la résoudre, suis toujours le même chemin. Pose la condition d\'existence. ' +
            'Multiplie les deux côtés de l\'égalité par le **dénominateur commun** : un ' +
            'dénominateur qui contient tous les autres. Sinon, fais un **produit en croix** ' +
            ': multiplie chaque numérateur par le dénominateur de l\'autre fraction. Résous ' +
            'l\'équation obtenue. Puis vérifie **chaque** solution avec la CE de départ.',
        },
        {
          kind: 'methode',
          items: [
            'Pose la CE : chaque dénominateur ≠ 0.',
            'Multiplie les deux côtés par le dénominateur commun. Le produit en croix marche ' +
            'aussi, mais il fait souvent monter le degré (la plus grande puissance de x). ' +
            'N\'oublie jamais la CE.',
            'Résous l\'équation polynomiale obtenue.',
            'Rejette toute solution qui ne respecte pas la CE. On l\'appelle une **racine étrangère**.',
          ],
        },
        {
          kind: 'exemple',
          badge: 'racine étrangère systématique',
          formula: '$\\dfrac{5}{x-2} = \\dfrac{3x-3}{x^2-x-2}$',
          steps: [
            {
              tag: 'CE — dénominateur droit factorisé : x² − x − 2 = (x − 2)(x + 1)',
              text: '$x \\neq 2$ et $x \\neq -1$',
            },
            {
              tag: 'mise en croix puis résolution',
              text: '$5(x^2-x-2)=(3x-3)(x-2) \\iff x^2+2x-8=0 \\iff (x-2)(x+4)=0$',
            },
            { tag: 'deux racines candidates', text: '$x = 2$ ou $x = -4$' },
          ],
          result: {
            tag: 'confrontation à la CE',
            text: '$x=2$ ne respecte pas la CE : **racine étrangère, rejetée**. Seule $x=-4$ ' +
                  'est une solution valable.',
          },
        },
        {
          kind: 'intuition',
          label: 'Une image pour comprendre',
          text:
            'Multiplier en croix, c\'est un peu comme résoudre un problème plus large que ' +
            'celui du départ. L\'équation obtenue est moins stricte : elle accepte plus de ' +
            'valeurs. Certaines de ces valeurs marchent pour la version élargie, mais pas ' +
            'pour l\'équation d\'origine. Ce sont des **racines étrangères** : des solutions ' +
            'qui se glissent dans la réponse sans avoir le droit d\'y être.',
        },
        {
          kind: 'piege',
          label: 'Pourquoi une racine étrangère apparaît',
          text:
            'Multiplier en croix, c\'est multiplier les deux côtés par les dénominateurs. ' +
            'Mais une de ces expressions peut valoir 0, en $x=2$ ! L\'équation obtenue ' +
            'accepte alors des valeurs que l\'équation de départ refusait déjà.',
        },
        {
          kind: 'astuce',
          label: 'Astuce — dénominateur commun plutôt que produit en croix',
          text:
            'Dans l\'exemple ci-dessus, $x^2 - x - 2 = (x-2)(x+1)$ contient déjà $(x - 2)$. ' +
            'Multiplie les deux côtés par ce dénominateur commun $(x-2)(x+1)$ : $5(x+1) = 3x ' +
            '- 3 \\iff 2x = -8 \\iff x = -4$. Une équation du **premier** degré, et plus de ' +
            'racine en trop à rejeter. Le produit en croix multiplie par un dénominateur de ' +
            'trop et fait monter le degré.',
        },
        {
          kind: 'atelier',
          tag: 'racine-etrangere-rationnelle-widget',
          label: 'Manipule toi-même — d\'où vient la racine étrangère ?',
          caption:
            'En haut, les deux côtés de l\'équation : leurs points communs sont les vraies ' +
            'solutions. En bas, l\'équation obtenue par produit en croix accepte aussi une ' +
            'valeur qui annule un dénominateur : la racine étrangère. Passe à la méthode du ' +
            'dénominateur commun. Dans l\'exemple du cours, l\'équation reste du premier ' +
            'degré, et la racine étrangère n\'apparaît même pas.',
        },
        {
          kind: 'exemple',
          badge: 'toutes les solutions sont rejetées',
          formula: 'Résous $\\dfrac{1}{x-2} + \\dfrac{1}{x+2} = \\dfrac{4}{x^2-4}$.',
          steps: [
            { tag: 'CE — x² − 4 = (x − 2)(x + 2)', text: '$x \\neq 2$ et $x \\neq -2$' },
            { tag: 'multiplier par (x − 2)(x + 2)', text: '$(x+2) + (x-2) = 4 \\iff 2x = 4 \\iff x = 2$' },
          ],
          result: { tag: 'confrontation à la CE', text: '$x = 2$ est interdit : il ne reste aucune solution, $S = \\varnothing$.' },
        },
        {
          kind: 'astuce',
          text:
            'Vérifie la CE **après** avoir résolu. Pas seulement au début, pour l\'oublier ' +
            'ensuite ! C\'est l\'étape qu\'on saute le plus souvent. Et c\'est elle qui fait la ' +
            'différence entre une bonne et une mauvaise réponse.',
        },
        {
          kind: 'entrainement',
          title: 'L\'inconnue au dénominateur',
          generatorId: 'gen4',
          description: [
            'Résous une équation rationnelle, en isolant, simplifiant si besoin, puis en ' +
              'écartant toute racine étrangère.',
          ],
          chantier: '4e',
          whereLabel: '4e → « 4. L\'inconnue au dénominateur »',
        },
        {
          kind: 'exempleLibre',
          label: 'Exemple résolu — où une courbe et une droite se coupent-elles ?',
          blocks: [
            {
              kind: 'para',
              text: R`La courbe de $f(x) = \dfrac{2}{x+2}$ et la droite $y = x-1$ se coupent-elles ? Si oui, en quels points ?`,
            },
            {
              kind: 'illustration',
              illustration: {
                kind: 'curvePlot',
                curves: [
                  { fn: (x) => 2 / (x + 2), tone: 'accent', xMin: -6, xMax: -2.4 },
                  { fn: (x) => 2 / (x + 2), tone: 'accent', xMin: -1.6, xMax: 4 },
                  { fn: (x) => x - 1, tone: 'good', xMin: -5, xMax: 4 },
                ],
                fixedYRange: { min: -6, max: 6 },
                verticalAsymptotes: [{ x: -2, label: 'x = −2' }],
                xMin: -6,
                xMax: 4,
                xTicks: [],
                points: [
                  { x: (-1 + Math.sqrt(17)) / 2, y: (-3 + Math.sqrt(17)) / 2, label: 'A', tone: 'bad', labelPos: 'above' },
                  { x: (-1 - Math.sqrt(17)) / 2, y: (-3 - Math.sqrt(17)) / 2, label: 'B', tone: 'bad', labelPos: 'left' },
                ],
                xAxisLabel: 'x',
                yAxisLabel: 'y',
                caption: R`La courbe de $\dfrac{2}{x+2}$ (deux morceaux, de part et d'autre de $x = -2$) et la droite $y = x-1$ (en vert) se coupent en A et en B.`,
              },
            },
            {
              kind: 'para',
              text: R`**CE.** Le dénominateur ne peut pas être nul : $x \neq -2$.`,
            },
            {
              kind: 'para',
              text: R`**Résoudre** $\dfrac{2}{x+2} = x-1$. On multiplie les deux côtés par $x+2$ : $2 = (x-1)(x+2) = x^2+x-2$. Donc $x^2+x-4 = 0$.`,
            },
            {
              kind: 'para',
              text: R`$\Delta = 1+16 = 17$, donc $x = \dfrac{-1+\sqrt{17}}{2} \approx 1{,}56$ ou $x = \dfrac{-1-\sqrt{17}}{2} \approx -2{,}56$. Aucune de ces valeurs ne vaut $-2$ : on garde les deux.`,
            },
            {
              kind: 'para',
              text: R`La courbe et la droite se coupent donc en deux points, un sur chaque morceau de la courbe. Pour leurs ordonnées, on remplace x dans $y = x-1$.`,
            },
          ],
        },
      ],
    },

    {
      id: 'inequations-rationnelles',
      number: 11,
      title: 'Inéquations rationnelles',
      kicker: 'une grille de quotient, avec une valeur « non définie » à part entière',
      titreCourt: 'Inéquations rationnelles',
      partie: 'Quand x est au dénominateur',
      essentiel: [
        'Méthode : pose la CE, passe tout à gauche, réduis au même dénominateur et ' +
        'factorise. Puis fais un tableau de signes, avec une colonne ∄ pour chaque valeur de ' +
        'CE.',
        'Une valeur qui annule le dénominateur n\'est **jamais** solution, même avec ≤ ou ≥ : son crochet reste ouvert.',
        'Jamais de produit en croix dans une inéquation : le signe du dénominateur dépend de x.',
      ],
      enTroisPhrases: [
        'On résout une inéquation où $x$ est au dénominateur, avec un tableau de signes.',
        'On pose la CE, on passe tout à gauche, on met au même dénominateur et on factorise.',
        'Jamais de produit en croix ; une valeur qui annule le dénominateur n\'est **jamais** solution.',
      ],
      cartes: [
        { question: 'Résous $\\dfrac{x-2}{x+1} \\geq 0$. La valeur −1 est-elle solution ?', reponse: '$S = ]-\\infty;-1[ \\cup [2;+\\infty[$ : −1 est exclu, le quotient n\'y existe pas.' },
        { question: 'Pourquoi ne multiplie-t-on jamais en croix dans une inéquation ?', reponse: 'Le sens ne se conserve que si le dénominateur est positif, et son signe dépend de x.' },
        { question: 'Résous $\\dfrac{x+3}{(x-1)^2} > 0$.', reponse: 'Le quotient a le signe de $x + 3$ : $S = ]-3;1[ \\cup ]1;+\\infty[$.' },
      ],
      blocks: [
        { kind: 'video', title: 'Inéquations rationnelles', youtubeId: 'nMZsTQUZQKE' },
        {
          kind: 'para',
          text:
            'Une **inéquation rationnelle** est une inéquation avec x au dénominateur. Elle ' +
            'se traite comme un produit de facteurs (point [[#signe-produit]]), avec une différence : le ' +
            'dénominateur peut s\'annuler. Le **quotient** (le résultat de la division) ' +
            'n\'existe alors pas : il est **non défini**. Cette valeur a sa propre marque ' +
            'dans le tableau : ∄. Elle passe avant tout le reste.',
        },
        {
          kind: 'exempleLibre',
          label: 'Exemple résolu — quotient simple',
          blocks: [
            { kind: 'para', text: '$\\dfrac{x-2}{x+1} \\ge 0$' },
            { kind: 'para', text: 'CE : $x \\neq -1$.' },
            {
              kind: 'signTable',
              caption: 'Signe de (x − 2) / (x + 1)',
              rows: [
                {
                  label: 'x',
                  cells: [
                    { text: '−∞', tone: 'plain' },
                    { text: '', tone: 'plain' },
                    { text: '−1', tone: 'zero' },
                    { text: '', tone: 'plain' },
                    { text: '2', tone: 'zero' },
                    { text: '', tone: 'plain' },
                    { text: '+∞', tone: 'plain' },
                  ],
                },
                {
                  label: 'x − 2 (N)',
                  cells: [
                    { text: '', tone: 'plain' },
                    { text: '−', tone: 'neg' },
                    { text: '−', tone: 'zero' },
                    { text: '−', tone: 'neg' },
                    { text: '0', tone: 'zero' },
                    { text: '+', tone: 'pos' },
                    { text: '', tone: 'plain' },
                  ],
                },
                {
                  label: 'x + 1 (D)',
                  cells: [
                    { text: '', tone: 'plain' },
                    { text: '−', tone: 'neg' },
                    { text: '0', tone: 'zero' },
                    { text: '+', tone: 'pos' },
                    { text: '+', tone: 'zero' },
                    { text: '+', tone: 'pos' },
                    { text: '', tone: 'plain' },
                  ],
                },
                {
                  label: 'quotient',
                  cells: [
                    { text: '', tone: 'plain' },
                    { text: '+', tone: 'pos' },
                    { text: '∄', tone: 'indef' },
                    { text: '−', tone: 'neg' },
                    { text: '0', tone: 'zero' },
                    { text: '+', tone: 'pos' },
                    { text: '', tone: 'plain' },
                  ],
                },
              ],
            },
            { kind: 'para', text: 'Solution (≥ 0, en excluant la colonne ∄) : ]−∞ ; −1[ ∪ [2 ; +∞[' },
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'domainLine',
            min: -4,
            max: 5,
            segments: [
              { from: 'min', to: -1 },
              { from: 2, to: 'max' },
            ],
            points: [
              { value: -1, closed: false, label: '−1', tone: 'bad', sublabel: 'CE : toujours exclu' },
              { value: 2, closed: true, label: '2', tone: 'good' },
            ],
            axisLabel: '',
            caption: 'rond vide en −1 (toujours exclu, même pour un symbole large) — rond plein en 2 (inclus, car ≥)',
          },
        },
        {
          kind: 'intuition',
          label: 'Pourquoi c\'est toujours exclu',
          text:
            'Diviser par 0 n\'a tout simplement pas de sens : demande à ta calculatrice, elle ' +
            'refuse aussi. Le symbole peut être strict (<, >, sans « ou égal ») ou large (≤, ' +
            '≥) : cela ne change rien à ce problème. Une valeur qui annule le dénominateur ' +
            'ne rend jamais le quotient positif, ni négatif, ni nul. Elle n\'entre même pas ' +
            'en compte.',
        },
        {
          kind: 'attention',
          label: 'Une valeur de CE reste toujours exclue',
          text:
            'Même avec un symbole large (≤/≥), une valeur qui annule le dénominateur ne peut ' +
            '**jamais** être une solution. Le quotient n\'y existe pas : ni positif, ni négatif, ' +
            'ni nul. Son crochet reste toujours ouvert, quel que soit le symbole de l\'énoncé.',
        },
        {
          kind: 'methode',
          label: 'Méthode — inéquation rationnelle',
          items: [
            'Pose la CE : chaque dénominateur ≠ 0.',
            'Passe tout du côté gauche : le côté droit doit valoir 0.',
            'Réduis au même dénominateur, factorise numérateur et dénominateur.',
            'Tableau de signes : une ligne par facteur, colonne ∄ pour chaque valeur de CE.',
            'Lis S selon le symbole, en excluant toujours les valeurs de CE.',
          ],
        },
        {
          kind: 'attention',
          label: 'Jamais de produit en croix dans une inéquation',
          text:
            'Multiplier les deux côtés par le dénominateur ne garde le sens de l\'inégalité ' +
            'que s\'il est **positif**. Or son signe dépend de x. Là où il est négatif, le ' +
            'sens aurait dû s\'inverser. Le produit en croix fait alors perdre (ou ajouter) ' +
            'des solutions. Passe toujours par « tout à gauche » et un tableau de signes.',
        },
        {
          kind: 'exemple',
          badge: 'second membre non nul',
          formula: 'Résous $\\dfrac{x}{x-1} \\le 2$.',
          steps: [
            { tag: 'CE, puis tout à gauche', text: '$x \\neq 1$ ; $\\dfrac{x}{x-1} - 2 \\le 0 \\iff \\dfrac{x - 2(x-1)}{x-1} \\le 0 \\iff \\dfrac{2-x}{x-1} \\le 0$' },
            { tag: 'tableau de signes', text: 'quotient négatif pour $x < 1$, positif entre 1 et 2, nul en 2, négatif pour $x > 2$' },
            { tag: 'le piège du produit en croix', text: '$x \\le 2(x-1)$ donnerait seulement $x \\ge 2$ : tous les $x < 1$ seraient perdus' },
          ],
          result: { tag: 'solution', text: '$S = ]-\\infty;1[ \\cup [2;+\\infty[$' },
        },
        {
          kind: 'atelier',
          tag: 'signe-produit-widget',
          label: 'Manipule toi-même — pourquoi pas de produit en croix ?',
          caption:
            'Choisis le mode « Piège : produit en croix » : pour $\\dfrac{x}{x-1} \\le 2$, la méthode ' +
            'fausse (multiplier par $x - 1$) donne $[2\\,;+\\infty[$, la bonne $\\mathopen{]}-\\infty\\,;1\\mathclose{[}\\,\\cup\\,[2\\,;+\\infty[$. La ' +
            'bande colorée montre où le dénominateur est négatif : là, le sens de ' +
            'l\'inégalité aurait dû s\'inverser.',
        },
        {
          kind: 'exemple',
          badge: 'dénominateur au carré',
          formula: 'Résous $\\dfrac{x+3}{(x-1)^2} > 0$.',
          steps: [
            { tag: 'CE', text: '$x \\neq 1$' },
            { tag: 'le carré est positif', text: '$(x-1)^2 > 0$ pour $x \\neq 1$ : le quotient a le signe de $x + 3$' },
          ],
          result: { tag: 'solution', text: '$S = ]-3;1[ \\cup ]1;+\\infty[$ — la valeur 1 reste exclue' },
        },
        {
          kind: 'para',
          text:
            'Le côté droit n\'est pas 0 ? Le principe reste pareil. Passe-le d\'abord à gauche ' +
            '($... - k \\lozenge 0$). Réduis au même dénominateur. Tu retrouves un quotient ' +
            'de la même forme, parfois avec un numérateur du second degré à factoriser.',
        },
        {
          kind: 'entrainement',
          title: 'Inéquations rationnelles',
          generatorId: 'gen6',
          description: [
            'Résous une inéquation rationnelle, en 8 niveaux ou variantes. Le côté droit ' +
            'peut être nul, constant, linéaire ou une fraction. Il peut y avoir un ' +
            'dénominateur au carré, un facteur commun ou non, un numérateur cubique.',
          ],
          chantier: '4e',
          whereLabel: '4e → « 6. Inéquations rationnelles »',
        },
        {
          kind: 'exemple',
          badge: 'un nombre et son inverse',
          formula: R`Quels réels sont supérieurs ou égaux à leur inverse ? Résous $x \ge \dfrac{1}{x}$.`,
          steps: [
            { tag: 'CE, puis tout à gauche', text: R`$x \neq 0$ ; $x - \dfrac{1}{x} \ge 0 \iff \dfrac{x^2-1}{x} \ge 0 \iff \dfrac{(x-1)(x+1)}{x} \ge 0$` },
            { tag: 'tableau de signes', text: R`quotient négatif pour $x < -1$, positif entre $-1$ et $0$, ∄ en $0$, négatif entre $0$ et $1$, positif après $1$` },
            { tag: 'le piège', text: R`multiplier par x pour trouver $x^2 \ge 1$ ferait perdre les solutions entre $-1$ et $0$, car x y est négatif` },
          ],
          result: { tag: 'solution', text: R`$S = [-1;0[ \cup [1;+\infty[$ — la valeur 0 reste exclue` },
        },
      ],
    },

    {
      id: 'contexte',
      number: 12,
      title: 'Équations et inéquations en contexte',
      kicker: 'poser, résoudre, confronter chaque solution au domaine de validité',
      titreCourt: 'Équations en contexte',
      partie: 'En contexte, puis réviser',
      essentiel: [
        'Un seuil **atteint exactement** se traduit par $f(x) = k$ ; un seuil **dépassé**, par $f(x) > k$ ou $f(x) < k$.',
        'Chaque solution est confrontée au domaine de validité. Une racine juste en calcul, ' +
        'mais impossible dans la réalité, est rejetée : un temps négatif, une longueur trop ' +
        'grande…',
      ],
      enTroisPhrases: [
        'On traduit un problème de la vie réelle en équation ou en inéquation.',
        'Un seuil **atteint exactement** donne $f(x) = k$ ; un seuil **dépassé** donne une inéquation.',
        'On rejette une solution impossible dans la réalité, comme un temps négatif.',
      ],
      cartes: [
        { question: '$h(t) = -5(t-5)(t+1)$, avec $t \\geq 0$ : quand le ballon touche-t-il le sol ?', reponse: 'En $t = 5$ s ; $t = -1$ est rejeté, un temps négatif n\'existe pas.' },
        { question: 'Comment traduire « l\'aire $A(x) = x(20-x)$ vaut au moins 96 m² » ?', reponse: 'Par l\'inéquation $x(20-x) \\geq 96$ ; ici $x \\in [8;12]$.' },
      ],
      utilise: [
        { cible: '4e/fonction-second-degre#modeliser', poids: 'utile', rappel: 'Modéliser, toujours en 3 étapes : choisir la variable x, exprimer la grandeur à étudier avec cette seule variable, définir le **domaine de validité**.' },
      ],
      blocks: [
        {
          kind: 'para',
          text:
            'Une situation concrète se **modélise** souvent par une fonction du second degré ' +
            ': on la traduit en calcul. On s\'en sert pour trouver la meilleure valeur, la ' +
            'plus grande ou la plus petite ([[4e/fonction-second-degre#optimum]]). Avec les ' +
            'méthodes de ce chapitre, tu peux répondre à une autre question. **Quand** la ' +
            'grandeur atteint-elle, ou dépasse-t-elle, une valeur donnée ?',
        },
        {
          kind: 'para',
          text:
            'Une situation concrète pose souvent une question du genre « à partir de quand… ' +
            '? » ou « quand la grandeur atteint-elle exactement… ? ». Ça revient à comparer ' +
            'la grandeur à un **seuil** : une valeur limite, notée k. Il faut alors résoudre ' +
            ':',
        },
        {
          kind: 'list',
          items: [
            '$f(x) = k$ — un seuil **atteint exactement** ;',
            '$f(x) > k$ ou $f(x) < k$ — un seuil **dépassé**, dans un sens ou dans l’autre.',
          ],
        },
        {
          kind: 'para',
          text:
            'Ensuite, compare chaque solution au **domaine de validité** : les valeurs de x ' +
            'qui ont du sens dans la situation. Une racine juste en calcul peut être ' +
            '**impossible** dans la réalité : un temps négatif, une longueur trop grande… Il ' +
            'faut alors la rejeter.',
        },
        {
          kind: 'para',
          text:
            'Contexte pour les deux exemples suivants. Un ballon est lancé depuis 25 m de haut. ' +
            'Sa hauteur (en mètres), après t secondes, vaut $h(t) = -5t^2+20t+25$, avec $t \\ge 0$.',
        },
        {
          kind: 'exemple',
          badge: 'équation — à quel instant touche-t-il le sol ?',
          steps: [{ tag: 'h(t) = 0, factorisée', text: '$-5(t-5)(t+1) = 0 \\to t=5$ ou $t=-1$' }],
          result: {
            tag: 'confrontation au domaine t ≥ 0',
            text: '$t=-1$ est rejeté (un temps négatif n\'existe pas). Il ne reste que **t = 5 secondes**.',
          },
        },
        {
          kind: 'exemple',
          badge: 'inéquation — au-dessus du point de départ',
          steps: [
            {
              tag: 'h(t) > 25',
              text:
                '$-5t^2+20t>0 \\iff -5t(t-4)>0 \\iff t(t-4)<0$ (division par −5, l\'inégalité change de sens)',
            },
          ],
          result: {
            tag: 'le produit est négatif entre les zéros 0 et 4',
            text: 'le ballon reste au-dessus de 25 m pour $t \\in ]0;4[$ (en secondes), avant de redescendre',
          },
        },
        {
          kind: 'exemple',
          badge: 'un enclos de 40 m de clôture',
          formula:
            'Avec 40 m de clôture, on construit un enclos rectangulaire de côté x (en m), d\'aire ' +
            '$A(x) = x(20-x)$, avec $0 < x < 20$. Pour quelles valeurs de x l\'aire vaut-elle au moins 96 m² ?',
          steps: [
            { tag: 'poser l\'inéquation', text: '$x(20-x) \\ge 96 \\iff -x^2 + 20x - 96 \\ge 0 \\iff x^2 - 20x + 96 \\le 0$' },
            { tag: 'racines', text: '$\\Delta = 400 - 384 = 16$, $x = \\dfrac{20 \\pm 4}{2}$ : 8 et 12 ; le trinôme est négatif entre ses racines' },
            { tag: 'confronter au domaine', text: '$[8;12]$ est bien inclus dans $]0;20[$' },
          ],
          result: { tag: 'réponse', text: 'un côté compris entre 8 m et 12 m.' },
        },
        {
          kind: 'atelier',
          tag: 'seuil-ballon-widget',
          label: 'Manipule toi-même — un seuil, un domaine',
          caption:
            'Règle le seuil k et choisis le symbole : la résolution s\'affiche (Δ, racines). ' +
            'Chaque racine est comparée au domaine du contexte : un temps négatif ou une ' +
            'largeur impossible est rejeté. Le réglage par défaut retrouve l\'exemple du ' +
            'ballon : il reste au-dessus de 25 m pour t ∈ ]0 ; 4[. La seconde situation est ' +
            'l\'enclos ci-dessus.',
        },
        {
          kind: 'application',
          titre: "Calculer où retombe un ballon, un boulet ou une fusée de feu d'artifice",
          illustrations: [
            {
              kind: 'curvePlot',
              curves: [{ fn: (t) => -5 * t * t + 20 * t + 25, tone: 'accent', xMin: 0, xMax: 5 }],
              shadedRegions: [{ from: 0, to: 4, upper: (t) => -5 * t * t + 20 * t + 25, lower: () => 25, tone: 'good' }],
              xMin: 0,
              xMax: 6.8,
              xTicks: [1, 2, 3, 4, 5],
              yTicks: [10, 20, 25, 30, 40, 45],
              points: [
                { x: 0, y: 25, label: 'départ', tone: 'accent', labelPos: 'left' },
                { x: 2, y: 45, label: 'sommet (hauteur max)', tone: 'good', labelPos: 'above' },
                { x: 5, y: 0, label: 't = 5 s, sol', tone: 'bad', labelPos: 'right' },
              ],
              xAxisLabel: 't (s)',
              yAxisLabel: 'h (m)',
              caption:
                'La trajectoire $h(t)=-5t^2+20t+25$ du ballon lancé plus haut. Le sommet ' +
                '(t=2 s) donne la hauteur la plus grande. Le zéro en t=5 s est l\'instant où ' +
                'il touche le sol. La zone verte se trouve entre les deux instants où ' +
                'h(t)=25. C\'est exactement l\'intervalle $]0;4[$ trouvé dans l\'inéquation ' +
                'ci-dessus.',
            },
          ],
          text:
            'L\'exemple du ballon ci-dessus n\'est pas qu\'un exercice. C\'est exactement ainsi ' +
            'qu\'on calcule, en sport ou pour les feux d\'artifice, où et quand un objet lancé ' +
            'retombe. Pense à un entraîneur de basket qui étudie la trajectoire idéale d\'un ' +
            'tir. Ou à un ingénieur qui règle la hauteur d\'explosion d\'une fusée de feu ' +
            'd\'artifice. Ou encore à un artilleur qui calcule la portée d\'un tir. Tous ' +
            'posent la même équation : $h(t) = -\\dfrac{1}{2}gt^2+v_0t+h_0$. Ici, $g$ est ' +
            'l\'accélération de la pesanteur, $v_0$ la vitesse de départ et $h_0$ la hauteur ' +
            'de départ. Ensuite, ils cherchent ses zéros ou son sommet, exactement comme tu ' +
            'viens de le faire pour le ballon.',
          domaines: ['Physique', 'Sport'],
        },
        {
          kind: 'entrainement',
          title: 'Équations/inéquations en contexte',
          generatorId: 'gen57',
          description: [
            'Pose puis résous une équation ou une inéquation, à partir d’une histoire. Vérifie ' +
              'chaque solution avec le domaine de validité. Puis interprète le résultat.',
          ],
          chantier: '4e',
          whereLabel: '4e → « 57. Équations/inéquations du second degré en contexte »',
        },
        {
          kind: 'entrainement',
          title: 'Problèmes avec une fraction',
          generatorId: 'gen119',
          description: [
            'Prix et quantité, aller-retour à deux vitesses, deux robinets : mets le ' +
            'problème en équation (x au dénominateur). Pose la CE et résous. Rejette la ' +
            'valeur impossible dans le contexte, puis réponds à la question.',
          ],
          chantier: '4e',
          whereLabel: '4e → « 119. Problèmes avec une fraction »',
        },
        {
          kind: 'exemple',
          badge: R`une allée autour d'un massif`,
          formula: R`Un jardin carré mesure 10 m de côté. Tout autour, on garde une allée de largeur x. Au centre reste un massif de fleurs carré. On veut que le massif et l'allée aient la même aire. Que vaut x ?`,
          steps: [
            { tag: R`poser l'équation`, text: R`le massif a pour côté $10-2x$ ; il occupe la moitié des $100\text{ m}^2$ : $(10-2x)^2 = 50$` },
            { tag: 'domaine de validité', text: R`$0 < x < 5$, donc $10-2x > 0$` },
            { tag: 'résoudre', text: R`$10-2x = \sqrt{50} = 5\sqrt{2}$ ; la valeur $-5\sqrt{2}$ est rejetée, car un côté est positif` },
          ],
          result: { tag: 'réponse', text: R`$x = 5-\dfrac{5\sqrt{2}}{2} \approx 1{,}46\text{ m}$` },
        },
        {
          kind: 'exemple',
          badge: 'un prix et une quantité',
          formula: R`Avec 60 €, Léa achète n livres, tous au même prix. Si chaque livre coûtait 1 € de moins, elle en aurait 3 de plus pour la même somme. Combien en achète-t-elle ?`,
          steps: [
            { tag: R`poser l'équation`, text: R`un livre coûte $\dfrac{60}{n}$ € ; avec 1 € de moins : $\dfrac{60}{n} - \dfrac{60}{n+3} = 1$, avec $n > 0$` },
            { tag: 'multiplier par n(n + 3)', text: R`$60(n+3) - 60n = n(n+3) \iff n^2+3n-180 = 0$` },
            { tag: 'racines', text: R`$\Delta = 9+720 = 729 = 27^2$ : $n = 12$ ou $n = -15$ ; on rejette $-15$, un nombre de livres est positif` },
          ],
          result: { tag: 'réponse', text: R`12 livres à 5 € (avec 15 livres à 4 €, on paie aussi 60 €).` },
        },
      ],
    },

    {
      id: 'revision',
      number: 13,
      title: 'Révision — vrai ou faux',
      kicker: '360 affirmations, 11 thèmes, de Viète aux inéquations rationnelles',
      titreCourt: 'Révision : vrai ou faux',
      partie: 'En contexte, puis réviser',
      essentiel: [
        'Le quiz vrai/faux reprend tout le chapitre en 11 thèmes, de la résolution sans ' +
        'discriminant aux équations en contexte. Un seul essai par question ; la ' +
        'justification est toujours donnée.',
      ],
      enTroisPhrases: [
        'Ce point reprend tout le chapitre sur les équations et inéquations du second degré.',
        'Tu révises le discriminant, le signe d\'un trinôme, les fractions et les problèmes.',
        'Pense toujours aux conditions d\'existence et aux solutions à rejeter.',
      ],
      cartes: [
        { question: 'Pour $x^2 - 3x - 4 = 0$, une copie écrit $\\Delta = -3^2 + 16$. Quelle est l\'erreur ?', reponse: 'Il faut $(-3)^2 = 9$ : $\\Delta = 9 + 16 = 25$.' },
        { question: 'Une copie résout $x^2 < 4x$ en divisant par x et trouve $x < 4$. Quelle est l\'erreur ?', reponse: 'x peut être négatif ou nul : $x(x-4) < 0$ donne $S = ]0;4[$.' },
      ],
      blocks: [
        { kind: 'video', title: 'Révision : présentation du quiz et synthèse du chapitre', youtubeId: 'Z7YvxgvtaIM' },
        {
          kind: 'para',
          text:
            '360 affirmations. 11 thèmes. Ils reprennent tout le chapitre. D\'abord : le ' +
            'vocabulaire, la résolution sans discriminant, le discriminant Δ et sa ' +
            'démonstration. Ensuite : la somme et le produit des racines, la méthode ' +
            'générale de factorisation, les inéquations et le tableau de signes. Enfin : les ' +
            'fractions rationnelles, l\'inconnue au dénominateur, les inéquations ' +
            'rationnelles et les équations en contexte. Un seul essai par question. La ' +
            'justification est toujours donnée.',
        },
        {
          kind: 'astuce',
          label: 'Astuce — nouveau dans ce quiz',
          text:
            'Ce quiz utilise beaucoup le discriminant $\\Delta = b^2-4ac$, sa formule ' +
            '$x = \\dfrac{-b \\pm \\sqrt{\\Delta}}{2a}$, et les relations de Viète ' +
            '($S = -b/a$, $P = c/a$). Le quiz de la fonction ' +
            'du second degré ([[4e/fonction-second-degre#revision]]) ne les utilise pas ; celui-ci, oui.',
        },
        {
          kind: 'entrainement',
          title: 'Équations et inéquations du second degré — quiz vrai/faux',
          generatorId: 'gen61',
          description: [
            'Choisis un thème et teste-toi : 360 affirmations pré-écrites, une seule tentative ' +
              'par question, justification toujours révélée.',
          ],
          chantier: '4e',
          whereLabel: '4e → « 61. Équations et inéquations du second degré — quiz vrai/faux »',
        },
        {
          kind: 'entrainement',
          title: 'Détective d\'erreurs : second degré',
          generatorId: 'gen121',
          description: [
            'Un élève a résolu une équation ou une inéquation du chapitre. Une ligne de sa ' +
            'copie est fausse : trouve-la. Nomme l\'erreur (−3² dans Δ, b au lieu de −b, ' +
            'division par x, sens non changé, valeur interdite gardée…). Puis donne ' +
            'l\'ensemble-solution correct.',
          ],
          chantier: '4e',
          whereLabel: '4e → « 121. Détective d\'erreurs : second degré »',
        },
      ],
    },
  ],

  formulaire: {
    groups: [
      {
        title: 'Discriminant & racines',
        formulas: [
          { text: '$\\Delta = b^2-4ac$' },
          {
            text: '$x = \\dfrac{-b \\pm \\sqrt{\\Delta}}{2a}$',
            condition: 'si $\\Delta \\ge 0$ — racine double si $\\Delta=0$',
          },
          { text: 'racine double : $x = -\\dfrac{b}{2a}$', condition: 'si $\\Delta = 0$' },
          { text: '$\\Delta < 0$ → aucune racine réelle' },
          {
            text: '$\\left(k\\sqrt{n}\\right)^2 = k^2 n \\qquad \\sqrt{k^2 n} = k\\sqrt{n}$',
            condition: 'coefficients irrationnels ($k \\ge 0$) : calculer Δ, puis simplifier $\\sqrt{\\Delta}$',
          },
        ],
      },
      {
        title: 'Raccourcis avant Δ',
        formulas: [
          {
            text: '$ax^2+bx=0 \\Rightarrow x(ax+b)=0$',
            condition: '$x=0$ ou $x=-b/a$',
          },
          {
            text: '$ax^2+c=0 \\Rightarrow x = \\pm\\sqrt{-c/a}$',
            condition: 'valable seulement si $a$, $c$ de signes opposés',
          },
          { text: '$b = 0$ et $ac > 0$ → aucune solution', condition: '$x^2 = -\\dfrac{c}{a}$ serait négatif' },
          {
            text: '$ax^2+bx+c = a\\left(x+\\dfrac{b}{2a}\\right)^2$',
            condition: 'carré parfait : seulement si $b^2 = 4ac$',
          },
          {
            text: '$a+b+c=0 \\Rightarrow x_1 = 1,\\ x_2 = \\dfrac{c}{a} \\qquad a-b+c=0 \\Rightarrow x_1 = -1,\\ x_2 = -\\dfrac{c}{a}$',
            condition: 'racine évidente — le discriminant marche aussi',
          },
          { text: 'facteur $\\times$ facteur $=0$ → l\'un des deux $=0$', condition: 'produit nul' },
        ],
      },
      {
        title: 'Forme factorisée',
        formulas: [
          { text: '$ax^2+bx+c = a(x-x_1)(x-x_2)$' },
          { text: '$x_1+x_2=-b/a \\quad x_1 \\cdot x_2 = c/a$' },
          {
            text: '$x^2 - Sx + P = 0$',
            condition: 'équation de solutions $x_1$ et $x_2$, avec $S = x_1+x_2$ et $P = x_1 \\cdot x_2$',
          },
          {
            text: '$P < 0$ → racines de signes opposés ; $\\Delta > 0$ et $P > 0$ → même signe, celui de $S$',
            condition: 'signe des racines',
          },
        ],
      },
      {
        title: 'Signe du trinôme',
        formulas: [
          { text: '$\\Delta<0$ → signe de $a$, partout' },
          { text: '$\\Delta=0$ → signe de $a$, nul en $x=r$' },
          { text: '$\\Delta>0$ → signe de $a$ hors $[x_1;x_2]$, opposé entre' },
          {
            text: '$\\Delta < 0$ : $S = \\mathbb{R}$ ou $\\varnothing$ ; $\\Delta = 0$ : $S = \\mathbb{R}$, $\\mathbb{R} \\setminus \\{r\\}$, $\\{r\\}$ ou $\\varnothing$',
            condition: 'selon le symbole et le signe de $a$',
          },
        ],
      },
      {
        title: 'Fractions et CE',
        formulas: [
          { text: 'CE : dénominateur $\\neq 0$' },
          { text: 'une valeur de CE est toujours exclue de $S$', condition: 'même avec ≤ ou ≥' },
        ],
      },
    ],
  },

  recap: {
    items: [
      '**Résoudre** — essaie d\'abord les 3 raccourcis ($c = 0$ ; $b = 0$ avec $a$ et $c$ de ' +
      'signes opposés ; carré parfait). Repère le cas sans solution visible ($b = 0$, $a$ et ' +
      '$c$ de même signe). Repère aussi le cas caché : une même expression des deux côtés. ' +
      'Si $a+b+c=0$ ou $a-b+c=0$, la racine évidente est une méthode possible ; le ' +
      'discriminant reste juste aussi. Le discriminant, c\'est pour le cas général, jamais ' +
      'par défaut !',
      '**Discriminant** — $\\Delta = b^2-4ac$, $x = \\dfrac{-b \\pm \\sqrt{\\Delta}}{2a}$. Viète : $S = ' +
        'x_1+x_2 = -\\dfrac{b}{a}$, $P = x_1 \\cdot x_2 = \\dfrac{c}{a}$.',
      '**Écrire une équation à partir des racines** — $a(x-x_1)(x-x_2)=0$ ($a \\neq 0$). Ou, à un ' +
        'facteur $a$ près : $x^2 - Sx + P = 0$.',
      '**Signe d\'un trinôme** — racines → signe de $a$ → intervalle. Toujours avec des crochets ' +
        'inversés, jamais des parenthèses.',
      '**Produit de facteurs** — une ligne par facteur. Nombre impair de facteurs négatifs → ' +
        'produit négatif. Un facteur irréductible ($\\Delta<0$) garde toujours le même signe — pas de ' +
        'racine à ajouter.',
      '**Fractions rationnelles** — simplifie seulement après avoir tout factorisé. La CE se ' +
        'pose sur le dénominateur avant de simplifier, jamais après.',
      '**Équation ou inéquation rationnelle** — vérifie chaque solution avec la CE, après ' +
        'résolution. Une valeur de CE est toujours exclue de la solution, même avec un symbole large.',
      '**En contexte** — traduis la question en $f(x)=k$ (seuil atteint) ou $f(x)>k$, $f(x)<k$ ' +
        '(seuil dépassé). Puis confronte chaque solution au domaine de validité : une racine juste ' +
        'en calcul peut être impossible dans la réalité.',
    ],
    checklist: {
      items: [
        'Ai-je cherché une méthode plus rapide que le discriminant ?',
        'Ai-je bien mis $-b$, et pas $b$, dans la formule du discriminant ?',
        'Ai-je posé la CE sur chaque dénominateur, avant de simplifier ou de multiplier en croix ?',
        'Ai-je vérifié chaque solution trouvée avec la CE ?',
        'Dans une inéquation rationnelle, ai-je tout passé à gauche au lieu de multiplier en croix ?',
        'Pour $\\Delta < 0$ ou $\\Delta = 0$, ai-je écrit $S = \\mathbb{R}$, $\\varnothing$, ' +
          '$\\mathbb{R} \\setminus \\{r\\}$ ou $\\{r\\}$, selon le symbole ?',
        'En contexte, ai-je rejeté les solutions hors du domaine de validité (temps négatif, longueur trop grande…) ?',
      ],
    },
    forward:
      'Plus tard ([[4e/caracteristiques-fonctions-reference#algebrique]]), tu résoudras des ' +
      'équations comme $\\sqrt{x+2} = x$. En élevant au carré, une équation du second degré ' +
      'apparaît, avec ses solutions étrangères. Il faudra la même vigilance que pour ' +
      'l\'inconnue au dénominateur.',
  },
  lexique: lexiqueEquationsInequationsSecondDegre,
}
