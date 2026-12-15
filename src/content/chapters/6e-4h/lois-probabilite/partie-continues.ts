import type { ChapterSection } from '../../../types'

/**
 * 6e (4h) — Variables aléatoires et lois de probabilités, partie « Variables aléatoires continues » (points 5 à 7).
 * Manuel 4h, chapitre 7 : exploration 3 (la roue graduée de 0 à 12), synthèses 5 (7.13–7.16 : variable continue,
 * densité, fonction de répartition, propriétés, E et V par des intégrales), 6 (tableau « discrète ou continue ? »)
 * et 7 (7.17–7.19 : loi uniforme sur [a ; b], E, V, σ ; loi uniforme sur [0 ; 1] et fonction ALEA ; figures 9 et 10
 * refaites), exercices 5, 6, 19, 32 b reformulés.
 * Imprécisions du manuel corrigées : 7.14 mélange I et [u ; v] (un seul intervalle [u ; v] ici) ; p. 231, c'est la
 * PROBABILITÉ (pas la densité) qui est l'aire du rectangle, et la légende s'écrit P(0,12 < X < 0,33) (X majuscule) ;
 * ex. 5, f(x) = x/3 + 1/6 sur [0 ; 3] a une aire de 2 : ce n'est pas une densité — l'exemple résolu prend
 * f(x) = x/9 + 1/6 (aire 1/2 + 1/2 = 1), et le piège montre l'autre.
 * Repris de `6e-6h/variables-aleatoires` (inchangé) : textes, figure de la densité « parabole » (réglage « Parabole du
 * cours » de `densite-repartition-widget`), exemples du bus et du train. La démonstration de E et V de la loi uniforme
 * suit l'exercice 6 du manuel (V par la définition 7.16).
 * Cartes : 64gen87 et 64gen86 (point 5), 64gen88 (point 6), 64gen89 (point 7).
 * Nombres recalculés : `scratchpad/6e4h/ch7/cours/calculs.py`.
 */

const R = String.raw
const OU = '6e (4h) → « 7. Variables aléatoires et lois de probabilités »'

const parabole = (t: number) => Math.pow(t - 3, 2) / 36 + 1 / 12
const trapeze = (t: number) => t / 9 + 1 / 6

export const sectionsContinues: ChapterSection[] = [
  {
    id: 'variable-continue',
    number: 5,
    title: 'Qu’est-ce qu’une variable aléatoire continue ? Sa densité et sa fonction de répartition',
    kicker: 'P(a ≤ X ≤ b) = ∫ f(t) dt de a à b ; F(x) = P(X ≤ x) ; F′ = f ; P(X = a) = 0',
    titreCourt: 'Variable continue et densité',
    partie: 'Variables aléatoires continues',
    essentiel: [
      R`Une variable aléatoire **continue** peut prendre toutes les valeurs réelles d'un intervalle. La probabilité qu'elle prenne une valeur précise est nulle : $P(X = a) = 0$.`,
      R`Sa **densité de probabilité** $f$ est continue et positive, d'aire totale 1 : $\displaystyle\int_u^v f(t)\,dt = 1$. Une probabilité est une aire : $P(a \leq X \leq b) = \displaystyle\int_a^b f(t)\,dt$.`,
      R`$F(x) = P(X \leq x)$, $F' = f$, et $E(X) = \displaystyle\int_u^v t\,f(t)\,dt$.`,
    ],
    enTroisPhrases: [
      R`Une variable continue prend toutes les valeurs d'un intervalle, comme une mesure.`,
      R`Une probabilité est une aire sous la densité : $P(a \leq X \leq b) = \int_a^b f(t)\,dt$.`,
      R`$P(X = a) = 0$ : inégalité stricte ou large, c'est la même probabilité.`,
    ],
    cartes: [
      { question: R`Une flèche s'arrête au hasard sur une roue graduée de 0 à 12. Probabilité qu'elle s'arrête entre 1 et 2 ? Exactement sur $2{,}576$ ?`, reponse: R`$\dfrac{1}{12}$, et $0$ : une valeur précise a une probabilité nulle.` },
      { question: R`$f(x) = \dfrac{x}{9} + \dfrac{1}{6}$ sur $[0\,;3]$ est-elle une densité ?`, reponse: R`Oui : elle est positive et $\displaystyle\int_0^3 f(x)\,dx = \dfrac{1}{2} + \dfrac{1}{2} = 1$.` },
      { question: R`Quel lien entre la fonction de répartition $F$ et la densité $f$ ?`, reponse: R`$F' = f$, et $P(a < X \leq b) = F(b) - F(a)$.` },
    ],
    utilise: [
      {
        cible: '6e-4h/integrales-primitives#theoreme-fondamental',
        poids: 'indispensable',
        rappel: R`Si $F$ est une primitive de $f$, alors $\displaystyle\int_a^b f(x)\,dx = F(b) - F(a)$. Pour une fonction positive, cette intégrale est l'aire sous la courbe entre $a$ et $b$.`,
      },
    ],
    blocks: [
      {
        kind: 'intuition',
        label: 'Une flèche qui tourne',
        text: R`Une roue est graduée de 0 à 12, comme une horloge. On lance la flèche ; elle s'arrête au hasard. Elle peut s'arrêter sur 3, mais aussi sur $2{,}576$ ou sur $5{,}891$ : sur n'importe quel réel de $[0\,;12]$. On ne peut plus faire la liste des valeurs une par une.`,
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — où s’arrête la flèche de la roue ?',
        blocks: [
          { kind: 'para', text: R`**Énoncé.** La flèche de la roue graduée de 0 à 12 s'arrête au hasard. $X$ est le point de la roue où elle s'arrête. Quelle est la probabilité qu'elle s'arrête entre 1 et 2 ? Entre 10 et 12 ? Entre 5 et 8 ? Entre $1{,}5$ et $6{,}25$ ? Exactement sur $2{,}576$ ?` },
          { kind: 'para', text: R`Les 12 intervalles entre deux graduations ont la même chance : chacun a la probabilité $\dfrac{1}{12}$. Plus généralement, la probabilité d'un intervalle est sa longueur divisée par 12.` },
          { kind: 'para', text: R`Entre 1 et 2 : $\dfrac{1}{12}$. Entre 10 et 12 : $\dfrac{2}{12} = \dfrac{1}{6}$. Entre 5 et 8 : $\dfrac{3}{12} = \dfrac{1}{4}$. Entre $1{,}5$ et $6{,}25$ : $\dfrac{4{,}75}{12} = \dfrac{19}{48}$.` },
          { kind: 'para', text: R`Exactement sur $2{,}576$ : un intervalle de longueur 0, donc une probabilité nulle.` },
        ],
      },
      {
        kind: 'para',
        text: R`Une valeur précise a une probabilité nulle. Sinon, avec une infinité de valeurs, la somme des probabilités serait infinie, et pas égale à 1. On ne peut donc pas donner une loi valeur par valeur. On donne seulement la probabilité d'un **intervalle**.`,
      },
      {
        kind: 'definition',
        label: 'Variable aléatoire continue (7.13)',
        items: [R`Une **variable aléatoire continue** est une variable aléatoire qui peut prendre toutes les valeurs réelles d'un intervalle.`],
      },
      {
        kind: 'definition',
        label: 'Densité de probabilité (7.14)',
        items: [
          R`Les valeurs de $X$ forment un intervalle $[u\,;v]$. Une **densité de probabilité** sur $[u\,;v]$ est une fonction $f$ définie, continue et positive sur $[u\,;v]$, telle que $\displaystyle\int_u^v f(t)\,dt = 1$.`,
          R`Pour tout intervalle $[a\,;b]$ contenu dans $[u\,;v]$ : $P(a \leq X \leq b) = \displaystyle\int_a^b f(t)\,dt$.`,
        ],
      },
      {
        kind: 'para',
        text: R`La probabilité d'un intervalle $[a\,;b]$ est donc l'**aire** sous la courbe de $f$, entre les droites $x = a$ et $x = b$ ([[6e-4h/integrales-primitives#aire-courbe]]). Ce n'est jamais une valeur $f(t)$ lue en un point.`,
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'curvePlot',
          curves: [{ fn: parabole, tone: 'accent', xMin: 0, xMax: 6 }],
          shadedRegions: [{ from: 2, to: 4, upper: parabole, tone: 'accent' }],
          textLabels: [
            { x: 1.1, y: 0.31, text: 'y = f(t)', tone: 'ink', anchor: 'middle' },
            { x: 3, y: 0.04, text: 'P(a ≤ X ≤ b)', tone: 'accent', anchor: 'middle' },
          ],
          xMin: 0,
          xMax: 6,
          xTicks: [0, 2, 4, 6],
          xTickLabels: { 0: 'u', 2: 'a', 4: 'b', 6: 'v' },
          fixedYRange: { min: 0, max: 0.4 },
          xAxisLabel: 't',
          yAxisLabel: 'f(t)',
          caption: R`Une densité de probabilité $f$ sur $[u\,;v]$ : l'aire totale sous la courbe vaut 1. L'aire de la zone teintée, entre $a$ et $b$, vaut $P(a \leq X \leq b)$.`,
        },
      },
      {
        kind: 'definition',
        label: 'Fonction de répartition (7.15)',
        items: [
          R`La **fonction de répartition** d'une variable aléatoire continue $X$ est la fonction $F$ définie sur $\mathbb{R}$ par $F(x) = P(X \leq x)$.`,
          R`Pour $x$ dans $[u\,;v]$, $F(x) = \displaystyle\int_u^x f(t)\,dt$ ; $F(x) = 0$ avant $u$ et $F(x) = 1$ après $v$. Son graphique est une courbe continue, et non plus un escalier.`,
        ],
      },
      { kind: 'subheading', text: 'Propriétés de la fonction de répartition et de la densité' },
      {
        kind: 'list',
        items: [
          R`$F$ est dérivable sur $]u\,;v[$ et sa dérivée est la densité : $F' = f$.`,
          R`$F$ est croissante : elle part de 0 et monte jusqu'à 1.`,
          R`Pour tous réels $a < b$ de $[u\,;v]$ : $P(X = a) = 0$ ;`,
          R`$P(X < a) = P(X \leq a) = F(a)$ ;`,
          R`$P(X > a) = P(X \geq a) = 1 - F(a)$ ;`,
          R`$P(a < X < b) = P(a \leq X < b)$ $= P(a < X \leq b)$ $= P(a \leq X \leq b) = F(b) - F(a)$.`,
        ],
      },
      {
        kind: 'atelier',
        tag: 'densite-repartition-widget',
        label: 'Manipule toi-même : densité et fonction de répartition',
        caption:
          'Choisis une densité sur [0 ; 6] et déplace a et b. L’aire sous f entre a et b est la longueur du segment ' +
          'F(b) − F(a) sur le graphique de F. La tangente à F en b a pour pente f(b), car F′ = f. Fais a = b : l’aire ' +
          'devient nulle, P(X = a) = 0. La « parabole du cours » est la densité de la figure ci-dessus.',
      },
      {
        kind: 'astuce',
        label: 'Strict ou large : aucune différence pour une variable continue',
        text: R`Comme $P(X = a) = 0$, ajouter ou retirer une borne ne change pas la probabilité d'un intervalle. Pour une variable discrète, c'est l'inverse : la valeur $X = k$ a sa propre probabilité (point [[#variable-discrete]]).`,
      },
      {
        kind: 'definition',
        label: 'Espérance, variance et écart-type (7.16)',
        items: [
          R`Pour une variable aléatoire continue $X$ de densité $f$ sur $[u\,;v]$ :`,
          R`$E(X) = \displaystyle\int_u^v t \cdot f(t)\,dt$ et $V(X)$ $= \displaystyle\int_u^v [t - E(X)]^2 \cdot f(t)\,dt$.`,
          R`L'écart-type est la racine carrée de la variance : $\sigma(X) = \sqrt{V(X)}$.`,
        ],
      },
      {
        kind: 'intuition',
        label: 'Une somme devient une intégrale',
        text: R`L'idée ne change pas : $E(X)$ reste une moyenne pondérée, et $\sigma(X)$ mesure la dispersion. Seul l'outil change. Les valeurs ne se comptent plus une par une : la somme des $p_i\,x_i$ devient l'intégrale de $t\,f(t)$.`,
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — vérifier une densité, puis calculer avec elle',
        blocks: [
          { kind: 'para', text: R`**Énoncé.** On donne $f(x) = \dfrac{x}{9} + \dfrac{1}{6}$ si $0 \leq x \leq 3$, et $f(x) = 0$ sinon. Justifie que $f$ est une densité de probabilité sur $[0\,;3]$. Calcule ensuite $P(1 \leq X \leq 2)$, la fonction de répartition $F$ sur $[0\,;3]$, $E(X)$ et $V(X)$.` },
          { kind: 'para', text: R`Sur $[0\,;3]$, $f$ est continue et positive. Une primitive de $f$ est $\dfrac{x^2}{18} + \dfrac{x}{6}$. Donc $\displaystyle\int_0^3 f(x)\,dx = \dfrac{9}{18} + \dfrac{3}{6} = \dfrac{1}{2} + \dfrac{1}{2}$ $= 1$ : $f$ est bien une densité.` },
          { kind: 'para', text: R`$F(x) = \displaystyle\int_0^x f(t)\,dt = \dfrac{x^2}{18} + \dfrac{x}{6}$ sur $[0\,;3]$. On vérifie $F(0) = 0$ et $F(3) = 1$.` },
          { kind: 'para', text: R`$P(1 \leq X \leq 2) = F(2) - F(1)$ $= \left(\dfrac{4}{18} + \dfrac{2}{6}\right) - \left(\dfrac{1}{18} + \dfrac{1}{6}\right)$ $= \dfrac{3}{18} + \dfrac{1}{6} = \dfrac{1}{3}$.` },
          { kind: 'para', text: R`$E(X) = \displaystyle\int_0^3 x\left(\dfrac{x}{9} + \dfrac{1}{6}\right)dx$ $= \left[\dfrac{x^3}{27} + \dfrac{x^2}{12}\right]_0^3$ $= 1 + \dfrac{9}{12} = 1{,}75$.` },
          { kind: 'para', text: R`$V(X)$ $= \displaystyle\int_0^3 (x - 1{,}75)^2 f(x)\,dx$. Le calcul donne $V(X) = \dfrac{11}{16} = 0{,}6875$, donc $\sigma(X) \approx 0{,}829$.` },
          {
            kind: 'illustration',
            illustration: {
              kind: 'curvePlot',
              curves: [{ fn: trapeze, tone: 'accent', xMin: 0, xMax: 3 }],
              shadedRegions: [{ from: 1, to: 2, upper: trapeze, tone: 'accent' }],
              textLabels: [{ x: 1.5, y: 0.12, text: '1/3', tone: 'accent', anchor: 'middle' }],
              xMin: 0,
              xMax: 3.4,
              xTicks: [1, 2, 3],
              yTicks: [1 / 6, 0.5],
              yTickLabels: { [1 / 6]: '1/6', 0.5: '1/2' },
              fixedYRange: { min: 0, max: 0.62 },
              xAxisLabel: 'x',
              yAxisLabel: 'f(x)',
              caption: R`La densité $f(x) = \dfrac{x}{9} + \dfrac{1}{6}$ sur $[0\,;3]$ : un trapèze d'aire 1. La zone teintée vaut $P(1 \leq X \leq 2) = \dfrac{1}{3}$.`,
            },
          },
        ],
      },
      {
        kind: 'piege',
        text: R`Vérifie toujours l'aire totale. La fonction $g(x) = \dfrac{x}{3} + \dfrac{1}{6}$ sur $[0\,;3]$ est positive, mais $\displaystyle\int_0^3 g(x)\,dx = \dfrac{3}{2} + \dfrac{1}{2} = 2$. Ce n'est donc **pas** une densité. Et la valeur $f(2)$ n'est pas une probabilité : seule une aire en est une.`,
      },
      {
        kind: 'entrainement',
        title: 'Densité de probabilité',
        generatorId: '64gen87',
        description: ['Trouve le nombre k pour que l’aire totale vaille 1, puis calcule des probabilités comme des aires et l’espérance.'],
        chantier: '6e-4h',
        whereLabel: OU,
      },
      {
        kind: 'entrainement',
        title: 'Fonction de répartition',
        generatorId: '64gen86',
        description: ['Lis une fonction de répartition, en escalier ou continue : probabilités d’intervalles, contraire, et lien avec la densité.'],
        chantier: '6e-4h',
        whereLabel: OU,
      },
    ],
  },

  {
    id: 'discrete-ou-continue',
    number: 6,
    title: 'Variable aléatoire discrète ? Variable aléatoire continue ?',
    kicker: 'compter → somme ; mesurer → intégrale',
    titreCourt: 'Discrète ou continue',
    partie: 'Variables aléatoires continues',
    essentiel: [
      R`On **compte** : la variable est discrète, et on calcule avec des **sommes**. On **mesure** une grandeur sur un intervalle : la variable est continue, et on calcule avec des **intégrales**.`,
      R`$E(X) = \sum p_i\,x_i$ devient $E(X) = \displaystyle\int_u^v t\,f(t)\,dt$ : mêmes notions, deux outils.`,
    ],
    enTroisPhrases: [
      R`On décide si une variable est discrète ou continue.`,
      R`On compte : elle est discrète, et on calcule avec des sommes.`,
      R`On mesure sur un intervalle : elle est continue, et on calcule avec des intégrales.`,
    ],
    cartes: [
      { question: R`Le temps d'attente à un guichet est-il une variable discrète ou continue ?`, reponse: R`Continue : c'est une mesure sur un intervalle ; on calcule avec une intégrale.` },
      { question: R`Le nombre de « pile » en 10 lancers est-il discret ou continu ?`, reponse: R`Discret : ses valeurs sont $0, 1, \ldots, 10$.` },
      { question: R`Quelle formule continue correspond à $E(X) = \sum p_i\,x_i$ ?`, reponse: R`$E(X) = \displaystyle\int_u^v t\,f(t)\,dt$.` },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`Les deux sortes de variables ont les mêmes notions : loi, fonction de répartition, espérance, variance, écart-type. Mais elles ne les calculent pas avec le même outil.`,
      },
      {
        kind: 'featureTable',
        headers: ['', 'Variable aléatoire discrète', 'Variable aléatoire continue'],
        rows: [
          ['Nombre de valeurs', 'fini, ou qu’on peut numéroter une à une', 'infini : tout un intervalle'],
          ['Probabilité', 'la **loi de probabilité** donne la probabilité de chaque valeur de $X$', 'la **densité** donne la probabilité qu’une valeur soit dans un intervalle ; $P(X = a) = 0$'],
          ['Fonction de répartition', 'somme de probabilités (un escalier)', 'intégrale de la densité (une courbe continue)'],
          ['Espérance', R`$\displaystyle E(X) = \sum_{i=1}^{n} p_i\,x_i$`, R`$\displaystyle E(X) = \int_u^v t\,f(t)\,dt$`],
          ['Variance', R`$\displaystyle V(X) = \sum_{i=1}^{n} p_i\,[x_i - E(X)]^2$`, R`$\displaystyle V(X)$ $= \int_u^v [t - E(X)]^2 f(t)\,dt$`],
          ['Écart-type', R`$\sigma(X) = \sqrt{V(X)}$`, R`$\sigma(X) = \sqrt{V(X)}$`],
        ],
      },
      {
        kind: 'astuce',
        label: 'Passer d’une colonne à l’autre',
        text: R`Chaque formule continue se lit comme sa jumelle discrète. On remplace la somme $\sum$ par une intégrale $\int$, et la probabilité $p_i$ d'une valeur par $f(t)\,dt$. L'écart-type s'écrit de la même façon dans les deux colonnes.`,
      },
      {
        kind: 'methode',
        label: 'Discrète ou continue ? La question à se poser',
        items: [
          R`**Compte-t-on** quelque chose (des personnes, des pannes, des succès, des points) ? Les valeurs se numérotent : la variable est **discrète**. On calcule avec des sommes, et $P(X = a)$ peut ne pas être nulle.`,
          R`**Mesure-t-on** une grandeur (un temps, une longueur, une masse, un angle) qui peut prendre toutes les valeurs d'un intervalle ? La variable est **continue**. On calcule avec des intégrales, et $P(X = a) = 0$.`,
          R`Une mesure arrondie (une taille notée au centimètre) donne des valeurs isolées. Mais la grandeur mesurée, elle, est continue.`,
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — classer six variables aléatoires',
        blocks: [
          { kind: 'para', text: R`**Énoncé.** Dis si chaque variable est discrète ou continue, et avec quel outil on calcule une probabilité. (1) Le nombre d'appels reçus par un standard en une heure. (2) Le temps d'attente à un guichet. (3) Le nombre de « pile » en 10 lancers. (4) La masse d'une pomme. (5) La note entière d'un élève, sur 20. (6) Le point où s'arrête la flèche d'une roue.` },
          {
            kind: 'featureTable',
            headers: ['Variable', 'Nature, outil', 'Remarque'],
            rows: [
              ['Appels en une heure', 'discrète, somme', 'valeurs 0, 1, 2, …'],
              ['Temps d’attente', 'continue, intégrale', R`$P(X = 3) = 0$`],
              ['« Pile » en 10 lancers', 'discrète, somme', 'loi binomiale (point [[#loi-binomiale]])'],
              ['Masse d’une pomme', 'continue, intégrale', 'souvent une loi normale (point [[#loi-normale]])'],
              ['Note entière sur 20', 'discrète, somme', '21 valeurs possibles'],
              ['Point d’arrêt de la flèche', 'continue, intégrale', 'loi uniforme (point [[#loi-uniforme-continue]])'],
            ],
          },
        ],
      },
      {
        kind: 'entrainement',
        title: 'Discrète ou continue ?',
        generatorId: '64gen88',
        description: ['Classe la variable d’une situation : on compte ou on mesure ? Puis choisis l’outil de calcul : une somme ou une intégrale.'],
        chantier: '6e-4h',
        whereLabel: OU,
      },
    ],
  },

  {
    id: 'loi-uniforme-continue',
    number: 7,
    title: 'Qu’est-ce qu’une loi uniforme continue ?',
    kicker: 'densité 1/(b − a) sur [a ; b] ; E(X) = (a + b)/2 ; V(X) = (b − a)²/12 ; sur [0 ; 1], P(a < X < b) = b − a',
    titreCourt: 'Loi uniforme continue',
    partie: 'Variables aléatoires continues',
    essentiel: [
      R`La **loi uniforme** sur $[a\,;b]$ a une densité constante, $f(x) = \dfrac{1}{b-a}$ sur $[a\,;b]$ et 0 ailleurs. Deux intervalles de même longueur ont la même probabilité.`,
      R`$E(X) = \dfrac{a+b}{2}$, $V(X) = \dfrac{(b-a)^2}{12}$ et $\sigma(X) = \dfrac{b-a}{2\sqrt{3}}$.`,
      R`Sur $[0\,;1]$ : $P(a < X < b) = b - a$. C'est le choix « au hasard » de la fonction ALEA d'un tableur.`,
    ],
    enTroisPhrases: [
      R`Avec la loi uniforme, toutes les valeurs de $[a\,;b]$ ont les mêmes chances.`,
      R`La densité vaut $\dfrac{1}{b-a}$ ; la probabilité d'un intervalle dépend seulement de sa longueur.`,
      R`$E(X) = \dfrac{a+b}{2}$ : c'est le milieu de l'intervalle.`,
    ],
    cartes: [
      { question: R`Un bus passe toutes les 20 minutes. Probabilité d'attendre au plus 5 minutes ?`, reponse: R`$\dfrac{5}{20} = 0{,}25$.` },
      { question: R`$X$ suit la loi uniforme sur $[-1\,;4]$. Que valent sa densité, $E(X)$ et $V(X)$ ?`, reponse: R`$f(x) = \dfrac{1}{5}$ sur $[-1\,;4]$, $E(X) = \dfrac{3}{2}$ et $V(X) = \dfrac{25}{12}$.` },
      { question: R`$X$ suit la loi uniforme sur $[0\,;1]$. Que vaut $P(0{,}12 < X < 0{,}33)$ ?`, reponse: R`$0{,}33 - 0{,}12 = 0{,}21$.` },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`Revenons à la roue graduée de 0 à 12. Les 12 intervalles entre deux graduations ont la même probabilité, $\dfrac{1}{12}$. C'est vrai pour tous les intervalles de même longueur. Par exemple, coupons chaque intervalle en deux : on obtient 24 petits intervalles, chacun de probabilité $\dfrac{1}{24}$.`,
      },
      {
        kind: 'definition',
        label: 'Loi uniforme sur un intervalle [a ; b] (7.17)',
        items: [
          R`La **loi uniforme** sur $[a\,;b]$ est la loi continue dont la densité est constante sur $[a\,;b]$ :`,
          R`$f(x) = \begin{cases} \dfrac{1}{b-a} & \text{si } a \leq x \leq b \\ 0 & \text{si } x < a \text{ ou } x > b \end{cases}$`,
          R`Pour $[c\,;d]$ contenu dans $[a\,;b]$ : $P(c \leq X \leq d) = \dfrac{d-c}{b-a}$. Seule la **longueur** de l'intervalle compte, pas sa position.`,
        ],
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: () => 1 / 12, tone: 'accent', xMin: 0, xMax: 12 },
            { fn: () => 0, tone: 'accent', xMin: -1.5, xMax: 0 },
            { fn: () => 0, tone: 'accent', xMin: 12, xMax: 13.5 },
          ],
          shadedRegions: [
            { from: 1, to: 4, upper: () => 1 / 12, tone: 'accent' },
            { from: 7, to: 10, upper: () => 1 / 12, tone: 'good' },
          ],
          xMin: -1.5,
          xMax: 13.5,
          xTicks: [0, 1, 4, 7, 10, 12],
          yTicks: [1 / 12],
          yTickLabels: { [1 / 12]: '1/12' },
          fixedYRange: { min: 0, max: 0.12 },
          xAxisLabel: 'x',
          yAxisLabel: 'f(x)',
          caption: R`La densité de la roue : la loi uniforme sur $[0\,;12]$. Les zones $[1\,;4]$ et $[7\,;10]$ ont la même longueur (3) : elles ont la même probabilité, $\dfrac{3}{12} = \dfrac{1}{4}$.`,
        },
      },
      {
        kind: 'definition',
        label: 'Espérance, variance et écart-type (7.18)',
        items: [
          R`Si $X$ suit la loi uniforme sur $[a\,;b]$ : $E(X) = \dfrac{a+b}{2}$, $V(X) = \dfrac{(b-a)^2}{12}$ et $\sigma(X) = \dfrac{b-a}{2\sqrt{3}}$.`,
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — E(X) = (a + b) ÷ 2 et V(X) = (b − a)² ÷ 12',
        blocks: [
          { kind: 'para', text: R`La densité vaut une constante $k$ sur $[a\,;b]$, et 0 ailleurs. Son aire vaut 1 : $\displaystyle\int_a^b k\,dx = k(b-a) = 1$, donc $k = \dfrac{1}{b-a}$.` },
          { kind: 'para', text: R`$E(X) = \displaystyle\int_a^b \dfrac{t}{b-a}\,dt$ $= \dfrac{1}{b-a}\left[\dfrac{t^2}{2}\right]_a^b = \dfrac{b^2 - a^2}{2(b-a)}$. Comme $b^2 - a^2 = (b-a)(b+a)$, $E(X) = \dfrac{a+b}{2}$.` },
          { kind: 'para', text: R`Notons $m = \dfrac{a+b}{2}$. Par définition, $V(X) = \displaystyle\int_a^b \dfrac{(t-m)^2}{b-a}\,dt$ $= \dfrac{1}{b-a}\left[\dfrac{(t-m)^3}{3}\right]_a^b$.` },
          { kind: 'para', text: R`Or $b - m = \dfrac{b-a}{2}$ et $a - m = -\dfrac{b-a}{2}$. Donc $(b-m)^3 - (a-m)^3 = 2\left(\dfrac{b-a}{2}\right)^3$ $= \dfrac{(b-a)^3}{4}$.` },
          { kind: 'para', text: R`$V(X) = \dfrac{1}{b-a} \cdot \dfrac{(b-a)^3}{12}$ $= \dfrac{(b-a)^2}{12}$, et $\sigma(X) = \dfrac{b-a}{\sqrt{12}} = \dfrac{b-a}{2\sqrt{3}}$.` },
        ],
      },
      {
        kind: 'exemple',
        badge: 'une densité constante sur [−1 ; 4]',
        formula: R`$X$ a pour densité $f(x) = k$ sur $[-1\,;4]$ et $f(x) = 0$ ailleurs. Détermine $k$, $E(X)$, $V(X)$ et la fonction de répartition $F$ sur $[-1\,;4]$.`,
        steps: [
          { tag: 'k', text: R`$k \cdot (4 - (-1)) = 1$, donc $k = \dfrac{1}{5}$` },
          { tag: 'espérance', text: R`$E(X) = \dfrac{-1 + 4}{2} = \dfrac{3}{2}$` },
          { tag: 'variance', text: R`$V(X) = \dfrac{5^2}{12} = \dfrac{25}{12}$, donc $\sigma(X) \approx 1{,}443$` },
          { tag: 'répartition', text: R`$F(x) = \displaystyle\int_{-1}^x \dfrac{1}{5}\,dt = \dfrac{x+1}{5}$ sur $[-1\,;4]$` },
        ],
        result: { tag: 'résultat', text: R`$k = \dfrac{1}{5}$ ; $E(X) = \dfrac{3}{2}$ ; $V(X) = \dfrac{25}{12}$ ; $F(x) = \dfrac{x+1}{5}$` },
      },
      {
        kind: 'exemple',
        badge: 'attendre un bus qui passe toutes les 20 minutes',
        formula: R`Un bus passe toutes les 20 minutes. Tu arrives à l'arrêt au hasard : ton temps d'attente $X$, en minutes, suit la loi uniforme sur $[0\,;20]$. Calcule la probabilité d'attendre au plus 5 minutes, puis plus de 12 minutes. Calcule aussi $E(X)$ et $\sigma(X)$.`,
        steps: [
          { tag: 'au plus 5 min', text: R`$P(X \leq 5) = \dfrac{5 - 0}{20} = 0{,}25$` },
          { tag: 'plus de 12 min', text: R`$P(X > 12) = \dfrac{20 - 12}{20} = 0{,}4$` },
          { tag: 'espérance', text: R`$E(X) = \dfrac{0 + 20}{2} = 10$ minutes` },
          { tag: 'écart-type', text: R`$\sigma(X) = \dfrac{20}{2\sqrt{3}} \approx 5{,}77$ minutes` },
        ],
        result: { tag: 'résultat', text: R`$0{,}25$ ; $0{,}4$ ; $E(X) = 10$ min ; $\sigma(X) \approx 5{,}77$ min` },
      },
      {
        kind: 'exemple',
        badge: 'un intervalle qui déborde de [a ; b]',
        formula: R`Un train arrive au hasard entre 7 h 10 et 7 h 30. Le nombre de minutes $X$ après 7 h suit la loi uniforme sur $[10\,;30]$. Calcule $P(X \leq 15)$, puis la probabilité que le train arrive entre 7 h 20 et 7 h 40.`,
        steps: [
          { tag: 'longueur de [a ; b]', text: R`$b - a = 30 - 10 = 20$` },
          { tag: 'P(X ≤ 15)', text: R`$P(10 \leq X \leq 15) = \dfrac{15 - 10}{20} = 0{,}25$ : rien avant 10` },
          { tag: 'intervalle coupé', text: R`$P(20 \leq X \leq 40) = P(20 \leq X \leq 30)$ $= \dfrac{10}{20} = 0{,}5$ : après 30, la densité est nulle` },
        ],
        result: { tag: 'résultat', text: R`$0{,}25$ et $0{,}5$` },
      },
      {
        kind: 'piege',
        text: R`La variance de la loi uniforme est $\dfrac{(b-a)^2}{12}$, avec le **carré**. Et pour un intervalle qui déborde de $[a\,;b]$, on le coupe d'abord aux bornes : une probabilité ne dépasse jamais 1.`,
      },
      { kind: 'subheading', text: 'La loi uniforme sur [0 ; 1] et la fonction ALEA' },
      {
        kind: 'para',
        text: R`La fonction ALEA d'un tableur choisit « au hasard » un réel de $[0\,;1]$. Certaines calculatrices ont une touche qui fait la même chose. Il est naturel de donner la même probabilité à deux intervalles de même longueur. Par exemple, $P(0 \leq X \leq 0{,}5) = P(0{,}5 \leq X \leq 1)$ $= \dfrac{1}{2}$, et $P(0{,}25 \leq X \leq 0{,}5)$ $= P(0{,}6 \leq X \leq 0{,}85) = \dfrac{1}{4}$.`,
      },
      {
        kind: 'definition',
        label: 'Loi uniforme continue sur [0 ; 1] (7.19)',
        items: [
          R`La **loi uniforme** sur $[0\,;1]$ a pour densité $f(x) = 1$ si $0 \leq x \leq 1$, et $f(x) = 0$ sinon.`,
          R`C'est bien une densité : $\displaystyle\int_0^1 1\,dx = [x]_0^1 = 1$. Pour $0 \leq a < b \leq 1$ : $P(a < X < b) = \displaystyle\int_a^b 1\,dt = [t]_a^b$ $= b - a$.`,
          R`Sa fonction de répartition vaut $F(x) = 0$ si $x < 0$, $F(x) = x$ si $0 \leq x \leq 1$, et $F(x) = 1$ si $x > 1$.`,
          R`$E(X) = \dfrac{1}{2}$, $V(X) = \dfrac{1}{12}$ et $\sigma(X) = \dfrac{1}{2\sqrt{3}} \approx 0{,}289$.`,
        ],
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: () => 0, tone: 'accent', xMin: -0.5, xMax: 0 },
            { fn: (x: number) => x, tone: 'accent', xMin: 0, xMax: 1 },
            { fn: () => 1, tone: 'accent', xMin: 1, xMax: 1.5 },
          ],
          xMin: -0.5,
          xMax: 1.5,
          xTicks: [1],
          yTicks: [1],
          fixedYRange: { min: 0, max: 1.25 },
          xAxisLabel: 'x',
          yAxisLabel: 'F(x)',
          caption: R`La fonction de répartition de la loi uniforme sur $[0\,;1]$ : 0 avant 0, $F(x) = x$ entre 0 et 1, puis 1.`,
        },
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: () => 0, tone: 'accent', xMin: -0.3, xMax: 0 },
            { fn: () => 1, tone: 'accent', xMin: 0, xMax: 1 },
            { fn: () => 0, tone: 'accent', xMin: 1, xMax: 1.3 },
          ],
          shadedRegions: [{ from: 0.12, to: 0.33, upper: () => 1, tone: 'good' }],
          textLabels: [{ x: 0.72, y: 0.55, text: 'aire 0,21', tone: 'good', anchor: 'middle' }],
          xMin: -0.3,
          xMax: 1.3,
          xTicks: [0.12, 0.33, 1],
          xTickLabels: { 0.12: '0,12', 0.33: '0,33', 1: '1' },
          yTicks: [1],
          fixedYRange: { min: 0, max: 1.25 },
          xAxisLabel: 'x',
          yAxisLabel: 'f(x)',
          caption: R`La densité de la loi uniforme sur $[0\,;1]$. La **probabilité** $P(0{,}12 < X < 0{,}33)$ est l'aire du rectangle de base $[0{,}12\,;0{,}33]$ et de hauteur 1 : $0{,}21$.`,
        },
      },
      {
        kind: 'exemple',
        badge: 'la durée d’un trajet',
        formula: R`Le trajet entre la maison et le travail dure au plus une heure. On suppose que sa durée $X$, en heures, suit la loi uniforme sur $[0\,;1]$. Quelle est la probabilité que le trajet dure entre 15 et 30 minutes ?`,
        steps: [
          { tag: 'en heures', text: R`15 minutes = $0{,}25$ h et 30 minutes = $0{,}5$ h` },
          { tag: 'probabilité', text: R`$P(0{,}25 < X < 0{,}5) = 0{,}5 - 0{,}25$ $= 0{,}25$` },
        ],
        result: { tag: 'résultat', text: R`une chance sur quatre : $0{,}25$` },
      },
      {
        kind: 'astuce',
        label: 'Vérifier avec un tableur',
        text: R`Fais calculer 3 000 nombres par la fonction ALEA d'un tableur. Compte combien tombent dans chaque intervalle $[0\,;0{,}1[$, $[0{,}1\,;0{,}2[$, …, $[0{,}9\,;1]$ (fonction NB.SI). Tu en trouves environ 300 dans chacun. Les effectifs ne sont pas exactement égaux, mais ils restent proches.`,
      },
      {
        kind: 'application',
        titre: 'Simuler le hasard avec un ordinateur',
        text: R`Un ordinateur ne lance pas de dé. Il calcule des nombres qui « ont l'air » choisis au hasard dans $[0\,;1]$, selon la loi uniforme : ce sont des nombres **pseudo-aléatoires**. Tout le reste en découle. Pour un dé, on prend la partie entière de $6x + 1$. Pour une pièce, « pile » si $x < 0{,}5$. Les jeux vidéo, les simulations de files d'attente ou de trafic routier partent tous de cette loi uniforme.`,
        domaines: ['Informatique', 'Simulation'],
      },
      {
        kind: 'entrainement',
        title: 'Loi uniforme continue',
        generatorId: '64gen89',
        description: ['Calcule la densité, des probabilités, l’espérance et l’écart-type d’une loi uniforme sur un intervalle.'],
        chantier: '6e-4h',
        whereLabel: OU,
      },
    ],
  },
]
