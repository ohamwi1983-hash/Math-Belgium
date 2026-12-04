import type { ChapterSection, FormulaireGroupe } from '../../../types'

/**
 * 5e (6h) — Limites et asymptotes, partie « Asymptotes » (points 12 à 15).
 * Squelette du coordinateur (04/12/2026, chantier C56L) : COPIE des chapitres 5e (4h) « Limites et asymptotes » et
 * « Fonctions : rappels et compléments » (texte en français simple, exemples et figures repris tels quels), adaptée à
 * la 5e (6h), plus les points nouveaux du manuel (chapitre « Limites et asymptotes », p. 102–179). Décisions du
 * professeur (04/12/2026) : partie formelle complète « en douceur » ; continuité HORS de ce chapitre.
 * Cartes : identifiants des copies 56gen51–56gen65 (plan du chantier D, alias provisoires vers les applis 4h dans
 * `entrainement/registry.ts`). Marqueurs `// ⟨à rédiger (R) : …⟩` = chantier de rédaction ; `// ⟨carte …⟩` et
 * `// ⟨atelier …⟩` = emplacements réservés aux chantiers E et G. Garder `// ⟨fin-point …⟩` en dernière ligne de
 * chaque `blocks`. Plan : `scratchpad/c56-limites/plan.md` (et `.claude/rules/content-history.md`).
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
      'AV $x=a$ : une limite infinie en a, d\'un côté suffit. AH $y=b$ : f(x) tend vers b en $+\\infty$ ou en $-\\infty$. AO $y=ax+b$ : $f(x)-(ax+b)$ tend vers 0.',
      '$a = \\lim\\limits_{x \\to \\pm\\infty} \\dfrac{f(x)}{x}$, puis $b = \\lim\\limits_{x \\to \\pm\\infty} [f(x) - ax]$ ; ou la division euclidienne : l\'asymptote est le quotient, jamais le reste.',
      'Fonction rationnelle : asymptote horizontale si deg(N) ≤ deg(D), oblique seulement si deg(N) = deg(D) + 1. Le signe de $f(x)-(ax+b)$ donne la position de la courbe.',
    ],
    enTroisPhrases: [
      'Une asymptote est une droite dont la courbe se rapproche sans fin.',
      'Pour une asymptote oblique $y = ax+b$ : $a = \\lim\\limits_{x \\to \\pm\\infty} \\dfrac{f(x)}{x}$, puis $b = \\lim\\limits_{x \\to \\pm\\infty} [f(x) - ax]$.',
      'Par la division euclidienne, l\'asymptote est le quotient, jamais le reste.',
    ],
    cartes: [
      { question: 'Asymptote oblique de $f(x) = \\dfrac{x^2-3x+5}{x-1}$ ?', reponse: '$f(x) = x-2 + \\dfrac{3}{x-1}$ : l\'asymptote est $y = x-2$.' },
      { question: 'deg(N) = deg(D) : quel type d\'asymptote ?', reponse: 'Horizontale (a = 0) : y vaut le rapport des coefficients dominants.' },
      { question: 'deg(N) = deg(D) + 2 : y a-t-il une asymptote oblique ?', reponse: 'Non : a est infini. La courbe part vers l\'infini plus vite qu\'une droite.' },
      { question: '$f(x)-(x+1) = \\dfrac{2x-4}{x^2+2x+5}$ : où la courbe est-elle au-dessus de $y = x+1$ ?', reponse: 'Le dénominateur est toujours positif : au-dessus pour $x > 2$, en dessous pour $x < 2$, point commun $(2\\,;3)$.' },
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
          'tout à droite du graphique. Tu le verras dans l\'étude complète, au point 15.',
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
            '$\\displaystyle\\lim_{x \\to +\\infty} f(x) = b$ ou ' +
            '$\\displaystyle\\lim_{x \\to -\\infty} f(x) = b$.',
          'Une **asymptote oblique (AO)** d\'équation $y=ax+b$ ($a \\neq 0$) existe si ' +
            '$\\displaystyle\\lim_{x \\to +\\infty} [f(x)-(ax+b)] = 0$ ou ' +
            '$\\displaystyle\\lim_{x \\to -\\infty} [f(x)-(ax+b)] = 0$. Oblique veut dire penchée : ni ' +
            'horizontale, ni verticale.',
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
          'Prends la droite d\'équation y=ax+b, avec a≠0. Elle est asymptote oblique à la courbe de f ' +
            'en +∞ si $\\displaystyle\\lim_{x \\to +\\infty} [f(x)-(ax+b)] = 0$. Même chose en −∞. En pratique, ' +
            'tu trouves a et b par deux limites, l\'une après l\'autre : $a = \\displaystyle\\lim_{x \\to \\pm\\infty} ' +
            '\\dfrac{f(x)}{x}$ puis $b = \\displaystyle\\lim_{x \\to \\pm\\infty} [f(x) - ax]$.',
        ],
      },
      {
        kind: 'methode',
        label: 'Méthode — lien avec le degré, pour une fonction rationnelle N(x) ÷ D(x)',
        items: [
          '**deg(N) < deg(D)** ⟹ asymptote horizontale particulière : **y=0**. Ici a=0 et b=0 : la ' +
            'fraction tend directement vers 0. Ici, deg(N) est le degré du numérateur, et deg(D) celui ' +
            'du dénominateur.',
          '**deg(N) = deg(D)** ⟹ asymptote horizontale. Ici a=0 et b est le rapport des coefficients ' +
            'dominants. C\'est un cas particulier du modèle oblique.',
          '**deg(N) = deg(D)+1** ⟹ asymptote oblique (a fini, non nul).',
          '**deg(N) ≥ deg(D)+2** ⟹ **pas** d\'asymptote de cette forme : a est infini, ou ' +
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
          { tag: 'méthode 2 — vérification par les limites : a = lim f(x) / x', text: '$a = \\displaystyle\\lim_{x \\to +\\infty} \\dfrac{x^2-3x+5}{x^2-x} = 1$ (rapport des coefficients dominants $x^2/x^2$)' },
          { tag: 'b = lim (f(x) − x)', text: '$b = \\displaystyle\\lim_{x \\to +\\infty} \\dfrac{-2x+5}{x-1} = -2$ (rapport des coefficients dominants $-2x/x$)' },
        ],
        result: { tag: 'asymptote oblique — le quotient SEUL, jamais le reste', text: '$y = x-2$' },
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
              'Suppose que la division euclidienne a donné $f(x) = ax+b+r(x)$, avec $a\\neq 0$. Le ' +
              'reste $r(x)$ (le reste divisé par le dénominateur) tend vers $0$ quand $x \\to +\\infty$, ' +
              'comme $\\dfrac{3}{x-1}$ dans l\'exemple. On veut montrer que la méthode des limites ' +
              'retrouve les mêmes $a$ et $b$.',
          },
          {
            kind: 'para',
            text:
              '**1.** Divise chaque terme par $x$ ($x\\neq 0$) : ' +
              '$\\dfrac{f(x)}{x} = \\dfrac{ax}{x}+\\dfrac{b}{x}+\\dfrac{r(x)}{x} = a+\\dfrac{b}{x}+r(x)\\cdot\\dfrac{1}{x}$.',
          },
          {
            kind: 'para',
            text:
              '**2.** Quand $x \\to +\\infty$ : $\\dfrac{b}{x} \\to 0$ (limite de référence, multipliée ' +
              'par la constante $b$) et $r(x)\\cdot\\dfrac{1}{x} \\to 0\\cdot 0 = 0$ (produit de deux ' +
              'limites finies). Donc $\\displaystyle\\lim_{x \\to +\\infty} \\dfrac{f(x)}{x} = a+0+0 = a$ : ' +
              'la première limite redonne le coefficient $a$ du quotient.',
          },
          {
            kind: 'para',
            text:
              '**3.** Retire $ax$ : $f(x)-ax = b+r(x)$. Quand $x \\to +\\infty$, $r(x) \\to 0$, donc ' +
              '$\\displaystyle\\lim_{x \\to +\\infty} \\big[f(x)-ax\\big] = b+0 = b$ : la seconde limite ' +
              'redonne la constante $b$ du quotient.',
          },
          {
            kind: 'para',
            text:
              '**Conclusion.** Les deux méthodes mènent à la même droite $y=ax+b$. L\'écart ' +
              '$f(x)-(ax+b) = r(x)$ tend vers $0$ : c\'est la définition d\'une asymptote ' +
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
          'a=0. Si deg(N)≥deg(D)+2, inutile aussi : aucune droite ne peut suivre une ' +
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
          { tag: 'recoupement — le reste s\'annule', text: '$-2x-2 = 0 \\iff x = -1$, et $f(-1) = \\dfrac{-2+1-1}{2} = -1 = 2\\cdot(-1)+1$' },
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
          'Écris l\'écart $f(x)-(ax+b)$ sous la forme d\'**une seule fraction** $\\dfrac{R(x)}{D(x)}$. Pour une asymptote horizontale $y=k$, écris $f(x)-k$. Cette fraction, c\'est le reste de la division euclidienne divisé par le dénominateur.',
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
          { kind: 'para', text: '**Écart réduit au même dénominateur.** $(x+1)(x^2+2x+5)=x^3+3x^2+7x+5$, donc $f(x)-(x+1)=\\dfrac{x^3+3x^2+9x+1-(x^3+3x^2+7x+5)}{x^2+2x+5}=\\dfrac{2x-4}{x^2+2x+5}$.' },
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
      // ⟨à rédiger (R) — compléments du manuel, aux bons endroits de ce point (garder tous les blocs copiés) :
      //   • notation du manuel y = mx + p (le cours copié écrit y = ax + b) : choisir UNE notation pour tout le chapitre
      //     — proposer y = mx + p comme le manuel, ou garder ax + b en donnant la correspondance une fois (à trancher
      //     par le professeur, voir le plan § 7) ;
      //   • `definition` 4.27 complétée : asymptote horizontale ou oblique « à droite » (en +∞) ou « à gauche » (en −∞),
      //     m = 0 → l'oblique est horizontale ; fig. 49 ;
      //   • exploration 18 (revue de janvier 2008) : f(x) = 0,25x + 5 − 1 ⁄ (x + 1), f(1) = 4,75 (475 abonnés), f(2) ≈ 5,17
      //     (517, + 42), plus de 1 200 abonnés à partir de 29 mois, augmentation mensuelle → 25 (calculs.py) ; le manuel
      //     numérote « fig. 23 » deux figures différentes (p. 120) : sans effet ici ;
      //   • `exempleLibre` « Démonstration — les formules de Cauchy » (th. 4.28, p. 150) : m = lim f(x) ⁄ x, puis
      //     « d asymptote ⟺ lim (f(x) − mx) = p » ; exemple 3x² ⁄ (2 − x) : m = −3, p = −6, AO y = −3x − 6 ;
      //   • synthèse 21 : un polynôme de degré > 1 n'a pas d'asymptote ; une droite est sa propre asymptote ;
      //     rationnelles : AV en une racine du dénominateur (après avoir vérifié le numérateur), AH si deg N ≤ deg D,
      //     AO si deg N = deg D + 1 ; exemples (3x² − 7x + 2) ⁄ (x² − x − 6) (AH y = 3, AV x = −2 et x = 3) ; −3x ⁄ (x² + 1)
      //     (AH y = 0) ; (−x² + 5x − 7) ⁄ (x − 3) = −x + 2 − 1 ⁄ (x − 3) (AO y = −x + 2) ;
      //   • ex. 10 (asymptotes oui ou non : −4x ⁄ (x² + 1) ; (1 − x) ⁄ (x − 5) ; 2x − 1 ⁄ (3x) + 1 → AV x = 0, AO y = 2x + 1) ;
      //     ex. 11 (une courbe peut-elle couper une AV ? non ; une AH ou une AO ? oui ; combien d'asymptotes au plus ?).⟩
      {
        kind: 'entrainement',
        title: 'Asymptote oblique',
        generatorId: '56gen60',
        description: [
          'Trouve l\'équation y = ax + b d\'une asymptote oblique. Utilise la division euclidienne ou la ' +
            'méthode des limites : a = lim f(x) / x, puis b = lim (f(x) − ax). Le dénominateur est de degré ' +
            '1 ou 2. Tu peux aussi étudier la position de la courbe par rapport à son asymptote. Signe de ' +
            'f(x) − (ax + b), point de recoupement, côté d\'approche en −∞ et en +∞.',
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 60. Asymptote oblique »',
      },
      // ⟨fin-point asymptotes-cauchy⟩
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════════════════════
  // Point 13 — NOUVEAU (manuel : synthèse 22 p. 153–157, exercices 19 série 2 et 20 p. 173–174).
  {
    id: 'asymptotes-irrationnelles',
    number: 13,
    title: 'Asymptotes des fonctions irrationnelles',
    kicker: 'des racines carrées : chercher en +∞ ET en −∞ séparément ; Cauchy seulement s\'il n\'y a pas d\'asymptote horizontale',
    titreCourt: 'Fonctions irrationnelles',
    partie: 'Asymptotes',
    // ⟨à rédiger (R) : `essentiel` (« avec une racine carrée, on calcule la limite en +∞ et en −∞ SÉPARÉMENT : les
    //   asymptotes peuvent être différentes » ; « AV : seulement là où un dénominateur s'annule » ; « en −∞,
    //   √(x²) = −x ») ; `enTroisPhrases` ; 2 à 4 `cartes` (p. ex. « −1 − 2x + √(4x² − 2x) en +∞ ? → −3⁄2 (AH) ;
    //   en −∞ ? → +∞, AO y = −4x − 1⁄2 », « √(x² + 4) − √(x² − 4) a-t-elle une asymptote verticale ? → non, pas de
    //   dénominateur »).⟩
    blocks: [
      {
        kind: 'para',
        text:
          '**Point en cours de rédaction.** ' +
          'Les asymptotes des fonctions avec une racine carrée arrivent bientôt.',
      },
      // ⟨à rédiger (R) — d'après la synthèse 22 (p. 153–157) et les exercices 19 (série 2) et 20 :
      //   • `methode` (synthèse 22) : AV seulement en un zéro d'un dénominateur (en calculant la limite, d'un seul côté
      //     si le domaine l'impose) ; AH : limites en +∞ et en −∞ séparément ; AO par Cauchy (point 12), seulement du
      //     côté où il n'y a pas d'AH ;
      //   • exemple 1 : √(x² + 4) − √(x² − 4), dom ]−∞ ; −2] ∪ [2 ; +∞[, pas de dénominateur donc pas d'AV, binôme conjugué
      //     → 8 ⁄ (√(x² + 4) + √(x² − 4)) → 0 : AH y = 0 des deux côtés (fig. 53) ;
      //   • exemple 2 : −1 − 2x + √(4x² − 2x), dom ]−∞ ; 0] ∪ [1⁄2 ; +∞[ ; en +∞ → −3⁄2 (AH à droite) ; en −∞ → +∞ ;
      //     Cauchy en −∞ : m = −4 (|x| = −x !), p = −1⁄2 : AO y = −4x − 1⁄2 à gauche (fig. 54) ;
      //   • exemple 3 : (x + √(x² + 1)) ⁄ √(x² − 1), dom ]−∞ ; −1[ ∪ ]1 ; +∞[ ; en 1⁺ : numérateur 1 + √2 (le manuel écrit
      //     « 2 ⁄ 0⁺ » : erreur), +∞ : AV x = 1 ; en −1⁻ : numérateur −1 + √2 ≈ 0,414 ≠ 0, donc « 0,414 ⁄ 0⁺ » = +∞
      //     DIRECTEMENT (le manuel parle de forme « 0⁄0 » et multiplie par la conjuguée : erreur, ne pas recopier) ;
      //     AV x = −1 ; limites d'un seul côté (le domaine l'impose) ; AH y = 2 en +∞, y = 0 en −∞ (fig. 55) ; tout
      //     recalculé dans calculs.py ;
      //   • ex. 19 série 2 : x ± √(x² − 1), 2x + √(x² − 1), x√(x² − 1), −x + √(x² − 1), x + √(x² − 1) ⁄ x — associer
      //     aux graphiques (deux asymptotes différentes à gauche et à droite) ; ex. 20 f₃, f₄, f₉, f₁₃, f₁₄, f₁₅.⟩
      // ⟨carte à poser (chantier E) : 56gen74 « Asymptotes d'une fonction irrationnelle (+∞ et −∞ séparés) » (whereLabel
      //   « 74. … »).⟩
      // ⟨fin-point asymptotes-irrationnelles⟩
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════════════════════
  // Point 14 — point 3 de la 4h « Lecture graphique », COPIÉ (sa carte 5gen22 est au point 4 ; 5gen66 → 56gen61) + les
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
              '(comparaison des degrés, point 9). Comme $L$ est fini, $\\deg N \\leq \\deg D$. Appelle $n$ ' +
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
          'C’est le chemin inverse de la lecture graphique. Un tableau de limites est donné : choisis le seul graphique qui lui correspond parmi quatre. Les trois autres portent chacun une erreur classique. Le côté d’approche d’une asymptote verticale est inversé, ou les limites à gauche et à droite sont échangées. Ou bien l’asymptote horizontale est confondue avec une valeur atteinte, ou l’asymptote oblique est mal placée. Puis écris les équations des asymptotes.',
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
          { tag: 'second cas — AV x=−1, AO y=2x+1', text: '$g(x) = 2x+1+\\dfrac{1}{x+1} = \\dfrac{2x^2+3x+2}{x+1}$ (numérateur en $-1$ : $2-3+2 = 1 \\neq 0$)' },
        ],
        result: {
          tag: 'à retenir',
          text:
            '$f(x) = ax+b+\\dfrac{1}{x-r}$ a pour asymptotes $x=r$ et $y=ax+b$ (horizontale si ' +
            '$a=0$). La réponse n\'est pas unique : $3+\\dfrac{5}{x-2}$ convient aussi.',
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
          'Pour $f(x)=ax+b+\\dfrac{c}{x-p}$ : l\'asymptote oblique $y=ax+b$ donne $a$ et $b$ ; l\'asymptote verticale $x=p$ donne $p$.',
          'La dernière inconnue se trouve avec le **point** du graphe. Remplace $x$ et $f(x)$ par ses coordonnées, puis résous l\'équation du premier degré obtenue.',
          'Vérifie : la limite en la valeur exclue doit être infinie (numérateur non nul). La fonction doit aussi passer par le point.',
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
          { kind: 'para', text: '**Avec une asymptote oblique.** Si $f(x)=ax+b+\\dfrac{c}{x-p}$ a pour asymptotes $y=2x-1$ et $x=1$, et passe par $(2\\,;6)$ : $a=2$, $b=-1$ et $p=1$. Puis $2\\cdot 2-1+\\dfrac{c}{1}=6$, donc $c=3$ et $f(x)=2x-1+\\dfrac{3}{x-1}$.' },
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
        kind: 'entrainement',
        title: 'Retrouver une fonction à partir de ses asymptotes',
        generatorId: '56gen62',
        chantier: '5e-6h',
        description: [
          'La forme est donnée : (ax + b) / (x + d) ou ax + b + c / (x − p). On donne aussi ses asymptotes et un point du graphe, ou un graphique complet à lire. Traduis chaque asymptote en condition. Utilise le point pour trouver la dernière inconnue. Écris f(x), puis vérifie l’asymptote verticale par une limite.',
        ],
        whereLabel: '5e (6h) → « 62. Retrouver une fonction à partir de ses asymptotes »',
      },
      // ⟨à rédiger (R) — compléments du manuel :
      //   • ex. 4 c–g (« compléter les bulles », fig. 60–64 : limite finie d'un côté avec point plein ⁄ point vide, tan en
      //     ±π⁄4 et ±3π⁄4 sur fig. 61, deux AV et une AH, AO des deux côtés) — à transformer en un exemple de lecture ;
      //   • ex. 19 série 1 : associer f₁ = (2x + 3) ⁄ (x² + 4), f₂ = 3 ⁄ (x² − 4), f₃ = 1 + cos 3x ⁄ x, f₄ = (x³ + x² + x − 1) ⁄ x,
      //     f₅ = (x³ − x² + 5x − 1) ⁄ (x² + 1), f₆ = (x² − 3x + 4) ⁄ (x − 1) à leurs graphiques (f₃ : AH y = 1 coupée une
      //     infinité de fois) ;
      //   • ex. 22 (inventer une expression) et ex. 23 (esquisser) — deux énoncés du manuel sont incohérents : ex. 22 d
      //     donne AV x = −2 ET lim f = +∞ en 2 (donc une 2e AV x = 2, à dire) ; ex. 23 e donne AV x = 3 mais des
      //     limites infinies en 2± (2 ou 3 ?) — ne pas recopier tels quels.⟩
      // ⟨fin-point lecture-graphique⟩
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════════════════════
  // Point 15 — point 4 de la 4h « Limites en contexte » COPIÉ (carte 5gen23 → 56gen63) + point 5 de la 4h « Étude
  // complète » COPIÉ sans la construction inverse, déplacée au point 14 (carte 5gen24 → 56gen64). Manuel : explorations 1
  // et 8, exercices 20, 25 à 29 p. 174–179.
  {
    id: 'contexte-etude',
    number: 15,
    title: 'Limites en contexte et étude complète',
    kicker: 'saturation, plancher, plafond, long terme ; étude complète : domaine, asymptotes, limites aux bornes, recoupement',
    titreCourt: 'Contexte et étude',
    partie: 'Asymptotes',
    essentiel: [
      'Le comportement à long terme d\'un modèle se lit comme une limite en $+\\infty$.',
      '$f(x)=\\dfrac{bx+q}{x+p}$ s\'écrit $f(x)=b+\\dfrac{a}{x+p}$ : asymptote $y=b$. Avec $p>0$, si $a>0$, f descend vers b (un plancher) ; si $a<0$, elle monte vers b (un plafond).',
      'Vérifie que l\'asymptote a un sens dans le contexte : une production ou un temps négatif n\'en a pas.',
    ],
    enTroisPhrases: [
      'Dans un problème, la limite en $+\\infty$ dit ce qui se passe à long terme.',
      '$f(x)=\\dfrac{bx+q}{x+p}$ s\'écrit $f(x)=b+\\dfrac{a}{x+p}$ : son asymptote est $y=b$.',
      'Vérifie que l\'asymptote a un sens : un temps négatif n\'en a pas.',
    ],
    cartes: [
      { question: '$C_u(x) = 8 + \\dfrac{240}{x}$ : coût unitaire à long terme ?', reponse: '8 € : un plancher jamais atteint, car $\\dfrac{240}{x} > 0$.' },
      { question: '$P(x) = \\dfrac{5x+13}{x+2}$ : la population monte-t-elle ou descend-elle ?', reponse: '$P(x) = 5 + \\dfrac{3}{x+2}$, avec $3 > 0$ : elle descend vers 5 milliers.' },
      { question: '$C(t) = \\dfrac{150t}{100+5t}$ : vers quelle concentration ?', reponse: '$\\dfrac{150}{5} = 30$ g/L, un plafond.' },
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
        label: 'Méthode — écrire f(x) = b + a / (x + p) par division euclidienne',
        items: [
          'Une fonction de la forme $f(x)=\\dfrac{bx+q}{x+p}$ se réécrit en divisant $bx+q$ par ' +
            '$x+p$. Le quotient est $b$, le reste est $a=q-bp$. Donc $f(x)=b+\\dfrac{a}{x+p}$.',
          'La **limite à long terme** se lit tout de suite : $\\dfrac{a}{x+p} \\to 0$, donc ' +
            '$\\displaystyle\\lim_{x \\to +\\infty} f(x)=b$. C\'est l\'asymptote horizontale $y=b$.',
          'Le **sens** aussi (avec $p>0$) : $f(0)-b=\\dfrac{a}{p}$ a le signe de $a$. Si $a>0$, ' +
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
              'Prends $f(x)=b+\\dfrac{a}{x+p}$, avec $a>0$ et $p>0$. On veut montrer deux choses. ' +
              'D\'abord, $f$ est décroissante sur $[0\\,;+\\infty[$ : quand x augmente, f(x) diminue. ' +
              'Ensuite, sa courbe ne coupe jamais la droite $y=b$.',
          },
          {
            kind: 'para',
            text:
              '**1.** Prends deux nombres $x_1$ et $x_2$ avec $0\\leq x_1<x_2$. Ajoute $p$ partout : ' +
              '$p\\leq x_1+p<x_2+p$. Comme $p>0$, les deux nombres $x_1+p$ et $x_2+p$ sont positifs, jamais nuls.',
          },
          {
            kind: 'para',
            text:
              '**2.** La fonction inverse (x ↦ 1/x), vue en 4e, est décroissante sur $]0\\,;+\\infty[$. Entre deux ' +
              'nombres positifs, le plus grand a le plus petit inverse. Donc ' +
              '$\\dfrac{1}{x_1+p} > \\dfrac{1}{x_2+p}$.',
          },
          {
            kind: 'para',
            text:
              '**3.** Multiplie par $a>0$ (le sens ne change pas), puis ajoute $b$ : ' +
              '$b+\\dfrac{a}{x_1+p} > b+\\dfrac{a}{x_2+p}$, autrement dit $f(x_1) > f(x_2)$. ' +
              'Un $x$ plus grand donne une image (une valeur de f) plus petite : $f$ est décroissante sur $[0\\,;+\\infty[$.',
          },
          {
            kind: 'para',
            text:
              '**4.** Si la courbe coupait $y=b$, on aurait $f(x)=b$, soit $\\dfrac{a}{x+p}=0$. Une ' +
              'fraction n\'est nulle que si son numérateur est nul : il faudrait $a=0$, ce qui est faux. ' +
              'Mieux : $f(x)-b = \\dfrac{a}{x+p} > 0$ pour tout $x\\geq 0$, car c\'est le quotient de deux positifs. ' +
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
          { tag: 'division euclidienne de 5x+13 par x+2', text: '$5x+13 = 5(x+2)+3 \\implies P(x) = 5+\\dfrac{3}{x+2}$' },
          { tag: 'limite à long terme', text: '$\\displaystyle\\lim_{x \\to +\\infty} P(x) = 5+0 = 5$' },
          { tag: 'sens — a=3 > 0 (et p=2 > 0)', text: '$P(0) = 5+\\dfrac{3}{2} = 6{,}5 > 5$ : la population part au-dessus de 5 et descend vers 5.' },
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
          { tag: 'division euclidienne — le sens', text: '$150t = 30(5t+100) - 3000 \\implies C(t) = 30 - \\dfrac{3000}{100+5t}$ : toujours en dessous de 30, et de plus en plus proche' },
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
          { tag: 'le terme en 8 / (x+2) tend vers 0', text: '$\\displaystyle\\lim_{x \\to +\\infty} \\left[N(x)-(2x+15)\\right] = \\lim_{x \\to +\\infty} -\\dfrac{8}{x+2} = 0$' },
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
          'x ne l\'atteint, aussi grand soit-il. Le terme en $1/x$ (ou en $1/(x+p)$) ne s\'annule jamais.',
      },
      {
        kind: 'atelier',
        tag: 'plancher-plafond-widget',
        label: 'Manipule toi-même — plancher ou plafond, jamais atteint',
        caption:
          'Mode plancher : règle le coût fixe F et le coût variable $v$ ($F = 240$, $v = 8$ : l\'exemple du ' +
          'coût unitaire). Mode plafond : $b + \\dfrac{a}{x + p}$ avec $a < 0$ (la population qui monte). Déplace x. ' +
          'L\'écart à l\'asymptote ne devient jamais nul, aussi grand que x devienne.',
      },
      // ⟨à rédiger (R) — contextes du manuel (avant la carte 56gen63) :
      //   • ex. 26 « eau salée » : citerne de 150 l, 20 l par minute d'eau à 10 g⁄l → C(t) = 200t ⁄ (150 + 20t) → 10 g⁄l
      //     (on pouvait le prévoir : c'est la concentration de l'eau ajoutée) — proche de l'exemple copié « eau salée » :
      //     en faire un `exemple` court ou une variante ;
      //   • ex. 27 « prix de revient » : coût d'un syllabus 0,03n + 1,35 € ; prix d'une page 0,03 + 1,35 ⁄ n → 0,03 € (AH) ;
      //     l'AV n = 0 n'a pas de sens dans le contexte ;
      //   • ex. 28 « club de loisirs » : f(x) = x⁄4 + 3 − 1 ⁄ (x + 2) (centaines) : 250 membres au départ, ≈ 292 après un
      //     mois, ≈ 593 après un an ; plus de 1 000 membres à partir de 29 mois ; AO de pente 1⁄4 → environ 25 membres par
      //     mois (calculs.py) ;
      //   • ex. 29 « parachute » : 100 kg, vitesse limite 100 m⁄s (fig. 84) : m g = k v² → k = 981 ⁄ 10⁴ ≈ 0,098 N·s²⁄m² ;
      //     la tangente à l'origine a la pente g = 9,81 (lien avec l'application « parachutiste » du point 4).⟩
      {
        kind: 'entrainement',
        title: 'Limites et asymptotes en contexte',
        generatorId: '56gen63',
        description: [
          'Traduis une situation concrète en limite ou en asymptote (horizontale ou oblique). Par exemple : ' +
            'coût de production, concentration d\'eau salée, club à abonnement, population. Écris la fonction ' +
            'sous la forme b + a / (x + p) par division euclidienne. Puis interprète le résultat ' +
            'dans le contexte.',
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 63. Limites et asymptotes en contexte »',
      },
      { kind: 'subheading', text: 'Étude complète d\'une fonction' },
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
            'oui, c\'est un « point vide », pas une vraie asymptote verticale. Si non, c\'est ' +
            'une vraie asymptote verticale.',
          'Compare les degrés du numérateur et du dénominateur. Tu sais alors ce qui se passe à ' +
            'l\'infini : asymptote horizontale, oblique, ou aucune.',
          'Calcule les limites à **chaque** borne du domaine : en chaque asymptote verticale, des ' +
            'deux côtés, et en ±∞.',
          'S\'il y a une asymptote horizontale ou oblique, cherche si la courbe la **recoupe**. Résous ' +
            '$f(x)=ax+b$ : autrement dit, « le reste de la division euclidienne vaut 0 ».',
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
          '$b+\\dfrac{a}{x+p}$ avec $a<0$ : la vitesse monte et reste toujours sous $v_{max}$. Et le sens ' +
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
            text: '$x^2-2x-3 = (x-1)(x-1) - 4 \\implies f(x) = (x-1) - \\dfrac{4}{x-1}$',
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
          { tag: 'division euclidienne — isoler le reste', text: '$x^2+x = 1\\cdot(x^2+1) + (x-1) \\implies f(x) = 1 + \\dfrac{x-1}{x^2+1}$' },
          { tag: 'recoupement — le reste s\'annule', text: '$f(x) = 1 \\iff \\dfrac{x-1}{x^2+1} = 0 \\iff x = 1$, et $f(1) = 1$' },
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
        tag: 'recoupement-widget',
        label: 'Manipule toi-même — où la courbe recoupe-t-elle son asymptote ?',
        caption:
          'Règle $p$ et $q$ dans $\\dfrac{x^2 + px + q}{x^2 + 1}$. L\'asymptote reste $y = 1$. La courbe la recoupe ' +
          'là où le reste $\\dfrac{px + q - 1}{x^2 + 1}$ s\'annule. Avec $p = 0$, plus aucun recoupement, ' +
          'sauf si $q = 1$ : la fonction vaut alors 1 partout.',
      },
      {
        kind: 'piege',
        label: 'Un point vide n\'est pas une asymptote verticale',
        text:
          'Si le numérateur s\'annule **aussi** à la valeur exclue, le facteur se simplifie et la ' +
          'limite est **finie**. C\'est un simple trou dans la courbe, invisible sur un graphique à ' +
          'l\'échelle normale. Ce n\'est jamais un vrai départ vers l\'infini. Vérifie toujours le ' +
          'numérateur **avant** de conclure à une asymptote verticale : c\'est une étape à ne jamais sauter.',
      },
      {
        kind: 'astuce',
        label: 'Recouper le résultat par 2 méthodes indépendantes',
        text:
          'Fais comme pour l\'asymptote oblique du point 12. La division euclidienne ' +
          '**et** la méthode des limites ($a=\\lim f(x)/x$, $b=\\lim\\,[f(x)-ax]$) doivent toujours donner ' +
          '**la même** droite. C\'est un bon moyen de repérer une erreur de calcul avant de conclure.',
      },
      {
        kind: 'entrainement',
        title: 'Étude complète',
        generatorId: '56gen64',
        description: [
          'Mène l\'étude complète d\'une fonction rationnelle : domaine, point vide ou vraie ' +
            'asymptote verticale, limites de chaque côté. Trouve aussi l\'asymptote horizontale ou ' +
            'oblique (coefficients a et b). S\'il y en a un, donne le point où la courbe recoupe son ' +
            'asymptote. Variante bonus : construire une fonction à partir de ses asymptotes.',
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 64. Étude complète »',
      },
      // ⟨à rédiger (R) — compléments du manuel (avant ⟨fin-point⟩) :
      //   • ex. 20 (15 fonctions : domaine, limites, asymptotes, esquisse, images de 100 et −100) — en reprendre deux en
      //     exemples, dont une irrationnelle (renvoi au point 13) ;
      //   • ex. 25 : renvoi à l'atelier « calculatrice » du point 8 (une phrase).
      //   Relire les `essentiel`, `enTroisPhrases` et `cartes` copiés du point 4 de la 4h et les compléter avec
      //   l'étude complète (ceux du point 5 de la 4h ont été laissés de côté au squelette : en reprendre 1 ou 2).⟩
      // (Ateliers de ce point déjà posés par la copie : `cuve-eau-salee-widget`, `plancher-plafond-widget`,
      //  `recoupement-widget`.)
      // ⟨fin-point contexte-etude⟩
    ],
  },
]

export const recapItemsAsymptotes: string[] = [
  '**Asymptote oblique** — $y=ax+b$, avec $a=\\lim \\dfrac{f(x)}{x}$ puis $b=\\lim\\,[f(x)-ax]$. ' +
    'Cela revient à la division euclidienne $N=D\\times(ax+b)+\\text{reste}$. Le reste ne fait ' +
    '**jamais** partie de l\'équation de l\'asymptote. Il y a une asymptote horizontale dès que ' +
    '$\\deg(N)\\leq\\deg(D)$ ($y=0$ si le degré du numérateur est plus petit). Une oblique non horizontale existe ' +
    'seulement si $\\deg(N)=\\deg(D)+1$, exactement.',
  '**Lecture graphique** — asymptote verticale : la courbe part vers $\\pm\\infty$ d\'au moins un ' +
    'côté. Les signes peuvent être différents, et de l\'autre côté une limite finie est possible. ' +
    'Asymptote horizontale : une droite plate rejointe aux extrémités, parfois différente en ' +
    '$-\\infty$ et en $+\\infty$. Asymptote oblique : une droite penchée rejointe aux extrémités.',
  '**Limites en contexte** — le comportement à long terme d\'un phénomène réel se traduit par ' +
    'une limite en $+\\infty$. Une asymptote horizontale, c\'est un plafond ou un plancher ' +
    'théorique. Écris $f(x)=b+\\dfrac{a}{x+p}$ (avec $p>0$) par division euclidienne. Tu obtiens à la ' +
    'fois la valeur à long terme $b$ et le sens : croissance si $a<0$, régression si $a>0$.',
  '**Étude complète** — domaine, puis point vide ou vraie asymptote verticale (test du ' +
    'numérateur). Ensuite les degrés (horizontale ou oblique), les limites à chaque borne, et la ' +
    'synthèse. Vérifie toujours le numérateur avant de conclure à une vraie ' +
    'asymptote verticale. Une courbe peut croiser son asymptote horizontale ou oblique, là ' +
    'où le reste de la division euclidienne s\'annule. À l\'inverse, tu sais construire ' +
    'une fonction à partir de ses asymptotes : $f(x)=ax+b+\\dfrac{1}{x-r}$.',
  // ⟨à rédiger (R) : formules de Cauchy (m, p) dans la puce « Asymptote oblique » ; puce **Fonctions irrationnelles**
  //   (+∞ et −∞ séparés, |x| = −x en −∞) ; relier les puces « Lecture graphique », « En contexte », « Étude complète »
  //   aux points 14 et 15. En KaTeX.⟩
]

export const formulaireGroupesAsymptotes: FormulaireGroupe[] = [
  {
    title: 'Définir une asymptote',
    formulas: [
      { text: 'AV : $x=a$', condition: '$\\lim_{x\\to a^-} f(x)=\\pm\\infty$ ou $\\lim_{x\\to a^+} f(x)=\\pm\\infty$' },
      { text: 'AH : $y=b$', condition: '$\\lim_{x\\to\\pm\\infty} f(x)=b$' },
      { text: 'AO : $y=ax+b$', condition: '$\\lim_{x\\to\\pm\\infty} [f(x)-(ax+b)]=0$' },
    ],
  },
  {
    title: 'Asymptote oblique — calcul de a et b',
    formulas: [
      { text: '$a = \\lim_{x\\to\\pm\\infty} \\dfrac{f(x)}{x}$' },
      { text: '$b = \\lim_{x\\to\\pm\\infty} [f(x)-ax]$' },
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
    title: 'Contexte, recoupement, construction',
    formulas: [
      { text: '$f(x)=\\dfrac{bx+q}{x+p} = b+\\dfrac{a}{x+p}$', condition: 'division euclidienne : AH y=b ; avec p>0, régression si a>0, croissance si a<0' },
      { text: 'recoupement : $f(x)=ax+b$', condition: 'là où le reste de la division euclidienne s\'annule' },
      { text: '$f(x)=ax+b+\\dfrac{1}{x-r}$', condition: 'asymptotes x=r et y=ax+b' },
    ],
  },
  // ⟨à rédiger (R) : formules de Cauchy dans la notation choisie (m, p) ; irrationnelles : √(x²) = |x|.⟩
]
