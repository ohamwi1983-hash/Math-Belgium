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
    kicker: 'domaine de dérivabilité, fonction dérivée f′ ; xⁿ, 1⁄x, √x, sin, cos, tan ; a^(m⁄n) = ⁿ√(aᵐ) et (xʳ)′ = r·xʳ⁻¹',
    titreCourt: 'Dérivées usuelles',
    partie: 'Calculer des dérivées',
    // ⟨à revoir (R1) : `essentiel`, `enTroisPhrases` et `cartes` copiés du point 3 de la 4h ; les ajuster au contenu
    //   de CE point (ajouts du manuel 6h, blocs déplacés).⟩
    essentiel: [
      'f est dérivable en a si f′(a) existe et est un nombre réel. La fonction dérivée f′ associe à chaque x de $\\text{dom}_d f$ le nombre $f\'(x)$.',
      '$(k \\cdot u)\' = k \\cdot u\'$, $(u+v)\' = u\'+v\'$, $(uv)\' = u\'v+uv\'$, $\\left(\\dfrac{u}{v}\\right)\' = \\dfrac{u\'v-uv\'}{v^2}$ et, si $f(x) = g(u(x))$, $f\'(x) = u\'(x) \\cdot g\'(u(x))$.',
      'Un taux de variation s\'exprime dans l\'unité de f par unité de la variable. Son signe dit si la grandeur augmente ou diminue.',
    ],
    enTroisPhrases: [
      'La fonction dérivée $f\'$ donne la pente de la tangente en chaque $x$.',
      'On la calcule avec des règles : $(u+v)\' = u\'+v\'$ et $(uv)\' = u\'v+uv\'$.',
      'Pour un quotient : $\\left(\\dfrac{u}{v}\\right)\' = \\dfrac{u\'v-uv\'}{v^2}$, attention au signe moins.',
    ],
    cartes: [
      { question: 'Dérivées de $\\sqrt{x}$ et de $\\dfrac{1}{x}$ ?', reponse: '$\\dfrac{1}{2\\sqrt{x}}$ (pour $x > 0$) et $-\\dfrac{1}{x^2}$.' },
      { question: 'Où est l\'erreur ? « $f(x) = (2x+1)(x^2-3)$, donc $f\'(x) = 2 \\cdot 2x = 4x$. »', reponse: 'Le produit des dérivées : $(uv)\' = u\'v+uv\'$, ici $f\'(x) = 6x^2+2x-6$.' },
      { question: '$f(x) = (2x-1)^3$ : que vaut $f\'(x)$ ?', reponse: '$f\'(x) = 2 \\cdot 3(2x-1)^2 = 6(2x-1)^2$ : sans oublier le facteur $u\'(x) = 2$.' },
      { question: 'Une température (en °C) dépend du temps (en h) : dans quelle unité s\'exprime $f\'(a)$ ?', reponse: 'En °C/h : unité de f par unité de la variable.' },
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
            text: '$f(x+h) - f(x) = [2(x+h)^2-3(x+h)] - [2x^2-3x] = (2x^2+4xh+2h^2-3x-3h) - 2x^2 + 3x = 4xh+2h^2-3h$',
          },
          {
            tag: 'taux d\'accroissement, simplifié par h',
            text: '$\\dfrac{f(x+h)-f(x)}{h} = \\dfrac{4xh+2h^2-3h}{h} = 4x+2h-3$',
          },
        ],
        result: {
          tag: 'passer à la limite',
          text: '$f\'(x) = \\displaystyle\\lim_{h \\to 0} (4x+2h-3) = 4x-3$, $\\text{dom}_d f = \\mathbb{R}$',
        },
      },
      // ⟨à rédiger (R1) : synthèse 4 — `definition` 6.3 (domaine de dérivabilité dom_d f ⊂ dom f) et 6.4 (fonction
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
      // ⟨à rédiger (R1) : synthèse 5 — démonstration COMPLÈTE de (x²)′ = 2x par la définition (taux 2x + h), puis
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
              '$\\dfrac{1/(x+h) - 1/x}{h} = \\dfrac{x-(x+h)}{h \\cdot x(x+h)} = \\dfrac{-h}{h \\cdot x(x+h)} = \\dfrac{-1}{x(x+h)}$',
          },
          { kind: 'para', text: 'Passe à la limite : $f\'(x) = \\displaystyle\\lim_{h \\to 0} \\dfrac{-1}{x(x+h)} = -\\dfrac{1}{x^2}$' },
          { kind: 'para', text: '**b.** $f(x) = \\sqrt{x}$ ($x > 0$ : en 0, on diviserait par $\\sqrt{0}$, et la tangente y est verticale)' },
          {
            kind: 'para',
            text:
              'Forme indéterminée $\\frac{0}{0}$ : multiplie par l\'expression conjuguée : ' +
              '$\\dfrac{\\sqrt{x+h}-\\sqrt{x}}{h} = \\dfrac{(x+h)-x}{h(\\sqrt{x+h}+\\sqrt{x})} = \\dfrac{1}{\\sqrt{x+h}+\\sqrt{x}}$',
          },
          { kind: 'para', text: 'Passe à la limite : $f\'(x) = \\displaystyle\\lim_{h \\to 0} \\dfrac{1}{\\sqrt{x+h}+\\sqrt{x}} = \\dfrac{1}{2\\sqrt{x}}$' },
          {
            kind: 'para',
            text:
              'Les dérivées de sin x et cos x se démontrent aussi par la définition. Mais elles utilisent des limites de trigonométrie qu\'on admet à ce niveau. Retiens simplement le résultat, déjà dans le tableau de référence.',
          },
        ],
      },
      // ⟨à rédiger (R1) : `subheading` « Puissances à exposant rationnel » — synthèse 6, explorations 8–9 :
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
    kicker: 'dérivable en a ⇒ continue en a (|x| : la réciproque est fausse) ; (f + g)′, (f·g)′, (f ⁄ g)′ démontrées',
    titreCourt: 'Somme, produit, quotient',
    partie: 'Calculer des dérivées',
    // ⟨à rédiger (R1) : `essentiel` (1 à 3 phrases), `enTroisPhrases` (exactement 3), 2 à 4 `cartes`.⟩
    utilise: [
      { cible: '5e-6h/continuite#continuite-reel', poids: 'indispensable' },
      { cible: '5e-6h/limites-et-asymptotes#regles-calcul', poids: 'utile', rappel: '$\\lim\\limits_{x \\to a} f(x) = L$ : f(x) se rapproche d\'autant plus de L que x se rapproche de a. Si la limite à gauche et la limite à droite diffèrent, la limite en a n\'existe pas. Trois formes indéterminées : $\\dfrac{0}{0}$, on factorise et on simplifie ; $\\dfrac{\\infty}{\\infty}$, on met en évidence le terme de plus haut degré ; $\\infty-\\infty$, terme dominant ou expression conjuguée s\'il y a des racines.' },
    ],
    blocks: [
      // (copié de la 5e (4h), point 3 « fonction-derivee », blocs 1)
      { kind: 'video', title: 'Règles de dérivation : somme, produit, quotient et règle de la chaîne', youtubeId: 'a-iBVzWtiO8' },
      // ⟨à rédiger (R1) : `subheading` « Dérivable, donc continue » — th. 6.6 et sa démonstration (synthèse 7, celle
      //   copiée ci-dessous, à aligner sur le manuel : f(x) = (f(x) − f(a)) ⁄ (x − a) · (x − a) + f(a)) ; réciproque
      //   fausse : |x| en 0 (taux −1 à gauche, 1 à droite, figure 28) ; lien nommé vers
      //   [[5e-6h/continuite#continuite-reel|la continuité]].⟩
      // (copié de la 5e (4h), point 4 « signe-derivees », blocs 11)
      {
        kind: 'exempleLibre',
        label: 'Démonstration — une fonction dérivable en a est continue en a',
        blocks: [
          { kind: 'para', text: 'Suppose que f est dérivable en a. Pour $h \\neq 0$, écris l\'écart entre $f(a+h)$ et $f(a)$ comme un produit : $f(a+h)-f(a) = \\dfrac{f(a+h)-f(a)}{h} \\cdot h$.' },
          { kind: 'para', text: 'Quand $h \\to 0$, le premier facteur tend vers le nombre réel $f\'(a)$ et le second vers 0 : $\\displaystyle\\lim_{h \\to 0} \\big(f(a+h)-f(a)\\big) = f\'(a) \\cdot 0 = 0$.' },
          { kind: 'para', text: 'Donc $\\displaystyle\\lim_{h \\to 0} f(a+h) = f(a)$ : la courbe ne fait pas de saut en a, f est continue en a.' },
          { kind: 'para', text: 'L\'inverse est faux : $|x|$ est continue en 0, mais n\'y est pas dérivable (point anguleux). Par contre, une fonction qui fait un saut en a n\'y est jamais dérivable.' },
        ],
      },
      // (copié de la 5e (4h), point 3 « fonction-derivee », blocs 13, 14, 15, 16, 17, 18, 19)
      { kind: 'subheading', text: 'Règles de calcul' },
      {
        kind: 'methode',
        label: 'Les 5 règles de calcul',
        items: [
          '**Constante en facteur** — $(k \\cdot u)\' = k \\cdot u\'$ (exemple : $(5x^3)\' = 15x^2$).',
          '**Somme** — $(u+v)\' = u\'+v\'$ (chaque terme se dérive indépendamment).',
          '**Produit** — $(u \\cdot v)\' = u\'v + uv\'$.',
          '**Quotient** — $(u/v)\' = \\dfrac{u\'v - uv\'}{v^2}$ (l\'ordre compte dans le numérateur : u\' **en premier**).',
          '**Composée (chaîne)** — une fonction appliquée au résultat d\'une autre. Si $f(x)=g(u(x))$, alors $f\'(x) = u\'(x) \\cdot g\'(u(x))$. Dérive « de l\'extérieur vers l\'intérieur », puis multiplie par la dérivée de l\'intérieur.',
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
        kind: 'exempleLibre',
        label: 'Démonstration — (x²)′ = 2x, (x³)′ = 3x², puis (xⁿ)′ = n·xⁿ⁻¹',
        blocks: [
          { kind: 'para', text: '**a.** $(x+h)^2-x^2 = 2xh+h^2$ : le taux d\'accroissement vaut $2x+h$, qui tend vers $2x$. Donc $(x^2)\' = 2x$.' },
          { kind: 'para', text: '**b.** $(x+h)^3-x^3 = 3x^2h+3xh^2+h^3$ : le taux vaut $3x^2+3xh+h^2$, qui tend vers $3x^2$. Donc $(x^3)\' = 3x^2$.' },
          { kind: 'para', text: '**c. De proche en proche.** Suppose que $(x^n)\' = n\\,x^{n-1}$ pour un entier $n \\geq 1$ (c\'est vrai pour $n = 1$ : $(x)\' = 1$). Comme $x^{n+1} = x \\cdot x^n$, la règle du produit donne $(x^{n+1})\' = 1 \\cdot x^n+x \\cdot n\\,x^{n-1} = (n+1)\\,x^n$.' },
          { kind: 'para', text: 'La formule passe donc d\'un entier n au suivant. Elle est vraie pour $n = 1$, donc pour 2, puis pour 3, puis pour 4… donc pour tout entier $n \\geq 1$. C\'est un raisonnement par récurrence.' },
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
      // ⟨à rédiger (R1) : synthèse 8 — les trois théorèmes 6.7, 6.8, 6.9 énoncés avec leurs conditions (x non isolé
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
          { tag: 'appliquer (uv)\'=u\'v+uv\'', text: '$f\'(x) = 2(x^2-3) + (2x+1)(2x) = 2x^2-6 + 4x^2+2x$' },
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
            text: '$f\'(x) = \\dfrac{2x(x-2) - (x^2+1)(1)}{(x-2)^2} = \\dfrac{2x^2-4x-x^2-1}{(x-2)^2}$',
          },
        ],
        result: { tag: 'résultat, réduit', text: '$f\'(x) = \\dfrac{x^2-4x-1}{(x-2)^2}$' },
      },
      // ⟨à rédiger (R1) : exercice 15 séries 2 et 3 (produits, quotients, trigonométriques) — deux ou trois exemples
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
    // ⟨à rédiger (R1) : `essentiel` (1 à 3 phrases), `enTroisPhrases` (exactement 3), 2 à 4 `cartes`.⟩
    utilise: [
      { cible: '5e-6h/limites-et-asymptotes#composer-decomposer', poids: 'indispensable', rappel: '$(g\\circ f)(x) = g(f(x))$ se lit « g après f » : d\'abord f, ensuite g. En général, $f\\circ g \\ne g\\circ f$. Décomposer : repère la toute dernière opération effectuée (la fonction la plus extérieure), enlève-la, recommence.' },
    ],
    blocks: [
      // ⟨à rédiger (R1) : exploration 10 c en intuition (sin 2x = 2 sin x cos x ; choisir la bonne formule parmi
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
          '24x^2-24x+6$. Et $6(2x-1)^2=6(4x^2-4x+1)=24x^2-24x+6$. Les deux méthodes tombent ' +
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
      // ⟨à rédiger (R1) : synthèse 9, exemples 1 et 2 (sin(x² + 1) → 2x cos(x² + 1) ; (3x² − 7x)³ → 3(3x² − 7x)²(6x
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
  // ⟨à revoir (R1) : puces copiées de la synthèse de la 4h ; les compléter avec les ajouts du manuel 6h de cette
  //   partie (en KaTeX, voir « Synthèses en KaTeX »).⟩
  '**Fonction dérivée** — règles de la somme, du produit ($u\'v+uv\'$), du quotient ' +
        '($\\dfrac{u\'v-uv\'}{v^2}$) et de la chaîne ($u\'(x) \\cdot g\'(u(x))$). Jamais $(uv)\'=u\'v\'$ ni ' +
        '$\\left(\\dfrac{u}{v}\\right)\'=\\dfrac{u\'}{v\'}$ !',
]

export const formulaireGroupesCalculer: FormulaireGroupe[] = [
  // ⟨à revoir (R1) : groupes copiés du formulaire de la 4h ; n'y mettre QUE les formules dont les générateurs de
  //   cette partie ont besoin.⟩
  {
      title: 'Dérivées de référence',
      formulas: [
        {
          text:
            '$(x^n)\' = n x^{n-1} \\quad (\\sqrt{x})\' = \\dfrac{1}{2\\sqrt{x}} \\quad ' +
            '\\left(\\frac{1}{x}\\right)\' = -\\dfrac{1}{x^2}$',
        },
        {
          text:
            '$(\\sin x)\' = \\cos x \\quad (\\cos x)\' = -\\sin x \\quad ' +
            '(\\tan x)\' = \\dfrac{1}{\\cos^2 x}$',
        },
        {
          text:
            '$(u^n)\' = n u^{n-1} u\' \\quad (\\sqrt{u})\' = \\dfrac{u\'}{2\\sqrt{u}} \\quad ' +
            '\\left(\\frac{1}{u}\\right)\' = -\\dfrac{u\'}{u^2}$',
          condition: 'règle de la chaîne, cas usuels (u fonction de x)',
        },
      ],
    },
  {
      title: 'Règles de calcul',
      formulas: [
        { text: '$(k \\cdot u)\' = k \\cdot u\' \\quad (u+v)\' = u\'+v\'$' },
        { text: '$(uv)\' = u\'v+uv\'$' },
        { text: '$\\left(\\dfrac{u}{v}\\right)\' = \\dfrac{u\'v-uv\'}{v^2}$' },
        { text: '$f(x)=g(u(x)) \\Rightarrow f\'(x) = u\'(x) \\cdot g\'(u(x))$' },
      ],
    },
]
