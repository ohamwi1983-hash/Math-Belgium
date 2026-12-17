import type { ChapterSection } from '../../../types'

/**
 * 6e (4h) — Variables aléatoires et lois de probabilités, partie « La loi normale » (points 8 à 11).
 * Manuel 4h, chapitre 7 : exploration 4 (les sachets de sucre, tableaux 1 et 2, courbe de Gauss), synthèses 8 (7.20 :
 * loi de Laplace-Gauss N(μ ; σ), symétrie, aire 1, 68,3 ⁄ 95,4 ⁄ 99,7 %), 9 (calculer P(X ≤ a) : table de la loi normale
 * centrée réduite, T = (X − μ)/σ, E(T) = 0 et V(T) = 1 par les trois propriétés de la note 3), 10 (s'assurer qu'une
 * distribution suit une loi normale) et 11 (approcher une binomiale par une normale, n > 30 et 0,3 < p < 0,7),
 * exercices 20–25, 31 reformulés (nombres changés quand c'est possible).
 * Notation du manuel : T pour la variable centrée réduite ; la table, les ateliers et les générateurs écrivent Z et z —
 * c'est dit au point 9. Valeurs de la table : `lib/tablePhi.ts` (z arrondi au centième, 4 décimales).
 * Imprécisions du manuel non recopiées : 68,3 ⁄ 95,4 ⁄ 99,7 % sont des ARRONDIS (68,27 ⁄ 95,45 ⁄ 99,73) ; S10 « cela
 * suffit, en pratique » garde sa nuance (critère accepté, jamais une preuve) ; S11, les conditions sont des CONVENTIONS ;
 * ex. 23, c'est la TAILLE (pas la taille moyenne) qui suit une loi normale ; ex. 20 d 4) (impossible) non repris.
 * Retiré (le manuel 4h ne le fait pas) : correction de continuité, inégalité de Tchebychev (attribut `sans-tchebychev`
 * de `regle-empirique-widget`, `sans-correction` de `binomiale-vers-normale-widget`), transformation affine comme
 * notion (seules les trois propriétés de la note 3, au service de T), retrouver μ et σ par un système.
 * Cartes : 64gen92 (point 8), 64gen90, 64gen91, 64gen93 et 64gen96 (point 9), 64gen94 (point 11).
 * Nombres recalculés : `scratchpad/6e4h/ch7/cours/calculs.py`.
 */

const R = String.raw
const OU = '6e (4h) → « 7. Variables aléatoires et lois de probabilités »'

/** Densité de la loi normale 𝒩(μ ; σ) (figures seulement). */
const densiteNormale = (mu: number, sigma: number) => (x: number) =>
  Math.exp(-Math.pow((x - mu) / sigma, 2) / 2) / (sigma * Math.sqrt(2 * Math.PI))

/** Sachets de sucre (exploration 4) : classes de 2 dg (tableau 1) et de 1 dg (tableau 2), 1 000 sachets. */
const EFFECTIFS_2DG = [7, 25, 74, 148, 246, 238, 157, 73, 25, 7]
const EFFECTIFS_1DG = [3, 4, 10, 15, 27, 47, 63, 85, 117, 129, 126, 112, 88, 69, 42, 31, 16, 9, 4, 3]
// Abscisse décalée (u = x − x₀) : l'axe vertical et son nom restent dans le cadre, à gauche des barres.
const barres = (effectifs: number[], largeur: number, x0: number) =>
  effectifs.map((n, i) => ({ from: 40 - x0 + i * largeur, to: 40 - x0 + (i + 1) * largeur, upper: () => n / 1000 / largeur, tone: 'good' as const }))
const graduations = (x0: number) => Object.fromEntries([40, 44, 48, 52, 56, 60].map((x) => [x - x0, String(x)]))

export const sectionsNormale: ChapterSection[] = [
  {
    id: 'loi-normale',
    number: 8,
    title: 'Qu’est-ce qu’une loi normale ?',
    kicker: 'courbe de Gauss, N(μ ; σ) : symétrie, aire 1, 68,3 % ⁄ 95,4 % ⁄ 99,7 %',
    titreCourt: 'Loi normale',
    partie: 'La loi normale',
    essentiel: [
      R`Une **loi normale** $\mathcal{N}(\mu\,;\sigma)$ est une loi continue d'espérance $\mu$ et d'écart-type $\sigma$. Sa densité dessine une **courbe en cloche**, la courbe de Gauss.`,
      R`La courbe est symétrique par rapport à la droite $x = \mu$, et l'aire sous la courbe vaut 1.`,
      R`Environ $68{,}3\,\%$, $95{,}4\,\%$ et $99{,}7\,\%$ des valeurs sont dans $[\mu - \sigma\,;\mu + \sigma]$, $[\mu - 2\sigma\,;\mu + 2\sigma]$ et $[\mu - 3\sigma\,;\mu + 3\sigma]$.`,
    ],
    enTroisPhrases: [
      R`La loi normale décrit des mesures réparties en cloche autour de la moyenne.`,
      R`Sa courbe est symétrique autour de $\mu$, et l'aire sous la courbe vaut 1.`,
      R`Environ $68{,}3\,\%$, $95{,}4\,\%$ et $99{,}7\,\%$ des valeurs sont à moins de 1, 2 ou 3 écarts-types de $\mu$.`,
    ],
    cartes: [
      { question: R`Que représentent $\mu$ et $\sigma$ dans $\mathcal{N}(\mu\,;\sigma)$ ?`, reponse: R`$\mu$ est l'espérance (le centre de la cloche) et $\sigma$ l'écart-type (sa largeur).` },
      { question: R`$X \sim \mathcal{N}(50\,;10)$ : quelle part des valeurs est hors de $[30\,;70]$ ?`, reponse: R`Environ $100 - 95{,}4 = 4{,}6\,\%$, dont $2{,}3\,\%$ au-dessus de 70.` },
      { question: R`$68{,}3\,\%$ des valeurs sont entre $4{,}3$ et $5{,}5$. Que valent $\mu$ et $\sigma$ ?`, reponse: R`$\mu = 4{,}9$ (le milieu) et $\sigma = 0{,}6$ (la demi-largeur).` },
    ],
    blocks: [
      {
        kind: 'intuition',
        label: 'Des sachets de sucre',
        text: R`Une machine remplit des sachets de sucre. Elle est réglée sur 5 g, soit 50 décigrammes (dg). On pèse 1 000 sachets. La plupart pèsent près de 50 dg ; peu pèsent beaucoup moins ou beaucoup plus. L'histogramme des masses forme une bosse, symétrique autour de 50 dg. Avec plus de sachets et des classes plus étroites, ses marches se rapprochent d'une courbe en cloche.`,
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'curvePlot',
          curves: [{ fn: (u: number) => densiteNormale(50.014, 3.238)(u + 37), tone: 'accent', xMin: 0, xMax: 25 }],
          shadedRegions: barres(EFFECTIFS_2DG, 2, 37),
          xMin: 0,
          xMax: 25,
          xTicks: [3, 7, 11, 15, 19, 23],
          xTickLabels: graduations(37),
          fixedYRange: { min: 0, max: 0.14 },
          xAxisLabel: 'dg',
          yAxisLabel: 'densité',
          caption: R`Les masses des 1 000 sachets, en classes de 2 dg (barres vertes). La hauteur d'une barre est sa fréquence divisée par 2 : l'aire totale des barres vaut 1. La courbe orange est la cloche de la loi normale de même moyenne ($\approx 50$ dg) et de même écart-type ($\approx 3{,}24$ dg).`,
        },
      },
      {
        kind: 'para',
        text: R`Ce genre de répartition « en cloche » est fréquent. Par exemple : les tailles des personnes d'une population, les dimensions des objets d'une machine, la durée de vie d'une ampoule…`,
      },
      {
        kind: 'definition',
        label: 'Loi normale (7.20)',
        items: [
          R`Une **loi normale** de paramètres $\mu$ et $\sigma$, aussi appelée loi de **Laplace-Gauss**, est la loi continue qui a pour densité de probabilité :`,
          R`$f(x) = \dfrac{1}{\sigma\sqrt{2\pi}}\,e^{-\frac{1}{2}\left(\frac{x-\mu}{\sigma}\right)^2}$`,
          R`On la note $\mathcal{N}(\mu\,;\sigma)$. Une variable aléatoire $X$ qui la suit a pour espérance $E(X) = \mu$ et pour écart-type $\sigma(X) = \sigma$. Le second paramètre est l'écart-type, pas la variance.`,
        ],
      },
      {
        kind: 'para',
        text: R`Pour l'écrire plus facilement, on note aussi $f(x)$ $= \dfrac{1}{\sigma\sqrt{2\pi}}\exp\!\left(-\dfrac{1}{2}\left(\dfrac{x-\mu}{\sigma}\right)^2\right)$. On ne calcule jamais à la main l'intégrale de cette fonction : on lit une table, ou on utilise une calculatrice (point [[#calculer-loi-normale]]).`,
      },
      {
        kind: 'list',
        items: [
          R`La courbe en cloche est **symétrique** par rapport à la droite $x = \mu$ ; son sommet est en $x = \mu$.`,
          R`Qu'elle soit plus ou moins aplatie, l'aire entre la courbe et l'axe $Ox$ vaut toujours 1.`,
          R`La probabilité qu'une valeur soit comprise entre $a$ et $b$ est l'aire sous la courbe entre les droites $x = a$ et $x = b$ : $P(a \leq X \leq b) = \displaystyle\int_a^b f(t)\,dt$.`,
        ],
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: densiteNormale(0, 1), tone: 'accent' },
            { fn: densiteNormale(0, 2), tone: 'good' },
          ],
          xMin: -6,
          xMax: 6,
          xTicks: [-4, -2, 0, 2, 4],
          textLabels: [
            { x: 0.9, y: 0.36, text: 'σ = 1', tone: 'accent' },
            { x: 2.6, y: 0.14, text: 'σ = 2', tone: 'good' },
          ],
          fixedYRange: { min: 0, max: 0.45 },
          xAxisLabel: 'x',
          yAxisLabel: 'densité',
          caption: R`Deux lois normales de même espérance $\mu = 0$ : $\mathcal{N}(0\,;1)$ en orange, $\mathcal{N}(0\,;2)$ en vert. Doubler $\sigma$ étale la cloche deux fois plus et divise sa hauteur par 2 : l'aire reste égale à 1.`,
        },
      },
      { kind: 'subheading', text: '68,3 %, 95,4 % et 99,7 %' },
      {
        kind: 'featureTable',
        headers: ['k', 'Intervalle', 'Dans l’intervalle', 'Hors (deux côtés)', 'Hors (un côté)'],
        rows: [
          ['1', '[μ − σ ; μ + σ]', '≈ 68,3 %', '≈ 31,7 %', '≈ 15,9 %'],
          ['2', '[μ − 2σ ; μ + 2σ]', '≈ 95,4 %', '≈ 4,6 %', '≈ 2,3 %'],
          ['3', '[μ − 3σ ; μ + 3σ]', '≈ 99,7 %', '≈ 0,3 %', '≈ 0,13 %'],
        ],
      },
      {
        kind: 'para',
        text: R`Ces pourcentages valent pour **toute** loi normale, quels que soient $\mu$ et $\sigma$. Ce sont des arrondis : les valeurs plus précises sont $68{,}27\,\%$, $95{,}45\,\%$ et $99{,}73\,\%$. Pour un seul côté, on divise par 2 la part qui est hors de l'intervalle.`,
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'curvePlot',
          // Abscisse décalée (u = x − 15) : l'axe vertical et son nom restent dans le cadre.
          curves: [{ fn: (u: number) => densiteNormale(50, 10)(u + 15), tone: 'accent' }],
          shadedRegions: [{ from: 15, to: 55, upper: (u: number) => densiteNormale(50, 10)(u + 15), tone: 'good' }],
          xMin: 0,
          xMax: 70,
          xTicks: [15, 35, 55],
          xTickLabels: { 15: 'μ − 2σ = 30', 35: 'μ = 50', 55: 'μ + 2σ = 70' },
          textLabels: [{ x: 35, y: 0.014, text: '95,4 %', tone: 'good', anchor: 'middle' }],
          fixedYRange: { min: 0, max: 0.046 },
          xAxisLabel: 'x',
          yAxisLabel: 'densité',
          caption: R`$X \sim \mathcal{N}(50\,;10)$ : environ $95{,}4\,\%$ des valeurs sont dans $[30\,;70]$ (zone teintée). Le reste, environ $4{,}6\,\%$, se partage à égalité entre les deux bouts de la cloche.`,
        },
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — X ∼ 𝒩(50 ; 10), hors de [30 ; 70]',
        blocks: [
          { kind: 'para', text: R`**Énoncé.** Les scores à un test suivent la loi $\mathcal{N}(50\,;10)$. Estime la part des candidats qui ont un score hors de $[30\,;70]$, puis la part de ceux qui dépassent 70.` },
          { kind: 'para', text: R`$50 - 2 \cdot 10 = 30$ et $50 + 2 \cdot 10 = 70$ : environ $95{,}4\,\%$ des scores sont dans $[30\,;70]$. Donc environ $100 - 95{,}4 = 4{,}6\,\%$ sont en dehors.` },
          { kind: 'para', text: R`La cloche est symétrique : la moitié de ces $4{,}6\,\%$ est au-dessus de 70, soit environ $2{,}3\,\%$ des candidats.` },
        ],
      },
      {
        kind: 'attention',
        label: 'Diviser par 2 pour un seul côté',
        text: R`La part au-dessus de 70 n'est pas $4{,}6\,\%$ : ce pourcentage compte les deux bouts de la cloche. Pour un seul côté, on divise par 2. C'est l'erreur la plus fréquente avec ces pourcentages.`,
      },
      {
        kind: 'atelier',
        tag: 'regle-empirique-widget',
        label: 'Manipule toi-même : 68,3 %, 95,4 % et 99,7 %',
        caption:
          'Règle μ, σ et k : la bande va de μ − kσ à μ + kσ. Teinte la bande, ce qui est hors de la bande, ou un seul ' +
          'côté. Les pourcentages ne dépendent que de k : environ 68,27 %, 95,45 % et 99,73 % pour k = 1, 2 et 3.',
        attributs: { 'sans-tchebychev': true },
      },
      {
        kind: 'exemple',
        badge: 'lire μ et σ sur une figure',
        formula: R`Dans une population, le nombre de globules rouges (en millions par mm³) suit une loi normale. $68{,}3\,\%$ des personnes ont entre $4{,}3$ et $5{,}5$ millions de globules rouges par mm³. Les normes médicales demandent entre $3{,}7$ et $6{,}1$. Combien de personnes sur $100\,000$ sont hors normes ?`,
        steps: [
          { tag: 'μ et σ', text: R`$[4{,}3\,;5{,}5] = [\mu - \sigma\,;\mu + \sigma]$, donc $\mu = 4{,}9$ et $\sigma = 0{,}6$.` },
          { tag: 'les normes', text: R`$4{,}9 - 2 \cdot 0{,}6 = 3{,}7$ et $4{,}9 + 2 \cdot 0{,}6 = 6{,}1$ : c'est $[\mu - 2\sigma\,;\mu + 2\sigma]$.` },
          { tag: 'hors normes', text: R`environ $100 - 95{,}4 = 4{,}6\,\%$, soit $0{,}046 \cdot 100\,000 = 4\,600$ personnes.` },
        ],
        result: { tag: 'résultat', text: R`environ $4\,600$ personnes hors normes` },
      },
      {
        kind: 'exemple',
        badge: 'des pièces de 20 mm',
        formula: R`La longueur des pièces fabriquées par une machine suit une loi normale. $95{,}4\,\%$ des pièces mesurent entre $19{,}6$ et $20{,}4$ mm. Une pièce est refusée si sa longueur sort de $[19{,}4\,;20{,}6]$. Quelle part des pièces est refusée ?`,
        steps: [
          { tag: 'μ et σ', text: R`$[19{,}6\,;20{,}4]$ $= [\mu - 2\sigma\,;\mu + 2\sigma]$, donc $\mu = 20$ et $2\sigma = 0{,}4$, soit $\sigma = 0{,}2$.` },
          { tag: 'intervalle accepté', text: R`$20 - 3 \cdot 0{,}2 = 19{,}4$ et $20 + 3 \cdot 0{,}2 = 20{,}6$ : c'est $[\mu - 3\sigma\,;\mu + 3\sigma]$.` },
        ],
        result: { tag: 'résultat', text: R`environ $100 - 99{,}7 = 0{,}3\,\%$ des pièces sont refusées` },
      },
      {
        kind: 'historique',
        titre: 'La courbe de Gauss, de Laplace à Gauss',
        text: R`En 1809, l'Allemand **Carl Friedrich Gauss** étudie les erreurs de mesure des astronomes. Il remarque que les erreurs se répartissent en cloche autour de la vraie valeur : les petites erreurs sont bien plus fréquentes que les grandes. D'où le nom de « courbe de Gauss ». En 1812, le Français **Pierre-Simon de Laplace** publie sa « Théorie analytique des probabilités ». Il y explique pourquoi on retrouve cette loi dès qu'une mesure dépend de très nombreux petits effets. C'est pour cela qu'on l'appelle aussi loi de Laplace-Gauss.`,
        image: {
          src: '/images/historique/gauss.jpg',
          alt: 'Portrait de Carl Friedrich Gauss',
          caption: 'Carl Friedrich Gauss (1777–1855), portrait d’après Christian Albrecht Jensen (1840), copie de Gottlieb Biermann (1887).',
        },
      },
      {
        kind: 'application',
        titre: 'Régler une machine-outil',
        illustrations: [
          {
            kind: 'curvePlot',
            curves: [{ fn: (u: number) => densiteNormale(0, 1)(u - 3.5), tone: 'accent' }],
            shadedRegions: [{ from: 1.5, to: 5.5, upper: (u: number) => densiteNormale(0, 1)(u - 3.5), tone: 'good' }],
            xMin: 0,
            xMax: 7,
            xTicks: [1.5, 3.5, 5.5],
            xTickLabels: { 1.5: '19,9', 3.5: '20', 5.5: '20,1' },
            textLabels: [{ x: 3.5, y: 0.13, text: '95,4 %', tone: 'good', anchor: 'middle' }],
            fixedYRange: { min: 0, max: 0.46 },
            xAxisLabel: 'mm',
            yAxisLabel: 'densité',
            caption: R`Diamètre $X \sim \mathcal{N}(20\,;0{,}05)$ en mm : la tolérance $[19{,}9\,;20{,}1]$ vaut $[\mu - 2\sigma\,;\mu + 2\sigma]$ et garde environ $95{,}4\,\%$ des pièces.`,
          },
        ],
        text: R`Une machine fabrique des axes de diamètre 20 mm. Le diamètre réel $X$ varie un peu d'une pièce à l'autre, selon une loi normale de moyenne $\mu = 20$ mm et d'écart-type $\sigma = 0{,}05$ mm. Le client accepte les pièces dont le diamètre est dans $[19{,}9\,;20{,}1]$, soit $\mu \pm 2\sigma$. On prévoit environ $95{,}4\,\%$ de pièces conformes, donc environ $4{,}6\,\%$ de pièces jetées. Pour en jeter moins de $0{,}3\,\%$, il faudrait que $[19{,}9\,;20{,}1]$ soit $\mu \pm 3\sigma$ : une machine plus précise, avec $\sigma \approx 0{,}033$ mm. On surveille ainsi $\mu$ et $\sigma$, et pas chaque pièce.`,
        domaines: ['Industrie', 'Contrôle qualité'],
      },
      {
        kind: 'entrainement',
        title: 'Courbe de Gauss : aires et 68 ⁄ 95 ⁄ 99,7 %',
        generatorId: '64gen92',
        description: ['Associe une aire sous la cloche à sa probabilité et utilise les pourcentages 68,3 %, 95,4 % et 99,7 %, même d’un seul côté.'],
        chantier: '6e-4h',
        whereLabel: OU,
      },
    ],
  },

  {
    id: 'calculer-loi-normale',
    number: 9,
    title: 'Comment calculer P(X ≤ a) pour une loi normale ?',
    kicker: 'P(X > a) = 1 − P(X ≤ a) ; T = (X − μ)/σ suit N(0 ; 1) ; table de Φ',
    titreCourt: 'Calculer avec la table',
    partie: 'La loi normale',
    essentiel: [
      R`Si $X \sim \mathcal{N}(\mu\,;\sigma)$, alors $T = \dfrac{X - \mu}{\sigma}$ suit la **loi normale centrée réduite** $\mathcal{N}(0\,;1)$, d'espérance 0 et d'écart-type 1.`,
      R`La table donne $\Phi(t) = P(T \leq t)$ pour $t \geq 0$. Donc $P(X \leq a) = \Phi\!\left(\dfrac{a - \mu}{\sigma}\right)$ et $P(X > a) = 1 - P(X \leq a)$.`,
      R`$\Phi(-t) = 1 - \Phi(t)$ et $P(a \leq T \leq b) = \Phi(b) - \Phi(a)$ ; dans l'autre sens, $a = \mu + t\,\sigma$.`,
    ],
    enTroisPhrases: [
      R`On ramène toute loi normale à la loi $\mathcal{N}(0\,;1)$ grâce à $T = \dfrac{X - \mu}{\sigma}$.`,
      R`La table donne $\Phi(t) = P(T \leq t)$ : l'aire sous la cloche à gauche de $t$.`,
      R`Pour un $t$ négatif, on utilise $\Phi(-t) = 1 - \Phi(t)$.`,
    ],
    cartes: [
      { question: R`$X \sim \mathcal{N}(50\,;10)$ : que vaut $P(X \leq 65)$ ?`, reponse: R`$t = \dfrac{65 - 50}{10} = 1{,}5$, donc $\Phi(1{,}5) \approx 0{,}9332$.` },
      { question: R`Que vaut $\Phi(-1{,}23)$ ?`, reponse: R`$1 - \Phi(1{,}23) = 1 - 0{,}8907$ $= 0{,}1093$.` },
      { question: R`Quel $t$ vérifie $\Phi(t) = 0{,}95$ ?`, reponse: R`Entre $1{,}64$ et $1{,}65$, à égale distance : $t \approx 1{,}645$.` },
      { question: R`Pourquoi $E(T) = 0$ quand $T = \dfrac{X - \mu}{\sigma}$ ?`, reponse: R`$E(T) = \dfrac{1}{\sigma}\big(E(X) - \mu\big)$ $= \dfrac{1}{\sigma}(\mu - \mu) = 0$.` },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`Quand on connaît $\mu$ et $\sigma$, on calcule $P(X \leq a)$ avec une table de valeurs, une calculatrice ou un logiciel. Pour $P(X > a)$, on passe par le contraire : $P(X > a) = 1 - P(X \leq a)$.`,
      },
      {
        kind: 'definition',
        label: 'Loi normale centrée réduite',
        items: [
          R`La **loi normale centrée réduite** est la loi $\mathcal{N}(0\,;1)$ : son espérance vaut 0 (elle est « centrée ») et son écart-type vaut 1 (elle est « réduite »). Sa densité est $f(x) = \dfrac{1}{\sqrt{2\pi}}\,e^{-\frac{x^2}{2}}$.`,
          R`La table donne $\Phi(t) = P(T \leq t)$ pour une variable $T$ qui suit $\mathcal{N}(0\,;1)$ : l'aire sous la cloche à **gauche** de $t$.`,
          R`Dans la table et dans les ateliers, cette variable s'appelle $Z$ et ses valeurs $z$. C'est la même chose que $T$ et $t$.`,
        ],
      },
      {
        kind: 'definition',
        label: 'Se ramener à la loi centrée réduite',
        items: [
          R`Si $X$ suit la loi normale $\mathcal{N}(\mu\,;\sigma)$, alors la variable $T = \dfrac{X - \mu}{\sigma}$ suit la loi $\mathcal{N}(0\,;1)$.`,
          R`Donc $P(X \leq a) = P\!\left(T \leq \dfrac{a - \mu}{\sigma}\right)$ $= \Phi\!\left(\dfrac{a - \mu}{\sigma}\right)$ : une seule table suffit pour toutes les lois normales.`,
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — E(T) = 0 et V(T) = 1',
        blocks: [
          { kind: 'para', text: R`On utilise trois propriétés de l'espérance et de la variance, valables pour toute variable aléatoire $X$ et tout réel $k$ : $E(X + k) = E(X) + k$, $V(kX) = k^2\,V(X)$ et $V(X + k) = V(X)$. Pour l'espérance, on utilise aussi $E(kX) = k\,E(X)$.` },
          { kind: 'para', text: R`$E(T) = E\!\left(\dfrac{X - \mu}{\sigma}\right)$ $= \dfrac{1}{\sigma}E(X - \mu)$ $= \dfrac{1}{\sigma}\big(E(X) - \mu\big) = \dfrac{1}{\sigma}(\mu - \mu) = 0$.` },
          { kind: 'para', text: R`$V(T) = V\!\left(\dfrac{X - \mu}{\sigma}\right)$ $= \dfrac{1}{\sigma^2}V(X - \mu)$ $= \dfrac{1}{\sigma^2}V(X) = \dfrac{\sigma^2}{\sigma^2} = 1$.` },
          { kind: 'para', text: R`Donc $T$ est centrée ($E(T) = 0$) et réduite ($\sigma(T) = 1$). On admet que $T$ suit encore une loi normale.` },
        ],
      },
      {
        kind: 'atelier',
        tag: 'deux-echelles-standardisation-widget',
        label: 'Manipule toi-même : deux échelles, x et t',
        caption:
          'Sous l’axe des x, une seconde graduation donne la valeur centrée réduite, notée z (notre t). Règle μ et σ : la ' +
          'cloche se déplace, s’élargit ou s’affine. La même aire est teintée sous la cloche de X et sous celle de la loi ' +
          'centrée réduite. L’exemple du cours donne 1,5 et Φ(1,5) ≈ 0,9332.',
      },
      { kind: 'subheading', text: 'Lire la table' },
      {
        kind: 'methode',
        label: 'Lire la table de Φ',
        items: [
          R`La table donne $\Phi(t) = P(T \leq t)$ pour $t$ **positif**, de $0{,}00$ à $3{,}49$. La **ligne** donne l'unité et le dixième de $t$ ; la **colonne** donne le centième. Pour $\Phi(1{,}23)$ : ligne $1{,}2$, colonne $0{,}03$, on lit $0{,}8907$.`,
          R`On arrondit d'abord $t$ au centième ($t = 1{,}234 \to 1{,}23$). Au-delà de $3{,}49$, $\Phi(t) \approx 1$.`,
          R`Pour $t$ **négatif**, on utilise $\Phi(-t) = 1 - \Phi(t)$ : $\Phi(-1{,}23) = 1 - 0{,}8907$ $= 0{,}1093$.`,
          R`**À droite** : $P(T \geq t) = 1 - \Phi(t)$. **Entre deux bornes** : $P(a \leq T \leq b) = \Phi(b) - \Phi(a)$.`,
        ],
      },
      {
        kind: 'tablePhi',
        caption: R`La table de la loi normale centrée réduite : $\Phi(z) = P(Z \leq z)$, pour $z$ de $0{,}00$ à $3{,}49$ (ici $Z$ est la variable $T$ du cours). Sur téléphone, elle défile de côté ; la colonne des $z$ reste visible.`,
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — X ∼ 𝒩(50 ; 10) : P(X ≤ 65), P(X ≥ 65), P(X ≤ 35)',
        blocks: [
          { kind: 'para', text: R`**Énoncé.** Les scores à un test suivent la loi $\mathcal{N}(50\,;10)$. Calcule la probabilité qu'un candidat obtienne au plus 65 points, au moins 65 points, puis au plus 35 points.` },
          { kind: 'para', text: R`On se ramène à $T$ : $t = \dfrac{65 - 50}{10} = 1{,}5$. La table (ligne $1{,}5$, colonne $0{,}00$) donne $\Phi(1{,}5) = 0{,}9332$. Donc $P(X \leq 65) \approx 0{,}9332$.` },
          { kind: 'para', text: R`Au moins 65, c'est le contraire de « moins de 65 » : $P(X \geq 65) = 1 - 0{,}9332$ $= 0{,}0668$.` },
          { kind: 'para', text: R`$t = \dfrac{35 - 50}{10} = -1{,}5$. Par symétrie : $P(X \leq 35) = \Phi(-1{,}5)$ $= 1 - \Phi(1{,}5) = 0{,}0668$. C'est la même valeur que $P(X \geq 65)$ : 35 et 65 sont symétriques autour de 50.` },
          {
            kind: 'illustration',
            illustration: {
              kind: 'curvePlot',
              curves: [{ fn: densiteNormale(0, 1), tone: 'accent' }],
              shadedRegions: [{ from: -3.5, to: 1.5, upper: densiteNormale(0, 1), tone: 'accent' }],
              verticalAsymptotes: [{ x: 1.5, label: 't = 1,5' }],
              xMin: -3.5,
              xMax: 3.5,
              xTicks: [-3, -2, -1, 0, 1, 2, 3],
              textLabels: [{ x: -3.4, y: 0.33, text: 'Φ(1,5) ≈ 0,9332', tone: 'accent', anchor: 'start' }],
              xAxisLabel: 't',
              yAxisLabel: 'densité',
              caption: R`La cloche de $\mathcal{N}(0\,;1)$ : l'aire teintée, à gauche de $t = 1{,}5$, vaut $\Phi(1{,}5) \approx 0{,}9332$. $\Phi(t)$ donne toujours l'aire à **gauche** de $t$.`,
            },
          },
        ],
      },
      {
        kind: 'attention',
        label: 'Φ(−t) n’est pas égal à Φ(t)',
        text: R`$\Phi(-1{,}5) \approx 0{,}0668$ est très différent de $\Phi(1{,}5) \approx 0{,}9332$. La cloche est symétrique : l'aire à gauche de $-t$ est égale à l'aire à droite de $t$. D'où $\Phi(-t) = 1 - \Phi(t)$.`,
      },
      {
        kind: 'para',
        text: R`Pour un intervalle, on soustrait deux valeurs de $\Phi$ : $P(1 \leq T \leq 2) = \Phi(2) - \Phi(1)$ $= 0{,}9772 - 0{,}8413 = 0{,}1359$. À partir de 0, la moitié de l'aire est à gauche : $P(0 \leq T \leq t) = \Phi(t) - 0{,}5$.`,
      },
      {
        kind: 'exemple',
        badge: 'une loi normale de paramètres 12 et 4',
        formula: R`$X$ suit la loi $\mathcal{N}(12\,;4)$. Calcule $P(X \leq 9)$, $P(X \geq 17)$ et $P(9 \leq X \leq 14)$.`,
        steps: [
          { tag: 'P(X ≤ 9)', text: R`$t = \dfrac{9 - 12}{4} = -0{,}75$ : $\Phi(-0{,}75) = 1 - 0{,}7734$ $= 0{,}2266$` },
          { tag: 'P(X ≥ 17)', text: R`$t = \dfrac{17 - 12}{4} = 1{,}25$ : $1 - \Phi(1{,}25) = 1 - 0{,}8944$ $= 0{,}1056$` },
          { tag: 'P(9 ≤ X ≤ 14)', text: R`$t$ va de $-0{,}75$ à $\dfrac{14 - 12}{4} = 0{,}5$ : $\Phi(0{,}5) - \Phi(-0{,}75)$ $= 0{,}6915 - 0{,}2266 = 0{,}4649$` },
        ],
        result: { tag: 'résultat', text: R`$0{,}2266$ ; $0{,}1056$ ; $0{,}4649$` },
      },
      {
        kind: 'exemple',
        badge: 'les températures d’un mois d’été',
        formula: R`En juillet, la température maximale du jour suit une loi normale de moyenne 22 °C et d'écart-type 3 °C. Quelle est la probabilité qu'elle soit comprise entre 22 °C et 27 °C ? Qu'elle dépasse 28 °C ?`,
        steps: [
          { tag: 'entre 22 et 27', text: R`$t$ va de 0 à $\dfrac{27 - 22}{3} \approx 1{,}67$ : $\Phi(1{,}67) - 0{,}5 = 0{,}9525 - 0{,}5$ $= 0{,}4525$` },
          { tag: 'plus de 28', text: R`$t = \dfrac{28 - 22}{3} = 2$ : $1 - \Phi(2) = 1 - 0{,}9772 = 0{,}0228$` },
        ],
        result: { tag: 'résultat', text: R`$0{,}4525$ et $0{,}0228$` },
      },
      {
        kind: 'exemple',
        badge: 'l’effectif attendu dans une école',
        formula: R`La taille $X$ (en cm) des 1 200 élèves d'une école suit la loi $\mathcal{N}(170\,;8)$. Combien d'élèves mesurent plus de 180 cm, environ ?`,
        steps: [
          { tag: 'se ramener à T', text: R`$t = \dfrac{180 - 170}{8} = 1{,}25$` },
          { tag: 'lire la table', text: R`$P(X > 180) = 1 - \Phi(1{,}25)$ $= 1 - 0{,}8944 = 0{,}1056$` },
          { tag: 'effectif', text: R`$1\,200 \cdot 0{,}1056 = 126{,}72$, soit environ 127 élèves` },
        ],
        result: { tag: 'résultat', text: R`environ 127 élèves (effectif total × probabilité)` },
      },
      {
        kind: 'exemple',
        badge: 'la taille de jeunes de 18 ans',
        formula: R`Dans un groupe de jeunes de 18 ans, la taille suit une loi normale de moyenne $1{,}72$ m et d'écart-type $0{,}12$ m. Quelle est la probabilité qu'un jeune pris au hasard mesure moins de $1{,}55$ m ? Entre $1{,}65$ et $1{,}80$ m ? Plus de 2 m ?`,
        steps: [
          { tag: 'moins de 1,55 m', text: R`$t = \dfrac{1{,}55 - 1{,}72}{0{,}12} \approx -1{,}42$ : $1 - \Phi(1{,}42) = 1 - 0{,}9222$ $= 0{,}0778$` },
          { tag: 'de 1,65 à 1,80 m', text: R`$t$ va de $-0{,}58$ à $0{,}67$ : $\Phi(0{,}67) - \big(1 - \Phi(0{,}58)\big)$ $= 0{,}7486 - 0{,}2810 = 0{,}4676$` },
          { tag: 'plus de 2 m', text: R`$t = \dfrac{2 - 1{,}72}{0{,}12} \approx 2{,}33$ : $1 - \Phi(2{,}33) = 1 - 0{,}9901$ $= 0{,}0099$` },
        ],
        result: { tag: 'résultat', text: R`$0{,}0778$ ; $0{,}4676$ ; $0{,}0099$` },
      },
      {
        kind: 'atelier',
        tag: 'table-phi-widget',
        label: 'Manipule toi-même : la table de Φ',
        caption:
          'Déplace z (notre t) au centième : l’aire à gauche se teinte et sa case s’allume dans la table. Essaie aussi ' +
          'l’aire à droite, puis un intervalle avec des bornes négatives. Essaie enfin le sens inverse : on donne une ' +
          'probabilité, tu cherches la case la plus proche.',
      },
      { kind: 'subheading', text: 'Dans l’autre sens : retrouver t, puis a' },
      {
        kind: 'methode',
        label: 'Retrouver t, puis a',
        items: [
          R`On connaît $p = \Phi(t)$ et on cherche $t$. On cherche dans le corps de la table la valeur la plus proche de $p$, puis on lit $t$ dans la marge.`,
          R`Si $p < 0{,}5$, $t$ est négatif : on cherche $1 - p$ dans la table, puis on change le signe de $t$.`,
          R`On revient ensuite à $X \sim \mathcal{N}(\mu\,;\sigma)$ par $a = \mu + t\,\sigma$.`,
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — t tel que Φ(t) = 0,95, puis le seuil des 5 % meilleurs',
        blocks: [
          { kind: 'para', text: R`**Énoncé.** Détermine $t$ tel que $\Phi(t) = 0{,}95$. Les scores à un test suivent la loi $\mathcal{N}(50\,;10)$ : à partir de quel score un candidat fait-il partie des 5 % meilleurs ?` },
          { kind: 'para', text: R`Dans le corps de la table, $0{,}95$ est entre $0{,}9495$ ($t = 1{,}64$) et $0{,}9505$ ($t = 1{,}65$), à égale distance. On prend $t \approx 1{,}645$.` },
          { kind: 'para', text: R`Les 5 % meilleurs ont un score $a$ tel que $P(X \leq a) = 0{,}95$ : $a = 50 + 1{,}645 \cdot 10 \approx 66{,}5$ points.` },
        ],
      },
      {
        kind: 'exemple',
        badge: 'les notes d’un concours',
        formula: R`Les notes d'un concours suivent la loi $\mathcal{N}(72\,;15)$. Les 20 % de candidats les mieux classés sont admis d'office : quelle note faut-il, au minimum ? Les 15 % les moins bien classés sont exclus : en dessous de quelle note ?`,
        steps: [
          { tag: 'les 20 % du haut', text: R`$\Phi(t) = 0{,}8$ : la case la plus proche est $0{,}7995$, donc $t \approx 0{,}84$ et $a = 72 + 0{,}84 \cdot 15 = 84{,}6$` },
          { tag: 'les 15 % du bas', text: R`$\Phi(t) = 0{,}15 < 0{,}5$ : on cherche $0{,}85$, la case la plus proche est $0{,}8508$ ($1{,}04$), donc $t \approx -1{,}04$` },
          { tag: 'la note', text: R`$a = 72 - 1{,}04 \cdot 15 = 56{,}4$` },
        ],
        result: { tag: 'résultat', text: R`admis d'office à partir de $84{,}6$ ; exclus sous $56{,}4$` },
      },
      {
        kind: 'piege',
        text: R`Une valeur **sous** la moyenne correspond à un $t$ **négatif** : $a = \mu + t\,\sigma$ avec $t < 0$. Avec $t = +1{,}04$, on trouverait $87{,}6$ pour les 15 % du bas : une note au-dessus de la moyenne, ce qui est absurde.`,
      },
      {
        kind: 'exemple',
        badge: 'une pièce est-elle conforme ?',
        formula: R`La longueur des pièces d'une machine suit la loi $\mathcal{N}(20\,;0{,}2)$, en mm. Une pièce est correcte si sa longueur est comprise entre $19{,}5$ et $20{,}5$ mm. Quelle est la probabilité qu'une pièce soit refusée ?`,
        steps: [
          { tag: 'se ramener à T', text: R`$\dfrac{20{,}5 - 20}{0{,}2} = 2{,}5$ et $\dfrac{19{,}5 - 20}{0{,}2} = -2{,}5$` },
          { tag: 'acceptée', text: R`$\Phi(2{,}5) - \Phi(-2{,}5)$ $= 2\Phi(2{,}5) - 1 = 2 \cdot 0{,}9938 - 1$ $= 0{,}9876$` },
          { tag: 'refusée', text: R`$1 - 0{,}9876 = 0{,}0124$` },
        ],
        result: { tag: 'résultat', text: R`environ $1{,}24\,\%$ des pièces sont refusées` },
      },
      {
        kind: 'entrainement',
        title: 'Loi normale en situation',
        generatorId: '64gen90',
        description: ['Dans une situation concrète, calcule une probabilité avec la loi normale, ou retrouve la valeur qui laisse un pourcentage donné.'],
        chantier: '6e-4h',
        whereLabel: OU,
      },
      {
        kind: 'entrainement',
        title: 'Lire la table de la loi normale',
        generatorId: '64gen91',
        description: ['Lis la table : lecture directe, contraire, symétrie pour une valeur négative, aire entre deux bornes.'],
        chantier: '6e-4h',
        whereLabel: OU,
      },
      {
        kind: 'entrainement',
        title: 'Loi normale : retrouver μ ou σ',
        generatorId: '64gen93',
        description: ['Une probabilité est connue : lis la table dans l’autre sens, puis retrouve la moyenne μ ou l’écart-type σ.'],
        chantier: '6e-4h',
        whereLabel: OU,
      },
      {
        kind: 'entrainement',
        title: 'Détective d’erreurs : variables aléatoires',
        generatorId: '64gen96',
        description: ['Trouve la ligne fausse dans la copie d’un élève, explique l’erreur et corrige-la.'],
        chantier: '6e-4h',
        whereLabel: OU,
      },
    ],
  },

  {
    id: 'suit-loi-normale',
    number: 10,
    title: 'Comment s’assurer qu’une distribution statistique suit une loi normale ?',
    kicker: 'moyenne ≈ mode ≈ médiane ; environ 68,3 % ⁄ 95,4 % ⁄ 99,7 % dans μ ± σ, μ ± 2σ, μ ± 3σ',
    titreCourt: 'Suit-elle une loi normale ?',
    partie: 'La loi normale',
    essentiel: [
      R`Pour accepter qu'une série statistique suit une loi normale, on vérifie deux choses. Sa moyenne, son mode et sa médiane sont à peu près égaux.`,
      R`Environ $68{,}3\,\%$, $95{,}4\,\%$ et $99{,}7\,\%$ des données sont dans $[\mu - \sigma\,;\mu + \sigma]$, $[\mu - 2\sigma\,;\mu + 2\sigma]$ et $[\mu - 3\sigma\,;\mu + 3\sigma]$.`,
      R`En pratique, ces vérifications suffisent pour accepter le modèle normal. Mais ce n'est pas une preuve.`,
    ],
    enTroisPhrases: [
      R`On se demande si une série de données a la forme d'une loi normale.`,
      R`On compare la moyenne, le mode et la médiane, puis les pourcentages $68{,}3$, $95{,}4$ et $99{,}7$.`,
      R`Si tout colle, on accepte le modèle, sans l'avoir démontré.`,
    ],
    cartes: [
      { question: R`Quelles sont les deux vérifications pour accepter une loi normale ?`, reponse: R`Moyenne ≈ mode ≈ médiane ; environ $68{,}3\,\%$, $95{,}4\,\%$, $99{,}7\,\%$ des données à moins de 1, 2, 3 écarts-types de la moyenne.` },
      { question: R`Une série a pour moyenne 11, médiane 13 et mode 15. Suit-elle une loi normale ?`, reponse: R`Non : ces trois valeurs sont trop éloignées, la série n'est pas symétrique.` },
      { question: R`Ces vérifications prouvent-elles que la loi est normale ?`, reponse: R`Non : d'autres lois peuvent les réussir. On accepte le modèle en pratique.` },
    ],
    blocks: [
      {
        kind: 'methode',
        label: 'Les deux vérifications',
        items: [
          R`La moyenne, le mode et la médiane de la série sont à peu près égaux ([[4e/statistique-descriptive#valeur-centrale]]). Le mode est la valeur (ou la classe) la plus fréquente ; la médiane coupe la série rangée en deux moitiés.`,
          R`Environ $68{,}3\,\%$ des données sont dans $[\mu - \sigma\,;\mu + \sigma]$, environ $95{,}4\,\%$ dans $[\mu - 2\sigma\,;\mu + 2\sigma]$ et environ $99{,}7\,\%$ dans $[\mu - 3\sigma\,;\mu + 3\sigma]$. Ici, $\mu$ est la moyenne de la série et $\sigma$ son écart-type.`,
        ],
      },
      {
        kind: 'attention',
        label: 'Un critère pratique, pas une démonstration',
        text: R`Quand les deux vérifications réussissent, on **accepte** en pratique le modèle normal. Ce n'est pas une preuve : d'autres lois peuvent aussi les réussir. Mais si l'une échoue nettement, on rejette le modèle normal.`,
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — les sachets de sucre suivent-ils une loi normale ?',
        blocks: [
          { kind: 'para', text: R`**Énoncé.** On a pesé 1 000 sachets de sucre, en classes de 1 dg, de $[40\,;41[$ à $[59\,;60[$. On trouve une moyenne $\bar{x} \approx 50{,}02$ dg et un écart-type $\sigma \approx 3{,}21$ dg. La classe la plus fréquente est $[49\,;50[$ (129 sachets), et 500 sachets pèsent moins de 50 dg. En prenant le centre de chaque classe, 657 sachets sont dans $[\bar{x} - \sigma\,;\bar{x} + \sigma]$, 936 dans $[\bar{x} - 2\sigma\,;\bar{x} + 2\sigma]$ et tous dans $[\bar{x} - 3\sigma\,;\bar{x} + 3\sigma]$. Peut-on accepter une loi normale ?` },
          {
            kind: 'illustration',
            illustration: {
              kind: 'curvePlot',
              curves: [{ fn: (u: number) => densiteNormale(50.018, 3.214)(u + 37), tone: 'accent', xMin: 0, xMax: 25 }],
              shadedRegions: barres(EFFECTIFS_1DG, 1, 37),
              xMin: 0,
              xMax: 25,
              xTicks: [3, 7, 11, 15, 19, 23],
              xTickLabels: graduations(37),
              fixedYRange: { min: 0, max: 0.15 },
              xAxisLabel: 'dg',
              yAxisLabel: 'densité',
              caption: R`L'histogramme des 1 000 sachets, en classes de 1 dg (barres vertes), et la cloche de la loi normale de moyenne $50{,}02$ et d'écart-type $3{,}21$ (orange). Les barres suivent la cloche de près.`,
            },
          },
          { kind: 'para', text: R`**Première vérification.** La moyenne vaut environ 50 dg. Le mode est la classe $[49\,;50[$. La médiane est vers 50 dg, puisque 500 sachets pèsent moins de 50 dg. Les trois sont à peu près égaux.` },
          { kind: 'para', text: R`**Seconde vérification.** On trouve $65{,}7\,\%$ (pour $68{,}3\,\%$), $93{,}6\,\%$ (pour $95{,}4\,\%$) et $100\,\%$ (pour $99{,}7\,\%$). Les écarts sont petits : ils viennent surtout des classes, qu'on remplace par leur centre.` },
          { kind: 'para', text: R`On accepte donc que la masse d'un sachet suit la loi normale $\mathcal{N}(50\,;3{,}21)$.` },
          { kind: 'para', text: R`**Utilisation.** Probabilité qu'un sachet pèse moins de 47 dg : $t = \dfrac{47 - 50}{3{,}21} \approx -0{,}93$, donc $1 - \Phi(0{,}93) = 1 - 0{,}8238$ $= 0{,}1762$. Dans les données, 169 sachets sur 1 000 pèsent moins de 47 dg : $0{,}169$, une valeur proche.` },
        ],
      },
      {
        kind: 'exemple',
        badge: 'une série qui n’est pas en cloche',
        formula: R`Les notes d'un examen ont pour moyenne 11, pour médiane 13 et pour mode 15. Peut-on accepter qu'elles suivent une loi normale ?`,
        steps: [
          { tag: 'comparer', text: R`Moyenne 11, médiane 13, mode 15 : les trois valeurs sont loin l'une de l'autre.` },
          { tag: 'forme', text: R`La série n'est pas symétrique : quelques notes très basses tirent la moyenne vers le bas.` },
        ],
        result: { tag: 'conclusion', text: R`La première vérification échoue : on rejette le modèle normal.` },
      },
      {
        kind: 'historique',
        titre: 'Quetelet et l’homme moyen',
        text: R`Le Belge **Adolphe Quetelet** (1796–1874), astronome à Bruxelles, applique la courbe en cloche aux mesures du corps humain. En 1846, il montre que les tours de poitrine de 5 738 soldats écossais se répartissent presque exactement en cloche. Pour lui, la moyenne décrit un « homme moyen », et les écarts se répartissent selon la loi normale. Il invente aussi l'indice de masse corporelle, encore utilisé aujourd'hui.`,
        image: {
          src: '/images/historique/quetelet.jpg',
          alt: 'Portrait d’Adolphe Quetelet',
          caption: 'Lambert Adolphe Jacques Quetelet (1796–1874), photographie d’époque.',
        },
      },
    ],
  },

  {
    id: 'approximation-normale',
    number: 11,
    title: 'Quand approcher une loi binomiale par une loi normale ?',
    kicker: 'n > 30 et 0,3 < p < 0,7 : B(n ; p) ≈ N(np ; √(np(1 − p)))',
    titreCourt: 'Binomiale et normale',
    partie: 'La loi normale',
    essentiel: [
      R`Quand $n$ est grand, calculer les $C_n^k$ d'une loi binomiale devient long. Si $n > 30$ et $0{,}3 < p < 0{,}7$, on approche $\mathcal{B}(n\,;p)$ par une loi normale.`,
      R`Cette loi normale a les mêmes paramètres : $\mu = np$ et $\sigma = \sqrt{np(1-p)}$.`,
      R`Ces conditions sont des conventions : d'autres livres en choisissent d'autres. Le résultat est une valeur approchée.`,
    ],
    enTroisPhrases: [
      R`Pour un grand nombre d'épreuves, la loi binomiale ressemble à une cloche.`,
      R`Si $n > 30$ et $0{,}3 < p < 0{,}7$, on la remplace par la loi normale $\mathcal{N}(np\,;\sqrt{np(1-p)})$.`,
      R`On obtient une valeur approchée, d'autant meilleure que $n$ est grand.`,
    ],
    cartes: [
      { question: R`$X \sim \mathcal{B}(100\,;0{,}5)$ : par quelle loi normale l'approcher ?`, reponse: R`$\mu = 50$ et $\sigma = \sqrt{100 \cdot 0{,}5 \cdot 0{,}5} = 5$ : $\mathcal{N}(50\,;5)$.` },
      { question: R`Peut-on approcher $\mathcal{B}(20\,;0{,}5)$ par une loi normale, avec les conditions de ce cours ?`, reponse: R`Non : $n = 20$ n'est pas plus grand que 30.` },
      { question: R`Les conditions $n > 30$ et $0{,}3 < p < 0{,}7$ sont-elles obligatoires ?`, reponse: R`Ce sont des conventions de ce cours ; d'autres livres en utilisent d'autres.` },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`Une loi binomiale a deux paramètres : $n$, le nombre de répétitions d'une épreuve de Bernoulli, et $p$, la probabilité d'un succès. Quand $n$ est grand, calculer tous les $C_n^k$ devient long. Or, pour $n$ grand, le diagramme en bâtons de la loi binomiale ressemble à une courbe en cloche.`,
      },
      {
        kind: 'methode',
        label: 'Approcher une loi binomiale par une loi normale',
        items: [
          R`Le nombre d'épreuves est grand ($n > 30$) et $p$ est proche de $0{,}5$ ($0{,}3 < p < 0{,}7$). On approche alors $\mathcal{B}(n\,;p)$ par la loi normale de paramètres $\mu = np$ et $\sigma = \sqrt{np(1-p)}$.`,
          R`Les deux lois ont la même espérance et le même écart-type. La loi normale donne presque les mêmes probabilités, avec des calculs plus simples.`,
          R`Ces conditions sont des **conventions** de ce cours : d'autres livres utilisent par exemple $np \geq 5$ et $n(1-p) \geq 5$. Plus $n$ est grand, meilleure est l'approximation.`,
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — 100 lancers d’une pièce',
        blocks: [
          { kind: 'para', text: R`**Énoncé.** On lance 100 fois une pièce équilibrée ; $X$ compte les « pile ». Vérifie que l'on peut approcher la loi de $X$ par une loi normale. Estime ensuite $P(X \leq 55)$ et $P(X \leq 60)$.` },
          { kind: 'para', text: R`$X$ suit la loi $\mathcal{B}(100\,;0{,}5)$. On a $n = 100 > 30$ et $p = 0{,}5$, entre $0{,}3$ et $0{,}7$ : les conditions sont réunies.` },
          { kind: 'para', text: R`$\mu = 100 \cdot 0{,}5 = 50$ et $\sigma = \sqrt{100 \cdot 0{,}5 \cdot 0{,}5} = 5$. On approche $X$ par la loi $\mathcal{N}(50\,;5)$.` },
          { kind: 'para', text: R`$P(X \leq 55) \approx \Phi\!\left(\dfrac{55 - 50}{5}\right) = \Phi(1)$ $= 0{,}8413$ et $P(X \leq 60) \approx \Phi(2) = 0{,}9772$.` },
          { kind: 'para', text: R`Avec la loi binomiale (somme des termes, à la calculatrice), on trouve $0{,}8644$ et $0{,}9824$. L'approximation donne le bon ordre de grandeur : l'écart est de quelques centièmes.` },
        ],
      },
      {
        kind: 'exemple',
        badge: 'la germination de 1 000 graines',
        formula: R`Une graine germe avec la probabilité $0{,}6$, indépendamment des autres. On sème 1 000 graines. Estime la probabilité qu'au plus 620 graines germent.`,
        steps: [
          { tag: 'conditions', text: R`$X \sim \mathcal{B}(1\,000\,;0{,}6)$ ; $n = 1\,000 > 30$ et $0{,}3 < 0{,}6 < 0{,}7$` },
          { tag: 'paramètres', text: R`$\mu = 600$ et $\sigma = \sqrt{1\,000 \cdot 0{,}6 \cdot 0{,}4} = \sqrt{240}$ $\approx 15{,}49$` },
          { tag: 'calcul', text: R`$P(X \leq 620) \approx \Phi\!\left(\dfrac{620 - 600}{15{,}49}\right)$ $\approx \Phi(1{,}29) = 0{,}9015$` },
          { tag: 'contrôle', text: R`La loi binomiale donne $0{,}9074$ : avec $n$ grand, l'écart est petit.` },
        ],
        result: { tag: 'résultat', text: R`$P(X \leq 620) \approx 0{,}90$` },
      },
      {
        kind: 'atelier',
        tag: 'binomiale-vers-normale-widget',
        label: 'Manipule toi-même : de la loi binomiale à la loi normale',
        caption:
          'Règle n, p et k : le diagramme de la loi binomiale se superpose à la cloche de la loi normale de mêmes μ et σ. ' +
          'Compare la probabilité exacte à celle de la loi normale. L’exemple du cours est n = 100, p = 0,5 et k = 55. Fais ' +
          'grandir n : l’écart diminue. Les conditions du cours s’allument en vert ou en rouge.',
        attributs: { 'sans-correction': true },
      },
      {
        kind: 'attention',
        label: 'Une valeur approchée, pas une égalité',
        text: R`La loi normale remplace une loi binomiale seulement quand les conditions sont vérifiées. Elle donne une valeur approchée : écris « $\approx$ », jamais « $=$ ». Pour un petit $n$, ou un $p$ proche de 0 ou de 1, calcule avec la loi binomiale elle-même.`,
      },
      {
        kind: 'historique',
        titre: 'De Moivre et la première courbe en cloche',
        text: R`En 1733, **Abraham de Moivre**, un Français réfugié à Londres, cherche les probabilités du nombre de « pile » pour un très grand nombre de lancers. Calculer tous les coefficients est impossible à la main. Il découvre que le diagramme de ces probabilités suit de près une courbe en cloche. C'est la première approximation d'une loi binomiale par une loi normale, presque un siècle avant Gauss.`,
        image: {
          src: '/images/historique/demoivre.jpg',
          alt: 'Portrait d’Abraham de Moivre',
          caption: 'Abraham de Moivre (1667–1754), portrait d’époque.',
        },
      },
      {
        kind: 'application',
        titre: 'La marge d’erreur d’un sondage',
        text: R`Un institut interroge 400 personnes tirées au hasard. Imagine que, dans toute la population, la moitié des électeurs soutient un candidat ($p = 0{,}5$). Le nombre $X$ de soutiens dans l'échantillon suit la loi $\mathcal{B}(400\,;0{,}5)$. On l'approche par $\mathcal{N}(200\,;10)$, car $\mu = 200$ et $\sigma = \sqrt{400 \cdot 0{,}25} = 10$. Environ 95 fois sur 100, $X$ tombe dans $[\mu - 2\sigma\,;\mu + 2\sigma] = [180\,;220]$, soit entre 45 % et 55 %. C'est la « marge d'erreur de 5 points » d'un sondage de 400 personnes. Pour la diviser par 2, il faut interroger 4 fois plus de monde.`,
        domaines: ['Sondages', 'Sciences politiques'],
      },
      {
        kind: 'entrainement',
        title: 'Approcher une loi binomiale par une loi normale',
        generatorId: '64gen94',
        description: ['Vérifie les conditions du cours, calcule μ = np et σ = √(np(1 − p)), puis une probabilité avec la table.'],
        chantier: '6e-4h',
        whereLabel: OU,
      },
    ],
  },
]
