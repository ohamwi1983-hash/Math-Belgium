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
    // ⟨à rédiger (R3) : `essentiel` (1 à 3 phrases), `enTroisPhrases` (exactement 3), 2 à 4 `cartes`.⟩
    utilise: [
      { cible: '5e-6h/limites-et-asymptotes#regles-calcul', poids: 'indispensable', rappel: '$\\lim\\limits_{x \\to a} f(x) = L$ : f(x) se rapproche d\'autant plus de L que x se rapproche de a. Si la limite à gauche et la limite à droite diffèrent, la limite en a n\'existe pas. Trois formes indéterminées : $\\dfrac{0}{0}$, on factorise et on simplifie ; $\\dfrac{\\infty}{\\infty}$, on met en évidence le terme de plus haut degré ; $\\infty-\\infty$, terme dominant ou expression conjuguée s\'il y a des racines.' },
      { cible: '5e-6h/limites-et-asymptotes#limites-trigonometriques', poids: 'utile' },
    ],
    blocks: [
      {
        kind: 'para',
        text: '**Point en cours de rédaction.** Ici, tu vas calculer certaines limites difficiles grâce aux dérivées. La méthode s\'appelle la règle de L\'Hospital.',
      },
      // ⟨à rédiger (R3) : exploration 15 en intuition (f et g nulles en 3, leurs tangentes : près de 3, f ⁄ g ≈
      //   rapport des pentes — justification par l'approximation affine du point 13 : f(x) ≈ f′(a)(x − a)) ;
      //   théorème 6.22 avec TOUTES ses conditions (dérivables autour de a, g′ ≠ 0, lim f′⁄g′ existe dans ℝ̄) ;
      //   exemples du manuel recalculés : (−x + sin²x) ⁄ (x² + x cos x) en 0 → −1 ; (−3 + tan⁴x) ⁄ (2 + tan²x) en
      //   π⁄2 → +∞ ; variantes à gauche ⁄ à droite : (x³ + 2x) ⁄ (x⁴ + sin²x) → +∞ en 0⁺, −∞ en 0⁻, pas de limite en
      //   0 ; en +∞ : (1 − cos(1⁄x)) ⁄ sin(1⁄x) → 0 ; remarque : inutile pour k ⁄ ±∞ ; `piege` « appliquer la règle
      //   sans forme indéterminée » (exercice 22 j : numérateur 2√2 ≠ 0, ±∞ selon le côté) et « f′⁄g′ sans limite »
      //   (22 f : x cos x ⁄ (x³ − 1) → 0 par le sandwich) ; exercice 22 a–i (calculs.py : √2⁄4 ; 4⁄π ; ±∞ ; 0 ; −2 ⁄
      //   (6 + 3π) ; 0 ; 0 ; 1 ; 0) ; historique : règle trouvée par Jean Bernoulli (1667–1748), publiée par le
      //   marquis de L'Hospital (1696) ; lien nommé vers [[5e-6h/limites-et-asymptotes#regles-calcul|les formes
      //   indéterminées]].⟩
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
    // ⟨à rédiger (R3) : `essentiel` (1 à 3 phrases), `enTroisPhrases` (exactement 3), 2 à 4 `cartes`.⟩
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
          { tag: 'approximation avec h = 0,02', text: '$f(1{,}02) \\approx f(1) + f\'(1) \\cdot 0{,}02 = 1 + 0{,}06 = 1{,}06$' },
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
      // ⟨à rédiger (R3) : exercice 19 (partiellement résolu) — −2x³ + 7x² − 9 près de (2 ; 3) : tangente y − 3 = 4(x
      //   − 2), f(2,1) ≈ 3,4 (vraie valeur 3,348), f(1,99) ≈ 2,96 (2,9595) ; b. √(x + 3) en 1,01 et 0,99 (2,0025 ;
      //   1,9975) ; 1 ⁄ (x² + 1) en 3,01 et 2,99 (0,0994 ; 0,1006) ; c. près de 0 : (1 + x)⁴ ≈ 1 + 4x, √(1 + x) ≈ 1
      //   + x⁄2, 1 ⁄ (1 + x) ≈ 1 − x, sin x ≈ x, erreurs en 0,03 (≈ 0,0055 ; 0,00011 ; 0,00087 ; 0,0000045).⟩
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
      // ⟨à rédiger (R3) : `subheading` « Approcher un zéro : la méthode de Newton-Raphson » — exercice 20 : figure
      //   64 refaite (tangente en A(x₁ ; f(x₁)), elle coupe l'axe en x₂, puis B…) ; formule x₂ = x₁ − f(x₁) ⁄ f′(x₁)
      //   DÉMONTRÉE à partir de l'équation de la tangente (le manuel écrit f′(x₁) ⁄ f(x₁) : ERREUR) ; tableau de x³
      //   − 2x − 5 depuis 3 : 2,36 ; 2,12719678 ; 2,09513604 ; 2,09455167 ; 2,09455148 → 2,0945 ; mise en garde (la
      //   suite ne converge pas toujours : tangente qui revient en x₁) ; comparaison avec la dichotomie (lien nommé
      //   vers [[5e-6h/continuite#valeurs-intermediaires|Bolzano et la dichotomie]]) ; exercice 20 b (1,32472 ;
      //   −0,32219 ; 0,73909) ; calculatrice Casio Graph Math+ (Ans).⟩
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
    // ⟨à revoir (R3) : `essentiel`, `enTroisPhrases` et `cartes` copiés du point 8 de la 4h ; les ajuster au contenu
    //   de CE point (ajouts du manuel 6h, blocs déplacés).⟩
    essentiel: [
      'Grâce à la contrainte, exprime la grandeur à optimiser en fonction d\'**une** seule variable, sur son domaine réaliste. Résous ensuite « dérivée = 0 ».',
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
      { question: 'Pourquoi minimiser $AM^2$ plutôt que AM ?', reponse: 'Le point optimal est le même, et il n\'y a plus de racine à dériver.' },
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
            text: '$S(x) = (x+2)\\left(\\dfrac{32}{x}+4\\right) = 4x + \\dfrac{64}{x} + 40$',
          },
          { tag: 'dériver et résoudre S\'(x)=0', text: '$S\'(x) = 4 - \\dfrac{64}{x^2} = 0 \\iff x^2 = 16 \\iff x = 4$ (on rejette $x = -4$)' },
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
            text: "$V'(x) = (30-2x)^2 + x \\cdot 2(30-2x)(-2) = (30-2x)(30-6x)$ : $V'(x) = 0 \\iff x = 15$ (hors du domaine) ou $x = 5$",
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
      // ⟨à rédiger (R3) : UN ou DEUX exemples du manuel au plus (le point ne doit pas dépasser 12 minutes) — au
      //   choix : exercice 30 (gouttière : A(α) = 144 sin α (1 + cos α), α = 60°, A = 108√3 ≈ 187,06 cm²), exercice
      //   45 (pyramide autour d'une boîte 10 × 10 × 8 : x = 15 cm, h = 24 cm, V = 1 800 cm³), exercice 46 b
      //   (cylindre dans un cône h = 24, R = 8 : rayon 16⁄3, hauteur 8, V = 2 048π⁄9) ; les autres en liste « Pour
      //   t'entraîner ».⟩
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
      // ⟨à rédiger (R3) : exercice 37 (station d'épuration : L(x) = √(16 + x²) + √(4 + (6 − x)²), minimum en x = 4,
      //   L = 6√2 ≈ 8,49 km) ou exercice 38 (désert : rejoindre la piste à 15 − 20⁄√3 ≈ 3,45 km de la ville).⟩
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
    // ⟨à revoir (R3) : `essentiel`, `enTroisPhrases` et `cartes` copiés du point 9 de la 4h ; les ajuster au contenu
    //   de CE point (ajouts du manuel 6h, blocs déplacés).⟩
    essentiel: [
      'Le coût marginal $C\'(q)$ est proche du coût de l\'unité suivante, $C(q+1)-C(q)$, sans lui être égal. On compare les deux par un écart en % de $C\'(q)$.',
      'Bénéfice maximal : $B\'(x) = 0$, avec B′ qui passe de + à −. Cela revient à $R\'(x) = C\'(x)$ (recette marginale = coût marginal).',
      'Le coût moyen $C_M(q) = \\dfrac{C(q)}{q}$ est minimal quand $C\'(q) = C_M(q)$. La dichotomie approche la solution en coupant l\'intervalle en deux à chaque étape.',
    ],
    enTroisPhrases: [
      'On applique les dérivées aux coûts, aux recettes et aux bénéfices.',
      'Le coût marginal $C\'(q)$ est proche du coût de l\'unité suivante, sans lui être égal.',
      'Le bénéfice est maximal quand $B\'(x) = 0$ et que $B\'$ passe de + à −.',
    ],
    cartes: [
      { question: '$C(q) = q^2+4q+100$ : que valent $C\'(10)$ et $C(11)-C(10)$ ?', reponse: '24 € et 25 € : écart $\\approx 4{,}2\\,\\%$ de $C\'(10)$.' },
      { question: 'Où est l\'erreur ? « $R\'(x) = 0$ donne la quantité qui maximise le bénéfice. »', reponse: '$R\'(x) = 0$ maximise la recette seule ; le bénéfice demande $R\'(x) = C\'(x)$.' },
      { question: 'Où le coût marginal est-il minimal ?', reponse: 'Là où $C\'\'(q) = 0$, avec C″ qui passe de − à +.' },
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
          'Pour comparer les deux estimations, on calcule l\'écart en pourcentage de la dérivée : $\\text{écart} = \\dfrac{|C(q+1) - C(q) - C\'(q)|}{|C\'(q)|} \\times 100\\,\\%$. Selon la fonction de coût et la quantité q, il peut être de quelques pour cent ou bien plus grand. La dérivée ne donne qu\'une valeur approchée du coût de l\'unité suivante.',
        ],
      },
      // ⟨à rédiger (R3) : exercice 27 (bougies : C_T(q) = −0,01q² + 2,5q + 60 ; coût moyen des 100 premières 2,10 €
      //   ; C_m(100) = C_T(101) − C_T(100) = 0,49 € ; C_T′(100) = 0,50 € ; note du manuel sur les fonctions de coût
      //   traitées comme continues) ; exercice 31 (C_T(q) = 0,05q³ − q² + 11q + 2 450 : C_m(50) = 292,55 €, C_T′(50)
      //   = 286 €, écart ≈ 2,24 % ; coût moyen minimal en q ≈ 32,79 t où coût marginal = coût moyen ≈ 106,69 €).⟩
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
          { tag: 'recette', text: '$R(x) = x \\cdot p(x) = x(50-x) = 50x - x^2$' },
          { tag: 'bénéfice B(x)=R(x)−C(x)', text: '$B(x) = (50x-x^2) - (x^2+10x+20) = -2x^2 + 40x - 20$' },
          { tag: 'dériver et résoudre B\'(x)=0', text: '$B\'(x) = -4x + 40 = 0 \\iff x = 10$ ; B\' passe de + à − en 10 : bien un maximum' },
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
            text: '$q(3q^2-12q+20) - (q^3-6q^2+20q+50) = 2q^3 - 6q^2 - 50 = 0$ : aucune racine évidente',
          },
          { tag: 'intervalle de départ', text: '$P(q) = 2q^3 - 6q^2 - 50$ : $P(4) = -18 < 0$ et $P(5) = 50 > 0$ ⟹ racine dans $[4\\,;5]$' },
          {
            tag: 'quatre étapes de dichotomie',
            text:
              '$P(4{,}5) \\approx 10{,}75 > 0 \\to [4\\,;4{,}5]$ ; $P(4{,}25) \\approx -4{,}84 < 0 \\to [4{,}25\\,;4{,}5]$ ; ' +
              '$P(4{,}375) \\approx 2{,}64 > 0 \\to [4{,}25\\,;4{,}375]$ ; $P(4{,}3125) \\approx -1{,}18 < 0 \\to [4{,}3125\\,;4{,}375]$',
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
      // ⟨à rédiger (R3) : exercice 42 (30 appartements à 800 € ⁄ semaine, + 40 € = un de moins loué : loyer 1 000 €,
      //   recette 25 000 €) ; la dichotomie ci-dessus peut être remplacée par Newton-Raphson (point 13) : une
      //   phrase.⟩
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
    // ⟨à revoir (R3) : `essentiel`, `enTroisPhrases` et `cartes` copiés du point 11 de la 4h ; les ajuster au
    //   contenu de CE point (ajouts du manuel 6h, blocs déplacés).⟩
    essentiel: [
      '$v(t) = s\'(t)$ et $a(t) = v\'(t) = s\'\'(t)$ ; la position est maximale ou minimale quand v s\'annule en changeant de signe.',
      '$v < 0$ : le mobile recule. Il ralentit quand $|v|$ diminue, donc quand v et a sont de signes contraires.',
      'On rejette un temps négatif. $1$ m/s $= 3{,}6$ km/h. À décélération constante, la distance de freinage est proportionnelle au carré de la vitesse.',
    ],
    enTroisPhrases: [
      'On étudie un mobile avec sa position, sa vitesse et son accélération.',
      'La vitesse est la dérivée de la position : $v(t) = s\'(t)$, puis $a(t) = v\'(t)$.',
      'Si $v < 0$, le mobile recule ; on rejette un temps négatif.',
    ],
    cartes: [
      { question: '$s(t) = -t^2+8t$ : quand le mobile s\'arrête-t-il, et où ?', reponse: '$v(t) = -2t+8 = 0$ en $t = 4$ s, à la position $s(4) = 16$ m.' },
      { question: 'Où est l\'erreur ? « $v(t) < 0$, donc le mobile ralentit. »', reponse: '$v < 0$ veut dire qu\'il recule ; il ralentit seulement si v et a sont de signes contraires.' },
      { question: '14 m/s, en km/h ?', reponse: '$14 \\times 3{,}6 = 50{,}4$ km/h.' },
      { question: 'La vitesse est multipliée par 1,5 : et la distance de freinage ?', reponse: 'Elle est multipliée par $1{,}5^2 = 2{,}25$.' },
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
          '**Lecture physique** : vitesse **instantanée** de variation à l\'instant $a$ (voir point 16).',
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
      // ⟨à rédiger (R3) : exploration 5 (accélération moyenne ⁄ instantanée d'une voiture lue sur la figure 7) ;
      //   synthèse 16 — le tableau des grandeurs (distance ⁄ temps → vitesse ; vitesse ⁄ temps → accélération ;
      //   volume ⁄ temps → débit ; coût ⁄ quantité → coût marginal ; concentration ⁄ temps → vitesse de réaction ;
      //   longueur d'une barre ⁄ température → coefficient de dilatation) : COMPLÉTER le `featureTable` copié
      //   ci-dessous plutôt qu'en ajouter un second.⟩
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
          ['Volume', 'temps', 'débit'],
          ['Coût de production', 'quantité produite', 'coût marginal (section 9)'],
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
          'Comme pour tout extremum (point 8), la position s(t) est maximale ou minimale quand sa dérivée v(t) s\'annule **et** change de signe. Repère toujours ce moment en premier : il organise toute l\'interprétation du mouvement.',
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
      // ⟨à rédiger (R3) : `subheading` « Des grandeurs liées : les taux liés » — méthode (relation entre les
      //   grandeurs, dériver par rapport au temps avec la règle de la chaîne, remplacer) ; exercice 36 (échelle de
      //   10 m, pied à 0,1 m ⁄ s : en x = 3 m, le haut descend à 3·0,1 ⁄ √91 ≈ 0,031 m ⁄ s ; la vitesse du haut
      //   augmente sans cesse) ; exercice 28 (entonnoir h = 8, R = 4, débit 40 cm³ ⁄ s : V = πh³ ⁄ 12, h′ = −40 ⁄
      //   (9π) ≈ −1,41 cm ⁄ s en h = 6) ; exercice 35 b (xy = 3 : y′ = −3x′ ⁄ x² = −6 unités ⁄ s en x = 1).⟩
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
  // ⟨à revoir (R3) : puces copiées de la synthèse de la 4h ; les compléter avec les ajouts du manuel 6h de cette
  //   partie (en KaTeX, voir « Synthèses en KaTeX »).⟩
  '**Applications en contexte** — optimisation géométrique : dérivée nulle, nature par le tableau de signes. Coût marginal $C\'(q)$ et écart en %, bénéfice maximal ⟺ $\\text{Rm} = \\text{Cm}$, coût moyen minimal ⟺ $\\text{Cm} = C_M$ (dichotomie si besoin). Extrema **bornés** : compare aussi aux bornes de l\'intervalle. Vitesse $v=s\'$, accélération $a=v\'=s\'\'$, $1\\ \\text{m/s} = 3{,}6\\ \\text{km/h}$.',
]

export const formulaireGroupesAppliquer: FormulaireGroupe[] = [
  // ⟨à revoir (R3) : groupes copiés du formulaire de la 4h ; n'y mettre QUE les formules dont les générateurs de
  //   cette partie ont besoin.⟩
  {
      title: 'Applications économiques et physiques',
      formulas: [
        { text: '$C\'(q) \\approx C(q+1) - C(q)$', condition: 'coût marginal, en q unités' },
        { text: '$\\text{écart} = \\dfrac{|C(q+1)-C(q)-C\'(q)|}{|C\'(q)|} \\times 100\\,\\%$', condition: 'écart entre les deux estimations du coût marginal' },
        { text: '$R\'(x) = C\'(x)$', condition: 'bénéfice maximal — recette marginale = coût marginal' },
        { text: '$C_M(q) = \\dfrac{C(q)}{q}$', condition: 'coût moyen — minimal quand $C\'(q) = C_M(q)$' },
        { text: '$v(t) = s\'(t) \\quad a(t) = v\'(t) = s\'\'(t)$' },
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
          text: '$f(x_0) = y_0 \\quad f\'(x_0) = m \\quad f\'\'(x_1) = 0$',
          condition: 'pour $f(x) = ax^3+bx^2+cx+d$ : point $(x_0\\,;y_0)$ de la courbe, tangente de pente m en $x_0$ (horizontale si $m = 0$), point d\'inflexion en $x_1$ ; $f(0) = d$ et $f\'(0) = c$',
        },
        {
          text: '$AM^2 = (x-x_A)^2 + (f(x)-y_A)^2$',
          condition: 'distance de $M(x\\,;f(x))$ au point A : on minimise $AM^2$',
        },
        { text: '$t = \\dfrac{d}{v}$', condition: 'temps sur une portion parcourue à vitesse constante' },
      ],
    },
]
