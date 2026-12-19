import type { ChapterContent } from '../../types'
import { lexiqueFonctionsComposees } from '../../lexiques/5e-4h/fonctions-composees'

/** Blocs nouveaux du redécoupage (19/12/2026) : gabarits bruts, sans double échappement. */
const R = String.raw

export const fonctionsComposees: ChapterContent = {
  level: '5e (4h)',
  levelSlug: '5e-4h',
  chapterNumber: 1,
  title: 'Fonctions : rappels et compléments',
  slug: 'fonctions-composees',
  lede:
    'Avant les limites, les asymptotes et les dérivées, on revoit l\'essentiel sur les fonctions. ' +
    'Où existent-elles ? Comment en enchaîner deux ? Comment découper une écriture compliquée en ' +
    'étages simples ? Et comment lire tout ça sur un graphique ou dans une situation concrète ?',

  // Redécoupage du 19/12/2026 (synthèses du manuel) : l'ancienne introduction « Avant de commencer : une fonction,
  // c'est une machine » est devenue le point 1 (origine « intro:n », `anciensIds: ['intro']`) ; `decomposer`,
  // `composer` et `contexte` sont éclatés (`anciensIds` sur leur héritier principal, `origineBlocs`, `origineCartes`).
  sections: [
    {
      id: 'vocabulaire-fonction',
      number: 1,
      title: 'Le vocabulaire des fonctions',
      kicker: 'image, domaine, graphique, zéros, ordonnée à l\'origine',
      titreCourt: 'Vocabulaire',
      partie: 'Décrire une fonction et son domaine',
      anciensIds: ['intro'],
      origineBlocs: ['intro:0', 'intro:1', 'intro:2', 'intro:3', 'intro:4', 'intro:5', 'intro:6', 'intro:7', 'intro:8', 'intro:9', null, null, null],
      origineCartes: [null, null, null],
      essentiel: [
        R`Une fonction associe à chaque réel x **au plus un** réel : son image $f(x)$. Le domaine $\operatorname{dom} f$ rassemble les x qui ont une image.`,
        R`Le graphique de f est l'ensemble des points $(x\,;\,f(x))$ : son équation est $y = f(x)$.`,
        R`Les zéros de f sont les solutions de $f(x) = 0$. L'ordonnée à l'origine vaut $f(0)$.`,
      ],
      enTroisPhrases: [
        R`Une fonction donne à chaque nombre x au plus une image, notée $f(x)$.`,
        R`Le domaine rassemble les x qui ont une image ; la courbe a pour équation $y = f(x)$.`,
        R`Un zéro vérifie $f(x) = 0$ ; l'ordonnée à l'origine vaut $f(0)$.`,
      ],
      cartes: [
        { question: R`Que vaut l'ordonnée à l'origine d'une fonction f ?`, reponse: R`$f(0)$ : la hauteur du point où la courbe coupe l'axe des y.` },
        { question: R`Comment trouve-t-on les zéros de f ?`, reponse: R`On résout $f(x) = 0$. Sur le graphique, ce sont les abscisses des points où la courbe coupe l'axe des x.` },
        { question: R`Un réel peut-il avoir deux images par une même fonction ?`, reponse: R`Non : au plus une. Il n'en a aucune s'il n'est pas dans le domaine.` },
      ],
      blocks: [
        {
        kind: 'intuition',
        label: 'Pour visualiser',
        text:
          "Imagine un distributeur de boissons. Tu appuies sur un bouton précis, une boisson " +
          'précise sort. Toujours la même boisson pour le même bouton. Jamais deux boissons ' +
          "différentes pour le même bouton, au même moment. Une **fonction**, c'est exactement " +
          'ce principe, mais avec des nombres.',
      },
        {
        kind: 'para',
        text:
          'Une fonction f prend un nombre x et renvoie **un seul** nombre, noté f(x). On peut se la ' +
          'représenter comme une machine. Tu entres x, des calculs se font à l\'intérieur, et f(x) en ' +
          'ressort.',
      },
        { kind: 'illustration', illustration: { kind: 'machine' } },
        {
        kind: 'intuition',
        label: 'Tu connais déjà ça',
        text:
          'Tu utilises la notation f(x) depuis la 4e. Ici, on ne réapprend pas ce que c\'est. On va juste un ' +
          'peu plus loin. Où f(x) existe-t-il vraiment ? Comment enchaîner deux fonctions ? Comment ' +
          'lire tout ça sur un graphique ?',
      },
        {
        kind: 'historique',
        titre: "Pourquoi écrit-on f(x) ?",
        text:
          'La notation $f(x)$, que tu utilises à chaque ligne de ce chapitre, a été inventée en 1734. ' +
          'Son auteur est le mathématicien suisse **Leonhard Euler**. Dans un article, il cherchait un ' +
          'moyen court d\'écrire « la valeur que prend la fonction f au point x ». Avant lui, on ' +
          'décrivait une relation entre deux grandeurs en toutes lettres, ou par des constructions ' +
          'géométriques. Il n\'existait pas de symbole pour cela. Les calculs avec plusieurs fonctions ' +
          'enchaînées étaient donc bien plus lourds à écrire. Euler a produit un nombre record de ' +
          'travaux mathématiques : plus de 800 articles et livres. Pourtant, il est devenu presque ' +
          'complètement aveugle pendant les vingt dernières années de sa vie. Il continuait à dicter ' +
          'ses démonstrations de tête à des assistants.',
        image: {
          src: '/images/historique/euler.jpg',
          alt: 'Portrait de Leonhard Euler',
          caption: 'Leonhard Euler (1707–1783), portrait attribué à Jakob Emanuel Handmann, vers 1753.',
        },
      },
        {
        kind: 'para',
        text:
          'Trois mots à garder sous la main pour tout le chapitre. Le **domaine de définition** (noté ' +
          '$\\operatorname{dom} f$) est l\'ensemble des x que la machine accepte sans « planter ». ' +
          'L\'**image** (notée $\\operatorname{Im} f$) est l\'ensemble des valeurs $f(x)$ vraiment ' +
          'atteintes : tout ce qui peut sortir de la machine. Le **graphe** $C_f$ est l\'ensemble des ' +
          'points $(x\\,;\\,f(x))$. Sur un graphique, on lit $\\operatorname{dom} f$ en projetant la ' +
          'courbe sur l\'axe des x. Projeter sur cet axe, c\'est faire descendre (ou monter) chaque ' +
          'point tout droit jusqu\'à lui. On lit $\\operatorname{Im} f$ en projetant la courbe sur ' +
          'l\'axe des y.',
      },
        {
        kind: 'illustration',
        illustration: {
          kind: 'curvePlot',
          curves: [{ fn: (x: number) => x * x - 2 * x, tone: 'accent' }],
          xMin: -2,
          xMax: 4,
          xTicks: [-2, -1, 0, 1, 2, 3, 4],
          yTicks: [-1, 0, 3, 8],
          fixedYRange: { min: -2, max: 9 },
          // Projection de la courbe sur l'axe des y : bande colorée posée SUR l'axe (`imageBand` ne
          // trace qu'un fond grisé pleine largeur, sans couleur).
          shadedRegions: [{ from: -0.07, to: 0.07, upper: () => 9, lower: () => -1, tone: 'good' }],
          points: [{ x: 1, y: -1, label: 'sommet (1 ; −1)', tone: 'accent', labelPos: 'right' }],
          xAxisLabel: 'x',
          yAxisLabel: 'y',
          caption:
            '$f(x) = x^2 - 2x$ : la projection de la courbe sur l\'axe des y (bande verte posée sur ' +
            'l\'axe) donne $\\operatorname{Im} f = [-1\\,;\\,+\\infty[$. Aucune sortie de la machine ' +
            'n\'est plus petite que $-1$.',
        },
      },
        {
        kind: 'atelier',
        tag: 'projections-domaine-image-widget',
        label: 'Manipule toi-même — projections : domaine et image',
        caption:
          'Déplace les extrémités de la courbe (glisse sur la figure, ou utilise ◀ ▶). Rends-les ' +
          'pleines ou creuses. La projection sur l\'axe des x donne dom f, celle sur l\'axe des y donne ' +
          'Im f. Observe quand un crochet s\'ouvre. Une borne de l\'image n\'est exclue que si elle est ' +
          'atteinte seulement en un point creux.',
      },
        {
        kind: 'para',
        text:
          '« Faire tourner la machine », en pratique, c\'est remplacer chaque x de la formule par la ' +
          'valeur choisie. On dit aussi qu\'on **évalue** f en cette valeur. Avec $f(x) = x^2 - 2x$ : ' +
          '$f(3) = 9-6=3$, $f(0)=0$, $f(-2)=4+4=8$.',
      },
        {
        kind: 'astuce',
        text:
          'Pour évaluer f en une valeur, mets toujours cette valeur entre **parenthèses** avant de ' +
          'remplacer. C\'est encore plus important si elle est négative, ou si c\'est déjà une ' +
          'expression. $f(-2) = (-2)^2 - 2(-2)$ ne laisse aucune place au doute. $f(-2) = -2^2 - 2-2$ ' +
          '(sans parenthèses) ouvre la porte à l\'erreur de signe.',
      },
        {
          kind: 'definition',
          label: 'Les mots pour décrire une fonction',
          items: [
            R`Une **fonction** d'une variable réelle associe à chaque réel x **au plus un** réel. Ce réel est l'**image** de x, notée $f(x)$. On écrit $f : x \mapsto f(x)$. La lettre x s'appelle la **variable**.`,
            R`Le **domaine de définition** $\operatorname{dom} f$ est l'ensemble des réels qui ont une image par f.`,
            R`Le **graphique** de f (son graphe $C_f$) est l'ensemble des points $(x\,;\,f(x))$. Son équation est $y = f(x)$.`,
            R`Un **zéro** de f est un réel dont l'image vaut 0. On dit aussi une racine de f : rien à voir avec une racine carrée ! On trouve les zéros en résolvant $f(x) = 0$. Sur le graphique, ce sont les abscisses des points où la courbe coupe l'axe des x.`,
            R`L'**ordonnée à l'origine** est l'image de 0, donc $f(0)$. C'est la hauteur du point où la courbe coupe l'axe des y.`,
          ],
        },
        {
          kind: 'exemple',
          badge: 'zéros et ordonnée à l\'origine sur une courbe',
          formula: R`Voici la courbe de $f(x) = \dfrac{(x+2)(x-1)(x-3)}{3}$. Trouve ses zéros, son ordonnée à l'origine et l'image de 2.`,
          steps: [
            {
              tag: 'zéros : on résout f(x) = 0',
              text: R`Un produit est nul quand un de ses facteurs est nul : $x = -2$, $x = 1$ ou $x = 3$. La courbe coupe l'axe des x en ces trois abscisses.`,
            },
            {
              tag: 'ordonnée à l\'origine : on calcule f(0)',
              text: R`$f(0) = \dfrac{2\cdot(-1)\cdot(-3)}{3} = 2$ : la courbe coupe l'axe des y au point $(0\,;\,2)$.`,
            },
            {
              tag: 'image de 2 : on remplace x par 2',
              text: R`$f(2) = \dfrac{4\cdot 1\cdot(-1)}{3} = -\dfrac{4}{3}$ : le point $\left(2\,;\,-\tfrac{4}{3}\right)$ est sur la courbe.`,
            },
          ],
          result: {
            tag: 'ce qu\'on lit sur la courbe',
            text: R`zéros : $-2$, $1$ et $3$ ; ordonnée à l'origine : $2$ ; $f(2) = -\tfrac{4}{3}$`,
          },
          illustration: {
            kind: 'curvePlot',
            curves: [{ fn: (x: number) => ((x + 2) * (x - 1) * (x - 3)) / 3, tone: 'accent', xMin: -2.6, xMax: 3.6 }],
            xMin: -3,
            xMax: 4,
            xTicks: [-2, -1, 0, 1, 2, 3],
            yTicks: [-1, 1, 2],
            fixedYRange: { min: -4.2, max: 3.4 },
            points: [
              { x: -2, y: 0, label: '', tone: 'good' },
              { x: 1, y: 0, label: '', tone: 'good' },
              { x: 3, y: 0, label: '', tone: 'good' },
              { x: 0, y: 2, label: '', tone: 'bad' },
              { x: 2, y: -4 / 3, label: '', tone: 'accent' },
            ],
            textLabels: [
              { x: 0.2, y: 2.6, text: 'f(0) = 2', tone: 'bad', anchor: 'start' },
              { x: 2, y: -2.2, text: '(2 ; −4/3)', tone: 'accent', anchor: 'middle' },
              { x: 0.3, y: -3.4, text: 'zéros : −2, 1 et 3', tone: 'good', anchor: 'start' },
            ],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption:
              R`Les trois zéros (en vert) sont les abscisses des points sur l'axe des x. L'ordonnée à l'origine (en rouge) est la hauteur du point sur l'axe des y.`,
          },
        },
        {
          kind: 'attention',
          label: 'Attention — zéro ou ordonnée à l\'origine ?',
          text:
            R`Ne confonds pas les deux. Un zéro est une valeur de x : on résout $f(x) = 0$. L'ordonnée à l'origine est une valeur de y : on calcule $f(0)$. Dans l'exemple, 1 est un zéro et 2 est l'ordonnée à l'origine.`,
        },
      ],
    },
    {
      id: 'domaine',
      number: 2,
      title: 'Le domaine de définition',
      kicker: 'dom f — ce que la machine accepte',
      titreCourt: 'Domaine de définition',
      partie: 'Décrire une fonction et son domaine',
      essentiel: [
        'dom f est l\'ensemble des x pour lesquels on peut calculer f(x). Un dénominateur doit être ' +
          '$\\ne 0$. Sous une racine d\'indice pair, le radicande doit être $\\ge 0$. Une racine ' +
          'impaire ou une valeur absolue n\'impose aucune condition.',
        'On pose une condition par opération à risque, on résout chacune, puis on combine par **intersection**. Une racine au dénominateur impose $\\text{radicande} > 0$, une inégalité stricte.',
        'Diviser par un nombre négatif change le sens de l\'inégalité : $-2x \\ge -6 \\iff x \\le 3$.',
      ],
      enTroisPhrases: [
        'Le domaine d\'une fonction est l\'ensemble des $x$ pour lesquels on peut calculer $f(x)$.',
        'Un dénominateur doit être $\\ne 0$ ; sous une racine d\'indice pair, il faut $\\ge 0$.',
        'On pose une condition par opération à risque, puis on garde l\'**intersection** des solutions.',
      ],
      cartes: [{ question: 'Quelle condition d\'existence impose $\\sqrt[3]{x-5}$ ?', reponse: 'Aucune : une racine d\'indice impair est toujours définie.' },
        { question: 'Domaine de $f(x) = \\dfrac{x+4}{\\sqrt{6-2x}}$ ?', reponse: '$6-2x > 0$, donc $\\operatorname{dom} f = \\mathopen{]}-\\infty\\,;\\,3\\mathclose{[}$.' },
        { question: 'Domaine de $f(x) = \\dfrac{2x+1}{x^2-5x+6}$ ?', reponse: '$\\mathbb{R}\\setminus\\{2\\,;\\,3\\}$ : on retire les zéros du dénominateur.' },
        { question: 'Pour $\\sqrt{\\dfrac{x-1}{x+2}}$, garde-t-on 1 ? Et −2 ?', reponse: '1 oui : le quotient y vaut 0 et $\\sqrt{0}$ existe. −2 non : le dénominateur s\'annule.' }],
      blocks: [
        { kind: 'video', title: 'Le domaine de définition', youtubeId: 'hqFK11mLsYE' },
        {
          kind: 'intuition',
          label: "Pourquoi s'en soucier ?",
          text:
            'Si tu oublies une condition, tu peux trouver une réponse pour un x qui n\'a en réalité aucun ' +
            'sens ! C\'est un peu comme chercher « combien de temps pour vider une baignoire » et obtenir ' +
            'un temps négatif. Le domaine dom f, c\'est simplement la liste des valeurs de x pour ' +
            'lesquelles f(x) veut vraiment dire quelque chose.',
        },
        {
          kind: 'para',
          text:
            '**dom f** est l\'ensemble de toutes les valeurs de **x** pour lesquelles **f(x)** peut ' +
            'vraiment être calculé. La plupart du temps, une expression se calcule pour **tout** réel. Le ' +
            'travail consiste à repérer les quelques opérations qui posent problème. Elles imposent une ' +
            '**condition d\'existence** (CE) : une règle à respecter pour que le calcul existe.',
        },
        {
          kind: 'rappel',
          label: 'Rappel — 2 opérations à surveiller, 2 sans danger',
          items: [
            '**Un dénominateur** : ne doit jamais valoir 0.',
            '**Une racine d’indice pair** (carrée, quatrième…) : le radicande (le nombre sous la racine) ' +
              'doit être **≥ 0**.',
            '**Une racine d’indice impair** (cubique, cinquième…) : toujours définie, aucune CE.',
            '**Une valeur absolue** : toujours définie, aucune CE.',
          ],
        },
        {
          kind: 'intuition',
          label: 'Pourquoi ces deux-là ?',
          text:
            "Un dénominateur à 0 : diviser par 0 n'a pas de sens. Essaie sur ta calculatrice, " +
            'elle refuse ! Une racine carrée d\'un nombre négatif : aucun nombre réel, mis au ' +
            'carré, ne donne un résultat négatif. $(-2)^2 = 4$, jamais $-4$. Donc $\\sqrt{-4}$ ' +
            "n'existe pour aucun réel.",
        },
        {
          kind: 'attention',
          label: "Attention — large ou strict, ce n'est pas pareil",
          text:
            'Une racine paire impose $\\text{radicande} \\ge 0$. C’est une inégalité **large** : le 0 ' +
            'lui-même est accepté. Un dénominateur impose $\\text{dénominateur} \\ne 0$. Ce n’est **pas** ' +
            'une inégalité : on retire seulement des valeurs isolées. Ce sont les zéros du dénominateur ' +
            '(les valeurs qui l’annulent), comme 2 et 3 pour $x^2-5x+6$. On ne retire jamais tout un côté ' +
            'de la droite. Ne recopie jamais « ≠ 0 » là où il fallait « ≥ 0 », ou l\'inverse.',
        },
        {
          kind: 'methode',
          items: [
            "Repérer, dans l'expression de f(x), chaque opération à risque (dénominateur, racine paire).",
            'Poser une condition par opération repérée.',
            'Résoudre chaque condition séparément.',
            'Combiner les solutions par **intersection** (toutes les conditions à la fois).',
          ],
        },
        {
          kind: 'exemple',
          badge: 'domaine non borné',
          formula: '$f(x) = \\dfrac{\\sqrt{2x+6}}{x-1}$',
          steps: [
            { tag: 'CE 1 — le radicande de la racine carrée', text: '$2x+6 \\ge 0 \\iff x \\ge -3$' },
            { tag: 'CE 2 — le dénominateur', text: '$x-1 \\ne 0 \\iff x \\ne 1$' },
          ],
          result: {
            tag: 'dom f — intersection des deux conditions',
            text: '$\\operatorname{dom} f = [-3\\,;\\,1[\\ \\cup\\ ]1\\,;\\,+\\infty[$',
          },
          illustration: {
            kind: 'domainLine',
            min: -5,
            max: 3.5,
            segments: [
              { from: -3, to: 1 },
              { from: 1, to: 'max' },
            ],
            points: [
              { value: -3, closed: true, label: '−3', tone: 'good' },
              { value: 1, closed: false, label: '1', tone: 'bad' },
            ],
            axisLabel: 'dom f',
            caption: 'trait plein = valeurs acceptées — rond vide = point exclu (x = 1)',
          },
        },
        { kind: 'subheading', text: 'Quand la racine borne le domaine des deux côtés' },
        {
          kind: 'para',
          text:
            'Ci-dessus, la racine ne bornait le domaine que d\'un côté. Le domaine était une **réunion** ' +
            'de deux intervalles (signe ∪) : les x de l\'un **ou** de l\'autre. Ici, la racine enferme le ' +
            'domaine dans un segment **borné des deux côtés**. Si le point exclu par le dénominateur ' +
            'tombe **à l\'intérieur** de ce segment, il le coupe en deux. Vérifie donc toujours qu\'il ' +
            'est bien dedans. S\'il tombait à l\'extérieur, il n\'y aurait rien à retirer.',
        },
        {
          kind: 'exemple',
          badge: 'domaine borné, exclusion interne',
          formula: '$f(x) = \\dfrac{\\sqrt{9-x^2}}{x+1}$',
          steps: [
            { tag: 'CE 1 — le radicande de la racine carrée', text: '$9-x^2 \\ge 0 \\iff x^2 \\le 9 \\iff -3 \\le x \\le 3$' },
            { tag: 'CE 2 — le dénominateur', text: '$x+1 \\ne 0 \\iff x \\ne -1$' },
          ],
          result: {
            tag: 'dom f — intersection : on retire x = −1, qui tombe dans [−3 ; 3]',
            text: '$\\operatorname{dom} f = [-3\\,;\\,-1[\\ \\cup\\ ]-1\\,;\\,3]$',
          },
          illustration: {
            kind: 'domainLine',
            min: -5,
            max: 5,
            segments: [
              { from: -3, to: -1 },
              { from: -1, to: 3 },
            ],
            points: [
              { value: -3, closed: true, label: '−3', tone: 'good' },
              { value: -1, closed: false, label: '−1', tone: 'bad' },
              { value: 3, closed: true, label: '3', tone: 'good' },
            ],
            extraTicks: [{ value: 0, label: '0' }],
            axisLabel: 'dom f',
            caption: "l'exclusion x = −1 coupe l'intervalle [−3;3] en deux morceaux",
          },
        },
        { kind: 'subheading', text: 'Trois autres formes à reconnaître' },
        {
          kind: 'exempleLibre',
          label: 'Exemple résolu — une fraction sous une racine : le tableau de signes',
          blocks: [
            {
              kind: 'para',
              text:
                'Pour $f(x) = \\sqrt{\\dfrac{x-1}{x+2}}$, il faut deux choses. La fraction doit être ' +
                '**positive ou nulle**. Et son dénominateur ne doit pas s\'annuler. On étudie le signe du ' +
                'quotient (le résultat de la division). On s\'aide des zéros du numérateur ($x = 1$) et du ' +
                'dénominateur ($x = -2$).',
            },
            {
              kind: 'signTable',
              caption: 'Signe de (x − 1) / (x + 2) — la double barre marque la valeur interdite x = −2',
              rows: [
                {
                  label: 'x',
                  cells: [
                    { text: '−∞', tone: 'plain' },
                    { text: '', tone: 'plain' },
                    { text: '−2', tone: 'plain' },
                    { text: '', tone: 'plain' },
                    { text: '1', tone: 'plain' },
                    { text: '', tone: 'plain' },
                    { text: '+∞', tone: 'plain' },
                  ],
                },
                {
                  label: 'x − 1',
                  cells: [
                    { text: '', tone: 'plain' },
                    { text: '−', tone: 'neg' },
                    { text: '−', tone: 'neg' },
                    { text: '−', tone: 'neg' },
                    { text: '0', tone: 'zero' },
                    { text: '+', tone: 'pos' },
                    { text: '', tone: 'plain' },
                  ],
                },
                {
                  label: 'x + 2',
                  cells: [
                    { text: '', tone: 'plain' },
                    { text: '−', tone: 'neg' },
                    { text: '0', tone: 'zero' },
                    { text: '+', tone: 'pos' },
                    { text: '+', tone: 'pos' },
                    { text: '+', tone: 'pos' },
                    { text: '', tone: 'plain' },
                  ],
                },
                {
                  label: 'quotient',
                  cells: [
                    { text: '', tone: 'plain' },
                    { text: '+', tone: 'pos' },
                    { text: '‖', tone: 'indef' },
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
                'On garde les colonnes « + » et le « 0 » du numérateur, jamais la double barre : ' +
                '$\\operatorname{dom} f = \\mathopen{]}-\\infty\\,;\\,-2\\mathclose{[}\\ \\cup\\ ' +
                '[1\\,;\\,+\\infty[$. La borne $1$ est fermée : le quotient y vaut 0, et $\\sqrt{0}$ existe. ' +
                'La borne $-2$ est ouverte : le dénominateur y est nul.',
            },
          ],
        },
        {
          kind: 'exemple',
          badge: 'racine au dénominateur — condition stricte',
          formula: '$f(x) = \\dfrac{x+4}{\\sqrt{6-2x}}$',
          steps: [
            {
              tag: 'une seule opération, deux contraintes',
              text: 'la racine exige $6-2x \\ge 0$, le dénominateur exige $\\sqrt{6-2x} \\ne 0$ : ensemble, $6-2x > 0$',
            },
            {
              tag: 'diviser par −2 : le sens de l’inégalité change',
              text: '$-2x > -6 \\iff x < 3$',
            },
          ],
          result: {
            tag: 'dom f — inégalité stricte, 3 est exclu',
            text: '$\\operatorname{dom} f = \\mathopen{]}-\\infty\\,;\\,3\\mathclose{[}$',
          },
          illustration: {
            kind: 'domainLine',
            min: -3,
            max: 5,
            segments: [{ from: 'min', to: 3 }],
            points: [{ value: 3, closed: false, label: '3', tone: 'bad' }],
            extraTicks: [{ value: 0, label: '0' }],
            axisLabel: 'dom f',
            caption: 'rond vide en 3 : le radicande y vaut 0, et l’on diviserait par $\\sqrt{0} = 0$',
          },
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — une racine au dénominateur impose radicande > 0',
          blocks: [
            { kind: 'para', text: '**Ce qu\'il faut montrer.** Prends $f(x) = \\dfrac{N(x)}{\\sqrt{u(x)}}$, avec un numérateur ' +
              '$N$ défini pour tout réel. C\'est le cas d\'un polynôme (une somme de termes en x, x², x³…). ' +
              'Les deux conditions « $u(x) \\ge 0$ » et « $\\sqrt{u(x)} \\ne 0$ » reviennent alors à une ' +
              'seule condition : $u(x) > 0$.' },
            { kind: 'para', text: "**Étape 1 — la racine.** $\\sqrt{u(x)}$ existe si et seulement si $u(x) \\ge 0$." },
            { kind: 'para', text: '**Étape 2 — quand une racine vaut-elle 0 ?** Si $\\sqrt{a} = 0$, on élève au carré : $a = ' +
              '\\left(\\sqrt{a}\\right)^2 = 0^2 = 0$. Dans l\'autre sens, $\\sqrt{0} = 0$. Donc $\\sqrt{a} ' +
              '= 0 \\iff a = 0$. La condition du dénominateur s\'écrit donc $\\sqrt{u(x)} \\ne 0 \\iff u(x) ' +
              '\\ne 0$.' },
            { kind: 'para', text: '**Étape 3 — combiner.** Les deux conditions doivent être vraies en même temps : $u(x) \\ge ' +
              '0$ **et** $u(x) \\ne 0$. Un nombre positif ou nul qui n\'est pas nul est plus grand que 0 : ' +
              'il reste $u(x) > 0$.' },
            { kind: 'para', text: '**Conclusion.** $\\operatorname{dom} f = \\{x : u(x) > 0\\}$, avec une inégalité **stricte** ' +
              '(sans le « égal »). Écrire « $u(x) \\ge 0$ » garderait les valeurs qui annulent $u$. Pour ' +
              'elles, on diviserait par $\\sqrt{0} = 0$. Pour $\\dfrac{x+4}{\\sqrt{6-2x}}$, ce serait ' +
              'garder $x = 3$. Si le numérateur a lui-même une condition, on l\'ajoute par intersection.' },
          ],
        },
        {
          kind: 'exemple',
          badge: 'dénominateur du second degré',
          formula: '$f(x) = \\dfrac{2x+1}{x^2-5x+6}$',
          steps: [
            { tag: 'CE — le dénominateur ne doit pas s’annuler', text: '$x^2-5x+6 \\ne 0$' },
            { tag: 'discriminant', text: '$\\Delta = (-5)^2 - 4\\cdot1\\cdot6 = 1$' },
            { tag: 'racines à exclure', text: '$x = \\dfrac{5 \\pm 1}{2}$, soit $x = 2$ et $x = 3$' },
          ],
          result: {
            tag: 'dom f — deux valeurs retirées',
            text: '$\\operatorname{dom} f = \\mathbb{R}\\setminus\\{2\\,;\\,3\\}$',
          },
        },
        {
          kind: 'piege',
          text:
            'Pour résoudre $-2x+6 \\ge 0$, on isole x en divisant par $-2$, un nombre **négatif**. Le ' +
            'sens de l\'inégalité **change** : $-2x \\ge -6 \\iff x \\le 3$. Écrire $x \\ge 3$ ' +
            'inverserait tout le domaine. C\'est l\'erreur la plus fréquente sur les racines.',
        },
        {
          kind: 'atelier',
          tag: 'detecteur-domaine-widget',
          label: 'Manipule toi-même : le détecteur de domaine',
          caption:
            'Choisis une famille et règle les coefficients. Chaque condition d\'existence s\'affiche en ' +
            'bande sur sa propre droite graduée. Leur intersection donne $\\operatorname{dom} f$. Pour ' +
            '$\\sqrt{\\dfrac{N}{D}}$, le tableau de signes se construit en direct. Déplace x : f(x) est ' +
            'calculé, ou l\'atelier dit pourquoi c\'est impossible (dénominateur nul, racine d\'un ' +
            'négatif).',
        },
        {
          kind: 'piege',
          text:
            'Une racine **impaire** (cubique, par exemple) ne demande **aucune** condition, même si elle ' +
            'a l’air « dangereuse ». Le réflexe « racine ⟹ le radicande doit être ≥ 0 » ne vaut que ' +
            'pour les racines d’indice **pair**.',
        },
        {
          kind: 'astuce',
          text:
            'Même quand la racine est au dénominateur (comme ci-dessus), pose **d’abord** les deux ' +
            'conditions : radicande $\\ge 0$ et dénominateur $\\ne 0$. Puis combine-les : c’est leur ' +
            'intersection qui donne « radicande $> 0$ ». Écrire directement « radicande $\\ge 0$ » oublie ' +
            'la seconde condition. On laisse alors dans le domaine la valeur qui annule le dénominateur.',
        },
        {
          kind: 'historique',
          titre: 'Qui a le droit de diviser par zéro ?',
          text:
            'Le mathématicien indien **Brahmagupta**, en 628, est l\'un des premiers à donner des règles ' +
            'de calcul pour le nombre 0. Il explique les additions, les soustractions et les ' +
            'multiplications. Sur la division, il hésite. Il pose $0 \\div 0 = 0$. Il laisse $n \\div 0$ ' +
            'sous la forme d\'une fraction « de dénominateur nul », sans lui donner de valeur. Cinq ' +
            'siècles plus tard, **Bhāskara II** affirme que $n \\div 0$ est une quantité infinie. Aucune ' +
            'de ces deux règles ne tient. $n \\div 0 = q$ voudrait dire $q \\times 0 = n$, impossible si ' +
            '$n \\ne 0$. Et $0 \\div 0 = q$ marcherait pour **tous** les nombres $q$ à la fois, puisque ' +
            '$q \\times 0 = 0$ toujours. Il faudra attendre l\'analyse moderne pour trancher : diviser ' +
            'par 0 n\'est tout simplement **pas défini**. C\'est exactement pour cela qu\'un dénominateur ' +
            'ne peut jamais valoir 0 dans le domaine d\'une fonction.',
        },
        {
          kind: 'entrainement',
          title: 'Domaine de définition',
          generatorId: '5gen1',
          chantier: '5e-4h',
          description: [
            'Détermine le domaine de définition de fonctions variées. Fractions, racines carrées seules ' +
              'ou avec une fraction, racines d’indice impair, valeurs absolues.',
            'L\'exercice te guide pour construire le domaine (aucune CE / au moins une CE, puis ' +
              'construction pas à pas). C\'est exactement comme dans les exemples ci-dessus.',
          ],
          whereLabel: '5e (4h) → « 1. Domaine de définition »',
        },
        {
          kind: 'entrainement',
          title: 'Lire domaine et image sur un graphique',
          generatorId: '5gen59',
          chantier: '5e-4h',
          description: [
            'Une courbe est tracée sur un quadrillage d’une unité, avec ses points pleins, ses points ' +
              'creux et parfois des flèches. Lis dom f en projetant sur l’axe des x, et Im f en projetant ' +
              'sur l’axe des y (crochets, réunions, ∞). Puis décide si f(a) existe.',
          ],
          whereLabel: '5e (4h) → « 59. Lire domaine et image sur un graphique »',
        },
        {
          kind: 'exempleLibre',
          label: 'Exemple résolu — six fonctions, six domaines',
          blocks: [
            {
              kind: 'para',
              text:
                R`Pour chaque fonction, repère d'abord les opérations à risque. Puis écris la condition et le domaine. Un polynôme, une racine d'indice impair ou une valeur absolue n'imposent aucune condition.`,
            },
            {
              kind: 'featureTable',
              headers: ['f(x)', 'condition d\'existence', 'domaine'],
              rows: [
                [R`$x^3 - 5x + 1$`, 'aucune : c\'est un polynôme', R`$\mathbb{R}$`],
                [R`$\sqrt[3]{2x-6}$`, 'aucune : racine d\'indice impair', R`$\mathbb{R}$`],
                [R`$\dfrac{5}{x^2-4x}$`, R`$x^2 - 4x \ne 0$, donc $x \ne 0$ et $x \ne 4$`, R`$\mathbb{R}\setminus\{0\,;\,4\}$`],
                [R`$\sqrt{9-3x}$`, R`$9 - 3x \ge 0 \iff x \le 3$`, R`$\mathopen{]}-\infty\,;\,3]$`],
                [R`$\sqrt{\dfrac{x-4}{x+1}}$`, R`$\dfrac{x-4}{x+1} \ge 0$ et $x \ne -1$`, R`$\mathopen{]}-\infty\,;\,-1\mathclose{[}\ \cup\ [4\,;+\infty[$`],
                [R`$\dfrac{\sqrt{x-4}}{x+1}$`, R`$x - 4 \ge 0$ et $x + 1 \ne 0$`, R`$[4\,;+\infty[$`],
              ],
            },
            {
              kind: 'para',
              text:
                R`Les deux dernières fonctions se ressemblent, mais leurs domaines sont différents. Dans la cinquième, tout le quotient est sous la racine. Il peut être positif quand $x - 4$ et $x + 1$ sont tous les deux négatifs, par exemple en $x = -2$. Dans la sixième, seul $x - 4$ est sous la racine. Et $-1$ n'est même pas à retirer : il n'est pas dans $[4\,;+\infty[$.`,
            },
          ],
        },
      ],
    },
    {
      id: 'composer-deux-fonctions',
      number: 3,
      title: 'Composer deux fonctions',
      kicker: '(g∘f)(x) = g(f(x)) : g après f',
      titreCourt: 'Composer deux fonctions',
      partie: 'Composer et décomposer',
      anciensIds: ['decomposer'],
      origineBlocs: ['decomposer:0', 'decomposer:1', 'decomposer:2', 'decomposer:3', 'decomposer:4', 'decomposer:5', 'decomposer:6', null, null, 'decomposer:22'],
      origineCartes: ['decomposer:0', null, null],
      essentiel: [
        '$(f\\circ g)(x) = f(g(x))$ se lit « f rond g » et se calcule de droite à gauche : d\'abord g, ensuite f. En général, $f\\circ g \\ne g\\circ f$.',
        R`L'image $(g\circ f)(a)$ n'existe que si a est dans $\operatorname{dom} f$ et si $f(a)$ est dans $\operatorname{dom} g$.`,
      ],
      enTroisPhrases: [
        R`Composer deux fonctions, c'est les appliquer l'une après l'autre.`,
        R`$(g\circ f)(x) = g(f(x))$ se lit « g après f » : d'abord f, ensuite g.`,
        R`Si la valeur du milieu sort du domaine de la seconde fonction, la composée n'existe pas.`,
      ],
      cartes: [
        { question: '$f(x) = x+1$ et $g(x) = x^2$ : que valent $(f\\circ g)(2)$ et $(g\\circ f)(2)$ ?', reponse: '$(f\\circ g)(2) = f(4) = 5$ et $(g\\circ f)(2) = g(3) = 9$.' },
        { question: R`Comment lit-on $g\circ f$ ? Quelle fonction agit en premier ?`, reponse: R`« g rond f » ou « g après f » : f agit en premier, puis g.` },
        { question: R`$f(x) = 4 - 2x$ et $g(x) = \sqrt{x}$ : $(g\circ f)(3)$ existe-t-il ?`, reponse: R`Non : $f(3) = -2$, et $\sqrt{-2}$ n'existe pas.` },
      ],
      blocks: [
        { kind: 'video', title: 'Composer deux fonctions et décomposer une écriture', youtubeId: '1jMYd8KobY8' },
        {
          kind: 'para',
          text:
            'Composer deux fonctions, c\'est enchaîner deux machines : la sortie de la première devient ' +
            'l\'entrée de la seconde. Le résultat s\'appelle la **composée**. On note $(f\\circ g)(x) = ' +
            'f(g(x))$. On lit « f rond g », et on calcule **de droite à gauche** : d’abord g, ensuite f.',
        },
        {
          kind: 'intuition',
          label: "Pour retenir l'ordre",
          text:
            'Le matin, tu mets tes chaussettes, **puis** tes chaussures. Jamais l\'inverse ! ' +
            '$(f\\circ g)(x)$, c\'est pareil : on fait g d\'abord (les chaussettes), puis f (les ' +
            'chaussures). L\'ordre compte, toujours.',
        },
        { kind: 'illustration', illustration: { kind: 'compositionIntro' } },
        {
          kind: 'piege',
          text:
            'En général, $f\\circ g \\ne g\\circ f$ : l’ordre compte. Par exemple avec $f(x) = x+1$ ' +
            'et $g(x) = x^2$ : $(f\\circ g)(2) = f(4) = 5$ alors que $(g\\circ f)(2) = g(3) = 9$.',
        },
        {
          kind: 'atelier',
          tag: 'composition-machine-widget',
          label: 'Manipule toi-même — la machine à composer',
          caption:
            'Fais glisser a et regarde la valeur « rebondir » d\'un graphe à l\'autre. Choisis l\'ordre ' +
            '(f∘g) ou (g∘f) pour retrouver les deux résultats du piège ci-dessus (5 et 9). Le préréglage ' +
            '« hors domaine » montre une composée qui n\'existe pas. Le préréglage « hors portion tracée ' +
            '» montre une valeur qui existe, mais qu\'on ne peut pas lire sur le graphique. Essaie aussi ' +
            'le mode « un seul repère + droite y = x ».',
        },
        {
          kind: 'atelier',
          tag: 'composer-en-un-point-widget',
          label: 'Manipule toi-même — composer en un point',
          caption:
            'Choisis un couple de fonctions, l\'ordre et la valeur de a. La première machine affiche sa ' +
            'sortie. Décide si la composée existe avant de voir le résultat. Chaque essai est reporté sur ' +
            'la droite du bas. À force d\'essais, le domaine de la composée se dessine.',
        },
        {
          kind: 'para',
          text:
            R`On écrit aussi la composée avec les lettres dans l'autre ordre : $(g\circ f)(x) = g(f(x))$. On lit « g rond f », ou « g **après** f » : on applique f d'abord, puis g. Pour que $(g\circ f)(a)$ existe, il faut deux choses. Le nombre a doit être dans $\operatorname{dom} f$. Puis $f(a)$ doit être dans $\operatorname{dom} g$.`,
        },
        {
          kind: 'exemple',
          badge: 'des images en chaîne, quand c\'est possible',
          formula: R`On donne $f(x) = 4 - 2x$ et $g(x) = \sqrt{x}$. On pose $h = g\circ f$. Calcule $h(0)$, $h(1{,}5)$, $h(-6)$ et $h(3)$, quand c'est possible.`,
          steps: [
            { tag: 'h(0) : f d\'abord, puis g', text: R`$f(0) = 4$, puis $g(4) = \sqrt{4} = 2$. Donc $h(0) = 2$.` },
            { tag: 'h(1,5)', text: R`$f(1{,}5) = 4 - 3 = 1$, puis $g(1) = 1$. Donc $h(1{,}5) = 1$.` },
            { tag: 'h(−6)', text: R`$f(-6) = 4 + 12 = 16$, puis $g(16) = 4$. Donc $h(-6) = 4$.` },
            {
              tag: 'h(3) : la chaîne s\'arrête',
              text: R`$f(3) = 4 - 6 = -2$. Or $\sqrt{-2}$ n'existe pas : $-2$ n'est pas dans $\operatorname{dom} g$. Donc $h(3)$ n'existe pas.`,
            },
          ],
          result: {
            tag: 'en une seule formule',
            text: R`$h(x) = g(f(x)) = \sqrt{4 - 2x}$, qui existe seulement si $4 - 2x \ge 0$, donc pour $x \le 2$`,
          },
        },
        {
          kind: 'entrainement',
          title: 'Composée en un point',
          generatorId: '5gen60',
          chantier: '5e-4h',
          description: [
            'Deux fonctions f et g sont données ; calcule (f∘g)(a) ou (g∘f)(a). Choisis la fonction qui ' +
              's’applique en premier et calcule la valeur intermédiaire. Décide si la seconde fonction peut ' +
              'la recevoir (racine, dénominateur). Puis donne la valeur exacte, ou conclus que la composée ' +
              'n’existe pas : c\'est exactement le piège ci-dessus.',
          ],
          whereLabel: '5e (4h) → « 60. Composée en un point »',
        },
      ],
    },
    {
      id: 'ordre-composition',
      number: 4,
      title: 'f∘g ou g∘f : l\'ordre compte',
      kicker: 'deux expressions, en général différentes',
      titreCourt: 'L\'ordre compte',
      partie: 'Composer et décomposer',
      origineBlocs: [null, 'decomposer:7', 'decomposer:8', 'decomposer:9', 'decomposer:10', 'decomposer:23', 'composer:17', 'composer:18', 'composer:19', 'composer:21'],
      origineCartes: ['decomposer:3', 'composer:3', null],
      essentiel: [
        R`En général, $f\circ g \ne g\circ f$ : on calcule les deux expressions, et elles sont le plus souvent différentes.`,
        'La composée de deux fonctions affines est affine : sa pente est le produit des pentes.',
        R`La composition est associative : $(f\circ g)\circ h = f\circ(g\circ h)$. Mais l'ordre des fonctions compte toujours.`,
      ],
      enTroisPhrases: [
        R`Dans une composée, changer l'ordre des deux fonctions change en général le résultat.`,
        R`On écrit $f(g(x))$ et $g(f(x))$, puis on compare les deux expressions.`,
        R`Deux fonctions affines composées donnent une fonction affine : sa pente est le produit des pentes.`,
      ],
      cartes: [
        { question: '$f(x) = 2x+3$ et $g(x) = x-1$ : que vaut $(f\\circ g)(x)$ ?', reponse: '$2(x-1)+3 = 2x+1$.' },
        { question: 'La composition est associative : est-elle aussi commutative ?', reponse: 'Non : seule la place des parenthèses est sans importance, l\'ordre des fonctions compte toujours.' },
        { question: R`$f(x) = x + 3$ et $g(x) = 2x$ : a-t-on $f\circ g = g\circ f$ ?`, reponse: R`Non : $(f\circ g)(x) = 2x + 3$ et $(g\circ f)(x) = 2x + 6$.` },
      ],
      blocks: [
        {
          kind: 'para',
          text:
            R`Sur des nombres, tu as vu que $f\circ g$ et $g\circ f$ donnent souvent des résultats différents (point [[#composer-deux-fonctions]]). Avec des expressions, c'est la même chose. On calcule $f(g(x))$, puis $g(f(x))$, et on compare les deux formules.`,
        },
        {
          kind: 'exemple',
          badge: 'f∘g et g∘f en expressions',
          formula: '$f(x) = x^2+1 \\qquad g(x) = 2x-3$',
          steps: [
            { tag: '(f∘g)(x) : g d’abord, puis f', text: '$f(g(x)) = (2x-3)^2+1 = 4x^2-12x+10$' },
            { tag: '(g∘f)(x) : f d’abord, puis g', text: '$g(f(x)) = 2(x^2+1)-3 = 2x^2-1$' },
            {
              tag: 'vérification en x = 1',
              text: '$f(g(1)) = f(-1) = 2$ et $4-12+10 = 2$ ; $g(f(1)) = g(2) = 1$ et $2-1 = 1$',
            },
          ],
          result: {
            tag: 'deux formules différentes',
            text: '$(f\\circ g)(x) = 4x^2-12x+10 \\ne (g\\circ f)(x) = 2x^2-1$',
          },
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — la composée de deux fonctions affines est affine',
          blocks: [
            { kind: 'para', text: '**Ce qu\'il faut montrer.** Prends $f(x) = mx + p$ et $g(x) = m\'x + p\'$ (où $m$, $p$, ' +
              '$m\'$, $p\'$ sont des réels). Une fonction affine a pour graphe une droite. Sa pente dit de ' +
              'combien la droite monte quand x augmente de 1. Il faut montrer que $f\\circ g$ est encore ' +
              'une fonction affine, dont la pente est le produit $m\\cdot m\'$ des deux pentes.' },
            { kind: 'para', text: '**Étape 1 — substituer.** Substituer, c\'est remplacer. On remplace la variable de $f$ par ' +
              'l\'expression complète de $g(x)$ : $(f\\circ g)(x) = f(g(x)) = m\\,(m\'x + p\') + p$.' },
            { kind: 'para', text: "**Étape 2 — distribuer, puis regrouper.** $m\\,(m'x + p') + p = mm'x + mp' + p = (mm')\\,x + (mp' + p)$." },
            { kind: 'para', text: '**Étape 3 — reconnaître la forme.** C\'est la forme $Mx + P$, avec $M = mm\'$ et $P = mp\' + ' +
              'p$. Donc $f\\circ g$ est affine, et sa pente est le **produit des pentes**. Son ordonnée à ' +
              'l\'origine (la hauteur où sa droite coupe l\'axe des y) vaut $mp\' + p = f(p\')$. C\'est ' +
              'l\'image par $f$ de l\'ordonnée à l\'origine de $g$. C\'est normal : $(f\\circ g)(0) = ' +
              'f(g(0)) = f(p\')$. Elle est définie sur $\\mathbb{R}$ : aucune condition d\'existence.' },
            { kind: 'para', text: '**Et dans l\'autre ordre ?** De la même façon, $(g\\circ f)(x) = m\'(mx + p) + p\' = ' +
              '(mm\')\\,x + (m\'p + p\')$. On trouve la même pente, mais une ordonnée à l\'origine en ' +
              'général différente. Avec $f(x) = 2x + 3$ et $g(x) = x - 1$ : $(f\\circ g)(x) = 2x + 1$ et ' +
              '$(g\\circ f)(x) = 2x + 2$. Ce sont deux droites parallèles distinctes.' },
          ],
        },
        {
          kind: 'atelier',
          tag: 'commutent-affines-widget',
          label: 'Manipule toi-même — f∘g = g∘f ?',
          caption:
            'Règle a, b, c et d. Les droites de f∘g et de g∘f ont toujours la même pente ac. Elles sont ' +
            'confondues exactement quand ad + b = cb + d. Essaie les préréglages : deux translations (des ' +
            'glissements du type x + b), deux fonctions linéaires, même point fixe.',
        },
        {
          kind: 'atelier',
          tag: 'constructeur-composees-widget',
          label: 'Manipule toi-même : le constructeur de composées',
          caption:
            'Ajoute des briques ($ax + b$, $x^2$, $x^3$, $\\sqrt{x}$, $\\sqrt[3]{x}$, $\\dfrac{1}{x}$, $|x|$) : la formule h(x) et son ' +
            'graphe se construisent étage par étage. Échange deux étages avec ↑ ↓ : ' +
            'l\'ancienne courbe reste en pointillé, et l\'on voit que $f\\circ g \\neq g\\circ f$. En mode ' +
            'Défi, reconstitue la chaîne qui donne l\'écriture proposée.',
        },
        {
          kind: 'application',
          titre: 'Un bon de réduction avant ou après la TVA ?',
          domaines: ['Commerce', 'Économie'],
          text:
            'En Belgique, la TVA sur beaucoup d\'achats vaut 21 %. ' +
            'Ajouter la TVA, c\'est appliquer $f(x) = 1{,}21x$. ' +
            'Un bon de réduction de 10 €, c\'est appliquer $g(x) = x - 10$. ' +
            'Le magasin doit choisir l\'ordre des deux machines. Prends un article à 100 € hors TVA. ' +
            'Réduction d\'abord, TVA ensuite : $(f \\circ g)(100) = 1{,}21 \\times 90 = 108{,}90$ €. ' +
            'TVA d\'abord, réduction ensuite : $(g \\circ f)(100) = 121 - 10 = 111$ €. ' +
            'Le client ne paie pas le même prix ! C\'est exactement $f \\circ g \\ne g \\circ f$. ' +
            'Avec une réduction de 20 %, l\'ordre ne compterait pas. Les deux machines multiplient alors le prix : ' +
            '$1{,}21 \\times 0{,}8 = 0{,}8 \\times 1{,}21$. ' +
            'Les logiciels de caisse sont programmés avec un ordre précis, pour que le ticket soit toujours juste.',
        },
        { kind: 'subheading', text: 'Pour aller plus loin : l’associativité' },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — la composition est associative : (f∘g)∘h = f∘(g∘h)',
          blocks: [
            { kind: 'para', text: '**Ce qu\'il faut montrer.** Deux fonctions sont égales si elles ont le même domaine et la même image en chaque point. On compare donc $((f\\circ g)\\circ h)(x)$ et $(f\\circ(g\\circ h))(x)$.' },
            { kind: 'para', text: '**Étape 1 — l\'expression de gauche.** On applique la définition $(u\\circ v)(x) = u(v(x))$ ' +
              'avec $u = f\\circ g$ et $v = h$ : $((f\\circ g)\\circ h)(x) = (f\\circ g)(h(x))$. On ' +
              'l\'applique une seconde fois au nombre $h(x)$, avec $u = f$ et $v = g$ : $(f\\circ g)(h(x)) ' +
              '= f(g(h(x)))$.' },
            { kind: 'para', text: '**Étape 2 — l\'expression de droite.** Avec $u = f$ et $v = g\\circ h$ : $(f\\circ(g\\circ ' +
              'h))(x) = f((g\\circ h)(x)) = f(g(h(x)))$.' },
            { kind: 'para', text: '**Étape 3 — même chaîne, même domaine.** Les deux expressions donnent la même chaîne de ' +
              'calcul : h d\'abord, puis g, puis f. Elles existent pour les mêmes x : ceux pour lesquels ' +
              '$h(x)$, puis $g(h(x))$, puis $f(g(h(x)))$ existent. Les deux fonctions sont donc égales : ' +
              '$(f\\circ g)\\circ h = f\\circ(g\\circ h)$. On dit que la composition est **associative** : ' +
              'la place des parenthèses ne change rien. On peut donc écrire $f\\circ g\\circ h$ sans ' +
              'parenthèses. C\'est exactement ce qu\'on fait en décomposant une écriture en plusieurs ' +
              'étages.' },
            { kind: 'para', text: '**Attention — associative ne veut pas dire commutative.** Commutative voudrait dire que ' +
              'l\'ordre ne compte pas. Or l\'**ordre** des fonctions compte toujours ($f\\circ g \\ne ' +
              'g\\circ f$ en général). Seule la place des parenthèses est sans importance.' },
          ],
        },
        {
          kind: 'application',
          titre: 'Enchaîner des commandes informatiques comme des fonctions composées',
          illustrations: [
            {
              kind: 'chain',
              stages: ['grep', 'wc -l'],
              highlightIndex: 1,
              outputLabel: 'nombre de lignes',
              caption:
                '« grep "erreur" fichier.txt | wc -l » : grep (la fonction $v$) reçoit le fichier (le $x$ de ' +
                'la chaîne). Il ne garde que les lignes qui contiennent « erreur ». La commande wc -l (la ' +
                'fonction $u$) compte les lignes qu\'elle reçoit. Deux étages : $h = u\\circ v$, lue de ' +
                'l\'intérieur vers l\'extérieur.',
            },
          ],
          text:
            'Sur un ordinateur, une commande Unix/Linux peut envoyer son résultat directement à la ' +
            'commande suivante. On utilise pour cela le symbole **|**, appelé « pipe » (tuyau en ' +
            'anglais). Écrire « commande1 | commande2 » revient exactement à calculer $(g\\circ f)$. La ' +
            'sortie de la première commande (f) devient l\'entrée de la seconde (g), sans étape ' +
            'intermédiaire visible. Les langages de programmation modernes reprennent cette idée. On ' +
            'parle de « function chaining » ou de « function composition ». Au lieu d\'écrire plusieurs ' +
            'lignes avec des variables temporaires, un développeur enchaîne directement les traitements. ' +
            'C\'est exactement le même principe que composer f et g par leurs formules.',
          domaines: ['Informatique', 'Programmation'],
        },
        {
          kind: 'entrainement',
          title: 'Composer des polynômes',
          generatorId: '5gen61',
          chantier: '5e-4h',
          description: [
            'On te donne deux fonctions affines, ou une affine et une du second degré (comme x² + 1 et 2x ' +
              '− 3 dans le cours). Écris f(g(x)), développe et réduis (f∘g)(x) puis (g∘f)(x). Vérifie ton ' +
              'développement pour une valeur de x, étage par étage.',
            'Pour deux affines, décide enfin si f∘g et g∘f sont égales : parfois oui, souvent non.',
          ],
          whereLabel: '5e (4h) → « 61. Composer des polynômes »',
        },
      ],
    },
    {
      id: 'decomposer-fonction',
      number: 5,
      title: 'Décomposer une fonction en étages',
      kicker: 'retrouver les fonctions simples cachées dans une écriture',
      titreCourt: 'Décomposer',
      partie: 'Composer et décomposer',
      origineBlocs: ['decomposer:11', 'decomposer:12', null, 'decomposer:13', 'decomposer:14', 'decomposer:15', 'decomposer:16', 'decomposer:17', 'decomposer:18', 'decomposer:19', null, 'decomposer:20', 'decomposer:21'],
      origineCartes: ['decomposer:1', 'decomposer:2', null],
      essentiel: [
        'Décomposer : repère la toute dernière opération effectuée (la fonction la plus extérieure), enlève-la, recommence. Recompose ta chaîne à la fin : tu dois retrouver h(x) exactement.',
        R`Pour trouver les étages, imagine le calcul de $h(a)$ à la main : chaque opération, dans l'ordre, est un étage.`,
      ],
      enTroisPhrases: [
        R`Décomposer, c'est retrouver les fonctions simples qui forment une écriture composée.`,
        R`Repère la toute dernière opération effectuée, enlève-la, puis recommence.`,
        R`Recompose ta chaîne à la fin : tu dois retrouver l'écriture de départ.`,
      ],
      cartes: [
        { question: 'Décompose $h(x) = 5 - \\sqrt[3]{|x|}$.', reponse: '$g(x) = |x|$, puis $u(t) = \\sqrt[3]{t}$, puis $f(t) = 5 - t$ : $h = f\\circ u\\circ g$.' },
        { question: 'Quelle question te poser à chaque étage d\'une décomposition ?', reponse: '« Quelle est la toute dernière opération effectuée ? » : c\'est la fonction la plus extérieure.' },
        { question: R`Décompose $h(x) = \dfrac{1}{(2x+1)^2}$.`, reponse: R`$g(x) = 2x+1$, puis $u(t) = t^2$, puis $v(t) = \dfrac{1}{t}$ : $h = v\circ u\circ g$.` },
      ],
      blocks: [
        { kind: 'subheading', text: 'Décomposer : remonter d’une écriture composée vers ses étages' },
        {
          kind: 'para',
          text:
            'Dans l’autre sens : on te donne une écriture composée $h(x)$. Tu dois retrouver les ' +
            'fonctions simples qui la reconstituent quand on les enchaîne. C\'est **décomposer** h. ' +
            'Chaque fonction de la chaîne est un **étage**. À chaque étage, pose-toi la question : **« ' +
            'quelle est la toute dernière opération effectuée ? »** C’est elle, la fonction la plus ' +
            'extérieure.',
        },
        {
          kind: 'intuition',
          label: 'Pour visualiser — une calculatrice très simple',
          text:
            R`Imagine une calculatrice sans parenthèses ni touche pour écrire $\sqrt{3x+4}$ d'un coup. Pour $x = 7$, tu fais les calculs l'un après l'autre. D'abord $3 \times 7 + 4 = 25$, puis $\sqrt{25} = 5$. La première suite de touches est une fonction simple : $g(x) = 3x + 4$. La dernière touche en est une autre : $u(t) = \sqrt{t}$. L'ordre des touches donne l'ordre des étages, de l'intérieur vers l'extérieur.`,
        },
        {
          kind: 'methode',
          label: 'Méthode — éplucher de l’extérieur vers l’intérieur',
          items: [
            'Repère la dernière opération appliquée : c’est la fonction la plus extérieure.',
            '« Enlève-la » mentalement : il reste une écriture plus simple.',
            'Recommence sur ce qui reste, jusqu’à arriver à une expression en x toute simple.',
            'Relis ensuite tes étages **de l’intérieur vers l’extérieur** : c’est l’ordre d’application.',
          ],
        },
        {
          kind: 'astuce',
          text:
            'Donne un nom à chaque étage au fur et à mesure ($u$, $v$, $w$…), au lieu de tout garder « ' +
            'dans ta tête ». Dès qu’il y a 3 ou 4 étages, c’est ce qui t’évite de perdre le fil. Et ça te ' +
            'permet de relire ta décomposition étage par étage à la fin, pour la vérifier.',
        },
        {
          kind: 'exemple',
          badge: '3 étages',
          formula: '$h(x) = 5 - \\sqrt[3]{|x|}$',
          steps: [
            { tag: 'Dernière opération : « 5 moins (...) »', text: 'étage extérieur : $f(t) = 5 - t$' },
            { tag: 'Ce qui reste à l’intérieur : une racine cubique', text: 'étage du milieu : $u(t) = \\sqrt[3]{t}$' },
            { tag: 'Ce qui reste tout au fond : une valeur absolue', text: 'étage intérieur : $g(x) = |x|$' },
          ],
          result: {
            tag: 'décomposition, de l’intérieur vers l’extérieur',
            text: '$g(x)=|x| \\to u(x)=\\sqrt[3]{x} \\to f(x)=5-x \\quad (h = f\\circ u\\circ g)$',
          },
        },
        {
          kind: 'attention',
          label: 'Attention — aucune opération ne doit disparaître',
          text:
            'Chaque opération de $h$ doit se retrouver dans un étage. Ce qu’il reste « en dessous » d’un ' +
            'étage doit être recopié **en entier**. Pas seulement le morceau qui te saute aux yeux ! Pour ' +
            'le vérifier, recompose ta chaîne à la fin : tu dois retrouver $h(x)$ exactement.',
        },
        {
          kind: 'wrongRight',
          wrongTag: '✗ décomposition incomplète',
          wrong:
            '$g(x) = |x|$ puis $u(t) = \\sqrt[3]{t}$, et c’est tout : en recomposant, on obtient ' +
            '$\\sqrt[3]{|x|}$, pas $h(x)$ — l’étage « 5 − » a été oublié',
          rightTag: '✓ décomposition correcte',
          right:
            '$g(x) = |x|$, $u(t) = \\sqrt[3]{t}$, puis $f(t) = 5 - t$ appliquée après u : on retrouve ' +
            'bien $5 - \\sqrt[3]{|x|}$, le « 5 − » est un étage à part entière',
        },
        {
          kind: 'para',
          text: 'Avec un étage de plus, la méthode ne change pas. Seul le nombre d’allers-retours augmente.',
        },
        {
          kind: 'exemple',
          badge: '4 étages',
          formula: '$h(x) = \\sqrt{|3x-5|+2}$',
          steps: [
            { tag: '1 — dernière opération : la racine carrée', text: 'étage extérieur : $u(t) = \\sqrt{t}$' },
            { tag: '2 — il reste : « ... + 2 »', text: 'étage suivant : $v(t) = t+2$' },
            { tag: '3 — il reste : une valeur absolue', text: 'étage suivant : $w(t) = |t|$' },
            { tag: '4 — il reste : une expression affine en x', text: 'étage intérieur : $g(x) = 3x-5$' },
          ],
          result: {
            tag: 'décomposition, de l’intérieur vers l’extérieur',
            text: '$g(x)=3x-5 \\to w(x)=|x| \\to v(x)=x+2 \\to u(x)=\\sqrt{x} \\quad (h = u\\circ v\\circ w\\circ g)$',
          },
          illustration: {
            kind: 'chain',
            stages: ['g', 'w', 'v', 'u'],
            highlightIndex: 3,
            outputLabel: 'h(x)',
            caption:
              'g agit en premier, puis w, puis v, enfin u (en couleur, la dernière opération effectuée) — h = u∘v∘w∘g',
          },
        },
        {
          kind: 'exemple',
          badge: 'un calcul à la main révèle les étages',
          formula: R`Décompose $h(x) = \dfrac{1}{(2x+1)^2}$ en fonctions simples. Aide-toi du calcul de $h(1{,}5)$ à la main.`,
          steps: [
            { tag: 'calcul à la main, pour x = 1,5', text: R`$2 \times 1{,}5 + 1 = 4$, puis $4^2 = 16$, puis $\dfrac{1}{16} = 0{,}0625$` },
            { tag: 'première opération : 2x + 1', text: R`étage intérieur : $g(x) = 2x + 1$` },
            { tag: 'deuxième opération : le carré', text: R`étage du milieu : $u(t) = t^2$` },
            { tag: 'dernière opération : l\'inverse', text: R`étage extérieur : $v(t) = \dfrac{1}{t}$` },
          ],
          result: {
            tag: 'décomposition, de l\'intérieur vers l\'extérieur',
            text: R`$h = v\circ u\circ g$ ; contrôle : $v(u(g(1{,}5))) = v(u(4))$, puis $v(16) = 0{,}0625$`,
          },
        },
        {
          kind: 'historique',
          titre: 'Le jour où le mot « fonction » est né',
          text:
            'Le mot **« fonction »**, que tu utilises ici sans y penser, apparaît pour la première fois ' +
            'en mathématiques en 1673. On le doit au philosophe et mathématicien allemand **Gottfried ' +
            'Wilhelm Leibniz**. Au départ, il lui donne un sens encore assez vague. Il désigne ainsi une ' +
            'grandeur géométrique qui dépend d\'une courbe. C\'est par exemple une tangente (une droite ' +
            'qui frôle la courbe) ou une longueur. Ce n\'est pas encore la relation précise que tu ' +
            'étudies ici. Le sens moderne arrive peu à peu, au fil du 18e et du 19e siècle. Une fonction ' +
            'devient une règle qui associe à chaque x une seule valeur f(x).',
          image: {
            src: '/images/historique/leibniz.jpg',
            alt: 'Portrait de Gottfried Wilhelm Leibniz',
            caption:
              'Gottfried Wilhelm Leibniz (1646–1716), portrait attribué à Bernhard Christoph ' +
              'Francke, vers 1700.',
          },
        },
        {
          kind: 'entrainement',
          title: 'Décomposer une fonction composée',
          generatorId: '5gen2',
          chantier: '5e-4h',
          description: [
            'Des fonctions du même type que dans les exemples ci-dessus sont tirées au hasard. À toi de ' +
              'retrouver, étage par étage, les fonctions intermédiaires qui les forment.',
            'Le nombre d\'étages varie d\'un exercice à l\'autre (de 2 à 4). Le champ d\'ajout de ligne ' +
              's\'adapte, sans jamais te donner le nombre exact à l\'avance.',
          ],
          whereLabel: '5e (4h) → « 2. Décomposer une fonction composée »',
        },
      ],
    },
    {
      id: 'domaine-composee',
      number: 6,
      title: 'Le domaine d\'une composée',
      kicker: 'écrire (f∘g)(x), puis en trouver le domaine',
      titreCourt: 'Domaine d\'une composée',
      partie: 'Composer et décomposer',
      anciensIds: ['composer'],
      origineBlocs: ['composer:0', 'composer:1', 'composer:2', 'composer:3', 'composer:4', 'composer:5', 'composer:6', 'composer:7', null, null, 'composer:8', 'composer:9', 'composer:10', 'composer:11', 'composer:12', 'composer:13', 'composer:14', 'composer:15', 'composer:16', 'composer:20', 'composer:22'],
      origineCartes: ['composer:0', 'composer:1', 'composer:2', null],
      essentiel: [
        'Composer, c\'est substituer : on remplace le t de f(t) par l\'expression complète de g(x).',
        '$\\operatorname{dom}(f\\circ g)$ : x doit appartenir à $\\operatorname{dom} g$, et g(x) doit ' +
          'tomber dans $\\operatorname{dom} f$. C\'est l\'intersection des deux conditions, jamais lue ' +
          'sur la formule simplifiée.',
        'Si l\'image de g ne rencontre jamais $\\operatorname{dom} f$, la composée n\'est définie nulle part : $\\operatorname{dom}(f\\circ g) = \\varnothing$ est une réponse valable.',
      ],
      enTroisPhrases: [
        'On calcule l\'expression de $f\\circ g$ à partir des formules de $f$ et de $g$.',
        'On remplace la variable de $f$ par l\'expression complète de $g(x)$.',
        'Pour le domaine, $x$ doit être dans $\\operatorname{dom} g$ et $g(x)$ dans $\\operatorname{dom} f$.',
      ],
      cartes: [
        { question: 'Quelles sont les deux conditions de $\\operatorname{dom}(f\\circ g)$ ?', reponse: '$x \\in \\operatorname{dom} g$ et $g(x) \\in \\operatorname{dom} f$.' },
        { question: '$f(t) = t^2$ et $g(x) = \\sqrt{x}$ donnent $f(g(x)) = x$ : le domaine est-il $\\mathbb{R}$ ?', reponse: 'Non : g(x) n\'existe que pour $x \\ge 0$, donc $\\operatorname{dom}(f\\circ g) = [0\\,;+\\infty[$.' },
        { question: '$f(x) = \\sqrt{x-10}$ et $g(x) = -x^2$ : que vaut $\\operatorname{dom}(f\\circ g)$ ?', reponse: '$\\varnothing$ : $\\operatorname{Im} g = \\mathopen{]}-\\infty\\,;\\,0]$ ne rencontre jamais $\\operatorname{dom} f = [10\\,;\\,+\\infty[$.' },
        { question: R`$\sqrt{x^2}$ est-il toujours égal à x ?`, reponse: R`Non : $\sqrt{x^2} = |x|$. Par exemple, $\sqrt{(-3)^2} = 3$.` },
      ],
      blocks: [
        { kind: 'video', title: 'Composer f et g à partir de leurs expressions', youtubeId: 'j4BmqIT-L3k' },
        {
          kind: 'para',
          text:
            'Quand f et g sont données par leur formule, composer revient à **substituer** (remplacer). ' +
            'On remplace le t de f(t) par l’expression complète de g(x). Dans f∘g, g est la **fonction ' +
            'intérieure** (elle agit en premier) et f la **fonction extérieure**.',
        },
        { kind: 'subheading', text: 'Le domaine d’une composée : une double condition' },
        {
          kind: 'methode',
          items: [
            'x doit d’abord appartenir à $\\operatorname{dom} g$ (sinon g(x) n’existe même pas).',
            'Il faut ensuite que la valeur $g(x)$ tombe dans $\\operatorname{dom} f$ (sinon f ne peut pas la recevoir).',
            'dom(f∘g) est l’**intersection** des deux conditions.',
          ],
        },
        {
          kind: 'exemple',
          badge: 'substituer, puis simplifier',
          formula: '$f(x) = \\dfrac{3}{x} \\qquad g(x) = \\dfrac{7}{4x+6}$ — calcule $(f\\circ g)(x)$ et son domaine.',
          steps: [
            {
              tag: '(f∘g)(x) = f(g(x)) : on remplace x par g(x) dans f',
              text: '$f(g(x)) = \\dfrac{3}{\\;\\dfrac{7}{4x+6}\\;}$',
            },
            {
              tag: 'diviser par une fraction, c’est multiplier par son inverse',
              text: '$f(g(x)) = 3\\cdot\\dfrac{4x+6}{7} = \\dfrac{12x+18}{7}$',
            },
            { tag: 'condition 1 — x ∈ dom g', text: '$4x+6 \\ne 0 \\iff x \\ne -\\dfrac{3}{2}$' },
            {
              tag: 'condition 2 — g(x) ∈ dom f, c.-à-d. g(x) ≠ 0',
              text: '$\\dfrac{7}{4x+6} \\ne 0$ pour tout $x$ : le numérateur 7 ne s’annule jamais',
            },
          ],
          result: {
            tag: 'formule simplifiée et domaine',
            text: '$(f\\circ g)(x) = \\dfrac{12x+18}{7}$ sur $\\operatorname{dom}(f\\circ g) = \\mathbb{R}\\setminus\\{-\\tfrac{3}{2}\\}$',
          },
        },
        {
          kind: 'piege',
          text:
            'La formule simplifiée $\\dfrac{12x+18}{7}$ se calcule pour **tout** réel, y compris $x = ' +
            '-\\tfrac{3}{2}$. Et pourtant, $(f\\circ g)(-\\tfrac{3}{2})$ n\'existe pas, puisque ' +
            '$g(-\\tfrac{3}{2})$ n\'existe pas. Cette exclusion vient de $\\operatorname{dom} g$. Elle ne ' +
            'se voit plus dans la formule finale. Le domaine se lit donc toujours sur les **deux ' +
            'conditions**, jamais sur la formule simplifiée.',
        },
        {
          kind: 'atelier',
          tag: 'simplification-piege-widget',
          label: 'Manipule toi-même : la simplification qui ment',
          caption:
            'La formule simplifiée (pointillés) se calcule partout. La vraie composée (trait plein) ' +
            'n\'existe que sur son domaine : morceaux manquants, points creux aux valeurs exclues. ' +
            'Déplace x pour comparer les deux : on ne lit jamais le domaine sur la formule simplifiée.',
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — pourquoi dom(f∘g) exige x ∈ dom g et g(x) ∈ dom f',
          blocks: [
            { kind: 'para', text: '**Étape 1 — ce que veut dire x ∈ dom(f∘g).** Par définition, $x \\in \\operatorname{dom}(f\\circ g)$ signifie que le nombre $(f\\circ g)(x) = f(g(x))$ existe : on peut le calculer jusqu\'au bout.' },
            { kind: 'para', text: '**Étape 2 — g d\'abord.** Pour calculer $f(g(x))$, on calcule d\'abord $g(x)$. Ce nombre n\'existe que si $x \\in \\operatorname{dom} g$ : sans lui, il n\'y a rien à donner à f. Donc, si $x \\in \\operatorname{dom}(f\\circ g)$, alors $x \\in \\operatorname{dom} g$.' },
            { kind: 'para', text: '**Étape 3 — puis f.** Le nombre $y = g(x)$ devient l\'entrée de f. Et $f(y)$ n\'existe que ' +
              'si $y \\in \\operatorname{dom} f$, autrement dit si $g(x) \\in \\operatorname{dom} f$. Donc, ' +
              'si $x \\in \\operatorname{dom}(f\\circ g)$, alors $g(x) \\in \\operatorname{dom} f$.' },
            { kind: 'para', text: '**Étape 4 — les deux conditions suffisent.** Dans l\'autre sens, suppose que $x \\in ' +
              '\\operatorname{dom} g$ et $g(x) \\in \\operatorname{dom} f$. Alors $g(x)$ existe et f peut ' +
              'le recevoir : $f(g(x))$ existe. Les deux conditions sont donc nécessaires **et** suffisantes ' +
              ': il faut les deux, et elles suffisent. Ainsi, $\\operatorname{dom}(f\\circ g) = \\{x \\in ' +
              '\\operatorname{dom} g : g(x) \\in \\operatorname{dom} f\\}$.' },
            { kind: 'para', text: '**Pourquoi la formule simplifiée ne suffit pas.** Une simplification peut effacer une ' +
              'condition. Prends $f(t) = t^2$ et $g(x) = \\sqrt{x}$. La formule simplifiée $f(g(x)) = x$ ' +
              'semble définie partout. Pourtant, $g(x)$ n\'existe que pour $x \\ge 0$ : ' +
              '$\\operatorname{dom}(f\\circ g) = [0\\,;+\\infty[$. Le domaine se lit sur les **deux** ' +
              'conditions, jamais sur la seule formule finale.' },
          ],
        },
        {
          kind: 'exemple',
          badge: 'x² et √x dans les deux ordres',
          formula: R`On donne $f(x) = x^2$ et $g(x) = \sqrt{x}$. Écris $g\circ f$ et $f\circ g$, puis donne leur domaine.`,
          steps: [
            {
              tag: 'g∘f : f d\'abord, puis g',
              text: R`$g(f(x)) = \sqrt{x^2}$. Un carré n'est jamais négatif : la racine existe pour tout réel. Et $\sqrt{x^2} = |x|$ : en $x = -3$, on trouve $\sqrt{9} = 3$.`,
            },
            {
              tag: 'f∘g : g d\'abord, puis f',
              text: R`$f(g(x)) = \left(\sqrt{x}\right)^2 = x$. Mais $\sqrt{x}$ n'existe que pour $x \ge 0$.`,
            },
          ],
          result: {
            tag: 'deux fonctions différentes',
            text: R`$(g\circ f)(x) = |x|$ sur $\mathbb{R}$, et $(f\circ g)(x) = x$ sur $[0\,;+\infty[$`,
          },
        },
        {
          kind: 'wrongRight',
          wrongTag: '✗ « la racine efface le carré »',
          wrong: R`$\sqrt{x^2} = x$ pour tout réel x. C'est faux dès que x est négatif : $\sqrt{(-3)^2} = 3$, et pas $-3$.`,
          rightTag: '✓ la valeur absolue',
          right: R`$\sqrt{x^2} = |x|$ pour tout réel x. Et $\left(\sqrt{x}\right)^2 = x$ seulement pour $x \ge 0$.`,
        },
        {
          kind: 'attention',
          label: 'Attention — le sens d’une inégalité peut se renverser',
          text:
            'Parfois, la deuxième condition t’oblige à isoler x dans une inégalité qui contient un signe ' +
            'négatif. Par exemple, tu divises les deux côtés par un nombre négatif, ou tu passes un « −x ' +
            '» de l’autre côté. Vérifie alors si le sens de l’inégalité doit **s’inverser**. C’est une ' +
            'erreur très fréquente, juste au moment où on croit avoir fini.',
        },
        {
          kind: 'exemple',
          badge: 'domaine non vide',
          formula: '$f(x) = \\sqrt{-3x+6} \\qquad g(x) = \\sqrt{-2x+4}$',
          steps: [
            {
              tag: '(g∘f)(x) = g(f(x)), par substitution',
              text: '$g(f(x)) = \\sqrt{-2\\cdot\\sqrt{-3x+6}+4}$',
            },
            { tag: 'condition 1 — x doit appartenir à dom f', text: '$-3x+6 \\ge 0 \\iff x \\le 2$' },
            {
              tag: 'condition 2 — f(x) doit appartenir à dom g, c.-à-d. être ≤ 2',
              text: '$\\sqrt{-3x+6} \\le 2 \\iff -3x+6 \\le 4 \\iff x \\ge \\tfrac{2}{3}$',
            },
          ],
          result: {
            tag: 'dom(g∘f) — intersection des deux conditions',
            text: '$\\operatorname{dom}(g\\circ f) = \\left[\\tfrac{2}{3}\\,;\\,2\\right]$',
          },
        },
        {
          kind: 'astuce',
          label: 'Astuce — se relire en 30 secondes',
          text:
            'Choisis une valeur de x **dans** le domaine trouvé (ici, x = 1 convient). Calcule $g(f(1))$ ' +
            'à la main, étage par étage. Puis compare avec ta formule composée simplifiée, évaluée pour ' +
            'le même x. Si les deux nombres ne sont pas d’accord, il y a une erreur quelque part dans la ' +
            'substitution. C’est bien plus rapide que de tout relire.',
        },
        { kind: 'subheading', text: 'Cas particulier : quand les deux conditions ne se rencontrent jamais' },
        {
          kind: 'para',
          text:
            'Rien n’oblige les deux conditions à avoir des valeurs en commun. Parfois, ' +
            '$\\operatorname{dom} g$ et l’ensemble des x qui envoient g(x) dans $\\operatorname{dom} f$ ' +
            'ne se recoupent jamais. La composée n’est alors définie **nulle part** : son domaine est ' +
            'l’**ensemble vide**, noté ∅.',
        },
        {
          kind: 'exemple',
          badge: 'domaine vide',
          formula: '$f(x) = \\sqrt{x-10} \\qquad g(x) = -x^2$',
          steps: [
            { tag: '(f∘g)(x) = f(g(x)), par substitution', text: '$f(g(x)) = \\sqrt{-x^2-10}$' },
            { tag: 'condition 1 — x ∈ dom g', text: '$g(x) = -x^2$ existe pour tout réel : $\\operatorname{dom} g = \\mathbb{R}$' },
            {
              tag: 'l’image de g',
              text: '$-x^2 \\le 0$ pour tout $x$, donc $\\operatorname{Im} g = \\mathopen{]}-\\infty\\,;\\,0]$',
            },
            {
              tag: 'condition 2 — g(x) ∈ dom f = [10 ; +∞[',
              text: '$-x^2 \\ge 10 \\iff x^2 \\le -10$ : impossible, un carré n’est jamais négatif',
            },
          ],
          result: {
            tag: 'Im g et dom f ne se rencontrent jamais',
            text: '$\\operatorname{dom}(f\\circ g) = \\varnothing$',
            isEmpty: true,
          },
          illustration: {
            kind: 'curvePlot',
            curves: [{ fn: (x: number) => -x * x, tone: 'bad' }],
            xMin: -4,
            xMax: 4,
            xTicks: [-4, -2, 0, 2, 4],
            yTicks: [-10, 0, 10],
            fixedYRange: { min: -14, max: 14 },
            shadedRegions: [
              { from: -0.1, to: 0.1, upper: () => 0, lower: () => -14, tone: 'bad' },
              { from: -0.1, to: 0.1, upper: () => 14, lower: () => 10, tone: 'good' },
            ],
            textLabels: [
              { x: -0.35, y: 11.5, text: 'dom f', tone: 'good', anchor: 'end' },
              { x: -0.35, y: -7, text: 'Im g', tone: 'bad', anchor: 'end' },
            ],
            xAxisLabel: 'x',
            yAxisLabel: 'g(x)',
            caption:
              'Sur l\'axe des y : $\\operatorname{Im} g = \\mathopen{]}-\\infty\\,;\\,0]$ (bande rouge) ne ' +
              'rencontre jamais $\\operatorname{dom} f = [10\\,;\\,+\\infty[$ (bande verte). Aucune valeur ' +
              '$g(x)$ ne peut entrer dans f.',
          },
        },
        {
          kind: 'para',
          text:
            'Ce n’est pas une erreur de calcul. L’**image** de g ne contient que des valeurs négatives ou ' +
            'nulles. Or $\\operatorname{dom} f$ exige une valeur d’au moins 10 : les deux ensembles ne se ' +
            'touchent jamais. Retiens le réflexe : la deuxième condition revient à chercher où l’image de ' +
            'g rencontre $\\operatorname{dom} f$. Une réponse « dom = ∅ » est une réponse tout à fait ' +
            'valable.',
        },
        {
          kind: 'atelier',
          tag: 'domaine-composee-widget',
          label: 'Manipule toi-même — la double condition, visualisée',
          caption:
            'Fais glisser x : le marqueur passe au vert sur chaque droite dont la condition ' +
            'est vérifiée. La dernière droite est celle des valeurs : l\'image de la ' +
            'fonction intérieure en orange, le domaine de l\'extérieure en vert. La 2e ' +
            'condition demande que la valeur tombe dans leur zone commune. Le préréglage « ' +
            'simplification piège » montre pourquoi on ne lit jamais un domaine sur la ' +
            'formule simplifiée.',
        },
        {
          kind: 'atelier',
          tag: 'image-inter-domaine-widget',
          label: 'Manipule toi-même — image ∩ domaine',
          caption:
            'Choisis la fonction intérieure g et la fonction extérieure f. La règle des valeurs compare ' +
            'Im g et dom f. La règle des x en déduit dom(f∘g). Essaie g(x) = −x² avec f(x) = √(x − 1) ' +
            '(domaine vide), puis avec f(x) = √x (un seul point).',
        },
        {
          kind: 'entrainement',
          title: 'Composer f et g',
          generatorId: '5gen3',
          chantier: '5e-4h',
          description: [
            'Deux fonctions f et g sont données. Écris l’expression de f∘g et/ou de g∘f, selon ce qui est ' +
              'demandé. Puis détermine le domaine de la composée obtenue.',
            'Les paires de fonctions varient (affines, quadratiques, racines, fractions...). La méthode ' +
              'de la double condition reste toujours la même. Le domaine trouvé n’est pas forcément borné ' +
              'ou non vide comme dans les exemples ci-dessus.',
          ],
          whereLabel: '5e (4h) → « 3. Composer f et g — expressions et domaines »',
        },
        {
          kind: 'entrainement',
          title: 'Domaine d’une composée par l’image',
          generatorId: '5gen62',
          chantier: '5e-4h',
          description: [
            'Fonctions simples : racine, inverse, carré, opposé du carré, valeur absolue, affine. ' +
              'Détermine l’image de la fonction intérieure, le domaine de l’extérieure et les valeurs que f ' +
              'peut recevoir. Puis donne le domaine de la composée.',
            'Il arrive que l’image de g ne rencontre jamais le domaine de f : la composée n’est alors définie nulle part.',
          ],
          whereLabel: '5e (4h) → « 62. Domaine d’une composée par l’image »',
        },
      ],
    },
    {
      id: 'graphique',
      number: 7,
      title: 'Lire une composée sur un graphique',
      kicker: '(g∘f)(a) sans aucune formule',
      titreCourt: 'Lecture graphique',
      partie: 'Sur un graphique, en contexte',
      essentiel: [
        'Pour $(g\\circ f)(a)$ : lis f(a) sur $C_f$, reporte cette valeur comme nouvelle entrée sur $C_g$, puis lis g(f(a)). On lit **f d\'abord**.',
        'Dans un même repère, la droite $y = x$ fait le report : une horizontale jusqu\'à $y = x$, puis une verticale jusqu\'à $C_g$.',
        'Valeur reportée hors du domaine de g : g(f(a)) n\'existe pas. Seulement hors de la portion tracée : elle existe mais n\'est pas lisible. Jamais de valeur devinée.',
      ],
      enTroisPhrases: [
        'On lit la valeur d\'une composée sur les courbes des deux fonctions.',
        'Pour $(g\\circ f)(a)$, lis d\'abord $f(a)$ sur $C_f$, puis son image sur $C_g$.',
        'Si la valeur reportée sort du domaine de $g$, $g(f(a))$ n\'existe pas : ne devine jamais.',
      ],
      cartes: [{ question: 'On lit f(2) = 4 sur $C_f$ et g(4) = 1 sur $C_g$ : que vaut $(g\\circ f)(2)$ ?', reponse: '$g(f(2)) = g(4) = 1$.' },
        { question: 'Pour $(g\\circ f)(a)$, quel graphe lis-tu en premier ?', reponse: 'Celui de f : le rond se lit de droite à gauche.' },
        { question: 'f(a) tombe hors de la portion tracée de $C_g$, mais g y est définie : que conclure ?', reponse: 'g(f(a)) existe, mais n\'est pas lisible sur ce graphique.' }],
      blocks: [
        { kind: 'video', title: 'Lire une composée sur un graphique', youtubeId: 'OyXADsT7-Oc' },
        {
          kind: 'para',
          text:
            'Parfois, on ne connaît f et g que par leurs graphes $C_f$ et $C_g$. On peut quand même ' +
            'calculer $(g\\circ f)(a)$, en deux lectures l\'une après l\'autre : une par graphe.',
        },
        {
          kind: 'methode',
          label: 'Méthode — deux lectures, un report',
          items: [
            'Sur le graphe de **f**, place x = a et lis l’ordonnée du point (sa hauteur) : c’est f(a).',
            'Reporte cette valeur f(a) comme nouvelle entrée, cette fois sur le graphe de **g** : ' +
              'place-la sur son axe des x.',
            'Sur le graphe de g, lis l’ordonnée en x = f(a) : c’est g(f(a)), la valeur cherchée.',
          ],
        },
        {
          kind: 'astuce',
          label: 'Astuce — le réflexe « rebond »',
          text:
            'Trace dans ta tête (ou au crayon) une ligne **verticale** depuis x = a jusqu’à la courbe de ' +
            'f. Puis trace une ligne **horizontale** jusqu’à l’axe des y pour lire f(a). Repars ensuite ' +
            'de cette valeur comme d\'un nouveau x, sur l’axe des x du second graphe. Fais une verticale, ' +
            'puis une horizontale, comme un ballon qui rebondit deux fois.',
        },
        {
          kind: 'astuce',
          label: 'Astuce — le report par la droite y = x',
          text:
            'Quand $C_f$ et $C_g$ sont tracées **dans le même repère**, trace aussi la droite $y = x$. ' +
            'Pars du point $(a\\,;\\,f(a))$ de $C_f$. Une **horizontale** jusqu’à la droite $y = x$ ' +
            't’amène au point $(f(a)\\,;\\,f(a))$, donc pile à l’abscisse $f(a)$ (sur l\'axe des x). Une ' +
            '**verticale** jusqu’à $C_g$ donne alors $g(f(a))$. La diagonale fait le report à ta place.',
        },
        {
          kind: 'atelier',
          tag: 'composition-graphique-widget',
          label: 'Manipule toi-même : lire une composée en rebondissant sur y = x',
          caption:
            'Les deux courbes sont dans le même repère. Pour (f∘g)(a), monte de a jusqu\'à la courbe de ' +
            'g. Va à l\'horizontale jusqu\'à la droite y = x : la valeur g(a) devient une abscisse. Puis ' +
            'monte ou descends jusqu\'à la courbe de f, et lis l\'ordonnée. Compare « hors domaine » ' +
            '(n\'existe pas) et « hors portion tracée » (pas lisible sur ce graphique).',
        },
        { kind: 'illustration', illustration: { kind: 'compositionSchematic' } },
        {
          kind: 'exemple',
          badge: 'lecture pas à pas',
          formula: 'Calcul de $(g\\circ f)(2)$ à partir des deux graphes ci-dessous, sans aucune formule.',
          steps: [
            { tag: '① sur la courbe de f, en x = 2', text: 'on lit l’ordonnée du point : f(2) = 4' },
            { tag: '② report', text: '4 devient la nouvelle entrée, sur l’axe des x de $C_g$ cette fois' },
            { tag: '③ sur la courbe de g, en x = 4', text: 'on lit l’ordonnée du point : g(4) = 1' },
          ],
          result: {
            tag: 'résultat',
            text: '$(g\\circ f)(2) = g(f(2)) = g(4) = 1$',
          },
          illustration: {
            kind: 'compositionNumeric',
            fLabel: 'f',
            gLabel: 'g',
            a: 2,
            fa: 4,
            gfa: 1,
            xMax: 6,
            topYMax: 4,
            bottomYMax: 2,
            caption: 'graphes gradués — la même valeur (4) sert de sortie sur $C_f$ et d’entrée sur $C_g$',
          },
        },
        {
          kind: 'piege',
          text:
            'Pour $(g\\circ f)(a)$, on lit **f d’abord**, jamais g en premier. Pourtant, il est tentant ' +
            'de lire les deux graphes « dans l’ordre où ils sont dessinés ». L’ordre de lecture suit ' +
            'l’ordre d’écriture : le rond se lit de droite à gauche.',
        },
        {
          kind: 'attention',
          label: 'Attention — hors du domaine ou hors du dessin, ce n’est pas pareil',
          text:
            'Parfois, la valeur reportée $f(a)$ est **hors du domaine** de g. L’énoncé dit que g n’existe ' +
            'pas en cette valeur, ou son graphe complet s’arrête avant. Alors $g(f(a))$ **n’existe pas**. ' +
            'Parfois, elle tombe seulement **hors de la portion tracée** (la partie dessinée de la ' +
            'courbe). Pourtant, g y est définie. Alors $g(f(a))$ existe bien, mais **n’est pas lisible ' +
            'sur ce graphique**. Dans les deux cas, ne devine jamais une valeur en prolongeant la courbe ' +
            'à l’œil.',
        },
        {
          kind: 'entrainement',
          title: 'Composée de fonctions — lecture graphique',
          generatorId: '5gen4',
          chantier: '5e-4h',
          description: [
            'Deux graphes sont donnés, celui de f et celui de g. À partir d’une valeur de départ, calcule ' +
              'la composée demandée en deux lectures, sans aucune formule.',
            'L’exercice demande aussi si l’image existe vraiment. C\'est le piège vu ci-dessus : la ' +
              'valeur intermédiaire sort du domaine de la seconde fonction (son graphe complet s’arrête ' +
              'avant).',
          ],
          whereLabel: '5e (4h) → « 4. Composée de fonctions — lecture graphique »',
        },
        {
          kind: 'entrainement',
          title: 'Composée sur un seul repère (droite y = x)',
          generatorId: '5gen63',
          chantier: '5e-4h',
          description: [
            'Les courbes de f et de g sont tracées dans le même repère, avec la droite y = x. Lis la ' +
              'première image, puis reporte-la sur l’axe horizontal en passant par la diagonale. Décide si ' +
              'la composée existe, puis lis sa valeur.',
          ],
          whereLabel: '5e (4h) → « 63. Composée sur un seul repère (droite y = x) »',
        },
        {
          kind: 'entrainement',
          title: 'Détective d’erreurs : fonctions et composées',
          generatorId: '5gen58',
          chantier: '5e-4h',
          description: [
            'Un élève a résolu un exercice du chapitre (domaine, composée, lecture d’une composée). Une ' +
              'seule de ses lignes est fausse : trouve-la et nomme l’erreur. Ce peut être le sens de ' +
              'l’inégalité, « ≥ » au lieu de « > », ou une réunion au lieu d’une intersection. Ce peut être ' +
              'aussi une condition oubliée, l’ordre de la composée ou « hors de la portion tracée ». Puis ' +
              'corrige le résultat.',
          ],
          whereLabel: '5e (4h) → « 58. Détective d’erreurs : fonctions et composées »',
        },
        {
          kind: 'attention',
          label: 'Attention — la première lecture peut déjà échouer',
          text:
            R`Pour $(g\circ f)(a)$, vérifie d'abord que a est dans le domaine de f. Si la courbe de f n'a aucun point d'abscisse a, alors $f(a)$ n'existe pas. Il n'y a rien à reporter : $(g\circ f)(a)$ n'existe pas non plus. Par exemple, si g n'est pas définie en 0, $(f\circ g)(0)$ n'existe pas.`,
        },
      ],
    },
    {
      id: 'isoler-reinjecter',
      number: 8,
      title: 'Fonctions en contexte : isoler, puis réinjecter',
      kicker: 'une grandeur physique devient une fonction d’une autre',
      titreCourt: 'Fonctions en contexte',
      partie: 'Sur un graphique, en contexte',
      anciensIds: ['contexte'],
      origineBlocs: ['contexte:0', 'contexte:1', 'contexte:2', 'contexte:3', 'contexte:4', 'contexte:5', 'contexte:6', null, 'contexte:8'],
      origineCartes: ['contexte:0', null],
      essentiel: [
        'Écris d\'abord la relation de l\'énoncé. Isole ensuite la grandeur demandée, puis ' +
          'réinjecte-la : avec $V = \\pi r^2 h$, on obtient $h(r) = \\dfrac{V}{\\pi r^2}$.',
        'Le domaine du modèle est souvent plus petit que le domaine mathématique : un rayon vérifie ' +
          '$r > 0$.',
      ],
      enTroisPhrases: [
        'On écrit une fonction qui décrit une situation réelle.',
        'Écris la relation de l\'énoncé, isole la grandeur demandée, puis remplace-la dans la formule.',
        'Le domaine du modèle est souvent plus petit : un rayon vérifie $r > 0$.',
      ],
      cartes: [
        { question: 'Bidon cylindrique de 1 000 cm³ : exprime h en fonction de r.', reponse: '$h(r) = \\dfrac{1\\,000}{\\pi r^2}$, pour $r > 0$.' },
        { question: R`Pourquoi le modèle $h(r) = \dfrac{1\,000}{\pi r^2}$ demande-t-il $r > 0$, et pas seulement $r \ne 0$ ?`, reponse: R`Un rayon est une longueur : il ne peut être ni nul ni négatif.` },
      ],
      blocks: [
        { kind: 'video', title: 'Fonctions en contexte : bidon cylindrique, coût unitaire', youtubeId: 'makuh8EtGt0' },
        {
          kind: 'para',
          text:
            'Dans une situation concrète, une grandeur dépend souvent d’une autre. Il faut d’abord ' +
            'l’écrire en fonction de l’autre : on l’**isole**. Ensuite, on peut parfois la réinjecter (la ' +
            'remplacer) dans une seconde formule. C’est de la composition, sans le dire.',
        },
        {
          kind: 'astuce',
          text:
            'Écris **d’abord** la relation telle qu’elle est donnée dans l’énoncé (ici, $V = \\pi r^2 ' +
            'h$). Isole **seulement ensuite** la lettre demandée. Ne cherche pas à deviner directement la ' +
            'formule finale, sans passer par la relation de départ. C’est la façon la plus rapide de te ' +
            'tromper de lettre à isoler.',
        },
        {
          kind: 'exemple',
          badge: 'un bidon cylindrique',
          formula:
            'Un bidon cylindrique de rayon $r$ et de hauteur $h$ a une contenance fixée à $V = 1\\,000$ cm³, avec $V = \\pi r^2 h$.',
          steps: [
            {
              tag: 'isoler h : la hauteur devient une fonction de r',
              text: '$h(r) = \\dfrac{V}{\\pi r^2} = \\dfrac{1\\,000}{\\pi r^2}$',
            },
            { tag: 'pour r = 3 cm', text: '$h(3) = \\dfrac{1\\,000}{9\\pi} \\approx 35{,}4$ cm' },
            {
              tag: 'l’aire latérale, elle, dépend de r et de h(r) : une composition',
              text: '$A_{lat}(r) = 2\\pi r \\cdot h(r) = 2\\pi r \\cdot \\dfrac{1\\,000}{\\pi r^2} = \\dfrac{2\\,000}{r}$',
            },
          ],
          result: {
            tag: 'pour r = 3 cm',
            text: '$A_{lat}(3) = \\dfrac{2\\,000}{3} \\approx 666{,}7$ cm²',
          },
          illustration: {
            kind: 'functionGraph',
            fn: (r: number) => 1000 / (Math.PI * r * r),
            xMin: 2,
            xMax: 11,
            xTicks: [2, 4, 6, 8, 10],
            markX: 3,
            markLabel: 'h≈35,4',
            xAxisLabel: 'r (cm)',
            yAxisLabel: 'h (cm)',
            caption: '$h(r) = \\dfrac{1\\,000}{\\pi r^2}$ : plus le bidon est large, plus il doit être bas pour garder le même volume',
          },
        },
        {
          kind: 'atelier',
          tag: 'bidon-optimal-widget',
          label: 'Manipule toi-même : le bidon optimal',
          caption:
            'Choisis la contenance, puis fais varier le rayon r. Le bidon s\'élargit et s\'aplatit, et sa ' +
            'hauteur $h(r) = \\dfrac{V}{\\pi r^2}$ s\'adapte. Le point suit l\'aire totale $A(r) = 2\\pi ' +
            'r^2 + \\dfrac{2V}{r}$. Le minimum est atteint en $r = \\sqrt[3]{\\dfrac{V}{2\\pi}}$ : la ' +
            'hauteur y égale le diamètre.',
        },
        {
          kind: 'para',
          text:
            'L’aire latérale, c’est l’aire du tour du bidon, sans le fond ni le couvercle. Regarde comme ' +
            'sa formule se **simplifie** une fois qu’on y met h(r). C’est exactement le mécanisme de la ' +
            'composition. L’aire dépend de r et de h. On y substitue h, une fonction qui ne dépend que de ' +
            'r.',
        },
        {
          kind: 'attention',
          label: 'Attention — le domaine « physique » est presque toujours plus restrictif',
          text:
            'Avec l’algèbre seule, $h(r) = \\dfrac{1\\,000}{\\pi r^2}$ n’exclut que r = 0 (le ' +
            'dénominateur). Mais dans la réalité, un **rayon** ne peut être ni nul ni négatif. Le vrai ' +
            'domaine du modèle (la formule qui décrit la situation) est donc $r > 0$. C’est une ' +
            'restriction plus forte que la simple condition « ≠ 0 ». Relis toujours l’énoncé : il peut ' +
            'donner d’autres bornes (hauteur maximale du bidon, quantité de matière disponible, etc.). Le ' +
            'domaine mathématique n’est qu’un point de départ.',
        },
        {
          kind: 'exemple',
          badge: 'un prix de vente qui dépend d\'un prix d\'achat',
          formula: R`Une céramiste vend ses vases à un magasin. Pour un vase qui lui demande x heures de travail, le magasin l'achète $C(x) = 15x + 40$ euros. Le magasin le revend $P(c) = 1{,}8c$ euros, si c est son prix d'achat. Exprime le prix de vente en fonction de x.`,
          steps: [
            { tag: 'deux machines en chaîne', text: R`x heures $\to$ prix d'achat $C(x)$ $\to$ prix de vente $P(C(x))$` },
            { tag: 'on réinjecte C(x) dans P', text: R`$(P\circ C)(x) = 1{,}8\,(15x + 40) = 27x + 72$` },
            { tag: 'contrôle pour un vase de 6 heures', text: R`$C(6) = 90 + 40 = 130$, puis $P(130) = 234$ ; et $27 \cdot 6 + 72 = 234$ ✓` },
          ],
          result: {
            tag: 'le prix en magasin, en fonction des heures',
            text: R`$(P\circ C)(x) = 27x + 72$ euros, pour $x > 0$`,
          },
        },
        {
          kind: 'application',
          titre: 'Une chaîne de montage, où chaque poste reçoit le travail du précédent',
          image: {
            src: '/images/application/assembly-line.jpg',
            alt: 'Chaîne de montage automobile',
            caption: 'Chaîne de montage Volkswagen à Wolfsbourg, 1960. Photo : Roger Wollstadt, CC BY-SA 2.0, via Wikimedia Commons.',
          },
          illustrations: [
            {
              kind: 'chain',
              stages: ['châssis', 'peinture', 'moteur'],
              highlightIndex: 2,
              outputLabel: 'voiture assemblée',
              caption:
                'Chaque poste transforme ce que le précédent lui a transmis. Inverser « peinture » et « ' +
                'moteur » casserait la chaîne : on ne peint pas un moteur déjà monté. C\'est exactement comme ' +
                '$f\\circ g \\ne g\\circ f$ en général.',
            },
          ],
          text:
            'Sur une chaîne de montage industrielle (automobile, électronique...), chaque poste de ' +
            'travail reçoit la pièce transformée par le poste précédent. Il y ajoute sa propre opération, ' +
            'puis la transmet au poste suivant. C\'est exactement le principe de la composition de ' +
            'fonctions, appliqué à un objet plutôt qu\'à un nombre. Les ingénieurs qui conçoivent une ' +
            'chaîne de production raisonnent justement ainsi. La **forme** finale de la pièce dépend de ' +
            'l\'**ordre** dans lequel les opérations sont faites. Changer cet ordre peut rendre une ' +
            'opération suivante impossible, exactement comme $f\\circ g \\ne g\\circ f$ en général.',
          domaines: ['Industrie', 'Production'],
        },
      ],
    },
    {
      id: 'operations-fonctions',
      number: 9,
      title: 'Somme, produit et quotient de deux fonctions',
      kicker: '(f + g)(x) = f(x) + g(x), image par image',
      titreCourt: 'Somme, produit, quotient',
      partie: 'Sur un graphique, en contexte',
      origineBlocs: [null, null, null, null, null, null, null, null, null, 'contexte:7', null, null],
      origineCartes: [null, null, null],
      essentiel: [
        R`$(f+g)(x) = f(x) + g(x)$, $(f\cdot g)(x) = f(x)\cdot g(x)$ et $\left(\dfrac{f}{g}\right)(x) = \dfrac{f(x)}{g(x)}$.`,
        R`$f + g$ et $f\cdot g$ existent là où f et g existent toutes les deux : l'**intersection** des domaines. Pour $\dfrac{f}{g}$, il faut en plus $g(x) \ne 0$.`,
        R`La courbe de $f + g$ s'obtient en additionnant les ordonnées des points de même abscisse.`,
      ],
      enTroisPhrases: [
        R`On peut additionner, multiplier ou diviser deux fonctions, image par image.`,
        R`Le domaine d'une somme ou d'un produit est l'intersection des deux domaines.`,
        R`Pour un quotient, on retire en plus les zéros du dénominateur.`,
      ],
      cartes: [
        { question: R`Le domaine de $f + g$ est-il la réunion ou l'intersection des deux domaines ?`, reponse: R`L'intersection : $f(x) + g(x)$ n'existe que si $f(x)$ et $g(x)$ existent toutes les deux.` },
        { question: R`$f(x) = \sqrt{x+1}$ et $g(x) = x - 2$ : quel est le domaine de $\dfrac{f}{g}$ ?`, reponse: R`$[-1\,;\,2\mathclose{[}\ \cup\ \mathopen{]}2\,;+\infty[$ : on retire le zéro de g.` },
        { question: R`Comment tracer la courbe de $f + g$ à partir de celles de f et de g ?`, reponse: R`Pour chaque x, on additionne les ordonnées des deux points de même abscisse.` },
      ],
      blocks: [
        {
          kind: 'para',
          text:
            R`On sait enchaîner deux fonctions. On peut aussi les additionner, les multiplier ou les diviser. Ces opérations se font **image par image** : pour chaque x, on calcule $f(x)$ et $g(x)$. Puis on fait l'opération sur ces deux nombres.`,
        },
        {
          kind: 'definition',
          label: 'Somme, produit, quotient',
          items: [
            R`La **somme** de f et g est la fonction $f + g$ définie par $(f+g)(x) = f(x) + g(x)$.`,
            R`Le **produit** de f et g est la fonction $f\cdot g$ définie par $(f\cdot g)(x) = f(x)\cdot g(x)$.`,
            R`Le **quotient** de f par g est la fonction $\dfrac{f}{g}$ définie par $\left(\dfrac{f}{g}\right)(x) = \dfrac{f(x)}{g(x)}$.`,
            R`$f + g$ et $f\cdot g$ sont définies là où f et g sont **toutes les deux** définies. Pour $\dfrac{f}{g}$, c'est pareil, et il faut en plus $g(x) \ne 0$.`,
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'curvePlot',
            curves: [
              { fn: (x: number) => Math.sqrt(Math.max(0, x + 1)), tone: 'good', xMin: -1, xMax: 6 },
              { fn: (x: number) => x - 2, tone: 'bad', xMin: -2, xMax: 6 },
              { fn: (x: number) => Math.sqrt(Math.max(0, x + 1)) + x - 2, tone: 'accent', xMin: -1, xMax: 6 },
              // Empilement en x = 3 : f(3) = 2 (de 0 à 2), puis g(3) = 1 (de 2 à 3).
              { fn: (x: number) => 2000 * (x - 2.999), tone: 'good', xMin: 2.999, xMax: 3 },
              { fn: (x: number) => 2 + 1000 * (x - 3.119), tone: 'bad', xMin: 3.119, xMax: 3.12 },
            ],
            xMin: -2,
            xMax: 6,
            xTicks: [-2, -1, 0, 1, 2, 3, 4, 5, 6],
            yTicks: [-3, 2, 3, 5],
            fixedYRange: { min: -4.5, max: 7 },
            points: [
              { x: 3, y: 2, label: '', tone: 'good' },
              { x: 3, y: 3, label: '', tone: 'accent' },
              { x: -1, y: -3, label: '', tone: 'accent' },
            ],
            textLabels: [
              { x: 5.9, y: 2.0, text: 'f', tone: 'good', anchor: 'end' },
              { x: 5.9, y: 4.4, text: 'g', tone: 'bad', anchor: 'end' },
              { x: 5.6, y: 6.6, text: 'f + g', tone: 'accent', anchor: 'end' },
              { x: 3.3, y: 2.5, text: '+ 1', tone: 'bad', anchor: 'start' },
              { x: 2.8, y: 1.0, text: '2', tone: 'good', anchor: 'end' },
            ],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption:
              R`$f(x) = \sqrt{x+1}$ (en vert), $g(x) = x - 2$ (en rouge) et leur somme (en orange). En $x = 3$, on empile les hauteurs : $2 + 1 = 3$. La somme commence en $x = -1$, comme f : avant, $f(x)$ n'existe pas.`,
          },
        },
        {
          kind: 'exemple',
          badge: 'les domaines d\'une somme, d\'un produit et d\'un quotient',
          formula: R`On donne $f(x) = \sqrt{x+1}$ et $g(x) = x - 2$. Donne le domaine de $f + g$, de $f\cdot g$, de $\dfrac{f}{g}$ et de $\dfrac{g}{f}$.`,
          steps: [
            { tag: 'les deux domaines', text: R`$\operatorname{dom} f = [-1\,;+\infty[$ (radicande $\ge 0$) et $\operatorname{dom} g = \mathbb{R}$` },
            { tag: 'somme et produit : l\'intersection', text: R`$\operatorname{dom}(f+g) = [-1\,;+\infty[$ et $\operatorname{dom}(f\cdot g) = [-1\,;+\infty[$` },
            {
              tag: 'f/g : on retire en plus les zéros de g',
              text: R`$g(x) = 0 \iff x = 2$, donc $\operatorname{dom}\dfrac{f}{g} = [-1\,;\,2\mathclose{[}\ \cup\ \mathopen{]}2\,;+\infty[$`,
            },
            {
              tag: 'g/f : on retire en plus les zéros de f',
              text: R`$f(x) = 0 \iff x = -1$, donc $\operatorname{dom}\dfrac{g}{f} = \mathopen{]}-1\,;+\infty[$`,
            },
          ],
          result: {
            tag: 'contrôle en x = 8 : f(8) = 3 et g(8) = 6',
            text: R`$(f+g)(8) = 9$, $(f\cdot g)(8) = 18$ et $\left(\dfrac{f}{g}\right)(8) = \dfrac{3}{6} = 0{,}5$`,
          },
        },
        {
          kind: 'attention',
          label: 'Attention — l\'intersection, jamais la réunion',
          text:
            R`Une somme $f(x) + g(x)$ n'existe que si ses **deux** termes existent. Le domaine de $f + g$ est donc l'intersection des domaines, jamais leur réunion. Ici, $-5$ est dans $\operatorname{dom} g$, mais pas dans $\operatorname{dom} f$ : $(f+g)(-5)$ n'existe pas.`,
        },
        { kind: 'subheading', text: 'Une somme dans un problème : l\'aire d\'un bidon' },
        {
          kind: 'para',
          text:
            R`Reprends le bidon fermé de $1\,000\text{ cm}^3$ (point [[#isoler-reinjecter]]). Son aire totale est une somme de deux fonctions du rayon r. L'aire des deux disques vaut $B(r) = 2\pi r^2$. L'aire latérale vaut $L(r) = \dfrac{2\,000}{r}$. L'aire totale est donc $A = B + L$.`,
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'curvePlot',
            curves: [
              { fn: (r: number) => 2 * Math.PI * r * r, tone: 'good', xMin: 0, xMax: 12 },
              { fn: (r: number) => 2000 / r, tone: 'bad', xMin: 2.2, xMax: 12 },
              { fn: (r: number) => 2 * Math.PI * r * r + 2000 / r, tone: 'accent', xMin: 2.25, xMax: 11.2 },
            ],
            xMin: 0,
            xMax: 12,
            xTicks: [0, 2, 4, 6, 8, 10, 12],
            yTicks: [200, 400, 600, 800, 1000],
            fixedYRange: { min: 0, max: 1200 },
            points: [
              { x: 5.419, y: 553.6, label: '', tone: 'accent' },
              { x: 6.828, y: 292.9, label: '', tone: 'bad' },
            ],
            textLabels: [
              { x: 5.42, y: 680, text: 'minimum de A', tone: 'accent', anchor: 'middle' },
              { x: 7.0, y: 150, text: 'B = L', tone: 'bad', anchor: 'start' },
              { x: 11.9, y: 1000, text: 'B', tone: 'good', anchor: 'end' },
              { x: 11.9, y: 230, text: 'L', tone: 'bad', anchor: 'end' },
              { x: 10.6, y: 1130, text: 'A = B + L', tone: 'accent', anchor: 'end' },
            ],
            xAxisLabel: 'r (cm)',
            yAxisLabel: 'aire (cm²)',
            caption:
              R`L'aire des disques B (en vert) augmente avec r, l'aire latérale L (en rouge) diminue. Leur somme A (en orange) est la plus petite vers $r \approx 5{,}4\text{ cm}$. Les deux courbes B et L, elles, se croisent plus loin, vers $r \approx 6{,}8\text{ cm}$.`,
          },
        },
        {
          kind: 'piege',
          text:
            R`Le minimum d'une somme n'est pas forcément là où les deux courbes se croisent. Au croisement, $r \approx 6{,}83\text{ cm}$ et $B = L \approx 293\text{ cm}^2$ : l'aire totale vaut environ $586\text{ cm}^2$. Or en $r \approx 5{,}42\text{ cm}$, elle ne vaut qu'environ $554\text{ cm}^2$. Pour trouver le minimum, regarde la courbe de la somme elle-même.`,
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — le bidon le moins coûteux en métal a une hauteur égale à son diamètre',
          blocks: [
            { kind: 'para', text: '**La situation.** On fabrique un bidon cylindrique **fermé** (un fond et un couvercle) de ' +
              'volume fixé $V$. Plus son aire totale est grande, plus il faut de métal. On cherche le rayon ' +
              '$r > 0$ qui rend cette aire **minimale**.' },
            { kind: 'para', text: "**Étape 1 — l'aire en fonction de r seul : une composition.** Deux disques et la surface latérale : $A = 2\\pi r^2 + 2\\pi r h$. On réinjecte $h(r) = \\dfrac{V}{\\pi r^2}$ : $A(r) = 2\\pi r^2 + 2\\pi r\\cdot\\dfrac{V}{\\pi r^2} = 2\\pi r^2 + \\dfrac{2V}{r}$." },
            { kind: 'para', text: '**Étape 2 — le candidat.** Appelons $r_0$ le rayon tel que $V = 2\\pi r_0^3$, autrement dit ' +
              '$r_0 = \\sqrt[3]{\\dfrac{V}{2\\pi}}$. On va montrer que $A(r) \\ge A(r_0)$ pour tout $r > ' +
              '0$, sans dérivée. (La méthode par la dérivée est dans ' +
              '[[5e-4h/derivees-applications#optimisation-geometrique]].) Il suffit d\'étudier le signe de ' +
              'la différence $A(r) - A(r_0)$.' },
            { kind: 'para', text: "**Étape 3 — écrire la différence.** $A(r) - A(r_0) = 2\\pi\\left(r^2 - r_0^2\\right) + 2V\\left(\\dfrac{1}{r} - \\dfrac{1}{r_0}\\right) = 2\\pi(r - r_0)(r + r_0) - \\dfrac{2V\\,(r - r_0)}{r\\,r_0}$." },
            { kind: 'para', text: '**Étape 4 — remplacer V et mettre en évidence.** Avec $V = 2\\pi r_0^3$, on a ' +
              '$\\dfrac{2V}{r\\,r_0} = \\dfrac{4\\pi r_0^2}{r}$. On met $2\\pi(r - r_0)$ en évidence (on le ' +
              'sort comme facteur commun) : $A(r) - A(r_0) = 2\\pi(r - r_0)\\left(r + r_0 - ' +
              '\\dfrac{2r_0^2}{r}\\right) = \\dfrac{2\\pi(r - r_0)}{r}\\left(r^2 + r_0 r - 2r_0^2\\right)$.' },
            { kind: 'para', text: '**Étape 5 — factoriser le trinôme.** Un trinôme est une expression à trois termes. Celui-ci, ' +
              '$r^2 + r_0 r - 2r_0^2$, s\'annule en $r = r_0$, car $r_0^2 + r_0^2 - 2r_0^2 = 0$. En ' +
              'distribuant, on vérifie que $r^2 + r_0 r - 2r_0^2 = (r - r_0)(r + 2r_0)$. D\'où $A(r) - ' +
              'A(r_0) = \\dfrac{2\\pi\\,(r - r_0)^2\\,(r + 2r_0)}{r}$.' },
            { kind: 'para', text: '**Étape 6 — le signe.** Pour $r > 0$ : $(r - r_0)^2 \\ge 0$, $r + 2r_0 > 0$ et $r > 0$. La ' +
              'différence est donc positive ou nulle. Elle ne vaut $0$ que pour $r = r_0$ : l\'aire est ' +
              '**minimale** en $r_0$, et seulement là.' },
            { kind: 'para', text: '**Conclusion — la hauteur du meilleur bidon.** $h(r_0) = \\dfrac{V}{\\pi r_0^2} = ' +
              '\\dfrac{2\\pi r_0^3}{\\pi r_0^2} = 2r_0$ : la hauteur est égale au **diamètre**. Pour $V = ' +
              '1\\,000$ cm³ : $r_0 = \\sqrt[3]{\\dfrac{500}{\\pi}} \\approx 5{,}42$ cm et $h = 2r_0 ' +
              '\\approx 10{,}84$ cm.' },
          ],
        },
        {
          kind: 'atelier',
          tag: 'additionner-ordonnees-widget',
          label: 'Manipule toi-même — additionner les ordonnées',
          caption:
            R`Choisis f et g, puis la somme, le produit ou le quotient. Déplace x : pour la somme, la hauteur de g (en rouge) se pose au bout de celle de f (en vert). La courbe orange se trace au fur et à mesure. Avant $x = -1$, la racine n'existe pas : le résultat non plus. Pour le quotient, regarde ce qui se passe là où $g(x) = 0$.`,
        },
        {
          kind: 'entrainement',
          title: 'Somme, produit et quotient : domaine et zéros',
          generatorId: '5gen83',
          chantier: '5e-4h',
          description: [
            'Sans connaître les expressions, trouve le domaine et les zéros de f + g, f · g ou f ⁄ g. Puis fais-le avec des ' +
              'expressions données, ou en lisant deux courbes.',
            'Piège : un zéro de g n’est jamais dans le domaine de f ⁄ g.',
          ],
          whereLabel: '5e (4h) → « 83. Somme, produit et quotient : domaine et zéros »',
        },
      ],
    },
    {
      id: 'cout-recette-profit',
      number: 10,
      title: 'Coût, recette et bénéfice d\'une entreprise',
      kicker: 'seuil de rentabilité, profit marginal, coût unitaire',
      titreCourt: 'Coût, recette, bénéfice',
      partie: 'Sur un graphique, en contexte',
      origineBlocs: [null, 'contexte:9', 'contexte:10', 'contexte:11', 'contexte:12', null, null, 'contexte:13', 'contexte:14', 'contexte:15'],
      origineCartes: ['contexte:1', 'contexte:2', 'contexte:3', null],
      essentiel: [
        'Le coût unitaire $c(x) = \\dfrac{C(x)}{x}$ est un quotient, pas une composition. L\'entreprise est rentable quand le bénéfice $B(x) = CA(x) - C(x)$ est positif.',
        R`Le seuil de rentabilité est la quantité pour laquelle la recette égale le coût total : ni perte, ni bénéfice.`,
        R`Le profit marginal $B(x+1) - B(x)$ est ce que rapporte un objet de plus.`,
      ],
      enTroisPhrases: [
        R`Une entreprise compare ce que lui coûte sa production et ce que lui rapportent ses ventes.`,
        R`Le bénéfice est une différence : $B(x) = R(x) - C(x)$.`,
        R`Le coût unitaire $\dfrac{C(x)}{x}$ est un quotient, pas une composition.`,
      ],
      cartes: [
        { question: 'Le coût unitaire $c(x) = \\dfrac{C(x)}{x}$ est-il une composée ?', reponse: 'Non : c\'est un quotient, on divise une sortie par une entrée.' },
        { question: '$q(b) = 50 + 2b$ et $R(q) = 12q$ : quelle recette en fonction du budget b ?', reponse: '$(R\\circ q)(b) = R(50+2b) = 600 + 24b$.' },
        { question: '$B(x) = -0{,}1x^2 + 10x - 160$ : pour quelles quantités est-on rentable ?', reponse: 'B s\'annule en 20 et en 80 : rentable pour $20 < x < 80$, seuil de rentabilité à 20 objets.' },
        { question: R`Tasses : $C(x) = 2{,}4x + 540$ et $R(x) = 6x$. Quel est le seuil de rentabilité ?`, reponse: R`$B(x) = 3{,}6x - 540 = 0$ pour $x = 150$ tasses.` },
      ],
      blocks: [
        {
          kind: 'para',
          text:
            R`Les fonctions servent aussi en économie. Une entreprise calcule ce que lui coûte sa production et ce que lui rapportent ses ventes. Les opérations du point [[#operations-fonctions]] y sont partout : une somme de coûts, une différence pour le bénéfice, un quotient pour le coût par objet.`,
        },
        { kind: 'subheading', text: 'Un autre contexte classique : le coût unitaire' },
        {
          kind: 'para',
          text:
            'Dans une entreprise, le coût total de production $C(x)$ dépend de la quantité $x$ fabriquée. ' +
            'Le coût **unitaire** (le coût par objet) vaut $c(x) = \\dfrac{C(x)}{x}$. Attention : c’est ' +
            'un **quotient** de deux fonctions ($C$ et $x \\mapsto x$), pas une composition. On divise ' +
            'une sortie par une entrée : on n’enchaîne pas deux machines.',
        },
        {
          kind: 'para',
          text:
            'Voici une **vraie** composition, en économie. Le nombre d’objets vendus dépend du budget ' +
            'publicitaire $b$ (en centaines d’euros) : $q(b) = 50 + 2b$. La recette (l’argent rapporté ' +
            'par les ventes) dépend du nombre d’objets vendus : $R(q) = 12q$ (en euros). La recette en ' +
            'fonction du budget est la composée $(R\\circ q)(b) = R(50+2b) = 600 + 24b$. La sortie de la ' +
            'première machine (les ventes) devient l’entrée de la seconde (la recette).',
        },
        {
          kind: 'exemple',
          badge: 'coût unitaire à partir de deux relevés',
          formula:
            'Le coût unitaire d’un objet est modélisé par $c(x) = a + \\dfrac{b}{x}$ (en euros), où $x$ ' +
            'est le nombre d’objets fabriqués. On relève $c(10) = 26$ et $c(40) = 11$. Détermine $a$ et $b$, ' +
            'puis le coût total.',
          steps: [
            { tag: 'traduire chaque relevé en équation', text: '$a + \\dfrac{b}{10} = 26$ et $a + \\dfrac{b}{40} = 11$' },
            {
              tag: 'soustraire les deux équations : a disparaît',
              text: '$\\dfrac{b}{10} - \\dfrac{b}{40} = 15 \\iff \\dfrac{3b}{40} = 15 \\iff b = 200$',
            },
            { tag: 'remplacer b dans la première équation', text: '$a = 26 - \\dfrac{200}{10} = 6$' },
            { tag: 'vérifier avec le second relevé', text: '$c(40) = 6 + \\dfrac{200}{40} = 11$ ✓' },
            {
              tag: 'coût total : un produit par x, pas une composition',
              text: '$C(x) = x\\cdot c(x) = 6x + 200$ : 200 € de coût fixe (payé même sans rien fabriquer) et 6 € ' +
                'par objet',
            },
          ],
          result: {
            tag: 'modèle',
            text: '$c(x) = 6 + \\dfrac{200}{x}$ et $C(x) = 6x + 200$',
          },
          illustration: {
            kind: 'curvePlot',
            curves: [{ fn: (x: number) => 6 + 200 / x, tone: 'accent', xMin: 5, xMax: 80 }],
            xMin: 0,
            xMax: 80,
            xTicks: [0, 10, 20, 40, 60, 80],
            yTicks: [6, 11, 26],
            fixedYRange: { min: 0, max: 48 },
            horizontalAsymptotes: [{ y: 6, label: 'y = 6' }],
            points: [
              { x: 10, y: 26, label: '(10 ; 26)', tone: 'accent', labelPos: 'right' },
              { x: 40, y: 11, label: '(40 ; 11)', tone: 'accent', labelPos: 'above' },
            ],
            xAxisLabel: 'x (objets)',
            yAxisLabel: 'c(x) (€)',
            caption:
              '$c(x) = 6 + \\dfrac{200}{x}$ passe par les deux relevés et décroît vers $6$ €. Plus on ' +
              'fabrique d’objets, plus le coût fixe de $200$ € se partage. Mais le coût ne descend jamais ' +
              'sous le coût de $6$ € par objet.',
          },
        },
        {
          kind: 'definition',
          label: 'Les mots de l\'entreprise',
          items: [
            R`Le **coût total** $C(x)$ est ce que coûte la fabrication de x objets : un coût fixe, plus ce qui dépend de x.`,
            R`La **recette** $R(x)$ est l'argent rapporté par la vente de x objets. On dit aussi le chiffre d'affaires, noté $CA(x)$.`,
            R`Le **bénéfice** (ou **profit**) vaut $B(x) = R(x) - C(x)$. S'il est négatif, c'est une perte.`,
            R`Le **seuil de rentabilité** est la quantité pour laquelle $R(x) = C(x)$, donc $B(x) = 0$. En dessous, l'entreprise perd de l'argent. Au-dessus, elle en gagne.`,
            R`Le **profit marginal** au rang x vaut $B(x+1) - B(x)$ : c'est ce que rapporte la vente d'un objet de plus.`,
            R`Le **coût unitaire** (ou coût moyen) vaut $c(x) = \dfrac{C(x)}{x}$ : c'est le coût par objet.`,
          ],
        },
        {
          kind: 'exemple',
          badge: 'des tasses : seuil, profit marginal, coût par tasse',
          formula: R`Un atelier fabrique des tasses. La matière coûte $2{,}40$ € par tasse. Les coûts fixes valent $540$ € par mois. Chaque tasse est vendue $6$ €. Étudie la production d'un mois.`,
          steps: [
            { tag: 'coût total et recette, pour x tasses', text: R`$C(x) = 2{,}4x + 540$ et $R(x) = 6x$` },
            { tag: 'bénéfice : une différence de deux fonctions', text: R`$B(x) = R(x) - C(x)$, soit $6x - (2{,}4x + 540) = 3{,}6x - 540$` },
            { tag: 'seuil de rentabilité : B(x) = 0', text: R`$3{,}6x = 540 \iff x = 150$ : il faut vendre $150$ tasses pour ne rien perdre.` },
            { tag: 'profit marginal', text: R`$B(x+1) - B(x) = 3{,}6$ : chaque tasse de plus rapporte $3{,}60$ €.` },
            {
              tag: 'coût unitaire',
              text: R`$c(x) = \dfrac{C(x)}{x} = 2{,}4 + \dfrac{540}{x}$. Au seuil, $c(150) = 2{,}4 + 3{,}6 = 6$ € : c'est le prix de vente.`,
            },
            {
              tag: 'coût par tasse sous 4 € ?',
              text: R`$2{,}4 + \dfrac{540}{x} < 4 \iff \dfrac{540}{x} < 1{,}6$, donc $x > 337{,}5$ : il faut au moins $338$ tasses.`,
            },
          ],
          result: {
            tag: 'à retenir',
            text: R`seuil : $150$ tasses ; une tasse de plus rapporte $3{,}60$ € ; coût par tasse sous $4$ € dès $338$ tasses`,
          },
          illustration: {
            kind: 'curvePlot',
            curves: [
              { fn: (x: number) => 6 * x, tone: 'good' },
              { fn: (x: number) => 2.4 * x + 540, tone: 'bad' },
              { fn: (x: number) => 3.6 * x - 540, tone: 'accent' },
            ],
            xMin: 0,
            xMax: 300,
            xTicks: [0, 50, 100, 150, 200, 250, 300],
            yTicks: [-540, 0, 540, 900, 1260, 1800],
            fixedYRange: { min: -700, max: 1900 },
            points: [
              { x: 150, y: 900, label: '', tone: 'bad' },
              { x: 150, y: 0, label: '', tone: 'accent' },
            ],
            textLabels: [
              { x: 295, y: 1560, text: 'R', tone: 'good', anchor: 'end' },
              { x: 295, y: 1110, text: 'C', tone: 'bad', anchor: 'end' },
              { x: 290, y: 720, text: 'B = R − C', tone: 'accent', anchor: 'end' },
              { x: 158, y: -380, text: 'seuil : 150 tasses', tone: 'accent', anchor: 'start' },
            ],
            xAxisLabel: 'x (tasses)',
            yAxisLabel: 'euros',
            caption:
              R`Pour chaque x, la hauteur de B (en orange) est celle de R (en vert) moins celle de C (en rouge). B s'annule au seuil, en $x = 150$ : c'est là que R et C se croisent.`,
          },
        },
        {
          kind: 'exemple',
          badge: 'bénéfice et seuil de rentabilité',
          formula:
            'Une entreprise vend chaque objet 16 €. Son coût total de production vaut ' +
            '$C(x) = 0{,}1x^2 + 6x + 160$ (en euros, pour $x$ objets). Pour quelles quantités est-elle rentable ?',
          steps: [
            { tag: 'chiffre d’affaires', text: '$CA(x) = 16x$, l’argent total des ventes' },
            {
              tag: 'bénéfice = chiffre d’affaires − coût total',
              text: '$B(x) = 16x - (0{,}1x^2 + 6x + 160) = -0{,}1x^2 + 10x - 160$',
            },
            {
              tag: 'seuils : B(x) = 0',
              text:
                '$x^2 - 100x + 1\\,600 = 0$, $\\Delta = 10\\,000 - 6\\,400 = 3\\,600$, donc ' +
                '$x = \\dfrac{100 \\pm 60}{2}$ : $x = 20$ ou $x = 80$',
            },
            {
              tag: 'signe de B : coefficient de x² négatif, B est positif entre ses racines',
              text: '$B(x) > 0 \\iff 20 < x < 80$ ; bénéfice maximal au sommet, $B(50) = 90$ €',
            },
          ],
          result: {
            tag: 'zone de rentabilité',
            text: 'entre $20$ et $80$ objets. Le seuil de rentabilité (la quantité à partir de laquelle on ' +
              'gagne de l’argent) est de $20$ objets',
          },
          illustration: {
            kind: 'curvePlot',
            curves: [
              { fn: (x: number) => 16 * x, tone: 'good' },
              { fn: (x: number) => 0.1 * x * x + 6 * x + 160, tone: 'bad' },
            ],
            shadedRegions: [
              { from: 20, to: 80, upper: (x: number) => 16 * x, lower: (x: number) => 0.1 * x * x + 6 * x + 160, tone: 'good' },
            ],
            xMin: 0,
            xMax: 100,
            xTicks: [0, 20, 50, 80, 100],
            yTicks: [160, 320, 1280],
            fixedYRange: { min: 0, max: 1800 },
            points: [
              { x: 20, y: 320, label: 'seuil : 20 objets', tone: 'accent', labelPos: 'right' },
              { x: 80, y: 1280, label: '', tone: 'accent' },
            ],
            textLabels: [
              { x: 97, y: 1690, text: 'C(x)', tone: 'bad', anchor: 'end' },
              { x: 97, y: 1350, text: 'CA(x)', tone: 'good', anchor: 'end' },
              { x: 82, y: 1020, text: '80 objets', tone: 'accent', anchor: 'start' },
            ],
            xAxisLabel: 'x (objets)',
            yAxisLabel: 'euros',
            caption:
              'Entre 20 et 80 objets, la droite du chiffre d’affaires passe au-dessus de la courbe du coût ' +
              'total. La zone verte est le bénéfice. Le seuil de rentabilité se lit à la première ' +
              'intersection.',
          },
        },
        {
          kind: 'atelier',
          tag: 'seuil-rentabilite-widget',
          label: 'Manipule toi-même : le seuil de rentabilité',
          caption:
            'Règle le coût fixe, le coût variable par objet et le prix de vente. $CT(x)$, $CA(x)$ et le ' +
            'bénéfice $B(x) = CA(x) - CT(x)$ se tracent, et le seuil de rentabilité est marqué. En ' +
            'dessous, le coût unitaire $c(x) = \\dfrac{CT(x)}{x}$ décroît vers le coût variable. C\'est ' +
            'un quotient, pas une composition. Il croise le prix exactement au seuil.',
        },
        {
          kind: 'entrainement',
          title: 'Problèmes-contexte',
          generatorId: '5gen5',
          chantier: '5e-4h',
          description: [
            'Trois familles de situations concrètes : bidons cylindriques et stocks, coût unitaire, coûts ' +
              'd’une entreprise. Il faut isoler une grandeur en fonction d’une autre, puis la réinjecter ou ' +
              'la comparer.',
            'Ce sont les mêmes démarches que dans les exemples ci-dessus. Relevés traduits en équations, ' +
              'système pour un coût unitaire, bénéfice et seuil de rentabilité lu sur un graphique.',
          ],
          whereLabel: '5e (4h) → « 5. Problèmes-contexte »',
        },
      ],
    },
  ],

  lexique: lexiqueFonctionsComposees,

  formulaire: {
    groups: [
      {
        title: "Domaine de définition — conditions d'existence",
        formulas: [
          { text: 'dénominateur : $D(x) \\neq 0$', condition: 'on retire des valeurs isolées (les zéros de D), jamais un intervalle' },
          { text: "racine d'indice pair : radicande $\\ge 0$", condition: 'inégalité large, le 0 est accepté' },
          { text: 'racine au dénominateur : radicande $> 0$', condition: 'deux contraintes à la fois (≥ 0 et ≠ 0), donc stricte' },
          { text: 'diviser une inégalité par un négatif : le sens change', condition: '$-2x \\ge -6 \\iff x \\le 3$' },
          { text: "racine d'indice impair, valeur absolue : aucune CE" },
          { text: 'plusieurs CE : intersection de leurs solutions', condition: 'toutes les conditions à la fois, jamais une union' },
        ],
      },
      {
        title: 'Signe d’un quotient, signe d’un trinôme',
        formulas: [
          { text: 'signe de $\\dfrac{N(x)}{D(x)}$ : tableau de signes de $N$ et de $D$, règle des signes colonne par colonne', condition: 'double barre sous les zéros de D (valeurs interdites), 0 sous ceux de N' },
          { text: '$\\sqrt{\\dfrac{N(x)}{D(x)}}$ : garder les colonnes « + » et les zéros de N', condition: 'jamais la double barre' },
          { text: '$ax^2 + bx + c$ avec $\\Delta > 0$ : signe de $a$ à l’extérieur des racines, signe contraire entre elles', condition: '$\\Delta = b^2 - 4ac$, racines $\\dfrac{-b \\pm \\sqrt{\\Delta}}{2a}$' },
          { text: '$\\Delta = 0$ : signe de $a$ partout sauf à la racine (où il vaut 0) ; $\\Delta < 0$ : signe de $a$ partout', condition: 'avec $\\Delta < 0$, le trinôme ne s’annule jamais' },
        ],
      },
      {
        title: 'Composer deux fonctions',
        formulas: [
          { text: '$(f\\circ g)(x) = f(g(x))$', condition: 'g agit en premier, f en second' },
          { text: '$\\operatorname{Im} f$ : l’ensemble des valeurs $f(x)$ atteintes quand x parcourt $\\operatorname{dom} f$', condition: 'sur un graphique : projection de la courbe sur l’axe des y' },
          { text: 'fonctions de référence pour décomposer : affine, polynôme simple, puissance, racine, inverse, valeur absolue', condition: 'chaque étage est l’une d’elles' },
          { text: '$f(x) = mx + p$, $g(x) = m\'x + p\'$ : $(f\\circ g)(x) = mm\'x + (mp\' + p)$', condition: 'composée de deux affines : affine, pente = produit des pentes' },
          { text: 'décomposer : repérer la dernière opération effectuée, l’éplucher, recommencer' },
          { text: '$(f\\circ g)\\circ h = f\\circ(g\\circ h)$', condition: "associativité : seule la place des parenthèses est libre, jamais l'ordre" },
        ],
      },
      {
        title: "Composer f et g — domaine d'une composée",
        formulas: [
          { text: '$\\operatorname{dom}(f\\circ g) = \\{x \\in \\operatorname{dom} g : g(x) \\in \\operatorname{dom} f\\}$', condition: 'les deux conditions à la fois' },
          { text: 'première condition : $x \\in \\operatorname{dom} g$', condition: 'sinon g(x) n’existe même pas' },
          { text: 'deuxième condition : $g(x) \\in \\operatorname{dom} f$', condition: 'la valeur g(x) doit pouvoir être reçue par f' },
          { text: 'image de g sans point commun avec dom f : la composée n’est définie nulle part', condition: '$\\operatorname{dom}(f\\circ g) = \\varnothing$' },
        ],
      },
      {
        title: "Lecture graphique d'une composée",
        formulas: [
          { text: '$(g\\circ f)(a) = g(f(a))$', condition: 'lire f(a) sur $C_f$, puis reporter cette valeur sur l’axe des x de $C_g$' },
          { text: "image hors du domaine : $(g\\circ f)(a)$ n'existe pas", condition: 'quand f(a) sort du domaine de g' },
          { text: 'hors de la portion tracée : pas lisible sur ce graphique', condition: 'g peut y être définie — ce n’est pas « n’existe pas »' },
        ],
      },
      {
        title: 'Fonctions en contexte',
        formulas: [
          { text: '$h(r) = \\dfrac{V}{\\pi r^2}$', condition: 'hauteur d’un cylindre de volume V, en fonction de son rayon r' },
          { text: '$A_{lat}(r) = 2\\pi r \\cdot h(r)$', condition: 'aire latérale : h(r) réinjectée, une composition' },
          { text: '$A(r) = 2\\pi r^2 + \\dfrac{2V}{r}$', condition: 'aire totale d’un cylindre fermé ; minimale quand $h = 2r$, en $r = \\sqrt[3]{\\dfrac{V}{2\\pi}}$' },
          { text: 'domaine physique : plus restrictif que le domaine mathématique', condition: 'longueurs, durées, quantités positives' },
          { text: '$c(x) = \\dfrac{C(x)}{x}$', condition: 'coût unitaire (ou coût moyen) : un quotient, pas une composition' },
          { text: '$c(x) = a + \\dfrac{b}{x}$, $a + bx$, $a + \\dfrac{b}{x^2}$ ou $ax + \\dfrac{b}{x}$', condition: 'deux relevés → deux équations en a et b ; on soustrait pour éliminer une inconnue' },
          { text: 'coût total = coût fixe + coûts qui dépendent de la quantité x', condition: 'le coût fixe ne dépend pas de x' },
          { text: '$B(x) = CA(x) - C(x)$', condition: 'bénéfice ; seuil de rentabilité : la plus petite solution de B(x) = 0' },
          { text: R`profit marginal : $B(x+1) - B(x)$`, condition: 'ce que rapporte un objet de plus' },
        ],
      },
      {
        title: 'Vocabulaire et opérations sur les fonctions',
        formulas: [
          { text: R`zéros de f : les solutions de $f(x) = 0$`, condition: "abscisses des points où la courbe coupe l'axe des x" },
          { text: R`ordonnée à l'origine : $f(0)$`, condition: "hauteur du point où la courbe coupe l'axe des y" },
          { text: R`$(f+g)(x) = f(x) + g(x)$, $(f\cdot g)(x) = f(x)\cdot g(x)$, $\left(\dfrac{f}{g}\right)(x) = \dfrac{f(x)}{g(x)}$`, condition: R`intersection des domaines ; pour $\dfrac{f}{g}$, en plus $g(x) \neq 0$` },
        ],
      },
    ],
  },

  recap: {
    items: [
      R`**Vocabulaire** — une fonction associe à chaque réel au plus une image $f(x)$. Ses zéros sont les solutions de $f(x) = 0$ ; son ordonnée à l'origine vaut $f(0)$.`,
      '**Domaine de définition** — repérer les dénominateurs et les racines paires. Poser une ' +
        'condition par risque (racine au dénominateur : stricte ; diviser par un négatif : le sens ' +
        'change). Combiner par intersection.',
      '**Composer** — $(f\\circ g)(x) = f(g(x))$ : $g$ agit en premier, $f$ en second (comme les ' +
        'chaussettes avant les chaussures). L’ordre compte, mais pas la place des parenthèses : ' +
        '$(f\\circ g)\\circ h = f\\circ (g\\circ h)$.',
      '**Décomposer** — repérer la toute dernière opération effectuée, l’éplucher, recommencer.',
      '**Domaine d’une composée** — $x \\in \\operatorname{dom} g$ **et** $g(x) \\in ' +
        '\\operatorname{dom} f$ (là où l’image de $g$ rencontre $\\operatorname{dom} f$). Jamais lu ' +
        'sur la formule simplifiée. L’intersection peut être bornée, voire vide.',
      '**Lecture graphique** — deux lectures l’une après l’autre : la sortie de la première devient ' +
        'l’entrée de la seconde. Hors du domaine : n’existe pas ; hors du dessin : pas lisible.',
      R`**Somme, produit, quotient** — $(f+g)(x) = f(x) + g(x)$, définie sur l'intersection des domaines ; pour $\dfrac{f}{g}$, en plus $g(x) \neq 0$. Le minimum d'une somme n'est pas forcément là où les deux courbes se croisent.`,
      '**En contexte** — isoler une grandeur en fonction d’une autre, avant de la réinjecter ' +
        'ailleurs. Un coût unitaire $\\dfrac{C(x)}{x}$ est un quotient, pas une composition. Le ' +
        'domaine physique est souvent plus petit que le domaine mathématique.',
    ],
    checklist: {
      label: 'Astuce — avant de rendre ta copie',
      items: [
        'Ai-je repéré les 2 opérations à surveiller (dénominateur, racine paire), sans condition pour ' +
          'une racine impaire ou une valeur absolue ?',
        'Ai-je bien combiné mes conditions par **intersection**, jamais par union ?',
        'Pour une composée : ai-je vérifié les **deux** domaines, $x \\in \\operatorname{dom} g$ ' +
          '**et** $g(x) \\in \\operatorname{dom} f$ ?',
        'Pour une lecture graphique : ai-je confirmé que l’image lue existe bien, avant de répondre une valeur ?',
      ],
    },
    forward:
      'Le domaine de définition revient au premier plan dans le chapitre sur les limites et les ' +
      'asymptotes. C’est lui qui indique, dès le départ, où chercher les comportements à étudier.',
    entrainement: {
      kind: 'entrainement',
      title: 'Quiz vrai ou faux — tout le chapitre',
      generatorId: '5gen39',
      description: [
        '8 thèmes de 35 affirmations chacun (vocabulaire et image, domaine rationnel, domaine ' +
          'avec racines, décomposition, composition, domaine d’une composée, lecture graphique, ' +
          'problèmes-contexte) — choisis un thème, réponds vrai ou faux, la justification est ' +
          'toujours révélée.',
      ],
      chantier: '5e-4h',
      whereLabel: '5e (4h) → « 39. Fonctions : rappels et compléments — quiz vrai/faux »',
    },
  },
}

