import type { ChapterSection, FormulaireGroupe, IllustrationSpec } from '../../../types'

const R = String.raw

export type CourbeTracee = Extract<IllustrationSpec, { kind: 'curvePlot' }>['curves'][number]

/**
 * Morceaux d'une courbe qui oscille sans fin près de `x0` (x + cos(π ⁄ x) en 0) : un morceau par tranche
 * [u ; u + pas] de u = 1 ⁄ |x − x0|, des deux côtés de `x0`, pour que les 100 points d'échantillonnage de chaque
 * courbe de `curvePlot` suivent chaque oscillation (une seule courbe en dessinerait une ligne brisée au hasard).
 */
export function morceauxOscillants(
  fn: (x: number) => number,
  x0: number,
  uMin: number,
  uMax: number,
  pas: number,
  tone: CourbeTracee['tone'],
): CourbeTracee[] {
  const morceaux: CourbeTracee[] = []
  for (let u = uMin; u < uMax - 1e-9; u += pas) {
    morceaux.push({ fn, tone, xMin: x0 + 1 / (u + pas), xMax: x0 + 1 / u })
    morceaux.push({ fn, tone, xMin: x0 - 1 / u, xMax: x0 - 1 / (u + pas) })
  }
  return morceaux
}

/**
 * Branche de courbe qui file vers ±∞ près d'une asymptote verticale : le morceau de [x0 ; x1] où fn reste dans
 * [yMin ; yMax] (la fenêtre `fixedYRange`), bords affinés par dichotomie. La branche s'arrête pile au bord du cadre
 * au lieu de déborder (sous la légende) avec la marge de 30 % que `curvePlot` laisse aux courbes.
 */
export function branche(
  fn: (x: number) => number,
  x0: number,
  x1: number,
  yMin: number,
  yMax: number,
  tone: CourbeTracee['tone'] = 'accent',
): CourbeTracee {
  const N = 2000
  const xi = (i: number) => x0 + ((x1 - x0) * i) / N
  const dedans = (x: number) => {
    const y = fn(x)
    return Number.isFinite(y) && y >= yMin && y <= yMax
  }
  const affiner = (dans: number, hors: number) => {
    let a = dans
    let b = hors
    for (let k = 0; k < 40; k++) {
      const m = (a + b) / 2
      if (dedans(m)) a = m
      else b = m
    }
    return a
  }
  let i0 = -1
  let i1 = -1
  for (let i = 0; i <= N; i++) {
    if (dedans(xi(i))) {
      if (i0 < 0) i0 = i
      i1 = i
    }
  }
  return {
    fn,
    tone,
    xMin: i0 > 0 ? affiner(xi(i0), xi(i0 - 1)) : x0,
    xMax: i1 >= 0 && i1 < N ? affiner(xi(i1), xi(i1 + 1)) : x1,
  }
}

/**
 * 5e (6h) — Limites et asymptotes, partie « Découvrir la limite » (points 3 et 4).
 * Partie de base copiée des chapitres 5e (4h) « Limites et asymptotes » et « Fonctions : rappels et compléments »
 * (texte en français simple, exemples et figures), complétée d'après le manuel 6h (chapitre « Limites et
 * asymptotes », p. 102–179). Décisions du professeur (04/12/2026) : partie formelle complète « en douceur » ;
 * continuité HORS de ce chapitre ; asymptote oblique notée y = mx + p. Cartes : générateurs 56gen51–56gen74
 * (`entrainement/registry.ts`). En français simple (mots du cours : `src/content/lexiques/5e-6h/limites-et-asymptotes.ts`).
 * Historique : `.claude/rules/content-history.md`, section C56L.
 */

export const sectionsDecouvrir: ChapterSection[] = [
  // ═══════════════════════════════════════════════════════════════════════════════════════════
  // Point 3 — NOUVEAU (manuel : explorations 4, 6, 7 et 10 p. 106–113, synthèses 6 et 7 p. 128–131, exercice 3 p. 160)
  // + blocs du point 1 de la 4h « Limites et asymptotes » (domaine et bornes, définition intuitive, Cauchy, atelier
  // « aussi près que tu veux », gauche / droite, exemple du saut).
  {
    id: 'limite-reel',
    number: 3,
    title: 'Limite en un réel : suites, tableaux, à gauche et à droite',
    kicker: 'x tend vers a par des suites a − 1⁄10ⁿ et a + 1⁄10ⁿ ; limite à gauche, limite à droite, saut',
    titreCourt: 'Limite en un réel',
    partie: 'Découvrir la limite',
    essentiel: [
      '$\\lim\\limits_{x \\to a} f(x) = L$ : plus x se rapproche de a, plus f(x) se rapproche de L. Si la limite à gauche et la limite à droite sont différentes, la limite en a n\'existe pas.',
      R`Pour deviner une limite en $a$, on calcule les images de $a - \frac{1}{10^n}$ et de $a + \frac{1}{10^n}$. Un tableau aide à deviner, mais il ne prouve rien : deux suites peuvent donner deux résultats.`,
    ],
    enTroisPhrases: [
      R`Une **limite** dit vers quoi va $f(x)$ quand $x$ se rapproche de $a$.`,
      R`Pour la deviner, on calcule les images de nombres de plus en plus proches de $a$, des deux côtés.`,
      R`Si la limite à gauche et la limite à droite sont différentes, la limite en $a$ n'existe pas.`,
    ],
    cartes: [
      {
        question: R`Vers quel nombre tend la suite $7{,}4$ ; $7{,}49$ ; $7{,}499$ ; $7{,}4999$ ; … ?`,
        reponse: R`Vers $7{,}5$, par des valeurs plus petites que $7{,}5$.`,
      },
      {
        question: R`Que valent $\lim\limits_{x \to 0^-} \frac{1}{x^3}$ et $\lim\limits_{x \to 0^+} \frac{1}{x^3}$ ? Et la limite en $0$ ?`,
        reponse: R`$-\infty$ à gauche et $+\infty$ à droite : la limite en $0$ n'existe pas.`,
      },
      {
        question: R`$f(x) = x + 3$ si $x \le 2$ et $f(x) = x - 3$ si $x > 2$. Que vaut $\lim\limits_{x \to 2} f(x)$ ?`,
        reponse: R`Elle n'existe pas : la limite vaut $5$ à gauche et $-1$ à droite.`,
      },
      {
        question: R`Avec $x = 0{,}1$ ; $0{,}01$ ; $0{,}001$…, les images de $x + \cos\frac{\pi}{x}$ tendent vers $1$. La limite en $0$ vaut-elle $1$ ?`,
        reponse: R`Non. Avec $x = 0{,}3$ ; $0{,}03$ ; $0{,}003$…, les images tendent vers $-0{,}5$ : il n'y a pas de limite.`,
      },
    ],
    utilise: [
      {
        cible: '5e-6h/nombres-reels-suites#limite-suite',
        poids: 'indispensable',
        rappel: '$\\lim\\limits_{n\\to+\\infty} u_n = \\ell$ signifie : pour tout $\\varepsilon > 0$, il existe un rang $m$ tel que $n > m \\Rightarrow |u_n - \\ell| < \\varepsilon$. La suite est alors **convergente**.',
      },
    ],
    blocks: [
      { kind: 'video', title: 'Introduction : que devient f(x) ?', youtubeId: 'Ox4FLOO-Fus' },
      { kind: 'video', title: 'Notion de limite : bornes du domaine, limite à gauche/à droite, limites de référence', youtubeId: 'GXuoF1-6fLU' },
      {
        kind: 'intuition',
        label: 'Tu connais déjà ça',
        text:
          "Tu as déjà rencontré le **domaine de définition** au point [[#domaine-operations]]. " +
          "Le domaine dit quelles valeurs de x une fonction accepte. Une valeur que la fonction refuse " +
          "s'appelle une valeur interdite. Ce chapitre part de là. Que devient f(x) quand x s'approche " +
          "d'une valeur interdite, sans jamais l'atteindre ? Et que devient f(x) quand x part très loin, " +
          "vers $+\\infty$ ou $-\\infty$ ? C'est ce que décrit une **limite**.",
      },
      {
        kind: 'rappel',
        label: 'Rappel — bornes du domaine',
        items: [
          'Les **bornes du domaine** sont les bouts des intervalles où une fonction est définie. ' +
            'Un intervalle est un morceau de la droite des nombres réels, sans trou. Une fonction ' +
            'rationnelle est une fraction de deux polynômes. Un polynôme est une somme de termes en ' +
            'x, x², x³… Le numérateur est le haut de la fraction, le dénominateur est le bas. ' +
            'Pour une fonction rationnelle, les bornes sont les valeurs qui annulent le dénominateur ' +
            "(qui le rendent égal à 0). On y ajoute $-\\infty$ et $+\\infty$ si le domaine part à l'infini. " +
            'Exemple : $f(x) = \\dfrac{x-1}{x^2-x-6}$ a pour domaine $\\mathbb{R} \\setminus ' +
            '\\{-2\\,;3\\}$. Ses bornes sont −2, 3, −∞ et +∞. Pour calculer une limite ' +
            "quelque part, f doit être définie tout près de cet endroit. Autrement dit, " +
            'la cible doit être une borne du domaine, ou en faire partie.',
        ],
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'domainLine',
          min: -6,
          max: 7,
          segments: [
            { from: 'min', to: -2 },
            { from: -2, to: 3 },
            { from: 3, to: 'max' },
          ],
          points: [
            { value: -2, closed: false, label: '−2', tone: 'bad' },
            { value: 3, closed: false, label: '3', tone: 'bad' },
          ],
          extraTicks: [{ value: 0, label: '0' }],
          axisLabel: 'dom f',
          caption:
            'domaine de $f(x)=\\dfrac{x-1}{x^2-x-6}$ : la droite réelle, sauf les deux points −2 et 3, ' +
            'qui annulent le dénominateur',
        },
      },
      {
        kind: 'intuition',
        label: 'Se rapprocher sans jamais toucher',
        text:
          'Imagine une voiture qui roule vers un mur, en freinant de plus en plus fort. Plus ' +
          'elle avance, plus elle se rapproche du mur. Mais elle ne le touche jamais vraiment. ' +
          "Une **limite**, c'est la même idée avec des nombres. Plus x se rapproche d'une cible a, " +
          "plus f(x) se rapproche d'une valeur L. Et f(x) n'atteint pas forcément L.",
      },
      {
        kind: 'rappel',
        label: 'Rappel — définition intuitive d\'une limite',
        items: [
          '$\\displaystyle\\lim_{x \\to a} f(x) = L$ se lit « limite de f(x) quand x tend vers a, ' +
            'égale L ». Tendre vers a veut dire se rapprocher de a, aussi près qu\'on veut. Plus x se ' +
            'rapproche de a, plus f(x) se rapproche de L, sans forcément l\'atteindre. La cible a peut ' +
            'être un nombre réel ou $\\pm\\infty$. La limite L aussi. Une limite finie est un nombre ; ' +
            'une limite infinie est +∞ ou −∞. Il y a donc 4 combinaisons. Limite finie ou infinie, ' +
            'en un point ou à l\'infini : les quatre existent.',
        ],
      },
      {
        kind: 'historique',
        titre: 'Rendre rigoureuse une idée qui semblait couler de source',
        text:
          "La définition que tu viens de lire ressemble à du bon sens. Elle dit : « plus x se rapproche de a, " +
          "plus f(x) se rapproche de L ». Pourtant, elle est restée floue pendant plus d'un siècle. " +
          'Ce siècle a suivi l\'invention du calcul différentiel par Newton et Leibniz. ' +
          'Mathématiciens et physiciens parlaient d\'« infiniment petit » sans jamais le ' +
          "définir précisément. Cela provoquait de vrais désaccords. Le mathématicien " +
          'français **Augustin-Louis Cauchy** publie son Cours d\'Analyse en 1821. Il y pose les ' +
          'premières bases vraiment rigoureuses (précises, sans flou) de la notion de limite. ' +
          'Il insiste pour la première fois sur l\'idée de « se rapprocher d\'aussi près qu\'on veut ». ' +
          "C'est la formulation intuitive que tu utilises aujourd'hui.",
        image: {
          src: '/images/historique/cauchy.jpg',
          alt: 'Portrait d\'Augustin-Louis Cauchy',
          caption: 'Augustin-Louis Cauchy (1789–1857), portrait du 19e siècle.',
        },
      },
      {
        kind: 'atelier',
        tag: 'aussi-pres-que-tu-veux-widget',
        label: 'Manipule toi-même — aussi près que tu veux',
        caption:
          'Choisis une marge autour de L, aussi petite que tu veux : c\'est la bande horizontale, de ' +
          'demi-hauteur ε. Cherche ensuite une bande verticale autour de a, de demi-largeur δ. Pour tous ' +
          'les x de cette bande où la fonction existe, la courbe doit rester dans la marge. C\'est ce que ' +
          'veut dire « aussi près qu\'on veut ». L\'atelier ne colore pas le point x = a lui-même. ' +
          'Ici, cela ne change rien : au point vide, f(a) n\'existe pas. Essaie ensuite le saut : quand la ' +
          'marge est petite, aucune largeur ne marche, même sans compter x = a.',
      },
      {
        kind: 'rappel',
        label: 'Rappel — limite à gauche, limite à droite',
        items: [
          'La **limite à gauche** de f en a se note $\\displaystyle\\lim_{x \\to a^-} f(x)$. Elle ne ' +
            'regarde que les valeurs de x proches de a et **plus petites** que a (jamais égales). La ' +
            '**limite à droite** ($\\displaystyle\\lim_{x \\to a^+} f(x)$) ne regarde que les ' +
            'valeurs **plus grandes** que a (jamais égales). Si les deux sont différentes, ' +
            '$\\displaystyle\\lim_{x \\to a} f(x)$ n\'existe pas. Tu peux quand même donner la ' +
            'limite à gauche et la limite à droite séparément. Regarde l\'exemple du saut, plus bas, ' +
            'et les asymptotes verticales du point [[#rationnelles-reel]].',
        ],
      },
      // Rédaction R2 (04/12/2026) — explorations 4, 6, 7, 10 (p. 106–113), synthèse 6 (p. 128–130), exercice 3 (p. 160).
      // Nombres recalculés : scratchpad/c56-limites/R2/calc-r2.py. Le tableau x < 1 de (2x − 5) ⁄ (x − 1)² se termine
      // par −∞ (le manuel écrit « +∞ » : erreur non recopiée).
      { kind: 'subheading', text: 'Approcher a par des suites' },
      {
        kind: 'para',
        text: R`Pour voir ce que devient $f(x)$ près de $a$, on choisit des nombres $x$ de plus en plus proches de $a$. Rangés dans l'ordre, ces nombres forment une **suite** qui tend vers $a$. Tu as rencontré ces suites dans [[5e-6h/nombres-reels-suites#limite-suite|« Nombres réels et suites »]]. Voici quelques suites, avec le nombre vers lequel elles tendent.`,
      },
      {
        kind: 'featureTable',
        headers: ['Suite', 'Elle tend vers', 'De quel côté ?'],
        rows: [
          [R`$1{,}1$ ; $1{,}01$ ; $1{,}001$ ; $1{,}0001$ ; …`, R`$1$`, R`par des valeurs plus grandes que $1$`],
          [R`$0{,}9$ ; $0{,}99$ ; $0{,}999$ ; $0{,}9999$ ; …`, R`$1$`, R`par des valeurs plus petites que $1$`],
          [R`$2{,}5$ ; $2{,}25$ ; $2{,}125$ ; …`, R`$2$`, R`par des valeurs plus grandes que $2$ (l'écart est divisé par $2$ à chaque fois)`],
          [R`$7{,}4$ ; $7{,}49$ ; $7{,}499$ ; $7{,}4999$ ; …`, R`$7{,}5$`, R`par des valeurs plus petites que $7{,}5$`],
          [R`$-7{,}1$ ; $-6{,}9$ ; $-7{,}01$ ; $-6{,}99$ ; …`, R`$-7$`, R`des deux côtés, l'un après l'autre`],
          [R`$\frac{1}{2}$ ; $\frac{1}{3}$ ; $\frac{1}{4}$ ; $\frac{1}{5}$ ; …`, R`$0$`, R`par des valeurs plus grandes que $0$`],
        ],
      },
      {
        kind: 'para',
        text: R`Pour approcher n'importe quel réel $a$, on utilise souvent deux suites. Par la gauche : $a - 0{,}1$ ; $a - 0{,}01$ ; $a - 0{,}001$… Par la droite : $a + 0{,}1$ ; $a + 0{,}01$ ; $a + 0{,}001$… Ce sont les nombres $a - \frac{1}{10^n}$ et $a + \frac{1}{10^n}$. Pour $a = -2{,}5$, on obtient $-2{,}6$ ; $-2{,}51$ ; $-2{,}501$… et $-2{,}4$ ; $-2{,}49$ ; $-2{,}499$… Pour $a = 11$ : $10{,}9$ ; $10{,}99$… et $11{,}1$ ; $11{,}01$…`,
      },
      {
        kind: 'rappel',
        label: 'Notation — x tend vers a par la gauche ou par la droite',
        items: [
          R`$x \to a^-$ se lit « $x$ tend vers $a$ par la gauche » : $x$ se rapproche de $a$ en restant plus petit que $a$.`,
          R`$x \to a^+$ se lit « $x$ tend vers $a$ par la droite » : $x$ se rapproche de $a$ en restant plus grand que $a$.`,
          R`Pour $a = 0$, on écrit $x \to 0^-$ pour des $x$ négatifs et $x \to 0^+$ pour des $x$ positifs.`,
        ],
      },
      {
        kind: 'methode',
        label: 'Méthode — deviner une limite en a avec deux suites',
        items: [
          R`Choisis des $x$ à gauche de $a$ : $a - 0{,}1$ ; $a - 0{,}01$ ; $a - 0{,}001$… Ce sont les nombres $a - \frac{1}{10^n}$.`,
          R`Choisis des $x$ à droite de $a$ : les nombres $a + \frac{1}{10^n}$.`,
          R`Calcule leurs images et range-les dans deux tableaux. Regarde vers quoi elles vont : un nombre, $+\infty$ ou $-\infty$.`,
          R`Compare les deux côtés. Même résultat : c'est sans doute la limite. Deux résultats différents : pas de limite en $a$.`,
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — deviner la limite de (2x − 5) ⁄ (x − 1)² en 1',
        blocks: [
          {
            kind: 'para',
            text: R`Soit $f(x) = \dfrac{2x-5}{(x-1)^2}$. Le dénominateur s'annule en $1$ : $f$ n'est pas définie en $1$. On calcule les images de $1 - \frac{1}{10^n}$ et de $1 + \frac{1}{10^n}$.`,
          },
          {
            kind: 'featureTable',
            headers: ['x (à gauche de 1)', 'f(x)', 'x (à droite de 1)', 'f(x)'],
            rows: [
              [R`$0{,}9$`, R`$-320$`, R`$1{,}1$`, R`$-280$`],
              [R`$0{,}99$`, R`$-30\,200$`, R`$1{,}01$`, R`$-29\,800$`],
              [R`$0{,}999$`, R`$-3\,002\,000$`, R`$1{,}001$`, R`$-2\,998\,000$`],
              [R`$0{,}9999$`, R`$-300\,020\,000$`, R`$1{,}0001$`, R`$-299\,980\,000$`],
              [R`$\to 1^-$`, R`$\to -\infty$`, R`$\to 1^+$`, R`$\to -\infty$`],
            ],
          },
          {
            kind: 'para',
            text: R`Des deux côtés, $f(x)$ est négatif et descend sans fin, sous n'importe quel nombre. On devine : $\lim\limits_{x \to 1} \dfrac{2x-5}{(x-1)^2} = -\infty$. Pourquoi ? Près de $1$, le numérateur est proche de $-3$. Le dénominateur est un carré, positif et tout petit. La droite $x = 1$ est une **asymptote verticale** : la courbe la longe sans la toucher (point [[#limites-infinies]]).`,
          },
          {
            kind: 'illustration',
            illustration: {
              kind: 'curvePlot',
              curves: [
                branche((x) => (2 * x - 5) / ((x - 1) * (x - 1)), -3, 0.999, -10, 2),
                branche((x) => (2 * x - 5) / ((x - 1) * (x - 1)), 1.001, 6, -10, 2),
              ],
              xMin: -3,
              xMax: 6,
              xTicks: [-2, -1, 1, 2, 3, 4, 5],
              yTicks: [-8, -4],
              verticalAsymptotes: [{ x: 1, label: 'x = 1' }],
              fixedYRange: { min: -10, max: 2 },
              xAxisLabel: 'x',
              yAxisLabel: 'y',
              caption: R`$f(x) = \dfrac{2x-5}{(x-1)^2}$ : des deux côtés de $1$, la courbe plonge vers le bas, le long de l'asymptote verticale $x = 1$`,
            },
          },
        ],
      },
      { kind: 'subheading', text: 'Trois fonctions de référence près de 0' },
      {
        kind: 'para',
        text: R`Les fonctions $\frac{1}{\sqrt{x}}$, $\frac{1}{x^2}$ et $\frac{1}{x^3}$ ne sont pas définies en $0$. Que font-elles près de $0$ ? On remplit deux tableaux, avec des $x$ positifs puis négatifs.`,
      },
      {
        kind: 'featureTable',
        headers: ['x (positif)', '1⁄√x', '1⁄x²', '1⁄x³'],
        rows: [
          [R`$0{,}1$`, R`$\approx 3{,}16$`, R`$100$`, R`$1\,000$`],
          [R`$0{,}01$`, R`$10$`, R`$10\,000$`, R`$1\,000\,000$`],
          [R`$0{,}001$`, R`$\approx 31{,}6$`, R`$10^6$`, R`$10^9$`],
          [R`$0{,}0001$`, R`$100$`, R`$10^8$`, R`$10^{12}$`],
          [R`$\to 0^+$`, R`$\to +\infty$`, R`$\to +\infty$`, R`$\to +\infty$`],
        ],
      },
      {
        kind: 'featureTable',
        headers: ['x (négatif)', '1⁄√x', '1⁄x²', '1⁄x³'],
        rows: [
          [R`$-0{,}1$`, 'n\'existe pas', R`$100$`, R`$-1\,000$`],
          [R`$-0{,}01$`, 'n\'existe pas', R`$10\,000$`, R`$-1\,000\,000$`],
          [R`$-0{,}001$`, 'n\'existe pas', R`$10^6$`, R`$-10^9$`],
          [R`$-0{,}0001$`, 'n\'existe pas', R`$10^8$`, R`$-10^{12}$`],
          [R`$\to 0^-$`, '', R`$\to +\infty$`, R`$\to -\infty$`],
        ],
      },
      {
        kind: 'list',
        items: [
          R`$\lim\limits_{x \to 0^+} \frac{1}{\sqrt{x}} = +\infty$. À gauche de $0$, $\sqrt{x}$ n'existe pas : seule la limite à droite a un sens.`,
          R`$\frac{1}{x^2}$ tend vers $+\infty$ des deux côtés. Donc $\lim\limits_{x \to 0} \frac{1}{x^2} = +\infty$.`,
          R`$\frac{1}{x^3}$ tend vers $-\infty$ à gauche et vers $+\infty$ à droite. Sa limite en $0$ n'existe pas.`,
          R`$\frac{1}{x^4}$ se comporte comme $\frac{1}{x^2}$ : $x^4$ est positif des deux côtés. Donc $\lim\limits_{x \to 0} \frac{1}{x^4} = +\infty$.`,
        ],
      },
      {
        kind: 'illustrationGroup',
        items: [
          {
            kind: 'curvePlot',
            curves: [
              branche((x) => 1 / (x * x), -3, -0.001, -5, 8),
              branche((x) => 1 / (x * x), 0.001, 3, -5, 8),
            ],
            xMin: -3,
            xMax: 3,
            xTicks: [-2, -1, 1, 2],
            yTicks: [1, 4],
            fixedYRange: { min: -5, max: 8 },
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            compact: true,
            caption: R`$\frac{1}{x^2}$ : $+\infty$ des deux côtés de $0$`,
          },
          {
            kind: 'curvePlot',
            curves: [
              branche((x) => 1 / (x * x * x), -3, -0.001, -8, 8),
              branche((x) => 1 / (x * x * x), 0.001, 3, -8, 8),
            ],
            xMin: -3,
            xMax: 3,
            xTicks: [-2, -1, 1, 2],
            yTicks: [-4, 4],
            fixedYRange: { min: -8, max: 8 },
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            compact: true,
            caption: R`$\frac{1}{x^3}$ : $-\infty$ à gauche de $0$, $+\infty$ à droite`,
          },
        ],
      },
      {
        kind: 'astuce',
        label: 'Exposant pair, exposant impair',
        text: R`Pour $\frac{1}{x^n}$ près de $0$ : si $n$ est pair, $x^n$ est toujours positif et la limite vaut $+\infty$. Si $n$ est impair, $x^n$ a le signe de $x$ : $-\infty$ à gauche, $+\infty$ à droite.`,
      },
      {
        kind: 'exemple',
        badge: 'deux limites à gauche, devinées avec une suite',
        formula: R`Devine $\lim\limits_{x \to 2^-} \dfrac{5x-6}{x-2}$ et $\lim\limits_{x \to -1^-} \dfrac{3x}{(x+1)^2}$.`,
        steps: [
          {
            tag: 'à gauche de 2 : x = 1,9 ; 1,99 ; 1,999 ; 1,9999',
            text: R`Les images de $\dfrac{5x-6}{x-2}$ valent $-35$ ; $-395$ ; $-3\,995$ ; $-39\,995$. Elles descendent sans fin.`,
          },
          {
            tag: 'à gauche de −1 : x = −1,1 ; −1,01 ; −1,001 ; −1,0001',
            text: R`Les images de $\dfrac{3x}{(x+1)^2}$ valent $-330$ ; $-30\,300$ ; $-3\,003\,000$ ; $-300\,030\,000$.`,
          },
        ],
        result: {
          tag: 'conclusion',
          text: R`$\lim\limits_{x \to 2^-} \dfrac{5x-6}{x-2} = -\infty$ et $\lim\limits_{x \to -1^-} \dfrac{3x}{(x+1)^2} = -\infty$. Les droites $x = 2$ et $x = -1$ sont des asymptotes verticales.`,
        },
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — deux suites, deux résultats : x + cos(π ⁄ x) en 0',
        blocks: [
          {
            kind: 'para',
            text: R`Soit $f(x) = x + \cos\frac{\pi}{x}$, non définie en $0$ (angles en radians). Prends d'abord $x = 0{,}1$ ; $0{,}01$ ; $0{,}001$… Alors $\cos(10\pi) = \cos(100\pi) = 1$. Les images valent $1{,}1$ ; $1{,}01$ ; $1{,}001$… On croit tenir la limite : $1$.`,
          },
          {
            kind: 'para',
            text: R`Essaie maintenant $x = 0{,}3$ ; $0{,}03$ ; $0{,}003$… Cette suite tend aussi vers $0$. Mais les images valent $-0{,}2$ ; $-0{,}47$ ; $-0{,}497$… Elles tendent vers $-0{,}5$ !`,
          },
          {
            kind: 'featureTable',
            headers: ['x = 10⁻ⁿ', 'f(x)', 'x = 3 · 10⁻ⁿ', 'f(x)'],
            rows: [
              [R`$0{,}1$`, R`$1{,}1$`, R`$0{,}3$`, R`$-0{,}2$`],
              [R`$0{,}01$`, R`$1{,}01$`, R`$0{,}03$`, R`$-0{,}47$`],
              [R`$0{,}001$`, R`$1{,}001$`, R`$0{,}003$`, R`$-0{,}497$`],
              [R`$0{,}0001$`, R`$1{,}0001$`, R`$0{,}0003$`, R`$-0{,}4997$`],
              [R`$\to 0^+$`, R`$\to 1$`, R`$\to 0^+$`, R`$\to -0{,}5$`],
            ],
          },
          {
            kind: 'para',
            text: R`Deux suites qui tendent vers $0$ donnent deux résultats différents. La fonction n'a donc pas de limite en $0$. Près de $0$, sa courbe oscille sans fin entre les droites $y = x - 1$ et $y = x + 1$.`,
          },
          {
            kind: 'illustration',
            illustration: {
              kind: 'curvePlot',
              curves: [
                { fn: (x) => x + 1, tone: 'faint' },
                { fn: (x) => x - 1, tone: 'faint' },
                ...morceauxOscillants((x) => x + Math.cos(Math.PI / x), 0, 2, 16, 2, 'accent'),
              ],
              shadedRegions: [{ from: -1 / 16, to: 1 / 16, upper: (x) => x + 1, lower: (x) => x - 1, tone: 'accent' }],
              xMin: -0.5,
              xMax: 0.5,
              xTicks: [-0.5, 0.5],
              fixedYRange: { min: -1.7, max: 1.7 },
              points: [
                { x: 0.1, y: 1.1, label: '', tone: 'good' },
                { x: 0.3, y: -0.2, label: '', tone: 'bad' },
                { x: 0.03, y: -0.47, label: '', tone: 'bad' },
              ],
              xAxisLabel: 'x',
              yAxisLabel: 'y',
              caption: R`$f(x) = x + \cos\frac{\pi}{x}$ entre $y = x - 1$ et $y = x + 1$. En vert, le point d'abscisse $0{,}1$ de la première suite ; en rouge, ceux d'abscisses $0{,}3$ et $0{,}03$ de la seconde. Tout près de $0$ (zone ombrée), la courbe va et vient trop vite pour être dessinée`,
            },
          },
        ],
      },
      {
        kind: 'attention',
        label: 'Un tableau aide à deviner, il ne prouve rien',
        text: R`Des valeurs calculées sur une seule suite peuvent tromper. Pour être sûr qu'une limite existe, il faut une définition précise. Tu la découvres au point [[#definition-formelle]], avec deux petits nombres : $\varepsilon$ et $\delta$.`,
      },
      {
        kind: 'atelier',
        tag: 'suites-approchent-widget',
        label: 'Manipule toi-même — approcher a par des suites',
        caption:
          'Choisis une fonction. Les valeurs de x se rapprochent de a : a − 1⁄10ⁿ à gauche, a + 1⁄10ⁿ à droite. ' +
          'Regarde leurs images sur la courbe et dans le tableau. Ajoute ensuite une autre suite, a ∓ 3⁄10ⁿ. ' +
          'Avec x + cos(π⁄x), les deux suites donnent deux résultats différents : la limite n\'existe pas.',
      },
      {
        kind: 'exemple',
        badge: 'quand la limite n\'existe pas — limites différentes à gauche et à droite',
        formula: 'Prends $f(x) = x+3$ si $x \\le 2$, et $f(x) = x-3$ si $x>2$. La limite $\\displaystyle\\lim_{x \\to 2} f(x)$ existe-t-elle ?',
        steps: [
          { tag: 'valeur en x=2 — donnée par la première branche (x≤2)', text: '$f(2) = 2+3 = 5$' },
          { tag: 'limite à gauche — première branche (x<2), quand x→2⁻', text: '$\\displaystyle\\lim_{x \\to 2^-} f(x) = 2+3 = 5$' },
          { tag: 'limite à droite — deuxième branche (x>2), quand x→2⁺', text: '$\\displaystyle\\lim_{x \\to 2^+} f(x) = 2-3 = -1$' },
        ],
        result: {
          tag: 'conclusion — comparer la gauche et la droite',
          text: 'La limite à gauche vaut $5$ et la limite à droite vaut $-1$ : $5 \\neq -1$. Donc $\\displaystyle\\lim_{x \\to 2} f(x)$ n\'existe pas. La courbe fait un **saut** en x=2 : elle se coupe et repart plus bas. C\'est vrai même si $f(2)=5$ existe.',
        },
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: (x) => x + 3, tone: 'accent', xMin: -2, xMax: 2 },
            { fn: (x) => x - 3, tone: 'accent', xMin: 2, xMax: 7 },
          ],
          xMin: -2,
          xMax: 7,
          xTicks: [2],
          points: [
            { x: 0.5, y: 3.5, label: '', tone: 'good' },
            { x: 1.2, y: 4.2, label: '', tone: 'good' },
            { x: 1.6, y: 4.6, label: '', tone: 'good' },
            { x: 2, y: 5, label: '(2;5)', tone: 'accent', style: 'filled', labelPos: 'right' },
            { x: 3.5, y: 0.5, label: '', tone: 'bad' },
            { x: 2.8, y: -0.2, label: '', tone: 'bad' },
            { x: 2.4, y: -0.6, label: '', tone: 'bad' },
            { x: 2, y: -1, label: '(2;−1)', tone: 'bad', style: 'open', labelPos: 'below' },
          ],
          xAxisLabel: 'x',
          yAxisLabel: 'f(x)',
          caption:
            '$f(x)=x+3$ si $x\\le 2$, $f(x)=x-3$ si $x>2$. En vert, des points d\'abscisses (x) $0{,}5$ ; $1{,}2$ ; ' +
            '$1{,}6$ s\'approchent de 2 par la gauche. Leurs ordonnées (y) montent vers 5. En rouge, des points ' +
            'd\'abscisses $3{,}5$ ; $2{,}8$ ; $2{,}4$ s\'approchent par la droite. Leurs ordonnées descendent ' +
            'vers $-1$ (point vide). Deux cibles différentes : c\'est un saut',
        },
      },
      {
        kind: 'attention',
        label: 'Une fonction définie en a n\'a pas forcément une limite en a',
        text:
          'Même si f(a) existe, on ne sait rien de $\\displaystyle\\lim_{x \\to a} f(x)$ ! Ce sont ' +
          'deux questions différentes. Une fonction peut être définie partout, sans aucun trou ' +
          'dans son domaine. Elle peut pourtant ne pas avoir de limite en un point précis. Ça arrive ' +
          'dès que la limite à gauche et la limite à droite de ce point sont différentes. C\'est un ' +
          '**saut** dans la courbe.',
      },
      {
        kind: 'entrainement',
        title: 'Limite en un réel : suites et tableaux',
        generatorId: '56gen67',
        description: [
          'Complète un tableau de valeurs près de a, ou pour x très grand. Lis la limite à gauche, à droite, en +∞ ou en −∞, puis décide si la limite existe. Et un piège : deux suites qui donnent deux résultats.',
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 67. Limite en un réel : suites et tableaux »',
      },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════════════════════
  // Point 4 — NOUVEAU (manuel : explorations 7 f–h, 8 et 9 p. 109–112, synthèses 7 et 8 p. 130–132, exercices 4 et 5
  // p. 161–163) + blocs du point 1 de la 4h (limites de référence, parachutiste). Pas de carte : la lecture graphique
  // (56gen56) est au point 14.
  {
    id: 'limites-infinies',
    number: 4,
    title: 'Limites infinies, limites à l\'infini et asymptotes',
    kicker: 'lim f(x) = ±∞ en a : asymptote verticale ; lim f(x) = b en ±∞ : asymptote horizontale ; k ⁄ xⁿ',
    titreCourt: 'Infini et asymptotes',
    partie: 'Découvrir la limite',
    essentiel: [
      R`Si $f(x)$ tend vers $\pm\infty$ quand $x$ tend vers $a$, même d'un seul côté, la droite $x = a$ est une **asymptote verticale**.`,
      R`Si $f(x)$ tend vers un réel $b$ quand $x$ tend vers $\pm\infty$, la droite $y = b$ est une **asymptote horizontale**.`,
      R`Pour tout réel $k$ et tout naturel $n \geq 1$ : $\lim\limits_{x \to \pm\infty} \frac{k}{x^n} = 0$.`,
    ],
    enTroisPhrases: [
      R`Une **asymptote** est une droite dont la courbe se rapproche sans fin.`,
      R`Une limite infinie en $a$ donne une asymptote verticale, d'équation $x = a$.`,
      R`Une limite finie $b$ en $+\infty$ ou en $-\infty$ donne une asymptote horizontale, d'équation $y = b$.`,
    ],
    cartes: [
      {
        question: R`Que vaut $\lim\limits_{x \to 0} \frac{1}{x^2}$ ? Quelle asymptote en découle ?`,
        reponse: R`$+\infty$ des deux côtés : la droite $x = 0$ est une asymptote verticale.`,
      },
      {
        question: R`Que vaut $\lim\limits_{x \to -\infty} \frac{5}{x^3}$ ?`,
        reponse: R`$0$ : c'est la forme $\frac{k}{x^n}$, avec $k = 5$ et $n = 3$.`,
      },
      {
        question: R`$\frac{1}{x^2}$ et $\frac{1}{x^2 + 0{,}1}$ ont-elles la même limite en $0$ ?`,
        reponse: R`Non : $+\infty$ pour la première, $10$ pour la seconde.`,
      },
      {
        question: R`Que vaut $\lim\limits_{x \to +\infty} \frac{2x-5}{x+3}$ ? Quelle asymptote en découle ?`,
        reponse: R`$2$ : la droite $y = 2$ est une asymptote horizontale.`,
      },
    ],
    blocks: [
      {
        kind: 'rappel',
        label: 'Rappel — limites de référence à connaître',
        items: [
          '$\\displaystyle\\lim_{x \\to +\\infty} x^n = +\\infty$ (n≥1) ; en −∞, +∞ si n est pair, −∞ si n est impair.',
          '$\\displaystyle\\lim_{x \\to \\pm\\infty} 1/x = 0$ ; $\\displaystyle\\lim_{x \\to 0^+} 1/x = +\\infty$ ; $\\displaystyle\\lim_{x \\to 0^-} 1/x = -\\infty$.',
          '$\\displaystyle\\lim_{x \\to +\\infty} \\sqrt{x} = +\\infty$.',
          'La limite d\'un **polynôme** en ±∞, c\'est la limite de son terme de plus haut ' +
            'degré. Tous les autres termes deviennent tout petits à côté de lui.',
          'La limite d\'une **fonction rationnelle** $\\dfrac{N(x)}{D(x)}$ en ±∞ se lit en comparant les ' +
            'degrés. $\\deg N<\\deg D \\Rightarrow 0$. $\\deg N=\\deg D \\Rightarrow$ rapport des coefficients dominants. ' +
            '$\\deg N>\\deg D \\Rightarrow$ limite infinie. Le coefficient dominant est le nombre placé ' +
            'devant le terme dominant.',
        ],
      },
      {
        kind: 'application',
        titre: 'Pourquoi un parachutiste cesse d\'accélérer',
        illustrations: [
          {
            kind: 'curvePlot',
            curves: [{ fn: (t) => 200 * (1 - Math.exp(-0.2 * t)), tone: 'accent' }],
            xMin: 0,
            xMax: 30,
            xTicks: [10, 20, 30],
            yTicks: [100, 200],
            horizontalAsymptotes: [{ y: 200, label: 'v_{max} = 200 km/h' }],
            xAxisLabel: 'temps de chute (s)',
            yAxisLabel: 'vitesse (km/h)',
            caption:
              'La vitesse grimpe vite dans les premières secondes. Puis elle se rapproche de plus ' +
              'en plus lentement de 200 km/h, sans jamais vraiment l\'atteindre. C\'est une asymptote ' +
              'horizontale, comme les courbes de ce point.',
          },
        ],
        text:
          "Quand un parachutiste saute, la gravité l'accélère… mais pas sans fin. " +
          "L'air le freine, et ce freinage augmente avec la vitesse. Sa vitesse $v(t)$ suit " +
          'une courbe qui ressemble à celles que tu étudies ici. Elle grimpe vite au début. ' +
          'Puis elle se rapproche de plus en plus lentement d\'une valeur limite, sans ' +
          'jamais vraiment l\'atteindre : $\\displaystyle\\lim_{t \\to +\\infty} v(t) = ' +
          'v_{max}$. C\'est la **vitesse terminale** (environ 200 km/h en chute libre). La droite ' +
          'horizontale que la courbe approche sans fin s\'appelle une asymptote horizontale. Ce ' +
          'n\'est pas qu\'une curiosité mathématique : c\'est elle qui ' +
          "garantit qu'un parachutiste n'accélère pas sans fin jusqu'au sol.",
        domaines: ['Physique', 'Aérodynamique'],
        image: {
          src: '/images/application/parachutiste.jpg',
          alt: 'Parachutiste en chute libre',
          caption: 'Un parachutiste en chute libre, proche de sa vitesse terminale. Photo : Rstpch, CC BY-SA 4.0, via Wikimedia Commons.',
        },
      },
      // Rédaction R2 (04/12/2026) — explorations 7 f–h, 8, 9 (p. 109–112), synthèses 7 et 8 (p. 130–132), exercices 4 a–b
      // et 5 (p. 161–163). Nombres recalculés : scratchpad/c56-limites/R2/calc-r2.py.
      { kind: 'subheading', text: 'Quand f(x) devient aussi grand qu\'on veut' },
      {
        kind: 'para',
        text: R`Dire que $\lim\limits_{x \to a} f(x) = +\infty$, c'est dire : $f(x)$ dépasse n'importe quel nombre, aussi grand soit-il, dès que $x$ est assez proche de $a$. Pour $-\infty$, $f(x)$ descend sous n'importe quel nombre négatif. La courbe longe alors la droite verticale d'équation $x = a$, sans jamais la toucher.`,
      },
      {
        kind: 'definition',
        label: 'Asymptote verticale (première rencontre)',
        items: [
          R`Une **asymptote** est une droite dont la courbe se rapproche autant qu'on veut, sans fin.`,
          R`Si $f(x)$ tend vers $+\infty$ ou vers $-\infty$ quand $x$ tend vers $a$, la droite $x = a$ est une **asymptote verticale**. Il suffit que ce soit vrai d'un seul côté de $a$. Le point [[#asymptotes-cauchy]] en donne la définition complète.`,
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — la fonction (2x − 5) ⁄ (x + 3) près de −3',
        blocks: [
          {
            kind: 'para',
            text: R`Soit $f(x) = \dfrac{2x-5}{x+3}$, de domaine $\mathbb{R} \setminus \{-3\}$. On approche $-3$ par la gauche, puis par la droite.`,
          },
          {
            kind: 'featureTable',
            headers: ['x (à gauche de −3)', 'f(x)', 'x (à droite de −3)', 'f(x)'],
            rows: [
              [R`$-3{,}1$`, R`$112$`, R`$-2{,}9$`, R`$-108$`],
              [R`$-3{,}01$`, R`$1\,102$`, R`$-2{,}99$`, R`$-1\,098$`],
              [R`$-3{,}001$`, R`$11\,002$`, R`$-2{,}999$`, R`$-10\,998$`],
              [R`$-3{,}0001$`, R`$110\,002$`, R`$-2{,}9999$`, R`$-109\,998$`],
              [R`$\to -3^-$`, R`$\to +\infty$`, R`$\to -3^+$`, R`$\to -\infty$`],
            ],
          },
          {
            kind: 'para',
            text: R`À gauche, $\lim\limits_{x \to -3^-} f(x) = +\infty$. À droite, $\lim\limits_{x \to -3^+} f(x) = -\infty$. Les deux côtés diffèrent : la limite en $-3$ n'existe pas. La droite $x = -3$ est quand même une asymptote verticale.`,
          },
        ],
      },
      { kind: 'subheading', text: 'Quand x part vers l\'infini' },
      {
        kind: 'para',
        text: R`Pour deviner $\lim\limits_{x \to +\infty} f(x)$, on calcule les images de $10$ ; $100$ ; $1\,000$… Pour $-\infty$, on prend $-10$ ; $-100$ ; $-1\,000$… Dire que $\lim\limits_{x \to +\infty} f(x) = b$, c'est dire : $f(x)$ est aussi proche de $b$ qu'on veut, dès que $x$ est assez grand.`,
      },
      {
        kind: 'definition',
        label: 'Asymptote horizontale (première rencontre)',
        items: [
          R`Si $f(x)$ tend vers un réel $b$ quand $x$ tend vers $+\infty$ ou vers $-\infty$, la droite $y = b$ est une **asymptote horizontale**.`,
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — la même fonction quand x part vers l’infini',
        blocks: [
          {
            kind: 'para',
            text: R`On reprend $f(x) = \dfrac{2x-5}{x+3}$, avec les puissances de $10$ et leurs opposés.`,
          },
          {
            kind: 'featureTable',
            headers: ['x', 'f(x)', 'x', 'f(x)'],
            rows: [
              [R`$10$`, R`$\approx 1{,}15$`, R`$-10$`, R`$\approx 3{,}57$`],
              [R`$100$`, R`$\approx 1{,}89$`, R`$-100$`, R`$\approx 2{,}11$`],
              [R`$1\,000$`, R`$\approx 1{,}989$`, R`$-1\,000$`, R`$\approx 2{,}011$`],
              [R`$10\,000$`, R`$\approx 1{,}9989$`, R`$-10\,000$`, R`$\approx 2{,}0011$`],
              [R`$100\,000$`, R`$\approx 1{,}99989$`, R`$-100\,000$`, R`$\approx 2{,}00011$`],
              [R`$1\,000\,000$`, R`$\approx 1{,}999989$`, R`$-1\,000\,000$`, R`$\approx 2{,}000011$`],
              [R`$\to +\infty$`, R`$\to 2$`, R`$\to -\infty$`, R`$\to 2$`],
            ],
          },
          {
            kind: 'para',
            text: R`Des deux côtés, les images se rapprochent de $2$ : $\lim\limits_{x \to \pm\infty} \dfrac{2x-5}{x+3} = 2$. La droite $y = 2$ est une asymptote horizontale. En $+\infty$, la courbe reste sous cette droite ; en $-\infty$, elle reste au-dessus. Au point [[#rationnelles-infini]], tu calculeras ces limites sans tableau.`,
          },
          {
            kind: 'illustration',
            illustration: {
              kind: 'curvePlot',
              curves: [
                branche((x) => (2 * x - 5) / (x + 3), -12, -3.001, -8, 12),
                branche((x) => (2 * x - 5) / (x + 3), -2.999, 8, -8, 12),
              ],
              xMin: -12,
              xMax: 8,
              xTicks: [-9, -6, -3, 3, 6],
              yTicks: [2],
              verticalAsymptotes: [{ x: -3, label: 'x = −3' }],
              horizontalAsymptotes: [{ y: 2, label: 'y = 2' }],
              fixedYRange: { min: -8, max: 12 },
              xAxisLabel: 'x',
              yAxisLabel: 'y',
              caption: R`$f(x) = \dfrac{2x-5}{x+3}$ : une asymptote verticale $x = -3$ et une asymptote horizontale $y = 2$`,
            },
          },
        ],
      },
      {
        kind: 'astuce',
        label: 'La règle des k ⁄ xⁿ',
        text: R`Dans $\frac{k}{x^n}$, le numérateur $k$ reste fixe. Le dénominateur devient énorme, en valeur absolue. Le quotient se rapproche donc de $0$ : $\lim\limits_{x \to \pm\infty} \frac{k}{x^n} = 0$, pour tout réel $k$ et tout naturel $n \geq 1$. Par exemple, $\frac{5}{x^3}$ vaut $0{,}005$ en $10$ et $-0{,}000\,005$ en $-100$.`,
      },
      {
        kind: 'exemple',
        badge: 'un gaz qui se répand',
        formula: R`Deux moles d'oxygène occupent $0{,}48$ m³ à $293$ K. On laisse le gaz se répandre dans un volume $V$ de plus en plus grand, à température constante. La loi des gaz parfaits donne la pression, en pascals : $P = \dfrac{nRT}{V}$, avec $n = 2$, $R = 8{,}315$ et $T = 293$. Que devient la pression ?`,
        steps: [
          { tag: 'expression de la pression', text: R`$P(V) = \dfrac{2 \cdot 8{,}315 \cdot 293}{V} = \dfrac{4\,872{,}59}{V}$.` },
          { tag: 'au départ', text: R`$P(0{,}48) = \dfrac{4\,872{,}59}{0{,}48} \approx 10\,151$ Pa.` },
          { tag: 'un volume qui grandit sans fin', text: R`$P$ a la forme $\frac{k}{V}$ : $\lim\limits_{V \to +\infty} \dfrac{4\,872{,}59}{V} = 0$.` },
        ],
        result: {
          tag: 'conclusion',
          text: R`La pression devient aussi proche de $0$ qu'on veut, sans jamais l'atteindre. La droite $P = 0$ est une asymptote horizontale du graphique de $P$.`,
        },
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — même limite en zéro ?',
        blocks: [
          {
            kind: 'para',
            text: R`Voici deux fonctions dont les graphiques se ressemblent : $f_1(x) = \dfrac{1}{x^2}$ et $f_2(x) = \dfrac{1}{x^2 + 0{,}1}$. Dans une fenêtre où $y$ monte jusqu'à $4$, les deux courbes semblent filer vers le haut près de $0$.`,
          },
          {
            kind: 'illustrationGroup',
            items: [
              {
                kind: 'curvePlot',
                curves: [
                  branche((x) => 1 / (x * x), -3, -0.001, -0.5, 4),
                  branche((x) => 1 / (x * x), 0.001, 3, -0.5, 4),
                ],
                xMin: -3,
                xMax: 3,
                xTicks: [-2, -1, 1, 2],
                yTicks: [1, 3],
                fixedYRange: { min: -0.5, max: 4 },
                xAxisLabel: 'x',
                yAxisLabel: 'y',
                compact: true,
                caption: R`$f_1(x) = \dfrac{1}{x^2}$`,
              },
              {
                kind: 'curvePlot',
                curves: [{ fn: (x) => 1 / (x * x + 0.1), tone: 'good' }],
                xMin: -3,
                xMax: 3,
                xTicks: [-2, -1, 1, 2],
                yTicks: [1, 3],
                fixedYRange: { min: -0.5, max: 4 },
                xAxisLabel: 'x',
                yAxisLabel: 'y',
                compact: true,
                caption: R`$f_2(x) = \dfrac{1}{x^2 + 0{,}1}$`,
              },
            ],
          },
          {
            kind: 'para',
            text: R`Pourtant, $f_2$ est définie en $0$ : $f_2(0) = \dfrac{1}{0{,}1} = 10$. Près de $0$, son dénominateur $x^2 + 0{,}1$ se rapproche de $0{,}1$, pas de $0$. Donc $\lim\limits_{x \to 0} f_2(x) = 10$, alors que $\lim\limits_{x \to 0} f_1(x) = +\infty$.`,
          },
          {
            kind: 'illustration',
            illustration: {
              kind: 'curvePlot',
              curves: [
                branche((x) => 1 / (x * x), -1.5, -0.001, -0.5, 12),
                branche((x) => 1 / (x * x), 0.001, 1.5, -0.5, 12),
                { fn: (x) => 1 / (x * x + 0.1), tone: 'good' },
              ],
              xMin: -1.5,
              xMax: 1.5,
              xTicks: [-1, 1],
              yTicks: [5, 10],
              fixedYRange: { min: -0.5, max: 12 },
              points: [{ x: 0, y: 10, label: '', tone: 'good' }],
              xAxisLabel: 'x',
              yAxisLabel: 'y',
              caption: R`Une fenêtre qui monte jusqu'à $12$ fait voir la différence : $f_1$ (orange) sort par le haut, $f_2$ (vert) plafonne à $10$`,
            },
          },
          {
            kind: 'para',
            text: R`Un graphique ne montre que la fenêtre choisie. Choisis-la avec soin, et vérifie toujours par le calcul.`,
          },
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — lire les limites et les asymptotes sur deux graphiques',
        blocks: [
          {
            kind: 'para',
            text: R`Sur chaque graphique, traduis ce que fait la courbe en termes de limites. Écris ensuite l'équation de chaque asymptote.`,
          },
          {
            kind: 'illustration',
            illustration: {
              kind: 'curvePlot',
              curves: [
                branche((x) => 3 - 1 / (x + 1), -6, -1.001, -5, 10),
                branche((x) => 3 - 1 / (x + 1), -0.999, 5, -5, 10),
              ],
              xMin: -6,
              xMax: 5,
              xTicks: [-5, -3, -1, 1, 3],
              yTicks: [3],
              verticalAsymptotes: [{ x: -1 }],
              horizontalAsymptotes: [{ y: 3 }],
              fixedYRange: { min: -5, max: 10 },
              xAxisLabel: 'x',
              yAxisLabel: 'y',
              caption: R`Graphique a : la fonction $f(x) = 3 - \dfrac{1}{x+1}$`,
            },
          },
          {
            kind: 'list',
            items: [
              R`$\lim\limits_{x \to -1^-} f(x) = +\infty$ et $\lim\limits_{x \to -1^+} f(x) = -\infty$ : asymptote verticale $x = -1$.`,
              R`$\lim\limits_{x \to -\infty} f(x) = 3$ et $\lim\limits_{x \to +\infty} f(x) = 3$ : asymptote horizontale $y = 3$.`,
            ],
          },
          {
            kind: 'illustration',
            illustration: {
              kind: 'curvePlot',
              curves: [
                branche((x) => 1 + (2 * x) / (x * x - 1), -5, -1.001, -7, 9),
                branche((x) => 1 + (2 * x) / (x * x - 1), -0.999, 0.999, -7, 9),
                branche((x) => 1 + (2 * x) / (x * x - 1), 1.001, 5, -7, 9),
              ],
              xMin: -5,
              xMax: 5,
              xTicks: [-4, -3, -2, -1, 1, 2, 3, 4],
              yTicks: [1],
              verticalAsymptotes: [{ x: -1 }, { x: 1 }],
              horizontalAsymptotes: [{ y: 1 }],
              fixedYRange: { min: -7, max: 9 },
              xAxisLabel: 'x',
              yAxisLabel: 'y',
              caption: R`Graphique b : la fonction $g(x) = 1 + \dfrac{2x}{x^2 - 1}$`,
            },
          },
          {
            kind: 'list',
            items: [
              R`En $-1$ : $\lim\limits_{x \to -1^-} g(x) = -\infty$ et $\lim\limits_{x \to -1^+} g(x) = +\infty$.`,
              R`En $1$ : $\lim\limits_{x \to 1^-} g(x) = -\infty$ et $\lim\limits_{x \to 1^+} g(x) = +\infty$.`,
              R`En $-\infty$ et en $+\infty$ : $\lim\limits_{x \to \pm\infty} g(x) = 1$.`,
              R`Asymptotes : deux verticales, $x = -1$ et $x = 1$, et une horizontale, $y = 1$.`,
            ],
          },
        ],
      },
      {
        kind: 'historique',
        titre: 'Le signe ∞, dessiné pour la première fois en 1655',
        text:
          'Le signe $\\infty$ que tu écris dans ce point a un inventeur connu. ' +
          'C\'est l\'Anglais **John Wallis** (1616–1703), professeur à l\'université d\'Oxford. ' +
          'En 1655, dans un livre sur les coniques, il l\'utilise pour la première fois. ' +
          'Il en a besoin pour parler d\'une quantité plus grande que tout nombre. ' +
          'On ne sait pas avec certitude pourquoi il a choisi ce dessin. ' +
          'Certains pensent à un ancien signe romain pour « mille ». ' +
          'D\'autres pensent à la dernière lettre grecque, oméga. Les historiens restent prudents : ' +
          'Wallis ne l\'a pas expliqué. Une chose est sûre : $\\infty$ n\'est pas un nombre. ' +
          'Écrire $\\lim\\limits_{x \\to a} f(x) = +\\infty$ veut dire que $f(x)$ finit par dépasser n\'importe quel nombre.',
        image: {
          src: '/images/historique/wallis.jpg',
          alt: 'Portrait peint de John Wallis en robe universitaire',
          caption: 'John Wallis, d\'après le portrait peint par Godfrey Kneller (1701). Domaine public.',
        },
      },
    ],
  },
]

export const recapItemsDecouvrir: string[] = [
  R`**Limite en un réel** : pour deviner $\lim\limits_{x \to a} f(x)$, on calcule les images de $a - \frac{1}{10^n}$ et de $a + \frac{1}{10^n}$ ; si $\lim\limits_{x \to a^-} f(x) \neq \lim\limits_{x \to a^+} f(x)$, la limite en $a$ n'existe pas.`,
  R`**Limites infinies et à l'infini** : $\lim\limits_{x \to a} f(x) = \pm\infty$ donne l'asymptote verticale $x = a$ ; $\lim\limits_{x \to \pm\infty} f(x) = b$ donne l'asymptote horizontale $y = b$ ; $\lim\limits_{x \to \pm\infty} \frac{k}{x^n} = 0$.`,
]

export const formulaireGroupesDecouvrir: FormulaireGroupe[] = [
  {
    title: 'Limites de référence',
    formulas: [
      { text: '$\\lim_{x\\to+\\infty} x^n = +\\infty$', condition: 'en −∞ : +∞ si n pair, −∞ si n impair' },
      { text: '$\\lim_{x\\to\\pm\\infty} 1/x = 0$' },
      { text: '$\\lim_{x\\to 0^+} 1/x = +\\infty \\quad \\lim_{x\\to 0^-} 1/x = -\\infty$' },
      { text: R`$\lim_{x\to\pm\infty} \frac{k}{x^n} = 0$`, condition: R`$k \in \mathbb{R}$, $n \geq 1$` },
      { text: R`$\lim_{x\to 0} \frac{1}{x^n} = +\infty$`, condition: R`si $n$ est pair` },
      { text: R`$\lim_{x\to 0^-} \frac{1}{x^n} = -\infty \quad \lim_{x\to 0^+} \frac{1}{x^n} = +\infty$`, condition: R`si $n$ est impair` },
    ],
  },
]
