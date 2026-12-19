import type { ChapterSection, FormulaireGroupe } from '../../../types'

/**
 * 5e (6h) — Limites et asymptotes, partie « Asymptotes » (points 12 à 16 ; l'ancien point 15 a été découpé en deux
 * points 15 « En contexte » et 16 « Étude complète », réponse du professeur du 04/12/2026).
 * Partie de base copiée des chapitres 5e (4h) « Limites et asymptotes » et « Fonctions : rappels et compléments »
 * (texte en français simple, exemples et figures), complétée d'après le manuel 6h (chapitre « Limites et
 * asymptotes », p. 102–179). Décisions du professeur (04/12/2026) : partie formelle complète « en douceur » ;
 * continuité HORS de ce chapitre ; asymptote oblique notée y = mx + p. Cartes : générateurs 56gen51–56gen74
 * (`entrainement/registry.ts`). En français simple (mots du cours : `src/content/lexiques/5e-6h/limites-et-asymptotes.ts`).
 * Historique : `.claude/rules/content-history.md`, section C56L.
 */

export const sectionsAsymptotes: ChapterSection[] = [
  // ═══════════════════════════════════════════════════════════════════════════════════════════
  // Point 12 — point 2 de la 4h « Asymptote oblique », COPIÉ en entier (carte 5gen21 → 56gen60) + NOUVEAU : définition
  // 4.27 (asymptotes à droite ⁄ à gauche), formules de Cauchy démontrées (th. 4.28), méthode des rationnelles (manuel :
  // exploration 18 p. 120–121, synthèses 19 à 21 p. 149–152, exercices 10 et 11 p. 164).
  {
    id: 'asymptotes-cauchy',
    number: 12,
    title: 'Asymptotes : définitions et formules de Cauchy',
    kicker: 'AV, AH, AO à droite ou à gauche ; m = lim f(x) ⁄ x et p = lim (f(x) − mx) ; lien avec les degrés',
    titreCourt: 'Asymptotes et Cauchy',
    partie: 'Asymptotes',
    essentiel: [
      'AV $x=a$ : une limite infinie en a, d\'un côté suffit. AH $y=b$ : f(x) tend vers b en $+\\infty$ ou en $-\\infty$. AO $y=mx+p$ : $f(x)-(mx+p)$ tend vers 0.',
      'Formules de Cauchy, pour toute fonction : $m = \\lim\\limits_{x \\to \\pm\\infty} \\dfrac{f(x)}{x}$, puis $p = \\lim\\limits_{x \\to \\pm\\infty} [f(x) - mx]$. Pour une fonction rationnelle, la division euclidienne aussi : l\'asymptote est le quotient, jamais le reste.',
      'Fonction rationnelle : asymptote horizontale si deg(N) ≤ deg(D), oblique seulement si deg(N) = deg(D) + 1. Le signe de $f(x)-(mx+p)$ donne la position de la courbe.',
    ],
    enTroisPhrases: [
      'Une asymptote est une droite dont la courbe se rapproche sans fin.',
      'Pour une asymptote oblique $y = mx+p$ : $m = \\lim\\limits_{x \\to \\pm\\infty} \\dfrac{f(x)}{x}$, puis $p = \\lim\\limits_{x \\to \\pm\\infty} [f(x) - mx]$.',
      'Par la division euclidienne, l\'asymptote est le quotient, jamais le reste.',
    ],
    cartes: [
      { question: 'Asymptote oblique de $f(x) = \\dfrac{x^2-3x+5}{x-1}$ ?', reponse: '$f(x) = x-2 + \\dfrac{3}{x-1}$ : l\'asymptote est $y = x-2$.' },
      { question: '$f(x)=\\dfrac{3x^2}{2-x}$ : $m$ et $p$ par les formules de Cauchy ?', reponse: '$m = -3$, puis $p = \\lim\\limits_{x \\to \\pm\\infty} \\dfrac{6x}{2-x} = -6$ : asymptote $y = -3x-6$.' },
      { question: '$f(x) = 2x-\\dfrac{1}{3x}+1$ : quelles asymptotes ?', reponse: 'Verticale $x = 0$ et oblique $y = 2x+1$, car $\\dfrac{1}{3x} \\to 0$ en $\\pm\\infty$.' },
      { question: 'deg(N) = deg(D) + 2 : y a-t-il une asymptote oblique ?', reponse: 'Non : m est infini. La courbe part vers l\'infini plus vite qu\'une droite.' },
    ],
    blocks: [
      { kind: 'video', title: 'Définir une asymptote : verticale, horizontale, oblique', youtubeId: 'Fa8J6v_n4Pw' },
      { kind: 'video', title: 'Asymptote oblique : comparer les degrés, deux méthodes, piège du reste', youtubeId: 'sVluREzWUF0' },
      {
        kind: 'intuition',
        label: 'Pour visualiser une asymptote horizontale',
        text:
          'Imagine une boisson bien chaude, posée dans une pièce à 20°C. Sa température baisse ' +
          'vite au début, puis de moins en moins vite. Plus le temps passe, plus elle se rapproche de ' +
          '20°C, sans jamais descendre en dessous. Une **asymptote ' +
          'horizontale**, c\'est ce genre de plancher (ou de plafond). C\'est une valeur que la ' +
          'courbe approche d\'aussi près que tu veux, en général sans l\'atteindre. « En ' +
          'général » seulement : une courbe peut croiser son asymptote, parfois plusieurs fois. ' +
          'Ce qui compte, c\'est qu\'elle s\'en rapproche sans fin aux extrémités : tout à gauche ou ' +
          'tout à droite du graphique. Tu le verras dans l\'étude complète, au point [[#etude-fonction]].',
      },
      {
        kind: 'definition',
        label: 'Rappel — définir une asymptote, le cas général',
        items: [
          'Une droite est **asymptote** au graphique de f quand le graphique s\'approche de ' +
            'plus en plus de cette droite. Cela se passe quand x (ou f(x)) part vers l\'infini. Cette ' +
            'définition vaut pour **toute** fonction f. La comparaison des degrés, plus bas, n\'est ' +
            'qu\'une méthode pratique. Elle ne marche que pour les fonctions rationnelles.',
          'Une **asymptote verticale (AV)** d\'équation x=a existe si ' +
            '$\\displaystyle\\lim_{x \\to a^+} f(x) = \\pm\\infty$ ou ' +
            '$\\displaystyle\\lim_{x \\to a^-} f(x) = \\pm\\infty$.',
          'Une **asymptote horizontale (AH)** d\'équation y=b existe si ' +
            '$\\displaystyle\\lim_{x \\to +\\infty} f(x) = b$ (AH à droite) ou ' +
            '$\\displaystyle\\lim_{x \\to -\\infty} f(x) = b$ (AH à gauche).',
          'Une **asymptote oblique (AO)** d\'équation $y=mx+p$ ($m \\neq 0$) existe si ' +
            '$\\displaystyle\\lim_{x \\to +\\infty} [f(x)-(mx+p)] = 0$ (AO à droite) ou ' +
            '$\\displaystyle\\lim_{x \\to -\\infty} [f(x)-(mx+p)] = 0$ (AO à gauche). Oblique veut dire penchée : ni ' +
            'horizontale, ni verticale.',
          '« À droite » veut dire en $+\\infty$, « à gauche » en $-\\infty$. Les deux côtés n\'ont pas toujours la même ' +
            'asymptote : étudie-les séparément. Avec $m=0$, la droite $y=mx+p$ est horizontale : c\'est une AH.',
        ],
      },
      {
        kind: 'historique',
        titre: 'Un mot grec pour « qui ne tombe jamais ensemble »',
        text:
          'Le mot « asymptote » vient du grec ancien asymptōtos. Mot à mot, il veut dire « qui ne ' +
          'tombe pas ensemble » : a- (sans), syn- (ensemble), ptotos (qui tombe). Le mathématicien ' +
          'grec **Apollonios de Perge** l\'utilise pour la première fois, vers 200 avant J.-C. ' +
          'C\'est dans son grand traité sur les coniques, des courbes obtenues en coupant un cône. ' +
          'Il y décrit les droites dont une hyperbole s\'approche sans fin, sans jamais les toucher. ' +
          'Une hyperbole est une courbe à deux branches, comme celle de 1/x. C\'est l\'idée que tu ' +
          'étudies dans ce point, plus de deux mille ans plus tard. Le mot a ensuite servi pour ' +
          'n\'importe quelle courbe, pas seulement l\'hyperbole d\'Apollonios. Mais pour d\'autres ' +
          'courbes, « ne jamais toucher » ne tient plus : seul compte le rapprochement sans fin.',
      },
      {
        kind: 'illustrationGroup',
        items: [
          {
            kind: 'curvePlot',
            curves: [
              { fn: (x) => 1 / (x - 1), tone: 'accent', xMin: -2, xMax: 0.8 },
              { fn: (x) => 1 / (x - 1), tone: 'accent', xMin: 1.2, xMax: 4 },
            ],
            xMin: -2,
            xMax: 4,
            xTicks: [],
            fixedYRange: { min: -6, max: 6 },
            verticalAsymptotes: [{ x: 1 }],
            showYAxis: false,
            xAxisLabel: '',
            yAxisLabel: '',
            caption: 'asymptote verticale',
          },
          {
            kind: 'curvePlot',
            curves: [{ fn: (x) => 2 - 1 / (x + 2), tone: 'accent' }],
            xMin: -1,
            xMax: 8,
            xTicks: [],
            horizontalAsymptotes: [{ y: 2 }],
            showYAxis: false,
            xAxisLabel: '',
            yAxisLabel: '',
            caption: 'asymptote horizontale',
          },
          {
            kind: 'curvePlot',
            curves: [{ fn: (x) => x + 1 / (x + 2), tone: 'accent' }],
            xMin: 0,
            xMax: 8,
            xTicks: [],
            obliqueAsymptotes: [{ a: 1, b: 0 }],
            showYAxis: false,
            xAxisLabel: '',
            yAxisLabel: '',
            caption: 'asymptote oblique',
          },
        ],
      },
      {
        kind: 'rappel',
        label: 'Rappel — condition d\'existence d\'une asymptote oblique',
        items: [
          'Prends la droite d\'équation $y=mx+p$, avec $m \\neq 0$. Elle est asymptote oblique à la courbe de f ' +
            'en +∞ si $\\displaystyle\\lim_{x \\to +\\infty} [f(x)-(mx+p)] = 0$. Même chose en −∞. En pratique, ' +
            'tu trouves $m$ et $p$ par deux limites, l\'une après l\'autre : $m = \\displaystyle\\lim_{x \\to \\pm\\infty} ' +
            '\\dfrac{f(x)}{x}$ puis $p = \\displaystyle\\lim_{x \\to \\pm\\infty} [f(x) - mx]$. Ce sont les **formules de Cauchy**, démontrées plus bas.',
        ],
      },
      {
        kind: 'methode',
        label: 'Méthode — lien avec le degré, pour une fonction rationnelle N(x) ÷ D(x)',
        items: [
          '**deg(N) < deg(D)** ⟹ asymptote horizontale particulière : **y=0**. Ici m=0 et p=0 : la ' +
            'fraction tend directement vers 0. Ici, deg(N) est le degré du numérateur, et deg(D) celui ' +
            'du dénominateur.',
          '**deg(N) = deg(D)** ⟹ asymptote horizontale. Ici m=0 et p est le rapport des coefficients ' +
            'dominants. C\'est un cas particulier du modèle oblique.',
          '**deg(N) = deg(D)+1** ⟹ asymptote oblique (m fini, non nul).',
          '**deg(N) ≥ deg(D)+2** ⟹ **pas** d\'asymptote de cette forme : m est infini, ou ' +
            'n\'existe pas. La courbe part vers l\'infini plus vite qu\'une droite.',
          'En résumé : une asymptote horizontale existe dès que deg(N) ≤ deg(D). Une ' +
            'asymptote oblique (non horizontale) existe seulement si deg(N) = deg(D)+1, exactement.',
        ],
      },
      {
        kind: 'exemple',
        badge: 'asymptote oblique — deux méthodes, même résultat',
        formula: '$f(x) = \\dfrac{x^2-3x+5}{x-1}$. Détermine l\'équation de son asymptote oblique.',
        steps: [
          { tag: 'vérifier la condition de degré', text: 'deg(numérateur)=2, deg(dénominateur)=1, soit exactement 1 de plus → asymptote oblique garantie' },
          { tag: 'méthode 1 — division euclidienne de x²−3x+5 par x−1', text: '$x^2-3x+5 = (x-1)(x-2) + 3$. Le quotient est x − 2 et le reste est 3, comme dans une division avec reste entre nombres.' },
          { tag: 'réécrire f(x)', text: '$f(x) = x-2 + \\dfrac{3}{x-1}$' },
          { tag: 'méthode 2 — vérification par Cauchy : m = lim f(x) / x', text: '$m = \\displaystyle\\lim_{x \\to +\\infty} \\dfrac{x^2-3x+5}{x^2-x} = 1$ (rapport des coefficients dominants $x^2/x^2$)' },
          { tag: 'p = lim (f(x) − x)', text: '$p = \\displaystyle\\lim_{x \\to +\\infty} \\dfrac{-2x+5}{x-1} = -2$ (rapport des coefficients dominants $-2x/x$)' },
        ],
        result: { tag: 'asymptote oblique — le quotient seul, jamais le reste', text: '$y = x-2$' },
        illustration: {
          kind: 'curvePlot',
          curves: [{ fn: (x) => (x * x - 3 * x + 5) / (x - 1), tone: 'accent' }],
          xMin: 3,
          xMax: 15,
          xTicks: [7, 13],
          fixedYRange: { min: 0, max: 13 },
          points: [
            { x: 7, y: 5.5, label: 'f(7)=5,5', tone: 'accent', labelPos: 'below' },
            { x: 13, y: 11.25, label: 'f(13)=11,25', tone: 'accent', labelPos: 'right' },
          ],
          obliqueAsymptotes: [{ a: 1, b: -2, label: 'y=x−2' }],
          xAxisLabel: 'x',
          yAxisLabel: 'f(x)',
          caption: '$f(x)=\\dfrac{x^2-3x+5}{x-1}$ pour $x\\ge 3$. L\'écart avec la droite $y=x-2$ vaut $\\dfrac{3}{x-1}$ : il se réduit quand x grandit',
        },
      },
      {
        kind: 'piege',
        label: 'Le reste n\'appartient jamais à l\'équation de l\'asymptote',
        text:
          'Avec $f(x) = x-2 + \\dfrac{3}{x-1}$, l\'erreur classique est d\'écrire l\'asymptote ' +
          '« $y = x-2+\\dfrac{3}{x-1}$ ». Mais c\'est f(x) elle-même, pas une droite ! L\'asymptote, c\'est ' +
          '**seulement** le quotient $x-2$. Le reste, $3/(x-1)$, est le terme qui tend ' +
          'vers 0. C\'est lui qui rapproche la courbe de la droite.',
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — les deux méthodes donnent la même droite',
        blocks: [
          {
            kind: 'para',
            text:
              'Suppose que la division euclidienne a donné $f(x) = mx+p+r(x)$, avec $m\\neq 0$. Le ' +
              'reste $r(x)$ (le reste divisé par le dénominateur) tend vers $0$ quand $x \\to +\\infty$, ' +
              'comme $\\dfrac{3}{x-1}$ dans l\'exemple. On veut montrer que la méthode des limites ' +
              'retrouve les mêmes $m$ et $p$.',
          },
          {
            kind: 'para',
            text:
              '**1.** Divise chaque terme par $x$ ($x\\neq 0$) : ' +
              '$\\dfrac{f(x)}{x} = \\dfrac{mx}{x}+\\dfrac{p}{x}+\\dfrac{r(x)}{x}$, soit $\\dfrac{f(x)}{x} = m+\\dfrac{p}{x}+r(x)\\cdot\\dfrac{1}{x}$.',
          },
          {
            kind: 'para',
            text:
              '**2.** Quand $x \\to +\\infty$ : $\\dfrac{p}{x} \\to 0$ (limite de référence, multipliée ' +
              'par la constante $p$) et $r(x)\\cdot\\dfrac{1}{x} \\to 0\\cdot 0 = 0$ (produit de deux ' +
              'limites finies). Donc $\\displaystyle\\lim_{x \\to +\\infty} \\dfrac{f(x)}{x} = m+0+0 = m$ : ' +
              'la première limite redonne le coefficient $m$ du quotient.',
          },
          {
            kind: 'para',
            text:
              '**3.** Retire $mx$ : $f(x)-mx = p+r(x)$. Quand $x \\to +\\infty$, $r(x) \\to 0$, donc ' +
              '$\\displaystyle\\lim_{x \\to +\\infty} \\big[f(x)-mx\\big] = p+0 = p$ : la seconde limite ' +
              'redonne la constante $p$ du quotient.',
          },
          {
            kind: 'para',
            text:
              '**Conclusion.** Les deux méthodes mènent à la même droite $y=mx+p$. L\'écart ' +
              '$f(x)-(mx+p) = r(x)$ tend vers $0$ : c\'est la définition d\'une asymptote ' +
              'oblique. Le raisonnement est le même en $-\\infty$.',
          },
        ],
      },
      {
        kind: 'atelier',
        tag: 'zoom-arriere-asymptote-widget',
        label: 'Manipule toi-même — prends du recul',
        caption:
          'Dézoome (×10 à chaque fois). De loin, la courbe de $\\dfrac{x^2 - 3x + 5}{x - 1}$ devient ' +
          'impossible à distinguer de la droite $y = x - 2$, et l\'écart affiché fond. Essaie les deux ' +
          'autres fonctions : une horizontale, et $\\dfrac{x^3}{x - 1}$, qu\'aucune droite ne suit.',
      },
      {
        kind: 'astuce',
        label: 'Vérifier le degré avant de se lancer',
        text:
          'Si deg(N)=deg(D), inutile de chercher une oblique : c\'est une horizontale, avec ' +
          'm=0. Si deg(N)≥deg(D)+2, inutile aussi : aucune droite ne peut suivre une ' +
          'courbe qui part aussi vite vers l\'infini.',
      },
      {
        kind: 'exemple',
        badge: 'asymptote oblique — dénominateur de degré 2',
        formula:
          '$f(x) = \\dfrac{2x^3+x^2-1}{x^2+1}$. Détermine son domaine, son asymptote oblique et le point ' +
          'où la courbe la recoupe (la croise).',
        steps: [
          { tag: 'domaine', text: '$x^2+1 \\geq 1 > 0$ pour tout $x$ : domaine $= \\mathbb{R}$, aucune asymptote verticale' },
          { tag: 'vérifier la condition de degré', text: 'deg(numérateur)=3, deg(dénominateur)=2, soit exactement 1 de plus → asymptote oblique' },
          {
            tag: 'division euclidienne de 2x³+x²−1 par x²+1',
            text: '$2x^3+x^2-1 = (x^2+1)(2x+1) + (-2x-2)$ ; vérification : $(x^2+1)(2x+1) = 2x^3+x^2+2x+1$, et $2x^3+x^2+2x+1-2x-2 = 2x^3+x^2-1$',
          },
          { tag: 'réécrire f(x)', text: '$f(x) = 2x+1+\\dfrac{-2x-2}{x^2+1}$ : le reste a un degré plus petit que $x^2+1$. Donc la fraction tend vers $0$ en $\\pm\\infty$.' },
          { tag: 'recoupement — le reste s\'annule', text: '$-2x-2 = 0 \\iff x = -1$, et $f(-1) = \\dfrac{-2+1-1}{2} = -1$. C\'est bien $2\\cdot(-1)+1$.' },
        ],
        result: {
          tag: 'conclusion',
          text:
            'Asymptote oblique $y = 2x+1$ (en $-\\infty$ et en $+\\infty$), recoupée au point $(-1\\,;-1)$. ' +
            'La courbe est au-dessus pour $x<-1$ (reste positif), en dessous pour $x>-1$ (reste négatif).',
        },
        illustration: {
          kind: 'curvePlot',
          curves: [{ fn: (x) => (2 * x * x * x + x * x - 1) / (x * x + 1), tone: 'accent' }],
          xMin: -6,
          xMax: 6,
          xTicks: [],
          fixedYRange: { min: -12, max: 14 },
          obliqueAsymptotes: [{ a: 2, b: 1, label: 'y=2x+1' }],
          points: [{ x: -1, y: -1, label: '', tone: 'good' }],
          textLabels: [{ x: -0.7, y: -4.6, text: '(−1;−1)', tone: 'good', anchor: 'start' }],
          xAxisLabel: 'x',
          yAxisLabel: 'f(x)',
          caption:
            '$f(x)=\\dfrac{2x^3+x^2-1}{x^2+1}$ : aucune asymptote verticale. La courbe traverse son ' +
            'asymptote oblique $y=2x+1$ en $(-1\\,;-1)$. Puis elle s\'en rapproche aux deux extrémités',
        },
      },
      {
        kind: 'atelier',
        tag: 'degre-asymptote-widget',
        label: 'Manipule toi-même — les 4 cas du degré en direct',
        caption:
          'Choisis le dénominateur (x − 1 ou x² + 1), puis le degré du numérateur. Le quotient et le ' +
          'reste de la division euclidienne s\'affichent. Tu passes ainsi par les 4 cas de la méthode. ' +
          'Horizontale y = 0, horizontale par les coefficients dominants, oblique, ou aucune asymptote ' +
          'de cette forme. Le dénominateur x − 1 avec le degré 2 reproduit le premier exemple ; x² + 1 ' +
          'avec le degré 3, le second.',
      },
      {
        kind: 'methode',
        label: 'Méthode — position de la courbe par rapport à son asymptote',
        items: [
          'Écris l\'écart $f(x)-(mx+p)$ sous la forme d\'**une seule fraction** $\\dfrac{R(x)}{D(x)}$. Pour une asymptote horizontale $y=k$, écris $f(x)-k$. Cette fraction, c\'est le reste de la division euclidienne divisé par le dénominateur.',
          'Étudie le **signe** de cette fraction avec un tableau de signes. Ce tableau donne le signe de chaque facteur, intervalle par intervalle. Positif : la courbe est **au-dessus** de l\'asymptote. Négatif : **en dessous**. Nul : la courbe **recoupe** son asymptote.',
          'Les points de recoupement sont les solutions de $R(x)=0$ (le dénominateur ne s\'annule pas). Leur ordonnée se lit sur l\'asymptote.',
          'Le signe de l\'écart pour $x$ très grand dit de quel côté la courbe approche son asymptote en $+\\infty$. Pour x très négatif, il dit de quel côté elle l\'approche en $-\\infty$.',
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — au-dessus, en dessous, recoupement',
        blocks: [
          { kind: 'para', text: 'Prends $f(x)=\\dfrac{x^3+3x^2+9x+1}{x^2+2x+5}$. La droite $d : y=x+1$ est son asymptote oblique. Étudie la position de la courbe de $f$ par rapport à $d$.' },
          { kind: 'para', text: '**Écart réduit au même dénominateur.** $(x+1)(x^2+2x+5)=x^3+3x^2+7x+5$, donc l\'écart vaut $\\dfrac{x^3+3x^2+9x+1-(x^3+3x^2+7x+5)}{x^2+2x+5}$, soit $f(x)-(x+1)=\\dfrac{2x-4}{x^2+2x+5}$.' },
          { kind: 'para', text: '**Signe.** Le discriminant du dénominateur vaut $\\Delta=2^2-4\\cdot 5=-16<0$. Le dénominateur n\'a donc pas de racine : il est toujours positif. Le signe de l\'écart est celui de $2x-4$, qui s\'annule en $x=2$.' },
          {
            kind: 'signTable',
            caption: 'Signe de f(x) − (x + 1) et position de la courbe par rapport à d',
            rows: [
              { label: 'x', cells: [{ text: '−∞', tone: 'plain' }, { text: '', tone: 'plain' }, { text: '2', tone: 'zero' }, { text: '', tone: 'plain' }, { text: '+∞', tone: 'plain' }] },
              { label: '2x − 4', cells: [{ text: '', tone: 'plain' }, { text: '−', tone: 'neg' }, { text: '0', tone: 'zero' }, { text: '+', tone: 'pos' }, { text: '', tone: 'plain' }] },
              { label: 'x² + 2x + 5', cells: [{ text: '', tone: 'plain' }, { text: '+', tone: 'pos' }, { text: '', tone: 'plain' }, { text: '+', tone: 'pos' }, { text: '', tone: 'plain' }] },
              { label: 'f(x) − (x + 1)', cells: [{ text: '', tone: 'plain' }, { text: '−', tone: 'neg' }, { text: '0', tone: 'zero' }, { text: '+', tone: 'pos' }, { text: '', tone: 'plain' }] },
              { label: 'courbe / d', cells: [{ text: '', tone: 'plain' }, { text: 'en dessous', tone: 'plain' }, { text: 'point commun', tone: 'zero' }, { text: 'au-dessus', tone: 'plain' }, { text: '', tone: 'plain' }] },
            ],
          },
          { kind: 'para', text: '**Recoupement.** $2x-4=0\\iff x=2$, et $y=2+1=3$ : la courbe recoupe $d$ au point $(2\\,;3)$ (vérification : $f(2)=\\dfrac{39}{13}=3$).' },
          { kind: 'para', text: '**Côtés d\'approche.** Pour $x$ très grand, $2x-4>0$ : en $+\\infty$, la courbe s\'approche de $d$ par au-dessus. Pour $x$ très négatif, $2x-4<0$ : en $-\\infty$, elle s\'en approche par en dessous.' },
          {
            kind: 'illustration',
            illustration: {
              kind: 'curvePlot',
              curves: [{ fn: (x) => (x * x * x + 3 * x * x + 9 * x + 1) / (x * x + 2 * x + 5), tone: 'accent' }],
              xMin: -7,
              xMax: 7,
              xTicks: [2],
              fixedYRange: { min: -7, max: 9 },
              obliqueAsymptotes: [{ a: 1, b: 1, label: 'y=x+1' }],
              points: [{ x: 2, y: 3, label: '', tone: 'good' }],
              textLabels: [{ x: 2.3, y: 1.6, text: '(2;3)', tone: 'good', anchor: 'start' }],
              xAxisLabel: 'x',
              yAxisLabel: 'f(x)',
              caption: 'La courbe est en dessous de $y=x+1$ pour $x<2$, la recoupe en $(2\\,;3)$, puis reste au-dessus',
            },
          },
        ],
      },
      {
        kind: 'attention',
        label: 'Reste constant, dénominateur sans racine',
        text: 'Prends un reste constant $c$, non nul, et un dénominateur qui ne s\'annule jamais. Alors l\'écart $\\dfrac{c}{D(x)}$ garde le signe de $c$. La courbe reste du même côté de son asymptote sur tout $\\mathbb{R}$ : au-dessus si $c>0$, en dessous si $c<0$. Elle ne la recoupe jamais.',
      },
      { kind: 'subheading', text: 'Pour toute fonction : les formules de Cauchy' },
      {
        kind: 'intuition',
        label: 'D\'où viennent m et p ?',
        text:
          'En janvier, une revue compte $f(x)=0{,}25x+5-\\dfrac{1}{x+1}$ centaines d\'abonnés, $x$ mois plus tard. ' +
          'Après un mois, $f(1)=4{,}75$ : 475 abonnés. Après deux mois, $f(2)\\approx 5{,}17$ : 517 abonnés, soit 42 de plus. ' +
          'Plus tard, le gain mensuel se stabilise vers 25 abonnés : la courbe suit la droite $y=0{,}25x+5$. ' +
          'La pente $m=0{,}25$ est ce que $f(x)$ gagne quand $x$ grandit de 1 : c\'est pourquoi $\\dfrac{f(x)}{x}$ tend vers $m$. ' +
          'L\'écart $f(x)-0{,}25x$ tend vers la hauteur $p=5$. La revue dépasse 1 200 abonnés à partir de 29 mois.',
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — les formules de Cauchy',
        blocks: [
          {
            kind: 'para',
            text:
              'Ces formules marchent pour **toute** fonction, pas seulement pour les fractions de polynômes. ' +
              'Elles portent le nom du mathématicien français **Augustin Louis Cauchy** (1789–1857). ' +
              'On travaille en $+\\infty$ ; en $-\\infty$, le raisonnement est le même.',
          },
          {
            kind: 'para',
            text:
              '**1.** Appelle $e(x)=f(x)-(mx+p)$ l\'écart entre la courbe et la droite. Alors $f(x)=mx+p+e(x)$. ' +
              'Dire que la droite $y=mx+p$ est asymptote, c\'est dire que $e(x) \\to 0$.',
          },
          {
            kind: 'para',
            text:
              '**2.** Si la droite est asymptote, divise par $x$ ($x\\neq 0$) : $\\dfrac{f(x)}{x} = m+\\dfrac{p}{x}+\\dfrac{e(x)}{x}$. ' +
              'Quand $x \\to +\\infty$, $\\dfrac{p}{x} \\to 0$ et $\\dfrac{e(x)}{x} \\to \\dfrac{0}{+\\infty} = 0$. ' +
              'Donc $\\displaystyle\\lim_{x \\to +\\infty} \\dfrac{f(x)}{x} = m$.',
          },
          {
            kind: 'para',
            text:
              '**3.** Retire $mx$ : $f(x)-mx = p+e(x)$. Si $e(x) \\to 0$, alors $f(x)-mx \\to p$. ' +
              'Dans l\'autre sens : si $f(x)-mx \\to p$, alors $e(x) = \\big(f(x)-mx\\big)-p \\to p-p = 0$.',
          },
          {
            kind: 'para',
            text:
              '**Conclusion.** La droite $y=mx+p$ est asymptote si et seulement si $\\displaystyle\\lim_{x \\to +\\infty} \\big[f(x)-mx\\big] = p$. ' +
              'En pratique, calcule d\'abord $m$, puis $p$. Si une des deux limites est infinie ou n\'existe pas, il n\'y a ' +
              'pas d\'asymptote oblique. Par exemple, $f(x)=x+\\sqrt{x}$ donne $m=1$, mais $f(x)-x=\\sqrt{x} \\to +\\infty$.',
          },
        ],
      },
      {
        kind: 'exemple',
        badge: 'formules de Cauchy — une asymptote oblique des deux côtés',
        formula: '$f(x) = \\dfrac{3x^2}{2-x}$. Détermine son asymptote oblique avec les formules de Cauchy.',
        steps: [
          { tag: 'm = lim f(x) / x — degrés égaux', text: '$m = \\displaystyle\\lim_{x \\to \\pm\\infty} \\dfrac{3x^2}{2x-x^2} = \\dfrac{3}{-1} = -3$ (rapport des coefficients dominants)' },
          { tag: 'p = lim (f(x) − mx) = lim (f(x) + 3x)', text: '$p = \\displaystyle\\lim_{x \\to \\pm\\infty} \\left(\\dfrac{3x^2}{2-x}+3x\\right)$. Au même dénominateur : $\\dfrac{3x^2+6x-3x^2}{2-x} = \\dfrac{6x}{2-x}$. Degrés égaux : $p = \\dfrac{6}{-1} = -6$.' },
          { tag: 'vérification par la division euclidienne', text: '$3x^2 = (2-x)(-3x-6)+12$, donc $f(x) = -3x-6+\\dfrac{12}{2-x}$ : même droite.' },
        ],
        result: { tag: 'asymptote oblique, en −∞ et en +∞', text: '$y = -3x-6$ (et l\'asymptote verticale $x=2$)' },
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: (x) => (3 * x * x) / (2 - x), tone: 'accent', xMin: -8, xMax: 1.85 },
            { fn: (x) => (3 * x * x) / (2 - x), tone: 'accent', xMin: 2.15, xMax: 10 },
          ],
          xMin: -8,
          xMax: 10,
          xTicks: [2],
          fixedYRange: { min: -42, max: 30 },
          verticalAsymptotes: [{ x: 2, label: 'x=2' }],
          obliqueAsymptotes: [{ a: -3, b: -6, label: 'y=−3x−6' }],
          xAxisLabel: 'x',
          yAxisLabel: 'f(x)',
          caption:
            '$f(x)=\\dfrac{3x^2}{2-x}$ : au-dessus de $y=-3x-6$ à gauche de 2, en dessous à droite. ' +
            'L\'écart vaut $\\dfrac{12}{2-x}$',
        },
      },
      { kind: 'subheading', text: 'Polynômes et fonctions rationnelles : toutes les asymptotes' },
      {
        kind: 'methode',
        label: 'Méthode — trouver toutes les asymptotes d\'un polynôme ou d\'une fonction rationnelle',
        items: [
          '**Polynôme de degré 2 ou plus** : aucune asymptote. La courbe part vers l\'infini plus vite que toute droite. ' +
            'Une fonction constante ou du premier degré est une droite : elle est sa propre asymptote.',
          '**Asymptotes verticales** d\'une fonction rationnelle : calcule la limite en chaque racine du dénominateur. ' +
            'Si le numérateur ne s\'annule pas, c\'est une asymptote verticale. S\'il s\'annule aussi, simplifie, puis calcule la limite : ' +
            'finie, c\'est un point vide ; infinie, c\'est une asymptote verticale.',
          '**Asymptote horizontale** si deg(N) ≤ deg(D) : $y=0$ si deg(N) < deg(D), le rapport des coefficients dominants s\'ils sont égaux.',
          '**Asymptote oblique** si deg(N) = deg(D) + 1 : par la division euclidienne ou par les formules de Cauchy.',
        ],
      },
      {
        kind: 'exemple',
        badge: 'trois fonctions rationnelles, trois sortes d\'asymptotes',
        formula:
          'Trouve toutes les asymptotes de $f(x)=\\dfrac{3x^2-7x+2}{x^2-x-6}$, de $g(x)=\\dfrac{-3x}{x^2+1}$ et de ' +
          '$h(x)=\\dfrac{-x^2+5x-7}{x-3}$.',
        steps: [
          {
            tag: 'f — asymptotes verticales',
            text: '$x^2-x-6=(x+2)(x-3)$. Le numérateur vaut 28 en $-2$ et 8 en 3 : jamais 0. Deux asymptotes verticales, $x=-2$ et $x=3$.',
          },
          { tag: 'f — degrés égaux', text: '$\\displaystyle\\lim_{x \\to \\pm\\infty} f(x) = \\dfrac{3}{1} = 3$ : asymptote horizontale $y=3$' },
          { tag: 'g — dénominateur jamais nul, degré du haut plus petit', text: '$x^2+1>0$ : aucune asymptote verticale. $\\displaystyle\\lim_{x \\to \\pm\\infty} g(x) = 0$ : asymptote horizontale $y=0$' },
          {
            tag: 'h — un degré de plus en haut',
            text: 'Le numérateur vaut $-1$ en 3 : asymptote verticale $x=3$. Division : $-x^2+5x-7$ s\'écrit $(x-3)(-x+2)-1$. Donc $h(x)=-x+2-\\dfrac{1}{x-3}$.',
          },
        ],
        result: {
          tag: 'conclusion',
          text:
            '$f$ : $x=-2$, $x=3$ et $y=3$. $g$ : seulement $y=0$. $h$ : $x=3$ et l\'asymptote oblique $y=-x+2$, ' +
            'car $\\dfrac{1}{x-3} \\to 0$ en $\\pm\\infty$.',
        },
      },
      {
        kind: 'astuce',
        label: 'Couper une asymptote ? Combien d\'asymptotes au plus ?',
        text:
          'La courbe d\'une fonction touche une asymptote verticale $x=a$ en un point au plus. C\'est $(a\\,;f(a))$, ' +
          'si $a$ est dans le domaine. Une fonction rationnelle ne la touche jamais : $a$ est exclu. ' +
          'Une asymptote horizontale ou oblique peut être croisée, même une infinité de fois (point [[#lecture-graphique]]). ' +
          'Il peut y avoir autant d\'asymptotes verticales que l\'on veut : la fonction tangente en a une infinité. ' +
          'Mais de chaque côté, la courbe suit au plus **une** droite : ' +
          'une horizontale ou une oblique, jamais les deux. Cela fait au plus deux asymptotes non verticales.',
      },
      {
        kind: 'entrainement',
        title: 'Asymptote oblique',
        generatorId: '56gen60',
        description: [
          'Trouve l’équation y = mx + p d’une asymptote oblique : par la division euclidienne, ou par les formules de Cauchy. ' +
            'On calcule m = lim f(x) ⁄ x, puis p = lim (f(x) − mx). La fonction peut aussi être donnée comme une somme. ' +
            'Tu peux aussi étudier la position de la courbe par rapport à son asymptote.',
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 60. Asymptote oblique »',
      },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════════════════════
  // Point 13 — NOUVEAU (manuel : synthèse 22 p. 153–157, exercices 19 série 2 et 20 p. 173–174).
  {
    id: 'asymptotes-irrationnelles',
    number: 13,
    title: 'Asymptotes des fonctions irrationnelles',
    kicker: 'des racines carrées : chercher en +∞ et en −∞ séparément ; Cauchy seulement du côté sans asymptote horizontale',
    titreCourt: 'Fonctions irrationnelles',
    partie: 'Asymptotes',
    essentiel: [
      'Avec une racine carrée, calcule la limite en $+\\infty$ et en $-\\infty$ **séparément**. Les deux côtés peuvent avoir des asymptotes différentes.',
      'Asymptote verticale seulement là où un dénominateur s\'annule, parfois d\'un seul côté. Cauchy seulement du côté où il n\'y a pas d\'asymptote horizontale.',
      'En $-\\infty$, $\\sqrt{x^2}=|x|=-x$. Calcule le numérateur avant de parler de forme indéterminée.',
    ],
    enTroisPhrases: [
      'Une fonction irrationnelle contient $x$ sous une racine carrée.',
      'On cherche ses asymptotes en $-\\infty$ et en $+\\infty$ séparément.',
      'En $-\\infty$, $\\sqrt{x^2}$ vaut $-x$, pas $x$.',
    ],
    cartes: [
      { question: '$-1-2x+\\sqrt{4x^2-2x}$ en $+\\infty$ et en $-\\infty$ ?', reponse: '$-\\dfrac{3}{2}$ en $+\\infty$ (asymptote horizontale). $+\\infty$ en $-\\infty$, avec l\'asymptote oblique $y=-4x-\\dfrac{1}{2}$.' },
      { question: '$\\sqrt{x^2+4}-\\sqrt{x^2-4}$ a-t-elle une asymptote verticale ?', reponse: 'Non : il n\'y a pas de dénominateur. Asymptote horizontale $y=0$ des deux côtés.' },
      { question: 'Pour $x<0$, que vaut $\\sqrt{4x^2}$ ?', reponse: '$|2x| = -2x$ : la racine carrée d\'un carré n\'est jamais négative.' },
      { question: '$\\dfrac{x+\\sqrt{x^2+1}}{\\sqrt{x^2-1}}$ en $-1$ : forme $\\dfrac{0}{0}$ ?', reponse: 'Non : le numérateur vaut $-1+\\sqrt{2}\\approx 0{,}41$. On a « $\\dfrac{0{,}41}{0^+}$ » $=+\\infty$.' },
    ],
    blocks: [
      {
        kind: 'para',
        text:
          'Une **fonction irrationnelle** contient $x$ sous une racine carrée, comme $\\sqrt{x^2+4}-\\sqrt{x^2-4}$. ' +
          'Ses asymptotes se cherchent comme au point [[#asymptotes-cauchy]], avec deux précautions. Le domaine coupe souvent la droite ' +
          'en morceaux. Et les deux côtés, $-\\infty$ et $+\\infty$, ne se ressemblent pas toujours.',
      },
      {
        kind: 'methode',
        label: 'Méthode — les asymptotes d\'une fonction irrationnelle',
        items: [
          '**Domaine** : sous une racine carrée, positif ou nul ; un dénominateur, jamais nul.',
          '**Asymptotes verticales** : seulement en un zéro d\'un dénominateur. Calcule la limite en ce nombre, ' +
            'du côté où la fonction existe : le domaine impose parfois un seul côté.',
          '**Asymptotes horizontales** : calcule la limite en $+\\infty$ et la limite en $-\\infty$, **séparément**. ' +
            'Contrairement aux fonctions rationnelles, les deux résultats peuvent être différents.',
          '**Asymptote oblique** : par les formules de Cauchy (point [[#asymptotes-cauchy]]). Seulement du côté où il n\'y a pas ' +
            'd\'asymptote horizontale : de chaque côté, la courbe suit au plus une droite.',
        ],
      },
      {
        kind: 'piege',
        label: 'En −∞, la racine carrée de x² vaut −x',
        text:
          'Pour sortir $x$ d\'une racine, on écrit $\\sqrt{4x^2-2x}=\\sqrt{x^2}\\cdot\\sqrt{4-\\dfrac{2}{x}}$. ' +
          'Or $\\sqrt{x^2}=|x|$ : c\'est $x$ si $x>0$, mais $-x$ si $x<0$. Une racine carrée n\'est jamais négative. ' +
          'En $-\\infty$, écrire $x\\sqrt{4-\\dfrac{2}{x}}$ donne un mauvais signe, donc une mauvaise asymptote.',
      },
      {
        kind: 'exemple',
        badge: 'irrationnelle — pas de dénominateur, la même asymptote des deux côtés',
        formula: '$f(x)=\\sqrt{x^2+4}-\\sqrt{x^2-4}$. Détermine son domaine et ses asymptotes.',
        steps: [
          { tag: 'domaine', text: '$x^2+4>0$ toujours ; $x^2-4\\geq 0 \\iff x\\leq -2$ ou $x\\geq 2$. Domaine $= ]-\\infty\\,;-2] \\cup [2\\,;+\\infty[$.' },
          { tag: 'asymptote verticale ?', text: 'Il n\'y a aucun dénominateur : aucune asymptote verticale.' },
          {
            tag: 'en ±∞ — forme ∞ − ∞, expression conjuguée',
            text: '$f(x) = \\dfrac{(x^2+4)-(x^2-4)}{\\sqrt{x^2+4}+\\sqrt{x^2-4}}$, soit $f(x) = \\dfrac{8}{\\sqrt{x^2+4}+\\sqrt{x^2-4}}$',
          },
          { tag: 'limite — le dénominateur part vers +∞', text: '$\\displaystyle\\lim_{x \\to \\pm\\infty} f(x) = \\dfrac{8}{+\\infty} = 0$. Ici, $x^2$ ne voit pas le signe de $x$ : même calcul des deux côtés.' },
        ],
        result: { tag: 'conclusion', text: 'Asymptote horizontale $y=0$, en $-\\infty$ et en $+\\infty$. Aucune autre asymptote.' },
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: (x) => Math.sqrt(x * x + 4) - Math.sqrt(Math.max(0, x * x - 4)), tone: 'accent', xMin: -9, xMax: -2 },
            { fn: (x) => Math.sqrt(x * x + 4) - Math.sqrt(Math.max(0, x * x - 4)), tone: 'accent', xMin: 2, xMax: 9 },
          ],
          xMin: -9,
          xMax: 9,
          xTicks: [-2, 2],
          fixedYRange: { min: -1, max: 3.5 },
          horizontalAsymptotes: [{ y: 0, label: 'y=0' }],
          points: [
            { x: -2, y: Math.sqrt(8), label: '', tone: 'accent', style: 'filled' },
            { x: 2, y: Math.sqrt(8), label: '(2;2,83)', tone: 'accent', style: 'filled', labelPos: 'right' },
          ],
          xAxisLabel: 'x',
          yAxisLabel: 'f(x)',
          caption: '$f(x)=\\sqrt{x^2+4}-\\sqrt{x^2-4}$ : deux morceaux, la même asymptote $y=0$ des deux côtés',
        },
      },
      {
        kind: 'exemple',
        badge: 'irrationnelle — une asymptote horizontale à droite, une oblique à gauche',
        formula: '$f(x)=-1-2x+\\sqrt{4x^2-2x}$. Détermine son domaine et ses asymptotes.',
        steps: [
          { tag: 'domaine', text: '$4x^2-2x=2x(2x-1)$ est positif ou nul pour $x\\leq 0$ ou $x\\geq \\dfrac{1}{2}$. Domaine $= ]-\\infty\\,;0] \\cup \\left[\\dfrac{1}{2}\\,;+\\infty\\right[$. Pas de dénominateur : aucune asymptote verticale.' },
          {
            tag: 'en +∞ — forme −∞ + ∞, expression conjuguée',
            text: '$f(x) = \\dfrac{(-1-2x)^2-(4x^2-2x)}{-1-2x-\\sqrt{4x^2-2x}}$, soit $f(x) = \\dfrac{6x+1}{-1-2x-\\sqrt{4x^2-2x}}$',
          },
          {
            tag: 'en +∞ — diviser par x > 0, donc √(x²) = x',
            text: '$f(x) = \\dfrac{6+\\frac{1}{x}}{-\\frac{1}{x}-2-\\sqrt{4-\\frac{2}{x}}}$ tend vers $\\dfrac{6}{-2-2} = -\\dfrac{3}{2}$ : asymptote horizontale $y=-\\dfrac{3}{2}$ à droite.',
          },
          {
            tag: 'en −∞ — pas d\'asymptote horizontale',
            text: '$-1-2x \\to +\\infty$ et $\\sqrt{4x^2-2x} \\to +\\infty$ : $f(x) \\to +\\infty$. On cherche une asymptote oblique.',
          },
          {
            tag: 'm — pour x < 0, √(x²) = −x',
            text: '$\\sqrt{4x^2-2x} = -x\\sqrt{4-\\frac{2}{x}}$, donc $\\dfrac{f(x)}{x} = -\\dfrac{1}{x}-2-\\sqrt{4-\\tfrac{2}{x}}$. Quand $x \\to -\\infty$, cela tend vers $-2-2$ : $m=-4$.',
          },
          {
            tag: 'p = lim (f(x) + 4x), expression conjuguée',
            text: '$f(x)+4x = 2x-1+\\sqrt{4x^2-2x}$. Avec la conjuguée : $f(x)+4x = \\dfrac{-2x+1}{2x-1-\\sqrt{4x^2-2x}}$. Divise en haut et en bas par $x$ ($x<0$) : $\\dfrac{-2+\\frac{1}{x}}{2-\\frac{1}{x}+\\sqrt{4-\\frac{2}{x}}}$ tend vers $-\\dfrac{2}{4}$, donc $p=-\\dfrac{1}{2}$.',
          },
        ],
        result: {
          tag: 'conclusion',
          text: 'À droite, asymptote horizontale $y=-\\dfrac{3}{2}$. À gauche, asymptote oblique $y=-4x-\\dfrac{1}{2}$. Deux côtés, deux asymptotes différentes.',
        },
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: (x) => -1 - 2 * x + Math.sqrt(Math.max(0, 4 * x * x - 2 * x)), tone: 'accent', xMin: -3, xMax: 0 },
            { fn: (x) => -1 - 2 * x + Math.sqrt(Math.max(0, 4 * x * x - 2 * x)), tone: 'accent', xMin: 0.5, xMax: 5 },
          ],
          xMin: -3,
          xMax: 5,
          xTicks: [1, 2],
          fixedYRange: { min: -3, max: 12 },
          obliqueAsymptotes: [
            { a: 0, b: -1.5, label: 'y=−3/2 (en +∞)', from: 0.5 },
            { a: -4, b: -0.5, to: 0 },
          ],
          points: [
            { x: 0, y: -1, label: '', tone: 'accent', style: 'filled' },
            { x: 0.5, y: -2, label: '', tone: 'accent', style: 'filled' },
          ],
          textLabels: [{ x: -2.3, y: 11.2, text: 'y=−4x−1/2', tone: 'good', anchor: 'start' }],
          xAxisLabel: 'x',
          yAxisLabel: 'f(x)',
          caption: '$f(x)=-1-2x+\\sqrt{4x^2-2x}$ : asymptote oblique à gauche, horizontale à droite. Rien entre 0 et $\\dfrac{1}{2}$',
        },
      },
      {
        kind: 'exemple',
        badge: 'irrationnelle — deux asymptotes verticales, chacune d\'un seul côté',
        formula: '$f(x)=\\dfrac{x+\\sqrt{x^2+1}}{\\sqrt{x^2-1}}$. Détermine son domaine et ses asymptotes.',
        steps: [
          { tag: 'domaine — sous la racine ET au dénominateur', text: '$x^2-1>0 \\iff x<-1$ ou $x>1$. Domaine $= ]-\\infty\\,;-1[ \\cup ]1\\,;+\\infty[$. Le dénominateur s\'annule en $-1$ et en 1.' },
          {
            tag: 'en 1 — seulement à droite',
            text: 'Le numérateur tend vers $1+\\sqrt{2}\\approx 2{,}41$, le dénominateur vers $0^+$. Donc $\\displaystyle\\lim_{x \\to 1^+} f(x) = +\\infty$ : asymptote verticale $x=1$.',
          },
          {
            tag: 'en −1 — seulement à gauche ; d\'abord le numérateur',
            text: 'Le numérateur tend vers $-1+\\sqrt{2}\\approx 0{,}41$ : ce n\'est **pas** 0. Donc « $\\dfrac{0{,}41}{0^+}$ » : $\\displaystyle\\lim_{x \\to -1^-} f(x) = +\\infty$, asymptote verticale $x=-1$.',
          },
          {
            tag: 'en +∞ — mettre x en évidence (x > 0)',
            text: '$f(x) = \\dfrac{x\\left(1+\\sqrt{1+\\frac{1}{x^2}}\\right)}{x\\sqrt{1-\\frac{1}{x^2}}}$ tend vers $\\dfrac{1+1}{1} = 2$ : asymptote horizontale $y=2$ à droite.',
          },
          {
            tag: 'en −∞ — le numérateur a la forme −∞ + ∞',
            text: '$x+\\sqrt{x^2+1} = \\dfrac{x^2-(x^2+1)}{x-\\sqrt{x^2+1}}$, soit $\\dfrac{-1}{x-\\sqrt{x^2+1}}$. Le dénominateur tend vers $-\\infty$ : le numérateur de $f$ tend vers 0. Divisé par $\\sqrt{x^2-1} \\to +\\infty$ : $f(x) \\to 0$, asymptote horizontale $y=0$ à gauche.',
          },
        ],
        result: {
          tag: 'conclusion',
          text:
            'Asymptotes verticales $x=-1$ (par la gauche) et $x=1$ (par la droite). Asymptotes horizontales $y=0$ en ' +
            '$-\\infty$ et $y=2$ en $+\\infty$.',
        },
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: (x) => (x + Math.sqrt(x * x + 1)) / Math.sqrt(Math.max(1e-12, x * x - 1)), tone: 'accent', xMin: -5, xMax: -1.002 },
            { fn: (x) => (x + Math.sqrt(x * x + 1)) / Math.sqrt(Math.max(1e-12, x * x - 1)), tone: 'accent', xMin: 1.002, xMax: 5 },
          ],
          xMin: -5,
          xMax: 5,
          xTicks: [-1, 1],
          fixedYRange: { min: -1, max: 6 },
          verticalAsymptotes: [{ x: -1, label: 'x=−1' }, { x: 1, label: 'x=1' }],
          obliqueAsymptotes: [{ a: 0, b: 2, label: 'y=2 (en +∞)', from: 1 }],
          textLabels: [{ x: -4.8, y: 0.35, text: 'y=0 (en −∞)', tone: 'good', anchor: 'start' }],
          xAxisLabel: 'x',
          yAxisLabel: 'f(x)',
          caption:
            '$f(x)=\\dfrac{x+\\sqrt{x^2+1}}{\\sqrt{x^2-1}}$ : chaque asymptote verticale n\'est approchée que d\'un côté, ' +
            'celui du domaine',
        },
      },
      {
        kind: 'attention',
        label: 'Calcule le numérateur avant de parler de forme indéterminée',
        text:
          'En $-1$, on pourrait croire à une forme $\\dfrac{0}{0}$ : le dénominateur tend vers 0. Mais le numérateur vaut ' +
          '$-1+\\sqrt{2}$, qui n\'est pas nul. Inutile de multiplier par l\'expression conjuguée : « $\\dfrac{0{,}41}{0^+}$ » ' +
          'donne directement $+\\infty$. Une forme indéterminée se constate par le calcul, jamais à l\'œil.',
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — six fonctions, deux côtés différents',
        blocks: [
          {
            kind: 'para',
            text:
              'Ces six fonctions ont toutes le domaine $]-\\infty\\,;-1] \\cup [1\\,;+\\infty[$ et aucune asymptote verticale. ' +
              'Pour $f_6$, la valeur 0 n\'est pas dans le domaine. On compare leurs asymptotes en $-\\infty$ et en $+\\infty$.',
          },
          {
            kind: 'featureTable',
            caption: 'Asymptotes de six fonctions avec la racine carrée de x² − 1',
            headers: ['fonction', 'en −∞', 'en +∞'],
            rows: [
              ['$f_1(x)=x+\\sqrt{x^2-1}$', '$y=0$', '$y=2x$'],
              ['$f_2(x)=2x+\\sqrt{x^2-1}$', '$y=x$', '$y=3x$'],
              ['$f_3(x)=x\\sqrt{x^2-1}$', 'aucune', 'aucune'],
              ['$f_4(x)=x-\\sqrt{x^2-1}$', '$y=2x$', '$y=0$'],
              ['$f_5(x)=-x+\\sqrt{x^2-1}$', '$y=-2x$', '$y=0$'],
              ['$f_6(x)=x+\\dfrac{\\sqrt{x^2-1}}{x}$', '$y=x-1$', '$y=x+1$'],
            ],
          },
          {
            kind: 'para',
            text:
              '**Pourquoi deux côtés différents ?** Loin de l\'origine, $\\sqrt{x^2-1}$ se comporte comme $|x|$ : comme $x$ ' +
              'en $+\\infty$, comme $-x$ en $-\\infty$. Ainsi $f_1$ ressemble à $x+x=2x$ à droite, et à $x-x$ à gauche. ' +
              'Il faut alors la conjuguée : $f_1(x)=\\dfrac{-1}{x-\\sqrt{x^2-1}} \\to 0$ en $-\\infty$.',
          },
          {
            kind: 'para',
            text:
              '**Le cas de** $f_6$. $\\dfrac{\\sqrt{x^2-1}}{x}$ tend vers 1 en $+\\infty$ et vers $-1$ en $-\\infty$. ' +
              'D\'où deux asymptotes obliques parallèles : $y=x+1$ à droite, $y=x-1$ à gauche. Pour $f_3$, la valeur absolue ' +
              'du produit grandit comme $x^2$ : plus vite que toute droite.',
          },
        ],
      },
      {
        kind: 'entrainement',
        title: 'Asymptotes d’une fonction irrationnelle',
        generatorId: '56gen74',
        chantier: '5e-6h',
        description: [
          'Trouve le domaine, puis calcule les limites en +∞ et en −∞ séparément : en −∞, √(x²) = −x. Selon le côté, la courbe a une asymptote horizontale ou oblique y = mx + p (formules de Cauchy). Avec une racine au dénominateur, cherche aussi les asymptotes verticales, d’un seul côté.',
        ],
        whereLabel: '5e (6h) → « 74. Asymptotes d’une fonction irrationnelle »',
      },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════════════════════
  // Point 14 — point 3 de la 4h « Lecture graphique », COPIÉ (cartes 5gen22 → 56gen56 et 5gen66 → 56gen61) + les
  // blocs « construction inverse » du point 5 de la 4h (carte 5gen65 → 56gen62). Manuel : exercices 4, 19 série 1,
  // 22, 23 p. 161–175.
  {
    id: 'lecture-graphique',
    number: 14,
    title: 'Du graphique aux limites, des asymptotes à la fonction',
    kicker: 'lire limites et asymptotes sur un graphique, sans calcul ; construire une fonction à partir de ses asymptotes',
    titreCourt: 'Lecture graphique',
    partie: 'Asymptotes',
    essentiel: [
      'Sur un graphique, une asymptote verticale est une droite verticale le long de laquelle la courbe part vers ±∞. Un seul côté suffit. Une asymptote horizontale ou oblique est une droite que la courbe rejoint aux extrémités.',
      'Lis séparément la gauche et la droite d\'une asymptote verticale, puis $-\\infty$ et $+\\infty$. Les signes ne se devinent pas : ils se lisent.',
      'Une fonction rationnelle a la même limite finie en $-\\infty$ et en $+\\infty$. D\'autres fonctions peuvent avoir deux asymptotes horizontales différentes.',
    ],
    enTroisPhrases: [
      'On lit les limites et les asymptotes directement sur une courbe.',
      'Près d\'une asymptote verticale, la courbe part vers l\'infini ; un seul côté suffit.',
      'Lis séparément la gauche et la droite : les signes ne se devinent pas, ils se lisent.',
    ],
    cartes: [
      { question: 'À gauche de x = 1, la courbe arrive sur un point plein ; à droite, elle part vers +∞. Asymptote verticale ?', reponse: 'Oui : il suffit qu\'un seul côté parte vers l\'infini.' },
      { question: 'Comment distinguer une asymptote horizontale d\'une oblique ?', reponse: 'L\'horizontale garde la même hauteur partout ; l\'oblique continue de monter ou de descendre.' },
      { question: 'Une fonction rationnelle peut-elle tendre vers −1 en −∞ et vers 3 en +∞ ?', reponse: 'Non : sa limite finie est la même des deux côtés.' },
      { question: 'Racine double au dénominateur : quels signes de part et d\'autre de l\'asymptote verticale ?', reponse: 'Le même signe des deux côtés : un carré ne change jamais de signe.' },
    ],
    blocks: [
      { kind: 'video', title: 'Limites et asymptotes : lecture graphique', youtubeId: '6dFdWB1wZug' },
      {
        kind: 'para',
        text:
          'Sur un graphique, limites et asymptotes se lisent directement, sans le moindre ' +
          'calcul. Il suffit de savoir où regarder.',
      },
      {
        kind: 'methode',
        label: 'Méthode — ce qu\'il faut repérer sur un graphique',
        items: [
          'Une droite **verticale** $x=a$ le long de laquelle la courbe part vers +∞ ou −∞ = ' +
            'asymptote verticale. Il suffit qu\'elle le fasse d\'**un** côté. Le plus souvent, elle ' +
            'le fait des deux côtés, pas forcément avec le même signe. Mais d\'un côté, la ' +
            'courbe peut aussi arriver sur une valeur finie : un point isolé, voir plus bas.',
          'Une droite **horizontale** que la courbe rejoint aux extrémités ($x \\to -\\infty$ et/ou $x \\to +\\infty$) ' +
            '= asymptote horizontale. La courbe s\'aplatit : sa hauteur ne varie presque plus. ' +
            'Ce n\'est pas toujours la même droite des deux côtés : lis −∞ et +∞ séparément.',
          'Une droite **oblique** (ni horizontale ni verticale) que la courbe rejoint aux ' +
            'extrémités = asymptote oblique. La courbe continue de monter ou de descendre. ' +
            'Mais elle suit de plus en plus la pente de la droite (son inclinaison).',
        ],
      },
      {
        kind: 'application',
        titre: 'Lire sur un graphique combien de temps un médicament reste actif',
        illustrations: [
          {
            kind: 'curvePlot',
            curves: [{ fn: (t) => 100 * Math.pow(0.5, t / 4), tone: 'accent' }],
            xMin: -1.5,
            xMax: 20,
            xTicks: [4, 8, 12, 16, 20],
            yTicks: [25, 50, 100],
            horizontalAsymptotes: [{ y: 0, label: '0 (jamais atteint)' }],
            points: [
              { x: 0, y: 100, label: '100 %', tone: 'accent', labelPos: 'above' },
              { x: 4, y: 50, label: '50 % — 1 demi-vie', tone: 'good', labelPos: 'above' },
              { x: 8, y: 25, label: '25 % — 2 demi-vies', tone: 'good', labelPos: 'right' },
            ],
            xAxisLabel: 'temps (h)',
            yAxisLabel: 'concentration (%)',
            caption:
              'Une demi-vie de 4 h : la concentration est divisée par deux toutes les 4 ' +
              "heures. Elle se rapproche de 0 sans jamais l'atteindre. On lit la demi-vie en " +
              'cherchant où la courbe passe à la moitié de sa valeur précédente.',
          },
        ],
        text:
          "Après une injection, la concentration d'un médicament dans le sang diminue. C'est la " +
          'quantité de médicament par litre de sang. Plus le temps passe, plus elle se rapproche ' +
          'de 0, sans jamais vraiment l\'atteindre. C\'est la lecture graphique que tu ' +
          'pratiques dans ce point. Sur ce type de graphique, les médecins lisent directement ' +
          'la **demi-vie** du médicament. C\'est le temps qu\'il faut pour que la ' +
          'concentration soit divisée par deux. Elle sert à décider à quel rythme prendre le ' +
          'médicament. Un médicament à demi-vie courte doit être repris plus ' +
          'souvent qu\'un médicament qui reste actif longtemps.',
        domaines: ['Médecine', 'Pharmacologie'],
      },
      {
        kind: 'exemple',
        badge: 'lecture directe sur un graphique',
        formula: 'Le graphique ci-dessous représente une fonction f. Lis les limites et les asymptotes visibles.',
        steps: [
          {
            tag: 'asymptote verticale — x=2, un signe différent de chaque côté',
            text: '$\\displaystyle\\lim_{x \\to 2^-} f(x) = -\\infty$ : la courbe plonge vers le bas juste à gauche de x=2. $\\displaystyle\\lim_{x \\to 2^+} f(x) = +\\infty$ : elle s\'envole vers le haut juste à droite de x=2.',
          },
          {
            tag: 'asymptote horizontale — y=1, aux deux extrémités',
            text: '$\\displaystyle\\lim_{x \\to -\\infty} f(x) = 1$ et $\\displaystyle\\lim_{x \\to +\\infty} f(x) = 1$',
          },
        ],
        result: {
          tag: 'conclusion',
          text:
            'On lit directement 2 asymptotes : la verticale x=2 et l\'horizontale y=1. Aucun ' +
            'calcul n\'était nécessaire, seulement une lecture attentive du graphique.',
        },
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: (x) => 1 + 1 / (x - 2), tone: 'accent', xMin: -3, xMax: 1.85 },
            { fn: (x) => 1 + 1 / (x - 2), tone: 'accent', xMin: 2.15, xMax: 7 },
          ],
          xMin: -3,
          xMax: 7,
          xTicks: [2],
          fixedYRange: { min: -4, max: 6 },
          verticalAsymptotes: [{ x: 2, label: 'x=2' }],
          horizontalAsymptotes: [{ y: 1, label: 'y=1' }],
          textLabels: [
            { x: 1.7, y: -3.6, text: '−∞', tone: 'faint', anchor: 'middle' },
            { x: 3.2, y: 5.6, text: '+∞', tone: 'faint', anchor: 'middle' },
          ],
          xAxisLabel: 'x',
          yAxisLabel: 'f(x)',
          caption: 'asymptote verticale x=2 (signes opposés de chaque côté) et asymptote horizontale y=1 (aux deux extrémités)',
        },
      },
      {
        kind: 'exemple',
        badge: 'lecture directe — plusieurs asymptotes verticales',
        formula: 'Le graphique ci-dessous représente une fonction g. Lis toutes les limites et toutes les asymptotes visibles.',
        steps: [
          {
            tag: 'asymptote verticale x=−1',
            text: '$\\displaystyle\\lim_{x \\to -1^-} g(x) = +\\infty$ ; $\\displaystyle\\lim_{x \\to -1^+} g(x) = -\\infty$',
          },
          {
            tag: 'asymptote verticale x=2',
            text: '$\\displaystyle\\lim_{x \\to 2^-} g(x) = -\\infty$ ; $\\displaystyle\\lim_{x \\to 2^+} g(x) = +\\infty$',
          },
          {
            tag: 'asymptote horizontale y=0 — aux deux extrémités',
            text: '$\\displaystyle\\lim_{x \\to -\\infty} g(x) = 0$ et $\\displaystyle\\lim_{x \\to +\\infty} g(x) = 0$',
          },
        ],
        result: {
          tag: 'conclusion',
          text:
            'On lit directement 3 asymptotes. Il y a deux verticales, x=−1 et x=2, chacune avec un ' +
            'signe différent de chaque côté. Il y a une horizontale, y=0, la même des deux côtés. ' +
            'Un graphique peut donc porter plusieurs asymptotes verticales à la fois. Chacune ' +
            's\'étudie séparément.',
        },
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: (x) => 1 / ((x + 1) * (x - 2)), tone: 'accent', xMin: -6, xMax: -1.03 },
            { fn: (x) => 1 / ((x + 1) * (x - 2)), tone: 'accent', xMin: -0.97, xMax: 1.97 },
            { fn: (x) => 1 / ((x + 1) * (x - 2)), tone: 'accent', xMin: 2.03, xMax: 7 },
          ],
          xMin: -6,
          xMax: 7,
          xTicks: [-1, 2],
          fixedYRange: { min: -6, max: 6 },
          verticalAsymptotes: [{ x: -1 }, { x: 2, label: 'x=2' }],
          horizontalAsymptotes: [{ y: 0, label: 'y=0' }],
          textLabels: [
            { x: -1.5, y: 4.6, text: '+∞', tone: 'faint', anchor: 'end' },
            { x: -0.5, y: -4.8, text: '−∞', tone: 'faint', anchor: 'start' },
            { x: 1.5, y: -4.8, text: '−∞', tone: 'faint', anchor: 'end' },
            { x: 2.5, y: 4.6, text: '+∞', tone: 'faint', anchor: 'start' },
            { x: -1.3, y: -5.4, text: 'x=−1', tone: 'faint', anchor: 'end' },
          ],
          xAxisLabel: 'x',
          yAxisLabel: 'g(x)',
          caption: 'deux asymptotes verticales x=−1 et x=2, et une asymptote horizontale y=0 aux deux extrémités',
        },
      },
      {
        kind: 'exemple',
        badge: 'lecture — une limite finie d\'un seul côté (point isolé)',
        formula: 'Le graphique ci-dessous représente une fonction $h$. Lis les limites en $x=1$, en $-\\infty$ et en $+\\infty$, puis les asymptotes.',
        steps: [
          {
            tag: 'à gauche de x=1 — la courbe arrive sur le point plein (1;2)',
            text: '$\\displaystyle\\lim_{x \\to 1^-} h(x) = 2$ : une limite **finie**, et même $h(1)=2$ (point plein). La courbe ne part pas vers l\'infini de ce côté.',
          },
          {
            tag: 'à droite de x=1 — la courbe s\'envole',
            text: '$\\displaystyle\\lim_{x \\to 1^+} h(x) = +\\infty$ : c\'est ce côté qui fait de $x=1$ une asymptote verticale.',
          },
          {
            tag: 'aux extrémités — une seule horizontale',
            text: '$\\displaystyle\\lim_{x \\to +\\infty} h(x) = 3$ (asymptote horizontale $y=3$ à droite) ; $\\displaystyle\\lim_{x \\to -\\infty} h(x) = -\\infty$ (aucune asymptote horizontale à gauche).',
          },
        ],
        result: {
          tag: 'conclusion',
          text:
            '$x=1$ est une asymptote verticale, même si un seul côté diverge : un côté suffit. ' +
            '$y=3$ est une asymptote horizontale, mais seulement en $+\\infty$.',
        },
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: (x) => x + 1, tone: 'accent', xMin: -4, xMax: 1 },
            { fn: (x) => 3 + 1 / (x - 1), tone: 'accent', xMin: 1.12, xMax: 9 },
          ],
          xMin: -4,
          xMax: 9,
          xTicks: [1],
          fixedYRange: { min: -3, max: 9 },
          verticalAsymptotes: [{ x: 1 }],
          horizontalAsymptotes: [{ y: 3, label: 'y=3' }],
          points: [{ x: 1, y: 2, label: '(1;2)', tone: 'accent', style: 'filled', labelPos: 'right' }],
          textLabels: [{ x: 2.6, y: 8, text: '+∞', tone: 'faint', anchor: 'middle' }],
          xAxisLabel: 'x',
          yAxisLabel: 'h(x)',
          caption: 'À gauche de $x=1$, la courbe arrive sur le point plein $(1\\,;2)$. À droite, elle part vers $+\\infty$. La droite $x=1$ (pointillée) reste une asymptote verticale',
        },
      },
      {
        kind: 'exemple',
        badge: 'lecture — deux asymptotes horizontales différentes',
        formula: 'Le graphique ci-dessous représente une fonction $k$ (qui n\'est pas une fonction rationnelle). Lis ses limites en $-\\infty$ et en $+\\infty$.',
        steps: [
          { tag: 'à gauche — la courbe s\'aplatit sur y=−1', text: '$\\displaystyle\\lim_{x \\to -\\infty} k(x) = -1$' },
          { tag: 'à droite — la courbe s\'aplatit sur y=3', text: '$\\displaystyle\\lim_{x \\to +\\infty} k(x) = 3$' },
        ],
        result: {
          tag: 'conclusion',
          text:
            'Deux asymptotes horizontales **différentes** : $y=-1$ en $-\\infty$ et $y=3$ en $+\\infty$. ' +
            'Une fonction rationnelle ne fait jamais ça : ses limites finies en $-\\infty$ et en ' +
            '$+\\infty$ sont égales. D\'autres fonctions, oui : lis toujours les deux côtés séparément.',
        },
        illustration: {
          kind: 'curvePlot',
          curves: [{ fn: (x) => 1 + (2 * x) / Math.sqrt(x * x + 1), tone: 'accent' }],
          xMin: -10,
          xMax: 10,
          xTicks: [],
          fixedYRange: { min: -2, max: 4 },
          horizontalAsymptotes: [
            { y: -1, label: 'y=−1 (en −∞)' },
            { y: 3, label: 'y=3 (en +∞)' },
          ],
          xAxisLabel: 'x',
          yAxisLabel: 'k(x)',
          caption: 'la courbe rejoint $y=-1$ à gauche et $y=3$ à droite : deux asymptotes horizontales différentes',
        },
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — une fonction rationnelle a la même limite finie en −∞ et en +∞',
        blocks: [
          {
            kind: 'para',
            text:
              'Prends une fonction rationnelle $f(x)=\\dfrac{N(x)}{D(x)}$ telle que ' +
              '$\\displaystyle\\lim_{x \\to +\\infty} f(x) = L$, avec $L$ un nombre réel. On veut montrer ' +
              'que $\\displaystyle\\lim_{x \\to -\\infty} f(x) = L$ aussi.',
          },
          {
            kind: 'para',
            text:
              '**1.** Si le degré de $N$ dépassait celui de $D$, la limite en $+\\infty$ serait infinie ' +
              '(comparaison des degrés, point [[#rationnelles-infini]]). Comme $L$ est fini, $\\deg N \\leq \\deg D$. Appelle $n$ ' +
              'le degré de $D$.',
          },
          {
            kind: 'para',
            text:
              '**2.** Écris $D(x) = q_nx^n+q_{n-1}x^{n-1}+\\ldots+q_0$ avec $q_n\\neq 0$. Écris aussi ' +
              '$N(x) = p_nx^n+p_{n-1}x^{n-1}+\\ldots+p_0$, où $p_n$ vaut $0$ si $\\deg N<n$.',
          },
          {
            kind: 'para',
            text:
              '**3.** Mets $x^n$ en évidence en haut et en bas, puis simplifie par $x^n$ ($x\\neq 0$) : ' +
              '$f(x) = \\dfrac{p_n+\\frac{p_{n-1}}{x}+\\ldots+\\frac{p_0}{x^n}}{q_n+\\frac{q_{n-1}}{x}+\\ldots+\\frac{q_0}{x^n}}$.',
          },
          {
            kind: 'para',
            text:
              '**4.** Chaque terme $\\dfrac{p_k}{x^{n-k}}$ ou $\\dfrac{q_k}{x^{n-k}}$ (avec $k<n$) est une ' +
              'constante multipliée par une puissance de $\\dfrac{1}{x}$. Or $\\dfrac{1}{x} \\to 0$ aussi bien ' +
              'quand $x \\to +\\infty$ que quand $x \\to -\\infty$. Tous ces termes tendent donc vers $0$, des ' +
              'deux côtés : $f(x) \\to \\dfrac{p_n}{q_n}$ en $+\\infty$ **et** en $-\\infty$.',
          },
          {
            kind: 'para',
            text:
              '**5.** En $+\\infty$, cette limite vaut $L$ : c\'est l\'hypothèse de départ. Donc ' +
              '$L = \\dfrac{p_n}{q_n}$, et la limite en $-\\infty$ est le même nombre $\\dfrac{p_n}{q_n} = L$.',
          },
          {
            kind: 'para',
            text:
              '**Conclusion.** Une fonction rationnelle n\'a jamais deux asymptotes horizontales ' +
              'différentes. Sa limite finie est la même des deux côtés. Elle vaut $0$ si $\\deg N<\\deg D$, et le ' +
              'rapport des coefficients dominants si les degrés sont égaux. La fonction $k$ ci-dessus, ' +
              'avec sa racine carrée, n\'est pas rationnelle : la preuve ne s\'applique pas à elle.',
          },
        ],
      },
      {
        kind: 'exemple',
        badge: 'lecture — une asymptote verticale, un saut et deux asymptotes différentes',
        formula:
          'Le graphique ci-dessous représente une fonction $g$. Lis ses limites en $x=-2$, en $x=1$, en $-\\infty$ ' +
          'et en $+\\infty$. Quelles sont ses asymptotes ?',
        steps: [
          {
            tag: 'en x=−2 — la courbe monte des deux côtés',
            text: '$\\displaystyle\\lim_{x \\to -2^-} g(x) = +\\infty$ et $\\displaystyle\\lim_{x \\to -2^+} g(x) = +\\infty$ : asymptote verticale $x=-2$, avec le même signe des deux côtés.',
          },
          {
            tag: 'en x=1 — deux limites finies différentes',
            text: 'À gauche, la courbe arrive sur le point plein $(1\\,;-2)$ : $\\displaystyle\\lim_{x \\to 1^-} g(x) = -2 = g(1)$. À droite, elle part du point vide $(1\\,;1)$ : $\\displaystyle\\lim_{x \\to 1^+} g(x) = 1$.',
          },
          {
            tag: 'en x=1 — un saut, pas une asymptote',
            text: 'Les deux limites sont différentes : $g$ n\'a pas de limite en 1. Mais rien ne part vers l\'infini : $x=1$ n\'est **pas** une asymptote.',
          },
          { tag: 'à gauche — la courbe s\'aplatit sur y=−3', text: '$\\displaystyle\\lim_{x \\to -\\infty} g(x) = -3$ : asymptote horizontale $y=-3$ en $-\\infty$' },
          { tag: 'à droite — la courbe longe une droite penchée', text: '$\\displaystyle\\lim_{x \\to +\\infty} g(x) = +\\infty$, et la courbe suit la droite $y=x-1$ : asymptote oblique en $+\\infty$' },
        ],
        result: {
          tag: 'conclusion',
          text:
            '$x=-2$ est la seule asymptote verticale. En $x=1$, il y a un saut : pas de limite, pas d\'asymptote. ' +
            'À gauche, asymptote horizontale $y=-3$ ; à droite, asymptote oblique $y=x-1$.',
        },
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: (x) => -3 + 9 / ((x + 2) * (x + 2)), tone: 'accent', xMin: -8, xMax: -2.3 },
            { fn: (x) => -3 + 9 / ((x + 2) * (x + 2)), tone: 'accent', xMin: -1.7, xMax: 1 },
            { fn: (x) => x - 1 + 1 / x, tone: 'accent', xMin: 1, xMax: 7 },
          ],
          xMin: -8,
          xMax: 7,
          xTicks: [-2, 1],
          fixedYRange: { min: -4, max: 7 },
          verticalAsymptotes: [{ x: -2 }],
          obliqueAsymptotes: [
            { a: 0, b: -3, to: -2 },
            { a: 1, b: -1, label: 'y=x−1', from: 1 },
          ],
          points: [
            { x: 1, y: -2, label: '(1;−2)', tone: 'accent', style: 'filled', labelPos: 'right' },
            { x: 1, y: 1, label: '(1;1)', tone: 'accent', style: 'open', labelPos: 'above' },
          ],
          textLabels: [{ x: -7.8, y: -3.6, text: 'y=−3 (en −∞)', tone: 'good', anchor: 'start' }],
          xAxisLabel: 'x',
          yAxisLabel: 'g(x)',
          caption:
            'En $x=-2$, la courbe monte des deux côtés. En $x=1$, elle saute du point plein $(1\\,;-2)$ au point vide ' +
            '$(1\\,;1)$ : un saut, sans asymptote',
        },
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — six fonctions, six ensembles d\'asymptotes',
        blocks: [
          {
            kind: 'para',
            text:
              'Voici six fonctions : $f_1(x)=\\dfrac{2x+3}{x^2+4}$, $f_2(x)=\\dfrac{3}{x^2-4}$, $f_3(x)=1+\\dfrac{\\cos 3x}{x}$, ' +
              '$f_4(x)=\\dfrac{x^3+x^2+x-1}{x}$, $f_5(x)=\\dfrac{x^3-x^2+5x-1}{x^2+1}$ et $f_6(x)=\\dfrac{x^2-3x+4}{x-1}$. ' +
              'Pour associer chacune à son graphique, cherche d\'abord ses asymptotes.',
          },
          {
            kind: 'featureTable',
            caption: 'Les asymptotes des six fonctions',
            headers: ['fonction', 'asymptotes verticales', 'en −∞ et en +∞'],
            rows: [
              ['$f_1$', 'aucune : $x^2+4>0$', '$y=0$ : le degré du haut est plus petit'],
              ['$f_2$', '$x=-2$ et $x=2$', '$y=0$'],
              ['$f_3$', '$x=0$', '$y=1$, car $\\dfrac{\\cos 3x}{x} \\to 0$'],
              ['$f_4$', '$x=0$', 'aucune : $f_4(x)=x^2+x+1-\\dfrac{1}{x}$'],
              ['$f_5$', 'aucune : $x^2+1>0$', '$y=x-1$, car $f_5(x)=x-1+\\dfrac{4x}{x^2+1}$'],
              ['$f_6$', '$x=1$', '$y=x-2$, car $f_6(x)=x-2+\\dfrac{2}{x-1}$'],
            ],
          },
          {
            kind: 'para',
            text:
              '**Six réponses différentes.** Chaque graphique se reconnaît donc à ses asymptotes, sans tracer point par point. ' +
              'Pour $f_4$, le quotient $x^2+x+1$ n\'est pas une droite : la courbe part vers l\'infini comme une parabole.',
          },
          {
            kind: 'para',
            text:
              '**Le cas de** $f_3$ ($x$ en radians). Le nombre $\\cos 3x$ reste entre $-1$ et 1. Divisé par un $x$ qui part ' +
              'vers $\\pm\\infty$, il tend vers 0 (théorème du sandwich, point [[#sandwich-comparaison]]). La courbe oscille autour de $y=1$ et la recoupe ' +
              '**une infinité de fois**. Elle s\'en rapproche quand même aux extrémités : $y=1$ est bien une asymptote.',
          },
          {
            kind: 'illustration',
            illustration: {
              kind: 'curvePlot',
              curves: [
                { fn: (x) => 1 + Math.cos(3 * x) / x, tone: 'accent', xMin: -10, xMax: -0.1 },
                { fn: (x) => 1 + Math.cos(3 * x) / x, tone: 'accent', xMin: 0.1, xMax: 10 },
              ],
              xMin: -10,
              xMax: 10,
              xTicks: [],
              fixedYRange: { min: -3, max: 5 },
              verticalAsymptotes: [{ x: 0 }],
              horizontalAsymptotes: [{ y: 1, label: 'y=1' }],
              xAxisLabel: 'x',
              yAxisLabel: 'f₃(x)',
              caption: '$f_3(x)=1+\\dfrac{\\cos 3x}{x}$ croise son asymptote $y=1$ sans fin, de plus en plus près',
            },
          },
        ],
      },
      {
        kind: 'piege',
        label: 'Les deux côtés d\'une même asymptote verticale n\'ont pas forcément le même signe',
        text:
          'Regarde si la courbe part vers le haut (⟹ +∞) ou vers le bas (⟹ −∞) le long de ' +
          'l\'asymptote verticale. Fais-le séparément à gauche et à droite ! Croire que les deux ' +
          'côtés ont toujours le même signe est une erreur fréquente. Ils sont parfois ' +
          'identiques (racine double au dénominateur). Mais ça ne se devine jamais : ça se **lit**.',
      },
      {
        kind: 'atelier',
        tag: 'cote-asymptote-widget',
        label: 'Manipule toi-même — de quel côté ça part ?',
        caption:
          'Choisis une racine simple (x − 1) ou double ((x − 1)²) au dénominateur, et le signe du ' +
          'numérateur. Approche-toi ensuite de x = 1 par la gauche ou par la droite. Les signes du ' +
          'numérateur, du dénominateur et du quotient s\'affichent en direct. Racine simple : les deux ' +
          'côtés partent en sens opposés. Racine double : du même côté.',
      },
      {
        kind: 'astuce',
        label: 'Distinguer horizontale et oblique au premier coup d\'œil',
        text:
          'Une asymptote horizontale reste **parfaitement plate** : même hauteur partout. Une ' +
          'asymptote oblique continue de monter ou de descendre régulièrement. Si la droite ' +
          'que la courbe semble suivre a une pente non nulle, ce n\'est jamais une horizontale.',
      },
      {
        kind: 'entrainement',
        title: 'Limites et asymptotes — lecture graphique',
        generatorId: '56gen56',
        description: [
          'Lis directement sur un graphique les limites près de chaque asymptote verticale, des deux côtés. Lis aussi les limites en −∞ et en +∞.',
          'Puis nomme le type et l’équation de chaque asymptote présente. Aucun calcul.',
          'Formes du manuel en plus : limite finie d’un seul côté (point vide), fonction tangente, point vide et point plein.',
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 56. Limites et asymptotes — lecture graphique »',
      },
      {
        kind: 'methode',
        label: 'Méthode — d\'un tableau de limites à une esquisse du graphique',
        items: [
          'Trace d\'abord les **asymptotes** en pointillés. Une asymptote verticale $x=a$ pour chaque limite infinie en $a$. Une asymptote horizontale $y=b$ pour chaque limite finie $b$ en $-\\infty$ ou en $+\\infty$. L\'asymptote oblique, si le tableau la donne.',
          'Pour chaque ligne du tableau, dessine un **bout de branche** (un petit morceau de courbe) au bon endroit. Juste à gauche ($x\\to a^-$) ou juste à droite ($x\\to a^+$) de la verticale : vers le haut ($+\\infty$) ou vers le bas ($-\\infty$). Tout à gauche ou tout à droite : le long de l\'horizontale.',
          'Relie les bouts de branche de chaque intervalle du domaine, **sans jamais traverser une asymptote verticale**. Puis relis chaque ligne du tableau sur ton dessin.',
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — esquisser un graphique depuis ses limites',
        blocks: [
          { kind: 'para', text: 'Une fonction $f$ définie sur $\\mathbb{R}\\setminus\\{1\\}$ vérifie : $\\lim\\limits_{x\\to-\\infty}f(x)=2$, $\\lim\\limits_{x\\to 1^-}f(x)=+\\infty$, $\\lim\\limits_{x\\to 1^+}f(x)=-\\infty$ et $\\lim\\limits_{x\\to+\\infty}f(x)=2$. Fais une esquisse (un dessin rapide) de son graphique.' },
          { kind: 'para', text: '**Asymptotes.** Les limites infinies en $1$ donnent l\'asymptote verticale $x=1$. La limite $2$ en $-\\infty$ et en $+\\infty$ donne **une seule** asymptote horizontale : $y=2$.' },
          { kind: 'para', text: '**Bouts de branche.** À gauche de $x=1$, la courbe monte le long de la verticale. À droite, elle descend le long de la verticale. Tout à gauche et tout à droite, elle longe $y=2$.' },
          { kind: 'para', text: '**Liaison.** Sur $]-\\infty\\,;1[$, la courbe part de $y=2$ et monte vers $+\\infty$. Sur $]1\\,;+\\infty[$, elle remonte de $-\\infty$ vers $y=2$. Une fonction qui convient : $f(x)=2+\\dfrac{1}{1-x}$.' },
          {
            kind: 'illustration',
            illustration: {
              kind: 'curvePlot',
              curves: [
                { fn: (x) => 2 + 1 / (1 - x), tone: 'accent', xMax: 0.93 },
                { fn: (x) => 2 + 1 / (1 - x), tone: 'accent', xMin: 1.07 },
              ],
              xMin: -6,
              xMax: 7,
              xTicks: [1],
              fixedYRange: { min: -6, max: 10 },
              verticalAsymptotes: [{ x: 1, label: 'x=1' }],
              horizontalAsymptotes: [{ y: 2, label: 'y=2' }],
              xAxisLabel: 'x',
              yAxisLabel: 'f(x)',
              caption: 'Esquisse : asymptotes $x=1$ et $y=2$, branche montante à gauche de $x=1$, descendante à droite',
            },
          },
        ],
      },
      {
        kind: 'entrainement',
        title: 'Du tableau de limites au graphique',
        generatorId: '56gen61',
        chantier: '5e-6h',
        description: [
          'Un tableau de limites est donné : choisis le seul graphique qui lui correspond parmi quatre. ' +
            'Les trois autres portent chacun une erreur classique. Écris ensuite les équations des asymptotes. ' +
            'Nouveau : une asymptote horizontale d’un côté et une asymptote oblique de l’autre.',
        ],
        whereLabel: '5e (6h) → « 61. Du tableau de limites au graphique »',
      },
      { kind: 'subheading', text: 'Des asymptotes à la fonction' },
      {
        kind: 'exemple',
        badge: 'construction inverse — une fonction à partir de ses asymptotes',
        formula:
          'Trouve une fonction rationnelle dont le graphique a l\'asymptote verticale $x=2$ et ' +
          'l\'asymptote horizontale $y=3$. Puis trouves-en une autre, avec l\'asymptote verticale $x=-1$ et ' +
          'l\'asymptote oblique $y=2x+1$.',
        steps: [
          {
            tag: 'l\'idée — asymptote + un terme qui diverge en r et s\'éteint à l\'infini',
            text: 'Le terme $\\dfrac{1}{x-r}$ part vers $\\pm\\infty$ en $x=r$ et tend vers $0$ en $\\pm\\infty$. On l\'ajoute à l\'équation de l\'asymptote voulue.',
          },
          { tag: 'premier cas — AV x=2, AH y=3', text: '$f(x) = 3+\\dfrac{1}{x-2} = \\dfrac{3x-5}{x-2}$' },
          { tag: 'vérification', text: 'numérateur en $2$ : $3\\cdot 2-5 = 1 \\neq 0$ → vraie asymptote $x=2$ ; degrés égaux, rapport $\\dfrac{3}{1}$ → $y=3$' },
          { tag: 'second cas — AV x=−1, AO y=2x+1', text: '$g(x) = 2x+1+\\dfrac{1}{x+1}$, soit $g(x) = \\dfrac{2x^2+3x+2}{x+1}$ (numérateur en $-1$ : $2-3+2 = 1 \\neq 0$)' },
        ],
        result: {
          tag: 'à retenir',
          text:
            '$f(x) = mx+p+\\dfrac{1}{x-r}$ a pour asymptotes $x=r$ et $y=mx+p$ (horizontale si ' +
            '$m=0$). La réponse n\'est pas unique : $3+\\dfrac{5}{x-2}$ convient aussi.',
        },
      },
      {
        kind: 'illustrationGroup',
        items: [
          {
            kind: 'curvePlot',
            curves: [
              { fn: (x) => 3 + 1 / (x - 2), tone: 'accent', xMin: -6, xMax: 1.9 },
              { fn: (x) => 3 + 1 / (x - 2), tone: 'accent', xMin: 2.1, xMax: 10 },
            ],
            xMin: -6,
            xMax: 10,
            xTicks: [2],
            fixedYRange: { min: -4, max: 10 },
            verticalAsymptotes: [{ x: 2, label: 'x=2' }],
            horizontalAsymptotes: [{ y: 3, label: 'y=3' }],
            xAxisLabel: 'x',
            yAxisLabel: 'f(x)',
            caption: '$f(x)=3+\\dfrac{1}{x-2}$ — asymptotes $x=2$ et $y=3$',
          },
          {
            kind: 'curvePlot',
            curves: [
              { fn: (x) => 2 * x + 1 + 1 / (x + 1), tone: 'accent', xMin: -5, xMax: -1.1 },
              { fn: (x) => 2 * x + 1 + 1 / (x + 1), tone: 'accent', xMin: -0.92, xMax: 4 },
            ],
            xMin: -5,
            xMax: 4,
            xTicks: [-1],
            fixedYRange: { min: -10, max: 10 },
            verticalAsymptotes: [{ x: -1, label: 'x=−1' }],
            obliqueAsymptotes: [{ a: 2, b: 1, label: 'y=2x+1' }],
            xAxisLabel: 'x',
            yAxisLabel: 'g(x)',
            caption: '$g(x)=2x+1+\\dfrac{1}{x+1}$ — asymptotes $x=-1$ et $y=2x+1$',
          },
        ],
      },
      {
        kind: 'methode',
        label: 'Méthode — retrouver une fonction à partir de ses asymptotes et d\'un point',
        items: [
          'Pour $f(x)=\\dfrac{ax+b}{x+d}$ : l\'asymptote verticale $x=-d$ donne $d$, car le dénominateur s\'y annule. L\'asymptote horizontale $y=a$ donne $a$ (rapport des coefficients dominants).',
          'Pour $f(x)=mx+p+\\dfrac{c}{x-r}$ : l\'asymptote oblique $y=mx+p$ donne $m$ et $p$ ; l\'asymptote verticale $x=r$ donne $r$.',
          'La dernière inconnue se trouve avec le **point** du graphe. Remplace $x$ et $f(x)$ par ses coordonnées, puis résous l\'équation du premier degré obtenue.',
          'Vérifie : la limite en la valeur exclue doit être infinie. Ici, le dénominateur n\'a qu\'un facteur : il suffit que le numérateur ne s\'y annule pas. La fonction doit aussi passer par le point.',
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — deux asymptotes et un point',
        blocks: [
          { kind: 'para', text: 'Une fonction $f(x)=\\dfrac{ax+b}{x+d}$ a pour asymptotes $x=2$ et $y=3$, et sa courbe passe par $A(0\\,;1)$. Retrouve $f(x)$.' },
          { kind: 'para', text: '**Asymptote verticale.** Le dénominateur s\'annule en $x=2$ : $2+d=0$, donc $d=-2$.' },
          { kind: 'para', text: '**Asymptote horizontale.** En $\\pm\\infty$, $f(x)\\to\\dfrac{a}{1}=a$ : donc $a=3$.' },
          { kind: 'para', text: '**Point.** $f(0)=\\dfrac{b}{-2}=1$, donc $b=-2$ et $f(x)=\\dfrac{3x-2}{x-2}$.' },
          { kind: 'para', text: '**Vérification.** En $x=2$, le numérateur vaut $3\\cdot 2-2=4\\neq 0$ : $\\lim\\limits_{x\\to 2^+}f(x)=+\\infty$, l\'asymptote verticale est bien $x=2$ ; et $f(0)=\\dfrac{-2}{-2}=1$.' },
          { kind: 'para', text: '**Avec une asymptote oblique.** Si $f(x)=mx+p+\\dfrac{c}{x-r}$ a pour asymptotes $y=2x-1$ et $x=1$, et passe par $(2\\,;6)$ : $m=2$, $p=-1$ et $r=1$. Puis $2\\cdot 2-1+\\dfrac{c}{1}=6$, donc $c=3$ et $f(x)=2x-1+\\dfrac{3}{x-1}$.' },
          {
            kind: 'illustration',
            illustration: {
              kind: 'curvePlot',
              curves: [
                { fn: (x) => (3 * x - 2) / (x - 2), tone: 'accent', xMax: 1.85 },
                { fn: (x) => (3 * x - 2) / (x - 2), tone: 'accent', xMin: 2.15 },
              ],
              xMin: -6,
              xMax: 8,
              xTicks: [2],
              fixedYRange: { min: -6, max: 12 },
              verticalAsymptotes: [{ x: 2, label: 'x=2' }],
              horizontalAsymptotes: [{ y: 3, label: 'y=3' }],
              points: [{ x: 0, y: 1, label: 'A', tone: 'good' }],
              xAxisLabel: 'x',
              yAxisLabel: 'f(x)',
              caption: '$f(x)=\\dfrac{3x-2}{x-2}$ : asymptotes $x=2$ et $y=3$, courbe passant par $A(0\\,;1)$',
            },
          },
        ],
      },
      {
        kind: 'exemple',
        badge: 'construction inverse — deux asymptotes verticales',
        formula:
          'Invente une fonction dont les asymptotes sont $x=-1$, $x=2$ et $y=2$. Invente ensuite une fonction ' +
          'avec l\'asymptote verticale $x=-2$, l\'asymptote horizontale $y=2$ et $\\lim\\limits_{x \\to 2} f(x)=+\\infty$.',
        steps: [
          {
            tag: 'l\'idée — un terme qui part vers l\'infini en −1 et en 2',
            text: '$\\dfrac{1}{(x+1)(x-2)}$ part vers $\\pm\\infty$ en $-1$ et en 2, et tend vers 0 en $\\pm\\infty$. On l\'ajoute à 2.',
          },
          {
            tag: 'premier cas',
            text: '$f(x) = 2+\\dfrac{1}{(x+1)(x-2)}$, soit $f(x) = \\dfrac{2x^2-2x-3}{x^2-x-2}$. Le numérateur vaut 1 en $-1$ et en 2 : jamais 0, donc deux vraies asymptotes verticales.',
          },
          {
            tag: 'second cas — lire la donnée cachée',
            text: '$\\lim\\limits_{x \\to 2} f(x)=+\\infty$ : la droite $x=2$ est **aussi** une asymptote verticale. L\'énoncé ne le dit pas, mais c\'est imposé.',
          },
          {
            tag: 'second cas — un carré pour le même signe des deux côtés',
            text: '$g(x) = 2+\\dfrac{1}{x+2}+\\dfrac{1}{(x-2)^2}$. En 2, le carré est positif des deux côtés : $+\\infty$ à gauche et à droite. En $-2$ : asymptote verticale. En $\\pm\\infty$ : $g(x) \\to 2$.',
          },
        ],
        result: {
          tag: 'à retenir',
          text:
            'Une limite infinie en $a$ donne toujours une asymptote verticale $x=a$. Avant de construire, relis les ' +
            'données : elles doivent être cohérentes, et certaines en cachent d\'autres.',
        },
      },
      {
        kind: 'entrainement',
        title: 'Retrouver une fonction à partir de ses asymptotes',
        generatorId: '56gen62',
        chantier: '5e-6h',
        description: [
          'La forme de f est donnée, avec ses asymptotes et un point du graphe, ou avec un graphique complet. ' +
            'Traduis chaque asymptote, utilise le point, écris f(x), puis vérifie l’asymptote verticale par une limite. ' +
            'Formes : (ax + b) ⁄ (x + d), mx + p + c ⁄ (x − r), et une forme à deux asymptotes verticales.',
        ],
        whereLabel: '5e (6h) → « 62. Retrouver une fonction à partir de ses asymptotes »',
      },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════════════════════
  // Point 15 — point 4 de la 4h « Limites en contexte » COPIÉ (carte 5gen23 → 56gen63) + contextes du manuel
  // (exercices 25 à 29 p. 176–179). Décision du professeur (04/12/2026) : « En contexte » et « Étude complète » sont
  // deux points distincts, 15 (`contexte-etude`) et 16 (`etude-fonction`, ci-dessous).
  // Forme b + a ⁄ (x + d) (d = décalage, comme (ax + b) ⁄ (x + d) au point 14 ; la 4h écrit x + p) : le p du chapitre
  // est celui de y = mx + p (décision du professeur, 04/12/2026). Atelier : `plancher-plafond-d-widget` (curseur « Décalage d »).
  {
    id: 'contexte-etude',
    number: 15,
    title: 'Limites en contexte',
    kicker: 'saturation, plancher, plafond, long terme ; un modèle doit garder un sens ; la calculatrice peut se tromper',
    titreCourt: 'En contexte',
    partie: 'Asymptotes',
    essentiel: [
      'Le comportement à long terme d\'un modèle se lit comme une limite en $+\\infty$.',
      '$f(x)=\\dfrac{bx+q}{x+d}$ s\'écrit $f(x)=b+\\dfrac{a}{x+d}$ : asymptote $y=b$. Avec $d>0$, si $a>0$, f descend vers b (un plancher) ; si $a<0$, elle monte vers b (un plafond).',
      'Vérifie que l\'asymptote a un sens dans le contexte : une production ou un temps négatif n\'en a pas.',
    ],
    enTroisPhrases: [
      'Dans un problème, la limite en $+\\infty$ dit ce qui se passe à long terme.',
      '$f(x)=\\dfrac{bx+q}{x+d}$ s\'écrit $f(x)=b+\\dfrac{a}{x+d}$ : son asymptote est $y=b$.',
      'Vérifie que l\'asymptote a un sens : un temps négatif n\'en a pas.',
    ],
    cartes: [
      { question: '$C_u(x) = 8 + \\dfrac{240}{x}$ : coût unitaire à long terme ?', reponse: '8 € : un plancher jamais atteint, car $\\dfrac{240}{x} > 0$.' },
      { question: '$P(x) = \\dfrac{5x+13}{x+2}$ : la population monte-t-elle ou descend-elle ?', reponse: '$P(x) = 5 + \\dfrac{3}{x+2}$, avec $3 > 0$ : elle descend vers 5 milliers.' },
      { question: 'Prix d\'une page $P(n) = 0{,}03+\\dfrac{1{,}35}{n}$ : asymptotes et sens ?', reponse: '$y = 0{,}03$ : le prix d\'une page descend vers 0,03 €. L\'asymptote $n = 0$ n\'a pas de sens : $n \\geq 1$.' },
      { question: '$N(x) = 2x+15-\\dfrac{8}{x+2}$ centaines d\'abonnés : évolution à long terme ?', reponse: 'Asymptote $y = 2x+15$ : environ 2 centaines d\'abonnés de plus par mois, la pente.' },
    ],
    blocks: [
      { kind: 'video', title: 'Limites et asymptotes en contexte : le coût unitaire', youtubeId: 'A58J7zT6au0' },
      {
        kind: 'para',
        text:
          'Beaucoup de situations concrètes se modélisent par une fonction rationnelle (une fraction ' +
          'de deux polynômes). Par exemple : un coût de production, la concentration d\'une solution, ' +
          'l\'évolution d\'une population. Modéliser, c\'est décrire une situation réelle par une ' +
          'fonction. Le comportement à long terme (après très longtemps) se lit alors comme une limite en +∞.',
      },
      {
        kind: 'exemple',
        badge: 'coût unitaire — une asymptote horizontale comme valeur plancher',
        formula:
          'Une entreprise a un coût fixe de 240 € (matériel, location), à répartir sur x ' +
          'unités produites. Elle a aussi un coût variable de 8 € par unité. Le coût unitaire ' +
          '(le coût d\'une seule unité, en €) s\'écrit $C_u(x) = 8 + \\dfrac{240}{x}$, pour x≥1. Que devient ce coût unitaire ' +
          'quand la production augmente fortement ?',
        steps: [
          {
            tag: 'quelques valeurs, pour observer la tendance',
            text: '$C_u(100) = 8+2{,}4 = 10{,}4$ € ; $C_u(1000) = 8+0{,}24 = 8{,}24$ € ; $C_u(10\\,000) = 8+0{,}024 = 8{,}024$ €',
          },
          { tag: 'limite en +∞ — le terme 240⁄x tend vers 0', text: '$\\displaystyle\\lim_{x \\to +\\infty} C_u(x) = 8 + 0 = 8$' },
        ],
        result: {
          tag: 'interprétation',
          text:
            'Plus la production augmente, plus le coût unitaire se rapproche de 8 €. ' +
            '**Mais** il ne descend jamais en dessous : $240/x$ reste plus grand que 0 pour tout ' +
            'x≥1. L\'asymptote horizontale y=8 est donc un plancher, jamais atteint.',
        },
        illustration: {
          kind: 'curvePlot',
          curves: [{ fn: (x) => 8 + 240 / x, tone: 'accent' }],
          xMin: 5,
          xMax: 120,
          xTicks: [10, 100],
          fixedYRange: { min: 6, max: 56 },
          horizontalAsymptotes: [{ y: 8, label: 'y=8' }],
          points: [
            { x: 10, y: 32, label: 'Cᵤ(10)=32 €', tone: 'accent', labelPos: 'right' },
            { x: 100, y: 10.4, label: 'Cᵤ(100)=10,4 €', tone: 'accent', labelPos: 'above' },
          ],
          xAxisLabel: 'x (unités)',
          yAxisLabel: 'Cᵤ(x) (€)',
          caption:
            '$C_u(x)=8+\\dfrac{240}{x}$ : le coût unitaire diminue. Plus la production augmente, plus ' +
            'il se rapproche de 8 €, sans jamais l\'atteindre',
        },
      },
      {
        kind: 'methode',
        label: 'Méthode — écrire f(x) = b + a / (x + d) par division euclidienne',
        items: [
          'Une fonction de la forme $f(x)=\\dfrac{bx+q}{x+d}$ se réécrit en divisant $bx+q$ par ' +
            '$x+d$. Le quotient est $b$, le reste est $a=q-bd$. Donc $f(x)=b+\\dfrac{a}{x+d}$.',
          'La **limite à long terme** se lit tout de suite : $\\dfrac{a}{x+d} \\to 0$, donc ' +
            '$\\displaystyle\\lim_{x \\to +\\infty} f(x)=b$. C\'est l\'asymptote horizontale $y=b$.',
          'Le **sens** aussi (avec $d>0$) : $f(0)-b=\\dfrac{a}{d}$ a le signe de $a$. Si $a>0$, ' +
            '$f$ part au-dessus de $b$ et descend vers $b$ : c\'est une régression (une baisse). Si $a<0$, ' +
            '$f$ part en dessous et monte vers $b$ : c\'est une croissance. C\'est le signe de $a$, pas une ' +
            'intuition, qui décide.',
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — le signe de a décide du sens',
        blocks: [
          {
            kind: 'para',
            text:
              'Prends $f(x)=b+\\dfrac{a}{x+d}$, avec $a>0$ et $d>0$. On veut montrer deux choses. ' +
              'D\'abord, $f$ est décroissante sur $[0\\,;+\\infty[$ : quand x augmente, f(x) diminue. ' +
              'Ensuite, sa courbe ne coupe jamais la droite $y=b$.',
          },
          {
            kind: 'para',
            text:
              '**1.** Prends deux nombres $x_1$ et $x_2$ avec $0\\leq x_1<x_2$. Ajoute $d$ partout : ' +
              '$d\\leq x_1+d<x_2+d$. Comme $d>0$, les deux nombres $x_1+d$ et $x_2+d$ sont positifs, jamais nuls.',
          },
          {
            kind: 'para',
            text:
              '**2.** La fonction inverse (x ↦ 1/x), vue en 4e, est décroissante sur $]0\\,;+\\infty[$. Entre deux ' +
              'nombres positifs, le plus grand a le plus petit inverse. Donc ' +
              '$\\dfrac{1}{x_1+d} > \\dfrac{1}{x_2+d}$.',
          },
          {
            kind: 'para',
            text:
              '**3.** Multiplie par $a>0$ (le sens ne change pas), puis ajoute $b$ : ' +
              '$b+\\dfrac{a}{x_1+d} > b+\\dfrac{a}{x_2+d}$, autrement dit $f(x_1) > f(x_2)$. ' +
              'Un $x$ plus grand donne une image (une valeur de f) plus petite : $f$ est décroissante sur $[0\\,;+\\infty[$.',
          },
          {
            kind: 'para',
            text:
              '**4.** Si la courbe coupait $y=b$, on aurait $f(x)=b$, soit $\\dfrac{a}{x+d}=0$. Une ' +
              'fraction n\'est nulle que si son numérateur est nul : il faudrait $a=0$, ce qui est faux. ' +
              'Mieux : $f(x)-b = \\dfrac{a}{x+d} > 0$ pour tout $x\\geq 0$, car c\'est le quotient de deux positifs. ' +
              'La courbe reste toujours au-dessus de $y=b$, sans jamais la toucher.',
          },
          {
            kind: 'para',
            text:
              '**Conclusion.** Avec $a>0$, $f$ descend vers $b$ sans jamais l\'atteindre : $y=b$ est un ' +
              'plancher. Avec $a<0$, l\'étape 3 change de sens, car on multiplie par un négatif. Alors $f$ est ' +
              'croissante (elle monte), toujours en dessous de $y=b$ : c\'est un plafond.',
          },
        ],
      },
      {
        kind: 'exemple',
        badge: 'population — régression vers une valeur à long terme',
        formula:
          'Une ville compte $P(x)=\\dfrac{5x+13}{x+2}$ milliers d\'habitants, $x$ années après ' +
          'un recensement (un comptage des habitants). Que devient sa population à long terme ? ' +
          'Augmente-t-elle ou diminue-t-elle ?',
        steps: [
          { tag: 'division euclidienne de 5x+13 par x+2', text: '$5x+13 = 5(x+2)+3$, donc $P(x) = 5+\\dfrac{3}{x+2}$' },
          { tag: 'limite à long terme', text: '$\\displaystyle\\lim_{x \\to +\\infty} P(x) = 5+0 = 5$' },
          { tag: 'sens — a=3 > 0 (et d=2 > 0)', text: '$P(0) = 5+\\dfrac{3}{2} = 6{,}5 > 5$ : la population part au-dessus de 5 et descend vers 5.' },
        ],
        result: {
          tag: 'interprétation',
          text: 'Régression : la population part de 6 500 habitants et se rapproche de 5 000 habitants (asymptote horizontale $y=5$).',
        },
        illustration: {
          kind: 'curvePlot',
          curves: [{ fn: (x) => 5 + 3 / (x + 2), tone: 'accent' }],
          xMin: 0,
          xMax: 30,
          xTicks: [10, 20, 30],
          fixedYRange: { min: 4, max: 7 },
          horizontalAsymptotes: [{ y: 5, label: 'y=5' }],
          points: [{ x: 0, y: 6.5, label: 'P(0)=6,5', tone: 'accent', labelPos: 'right' }],
          xAxisLabel: 'x (années)',
          yAxisLabel: 'P(x) (milliers)',
          caption: '$P(x)=5+\\dfrac{3}{x+2}$ — la population descend vers 5 000 habitants',
        },
      },
      {
        kind: 'exemple',
        badge: 'eau salée — la concentration tend vers celle de la solution ajoutée',
        formula:
          'Une cuve contient 100 L d\'eau pure. On y verse 5 L d\'eau salée par minute, à ' +
          '30 g de sel par litre. Après t minutes, le volume vaut $V(t)=100+5t$ litres. La ' +
          'masse de sel vaut $Q(t)=30\\cdot 5t=150t$ grammes. Vers quelle concentration (masse de sel ' +
          'par litre) tend le mélange ?',
        steps: [
          { tag: 'concentration = masse ÷ volume', text: '$C(t) = \\dfrac{Q(t)}{V(t)} = \\dfrac{150t}{100+5t}$ (en g/L)' },
          { tag: 'limite — degrés égaux, rapport des coefficients dominants', text: '$\\displaystyle\\lim_{t \\to +\\infty} C(t) = \\dfrac{150}{5} = 30$' },
          { tag: 'division euclidienne — le sens', text: '$150t = 30(5t+100) - 3000$, donc $C(t) = 30 - \\dfrac{3000}{100+5t}$ : toujours en dessous de 30, et de plus en plus proche' },
        ],
        result: {
          tag: 'interprétation',
          text:
            'La concentration monte vers 30 g/L, celle de l\'eau salée ajoutée. À long terme, ' +
            'le volume versé ($5t$) devient très grand par rapport aux 100 L du départ. C\'est un plafond ($y=30$).',
        },
        illustration: {
          kind: 'curvePlot',
          curves: [{ fn: (t) => (150 * t) / (100 + 5 * t), tone: 'accent' }],
          xMin: 0,
          xMax: 200,
          xTicks: [50, 100, 150, 200],
          fixedYRange: { min: 0, max: 34 },
          horizontalAsymptotes: [{ y: 30, label: 'y=30' }],
          xAxisLabel: 't (min)',
          yAxisLabel: 'C(t) (g/L)',
          caption: '$C(t)=\\dfrac{150t}{100+5t}$ — la concentration monte vers 30 g/L',
        },
      },
      {
        kind: 'atelier',
        tag: 'cuve-eau-salee-widget',
        label: 'Manipule toi-même — la cuve d\'eau salée',
        caption:
          'Change le volume de départ, le débit (les litres versés par minute) et la concentration de ' +
          'l\'eau ajoutée. Le plafond de la concentration ne dépend que de la concentration ajoutée. Le ' +
          'volume et le débit changent seulement la vitesse à laquelle on s\'en approche : le temps pour ' +
          'atteindre 90 % du plafond.',
      },
      {
        kind: 'exemple',
        badge: 'club — une asymptote oblique en contexte',
        formula:
          'Un club compte $N(x)=2x+15-\\dfrac{8}{x+2}$ centaines d\'abonnés, $x$ mois après son ' +
          'ouverture. Comment évolue le nombre d\'abonnés à long terme ?',
        steps: [
          { tag: 'le terme en 8 / (x+2) tend vers 0', text: '$N(x)-(2x+15) = -\\dfrac{8}{x+2}$, qui tend vers 0 en $+\\infty$' },
          { tag: 'asymptote oblique', text: '$y = 2x+15$ — la courbe reste juste en dessous, car $-\\dfrac{8}{x+2} < 0$' },
          { tag: 'une valeur — après 12 mois', text: '$N(12) = 24+15-\\dfrac{8}{14} \\approx 38{,}43$, soit environ 3 843 abonnés' },
        ],
        result: {
          tag: 'interprétation',
          text: 'À long terme, le club gagne environ 2 centaines d\'abonnés par mois : c\'est la pente de l\'asymptote oblique.',
        },
        illustration: {
          kind: 'curvePlot',
          curves: [{ fn: (x) => 2 * x + 15 - 8 / (x + 2), tone: 'accent' }],
          xMin: 0,
          xMax: 20,
          xTicks: [5, 10, 15, 20],
          fixedYRange: { min: 0, max: 60 },
          obliqueAsymptotes: [{ a: 2, b: 15, label: 'y=2x+15' }],
          xAxisLabel: 'x (mois)',
          yAxisLabel: 'N(x) (centaines)',
          caption: '$N(x)=2x+15-\\dfrac{8}{x+2}$ — la courbe longe la droite $y=2x+15$ par en dessous',
        },
      },
      {
        kind: 'attention',
        label: 'Vérifier que l\'asymptote a un sens dans le contexte',
        text:
          'Une limite calculée peut tomber en dehors des valeurs possibles dans le ' +
          'problème : une production négative, un temps négatif… Avant d\'interpréter une ' +
          'asymptote en contexte, vérifie toujours qu\'elle correspond à des valeurs de x ' +
          'possibles dans la situation réelle. Dans l\'exemple du coût unitaire, on produit au moins ' +
          'une unité (x≥1). La limite en +∞ garde tout son sens. La fonction n\'a simplement aucun intérêt pour x<1.',
      },
      {
        kind: 'astuce',
        label: 'Une asymptote horizontale en contexte = un plancher ou un plafond',
        text:
          'Le phénomène peut descendre vers cette valeur : c\'est un **plancher**, comme le coût unitaire. ' +
          'Il peut aussi monter vers elle : c\'est un **plafond**, comme la concentration de l\'eau salée. ' +
          'Dans les deux cas, la limite donne la valeur théorique à long terme. Dans ces modèles, aucun ' +
          'x ne l\'atteint, aussi grand soit-il. Le terme en $1/x$ (ou en $1/(x+d)$) ne s\'annule jamais.',
      },
      {
        kind: 'atelier',
        tag: 'plancher-plafond-d-widget',
        label: 'Manipule toi-même — plancher ou plafond, jamais atteint',
        caption:
          'Mode plancher : règle le coût fixe F et le coût variable $v$ ($F = 240$, $v = 8$ : l\'exemple du ' +
          'coût unitaire). Mode plafond : $b + \\dfrac{a}{x + d}$ avec $a < 0$ (la population qui monte). Déplace x. ' +
          'L\'écart à l\'asymptote ne devient jamais nul, aussi grand que x devienne.',
      },
      { kind: 'subheading', text: 'D\'autres situations à long terme' },
      {
        kind: 'astuce',
        label: 'Prévoir la concentration sans calcul',
        text:
          'Une citerne contient 150 L d\'eau de pluie. On y verse 20 L d\'eau salée par minute, à 10 g de sel par litre. ' +
          'Après $t$ minutes, il y a $200t$ grammes de sel dans $150+20t$ litres : $C(t)=\\dfrac{200t}{150+20t}$. ' +
          'Degrés égaux : $C(t) \\to \\dfrac{200}{20} = 10$ g/L. On pouvait le prévoir. À long terme, presque toute ' +
          'l\'eau vient de l\'eau salée ajoutée : le mélange prend sa concentration.',
      },
      {
        kind: 'exemple',
        badge: 'prix de revient — une asymptote verticale sans intérêt dans le contexte',
        formula:
          'Le service de photocopies demande 0,03 € par page et 1,35 € pour la reliure d\'un syllabus. ' +
          'Exprime le coût d\'un syllabus de $n$ pages, puis le prix de revient d\'une page. Que deviennent ses asymptotes dans ce contexte ?',
        steps: [
          { tag: 'coût d\'un syllabus de n pages', text: '$C(n) = 0{,}03n+1{,}35$ (en €)' },
          { tag: 'prix de revient d\'une page = coût ÷ nombre de pages', text: '$P(n) = \\dfrac{0{,}03n+1{,}35}{n} = 0{,}03+\\dfrac{1{,}35}{n}$' },
          { tag: 'limite en +∞ — asymptote horizontale', text: '$\\displaystyle\\lim_{n \\to +\\infty} P(n) = 0{,}03+0 = 0{,}03$ : asymptote $y=0{,}03$' },
          { tag: 'asymptote verticale n = 0', text: '$\\dfrac{1{,}35}{n}$ part vers $+\\infty$ quand $n \\to 0^+$. Mais un syllabus a au moins une page : $n \\geq 1$.' },
        ],
        result: {
          tag: 'interprétation',
          text:
            'Plus le syllabus est épais, plus le prix d\'une page se rapproche de 0,03 €. La reliure se partage ' +
            'sur plus de pages : il reste le prix d\'une photocopie. L\'asymptote $n=0$ n\'a **aucun** sens ici : un syllabus de 0 page n\'existe pas.',
        },
        illustration: {
          kind: 'curvePlot',
          curves: [{ fn: (n) => 0.03 + 1.35 / n, tone: 'accent', xMin: 5, xMax: 100 }],
          xMin: 0,
          xMax: 100,
          xTicks: [10, 50, 100],
          yTicks: [0.03, 0.3],
          yTickLabels: ['0,03', '0,3'],
          fixedYRange: { min: 0, max: 0.4 },
          horizontalAsymptotes: [{ y: 0.03, label: 'y=0,03' }],
          points: [{ x: 10, y: 0.165, label: '', tone: 'accent' }],
          textLabels: [{ x: 14, y: 0.25, text: 'P(10)=0,165 €', tone: 'accent', anchor: 'start' }],
          xAxisLabel: 'n (pages)',
          yAxisLabel: 'P(n) (€)',
          caption: '$P(n)=0{,}03+\\dfrac{1{,}35}{n}$ pour $n\\geq 1$ : le prix d\'une page descend vers 0,03 €',
        },
      },
      {
        kind: 'exemple',
        badge: 'club de loisirs — combien de mois pour dépasser 1 000 membres ?',
        formula:
          'Un club compte $f(x)=\\dfrac{x}{4}+3-\\dfrac{1}{x+2}$ centaines de membres, $x$ mois après sa création. ' +
          'Combien de membres au départ, après un mois, après un an ? Quand dépasse-t-il 1 000 membres ? ' +
          'Le président dit : « à la fin, on gagne environ 25 membres par mois ». A-t-il raison ?',
        steps: [
          { tag: 'quelques valeurs', text: '$f(0) = 3-\\dfrac{1}{2} = 2{,}5$, soit 250 membres. $f(1) \\approx 2{,}917$, soit environ 292. $f(12) \\approx 5{,}929$, soit environ 593.' },
          { tag: 'dépasser 1 000 membres = f(x) > 10', text: '$f(28) \\approx 9{,}967 < 10$ et $f(29) \\approx 10{,}218 > 10$ : il faut 29 mois.' },
          { tag: 'asymptote oblique', text: '$f(x)-\\left(\\dfrac{x}{4}+3\\right) = -\\dfrac{1}{x+2}$ tend vers 0 en $+\\infty$ : asymptote $y=\\dfrac{x}{4}+3$' },
          { tag: 'pente de l\'asymptote', text: '$m=\\dfrac{1}{4}$ centaine par mois, soit 25 membres de plus chaque mois.' },
        ],
        result: {
          tag: 'interprétation',
          text:
            'Le président a raison. À long terme, la courbe suit la droite $y=\\dfrac{x}{4}+3$ : le club gagne ' +
            'environ 25 membres par mois. C\'est la pente $m$ de l\'asymptote, en centaines.',
        },
      },
      {
        kind: 'exemple',
        badge: 'parachute — retrouver la constante de freinage',
        formula:
          'Une parachutiste de 100 kg (avec son équipement) tombe en chute libre. Deux forces : son poids $mg$ ' +
          '($g=9{,}81$ m/s²) et le freinage de l\'air $kv^2$. Sa vitesse monte vers 100 m/s (voir la figure). Estime $k$.',
        steps: [
          { tag: 'au début — presque pas de freinage', text: 'La vitesse est petite, donc $kv^2$ aussi. La vitesse grandit de 9,81 m/s chaque seconde : la droite $v=9{,}81t$ part de l\'origine.' },
          { tag: 'à long terme — l\'asymptote horizontale v = 100', text: 'Le freinage grandit avec la vitesse, jusqu\'à égaler le poids. Les forces s\'équilibrent : la vitesse ne change plus.' },
          { tag: 'équilibre des forces à v = 100 m/s', text: '$kv^2 = mg$, soit $k\\cdot 100^2 = 100\\cdot 9{,}81$. Donc $k = \\dfrac{981}{10\\,000} \\approx 0{,}098$.' },
        ],
        result: {
          tag: 'interprétation',
          text:
            '$k \\approx 0{,}098$ N·s²/m². La vitesse limite est l\'asymptote horizontale : la vitesse s\'en ' +
            'rapproche sans jamais la dépasser. C\'est le parachutiste du point [[#limites-infinies]], vu par les forces.',
        },
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: (t) => 9.81 * t, tone: 'faint', xMin: 0, xMax: 11.2 },
            { fn: (t) => 100 * Math.tanh(0.0981 * t), tone: 'accent' },
          ],
          xMin: 0,
          xMax: 40,
          xTicks: [10, 20, 30, 40],
          yTicks: [50, 100],
          fixedYRange: { min: 0, max: 115 },
          horizontalAsymptotes: [{ y: 100, label: 'v=100' }],
          textLabels: [{ x: 11.8, y: 108, text: 'v=9,81t', tone: 'faint', anchor: 'start' }],
          xAxisLabel: 't (s)',
          yAxisLabel: 'v (m/s)',
          caption:
            'La vitesse part comme la droite $v=9{,}81t$ (sans freinage), puis monte vers 100 m/s sans jamais l\'atteindre',
        },
      },
      {
        kind: 'attention',
        label: 'La calculatrice peut se tromper près d\'une limite',
        text:
          'Prends $f(x)=\\dfrac{(40+x^{16})^2-1600}{x^{16}}$. En développant, $f(x)=x^{16}+80$ pour $x \\neq 0$ : la limite en 0 vaut 80. ' +
          'Pourtant, en $x=0{,}1$, la calculatrice affiche 0. Elle calcule avec 15 chiffres : $40+10^{-16}$ devient 40, et le ' +
          'numérateur devient 0. Un tableau de valeurs donne une idée, jamais une preuve : simplifie d\'abord (voir le point [[#rationnelles-reel]]).',
      },
      {
        kind: 'entrainement',
        title: 'Limites et asymptotes en contexte',
        generatorId: '56gen63',
        description: [
          'Traduis une situation concrète par une limite ou une asymptote : coût de production, eau salée, club, population. ' +
            'Écris la fonction sous une forme utile, calcule la limite, puis interprète le résultat dans le contexte.',
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 63. Limites et asymptotes en contexte »',
      },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════════════════════
  // Point 16 — NOUVEAU par découpe de l'ancien point 15 (réponse du professeur du 04/12/2026) : point 5 de la 4h
  // « Étude complète » COPIÉ sans la construction inverse, déplacée au point 14 (carte 5gen24 → 56gen64, atelier
  // `recoupement-widget` déplacés avec lui ; ici sa variante `recoupement-k-widget`, forme (x² + kx + q) ⁄ (x² + 1) : le p
  // du chapitre est celui de y = mx + p) + exercice 20 du manuel (p. 174 : deux fonctions étudiées, dont une avec une
  // racine carrée ; images de 100 et −100 estimées par les asymptotes).
  {
    id: 'etude-fonction',
    number: 16,
    title: 'Étude complète d\'une fonction',
    kicker: 'domaine, asymptotes verticales, horizontale ou oblique, limites aux bornes, recoupement ; estimer f(100) par une asymptote',
    titreCourt: 'Étude complète',
    partie: 'Asymptotes',
    essentiel: [
      'Dans l\'ordre : domaine ; pour chaque valeur exclue, teste le numérateur ; asymptotes à l\'infini ; limites à chaque borne ; recoupement ; synthèse.',
      'Un point vide n\'est **pas** une asymptote verticale. Si le numérateur s\'annule aussi, simplifie, puis calcule la limite : finie, c\'est un point vide ; infinie, c\'est une asymptote verticale.',
      'Avec une racine carrée, étudie $+\\infty$ et $-\\infty$ séparément. Loin de l\'origine, la courbe suit son asymptote : elle donne une valeur approchée de $f(100)$.',
    ],
    enTroisPhrases: [
      'On réunit tout pour trouver toutes les asymptotes d\'une fonction.',
      'Dans l\'ordre : domaine, numérateur en chaque valeur exclue, infini, limites aux bornes, synthèse.',
      'Un point vide n\'est **pas** une asymptote verticale : si le numérateur s\'annule aussi, on simplifie.',
    ],
    cartes: [
      { question: '$f(x) = \\dfrac{x^2-1}{x^2-3x+2}$ : que se passe-t-il en x = 1 ?', reponse: 'Un point vide $(1\\,;-2)$ : pour $x \\neq 1$, $f(x) = \\dfrac{x+1}{x-2}$.' },
      { question: '$f(x) = \\dfrac{x^2+x}{x^2+1}$ recoupe-t-elle son asymptote $y = 1$ ?', reponse: 'Oui : $f(x) = 1 + \\dfrac{x-1}{x^2+1}$, recoupement en $(1\\,;1)$.' },
      { question: '$f(x) = 2x-1+\\dfrac{1}{x+2}$ : valeur approchée de $f(100)$ ?', reponse: 'Environ $2\\cdot 100-1 = 199$, lu sur l\'asymptote $y = 2x-1$ (la vraie valeur : 199,0098…).' },
      { question: '$f(x)=\\sqrt{4x^2+3x}-2x+1$ : asymptotes ?', reponse: '$y = \\dfrac{7}{4}$ en $+\\infty$ ; $y = -4x+\\dfrac{1}{4}$ en $-\\infty$. Pas d\'asymptote verticale.' },
    ],
    blocks: [
      { kind: 'video', title: 'Étude complète d\'une fonction rationnelle : domaine, asymptotes, limites', youtubeId: 'j413TOzZQVM' },
      {
        kind: 'para',
        text:
          'Étudier complètement une fonction rationnelle, c\'est refaire, dans l\'ordre, **tout** ' +
          'le travail des points précédents sur une même fonction.',
      },
      {
        kind: 'methode',
        label: 'Méthode — la démarche complète, dans l\'ordre',
        items: [
          '**Domaine** — exclus les valeurs qui annulent le dénominateur.',
          'Pour chaque valeur exclue, vérifie si le numérateur s\'annule **aussi** à ce point. Si ' +
            'non, c\'est une vraie asymptote verticale. Si oui, simplifie, puis calcule la limite : ' +
            'finie, c\'est un « point vide » ; infinie, c\'est une vraie asymptote verticale.',
          'Compare les degrés du numérateur et du dénominateur. Tu sais alors ce qui se passe à ' +
            'l\'infini : asymptote horizontale, oblique, ou aucune.',
          'Calcule les limites à **chaque** borne du domaine : en chaque asymptote verticale, des ' +
            'deux côtés, et en ±∞.',
          'S\'il y a une asymptote horizontale ou oblique, cherche si la courbe la **recoupe**. Résous ' +
            '$f(x)=mx+p$ : autrement dit, « le reste de la division euclidienne vaut 0 ».',
          '**Synthétiser** : domaine, équations de toutes les asymptotes, tableau des limites.',
        ],
      },
      {
        kind: 'application',
        titre: 'Prévoir la vitesse maximale d\'une enzyme',
        illustrations: [
          {
            kind: 'curvePlot',
            curves: [{ fn: (S) => (10 * S) / (2 + S), tone: 'accent' }],
            xMin: 0,
            xMax: 30,
            xTicks: [2, 10, 20, 30],
            yTicks: [5, 10],
            fixedYRange: { min: 0, max: 12 },
            horizontalAsymptotes: [{ y: 10, label: 'v=v_{max}=10' }],
            points: [{ x: 2, y: 5, label: 'v(K)=5', tone: 'good', labelPos: 'right' }],
            xAxisLabel: 'S (mmol/L)',
            yAxisLabel: 'v (µmol/min)',
            caption:
              'Modèle de Michaelis–Menten $v(S)=\\dfrac{10S}{2+S}$ ($v_{max}=10$ µmol/min, $K=2$ mmol/L). ' +
              'La vitesse monte vers $v_{max}$ sans l\'atteindre. Pour $S=K=2$, elle vaut exactement ' +
              'la moitié : $5$ µmol/min.',
          },
        ],
        text:
          'Une **enzyme** accélère une réaction chimique dans une cellule. Plus il y a de substance à ' +
          'transformer (concentration $S$), plus la réaction va vite. Mais pas sans fin : l\'enzyme ' +
          'sature, elle ne peut pas aller plus vite. En 1913, **Leonor Michaelis** et **Maud Menten** proposent le modèle ' +
          '$v(S)=\\dfrac{v_{max}\\cdot S}{K+S}$. C\'est une vraie fonction rationnelle, et son étude complète ' +
          'suit la démarche de ce point. Domaine : $S\\geq 0$, car c\'est une concentration. La valeur exclue ' +
          '$S=-K$ est donc hors du contexte. Les degrés sont égaux : l\'asymptote horizontale est $v=v_{max}$, la vitesse ' +
          'maximale. La division euclidienne donne $v(S)=v_{max}-\\dfrac{v_{max}\\cdot K}{K+S}$. C\'est la forme ' +
          '$b+\\dfrac{a}{x+d}$ avec $a<0$ : la vitesse monte et reste toujours sous $v_{max}$. Et le sens ' +
          'concret de $K$ ? On a $v(K)=\\dfrac{v_{max}\\cdot K}{2K}=\\dfrac{v_{max}}{2}$ : c\'est la concentration qui ' +
          'donne la **demi-vitesse**. Les biochimistes mesurent quelques vitesses et en déduisent ' +
          '$v_{max}$ et $K$. Ils comparent ainsi l\'efficacité des enzymes, ou des médicaments qui les bloquent.',
        domaines: ['Biochimie', 'Chimie'],
      },
      {
        kind: 'exemple',
        badge: 'étude complète d\'une fonction rationnelle',
        formula: '$f(x) = \\dfrac{x^2-2x-3}{x-1}$. Mène l\'étude complète de f.',
        steps: [
          { tag: 'domaine — annuler le dénominateur', text: '$x-1=0 \\iff x=1$, donc domaine $= \\mathbb{R}\\setminus\\{1\\}$' },
          { tag: 'point vide ou vraie asymptote ? — évaluer le numérateur en x=1', text: 'En $x=1$, le numérateur vaut $1^2-2\\cdot 1-3=-4\\neq 0$ → $x=1$ est une **vraie** asymptote verticale, pas un point vide' },
          { tag: 'comparaison des degrés', text: 'deg(numérateur)=2, deg(dénominateur)=1, soit exactement 1 de plus → asymptote **oblique**' },
          {
            tag: 'division euclidienne — x²−2x−3 par x−1',
            text: '$x^2-2x-3 = (x-1)(x-1) - 4$, donc $f(x) = (x-1) - \\dfrac{4}{x-1}$',
          },
          { tag: 'asymptote oblique', text: '$y = x-1$' },
          {
            tag: 'limites en x=1 — signe du dénominateur de chaque côté (tableau de signes ci-dessous)',
            text:
              'Le numérateur tend vers $-4$. Le dénominateur $x-1$ est négatif à gauche de 1 et positif à ' +
              'droite. Donc $\\displaystyle\\lim_{x \\to 1^-} f(x) = \\dfrac{-4}{0^-} = +\\infty$ et ' +
              '$\\displaystyle\\lim_{x \\to 1^+} f(x) = \\dfrac{-4}{0^+} = -\\infty$. Vérification : ' +
              '$f(0{,}9) = \\dfrac{-3{,}99}{-0{,}1} = 39{,}9$ et $f(1{,}1) = \\dfrac{-3{,}99}{0{,}1} = -39{,}9$.',
          },
          {
            tag: 'limites aux bornes infinies — la courbe suit l\'asymptote',
            text: '$\\displaystyle\\lim_{x \\to -\\infty} f(x) = -\\infty$ et $\\displaystyle\\lim_{x \\to +\\infty} f(x) = +\\infty$ (le terme x−1 domine)',
          },
        ],
        result: {
          tag: 'synthèse complète',
          text:
            'Domaine : $\\mathbb{R}\\setminus\\{1\\}$. Asymptote verticale : x=1 (+∞ à gauche, −∞ à droite). ' +
            'Asymptote oblique : y=x−1. Limites aux bornes infinies : −∞ en −∞, +∞ en +∞.',
        },
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: (x) => (x * x - 2 * x - 3) / (x - 1), tone: 'accent', xMin: -4, xMax: 0.85 },
            { fn: (x) => (x * x - 2 * x - 3) / (x - 1), tone: 'accent', xMin: 1.15, xMax: 8 },
          ],
          xMin: -4,
          xMax: 8,
          xTicks: [1],
          fixedYRange: { min: -8, max: 10 },
          verticalAsymptotes: [{ x: 1, label: 'x=1' }],
          obliqueAsymptotes: [{ a: 1, b: -1, label: 'y=x−1' }],
          textLabels: [
            { x: -0.3, y: 8.8, text: '+∞', tone: 'faint', anchor: 'end' },
            { x: 1.45, y: -7, text: '−∞', tone: 'faint', anchor: 'start' },
          ],
          xAxisLabel: 'x',
          yAxisLabel: 'f(x)',
          caption: '$f(x)=\\dfrac{x^2-2x-3}{x-1}$ — asymptote verticale $x=1$ ($+\\infty$ à gauche, $-\\infty$ à droite) et asymptote oblique $y=x-1$',
        },
      },
      {
        kind: 'signTable',
        caption: 'Signe de f(x) = (x² − 2x − 3) / (x − 1) = (x + 1)(x − 3) / (x − 1) — la double barre marque la valeur exclue x = 1',
        rows: [
          {
            label: 'x',
            cells: [
              { text: '−∞', tone: 'plain' },
              { text: '', tone: 'plain' },
              { text: '−1', tone: 'plain' },
              { text: '', tone: 'plain' },
              { text: '1', tone: 'plain' },
              { text: '', tone: 'plain' },
              { text: '3', tone: 'plain' },
              { text: '', tone: 'plain' },
              { text: '+∞', tone: 'plain' },
            ],
          },
          {
            label: 'x² − 2x − 3',
            cells: [
              { text: '', tone: 'plain' },
              { text: '+', tone: 'pos' },
              { text: '0', tone: 'zero' },
              { text: '−', tone: 'neg' },
              { text: '−', tone: 'neg' },
              { text: '−', tone: 'neg' },
              { text: '0', tone: 'zero' },
              { text: '+', tone: 'pos' },
              { text: '', tone: 'plain' },
            ],
          },
          {
            label: 'x − 1',
            cells: [
              { text: '', tone: 'plain' },
              { text: '−', tone: 'neg' },
              { text: '−', tone: 'neg' },
              { text: '−', tone: 'neg' },
              { text: '0', tone: 'zero' },
              { text: '+', tone: 'pos' },
              { text: '+', tone: 'pos' },
              { text: '+', tone: 'pos' },
              { text: '', tone: 'plain' },
            ],
          },
          {
            label: 'quotient',
            cells: [
              { text: '', tone: 'plain' },
              { text: '−', tone: 'neg' },
              { text: '0', tone: 'zero' },
              { text: '+', tone: 'pos' },
              { text: '‖', tone: 'indef' },
              { text: '−', tone: 'neg' },
              { text: '0', tone: 'zero' },
              { text: '+', tone: 'pos' },
              { text: '', tone: 'plain' },
            ],
          },
        ],
      },
      {
        kind: 'exemple',
        badge: 'étude complète avec un point vide et une asymptote verticale',
        formula: '$f(x) = \\dfrac{x^2-1}{x^2-3x+2}$. Mène l\'étude complète de f.',
        steps: [
          { tag: 'domaine — factoriser le dénominateur', text: '$x^2-3x+2 = (x-1)(x-2)$ s\'annule en $1$ et en $2$ : domaine $= \\mathbb{R}\\setminus\\{1\\,;2\\}$' },
          {
            tag: 'en x=1 — le numérateur s\'annule aussi',
            text: '$1^2-1=0$ : forme $\\dfrac{0}{0}$. $x^2-1=(x-1)(x+1)$, donc pour $x\\neq 1$ : $f(x)=\\dfrac{(x-1)(x+1)}{(x-1)(x-2)}=\\dfrac{x+1}{x-2}$, et $\\displaystyle\\lim_{x \\to 1} f(x) = \\dfrac{2}{-1} = -2$ → **point vide** $(1\\,;-2)$',
          },
          {
            tag: 'en x=2 — le numérateur ne s\'annule pas',
            text: 'Numérateur $2^2-1=3\\neq 0$ : vraie asymptote verticale. Avec $\\dfrac{x+1}{x-2}$ : $\\displaystyle\\lim_{x \\to 2^-} f(x) = \\dfrac{3}{0^-} = -\\infty$ et $\\displaystyle\\lim_{x \\to 2^+} f(x) = \\dfrac{3}{0^+} = +\\infty$',
          },
          { tag: 'comparaison des degrés — degrés égaux', text: 'asymptote horizontale $y=\\dfrac{1}{1}=1$, donc $\\displaystyle\\lim_{x \\to \\pm\\infty} f(x) = 1$' },
          {
            tag: 'la courbe recoupe-t-elle y=1 ?',
            text: '$\\dfrac{x+1}{x-2} = 1+\\dfrac{3}{x-2}$ (division euclidienne) : le reste $3$ ne s\'annule jamais. Autrement dit, $x+1=x-2$ donnerait $1=-2$, impossible : jamais de recoupement',
          },
        ],
        result: {
          tag: 'synthèse complète',
          text:
            'Domaine $\\mathbb{R}\\setminus\\{1\\,;2\\}$. En $x=1$ : point vide $(1\\,;-2)$, pas d\'asymptote. ' +
            'Asymptote verticale $x=2$ ($-\\infty$ à gauche, $+\\infty$ à droite). Asymptote horizontale ' +
            '$y=1$ en $\\pm\\infty$, jamais recoupée : la courbe est au-dessus pour $x>2$ et en dessous pour $x<2$.',
        },
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: (x) => (x + 1) / (x - 2), tone: 'accent', xMin: -6, xMax: 1.6 },
            { fn: (x) => (x + 1) / (x - 2), tone: 'accent', xMin: 2.4, xMax: 8 },
          ],
          xMin: -6,
          xMax: 8,
          xTicks: [1, 2],
          fixedYRange: { min: -6, max: 8 },
          verticalAsymptotes: [{ x: 2, label: 'x=2' }],
          horizontalAsymptotes: [{ y: 1, label: 'y=1' }],
          points: [{ x: 1, y: -2, label: '', tone: 'good', style: 'open' }],
          textLabels: [{ x: 0.2, y: -4.3, text: '(1;−2)', tone: 'good', anchor: 'end' }],
          xAxisLabel: 'x',
          yAxisLabel: 'f(x)',
          caption:
            '$f(x)=\\dfrac{x^2-1}{x^2-3x+2}$ : c\'est la courbe de $\\dfrac{x+1}{x-2}$, avec un point vide en ' +
            '$(1\\,;-2)$. Elle a une asymptote verticale $x=2$ et une asymptote horizontale $y=1$, jamais traversée',
        },
      },
      {
        kind: 'attention',
        label: 'Une courbe peut croiser son asymptote horizontale ou oblique',
        text:
          'Une asymptote horizontale ou oblique décrit ce qui se passe aux **extrémités** ($x \\to \\pm\\infty$). ' +
          'Rien n\'interdit à la courbe de la traverser ailleurs, une ou plusieurs fois. Seule une ' +
          'asymptote verticale $x=a$ n\'est jamais traversée par une fonction rationnelle, puisque ' +
          '$a$ est exclu du domaine.',
      },
      {
        kind: 'exemple',
        badge: 'recoupement — la courbe croise son asymptote horizontale',
        formula: '$f(x) = \\dfrac{x^2+x}{x^2+1}$. Détermine son asymptote horizontale, puis le point où la courbe la recoupe.',
        steps: [
          { tag: 'domaine', text: '$x^2+1 > 0$ pour tout $x$ : domaine $= \\mathbb{R}$, aucune asymptote verticale' },
          { tag: 'degrés égaux — rapport des coefficients dominants', text: 'asymptote horizontale $y = \\dfrac{1}{1} = 1$' },
          { tag: 'division euclidienne — isoler le reste', text: '$x^2+x = 1\\cdot(x^2+1) + (x-1)$, donc $f(x) = 1 + \\dfrac{x-1}{x^2+1}$' },
          { tag: 'recoupement — le reste s\'annule', text: '$f(x) = 1$ quand $\\dfrac{x-1}{x^2+1} = 0$, soit $x = 1$ ; et $f(1) = 1$' },
        ],
        result: {
          tag: 'conclusion',
          text:
            'La courbe recoupe son asymptote $y=1$ au point $(1\\,;1)$. Elle est au-dessus pour $x>1$ ' +
            '(reste positif), en dessous pour $x<1$ (reste négatif). Elle s\'en rapproche quand même ' +
            'en $-\\infty$ comme en $+\\infty$.',
        },
        illustration: {
          kind: 'curvePlot',
          curves: [{ fn: (x) => (x * x + x) / (x * x + 1), tone: 'accent' }],
          xMin: -8,
          xMax: 8,
          xTicks: [1],
          fixedYRange: { min: -0.6, max: 1.6 },
          horizontalAsymptotes: [{ y: 1, label: 'y=1' }],
          points: [{ x: 1, y: 1, label: '(1;1)', tone: 'good', style: 'filled', labelPos: 'above' }],
          xAxisLabel: 'x',
          yAxisLabel: 'f(x)',
          caption: '$f(x)=\\dfrac{x^2+x}{x^2+1}$ : la courbe croise son asymptote $y=1$ en $(1\\,;1)$. Puis elle s\'en rapproche aux deux extrémités',
        },
      },
      {
        kind: 'atelier',
        tag: 'recoupement-k-widget',
        label: 'Manipule toi-même — où la courbe recoupe-t-elle son asymptote ?',
        caption:
          'Règle $k$ et $q$ dans $\\dfrac{x^2 + kx + q}{x^2 + 1}$. L\'asymptote reste $y = 1$. La courbe la recoupe ' +
          'là où le reste $\\dfrac{kx + q - 1}{x^2 + 1}$ s\'annule. Avec $k = 0$, plus aucun recoupement, ' +
          'sauf si $q = 1$ : la fonction vaut alors 1 partout.',
      },
      {
        kind: 'piege',
        label: 'Un point vide n\'est pas une asymptote verticale',
        text:
          'Si le numérateur s\'annule **aussi** à la valeur exclue, le facteur commun se simplifie. Si la ' +
          'limite devient **finie**, c\'est un simple trou dans la courbe, invisible sur un graphique à ' +
          'l\'échelle normale. Ce n\'est jamais un vrai départ vers l\'infini. Mais un facteur peut rester ' +
          'au dénominateur : $\\dfrac{x-1}{(x-1)^2} = \\dfrac{1}{x-1}$. La limite est alors infinie, et c\'est bien ' +
          'une asymptote verticale. Vérifie toujours le ' +
          'numérateur **avant** de conclure à une asymptote verticale : c\'est une étape à ne jamais sauter.',
      },
      {
        kind: 'astuce',
        label: 'Recouper le résultat par 2 méthodes indépendantes',
        text:
          'Fais comme pour l\'asymptote oblique du point [[#asymptotes-cauchy]]. La division euclidienne ' +
          '**et** les formules de Cauchy ($m=\\lim f(x)/x$, $p=\\lim\\,[f(x)-mx]$) doivent toujours donner ' +
          '**la même** droite. C\'est un bon moyen de repérer une erreur de calcul avant de conclure.',
      },
      { kind: 'subheading', text: 'Étudier, puis estimer loin de l\'origine' },
      {
        kind: 'para',
        text:
          'Une asymptote sert aussi à **calculer de tête**. Loin de l\'origine, la courbe et son asymptote ' +
          'se confondent presque. L\'équation de l\'asymptote donne donc une valeur approchée de $f(100)$ ou de $f(-100)$.',
      },
      {
        kind: 'exemple',
        badge: 'étude complète — estimer f(100) et f(−100) par l\'asymptote',
        formula:
          '$f(x)=\\dfrac{2x^2+3x-1}{x+2}$. Mène l\'étude complète de f. Donne ensuite une valeur approchée ' +
          'de $f(100)$ et de $f(-100)$.',
        steps: [
          { tag: 'domaine', text: '$x+2=0 \\iff x=-2$, donc domaine $= \\mathbb{R}\\setminus\\{-2\\}$' },
          { tag: 'point vide ou vraie asymptote ? — le numérateur en x=−2', text: '$2\\cdot(-2)^2+3\\cdot(-2)-1 = 1 \\neq 0$ → $x=-2$ est une **vraie** asymptote verticale' },
          {
            tag: 'degrés, puis division euclidienne',
            text: 'Le numérateur a un degré de plus : asymptote oblique. $2x^2+3x-1 = (x+2)(2x-1)+1$, donc $f(x) = 2x-1+\\dfrac{1}{x+2}$ : asymptote $y=2x-1$, en $-\\infty$ et en $+\\infty$.',
          },
          {
            tag: 'limites en x=−2',
            text: 'Le numérateur tend vers 1. $\\displaystyle\\lim_{x \\to -2^-} f(x) = \\dfrac{1}{0^-} = -\\infty$ et $\\displaystyle\\lim_{x \\to -2^+} f(x) = \\dfrac{1}{0^+} = +\\infty$.',
          },
          { tag: 'limites aux bornes infinies', text: '$\\displaystyle\\lim_{x \\to -\\infty} f(x) = -\\infty$ et $\\displaystyle\\lim_{x \\to +\\infty} f(x) = +\\infty$ : la courbe suit $y=2x-1$.' },
          {
            tag: 'estimer f(100) et f(−100) — on lit sur l\'asymptote',
            text: 'Loin de l\'origine, $\\dfrac{1}{x+2}$ est minuscule. Donc $f(100) \\approx 2\\cdot 100-1 = 199$ et $f(-100) \\approx -201$. Les vraies valeurs : $199{,}0098\\ldots$ et $-201{,}0102\\ldots$',
          },
        ],
        result: {
          tag: 'synthèse complète',
          text:
            'Domaine $\\mathbb{R}\\setminus\\{-2\\}$. Asymptote verticale $x=-2$ ($-\\infty$ à gauche, $+\\infty$ à droite). ' +
            'Asymptote oblique $y=2x-1$ des deux côtés. $f(100)\\approx 199$ et $f(-100)\\approx -201$.',
        },
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: (x) => (2 * x * x + 3 * x - 1) / (x + 2), tone: 'accent', xMin: -8, xMax: -2.04 },
            { fn: (x) => (2 * x * x + 3 * x - 1) / (x + 2), tone: 'accent', xMin: -1.96, xMax: 5 },
          ],
          xMin: -8,
          xMax: 5,
          xTicks: [-2],
          fixedYRange: { min: -20, max: 12 },
          verticalAsymptotes: [{ x: -2 }],
          obliqueAsymptotes: [{ a: 2, b: -1, label: 'y=2x−1' }],
          xAxisLabel: 'x',
          yAxisLabel: 'f(x)',
          caption:
            '$f(x)=2x-1+\\dfrac{1}{x+2}$ : asymptote verticale $x=-2$ et asymptote oblique $y=2x-1$. ' +
            'Plus on s\'éloigne de l\'origine, plus la courbe colle à la droite',
        },
      },
      {
        kind: 'exemple',
        badge: 'étude complète — une fonction avec une racine carrée',
        formula:
          '$f(x)=\\sqrt{4x^2+3x}-2x+1$. Mène l\'étude complète de f : domaine, asymptotes en $-\\infty$ et ' +
          'en $+\\infty$. Estime ensuite $f(100)$ et $f(-100)$.',
        steps: [
          {
            tag: 'domaine — sous la racine, positif ou nul',
            text: '$4x^2+3x = x(4x+3) \\geq 0$. Ce produit s\'annule en $-\\dfrac{3}{4}$ et en 0, et il est positif à l\'extérieur. Domaine $= \\left]-\\infty\\,;-\\dfrac{3}{4}\\right] \\cup [0\\,;+\\infty[$.',
          },
          { tag: 'asymptote verticale ?', text: 'Il n\'y a aucun dénominateur : aucune asymptote verticale (point [[#asymptotes-irrationnelles]]).' },
          {
            tag: 'en +∞ — forme ∞ − ∞, expression conjuguée',
            text: 'Pour $x>0$, avec la conjuguée, $\\sqrt{4x^2+3x}-2x$ s\'écrit $\\dfrac{3x}{\\sqrt{4x^2+3x}+2x}$. Divise par $x$ : $\\dfrac{3}{\\sqrt{4+\\frac{3}{x}}+2}$ tend vers $\\dfrac{3}{4}$. Donc $f(x) \\to \\dfrac{3}{4}+1 = \\dfrac{7}{4}$ : asymptote horizontale $y=\\dfrac{7}{4}$ en $+\\infty$.',
          },
          {
            tag: 'en −∞ — pas d\'asymptote horizontale, donc Cauchy',
            text: '$\\sqrt{4x^2+3x} \\to +\\infty$ et $-2x+1 \\to +\\infty$ : $f(x) \\to +\\infty$. Pour $x<0$, $\\sqrt{x^2} = |x| = -x$, donc $\\sqrt{4x^2+3x} = -x\\sqrt{4+\\frac{3}{x}}$. Alors $\\dfrac{f(x)}{x} = -\\sqrt{4+\\tfrac{3}{x}}-2+\\tfrac{1}{x}$ tend vers $-4$ : $m=-4$.',
          },
          {
            tag: 'p = lim (f(x) + 4x) en −∞',
            text: '$f(x)+4x = \\sqrt{4x^2+3x}+2x+1$. Avec la conjuguée, $\\sqrt{4x^2+3x}+2x$ s\'écrit $\\dfrac{3x}{\\sqrt{4x^2+3x}-2x}$. Divise par $x$ ($x<0$) : $\\dfrac{3}{-\\sqrt{4+\\frac{3}{x}}-2}$ tend vers $-\\dfrac{3}{4}$. Donc $p = -\\dfrac{3}{4}+1 = \\dfrac{1}{4}$ : asymptote oblique $y=-4x+\\dfrac{1}{4}$ en $-\\infty$.',
          },
          {
            tag: 'estimer f(100) et f(−100)',
            text: '$f(100) \\approx \\dfrac{7}{4} = 1{,}75$ (vraie valeur : $1{,}7486\\ldots$). $f(-100) \\approx 400+\\dfrac{1}{4} = 400{,}25$ (vraie valeur : $400{,}2486\\ldots$).',
          },
        ],
        result: {
          tag: 'synthèse complète',
          text:
            'Aucune asymptote verticale. À droite, asymptote horizontale $y=\\dfrac{7}{4}$ ; à gauche, asymptote ' +
            'oblique $y=-4x+\\dfrac{1}{4}$. Deux côtés, deux asymptotes différentes : c\'est le cas des racines carrées (point [[#asymptotes-irrationnelles]]).',
        },
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: (x) => Math.sqrt(Math.max(0, 4 * x * x + 3 * x)) - 2 * x + 1, tone: 'accent', xMin: -3, xMax: -0.75 },
            { fn: (x) => Math.sqrt(Math.max(0, 4 * x * x + 3 * x)) - 2 * x + 1, tone: 'accent', xMin: 0, xMax: 6 },
          ],
          xMin: -3,
          xMax: 6,
          xTicks: [1, 2],
          fixedYRange: { min: -1, max: 13 },
          obliqueAsymptotes: [
            { a: 0, b: 1.75, label: 'y=7/4 (en +∞)', from: 0 },
            { a: -4, b: 0.25, to: -0.75 },
          ],
          points: [
            { x: -0.75, y: 2.5, label: '', tone: 'accent', style: 'filled' },
            { x: 0, y: 1, label: '', tone: 'accent', style: 'filled' },
          ],
          textLabels: [{ x: -2.2, y: 12.2, text: 'y=−4x+1/4', tone: 'good', anchor: 'start' }],
          xAxisLabel: 'x',
          yAxisLabel: 'f(x)',
          caption:
            '$f(x)=\\sqrt{4x^2+3x}-2x+1$ : la courbe suit $y=-4x+\\dfrac{1}{4}$ à gauche et $y=\\dfrac{7}{4}$ à droite. ' +
            'Elle n\'existe pas entre $-\\dfrac{3}{4}$ et 0',
        },
      },
      {
        kind: 'entrainement',
        title: 'Étude complète',
        generatorId: '56gen64',
        description: [
          'Mène l’étude complète d’une fonction rationnelle : domaine, point vide ou asymptote verticale, limites de chaque côté. ' +
            'Trouve l’asymptote horizontale ou oblique y = mx + p, et le point où la courbe la recoupe s’il existe. ' +
            'Certaines fonctions viennent du manuel ; le corrigé estime alors f(100) et f(−100) grâce aux asymptotes.',
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 64. Étude complète »',
      },
    ],
  },
]

export const recapItemsAsymptotes: string[] = [
  '**Asymptotes et formules de Cauchy** — asymptote verticale $x=a$ : une limite infinie en $a$, d\'un côté suffit. ' +
    'Asymptote horizontale $y=b$ ou oblique $y=mx+p$, à droite ($+\\infty$) ou à gauche ($-\\infty$). Pour toute ' +
    'fonction : $m=\\lim \\dfrac{f(x)}{x}$ puis $p=\\lim\\,[f(x)-mx]$. Pour une fonction rationnelle, c\'est aussi le ' +
    'quotient de la division euclidienne $N=D\\times(mx+p)+\\text{reste}$. Le reste ne fait **jamais** partie de ' +
    'l\'équation de l\'asymptote. Asymptote horizontale dès que $\\deg(N)\\leq\\deg(D)$ ($y=0$ si le degré du ' +
    'numérateur est plus petit) ; oblique non horizontale seulement si $\\deg(N)=\\deg(D)+1$.',
  '**Fonctions irrationnelles** — asymptote verticale seulement là où un dénominateur s\'annule, parfois d\'un seul ' +
    'côté. Calcule les limites en $-\\infty$ et en $+\\infty$ **séparément** : les deux côtés peuvent avoir des ' +
    'asymptotes différentes. En $-\\infty$, $\\sqrt{x^2}=|x|=-x$. Cauchy seulement du côté où il n\'y a pas ' +
    'd\'asymptote horizontale.',
  '**Lecture graphique** — asymptote verticale : la courbe part vers $\\pm\\infty$ d\'au moins un ' +
    'côté. Les signes peuvent être différents, et de l\'autre côté une limite finie est possible. ' +
    'Asymptote horizontale : une droite plate rejointe aux extrémités, parfois différente en ' +
    '$-\\infty$ et en $+\\infty$. Asymptote oblique : une droite penchée rejointe aux extrémités. ' +
    'À l\'inverse, tu sais construire une fonction à partir de ses asymptotes : $f(x)=mx+p+\\dfrac{1}{x-r}$.',
  '**Limites en contexte** — le comportement à long terme d\'un phénomène réel se traduit par ' +
    'une limite en $+\\infty$. Une asymptote horizontale, c\'est un plafond ou un plancher ' +
    'théorique. Écris $f(x)=b+\\dfrac{a}{x+d}$ (avec $d>0$) par division euclidienne. Tu obtiens à la ' +
    'fois la valeur à long terme $b$ et le sens : croissance si $a<0$, régression si $a>0$. Vérifie que ' +
    'l\'asymptote a un sens, et ne fais pas une confiance aveugle à la calculatrice.',
  '**Étude complète** — domaine, puis point vide ou vraie asymptote verticale (limite en chaque ' +
    'valeur exclue, après simplification). Ensuite les asymptotes à l\'infini, les limites à chaque borne, et la ' +
    'synthèse. Une courbe peut croiser son asymptote horizontale ou oblique, là ' +
    'où le reste de la division euclidienne s\'annule. Loin de l\'origine, l\'asymptote donne une ' +
    'valeur approchée : $f(100)\\approx 100m+p$.',
]

export const formulaireGroupesAsymptotes: FormulaireGroupe[] = [
  {
    title: 'Définir une asymptote',
    formulas: [
      { text: 'AV : $x=a$', condition: '$\\lim_{x\\to a^-} f(x)=\\pm\\infty$ ou $\\lim_{x\\to a^+} f(x)=\\pm\\infty$' },
      { text: 'AH : $y=b$', condition: '$\\lim_{x\\to+\\infty} f(x)=b$ (à droite) ou $\\lim_{x\\to-\\infty} f(x)=b$ (à gauche)' },
      { text: 'AO : $y=mx+p$', condition: '$\\lim_{x\\to\\pm\\infty} [f(x)-(mx+p)]=0$' },
    ],
  },
  {
    title: 'Asymptote oblique — formules de Cauchy',
    formulas: [
      { text: '$m = \\lim_{x\\to\\pm\\infty} \\dfrac{f(x)}{x}$' },
      { text: '$p = \\lim_{x\\to\\pm\\infty} [f(x)-mx]$' },
      { text: "le reste de la division euclidienne ne fait jamais partie de l'asymptote" },
    ],
  },
  {
    title: 'Degré ↔ asymptote (N⁄D rationnelle)',
    formulas: [
      { text: 'deg(N) < deg(D)', condition: '$y=0$' },
      { text: 'deg(N) = deg(D)', condition: 'AH, $b$ = rapport des coefficients dominants' },
      { text: 'deg(N) = deg(D)+1', condition: 'asymptote oblique' },
      { text: 'deg(N) ≥ deg(D)+2', condition: 'aucune asymptote de cette forme' },
    ],
  },
  {
    title: 'Racines carrées à l\'infini',
    formulas: [
      { text: '$\\sqrt{x^2}=|x|$', condition: '$=x$ en $+\\infty$, $=-x$ en $-\\infty$' },
      { text: '$\\sqrt{ax^2+bx+c}=|x|\\sqrt{a+\\dfrac{b}{x}+\\dfrac{c}{x^2}}$', condition: 'pour sortir $x$ de la racine' },
    ],
  },
  {
    title: 'Contexte, recoupement, construction',
    formulas: [
      { text: '$f(x)=\\dfrac{bx+q}{x+d} = b+\\dfrac{a}{x+d}$', condition: 'division euclidienne : AH y=b ; avec d>0, régression si a>0, croissance si a<0' },
      { text: 'recoupement : $f(x)=mx+p$', condition: 'là où le reste de la division euclidienne s\'annule' },
      { text: '$f(x)=mx+p+\\dfrac{1}{x-r}$', condition: 'asymptotes x=r et y=mx+p' },
    ],
  },
]
