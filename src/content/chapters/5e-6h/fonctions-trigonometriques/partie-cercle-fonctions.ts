import type { ChapterSection, FormulaireGroupe } from '../../../types'

/**
 * 5e (6h) — Fonctions trigonométriques, partie « Le cercle trigonométrique et les fonctions trigonométriques » (points 5 à 7).
 * Squelette du coordinateur (02/12/2026, chantier C56) : COPIE du chapitre 5e (4h) « Trigonométrie » (texte en
 * français simple, exemples et figures repris tels quels) adaptée à la 5e (6h), plus les points nouveaux du manuel
 * (chapitre « Fonctions trigonométriques », p. 66–101). Décision du professeur (02/12/2026) : les équations, les
 * inéquations et les extremums d'une sinusoïde ne sont PAS dans ce chapitre (un autre chapitre de 5e (6h) les traite).
 * Cartes : identifiants des copies 56gen29–56gen42 (plan du chantier D, alias provisoires vers les applis 4h dans
 * `entrainement/registry.ts`). Marqueurs `// ⟨à rédiger (R) : …⟩` = chantier de rédaction ; `// ⟨carte …⟩` et
 * `// ⟨atelier …⟩` = emplacements réservés aux chantiers E et G. Garder `// ⟨fin-point …⟩` en dernière ligne de
 * chaque `blocks`. Plan : `scratchpad/c56-trigo/plan.md` (et `.claude/rules/content-history.md`).
 */
const PI = Math.PI

// Fonction tan sur plusieurs périodes : segments entre asymptotes consécutives, avec une petite
// marge (0,05) pour ne jamais échantillonner exactement sur une asymptote.
const TAN_ASYMPTOTES = [-7 * (PI / 2), -5 * (PI / 2), -3 * (PI / 2), -PI / 2, PI / 2, 3 * (PI / 2), 5 * (PI / 2), 7 * (PI / 2)]
const TAN_BOUNDS = [-4 * PI, ...TAN_ASYMPTOTES, 4 * PI]
const TAN_CURVES = TAN_BOUNDS.slice(0, -1).map((lo, i) => ({
  fn: Math.tan,
  tone: 'accent' as const,
  xMin: lo + 0.05,
  xMax: TAN_BOUNDS[i + 1] - 0.05,
}))
const TAN_TICKS = [-3 * PI, -2 * PI, -PI, PI, 2 * PI, 3 * PI]
const TAN_TICK_LABELS = { [-3 * PI]: '−3π', [-2 * PI]: '−2π', [-PI]: '−π', [PI]: 'π', [2 * PI]: '2π', [3 * PI]: '3π' }

export const sectionsCercleFonctions: ChapterSection[] = [
  // ═══════════════════════════════════════════════════════════════════════════════════════════
  // Point 5 — NOUVEAU (manuel : exploration 3 p. 69, synthèses 3 et 4 p. 78–80, exercices 1, 2, 7).
  // Reprend dès maintenant les blocs « Le cercle trigonométrique, pour n'importe quel réel » du point 4 de la 4h
  // (rappel, cercle à 16 angles, tableau des valeurs exactes, carte 5gen51 → 56gen33, historique d'Hipparque).
  {
    id: 'cercle-radian',
    number: 5,
    title: 'Le cercle trigonométrique et le radian',
    kicker: 'enrouler la droite des réels — x + 2kπ, mesure principale dans ]−π ; π]',
    titreCourt: 'Cercle et radian',
    partie: 'Le cercle trigonométrique et les fonctions trigonométriques',
    essentiel: [
      "Le point image de x sur le cercle trigonométrique a pour abscisse cos x et pour ordonnée sin x. " +
        "Deux réels qui diffèrent d'un multiple de $2\\pi$ ont le même point image.",
    ],
    // ⟨à rédiger (R) : `essentiel` complet (mesure principale dans ]−π ; π], conversion 180° = π rad) ;
    //   `enTroisPhrases` ; 2 à 4 `cartes` (p. ex. « mesure principale de 17π/6 ? → 5π/6 », « 5π/4 et −3π/4 sont-ils
    //   des mesures du même angle orienté ? → oui, leur différence vaut 2π », « 1 rad ≈ ? → 57,3° »).⟩
    blocks: [
      { kind: 'video', title: 'Arcs et secteurs (3/3) : le cercle trigonométrique', youtubeId: '_1kh3SXWfwM' },
      {
        kind: 'para',
        text:
          "**Point en cours de rédaction.** " +
          "Pour l'instant, il reprend ce que la 5e (4h) dit du cercle trigonométrique. " +
          "Les angles orientés et la mesure principale arrivent bientôt.",
      },
      // ⟨à rédiger (R) — AVANT les blocs copiés, d'après la synthèse 3 (p. 78, fig. 17) et l'exploration 3 (p. 69) :
      //   • `definition` « cercle trigonométrique » : centre O, rayon 1, repère orthonormé, sens positif = sens contraire
      //     des aiguilles d'une montre, point de départ A(1 ; 0) (le manuel note le centre C en synthèse, O ailleurs :
      //     garder O partout) ;
      //   • « graduer le cercle » : la droite des réels, verticale et tangente en A, s'ENROULE autour du cercle ; à tout
      //     réel x correspond un seul point M ; à tout point M correspondent tous les réels x + 2kπ (k ∈ ℤ) — figure
      //     (droite tangente en A graduée 1, π/2, −π/2 qui s'enroule) ; `intuition` « un mètre ruban enroulé » ;
      //   • exploration 3 a–b : longueur du cercle 2π, angle plat = π rad, 1 rad = 180°/π ≈ 57,3°.
      //   Les blocs copiés de la 4h (sous-titre, « Tu connais déjà ça », rappel, cercle à 16 angles, tableau) suivent :
      //   les relire pour ne pas répéter la définition (garder la figure et le tableau tels quels).⟩
      { kind: 'subheading', text: 'Le cercle trigonométrique, pour n\'importe quel réel' },
      {
        kind: 'intuition',
        label: 'Tu connais déjà ça',
        text:
          "Depuis la 4e, tu sais que cos et sin donnent les coordonnées d'un point sur le cercle trigonométrique. " +
          "Ici, on ne change rien à cette idée. On va juste plus loin. " +
          "Au lieu d'un angle entre 0° et 360°, on enroule n'importe quel nombre réel autour du cercle. Ce nombre peut être très grand, ou même négatif. " +
          "Le principe reste exactement le même.",
      },
      {
        kind: 'rappel',
        label: 'Rappel — cercle trigonométrique',
        items: [
          "Le **cercle trigonométrique** est le cercle de rayon 1, centré à l'origine d'un repère orthonormé. " +
          "Dans un repère orthonormé, les deux axes sont perpendiculaires et ont la même unité. " +
          "Le cercle est orienté dans le **sens positif** : le sens inverse des aiguilles d'une montre. " +
          "Mesurer un angle en radians revient à **enrouler** la droite des réels autour de ce cercle. " +
          "À chaque réel $x$ correspond un seul point $M$ du cercle : son **point image**. " +
          "Pour l'obtenir, pars du point $(1;0)$ et parcours un arc de longueur $x$. " +
          "Tu tournes dans le sens positif si $x > 0$, dans le sens négatif sinon. " +
          "Le cercle a pour périmètre $2\\pi$. " +
          "Donc deux réels qui diffèrent d'un multiple de $2\\pi$ ont le même point image.",
          "Sur ce cercle, l'abscisse (la coordonnée horizontale) du point image de x est $\\cos x$. " +
          "Son ordonnée (la coordonnée verticale) est $\\sin x$. " +
          "C'est la vraie définition de cos et sin, pour n'importe quel réel. " +
          "Elle ne vaut pas seulement pour un angle aigu (plus petit qu'un angle droit) d'un triangle rectangle.",
        ],
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'circleAngles',
          pointLabelStyle: 'mono',
          projectToXAxis: true,
          projectToYAxis: true,
          freeLabels: [
            { x: 0.34, y: 1.32, text: 'sin', tone: 'ink' },
            { x: 1.28, y: 0.16, text: 'cos', tone: 'ink' },
          ],
          points: [
            { angle: 0, label: '0°', sublabel: '0', tone: 'ink' },
            { angle: PI / 6, label: '30°', sublabel: 'π⁄6', tone: 'sky' },
            { angle: PI / 4, label: '45°', sublabel: 'π⁄4', tone: 'plan' },
            { angle: PI / 3, label: '60°', sublabel: 'π⁄3', tone: 'rose' },
            { angle: PI / 2, label: '90°', sublabel: 'π⁄2', tone: 'good' },
            { angle: 2 * (PI / 3), label: '120°', sublabel: '2π⁄3', tone: 'rose' },
            { angle: 3 * (PI / 4), label: '135°', sublabel: '3π⁄4', tone: 'plan' },
            { angle: 5 * (PI / 6), label: '150°', sublabel: '5π⁄6', tone: 'sky' },
            { angle: PI, label: '180°', sublabel: 'π', tone: 'bad' },
            { angle: 7 * (PI / 6), label: '210°', sublabel: '7π⁄6', tone: 'sky' },
            { angle: 5 * (PI / 4), label: '225°', sublabel: '5π⁄4', tone: 'plan' },
            { angle: 4 * (PI / 3), label: '240°', sublabel: '4π⁄3', tone: 'rose' },
            { angle: 3 * (PI / 2), label: '270°', sublabel: '3π⁄2', tone: 'accent' },
            { angle: 5 * (PI / 3), label: '300°', sublabel: '5π⁄3', tone: 'rose' },
            { angle: 7 * (PI / 4), label: '315°', sublabel: '7π⁄4', tone: 'plan' },
            { angle: 11 * (PI / 6), label: '330°', sublabel: '11π⁄6', tone: 'sky' },
          ],
          caption:
            "les angles particuliers des quatre quadrants (les quatre quarts du cercle), placés sur le cercle trigonométrique. " +
            "Chaque angle a la même couleur que l'angle de 30°, 45° ou 60° qui lui correspond. " +
            "La projection verticale (pointillé) donne cos, la projection horizontale donne sin. " +
            "Les valeurs exactes sont dans le tableau ci-dessous.",
        },
      },
      {
        kind: 'featureTable',
        headers: ['angle', '0°', '30°', '45°', '60°', '90°', '180°', '270°', '360°'],
        rows: [
          ['en radians', '$0$', '$\\dfrac{\\pi}{6}$', '$\\dfrac{\\pi}{4}$', '$\\dfrac{\\pi}{3}$', '$\\dfrac{\\pi}{2}$', '$\\pi$', '$\\dfrac{3\\pi}{2}$', '$2\\pi$'],
          ['cos', '$1$', '$\\dfrac{\\sqrt{3}}{2}$', '$\\dfrac{\\sqrt{2}}{2}$', '$\\dfrac{1}{2}$', '$0$', '$-1$', '$0$', '$1$'],
          ['sin', '$0$', '$\\dfrac{1}{2}$', '$\\dfrac{\\sqrt{2}}{2}$', '$\\dfrac{\\sqrt{3}}{2}$', '$1$', '$0$', '$-1$', '$0$'],
          ['tan', '$0$', '$\\dfrac{\\sqrt{3}}{3}$', '$1$', '$\\sqrt{3}$', 'non définie', '$0$', 'non définie', '$0$'],
        ],
      },
      {
        kind: 'entrainement',
        title: 'Angles en radians sur le cercle',
        generatorId: '56gen33',
        description: [
          "On te donne un angle en radians (17π⁄6, −5π⁄4, 7π⁄2…). " +
          "Ramène-le dans [0 ; 2π[ et place son point image dans le bon quadrant (le bon quart du cercle). " +
          "Lis ensuite les valeurs exactes de cos et sin sur le cercle quadrillé. " +
          "Enfin, calcule tan, ou dis pourquoi elle n'existe pas.",
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 33. Angles en radians sur le cercle »',
      },
      {
        kind: 'historique',
        titre: "Le premier catalogue d'étoiles... et les premières tables trigonométriques",
        text:
          "Le mathématicien et astronome grec **Hipparque de Nicée** (2e siècle av. J.-C.) est considéré comme le père de la trigonométrie. " +
          "Il voulait étudier la position des étoiles et prévoir les éclipses. " +
          "Pour cela, il construit la première table connue qui relie un angle à la longueur d'une corde du cercle. " +
          "C'est l'ancêtre direct de ton tableau sin/cos/tan ci-dessus. " +
          "Son catalogue comptait plus de 850 étoiles. " +
          "Chacune était placée par ses coordonnées dans le ciel, calculées grâce à cette toute nouvelle trigonométrie. " +
          "Aucun de ses écrits originaux n'a survécu. " +
          "Tout ce qu'on sait de son travail vient des résumés de Ptolémée. Ptolémée les a écrits trois siècles plus tard, dans son propre traité d'astronomie.",
      },
      // ⟨à rédiger (R) — APRÈS les blocs copiés, d'après la synthèse 4 (p. 79–80) :
      //   • `definition` « angle orienté » (défini par les rayons OA et OM, parcouru dans le sens positif) ; si l'arc
      //     intercepté mesure x, x est UNE mesure en radians de l'angle ; toutes ses mesures : x + 2kπ (k ∈ ℤ) ;
      //   • `definition` « mesure principale » : l'unique mesure dans ]−π ; π] ; méthode (retirer ou ajouter des tours
      //     de 2π) + 2 exemples : 17π/6 → 5π/6 ; −5,175 rad → −5,175 + 2π ≈ 1,108 rad (exercice 2 a 12) ;
      //   • « même angle orienté ? » (exercice 7 p. 93) : a et b mesurent le même angle ⟺ b − a = 2kπ ; recalculé :
      //     5π/12 et 27π/12 : différence 11π/6, NON ; 5π/4 et −3π/4 : −2π, OUI ; −7π/3 et 5π/3 : 4π, OUI ;
      //     2π/11 et 23π/11 : 21π/11, NON ;
      //   • tableau de proportionnalité degré ↔ radian (180° = π ; 1° = π/180 ≈ 0,0175 ; 180°/π ≈ 57,3° = 1 rad) et
      //     exercice 2 (p. 91) en exemple : 16π/5 = 576° ; −17π/20 = −153° ; 1,37 rad ≈ 78,50° ; 215° = 43π/36 ;
      //     1 025° = 205π/36 ; 234,15° ≈ 4,0867 rad ;
      //   • coordonnées du point M : (cos x ; sin x) ; tan x lu sur la tangente au cercle en A (fig. 19) — renvoi au
      //     point 7 ;
      //   • valeurs remarquables (déjà au tableau copié) et cercle gradué en radians (fig. 20 : déjà la figure à 16 angles) ;
      //   • lire sur le cercle les angles dont le sinus vaut 0,7, le cosinus −0,3, le sinus −0,25, la tangente 2
      //     (exercice 1 p. 91) : LECTURE GRAPHIQUE seulement (droite horizontale y = c, verticale x = c, droite (OT) avec
      //     T(1 ; 2)), deux points du cercle, valeurs approchées par la calculatrice — AUCUNE résolution d'équation ni
      //     famille de solutions (décision du professeur du 02/12/2026 : les équations trigonométriques sont dans un
      //     autre chapitre de 5e (6h)).⟩
      // ⟨atelier à poser (chantier G) : `enroulement-reels-widget` — la droite des réels s'enroule autour du cercle ; x et
      //   x + 2kπ tombent sur le même point ; mesure principale affichée.⟩
      {
        kind: 'entrainement',
        title: 'Degrés, radians et mesure principale',
        generatorId: '56gen43',
        description: [
          "Passe des degrés aux radians, et des radians aux degrés. " +
          "Ramène un angle dans ]−π ; π] : c'est sa mesure principale. " +
          "Dis aussi si deux mesures repèrent le même angle orienté.",
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 43. Degrés, radians et mesure principale »',
      },
      {
        kind: 'entrainement',
        title: 'Repérer un angle par son sinus, son cosinus ou sa tangente',
        generatorId: '56gen44',
        description: [
          "On te donne sin θ, cos θ ou tan θ. " +
          "Choisis la droite à tracer sur le cercle et repère les deux points. " +
          "Calcule ensuite les deux mesures principales avec la calculatrice.",
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 44. Repérer un angle par son sinus, son cosinus ou sa tangente »',
      },
      // ⟨fin-point cercle-radian⟩
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════════════════════
  // Point 6 — NOUVEAU (manuel : explorations 4 à 7 p. 70–73, synthèses 5 et 6 p. 81–82).
  // Reprend dès maintenant les blocs « Les trois fonctions de référence » du point 4 de la 4h (paragraphe « machine à
  // fabriquer des courbes », tableau des caractéristiques, parité, courbes de sin et cos, atelier cercle-trigo-widget).
  {
    id: 'sinus-cosinus',
    number: 6,
    title: 'Les fonctions sinus et cosinus',
    kicker: 'période 2π, image [−1 ; 1], amplitude 1, racines — angles associés',
    titreCourt: 'Sinus et cosinus',
    partie: 'Le cercle trigonométrique et les fonctions trigonométriques',
    essentiel: [
      'Les fonctions sin et cos ont pour image [−1 ; 1] et pour période $2\\pi$.',
    ],
    // ⟨à rédiger (R) : `essentiel` complet (racines kπ pour sin, π/2 + kπ pour cos ; cos x = sin(x + π/2)) ;
    //   `enTroisPhrases` ; 2 à 4 `cartes` (la carte « parité » ci-dessous vient de la 4h).⟩
    cartes: [
      { question: 'cos est-elle paire ou impaire ? Et sin ?', reponse: 'cos est paire : $\\cos(-x) = \\cos x$ ; sin est impaire : $\\sin(-x) = -\\sin x$.' },
    ],
    blocks: [
      { kind: 'video', title: 'Paramètres d\'une sinusoïde (1/2) : sinus, cosinus, tangente', youtubeId: 'fr8hM_dcfEA' },
      {
        kind: 'para',
        text:
          "**Point en cours de rédaction.** " +
          "Pour l'instant, il reprend ce que la 5e (4h) dit des fonctions sinus et cosinus. " +
          "La roue de vélo, l'ombre d'un rayon et les angles associés arrivent bientôt.",
      },
      {
        kind: 'para',
        text:
          "Jusqu'ici, le cercle servait à mesurer des longueurs et des aires. " +
          "À partir de maintenant, il devient une **machine à fabriquer des courbes**. " +
          "Fais tourner un point sur le cercle trigonométrique. " +
          "À chaque instant, relève sa hauteur (son sinus). " +
          "Reporte-la en fonction de l'angle parcouru : le point qui tourne trace une courbe en vagues, la sinusoïde. " +
          "Toute la suite du chapitre repose sur ce lien entre le cercle et la courbe : paramètres, lecture graphique, modélisation.",
      },
      // ⟨à rédiger (R) — d'après les explorations 5 et 6 (p. 71–72, fig. 8 et 9) :
      //   • « Un tour complet » : la pipette d'une roue de vélo (rayon 1) passe par P₀, P₁, …, P₁₂ (arcs égaux de π/6) ;
      //     on reporte sa HAUTEUR au-dessus du diamètre horizontal en fonction de l'arc parcouru → la courbe de sin
      //     sur [0 ; 2π] ; sin(π/6) = sin(5π/6) = 1/2 ; angles de même sinus, de sinus opposés ;
      //   • « L'ombre du rayon » : la projection orthogonale du rayon [OP] sur le diamètre horizontal → la courbe de cos ;
      //     angles de même cosinus, de cosinus opposés ;
      //   • une figure par construction (cercle à 12 points + repère en regard, `illustrationGroup` ou `vectorPlane`) ;
      //   • tableau de valeurs de sin x et cos x de −2π à 2π par pas de π/4 (exploration 7 b–c ; mode RAD de la
      //     calculatrice) — un `featureTable` à 17 colonnes est trop large à 390 px : le couper en deux lignes.⟩
      // ⟨ateliers à poser (chantier G) : `roue-velo-sinus-widget` (exploration 5) et `ombre-rayon-cosinus-widget`
      //   (exploration 6), ici, avant les courbes.⟩
      { kind: 'subheading', text: 'Les trois fonctions de référence : sinus, cosinus, tangente' },
      {
        kind: 'para',
        text:
          "Avant d'ajouter des paramètres (des nombres qu'on règle), revoyons les propriétés des trois fonctions trigonométriques de base. " +
          "Leurs valeurs se lisent directement sur le point image du cercle trigonométrique.",
      },
      {
        kind: 'featureTable',
        caption: 'Caractéristiques des fonctions de référence (x en radians)',
        headers: ['fonction', 'domaine', 'image (ensemble des valeurs)', 'période', 'parité'],
        rows: [
          ['$\\sin x$', '$\\mathbb{R}$', '$[-1\\,;1]$', '$2\\pi$', 'impaire'],
          ['$\\cos x$', '$\\mathbb{R}$', '$[-1\\,;1]$', '$2\\pi$', 'paire'],
          ['$\\tan x$', '$\\mathbb{R} \\setminus \\left\\{\\dfrac{\\pi}{2} + k\\pi,\\ k\\in\\mathbb{Z}\\right\\}$', '$\\mathbb{R}$', '$\\pi$', 'impaire'],
        ],
      },
      {
        kind: 'para',
        text:
          "**Paire** : $\\cos(-x) = \\cos x$. " +
          "La courbe est symétrique par rapport à l'axe vertical (l'axe des ordonnées). " +
          "**Impaire** : $\\sin(-x) = -\\sin x$ et $\\tan(-x) = -\\tan x$. " +
          "La courbe est symétrique par rapport à l'origine.",
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'curvePlot',
          curves: [{ fn: Math.sin, tone: 'accent' }],
          xMin: -5 * (PI / 2),
          xMax: 5 * (PI / 2),
          xTicks: [-2 * PI, -3 * (PI / 2), -PI, -PI / 2, PI / 2, PI, 3 * (PI / 2), 2 * PI],
          xTickLabels: {
            [-2 * PI]: '−2π',
            [-3 * (PI / 2)]: '−3π⁄2',
            [-PI]: '−π',
            [-PI / 2]: '−π⁄2',
            [PI / 2]: 'π⁄2',
            [PI]: 'π',
            [3 * (PI / 2)]: '3π⁄2',
            [2 * PI]: '2π',
          },
          fixedYRange: { min: -1.5, max: 1.5 },
          horizontalAsymptotes: [
            { y: 1, label: 'y = 1' },
            { y: -1, label: 'y = −1' },
          ],
          xAxisLabel: 'x',
          yAxisLabel: 'y',
          caption: 'y = sin x — impaire, symétrique par rapport à l\'origine ; image [−1;1], période 2π',
        },
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'curvePlot',
          curves: [{ fn: Math.cos, tone: 'accent' }],
          xMin: -5 * (PI / 2),
          xMax: 5 * (PI / 2),
          xTicks: [-2 * PI, -3 * (PI / 2), -PI, -PI / 2, PI / 2, PI, 3 * (PI / 2), 2 * PI],
          xTickLabels: {
            [-2 * PI]: '−2π',
            [-3 * (PI / 2)]: '−3π⁄2',
            [-PI]: '−π',
            [-PI / 2]: '−π⁄2',
            [PI / 2]: 'π⁄2',
            [PI]: 'π',
            [3 * (PI / 2)]: '3π⁄2',
            [2 * PI]: '2π',
          },
          fixedYRange: { min: -1.5, max: 1.5 },
          horizontalAsymptotes: [
            { y: 1, label: 'y = 1' },
            { y: -1, label: 'y = −1' },
          ],
          xAxisLabel: 'x',
          yAxisLabel: 'y',
          caption: 'y = cos x — paire, symétrique par rapport à l\'axe des ordonnées ; image [−1;1], période 2π',
        },
      },
      {
        kind: 'atelier',
        tag: 'cercle-trigo-widget',
        label: 'Manipule toi-même — le cercle trigonométrique relié au graphique',
        caption:
          "Fais tourner x : le point parcourt le cercle. La courbe de sin, cos ou tan se trace en même temps. " +
          "L'aimant accroche les angles remarquables ($\\dfrac{\\pi}{6}$, $\\dfrac{\\pi}{4}$, $\\dfrac{\\pi}{3}$…). " +
          "Il affiche alors les valeurs exactes, comme $\\dfrac{\\sqrt{3}}{2}$ ou $\\dfrac{\\sqrt{2}}{2}$.",
      },
      // ⟨à rédiger (R) — APRÈS les blocs copiés, d'après les synthèses 5 et 6 (p. 81–82) et l'exploration 7 (p. 72–73) :
      //   • `definition` « période » : le plus petit réel positif T tel que f(x + T) = f(x) ; fonction périodique ; on
      //     trace une période puis on la recopie ;
      //   • `definition` « amplitude » d'une fonction sinus ou cosinus : la demi-différence entre le maximum et le minimum ;
      //   • deux `featureTable` « Caractéristiques de x ↦ sin x / x ↦ cos x (x en radians) » : domaine ℝ ; période 2π ;
      //     ensemble image [−1 ; 1] ; amplitude 1 ; racines x = kπ (sin), x = π/2 + kπ (cos), k ∈ ℤ — le tableau copié
      //     de la 4h (avec la parité) peut les remplacer s'il gagne les lignes « amplitude » et « racines » ;
      //   • passer du graphique de sin à celui de cos (exploration 7 f) : translation horizontale de −π/2 :
      //     cos x = sin(x + π/2) ;
      //   • angles associés (exploration 7 g, vrai ou faux sur le cercle) : cos(−a) = cos a ; sin(−a) = −sin a ;
      //     sin(π − a) = sin a ; cos(π + a) = −cos a ; sin(π/2 − a) = cos a ; cos(π/2 − a) = sin a ;
      //     cos(π/2 + a) = −sin a ; sin(π/2 + a) = cos a (le manuel propose les items 3 et 7 FAUX exprès :
      //     sin(π/2 − a) = −cos a et cos(π/2 + a) = sin a — à donner en `wrongRight`, pas comme des règles) ;
      //     rappel « vu en 4e » en degrés (180° − θ, −θ, 180° + θ, 90° − θ) puis la version en radians ; figure du
      //     cercle avec les quatre symétries ;
      //   • « À quoi ça sert ? » énergie solaire (exploration 4, p. 70) : puissance proportionnelle à la hauteur du
      //     soleil, sin(15°·k) d'heure en heure de 6 h à 18 h ; moyenne des 13 valeurs ≈ 0,584 kW (1 kW à midi) ;
      //     (la moyenne exacte sur la journée, 2/π ≈ 0,637 kW, demande une intégrale : ne pas l'écrire).⟩
      // ⟨atelier à poser (chantier G) : `angles-associes-widget` (repris de la 4e, réglé en RADIANS par un attribut
      //   additif `unite="rad"`, voir le plan) — « les quatre miroirs » en radians.⟩
      {
        kind: 'entrainement',
        title: 'Angles associés : sin(π − a), cos(π⁄2 + a)…',
        generatorId: '56gen45',
        description: [
          "Dis si une égalité comme sin(π − a) = sin a est vraie ou fausse. " +
          "Calcule une valeur exacte, comme sin(5π⁄6), grâce à un angle associé. " +
          "Simplifie une expression et retrouve les points associés sur le cercle.",
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 45. Angles associés »',
      },
      // ⟨fin-point sinus-cosinus⟩
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════════════════════
  // Point 7 — NOUVEAU (manuel : exploration 8 p. 74, synthèse 7 p. 83).
  // Reprend dès maintenant la courbe de tan x du point 4 de la 4h.
  {
    id: 'tangente',
    number: 7,
    title: 'La fonction tangente',
    kicker: 'tan x = sin x ⁄ cos x — période π, asymptotes en x = π⁄2 + kπ',
    titreCourt: 'Fonction tangente',
    partie: 'Le cercle trigonométrique et les fonctions trigonométriques',
    essentiel: [
      "La fonction tan a pour période $\\pi$ ; elle n'est pas définie en $\\dfrac{\\pi}{2} + k\\pi$.",
    ],
    // ⟨à rédiger (R) : `essentiel` complet (tan x = sin x / cos x ; image ℝ ; racines kπ ; asymptotes verticales) ;
    //   `enTroisPhrases` ; 2 à 4 `cartes` (p. ex. « tan(3π/4) ? → −1 », « où tan n'est-elle pas définie ? »).⟩
    blocks: [
      {
        kind: 'para',
        text:
          "**Point en cours de rédaction.** " +
          "Pour l'instant, il montre seulement la courbe de la fonction tangente. " +
          "Sa définition et ses caractéristiques arrivent bientôt.",
      },
      // ⟨à rédiger (R) — d'après l'exploration 8 (p. 74, fig. 12) :
      //   • rappel « vu en 4e » : tan α = sin α / cos α sur le cercle ; tan α se lit sur la droite tangente au cercle en
      //     A(1 ; 0) : le prolongement du rayon [OP] la coupe au point C d'ordonnée tan α (triangles semblables ORP et ODC) ;
      //   • `definition` : la fonction tangente est définie par tan x = sin x / cos x, avec cos x ≠ 0 ;
      //   • tableau de valeurs de −2π à 2π par pas de π/4 (exploration 8 a), cases « non définie » en ±π/2, ±3π/2.⟩
      {
        kind: 'illustration',
        illustration: {
          kind: 'curvePlot',
          curves: TAN_CURVES,
          xMin: -4 * PI,
          xMax: 4 * PI,
          xTicks: TAN_TICKS,
          xTickLabels: TAN_TICK_LABELS,
          verticalAsymptotes: TAN_ASYMPTOTES.map((x) => ({ x })),
          fixedYRange: { min: -10, max: 10 },
          xAxisLabel: 'x',
          yAxisLabel: 'y',
          caption: '$y = \\tan x$ — impaire ; asymptotes verticales en $x=\\dfrac{\\pi}{2}+k\\pi$ (là où $\\cos x = 0$), période $\\pi$',
        },
      },
      // ⟨à rédiger (R) — APRÈS la courbe, d'après la synthèse 7 (p. 83) :
      //   • `featureTable` « Caractéristiques de x ↦ tan x (x en radians) » : domaine ℝ ∖ {π/2 + kπ, k ∈ ℤ} ; période π ;
      //     ensemble image ℝ ; racines x = kπ ; asymptotes verticales x = π/2 + kπ ; impaire (déjà dit au point 6 par le
      //     tableau copié : y renvoyer) ;
      //   • `attention` : pas d'amplitude pour tan (elle n'a ni maximum ni minimum) ;
      //   • « Pourquoi la période est π et pas 2π ? » : M et son symétrique par rapport à O ont des sinus et cosinus
      //     opposés, donc le même quotient : tan(x + π) = tan x.⟩
      // ⟨atelier à poser (chantier G) : `tangente-cercle-widget` — le point tourne, la droite (OM) coupe la tangente
      //   en A ; tan x = ordonnée du point d'intersection, reportée sur le graphique ; asymptotes quand (OM) est
      //   verticale.⟩
      {
        kind: 'entrainement',
        title: 'Caractéristiques de sin, cos et tan',
        generatorId: '56gen46',
        description: [
          "Donne le domaine, la période, l'ensemble image, les racines et l'amplitude d'une fonction. " +
          "Pour sin, cos et tan d'abord, puis pour A sin(ωx) + b, A cos(ωx) + b et A tan(ωx).",
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 46. Caractéristiques de sin, cos et tan »',
      },
      // ⟨fin-point tangente⟩
    ],
  },
]

export const recapItemsCercleFonctions: string[] = [
  // ⟨à rédiger (R) : trois puces — **Cercle trigonométrique** (point image, x + 2kπ, mesure principale dans ]−π ; π]) ;
  //   **Sinus et cosinus** (période 2π, image [−1 ; 1], amplitude 1, racines, angles associés) ; **Tangente** (sin/cos,
  //   période π, image ℝ, asymptotes). Synthèse en KaTeX (content-authoring.md, « Synthèses en KaTeX »).⟩
]

export const formulaireGroupesCercleFonctions: FormulaireGroupe[] = [
  // ⟨à rédiger (R) : groupe « Cercle trigonométrique et radian » (180° = π rad ; mesures x + 2kπ ; mesure principale) et
  //   groupe « Angles associés » (les huit formules du point 6) — seulement ce que demandent 56gen33, 56gen43–56gen46.⟩
]
