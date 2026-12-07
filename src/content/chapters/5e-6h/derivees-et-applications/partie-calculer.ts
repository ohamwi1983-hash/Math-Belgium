import type { ChapterSection, FormulaireGroupe } from '../../../types'

/**
 * 5e (6h) — Dérivées et applications, partie « Calculer des dérivées » (points 3 à 5).
 * Squelette du coordinateur (06/12/2026, chantier C56D) : COPIE du chapitre 5e (4h) « Dérivées et applications »
 * (texte en français simple, exemples, figures et ateliers repris tels quels, blocs redistribués entre les points)
 * + marqueurs des ajouts du manuel 6h (chapitre « Dérivées et applications », p. 194–254). Décisions du professeur
 * (06/12/2026) : partir de la 4h + ajouts 6h ; démonstrations complètes, en douceur ; Lagrange et la composée admis.
 * Cartes : copies 56gen82–56gen101 (alias provisoires vers les applis 4h dans `entrainement/registry.ts`) ;
 * marqueurs `// ⟨à rédiger (R…) : …⟩` = chantier de rédaction ; `// ⟨carte …⟩` et `// ⟨atelier …⟩` = chantiers E et G.
 * Garder `// ⟨fin-point …⟩` en dernière ligne de chaque `blocks`. Plan : `scratchpad/c56-derivees/plan.md`.
 */

export const sectionsCalculer: ChapterSection[] = [
  // ═══════════════════════════════════════════════════════════════════════════════════════════════════════════
  // Point 3 — Fonction dérivée, dérivées usuelles et exposants rationnels (manuel : explorations 3, 6–9 p. 198–203, synthèses 4–6 p. 211–213, exercices 5 B, 6, 14, 15 (série 1) p. 230–235).
  {
    id: 'fonction-derivee-usuelles',
    number: 3,
    title: 'Fonction dérivée, dérivées usuelles et exposants rationnels',
    kicker: 'domaine de dérivabilité, fonction dérivée f′ ; xⁿ, 1⁄x, √x, sin, cos, tan ; radicaux et exposants rationnels, (xʳ)′ = r·xʳ⁻¹',
    titreCourt: 'Dérivées usuelles',
    partie: 'Calculer des dérivées',
    essentiel: [
      'La fonction dérivée f′ associe à chaque x de $\\text{dom}_d f$ le nombre dérivé $f\'(x)$. Le domaine de dérivabilité $\\text{dom}_d f$ peut être plus petit que $\\text{dom}\\, f$.',
      'Dérivées de référence : $(x^n)\' = n\\,x^{n-1}$, $\\left(\\dfrac{1}{x}\\right)\' = -\\dfrac{1}{x^2}$, $(\\sqrt{x})\' = \\dfrac{1}{2\\sqrt{x}}$, $(\\sin x)\' = \\cos x$, $(\\cos x)\' = -\\sin x$, $(\\tan x)\' = \\dfrac{1}{\\cos^2 x}$.',
      'Pour $a > 0$ : $a^{\\frac{m}{n}} = \\sqrt[n]{a^m}$. Et pour r rationnel, $(x^r)\' = r\\,x^{r-1}$ (avec $x > 0$) : n\'oublie pas le facteur r.',
    ],
    enTroisPhrases: [
      'La fonction dérivée $f\'$ donne la pente de la tangente en chaque $x$.',
      'Le tableau des dérivées de référence se démontre avec la définition du nombre dérivé.',
      'Un radical s\'écrit comme une puissance : $\\sqrt[n]{a^m} = a^{\\frac{m}{n}}$, puis $(x^r)\' = r\\,x^{r-1}$.',
    ],
    cartes: [
      { question: 'Dérivées de $\\sqrt{x}$ et de $\\dfrac{1}{x}$ ?', reponse: '$\\dfrac{1}{2\\sqrt{x}}$ (pour $x > 0$) et $-\\dfrac{1}{x^2}$.' },
      { question: 'Pourquoi $\\text{dom}_d f$ peut-il être plus petit que $\\text{dom}\\, f$ ? Un exemple ?', reponse: 'f peut être définie en a sans y être dérivable. Exemple : $\\sqrt{x}$ est définie en 0, mais sa tangente y est verticale.' },
      { question: 'Écris $\\sqrt[3]{5^5} \\cdot \\sqrt[6]{5^2}$ comme une puissance de 5.', reponse: '$5^{\\frac{5}{3}} \\cdot 5^{\\frac{1}{3}} = 5^2 = 25$.' },
      { question: 'Où est l\'erreur ? « $\\left(\\sqrt[11]{x^7}\\right)\' = x^{-\\frac{4}{11}}$. »', reponse: 'Le facteur $\\dfrac{7}{11}$ est oublié : $\\left(x^{\\frac{7}{11}}\\right)\' = \\dfrac{7}{11}\\,x^{-\\frac{4}{11}} = \\dfrac{7}{11\\sqrt[11]{x^4}}$.' },
    ],
    utilise: [
      { cible: '5e-6h/fonctions-trigonometriques#sinus-cosinus', poids: 'utile' },
      { cible: '5e-6h/limites-et-asymptotes#limites-trigonometriques', poids: 'utile' },
    ],
    blocks: [
      // (copié de la 5e (4h), point 3 « fonction-derivee », blocs 0, 2, 3, 4)
      { kind: 'video', title: 'La fonction dérivée : dérivabilité, taux de variation, dérivées de référence', youtubeId: 'ln0Bj-SX6K0' },
      {
        kind: 'intuition',
        label: 'Tu connais déjà ça',
        text:
          'Depuis la 4e, tu connais le taux d\'accroissement d\'une fonction du premier degré : le nombre m, la pente de la droite. Le nombre f′(a), c\'est la même idée, mais pour **n\'importe quelle** courbe, en un point précis. Le principe ne change pas. La seule nouveauté : la pente change maintenant d\'un point à l\'autre.',
      },
      {
        kind: 'rappel',
        label: 'Rappel — domaine de dérivabilité et fonction dérivée',
        items: [
          'f est **dérivable en a** si f′(a) existe. La limite du taux d\'accroissement en a doit donc être un nombre réel (pas ±∞, pas indéfinie). Le **domaine de dérivabilité** de f, noté $\\text{dom}_d f$, est l\'ensemble des réels où f est dérivable. Il peut être plus petit que dom f, le domaine de f (les x pour lesquels f(x) se calcule). Par exemple, $\\sqrt{x}$ est définie en 0, mais pas dérivable en 0 !',
          'Calcule f′(a) par la définition (point 1), mais pour n\'importe quel a de $\\text{dom}_d f$. Ne le fais plus pour une seule valeur. Tu obtiens une nouvelle fonction : la **fonction dérivée** f′. Elle associe à chaque x son nombre dérivé f′(x).',
        ],
      },
      {
        kind: 'exemple',
        badge: 'fonction dérivée obtenue directement par la définition',
        formula: '$f(x) = 2x^2-3x$, dom f = ℝ. Détermine f\'(x) par la définition.',
        steps: [
          {
            tag: 'développer f(x+h) − f(x)',
            text: '$f(x+h) - f(x)$ $= [2(x+h)^2-3(x+h)] - [2x^2-3x]$ $= (2x^2+4xh+2h^2-3x-3h)$ $- 2x^2 + 3x$ $= 4xh+2h^2-3h$',
          },
          {
            tag: 'taux d\'accroissement, simplifié par h',
            text: '$\\dfrac{f(x+h)-f(x)}{h}$ $= \\dfrac{4xh+2h^2-3h}{h}$ $= 4x+2h-3$',
          },
        ],
        result: {
          tag: 'passer à la limite',
          text: '$f\'(x) = \\displaystyle\\lim_{h \\to 0} (4x+2h-3) = 4x-3$, $\\text{dom}_d f = \\mathbb{R}$',
        },
      },
      {
        kind: 'definition',
        label: 'Définitions — domaine de dérivabilité, fonction dérivée',
        items: [
          'Le **domaine de dérivabilité** de f, noté $\\text{dom}_d f$, est l\'ensemble des réels a où f est dérivable. Il est toujours inclus dans le domaine : $\\text{dom}_d f \\subset \\text{dom}\\, f$.',
          'La **fonction dérivée** de f est la fonction $f\'$. Elle associe à chaque réel x de $\\text{dom}_d f$ le nombre dérivé $f\'(x)$. Son domaine est donc $\\text{dom}\\, f\' = \\text{dom}_d f$.',
          'On note aussi la dérivée avec un prime sur l\'expression : $(2x^2-3x)\' = 4x-3$.',
        ],
      },
      {
        kind: 'exemple',
        badge: 'une seule fonction dérivée pour toutes les pentes',
        formula: '$f(x) = -2x^2+3x$. Trouve la pente de la tangente au point d\'abscisse a, puis en $a = 1$, $a = 2$, $a = -1$ et $a = \\dfrac{3}{4}$.',
        steps: [
          { tag: 'taux d\'accroissement en x, simplifié', text: '$\\dfrac{f(x+h)-f(x)}{h}$ $= \\dfrac{-4xh-2h^2+3h}{h}$ $= -4x-2h+3$' },
          { tag: 'passer à la limite', text: '$f\'(x) = 3-4x$, pour tout réel x' },
          { tag: 'remplacer x par chaque valeur', text: '$f\'(1) = -1$ ; $f\'(2) = -5$ ; $f\'(-1) = 7$ ; $f\'\\left(\\dfrac{3}{4}\\right) = 0$' },
        ],
        result: { tag: 'l\'intérêt de f′', text: 'Un seul calcul donne toutes les pentes. En $\\dfrac{3}{4}$, la pente est nulle : c\'est le sommet de la parabole, à tangente horizontale.' },
      },
      // ⟨rédigé par R1 (ci-dessus) : synthèse 4 — `definition` 6.3 (domaine de dérivabilité dom_d f ⊂ dom f) et 6.4 (fonction
      //   dérivée, dom f′ = dom_d f) ; exploration 3 (−2x² + 3x : f′(x) = 3 − 4x ; f′(1) = −1, f′(2) = −5, f′(−1) =
      //   7, f′(3⁄4) = 0) ; l'exemple 2x² − 3x ci-dessus est celui du manuel.⟩
      // (copié de la 5e (4h), point 3 « fonction-derivee », blocs 10, 11)
      { kind: 'subheading', text: 'Dérivées de référence' },
      {
        kind: 'featureTable',
        headers: ['f(x)', "f′(x)"],
        rows: [
          ['$x^n$', '$n\\,x^{n-1}$'],
          ['$\\sqrt{x}$ (dérivable pour $x > 0$)', '$\\dfrac{1}{2\\sqrt{x}}$'],
          ['$\\dfrac{1}{x}$', '$-\\dfrac{1}{x^2}$'],
          ['$\\sin x$', '$\\cos x$'],
          ['$\\cos x$', '$-\\sin x$'],
          ['$\\tan x$', '$\\dfrac{1}{\\cos^2 x}$'],
          ['$k$ (constante)', '$0$'],
        ],
      },
      {
        kind: 'para',
        text:
          'D\'où vient ce tableau ? Chaque ligne se démontre avec la définition du nombre dérivé, comme au point 1. Les démonstrations de ce point traitent k, $x^n$, $\\dfrac{1}{x}$ et $\\sqrt{x}$. La tangente se démontre au point 4. Le sinus et le cosinus sont admis.',
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — (x²)′ = 2x, puis k, x, kx et (xⁿ)′ = n·xⁿ⁻¹, par la définition',
        blocks: [
          { kind: 'para', text: '**a.** $f(x) = x^2$. Le taux d\'accroissement entre x et $x+h$ vaut $\\dfrac{(x+h)^2-x^2}{h} = \\dfrac{2xh+h^2}{h} = 2x+h$. Quand $h \\to 0$, il tend vers $2x$. Donc $(x^2)\' = 2x$.' },
          { kind: 'para', text: '**b. Les trois plus simples.** Pour une constante k, le taux vaut $\\dfrac{k-k}{h} = 0$ : $(k)\' = 0$. Pour x, il vaut $\\dfrac{(x+h)-x}{h} = 1$ : $(x)\' = 1$. Pour $kx$, il vaut $\\dfrac{k(x+h)-kx}{h} = k$ : $(kx)\' = k$.' },
          { kind: 'para', text: '**c.** $f(x) = x^n$, avec n entier, $n \\geq 2$. On utilise une factorisation qui généralise $a^2-b^2 = (a-b)(a+b)$ : $a^n-b^n$ $= (a-b)\\big(a^{n-1}+a^{n-2}b+\\dots+b^{n-1}\\big)$. La deuxième parenthèse contient n termes.' },
          { kind: 'para', text: 'Avec $a = x+h$ et $b = x$, on a $a-b = h$. Le taux d\'accroissement devient : $\\dfrac{(x+h)^n-x^n}{h}$ $= (x+h)^{n-1}+(x+h)^{n-2}\\,x$ $+\\dots+x^{n-1}$.' },
          { kind: 'para', text: 'Quand $h \\to 0$, chacun des n termes tend vers $x^{n-1}$. Le taux tend donc vers $n\\,x^{n-1}$. Donc $(x^n)\' = n\\,x^{n-1}$.' },
        ],
      },
      // ⟨rédigé par R1 (ci-dessus et ci-dessous) : synthèse 5 — démonstration COMPLÈTE de (x²)′ = 2x par la définition (taux 2x + h), puis
      //   exercice 5 B en douceur (k, x, kx, xⁿ par aⁿ − bⁿ = (a − b)(aⁿ⁻¹ + … + bⁿ⁻¹), 1⁄x, √x : réutiliser la
      //   démonstration copiée ci-dessous) ; sin et cos : lus sur les graphiques (exploration 7, figures 10–11) et
      //   ADMIS ici — le manuel renvoie leur démonstration à un autre chapitre (« chapitre 8 » : jamais de numéro) ;
      //   (tan x)′ est démontré au point 4 (quotient).⟩
      // (copié de la 5e (4h), point 3 « fonction-derivee », blocs 12)
      {
        kind: 'exempleLibre',
        label: 'Démonstration — 1⁄x et √x, retrouvées à partir de la définition (point 1)',
        blocks: [
          {
            kind: 'para',
            text:
              'Ce sont les deux entrées les moins évidentes du tableau ci-dessus. Mieux vaut savoir d\'où elles viennent que les apprendre par cœur. Tu peux les retrouver directement, avec la méthode du point 1.',
          },
          { kind: 'para', text: '**a.** $f(x) = 1/x$ ($x \\in \\mathbb{R}_0$)' },
          {
            kind: 'para',
            text:
              'Taux d\'accroissement — même dénominateur, puis simplifié par h : ' +
              '$\\dfrac{1/(x+h) - 1/x}{h} = \\dfrac{x-(x+h)}{h \\cdot x(x+h)}$ $= \\dfrac{-h}{h \\cdot x(x+h)} = \\dfrac{-1}{x(x+h)}$',
          },
          { kind: 'para', text: 'Passe à la limite : $f\'(x) = \\displaystyle\\lim_{h \\to 0} \\dfrac{-1}{x(x+h)} = -\\dfrac{1}{x^2}$' },
          { kind: 'para', text: '**b.** $f(x) = \\sqrt{x}$ ($x > 0$ : en 0, on diviserait par $\\sqrt{0}$, et la tangente y est verticale)' },
          {
            kind: 'para',
            text:
              'Forme indéterminée $\\frac{0}{0}$ : multiplie par l\'expression conjuguée : ' +
              '$\\dfrac{\\sqrt{x+h}-\\sqrt{x}}{h} = \\dfrac{(x+h)-x}{h(\\sqrt{x+h}+\\sqrt{x})}$ $= \\dfrac{1}{\\sqrt{x+h}+\\sqrt{x}}$',
          },
          { kind: 'para', text: 'Passe à la limite : $f\'(x) = \\displaystyle\\lim_{h \\to 0} \\dfrac{1}{\\sqrt{x+h}+\\sqrt{x}} = \\dfrac{1}{2\\sqrt{x}}$' },
          {
            kind: 'para',
            text:
              'Les dérivées de sin x et cos x se démontrent aussi par la définition. Mais il faut développer $\\sin(x+h)$ et $\\cos(x+h)$, avec des formules que tu n\'as pas encore vues. On les admet ici : le graphique du sinus et du cosinus, dans ce point, les rend crédibles.',
          },
        ],
      },
      { kind: 'subheading', text: 'Sinus et cosinus : lire leurs dérivées sur le graphique' },
      {
        kind: 'para',
        text:
          'Regarde la pente de la courbe de $\\sin x$ en quelques points. En 0, la courbe monte avec une pente 1 : or $\\cos 0 = 1$. En $\\dfrac{\\pi}{2}$, au sommet, la pente est nulle : or $\\cos\\dfrac{\\pi}{2} = 0$. En $\\pi$, la courbe descend avec une pente $-1$ : or $\\cos\\pi = -1$.',
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: (x) => Math.sin(x), tone: 'accent' },
            { fn: (x) => Math.cos(x), tone: 'good' },
            { fn: (x) => x, tone: 'faint', xMin: -0.8, xMax: 0.8 },
            { fn: () => 1, tone: 'faint', xMin: Math.PI / 2 - 0.8, xMax: Math.PI / 2 + 0.8 },
            { fn: (x) => Math.PI - x, tone: 'faint', xMin: Math.PI - 0.8, xMax: Math.PI + 0.8 },
          ],
          xMin: -2 * Math.PI,
          xMax: 2 * Math.PI,
          xTicks: [-2 * Math.PI, -Math.PI, -Math.PI / 2, Math.PI / 2, Math.PI, 2 * Math.PI],
          xTickLabels: { [-2 * Math.PI]: '−2π', [-Math.PI]: '−π', [-Math.PI / 2]: '−π/2', [Math.PI / 2]: 'π/2', [Math.PI]: 'π', [2 * Math.PI]: '2π' },
          yTicks: [-1, 1],
          fixedYRange: { min: -1.6, max: 1.6 },
          points: [
            { x: 0, y: 0, label: '', tone: 'accent' },
            { x: Math.PI / 2, y: 1, label: 'pente 0', tone: 'accent', labelPos: 'above' },
            { x: Math.PI, y: 0, label: '', tone: 'accent' },
          ],
          textLabels: [
            { x: 0.3, y: -0.6, text: 'pente 1', tone: 'accent', anchor: 'start' },
            { x: Math.PI + 0.3, y: 0.7, text: 'pente −1', tone: 'accent', anchor: 'start' },
          ],
          xAxisLabel: 'x',
          yAxisLabel: 'y',
          caption:
            'La courbe de $\\sin x$ (orange), trois de ses tangentes (grises) et la courbe de $\\cos x$ (verte). En chaque x, la pente de la courbe orange vaut l\'ordonnée de la courbe verte : $(\\sin x)\' = \\cos x$.',
        },
      },
      {
        kind: 'para',
        text:
          'De la même façon, la pente de la courbe de $\\cos x$ vaut $-\\sin x$ en chaque x. On admet ces deux résultats : $(\\sin x)\' = \\cos x$ et $(\\cos x)\' = -\\sin x$.',
      },
      {
        kind: 'attention',
        label: 'En radians seulement',
        text: 'Ces deux formules ne valent que si x est en radians. Règle ta calculatrice (Casio Graph Math+) en mode Radian avant de calculer une dérivée de sinus ou de cosinus.',
      },
      { kind: 'subheading', text: 'Puissances à exposant rationnel' },
      {
        kind: 'intuition',
        label: 'Pourquoi écrire √2 comme une puissance de 2 ?',
        text:
          'Range les puissances de 2 : $2^8 = 256$, $2^4 = 16$, $2^2 = 4$, $2^1 = 2$. À chaque pas, l\'exposant est divisé par 2 et le nombre devient sa racine carrée. Le pas suivant donne donc $\\sqrt{2}$, avec l\'exposant $\\dfrac{1}{2}$ : $\\sqrt{2} = 2^{\\frac{1}{2}}$. Puis $\\sqrt[4]{2} = 2^{\\frac{1}{4}}$. Les règles des puissances restent vraies : $\\left(2^{\\frac{1}{2}}\\right)^2 = 2^1 = 2$.',
      },
      {
        kind: 'definition',
        label: 'Définition — puissance à exposant rationnel',
        items: [
          'Soit a un réel positif ($a > 0$), m un entier et n un naturel non nul. On définit $a^{\\frac{m}{n}} = \\sqrt[n]{a^m}$.',
          'La fraction $\\dfrac{m}{n}$ est un **exposant rationnel**. Le **radical** $\\sqrt[n]{b}$ est la racine n-ième de b. Pour $b > 0$, c\'est le nombre positif qui, élevé à la puissance n, donne b. Le nombre n s\'appelle l\'indice du radical.',
          'Exemples : $25^{\\frac{1}{2}} = \\sqrt{25} = 5$ ; $8^{\\frac{2}{3}} = \\sqrt[3]{8^2} = \\sqrt[3]{64} = 4$ ; $16^{-\\frac{1}{4}} = \\sqrt[4]{\\dfrac{1}{16}} = \\dfrac{1}{2}$.',
        ],
      },
      {
        kind: 'attention',
        label: 'Et si la base est négative ?',
        text:
          'La racine cubique d\'un négatif existe : $\\sqrt[3]{-8} = -2$, car $(-2)^3 = -8$. Mais on ne l\'écrit pas comme une puissance. Sinon, deux écritures de la même fraction donneraient deux résultats. $(-8)^{\\frac{1}{3}}$ vaudrait $-2$, mais $(-8)^{\\frac{2}{6}}$ vaudrait $\\sqrt[6]{(-8)^2} = \\sqrt[6]{64} = 2$. Dans ce cours, une puissance à exposant rationnel a donc toujours une base positive.',
      },
      {
        kind: 'para',
        text:
          'Avec ces exposants, les règles de calcul des puissances restent vraies : on l\'admet. Pour $a > 0$ et r, s rationnels : $a^r \\cdot a^s = a^{r+s}$, $\\dfrac{a^r}{a^s} = a^{r-s}$ et $\\left(a^r\\right)^s = a^{rs}$. On a aussi $a^{\\frac{m}{n}} = \\left(\\sqrt[n]{a}\\right)^m$ : on peut prendre la racine d\'abord.',
      },
      {
        kind: 'exemple',
        badge: 'calculer avec des radicaux de même base',
        formula:
          'Calcule de tête $\\sqrt[3]{5^5} \\cdot \\sqrt[6]{5^2}$, puis $\\sqrt[4]{7^3} \\cdot \\sqrt[8]{49}$, puis $\\dfrac{\\sqrt[3]{10\\,000}}{\\sqrt[6]{100\\,000}} \\cdot \\sqrt{10}$.',
        steps: [
          { tag: 'écrire chaque radical comme une puissance de 5', text: '$5^{\\frac{5}{3}} \\cdot 5^{\\frac{2}{6}} = 5^{\\frac{5}{3}+\\frac{1}{3}} = 5^2 = 25$' },
          { tag: 'même idée en base 7, avec 49 = 7²', text: '$7^{\\frac{3}{4}} \\cdot 7^{\\frac{2}{8}} = 7^{\\frac{3}{4}+\\frac{1}{4}} = 7^1 = 7$' },
          { tag: 'en base 10', text: '$\\dfrac{10^{\\frac{4}{3}}}{10^{\\frac{5}{6}}} \\cdot 10^{\\frac{1}{2}}$ $= 10^{\\frac{8}{6}-\\frac{5}{6}+\\frac{3}{6}} = 10^1 = 10$' },
        ],
        result: { tag: 'la méthode', text: 'Écris tout comme une puissance de la même base. Ensuite, additionne ou soustrais les exposants.' },
      },
      {
        kind: 'exemple',
        badge: 'puissances à exposant rationnel, sans calculatrice',
        formula: 'Calcule sans calculatrice $\\left(\\dfrac{1}{16}\\right)^{\\frac{5}{2}}$ et $0{,}0625^{-\\frac{1}{4}}$.',
        steps: [
          { tag: 'prendre la racine d\'abord', text: '$\\left(\\dfrac{1}{16}\\right)^{\\frac{5}{2}} = \\left(\\sqrt{\\dfrac{1}{16}}\\right)^5$ $= \\left(\\dfrac{1}{4}\\right)^5 = \\dfrac{1}{1024}$' },
          { tag: 'écrire 0,0625 comme une fraction', text: '$0{,}0625 = \\dfrac{1}{16}$, donc $0{,}0625^{-\\frac{1}{4}} = 16^{\\frac{1}{4}} = \\sqrt[4]{16} = 2$' },
        ],
        result: { tag: 'à retenir', text: 'Avec la racine d\'abord, les nombres restent petits. Un exposant négatif inverse le nombre.' },
      },
      {
        kind: 'astuce',
        label: 'À la calculatrice',
        text: 'Sur la Casio Graph Math+, tape la base, la touche de puissance, puis l\'exposant sous forme de fraction : $5^{\\frac{2}{3}} \\approx 2{,}924$. Vérifie à l\'écran que toute la fraction est bien dans l\'exposant.',
      },
      {
        kind: 'piege',
        label: 'Deux erreurs avec les radicaux',
        text:
          '$\\sqrt[3]{a^{27}} = a^{\\frac{27}{3}} = a^9$, et non $a^3$ : on divise l\'exposant par l\'indice, on ne prend pas sa racine. Et $\\sqrt[4]{a^4} = |a|$, pas a. Par exemple, pour $a = -2$ : $\\sqrt[4]{(-2)^4} = \\sqrt[4]{16} = 2$.',
      },
      {
        kind: 'para',
        text:
          'La formule $(x^n)\' = n\\,x^{n-1}$ reste vraie avec un exposant rationnel. On l\'admet : pour r rationnel et $x > 0$, $(x^r)\' = r\\,x^{r-1}$. Vérifie-la sur $\\sqrt{x} = x^{\\frac{1}{2}}$ : $\\dfrac{1}{2}\\,x^{-\\frac{1}{2}} = \\dfrac{1}{2\\sqrt{x}}$. C\'est bien la ligne du tableau !',
      },
      {
        kind: 'exemple',
        badge: 'dériver un radical en passant par une puissance',
        formula: 'Calcule la dérivée de $f(x) = \\sqrt[11]{x^7}$, pour $x > 0$.',
        steps: [
          { tag: 'écrire le radical comme une puissance', text: '$f(x) = x^{\\frac{7}{11}}$' },
          { tag: 'appliquer (xʳ)′ = r·xʳ⁻¹', text: '$f\'(x) = \\dfrac{7}{11}\\,x^{\\frac{7}{11}-1} = \\dfrac{7}{11}\\,x^{-\\frac{4}{11}}$' },
          { tag: 'revenir aux radicaux', text: '$x^{-\\frac{4}{11}} = \\dfrac{1}{x^{\\frac{4}{11}}} = \\dfrac{1}{\\sqrt[11]{x^4}}$' },
        ],
        result: {
          tag: 'résultat',
          text: '$f\'(x) = \\dfrac{7}{11\\sqrt[11]{x^4}}$. Piège : ne perds pas le facteur $\\dfrac{7}{11}$ en route. Écrire seulement $x^{-\\frac{4}{11}}$ est faux.',
        },
      },
      {
        kind: 'para',
        text:
          '**Pour t\'entraîner.** Dérive, pour $x > 0$ : $f(x) = -5x^3+4x^2+2\\sqrt[3]{x^2}-1$ (réponse : $f\'(x) = -15x^2+8x+\\dfrac{4}{3\\sqrt[3]{x}}$). Puis $g(x) = x^2+x^3\\sqrt{x}$ : écris $x^3\\sqrt{x} = x^{\\frac{7}{2}}$ (réponse : $g\'(x) = 2x+\\dfrac{7}{2}\\,x^{\\frac{5}{2}}$).',
      },
      {
        kind: 'historique',
        titre: 'Newton, Leibniz, puis Lagrange : le nom « dérivée »',
        text:
          'Au 17e siècle, deux savants inventent presque en même temps le calcul des dérivées. En Angleterre, **Isaac Newton** étudie le mouvement des corps. Il appelle « fluxion » la vitesse à laquelle une grandeur change. En Allemagne, **Gottfried Wilhelm Leibniz** cherche les tangentes aux courbes. Il calcule avec des écarts « infiniment petits », qu\'il note dx et dy. Pendant un siècle, on se dispute : qu\'est-ce qu\'un nombre infiniment petit ? En 1797, **Joseph-Louis Lagrange**, né à Turin et installé à Paris, publie sa Théorie des fonctions analytiques. Il y donne le nom de « fonction dérivée » et la notation f′(x) que tu utilises. Au 19e siècle, la notion de limite donnera enfin des bases solides à tout ce calcul.',
        image: {
          src: '/images/historique/newton.jpg',
          alt: 'Portrait d\'Isaac Newton',
          caption: 'Isaac Newton (1642–1727), portrait par Godfrey Kneller, 1689.',
        },
      },
      // ⟨rédigé par R1 (ci-dessus) : `subheading` « Puissances à exposant rationnel » — synthèse 6, explorations 8–9 :
      //   définition 6.5 a^(m⁄n) = ⁿ√(aᵐ) POUR a > 0 (m ∈ ℤ, n ∈ ℕ₀ ; la condition du manuel sur les négatifs est
      //   confuse : (−8)^(2⁄6) ≠ (−8)^(1⁄3) — garder ∛(−8) = −2 comme radical) ; règles de calcul sur les puissances
      //   (Marie : ∛(5⁵)·⁶√(5²) = 25 ; Arthur : ⁴√(7³)·⁸√49 = 7 ; ∛10 000 ⁄ ⁶√100 000 · √10 = 10) ; (xʳ)′ = r·xʳ⁻¹
      //   admis pour r rationnel ; exemple CORRIGÉ (¹¹√x⁷)′ = 7⁄11 · x^(−4⁄11) = 7 ⁄ (11 · ¹¹√x⁴) (le manuel perd le
      //   facteur 7⁄11) ; exercice 6 (vrai ⁄ faux : ∛(a²⁷) = a⁹ ≠ a³ ; ⁴√(a⁴) = |a| ; a^(4⁄3) = a∛a pour a ≥ 0 ;
      //   ∛(⁴√(a⁶)) = √a) ; exercice 14 (5 ; 1⁄1 024 ; 6 ; 4∛4 ; 3 ; 2 ; 100 ; 6) ; calculatrice Casio Graph Math+ ;
      //   exercice 15 série 1 g–i (radicaux ; ⚠ « ²√(x³) » du manuel = √(x³)).⟩
      {
        kind: 'entrainement',
        title: 'Puissances à exposant rationnel et radicaux',
        generatorId: '56gen102',
        description: [
          'Écris un radical comme une puissance, et une puissance comme un radical. Calcule de tête des nombres comme ∛(5⁵) · ⁶√(5²). Dérive c·ⁿ√(xᵐ) en passant par xʳ, sans oublier le facteur r. Et des égalités à juger : vraies ou fausses ?',
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 102. Puissances à exposant rationnel et radicaux »',
      },
      // ⟨fin-point fonction-derivee-usuelles⟩
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════════════════════════════════════
  // Point 4 — Dérivable donc continue ; somme, produit et quotient (manuel : exploration 10 a–b p. 204, synthèses 7–8 p. 214–218, exercice 15 (séries 2 et 3) p. 235).
  {
    id: 'regles-derivation',
    number: 4,
    title: 'Dérivable donc continue ; somme, produit et quotient',
    kicker: 'dérivable en a ⇒ continue en a (|x| : l\'inverse est faux) ; (f + g)′, (f·g)′, (f ⁄ g)′ démontrées',
    titreCourt: 'Somme, produit, quotient',
    partie: 'Calculer des dérivées',
    essentiel: [
      'Une fonction dérivable en a est continue en a. L\'inverse est faux : $|x|$ est continue en 0, mais pas dérivable en 0.',
      '$(k \\cdot f)\' = k \\cdot f\'$, $(f+g)\' = f\'+g\'$, $(f \\cdot g)\' = f\'g+fg\'$ et $\\left(\\dfrac{f}{g}\\right)\' = \\dfrac{f\'g-fg\'}{g^2}$, là où $g(x) \\neq 0$.',
      'Jamais $(fg)\' = f\'g\'$ ni $\\left(\\dfrac{f}{g}\\right)\' = \\dfrac{f\'}{g\'}$ : le produit et le quotient demandent toujours la formule complète.',
    ],
    enTroisPhrases: [
      'Une fonction dérivable ne fait jamais de saut : elle est continue.',
      'On dérive une somme terme à terme, un produit avec $(fg)\' = f\'g+fg\'$.',
      'Pour un quotient : $\\left(\\dfrac{f}{g}\\right)\' = \\dfrac{f\'g-fg\'}{g^2}$, attention au signe moins.',
    ],
    cartes: [
      { question: 'f est dérivable en a. Est-elle continue en a ? Et dans l\'autre sens ?', reponse: 'Oui, elle est continue en a. L\'inverse est faux : $|x|$ est continue en 0, mais pas dérivable en 0 (pentes $-1$ et 1).' },
      { question: 'Où est l\'erreur ? « $f(x) = (2x+1)(x^2-3)$, donc $f\'(x) = 2 \\cdot 2x = 4x$. »', reponse: 'Le produit des dérivées : $(uv)\' = u\'v+uv\'$, ici $f\'(x) = 6x^2+2x-6$.' },
      { question: 'Dérivée de $\\dfrac{5x-1}{x^2}$ ?', reponse: '$\\dfrac{5x^2-(5x-1) \\cdot 2x}{x^4} = \\dfrac{2-5x}{x^3}$.' },
      { question: 'Dérivée de $3x \\cdot \\cos x$ ?', reponse: '$3\\cos x+3x \\cdot (-\\sin x) = 3\\cos x-3x\\sin x$.' },
    ],
    utilise: [
      { cible: '5e-6h/continuite#continuite-reel', poids: 'indispensable' },
      { cible: '5e-6h/limites-et-asymptotes#regles-calcul', poids: 'utile', rappel: '$\\lim\\limits_{x \\to a} f(x) = L$ : f(x) se rapproche d\'autant plus de L que x se rapproche de a. Si la limite à gauche et la limite à droite diffèrent, la limite en a n\'existe pas. Trois formes indéterminées : $\\dfrac{0}{0}$, on factorise et on simplifie ; $\\dfrac{\\infty}{\\infty}$, on met en évidence le terme de plus haut degré ; $\\infty-\\infty$, terme dominant ou expression conjuguée s\'il y a des racines.' },
    ],
    blocks: [
      // (copié de la 5e (4h), point 3 « fonction-derivee », blocs 1)
      { kind: 'video', title: 'Règles de dérivation : somme, produit, quotient et règle de la chaîne', youtubeId: 'a-iBVzWtiO8' },
      { kind: 'subheading', text: 'Dérivable, donc continue' },
      {
        kind: 'definition',
        label: 'Théorème — dérivable, donc continue',
        items: [
          'Si f est dérivable en a, alors f est continue en a ([[5e-6h/continuite#continuite-reel|la continuité en un réel]]) : $\\lim\\limits_{x \\to a} f(x) = f(a)$.',
        ],
      },
      // ⟨rédigé par R1 (ci-dessus et ci-dessous) : `subheading` « Dérivable, donc continue » — th. 6.6 et sa démonstration (synthèse 7, celle
      //   copiée ci-dessous, à aligner sur le manuel : f(x) = (f(x) − f(a)) ⁄ (x − a) · (x − a) + f(a)) ; réciproque
      //   fausse : |x| en 0 (taux −1 à gauche, 1 à droite, figure 28) ; lien nommé vers
      //   [[5e-6h/continuite#continuite-reel|la continuité]].⟩
      // (copié de la 5e (4h), point 4 « signe-derivees », blocs 11)
      {
        kind: 'exempleLibre',
        label: 'Démonstration — une fonction dérivable en a est continue en a',
        blocks: [
          { kind: 'para', text: 'Suppose que f est dérivable en a. Pour $x \\neq a$, ajoute et retire $f(a)$, puis écris l\'écart comme un produit : $f(x) = \\dfrac{f(x)-f(a)}{x-a} \\cdot (x-a)+f(a)$.' },
          { kind: 'para', text: 'Quand $x \\to a$, le quotient tend vers le nombre réel $f\'(a)$ : c\'est la définition du nombre dérivé, avec $x = a+h$. Le facteur $(x-a)$ tend vers 0.' },
          { kind: 'para', text: 'Les règles de la limite d\'un produit et d\'une somme donnent : $\\displaystyle\\lim_{x \\to a} f(x) = f\'(a) \\cdot 0+f(a) = f(a)$. La courbe ne fait pas de saut en a : f est continue en a.' },
          { kind: 'para', text: 'Le théorème sert aussi à l\'envers : une fonction qui fait un saut en a n\'y est jamais dérivable. Mais une fonction continue en a n\'est pas toujours dérivable en a : voir l\'exemple de $|x|$.' },
        ],
      },
      {
        kind: 'exemple',
        badge: 'continue sans être dérivable : |x| en 0',
        formula: '$f(x) = |x|$. Montre que f est continue en 0, mais pas dérivable en 0.',
        steps: [
          { tag: 'continue en 0', text: '$\\lim\\limits_{x \\to 0} |x| = 0 = f(0)$ : la courbe ne fait pas de saut.' },
          { tag: 'taux d\'accroissement en 0', text: '$\\dfrac{|0+h|-|0|}{h} = \\dfrac{|h|}{h}$' },
          { tag: 'à gauche et à droite', text: 'Pour $h < 0$, $|h| = -h$ : le taux vaut $-1$. Pour $h > 0$, $|h| = h$ : il vaut $1$.' },
        ],
        result: { tag: 'conclusion', text: 'Les limites à gauche ($-1$) et à droite ($1$) sont différentes. Le taux n\'a donc pas de limite en 0 : f n\'est pas dérivable en 0. La courbe y fait un coin (point 6).' },
        illustration: {
          kind: 'curvePlot',
          curves: [{ fn: (x) => Math.abs(x), tone: 'accent' }],
          xMin: -2.5,
          xMax: 2.5,
          xTicks: [-2, -1, 1, 2],
          yTicks: [1, 2],
          fixedYRange: { min: -0.6, max: 2.6 },
          points: [{ x: 0, y: 0, label: '(0;0)', tone: 'bad', labelPos: 'below' }],
          textLabels: [
            { x: -1.6, y: 2.1, text: 'pente −1', tone: 'ink', anchor: 'middle' },
            { x: 1.6, y: 2.1, text: 'pente 1', tone: 'ink', anchor: 'middle' },
          ],
          xAxisLabel: 'x',
          yAxisLabel: 'y',
          caption: '$f(x) = |x|$ : une courbe sans saut en 0, mais avec un coin. À gauche la pente vaut $-1$, à droite elle vaut 1.',
        },
      },
      // (copié de la 5e (4h), point 3 « fonction-derivee », blocs 13, 14, 15, 16, 17, 18, 19)
      { kind: 'subheading', text: 'Règles de calcul' },
      {
        kind: 'definition',
        label: 'Théorèmes — somme, produit et quotient de deux fonctions',
        items: [
          'Soit x un réel où f et g sont toutes les deux définies. Ce réel x ne doit pas être isolé dans cet ensemble. Si f et g sont dérivables en x, alors :',
          '**Somme** : $f+g$ est dérivable en x et $(f+g)\'(x) = f\'(x)+g\'(x)$.',
          '**Produit** : $f \\cdot g$ est dérivable en x et $(f \\cdot g)\'(x) = f\'(x) \\cdot g(x)+f(x) \\cdot g\'(x)$.',
          '**Quotient** : si de plus $g(x) \\neq 0$, $\\dfrac{f}{g}$ est dérivable en x et $\\left(\\dfrac{f}{g}\\right)\'(x) = \\dfrac{f\'(x) \\cdot g(x)-f(x) \\cdot g\'(x)}{g(x)^2}$.',
        ],
      },
      {
        kind: 'methode',
        label: 'Les 5 règles de calcul',
        items: [
          '**Constante en facteur** — $(k \\cdot u)\' = k \\cdot u\'$ (exemple : $(5x^3)\' = 15x^2$).',
          '**Somme** — $(u+v)\' = u\'+v\'$ (chaque terme se dérive indépendamment).',
          '**Produit** — $(u \\cdot v)\' = u\'v + uv\'$.',
          '**Quotient** — $(u/v)\' = \\dfrac{u\'v - uv\'}{v^2}$ (l\'ordre compte dans le numérateur : u\' **en premier**).',
          '**Composée (chaîne)** — une fonction appliquée au résultat d\'une autre. Si $f(x)=g(u(x))$, alors $f\'(x) = u\'(x) \\cdot g\'(u(x))$. Dérive « de l\'extérieur vers l\'intérieur », puis multiplie par la dérivée de l\'intérieur (point 5).',
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — (k·u)′ = k·u′ et (u + v)′ = u′ + v′',
        blocks: [
          { kind: 'para', text: 'Prends deux fonctions u et v dérivables en x, et un réel k.' },
          { kind: 'para', text: '**a.** Le taux d\'accroissement de $k \\cdot u$ vaut $\\dfrac{k\\,u(x+h)-k\\,u(x)}{h}$ $= k \\cdot \\dfrac{u(x+h)-u(x)}{h}$, qui tend vers $k \\cdot u\'(x)$ quand $h \\to 0$. Donc $(k \\cdot u)\' = k \\cdot u\'$.' },
          { kind: 'para', text: '**b.** Le taux d\'accroissement de $u+v$ vaut $\\dfrac{\\big(u(x+h)+v(x+h)\\big)-\\big(u(x)+v(x)\\big)}{h}$, qu\'on regroupe en $\\dfrac{u(x+h)-u(x)}{h}$ $+\\,\\dfrac{v(x+h)-v(x)}{h}$.' },
          { kind: 'para', text: 'La limite d\'une somme est la somme des limites : quand $h \\to 0$, on obtient $u\'(x)+v\'(x)$. Donc $(u+v)\' = u\'+v\'$.' },
        ],
      },
      {
        kind: 'exemple',
        badge: 'la somme se dérive terme à terme, le produit non',
        formula: 'Avec $f(x) = x^2+2x+1$ et $g(x) = \\dfrac{1}{x}$, compare $(f \\cdot g)\'(x)$ et $f\'(x) \\cdot g\'(x)$.',
        steps: [
          { tag: 'calculer le produit d\'abord', text: '$(f \\cdot g)(x) = \\dfrac{x^2+2x+1}{x}$ $= x+2+\\dfrac{1}{x}$, donc $(f \\cdot g)\'(x) = 1-\\dfrac{1}{x^2}$.' },
          { tag: 'produit des dérivées', text: '$f\'(x) \\cdot g\'(x) = (2x+2) \\cdot \\left(-\\dfrac{1}{x^2}\\right)$ $= -\\dfrac{2x+2}{x^2}$ : ce n\'est pas le même résultat.' },
          { tag: 'avec la formule du produit', text: '$f\'g+fg\' = \\dfrac{2x+2}{x}-\\dfrac{x^2+2x+1}{x^2}$ $= \\dfrac{x^2-1}{x^2} = 1-\\dfrac{1}{x^2}$' },
        ],
        result: { tag: 'conclusion', text: 'La formule $f\'g+fg\'$ donne le bon résultat, pas $f\' \\cdot g\'$. Pour une somme, la règle simple marche : $(x^2+3x)\' = 2x+3$, c\'est bien $(x^2)\'+(3x)\'$.' },
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — la dérivée d’un produit, à partir de la définition',
        blocks: [
          { kind: 'para', text: 'Soit $f = u \\cdot v$, avec u et v dérivables en x. On cherche la limite de $\\dfrac{u(x+h)\\,v(x+h)-u(x)\\,v(x)}{h}$.' },
          { kind: 'para', text: '**L\'astuce : ajouter et retirer** $u(x)\\,v(x+h)$ au numérateur, puis regrouper : $u(x+h)\\,v(x+h)-u(x)\\,v(x)$ $= \\big(u(x+h)-u(x)\\big)\\,v(x+h)$ $+\\,u(x)\\,\\big(v(x+h)-v(x)\\big)$.' },
          { kind: 'para', text: 'On divise par h : $\\dfrac{f(x+h)-f(x)}{h}$ $= \\dfrac{u(x+h)-u(x)}{h} \\cdot v(x+h)$ $+\\,u(x) \\cdot \\dfrac{v(x+h)-v(x)}{h}$.' },
          { kind: 'para', text: 'Quand $h \\to 0$, le premier quotient tend vers $u\'(x)$ et le second vers $v\'(x)$. Et $v(x+h)$ tend vers $v(x)$, car v est dérivable, donc continue (voir plus haut dans ce point). Donc $(uv)\'(x) = u\'(x)\\,v(x)+u(x)\\,v\'(x)$.' },
          { kind: 'para', text: 'Pourquoi pas $u\' \\cdot v\'$ ? Pense à un rectangle de côtés u et v. Quand x avance de h, son aire gagne deux bandes, $v \\cdot \\Delta u$ et $u \\cdot \\Delta v$. Elle gagne aussi un petit coin $\\Delta u \\cdot \\Delta v$, qui devient tout petit comparé à h quand h tend vers 0. C\'est l\'atelier « le rectangle qui grandit ».' },
        ],
      },
      {
        kind: 'astuce',
        label: 'Une autre preuve de (xⁿ)′ = n·xⁿ⁻¹, avec la règle du produit',
        text:
          'Au point 3, tu as démontré $(x^n)\' = n\\,x^{n-1}$ avec une factorisation. La règle du produit en donne une autre preuve, de proche en proche. C\'est vrai pour $n = 1$ : $(x)\' = 1$. Si c\'est vrai pour n, alors $x^{n+1} = x \\cdot x^n$ donne $(x^{n+1})\' = 1 \\cdot x^n+x \\cdot n\\,x^{n-1} = (n+1)\\,x^n$. La formule passe de 1 à 2, puis à 3, et ainsi de suite : c\'est un raisonnement par récurrence.',
      },
      {
        kind: 'astuce',
        label: 'Deux remarques sur les règles',
        text: 'Une constante k est une fonction de dérivée nulle. La règle du produit donne donc $(k \\cdot f)\' = 0 \\cdot f+k \\cdot f\' = k \\cdot f\'$.',
        items: [
          'Le quotient se démontre aussi directement, comme le produit. On met le taux au même dénominateur $h \\cdot g(x) \\cdot g(x+h)$. Puis on ajoute et on retire $f(x) \\cdot g(x)$ au numérateur. Le calcul est plus long, pour le même résultat.',
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — la dérivée d’un quotient, à partir de celle de 1⁄v',
        blocks: [
          { kind: 'para', text: '**a. La dérivée de** $\\dfrac{1}{v}$, avec v dérivable et $v(x) \\neq 0$. Le taux d\'accroissement vaut $\\dfrac{1}{h}\\left(\\dfrac{1}{v(x+h)}-\\dfrac{1}{v(x)}\\right) = \\dfrac{v(x)-v(x+h)}{h\\,v(x)\\,v(x+h)}$ $= -\\dfrac{v(x+h)-v(x)}{h} \\cdot \\dfrac{1}{v(x)\\,v(x+h)}$.' },
          { kind: 'para', text: 'Quand $h \\to 0$, il tend vers $-v\'(x) \\cdot \\dfrac{1}{v(x)^2}$ : $\\left(\\dfrac{1}{v}\\right)\' = -\\dfrac{v\'}{v^2}$ (la ligne $\\dfrac{1}{u}$ du tableau de la règle de la chaîne, plus bas).' },
          { kind: 'para', text: '**b. Le quotient est un produit** : $\\dfrac{u}{v} = u \\cdot \\dfrac{1}{v}$. La règle du produit donne $\\left(\\dfrac{u}{v}\\right)\' = u\' \\cdot \\dfrac{1}{v}+u \\cdot \\left(-\\dfrac{v\'}{v^2}\\right)$ $= \\dfrac{u\'v}{v^2}-\\dfrac{uv\'}{v^2} = \\dfrac{u\'v-uv\'}{v^2}$.' },
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — (tan x)′ = 1 / cos² x',
        blocks: [
          { kind: 'para', text: '$\\tan x = \\dfrac{\\sin x}{\\cos x}$, pour $\\cos x \\neq 0$. Avec $u = \\sin x$, $u\' = \\cos x$, $v = \\cos x$ et $v\' = -\\sin x$, la règle du quotient donne :' },
          { kind: 'para', text: '$(\\tan x)\' = \\dfrac{\\cos x \\cdot \\cos x-\\sin x \\cdot (-\\sin x)}{\\cos^2 x}$ $= \\dfrac{\\cos^2 x+\\sin^2 x}{\\cos^2 x} = \\dfrac{1}{\\cos^2 x}$, car $\\cos^2 x+\\sin^2 x = 1$.' },
          { kind: 'para', text: 'En coupant la fraction en deux, $\\dfrac{\\cos^2 x}{\\cos^2 x}+\\dfrac{\\sin^2 x}{\\cos^2 x}$, on obtient aussi $(\\tan x)\' = 1+\\tan^2 x$.' },
        ],
      },
      {
        kind: 'featureTable',
        headers: ['Fonction', 'Dérivée', 'Exemple'],
        rows: [
          ['$f+g$', '$f\'+g\'$', '$(x^2+4x)\' = 2x+4$'],
          ['$f \\cdot g$', '$f\' \\cdot g+f \\cdot g\'$', '$(3x \\cdot \\cos x)\' = 3\\cos x+3x \\cdot (-\\sin x)$'],
          ['$\\dfrac{f}{g}$', '$\\dfrac{f\' \\cdot g-f \\cdot g\'}{g^2}$', '$\\left(\\dfrac{5x-1}{x^2}\\right)\' = \\dfrac{5x^2-(5x-1) \\cdot 2x}{x^4} = \\dfrac{2-5x}{x^3}$'],
          ['$k \\cdot f$', '$k \\cdot f\'$', '$(3x^2)\' = 3 \\cdot 2x = 6x$'],
        ],
      },
      {
        kind: 'attention',
        label: 'Une formule de dérivée ne vaut que là où tout existe',
        text: 'Les formules s\'appliquent seulement là où les deux côtés de l\'égalité existent. Par exemple, $\\sqrt{x}$ est définie en 0, mais $\\dfrac{1}{2\\sqrt{x}}$ ne l\'est pas : la formule ne dit rien en 0. En cas de doute, reviens aux conditions des théorèmes.',
      },
      // ⟨rédigé par R1 (ci-dessus) : synthèse 8 — les trois théorèmes 6.7, 6.8, 6.9 énoncés avec leurs conditions (x non isolé
      //   dans dom f ∩ dom g ; g(x) ≠ 0) ; démonstrations du manuel EN DOUCEUR (artifice « − f(x)g(x + h) + f(x)g(x
      //   + h) » pour le produit ; dénominateur h·g(x)·g(x + h) pour le quotient), en blocs repliables, en plus de
      //   celles copiées (garder une seule démonstration par règle : choisir la plus simple et dire l'autre en
      //   astuce) ; remarque « les formules ne valent que si les deux membres ont le même domaine » ; tableau
      //   mnémotechnique du manuel (x² + 4x ; 3x cos x ; (5x − 1) ⁄ x² → (2 − 5x) ⁄ x³ ; 3x²) ; exploration 10 a–b.⟩
      // (copié de la 5e (4h), point 3 « fonction-derivee », blocs 24, 25, 26, 27, 28, 29)
      {
        kind: 'exemple',
        badge: 'règle du produit',
        formula: '$f(x) = (2x+1)(x^2-3)$. Calcule f\'(x).',
        steps: [
          { tag: 'identifier u et v', text: '$u(x)=2x+1$, $u\'(x)=2$ ; $v(x)=x^2-3$, $v\'(x)=2x$' },
          { tag: 'appliquer (uv)\'=u\'v+uv\'', text: '$f\'(x) = 2(x^2-3) + (2x+1)(2x)$ $= 2x^2-6 + 4x^2+2x$' },
        ],
        result: { tag: 'résultat, réduit', text: '$f\'(x) = 6x^2 + 2x - 6$' },
      },
      {
        kind: 'para',
        text:
          'Vérification par développement direct : $f(x)=(2x+1)(x^2-3)=2x^3+x^2-6x-3$. Sa dérivée ' +
          'terme à terme redonne bien $6x^2+2x-6$.',
      },
      {
        kind: 'wrongRight',
        wrongTag: 'piège — produit des dérivées',
        wrong: '$u\'(x) \\cdot v\'(x) = 2 \\cdot 2x = 4x \\neq f\'(x)$',
        rightTag: 'correct — règle du produit',
        right: '$u\'v+uv\' = 6x^2+2x-6 = f\'(x)$',
      },
      {
        kind: 'atelier',
        tag: 'rectangle-produit-widget',
        label: 'Manipule toi-même : le rectangle qui grandit',
        caption:
          'Un rectangle de côtés $u$ et $v$ : quand x avance de h, son aire gagne deux bandes, $v\\cdot\\Delta u$ et $u\\cdot\\Delta v$. Elle gagne aussi un petit coin $\\Delta u\\cdot\\Delta v$. Fais tendre h vers 0 : les bandes donnent $u\'v+uv\'$ et le coin disparaît. $u\'\\cdot v\'$ n\'est donc jamais la dérivée.',
      },
      {
        kind: 'attention',
        label: '(uv)\' ≠ u\'·v\', et (u⁄v)\' ≠ u\'⁄v\'',
        text:
          'C\'est l\'erreur la plus fréquente de ce chapitre. On dérive chaque facteur d\'un produit ou d\'un quotient **séparément**, puis on recombine le tout. Seules la somme et la composition ont une règle « simple ». Le produit et le quotient demandent **toujours** la formule complète : $u\'v+uv\'$ ou $\\dfrac{u\'v-uv\'}{v^2}$. Jamais de raccourci !',
      },
      {
        kind: 'exemple',
        badge: 'règle du quotient',
        formula: '$f(x) = \\dfrac{x^2+1}{x-2}$. Calcule f\'(x).',
        steps: [
          { tag: 'identifier u et v', text: '$u(x)=x^2+1$, $u\'(x)=2x$ ; $v(x)=x-2$, $v\'(x)=1$' },
          {
            tag: 'appliquer (u⁄v)\'=(u\'v−uv\') / v², ordre du numérateur respecté',
            text: '$f\'(x) = \\dfrac{2x(x-2) - (x^2+1)(1)}{(x-2)^2}$ $= \\dfrac{2x^2-4x-x^2-1}{(x-2)^2}$',
          },
        ],
        result: { tag: 'résultat, réduit', text: '$f\'(x) = \\dfrac{x^2-4x-1}{(x-2)^2}$' },
      },
      {
        kind: 'exemple',
        badge: 'un quotient avec sinus et cosinus',
        formula: '$f(x) = \\dfrac{2+\\sin x}{2+\\cos x}$. Calcule $f\'(x)$.',
        steps: [
          { tag: 'identifier u et v', text: '$u(x) = 2+\\sin x$, $u\'(x) = \\cos x$ ; $v(x) = 2+\\cos x$, $v\'(x) = -\\sin x$. Et $v(x) \\geq 1$ ne s\'annule jamais.' },
          { tag: 'appliquer (u⁄v)′ = (u′v − uv′) / v²', text: '$f\'(x) = \\dfrac{N(x)}{(2+\\cos x)^2}$, avec $N(x) = \\cos x\\,(2+\\cos x)$ $-(2+\\sin x)(-\\sin x)$' },
          { tag: 'développer le numérateur', text: '$2\\cos x+\\cos^2 x+2\\sin x+\\sin^2 x$ $= 2\\cos x+2\\sin x+1$, car $\\cos^2 x+\\sin^2 x = 1$' },
        ],
        result: { tag: 'résultat', text: '$f\'(x) = \\dfrac{2\\cos x+2\\sin x+1}{(2+\\cos x)^2}$, pour tout réel x' },
      },
      {
        kind: 'para',
        text:
          '**Pour t\'entraîner.** $(\\sin x \\cos x)\' = \\cos^2 x-\\sin^2 x$ (règle du produit). $\\left(\\dfrac{4x^2+2}{3x-5}\\right)\' = \\dfrac{2(6x^2-20x-3)}{(3x-5)^2}$ (règle du quotient). $(x^2\\cos x)\' = 2x\\cos x-x^2\\sin x$.',
      },
      // ⟨rédigé par R1 (ci-dessus) : exercice 15 séries 2 et 3 (produits, quotients, trigonométriques) — deux ou trois exemples
      //   de plus, dont un quotient trigonométrique ((2 + sin x) ⁄ (2 + cos x)).⟩
      // (copié de la 5e (4h), point 3 « fonction-derivee », blocs 34, 35)
      {
        kind: 'historique',
        titre: 'Le premier manuel qui réunit tout le calcul différentiel',
        text:
          'En 1748, l\'Italienne **Maria Gaetana Agnesi** publie Instituzioni Analitiche. C\'est le premier livre qui présente, de façon claire et complète, tout le calcul différentiel **et** intégral. On y trouve exactement les règles de dérivation que tu viens d\'apprendre : somme, produit, quotient, composée. Pour la première fois, elles forment un vrai cours bien construit, et non une suite d\'articles de recherche dispersés. Le livre est traduit dans plusieurs langues et utilisé dans toute l\'Europe pendant des dizaines d\'années. En 1750, à 32 ans, Agnesi devient la première femme nommée professeure de mathématiques dans une université, à Bologne. Elle n\'y a pourtant jamais enseigné : elle a préféré se consacrer à aider les pauvres et les malades.',
        image: {
          src: '/images/historique/agnesi.jpg',
          alt: 'Portrait de Maria Gaetana Agnesi',
          caption: 'Maria Gaetana Agnesi (1718–1799), gravure, 18e siècle.',
        },
      },
      {
        kind: 'entrainement',
        title: 'Fonction dérivée',
        generatorId: '56gen85',
        description: [
          'Reconnais la structure de f(x) : règle de base, produit, quotient ou composée. ' +
            'Décompose-la si besoin, puis calcule f′(x) — avec ou sans fonctions trigonométriques.',
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 85. Fonction dérivée »',
      },
      // ⟨fin-point regles-derivation⟩
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════════════════════════════════════
  // Point 5 — Dérivée d'une fonction composée (manuel : exploration 10 c p. 204, synthèse 9 p. 218–219, exercice 16 (séries 1 à 4) p. 235–236).
  {
    id: 'derivee-composee',
    number: 5,
    title: 'Dérivée d\'une fonction composée',
    kicker: '(g ∘ f)′(x) = g′(f(x))·f′(x) ; (uⁿ)′, (√u)′, (1⁄u)′, sin u, cos u, tan u',
    titreCourt: 'Règle de la chaîne',
    partie: 'Calculer des dérivées',
    essentiel: [
      'Si f est dérivable en x et g dérivable en $f(x)$, alors $(g \\circ f)\'(x) = g\'(f(x)) \\cdot f\'(x)$. Ce théorème est admis.',
      'Dans les calculs, on appelle u la fonction intérieure : si $f(x) = g(u(x))$, alors $f\'(x) = u\'(x) \\cdot g\'(u(x))$.',
      'Dérive l\'extérieure en gardant l\'intérieur, puis multiplie par la dérivée de l\'intérieur. Avec trois étages, on multiplie trois dérivées.',
    ],
    enTroisPhrases: [
      'Une composée est une fonction appliquée au résultat d\'une autre.',
      'On dérive l\'extérieure en gardant l\'intérieur, puis on multiplie par $u\'(x)$.',
      'Le piège : oublier le facteur $u\'(x)$, par exemple dans $(\\sin 2x)\' = 2\\cos 2x$.',
    ],
    cartes: [
      { question: '$f(x) = (2x-1)^3$ : que vaut $f\'(x)$ ?', reponse: '$f\'(x) = 2 \\cdot 3(2x-1)^2 = 6(2x-1)^2$ : sans oublier le facteur $u\'(x) = 2$.' },
      { question: 'Dérivée de $\\sin(x^2+1)$ ?', reponse: '$\\cos(x^2+1) \\cdot 2x = 2x\\cos(x^2+1)$.' },
      { question: 'Où est l\'erreur ? « $(\\sin^2 x)\' = 2\\sin x$. »', reponse: 'Il manque la dérivée de l\'intérieur : $(\\sin^2 x)\' = 2\\sin x \\cdot \\cos x$.' },
      { question: 'Dérivée de $\\sqrt{u(x)}$ ?', reponse: '$\\dfrac{u\'(x)}{2\\sqrt{u(x)}}$, là où $u(x) > 0$.' },
    ],
    utilise: [
      { cible: '5e-6h/limites-et-asymptotes#composer-decomposer', poids: 'indispensable', rappel: '$(g\\circ f)(x) = g(f(x))$ se lit « g après f » : d\'abord f, ensuite g. En général, $f\\circ g \\ne g\\circ f$. Décomposer : repère la toute dernière opération effectuée (la fonction la plus extérieure), enlève-la, recommence.' },
    ],
    blocks: [
      {
        kind: 'intuition',
        label: 'Deviner la formule avec sin 2x',
        text:
          'On admet deux formules que tu démontreras plus tard : $\\sin 2x = 2\\sin x\\cos x$ et $\\cos 2x = \\cos^2 x-\\sin^2 x$. La règle du produit donne alors $(\\sin 2x)\' = 2(\\cos x \\cdot \\cos x-\\sin x \\cdot \\sin x)$ $= 2\\cos 2x$. Or $\\sin 2x$ est une composée : d\'abord $x \\mapsto 2x$, ensuite le sinus ([[5e-6h/limites-et-asymptotes#composer-decomposer|composer et décomposer]]). Le résultat $2\\cos 2x$, c\'est « cosinus de l\'intérieur » fois « dérivée de l\'intérieur ». Ce n\'est pas $\\cos 2x$ !',
      },
      {
        kind: 'definition',
        label: 'Théorème (admis) — dérivée d\'une composée',
        items: [
          'Soit x un réel du domaine de $g \\circ f$ (« g après f »), qui n\'est pas un réel isolé de ce domaine. Si f est dérivable en x et g dérivable en $f(x)$, alors $g \\circ f$ est dérivable en x : $(g \\circ f)\'(x) = g\'(f(x)) \\cdot f\'(x)$.',
          'Ici, f est la fonction **intérieure** (calculée en premier) et g la fonction **extérieure**. On admet ce théorème, sans démonstration.',
        ],
      },
      {
        kind: 'attention',
        label: 'Attention aux lettres',
        text: 'Dans les exemples, f désigne souvent la fonction entière, comme $f(x) = (2x-1)^3$. On appelle alors u la fonction intérieure. Le théorème s\'écrit : si $f(x) = g(u(x))$, alors $f\'(x) = u\'(x) \\cdot g\'(u(x))$. C\'est la même règle, avec d\'autres noms.',
      },
      // ⟨rédigé par R1 (ci-dessus) : exploration 10 c en intuition (sin 2x = 2 sin x cos x ; choisir la bonne formule parmi
      //   quatre) — les formules de sin 2x et cos 2x ne sont pas encore vues en 5e (6h) : les DONNER, sans renvoi
      //   numéroté ; renvoi à l'exploration des « fonctions en chaîne » par un lien nommé vers
      //   [[5e-6h/limites-et-asymptotes#composer-decomposer|composer et décomposer]] ; théorème 6.10 ADMIS (comme le
      //   manuel) ; notation du manuel g ∘ f (« g après f ») gardée.⟩
      // (copié de la 5e (4h), point 3 « fonction-derivee », blocs 20, 21, 22, 23, 30, 31, 32, 33)
      { kind: 'subheading', text: 'La règle de la chaîne : cas particuliers courants' },
      {
        kind: 'featureTable',
        headers: ['f(x) — u fonction dérivable de x', "f′(x)"],
        rows: [
          ['$u^n$', "$n\\,u^{n-1} \\cdot u'$"],
          ['$u^r$ (r rationnel, avec $u > 0$)', "$r\\,u^{r-1} \\cdot u'$"],
          ['$\\dfrac{1}{u}$', "$-\\dfrac{u'}{u^2}$"],
          ['$\\sqrt{u}$ (avec $u > 0$)', "$\\dfrac{u'}{2\\sqrt{u}}$"],
          ['$\\sin u$', "$u' \\cos u$"],
          ['$\\cos u$', "$-u' \\sin u$"],
          ['$\\tan u$', "$\\dfrac{u'}{\\cos^2 u}$"],
        ],
      },
      {
        kind: 'para',
        text:
          'Ce tableau vient directement de la formule générale. Par exemple, pour $f(x)=u^n$ : $g(u)=u^n$, donc $g\'(u)=n\\,u^{n-1}$, et $f\'(x)=u\'(x) \\cdot g\'(u(x))=n\\,u^{n-1} \\cdot u\'$. Chaque ligne du tableau n\'est qu\'une application de cette même règle, avec une « extérieure » g différente à chaque fois.',
      },
      {
        kind: 'para',
        text:
          '**Une autre notation.** Leibniz écrivait la dérivée $\\dfrac{dy}{dx}$. C\'est un « tout petit écart de y » divisé par un « tout petit écart de x ». C\'est le taux d\'accroissement, à la limite. La règle de la chaîne s\'y lit presque comme une simplification de fractions : $\\dfrac{dy}{dx} = \\dfrac{dy}{du} \\cdot \\dfrac{du}{dx}$. Tu retrouveras cette notation en physique.',
      },
      {
        kind: 'exemple',
        badge: 'règle de la chaîne (composée)',
        formula: '$f(x) = (2x-1)^3$. Calcule f\'(x).',
        steps: [
          { tag: 'décomposer — intérieure u(x)=2x−1, extérieure g(u)=u³', text: '$u\'(x)=2$ ; $g\'(u)=3u^2$' },
          { tag: 'appliquer f′(x)=u′(x)·g′(u(x))', text: '$f\'(x) = 2 \\cdot 3(2x-1)^2 = 6(2x-1)^2$' },
        ],
        result: { tag: 'résultat', text: '$f\'(x) = 6(2x-1)^2$' },
        illustration: {
          kind: 'chain',
          stages: ['u=2x−1'],
          highlightIndex: 0,
          outputLabel: '(2x−1)³',
          caption:
            'décomposition de $f(x)=(2x-1)^3$ — intérieure $u(x)=2x-1$ (encadré), sortie $g(u)=u^3$. ' +
            'On dérive l\'extérieure g d\'abord ($3u^2$), puis on multiplie par $u\'(x)=2$ : ' +
            'l\'ordre inverse de la construction.',
        },
      },
      {
        kind: 'para',
        text:
          'Vérification par développement direct : $(2x-1)^3=8x^3-12x^2+6x-1$, dérivée $= ' +
          '24x^2-24x+6$. Et $6(2x-1)^2=6(4x^2-4x+1)$ $=24x^2-24x+6$. Les deux méthodes tombent ' +
          'exactement d\'accord.',
      },
      {
        kind: 'atelier',
        tag: 'engrenages-chaine-widget',
        label: 'Manipule toi-même : les engrenages de la chaîne',
        caption:
          'Trois roues $x \\to u \\to y$, avec $u = 2x-1$ et $y = u^3$ comme dans l\'exemple. Quand x avance un peu, u tourne 2 fois plus, et y tourne $3u^2$ fois plus que u. Les « vitesses » se multiplient : $\\dfrac{dy}{dx} = \\dfrac{du}{dx} \\cdot \\dfrac{dy}{du}$.',
      },
      {
        kind: 'astuce',
        label: 'Repérer d\'abord la structure, avant de dériver',
        text:
          'Avant tout calcul, demande-toi : est-ce une **somme** de termes séparés (règle de base) ? Un **produit** de deux facteurs ? Un **quotient** ? Ou une fonction « dans » une autre (composée) ? Repère ça d\'abord : tu éviteras d\'appliquer la mauvaise règle. Piège fréquent : traiter une composée (ex. $\\sin(2x)$) comme si l\'intérieur ne comptait pas. On oublie alors le facteur de la chaîne ! Et simplifie d\'abord quand c\'est possible : $3x^2 \\cdot x^4 = 3x^6$ se dérive directement en $18x^5$, sans règle du produit.',
      },
      {
        kind: 'exemple',
        badge: 'composée avec un sinus, puis avec un cube',
        formula: 'Calcule la dérivée de $f(x) = \\sin(x^2+1)$, puis celle de $q(x) = (3x^2-7x)^3$.',
        steps: [
          { tag: 'f : intérieure u(x) = x² + 1, extérieure sinus', text: '$u\'(x) = 2x$ et $(\\sin u)\' = \\cos u \\cdot u\'$' },
          { tag: 'f′(x)', text: '$f\'(x) = \\cos(x^2+1) \\cdot 2x$ $= 2x\\cos(x^2+1)$' },
          { tag: 'q : intérieure u(x) = 3x² − 7x, extérieure cube', text: '$u\'(x) = 6x-7$ et $(u^3)\' = 3u^2 \\cdot u\'$' },
          { tag: 'q′(x)', text: '$q\'(x) = 3(3x^2-7x)^2 \\cdot (6x-7)$' },
        ],
        result: { tag: 'à retenir', text: 'Dérive l\'extérieure en gardant l\'intérieur tel quel. Puis multiplie par la dérivée de l\'intérieur.' },
      },
      {
        kind: 'exemple',
        badge: 'trois étages : le carré d\'un sinus',
        formula: 'Calcule la dérivée de $f(x) = \\sin^2(3x+2)$, autrement dit $f(x) = \\big(\\sin(3x+2)\\big)^2$.',
        steps: [
          { tag: 'décomposer en trois étages', text: '$x \\mapsto 3x+2 \\mapsto \\sin(3x+2)$ $\\mapsto \\big(\\sin(3x+2)\\big)^2$' },
          { tag: 'dériver chaque étage, de l\'extérieur vers l\'intérieur', text: 'Le carré : $2\\sin(3x+2)$. Le sinus : $\\cos(3x+2)$. L\'intérieur : $3$.' },
          { tag: 'multiplier les trois dérivées', text: '$f\'(x) = 2\\sin(3x+2) \\cdot \\cos(3x+2) \\cdot 3$ $= 6\\sin(3x+2)\\cos(3x+2)$' },
        ],
        result: { tag: 'piège', text: 'Écrire $f\'(x) = 2\\sin(3x+2)$ oublie deux étages : le cosinus et le facteur 3.' },
      },
      {
        kind: 'exemple',
        badge: 'une racine d\'un quotient',
        formula: 'Calcule la dérivée de $f(x) = \\sqrt{\\dfrac{2+x}{2-x}}$, pour $-2 < x < 2$.',
        steps: [
          { tag: 'intérieure u(x), puis u′(x) par la règle du quotient', text: '$u(x) = \\dfrac{2+x}{2-x}$ ; $u\'(x) = \\dfrac{(2-x)-(2+x) \\cdot (-1)}{(2-x)^2}$ $= \\dfrac{4}{(2-x)^2}$' },
          { tag: 'appliquer (√u)′ = u′ / (2√u)', text: '$f\'(x) = \\dfrac{4}{(2-x)^2} \\cdot \\dfrac{1}{2\\sqrt{\\frac{2+x}{2-x}}}$' },
          { tag: 'simplifier', text: '$(2-x)^2\\,\\sqrt{\\dfrac{2+x}{2-x}}$ $= (2-x)\\sqrt{2-x}\\,\\sqrt{2+x}$ $= (2-x)\\sqrt{4-x^2}$' },
        ],
        result: { tag: 'résultat', text: '$f\'(x) = \\dfrac{2}{(2-x)\\sqrt{4-x^2}}$' },
      },
      {
        kind: 'para',
        text:
          '**Pour t\'entraîner.** $(\\cos^3 2x)\' = -6\\cos^2(2x)\\,\\sin(2x)$. $\\left(x^2\\sin\\dfrac{1}{x}\\right)\' = 2x\\sin\\dfrac{1}{x}-\\cos\\dfrac{1}{x}$ (produit, puis chaîne). Avec un exposant rationnel : $\\sqrt[3]{2+\\sin(2x^2+1)} = \\big(2+\\sin(2x^2+1)\\big)^{\\frac{1}{3}}$ a pour dérivée $\\dfrac{4x\\cos(2x^2+1)}{3\\sqrt[3]{\\big(2+\\sin(2x^2+1)\\big)^2}}$.',
      },
      // ⟨rédigé par R1 (ci-dessus) : synthèse 9, exemples 1 et 2 (sin(x² + 1) → 2x cos(x² + 1) ; (3x² − 7x)³ → 3(3x² − 7x)²(6x
      //   − 7)) avec les MÊMES lettres que le théorème (intérieure f, extérieure g — le manuel les appelle g et h,
      //   ce qui se confond avec l'énoncé) ; exercice 16 : une racine (√((2 + x) ⁄ (2 − x))), une trigonométrique
      //   (sin²(3x + 2), cos³ 2x), un mélange (x² sin(1⁄x), ∛(2 + sin(2x² + 1))).⟩
      {
        kind: 'entrainement',
        title: 'Dériver une composée : racines, puissances et trigonométrie',
        generatorId: '56gen103',
        description: [
          'Décompose f en une fonction intérieure u et une fonction extérieure g. Calcule u′, puis g′, puis f′ avec la règle de la chaîne. Sur des puissances, des racines, sin, cos, tan (en radians) et des mélanges.',
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 103. Dériver une composée : racines, puissances et trigonométrie »',
      },
      // ⟨fin-point derivee-composee⟩
    ],
  },
]

export const recapItemsCalculer: string[] = [
  '**Fonction dérivée** — $f\'$ associe à chaque $x$ de $\\text{dom}_d f$ le nombre $f\'(x)$, avec $\\text{dom}_d f \\subset \\text{dom}\\, f$. Dérivées de référence : $(x^n)\'=n\\,x^{n-1}$, $\\left(\\dfrac{1}{x}\\right)\'=-\\dfrac{1}{x^2}$, $(\\sqrt{x})\'=\\dfrac{1}{2\\sqrt{x}}$ (pour $x>0$), $(\\sin x)\'=\\cos x$, $(\\cos x)\'=-\\sin x$ ($x$ en radians), $(\\tan x)\'=\\dfrac{1}{\\cos^2 x}$.',
  '**Exposant rationnel** — pour $a>0$ : $a^{\\frac{m}{n}}=\\sqrt[n]{a^m}$ ; les règles des puissances restent vraies. Pour $r$ rationnel et $x>0$ : $(x^r)\'=r\\,x^{r-1}$, sans oublier le facteur $r$.',
  '**Dérivable, donc continue** — l\'inverse est faux : $|x|$ est continue en $0$, mais pas dérivable en $0$.',
  '**Règles de calcul** — somme, produit ($u\'v+uv\'$), quotient ' +
        '($\\dfrac{u\'v-uv\'}{v^2}$, là où $v \\neq 0$). Jamais $(uv)\'=u\'v\'$ ni ' +
        '$\\left(\\dfrac{u}{v}\\right)\'=\\dfrac{u\'}{v\'}$ !',
  '**Composée** — $(g \\circ f)\'(x)=g\'(f(x)) \\cdot f\'(x)$ (admis) ; avec $u$ l\'intérieure : $\\big(g(u(x))\\big)\'=u\'(x) \\cdot g\'(u(x))$. Exemple : $(\\sin 2x)\'=2\\cos 2x$.',
]

export const formulaireGroupesCalculer: FormulaireGroupe[] = [
  {
      title: 'Dérivées de référence',
      formulas: [
        {
          text:
            '$(x^n)\' = n x^{n-1}$ ; $(\\sqrt{x})\' = \\dfrac{1}{2\\sqrt{x}}$ ; ' +
            '$\\left(\\frac{1}{x}\\right)\' = -\\dfrac{1}{x^2}$',
        },
        {
          text:
            '$(\\sin x)\' = \\cos x$ ; $(\\cos x)\' = -\\sin x$ ; ' +
            '$(\\tan x)\' = \\dfrac{1}{\\cos^2 x}$',
          condition: 'x en radians',
        },
        {
          text:
            '$(u^n)\' = n u^{n-1} u\'$ ; $(\\sqrt{u})\' = \\dfrac{u\'}{2\\sqrt{u}}$ ; ' +
            '$\\left(\\frac{1}{u}\\right)\' = -\\dfrac{u\'}{u^2}$',
          condition: 'règle de la chaîne, cas usuels (u fonction de x)',
        },
      ],
    },
  {
      title: 'Puissances à exposant rationnel',
      formulas: [
        { text: '$a^{\\frac{m}{n}} = \\sqrt[n]{a^m} = \\left(\\sqrt[n]{a}\\right)^m$', condition: '$a > 0$, $m$ entier, $n$ naturel non nul' },
        { text: '$a^r \\cdot a^s = a^{r+s}$ ; $\\dfrac{a^r}{a^s} = a^{r-s}$ ; $\\left(a^r\\right)^s = a^{rs}$', condition: '$a > 0$, $r$ et $s$ rationnels' },
        { text: '$(x^r)\' = r\\,x^{r-1}$ ; $(u^r)\' = r\\,u^{r-1} \\cdot u\'$', condition: '$r$ rationnel, $x > 0$, $u > 0$' },
      ],
    },
  {
      title: 'Règles de calcul',
      formulas: [
        { text: '$(k \\cdot u)\' = k \\cdot u\'$ ; $(u+v)\' = u\'+v\'$' },
        { text: '$(uv)\' = u\'v+uv\'$' },
        { text: '$\\left(\\dfrac{u}{v}\\right)\' = \\dfrac{u\'v-uv\'}{v^2}$', condition: 'là où $v \\neq 0$' },
        { text: '$(g \\circ f)\'(x) = g\'(f(x)) \\cdot f\'(x)$', condition: 'composée « g après f »' },
        { text: '$f(x)=g(u(x))$ donne $f\'(x) = u\'(x) \\cdot g\'(u(x))$', condition: 'même règle, u = fonction intérieure' },
      ],
    },
]
