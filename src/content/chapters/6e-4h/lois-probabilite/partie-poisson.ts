import type { ChapterSection } from '../../../types'

/**
 * 6e (4h) — Variables aléatoires et lois de probabilités, partie « Pour aller plus loin » (point 12) : un COMPLÉMENT,
 * comme dans le manuel 4h (exercices 34 à 43). Loi de Poisson P(X = k) = λᵏ e^(−λ) ÷ k!, E(X) = V(X) = λ ; λ ajusté à
 * la durée (λ × durée) ; approximation de B(n ; p) si n ≥ 30, p ≤ 0,1 et np ≤ 15 (CONVENTIONS, dit au texte).
 * Imprécisions du manuel non recopiées : la loi date de 1837 (« Recherches sur la probabilité des jugements… »), pas de
 * 1838 ; dans l'exercice résolu 34, « k = 1 ; p(X = 0) » se lit P(X = 1), « plus d'un appel » est X ≥ 2 (et non
 * « k ≥ 1 »), et le facteur e^(−0,7) du dernier terme est écrit — ici avec d'autres nombres (λ = 0,8 par minute).
 * Retiré (le manuel 4h ne le fait pas) : table de Poisson, valeur la plus probable, seuil d'alerte, calcul de proche en
 * proche comme méthode, choix du modèle comme théorie, démonstrations.
 * Atelier `poisson-ou-binomiale-widget` (réglage « Exemple du cours » : 𝓑(50 ; 0,08) et λ = 4, repris ici).
 * Carte PROVISOIRE : 64gen95. Nombres recalculés : `scratchpad/6e4h/ch7/cours/calculs.py`.
 */

const R = String.raw
const OU = '6e (4h) → « 7. Variables aléatoires et lois de probabilités »'

const poisson = (lambda: number, k: number) => {
  let p = Math.exp(-lambda)
  for (let i = 1; i <= k; i++) p *= lambda / i
  return p
}

export const sectionsPoisson: ChapterSection[] = [
  {
    id: 'loi-poisson',
    number: 12,
    title: 'Pour aller plus loin : la loi de Poisson',
    kicker: 'complément — P(X = k) = λᵏ e⁻λ ÷ k! ; E(X) = V(X) = λ',
    titreCourt: 'Loi de Poisson',
    partie: 'Pour aller plus loin',
    essentiel: [
      R`La **loi de Poisson** compte des événements indépendants, qui arrivent en moyenne $\lambda$ fois sur un intervalle de temps. $P(X = k) = \dfrac{\lambda^k}{k!}\,e^{-\lambda}$.`,
      R`$E(X) = V(X) = \lambda$. Le paramètre $\lambda$ s'ajuste à la durée de la question : $\lambda$ par minute $\times$ nombre de minutes.`,
      R`Si $n \geq 30$, $p \leq 0{,}1$ et $np \leq 15$, on approche $\mathcal{B}(n\,;p)$ par la loi de Poisson de paramètre $\lambda = np$.`,
    ],
    enTroisPhrases: [
      R`Ce point est un complément : une loi pour compter des événements dans le temps.`,
      R`$P(X = k) = \dfrac{\lambda^k}{k!}\,e^{-\lambda}$, où $\lambda$ est le nombre moyen d'événements.`,
      R`Ajuste toujours $\lambda$ à la durée de la question.`,
    ],
    cartes: [
      { question: R`Un standard reçoit en moyenne $0{,}8$ appel par minute. Probabilité de ne recevoir aucun appel en une minute ?`, reponse: R`$P(X = 0) = e^{-0{,}8} \approx 0{,}4493$.` },
      { question: R`5 voitures par minute en moyenne : quel $\lambda$ pour 15 minutes ?`, reponse: R`$\lambda = 5 \cdot 15 = 75$.` },
      { question: R`Que valent l'espérance et la variance d'une loi de Poisson de paramètre $\lambda$ ?`, reponse: R`$E(X) = V(X) = \lambda$.` },
      { question: R`Quand peut-on approcher $\mathcal{B}(n\,;p)$ par une loi de Poisson ?`, reponse: R`Si $n \geq 30$, $p \leq 0{,}1$ et $np \leq 15$ ; on prend $\lambda = np$.` },
    ],
    blocks: [
      {
        kind: 'attention',
        label: 'Un complément',
        text: R`Ce point va plus loin que le reste du chapitre. Il réutilise la loi binomiale (point [[#loi-binomiale]]) et les factorielles ([[6e-4h/combinatoire#permutations]]). Ton professeur te dira s'il fait partie de la matière.`,
      },
      {
        kind: 'intuition',
        label: 'Compter des événements dans le temps',
        text: R`Un standard téléphonique reçoit des appels au hasard, en moyenne $0{,}8$ par minute. Combien en recevra-t-il dans la minute qui vient ? Peut-être 0, 1, 2… Il n'y a pas de nombre d'épreuves $n$ fixé : on compte des événements sur une durée. C'est le rôle de la loi de Poisson.`,
      },
      {
        kind: 'definition',
        label: 'Loi de Poisson de paramètre λ',
        items: [
          R`La **loi de Poisson** s'applique au nombre d'événements qui se produisent sur un intervalle de temps. Ces événements arrivent **indépendamment** les uns des autres, avec un nombre moyen $\lambda$ connu sur l'intervalle.`,
          R`Une variable aléatoire $X$ suit la loi de Poisson de paramètre $\lambda$ si, pour tout entier $k \geq 0$ : $P(X = k) = \dfrac{\lambda^k}{k!}\,e^{-\lambda}$.`,
          R`Ici, $\lambda$ est le nombre moyen d'événements sur l'intervalle, et $k$ le nombre d'événements. On a $E(X) = \lambda$ et $V(X) = \lambda$.`,
          R`La loi de Poisson est une loi discrète. Elle sert aussi pour un intervalle de longueur, une surface ou un volume. On l'appelle parfois « loi des événements rares ».`,
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — un standard téléphonique',
        blocks: [
          { kind: 'para', text: R`**Énoncé.** Un standard reçoit en moyenne $0{,}8$ appel par minute, et les appels sont indépendants. Calcule la probabilité qu'entre 10 h 29 et 10 h 30 il ne reçoive aucun appel, un seul appel, puis plus d'un appel. Calcule ensuite la probabilité qu'il reçoive exactement 10 appels entre 10 h 30 et 10 h 40.` },
          { kind: 'para', text: R`Le nombre $X$ d'appels en une minute suit la loi de Poisson de paramètre $\lambda = 0{,}8$ : $P(X = k) = \dfrac{0{,}8^k}{k!}\,e^{-0{,}8}$.` },
          { kind: 'para', text: R`Aucun appel : $P(X = 0) = \dfrac{0{,}8^0}{0!}\,e^{-0{,}8}$ $= e^{-0{,}8} \approx 0{,}4493$.` },
          { kind: 'para', text: R`Un seul appel : $P(X = 1) = \dfrac{0{,}8^1}{1!}\,e^{-0{,}8}$ $\approx 0{,}3595$.` },
          { kind: 'para', text: R`Plus d'un appel, c'est $X \geq 2$. On passe par le contraire : $P(X \geq 2) = 1 - P(X = 0) - P(X = 1)$ $= 1 - e^{-0{,}8} - 0{,}8\,e^{-0{,}8}$ $\approx 0{,}1912$.` },
          { kind: 'para', text: R`En 10 minutes, il y a en moyenne $0{,}8 \cdot 10 = 8$ appels. Le nombre $Y$ d'appels en 10 minutes suit la loi de Poisson de paramètre $\lambda = 8$ : $P(Y = 10) = \dfrac{8^{10}}{10!}\,e^{-8} \approx 0{,}0993$.` },
          {
            kind: 'illustration',
            illustration: {
              kind: 'categoricalBarChart',
              bars: Array.from({ length: 6 }, (_, k) => ({
                label: String(k),
                value: poisson(0.8, k),
                valueLabel: poisson(0.8, k).toFixed(3).replace('.', ','),
                ...(k >= 2 ? { tone: 'good' as const } : {}),
              })),
              maxValue: 0.5,
              xAxisLabel: 'k (appels en une minute)',
              yAxisLabel: 'P(X = k)',
              footnote: 'P(X ≥ 2) ≈ 0,191 : barres vertes',
              caption: R`La loi de Poisson de paramètre $\lambda = 0{,}8$ (valeurs arrondies au millième). Les barres vertes ($k \geq 2$, et les suivantes, trop petites pour être vues) forment $P(X \geq 2) \approx 0{,}191$.`,
            },
          },
        ],
      },
      {
        kind: 'attention',
        label: 'Ajuster λ à la durée',
        text: R`$\lambda$ est le nombre moyen d'événements sur l'intervalle de la **question**. Pour 10 minutes, on multiplie le nombre moyen par minute par 10. Recopier le $\lambda$ d'une minute pour une question sur 10 minutes est l'erreur la plus fréquente.`,
      },
      {
        kind: 'exemple',
        badge: 'des voitures au péage',
        formula: R`En moyenne, 5 voitures par minute se présentent à un poste de péage. Quelle est la probabilité qu'exactement 8 voitures s'y présentent en une minute ? Quel paramètre faut-il pour 15 minutes ?`,
        steps: [
          { tag: 'une minute', text: R`$\lambda = 5$ : $P(X = 8) = \dfrac{5^8}{8!}\,e^{-5} \approx 0{,}0653$` },
          { tag: '15 minutes', text: R`$\lambda = 5 \cdot 15 = 75$ voitures en moyenne` },
        ],
        result: { tag: 'résultat', text: R`$P(X = 8) \approx 0{,}0653$ ; $\lambda = 75$ pour 15 minutes` },
      },
      {
        kind: 'historique',
        titre: 'Poisson, les jurys et les ruades de cheval',
        text: R`Le Français **Siméon Denis Poisson** (1781–1840) publie cette loi en 1837. Elle paraît dans un livre sur la probabilité des jugements des tribunaux ! Longtemps, elle reste une curiosité. En 1898, le statisticien **Ladislaus Bortkiewicz** l'applique aux registres de l'armée prussienne. Il compte les soldats tués chaque année par une ruade de cheval, dans 14 corps d'armée, pendant 20 ans. Ces nombres suivent la loi de Poisson de très près.`,
        image: {
          src: '/images/historique/poisson.jpg',
          alt: 'Portrait de Siméon Denis Poisson',
          caption: 'Siméon Denis Poisson (1781–1840), portrait d’époque.',
        },
      },
      { kind: 'subheading', text: 'Approcher une loi binomiale par une loi de Poisson' },
      {
        kind: 'methode',
        label: 'Les trois conditions',
        items: [
          R`Le nombre d'épreuves est grand ($n \geq 30$) et la probabilité d'un succès est faible ($p \leq 0{,}1$ et $np \leq 15$). On approche alors $\mathcal{B}(n\,;p)$ par la loi de Poisson de paramètre $\lambda = np$.`,
          R`Les deux lois ont la même espérance. Le calcul avec la loi de Poisson est plus simple : pas de $C_n^k$.`,
          R`Comme pour la loi normale, ces conditions sont des conventions : d'autres livres en utilisent d'autres.`,
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — approcher 𝓑(50 ; 0,08) par une loi de Poisson',
        blocks: [
          { kind: 'para', text: R`**Énoncé.** Dans une production, $8\,\%$ des pièces sont défectueuses. On prélève 50 pièces, et on considère les prélèvements indépendants. $X$ compte les pièces défectueuses. Vérifie que l'on peut approcher la loi de $X$ par une loi de Poisson, puis estime $P(X \leq 1)$.` },
          { kind: 'para', text: R`$X$ suit la loi $\mathcal{B}(50\,;0{,}08)$. On a $n = 50 \geq 30$, $p = 0{,}08 \leq 0{,}1$ et $np = 4 \leq 15$ : on prend la loi de Poisson de paramètre $\lambda = 4$.` },
          {
            kind: 'featureTable',
            headers: ['k', 'P(X = k)', 'P(X ≤ k)'],
            rows: [
              ['0', '0,0183', '0,0183'],
              ['1', '0,0733', '0,0916'],
              ['2', '0,1465', '0,2381'],
              ['3', '0,1954', '0,4335'],
              ['4', '0,1954', '0,6288'],
            ],
          },
          { kind: 'para', text: R`$P(X \leq 1) = e^{-4} + 4\,e^{-4} = 5\,e^{-4}$ $\approx 0{,}0916$. La loi binomiale donne $0{,}0827$ : l'écart est de moins d'un point de pourcentage.` },
        ],
      },
      {
        kind: 'atelier',
        tag: 'poisson-ou-binomiale-widget',
        label: 'Manipule toi-même : Poisson ou binomiale ?',
        caption:
          'Pour chaque valeur k, la barre de la loi binomiale et celle de la loi de Poisson de paramètre λ = np, côte à côte. ' +
          'Les trois conditions s’allument en vert ou en rouge, et le plus grand écart entre deux barres est marqué. Réglage de ' +
          'départ : l’exemple du cours, P(X ≤ 1) ≈ 0,0827 contre 0,0916.',
      },
      {
        kind: 'exemple',
        badge: 'des personnes allergiques',
        formula: R`$1\,\%$ des personnes sont allergiques à un produit d'entretien. Dans un groupe de 500 personnes, quelle est la probabilité qu'il y ait exactement 3 personnes allergiques ? Au moins 3 ? Compare la loi binomiale et la loi de Poisson.`,
        steps: [
          { tag: 'modèles', text: R`$X \sim \mathcal{B}(500\,;0{,}01)$ ; $n \geq 30$, $p \leq 0{,}1$ et $np = 5 \leq 15$ : Poisson de paramètre $\lambda = 5$.` },
          { tag: 'exactement 3', text: R`binomiale : $0{,}1402$ ; Poisson : $\dfrac{5^3}{3!}\,e^{-5} \approx 0{,}1404$` },
          { tag: 'au moins 3', text: R`$1 - P(X = 0) - P(X = 1)$ $- P(X = 2)$ : binomiale $0{,}8766$ ; Poisson $0{,}8753$` },
        ],
        result: { tag: 'conclusion', text: R`Les deux lois donnent presque les mêmes valeurs.` },
      },
      {
        kind: 'exemple',
        badge: 'des virus dans un liquide',
        formula: R`$100$ cm³ de liquide contiennent 100 virus. On injecte 1 cm³ de ce liquide à chacun de 100 animaux. Un seul virus suffit pour qu'un animal tombe malade. Combien d'animaux, environ, ne tomberont pas malades ?`,
        steps: [
          { tag: 'λ', text: R`En moyenne, 1 cm³ contient 1 virus : le nombre de virus reçus suit la loi de Poisson de paramètre $\lambda = 1$.` },
          { tag: 'aucun virus', text: R`$P(X = 0) = e^{-1} \approx 0{,}368$` },
          { tag: 'effectif', text: R`$100 \cdot 0{,}368 \approx 37$` },
        ],
        result: { tag: 'résultat', text: R`environ 37 animaux ne tomberont pas malades` },
      },
      {
        kind: 'entrainement',
        title: 'Loi de Poisson',
        generatorId: '64gen95',
        description: ['Ajuste λ à la durée, calcule des probabilités de Poisson et juge si une loi binomiale peut être approchée par une loi de Poisson.'],
        chantier: '6e-4h',
        whereLabel: OU,
      },
    ],
  },
]
