import type { ChapterSection, FormulaireGroupe } from '../../../types'

/**
 * 5e (6h) — Limites et asymptotes, partie « Calculer des limites » (points 7 à 11).
 * Squelette du coordinateur (04/12/2026, chantier C56L) : COPIE des chapitres 5e (4h) « Limites et asymptotes » et
 * « Fonctions : rappels et compléments » (texte en français simple, exemples et figures repris tels quels), adaptée à
 * la 5e (6h), plus les points nouveaux du manuel (chapitre « Limites et asymptotes », p. 102–179). Décisions du
 * professeur (04/12/2026) : partie formelle complète « en douceur » ; continuité HORS de ce chapitre.
 * Cartes : identifiants des copies 56gen51–56gen65 (plan du chantier D, alias provisoires vers les applis 4h dans
 * `entrainement/registry.ts`). Marqueurs `// ⟨à rédiger (R) : …⟩` = chantier de rédaction ; `// ⟨carte …⟩` et
 * `// ⟨atelier …⟩` = emplacements réservés aux chantiers E et G. Garder `// ⟨fin-point …⟩` en dernière ligne de
 * chaque `blocks`. Plan : `scratchpad/c56-limites/plan.md` (et `.claude/rules/content-history.md`).
 */

export const sectionsCalculer: ChapterSection[] = [
  // ═══════════════════════════════════════════════════════════════════════════════════════════
  // Point 7 — blocs du point 1 de la 4h (∞ − ∞, trois formes indéterminées, tableaux somme ⁄ produit ⁄ quotient, astuce
  // « repérer la forme ») + NOUVEAU : tableaux complets dans ℝ̄, théorèmes 4.22 à 4.25, limite d'une composée (manuel :
  // exploration 14 p. 115, synthèse 14 p. 140–143, exercices *12 b–c, 24 p. 165 et 176).
  {
    id: 'regles-calcul',
    number: 7,
    title: 'Règles de calcul, formes indéterminées et composée',
    kicker: 'somme, produit, quotient de limites dans ℝ̄ — ∞ − ∞, 0 · ∞, 0⁄0, ∞⁄∞ — limite de g ∘ f',
    titreCourt: 'Règles de calcul',
    partie: 'Calculer des limites',
    essentiel: [
      'Il y a trois formes indéterminées. Devant $\\dfrac{0}{0}$, on factorise et on simplifie. Devant $\\dfrac{\\infty}{\\infty}$, on met en évidence le terme de plus haut degré. Devant $\\infty-\\infty$, on prend le terme dominant, ou l\'expression conjuguée s\'il y a des racines carrées.',
    ],
    // ⟨à rédiger (R) : compléter `essentiel` (« les tableaux donnent la limite d'une somme, d'un produit, d'un quotient,
    //   sauf dans quatre cas : ∞ − ∞, 0 · ∞, 0⁄0 et ∞⁄∞ » ; « limite d'une composée : si f(x) → b quand x → a et
    //   g(y) → c quand y → b, alors g(f(x)) → c ») ; `enTroisPhrases` ; 2 à 4 `cartes` (p. ex. « 0 · (+∞) ? → forme
    //   indéterminée », « (−∞) · (−3) ? → +∞ », « lim √(1 + 1⁄x²) en +∞ ? → 1, limite d'une composée »).⟩
    blocks: [
      { kind: 'video', title: 'Formes indéterminées et opérations sur les limites : 0⁄0, ∞⁄∞, ∞ − ∞', youtubeId: 'BdqbQlLk19I' },
      {
        kind: 'para',
        text:
          '**Point en cours de rédaction.** ' +
          'Pour l\'instant, il reprend les tableaux de la 5e (4h). ' +
          'Les tableaux complets et la limite d\'une fonction composée arrivent bientôt.',
      },
      {
        kind: 'intuition',
        label: 'Pourquoi ne peut-on pas juste calculer ?',
        text:
          'Face à $\\infty - \\infty$, tu pourrais croire que ça vaut toujours 0 : « l\'infini ' +
          'moins l\'infini, ça s\'annule ». Faux ! Tout dépend de la **vitesse** à laquelle chaque ' +
          'terme grandit. Selon les fonctions, la différence peut tendre vers un nombre (parfois ' +
          '0), vers $+\\infty$ ou vers $-\\infty$. Elle peut aussi n\'avoir aucune limite. On parle ' +
          'de forme indéterminée : on ne peut pas connaître le résultat d\'avance. C\'est pour ça ' +
          'qu\'une forme indéterminée oblige à un vrai calcul : rien n\'est automatique.',
      },
      {
        kind: 'atelier',
        tag: 'infini-moins-infini-widget',
        label: 'Manipule toi-même — ∞ − ∞ ne vaut rien d\'avance',
        caption:
          'Choisis un couple de fonctions qui partent toutes les deux vers +∞, puis fais grandir x. ' +
          'Selon le couple, leur différence part vers +∞, se rapproche de 3, de 0, ou part vers −∞. ' +
          'Le tableau donne aussi les valeurs pour x = 100, 1 000 et 1 000 000.',
      },
      {
        kind: 'methode',
        label: 'Méthode — 3 formes indéterminées, 3 techniques',
        items: [
          '$\\boldsymbol{\\dfrac{0}{0}}$ — factorise le numérateur et le dénominateur : écris-les comme des produits. Puis simplifie par leur facteur commun.',
          '$\\boldsymbol{\\dfrac{\\infty}{\\infty}}$ — mets en évidence le terme de plus haut degré, au numérateur **et** au dénominateur. Mettre en évidence, c\'est sortir ce terme en facteur, devant une parenthèse.',
          '**∞−∞** — avec des polynômes, mets en évidence le terme dominant. S\'il y a des racines ' +
            'carrées, multiplie par l\'expression conjuguée : pour √A − B, c\'est √A + B.',
        ],
      },
      {
        kind: 'para',
        text:
          'Prends deux fonctions f et g, avec la même cible. Si $\\lim f(x)$ et $\\lim g(x)$ existent, ' +
          'les tableaux ci-dessous donnent la limite de leur somme, de leur produit ou de leur quotient. ' +
          '**Sauf** les cas en rouge : ils sont indéterminés. Ils demandent une des 3 techniques ci-dessus.',
      },
      {
        kind: 'featureTable',
        caption: 'Somme f+g',
        headers: ['lim f', 'lim g', 'lim(f+g)'],
        rows: [
          ['m', 'p', { text: 'm+p', tone: 'good' }],
          ['m', '±∞', { text: '±∞ (même signe)', tone: 'good' }],
          ['+∞', '+∞', { text: '+∞', tone: 'good' }],
          ['−∞', '−∞', { text: '−∞', tone: 'good' }],
          ['+∞', '−∞', { text: 'indét. (∞−∞)', tone: 'bad' }],
        ],
      },
      {
        kind: 'featureTable',
        caption: 'Produit f×g',
        headers: ['lim f', 'lim g', 'lim(f×g)'],
        rows: [
          ['m≠0', '±∞', { text: '±∞ (règle des signes)', tone: 'good' }],
          ['+∞', '+∞', { text: '+∞', tone: 'good' }],
          ['+∞', '−∞', { text: '−∞', tone: 'good' }],
          ['−∞', '−∞', { text: '+∞', tone: 'good' }],
          ['0', '±∞', { text: 'indét. (0×∞)', tone: 'bad' }],
        ],
      },
      {
        kind: 'featureTable',
        caption: 'Quotient f ÷ g',
        headers: ['lim f', 'lim g', 'lim (f⁄g)'],
        rows: [
          ['m', 'p≠0', { text: '$\\dfrac{m}{p}$', tone: 'good' }],
          ['m', '±∞', { text: '0', tone: 'good' }],
          ['m≠0', '0', { text: '±∞ (signe à étudier)', tone: 'good' }],
          ['±∞', 'p≠0', { text: '±∞', tone: 'good' }],
          ['0', '0', { text: 'indét. ($\\frac{0}{0}$)', tone: 'bad' }],
          ['±∞', '±∞', { text: 'indét. ($\\frac{\\infty}{\\infty}$)', tone: 'bad' }],
        ],
      },
      {
        kind: 'astuce',
        label: 'Repérer la forme avant de se lancer dans le calcul',
        text:
          'Remplace d\'abord x par la valeur cible. Si la cible est ±∞, observe plutôt la tendance. ' +
          'Tu sais tout de suite si la forme est **déterminée** ou **indéterminée**. Déterminée : le ' +
          'calcul direct est possible. Indéterminée ($\\dfrac{0}{0}$, $\\dfrac{\\infty}{\\infty}$, $\\infty-\\infty$) : ' +
          'il faut d\'abord transformer l\'expression. ' +
          'Sauter ce diagnostic fait perdre du temps sur des formes qui n\'en avaient pas besoin.',
      },
      // ⟨à rédiger (R) — NOUVEAU, d'après l'exploration 14 et la synthèse 14 :
      //   • `definition` ℝ̄ = ℝ ∪ {−∞ ; +∞} (droite achevée) ; compléter les trois tableaux ci-dessus pour qu'ils soient
      //     ceux du manuel (tableaux 10 à 12 : toutes les cases de m, p, ±∞ ; la case 0 · ∞ ; le quotient « ±∞ ou ⁄ »
      //     selon le signe du dénominateur) — GARDER les trois `featureTable` copiés (mêmes rangs de blocs), les corriger
      //     ligne par ligne ; exploration 14 (fig. 16–17 : lim f = 3, lim g = 2 en −2 → lim(f + g) = 5) ;
      //   • `exempleLibre` « Démonstration — la limite d'une somme est la somme des limites » (cas réel, th. 4.22,
      //     ex. 12 b, ε ⁄ 2 pour chacune — courte) ; énoncés des th. 4.23 (produit) et 4.24 (quotient) ;
      //   • `subheading` « Limite d'une fonction composée » ; `definition` th. 4.25 (fig. 47 refaite) ; exemples
      //     √(1 + 1⁄x²) → 1 en +∞, sin(1⁄x) → 0 en +∞, cos(1⁄x) → 1 en +∞ (ex. 21 b 6) ;
      //   • `attention` ex. 24 : f(x) = x sin(1⁄x) (0 en 0), g(y) = 2 si y ≠ 0, g(0) = 0 : on ne peut PAS appliquer le
      //     théorème à g ∘ f en 0 (f vaut 0 en x = 1 ⁄ (kπ), aussi près de 0 qu'on veut : g(f(x)) saute entre 0 et 2,
      //     pas de limite ; avec la définition B du chapitre, lim g en 0 n'existe pas — c'est l'hypothèse qui manque) ;
      //     facultatif, à garder court.⟩
      // ⟨carte à poser (chantier E) : 56gen70 « Opérations dans ℝ̄ et formes indéterminées » (whereLabel « 70. … »).⟩
      {
        kind: 'entrainement',
        title: 'Limite d’une fonction composée',
        generatorId: '56gen71',
        chantier: '5e-6h',
        description: [
          'Écris la fonction comme une composée g ∘ f, calcule la limite de la fonction intérieure, puis celle de g. Tu travailles avec une racine carrée, un sinus ou un cosinus. Parfois, la fonction n’existe que d’un côté du point. Parfois, il faut d’abord dire si le théorème s’applique.',
        ],
        whereLabel: '5e (6h) → « 71. Limite d’une fonction composée »',
      },
      // ⟨fin-point regles-calcul⟩
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════════════════════
  // Point 8 — blocs du point 1 de la 4h (forme 0⁄0 factorisée, vraie asymptote verticale, racine double, point vide,
  // atelier « nid-de-poule ou gouffre ? », carte 5gen20 → 56gen57) + NOUVEAU : polynôme en a, trois cas d'une
  // rationnelle en a (manuel : exploration 16 p. 116–118, synthèses 15 et 16 p. 143–146, exercices 9 b, 17 série 2,
  // 25 p. 164, 169, 176).
  {
    id: 'rationnelles-reel',
    number: 8,
    title: 'Polynômes et fonctions rationnelles en un réel',
    kicker: 'remplacer x par a ; forme k⁄0 : limite infinie, signe de chaque côté ; forme 0⁄0 : factoriser, point vide',
    titreCourt: 'Rationnelles en un réel',
    partie: 'Calculer des limites',
    essentiel: [
      'Devant la forme $\\dfrac{k}{0}$ avec $k \\neq 0$, la limite est infinie. Son signe se lit à gauche et à droite.',
    ],
    // ⟨à rédiger (R) : compléter `essentiel` (« la limite d'un polynôme en a est f(a) » ; « forme 0⁄0 : on factorise
    //   par x − a et on simplifie — si la limite est finie, la courbe a un point vide ») ; `enTroisPhrases`.⟩
    cartes: [
      { question: '$\\lim\\limits_{x \\to 2} \\dfrac{x^2-5x+6}{x-2}$ ?', reponse: 'Forme $\\dfrac{0}{0}$ : $\\dfrac{(x-2)(x-3)}{x-2} = x-3$, donc la limite vaut $-1$.' },
      { question: '$\\lim\\limits_{x \\to -3^-} \\dfrac{2x-5}{x+3}$ ?', reponse: '$\\dfrac{-11}{0^-} = +\\infty$ : ce n\'est pas une forme indéterminée.' },
    ],
    blocks: [
      { kind: 'video', title: 'Point vide ou asymptote verticale ? Tester le numérateur avant de conclure', youtubeId: 'h6Ft2QTFVk4' },
      // ⟨à rédiger (R) — NOUVEAU, AVANT l'exemple 0⁄0 copié, d'après la synthèse 15 et l'exploration 16 :
      //   • polynôme en a : la limite est f(a) (exemple 7x³ − 5x + 2) ; dire, sans lien, que la question « limite = valeur ? »
      //     sera étudiée avec la continuité, dans un autre chapitre (décision du professeur : continuité HORS chapitre) ;
      //   • `methode` « rationnelle en a : trois cas » (synthèse 16) : dénominateur non nul → on remplace
      //     ((x² − 5) ⁄ (x − 2) en 4 = 11⁄2) ; k⁄0 → infini, signe par un tableau de signes du dénominateur ; 0⁄0 →
      //     factoriser par (x − a) ; exploration 16 : (x² − 5) ⁄ (x − 2) en 2, tableau 7 (1,9… ⁄ 2,1…), « −1⁄0⁻ » = +∞,
      //     « −1⁄0⁺ » = −∞ (calculs.py) ; (5x − 1) ⁄ (x − 3)² en 3 → +∞ des deux côtés ;
      //   • tableau « 1⁄xⁿ et 1⁄(x − a)ⁿ : n pair ⁄ n impair » (featureTable) ;
      //   • exploration 16 b–c : (x² − 5x + 6) ⁄ (x² − 3x + 2) en 2 → −1 ; f et g(x) = (x − 3) ⁄ (x − 1) coïncident sur
      //     dom f mais ne sont pas égales (domaines différents) — trou en (2 ; −1) ; lien avec le point 2 (domaine) ;
      //   • ex. 9 b 1–3 : −7 en 2 ; +∞ en −1⁻ ; 3⁄2 en 1 (calculs.py).⟩
      {
        kind: 'exemple',
        badge: 'forme 0⁄0 — factorisation',
        formula: '$\\displaystyle\\lim_{x \\to 2} \\dfrac{x^2-5x+6}{x-2}$',
        steps: [
          { tag: 'vérifier la forme', text: 'En $x=2$ : numérateur $2^2-5\\cdot 2+6=0$ et dénominateur $2-2=0$ → forme $\\dfrac{0}{0}$, il faut factoriser' },
          { tag: 'factoriser le numérateur — trouver une racine commune avec le dénominateur', text: '$x^2-5x+6 = (x-2)(x-3)$' },
          { tag: 'simplifier, valable pour x≠2', text: '$\\dfrac{(x-2)(x-3)}{x-2} = x-3$' },
        ],
        result: { tag: 'conclusion — limite', text: '$\\displaystyle\\lim_{x \\to 2} \\dfrac{x^2-5x+6}{x-2} = 2-3 = -1$' },
        illustration: {
          kind: 'curvePlot',
          curves: [{ fn: (x) => x - 3, tone: 'accent' }],
          xMin: -2,
          xMax: 6,
          xTicks: [2],
          fixedYRange: { min: -6, max: 3 },
          points: [{ x: 2, y: -1, label: '(2;−1)', tone: 'good', style: 'open', labelPos: 'right' }],
          xAxisLabel: 'x',
          yAxisLabel: 'f(x)',
          caption:
            '$f(x)=\\dfrac{x^2-5x+6}{x-2}$ : une droite $y=x-3$, avec un point vide en $(2\\,;-1)$. C\'est ' +
            'le même mécanisme que le point vide, vu plus loin',
        },
      },
      {
        kind: 'intuition',
        label: 'Pour ne plus confondre les deux',
        text:
          'Deux situations se ressemblent, mais ne sont pas pareilles. Un **point vide** : le ' +
          'numérateur **et** le dénominateur s\'annulent au même endroit. Tu simplifies, et il ne ' +
          'reste qu\'un petit trou invisible dans la courbe, comme un nid-de-poule rebouché. ' +
          'Une **vraie asymptote verticale** : seul le dénominateur s\'annule. La courbe longe alors ' +
          'une droite verticale et s\'envole vers $+\\infty$ ou $-\\infty$. C\'est comme un gouffre, ' +
          'impossible à combler. Le réflexe à avoir : teste toujours le numérateur **avant** de conclure.',
      },
      {
        kind: 'exemple',
        badge: 'vraie asymptote verticale — le numérateur ne s\'annule PAS',
        formula: '$\\displaystyle\\lim_{x \\to -3} \\dfrac{2x-5}{x+3}$, à gauche puis à droite de −3.',
        steps: [
          {
            tag: 'vérifier la forme — dénominateur nul, numérateur non nul',
            text:
              'En $x=-3$ : numérateur $2(-3)-5=-11\\neq 0$ et dénominateur $-3+3=0$ → forme $\\dfrac{-11}{0}$. Ce ' +
              'n\'est **pas** une forme indéterminée. La limite est infinie : il reste à trouver son signe.',
          },
          {
            tag: 'signe du dénominateur de chaque côté de −3',
            text:
              '$x \\to -3^-$ (par exemple $x=-3{,}1$) : $x+3=-0{,}1$, négatif. $x \\to -3^+$ (par exemple $x=-2{,}9$) : $x+3=0{,}1$, positif.',
          },
        ],
        result: {
          tag: 'conclusion — limites à gauche et à droite, de signes opposés',
          text:
            '$\\displaystyle\\lim_{x \\to -3^-} \\dfrac{2x-5}{x+3} = \\dfrac{-11}{0^-} = +\\infty$ ; ' +
            '$\\displaystyle\\lim_{x \\to -3^+} \\dfrac{2x-5}{x+3} = \\dfrac{-11}{0^+} = -\\infty$. ' +
            'Ici, 0⁻ veut dire « vers 0 par les négatifs », et 0⁺ « vers 0 par les positifs ». ' +
            'La droite x=−3 est bien une **asymptote verticale**.',
        },
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: (x) => (2 * x - 5) / (x + 3), tone: 'accent', xMin: -13, xMax: -3.2 },
            { fn: (x) => (2 * x - 5) / (x + 3), tone: 'accent', xMin: -2.8, xMax: 20 },
          ],
          xMin: -13,
          xMax: 20,
          xTicks: [-8, 7],
          fixedYRange: { min: -12, max: 14 },
          verticalAsymptotes: [{ x: -3 }],
          horizontalAsymptotes: [{ y: 2 }],
          textLabels: [
            { x: -12.5, y: 0.6, text: 'y=2', tone: 'faint', anchor: 'start' },
            { x: -3.4, y: -10.8, text: 'x=−3', tone: 'faint', anchor: 'end' },
          ],
          points: [
            { x: -8, y: (2 * -8 - 5) / (-8 + 3), label: 'f(−8)=4,2', tone: 'accent', labelPos: 'below' },
            { x: 7, y: (2 * 7 - 5) / (7 + 3), label: 'f(7)=0,9', tone: 'accent', labelPos: 'above' },
          ],
          xAxisLabel: 'x',
          yAxisLabel: 'f(x)',
          caption:
            '$f(x)=\\dfrac{2x-5}{x+3}$ : asymptote verticale $x=-3$ ($+\\infty$ à gauche, $-\\infty$ à droite) et ' +
            'asymptote horizontale y=2, car deg(N)=deg(D)',
        },
      },
      {
        kind: 'exemple',
        badge: 'racine double au dénominateur — même signe des deux côtés',
        formula: '$\\displaystyle\\lim_{x \\to 1} \\dfrac{x+2}{(x-1)^2}$, à gauche puis à droite de 1.',
        steps: [
          {
            tag: 'vérifier la forme — dénominateur nul, numérateur non nul',
            text: 'En $x=1$ : numérateur $1+2=3\\neq 0$ et dénominateur $(1-1)^2=0$ → forme $\\dfrac{3}{0}$, la limite est infinie. Il reste à trouver son signe.',
          },
          {
            tag: 'signe du dénominateur — un carré',
            text: 'Pour tout $x\\neq 1$, $(x-1)^2>0$ : le dénominateur tend vers $0^+$ à gauche **et** à droite de 1. Un carré ne change jamais de signe. Le nombre 1 est une racine double du dénominateur : il l\'annule, et le facteur x − 1 y est au carré.',
          },
        ],
        result: {
          tag: 'conclusion — le même infini des deux côtés',
          text:
            '$\\displaystyle\\lim_{x \\to 1^-} \\dfrac{x+2}{(x-1)^2} = \\dfrac{3}{0^+} = +\\infty$ et ' +
            '$\\displaystyle\\lim_{x \\to 1^+} \\dfrac{x+2}{(x-1)^2} = \\dfrac{3}{0^+} = +\\infty$, donc ' +
            '$\\displaystyle\\lim_{x \\to 1} \\dfrac{x+2}{(x-1)^2} = +\\infty$ : asymptote verticale $x=1$, ' +
            'la courbe monte des deux côtés. Avec $\\dfrac{x+2}{x-1}$ (racine simple), le dénominateur change ' +
            'de signe en 1 : $-\\infty$ à gauche, $+\\infty$ à droite.',
        },
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: (x) => (x + 2) / (x - 1), tone: 'faint', xMin: -4, xMax: 0.7 },
            { fn: (x) => (x + 2) / (x - 1), tone: 'faint', xMin: 1.27, xMax: 6 },
            { fn: (x) => (x + 2) / ((x - 1) * (x - 1)), tone: 'accent', xMin: -4, xMax: 0.55 },
            { fn: (x) => (x + 2) / ((x - 1) * (x - 1)), tone: 'accent', xMin: 1.45, xMax: 6 },
          ],
          xMin: -4,
          xMax: 6,
          xTicks: [1],
          fixedYRange: { min: -8, max: 12 },
          verticalAsymptotes: [{ x: 1 }],
          textLabels: [{ x: 1.3, y: -7, text: 'x=1', tone: 'faint', anchor: 'start' }],
          xAxisLabel: 'x',
          yAxisLabel: 'f(x)',
          caption:
            'En orange, $\\dfrac{x+2}{(x-1)^2}$ : la courbe part vers $+\\infty$ des deux côtés de $x=1$ ' +
            '(racine double). En gris, $\\dfrac{x+2}{x-1}$ : $-\\infty$ à gauche, $+\\infty$ à droite ' +
            '(racine simple)',
        },
      },
      {
        kind: 'exemple',
        badge: 'point vide — un trou invisible sur le graphique',
        formula: '$\\displaystyle\\lim_{x \\to -3} \\dfrac{x^2-9}{x+3}$, puis décris le graphique de cette fonction.',
        steps: [
          { tag: 'vérifier la forme', text: 'En $x=-3$ : numérateur $(-3)^2-9=0$ et dénominateur $-3+3=0$ → forme $\\dfrac{0}{0}$' },
          { tag: 'factoriser le numérateur — différence de carrés', text: '$x^2-9 = (x-3)(x+3)$' },
          { tag: 'simplifier, valable pour x≠−3', text: '$\\dfrac{(x-3)(x+3)}{x+3} = x-3$' },
        ],
        result: { tag: 'conclusion — limite', text: '$\\displaystyle\\lim_{x \\to -3} \\dfrac{x^2-9}{x+3} = -3-3 = -6$' },
        illustration: {
          kind: 'curvePlot',
          curves: [{ fn: (x) => x - 3, tone: 'accent' }],
          xMin: -8,
          xMax: 5,
          xTicks: [-3],
          fixedYRange: { min: -11, max: 2 },
          points: [{ x: -3, y: -6, label: '(−3;−6)', tone: 'good', style: 'open', labelPos: 'right' }],
          xAxisLabel: 'x',
          yAxisLabel: 'f(x)',
          caption: '$f(x)=\\dfrac{x^2-9}{x+3}$ : une droite $y=x-3$, avec un point vide en $(-3\\,;-6)$. Ce trou est invisible à l\'échelle normale, mais bien réel',
        },
      },
      {
        kind: 'piege',
        label: 'Diviser par (x−a) n\'est valable que pour x≠a',
        text:
          'Dans le premier exemple, la simplification $(x-2)(x-3)/(x-2)=x-3$ n\'est vraie **que** ' +
          'pour $x \\neq 2$. C\'est pour ça qu\'on peut s\'en servir pour calculer ' +
          'une **limite**. On ne demande jamais la valeur **en** x=2, seulement ce qui se passe ' +
          '**autour** de x=2. Mais tu ne peux jamais t\'en servir pour dire que f(2)=−1 ! La fonction ' +
          'f n\'est même pas définie en x=2.',
      },
      {
        kind: 'atelier',
        tag: 'point-vide-ou-asymptote-widget',
        label: 'Manipule toi-même — nid-de-poule ou gouffre ?',
        caption:
          'Règle les deux racines du numérateur. Dès que l\'une d\'elles vaut −3 (la racine du ' +
          'dénominateur), un rond creux vert apparaît : c\'est le point vide, comblé. Sinon, une ligne ' +
          'violette pointillée montre la vraie asymptote : le gouffre, impossible à franchir.',
      },
      {
        kind: 'atelier',
        tag: 'calculatrice-piege-widget',
        label: 'Manipule toi-même : le piège de la calculatrice',
        caption:
          'La machine calcule $\\dfrac{(40 + x^{16})^2 - 1600}{x^{16}}$ telle quelle, avec un nombre fixe de chiffres. ' +
          'Près de 0, ses valeurs deviennent fausses, puis elle affiche 0. ' +
          'Pourtant, cette expression vaut $x^{16} + 80$ pour $x \\neq 0$. Sa limite en 0 est donc 80. ' +
          'Change le nombre de chiffres gardés et suis le calcul pas à pas : simplifie toujours avant de calculer.',
      },
      {
        kind: 'entrainement',
        title: 'Limites, reconnaissance et calcul',
        generatorId: '56gen57',
        description: [
          'Reconnais la nature d’une limite : finie, forme k⁄0 donc infinie, ou forme indéterminée 0⁄0 ou ∞⁄∞.',
          'Puis calcule-la : factorisation, terme dominant mis en évidence ou étude de signe, selon le cas.',
          'S’ajoutent les fonctions du manuel : polynôme, double simplification, puissance de (x − a) au dénominateur.',
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 57. Limites, reconnaissance et calcul »',
      },
      // ⟨fin-point rationnelles-reel⟩
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════════════════════
  // Point 9 — blocs du point 1 de la 4h (terme dominant, atelier, exemples ∞⁄∞, trois autres cas, démonstration des
  // degrés égaux, carte 5gen67 → 56gen58) + NOUVEAU (manuel : explorations 15 et 17 p. 115–119, synthèses 15 et 17
  // p. 144–147, exercices 9 a, 17 séries 1 et 3 p. 164, 169).
  {
    id: 'rationnelles-infini',
    number: 9,
    title: 'Polynômes et fonctions rationnelles à l\'infini',
    kicker: 'mettre en évidence le terme de plus haut degré — trois cas selon les degrés du numérateur et du dénominateur',
    titreCourt: 'Rationnelles à l\'infini',
    partie: 'Calculer des limites',
    // ⟨à rédiger (R) : `essentiel` (« en ±∞, un polynôme a la limite de son terme de plus haut degré (th. 4.26) » ;
    //   « rationnelle : deg N < deg D → 0 ; deg N = deg D → rapport des coefficients dominants ; deg N > deg D → ±∞ ») ;
    //   `enTroisPhrases` ; compléter les cartes (p. ex. « lim (−3x⁴ + 8x − 2) en +∞ ? → −∞ », « lim (8x − 5) ⁄ (x² + 4)
    //   en +∞ ? → 0 »).⟩
    cartes: [
      { question: '$\\lim\\limits_{x \\to +\\infty} \\dfrac{3x^2-5x+1}{x^2+2}$ ?', reponse: '3 : même degré, rapport des coefficients dominants.' },
    ],
    blocks: [
      { kind: 'video', title: 'Calculer des limites : ∞⁄∞, ∞ − ∞ et limite qui n\'existe pas', youtubeId: 'n3lIgfR4_GQ' },
      {
        kind: 'intuition',
        label: 'Pourquoi seul le terme dominant compte',
        text:
          'Prends $3x^2-5x+1$ et compare la taille de ses trois termes. Un terme est un des morceaux ' +
          'qu\'on additionne. Pour $x=10$ : $3x^2=300$, ' +
          '$5x=50$ et $1$. Le terme $3x^2$ pèse déjà 85,5 % du total ($300$ sur $351$). Pour ' +
          '$x=1\\,000$ : $3\\,000\\,000$ contre $5\\,000$ et $1$, soit 99,83 %. Pour $x=10^6$ : ' +
          '99,9998 %. Plus x grandit, plus les autres termes deviennent des **miettes** à côté de ' +
          '$3x^2$. C\'est ce que fait la mise en évidence : ' +
          '$3x^2-5x+1 = 3x^2\\left(1-\\frac{5}{3x}+\\frac{1}{3x^2}\\right)$, et la parenthèse tend ' +
          'vers $1$. À l\'infini, un polynôme se comporte comme son terme dominant. C\'est le terme de ' +
          'plus haut degré : celui où x a le plus grand exposant. Et un quotient se comporte comme ' +
          'le quotient des deux termes dominants.',
      },
      {
        kind: 'atelier',
        tag: 'terme-dominant-widget',
        label: 'Manipule toi-même — le terme dominant écrase les autres',
        caption:
          'Fais grandir x de 1 à 1 000 000. Les barres montrent le poids de chaque terme de ' +
          '3x² − 5x + 1 et de x² + 2. Le terme dominant finit par tout peser. Le quotient se ' +
          'rapproche alors de 3 ÷ 1 = 3.',
      },
      {
        kind: 'exemple',
        badge: 'forme ∞⁄∞ — mise en évidence du terme dominant',
        formula: '$\\displaystyle\\lim_{x \\to +\\infty} \\dfrac{3x^2-5x+1}{x^2+2}$',
        steps: [
          { tag: 'vérifier la forme', text: 'numérateur $\\to +\\infty$ et dénominateur $\\to +\\infty$ : les deux partent vers l\'infini → forme $\\dfrac{\\infty}{\\infty}$' },
          {
            tag: 'mettre x² en évidence au numérateur ET au dénominateur',
            text: '$\\dfrac{3x^2-5x+1}{x^2+2} = \\dfrac{x^2(3-5/x+1/x^2)}{x^2(1+2/x^2)} = \\dfrac{3-5/x+1/x^2}{1+2/x^2}$',
          },
        ],
        result: { tag: 'passer à la limite — chaque terme en 1⁄x, 1⁄x² tend vers 0', text: '$\\displaystyle\\lim_{x \\to +\\infty} = \\dfrac{3}{1} = 3$' },
        illustration: {
          kind: 'curvePlot',
          curves: [{ fn: (x) => (3 * x * x - 5 * x + 1) / (x * x + 2), tone: 'accent' }],
          xMin: 0,
          xMax: 22,
          xTicks: [4, 20],
          fixedYRange: { min: -0.8, max: 4 },
          horizontalAsymptotes: [{ y: 3, label: 'y=3' }],
          points: [
            { x: 4, y: (3 * 16 - 20 + 1) / (16 + 2), label: 'f(4)≈1,61', tone: 'accent', labelPos: 'right' },
            { x: 20, y: (3 * 400 - 100 + 1) / (400 + 2), label: 'f(20)≈2,74', tone: 'accent', labelPos: 'below' },
          ],
          xAxisLabel: 'x',
          yAxisLabel: 'f(x)',
          caption: '$f(x)=\\dfrac{3x^2-5x+1}{x^2+2}$ : plus x augmente, plus la courbe se rapproche de $y=3$. Elle passe un moment sous l\'axe des x (entre 0,23 et 1,43 environ), puis remonte. Elle croise $y=3$ une seule fois, en $x=-1$, en dehors du dessin.',
        },
      },
      {
        kind: 'exemple',
        badge: 'terme dominant — trois autres cas',
        formula:
          'Calcule $\\displaystyle\\lim_{x \\to -\\infty} \\dfrac{2x^3-x}{x^2+1}$, puis ' +
          '$\\displaystyle\\lim_{x \\to +\\infty} \\dfrac{5x+1}{x^2-3}$, puis ' +
          '$\\displaystyle\\lim_{x \\to +\\infty} (x^3-5x^2)$.',
        steps: [
          {
            tag: 'premier cas — degré plus grand en haut : x³ et x² en évidence',
            text: '$\\dfrac{2x^3-x}{x^2+1} = \\dfrac{x^3\\left(2-\\frac{1}{x^2}\\right)}{x^2\\left(1+\\frac{1}{x^2}\\right)} = x\\cdot\\dfrac{2-\\frac{1}{x^2}}{1+\\frac{1}{x^2}}$',
          },
          {
            tag: 'passer à la limite — le signe vient de x',
            text: 'Quand $x \\to -\\infty$, la fraction tend vers $\\dfrac{2}{1}=2>0$ et $x \\to -\\infty$ : le produit tend vers $-\\infty$.',
          },
          {
            tag: 'deuxième cas — degré plus grand en bas : x et x² en évidence',
            text: '$\\dfrac{5x+1}{x^2-3} = \\dfrac{x\\left(5+\\frac{1}{x}\\right)}{x^2\\left(1-\\frac{3}{x^2}\\right)} = \\dfrac{1}{x}\\cdot\\dfrac{5+\\frac{1}{x}}{1-\\frac{3}{x^2}}$ : $\\dfrac{1}{x} \\to 0$ pendant que la fraction tend vers $5$, donc le produit tend vers $0\\cdot 5=0$.',
          },
          {
            tag: 'troisième cas — ∞−∞ entre deux termes d\'un polynôme',
            text: '$x^3 \\to +\\infty$ et $-5x^2 \\to -\\infty$ : forme $\\infty-\\infty$. Mets $x^3$ en évidence : $x^3-5x^2 = x^3\\left(1-\\dfrac{5}{x}\\right)$, avec $x^3 \\to +\\infty$ et $1-\\dfrac{5}{x} \\to 1$.',
          },
        ],
        result: {
          tag: 'conclusion — le terme dominant gagne',
          text:
            '$\\displaystyle\\lim_{x \\to -\\infty} \\dfrac{2x^3-x}{x^2+1} = -\\infty$ ; ' +
            '$\\displaystyle\\lim_{x \\to +\\infty} \\dfrac{5x+1}{x^2-3} = 0$ ; ' +
            '$\\displaystyle\\lim_{x \\to +\\infty} (x^3-5x^2) = +\\infty$. Le signe de l\'infini se lit ' +
            'sur le terme dominant. Si le degré qui reste est impair, regarde aussi le signe de x.',
        },
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — degrés égaux : la limite vaut le rapport des coefficients dominants',
        blocks: [
          {
            kind: 'para',
            text:
              'Prends $f(x)=\\dfrac{ax^2+bx+c}{a\'x^2+b\'x+c\'}$, avec $a\\neq 0$ et $a\'\\neq 0$. Le ' +
              'degré est 2 en haut et en bas. On veut montrer que $\\displaystyle\\lim_{x \\to +\\infty} f(x)' +
              ' = \\lim_{x \\to -\\infty} f(x) = \\dfrac{a}{a\'}$.',
          },
          {
            kind: 'para',
            text:
              '**1.** Pour $x\\neq 0$, mets $x^2$ en évidence au numérateur : ' +
              '$ax^2+bx+c = x^2\\left(a+\\dfrac{b}{x}+\\dfrac{c}{x^2}\\right)$. Vérifie en développant : ' +
              '$x^2\\cdot\\dfrac{b}{x} = bx$ et $x^2\\cdot\\dfrac{c}{x^2} = c$.',
          },
          {
            kind: 'para',
            text:
              '**2.** De même au dénominateur : ' +
              '$a\'x^2+b\'x+c\' = x^2\\left(a\'+\\dfrac{b\'}{x}+\\dfrac{c\'}{x^2}\\right)$.',
          },
          {
            kind: 'para',
            text:
              '**3.** Simplifie par $x^2$, qui n\'est pas nul : ' +
              '$f(x) = \\dfrac{a+\\frac{b}{x}+\\frac{c}{x^2}}{a\'+\\frac{b\'}{x}+\\frac{c\'}{x^2}}$.',
          },
          {
            kind: 'para',
            text:
              '**4.** Calcule la limite, en $+\\infty$ comme en $-\\infty$. Les limites de référence ' +
              'donnent $\\dfrac{1}{x} \\to 0$ et $\\dfrac{1}{x^2} \\to 0$. Multipliés par une constante, ' +
              '$\\dfrac{b}{x}$, $\\dfrac{c}{x^2}$, $\\dfrac{b\'}{x}$ et $\\dfrac{c\'}{x^2}$ tendent donc ' +
              'tous vers $0$. Le numérateur tend vers $a+0+0=a$, le dénominateur vers $a\'+0+0=a\'$.',
          },
          {
            kind: 'para',
            text:
              '**5.** C\'est le quotient de deux limites finies, avec $a\'\\neq 0$ au dénominateur. La ' +
              'première ligne du tableau du quotient donne : $\\displaystyle\\lim_{x \\to \\pm\\infty} f(x) = \\dfrac{a}{a\'}$.',
          },
          {
            kind: 'para',
            text:
              '**Conclusion.** Quand les degrés sont égaux, seuls les coefficients dominants comptent. ' +
              'Tous les autres termes sont divisés par une puissance de x : ils tendent vers 0. La même preuve ' +
              'marche pour n\'importe quel degré $n$, en mettant $x^n$ en évidence. Exemple : ' +
              '$\\dfrac{3x^2-5x+1}{x^2+2} \\to \\dfrac{3}{1} = 3$.',
          },
        ],
      },
      // ⟨à rédiger (R) — NOUVEAU, d'après les explorations 15 et 17 et les synthèses 15 et 17 :
      //   • th. 4.26 (plus haut degré) énoncé ; exploration 15 : x⁴ + 3x³ − 2x + 1 → +∞ en ±∞ ; 7x³ − 5x + 2 → ±∞ ;
      //   • exploration 17 : (3x² − 7x + 2) ⁄ (x² − x − 6) → 3 en ±∞ (fig. 21 : asymptote horizontale y = 3) ;
      //     8x ⁄ (3x² + 1) → 0 ; (x² − 5) ⁄ (x − 2) → ±∞ ; `methode` « les trois cas » (synthèse 17) en tableau ;
      //   • ex. 9 a (justifier : x³⁄3 − 5x² + 1 → +∞ ; 5x² − 4x³ + 2 → +∞ en −∞ ; −3x⁴ + 8x − 2 → −∞ ; 2x³ + 7x → −∞ en −∞) ;
      //     ex. 9 b 4–6 (+∞ ; 0 ; −4) ; ex. 17 série 3 e–f : des racines carrées dans le terme dominant (x√x a le
      //     degré 3⁄2) — à garder court ; tout recalculé (calculs.py).⟩
      {
        kind: 'entrainement',
        title: 'Détective d’erreurs : limites',
        generatorId: '56gen58',
        chantier: '5e-6h',
        description: [
          'La résolution d’un élève contient une seule ligne fausse. Trouve la ligne, nomme l’erreur, puis corrige la résolution.',
          'L’erreur peut être « ∞⁄∞ = 1 », « ∞ − ∞ = 0 », un signe de 0⁺ ou 0⁻ faux, ou une simplification interdite.',
          'Ou bien : √(x²) = x en −∞, degrés mal comparés, asymptote oblique prise pour une horizontale, limite à gauche ou à droite oubliée.',
          'Erreurs du manuel en plus : « 0 · ∞ = 0 », sin u ⁄ u qui tendrait vers 0 en 0, signe de xⁿ en −∞.',
          'Ou encore : « la limite vaut f(p) » en un nombre p où f n’existe pas.',
        ],
        whereLabel: '5e (6h) → « 58. Détective d’erreurs : limites »',
      },
      // ⟨fin-point rationnelles-infini⟩
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════════════════════
  // Point 10 — blocs du point 1 de la 4h (trois exemples avec l'expression conjuguée, racine en −∞, carte 5gen64 →
  // 56gen59) + NOUVEAU (manuel : synthèse 18 p. 147–148, exercices 17 séries 4, 5, *8 et 18 p. 169–172).
  {
    id: 'binome-conjugue',
    number: 10,
    title: 'Racines carrées : le binôme conjugué',
    kicker: 'multiplier par l\'expression conjuguée : (A − B)(A + B) = A² − B² ; en −∞, √(x²) = |x| = −x ; paramètre r',
    titreCourt: 'Binôme conjugué',
    partie: 'Calculer des limites',
    essentiel: [
      'Devant $\\infty-\\infty$ avec des racines carrées, on multiplie par l\'expression conjuguée. En $-\\infty$, $\\sqrt{x^2} = |x| = -x$.',
    ],
    // ⟨à rédiger (R) : compléter `essentiel` (« discuter selon r : chercher les valeurs de r qui donnent 0⁄0 ») ;
    //   `enTroisPhrases` ; compléter les cartes (p. ex. « lim (√(x² + 4) − √(x² − 4)) en +∞ ? → 0 », « en −∞, √(x²)
    //   vaut ? → −x »).⟩
    cartes: [
      { question: '$\\lim\\limits_{x \\to +\\infty} \\left[\\sqrt{x^2+4x} - x\\right]$ ?', reponse: 'Conjuguée : $\\dfrac{4x}{\\sqrt{x^2+4x}+x}$, puis terme dominant : la limite vaut 2, pas 0.' },
    ],
    blocks: [
      {
        kind: 'exemple',
        badge: 'forme ∞−∞ — expression conjuguée',
        formula: '$\\displaystyle\\lim_{x \\to +\\infty} [\\sqrt{x^2+1} - x]$',
        steps: [
          { tag: 'vérifier la forme', text: 'Les deux termes $\\sqrt{x^2+1}$ et x tendent vers +∞ : c\'est la forme ∞−∞. Impossible de conclure directement.' },
          {
            tag: 'multiplier par l\'expression conjuguée',
            text: '$\\sqrt{x^2+1} - x = \\dfrac{(\\sqrt{x^2+1}-x)(\\sqrt{x^2+1}+x)}{\\sqrt{x^2+1}+x} = \\dfrac{x^2+1-x^2}{\\sqrt{x^2+1}+x} = \\dfrac{1}{\\sqrt{x^2+1}+x}$',
          },
        ],
        result: { tag: 'passer à la limite — le dénominateur tend vers +∞', text: '$\\displaystyle\\lim_{x \\to +\\infty} = 0$' },
        illustration: {
          kind: 'curvePlot',
          curves: [{ fn: (x) => Math.sqrt(x * x + 1) - x, tone: 'accent' }],
          xMin: 0,
          xMax: 20,
          // Pas de graduation en x=10 : coïncide avec le point f(10) juste en dessous, qui
          // affiche déjà cette valeur — chevauchement constaté à l'écran.
          xTicks: [],
          fixedYRange: { min: 0, max: 1.1 },
          horizontalAsymptotes: [{ y: 0, label: 'y=0' }],
          points: [
            // 'right' plutôt que 'above' par défaut : x=0 coïncide avec l'axe des y, "f(0)=1"
            // en 'above' chevauchait l'étiquette "f(x)" de l'axe — chevauchement constaté.
            { x: 0, y: 1, label: 'f(0)=1', tone: 'accent', labelPos: 'right' },
            { x: 10, y: Math.sqrt(101) - 10, label: 'f(10)≈0,05', tone: 'accent', labelPos: 'below' },
          ],
          xAxisLabel: 'x',
          yAxisLabel: 'f(x)',
          caption:
            '$f(x)=\\sqrt{x^2+1}-x$ : la courbe descend. Plus x augmente, plus elle se rapproche de 0, ' +
            'donc de l\'axe des x lui-même',
        },
      },
      {
        kind: 'exemple',
        badge: 'forme 0⁄0 avec une racine — conjuguée au numérateur',
        formula: '$\\displaystyle\\lim_{x \\to 4} \\dfrac{\\sqrt{x}-2}{x-4}$',
        steps: [
          {
            tag: 'vérifier la forme',
            text: 'En $x=4$ : numérateur $\\sqrt{4}-2=0$ et dénominateur $4-4=0$ → forme $\\dfrac{0}{0}$. Aucun facteur commun visible : la racine carrée le cache.',
          },
          {
            tag: 'multiplier en haut et en bas par la conjuguée √x + 2',
            text: '$\\dfrac{\\sqrt{x}-2}{x-4} = \\dfrac{(\\sqrt{x}-2)(\\sqrt{x}+2)}{(x-4)(\\sqrt{x}+2)} = \\dfrac{x-4}{(x-4)(\\sqrt{x}+2)}$, car $(\\sqrt{x}-2)(\\sqrt{x}+2) = (\\sqrt{x})^2-2^2 = x-4$',
          },
          { tag: 'simplifier, valable pour x≠4', text: '$\\dfrac{x-4}{(x-4)(\\sqrt{x}+2)} = \\dfrac{1}{\\sqrt{x}+2}$' },
        ],
        result: {
          tag: 'conclusion — limite',
          text: '$\\displaystyle\\lim_{x \\to 4} \\dfrac{\\sqrt{x}-2}{x-4} = \\dfrac{1}{\\sqrt{4}+2} = \\dfrac{1}{4}$',
        },
      },
      {
        kind: 'exemple',
        badge: 'forme ∞−∞ avec une limite non nulle — conjuguée, puis terme dominant',
        formula: '$\\displaystyle\\lim_{x \\to +\\infty} \\left[\\sqrt{x^2+4x} - x\\right]$',
        steps: [
          { tag: 'vérifier la forme', text: '$\\sqrt{x^2+4x} \\to +\\infty$ et $x \\to +\\infty$ → forme $\\infty-\\infty$' },
          {
            tag: 'multiplier par l\'expression conjuguée',
            text: '$\\sqrt{x^2+4x}-x = \\dfrac{\\left(\\sqrt{x^2+4x}-x\\right)\\left(\\sqrt{x^2+4x}+x\\right)}{\\sqrt{x^2+4x}+x} = \\dfrac{x^2+4x-x^2}{\\sqrt{x^2+4x}+x} = \\dfrac{4x}{\\sqrt{x^2+4x}+x}$. C\'est une nouvelle forme $\\dfrac{\\infty}{\\infty}$.',
          },
          {
            tag: 'mettre x en évidence, sous la racine aussi (x > 0)',
            text: '$\\sqrt{x^2+4x} = \\sqrt{x^2\\left(1+\\frac{4}{x}\\right)} = x\\sqrt{1+\\frac{4}{x}}$, donc $\\dfrac{4x}{x\\sqrt{1+\\frac{4}{x}}+x} = \\dfrac{4}{\\sqrt{1+\\frac{4}{x}}+1}$',
          },
        ],
        result: {
          tag: 'passer à la limite — 4⁄x tend vers 0',
          text: '$\\displaystyle\\lim_{x \\to +\\infty} \\left[\\sqrt{x^2+4x}-x\\right] = \\dfrac{4}{\\sqrt{1}+1} = 2$ : cette fois, l\'écart ne tend pas vers 0.',
        },
        illustration: {
          kind: 'curvePlot',
          curves: [{ fn: (x) => Math.sqrt(x * x + 4 * x) - x, tone: 'accent' }],
          xMin: 0,
          xMax: 40,
          xTicks: [20, 40],
          fixedYRange: { min: 0, max: 2.6 },
          horizontalAsymptotes: [{ y: 2, label: 'y=2' }],
          points: [{ x: 10, y: Math.sqrt(140) - 10, label: 'f(10)≈1,83', tone: 'accent', labelPos: 'below' }],
          xAxisLabel: 'x',
          yAxisLabel: 'f(x)',
          caption:
            '$f(x)=\\sqrt{x^2+4x}-x$ : l\'écart entre $\\sqrt{x^2+4x}$ et $x$ se rapproche de $2$, ' +
            'pas de $0$. La conjuguée seule ne donne pas la limite : il faut finir le calcul',
        },
      },
      {
        kind: 'exemple',
        badge: 'racine en −∞ — √(x²) = |x| = −x',
        formula: 'Calcule $\\lim\\limits_{x\\to-\\infty}\\dfrac{\\sqrt{x^2+1}}{x}$.',
        steps: [
          { tag: 'forme', text: 'Numérateur $\\to+\\infty$, dénominateur $\\to-\\infty$ : forme $\\dfrac{\\infty}{\\infty}$.' },
          { tag: 'mettre x² en évidence sous la racine', text: '$\\sqrt{x^2+1}=\\sqrt{x^2\\left(1+\\dfrac{1}{x^2}\\right)}=\\sqrt{x^2}\\,\\sqrt{1+\\dfrac{1}{x^2}}$' },
          { tag: 'en −∞, x < 0', text: '$\\sqrt{x^2}=|x|=-x$ (et non $x$, qui est négatif). La valeur absolue enlève le signe moins.' },
          { tag: 'simplifier', text: '$\\dfrac{\\sqrt{x^2+1}}{x}=\\dfrac{-x\\sqrt{1+\\frac{1}{x^2}}}{x}=-\\sqrt{1+\\dfrac{1}{x^2}}$' },
        ],
        result: { tag: 'conclusion', text: '$\\lim\\limits_{x\\to-\\infty}\\dfrac{\\sqrt{x^2+1}}{x}=-\\sqrt{1+0}=-1$ (en $+\\infty$, la même limite vaut $1$ : il faut lire $-\\infty$ et $+\\infty$ séparément).' },
      },
      // ⟨à rédiger (R) — NOUVEAU, d'après la synthèse 18 et l'exercice 17 :
      //   • exemple de la synthèse 18 : √(2x² − 3x) − √(2x² + 5x) en +∞ → −8x ⁄ (√(2x² − 3x) + √(2x² + 5x)) → −2√2
      //     (calculs.py) ; pourquoi la mise en évidence seule donne « (+∞) · 0 » (encore indéterminé) ;
      //   • ex. 17 série 5 a (exercice résolu du manuel) : (√(5x² − 7x) − √(x² + 9)) ⁄ (2x + √(4x² − 7)) en −∞ → −∞ ;
      //     pour x < 0, 2x − √(4x² − 7) = 2x(1 + √(1 − 7 ⁄ (4x²))) — le manuel écrit √(1 + 7 ⁄ x²) : ne pas recopier
      //     (la limite ne change pas) ;
      //   • *série 8 (facultatif) : racines cubiques avec (a − b)(a² + ab + b²) = a³ − b³ ;
      //   • `subheading` « Discuter selon un paramètre » (ex. 18) : (2x − 3r) ⁄ (3x² − 12) en 2 — si r = 4⁄3, forme 0⁄0
      //     et limite 1⁄6 ; sinon limite infinie, signe selon le côté et le signe de 4 − 3r (calculs.py) ; puis un cas
      //     avec racine (ex. 18 b, r = 2 et r = −2 à part).⟩
      {
        kind: 'entrainement',
        title: 'Limites avec racines carrées : expression conjuguée',
        generatorId: '56gen59',
        chantier: '5e-6h',
        description: [
          'Trois formes : ∞ − ∞ (différence de deux racines carrées, aussi avec un coefficient devant x²), 0⁄0 et ∞⁄∞ en −∞. ' +
            'Reconnais la forme, multiplie par l’expression conjuguée, puis simplifie et conclus par une valeur exacte. ' +
            'Nouveau : une racine au numérateur et une au dénominateur, avec deux expressions conjuguées.',
        ],
        whereLabel: '5e (6h) → « 59. Limites avec racines carrées : expression conjuguée »',
      },
      {
        kind: 'entrainement',
        title: 'Discuter une limite selon un paramètre r',
        generatorId: '56gen72',
        chantier: '5e-6h',
        description: [
          'La fonction contient un nombre r inconnu. Trouve la valeur (ou les valeurs) de r qui donnent la forme 0 ⁄ 0. Calcule la limite dans ce cas, puis dans les autres cas. Attention : √(r²) = |r|, et le signe peut dépendre de r.',
        ],
        whereLabel: '5e (6h) → « 72. Discuter une limite selon un paramètre r »',
      },
      // ⟨fin-point binome-conjugue⟩
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════════════════════
  // Point 11 — NOUVEAU (manuel : exploration 19 p. 121–122, synthèse 23 p. 158–159, exercice 21 p. 174–175).
  {
    id: 'limites-trigonometriques',
    number: 11,
    title: 'Limites des fonctions trigonométriques',
    kicker: 'sin et cos n\'ont pas de limite en ±∞ ; asymptotes de tan ; lim sin x ⁄ x = 1 en 0',
    titreCourt: 'Limites trigonométriques',
    partie: 'Calculer des limites',
    // ⟨à rédiger (R) : `essentiel` (« sin x et cos x n'ont pas de limite en ±∞ ; tan x → +∞ quand x → (π⁄2)⁻ et −∞
    //   quand x → (π⁄2)⁺ : asymptotes x = π⁄2 + kπ » ; « lim sin x ⁄ x = 1 en 0, x en radians ») ; `enTroisPhrases` ;
    //   2 à 4 `cartes` (p. ex. « lim sin 2x ⁄ x en 0 ? → 2 », « lim tan x ⁄ x en 0 ? → 1 », « lim (1 − cos x) ⁄ x en 0 ?
    //   → 0 », « lim cos(1 ⁄ x) en +∞ ? → 1 »).⟩
    utilise: [
      {
        cible: '5e-6h/fonctions-trigonometriques#tangente',
        poids: 'indispensable',
        rappel: '$\\tan x = \\dfrac{\\sin x}{\\cos x}$, définie si $x \\neq \\dfrac{\\pi}{2} + k\\pi$ : en ces réels, la courbe a des asymptotes verticales. Période $\\pi$.',
      },
      {
        cible: '5e-6h/fonctions-trigonometriques#sinus-cosinus',
        poids: 'utile',
        rappel: 'Les fonctions sin et cos ont pour domaine $\\mathbb{R}$, pour période $2\\pi$ et pour ensemble image $[-1\\,;1]$.',
      },
    ],
    blocks: [
      {
        kind: 'para',
        text:
          '**Point en cours de rédaction.** ' +
          'Les limites de sinus, cosinus et tangente arrivent bientôt.',
      },
      // ⟨à rédiger (R) — d'après l'exploration 19 (p. 121–122), la synthèse 23 (p. 158–159) et l'exercice 21 :
      //   • sin et cos en ±∞ : les valeurs oscillent entre −1 et 1, pas de limite (exploration 19 a–b) ; tan : période π,
      //     lim en (π⁄2)⁻ = +∞, en (π⁄2)⁺ = −∞, asymptotes x = π⁄2 + kπ — le manuel renvoie à « chap. 3, synth. 7, p. 83 » :
      //     écrire un lien nommé [[5e-6h/fonctions-trigonometriques#tangente|la fonction tangente]], jamais de numéro ;
      //   • `application` « le pendule » (exploration 19 c–d + exploration 5) : force tangentielle |P sin α| ; pour de petites
      //     oscillations, les techniciens la remplacent par |P · α| (α en radians) : sin x ≈ x près de 0 ; figure 24
      //     (forces) en schéma simple ou texte seul ;
      //   • sin x ⁄ x en 0 : « 0⁄0 », pas de factorisation possible ; tableau 9 (x = ±0,5 ; ±0,2 ; ±0,1 ; ±0,01 ; ±0,001 ;
      //     ±0,0001 → 0,9588510772 ; 0,9933466540 ; 0,9983341665 ; 0,9999833334 ; 0,9999998333 ; 0,9999999983, calculs.py ;
      //     mêmes valeurs à gauche : fonction paire) ; figures 25 (sin x ⁄ x sur [−3π ; 4π], point vide en (0 ; 1)) et 26
      //     (zoom sur [−1 ; 1]) en `curvePlot` ;
      //   • `exempleLibre` « Démonstration — lim sin x ⁄ x = 1 » (synthèse 23 a–b) : sur ]0 ; π⁄2[, sin x < x < tan x
      //     (fig. 56 graphes ; fig. 57 cercle : MB < arc AM < AT) ; diviser par sin x > 0 → cos x < sin x ⁄ x < 1 ;
      //     THÉORÈME DU SANDWICH (point 6) en 0⁺ → 1 (le manuel « prend la limite » de chaque membre avant de savoir
      //     qu'elle existe : écrire directement le sandwich) ; côté gauche par parité (sin(−x) ⁄ (−x) = sin x ⁄ x) ;
      //     dire honnêtement, comme le manuel, que l'inégalité sin x < x < tan x est lue sur la figure ;
      //   • ex. 21 a : sin 2x ⁄ x → 2 ; tan x ⁄ x → 1 ; sin x ⁄ (2x) → 1⁄2 ; sin 3x ⁄ (2x) → 3⁄2 ; 3 sin x ⁄ (4x) → 3⁄4 ;
      //     (1 − cos x) ⁄ x → 0 ; ex. 21 b : 1 ⁄ sin x en 0 (−∞ ⁄ +∞) ; 1 ⁄ cos x en π⁄2 et 3π⁄2 ; (1 − cos x) ⁄ sin x → 0 ;
      //     2x ⁄ (tan x + 1) en −π⁄4 (+∞ à gauche, −∞ à droite) ; cos(1⁄x) → 1 en +∞ ; x + sin x → −∞ en −∞ (calculs.py).
      //   Calculatrice : Casio Graph Math+, mode Radian obligatoire pour le tableau.⟩
      {
        kind: 'atelier',
        tag: 'sinus-tangente-cercle-widget',
        label: 'Manipule toi-même : sin x, x et tan x sur le cercle',
        caption:
          'Sur le cercle de rayon 1, $[MB]$ mesure $\\sin x$, l\'arc $AM$ mesure $x$ et $[AT]$ mesure $\\tan x$. ' +
          'À droite, les trois longueurs sont mises côte à côte : $\\sin x < x < \\tan x$. ' +
          'En bas, $\\cos x$ et $\\dfrac{\\sin x}{x}$ sont placés entre 0 et 1. ' +
          'Rapproche $x$ de 0 : les deux se resserrent vers 1. C\'est le théorème du sandwich.',
      },
      {
        kind: 'entrainement',
        title: 'sin x ⁄ x et limites trigonométriques',
        generatorId: '56gen73',
        chantier: '5e-6h',
        description: [
          'En 0, fais apparaître sin u ⁄ u, qui tend vers 1. Lève une forme 0 ⁄ 0 avec 1 + cos x. Donne les limites à gauche et à droite de 1 ⁄ sin x, 1 ⁄ cos x ou tan x. En l’infini, choisis le bon outil : sandwich, composée ou comparaison. Les angles sont en radians.',
        ],
        whereLabel: '5e (6h) → « 73. sin x ⁄ x et limites trigonométriques »',
      },
      // ⟨fin-point limites-trigonometriques⟩
    ],
  },
]

export const recapItemsCalculer: string[] = [
  '**Limites et formes indéterminées** — $\\dfrac{0}{0}$ se résout par factorisation, puis ' +
    'simplification. Elle peut révéler un point vide, invisible sur le graphique. ' +
    'Avec des polynômes, $\\dfrac{\\infty}{\\infty}$ et $\\infty-\\infty$ : mets en évidence le terme ' +
    'de plus haut degré. Avec des racines carrées, $\\infty-\\infty$ : multiplie par l\'expression conjuguée. ' +
    'Repère toujours la forme **avant** de choisir la technique. Dans les cas déterminés, le tableau ' +
    'des opérations (somme, produit, quotient) donne le résultat direct. Même si $f(a)$ est définie, ' +
    '$\\lim\\limits_{x \\to a} f(x)$ n\'existe pas forcément : c\'est le cas d\'un saut.',
  // ⟨à rédiger (R) : puces **Règles dans** $\boldsymbol{\overline{\mathbb{R}}}$ (quatre formes indéterminées, composée),
  //   **Polynômes et rationnelles** (f(a), trois cas en a ; plus haut degré en ±∞), **Paramètre** r, **Trigonométrie**
  //   (sin x ⁄ x → 1, tan et ses asymptotes). En KaTeX.⟩
]

export const formulaireGroupesCalculer: FormulaireGroupe[] = [
  {
    title: 'Formes indéterminées',
    formulas: [
      { text: '$\\dfrac{0}{0}$ — factoriser le facteur commun, puis simplifier' },
      { text: '$\\dfrac{\\infty}{\\infty}$ — mettre en évidence le terme de plus haut degré, au numérateur et au dénominateur' },
      { text: '∞−∞ — terme dominant (polynômes) ou expression conjuguée (racines)' },
    ],
  },
  // ⟨à rédiger (R) : groupes « Opérations dans ℝ̄ », « Limite d'une composée », « Limites trigonométriques »
  //   (lim sin x ⁄ x = 1, lim sin(ax) ⁄ x = a) — seulement ce que demandent 56gen57–59 et 56gen70–73.⟩
]
