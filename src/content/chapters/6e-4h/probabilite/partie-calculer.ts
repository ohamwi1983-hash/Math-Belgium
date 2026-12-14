import type { ChapterSection } from '../../../types'

/**
 * 6e (4h) — Probabilité, partie « Calculer une probabilité » (points 3 à 5).
 * Manuel 4h, explorations 1 (dé truqué), 2 (dé bien équilibré) et 3 (deux dés), synthèses 3 (probabilité a posteriori :
 * fréquence qui se stabilise, relevés des 26 élèves ; probabilité a priori), 4 (tableau fréquences ⁄ probabilités,
 * impossible, certain, A ou B, incompatibles, contraire, produit) et 5 (5.11 équiprobabilité, cas favorables ⁄ cas
 * possibles, contre-exemple des deux dés), exercices 1, 4, 5, 9, 10, 15, 16, 18, 20 a, 21, 24, 31, 36 (reformulés,
 * autres nombres quand c'est possible). Imprécision du manuel NON recopiée : « A impossible ⇔ P(A) = 0 » et « A certain
 * ⇔ P(A) = 1 » sont écrits « ⇒ », avec la remarque sur Ω fini (synthèse 4). Repris de `6e-6h/probabilites` (point
 * « Probabilités et ensembles », inchangé) : relevés des 26 élèves (`frequencyStabilization`), contre-exemple des deux
 * dés, cible circulaire (`vectorPlane.regions`), ateliers `stabilisation-frequences-widget` et `deux-des-widget`.
 * Cartes : 64gen58 (point 3), 64gen60 et 64gen65 (point 4), 64gen62 (point 5). Nombres recalculés :
 * `scratchpad/6e4h/ch5/cours/calculs.py`.
 */

const R = String.raw

export const sectionsCalculer: ChapterSection[] = [
  {
    id: 'frequence-probabilite',
    number: 3,
    title: 'Qu’appelle-t-on probabilité d’un événement ? Comment la déterminer ?',
    kicker: 'a posteriori : la fréquence se stabilise — a priori : on la connaît sans expérience',
    titreCourt: 'Fréquence et probabilité',
    partie: 'Calculer une probabilité',
    essentiel: [
      R`On répète une expérience aléatoire un très grand nombre de fois. La fréquence d'un événement se rapproche alors d'une valeur : elle se stabilise. Cette valeur est la **probabilité a posteriori** (ou expérimentale) de l'événement.`,
      R`Parfois, on connaît la probabilité sans expérience, grâce à la symétrie de l'objet ou à l'énoncé : c'est la **probabilité a priori**. Exemple : $\dfrac{1}{6}$ pour chaque face d'un dé bien équilibré.`,
    ],
    enTroisPhrases: [
      R`Une probabilité est un nombre entre 0 et 1 qui mesure la chance qu'un événement se réalise.`,
      R`A posteriori : on répète l'expérience, et la valeur où la fréquence se stabilise est la probabilité.`,
      R`A priori : on la connaît sans expérience, par exemple $\dfrac{1}{6}$ pour une face d'un dé équilibré.`,
    ],
    cartes: [
      { question: R`Que fait la fréquence de « pile » quand on lance une pièce de plus en plus souvent ?`, reponse: R`Elle oscille de moins en moins et se stabilise près de $0{,}5$.` },
      { question: R`Une classe compte 12 filles et 14 garçons. On tire un nom au hasard : probabilité d'un garçon ?`, reponse: R`$\dfrac{14}{26} = \dfrac{7}{13}$ : une probabilité a priori.` },
      { question: R`Sur 6 000 lancers d'un dé, le 5 sort 1 395 fois. Que penses-tu de ce dé ?`, reponse: R`Fréquence $\approx 0{,}233$, loin de $\dfrac{1}{6} \approx 0{,}167$ : le dé est sans doute truqué.` },
    ],
    blocks: [
      {
        kind: 'intuition',
        label: 'Ce dé est-il truqué ?',
        text: R`On te prête un dé. Comment savoir s'il est truqué ? Une seule façon sûre : le lancer, encore et encore. Au début, les résultats semblent désordonnés. Mais après des milliers de lancers, chaque face sort une part presque fixe du temps. Cette part te renseigne sur le dé.`,
      },
      {
        kind: 'rappel',
        label: 'Ce que tu sais déjà',
        items: [
          R`La fréquence d'une valeur, c'est son effectif divisé par l'effectif total, souvent en % ([[4e/statistique-descriptive#frequences]]). On l'emploie ici pour un événement : nombre de fois où il est arrivé, divisé par le nombre d'essais.`,
        ],
      },
      {
        kind: 'definition',
        label: 'Probabilité a posteriori',
        items: [
          R`On répète une expérience aléatoire un très grand nombre de fois, dans les mêmes conditions. La fréquence d'un événement se rapproche alors de plus en plus d'une valeur : on dit qu'elle se stabilise.`,
          R`Cette valeur est la **probabilité a posteriori**, ou probabilité expérimentale, de l'événement.`,
        ],
      },
      {
        kind: 'para',
        text: R`Exemple : les 26 élèves d'une classe lancent chacun 10 fois une pièce bien équilibrée. On additionne les « pile » au fur et à mesure : ce sont les effectifs cumulés. On calcule chaque fois la fréquence cumulée de « pile ».`,
      },
      {
        kind: 'featureTable',
        headers: ['Nombre de lancers', 'Piles (cumulés)', 'Fréquence cumulée'],
        rows: [
          ['10', '7', R`$0{,}700$`],
          ['50', '28', R`$0{,}560$`],
          ['100', '49', R`$0{,}490$`],
          ['150', '73', R`$0{,}487$`],
          ['200', '97', R`$0{,}485$`],
          ['260', '131', R`$0{,}504$`],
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
          xAxisLabel: 'nombre de lancers',
          yAxisLabel: 'fréquence',
          caption: R`Les 26 relevés des élèves, 10 lancers à la fois. La fréquence cumulée de « pile » oscille de moins en moins et se stabilise près de $0{,}5$.`,
        },
      },
      {
        kind: 'para',
        text: R`Plus le nombre de lancers augmente, plus la fréquence reste proche de $0{,}5$. On retient donc $0{,}5$ comme probabilité a posteriori de l'événement « obtenir pile ».`,
      },
      {
        kind: 'exemple',
        badge: 'un dé suspect lancé 6 000 fois',
        formula: R`On lance un dé 6 000 fois. Les faces 1 à 6 sortent dans l'ordre 998, 602, 1 003, 1 001, 1 395 et 1 001 fois. Estime la probabilité de chaque face. Le dé est-il bien équilibré ?`,
        steps: [
          { tag: 'fréquences', text: R`$\dfrac{998}{6\,000} \approx 0{,}166$, $\dfrac{602}{6\,000} \approx 0{,}100$, $\dfrac{1\,395}{6\,000} \approx 0{,}233$, et environ $0{,}167$ pour les faces 3, 4 et 6.` },
          { tag: 'comparer', text: R`Pour un dé bien équilibré, on attendrait environ $\dfrac{1}{6} \approx 0{,}167$ pour chaque face.` },
        ],
        result: { tag: 'résultat', text: R`le 2 sort trop peu (probabilité estimée $\approx 0{,}100$) et le 5 trop souvent ($\approx 0{,}233$) : ce dé est sans doute truqué` },
      },
      {
        kind: 'definition',
        label: 'Probabilité a priori',
        items: [
          R`Dans certaines expériences, on connaît la probabilité d'un événement sans rien expérimenter avant. On dit que cette probabilité est intuitive, ou connue **a priori**.`,
          R`Exemple : un dé bien équilibré n'a aucune face favorite. Chaque face a donc la probabilité $\dfrac{1}{6}$ de sortir.`,
          R`Exemple : on tire au hasard le nom d'un élève d'une classe de 12 filles et 14 garçons. La probabilité de tirer un garçon est $\dfrac{14}{26} = \dfrac{7}{13}$.`,
        ],
      },
      {
        kind: 'astuce',
        label: 'Les deux probabilités doivent se rejoindre',
        text: R`Pour une pièce ou un dé bien équilibrés, la probabilité a posteriori et la probabilité a priori se rapprochent de la même valeur. Si la fréquence se stabilise **loin** de la valeur attendue, c'est le signe que l'objet est truqué.`,
      },
      {
        kind: 'exemple',
        badge: 'estimer la chance d’un 421',
        formula: R`Au jeu du 421, on lance trois dés et on espère un 4, un 2 et un 1. Un tableur simule 10 séries de 1 000 lancers. Il compte les 421 : 30, 24, 28, 31, 22, 26, 29, 25, 27 et 30. Estime la probabilité d'obtenir 421.`,
        steps: [
          { tag: 'total', text: R`$30 + 24 + 28 + 31 + 22$ $ {}+ 26 + 29 + 25 + 27 + 30$ $ {}= 272$ fois 421 sur $10\,000$ lancers.` },
          { tag: 'fréquence', text: R`$\dfrac{272}{10\,000} = 0{,}0272$.` },
          { tag: 'comparer', text: R`On calculera au point [[#equiprobabilite]] la probabilité a priori : $\dfrac{1}{36} \approx 0{,}0278$. Les deux valeurs sont très proches.` },
        ],
        result: { tag: 'résultat', text: R`la probabilité d'obtenir 421 est d'environ $0{,}027$` },
      },
      {
        kind: 'exemple',
        badge: 'le lièvre et la tortue',
        formula: R`Au jeu du lièvre et de la tortue, on lance un dé. Si on obtient 6, le lièvre bondit à l'arrivée et gagne. Sinon, la tortue avance d'une case. Elle gagne si elle franchit 6 cases avant le premier 6. Sur 40 parties simulées, la tortue en gagne 13. Qui a le plus de chances de gagner ?`,
        steps: [
          { tag: 'a posteriori', text: R`Fréquence des victoires de la tortue : $\dfrac{13}{40} = 0{,}325$. Celle du lièvre : $\dfrac{27}{40} = 0{,}675$.` },
          { tag: 'a priori', text: R`Au point [[#proprietes]], on calculera la vraie probabilité : $\left(\dfrac{5}{6}\right)^6 \approx 0{,}335$ pour la tortue.` },
        ],
        result: { tag: 'résultat', text: R`le lièvre gagne environ deux parties sur trois, même si la tortue avance bien plus souvent que lui` },
      },
      {
        kind: 'atelier',
        tag: 'stabilisation-frequences-widget',
        label: 'Manipule toi-même : la fréquence se stabilise',
        caption:
          'Lance une pièce, un dé ou un dé mystère par paquets de 10, 100 ou 1 000 lancers. ' +
          'Superpose plusieurs séries : au début, elles s\'écartent beaucoup. Puis elles se resserrent autour de la ' +
          'probabilité. Démasque le dé mystère pour vérifier s\'il était truqué.',
      },
      {
        kind: 'historique',
        titre: 'Des milliers de pièces lancées à la main',
        text: R`Au 18e siècle, le naturaliste **Buffon** lance une pièce 4 040 fois : il obtient 2 048 fois pile, une fréquence d'environ $0{,}507$. Vers 1900, le statisticien **Karl Pearson** fait mieux : 24 000 lancers, 12 012 piles, soit environ $0{,}5005$. Ils vérifient ainsi la **loi des grands nombres**, démontrée par **Jacques Bernoulli**. Elle paraît en 1713 dans son livre « L'art de conjecturer », publié après sa mort.`,
        image: {
          src: '/images/historique/bernoulli-jacob.jpg',
          alt: 'Portrait de Jacques Bernoulli',
          caption: 'Jacques Bernoulli (1655–1705), portrait d\'époque.',
        },
      },
      {
        kind: 'application',
        titre: 'Pourquoi la météo annonce « 70 % de chances de pluie »',
        text: R`Ce « 70 % » n'est pas une probabilité a priori : il n'y a pas de cas à compter pour la pluie. C'est une probabilité a posteriori. Les services météo cherchent, dans leurs archives, les journées passées qui ressemblaient à demain : même pression, même humidité, mêmes vents. Il a plu 7 fois sur 10 lors de ces journées : on annonce 70 %.`,
        domaines: ['Météorologie', 'Statistique'],
        image: {
          src: '/images/application/meteo-radar.jpg',
          alt: 'Station météorologique avec pluviomètre et radar Doppler',
          caption: 'Pluviomètre et radar Doppler à un bureau du National Weather Service (États-Unis). Photo : Famartin, CC BY-SA 4.0, via Wikimedia Commons.',
        },
      },
      {
        kind: 'entrainement',
        title: 'Fréquence et probabilité',
        generatorId: '64gen58',
        description: ['Compare des fréquences observées à une probabilité : dé équilibré ou truqué, estimation d\'une probabilité par la fréquence.'],
        chantier: '6e-4h',
        whereLabel: '6e (4h) → « 5. Probabilité »',
      },
    ],
  },

  {
    id: 'proprietes',
    number: 4,
    title: 'Quelles sont les propriétés des probabilités ?',
    kicker: '0 ≤ P(A) ≤ 1, P(A ou B), P(Ā) = 1 − P(A), P(A et B) = P(A) × P(B) si indépendants',
    titreCourt: 'Propriétés',
    partie: 'Calculer une probabilité',
    essentiel: [
      R`$0 \leq P(A) \leq 1$. La somme des probabilités des événements élémentaires vaut 1. Un événement impossible a une probabilité nulle, un événement certain une probabilité égale à 1.`,
      R`$P(A \text{ ou } B) = P(A) + P(B)$ $- P(A \text{ et } B)$. Si $A$ et $B$ sont incompatibles : $P(A \text{ ou } B) = P(A) + P(B)$.`,
      R`$P(\overline{A}) = 1 - P(A)$. Si $A$ et $B$ sont indépendants : $P(A \text{ et } B) = P(A) \times P(B)$.`,
    ],
    enTroisPhrases: [
      R`Les probabilités se calculent comme les fréquences : entre 0 et 1, et leur total vaut 1.`,
      R`Pour « $A$ ou $B$ », on additionne puis on retire « $A$ et $B$ », compté deux fois.`,
      R`Contraire : $1 - P(A)$ ; indépendants : on multiplie les probabilités.`,
    ],
    cartes: [
      { question: R`$P(A) = 0{,}3$. Que vaut $P(\overline{A})$ ?`, reponse: R`$1 - 0{,}3 = 0{,}7$.` },
      { question: R`$P(A) = 0{,}5$, $P(B) = 0{,}4$, $P(A \cap B) = 0{,}2$. Que vaut $P(A \cup B)$ ?`, reponse: R`$0{,}5 + 0{,}4 - 0{,}2 = 0{,}7$.` },
      { question: R`$A$ et $B$ indépendants, $P(A) = 0{,}5$ et $P(B) = 0{,}4$. Que vaut $P(A \cap B)$ ?`, reponse: R`$0{,}5 \times 0{,}4 = 0{,}2$.` },
      { question: R`Quand peut-on écrire $P(A \cup B) = P(A) + P(B)$ ?`, reponse: R`Seulement si $A$ et $B$ sont incompatibles.` },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`Les probabilités se comportent comme les fréquences étudiées en statistique. Le tableau met les deux côte à côte. Ici, $A$ et $B$ sont deux événements d'une même expérience aléatoire.`,
      },
      {
        kind: 'featureTable',
        headers: ['Fréquences', 'Probabilités'],
        rows: [
          [R`La fréquence d'une valeur est toujours entre 0 % et 100 %.`, R`La probabilité d'un événement élémentaire est toujours entre 0 et 1.`],
          [R`La fréquence d'un groupe de valeurs est la somme des fréquences de ces valeurs.`, R`La probabilité d'un événement $A$ est la somme des probabilités des événements élémentaires qui le forment.`],
          [R`Cette somme est entre 0 % et 100 %.`, R`$0 \leq P(A) \leq 1$ pour tout événement $A$.`],
          [R`La somme des fréquences de toutes les valeurs vaut 100 %.`, R`La somme des probabilités de tous les événements élémentaires vaut 1.`],
        ],
      },
      {
        kind: 'definition',
        label: 'Impossible et certain',
        items: [
          R`La probabilité d'un événement impossible est nulle : si $A$ est impossible, alors $P(A) = 0$.`,
          R`La probabilité d'un événement certain vaut 1 : si $A$ est certain, alors $P(A) = 1$.`,
        ],
      },
      {
        kind: 'attention',
        label: 'Et dans l’autre sens ?',
        text: R`Une expérience a souvent un nombre fini de résultats possibles, chacun avec une probabilité non nulle. Alors l'inverse est vrai aussi : $P(A) = 0$ veut dire que $A$ est impossible. Mais ce n'est pas toujours le cas. Une ampoule qui dure **exactement** 1 500 heures, à la seconde près : c'est possible, et pourtant sa probabilité est nulle.`,
      },
      {
        kind: 'definition',
        label: 'Ou, contraire, et',
        items: [
          R`Pour deux événements $A$ et $B$ de n'importe quel type : $P(A \text{ ou } B) = P(A \cup B)$ $= P(A) + P(B)$ $- P(A \text{ et } B)$.`,
          R`Si $A$ et $B$ sont **incompatibles**, $P(A \text{ et } B) = 0$. On obtient la loi de la somme : $P(A \text{ ou } B) = P(A) + P(B)$.`,
          R`Pour deux événements contraires $A$ et $\overline{A}$ : $P(\overline{A}) = 1 - P(A)$.`,
          R`Si $A$ et $B$ sont **indépendants** : $P(A \text{ et } B) = P(A \cap B) = P(A) \times P(B)$. C'est la loi du produit.`,
        ],
      },
      {
        kind: 'intuition',
        label: 'Pourquoi retirer « A et B » ?',
        text: R`Dans un groupe de 40 personnes, 18 font du sport ($A$) et 15 de la musique ($B$). Parmi elles, 6 font les deux. En additionnant 18 et 15, ces 6 personnes sont comptées deux fois. On les retire une fois : $18 + 15 - 6 = 27$ personnes font du sport ou de la musique. D'où $P(A \cup B) = \dfrac{27}{40}$.`,
      },
      {
        kind: 'exemple',
        badge: 'un dé truqué',
        formula: R`Un dé est truqué : le 6 sort avec la probabilité $\dfrac{1}{4}$. Les autres faces ont toutes la même probabilité. On lance ce dé une fois. Calcule la probabilité d'obtenir 2, de ne pas obtenir 2, d'obtenir un nombre pair, puis un nombre impair.`,
        steps: [
          { tag: 'les autres faces', text: R`Les 5 autres faces se partagent $1 - \dfrac{1}{4} = \dfrac{3}{4}$. Chacune a donc la probabilité $\dfrac{3}{4} : 5 = \dfrac{3}{20}$.` },
          { tag: 'obtenir 2', text: R`$P(\{2\}) = \dfrac{3}{20}$ et, par le contraire, $P(\text{pas } 2) = 1 - \dfrac{3}{20} = \dfrac{17}{20}$.` },
          { tag: 'nombre pair', text: R`$P(\{2\,;4\,;6\}) = \dfrac{3}{20} + \dfrac{3}{20} + \dfrac{1}{4}$ $= \dfrac{6}{20} + \dfrac{5}{20} = \dfrac{11}{20}$.` },
          { tag: 'nombre impair', text: R`C'est le contraire de « pair » : $1 - \dfrac{11}{20} = \dfrac{9}{20}$.` },
        ],
        result: { tag: 'résultat', text: R`$\dfrac{3}{20}$ ; $\dfrac{17}{20}$ ; $\dfrac{11}{20}$ ; $\dfrac{9}{20}$` },
      },
      {
        kind: 'exemple',
        badge: 'trois étagères au supermarché',
        formula: R`Au rayon des conserves, les boîtes sont sur trois étagères. Un client se sert en haut deux fois plus souvent qu'en bas, et au milieu cinq fois plus souvent qu'en bas. Donne la probabilité de chaque étagère.`,
        steps: [
          { tag: 'une inconnue', text: R`On note $p$ la probabilité de l'étagère du bas. Celle du haut vaut $2p$, celle du milieu $5p$.` },
          { tag: 'somme égale à 1', text: R`Les trois événements élémentaires couvrent tout : $p + 2p + 5p = 1$, donc $8p = 1$ et $p = \dfrac{1}{8}$.` },
        ],
        result: { tag: 'résultat', text: R`bas : $\dfrac{1}{8}$ ; haut : $\dfrac{2}{8} = \dfrac{1}{4}$ ; milieu : $\dfrac{5}{8}$` },
      },
      {
        kind: 'exemple',
        badge: 'deux élèves face à un problème',
        formula: R`Deux élèves cherchent un problème chacun de leur côté, sans se parler. Le premier le résout avec la probabilité $0{,}8$, le second avec la probabilité $0{,}5$. Quelle est la probabilité que le problème ne soit pas résolu ?`,
        steps: [
          { tag: 'les contraires', text: R`Le premier échoue avec la probabilité $1 - 0{,}8 = 0{,}2$, le second avec $1 - 0{,}5 = 0{,}5$.` },
          { tag: 'indépendants', text: R`Ils ne se parlent pas : les deux événements sont indépendants. Le problème n'est pas résolu si les deux échouent : $0{,}2 \times 0{,}5 = 0{,}1$.` },
          { tag: 'vérifier', text: R`Résolu $= 1 - 0{,}1 = 0{,}9$. Avec la formule du « ou » : $0{,}8 + 0{,}5 - 0{,}8 \times 0{,}5 = 0{,}9$. Les deux calculs sont d'accord.` },
        ],
        result: { tag: 'résultat', text: R`la probabilité que le problème ne soit pas résolu vaut $0{,}1$` },
      },
      {
        kind: 'exemple',
        badge: 'retrouver P(B) quand A et B sont indépendants',
        formula: R`$A$ et $B$ sont deux événements indépendants, avec $P(A) = 0{,}4$ et $P(A \text{ ou } B) = 0{,}7$. Calcule $P(B)$.`,
        steps: [
          { tag: 'le « ou »', text: R`$P(A \text{ ou } B) = P(A) + P(B)$ $- P(A \text{ et } B)$.` },
          { tag: 'le produit', text: R`Comme $A$ et $B$ sont indépendants, $P(A \text{ et } B) = 0{,}4 \cdot P(B)$. On note $p = P(B)$ : $0{,}7 = 0{,}4 + p - 0{,}4p$.` },
          { tag: 'résoudre', text: R`$0{,}3 = 0{,}6p$, donc $p = 0{,}5$.` },
        ],
        result: { tag: 'résultat', text: R`$P(B) = 0{,}5$` },
      },
      {
        kind: 'exemple',
        badge: 'le lièvre et la tortue : le calcul',
        formula: R`On reprend le jeu du lièvre et de la tortue (point [[#frequence-probabilite]]). La tortue gagne si les 6 premiers lancers ne donnent jamais 6. Calcule sa probabilité de gagner.`,
        steps: [
          { tag: 'un lancer', text: R`À chaque lancer, « pas de 6 » a la probabilité $\dfrac{5}{6}$.` },
          { tag: 'six lancers', text: R`Les lancers sont indépendants : on multiplie. $\left(\dfrac{5}{6}\right)^6 = \dfrac{15\,625}{46\,656} \approx 0{,}335$.` },
          { tag: 'le lièvre', text: R`C'est le contraire : $1 - 0{,}335 = 0{,}665$.` },
        ],
        result: { tag: 'résultat', text: R`tortue : $\approx 0{,}335$ ; lièvre : $\approx 0{,}665$. La simulation donnait $0{,}325$ : c'est proche` },
      },
      {
        kind: 'piege',
        label: 'Additionner sans réfléchir',
        text: R`$P(A \text{ ou } B) = P(A) + P(B)$ n'est vrai que pour des événements incompatibles. Sinon, « $A$ et $B$ » est compté deux fois. Le résultat peut même dépasser 1, ce qui est impossible pour une probabilité.`,
      },
      {
        kind: 'astuce',
        label: 'Incompatibles et indépendants : le calcul tranche',
        text: R`Si $A$ et $B$ sont incompatibles, $P(A \text{ et } B) = 0$. Mais si $P(A)$ et $P(B)$ ne sont pas nulles, $P(A) \times P(B)$ n'est pas nul. La loi du produit ne marche donc pas : ils ne sont pas indépendants.`,
      },
      {
        kind: 'historique',
        titre: 'Une partie interrompue, deux grands savants',
        text: R`En 1654, un joueur, le **chevalier de Méré**, pose une question à **Blaise Pascal**. Deux joueurs doivent arrêter une partie avant la fin : comment partager la mise de façon juste ? Pascal en discute par lettres avec **Pierre de Fermat**. Exemple : il faut 3 manches pour gagner, et le jeu s'arrête à 2 contre 1. Le second joueur ne gagnerait qu'en remportant les deux manches suivantes : $\dfrac{1}{2} \times \dfrac{1}{2} = \dfrac{1}{4}$. On partage donc la mise en $\dfrac{3}{4}$ et $\dfrac{1}{4}$.`,
        image: {
          src: '/images/historique/pascal.jpg',
          alt: 'Portrait de Blaise Pascal',
          caption: 'Blaise Pascal (1623–1662), portrait conservé au château de Versailles.',
        },
      },
      {
        kind: 'application',
        titre: 'Trois détecteurs de fumée plutôt qu’un',
        text: R`Dans un atelier, un détecteur de fumée donne l'alerte à temps avec la probabilité $0{,}8$. On en installe trois, qui fonctionnent indépendamment. Aucun ne réagit avec la probabilité $0{,}2 \times 0{,}2 \times 0{,}2 = 0{,}008$. Au moins un donne l'alerte avec la probabilité contraire : $1 - 0{,}008 = 0{,}992$. On est presque sûr, mais pas certain.`,
        domaines: ['Sécurité', 'Industrie'],
      },
      {
        kind: 'entrainement',
        title: 'Indépendants ou incompatibles ?',
        generatorId: '64gen60',
        description: ['Calcule ce qu\'il faut, puis décide : les deux événements sont-ils indépendants, incompatibles, ou ni l\'un ni l\'autre ?'],
        chantier: '6e-4h',
        whereLabel: '6e (4h) → « 5. Probabilité »',
      },
      {
        kind: 'entrainement',
        title: 'Quand l\'intuition se trompe',
        generatorId: '64gen65',
        description: ['Des problèmes classiques où le calcul contredit l\'intuition.'],
        chantier: '6e-4h',
        whereLabel: '6e (4h) → « 5. Probabilité »',
      },
    ],
  },

  {
    id: 'equiprobabilite',
    number: 5,
    title: 'Qu’appelle-t-on équiprobabilité ? Comment calculer alors une probabilité ?',
    kicker: 'résultats équiprobables : P(A) = cas favorables ⁄ cas possibles',
    titreCourt: 'Équiprobabilité',
    partie: 'Calculer une probabilité',
    essentiel: [
      R`Des événements de même probabilité sont **équiprobables**. Si une expérience a $n$ résultats possibles équiprobables, chacun a la probabilité $\dfrac{1}{n}$.`,
      R`Alors $P(A) = \dfrac{\text{nombre de cas favorables}}{\text{nombre de cas possibles}}$.`,
      R`Avant d'appliquer cette formule, vérifie que les résultats sont bien équiprobables : les 11 sommes de deux dés ne le sont pas.`,
    ],
    enTroisPhrases: [
      R`Des résultats équiprobables ont tous la même chance de sortir.`,
      R`Alors on compte : $P(A)$ = cas favorables divisé par cas possibles.`,
      R`Attention : les sommes de deux dés ne sont pas équiprobables, il faut compter les 36 couples.`,
    ],
    cartes: [
      { question: R`On lance un dé équilibré. Probabilité d'obtenir au moins 3 ?`, reponse: R`$\dfrac{4}{6} = \dfrac{2}{3}$ : 4 cas favorables sur 6.` },
      { question: R`Avec deux dés, pourquoi $P(\text{somme impaire}) \neq \dfrac{5}{11}$ ?`, reponse: R`Les 11 sommes ne sont pas équiprobables. Sur les 36 couples, 18 donnent une somme impaire : $\dfrac{1}{2}$.` },
      { question: R`Avec deux dés, que vaut $P(\text{somme} = 7)$ ?`, reponse: R`6 couples sur 36 : $\dfrac{1}{6}$.` },
      { question: R`On tire une carte d'un jeu de 52. Probabilité de tirer une figure ?`, reponse: R`$\dfrac{12}{52} = \dfrac{3}{13}$.` },
    ],
    blocks: [
      {
        kind: 'definition',
        label: 'Équiprobabilité',
        items: [
          R`Des événements de même probabilité sont dits **équiprobables**.`,
          R`Une expérience aléatoire a $n$ résultats possibles. Ses événements élémentaires sont équiprobables exactement quand chacun a la probabilité $\dfrac{1}{n}$.`,
        ],
      },
      {
        kind: 'para',
        text: R`Une pièce de monnaie non truquée n'a aucune raison de tomber plus souvent d'un côté que de l'autre. Pile et face ont donc chacun la probabilité $\dfrac{1}{2}$. Un dé bien équilibré a 6 résultats équiprobables, chacun de probabilité $\dfrac{1}{6}$. Dans les deux cas, la somme des probabilités vaut bien 1.`,
      },
      {
        kind: 'definition',
        label: 'Cas favorables et cas possibles',
        items: [
          R`Les événements élémentaires d'une expérience sont équiprobables. La probabilité d'un événement $A$ est alors le quotient du nombre de cas favorables par le nombre de cas possibles.`,
          R`$P(A) = \dfrac{\text{nombre de cas favorables}}{\text{nombre de cas possibles}}$`,
          R`Les cas possibles sont tous les résultats de $\Omega$. Les cas favorables sont les résultats qui réalisent $A$.`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'au moins 3 avec un dé',
        formula: R`On lance un dé bien équilibré. $A$ : « obtenir au moins 3 ». Calcule $P(A)$.`,
        steps: [
          { tag: 'l’événement', text: R`$A = \{3\,;4\,;5\,;6\}$.` },
          { tag: 'par la somme', text: R`$P(A) = P(\{3\}) + P(\{4\})$ $ {}+ P(\{5\}) + P(\{6\})$ $= 4 \cdot \dfrac{1}{6} = \dfrac{4}{6}$.` },
          { tag: 'en comptant', text: R`6 cas possibles, dont 4 cas favorables : $\dfrac{4}{6}$. On retrouve le même nombre.` },
        ],
        result: { tag: 'résultat', text: R`$P(A) = \dfrac{4}{6} = \dfrac{2}{3}$` },
      },
      {
        kind: 'exemple',
        badge: 'tirer une carte',
        formula: R`On tire une carte au hasard d'un jeu de 52 cartes : 13 cœurs, 13 carreaux, 13 trèfles et 13 piques. Calcule la probabilité de tirer une carte rouge, une dame, un pique, une figure (valet, dame ou roi).`,
        steps: [
          { tag: 'cas possibles', text: R`52 cartes, toutes avec la même chance d'être tirées.` },
          { tag: 'rouge, dame', text: R`$P(\text{rouge}) = \dfrac{26}{52} = \dfrac{1}{2}$ et $P(\text{dame}) = \dfrac{4}{52} = \dfrac{1}{13}$.` },
          { tag: 'pique, figure', text: R`$P(\text{pique}) = \dfrac{13}{52} = \dfrac{1}{4}$ et $P(\text{figure}) = \dfrac{12}{52} = \dfrac{3}{13}$.` },
        ],
        result: { tag: 'résultat', text: R`$\dfrac{1}{2}$ ; $\dfrac{1}{13}$ ; $\dfrac{1}{4}$ ; $\dfrac{3}{13}$` },
      },
      {
        kind: 'attention',
        label: 'Vérifie d’abord l’équiprobabilité',
        text: R`Avant d'appliquer « cas favorables divisé par cas possibles », il faut s'assurer que les événements élémentaires sont bien équiprobables.`,
      },
      {
        kind: 'exemple',
        badge: 'contre-exemple : la somme de deux dés',
        formula: R`On lance deux dés et on note la somme. Il y a 11 résultats possibles : $\Omega = \{2\,;3\,;\ldots\,;12\}$. Soit $E$ : « obtenir une somme impaire » $= \{3\,;5\,;7\,;9\,;11\}$. Peut-on dire que $P(E) = \dfrac{5}{11}$ ?`,
        steps: [
          { tag: 'pas équiprobables', text: R`Non. Une somme de 2 n'arrive qu'avec $(1\,;1)$. Une somme de 9 arrive avec $(3\,;6)$, $(4\,;5)$, $(5\,;4)$ et $(6\,;3)$. Le 9 est donc plus probable que le 2.` },
          { tag: 'les vrais cas', text: R`On note le couple (premier dé ; second dé) : 36 couples, cette fois équiprobables. On peut les ranger dans un diagramme cartésien.` },
          { tag: 'compter', text: R`Une somme est impaire quand un dé est pair et l'autre impair : $3 \times 3 + 3 \times 3 = 18$ couples.` },
        ],
        result: { tag: 'résultat', text: R`$P(E) = \dfrac{18}{36} = \dfrac{1}{2}$, et non $\dfrac{5}{11}$` },
        illustration: {
          kind: 'outcomeGrid',
          xMax: 6,
          yMax: 6,
          xAxisLabel: '1er dé',
          yAxisLabel: '',
          highlighted: [
            { x: 3, y: 6 },
            { x: 4, y: 5 },
            { x: 5, y: 4 },
            { x: 6, y: 3 },
          ],
          caption: R`Les 36 couples équiprobables du lancer de deux dés : le 1er dé en abscisse, le 2e en ordonnée. Les 4 points en évidence donnent une somme de 9 : $P(\text{somme} = 9) = \dfrac{4}{36}$, alors que $P(\text{somme} = 2) = \dfrac{1}{36}$.`,
        },
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'categoricalBarChart',
          bars: [
            { label: '2', value: 1, valueLabel: '1' },
            { label: '3', value: 2, valueLabel: '2' },
            { label: '4', value: 3, valueLabel: '3' },
            { label: '5', value: 4, valueLabel: '4' },
            { label: '6', value: 5, valueLabel: '5' },
            { label: '7', value: 6, valueLabel: '6', tone: 'accent' },
            { label: '8', value: 5, valueLabel: '5' },
            { label: '9', value: 4, valueLabel: '4' },
            { label: '10', value: 3, valueLabel: '3' },
            { label: '11', value: 2, valueLabel: '2' },
            { label: '12', value: 1, valueLabel: '1' },
          ],
          maxValue: 7,
          xAxisLabel: 'somme des deux dés',
          yAxisLabel: 'couples sur 36',
          caption: R`Nombre de couples, sur 36, qui donnent chaque somme. Les 11 sommes ne sont pas équiprobables : 7 est la plus probable, avec $\dfrac{6}{36} = \dfrac{1}{6}$.`,
        },
      },
      {
        kind: 'exemple',
        badge: 'qui a le plus de chances de gagner ?',
        formula: R`Léa et Tom lancent deux dés bien équilibrés, un rouge et un noir. Léa gagne si la somme vaut 9, Tom si elle vaut 6. Qui a le plus de chances de gagner ?`,
        steps: [
          { tag: 'Léa', text: R`Somme 9 : $(3\,;6)$, $(4\,;5)$, $(5\,;4)$, $(6\,;3)$. Donc $\dfrac{4}{36}$.` },
          { tag: 'Tom', text: R`Somme 6 : $(1\,;5)$, $(2\,;4)$, $(3\,;3)$, $(4\,;2)$, $(5\,;1)$. Donc $\dfrac{5}{36}$.` },
        ],
        result: { tag: 'résultat', text: R`Tom a un peu plus de chances : $\dfrac{5}{36}$ contre $\dfrac{4}{36}$` },
      },
      {
        kind: 'exemple',
        badge: 'le 421, calculé a priori',
        formula: R`On lance trois dés. Calcule la probabilité d'obtenir un 4, un 2 et un 1, dans n'importe quel ordre.`,
        steps: [
          { tag: 'cas possibles', text: R`Chaque dé a 6 faces : $6 \times 6 \times 6 = 216$ triplets (1er dé ; 2e dé ; 3e dé), tous équiprobables.` },
          { tag: 'cas favorables', text: R`On liste les ordres : 421, 412, 241, 214, 142, 124. Il y en a 6.` },
        ],
        result: { tag: 'résultat', text: R`$P(421) = \dfrac{6}{216} = \dfrac{1}{36} \approx 0{,}0278$, très proche de la fréquence $0{,}0272$ du point [[#frequence-probabilite]]` },
      },
      {
        kind: 'exemple',
        badge: 'équiprobables ou pas ?',
        formula: R`Les résultats sont-ils équiprobables ? (a) On choisit une personne au hasard parmi 3 Belges et 5 Italiens, et on note sa nationalité. (b) On tire un carton au hasard parmi six cartons B, A, N, A, N, E, et on note la lettre. (c) On tire une carte d'un jeu de 52 et on note sa valeur (as, 2, …, roi).`,
        steps: [
          { tag: '(a)', text: R`Non : « belge » a la probabilité $\dfrac{3}{8}$ et « italien » $\dfrac{5}{8}$.` },
          { tag: '(b)', text: R`Non : A et N ont chacun la probabilité $\dfrac{2}{6} = \dfrac{1}{3}$, B et E seulement $\dfrac{1}{6}$.` },
          { tag: '(c)', text: R`Oui : chacune des 13 valeurs apparaît sur 4 cartes. Sa probabilité vaut $\dfrac{4}{52} = \dfrac{1}{13}$.` },
        ],
        result: { tag: 'à retenir', text: R`des objets tous différents, tirés au hasard, sont équiprobables ; des catégories de tailles différentes ne le sont pas` },
      },
      {
        kind: 'exemple',
        badge: 'trois lettres dans trois enveloppes',
        formula: R`Une secrétaire glisse au hasard trois lettres dans trois enveloppes déjà adressées, une lettre par enveloppe. Calcule la probabilité que chaque lettre soit dans la bonne enveloppe, qu'une seule le soit, qu'aucune ne le soit.`,
        steps: [
          { tag: 'cas possibles', text: R`On écrit, dans l'ordre des enveloppes 1, 2, 3, la lettre qu'elles reçoivent : 123, 132, 213, 231, 312, 321. Il y a 6 cas équiprobables.` },
          { tag: 'toutes', text: R`Seul 123 met chaque lettre à sa place : $\dfrac{1}{6}$.` },
          { tag: 'une seule', text: R`132, 213 et 321 gardent exactement une lettre à sa place : $\dfrac{3}{6} = \dfrac{1}{2}$.` },
          { tag: 'aucune', text: R`231 et 312 : $\dfrac{2}{6} = \dfrac{1}{3}$.` },
        ],
        result: { tag: 'résultat', text: R`$\dfrac{1}{6}$ ; $\dfrac{1}{2}$ ; $\dfrac{1}{3}$, et $\dfrac{1}{6} + \dfrac{1}{2} + \dfrac{1}{3} = 1$` },
      },
      { kind: 'subheading', text: 'Quand on ne peut plus compter : des aires' },
      {
        kind: 'para',
        text: R`Parfois, le résultat est un point qui tombe au hasard dans une figure. Il y a alors une infinité de résultats : on ne peut plus les compter. On admet que la probabilité d'une zone est proportionnelle à son aire. On compare donc des aires : $P = \dfrac{\text{aire de la zone favorable}}{\text{aire totale}}$. On parle de probabilité géométrique.`,
      },
      {
        kind: 'exemple',
        badge: 'un parachutiste sur une cible',
        formula: R`Un parachutiste se pose au hasard sur une cible formée de trois cercles de même centre, de rayons 10 m, 30 m et 50 m. La zone $Z_1$ est le disque central ; $Z_2$ et $Z_3$ sont les deux anneaux autour. Calcule la probabilité de chaque zone, puis celle de « $Z_1$ ou $Z_2$ ».`,
        steps: [
          { tag: 'aire totale', text: R`$\pi \cdot 50^2 = 2\,500\pi$ m².` },
          { tag: 'les zones', text: R`$Z_1$ : $100\pi$ ; $Z_2$ : $900\pi - 100\pi = 800\pi$ ; $Z_3$ : $2\,500\pi - 900\pi = 1\,600\pi$.` },
          { tag: 'quotients', text: R`$P(1) = \dfrac{100\pi}{2\,500\pi} = \dfrac{1}{25}$, $P(2) = \dfrac{8}{25}$ et $P(3) = \dfrac{16}{25}$.` },
        ],
        result: { tag: 'résultat', text: R`$P(Z_1 \text{ ou } Z_2) = \dfrac{1}{25} + \dfrac{8}{25}$ $= \dfrac{9}{25} = 0{,}36$ : c'est le disque de rayon 30 m` },
        illustration: {
          kind: 'vectorPlane',
          xMin: -6,
          xMax: 6,
          yMin: -5.625,
          yMax: 5.625,
          showAxes: false,
          regions: [
            { ring: { cx: 0, cy: 0, rOuter: 3, rInner: 1 }, tone: 'good' },
            { ring: { cx: 0, cy: 0, rOuter: 1, rInner: 0 }, tone: 'accent' },
          ],
          circles: [
            { cx: 0, cy: 0, r: 5, tone: 'faint' },
            { cx: 0, cy: 0, r: 3, tone: 'good' },
            { cx: 0, cy: 0, r: 1, tone: 'accent' },
          ],
          vectors: [{ from: { x: 0, y: 0 }, to: { x: 5, y: 0 }, tone: 'ink', arrow: false }],
          points: [
            { x: 0, y: 0, tone: 'ink' },
            { x: 0.5, y: 0, label: '10', tone: 'ink', labelPos: 'above', node: false },
            { x: 2, y: 0, label: '30', tone: 'ink', labelPos: 'above', node: false },
            { x: 4, y: 0, label: '50', tone: 'ink', labelPos: 'above', node: false },
            { x: 0, y: -2, label: 'Z₂', tone: 'good', node: false },
            { x: 0, y: -4, label: 'Z₃', tone: 'ink', node: false },
          ],
          caption: R`La cible : $Z_1$ au centre (rayon 10 m), l'anneau $Z_2$ jusqu'à 30 m, l'anneau $Z_3$ jusqu'à 50 m. Les disques ont pour aires $100\pi$, $900\pi$ et $2\,500\pi$ : les carrés des rayons.`,
        },
      },
      {
        kind: 'piege',
        label: 'Des rayons au lieu des aires',
        text: R`Comparer les rayons donnerait $\dfrac{30}{50} = 0{,}6$ pour « $Z_1$ ou $Z_2$ » : c'est faux. Quand le rayon est multiplié par 2, l'aire est multipliée par 4. On compare toujours les aires.`,
      },
      {
        kind: 'atelier',
        tag: 'deux-des-widget',
        label: 'Manipule toi-même : la grille des 36 couples',
        caption:
          'Choisis un événement (somme, produit, plus grand des deux, écart, au moins un 6) : ses cases s\'allument. ' +
          'La probabilité se lit directement en cases sur 36. Le graphique montre que les 11 sommes ne sont pas ' +
          'équiprobables. Avec trois dés, compare la somme 9 et la somme 10.',
      },
      {
        kind: 'historique',
        titre: 'Galilée et les trois dés',
        text: R`Vers 1620, des joueurs de Florence posent une question à **Galilée**. Avec trois dés, les sommes 9 et 10 s'écrivent chacune de 6 façons sans tenir compte de l'ordre. Pourtant, le 10 sort plus souvent ! Galilée compte les 216 triplets ordonnés, qui eux sont équiprobables. Il en trouve 25 pour la somme 9 et 27 pour la somme 10. C'est le piège des deux dés, avec un dé de plus.`,
        image: {
          src: '/images/historique/galilee.jpg',
          alt: 'Portrait de Galilée',
          caption: 'Galilée (1564–1642), portrait par Justus Sustermans, 1636.',
        },
      },
      {
        kind: 'historique',
        titre: 'La règle de Laplace',
        text: R`La formule « cas favorables divisé par cas possibles » porte souvent le nom de **Pierre-Simon de Laplace**. Dans un livre de 1814, il la présente comme le principe de base du calcul des probabilités. Il précise aussitôt la condition : les cas doivent être « également possibles ». C'est exactement l'équiprobabilité de ce point.`,
      },
      {
        kind: 'application',
        titre: 'Des dés de casino parfaitement équilibrés',
        text: R`Les points creusés sur un dé enlèvent un peu de matière. La face 6, avec ses six trous, est alors plus légère que la face 1. Elle se retrouve un peu plus souvent au-dessus. Les dés de casino sont donc fabriqués avec soin. Chaque trou est rempli d'une peinture aussi lourde que la matière retirée. Les six faces redeviennent équiprobables.`,
        domaines: ['Jeux de hasard', 'Fabrication'],
      },
      {
        kind: 'entrainement',
        title: 'Probabilités géométriques',
        generatorId: '64gen62',
        description: ['Un point tombe au hasard dans une figure : la probabilité est l\'aire de la zone favorable divisée par l\'aire totale.'],
        chantier: '6e-4h',
        whereLabel: '6e (4h) → « 5. Probabilité »',
      },
    ],
  },
]
