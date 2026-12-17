import type { ChapterSection } from '../../../types'

/**
 * 6e (4h) — Probabilité, partie « Expériences et événements » (points 1 et 2).
 * Manuel 4h, synthèses 1 (5.1 expérience aléatoire, 5.2 catégorie d'épreuves Ω, 5.3 événement, tableau d'exemples,
 * remarque sur les phénomènes naturels, 5.4 élémentaire, 5.5 réalisé ⁄ impossible, 5.6 certain, 5.7 contraires) et 2
 * (5.8 « A ou B » ⁄ « A et B », 5.9 indépendants, 5.10 incompatibles), exercices 2, 3, 5 et 11 (reformulés, autres
 * nombres quand c'est possible). Le manuel dit « catégorie d'épreuves » ; on ajoute « on dit aussi univers ».
 * Repris de `6e-6h/probabilites` (point « Probabilités et ensembles », inchangé) : image du sac opaque, figures de Venn
 * « A ou B » ⁄ « A et B ». Aucun atelier, aucune carte « S'entraîner » (les générateurs commencent au point 3).
 * Nombres recalculés : `scratchpad/6e4h/ch5/cours/calculs.py`.
 */

const R = String.raw

export const sectionsEvenements: ChapterSection[] = [
  {
    id: 'experience-aleatoire',
    number: 1,
    title: 'Qu’appelle-t-on expérience aléatoire ? Qu’appelle-t-on événement ?',
    kicker: 'expérience aléatoire, catégorie d’épreuves Ω, événement, contraire',
    titreCourt: 'Expérience et événements',
    partie: 'Expériences et événements',
    essentiel: [
      R`Une **expérience aléatoire** se répète dans les mêmes conditions. On connaît d'avance tous ses résultats possibles, mais le hasard choisit celui qui sort.`,
      R`L'ensemble de tous les résultats possibles est la **catégorie d'épreuves** $\Omega$ (on dit aussi l'univers). Un **événement** est une partie de $\Omega$.`,
      R`Un événement peut être élémentaire (un seul résultat), impossible ($\emptyset$) ou certain ($\Omega$). Le contraire de $A$ se note $\overline{A}$ : il est réalisé quand $A$ ne l'est pas.`,
    ],
    enTroisPhrases: [
      R`Une expérience aléatoire a plusieurs résultats possibles, et le hasard choisit lequel sort.`,
      R`On range tous ces résultats dans la catégorie d'épreuves $\Omega$ ; un événement en est une partie.`,
      R`Le contraire $\overline{A}$ contient tous les résultats de $\Omega$ qui ne sont pas dans $A$.`,
    ],
    cartes: [
      { question: R`On lance un dé à 6 faces. Quelle est la catégorie d'épreuves ?`, reponse: R`$\Omega = \{1\,;2\,;3\,;4\,;5\,;6\}$.` },
      { question: R`Que veut dire « l'événement $A$ est réalisé » ?`, reponse: R`Le résultat obtenu appartient à $A$.` },
      { question: R`Avec deux dés, quel est le contraire de « la somme est paire » ?`, reponse: R`« La somme est impaire » : $\{3\,;5\,;7\,;9\,;11\}$.` },
      { question: R`Un événement élémentaire, c'est quoi ?`, reponse: R`Un événement qui ne contient qu'**un seul** résultat, par exemple « obtenir 6 ».` },
    ],
    blocks: [
      {
        kind: 'intuition',
        label: 'Un sac opaque',
        text: R`Imagine un sac opaque rempli de billes de couleurs différentes. Tu ne sais jamais à l'avance quelle bille tu vas tirer. Mais tu sais très bien quelles couleurs sont dans le sac. C'est cela, une expérience aléatoire : tu connais tous les résultats possibles, sans savoir lequel va sortir.`,
      },
      {
        kind: 'definition',
        label: 'Expérience aléatoire',
        items: [
          R`Une **expérience aléatoire** est une expérience qui respecte trois conditions.`,
          R`On peut la répéter autant de fois qu'on veut, dans les mêmes conditions.`,
          R`Avant de la faire, on connaît l'ensemble de tous ses résultats possibles.`,
          R`On ne peut pas prédire avec certitude le résultat : il est dû au hasard.`,
        ],
      },
      {
        kind: 'para',
        text: R`Le résultat que l'on observe vraiment s'appelle une **issue** de l'expérience. Au lancer d'un dé, l'issue est le nombre lu sur la face du dessus.`,
      },
      {
        kind: 'definition',
        label: 'Catégorie d’épreuves',
        items: [
          R`L'ensemble de tous les résultats possibles d'une expérience aléatoire est la **catégorie d'épreuves**. On la note $\Omega$ (on lit « oméga »).`,
          R`On dit aussi l'univers de l'expérience.`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'la catégorie d’épreuves d’un dé',
        formula: R`On lance un dé cubique bien équilibré et on lit le nombre sur la face du dessus. Quelle est la catégorie d'épreuves ?`,
        steps: [
          { tag: 'prévoir', text: R`On ne peut pas prévoir le résultat, mais on connaît tous les résultats possibles.` },
          { tag: 'lister', text: R`Ce sont les six nombres de 1 à 6.` },
        ],
        result: { tag: 'résultat', text: R`$\Omega = \{1\,;2\,;3\,;4\,;5\,;6\}$` },
      },
      {
        kind: 'definition',
        label: 'Événement',
        items: [
          R`Un **événement** est une partie des résultats possibles : c'est un sous-ensemble de $\Omega$. On le décrit souvent par une phrase.`,
          R`On le note par une lettre majuscule : $A$, $B$, $C$… On peut aussi le désigner par la phrase qui le décrit.`,
        ],
      },
      {
        kind: 'para',
        text: R`Le tableau ci-dessous donne quatre expériences aléatoires, leur catégorie d'épreuves et quelques événements. Chaque événement s'écrit comme un ensemble de résultats.`,
      },
      {
        kind: 'featureTable',
        headers: ['Expérience', 'Catégorie d’épreuves', 'Événement'],
        rows: [
          [R`Lancer un dé`, R`$\{1\,;2\,;\ldots\,;6\}$`, R`$A$ « nombre pair » : $\{2\,;4\,;6\}$`],
          [R`Lancer une pièce de monnaie`, R`$\{P\,;F\}$`, R`$B$ « pile » : $\{P\}$`],
          [R`Lancer deux dés et lire la somme`, R`$\{2\,;3\,;\ldots\,;12\}$`, R`$C$ « somme égale à 9 » : $\{9\}$`],
          ['', '', R`$D$ « somme paire » : $\{2\,;4\,;6\,;8\,;10\,;12\}$`],
          ['', '', R`$E$ « somme impaire » : $\{3\,;5\,;7\,;9\,;11\}$`],
          ['', '', R`$F$ « somme au plus 12 » : $\Omega$`],
          ['', '', R`$G$ « somme égale à 13 » : $\emptyset$`],
          [R`Mesurer la durée de vie d'une ampoule, en heures`, R`$[0\,;+\infty[$`, R`$H$ « entre 1 000 h et 2 000 h » : $[1\,000\,;2\,000]$`],
        ],
      },
      {
        kind: 'para',
        text: R`On observe aussi des phénomènes naturels : un séisme, la météo, l'évolution des prix. On les traite comme des expériences aléatoires. Il faut alors fixer des conditions précises et une façon de faire les relevés, toujours la même.`,
      },
      {
        kind: 'definition',
        label: 'Élémentaire, réalisé, impossible, certain',
        items: [
          R`Un événement qui ne contient qu'un seul résultat est un **événement élémentaire**. Exemples : $B$ « pile » et $C$ « somme égale à 9 ».`,
          R`Un événement est **réalisé** quand l'issue de l'expérience lui appartient.`,
          R`Un événement qui ne se réalise jamais est un **événement impossible**. On le note $\emptyset$, comme l'ensemble vide. Exemple : $G$ « somme égale à 13 ».`,
          R`Un événement qui se réalise toujours est un **événement certain**. C'est $\Omega$ tout entier. Exemple : $F$ « somme au plus 12 ».`,
        ],
      },
      {
        kind: 'definition',
        label: 'Événements contraires',
        items: [
          R`Deux événements d'une même expérience sont **contraires** quand ils se partagent tous les résultats possibles, sans en avoir aucun en commun.`,
          R`Le contraire de $A$ se note $\overline{A}$ (on lit « $A$ barre »). $\overline{A}$ est réalisé exactement quand $A$ ne l'est pas.`,
          R`Exemple : $D$ « somme paire » et $E$ « somme impaire » sont contraires. On écrit $D = \overline{E}$ et $E = \overline{D}$.`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'un dé à 12 faces',
        formula: R`On lance une fois un dé à 12 faces bien équilibré, numérotées de 1 à 12. Donne la catégorie d'épreuves. Cite un événement impossible, un événement élémentaire et un événement certain. Écris l'événement « obtenir un multiple de 4 ».`,
        steps: [
          { tag: 'catégorie d’épreuves', text: R`$\Omega = \{1\,;2\,;3\,;\ldots\,;12\}$ : 12 résultats possibles.` },
          { tag: 'impossible', text: R`« obtenir 15 » : aucune face ne porte 15, c'est $\emptyset$.` },
          { tag: 'élémentaire', text: R`« obtenir 7 » $= \{7\}$ : un seul résultat.` },
          { tag: 'certain', text: R`« obtenir un nombre entier entre 1 et 12 » : c'est $\Omega$.` },
        ],
        result: { tag: 'résultat', text: R`« obtenir un multiple de 4 » $= \{4\,;8\,;12\}$` },
      },
      {
        kind: 'exemple',
        badge: 'trois lancers d’une pièce',
        formula: R`On lance trois fois de suite une pièce de monnaie et on note la suite des piles ($P$) et des faces ($F$). Écris $\Omega$, puis $A$ « obtenir deux piles et une face » et son contraire.`,
        steps: [
          { tag: 'catégorie d’épreuves', text: R`$\Omega = \{PPP\,;PPF\,;PFP\,;FPP\,;$ $PFF\,;FPF\,;FFP\,;FFF\}$ : 8 suites possibles.` },
          { tag: 'l’événement A', text: R`$A = \{PPF\,;PFP\,;FPP\}$ : la face peut arriver au 1er, au 2e ou au 3e lancer.` },
          { tag: 'son contraire', text: R`$\overline{A}$ contient les 5 autres suites : $\{PPP\,;PFF\,;FPF\,;FFP\,;FFF\}$.` },
        ],
        result: { tag: 'résultat', text: R`$A$ a 3 résultats, $\overline{A}$ en a 5, et $3 + 5 = 8$ : à eux deux, ils remplissent $\Omega$` },
      },
      {
        kind: 'attention',
        label: 'Bien lire ce qu’on observe',
        text: R`Avec deux dés, tout dépend de ce qu'on note. Si on lit seulement la somme, $\Omega = \{2\,;3\,;\ldots\,;12\}$ a 11 résultats. Si on note le couple (dé rouge ; dé noir), $\Omega$ a 36 résultats, de $(1\,;1)$ à $(6\,;6)$. Écris toujours ce que tu observes avant d'écrire $\Omega$.`,
      },
      {
        kind: 'historique',
        titre: 'Hasard, aléa, chance : trois mots venus des dés',
        text: R`Le mot **hasard** viendrait de l'arabe « az-zahr », qui désigne le dé à jouer. En latin, « alea » veut dire « jeu de dés ». Il a donné notre mot **aléatoire**. Et **chance** vient du latin « cadere », tomber : c'est la façon dont tombent les dés. Les questions des joueurs de dés du 17e siècle sont d'ailleurs à l'origine du calcul des probabilités.`,
      },
      {
        kind: 'application',
        titre: 'Le tirage du Lotto, une expérience aléatoire surveillée',
        text: R`Au Lotto, des boules numérotées tournent dans une machine, puis sortent une à une. C'est une expérience aléatoire : on connaît tous les numéros possibles, mais personne ne peut prévoir ceux qui sortent. Pour que les conditions soient toujours les mêmes, les boules sont pesées et la machine est contrôlée. Un huissier assiste au tirage.`,
        domaines: ['Jeux de hasard', 'Vie quotidienne'],
        image: {
          src: '/images/application/lottery-balls.jpg',
          alt: 'Boules numérotées dans un tambour de loterie',
          caption: 'Boules numérotées dans un tambour de loterie. elizaIO, CC BY-SA 2.0, via Wikimedia Commons.',
        },
      },
    ],
  },

  {
    id: 'operations-evenements',
    number: 2,
    title: 'Quelles sont les notions importantes qui relient deux événements ?',
    kicker: 'A ou B (A ∪ B), A et B (A ∩ B), indépendants, incompatibles',
    titreCourt: 'Ou, et, indépendants',
    partie: 'Expériences et événements',
    essentiel: [
      R`« $A$ ou $B$ », noté aussi $A \cup B$, est réalisé quand $A$ ou $B$ ou les deux se réalisent. « $A$ et $B$ », noté aussi $A \cap B$, est réalisé quand $A$ et $B$ se réalisent en même temps.`,
      R`$A$ et $B$ sont **indépendants** si la réalisation de l'un ne change pas la probabilité de l'autre.`,
      R`$A$ et $B$ sont **incompatibles** s'ils ne peuvent pas se réaliser en même temps : « $A$ et $B$ » est alors impossible.`,
    ],
    enTroisPhrases: [
      R`On combine deux événements avec « ou » (au moins un des deux) et « et » (les deux à la fois).`,
      R`Indépendants : l'un ne change pas la probabilité de l'autre.`,
      R`Incompatibles : ils ne peuvent pas arriver ensemble, et ce n'est pas la même chose qu'indépendants.`,
    ],
    cartes: [
      { question: R`Au dé, $A = \{2\,;4\,;6\}$ et $B = \{4\,;5\,;6\}$. Que valent $A \cup B$ et $A \cap B$ ?`, reponse: R`$A \cup B = \{2\,;4\,;5\,;6\}$ et $A \cap B = \{4\,;6\}$.` },
      { question: R`Deux événements incompatibles : que vaut « $A$ et $B$ » ?`, reponse: R`C'est l'événement impossible : $A \cap B = \emptyset$.` },
      { question: R`On tire deux boules d'une urne **avec** remise. Les deux tirages sont-ils indépendants ?`, reponse: R`Oui : l'urne est la même au second tirage.` },
      { question: R`Dans « $A$ ou $B$ », le cas où $A$ et $B$ se réalisent tous les deux compte-t-il ?`, reponse: R`Oui : en mathématiques, « ou » veut dire « l'un, l'autre ou les deux ».` },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`Une même expérience aléatoire a souvent plusieurs événements intéressants. On peut les combiner, comme on combine des ensembles.`,
      },
      {
        kind: 'definition',
        label: 'Opérations sur les événements',
        items: [
          R`L'événement « $A$ ou $B$ », noté aussi $A \cup B$ (on lit « $A$ union $B$ »), est réalisé quand $A$ se réalise, ou $B$, ou les deux.`,
          R`L'événement « $A$ et $B$ », noté aussi $A \cap B$ (on lit « $A$ inter $B$ »), est réalisé quand $A$ et $B$ se réalisent en même temps.`,
        ],
      },
      {
        kind: 'illustrationGroup',
        items: [
          { kind: 'vennDiagram', labelA: 'A', labelB: 'B', mode: 'highlightUnion', caption: R`« $A$ ou $B$ » $= A \cup B$ : réalisé dès que l'**un au moins** des deux se réalise.` },
          { kind: 'vennDiagram', labelA: 'A', labelB: 'B', mode: 'highlightIntersection', caption: R`« $A$ et $B$ » $= A \cap B$ : réalisé seulement si les **deux** se réalisent en même temps.` },
        ],
      },
      {
        kind: 'rappel',
        label: 'Ce que tu sais déjà',
        items: [
          R`Tu as déjà rencontré le symbole $\cup$ pour réunir deux intervalles, en 4e ([[4e/equations-inequations-second-degre#inequation-second-degre]]). Ici, il réunit deux ensembles de résultats.`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'ou et et avec un dé',
        formula: R`On lance un dé. $A$ : « obtenir un nombre pair » et $B$ : « obtenir au moins 4 ». Écris « $A$ ou $B$ » et « $A$ et $B$ ».`,
        steps: [
          { tag: 'les ensembles', text: R`$A = \{2\,;4\,;6\}$ et $B = \{4\,;5\,;6\}$.` },
          { tag: 'A ou B', text: R`On garde tout ce qui est dans $A$ ou dans $B$ : $A \cup B = \{2\,;4\,;5\,;6\}$.` },
          { tag: 'A et B', text: R`On garde seulement ce qui est dans les deux : $A \cap B = \{4\,;6\}$.` },
        ],
        result: { tag: 'résultat', text: R`$A \cup B = \{2\,;4\,;5\,;6\}$ et $A \cap B = \{4\,;6\}$` },
      },
      {
        kind: 'exemple',
        badge: 'ou et et avec un jeu de cartes',
        formula: R`On tire une carte d'un jeu de 52 cartes. $A$ : « tirer un cœur » et $B$ : « tirer un roi ». Décris « $A$ ou $B$ » et « $A$ et $B$ ».`,
        steps: [
          { tag: 'A ou B', text: R`Tirer un cœur ou un roi : les 13 cœurs et les 3 autres rois, soit 16 cartes.` },
          { tag: 'A et B', text: R`Tirer une carte qui est à la fois un cœur et un roi : le roi de cœur.` },
        ],
        result: { tag: 'résultat', text: R`« $A$ ou $B$ » compte 16 cartes, « $A$ et $B$ » une seule` },
      },
      {
        kind: 'attention',
        label: 'Le « ou » des mathématiques',
        text: R`Dans la vie, « fromage ou dessert » veut souvent dire l'un ou l'autre, pas les deux. En mathématiques, « $A$ ou $B$ » accepte aussi le cas où les deux se réalisent. Le roi de cœur fait bien partie de « cœur ou roi ».`,
      },
      {
        kind: 'definition',
        label: 'Événements indépendants',
        items: [
          R`Deux événements $A$ et $B$ sont **indépendants** si la réalisation de l'un ne modifie pas la probabilité de la réalisation de l'autre.`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'deux tirages avec remise',
        formula: R`Une urne contient 5 boules rouges et 3 boules vertes. On tire une boule, on note sa couleur et on la remet dans l'urne. Puis on tire une seconde boule. $A$ : « la première boule est rouge » et $B$ : « la seconde boule est verte ».`,
        steps: [
          { tag: 'avec remise', text: R`Après le premier tirage, l'urne contient de nouveau 5 rouges et 3 vertes.` },
          { tag: 'conclure', text: R`Que la première boule soit rouge ou non, la seconde a les mêmes chances d'être verte.` },
        ],
        result: { tag: 'résultat', text: R`$A$ et $B$ sont indépendants` },
      },
      {
        kind: 'definition',
        label: 'Événements incompatibles',
        items: [
          R`Deux événements $A$ et $B$ sont **incompatibles** s'ils ne peuvent pas se réaliser en même temps. L'événement « $A$ et $B$ » est alors impossible : $A \cap B = \emptyset$.`,
          R`Exemple : on tire une carte d'un jeu de 52 cartes. « Tirer une carte noire » et « tirer un cœur » sont incompatibles, car les cœurs sont rouges.`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'indépendants ou pas ?',
        formula: R`Dans chaque situation, les deux résultats sont-ils indépendants ? (a) On jette un dé et une pièce, et on note le couple. (b) On tire deux billes l'une après l'autre, **sans** remise, d'une boîte de billes de couleurs différentes. (c) Deux joueurs tirent un penalty l'un après l'autre. (d) On tire les boules du Lotto une à une.`,
        steps: [
          { tag: '(a)', text: R`Oui : le dé ne sait rien de la pièce. Le résultat de l'un ne change pas les chances de l'autre.` },
          { tag: '(b)', text: R`Non : la première bille n'est pas remise. La boîte a changé, donc les chances de la seconde bille aussi.` },
          { tag: '(c)', text: R`Oui si le premier tir n'influence pas le second. C'est le modèle qu'on choisit en général. Mais un joueur stressé par le tir raté de l'autre fausse ce modèle.` },
          { tag: '(d)', text: R`Non : une boule sortie ne revient pas dans la machine. Les tirages se font sans remise.` },
        ],
        result: { tag: 'à retenir', text: R`avec remise, des tirages successifs sont indépendants ; sans remise, ils ne le sont pas` },
      },
      {
        kind: 'piege',
        label: 'Incompatibles n’est pas indépendants',
        text: R`On confond souvent les deux mots. Deux événements incompatibles se gênent au maximum : si l'un se réalise, l'autre devient impossible. Sa probabilité tombe à 0. Ils ne sont donc **pas** indépendants, sauf si l'un des deux est déjà impossible. Tu le vérifieras par un calcul au point [[#proprietes]].`,
      },
      {
        kind: 'application',
        titre: 'Les mots « ET » et « OU » d’un moteur de recherche',
        text: R`Dans le catalogue d'une bibliothèque, tu cherches des livres sur les chats et sur les chiens. Avec « chats ET chiens », tu obtiens les livres qui parlent des deux : c'est l'intersection. Avec « chats OU chiens », tu obtiens ceux qui parlent de l'un, de l'autre ou des deux : c'est l'union. La seconde liste est donc toujours au moins aussi longue que la première.`,
        domaines: ['Informatique', 'Recherche documentaire'],
      },
      {
        kind: 'entrainement',
        title: 'Indépendants ou incompatibles ?',
        generatorId: '64gen60',
        description: ['Calcule ce qu\'il faut, puis décide : les deux événements sont-ils indépendants, incompatibles, ou ni l\'un ni l\'autre ?'],
        chantier: '6e-4h',
        whereLabel: '6e (4h) → « 5. Probabilité »',
      },
    ],
  },
]
