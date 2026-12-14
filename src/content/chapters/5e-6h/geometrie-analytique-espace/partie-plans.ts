import type { ChapterSection, FormulaireGroupe } from '../../../types'
import { figure3D, add, mul, sub, R3, axesRepere, planDansBoite, aretesPolyedre, FACES_PAVE, type V3 } from './figures'

/**
 * 5e (6h) — Géométrie analytique de l'espace, partie B « Plans de l'espace » (points 4 à 7).
 * Manuel : explorations 3, 4, 5, 6 p. 363–366, synthèses 5 à 7 (11.2) p. 374–376, 12 à 15 (11.7 à 11.9) p. 381–386,
 * exercices 1 a–b, 2 c, 3, 10, 11 p. 405–410, exercice 30 p. 418 (reformulés, nombres recalculés).
 * Cartes (provisoires) : 56gen155 (point 4), 56gen156 (point 5), 56gen157 (point 6), 56gen158 (point 7).
 */

const R = String.raw

// ─────────────────────────────── figures ───────────────────────────────

/** Plan π par A, de vecteurs directeurs u et v, et P tel que AP = λu + μv. */
const pl = (s: number, t: number): V3 => [s, 0.55 * t, 0.7 * t]
const PA = pl(0.8, 0.7)
const PU: V3 = sub(pl(2, 0.7), PA)
const PV: V3 = sub(pl(0.8, 1.7), PA)
const PP = add(PA, add(mul(1.6, PU), mul(1.5, PV)))
const figPlanVectoriel = figure3D({
  plans: [{ pts: [pl(0, 0), pl(4.6, 0), pl(4.6, 3.4), pl(0, 3.4)] }],
  segments: [
    { de: PA, a: add(PA, PU), ton: 'good', fleche: true },
    { de: PA, a: add(PA, PV), ton: 'bad', fleche: true },
    { de: PA, a: add(PA, mul(1.6, PU)), ton: 'good', pointille: true },
    { de: add(PA, mul(1.6, PU)), a: PP, ton: 'bad', pointille: true },
    { de: PA, a: PP, ton: 'accent', fleche: true },
  ],
  points: [
    { p: PA, nom: 'A', dx: -16, dy: 6 },
    { p: PP, nom: 'P', ton: 'accent', dx: 7, dy: -4 },
  ],
  etiquettes: [
    { p: add(PA, mul(0.5, PU)), texte: 'u', ton: 'good', dx: -2, dy: 16 },
    { p: add(PA, mul(0.55, PV)), texte: 'v', ton: 'bad', dx: -16, dy: 2 },
    { p: add(PA, mul(1.6, PU)), texte: 'λu', ton: 'good', dx: 2, dy: 16 },
    { p: pl(4.3, 3.1), texte: 'π', ton: 'plan', dx: -6, dy: 4 },
  ],
  caption: R`le plan $\pi$ passe par $A$ et a pour vecteurs directeurs $\vec{u}$ et $\vec{v}$. On atteint chaque point $P$ de $\pi$ en avançant de $\lambda\vec{u}$ puis de $\mu\vec{v}$ : $\vec{AP} = \lambda\vec{u} + \mu\vec{v}$`,
})

/** Deux plans sécants le long d'une droite e. */
const figDeuxPlans = figure3D({
  plans: [
    { pts: [[0, 0, 0], [4, 0, 0], [4, 2.6, 0], [0, 2.6, 0]], style: 'ground' },
    { pts: [[0.4, 1.3, -1.4], [3.6, 1.3, -1.4], [3.6, 1.3, 1.6], [0.4, 1.3, 1.6]] },
  ],
  segments: [{ de: [-0.6, 1.3, 0], a: [4.6, 1.3, 0], ton: 'accent', cache: true }],
  etiquettes: [
    { p: [4.6, 1.3, 0], texte: 'e', ton: 'accent', dx: 6, dy: 4 },
    { p: [3.6, 1.3, 1.6], texte: 'π', ton: 'plan', dx: 6, dy: 4 },
    { p: [4, 2.6, 0], texte: "π'", dx: 6, dy: 4 },
  ],
  caption: R`deux plans sécants se coupent le long d'une droite $e$. Les coordonnées des points de $e$ vérifient les deux équations à la fois`,
})

/** Vecteur normal : n perpendiculaire au plan en A ; P dans le plan, AP ⊥ n. */
const NA: V3 = [1.6, 1.2, 0]
const NP: V3 = [3.4, 0.6, 0]
const figNormal = figure3D({
  plans: [{ pts: [[0, 0, 0], [4.4, 0, 0], [4.4, 2.6, 0], [0, 2.6, 0]] }],
  segments: [
    { de: NA, a: [1.6, 1.2, 1.7], ton: 'good', fleche: true },
    { de: NA, a: NP, ton: 'accent' },
    { de: [1.6, 1.2, -1], a: [1.6, 1.2, 0], ton: 'faint', pointille: true },
  ],
  anglesDroits: [{ sommet: NA, u: [0, 0, 1], v: sub(NP, NA), taille: 0.28 }],
  points: [
    { p: NA, nom: 'A', dx: -16, dy: 12 },
    { p: NP, nom: 'P', ton: 'accent', dx: 6, dy: 14 },
  ],
  etiquettes: [
    { p: [1.6, 1.2, 1.7], texte: 'n', ton: 'good', dx: 8, dy: 4 },
    { p: [4.4, 2.6, 0], texte: 'π', ton: 'plan', dx: 6, dy: 4 },
  ],
  caption: R`le vecteur normal $\vec{n}$ est perpendiculaire au plan $\pi$. Pour tout point $P$ de $\pi$, $\vec{AP}$ est orthogonal à $\vec{n}$ : $\vec{n} \cdot \vec{AP} = 0$`,
})

/** Traces du plan 4x + 6y + 3z = 12 : A(3 ; 0 ; 0), B(0 ; 2 ; 0), C(0 ; 0 ; 4). */
const axT = axesRepere({ x: [0, 4], y: [0, 3.2], z: [0, 5], uns: true })
const TA = R3(3, 0, 0)
const TB = R3(0, 2, 0)
const TC = R3(0, 0, 4)
const figTraces = figure3D({
  plans: [{ pts: [TA, TB, TC] }],
  segments: [...axT.segments, { de: TA, a: TB, ton: 'accent' }, { de: TB, a: TC, ton: 'accent' }, { de: TC, a: TA, ton: 'accent' }],
  points: [
    { p: [0, 0, 0], nom: 'O', dx: -16, dy: -4 },
    { p: TA, nom: 'A', ton: 'accent', dx: -18, dy: 4 },
    { p: TB, nom: 'B', ton: 'accent', dx: 2, dy: 16 },
    { p: TC, nom: 'C', ton: 'accent', dx: -18, dy: 4 },
  ],
  etiquettes: axT.etiquettes,
  caption: R`le plan $4x + 6y + 3z = 12$ coupe les axes en $A(3\,;0\,;0)$, $B(0\,;2\,;0)$ et $C(0\,;0\,;4)$. Ses trois traces $[AB]$, $[BC]$ et $[CA]$ dessinent un triangle`,
})

/** Le plan 4x + 3z = 12, parallèle à l'axe Oy. */
const axT2 = axesRepere({ x: [0, 4], y: [0, 3.6], z: [0, 5], uns: true })
const figTracesOy = figure3D({
  plans: [{ pts: [R3(3, 0, 0), R3(3, 3, 0), R3(0, 3, 4), R3(0, 0, 4)] }],
  segments: [
    ...axT2.segments,
    { de: R3(3, 0, 0), a: R3(0, 0, 4), ton: 'accent' },
    { de: R3(3, 0, 0), a: R3(3, 3, 0), ton: 'accent' },
    { de: R3(0, 0, 4), a: R3(0, 3, 4), ton: 'accent' },
  ],
  points: [
    { p: [0, 0, 0], nom: 'O', dx: -16, dy: -4 },
    { p: R3(3, 0, 0), nom: 'A', ton: 'accent', dx: -18, dy: 4 },
    { p: R3(0, 0, 4), nom: 'C', ton: 'accent', dx: -18, dy: 4 },
  ],
  etiquettes: axT2.etiquettes,
  caption: R`le plan $4x + 3z = 12$ n'a pas de terme en $y$ : il est parallèle à l'axe $Oy$. Il coupe $Ox$ en $A(3\,;0\,;0)$ et $Oz$ en $C(0\,;0\,;4)$`,
})

/** Sélection : le cube [0 ; 20]³ (dessiné à l'échelle 1⁄10) et la section par 2x + y + 2z = 50. */
const s10 = (x: number, y: number, z: number) => R3(x / 10, y / 10, z / 10)
const cubeS = [s10(0, 0, 0), s10(20, 0, 0), s10(20, 20, 0), s10(0, 20, 0), s10(0, 0, 20), s10(20, 0, 20), s10(20, 20, 20), s10(0, 20, 20)]
const hexa = planDansBoite([2, 1, 2], 5, [0, 0, 0], [2, 2, 2])
const figSelection = figure3D({
  plans: [{ pts: hexa }],
  segments: aretesPolyedre(cubeS, FACES_PAVE),
  points: [
    { p: s10(0, 0, 0), nom: 'O', dx: 6, dy: -6 },
    ...[s10(20, 0, 5), s10(20, 10, 0), s10(15, 20, 0), s10(0, 20, 15), s10(0, 10, 20), s10(5, 0, 20)].map((p) => ({ p, ton: 'accent' as const })),
  ],
  etiquettes: [
    { p: s10(20, 0, 0), texte: 'x', dx: -14, dy: 14 },
    { p: s10(0, 20, 0), texte: 'y', dx: 6, dy: 14 },
    { p: s10(0, 0, 20), texte: 'z', dx: -14, dy: -2 },
  ],
  caption: R`le cube des notes possibles, de $0$ à $20$ pour chaque épreuve, et le plan $2x + y + 2z = 50$. La section est un hexagone ; ses sommets sont $(20\,;0\,;5)$, $(20\,;10\,;0)$, $(15\,;20\,;0)$, $(0\,;20\,;15)$, $(0\,;10\,;20)$ et $(5\,;0\,;20)$`,
})

// ─────────────────────────────── points 4 à 7 ───────────────────────────────

export const sectionsPlans: ChapterSection[] = [
  {
    id: 'equations-plan',
    number: 4,
    title: 'Équation vectorielle et équations paramétriques d\'un plan',
    kicker: 'un point et deux directions : AP = λu + μv',
    titreCourt: 'Équations d\'un plan',
    partie: 'Plans de l\'espace',
    essentiel: [
      R`Un **couple de vecteurs directeurs** d'un plan est formé de deux vecteurs directeurs non parallèles de ce plan.`,
      R`Le plan $\pi$ par $A$, de vecteurs directeurs $\vec{u}$ et $\vec{v}$, a pour équation vectorielle $\vec{AP} = \lambda\vec{u} + \mu\vec{v}$, avec $\lambda$ et $\mu$ réels.`,
      R`Dans un repère, on obtient trois équations paramétriques : $x = x_A + \lambda x_u + \mu x_v$, et de même pour $y$ et $z$.`,
    ],
    enTroisPhrases: [
      R`Un plan est fixé par un point et deux directions qui ne sont pas parallèles.`,
      R`Ses points vérifient $\vec{AP} = \lambda\vec{u} + \mu\vec{v}$, avec deux paramètres.`,
      R`Par trois points $A$, $B$, $C$ non alignés, on prend $\vec{u} = \vec{AB}$ et $\vec{v} = \vec{AC}$.`,
    ],
    cartes: [
      { question: R`Écris l'équation vectorielle du plan par $A$, de vecteurs directeurs $\vec{u}$ et $\vec{v}$.`, reponse: R`$\pi \equiv \vec{AP} = \lambda\vec{u} + \mu\vec{v}$, avec $\lambda, \mu \in \mathbb{R}$.` },
      { question: R`Pourquoi $\vec{u}$ et $\vec{v}$ ne doivent-ils pas être parallèles ?`, reponse: R`Sinon ils ne donnent qu'une direction : on ne décrit qu'une droite, pas un plan.` },
      { question: R`Équations paramétriques du plan par $A(1\,;3\,;7)$, $B(5\,;2\,;1)$ et $C(7\,;8\,;9)$ ?`, reponse: R`$\begin{cases} x = 1 + 4\lambda + 6\mu \\ y = 3 - \lambda + 5\mu \\ z = 7 - 6\lambda + 2\mu \end{cases}$` },
    ],
    utilise: [
      {
        cible: '5e-6h/geometrie-vectorielle#coplanarite',
        poids: 'utile',
        rappel: R`Le point $D$ est dans le plan $(ABC)$ exactement quand $\vec{AD} = r\vec{AB} + s\vec{AC}$ pour deux réels $r$ et $s$.`,
      },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`Un plan est fixé par trois points non alignés ([[4e/geometrie-dans-espace#determiner-plan]]). Pris deux à deux, ces points donnent des vecteurs non nuls et non parallèles. Un plan est donc aussi fixé par **un point et deux directions** qui ne sont pas parallèles.`,
      },
      {
        kind: 'definition',
        label: 'Vecteurs directeurs d\'un plan',
        items: [
          R`Un **vecteur directeur** d'un plan est un vecteur défini par deux points distincts de ce plan.`,
          R`Un **couple de vecteurs directeurs** d'un plan est formé de deux vecteurs directeurs de ce plan qui ne sont pas parallèles.`,
        ],
      },
      {
        kind: 'para',
        text: R`Soit $\pi$ le plan par $A$, de vecteurs directeurs $\vec{u}$ et $\vec{v}$. Pour atteindre un point $P$ de $\pi$ en partant de $A$, on avance d'un multiple de $\vec{u}$ puis d'un multiple de $\vec{v}$. C'est ce que dit la coplanarité vue dans [[5e-6h/geometrie-vectorielle#coplanarite]].`,
      },
      { kind: 'illustration', illustration: figPlanVectoriel },
      {
        kind: 'definition',
        label: 'Équation vectorielle d\'un plan',
        items: [
          R`$P \in \pi \iff \exists\, \lambda, \mu \in \mathbb{R},\ \vec{AP}$ $= \lambda\vec{u} + \mu\vec{v}$.`,
          R`On écrit $\pi \equiv \vec{AP} = \lambda\vec{u} + \mu\vec{v}$ : c'est l'**équation vectorielle** de $\pi$. Il y a deux **paramètres**, $\lambda$ et $\mu$.`,
          R`Par trois points non alignés $A$, $B$, $C$ : $\pi \equiv \vec{AP} = \lambda\vec{AB} + \mu\vec{AC}$.`,
        ],
      },
      {
        kind: 'definition',
        label: 'Équations paramétriques d\'un plan',
        items: [
          R`Dans un repère, avec $A(x_A\,;y_A\,;z_A)$, $\vec{u}(x_u\,;y_u\,;z_u)$ et $\vec{v}(x_v\,;y_v\,;z_v)$ :`,
          R`$\pi \equiv \begin{cases} x = x_A + \lambda x_u + \mu x_v \\ y = y_A + \lambda y_u + \mu y_v \\ z = z_A + \lambda z_u + \mu z_v \end{cases}$ avec $\lambda, \mu \in \mathbb{R}$.`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'le plan par trois points',
        formula: R`Écris des équations paramétriques du plan $\pi$ qui passe par $A(1\,;3\,;7)$, $B(5\,;2\,;1)$ et $C(7\,;8\,;9)$.`,
        steps: [
          { tag: 'deux vecteurs', text: R`$\vec{u} = \vec{AB}\begin{pmatrix} 4 \\ -1 \\ -6 \end{pmatrix}$ et $\vec{v} = \vec{AC}\begin{pmatrix} 6 \\ 5 \\ 2 \end{pmatrix}$.` },
          { tag: 'pas parallèles', text: R`$4 \cdot k = 6$ demande $k = 1{,}5$, mais $-1 \cdot 1{,}5 \neq 5$ : $\vec{u}$ et $\vec{v}$ ne sont pas colinéaires. Les trois points ne sont pas alignés.` },
        ],
        result: { tag: 'équations paramétriques', text: R`$\pi \equiv \begin{cases} x = 1 + 4\lambda + 6\mu \\ y = 3 - \lambda + 5\mu \\ z = 7 - 6\lambda + 2\mu \end{cases}$` },
      },
      {
        kind: 'exemple',
        badge: 'des plans dans un pavé',
        formula: R`$OABCDEFG$ est un pavé droit : $O$ est l'origine, $A$ est sur $Ox$, $C$ sur $Oy$, $D$ sur $Oz$ ; $E$, $F$, $G$ sont au-dessus de $A$, $B$, $C$. Dans quel plan est le point $P$ si : (1) $\vec{AP} = \lambda\vec{AB} + \mu\vec{OA}$ ; (2) $\vec{AP} = \lambda\vec{AB} + \mu\vec{AE}$ ; (3) $\vec{AP} = \lambda\vec{AE} + \mu\vec{OC}$ ?`,
        steps: [
          { tag: '(1)', text: R`$P$ part de $A$ ; $\vec{AB}$ et $\vec{OA}$ sont deux directions du fond. $P$ est dans le plan $(OAB)$, celui de la base $OABC$.` },
          { tag: '(2)', text: R`$\vec{AB}$ et $\vec{AE}$ sont deux arêtes de la face avant : $P$ est dans le plan $(ABF)$, celui de la face $ABFE$.` },
          { tag: '(3)', text: R`$\vec{OC} = \vec{AB}$ : on retrouve les directions de (2), avec le même point de départ $A$. C'est encore le plan $(ABF)$.` },
        ],
        result: { tag: 'à retenir', text: R`Deux équations vectorielles différentes peuvent décrire le même plan.` },
      },
      {
        kind: 'piege',
        label: 'Deux vecteurs parallèles ne suffisent pas',
        text: R`Avec $\vec{u}(1\,;2\,;0)$ et $\vec{v}(-2\,;-4\,;0)$, on a $\vec{v} = -2\vec{u}$. $\lambda\vec{u} + \mu\vec{v} = (\lambda - 2\mu)\,\vec{u}$ : tous les points obtenus sont sur une même droite. Vérifie toujours que les deux vecteurs ne sont pas colinéaires.`,
      },
      {
        kind: 'entrainement',
        title: "Équations d'un plan",
        generatorId: '56gen155',
        description: ["Écris les équations d'un plan donné par un point et deux vecteurs, ou par trois points. Passe des équations paramétriques à l'équation cartésienne."],
        chantier: '5e-6h',
        whereLabel: "5e (6h) → « 155. Équations d'un plan »",
      },
    ],
  },
  {
    id: 'equation-cartesienne-plan',
    number: 5,
    title: 'Équation cartésienne d\'un plan',
    kicker: 'éliminer λ et μ : ax + by + cz = d',
    titreCourt: 'Équation cartésienne',
    partie: 'Plans de l\'espace',
    essentiel: [
      R`En éliminant $\lambda$ et $\mu$ des équations paramétriques, on obtient une seule équation : une **équation cartésienne** du plan.`,
      R`On l'écrit sous la **forme canonique** $ax + by + cz = d$, avec $a$, $b$, $c$ pas tous nuls. Elle n'est pas unique : on peut la multiplier par un réel non nul.`,
      R`Une droite est l'intersection de deux plans non parallèles : elle a pour équations cartésiennes un système de deux équations du premier degré.`,
    ],
    enTroisPhrases: [
      R`Un plan a une seule équation sans paramètre : son **équation cartésienne**.`,
      R`On élimine $\lambda$ et $\mu$ par combinaisons, pour arriver à $ax + by + cz = d$.`,
      R`Cette équation n'est pas unique : on peut la multiplier par un réel non nul.`,
    ],
    cartes: [
      { question: R`Quelle est la forme canonique de l'équation cartésienne d'un plan ?`, reponse: R`$ax + by + cz = d$, avec $(a\,;b\,;c) \neq (0\,;0\,;0)$.` },
      { question: R`$2x - y + 3z = 4$ et $-4x + 2y - 6z = -8$ décrivent-elles le même plan ?`, reponse: R`Oui : la deuxième est la première multipliée par $-2$.` },
      { question: R`Que décrit un système de deux équations cartésiennes de plans ?`, reponse: R`Une droite, si les deux plans ne sont pas parallèles : leurs coefficients $(a\,;b\,;c)$ ne sont pas proportionnels.` },
      { question: R`Que décrit l'équation $0x + 0y + 0z = d$ ?`, reponse: R`Aucun point si $d \neq 0$, tout l'espace si $d = 0$. Jamais un plan.` },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`Les équations paramétriques d'un plan contiennent deux paramètres. On les **élimine** par combinaisons des équations, comme pour résoudre un système. Il reste une seule équation en $x$, $y$ et $z$ : c'est une **équation cartésienne** du plan.`,
      },
      {
        kind: 'exemple',
        badge: 'éliminer λ puis μ',
        formula: R`Trouve une équation cartésienne du plan $\pi \equiv \begin{cases} x = 1 + 4\lambda + 6\mu \\ y = 3 - \lambda + 5\mu \\ z = 7 - 6\lambda + 2\mu \end{cases}$`,
        steps: [
          { tag: 'λ, avec (1) et (2)', text: R`$(1) + 4 \cdot (2)$ : $x + 4y = 13 + 26\mu$. Le $\lambda$ a disparu.` },
          { tag: 'λ, avec (2) et (3)', text: R`$(3) - 6 \cdot (2)$ : $z - 6y = -11 - 28\mu$.` },
          { tag: 'μ, avec les deux résultats', text: R`$28\,(x + 4y) + 26\,(z - 6y)$ $= 28 \cdot 13 + 26 \cdot (-11)$, soit $28x - 44y + 26z = 78$.` },
          { tag: 'simplifier par 2', text: R`$14x - 22y + 13z = 39$.` },
          { tag: 'contrôle', text: R`$A(1\,;3\,;7)$ : $14 - 66 + 91 = 39$ ✓. $B(5\,;2\,;1)$ : $70 - 44 + 13 = 39$ ✓. $C(7\,;8\,;9)$ : $98 - 176 + 117 = 39$ ✓.` },
        ],
        result: { tag: 'équation cartésienne', text: R`$\pi \equiv 14x - 22y + 13z = 39$` },
      },
      {
        kind: 'attention',
        label: 'Ne prends pas deux fois les mêmes équations',
        text: R`Pour éliminer $\lambda$, combine (1) avec (2), puis (2) avec (3). Si tu combines deux fois (1) avec (2), tu obtiens deux fois la même information, et tu ne peux plus éliminer $\mu$.`,
      },
      {
        kind: 'exemple',
        badge: 'un paramètre disparaît vite',
        formula: R`Trouve une équation cartésienne de $\pi \equiv \begin{cases} x = 1 + 2\lambda + 5\mu \\ y = 6 - \lambda - 2\mu \\ z = 7 + 3\lambda \end{cases}$`,
        steps: [
          { tag: 'μ, avec (1) et (2)', text: R`$2 \cdot (1) + 5 \cdot (2)$ : $2x + 5y = 32 - \lambda$.` },
          { tag: 'λ, avec (3)', text: R`$3 \cdot (2x + 5y) + z = 3 \cdot 32 + 7$, soit $6x + 15y + z = 103$.` },
        ],
        result: { tag: 'équation cartésienne', text: R`$\pi \equiv 6x + 15y + z = 103$` },
      },
      {
        kind: 'definition',
        label: 'Forme canonique de l\'équation cartésienne d\'un plan',
        items: [
          R`En développant et en regroupant les termes, on arrive toujours à une équation $ax + by + cz = d$. C'est la **forme canonique** de l'équation cartésienne d'un plan.`,
          R`Les réels $a$, $b$ et $c$ ne sont jamais tous nuls. Sinon il resterait $0 = d$ : aucun point si $d \neq 0$, tous les points de l'espace si $d = 0$.`,
          R`Une équation cartésienne n'est pas unique : $ax + by + cz = d$ et $ka\,x + kb\,y + kc\,z = kd$, avec $k \neq 0$, décrivent le même plan.`,
          R`Dans l'autre sens, toute équation $ax + by + cz = d$ avec $(a\,;b\,;c) \neq (0\,;0\,;0)$ est l'équation d'un plan. Tu le démontreras au point [[#vecteur-normal]].`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'un plan parallèle à un axe',
        formula: R`Le pavé $OABCDEFG$ a pour sommets $O(0\,;0\,;0)$, $A(2\,;0\,;0)$, $C(0\,;3\,;0)$ et $D(0\,;0\,;4)$. Le point $P$ vérifie $\vec{AP} = \lambda\vec{AG} + \mu\vec{AE}$. Trouve une équation cartésienne de son plan.`,
        steps: [
          { tag: 'composantes', text: R`$G(0\,;3\,;4)$ et $E(2\,;0\,;4)$, donc $\vec{AG}\begin{pmatrix} -2 \\ 3 \\ 4 \end{pmatrix}$ et $\vec{AE}\begin{pmatrix} 0 \\ 0 \\ 4 \end{pmatrix}$.` },
          { tag: 'paramétriques', text: R`$x = 2 - 2\lambda$, $y = 3\lambda$, $z = 4\lambda + 4\mu$.` },
          { tag: 'éliminer', text: R`$\mu$ n'apparaît que dans $z$ : $z$ peut prendre n'importe quelle valeur. Avec $x$ et $y$ : $3x + 2y = 6 - 6\lambda + 6\lambda = 6$.` },
        ],
        result: { tag: 'le plan (AEG)', text: R`$3x + 2y = 6$ : il n'y a pas de $z$, le plan est vertical, parallèle à l'axe $Oz$` },
      },
      { kind: 'subheading', text: 'Une droite, intersection de deux plans' },
      {
        kind: 'para',
        text: R`Au point [[#equations-cartesiennes-droite]], une droite était décrite par deux équations du premier degré. On peut la voir comme l'**intersection de deux plans** : ses points vérifient les deux équations cartésiennes à la fois.`,
      },
      { kind: 'illustration', illustration: figDeuxPlans },
      {
        kind: 'definition',
        label: 'Équations cartésiennes d\'une droite',
        items: [
          R`$e \equiv \begin{cases} ax + by + cz = d \\ a'x + b'y + c'z = d' \end{cases}$ avec $(a\,;b\,;c)$ et $(a'\,;b'\,;c')$ non proportionnels.`,
          R`Si $(a\,;b\,;c) = k\,(a'\,;b'\,;c')$, les deux plans sont parallèles : leur intersection n'est pas une droite.`,
          R`Pour une même droite, le choix des deux plans n'est pas unique.`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'ce système décrit-il une droite ?',
        formula: R`Le système $\begin{cases} 2x - 4y + 3z - 1 = 0 \\ 3x - 6y + 4{,}5z + 7 = 0 \end{cases}$ décrit-il une droite ?`,
        steps: [
          { tag: 'coefficients', text: R`$(3\,;-6\,;4{,}5) = 1{,}5 \cdot (2\,;-4\,;3)$ : ils sont proportionnels.` },
          { tag: 'les plans', text: R`Divisée par $1{,}5$, la deuxième équation devient $2x - 4y + 3z = -\dfrac{14}{3}$, et la première s'écrit $2x - 4y + 3z = 1$. Les deux plans sont parallèles et distincts.` },
        ],
        result: { tag: 'réponse', text: R`Non : les deux plans n'ont aucun point commun` },
      },
      {
        kind: 'application',
        titre: "Une coupe de scanner dans n'importe quel sens",
        text: R`Un scanner médical mesure le corps en millions de petits cubes, appelés **voxels**. Chaque voxel a un centre de coordonnées $(x\,;y\,;z)$ et une teinte de gris. Le médecin veut parfois voir une coupe penchée, le long d'un os ou d'un vaisseau sanguin. Il choisit un plan sur l'écran. L'ordinateur en tire une équation $ax + by + cz = d$. En gros, il garde les voxels dont le centre vérifie presque l'équation : $ax + by + cz$ est très proche de $d$. Il les affiche à plat : c'est l'image de la coupe. Le patient ne repasse pas dans la machine : tout se fait par le calcul.`,
        domaines: ['Médecine', 'Imagerie'],
      },
    ],
  },
  {
    id: 'vecteur-normal',
    number: 6,
    title: 'Vecteur normal à un plan',
    kicker: 'n · AP = 0 donne a(x − x_A) + b(y − y_A) + c(z − z_A) = 0',
    titreCourt: 'Vecteur normal',
    partie: 'Plans de l\'espace',
    essentiel: [
      R`Un **vecteur normal** à un plan est un vecteur directeur d'une droite perpendiculaire à ce plan.`,
      R`Dans un repère orthonormé, le plan par $A$, de vecteur normal $\vec{n}(a\,;b\,;c)$, a pour équation $a(x - x_A) + b(y - y_A) + c(z - z_A)$ $= 0$.`,
      R`Dans l'autre sens, $(a\,;b\,;c)$ est un vecteur normal au plan $ax + by + cz = d$.`,
    ],
    enTroisPhrases: [
      R`Un **vecteur normal** est perpendiculaire au plan.`,
      R`$P$ est dans le plan exactement quand $\vec{n} \cdot \vec{AP} = 0$.`,
      R`Les coefficients de $x$, $y$, $z$ dans $ax + by + cz = d$ donnent un vecteur normal.`,
    ],
    cartes: [
      { question: R`Équation du plan par $A(2\,;5\,;8)$, de vecteur normal $\vec{n}(3\,;9\,;4)$ ?`, reponse: R`$3(x - 2) + 9(y - 5) + 4(z - 8) = 0$, soit $3x + 9y + 4z = 83$.` },
      { question: R`Donne un vecteur normal au plan $2x - y + 5z = 7$.`, reponse: R`$\vec{n}(2\,;-1\,;5)$, ou un de ses multiples non nuls.` },
      { question: R`$(a\,;b\,;c)$ est-il un vecteur directeur du plan $ax + by + cz = d$ ?`, reponse: R`Non : c'est un vecteur **normal**. Il est perpendiculaire au plan.` },
      { question: R`Quelle condition sur le repère faut-il pour utiliser le vecteur normal ?`, reponse: R`Le repère doit être orthonormé, pour calculer le produit scalaire avec les composantes.` },
    ],
    utilise: [
      {
        cible: '5e-6h/orthogonalite-espace#droite-perpendiculaire-plan',
        poids: 'indispensable',
        rappel: R`Une droite est perpendiculaire à un plan quand elle est orthogonale à toutes les droites de ce plan. Les perpendiculaires à une droite $d$ en un point $P$ sont toutes dans le plan perpendiculaire à $d$ en $P$.`,
      },
      {
        cible: '5e-6h/geometrie-vectorielle#vecteurs-orthogonaux',
        poids: 'indispensable',
        rappel: R`Dans un repère orthonormé, $\vec{u} \perp \vec{v} \iff \vec{u} \cdot \vec{v} = 0$ $\iff x_u x_v + y_u y_v + z_u z_v = 0$.`,
      },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`Une droite perpendiculaire à un plan est orthogonale à toutes les droites de ce plan ([[5e-6h/orthogonalite-espace#droite-perpendiculaire-plan]]). Deux droites perpendiculaires à un même plan sont parallèles. Elles ont donc des vecteurs directeurs colinéaires.`,
      },
      {
        kind: 'definition',
        label: 'Vecteur normal à un plan',
        items: [
          R`Un **vecteur normal** à un plan $\pi$ est un vecteur directeur d'une droite perpendiculaire à $\pi$.`,
          R`Un vecteur normal $\vec{n}$ est orthogonal à tous les vecteurs directeurs de $\pi$. Tous les vecteurs normaux à $\pi$ sont colinéaires.`,
          R`Un plan est fixé par **un point et un vecteur normal**.`,
        ],
      },
      { kind: 'illustration', illustration: figNormal },
      {
        kind: 'intuition',
        label: 'Une table et un fil à plomb',
        text: R`Pose une table bien horizontale. Le fil à plomb pend tout droit : il donne la direction normale à la table. Tout ce qui est posé à plat sur la table fait un angle droit avec ce fil. C'est la règle du vecteur normal : $\vec{AP}$ « posé » dans le plan est orthogonal à $\vec{n}$.`,
      },
      {
        kind: 'definition',
        label: 'Vecteur normal et équation cartésienne (repère orthonormé)',
        items: [
          R`Le plan $\pi$ passe par $A(x_A\,;y_A\,;z_A)$ et a pour vecteur normal $\vec{n}(a\,;b\,;c)$. Un point $P(x\,;y\,;z)$ est dans $\pi$ si et seulement si $a(x - x_A) + b(y - y_A) + c(z - z_A)$ $= 0$.`,
          R`En développant : $\pi \equiv ax + by + cz$ $= ax_A + by_A + cz_A$.`,
          R`Dans l'autre sens : si $\pi \equiv ax + by + cz = d$ avec $(a\,;b\,;c) \neq (0\,;0\,;0)$, le vecteur de composantes $(a\,;b\,;c)$ est normal à $\pi$.`,
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — un point est dans le plan quand n · AP = 0',
        blocks: [
          {
            kind: 'para',
            text: R`Place $B$ tel que $\vec{AB} = \vec{n}$. La droite $(AB)$ est perpendiculaire à $\pi$ en $A$. Soit $P$ un point de l'espace.`,
          },
          {
            kind: 'para',
            text: R`**Premier sens :** si $P$ est dans $\pi$. Si $P = A$, $\vec{AP} = \vec{0}$ est orthogonal à $\vec{n}$. Sinon, la droite $(AP)$ est dans $\pi$. Elle est donc orthogonale à $(AB)$, et $\vec{n} \cdot \vec{AP} = 0$.`,
          },
          {
            kind: 'para',
            text: R`**Second sens :** si $\vec{n} \cdot \vec{AP} = 0$ et $P \neq A$. La droite $(AP)$ est perpendiculaire à $(AB)$ en $A$. Or toutes les perpendiculaires à $(AB)$ en $A$ sont dans le plan perpendiculaire à $(AB)$ en $A$ ([[5e-6h/orthogonalite-espace#droite-perpendiculaire-plan]]). Ce plan, c'est $\pi$. Donc $P$ est dans $\pi$.`,
          },
          {
            kind: 'para',
            text: R`**En composantes.** Le repère est orthonormé : $\vec{n} \cdot \vec{AP} = a(x - x_A) + b(y - y_A)$ $+ c(z - z_A)$. Donc $P \in \pi \iff a(x - x_A) + b(y - y_A)$ $+ c(z - z_A) = 0$.`,
          },
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — (a ; b ; c) est normal au plan ax + by + cz = d',
        blocks: [
          {
            kind: 'para',
            text: R`L'équation a au moins une solution. Par exemple, si $a \neq 0$, le point $A\left(\dfrac{d}{a}\,;0\,;0\right)$ convient. Plus généralement, prends un point $A(x_A\,;y_A\,;z_A)$ dont les coordonnées vérifient l'équation : $ax_A + by_A + cz_A = d$.`,
          },
          {
            kind: 'para',
            text: R`Remplace $d$ par cette valeur : $ax + by + cz = d$ $\iff ax + by + cz$ $= ax_A + by_A + cz_A$ $\iff a(x - x_A) + b(y - y_A)$ $+ c(z - z_A) = 0$.`,
          },
          {
            kind: 'para',
            text: R`Par la démonstration précédente, c'est l'équation du plan qui passe par $A$, de vecteur normal $\vec{n}(a\,;b\,;c)$. L'équation $ax + by + cz = d$ décrit donc bien un plan, et $(a\,;b\,;c)$ lui est normal.`,
          },
        ],
      },
      {
        kind: 'exemple',
        badge: 'un point et un vecteur normal',
        formula: R`Écris une équation cartésienne du plan $\pi$ qui passe par $A(2\,;5\,;8)$, de vecteur normal $\vec{n}(3\,;9\,;4)$.`,
        steps: [
          { tag: 'n · AP = 0', text: R`$3(x - 2) + 9(y - 5) + 4(z - 8) = 0$` },
          { tag: 'développer', text: R`$3x + 9y + 4z = 6 + 45 + 32$` },
        ],
        result: { tag: 'équation cartésienne', text: R`$\pi \equiv 3x + 9y + 4z = 83$` },
      },
      {
        kind: 'exemple',
        badge: 'le plan perpendiculaire à une droite',
        formula: R`$A(1\,;2\,;5)$, $B(3\,;9\,;1)$ et $C(-1\,;1\,;3)$. Le plan $\pi$ est perpendiculaire à $(AB)$ et passe par $C$. Trouve son équation, puis dis si $D(1\,;1\,;4)$ et $E(3\,;-1\,;2)$ sont dans $\pi$.`,
        steps: [
          { tag: 'vecteur normal', text: R`$\vec{AB}\begin{pmatrix} 2 \\ 7 \\ -4 \end{pmatrix}$ est un vecteur normal à $\pi$.` },
          { tag: 'AB · CP = 0', text: R`$2(x + 1) + 7(y - 1) - 4(z - 3) = 0$, soit $2x + 7y - 4z = -7$.` },
          { tag: 'D', text: R`$2 + 7 - 16 = -7$ ✓ : $D \in \pi$.` },
          { tag: 'E', text: R`$6 - 7 - 8 = -9 \neq -7$ : $E \notin \pi$.` },
        ],
        result: { tag: 'résultat', text: R`$\pi \equiv 2x + 7y - 4z = -7$ ; $D \in \pi$, $E \notin \pi$` },
      },
      {
        kind: 'exemple',
        badge: 'un vecteur normal à partir des équations paramétriques',
        formula: R`Trouve un vecteur normal et une équation cartésienne du plan $\alpha \equiv \begin{cases} x = -2 + 4\lambda + 2\mu \\ y = 4 + 3\lambda - \mu \\ z = -5 - \lambda + \mu \end{cases}$`,
        steps: [
          { tag: 'deux conditions', text: R`$\vec{n}(a\,;b\,;c)$ est orthogonal à $\vec{u}(4\,;3\,;-1)$ et à $\vec{v}(2\,;-1\,;1)$ : $4a + 3b - c = 0$ et $2a - b + c = 0$.` },
          { tag: 'additionner', text: R`$6a + 2b = 0$, donc $b = -3a$. Puis $c = 4a + 3b = -5a$.` },
          { tag: 'choisir a = 1', text: R`$\vec{n}(1\,;-3\,;-5)$. Contrôle : $4 - 9 + 5 = 0$ ✓ et $2 + 3 - 5 = 0$ ✓.` },
          { tag: 'équation', text: R`Par $A(-2\,;4\,;-5)$ : $x - 3y - 5z = -2 - 12 + 25 = 11$.` },
        ],
        result: { tag: 'résultat', text: R`$\vec{n}(1\,;-3\,;-5)$ et $\alpha \equiv x - 3y - 5z = 11$` },
      },
      {
        kind: 'piege',
        label: 'Normal n\'est pas directeur',
        text: R`Dans $\pi \equiv 2x - y + 5z = 7$, le vecteur $(2\,;-1\,;5)$ est **perpendiculaire** au plan. Ce n'est pas un vecteur directeur de $\pi$. Une droite de vecteur directeur $(2\,;-1\,;5)$ perce le plan à angle droit.`,
      },
      {
        kind: 'atelier',
        tag: 'distance-point-plan-widget',
        label: 'Manipule toi-même : vecteur normal et distance au plan',
        caption:
          'Choisis un plan par son équation et déplace un point P. Le vecteur normal part du plan ; la perpendiculaire issue de P perce le plan en Q. ' +
          'La distance |PQ| est calculée par la formule et par les coordonnées de Q.',
      },
      {
        kind: 'application',
        titre: "Ne pas dessiner les faces cachées",
        text: R`Dans un jeu vidéo, un objet fermé est fait de petites faces planes. Chaque face a un vecteur normal $\vec{n}$ tourné vers l'extérieur. Le joueur regarde depuis un point $C$, la caméra. Prends un point $A$ de la face. Si $\vec{n} \cdot \vec{AC} > 0$, la face est tournée vers la caméra : on la dessine. Si $\vec{n} \cdot \vec{AC} \leq 0$, elle tourne le dos à la caméra. Elle est cachée par l'objet lui-même, et le programme ne la dessine pas. Pour un objet comme une balle, environ la moitié des faces disparaît ainsi. L'image s'affiche plus vite.`,
        domaines: ['Jeux vidéo', 'Informatique'],
      },
      {
        kind: 'entrainement',
        title: 'Plan et vecteur normal',
        generatorId: '56gen156',
        description: ["Écris l'équation cartésienne d'un plan à partir d'un point et d'un vecteur normal. Lis un vecteur normal dans une équation."],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 156. Plan et vecteur normal »',
      },
    ],
  },
  {
    id: 'traces-plan',
    number: 7,
    title: 'Représenter un plan par ses traces',
    kicker: 'où le plan coupe les axes et les plans du repère',
    titreCourt: 'Traces d\'un plan',
    partie: 'Plans de l\'espace',
    essentiel: [
      R`La **trace** d'un plan sur un plan du repère est la droite où ils se coupent. On dessine un plan par ses traces.`,
      R`Si $a$, $b$, $c$ ne sont pas nuls, le plan $ax + by + cz = d$ coupe chaque axe : on pose deux coordonnées égales à $0$ et on calcule la troisième.`,
      R`Un coefficient nul : le plan est parallèle à un axe ($4x + 3z = 12$ est parallèle à $Oy$). Deux coefficients nuls : le plan est parallèle à un plan du repère ($z = 2$).`,
    ],
    enTroisPhrases: [
      R`Pour dessiner un plan, on trace ses **traces** sur les plans du repère.`,
      R`On cherche d'abord où le plan coupe les axes, en annulant deux coordonnées.`,
      R`Une lettre absente de l'équation indique un axe parallèle au plan.`,
    ],
    cartes: [
      { question: R`Où le plan $4x + 6y + 3z = 12$ coupe-t-il les axes ?`, reponse: R`En $(3\,;0\,;0)$, $(0\,;2\,;0)$ et $(0\,;0\,;4)$.` },
      { question: R`Que peut-on dire du plan $4x + 3z = 12$ ?`, reponse: R`Il n'a pas de terme en $y$ : il est parallèle à l'axe $Oy$.` },
      { question: R`Équation du plan $xOy$ ? D'un plan parallèle à $xOy$ ?`, reponse: R`$z = 0$ ; $z = k$.` },
      { question: R`Quel plan coupe les axes en $(a\,;0\,;0)$, $(0\,;b\,;0)$ et $(0\,;0\,;c)$ ?`, reponse: R`$\dfrac{x}{a} + \dfrac{y}{b} + \dfrac{z}{c} = 1$.` },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`Une équation $ax + by + cz = d$ ne se dessine pas comme une droite du plan. On montre le plan par ses **traces** : les droites où il coupe les plans du repère $xOy$, $yOz$ et $xOz$. Pour les trouver, on cherche d'abord où il coupe les axes.`,
      },
      {
        kind: 'methode',
        label: 'Méthode — tracer le plan ax + by + cz = d (a, b, c non nuls)',
        items: [
          R`Sur l'axe $Ox$, $y = 0$ et $z = 0$ : $ax = d$ donne le point $A$. De même sur $Oy$ ($B$) et sur $Oz$ ($C$).`,
          R`Relie $A$ et $B$ : c'est la trace du plan sur $xOy$. Relie aussi $B$ et $C$ (trace sur $yOz$), puis $C$ et $A$ (trace sur $xOz$).`,
          R`Le triangle $ABC$ représente le plan. Le plan, lui, continue au-delà du triangle.`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'les traces de 4x + 6y + 3z = 12',
        formula: R`Représente le plan $\pi \equiv 4x + 6y + 3z = 12$ par ses traces.`,
        steps: [
          { tag: 'axe Ox', text: R`$y = z = 0$ : $4x = 12$, $x = 3$. Le point $A(3\,;0\,;0)$.` },
          { tag: 'axe Oy', text: R`$x = z = 0$ : $6y = 12$, $y = 2$. Le point $B(0\,;2\,;0)$.` },
          { tag: 'axe Oz', text: R`$x = y = 0$ : $3z = 12$, $z = 4$. Le point $C(0\,;0\,;4)$.` },
          { tag: 'trace sur xOy', text: R`Avec $z = 0$ : la droite $4x + 6y = 12$ du plan $xOy$, qui passe par $A$ et $B$.` },
        ],
        result: { tag: 'dessin', text: R`le triangle $ABC$ et ses trois côtés, les traces` },
        illustration: figTraces,
      },
      {
        kind: 'para',
        text: R`Si un ou deux coefficients sont nuls, le plan ne coupe pas tous les axes. Il est **parallèle** à un axe ou à un plan du repère. La lettre qui manque dans l'équation dit lequel.`,
      },
      {
        kind: 'exemple',
        badge: 'un plan parallèle à l\'axe Oy',
        formula: R`Représente le plan $\pi \equiv 4x + 3z = 12$.`,
        steps: [
          { tag: 'les axes', text: R`Sur $Ox$ : $x = 3$, point $A(3\,;0\,;0)$. Sur $Oz$ : $z = 4$, point $C(0\,;0\,;4)$. Sur $Oy$ : $0 = 12$, impossible.` },
          { tag: 'pas de y', text: R`L'équation ne dit rien sur $y$ : si un point est dans $\pi$, on peut le faire glisser parallèlement à $Oy$ sans sortir de $\pi$.` },
        ],
        result: { tag: 'dessin', text: R`$\pi$ contient $[AC]$ et est parallèle à l'axe $Oy$` },
        illustration: figTracesOy,
      },
      {
        kind: 'featureTable',
        caption: 'Plans particuliers : une ou deux lettres manquent dans l\'équation.',
        headers: ['Équation', 'Le plan'],
        rows: [
          [R`$z = 0$`, R`le plan $xOy$ du repère`],
          [R`$x = 0$ ; $y = 0$`, R`le plan $yOz$ ; le plan $xOz$`],
          [R`$z = 2$`, R`parallèle à $xOy$, deux unités au-dessus`],
          [R`$x = 4$`, R`parallèle à $yOz$, par le point $(4\,;-3\,;2)$ par exemple`],
          [R`$x + y = 1$`, R`parallèle à l'axe $Oz$`],
          [R`$y = x$`, R`parallèle à $Oz$, contient l'axe $Oz$`],
          [R`$z = 6$`, R`perpendiculaire à l'axe $Oz$ au point $(0\,;0\,;6)$`],
        ],
      },
      {
        kind: 'exemple',
        badge: 'un plan par trois points des axes',
        formula: R`Un plan $\pi$ coupe les axes en $A(1\,;0\,;0)$, $B(0\,;3\,;0)$ et $C(0\,;0\,;-2)$. Vérifie que $x + \dfrac{y}{3} - \dfrac{z}{2} = 1$ est une équation de $\pi$.`,
        steps: [
          { tag: 'A', text: R`$1 + 0 - 0 = 1$ ✓` },
          { tag: 'B', text: R`$0 + 1 - 0 = 1$ ✓` },
          { tag: 'C', text: R`$0 + 0 - \dfrac{-2}{2} = 1$ ✓` },
          { tag: 'conclure', text: R`C'est une équation de plan (les coefficients ne sont pas tous nuls), et ce plan contient trois points non alignés de $\pi$.` },
        ],
        result: { tag: 'en général', text: R`le plan $\dfrac{x}{a} + \dfrac{y}{b} + \dfrac{z}{c} = 1$ coupe les axes en $(a\,;0\,;0)$, $(0\,;b\,;0)$ et $(0\,;0\,;c)$` },
      },
      {
        kind: 'atelier',
        tag: 'traces-plan-widget',
        label: 'Manipule toi-même : les traces d\'un plan',
        caption:
          'Règle les coefficients a, b, c et d de l\'équation ax + by + cz = d. Le plan apparaît dans le repère avec ses points sur les axes et ses traces. ' +
          'Mets un coefficient à 0 : le plan devient parallèle à un axe.',
      },
      {
        kind: 'application',
        titre: 'Une épreuve de sélection',
        domaines: ['Jeux et concours', 'Statistique'],
        text: R`Un jeu télévisé note trois questionnaires sur $20$. L'histoire des sciences ($x$) et la culture générale ($z$) comptent deux fois, la géographie ($y$) une fois. Un candidat est sélectionné si $2x + y + 2z \geq 50$, sur $100$. Chaque candidat est un point $P(x\,;y\,;z)$ du cube $[0\,;20]^3$. Les candidats qui ont juste $50$ points sont sur le plan $2x + y + 2z = 50$. Ce plan coupe le cube suivant un hexagone. Les sélectionnés sont du côté du coin $(20\,;20\,;20)$. Sur un côté de l'hexagone, une note vaut $0$ ou $20$ : par exemple, de $(20\,;0\,;5)$ à $(20\,;10\,;0)$, la note d'histoire vaut $20$.`,
        illustrations: [figSelection],
      },
      {
        kind: 'entrainement',
        title: 'Plans et droites particuliers',
        generatorId: '56gen157',
        description: ['Lis et écris les équations des plans et des droites parallèles aux axes ou aux plans du repère. Reconnais-les sur la figure.'],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 157. Plans et droites particuliers »',
      },
      {
        kind: 'entrainement',
        title: "Traces d'un plan",
        generatorId: '56gen158',
        description: ['Trouve les points où un plan coupe les axes, puis sa trace sur un plan du repère.'],
        chantier: '5e-6h',
        whereLabel: "5e (6h) → « 158. Traces d'un plan »",
      },
    ],
  },
]

export const recapItemsPlans: string[] = [
  R`Plan par $A$, de vecteurs directeurs $\vec{u}$ et $\vec{v}$ non parallèles — $\vec{AP} = \lambda\vec{u} + \mu\vec{v}$, et trois équations paramétriques à deux paramètres.`,
  R`Équation cartésienne — on élimine $\lambda$ et $\mu$ ; forme canonique $ax + by + cz = d$ avec $(a\,;b\,;c) \neq (0\,;0\,;0)$, définie à un facteur non nul près. Une droite = deux plans non parallèles.`,
  R`Vecteur normal $\vec{n}(a\,;b\,;c)$ (repère orthonormé) — $P \in \pi \iff \vec{n} \cdot \vec{AP} = 0$ $\iff a(x - x_A) + b(y - y_A)$ $+ c(z - z_A) = 0$.`,
  R`Traces — on annule deux coordonnées pour trouver les points sur les axes ; une lettre absente : plan parallèle à cet axe.`,
]

export const formulaireGroupesPlans: FormulaireGroupe[] = [
  {
    title: 'Plans de l\'espace',
    formulas: [
      { text: R`$\vec{AP} = \lambda\vec{u} + \mu\vec{v}$`, condition: R`équation vectorielle, $\vec{u}$ et $\vec{v}$ non parallèles` },
      { text: R`$\begin{cases} x = x_A + \lambda x_u + \mu x_v \\ y = y_A + \lambda y_u + \mu y_v \\ z = z_A + \lambda z_u + \mu z_v \end{cases}$`, condition: 'équations paramétriques' },
      { text: R`$ax + by + cz = d$`, condition: R`forme canonique, $(a\,;b\,;c) \neq (0\,;0\,;0)$` },
      { text: R`$a(x - x_A) + b(y - y_A) + c(z - z_A)$ $= 0$`, condition: R`plan par $A$, de vecteur normal $\vec{n}(a\,;b\,;c)$, repère orthonormé` },
      { text: R`$\dfrac{x}{a} + \dfrac{y}{b} + \dfrac{z}{c} = 1$`, condition: R`plan qui coupe les axes en $(a\,;0\,;0)$, $(0\,;b\,;0)$, $(0\,;0\,;c)$` },
    ],
  },
]

