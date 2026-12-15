import type { ChapterSection } from '../../../types'

/**
 * 6e (4h) — Variables aléatoires et lois de probabilités, partie « Variables aléatoires discrètes » (points 1 à 4).
 * Manuel 4h, chapitre 7 : explorations 1 (urne, cartes, pièce) et 2 (questionnaire à choix multiple), synthèses 1 à 4
 * (7.1–7.12 : variable aléatoire, discrète, loi de probabilité, diagramme en bâtons, fonction de répartition ; espérance,
 * variance, écart-type, V(X) = E(X²) − [E(X)]² ; loi uniforme discrète et ses deux justifications ; épreuve et schéma de
 * Bernoulli, loi binomiale B(n ; p), E = np, V = np(1 − p)), exercices 1–4, 7–18, 26–30, 33 reformulés (nombres
 * changés quand c'est possible). Repris de `6e-6h/variables-aleatoires` (inchangé) : textes en français facile, figures,
 * ateliers `balance-esperance-widget`, `simulateur-jeu-esperance-widget`, `binomiale-positions-widget` (leurs réglages
 * « du cours » sont les exemples repris ici). Retiré (le manuel 4h ne le fait pas) : tirage sans remise comme loi nommée,
 * transformation Y = aX + b comme notion, « trouver n » comme théorie, démonstrations de E(X) = np.
 * Imprécision du manuel corrigée : σ(X) des 32 cartes vaut ≈ 1,728 (√2,984375 = 1,72753…, le manuel tronque à 1,727).
 * Cartes PROVISOIRES (le coordinateur les aligne) : 64gen86 (point 1), 64gen83 et 64gen84 (point 2), 64gen85 (point 4).
 * Nombres recalculés : `scratchpad/6e4h/ch7/cours/calculs.py`.
 */

const R = String.raw
const OU = '6e (4h) → « 7. Variables aléatoires et lois de probabilités »'

/** P(X = k) pour X ∼ 𝓑(n ; p) (figures seulement). */
const binomiale = (n: number, p: number, k: number) => {
  let c = 1
  for (let i = 1; i <= k; i++) c = (c * (n - k + i)) / i
  return c * Math.pow(p, k) * Math.pow(1 - p, n - k)
}
const groupeBinomial = (ks: number[]) => ks.reduce((s, k) => s + binomiale(200, 0.02, k), 0)

export const sectionsDiscretes: ChapterSection[] = [
  {
    id: 'variable-discrete',
    number: 1,
    title: 'Qu’est-ce qu’une variable aléatoire discrète ? Sa loi et sa fonction de répartition',
    kicker: 'X associe un nombre à chaque issue ; loi de probabilité, diagramme en bâtons, F(x) = P(X ≤ x)',
    titreCourt: 'Variable discrète et loi',
    partie: 'Variables aléatoires discrètes',
    essentiel: [
      R`Une **variable aléatoire** $X$ associe un nombre $x_i$ à chaque issue d'une expérience aléatoire. Elle est **discrète** quand elle ne prend que des valeurs isolées.`,
      R`Sa **loi de probabilité** donne $P(X = x_i)$ pour chaque valeur, dans un tableau ou un diagramme en bâtons. La somme des probabilités vaut 1.`,
      R`Sa **fonction de répartition** est $F(x) = P(X \leq x)$ : la somme des probabilités des valeurs inférieures ou égales à $x$.`,
    ],
    enTroisPhrases: [
      R`Une variable aléatoire donne un nombre à chaque issue d'une expérience.`,
      R`Sa loi de probabilité donne la probabilité de chaque valeur ; leur somme vaut 1.`,
      R`La fonction de répartition $F(x) = P(X \leq x)$ cumule les probabilités jusqu'à $x$.`,
    ],
    cartes: [
      { question: R`On tire une carte d'un jeu de 32. $X$ vaut 0 (7 à 10), 1 (valet), 2 (dame), 3 (roi) ou 5 (as). Donne la loi de $X$.`, reponse: R`$P(X = 0) = \dfrac{4}{8}$ et $P(X = 1) = P(X = 2) = P(X = 3)$ $= P(X = 5) = \dfrac{1}{8}$.` },
      { question: R`Le tableau $0{,}2$ ; $0{,}35$ ; $0{,}1$ ; $0{,}3$ ; $0{,}15$ peut-il être une loi de probabilité ?`, reponse: R`Non : la somme vaut $1{,}1$, pas 1.` },
      { question: R`Que vaut $F(2)$ pour la carte tirée ?`, reponse: R`$F(2) = P(X \leq 2) = \dfrac{4}{8} + \dfrac{1}{8} + \dfrac{1}{8}$ $= \dfrac{6}{8} = 0{,}75$.` },
      { question: R`« $X \geq 4$ » et « $X \leq 4$ » sont-ils contraires ?`, reponse: R`Non : ils ont la valeur $X = 4$ en commun. Le contraire de « $X \geq 4$ » est « $X \leq 3$ ».` },
    ],
    utilise: [
      {
        cible: '6e-4h/probabilite#equiprobabilite',
        poids: 'utile',
        rappel: R`Quand toutes les issues ont la même chance : $P(A)$ $= \dfrac{\text{nombre de cas favorables}}{\text{nombre de cas possibles}}$.`,
      },
    ],
    blocks: [
      {
        kind: 'intuition',
        label: 'Un nombre pour chaque issue',
        text: R`Imagine un traducteur. Tu lui donnes le résultat d'une expérience : une boule tirée, une carte piochée, une face de dé. Il te répond toujours par un seul nombre : des points, un gain, une durée. Une **variable aléatoire**, c'est ce traducteur. Pour un même résultat, il donne toujours le même nombre.`,
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — des points selon la couleur de la boule',
        blocks: [
          { kind: 'para', text: R`**Énoncé.** Une urne contient 20 boules : 10 rouges, 6 blanches et 4 bleues. On tire une boule au hasard. Une rouge rapporte 1 point, une blanche 2 points, une bleue 3 points. $X$ est le nombre de points obtenus. Écris la probabilité de chaque valeur de $X$.` },
          { kind: 'para', text: R`$X$ peut valoir 1, 2 ou 3. Les 20 boules ont la même chance d'être tirées : on divise le nombre de boules de chaque couleur par 20.` },
          {
            kind: 'featureTable',
            headers: ['xᵢ', '1', '2', '3'],
            rows: [['P(X = xᵢ)', R`$\dfrac{10}{20} = 0{,}5$`, R`$\dfrac{6}{20} = 0{,}3$`, R`$\dfrac{4}{20} = 0{,}2$`]],
          },
          { kind: 'para', text: R`Ce tableau donne la **loi de probabilité** de $X$. La somme fait bien $0{,}5 + 0{,}3 + 0{,}2 = 1$.` },
        ],
      },
      {
        kind: 'definition',
        label: 'Variable aléatoire (7.1)',
        items: [
          R`On fait une expérience aléatoire. Son ensemble d'issues est la catégorie d'épreuves $\Omega$. Une **variable aléatoire** $X$ est une fonction de $\Omega$ dans $\mathbb{R}$ : elle associe un réel $x_i$ à chaque issue.`,
          R`Parfois, $X$ ne prend que des valeurs isolées : en nombre fini, ou qu'on peut numéroter une à une. On dit alors que $X$ est une variable aléatoire **discrète**.`,
        ],
      },
      {
        kind: 'definition',
        label: 'Loi de probabilité (7.2)',
        items: [
          R`La **loi de probabilité** (ou **distribution de probabilité**) d'une variable aléatoire discrète associe à chaque valeur $x_i$ de $X$ sa probabilité $p_i = P(X = x_i)$.`,
          R`On l'écrit dans un tableau à deux lignes : les valeurs $x_i$, puis leurs probabilités. On la dessine par un **diagramme en bâtons** : un bâton de hauteur $p_i$ au-dessus de chaque valeur $x_i$.`,
          R`La somme des probabilités vaut toujours 1 : $p_1 + p_2 + \cdots + p_n = 1$.`,
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — les points d’une carte tirée d’un jeu de 32',
        blocks: [
          { kind: 'para', text: R`**Énoncé.** On tire une carte au hasard dans un jeu de 32 cartes. Une carte de 7 à 10 vaut 0 point, un valet 1, une dame 2, un roi 3 et un as 5. $X$ est le nombre de points. Écris la loi de $X$, dessine son diagramme en bâtons, puis calcule la probabilité de gagner moins de 2 points.` },
          { kind: 'para', text: R`Le jeu a 16 cartes de 7 à 10, et 4 cartes de chaque figure (valet, dame, roi, as). $X$ ne peut valoir que 0, 1, 2, 3 ou 5 : c'est une variable aléatoire discrète.` },
          {
            kind: 'featureTable',
            headers: ['xᵢ', '0', '1', '2', '3', '5'],
            rows: [['P(X = xᵢ)', R`$\dfrac{4}{8}$`, R`$\dfrac{1}{8}$`, R`$\dfrac{1}{8}$`, R`$\dfrac{1}{8}$`, R`$\dfrac{1}{8}$`]],
          },
          {
            kind: 'illustration',
            illustration: {
              kind: 'categoricalBarChart',
              bars: [
                { label: '0', value: 0.5, valueLabel: '4/8' },
                { label: '1', value: 0.125, valueLabel: '1/8' },
                { label: '2', value: 0.125, valueLabel: '1/8' },
                { label: '3', value: 0.125, valueLabel: '1/8' },
                { label: '4', value: 0, valueLabel: '0' },
                { label: '5', value: 0.125, valueLabel: '1/8' },
              ],
              maxValue: 0.6,
              xAxisLabel: 'xᵢ (points)',
              yAxisLabel: 'P(X = xᵢ)',
              caption: R`Diagramme en bâtons de la loi de $X$. Aucune carte ne vaut 4 points : la valeur 4 a une probabilité nulle.`,
            },
          },
          { kind: 'para', text: R`Vérification : $\dfrac{4}{8} + \dfrac{1}{8} + \dfrac{1}{8} + \dfrac{1}{8} + \dfrac{1}{8} = 1$.` },
          { kind: 'para', text: R`Moins de 2 points, c'est 0 ou 1 point : $P(X < 2) = P(X = 0) + P(X = 1)$ $= \dfrac{4}{8} + \dfrac{1}{8} = \dfrac{5}{8}$.` },
        ],
      },
      {
        kind: 'attention',
        label: 'La somme des probabilités doit valoir 1',
        text: R`Le tableau $0{,}2$ ; $0{,}35$ ; $0{,}1$ ; $0{,}3$ ; $0{,}15$ ne peut pas être une loi de probabilité. Sa somme vaut $1{,}1$, pas 1. Fais toujours cette vérification avant de calculer avec une loi.`,
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — le nombre de « face » en trois lancers',
        blocks: [
          { kind: 'para', text: R`**Énoncé.** On lance trois fois une pièce bien équilibrée. $X$ est le nombre de « face » obtenus. Écris la loi de $X$.` },
          { kind: 'para', text: R`Un arbre à trois étages ([[6e-4h/probabilite#arbre-pondere]]) donne 8 issues de même chance : PPP, PPF, PFP, FPP, PFF, FPF, FFP, FFF.` },
          { kind: 'para', text: R`On compte les issues pour chaque valeur : 1 issue sans « face », 3 avec un « face », 3 avec deux, 1 avec trois.` },
          {
            kind: 'featureTable',
            headers: ['xᵢ', '0', '1', '2', '3'],
            rows: [['P(X = xᵢ)', R`$\dfrac{1}{8}$`, R`$\dfrac{3}{8}$`, R`$\dfrac{3}{8}$`, R`$\dfrac{1}{8}$`]],
          },
          { kind: 'para', text: R`La somme des probabilités vaut $\dfrac{1 + 3 + 3 + 1}{8} = 1$.` },
        ],
      },
      { kind: 'subheading', text: 'La fonction de répartition' },
      {
        kind: 'definition',
        label: 'Fonction de répartition (7.3)',
        items: [
          R`La **fonction de répartition** d'une variable aléatoire discrète $X$ est la fonction $F$ définie par $F(x) = P(X \leq x)$.`,
          R`À tout réel $x$, elle associe la probabilité que $X$ soit inférieur ou égal à $x$. C'est la somme des probabilités des valeurs $x_i \leq x$.`,
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — la fonction de répartition des points d’une carte',
        blocks: [
          { kind: 'para', text: R`**Énoncé.** On reprend la carte tirée d'un jeu de 32 cartes. Calcule $F(2)$, puis toutes les valeurs de la fonction de répartition $F$ de $X$.` },
          { kind: 'para', text: R`$F(2) = P(X \leq 2)$ $= P(X = 0) + P(X = 1) + P(X = 2)$ $= \dfrac{4}{8} + \dfrac{1}{8} + \dfrac{1}{8} = \dfrac{6}{8} = 0{,}75$.` },
          {
            kind: 'featureTable',
            headers: ['x', 'x < 0', '0 ≤ x < 1', '1 ≤ x < 2', '2 ≤ x < 3', '3 ≤ x < 5', 'x ≥ 5'],
            rows: [['F(x)', '0', '0,5', '0,625', '0,75', '0,875', '1']],
          },
          {
            kind: 'illustration',
            illustration: {
              kind: 'stepFunction',
              jumps: [0, 1, 2, 3, 5],
              levels: [0, 0.5, 0.625, 0.75, 0.875, 1],
              levelLabels: ['0,5', '0,625', '0,75', '0,875', '1'],
              xMin: -0.8,
              xMax: 6,
              xAxisLabel: 'x',
              yAxisLabel: 'F(x)',
              pointsAuxSauts: true,
              caption: R`La fonction de répartition des points d'une carte : un escalier. $F$ ne monte qu'aux valeurs prises par $X$. Le point **plein** donne la valeur de $F$ en $x_i$ ; le point **vide** marque la valeur juste avant le saut.`,
            },
          },
        ],
      },
      {
        kind: 'astuce',
        label: 'Chaque marche mesure P(X = xᵢ)',
        text: R`La hauteur du saut de $F$ en $x_i$ vaut $P(X = x_i)$. En $x = 5$, $F$ passe de $0{,}875$ à 1 : le saut vaut $0{,}125 = \dfrac{1}{8}$, la probabilité de tirer un as. Lire l'escalier, c'est relire toute la loi.`,
      },
      {
        kind: 'methode',
        label: 'Calculer une probabilité avec F',
        items: [
          R`$P(X \leq a) = F(a)$ et $P(X > a) = 1 - F(a)$.`,
          R`$P(a < X \leq b) = F(b) - F(a)$ : on retire tout ce qui est inférieur ou égal à $a$. Avec la carte : $P(1 < X \leq 3) = F(3) - F(1)$ $= 0{,}875 - 0{,}625 = 0{,}25$.`,
          R`Pour une variable discrète, « $<$ » et « $\leq$ » ne donnent pas la même chose : $P(X < 3) = F(2) = 0{,}75$, mais $P(X \leq 3) = F(3) = 0{,}875$.`,
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — retrouver une loi à partir de trois renseignements',
        blocks: [
          { kind: 'para', text: R`**Énoncé.** Une variable aléatoire $X$ prend les valeurs 4, 5, 6 et 7. On sait que $P(X > 6) = \dfrac{2}{5}$, que $P(X < 6) = \dfrac{1}{5}$ et que $P(X = 4) = P(X = 5)$. Détermine la loi de $X$, puis $F(5)$ et $F(6)$.` },
          { kind: 'para', text: R`$X > 6$, c'est seulement $X = 7$ : $P(X = 7) = \dfrac{2}{5}$.` },
          { kind: 'para', text: R`$X < 6$, c'est $X = 4$ ou $X = 5$, deux valeurs de même probabilité : $P(X = 4) = P(X = 5) = \dfrac{1}{10}$.` },
          { kind: 'para', text: R`La somme vaut 1 : $P(X = 6) = 1 - \dfrac{2}{5} - \dfrac{1}{5} = \dfrac{2}{5}$.` },
          {
            kind: 'featureTable',
            headers: ['xᵢ', '4', '5', '6', '7'],
            rows: [['P(X = xᵢ)', '0,1', '0,1', '0,4', '0,4']],
          },
          { kind: 'para', text: R`$F(5) = 0{,}1 + 0{,}1 = 0{,}2$ et $F(6) = 0{,}2 + 0{,}4 = 0{,}6$.` },
        ],
      },
      { kind: 'subheading', text: '« Au moins » et « au plus »' },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — la file d’attente à la caisse',
        blocks: [
          { kind: 'para', text: R`**Énoncé.** $X$ est le nombre de personnes devant toi à la caisse d'un magasin. Sa loi est donnée ci-dessous. Quelle est la probabilité d'avoir au moins 4 personnes devant toi ? Au plus 4 ? Ces deux événements sont-ils contraires ?` },
          {
            kind: 'featureTable',
            headers: ['xᵢ', '1', '2', '3', '4', '5', '6', '7'],
            rows: [['P(X = xᵢ)', '0,08', '0,15', '0,22', '0,20', '0,17', '0,12', '0,06']],
          },
          { kind: 'para', text: R`Au moins 4 : $P(X \geq 4)$ $= 0{,}20 + 0{,}17 + 0{,}12 + 0{,}06$ $= 0{,}55$.` },
          { kind: 'para', text: R`Au plus 4 : $P(X \leq 4)$ $= 0{,}08 + 0{,}15 + 0{,}22 + 0{,}20$ $= 0{,}65$.` },
          { kind: 'para', text: R`Ces deux événements ne sont **pas** contraires : la valeur $X = 4$ est dans les deux. D'ailleurs, $0{,}55 + 0{,}65 = 1{,}2$, pas 1. Le contraire de « $X \geq 4$ » est « $X \leq 3$ », de probabilité $1 - 0{,}55 = 0{,}45$.` },
        ],
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'intervalComparison',
          min: 0.5,
          max: 7.5,
          ticks: [1, 2, 3, 4, 5, 6, 7],
          rows: [
            {
              ranges: [
                { from: 'min', to: 3, tone: 'accent', label: 'X ≤ 3' },
                { from: 4, to: 'max', tone: 'good', label: 'X ≥ 4' },
              ],
            },
            {
              ranges: [
                { from: 'min', to: 4, tone: 'accent', label: 'X ≤ 4' },
                { from: 4, to: 'max', tone: 'good', label: 'X ≥ 4' },
              ],
              overlapAt: 4,
            },
          ],
          caption: R`En haut, « $X \leq 3$ » et « $X \geq 4$ » ne se touchent pas et couvrent toutes les valeurs : ils sont contraires. En bas, « $X \leq 4$ » et « $X \geq 4$ » se recouvrent en $X = 4$ : ils ne sont pas contraires.`,
        },
      },
      {
        kind: 'astuce',
        label: 'Le contraire de « au moins k »',
        text: R`Le contraire de « au moins $k$ » est « au plus $k - 1$ », jamais « au plus $k$ ». Les deux événements « au moins $k$ » et « au plus $k$ » ont toujours la valeur $k$ en commun.`,
      },
      {
        kind: 'entrainement',
        title: 'Fonction de répartition',
        generatorId: '64gen86',
        description: ['Construis la fonction de répartition d’une loi discrète et calcule des probabilités avec elle.'],
        chantier: '6e-4h',
        whereLabel: OU,
      },
    ],
  },

  {
    id: 'esperance-variance',
    number: 2,
    title: 'Quelles sont les caractéristiques d’une variable aléatoire discrète ?',
    kicker: 'E(X) = p₁x₁ + … + pₙxₙ ; V(X) = Σ pᵢ[xᵢ − E(X)]² = E(X²) − [E(X)]² ; σ(X) = √V(X)',
    titreCourt: 'Espérance et variance',
    partie: 'Variables aléatoires discrètes',
    essentiel: [
      R`L'**espérance** $E(X) = p_1x_1 + p_2x_2 + \cdots + p_nx_n$ est la moyenne des valeurs de $X$, pondérée par leurs probabilités.`,
      R`La **variance** $V(X) = \sum p_i\,[x_i - E(X)]^2$ mesure la dispersion autour de $E(X)$ ; on peut aussi calculer $V(X) = E(X^2) - [E(X)]^2$. L'**écart-type** est $\sigma(X) = \sqrt{V(X)}$.`,
      R`Un jeu est **favorable** si $E(X) > 0$, **défavorable** si $E(X) < 0$ et **équitable** si $E(X) = 0$.`,
    ],
    enTroisPhrases: [
      R`L'espérance est la moyenne des valeurs de $X$, pondérée par les probabilités.`,
      R`La variance et l'écart-type mesurent la dispersion des valeurs autour de l'espérance.`,
      R`Un jeu est équitable quand l'espérance du gain vaut 0.`,
    ],
    cartes: [
      { question: R`Que vaut l'espérance des points d'une carte tirée d'un jeu de 32 cartes ?`, reponse: R`$E(X)$ $= 0 \cdot \dfrac{4}{8} + 1 \cdot \dfrac{1}{8} + 2 \cdot \dfrac{1}{8} + 3 \cdot \dfrac{1}{8}$ $+ 5 \cdot \dfrac{1}{8} = \dfrac{11}{8} = 1{,}375$.` },
      { question: R`Comment calculer plus vite la variance ?`, reponse: R`$V(X) = E(X^2) - [E(X)]^2$, avec $E(X^2) = p_1x_1^2 + \cdots + p_nx_n^2$.` },
      { question: R`Que vaut $\sigma(X)$ si $V(X) = 0{,}89$ ?`, reponse: R`$\sigma(X) = \sqrt{0{,}89} \approx 0{,}943$ : la racine carrée, pas le carré.` },
      { question: R`Un jeu a une espérance de gain de $-\dfrac{1}{6}$ €. Est-il équitable ?`, reponse: R`Non : $E(X) < 0$, le jeu est défavorable au joueur.` },
    ],
    blocks: [
      {
        kind: 'definition',
        label: 'Espérance mathématique (7.4)',
        items: [
          R`L'**espérance mathématique** $E(X)$ d'une variable aléatoire discrète est la somme des valeurs de $X$, chacune multipliée par sa probabilité $p_i = P(X = x_i)$ :`,
          R`$E(X) = p_1x_1 + p_2x_2 + \cdots + p_nx_n$`,
          R`C'est l'équivalent, pour une variable aléatoire, de la moyenne d'une série statistique ([[4e/statistique-descriptive#moyenne]]). Chaque valeur compte selon sa probabilité : c'est une moyenne **pondérée**.`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'l’espérance des points d’une carte',
        formula: R`On reprend la carte tirée d'un jeu de 32 cartes (point [[#variable-discrete]]). Calcule l'espérance du nombre de points $X$ et dis ce qu'elle représente.`,
        steps: [
          { tag: 'produits', text: R`$E(X)$ $= 0 \cdot \dfrac{4}{8} + 1 \cdot \dfrac{1}{8} + 2 \cdot \dfrac{1}{8} + 3 \cdot \dfrac{1}{8}$ $+ 5 \cdot \dfrac{1}{8}$` },
          { tag: 'somme', text: R`$E(X) = \dfrac{0 + 1 + 2 + 3 + 5}{8} = \dfrac{11}{8}$ $= 1{,}375$` },
          { tag: 'sens', text: R`Sur un grand nombre de tirages, un joueur peut espérer gagner en moyenne $1{,}375$ point par tirage.` },
        ],
        result: { tag: 'résultat', text: R`$E(X) = 1{,}375$ point` },
      },
      {
        kind: 'intuition',
        label: 'Ce que représente vraiment E(X)',
        text: R`Imagine que tu tires une carte des centaines de fois. Tantôt tu gagnes 0 point, tantôt 5. La moyenne de tous tes gains se rapproche de $E(X)$. L'espérance ne prédit pas le résultat d'un tirage. Elle n'est même pas forcément une valeur de $X$ : aucune carte ne vaut $1{,}375$ point.`,
      },
      {
        kind: 'atelier',
        tag: 'balance-esperance-widget',
        label: 'Manipule toi-même : la balance de l’espérance',
        caption:
          'Chaque bloc pèse 0,05. La loi est posée sur une poutre graduée. Déplace des blocs : le point d’appui se place ' +
          'en E(X), le point d’équilibre. La bande bleue va de E(X) − σ à E(X) + σ. Le réglage « Exemple du cours » est la loi ' +
          'à cinq valeurs de l’exemple résolu plus bas. « Jeu du cours » est le jeu à −2 €, 3 € ou 5 €. Compare aussi le jeu ' +
          'prudent et le jeu risqué : même espérance, pas la même dispersion.',
      },
      {
        kind: 'historique',
        titre: 'Le premier livre sur les jeux de hasard',
        text: R`En 1657, le savant néerlandais **Christiaan Huygens** publie un petit livre sur le calcul dans les jeux de hasard. C'est le premier livre imprimé sur ce sujet. Il y calcule la « valeur » d'un pari : une moyenne des gains, pondérée par leurs chances. C'est ce que tu appelles aujourd'hui l'espérance. Huygens part des idées de **Blaise Pascal** et **Pierre de Fermat**, qui avaient échangé des lettres sur un problème de jeu en 1654.`,
        image: {
          src: '/images/historique/huygens.jpg',
          alt: 'Portrait de Christiaan Huygens',
          caption: 'Christiaan Huygens (1629–1695), portrait attribué à Caspar Netscher.',
        },
      },
      {
        kind: 'definition',
        label: 'Variance et écart-type (7.5)',
        items: [
          R`La **variance** $V(X)$ est la somme des carrés des écarts entre les valeurs de $X$ et son espérance, pondérés par les probabilités :`,
          R`$V(X) = \displaystyle\sum_{i=1}^{n} p_i\,[x_i - E(X)]^2$`,
          R`L'**écart-type** $\sigma(X)$ est la racine carrée de la variance : $\sigma(X) = \sqrt{V(X)}$. Il se mesure dans la même unité que $X$.`,
          R`Variance et écart-type mesurent la **dispersion** des valeurs autour de l'espérance, comme en statistique ([[4e/statistique-descriptive#dispersion]]). Plus la variance est petite, plus les valeurs de $X$ sont en moyenne proches de $E(X)$.`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'la variance des points d’une carte',
        formula: R`Toujours avec la carte tirée d'un jeu de 32 cartes ($E(X) = 1{,}375$), calcule la variance et l'écart-type de $X$.`,
        steps: [
          { tag: 'écarts au carré', text: R`$V(X) = \dfrac{4}{8}(0 - 1{,}375)^2$ $+ \dfrac{1}{8}(1 - 1{,}375)^2$ $+ \dfrac{1}{8}(2 - 1{,}375)^2$ $+ \dfrac{1}{8}(3 - 1{,}375)^2$ $+ \dfrac{1}{8}(5 - 1{,}375)^2$` },
          { tag: 'variance', text: R`$V(X) = 2{,}984375$` },
          { tag: 'écart-type', text: R`$\sigma(X) = \sqrt{2{,}984375} \approx 1{,}728$ point` },
        ],
        result: { tag: 'résultat', text: R`$V(X) = 2{,}984375$ et $\sigma(X) \approx 1{,}728$` },
      },
      {
        kind: 'definition',
        label: 'Une autre formule pour la variance',
        items: [
          R`On obtient aussi la variance par la formule $V(X) = E(X^2) - [E(X)]^2$, où $E(X^2)$ $= p_1x_1^2 + p_2x_2^2 + \cdots + p_nx_n^2$.`,
          R`Avec la carte : $E(X^2) = \dfrac{0 + 1 + 4 + 9 + 25}{8} = \dfrac{39}{8}$ $= 4{,}875$. Donc $V(X) = 4{,}875 - 1{,}375^2$ $= 4{,}875 - 1{,}890625$ $= 2{,}984375$ : même résultat.`,
        ],
      },
      {
        kind: 'intuition',
        label: 'Deux jeux, même espérance, pas le même risque',
        text: R`Deux jeux peuvent avoir la même espérance, par exemple 0 €. Le premier fait gagner ou perdre 1 € à pile ou face. Le second fait gagner ou perdre 100 €. Le second est bien plus risqué. C'est ce que mesure $\sigma(X)$ : plus il est grand, plus les résultats s'éloignent de la moyenne.`,
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — E(X), V(X) et σ(X) d’une loi à cinq valeurs',
        blocks: [
          { kind: 'para', text: R`**Énoncé.** Une variable aléatoire $X$ prend les valeurs 2, 3, 4, 5 et 6, avec les probabilités $0{,}15$ ; $0{,}25$ ; $0{,}30$ ; $0{,}20$ ; $0{,}10$. Vérifie que c'est une loi de probabilité, puis calcule $E(X)$, $V(X)$ et $\sigma(X)$.` },
          { kind: 'para', text: R`La somme vaut $0{,}15 + 0{,}25 + 0{,}30 + 0{,}20$ $+ 0{,}10 = 1$ : c'est bien une loi.` },
          {
            kind: 'featureTable',
            headers: ['xᵢ', 'pᵢ', 'pᵢ · xᵢ', 'pᵢ · xᵢ²'],
            rows: [
              ['2', '0,15', '0,30', '0,60'],
              ['3', '0,25', '0,75', '2,25'],
              ['4', '0,30', '1,20', '4,80'],
              ['5', '0,20', '1,00', '5,00'],
              ['6', '0,10', '0,60', '3,60'],
              ['**Somme**', '**1**', '**3,85**', '**16,25**'],
            ],
          },
          {
            kind: 'illustration',
            illustration: {
              kind: 'categoricalBarChart',
              bars: [
                { label: '2', value: 0.15, valueLabel: '0,15' },
                { label: '3', value: 0.25, valueLabel: '0,25' },
                { label: '4', value: 0.3, valueLabel: '0,30' },
                { label: '5', value: 0.2, valueLabel: '0,20' },
                { label: '6', value: 0.1, valueLabel: '0,10' },
              ],
              maxValue: 0.34,
              xAxisLabel: 'xᵢ',
              yAxisLabel: 'P(X = xᵢ)',
              footnote: 'E(X) = 3,85',
              caption: R`Le diagramme en bâtons de la loi. $E(X) = 3{,}85$ penche vers 3 et 4, qui ont les plus grandes probabilités.`,
            },
          },
          { kind: 'para', text: R`$E(X) = 3{,}85$ et $E(X^2) = 16{,}25$. Donc $V(X) = 16{,}25 - 3{,}85^2$ $= 16{,}25 - 14{,}8225 = 1{,}4275$.` },
          { kind: 'para', text: R`$\sigma(X) = \sqrt{1{,}4275} \approx 1{,}195$.` },
        ],
      },
      {
        kind: 'attention',
        label: 'Ne pas oublier de pondérer',
        text: R`La moyenne simple des cinq valeurs, $(2 + 3 + 4 + 5 + 6) \div 5 = 4$, n'est pas l'espérance. Elle oublie les probabilités. L'espérance pondère chaque valeur par sa probabilité : elle vaut $3{,}85$. Même chose pour la variance : chaque carré d'écart est multiplié par $p_i$.`,
      },
      {
        kind: 'piege',
        text: R`L'écart-type est la **racine** de la variance : $\sigma(X) = \sqrt{V(X)}$, jamais $V(X)^2$. Et $E(X^2)$ n'est pas $[E(X)]^2$ : ici, $16{,}25$ contre $14{,}8225$. Leur différence est justement la variance.`,
      },
      {
        kind: 'exemple',
        badge: 'espérance et écart-type de la loi retrouvée',
        formula: R`On reprend la loi retrouvée au point [[#variable-discrete]] : $X$ vaut 4, 5, 6 ou 7 avec les probabilités $0{,}1$ ; $0{,}1$ ; $0{,}4$ ; $0{,}4$. Calcule $E(X)$, $V(X)$ et $\sigma(X)$.`,
        steps: [
          { tag: 'espérance', text: R`$E(X) = 0{,}4 + 0{,}5 + 2{,}4 + 2{,}8$ $= 6{,}1$` },
          { tag: 'E(X²)', text: R`$E(X^2)$ $= 1{,}6 + 2{,}5 + 14{,}4 + 19{,}6$ $= 38{,}1$` },
          { tag: 'variance', text: R`$V(X) = 38{,}1 - 6{,}1^2$ $= 38{,}1 - 37{,}21 = 0{,}89$` },
        ],
        result: { tag: 'résultat', text: R`$E(X) = 6{,}1$ ; $V(X) = 0{,}89$ ; $\sigma(X) = \sqrt{0{,}89} \approx 0{,}943$` },
      },
      { kind: 'subheading', text: 'Jeu favorable, défavorable ou équitable' },
      {
        kind: 'definition',
        label: 'Jeu équitable',
        items: [
          R`Dans un jeu de hasard, $X$ est le gain du joueur (négatif s'il perd). $E(X)$ est le gain qu'il peut espérer en moyenne par partie.`,
          R`Si $E(X) > 0$, le jeu est **favorable** au joueur ; si $E(X) < 0$, il lui est **défavorable**. Si $E(X) = 0$, le jeu est **équitable**.`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'gagner ou perdre la valeur du dé',
        formula: R`On lance un dé bien équilibré. Si le résultat est un nombre premier (2, 3 ou 5), le joueur gagne ce nombre d'euros. Sinon (1, 4 ou 6), il perd ce nombre d'euros. Ce jeu est-il équitable ?`,
        steps: [
          { tag: 'gains', text: R`$X$ vaut $2$, $3$, $5$, $-1$, $-4$ ou $-6$, chacun avec la probabilité $\dfrac{1}{6}$.` },
          { tag: 'espérance', text: R`$E(X) = \dfrac{2 + 3 + 5 - 1 - 4 - 6}{6} = -\dfrac{1}{6}$` },
        ],
        result: { tag: 'conclusion', text: R`$E(X) \approx -0{,}17$ € : le jeu est défavorable au joueur.` },
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — ce jeu est-il favorable ?',
        blocks: [
          { kind: 'para', text: R`**Énoncé.** À un jeu, le gain du joueur vaut $-2$ € avec la probabilité $0{,}4$, $3$ € avec la probabilité $0{,}35$ et $5$ € avec la probabilité $0{,}25$. Ce jeu est-il favorable, équitable ou défavorable ?` },
          { kind: 'para', text: R`$E(X)$ $= -2 \cdot 0{,}4 + 3 \cdot 0{,}35 + 5 \cdot 0{,}25$ $= -0{,}8 + 1{,}05 + 1{,}25 = 1{,}5$ €.` },
          { kind: 'para', text: R`L'espérance est positive : le jeu est **favorable**. Sur un grand nombre de parties, le joueur gagne en moyenne $1{,}50$ € par partie.` },
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — combien payer pour que le jeu soit équitable ?',
        blocks: [
          { kind: 'para', text: R`**Énoncé.** Un joueur lance trois pièces bien équilibrées. Il reçoit 1 € s'il obtient trois « face », $0{,}50$ € pour deux « face », $0{,}30$ € pour un « face » et $0{,}20$ € pour aucun. Combien doit-il payer pour jouer, si le jeu doit être équitable ?` },
          { kind: 'para', text: R`Le nombre de « face » a pour loi $\dfrac{1}{8}$, $\dfrac{3}{8}$, $\dfrac{3}{8}$, $\dfrac{1}{8}$ (point [[#variable-discrete]]). L'espérance de la somme reçue vaut :` },
          { kind: 'para', text: R`$1 \cdot \dfrac{1}{8} + 0{,}5 \cdot \dfrac{3}{8} + 0{,}3 \cdot \dfrac{3}{8}$ $+ 0{,}2 \cdot \dfrac{1}{8}$ $= \dfrac{1 + 1{,}5 + 0{,}9 + 0{,}2}{8} = \dfrac{3{,}6}{8}$ $= 0{,}45$ €.` },
          { kind: 'para', text: R`Si le joueur paie $m$ euros, on retire $m$ à chaque gain. Comme la somme des probabilités vaut 1, l'espérance du gain devient $0{,}45 - m$. Elle est nulle pour $m = 0{,}45$.` },
          { kind: 'para', text: R`Le jeu est équitable si une partie coûte $0{,}45$ €.` },
        ],
      },
      {
        kind: 'atelier',
        tag: 'simulateur-jeu-esperance-widget',
        label: 'Manipule toi-même : simulateur de jeu',
        caption:
          'Joue 10, 100 ou 1 000 parties d’un coup (jusqu’à 10 000 par série, 3 séries superposées). Le gain moyen s’agite ' +
          'au début, puis se rapproche de E(X). Le tableau compare les fréquences observées aux probabilités. « Jeu du cours » ' +
          'est le jeu à −2 €, 3 € ou 5 € (E(X) = 1,5 €). Règle la mise m, retirée de chaque gain : le jeu devient équitable ' +
          'quand m = E(X).',
      },
      {
        kind: 'exemple',
        badge: 'une urne et trois gains',
        formula: R`Une urne contient 5 boules vertes, 3 rouges et 2 bleues. On tire une boule au hasard. Une bleue fait gagner 10 €, une rouge 5 €, une verte fait perdre 1 €. Écris la loi du gain $X$ et calcule son espérance.`,
        steps: [
          { tag: 'loi', text: R`$P(X = -1) = 0{,}5$ ; $P(X = 5) = 0{,}3$ ; $P(X = 10) = 0{,}2$` },
          { tag: 'espérance', text: R`$E(X)$ $= -1 \cdot 0{,}5 + 5 \cdot 0{,}3 + 10 \cdot 0{,}2$ $= -0{,}5 + 1{,}5 + 2 = 3$` },
        ],
        result: { tag: 'résultat', text: R`$E(X) = 3$ € : le joueur gagne en moyenne 3 € par tirage.` },
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — un séjour avec option : la recette attendue',
        blocks: [
          { kind: 'para', text: R`**Énoncé.** Une agence propose un séjour « train et hôtel » à 250 € ou « bus et hôtel » à 170 €. Une option « visites guidées » coûte 60 € de plus. 40 % des clients prennent le train, et 10 % prennent le train avec l'option. La moitié des clients en bus prend l'option. Quelle recette l'agence peut-elle espérer pour 80 clients ?` },
          { kind: 'para', text: R`$X$ est le montant payé par un client. Train sans option : $40 - 10 = 30$ %. Bus : 60 %, dont la moitié avec l'option, donc 30 % et 30 %.` },
          {
            kind: 'featureTable',
            headers: ['Formule', 'xᵢ (€)', 'pᵢ', 'pᵢ · xᵢ'],
            rows: [
              ['train + option', '310', '0,1', '31'],
              ['train', '250', '0,3', '75'],
              ['bus + option', '230', '0,3', '69'],
              ['bus', '170', '0,3', '51'],
              ['**Total**', '', '**1**', '**226**'],
            ],
          },
          { kind: 'para', text: R`$E(X) = 226$ € : c'est le montant moyen payé par un client.` },
          { kind: 'para', text: R`Pour 80 clients, on multiplie l'espérance par le nombre de clients : $80 \cdot 226 = 18\,080$ €.` },
        ],
      },
      {
        kind: 'application',
        titre: 'Pourquoi le casino gagne toujours',
        text: R`À la roulette, la roue a 37 cases : 18 rouges, 18 noires et le zéro, vert. Tu mises 1 € sur « rouge ». Si une case rouge sort, tu gagnes 1 € ; sinon, tu perds ta mise. Ton gain vaut $1$ avec la probabilité $\dfrac{18}{37}$, et $-1$ avec la probabilité $\dfrac{19}{37}$. Son espérance vaut $\dfrac{18 - 19}{37} = -\dfrac{1}{37} \approx -0{,}027$ €. C'est un jeu défavorable. Sur des millions de mises, le casino garde en moyenne environ 2,7 centimes par euro joué.`,
        domaines: ['Jeux de hasard', 'Économie'],
      },
      {
        kind: 'entrainement',
        title: 'Variable aléatoire discrète, loi et espérance',
        generatorId: '64gen83',
        description: ['Construis la loi d’une variable aléatoire discrète, calcule son espérance et juge si un jeu est équitable.'],
        chantier: '6e-4h',
        whereLabel: OU,
      },
      {
        kind: 'entrainement',
        title: 'Variance et écart-type',
        generatorId: '64gen84',
        description: ['Calcule la variance et l’écart-type d’une loi discrète, par la définition ou par E(X²) − [E(X)]².'],
        chantier: '6e-4h',
        whereLabel: OU,
      },
    ],
  },

  {
    id: 'loi-uniforme-discrete',
    number: 3,
    title: 'Qu’est-ce qu’une loi uniforme discrète ?',
    kicker: 'pᵢ = 1/n ; sur {1 ; 2 ; … ; n} : E(X) = (n + 1)/2 et V(X) = (n² − 1)/12',
    titreCourt: 'Loi uniforme discrète',
    partie: 'Variables aléatoires discrètes',
    essentiel: [
      R`Une variable aléatoire suit une **loi uniforme discrète** quand ses $n$ valeurs ont toutes la même probabilité $\dfrac{1}{n}$.`,
      R`Si ses valeurs sont $1, 2, \ldots, n$ : $E(X) = \dfrac{n+1}{2}$ et $V(X) = \dfrac{n^2-1}{12}$.`,
    ],
    enTroisPhrases: [
      R`Avec une loi uniforme discrète, toutes les valeurs ont la même chance.`,
      R`Avec $n$ valeurs, chacune a la probabilité $\dfrac{1}{n}$.`,
      R`Pour les valeurs $1, 2, \ldots, n$ : $E(X) = \dfrac{n+1}{2}$ et $V(X) = \dfrac{n^2-1}{12}$.`,
    ],
    cartes: [
      { question: R`On tire une boule parmi 7 boules numérotées de 1 à 7. Que valent $E(X)$, $V(X)$ et $\sigma(X)$ ?`, reponse: R`$E(X) = \dfrac{8}{2} = 4$, $V(X) = \dfrac{49 - 1}{12} = 4$ et $\sigma(X) = 2$.` },
      { question: R`Un dé équilibré : que valent $E(X)$ et $V(X)$ ?`, reponse: R`$E(X) = 3{,}5$ et $V(X) = \dfrac{35}{12} \approx 2{,}917$.` },
      { question: R`$X$ vaut 2, 4 ou 6 avec la même probabilité. La formule $\dfrac{n+1}{2}$ donne-t-elle $E(X)$ ?`, reponse: R`Non : elle donnerait 2. Les valeurs ne sont pas $1, 2, 3$ ; en fait $E(X) = 4$.` },
    ],
    blocks: [
      {
        kind: 'definition',
        label: 'Loi uniforme discrète (7.6)',
        items: [
          R`Une variable aléatoire $X$ prend $n$ valeurs distinctes $x_1$, $x_2$, …, $x_n$. Elle suit une **loi uniforme discrète** si toutes ces valeurs ont la même probabilité.`,
          R`Les $n$ probabilités sont égales et leur somme vaut 1. Donc chacune vaut $p_i = P(X = x_i) = \dfrac{1}{n}$.`,
        ],
      },
      {
        kind: 'para',
        text: R`Un cas revient souvent : $X$ prend les valeurs $1, 2, \ldots, n$. C'est le cas d'un dé, ou d'un numéro tiré au sort.`,
      },
      {
        kind: 'featureTable',
        headers: ['xᵢ', '1', '2', '3', '…', 'n'],
        rows: [['P(X = xᵢ)', R`$\dfrac{1}{n}$`, R`$\dfrac{1}{n}$`, R`$\dfrac{1}{n}$`, '…', R`$\dfrac{1}{n}$`]],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — une urne de sept boules numérotées',
        blocks: [
          { kind: 'para', text: R`**Énoncé.** Une urne contient sept boules numérotées de 1 à 7. On tire une boule au hasard et $X$ est son numéro. Écris la loi de $X$, puis calcule $E(X)$, $V(X)$ et $\sigma(X)$.` },
          { kind: 'para', text: R`Les sept numéros ont la même chance : $P(X = k) = \dfrac{1}{7}$ pour $k = 1, 2, \ldots, 7$.` },
          { kind: 'para', text: R`$E(X) = \dfrac{1}{7}(1 + 2 + 3 + 4 + 5 + 6 + 7)$ $= \dfrac{28}{7} = 4$.` },
          { kind: 'para', text: R`$V(X)$ $= \dfrac{1}{7}\big[(1-4)^2 + (2-4)^2 + (3-4)^2$ $+ (4-4)^2 + (5-4)^2 + (6-4)^2$ $+ (7-4)^2\big]$ $= \dfrac{9 + 4 + 1 + 0 + 1 + 4 + 9}{7} = \dfrac{28}{7} = 4$.` },
          { kind: 'para', text: R`$\sigma(X) = \sqrt{4} = 2$.` },
        ],
      },
      {
        kind: 'definition',
        label: 'Espérance et variance (7.7)',
        items: [
          R`Si $X$ suit une loi uniforme sur $\{1\,;2\,;\ldots\,;n\}$, alors $E(X) = \dfrac{n+1}{2}$ et $V(X) = \dfrac{n^2-1}{12}$.`,
          R`Avec l'urne : $E(X) = \dfrac{7+1}{2} = 4$ et $V(X) = \dfrac{49-1}{12} = 4$. On retrouve les résultats de l'exemple.`,
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — E(X) = (n + 1) ÷ 2',
        blocks: [
          { kind: 'para', text: R`$X$ prend les valeurs $1, 2, \ldots, n$, chacune avec la probabilité $\dfrac{1}{n}$. Par définition de l'espérance :` },
          { kind: 'para', text: R`$E(X) = \dfrac{1}{n} \cdot 1 + \dfrac{1}{n} \cdot 2 + \cdots + \dfrac{1}{n} \cdot n$ $= \dfrac{1}{n}(1 + 2 + \cdots + n)$.` },
          { kind: 'para', text: R`La parenthèse est la somme des $n$ premiers termes d'une suite arithmétique de premier terme 1 et de raison 1 : elle vaut $\dfrac{n(n+1)}{2}$.` },
          { kind: 'para', text: R`Donc $E(X) = \dfrac{1}{n} \cdot \dfrac{n(n+1)}{2} = \dfrac{n+1}{2}$.` },
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — V(X) = (n² − 1) ÷ 12',
        blocks: [
          { kind: 'para', text: R`On utilise $V(X) = E(X^2) - [E(X)]^2$. D'abord, $E(X^2) = \dfrac{1}{n}\left(1^2 + 2^2 + \cdots + n^2\right)$.` },
          { kind: 'para', text: R`On admet que la somme des carrés des entiers de 1 à $n$ vaut $\dfrac{n(n+1)(2n+1)}{6}$. Donc $E(X^2) = \dfrac{(n+1)(2n+1)}{6}$.` },
          { kind: 'para', text: R`$V(X)$ $= \dfrac{(n+1)(2n+1)}{6} - \dfrac{(n+1)^2}{4}$ $= (n+1)\left[\dfrac{2n+1}{6} - \dfrac{n+1}{4}\right]$.` },
          { kind: 'para', text: R`Au même dénominateur : $(n+1) \cdot \dfrac{4n + 2 - 3n - 3}{12}$ $= \dfrac{(n+1)(n-1)}{12} = \dfrac{n^2-1}{12}$.` },
        ],
      },
      {
        kind: 'exemple',
        badge: 'un dé, puis une urne de 25 boules',
        formula: R`On lance un dé équilibré ; $X$ est le résultat. Puis on tire une boule parmi 25 boules numérotées de 1 à 25 ; $Y$ est son numéro. Quelle loi suivent $X$ et $Y$ ? Calcule leurs espérances et leurs variances.`,
        steps: [
          { tag: 'loi', text: R`$X$ et $Y$ suivent une loi uniforme, sur $\{1\,;\ldots\,;6\}$ et sur $\{1\,;\ldots\,;25\}$.` },
          { tag: 'le dé', text: R`$E(X) = \dfrac{7}{2} = 3{,}5$ et $V(X) = \dfrac{36 - 1}{12} = \dfrac{35}{12} \approx 2{,}917$` },
          { tag: 'l’urne', text: R`$E(Y) = \dfrac{26}{2} = 13$ et $V(Y) = \dfrac{625 - 1}{12} = 52$` },
        ],
        result: { tag: 'résultat', text: R`$E(X) = 3{,}5$, $V(X) = \dfrac{35}{12}$ ; $E(Y) = 13$, $V(Y) = 52$` },
      },
      {
        kind: 'attention',
        label: 'Seulement pour les valeurs 1, 2, …, n',
        text: R`Les formules $\dfrac{n+1}{2}$ et $\dfrac{n^2-1}{12}$ demandent deux choses : des probabilités toutes égales et les valeurs $1, 2, \ldots, n$. Si $X$ vaut 2, 4 ou 6 avec la même probabilité, la formule donnerait $E(X) = 2$. Le vrai calcul donne $E(X) = \dfrac{2 + 4 + 6}{3} = 4$.`,
      },
    ],
  },

  {
    id: 'loi-binomiale',
    number: 4,
    title: 'Qu’est-ce qu’une loi binomiale ?',
    kicker: 'épreuve et schéma de Bernoulli ; P(X = k) = Cₙᵏ pᵏ(1 − p)ⁿ⁻ᵏ ; E(X) = np ; V(X) = np(1 − p)',
    titreCourt: 'Loi binomiale',
    partie: 'Variables aléatoires discrètes',
    essentiel: [
      R`Une **épreuve de Bernoulli** a deux issues : succès (probabilité $p$) et échec (probabilité $1 - p$). Un **schéma de Bernoulli** répète $n$ fois la même épreuve, de façon indépendante.`,
      R`Le nombre $X$ de succès suit la **loi binomiale** $\mathcal{B}(n\,;p)$ : $P(X = k) = C_n^k\,p^k(1-p)^{n-k}$.`,
      R`$E(X) = np$, $V(X) = np(1-p)$ et $\sigma(X) = \sqrt{np(1-p)}$.`,
    ],
    enTroisPhrases: [
      R`Une loi binomiale compte les succès quand on répète $n$ fois la même épreuve.`,
      R`$P(X = k) = C_n^k\,p^k(1-p)^{n-k}$, avec la même probabilité $p$ de succès à chaque épreuve.`,
      R`Son espérance vaut $np$ et sa variance $np(1-p)$.`,
    ],
    cartes: [
      { question: R`Qu'est-ce qu'un schéma de Bernoulli ?`, reponse: R`La répétition, de façon indépendante, d'une même épreuve à deux issues (succès de probabilité $p$, échec de probabilité $1-p$).` },
      { question: R`$X \sim \mathcal{B}(4\,;\tfrac{3}{8})$ : que vaut $P(X = 1)$ ?`, reponse: R`$C_4^1 \cdot 0{,}375 \cdot 0{,}625^3$ $\approx 0{,}3662$.` },
      { question: R`Quel est le contraire de « au moins un succès » ?`, reponse: R`« Aucun succès » : $P(X \geq 1) = 1 - P(X = 0)$ $= 1 - (1-p)^n$.` },
      { question: R`$X \sim \mathcal{B}(5\,;0{,}58)$ : que vaut $E(X)$ ?`, reponse: R`$E(X) = 5 \cdot 0{,}58 = 2{,}9$.` },
    ],
    utilise: [
      {
        cible: '6e-4h/combinatoire#combinaisons',
        poids: 'indispensable',
        rappel: R`$C_n^p = \dfrac{n!}{p!\,(n-p)!}$ est le nombre de façons de choisir $p$ éléments parmi $n$, sans tenir compte de l'ordre.`,
      },
      {
        cible: '6e-4h/probabilite#arbre-pondere',
        poids: 'utile',
        rappel: R`La probabilité d'un chemin est le produit des probabilités de ses branches. La probabilité d'un événement est la somme des probabilités des chemins qui y mènent.`,
      },
    ],
    blocks: [
      {
        kind: 'intuition',
        label: 'Répondre au hasard',
        text: R`Un jeu télévisé pose 5 questions. Chaque question a 4 réponses possibles, dont une seule est correcte. Un candidat répond au hasard. À chaque question, il n'y a que deux issues : juste ou faux. Et ses réponses ne dépendent pas l'une de l'autre. C'est la situation type de ce point.`,
      },
      {
        kind: 'definition',
        label: 'Épreuve de Bernoulli (7.8)',
        items: [
          R`Une **épreuve de Bernoulli** de paramètre $p$ est une expérience aléatoire qui n'a que deux issues. On les appelle **succès** (probabilité $p$) et **échec** (probabilité $1 - p$).`,
          R`On donne souvent la valeur 1 au succès et 0 à l'échec. La loi est alors : $P(X = 1) = p$ et $P(X = 0) = q = 1 - p$.`,
        ],
      },
      {
        kind: 'list',
        items: [
          R`Lancer une pièce bien équilibrée : deux issues, pile ou face, chacune de probabilité $0{,}5$.`,
          R`Une équipe gagne ses matchs deux fois sur trois, sans match nul : gagner ($p = \dfrac{2}{3}$) ou perdre ($1 - p = \dfrac{1}{3}$).`,
        ],
      },
      {
        kind: 'definition',
        label: 'Schéma de Bernoulli (7.9)',
        items: [
          R`Un **schéma de Bernoulli** est une expérience faite de plusieurs répétitions **indépendantes** d'une même épreuve de Bernoulli. La probabilité $p$ du succès est la même à chaque répétition.`,
          R`Les répétitions ne se font pas forcément l'une après l'autre. Par exemple, on peut observer en même temps des machines identiques qui tombent en panne, ou non.`,
          R`La variable aléatoire $X$ qui compte le nombre de succès sur les $n$ répétitions est discrète. Elle prend les valeurs $0, 1, \ldots, n$.`,
        ],
      },
      {
        kind: 'definition',
        label: 'Loi binomiale de paramètres n et p (7.10)',
        items: [
          R`On répète $n$ fois une épreuve de Bernoulli de paramètre $p$. La loi du nombre $X$ de succès est la **loi binomiale** de paramètres $n$ et $p$, notée $\mathcal{B}(n\,;p)$.`,
          R`$P(X = k) = C_n^k\,p^k(1-p)^{n-k}$, où $k$ est le nombre de succès ($k = 0, 1, \ldots, n$).`,
        ],
      },
      {
        kind: 'intuition',
        label: 'D’où vient cette formule ?',
        text: R`Dessine l'arbre des $n$ répétitions. Un chemin avec $k$ succès et $n - k$ échecs a pour probabilité $p^k(1-p)^{n-k}$. Combien de chemins ont $k$ succès ? Autant que de façons de choisir les $k$ épreuves réussies parmi les $n$ : $C_n^k$ ([[6e-4h/combinatoire#combinaisons]]). On additionne ces chemins de même probabilité.`,
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — répondre au hasard à un questionnaire',
        blocks: [
          { kind: 'para', text: R`**Énoncé.** Un questionnaire a 5 questions. Chaque question a 4 réponses possibles, dont une seule est correcte. Un candidat répond au hasard. Quelle est la probabilité qu'il ait exactement 3 bonnes réponses ? Il est éliminé s'il a moins de 4 bonnes réponses : quelle est la probabilité qu'il soit éliminé ?` },
          { kind: 'para', text: R`Chaque question est une épreuve de Bernoulli : succès = bonne réponse, $p = \dfrac{1}{4}$. Les 5 réponses sont indépendantes : le nombre $X$ de bonnes réponses suit la loi $\mathcal{B}(5\,;\tfrac{1}{4})$.` },
          { kind: 'para', text: R`$P(X = 3) = C_5^3 \left(\dfrac{1}{4}\right)^3\left(\dfrac{3}{4}\right)^2$ $= 10 \cdot \dfrac{1}{64} \cdot \dfrac{9}{16} = \dfrac{90}{1\,024}$ $\approx 0{,}0879$.` },
          {
            kind: 'featureTable',
            headers: ['k', '0', '1', '2', '3', '4', '5'],
            rows: [['P(X = k)', '0,2373', '0,3955', '0,2637', '0,0879', '0,0146', '0,0010']],
          },
          { kind: 'para', text: R`Éliminé, c'est $X \leq 3$. Le plus court passe par le contraire, $X \geq 4$ : $P(X = 4) = \dfrac{15}{1\,024}$ et $P(X = 5) = \dfrac{1}{1\,024}$.` },
          { kind: 'para', text: R`$P(X \leq 3) = 1 - \dfrac{15 + 1}{1\,024} = \dfrac{1\,008}{1\,024}$ $= \dfrac{63}{64} \approx 0{,}984$.` },
        ],
      },
      {
        kind: 'atelier',
        tag: 'binomiale-positions-widget',
        label: 'Manipule toi-même : compter les chemins à k succès',
        caption:
          'Fais glisser n et p, choisis k : les barres de la loi binomiale se redessinent. Pour n ≤ 5, les chemins à k succès ' +
          'sont listés. Compare le calcul juste aux deux pièges : oublier de compter les chemins, ou additionner les p. Avec ' +
          'n = 5, p = 0,3 et k = 2, il y a 10 chemins (C₅² = 10) et P(X = 2) = 0,3087.',
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — tirer quatre fois une boule, avec remise',
        blocks: [
          { kind: 'para', text: R`**Énoncé.** Une urne contient 5 boules rouges et 3 blanches. On tire une boule, on note sa couleur et on la remet dans l'urne. On recommence 4 fois. $X$ est le nombre de boules blanches tirées. Écris la loi de $X$.` },
          { kind: 'para', text: R`Succès = tirer une boule blanche, $p = \dfrac{3}{8} = 0{,}375$ ; échec, $1 - p = 0{,}625$. La boule est remise : les 4 tirages sont indépendants. $X$ suit la loi $\mathcal{B}(4\,;0{,}375)$.` },
          {
            kind: 'featureTable',
            headers: ['k', 'P(X = k)', 'valeur'],
            rows: [
              ['0', R`$C_4^0 \cdot 0{,}375^0 \cdot 0{,}625^4$`, '0,1526'],
              ['1', R`$C_4^1 \cdot 0{,}375^1 \cdot 0{,}625^3$`, '0,3662'],
              ['2', R`$C_4^2 \cdot 0{,}375^2 \cdot 0{,}625^2$`, '0,3296'],
              ['3', R`$C_4^3 \cdot 0{,}375^3 \cdot 0{,}625^1$`, '0,1318'],
              ['4', R`$C_4^4 \cdot 0{,}375^4 \cdot 0{,}625^0$`, '0,0198'],
            ],
          },
          {
            kind: 'illustration',
            illustration: {
              kind: 'categoricalBarChart',
              bars: [0, 1, 2, 3, 4].map((k) => ({ label: String(k), value: binomiale(4, 0.375, k), valueLabel: binomiale(4, 0.375, k).toFixed(4).replace('.', ',') })),
              maxValue: 0.42,
              xAxisLabel: 'k (boules blanches)',
              yAxisLabel: 'P(X = k)',
              caption: R`Le diagramme en bâtons de la loi $\mathcal{B}(4\,;0{,}375)$. Le bâton le plus haut est en $k = 1$.`,
            },
          },
        ],
      },
      {
        kind: 'definition',
        label: 'Espérance, variance et écart-type (7.11)',
        items: [
          R`Si $X$ suit la loi binomiale $\mathcal{B}(n\,;p)$, alors $E(X) = np$, $V(X) = np(1-p)$ et $\sigma(X) = \sqrt{np(1-p)}$.`,
          R`Le graphique d'une loi binomiale est un **diagramme en bâtons** (7.12), comme celui de l'exemple ci-dessus.`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'espérance et écart-type des boules blanches',
        formula: R`Pour les 4 tirages avec remise ($X \sim \mathcal{B}(4\,;0{,}375)$), calcule $E(X)$, $V(X)$ et $\sigma(X)$. Que signifie $E(X)$ ?`,
        steps: [
          { tag: 'espérance', text: R`$E(X) = 4 \cdot 0{,}375 = 1{,}5$` },
          { tag: 'variance', text: R`$V(X) = 4 \cdot 0{,}375 \cdot 0{,}625$ $= 0{,}9375$` },
          { tag: 'écart-type', text: R`$\sigma(X) = \sqrt{0{,}9375} \approx 0{,}968$` },
          { tag: 'sens', text: R`Si on refait souvent les 4 tirages, on obtient en moyenne $1{,}5$ boule blanche.` },
        ],
        result: { tag: 'résultat', text: R`$E(X) = 1{,}5$ ; $V(X) = 0{,}9375$ ; $\sigma(X) \approx 0{,}968$` },
      },
      {
        kind: 'methode',
        label: 'Exactement, au moins, au plus',
        items: [
          R`« Exactement $k$ », « aucun » ou « tous » : un seul terme de la formule.`,
          R`« Au moins $k$ » ou « au plus $k$ » avec peu de termes : on additionne.`,
          R`Avec beaucoup de termes, on passe par le contraire. Par exemple, $P(X \geq 1) = 1 - P(X = 0)$ $= 1 - (1-p)^n$.`,
        ],
      },
      {
        kind: 'attention',
        label: 'Le bon contraire',
        text: R`Le contraire de « au moins un succès » est « aucun succès » ($X = 0$), jamais « que des succès » ($X = n$). Le contraire de « au moins $k$ » est « au plus $k - 1$ ».`,
      },
      {
        kind: 'exemple',
        badge: 'un caractère transmis aux enfants',
        formula: R`Un caractère se transmet des parents à chaque enfant avec la probabilité $0{,}58$, indépendamment d'un enfant à l'autre. Une famille a 5 enfants. Quelle est la probabilité que le caractère soit présent chez les 5 enfants ? Chez 2 enfants exactement ? Chez au moins 3 ? Calcule l'espérance.`,
        steps: [
          { tag: 'modèle', text: R`$X \sim \mathcal{B}(5\,;0{,}58)$ compte les enfants qui ont le caractère.` },
          { tag: 'les cinq', text: R`$P(X = 5) = 0{,}58^5 \approx 0{,}0656$` },
          { tag: 'deux', text: R`$P(X = 2) = C_5^2 \cdot 0{,}58^2 \cdot 0{,}42^3$ $\approx 0{,}2492$` },
          { tag: 'au moins trois', text: R`$P(X \geq 3)$ $= P(X = 3) + P(X = 4)$ $+ P(X = 5)$ $\approx 0{,}6475$ (trois termes additionnés avant d'arrondir)` },
          { tag: 'espérance', text: R`$E(X) = 5 \cdot 0{,}58 = 2{,}9$ : en moyenne, $2{,}9$ enfants sur 5 ont le caractère.` },
        ],
        result: { tag: 'résultat', text: R`$0{,}0656$ ; $0{,}2492$ ; $0{,}6475$ ; $E(X) = 2{,}9$` },
      },
      {
        kind: 'exemple',
        badge: 'deux et deux, ou trois et un ?',
        formula: R`Dans une famille de quatre enfants, est-il plus probable d'avoir deux filles et deux garçons, ou trois enfants du même sexe et un de l'autre ? On suppose qu'une fille et un garçon ont la même chance, $0{,}5$.`,
        steps: [
          { tag: 'modèle', text: R`Le nombre $X$ de filles suit la loi $\mathcal{B}(4\,;0{,}5)$ : chaque issue de l'arbre a la probabilité $\dfrac{1}{16}$.` },
          { tag: 'deux et deux', text: R`$P(X = 2) = C_4^2 \cdot \dfrac{1}{16} = \dfrac{6}{16} = \dfrac{3}{8}$` },
          { tag: 'trois et un', text: R`$P(X = 3) + P(X = 1) = \dfrac{4}{16} + \dfrac{4}{16}$ $= \dfrac{1}{2}$` },
        ],
        result: { tag: 'conclusion', text: R`« Trois et un » ($\dfrac{1}{2}$) est plus probable que « deux et deux » ($\dfrac{3}{8}$).` },
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — combien de tentatives au basket ?',
        blocks: [
          { kind: 'para', text: R`**Énoncé.** Un joueur de basket réussit un tir 7 fois sur 10, et ses tirs sont indépendants. Quelle est la probabilité qu'il réussisse au moins un panier en 5 tentatives ? Combien de tentatives lui faut-il, au minimum, pour que cette probabilité dépasse $0{,}95$ ?` },
          { kind: 'para', text: R`Avec $n$ tentatives, le contraire de « au moins un panier » est « aucun panier » : $P(X \geq 1) = 1 - 0{,}3^n$.` },
          { kind: 'para', text: R`Pour $n = 5$ : $1 - 0{,}3^5 = 1 - 0{,}00243$ $= 0{,}99757$.` },
          { kind: 'para', text: R`On cherche $1 - 0{,}3^n > 0{,}95$. Pour $n = 2$ : $1 - 0{,}09 = 0{,}91$, pas assez. Pour $n = 3$ : $1 - 0{,}027 = 0{,}973$, cela suffit.` },
          { kind: 'para', text: R`Avec les logarithmes : $0{,}3^n < 0{,}05$ donne $n > \dfrac{\ln 0{,}05}{\ln 0{,}3} \approx 2{,}49$. Le sens change car on divise par $\ln 0{,}3 < 0$. Donc $n = 3$.` },
        ],
      },
      {
        kind: 'attention',
        label: 'Sans remise, la loi binomiale donne une valeur approchée',
        text: R`Une loterie a 500 billets, dont 10 gagnants. Tu en achètes 8. Les billets sont tirés **sans remise** : la probabilité de gagner change un peu à chaque billet. Ce n'est donc pas exactement un schéma de Bernoulli. La loi $\mathcal{B}(8\,;0{,}02)$ donne $P(\text{au moins un gagnant})$ $= 1 - 0{,}98^8 \approx 0{,}1492$. Le calcul exact, $1 - \dfrac{C_{490}^8}{C_{500}^8}$, donne $0{,}1502$ : la loi binomiale en donne une bonne valeur approchée.`,
      },
      {
        kind: 'historique',
        titre: 'Jacques Bernoulli et l’art de conjecturer',
        text: R`Le Suisse **Jacques Bernoulli** (1655–1705) étudie en détail les épreuves répétées. Son livre « Ars conjectandi » (« L'art de conjecturer ») paraît en 1713, huit ans après sa mort. Il y montre que la fréquence des succès se rapproche de $p$ quand on répète une épreuve très souvent. C'est pour cela qu'on parle aujourd'hui d'« épreuve de Bernoulli » et de « schéma de Bernoulli ».`,
        image: {
          src: '/images/historique/bernoulli-jacob.jpg',
          alt: 'Portrait de Jacques Bernoulli',
          caption: 'Jacques Bernoulli (1655–1705), portrait d’époque.',
        },
      },
      {
        kind: 'application',
        titre: 'Accepter ou refuser un lot de pièces',
        image: {
          src: '/images/application/quality-control.jpg',
          alt: 'Ouvrier inspectant des pièces manufacturées sur une chaîne de production',
          caption: 'Inspection de pièces sur une chaîne de production. Photo : Tyne & Wear Archives & Museums, via Wikimedia Commons (aucune restriction de droit connue).',
        },
        illustrations: [
          {
            kind: 'categoricalBarChart',
            bars: [
              { label: '0 ou 1', value: groupeBinomial([0, 1]), valueLabel: '0,089', tone: 'good' },
              { label: '2 ou 3', value: groupeBinomial([2, 3]), valueLabel: '0,342', tone: 'good' },
              { label: '4 ou 5', value: groupeBinomial([4, 5]), valueLabel: '0,355', tone: 'good' },
              { label: '6 ou 7', value: groupeBinomial([6, 7]), valueLabel: '0,164', tone: 'faint' },
              { label: '8 et +', value: 1 - groupeBinomial([0, 1, 2, 3, 4, 5, 6, 7]), valueLabel: '0,049', tone: 'faint' },
            ],
            maxValue: 0.4,
            xAxisLabel: 'k = pièces défectueuses',
            yAxisLabel: 'P(X = k)',
            footnote: 'P(X ≤ 5) ≈ 0,787 : barres vertes',
            caption: R`La loi $\mathcal{B}(200\,;0{,}02)$, regroupée par paires de valeurs. Les barres vertes ($k \leq 5$) totalisent $P(X \leq 5) \approx 0{,}787$.`,
          },
        ],
        text: R`Une machine produit des pièces ; chacune est défectueuse avec la probabilité $0{,}02$, indépendamment des autres. Dans un lot de 200 pièces, le nombre $X$ de pièces défectueuses suit la loi $\mathcal{B}(200\,;0{,}02)$. Le client accepte un lot qui a au plus 5 pièces défectueuses. La probabilité qu'un lot soit accepté vaut $P(X \leq 5) \approx 0{,}787$. Le service qualité décide ainsi sans examiner chaque pièce une par une.`,
        domaines: ['Industrie', 'Contrôle qualité'],
      },
      {
        kind: 'entrainement',
        title: 'Loi binomiale',
        generatorId: '64gen85',
        description: ['Reconnais un schéma de Bernoulli, calcule des probabilités avec la loi binomiale, son espérance et son écart-type.'],
        chantier: '6e-4h',
        whereLabel: OU,
      },
    ],
  },
]
