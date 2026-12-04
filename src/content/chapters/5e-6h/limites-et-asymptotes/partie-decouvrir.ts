import type { ChapterSection, FormulaireGroupe } from '../../../types'

/**
 * 5e (6h) — Limites et asymptotes, partie « Découvrir la limite » (points 3 et 4).
 * Squelette du coordinateur (04/12/2026, chantier C56L) : COPIE des chapitres 5e (4h) « Limites et asymptotes » et
 * « Fonctions : rappels et compléments » (texte en français simple, exemples et figures repris tels quels), adaptée à
 * la 5e (6h), plus les points nouveaux du manuel (chapitre « Limites et asymptotes », p. 102–179). Décisions du
 * professeur (04/12/2026) : partie formelle complète « en douceur » ; continuité HORS de ce chapitre.
 * Cartes : identifiants des copies 56gen51–56gen65 (plan du chantier D, alias provisoires vers les applis 4h dans
 * `entrainement/registry.ts`). Marqueurs `// ⟨à rédiger (R) : …⟩` = chantier de rédaction ; `// ⟨carte …⟩` et
 * `// ⟨atelier …⟩` = emplacements réservés aux chantiers E et G. Garder `// ⟨fin-point …⟩` en dernière ligne de
 * chaque `blocks`. Plan : `scratchpad/c56-limites/plan.md` (et `.claude/rules/content-history.md`).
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
    ],
    // ⟨à rédiger (R) : 2e phrase d'`essentiel` sur les suites (« pour deviner la limite, on calcule les images de
    //   a − 1⁄10ⁿ et de a + 1⁄10ⁿ ; une seule suite ne suffit pas à conclure ») ; `enTroisPhrases` ; 2 à 4 `cartes`
    //   (p. ex. « vers quoi tend 7,4 ; 7,49 ; 7,499… ? → 7,5 », « lim de 1⁄x³ en 0⁻ ? → −∞ ; en 0⁺ ? → +∞ ; en 0 ?
    //   → n'existe pas », « f(x) = x + 3 si x ≤ 2, x − 3 sinon : lim en 2 ? → n'existe pas (5 et −1) »).⟩
    utilise: [
      {
        cible: '5e-6h/nombres-reels-suites#limite-suite',
        poids: 'indispensable',
        rappel: '$\\lim\\limits_{n\\to+\\infty} u_n = \\ell$ signifie : pour tout $\\varepsilon > 0$, il existe un rang $m$ tel que $n > m \\Rightarrow |u_n - \\ell| < \\varepsilon$. La suite est alors **convergente**.',
      },
    ],
    blocks: [
      {
        kind: 'para',
        text:
          '**Point en cours de rédaction.** ' +
          'Pour l\'instant, il reprend ce que la 5e (4h) dit de la limite en un réel. ' +
          'Les suites et les tableaux de valeurs arrivent bientôt.',
      },
      { kind: 'video', title: 'Introduction : que devient f(x) ?', youtubeId: 'Ox4FLOO-Fus' },
      { kind: 'video', title: 'Notion de limite : bornes du domaine, limite à gauche/à droite, limites de référence', youtubeId: 'GXuoF1-6fLU' },
      {
        kind: 'intuition',
        label: 'Tu connais déjà ça',
        text:
          "Tu as déjà rencontré le **domaine de définition** au point 1. " +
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
          'les x de cette bande, sauf x = a lui-même, la courbe doit rester dans la marge. C\'est ce que ' +
          'veut dire « aussi près qu\'on veut ». Essaie ensuite le saut : quand la marge est petite, ' +
          'aucune largeur ne marche.',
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
            'et les deux exemples d\'asymptote verticale.',
        ],
      },
      // ⟨à rédiger (R) — NOUVEAU, ici (après la définition intuitive et l'atelier, avant l'exemple du saut), d'après
      //   les explorations 4, 6, 7 (p. 106–109) et la synthèse 6 (p. 128–129) :
      //   • `subheading` « Approcher a par des suites » ; exploration 4 : suites qui convergent (1,1 ; 1,01 ; … → 1 ;
      //     0,9 ; 0,99 ; … → 1 ; 2,5 ; 2,25 ; 2,125 ; … → 2 ; 7,4 ; 7,49 ; … → 7,5 ; −7,1 ; −6,9 ; −7,01 ; −6,99 ; … → −7,
      //     des deux côtés à la fois ; 1⁄2 ; 1⁄3 ; … → 0), puis deux suites vers a = 0, −2,5, 11 ; notations x → a⁻,
      //     x → a⁺, x → 0⁻, x → 0⁺ (schéma de la p. 108) ;
      //   • méthode « suites a − 1⁄10ⁿ et a + 1⁄10ⁿ » (synthèse 6) ; exemple (2x − 5) ⁄ (x − 1)² en 1 : tableaux
      //     0,9 → −320 ; 0,99 → −30 200 ; 0,999 → −3 002 000 ; 0,9999 → −300 020 000 et 1,1 → −280 ; 1,01 → −29 800 ;
      //     1,001 → −2 998 000 ; 1,0001 → −299 980 000 (calculs.py) : −∞ des DEUX côtés (le manuel écrit « +∞ » en bas
      //     de la colonne x < 1 : erreur, ne pas recopier) ; figure `curvePlot` (asymptote x = 1) ;
      //   • exploration 6 (1⁄√x en 0⁺, 1⁄x² en 0) et exploration 7 (1⁄x³ : −∞ à gauche, +∞ à droite ; 1⁄x⁴) en tableaux
      //     (featureTable) ; exercice 3 (lim (5x − 6) ⁄ (x − 2) en 2⁻ = −∞ ; 3x ⁄ (x + 1)² en −1⁻ = −∞) ;
      //   • `attention` « quand les suites ne suffisent plus » (exploration 10, p. 112–113) : f(x) = x + cos(π⁄x) ;
      //     avec x = 10⁻ⁿ, f(x) → 1 (1,1 ; 1,01 ; 1,001…) ; avec x = 3 · 10⁻ⁿ, f(x) → −0,5 (−0,2 ; −0,47 ; −0,497…) :
      //     deux suites, deux résultats, donc pas de limite — c'est pourquoi on a besoin d'une définition précise
      //     (point 5) ; figure `curvePlot` fenêtre [−0,5 ; 0,5].
      //   Le rappel « limite à gauche, limite à droite » ci-dessus renvoie à « l'exemple du saut, plus bas » (OK) et aux
      //   « deux exemples d'asymptote verticale » : ils sont maintenant au point 8 — corriger le renvoi.⟩
      // ⟨atelier à poser (chantier G) : `suites-approchent-widget` — on choisit a (réel, ou 0 avec 0⁻ ⁄ 0⁺) et une
      //   fonction ; les termes a − 1⁄10ⁿ et a + 1⁄10ⁿ se placent sur l'axe, leurs images sur la courbe et dans un tableau ;
      //   deux suites différentes peuvent donner deux résultats (x + cos(π⁄x)).⟩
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
      // ⟨fin-point limite-reel⟩
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════════════════════
  // Point 4 — NOUVEAU (manuel : explorations 7 f–h, 8 et 9 p. 109–112, synthèses 7 et 8 p. 130–132, exercices 4 et 5
  // p. 161–163) + blocs du point 1 de la 4h (limites de référence, parachutiste) + carte 5gen22 (lecture graphique).
  {
    id: 'limites-infinies',
    number: 4,
    title: 'Limites infinies, limites à l\'infini et asymptotes',
    kicker: 'lim f(x) = ±∞ en a : asymptote verticale ; lim f(x) = b en ±∞ : asymptote horizontale ; k ⁄ xⁿ',
    titreCourt: 'Infini et asymptotes',
    partie: 'Découvrir la limite',
    // ⟨à rédiger (R) : `essentiel` (« f(x) → ±∞ quand x → a : la droite x = a est une asymptote verticale ; f(x) → b
    //   quand x → ±∞ : la droite y = b est une asymptote horizontale ; k ⁄ xⁿ → 0 en ±∞ ») ; `enTroisPhrases` ;
    //   2 à 4 `cartes` (p. ex. « lim de 1⁄x² en 0 ? → +∞ », « lim de 5 ⁄ x³ en −∞ ? → 0 », « 1⁄x² et 1⁄(x² + 0,1) ont-elles
    //   la même limite en 0 ? → non : +∞ et 10 »).⟩
    blocks: [
      {
        kind: 'para',
        text:
          '**Point en cours de rédaction.** ' +
          'Pour l\'instant, il reprend les limites de référence de la 5e (4h). ' +
          'Les limites infinies et les asymptotes lues sur un graphique arrivent bientôt.',
      },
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
      // ⟨à rédiger (R) — NOUVEAU, d'après les explorations 7 f–h, 8, 9 et les synthèses 7 et 8 :
      //   • `subheading` « Quand f(x) devient aussi grand qu'on veut » : limite infinie en a (fig. 5–10 du manuel
      //     redessinées en `curvePlot`), droite x = a = asymptote verticale (première rencontre, la définition
      //     complète vient au point 12) ; exemple (2x − 5) ⁄ (x + 3) en −3 (+∞ à gauche, −∞ à droite, synthèse 7) ;
      //   • `subheading` « Quand x part vers l'infini » : x → +∞ par les puissances de 10 (synthèse 8) ; exemple
      //     (2x − 5) ⁄ (x + 3) : x = 10 ; 100 ; … ; 10⁶ → 1,15 ; 1,89 ; 1,989 ; 1,9989 ; 1,99989 ; 1,999989 et
      //     x = −10 ; … ; −10⁶ → 3,57 ; 2,11 ; 2,011 ; 2,0011 ; 2,00011 ; 2,000011 (calculs.py) ; asymptote horizontale
      //     y = 2 ; k ⁄ xⁿ → 0 en ±∞ (exploration 9 b) ; xⁿ en ±∞ (pair ⁄ impair) ;
      //   • exemple « gaz qui se répand » (exploration 8) : P = nRT ⁄ V = 4 872,59 ⁄ V (n = 2, R = 8,315, T = 293 K),
      //     P(0,48) ≈ 10 151 Pa ; P → 0 quand V → +∞ sans jamais l'atteindre ;
      //   • exemple « même limite en zéro ? » (ex. 5) : 1⁄x² → +∞ mais 1⁄(x² + 0,1) → 10 (f₂(0) = 10) : deux graphiques
      //     qui se ressemblent, une fenêtre bien choisie les distingue ;
      //   • « compléter les bulles » (ex. 4 a–b) : lire limites et asymptotes sur deux graphiques (curvePlot).
      //   L'application « parachutiste » ci-dessus parle déjà d'asymptote horizontale : la garder ici.⟩
      {
        kind: 'entrainement',
        title: 'Limites et asymptotes — lecture graphique',
        generatorId: '56gen56',
        description: [
          'Lis directement sur un graphique les limites en chaque asymptote verticale, des ' +
            'deux côtés (une limite finie est possible). Lis aussi les limites en −∞ et en +∞. Puis ' +
            'nomme le type et l\'équation de chaque asymptote présente. Aucun calcul.',
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 56. Limites et asymptotes — lecture graphique »',
      },
      // ⟨fin-point limites-infinies⟩
    ],
  },
]

export const recapItemsDecouvrir: string[] = [
  // ⟨à rédiger (R) : deux puces — **Limite en un réel** (suites a ∓ 1⁄10ⁿ, limite à gauche ⁄ à droite, pas de limite
  //   si elles diffèrent) ; **Limites infinies et à l'infini** (asymptote verticale x = a, horizontale y = b, k ⁄ xⁿ → 0).
  //   Synthèse en KaTeX (content-authoring.md, « Synthèses en KaTeX »).⟩
]

export const formulaireGroupesDecouvrir: FormulaireGroupe[] = [
  {
    title: 'Limites de référence',
    formulas: [
      { text: '$\\lim_{x\\to+\\infty} x^n = +\\infty$', condition: 'en −∞ : +∞ si n pair, −∞ si n impair' },
      { text: '$\\lim_{x\\to\\pm\\infty} 1/x = 0$' },
      { text: '$\\lim_{x\\to 0^+} 1/x = +\\infty \\quad \\lim_{x\\to 0^-} 1/x = -\\infty$' },
    ],
  },
  // ⟨à rédiger (R) : ajouter k ⁄ xⁿ → 0 en ±∞ et 1 ⁄ xⁿ en 0⁻ ⁄ 0⁺ selon la parité de n.⟩
]
