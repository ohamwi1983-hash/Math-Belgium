import type { ChapterSection, FormulaireGroupe, IllustrationSpec } from '../../../types'

/**
 * 5e (6h) — Continuité, partie « Continuité en un point » (points 1 et 2).
 * Manuel du professeur, chapitre « Continuité » : introduction p. 180–181, explorations 1 et 2 p. 182–183, synthèses 1
 * et 2 p. 184–186, exercices 1, 2, 5, 6, *12 p. 189–193. Décisions du professeur (06/12/2026) : un point par synthèse ;
 * partie formelle (critère ε–δ) complète, en douceur, comme dans « Limites et asymptotes » (bande ε ⁄ δ en image,
 * démonstrations courtes, exercices « * » facultatifs). Définition de la limite = définition B de « Limites et
 * asymptotes » (|x − a| < δ pour tout x du domaine) : en un réel du domaine, une limite qui existe vaut f(a) ; on
 * compare donc les limites à GAUCHE et à DROITE (qui ne regardent pas x = a) à f(a). Cartes : 56gen75, 56gen76, 56gen80.
 * Nombres recalculés : `scratchpad/c56-continuite/cours/calculs.py`. Historique : `.claude/rules/content-history.md`,
 * section « 5e (6h), Chapitre 4 — Continuité ».
 */

const R = String.raw

type CourbeTracee = Extract<IllustrationSpec, { kind: 'curvePlot' }>['curves'][number]

/** Morceaux d'une courbe qui oscille sans fin près de x0 : un morceau par tranche de u = 1 ⁄ |x − x0| (pas = une
 * demi-période), des deux côtés, pour que l'échantillonnage de `curvePlot` suive chaque oscillation. */
export function morceauxOscillants(fn: (x: number) => number, x0: number, uMin: number, uMax: number, pas: number): CourbeTracee[] {
  const morceaux: CourbeTracee[] = []
  for (let u = uMin; u < uMax - 1e-9; u += pas) {
    morceaux.push({ fn, tone: 'accent', xMin: x0 + 1 / (u + pas), xMax: x0 + 1 / u })
    morceaux.push({ fn, tone: 'accent', xMin: x0 - 1 / u, xMax: x0 - 1 / (u + pas) })
  }
  return morceaux
}

/** Tarif du parking (exploration 1) : prix en euros pour une durée t en heures, 0 < t ≤ 5. */
const MARCHES_PARKING: [number, number, number][] = [
  [0, 0.25, 0],
  [0.25, 1, 1.5],
  [1, 2, 3],
  [2, 3, 4.2],
  [3, 4, 4.7],
  [4, 5, 5.2],
]

/** Bandes ε (orange, horizontale) et δ (verte, verticale) des figures du critère. */
const bandeEpsilon = (b: number, eps: number, xMin: number, xMax: number) => ({
  from: xMin,
  to: xMax,
  upper: () => b + eps,
  lower: () => b - eps,
  tone: 'accent' as const,
})
const bandeDelta = (a: number, delta: number, yMin: number, yMax: number) => ({
  from: a - delta,
  to: a + delta,
  upper: () => yMax,
  lower: () => yMin,
  tone: 'good' as const,
})

export const sectionsPoint: ChapterSection[] = [
  // ═══════════════════════════════════════════════════════════════════════════════════════════
  // Point 1 — synthèse 1 (déf. 5.1, domaine de continuité, « partout continue »), explorations 1 (parking) et 2
  // (f1 à f5 ; f6 = partie entière au point 4), exercices 1 et 5 (paramètre).
  {
    id: 'continuite-reel',
    number: 1,
    title: 'Continuité en un réel',
    kicker: 'a dans le domaine et lim f(x) = f(a) ; sauts et point isolé ; domaine de continuité ; un paramètre qui recolle',
    titreCourt: 'Continuité en un réel',
    partie: 'Continuité en un point',
    essentiel: [
      R`$f$ est **continue en** $a$ si $a \in \mathrm{dom}\, f$ et $\lim\limits_{x \to a} f(x) = f(a)$.`,
      R`En pratique, on calcule $f(a)$, la limite à gauche et la limite à droite. $f$ est continue en $a$ si les trois sont égales.`,
      R`Le **domaine de continuité** $\mathrm{dom}_c f$ est l'ensemble des réels où $f$ est continue. Polynômes, fonctions rationnelles, racines et fonctions trigonométriques sont partout continues.`,
    ],
    enTroisPhrases: [
      R`Une fonction est **continue en** $a$ quand sa courbe ne fait pas de saut en $a$.`,
      R`On compare $f(a)$ avec la limite à gauche et la limite à droite de $f$ en $a$.`,
      R`Si une des trois valeurs manque ou diffère des autres, $f$ n'est pas continue en $a$.`,
    ],
    cartes: [
      {
        question: R`Quelles sont les deux conditions pour que $f$ soit continue en $a$ ?`,
        reponse: R`$a \in \mathrm{dom}\, f$, et $\lim\limits_{x \to a} f(x) = f(a)$.`,
      },
      {
        question: R`$f(x) = 2x - 3$ si $x < 2$ et $f(x) = 3x + 1$ si $x \geq 2$. $f$ est-elle continue en $2$ ?`,
        reponse: R`Non. La limite à gauche vaut $1$, la limite à droite et $f(2)$ valent $7$ : la courbe saute en $2$.`,
      },
      {
        question: R`La fonction $x \mapsto \dfrac{1}{x}$ est-elle partout continue ?`,
        reponse: R`Oui : elle est continue en tout réel de son domaine $\mathbb{R}_0$. Le réel $0$ n'est pas dans son domaine.`,
      },
      {
        question: R`Pour recoller deux morceaux en $a$ avec un paramètre, quelle équation écris-tu ?`,
        reponse: R`L'image $f(a)$ (donnée par le morceau qui contient $a$) égale la limite de l'autre morceau en $a$.`,
      },
    ],
    utilise: [
      {
        cible: '5e-6h/limites-et-asymptotes#limite-reel',
        poids: 'indispensable',
        rappel: R`$\lim\limits_{x \to a^-} f(x)$ regarde les $x$ plus petits que $a$, et $\lim\limits_{x \to a^+} f(x)$ les $x$ plus grands. Si ces deux limites sont différentes, la limite en $a$ n'existe pas.`,
      },
      {
        cible: '5e-6h/limites-et-asymptotes#definition-formelle',
        poids: 'utile',
        rappel: R`Avec la définition B de la limite, tous les $x$ du domaine proches de $a$ comptent, $x = a$ compris. Si $a$ est dans le domaine, la limite, quand elle existe, vaut donc $f(a)$.`,
      },
      {
        cible: '5e-6h/limites-et-asymptotes#limites-trigonometriques',
        poids: 'utile',
        rappel: R`$\lim\limits_{x \to 0} \dfrac{\sin x}{x} = 1$, avec $x$ en radians.`,
      },
    ],
    blocks: [
      {
        kind: 'intuition',
        label: 'Sans lever le crayon ?',
        text: R`On dit souvent qu'une fonction est continue si on trace sa courbe sans lever le crayon. C'est une bonne image pour commencer. Mais une image ne suffit pas pour démontrer. Ce point donne une définition précise, avec une limite.`,
      },
      { kind: 'subheading', text: 'Un tarif de parking qui fait des sauts' },
      {
        kind: 'para',
        text: R`Voici les tarifs du parking d'un centre commercial. Le prix $P(t)$, en euros, dépend de la durée $t$, en heures. Le premier quart d'heure est gratuit.`,
      },
      {
        kind: 'featureTable',
        caption: R`Tarifs du parking : le prix ne change pas pendant toute une heure, puis il saute`,
        headers: ['Durée t (en heures)', 'Prix P(t)'],
        rows: [
          [R`$0 < t \leq 0{,}25$`, 'gratuit'],
          [R`$0{,}25 < t \leq 1$`, R`$1{,}50$ €`],
          [R`$1 < t \leq 2$`, R`$3$ €`],
          [R`$2 < t \leq 3$`, R`$4{,}20$ €`],
          [R`$3 < t \leq 4$`, R`$4{,}70$ €`],
          [R`$4 < t \leq 5$`, R`$5{,}20$ €`],
        ],
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'curvePlot',
          curves: MARCHES_PARKING.map(([u, v, y]) => ({ fn: () => y, tone: 'accent' as const, xMin: u, xMax: v })),
          xMin: 0,
          xMax: 5.5,
          xTicks: [1, 2, 3, 4, 5],
          yTicks: [1.5, 3, 4.2, 5.2],
          fixedYRange: { min: -0.4, max: 6 },
          points: [
            ...MARCHES_PARKING.map(([u, , y]) => ({ x: u, y, label: '', tone: 'accent' as const, style: 'open' as const })),
            ...MARCHES_PARKING.map(([, v, y]) => ({ x: v, y, label: '', tone: 'accent' as const })),
          ],
          xAxisLabel: 't',
          yAxisLabel: 'P(t)',
          caption: R`Le graphique de $P$ est un escalier. Un rond plein est un point du graphique ; un rond vide n'en fait pas partie. Par exemple, $P(2) = 3$ : on paie $3$ € pour exactement $2$ heures`,
        },
      },
      {
        kind: 'exemple',
        badge: 'lire les limites du tarif de parking',
        formula: R`Que fait $P(t)$ quand $t$ tend vers $2$, vers $4$, puis vers $4{,}3$ ?`,
        steps: [
          {
            tag: 't tend vers 2',
            text: R`Juste avant $2$ heures, on paie $3$ € : $\lim\limits_{t \to 2^-} P(t) = 3$. Juste après, on paie $4{,}20$ € : $\lim\limits_{t \to 2^+} P(t) = 4{,}2$. Les deux limites sont différentes : $\lim\limits_{t \to 2} P(t)$ n'existe pas.`,
          },
          {
            tag: 't tend vers 4',
            text: R`$\lim\limits_{t \to 4^-} P(t) = 4{,}7$ et $\lim\limits_{t \to 4^+} P(t) = 5{,}2$. Ici non plus, la limite n'existe pas.`,
          },
          {
            tag: 't tend vers 4,3',
            text: R`Autour de $4{,}3$, le prix reste $5{,}20$ € : $\lim\limits_{t \to 4{,}3} P(t) = 5{,}2 = P(4{,}3)$.`,
          },
        ],
        result: {
          tag: 'conclusion',
          text: R`Le graphique saute en $t = 2$ et en $t = 4$ : $P$ n'y est pas continue. En $t = 4{,}3$, il n'y a pas de saut : $P$ est continue en $4{,}3$.`,
        },
      },
      { kind: 'subheading', text: 'La définition' },
      {
        kind: 'definition',
        label: 'Continuité en un réel',
        items: [
          R`Soit $f$ une fonction de $\mathbb{R}$ dans $\mathbb{R}$, et $a$ un réel.`,
          R`$f$ est **continue en** $a$ si on a les deux conditions suivantes :`,
          R`1) $a \in \mathrm{dom}\, f$ ;`,
          R`2) $\lim\limits_{x \to a} f(x) = f(a)$.`,
        ],
      },
      {
        kind: 'para',
        text: R`Lis la condition 2 en mots : quand $x$ se rapproche de $a$, $f(x)$ se rapproche de l'image de $a$. Une fonction qui n'est pas continue en $a$ est dite **discontinue** en $a$. Si $a$ n'est pas dans le domaine, $f$ n'est pas continue en $a$ : la condition 1 manque.`,
      },
      {
        kind: 'methode',
        label: 'Méthode — f est-elle continue en a ?',
        items: [
          R`**Étape 1 —** Vérifie que $a \in \mathrm{dom}\, f$, puis calcule $f(a)$.`,
          R`**Étape 2 —** Calcule la limite à gauche $\lim\limits_{x \to a^-} f(x)$ et la limite à droite $\lim\limits_{x \to a^+} f(x)$. Pour une fonction par morceaux, prends le bon morceau de chaque côté.`,
          R`**Étape 3 —** Compare. $f$ est continue en $a$ si les deux limites existent et sont égales à $f(a)$. Sinon, elle est discontinue en $a$.`,
        ],
      },
      {
        kind: 'para',
        text: R`Pourquoi regarder la gauche et la droite séparément ? Ces deux limites ne regardent que les $x$ différents de $a$. Le point $(a\,;f(a))$ peut alors être comparé au reste de la courbe.`,
      },
      {
        kind: 'astuce',
        label: 'Avec la définition B de la limite',
        text: R`Dans [[5e-6h/limites-et-asymptotes#definition-formelle|la définition de la limite avec ε et δ]], tous les $x$ du domaine proches de $a$ comptent, $x = a$ compris. Si $a$ est dans le domaine et que la limite existe, elle vaut donc forcément $f(a)$. Pour une fonction définie en $a$, « continue en $a$ » veut alors dire : la limite en $a$ existe.`,
      },
      { kind: 'subheading', text: 'Cinq fonctions particulières en 2' },
      {
        kind: 'para',
        text: R`Voici cinq fonctions définies en $2$. Pour chacune, on cherche si les images des nombres proches de $2$ sont proches de l'image de $2$.`,
      },
      {
        kind: 'list',
        items: [
          R`$f_1(x) = x^2$ si $x \neq 2$, et $f_1(2) = 1$.`,
          R`$f_2(x) = \sin\dfrac{1}{x-2}$ si $x \neq 2$, et $f_2(2) = 0$.`,
          R`$f_3(x) = \dfrac{\sin(x-2)}{x-2}$ si $x \neq 2$, et $f_3(2) = 1$.`,
          R`$f_4(x) = 2x - 3$ si $x < 2$, et $f_4(x) = 3x + 1$ si $x \geq 2$.`,
          R`$f_5(x) = x + 1$ si $x \leq 2$, et $f_5(x) = x - 2$ si $x > 2$.`,
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — cinq fonctions en 2 : continues ou non ?',
        blocks: [
          {
            kind: 'para',
            text: R`Pour chaque fonction, on calcule $f(2)$, puis les limites à gauche et à droite de $2$, avec la méthode ci-dessus.`,
          },
          {
            kind: 'featureTable',
            headers: ['Fonction', 'f(2)', 'À gauche de 2', 'À droite de 2', 'Continue en 2 ?'],
            rows: [
              [R`$f_1$`, R`$1$`, R`$4$`, R`$4$`, { text: 'non', tone: 'bad' }],
              [R`$f_2$`, R`$0$`, 'pas de limite', 'pas de limite', { text: 'non', tone: 'bad' }],
              [R`$f_3$`, R`$1$`, R`$1$`, R`$1$`, { text: 'oui', tone: 'good' }],
              [R`$f_4$`, R`$7$`, R`$1$`, R`$7$`, { text: 'non', tone: 'bad' }],
              [R`$f_5$`, R`$3$`, R`$3$`, R`$0$`, { text: 'non', tone: 'bad' }],
            ],
          },
          {
            kind: 'para',
            text: R`Pour $f_1$ : près de $2$, $x^2$ s'approche de $4$. Mais $f_1(2) = 1$ : le point $(2\,;1)$ est isolé, loin du reste de la courbe.`,
          },
          {
            kind: 'para',
            text: R`Pour $f_2$ : le sinus oscille entre $-1$ et $1$ de plus en plus vite près de $2$. Il n'y a aucune limite.`,
          },
          {
            kind: 'para',
            text: R`Pour $f_3$ : avec $u = x - 2$, on a $\dfrac{\sin u}{u} \to 1$ quand $u \to 0$. Les deux limites valent $1 = f_3(2)$.`,
          },
          {
            kind: 'para',
            text: R`Pour $f_4$ et $f_5$ : chaque morceau donne une limite différente de chaque côté. La courbe fait un saut en $2$.`,
          },
        ],
      },
      {
        kind: 'illustrationGroup',
        items: [
          {
            kind: 'curvePlot',
            curves: [{ fn: (x) => x * x, tone: 'accent', xMin: -0.4, xMax: 2.6 }],
            xMin: -0.5,
            xMax: 3,
            xTicks: [1, 2],
            yTicks: [1, 4],
            fixedYRange: { min: -0.5, max: 7 },
            points: [
              { x: 2, y: 4, label: '', tone: 'accent', style: 'open' },
              { x: 2, y: 1, label: '', tone: 'accent' },
            ],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            compact: true,
            caption: R`$f_1$ : le point isolé $(2\,;1)$, sous un point vide`,
          },
          {
            kind: 'curvePlot',
            curves: morceauxOscillants((x) => Math.sin(1 / (x - 2)), 2, 0.5, 0.5 + 24 * Math.PI, Math.PI),
            xMin: 0,
            xMax: 4,
            xTicks: [1, 2, 3],
            yTicks: [-1, 1],
            fixedYRange: { min: -1.6, max: 1.6 },
            points: [{ x: 2, y: 0, label: '', tone: 'accent' }],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            compact: true,
            caption: R`$f_2$ : la courbe oscille sans fin près de $2$`,
          },
          {
            kind: 'curvePlot',
            curves: [{ fn: (x) => (Math.abs(x - 2) < 1e-9 ? 1 : Math.sin(x - 2) / (x - 2)), tone: 'accent', xMin: -6, xMax: 10 }],
            xMin: -6,
            xMax: 10,
            xTicks: [2],
            yTicks: [1],
            fixedYRange: { min: -0.5, max: 1.4 },
            points: [{ x: 2, y: 1, label: '', tone: 'accent' }],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            compact: true,
            caption: R`$f_3$ : pas de saut, la courbe passe par $(2\,;1)$`,
          },
          {
            kind: 'curvePlot',
            curves: [
              { fn: (x) => 2 * x - 3, tone: 'accent', xMin: 0, xMax: 2 },
              { fn: (x) => 3 * x + 1, tone: 'accent', xMin: 2, xMax: 3 },
            ],
            xMin: 0,
            xMax: 3.2,
            xTicks: [2],
            yTicks: [1, 7],
            fixedYRange: { min: -3.5, max: 10.5 },
            points: [
              { x: 2, y: 1, label: '', tone: 'accent', style: 'open' },
              { x: 2, y: 7, label: '(2 ; 7)', tone: 'accent', labelPos: 'left' },
            ],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            compact: true,
            caption: R`$f_4$ : un saut de $1$ à $7$`,
          },
          {
            kind: 'curvePlot',
            curves: [
              { fn: (x) => x + 1, tone: 'accent', xMin: -0.5, xMax: 2 },
              { fn: (x) => x - 2, tone: 'accent', xMin: 2, xMax: 4.5 },
            ],
            xMin: -0.5,
            xMax: 4.5,
            xTicks: [1, 2, 3],
            yTicks: [1, 3],
            fixedYRange: { min: -1, max: 4 },
            points: [
              { x: 2, y: 3, label: '(2 ; 3)', tone: 'accent', labelPos: 'right' },
              { x: 2, y: 0, label: '', tone: 'accent', style: 'open' },
            ],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            compact: true,
            caption: R`$f_5$ : un saut de $3$ à $0$`,
          },
        ],
      },
      {
        kind: 'exemple',
        badge: 'trois fonctions par morceaux en 0',
        formula: R`Ces fonctions sont-elles continues en $0$ ? a) $f(x) = 2x + 3$ si $x < 0$, $f(x) = x^2$ si $x \geq 0$. b) $f(x) = 5x - 3$ si $x < 0$, $f(x) = 4x^2 - 3$ si $x \geq 0$. c) $f(0) = 4$ et $f(x) = 3(x^2 + 4)$ si $x \neq 0$.`,
        steps: [
          {
            tag: 'a) deux morceaux qui ne se touchent pas',
            text: R`$f(0) = 0^2 = 0$. À gauche : $\lim\limits_{x \to 0^-} (2x + 3) = 3$. À droite : $\lim\limits_{x \to 0^+} x^2 = 0$. Les limites sont différentes : $f$ n'est pas continue en $0$.`,
          },
          {
            tag: 'b) deux morceaux qui se recollent',
            text: R`$f(0) = 4 \cdot 0 - 3 = -3$. À gauche : $\lim\limits_{x \to 0^-} (5x - 3) = -3$. À droite : $\lim\limits_{x \to 0^+} (4x^2 - 3) = -3$. Les trois valeurs sont égales : $f$ est continue en $0$.`,
          },
          {
            tag: 'c) un point isolé',
            text: R`$f(0) = 4$. Des deux côtés, $3(x^2 + 4)$ tend vers $12$. Comme $12 \neq 4$, $f$ n'est pas continue en $0$.`,
          },
        ],
        result: {
          tag: 'conclusion',
          text: R`Seule la fonction b) est continue en $0$.`,
        },
      },
      { kind: 'subheading', text: 'Le domaine de continuité' },
      {
        kind: 'definition',
        label: 'Domaine de continuité',
        items: [
          R`L'ensemble des réels en lesquels $f$ est continue est le **domaine de continuité** de $f$. On le note $\mathrm{dom}_c f$.`,
          R`Il est inclus dans le domaine : $\mathrm{dom}_c f \subset \mathrm{dom}\, f$.`,
        ],
      },
      {
        kind: 'para',
        text: R`Par exemple, $f_4$ est continue partout sauf en $2$ : $\mathrm{dom}_c f_4 = \mathbb{R} \setminus \{2\}$. Pour le parking, $\mathrm{dom}\, P = \left]0\,;5\right]$, et $P$ saute en $0{,}25$, $1$, $2$, $3$ et $4$.`,
      },
      {
        kind: 'para',
        text: R`La plupart des fonctions du cours sont continues en tout réel de leur domaine. Pour faire court, on dit qu'elles sont **partout continues**. Attention : cela ne veut pas dire « continues en tout réel », mais « continues en tout réel de leur domaine ».`,
      },
      {
        kind: 'rappel',
        label: 'Fonctions partout continues (on le démontre aux points 2 et 3)',
        items: [
          R`Les fonctions polynômes, dont les fonctions constantes et les fonctions du premier degré.`,
          R`La fonction inverse $x \mapsto \dfrac{1}{x}$ et les fonctions racines $x \mapsto \sqrt[n]{x}$.`,
          R`Les fonctions trigonométriques $\sin$, $\cos$ et $\tan$.`,
          R`Les sommes, produits, quotients et composées de fonctions partout continues.`,
        ],
      },
      {
        kind: 'piege',
        label: 'Lever le crayon n\'est qu\'une image',
        text: R`La courbe de $x \mapsto \dfrac{1}{x}$ a deux morceaux : on lève le crayon en $0$. Pourtant, cette fonction est partout continue. Le réel $0$ n'est pas dans son domaine : on ne se pose pas la question de la continuité en $0$. Pour juger, utilise toujours la définition, pas le crayon.`,
      },
      {
        kind: 'historique',
        titre: 'Euler et les fonctions « mixtes »',
        text: R`Le mathématicien suisse **Leonhard Euler** (1707–1783) appelait « continue » une fonction donnée par une seule formule. Une fonction donnée par au moins deux formules était « mixte ». Par exemple, $f(x) = 2x + 3$ si $x < 2$ et $f(x) = 4x - 5$ si $x \geq 2$. Sa courbe fait un saut en $2$. Mais une fonction « mixte » ne saute pas toujours, comme la fonction b) ci-dessus. On a donc cherché une autre définition, liée à la courbe tracée « sans lever le crayon ».`,
        image: {
          src: '/images/historique/euler.jpg',
          alt: 'Portrait de Leonhard Euler',
          caption: 'Leonhard Euler (1707–1783).',
        },
      },
      { kind: 'subheading', text: 'Choisir un paramètre pour recoller les morceaux' },
      {
        kind: 'para',
        text: R`Une fonction par morceaux peut dépendre d'un **paramètre** : une lettre qui remplace un nombre fixe. On cherche alors la valeur du paramètre qui supprime le saut.`,
      },
      {
        kind: 'methode',
        label: 'Méthode — trouver le paramètre qui rend f continue',
        items: [
          R`**Étape 1 —** Chaque morceau est un polynôme, une fraction, un sinus… Il est continu sur son intervalle. Seul le point de raccord pose question.`,
          R`**Étape 2 —** Au point de raccord $a$, calcule $f(a)$ avec le morceau qui contient $a$. Calcule la limite de l'autre morceau en $a$.`,
          R`**Étape 3 —** Écris l'égalité de ces deux valeurs. C'est une équation dont l'inconnue est le paramètre. Résous-la.`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'deux valeurs du paramètre qui recollent les morceaux',
        formula: R`Pour quelle(s) valeur(s) de $a$ la fonction $f(x) = (ax)^2 - a$ si $x \leq 2$, $f(x) = ax + 4$ si $x > 2$, est-elle continue ?`,
        steps: [
          {
            tag: 'les morceaux',
            text: R`Les deux morceaux sont des polynômes : $f$ est continue sur $\left]-\infty\,;2\right[$ et sur $\left]2\,;+\infty\right[$. Il reste à étudier $x = 2$.`,
          },
          {
            tag: 'l\'image de 2 et la limite à droite',
            text: R`$f(2) = (2a)^2 - a = 4a^2 - a$. C'est aussi la limite à gauche. À droite : $\lim\limits_{x \to 2^+} (ax + 4) = 2a + 4$.`,
          },
          {
            tag: 'l\'équation',
            text: R`$4a^2 - a = 2a + 4$ $\iff 4a^2 - 3a - 4 = 0$. Le discriminant vaut $\Delta = 9 + 64 = 73$.`,
          },
        ],
        result: {
          tag: 'deux solutions',
          text: R`$a = \dfrac{3 - \sqrt{73}}{8} \approx -0{,}693$ ou $a = \dfrac{3 + \sqrt{73}}{8} \approx 1{,}443$. Pour ces deux valeurs, $f$ est continue sur $\mathbb{R}$.`,
        },
      },
      {
        kind: 'exemple',
        badge: 'une seule valeur : un sinus divisé par x',
        formula: R`Pour quelle(s) valeur(s) de $a$ la fonction $f(x) = ax^2 - a$ si $x \leq 0$, $f(x) = \dfrac{(ax + 3)\sin x}{x}$ si $x > 0$, est-elle continue ?`,
        steps: [
          {
            tag: 'les morceaux',
            text: R`À gauche, un polynôme. À droite, un quotient de fonctions continues, avec $x \neq 0$. Il reste à étudier $x = 0$.`,
          },
          {
            tag: 'l\'image de 0',
            text: R`$f(0) = a \cdot 0^2 - a = -a$.`,
          },
          {
            tag: 'la limite à droite',
            text: R`$\dfrac{(ax + 3)\sin x}{x} = (ax + 3) \cdot \dfrac{\sin x}{x}$. Quand $x \to 0^+$, $ax + 3 \to 3$ et $\dfrac{\sin x}{x} \to 1$. La limite vaut $3$.`,
          },
        ],
        result: {
          tag: 'une solution',
          text: R`$-a = 3 \iff a = -3$. Pour $a = -3$, et seulement pour cette valeur, $f$ est continue.`,
        },
      },
      {
        kind: 'attention',
        label: 'Parfois, aucune valeur ne convient',
        text: R`Avec $f(x) = x^2 + a^2$ si $x \leq 0$ et $f(x) = x - 1$ si $x > 0$, on trouve $f(0) = a^2$ et une limite à droite égale à $-1$. L'équation $a^2 = -1$ n'a pas de solution : aucune valeur de $a$ ne rend $f$ continue.`,
      },
      {
        kind: 'atelier',
        tag: 'recoller-morceaux-widget',
        label: 'Manipule toi-même — recoller les morceaux',
        caption:
          'Choisis une fonction par morceaux. Fais varier le paramètre avec le curseur : le saut au point de raccord change. ' +
          'Le rond plein montre l’image du point de raccord, le rond vide la limite de l’autre morceau. ' +
          'Cherche la valeur qui supprime le saut, puis compare-la avec la solution de l’équation.',
      },
      {
        kind: 'application',
        titre: "Un chauffage qui saute, une température qui glisse",
        text: R`Un thermostat allume le chauffage quand la pièce descend sous $19$ °C. Il l'éteint quand elle dépasse $21$ °C. La puissance du radiateur fait donc des sauts : $0$ watt, puis $1\,500$ watts d'un coup, puis de nouveau $0$. Comme fonction du temps, elle est discontinue à chaque déclic. La température de la pièce, elle, ne saute jamais. Pour la changer, il faut chauffer ou refroidir beaucoup d'air et de murs, et cela prend du temps. La température est une fonction continue du temps. Grâce à l'écart entre $19$ °C et $21$ °C, le chauffage ne s'allume pas et ne s'éteint pas sans arrêt.`,
        domaines: ['Chauffage', 'Physique'],
      },
      {
        kind: 'entrainement',
        title: 'Continue en a ?',
        generatorId: '56gen75',
        description: [
          'Calcule f(a), puis la limite à gauche et la limite à droite d’une fonction par morceaux ou avec un point isolé. Décide ensuite si f est continue en a.',
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 75. Continue en a ? »',
      },
      {
        kind: 'entrainement',
        title: 'Rendre f continue : le paramètre',
        generatorId: '56gen76',
        description: [
          'Écris l’égalité entre l’image du point de raccord et la limite de l’autre morceau, puis résous l’équation en a. Il peut y avoir aucune, une ou deux valeurs.',
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 76. Rendre f continue : le paramètre »',
      },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════════════════════
  // Point 2 — synthèse 2 (2x + 3 en 4, critère 5.2), exercice 6 a–d, exercice 2 a–c et *12 en « Pour aller plus loin ».
  {
    id: 'critere-epsilon-delta',
    number: 2,
    title: 'Le critère ε–δ : démontrer qu\'une fonction est continue',
    kicker: 'pour tout ε > 0, il existe δ > 0 ; |x − a| < δ entraîne |f(x) − f(a)| < ε ; démonstrations',
    titreCourt: 'Critère ε–δ',
    partie: 'Continuité en un point',
    essentiel: [
      R`$f$ est continue en $a$ si $a \in \mathrm{dom}\, f$ et si, pour tout $\varepsilon > 0$, il existe $\delta > 0$ tel que $|x - a| < \delta$ entraîne $|f(x) - f(a)| < \varepsilon$.`,
      R`Pour démontrer, on écrit $|f(x) - f(a)| \leq k\,|x - a|$. Alors $\delta = \dfrac{\varepsilon}{k}$ convient.`,
    ],
    enTroisPhrases: [
      R`Ce point démontre la continuité avec deux marges, $\varepsilon$ et $\delta$.`,
      R`On fixe une marge $\varepsilon$ autour de $f(a)$, puis on cherche une distance $\delta$ autour de $a$.`,
      R`On ne calcule pas la limite en remplaçant $x$ par $a$ : ce serait supposer la continuité.`,
    ],
    cartes: [
      {
        question: R`Pour démontrer que $f(x) = 2x + 3$ est continue en $4$, quel $\delta$ choisis-tu ?`,
        reponse: R`$|f(x) - 11| = 2\,|x - 4|$, donc $\delta = \dfrac{\varepsilon}{2}$ convient.`,
      },
      {
        question: R`Pourquoi ne peut-on pas écrire $\lim\limits_{x \to 4} (2x + 3) = 2 \cdot 4 + 3$ pour démontrer la continuité en $4$ ?`,
        reponse: R`Remplacer $x$ par $4$ dans la limite, c'est déjà supposer que la limite égale l'image. C'est justement ce qu'on veut démontrer.`,
      },
      {
        question: R`Quel $\delta$ convient pour $f(x) = x^2$ en $2$ ?`,
        reponse: R`$\delta = \min\left(1\,;\dfrac{\varepsilon}{5}\right)$ : si $|x - 2| < 1$, alors $|x + 2| < 5$.`,
      },
      {
        question: R`Une fonction constante est-elle continue en tout réel ? Quel $\delta$ ?`,
        reponse: R`Oui : $|f(x) - f(a)| = 0 < \varepsilon$ pour tout $x$. N'importe quel $\delta > 0$ convient.`,
      },
    ],
    utilise: [
      {
        cible: '5e-6h/limites-et-asymptotes#definition-formelle',
        poids: 'indispensable',
        rappel: R`$\lim\limits_{x \to a} f(x) = b$ : pour toute marge $\varepsilon > 0$, il existe une distance $\delta > 0$ telle que $|x - a| < \delta$ entraîne $|f(x) - b| < \varepsilon$, pour tout $x$ du domaine.`,
      },
      {
        cible: '5e-6h/nombres-reels-suites#valeur-absolue',
        poids: 'utile',
        rappel: R`$|x - a|$ est la distance entre $x$ et $a$. Inégalité triangulaire : $|u + v| \leq |u| + |v|$.`,
      },
    ],
    blocks: [
      { kind: 'subheading', text: 'Pourquoi ne pas calculer la limite comme d\'habitude ?' },
      {
        kind: 'para',
        text: R`Prenons $f(x) = 2x + 3$. Le réel $4$ est dans son domaine, et $f(4) = 11$. Pour prouver que $f$ est continue en $4$, il faut établir que $\lim\limits_{x \to 4} f(x) = 11$.`,
      },
      {
        kind: 'para',
        text: R`On a envie d'écrire : $\lim\limits_{x \to 4} (2x + 3) = 2 \cdot 4 + 3 = 11$. Mais remplacer $x$ par $4$, c'est dire que la limite en $4$ égale l'image de $4$. On suppose alors que $f$ est continue, alors que c'est ce qu'on veut prouver. Il faut revenir à la définition de la limite.`,
      },
      {
        kind: 'intuition',
        label: 'Le défi des deux marges, avec f(a)',
        text: R`Reprends le jeu de [[5e-6h/limites-et-asymptotes#definition-formelle|la définition de la limite]]. Ton adversaire choisit une marge $\varepsilon$ autour de $f(a)$. Tu réponds par une distance $\delta$ autour de $a$. Tu gagnes si tous les $x$ assez proches de $a$ ont leur image dans la marge. La fonction est continue en $a$ si tu gagnes à tous les coups.`,
      },
      {
        kind: 'definition',
        label: 'Critère de continuité',
        items: [
          R`Soit $f$ une fonction de $\mathbb{R}$ dans $\mathbb{R}$, et $a$ un réel. $f$ est continue en $a$ si et seulement si :`,
          R`1) $a \in \mathrm{dom}\, f$ ;`,
          R`2) $(\forall \varepsilon \in \mathbb{R}_0^+)$ $(\exists \delta \in \mathbb{R}_0^+)$ $(\forall x \in \mathrm{dom}\, f) :$ $|x - a| < \delta \Rightarrow |f(x) - f(a)| < \varepsilon$.`,
        ],
      },
      {
        kind: 'para',
        text: R`Ce critère de continuité dit la même chose que la définition du point [[#continuite-reel]]. C'est la définition de la limite, avec $b = f(a)$. Le réel $a$ adhère bien au domaine, puisqu'il en fait partie. Rappel : la valeur absolue $|x - a|$ est la distance entre $x$ et $a$.`,
      },
      {
        kind: 'illustrationGroup',
        items: [
          {
            kind: 'curvePlot',
            curves: [{ fn: (x) => 2 + 0.5 * (x - 2) + 0.12 * (x - 2) ** 3, tone: 'accent' }],
            shadedRegions: [bandeEpsilon(2, 0.6, 0, 4), bandeDelta(2, 0.8, 0, 4)],
            xMin: 0,
            xMax: 4,
            xTicks: [1.2, 2, 2.8],
            xTickLabels: { 1.2: 'a − δ', 2: 'a', 2.8: 'a + δ' },
            yTicks: [1.4, 2, 2.6],
            yTickLabels: { 1.4: 'b − ε', 2: 'b', 2.6: 'b + ε' },
            fixedYRange: { min: 0, max: 4 },
            points: [{ x: 2, y: 2, label: '', tone: 'accent' }],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            compact: true,
            caption: R`Ici $b = f(a)$. Continue en $a$ : dans la bande verte, la courbe reste dans la bande orange`,
          },
          {
            kind: 'curvePlot',
            curves: [
              { fn: (x) => 1 + 0.4 * x, tone: 'accent', xMin: 0, xMax: 2 },
              { fn: (x) => 2.6 + 0.4 * (x - 2), tone: 'accent', xMin: 2, xMax: 4 },
            ],
            shadedRegions: [bandeEpsilon(2.6, 0.4, 0, 4), bandeDelta(2, 0.8, 0, 4)],
            xMin: 0,
            xMax: 4,
            xTicks: [1.2, 2, 2.8],
            xTickLabels: { 1.2: 'a − δ', 2: 'a', 2.8: 'a + δ' },
            yTicks: [2.2, 2.6, 3],
            yTickLabels: { 2.2: 'b − ε', 2.6: 'b', 3: 'b + ε' },
            fixedYRange: { min: 0, max: 4 },
            points: [
              { x: 2, y: 1.8, label: '', tone: 'accent', style: 'open' },
              { x: 2, y: 2.6, label: '', tone: 'accent' },
            ],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            compact: true,
            caption: R`Ici $b = f(a)$. Un saut en $a$ : à gauche de $a$, la courbe sort de la bande orange, même avec un $\delta$ minuscule`,
          },
        ],
      },
      {
        kind: 'exemple',
        badge: 'démontrer que 2x + 3 est continue en 4',
        formula: R`Démontre, avec le critère, que $f(x) = 2x + 3$ est continue en $4$.`,
        steps: [
          {
            tag: 'condition 1',
            text: R`$\mathrm{dom}\, f = \mathbb{R}$, donc $4 \in \mathrm{dom}\, f$. On a $f(4) = 11$.`,
          },
          {
            tag: 'l\'écart entre f(x) et f(4)',
            text: R`$|f(x) - f(4)| = |2x + 3 - 11|$ $= |2x - 8| = 2\,|x - 4|$.`,
          },
          {
            tag: 'choisir δ',
            text: R`Soit $\varepsilon > 0$. On pose $\delta = \dfrac{\varepsilon}{2}$. Si $|x - 4| < \delta$, alors $|f(x) - f(4)| = 2\,|x - 4|$ $< 2 \cdot \dfrac{\varepsilon}{2} = \varepsilon$.`,
          },
        ],
        result: {
          tag: 'conclusion',
          text: R`Pour tout $\varepsilon > 0$, $\delta = \dfrac{\varepsilon}{2}$ convient : $f$ est continue en $4$.`,
        },
      },
      {
        kind: 'para',
        text: R`En pratique, on trouve une valeur de $\delta$ qui dépend en général de $\varepsilon$. Tout $\delta$ plus petit convient aussi.`,
      },
      {
        kind: 'methode',
        label: 'Méthode — trouver δ pour démontrer la continuité en a',
        items: [
          R`**Étape 1 —** Calcule $f(a)$ et simplifie l'écart $|f(x) - f(a)|$.`,
          R`**Étape 2 —** Majore cet écart par $k\,|x - a|$, avec un nombre $k > 0$. Pour un écart du second degré, impose d'abord $|x - a| < 1$.`,
          R`**Étape 3 —** Pose $\delta = \dfrac{\varepsilon}{k}$ (ou le plus petit de $1$ et $\dfrac{\varepsilon}{k}$). Vérifie que $|x - a| < \delta$ entraîne $|f(x) - f(a)| < \varepsilon$.`,
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — 4x − 1 est continue en 3',
        blocks: [
          {
            kind: 'para',
            text: R`$f(x) = 4x - 1$ est définie sur $\mathbb{R}$, et $f(3) = 11$. L'écart vaut $|f(x) - f(3)| = |4x - 12| = 4\,|x - 3|$.`,
          },
          {
            kind: 'para',
            text: R`Soit $\varepsilon > 0$ et $\delta = \dfrac{\varepsilon}{4}$. Si $|x - 3| < \delta$, alors $|f(x) - f(3)| = 4\,|x - 3| < 4 \cdot \dfrac{\varepsilon}{4} = \varepsilon$. Donc $f$ est continue en $3$.`,
          },
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — x² est continue en 2',
        blocks: [
          {
            kind: 'para',
            text: R`$f(x) = x^2$ est définie sur $\mathbb{R}$, et $f(2) = 4$. L'écart vaut $|x^2 - 4| = |x - 2| \cdot |x + 2|$.`,
          },
          {
            kind: 'para',
            text: R`**Étape 1 — majorer.** On borne $|x + 2|$. Si $|x - 2| < 1$, alors $1 < x < 3$. Donc $3 < x + 2 < 5$, et $|x + 2| < 5$.`,
          },
          {
            kind: 'para',
            text: R`**Étape 2 — choisir δ.** Soit $\varepsilon > 0$ et $\delta = \min\left(1\,;\dfrac{\varepsilon}{5}\right)$, le plus petit des deux nombres. Si $|x - 2| < \delta$, on a à la fois $|x - 2| < 1$ et $|x - 2| < \dfrac{\varepsilon}{5}$.`,
          },
          {
            kind: 'para',
            text: R`**Étape 3 — conclure.** Alors $|x^2 - 4| = |x - 2| \cdot |x + 2| < \dfrac{\varepsilon}{5} \cdot 5 = \varepsilon$. Donc $f$ est continue en $2$.`,
          },
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — x et les fonctions constantes sont continues en tout réel',
        blocks: [
          {
            kind: 'para',
            text: R`**Fonction identité** : $f(x) = x$. Soit $a$ un réel et $\varepsilon > 0$. L'écart vaut $|f(x) - f(a)| = |x - a|$. Avec $\delta = \varepsilon$, $|x - a| < \delta$ entraîne $|f(x) - f(a)| < \varepsilon$.`,
          },
          {
            kind: 'para',
            text: R`**Fonction constante** : $f(x) = k$. Soit $a$ un réel et $\varepsilon > 0$. Pour tout $x$, $|f(x) - f(a)| = |k - k| = 0 < \varepsilon$. N'importe quel $\delta > 0$ convient.`,
          },
        ],
      },
      {
        kind: 'exemple',
        badge: 'quand aucun δ ne convient : un saut',
        formula: R`Avec le critère, montre que $f_4(x) = 2x - 3$ si $x < 2$, $f_4(x) = 3x + 1$ si $x \geq 2$, n'est pas continue en $2$.`,
        steps: [
          {
            tag: 'une marge',
            text: R`$f_4(2) = 7$. Prends la marge $\varepsilon = 1$.`,
          },
          {
            tag: 'n\'importe quel δ échoue',
            text: R`Soit $\delta > 0$. Il existe un $x$ entre $2 - \delta$ et $2$, avec $x > 1$. Alors $f_4(x) = 2x - 3$ est entre $-1$ et $1$. Donc $|f_4(x) - 7| > 6 > 1$.`,
          },
        ],
        result: {
          tag: 'conclusion',
          text: R`Pour $\varepsilon = 1$, aucun $\delta$ ne convient : $f_4$ n'est pas continue en $2$.`,
        },
      },
      {
        kind: 'historique',
        titre: 'Une fonction qui varie peu',
        text: R`En 1823, dans son cours à l'École polytechnique, **Augustin Cauchy** (1789–1857) explique qu'une fonction continue « varie peu quand sa variable varie peu ». Un peu avant, le Tchèque **Bernard Bolzano** (1781–1848) le disait avec une différence. Pour lui, $|f(x + w) - f(x)|$ peut devenir plus petite que n'importe quelle valeur donnée. C'est l'idée du critère : l'erreur sur l'image devient aussi petite qu'on veut, si l'erreur sur $x$ est assez petite.`,
        image: {
          src: '/images/historique/cauchy.jpg',
          alt: 'Portrait d\'Augustin Cauchy',
          caption: 'Augustin Louis Cauchy (1789–1857).',
        },
      },
      { kind: 'subheading', text: 'Pour aller plus loin (facultatif)' },
      {
        kind: 'para',
        text: R`Cette partie est facultative. Elle démontre que les sommes, les produits et les quotients de fonctions continues sont continus. Elle compare ensuite deux définitions de la limite.`,
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — la somme de deux fonctions continues en a (facultatif)',
        blocks: [
          {
            kind: 'para',
            text: R`On suppose $f$ et $g$ continues en $a$. Montrons que $f + g$ est continue en $a$. Le réel $a$ est dans les deux domaines, donc dans celui de $f + g$.`,
          },
          {
            kind: 'para',
            text: R`**Étape 1 — partager la marge.** Soit $\varepsilon > 0$. Il existe $\delta_1$ tel que $|x - a| < \delta_1 \Rightarrow |f(x) - f(a)| < \dfrac{\varepsilon}{2}$. Il existe $\delta_2$ tel que $|x - a| < \delta_2 \Rightarrow |g(x) - g(a)| < \dfrac{\varepsilon}{2}$.`,
          },
          {
            kind: 'para',
            text: R`**Étape 2 — additionner.** Soit $\delta$ le plus petit des deux. Si $|x - a| < \delta$, l'inégalité triangulaire donne $|(f + g)(x) - (f + g)(a)|$ $\leq |f(x) - f(a)| + |g(x) - g(a)|$ $< \dfrac{\varepsilon}{2} + \dfrac{\varepsilon}{2} = \varepsilon$.`,
          },
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — le produit de deux fonctions continues (facultatif)',
        blocks: [
          {
            kind: 'para',
            text: R`On suppose $f$ et $g$ continues en $a$. On écrit l'écart en deux morceaux : $f(x)g(x) - f(a)g(a)$ $= f(x)\big(g(x) - g(a)\big)$ $+ g(a)\big(f(x) - f(a)\big)$.`,
          },
          {
            kind: 'para',
            text: R`**Étape 1 — borner f(x).** Avec la marge $1$, il existe $\delta_1$ tel que $|x - a| < \delta_1 \Rightarrow |f(x) - f(a)| < 1$. Alors $|f(x)| < |f(a)| + 1$. On note $M = |f(a)| + 1$.`,
          },
          {
            kind: 'para',
            text: R`**Étape 2 — deux petites marges.** Soit $\varepsilon > 0$. Il existe $\delta_2$ tel que $|g(x) - g(a)| < \dfrac{\varepsilon}{2M}$. Il existe $\delta_3$ tel que $|f(x) - f(a)| < \dfrac{\varepsilon}{2(|g(a)| + 1)}$.`,
          },
          {
            kind: 'para',
            text: R`**Étape 3 — conclure.** Soit $\delta$ le plus petit des trois. Si $|x - a| < \delta$, l'écart est plus petit que $M \cdot \dfrac{\varepsilon}{2M} + |g(a)| \cdot \dfrac{\varepsilon}{2(|g(a)| + 1)}$. C'est moins que $\dfrac{\varepsilon}{2} + \dfrac{\varepsilon}{2} = \varepsilon$.`,
          },
          {
            kind: 'para',
            text: R`Si $f$ et $g$ sont partout continues, ce résultat vaut en tout réel $a$ : $f \cdot g$ est partout continue.`,
          },
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — le quotient de deux fonctions continues (facultatif)',
        blocks: [
          {
            kind: 'para',
            text: R`On suppose $f$ et $g$ continues en $a$, avec $g(a) \neq 0$. Comme $\dfrac{f}{g} = f \cdot \dfrac{1}{g}$, il suffit de montrer que $\dfrac{1}{g}$ est continue en $a$. Le produit fait le reste.`,
          },
          {
            kind: 'para',
            text: R`**Étape 1 — g(x) reste loin de 0.** Avec la marge $\dfrac{|g(a)|}{2}$, il existe $\delta_1$ tel que $|x - a| < \delta_1 \Rightarrow |g(x) - g(a)| < \dfrac{|g(a)|}{2}$. Alors $|g(x)| > \dfrac{|g(a)|}{2}$.`,
          },
          {
            kind: 'para',
            text: R`**Étape 2 — majorer l'écart.** Pour ces $x$ : $\left|\dfrac{1}{g(x)} - \dfrac{1}{g(a)}\right|$ $= \dfrac{|g(x) - g(a)|}{|g(x)| \cdot |g(a)|}$ $< \dfrac{2\,|g(x) - g(a)|}{|g(a)|^2}$.`,
          },
          {
            kind: 'para',
            text: R`**Étape 3 — conclure.** Soit $\varepsilon > 0$. Il existe $\delta_2$ tel que $|g(x) - g(a)| < \dfrac{\varepsilon\,|g(a)|^2}{2}$. Avec $\delta$ le plus petit de $\delta_1$ et $\delta_2$, l'écart est plus petit que $\varepsilon$.`,
          },
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — deux définitions de la limite, deux continuités ? (facultatif)',
        blocks: [
          {
            kind: 'para',
            text: R`Certains livres définissent la limite avec $0 < |x - a| < \delta$ : c'est la définition A, vue avec [[5e-6h/limites-et-asymptotes#definition-formelle|la définition de la limite]]. Elle demande aussi que $a$ adhère au domaine privé de $a$. La définition de la continuité change-t-elle de sens ?`,
          },
          {
            kind: 'para',
            text: R`**Cas 1 — a adhère au domaine privé de a.** Avec $b = f(a)$, la seule différence est le $x = a$. Pour lui, $|f(a) - f(a)| = 0 < \varepsilon$ est toujours vrai. Les deux définitions donnent la même continuité.`,
          },
          {
            kind: 'para',
            text: R`**Cas 2 — a est un point isolé du domaine.** Prends $\mathrm{dom}\, f = \{0\} \cup [1\,;2]$ et $f(0) = 5$. Avec la définition B, la limite en $0$ vaut $5 = f(0)$ : $f$ est continue en $0$.`,
          },
          {
            kind: 'para',
            text: R`Avec la définition A, le réel $0$ n'adhère pas à $[1\,;2]$ : il n'y a pas de limite en $0$. La même fonction n'est alors pas continue en $0$. Les deux définitions ne disent donc pas tout à fait la même chose.`,
          },
        ],
      },
      {
        kind: 'application',
        titre: "La marge d'erreur d'une usine",
        text: R`Une usine découpe des carreaux carrés de $20$ cm de côté. Leur aire doit valoir $400$ cm², à $1$ cm² près : c'est la marge $\varepsilon = 1$. Quelle erreur sur le côté la machine peut-elle se permettre ? C'est la question du critère : trouver $\delta$. Si le côté vaut $20 + h$, l'aire vaut $400 + 40h + h^2$. Avec $|h| < 0{,}02$, l'écart d'aire est inférieur à $40 \times 0{,}02 + 0{,}02^2 = 0{,}8004$, donc à $1$. Ainsi $\delta = 0{,}02$ cm, soit $0{,}2$ mm, convient. Les ingénieurs appellent ce $\delta$ une **tolérance**. Ils l'écrivent sur le plan de chaque pièce. La machine doit couper au moins aussi précisément.`,
        domaines: ['Industrie', 'Contrôle qualité'],
      },
      {
        kind: 'entrainement',
        title: 'Trouver δ pour ε',
        generatorId: '56gen80',
        description: [
          'Écris l’écart |f(x) − f(a)| avec une seule constante, puis trouve un δ qui convient pour une marge ε donnée : fonction affine, constante ou x². Tout δ plus petit est juste aussi.',
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 80. Trouver δ pour ε »',
      },
    ],
  },
]

export const recapItemsPoint: string[] = [
  R`**Continuité en un réel** : $f$ est continue en $a$ si $a \in \mathrm{dom}\, f$ et $\lim\limits_{x \to a} f(x) = f(a)$. On compare $f(a)$ avec la limite à gauche et la limite à droite.`,
  R`**Domaine de continuité** : $\mathrm{dom}_c f \subset \mathrm{dom}\, f$. « Partout continue » veut dire continue en tout réel du domaine.`,
  R`**Paramètre** : au point de raccord $a$, on écrit $f(a) =$ la limite de l'autre morceau, puis on résout l'équation.`,
  R`**Critère** : $(\forall \varepsilon > 0)$ $(\exists \delta > 0)$ $(\forall x \in \mathrm{dom}\, f) :$ $|x - a| < \delta \Rightarrow |f(x) - f(a)| < \varepsilon$. Si $|f(x) - f(a)| \leq k\,|x - a|$, alors $\delta = \dfrac{\varepsilon}{k}$.`,
]

export const formulaireGroupesPoint: FormulaireGroupe[] = [
  {
    title: 'Continuité en un réel',
    formulas: [
      { text: R`$f$ continue en $a \iff a \in \mathrm{dom}\, f$ et $\lim\limits_{x \to a} f(x) = f(a)$` },
      {
        text: R`$\lim\limits_{x \to a^-} f(x) = \lim\limits_{x \to a^+} f(x) = f(a)$`,
        condition: R`test pratique, surtout pour une fonction par morceaux`,
      },
      { text: R`$\mathrm{dom}_c f \subset \mathrm{dom}\, f$` },
      {
        text: R`Paramètre : $f(a) = \lim\limits_{x \to a^{\pm}} (\text{autre morceau})$`,
        condition: R`une équation dont l'inconnue est le paramètre : aucune, une ou plusieurs solutions`,
      },
    ],
  },
  {
    title: 'Critère ε–δ',
    formulas: [
      { text: R`$(\forall \varepsilon > 0)$ $(\exists \delta > 0) :$ $|x - a| < \delta \Rightarrow |f(x) - f(a)| < \varepsilon$` },
      { text: R`$|f(x) - f(a)| \leq k\,|x - a| \Rightarrow \delta = \dfrac{\varepsilon}{k}$` },
      { text: R`$f(x) = mx + p$ : $\delta = \dfrac{\varepsilon}{|m|}$ ($m \neq 0$) ; $f$ constante : tout $\delta > 0$` },
      { text: R`$f(x) = x^2$ en $a$ : $\delta = \min\left(1\,;\dfrac{\varepsilon}{2|a| + 1}\right)$` },
    ],
  },
]
