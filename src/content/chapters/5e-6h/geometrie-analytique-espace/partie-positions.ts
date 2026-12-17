import type { ChapterSection, FormulaireGroupe } from '../../../types'
import { figure3D, entre, add, mul, sub, R3, aretesPolyedre, FACES_PAVE, type V3 } from './figures'

/**
 * 5e (6h) — Géométrie analytique de l'espace, partie D « Positions et distances » (points 12 à 15).
 * Manuel : explorations 7 et 8 p. 366–367, synthèses 16 à 19 p. 386–388, exercices 4, 12, 13, 14, 15, 16, 20, 26, 29, 32
 * p. 406–420 (reformulés, nombres recalculés : `scratchpad/analytique/cours/calculs.py`).
 * Base : 4e « Géométrie analytique plane », points « Parallèles, perpendiculaires », « Intersection de deux droites » et
 * « Distance point-droite », passés dans l'espace. Cartes (provisoires) : 56gen159 (point 12), 56gen160 (point 13),
 * 56gen161 (point 14), 56gen162 (point 15).
 */

const R = String.raw

// ─────────────────────────────── figures ───────────────────────────────

/** Une droite qui perce un plan en I. */
const IP: V3 = [2.2, 1.3, 0]
const ID: V3 = [0.5, 0.35, 1]
const figPercee = figure3D({
  plans: [{ pts: [[0, 0, 0], [4.4, 0, 0], [4.4, 2.6, 0], [0, 2.6, 0]] }],
  segments: [{ de: add(IP, mul(-1.4, ID)), a: add(IP, mul(1.9, ID)), ton: 'accent', cache: true }],
  points: [{ p: IP, nom: 'I', ton: 'accent', dx: 8, dy: 12 }],
  etiquettes: [
    { p: add(IP, mul(1.9, ID)), texte: 'd', ton: 'accent', dx: 6, dy: 4 },
    { p: [4.4, 2.6, 0], texte: 'π', ton: 'plan', dx: 6, dy: 4 },
  ],
  caption: R`la droite $d$ perce le plan $\pi$ en un seul point $I$ : le **point de percée**. Sous le plan, la droite est cachée (pointillés)`,
})

/** Pyramide OABCD (carré OABC de côté 2, D sur Oz) et le cerf-volant OEFG. */
const CO = R3(0, 0, 0)
const CA = R3(2, 0, 0)
const CB = R3(2, 2, 0)
const CC = R3(0, 2, 0)
const CD = R3(0, 0, 2)
const CE = R3(1, 0, 1)
const CF = R3(2 / 3, 2 / 3, 4 / 3)
const CG = R3(0, 1, 1)
const figCerfVolant = figure3D({
  plans: [{ pts: [CO, CE, CF, CG] }],
  segments: [
    { de: CO, a: CA, ton: 'faint', pointille: true }, { de: CO, a: CC, ton: 'faint', pointille: true }, { de: CO, a: CD, ton: 'faint', pointille: true },
    { de: CA, a: CB }, { de: CB, a: CC }, { de: CA, a: CD }, { de: CB, a: CD }, { de: CC, a: CD },
    { de: CO, a: CE, ton: 'accent' }, { de: CE, a: CF, ton: 'accent' }, { de: CF, a: CG, ton: 'accent' }, { de: CG, a: CO, ton: 'accent' },
    { de: CO, a: CF, ton: 'good', pointille: true }, { de: CE, a: CG, ton: 'good', pointille: true },
  ],
  points: [
    { p: CO, nom: 'O', dx: 6, dy: 14 },
    { p: CA, nom: 'A', dx: -16, dy: 8 },
    { p: CB, nom: 'B', dx: 6, dy: 14 },
    { p: CC, nom: 'C', dx: 6, dy: 8 },
    { p: CD, nom: 'D', dx: 6, dy: -4 },
    { p: CE, nom: 'E', ton: 'accent', dx: -18, dy: 4 },
    { p: CF, nom: 'F', ton: 'accent', dx: 6, dy: -4 },
    { p: CG, nom: 'G', ton: 'accent', dx: 6, dy: 2 },
  ],
  caption: R`la pyramide $OABCD$ et le plan par $O$ perpendiculaire à $(DB)$. Il coupe les arêtes en $E$, $F$, $G$ : $OEFG$ est un cerf-volant, ses diagonales sont perpendiculaires`,
})

/** Distance d'un point à un plan : P, le pied Q, le vecteur normal. */
const DP: V3 = [2.6, 1.2, 1.9]
const DQ: V3 = [2.6, 1.2, 0]
const figDistancePlan = figure3D({
  plans: [{ pts: [[0, 0, 0], [4.6, 0, 0], [4.6, 2.6, 0], [0, 2.6, 0]] }],
  segments: [
    { de: DP, a: DQ, ton: 'accent' },
    { de: DQ, a: [2.6, 1.2, -0.8], ton: 'faint', pointille: true },
    { de: DQ, a: [3.8, 0.4, 0], ton: 'faint' },
  ],
  anglesDroits: [{ sommet: DQ, u: [0, 0, 1], v: [1.2, -0.8, 0], taille: 0.26 }],
  points: [
    { p: DP, nom: 'P', ton: 'accent', dx: 7, dy: -4 },
    { p: DQ, nom: 'Q', dx: -16, dy: 14 },
  ],
  etiquettes: [{ p: [4.6, 2.6, 0], texte: 'π', ton: 'plan', dx: 6, dy: 4 }],
  caption: R`la distance de $P$ au plan $\pi$ est la longueur $|PQ|$, où $Q$ est le pied de la perpendiculaire à $\pi$ issue de $P$. C'est la plus courte distance de $P$ à un point de $\pi$`,
})

/** Distance d'un point à une droite : le plan par P perpendiculaire à d coupe d en Q. */
const LA: V3 = [0, 0.4, 0.2]
const LU: V3 = [4.2, 1.4, 0.6]
const LQ = entre(LA, add(LA, LU), 0.5)
const LP: V3 = add(LQ, [-0.35, 0.4, 1.5])
const nL = LU
const e1: V3 = [0, 0, 1]
const e2a = sub(e1, mul((e1[0] * nL[0] + e1[1] * nL[1] + e1[2] * nL[2]) / (nL[0] ** 2 + nL[1] ** 2 + nL[2] ** 2), nL))
const e2b: V3 = [nL[1] * e2a[2] - nL[2] * e2a[1], nL[2] * e2a[0] - nL[0] * e2a[2], nL[0] * e2a[1] - nL[1] * e2a[0]]
const nrm = (v: V3) => mul(1 / Math.hypot(v[0], v[1], v[2]), v)
const pa = nrm(e2a)
const pb = nrm(e2b)
const coin = (s: number, t: number) => add(LQ, add(mul(s, pb), mul(t, pa)))
const figDistanceDroite = figure3D({
  plans: [{ pts: [coin(-1.1, -0.7), coin(1.1, -0.7), coin(1.1, 2.1), coin(-1.1, 2.1)], style: 'planDashed' }],
  segments: [
    { de: add(LA, mul(-0.1, LU)), a: add(LA, mul(1.1, LU)), ton: 'ink' },
    { de: LP, a: LQ, ton: 'accent' },
  ],
  anglesDroits: [{ sommet: LQ, u: LU, v: sub(LP, LQ), taille: 0.24 }],
  points: [
    { p: LP, nom: 'P', ton: 'accent', dx: 7, dy: -4 },
    { p: LQ, nom: 'Q', dx: 6, dy: 16 },
  ],
  etiquettes: [
    { p: add(LA, mul(1.1, LU)), texte: 'd', dx: 6, dy: 4 },
    { p: coin(1.1, -0.7), texte: 'π', ton: 'plan', dx: 6, dy: 4 },
  ],
  caption: R`pour la distance de $P$ à la droite $d$ : le plan $\pi$ par $P$, perpendiculaire à $d$, perce $d$ en $Q$. La distance cherchée est $|PQ|$`,
})

/** Le tétraèdre régulier OABC inscrit dans un cube de côté 3. */
const T3 = [R3(0, 0, 0), R3(3, 0, 0), R3(3, 3, 0), R3(0, 3, 0), R3(0, 0, 3), R3(3, 0, 3), R3(3, 3, 3), R3(0, 3, 3)]
const TA = R3(3, 0, 3)
const TB = R3(3, 3, 0)
const TC = R3(0, 3, 3)
const TO = R3(0, 0, 0)
const figTetra = figure3D({
  plans: [{ pts: [TA, TB, TC] }],
  segments: [
    ...aretesPolyedre(T3, FACES_PAVE).map((s) => ({ ...s, ton: 'faint' as const })),
    { de: TO, a: TA, ton: 'accent', pointille: true }, { de: TO, a: TB, ton: 'accent', pointille: true }, { de: TO, a: TC, ton: 'accent', pointille: true },
    { de: TA, a: TB, ton: 'accent' }, { de: TB, a: TC, ton: 'accent' }, { de: TC, a: TA, ton: 'accent' },
  ],
  points: [
    { p: TO, nom: 'O', dx: 6, dy: 14 },
    { p: TA, nom: 'A', ton: 'accent', dx: -18, dy: 4 },
    { p: TB, nom: 'B', ton: 'accent', dx: 6, dy: 14 },
    { p: TC, nom: 'C', ton: 'accent', dx: 6, dy: -4 },
  ],
  caption: R`$O$, $A(3\,;0\,;3)$, $B(3\,;3\,;0)$ et $C(0\,;3\,;3)$ sont quatre sommets d'un cube de côté $3$. Leurs six distances valent $\sqrt{18}$ : le tétraèdre $OABC$ est régulier`,
})

/** Perpendiculaire commune à deux droites gauches. */
const G1a: V3 = [0, 0, 0]
const G1u: V3 = [4.4, 0, 0]
const G2a: V3 = [1.4, -0.6, 1.8]
const G2u: V3 = [1.4, 3.4, 0]
const GP1: V3 = [2.2, 0, 0]
const GP2: V3 = [2.2, 1.4, 1.8]
const figPerpCommune = figure3D({
  segments: [
    { de: G1a, a: add(G1a, G1u), ton: 'ink' },
    { de: G2a, a: add(G2a, G2u), ton: 'good' },
    { de: GP1, a: GP2, ton: 'accent' },
  ],
  anglesDroits: [
    { sommet: GP1, u: G1u, v: sub(GP2, GP1), taille: 0.22 },
    { sommet: GP2, u: G2u, v: sub(GP1, GP2), taille: 0.22, ton: 'good' },
  ],
  points: [
    { p: GP1, nom: 'P₁', ton: 'accent', dx: -6, dy: 16 },
    { p: GP2, nom: 'P₂', ton: 'accent', dx: 8, dy: -4 },
  ],
  etiquettes: [
    { p: add(G1a, G1u), texte: 'd₁', dx: 6, dy: 4 },
    { p: add(G2a, G2u), texte: 'd₂', ton: 'good', dx: 6, dy: 4 },
  ],
  caption: R`deux droites gauches $d_1$ et $d_2$ et leur perpendiculaire commune $(P_1P_2)$ : $\vec{P_1P_2}$ est orthogonal aux deux vecteurs directeurs. La distance entre $d_1$ et $d_2$ vaut $|P_1P_2|$`,
})


// ─────────────────────────────── points 12 à 15 ───────────────────────────────

export const sectionsPositions: ChapterSection[] = [
  {
    id: 'parallelisme-orthogonalite',
    number: 12,
    title: 'Parallélisme et orthogonalité de droites et de plans',
    kicker: 'tout se lit sur les vecteurs directeurs et normaux',
    titreCourt: 'Parallèles et orthogonaux',
    partie: 'Positions et distances',
    essentiel: [
      R`Deux plans $ax + by + cz = d$ et $a'x + b'y + c'z = d'$ sont parallèles quand leurs vecteurs normaux sont colinéaires. Ils sont perpendiculaires quand $aa' + bb' + cc' = 0$ (repère orthonormé).`,
      R`Une droite de vecteur directeur $\vec{u}$ est parallèle au plan de vecteur normal $\vec{n}$ quand $\vec{u} \cdot \vec{n} = 0$. Elle est perpendiculaire au plan quand $\vec{u}$ et $\vec{n}$ sont colinéaires.`,
    ],
    enTroisPhrases: [
      R`On compare des droites et des plans avec leurs vecteurs directeurs et normaux.`,
      R`Parallèle : vecteurs colinéaires, ou directeur orthogonal au normal pour une droite et un plan.`,
      R`Perpendiculaire : vecteurs normaux orthogonaux pour deux plans, directeur colinéaire au normal pour une droite et un plan.`,
    ],
    cartes: [
      { question: R`Quand les plans $ax + by + cz = d$ et $a'x + b'y + c'z = d'$ sont-ils perpendiculaires ?`, reponse: R`Quand $aa' + bb' + cc' = 0$.` },
      { question: R`Une droite de vecteur directeur $\vec{u}$ et un plan de vecteur normal $\vec{n}$ : quand sont-ils parallèles ?`, reponse: R`Quand $\vec{u} \cdot \vec{n} = 0$.` },
      { question: R`$3x + 4{,}5y + 4z = 3$ et $6x + 9y + 8z = 1$ : quelle position ?`, reponse: R`Parallèles : $(6\,;9\,;8) = 2 \cdot (3\,;4{,}5\,;4)$, et ils sont distincts.` },
      { question: R`Trouve $m$ pour que $x + my - z + 5 = 0$ et $2mx - y + 2z = 0$ soient perpendiculaires.`, reponse: R`$2m - m - 2 = 0$, donc $m = 2$.` },
    ],
    utilise: [
      {
        cible: '5e-6h/orthogonalite-espace#plans-perpendiculaires',
        poids: 'utile',
        rappel: R`Deux plans sont perpendiculaires quand l'un contient une droite perpendiculaire à l'autre.`,
      },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`En 4e, deux droites du plan étaient parallèles ou perpendiculaires selon leurs vecteurs directeurs ([[4e/geometrie-analytique-plane#paralleles]]). Dans l'espace, on ajoute les plans, et donc les vecteurs normaux. Le repère est orthonormé.`,
      },
      {
        kind: 'featureTable',
        caption: 'Traduire le parallélisme.',
        headers: ['On donne…', 'On cherche…', 'Propriété'],
        rows: [
          [R`une droite $d_1$`, R`une droite $d_2 \parallel d_1$`, R`un vecteur directeur de $d_1$ est un vecteur directeur de $d_2$`],
          [R`une droite $d$`, R`un plan $\pi \parallel d$`, R`un vecteur directeur de $d$ est un vecteur directeur de $\pi$ : il est orthogonal à un vecteur normal de $\pi$`],
          [R`un plan $\pi$`, R`une droite $d \parallel \pi$`, R`un vecteur directeur de $\pi$ dirige $d$ : il est orthogonal au vecteur normal de $\pi$`],
          [R`un plan $\pi_1$`, R`un plan $\pi_2 \parallel \pi_1$`, R`même couple de vecteurs directeurs, ou même vecteur normal`],
        ],
      },
      {
        kind: 'featureTable',
        caption: 'Traduire l\'orthogonalité.',
        headers: ['On donne…', 'On cherche…', 'Propriété'],
        rows: [
          [R`une droite $d_1$`, R`une droite $d_2 \perp d_1$`, R`les vecteurs directeurs de $d_1$ et $d_2$ sont orthogonaux`],
          [R`une droite $d$`, R`un plan $\pi \perp d$`, R`un vecteur directeur de $d$ est un vecteur normal de $\pi$`],
          [R`un plan $\pi$`, R`une droite $d \perp \pi$`, R`un vecteur normal de $\pi$ est un vecteur directeur de $d$`],
          [R`un plan $\pi_1$`, R`un plan $\pi_2 \perp \pi_1$`, R`les vecteurs normaux de $\pi_1$ et $\pi_2$ sont orthogonaux`],
        ],
      },
      {
        kind: 'definition',
        label: 'Deux plans donnés par leurs équations',
        items: [
          R`Soient $\pi \equiv ax + by + cz = d$ et $\pi' \equiv a'x + b'y + c'z = d'$.`,
          R`**Parallèles** : $\pi \parallel \pi' \iff$ il existe un réel $k$ tel que $(a\,;b\,;c) = k\,(a'\,;b'\,;c')$. Ils sont confondus si, en plus, $d = k\,d'$.`,
          R`**Perpendiculaires** : $\pi \perp \pi' \iff aa' + bb' + cc' = 0$.`,
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — plans perpendiculaires et vecteurs normaux',
        blocks: [
          {
            kind: 'para',
            text: R`Soient $\vec{n}$ et $\vec{n'}$ des vecteurs normaux à $\pi$ et à $\pi'$. Prends un point $A$ de $\pi$, et la droite $\ell$ par $A$, de vecteur directeur $\vec{n'}$. Cette droite $\ell$ est perpendiculaire à $\pi'$.`,
          },
          {
            kind: 'para',
            text: R`Deux plans sont perpendiculaires quand l'un contient une droite perpendiculaire à l'autre ([[5e-6h/orthogonalite-espace#plans-perpendiculaires]]). Toutes les perpendiculaires à $\pi'$ sont parallèles. Donc $\pi \perp \pi'$ exactement quand $\ell$ est dans $\pi$.`,
          },
          {
            kind: 'para',
            text: R`Or $\ell$ est dans $\pi$ quand son vecteur directeur $\vec{n'}$ est un vecteur directeur de $\pi$. Par le point [[#vecteur-normal]], cela veut dire $\vec{n} \cdot \vec{n'} = 0$. En composantes : $aa' + bb' + cc' = 0$.`,
          },
        ],
      },
      {
        kind: 'exemple',
        badge: 'plans parallèles, plans perpendiculaires',
        formula: R`(a) $3x + 4{,}5y + 4z = 3$ et $6x + 9y + 8z = 1$. (b) $3x + 2y - z = 1$ et $-x + 4y + 5z = 0$. Quelle est leur position ?`,
        steps: [
          { tag: '(a) normaux', text: R`$2 \cdot (3\,;4{,}5\,;4) = (6\,;9\,;8)$ : colinéaires. Mais $2 \cdot 3 = 6 \neq 1$ : les plans sont distincts.` },
          { tag: '(b) produit scalaire', text: R`$3 \cdot (-1) + 2 \cdot 4 + (-1) \cdot 5$ $= -3 + 8 - 5 = 0$.` },
        ],
        result: { tag: 'résultat', text: R`(a) parallèles distincts ; (b) perpendiculaires` },
      },
      {
        kind: 'exemple',
        badge: 'vrai ou faux ?',
        formula: R`Vrai ou faux ? (1) La droite $d$ de vecteur directeur $(2a\,;2b\,;2c)$ est parallèle au plan $ax + by + cz = 0$. (2) La droite $\begin{cases} x = 2 + \lambda \\ y = -2\lambda \\ z = -1 + 3\lambda \end{cases}$ est parallèle au plan $x + 2y + z = 3$. (3) La droite $\dfrac{x - 1}{3} = \dfrac{2y + 1}{2} = \dfrac{2 - z}{3}$ perce le plan $2x - 3y + 4z = 7$.`,
        steps: [
          { tag: '(1) faux', text: R`$(2a\,;2b\,;2c)$ est colinéaire au vecteur normal $(a\,;b\,;c)$ : $d$ est **perpendiculaire** au plan.` },
          { tag: '(2) vrai', text: R`$(1\,;-2\,;3) \cdot (1\,;2\,;1) = 1 - 4 + 3$ $= 0$. Le point $(2\,;0\,;-1)$ donne $2 + 0 - 1 = 1 \neq 3$ : la droite est parallèle au plan, sans être dedans.` },
          { tag: '(3) réécrire', text: R`$\dfrac{2y + 1}{2} = \dfrac{y + 1/2}{1}$ et $\dfrac{2 - z}{3} = \dfrac{z - 2}{-3}$ : vecteur directeur $(3\,;1\,;-3)$.` },
          { tag: '(3) vrai', text: R`$(3\,;1\,;-3) \cdot (2\,;-3\,;4) = 6 - 3 - 12$ $= -9 \neq 0$ : la droite n'est pas parallèle au plan, elle le perce.` },
        ],
        result: { tag: 'résultat', text: R`(1) faux ; (2) vrai ; (3) vrai` },
      },
      {
        kind: 'exemple',
        badge: 'trouver le paramètre m',
        formula: R`(a) Trouve $m$ pour que $d_1 \equiv \dfrac{x + 2}{3} = \dfrac{y}{2} = z + 1$ et $d_2 \equiv \dfrac{x - 2}{2} = y + 2 = \dfrac{z}{m}$ soient orthogonales. (b) Trouve $m$ pour que $x + my - z + 5 = 0$ et $2mx - y + 2z = 0$ soient perpendiculaires.`,
        steps: [
          { tag: '(a) directeurs', text: R`$\vec{u_1}(3\,;2\,;1)$ et $\vec{u_2}(2\,;1\,;m)$ : $6 + 2 + m = 0$.` },
          { tag: '(b) normaux', text: R`$(1\,;m\,;-1) \cdot (2m\,;-1\,;2)$ $= 2m - m - 2 = 0$.` },
        ],
        result: { tag: 'résultat', text: R`(a) $m = -8$ ; (b) $m = 2$` },
      },
      {
        kind: 'exemple',
        badge: 'trier huit plans',
        formula: R`Parmi $\pi_1 \equiv 2x - 3y + 5z = 7$, $\pi_2 \equiv -3x - y + 2z = 1$, $\pi_3 \equiv x - y - z = 2$, $\pi_4 \equiv x - 2z = 5$, $\pi_5 \equiv 2x - 5y + z = 3$, $\pi_6 \equiv 3x + y - 2z = 8$, $\pi_7 \equiv 2x - 4z + 3 = 0$ et $\pi_8 \equiv x + 2z = -3$, lesquels sont parallèles ? perpendiculaires ?`,
        steps: [
          { tag: 'parallèles', text: R`$(3\,;1\,;-2) = -(-3\,;-1\,;2)$ : $\pi_2 \parallel \pi_6$. $(2\,;0\,;-4) = 2\,(1\,;0\,;-2)$ : $\pi_4 \parallel \pi_7$. Les deux paires sont distinctes.` },
          { tag: 'perpendiculaires', text: R`$\pi_1 \perp \pi_3$ : $2 + 3 - 5 = 0$. $\pi_4 \perp \pi_5$ : $2 + 0 - 2 = 0$. Et $\pi_5 \perp \pi_7$, puisque $\pi_7 \parallel \pi_4$.` },
        ],
        result: { tag: 'résultat', text: R`$\pi_2 \parallel \pi_6$, $\pi_4 \parallel \pi_7$ ; $\pi_1 \perp \pi_3$, $\pi_4 \perp \pi_5$, $\pi_5 \perp \pi_7$` },
      },
      {
        kind: 'piege',
        label: 'Parallèle à un plan n\'est pas parallèle à son vecteur normal',
        text: R`Une droite parallèle au plan $\pi$ a un vecteur directeur **orthogonal** au vecteur normal de $\pi$. Si son vecteur directeur est **colinéaire** au vecteur normal, la droite est perpendiculaire à $\pi$.`,
      },
      {
        kind: 'entrainement',
        title: 'Deux plans : parallèles, perpendiculaires',
        generatorId: '56gen159',
        description: ['Dis si deux plans sont parallèles, confondus, sécants ou perpendiculaires. Trouve un paramètre.'],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 159. Deux plans : parallèles, perpendiculaires »',
      },
      {
        kind: 'entrainement',
        title: "Deux droites de l'espace",
        generatorId: '56gen161',
        description: ["Dis si deux droites de l'espace sont sécantes, parallèles, confondues ou gauches. Trouve leur point commun."],
        chantier: '5e-6h',
        whereLabel: "5e (6h) → « 161. Deux droites de l'espace »",
      },
    ],
  },
  {
    id: 'intersections',
    number: 13,
    title: 'Point de percée et intersections',
    kicker: 'remplacer les paramétriques dans l\'équation cartésienne',
    titreCourt: 'Point de percée',
    partie: 'Positions et distances',
    essentiel: [
      R`Pour couper une droite et un plan, on remplace $x$, $y$, $z$ des équations paramétriques de la droite dans l'équation du plan. On obtient une équation en $\lambda$.`,
      R`Une seule solution : la droite perce le plan au **point de percée**. Aucune solution : elle est parallèle au plan, sans être dedans. Tous les $\lambda$ conviennent : elle est dans le plan.`,
      R`Deux droites de l'espace sont parallèles, sécantes ou gauches. On le voit en cherchant $\lambda$ et $\mu$ qui donnent le même point.`,
    ],
    enTroisPhrases: [
      R`Le **point de percée** est le point où une droite traverse un plan.`,
      R`On remplace $x$, $y$, $z$ de la droite dans l'équation du plan, puis on cherche $\lambda$.`,
      R`Si l'équation n'a pas de solution, la droite est parallèle au plan.`,
    ],
    cartes: [
      { question: R`Comment trouver le point de percée d'une droite dans un plan ?`, reponse: R`On remplace $x$, $y$, $z$ par les équations paramétriques de la droite dans l'équation du plan, on trouve $\lambda$, puis le point.` },
      { question: R`L'équation en $\lambda$ devient $0\lambda = 14$. Que conclure ?`, reponse: R`Aucun point commun : la droite est parallèle au plan, sans être dedans.` },
      { question: R`Que sont deux droites gauches ?`, reponse: R`Deux droites qui ne sont pas dans un même plan : ni parallèles, ni sécantes.` },
    ],
    utilise: [
      {
        cible: '5e-6h/orthogonalite-espace#droites-orthogonales',
        poids: 'utile',
        rappel: R`Dans l'espace, deux droites distinctes peuvent être parallèles, sécantes, ou **gauches** : elles ne sont alors dans aucun plan commun.`,
      },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`En 4e, tu as cherché le point de percée d'une droite dans un plan par une construction ([[4e/geometrie-dans-espace#point-de-percee]]). Avec les équations, il suffit d'un calcul. On remplace les coordonnées d'un point de la droite, écrites avec $\lambda$, dans l'équation du plan.`,
      },
      { kind: 'illustration', illustration: figPercee },
      {
        kind: 'methode',
        label: 'Méthode — intersection d\'une droite et d\'un plan',
        items: [
          R`Écris des équations paramétriques de la droite et une équation cartésienne du plan.`,
          R`Remplace $x$, $y$ et $z$ dans l'équation du plan. Il reste une équation du premier degré en $\lambda$.`,
          R`**Une solution** : la droite perce le plan. Remets $\lambda$ dans les équations paramétriques pour obtenir le point de percée.`,
          R`**Aucune solution** ($0\lambda = k$, avec $k \neq 0$) : la droite est parallèle au plan, sans être dedans. **Tous les réels** ($0\lambda = 0$) : la droite est dans le plan.`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'trouver un point de percée',
        formula: R`Trouve le point de percée de $d \equiv \begin{cases} x = 3 - \lambda \\ y = 2 + 4\lambda \\ z = -1 + 2\lambda \end{cases}$ dans le plan $\gamma \equiv 4x - 3y + z - 1 = 0$.`,
        steps: [
          { tag: 'remplacer', text: R`$4(3 - \lambda) - 3(2 + 4\lambda) + (-1 + 2\lambda)$ $- 1 = 0$` },
          { tag: 'réduire', text: R`$12 - 4\lambda - 6 - 12\lambda - 1 + 2\lambda - 1$ $= 4 - 14\lambda = 0$, donc $\lambda = \dfrac{2}{7}$.` },
          { tag: 'le point', text: R`$x = 3 - \dfrac{2}{7} = \dfrac{19}{7}$, $y = 2 + \dfrac{8}{7} = \dfrac{22}{7}$, $z = -1 + \dfrac{4}{7} = -\dfrac{3}{7}$.` },
          { tag: 'contrôle', text: R`$\dfrac{76 - 66 - 3 - 7}{7} = 0$ ✓` },
        ],
        result: { tag: 'point de percée', text: R`$I\left(\dfrac{19}{7}\,;\dfrac{22}{7}\,;-\dfrac{3}{7}\right)$` },
      },
      {
        kind: 'exemple',
        badge: 'une droite parallèle au plan',
        formula: R`La droite $d \equiv \begin{cases} x = -2 + 3\lambda \\ y = 1 - 4\lambda \\ z = -5 + 4\lambda \end{cases}$ et le plan $\pi \equiv 4x - 3y - 6z - 5 = 0$ ont-ils des points communs ?`,
        steps: [
          { tag: 'remplacer', text: R`$4(-2 + 3\lambda) - 3(1 - 4\lambda)$ $- 6(-5 + 4\lambda) - 5 = 0$` },
          { tag: 'réduire', text: R`$-8 + 12\lambda - 3 + 12\lambda + 30 - 24\lambda$ $- 5 = 0$, soit $0\lambda + 14 = 0$.` },
          { tag: 'lire', text: R`Aucun $\lambda$ ne convient. Le $\lambda$ a disparu : $(3\,;-4\,;4) \cdot (4\,;-3\,;-6) = 0$, la droite est parallèle au plan.` },
        ],
        result: { tag: 'résultat', text: R`aucun point commun : $d$ est parallèle à $\pi$, sans être dans $\pi$` },
      },
      {
        kind: 'exemple',
        badge: 'une droite donnée par deux plans',
        formula: R`Vérifie que $d \equiv \begin{cases} 5x - 3y + 2z = 5 \\ 2x - y - z = 1 \end{cases}$ est dans le plan $\pi \equiv 4x - 3y + 7z = 7$.`,
        steps: [
          { tag: 'combinaison', text: R`On cherche $\pi = \alpha \cdot (1) + \beta \cdot (2)$. Avec $x$ et $y$ : $5\alpha + 2\beta = 4$ et $-3\alpha - \beta = -3$. D'où $\alpha = 2$ et $\beta = -3$.` },
          { tag: 'contrôle', text: R`$z$ : $2 \cdot 2 + (-3) \cdot (-1) = 7$ ✓. Côté droit : $2 \cdot 5 - 3 \cdot 1 = 7$ ✓.` },
          { tag: 'conclure', text: R`Un point de $d$ vérifie (1) et (2), donc aussi $2 \cdot (1) - 3 \cdot (2)$, qui est l'équation de $\pi$.` },
        ],
        result: { tag: 'résultat', text: R`$d$ est incluse dans $\pi$` },
      },
      { kind: 'subheading', text: 'Deux droites de l\'espace' },
      {
        kind: 'para',
        text: R`Dans le plan, deux droites non parallèles se coupent toujours. Dans l'espace, non : elles peuvent être **gauches**. Pour le savoir, on cherche un point commun : des valeurs de $\lambda$ et $\mu$ qui donnent les mêmes coordonnées.`,
      },
      {
        kind: 'methode',
        label: 'Méthode — position de deux droites',
        items: [
          R`Compare les vecteurs directeurs. S'ils sont colinéaires, les droites sont parallèles (ou confondues, si un point de l'une est sur l'autre).`,
          R`Sinon, égale les coordonnées : trois équations, deux inconnues $\lambda$ et $\mu$. Résous avec deux équations, puis teste la troisième.`,
          R`La troisième est vérifiée : les droites sont **sécantes** en un point. Elle ne l'est pas : elles sont **gauches**.`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'sécantes ou gauches ?',
        formula: R`(a) $d_1 \equiv x - 1 = \dfrac{y - 1}{2} = \dfrac{z - 1}{3}$ et $d_2 \equiv \dfrac{x - 2}{2} = y - 3 = \dfrac{z - 4}{4}$. (b) $d_1 \equiv \begin{cases} x = 3 + \lambda \\ y = \lambda \\ z = 1 + 3\lambda \end{cases}$ et $d_2 \equiv \begin{cases} x = -1 + \mu \\ y = 2 - 2\mu \\ z = 4 + 3\mu \end{cases}$`,
        steps: [
          { tag: '(a) paramétriques', text: R`$d_1$ : $(1 + \lambda\,;1 + 2\lambda\,;1 + 3\lambda)$ ; $d_2$ : $(2 + 2\mu\,;3 + \mu\,;4 + 4\mu)$. Directeurs $(1\,;2\,;3)$ et $(2\,;1\,;4)$ non colinéaires.` },
          { tag: '(a) x et y', text: R`$1 + \lambda = 2 + 2\mu$ et $1 + 2\lambda = 3 + \mu$ donnent $\mu = 0$ et $\lambda = 1$.` },
          { tag: '(a) z', text: R`$1 + 3 = 4$ et $4 + 0 = 4$ ✓ : point commun $(2\,;3\,;4)$.` },
          { tag: '(b) x et y', text: R`$3 + \lambda = -1 + \mu$ et $\lambda = 2 - 2\mu$ donnent $\mu = 2$ et $\lambda = -2$.` },
          { tag: '(b) z', text: R`$1 - 6 = -5$, mais $4 + 6 = 10$ ✗ : aucun point commun.` },
        ],
        result: { tag: 'résultat', text: R`(a) sécantes en $(2\,;3\,;4)$ ; (b) gauches (directeurs non colinéaires, aucun point commun)` },
      },
      {
        kind: 'application',
        titre: 'Un cerf-volant dans une pyramide',
        domaines: ['Géométrie', 'Architecture'],
        text: R`Le carré $OABC$ de côté $2$ est dans le plan $xOy$ : $A(2\,;0\,;0)$, $B(2\,;2\,;0)$, $C(0\,;2\,;0)$. Le sommet de la pyramide est $D(0\,;0\,;2)$. Le plan $\pi$ par $O$ perpendiculaire à $(DB)$ a pour vecteur normal $\vec{DB}(2\,;2\,;-2)$, donc $\pi \equiv x + y - z = 0$. Sur $[AD]$, les points $(2 - 2t\,;0\,;2t)$ donnent $2 - 4t = 0$ : $E(1\,;0\,;1)$. De même $F\left(\dfrac{2}{3}\,;\dfrac{2}{3}\,;\dfrac{4}{3}\right)$ sur $[DB]$ et $G(0\,;1\,;1)$ sur $[CD]$. Alors $|OE| = |OG| = \sqrt{2}$ et $|EF| = |FG| = \dfrac{\sqrt{6}}{3}$ : $OEFG$ a deux paires de côtés voisins égaux, c'est un cerf-volant. Et $\vec{OF} \cdot \vec{EG} = -\dfrac{2}{3} + \dfrac{2}{3} + 0 = 0$ : ses diagonales sont perpendiculaires.`,
        illustrations: [figCerfVolant],
      },
      {
        kind: 'entrainement',
        title: 'Droite et plan : point de percée, parallélisme',
        generatorId: '56gen160',
        description: ["Trouve le point de percée d'une droite dans un plan. Dis si la droite est parallèle au plan ou dans le plan."],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 160. Droite et plan : point de percée, parallélisme »',
      },
    ],
  },
  {
    id: 'distances',
    number: 14,
    title: 'Distance d\'un point à un plan et à une droite',
    kicker: 'le pied de la perpendiculaire, puis une longueur',
    titreCourt: 'Distances',
    partie: 'Positions et distances',
    essentiel: [
      R`La distance d'un point $P$ à un plan est la distance de $P$ à sa projection orthogonale $Q$ sur ce plan. Pareil pour une droite.`,
      R`Distance au plan $ax + by + cz = d$ (repère orthonormé) : $\dfrac{|ax_P + by_P + cz_P - d|}{\sqrt{a^2 + b^2 + c^2}}$.`,
      R`Distance à une droite $d$ : le plan par $P$ perpendiculaire à $d$ perce $d$ en $Q$ ; la distance vaut $|PQ|$.`,
    ],
    enTroisPhrases: [
      R`La distance d'un point à un plan se mesure le long de la perpendiculaire.`,
      R`Une formule la donne : on remplace $P$ dans l'équation, on prend la valeur absolue, on divise par $\|\vec{n}\|$.`,
      R`Pour une droite, on coupe la droite par le plan perpendiculaire qui passe par $P$.`,
    ],
    cartes: [
      { question: R`Distance de $P(x_P\,;y_P\,;z_P)$ au plan $ax + by + cz = d$ ?`, reponse: R`$\dfrac{|ax_P + by_P + cz_P - d|}{\sqrt{a^2 + b^2 + c^2}}$` },
      { question: R`Distance de $B(-2\,;-4\,;3)$ au plan $2x - y + 2z + 3 = 0$ ?`, reponse: R`$\dfrac{|-4 + 4 + 6 + 3|}{3} = 3$.` },
      { question: R`Comment calculer la distance d'un point $P$ à une droite $d$ ?`, reponse: R`Plan par $P$ perpendiculaire à $d$, point de percée $Q$ de $d$ dans ce plan, puis $|PQ|$.` },
      { question: R`Distance entre deux plans parallèles ?`, reponse: R`La distance d'un point de l'un à l'autre plan.` },
    ],
    utilise: [
      {
        cible: '5e-6h/orthogonalite-espace#distances',
        poids: 'utile',
        rappel: R`La distance d'un point à un plan est la longueur du segment qui joint ce point au pied de la perpendiculaire au plan. C'est la plus petite distance de ce point à un point du plan.`,
      },
      {
        cible: '5e-6h/geometrie-vectorielle#norme-distance',
        poids: 'indispensable',
        rappel: R`Dans un repère orthonormé, $|AB|^2 = (x_B - x_A)^2$ $+ (y_B - y_A)^2$ $+ (z_B - z_A)^2$.`,
      },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`La distance d'un point à un plan est la plus petite distance entre ce point et un point du plan. Pareil pour une droite. On l'atteint au pied de la perpendiculaire ([[5e-6h/orthogonalite-espace#distances]]). Le repère est orthonormé.`,
      },
      { kind: 'illustration', illustration: figDistancePlan },
      {
        kind: 'methode',
        label: 'Méthode — distance d\'un point P à un plan π',
        items: [
          R`Écris des équations paramétriques de la droite par $P$ perpendiculaire à $\pi$ : son vecteur directeur est un vecteur normal de $\pi$.`,
          R`Calcule le point de percée $Q$ de cette droite dans $\pi$.`,
          R`Calcule $|PQ|$ avec $|PQ|^2 = (x_P - x_Q)^2$ $+ (y_P - y_Q)^2$ $+ (z_P - z_Q)^2$.`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'distance à un plan, par le pied de la perpendiculaire',
        formula: R`Calcule la distance du point $B(-2\,;-4\,;3)$ au plan $\alpha \equiv 2x - y + 2z + 3 = 0$.`,
        steps: [
          { tag: 'perpendiculaire', text: R`Par $B$, de vecteur directeur $(2\,;-1\,;2)$ : $x = -2 + 2t$, $y = -4 - t$, $z = 3 + 2t$.` },
          { tag: 'point de percée', text: R`$2(-2 + 2t) - (-4 - t) + 2(3 + 2t)$ $+ 3 = 9 + 9t = 0$, donc $t = -1$ et $Q(-4\,;-3\,;1)$.` },
          { tag: 'longueur', text: R`$|BQ| = \sqrt{(-2)^2 + 1^2 + (-2)^2}$ $= \sqrt{9}$` },
        ],
        result: { tag: 'distance', text: R`$3$` },
      },
      {
        kind: 'definition',
        label: 'Formule de la distance d\'un point à un plan',
        items: [
          R`Dans un repère orthonormé, la distance du point $P(x_P\,;y_P\,;z_P)$ au plan $\pi \equiv ax + by + cz = d$ vaut $\dfrac{|ax_P + by_P + cz_P - d|}{\sqrt{a^2 + b^2 + c^2}}$.`,
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — la formule de la distance à un plan',
        blocks: [
          {
            kind: 'para',
            text: R`Soit $\vec{n}(a\,;b\,;c)$, normal à $\pi$. La perpendiculaire à $\pi$ par $P$ a pour équations $x = x_P + ta$, $y = y_P + tb$, $z = z_P + tc$.`,
          },
          {
            kind: 'para',
            text: R`Son point de percée $Q$ vérifie $a(x_P + ta) + b(y_P + tb)$ $+ c(z_P + tc) = d$. Donc $t\,(a^2 + b^2 + c^2)$ $= d - (ax_P + by_P + cz_P)$.`,
          },
          {
            kind: 'para',
            text: R`D'où $t = \dfrac{d - (ax_P + by_P + cz_P)}{a^2 + b^2 + c^2}$. Le dénominateur n'est pas nul : $a$, $b$, $c$ ne sont pas tous nuls.`,
          },
          {
            kind: 'para',
            text: R`Enfin $\vec{PQ} = t\,\vec{n}$, donc $|PQ| = |t| \cdot \|\vec{n}\| = |t|\sqrt{a^2 + b^2 + c^2}$. En remplaçant $t$ : $|PQ|$ $= \dfrac{|ax_P + by_P + cz_P - d|}{a^2 + b^2 + c^2}$ $\cdot \sqrt{a^2 + b^2 + c^2}$ $= \dfrac{|ax_P + by_P + cz_P - d|}{\sqrt{a^2 + b^2 + c^2}}$.`,
          },
        ],
      },
      {
        kind: 'exemple',
        badge: 'avec la formule',
        formula: R`Calcule trois distances. (a) De $A(0\,;3\,;2)$ au plan $z = 0$. (b) De $B(-2\,;-4\,;3)$ au plan $2x - y + 2z + 3 = 0$. (c) Entre les plans parallèles $2x + 3y - z + 1 = 0$ et $2x + 3y - z - 5 = 0$.`,
        steps: [
          { tag: '(a)', text: R`$\dfrac{|2|}{\sqrt{0 + 0 + 1}} = 2$ : c'est la cote de $A$.` },
          { tag: '(b)', text: R`Le plan s'écrit $2x - y + 2z = -3$ : $\dfrac{|-4 + 4 + 6 + 3|}{\sqrt{4 + 1 + 4}} = \dfrac{9}{3} = 3$.` },
          { tag: '(c) un point du premier', text: R`$(0\,;0\,;1)$ : $0 + 0 - 1 + 1 = 0$ ✓.` },
          { tag: '(c) distance au second', text: R`$\dfrac{|0 + 0 - 1 - 5|}{\sqrt{4 + 9 + 1}} = \dfrac{6}{\sqrt{14}} = \dfrac{3\sqrt{14}}{7}$` },
        ],
        result: { tag: 'résultat', text: R`(a) $2$ ; (b) $3$ ; (c) $\dfrac{3\sqrt{14}}{7}$` },
      },
      {
        kind: 'piege',
        label: 'Tout mettre du même côté',
        text: R`La formule demande l'équation sous la forme $ax + by + cz = d$. Pour $2x - y + 2z + 3 = 0$, $d$ vaut $-3$, pas $3$. Une erreur de signe sur $d$ change le résultat.`,
      },
      { kind: 'subheading', text: 'Distance d\'un point à une droite' },
      { kind: 'illustration', illustration: figDistanceDroite },
      {
        kind: 'methode',
        label: 'Méthode — distance d\'un point P à une droite d',
        items: [
          R`Écris l'équation du plan $\pi$ par $P$ perpendiculaire à $d$ : un vecteur directeur de $d$ est un vecteur normal de $\pi$.`,
          R`Calcule le point de percée $Q$ de $d$ dans $\pi$.`,
          R`La distance cherchée est $|PQ|$.`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'distance à une droite',
        formula: R`Calcule la distance du point $A(1\,;1\,;1)$ à la droite $d \equiv \begin{cases} x = 11 + 2\lambda \\ y = 18 + 5\lambda \\ z = 4 - 2\lambda \end{cases}$`,
        steps: [
          { tag: 'plan par A ⊥ d', text: R`$2(x - 1) + 5(y - 1) - 2(z - 1) = 0$, soit $2x + 5y - 2z = 5$.` },
          { tag: 'point de percée', text: R`$2(11 + 2\lambda) + 5(18 + 5\lambda)$ $- 2(4 - 2\lambda)$ $= 104 + 33\lambda = 5$, donc $\lambda = -3$ et $Q(5\,;3\,;10)$.` },
          { tag: 'longueur', text: R`$|AQ| = \sqrt{4^2 + 2^2 + 9^2}$ $= \sqrt{16 + 4 + 81}$` },
        ],
        result: { tag: 'distance', text: R`$\sqrt{101} \approx 10{,}05$` },
      },
      {
        kind: 'exemple',
        badge: 'dans un cube, sans repère puis avec',
        formula: R`Un cube $ABCDEFGH$ a des arêtes de longueur $2$. $P$ est le centre de la face du dessus $EFGH$. Calcule la distance de $P$ à la droite $(AB)$.`,
        steps: [
          { tag: 'repère', text: R`$A(0\,;0\,;0)$, $B(2\,;0\,;0)$, $D(0\,;2\,;0)$, $E(0\,;0\,;2)$. Alors $P(1\,;1\,;2)$ et $(AB) \equiv y = 0, z = 0$.` },
          { tag: 'pied', text: R`Le plan par $P$ perpendiculaire à $(AB)$ est $x = 1$. Il coupe $(AB)$ en $Q(1\,;0\,;0)$, le milieu de $[AB]$.` },
          { tag: 'longueur', text: R`$|PQ| = \sqrt{0 + 1 + 4}$. On travaille dans le plan $x = 1$, perpendiculaire à $(AB)$ : c'est un rectangle de $2$ sur $1$ coupé en diagonale.` },
        ],
        result: { tag: 'distance', text: R`$\sqrt{5}$` },
      },
      {
        kind: 'application',
        titre: 'Le tétraèdre régulier caché dans un cube',
        domaines: ['Géométrie', 'Chimie'],
        text: R`Prends $A(3\,;0\,;3)$, $B(3\,;3\,;0)$ et $C(0\,;3\,;3)$. Avec l'origine $O$, ce sont quatre sommets d'un cube de côté $3$, deux à deux opposés sur une face. Les six distances valent $\sqrt{9 + 9} = \sqrt{18}$ : le tétraèdre $OABC$ est **régulier**. Le plan $(ABC)$ a pour équation $x + y + z = 6$ : les trois points la vérifient. La distance de $O$ à ce plan vaut $\dfrac{|0 - 6|}{\sqrt{3}} = 2\sqrt{3}$. C'est la hauteur du tétraèdre. La molécule de méthane a cette forme : un atome de carbone au centre, quatre d'hydrogène aux sommets.`,
        illustrations: [figTetra],
      },
      {
        kind: 'entrainement',
        title: "Distance d'un point à un plan",
        generatorId: '56gen162',
        description: ["Calcule la distance d'un point à un plan, par la projection ou par la formule, et la distance entre deux plans parallèles."],
        chantier: '5e-6h',
        whereLabel: "5e (6h) → « 162. Distance d'un point à un plan »",
      },
      {
        kind: 'entrainement',
        title: "Distance d'un point à une droite",
        generatorId: '56gen163',
        description: ["Calcule la distance d'un point à une droite avec un plan perpendiculaire à la droite."],
        chantier: '5e-6h',
        whereLabel: "5e (6h) → « 163. Distance d'un point à une droite »",
      },
    ],
  },
  {
    id: 'perpendiculaire-commune',
    number: 15,
    title: 'Perpendiculaire commune et distance de deux droites gauches',
    kicker: 'P₁P₂ orthogonal aux deux vecteurs directeurs',
    titreCourt: 'Perpendiculaire commune',
    partie: 'Positions et distances',
    essentiel: [
      R`Deux droites gauches ont une seule **perpendiculaire commune** $(P_1P_2)$, avec $P_1$ sur $d_1$ et $P_2$ sur $d_2$. La distance entre les deux droites est $|P_1P_2|$.`,
      R`On écrit $P_1$ avec $\lambda$, $P_2$ avec $\mu$, puis $\vec{P_1P_2} \cdot \vec{u_1} = 0$ et $\vec{P_1P_2} \cdot \vec{u_2} = 0$ : un système en $\lambda$ et $\mu$.`,
    ],
    enTroisPhrases: [
      R`Deux droites gauches ont une seule perpendiculaire commune.`,
      R`On cherche $P_1$ sur $d_1$ et $P_2$ sur $d_2$ tels que $\vec{P_1P_2}$ soit orthogonal aux deux droites.`,
      R`La distance entre les deux droites est la longueur $|P_1P_2|$.`,
    ],
    cartes: [
      { question: R`Quelles conditions donnent la perpendiculaire commune $(P_1P_2)$ de $d_1$ et $d_2$ ?`, reponse: R`$\vec{P_1P_2} \cdot \vec{u_1} = 0$ et $\vec{P_1P_2} \cdot \vec{u_2} = 0$.` },
      { question: R`Que vaut la distance entre deux droites gauches ?`, reponse: R`La longueur $|P_1P_2|$ du segment de leur perpendiculaire commune.` },
    ],
    utilise: [
      {
        cible: '5e-6h/orthogonalite-espace#perpendiculaire-commune',
        poids: 'indispensable',
        rappel: R`Deux droites gauches ont une et une seule perpendiculaire commune : une droite qui les coupe toutes les deux à angle droit.`,
      },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`Tu as construit la perpendiculaire commune à deux droites gauches dans [[5e-6h/orthogonalite-espace#perpendiculaire-commune]]. Avec un repère, on la trouve par le calcul. On cherche un point $P_1$ sur $d_1$ et un point $P_2$ sur $d_2$ tels que la droite $(P_1P_2)$ coupe les deux droites à angle droit.`,
      },
      { kind: 'illustration', illustration: figPerpCommune },
      {
        kind: 'methode',
        label: 'Méthode — perpendiculaire commune et distance',
        items: [
          R`Écris $P_1$ sur $d_1$ avec le paramètre $\lambda$, et $P_2$ sur $d_2$ avec le paramètre $\mu$.`,
          R`Calcule les composantes de $\vec{P_1P_2}$ : elles dépendent de $\lambda$ et $\mu$.`,
          R`Écris $\vec{P_1P_2} \cdot \vec{u_1} = 0$ et $\vec{P_1P_2} \cdot \vec{u_2} = 0$. Résous ce système en $\lambda$ et $\mu$.`,
          R`Déduis $P_1$ et $P_2$. La perpendiculaire commune est la droite $(P_1P_2)$ ; la distance entre $d_1$ et $d_2$ vaut $|P_1P_2|$.`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'une perpendiculaire commune',
        formula: R`Trouve la perpendiculaire commune et la distance des droites $d_1 \equiv \dfrac{x + 2}{3} = \dfrac{y}{2} = z + 1$ et $d_2 \equiv \begin{cases} x = 4 + 3\mu \\ y = 1 - 2\mu \\ z = -5 - 4\mu \end{cases}$`,
        steps: [
          { tag: 'les points', text: R`$P_1(-2 + 3\lambda\,;2\lambda\,;-1 + \lambda)$ avec $\vec{u_1}(3\,;2\,;1)$ ; $P_2(4 + 3\mu\,;1 - 2\mu\,;-5 - 4\mu)$ avec $\vec{u_2}(3\,;-2\,;-4)$.` },
          { tag: 'le vecteur', text: R`$\vec{P_1P_2}\begin{pmatrix} 6 + 3\mu - 3\lambda \\ 1 - 2\mu - 2\lambda \\ -4 - 4\mu - \lambda \end{pmatrix}$` },
          { tag: 'orthogonal à u₁', text: R`$3(6 + 3\mu - 3\lambda) + 2(1 - 2\mu - 2\lambda)$ $+ (-4 - 4\mu - \lambda)$ $= 16 + \mu - 14\lambda = 0$` },
          { tag: 'orthogonal à u₂', text: R`$3(6 + 3\mu - 3\lambda) - 2(1 - 2\mu - 2\lambda)$ $- 4(-4 - 4\mu - \lambda)$ $= 32 + 29\mu - \lambda = 0$` },
          { tag: 'résoudre', text: R`$\lambda = 32 + 29\mu$, puis $16 + \mu - 448 - 406\mu = 0$ : $\mu = -\dfrac{16}{15}$ et $\lambda = \dfrac{16}{15}$.` },
          { tag: 'les pieds', text: R`$P_1\left(\dfrac{6}{5}\,;\dfrac{32}{15}\,;\dfrac{1}{15}\right)$ et $P_2\left(\dfrac{4}{5}\,;\dfrac{47}{15}\,;-\dfrac{11}{15}\right)$, donc $\vec{P_1P_2}\left(-\dfrac{2}{5}\,;1\,;-\dfrac{4}{5}\right)$.` },
          { tag: 'contrôle', text: R`$-\dfrac{6}{5} + 2 - \dfrac{4}{5} = 0$ ✓ et $-\dfrac{6}{5} - 2 + \dfrac{16}{5} = 0$ ✓.` },
        ],
        result: { tag: 'distance', text: R`$|P_1P_2| = \sqrt{\dfrac{4}{25} + 1 + \dfrac{16}{25}} = \sqrt{\dfrac{9}{5}}$ $= \dfrac{3\sqrt{5}}{5}$` },
      },
      {
        kind: 'astuce',
        label: 'Contrôler les deux angles droits',
        text: R`Après le calcul, vérifie que $\vec{P_1P_2}$ est bien orthogonal à $\vec{u_1}$ et à $\vec{u_2}$. Si le système en $\lambda$ et $\mu$ n'a pas une seule solution, les droites ne sont pas gauches : elles sont parallèles.`,
      },
      {
        kind: 'entrainement',
        title: 'Perpendiculaire commune de deux droites gauches',
        generatorId: '56gen164',
        description: ['Trouve la perpendiculaire commune à deux droites gauches et la distance entre ces droites.'],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 164. Perpendiculaire commune de deux droites gauches »',
      },
    ],
  },
]

export const recapItemsPositions: string[] = [
  R`Parallélisme et orthogonalité — deux plans : $\pi \parallel \pi' \iff (a\,;b\,;c) = k\,(a'\,;b'\,;c')$ ; $\pi \perp \pi' \iff aa' + bb' + cc' = 0$. Droite et plan : $d \parallel \pi \iff \vec{u} \cdot \vec{n} = 0$ ; $d \perp \pi \iff \vec{u} = k\,\vec{n}$.`,
  R`Point de percée — paramétriques de la droite dans l'équation du plan : une solution (sécante), aucune (parallèle), tous les $\lambda$ (incluse). Deux droites : parallèles, sécantes ou gauches.`,
  R`Distances — au plan : $\dfrac{|ax_P + by_P + cz_P - d|}{\sqrt{a^2 + b^2 + c^2}}$ ; à une droite : plan perpendiculaire par $P$ et point de percée ; deux droites gauches : $|P_1P_2|$ avec $\vec{P_1P_2} \perp \vec{u_1}$ et $\vec{P_1P_2} \perp \vec{u_2}$.`,
]

export const formulaireGroupesPositions: FormulaireGroupe[] = [
  {
    title: 'Positions relatives',
    formulas: [
      { text: R`$\pi \parallel \pi' \iff (a\,;b\,;c) = k\,(a'\,;b'\,;c')$`, condition: 'plans parallèles' },
      { text: R`$\pi \perp \pi' \iff aa' + bb' + cc' = 0$`, condition: 'repère orthonormé' },
      { text: R`$d \parallel \pi \iff \vec{u} \cdot \vec{n} = 0$ ; $d \perp \pi \iff \vec{u} = k\,\vec{n}$`, condition: R`$\vec{u}$ directeur de $d$, $\vec{n}$ normal à $\pi$` },
    ],
  },
  {
    title: 'Distances',
    formulas: [
      { text: R`$\dfrac{|ax_P + by_P + cz_P - d|}{\sqrt{a^2 + b^2 + c^2}}$`, condition: R`distance de $P$ au plan $ax + by + cz = d$` },
      { text: R`$|PQ|^2 = (x_Q - x_P)^2$ $+ (y_Q - y_P)^2$ $+ (z_Q - z_P)^2$`, condition: R`$Q$ : pied de la perpendiculaire` },
      { text: R`$\vec{P_1P_2} \cdot \vec{u_1} = 0$ et $\vec{P_1P_2} \cdot \vec{u_2} = 0$`, condition: 'perpendiculaire commune de deux droites gauches' },
    ],
  },
]
