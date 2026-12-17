import type { ChapterContent } from '../../types'
import { lexiqueProbabilites } from '../../lexiques/6e-6h/probabilites'

const R = String.raw

export const probabilites: ChapterContent = {
  level: '6e (6h)',
  levelSlug: '6e-6h',
  chapterNumber: 6,
  title: 'Les probabilités',
  slug: 'probabilites',
  lede:
    "Mesurer la chance qu'un événement se produise. Combiner plusieurs événements (union, " +
    'intersection, complémentaire). Tenir compte d\'une info déjà connue (conditionnement). ' +
    'Remonter d\'un effet à sa cause la plus probable (théorème de Bayes). Quatre outils, un ' +
    'seul chapitre.',
  lexique: lexiqueProbabilites,

  sections: [
    {
      id: 'experience-aleatoire',
      number: 1,
      title: 'Expérience aléatoire, catégorie d’épreuves et événements',
      kicker: 'expérience aléatoire, catégorie d’épreuves Ω, événement, contraire',
      titreCourt: 'Expérience et événements',
      partie: 'Expériences et événements',
      // Redécoupage du 15/12/2026 (synthèses du manuel) : héritier principal de l'ancien point « probabilitesensembles ».
      anciensIds: ['probabilitesensembles'],
      essentiel: [
        R`Une **expérience aléatoire** se répète dans les mêmes conditions. On connaît tous ses résultats possibles, mais le hasard décide lequel sort.`,
        R`L'ensemble de tous les résultats possibles est l'univers $\Omega$, aussi appelé **catégorie d'épreuves**. Un **événement** est une partie de $\Omega$.`,
        R`L'événement impossible est $\emptyset$, l'événement certain est $\Omega$. Le contraire de $A$ se note $\bar{A}$ : $A \cup \bar{A} = \Omega$ et $A \cap \bar{A} = \emptyset$.`,
      ],
      enTroisPhrases: [
        R`Une expérience aléatoire a plusieurs résultats possibles, et le hasard choisit lequel sort.`,
        R`L'univers $\Omega$ (ou catégorie d'épreuves) contient tous les résultats ; un événement en est une partie.`,
        R`Le contraire $\bar{A}$ contient tous les résultats qui ne sont pas dans $A$.`,
      ],
      cartes: [
        { question: R`On lance deux fois une pièce de monnaie et on note les faces. Écris $\Omega$.`, reponse: R`$\Omega = \{PP\,;PF\,;FP\,;FF\}$ : 4 résultats possibles.` },
        { question: R`Deux dés, on note la somme : quel est le contraire de « la somme vaut au moins 10 » ?`, reponse: R`« La somme vaut au plus 9 » : $\{2\,;3\,;\ldots\,;9\}$.` },
        { question: R`Comment note-t-on l'événement impossible ? Et l'événement certain ?`, reponse: R`L'impossible est $\emptyset$, l'ensemble vide. Le certain est $\Omega$ tout entier.` },
      ],
      origineCartes: [null, null, null],
      origineBlocs: ['probabilitesensembles:0', 'probabilitesensembles:3', 'probabilitesensembles:4', null, 'probabilitesensembles:5', null, null, null],
      blocks: [
        { kind: 'video', title: 'Probabilités et ensembles (1/3) — expérience aléatoire, événement, fréquence', youtubeId: 'N1kfU7qjA4o' },
        {
          kind: 'intuition',
          label: 'Pour visualiser une expérience aléatoire',
          text:
            'Imagine un sac opaque (on ne voit pas dedans) rempli de billes de couleurs différentes. ' +
            'Tu ne sais jamais à l\'avance quelle bille tu vas tirer. Mais tu sais très bien quelles ' +
            'couleurs sont dans le sac. C\'est exactement ça, une expérience aléatoire : tu connais ' +
            'toutes les issues possibles, sans savoir laquelle va sortir.',
        },
        {
          kind: 'definition',
          label: 'Définition — expérience aléatoire',
          items: [
            'Une expérience aléatoire, tu peux la répéter autant de fois que tu veux, dans les ' +
              'mêmes conditions. Tu connais à l\'avance **tous** les résultats possibles. Mais tu ne ' +
              'sais jamais lequel va sortir : c\'est le hasard. Chacun de ces résultats possibles est ' +
              'une issue. L\'ensemble de toutes les issues s\'appelle l\'univers, noté ' +
              '$\\Omega$ (on lit « oméga »). L\'issue que tu observes vraiment, à la fin de ' +
              'l\'expérience, est le résultat obtenu.',
          ],
        },
        {
          kind: 'definition',
          label: 'Catégorie d’épreuves',
          items: [
            R`L'univers $\Omega$ porte aussi un autre nom : la **catégorie d'épreuves** de l'expérience. C'est l'ensemble de tous ses résultats possibles.`,
            R`Au lancer d'un dé cubique bien équilibré, on ne peut pas prévoir la face du dessus. Mais on connaît tous les résultats possibles : $\Omega = \{1\,;2\,;3\,;4\,;5\,;6\}$.`,
            R`On traite aussi un phénomène naturel (la météo, un séisme) comme une expérience aléatoire. Il faut alors fixer des conditions précises, et une façon de noter ce qu'on observe.`,
          ],
        },
        {
          kind: 'definition',
          label: 'Événement, et cas particuliers',
          items: [
            'Un événement, c\'est une partie de $\\Omega$ (un sous-ensemble). On le décrit souvent ' +
              'par une phrase. Il est réalisé dès que le résultat obtenu en fait partie. Un ' +
              'événement réduit à **un seul** résultat est un événement élémentaire. L\'événement ' +
              'impossible ($\\emptyset$) ne se réalise jamais. L\'événement certain ($\\Omega$) ' +
              'se réalise toujours. Deux événements qui se partagent **tous** les résultats ' +
              'possibles, sans en avoir aucun en commun, sont des événements contraires. Le ' +
              'contraire de $A$ se note $\\bar{A}$, avec $A \\cup \\bar{A} = \\Omega$ et ' +
              '$A \\cap \\bar{A} = \\emptyset$.',
          ],
        },
        {
          kind: 'para',
          text: R`Le tableau ci-dessous décrit quatre expériences aléatoires. Pour chacune, il donne la catégorie d'épreuves $\Omega$ et quelques événements, écrits comme des ensembles.`,
        },
        {
          kind: 'featureTable',
          headers: ['Expérience', 'Catégorie d’épreuves Ω', 'Événement'],
          rows: [
            [R`Lancer un dé`, R`$\{1\,;2\,;\ldots\,;6\}$`, R`$A$ « obtenir un multiple de 3 » : $A = \{3\,;6\}$`],
            [R`Lancer une pièce de monnaie`, R`$\{P\,;F\}$`, R`$B$ « obtenir face » : $B = \{F\}$`],
            [R`Lancer deux dés et noter la somme`, R`$\{2\,;3\,;\ldots\,;12\}$`, R`$C$ « la somme vaut 7 » : $C = \{7\}$`],
            ['', '', R`$D$ « la somme vaut au moins 10 » : $D = \{10\,;11\,;12\}$`],
            ['', '', R`$E$ « la somme vaut au plus 9 » : $E = \{2\,;3\,;\ldots\,;9\}$`],
            ['', '', R`$F$ « la somme vaut 1 » : $F = \emptyset$`],
            ['', '', R`$G$ « la somme est entre 2 et 12 » : $G = \Omega$`],
            [R`Mesurer la durée de vie d'une ampoule, en heures`, R`$[0\,;+\infty[$`, R`$H$ « elle dure plus de 1 500 heures » : $H = ]1\,500\,;+\infty[$`],
          ],
        },
        {
          kind: 'para',
          text: R`Dans ce tableau, $B$ et $C$ sont des événements élémentaires : un seul résultat chacun. $F$ est un événement impossible et $G$ un événement certain. $D$ et $E$ sont des événements contraires : chaque somme possible est dans l'un ou dans l'autre, jamais dans les deux. On écrit $E = \bar{D}$.`,
        },
      ],
    },
    {
      id: 'operations-evenements',
      number: 2,
      title: 'Opérations sur les événements : « ou », « et », incompatibles',
      kicker: 'A ou B = A ∪ B ; A et B = A ∩ B ; incompatibles : A ∩ B = ∅',
      titreCourt: 'Ou, et, incompatibles',
      partie: 'Expériences et événements',
      essentiel: [
        R`« $A$ ou $B$ » est l'**union** $A \cup B$ : au moins un des deux est réalisé. « $A$ et $B$ » est l'**intersection** $A \cap B$ : les deux en même temps.`,
        R`$A$ et $B$ sont **incompatibles** s'ils ne peuvent pas être réalisés ensemble : $A \cap B = \emptyset$.`,
      ],
      enTroisPhrases: [
        R`On combine deux événements avec « ou » et avec « et ».`,
        R`« $A$ ou $B$ » : au moins un des deux ; « $A$ et $B$ » : les deux à la fois.`,
        R`Deux événements incompatibles ne sont jamais réalisés ensemble : $A \cap B = \emptyset$.`,
      ],
      cartes: [
        { question: R`Au dé, $A = \{1\,;2\,;3\}$ et $B = \{2\,;4\,;6\}$. Que valent $A \cup B$ et $A \cap B$ ?`, reponse: R`$A \cup B = \{1\,;2\,;3\,;4\,;6\}$ et $A \cap B = \{2\}$.` },
        { question: R`Dans « $A$ ou $B$ », le cas où les deux sont réalisés compte-t-il ?`, reponse: R`Oui : « $A$ ou $B$ » est réalisé dès qu'au moins un des deux l'est.` },
        { question: R`Que veut dire « $A$ et $B$ sont incompatibles » ?`, reponse: R`Ils ne peuvent pas être réalisés ensemble : $A \cap B = \emptyset$.` },
      ],
      origineCartes: [null, null, null],
      origineBlocs: ['probabilitesensembles:1', null, 'probabilitesensembles:25', 'probabilitesensembles:26', null, null],
      blocks: [
        { kind: 'video', title: 'Probabilités et ensembles (2/3) — Venn, union, tableau à double entrée', youtubeId: 'pZ-1sVqPrVM' },
        {
          kind: 'definition',
          label: 'Les événements « A ou B » et « A et B »',
          items: [
            R`Une même expérience aléatoire a souvent plusieurs événements. On les combine comme des ensembles. Un diagramme de Venn les dessine comme des disques dans un cadre, qui représente $\Omega$.`,
            R`L'événement « $A$ ou $B$ » est réalisé dès qu'au moins un des deux est réalisé : $A$, ou $B$, ou les deux à la fois. C'est l'**union** $A \cup B$.`,
            R`L'événement « $A$ et $B$ » est réalisé seulement quand $A$ et $B$ sont réalisés en même temps. C'est l'**intersection** $A \cap B$.`,
          ],
        },
        { kind: 'subheading', text: 'Représenter A∪B et A∩B' },
        {
          kind: 'illustrationGroup',
          items: [
            { kind: 'vennDiagram', labelA: 'A', labelB: 'B', mode: 'highlightUnion', caption: '« A ou B » = $A \\cup B$ : réalisé dès que l\'**un au moins** des deux se réalise.' },
            { kind: 'vennDiagram', labelA: 'A', labelB: 'B', mode: 'highlightIntersection', caption: '« A et B » = $A \\cap B$ : réalisé seulement si les **deux** se réalisent en même temps.' },
          ],
        },
        {
          kind: 'exemple',
          badge: 'carte rouge ou as',
          formula: R`On tire une carte au hasard dans un jeu de 52 cartes. $A$ est l'événement « tirer une carte rouge » et $B$ l'événement « tirer un as ». Décris « $A$ et $B$ » et « $A$ ou $B$ », puis compte leurs cartes.`,
          steps: [
            { tag: 'A et B', text: R`Une carte rouge qui est aussi un as : l'as de cœur ou l'as de carreau. $A \cap B$ contient 2 cartes.` },
            { tag: 'A ou B', text: R`Une carte rouge, ou un as, ou les deux. Il y a 26 cartes rouges et 4 as. Mais les 2 as rouges sont déjà parmi les cartes rouges : $26 + 4 - 2 = 28$.` },
          ],
          result: { tag: 'résultat', text: R`$A \cap B$ contient 2 cartes et $A \cup B$ en contient 28. Chaque as rouge n'est compté qu'une fois.` },
        },
        {
          kind: 'definition',
          label: 'Événements incompatibles',
          items: [
            R`Deux événements sont **incompatibles** quand ils ne peuvent pas être réalisés en même temps. L'événement « $A$ et $B$ » est alors impossible : $A \cap B = \emptyset$.`,
            R`Par exemple, quand on tire une carte, « tirer un pique » et « tirer une carte rouge » sont incompatibles : un pique est toujours noir.`,
            R`Un événement et son contraire sont toujours incompatibles : $A \cap \bar{A} = \emptyset$. Ensemble, ils remplissent tout l'univers : $A \cup \bar{A} = \Omega$.`,
            R`Attention : incompatibles ne veut pas dire indépendants. Ce sont deux notions bien différentes (point [[#independance]]).`,
          ],
        },
      ],
    },
    {
      id: 'frequence-probabilite',
      number: 3,
      title: 'Fréquence et probabilité : a posteriori et a priori',
      kicker: 'la fréquence se stabilise : probabilité a posteriori ; sans expérience : a priori',
      titreCourt: 'Fréquence et probabilité',
      partie: 'Calculer une probabilité',
      essentiel: [
        R`Quand on répète une expérience un très grand nombre de fois, la **fréquence** d'un événement se stabilise. Cette valeur est sa probabilité **a posteriori**, ou expérimentale.`,
        R`Une probabilité **a priori**, ou théorique, se trouve sans expérience, à partir d'un modèle : $\dfrac{1}{6}$ pour une face d'un dé équilibré.`,
        R`La fréquence **fluctue** toujours un peu : l'écart typique avec la probabilité diminue comme $\dfrac{1}{\sqrt{n}}$.`,
      ],
      enTroisPhrases: [
        R`Une fréquence se calcule en répétant l'expérience, et elle se stabilise.`,
        R`La valeur où elle se stabilise est la probabilité a posteriori.`,
        R`Une probabilité a priori se trouve sans expérience, grâce à un modèle.`,
      ],
      cartes: [
        { question: R`Qu'appelle-t-on probabilité a posteriori ?`, reponse: R`La valeur où se stabilise la fréquence quand on répète l'expérience un très grand nombre de fois.` },
        { question: R`Une probabilité a priori, c'est quoi ? Donne un exemple.`, reponse: R`Une probabilité connue sans expérience, par un modèle : $\dfrac{1}{6}$ pour chaque face d'un dé bien équilibré.` },
        { question: R`49 « pile » en 100 lancers : que vaut la fréquence de « pile » ?`, reponse: R`$\dfrac{49}{100} = 0{,}49$ : proche de $0{,}5$, sans tomber pile dessus.` },
      ],
      origineCartes: [null, null, null],
      origineBlocs: ['probabilitesensembles:11', 'probabilitesensembles:12', null, null, 'probabilitesensembles:13', 'probabilitesensembles:14', 'probabilitesensembles:15', 'probabilitesensembles:16', 'probabilitesensembles:17', 'probabilitesensembles:18', null, 'probabilitesensembles:54'],
      blocks: [
        { kind: 'subheading', text: 'Probabilité expérimentale (fréquentielle) et probabilité théorique' },
        {
          kind: 'definition',
          label: 'Deux façons d\'obtenir une probabilité',
          items: [
            'La probabilité théorique (on dit aussi **a priori**) se calcule **sans** rien expérimenter, à partir d\'un modèle. ' +
              'Le plus souvent, ce modèle suppose des issues équiprobables (point [[#equiprobabilite]]). La ' +
              'probabilité expérimentale (ou fréquentielle, ou **a posteriori**) fait l\'inverse. Tu répètes l\'expérience ' +
              'un très grand nombre de fois. La **fréquence** de l\'événement, c\'est le nombre de ' +
              'fois où il arrive, divisé par le nombre d\'essais. Elle se stabilise autour d\'une ' +
              'valeur : c\'est cette valeur que tu retiens comme probabilité.',
          ],
        },
        {
          kind: 'para',
          text: R`Voici un exemple. Pour une pièce bien équilibrée, la probabilité a priori de « pile » vaut $\dfrac{1}{2}$. Dans une classe, 26 élèves lancent chacun une pièce 10 fois. On additionne les « pile » élève après élève. Puis on calcule la fréquence de « pile » après 10, 20, 30… lancers. La valeur où elle se stabilise est la probabilité a posteriori de « pile ».`,
        },
        {
          kind: 'featureTable',
          headers: ['Lancers', 'Piles', 'Fréquence', 'Lancers', 'Piles', 'Fréquence'],
          rows: [
            ['10', '7', '0,700', '140', '69', '0,493'],
            ['20', '11', '0,550', '150', '73', '0,487'],
            ['30', '15', '0,500', '160', '75', '0,469'],
            ['40', '23', '0,575', '170', '81', '0,476'],
            ['50', '28', '0,560', '180', '85', '0,472'],
            ['60', '34', '0,567', '190', '90', '0,474'],
            ['70', '39', '0,557', '200', '97', '0,485'],
            ['80', '44', '0,550', '210', '105', '0,500'],
            ['90', '47', '0,522', '220', '110', '0,500'],
            ['100', '49', '0,490', '230', '112', '0,487'],
            ['110', '55', '0,500', '240', '119', '0,496'],
            ['120', '61', '0,508', '250', '125', '0,500'],
            ['130', '66', '0,508', '260', '131', '0,504'],
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'frequencyStabilization',
            frequencies: [
              0.7, 0.55, 0.5, 0.575, 0.56, 0.567, 0.557, 0.55, 0.522, 0.49, 0.5, 0.508, 0.508,
              0.493, 0.487, 0.469, 0.476, 0.472, 0.474, 0.485, 0.5, 0.5, 0.487, 0.496, 0.5, 0.504,
            ],
            step: 10,
            target: { value: 0.5, label: '0,5' },
            yMin: 0.3,
            yMax: 0.75,
            xTicks: [50, 100, 150, 200, 250],
            xAxisLabel: 'nombre de répétitions',
            yAxisLabel: 'fréquence',
            caption:
              '26 élèves répètent chacun 10 fois « lancer une pièce ». La fréquence cumulée de ' +
              '« pile » oscille de moins en moins et se stabilise près de 0,5.',
          },
        },
        {
          kind: 'astuce',
          label: 'Les deux méthodes doivent converger',
          text:
            'Prends une pièce ou un dé bien équilibrés. La probabilité théorique ($\\dfrac{1}{2}$, $\\dfrac{1}{6}$, …) et ' +
            'la probabilité expérimentale se rapprochent alors de la même valeur. La probabilité ' +
            'expérimentale, c\'est celle qu\'on mesure en répétant l\'expérience. C\'est même comme ' +
            'ça qu\'on repère un dé ou une pièce truqués. Leur fréquence observée ne se stabilise ' +
            '**pas** autour de la valeur théorique attendue.',
        },
        {
          kind: 'definition',
          label: 'Loi des grands nombres et fluctuation',
          items: [
            'Plus on répète l\'expérience, plus la fréquence observée a de chances d\'être proche ' +
              'de la probabilité. C\'est la **loi des grands nombres**, démontrée par Jacob ' +
              'Bernoulli (point [[#probabilitesproblemes]]). Mais la fréquence ne tombe jamais pile sur la probabilité : ' +
              'elle **fluctue** (elle change) d\'une série d\'essais à l\'autre.',
            'Cette fluctuation diminue lentement. L\'écart typique entre la fréquence et la ' +
              'probabilité est proportionnel à $\\frac{1}{\\sqrt{n}}$. Ici, $n$ est le nombre ' +
              'd\'essais. Pour diviser cet écart par 2, il faut 4 fois plus d\'essais. Pour le ' +
              'diviser par 10, il en faut 100 fois plus. Un petit écart sur 10 000 lancers est donc ' +
              'bien plus inquiétant que le même écart sur 60 lancers.',
          ],
        },
        {
          kind: 'exemple',
          badge: 'ce dé est-il truqué ?',
          formula:
            'On lance un dé 600 fois et on obtient 130 fois le 6. Règle de décision : on calcule ' +
            'l\'écart relatif $\\frac{|f-p|}{p}$ entre une fréquence $f$ et une probabilité $p$. ' +
            'L\'écart est significatif (trop grand pour être dû au hasard) quand il dépasse un ' +
            'seuil. Ce seuil vaut 50 % pour moins de 100 essais et 25 % de 100 à 400 essais. Il ' +
            'vaut 18 % de 401 à 1 000 essais, et 12 % au-delà.',
          steps: [
            { tag: 'modèle', text: 'Dé équilibré : $p = \\frac{1}{6}$.' },
            { tag: 'fréquence', text: '$f = \\frac{130}{600} = \\frac{13}{60} \\approx 0{,}217$.' },
            {
              tag: 'écart relatif',
              text:
                '$\\frac{|f-p|}{p} = \\frac{\\frac{13}{60}-\\frac{10}{60}}{\\frac{10}{60}} = ' +
                '\\frac{3}{10} = 30\\,\\%$, supérieur au seuil de 18 % pour 600 essais.',
            },
          ],
          result: {
            tag: 'conclusion',
            text:
              'L\'écart est significatif : ce dé est très probablement truqué. Avec 13 fois le 6 ' +
              'sur seulement 60 lancers, la fréquence est exactement la même. L\'écart relatif vaut ' +
              'encore 30 %, mais il reste sous le seuil de 50 %. On ne peut rien conclure : la ' +
              'fluctuation suffit à l\'expliquer.',
          },
        },
        {
          kind: 'atelier',
          tag: 'stabilisation-frequences-widget',
          label: 'Manipule toi-même : la fréquence se stabilise',
          caption:
            'Lance une pièce, un dé ou un dé mystère par paquets de 10, 100 ou 1 000 ' +
            'lancers. Superpose jusqu\'à 5 séries : au début, elles s\'écartent beaucoup. ' +
            'Puis l\'entonnoir se resserre autour de la probabilité. Le bandeau calcule ' +
            'l\'écart relatif et le compare au seuil, qui baisse avec le nombre de lancers. ' +
            'Démasque le dé mystère pour vérifier ta conclusion.',
        },
        {
          kind: 'application',
          titre: 'Pourquoi la météo annonce « 70 % de chances de pluie »',
          image: {
            src: '/images/application/meteo-radar.jpg',
            alt: 'Station météorologique avec pluviomètre et radar Doppler',
            caption:
              'Pluviomètre et radar Doppler à un bureau du National Weather Service (États-Unis) — ' +
              'le type de données historiques utilisées pour calculer une probabilité de pluie. ' +
              'Photo : Famartin, CC BY-SA 4.0, via Wikimedia Commons.',
          },
          illustrations: [
            {
              kind: 'frequencyStabilization',
              frequencies: [0.85, 0.65, 0.75, 0.68, 0.73, 0.69, 0.71, 0.7, 0.705, 0.698],
              step: 20,
              target: { value: 0.7, label: '70 %' },
              yMin: 0.5,
              yMax: 0.95,
              xAxisLabel: 'journées historiques comparées',
              yAxisLabel: 'fréquence de pluie',
              caption: 'La fréquence de pluie observée sur des journées passées comparables, relevée tous les 20 jours, se stabilise près de 70 %. C\'est exactement le principe de stabilisation étudié plus haut.',
            },
            {
              kind: 'complementBar',
              headline: '100 journées historiques comparables',
              parts: [
                { fraction: 0.7, label: 'il a plu (70 jours)', tone: 'accent' },
                { fraction: 0.3, label: 'pas de pluie (30 jours)', tone: 'faint' },
              ],
              footer: '0,70 + 0,30 = 1',
              caption: 'Le « 70 % » annoncé est vraiment ce comptage. C\'est la fréquence de pluie parmi les journées passées qui ressemblaient à celle de demain.',
            },
          ],
          text:
            'Un bulletin météo annonce « 70 % de chances de pluie demain ». Ce chiffre n\'est ' +
            'presque jamais une probabilité théorique, calculée avec des issues équiprobables. Il ' +
            'n\'y a pas de « cas favorables » à compter pour la pluie ! C\'est une probabilité ' +
            '**expérimentale** (fréquentielle), exactement comme celle de ce point. Les services ' +
            'météo cherchent, dans leurs énormes bases de données, toutes les journées passées ' +
            'semblables à demain. Semblables veut dire : même pression, même humidité, même ' +
            'température, mêmes vents. Puis ils calculent la **fréquence** des journées où il a ' +
            'vraiment plu. Plus la base de données est grande et les comparaisons précises, plus ' +
            'cette fréquence s\'approche de la vraie probabilité. C\'est exactement la ' +
            'stabilisation de la fréquence que tu viens de voir. Aujourd\'hui, ce chiffre vient ' +
            'aussi souvent d\'une **prévision d\'ensemble**. On lance le modèle météo une ' +
            'cinquantaine de fois, avec des conditions de départ très légèrement différentes. Si ' +
            '35 des 50 simulations donnent de la pluie, on annonce ' +
            '$\\dfrac{35}{50} = 70\\,\\%$. C\'est encore une fréquence, mais calculée sur des simulations.',
          domaines: ['Météorologie', 'Statistique'],
        },
        {
          kind: 'historique',
          titre: 'Quételet : des fréquences qui ne bougent presque pas',
          text: R`Au 19e siècle, le Belge **Adolphe Quételet** (1796–1874) fonde l'Observatoire de Bruxelles. Il rassemble aussi des milliers de relevés sur la population : tailles, naissances, mariages, crimes. Chaque cas est imprévisible. Pourtant, ces fréquences changent très peu d'une année à l'autre. C'est la stabilisation des fréquences de ce point, observée sur tout un pays. En 1835, il en tire un livre où il décrit « l'homme moyen ». On lui doit aussi l'indice de masse corporelle, encore utilisé par les médecins.`,
          image: {
            src: '/images/historique/quetelet.jpg',
            alt: 'Portrait d’Adolphe Quételet',
            caption: 'Lambert Adolphe Jacques Quételet (1796–1874), photographie d’époque.',
          },
        },
        {
          kind: 'entrainement',
          title: 'Fréquence et probabilité',
          generatorId: '6gen75',
          description: [
            'Confronte un modèle à des données simulées : dé équilibré ou truqué, somme de deux dés. ' +
              'Puis un objet sans modèle connu d\'avance : sa probabilité ne peut qu\'être estimée par une fréquence.',
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 75. Fréquence et probabilité »',
        },
      ],
    },
    {
      id: 'proprietes',
      number: 4,
      title: 'Les propriétés d’une probabilité',
      kicker: '0 ≤ P(A) ≤ 1 ; P(Ā) = 1 − P(A) ; P(A ∪ B) = P(A) + P(B) − P(A ∩ B)',
      titreCourt: 'Propriétés',
      partie: 'Calculer une probabilité',
      essentiel: [
        R`Pour tout événement $A$ : $0 \leq P(A) \leq 1$, $P(\emptyset) = 0$, $P(\Omega) = 1$ et $P(\bar{A}) = 1 - P(A)$.`,
        R`$P(A \cup B) = P(A) + P(B) - P(A \cap B)$ : tu **retires** l'intersection. Sinon, elle est comptée deux fois.`,
        R`Si $A$ et $B$ sont incompatibles, $P(A \cap B) = 0$ et $P(A \cup B) = P(A) + P(B)$.`,
      ],
      enTroisPhrases: [
        R`Une probabilité est toujours comprise entre 0 et 1.`,
        R`$P(A \cup B) = P(A) + P(B) - P(A \cap B)$ : on **retire** l'intersection, comptée deux fois.`,
        R`Le contraire se calcule par $P(\bar{A}) = 1 - P(A)$.`,
      ],
      cartes: [
        { question: 'Sur 40 personnes, $n(A)=18$, $n(B)=15$, $n(A \\cap B)=6$ : que vaut $P(A \\cup B)$ ?', reponse: '$\\frac{18}{40} + \\frac{15}{40} - \\frac{6}{40} = \\frac{27}{40}$.' },
        { question: R`On sait que $P(A) = 0{,}35$. Que vaut $P(\bar{A})$ ?`, reponse: R`$1 - 0{,}35 = 0{,}65$.` },
        { question: R`$A$ et $B$ sont incompatibles, $P(A) = 0{,}2$ et $P(B) = 0{,}5$. Que vaut $P(A \cup B)$ ?`, reponse: R`$P(A \cap B) = 0$, donc $P(A \cup B) = 0{,}2 + 0{,}5 = 0{,}7$.` },
      ],
      origineCartes: ['probabilitesensembles:1', null, null],
      origineBlocs: ['probabilitesensembles:6', null, null, 'probabilitesensembles:27', 'probabilitesensembles:28', 'probabilitesensembles:29', 'probabilitesensembles:30', 'probabilitesensembles:31', 'probabilitesensembles:32', null],
      blocks: [
        {
          kind: 'definition',
          label: 'Définition — probabilité',
          items: [
            '$P(A)$ mesure la chance que $A$ se réalise : $0 \\leq P(A) \\leq 1$. On a ' +
              '$P(\\Omega)=1$ (certitude), $P(\\emptyset)=0$ (impossibilité) et ' +
              '$P(\\bar{A})=1-P(A)$ (contraire). Parfois, tous les résultats ont la même chance de ' +
              'sortir : on parle d\'**équiprobabilité** (point [[#equiprobabilite]]). Les cas favorables sont les issues qui ' +
              'réalisent l\'événement. Alors, c\'est simple : ' +
              '$P(A) = \\dfrac{\\text{nombre de cas favorables}}{\\text{nombre de cas possibles}}$.',
          ],
        },
        {
          kind: 'para',
          text: R`Une probabilité se comporte comme une fréquence en statistique. Le tableau met les deux côte à côte, pour deux événements $A$ et $B$ d'une même expérience aléatoire.`,
        },
        {
          kind: 'featureTable',
          headers: ['Fréquences (statistique)', 'Probabilités'],
          rows: [
            [R`La fréquence d'une valeur est comprise entre 0 % et 100 %.`, R`La probabilité d'un événement élémentaire est comprise entre 0 et 1.`],
            [R`La fréquence d'un groupe de valeurs est la somme de leurs fréquences.`, R`La probabilité de $A$ est la somme des probabilités des événements élémentaires qui forment $A$. Donc $0 \leq P(A) \leq 1$.`],
            [R`Toutes les fréquences ensemble font 100 %.`, R`Les probabilités de tous les événements élémentaires ensemble font 1.`],
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'vennDiagram',
            labelA: 'A',
            labelB: 'B',
            mode: 'counts',
            counts: { aOnly: '12', both: '6', bOnly: '9', neither: '13' },
            caption: 'Groupe de 40 personnes, $n(A)$=18, $n(B)$=15, $n(A \\cap B)$=6 : les 4 régions se partagent les 40 personnes sans chevauchement.',
          },
        },
        {
          kind: 'definition',
          label: 'Union, intersection, inclusion-exclusion',
          items: ['$P(A \\cup B) = P(A) + P(B) - P(A \\cap B)$'],
        },
        {
          kind: 'para',
          text:
            'Tu additionnes les deux probabilités, puis tu **retires** l\'intersection. Sinon, elle ' +
            'est comptée deux fois : une fois dans $P(A)$, une fois dans $P(B)$. C\'est la formule ' +
            'd\'inclusion-exclusion. Cas particulier : $A$ et $B$ sont parfois **incompatibles**. ' +
            'Ils ne peuvent pas se produire ensemble : $P(A \\cap B)=0$. La formule devient alors ' +
            'la loi de la somme : $P(A \\cup B)=P(A)+P(B)$.',
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — pourquoi retirer l\'intersection',
          blocks: [
            {
              kind: 'para',
              text:
                'Tout élément de $A$ est soit dans $B$, soit pas : $A = (A \\cap \\bar{B}) \\cup ' +
                '(A \\cap B)$. Les deux morceaux n\'ont aucun élément commun : on dit que cette union ' +
                'est disjointe. Pour une union disjointe, les probabilités s\'additionnent. Donc ' +
                '$P(A) = P(A \\cap \\bar{B}) + P(A \\cap B)$.',
            },
            {
              kind: 'para',
              text:
                'De la même façon, $P(B) = P(\\bar{A} \\cap B) + P(A \\cap B)$. Et ' +
                '$A \\cup B = (A \\cap \\bar{B}) \\cup (\\bar{A} \\cap B) \\cup (A \\cap B)$ : ' +
                'trois morceaux disjoints. Donc $P(A \\cup B) = P(A \\cap \\bar{B})+P(\\bar{A} \\cap B)+P(A \\cap B)$.',
            },
            {
              kind: 'para',
              text:
                'Ajoutons les deux premières égalités : $P(A)+P(B) = [P(A \\cap \\bar{B})+P(A ' +
                '\\cap B)] + [P(\\bar{A} \\cap B)+P(A \\cap B)]$. Le terme $P(A \\cap B)$ ' +
                'apparaît deux fois. Il faut donc le retirer une fois pour retrouver ' +
                'exactement $P(A \\cup B)$.',
            },
          ],
        },
        {
          kind: 'exemple',
          badge: 'inclusion-exclusion sur 40 personnes',
          formula: 'Dans un groupe de 40 personnes, $n(A)$=18, $n(B)$=15, $n(A \\cap B)$=6 :',
          steps: [],
          result: { tag: 'résultat', text: '$P(A \\cup B) = \\frac{18}{40} + \\frac{15}{40} - \\frac{6}{40} = \\frac{27}{40}$' },
        },
        {
          kind: 'piege',
          text:
            'Additionner $P(A)+P(B)$ **sans** retirer $P(A \\cap B)$ donne $\\dfrac{33}{40}$ ici : c\'est **faux** ! Les 6 ' +
            'personnes de l\'intersection sont comptées deux fois. La bonne valeur reste $\\dfrac{27}{40}$.',
        },
        {
          kind: 'historique',
          titre: 'Kolmogorov : trois règles pour tout le calcul des probabilités',
          text: R`Pendant près de trois siècles, on calcule des probabilités sans définition commune. En 1933, le mathématicien russe **Andreï Kolmogorov** (1903–1987) publie un petit livre qui change tout. Il part de trois règles seulement, appelées des **axiomes**. Une probabilité n'est jamais négative : $P(A) \geq 0$. L'événement certain a la probabilité 1 : $P(\Omega) = 1$. Et si $A \cap B = \emptyset$, alors $P(A \cup B) = P(A) + P(B)$. Toutes les propriétés de ce point en découlent. Par exemple, $A$ et $\bar{A}$ sont incompatibles et remplissent $\Omega$, donc $P(A) + P(\bar{A}) = 1$.`,
        },
      ],
    },
    {
      id: 'equiprobabilite',
      number: 5,
      title: 'Équiprobabilité : cas favorables sur cas possibles',
      kicker: 'résultats équiprobables : P(A) = favorables / possibles',
      titreCourt: 'Équiprobabilité',
      partie: 'Calculer une probabilité',
      essentiel: [
        R`Des résultats sont **équiprobables** s'ils ont tous la même probabilité : $\dfrac{1}{n}$ chacun pour $n$ résultats.`,
        R`En situation d'**équiprobabilité** : $P(A) = \dfrac{\text{nombre de cas favorables}}{\text{nombre de cas possibles}}$. Vérifie-la toujours avant de compter.`,
        R`Pour un point choisi au hasard dans une figure, on compare des aires : $P(A) = \dfrac{\text{aire favorable}}{\text{aire totale}}$.`,
      ],
      enTroisPhrases: [
        R`Équiprobable veut dire : tous les résultats ont la même chance.`,
        R`Alors la probabilité vaut cas favorables sur cas possibles.`,
        R`Les 11 sommes de deux dés ne sont pas équiprobables : vérifie avant de compter.`,
      ],
      cartes: [
        { question: 'Au lancer de 2 dés, les 11 sommes de 2 à 12 sont-elles équiprobables ?', reponse: 'Non : 2 ne s\'obtient que par (1;1), $\\frac{1}{36}$ ; 9 s\'obtient de 4 façons, $\\frac{4}{36}$.' },
        { question: R`On tire une carte d'un jeu de 52. Quelle est la probabilité de tirer une figure ?`, reponse: R`12 figures sur 52 cartes équiprobables : $\dfrac{12}{52} = \dfrac{3}{13}$.` },
        { question: R`Quand a-t-on le droit d'écrire « cas favorables sur cas possibles » ?`, reponse: R`Seulement si tous les résultats possibles sont équiprobables.` },
      ],
      origineCartes: ['probabilitesensembles:0', null, null],
      origineBlocs: [null, null, 'probabilitesensembles:7', 'probabilitesensembles:8', 'probabilitesensembles:9', 'probabilitesensembles:10', 'probabilitesensembles:19', 'probabilitesensembles:20', 'probabilitesensembles:21', 'probabilitesensembles:22', 'probabilitesensembles:23', 'probabilitesensembles:24', null, 'probabilitesensembles:55'],
      blocks: [
        {
          kind: 'definition',
          label: 'Résultats équiprobables',
          items: [
            R`Deux événements sont **équiprobables** quand ils ont la même probabilité.`,
            R`Une expérience a $n$ résultats possibles. Ses événements élémentaires sont équiprobables quand chacun a la probabilité $\dfrac{1}{n}$. La somme de ces $n$ probabilités vaut bien 1.`,
            R`Une pièce non truquée donne pile ou face avec la probabilité $\dfrac{1}{2}$ chacun. Un dé bien équilibré donne chaque face avec la probabilité $\dfrac{1}{6}$.`,
            R`Dans ce cas, et seulement dans ce cas : $P(A) = \dfrac{\text{nombre de cas favorables}}{\text{nombre de cas possibles}}$. Les cas favorables sont les résultats qui réalisent $A$.`,
          ],
        },
        {
          kind: 'exemple',
          badge: 'un dé : au plus 2, ou un nombre premier',
          formula: R`On lance un dé bien équilibré. Calcule la probabilité de $A$ « obtenir au plus 2 », puis celle de $B$ « obtenir un nombre premier ».`,
          steps: [
            { tag: 'cas possibles', text: R`Les 6 faces sont équiprobables : $\Omega = \{1\,;2\,;3\,;4\,;5\,;6\}$ compte 6 cas possibles.` },
            { tag: 'événement A', text: R`$A = \{1\,;2\}$ : 2 cas favorables, donc $P(A) = \dfrac{2}{6} = \dfrac{1}{3}$.` },
            { tag: 'événement B', text: R`Les nombres premiers jusqu'à 6 sont 2, 3 et 5 : $B = \{2\,;3\,;5\}$, donc $P(B) = \dfrac{3}{6} = \dfrac{1}{2}$.` },
          ],
          result: { tag: 'contrôle', text: R`Par les événements élémentaires : $P(B) = \dfrac{1}{6} + \dfrac{1}{6} + \dfrac{1}{6} = \dfrac{3}{6}$. On retrouve le même résultat.` },
        },
        {
          kind: 'piege',
          label: "Piège classique — vérifier l'équiprobabilité avant de compter",
          text:
            'Au lancer de 2 dés, $\\Omega=\\{2,3,\\ldots,12\\}$ : ce sont les 11 sommes possibles. ' +
            'Mais ces 11 résultats **ne sont pas** équiprobables ! Un total de 2 ne s\'obtient que par ' +
            '(1;1) : une seule façon sur 36. Un total de 9 s\'obtient par (3;6), (4;5), (5;4), ' +
            '(6;3) : 4 façons. $P$(total=9) $= \\frac{4}{36}$ est donc **plus grande** que ' +
            '$P$(total=2) $= \\frac{1}{36}$. Et aucune des deux ne vaut $\\frac{1}{11}$. La formule ' +
            '« favorables / possibles » n\'est valable **que** si les résultats sont équiprobables. ' +
            'Vérifie-le toujours avant de compter.',
        },
        {
          kind: 'historique',
          titre: 'Des jeux de dés qui ont fondé toute une science',
          text:
            'Vers 1620, des joueurs de Florence posent une question à **Galilée**. Avec 3 dés, les ' +
            'sommes 9 et 10 s\'écrivent chacune de 6 façons, sans tenir compte de l\'ordre. Pourtant, ' +
            'le 10 sort plus souvent. Galilée compte les 216 triplets **ordonnés** (1er, 2e, 3e ' +
            'dé) : 25 donnent 9, 27 donnent 10. C\'est exactement le piège ci-dessus : les ' +
            'décompositions ne sont pas équiprobables. En 1654, le chevalier de Méré, un joueur ' +
            'passionné, pose deux questions à **Blaise Pascal**. Première question : il gagne en ' +
            'pariant sur « au moins un 6 en 4 lancers d\'un dé ». Il croit que « au moins un double ' +
            'six en 24 lancers de deux dés » revient au même. Pourquoi perd-il à ce pari-là (réponse ' +
            'au point [[#probabilitesproblemes]]) ? Deuxième question : comment partager de façon juste la mise d\'une partie ' +
            'arrêtée avant la fin (le « problème des partis ») ? Pascal en discute par lettres avec ' +
            '**Pierre de Fermat**. Leurs lettres de 1654 sont vues aujourd\'hui comme la naissance ' +
            'de la théorie des probabilités, comme une vraie science mathématique. Leur idée ' +
            'centrale : compter avec soin **toutes** les issues équiprobables, sans en oublier ' +
            'ni en compter une deux fois.',
          image: {
            src: '/images/historique/pascal.jpg',
            alt: 'Portrait de Blaise Pascal',
            caption: 'Blaise Pascal (1623–1662), portrait conservé au château de Versailles.',
          },
        },
        {
          kind: 'para',
          text:
            'Voici le comptage de Galilée, avec les 216 triplets ordonnés de 3 dés équilibrés. Entre parenthèses, le nombre d\'ordres possibles pour chaque décomposition :',
        },
        {
          kind: 'featureTable',
          headers: ['Somme', 'Décompositions (triplets ordonnés)', 'Probabilité'],
          rows: [
            ['9', '1+2+6 (6), 1+3+5 (6), 1+4+4 (3), 2+2+5 (3), 2+3+4 (6), 3+3+3 (1) : 25 triplets', '$\\frac{25}{216} \\approx 0{,}116$'],
            ['10', '1+3+6 (6), 1+4+5 (6), 2+2+6 (3), 2+3+5 (6), 2+4+4 (3), 3+3+4 (3) : 27 triplets', { text: '$\\frac{27}{216} = 0{,}125$', tone: 'good' }],
          ],
        },
        { kind: 'subheading', text: 'Probabilités géométriques : des aires au lieu de cas' },
        {
          kind: 'definition',
          label: 'Probabilité géométrique',
          items: [
            'Parfois, le résultat d\'une expérience est un **point choisi au hasard** dans une figure. ' +
              'Deux zones de même aire ont alors la même chance de contenir le point. On ne peut plus ' +
              'compter les cas : il y en a une infinité. On compare alors des aires : ' +
              '$P(A)=\\dfrac{\\text{aire de la zone favorable}}{\\text{aire totale}}$.',
            'Sur un segment, on compare des longueurs. Si $M$ est choisi au hasard sur $[AB]$, la ' +
              'probabilité que $M$ tombe dans une partie de $[AB]$ vaut ' +
              '$\\dfrac{\\text{longueur de cette partie}}{AB}$. C\'est la même idée que « favorables / ' +
              'possibles » : l\'aire (ou la longueur) remplace le nombre de cas.',
          ],
        },
        {
          kind: 'illustrationGroup',
          items: [
            {
              kind: 'vectorPlane',
              xMin: -6,
              xMax: 6,
              yMin: -5.625,
              yMax: 5.625,
              showAxes: false,
              regions: [{ ring: { cx: 0, cy: 0, rOuter: 5, rInner: 3 }, tone: 'accent' }],
              circles: [
                { cx: 0, cy: 0, r: 5, tone: 'accent' },
                { cx: 0, cy: 0, r: 3, tone: 'accent' },
              ],
              vectors: [
                { from: { x: 0, y: 0 }, to: { x: 5, y: 0 }, tone: 'ink', arrow: false },
                { from: { x: 0, y: 0 }, to: { x: -1.5, y: 2.598 }, tone: 'ink', arrow: false },
              ],
              points: [
                { x: 0, y: 0, tone: 'ink' },
                { x: 4, y: 0, label: '5 cm', tone: 'ink', labelPos: 'above', node: false },
                { x: -0.75, y: 1.3, label: '3 cm', tone: 'ink', labelPos: 'left', node: false },
              ],
              caption: 'Cible de rayon 5 cm : la couronne colorée, entre les cercles de rayons 3 cm et 5 cm, est la zone favorable.',
            },
            {
              kind: 'vectorPlane',
              xMin: -10,
              xMax: 70,
              yMin: -10,
              yMax: 65,
              regions: [{ polygon: [{ x: 0, y: 0 }, { x: 15, y: 0 }, { x: 60, y: 45 }, { x: 60, y: 60 }, { x: 45, y: 60 }, { x: 0, y: 15 }], tone: 'good' }],
              vectors: [
                { from: { x: 0, y: 60 }, to: { x: 60, y: 60 }, tone: 'ink', arrow: false },
                { from: { x: 60, y: 0 }, to: { x: 60, y: 60 }, tone: 'ink', arrow: false },
                { from: { x: 15, y: 0 }, to: { x: 60, y: 45 }, tone: 'good', arrow: false },
                { from: { x: 0, y: 15 }, to: { x: 45, y: 60 }, tone: 'good', arrow: false },
              ],
              points: [
                { x: 15, y: 0, label: '15', tone: 'ink', labelPos: 'below' },
                { x: 60, y: 0, label: '60', tone: 'ink', labelPos: 'below' },
                { x: 0, y: 15, label: '15', tone: 'ink', labelPos: 'left' },
                { x: 0, y: 60, label: '60', tone: 'ink', labelPos: 'left' },
              ],
              caption: 'Arrivées d\'Anna ($x$) et de Ben ($y$), en minutes après 12 h. Ils se rencontrent dans la bande verte $|x-y|\\le 15$. Hors de la bande restent deux triangles.',
            },
          ],
        },
        {
          kind: 'exemple',
          badge: 'fléchette sur une cible',
          formula:
            'Une fléchette atteint toujours une cible circulaire de rayon 5 cm. Chaque point de la ' +
            'cible a la même chance d\'être atteint. Quelle est la probabilité qu\'elle tombe dans la ' +
            'couronne entre les cercles de rayons 3 cm et 5 cm ?',
          steps: [
            { tag: 'aire totale', text: '$\\pi \\times 5^2 = 25\\pi\\ \\text{cm}^2$' },
            { tag: 'aire favorable', text: '$\\pi \\times 5^2 - \\pi \\times 3^2 = 25\\pi - 9\\pi = 16\\pi\\ \\text{cm}^2$' },
            { tag: 'quotient', text: '$P = \\dfrac{16\\pi}{25\\pi} = \\dfrac{16}{25}$' },
          ],
          result: { tag: 'résultat', text: '$P = \\dfrac{16}{25} = 0{,}64$ : le $\\pi$ se simplifie, mais les rayons restent au carré.' },
        },
        {
          kind: 'piege',
          text:
            'Comparer des **rayons** au lieu d\'aires : $\\dfrac{5-3}{5}=\\dfrac{2}{5}$ est faux ici. Doubler le rayon ' +
            'multiplie l\'aire par 4. Une probabilité géométrique se calcule toujours avec les aires (les longueurs au carré).',
        },
        {
          kind: 'exemple',
          badge: 'rendez-vous entre 12 h et 13 h',
          formula:
            'Anna et Ben arrivent chacun à un instant choisi au hasard entre 12 h et 13 h, indépendamment l\'un de ' +
            'l\'autre. Chacun attend l\'autre 15 minutes avant de partir. Quelle est la probabilité qu\'ils se rencontrent ?',
          steps: [
            {
              tag: 'modèle',
              text:
                'On note $x$ et $y$ leurs instants d\'arrivée, en minutes après 12 h. Le point $(x\\,;y)$ est choisi au ' +
                'hasard dans un carré de côté 60, d\'aire $60^2=3600$. Ils se rencontrent quand $|x-y|\\le 15$ : c\'est la bande ' +
                'autour de la diagonale.',
            },
            { tag: 'aire défavorable', text: 'Hors de la bande, il y a deux triangles rectangles isocèles de côtés $60-15=45$ : $2\\times\\dfrac{45\\times 45}{2}=2025$.' },
            { tag: 'contraire', text: '$P(\\text{pas de rencontre})=\\dfrac{2025}{3600}=\\dfrac{9}{16}$' },
          ],
          result: { tag: 'résultat', text: '$P(\\text{rencontre})=1-\\dfrac{9}{16}=\\dfrac{7}{16}\\approx 0{,}44$' },
        },
        {
          kind: 'historique',
          titre: 'De Huygens à Laplace : la règle des cas favorables',
          text: R`En 1657, le Néerlandais **Christiaan Huygens** publie le premier livre imprimé sur les jeux de hasard. Il y reprend les idées échangées par Pascal et Fermat trois ans plus tôt. Plus d'un siècle et demi après, le Français **Pierre-Simon de Laplace** (1749–1827) écrit clairement la règle de ce point. Dans ses livres de 1812 et de 1814, la probabilité est le nombre de cas favorables divisé par le nombre de cas possibles. Il ajoute une condition : tous les cas doivent être « également possibles ». C'est exactement l'équiprobabilité.`,
          image: {
            src: '/images/historique/huygens.jpg',
            alt: 'Portrait de Christiaan Huygens',
            caption: 'Christiaan Huygens (1629–1695), portrait attribué à Caspar Netscher.',
          },
        },
        {
          kind: 'entrainement',
          title: 'Probabilités géométriques',
          generatorId: '6gen162',
          description: [
            'Point au hasard dans une figure : cible et couronne, carré et disque inscrit, rectangle et quart de disque, ' +
              'point sur un segment, rendez-vous. Probabilité = aire (ou longueur) favorable / aire totale, en valeur exacte.',
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 162. Probabilités géométriques »',
        },
      ],
    },
    {
      id: 'arbre-pondere',
      number: 6,
      title: 'Arbres pondérés : tirages avec ou sans remise',
      kicker: 'chemin → produit ; événement (plusieurs chemins) → somme',
      titreCourt: 'Arbres et tirages',
      partie: 'Modéliser et compter',
      // Redécoupage du 15/12/2026 (synthèses du manuel) : héritier principal de l'ancien point « tiragesarbres ».
      anciensIds: ['tiragesarbres'],
      essentiel: [
        'La probabilité d\'un **chemin**, c\'est le produit des probabilités des branches traversées. La probabilité d\'un **événement**, c\'est la somme des probabilités des chemins qui y mènent.',
        'Avec remise, les tirages successifs sont **indépendants**. Sans remise, l\'urne change après chaque tirage : le résultat du 1er tirage modifie les probabilités du 2e.',
      ],
      enTroisPhrases: [
        'Un arbre aide à calculer les probabilités de tirages successifs.',
        'On multiplie le long d\'un chemin, puis on additionne les chemins qui mènent à l\'événement.',
        'Sans remise, le premier tirage change les probabilités du deuxième.',
      ],
      cartes: [
        { question: 'Urne à 5 rouges et 3 bleues, 2 tirages **sans** remise : que vaut $P(RR)$ ?', reponse: '$\\frac{5}{8} \\times \\frac{4}{7} = \\frac{20}{56} = \\frac{5}{14}$.' },
        { question: 'Même urne, **avec** remise : que vaut $P(RR)$ ?', reponse: '$\\left(\\frac{5}{8}\\right)^2 = \\frac{25}{64}$ (indépendance).' },
        { question: R`Comment vérifier qu'un arbre pondéré est juste ?`, reponse: R`La somme des probabilités de tous ses chemins vaut 1.` },
      ],
      origineCartes: ['tiragesarbres:0', 'tiragesarbres:1', null],
      origineBlocs: ['tiragesarbres:0', 'tiragesarbres:1', 'tiragesarbres:2', 'tiragesarbres:3', null, 'tiragesarbres:5', 'tiragesarbres:6', 'tiragesarbres:7', 'tiragesarbres:8', 'tiragesarbres:9', 'tiragesarbres:10', 'tiragesarbres:11', 'tiragesarbres:12', 'tiragesarbres:29'],
      blocks: [
        { kind: 'video', title: 'Tirages, arbres et dénombrement — arbres pondérés, permutations, dérangements', youtubeId: 'XHiFlN4Onjc' },
        {
          kind: 'definition',
          label: 'Définition — arbre pondéré',
          items: [
            'Un arbre pondéré représente une suite d\'épreuves. Chaque branche porte la ' +
              'probabilité de passer d\'un nœud (un point de l\'arbre) au suivant. Un chemin va du ' +
              'départ de l\'arbre jusqu\'au bout. Deux règles suffisent pour lire l\'arbre. La ' +
              'probabilité d\'un **chemin**, c\'est le produit des probabilités des branches ' +
              'traversées. La probabilité d\'un **événement**, c\'est la somme des probabilités ' +
              'des chemins qui y mènent. C\'est la loi des probabilités totales (point [[#probabilites-totales-bayes]]).',
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'weightedTree',
            firstLevel: [
              { label: 'R', prob: '5⁄8' },
              { label: 'B', prob: '3⁄8' },
            ],
            secondLevel: [
              { fromFirst: 0, label: 'R', prob: '4⁄7', pathProb: '20⁄56' },
              { fromFirst: 0, label: 'B', prob: '3⁄7', pathProb: '15⁄56' },
              { fromFirst: 1, label: 'R', prob: '5⁄7', pathProb: '15⁄56' },
              { fromFirst: 1, label: 'B', prob: '2⁄7', pathProb: '6⁄56' },
            ],
            caption:
              'Urne à 5 boules rouges et 3 bleues (8 au total), 2 tirages successifs **sans** remise. La composition change après le 1er tirage.',
          },
        },
        {
          kind: 'piege',
          text:
            'La probabilité d\'un **chemin** s\'obtient en **multipliant** les probabilités des ' +
            'branches, jamais en les additionnant ! C\'est l\'inverse pour la probabilité d\'un ' +
            '**événement** (plusieurs chemins) : elle s\'obtient en **additionnant**.',
        },
        {
          kind: 'para',
          text: R`Pourquoi multiplie-t-on le long d'un chemin ? La 2e branche porte une probabilité « sachant » le résultat de la 1re. La démonstration est au point [[#probabilite-conditionnelle]], avec la loi du produit.`,
        },
        { kind: 'subheading', text: 'Avec ou sans remise : tout change' },
        {
          kind: 'methode',
          label: 'Méthode',
          items: [
            'Avec remise : l\'urne retrouve toujours sa composition de départ. Les tirages successifs sont **indépendants**.',
            'Sans remise : la composition change après chaque tirage. Les tirages successifs ne sont ' +
              '**pas** indépendants : le résultat du 1er tirage modifie les probabilités du 2e.',
          ],
        },
        {
          kind: 'exemple',
          badge: 'deux rouges, avec ou sans remise',
          formula: '',
          steps: [
            { tag: 'avec remise', text: '$P(RR) = (5/8)^2 = 25/64$ (indépendance)' },
            { tag: 'sans remise', text: '$P(RR) = (5/8) \\times (4/7) = 5/14$ : au 2e tirage, il ne reste que 7 boules, dont 4 rouges' },
          ],
          result: { tag: '', text: '' },
        },
        {
          kind: 'piege',
          text:
            'Au second tirage **sans** remise, tu gardes la même probabilité $\\dfrac{5}{8}$, comme si ' +
            'de rien n\'était ? C\'est l\'erreur la plus fréquente de ce point ! La bonne valeur, ' +
            '$\\dfrac{4}{7}$, se lit directement sur la 2e branche de l\'arbre.',
        },
        {
          kind: 'methode',
          label: '« Exactement une rouge » — combiner deux chemins',
          items: [
            'Deux chemins de l\'arbre mènent à « exactement une rouge » : $RB$ et $BR$. Sans ' +
              'remise : $P$(exactement 1 rouge) = $P(RB)+P(BR) = \\frac{5}{8} \\times \\frac{3}{7} + ' +
              '\\frac{3}{8} \\times \\frac{5}{7} = \\frac{15}{56}+\\frac{15}{56} = \\frac{15}{28}$.',
            'Et par le complément (1 moins la probabilité du contraire, ici « deux bleues ») : ' +
              '$P$(au moins 1 rouge) = $1-P(BB) = 1-6/56 = 25/28$.',
          ],
        },
        {
          kind: 'astuce',
          label: 'Vérifier que les chemins couvrent tout',
          text:
            'La somme des probabilités de **tous** les chemins d\'un arbre vaut toujours 1. Ici, ' +
            'sans remise : $\\dfrac{20}{56}+\\dfrac{15}{56}+\\dfrac{15}{56}+\\dfrac{6}{56}=1$. C\'est un excellent moyen de repérer une erreur ' +
            'de calcul avant de répondre !',
        },
        {
          kind: 'atelier',
          tag: 'arbre-tirages-widget',
          label: 'Manipule toi-même : l\'arbre des tirages',
          caption:
            'Règle la composition de l\'urne, choisis avec ou sans remise, 2 ou 3 tirages : ' +
            'l\'arbre pondéré se reconstruit. Choisis un événement : ses chemins s\'allument ' +
            'et leurs probabilités s\'additionnent sous l\'arbre. Le réglage de départ (5 ' +
            'rouges, 3 bleues, sans remise) reproduit l\'exemple ci-dessus. Passe en « avec ' +
            'remise » : les branches du 2e tirage redeviennent identiques.',
        },
        {
          kind: 'application',
          titre: 'Contrôler la qualité d\'une production sans tout casser',
          image: {
            src: '/images/application/production-ampoules.jpg',
            alt: 'Chaîne de production d\'ampoules électriques en usine',
            caption:
              'Chaîne de production d\'ampoules électriques, usines Luma, vers 1960 — ' +
              'exactement le type de production où un test destructif empêche de tout vérifier. ' +
              'Photo : Arbeiderbevegelsens arkiv og bibliotek, CC BY 3.0, via Wikimedia Commons.',
          },
          illustrations: [
            {
              kind: 'weightedTree',
              firstLevel: [
                { label: 'D', prob: '2⁄20' },
                { label: 'B', prob: '18⁄20' },
              ],
              secondLevel: [
                { fromFirst: 0, label: 'D', prob: '1⁄19', pathProb: '2⁄380' },
                { fromFirst: 0, label: 'B', prob: '18⁄19', pathProb: '36⁄380' },
                { fromFirst: 1, label: 'D', prob: '2⁄19', pathProb: '36⁄380' },
                { fromFirst: 1, label: 'B', prob: '17⁄19', pathProb: '306⁄380', highlight: true },
              ],
              caption: 'Lot de 20 pièces (2 défectueuses D, 18 bonnes B) : on prend un échantillon de 2 pièces **sans** remise. Le chemin BB (en évidence) donne $P(\\text{0 défectueuse})=\\dfrac{306}{380} \\approx 80{,}5\\,\\%$.',
            },
            {
              kind: 'complementBar',
              headline: 'Un lot qui contient 2 pièces défectueuses sur 20',
              parts: [
                { fraction: 306 / 380, label: 'accepté quand même', tone: 'accent' },
                { fraction: 74 / 380, label: 'rejeté', tone: 'faint' },
              ],
              footer: '≈80,5 % + ≈19,5 % = 1',
              caption: 'Règle : le lot est accepté si l\'échantillon de 2 pièces ne contient aucune pièce défectueuse. Ce mauvais lot passe donc le contrôle environ 4 fois sur 5. C\'est le risque d\'accepter un lot défectueux. On le réduit en prélevant un échantillon plus grand.',
            },
          ],
          text:
            'Une usine ne peut pas tester **tous** les produits qu\'elle fabrique. Certains tests ' +
            'détruisent le produit : on fait éclater une ampoule pour vérifier sa résistance, par ' +
            'exemple. Tester toute la production reviendrait à ne plus rien avoir à vendre ! Les ' +
            'ingénieurs qualité prélèvent donc un échantillon dans un lot, **sans** remise, ' +
            'exactement comme les tirages de ce point. Ils appliquent une règle de décision fixée ' +
            'à l\'avance. Ici, le lot est **accepté si l\'échantillon de 2 pièces ne contient aucune ' +
            'pièce défectueuse**, rejeté sinon. L\'arbre permet alors d\'évaluer le risque de cette ' +
            'règle. Un lot qui contient 2 pièces défectueuses sur 20 est quand même accepté avec ' +
            'une probabilité de $\\frac{306}{380} \\approx 80{,}5\\,\\%$. Le contrôle laisse ' +
            'passer ce mauvais lot 4 fois sur 5 ! Avec un échantillon de 4 pièces, ce risque ' +
            'tombe à $\\frac{18}{20} \\times \\frac{17}{19} \\times \\frac{16}{18} \\times ' +
            '\\frac{15}{17} = \\frac{240}{380} \\approx 63\\,\\%$. Choisir la taille de ' +
            'l\'échantillon, c\'est choisir le risque qu\'on accepte de courir.',
          domaines: ['Industrie', 'Contrôle qualité'],
        },
        {
          kind: 'entrainement',
          title: 'Tirages, arbres et dénombrement',
          generatorId: '6gen31',
          description: ['Arbres avec ou sans remise, diagrammes cartésiens, permutations et dérangements.'],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 31. Tirages, arbres et dénombrement »',
        },
      ],
    },
    {
      id: 'venn-tableau',
      number: 7,
      title: 'Venn, diagramme cartésien et tableau à double entrée',
      kicker: 'compter les cas : Venn à trois ensembles, grille des issues, tableau',
      titreCourt: 'Venn, grille, tableau',
      partie: 'Modéliser et compter',
      essentiel: [
        R`Un **diagramme de Venn** à trois ensembles se remplit du centre vers l'extérieur : le centre, les zones « deux seulement », puis « un seul ».`,
        R`Le **diagramme cartésien** de deux dés montre les 36 issues équiprobables : il suffit de compter les points qui conviennent.`,
        R`Dans un **tableau à double entrée**, les cases manquantes se trouvent par soustraction. La case « ni $A$ ni $B$ » vaut $1 - P(A \cup B)$, jamais $1 - P(A) - P(B)$.`,
      ],
      enTroisPhrases: [
        R`Venn, grille et tableau servent à compter les cas d'une expérience.`,
        R`On remplit un diagramme de Venn du centre vers l'extérieur.`,
        R`La case « ni $A$ ni $B$ » vaut $1 - P(A \cup B)$, jamais $1 - P(A) - P(B)$.`,
      ],
      cartes: [
        { question: 'Avec deux dés, que vaut $P(\\text{somme}=5)$ ?', reponse: '4 couples sur 36 : (1;4), (2;3), (3;2), (4;1), donc $\\frac{4}{36} = \\frac{1}{9}$.' },
        { question: R`Sur 40 personnes, $n(A) = 18$, $n(B) = 15$ et $n(A \cap B) = 6$. Combien ne sont ni dans $A$ ni dans $B$ ?`, reponse: R`$40 - (18 + 15 - 6) = 40 - 27 = 13$.` },
        { question: R`Diagramme de Venn à trois ensembles : par quelle zone commence-t-on ?`, reponse: R`Par le centre $A \cap B \cap C$. Puis les zones « deux seulement », « un seul », et enfin l'extérieur.` },
      ],
      origineCartes: ['tiragesarbres:2', null, null],
      origineBlocs: [null, 'probabilitesensembles:33', 'probabilitesensembles:34', 'probabilitesensembles:35', null, 'tiragesarbres:13', 'tiragesarbres:14', 'tiragesarbres:15', 'tiragesarbres:16', 'tiragesarbres:17', 'tiragesarbres:18', 'probabilitesensembles:36', 'probabilitesensembles:37', 'probabilitesensembles:38', 'probabilitesensembles:39', 'probabilitesensembles:40', 'independancebayes:17', 'independancebayes:18', null, null, 'probabilitesensembles:53'],
      blocks: [
        {
          kind: 'para',
          text: R`Pour compter les cas d'une expérience, on a plusieurs outils. Le premier est l'arbre (point [[#arbre-pondere]]). Ce point présente les trois autres : le diagramme de Venn, le diagramme cartésien et le tableau à double entrée. On choisit celui qui colle le mieux à l'énoncé.`,
        },
        { kind: 'subheading', text: 'Trois ensembles : du centre vers l\'extérieur' },
        {
          kind: 'methode',
          label: 'Méthode — remplir un diagramme de Venn à trois ensembles',
          items: [
            'On part du **centre** : $n(A \\cap B \\cap C)$, en général donné.',
            'Puis les trois zones « **deux seulement** ». Chaque intersection donnée contient le centre, donc ' +
              '$n(A \\cap B \\cap \\overline{C})=n(A \\cap B)-n(A \\cap B \\cap C)$. De même pour les deux autres.',
            'Puis les trois zones « **un seul** ». De $n(A)$, on retire les trois autres zones de $A$ : ' +
              'ses deux zones « deux seulement » et le centre. De même pour $B$ et $C$.',
            'Enfin l\'**extérieur** : l\'effectif total (le nombre total de personnes) moins la somme des ' +
              'sept zones des disques. On vérifie avec ' +
              '$n(A \\cup B \\cup C)=n(A)+n(B)+n(C)-n(A \\cap B)-n(A \\cap C)-n(B \\cap C)+n(A \\cap B \\cap C)$.',
          ],
        },
        {
          kind: 'exemple',
          badge: 'trois langues sur 60 élèves',
          formula:
            'Sur 60 élèves, $n(A)$=30, $n(B)$=24, $n(C)$=20, $n(A \\cap B)$=10, $n(A \\cap C)$=8, $n(B \\cap C)$=6 et ' +
            '$n(A \\cap B \\cap C)$=3 :',
          steps: [
            { tag: 'centre', text: '$n(A \\cap B \\cap C)=3$.' },
            { tag: 'deux seulement', text: '$10-3=7$ (A et B), $8-3=5$ (A et C), $6-3=3$ (B et C).' },
            { tag: 'un seul', text: '$30-7-5-3=15$ (A), $24-7-3-3=11$ (B), $20-5-3-3=9$ (C).' },
            { tag: 'extérieur', text: '$15+11+9+7+5+3+3=53$ élèves étudient au moins une langue, donc $60-53=7$ n\'en étudient aucune.' },
          ],
          result: { tag: 'résultat', text: '$P(\\text{exactement une langue})=\\frac{15+11+9}{60}=\\frac{35}{60}=\\frac{7}{12}$' },
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'vectorPlane',
            xMin: -8,
            xMax: 8,
            yMin: -7.5,
            yMax: 7.5,
            showAxes: false,
            circles: [
              { cx: -1.7, cy: 1.2, r: 3.4, tone: 'accent' },
              { cx: 1.7, cy: 1.2, r: 3.4, tone: 'good' },
              { cx: 0, cy: -1.7, r: 3.4, tone: 'faint' },
            ],
            vectors: [
              { from: { x: -7.4, y: -6.9 }, to: { x: 7.4, y: -6.9 }, tone: 'ink', arrow: false },
              { from: { x: 7.4, y: -6.9 }, to: { x: 7.4, y: 6.9 }, tone: 'ink', arrow: false },
              { from: { x: 7.4, y: 6.9 }, to: { x: -7.4, y: 6.9 }, tone: 'ink', arrow: false },
              { from: { x: -7.4, y: 6.9 }, to: { x: -7.4, y: -6.9 }, tone: 'ink', arrow: false },
            ],
            points: [
              { x: -5.6, y: 4.8, label: 'A', tone: 'accent', labelPos: 'above', node: false },
              { x: 5.6, y: 4.8, label: 'B', tone: 'good', labelPos: 'above', node: false },
              { x: 3.9, y: -5.4, label: 'C', tone: 'ink', labelPos: 'right', node: false },
              { x: -3.3, y: 2.0, label: '15', tone: 'ink', labelPos: 'above', node: false },
              { x: 3.3, y: 2.0, label: '11', tone: 'ink', labelPos: 'above', node: false },
              { x: 0, y: -3.9, label: '9', tone: 'ink', labelPos: 'above', node: false },
              { x: 0, y: 2.2, label: '7', tone: 'ink', labelPos: 'above', node: false },
              { x: -2.2, y: -1.4, label: '5', tone: 'ink', labelPos: 'above', node: false },
              { x: 2.2, y: -1.4, label: '3', tone: 'ink', labelPos: 'above', node: false },
              { x: 0, y: 0.1, label: '3', tone: 'ink', labelPos: 'above', node: false },
              { x: -6.2, y: -6.3, label: '7', tone: 'ink', labelPos: 'above', node: false },
            ],
            caption: R`Les 60 élèves de l'exemple. Chaque nombre est l'effectif d'une zone : 3 au centre, 7, 5 et 3 dans les zones « deux seulement », 15, 11 et 9 dans les zones « un seul ». Les 7 élèves hors des trois disques n'étudient aucune langue.`,
          },
        },
        { kind: 'subheading', text: 'Une autre façon de dénombrer : le diagramme cartésien' },
        {
          kind: 'methode',
          label: 'Méthode',
          items: [
            'Une expérience combine parfois 2 tirages **indépendants** à résultats numériques (2 dés, ' +
              'par exemple). Tu peux alors représenter les $n \\times m$ issues comme des points ' +
              'd\'une grille. Le résultat du 1er tirage est en abscisse, celui du 2e en ordonnée. ' +
              'Cette grille s\'appelle un diagramme cartésien. Chaque point de la grille est une ' +
              'issue équiprobable. Il suffit alors de **compter** les points qui vérifient la ' +
              'condition cherchée.',
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'outcomeGrid',
            xMax: 6,
            yMax: 6,
            xAxisLabel: '1er dé',
            yAxisLabel: '2e dé',
            highlighted: [
              { x: 1, y: 4 },
              { x: 2, y: 3 },
              { x: 3, y: 2 },
              { x: 4, y: 1 },
            ],
            caption: 'Les 36 issues du lancer de 2 dés à 6 faces. Les 4 points en évidence sont ceux dont la somme vaut 5.',
          },
        },
        {
          kind: 'exemple',
          badge: 'somme 5 avec deux dés',
          formula: '',
          steps: [],
          result: {
            tag: 'résultat',
            text:
              'Sur les 36 couples équiprobables, exactement 4 donnent une somme de 5 : (1;4), ' +
              '(2;3), (3;2), (4;1). D\'où $P(\\text{somme}=5) = \\dfrac{4}{36} = \\dfrac{1}{9}$.',
          },
        },
        {
          kind: 'exemple',
          badge: 'deux cartes sans remise : la grille perd sa diagonale',
          formula:
            'On tire l\'une après l\'autre, sans remise, 2 cartes parmi 6 cartes numérotées de 1 à 6. ' +
            'Le même nombre ne peut plus sortir deux fois. Les 6 cases de la diagonale de la ' +
            'grille, (1;1), (2;2), …, (6;6), disparaissent. Il reste $6 \\times 5 = 30$ ' +
            'couples équiprobables.',
          steps: [
            {
              tag: 'somme 7',
              text:
                'Les 6 couples (1;6), (2;5), (3;4), (4;3), (5;2), (6;1) sont tous hors de la ' +
                'diagonale. $P$(somme=7) $= \\frac{6}{30} = \\frac{1}{5}$, contre ' +
                '$\\frac{6}{36} = \\frac{1}{6}$ avec deux dés.',
            },
            {
              tag: 'somme 8',
              text:
                'Avec deux dés, 5 couples donnent 8 : (2;6), (3;5), (4;4), (5;3), (6;2). Sans ' +
                'remise, (4;4) est impossible : $P$(somme=8) $= \\frac{4}{30} = \\frac{2}{15}$, ' +
                'contre $\\frac{5}{36}$ avec deux dés.',
            },
          ],
          result: { tag: '', text: '' },
        },
        {
          kind: 'atelier',
          tag: 'deux-des-widget',
          label: 'Manipule toi-même : la grille des 36 issues',
          caption:
            'Choisis un événement (somme, produit, plus grand des deux, écart, au moins un ' +
            '6) : ses cases s\'allument. La probabilité se lit directement en cases sur ' +
            '36. L\'histogramme montre que les 11 sommes ne sont pas équiprobables. Le mode ' +
            '« trois dés » refait le calcul de Galilée : 25 façons d\'obtenir 9 contre 27 ' +
            'pour 10, sur 216.',
        },
        { kind: 'subheading', text: 'Tableau à double entrée et complémentaire' },
        {
          kind: 'methode',
          label: 'Méthode — remplir les 4 cases',
          items: [
            'Tu connais $n(A)$, $n(B)$, $n(A \\cap B)$ et le total $N$. Les 4 régions se ' +
              'trouvent alors par soustraction : $n(A \\cap \\bar{B})=n(A)-n(A \\cap B)$, ' +
              '$n(\\bar{A} \\cap B)=n(B)-n(A \\cap B)$, $n(\\bar{A} \\cap \\bar{B})=N-n(A \\cup B)$.',
            'Avec l\'exemple des 40 personnes (point [[#proprietes]]) : $n(A \\cap \\bar{B})$=12, $n(\\bar{A} \\cap B)$=9, ' +
              '$n(A \\cap B)$=6, $n(\\bar{A} \\cap \\bar{B})$=40−27=13. La somme des 4 cases, ' +
              '12+9+6+13=40, retombe bien sur le total. Le tableau à double entrée range ces 9 valeurs ' +
              'd\'un coup. Il a une ligne pour chaque cas de A et une colonne pour chaque cas de B. ' +
              '4 viennent directement de l\'énoncé (6, 15, 18, 40) et restent en noir. Les 5 autres ' +
              'se trouvent par soustraction : elles sont mises en évidence.',
          ],
        },
        {
          kind: 'featureTable',
          headers: ['', 'B', 'B̄', 'Total'],
          rows: [
            ['A', '6', { text: '12', tone: 'good' }, '18'],
            ['Ā', { text: '9', tone: 'good' }, { text: '13', tone: 'good' }, { text: '22', tone: 'good' }],
            ['Total', '15', { text: '25', tone: 'good' }, '40'],
          ],
        },
        {
          kind: 'piege',
          text:
            'La case « ni $A$ ni $B$ » vaut $1-P(A \\cup B)$, **jamais** $1-P(A)-P(B)$. Cette ' +
            'dernière formule oublie que $A$ et $B$ se chevauchent ! Ici : $1-\\dfrac{27}{40}=\\dfrac{13}{40}$, pas ' +
            '$1-\\dfrac{18}{40}-\\dfrac{15}{40}=\\dfrac{7}{40}$.',
        },
        {
          kind: 'atelier',
          tag: 'venn-double-entree-widget',
          label: 'Manipule toi-même : les deux pièges du tableau',
          caption:
            'Fais glisser n(A), n(B) et n(A∩B), sur N=40 personnes comme l\'exemple. Le ' +
            'tableau à double entrée se remplit en direct. Le calcul correct et le calcul ' +
            'fautif s\'affichent côte à côte, pour les deux pièges du tableau.',
        },
        {
          kind: 'exemple',
          badge: 'école de musique : lecture dans un tableau',
          formula:
            'Une école propose piano et guitare. Elle compte 60 inscrits, dont 38 filles, et ' +
            'chaque élève suit un seul instrument. Le professeur de guitare a 28 élèves, dont 15 ' +
            'garçons. Le tableau à double entrée se remplit avec ces 4 valeurs de l\'énoncé (60, ' +
            '38, 28, 15), laissées en noir. Les 5 autres cases, mises en évidence, se trouvent ' +
            'par soustraction.',
          steps: [],
          result: { tag: '', text: '' },
        },
        {
          kind: 'featureTable',
          headers: ['', 'Piano', 'Guitare', 'Total'],
          rows: [
            ['Garçons', { text: '7', tone: 'good' }, '15', { text: '22', tone: 'good' }],
            ['Filles', { text: '25', tone: 'good' }, { text: '13', tone: 'good' }, '38'],
            ['Total', { text: '32', tone: 'good' }, '28', '60'],
          ],
        },
        {
          kind: 'para',
          text: R`Les probabilités se lisent ensuite dans les cases. On choisit un élève au hasard. La probabilité que ce soit une fille qui apprend le piano vaut $\dfrac{25}{60} = \dfrac{5}{12}$.`,
        },
        {
          kind: 'attention',
          label: 'Des lignes et des colonnes qui ne se chevauchent pas',
          text: R`Un tableau à double entrée ne marche que si les événements d'une même ligne d'en-tête sont incompatibles. Ici, chaque élève suit un seul instrument : « piano » et « guitare » ne se chevauchent pas. Il en va de même pour « garçon » et « fille ». Sinon, un élève serait compté dans deux cases, et les totaux seraient faux.`,
        },
        {
          kind: 'entrainement',
          title: 'Probabilités et ensembles',
          generatorId: '6gen30',
          description: ['Combine union, intersection, complémentaire et tableau à double entrée sur des situations variées.'],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 30. Probabilités et ensembles »',
        },
      ],
    },
    {
      id: 'denombrement',
      number: 8,
      title: 'Dénombrer : permutations et dérangements',
      kicker: 'n! rangements ; dérangement : aucun objet à sa place, D(4) = 9',
      titreCourt: 'Permutations et dérangements',
      partie: 'Modéliser et compter',
      essentiel: [
        'Le nombre de façons de ranger $n$ objets distincts vaut $n! = n \\times (n-1) \\times \\ldots \\times 1$. Un dérangement est une permutation où **aucun** objet ne reste à sa place de départ, et $D(n) \\neq n!$.',
        R`La probabilité qu'aucun objet ne soit à sa place vaut $\dfrac{D(n)}{n!}$ : $\dfrac{9}{24} = \dfrac{3}{8}$ pour 4 lettres.`,
      ],
      enTroisPhrases: [
        R`Une permutation est une façon de ranger $n$ objets : il y en a $n!$.`,
        R`Un dérangement est une permutation où aucun objet ne reste à sa place.`,
        R`Avec 4 lettres, il y a $D(4) = 9$ dérangements sur $4! = 24$ rangements.`,
      ],
      cartes: [
        { question: '4 lettres dans 4 enveloppes au hasard : probabilité qu\'aucune ne soit bien placée ?', reponse: '$\\dfrac{D(4)}{4!} = \\dfrac{9}{24} = \\dfrac{3}{8}$.' },
        { question: R`De combien de façons peut-on ranger 5 livres différents sur une étagère ?`, reponse: R`$5! = 5 \times 4 \times 3 \times 2 \times 1 = 120$.` },
        { question: R`Pourquoi « exactement 3 lettres sur 4 bien placées » est-il impossible ?`, reponse: R`Si 3 lettres sont bien placées, la 4e l'est forcément aussi.` },
      ],
      origineCartes: ['tiragesarbres:3', null, null],
      utilise: [
        { cible: '6e-6h/fonctions-exponentielles#deriver-exponentielle', poids: 'utile', rappel: 'Le nombre $e \\approx 2{,}718$ est la base de l\'exponentielle $e^x$.' },
      ],
      origineBlocs: ['tiragesarbres:19', 'tiragesarbres:20', 'tiragesarbres:21', 'tiragesarbres:22', 'tiragesarbres:23', 'tiragesarbres:24', 'tiragesarbres:25', 'tiragesarbres:26', 'tiragesarbres:27', 'tiragesarbres:28'],
      blocks: [
        { kind: 'subheading', text: 'Dénombrement — permutations et dérangements' },
        {
          kind: 'intuition',
          label: "D'où vient le n! ?",
          text:
            'Range 4 objets dans 4 cases. Tu as 4 choix pour la 1re case. Puis il en reste 3 ' +
            'pour la 2e (un objet est déjà casé), puis 2, puis 1 seul. Au total : ' +
            '$4 \\times 3 \\times 2 \\times 1=24$ façons. C\'est exactement $4!$ (on lit ' +
            '« factorielle 4 »). Le nombre de choix baisse de 1 à chaque case remplie.',
        },
        {
          kind: 'definition',
          label: 'Définition',
          items: [
            'Le nombre de façons de ranger $n$ objets distincts (une **permutation**) vaut ' +
              '$n! = n \\times (n-1) \\times \\ldots \\times 1$ : c\'est la factorielle. Un dérangement, ' +
              'c\'est une permutation où **aucun** objet ne reste à sa place de départ. Leur nombre se ' +
              'note $D(n)$. Et $D(n) \\neq n!$ : par exemple $D(4)=9$, très différent de $4!=24$.',
          ],
        },
        {
          kind: 'methode',
          label: 'Compter les dérangements',
          items: [
            'Avec 2 objets, une seule façon : les échanger, $D(2) = 1$. Avec 3 objets, on écrit ' +
              'chaque rangement comme la liste des objets placés en positions 1, 2, 3. Seuls ' +
              '231 et 312 ne laissent aucun objet à sa place : $D(3) = 2$.',
            'Avec 4 objets, les 9 dérangements de 1234 sont : 2143, 2341, 2413, 3142, 3412, ' +
              '3421, 4123, 4312, 4321. Vérifie : dans chacun, le chiffre en position $i$ n\'est ' +
              'jamais $i$.',
            'Au-delà, on utilise la relation $D(n) = (n-1)\\left(D(n-1) + D(n-2)\\right)$ : ' +
              '$D(4) = 3 \\times (2+1) = 9$, $D(5) = 4 \\times (9+2) = 44$, ' +
              '$D(6) = 5 \\times (44+9) = 265$.',
          ],
        },
        {
          kind: 'exemple',
          badge: '4 lettres, 4 enveloppes : dérangements',
          formula: '',
          steps: [
            { tag: 'total', text: '$4!=24$ répartitions possibles au total' },
            { tag: 'tout correct', text: 'une seule est **entièrement** correcte, donc $P(\\text{tout correct})=\\dfrac{1}{24}$' },
            { tag: 'aucune correcte', text: '$P = D(4)/4! = 9/24 = 3/8$' },
            {
              tag: 'exactement 2 correctes',
              text:
                'on énumère les paires de lettres bien placées : {1;2}, {1;3}, {1;4}, ' +
                '{2;3}, {2;4}, {3;4}, soit 6 paires. Les 2 lettres restantes doivent alors former ' +
                'un dérangement entre elles ($D(2)$=1 façon) : $P=(6 \\times 1)/24=1/4$',
            },
          ],
          result: { tag: '', text: '' },
        },
        {
          kind: 'piege',
          text:
            '« Exactement 3 lettres sur 4 à la bonne place », c\'est **impossible** (probabilité ' +
            'nulle) ! Si 3 lettres sont bien placées, la 4e l\'est forcément aussi. Il ne reste ' +
            'qu\'une seule enveloppe pour une seule lettre.',
        },
        {
          kind: 'para',
          text:
            'Voici les 24 répartitions des 4 lettres, classées selon le nombre de lettres bien placées. ' +
            'Pour exactement 1 lettre bien placée : 4 choix de cette lettre. Puis les 3 autres ' +
            'forment un dérangement : $4 \\times D(3) = 8$ façons.',
        },
        {
          kind: 'featureTable',
          headers: ['Lettres bien placées', 'Nombre de répartitions', 'Probabilité'],
          rows: [
            ['0', '9', '$\\frac{9}{24}=\\frac{3}{8}$'],
            ['1', '8', '$\\frac{8}{24}=\\frac{1}{3}$'],
            ['2', '6', '$\\frac{6}{24}=\\frac{1}{4}$'],
            ['3', { text: '0', tone: 'bad' }, '$0$'],
            ['4', '1', '$\\frac{1}{24}$'],
            ['Total', '24', '$1$'],
          ],
        },
        {
          kind: 'astuce',
          label: 'Pour aller plus loin — le retour du nombre e',
          text:
            'La probabilité qu\'aucune lettre ne soit bien placée vaut $\\frac{D(n)}{n!}$. Elle vaut ' +
            '$\\frac{1}{2} = 0{,}5$ pour 2 lettres, $\\frac{2}{6} \\approx 0{,}333$ pour 3, ' +
            '$\\frac{9}{24} = 0{,}375$ pour 4, $\\frac{44}{120} \\approx 0{,}367$ pour 5 et ' +
            '$\\frac{265}{720} \\approx 0{,}368$ pour 6. Elle se stabilise vers ' +
            '$\\frac{1}{e} \\approx 0{,}368$, où $e$ est le nombre du chapitre sur les ' +
            'exponentielles. On mélange 6 lettres, ou les manteaux de 1 000 invités au vestiaire ? ' +
            'La probabilité que personne ne récupère le sien reste d\'environ 37 %.',
        },
        {
          kind: 'atelier',
          tag: 'derangements-widget',
          label: 'Manipule toi-même : lettres et enveloppes',
          caption:
            'Mélange n lettres dans leurs enveloppes, puis simule 1 000 répartitions. La ' +
            'fréquence observée de chaque nombre de lettres bien placées rejoint la ' +
            'probabilité exacte. Fais grandir n : la probabilité qu\'aucune lettre ne soit ' +
            'bien placée se stabilise presque aussitôt près de $\\dfrac{1}{e} \\approx 0{,}368$. Pour $n = 4$, ' +
            'affiche les 9 dérangements.',
        },
      ],
    },
    {
      id: 'probabilite-conditionnelle',
      number: 9,
      title: 'Probabilité conditionnelle et loi du produit',
      kicker: 'P(A|B) = P(A ∩ B) / P(B) ; P(A ∩ B) = P(A) × P(B|A)',
      titreCourt: 'Probabilité conditionnelle',
      partie: 'Conditionnement et indépendance',
      essentiel: [
        R`La probabilité de $A$ **sachant** $B$ : $P(A|B) = \dfrac{P(A \cap B)}{P(B)}$, avec $P(B) \neq 0$. En général, $P(A|B) \neq P(B|A)$.`,
        R`Dans un tableau, $P(A|B)$ se lit dans la seule ligne (ou colonne) de $B$ : la case $A \cap B$ divisée par le total de $B$.`,
        R`**Loi du produit** : $P(A \cap B) = P(A) \times P(B|A)$. C'est pourquoi on multiplie le long d'un chemin d'un arbre.`,
      ],
      enTroisPhrases: [
        R`Une information sur le résultat peut changer une probabilité.`,
        R`$P(A|B) = \dfrac{P(A \cap B)}{P(B)}$, et en général $P(A|B) \neq P(B|A)$.`,
        R`Le long d'un chemin d'arbre, on multiplie : $P(A \cap B) = P(A) \times P(B|A)$.`,
      ],
      cartes: [
        { question: 'Même groupe : que valent $P(A|B)$ et $P(B|A)$ ?', reponse: '$P(A|B) = \\frac{6}{15} = 0{,}4$ et $P(B|A) = \\frac{6}{18} = \\frac{1}{3}$ : même numérateur, pas le même dénominateur.' },
        { question: R`On tire une carte d'un jeu de 52. Probabilité du roi de cœur, sachant que la carte est un cœur ?`, reponse: R`$\dfrac{1}{13}$ : on ne choisit plus que parmi les 13 cœurs.` },
        { question: R`$P(A) = 0{,}5$ et $P(B|A) = 0{,}3$. Que vaut $P(A \cap B)$ ?`, reponse: R`Loi du produit : $0{,}5 \times 0{,}3 = 0{,}15$.` },
      ],
      origineCartes: ['probabilitesensembles:2', null, null],
      origineBlocs: ['probabilitesensembles:2', 'probabilitesensembles:41', null, 'probabilitesensembles:42', null, 'probabilitesensembles:43', 'independancebayes:16', null, 'independancebayes:19', null, null, null, 'tiragesarbres:4', 'independancebayes:25'],
      blocks: [
        { kind: 'video', title: 'Probabilités et ensembles (3/3) — probabilité conditionnelle et indépendance', youtubeId: '6xOx49Y-Clk' },
        {
          kind: 'intuition',
          label: 'Conditionner, c\'est zoomer',
          text:
            '$P(A|B)$, c\'est zoomer sur le seul monde où $B$ est déjà vrai. Tu oublies pour un ' +
            'moment tout le reste de $\\Omega$. Tu recalcules une part **à l\'intérieur** de $B$ ' +
            'seulement. C\'est exactement ce qui change entre $P(A)$ et $P(A|B)$ : le ' +
            'dénominateur passe du total $N$ au seul total de $B$.',
        },
        {
          kind: 'exemple',
          badge: 'le roi de cœur, sachant que la carte est un cœur',
          formula: R`On tire une carte au hasard dans un jeu bien mélangé de 52 cartes. Quelle est la probabilité d'obtenir le roi de cœur ? Et si l'on sait déjà que la carte tirée est un cœur ?`,
          steps: [
            { tag: 'sans information', text: R`Une seule carte sur les 52 convient : la probabilité vaut $\dfrac{1}{52}$.` },
            { tag: 'sachant « cœur »', text: R`On ne choisit plus que parmi les 13 cœurs, et un seul est le roi : la probabilité devient $\dfrac{1}{13}$.` },
          ],
          result: { tag: 'à retenir', text: R`Une information sur le résultat peut changer une probabilité. Ici, $\dfrac{1}{13}$ est la probabilité de « roi de cœur » sachant « cœur ».` },
        },
        {
          kind: 'methode',
          label: 'Probabilité conditionnelle',
          items: [
            'La probabilité de $A$ **sachant** $B$ se note $P(A|B)$. « Sachant » veut dire : tu ' +
              'sais déjà que $B$ est réalisé. Alors $P(A|B) = \\dfrac{P(A \\cap B)}{P(B)}$.',
            'Avec l\'exemple des 40 personnes (point [[#proprietes]]) : $P(A|B) = \\dfrac{6}{15} = 0{,}4$, alors que $P(B|A) = \\dfrac{6}{18} = \\dfrac{1}{3}$. Le ' +
              'numérateur est le même, mais pas le dénominateur !',
          ],
        },
        {
          kind: 'attention',
          label: '« A sachant B » n’est pas un événement',
          text: R`$A|B$ n'est pas un événement : ce n'est qu'un morceau de la notation $P(A|B)$. Ne parle donc jamais de « l'événement $A|B$ ». On dit « la probabilité de $A$ sachant $B$ ». Elle n'a de sens que si $P(B) \neq 0$.`,
        },
        {
          kind: 'piege',
          text:
            '$P(A|B) \\neq P(B|A)$ en général ! Confondre les deux sens, c\'est **l\'erreur** la ' +
            'plus fréquente de tout ce chapitre. Elle revient dans chaque point.',
        },
        {
          kind: 'rappel',
          label: 'Rappel — lire P(A|B) dans un tableau à double entrée',
          items: [
            '$P(A|B)$ se lit aussi directement dans un tableau à double entrée (point [[#venn-tableau]]). ' +
              'Regarde la **seule** ligne (ou colonne) de $B$. Divise l\'effectif de la case ' +
              '$A \\cap B$ par le **total** de cette ligne. Pas besoin de repasser par la formule ' +
              '$P(A \\cap B)/P(B)$. En effet, diviser le haut et le bas par le même effectif total ' +
              'ne change rien au résultat.',
          ],
        },
        {
          kind: 'featureTable',
          headers: ['', 'Piano', 'Guitare', 'Total'],
          rows: [
            ['Garçons', '7', '15', '22'],
            ['Filles', '25', '13', '38'],
            ['Total', '32', '28', '60'],
          ],
        },
        {
          kind: 'para',
          text:
            'Reprends l\'école de musique du point [[#venn-tableau]]. Soit $A$ « l\'élève étudie la guitare » et $B$ « l\'élève est un garçon ». On sait ' +
            'qu\'un élève étudie la guitare : tu restes dans la **seule** colonne « Guitare », de ' +
            'total 28. La probabilité qu\'il soit un garçon vaut $P(B|A) = \\dfrac{15}{28}$.',
        },
        {
          kind: 'definition',
          label: 'Loi du produit',
          items: [
            R`On multiplie par $P(B)$ les deux côtés de $P(A|B) = \dfrac{P(A \cap B)}{P(B)}$. On obtient $P(A \cap B) = P(B) \times P(A|B)$. De la même façon, $P(A \cap B) = P(A) \times P(B|A)$.`,
            R`Cette égalité s'appelle la **loi du produit**. Sur un arbre pondéré, les branches du 2e niveau portent des probabilités conditionnelles. La probabilité d'un chemin est donc le produit de ses branches.`,
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'weightedTree',
            firstLevel: [
              { label: 'garçon', prob: '22⁄60' },
              { label: 'fille', prob: '38⁄60' },
            ],
            secondLevel: [
              { fromFirst: 0, label: 'piano', prob: '7⁄22', pathProb: '7⁄60' },
              { fromFirst: 0, label: 'guitare', prob: '15⁄22', pathProb: '15⁄60', highlight: true },
              { fromFirst: 1, label: 'piano', prob: '25⁄38', pathProb: '25⁄60' },
              { fromFirst: 1, label: 'guitare', prob: '13⁄38', pathProb: '13⁄60' },
            ],
            caption: R`L'école de musique en arbre. Au 2e niveau, chaque branche porte une probabilité sachant le 1er niveau. Par exemple, $P(\text{guitare}|\text{garçon}) = \dfrac{15}{22}$.`,
          },
        },
        {
          kind: 'para',
          text: R`Le chemin « garçon, puis guitare » donne $\dfrac{22}{60} \times \dfrac{15}{22} = \dfrac{15}{60}$. C'est bien la case « garçon et guitare » du tableau, divisée par 60 : c'est la loi du produit, lue sur l'arbre. On peut aussi faire l'arbre dans l'autre ordre, l'instrument d'abord. Le chemin « guitare, puis garçon » donne $\dfrac{28}{60} \times \dfrac{15}{28} = \dfrac{15}{60}$ : la même probabilité.`,
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — pourquoi on multiplie le long d\'un chemin',
          blocks: [
            {
              kind: 'para',
              text:
                'Sur un arbre à deux étages, la 1re branche d\'un chemin porte $P(A)$. La 2e branche ' +
                'part du nœud $A$. Elle porte la probabilité de $B$ **sachant** que $A$ est déjà ' +
                'réalisé : $P(B|A)$, définie plus haut dans ce point. Par définition de la probabilité ' +
                'conditionnelle, $P(B|A) = \\dfrac{P(A \\cap B)}{P(A)}$. On multiplie les deux ' +
                'côtés de l\'égalité par $P(A)$ : $P(A \\cap B) = P(A) \\times P(B|A)$. La probabilité ' +
                'du chemin est bien le produit de ses deux branches.',
            },
            {
              kind: 'para',
              text:
                'Avec un 3e étage, on applique la même définition à $C$ sachant $A \\cap B$. Cela donne ' +
                '$P(A \\cap B \\cap C) = P(A \\cap B) \\times P(C|A \\cap B) = P(A) \\times P(B|A) ' +
                '\\times P(C|A \\cap B)$. Chaque étage ajoute un facteur, quelle que soit la ' +
                'profondeur de l\'arbre.',
            },
            {
              kind: 'para',
              text:
                'Contrôle par un comptage sur l\'urne du point [[#arbre-pondere]] (5 rouges, 3 bleues, sans remise). ' +
                'Il y a $8 \\times 7 = 56$ tirages ordonnés équiprobables. Parmi eux, $5 \\times 4 = 20$ ' +
                'donnent rouge puis rouge. Donc $P(RR) = \\dfrac{20}{56}$, exactement ' +
                '$\\dfrac{5}{8} \\times \\dfrac{4}{7}$ : le produit des deux branches.',
            },
            {
              kind: 'para',
              text:
                'Enfin, deux chemins différents se séparent forcément à un étage : ils sont ' +
                '**incompatibles**. La probabilité d\'un événement atteint par plusieurs chemins est donc ' +
                'la **somme** des probabilités de ces chemins. C\'est la seconde règle de lecture de l\'arbre.',
            },
          ],
        },
        {
          kind: 'entrainement',
          title: 'Arbre, tableau, effectifs',
          generatorId: '6gen74',
          description: [
            'Une même situation écrite de trois façons : pourcentages, arbre pondéré, tableau ' +
              'd\'effectifs. Puis P(B|A) et P(A|B) sur les mêmes données, et l\'indépendance vérifiée.',
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 74. Arbre, tableau, effectifs »',
        },
      ],
    },
    {
      id: 'independance',
      number: 10,
      title: 'Événements indépendants',
      kicker: 'P(A ∩ B) = P(A) × P(B) ; incompatibles ≠ indépendants',
      titreCourt: 'Indépendance',
      partie: 'Conditionnement et indépendance',
      essentiel: [
        R`$A$ et $B$ sont **indépendants** si $P(A \cap B) = P(A) \times P(B)$. Quand $P(B) > 0$, cela revient à $P(A|B) = P(A)$.`,
        R`L'indépendance se vérifie par un calcul, jamais à l'intuition.`,
        R`Deux événements incompatibles, de probabilités non nulles, ne sont **jamais** indépendants : $P(A \cap B) = 0$ alors que $P(A) \times P(B) > 0$.`,
      ],
      enTroisPhrases: [
        R`Indépendants : savoir que l'un est réalisé ne change pas la probabilité de l'autre.`,
        R`On le vérifie en comparant $P(A \cap B)$ et $P(A) \times P(B)$.`,
        R`Incompatibles et indépendants sont deux notions bien différentes.`,
      ],
      cartes: [
        { question: 'Deux événements incompatibles, de probabilités non nulles, peuvent-ils être indépendants ?', reponse: 'Jamais : $P(A \\cap B) = 0$ alors que $P(A) \\times P(B) > 0$.' },
        { question: R`$P(A) = 0{,}4$, $P(B) = 0{,}5$ et $P(A \cap B) = 0{,}2$. $A$ et $B$ sont-ils indépendants ?`, reponse: R`Oui : $0{,}4 \times 0{,}5 = 0{,}2 = P(A \cap B)$.` },
        { question: R`Deux tirages successifs avec remise sont-ils indépendants ?`, reponse: R`Oui : l'urne est la même au 2e tirage, donc $P(B|A) = P(B)$.` },
      ],
      origineCartes: ['probabilitesensembles:3', null, null],
      origineBlocs: ['probabilitesensembles:44', 'probabilitesensembles:45', 'probabilitesensembles:46', 'probabilitesensembles:47', 'probabilitesensembles:48', 'probabilitesensembles:49', 'probabilitesensembles:50', 'probabilitesensembles:51', 'probabilitesensembles:52', 'independancebayes:20', 'independancebayes:21', null, 'independancebayes:26'],
      blocks: [
        { kind: 'subheading', text: 'Indépendance' },
        {
          kind: 'intuition',
          label: 'B ne change pas la proportion de A',
          text:
            'Dans un jeu de 52 cartes, les cœurs font $\\frac{13}{52} = \\frac{1}{4}$ du ' +
            'jeu. Zoome maintenant sur les seules figures (12 cartes) : 3 sont des cœurs, soit ' +
            'encore $\\frac{3}{12} = \\frac{1}{4}$. Savoir que la carte est une figure ne change ' +
            '**pas** la part de cœurs. C\'est exactement ça, l\'indépendance. Zoomer sur $B$ ' +
            '(conditionner par $B$) laisse la probabilité de $A$ inchangée : $P(A|B) = P(A)$. ' +
            'En multipliant par $P(B)$, on obtient la forme pratique $P(A \\cap B) = P(A) \\times P(B)$.',
        },
        {
          kind: 'definition',
          label: 'Définition — événements indépendants',
          items: [
            '$A$ et $B$ sont indépendants si $P(A \\cap B) = P(A) \\times P(B)$. Quand ' +
              '$P(B) > 0$, c\'est la même chose que $P(A|B) = P(A)$ : savoir que $B$ est réalisé ne ' +
              'change pas la probabilité de $A$.',
            'Dans l\'exemple des 40 personnes (point [[#proprietes]]) : $P(A) \\times P(B)$ = 0,45×0,375 = 0,16875. ' +
              'C\'est différent de $P(A \\cap B)$=0,15. Donc $A$ et $B$ ne sont **pas** indépendants ici.',
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — les trois écritures de l\'indépendance sont équivalentes',
          blocks: [
            {
              kind: 'para',
              text:
                'Supposons $P(B) > 0$ et $P(A|B) = P(A)$. Par définition de la probabilité ' +
                'conditionnelle, $\\dfrac{P(A \\cap B)}{P(B)} = P(A)$. On multiplie les deux côtés ' +
                'de l\'égalité par $P(B)$ : $P(A \\cap B) = P(A) \\times P(B)$. Dans l\'autre sens, si ' +
                '$P(A \\cap B) = P(A) \\times P(B)$, diviser par $P(B) > 0$ redonne $P(A|B) = P(A)$.',
            },
            {
              kind: 'para',
              text:
                'Faisons le même calcul avec $P(A) > 0$, en isolant cette fois $P(B|A)$. On voit que ' +
                '$P(A \\cap B)=P(A) \\times P(B)$ revient aussi à $P(B|A)=P(B)$. Les trois ' +
                'égalités $P(A|B)=P(A)$, $P(A \\cap B)=P(A) \\times P(B)$ et $P(B|A)=P(B)$ disent ' +
                'donc la même chose, dès que $P(A)$ et $P(B)$ ne sont pas nulles. N\'importe laquelle ' +
                'peut servir à vérifier l\'indépendance. C\'est la 2e forme qui sert de ' +
                '**définition**. Elle garde un sens même quand $P(A)$ ou $P(B)$ vaut 0. Les deux ' +
                'autres demanderaient alors une division par 0, impossible.',
            },
          ],
        },
        {
          kind: 'exemple',
          badge: 'jeu de 52 cartes : cœur et figure',
          formula:
            '$A$ = « tirer un cœur » ($P(A)=\\dfrac{13}{52}$), $B$ = « tirer une figure » ($P(B)=\\dfrac{12}{52}$). ' +
            'Il y a exactement 3 figures de cœur, donc $P(A \\cap B)=\\dfrac{3}{52}$.',
          steps: [{ tag: 'test d\'indépendance', text: '$P(A) \\times P(B) = \\frac{13}{52} \\times \\frac{12}{52} = \\frac{3}{52} = P(A \\cap B)$' }],
          result: { tag: 'résultat', text: '$A$ et $B$ **sont** indépendants. Seul le calcul le confirme, jamais l\'intuition.' },
        },
        {
          kind: 'piege',
          label: 'Piège classique — incompatibilité ≠ indépendance',
          text:
            'Deux événements **incompatibles** ne peuvent jamais se produire ensemble : ' +
            '$A \\cap B=\\emptyset$. S\'ils ont des probabilités non nulles, ils ne sont **jamais** ' +
            'indépendants ! En effet, $P(A \\cap B)$=0 alors que $P(A) \\times P(B)>0$ : l\'égalité ' +
            'échoue toujours. Par exemple, $A \\cap \\bar{B}$ et $\\bar{A} \\cap B$ sont **toujours** ' +
            'incompatibles. Un élément ne peut pas à la fois être dans $A$ et ne pas y être. Ils ne ' +
            'sont donc jamais indépendants, dès que leurs deux probabilités sont non nulles. ' +
            'Incompatibilité et indépendance sont deux notions bien différentes.',
        },
        {
          kind: 'para',
          text: 'Pour ne plus confondre les deux notions :',
        },
        {
          kind: 'featureTable',
          headers: ['', 'Incompatibles', 'Indépendants'],
          rows: [
            ['Sens', '$A$ et $B$ ne peuvent pas se produire ensemble', 'savoir que $B$ est réalisé ne change pas la probabilité de $A$'],
            ['Test', '$A \\cap B = \\emptyset$, donc $P(A \\cap B) = 0$', '$P(A \\cap B) =$ $P(A) \\times P(B)$'],
            ['Venn', 'deux disques séparés', 'deux disques qui se chevauchent, dans la proportion exacte $P(A) \\times P(B)$'],
            ['Exemple', 'deux dés : « somme = 3 » et « dés égaux »', 'jeu de 52 cartes : « cœur » et « figure »'],
            ['Piège', 'si $P(A)$ et $P(B)$ sont non nulles : jamais indépendants', 'se vérifie par un calcul, jamais à l\'intuition'],
          ],
        },
        {
          kind: 'astuce',
          label: 'L\'indépendance se vérifie, elle ne se devine jamais',
          text:
            'Pour savoir si deux événements sont indépendants, compare toujours les nombres ' +
            '$P(A \\cap B)$ et $P(A) \\times P(B)$. Ne te fie jamais à une simple impression. ' +
            'L\'exemple des cartes ci-dessus est justement un cas où l\'intuition ne suffit pas.',
        },
        {
          kind: 'rappel',
          label: 'Rappel — incompatibles ou indépendants',
          items: [
            '$A$ et $B$ sont **incompatibles** si $A \\cap B = \\emptyset$ (point [[#operations-evenements]]). Ils sont ' +
              '**indépendants** si $P(A \\cap B) = P(A) \\times P(B)$, soit $P(A|B) = P(A)$ quand ' +
              '$P(B) > 0$. Dans un tableau d\'effectifs, les deux se testent en quelques secondes.',
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Exemple résolu — incompatibles, indépendants, ou ni l\'un ni l\'autre ?',
          blocks: [
            {
              kind: 'para',
              text:
                'Dans une école de 200 élèves, chaque élève joue au plus d\'un instrument. On note ' +
                '$A$ « l\'élève fait du sport en club », $G$ « il joue de la guitare », $V$ « il ' +
                'joue du violon ». On choisit un élève au hasard.',
            },
            {
              kind: 'featureTable',
              headers: ['', 'Guitare (G)', 'Violon (V)', 'Aucun instrument', 'Total'],
              rows: [
                ['Sport (A)', '16', '30', '34', '80'],
                ['Pas de sport', '24', '30', '66', '120'],
                ['Total', '40', '60', '100', '200'],
              ],
            },
            {
              kind: 'para',
              text:
                'Pour $A$ et $G$ : $P(A \\cap G) = \\frac{16}{200} = 0{,}08$ et ' +
                '$P(A) \\times P(G) = \\frac{80}{200} \\times \\frac{40}{200} = 0{,}4 \\times 0{,}2 = 0{,}08$. ' +
                'L\'égalité est vérifiée : $A$ et $G$ sont **indépendants**. Parmi les guitaristes, ' +
                '$\\frac{16}{40} = 0{,}4$ font du sport, exactement comme dans toute l\'école.',
            },
            {
              kind: 'para',
              text:
                'Pour $G$ et $V$ : aucun élève ne joue des deux instruments, $G \\cap V = \\emptyset$. ' +
                '$G$ et $V$ sont donc **incompatibles**. Ils ne sont donc pas indépendants, puisque ' +
                '$P(G) \\times P(V) = 0{,}2 \\times 0{,}3 = 0{,}06 \\neq 0$.',
            },
            {
              kind: 'para',
              text:
                'Pour $A$ et $V$ : $P(A \\cap V) = \\frac{30}{200} = 0{,}15$, alors que ' +
                '$P(A) \\times P(V) = 0{,}4 \\times 0{,}3 = 0{,}12$. Ils ne sont ni incompatibles (30 ' +
                'élèves font les deux), ni indépendants. Parmi les violonistes, ' +
                '$P(A|V) = \\frac{30}{60} = 0{,}5 > 0{,}4$ : les violonistes font plus souvent du sport.',
            },
          ],
        },
        {
          kind: 'exemple',
          badge: 'deux tirages : avec remise, puis sans remise',
          formula: R`Une urne contient 5 boules rouges et 3 boules bleues. On tire une boule, puis une deuxième. $A$ est l'événement « la 1re boule est rouge » et $B$ l'événement « la 2e boule est bleue ». $A$ et $B$ sont-ils indépendants avec remise ? Et sans remise ?`,
          steps: [
            { tag: 'avec remise', text: R`L'urne est la même au 2e tirage : $P(B|A) = \dfrac{3}{8} = P(B)$. $A$ et $B$ sont indépendants, et $P(A \cap B) = \dfrac{5}{8} \times \dfrac{3}{8} = \dfrac{15}{64}$.` },
            { tag: 'sans remise', text: R`Sachant $A$, il reste 7 boules, dont 3 bleues : $P(B|A) = \dfrac{3}{7}$. Par l'arbre, $P(B) = \dfrac{5}{8} \times \dfrac{3}{7} + \dfrac{3}{8} \times \dfrac{2}{7} = \dfrac{21}{56} = \dfrac{3}{8}$.` },
          ],
          result: { tag: 'conclusion', text: R`Sans remise, $P(B|A) = \dfrac{3}{7}$ n'est pas égal à $P(B) = \dfrac{3}{8}$ : $A$ et $B$ ne sont pas indépendants. Des tirages avec remise, eux, sont des épreuves répétées indépendantes.` },
        },
        {
          kind: 'entrainement',
          title: 'Indépendants ou incompatibles ?',
          generatorId: '6gen160',
          description: [
            'Diagramme de Venn, tableau à double entrée, valeurs de P(A), P(B), P(A ∩ B) ou P(A ∪ B), ' +
              'dé, urne ou cartes. Calcule ce qu\'il faut, puis décide : indépendants, incompatibles, ' +
              'ou ni l\'un ni l\'autre.',
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 160. Indépendants ou incompatibles ? »',
        },
      ],
    },
    {
      id: 'probabilites-totales-bayes',
      number: 11,
      title: 'Probabilités totales et théorème de Bayes',
      kicker: 'P(A|B) = P(B|A)×P(A) / P(B)',
      titreCourt: 'Probabilités totales et Bayes',
      partie: 'Bayes, épreuves répétées, problèmes',
      // Redécoupage du 15/12/2026 (synthèses du manuel) : héritier principal de l'ancien point « independancebayes ».
      anciensIds: ['independancebayes'],
      essentiel: [
        'Si $B_1,\\ldots,B_n$ forment une partition, la loi des probabilités totales donne, pour tout événement $A$ : $P(A) = \\displaystyle\\sum_{i=1}^{n} P(A|B_i) \\times P(B_i)$.',
        'Théorème de Bayes : $P(A|B) = \\dfrac{P(B|A) \\times P(A)}{P(B)}$. Bayes permet de **retourner** un conditionnement : tu connais $P(B|A)$, tu en déduis $P(A|B)$.',
        'Un test « fiable à 90 % », où $P(T^+|\\text{malade}) = 0{,}9$, ne veut **pas** dire qu\'un test positif donne 90 % de chances d\'être malade. Tout dépend aussi de la part de malades et du taux de faux positifs.',
      ],
      enTroisPhrases: [
        'Le théorème de Bayes **retourne** une probabilité conditionnelle.',
        'Tu connais $P(B|A)$, tu en déduis $P(A|B) = \\dfrac{P(B|A) \\times P(A)}{P(B)}$.',
        'Un test fiable à 90 % ne donne pas 90 % de chances d\'être malade si on est positif.',
      ],
      cartes: [
        { question: 'Quelles sont les deux conditions pour que $B_1,\\ldots,B_n$ forment une partition de l\'univers ?', reponse: 'Deux à deux **incompatibles**, et leur union recouvre l\'univers **entier**.' },
        { question: '$P(\\text{malade}) = 0{,}1$, $P(T^+|\\text{malade}) = 0{,}9$, $P(T^+|\\text{non malade}) = 0{,}2$ : que vaut $P(T^+)$ ?', reponse: '$0{,}9 \\times 0{,}1 + 0{,}2 \\times 0{,}9 = 0{,}27$.' },
        { question: 'Même test : que vaut $P(\\text{malade}|T^+)$ ?', reponse: '$\\dfrac{0{,}9 \\times 0{,}1}{0{,}27} = \\dfrac{1}{3}$, très différent de $P(T^+|\\text{malade}) = 0{,}9$.' },
        { question: 'Sensibilité et spécificité d\'un test : quelles probabilités ?', reponse: 'Sensibilité : $P(T^+|\\text{malade})$ ; spécificité : $P(T^-|\\text{non malade})$.' },
      ],
      origineCartes: ['independancebayes:0', 'independancebayes:1', 'independancebayes:2', 'independancebayes:3'],
      origineBlocs: ['independancebayes:0', 'independancebayes:1', 'independancebayes:2', 'independancebayes:3', 'independancebayes:4', 'independancebayes:5', 'independancebayes:6', 'independancebayes:7', 'independancebayes:8', 'independancebayes:9', 'independancebayes:10', 'independancebayes:11', 'independancebayes:12', 'independancebayes:13', 'independancebayes:14', 'independancebayes:15', 'independancebayes:22', 'independancebayes:23', 'independancebayes:24'],
      blocks: [
        { kind: 'video', title: 'Indépendance, conditionnement et Bayes — probabilités totales et théorème de Bayes', youtubeId: 'msDT2q5uV7M' },
        {
          kind: 'definition',
          label: 'Définition — partition et loi des probabilités totales',
          items: [
            'Une partition de l\'univers, c\'est un groupe d\'événements qui ne se chevauchent pas ' +
              'deux à deux (ils sont **incompatibles**). Et leur union doit recouvrir l\'univers ' +
              '**entier**. Les deux conditions comptent : aucune n\'est facultative. Si ' +
              '$B_1,\\ldots,B_n$ forment une partition, la loi des probabilités totales donne, pour ' +
              'tout événement $A$ : ' +
              '$P(A) = \\displaystyle\\sum_{i=1}^{n} P(A|B_i) \\times P(B_i)$.',
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'universePartition',
            parts: ['B₁', 'B₂', 'B₃', 'B₄'],
            universeLabel: 'Ω',
            eventLabel: 'A',
            formulaLabel: 'P(A) = P(A∩B₁) + P(A∩B₂) + P(A∩B₃) + P(A∩B₄)',
            caption:
              'Une partition $B_1,\\ldots,B_4$ de $\\Omega$. L\'événement $A$ (ombré) traverse ' +
              'les 4 morceaux sans les déborder. Sa probabilité totale est la somme de ses 4 tranches.',
          },
        },
        {
          kind: 'piege',
          text:
            'Une partition doit recouvrir **tout** l\'univers : il ne suffit pas que ses événements ' +
            'aient une probabilité non nulle. Oublier un morceau de la partition dans la loi des ' +
            'probabilités totales donne un résultat trop petit. Et aucun signal d\'erreur ne le ' +
            'montre !',
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'weightedTree',
            firstLevel: [
              { label: 'malade', prob: '0,1' },
              { label: 'non malade', prob: '0,9' },
            ],
            secondLevel: [
              { fromFirst: 0, label: 'T⁺', prob: '0,9', pathProb: '0,09', highlight: true },
              { fromFirst: 0, label: 'T⁻', prob: '0,1', pathProb: '0,01' },
              { fromFirst: 1, label: 'T⁺', prob: '0,2', pathProb: '0,18', highlight: true },
              { fromFirst: 1, label: 'T⁻', prob: '0,8', pathProb: '0,72' },
            ],
            caption:
              'Test médical : P(malade)=0,1, P(T⁺|malade)=0,9, P(T⁺|non malade)=0,2. Les 2 branches qui mènent à T⁺ se combinent.',
          },
        },
        {
          kind: 'exemple',
          badge: 'test médical : probabilités totales',
          formula:
            'Pour un test avec $P(malade)$=0,1, $P(T^+|malade)$=0,9 et $P(T^+|\\text{non malade})$=0,2, ' +
            'la loi des probabilités totales (partition « malade » / « non malade ») donne :',
          steps: [],
          result: { tag: 'résultat', text: '$P(T^+) = 0{,}9 \\times 0{,}1 + 0{,}2 \\times 0{,}9 = 0{,}09+0{,}18 = 0{,}27$' },
        },
        {
          kind: 'definition',
          label: 'Théorème de Bayes',
          items: [
            '$P(A|B) = \\dfrac{P(B|A) \\times P(A)}{P(B)}$. Bayes permet de **retourner** un ' +
              'conditionnement : tu connais $P(B|A)$, tu en déduis $P(A|B)$. C\'est utile dès que ' +
              'seule la probabilité « dans le mauvais sens » est connue.',
            'Quand $P(B)$ n\'est pas donnée, on la calcule par la loi des probabilités totales, ' +
              'sur la partition $A$, $\\bar{A}$. Cela donne la forme développée : ' +
              '$P(A|B) = \\dfrac{P(B|A) \\times P(A)}{P(B|A) \\times P(A) + P(B|\\bar{A}) \\times P(\\bar{A})}$.',
          ],
        },
        {
          kind: 'historique',
          titre: 'Le théorème publié après la mort de son auteur',
          text:
            '**Thomas Bayes**, pasteur et mathématicien anglais, ne publie jamais lui-même le ' +
            'théorème qui porte aujourd\'hui son nom. Il meurt en 1761. Son ami Richard Price ' +
            'retrouve alors ses papiers et comprend l\'importance du résultat. Il le fait publier ' +
            'en 1763 sous le titre « An Essay towards solving a Problem in the Doctrine of ' +
            'Chances ». Pendant longtemps, le théorème reste peu utilisé. Il devient un outil ' +
            'central au 20e siècle, surtout en intelligence artificielle, en médecine et en ' +
            'science des données. Partout, il sert à remonter d\'un effet observé (un test ' +
            'positif, un symptôme) à sa cause la plus probable.',
          image: {
            src: '/images/historique/bayes.gif',
            alt: 'Portrait traditionnellement attribué à Thomas Bayes',
            caption:
              'Portrait traditionnellement présenté comme celui de Thomas Bayes (1701–1761), ' +
              'bien que son authenticité reste débattue par les historiens — aucun ' +
              'portrait confirmé de lui n\'existe.',
          },
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — pourquoi la formule fonctionne',
          blocks: [
            {
              kind: 'para',
              text:
                'On applique la définition de la probabilité conditionnelle à $A$ sachant $B$ : ' +
                '$P(A \\cap B) = P(A|B) \\times P(B)$. La même définition, appliquée cette fois ' +
                'à $B$ sachant $A$, donne $P(A \\cap B) = P(B|A) \\times P(A)$.',
            },
            {
              kind: 'para',
              text:
                'Les côtés droits de ces deux égalités valent donc tous les deux $P(A \\cap B)$. Ils ' +
                'sont égaux entre eux. Dans $P(A|B) \\times P(B) = P(B|A) \\times ' +
                'P(A)$, isole $P(A|B)$ : tu retrouves exactement la formule de Bayes.',
            },
          ],
        },
        {
          kind: 'exemple',
          badge: 'test médical : remonter du test à la maladie',
          formula: 'Sachant le résultat positif, quelle est la probabilité réelle d\'être malade ?',
          steps: [],
          result: { tag: 'résultat', text: '$P(malade|T^+) = \\dfrac{P(T^+|malade) \\times P(malade)}{P(T^+)} = \\dfrac{0{,}9 \\times 0{,}1}{0{,}27} = \\dfrac{1}{3}$' },
        },
        {
          kind: 'piege',
          text:
            '$P(malade|T^+) \\approx 0{,}33$ est **très** différent de $P(T^+|malade) = 0{,}9$ ! ' +
            'Confondre ces deux probabilités conditionnelles, c\'est **le** piège central du ' +
            'théorème de Bayes. Un test « fiable à 90 % » ($P(T^+|malade)$=0,9) ne veut **pas** ' +
            'dire qu\'un test positif donne 90 % de chances d\'être malade. Tout dépend aussi de ' +
            'la part de malades ($P(malade)$=0,1 ici) et du taux de faux positifs (des personnes ' +
            'saines testées positives). Plus la maladie est rare, plus l\'écart se creuse (exemple ' +
            'plus bas).',
        },
        {
          kind: 'atelier',
          tag: 'bayes-test-medical-widget',
          label: 'Manipule toi-même : le piège central de Bayes',
          caption:
            'Fais glisser P(malade), P(T⁺|malade) et P(T⁺|non malade). Les colonnes de ' +
            'fréquences naturelles et le contraste P(T⁺|malade)/P(malade|T⁺) se recalculent en ' +
            'direct. Le réglage de départ reproduit exactement l\'exemple ci-dessus (P(T⁺)=27%, ' +
            'P(malade|T⁺)≈33%).',
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'naturalFrequencies',
            headline: 'P(malade|T⁺) = 90⁄270 = 1⁄3',
            columns: [
              {
                title: 'malades',
                titleTone: 'accent',
                labelSide: 'right',
                segments: [
                  { label: 'T⁻ : 10', count: 10, tone: 'accentFaint' },
                  { label: 'T⁺ : 90', count: 90, tone: 'accent' },
                ],
                footLabel: '100 malades',
              },
              {
                title: 'non malades',
                titleTone: 'good',
                labelSide: 'right',
                segments: [
                  { label: 'T⁻ : 720', count: 720, tone: 'goodFaint' },
                  { label: 'T⁺ : 180', count: 180, tone: 'good' },
                ],
                footLabel: '900 non malades',
              },
              {
                title: '',
                titleTone: 'accent',
                labelSide: 'left',
                segments: [
                  { label: '180', count: 180, tone: 'good' },
                  { label: '90', count: 90, tone: 'accent' },
                ],
                footLabel: '270 positifs',
              },
            ],
            caption:
              'Sur 1000 personnes : 100 malades dont 90 $T^+$, et 900 non malades dont 180 $T^+$. ' +
              'Au total, 270 $T^+$, dont seulement 90 sont vraiment malades : $\\dfrac{90}{270}=\\dfrac{1}{3}$. À ne ' +
              'pas confondre avec $\\dfrac{90}{100}=0{,}9$.',
          },
        },
        { kind: 'subheading', text: 'Le vocabulaire des tests, et le cas d\'une maladie rare' },
        {
          kind: 'definition',
          label: 'Sensibilité, spécificité, faux positifs',
          items: [
            'La **sensibilité** d\'un test, c\'est $P(T^+|\\text{malade})$ : la part des ' +
              'malades que le test détecte. Sa **spécificité**, c\'est $P(T^-|\\text{non malade})$ ' +
              ': la part des personnes saines qu\'il déclare bien négatives. Un **faux ' +
              'positif** est une personne saine testée positive. Le taux de faux positifs vaut ' +
              '$P(T^+|\\text{non malade}) = 1 - \\text{spécificité}$.',
            'Ce que la personne testée veut savoir, c\'est l\'inverse : $P(\\text{malade}|T^+)$. ' +
              'C\'est la **valeur prédictive positive** du test, exactement ce que calcule le ' +
              'théorème de Bayes. Ces mots figurent sur les notices des autotests vendus en pharmacie.',
          ],
        },
        {
          kind: 'exemple',
          badge: 'maladie rare : un test positif, puis un second',
          formula:
            'Une maladie touche 1 % de la population. Le test de dépistage a une sensibilité de ' +
            '99 % et donne 5 % de faux positifs. Une personne est testée positive : quelle est ' +
            'la probabilité qu\'elle soit malade ?',
          steps: [
            {
              tag: 'probabilités totales',
              text:
                '$P(T^+) = 0{,}99 \\times 0{,}01 + 0{,}05 \\times 0{,}99 = 0{,}0099 + 0{,}0495 = 0{,}0594$.',
            },
            {
              tag: 'Bayes',
              text:
                '$P(\\text{malade}|T^+) = \\dfrac{0{,}0099}{0{,}0594} = \\dfrac{1}{6} \\approx 0{,}167$. ' +
                'Malgré un test « fiable à 99 % », un résultat positif ne donne qu\'une chance ' +
                'sur 6 d\'être malade. En effet, les personnes saines sont 99 fois plus nombreuses.',
            },
            {
              tag: 'un second test positif',
              text:
                'La personne refait le test : ce résultat est indépendant du premier, car l\'état de ' +
                'santé ne change pas. Il est encore positif. On repart de $P(\\text{malade}) = \\frac{1}{6}$ : ' +
                '$P(\\text{malade}|T^+) = \\dfrac{0{,}99 \\times \\frac{1}{6}}{0{,}99 \\times \\frac{1}{6} ' +
                '+ 0{,}05 \\times \\frac{5}{6}} = \\dfrac{0{,}99}{1{,}24} = \\dfrac{99}{124} \\approx 0{,}80$.',
            },
          ],
          result: {
            tag: 'à retenir',
            text:
              'Un test positif : environ 17 %. Deux tests positifs : environ 80 %. C\'est pourquoi ' +
              'un dépistage positif est toujours confirmé par un second examen avant tout diagnostic.',
          },
        },
        {
          kind: 'astuce',
          label: 'Deux probabilités conditionnées par le même événement se complètent',
          text:
            '$P(malade|T^+) + P(\\text{non malade}|T^+) = 1$ **toujours** : le même événement ' +
            '$T^+$ conditionne des deux côtés. Mais $P(malade|T^+) + ' +
            'P(malade|\\text{non } T^+)$ n\'a **aucune** raison de valoir 1. Les deux ' +
            'probabilités sont conditionnées par des événements différents.',
        },
        {
          kind: 'application',
          titre: 'Comment ta boîte mail reconnaît un spam',
          illustrations: [
            {
              kind: 'naturalFrequencies',
              headline: 'P(gratuit|spam) → P(spam|gratuit)',
              columns: [
                {
                  title: 'spam',
                  titleTone: 'accent',
                  segments: [
                    { label: 'sans mot : 40', count: 40, tone: 'accentFaint' },
                    { label: 'avec mot : 60', count: 60, tone: 'accent' },
                  ],
                  labelSide: 'right',
                  footLabel: '100 spams',
                },
                {
                  title: 'légitime',
                  titleTone: 'good',
                  segments: [
                    { label: 'sans mot : 855', count: 855, tone: 'goodFaint' },
                    { label: 'avec mot : 45', count: 45, tone: 'good' },
                  ],
                  labelSide: 'right',
                  footLabel: '900 légitimes',
                },
                {
                  title: '',
                  titleTone: 'accent',
                  segments: [
                    { label: '45', count: 45, tone: 'good' },
                    { label: '60', count: 60, tone: 'accent' },
                  ],
                  labelSide: 'left',
                  footLabel: '105 avec « gratuit »',
                },
              ],
              caption: 'Sur 1000 messages (100 spams), $P(\\text{gratuit}\\mid\\text{spam})=60\\,\\%$ mais $P(\\text{spam}\\mid\\text{gratuit})=\\dfrac{60}{60+45}\\approx 57\\,\\%$. Regrouper les messages par mot plutôt que par statut retourne le conditionnement. C\'est exactement le calcul que fait le filtre.',
            },
            {
              kind: 'categoricalBarChart',
              bars: [
                { label: '0 mot suspect', value: 5, valueLabel: '5 %', tone: 'faint' },
                { label: '1 mot', value: 40, valueLabel: '40 %', tone: 'faint' },
                { label: '2 mots', value: 85, valueLabel: '85 %', tone: 'faint' },
                { label: '3 mots', value: 98, valueLabel: '98 %', tone: 'accent' },
              ],
              maxValue: 100,
              xAxisLabel: 'mots suspects présents à la fois',
              yAxisLabel: 'P(spam) estimée',
              caption: 'Plus un message contient de mots suspects à la fois, plus P(spam|message) grimpe. Le filtre déplace le message quand elle dépasse un seuil, ici 90 %. C\'est le cas avec 3 mots (98 %), pas encore avec 2 (85 %).',
            },
          ],
          text:
            'Un filtre anti-spam applique le théorème de Bayes des milliers de fois par seconde. ' +
            'L\'échelle est très différente du test médical ci-dessus, mais le raisonnement est ' +
            'exactement le même. Le filtre connaît $P(mot|spam)$ : la fréquence d\'un mot ' +
            '(« gratuit », « gagner », « urgent »…) dans les messages déjà classés comme spam. Il ' +
            'veut en déduire $P(spam|message)$ : la probabilité qu\'un **nouveau** message soit un ' +
            'spam, vu les mots qu\'il contient. C\'est exactement le même retournement de ' +
            'conditionnement que dans ce point. Plus un message contient de mots « suspects » à ' +
            'la fois, plus cette probabilité grimpe. Au-delà d\'un seuil, le message est ' +
            'automatiquement déplacé dans le dossier spam.',
          domaines: ['Informatique', 'Intelligence artificielle'],
        },
        {
          kind: 'entrainement',
          title: 'Indépendance, conditionnement et Bayes',
          generatorId: '6gen32',
          description: ['Théorème de Bayes, loi des probabilités totales, lecture directe dans un tableau à double entrée.'],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 32. Indépendance, conditionnement et Bayes »',
        },
      ],
    },
    {
      id: 'probabilitesproblemes',
      number: 12,
      title: 'Probabilités : problèmes',
      kicker: 'compter les chemins à k succès dans l’arbre, × pᵏ(1−p)ⁿ⁻ᵏ',
      titreCourt: 'Épreuves répétées et problèmes',
      partie: 'Bayes, épreuves répétées, problèmes',
      essentiel: [
        'Pour trouver $P(X=k)$, il suffit de **compter** combien de chemins de l\'arbre contiennent $k$ succès. Puis on multiplie ce nombre par la probabilité commune à chacun d\'eux : $P(X=k) = N_k \\times p^k(1-p)^{n-k}$.',
        '« Au moins un succès » se calcule par le complément de « aucun succès », **jamais** en additionnant des probabilités une à une : $P(\\text{au moins 1}) = 1 - P(X=0) = 1-(1-p)^n$.',
        'Série : $P(\\text{série fonctionne}) = p_1 \\times p_2$. Parallèle : $P(\\text{parallèle fonctionne}) = 1-(1-p_1)(1-p_2)$.',
      ],
      enTroisPhrases: [
        'On résout des problèmes de probabilités avec un arbre ou le complément.',
        'Pour $P(X=k)$, compte les chemins à $k$ succès et multiplie par la probabilité d\'un chemin.',
        '« Au moins un succès » se calcule par $1 - P(X=0)$, **jamais** en additionnant.',
      ],
      cartes: [
        { question: '5 tirs indépendants, $p = 0{,}3$ : que vaut $P(X=2)$ ?', reponse: '10 positions des 2 succès, {1;2}, {1;3}, …, {4;5} : $10 \\times 0{,}3^2 \\times 0{,}7^3 = 0{,}3087$.' },
        { question: 'Même tireur : probabilité d\'au moins un succès ?', reponse: '$1 - 0{,}7^5 = 1 - 0{,}16807 = 0{,}83193$.' },
        { question: 'Pourquoi « $5 \\times 0{,}3 = 1{,}5$ » ne peut-il pas être la probabilité d\'au moins un succès ?', reponse: 'Une probabilité ne dépasse jamais 1 : seul le complément est fiable.' },
        { question: 'Composants indépendants fonctionnant avec les probabilités 0,9 et 0,8, montés en parallèle : $P$(fonctionne) ?', reponse: '$1 - 0{,}1 \\times 0{,}2 = 1 - 0{,}02 = 0{,}98$.' },
      ],
      utilise: [
        { cible: '6e-6h/fonctions-logarithmes#inequations', poids: 'utile', rappel: '$\\ln(u) > 0 \\iff u > 1$ et $\\ln(u) < 0 \\iff 0 < u < 1$. Diviser par un logarithme négatif, comme $\\ln(0{,}8)$, inverse le sens.' },
      ],
      blocks: [
        { kind: 'video', title: 'Probabilités : problèmes — épreuves répétées et synthèse du chapitre', youtubeId: '8nv_851l7IY' },
        {
          kind: 'definition',
          label: 'Épreuves répétées et indépendantes : toujours un arbre',
          items: [
            'On répète $n$ fois la **même** épreuve à deux issues : succès, de probabilité $p$, ou ' +
              'échec, de probabilité $1-p$. Les conditions sont remises à l\'identique à chaque ' +
              'fois : ce sont des épreuves répétées. C\'est exactement l\'arbre du point [[#arbre-pondere]]. Mais ' +
              'ici, les **deux** probabilités $p$ et $1-p$ sont les **mêmes** à chaque étage. ' +
              'C\'est l\'indépendance : le résultat d\'un tir ne change jamais le suivant.',
            'On note $X$ le **nombre de succès** obtenus au cours des $n$ épreuves. $X$ peut ' +
              'valoir $0, 1, \\ldots, n$. « $X=k$ » désigne l\'événement « obtenir exactement ' +
              '$k$ succès ».',
            'Sur un chemin donné, tu multiplies les probabilités étage par étage, comme ' +
              'toujours. Mais $p$ et $1-p$ sont les mêmes à chaque étage. Donc **deux** chemins ' +
              'qui comptent le **même nombre** de succès ont exactement la même probabilité. Peu ' +
              'importe à quels étages ces succès se produisent. Pour trouver $P(X=k)$, il suffit ' +
              'donc de **compter** les chemins de l\'arbre qui ' +
              'contiennent $k$ succès. Puis on multiplie ce nombre par la probabilité commune ' +
              'à chacun d\'eux.',
          ],
        },
        {
          kind: 'historique',
          titre: 'Pourquoi on les appelle des « épreuves de Bernoulli »',
          text:
            'Le mathématicien suisse **Jacob Bernoulli** passe les vingt dernières années de sa ' +
            'vie à étudier les épreuves répétées de ce point. Succès ou échec, toujours avec la ' +
            'même probabilité $p$. Son livre Ars Conjectandi (« L\'art de la conjecture ») paraît ' +
            'en 1713, huit ans après sa mort. C\'est son neveu Nicolas Bernoulli qui le publie. Il contient ' +
            'l\'une des premières vraies démonstrations de la **loi des grands nombres**. Plus tu ' +
            'répètes une épreuve, plus la fréquence observée des succès se rapproche de la ' +
            'probabilité théorique $p$. C\'est exactement la stabilisation des fréquences que tu ' +
            'as déjà vue au point [[#frequence-probabilite]]. En son honneur, on appelle aujourd\'hui « épreuve de ' +
            'Bernoulli » toute expérience à deux issues répétée dans les mêmes conditions.',
          image: {
            src: '/images/historique/bernoulli.jpg',
            alt: 'Portrait de Jacob Bernoulli',
            caption: 'Jacob Bernoulli (1655–1705), portrait d\'époque.',
          },
        },
        {
          kind: 'exempleLibre',
          label: 'Exemple résolu — arbre complet à 3 tirs, p = 0,3',
          blocks: [
            {
              kind: 'para',
              text:
                'Avec seulement 3 tirs, l\'arbre complet tient sur 8 chemins. Tu peux tous les ' +
                'lister, et les regrouper par nombre de succès (S = succès, É = échec) :',
            },
            {
              kind: 'featureTable',
              headers: [
                'Nombre de succès',
                'Chemins',
                'Nombre de chemins',
                'Probabilité de chaque chemin',
                'P(X=k)',
              ],
              rows: [
                ['3', 'SSS', '1', '$0{,}3^3=0{,}027$', '$0{,}027$'],
                ['2', 'SSÉ, SÉS, ÉSS', '3', '$0{,}3^2 \\times 0{,}7=0{,}063$', '$3 \\times 0{,}063=0{,}189$'],
                ['1', 'SÉÉ, ÉSÉ, ÉÉS', '3', '$0{,}3 \\times 0{,}7^2=0{,}147$', '$3 \\times 0{,}147=0{,}441$'],
                ['0', 'ÉÉÉ', '1', '$0{,}7^3=0{,}343$', '$0{,}343$'],
              ],
            },
            {
              kind: 'para',
              text:
                'Vérification : 0,027+0,189+0,441+0,343 = 1 **exactement**. Les 8 chemins couvrent ' +
                'tous les cas possibles, sans jamais se chevaucher.',
            },
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — la formule des épreuves répétées',
          blocks: [
            {
              kind: 'para',
              text:
                'Un chemin de l\'arbre est une suite de $n$ branches. $k$ d\'entre elles portent un ' +
                'succès (probabilité $p$), les $n-k$ autres un échec (probabilité $1-p$). Les épreuves ' +
                'sont indépendantes : chaque branche garde la même probabilité, quel que soit le chemin ' +
                'déjà parcouru. Par la règle du produit (point [[#arbre-pondere]]), ce chemin a pour probabilité ' +
                '$p^k(1-p)^{n-k}$. L\'**ordre** des succès et des échecs ne compte pas : l\'ordre des ' +
                'facteurs ne change pas un produit.',
            },
            {
              kind: 'para',
              text:
                'On note $N_k$ le nombre de chemins qui comptent exactement $k$ succès. L\'événement ' +
                '« $X=k$ » est réalisé par ces $N_k$ chemins, et par eux seuls. Deux chemins ' +
                'différents sont incompatibles. Par la règle de la somme, $P(X=k)$ est donc la somme de ' +
                '$N_k$ probabilités, toutes égales à $p^k(1-p)^{n-k}$.',
            },
            {
              kind: 'para',
              text:
                'D\'où $P(X=k) = N_k \\times p^k(1-p)^{n-k}$. Tout le travail revient donc à ' +
                '**compter** les chemins à $k$ succès. Pour cela, on énumère les positions possibles ' +
                'des succès parmi les $n$ épreuves, comme dans l\'exemple du tireur ci-dessous.',
            },
            {
              kind: 'para',
              text:
                'Contrôle avec l\'arbre à 3 tirs ci-dessus : $N_0 = 1$, $N_1 = 3$, $N_2 = 3$, ' +
                '$N_3 = 1$, soit $1+3+3+1 = 8 = 2^3$ chemins en tout. Chaque chemin est compté une ' +
                'seule fois : la somme des $P(X=k)$ vaut bien 1.',
            },
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'categoricalBarChart',
            bars: [
              { label: '0', value: 0.16807, valueLabel: '0,168' },
              { label: '1', value: 0.36015, valueLabel: '0,360' },
              { label: '2', value: 0.3087, valueLabel: '0,309' },
              { label: '3', value: 0.1323, valueLabel: '0,132' },
              { label: '4', value: 0.02835, valueLabel: '0,028' },
              { label: '5', value: 0.00243, valueLabel: '0,002' },
            ],
            maxValue: 0.4,
            xAxisLabel: 'k (nombre de succès)',
            yAxisLabel: 'P(X=k)',
            caption:
              'Distribution de $P(X=k)$ pour $n$=5 tirs, $p$=0,3. Les 6 barres (k=0 à 5) ' +
              'totalisent une probabilité de 1.',
          },
        },
        {
          kind: 'exemple',
          badge: 'tireur : 2 succès sur 5 tirs, p = 0,3',
          formula: '',
          steps: [
            {
              tag: 'seule la position des 2 succès compte',
              text:
                'Avec 5 tirs, lister les 32 chemins complets serait trop long. Mais pour ' +
                '$P(X=2)$, seule la **position** des 2 succès parmi les 5 tirs compte. Chaque ' +
                'position donne un chemin de probabilité $0{,}3^2 \\times 0{,}7^3$, quelle que soit ' +
                'cette position. Il suffit d\'énumérer ces positions :',
            },
            {
              tag: 'énumération des positions',
              text: '{1;2}, {1;3}, {1;4}, {1;5}, {2;3}, {2;4}, {2;5}, {3;4}, {3;5}, {4;5} : soit 10 positions différentes.',
            },
          ],
          result: {
            tag: 'résultat',
            text: '$P(X=2) = 10 \\times 0{,}3^2 \\times 0{,}7^3 = 10 \\times 0{,}09 \\times 0{,}343 = 0{,}3087$',
          },
        },
        {
          kind: 'piege',
          text:
            'Tu oublies de **compter** le nombre de positions (ici 10) et tu n\'en gardes ' +
            'qu\'**une** ? Tu obtiens $0{,}3^2 \\times 0{,}7^3=0{,}03087$ : un résultat 10 fois trop ' +
            'petit ! Le nombre de chemins n\'est **jamais** facultatif dès que $0<k<n$.',
        },
        {
          kind: 'methode',
          label: '« Au moins un » : toujours par le complément',
          items: [
            '$P$(au moins un succès) se calcule par le complément de « aucun succès ». Le ' +
              'complément, c\'est 1 moins la probabilité du contraire. Ne fais **jamais** la somme ' +
              'des probabilités une à une : elle dépasserait facilement 1 ! ' +
              '$P(\\text{au moins 1}) = 1 - P(X=0) = 1-(1-p)^n$.',
            'Avec l\'exemple : $1-0{,}7^5 = 1-0{,}16807 = 0{,}83193$.',
          ],
        },
        {
          kind: 'piege',
          text:
            '$P(\\text{au moins 1}) = 5 \\times p = 1{,}5$ est **impossible** : une probabilité ne ' +
            'dépasse jamais 1 ! Cette méthode « additionner les $p$ » est toujours fausse. La ' +
            'seule méthode fiable, c\'est le complément, quelle que soit la valeur de $p$. Il ' +
            'marche pour tout $p$ entre 0 et 1, pas seulement pour $p$=0,5.',
        },
        {
          kind: 'atelier',
          tag: 'binomiale-positions-widget',
          label: 'Manipule toi-même : positions et complément',
          caption:
            'Fais glisser n et p, choisis k : la distribution complète se redessine. Le ' +
            'calcul correct et les deux pièges (oublier les positions, additionner les p) ' +
            'sont comparés en direct. Le réglage de départ (n=5, p=0,3, k=2) reproduit exactement ' +
            'l\'exemple ci-dessus.',
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'complementBar',
            headline: 'n=5, p=0,3 : P(au moins 1 succès) = 1 − P(X=0)',
            parts: [
              { fraction: 0.16807, label: 'P(X=0)=0,168', tone: 'faint' },
              { fraction: 0.83193, label: 'P(au moins 1)=0,832', tone: 'accent' },
            ],
            footer: '0,168 + 0,832 = 1',
            warning: '✗ 5×0,3 = 1,5 (impossible, >1)',
            caption:
              '0,168+0,832=1 **exactement** : $P(X=0)$ et $P$(au moins 1) se partagent toute la ' +
              'barre. Additionner 5×0,3=1,5 dépasserait la barre elle-même.',
          },
        },
        {
          kind: 'exemple',
          badge: 'combien de lancers pour avoir au moins 95 % de chances ?',
          formula:
            'Combien de fois faut-il lancer un dé pour avoir au moins 95 % de chances d\'obtenir ' +
            'au moins un 6 ? On cherche le plus petit $n$ tel que $1-\\left(\\frac{5}{6}\\right)^n \\geq 0{,}95$.',
          steps: [
            {
              tag: 'isoler la puissance',
              text:
                '$1-\\left(\\frac{5}{6}\\right)^n \\geq 0{,}95 \\iff \\left(\\frac{5}{6}\\right)^n \\leq 0{,}05$.',
            },
            {
              tag: 'passer au logarithme',
              text:
                'La fonction $\\ln$ est croissante : $n \\ln\\frac{5}{6} \\leq \\ln 0{,}05$. Or ' +
                '$\\ln\\frac{5}{6} < 0$ : diviser par ce nombre négatif **change le sens** de ' +
                'l\'inégalité. Donc $n \\geq \\dfrac{\\ln 0{,}05}{\\ln\\frac{5}{6}} \\approx 16{,}4$.',
            },
            {
              tag: 'vérifier',
              text:
                '$\\left(\\frac{5}{6}\\right)^{16} \\approx 0{,}054 > 0{,}05$ : 16 lancers ne suffisent ' +
                'pas. $\\left(\\frac{5}{6}\\right)^{17} \\approx 0{,}045 \\leq 0{,}05$ : 17 lancers suffisent.',
            },
          ],
          result: {
            tag: 'résultat',
            text:
              'Il faut au moins 17 lancers. En général, $1-(1-p)^n \\geq 0{,}95 \\iff ' +
              'n \\geq \\dfrac{\\ln 0{,}05}{\\ln(1-p)}$. Les logarithmes ([[6e-6h/fonctions-logarithmes#inequations]]) sont ici au service des probabilités.',
          },
        },
        {
          kind: 'exemple',
          badge: 'action boursière : 3 jours, p = 0,6',
          formula:
            'Même principe que l\'arbre à 3 tirs ci-dessus, avec $p=0{,}6$ (H = « hausse », B = ' +
            '« baisse »). Il y a 1 chemin HHH et 3 chemins à 2 hausses (HHB, HBH, BHH). Il y a ' +
            'aussi 3 chemins à 1 hausse (HBB, BHB, BBH) et 1 chemin BBB.',
          steps: [
            { tag: 'P(X=0)', text: '$0{,}4^3=0{,}064$' },
            { tag: 'P(X=1)', text: '$3 \\times 0{,}6 \\times 0{,}4^2=0{,}288$' },
            { tag: 'P(X=2)', text: '$3 \\times 0{,}6^2 \\times 0{,}4=0{,}432$' },
            { tag: 'P(X=3)', text: '$0{,}6^3=0{,}216$' },
          ],
          result: {
            tag: 'somme',
            text:
              'Leur somme, 0,064+0,288+0,432+0,216, vaut exactement 1. Ces 4 valeurs couvrent ' +
              'tous les cas possibles, sans jamais se chevaucher.',
          },
        },
        { kind: 'subheading', text: 'Grands classiques : le complément et l\'indépendance' },
        {
          kind: 'exemple',
          badge: 'les deux paris du chevalier de Méré',
          formula:
            'Méré gagnait en pariant sur « au moins un 6 en 4 lancers d\'un dé ». Il pensait que ' +
            '« au moins un double six en 24 lancers de deux dés » revenait au même. Son idée : un ' +
            'double six est 6 fois plus rare qu\'un 6, et l\'on fait 6 fois plus de lancers ' +
            '($4 \\times \\frac{1}{6} = ' +
            '24 \\times \\frac{1}{36} = \\frac{2}{3}$). Il perdait pourtant au second pari.',
          steps: [
            {
              tag: '1er pari',
              text:
                'Par le complément : $P$(au moins un 6) $= 1-\\left(\\frac{5}{6}\\right)^4 = ' +
                '1-\\frac{625}{1296} = \\frac{671}{1296} \\approx 0{,}518$, un peu plus d\'une chance sur deux.',
            },
            {
              tag: '2e pari',
              text:
                'Un double six a une probabilité $\\frac{1}{36}$ à chaque lancer de deux dés. ' +
                '$P$(au moins un double six) $= 1-\\left(\\frac{35}{36}\\right)^{24} \\approx 0{,}491$, ' +
                'un peu moins d\'une chance sur deux.',
            },
          ],
          result: {
            tag: 'conclusion',
            text:
              'Le raisonnement « à la règle de trois » de Méré est faux : les probabilités ne ' +
              's\'additionnent pas d\'un lancer à l\'autre. Il aurait fallu 25 lancers : ' +
              '$1-\\left(\\frac{35}{36}\\right)^{25} \\approx 0{,}506$.',
          },
        },
        {
          kind: 'exemple',
          badge: 'paradoxe des anniversaires',
          formula:
            'Dans un groupe de 5 personnes, quelle est la probabilité qu\'au moins deux soient nées ' +
            'le même jour ? On ignore les années bissextiles : 365 jours équiprobables.',
          steps: [
            {
              tag: 'passer au complément',
              text:
                '« Au moins deux nées le même jour » a pour complément « les 5 anniversaires sont ' +
                'tous différents ». Un seul cas à calculer, au lieu de toutes les coïncidences possibles.',
            },
            {
              tag: 'personne après personne',
              text:
                'La 1re personne peut être née n\'importe quel jour. La 2e doit éviter 1 jour ' +
                '($\\frac{364}{365}$), la 3e en éviter 2 ($\\frac{363}{365}$), et ainsi de suite. ' +
                'Règle du produit sur ce chemin : $P$(tous différents) $= \\frac{364}{365} \\times ' +
                '\\frac{363}{365} \\times \\frac{362}{365} \\times \\frac{361}{365} \\approx 0{,}9729$.',
            },
          ],
          result: {
            tag: 'résultat',
            text:
              '$P$(au moins deux le même jour) $= 1 - 0{,}9729 \\approx 0{,}0271$. Avec 23 personnes, ' +
              'le même calcul donne déjà environ $0{,}507$ : plus d\'une chance sur deux !',
          },
        },
        {
          kind: 'atelier',
          tag: 'anniversaires-widget',
          label: 'Manipule toi-même : le paradoxe des anniversaires',
          caption:
            'Fais glisser le nombre de personnes. La courbe montre la probabilité qu\'au ' +
            'moins deux soient nées le même jour : elle dépasse 0,5 dès 23 personnes. Tire ' +
            'une classe au hasard pour voir une vraie coïncidence de dates. Puis tire 100 ' +
            'classes pour comparer la fréquence observée à la probabilité.',
        },
        {
          kind: 'exemple',
          badge: 'montage en série ou en parallèle',
          formula:
            'Un appareil a deux composants qui tombent en panne indépendamment l\'un de ' +
            'l\'autre. On peut les monter en série ou en parallèle. Le 1er fonctionne avec une ' +
            'probabilité 0,9, le 2e avec une probabilité 0,8.',
          steps: [
            {
              tag: 'en série',
              text:
                'Le courant traverse les deux composants l\'un après l\'autre. L\'appareil ' +
                'fonctionne seulement si les **deux** fonctionnent. Par indépendance : ' +
                '$P$(fonctionne) $= 0{,}9 \\times 0{,}8 = 0{,}72$.',
            },
            {
              tag: 'en parallèle',
              text:
                'Il suffit qu\'**un** des deux fonctionne : c\'est un « au moins un », donc on passe ' +
                'par le complément. L\'appareil tombe en panne seulement si les deux sont en panne : ' +
                '$P$(panne) $= 0{,}1 \\times 0{,}2 = 0{,}02$. D\'où $P$(fonctionne) $= 1 - 0{,}02 = 0{,}98$.',
            },
          ],
          result: {
            tag: 'à retenir',
            text:
              'Série : produit des probabilités de fonctionnement, $P(\\text{série fonctionne}) = p_1 \\times p_2$. ' +
              'Parallèle : 1 moins le produit des probabilités de panne, ' +
              '$P(\\text{parallèle fonctionne}) = 1-(1-p_1)(1-p_2)$. Ici, $p_1$ et $p_2$ sont les ' +
              'probabilités de fonctionnement des deux composants. Ne mets jamais l\'un à la place ' +
              'de l\'autre. Et additionner $0{,}9+0{,}8 = 1{,}7$ ne donne même pas une probabilité.',
          },
        },
        {
          kind: 'atelier',
          tag: 'fiabilite-montage-widget',
          label: 'Manipule toi-même : la fiabilité d\'un montage',
          caption:
            'Choisis un montage (série, parallèle ou mixte), 2 à 4 composants, et la ' +
            'probabilité de fonctionnement de chacun. La fiabilité de l\'appareil se ' +
            'calcule en détail. Tire un appareil pour voir quels composants tombent en ' +
            'panne, ou simule-en 1 000. Le réglage de départ (0,9 et 0,8) reproduit ' +
            'l\'exemple ci-dessus.',
        },
        { kind: 'subheading', text: 'Pour aller plus loin — le jeu de Monty Hall' },
        {
          kind: 'para',
          text:
            'Une voiture est cachée derrière l\'une de 3 portes, une chèvre derrière chacune des ' +
            'deux autres. Tu choisis une porte. L\'animateur, qui sait où est la voiture, ouvre ' +
            'une autre porte qui cache une chèvre. Puis il te propose de changer. En gardant ta ' +
            'porte, tu gagnes seulement si elle cachait la voiture dès le départ : probabilité ' +
            '$\\frac{1}{3}$. En changeant, tu gagnes dans **tous** les autres cas, car ' +
            'l\'animateur a éliminé la seule autre chèvre : probabilité $\\frac{2}{3}$. Changer ' +
            'double tes chances ! Ce résultat a surpris jusqu\'à des mathématiciens ' +
            'professionnels. Le générateur « Quand l\'intuition se trompe » le reprend avec 4 ou 5 portes.',
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'weightedTree',
            firstLevel: [
              { label: 'voiture', prob: '1⁄3' },
              { label: 'chèvre', prob: '2⁄3' },
            ],
            secondLevel: [
              { fromFirst: 0, label: 'perdu', prob: '1', pathProb: '1⁄3' },
              { fromFirst: 1, label: 'gagné', prob: '1', pathProb: '2⁄3', highlight: true },
            ],
            caption:
              'Stratégie « changer ». 1er niveau : ce que cache la porte choisie au départ. 2e niveau : ' +
              'le résultat après le changement. Si ta porte cachait une chèvre, l\'animateur a ouvert ' +
              'l\'autre porte à chèvre : changer mène forcément à la voiture.',
          },
        },
        {
          kind: 'atelier',
          tag: 'monty-hall-widget',
          label: 'Manipule toi-même : le jeu de Monty Hall',
          caption:
            'Joue une partie : choisis une porte, l\'animateur ouvre une porte à chèvre, ' +
            'puis garde ou change. Simule ensuite 1 000 parties pour chaque stratégie : ' +
            'avec 3 portes, changer gagne environ deux fois sur trois. Fais varier le nombre ' +
            'de portes. La variante « l\'animateur ouvre toutes les autres portes » est un ' +
            'autre jeu, présenté à part.',
        },
        {
          kind: 'entrainement',
          title: 'Probabilités — problèmes',
          generatorId: '6gen33',
          description: [
            'Épreuves répétées et indépendantes, comptage des chemins à k succès dans ' +
              'l\'arbre, « au moins un » par le complément.',
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 33. Probabilités — problèmes »',
        },
        {
          kind: 'entrainement',
          title: 'Quand l\'intuition se trompe',
          generatorId: '6gen76',
          description: [
            'Trois paradoxes classiques où le calcul contredit l\'intuition : les paris du ' +
              'chevalier de Méré, le jeu de Monty Hall, les deux enfants.',
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 76. Quand l\'intuition se trompe »',
        },
        {
          kind: 'entrainement',
          title: 'Détective d\'erreurs : probabilités',
          generatorId: '6gen163',
          description: [
            'Une copie d\'élève contient une ligne fausse. L\'erreur porte sur : contraire de « au moins un », réunion, probabilité ' +
              'conditionnelle inversée, tirage sans remise, chemin d\'arbre, ordre oublié. Trouve la ligne, nomme l\'erreur, corrige.',
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 163. Détective d\'erreurs : probabilités »',
        },
        {
          kind: 'entrainement',
          title: 'Quel jeu choisir ?',
          generatorId: '6gen161',
          description: [
            'Deux jeux de hasard : dés, pièces, urnes avec ou sans remise, roues. Calcule la probabilité ' +
              'exacte de gagner à chacun. Puis choisis le meilleur, ou reconnais qu\'ils se valent.',
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 161. Quel jeu choisir ? »',
        },
      ],
    },
  ],

  formulaire: {
    groups: [
      {
        title: 'Probabilités et ensembles',
        formulas: [
          { text: '$0 \\le P(A) \\le 1$' },
          {
            text: '$P(A) = \\dfrac{n(A)}{n(\\Omega)}$',
            condition: 'issues équiprobables — $n(A)$ : cas favorables, $n(\\Omega)$ : cas possibles',
          },
          { text: '$P(\\bar{A}) = 1-P(A)$' },
          { text: '$P(A \\cup B) = P(A)+P(B)-P(A \\cap B)$' },
          {
            text: '$P(\\bar{A} \\cap \\bar{B}) = 1-P(A \\cup B)$',
            condition: 'jamais $1-P(A)-P(B)$',
          },
        ],
      },
      {
        title: 'Arbres, chemins et dénombrement',
        formulas: [
          { text: 'probabilité d\'un chemin = produit des probabilités des branches' },
          { text: 'probabilité d\'un événement = somme des probabilités de ses chemins' },
          {
            text: '$P(A \\cap B) = P(A) \\times P(B|A)$',
            condition: 'probabilité d\'un chemin de deux branches',
          },
          { text: '$n! = n \\times (n-1) \\times \\ldots \\times 1$' },
          { text: 'dérangement : permutation où aucun objet ne reste à sa place — $D(n) \\neq n!$, par exemple $D(4) = 9$' },
        ],
      },
      {
        title: 'Conditionnement et indépendance',
        formulas: [
          { text: '$P(A|B) = \\dfrac{P(A \\cap B)}{P(B)}$' },
          {
            text: '$P(A \\cap B) = P(A) \\times P(B)$',
            condition: '$A$, $B$ indépendants',
          },
          {
            text: '$A$, $B$ incompatibles et de probabilités non nulles ⟹ $A$, $B$ jamais indépendants',
            condition: 'car $P(A \\cap B) = 0 \\neq P(A) \\times P(B)$',
          },
        ],
      },
      {
        title: 'Probabilités totales et Bayes',
        formulas: [
          {
            text: '$P(A) = \\displaystyle\\sum_i P(A|B_i) \\times P(B_i)$',
            condition: 'sur une partition de $\\Omega$',
          },
          {
            text: '$P(A|B) = \\dfrac{P(B|A) \\times P(A)}{P(B)}$',
            condition: 'théorème de Bayes — retourner le conditionnement',
          },
          {
            text: '$P(A|B) = \\dfrac{P(B|A) \\times P(A)}{P(B|A) \\times P(A) + P(B|\\bar{A}) \\times P(\\bar{A})}$',
            condition: 'théorème de Bayes, $P(B)$ développée sur la partition $A$, $\\bar{A}$',
          },
        ],
      },
      {
        title: 'Épreuves répétées et indépendance',
        formulas: [
          {
            text: '$P(X=k) = N_k \\times p^k(1-p)^{n-k}$',
            condition: '$X$ : nombre de succès en $n$ épreuves ; $N_k$ : nombre de chemins à $k$ succès',
          },
          { text: '$P(\\text{au moins 1 succès}) = 1-(1-p)^n$' },
          {
            text: '$P(\\text{série fonctionne}) = p_1 \\times p_2$',
            condition: 'composants indépendants de probabilités de fonctionnement $p_1$, $p_2$',
          },
          {
            text: '$P(\\text{parallèle fonctionne}) = 1-(1-p_1)(1-p_2)$',
            condition: 'composants indépendants de probabilités de fonctionnement $p_1$, $p_2$',
          },
        ],
      },
    ],
  },

  recap: {
    table: {
      headers: ['Notion', 'Point clé'],
      rows: [
        ['Événement', R`partie de l'univers $\Omega$ (catégorie d'épreuves) ; contraire : $A \cup \bar{A} = \Omega$ et $A \cap \bar{A} = \emptyset$`],
        ['Ou, et', R`« $A$ ou $B$ » $= A \cup B$ ; « $A$ et $B$ » $= A \cap B$ ; incompatibles : $A \cap B = \emptyset$`],
        ['Fréquence', 'se stabilise vers la probabilité a posteriori (loi des grands nombres) ; l\'écart fluctue en $\\dfrac{1}{\\sqrt{n}}$'],
        ['Probabilité', '$0 \\leq P(A) \\leq 1$ ; équiprobabilité : $\\dfrac{\\text{favorables}}{\\text{possibles}}$'],
        ['Union', '$P(A \\cup B)=P(A)+P(B)-P(A \\cap B)$'],
        ['Arbre pondéré', 'chemin → produit ; événement (plusieurs chemins) → somme'],
        ['Avec/sans remise', 'avec remise : tirages successifs indépendants ; sans remise : le 1er tirage modifie les probabilités du 2e'],
        ['Diagramme cartésien', 'deux tirages : grille des issues équiprobables (36 pour deux dés ; sans remise, la diagonale disparaît)'],
        ['Complémentaire', '$P(\\bar{A} \\cap \\bar{B})=1-P(A \\cup B)$, jamais $1-P(A)-P(B)$'],
        ['Dérangement', '$D(n) \\neq n!$ ; $D(4)=9$'],
        ['Conditionnement', '$P(A\\mid B)=\\dfrac{P(A \\cap B)}{P(B)} \\neq P(B\\mid A)$'],
        ['Loi du produit', R`$P(A \cap B) = P(A) \times P(B\mid A)$ : on multiplie le long d'un chemin`],
        ['Indépendance', '$P(A \\cap B)=P(A) \\times P(B)$ — toujours vérifiée, jamais devinée'],
        ['Incompatibilité', '$P(A \\cap B)=0 \\Rightarrow$ jamais indépendants si $P(A)$ et $P(B)$ sont non nulles'],
        ['Probabilités totales', '$P(A)=\\sum P(A\\mid B_i) \\times P(B_i)$ sur une partition'],
        ['Théorème de Bayes', '$P(A\\mid B)=\\dfrac{P(B\\mid A) \\times P(A)}{P(B)}$'],
        [
          'Épreuves répétées',
          'compter les chemins à $k$ succès dans l’arbre, $\\times p^k(1-p)^{n-k}$',
        ],
        ['Au moins un', '$1-P(\\text{aucun})$, jamais une somme de probabilités'],
        ['Série / parallèle', 'série : $p_1 \\times p_2$ ; parallèle : $1-(1-p_1)(1-p_2)$'],
      ],
    },
    entrainement: {
      kind: 'entrainement',
      title: 'Les probabilités — quiz vrai/faux',
      generatorId: '6gen69',
      description: ['Quiz de révision transversal à tout le chapitre.'],
      chantier: '6e-6h',
      whereLabel: '6e (6h) → « 69. Quiz vrai/faux — Les probabilités »',
    },
  },
}
