import type { ChapterSection, FormulaireGroupe, IllustrationSpec } from '../../../types'
import { figure3D, aretesPave, pave, sommetsPave, add, mul, type V3 } from './figures'

/**
 * 5e (6h) — Géométrie vectorielle du plan et de l'espace, partie D « Al Kashi et applications » (points 16 et 17).
 * Manuel : exploration 10 p. 337, synthèse 9 p. 346, exercices 13, 25, 26 b, 27, 32 a, 33 et 34 a p. 350–358
 * (reformulés). Les exercices 34 b–d et 35 (Atomium) sont traités sans vecteurs dans « Orthogonalité dans l'espace » :
 * renvoi par lien nommé. Base : 4e « Calcul vectoriel », points « orthogonalité » (Pythagore généralisé) et
 * « applications » (résultante, équilibre de trois forces), ici en trois dimensions. Cartes : 56gen149,
 * 56gen151 (point 16).
 */

const R = String.raw

// ─────────────────────────────── figures ───────────────────────────────

/** Triangle ABC, côtés a, b, c et angle en A. */
const figAlKashi: IllustrationSpec = {
  kind: 'vectorPlane',
  xMin: -0.5, xMax: 6, yMin: -0.6, yMax: 5.494,
  showAxes: false,
  vectors: [
    { from: { x: 0, y: 0 }, to: { x: 5, y: 0.6 }, tone: 'accent' },
    { from: { x: 0, y: 0 }, to: { x: 2, y: 4 }, tone: 'good' },
    { from: { x: 5, y: 0.6 }, to: { x: 2, y: 4 }, tone: 'bad' },
  ],
  points: [
    { x: 0, y: 0, label: 'A', tone: 'ink', labelPos: 'left' },
    { x: 5, y: 0.6, label: 'B', tone: 'ink', labelPos: 'right' },
    { x: 2, y: 4, label: 'C', tone: 'ink', labelPos: 'above' },
    { x: 2.6, y: 0.3, label: 'c', tone: 'accent', node: false, labelPos: 'below' },
    { x: 0.9, y: 2.2, label: 'b', tone: 'good', node: false, labelPos: 'left' },
    { x: 3.7, y: 2.4, label: 'a', tone: 'bad', node: false, labelPos: 'right' },
  ],
  angleArcs: [{ cx: 0, cy: 0, fromDeg: 6.8, toDeg: 63.4, radiusPx: 30, label: 'Â', tone: 'good' }],
  caption: R`$\vec{BC} = \vec{AC} - \vec{AB}$ : le côté $a$ fait face à l'angle $\widehat{A}$, entre les côtés $b$ et $c$`,
}

/** Équilibre de trois forces dans l'espace. */
const O: V3 = [0, 0, 0]
const F1: V3 = [0, 0, -1.5]
const F2: V3 = [0.4, 0.6, 0.8]
const F3: V3 = mul(-1, add(F1, F2))
const figEquilibre = figure3D({
  segments: [
    { de: O, a: F1, ton: 'bad', fleche: true },
    { de: O, a: F2, ton: 'good', fleche: true },
    { de: O, a: F3, ton: 'accent', fleche: true },
    { de: O, a: add(F1, F2), ton: 'faint', pointille: true, fleche: true },
  ],
  points: [{ p: O, nom: 'L', dx: 8, dy: 4 }],
  etiquettes: [
    { p: F1, texte: 'F₁', ton: 'bad', dx: 6, dy: 4 },
    { p: F2, texte: 'F₂', ton: 'good', dx: 6, dy: 0 },
    { p: F3, texte: 'F₃', ton: 'accent', dx: -22, dy: -2 },
    { p: add(F1, F2), texte: 'F₁ + F₂', dx: 6, dy: 8 },
  ],
  caption: R`à l'équilibre, $\vec{F_3}$ est l'opposée de $\vec{F_1} + \vec{F_2}$ (en pointillés)`,
})

/** Angle inscrit dans un demi-cercle : APB est droit. */
const angP = (125 * Math.PI) / 180
const PX = 2 * Math.cos(angP)
const PY = 2 * Math.sin(angP)
const figDemiCercle: IllustrationSpec = {
  kind: 'vectorPlane',
  xMin: -2.6, xMax: 2.6, yMin: -2.4375, yMax: 2.4375,
  showAxes: false,
  circle: { cx: 0, cy: 0, r: 2, tone: 'faint' },
  vectors: [
    { from: { x: -2, y: 0 }, to: { x: 2, y: 0 }, tone: 'faint', arrow: false },
    { from: { x: 0, y: 0 }, to: { x: 2, y: 0 }, tone: 'accent' },
    { from: { x: 0, y: 0 }, to: { x: PX, y: PY }, tone: 'good' },
    { from: { x: -2, y: 0 }, to: { x: PX, y: PY }, tone: 'ink', arrow: false },
    { from: { x: 2, y: 0 }, to: { x: PX, y: PY }, tone: 'ink', arrow: false },
  ],
  points: [
    { x: 0, y: 0, label: 'O', tone: 'ink', labelPos: 'below' },
    { x: 2, y: 0, label: 'A', tone: 'ink', labelPos: 'right' },
    { x: -2, y: 0, label: 'B', tone: 'ink', labelPos: 'left' },
    { x: PX, y: PY, label: 'P', tone: 'ink', labelPos: 'above' },
    { x: 1.1, y: 0, vectorLabel: [{ text: 'u', vector: true }], tone: 'accent', node: false, labelPos: 'below' },
    { x: -0.4, y: 0.9, vectorLabel: [{ text: 'v', vector: true }], tone: 'good', node: false, labelPos: 'right' },
  ],
  rightAngleMarkers: [{ vertex: { x: PX, y: PY }, arm1: { x: -2, y: 0 }, arm2: { x: 2, y: 0 } }],
  caption: R`$\vec{OA} = \vec{u}$, $\vec{OB} = -\vec{u}$ et $\vec{OP} = \vec{v}$, avec $\|\vec{u}\| = \|\vec{v}\|$ : l'angle $\widehat{APB}$ est droit`,
}

/** Cube d'arête 4 : EJ perpendiculaire au plan (HFI). */
const C4 = pave(4, 4, 4)
const I4: V3 = [3, 0, 0]
const J4: V3 = [4, 4, 3]
const figCubeEJ = figure3D({
  plans: [{ pts: [C4.H, C4.F, I4] }],
  segments: [
    ...aretesPave(C4),
    { de: C4.H, a: C4.F, ton: 'good' }, { de: C4.F, a: I4, ton: 'good' }, { de: I4, a: C4.H, ton: 'good' },
    { de: C4.E, a: J4, ton: 'accent', cache: true },
  ],
  points: [
    ...sommetsPave(C4),
    { p: I4, nom: 'I', ton: 'good', dx: -4, dy: 16 },
    { p: J4, nom: 'J', ton: 'accent', dx: 7, dy: 4 },
  ],
  caption: R`le cube d'arête $4$ : $I$ sur $[AB]$ à $1$ de $B$, $J$ sur $[GC]$ à $1$ de $G$. La droite $(EJ)$ perce le plan $(HFI)$ à angle droit`,
})

// ─────────────────────────────── points 16 et 17 ───────────────────────────────

export const sectionsApplications: ChapterSection[] = [
  {
    id: 'al-kashi',
    number: 16,
    title: 'Le théorème d\'Al Kashi par le produit scalaire',
    kicker: 'a² = b² + c² − 2bc·cos Â — et la force totale de deux forces',
    titreCourt: 'Théorème d\'Al Kashi',
    partie: 'Al Kashi et applications',
    essentiel: [
      R`**Théorème d'Al Kashi** : dans un triangle $ABC$, $a^2 = b^2 + c^2 - 2bc\cos\widehat{A}$. On le démontre en élevant au carré scalaire $\vec{BC} = \vec{AC} - \vec{AB}$.`,
      R`Deux forces qui font un angle $\theta$ s'additionnent en une force de norme $R$ avec $R^2 = F_1^2 + F_2^2 + 2F_1F_2\cos\theta$. À l'équilibre, $\vec{F_3} = -(\vec{F_1} + \vec{F_2})$.`,
    ],
    enTroisPhrases: [
      R`Le théorème d'Al Kashi relie les trois côtés d'un triangle et un de ses angles.`,
      R`Il dit $a^2 = b^2 + c^2 - 2bc\cos\widehat{A}$ ; avec un angle droit, on retrouve Pythagore.`,
      R`On le démontre avec le carré scalaire de $\vec{BC} = \vec{AC} - \vec{AB}$.`,
    ],
    cartes: [
      { question: R`Énonce le théorème d'Al Kashi pour le côté $a$.`, reponse: R`$a^2 = b^2 + c^2 - 2bc\cos\widehat{A}$.` },
      { question: R`Que devient Al Kashi si $\widehat{A} = 90^\circ$ ?`, reponse: R`Le théorème de Pythagore : $a^2 = b^2 + c^2$.` },
      { question: R`Deux forces de $50$ N et $30$ N font un angle de $60^\circ$. Norme de leur somme ?`, reponse: R`$R^2 = 2\,500 + 900 + 1\,500 = 4\,900$, donc $R = 70$ N.` },
    ],
    utilise: [
      { cible: '5e-6h/fonctions-trigonometriques#sinus-cosinus', poids: 'utile', rappel: R`$\cos(180^\circ - \theta) = -\cos\theta$ : deux angles supplémentaires ont des cosinus opposés.` },
    ],
    blocks: [
      {
        kind: 'rappel',
        label: 'Ce que tu sais déjà (4e)',
        items: [
          R`En 4e, tu as utilisé la loi des cosinus, ou théorème d'Al Kashi, pour résoudre n'importe quel triangle ([[4e/cercle-trigonometrique-triangles#loi-cosinus]]). Le produit scalaire en donne une démonstration très courte.`,
        ],
      },
      {
        kind: 'definition',
        label: 'Théorème d\'Al Kashi',
        items: [
          R`Dans un triangle $ABC$, avec $a = |BC|$, $b = |AC|$ et $c = |AB|$ : $a^2 = b^2 + c^2 - 2bc\cos\widehat{A}$.`,
          R`De même, $b^2 = a^2 + c^2 - 2ac\cos\widehat{B}$ et $c^2 = a^2 + b^2 - 2ab\cos\widehat{C}$.`,
        ],
      },
      { kind: 'illustration', illustration: figAlKashi },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — le théorème d\'Al Kashi',
        blocks: [
          {
            kind: 'para',
            text: R`Par la relation de Chasles, $\vec{BC} = \vec{BA} + \vec{AC} = \vec{AC} - \vec{AB}$.`,
          },
          {
            kind: 'para',
            text: R`Élève les deux côtés au carré scalaire : $\vec{BC}^{\,2} = (\vec{AC} - \vec{AB})^2$ $= \vec{AC}^{\,2} - 2\,\vec{AB} \cdot \vec{AC} + \vec{AB}^{\,2}$.`,
          },
          {
            kind: 'para',
            text: R`Un carré scalaire est le carré d'une norme : $\vec{BC}^{\,2} = a^2$, $\vec{AC}^{\,2} = b^2$ et $\vec{AB}^{\,2} = c^2$. Et par définition, $\vec{AB} \cdot \vec{AC} = c \cdot b \cdot \cos\widehat{A}$.`,
          },
          {
            kind: 'para',
            text: R`D'où $a^2 = b^2 + c^2 - 2bc\cos\widehat{A}$. Si $\widehat{A} = 90^\circ$, $\cos\widehat{A} = 0$ et on retrouve Pythagore : Al Kashi est un « Pythagore généralisé ».`,
          },
        ],
      },
      {
        kind: 'historique',
        titre: 'Al-Kashi, astronome à Samarcande',
        text: R`Jamshid al-Kashi (vers 1380–1429) travaillait à l'observatoire de Samarcande, dans l'actuel Ouzbékistan. Il a calculé le nombre $\pi$ avec seize chiffres exacts, un record qui a tenu presque deux siècles. Il a aussi rédigé de grandes tables de trigonométrie pour l'astronomie. C'est en son honneur que la loi des cosinus porte son nom dans les pays francophones. Le produit scalaire, lui, n'apparaît qu'au 19e siècle.`,
      },
      {
        kind: 'exemple',
        badge: 'un triangle donné par ses sommets',
        formula: R`$A(1\,;0\,;2)$, $B(3\,;2\,;1)$ et $C(0\,;3\,;4)$. Vérifie le théorème d'Al Kashi pour le côté $[BC]$.`,
        steps: [
          { tag: 'côtés', text: R`$c = |AB| = 3$, $b = |AC| = \sqrt{14}$, $a = |BC| = \sqrt{19}$` },
          { tag: 'produit scalaire', text: R`$\vec{AB} \cdot \vec{AC} = -2 + 6 - 2 = 2$, autrement dit $bc\cos\widehat{A} = 2$` },
          { tag: 'Al Kashi', text: R`$b^2 + c^2 - 2bc\cos\widehat{A} = 14 + 9 - 2 \cdot 2$ $= 19$` },
        ],
        result: { tag: 'résultat', text: R`on retrouve bien $a^2 = 19$ : le calcul des côtés et celui de l'angle sont cohérents` },
      },
      { kind: 'subheading', text: 'La force totale de deux forces' },
      {
        kind: 'para',
        text: R`Deux forces $\vec{F_1}$ et $\vec{F_2}$, de normes $F_1$ et $F_2$, s'exercent sur un même objet et font un angle $\theta$. Leur somme est la **résultante** : la force totale, diagonale du parallélogramme construit sur les deux forces. Sa norme vient d'un carré scalaire.`,
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — la norme de la somme de deux forces',
        blocks: [
          {
            kind: 'para',
            text: R`$R^2 = \|\vec{F_1} + \vec{F_2}\|^2$ $= F_1^2 + 2\,\vec{F_1} \cdot \vec{F_2} + F_2^2$ $= F_1^2 + F_2^2 + 2F_1F_2\cos\theta$.`,
          },
          {
            kind: 'para',
            text: R`En 4e, tu avais obtenu cette formule avec Al Kashi et l'angle $180^\circ - \theta$ du parallélogramme ([[4e/calcul-vectoriel#applications]]). Le produit scalaire y arrive en une ligne, et sans figure.`,
          },
        ],
      },
      {
        kind: 'exemple',
        badge: 'force totale de deux forces',
        formula: R`Deux forces de $50$ N et de $30$ N s'exercent sur un même objet et font un angle de $60^\circ$. Calcule la norme de leur somme.`,
        steps: [
          { tag: 'carré scalaire', text: R`$R^2$ $= 50^2 + 30^2 + 2 \cdot 50 \cdot 30 \cdot \cos 60^\circ$ $= 2\,500 + 900 + 1\,500$ $= 4\,900$` },
        ],
        result: { tag: 'résultat', text: R`$R = 70$ N` },
      },
      {
        kind: 'atelier',
        tag: 'resultante-vecteurs-widget',
        label: 'Manipule toi-même : la somme de deux forces',
        caption:
          'Fais varier les deux forces et l\'angle θ entre elles. La force totale se recalcule en direct, par Al Kashi et par les composantes. ' +
          'Le produit scalaire explique le « + » de la formule : R² = F₁² + F₂² + 2·F₁·F₂·cos θ.',
      },
      {
        kind: 'exemple',
        badge: 'équilibre de trois forces dans l\'espace',
        formula: R`Un lustre $L$ est immobile. Son poids est $\vec{F_1}\begin{pmatrix} 0 \\ 0 \\ -150 \end{pmatrix}$, un premier câble tire avec $\vec{F_2}\begin{pmatrix} -60 \\ 40 \\ 80 \end{pmatrix}$, en newtons. Trouve la force $\vec{F_3}$ du second câble et son intensité.`,
        steps: [
          { tag: 'condition d\'équilibre', text: R`$\vec{F_1} + \vec{F_2} + \vec{F_3} = \vec{0}$, donc $\vec{F_3} = -(\vec{F_1} + \vec{F_2})$` },
          { tag: 'composantes', text: R`$\vec{F_1} + \vec{F_2}\begin{pmatrix} -60 \\ 40 \\ -70 \end{pmatrix}$, donc $\vec{F_3}\begin{pmatrix} 60 \\ -40 \\ 70 \end{pmatrix}$` },
          { tag: 'intensité', text: R`$\|\vec{F_3}\| = \sqrt{3\,600 + 1\,600 + 4\,900}$ $= \sqrt{10\,100}$ $\approx 100{,}5$ N` },
        ],
        result: { tag: 'résultat', text: R`$\vec{F_3}\begin{pmatrix} 60 \\ -40 \\ 70 \end{pmatrix}$, d'intensité environ $100{,}5$ N` },
        illustration: figEquilibre,
      },
      {
        kind: 'entrainement',
        title: "Théorème d'Al Kashi",
        generatorId: '56gen149',
        description: ["Calcule un côté ou un angle d'un triangle avec le théorème d'Al Kashi, ou l'intensité de la force totale de deux forces."],
        chantier: '5e-6h',
        whereLabel: "5e (6h) → « 149. Théorème d'Al Kashi »",
      },
      {
        kind: 'entrainement',
        title: "Équilibre de forces dans l'espace",
        generatorId: '56gen151',
        description: ["Trouve la force qui équilibre deux autres forces dans l'espace (lustre, anneau) : ses composantes, puis son intensité."],
        chantier: '5e-6h',
        whereLabel: "5e (6h) → « 151. Équilibre de forces dans l'espace »",
      },
    ],
  },

  {
    id: 'applications-geometriques',
    number: 17,
    title: 'Démontrer avec le produit scalaire',
    kicker: 'médiane, angle droit et cercle, hauteurs, cos(a − b), orthogonalité dans un cube',
    titreCourt: 'Démontrer en géométrie',
    partie: 'Al Kashi et applications',
    essentiel: [
      R`Pour montrer un angle droit, on montre qu'un produit scalaire est nul. On exprime les vecteurs avec quelques vecteurs bien choisis, puis on développe.`,
      R`L'ensemble des points $M$ tels que $\vec{MA} \cdot \vec{MB} = 0$ est le cercle de diamètre $[AB]$ dans le plan, la sphère de diamètre $[AB]$ dans l'espace.`,
    ],
    enTroisPhrases: [
      R`Le produit scalaire sert à démontrer des propriétés de géométrie.`,
      R`Pour un angle droit, on montre qu'un produit scalaire vaut $0$, en développant.`,
      R`On choisit d'abord quelques vecteurs de base, puis on exprime tous les autres avec eux.`,
    ],
    cartes: [
      { question: R`Quel est l'ensemble des points $M$ du plan tels que $\vec{MA} \cdot \vec{MB} = 0$ ?`, reponse: R`Le cercle de diamètre $[AB]$.` },
      { question: R`Et dans l'espace ?`, reponse: R`La sphère de diamètre $[AB]$.` },
      { question: R`Comment le produit scalaire donne-t-il $\cos(a - b)$ ?`, reponse: R`Avec $\vec{OA}\begin{pmatrix} \cos a \\ \sin a \end{pmatrix}$ et $\vec{OB}\begin{pmatrix} \cos b \\ \sin b \end{pmatrix}$ : $\cos(a - b) = \cos a\cos b + \sin a\sin b$.` },
    ],
    utilise: [
      { cible: '5e-6h/equations-inequations-trigonometriques#formules-addition', poids: 'utile', rappel: R`$\cos(a - b) = \cos a\cos b + \sin a\sin b$.` },
      { cible: '5e-6h/orthogonalite-espace#droite-perpendiculaire-plan', poids: 'utile', rappel: R`Une droite orthogonale à deux droites sécantes d'un plan est perpendiculaire à ce plan.` },
    ],
    blocks: [
      {
        kind: 'methode',
        label: 'Démontrer avec le produit scalaire',
        items: [
          R`Traduire : un angle droit, des droites perpendiculaires ou orthogonales deviennent un produit scalaire nul. Une longueur devient un carré scalaire.`,
          R`Choisir deux ou trois vecteurs de base, issus d'un même point de la figure.`,
          R`Exprimer les autres vecteurs avec eux, grâce à la relation de Chasles.`,
          R`Développer avec les propriétés du produit scalaire, puis conclure.`,
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — le théorème de la médiane',
        blocks: [
          {
            kind: 'para',
            text: R`Dans un triangle $ABC$, $M$ est le milieu de $[BC]$. Prends comme vecteurs de base $\vec{AM}$ et $\vec{MB}$. Comme $\vec{MC} = -\vec{MB}$ : $\vec{AB} = \vec{AM} + \vec{MB}$ et $\vec{AC} = \vec{AM} - \vec{MB}$.`,
          },
          {
            kind: 'para',
            text: R`**Produit** : $\vec{AB} \cdot \vec{AC} = \vec{AM}^{\,2} - \vec{MB}^{\,2}$ $= |AM|^2 - \dfrac{|BC|^2}{4}$, car $|MB| = \dfrac{|BC|}{2}$.`,
          },
          {
            kind: 'para',
            text: R`**Somme des carrés** : $\vec{AB}^{\,2} + \vec{AC}^{\,2} = 2\,\vec{AM}^{\,2} + 2\,\vec{MB}^{\,2}$, car les produits croisés s'annulent. Donc $|AB|^2 + |AC|^2 = 2|AM|^2 + \dfrac{|BC|^2}{2}$ : c'est le **théorème de la médiane**.`,
          },
          {
            kind: 'para',
            text: R`**Différence des carrés** : $|AB|^2 - |AC|^2$ $= (\vec{AB} - \vec{AC}) \cdot (\vec{AB} + \vec{AC})$ $= \vec{CB} \cdot 2\vec{AM}$ $= 2\,\vec{MA} \cdot \vec{BC}$.`,
          },
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — un angle inscrit dans un demi-cercle est droit',
        blocks: [
          {
            kind: 'para',
            text: R`$A$ et $B$ sont deux points diamétralement opposés d'un cercle de centre $O$, et $P$ un autre point du cercle. Note $\vec{u} = \vec{OA}$ et $\vec{v} = \vec{OP}$. Alors $\vec{OB} = -\vec{u}$, et $\|\vec{u}\| = \|\vec{v}\|$, le rayon.`,
          },
          { kind: 'illustration', illustration: figDemiCercle },
          {
            kind: 'para',
            text: R`$\vec{AP} = \vec{v} - \vec{u}$ et $\vec{BP} = \vec{v} + \vec{u}$. Donc $\vec{AP} \cdot \vec{BP} = (\vec{v} - \vec{u}) \cdot (\vec{v} + \vec{u})$ $= \|\vec{v}\|^2 - \|\vec{u}\|^2$ $= 0$.`,
          },
          {
            kind: 'para',
            text: R`L'angle $\widehat{APB}$ est droit. Autrement dit, un triangle inscrit dans un cercle dont un côté est un diamètre est rectangle.`,
          },
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — les points M tels que MA · MB = 0',
        blocks: [
          {
            kind: 'para',
            text: R`$A$ et $B$ sont deux points distincts, $I$ le milieu de $[AB]$. Insère $I$ : $\vec{MA} = \vec{MI} + \vec{IA}$ et $\vec{MB} = \vec{MI} + \vec{IB} = \vec{MI} - \vec{IA}$.`,
          },
          {
            kind: 'para',
            text: R`Donc $\vec{MA} \cdot \vec{MB} = \vec{MI}^{\,2} - \vec{IA}^{\,2}$ $= |MI|^2 - |IA|^2$. Ce produit est nul exactement quand $|MI| = |IA|$.`,
          },
          {
            kind: 'para',
            text: R`Dans le plan, les points $M$ cherchés forment le cercle de centre $I$ et de rayon $|IA|$ : le cercle de diamètre $[AB]$. Dans l'espace, ils forment la sphère de diamètre $[AB]$.`,
          },
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — les trois hauteurs d\'un triangle se coupent en un point',
        blocks: [
          {
            kind: 'para',
            text: R`Dans un triangle $ABC$, les hauteurs issues de $B$ et de $C$ se coupent en un point $H$. Comme $(BH) \perp (AC)$ : $(\vec{AH} - \vec{AB}) \cdot \vec{AC} = 0$, donc $\vec{AH} \cdot \vec{AC} = \vec{AB} \cdot \vec{AC}$.`,
          },
          {
            kind: 'para',
            text: R`Comme $(CH) \perp (AB)$ : $(\vec{AH} - \vec{AC}) \cdot \vec{AB} = 0$, donc $\vec{AH} \cdot \vec{AB} = \vec{AC} \cdot \vec{AB}$.`,
          },
          {
            kind: 'para',
            text: R`Alors $\vec{AH} \cdot \vec{BC} = \vec{AH} \cdot (\vec{AC} - \vec{AB})$ $= \vec{AB} \cdot \vec{AC} - \vec{AC} \cdot \vec{AB}$ $= 0$. Donc $(AH)$ est perpendiculaire à $(BC)$ : c'est la troisième hauteur. Les trois hauteurs passent par $H$.`,
          },
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — la formule de cos(a − b)',
        blocks: [
          {
            kind: 'para',
            text: R`Sur le cercle trigonométrique, place les points $A$ et $B$ associés aux angles $a$ et $b$ : $\vec{OA}\begin{pmatrix} \cos a \\ \sin a \end{pmatrix}$ et $\vec{OB}\begin{pmatrix} \cos b \\ \sin b \end{pmatrix}$. Ces deux vecteurs ont pour norme $1$.`,
          },
          {
            kind: 'para',
            text: R`Avec les composantes : $\vec{OA} \cdot \vec{OB} = \cos a\cos b + \sin a\sin b$. Avec la définition : $\vec{OA} \cdot \vec{OB} = 1 \cdot 1 \cdot \cos(a - b)$, car $a - b$ mesure l'angle entre les deux vecteurs, au signe et aux tours près. Le cosinus ne change ni avec le signe ni avec les tours.`,
          },
          {
            kind: 'para',
            text: R`D'où $\cos(a - b) = \cos a\cos b + \sin a\sin b$. Tu retrouves une formule démontrée autrement dans [[5e-6h/equations-inequations-trigonometriques#formules-addition]].`,
          },
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — une droite perpendiculaire à un plan, dans un cube',
        blocks: [
          {
            kind: 'para',
            text: R`Un cube $ABCDEFGH$ a des arêtes de $4$ cm. $I$ est sur $[AB]$ à $1$ cm de $B$, et $J$ sur $[GC]$ à $1$ cm de $G$. On veut montrer que $(EJ)$ est perpendiculaire au plan $(HFI)$.`,
          },
          { kind: 'illustration', illustration: figCubeEJ },
          {
            kind: 'para',
            text: R`Place le cube dans un repère orthonormé : $A(0\,;0\,;0)$, $B(4\,;0\,;0)$, $D(0\,;4\,;0)$ et $E(0\,;0\,;4)$. Alors $F(4\,;0\,;4)$, $H(0\,;4\,;4)$, $I(3\,;0\,;0)$ et $J(4\,;4\,;3)$.`,
          },
          {
            kind: 'para',
            text: R`$\vec{EJ}\begin{pmatrix} 4 \\ 4 \\ -1 \end{pmatrix}$, $\vec{HF}\begin{pmatrix} 4 \\ -4 \\ 0 \end{pmatrix}$ et $\vec{HI}\begin{pmatrix} 3 \\ -4 \\ -4 \end{pmatrix}$. Donc $\vec{EJ} \cdot \vec{HF} = 16 - 16 + 0 = 0$ et $\vec{EJ} \cdot \vec{HI} = 12 - 16 + 4 = 0$.`,
          },
          {
            kind: 'para',
            text: R`$(EJ)$ est orthogonale à $(HF)$ et à $(HI)$, deux droites sécantes du plan $(HFI)$. Elle est donc perpendiculaire à ce plan.`,
          },
        ],
      },
      {
        kind: 'rappel',
        label: 'Sans vecteurs : le chapitre sur l\'orthogonalité',
        items: [
          R`D'autres démonstrations de ce genre se font sans repère, avec des droites et des plans perpendiculaires. La diagonale d'un cube perpendiculaire au plan de trois sommets voisins, le tétraèdre $MNPQ$ aux faces isocèles : [[5e-6h/orthogonalite-espace#critere-droites-orthogonales]]. La pyramide régulière : [[5e-6h/orthogonalite-espace#droite-perpendiculaire-plan]]. L'Atomium : [[5e-6h/orthogonalite-espace#plan-mediateur]].`,
          R`Avec les vecteurs, la diagonale se traite en deux lignes. Dans un cube d'arête $a$, $\vec{AG}\begin{pmatrix} a \\ a \\ a \end{pmatrix}$, $\vec{BD}\begin{pmatrix} -a \\ a \\ 0 \end{pmatrix}$ et $\vec{BE}\begin{pmatrix} -a \\ 0 \\ a \end{pmatrix}$ : les deux produits scalaires valent $0$, donc $(AG) \perp (BDE)$.`,
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Pour aller plus loin — un vecteur qui ne dépend pas du point M',
        blocks: [
          {
            kind: 'para',
            text: R`On donne quatre points $A$, $B$, $C$, $D$, et un point $M$, n'importe lequel. Soit $\vec{v} = 4\vec{MA} + 3\vec{MB} - 5\vec{MC} - 2\vec{MD}$. Montrons que $\vec{v}$ ne dépend pas de $M$.`,
          },
          {
            kind: 'para',
            text: R`Fixe un point $O$ et insère-le partout : $\vec{MA} = \vec{MO} + \vec{OA}$, et de même pour les autres. On obtient $\vec{v} = (4 + 3 - 5 - 2)\vec{MO}$ $+ 4\vec{OA} + 3\vec{OB} - 5\vec{OC} - 2\vec{OD}$.`,
          },
          {
            kind: 'para',
            text: R`La somme des coefficients vaut $0$ : le terme en $\vec{MO}$ disparaît. Il reste un vecteur qui ne dépend que de $O$, $A$, $B$, $C$ et $D$, et pas de $M$.`,
          },
        ],
      },
      {
        kind: 'entrainement',
        title: 'Détective d’erreurs : géométrie vectorielle',
        generatorId: '56gen180',
        description: [
          'La résolution d’un élève contient une seule ligne fausse. Trouve-la, nomme l’erreur, puis corrige la fin de la résolution. L’erreur peut être un vecteur calculé « origine moins extrémité », une cote oubliée ou un test fait sur deux composantes seulement. Ce peut être aussi le sinus dans le travail d’une force, ou un angle en B calculé avec le mauvais vecteur. Ou encore une orthogonalité testée comme une colinéarité, ou un signe faux dans Al Kashi.',
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 180. Détective d’erreurs : géométrie vectorielle »',
      },
    ],
  },
]

export const recapItemsApplications: string[] = [
  R`Al Kashi — $a^2 = b^2 + c^2 - 2bc\cos\widehat{A}$, carré scalaire de $\vec{BC} = \vec{AC} - \vec{AB}$. Deux forces : $R^2 = F_1^2 + F_2^2 + 2F_1F_2\cos\theta$ ; équilibre : $\vec{F_3} = -(\vec{F_1} + \vec{F_2})$.`,
  R`Démontrer — un angle droit est un produit scalaire nul. $\vec{MA} \cdot \vec{MB} = 0$ donne le cercle (plan) ou la sphère (espace) de diamètre $[AB]$. Théorème de la médiane : $|AB|^2 + |AC|^2 = 2|AM|^2 + \dfrac{|BC|^2}{2}$.`,
]

export const formulaireGroupesApplications: FormulaireGroupe[] = [
  {
    title: 'Al Kashi et forces',
    formulas: [
      { text: R`$a^2 = b^2 + c^2 - 2bc\cos\widehat{A}$`, condition: 'théorème d\'Al Kashi' },
      { text: R`$R^2 = F_1^2 + F_2^2 + 2F_1F_2\cos\theta$`, condition: R`$\theta$ : angle entre les deux forces` },
      { text: R`$\vec{F_3} = -(\vec{F_1} + \vec{F_2})$`, condition: 'équilibre de trois forces' },
    ],
  },
  {
    title: 'Démontrer en géométrie',
    formulas: [
      { text: R`$\vec{MA} \cdot \vec{MB} = |MI|^2 - |IA|^2$`, condition: R`$I$ milieu de $[AB]$` },
      { text: R`$|AB|^2 + |AC|^2 = 2|AM|^2 + \dfrac{|BC|^2}{2}$`, condition: R`$M$ milieu de $[BC]$ (théorème de la médiane)` },
      { text: R`$\cos(a - b) = \cos a\cos b + \sin a\sin b$` },
    ],
  },
]

