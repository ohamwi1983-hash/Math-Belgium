import type { ChapterSection } from '../../../types'

/**
 * 6e (4h) — Intégrales et primitives, partie « L'intégrale définie » (points 1 à 3).
 * Manuel 4h, synthèses 1 à 3 (intégrale définie comme limite de sommes de rectangles, approcher numériquement
 * une intégrale, propriétés), explorations 2, 3 et 5, exercices 1 à 4, 7, 8 et 26 (repris avec d'autres nombres).
 * Aucune démonstration : le manuel n'en donne pas dans ces trois synthèses (les propriétés a, b et c sont
 * « justifiées » en exercice : ici, une explication en mots, jamais un bloc « Démonstration »).
 * Allégé depuis `6e-6h/primitives-integrales` (point « Intégrales définies ») : ni parité, ni comparer ⁄ encadrer
 * sans calculer, ni paramètre à retrouver. Atelier repris tel quel : `sommes-riemann-widget`.
 * Carte : 64gen20 (aire signée). Nombres recalculés : `scratchpad/6e4h/ch2/cours/calculs.py`.
 */

const R = String.raw

/** Hauteurs des rectangles de x² sur [1 ; 2], quatre sous-intervalles de largeur 0,25. */
const BORDS = [1, 1.25, 1.5, 1.75, 2]

export const sectionsIntegrale: ChapterSection[] = [
  {
    id: 'integrale-definie',
    number: 1,
    title: 'Qu’appelle-t-on intégrale définie ?',
    kicker: 'aire sous une courbe, sommes de rectangles, limite, notation ∫ₐᵇ f(x) dx',
    titreCourt: 'Intégrale définie',
    partie: 'L’intégrale définie',
    essentiel: [
      R`On approche l'aire sous une courbe par une somme d'aires de rectangles : $f(a_1) \cdot \Delta x + f(a_2) \cdot \Delta x + \ldots$ $ {}+ f(a_n) \cdot \Delta x$.`,
      R`L'**intégrale définie** de $a$ à $b$ de $f$ est la limite de cette somme quand le nombre $n$ de rectangles augmente sans fin. On la note $\int_a^b f(x)\,dx$.`,
      R`Si $f$ est continue et positive sur $[a\,;b]$, l'intégrale définie est l'aire sous la courbe. Elle est coincée entre la somme des rectangles inférieurs et celle des rectangles supérieurs.`,
    ],
    enTroisPhrases: [
      R`Une intégrale définie mesure l'aire sous une courbe.`,
      R`On découpe l'aire en rectangles très fins et on additionne leurs aires.`,
      R`L'intégrale est la limite de ces sommes quand les rectangles deviennent de plus en plus fins.`,
    ],
    cartes: [
      { question: R`Que représente $\int_a^b f(x)\,dx$ quand $f$ est continue et positive sur $[a\,;b]$ ?`, reponse: R`L'aire de la surface comprise entre la courbe, l'axe des abscisses et les droites $x = a$ et $x = b$.` },
      { question: R`Quatre rectangles inférieurs donnent $1{,}97$ et quatre rectangles supérieurs $2{,}72$ pour l'aire sous $y = x^2$ sur $[1\,;2]$. Que peut-on dire de l'aire ?`, reponse: R`Elle est comprise entre $1{,}97$ et $2{,}72$. Avec plus de rectangles, l'encadrement se resserre autour de $\dfrac{7}{3}$.` },
      { question: R`Que signifient le signe $\int$ et le $dx$ de la notation de Leibniz ?`, reponse: R`$\int$ est un S allongé, pour « somme ». Le $dx$ rappelle la largeur $\Delta x$ des rectangles.` },
      { question: R`$\int_0^2 x^3\,dx$ et $\int_0^2 t^3\,dt$ sont-ils égaux ?`, reponse: R`Oui : la lettre de la variable ne change rien. C'est une variable muette.` },
    ],
    blocks: [
      {
        kind: 'intuition',
        label: 'De la vitesse à la distance',
        text: R`Une voiture démarre. On relève sa vitesse toutes les 5 secondes : 0, 10, 17, 22 puis 25 m/s. Pendant les 5 premières secondes, la vitesse passe de 0 à 10 m/s. La distance parcourue est donc entre $5 \cdot 0 = 0$ m et $5 \cdot 10 = 50$ m. On recommence sur chaque morceau de 5 secondes, puis on additionne.`,
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — encadrer une distance à partir de vitesses',
        blocks: [
          {
            kind: 'featureTable',
            headers: ['t (en s)', '0', '5', '10', '15', '20'],
            rows: [['v (en m/s)', '$0$', '$10$', '$17$', '$22$', '$25$']],
          },
          { kind: 'para', text: R`La vitesse augmente. Sur chaque morceau de 5 s, la plus petite vitesse est celle du début et la plus grande celle de la fin.` },
          { kind: 'para', text: R`**Au moins** : $5 \cdot (0 + 10 + 17 + 22) = 245$ m. **Au plus** : $5 \cdot (10 + 17 + 22 + 25) = 370$ m.` },
          { kind: 'para', text: R`La distance parcourue en 20 secondes est comprise entre 245 m et 370 m. Sur le graphique de la vitesse, chaque produit $5 \cdot v$ est l'aire d'un rectangle : la distance est l'aire sous la courbe.` },
        ],
      },
      { kind: 'subheading', text: 'L’aire sous une courbe' },
      {
        kind: 'para',
        text: R`Une fonction est **continue** sur un intervalle quand on peut tracer son graphique sans lever le crayon : sans coupure et sans saut. Prends une fonction $f$ continue et positive sur l'intervalle $[a\,;b]$. L'**aire sous la courbe** est l'aire de la surface limitée par la courbe $y = f(x)$, l'axe des abscisses et les droites verticales $x = a$ et $x = b$.`,
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'curvePlot',
          curves: [{ fn: (x) => 1.6 + 0.9 * Math.sin(x - 0.4), tone: 'accent', xMin: -0.2, xMax: 6.2 }],
          xMin: -0.4,
          xMax: 6.4,
          xTicks: [1, 5.5],
          xTickLabels: { 1: 'a', 5.5: 'b' },
          yTicks: [],
          fixedYRange: { min: -0.4, max: 3 },
          shadedRegions: [{ from: 1, to: 5.5, upper: (x) => 1.6 + 0.9 * Math.sin(x - 0.4), tone: 'accent' }],
          textLabels: [
            { x: 3.2, y: 1.1, text: 'A', tone: 'ink', anchor: 'middle' },
            { x: 6.2, y: 2.75, text: 'y = f(x)', tone: 'accent', anchor: 'end' },
          ],
          xAxisLabel: 'x',
          yAxisLabel: 'y',
          caption: R`L'aire $A$ sous la courbe de $f$, entre $x = a$ et $x = b$.`,
        },
      },
      {
        kind: 'para',
        text: R`Pour l'approcher, on découpe $[a\,;b]$ en $n$ **sous-intervalles** de même longueur $\Delta x = \dfrac{b-a}{n}$. Sur chacun, on dessine un rectangle de largeur $\Delta x$. Sa hauteur est l'image $f(a_i)$ d'un point $a_i$ du sous-intervalle. La somme des aires des rectangles vaut $f(a_1) \cdot \Delta x + f(a_2) \cdot \Delta x + \ldots$ $ {}+ f(a_n) \cdot \Delta x$.`,
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — encadrer l’aire sous y = x² entre 1 et 2',
        blocks: [
          { kind: 'para', text: R`On cherche l'aire sous la parabole $y = x^2$, entre $x = 1$ et $x = 2$. On découpe $[1\,;2]$ en 4 sous-intervalles de largeur $\Delta x = 0{,}25$.` },
          { kind: 'para', text: R`La fonction $x^2$ est croissante sur $[1\,;2]$. Sur chaque sous-intervalle, son minimum est atteint à gauche et son maximum à droite.` },
          { kind: 'para', text: R`**Rectangles inférieurs** (sous la courbe) : $0{,}25 \cdot (1 + 1{,}5625 + 2{,}25 + 3{,}0625)$ $= 1{,}96875$.` },
          { kind: 'para', text: R`**Rectangles supérieurs** (au-dessus de la courbe) : $0{,}25 \cdot (1{,}5625 + 2{,}25 + 3{,}0625 + 4)$ $= 2{,}71875$.` },
          { kind: 'para', text: R`L'aire $A$ est coincée entre les deux sommes : $1{,}96875 \leq A \leq 2{,}71875$.` },
        ],
      },
      {
        kind: 'illustrationGroup',
        items: [
          {
            kind: 'curvePlot',
            curves: [{ fn: (x) => x * x, tone: 'accent', xMin: 0, xMax: 2.15 }],
            xMin: -0.2,
            xMax: 2.3,
            xTicks: [1, 2],
            yTicks: [1, 2, 3, 4],
            fixedYRange: { min: -0.3, max: 4.7 },
            grid: true,
            shadedRegions: BORDS.slice(0, 4).map((g, i) => ({ from: g, to: BORDS[i + 1], upper: () => g * g, tone: 'good' as const })),
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption: R`Rectangles inférieurs : hauteur = minimum de $x^2$ sur chaque morceau.`,
          },
          {
            kind: 'curvePlot',
            curves: [{ fn: (x) => x * x, tone: 'accent', xMin: 0, xMax: 2.15 }],
            xMin: -0.2,
            xMax: 2.3,
            xTicks: [1, 2],
            yTicks: [1, 2, 3, 4],
            fixedYRange: { min: -0.3, max: 4.7 },
            grid: true,
            shadedRegions: BORDS.slice(0, 4).map((g, i) => ({ from: g, to: BORDS[i + 1], upper: () => BORDS[i + 1] * BORDS[i + 1], tone: 'accent' as const })),
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption: R`Rectangles supérieurs : hauteur = maximum de $x^2$ sur chaque morceau.`,
          },
        ],
      },
      {
        kind: 'para',
        text: R`Avec plus de rectangles, l'encadrement se resserre. Les deux sommes se rapprochent d'un même nombre : c'est l'aire sous la courbe.`,
      },
      {
        kind: 'featureTable',
        caption: 'Encadrement de l’aire sous y = x² entre 1 et 2.',
        headers: ['nombre de rectangles n', 'rectangles inférieurs', 'rectangles supérieurs'],
        rows: [
          ['$4$', '$1{,}96875$', '$2{,}71875$'],
          ['$8$', '$\\approx 2{,}1484$', '$\\approx 2{,}5234$'],
          ['$16$', '$\\approx 2{,}2402$', '$\\approx 2{,}4277$'],
          ['$100$', '$2{,}31835$', '$2{,}34835$'],
        ],
      },
      {
        kind: 'definition',
        label: 'Intégrale définie',
        items: [
          R`Prends $f$ continue sur $[a\,;b]$. L'**intégrale définie** de $a$ à $b$ de la fonction $f$ est la limite, quand $n$ augmente sans fin, de la somme $f(a_1) \cdot \Delta x + f(a_2) \cdot \Delta x + \ldots$ $ {}+ f(a_n) \cdot \Delta x$. On la note $\int_a^b f(x)\,dx$.`,
          R`Les nombres $a$ et $b$ sont les **bornes** de l'intégrale : $a$ est la borne inférieure et $b$ la borne supérieure.`,
        ],
      },
      {
        kind: 'list',
        items: [
          R`L'intégrale définie est une aire seulement si $f$ est positive sur $[a\,;b]$. Le point [[#proprietes]] montre ce qui change quand $f$ est négative.`,
          R`La hauteur d'un rectangle peut être l'image de n'importe quel point de son sous-intervalle : la limite ne change pas.`,
          R`Les sous-intervalles peuvent même avoir des longueurs différentes, pourvu qu'ils deviennent tous très petits.`,
          R`Avec le minimum de $f$ sur chaque morceau, on obtient les rectangles inférieurs ; avec le maximum, les rectangles supérieurs. Les deux sommes encadrent l'aire et ont la même limite : $\int_a^b f(x)\,dx$.`,
        ],
      },
      {
        kind: 'intuition',
        label: 'Pourquoi un S allongé ?',
        text: R`Le symbole $\int$ est un S étiré : S comme « somme ». Le $dx$ rappelle la largeur $\Delta x$ des rectangles, devenue toute petite. Lis $\int_a^b f(x)\,dx$ comme « la somme de toutes les bandes de hauteur $f(x)$ et de largeur $dx$, de $a$ à $b$ ».`,
      },
      {
        kind: 'para',
        text: R`La lettre $x$ de $dx$ est la variable de la fonction. On peut la remplacer par une autre lettre sans rien changer : $\int_a^b f(x)\,dx = \int_a^b f(t)\,dt = \int_a^b f(u)\,du$. On dit que c'est une **variable muette**.`,
      },
      {
        kind: 'historique',
        titre: 'Riemann donne un sens précis à l’aire sous une courbe',
        text: R`Newton et Leibniz calculent déjà des intégrales à la fin du 17e siècle. Mais personne ne dit **précisément** ce qu'est une intégrale. En 1854, le mathématicien allemand **Bernhard Riemann** écrit la définition que tu viens de voir. Il découpe l'aire en rectangles sous la courbe et au-dessus, puis fait grandir leur nombre sans fin. On parle encore aujourd'hui de **sommes de Riemann**.`,
        image: {
          src: '/images/historique/riemann.jpg',
          alt: 'Portrait de Bernhard Riemann',
          caption: 'Bernhard Riemann (1826–1866), photographie d’époque.',
        },
      },
    ],
  },
  {
    id: 'approximation',
    number: 2,
    title: 'Comment approcher numériquement une intégrale définie ?',
    kicker: 'rectangles (borne inférieure, borne supérieure, point milieu) et trapèzes',
    titreCourt: 'Rectangles et trapèzes',
    partie: 'L’intégrale définie',
    essentiel: [
      R`Pour une valeur approchée, la hauteur d'un rectangle est l'image d'une borne ou du point milieu de son sous-intervalle.`,
      R`**Méthode des trapèzes** : on additionne les aires $\dfrac{1}{2}\big(f(x_i) + f(x_{i+1})\big) \cdot \Delta x$. Plus $n$ est grand, plus la valeur approchée est précise.`,
    ],
    enTroisPhrases: [
      R`Quand on ne peut pas calculer une intégrale exactement, on l'approche par des rectangles ou des trapèzes.`,
      R`La hauteur d'un rectangle est l'image d'une borne ou du milieu de son sous-intervalle.`,
      R`Un trapèze relie les deux points de la courbe aux bornes du sous-intervalle.`,
    ],
    cartes: [
      { question: R`Approche $\int_1^2 x^2\,dx$ par la méthode du point milieu, avec 4 rectangles.`, reponse: R`$0{,}25 \cdot (1{,}125^2 + 1{,}375^2 + 1{,}625^2$ $ {}+ 1{,}875^2)$ $= 2{,}328125$.` },
      { question: R`Quelle est l'aire du trapèze construit sur $[x_i\,;x_{i+1}]$ ?`, reponse: R`$\dfrac{1}{2}\big(f(x_i) + f(x_{i+1})\big) \cdot \Delta x$.` },
      { question: R`Pour une fonction croissante, les rectangles « borne inférieure » donnent-ils trop ou pas assez ?`, reponse: R`Pas assez : chaque rectangle reste sous la courbe.` },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`Le point [[#integrale-definie]] encadre une aire avec le minimum et le maximum de $f$ sur chaque morceau. Pour un calcul à la main ou au tableur, il est plus simple de choisir la hauteur autrement.`,
      },
      {
        kind: 'methode',
        label: 'Méthode — trois façons de choisir la hauteur d’un rectangle',
        items: [
          R`Découpe $[a\,;b]$ en $n$ sous-intervalles de longueur $\Delta x = \dfrac{b-a}{n}$, de bornes $x_0 = a$, $x_1$, …, $x_n = b$.`,
          R`Prends comme hauteur l'image de la **borne inférieure** $f(x_i)$, de la **borne supérieure** $f(x_{i+1})$, ou du **point milieu** du sous-intervalle.`,
          R`Additionne les aires des $n$ rectangles : hauteur fois $\Delta x$.`,
        ],
      },
      {
        kind: 'definition',
        label: 'Méthode du point milieu et méthode des trapèzes',
        items: [
          R`**Point milieu** : on additionne les produits $f(m_i) \cdot \Delta x$, où $m_i$ est le milieu du $i$-ème sous-intervalle.`,
          R`**Méthode des trapèzes** : sur chaque sous-intervalle, on relie les points de la courbe d'abscisses $x_i$ et $x_{i+1}$. On obtient un trapèze de hauteur $\Delta x$ et de bases $f(x_i)$ et $f(x_{i+1})$. On additionne les aires $\dfrac{1}{2}\big(f(x_i) + f(x_{i+1})\big) \cdot \Delta x$.`,
        ],
      },
      {
        kind: 'illustrationGroup',
        items: [
          {
            kind: 'curvePlot',
            curves: [{ fn: (x) => x * x, tone: 'accent', xMin: 0, xMax: 2.15 }],
            xMin: -0.2,
            xMax: 2.3,
            xTicks: [1, 2],
            yTicks: [1, 2, 3, 4],
            fixedYRange: { min: -0.3, max: 4.7 },
            grid: true,
            shadedRegions: BORDS.slice(0, 4).map((g, i) => {
              const m = (g + BORDS[i + 1]) / 2
              return { from: g, to: BORDS[i + 1], upper: () => m * m, tone: 'good' as const }
            }),
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption: R`Point milieu : la hauteur est l'image du milieu de chaque morceau.`,
          },
          {
            kind: 'curvePlot',
            curves: [{ fn: (x) => x * x, tone: 'accent', xMin: 0, xMax: 2.15 }],
            xMin: -0.2,
            xMax: 2.3,
            xTicks: [1, 2],
            yTicks: [1, 2, 3, 4],
            fixedYRange: { min: -0.3, max: 4.7 },
            grid: true,
            shadedRegions: BORDS.slice(0, 4).map((g, i) => {
              const d = BORDS[i + 1]
              return { from: g, to: d, upper: (x: number) => g * g + ((d * d - g * g) / (d - g)) * (x - g), tone: 'bad' as const }
            }),
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption: R`Trapèzes : chaque morceau de courbe est remplacé par un segment.`,
          },
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — quatre méthodes pour l’aire sous y = x²',
        blocks: [
          { kind: 'para', text: R`On approche $\int_1^2 x^2\,dx$ avec 4 sous-intervalles de largeur $0{,}25$. Les bornes sont $1$ ; $1{,}25$ ; $1{,}5$ ; $1{,}75$ ; $2$.` },
          { kind: 'para', text: R`**Borne inférieure** : $1{,}96875$. **Borne supérieure** : $2{,}71875$ (voir le point [[#integrale-definie]]).` },
          { kind: 'para', text: R`**Point milieu** : les milieux sont $1{,}125$ ; $1{,}375$ ; $1{,}625$ ; $1{,}875$. On obtient $0{,}25 \cdot (1{,}265625 + 1{,}890625$ $ {}+ 2{,}640625 + 3{,}515625)$ $= 2{,}328125$.` },
          { kind: 'para', text: R`**Trapèzes** : $\dfrac{0{,}25}{2} \cdot \big(1 + 4 + 2 \cdot (1{,}5625 + 2{,}25$ $ {}+ 3{,}0625)\big)$ $= 2{,}34375$.` },
          { kind: 'para', text: R`Au point [[#theoreme-fondamental]], tu calculeras la valeur exacte : $\dfrac{7}{3} \approx 2{,}3333$. Ici, le point milieu et les trapèzes sont bien plus précis que les deux autres méthodes.` },
        ],
      },
      {
        kind: 'astuce',
        label: '💡 Le tableur fait le travail',
        text: R`Une colonne pour les $x_i$, une colonne pour les $f(x_i)$, une cellule pour la somme. Le tableur refait alors le calcul avec 8, 16 ou 100 sous-intervalles en un instant. Plus $n$ est grand, plus la valeur approchée est précise.`,
      },
      {
        kind: 'atelier',
        tag: 'sommes-riemann-widget',
        label: 'Manipule toi-même — plus n grandit, plus c’est précis',
        caption:
          'Choisis une fonction et une méthode, puis fais grandir n. L’encadrement par les rectangles inférieurs et supérieurs se resserre autour de la valeur exacte. Compare le point milieu et les trapèzes : à n égal, lequel est le plus précis ?',
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — la distance de freinage d’un train',
        blocks: [
          { kind: 'para', text: R`Un train roule à 18 m/s quand il commence à freiner. Sa vitesse, $t$ secondes plus tard, vaut $v(t) = 18 - 0{,}5t^2$. Estime la distance parcourue avant l'arrêt, par la méthode des trapèzes avec des intervalles d'une seconde.` },
          { kind: 'para', text: R`**Arrêt** : $18 - 0{,}5t^2 = 0$ donne $t^2 = 36$, donc $t = 6$ s.` },
          {
            kind: 'featureTable',
            headers: ['t (en s)', '0', '1', '2', '3', '4', '5', '6'],
            rows: [['v(t) (en m/s)', '$18$', '$17{,}5$', '$16$', '$13{,}5$', '$10$', '$5{,}5$', '$0$']],
          },
          { kind: 'para', text: R`**Trapèzes** : $\dfrac{1}{2} \cdot \big(18 + 0 + 2 \cdot (17{,}5 + 16 + 13{,}5$ $ {}+ 10 + 5{,}5)\big)$ $= \dfrac{1}{2} \cdot (18 + 125) = 71{,}5$.` },
          { kind: 'para', text: R`Le train parcourt environ $71{,}5$ m avant de s'arrêter. La valeur exacte, calculée plus loin dans le chapitre, est 72 m.` },
        ],
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'curvePlot',
          curves: [{ fn: (t) => 18 - 0.5 * t * t, tone: 'accent', xMin: 0, xMax: 6 }],
          xMin: -0.4,
          xMax: 6.6,
          xTicks: [1, 2, 3, 4, 5, 6],
          yTicks: [5, 10, 15],
          fixedYRange: { min: -1.5, max: 20.5 },
          grid: true,
          shadedRegions: [0, 1, 2, 3, 4, 5].map((g) => {
            const v = (s: number) => 18 - 0.5 * s * s
            return { from: g, to: g + 1, upper: (s: number) => v(g) + (v(g + 1) - v(g)) * (s - g), tone: 'good' as const }
          }),
          textLabels: [{ x: 4.6, y: 15.5, text: 'v(t) = 18 − 0,5t²', tone: 'accent', anchor: 'middle' }],
          xAxisLabel: 't (s)',
          yAxisLabel: 'v (m/s)',
          caption: R`Six trapèzes sous la courbe de la vitesse : leur aire totale, $71{,}5$, approche la distance de freinage.`,
        },
      },
      {
        kind: 'piege',
        text: R`Ne mélange pas $f(x_i)$ et $x_i$ : la hauteur d'un rectangle est une **image**, lue sur l'axe vertical. Et n'oublie pas de multiplier par la largeur $\Delta x$, sauf si elle vaut 1.`,
      },
      {
        kind: 'application',
        titre: 'Mesurer la quantité de médicament reçue par le corps',
        domaines: ['Médecine', 'Pharmacologie'],
        text: R`Après une prise de médicament, on mesure sa concentration dans le sang toutes les heures. On obtient 0 ; 8 ; 6 ; 4 et 2 mg/L. Les médecins s'intéressent à l'**aire sous la courbe** de la concentration : elle dit combien de médicament le corps a vraiment reçu. Sans formule pour la courbe, on utilise la méthode des trapèzes : $\dfrac{1}{2} \cdot \big(0 + 2 + 2 \cdot (8 + 6 + 4)\big) = 19$ mg·h/L. On compare ainsi deux médicaments, ou deux façons de les prendre.`,
        illustrations: [{
          kind: 'curvePlot',
          curves: [],
          xMin: -0.3,
          xMax: 4.4,
          xTicks: [1, 2, 3, 4],
          yTicks: [2, 4, 6, 8],
          fixedYRange: { min: -0.8, max: 9.5 },
          grid: true,
          shadedRegions: [
            { from: 0, to: 1, upper: (s: number) => 8 * s, tone: 'accent' as const },
            { from: 1, to: 2, upper: (s: number) => 8 - 2 * (s - 1), tone: 'accent' as const },
            { from: 2, to: 3, upper: (s: number) => 6 - 2 * (s - 2), tone: 'accent' as const },
            { from: 3, to: 4, upper: (s: number) => 4 - 2 * (s - 3), tone: 'accent' as const },
          ],
          points: [
            { x: 0, y: 0, label: '', tone: 'accent' },
            { x: 1, y: 8, label: '', tone: 'accent' },
            { x: 2, y: 6, label: '', tone: 'accent' },
            { x: 3, y: 4, label: '', tone: 'accent' },
            { x: 4, y: 2, label: '', tone: 'accent' },
          ],
          xAxisLabel: 't (h)',
          yAxisLabel: 'mg/L',
          caption: R`Quatre trapèzes sous les mesures de concentration : leur aire totale vaut 19 mg·h/L.`,
        }],
      },
      {
        kind: 'entrainement',
        title: 'Intégrales et primitives : problèmes',
        generatorId: '64gen26',
        description: ['Choisis la famille « trapèzes » : à partir de mesures, approche une intégrale par une somme d’aires de trapèzes, puis interprète le résultat.'],
        chantier: '6e-4h',
        whereLabel: '6e (4h) → « 2. Intégrales et primitives »',
      },
    ],
  },
  {
    id: 'proprietes',
    number: 3,
    title: 'Quelles sont les propriétés de l’intégrale d’une fonction ?',
    kicker: 'bornes égales, bornes échangées, signe, somme, nombre devant, relation de Chasles',
    titreCourt: 'Propriétés',
    partie: 'L’intégrale définie',
    essentiel: [
      R`$\int_a^a f(x)\,dx = 0$ et $\int_a^b f(x)\,dx = -\int_b^a f(x)\,dx$. Pour $a < b$ : si $f$ est positive (négative) sur $[a\,;b]$, l'intégrale est positive (négative).`,
      R`$\int_a^b \big(f(x) + g(x)\big)\,dx$ $= \int_a^b f(x)\,dx + \int_a^b g(x)\,dx$ et $\int_a^b c \cdot f(x)\,dx = c \cdot \int_a^b f(x)\,dx$.`,
      R`**Relation de Chasles** : $\int_a^b f(x)\,dx = \int_a^c f(x)\,dx + \int_c^b f(x)\,dx$.`,
    ],
    enTroisPhrases: [
      R`Une intégrale suit des règles de calcul simples.`,
      R`Échanger les bornes change le signe ; sous l'axe, l'intégrale compte en négatif.`,
      R`La relation de Chasles coupe l'intervalle en deux morceaux qu'on additionne.`,
    ],
    cartes: [
      { question: R`Que vaut $\int_3^3 (x^2 + 5)\,dx$ ?`, reponse: R`$0$ : les deux bornes sont égales.` },
      { question: R`$\int_0^3 f(x)\,dx = 5$ et $\int_3^7 f(x)\,dx = -2$. Que vaut $\int_0^7 f(x)\,dx$ ?`, reponse: R`$5 + (-2) = 3$, par la relation de Chasles.` },
      { question: R`$\int_2^5 f(x)\,dx = 4$. Que vaut $\int_5^2 f(x)\,dx$ ?`, reponse: R`$-4$ : échanger les bornes change le signe.` },
      { question: R`$\int_1^6 (-x + 4)\,dx$ est-elle l'aire entre la droite, l'axe et $x = 1$, $x = 6$ ?`, reponse: R`Non : l'intégrale vaut $4{,}5 - 2 = 2{,}5$, mais l'aire vaut $4{,}5 + 2 = 6{,}5$.` },
    ],
    blocks: [
      {
        kind: 'definition',
        label: 'Propriétés de l’intégrale',
        items: [
          R`**a.** $\int_a^a f(x)\,dx = 0$`,
          R`**b.** $\int_a^b f(x)\,dx = -\int_b^a f(x)\,dx$`,
          R`**c.** Pour $a < b$ : si $f$ est positive sur $[a\,;b]$, alors $\int_a^b f(x)\,dx$ est positive ; si $f$ est négative sur $[a\,;b]$, l'intégrale est négative.`,
          R`**d.** $\int_a^b \big(f(x) + g(x)\big)\,dx$ $= \int_a^b f(x)\,dx + \int_a^b g(x)\,dx$`,
          R`**e.** $\int_a^b c \cdot f(x)\,dx = c \cdot \int_a^b f(x)\,dx$, pour tout réel $c$.`,
          R`**f.** $\int_a^b f(x)\,dx = \int_a^c f(x)\,dx + \int_c^b f(x)\,dx$ : c'est la **relation de Chasles**.`,
        ],
      },
      {
        kind: 'intuition',
        label: 'Pourquoi ces règles ?',
        text: R`Reviens aux rectangles. Si $a = b$, l'intervalle n'a pas de largeur : aucune aire. Si on parcourt l'intervalle de $b$ vers $a$, chaque largeur $\Delta x$ devient négative : la somme change de signe. Si $f$ est négative, chaque hauteur $f(a_i)$ est négative : la somme aussi. Les règles **d** et **e** viennent des sommes : on additionne terme à terme, et on met en évidence le nombre $c$.`,
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'curvePlot',
          curves: [{ fn: (x) => 1.8 + 0.25 * x * Math.sin(1.2 * x), tone: 'accent', xMin: -0.2, xMax: 6.2 }],
          xMin: -0.4,
          xMax: 6.4,
          xTicks: [1, 3.5, 5.5],
          xTickLabels: { 1: 'a', 3.5: 'c', 5.5: 'b' },
          yTicks: [],
          fixedYRange: { min: -0.4, max: 3.2 },
          shadedRegions: [
            { from: 1, to: 3.5, upper: (x) => 1.8 + 0.25 * x * Math.sin(1.2 * x), tone: 'accent' },
            { from: 3.5, to: 5.5, upper: (x) => 1.8 + 0.25 * x * Math.sin(1.2 * x), tone: 'good' },
          ],
          textLabels: [{ x: 0.2, y: 2.95, text: 'y = f(x)', tone: 'accent', anchor: 'start' }],
          xAxisLabel: 'x',
          yAxisLabel: 'y',
          caption: R`Relation de Chasles, pour $f$ positive et $c$ entre $a$ et $b$. L'aire de $a$ à $b$ est l'aire de $a$ à $c$ (orange) plus celle de $c$ à $b$ (vert).`,
        },
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — calculer avec les propriétés',
        blocks: [
          { kind: 'para', text: R`On sait que $\int_0^3 f(x)\,dx = 5$ et $\int_3^7 f(x)\,dx = -2$. Calcule $\int_0^7 f(x)\,dx$, $\int_7^3 f(x)\,dx$ et $\int_0^3 \big(2f(x) + 1\big)\,dx$.` },
          { kind: 'para', text: R`**Chasles** : $\int_0^7 f(x)\,dx = 5 + (-2) = 3$.` },
          { kind: 'para', text: R`**Bornes échangées** : $\int_7^3 f(x)\,dx = -\int_3^7 f(x)\,dx = 2$.` },
          { kind: 'para', text: R`**Somme et nombre devant** : $\int_0^3 \big(2f(x) + 1\big)\,dx = 2 \cdot 5 + \int_0^3 1\,dx$. La dernière intégrale est l'aire d'un rectangle de base 3 et de hauteur 1. Le résultat vaut $10 + 3 = 13$.` },
        ],
      },
      { kind: 'subheading', text: 'Quand la courbe passe sous l’axe : une aire signée' },
      {
        kind: 'para',
        text: R`Sous l'axe des abscisses, les hauteurs $f(a_i)$ sont négatives. L'intégrale y compte donc l'aire **en négatif**. On parle d'**aire signée** : positive au-dessus de l'axe, négative en dessous.`,
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — une intégrale qui n’est pas une aire',
        blocks: [
          { kind: 'para', text: R`Calcule $\int_1^6 (-x + 4)\,dx$ à l'aide de la figure, puis compare avec l'aire de la surface colorée.` },
          { kind: 'para', text: R`La droite $y = -x + 4$ coupe l'axe des abscisses en $x = 4$. De 1 à 4, elle est au-dessus de l'axe : un triangle de base 3 et de hauteur 3, d'aire $\dfrac{3 \cdot 3}{2} = 4{,}5$. De 4 à 6, elle est en dessous : un triangle de base 2 et de hauteur 2, d'aire 2.` },
          { kind: 'para', text: R`**Intégrale** (Chasles) : $\int_1^6 (-x + 4)\,dx = 4{,}5 + (-2) = 2{,}5$.` },
          { kind: 'para', text: R`**Aire** de la surface colorée : $4{,}5 + 2 = 6{,}5$. L'intégrale n'est pas l'aire, car la fonction change de signe sur $[1\,;6]$.` },
        ],
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'curvePlot',
          curves: [{ fn: (x) => -x + 4, tone: 'accent', xMin: -0.5, xMax: 7 }],
          xMin: -0.6,
          xMax: 7.2,
          xTicks: [1, 2, 3, 4, 5, 6],
          yTicks: [-2, -1, 1, 2, 3],
          fixedYRange: { min: -3.2, max: 4.6 },
          grid: true,
          shadedRegions: [
            { from: 1, to: 4, upper: (x) => -x + 4, tone: 'good' },
            { from: 4, to: 6, upper: () => 0, lower: (x) => -x + 4, tone: 'bad' },
          ],
          textLabels: [
            { x: 2, y: 0.8, text: '+4,5', tone: 'good', anchor: 'middle' },
            { x: 5.3, y: -0.7, text: '−2', tone: 'bad', anchor: 'middle' },
          ],
          xAxisLabel: 'x',
          yAxisLabel: 'y',
          caption: R`$\int_1^6 (-x + 4)\,dx = 4{,}5 - 2 = 2{,}5$ : le triangle sous l'axe compte en négatif.`,
        },
      },
      {
        kind: 'piege',
        text: R`Une intégrale n'est une aire que si la fonction est positive et $a < b$. L'aire de la surface limitée par $y = x^2 - 4$, l'axe et les droites $x = -2$ et $x = 2$ n'est **pas** $\int_{-2}^{2} (x^2 - 4)\,dx$. La parabole est sous l'axe : cette intégrale est négative.`,
      },
      {
        kind: 'entrainement',
        title: 'L’intégrale lue sur un graphique (aire signée)',
        generatorId: '64gen20',
        description: [
          'Sans calcul de primitive, découpe la surface sous une courbe en figures simples. Compte en négatif ce qui est sous l’axe et utilise les propriétés de l’intégrale.',
        ],
        chantier: '6e-4h',
        whereLabel: '6e (4h) → « 2. Intégrales et primitives »',
      },
    ],
  },
]
