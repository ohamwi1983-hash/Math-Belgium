import type { ChapterSection, FormulaireGroupe } from '../../../types'

/**
 * 5e (6h) — Fonctions trigonométriques, partie « Les fonctions sinusoïdales et leurs paramètres » (points 8 et 9).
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

export const sectionsSinusoides: ChapterSection[] = [
  // ═══════════════════════════════════════════════════════════════════════════════════════════
  // Point 8 — copie du point 4 de la 4h SANS ses blocs « cercle trigonométrique » et « fonctions de référence »
  // (déplacés aux points 5 à 7). Manuel : exploration 9 (p. 74–75), synthèse 8 (p. 84–85), exercices 4 et 8.
  {
    id: 'parametres',
    number: 8,
    title: "Paramètres d'une fonction sinusoïdale",
    kicker: 'f(x) = A sin(ωx+φ) + b — le sens de chaque lettre',
    titreCourt: 'Paramètres d\'une sinusoïde',
    partie: 'Les fonctions sinusoïdales',
    essentiel: [
      '$f(x) = A\\sin(\\omega x + \\varphi) + b$ : $A = \\dfrac{max - min}{2}$, $b = \\dfrac{max + min}{2}$, $T = \\dfrac{2\\pi}{\\omega}$.',
      "Le déphasage φ n'est pas le décalage horizontal $\\Phi = -\\dfrac{\\varphi}{\\omega}$. " +
      "Pour tracer : découpe une période en 4 à partir de Φ. " +
      "La courbe passe par b, max, b, min, b (si $A > 0$).",
    ],
    enTroisPhrases: [
      'Une fonction sinusoïdale se répète en vagues, comme $\\sin x$.',
      'Pour $f(x) = A\\sin(\\omega x + \\varphi) + b$ : $A = \\dfrac{max - min}{2}$, $b = \\dfrac{max + min}{2}$, $T = \\dfrac{2\\pi}{\\omega}$.',
      'Piège : le déphasage $\\varphi$ n\'est pas le décalage horizontal $\\Phi = -\\dfrac{\\varphi}{\\omega}$.',
    ],
    cartes: [
      { question: '$f(x) = 3\\sin(2x - \\dfrac{\\pi}{3}) + 1$ : période et décalage horizontal ?', reponse: '$T = \\dfrac{2\\pi}{2} = \\pi$ et $\\Phi = -\\dfrac{\\varphi}{\\omega} = \\dfrac{\\pi}{6}$.' },
      { question: '$\\omega = 3$ : tous les combien la courbe se répète-t-elle ?', reponse: 'Tous les $\\dfrac{2\\pi}{3}$, pas tous les 3.' },
      { question: 'Maximum 4, minimum −2 : que valent A et b ?', reponse: '$A = \\dfrac{4-(-2)}{2} = 3$ et $b = \\dfrac{4+(-2)}{2} = 1$.' },
      { question: '$f(x) = -\\sqrt{2}\\sin\\left(\\dfrac{\\pi x}{2} - \\dfrac{\\pi}{3}\\right)$ : amplitude, période et fréquence ?', reponse: 'Amplitude $\\sqrt{2}$ (le signe − retourne la courbe), $T = \\dfrac{2\\pi}{\\pi/2} = 4$ et fréquence $\\dfrac{1}{4}$.' },
    ],
    blocks: [
      { kind: 'video', title: 'Paramètres d\'une sinusoïde (2/2) : A, ω, φ, b et construction du graphique', youtubeId: 'HUE0XAg5ImY' },
      {
        kind: 'intuition',
        label: 'Pour visualiser',
        text:
          "Pense à une balançoire. " +
          "**L'amplitude**, c'est la hauteur à laquelle elle monte de chaque côté, par rapport au repos. " +
          "**La période**, c'est le temps qu'il faut pour faire un aller-retour complet. " +
          "**Le déphasage**, c'est l'instant où tu as commencé à regarder. " +
          "Si tu arrives en plein mouvement, la balançoire n'est pas forcément au point bas à $t=0$. " +
          "Une fonction sinusoïdale décrit exactement ce genre de va-et-vient régulier. " +
          "La grande roue, plus loin dans ce chapitre, en est un autre exemple.",
      },
      {
        kind: 'para',
        text:
          "Une fonction sinusoïdale s'écrit sous la forme générale $f(x) = A \\sin(\\omega x + \\varphi) + b$. " +
          "On peut aussi l'écrire avec un cosinus : c'est la même famille de paramètres. " +
          "Chaque lettre a un rôle précis sur le graphique de f.",
      },
      {
        kind: 'rappel',
        label: 'Rappel — le rôle de chaque paramètre',
        items: [
          "**A** — amplitude : la moitié de l'écart entre le maximum et le minimum, $A = \\dfrac{max - min}{2}$.",
          "**ω** — pulsation : elle règle la vitesse des oscillations (des va-et-vient). " +
          "Elle est liée à la période par $T = \\dfrac{2\\pi}{\\omega}$.",
          '**fréquence** — nombre d\'oscillations complètes par unité de x : $\\text{fréquence} = \\dfrac{1}{T} = \\dfrac{\\omega}{2\\pi}$.',
          "**φ** — déphasage : le nombre ajouté dans l'argument (ce qu'il y a entre les parenthèses du sinus). " +
          "Avec ω, il décale la courbe horizontalement de $\\Phi = -\\dfrac{\\varphi}{\\omega}$, et non de φ lui-même.",
          '**b** — décalage vertical : valeur moyenne, $b = \\dfrac{max + min}{2}$.',
        ],
      },
      {
        kind: 'rappel',
        label: 'Φ — le décalage horizontal (à ne pas confondre avec φ)',
        items: [
          "Écris $f(x) = A\\sin(\\omega(x - \\Phi)) + b$. " +
          "La constante $\\Phi = -\\dfrac{\\varphi}{\\omega}$ te dit de combien d'unités **de x** la courbe de $\\sin$ a été déplacée horizontalement.",
        ],
      },
      {
        kind: 'piege',
        text:
          "**φ et Φ, ce n'est jamais la même chose !** " +
          "Le déphasage φ est le nombre ajouté **dans l'argument** ($\\omega x + \\varphi$). " +
          "Le décalage horizontal Φ est la valeur soustraite **à x** ($\\omega(x-\\Phi)$). " +
          "Les deux sont reliés par $\\Phi = -\\varphi/\\omega$. " +
          "Un exercice qui demande « le déphasage » veut φ. " +
          "Un exercice qui demande « le décalage horizontal » ou « de combien la courbe est translatée » veut Φ.",
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — la période et le décalage horizontal',
        blocks: [
          {
            kind: 'para',
            text:
              'Période. La fonction sinus reprend les mêmes valeurs tous les $2\\pi$, et pas ' +
              'avant. Quand $x$ augmente de $T$, l\'argument $\\omega x + \\varphi$ augmente de ' +
              '$\\omega T$ (avec $\\omega > 0$). Le motif se répète pour la première fois quand ' +
              '$\\omega T = 2\\pi$, donc $T = \\dfrac{2\\pi}{\\omega}$.',
          },
          {
            kind: 'para',
            text:
              'Décalage horizontal. On met $\\omega$ en évidence dans l\'argument (on le sort en facteur) : ' +
              '$\\omega x + \\varphi = \\omega\\left(x + \\dfrac{\\varphi}{\\omega}\\right) = ' +
              '\\omega\\left(x - \\left(-\\dfrac{\\varphi}{\\omega}\\right)\\right)$.',
          },
          {
            kind: 'para',
            text:
              "On reconnaît $\\omega(x - \\Phi)$ avec $\\Phi = -\\dfrac{\\varphi}{\\omega}$. " +
              "La courbe de $A\\sin(\\omega x) + b$ est donc déplacée de Φ unités de $x$ (vers la droite si $\\Phi > 0$).",
          },
          {
            kind: 'para',
            text:
              'Contrôle : en $x = \\Phi$, l\'argument vaut $\\omega \\Phi + \\varphi = -\\varphi + ' +
              '\\varphi = 0$. Le motif décalé commence bien en Φ, comme celui de sin commence en 0.',
          },
        ],
      },
      {
        kind: 'attention',
        label: 'Attention — ω n\'est pas T',
        text:
          "La pulsation $\\omega$, c'est simplement le nombre qui multiplie x dans la formule. " +
          "La période $T$, elle, ne s'obtient **qu'en passant par la formule** $T = 2\\pi/\\omega$. " +
          "Elle n'est ni l'inverse direct de ω, ni égale à ω ! " +
          "Une erreur fréquente : croire que « ω = 3 » veut dire « la courbe se répète tous les 3 ». " +
          "En réalité, elle se répète tous les $2\\pi/3$.",
      },
      {
        kind: 'exemple',
        badge: 'identifier les paramètres',
        formula: '$f(x) = 3\\sin(2x - \\dfrac{\\pi}{3}) + 1$',
        steps: [
          { tag: 'amplitude', text: '$A = 3 \\implies max = 1+3 = 4$, $min = 1-3 = -2$' },
          { tag: 'pulsation, période, fréquence', text: '$\\omega = 2 \\implies T = \\dfrac{2\\pi}{2} = \\pi$, $\\text{fréquence} = \\dfrac{1}{\\pi}$' },
          { tag: 'déphasage', text: '$\\varphi = -\\dfrac{\\pi}{3}$' },
          { tag: 'décalage horizontal', text: '$\\Phi = -\\dfrac{\\varphi}{\\omega} = -\\dfrac{-\\pi/3}{2} = \\dfrac{\\pi}{6}$' },
        ],
        result: { tag: 'décalage vertical', text: '$b = 1$ (valeur moyenne, à égale distance de 4 et de −2)' },
      },
      {
        kind: 'astuce',
        text:
          "Pour ne jamais confondre A et b, regarde l'opération. A se lit avec une **soustraction** (max − min, divisé par 2). " +
          "Le nombre b se lit avec une **addition** (max + min, divisé par 2). " +
          "Si tu obtiens la même formule pour les deux, relis l'énoncé : c'est le signe d'une erreur !",
      },
      {
        kind: 'exemple',
        badge: 'pulsation qui contient π',
        formula: '$f(x) = 3\\sin\\left(\\pi x + \\dfrac{\\pi}{4}\\right)$',
        steps: [
          { tag: 'amplitude et décalage vertical', text: '$A = 3$ et $b = 0$, donc $max = 3$ et $min = -3$' },
          { tag: 'pulsation, période, fréquence', text: '$\\omega = \\pi \\implies T = \\dfrac{2\\pi}{\\pi} = 2$, $\\text{fréquence} = \\dfrac{1}{2}$' },
          { tag: 'déphasage', text: '$\\varphi = \\dfrac{\\pi}{4}$' },
        ],
        result: {
          tag: 'décalage horizontal',
          text: '$\\Phi = -\\dfrac{\\varphi}{\\omega} = -\\dfrac{\\pi/4}{\\pi} = -\\dfrac{1}{4}$ : la courbe glisse de $\\dfrac{1}{4}$ vers la gauche',
        },
      },
      {
        kind: 'atelier',
        tag: 'sinusoide-widget',
        label: 'Manipule toi-même — fais varier A, T (ou ω), φ et b',
        caption:
          "C'est le problème direct : tu choisis les paramètres, la courbe suit, avec ses encadrés Maximum et Minimum. " +
          "Fais bouger un seul curseur à la fois pour voir l'effet de chaque paramètre. " +
          "La flèche violette montre le vrai décalage horizontal $\\Phi = -\\dfrac{\\varphi}{\\omega}$. " +
          "Elle va de l'origine jusqu'au début du motif décalé. " +
          "Avec $\\omega \\neq 1$, $\\varphi$ et $\\Phi$ ne sont pas égaux.",
      },
      { kind: 'subheading', text: 'Ce que chaque paramètre fait à la courbe de sin' },
      {
        kind: 'para',
        text:
          "Un **oscilloscope** est un appareil qui montre un signal électrique ou un son sous forme de courbe. " +
          "Pour un signal simple, cette courbe est une sinusoïde, par exemple $y = \\sin x$. " +
          "Si on double la force du signal, elle devient $y = 2\\sin x$ : elle monte deux fois plus haut. " +
          "Avec $y = \\sin(\\omega x)$, la période devient $\\dfrac{2\\pi}{\\omega}$. " +
          "Pour $\\omega = 2$, $3$ et $6$, elle vaut $\\pi$, $\\dfrac{2\\pi}{3}$ et $\\dfrac{\\pi}{3}$. " +
          "Avec $y = \\sin(x + \\varphi)$, la courbe glisse de $-\\varphi$ : vers la gauche si $\\varphi > 0$.",
      },
      {
        kind: 'illustrationGroup',
        items: [
          {
            kind: 'curvePlot',
            curves: [
              { fn: (x) => Math.sin(x), tone: 'faint' },
              { fn: (x) => 2 * Math.sin(x), tone: 'accent' },
            ],
            xMin: -PI / 2,
            xMax: 2 * PI,
            xTicks: [PI, 2 * PI],
            xTickLabels: { [PI]: 'π', [2 * PI]: '2π' },
            fixedYRange: { min: -2.4, max: 2.4 },
            yTicks: [-2, -1, 1, 2],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption: '$y = 2\\sin x$ (en couleur) et $y = \\sin x$ (en gris) : étirement vertical',
          },
          {
            kind: 'curvePlot',
            curves: [
              { fn: (x) => Math.sin(x), tone: 'faint' },
              { fn: (x) => Math.sin(2 * x), tone: 'accent' },
            ],
            xMin: -PI / 2,
            xMax: 2 * PI,
            xTicks: [PI, 2 * PI],
            xTickLabels: { [PI]: 'π', [2 * PI]: '2π' },
            fixedYRange: { min: -2.4, max: 2.4 },
            yTicks: [-2, -1, 1, 2],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption: '$y = \\sin(2x)$ : période $\\pi$ au lieu de $2\\pi$, compression horizontale',
          },
          {
            kind: 'curvePlot',
            curves: [
              { fn: (x) => Math.sin(x), tone: 'faint' },
              { fn: (x) => Math.sin(x + PI / 4), tone: 'accent' },
            ],
            xMin: -PI / 2,
            xMax: 2 * PI,
            xTicks: [PI, 2 * PI],
            xTickLabels: { [PI]: 'π', [2 * PI]: '2π' },
            fixedYRange: { min: -2.4, max: 2.4 },
            yTicks: [-2, -1, 1, 2],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption: '$y = \\sin\\left(x + \\dfrac{\\pi}{4}\\right)$ : translation de $\\dfrac{\\pi}{4}$ vers la gauche',
          },
        ],
      },
      {
        kind: 'para',
        text:
          "Un **étirement** vertical éloigne la courbe de sa ligne moyenne, une **compression** l'en rapproche. " +
          "À l'horizontale, un étirement allonge la période et une compression la raccourcit. " +
          "Un **retournement** met le haut de la courbe en bas. " +
          "Une **translation** fait glisser la courbe sans la déformer. " +
          "Le tableau résume l'effet de chaque paramètre, avec $\\omega > 0$.",
      },
      {
        kind: 'featureTable',
        headers: ['Paramètre', "Ce qu'il donne", 'Effet sur la courbe de sin x'],
        rows: [
          ['$A$', 'amplitude $|A|$', 'étirement vertical si $|A| > 1$, compression verticale si $0 < |A| < 1$, retournement si $A < 0$'],
          ['$\\omega$', 'période $T = \\dfrac{2\\pi}{\\omega}$', 'compression horizontale si $\\omega > 1$, étirement horizontal si $0 < \\omega < 1$'],
          ['$\\varphi$ (avec $\\omega$)', 'décalage horizontal $\\Phi = -\\dfrac{\\varphi}{\\omega}$', 'translation horizontale de $\\Phi$ : vers la droite si $\\Phi > 0$'],
          ['$b$', 'décalage vertical', 'translation verticale de $b$ : vers le haut si $b > 0$'],
        ],
      },
      {
        kind: 'attention',
        label: 'Attention — deux écritures, les mêmes idées',
        text:
          "Certains livres écrivent $f(x) = a\\sin(bx + c) + d$. " +
          "Ce chapitre écrit $f(x) = A\\sin(\\omega x + \\varphi) + b$, comme les exercices en ligne. " +
          "Les lettres se correspondent : $a$ joue le rôle de $A$ et $b$ celui de $\\omega$. " +
          "De même, $c$ joue le rôle de $\\varphi$ et $d$ celui de $b$. " +
          "La lettre $b$ n'a donc **pas** le même rôle dans les deux écritures ! " +
          "En mettant $b$ en évidence, ces livres écrivent aussi $a\\sin\\left(b\\left(x + \\dfrac{c}{b}\\right)\\right) + d$. " +
          "Ils appellent souvent « déphasage » le nombre $-\\dfrac{c}{b}$. " +
          "C'est notre décalage horizontal $\\Phi = -\\dfrac{\\varphi}{\\omega}$, et pas notre déphasage $\\varphi$.",
      },
      { kind: 'subheading', text: 'Construction pas à pas du graphique' },
      {
        kind: 'methode',
        label: 'Méthode',
        items: [
          "Trace la droite $y = b$ (la ligne moyenne). " +
          "Indique l'amplitude A de part et d'autre, en pointillés.",
          "Partage une période complète en 4 intervalles égaux, à partir de $\\Phi$. " +
          "La courbe passe alors par $b$, le maximum, $b$, le minimum, $b$, dans cet ordre.",
          "Cet ordre (maximum d'abord) suppose $A > 0$ et $\\omega > 0$. " +
          "Si $A < 0$, la courbe est retournée. " +
          "À partir de $\\Phi$, elle passe par $b$, le **minimum**, $b$, le maximum, $b$.",
          "Reporte ce morceau de courbe plusieurs fois, pour couvrir tout l'intervalle demandé.",
        ],
      },
      {
        kind: 'exemple',
        badge: 'construction complète',
        formula: '$f(x) = 3\\sin(2x + \\dfrac{\\pi}{4}) + 1$',
        steps: [
          { tag: 'A, b, T, Φ', text: '$A=3,\\ b=1,\\ \\omega=2 \\implies T=\\pi,\\ \\varphi=\\pi/4 \\implies \\Phi=-\\pi/8$' },
          {
            tag: 'une période, en 4 parties égales à partir de Φ = −π⁄8',
            text: '$[-\\pi/8\\,;\\,7\\pi/8]$ divisé en 4 : $-\\pi/8,\\ \\pi/8,\\ 3\\pi/8,\\ 5\\pi/8,\\ 7\\pi/8$',
          },
        ],
        result: {
          tag: 'les 5 points obtenus',
          text: '$(-\\pi/8\\,;\\,1) \\to (\\pi/8\\,;\\,4)_{max} \\to (3\\pi/8\\,;\\,1) \\to (5\\pi/8\\,;\\,-2)_{min} \\to (7\\pi/8\\,;\\,1)$',
        },
        illustration: {
          kind: 'curvePlot',
          curves: [{ fn: (x) => 3 * Math.sin(2 * x + PI / 4) + 1, tone: 'accent' }],
          xMin: -PI,
          xMax: PI,
          xTicks: [-PI / 8, PI / 8, 3 * (PI / 8), 5 * (PI / 8), 7 * (PI / 8)],
          xTickLabels: { [-PI / 8]: '−π⁄8', [PI / 8]: 'π⁄8', [3 * (PI / 8)]: '3π⁄8', [5 * (PI / 8)]: '5π⁄8', [7 * (PI / 8)]: '7π⁄8' },
          horizontalAsymptotes: [{ y: 1, label: 'y = 1 (ligne moyenne)' }],
          points: [
            { x: -PI / 8, y: 1, label: '', tone: 'good' },
            { x: PI / 8, y: 4, label: 'max', tone: 'accent' },
            { x: 3 * (PI / 8), y: 1, label: '', tone: 'good' },
            { x: 5 * (PI / 8), y: -2, label: 'min', tone: 'bad' },
            { x: 7 * (PI / 8), y: 1, label: '', tone: 'good' },
          ],
          xAxisLabel: 'x',
          yAxisLabel: 'y',
          caption: 'les 5 points construits en divisant une période en 4 parties égales à partir de Φ',
        },
      },
      { kind: 'subheading', text: "Passer d'un cosinus à un sinus" },
      {
        kind: 'para',
        text:
          "Un phénomène est parfois décrit avec un cosinus. " +
          "Pour lire ses paramètres, on le réécrit avec un sinus. " +
          "Les angles associés (point 6) donnent deux règles, pour tout réel $u$ : " +
          "$\\cos u = \\sin\\left(u + \\dfrac{\\pi}{2}\\right)$ et $-\\cos u = \\sin\\left(u - \\dfrac{\\pi}{2}\\right)$.",
      },
      {
        kind: 'exemple',
        badge: 'écrire un cosinus avec un sinus',
        formula:
          "La hauteur d'une nacelle vaut $h(t) = 13 - 12\\cos\\left(\\dfrac{\\pi t}{40}\\right)$, en mètres, avec $t$ en secondes. " +
          "Écris $h(t)$ sous la forme $A\\sin(\\omega t + \\varphi) + b$.",
        steps: [
          {
            tag: 'règle −cos u = sin(u − π⁄2), avec u = πt⁄40',
            text: '$-12\\cos\\left(\\dfrac{\\pi t}{40}\\right) = 12\\sin\\left(\\dfrac{\\pi t}{40} - \\dfrac{\\pi}{2}\\right)$',
          },
          { tag: 'paramètres', text: '$A = 12$, $\\omega = \\dfrac{\\pi}{40}$, $\\varphi = -\\dfrac{\\pi}{2}$ et $b = 13$' },
          {
            tag: 'période et décalage horizontal',
            text: '$T = \\dfrac{2\\pi}{\\pi/40} = 80$ s et $\\Phi = -\\dfrac{\\varphi}{\\omega} = \\dfrac{\\pi/2}{\\pi/40} = 20$ s',
          },
        ],
        result: { tag: 'forme demandée', text: '$h(t) = 12\\sin\\left(\\dfrac{\\pi}{40}t - \\dfrac{\\pi}{2}\\right) + 13$' },
      },
      {
        kind: 'entrainement',
        title: "Paramètres d'une fonction sinusoïdale",
        generatorId: '56gen34',
        description: [
          'Pars d\'une expression donnée. Identifie l\'amplitude, la pulsation ω, le ' +
            'déphasage φ, la période, la fréquence, le décalage horizontal Φ et le décalage ' +
            'vertical. ' +
            'Autre version : la fonction est écrite comme dans le manuel, par exemple 3 sin(2(x + π/8)) − 1 ou sin(πx/2 − π/3). ' +
            'Écris-la d\'abord sous la forme A sin(ωx + φ) + b.',
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 34. Paramètres d\'une fonction sinusoïdale »',
      },
      {
        kind: 'entrainement',
        title: 'Construire une sinusoïde point par point',
        generatorId: '56gen35',
        description: [
          "Applique la méthode de construction pas à pas. Trouve A, b, T et Φ. " +
          "Place les cinq points d'une période à partir de Φ, sur un quadrillage gradué en fractions de π. " +
          "Si A < 0, le minimum vient d'abord. " +
          "Prolonge ensuite la courbe en répétant le motif à chaque période. " +
          "Tu construis aussi des cosinus A cos(ωx + φ) + b, qui partent d'un extremum, et des courbes de période 4, 12 ou 24.",
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 35. Construire une sinusoïde point par point »',
      },
      // ⟨FAIT (R1, 02/12/2026 ; commentaire gardé pour ne pas toucher la ligne voisine du marqueur E, à supprimer à la
      //   fusion) — d'après la synthèse 8 (p. 84–85), l'exploration 9 (p. 74–75) et les exercices 4 et 8 (p. 92–93) :
      //   • `attention` « Deux écritures, mêmes idées » : le manuel écrit f(x) = a sin(bx + c) + d ; ce chapitre garde
      //     A sin(ωx + φ) + b (celle des générateurs et de la 5e (4h)). Correspondance : a ↔ A, b ↔ ω, c ↔ φ, d ↔ b ;
      //     le déphasage du manuel « −c/b » est notre décalage horizontal Φ = −φ/ω. Ne JAMAIS mélanger les deux lettres b ;
      //   • `featureTable` « paramètre → transformation du graphique de sin » (synthèse 8) : |A| amplitude (étirement si
      //     |A| > 1, compression si 0 < |A| < 1, retournement si A < 0) ; T = 2π/|ω| (compression horizontale si |ω| > 1,
      //     étirement si 0 < |ω| < 1) ; translation horizontale de Φ = −φ/ω ; translation verticale de b ;
      //   • exploration 9 (oscilloscope) : y = 2 sin x quand on double l'intensité du signal ; sin(bx) pour b = 2, 3, 6 :
      //     période 2π/b ; sin(x + c) pour c = π/4, π/2, π, −π/3 : translation horizontale de −c ;
      //   • l'exemple de la synthèse 8 (f(x) = 3 sin(2x + π/4) + 1, une période sur [−π/8 ; 7π/8], points (−π/8 ; 1),
      //     (π/8 ; 4), (3π/8 ; 1), (5π/8 ; −2), (7π/8 ; 1)) est DÉJÀ l'exemple « Construction pas à pas » copié de la 4h :
      //     ne pas le dupliquer ;
      //   • exercice 8 (amplitude, déphasage, période, fréquence de neuf fonctions, dont −√2 sin(πx/2 − π/3) et
      //     3 sin(πx + π/4)) : deux ou trois en cartes « À toi », valeurs à recalculer ;
      //   • « Passer de cos à sin » (prépare l'exercice 21 du manuel) : cos u = sin(u + π/2) et −cos u = sin(u − π/2)
      //     (angles associés du point 6) → h(t) = 13 − 12 cos(πt/40) = 12 sin(πt/40 − π/2) + 13.⟩
      {
        kind: 'entrainement',
        title: 'Écrire une sinusoïde sous la forme A sin(ωx + φ) + b',
        generatorId: '56gen47',
        description: [
          "Pars d'un cosinus, d'un signe « − » devant la fonction ou de l'écriture du manuel. " +
          'Choisis la bonne égalité des angles associés, puis trouve ω et φ, ramené entre −π et π. ' +
          'Vérifie enfin ton écriture en calculant la valeur en un point.',
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 47. Écrire une sinusoïde sous la forme A sin(ωx + φ) + b »',
      },
      // ⟨fin-point parametres⟩
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════════════════════
  // Point 9 — copie du point 5 de la 4h. Manuel : synthèse 9 (p. 86), exercices 3, 9, 10.
  {
    id: 'lecture-graphique',
    number: 9,
    title: "Paramètres d'une fonction sinusoïdale — lecture graphique",
    kicker: 'retrouver A, ω, φ, b sans aucune formule de départ',
    titreCourt: 'Lecture graphique',
    partie: 'Les fonctions sinusoïdales',
    essentiel: [
      "Sur le graphique, lis A et b grâce au maximum et au minimum. " +
      "Lis T entre deux maximums qui se suivent, puis calcule $\\omega = \\dfrac{2\\pi}{T}$.",
      "Trouve φ là où la courbe traverse la ligne moyenne en montant, en $x_0$ : $\\varphi = -\\omega \\cdot x_0$. " +
      "Ou par le maximum : $\\varphi = \\dfrac{\\pi}{2} - \\omega x_{max}$. " +
      "Ramène φ dans $]-\\pi\\,;\\pi]$, puis vérifie $f(x_{max})$.",
      'La lecture à la traversée montante suppose $A > 0$ : vérifie le sens de variation juste après le point choisi.',
    ],
    enTroisPhrases: [
      'On retrouve les paramètres d\'une fonction sinusoïdale à partir de sa courbe.',
      '$A$ et $b$ viennent du maximum et du minimum ; $T$ se lit entre deux maximums.',
      'Puis $\\omega = \\dfrac{2\\pi}{T}$, et $\\varphi = -\\omega \\cdot x_0$, où $x_0$ est la traversée montante de la ligne moyenne.',
    ],
    cartes: [
      { question: 'Deux maximums qui se suivent, en x = 1,5 et x = 5,5 : T et ω ?', reponse: '$T = 4$ et $\\omega = \\dfrac{2\\pi}{4} = \\dfrac{\\pi}{2}$.' },
      { question: '$\\omega = \\dfrac{\\pi}{2}$ et un maximum en $x = 1{,}5$ : que vaut φ ?', reponse: '$\\varphi = \\dfrac{\\pi}{2} - \\dfrac{3\\pi}{4} = -\\dfrac{\\pi}{4}$.' },
      { question: 'Pourquoi mesurer T entre deux maximums plutôt qu\'entre deux traversées ?', reponse: 'Un maximum est un point isolé et net, plus facile à pointer qu\'une traversée de la ligne moyenne.' },
    ],
    blocks: [
      { kind: 'video', title: 'Lire A, ω, φ et b sur le graphique d\'une sinusoïde', youtubeId: '2Qf_W3tzZMI' },
      {
        kind: 'para',
        text:
          "Tu peux retrouver les mêmes paramètres **à partir du graphique seul**, sans connaître la formule au départ. " +
          "L'amplitude et le décalage vertical se lisent directement sur les valeurs maximale et minimale. " +
          "La période se mesure entre deux répétitions identiques du motif. " +
          "Le déphasage se trouve grâce à la position $x_0$ du « point de départ » du motif. " +
          "C'est l'endroit où la courbe traverse la ligne moyenne (la droite horizontale à mi-hauteur) en montant : " +
          "$\\varphi = -\\omega \\cdot x_0$.",
      },
      {
        kind: 'methode',
        label: 'Méthode — lire un graphique de sinusoïde',
        items: [
          'Repère le maximum et le minimum visibles : $A = (max-min)/2$, $b = (max+min)/2$.',
          "Mesure la distance horizontale entre deux maximums qui se suivent (ou deux motifs identiques) : c'est T. " +
          "Puis $\\omega = 2\\pi/T$.",
          "Repère la position $x_0$ où la courbe traverse la ligne moyenne **en montant**. " +
          "C'est là que $\\sin(\\omega x+\\varphi)$ vaut 0 en croissant. Alors $\\varphi = -\\omega \\cdot x_0$.",
          "**Variante par le maximum** : elle est souvent plus fiable, car un maximum se pointe mieux qu'une traversée. " +
          "En $x_{max}$, $\\sin(\\omega x_{max}+\\varphi) = 1$, donc $\\omega x_{max} + \\varphi = \\dfrac{\\pi}{2}$ et $\\varphi = \\dfrac{\\pi}{2} - \\omega x_{max}$.",
          "Ramène φ dans $]-\\pi\\,;\\pi]$ en ajoutant ou en enlevant $2\\pi$ si besoin. " +
          "Puis **vérifie** : $f(x_{max})$ doit redonner le maximum lu.",
        ],
      },
      {
        kind: 'exemple',
        badge: 'lecture complète sur un graphique',
        steps: [
          { tag: 'maximum lu : (1,5 ; 5) — minimum lu : (3,5 ; −1)', text: '$A = 3,\\ b = 2$' },
          { tag: 'deux maximums consécutifs : x=1,5 puis x=5,5', text: '$T = 4 \\implies \\omega = \\pi/2$' },
          { tag: 'traversée montante de la ligne moyenne (y=2) en x₀ = 0,5', text: '$\\varphi = -\\omega \\cdot x_0 = -\\pi/4$' },
          { tag: 'contrôle par le maximum (x_max = 1,5)', text: '$\\varphi = \\dfrac{\\pi}{2} - \\dfrac{\\pi}{2} \\times 1{,}5 = \\dfrac{\\pi}{2} - \\dfrac{3\\pi}{4} = -\\dfrac{\\pi}{4}$ : même valeur, déjà dans $]-\\pi\\,;\\pi]$' },
          { tag: 'vérification', text: '$f(1{,}5) = 3\\sin\\left(\\dfrac{3\\pi}{4} - \\dfrac{\\pi}{4}\\right) + 2 = 3\\sin\\left(\\dfrac{\\pi}{2}\\right) + 2 = 5$ : c\'est bien le maximum lu' },
        ],
        result: { tag: 'résultat', text: '$f(x) = 3\\sin(\\dfrac{\\pi}{2}x - \\dfrac{\\pi}{4}) + 2$' },
        illustration: {
          kind: 'curvePlot',
          curves: [{ fn: (x) => 3 * Math.sin((PI / 2) * x - PI / 4) + 2, tone: 'accent' }],
          xMin: -1,
          xMax: 7,
          xTicks: [0.5, 1.5, 3.5, 5.5],
          xTickLabels: { [0.5]: '0,5', [1.5]: '1,5', [3.5]: '3,5', [5.5]: '5,5' },
          horizontalAsymptotes: [{ y: 2, label: 'b = 2' }],
          points: [
            { x: 1.5, y: 5, label: 'max', tone: 'accent' },
            { x: 3.5, y: -1, label: 'min', tone: 'bad' },
            { x: 0.5, y: 2, label: 'x₀', tone: 'good' },
          ],
          xAxisLabel: 'x',
          yAxisLabel: 'y',
          caption: 'max en x=1,5, min en x=3,5, traversée montante de la ligne moyenne en x₀=0,5, période T=4 (entre les deux max)',
        },
      },
      {
        kind: 'exemple',
        badge: 'lecture graphique — une période en fraction de π',
        steps: [
          { tag: 'maximum lu : 3 — minimum lu : −1', text: '$A = \\dfrac{3-(-1)}{2} = 2$ et $b = \\dfrac{3+(-1)}{2} = 1$' },
          {
            tag: 'deux minimums qui se suivent : x = 7π⁄18 puis x = 19π⁄18',
            text: '$T = \\dfrac{19\\pi}{18} - \\dfrac{7\\pi}{18} = \\dfrac{2\\pi}{3} \\implies \\omega = \\dfrac{2\\pi}{T} = 3$',
          },
          {
            tag: 'traversée montante de la ligne moyenne (y = 1) en x₀ = −π⁄9',
            text: '$\\varphi = -\\omega \\cdot x_0 = -3 \\times \\left(-\\dfrac{\\pi}{9}\\right) = \\dfrac{\\pi}{3}$',
          },
          {
            tag: 'contrôle par le maximum (x_max = π⁄18)',
            text: '$\\varphi = \\dfrac{\\pi}{2} - 3 \\times \\dfrac{\\pi}{18} = \\dfrac{\\pi}{2} - \\dfrac{\\pi}{6} = \\dfrac{\\pi}{3}$ : même valeur',
          },
          {
            tag: 'décalage horizontal',
            text: '$\\Phi = -\\dfrac{\\varphi}{\\omega} = -\\dfrac{\\pi}{9}$ : la courbe de $2\\sin(3x) + 1$ a glissé de $\\dfrac{\\pi}{9}$ vers la gauche',
          },
        ],
        result: { tag: 'résultat', text: '$f(x) = 2\\sin\\left(3x + \\dfrac{\\pi}{3}\\right) + 1$' },
        // f(x) = 2 sin(3x + π/3) + 1 : max en π/18 et 13π/18, min en 7π/18 et 19π/18, traversée montante en −π/9.
        illustration: {
          kind: 'curvePlot',
          curves: [{ fn: (x) => 2 * Math.sin(3 * x + PI / 3) + 1, tone: 'accent' }],
          xMin: -1.2,
          xMax: 3.6,
          xTicks: [-PI / 9, PI / 18, 7 * (PI / 18), 19 * (PI / 18)],
          xTickLabels: { [-PI / 9]: '−π⁄9', [PI / 18]: 'π⁄18', [7 * (PI / 18)]: '7π⁄18', [19 * (PI / 18)]: '19π⁄18' },
          horizontalAsymptotes: [{ y: 1, label: 'b = 1' }],
          fixedYRange: { min: -1.6, max: 3.7 },
          textLabels: [{ x: 0.42, y: 3.35, text: 'max', tone: 'accent', anchor: 'start' }],
          points: [
            { x: PI / 18, y: 3, label: '', tone: 'accent' },
            { x: 7 * (PI / 18), y: -1, label: 'min', tone: 'bad' },
            { x: 19 * (PI / 18), y: -1, label: 'min', tone: 'bad' },
            { x: -PI / 9, y: 1, label: 'x₀', tone: 'good', labelPos: 'left' },
          ],
          xAxisLabel: 'x',
          yAxisLabel: 'y',
          caption:
            "maximum en $x = \\dfrac{\\pi}{18}$, minimums en $\\dfrac{7\\pi}{18}$ et $\\dfrac{19\\pi}{18}$ : la période vaut $\\dfrac{2\\pi}{3}$. " +
            "La courbe traverse la ligne moyenne en montant en $x_0 = -\\dfrac{\\pi}{9}$.",
        },
      },
      {
        kind: 'atelier',
        tag: 'courbe-mystere-widget',
        label: 'Manipule toi-même : la courbe mystère',
        caption:
          "Une courbe mystère y = A sin(ωx + φ) + b est tracée. " +
          "Fais glisser le réticule (la croix de visée) pour lire son maximum, son minimum et x₀. Le réticule s'aimante sur ces points. " +
          "Règle ensuite A, T, φ et b jusqu'à ce que ta courbe se superpose exactement à elle. " +
          "« Nouvelle courbe » en tire une autre.",
      },
      {
        kind: 'attention',
        label: 'Attention — le sens de variation dépend du signe de A',
        text:
          "La règle « φ se lit à la traversée **montante** de la ligne moyenne » suppose $A > 0$. " +
          "Parfois, la courbe part d'un minimum juste après une traversée **descendante**. " +
          "C'est le signe d'un $A$ négatif. " +
          "Tu peux aussi choisir la traversée descendante comme point de repère. " +
          "Vérifie toujours le sens de variation (la courbe monte-t-elle ou descend-elle ?) juste après le point choisi, avant de lire φ ! " +
          "Sinon, le déphasage trouvé est faux d'un demi-tour.",
      },
      {
        kind: 'astuce',
        text:
          "Pour mesurer la période, prends deux **maximums** qui se suivent. " +
          "C'est en général plus fiable que deux traversées de la ligne moyenne. " +
          "Un maximum est un point isolé et net sur le graphique. " +
          "Une traversée de la ligne moyenne, elle, se pointe facilement un peu à côté. " +
          "Pour la même raison, la variante « φ par le maximum » est un excellent contrôle de la lecture par la traversée.",
      },
      {
        kind: 'astuce',
        label: 'Astuce — une courbe, plusieurs expressions',
        text:
          "Deux expressions différentes peuvent donner la même courbe. " +
          "Par exemple, $\\cos(-x)$ et $\\sin\\left(\\dfrac{\\pi}{2} + x\\right)$ valent toutes les deux $\\cos x$. " +
          "Et $\\cos\\left(x - \\dfrac{\\pi}{2}\\right)$ vaut $\\sin x$. " +
          "Ce sont les angles associés du point 6. " +
          "Quand tu associes des formules à des courbes, il peut donc y avoir plus de formules que de courbes.",
      },
      {
        kind: 'entrainement',
        title: 'Paramètres — lecture graphique',
        generatorId: '56gen36',
        description: [
          "Retrouve l'amplitude, la période et la pulsation ω d'une fonction sinusoïdale. Retrouve aussi le déphasage φ, le décalage horizontal Φ et le décalage vertical. " +
          "Tu pars directement de son graphique, sans formule de départ. " +
          "Tu lis aussi des courbes de période 2π/3 ou π/2, et l'oscillogramme d'une tension (ms et V par division).",
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 36. Paramètres — lecture graphique »',
      },
      {
        kind: 'entrainement',
        title: 'Associer formules et courbes',
        generatorId: '56gen37',
        description: [
          "Quatre expressions A sin(ωx + φ) + b et leurs quatre courbes sont données dans le désordre. " +
          "Retrouve l'expression de chaque courbe : lis la ligne moyenne, l'amplitude, la période et le décalage. " +
          "Pièges : φ n'est pas le décalage, A < 0 retourne la courbe, ω n'est pas la période. " +
          "Autre version : six expressions pour quatre courbes. Avec les angles associés, certaines expressions ont la même courbe.",
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 37. Associer formules et courbes »',
      },
      // ⟨fin-point lecture-graphique⟩
    ],
  },
]

export const recapItemsSinusoides: string[] = [
  '**Paramètres d\'une sinusoïde** — $A=\\dfrac{\\max-\\min}{2}$, $b=\\dfrac{\\max+\\min}{2}$, ' +
    '$T=\\dfrac{2\\pi}{\\omega}$ (jamais l\'inverse), fréquence $= \\dfrac{1}{T}$. Le déphasage ' +
    '$\\varphi$, combiné à $\\omega$, décale la courbe horizontalement de $\\Phi = ' +
    "-\\dfrac{\\varphi}{\\omega}$, jamais de $\\varphi$ lui-même.",
  "**Effet sur la courbe de** $\\boldsymbol{\\sin x}$ — $|A|$ étire ou comprime verticalement, et $A < 0$ retourne la courbe. " +
    "$\\omega$ comprime ou étire horizontalement. $\\Phi$ et $b$ font glisser la courbe (translations). " +
    "Autre écriture : $a\\sin(bx + c) + d$, avec $a \\leftrightarrow A$, $b \\leftrightarrow \\omega$, $c \\leftrightarrow \\varphi$, $d \\leftrightarrow b$. " +
    "Un cosinus se réécrit : $\\cos u = \\sin\\left(u + \\dfrac{\\pi}{2}\\right)$ et $-\\cos u = \\sin\\left(u - \\dfrac{\\pi}{2}\\right)$.",
  '**Lecture graphique** — max/min pour trouver $A$ et $b$. Distance entre deux maximums pour ' +
    '$T$. Traversée montante de la ligne moyenne pour $\\varphi$ (en vérifiant le sens de ' +
    'variation), contrôlée par le maximum : $\\varphi = \\dfrac{\\pi}{2} - \\omega x_{\\max}$.',
]

export const formulaireGroupesSinusoides: FormulaireGroupe[] = [
  {
    title: "Paramètres d'une sinusoïde",
    formulas: [
      { text: '$A = \\dfrac{max-min}{2} \\quad b = \\dfrac{max+min}{2}$' },
      { text: '$T = \\dfrac{2\\pi}{\\omega}$', condition: "jamais l'inverse de ω" },
      { text: '$\\text{fréquence} = \\dfrac{1}{T} = \\dfrac{\\omega}{2\\pi}$', condition: "nombre d'oscillations par unité de x" },
      { text: '$\\Phi = -\\dfrac{\\varphi}{\\omega}$', condition: 'décalage horizontal — à ne pas confondre avec le déphasage φ' },
      { text: '$\\varphi = -\\omega \\cdot x_0$', condition: 'lecture de φ à la traversée montante de la ligne moyenne en $x_0$ (A > 0)' },
      { text: '$\\varphi = \\dfrac{\\pi}{2} - \\omega x_{max}$', condition: 'lecture de φ par le maximum (A > 0)' },
      { text: '$\\varphi \\in \\, ]-\\pi\\,;\\pi]$', condition: 'ajoute ou retranche $2\\pi$ pour y ramener φ' },
    ],
  },
  {
    title: 'Autres écritures d\'une sinusoïde',
    formulas: [
      {
        text: '$a\\sin(bx + c) + d = a\\sin\\left(b\\left(x + \\dfrac{c}{b}\\right)\\right) + d$',
        condition: 'correspondance : $a \\leftrightarrow A$, $b \\leftrightarrow \\omega$, $c \\leftrightarrow \\varphi$, $d \\leftrightarrow b$ ; décalage horizontal $-\\dfrac{c}{b}$',
      },
      { text: '$\\cos u = \\sin\\left(u + \\dfrac{\\pi}{2}\\right)$', condition: 'pour écrire un cosinus avec un sinus' },
      { text: '$-\\cos u = \\sin\\left(u - \\dfrac{\\pi}{2}\\right)$', condition: 'pour écrire « moins cosinus » avec un sinus' },
    ],
  },
]
