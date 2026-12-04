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
      "Les tableaux donnent la limite d'une somme, d'un produit ou d'un quotient. Quatre cas restent indéterminés : $\\infty-\\infty$, $0\\cdot\\infty$, $\\dfrac{0}{0}$ et $\\dfrac{\\infty}{\\infty}$.",
      "Devant une forme indéterminée, on transforme l'expression : factoriser, mettre en évidence, ou multiplier par l'expression conjuguée.",
      'Limite d\'une composée : si $f(x) \\to b$ quand $x \\to a$, et si $g(y) \\to c$ quand $y \\to b$, alors $g(f(x)) \\to c$.',
    ],
    enTroisPhrases: [
      "Des règles donnent la limite d'une somme, d'un produit ou d'un quotient.",
      'Quatre cas restent indéterminés : $\\infty-\\infty$, $0\\cdot\\infty$, $\\dfrac{0}{0}$ et $\\dfrac{\\infty}{\\infty}$.',
      "Pour une composée, cherche d'abord la limite de l'étage intérieur.",
    ],
    cartes: [
      { question: '$0 \\cdot (+\\infty)$ ?', reponse: "Une forme indéterminée : il faut transformer l'expression avant de conclure." },
      { question: '$(-\\infty) \\cdot (-3)$ ?', reponse: '$+\\infty$ : règle des signes, « moins par moins donne plus ».' },
      { question: '$\\dfrac{-5}{0^+}$ ?', reponse: '$-\\infty$ : un nombre négatif divisé par un tout petit nombre positif.' },
      {
        question: '$\\lim\\limits_{x \\to +\\infty} \\sqrt{1+\\dfrac{1}{x^2}}$ ?',
        reponse: "1 : l'étage intérieur $1+\\dfrac{1}{x^2}$ tend vers 1, puis $\\sqrt{1} = 1$. C'est la limite d'une composée.",
      },
    ],
    blocks: [
      { kind: 'video', title: 'Formes indéterminées et opérations sur les limites : 0⁄0, ∞⁄∞, ∞ − ∞', youtubeId: 'BdqbQlLk19I' },
      {
        kind: 'para',
        text:
          'Dans ce point, tu calcules une limite sans tableau de valeurs, grâce à des règles. ' +
          'Une limite peut valoir un réel, $+\\infty$ ou $-\\infty$. ' +
          'On range toutes ces valeurs dans un seul ensemble : la **droite achevée** ' +
          '$\\overline{\\mathbb{R}} = \\mathbb{R} \\cup \\{-\\infty\\,;+\\infty\\}$. ' +
          'C\'est la droite des réels, complétée par ses deux bouts infinis. ' +
          'Attention : $+\\infty$ et $-\\infty$ ne sont pas des réels.',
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
        label: 'Méthode — 4 formes indéterminées, leurs techniques',
        items: [
          '$\\boldsymbol{\\dfrac{0}{0}}$ — factorise le numérateur et le dénominateur : écris-les comme des produits. Puis simplifie par leur facteur commun.',
          '$\\boldsymbol{\\dfrac{\\infty}{\\infty}}$ — mets en évidence le terme de plus haut degré, au numérateur **et** au dénominateur. Mettre en évidence, c\'est sortir ce terme en facteur, devant une parenthèse.',
          '**∞−∞** — avec des polynômes, mets en évidence le terme dominant. S\'il y a des racines ' +
            'carrées, multiplie par l\'expression conjuguée : pour √A − B, c\'est √A + B.',
          '$\\boldsymbol{0\\cdot\\infty}$ — écris le produit comme un quotient, puis simplifie. Par exemple, en ' +
            '$+\\infty$, $x \\cdot \\dfrac{1}{x^2}$ a la forme $(+\\infty) \\cdot 0$. Or $x \\cdot \\dfrac{1}{x^2} = ' +
            '\\dfrac{1}{x}$, qui tend vers 0.',
        ],
      },
      {
        kind: 'para',
        text:
          'Prends deux fonctions $f$ et $g$, et une même cible $a$ : un réel, $+\\infty$ ou $-\\infty$. ' +
          'Si leurs limites en $a$ existent dans $\\overline{\\mathbb{R}}$, les tableaux donnent la limite de ' +
          '$f+g$, de $f \\cdot g$ et de $\\dfrac{f}{g}$. ' +
          '**Sauf** les cases en rouge : elles sont indéterminées. Elles demandent une des techniques ci-dessus. ' +
          'Dans les tableaux, $m$ et $p$ sont des réels. ' +
          'Pour la somme et le produit, échanger $f$ et $g$ ne change pas le résultat.',
      },
      {
        kind: 'featureTable',
        caption: 'Somme f + g',
        headers: ['lim f', 'lim g', 'lim (f + g)'],
        rows: [
          ['m', 'p', { text: 'm + p', tone: 'good' }],
          ['m', '+∞', { text: '+∞', tone: 'good' }],
          ['m', '−∞', { text: '−∞', tone: 'good' }],
          ['+∞', '+∞', { text: '+∞', tone: 'good' }],
          ['−∞', '−∞', { text: '−∞', tone: 'good' }],
          ['+∞', '−∞', { text: 'indét. (∞ − ∞)', tone: 'bad' }],
        ],
      },
      {
        kind: 'featureTable',
        caption: 'Produit f · g',
        headers: ['lim f', 'lim g', 'lim (f · g)'],
        rows: [
          ['m', 'p', { text: 'm · p', tone: 'good' }],
          ['m > 0', '+∞', { text: '+∞', tone: 'good' }],
          ['m > 0', '−∞', { text: '−∞', tone: 'good' }],
          ['m < 0', '+∞', { text: '−∞', tone: 'good' }],
          ['m < 0', '−∞', { text: '+∞', tone: 'good' }],
          ['+∞', '+∞', { text: '+∞', tone: 'good' }],
          ['+∞', '−∞', { text: '−∞', tone: 'good' }],
          ['−∞', '−∞', { text: '+∞', tone: 'good' }],
          ['0', '±∞', { text: 'indét. (0 · ∞)', tone: 'bad' }],
        ],
      },
      {
        kind: 'featureTable',
        caption: 'Quotient f ⁄ g',
        headers: ['lim f', 'lim g', 'lim (f ⁄ g)'],
        rows: [
          ['m', 'p ≠ 0', { text: '$\\dfrac{m}{p}$', tone: 'good' }],
          ['m', '±∞', { text: '0', tone: 'good' }],
          ['±∞', 'p > 0', { text: 'un infini du même signe que lim f', tone: 'good' }],
          ['±∞', 'p < 0', { text: 'un infini de signe contraire', tone: 'good' }],
          ['m ≠ 0 ou ±∞', '0', { text: '+∞, −∞ ou pas de limite : étudie le signe de g (0⁺ ou 0⁻)', tone: 'good' }],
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
      {
        kind: 'definition',
        label: 'Théorèmes — limite d\'une somme, d\'un produit, d\'un quotient',
        items: [
          'Soit $a$ un réel, $+\\infty$ ou $-\\infty$, qui adhère au domaine de $f+g$ (point 5).',
          'Si $\\lim\\limits_{x \\to a} f(x) + \\lim\\limits_{x \\to a} g(x)$ a un sens dans $\\overline{\\mathbb{R}}$, alors ' +
            '$\\lim\\limits_{x \\to a} (f(x)+g(x)) = \\lim\\limits_{x \\to a} f(x) + \\lim\\limits_{x \\to a} g(x)$.',
          '« A un sens » veut dire : dans le tableau, la case n\'est ni rouge, ni « pas de limite ».',
          'Le même théorème vaut pour le produit $f \\cdot g$ et pour le quotient $\\dfrac{f}{g}$, avec $a$ qui adhère à leur domaine.',
        ],
      },
      {
        kind: 'exemple',
        badge: 'lire les tableaux — des limites sans aucun calcul',
        formula:
          'Quand $x \\to -2$, on sait que $f(x) \\to 3$ et $g(x) \\to 2$. ' +
          'Quand $x \\to +\\infty$, on sait que $u(x) \\to +\\infty$ et $v(x) \\to -4$. ' +
          'Trouve la limite de $f+g$ en $-2$, puis celles de $u+v$, $u \\cdot v$ et $\\dfrac{v}{u}$ en $+\\infty$.',
        steps: [
          { tag: 'somme de deux réels', text: '$\\lim\\limits_{x \\to -2} (f(x)+g(x)) = 3+2 = 5$.' },
          { tag: 'somme d\'un infini et d\'un réel', text: 'La somme $u(x)+v(x)$ tend vers $(+\\infty)+(-4) = +\\infty$.' },
          {
            tag: 'produit — règle des signes',
            text: 'Le produit $u(x) \\cdot v(x)$ tend vers $(+\\infty) \\cdot (-4) = -\\infty$, car $-4 < 0$.',
          },
          { tag: 'quotient — un réel divisé par un infini', text: '$\\lim\\limits_{x \\to +\\infty} \\dfrac{v(x)}{u(x)} = \\dfrac{-4}{+\\infty} = 0$.' },
        ],
        result: {
          tag: 'conclusion',
          text: 'Les limites valent $5$, $+\\infty$, $-\\infty$ et $0$. Seules les limites de $f$, $g$, $u$ et $v$ ont servi.',
        },
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — la limite d\'une somme est la somme des limites',
        blocks: [
          {
            kind: 'para',
            text:
              'On démontre le cas où tout est réel. Soit $a$, $m$ et $p$ des réels, avec ' +
              '$\\lim\\limits_{x \\to a} f(x) = m$ et $\\lim\\limits_{x \\to a} g(x) = p$. ' +
              'On veut montrer que $\\lim\\limits_{x \\to a} (f(x)+g(x)) = m+p$, avec la définition du point 5.',
          },
          {
            kind: 'para',
            text: '**1.** Fixe une marge $\\varepsilon > 0$. Partage-la en deux moitiés : $\\dfrac{\\varepsilon}{2}$ pour $f$, et $\\dfrac{\\varepsilon}{2}$ pour $g$.',
          },
          {
            kind: 'para',
            text:
              '**2.** Comme $f(x) \\to m$, il existe $\\delta_1 > 0$ tel que : si $|x-a| < \\delta_1$, alors ' +
              '$|f(x)-m| < \\dfrac{\\varepsilon}{2}$. De même, il existe $\\delta_2 > 0$ pour $g$ et $p$.',
          },
          {
            kind: 'para',
            text:
              '**3.** Prends pour $\\delta$ le plus petit des deux nombres $\\delta_1$ et $\\delta_2$. ' +
              'Si $|x-a| < \\delta$, avec $x$ dans le domaine de $f+g$, les deux inégalités sont vraies en même temps.',
          },
          {
            kind: 'para',
            text:
              '**4.** Alors $|f(x)+g(x)-(m+p)|$ s\'écrit aussi $|(f(x)-m)+(g(x)-p)|$. ' +
              'Par [[5e-6h/nombres-reels-suites#valeur-absolue|l\'inégalité triangulaire]], c\'est au plus ' +
              '$|f(x)-m|+|g(x)-p|$. Et cette somme est plus petite que $\\dfrac{\\varepsilon}{2}+\\dfrac{\\varepsilon}{2} = \\varepsilon$.',
          },
          {
            kind: 'para',
            text:
              '**Conclusion.** Pour chaque marge $\\varepsilon$, on a trouvé une distance $\\delta$ qui convient. ' +
              'Donc $\\lim\\limits_{x \\to a} (f(x)+g(x)) = m+p$. ' +
              'Les cas avec $+\\infty$ ou $-\\infty$ se démontrent avec la même idée.',
          },
        ],
      },
      { kind: 'subheading', text: 'Limite d\'une fonction composée' },
      {
        kind: 'para',
        text:
          'Au point 2, tu as composé des fonctions : $g \\circ f$ applique d\'abord $f$, puis $g$. ' +
          'Pour la limite, on suit le même ordre. ' +
          'On cherche d\'abord vers quoi tend l\'étage intérieur $f(x)$. ' +
          'Puis on cherche la limite de $g$ en ce point.',
      },
      {
        kind: 'definition',
        label: 'Théorème — limite d\'une fonction composée',
        items: [
          'Soit $a$ et $b$ dans $\\overline{\\mathbb{R}}$, avec $a$ qui adhère au domaine de $g \\circ f$.',
          'Si $\\lim\\limits_{x \\to a} f(x) = b$ et si $\\lim\\limits_{y \\to b} g(y)$ existe dans $\\overline{\\mathbb{R}}$, alors ' +
            '$\\lim\\limits_{x \\to a} g(f(x)) = \\lim\\limits_{y \\to b} g(y)$.',
        ],
      },
      {
        kind: 'operationChain',
        nodes: ['$x \\to a$', '$y = f(x) \\to b$', '$g(y) \\to \\lim\\limits_{y \\to b} g(y)$'],
        operations: ['f', 'g'],
      },
      {
        kind: 'exemple',
        badge: 'limite d\'une composée — l\'étage intérieur d\'abord',
        formula:
          'Calcule $\\lim\\limits_{x \\to +\\infty} \\sqrt{1+\\dfrac{1}{x^2}}$, puis $\\lim\\limits_{x \\to +\\infty} \\sin\\dfrac{1}{x}$ ' +
          'et $\\lim\\limits_{x \\to +\\infty} \\cos\\dfrac{1}{x}$.',
        steps: [
          { tag: 'étage intérieur', text: 'Pose $y = 1+\\dfrac{1}{x^2}$. Quand $x \\to +\\infty$, $\\dfrac{1}{x^2} \\to 0$, donc $y \\to 1$.' },
          {
            tag: 'étage extérieur',
            text: 'Quand $y \\to 1$, $\\sqrt{y} \\to \\sqrt{1} = 1$. Le théorème donne $\\lim\\limits_{x \\to +\\infty} \\sqrt{1+\\dfrac{1}{x^2}} = 1$.',
          },
          {
            tag: 'même méthode avec sinus et cosinus',
            text: 'Pose $y = \\dfrac{1}{x}$ : quand $x \\to +\\infty$, $y \\to 0$. Or $\\sin y \\to \\sin 0 = 0$ et $\\cos y \\to \\cos 0 = 1$.',
          },
        ],
        result: {
          tag: 'conclusion',
          text:
            '$\\lim\\limits_{x \\to +\\infty} \\sqrt{1+\\dfrac{1}{x^2}} = 1$ ; $\\lim\\limits_{x \\to +\\infty} \\sin\\dfrac{1}{x} = 0$ ; ' +
            '$\\lim\\limits_{x \\to +\\infty} \\cos\\dfrac{1}{x} = 1$.',
        },
      },
      {
        kind: 'attention',
        label: 'Pour aller plus loin — une hypothèse à vérifier',
        text:
          'Le théorème demande que la limite de $g$ en $b$ existe. Voici ce qui se passe sinon. ' +
          'Prends $f(x) = x\\sin\\dfrac{1}{x}$ si $x \\neq 0$, et $f(0) = 0$. ' +
          'Prends $g(y) = 2$ si $y \\neq 0$, et $g(0) = 0$. ' +
          'Quand $x \\to 0$, $f(x) \\to 0$ : $f(x)$ est coincée entre $-|x|$ et $|x|$ (point 6). ' +
          'Mais $f(x) = 0$ en chaque $x = \\dfrac{1}{k\\pi}$, avec $k$ entier non nul, aussi près de 0 qu\'on veut. ' +
          'En ces points, $g(f(x)) = 0$ ; ailleurs, $g(f(x)) = 2$. ' +
          'Donc $g(f(x))$ n\'a pas de limite en 0. ' +
          'Le théorème ne s\'applique pas : $g$ n\'a pas de limite en 0. ' +
          'En effet, $g(0) = 0$ alors que $g(y) = 2$ tout autour de 0 (définition du point 5).',
      },
      // ⟨rédigé par R3 (blocs ci-dessus) — NOUVEAU, d'après l'exploration 14 et la synthèse 14 :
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
      {
        kind: 'entrainement',
        title: 'Opérations dans ℝ̄ et formes indéterminées',
        generatorId: '56gen70',
        description: [
          'Avec les limites de f et de g, calcule la limite de f + g, f · g ou f ⁄ g, ou reconnais une forme indéterminée. Puis, pour une expression, choisis la technique qui lève l\'indétermination.',
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 70. Opérations dans ℝ̄ et formes indéterminées »',
      },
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
      'La limite d\'un polynôme en un réel $a$ vaut $f(a)$ : on remplace $x$ par $a$.',
      'Devant la forme $\\dfrac{k}{0}$ avec $k \\neq 0$, la limite est infinie. Son signe se lit à gauche et à droite.',
      'Devant la forme $\\dfrac{0}{0}$, on factorise par $x-a$ et on simplifie. Si la limite est finie, la courbe a un point vide.',
    ],
    enTroisPhrases: [
      'Pour une limite en un réel $a$, on remplace d\'abord $x$ par $a$.',
      'Forme $\\dfrac{k}{0}$ : la limite est infinie, avec un signe à chercher de chaque côté.',
      'Forme $\\dfrac{0}{0}$ : on simplifie par $x-a$ ; souvent, un point vide apparaît.',
    ],
    cartes: [
      { question: '$\\lim\\limits_{x \\to 2} \\dfrac{x^2-5x+6}{x-2}$ ?', reponse: 'Forme $\\dfrac{0}{0}$ : $\\dfrac{(x-2)(x-3)}{x-2} = x-3$, donc la limite vaut $-1$.' },
      { question: '$\\lim\\limits_{x \\to -3^-} \\dfrac{2x-5}{x+3}$ ?', reponse: '$\\dfrac{-11}{0^-} = +\\infty$ : ce n\'est pas une forme indéterminée.' },
      { question: '$\\lim\\limits_{x \\to 4} \\dfrac{x^2-5}{x-2}$ ?', reponse: '$\\dfrac{16-5}{4-2} = \\dfrac{11}{2}$ : le dénominateur ne s\'annule pas, on remplace.' },
      { question: '$\\lim\\limits_{x \\to 3} \\dfrac{5x-1}{(x-3)^2}$ ?', reponse: '$\\dfrac{14}{0^+} = +\\infty$, des deux côtés : un carré est toujours positif.' },
    ],
    blocks: [
      { kind: 'video', title: 'Point vide ou asymptote verticale ? Tester le numérateur avant de conclure', youtubeId: 'h6Ft2QTFVk4' },
      // ⟨rédigé par R3 (blocs ci-dessous et après le piège) — NOUVEAU, AVANT l'exemple 0⁄0 copié, d'après la synthèse 15 et l'exploration 16 :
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
        kind: 'para',
        text:
          'Un **polynôme** est défini en tout réel. Sa limite en un réel $a$ est simplement sa valeur $f(a)$. ' +
          'Par exemple, $\\lim\\limits_{x \\to 2} (7x^3-5x+2) = 7 \\cdot 8-5 \\cdot 2+2 = 48$.',
      },
      {
        kind: 'para',
        text:
          'Pour beaucoup de fonctions simples, la limite en un réel $a$ du domaine vaut aussi $f(a)$. ' +
          'Mais ce n\'est pas toujours vrai : pense au saut du point 3. ' +
          'Cette question s\'appelle la **continuité**. Tu l\'étudieras dans un autre chapitre de 5e.',
      },
      {
        kind: 'para',
        text:
          'Une **fonction rationnelle** est un quotient de deux polynômes. ' +
          'Pour sa limite en un réel $a$, on remplace d\'abord $x$ par $a$. Trois cas se présentent.',
      },
      {
        kind: 'methode',
        label: 'Méthode — fonction rationnelle en un réel a : trois cas',
        items: [
          '**Le dénominateur ne s\'annule pas en** $a$ : la limite vaut le quotient des deux valeurs. ' +
            'Exemple : $\\lim\\limits_{x \\to 4} \\dfrac{x^2-5}{x-2} = \\dfrac{16-5}{4-2} = \\dfrac{11}{2}$.',
          '**Forme** $\\dfrac{k}{0}$ **avec** $k \\neq 0$ : la limite est infinie, ou elle n\'existe pas. ' +
            'Fais le tableau de signes du dénominateur près de $a$. Puis calcule la limite à gauche et la limite à droite.',
          '**Forme** $\\dfrac{0}{0}$ : c\'est une forme indéterminée. Le réel $a$ est un zéro du numérateur et du dénominateur. ' +
            'Factorise-les par $x-a$, simplifie, puis remplace $x$ par $a$.',
        ],
      },
      {
        kind: 'exemple',
        badge: 'forme k⁄0 — des suites vers 2, puis le signe du dénominateur',
        formula: 'Calcule $\\lim\\limits_{x \\to 2} \\dfrac{x^2-5}{x-2}$.',
        steps: [
          {
            tag: 'remplacer x par 2',
            text: '$\\dfrac{2^2-5}{2-2}$ donne la forme $\\dfrac{-1}{0}$. Ce n\'est pas un réel : la limite sera infinie, ou elle n\'existera pas.',
          },
          {
            tag: 'observer deux suites qui tendent vers 2',
            text:
              'À gauche : $f(1{,}9) = 13{,}9$ ; $f(1{,}99) = 103{,}99$ ; $f(1{,}999) = 1\\,003{,}999$. ' +
              'À droite : $f(2{,}1) = -5{,}9$ ; $f(2{,}01) = -95{,}99$ ; $f(2{,}001) = -995{,}999$.',
          },
          {
            tag: 'signe du dénominateur de chaque côté de 2',
            text: 'À gauche de 2, $x-2 < 0$ : le dénominateur tend vers $0^-$. À droite, $x-2 > 0$ : il tend vers $0^+$.',
          },
        ],
        result: {
          tag: 'conclusion — deux infinis de signes contraires',
          text:
            '$\\lim\\limits_{x \\to 2^-} \\dfrac{x^2-5}{x-2} = \\dfrac{-1}{0^-} = +\\infty$ et ' +
            '$\\lim\\limits_{x \\to 2^+} \\dfrac{x^2-5}{x-2} = \\dfrac{-1}{0^+} = -\\infty$. ' +
            'La limite en 2 n\'existe pas. La droite $x=2$ est une **asymptote verticale**.',
        },
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: (x) => (x * x - 5) / (x - 2), tone: 'accent', xMin: -4, xMax: 1.902 },
            { fn: (x) => (x * x - 5) / (x - 2), tone: 'accent', xMin: 2.063, xMax: 8 },
          ],
          xMin: -4,
          xMax: 8,
          xTicks: [2],
          fixedYRange: { min: -12, max: 14 },
          verticalAsymptotes: [{ x: 2 }],
          textLabels: [{ x: 2.3, y: 12.5, text: 'x=2', tone: 'faint', anchor: 'start' }],
          xAxisLabel: 'x',
          yAxisLabel: 'f(x)',
          caption:
            '$f(x)=\\dfrac{x^2-5}{x-2}$ : la courbe monte vers $+\\infty$ à gauche de $x=2$, ' +
            'et descend vers $-\\infty$ à droite',
        },
      },
      {
        kind: 'featureTable',
        caption: 'Limites de 1 ⁄ (x − a)ⁿ en a, pour n naturel non nul (avec a = 0, c\'est 1 ⁄ xⁿ)',
        headers: ['n', 'à gauche de a', 'à droite de a', 'limite en a'],
        rows: [
          ['pair', '$\\dfrac{1}{0^+} = +\\infty$', '$\\dfrac{1}{0^+} = +\\infty$', { text: '$+\\infty$', tone: 'good' }],
          ['impair', '$\\dfrac{1}{0^-} = -\\infty$', '$\\dfrac{1}{0^+} = +\\infty$', { text: 'pas de limite', tone: 'bad' }],
        ],
      },
      {
        kind: 'para',
        text:
          'Pourquoi ? Si $n$ est pair, $(x-a)^n$ est positif des deux côtés de $a$. ' +
          'Si $n$ est impair, $(x-a)^n$ a le signe de $x-a$ : négatif à gauche, positif à droite. ' +
          'Exemple : $\\lim\\limits_{x \\to 3} \\dfrac{5x-1}{(x-3)^2} = \\dfrac{14}{0^+} = +\\infty$, des deux côtés de 3.',
      },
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
        kind: 'exemple',
        badge: 'forme 0⁄0 — deux fonctions qui coïncident sans être égales',
        formula: 'Soit $f(x) = \\dfrac{x^2-5x+6}{x^2-3x+2}$. Donne son domaine, puis calcule $\\lim\\limits_{x \\to 2} f(x)$.',
        steps: [
          {
            tag: 'domaine',
            text: '$x^2-3x+2 = (x-1)(x-2)$ s\'annule en 1 et en 2. Donc $\\operatorname{dom} f = \\mathbb{R} \\setminus \\{1\\,;2\\}$.',
          },
          { tag: 'remplacer x par 2', text: 'Numérateur : $4-10+6 = 0$. Dénominateur : $4-6+2 = 0$. C\'est la forme $\\dfrac{0}{0}$.' },
          {
            tag: 'factoriser, puis simplifier par x − 2',
            text: '$x^2-5x+6 = (x-2)(x-3)$, donc $f(x) = \\dfrac{(x-2)(x-3)}{(x-1)(x-2)} = \\dfrac{x-3}{x-1}$ pour $x \\neq 2$.',
          },
          {
            tag: 'deux fonctions différentes',
            text:
              'Pose $g(x) = \\dfrac{x-3}{x-1}$. Elle est définie en 2, et $g(2) = -1$. ' +
              'Sur $\\operatorname{dom} f$, $f$ et $g$ donnent les mêmes images : elles **coïncident**. ' +
              'Mais elles ne sont pas égales, car leurs domaines sont différents. ' +
              'C\'est la « simplification qui ment » du point 2.',
          },
        ],
        result: {
          tag: 'conclusion — un point vide en (2 ; −1)',
          text:
            '$\\lim\\limits_{x \\to 2} f(x) = \\lim\\limits_{x \\to 2} \\dfrac{x-3}{x-1} = \\dfrac{2-3}{2-1} = -1$. ' +
            'La courbe de $f$ est celle de $g$, avec un trou au point $(2\\,;-1)$.',
        },
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: (x) => (x - 3) / (x - 1), tone: 'accent', xMin: -5, xMax: 0.6 },
            { fn: (x) => (x - 3) / (x - 1), tone: 'accent', xMin: 9 / 7, xMax: 7 },
          ],
          xMin: -5,
          xMax: 7,
          xTicks: [1, 2],
          fixedYRange: { min: -6, max: 6 },
          verticalAsymptotes: [{ x: 1 }],
          horizontalAsymptotes: [{ y: 1 }],
          textLabels: [{ x: 5.5, y: 1.7, text: 'y=1', tone: 'faint', anchor: 'middle' }],
          points: [{ x: 2, y: -1, label: '(2;−1)', tone: 'good', style: 'open', labelPos: 'right' }],
          xAxisLabel: 'x',
          yAxisLabel: 'f(x)',
          caption:
            '$f(x)=\\dfrac{x^2-5x+6}{x^2-3x+2}$ : la courbe de $g(x)=\\dfrac{x-3}{x-1}$, privée du point $(2\\,;-1)$. ' +
            'En $x=1$, seul le dénominateur s\'annule : c\'est une asymptote verticale',
        },
      },
      {
        kind: 'exemple',
        badge: 'trois limites à justifier — remplacer, puis choisir le bon cas',
        formula:
          'Justifie : $\\lim\\limits_{x \\to 2} \\dfrac{3x^2-5x-2}{x^2-5x+6} = -7$ ; ' +
          '$\\lim\\limits_{x \\to -1^-} \\dfrac{3x^2+7x+5}{x^2-2x-3} = +\\infty$ ; ' +
          '$\\lim\\limits_{x \\to 1} \\dfrac{x^2+x-2}{x^3-x^2+x-1} = \\dfrac{3}{2}$.',
        steps: [
          {
            tag: 'première limite — forme 0⁄0',
            text:
              'En 2, on obtient $\\dfrac{0}{0}$. On factorise : $\\dfrac{(3x+1)(x-2)}{(x-2)(x-3)} = \\dfrac{3x+1}{x-3}$. ' +
              'Cette expression tend vers $\\dfrac{7}{-1} = -7$.',
          },
          {
            tag: 'deuxième limite — forme k⁄0',
            text:
              'En $-1$, on obtient $\\dfrac{1}{0}$. Le dénominateur vaut $(x+1)(x-3)$. ' +
              'À gauche de $-1$, les deux facteurs sont négatifs : il tend vers $0^+$. La limite vaut $\\dfrac{1}{0^+} = +\\infty$.',
          },
          {
            tag: 'troisième limite — factoriser un polynôme de degré 3',
            text:
              'En 1, on obtient $\\dfrac{0}{0}$. On groupe les termes : $x^3-x^2+x-1$ s\'écrit $x^2(x-1)+(x-1)$, donc $x^3-x^2+x-1 = (x-1)(x^2+1)$. ' +
              'Avec $x^2+x-2 = (x-1)(x+2)$, il reste $\\dfrac{x+2}{x^2+1}$, qui tend vers $\\dfrac{3}{2}$.',
          },
        ],
        result: { tag: 'conclusion', text: 'Les trois résultats sont justifiés : $-7$ ; $+\\infty$ ; $\\dfrac{3}{2}$.' },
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
    essentiel: [
      'En $+\\infty$ ou en $-\\infty$, un polynôme a la même limite que son terme de plus haut degré.',
      'Pour une fonction rationnelle, on compare les degrés. Degré du haut plus petit : la limite vaut 0. ' +
        'Degrés égaux : c\'est le rapport des coefficients dominants. Degré du haut plus grand : $+\\infty$ ou $-\\infty$.',
    ],
    enTroisPhrases: [
      'Loin de 0, seul le terme de plus haut degré compte vraiment.',
      'Un polynôme a la limite de son terme dominant en $+\\infty$ et en $-\\infty$.',
      'Pour un quotient, la limite dépend des degrés du numérateur et du dénominateur.',
    ],
    cartes: [
      { question: '$\\lim\\limits_{x \\to +\\infty} \\dfrac{3x^2-5x+1}{x^2+2}$ ?', reponse: '3 : même degré, rapport des coefficients dominants.' },
      { question: '$\\lim\\limits_{x \\to +\\infty} (-3x^4+8x-2)$ ?', reponse: '$-\\infty$ : le terme dominant $-3x^4$ tend vers $-\\infty$.' },
      { question: '$\\lim\\limits_{x \\to +\\infty} \\dfrac{8x-5}{x^2+4}$ ?', reponse: '0 : le degré du dénominateur est plus grand.' },
      { question: '$\\lim\\limits_{x \\to -\\infty} (2x^3+7x)$ ?', reponse: '$-\\infty$ : $2x^3$ tend vers $-\\infty$, car l\'exposant 3 est impair.' },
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
      { kind: 'subheading', text: 'Polynômes en +∞ et en −∞' },
      {
        kind: 'featureTable',
        caption: 'Puissances de x à l\'infini (n naturel non nul)',
        headers: ['n', 'en +∞', 'en −∞'],
        rows: [
          ['pair', '$x^n \\to +\\infty$', '$x^n \\to +\\infty$'],
          ['impair', '$x^n \\to +\\infty$', '$x^n \\to -\\infty$'],
          ['tout n','$\\dfrac{1}{x^n} \\to 0$', '$\\dfrac{1}{x^n} \\to 0$'],
        ],
      },
      {
        kind: 'definition',
        label: 'Théorème — limite d\'un polynôme à l\'infini',
        items: ['En $+\\infty$ ou en $-\\infty$, la limite d\'une fonction polynôme est celle de son terme de plus haut degré.'],
      },
      {
        kind: 'exemple',
        badge: 'polynômes — mettre la plus haute puissance en évidence',
        formula:
          'Calcule $\\lim\\limits_{x \\to +\\infty} (x^4+3x^3-2x+1)$ et $\\lim\\limits_{x \\to -\\infty} (x^4+3x^3-2x+1)$, ' +
          'puis les mêmes limites pour $7x^3-5x+2$.',
        steps: [
          {
            tag: 'mettre x⁴ en évidence',
            text: 'On écrit $x^4+3x^3-2x+1$ sous la forme $x^4\\left(1+\\dfrac{3}{x}-\\dfrac{2}{x^3}+\\dfrac{1}{x^4}\\right)$. En $\\pm\\infty$, la parenthèse tend vers $1+0-0+0 = 1$.',
          },
          {
            tag: 'seul x⁴ décide',
            text: 'Comme $x^4 \\to +\\infty$ en $+\\infty$ et en $-\\infty$, le polynôme tend vers $+\\infty$ des deux côtés.',
          },
          {
            tag: 'même méthode pour 7x³ − 5x + 2',
            text:
              'Le terme dominant est $7x^3$. En $+\\infty$ : $7 \\cdot (+\\infty) = +\\infty$. ' +
              'En $-\\infty$ : $x^3 \\to -\\infty$, car 3 est impair, donc $7 \\cdot (-\\infty) = -\\infty$.',
          },
        ],
        result: {
          tag: 'conclusion',
          text:
            '$\\lim\\limits_{x \\to \\pm\\infty} (x^4+3x^3-2x+1) = +\\infty$ ; ' +
            '$\\lim\\limits_{x \\to +\\infty} (7x^3-5x+2) = +\\infty$ et $\\lim\\limits_{x \\to -\\infty} (7x^3-5x+2) = -\\infty$.',
        },
      },
      { kind: 'subheading', text: 'Fonctions rationnelles en +∞ et en −∞' },
      {
        kind: 'exemple',
        badge: 'forme ∞⁄∞ — trois fonctions, trois résultats',
        formula:
          'Calcule les limites en $+\\infty$ et en $-\\infty$ de $\\dfrac{3x^2-7x+2}{x^2-x-6}$, ' +
          'de $\\dfrac{8x}{3x^2+1}$ et de $\\dfrac{x^2-5}{x-2}$.',
        steps: [
          {
            tag: 'repérer la forme',
            text: 'Pour les trois, le numérateur et le dénominateur partent vers l\'infini : forme $\\dfrac{\\infty}{\\infty}$, indéterminée.',
          },
          {
            tag: 'degrés égaux',
            text:
              '$\\dfrac{3x^2-7x+2}{x^2-x-6} = \\dfrac{x^2\\left(3-\\frac{7}{x}+\\frac{2}{x^2}\\right)}{x^2\\left(1-\\frac{1}{x}-\\frac{6}{x^2}\\right)}$, ' +
              'qui tend vers $\\dfrac{3}{1} = 3$ en $+\\infty$ comme en $-\\infty$.',
          },
          {
            tag: 'degré du dénominateur plus grand',
            text:
              '$\\dfrac{8x}{3x^2+1} = \\dfrac{8x}{x^2\\left(3+\\frac{1}{x^2}\\right)}$. On simplifie par $x$ : ' +
              '$\\dfrac{1}{x} \\cdot \\dfrac{8}{3+\\frac{1}{x^2}}$, qui tend vers $0 \\cdot \\dfrac{8}{3} = 0$.',
          },
          {
            tag: 'degré du numérateur plus grand',
            text:
              '$\\dfrac{x^2-5}{x-2} = \\dfrac{x^2\\left(1-\\frac{5}{x^2}\\right)}{x\\left(1-\\frac{2}{x}\\right)} = x \\cdot \\dfrac{1-\\frac{5}{x^2}}{1-\\frac{2}{x}}$. ' +
              'La fraction tend vers 1 : le produit a le signe de $x$.',
          },
        ],
        result: {
          tag: 'conclusion',
          text:
            'La première tend vers 3 : la droite $y=3$ est une asymptote horizontale. La deuxième tend vers 0. ' +
            'La troisième tend vers $+\\infty$ en $+\\infty$, et vers $-\\infty$ en $-\\infty$.',
        },
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: (x) => (3 * x * x - 7 * x + 2) / (x * x - x - 6), tone: 'accent', xMin: -9, xMax: -2.77 },
            { fn: (x) => (3 * x * x - 7 * x + 2) / (x * x - x - 6), tone: 'accent', xMin: -1.351, xMax: 2.795 },
            { fn: (x) => (3 * x * x - 7 * x + 2) / (x * x - x - 6), tone: 'accent', xMin: 3.199, xMax: 11 },
          ],
          xMin: -9,
          xMax: 11,
          xTicks: [-2, 3],
          fixedYRange: { min: -6, max: 10 },
          verticalAsymptotes: [{ x: -2 }, { x: 3 }],
          horizontalAsymptotes: [{ y: 3 }],
          textLabels: [{ x: 8, y: 3.9, text: 'y=3', tone: 'faint', anchor: 'middle' }],
          xAxisLabel: 'x',
          yAxisLabel: 'f(x)',
          caption:
            '$f(x)=\\dfrac{3x^2-7x+2}{x^2-x-6}$ : loin de 0, la courbe se rapproche de la droite $y=3$, des deux côtés. ' +
            'Le dénominateur $(x+2)(x-3)$ s\'annule en $-2$ et en 3 : deux asymptotes verticales',
        },
      },
      {
        kind: 'methode',
        label: 'Méthode — fonction rationnelle à l\'infini : la règle du plus haut degré',
        items: [
          'Garde seulement le terme de plus haut degré du numérateur et celui du dénominateur. Puis simplifie ce quotient.',
          '**Degré du haut plus grand** : la limite vaut $+\\infty$ ou $-\\infty$. ' +
            'Exemple : $\\dfrac{-x^2+5x-7}{x-3}$ se comporte comme $\\dfrac{-x^2}{x} = -x$. Il tend vers $-\\infty$ en $+\\infty$, et vers $+\\infty$ en $-\\infty$.',
          '**Degrés égaux** : la limite vaut le rapport des coefficients dominants. ' +
            'Exemple : $\\dfrac{4x^3-2x^2+1}{1-x^3}$ se comporte comme $\\dfrac{4x^3}{-x^3} = -4$.',
          '**Degré du bas plus grand** : la limite vaut 0. Exemple : $\\dfrac{-3x}{x^2+1}$ se comporte comme $\\dfrac{-3}{x}$, qui tend vers 0.',
        ],
      },
      {
        kind: 'attention',
        label: 'Seulement en +∞ ou en −∞',
        text:
          'Cette règle ne vaut qu\'à l\'infini. En un réel $a$, les autres termes ne sont plus des miettes. ' +
          'Là, on applique les trois cas du point 8.',
      },
      {
        kind: 'exemple',
        badge: 'des résultats à justifier — le terme dominant',
        formula:
          'Justifie : $\\lim\\limits_{x \\to +\\infty} \\left(\\dfrac{x^3}{3}-5x^2+1\\right) = +\\infty$ ; ' +
          '$\\lim\\limits_{x \\to -\\infty} (5x^2-4x^3+2) = +\\infty$ ; ' +
          '$\\lim\\limits_{x \\to +\\infty} (-3x^4+8x-2) = -\\infty$ ; ' +
          '$\\lim\\limits_{x \\to -\\infty} \\dfrac{4x^3-2x+1}{3x-4} = +\\infty$.',
        steps: [
          { tag: 'premier polynôme', text: 'Le terme dominant est $\\dfrac{x^3}{3}$. Il tend vers $+\\infty$ en $+\\infty$.' },
          {
            tag: 'deuxième polynôme — attention au signe',
            text: 'Le terme dominant est $-4x^3$. En $-\\infty$, $x^3 \\to -\\infty$, donc $-4x^3 \\to (-4) \\cdot (-\\infty) = +\\infty$.',
          },
          { tag: 'troisième polynôme', text: 'Le terme dominant est $-3x^4$. Comme $x^4 \\to +\\infty$, on a $-3x^4 \\to -\\infty$.' },
          {
            tag: 'quotient — degré du haut plus grand',
            text: 'Le quotient se comporte comme $\\dfrac{4x^3}{3x} = \\dfrac{4}{3}x^2$. En $-\\infty$, $x^2 \\to +\\infty$ : la limite vaut $+\\infty$.',
          },
        ],
        result: { tag: '', text: '' },
      },
      {
        kind: 'astuce',
        label: 'Avec des racines carrées dans le terme dominant',
        text:
          'Pour $x > 0$, $x\\sqrt{x}$ compte comme une puissance de degré $\\dfrac{3}{2}$, entre $x$ et $x^2$. ' +
          'De même, $x^2\\sqrt{x}$ a le degré $\\dfrac{5}{2}$. ' +
          'Exemple : en $+\\infty$, $\\dfrac{5x^2\\sqrt{x}-2x^2-4x+4}{-x\\sqrt{x}-3x+\\sqrt{x+1}}$ se comporte comme ' +
          '$\\dfrac{5x^2\\sqrt{x}}{-x\\sqrt{x}} = -5x$. La limite vaut donc $-\\infty$.',
      },
      // ⟨rédigé par R3 (blocs ci-dessus), d'après les explorations 15 et 17, les synthèses 15 et 17, ex. 9 a–b, 17 série 3 f.⟩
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
      'Pour discuter selon un paramètre $r$, cherche les valeurs de $r$ qui donnent la forme $\\dfrac{0}{0}$. Traite-les à part.',
    ],
    enTroisPhrases: [
      'Avec des racines carrées, $\\infty-\\infty$ se lève souvent grâce à l\'expression conjuguée.',
      'On utilise $(A-B)(A+B) = A^2-B^2$ : les racines carrées disparaissent.',
      'En $-\\infty$, attention : $\\sqrt{x^2} = |x| = -x$.',
    ],
    cartes: [
      { question: '$\\lim\\limits_{x \\to +\\infty} \\left[\\sqrt{x^2+4x} - x\\right]$ ?', reponse: 'Conjuguée : $\\dfrac{4x}{\\sqrt{x^2+4x}+x}$, puis terme dominant : la limite vaut 2, pas 0.' },
      {
        question: '$\\lim\\limits_{x \\to +\\infty} \\left[\\sqrt{x^2+4} - \\sqrt{x^2-4}\\right]$ ?',
        reponse: '0 : la conjuguée donne $\\dfrac{8}{\\sqrt{x^2+4}+\\sqrt{x^2-4}}$, et ce dénominateur tend vers $+\\infty$.',
      },
      { question: 'En $-\\infty$, que vaut $\\sqrt{x^2}$ ?', reponse: '$|x| = -x$, car $x$ est négatif.' },
      {
        question: '$\\lim\\limits_{x \\to 2} \\dfrac{2x-3r}{3x^2-12}$ : quelle valeur de $r$ est à part ?',
        reponse: '$r = \\dfrac{4}{3}$ : le numérateur s\'annule aussi en 2, forme $\\dfrac{0}{0}$. La limite vaut alors $\\dfrac{1}{6}$.',
      },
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
      {
        kind: 'exemple',
        badge: 'différence de deux racines — la mise en évidence seule ne suffit pas',
        formula: 'Calcule $\\lim\\limits_{x \\to +\\infty} \\left[\\sqrt{2x^2-3x}-\\sqrt{2x^2+5x}\\right]$.',
        steps: [
          { tag: 'repérer la forme', text: 'Les deux racines carrées tendent vers $+\\infty$ : c\'est la forme $(+\\infty)-(+\\infty)$.' },
          {
            tag: 'un premier essai qui échoue',
            text:
              'Mettre $x$ en évidence donne $x\\left(\\sqrt{2-\\frac{3}{x}}-\\sqrt{2+\\frac{5}{x}}\\right)$. ' +
              'C\'est la forme $(+\\infty) \\cdot 0$ : encore indéterminée.',
          },
          {
            tag: 'multiplier par l\'expression conjuguée',
            text:
              'En haut, il reste $(2x^2-3x)-(2x^2+5x) = -8x$. ' +
              'On obtient $\\dfrac{-8x}{\\sqrt{2x^2-3x}+\\sqrt{2x^2+5x}}$.',
          },
          {
            tag: 'mettre x en évidence (x > 0)',
            text:
              'Sous chaque racine, on met $x^2$ en évidence : il en sort $x$, car $x > 0$. On simplifie par $x$ : ' +
              'le quotient devient $\\dfrac{-8}{\\sqrt{2-\\frac{3}{x}}+\\sqrt{2+\\frac{5}{x}}}$.',
          },
        ],
        result: {
          tag: 'passer à la limite',
          text: 'La limite vaut $\\dfrac{-8}{\\sqrt{2}+\\sqrt{2}} = \\dfrac{-8}{2\\sqrt{2}} = -2\\sqrt{2}$, environ $-2{,}83$.',
        },
      },
      {
        kind: 'exemple',
        badge: 'quotient avec des racines en −∞ — la conjuguée au dénominateur',
        formula: 'Calcule $\\lim\\limits_{x \\to -\\infty} \\dfrac{\\sqrt{5x^2-7x}-\\sqrt{x^2+9}}{2x+\\sqrt{4x^2-7}}$.',
        steps: [
          {
            tag: 'repérer la forme',
            text: 'Le numérateur a la forme $(+\\infty)-(+\\infty)$. Le dénominateur a la forme $(-\\infty)+(+\\infty)$. Deux formes indéterminées !',
          },
          {
            tag: 'numérateur — x² en évidence sous les racines',
            text:
              'En $-\\infty$, $\\sqrt{x^2} = |x| = -x$. Donc le numérateur vaut $-x\\left(\\sqrt{5-\\frac{7}{x}}-\\sqrt{1+\\frac{9}{x^2}}\\right)$. ' +
              'Il tend vers $(+\\infty) \\cdot (\\sqrt{5}-1) = +\\infty$.',
          },
          {
            tag: 'dénominateur — multiplier par la conjuguée',
            text:
              'Mettre $x$ en évidence donnerait $(-\\infty) \\cdot 0$. On multiplie donc en haut et en bas par $2x-\\sqrt{4x^2-7}$. ' +
              'En bas, il reste $(2x)^2-(4x^2-7) = 7$.',
          },
          {
            tag: 'le facteur qui reste en haut',
            text:
              'Pour $x < 0$, $\\sqrt{4x^2-7} = -2x\\sqrt{1-\\frac{7}{4x^2}}$. ' +
              'Donc $2x-\\sqrt{4x^2-7}$ vaut $2x\\left(1+\\sqrt{1-\\frac{7}{4x^2}}\\right)$, qui tend vers $(-\\infty) \\cdot 2 = -\\infty$.',
          },
        ],
        result: {
          tag: 'conclusion',
          text:
            'Le quotient vaut $\\dfrac{1}{7}$ fois le numérateur fois $2x-\\sqrt{4x^2-7}$. ' +
            'Il tend vers $(+\\infty) \\cdot (-\\infty) = -\\infty$. Donc la limite vaut $-\\infty$.',
        },
      },
      {
        kind: 'astuce',
        label: 'Pour aller plus loin — des racines cubiques',
        text:
          'Avec une racine cubique, la conjuguée ne suffit pas. On utilise $(a-b)(a^2+ab+b^2) = a^3-b^3$. ' +
          'Exemple : $\\sqrt[3]{1+x}-\\sqrt[3]{x}$ en $+\\infty$, avec $a = \\sqrt[3]{1+x}$ et $b = \\sqrt[3]{x}$. ' +
          'On obtient $\\dfrac{(1+x)-x}{a^2+ab+b^2} = \\dfrac{1}{a^2+ab+b^2}$. ' +
          'Le dénominateur tend vers $+\\infty$ : la limite vaut 0.',
      },
      { kind: 'subheading', text: 'Discuter une limite selon un paramètre' },
      {
        kind: 'para',
        text:
          'Parfois, l\'expression contient un **paramètre** $r$ : un nombre fixé, mais qu\'on ne connaît pas. ' +
          'La limite peut alors dépendre de $r$. Discuter, c\'est donner la limite pour chaque valeur possible de $r$. ' +
          'Le réflexe : cherche les valeurs de $r$ qui donnent la forme $\\dfrac{0}{0}$.',
      },
      {
        kind: 'exemple',
        badge: 'discuter selon r — la valeur qui donne 0⁄0',
        formula: 'Discute $\\lim\\limits_{x \\to 2} \\dfrac{2x-3r}{3x^2-12}$ selon la valeur du réel $r$.',
        steps: [
          { tag: 'remplacer x par 2', text: 'Le numérateur vaut $4-3r$. Le dénominateur vaut $12-12 = 0$.' },
          { tag: 'chercher la valeur à part', text: 'Le numérateur s\'annule si $4-3r = 0$, donc si $r = \\dfrac{4}{3}$.' },
          {
            tag: 'si r = 4⁄3 : forme 0⁄0',
            text:
              'Le quotient vaut $\\dfrac{2(x-2)}{3(x-2)(x+2)}$. On simplifie par $x-2$ : il reste $\\dfrac{2}{3(x+2)}$. ' +
              'Il tend vers $\\dfrac{2}{12} = \\dfrac{1}{6}$.',
          },
          {
            tag: 'si r ≠ 4⁄3 : forme k⁄0',
            text:
              'Le dénominateur $3(x-2)(x+2)$ tend vers $0^-$ à gauche de 2, et vers $0^+$ à droite. ' +
              'Si $r < \\dfrac{4}{3}$, le numérateur est positif : $-\\infty$ à gauche, $+\\infty$ à droite. ' +
              'Si $r > \\dfrac{4}{3}$, il est négatif : $+\\infty$ à gauche, $-\\infty$ à droite.',
          },
        ],
        result: {
          tag: 'conclusion de la discussion',
          text:
            'Si $r = \\dfrac{4}{3}$, la limite vaut $\\dfrac{1}{6}$. ' +
            'Sinon, la limite en 2 n\'existe pas : à gauche et à droite, on trouve deux infinis de signes contraires.',
        },
      },
      {
        kind: 'exemple',
        badge: 'discuter selon r — avec des racines carrées',
        formula: 'Discute $\\lim\\limits_{x \\to 0} \\dfrac{r+\\sqrt{x^2+r^2}}{-2+\\sqrt{x^2+4}}$ selon la valeur du réel $r$.',
        steps: [
          {
            tag: 'le dénominateur',
            text: 'Pour $x \\neq 0$, $\\sqrt{x^2+4} > 2$ : le dénominateur tend vers $0^+$.',
          },
          {
            tag: 'le numérateur',
            text: 'Il tend vers $r+\\sqrt{r^2} = r+|r|$. Si $r > 0$, il tend vers $2r > 0$ : la limite vaut $\\dfrac{2r}{0^+} = +\\infty$.',
          },
          {
            tag: 'si r ≤ 0 : forme 0⁄0',
            text:
              'Alors $r+|r| = 0$. On multiplie le numérateur et le dénominateur par leurs conjuguées. ' +
              'Le quotient devient $\\dfrac{\\sqrt{x^2+4}+2}{\\sqrt{x^2+r^2}-r}$.',
          },
          {
            tag: 'les deux derniers cas',
            text:
              'Si $r < 0$, ce quotient tend vers $\\dfrac{4}{|r|-r} = \\dfrac{4}{-2r} = -\\dfrac{2}{r}$. ' +
              'Si $r = 0$, il vaut $\\dfrac{\\sqrt{x^2+4}+2}{|x|}$, qui tend vers $\\dfrac{4}{0^+} = +\\infty$.',
          },
        ],
        result: {
          tag: 'conclusion de la discussion',
          text: 'Si $r \\geq 0$, la limite vaut $+\\infty$. Si $r < 0$, elle vaut $-\\dfrac{2}{r}$. Par exemple, pour $r = -2$, elle vaut 1.',
        },
      },
      // ⟨rédigé par R3 (blocs ci-dessus), d'après la synthèse 18, l'ex. 17 séries 5 a et *8, l'ex. 18 a–b.⟩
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
    essentiel: [
      '$\\sin x$ et $\\cos x$ n\'ont pas de limite en $+\\infty$ ni en $-\\infty$ : leurs valeurs oscillent entre $-1$ et $1$.',
      '$\\tan x \\to +\\infty$ quand $x \\to \\left(\\dfrac{\\pi}{2}\\right)^-$, et $\\tan x \\to -\\infty$ quand $x \\to \\left(\\dfrac{\\pi}{2}\\right)^+$. ' +
        'Les droites $x = \\dfrac{\\pi}{2}+k\\pi$ sont des asymptotes verticales.',
      '$\\lim\\limits_{x \\to 0} \\dfrac{\\sin x}{x} = 1$, avec $x$ en radians.',
    ],
    enTroisPhrases: [
      'Sinus et cosinus oscillent sans fin : ils n\'ont pas de limite à l\'infini.',
      'La tangente a une asymptote verticale en chaque $x = \\dfrac{\\pi}{2}+k\\pi$.',
      'Près de 0, $\\sin x \\approx x$ : donc $\\dfrac{\\sin x}{x}$ tend vers 1, en radians.',
    ],
    cartes: [
      {
        question: '$\\lim\\limits_{x \\to 0} \\dfrac{\\sin 2x}{x}$ ?',
        reponse: '2 : $\\dfrac{\\sin 2x}{x} = 2 \\cdot \\dfrac{\\sin 2x}{2x}$, et $\\dfrac{\\sin 2x}{2x}$ tend vers 1.',
      },
      {
        question: '$\\lim\\limits_{x \\to 0} \\dfrac{\\tan x}{x}$ ?',
        reponse: '1 : $\\dfrac{\\tan x}{x} = \\dfrac{\\sin x}{x} \\cdot \\dfrac{1}{\\cos x}$, qui tend vers $1 \\cdot 1$.',
      },
      { question: '$\\lim\\limits_{x \\to +\\infty} \\cos\\dfrac{1}{x}$ ?', reponse: '1 : $\\dfrac{1}{x} \\to 0$ et $\\cos 0 = 1$ (limite d\'une composée).' },
      {
        question: '$\\lim\\limits_{x \\to +\\infty} \\dfrac{\\sin x}{x}$ ?',
        reponse: '0, pas 1 : $\\sin x$ reste entre $-1$ et $1$, et on le divise par un $x$ de plus en plus grand.',
      },
    ],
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
          'Dans ce point, $x$ est toujours en **radians**. ' +
          'Sur ta calculatrice (Casio Graph Math+), règle d\'abord l\'unité d\'angle sur Radian.',
      },
      { kind: 'subheading', text: 'Sinus et cosinus à l\'infini' },
      {
        kind: 'para',
        text:
          'Les fonctions sin et cos ont pour période $2\\pi$. Leurs valeurs repassent sans fin par tous les nombres entre $-1$ et $1$. ' +
          'Quand $x$ grandit, $\\sin x$ ne se rapproche d\'aucun nombre : elle oscille. ' +
          'Deux suites le montrent. En $x = k\\pi$, $\\sin x = 0$. En $x = \\dfrac{\\pi}{2}+2k\\pi$, $\\sin x = 1$. ' +
          'Deux suites qui partent vers $+\\infty$ donnent deux résultats différents (point 3). ' +
          'Donc $\\lim\\limits_{x \\to +\\infty} \\sin x$ n\'existe pas. Même chose en $-\\infty$, et même chose pour $\\cos x$.',
      },
      { kind: 'subheading', text: 'La tangente et ses asymptotes' },
      {
        kind: 'para',
        text:
          'La fonction tan a pour période $\\pi$. Elle n\'a pas de limite en $+\\infty$ ni en $-\\infty$. ' +
          'Près de $\\dfrac{\\pi}{2}$, $\\sin x$ tend vers 1 et $\\cos x$ tend vers 0. ' +
          'À gauche de $\\dfrac{\\pi}{2}$, $\\cos x$ est positif : $\\tan x = \\dfrac{\\sin x}{\\cos x} \\to \\dfrac{1}{0^+} = +\\infty$. ' +
          'À droite, $\\cos x$ est négatif : $\\tan x \\to \\dfrac{1}{0^-} = -\\infty$. ' +
          'Comme la période vaut $\\pi$, la courbe a une asymptote verticale en chaque $x = \\dfrac{\\pi}{2}+k\\pi$, avec $k$ entier. ' +
          'Tu as déjà vu cette courbe avec [[5e-6h/fonctions-trigonometriques#tangente|la fonction tangente]].',
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: (x) => Math.tan(x), tone: 'accent', xMin: -5, xMax: -3 * Math.PI / 2 - 0.198 },
            { fn: (x) => Math.tan(x), tone: 'accent', xMin: -3 * Math.PI / 2 + 0.198, xMax: -Math.PI / 2 - 0.198 },
            { fn: (x) => Math.tan(x), tone: 'accent', xMin: -Math.PI / 2 + 0.198, xMax: Math.PI / 2 - 0.198 },
            { fn: (x) => Math.tan(x), tone: 'accent', xMin: Math.PI / 2 + 0.198, xMax: 3 * Math.PI / 2 - 0.198 },
            { fn: (x) => Math.tan(x), tone: 'accent', xMin: 3 * Math.PI / 2 + 0.198, xMax: 5 },
          ],
          xMin: -5,
          xMax: 5,
          xTicks: [-3 * Math.PI / 2, -Math.PI / 2, Math.PI / 2, 3 * Math.PI / 2],
          xTickLabels: { [-3 * Math.PI / 2]: '−3π⁄2', [-Math.PI / 2]: '−π⁄2', [Math.PI / 2]: 'π⁄2', [3 * Math.PI / 2]: '3π⁄2' },
          fixedYRange: { min: -5, max: 5 },
          verticalAsymptotes: [{ x: -3 * Math.PI / 2 }, { x: -Math.PI / 2 }, { x: Math.PI / 2 }, { x: 3 * Math.PI / 2 }],
          xAxisLabel: 'x',
          yAxisLabel: 'y',
          caption:
            '$y = \\tan x$ : à gauche de chaque $\\dfrac{\\pi}{2}+k\\pi$, la courbe monte vers $+\\infty$ ; ' +
            'à droite, elle remonte depuis $-\\infty$',
        },
      },
      { kind: 'subheading', text: 'Une limite à retenir : sin x ⁄ x en 0' },
      {
        kind: 'application',
        titre: 'Le pendule : remplacer sin α par α',
        domaines: ['Physique', 'Horlogerie'],
        text:
          'Un pendule est une masse au bout d\'un fil. Le fil fait un angle $\\alpha$ avec la verticale. ' +
          'Le poids de la masse se partage alors en deux forces. L\'une tire le long du fil. ' +
          'L\'autre ramène la masse vers le bas de sa trajectoire : c\'est la force **tangentielle**. ' +
          'Son intensité vaut $|P\\sin\\alpha|$, où $P$ est l\'intensité du poids. ' +
          'Pour de petites oscillations, les techniciens la remplacent par $|P \\cdot \\alpha|$, avec $\\alpha$ en radians. ' +
          'Ils utilisent $\\sin\\alpha \\approx \\alpha$ près de 0. Les calculs du mouvement deviennent alors bien plus simples. ' +
          'Pourquoi ont-ils le droit ? La limite qui suit l\'explique.',
      },
      {
        kind: 'para',
        text:
          'Essayons de calculer $\\lim\\limits_{x \\to 0} \\dfrac{\\sin x}{x}$. En remplaçant $x$ par 0, on obtient ' +
          '$\\dfrac{\\sin 0}{0} = \\dfrac{0}{0}$ : une forme indéterminée. ' +
          'Mais ici, impossible de factoriser, comme pour une fonction rationnelle. On commence donc par un tableau de valeurs.',
      },
      {
        kind: 'featureTable',
        caption: 'Valeurs de sin x ⁄ x près de 0 (calculatrice en mode Radian) : les mêmes pour x et pour −x',
        headers: ['x ou −x', 'sin x ⁄ x'],
        rows: [
          ['$0{,}5$', '$0{,}9588510772$'],
          ['$0{,}2$', '$0{,}9933466540$'],
          ['$0{,}1$', '$0{,}9983341665$'],
          ['$0{,}01$', '$0{,}9999833334$'],
          ['$0{,}001$', '$0{,}9999998333$'],
          ['$0{,}0001$', '$0{,}9999999983$'],
        ],
      },
      {
        kind: 'para',
        text:
          'Les images se rapprochent de 1, à gauche comme à droite. ' +
          'Elles sont les mêmes pour $x$ et pour $-x$, car $\\dfrac{\\sin(-x)}{-x} = \\dfrac{-\\sin x}{-x} = \\dfrac{\\sin x}{x}$. ' +
          'On conjecture que $\\lim\\limits_{x \\to 0} \\dfrac{\\sin x}{x} = 1$. Les deux graphiques le confirment.',
      },
      {
        kind: 'illustrationGroup',
        items: [
          {
            kind: 'curvePlot',
            curves: [{ fn: (x) => (x === 0 ? 1 : Math.sin(x) / x), tone: 'accent' }],
            xMin: -3 * Math.PI,
            xMax: 4 * Math.PI,
            xTicks: [-2 * Math.PI, 2 * Math.PI],
            xTickLabels: { [-2 * Math.PI]: '−2π', [2 * Math.PI]: '2π' },
            fixedYRange: { min: -0.4, max: 1.3 },
            points: [{ x: 0, y: 1, label: '', tone: 'good', style: 'open' }],
            textLabels: [{ x: 1.6, y: 1.12, text: '(0;1)', tone: 'good', anchor: 'start' }],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption: '$y = \\dfrac{\\sin x}{x}$ de $-3\\pi$ à $4\\pi$ : la courbe ondule et s\'aplatit vers 0. En 0, un point vide',
          },
          {
            kind: 'curvePlot',
            curves: [{ fn: (x) => (x === 0 ? 1 : Math.sin(x) / x), tone: 'accent' }],
            xMin: -1,
            xMax: 1,
            xTicks: [-1, 1],
            fixedYRange: { min: -0.2, max: 1.3 },
            yTicks: [1],
            points: [{ x: 0, y: 1, label: '', tone: 'good', style: 'open' }],
            textLabels: [{ x: 0.12, y: 0.7, text: '(0;1)', tone: 'good', anchor: 'start' }],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption: 'Zoom de $-1$ à $1$ : près de 0, la courbe colle au point vide $(0\\,;1)$',
          },
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — pourquoi sin x ⁄ x tend vers 1 en 0',
        blocks: [
          {
            kind: 'para',
            text: 'On regarde d\'abord les $x$ de $\\left]0\\,;\\dfrac{\\pi}{2}\\right[$, donc la limite à droite de 0.',
          },
          {
            kind: 'para',
            text:
              '**Étape 1 — comparer trois longueurs.** Sur le cercle trigonométrique, place le point $M$ de l\'arc $x$. ' +
              '$B$ est le pied de la perpendiculaire tracée de $M$ vers $[OA]$. ' +
              '$T$ est le point où la droite $OM$ coupe la tangente au cercle en $A$. ' +
              'Alors $|MB| = \\sin x$, l\'arc $AM$ mesure $x$ et $|AT| = \\tan x$.',
          },
          {
            kind: 'illustration',
            illustration: {
              kind: 'vectorPlane',
              xMin: -0.3,
              xMax: 1.5,
              yMin: -0.25,
              yMax: 1.4375,
              // Cercle de rayon 1 tracé en arcs (et non `circle`, qui n'est pas découpé au cadre de la figure).
              curves: [
                { fn: (x) => Math.sqrt(Math.max(0, 1 - x * x)), tone: 'faint', xMin: -0.3, xMax: 1 },
                { fn: (x) => -Math.sqrt(Math.max(0, 1 - x * x)), tone: 'faint', xMin: 0.969, xMax: 1 },
                { fn: (x) => Math.sqrt(Math.max(0, 1 - x * x)), tone: 'accent', xMin: Math.cos(0.9), xMax: 1 },
              ],
              vectors: [
                { from: { x: 0, y: 0 }, to: { x: 1, y: Math.tan(0.9) }, tone: 'faint', arrow: false },
                { from: { x: Math.cos(0.9), y: Math.sin(0.9) }, to: { x: Math.cos(0.9), y: 0 }, tone: 'good', arrow: false },
                { from: { x: 1, y: 0 }, to: { x: 1, y: Math.tan(0.9) }, tone: 'bad', arrow: false },
              ],
              points: [
                { x: 0, y: 0, label: 'O', tone: 'ink', labelPos: 'below' },
                { x: 1, y: 0, label: 'A', tone: 'ink', labelPos: 'right' },
                { x: Math.cos(0.9), y: 0, label: 'B', tone: 'good', labelPos: 'below' },
                { x: Math.cos(0.9), y: Math.sin(0.9), label: 'M', tone: 'accent', labelPos: 'left' },
                { x: 1, y: Math.tan(0.9), label: 'T', tone: 'bad', labelPos: 'right' },
              ],
              angleArcs: [{ cx: 0, cy: 0, fromDeg: 0, toDeg: (0.9 * 180) / Math.PI, radiusPx: 28, label: 'x', tone: 'accent' }],
              rightAngleMarkers: [{ vertex: { x: Math.cos(0.9), y: 0 }, arm1: { x: 0, y: 0 }, arm2: { x: Math.cos(0.9), y: Math.sin(0.9) } }],
              caption:
                'En vert, $[MB]$ mesure $\\sin x$. En orange, l\'arc $AM$ mesure $x$. ' +
                'En rouge, $[AT]$ mesure $\\tan x$',
            },
          },
          {
            kind: 'para',
            text:
              'La figure montre que $|MB| < \\text{arc } AM < |AT|$. Donc $\\sin x < x < \\tan x$.',
          },
          {
            kind: 'para',
            text:
              '**Étape 2 — diviser par** $\\sin x$. Sur cet intervalle, $\\sin x > 0$ : diviser ne change pas le sens. ' +
              'On obtient $1 < \\dfrac{x}{\\sin x} < \\dfrac{1}{\\cos x}$. ' +
              'On passe aux inverses, tous positifs : le sens change. Donc $\\cos x < \\dfrac{\\sin x}{x} < 1$.',
          },
          {
            kind: 'para',
            text:
              '**Étape 3 — le théorème du sandwich** (point 6). Quand $x \\to 0^+$, $\\cos x \\to \\cos 0 = 1$. ' +
              'La constante 1 tend aussi vers 1. ' +
              'Le quotient $\\dfrac{\\sin x}{x}$ est coincé entre deux fonctions qui tendent vers 1. ' +
              'Donc $\\lim\\limits_{x \\to 0^+} \\dfrac{\\sin x}{x} = 1$.',
          },
          {
            kind: 'para',
            text:
              '**Étape 4 — à gauche de 0.** Pour $x$ dans $\\left]-\\dfrac{\\pi}{2}\\,;0\\right[$, $-x$ est positif et ' +
              '$\\dfrac{\\sin x}{x} = \\dfrac{\\sin(-x)}{-x}$. Quand $x \\to 0^-$, $-x \\to 0^+$ : la limite à gauche vaut aussi 1.',
          },
          {
            kind: 'para',
            text:
              '**Conclusion.** Les limites à gauche et à droite valent 1, donc $\\lim\\limits_{x \\to 0} \\dfrac{\\sin x}{x} = 1$. ' +
              'Pour être honnête, ce n\'est pas une démonstration complète. ' +
              'L\'inégalité $\\sin x < x < \\tan x$ a été lue sur une figure.',
          },
        ],
      },
      {
        kind: 'attention',
        label: 'En radians seulement',
        text:
          'Ce résultat demande $x$ en radians. En degrés, $\\dfrac{\\sin x}{x}$ tend vers $\\dfrac{\\pi}{180}$, ' +
          'environ $0{,}017$, et pas vers 1. Vérifie toujours le mode de ta calculatrice.',
      },
      {
        kind: 'exemple',
        badge: 'faire apparaître sin u ⁄ u',
        formula:
          'Calcule en 0 les limites de $\\dfrac{\\sin 2x}{x}$, de $\\dfrac{\\sin 3x}{2x}$, de $\\dfrac{\\tan x}{x}$ ' +
          'et de $\\dfrac{1-\\cos x}{x}$.',
        steps: [
          {
            tag: 'multiplier et diviser par 2',
            text:
              '$\\dfrac{\\sin 2x}{x} = 2 \\cdot \\dfrac{\\sin 2x}{2x}$. Pose $u = 2x$ : $u \\to 0$, donc $\\dfrac{\\sin u}{u} \\to 1$ ' +
              '(limite d\'une composée, point 7). La limite vaut $2 \\cdot 1 = 2$.',
          },
          {
            tag: 'même idée avec 3x',
            text: '$\\dfrac{\\sin 3x}{2x} = \\dfrac{3}{2} \\cdot \\dfrac{\\sin 3x}{3x}$, qui tend vers $\\dfrac{3}{2}$.',
          },
          {
            tag: 'écrire tan avec sin et cos',
            text: '$\\dfrac{\\tan x}{x} = \\dfrac{\\sin x}{x} \\cdot \\dfrac{1}{\\cos x}$, qui tend vers $1 \\cdot \\dfrac{1}{1} = 1$.',
          },
          {
            tag: 'multiplier par 1 + cos x',
            text:
              'En haut, $(1-\\cos x)(1+\\cos x)$ vaut $1-\\cos^2 x = \\sin^2 x$. ' +
              'Donc $\\dfrac{1-\\cos x}{x} = \\dfrac{\\sin^2 x}{x(1+\\cos x)}$, c\'est-à-dire $\\dfrac{\\sin x}{x} \\cdot \\dfrac{\\sin x}{1+\\cos x}$. ' +
              'Cela tend vers $1 \\cdot \\dfrac{0}{2} = 0$.',
          },
        ],
        result: {
          tag: 'conclusion',
          text:
            'Les limites valent $2$, $\\dfrac{3}{2}$, $1$ et $0$. ' +
            'De même, $\\dfrac{\\sin x}{2x} \\to \\dfrac{1}{2}$ et $\\dfrac{3\\sin x}{4x} \\to \\dfrac{3}{4}$.',
        },
      },
      {
        kind: 'exemple',
        badge: 'limites trigonométriques — signe de chaque côté, composée, comparaison',
        formula:
          'Calcule $\\lim\\limits_{x \\to 0} \\dfrac{1}{\\sin x}$, $\\lim\\limits_{x \\to \\frac{\\pi}{2}} \\dfrac{1}{\\cos x}$, ' +
          '$\\lim\\limits_{x \\to -\\frac{\\pi}{4}} \\dfrac{2x}{\\tan x+1}$, $\\lim\\limits_{x \\to +\\infty} \\cos\\dfrac{1}{x}$ ' +
          'et $\\lim\\limits_{x \\to -\\infty} (x+\\sin x)$.',
        steps: [
          {
            tag: 'forme 1⁄0 — signe de sin x',
            text: 'Juste à gauche de 0, $\\sin x < 0$ ; juste à droite, $\\sin x > 0$. Donc $\\dfrac{1}{\\sin x}$ tend vers $-\\infty$ à gauche et vers $+\\infty$ à droite.',
          },
          {
            tag: 'forme 1⁄0 — signe de cos x',
            text: 'À gauche de $\\dfrac{\\pi}{2}$, $\\cos x > 0$ : $+\\infty$. À droite, $\\cos x < 0$ : $-\\infty$.',
          },
          {
            tag: 'forme k⁄0 — signe de tan x + 1',
            text:
              'En $-\\dfrac{\\pi}{4}$, $\\tan x = -1$ : le dénominateur tend vers 0 et le numérateur vers $-\\dfrac{\\pi}{2}$. ' +
              'La tangente croît : $\\tan x+1 < 0$ à gauche et $> 0$ à droite. On trouve $+\\infty$ à gauche et $-\\infty$ à droite.',
          },
          { tag: 'limite d\'une composée', text: 'Pose $u = \\dfrac{1}{x}$ : $u \\to 0$, et $\\cos u \\to \\cos 0 = 1$.' },
          {
            tag: 'théorème de comparaison (point 6)',
            text: 'Comme $\\sin x \\leq 1$, on a $x+\\sin x \\leq x+1$. Or $x+1 \\to -\\infty$ : donc $x+\\sin x \\to -\\infty$.',
          },
        ],
        result: {
          tag: 'conclusion',
          text:
            'Les trois premières limites n\'existent pas : à gauche et à droite, on trouve deux infinis de signes contraires. ' +
            '$\\lim\\limits_{x \\to +\\infty} \\cos\\dfrac{1}{x} = 1$ et $\\lim\\limits_{x \\to -\\infty} (x+\\sin x) = -\\infty$.',
        },
      },
      // ⟨rédigé par R3 (blocs ci-dessus) — d'après l'exploration 19 (p. 121–122), la synthèse 23 (p. 158–159) et l'exercice 21 :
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
  '**Règles dans** $\\boldsymbol{\\overline{\\mathbb{R}}}$ — on calcule la limite d\'une somme, d\'un produit ou d\'un ' +
    'quotient avec les tableaux. Il reste quatre formes indéterminées : $\\infty-\\infty$, $0\\cdot\\infty$, ' +
    '$\\dfrac{0}{0}$ et $\\dfrac{\\infty}{\\infty}$. Pour une composée : si $\\lim\\limits_{x \\to a} f(x) = b$, alors ' +
    '$\\lim\\limits_{x \\to a} g(f(x)) = \\lim\\limits_{y \\to b} g(y)$, quand cette limite existe.',
  '**Polynômes et fonctions rationnelles** — en un réel $a$, un polynôme tend vers $f(a)$. Pour un quotient, ' +
    'trois cas : dénominateur non nul, forme $\\dfrac{k}{0}$ (infini, signe de chaque côté), forme $\\dfrac{0}{0}$ ' +
    '(factoriser par $x-a$). En $+\\infty$ et en $-\\infty$ : seul le terme de plus haut degré compte.',
  '**Paramètre** $\\boldsymbol{r}$ — cherche les valeurs de $r$ qui donnent la forme $\\dfrac{0}{0}$, et traite-les à part.',
  '**Trigonométrie** — $\\sin x$ et $\\cos x$ n\'ont pas de limite en $\\pm\\infty$. La courbe de $\\tan x$ a des ' +
    'asymptotes verticales $x = \\dfrac{\\pi}{2}+k\\pi$. Et $\\lim\\limits_{x \\to 0} \\dfrac{\\sin x}{x} = 1$, ' +
    'avec $x$ en radians.',
]

export const formulaireGroupesCalculer: FormulaireGroupe[] = [
  {
    title: 'Formes indéterminées',
    formulas: [
      { text: '$\\dfrac{0}{0}$ — factoriser le facteur commun, puis simplifier' },
      { text: '$\\dfrac{\\infty}{\\infty}$ — mettre en évidence le terme de plus haut degré, au numérateur et au dénominateur' },
      { text: '$\\infty-\\infty$ — terme dominant (polynômes) ou expression conjuguée (racines)' },
      { text: '$0\\cdot\\infty$ — écrire le produit comme un quotient, puis simplifier' },
    ],
  },
  {
    title: 'Opérations dans ℝ̄ (m réel)',
    formulas: [
      { text: '$m+(+\\infty) = +\\infty$ ; $m+(-\\infty) = -\\infty$ ; $(+\\infty)+(+\\infty) = +\\infty$' },
      { text: '$m \\cdot (+\\infty) = +\\infty$ si $m > 0$, $-\\infty$ si $m < 0$ (règle des signes)' },
      { text: '$\\dfrac{m}{\\pm\\infty} = 0$', condition: 'un réel divisé par un infini' },
      { text: '$\\dfrac{k}{0^+}$ et $\\dfrac{k}{0^-}$, avec $k \\neq 0$ : un infini', condition: 'signe par la règle des signes' },
    ],
  },
  {
    title: 'Polynômes et rationnelles',
    formulas: [
      { text: '$\\lim\\limits_{x \\to a} P(x) = P(a)$ pour un polynôme $P$' },
      { text: 'En $\\pm\\infty$ : limite du terme de plus haut degré (polynôme), du quotient des termes de plus haut degré (rationnelle)' },
      { text: '$\\lim\\limits_{x \\to a} \\dfrac{1}{(x-a)^n} = +\\infty$ si $n$ est pair', condition: 'si $n$ est impair : $-\\infty$ à gauche, $+\\infty$ à droite' },
    ],
  },
  {
    title: 'Racines carrées',
    formulas: [
      { text: '$(A-B)(A+B) = A^2-B^2$', condition: 'expression conjuguée de $\\sqrt{A}-B$ : $\\sqrt{A}+B$' },
      { text: '$\\sqrt{x^2} = |x|$', condition: 'en $-\\infty$ : $\\sqrt{x^2} = -x$' },
    ],
  },
  {
    title: 'Limite d\'une composée',
    formulas: [
      {
        text: '$\\lim\\limits_{x \\to a} g(f(x)) = \\lim\\limits_{y \\to b} g(y)$',
        condition: 'si $\\lim\\limits_{x \\to a} f(x) = b$ et si la limite de $g$ en $b$ existe',
      },
    ],
  },
  {
    title: 'Limites trigonométriques',
    formulas: [
      { text: '$\\lim\\limits_{x \\to 0} \\dfrac{\\sin x}{x} = 1$', condition: '$x$ en radians' },
      { text: '$\\lim\\limits_{x \\to 0} \\dfrac{\\sin(ax)}{bx} = \\dfrac{a}{b}$ ; $\\lim\\limits_{x \\to 0} \\dfrac{1-\\cos x}{x} = 0$', condition: 'avec $b \\neq 0$' },
      {
        text: '$\\lim\\limits_{x \\to (\\pi/2)^-} \\tan x = +\\infty$ ; $\\lim\\limits_{x \\to (\\pi/2)^+} \\tan x = -\\infty$',
        condition: 'asymptotes verticales $x = \\dfrac{\\pi}{2}+k\\pi$',
      },
      { text: '$\\sin x$, $\\cos x$ et $\\tan x$ : pas de limite en $\\pm\\infty$' },
    ],
  },
]
