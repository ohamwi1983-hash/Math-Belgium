import type { ChapterSection, FormulaireGroupe } from '../../../types'

/**
 * 5e (6h) — Équations et inéquations trigonométriques, partie B « Résoudre des équations » (points 4 à 6).
 * Base : le point « Équations trigonométriques » de la 5e (4h) (`5e-4h/trigonometrie.ts`, id `equations`), texte en
 * français simple repris tel quel puis partagé entre le point 4 (équations élémentaires, égalité de deux expressions)
 * et le point 5 (produit nul, second degré). Manuel du professeur : exploration 4 p. 289, exploration 5 p. 290,
 * synthèses 6 à 10 p. 293–298, exercices 3, 7, 10 p. 303–307. Cartes : 56gen119 (copie de 5gen10), 56gen123, 56gen124.
 * Imprécision du manuel non recopiée : synthèse 10, « tan θ = a ⁄ b » ne suffit pas quand b < 0 — on prend θ tel que
 * cos θ = b ⁄ r et sin θ = a ⁄ r. Nombres recalculés : `scratchpad/c56-eqtrig/cours/calculs.py`.
 */

const R = String.raw
const PI = Math.PI
const RAD = PI / 180

/** Armoire inclinée de 15° (exploration 5) : côté de 2,5 m posé, côté de 1,5 m dressé. */
const AL = 15 * RAD
const ARM1 = { x: 2.5 * Math.cos(AL), y: 2.5 * Math.sin(AL) }
const ARM3 = { x: -1.5 * Math.sin(AL), y: 1.5 * Math.cos(AL) }
const ARM2 = { x: ARM1.x + ARM3.x, y: ARM1.y + ARM3.y }

export const sectionsEquations: ChapterSection[] = [
  // ═══════════════════════════════════════════════════════════════════════════════════════════
  // Point 4 — 5e (4h) `equations` (sin x = c, cos x = c, tan x = c ; trig(ax + b) = c ; égalité de deux expressions),
  // synthèse 6 (exemples 1, 2 et 4), exploration 4, exercices 3, 7 (séries 1 et 6) et 10 en liste.
  {
    id: 'equations-elementaires',
    number: 4,
    title: 'Équations trigonométriques élémentaires',
    kicker: 'sin x = c, cos x = c, tan x = c ; trig(ax + b) = c ; sin A = sin B, cos A = cos B, tan A = tan B',
    titreCourt: 'Équations élémentaires',
    partie: 'Résoudre des équations',
    essentiel: [
      '$\\sin x = c$ : $x = \\alpha + 2k\\pi$ ou $x = (\\pi - \\alpha) + 2k\\pi$ ; $\\cos x = c$ : $x = \\alpha + 2k\\pi$ ou $x = -\\alpha + 2k\\pi$ ; $\\tan x = c$ : $x = \\alpha + k\\pi$, une seule famille.',
      'trig(ax+b) = c : pose $u = ax + b$, résous au cercle, puis divise **tout** par a, terme de période compris. Si $|c| > 1$, sin et cos n\'ont aucune solution.',
      R`$\sin A = \sin B$, $\cos A = \cos B$ ou $\tan A = \tan B$ : on égale les arguments. Avec une tangente, on vérifie que chaque tangente existe.`,
    ],
    enTroisPhrases: [
      'On cherche tous les $x$ qui vérifient une égalité avec sin, cos ou tan.',
      '$\\sin x = c$ donne $x = \\alpha + 2k\\pi$ ou $x = (\\pi - \\alpha) + 2k\\pi$.',
      'Pour $\\sin(ax+b) = c$, pose $u = ax + b$, puis divise **tout** par $a$, période comprise.',
    ],
    cartes: [
      { question: '$2\\cos(3x - \\dfrac{\\pi}{4}) = 1$ : quelle période pour chaque famille en x ?', reponse: '$\\dfrac{2\\pi}{3}$ : le $2k\\pi$ se divise aussi par 3.' },
      { question: 'Comment résoudre $\\tan(A) = -\\tan(B)$ ?', reponse: 'On écrit $-\\tan(B) = \\tan(-B)$, d\'où $A = -B + k\\pi$.' },
      { question: R`Résous $\cos(2x + 1) = \cos(3x - 2)$.`, reponse: R`$x = 3 + 2k\pi$ ou $x = \dfrac{1}{5} + \dfrac{2k\pi}{5}$.` },
      { question: R`Résous $5\cos x = 7$.`, reponse: R`Aucune solution : $\cos x = \dfrac{7}{5} > 1$. L'ensemble des solutions est vide.` },
    ],
    utilise: [
      {
        cible: '5e-6h/fonctions-trigonometriques#cercle-radian',
        poids: 'indispensable',
        rappel: R`Le point image de $x$ sur le cercle trigonométrique est aussi celui de $x + 2k\pi$, pour tout entier $k$. Un tour complet mesure $2\pi$.`,
      },
      { cible: '5e-6h/fonctions-trigonometriques#sinus-cosinus', poids: 'utile' },
      { cible: '5e-6h/fonctions-trigonometriques#tangente', poids: 'utile' },
    ],
    blocks: [
      { kind: 'video', title: 'Équations trigonométriques trig(ax + b) = c', youtubeId: 'mOwnAw5DlCY' },
      {
        kind: 'featureTable',
        caption: 'Quelle méthode ? Reconnais d\'abord la forme de l\'équation',
        headers: ['forme de l\'équation', 'technique', 'où ?'],
        rows: [
          ['$\\sin(ax+b) = c$ ou $\\cos(ax+b) = c$', 'poser $u = ax+b$, deux familles au cercle, diviser tout par $a$', 'ce point'],
          ['$\\tan(ax+b) = c$', 'une seule famille, période $\\pi/a$ ; valeurs interdites', 'ce point'],
          ['$\\cos(A) = \\sin(B)$, $\\tan(A) = -\\tan(B)$', 'même fonction des deux côtés, égaler les arguments', 'ce point'],
          ['$A \\cdot B = 0$, facteur commun, Simpson', 'chaque facteur nul, réunion des solutions', 'point [[#equations-formules]]'],
          ['$\\sin^2$ et $\\cos$ mélangés', '$\\sin^2 + \\cos^2 = 1$, poser $t$, rejeter $|t| > 1$', 'point [[#equations-formules]]'],
          ['même degré partout en sin et cos', 'diviser par une puissance de $\\cos x$, poser $t = \\tan x$', 'point [[#equations-formules]]'],
          ['$a\\cos x + b\\sin x = c$', 'écrire $r\\sin(x + \\theta)$', 'point [[#a-cos-b-sin]]'],
        ],
      },
      { kind: 'subheading', text: 'Résoudre sin x = c, cos x = c, tan x = c' },
      {
        kind: 'para',
        text:
          "Une équation trigonométrique contient l'inconnue dans un sinus, un cosinus ou une tangente. " +
          "Pour que $\\sin x = c$ ou $\\cos x = c$ ait une solution, il faut $-1 \\le c \\le 1$. " +
          "Il n'y a aucune condition pour $\\tan x = c$. " +
          "Dans les trois cas, trouve d'abord un angle $\\alpha$. " +
          "Utilise la calculatrice ou une valeur remarquable : une valeur exacte à connaître, comme $\\sin\\dfrac{\\pi}{6} = \\dfrac{1}{2}$. " +
          "L'équation s'écrit alors $\\sin x = \\sin\\alpha$, $\\cos x = \\cos\\alpha$ ou $\\tan x = \\tan\\alpha$. " +
          "Ensuite, la **symétrie du cercle trigonométrique** te donne toutes les solutions. " +
          "Dans ce chapitre, la lettre $c$ désigne toujours le nombre du côté droit de l'égalité. " +
          "La lettre $k$ désigne toujours un **entier** ($k \\in \\mathbb{Z}$) : c'est celui des « $+2k\\pi$ ».",
      },
      {
        kind: 'intuition',
        label: 'Pourquoi deux solutions, en général ?',
        text:
          "Le cercle trigonométrique est symétrique. " +
          "Pour une même hauteur (un même sinus), il y a presque toujours deux points sur le cercle. " +
          "L'un est à gauche, l'autre à droite, comme un reflet dans un miroir vertical. " +
          "Pour une même abscisse (un même cosinus), c'est pareil, mais le miroir est horizontal cette fois. " +
          "C'est cette symétrie qui donne les deux familles de solutions : deux listes infinies de solutions. Ce n'est pas une règle à apprendre par cœur.",
      },
      {
        kind: 'rappel',
        label: 'sin x = c',
        items: [
          '$x = \\alpha + 2k\\pi$ ou $x = (\\pi - \\alpha) + 2k\\pi$, $k \\in \\mathbb{Z}$ (en ' +
            'degrés : $x = \\alpha + k \\cdot 360°$ ou $x = (180° - \\alpha) + k \\cdot 360°$).',
        ],
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'circleAngles',
          points: [
            { angle: 0.6, label: 'α', tone: 'accent' },
            { angle: PI - 0.6, label: 'π−α', tone: 'accent' },
          ],
          connectPoints: true,
          horizontalLine: { y: Math.sin(0.6), label: '' },
          freeLabels: [{ x: -0.09, y: 0.64, text: 'c', tone: 'accent' }],
          caption: 'sin x = c : deux points de même ordonnée, symétriques par rapport à l\'axe vertical',
        },
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — les solutions de sin x = c par symétrie',
        blocks: [
          {
            kind: 'para',
            text:
              "Prends $c \\in [-1\\,;1]$ et un réel $\\alpha$ tel que $\\sin\\alpha = c$. " +
              "Sur le cercle trigonométrique, le point image M de $\\alpha$ a pour ordonnée $c$.",
          },
          {
            kind: 'para',
            text:
              "La droite horizontale $y = c$ coupe le cercle en M et en M'. " +
              "M' est le symétrique de M par rapport à l'axe vertical. " +
              "Si $c = \\pm 1$, il n'y a qu'un seul point. " +
              "Aucun autre point du cercle n'a pour ordonnée $c$.",
          },
          {
            kind: 'para',
            text:
              "Cette symétrie envoie $(1\\,;0)$ sur $(-1\\,;0)$. " +
              "L'arc de M' à $(-1\\,;0)$ mesure $\\alpha$, comme l'arc de $(1\\,;0)$ à M. " +
              "L'arc de $(1\\,;0)$ à M' mesure donc $\\pi - \\alpha$ : M' est le point image de $\\pi - \\alpha$. " +
              "Son ordonnée est la même que celle de M, donc $\\sin(\\pi - \\alpha) = \\sin\\alpha$ $= c$.",
          },
          {
            kind: 'para',
            text:
              'Deux réels ont le même point image quand ils diffèrent d\'un multiple de $2\\pi$. ' +
              'Les solutions sont donc les réels dont le point image est M ou M\' : ' +
              '$\\sin x = c \$ $\iff x$ $= \\alpha + 2k\\pi$ ou $x = (\\pi - \\alpha) + 2k\\pi$, $k \\in \\mathbb{Z}$.',
          },
        ],
      },
      {
        kind: 'rappel',
        label: 'cos x = c',
        items: [
          '$x = \\alpha + 2k\\pi$ ou $x = -\\alpha + 2k\\pi$, $k \\in \\mathbb{Z}$ (en degrés : ' +
            '$x = \\alpha + k \\cdot 360°$ ou $x = -\\alpha + k \\cdot 360°$).',
        ],
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'circleAngles',
          points: [
            { angle: 0.6, label: 'α', tone: 'accent' },
            { angle: -0.6, label: '−α', tone: 'accent' },
          ],
          connectPoints: true,
          verticalLine: { x: Math.cos(0.6), label: 'x = c' },
          caption: 'cos x = c : deux points de même abscisse, symétriques par rapport à l\'axe horizontal',
        },
      },
      {
        kind: 'rappel',
        label: 'tan x = c',
        items: ['$x = \\alpha + k\\pi$, $k \\in \\mathbb{Z}$ (en degrés : $x = \\alpha + k \\cdot 180°$) — **une seule** famille.'],
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'circleAngles',
          points: [
            { angle: 0.6, label: 'α', tone: 'accent' },
            { angle: PI + 0.6, label: 'π+α', tone: 'accent' },
          ],
          connectPoints: true,
          caption: 'tan x = c : deux points opposés sur le cercle, aux deux bouts d\'un diamètre. Ils donnent une seule famille de solutions (période π)',
        },
      },
      { kind: 'subheading', text: 'Le cas général — trig(ax+b) = c' },
      {
        kind: 'para',
        text:
          "Résoudre $\\sin(ax+b) = c$ (ou avec un cosinus) suit toujours la même démarche, en trois temps. " +
          "Tu isoles l'argument $u = ax+b$ : ce qu'il y a dans les parenthèses. " +
          "Tu résous $trig(u) = c$ avec le cercle trigonométrique (ci-dessus). " +
          "Puis tu reviens à x. " +
          "Pour cela, divise **toute l'équation en u** par a, y compris le terme de période. " +
          "Ici, $a$ joue le rôle de $\\omega$ et $b$ celui de $\\varphi$ dans $A\\sin(\\omega x+\\varphi)+b$. " +
          "Ce $b$-là est donc un déphasage, pas le décalage vertical.",
      },
      {
        kind: 'methode',
        label: 'Méthode',
        items: [
          'Pose $u = ax + b$, et réécris l\'équation en u : $trig(u) = c$.',
          "Résous $trig(u) = c$ au cercle trigonométrique. " +
            "Pour cos et sin, il y a en général deux familles de solutions (une seule pour tan). " +
            "Il n'y a aucune solution si $|c| > 1$ pour sin et cos.",
          "Remplace u par ax+b. " + "Isole x en divisant **tout** par a : la constante et le terme périodique.",
        ],
      },
      {
        kind: 'exemple',
        badge: 'deux familles de solutions',
        formula: 'Résous $2\\cos(3x - \\dfrac{\\pi}{4}) = 1$ dans ℝ, puis donne les solutions de $[0\\,;2\\pi[$.',
        steps: [
          { tag: 'isoler cos(u), avec u = 3x − π⁄4', text: '$\\cos(u) = \\dfrac{1}{2}$' },
          { tag: 'cercle trigonométrique — cos(u)=1⁄2 : deux familles', text: '$u = \\pi/3 + 2k\\pi$ ou $u = -\\pi/3 + 2k\\pi$' },
          { tag: 'remplacer u par 3x−π⁄4, isoler x — diviser tout par 3', text: '$3x-\\pi/4 = \\pi/3+2k\\pi \$ $\implies x$ $= 7\\pi/36 + (2\\pi/3)k$' },
          { tag: 'deux familles de solutions dans ℝ', text: '$x = \\dfrac{7\\pi}{36} + \\dfrac{2k\\pi}{3}$ ou $x = -\\dfrac{\\pi}{36} + \\dfrac{2k\\pi}{3}$, $k\\in\\mathbb{Z}$' },
          {
            tag: 'garder celles de [0 ; 2π[ — la période 2π⁄3 tient 3 fois dans un tour',
            text: 'première famille ($k = 0, 1, 2$) : $\\dfrac{7\\pi}{36},\\ \\dfrac{31\\pi}{36},\\ \\dfrac{55\\pi}{36}$ ; seconde famille ($k = 1, 2, 3$) : $\\dfrac{23\\pi}{36},\\ \\dfrac{47\\pi}{36},\\ \\dfrac{71\\pi}{36}$',
          },
        ],
        result: {
          tag: 'résultat — 6 solutions dans [0 ; 2π[ (a = 3 : trois tours)',
          text: '$S$ contient $\\dfrac{7\\pi}{36}$, $\\dfrac{23\\pi}{36}$, $\\dfrac{31\\pi}{36}$, $\\dfrac{47\\pi}{36}$, $\\dfrac{55\\pi}{36}$ et $\\dfrac{71\\pi}{36}$',
        },
        illustration: {
          kind: 'circleAngles',
          points: [
            { angle: PI / 3, label: 'u=π⁄3', tone: 'accent' },
            { angle: -PI / 3, label: 'u=−π⁄3', tone: 'accent' },
          ],
          connectPoints: true,
          verticalLine: { x: 0.5, label: '' },
          freeLabels: [{ x: 0.66, y: -0.15, text: '1⁄2', tone: 'accent' }],
          caption: 'les deux points du cercle où l\'abscisse (cosinus) vaut $\\dfrac{1}{2}$, symétriques par rapport à l\'axe horizontal',
        },
      },
      {
        kind: 'atelier',
        tag: 'equation-trig-widget',
        label: 'Manipule toi-même — résous trig(ax+b) = c en direct',
        caption:
          "Choisis sin, cos ou tan. " +
          "Règle ensuite a, b (en multiples de π) et le nombre c du côté droit. " +
          "Le cercle ne dépend que de c. " +
          "Les familles de solutions, et leur liste dans [0 ; 2π[, dépendent de a et b. " +
          "Pour tan, les valeurs interdites (où la tangente n'existe pas) sont signalées.",
      },
      {
        kind: 'piege',
        text:
          "Diviser **seulement** le terme constant par a, en oubliant le « $+\\,2k\\pi$ » : c'est une erreur ! " +
          "Tu obtiens une famille de solutions avec la mauvaise période ($2\\pi$ au lieu de $\\dfrac{2\\pi}{a}$). " +
          "Toute l'équation en u passe par la même division : le terme constant **et** le terme périodique.",
      },
      {
        kind: 'attention',
        label: 'Attention — |c| > 1 : aucune solution',
        text:
          "$\\cos(u) = 1{,}5$ n'a **aucune** solution. " +
          "En effet, le cosinus (comme le sinus) ne prend jamais de valeur en dehors de [−1 ; 1]. " +
          "Ce n'est pas une erreur à corriger : c'est une réponse valable. " +
          "L'ensemble des solutions est vide. Par exemple, $5\\cos x = 7$ donne $\\cos x = \\dfrac{7}{5}$ : aucune solution.",
      },
      {
        kind: 'exemple',
        badge: 'tangente — une seule famille',
        formula: 'Résous $\\tan\\left(2x - \\dfrac{\\pi}{3}\\right) = 1$ dans $[0\\,;2\\pi[$.',
        steps: [
          { tag: 'u = 2x − π⁄3 : tan(u) = 1, une seule famille (période π)', text: '$u = \\dfrac{\\pi}{4} + k\\pi$' },
          { tag: 'revenir à x — diviser tout par 2', text: '$2x = \\dfrac{\\pi}{4} + \\dfrac{\\pi}{3} + k\\pi$ $= \\dfrac{7\\pi}{12} + k\\pi \$ $\implies x$ $= \\dfrac{7\\pi}{24} + \\dfrac{k\\pi}{2}$' },
          { tag: 'garder celles de [0 ; 2π[ — k = 0, 1, 2, 3', text: '$\\dfrac{7\\pi}{24},\\ \\dfrac{19\\pi}{24},\\ \\dfrac{31\\pi}{24},\\ \\dfrac{43\\pi}{24}$ (pour $k = 4$ : $\\dfrac{55\\pi}{24} > 2\\pi$)' },
          { tag: 'valeurs interdites', text: 'aucune de ces valeurs ne donne $u = \\dfrac{\\pi}{2} + k\\pi$ (on a toujours $u = \\dfrac{\\pi}{4} + k\\pi$) : toutes sont acceptées' },
        ],
        result: { tag: 'résultat — 4 solutions', text: '$S = \\left\\{\\dfrac{7\\pi}{24}\\,;\\dfrac{19\\pi}{24}\\,;\\dfrac{31\\pi}{24}\\,;\\dfrac{43\\pi}{24}\\right\\}$' },
      },
      {
        kind: 'exemple',
        badge: 'reconnaître un sinus connu',
        formula: R`Résous $\sin\left(2x + \dfrac{\pi}{5}\right) = \dfrac{\sqrt{3}}{2}$ dans ℝ.`,
        steps: [
          { tag: 'écrire √3 ⁄ 2 comme un sinus', text: R`$\dfrac{\sqrt{3}}{2} = \sin\dfrac{\pi}{3}$, donc $\sin\left(2x + \dfrac{\pi}{5}\right) = \sin\dfrac{\pi}{3}$` },
          { tag: 'première famille', text: R`$2x + \dfrac{\pi}{5} = \dfrac{\pi}{3} + 2k\pi$, donc $2x = \dfrac{2\pi}{15} + 2k\pi$ et $x = \dfrac{\pi}{15} + k\pi$` },
          { tag: 'seconde famille : π − π⁄3', text: R`$2x + \dfrac{\pi}{5} = \dfrac{2\pi}{3} + 2k\pi$, donc $2x = \dfrac{7\pi}{15} + 2k\pi$ et $x = \dfrac{7\pi}{30} + k\pi$` },
        ],
        result: { tag: 'deux familles, de période π', text: R`$S = \left\{\dfrac{\pi}{15} + k\pi\,;\dfrac{7\pi}{30} + k\pi \mid k \in \mathbb{Z}\right\}$` },
      },
      {
        kind: 'exemple',
        badge: 'avec la calculatrice : 2 cos(x⁄3 − π⁄4) = 1,2',
        formula: R`On donne $f(x) = 2\cos\left(\dfrac{x}{3} - \dfrac{\pi}{4}\right)$. Calcule sa période, puis les abscisses des points où sa courbe coupe la droite $y = 1{,}2$.`,
        steps: [
          { tag: 'période : T = 2π ⁄ ω avec ω = 1⁄3', text: R`$T = 6\pi$` },
          { tag: 'équation à résoudre', text: R`$2\cos\left(\dfrac{x}{3} - \dfrac{\pi}{4}\right) = 1{,}2$, donc $\cos u = 0{,}6$ avec $u = \dfrac{x}{3} - \dfrac{\pi}{4}$` },
          { tag: 'Casio Graph Math+, mode Radian : cos⁻¹ 0,6', text: R`$u \approx 0{,}9273 + 2k\pi$ ou $u \approx -0{,}9273 + 2k\pi$` },
          { tag: 'revenir à x : multiplier tout par 3', text: R`$x = \dfrac{3\pi}{4} + 3u$, donc $x \approx 5{,}1381 + 6k\pi$ ou $x \approx -0{,}4257 + 6k\pi$` },
        ],
        result: { tag: 'dans [0 ; 6π[ : une seule période', text: R`$x \approx 5{,}1381$ et $x \approx 18{,}4239$` },
      },
      { kind: 'subheading', text: 'Égalité de deux expressions trigonométriques' },
      {
        kind: 'para',
        text:
          "Pour résoudre $\\cos(A) = \\sin(B)$, écris les deux côtés avec la **même** fonction, grâce aux angles complémentaires. " +
          "Deux angles sont complémentaires quand leur somme vaut un angle droit. " +
          "Ensuite, égale les arguments, comme au cercle trigonométrique.",
      },
      {
        kind: 'rappel',
        label: 'Conversions utiles',
        items: [
          '$\\sin(\\theta) = \\cos\\left(\\dfrac{\\pi}{2} - \\theta\\right)$ et ' +
            '$\\cos(\\theta) = \\sin\\left(\\dfrac{\\pi}{2} - \\theta\\right)$ (angles complémentaires).',
          '$-\\tan(\\theta) = \\tan(-\\theta)$ (la tangente est impaire).',
          '$\\cos(A) = \\cos(B) \$ $\iff A$ $= B + 2k\\pi$ ou $A = -B + 2k\\pi$.',
          '$\\sin(A) = \\sin(B) \$ $\iff A$ $= B + 2k\\pi$ ou $A = \\pi - B + 2k\\pi$.',
          '$\\tan(A) = \\tan(B) \$ $\iff A$ $= B + k\\pi$ — une seule famille.',
        ],
      },
      {
        kind: 'exemple',
        badge: 'convertir, puis égaler les arguments',
        formula: 'Résous $\\cos(2x) = \\sin(x)$ dans $[0\\,;2\\pi[$.',
        steps: [
          { tag: 'écrire sin(x) avec un cosinus', text: '$\\sin(x) = \\cos\\left(\\dfrac{\\pi}{2} - x\\right)$, donc $\\cos(2x) = \\cos\\left(\\dfrac{\\pi}{2} - x\\right)$' },
          { tag: 'première famille', text: '$2x = \\dfrac{\\pi}{2} - x + 2k\\pi \$ $\iff 3x$ $= \\dfrac{\\pi}{2} + 2k\\pi \$ $\iff x$ $= \\dfrac{\\pi}{6} + \\dfrac{2k\\pi}{3}$' },
          { tag: 'seconde famille', text: '$2x = -\\left(\\dfrac{\\pi}{2} - x\\right) + 2k\\pi \$ $\iff x$ $= -\\dfrac{\\pi}{2} + 2k\\pi$' },
          { tag: 'garder les valeurs de [0 ; 2π[', text: 'première famille : $\\dfrac{\\pi}{6}$, $\\dfrac{5\\pi}{6}$, $\\dfrac{3\\pi}{2}$ ; seconde famille : $\\dfrac{3\\pi}{2}$' },
        ],
        result: { tag: 'résultat (3π⁄2 n\'est compté qu\'une fois)', text: '$S = \\left\\{\\dfrac{\\pi}{6}\\,;\\dfrac{5\\pi}{6}\\,;\\dfrac{3\\pi}{2}\\right\\}$' },
      },
      {
        kind: 'exemple',
        badge: 'cos(2x + 1) = cos(3x − 2)',
        formula: R`Résous $\cos(2x + 1) = \cos(3x - 2)$ dans ℝ.`,
        steps: [
          { tag: 'même cosinus : A = B + 2kπ', text: R`$2x + 1 = 3x - 2 + 2k\pi$, donc $x = 3 - 2k\pi$. Autrement dit, $x = 3 + 2k\pi$` },
          { tag: 'ou A = −B + 2kπ', text: R`$2x + 1 = -3x + 2 + 2k\pi$, donc $5x = 1 + 2k\pi$ et $x = \dfrac{1}{5} + \dfrac{2k\pi}{5}$` },
        ],
        result: { tag: 'k parcourt ℤ : le signe devant 2kπ ne change rien', text: R`$S = \left\{3 + 2k\pi\,;\dfrac{1}{5} + \dfrac{2k\pi}{5} \mid k \in \mathbb{Z}\right\}$` },
      },
      {
        kind: 'piege',
        text:
          "Pour $\\tan(A) = -\\tan(B)$, ne recopie pas le signe moins à l'extérieur pour écrire $A = B + k\\pi$ : c'est faux. " +
          "Écris d'abord $-\\tan(B) = \\tan(-B)$. " +
          "Cela donne $A = -B + k\\pi$.",
      },
      {
        kind: 'atelier',
        tag: 'intersections-trig-widget',
        label: 'Manipule toi-même : les solutions sont des intersections',
        caption:
          "Choisis une équation du cours. " +
          "Ses deux côtés sont tracés sur [0 ; 2π[. " +
          "Chaque point d'intersection est une solution, avec son abscisse exacte. " +
          "Le dernier réglage, sin(x) = c, montre trois cas. " +
          "On a deux solutions en général, une seule si c = ±1, aucune si |c| > 1.",
      },
      {
        kind: 'attention',
        label: 'Attention — la tangente n\'existe pas partout',
        text:
          "$\\tan(u)$ n'est pas définie quand $u = \\dfrac{\\pi}{2} + k\\pi$. " +
          "Une équation contient une tangente (facteur d'un produit, égalité de deux tangentes) ? " +
          "Vérifie alors chaque valeur trouvée. " +
          "Si l'argument d'une tangente vaut $\\dfrac{\\pi}{2} + k\\pi$, la valeur est **rejetée**. " +
          "Par exemple, $x = \\dfrac{3\\pi}{4}$ ne peut pas être solution d'une équation qui contient $\\tan\\left(x - \\dfrac{\\pi}{4}\\right)$. " +
          "En effet, $\\tan\\left(\\dfrac{\\pi}{2}\\right)$ n'existe pas.",
      },
      {
        kind: 'exemple',
        badge: 'tan(2x + 1) = tan(3x − 2)',
        formula: R`Résous $\tan(2x + 1) = \tan(3x - 2)$ dans ℝ.`,
        steps: [
          { tag: 'conditions d’existence des deux tangentes', text: R`$2x + 1 \neq \dfrac{\pi}{2} + k\pi$ et $3x - 2 \neq \dfrac{\pi}{2} + k\pi$` },
          { tag: 'même tangente : A = B + kπ', text: R`$2x + 1 = 3x - 2 + k\pi$, donc $x = 3 - k\pi$. Autrement dit, $x = 3 + k\pi$` },
          { tag: 'vérifier les conditions', text: R`Pour $x = 3 + k\pi$, $3x - 2 = 7 + 3k\pi$. Ce nombre n'est jamais $\dfrac{\pi}{2} + m\pi$, sinon π vaudrait une fraction. Les deux arguments diffèrent de $k\pi$ : si une tangente existe, l'autre aussi.` },
        ],
        result: { tag: 'toutes les valeurs sont acceptées', text: R`$S = \left\{3 + k\pi \mid k \in \mathbb{Z}\right\}$` },
      },
      {
        kind: 'para',
        text: R`**Pour t'entraîner.** Sans calculatrice : $1 - \cos x = 0$ donne $x = 2k\pi$ ; $2\sin x + 1 = 0$ donne $x = -\dfrac{\pi}{6} + 2k\pi$ ou $x = \dfrac{7\pi}{6} + 2k\pi$ ; $\tan 2x = \sqrt{3}$ donne $x = \dfrac{\pi}{6} + \dfrac{k\pi}{2}$ ; $3\tan\left(x + \dfrac{\pi}{4}\right) = -\sqrt{3}$ donne $x = -\dfrac{5\pi}{12} + k\pi$. Avec la calculatrice : $3\sin x - 1 = 0$ donne $x \approx 0{,}3398 + 2k\pi$ ou $x \approx 2{,}8018 + 2k\pi$.`,
      },
      {
        kind: 'para',
        text: R`**Zéros d'une fonction.** Les zéros de $f(x) = \sin\left(2x - \dfrac{\pi}{6}\right) + \dfrac{1}{2}$ sont $x = k\pi$ et $x = \dfrac{2\pi}{3} + k\pi$. Ceux de $g(x) = \tan\left(-x + \dfrac{2\pi}{3}\right)$, définie pour $x \neq \dfrac{\pi}{6} + k\pi$, sont $x = \dfrac{2\pi}{3} + k\pi$. Enfin, $\sin(2x + 1) = \sin(3x - 2)$ donne $x = 3 + 2k\pi$ ou $x = \dfrac{1 + \pi}{5} + \dfrac{2k\pi}{5}$.`,
      },
      {
        kind: 'application',
        titre: "À quelle heure le Soleil se lève-t-il ?",
        text: R`La durée du jour se calcule avec une équation trigonométrique. Pendant la journée, le Soleil semble tourner de $15^\circ$ par heure autour de l'axe de la Terre. À Bruxelles, la latitude vaut environ $50{,}8^\circ$. Au début de l'été, le Soleil est à $23{,}4^\circ$ au-dessus du plan de l'équateur. Les astronomes montrent que l'angle $H$ parcouru entre le lever et midi vérifie $\cos H = -\tan 50{,}8^\circ \cdot \tan 23{,}4^\circ \approx -0{,}53$. Le cercle trigonométrique donne $H \approx 122^\circ$. Le jour dure donc environ $\dfrac{2 \times 122}{15} \approx 16{,}3$ heures. En hiver, le même calcul donne moins de $8$ heures. En réalité, l'air courbe la lumière : on voit le Soleil quelques minutes plus tôt et plus tard.`,
        domaines: ['Astronomie', 'Météo'],
      },
      {
        kind: 'entrainement',
        title: 'Équations trigonométriques trig(ax+b)=k',
        generatorId: '56gen119',
        description: [
          'Résous des équations trigonométriques de quatre sortes. Il y a trig(ax + b) = c et le produit nul. Il y a aussi le second degré en sin ou cos (on pose t) et l’égalité de deux expressions. Donne les familles de solutions, puis les solutions dans [0 ; 2π[, y compris les cas sans solution.',
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 119. Équations trigonométriques trig(ax+b)=k »',
      },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════════════════════
  // Point 5 — 5e (4h) `equations` (produit nul, second degré en sin ou cos), synthèses 7, 8 et 9 (équations homogènes),
  // exercice 7 (séries 1 à 4 et 6) en liste.
  {
    id: 'equations-formules',
    number: 5,
    title: 'Équations qui demandent une formule',
    kicker: 'produit nul ; sin 2x + sin x = 0 ; Simpson ; second degré en sin ou cos ; équations homogènes et t = tan x',
    titreCourt: 'Équations avec formules',
    partie: 'Résoudre des équations',
    essentiel: [
      'Produit nul : chaque facteur nul, puis la réunion — jamais de division par un facteur. Second degré : pose $t = \\cos x$ (ou $\\sin x$) et rejette toute racine hors de $[-1\\,;1]$.',
      R`Une formule (angle double, Simpson) transforme souvent l'équation en produit nul : $\sin 2x + \sin x = \sin x\,(2\cos x + 1)$.`,
      R`Équation **homogène** : on vérifie que $\cos x = 0$ ne donne rien, on divise par une puissance de $\cos x$, puis on pose $t = \tan x$.`,
    ],
    enTroisPhrases: [
      R`Une formule transforme l'équation en une équation que tu sais résoudre.`,
      R`On cherche un produit nul, ou une équation du second degré en $t = \cos x$, $\sin x$ ou $\tan x$.`,
      R`On ne divise jamais par un facteur qui peut être nul sans l'avoir vérifié.`,
    ],
    cartes: [
      { question: 'Résous $\\sin(x)\\cdot\\left(2\\cos(x)-1\\right) = 0$ dans $[0\\,;2\\pi[$.', reponse: '$S = \\left\\{0\\,;\\dfrac{\\pi}{3}\\,;\\pi\\,;\\dfrac{5\\pi}{3}\\right\\}$.' },
      { question: 'Avec $t = \\cos x$, on trouve $t = 1$ ou $t = -\\dfrac{3}{2}$ : que garder ?', reponse: 'Seulement $t = 1$, car $-\\dfrac{3}{2}$ est hors de $[-1\\,;1]$ : il reste $\\cos x = 1$.' },
      { question: R`Comment résoudre $\sin x + \sin 2x + \sin 3x = 0$ ?`, reponse: R`Simpson : $\sin x + \sin 3x = 2\sin 2x\cos x$. On obtient $\sin 2x\,(1 + 2\cos x) = 0$.` },
      { question: R`Pourquoi peut-on diviser $\cos^2 x + \sin x\cos x - 2\sin^2 x = 0$ par $\cos^2 x$ ?`, reponse: R`Si $\cos x = 0$, l'équation devient $-2\sin^2 x = 0$, impossible car alors $\sin^2 x = 1$. Donc $\cos x \neq 0$.` },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`Beaucoup d'équations ne sont pas élémentaires. Une formule du point [[#formules-addition,#duplication-carnot,#produit-somme|ou]] les ramène à des équations élémentaires. Les deux grandes idées : obtenir un **produit nul**, ou une équation du second degré en une seule lettre.`,
      },
      { kind: 'subheading', text: 'Équation « produit nul »' },
      {
        kind: 'para',
        text:
          "Un produit est nul dès que **l'un** de ses facteurs est nul : $A \\cdot B = 0 \\iff A = 0$ ou $B = 0$. " +
          "Chaque facteur donne une équation $trig(ax+b) = c$ que tu sais déjà résoudre. " +
          "L'ensemble des solutions est la **réunion** des solutions des deux facteurs : on les met toutes ensemble. " +
          "Si l'équation n'est pas encore factorisée, cherche un facteur commun. " +
          "Par exemple, avec $T = \\cos(x)$, $T^2 - cT = 0$ devient $T(T-c) = 0$.",
      },
      {
        kind: 'exemple',
        badge: 'produit nul — réunion des solutions',
        formula: 'Résous $\\sin(x)\\cdot\\left(2\\cos(x)-1\\right) = 0$ dans $[0\\,;2\\pi[$.',
        steps: [
          { tag: 'premier facteur nul', text: '$\\sin(x) = 0 \\implies x = 0$ ou $x = \\pi$' },
          { tag: 'second facteur nul', text: '$2\\cos(x) - 1 = 0 \$ $\iff \\cos(x)$ $= \\dfrac{1}{2} \$ $\implies x$ $= \\dfrac{\\pi}{3}$ ou $x = \\dfrac{5\\pi}{3}$' },
        ],
        result: { tag: 'réunion des deux facteurs', text: '$S = \\left\\{0\\,;\\dfrac{\\pi}{3}\\,;\\pi\\,;\\dfrac{5\\pi}{3}\\right\\}$' },
      },
      {
        kind: 'exemple',
        badge: 'à factoriser d\'abord',
        formula: 'Résous $\\cos^2(x) - \\dfrac{1}{2}\\cos(x) = 0$ dans $[0\\,;2\\pi[$.',
        steps: [
          { tag: 'mettre cos(x) en évidence', text: '$\\cos(x)\\cdot\\left(\\cos(x) - \\dfrac{1}{2}\\right) = 0$' },
          { tag: 'premier facteur nul', text: '$\\cos(x) = 0 \$ $\implies x$ $= \\dfrac{\\pi}{2}$ ou $x = \\dfrac{3\\pi}{2}$' },
          { tag: 'second facteur nul', text: '$\\cos(x) = \\dfrac{1}{2} \$ $\implies x$ $= \\dfrac{\\pi}{3}$ ou $x = \\dfrac{5\\pi}{3}$' },
        ],
        result: { tag: 'réunion des deux facteurs', text: '$S = \\left\\{\\dfrac{\\pi}{3}\\,;\\dfrac{\\pi}{2}\\,;\\dfrac{3\\pi}{2}\\,;\\dfrac{5\\pi}{3}\\right\\}$' },
      },
      {
        kind: 'piege',
        text:
          "Diviser les deux côtés de l'égalité par $\\cos(x)$ pour « simplifier » est un piège. " +
          "On perd toutes les solutions de $\\cos(x) = 0$. " +
          "Dans un produit nul, on ne divise jamais par un facteur. On le met en évidence : on le sort en facteur.",
      },
      { kind: 'subheading', text: 'Une formule pour faire apparaître un produit' },
      {
        kind: 'exemple',
        badge: 'sin 2x + sin x = 0, de deux façons',
        formula: R`Résous $\sin 2x + \sin x = 0$ dans ℝ.`,
        steps: [
          { tag: '1re façon : angle double', text: R`$2\sin x\cos x + \sin x = 0$, donc $\sin x\,(2\cos x + 1) = 0$` },
          { tag: 'chaque facteur nul', text: R`$\sin x = 0$ donne $x = k\pi$ ; $\cos x = -\dfrac{1}{2}$ donne $x = \pm\dfrac{2\pi}{3} + 2k\pi$` },
          { tag: '2e façon : sin 2x = −sin x = sin(−x)', text: R`$2x = -x + 2k\pi$ ou $2x = \pi + x + 2k\pi$, donc $x = \dfrac{2k\pi}{3}$ ou $x = \pi + 2k\pi$` },
          { tag: 'les deux réponses décrivent les mêmes points du cercle', text: R`dans $[0\,;2\pi[$ : $0$, $\dfrac{2\pi}{3}$, $\pi$ et $\dfrac{4\pi}{3}$ dans les deux cas` },
        ],
        result: { tag: 'ensemble des solutions', text: R`$S = \left\{\dfrac{2k\pi}{3}\,;\pi + 2k\pi \mid k \in \mathbb{Z}\right\}$` },
      },
      {
        kind: 'exemple',
        badge: 'sin x + sin 2x + sin 3x = 0 par Simpson',
        formula: R`Résous $\sin x + \sin 2x + \sin 3x = 0$ dans ℝ.`,
        steps: [
          { tag: 'regrouper les deux termes extrêmes', text: R`$\sin x + \sin 3x = 2\sin\dfrac{4x}{2}\cos\dfrac{-2x}{2}$ $= 2\sin 2x\cos x$` },
          { tag: 'mettre sin 2x en évidence', text: R`$\sin 2x + 2\sin 2x\cos x$ $= \sin 2x\,(1 + 2\cos x)$ $= 0$` },
          { tag: 'chaque facteur nul', text: R`$\sin 2x = 0$ donne $2x = k\pi$, donc $x = \dfrac{k\pi}{2}$ ; $\cos x = -\dfrac{1}{2}$ donne $x = \pm\dfrac{2\pi}{3} + 2k\pi$` },
        ],
        result: { tag: 'réunion', text: R`$S = \left\{\dfrac{k\pi}{2}\,;\pm\dfrac{2\pi}{3} + 2k\pi \mid k \in \mathbb{Z}\right\}$` },
      },
      { kind: 'subheading', text: 'Équation du second degré en sin ou en cos' },
      {
        kind: 'para',
        text:
          "Parfois, une équation mélange $\\sin^2(x)$ et $\\cos(x)$ (ou $\\cos^2(x)$ et $\\sin(x)$). " +
          "L'identité $\\sin^2(x) + \\cos^2(x) = 1$ permet alors de tout écrire avec **une seule** fonction. " +
          "Un changement de variable (on remplace cette fonction par une nouvelle lettre) ramène ensuite à une équation du second degré.",
      },
      {
        kind: 'methode',
        label: 'Méthode — substitution t = cos(x) ou t = sin(x)',
        items: [
          "Remplace $\\sin^2(x)$ par $1 - \\cos^2(x)$ (ou $\\cos^2(x)$ par $1 - \\sin^2(x)$). " + "Il ne reste alors qu'une fonction trigonométrique.",
          "Pose $t = \\cos(x)$ (ou $t = \\sin(x)$). " + "Résous l'équation du second degré en $t$, avec le discriminant.",
          '**Rejette** toute racine $t$ en dehors de $[-1\\,;1]$ : un cosinus ou un sinus ne ' + 'prend jamais une telle valeur.',
          'Pour chaque racine restante, résous $\\cos(x) = t$ (ou $\\sin(x) = t$) au cercle ' + 'trigonométrique.',
        ],
      },
      {
        kind: 'exemple',
        badge: 'une racine à rejeter',
        formula: 'Résous $2\\sin^2(x) - \\cos(x) + 1 = 0$ dans $[0\\,;2\\pi[$.',
        steps: [
          { tag: 'remplacer sin²(x) par 1 − cos²(x)', text: '$2\\left(1 - \\cos^2(x)\\right) - \\cos(x) + 1 = 0 \$ $\iff 2\\cos^2(x) + \\cos(x) - 3$ $= 0$' },
          { tag: 'poser t = cos(x)', text: '$2t^2 + t - 3 = 0$, $\\Delta = 1 + 24 = 25$, $t = \\dfrac{-1 \\pm 5}{4}$ : $t = 1$ ou $t = -\\dfrac{3}{2}$' },
          { tag: 'rejeter t = −3⁄2 (hors de [−1 ; 1])', text: 'il reste $\\cos(x) = 1$' },
          { tag: 'résoudre cos(x) = 1', text: '$x = 0 + 2k\\pi$, donc $x = 0$ dans $[0\\,;2\\pi[$' },
        ],
        result: { tag: 'résultat', text: '$S = \\{0\\}$' },
      },
      {
        kind: 'atelier',
        tag: 'substitution-cos-widget',
        label: 'Manipule toi-même : t = cos x, garder ou rejeter',
        caption:
          "Règle a, b et c, ou choisis une équation. " +
          "La parabole en t montre les racines. " +
          "La bande verte [−1 ; 1] montre celles qu'on garde ; les autres sont barrées. " +
          "Chaque racine gardée est reportée sur le cercle trigonométrique : droite verticale pour cos, horizontale pour sin. " +
          "On lit les solutions en x dans [0 ; 2π[.",
      },
      {
        kind: 'attention',
        label: 'Attention — une racine rejetée n\'est pas une erreur',
        text:
          "Trouver $t = -\\dfrac{3}{2}$ ou $t = 2$ ne veut pas dire que ton calcul est faux. " +
          "C'est une racine de l'équation en $t$ qui ne correspond à aucun angle. " +
          "Si toutes les racines sont rejetées, l'équation n'a aucune solution.",
      },
      {
        kind: 'exemple',
        badge: 'deux racines gardées',
        formula: 'Résous $2\\sin^2(x) - 3\\sin(x) + 1 = 0$ dans $[0\\,;2\\pi[$.',
        steps: [
          { tag: 'poser t = sin(x)', text: '$2t^2 - 3t + 1 = 0$, $\\Delta = 9 - 8 = 1$, $t = \\dfrac{3 \\pm 1}{4}$ : $t = 1$ ou $t = \\dfrac{1}{2}$' },
          { tag: 'les deux racines sont dans [−1 ; 1] : on garde tout', text: '$\\sin(x) = 1$ ou $\\sin(x) = \\dfrac{1}{2}$' },
          { tag: 'résoudre chaque équation au cercle', text: '$\\sin(x) = 1 \$ $\implies x$ $= \\dfrac{\\pi}{2}$ ; $\\sin(x) = \\dfrac{1}{2} \$ $\implies x$ $= \\dfrac{\\pi}{6}$ ou $x = \\dfrac{5\\pi}{6}$' },
        ],
        result: { tag: 'résultat — 3 solutions', text: '$S = \\left\\{\\dfrac{\\pi}{6}\\,;\\dfrac{\\pi}{2}\\,;\\dfrac{5\\pi}{6}\\right\\}$' },
      },
      {
        kind: 'exemple',
        badge: 'éliminer sin² x avec l’identité fondamentale',
        formula: R`Résous $\cos^2 x - \sin^2 x - 3\cos x - 1 = 0$ dans ℝ.`,
        steps: [
          { tag: 'remplacer sin² x par 1 − cos² x', text: R`$\cos^2 x - 1 + \cos^2 x$ $- 3\cos x - 1 = 0$, donc $2\cos^2 x - 3\cos x - 2 = 0$` },
          { tag: 'poser t = cos x', text: R`$2t^2 - 3t - 2 = 0$, $\Delta = 9 + 16 = 25$, $t = \dfrac{3 \pm 5}{4}$ : $t = 2$ ou $t = -\dfrac{1}{2}$` },
          { tag: 'rejeter t = 2 : cos x = 2 est impossible', text: R`il reste $\cos x = -\dfrac{1}{2}$` },
        ],
        result: { tag: 'deux familles', text: R`$S = \left\{\pm\dfrac{2\pi}{3} + 2k\pi \mid k \in \mathbb{Z}\right\}$` },
      },
      { kind: 'subheading', text: 'Équations homogènes en sin x et cos x' },
      {
        kind: 'para',
        text: R`Dans $\cos^2 x + \sin x\cos x - 2\sin^2 x = 0$, chaque terme contient deux facteurs sin ou cos. On dit que l'équation est **homogène** de degré 2 : tous les termes ont le même degré. On divise alors par $\cos^2 x$, et il ne reste que $\tan x$.`,
      },
      {
        kind: 'methode',
        label: 'Méthode — équation homogène',
        items: [
          R`Si $\sin x$ (ou $\cos x$) est un facteur commun, mets-le en évidence : c'est un produit nul.`,
          R`Vérifie que $\cos x = 0$ ne donne aucune solution : remplace $\cos x$ par 0 dans l'équation.`,
          R`Divise par la plus haute puissance de $\cos x$ ; $\dfrac{\sin x}{\cos x}$ devient $\tan x$.`,
          R`Pose $t = \tan x$, résous l'équation en $t$, puis $\tan x = t$ : $x = \alpha + k\pi$.`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'homogène de degré 3',
        formula: R`Résous $\sin x\cos^2 x + \sin^2 x\cos x - 2\sin^3 x = 0$ dans ℝ.`,
        steps: [
          { tag: 'facteur commun sin x', text: R`$\sin x \cdot A = 0$, avec $A = \cos^2 x + \sin x\cos x - 2\sin^2 x$` },
          { tag: 'premier facteur', text: R`$\sin x = 0$ donne $x = k\pi$` },
          { tag: 'second facteur : cos x = 0 ?', text: R`si $\cos x = 0$, il reste $-2\sin^2 x = 0$. Or $\sin^2 x = 1$ : impossible, donc $\cos x \neq 0$` },
          { tag: 'diviser par cos² x, poser t = tan x', text: R`$1 + t - 2t^2 = 0$, donc $t = 1$ ou $t = -\dfrac{1}{2}$` },
          { tag: 'tan x = 1 ou tan x = −1⁄2', text: R`$x = \dfrac{\pi}{4} + k\pi$ ou $x \approx -0{,}4636 + k\pi$` },
        ],
        result: { tag: 'trois familles', text: R`les solutions sont $x = k\pi$, $x = \dfrac{\pi}{4} + k\pi$ et $x \approx -0{,}4636 + k\pi$, avec $k \in \mathbb{Z}$` },
      },
      {
        kind: 'piege',
        text: R`Diviser par $\cos^2 x$ sans vérifier que $\cos x \neq 0$, c'est risquer de perdre des solutions. Ici, $\cos x = 0$ ne marchait pas. Mais dans $\sin x\cos x = 0$, il donne des solutions : on factorise au lieu de diviser.`,
      },
      {
        kind: 'para',
        text: R`**Pour t'entraîner.** $\sin 2x - \cos x = 0$ : $x = \dfrac{\pi}{2} + k\pi$, $\dfrac{\pi}{6} + 2k\pi$ ou $\dfrac{5\pi}{6} + 2k\pi$. $\sin 2x = 2\sin x$ : $x = k\pi$. $\cos 4x - \cos 2x + \sin 3x = 0$ (Simpson) : $x = \dfrac{k\pi}{3}$, $\dfrac{\pi}{6} + 2k\pi$ ou $\dfrac{5\pi}{6} + 2k\pi$. $3\cos^2 x + 5\cos x - 2 = 0$ : $\cos x = \dfrac{1}{3}$, $x \approx \pm 1{,}2310 + 2k\pi$. $2\cos x = 3\sin x$ : $x \approx 0{,}5880 + k\pi$. $\cos x\sin^5 x - \cos^4 x\sin^2 x = 0$ : $x = \dfrac{k\pi}{2}$ ou $\dfrac{\pi}{4} + k\pi$.`,
      },
      {
        kind: 'entrainement',
        title: 'Équations avec formules',
        generatorId: '56gen123',
        description: [
          'Résous sin 2x ± sin x = 0, cos 2x = cos x et des équations à transformer par Simpson. Résous aussi des équations du second degré en sin ou cos, et des équations homogènes (t = tan x). Écris les familles de solutions.',
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 123. Équations avec formules »',
      },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════════════════════
  // Point 6 — exploration 5 (l'armoire), synthèse 10 (a cos x + b sin x = r sin(x + θ)), exercice 7 série 5.
  {
    id: 'a-cos-b-sin',
    number: 6,
    title: "L'équation a·cos x + b·sin x = c",
    kicker: 'a cos x + b sin x = r sin(x + θ), r = √(a² + b²) ; une solution seulement si c² ≤ a² + b²',
    titreCourt: 'a cos x + b sin x = c',
    partie: 'Résoudre des équations',
    essentiel: [
      R`$a\cos x + b\sin x = r\sin(x + \theta)$, avec $r = \sqrt{a^2 + b^2}$, $\cos\theta = \dfrac{b}{r}$ et $\sin\theta = \dfrac{a}{r}$ (donc $\tan\theta = \dfrac{a}{b}$).`,
      R`L'équation $a\cos x + b\sin x = c$ devient $\sin(x + \theta) = \dfrac{c}{r}$ : une équation élémentaire.`,
      R`Elle a des solutions seulement si $c^2 \leq a^2 + b^2$.`,
    ],
    enTroisPhrases: [
      R`Une somme $a\cos x + b\sin x$ est une seule sinusoïde $r\sin(x + \theta)$.`,
      R`On calcule $r = \sqrt{a^2 + b^2}$, puis l'angle $\theta$, puis on résout $\sin(x + \theta) = \dfrac{c}{r}$.`,
      R`Si $c^2 > a^2 + b^2$, il n'y a aucune solution.`,
    ],
    cartes: [
      { question: R`Écris $\cos x + \sqrt{3}\sin x$ sous la forme $r\sin(x + \theta)$.`, reponse: R`$r = 2$, $\tan\theta = \dfrac{1}{\sqrt{3}}$, donc $2\sin\left(x + \dfrac{\pi}{6}\right)$.` },
      { question: R`$\sin x + 2\cos x = 3\sqrt{2}$ a-t-elle des solutions ?`, reponse: R`Non : $c^2 = 18 > 1 + 4 = 5$.` },
      { question: R`Que représentent $r$ et $\theta$ pour l'armoire de 2,5 m sur 1,5 m ?`, reponse: R`$r \approx 2{,}92$ m est la diagonale ; $\theta \approx 31^\circ$ est l'angle entre la diagonale et le grand côté.` },
    ],
    blocks: [
      { kind: 'subheading', text: 'Faire passer une armoire par une porte' },
      {
        kind: 'para',
        text: R`Deux personnes veulent faire passer une armoire par une porte de 2,20 m de haut. L'armoire mesure 2,50 m de haut et 1,50 m de large. Elles la penchent d'un angle $\alpha$ : le grand côté fait l'angle $\alpha$ avec le sol. La hauteur de l'armoire penchée vaut $h(\alpha) = 2{,}5\sin\alpha + 1{,}5\cos\alpha$.`,
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'vectorPlane',
          xMin: -1,
          xMax: 2.6,
          yMin: -0.2,
          yMax: 3.175,
          showAxes: false,
          vectors: [
            { from: { x: -1, y: 0 }, to: { x: 2.6, y: 0 }, tone: 'ink', arrow: false },
            { from: { x: -1, y: 2.2 }, to: { x: 2.6, y: 2.2 }, tone: 'bad', dashed: true, arrow: false },
            { from: { x: 0, y: 0 }, to: ARM1, tone: 'accent', arrow: false },
            { from: ARM1, to: ARM2, tone: 'accent', arrow: false },
            { from: ARM2, to: ARM3, tone: 'accent', arrow: false },
            { from: ARM3, to: { x: 0, y: 0 }, tone: 'accent', arrow: false },
            { from: { x: 0, y: 0 }, to: ARM2, tone: 'good', dashed: true, arrow: false },
            { from: { x: ARM2.x, y: 0 }, to: ARM2, tone: 'faint', dashed: true, arrow: false },
          ],
          angleArcs: [
            { cx: 0, cy: 0, fromDeg: 0, toDeg: 15, radiusPx: 60, label: 'α', tone: 'accent' },
            { cx: 0, cy: 0, fromDeg: 15, toDeg: 15 + 30.96, radiusPx: 40, label: 'θ', tone: 'good' },
          ],
          points: [
            { x: 1.1, y: 0.42, label: '2,5 m', tone: 'accent', node: false },
            { x: 2.45, y: 1.3, label: '1,5 m', tone: 'accent', node: false },
            { x: -0.55, y: 2.32, label: 'porte : 2,2 m', tone: 'bad', node: false },
            { x: ARM2.x - 0.06, y: 1.05, label: 'h(α)', tone: 'ink', node: false, labelPos: 'left' },
          ],
          caption: R`l'armoire penchée de $\alpha = 15^\circ$ : sa hauteur vaut environ $2{,}10$ m, elle passe sous la porte. La diagonale (en vert) mesure $r \approx 2{,}92$ m`,
        },
      },
      {
        kind: 'exemple',
        badge: 'l’armoire : h(α) = r sin(α + θ)',
        formula: R`L'armoire est penchée d'un angle $\alpha$, avec $0 \leq \alpha \leq \dfrac{\pi}{2}$. Écris $h(\alpha) = 2{,}5\sin\alpha + 1{,}5\cos\alpha$ sous la forme $r\sin(\alpha + \theta)$. Jusqu'à quel angle l'armoire passe-t-elle ?`,
        steps: [
          { tag: 'r = longueur de la diagonale', text: R`$r = \sqrt{2{,}5^2 + 1{,}5^2}$ $= \sqrt{8{,}5}$ $\approx 2{,}9155$` },
          { tag: 'θ = angle entre la diagonale et le grand côté', text: R`$\tan\theta = \dfrac{1{,}5}{2{,}5}$ $= 0{,}6$, donc $\theta \approx 0{,}5404$ (environ $30{,}96^\circ$)` },
          { tag: 'la hauteur est celle du coin opposé', text: R`$h(\alpha) = r\sin(\alpha + \theta)$` },
          { tag: 'condition : h(α) ≤ 2,2', text: R`$\sin(\alpha + \theta) \leq \dfrac{2{,}2}{r} \approx 0{,}7546$` },
          { tag: 'α + θ est entre 0,54 et 2,11 : seul le début convient', text: R`$\alpha + \theta \leq \arcsin(0{,}7546) \approx 0{,}8549$, donc $\alpha \leq 0{,}3146$` },
        ],
        result: { tag: 'angle maximum', text: R`L'armoire passe si $\alpha \leq 0{,}3146$ rad, soit environ $18^\circ$.` },
      },
      { kind: 'subheading', text: 'La méthode générale' },
      {
        kind: 'para',
        text: R`L'idée de l'armoire marche toujours. Une somme $a\cos x + b\sin x$ s'écrit comme un seul sinus. Place le point $(b\,;a)$ dans un repère. Sa distance à l'origine est $r = \sqrt{a^2 + b^2}$. L'angle $\theta$ est l'angle de ce point, mesuré depuis l'axe horizontal.`,
      },
      {
        kind: 'definition',
        label: 'Écrire a cos x + b sin x avec un seul sinus',
        items: [
          R`Soit $a$ et $b$ deux réels non nuls, et $r = \sqrt{a^2 + b^2}$. On choisit $\theta$ tel que $\cos\theta = \dfrac{b}{r}$ et $\sin\theta = \dfrac{a}{r}$.`,
          R`Alors $a\cos x + b\sin x = r\sin(x + \theta)$ pour tout réel $x$. On a aussi $\tan\theta = \dfrac{a}{b}$.`,
          R`L'équation $a\cos x + b\sin x = c$ équivaut à $\sin(x + \theta) = \dfrac{c}{r}$. Elle a des solutions seulement si $c^2 \leq a^2 + b^2$.`,
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — a cos x + b sin x = r sin(x + θ)',
        blocks: [
          {
            kind: 'para',
            text: R`**Étape 1 — l'angle θ existe.** $\left(\dfrac{b}{r}\right)^2 + \left(\dfrac{a}{r}\right)^2 = \dfrac{b^2 + a^2}{r^2}$ $= 1$. Le point $\left(\dfrac{b}{r}\,;\dfrac{a}{r}\right)$ est donc sur le cercle trigonométrique. C'est le point image d'un angle $\theta$.`,
          },
          {
            kind: 'para',
            text: R`**Étape 2 — développer.** Par la formule d'addition, $r\sin(x + \theta) = r\sin x\cos\theta + r\cos x\sin\theta$.`,
          },
          {
            kind: 'para',
            text: R`Or $r\cos\theta = b$ et $r\sin\theta = a$. Donc $r\sin(x + \theta) = b\sin x + a\cos x$.`,
          },
          {
            kind: 'para',
            text: R`**Étape 3 — la condition.** $\sin(x + \theta) = \dfrac{c}{r}$ a des solutions seulement si $\left|\dfrac{c}{r}\right| \leq 1$. Autrement dit, $c^2 \leq r^2 = a^2 + b^2$.`,
          },
        ],
      },
      {
        kind: 'attention',
        label: 'Attention — tan θ ne suffit pas toujours',
        text: R`$\tan\theta = \dfrac{a}{b}$ donne deux angles possibles, opposés sur le cercle. Si $b > 0$, prends $\theta = \arctan\dfrac{a}{b}$. Si $b < 0$, ajoute $\pi$. En cas de doute, vérifie que $\cos\theta$ a le signe de $b$.`,
      },
      {
        kind: 'exemple',
        badge: 'cos x + √3 sin x = 1',
        formula: R`Résous $\cos x + \sqrt{3}\sin x = 1$ dans ℝ.`,
        steps: [
          { tag: 'a = 1, b = √3', text: R`$r = \sqrt{1 + 3} = 2$ ; $\tan\theta = \dfrac{1}{\sqrt{3}}$ et $b > 0$, donc $\theta = \dfrac{\pi}{6}$` },
          { tag: 'un seul sinus', text: R`$2\sin\left(x + \dfrac{\pi}{6}\right) = 1$, donc $\sin\left(x + \dfrac{\pi}{6}\right) = \dfrac{1}{2}$` },
          { tag: 'deux familles', text: R`$x + \dfrac{\pi}{6} = \dfrac{\pi}{6} + 2k\pi$ ou $x + \dfrac{\pi}{6} = \dfrac{5\pi}{6} + 2k\pi$` },
        ],
        result: { tag: 'ensemble des solutions', text: R`$S = \left\{2k\pi\,;\dfrac{2\pi}{3} + 2k\pi \mid k \in \mathbb{Z}\right\}$` },
      },
      {
        kind: 'exemple',
        badge: '2 sin x − 3 cos x = 3',
        formula: R`Résous $2\sin x - 3\cos x = 3$ dans ℝ.`,
        steps: [
          { tag: 'a = −3, b = 2', text: R`$r = \sqrt{9 + 4} = \sqrt{13}$ ; $c^2 = 9 \leq 13$ : il y a des solutions` },
          { tag: 'θ : cos θ > 0 et sin θ < 0', text: R`$b > 0$ : la touche arctan donne directement $\theta = \arctan\left(-\dfrac{3}{2}\right)$ $\approx -0{,}9828$` },
          { tag: 'un seul sinus', text: R`$\sin(x + \theta) = \dfrac{3}{\sqrt{13}}$ ; la touche arcsin donne $\arcsin\dfrac{3}{\sqrt{13}} \approx 0{,}9828$` },
          { tag: 'deux familles', text: R`$x + \theta \approx 0{,}9828 + 2k\pi$ ou $x + \theta \approx \pi - 0{,}9828 + 2k\pi$` },
        ],
        result: { tag: 'contrôle : 2 sin π − 3 cos π = 3', text: R`$x \approx 1{,}9656 + 2k\pi$ ou $x = \pi + 2k\pi$` },
      },
      {
        kind: 'exemple',
        badge: 'aucune solution : c² > a² + b²',
        formula: R`Résous $\sin x + 2\cos x = 3\sqrt{2}$.`,
        steps: [
          { tag: 'comparer c² et a² + b²', text: R`$c^2 = 18$ et $a^2 + b^2 = 4 + 1 = 5$` },
        ],
        result: { tag: '18 > 5', isEmpty: true, text: R`$S = \varnothing$ : $\sin x + 2\cos x$ ne dépasse jamais $\sqrt{5} \approx 2{,}24$.` },
      },
      {
        kind: 'atelier',
        tag: 'a-cos-b-sin-widget',
        label: 'Manipule toi-même : deux courbes, une seule sinusoïde',
        caption:
          'Règle a et b : les courbes de a cos x + b sin x et de r sin(x + θ) se superposent. ' +
          'Le point (b ; a) donne r et θ. ' +
          'Règle c : la droite y = c coupe la courbe aux solutions, sauf si |c| > r.',
      },
      {
        kind: 'para',
        text: R`**Pour t'entraîner.** $\sin x + \sqrt{3}\cos x = \sqrt{2}$ : $r = 2$, $\theta = \dfrac{\pi}{3}$, donc $x = -\dfrac{\pi}{12} + 2k\pi$ ou $x = \dfrac{5\pi}{12} + 2k\pi$. $2\sin x + 5\cos x = -3$ : $r = \sqrt{29}$, $\theta \approx 1{,}1903$, donc $x \approx -1{,}7812 + 2k\pi$ ou $x \approx 2{,}5422 + 2k\pi$.`,
      },
      {
        kind: 'application',
        titre: "Dans un circuit électrique, 4 V et 3 V font 5 V",
        text: R`Dans une prise, le courant change de sens sans arrêt. Il traverse une bobine puis une résistance, l'une après l'autre. La tension aux bornes de la résistance vaut $u_1 = 3\sin x$, en volts, où $x$ grandit avec le temps. Dans la bobine, la tension est décalée d'un quart de tour : $u_2 = 4\cos x$. La tension totale vaut $u = 4\cos x + 3\sin x$. Avec $r = \sqrt{4^2 + 3^2} = 5$, on l'écrit $u = 5\sin(x + \theta)$, avec $\tan\theta = \dfrac{4}{3}$, soit $\theta \approx 53^\circ$. Les maximums des deux tensions n'arrivent pas en même temps. La tension totale monte donc jusqu'à $5$ V, et pas jusqu'à $4 + 3 = 7$ V. Un électricien qui additionnerait les deux maximums se tromperait.`,
        domaines: ['Électricité', 'Physique'],
      },
      {
        kind: 'entrainement',
        title: 'a·cos x + b·sin x = c',
        generatorId: '56gen124',
        description: [
          'Calcule r et θ, écris l’équation r sin(x + θ) = c, puis donne les solutions. Décide d’abord s’il y a au moins une solution : c² ≤ a² + b² ?',
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 124. a·cos x + b·sin x = c »',
      },
    ],
  },
]

export const recapItemsEquations: string[] = [
  R`**Équations élémentaires** : $\sin x = \sin\alpha$ $\iff x$ $= \alpha + 2k\pi$ ou $x = \pi - \alpha + 2k\pi$ ; $\cos x = \cos\alpha$ $\iff x$ $= \pm\alpha + 2k\pi$ ; $\tan x = \tan\alpha$ $\iff x$ $= \alpha + k\pi$. Pour $\mathrm{trig}(ax + b) = c$, on divise **tout** par $a$, période comprise ; si $|c| > 1$, sin et cos n'ont aucune solution.`,
  R`**Avec une tangente** : chaque argument doit être différent de $\dfrac{\pi}{2} + k\pi$ ; on vérifie les valeurs trouvées.`,
  R`**Avec une formule** : produit nul (jamais de division par un facteur) ; second degré en $t = \cos x$ ou $\sin x$ (on rejette $|t| > 1$). Équation homogène : on vérifie $\cos x \neq 0$, puis on pose $t = \tan x$.`,
  R`**Équation** $a\cos x + b\sin x = c$ : $r = \sqrt{a^2 + b^2}$, $\cos\theta = \dfrac{b}{r}$, $\sin\theta = \dfrac{a}{r}$, puis $\sin(x + \theta) = \dfrac{c}{r}$ ; des solutions seulement si $c^2 \leq a^2 + b^2$.`,
]

export const formulaireGroupesEquations: FormulaireGroupe[] = [
  {
    title: 'Équations élémentaires',
    formulas: [
      { text: R`$\sin x = \sin\alpha$ $\iff x$ $= \alpha + 2k\pi$ ou $x = \pi - \alpha + 2k\pi$` },
      { text: R`$\cos x = \cos\alpha$ $\iff x$ $= \alpha + 2k\pi$ ou $x = -\alpha + 2k\pi$` },
      { text: R`$\tan x = \tan\alpha$ $\iff x$ $= \alpha + k\pi$`, condition: R`$x \neq \dfrac{\pi}{2} + k\pi$` },
      { text: R`$\sin\theta = \cos\left(\dfrac{\pi}{2} - \theta\right)$ ; $-\tan\theta = \tan(-\theta)$` },
    ],
  },
  {
    title: 'Équations avec formules',
    formulas: [
      { text: R`$\sin^2 x + \cos^2 x = 1$`, condition: R`on pose $t = \cos x$ ou $\sin x$ ; on rejette $|t| > 1$` },
      { text: R`homogène : diviser par $\cos^n x$, $t = \tan x$`, condition: R`après avoir vérifié $\cos x \neq 0$` },
      { text: R`$a\cos x + b\sin x = r\sin(x + \theta)$` },
      { text: R`$r = \sqrt{a^2 + b^2}$ ; $\cos\theta = \dfrac{b}{r}$, $\sin\theta = \dfrac{a}{r}$`, condition: R`des solutions seulement si $c^2 \leq a^2 + b^2$` },
    ],
  },
]
