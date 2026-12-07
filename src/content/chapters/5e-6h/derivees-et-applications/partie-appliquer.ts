import type { ChapterSection, FormulaireGroupe } from '../../../types'

/**
 * 5e (6h) — Dérivées et applications, partie « Limites, approximations et applications » (points 12 à 16).
 * Squelette du coordinateur (06/12/2026, chantier C56D) : COPIE du chapitre 5e (4h) « Dérivées et applications »
 * (texte en français simple, exemples, figures et ateliers repris tels quels, blocs redistribués entre les points)
 * + marqueurs des ajouts du manuel 6h (chapitre « Dérivées et applications », p. 194–254). Décisions du professeur
 * (06/12/2026) : partir de la 4h + ajouts 6h ; démonstrations complètes, en douceur ; Lagrange et la composée admis.
 * Cartes : copies 56gen82–56gen101 (alias provisoires vers les applis 4h dans `entrainement/registry.ts`) ;
 * marqueurs `// ⟨à rédiger (R…) : …⟩` = chantier de rédaction ; `// ⟨carte …⟩` et `// ⟨atelier …⟩` = chantiers E et G.
 * Garder `// ⟨fin-point …⟩` en dernière ligne de chaque `blocks`. Plan : `scratchpad/c56-derivees/plan.md`.
 */

export const sectionsAppliquer: ChapterSection[] = [
  // ═══════════════════════════════════════════════════════════════════════════════════════════════════════════
  // Point 12 — La règle de L'Hospital (manuel : exploration 15 p. 208, synthèse 15 p. 224–226, exercice 22 p. 240).
  {
    id: 'regle-hospital',
    number: 12,
    title: 'La règle de L\'Hospital',
    kicker: 'formes « 0 ⁄ 0 » et « ∞ ⁄ ∞ » : lim f ⁄ g = lim f′ ⁄ g′ ; à gauche, à droite, en ±∞ ; quand la règle ne s\'applique pas',
    titreCourt: 'L\'Hospital',
    partie: 'Limites, approximations et applications',
    essentiel: [
      'Pour une forme $\\dfrac{0}{0}$ ou $\\dfrac{\\infty}{\\infty}$ : $\\lim\\limits_{x \\to a} \\dfrac{f(x)}{g(x)} =$ $\\lim\\limits_{x \\to a} \\dfrac{f\'(x)}{g\'(x)}$, si cette seconde limite existe (un nombre, $+\\infty$ ou $-\\infty$).',
      'On dérive f et g **séparément**, jamais le quotient. La règle vaut aussi à gauche, à droite et en $\\pm\\infty$.',
      'Vérifie toujours la forme d\'abord : sans forme indéterminée, la règle donne un résultat faux.',
    ],
    enTroisPhrases: [
      'Certaines limites donnent « 0 sur 0 » ou « infini sur infini ».',
      'On remplace alors f et g par leurs dérivées, puis on recalcule la limite.',
      'Vérifie d\'abord la forme indéterminée : sinon, la règle donne un résultat faux.',
    ],
    cartes: [
      { question: 'Que vaut $\\lim\\limits_{x \\to 0} \\dfrac{-x+\\sin^2 x}{x^2+x\\cos x}$ ?', reponse: 'Forme $\\dfrac{0}{0}$ : $\\dfrac{-1+2\\sin x\\cos x}{2x+\\cos x-x\\sin x} \\to \\dfrac{-1}{1} = -1$.' },
      { question: 'Où est l\'erreur ? « Pour la règle de L\'Hospital, je dérive le quotient $\\dfrac{f}{g}$ avec la règle du quotient. »', reponse: 'On dérive f et g **séparément** : on calcule la limite de $\\dfrac{f\'}{g\'}$, pas celle de $\\left(\\dfrac{f}{g}\\right)\'$.' },
      { question: 'Peut-on appliquer la règle à $\\dfrac{\\sqrt2-2\\cos x}{\\tan^2 x-1}$ en $\\dfrac{3\\pi}{4}$ ?', reponse: 'Non : le numérateur vaut $2\\sqrt2$, pas 0. Ce n\'est pas une forme indéterminée : $+\\infty$ à gauche, $-\\infty$ à droite.' },
      { question: 'Quelles sont les conditions de la règle de L\'Hospital ?', reponse: 'Une forme $\\dfrac{0}{0}$ ou $\\dfrac{\\infty}{\\infty}$ ; $g\'(x) \\neq 0$ près de a ; la limite de $\\dfrac{f\'}{g\'}$ existe.' },
    ],
    utilise: [
      { cible: '5e-6h/limites-et-asymptotes#regles-calcul', poids: 'indispensable', rappel: '$\\lim\\limits_{x \\to a} f(x) = L$ : f(x) se rapproche d\'autant plus de L que x se rapproche de a. Si la limite à gauche et la limite à droite diffèrent, la limite en a n\'existe pas. Trois formes indéterminées : $\\dfrac{0}{0}$, on factorise et on simplifie ; $\\dfrac{\\infty}{\\infty}$, on met en évidence le terme de plus haut degré ; $\\infty-\\infty$, terme dominant ou expression conjuguée s\'il y a des racines.' },
      { cible: '5e-6h/limites-et-asymptotes#limites-trigonometriques', poids: 'utile' },
    ],
    blocks: [
      {
        kind: 'para',
        text: 'Tu sais déjà lever certaines formes indéterminées ([[5e-6h/limites-et-asymptotes#regles-calcul|les règles de calcul des limites]]). Tu factorises, tu simplifies ou tu mets en évidence. Mais certaines limites résistent. Par exemple, $\\dfrac{x^2-4}{\\sin(\\pi x)}$ donne $\\dfrac{0}{0}$ en 2, et on ne sait pas factoriser le sinus. Les dérivées donnent alors une méthode simple : la **règle de L\'Hospital**.',
      },
      {
        kind: 'intuition',
        label: 'Pourquoi le quotient des pentes ?',
        text: 'Prends deux fonctions f et g nulles en a, comme sur la figure. Près de a, chaque courbe se confond avec sa tangente (point 2). Comme $f(a) = 0$, la tangente à f a pour équation $y = f\'(a)\\,(x-a)$. Donc $f(x) \\approx f\'(a)\\,(x-a)$ et, de même, $g(x) \\approx g\'(a)\\,(x-a)$. Le facteur $(x-a)$ se simplifie : $\\dfrac{f(x)}{g(x)} \\approx \\dfrac{f\'(a)}{g\'(a)}$. Près de a, le quotient des fonctions vaut presque le quotient des pentes de leurs tangentes.',
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: (x) => 3 * (x - 3), tone: 'faint', xMin: 1.7, xMax: 4.6 },
            { fn: (x) => 0.5 * (x - 3), tone: 'faint', xMin: 1.5, xMax: 4.5 },
            { fn: (x) => 3 * (x - 3) + 0.5 * (x - 3) ** 2, tone: 'accent', xMin: 1.5, xMax: 4.5 },
            { fn: (x) => 0.5 * (x - 3) + 0.15 * (x - 3) ** 3, tone: 'good', xMin: 1.5, xMax: 4.5 },
          ],
          xMin: 1.4,
          xMax: 4.6,
          xTicks: [3, 4],
          fixedYRange: { min: -4, max: 6 },
          points: [{ x: 3, y: 0, label: '', tone: 'bad' }],
          textLabels: [
            { x: 4.35, y: 5.6, text: 'f', tone: 'accent', anchor: 'start' },
            { x: 4.4, y: 1.7, text: 'g', tone: 'good', anchor: 'start' },
          ],
          xAxisLabel: 'x',
          yAxisLabel: 'y',
          caption: 'Les courbes de f (orange) et de g (vert) passent toutes les deux par $(3\\,;0)$. Leurs tangentes en 3, en gris, ont pour pentes 3 et $0{,}5$. Près de 3, $\\dfrac{f(x)}{g(x)}$ se rapproche de $\\dfrac{3}{0{,}5} = 6$.',
        },
      },
      {
        kind: 'definition',
        label: 'Règle de L\'Hospital (admise)',
        items: [
          'Soit a un réel. Les fonctions f et g sont dérivables sur un intervalle ouvert autour de a, sauf peut-être en a.',
          '**Si** $\\lim\\limits_{x \\to a} f(x) = \\lim\\limits_{x \\to a} g(x) = 0$, ou si $\\lim\\limits_{x \\to a} g(x) = +\\infty$ ou $-\\infty$ ;',
          'si $g\'(x) \\neq 0$ sur cet intervalle, sauf peut-être en a ;',
          'si $\\lim\\limits_{x \\to a} \\dfrac{f\'(x)}{g\'(x)}$ existe : un nombre réel, $+\\infty$ ou $-\\infty$ ;',
          '**alors** $\\lim\\limits_{x \\to a} \\dfrac{f(x)}{g(x)} =$ $\\lim\\limits_{x \\to a} \\dfrac{f\'(x)}{g\'(x)}$.',
        ],
      },
      {
        kind: 'methode',
        label: 'Appliquer la règle de L\'Hospital',
        items: [
          'Remplace x par a. Vérifie que tu obtiens bien $\\dfrac{0}{0}$ ou $\\dfrac{\\infty}{\\infty}$ : sinon, la règle ne s\'applique pas.',
          'Dérive le numérateur et le dénominateur **séparément** : $f\'(x)$ et $g\'(x)$. Ne dérive jamais le quotient.',
          'Calcule la limite de $\\dfrac{f\'(x)}{g\'(x)}$. Si c\'est encore une forme indéterminée, recommence.',
          'Si le résultat dépend du côté, calcule la limite à gauche et la limite à droite.',
        ],
      },
      {
        kind: 'exemple',
        badge: 'forme 0 ⁄ 0 avec un sinus',
        formula: 'Calcule $\\lim\\limits_{x \\to 0} \\dfrac{-x+\\sin^2 x}{x^2+x\\cos x}$.',
        steps: [
          { tag: 'vérifier la forme', text: '$-0+\\sin^2 0 = 0$ et $0^2+0 \\cdot \\cos 0 = 0$ : forme $\\dfrac{0}{0}$' },
          { tag: 'dériver séparément', text: '$(-x+\\sin^2 x)\' = -1+2\\sin x\\cos x$ et $(x^2+x\\cos x)\' = 2x+\\cos x-x\\sin x$' },
          { tag: 'limite du nouveau quotient', text: '$\\lim\\limits_{x \\to 0} \\dfrac{-1+2\\sin x\\cos x}{2x+\\cos x-x\\sin x}$ $= \\dfrac{-1+0}{0+1-0} = -1$' },
        ],
        result: { tag: 'conclusion', text: '$\\lim\\limits_{x \\to 0} \\dfrac{-x+\\sin^2 x}{x^2+x\\cos x} = -1$' },
      },
      {
        kind: 'exemple',
        badge: 'forme ∞ ⁄ ∞ avec la tangente',
        formula: 'Calcule $\\lim\\limits_{x \\to \\frac{\\pi}{2}} \\dfrac{-3+\\tan^4 x}{2+\\tan^2 x}$.',
        steps: [
          { tag: 'vérifier la forme', text: 'quand $x \\to \\dfrac{\\pi}{2}$, $\\tan^2 x \\to +\\infty$ : forme $\\dfrac{+\\infty}{+\\infty}$' },
          { tag: 'dériver séparément (règle de la chaîne)', text: '$(-3+\\tan^4 x)\' = \\dfrac{4\\tan^3 x}{\\cos^2 x}$ et $(2+\\tan^2 x)\' = \\dfrac{2\\tan x}{\\cos^2 x}$' },
          { tag: 'simplifier, puis passer à la limite', text: '$\\dfrac{4\\tan^3 x}{\\cos^2 x} \\cdot \\dfrac{\\cos^2 x}{2\\tan x} = 2\\tan^2 x \\to +\\infty$' },
        ],
        result: { tag: 'conclusion', text: '$\\lim\\limits_{x \\to \\frac{\\pi}{2}} \\dfrac{-3+\\tan^4 x}{2+\\tan^2 x} = +\\infty$' },
      },
      {
        kind: 'attention',
        label: 'Utile seulement pour 0 ⁄ 0 et ∞ ⁄ ∞',
        text: 'En pratique, on utilise la règle pour les formes $\\dfrac{0}{0}$ et $\\dfrac{\\infty}{\\infty}$. Elle est inutile pour un nombre divisé par l\'infini : $\\dfrac{k}{\\pm\\infty} = 0$ directement. Les formes $\\infty \\cdot 0$ et $\\infty-\\infty$ s\'écrivent d\'abord comme un quotient. Par exemple, $x^2\\tan x+\\dfrac{x^2}{\\cos x} = \\dfrac{x^2(\\sin x+1)}{\\cos x}$ donne $\\dfrac{0}{0}$ en $\\dfrac{3\\pi}{2}$.',
      },
      { kind: 'subheading', text: 'À gauche, à droite et en l\'infini' },
      {
        kind: 'para',
        text: 'La règle vaut aussi pour une limite à gauche ($x \\to a^-$), à droite ($x \\to a^+$), en $+\\infty$ ou en $-\\infty$. On vérifie la forme de la même façon.',
      },
      {
        kind: 'exemple',
        badge: 'deux côtés, deux limites',
        formula: 'Calcule $\\lim\\limits_{x \\to 0} \\dfrac{x^3+2x}{x^4+\\sin^2 x}$, si elle existe.',
        steps: [
          { tag: 'vérifier la forme', text: 'le numérateur et le dénominateur valent 0 en 0 : forme $\\dfrac{0}{0}$' },
          { tag: 'dériver séparément', text: '$\\dfrac{3x^2+2}{4x^3+2\\sin x\\cos x}$ : le numérateur tend vers 2, le dénominateur vers 0' },
          { tag: 'à droite, x > 0', text: '$4x^3+2\\sin x\\cos x > 0$ : la limite vaut $\\dfrac{2}{0^+} = +\\infty$' },
          { tag: 'à gauche, x < 0', text: '$4x^3+2\\sin x\\cos x < 0$ : la limite vaut $\\dfrac{2}{0^-} = -\\infty$' },
        ],
        result: { tag: 'conclusion', text: 'les deux côtés donnent des limites différentes : la limite en 0 n\'existe pas.' },
      },
      {
        kind: 'exemple',
        badge: 'limite en +∞ par la règle',
        formula: 'Calcule $\\lim\\limits_{x \\to +\\infty} \\dfrac{1-\\cos\\frac{1}{x}}{\\sin\\frac{1}{x}}$.',
        steps: [
          { tag: 'vérifier la forme', text: '$\\dfrac{1}{x} \\to 0$, donc $1-\\cos\\dfrac{1}{x} \\to 0$ et $\\sin\\dfrac{1}{x} \\to 0$ : forme $\\dfrac{0}{0}$' },
          { tag: 'dériver séparément (règle de la chaîne)', text: '$\\left(1-\\cos\\dfrac{1}{x}\\right)\' = -\\dfrac{1}{x^2}\\sin\\dfrac{1}{x}$ et $\\left(\\sin\\dfrac{1}{x}\\right)\' = -\\dfrac{1}{x^2}\\cos\\dfrac{1}{x}$' },
          { tag: 'simplifier par −1⁄x²', text: '$\\dfrac{\\sin\\frac{1}{x}}{\\cos\\frac{1}{x}} = \\tan\\dfrac{1}{x} \\to \\tan 0 = 0$' },
        ],
        result: { tag: 'conclusion', text: '$\\lim\\limits_{x \\to +\\infty} \\dfrac{1-\\cos\\frac{1}{x}}{\\sin\\frac{1}{x}} = 0$' },
      },
      {
        kind: 'piege',
        label: 'Appliquer la règle sans forme indéterminée',
        text: 'Compare $\\dfrac{\\sqrt2+2\\cos x}{\\tan^2 x-1}$ et $\\dfrac{\\sqrt2-2\\cos x}{\\tan^2 x-1}$ en $\\dfrac{3\\pi}{4}$. La première donne $\\dfrac{0}{0}$, et la règle donne la limite $\\dfrac{\\sqrt2}{4}$. Dans la seconde, le numérateur vaut $\\sqrt2+\\sqrt2 = 2\\sqrt2$, pas 0. Ce n\'est **pas** une forme indéterminée : un nombre est divisé par un dénominateur qui tend vers 0. La limite vaut $+\\infty$ à gauche et $-\\infty$ à droite. Ici, la règle donnerait $-\\dfrac{\\sqrt2}{4}$ : un résultat faux. Vérifie toujours la forme avant de dériver.',
      },
      {
        kind: 'attention',
        label: 'Quand f′ ⁄ g′ n\'a pas de limite',
        text: 'La règle demande aussi que la limite de $\\dfrac{f\'}{g\'}$ existe. Sinon, elle ne dit rien : il faut une autre méthode. Par exemple, en $+\\infty$, $\\dfrac{x+\\sin x}{x}$ est une forme $\\dfrac{\\infty}{\\infty}$. Le quotient des dérivées, $1+\\cos x$, n\'a pas de limite. Pourtant, $\\dfrac{x+\\sin x}{x} = 1+\\dfrac{\\sin x}{x}$ tend vers 1, car $\\dfrac{\\sin x}{x}$ tend vers 0.',
      },
      {
        kind: 'para',
        text: 'Pour t\'entraîner, calcule ces limites s\'il y a lieu, avec la règle de L\'Hospital ou une autre méthode. La réponse suit chaque limite.',
      },
      {
        kind: 'list',
        items: [
          '$\\lim\\limits_{x \\to 2} \\dfrac{x^2-4}{\\sin(\\pi x)}$ : $\\dfrac{4}{\\pi}$.',
          '$\\lim\\limits_{x \\to 0} \\dfrac{2x}{\\sin^2 x}$ : $-\\infty$ à gauche, $+\\infty$ à droite, donc pas de limite.',
          '$\\lim\\limits_{x \\to \\frac{\\pi}{2}} \\dfrac{\\sqrt{\\sin x}-1}{\\cos x}$ : 0.',
          '$\\lim\\limits_{x \\to \\frac{\\pi}{4}} \\dfrac{2x+\\tan 2x}{3x+\\tan 2x}$ : 1.',
          '$\\lim\\limits_{x \\to 0} \\dfrac{2x+x^{-2}}{4x+x^{-4}}$ : 0. Ici, multiplier d\'abord par $x^4$ est plus simple.',
        ],
      },
      {
        kind: 'historique',
        titre: 'Une règle achetée : Jean Bernoulli et le marquis de L\'Hospital',
        text: 'La règle porte le nom du marquis **Guillaume de L\'Hospital**, un noble français. En 1696, il publie le premier livre de calcul différentiel. Mais la règle a été trouvée par son professeur, le Suisse **Jean Bernoulli** (1667–1748). L\'Hospital le payait pour recevoir ses découvertes et pouvoir s\'en servir. Après la mort du marquis, Bernoulli a réclamé la règle comme la sienne. Des lettres retrouvées bien plus tard lui ont donné raison.',
      },
      // ⟨atelier facultatif : aucun prévu (le chantier G peut en proposer un : « zoom sur f et g près de a »).⟩
      {
        kind: 'entrainement',
        title: 'Règle de L\'Hospital',
        generatorId: '56gen106',
        description: [
          'Cherche d\'abord la forme de la limite : 0 sur 0, infini sur infini, ou pas de forme indéterminée. Si la règle s\'applique, dérive le numérateur et le dénominateur chacun de son côté, parfois deux fois. Calcule ensuite la limite, à gauche et à droite si le signe change. Attention : la règle ne s\'applique pas à toutes les limites.',
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 106. Règle de L\'Hospital »',
      },
      // ⟨fin-point regle-hospital⟩
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════════════════════════════════════
  // Point 13 — Approximation affine et méthode de Newton-Raphson (manuel : exercices 19 et 20 p. 238–240).
  {
    id: 'approximation-newton',
    number: 13,
    title: 'Approximation affine et méthode de Newton-Raphson',
    kicker: 'f(a + h) ≈ f(a) + h·f′(a) près de a ; zéros d\'une fonction : x₂ = x₁ − f(x₁) ⁄ f′(x₁), et on recommence',
    titreCourt: 'Approximation et Newton',
    partie: 'Limites, approximations et applications',
    essentiel: [
      'Près de a, la tangente remplace la courbe : $f(a+h) \\approx f(a)+f\'(a)\\,h$ pour h petit. L\'erreur commise est d\'autant plus petite que h est petit.',
      'Méthode de Newton-Raphson : la tangente en $x_1$ coupe l\'axe des abscisses en $x_2 = x_1-\\dfrac{f(x_1)}{f\'(x_1)}$. On recommence depuis $x_2$.',
      'En quelques étapes, on approche un zéro de f, bien plus vite que par dichotomie. Mais la méthode ne marche pas toujours : vérifie que les valeurs se stabilisent.',
    ],
    enTroisPhrases: [
      'La tangente donne des valeurs approchées d\'une fonction juste à côté d\'un point connu.',
      'Pour approcher un zéro, on suit la tangente jusqu\'à l\'axe, puis on recommence.',
      'On calcule $x_2 = x_1-\\dfrac{f(x_1)}{f\'(x_1)}$ ; la méthode peut parfois tourner en rond.',
    ],
    cartes: [
      { question: '$f(x) = -2x^3+7x^2-9$ : valeur approchée de $f(2{,}1)$ par la tangente en 2 ?', reponse: '$f(2) = 3$ et $f\'(2) = 4$ : $f(2{,}1) \\approx 3+4 \\cdot 0{,}1 = 3{,}4$ (vraie valeur : $3{,}348$).' },
      { question: 'Près de 0, quelle approximation affine de $\\sqrt{1+x}$ ?', reponse: '$\\sqrt{1+x} \\approx 1+\\dfrac{x}{2}$.' },
      { question: 'Où est l\'erreur ? « Newton-Raphson : $x_2 = x_1-\\dfrac{f\'(x_1)}{f(x_1)}$. »', reponse: 'La fraction est à l\'envers : $x_2 = x_1-\\dfrac{f(x_1)}{f\'(x_1)}$.' },
      { question: '$f(x) = x^3-2x-5$ et $x_1 = 3$ : que vaut $x_2$ ?', reponse: '$f(3) = 16$ et $f\'(3) = 25$ : $x_2 = 3-\\dfrac{16}{25} = 2{,}36$.' },
    ],
    utilise: [
      { cible: '5e-6h/continuite#valeurs-intermediaires', poids: 'utile' },
    ],
    blocks: [
      // (copié de la 5e (4h), point 2 « tangentes », blocs 14, 15, 16, 17, 18)
      { kind: 'subheading', text: 'La tangente, meilleure approximation de la courbe' },
      {
        kind: 'rappel',
        label: 'Rappel — approximation affine',
        items: [
          'Près de a, la courbe et sa tangente se confondent. Pour h petit : $f(a+h) \\approx f(a) + f\'(a)\\,h$. La tangente sert de « règle » pour estimer f juste à côté d\'un point connu. C\'est l\'**approximation affine** : une valeur approchée obtenue avec une droite.',
        ],
      },
      {
        kind: 'exemple',
        badge: 'approximation affine d\'une puissance',
        formula: 'Estime $1{,}02^3$ sans calculatrice, à l\'aide de la tangente à $f(x) = x^3$ en $a = 1$.',
        steps: [
          { tag: 'valeur et pente en a = 1', text: '$f(1) = 1$ ; $f\'(x) = 3x^2 \\implies f\'(1) = 3$' },
          { tag: 'approximation avec h = 0,02', text: '$f(1{,}02) \\approx f(1) + f\'(1) \\cdot 0{,}02$ $= 1 + 0{,}06 = 1{,}06$' },
        ],
        result: {
          tag: 'contrôle',
          text: 'la valeur exacte vaut $1{,}061208$ : l\'erreur est d\'environ $0{,}001$, d\'autant plus petite que h est petit.',
        },
      },
      {
        kind: 'attention',
        label: 'Erreur commise, h négatif et radians',
        text:
          'L\'**erreur commise** est l\'écart, compté en positif, entre la valeur exacte et l\'approximation. La valeur exacte peut être celle de la calculatrice. Cet écart vaut $\\left|f(a+h)-\\big(f(a)+f\'(a)\\,h\\big)\\right|$. Attention, h garde son signe : $\\sqrt{15{,}98}$ s\'écrit $f(16+h)$ avec $h=-0{,}02$. Pour sin, cos et tan, l\'angle est en **radians**, une autre unité d\'angle que le degré. C\'est seulement en radians que $(\\sin x)\'=\\cos x$. Donc $\\sin(0{,}1)\\approx \\sin 0+\\cos 0\\cdot 0{,}1=0{,}1$.',
      },
      {
        kind: 'atelier',
        tag: 'approximation-erreur-widget',
        label: 'Manipule toi-même : l\'erreur de l\'approximation affine',
        caption:
          'Choisis $\\sqrt{x}$ en 4, $x^5$ en 1 ou $\\dfrac{1}{x}$ en 1, puis fais varier h. Le segment rouge est l\'erreur commise entre $f(a+h)$ et $f(a)+f\'(a)\\,h$. Le tableau montre que $\\dfrac{\\text{erreur}}{h^2}$ se stabilise quand h devient petit. Diviser h par 10 divise l\'erreur par environ 100.',
      },
      {
        kind: 'exemple',
        badge: 'tangente qui estime f(2,1) et f(1,99)',
        formula: 'Soit $f(x) = -2x^3+7x^2-9$. Estime $f(2{,}1)$ et $f(1{,}99)$ à l\'aide de la tangente au point $(2\\,;3)$.',
        steps: [
          { tag: 'valeur et pente en a = 2', text: '$f(2) = -16+28-9 = 3$ ; $f\'(x) = -6x^2+14x$, donc $f\'(2) = -24+28 = 4$' },
          { tag: 'tangente', text: '$y-3 = 4(x-2)$, soit $y = 4x-5$' },
          { tag: 'h = 0,1, puis h = −0,01', text: '$f(2{,}1) \\approx 3+4 \\cdot 0{,}1 = 3{,}4$ ; $f(1{,}99) \\approx 3+4 \\cdot (-0{,}01) = 2{,}96$' },
        ],
        result: {
          tag: 'contrôle à la calculatrice',
          text: 'les vraies valeurs sont $3{,}348$ et $2{,}9595$. Les erreurs valent $0{,}052$ et $0{,}0005$ : avec h dix fois plus petit, l\'erreur est environ cent fois plus petite.',
        },
      },
      {
        kind: 'para',
        text: 'Avec $a = 0$, la formule donne des valeurs approchées très utiles. Par exemple, $(1+x)^4$ vaut 1 en 0, et sa dérivée $4(1+x)^3$ vaut 4 en 0. Donc $(1+x)^4 \\approx 1+4x$ quand x est proche de 0. Le tableau donne aussi l\'erreur commise pour $x = 0{,}03$.',
      },
      {
        kind: 'featureTable',
        headers: ['Fonction', 'Près de 0', 'Erreur pour x = 0,03'],
        rows: [
          ['$(1+x)^4$', '$\\approx 1+4x$', '$\\approx 0{,}0055$'],
          ['$\\sqrt{1+x}$', '$\\approx 1+\\dfrac{x}{2}$', '$\\approx 0{,}000\\,11$'],
          ['$\\dfrac{1}{1+x}$', '$\\approx 1-x$', '$\\approx 0{,}000\\,87$'],
          ['$\\sin x$ (x en radians)', '$\\approx x$', '$\\approx 0{,}000\\,004\\,5$'],
        ],
      },
      // (copié de la 5e (4h), point 2 « tangentes », blocs 21)
      {
        kind: 'entrainement',
        title: 'Approximation affine',
        generatorId: '56gen95',
        description: [
          'Estime √4,02, 1,02⁵, 1/0,98 ou sin 0,1 sans calculatrice, grâce à la tangente. Choisis a et h, calcule f(a) et f′(a), puis f(a) + f′(a)·h. ' +
            'Mesure ensuite l\'erreur commise. Aussi avec √(x + 3), 1/(x² + 1) ou un polynôme du troisième degré. ' +
            'Et en contexte : un cube ou une plaque qui grandit en chauffant.',
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 95. Approximation affine »',
      },
      { kind: 'subheading', text: 'Approcher un zéro : la méthode de Newton-Raphson' },
      {
        kind: 'para',
        text: 'Tu sais encadrer un zéro par dichotomie ([[5e-6h/continuite#valeurs-intermediaires|Bolzano et la dichotomie]]). Chaque étape divise l\'intervalle par 2 : c\'est sûr, mais lent. La tangente permet d\'aller beaucoup plus vite.',
      },
      {
        kind: 'intuition',
        label: 'L\'idée : suivre la tangente jusqu\'à l\'axe',
        text: 'Pars d\'un nombre $x_1$ proche du zéro cherché. Près du point $A(x_1\\,;f(x_1))$, la courbe se confond avec sa tangente. Cette tangente coupe l\'axe des abscisses en un nombre $x_2$, plus proche du zéro. On recommence au point $B(x_2\\,;f(x_2))$ : on obtient $x_3$, et ainsi de suite.',
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: (x) => 16 + 25 * (x - 3), tone: 'good', xMin: 2.2, xMax: 3.08 },
            { fn: (x) => 3.424256 + 14.7088 * (x - 2.36), tone: 'faint', xMin: 1.95, xMax: 2.5 },
            { fn: (x) => x ** 3 - 2 * x - 5, tone: 'accent', xMin: 1.8, xMax: 3.1 },
          ],
          xMin: 1.75,
          xMax: 3.15,
          xTicks: [2.127, 2.36, 3],
          xTickLabels: { 2.127: 'x₃', 2.36: 'x₂', 3: 'x₁' },
          yTicks: [5, 10, 15],
          fixedYRange: { min: -4, max: 18 },
          axisOfSymmetry: { x: 2.36, label: '' },
          points: [
            { x: 3, y: 16, label: 'A', tone: 'good', labelPos: 'left' },
            { x: 2.36, y: 3.424256, label: 'B', tone: 'good', labelPos: 'left' },
            { x: 2.0946, y: 0, label: 'zéro', tone: 'bad', labelPos: 'above' },
          ],
          xAxisLabel: 'x',
          yAxisLabel: 'y',
          caption: 'La courbe de $f(x) = x^3-2x-5$. La tangente en A (verte) coupe l\'axe en $x_2 = 2{,}36$. La tangente en B (grise) coupe l\'axe en $x_3 \\approx 2{,}127$, déjà proche du zéro, environ $2{,}0946$.',
        },
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — la formule de Newton-Raphson, à partir de l’équation de la tangente',
        blocks: [
          { kind: 'para', text: 'La tangente au point $A(x_1\\,;f(x_1))$ a pour équation $y = f(x_1)+f\'(x_1)\\,(x-x_1)$ (point 2).' },
          { kind: 'para', text: 'Elle coupe l\'axe des abscisses là où $y = 0$. On suppose $f\'(x_1) \\neq 0$. Sinon, la tangente est horizontale et ne coupe pas l\'axe.' },
          { kind: 'para', text: 'On résout $0 = f(x_1)+f\'(x_1)\\,(x-x_1)$. On divise par $f\'(x_1)$ : $x-x_1 = -\\dfrac{f(x_1)}{f\'(x_1)}$.' },
          { kind: 'para', text: 'Donc $x_2 = x_1-\\dfrac{f(x_1)}{f\'(x_1)}$. De la même façon, $x_3 = x_2-\\dfrac{f(x_2)}{f\'(x_2)}$, et ainsi de suite.' },
        ],
      },
      {
        kind: 'methode',
        label: 'Méthode de Newton-Raphson',
        items: [
          'Vérifie qu\'un zéro existe : f est continue et change de signe sur un intervalle. Choisis $x_1$ dans cet intervalle.',
          'Calcule $f\'(x)$, puis $x_2 = x_1-\\dfrac{f(x_1)}{f\'(x_1)}$.',
          'Recommence avec la même formule : $x_3$, $x_4$…',
          'Arrête-toi quand deux valeurs qui se suivent ont les mêmes décimales, autant que la précision demandée.',
        ],
      },
      {
        kind: 'exemple',
        badge: 'Newton-Raphson, quatre décimales',
        formula: 'Détermine, avec 4 décimales exactes, le zéro de $f(x) = x^3-2x-5$ situé dans $[2\\,;3]$.',
        steps: [
          { tag: 'un zéro existe', text: '$f(2) = -1 < 0$ et $f(3) = 16 > 0$ ; f est continue : un zéro se trouve dans $[2\\,;3]$ (Bolzano)' },
          { tag: 'dérivée et départ', text: '$f\'(x) = 3x^2-2$ ; on part de $x_1 = 3$' },
          { tag: 'première étape', text: '$x_2 = 3-\\dfrac{f(3)}{f\'(3)} = 3-\\dfrac{16}{25} = 2{,}36$' },
          { tag: 'étapes suivantes', text: '$x_3 \\approx 2{,}127\\,196\\,78$ ; $x_4 \\approx 2{,}095\\,136\\,04$ ; $x_5 \\approx 2{,}094\\,551\\,67$ ; $x_6 \\approx 2{,}094\\,551\\,48$' },
        ],
        result: {
          tag: 'conclusion',
          text: '$x_5$ et $x_6$ ont les mêmes quatre premières décimales : le zéro vaut $2{,}0945$, avec 4 décimales exactes. Partie de $[2\\,;3]$, la dichotomie demande environ 14 étapes pour cette précision.',
        },
      },
      {
        kind: 'astuce',
        label: 'À la calculatrice (Casio Graph Math+)',
        text: 'Tape 3, puis EXE. Tape ensuite la formule avec la touche Ans à la place de $x_1$ : $\\text{Ans}-\\dfrac{\\text{Ans}^3-2\\,\\text{Ans}-5}{3\\,\\text{Ans}^2-2}$. Chaque appui sur EXE donne la valeur suivante : $2{,}36$, puis $2{,}127\\,196\\,78$… Pour une fonction trigonométrique, règle d\'abord la calculatrice en mode Radian.',
      },
      {
        kind: 'piege',
        label: 'La méthode ne marche pas toujours',
        text: 'Si une tangente est presque horizontale, $x_2$ part très loin. La suite peut aussi tourner en rond. Par exemple, prends $f(x) = x^3-2x+2$ et $x_1 = 0$. On trouve $x_2 = 0-\\dfrac{2}{-2} = 1$, puis $x_3 = 1-\\dfrac{1}{1} = 0$ : on revient au départ, sans fin. Vérifie toujours que les valeurs se stabilisent. Sinon, change de point de départ ou reviens à la dichotomie.',
      },
      {
        kind: 'para',
        text: 'Pour t\'entraîner, avec la calculatrice. La réponse suit chaque question.',
      },
      {
        kind: 'list',
        items: [
          'Estime $\\sqrt{4{,}01}$ et $\\sqrt{3{,}99}$ avec la tangente à $\\sqrt{x+3}$ en 1 : $2{,}0025$ et $1{,}9975$.',
          'Estime $\\dfrac{1}{x^2+1}$ en $3{,}01$ et en $2{,}99$ avec la tangente en 3 : $0{,}0994$ et $0{,}1006$.',
          'Zéro de $x^3-x-1$ dans $[1\\,;2]$, arrondi à $10^{-5}$ : $1{,}324\\,72$.',
          'Zéro de $x^3+3x+1$ dans $[-1\\,;0]$, arrondi à $10^{-5}$ : $-0{,}322\\,19$.',
          'Zéro de $x-\\cos x$ dans $[0\\,;1]$, en radians, arrondi à $10^{-5}$ : $0{,}739\\,09$.',
        ],
      },
      {
        kind: 'atelier',
        tag: 'newton-raphson-widget',
        label: 'Manipule toi-même : la méthode de Newton-Raphson',
        caption:
          'Choisis x₁, puis avance étape par étape. La tangente en (xᵢ ; f(xᵢ)) coupe l\'axe des x en xᵢ₊₁, plus près du zéro. Le tableau donne les valeurs à 8 décimales. La loupe montre les dernières étapes de près. Essaie x³ − 2x + 2 depuis 0 : la méthode tourne en rond.',
      },
      {
        kind: 'entrainement',
        title: 'Méthode de Newton-Raphson',
        generatorId: '56gen107',
        description: [
          'Calcule la dérivée, choisis la bonne formule, puis calcule x₂ et x₃ au millionième avec ta calculatrice. Continue jusqu\'à quatre décimales stables pour trouver le zéro. Fonctions : polynômes du troisième degré, fonctions trigonométriques en radians, et un départ où la suite tourne en rond.',
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 107. Méthode de Newton-Raphson »',
      },
      // ⟨fin-point approximation-newton⟩
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════════════════════════════════════
  // Point 14 — Optimisation : aires, volumes, distances et temps (manuel : synthèse 16 p. 226, exercices 30, 32–34, 37, 38, 41, 44–46 p. 247–253).
  {
    id: 'optimiser-geometrie',
    number: 14,
    title: 'Optimisation : aires, volumes, distances et temps',
    kicker: 'une seule variable, son domaine réaliste, dérivée nulle, nature par le tableau de signes ; distance et temps minimaux',
    titreCourt: 'Optimisation',
    partie: 'Limites, approximations et applications',
    essentiel: [
      'Grâce à la contrainte, exprime la grandeur à optimiser en fonction d\'**une** seule variable, sur son domaine réaliste. Cette variable peut être une longueur ou un angle. Résous ensuite « dérivée = 0 ».',
      'Confirme la nature de l\'optimum par le tableau de signes de la dérivée. Il faut + puis − pour un maximum, − puis + pour un minimum : ne le suppose jamais.',
      'Pour une distance, on minimise $AM^2$ : même point optimal, et pas de racine à dériver. Si le zéro de la dérivée sort du domaine, l\'optimum est à une borne.',
    ],
    enTroisPhrases: [
      'On cherche la meilleure valeur d\'une grandeur dans une figure.',
      'Écris cette grandeur avec une seule variable, puis résous « dérivée = 0 ».',
      'Vérifie avec le tableau de signes ; si le zéro sort du domaine, l\'extremum est à une borne.',
    ],
    cartes: [
      { question: 'Rectangle de périmètre 40 m : quelle aire maximale ?', reponse: '$A(x) = x(20-x)$, maximale en $x = 10$ : un carré de 100 m².' },
      { question: 'Où est l\'erreur ? « L\'aire vaut $A = xy$ : je la dérive par rapport à x. »', reponse: 'Il faut d\'abord éliminer une variable avec la contrainte ($y = 20-x$), **avant** de dériver.' },
      { question: 'Boîte du carton de 30 cm : $V\'(x) = (30-2x)(30-6x)$. Quelle racine garder ?', reponse: '$x = 5$ : la racine $x = 15$ sort du domaine $]0\\,;15[$.' },
      { question: 'Gouttière : $A\'(\\alpha) = 144(2\\cos\\alpha-1)(\\cos\\alpha+1)$ sur $\\left]0\\,;\\dfrac{\\pi}{2}\\right]$. Quel angle donne l\'aire maximale ?', reponse: '$\\alpha = \\dfrac{\\pi}{3}$, soit $60^\\circ$ : $A\'$ y passe de + à −. L\'aire vaut alors $108\\sqrt3 \\approx 187$ cm².' },
    ],
    blocks: [
      // (copié de la 5e (4h), point 8 « optimisation-geometrique », blocs 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12)
      { kind: 'video', title: 'Optimisation géométrique : maximiser une aire sous contrainte avec la dérivée', youtubeId: 'rFeq-NezwlM' },
      {
        kind: 'methode',
        label: 'Optimiser une grandeur géométrique',
        items: [
          'Optimiser, c\'est chercher la plus grande ou la plus petite valeur possible. Exprime la grandeur à optimiser (aire, volume, périmètre) en fonction d\'**une seule** variable. Utilise la contrainte pour éliminer les autres : c\'est la condition imposée par l\'énoncé (un périmètre fixé, un volume fixé…).',
          'Dérive cette fonction, résous sa dérivée = 0.',
          'Confirme que c\'est bien un maximum (ou un minimum) par le **tableau de signes** de la dérivée, sur le domaine réaliste. Il faut + puis − pour un maximum, − puis + pour un minimum. Ne le suppose jamais !',
        ],
      },
      {
        kind: 'exemple',
        badge: 'rectangle de périmètre fixé, aire maximale',
        formula: 'Un rectangle a un périmètre fixé à 40 m. Quelles dimensions maximisent son aire ?',
        steps: [
          { tag: 'poser la contrainte', text: '$2x + 2y = 40 \\iff y = 20 - x$ (x = largeur, y = longueur, $x \\in \\, ]0\\,;20[$)' },
          { tag: 'exprimer l\'aire en fonction d\'UNE variable', text: '$A(x) = x(20-x) = 20x - x^2$' },
          { tag: 'dériver et résoudre A\'(x)=0', text: '$A\'(x) = 20 - 2x = 0 \\iff x = 10$' },
          { tag: 'confirmer le maximum — tableau de signes de A\'', text: '$A\'(x) > 0$ pour $0 < x < 10$ et $A\'(x) < 0$ pour $10 < x < 20$ : A croît puis décroît ⟹ $x=10$ est bien un **maximum**' },
        ],
        result: { tag: 'conclusion', text: '$x=10$ m, $y=20-10=10$ m (un **carré**) ⟹ aire maximale $A(10) = 100$ m²' },
        illustration: {
          kind: 'curvePlot',
          curves: [{ fn: (x) => 20 * x - x * x, tone: 'accent', xMin: 0, xMax: 20 }],
          xMin: -1,
          xMax: 21,
          xTicks: [10],
          fixedYRange: { min: -5, max: 115 },
          points: [{ x: 10, y: 100, label: 'x=10 m, A=100 m²', tone: 'good', labelPos: 'above' }],
          xAxisLabel: 'x (largeur, m)',
          yAxisLabel: 'A(x) (aire, m²)',
          caption: 'A(x)=20x−x² — le maximum de l\'aire est atteint au sommet de la parabole, en x=10 (rectangle carré)',
        },
      },
      {
        kind: 'attention',
        label: 'Ne jamais optimiser deux variables à la fois',
        text:
          'Tant que la fonction dépend de **deux** variables (ici x et y), on ne peut pas la dériver dans ce chapitre. Utilise **toujours** la contrainte pour éliminer une variable **avant** de dériver, jamais après !',
      },
      {
        kind: 'astuce',
        label: 'Vérifier le domaine réaliste de x',
        text:
          'Une largeur x doit être positive, sans être nulle, et plus petite que la moitié du périmètre : ici $x \\in \\, ]0\\,;20[$. Sinon, $y=20-x$ devient négatif ou nul. C\'est le **domaine réaliste** : les valeurs qui ont un sens dans le problème. Un extremum situé hors de ce domaine n\'aurait aucun sens géométrique.',
      },
      {
        kind: 'exemple',
        badge: 'affiche avec marges — surface de papier minimale',
        formula:
          'Une affiche contient une zone imprimée rectangulaire de 32 dm². Elle a une marge de 1 dm à gauche et à droite, et de 2 dm en haut et en bas. Quelles dimensions de la zone imprimée rendent la surface totale de l\'affiche minimale ?',
        steps: [
          { tag: 'contrainte — x = largeur imprimée, y = hauteur imprimée (en dm)', text: '$x \\cdot y = 32 \\iff y = \\dfrac{32}{x}$, avec $x > 0$' },
          {
            tag: 'surface totale en fonction de x seul — dimensions de l\'affiche : x+2 et y+4',
            text: '$S(x) = (x+2)\\left(\\dfrac{32}{x}+4\\right)$ $= 4x + \\dfrac{64}{x} + 40$',
          },
          { tag: 'dériver et résoudre S\'(x)=0', text: '$S\'(x) = 4 - \\dfrac{64}{x^2} = 0$ $\\iff x^2 = 16 \\iff x = 4$ (on rejette $x = -4$)' },
          { tag: 'nature — tableau de signes de S\'', text: '$S\'(x) < 0$ pour $0 < x < 4$ et $S\'(x) > 0$ pour $x > 4$ ⟹ minimum en $x = 4$' },
        ],
        result: {
          tag: 'conclusion',
          text: 'zone imprimée de 4 dm sur 8 dm, affiche de 6 dm sur 12 dm : surface minimale $S(4) = 72$ dm²',
        },
      },
      {
        kind: 'exemple',
        badge: 'boîte sans couvercle — volume maximal',
        formula:
          'Dans un carton carré de 30 cm de côté, on découpe un carré de côté x à chaque coin. On relève ensuite les bords pour former une boîte sans couvercle. Quelle valeur de x rend le volume maximal ?',
        steps: [
          { tag: 'dimensions et domaine', text: 'base carrée de côté $30-2x$, hauteur $x$, avec $x \\in \\,]0\\,;15[$' },
          { tag: 'volume en fonction de x seul', text: '$V(x) = x(30-2x)^2$' },
          {
            tag: "dériver (règle du produit) et résoudre V'(x) = 0",
            text: "$V'(x) = (30-2x)^2$ $+ x \\cdot 2(30-2x)(-2)$ $= (30-2x)(30-6x)$ : $V'(x) = 0 \\iff x = 15$ (hors du domaine) ou $x = 5$",
          },
          { tag: "nature — tableau de signes de V'", text: "$V' > 0$ sur $]0\\,;5[$ et $V' < 0$ sur $]5\\,;15[$ : maximum en $x = 5$" },
        ],
        result: { tag: 'résultat', text: 'carrés de 5 cm : boîte de $20 \\times 20 \\times 5$ cm, volume maximal $V(5) = 2000$ cm³' },
      },
      {
        kind: 'atelier',
        tag: 'boite-carton-widget',
        label: 'Manipule toi-même : la boîte en carton',
        caption:
          'Fais glisser x : les carrés découpés grandissent, la boîte devient moins large mais plus haute. Le point suit la courbe V(x). Tant que V\'(x) > 0, le volume augmente. Il est maximal là où V\'(x) = 0 : x = 5 cm pour le carré de 30 cm. Pour une feuille A4, c\'est x ≈ 4,04 cm.',
      },
      {
        kind: 'astuce',
        label: 'Quand la grandeur dépend d\'un angle',
        text:
          'La grandeur à optimiser dépend parfois d\'un angle α : un trapèze dont on relève les côtés, par exemple. Exprime-la alors avec $\\sin\\alpha$ et $\\cos\\alpha$. Utilise ensuite $\\sin^2\\alpha = 1 - \\cos^2\\alpha$ pour n\'en garder qu\'un. Dérive avec α en **radians**. Convertis en degrés seulement à la fin, si l\'énoncé le demande.',
      },
      {
        kind: 'application',
        titre: 'Minimiser la quantité de métal d\'une canette',
        illustrations: [
          {
            kind: 'curvePlot',
            curves: [{ fn: (r) => 2 * Math.PI * r * r + (2 * 330) / r, tone: 'accent', xMin: 1.5, xMax: 8 }],
            xMin: 0,
            xMax: 8,
            xTicks: [2, 4, 6, 8],
            fixedYRange: { min: 0, max: 700 },
            points: [{ x: 3.75, y: 264, label: 'minimum — r ≈ 3,75 cm', tone: 'good', labelPos: 'above' }],
            xAxisLabel: 'rayon r (cm)',
            yAxisLabel: 'aire totale (cm²)',
            caption:
              'Pour un volume fixé à 330 cm³, l\'aire vaut $A(r)=2\\pi r^2+\\frac{660}{r}$ : base, couvercle et paroi, la hauteur étant éliminée grâce au volume. Elle est minimale en r ≈ 3,75 cm, avec h = 2r ≈ 7,5 cm. Une vraie canette de 33 cl est plus haute : r ≈ 3,3 cm, h ≈ 11,5 cm, soit h ≈ 3,5r.',
          },
        ],
        text:
          'Une canette de boisson a un volume fixé par la loi (33 cl, par exemple). Mais sa forme n\'est pas imposée : seuls le rayon et la hauteur doivent donner ce volume. On veut utiliser le moins de métal possible : c\'est moins cher à fabriquer et plus léger à transporter. Il faut donc minimiser l\'aire totale de la canette (base, couvercle et paroi), avec un volume constant. C\'est le même principe que l\'exemple du rectangle ci-dessus, appliqué à un solide. On exprime l\'aire en fonction d\'une seule variable, le rayon, grâce au volume. En dérivant, les ingénieurs trouvent le meilleur rapport entre hauteur et rayon. Si le métal a partout la même épaisseur, c\'est h = 2r. Pourtant, les vraies canettes sont plus hautes (h ≈ 3,5r). Leur fond et leur couvercle sont bien plus épais que la paroi. Et le pliage qui ferme le bord consomme de la matière. Un bon modèle se critique toujours. Il faut alors compter le fond et le couvercle « plus cher » : l\'optimum se déplace vers des canettes plus hautes.',
        domaines: ['Ingénierie', 'Industrie'],
      },
      {
        kind: 'atelier',
        tag: 'canette-optimale-widget',
        label: 'Manipule toi-même : la canette optimale',
        caption:
          'Pour 330 cm³, fais varier le rayon : l\'aire de métal est minimale quand ' +
          '$h = 2r$. Coche « fond et couvercle épais » : l\'optimum passe à $h = 4r$, plus proche ' +
          'd\'une vraie canette ($\\dfrac{h}{r} \\approx 3{,}5$). Un modèle plus réaliste change la réponse.',
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — à périmètre fixé, le rectangle d’aire maximale est un carré ; la canette optimale a h = 2r',
        blocks: [
          { kind: 'para', text: '**a. Rectangle de périmètre P fixé.** Avec x la largeur, la longueur vaut $y = \\dfrac{P}{2}-x$, pour $x \\in \\left]0\\,;\\dfrac{P}{2}\\right[$. L\'aire vaut $A(x) = x\\left(\\dfrac{P}{2}-x\\right) = \\dfrac{P}{2}\\,x-x^2$.' },
          { kind: 'para', text: '$A\'(x) = \\dfrac{P}{2}-2x$ s\'annule en $x = \\dfrac{P}{4}$ ; elle est positive avant, négative après : maximum. Alors $y = \\dfrac{P}{2}-\\dfrac{P}{4} = \\dfrac{P}{4} = x$ : le rectangle est un carré, quel que soit P.' },
          { kind: 'para', text: '**b. Canette de volume V fixé.** La contrainte $\\pi r^2 h = V$ donne $h = \\dfrac{V}{\\pi r^2}$. Aire de métal (fond, couvercle et paroi) : $A(r) = 2\\pi r^2+2\\pi r h = 2\\pi r^2+\\dfrac{2V}{r}$, pour $r > 0$.' },
          { kind: 'para', text: '$A\'(r) = 4\\pi r-\\dfrac{2V}{r^2} = \\dfrac{4\\pi r^3-2V}{r^2}$ a le signe de $4\\pi r^3-2V$ : négative, puis positive. Minimum quand $r^3 = \\dfrac{V}{2\\pi}$.' },
          { kind: 'para', text: 'Alors $h = \\dfrac{V}{\\pi r^2} = \\dfrac{2\\pi r^3}{\\pi r^2} = 2r$ : la hauteur vaut le diamètre, pour tout volume V (330 cm³ donne $r \\approx 3{,}75$ cm, comme dans l\'application).' },
        ],
      },
      {
        kind: 'entrainement',
        title: 'Optimisation géométrique',
        generatorId: '56gen96',
        description: [
          'Maximise ou minimise une aire sous contrainte : trapèze (angle α), cylindre, affiche avec marges, fenêtre en demi-cercle. Exprime la grandeur en fonction d\'une seule variable et dérive. Justifie ensuite la nature de l\'extremum par le tableau de signes.',
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 96. Optimisation géométrique »',
      },
      {
        kind: 'exemple',
        badge: 'gouttière — angle qui maximise la section',
        formula: 'Pour faire une gouttière, on plie une feuille de zinc large de 36 cm en trois bandes de 12 cm. Les deux bords sont relevés du même angle α par rapport au prolongement du fond. Quel angle rend l\'aire de la section maximale ?',
        steps: [
          { tag: 'la section est un trapèze', text: 'hauteur $12\\sin\\alpha$ ; petite base 12 ; grande base $12+2 \\cdot 12\\cos\\alpha$, avec $\\alpha \\in \\left]0\\,;\\dfrac{\\pi}{2}\\right]$' },
          { tag: 'aire en fonction de α seul', text: '$A(\\alpha) = \\dfrac{12+12+24\\cos\\alpha}{2} \\cdot 12\\sin\\alpha$ $= 144\\sin\\alpha\\,(1+\\cos\\alpha)$' },
          { tag: 'dériver (règle du produit), puis factoriser', text: '$A\'(\\alpha) = 144(\\cos\\alpha+\\cos^2\\alpha-\\sin^2\\alpha)$ $= 144(2\\cos^2\\alpha+\\cos\\alpha-1)$ $= 144(2\\cos\\alpha-1)(\\cos\\alpha+1)$' },
          { tag: 'nature — tableau de signes de A′', text: '$\\cos\\alpha+1 > 0$ ; $2\\cos\\alpha-1$ s\'annule en $\\alpha = \\dfrac{\\pi}{3}$, positif avant, négatif après : maximum' },
        ],
        result: { tag: 'conclusion', text: '$\\alpha = \\dfrac{\\pi}{3}$, soit $60^\\circ$ : aire maximale $A = 144 \\cdot \\dfrac{\\sqrt3}{2} \\cdot \\dfrac{3}{2} = 108\\sqrt3 \\approx 187{,}06$ cm²' },
      },
      // (copié de la 5e (4h), point 8 « optimisation-geometrique », blocs 13, 14)
      {
        kind: 'methode',
        label: 'Minimiser une distance ou un temps',
        items: [
          'Une **distance** se calcule par Pythagore. Pour un point $M(x\\,;f(x))$ et un point $A$, on minimise le carré de la distance, $D(x)=AM^2$, avec $AM^2=(x-x_A)^2$ $+\\,(f(x)-y_A)^2$. On trouve le même point optimal que pour $AM$, et il n\'y a plus de racine à dériver. On prend la racine à la fin.',
          'Un **temps** se calcule morceau par morceau : $t=\\dfrac{d}{v}$ sur chaque portion parcourue à vitesse constante. Par exemple : sable puis eau, route puis champ…',
          'Une longueur qui contient $\\sqrt{u}$ se dérive par la règle de la chaîne : $\\left(\\sqrt{u}\\right)\'=\\dfrac{u\'}{2\\sqrt{u}}$.',
          'Le **domaine réaliste** décide. Le zéro $x_0$ de la dérivée peut sortir du domaine : par exemple, une abscisse négative alors que x ≥ 0. La dérivée garde alors un seul signe. Le minimum se trouve donc à une **borne**. Compare toujours la valeur trouvée aux valeurs aux bornes.',
        ],
      },
      {
        kind: 'exemple',
        badge: 'point d’une courbe le plus proche d’un point',
        formula: 'Quel point M de la courbe de $f(x) = \\sqrt{x}$ est le plus proche du point $A(4{,}5\\,;0)$ ?',
        steps: [
          { tag: 'distance au carré, en fonction de x seul — M(x ; √x), avec x ≥ 0', text: '$D(x) = AM^2 = (x-4{,}5)^2+(\\sqrt{x})^2$ $= x^2-9x+20{,}25+x$ $= x^2-8x+20{,}25$' },
          { tag: 'dériver et résoudre D′(x) = 0', text: '$D\'(x) = 2x-8 = 0 \\iff x = 4$' },
          { tag: 'nature et borne', text: '$D\' < 0$ sur $[0\\,;4[$ et $D\' > 0$ après : minimum en $x = 4$ ; à la borne, $D(0) = 20{,}25$ dépasse $D(4) = 4{,}25$' },
        ],
        result: { tag: 'conclusion', text: '$M(4\\,;2)$, à la distance $AM = \\sqrt{4{,}25} = \\dfrac{\\sqrt{17}}{2} \\approx 2{,}06$. Remarque : (AM), de pente $-4$, est perpendiculaire à la tangente en M, de pente $f\'(4) = \\dfrac{1}{4}$.' },
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: (x) => Math.sqrt(Math.max(0, x)), tone: 'accent', xMin: 0, xMax: 7 },
            { fn: (x) => 2 - 4 * (x - 4), tone: 'good', xMin: 4, xMax: 4.5 },
          ],
          xMin: -0.5,
          xMax: 7,
          xTicks: [1, 2, 3, 4, 5, 6],
          yTicks: [1, 2],
          fixedYRange: { min: -0.6, max: 3 },
          points: [
            { x: 4.5, y: 0, label: 'A(4,5 ; 0)', tone: 'bad', labelPos: 'right' },
            { x: 4, y: 2, label: 'M(4 ; 2)', tone: 'good', labelPos: 'above' },
          ],
          xAxisLabel: 'x',
          yAxisLabel: 'y',
          caption: 'La courbe de $f(x) = \\sqrt{x}$ et le segment [AM], le plus court entre A et la courbe.',
        },
      },
      {
        kind: 'exemple',
        badge: 'station d’épuration — tuyaux les plus courts',
        formula: 'Deux usines A et B sont à 4 km et à 2 km d\'une route droite. Leurs pieds sur la route sont distants de 6 km. On construit une station d\'épuration S au bord de la route, reliée à chaque usine par un tuyau droit. Où placer S pour que la longueur totale des tuyaux soit minimale ?',
        steps: [
          { tag: 'longueur en fonction de x — x = distance de S au pied de A (en km)', text: '$L(x) = \\sqrt{16+x^2}+\\sqrt{4+(6-x)^2}$, avec $x \\in [0\\,;6]$' },
          { tag: 'dériver — (√u)′ = u′ ⁄ (2√u)', text: '$L\'(x) = \\dfrac{x}{\\sqrt{16+x^2}}-\\dfrac{6-x}{\\sqrt{4+(6-x)^2}}$' },
          { tag: 'résoudre L′(x) = 0', text: '$x\\sqrt{4+(6-x)^2} = (6-x)\\sqrt{16+x^2}$ ; au carré : $4x^2 = 16(6-x)^2$ ; les deux côtés sont positifs, donc $2x = 4(6-x)$ et $x = 4$' },
          { tag: 'nature et bornes', text: '$L\'(0) < 0$ et $L\'(6) > 0$ : L décroît, puis croît ; minimum en $x = 4$. Aux bornes, $L(0) \\approx 10{,}32$ et $L(6) \\approx 9{,}21$' },
        ],
        result: { tag: 'conclusion', text: 'S à 4 km du pied de A : $L(4) = \\sqrt{32}+\\sqrt8 = 6\\sqrt2 \\approx 8{,}49$ km. Les deux tuyaux font alors le même angle avec la route.' },
      },
      {
        kind: 'para',
        text: 'Pour t\'entraîner : une boîte de $10 \\times 10 \\times 8$ cm entre dans une pyramide à base carrée de côté x. Le volume de la pyramide est minimal pour $x = 15$ cm : sa hauteur vaut 24 cm et son volume 1 800 cm³. Autre défi : on place un cylindre dans un cône de hauteur 24 cm et de rayon 8 cm. Son volume est maximal pour un rayon de $\\dfrac{16}{3}$ cm et une hauteur de 8 cm.',
      },
      // (copié de la 5e (4h), point 8 « optimisation-geometrique », blocs 15)
      {
        kind: 'entrainement',
        title: 'Optimisation : distance et temps minimaux',
        generatorId: '56gen97',
        chantier: '5e-6h',
        description: [
          'Trouve le point d’une courbe le plus proche d’un point, en minimisant AM². Aide un sauveteur qui court puis nage. ' +
            'Place une pompe ou une station d’épuration pour raccourcir les tuyaux. Construis la fonction, dérive-la et résous f′(x) = 0. ' +
            'Étudie le signe de la dérivée sur le domaine réaliste et compare aux bornes.',
        ],
        whereLabel: '5e (6h) → « 97. Optimisation : distance et temps minimaux »',
      },
      // ⟨fin-point optimiser-geometrie⟩
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════════════════════════════════════
  // Point 15 — Contexte économique : coût marginal et bénéfice (manuel : synthèse 16 p. 226, exercices 27, 31, 42 p. 245–252).
  {
    id: 'cout-marginal-benefice',
    number: 15,
    title: 'Contexte économique : coût marginal et bénéfice',
    kicker: 'coût marginal ≈ C′(q) ; bénéfice maximal ⟺ Rm = Cm ; coût moyen minimal ⟺ Cm = coût moyen',
    titreCourt: 'Économie',
    partie: 'Limites, approximations et applications',
    essentiel: [
      'Le coût marginal $C\'(q)$ est proche du coût de l\'unité suivante, $C(q+1)-C(q)$, sans lui être égal. On compare les deux par un écart en % de $C\'(q)$.',
      'Bénéfice maximal : $B\'(x) = 0$, avec B′ qui passe de + à −. Cela revient à $R\'(x) = C\'(x)$ (recette marginale = coût marginal).',
      'Le coût moyen $C_M(q) = \\dfrac{C(q)}{q}$ est minimal quand $C\'(q) = C_M(q)$. La dichotomie ou la méthode de Newton-Raphson approchent la solution de cette équation.',
    ],
    enTroisPhrases: [
      'On applique les dérivées aux coûts, aux recettes et aux bénéfices.',
      'Le coût marginal $C\'(q)$ est proche du coût de l\'unité suivante, sans lui être égal.',
      'Le bénéfice est maximal quand $B\'(x) = 0$ et que $B\'$ passe de + à −.',
    ],
    cartes: [
      { question: '$C(q) = q^2+4q+100$ : que valent $C\'(10)$ et $C(11)-C(10)$ ?', reponse: '24 € et 25 € : écart $\\approx 4{,}2\\,\\%$ de $C\'(10)$.' },
      { question: 'Où est l\'erreur ? « $R\'(x) = 0$ donne la quantité qui maximise le bénéfice. »', reponse: '$R\'(x) = 0$ maximise la recette seule ; le bénéfice demande $R\'(x) = C\'(x)$.' },
      { question: 'Bougies : $C(q) = -0{,}01q^2+2{,}5q+60$. Que valent $C(101)-C(100)$ et $C\'(100)$ ?', reponse: '$0{,}49$ € et $0{,}50$ € : la dérivée est une très bonne valeur approchée du coût de la bougie suivante.' },
      { question: 'Dichotomie partie d\'un intervalle de largeur 1 : largeur après 4 étapes ?', reponse: '$\\dfrac{1}{16} = 0{,}0625$ : le milieu est à moins de $0{,}04$ de la racine.' },
    ],
    utilise: [
      { cible: '5e-6h/limites-et-asymptotes#domaine-operations', poids: 'utile', rappel: 'Le coût moyen $\\dfrac{C(x)}{x}$ est un quotient de deux fonctions. L\'entreprise est rentable quand le bénéfice, recette moins coût, est positif.' },
    ],
    blocks: [
      // (copié de la 5e (4h), point 9 « contexte-economique », blocs 0, 1, 2, 3)
      { kind: 'video', title: 'Contexte économique : coût marginal, recette marginale et bénéfice maximal', youtubeId: 'viSlSAGAl10' },
      {
        kind: 'rappel',
        label: 'Rappel — coût marginal',
        items: [
          'Le **coût marginal**, c\'est le coût de production d\'une unité **en plus**. On peut l\'estimer de deux façons. La version **discrète**, C(q+1)−C(q), est le coût réel de la (q+1)-ième unité. La version **continue**, C\'(q), est la dérivée : la pente instantanée. Les deux sont **proches**, mais pas identiques.',
          'Le coût marginal $C\'(q)$ est lui-même une fonction de q. Il est **minimal** là où sa propre dérivée $C\'\'(q)$ s\'annule en passant de − à +. Pour un coût de degré 3, $C\'\'(q)$ est du premier degré : une seule équation à résoudre.',
        ],
      },
      {
        kind: 'exemple',
        badge: 'coût marginal — discret vs dérivée',
        formula: '$C(q) = q^2+4q+100$ (coût total en €, pour q unités). Compare le coût marginal discret et la dérivée en q=10.',
        steps: [
          { tag: 'coût marginal discret — C(11)−C(10)', text: '$C(10) = 100+40+100 = 240$ € ; $C(11) = 121+44+100 = 265$ € ⟹ $C(11)-C(10) = 25$ €' },
          { tag: 'dériver', text: '$C\'(q) = 2q + 4$, donc $C\'(10) = 20+4 = 24$ €' },
        ],
        result: {
          tag: 'écart entre les deux estimations, en % de la dérivée',
          text:
            '$\\dfrac{|25 - 24|}{24} \\times 100 \\approx 4{,}2\\,\\%$. Les deux valeurs sont proches mais pas égales. La dérivée donne la pente **instantanée** en q=10. Le calcul discret donne la variation sur toute une unité.',
        },
      },
      {
        kind: 'rappel',
        label: 'Rappel — écart en pourcentage',
        items: [
          'Pour comparer les deux estimations, on calcule l\'écart en pourcentage de la dérivée : $\\text{écart} =$ $\\dfrac{|C(q+1) - C(q) - C\'(q)|}{|C\'(q)|}$ $\\times 100\\,\\%$. Selon la fonction de coût et la quantité q, il peut être de quelques pour cent ou bien plus grand. La dérivée ne donne qu\'une valeur approchée du coût de l\'unité suivante.',
        ],
      },
      {
        kind: 'exemple',
        badge: 'bougies — coût moyen et coût de la bougie suivante',
        formula: 'Un artisan fabrique q bougies par jour, avec $q \\leq 125$. Ses coûts fixes valent 60 € ; ses coûts variables valent $2{,}5q-0{,}01q^2$ €. Calcule le coût moyen des 100 premières bougies. Calcule ensuite le coût de la 101ᵉ bougie de deux façons.',
        steps: [
          { tag: 'coût total', text: '$C(q) = -0{,}01q^2+2{,}5q+60$' },
          { tag: 'coût moyen pour q = 100', text: '$C(100) = -100+250+60 = 210$ € ; $\\dfrac{210}{100} = 2{,}10$ € par bougie' },
          { tag: 'coût de la 101ᵉ bougie', text: '$C(101) = -102{,}01+252{,}5+60 = 210{,}49$ € ; $C(101)-C(100) = 0{,}49$ €' },
          { tag: 'par la dérivée', text: '$C\'(q) = -0{,}02q+2{,}5$, donc $C\'(100) = 0{,}50$ €' },
        ],
        result: {
          tag: 'conclusion',
          text: 'la dérivée donne une très bonne valeur approchée du coût de la bougie suivante : $0{,}50$ € au lieu de $0{,}49$ €. On traite q comme un nombre réel, alors qu\'on fabrique des bougies entières : c\'est le modèle qui le permet.',
        },
      },
      {
        kind: 'exemple',
        badge: 'tonne suivante, puis coût moyen minimal par Newton-Raphson',
        formula: 'Le coût total de production de q tonnes vaut $C(q) = 0{,}05q^3-q^2+11q+2\\,450$ €, avec $q \\leq 80$. Compare $C(51)-C(50)$ et $C\'(50)$. Trouve ensuite la production qui rend le coût moyen minimal.',
        steps: [
          { tag: 'coût de la 51ᵉ tonne, de deux façons', text: '$C(51)-C(50) = 292{,}55$ € ; $C\'(q) = 0{,}15q^2-2q+11$, donc $C\'(50) = 286$ €' },
          { tag: 'écart, en % de la dérivée', text: '$\\dfrac{292{,}55-286}{286} \\times 100 \\approx 2{,}29\\,\\%$' },
          { tag: 'coût moyen et sa dérivée', text: '$C_M(q) = 0{,}05q^2-q+11+\\dfrac{2\\,450}{q}$ ; $C_M\'(q) = 0{,}1q-1-\\dfrac{2\\,450}{q^2}$' },
          { tag: 'C_M′(q) = 0 — on multiplie par q²', text: '$0{,}1q^3-q^2-2\\,450 = 0$. Par Newton-Raphson depuis $q_1 = 30$ : $q_2 \\approx 33{,}10$ ; $q_3 \\approx 32{,}79$ ; $q_4 \\approx 32{,}79$' },
        ],
        result: {
          tag: 'conclusion',
          text: '$0{,}1q^3-q^2-2\\,450$ passe de − à +, comme $C_M\'$ : le coût moyen est minimal pour $q \\approx 32{,}79$ tonnes. Il vaut alors environ $106{,}69$ € par tonne, comme le coût marginal $C\'(q)$.',
        },
      },
      // (copié de la 5e (4h), point 9 « contexte-economique », blocs 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14)
      {
        kind: 'rappel',
        label: 'Rappel — bénéfice maximal : égalité des marginales',
        items: [
          'La recette, c\'est l\'argent rapporté par les ventes. Le bénéfice $B(x)=R(x)-C(x)$, recette moins coût, est maximal quand $B\'(x)=0$ (et que B\' passe de + à −). Cela revient à $R\'(x) = C\'(x)$ : la **recette marginale égale le coût marginal**. La recette marginale est la dérivée de la recette, comme le coût marginal est celle du coût. C\'est exactement l\'instant où produire une unité de plus cesse d\'être rentable.',
        ],
      },
      {
        kind: 'exemple',
        badge: 'bénéfice maximal, vérification Rm=Cm',
        formula: 'Prix $p(x) = 50-x$ (€, décroissant avec la quantité), coût $C(x) = x^2+10x+20$. Détermine la quantité qui maximise le bénéfice.',
        steps: [
          { tag: 'recette', text: '$R(x) = x \\cdot p(x) = x(50-x)$ $= 50x - x^2$' },
          { tag: 'bénéfice B(x)=R(x)−C(x)', text: '$B(x) = (50x-x^2) - (x^2+10x+20)$ $= -2x^2 + 40x - 20$' },
          { tag: 'dériver et résoudre B\'(x)=0', text: '$B\'(x) = -4x + 40 = 0$ $\\iff x = 10$ ; B\' passe de + à − en 10 : bien un maximum' },
        ],
        result: {
          tag: 'vérification par égalité des marginales',
          text: '$R\'(x)=50-2x \\implies R\'(10)=30$ ; $C\'(x)=2x+10 \\implies C\'(10)=30$ ⟹ $\\text{Rm} = \\text{Cm} = 30$ € ✓ ; $B(10) = -200+400-20 = 180$ €',
        },
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: (x) => 50 * x - x * x, tone: 'good', xMin: 0, xMax: 20 },
            { fn: (x) => x * x + 10 * x + 20, tone: 'bad', xMin: 0, xMax: 20 },
          ],
          xMin: -1,
          xMax: 21,
          xTicks: [10],
          fixedYRange: { min: -10, max: 650 },
          points: [
            { x: 10, y: 400, label: 'R(10)=400 €', tone: 'good', labelPos: 'above' },
            { x: 10, y: 220, label: 'C(10)=220 € — B(10)=180 € (max)', tone: 'bad', labelPos: 'below' },
          ],
          xAxisLabel: 'x (quantité)',
          yAxisLabel: '€',
          caption:
            '$R(x)=50x-x^2$ (recette, vert) et $C(x)=x^2+10x+20$ (coût, rouge). L\'écart vertical ' +
            'entre les deux, c\'est le bénéfice B(x) — maximal en x=10 (B=180 €).',
        },
      },
      {
        kind: 'piege',
        label: 'Maximiser la RECETTE n\'est pas maximiser le BÉNÉFICE',
        text:
          '$R\'(x)=0$ donne la quantité qui maximise la recette **seule** (ici $x=25$, $R\'(25)=50-50=0$). Piège classique : confondre ce point avec le bénéfice maximal. Le bénéfice doit **toujours** tenir compte du coût (ici x=10, très différent !). Produire davantage augmente parfois la recette, tout en réduisant le bénéfice net. C\'est le cas si le coût marginal dépasse la recette marginale.',
      },
      {
        kind: 'astuce',
        label: 'Vérifie que le modèle a un sens économique',
        text:
          'Un coût total réaliste a un coût fixe positif ($C(0) > 0$). Il croît avec la quantité (coût marginal $C\'(q) > 0$) : il n\'a donc ni maximum ni minimum à chercher. Un prix de vente doit rester positif pour les quantités étudiées. Ce qu\'on optimise, c\'est le bénéfice, ou le coût **moyen** (ci-dessous).',
      },
      {
        kind: 'atelier',
        tag: 'recette-benefice-widget',
        label: 'Manipule toi-même : Rm = Cm au bénéfice maximal',
        caption:
          'Fais glisser x pour voir Rm et Cm se croiser au bénéfice maximal. Change le ' +
          'prix de départ a : l\'optimum $x^* = \\dfrac{a - 10}{4}$ se déplace. Change le coût fixe c ' +
          ': la courbe de B descend, mais $x^*$ ne bouge pas.',
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — bénéfice maximal : Rm = Cm ; coût moyen minimal : coût marginal = coût moyen',
        blocks: [
          { kind: 'para', text: '**a.** Le bénéfice $B(x) = R(x)-C(x)$ est dérivable. En un maximum intérieur, $B\'(x) = 0$ (point 8) : $R\'(x)-C\'(x) = 0$, donc $R\'(x) = C\'(x)$. La recette marginale égale le coût marginal.' },
          { kind: 'para', text: '**b.** Le coût moyen $C_M(q) = \\dfrac{C(q)}{q}$ est un quotient. Avec $u = C$ et $v = q$, la règle du quotient donne $C_M\'(q) = \\dfrac{C\'(q) \\cdot q-C(q) \\cdot 1}{q^2}$.' },
          { kind: 'para', text: 'En un minimum intérieur, $C_M\'(q) = 0$, donc $q\\,C\'(q) = C(q)$. On obtient $C\'(q) = \\dfrac{C(q)}{q} = C_M(q)$ : le coût marginal égale le coût moyen.' },
          { kind: 'para', text: 'Dans les deux cas, l\'égalité n\'est qu\'une condition nécessaire. La nature de l\'extremum se vérifie par le signe de $B\'$ ou de $C_M\'$.' },
        ],
      },
      { kind: 'subheading', text: 'Coût moyen minimal — et la dichotomie pour l\'approcher' },
      {
        kind: 'rappel',
        label: 'Rappel — coût moyen',
        items: [
          'Le **coût moyen** est le coût par unité produite : $C_M(q) = \\dfrac{C(q)}{q}$. Sa dérivée vaut $C_M\'(q) = \\dfrac{q\\,C\'(q) - C(q)}{q^2}$. Elle s\'annule quand $q\\,C\'(q) - C(q) = 0$, donc quand le **coût marginal égale le coût moyen**.',
        ],
      },
      {
        kind: 'methode',
        label: 'Méthode — la dichotomie (approcher une racine)',
        items: [
          'La **dichotomie** consiste à couper un intervalle en deux, encore et encore, pour s\'approcher d\'une racine. Trouve un intervalle $[a\\,;b]$ où la fonction P change de signe : $P(a)$ et $P(b)$ de signes contraires. Une racine s\'y trouve.',
          'Calcule P au milieu $m = \\dfrac{a+b}{2}$.',
          'Garde la moitié où P change encore de signe : $[a\\,;m]$ ou $[m\\,;b]$.',
          'Recommence : la largeur de l\'intervalle est divisée par 2 à chaque étape. Arrête-toi quand la précision demandée est atteinte. Le milieu final est alors à moins d\'une demi-largeur de la racine.',
        ],
      },
      {
        kind: 'exemple',
        badge: 'coût moyen minimal, par dichotomie',
        formula:
          '$C(q) = q^3 - 6q^2 + 20q + 50$ (coût total en centaines d\'euros, q en centaines ' +
          'd\'unités). Approche la quantité qui rend le coût moyen minimal.',
        steps: [
          { tag: 'condition — coût marginal = coût moyen', text: '$C_M\'(q) = 0 \\iff q\\,C\'(q) - C(q) = 0$' },
          {
            tag: 'équation réduite',
            text: '$q(3q^2-12q+20)$ $-\\,(q^3-6q^2+20q+50)$ $= 2q^3 - 6q^2 - 50 = 0$ : aucune racine évidente',
          },
          { tag: 'intervalle de départ', text: '$P(q) = 2q^3 - 6q^2 - 50$ : $P(4) = -18 < 0$ et $P(5) = 50 > 0$ ⟹ racine dans $[4\\,;5]$' },
          {
            tag: 'quatre étapes de dichotomie',
            text:
              '$P(4{,}5) \\approx 10{,}75 > 0$ $\\to [4\\,;4{,}5]$ ; $P(4{,}25) \\approx -4{,}84 < 0$ $\\to [4{,}25\\,;4{,}5]$ ; ' +
              '$P(4{,}375) \\approx 2{,}64 > 0$ $\\to [4{,}25\\,;4{,}375]$ ; $P(4{,}3125) \\approx -1{,}18 < 0$ $\\to [4{,}3125\\,;4{,}375]$',
          },
        ],
        result: {
          tag: 'conclusion',
          text: '$q \\approx 4{,}34$, à moins de $0{,}04$ près (demi-largeur du dernier intervalle : $0{,}031\\,25$). Le coût moyen est minimal pour environ 434 unités. P passe de − à + : $C_M$ décroît puis croît, c\'est bien un minimum.',
        },
      },
      {
        kind: 'atelier',
        tag: 'dichotomie-widget',
        label: 'Manipule toi-même : la dichotomie pas à pas',
        caption:
          'Clique « Étape suivante » : l\'intervalle qui contient la racine est coupé en deux. On garde la moitié où P change de signe. La largeur est divisée par 2 à chaque étape. 4 étapes donnent déjà q ≈ 4,34, comme dans l\'exemple.',
      },
      {
        kind: 'para',
        text: 'La méthode de Newton-Raphson (point 13) approche la même racine bien plus vite. Depuis $q_1 = 4$, elle donne $q_2 = 4{,}375$, puis $q_3 \\approx 4{,}333$ : déjà au millième près.',
      },
      {
        kind: 'exemple',
        badge: 'loyers — recette maximale',
        formula: 'Un propriétaire loue 30 appartements à 800 € par semaine. Chaque hausse de 40 € du loyer lui fait perdre un locataire. Quel loyer rend la recette maximale ?',
        steps: [
          { tag: 'recette après n hausses de 40 €', text: '$R(n) = (800+40n)(30-n)$, avec $n \\in [0\\,;30]$' },
          { tag: 'développer et dériver', text: '$R(n) = -40n^2+400n+24\\,000$ ; $R\'(n) = -80n+400$' },
          { tag: 'résoudre R′(n) = 0', text: '$n = 5$ ; $R\'$ passe de + à − : maximum' },
        ],
        result: { tag: 'conclusion', text: 'loyer de $800+5 \\cdot 40 = 1\\,000$ € pour 25 appartements loués : recette maximale de $25\\,000$ € par semaine.' },
      },
      // (copié de la 5e (4h), point 9 « contexte-economique », blocs 15)
      {
        kind: 'entrainement',
        title: 'Contexte économique',
        generatorId: '56gen98',
        description: [
          'Compare le coût marginal discret et la dérivée (écart en %). Détermine un bénéfice ' +
            'maximal par l\'égalité des marginales. En bonus, approche par dichotomie la quantité ' +
            'qui rend le coût moyen minimal.',
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 98. Contexte économique »',
      },
      // ⟨fin-point cout-marginal-benefice⟩
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════════════════════════════════════
  // Point 16 — Taux de variation en contexte : vitesse, débit, taux liés (manuel : explorations 4–5 p. 199–200, synthèse 16 p. 226, exercices 28, 35 b, 36 p. 246–249).
  {
    id: 'vitesses-taux-lies',
    number: 16,
    title: 'Taux de variation en contexte : vitesse, débit, taux liés',
    kicker: 'taux moyen ⁄ taux instantané et leurs unités ; v = s′, a = v′ ; débit, vitesse de réaction ; taux liés',
    titreCourt: 'Vitesses et taux liés',
    partie: 'Limites, approximations et applications',
    essentiel: [
      'Un taux de variation s\'exprime en unité de f **par** unité de la variable. $v(t) = s\'(t)$ et $a(t) = v\'(t) = s\'\'(t)$ ; la position est maximale ou minimale quand v s\'annule en changeant de signe.',
      '$v < 0$ : le mobile recule. Il ralentit quand $|v|$ diminue, donc quand v et a sont de signes contraires.',
      'Taux liés : écris la relation entre les grandeurs et dérive-la par rapport au temps, avec la règle de la chaîne. Remplace ensuite par les valeurs de l\'instant.',
    ],
    enTroisPhrases: [
      'Une dérivée mesure la vitesse à laquelle une grandeur change.',
      'La vitesse est la dérivée de la position, l\'accélération celle de la vitesse.',
      'Pour des taux liés, dérive la relation d\'abord, puis remplace par les valeurs.',
    ],
    cartes: [
      { question: '$s(t) = -t^2+8t$ : quand le mobile s\'arrête-t-il, et où ?', reponse: '$v(t) = -2t+8 = 0$ en $t = 4$ s, à la position $s(4) = 16$ m.' },
      { question: 'Où est l\'erreur ? « $v(t) < 0$, donc le mobile ralentit. »', reponse: '$v < 0$ veut dire qu\'il recule ; il ralentit seulement si v et a sont de signes contraires.' },
      { question: 'Échelle de 10 m : $x^2+y^2 = 100$. Que donne la dérivée par rapport au temps ?', reponse: '$2x\\,x\'+2y\\,y\' = 0$, donc $y\' = -\\dfrac{x\\,x\'}{y}$.' },
      { question: 'Où est l\'erreur ? « Entonnoir : en $h = 6$, $V = 18\\pi$, donc $V\' = 0$. »', reponse: 'On a remplacé trop tôt. On dérive d\'abord $V = \\dfrac{\\pi h^3}{12}$, puis on remplace h par 6.' },
    ],
    blocks: [
      // (copié de la 5e (4h), point 11 « vitesse-position », blocs 0)
      { kind: 'video', title: 'Vitesse et position : s, v = s\', a = v\' et interprétation du mouvement', youtubeId: 'iSGuNQqjnxc' },
      // (copié de la 5e (4h), point 3 « fonction-derivee », blocs 5, 6, 7, 8, 9, 36)
      {
        kind: 'rappel',
        label: 'Rappel — interpréter le nombre dérivé (et le comparer au taux de variation)',
        items: [
          'Le taux de variation est moyen : il se calcule entre deux points. Le nombre dérivé est instantané : il se calcule en un seul point, à un instant précis. Chacun se lit de deux façons : sur le graphique et en physique. Voici comment :',
        ],
      },
      {
        kind: 'definition',
        label: 'Taux de variation (moyen, entre deux points)',
        items: [
          '**Définition** : $\\dfrac{f(a+h)-f(a)}{h}$',
          '**Lecture graphique** : pente de la sécante $(AB)$, avec $A(a\\,;f(a))$ et $B(a+h\\,;f(a+h))$.',
          '**Lecture physique** : vitesse **moyenne** de variation entre les instants $a$ et $a+h$.',
        ],
      },
      {
        kind: 'definition',
        label: 'Nombre dérivé (instantané, en un point)',
        items: [
          '**Définition** : $f\'(a) = \\displaystyle\\lim_{h \\to 0} \\dfrac{f(a+h)-f(a)}{h}$',
          '**Lecture graphique** : pente de la tangente en $A$, c\'est la limite de la sécante $(AB)$ quand $B$ glisse vers $A$.',
          '**Lecture physique** : vitesse **instantanée** de variation à l\'instant $a$ (voir plus bas dans ce point).',
        ],
      },
      {
        kind: 'attention',
        label: 'Unité et signe d\'un taux de variation',
        text:
          'Un taux de variation, moyen ou instantané, est un quotient. Il s\'exprime dans l\'unité de $f$ **par** unité de la variable. Par exemple : °C/h pour une température selon le temps en heures, m/s pour une position en mètres, €/pièce pour un bénéfice. Le **signe** de $f\'(a)$ dit si la grandeur augmente ($f\'(a) > 0$) ou diminue ($f\'(a) < 0$) à l\'instant $a$. Mais $f\'(a)$ n\'est ni la valeur $f(a)$ de la grandeur, ni sa variation moyenne sur un intervalle.',
      },
      {
        kind: 'exemple',
        badge: 'unité et signe d\'un taux de variation',
        formula: 'La température d\'une serre vaut $T(t) = -0{,}5t^2+4t+12$ (en °C, t en heures depuis 8 h, $t \\in [0\\,;8]$). Calcule le taux de variation moyen entre $t = 2$ et $t = 4$. Calcule ensuite $T\'(3)$ et $T\'(6)$, avec leur unité, et interprète leur signe.',
        steps: [
          { tag: 'taux moyen entre t = 2 et t = 4', text: '$T(2) = -2+8+12 = 18$ ; $T(4) = -8+16+12 = 20$ ; $\\dfrac{T(4)-T(2)}{4-2} = \\dfrac{2}{2} = 1$ °C/h' },
          { tag: 'taux instantanés', text: '$T\'(t) = -t+4$ : $T\'(3) = 1$ °C/h et $T\'(6) = -2$ °C/h' },
        ],
        result: { tag: 'interprétation', text: 'à 11 h ($t = 3$), la température monte d\'environ 1 °C par heure. À 14 h ($t = 6$), elle baisse d\'environ 2 °C par heure. $T\'(6) = -2$ n\'est ni la température ($T(6) = 18$ °C), ni une variation moyenne.' },
      },
      {
        kind: 'entrainement',
        title: 'Taux de variation instantané en contexte',
        generatorId: '56gen99',
        description: [
          'Température, drone, bénéfice, population, débit d\'un bassin, vitesse d\'une réaction, dilatation de l\'eau. ' +
            'Calcule le taux de variation moyen sur un intervalle. Calcule ensuite le taux instantané f′(a). ' +
            'Donne son unité et interprète son signe dans le contexte.',
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 99. Taux de variation instantané en contexte »',
      },
      // (copié de la 5e (4h), point 11 « vitesse-position », blocs 1, 2, 3, 4)
      {
        kind: 'rappel',
        label: 'Rappel — dériver la position donne la vitesse, dériver la vitesse donne l\'accélération',
        items: [
          'Un **mobile**, c\'est un objet qui se déplace. Prends un mouvement en ligne droite, décrit par une position $s(t)$ (en mètres, t en secondes). La **vitesse** est $v(t) = s\'(t)$ et l\'**accélération** est $a(t) = v\'(t) = s\'\'(t)$. L\'accélération dit de combien la vitesse change à chaque seconde. C\'est la même logique que le sens de variation (point 7), appliquée à la physique. La vitesse v est la dérivée de la **position**, l\'accélération a est la dérivée de la **vitesse**.',
        ],
      },
      {
        kind: 'exemple',
        badge: 'position, vitesse, accélération sur un mouvement',
        formula: 'Un mobile a pour position $s(t) = -t^2+8t$ (mètres, t∈[0;8] secondes). Étudie son mouvement.',
        steps: [
          { tag: 'vitesse', text: '$v(t) = s\'(t) = -2t + 8$' },
          { tag: 'accélération', text: '$a(t) = v\'(t) = -2$ m/s² (constante)' },
          { tag: 'quand la vitesse s\'annule', text: '$v(t)=0 \\iff t=4$ s ⟹ $s(4) = -16+32 = 16$ m (position maximale : le mobile fait demi-tour)' },
          { tag: 'signe de v — sens du mouvement', text: '$v(2) = 4 > 0$ (avance) ; $v(6) = -4 < 0$ (recule)' },
        ],
        result: {
          tag: 'interprétation physique',
          text:
            'Le mobile avance (v>0) jusqu\'à t=4 s. Il atteint sa position maximale (16 m) au moment **exact** où v s\'annule, puis recule (v<0). L\'accélération négative constante (−2 m/s²) le freine, puis le fait repartir en arrière, comme un objet lancé, puis freiné.',
        },
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'curvePlot',
          curves: [{ fn: (t) => -t * t + 8 * t, tone: 'accent', xMin: 0, xMax: 8 }],
          xMin: -0.5,
          xMax: 8.5,
          xTicks: [4],
          fixedYRange: { min: -1, max: 19 },
          points: [{ x: 4, y: 16, label: 's(4)=16 m (maximum)', tone: 'good', labelPos: 'above' }],
          xAxisLabel: 't (s)',
          yAxisLabel: 's(t) (m)',
          caption: 's(t)=−t²+8t — position maximale en t=4 s',
        },
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'curvePlot',
          curves: [{ fn: (t) => -2 * t + 8, tone: 'good', xMin: 0, xMax: 8 }],
          xMin: -0.5,
          xMax: 8.5,
          xTicks: [4],
          fixedYRange: { min: -9, max: 9 },
          points: [{ x: 4, y: 0, label: 'v(4)=0', tone: 'good', labelPos: 'above' }],
          xAxisLabel: 't (s)',
          yAxisLabel: 'v(t) (m/s)',
          caption:
            '$v(t)=s\'(t)=-2t+8$ — la position est maximale **exactement** quand la vitesse s\'annule (t=4 s). La vitesse est positive avant (le mobile avance), négative après (il recule).',
        },
      },
      {
        kind: 'exemple',
        badge: 'accélération moyenne, puis instantanée',
        formula: 'La vitesse d\'une voiture vaut $v(t) = 20+1{,}5t-0{,}04t^2$ (en m/s, t en s). Calcule son accélération moyenne entre $t = 1$ et $t = 16$, puis entre $t = 1$ et $t = 3$. Calcule ensuite son accélération à l\'instant $t = 1$.',
        steps: [
          { tag: 'entre t = 1 et t = 16', text: '$v(1) = 21{,}46$ ; $v(16) = 33{,}76$ ; $\\dfrac{33{,}76-21{,}46}{16-1} = 0{,}82$ m/s²' },
          { tag: 'entre t = 1 et t = 3', text: '$v(3) = 24{,}14$ ; $\\dfrac{24{,}14-21{,}46}{3-1} = 1{,}34$ m/s²' },
          { tag: 'à l\'instant t = 1', text: '$a(t) = v\'(t) = 1{,}5-0{,}08t$, donc $a(1) = 1{,}42$ m/s²' },
        ],
        result: {
          tag: 'interprétation',
          text: 'entre 1 et $1+h$, l\'accélération moyenne vaut $1{,}42-0{,}04h$. Plus l\'intervalle est court, plus elle se rapproche de $a(1)$. La pente de la sécante devient celle de la tangente.',
        },
      },
      // (copié de la 5e (4h), point 11 « vitesse-position », blocs 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16)
      {
        kind: 'rappel',
        label: 'La vitesse n\'est qu\'UN exemple parmi d\'autres grandeurs reliées par une dérivée',
        items: [
          'La dérivée s\'applique chaque fois qu\'une grandeur est le **taux de variation instantané** d\'une autre. La formule $f\'(x) = \\displaystyle\\lim_{h \\to 0} \\dfrac{f(x+h)-f(x)}{h}$ ne change jamais. Seule l\'interprétation physique change de nom.',
        ],
      },
      {
        kind: 'featureTable',
        headers: ['Fonction', 'Variable', 'Dérivée'],
        rows: [
          ['Distance parcourue', 'temps', 'vitesse instantanée'],
          ['Vitesse', 'temps', 'accélération'],
          ['Volume', 'temps', 'débit'],
          ['Coût de production', 'quantité produite', 'coût marginal (point 15)'],
          ['Concentration d\'un produit de réaction', 'temps', 'vitesse de réaction (pour un réactif, l\'opposé de la dérivée : sa concentration diminue)'],
          ['Longueur d\'une barre métallique', 'température', 'allongement par degré : $\\alpha \\cdot L_0$ (α = coefficient de dilatation)'],
        ],
      },
      {
        kind: 'para',
        text:
          'La dérivée sert aussi à **optimiser** n\'importe laquelle de ces grandeurs : coût minimal, volume maximal, aire maximale (points 14 et 15). La méthode reste la même : dérivée nulle au point optimal, confirmée par un tableau de signes.',
      },
      {
        kind: 'attention',
        label: 'Vitesse négative ne veut pas dire « ralentir »',
        text:
          'v(t)<0 signifie que le mobile se déplace dans le sens **négatif** : il recule. Ça ne veut pas dire qu\'il ralentit ! Le mobile ralentit quand |v(t)| **diminue**. Cela dépend du signe de a(t) par rapport à celui de v(t), jamais du seul signe de v.',
      },
      {
        kind: 'astuce',
        label: 'La position est extrémale exactement quand v=0',
        text:
          'Comme pour tout extremum (point 8), la position s(t) est maximale ou minimale quand sa dérivée v(t) change de signe. À cet instant, v(t) s\'annule. Repère toujours ce moment en premier : il organise toute l\'interprétation du mouvement.',
      },
      {
        kind: 'exemple',
        badge: 'atteindre une distance, puis rouler à vitesse constante',
        formula:
          'Une voiture déjà lancée a pour position $s(t) = t^2 + 4t$ (s en m, t en s). Cette formule vaut jusqu\'à un repère situé à 45 m du départ. Elle roule ensuite à vitesse constante jusqu\'à l\'arrivée, à 115 m du départ. Quand passe-t-elle le repère, à quelle vitesse, et quand arrive-t-elle ?',
        steps: [
          {
            tag: 'résoudre s(t) = 45 — équation du second degré',
            text: '$t^2 + 4t - 45 = 0$, $\\Delta = 16 + 180 = 196$, $t = \\dfrac{-4 \\pm 14}{2}$ : $t = 5$ ou $t = -9$',
          },
          { tag: 'rejeter la racine négative', text: 'un temps négatif n\'a pas de sens ici : le repère est franchi en $t_1 = 5$ s' },
          {
            tag: 'vitesse et accélération au repère',
            text: '$v(t) = s\'(t) = 2t + 4 \\implies v(5) = 14$ m/s ; $a(t) = v\'(t) = 2$ m/s² : $v > 0$ et $a > 0$, la voiture avance de plus en plus vite',
          },
          { tag: 'convertir en km/h — multiplier par 3,6', text: '$14 \\times 3{,}6 = 50{,}4$ km/h' },
          { tag: 'segment à vitesse constante', text: 'il reste $115 - 45 = 70$ m à 14 m/s : $t_2 = \\dfrac{70}{14} = 5$ s' },
        ],
        result: { tag: 'conclusion', text: 'repère franchi à $t = 5$ s, à 50,4 km/h ; arrivée à $t = 5 + 5 = 10$ s' },
      },
      {
        kind: 'astuce',
        label: 'Convertir une vitesse',
        text:
          '$1$ m/s $= 3600$ m/h $= 3{,}6$ km/h. Pour passer des m/s aux km/h, multiplie par 3,6 ; pour revenir aux m/s, divise par 3,6. Un ordre de grandeur aide à vérifier : un sprinteur atteint environ 10 m/s, soit 36 km/h.',
      },
      {
        kind: 'exemple',
        badge: 'distance de freinage',
        formula:
          'Une voiture roule à 14 m/s (environ 50 km/h) quand elle freine, avec une décélération constante de 7 m/s². La décélération, c\'est la vitesse perdue à chaque seconde. Depuis le début du freinage, sa position vaut $s(t) = 14t - 3{,}5t^2$ (en m, t en s). Quelle distance parcourt-elle avant de s\'arrêter ? Et si elle roulait à 21 m/s (environ 75 km/h) ?',
        steps: [
          { tag: 'vitesse et accélération', text: "$v(t) = s'(t) = 14 - 7t$ ; $a(t) = -7$ m/s² : $v > 0$ et $a < 0$, la voiture ralentit" },
          { tag: 'arrêt — quand v(t) = 0', text: '$14 - 7t = 0 \\iff t = 2$ s' },
          { tag: 'distance de freinage', text: '$s(2) = 28 - 14 = 14$ m' },
          { tag: 'même freinage à 21 m/s', text: '$s(t) = 21t - 3{,}5t^2$ ; $v(t) = 21 - 7t = 0 \\iff t = 3$ s ; $s(3) = 63 - 31{,}5 = 31{,}5$ m' },
        ],
        result: {
          tag: 'conclusion',
          text:
            'vitesse multipliée par 1,5 → distance de freinage multipliée par $2{,}25 = 1{,}5^2$. Elle est proportionnelle au **carré** de la vitesse. On ne compte pas ici la distance parcourue pendant le temps de réaction.',
        },
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — à décélération constante, on s’arrête après v₀² / (2a) : proportionnel au carré de la vitesse',
        blocks: [
          { kind: 'para', text: 'Une voiture roule à la vitesse $v_0$ (en m/s) et freine avec une décélération constante $a > 0$ (en m/s²). Depuis le début du freinage, sa position vaut $s(t) = v_0\\,t-\\dfrac{a}{2}\\,t^2$.' },
          { kind: 'para', text: 'Vitesse : $v(t) = s\'(t) = v_0-at$ ; accélération : $s\'\'(t) = -a$, constante. La voiture s\'arrête quand $v(t) = 0$, en $t = \\dfrac{v_0}{a}$.' },
          { kind: 'para', text: 'Distance de freinage : $s\\left(\\dfrac{v_0}{a}\\right) = v_0 \\cdot \\dfrac{v_0}{a}-\\dfrac{a}{2} \\cdot \\dfrac{v_0^2}{a^2}$ $= \\dfrac{v_0^2}{a}-\\dfrac{v_0^2}{2a} = \\dfrac{v_0^2}{2a}$.' },
          { kind: 'para', text: 'Elle est proportionnelle au carré de $v_0$ : vitesse × 1,5 → distance × 2,25 ; vitesse doublée → distance quadruplée. Contrôle avec l\'exemple : $\\dfrac{14^2}{2 \\cdot 7} = 14$ m et $\\dfrac{21^2}{2 \\cdot 7} = 31{,}5$ m.' },
        ],
      },
      {
        kind: 'atelier',
        tag: 'mobile-piste-widget',
        label: 'Manipule toi-même : le mobile sur sa piste',
        caption:
          'Choisis un mouvement et fais avancer le temps : la voiture se déplace. Les points glissent sur s(t), v(t) = s\'(t) et a(t) = v\'(t). Le signe de v dit si le mobile avance ou recule. Il accélère quand v et a ont le même signe, il ralentit sinon. En freinage, compare la distance d\'arrêt à 50 et à 75 km/h, comme dans l\'exemple : vitesse × 1,5, distance × 2,25.',
      },
      {
        kind: 'historique',
        titre: 'Newton et les « fluxions » : la dérivée est née de la vitesse',
        text:
          'En 1665–1666, l\'université de Cambridge est fermée à cause de la peste. Le jeune **Isaac Newton** se réfugie dans la ferme de sa famille. Il y met au point sa « méthode des fluxions ». Pour lui, chaque grandeur est une quantité qui « coule » avec le temps : une fluente. Sa vitesse de variation est sa « fluxion », notée par un point au-dessus de la lettre. C\'est exactement $v(t) = s\'(t)$ : pour Newton, la dérivée est d\'abord une vitesse. Une dizaine d\'années plus tard, **Gottfried Wilhelm Leibniz** invente de son côté la notation $\\frac{dy}{dx}$, publiée en 1684. C\'est celle qu\'on utilise encore aujourd\'hui. Les deux savants, et leurs partisans, se disputeront pendant des dizaines d\'années pour savoir qui a inventé le calcul différentiel.',
      },
      {
        kind: 'entrainement',
        title: 'Vitesse et position',
        generatorId: '56gen100',
        description: [
          'Résous s(t) = D en rejetant la racine négative. Dérive pour obtenir la vitesse et l\'accélération, interprète le sens du mouvement et convertis en km/h. Selon la variante, termine le trajet à vitesse constante. Scénarios : sprint, natation, cyclisme...',
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 100. Vitesse et position »',
      },
      { kind: 'subheading', text: 'Des grandeurs liées : les taux liés' },
      {
        kind: 'para',
        text: 'Parfois, deux grandeurs changent en même temps et une relation les lie. Leurs vitesses de variation sont alors liées, elles aussi : on parle de **taux liés**. Par exemple, une échelle glisse le long d\'un mur : quand son pied s\'éloigne, son haut descend.',
      },
      {
        kind: 'methode',
        label: 'Résoudre un problème de taux liés',
        items: [
          'Nomme les grandeurs qui varient avec le temps t. Écris la relation qui les lie : Pythagore, un volume…',
          'Dérive les deux côtés de cette relation par rapport au temps. Chaque grandeur est une fonction de t : utilise la règle de la chaîne. Par exemple, $(x^2)\' = 2x\\,x\'$, où $x\'$ est la vitesse de variation de x.',
          'Remplace ensuite par les valeurs de l\'instant demandé, puis isole la vitesse cherchée. Son signe dit si la grandeur augmente ou diminue.',
        ],
      },
      {
        kind: 'exemple',
        badge: 'échelle qui glisse le long d’un mur',
        formula: 'Une échelle de 10 m est appuyée contre un mur vertical. Son pied glisse sur le sol et s\'éloigne du mur à 0,1 m/s. À quelle vitesse le haut de l\'échelle descend-il quand le pied est à 3 m du mur ?',
        steps: [
          { tag: 'relation — x = distance du pied au mur, y = hauteur du haut (en m)', text: '$x^2+y^2 = 100$ (Pythagore)' },
          { tag: 'dériver par rapport au temps', text: '$2x\\,x\'+2y\\,y\' = 0$, donc $y\' = -\\dfrac{x\\,x\'}{y}$' },
          { tag: 'remplacer : x = 3 et x′ = 0,1', text: '$y = \\sqrt{100-9} = \\sqrt{91}$ ; $y\' = -\\dfrac{3 \\cdot 0{,}1}{\\sqrt{91}} \\approx -0{,}031$ m/s' },
        ],
        result: { tag: 'conclusion', text: 'le haut descend à environ 3,1 cm/s ($y\' < 0$). Plus le pied s\'éloigne, plus y est petit et plus le haut descend vite.' },
      },
      {
        kind: 'exemple',
        badge: 'entonnoir qui se vide',
        formula: 'Un entonnoir a la forme d\'un cône, pointe en bas : hauteur 8 cm, rayon du haut 4 cm. Il se vide à 40 cm³/s. À quelle vitesse le niveau de l\'eau baisse-t-il quand l\'eau a une hauteur de 6 cm ?',
        steps: [
          { tag: 'relation — h = hauteur de l\'eau, r = rayon de sa surface (en cm)', text: 'par Thalès, $r = \\dfrac{h}{2}$ ; volume d\'eau $V = \\dfrac{1}{3}\\pi r^2 h = \\dfrac{\\pi h^3}{12}$' },
          { tag: 'dériver par rapport au temps', text: '$V\' = \\dfrac{\\pi h^2}{4}\\,h\'$, avec $V\' = -40$ cm³/s (le volume diminue)' },
          { tag: 'remplacer : h = 6', text: '$-40 = \\dfrac{36\\pi}{4}\\,h\' = 9\\pi\\,h\'$, donc $h\' = -\\dfrac{40}{9\\pi} \\approx -1{,}41$ cm/s' },
        ],
        result: { tag: 'conclusion', text: 'à cet instant, le niveau baisse d\'environ 1,41 cm par seconde.' },
      },
      {
        kind: 'piege',
        label: 'Remplacer trop tôt',
        text: 'Ne remplace jamais par les valeurs de l\'instant **avant** de dériver. Avec $h = 6$, on aurait $V = 18\\pi$, une constante, et sa dérivée serait 0 : c\'est faux. La relation doit rester vraie à tout instant pour qu\'on puisse la dériver.',
      },
      {
        kind: 'para',
        text: 'Pour t\'entraîner : un point se déplace sur la courbe $xy = 3$. En $x = 1$, son abscisse augmente de 2 unités par seconde. Montre que son ordonnée diminue alors de 6 unités par seconde.',
      },
      {
        kind: 'entrainement',
        title: 'Taux liés : des vitesses qui dépendent l\'une de l\'autre',
        generatorId: '56gen108',
        description: [
          'Une échelle qui glisse, un entonnoir qui se vide, un point qui se déplace sur une courbe, un ballon qu\'on gonfle. Choisis la relation entre les grandeurs, puis sa dérivée par rapport au temps. Calcule enfin la vitesse cherchée, avec son signe : négative si la grandeur diminue.',
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 108. Taux liés : des vitesses qui dépendent l\'une de l\'autre »',
      },
      // ⟨fin-point vitesses-taux-lies⟩
    ],
  },
]

export const recapItemsAppliquer: string[] = [
  '**Règle de L\'Hospital** — pour une forme $\\dfrac{0}{0}$ ou $\\dfrac{\\infty}{\\infty}$ : $\\lim\\limits_{x \\to a} \\dfrac{f(x)}{g(x)} =$ $\\lim\\limits_{x \\to a} \\dfrac{f\'(x)}{g\'(x)}$, si cette limite existe. On dérive $f$ et $g$ séparément, après avoir vérifié la forme. Aussi à gauche, à droite et en $\\pm\\infty$.',
  '**Approximation et Newton-Raphson** — $f(a+h) \\approx f(a)+f\'(a)\\,h$ pour $h$ petit. Pour approcher un zéro : $x_2 = x_1-\\dfrac{f(x_1)}{f\'(x_1)}$, et on recommence. On s\'arrête quand les décimales se stabilisent ; la suite ne converge pas toujours.',
  '**Taux liés** — relation entre les grandeurs, puis dérivée par rapport au temps (règle de la chaîne). Les valeurs de l\'instant se remplacent après avoir dérivé.',
  '**Applications en contexte** — optimisation géométrique : dérivée nulle, nature par le tableau de signes. Coût marginal $C\'(q)$ et écart en %, bénéfice maximal ⟺ $\\text{Rm} = \\text{Cm}$, coût moyen minimal ⟺ $\\text{Cm} = C_M$ (dichotomie si besoin). Extrema **bornés** : compare aussi aux bornes de l\'intervalle. Vitesse $v=s\'$, accélération $a=v\'=s\'\'$, $1\\ \\text{m/s} = 3{,}6\\ \\text{km/h}$.',
]

export const formulaireGroupesAppliquer: FormulaireGroupe[] = [
  {
      title: 'L\'Hospital, approximation et Newton-Raphson',
      formulas: [
        {
          text: '$\\lim\\limits_{x \\to a} \\dfrac{f(x)}{g(x)} =$ $\\lim\\limits_{x \\to a} \\dfrac{f\'(x)}{g\'(x)}$',
          condition: 'forme $\\dfrac{0}{0}$ ou $\\dfrac{\\infty}{\\infty}$, $g\'$ ne s\'annule pas près de a, la seconde limite existe ; aussi à gauche, à droite, en $\\pm\\infty$',
        },
        { text: '$f(a+h) \\approx f(a) + f\'(a)\\,h$', condition: 'approximation affine, pour h petit' },
        { text: '$x_2 = x_1-\\dfrac{f(x_1)}{f\'(x_1)}$', condition: 'méthode de Newton-Raphson : on recommence depuis $x_2$' },
      ],
    },
  {
      title: 'Applications économiques et physiques',
      formulas: [
        { text: '$C\'(q) \\approx C(q+1) - C(q)$', condition: 'coût marginal, en q unités' },
        { text: '$\\text{écart} =$ $\\dfrac{|C(q+1)-C(q)-C\'(q)|}{|C\'(q)|}$ $\\times 100\\,\\%$', condition: 'écart entre les deux estimations du coût marginal' },
        { text: '$R\'(x) = C\'(x)$', condition: 'bénéfice maximal — recette marginale = coût marginal' },
        { text: '$C_M(q) = \\dfrac{C(q)}{q}$', condition: 'coût moyen — minimal quand $C\'(q) = C_M(q)$' },
        { text: '$v(t) = s\'(t)$ $\\quad a(t) = v\'(t) = s\'\'(t)$' },
        { text: '$1$ m/s $= 3{,}6$ km/h' },
      ],
    },
  {
      title: 'Conditions, unités, distances et temps',
      formulas: [
        {
          text: 'unité de $f\'(a)$ = unité de f par unité de la variable',
          condition: 'taux de variation moyen ou instantané (°C/h, m/s, €/pièce) ; $f\'(a) > 0$ : la grandeur augmente',
        },
        {
          text: '$f(x_0) = y_0$ $\\quad f\'(x_0) = m$ $\\quad f\'\'(x_1) = 0$',
          condition: 'pour $f(x) = ax^3+bx^2+cx+d$ : point $(x_0\\,;y_0)$ de la courbe, tangente de pente m en $x_0$ (horizontale si $m = 0$), point d\'inflexion en $x_1$ ; $f(0) = d$ et $f\'(0) = c$',
        },
        {
          text: '$AM^2 = (x-x_A)^2$ $+ (f(x)-y_A)^2$',
          condition: 'distance de $M(x\\,;f(x))$ au point A : on minimise $AM^2$',
        },
        { text: '$t = \\dfrac{d}{v}$', condition: 'temps sur une portion parcourue à vitesse constante' },
        { text: '$(x^2)\' = 2x\\,x\'$', condition: 'taux liés : x dépend du temps, $x\'$ est sa vitesse de variation (règle de la chaîne)' },
      ],
    },
]
