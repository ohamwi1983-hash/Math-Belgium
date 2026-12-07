import type { ChapterSection, FormulaireGroupe } from '../../../types'

/**
 * 5e (6h) — Dérivées et applications, partie « Le nombre dérivé et la tangente » (points 1 à 2).
 * Squelette du coordinateur (06/12/2026, chantier C56D) : COPIE du chapitre 5e (4h) « Dérivées et applications »
 * (texte en français simple, exemples, figures et ateliers repris tels quels, blocs redistribués entre les points)
 * + marqueurs des ajouts du manuel 6h (chapitre « Dérivées et applications », p. 194–254). Décisions du professeur
 * (06/12/2026) : partir de la 4h + ajouts 6h ; démonstrations complètes, en douceur ; Lagrange et la composée admis.
 * Cartes : copies 56gen82–56gen101 (alias provisoires vers les applis 4h dans `entrainement/registry.ts`) ;
 * marqueurs `// ⟨à rédiger (R…) : …⟩` = chantier de rédaction ; `// ⟨carte …⟩` et `// ⟨atelier …⟩` = chantiers E et G.
 * Garder `// ⟨fin-point …⟩` en dernière ligne de chaque `blocks`. Plan : `scratchpad/c56-derivees/plan.md`.
 */

export const sectionsNombreDerive: ChapterSection[] = [
  // ═══════════════════════════════════════════════════════════════════════════════════════════════════════════
  // Point 1 — Du taux de variation au nombre dérivé (manuel : explorations 1 à 4 p. 196–199, synthèses 1–2 p. 209–210, exercices 1, 2, 3, 5 A p. 229–230).
  {
    id: 'nombre-derive',
    number: 1,
    title: 'Du taux de variation au nombre dérivé',
    kicker: 'accroissements Δx et Δy, taux moyen = pente de la sécante, limite quand h → 0 : le nombre dérivé f′(a)',
    titreCourt: 'Nombre dérivé',
    partie: 'Le nombre dérivé et la tangente',
    essentiel: [
      'Le taux moyen $\\dfrac{\\Delta y}{\\Delta x} = \\dfrac{f(a+h)-f(a)}{h}$ est la pente de la sécante. Sa limite quand h tend vers 0 est le nombre dérivé $f\'(a)$ : la pente de la tangente en a.',
      'f est dérivable en a si cette limite existe et est un nombre réel. Si elle est infinie ou n\'existe pas, $f\'(a)$ n\'existe pas.',
      'Simplifie le taux par h avant de faire tendre h vers 0 : le taux brut vaut toujours $\\frac{0}{0}$. Pour une fraction, réduis au même dénominateur ; pour une racine, multiplie par l\'expression conjuguée.',
    ],
    enTroisPhrases: [
      'Le nombre dérivé $f\'(a)$ est la pente de la tangente à la courbe en $a$.',
      'C\'est la limite du taux moyen $\\dfrac{f(a+h)-f(a)}{h}$ quand $h$ tend vers 0.',
      'Simplifie d\'abord par $h$ : remplacer $h$ par 0 trop tôt donne $\\frac{0}{0}$.',
    ],
    cartes: [
      { question: 'Que représente $\\dfrac{f(a+h)-f(a)}{h}$ sur le graphique de f ?', reponse: 'Le taux moyen de f sur $[a\\,;a+h]$ : la pente de la sécante qui relie $(a\\,;f(a))$ et $(a+h\\,;f(a+h))$.' },
      { question: '$f(x) = x^2-3$ : que vaut le taux d\'accroissement en 2, simplifié ?', reponse: '$4+h$ (pour $h \\neq 0$), donc $f\'(2) = 4$.' },
      { question: 'Quand dit-on que f est dérivable en a ?', reponse: 'Quand $\\lim\\limits_{h \\to 0} \\dfrac{f(a+h)-f(a)}{h}$ existe et est un nombre réel. Cette limite est $f\'(a)$.' },
      { question: 'Où est l\'erreur ? « En $h = 0$, le taux d\'accroissement vaut $\\frac{0}{0}$, donc $f\'(2)$ n\'existe pas. »', reponse: '$\\frac{0}{0}$ est une forme indéterminée : on simplifie d\'abord par h, puis on passe à la limite.' },
    ],
    utilise: [
      { cible: '5e-6h/limites-et-asymptotes#regles-calcul', poids: 'indispensable', rappel: '$\\lim\\limits_{x \\to a} f(x) = L$ : f(x) se rapproche d\'autant plus de L que x se rapproche de a. Si la limite à gauche et la limite à droite diffèrent, la limite en a n\'existe pas. Trois formes indéterminées : $\\dfrac{0}{0}$, on factorise et on simplifie ; $\\dfrac{\\infty}{\\infty}$, on met en évidence le terme de plus haut degré ; $\\infty-\\infty$, terme dominant ou expression conjuguée s\'il y a des racines.' },
    ],
    blocks: [
      // (copié de la 5e (4h), point 1 « definition-derivee », blocs 0, 1)
      { kind: 'video', title: 'Calculer f′(a) par la définition : taux d\'accroissement, sécante et tangente', youtubeId: 'H1pEUBMk200' },
      {
        kind: 'intuition',
        label: 'Pour visualiser',
        text:
          'Imagine que tu es en voiture. Ton compteur de vitesse affiche un nombre à **chaque instant**. Ce n\'est pas une moyenne sur tout le trajet, mais une valeur précise, là, maintenant. Une dérivée mesure exactement ça. Ce n\'est pas une vitesse moyenne entre deux points, mais la pente **exacte** de la courbe en un seul point. La pente dit à quel point la courbe monte ou descend. Le taux d\'accroissement ci-dessous, c\'est la vitesse moyenne du trajet. La dérivée f′(a), c\'est ce que ton compteur affiche à l\'instant a.',
      },
      { kind: 'subheading', text: 'Accroissements et taux moyen' },
      {
        kind: 'para',
        text:
          'Quand x passe de a à b, la différence $b-a$ s\'appelle l\'**accroissement** de x. On la note $\\Delta x$ (on lit « delta x ») ou h. La variation de $y = f(x)$ qui lui correspond vaut $\\Delta y = f(b)-f(a)$. Avec $b = a+h$, on écrit aussi $\\Delta y = f(a+h)-f(a)$.',
      },
      {
        kind: 'para',
        text:
          'Le **taux moyen** de f sur $[a\\,;a+h]$ est le quotient $\\dfrac{\\Delta y}{\\Delta x} = \\dfrac{f(a+h)-f(a)}{h}$. Sur le graphique, c\'est la pente de la sécante qui passe par $A(a\\,;f(a))$ et $B(a+h\\,;f(a+h))$. On l\'appelle aussi **taux d\'accroissement** ou **taux de variation** : ces mots veulent dire la même chose.',
      },
      {
        kind: 'attention',
        label: 'Un accroissement peut être négatif',
        text:
          'Dans la vie courante, « accroissement » veut dire « augmentation ». Ici, non : un accroissement peut être négatif (une baisse) ou nul (pas de changement). Si y baisse quand x augmente, le taux moyen est négatif. Si y ne change pas, il est nul.',
      },
      {
        kind: 'exemple',
        badge: 'variation et taux moyen : une épidémie',
        formula:
          'Pendant une épidémie, le nombre de malades vaut $N(t) = 24t^2-t^3+50$, où t compte les jours. Calcule la variation de N et son taux moyen sur $[0\\,;3]$, puis sur d\'autres périodes.',
        steps: [
          { tag: 'sur [0 ; 3] : la variation', text: '$\\Delta N = N(3)-N(0)$ $= 239-50 = 189$ malades en plus.' },
          { tag: 'sur [0 ; 3] : le taux moyen', text: '$\\dfrac{\\Delta N}{\\Delta t} = \\dfrac{189}{3} = 63$ malades par jour, en moyenne.' },
          { tag: 'trois périodes de 3 jours', text: 'Sur $[3\\,;6]$ : $698-239 = 459$, taux $153$. Sur $[6\\,;9]$ : $567$, taux $189$. Sur $[9\\,;12]$ : $513$, taux $171$.' },
          { tag: 'deux autres périodes', text: 'Sur $[0\\,;12]$ : $1778-50 = 1728$, taux $\\dfrac{1728}{12} = 144$. Sur $[12\\,;18]$ : $1994-1778 = 216$, taux $\\dfrac{216}{6} = 36$.' },
        ],
        result: {
          tag: 'variation ou taux moyen ?',
          text: 'La variation dit combien de malades en plus. Le taux moyen dit combien **par jour**, en moyenne. Entre le 12e et le 18e jour, il tombe à 36 : l\'épidémie ralentit.',
        },
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: (t) => 24 * t * t - t ** 3 + 50, tone: 'accent', xMin: 0, xMax: 24 },
            { fn: (t) => 50 + 144 * t, tone: 'good', xMin: 0, xMax: 12 },
            { fn: (t) => 1778 + 36 * (t - 12), tone: 'good', xMin: 12, xMax: 18 },
          ],
          xMin: -1,
          xMax: 25,
          xTicks: [3, 6, 9, 12, 18, 24],
          yTicks: [500, 1000, 1500, 2000],
          fixedYRange: { min: -150, max: 2400 },
          points: [
            { x: 0, y: 50, label: 'A', tone: 'good', labelPos: 'left' },
            { x: 12, y: 1778, label: 'B', tone: 'good', labelPos: 'above' },
            { x: 18, y: 1994, label: 'C', tone: 'good', labelPos: 'above' },
          ],
          xAxisLabel: 't',
          yAxisLabel: 'N(t)',
          caption:
            'La courbe de N (orange) et deux sécantes (vertes), par $A(0\\,;50)$, $B(12\\,;1778)$ et $C(18\\,;1994)$. Pente de (AB) : 144. Pente de (BC) : 36. Ce sont les taux moyens.',
        },
      },
      {
        kind: 'exemple',
        badge: 'accroissements négatifs',
        formula: '$f(x) = x^2+5x-8$. x passe de 2 à $1{,}6$. Calcule $\\Delta x$, $\\Delta y$ et le taux moyen.',
        steps: [
          { tag: 'accroissement de x', text: '$\\Delta x = 1{,}6-2 = -0{,}4$ : x diminue.' },
          { tag: 'variation de y', text: '$\\Delta y = f(1{,}6)-f(2)$ $= 2{,}56-6 = -3{,}44$ : y diminue aussi.' },
        ],
        result: {
          tag: 'taux moyen',
          text: '$\\dfrac{\\Delta y}{\\Delta x} = \\dfrac{-3{,}44}{-0{,}4} = 8{,}6$. Les deux accroissements sont négatifs, donc le taux est positif : la sécante monte.',
        },
      },
      // ⟨rédigé par R1 (ci-dessus) : synthèse 1 — accroissements Δx = h = b − a et Δy = f(b) − f(a) (figures 24–25 du manuel en
      //   `curvePlot`), « un accroissement peut être négatif ou nul », taux moyen Δy ⁄ Δx = pente de la sécante
      //   (« taux d'accroissement » = « taux de variation ») ; exploration 1 en exemple (épidémie N(t) = 24t² − t³ +
      //   50 : variations 189 ; 459 ; 567 ; 513 et taux 63 ; 153 ; 189 ; 171 sur [0 ; 3], [3 ; 6], [6 ; 9], [9 ; 12]
      //   ; 1 728 et 144 sur [0 ; 12] ; 36 sur [12 ; 18] — calculs.py) ; exercice 2 (x² + 5x − 8 de 2 à 1,6 : Δy =
      //   −3,44, taux 8,6).⟩
      // (copié de la 5e (4h), point 1 « definition-derivee », blocs 2, 3, 4, 5, 6, 7, 8)
      {
        kind: 'rappel',
        label: 'Rappel — définition du nombre dérivé',
        items: [
          'Le **taux d\'accroissement** de f entre a et a+h, c\'est $\\dfrac{f(a+h)-f(a)}{h}$. C\'est la pente de la **sécante** : la droite qui relie les points (a;f(a)) et (a+h;f(a+h)). Fais tendre h vers 0, comme pour une limite ([[5e-6h/limites-et-asymptotes#regles-calcul]]). « Tendre vers 0 », c\'est se rapprocher de 0 autant qu\'on veut, sans jamais l\'atteindre. La limite de ce taux, c\'est le **nombre dérivé** f′(a) : $f\'(a) = \\displaystyle\\lim_{h \\to 0} \\dfrac{f(a+h)-f(a)}{h}$.',
        ],
      },
      {
        kind: 'para',
        text:
          'Sur le dessin, que se passe-t-il quand h se rapproche de 0 ? Le point (a+h;f(a+h)) glisse le long de la courbe, de plus en plus près de (a;f(a)). La **sécante** tourne petit à petit autour de ce point. Elle finit par devenir la **tangente** en a : la droite qui frôle la courbe en ce point. Sa pente limite, c\'est exactement f′(a).',
      },
      {
        kind: 'exemple',
        badge: 'f′(a) par la définition, sur une fonction quadratique',
        formula: '$f(x) = x^2-3$, a = 2. Calcule f\'(2) par la définition.',
        steps: [
          { tag: 'f(2)', text: '$f(2) = 4-3 = 1$' },
          { tag: 'développer f(2+h)', text: '$f(2+h) = (2+h)^2-3$ $= 4+4h+h^2-3$ $= 1+4h+h^2$' },
          {
            tag: 'taux d\'accroissement, simplifié au maximum',
            text: '$\\dfrac{f(2+h)-f(2)}{h} = \\dfrac{(1+4h+h^2)-1}{h}$ $= \\dfrac{4h+h^2}{h} = 4+h$ (valable pour h≠0)',
          },
        ],
        result: { tag: 'passer à la limite', text: '$f\'(2) = \\displaystyle\\lim_{h \\to 0} (4+h) = 4$' },
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: (x) => x * x - 3, tone: 'accent' },
            { fn: (x) => 1 + 5 * (x - 2), tone: 'faint', xMin: 1.6, xMax: 3.3 },
            { fn: (x) => 1 + 4.5 * (x - 2), tone: 'faint', xMin: 1.6, xMax: 2.9 },
            { fn: (x) => 1 + 4 * (x - 2), tone: 'good', xMin: 1, xMax: 3.4 },
          ],
          xMin: -0.3,
          xMax: 3.4,
          xTicks: [2],
          fixedYRange: { min: -3.5, max: 8 },
          points: [{ x: 2, y: 1, label: 'A(2;1)', tone: 'accent', labelPos: 'right' }],
          xAxisLabel: 'x',
          yAxisLabel: 'f(x)',
          caption:
            '$f(x)=x^2-3$ — la sécante pour h=1 a une pente de 5, celle pour h=0,5 une pente de 4,5. ' +
            'Elles se rapprochent de la tangente en A, de pente f′(2)=4.',
        },
      },
      {
        kind: 'para',
        text:
          'Pour **voir** la limite se former, calcule ce taux pour des valeurs de h de plus en plus petites. Prends-les des deux côtés de 0. Ici, le taux simplifié vaut $4+h$ :',
      },
      {
        kind: 'featureTable',
        headers: ['h', 'taux d\'accroissement'],
        rows: [
          ['$1$', '$\\dfrac{f(3)-f(2)}{1} = 5$'],
          ['$0{,}1$', '$4{,}1$'],
          ['$0{,}01$', '$4{,}01$'],
          ['$-0{,}01$', '$3{,}99$'],
          ['$-0{,}1$', '$3{,}9$'],
        ],
      },
      {
        kind: 'para',
        text:
          'Les taux se rapprochent de 4 par au-dessus ($h > 0$) comme par en dessous ($h < 0$). C\'est exactement ce que veut dire $f\'(2) = 4$.',
      },
      {
        kind: 'atelier',
        tag: 'secante-tangente-widget',
        label: 'Manipule toi-même : de la sécante à la tangente',
        caption:
          'Fais tendre h vers 0, par la droite puis par la gauche. La sécante (AB) tourne autour de A et le taux d\'accroissement se stabilise. Le tableau garde les taux des valeurs repères. Coche la tangente pour voir la limite $f\'(a)$. Essaie aussi $x^3$, $\\dfrac{1}{x}$ et $\\sqrt{x}$.',
      },
      { kind: 'subheading', text: 'Fonction dérivable, nombre dérivé' },
      {
        kind: 'definition',
        label: 'Définitions — dérivable en a, nombre dérivé',
        items: [
          'Soit f une fonction et a un réel où f est définie. On dit que f est **dérivable en a** si la limite $\\lim\\limits_{h \\to 0} \\dfrac{f(a+h)-f(a)}{h}$ existe et est un nombre réel. Elle ne doit valoir ni $+\\infty$ ni $-\\infty$.',
          'Cette limite s\'appelle alors le **nombre dérivé** de f en a. On la note $f\'(a)$. On l\'appelle aussi le **taux instantané** de f en a. C\'est un taux en une seule valeur, et non plus entre deux valeurs.',
          'Sur le graphique, $f\'(a)$ est la pente de la tangente au point $(a\\,;f(a))$. Si la limite est infinie, la tangente est verticale : f n\'est pas dérivable en a (point 6).',
        ],
      },
      {
        kind: 'para',
        text:
          'Un cas rare : f n\'est jamais dérivable en un **réel isolé** de son domaine. Un réel isolé est seul, loin des autres réels où f est définie. Par exemple, 0 est isolé dans $\\{0\\} \\cup [1\\,;2]$. Autour de 0, h ne peut pas tendre vers 0 : $f(0+h)$ n\'existe pas.',
      },
      {
        kind: 'exemple',
        badge: 'vitesse instantanée d\'une masse au bout d\'un ressort',
        formula:
          'Une masse accrochée à un ressort monte et descend. Sa position vaut $E(t) = \\sin(1{,}21\\,t)$, avec E en cm et t en secondes (angle en radians). Quelle est sa vitesse à l\'instant $t = 1$ ?',
        steps: [
          { tag: 'vitesse moyenne entre 1 et 1 + h', text: '$\\dfrac{E(1+h)-E(1)}{h}$ : c\'est le taux moyen de E sur $[1\\,;1+h]$. Règle la calculatrice en mode Radian.' },
          { tag: 'h = 0,1 ; 0,01 ; 0,001', text: '$0{,}3577$ ; $0{,}4203$ ; $0{,}4265$ (en cm/s, arrondis)' },
          { tag: 'h = −0,1 ; −0,01 ; −0,001', text: '$0{,}4945$ ; $0{,}4340$ ; $0{,}4278$' },
        ],
        result: {
          tag: 'vitesse instantanée = nombre dérivé',
          text: 'Des deux côtés, les vitesses moyennes se rapprochent de $0{,}427$ environ. C\'est la vitesse instantanée : $E\'(1) \\approx 0{,}427$ cm/s. Au point 5, tu trouveras la valeur exacte $E\'(1) = 1{,}21\\cos(1{,}21) \\approx 0{,}4272$.',
        },
      },
      {
        kind: 'astuce',
        label: 'Taux moyen ou taux instantané ?',
        text: 'Un taux moyen se calcule entre deux valeurs de la variable. Un taux instantané se calcule en une seule valeur : c\'est une limite.',
        items: [
          'Taux moyen : taux d\'accroissement, vitesse moyenne, rythme moyen, pente d\'une sécante.',
          'Taux instantané : nombre dérivé, vitesse instantanée, débit instantané, pente de la tangente.',
        ],
      },
      // ⟨rédigé par R1 (ci-dessus) : synthèse 2 — `definition` 6.1 (f dérivable en a ∈ dom f si la limite du taux existe et
      //   n'est pas infinie) et 6.2 (nombre dérivé f′(a)) ; remarque : pas de nombre dérivé en un réel isolé du
      //   domaine (dire « un réel seul, loin des autres réels du domaine ») ; exploration 4 (oscillateur E(t) =
      //   sin(1,21t), radians : vitesses moyennes 0,7476 ; 0,1577 ; −0,5234 ; puis 0,3577 ; 0,4203 ; 0,4265 →
      //   vitesse instantanée 1,21 cos 1,21 ≈ 0,4272 cm ⁄ s) ; exercice 3 (taux moyen ⁄ taux instantané : trier les
      //   mots).⟩
      // (copié de la 5e (4h), point 1 « definition-derivee », blocs 9, 10, 11, 12, 13)
      {
        kind: 'methode',
        label: 'Le squelette, valable pour toute fonction',
        items: [
          'Calcule $f(a)$. Écris $f(a+h)$ en fonction de h. Pour un polynôme (une somme de termes comme 3x², −x ou 5), développe-le. Pour une fraction, ne développe rien : tu réduiras au même dénominateur à l\'étape suivante.',
          'Forme le taux d\'accroissement $\\dfrac{f(a+h)-f(a)}{h}$, puis simplifie-le par h. Il est prêt quand plus aucun facteur h ne peut annuler le dénominateur. Un h peut rester ailleurs, comme dans $\\dfrac{-3}{1+h}$.',
          'Fais tendre h vers 0 sur l\'expression **simplifiée**. Tu obtiens f′(a).',
        ],
      },
      {
        kind: 'attention',
        label: 'Ne jamais remplacer h par 0 avant d\'avoir simplifié',
        text:
          'Le taux d\'accroissement brut $\\dfrac{f(a+h)-f(a)}{h}$ vaut toujours $\\frac{0}{0}$ en $h=0$. C\'est une forme indéterminée ([[5e-6h/limites-et-asymptotes#regles-calcul]]) : telle quelle, elle ne permet pas de conclure. Il faut donc d\'abord **simplifier** par h, avant de faire tendre h vers 0. On factorise, ou on utilise l\'expression conjuguée pour une racine. Jamais l\'inverse !',
      },
      {
        kind: 'astuce',
        label: 'La même méthode, même avec une racine',
        text:
          'Pour $f(x)=\\sqrt{x}$, le taux d\'accroissement brut donne lui aussi la forme $\\frac{0}{0}$. Il se simplifie avec l\'expression conjuguée ([[5e-6h/limites-et-asymptotes#regles-calcul]]) : la même expression, avec un + au lieu du − devant la racine. La méthode générale ne change jamais. Seule la technique de simplification s\'adapte à la forme de f.',
      },
      {
        kind: 'exemple',
        badge: 'f′(a) par la définition, sur une fonction rationnelle',
        formula: '$f(x) = \\dfrac{2x+1}{x-1}$, a = 2. Calcule f\'(2) par la définition.',
        steps: [
          { tag: 'f(2) et f(2+h), sans développer', text: '$f(2) = \\dfrac{5}{1} = 5$ ; $f(2+h) = \\dfrac{2(2+h)+1}{(2+h)-1} = \\dfrac{5+2h}{1+h}$' },
          {
            tag: 'taux d\'accroissement — même dénominateur, puis simplifié par h',
            text: '$\\dfrac{f(2+h)-f(2)}{h}$ $= \\dfrac{1}{h} \\cdot \\dfrac{5+2h-5(1+h)}{1+h}$ $= \\dfrac{1}{h} \\cdot \\dfrac{-3h}{1+h} = \\dfrac{-3}{1+h}$ (valable pour h≠0)',
          },
        ],
        result: { tag: 'passer à la limite', text: '$f\'(2) = \\displaystyle\\lim_{h \\to 0} \\dfrac{-3}{1+h} = -3$' },
      },
      {
        kind: 'exemple',
        badge: 'f′(a) par la définition, avec une racine (expression conjuguée)',
        formula: '$f(x) = \\sqrt{x+5}$, a = 4. Calcule f′(4) par la définition.',
        steps: [
          { tag: 'f(4) et f(4+h)', text: '$f(4) = \\sqrt{9} = 3$ ; $f(4+h) = \\sqrt{9+h}$' },
          { tag: 'taux d\'accroissement — forme 0⁄0 : multiplier par l\'expression conjuguée', text: '$\\dfrac{\\sqrt{9+h}-3}{h}$ $= \\dfrac{(\\sqrt{9+h}-3)(\\sqrt{9+h}+3)}{h\\,(\\sqrt{9+h}+3)}$' },
          { tag: 'simplifier par h', text: '$= \\dfrac{(9+h)-9}{h\\,(\\sqrt{9+h}+3)} = \\dfrac{1}{\\sqrt{9+h}+3}$ (valable pour h≠0)' },
        ],
        result: { tag: 'passer à la limite', text: '$f\'(4) = \\displaystyle\\lim_{h \\to 0} \\dfrac{1}{\\sqrt{9+h}+3} = \\dfrac{1}{6}$. Contrôle par la règle de la chaîne (point 5) : $f\'(x) = \\dfrac{1}{2\\sqrt{x+5}}$, donc $f\'(4) = \\dfrac{1}{6}$.' },
      },
      {
        kind: 'exemple',
        badge: 'quand le nombre dérivé n\'existe pas',
        formula: '$f(x) = \\sqrt{2x+6}$ est définie pour $x \\geq -3$. Calcule $f\'(-3)$ par la définition, s\'il existe.',
        steps: [
          { tag: 'f(−3) et f(−3 + h)', text: '$f(-3) = \\sqrt{0} = 0$ ; $f(-3+h) = \\sqrt{2h}$, qui existe seulement pour $h > 0$.' },
          { tag: 'taux d\'accroissement, simplifié', text: '$\\dfrac{\\sqrt{2h}-0}{h} = \\dfrac{\\sqrt{2}\\,\\sqrt{h}}{\\sqrt{h}\\,\\sqrt{h}} = \\dfrac{\\sqrt{2}}{\\sqrt{h}}$' },
          { tag: 'faire tendre h vers 0, avec h > 0', text: '$\\sqrt{h}$ tend vers 0 en restant positif : le taux tend vers $+\\infty$.' },
        ],
        result: {
          tag: 'conclusion',
          text: 'La limite est infinie : $f\'(-3)$ n\'existe pas, f n\'est pas dérivable en $-3$. La tangente y est verticale (point 6). Ailleurs, tout va bien : par exemple, $f\'(5) = \\dfrac{1}{4}$.',
        },
      },
      {
        kind: 'para',
        text:
          '**Pour t\'entraîner.** Calcule par la définition : $f\'(3)$ pour $f(x) = \\dfrac{1}{x^2}$ (réponse : $-\\dfrac{2}{27}$) ; $f\'(0)$ pour $f(x) = \\dfrac{3x}{x-1}$ (réponse : $-3$) ; $f\'(1)$ pour $f(x) = 1-8x^2$ (réponse : $-16$).',
      },
      // ⟨rédigé par R1 (ci-dessus) : exercice 5 A en exemples courts (1⁄x² en 3 : −2⁄27 ; 3x ⁄ (x − 1) en 0 : −3 ; √(2x + 6) en
      //   5 : 1⁄4 et en −3 : taux √2 ⁄ √h → +∞, pas de nombre dérivé — renvoi au point 6).⟩
      // (copié de la 5e (4h), point 1 « definition-derivee », blocs 14, 15)
      {
        kind: 'historique',
        titre: 'Le vrai premier inventeur de la dérivée ?',
        text:
          'Bien avant Newton et Leibniz, le juriste et mathématicien français **Pierre de Fermat** invente une méthode dans les années 1630. Il l\'appelle « adégalité » (adaequalitas). Elle sert à trouver le maximum ou le minimum d\'une courbe, et aussi sa tangente en un point. Son idée ressemble beaucoup à celle de ce point. Il compare la valeur de f en un point a à sa valeur en a+h, simplifie, puis fait disparaître h. Pourtant, il n\'a pas encore la notion précise de limite : elle n\'arrivera que deux siècles plus tard. Newton reconnaîtra plus tard s\'être inspiré de la méthode de Fermat. Beaucoup d\'historiens voient donc en Fermat celui qui a ouvert la voie du calcul différentiel, le calcul des dérivées. Il l\'a fait des dizaines d\'années avant que Newton et Leibniz ne lui donnent sa forme définitive.',
        image: {
          src: '/images/historique/fermat.jpg',
          alt: 'Portrait de Pierre de Fermat',
          caption: 'Pierre de Fermat (né en 1601 ou en 1607, mort en 1665), portrait anonyme du 17e siècle.',
        },
      },
      {
        kind: 'entrainement',
        title: 'Calculer f′(a) par la définition',
        generatorId: '56gen82',
        description: [
          'Calcule f(a) et f(a+h), simplifie le taux d\'accroissement, puis passe à la limite pour obtenir f′(a). Sur des fonctions du premier degré, du second degré et rationnelles (k⁄x, k⁄x², (mx + p) / (x − q)).',
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 82. Calculer f′(a) par la définition »',
      },
      // ⟨fin-point nombre-derive⟩
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════════════════════════════════════
  // Point 2 — Équation d'une tangente (manuel : synthèse 3 p. 211, exploration 2 p. 197, exercices 4, 7, 8, 17, 47 p. 229–254).
  {
    id: 'equation-tangente',
    number: 2,
    title: 'Équation d\'une tangente',
    kicker: 'y − f(a) = f′(a)(x − a) ; tangente horizontale ⟺ f′(a) = 0 ; tangente ≠ sécante ; double tangence',
    titreCourt: 'Tangente',
    partie: 'Le nombre dérivé et la tangente',
    essentiel: [
      'Tangente au point d\'abscisse a : $y-f(a) = f\'(a)(x-a)$, soit $y = f(a) + f\'(a)(x-a)$. Elle est horizontale exactement quand $f\'(a) = 0$.',
      'Pour la tracer, pars du point $(a\\,;f(a))$. Avance de 1 vers la droite, puis monte de $f\'(a)$ (ou descends, si $f\'(a) < 0$).',
      'Près du point de contact, la tangente ne touche la courbe qu\'en ce point. Plus loin, elle peut la recouper. Une même droite peut même être tangente en deux points : c\'est une double tangence.',
    ],
    enTroisPhrases: [
      'La tangente touche la courbe en un point, avec la pente $f\'(a)$.',
      'Son équation au point d\'abscisse $a$ : $y = f(a) + f\'(a)(x-a)$.',
      'Elle est horizontale exactement quand $f\'(a) = 0$.',
    ],
    cartes: [
      { question: 'Tangente à la courbe de $f(x) = x^2-2x+1$ au point d\'abscisse 3 ?', reponse: '$f(3) = 4$ et $f\'(3) = 4$ : $y = 4x-8$.' },
      { question: 'Quels sont les deux contrôles d\'une équation de tangente ?', reponse: 'Elle passe par $(a\\,;f(a))$, et le coefficient de x vaut $f\'(a)$.' },
      { question: 'Où est l\'erreur ? « La droite $y = 3x-2$ recoupe $y = x^3$ en $x = -2$ : elle n\'est donc pas tangente en 1. »', reponse: 'Près du point de contact, une tangente ne touche la courbe qu\'en ce point. Plus loin, elle peut très bien la recouper.' },
      { question: '$f(x) = x^3-2x+1$ : tangente au point d\'abscisse $1{,}5$ ?', reponse: '$f(1{,}5) = 1{,}375$ et $f\'(1{,}5) = 4{,}75$ : $y = 4{,}75x-5{,}75$.' },
    ],
    utilise: [
      { cible: '5e-6h/fonctions-trigonometriques#cercle-radian', poids: 'utile', rappel: '1 radian intercepte un arc de longueur égale au rayon ; 360° correspondent à $2\\pi$ radians. $\\text{angle}_{rad} = \\text{angle}_{deg} \\times \\dfrac{\\pi}{180}$.' },
    ],
    blocks: [
      // (copié de la 5e (4h), point 2 « tangentes », blocs 0, 1, 2, 3, 4, 5)
      { kind: 'video', title: 'Équation d\'une tangente : y = f(a) + f′(a)(x − a), tangente horizontale, tangente ≠ sécante', youtubeId: 'fD-HtssXw2w' },
      {
        kind: 'intuition',
        label: 'Zoome sur la courbe',
        text:
          'Zoome de plus en plus près sur une courbe, à un endroit précis. Plus tu zoomes, plus elle ressemble à… une droite ! Cette droite, c\'est la **tangente**. À cet endroit, elle colle tellement à la courbe qu\'aucune autre droite ne fait mieux. C\'est la droite qui ressemble le plus à la courbe, juste autour de ce point.',
      },
      {
        kind: 'atelier',
        tag: 'zoom-tangente-widget',
        label: 'Manipule toi-même : zoome sur la courbe',
        caption:
          'Zoome autour de A. À ×100, la courbe et sa tangente ne se distinguent plus : c\'est l\'idée même de la tangente. Avec |x| en 0, le coin reste un coin à tout zoom. Il n\'y a pas de tangente unique : f n\'est pas dérivable en 0.',
      },
      {
        kind: 'rappel',
        label: 'Rappel — équation de la tangente en un point',
        items: [
          'La tangente à la courbe de f, au point d\'abscisse a, passe par (a;f(a)). Sa pente est f′(a). L\'abscisse, c\'est la première coordonnée d\'un point : sa position sur l\'axe des x. La pente de la tangente **est** le nombre dérivé, c\'est même sa définition (point 1). Son équation : $y = f(a) + f\'(a)(x-a)$.',
        ],
      },
      {
        kind: 'rappel',
        label: 'Pour dériver un polynôme dès maintenant',
        items: [
          'Dérive terme à terme avec $(x^n)\' = n\\,x^{n-1}$, $(k \\cdot u)\' = k \\cdot u\'$ et $(u+v)\' = u\'+v\'$. Ces règles sont démontrées et complétées aux points 4 et 5. Exemple : $(x^2-2x+1)\' = 2x-2$. Tu peux toujours contrôler une valeur $f\'(a)$ par la définition (point 1).',
        ],
      },
      {
        kind: 'exemple',
        badge: 'équation de la tangente en un point donné',
        formula: '$f(x) = x^2-2x+1$, a=3. Détermine l\'équation de la tangente en x=3.',
        steps: [
          { tag: 'f(3)', text: '$f(3) = 9-6+1 = 4$' },
          { tag: 'f′(x) puis f′(3)', text: '$f\'(x) = 2x-2$, donc $f\'(3) = 6-2 = 4$' },
          { tag: 'substituer dans y=f(a)+f′(a)(x−a)', text: '$y = 4 + 4(x-3) = 4 + 4x - 12$' },
        ],
        result: { tag: 'équation simplifiée', text: '$y = 4x - 8$' },
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: (x) => (x - 1) * (x - 1), tone: 'accent' },
            { fn: (x) => 4 + 4 * (x - 3), tone: 'good', xMin: 1.6, xMax: 4.5 },
            { fn: () => 0, tone: 'good', xMin: 0.5, xMax: 1.5 },
          ],
          xMin: -0.5,
          xMax: 4.5,
          xTicks: [3],
          fixedYRange: { min: -1, max: 11 },
          points: [
            { x: 3, y: 4, label: 'a=3 : (3;4)', tone: 'accent', labelPos: 'above' },
            { x: 1, y: 0, label: 'a=1 : tangente horizontale', tone: 'good', labelPos: 'above' },
          ],
          xAxisLabel: 'x',
          yAxisLabel: 'f(x)',
          caption:
            '$f(x)=(x-1)^2$ — la tangente au point (3;4) est penchée, de pente $f\'(3)=4$. Au point (1;0), elle est horizontale, de pente $f\'(1)=0$.',
        },
      },
      {
        kind: 'para',
        text:
          'On écrit aussi cette équation $T_a \\equiv y-f(a) = f\'(a)(x-a)$. Le signe $\\equiv$ se lit « a pour équation ». C\'est la même droite : passe $f(a)$ de l\'autre côté de l\'égalité, tu retrouves $y = f(a)+f\'(a)(x-a)$.',
      },
      {
        kind: 'exemple',
        badge: 'tangente en un point, puis la tracer avec sa pente',
        formula: '$f(x) = x^3-2x+1$. Écris l\'équation de la tangente au point d\'abscisse $1{,}5$, puis trace-la.',
        steps: [
          { tag: 'f(1,5)', text: '$f(1{,}5) = 3{,}375-3+1 = 1{,}375$' },
          { tag: 'f′(x) puis f′(1,5)', text: '$f\'(x) = 3x^2-2$, donc $f\'(1{,}5) = 3 \\cdot 2{,}25-2 = 4{,}75$' },
          { tag: 'équation', text: '$T \\equiv y-1{,}375 = 4{,}75\\,(x-1{,}5)$, soit $y = 4{,}75x-5{,}75$' },
          { tag: 'tracer avec la pente', text: 'Place $A(1{,}5\\,;1{,}375)$. Avance de 1 vers la droite, puis monte de $4{,}75$ : tu arrives en $B(2{,}5\\,;6{,}125)$. Trace la droite AB.' },
        ],
        result: { tag: 'contrôle', text: 'En $x = 1{,}5$ : $4{,}75 \\cdot 1{,}5-5{,}75 = 1{,}375 = f(1{,}5)$. La tangente passe bien par A.' },
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: (x) => x ** 3 - 2 * x + 1, tone: 'accent' },
            { fn: (x) => 4.75 * x - 5.75, tone: 'good', xMin: 0.4, xMax: 2.85 },
            { fn: () => 1.375, tone: 'faint', xMin: 1.5, xMax: 2.5 },
            { fn: (x) => 1.375 + ((x - 2.5) / 1e-9) * 4.75, tone: 'faint', xMin: 2.5, xMax: 2.5 + 1e-9 },
          ],
          xMin: -2,
          xMax: 3.2,
          xTicks: [-1, 1, 1.5, 2.5],
          xTickLabels: { 1.5: '1,5', 2.5: '2,5' },
          yTicks: [2, 4, 6],
          fixedYRange: { min: -3, max: 8 },
          points: [
            { x: 1.5, y: 1.375, label: 'A', tone: 'accent', labelPos: 'below' },
            { x: 2.5, y: 6.125, label: 'B', tone: 'good', labelPos: 'right' },
          ],
          textLabels: [
            { x: 2, y: 0.55, text: '+1', tone: 'ink', anchor: 'middle' },
            { x: 2.62, y: 3.6, text: '+4,75', tone: 'ink', anchor: 'start' },
          ],
          xAxisLabel: 'x',
          yAxisLabel: 'f(x)',
          caption:
            '$f(x) = x^3-2x+1$ et sa tangente en $A(1{,}5\\,;1{,}375)$. Depuis A, on avance de 1 et on monte de $f\'(1{,}5) = 4{,}75$. On arrive en B, un second point de la tangente.',
        },
      },
      // ⟨rédigé par R1 (ci-dessus) : synthèse 3 — écriture du manuel T_a ≡ y − f(a) = f′(a)(x − a) dite une fois ; exemple y =
      //   x³ − 2x + 1 en 1,5 (f(1,5) = 1,375 ; f′(1,5) = 4,75 ; T ≡ y = 4,75x − 5,75) et le TRACÉ par un point et la
      //   pente (1 vers la droite, 4,75 vers le haut, figure 27 en `curvePlot`).⟩
      // (copié de la 5e (4h), point 2 « tangentes », blocs 6, 7, 8, 9, 10)
      {
        kind: 'methode',
        label: 'Tangente horizontale',
        items: [
          'Une tangente est **horizontale** exactement quand sa pente est nulle, donc quand $f\'(a) = 0$. Reprends $f(x)=x^2-2x+1$ : $f\'(x)=2x-2=0 \\iff x=1$, et $f(1)=1-2+1=0$. La tangente en x=1 est donc la droite $y=0$ : c\'est l\'axe des abscisses lui-même !',
        ],
      },
      {
        kind: 'exemple',
        badge: 'aucune tangente horizontale (Δ < 0)',
        formula: '$f(x) = x^3-3x^2+6x$. La courbe de f a-t-elle des tangentes horizontales ?',
        steps: [
          { tag: 'dériver', text: '$f\'(x) = 3x^2-6x+6$ $= 3(x^2-2x+2)$' },
          { tag: 'résoudre f′(x) = 0 — discriminant', text: '$x^2-2x+2 = 0$ : $\\Delta = 4-8 = -4 < 0$, aucune solution réelle' },
          { tag: 'signe de f′', text: '$x^2-2x+2 = (x-1)^2+1 > 0$, donc $f\'(x) > 0$ pour tout x' },
        ],
        result: { tag: 'conclusion', text: 'aucune tangente horizontale : $f\'$ ne s\'annule jamais. La pente la plus faible vaut $f\'(1) = 3$, et f est croissante sur $\\mathbb{R}$.' },
      },
      {
        kind: 'exemple',
        badge: 'lire f(a) et f′(a) sur une tangente tracée',
        formula: 'Le graphique ci-dessous montre la courbe d\'une fonction f et sa tangente au point A d\'abscisse 1. La formule de f n\'est pas donnée. Lis $f(1)$ et $f\'(1)$, puis écris l\'équation de la tangente.',
        steps: [
          { tag: 'f(1) — ordonnée du point A de la courbe', text: '$A(1\\,;2)$ est sur la courbe : $f(1) = 2$' },
          { tag: 'f′(1) — pente de la tangente, entre deux de ses points pris sur des nœuds', text: '$A(1\\,;2)$ et $B(3\\,;1)$ : $f\'(1) = \\dfrac{\\Delta y}{\\Delta x} = \\dfrac{1-2}{3-1} = -\\dfrac{1}{2}$' },
          { tag: 'équation de la tangente', text: '$y = 2-\\dfrac{1}{2}(x-1)$, soit $y = -\\dfrac{1}{2}x+\\dfrac{5}{2}$' },
        ],
        result: { tag: 'piège', text: '$f\'(1)$ n\'est pas l\'ordonnée du point : l\'ordonnée, la hauteur du point, c\'est $f(1) = 2$. Le nombre dérivé est une pente : le quotient $\\dfrac{\\Delta y}{\\Delta x}$ lu sur la tangente. Il est négatif ici, car la tangente descend.' },
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: (x) => (x * x) / 4 - x + 11 / 4, tone: 'accent' },
            { fn: (x) => 2.5 - 0.5 * x, tone: 'good', xMin: -1, xMax: 5 },
          ],
          xMin: -1.5,
          xMax: 5.5,
          xTicks: [-1, 1, 2, 3, 4, 5],
          yTicks: [1, 2, 3, 4],
          grid: true,
          fixedYRange: { min: -0.6, max: 4.8 },
          points: [
            { x: 1, y: 2, label: 'A', tone: 'accent', labelPos: 'above' },
            { x: 3, y: 1, label: 'B', tone: 'good', labelPos: 'below' },
          ],
          xAxisLabel: 'x',
          yAxisLabel: 'y',
          caption: 'La courbe de f (orange) et sa tangente en A (verte). $f(1)$ se lit sur la courbe. $f\'(1)$ est la pente de la tangente, lue entre A et B. On descend de 1 carreau pour 2 carreaux vers la droite.',
        },
      },
      {
        kind: 'attention',
        label: 'Tangente ≠ sécante',
        text:
          'Une **sécante** relie **deux** points différents de la courbe, (a;f(a)) et (b;f(b)). Sa pente, c\'est $\\dfrac{f(b)-f(a)}{b-a}$ : le taux d\'accroissement du point 1. La **tangente** en a est la position **limite** de cette sécante quand b se rapproche de a. Sa pente est f′(a). **Localement** (tout près du point de contact), elle ne touche la courbe qu\'en ce point. Mais plus loin, elle peut très bien recouper la courbe. Par exemple, la tangente à $y=x^3$ en 1, $y=3x-2$, la recoupe en $x=-2$. Une même droite peut même être tangente en deux points (double tangence, ci-dessous).',
      },
      {
        kind: 'astuce',
        label: 'Deux points de contrôle avant de conclure',
        text:
          'Une équation de tangente correcte vérifie toujours **deux** choses. D\'abord, elle passe par le point (a;f(a)) : remplace x par a dans ton équation, tu dois retrouver f(a). Ensuite, elle a la bonne pente : le coefficient de x (le nombre devant x) doit être exactement f′(a). Ce double contrôle repère tout de suite une erreur.',
      },
      {
        kind: 'astuce',
        label: 'Tracer une tangente dont on connaît la pente',
        text: 'Tu connais le point de contact et la pente $f\'(a)$ ? Pars du point, avance de 1 vers la droite, puis monte de $f\'(a)$. Tu as un second point de la tangente.',
        items: [
          '$f\'(a) = 0$ : la tangente est horizontale.',
          '$f\'(a) = -\\dfrac{9}{4}$ : avance de 4, puis descends de 9. C\'est plus précis qu\'une pente avec des décimales.',
          'Le taux d\'accroissement tend vers l\'infini : il n\'y a pas de nombre dérivé, la tangente est verticale (point 6).',
        ],
      },
      {
        kind: 'para',
        text:
          '**Pour t\'entraîner.** Tangente à $y = x^2+5x-2$ au point d\'abscisse 1 (réponse : $y = 7x-3$). Tangente à $y = x^2(x+2)$ au point d\'abscisse $-1$ (réponse : $y = -x$). Après les points 4 et 5, tu pourras traiter $\\sqrt{5x+3}$ en 3, ou $\\dfrac{1+\\sin x}{1+\\cos x}$ en $\\dfrac{\\pi}{2}$ (réponse : $y = 2x-\\pi+2$).',
      },
      // ⟨rédigé par R1 (ci-dessus) : exercices 7 et 8 (lire ⁄ tracer des tangentes ; f′(−2) = 0 ; f′(−1⁄2) = −9⁄4 ; taux infini
      //   en 1 → tangente verticale, renvoi au point 6) ; exercice 17 (a. y = 7x − 3 ; b. y = −x ; c. √(5x + 3) en 3
      //   : y = (5√2 ⁄ 12)x + 7√2 ⁄ 4 ; e. y = 2x − π + 2). L'exemple « double tangence » ci-dessous EST l'exercice
      //   47.⟩
      // (copié de la 5e (4h), point 2 « tangentes », blocs 11, 12, 13, 19, 20, 22)
      {
        kind: 'exemple',
        badge: 'une droite tangente en deux points (double tangence)',
        formula:
          '$f(x) = x^4 - 2x^2 + 2x + 1$. Détermine la tangente au point d\'abscisse p = 1. Montre ensuite qu\'elle est aussi tangente à la courbe en un second point.',
        steps: [
          { tag: 'tangente en p = 1', text: '$f(1) = 2$ ; $f\'(x) = 4x^3 - 4x + 2$, donc $f\'(1) = 2$ ; $t : y = 2 + 2(x-1) = 2x$' },
          {
            tag: 'points communs : résoudre f(x) = t(x) — x = 1 est racine double',
            text: '$f(x) - 2x = x^4 - 2x^2 + 1$ ; on factorise par $(x-1)^2$ : $x^4 - 2x^2 + 1 = (x-1)^2(x+1)^2$',
          },
          { tag: 'second point commun', text: '$q = -1$, avec $f(-1) = -2 = t(-1)$' },
          { tag: 'vérifier la pente en q', text: '$f\'(-1) = -4 + 4 + 2 = 2$ : c\'est la pente de t' },
        ],
        result: {
          tag: 'conclusion',
          text: 'La droite $y = 2x$ est tangente à la courbe en $x = 1$ **et** en $x = -1$ : double tangence.',
        },
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: (x) => x ** 4 - 2 * x * x + 2 * x + 1, tone: 'accent' },
            { fn: (x) => 2 * x, tone: 'good' },
          ],
          xMin: -1.9,
          xMax: 1.9,
          xTicks: [-1, 1],
          fixedYRange: { min: -4, max: 8 },
          points: [
            { x: -1, y: -2, label: '(−1;−2)', tone: 'good', labelPos: 'right' },
            { x: 1, y: 2, label: '(1;2)', tone: 'good', labelPos: 'left' },
          ],
          xAxisLabel: 'x',
          yAxisLabel: 'f(x)',
          caption: 'f(x)=x⁴−2x²+2x+1 et la droite y=2x, tangente à la courbe en deux points',
        },
      },
      {
        kind: 'astuce',
        label: 'Factoriser grâce à la racine double',
        text:
          'Pour une fonction polynomiale, $f(x) - t(x)$ s\'annule au point de contact a. Et a est une racine (au moins) double : un zéro qu\'on peut mettre en facteur deux fois. Tu peux donc diviser par $(x-a)^2$. Le quotient donne les autres points communs. Un point commun q n\'est un point de tangence que si $f\'(q)$ égale aussi la pente de la droite.',
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — au point de contact a, a est racine double de f(x) − t(x)',
        blocks: [
          { kind: 'para', text: 'Soit f une fonction polynomiale et $t(x) = f(a)+f\'(a)(x-a)$ sa tangente au point d\'abscisse a. Pose $g(x) = f(x)-t(x)$ : c\'est encore un polynôme.' },
          { kind: 'para', text: '**Étape 1 — a est racine de g.** $g(a) = f(a)-f(a)-f\'(a) \\cdot 0 = 0$ : on peut factoriser g par $(x-a)$, $g(x) = (x-a)\\,Q(x)$, où Q est un polynôme.' },
          { kind: 'para', text: '**Étape 2 — dériver g de deux façons.** D\'une part, $g\'(x) = f\'(x)-f\'(a)$, donc $g\'(a) = 0$. D\'autre part, par la règle du produit, $g\'(x) = Q(x)+(x-a)\\,Q\'(x)$, donc $g\'(a) = Q(a)$.' },
          { kind: 'para', text: '**Étape 3 — conclure.** $Q(a) = 0$ : on factorise encore Q par $(x-a)$, $Q(x) = (x-a)\\,R(x)$, d\'où $f(x)-t(x) = (x-a)^2\\,R(x)$. La racine a est (au moins) double.' },
          { kind: 'para', text: 'C\'est ce qu\'utilise l\'exemple de la double tangence. On a $x^4-2x^2+1 = (x-1)^2(x+1)^2$ : racine double en 1 (point de contact) et racine double en $-1$ (second point de tangence).' },
        ],
      },
      {
        kind: 'historique',
        titre: 'Le professeur qui a préparé le terrain pour Newton',
        text:
          '**Isaac Barrow** devient en 1663 le premier titulaire de la chaire lucasienne de mathématiques à Cambridge. Une chaire, c\'est un poste de professeur à l\'université. Le jeune Isaac Newton y étudie alors. Dans ses leçons de géométrie, Barrow utilise une méthode qu\'il appelle le « triangle différentiel ». C\'est un tout petit triangle, formé par un minuscule morceau de la courbe, sa projection horizontale et sa projection verticale. Le rapport de ses côtés donne directement la pente de la tangente. C\'est l\'idée même que tu viens d\'appliquer dans ce point. En 1669, Barrow quitte son poste pour se consacrer à la théologie, l\'étude de la religion. Il deviendra chapelain du roi, puis directeur du Trinity College en 1673. Il recommande Newton pour lui succéder : Newton avait relu ses leçons d\'optique. Newton bâtira sur ces bases géométriques tout le calcul différentiel.',
        image: {
          src: '/images/historique/barrow.jpg',
          alt: 'Portrait d\'Isaac Barrow',
          caption: 'Isaac Barrow (1630–1677), portrait anonyme.',
        },
      },
      {
        kind: 'entrainement',
        title: 'Tangentes',
        generatorId: '56gen83',
        description: [
          'Écris l\'équation de la tangente en un point donné. Trouve les points où la tangente est horizontale. Ou trouve le second point de contact d\'une double tangence, en calculant la pente en ce point.',
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 83. Tangentes »',
      },
      {
        kind: 'entrainement',
        title: 'Lire f(a) et f′(a) sur un graphique',
        generatorId: '56gen84',
        description: [
          'Une courbe et sa tangente sont tracées en A. Lis f(a), puis calcule f′(a) avec deux points de la tangente (attention à l\'échelle). Écris l\'équation de la tangente, puis compare les nombres dérivés en trois points. Ou l\'inverse : la tangente est donnée, retrouve le bon graphique.',
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 84. Lire f(a) et f′(a) sur un graphique »',
      },
      // ⟨fin-point equation-tangente⟩
    ],
  },
]

export const recapItemsNombreDerive: string[] = [
  '**Taux moyen** — sur $[a\\,;a+h]$, $\\dfrac{\\Delta y}{\\Delta x} = \\dfrac{f(a+h)-f(a)}{h}$ : la pente de la sécante. Un accroissement $\\Delta x$ ou $\\Delta y$ peut être négatif ou nul.',
  '**Définition de** $\\boldsymbol{f\'(a)}$ — la limite du taux d\'accroissement ' +
        '$\\dfrac{f(a+h)-f(a)}{h}$ quand $h \\to 0$ ([[5e-6h/limites-et-asymptotes#regles-calcul]]). $f$ est dérivable en $a$ si cette limite est un nombre réel. C\'est la pente de la tangente ' +
        'en $a$ : le taux instantané.',
  '**Tangente** — $y-f(a)=f\'(a)(x-a)$. Horizontale ⟺ $f\'(a)=0$. Pour la tracer : depuis $(a\\,;f(a))$, avance de $1$ et monte de $f\'(a)$. Près du point de contact, elle ne touche la courbe qu\'en ce point, mais elle peut la recouper plus loin. Une même droite peut même être tangente en deux points.',
]

export const formulaireGroupesNombreDerive: FormulaireGroupe[] = [
  {
      title: 'Nombre dérivé & tangente',
      formulas: [
        { text: '$\\dfrac{\\Delta y}{\\Delta x} = \\dfrac{f(a+h)-f(a)}{h}$', condition: 'taux moyen sur $[a\\,;a+h]$ : pente de la sécante' },
        { text: '$f\'(a) = \\displaystyle\\lim_{h \\to 0} \\dfrac{f(a+h)-f(a)}{h}$', condition: 'si cette limite est un nombre réel' },
        { text: '$y = f(a) + f\'(a)(x-a)$', condition: 'équation de la tangente en x=a' },
        { text: '$f\'(a) = 0$', condition: 'tangente horizontale en x=a' },
        { text: '$f(x) - t(x) = (x-a)^2 \\cdot Q(x)$', condition: 'polynôme : racine double au point de contact a ; une racine double de Q donne un second point de tangence' },
      ],
    },
]
