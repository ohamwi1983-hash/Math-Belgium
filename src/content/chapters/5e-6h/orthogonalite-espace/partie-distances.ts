import type { ChapterSection, FormulaireGroupe } from '../../../types'
import {
  figure3D, aretesPave, aretesPolyedre, pave, sommetsPave, milieu, entre, sub, add, rotationVers, vueTournee,
  FACES_PAVE, type V3,
} from './figures'

/**
 * 5e (6h) — Orthogonalité dans l'espace, partie C « Distances et plan médiateur » (points 6 et 7). Manuel du
 * professeur : exploration 5 p. 314, synthèses 6 et 7 (9.8 à 9.12) p. 321–323, exercices 5, 6 et 11 (Atomium, sans la
 * photo de la pièce) p. 325–327. Exemples chiffrés dans un cube d'arête a, tous recalculés
 * (`scratchpad/orthogonalite/cours/calculs.py`). Carte : 56gen129 (point 6). Ateliers `distances-cube-widget`,
 * `plan-mediateur-widget`.
 */

const R = String.raw

// ─────────────────────────────── figures ───────────────────────────────

const figDistancePlan = figure3D({
  largeur: 300,
  plans: [{ pts: [[0, 0, 0], [4.4, 0, 0], [4.4, 3, 0], [0, 3, 0]] }],
  segments: [
    { de: [2, 1.5, 1.9], a: [2, 1.5, 0], ton: 'accent' },
    { de: [2, 1.5, 0], a: [2, 1.5, -1.0], ton: 'faint', cache: true },
    { de: [2, 1.5, 1.9], a: [3.6, 0.6, 0], ton: 'faint', pointille: true },
    { de: [2, 1.5, 0], a: [3.6, 0.6, 0], ton: 'faint', pointille: true },
  ],
  anglesDroits: [{ sommet: [2, 1.5, 0], u: [1, -0.56, 0], v: [0, 0, 1], taille: 0.25 }],
  points: [
    { p: [2, 1.5, 1.9], nom: 'A', ton: 'accent', dx: 8, dy: -2 },
    { p: [2, 1.5, 0], nom: 'B', dx: -17, dy: 4 },
    { p: [3.6, 0.6, 0], nom: 'X', dx: 7, dy: 12 },
  ],
  etiquettes: [{ p: [0.1, 0.1, 0], texte: 'α', ton: 'plan', dx: 4, dy: -6 }],
  caption: R`$d(A, \alpha) = |AB|$. Pour tout autre point $X$ de $\alpha$, $|AX| > |AB|$ : $[AX]$ est l'hypoténuse du triangle $ABX$, rectangle en $B$`,
})

const figDistanceDroite = figure3D({
  largeur: 300,
  plans: [{ pts: [[0, 0, 0], [4.4, 0, 0], [4.4, 3, 0], [0, 3, 0]] }],
  segments: [
    { de: [1.6, 1.5, 1.8], a: [1.6, 1.5, -1.2], ton: 'good', cache: true },
    { de: [1.6, 1.5, 0], a: [3.7, 0.9, 0], ton: 'accent' },
  ],
  anglesDroits: [{ sommet: [1.6, 1.5, 0], u: [1, -0.28, 0], v: [0, 0, 1], taille: 0.25 }],
  points: [
    { p: [3.7, 0.9, 0], nom: 'A', ton: 'accent', dx: 7, dy: 4 },
    { p: [1.6, 1.5, 0], nom: 'B', dx: -17, dy: 14 },
  ],
  etiquettes: [
    { p: [1.6, 1.5, 1.8], texte: 'a', ton: 'good', dx: 7, dy: 4 },
    { p: [0.1, 0.1, 0], texte: 'α', ton: 'plan', dx: 4, dy: -6 },
  ],
  caption: R`$\alpha$ est le plan perpendiculaire à $a$ qui passe par $A$. La droite $a$ le perce en $B$ : $d(A, a) = |AB|$`,
})

/** Cube d'arête 2 (l'arête est appelée a dans le texte). */
const CU = pave(2, 2, 2)
const CO: V3 = [1, 1, 0]
const figCubePlanDiag = figure3D({
  largeur: 220,
  plans: [{ pts: [CU.B, CU.D, CU.H, CU.F] }],
  segments: [...aretesPave(CU), { de: CU.A, a: CO, ton: 'accent', pointille: true }, { de: CU.B, a: CU.D, ton: 'faint', pointille: true }],
  anglesDroits: [{ sommet: CO, u: sub(CU.B, CO), v: sub(CU.A, CO), taille: 0.22, ton: 'accent' }],
  points: [...sommetsPave(CU), { p: CO, nom: 'O', ton: 'accent', dx: 2, dy: -8 }],
  caption: R`$d(A, (BDHF)) = |AO|$`,
})
const CK = entre(CU.A, CU.G, 2 / 3)
const figCubeDiagonale = figure3D({
  largeur: 220,
  plans: [{ pts: [CU.A, CU.B, CU.G] }],
  segments: [...aretesPave(CU), { de: CU.A, a: CU.G, ton: 'good' }, { de: CU.B, a: CU.G, ton: 'faint' }, { de: CU.B, a: CK, ton: 'accent' }],
  anglesDroits: [{ sommet: CK, u: sub(CU.G, CK), v: sub(CU.B, CK), taille: 0.2, ton: 'accent' }],
  points: [...sommetsPave(CU), { p: CK, nom: 'K', ton: 'accent', dx: 8, dy: 20 }],
  caption: R`$d(B, (AG)) = |BK|$`,
})
const CJ = entre(CU.A, CU.G, 1 / 3)
const figCubeCoin = figure3D({
  largeur: 220,
  plans: [{ pts: [CU.B, CU.D, CU.E] }],
  segments: [...aretesPave(CU), { de: CU.A, a: CU.G, ton: 'good' }, { de: CU.B, a: CU.D, ton: 'faint', pointille: true }],
  points: [...sommetsPave(CU), { p: CJ, nom: 'J', ton: 'accent', dx: 10, dy: -2 }],
  caption: R`$d(A, (BDE)) = |AJ|$, avec $J$ sur $(AG)$`,
})
const figCubeDiagonalesFaces = figure3D({
  largeur: 220,
  plans: [{ pts: [CU.C, CU.F, CU.H] }],
  segments: [...aretesPave(CU), { de: CU.D, a: CU.E, ton: 'accent', pointille: true }, { de: CU.C, a: CU.H, ton: 'good' }, { de: CU.C, a: CU.F, ton: 'faint' }],
  points: sommetsPave(CU),
  caption: R`$(DE)$ et $(CH)$ ; le plan $(CFH)$ contient $(CH)$ et $(CF) \parallel (DE)$`,
})

/** Plan médiateur du segment [AB] (synthèse 7). */
const MA: V3 = [0, 0.6, 0.6]
const MB: V3 = [4, 1.6, 1.4]
const MM = milieu(MA, MB)
const MP: V3 = add(MM, [0, 0, 1.6])
const MPP: V3 = add(MM, [-0.45, 1.8, -0.2])
const figPlanMediateur = figure3D({
  vue: vueTournee(32, 16),
  largeur: 300,
  plans: [{ pts: [add(MM, [0.45, -1.8, -1.4]), add(MM, [-0.45, 1.8, -1.4]), add(MM, [-0.45, 1.8, 2.1]), add(MM, [0.45, -1.8, 2.1])] }],
  segments: [
    { de: MA, a: MB, ton: 'ink', cache: true },
    { de: MP, a: MA, ton: 'accent' },
    { de: MP, a: MB, ton: 'accent', cache: true },
    { de: MP, a: MM, ton: 'faint', pointille: true },
  ],
  anglesDroits: [{ sommet: MM, u: sub(MB, MM), v: sub(MP, MM), taille: 0.28 }],
  points: [
    { p: MA, nom: 'A', dx: -16, dy: 4 },
    { p: MB, nom: 'B', dx: 7, dy: 4 },
    { p: MM, nom: 'M', dx: -18, dy: 14 },
    { p: MP, nom: 'P', ton: 'accent', dx: 7, dy: -4 },
    { p: MPP, nom: 'P′', ton: 'good', dx: 7, dy: 4 },
  ],
  etiquettes: [{ p: add(MM, [-0.45, 1.8, 2.1]), texte: 'π', ton: 'plan', dx: 4, dy: 16 }],
  caption: R`$\pi$ est perpendiculaire à $(AB)$ en son milieu $M$. Chaque point de $\pi$, comme $P$ ou $P'$, est à la même distance de $A$ et de $B$`,
})

/** Cube : la diagonale [AG] et le plan (BDE) ; le plan médiateur (ACGE) de [BD]. */
const figCubeEx6 = figure3D({
  largeur: 260,
  plans: [{ pts: [CU.A, CU.C, CU.G, CU.E] }, { pts: [CU.B, CU.D, CU.E] }],
  segments: [...aretesPave(CU), { de: CU.A, a: CU.G, ton: 'accent' }, { de: CU.B, a: CU.D, ton: 'good', pointille: true }, { de: CU.B, a: CU.E, ton: 'good' }],
  points: sommetsPave(CU),
  caption: R`le rectangle $ACGE$ est le plan médiateur de $[BD]$ ; il contient la diagonale $[AG]$`,
})

/** Hexagone régulier : plan médiateur de la diagonale [AG] du cube. */
const HEX = [milieu(CU.B, CU.C), milieu(CU.C, CU.D), milieu(CU.D, CU.H), milieu(CU.H, CU.E), milieu(CU.E, CU.F), milieu(CU.F, CU.B)]
const figHexagone = figure3D({
  largeur: 260,
  plans: [{ pts: HEX }],
  segments: [...aretesPave(CU), { de: CU.A, a: CU.G, ton: 'accent', pointille: true }],
  points: [...sommetsPave(CU), ...HEX.map((p) => ({ p, ton: 'good' as const }))],
  caption: R`le plan médiateur de la diagonale $[AG]$ coupe le cube suivant un hexagone régulier, par les milieux de six arêtes`,
})

/** Atomium : cube posé sur un sommet, diagonale verticale. */
const ROT = rotationVers([1, 1, 1], [0, 0, 1])
const AT: Record<string, V3> = {}
for (const [k, v] of Object.entries(CU)) AT[k] = ROT(sub(v, [1, 1, 1]))
const VUE_AT = vueTournee(18, 22)
const ATN = [milieu(AT.B, AT.C), milieu(AT.C, AT.D), milieu(AT.D, AT.H), milieu(AT.H, AT.E), milieu(AT.E, AT.F), milieu(AT.F, AT.B)]
const figAtomium = figure3D({
  vue: VUE_AT,
  largeur: 260,
  hauteurMax: 320,
  plans: [{ pts: ATN }],
  segments: [
    ...aretesPolyedre(['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'].map((c) => AT[c]), FACES_PAVE, VUE_AT),
    { de: add(AT.A, [0, 0, -0.5]), a: add(AT.G, [0, 0, 0.5]), ton: 'accent', pointille: true },
    { de: AT.C, a: AT.F, ton: 'good' },
    { de: AT.F, a: AT.H, ton: 'good' },
    { de: AT.H, a: AT.C, ton: 'good' },
  ],
  points: [
    { p: AT.G, nom: 'haut', ton: 'accent', dx: 8, dy: -4 },
    { p: AT.A, nom: 'bas', ton: 'accent', dx: 8, dy: 12 },
    { p: [0, 0, 0], ton: 'accent' },
    { p: AT.C, ton: 'good' },
    { p: AT.F, ton: 'good' },
    { p: AT.H, ton: 'good' },
    ...ATN.map((p) => ({ p, ton: 'ink' as const })),
  ],
  caption: R`le cube de l'Atomium, posé sur un sommet : la diagonale est verticale. En vert, le triangle des trois boules voisines de la boule du haut ; en violet, l'hexagone des milieux des six tubes du milieu`,
})

/** Tétraèdre régulier : le plan médiateur de [AB] est le plan (SCM). */
const R3 = Math.sqrt(3)
const TR: Record<string, V3> = { A: [0, R3, 0], B: [2, R3, 0], C: [1, 0, 0], S: [1, (2 * R3) / 3, 2 * Math.sqrt(2 / 3)] }
const TRM = milieu(TR.A, TR.B)
const figTetraMediateur = figure3D({
  largeur: 260,
  plans: [{ pts: [TR.S, TR.C, TRM] }],
  segments: [...aretesPolyedre([TR.A, TR.B, TR.C, TR.S], [[0, 1, 2], [0, 1, 3], [1, 2, 3], [2, 0, 3]]), { de: TR.A, a: TR.B, ton: 'accent', pointille: true }],
  points: [
    { p: TR.A, nom: 'A', ton: 'accent', dx: -16, dy: 4 },
    { p: TR.B, nom: 'B', ton: 'accent', dx: 7, dy: 4 },
    { p: TR.C, nom: 'C', dx: -4, dy: 18 },
    { p: TR.S, nom: 'S', dx: -4, dy: -10 },
    { p: TRM, nom: 'M', dx: -4, dy: -9 },
  ],
  caption: R`$S$, $C$ et $M$ sont à égale distance de $A$ et de $B$ : le plan $(SCM)$ est le plan médiateur de $[AB]$`,
})

// ─────────────────────────────── carte du générateur ───────────────────────────────

const carte129 = {
  kind: 'entrainement' as const,
  title: 'Distances dans un cube',
  generatorId: '56gen129',
  description: [
    'Dans un cube d\'arête a : distance d\'un sommet à un plan ou à une droite, ou distance entre deux droites gauches. Les droites sont des arêtes, des diagonales de faces ou des diagonales du cube. Repère d\'abord la perpendiculaire, puis calcule la valeur exacte, avec des racines carrées.',
  ],
  chantier: '5e-6h',
  whereLabel: '5e (6h) → « 129. Distances dans un cube »',
}

// ─────────────────────────────── points 6 et 7 ───────────────────────────────

export const sectionsDistances: ChapterSection[] = [
  // ═══════════════════════════════════════════════════════════════════════════════════════════
  // Point 6 — synthèse 6 (9.8, 9.9) et 9.10 ; exemples chiffrés dans un cube d'arête a et dans le tétraèdre régulier.
  {
    id: 'distances',
    number: 6,
    title: 'Distances dans l\'espace',
    kicker: 'point–plan, point–droite, entre deux droites gauches : toujours le long d\'une perpendiculaire',
    titreCourt: 'Distances',
    partie: 'Distances et plan médiateur',
    essentiel: [
      R`La **distance d'un point à un plan** se mesure sur la perpendiculaire au plan menée par ce point. C'est la longueur du segment qui joint le point à son pied.`,
      R`La **distance d'un point** $A$ **à une droite** $a$ est $|AB|$. Ici, $B$ est le point où $a$ perce le plan perpendiculaire à $a$ qui passe par $A$.`,
      R`La **distance entre deux droites gauches** est la longueur du segment de leur perpendiculaire commune compris entre elles.`,
    ],
    enTroisPhrases: [
      R`Une distance se mesure toujours le long d'une perpendiculaire.`,
      R`On trouve d'abord le pied de la perpendiculaire, puis on calcule la longueur.`,
      R`Pythagore et les aires de triangles donnent souvent la longueur exacte.`,
    ],
    cartes: [
      { question: R`Comment définit-on la distance d'un point $A$ à un plan $\alpha$ ?`, reponse: R`$d(A, \alpha) = |AB|$, où $B$ est le pied de la perpendiculaire à $\alpha$ menée par $A$.` },
      { question: R`Dans un cube d'arête $a$, distance d'un sommet $B$ à la diagonale $(AG)$ ?`, reponse: R`$\dfrac{a\sqrt{6}}{3}$ : hauteur du triangle $ABG$, rectangle en $B$.` },
      { question: R`Dans un cube d'arête $a$, distance du sommet $A$ au plan $(BDE)$ ?`, reponse: R`$\dfrac{a\sqrt{3}}{3}$, par le volume du tétraèdre $ABDE$ calculé de deux façons.` },
      { question: R`Distance entre deux droites gauches $a$ et $b$ : quel raccourci ?`, reponse: R`La distance de n'importe quel point de $a$ au plan qui contient $b$ et qui est parallèle à $a$.` },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`Quelle est la distance d'une lampe au plafond ? D'un point à un fil tendu ? Entre deux tuyaux qui se croisent sans se toucher ? Dans chaque cas, on mesure le plus court chemin. Il suit toujours une perpendiculaire.`,
      },
      {
        kind: 'definition',
        label: 'Définition — distance d\'un point à un plan',
        items: [
          R`Mène par $A$ la perpendiculaire au plan $\alpha$ ; son **pied** est $B$. La distance du point $A$ au plan $\alpha$ est la longueur $|AB|$. On note $d(A, \alpha) = |AB|$.`,
        ],
      },
      { kind: 'illustration', illustration: figDistancePlan },
      {
        kind: 'para',
        text: R`Par $A$, il ne passe qu'une perpendiculaire à $\alpha$ : le pied $B$ est donc bien défini. C'est aussi le point de $\alpha$ le plus proche de $A$. Pour un autre point $X$ de $\alpha$, le triangle $ABX$ est rectangle en $B$, et son hypoténuse $[AX]$ est plus longue que $[AB]$.`,
      },
      {
        kind: 'definition',
        label: 'Définition — distance d\'un point à une droite',
        items: [
          R`Mène de $A$ la perpendiculaire à la droite $a$ ; son pied est $B$. La distance du point $A$ à la droite $a$ est la longueur $|AB|$. On note $d(A, a) = |AB|$.`,
          R`Pour trouver $B$ : par $A$, il passe un seul plan perpendiculaire à $a$. La droite $a$ perce ce plan en $B$.`,
        ],
      },
      { kind: 'illustration', illustration: figDistanceDroite },
      {
        kind: 'definition',
        label: 'Définition — distance entre deux droites gauches',
        items: [
          R`La distance entre deux droites gauches est la longueur du segment défini par leurs points d'intersection avec leur perpendiculaire commune.`,
          R`Avec la construction du point [[#perpendiculaire-commune]] : $d(a, b) = |EC|$.`,
        ],
      },
      {
        kind: 'astuce',
        label: 'Un raccourci pour deux droites gauches',
        text: R`Reprends la construction de la perpendiculaire commune. Le plan $\beta$ contient $b$ et il est parallèle à $a$. Le quadrilatère $ADCE$ est un rectangle, donc $|EC| = |AD|$. Or $A$ est n'importe quel point de $a$. Ainsi, $d(a, b)$ est la distance de **n'importe quel** point de $a$ au plan $\beta$.`,
      },
      {
        kind: 'methode',
        label: 'Méthode — calculer une distance dans un solide',
        items: [
          R`Trouve le **pied de la perpendiculaire** : un point connu (sommet, milieu, centre d'une face), ou un point d'une diagonale.`,
          R`Justifie l'angle droit avec un critère du chapitre : deux droites sécantes, triangle isocèle, diagonales d'un carré.`,
          R`Calcule la longueur dans un triangle rectangle bien choisi : Pythagore, ou l'aire calculée de deux façons.`,
          R`Pour une distance point–plan difficile, utilise le **volume** d'un tétraèdre : $V = \dfrac{1}{3} \cdot \text{aire de la base} \cdot \text{hauteur}$, calculé avec deux bases différentes.`,
        ],
      },
      { kind: 'subheading', text: 'Distances dans un cube d\'arête a' },
      { kind: 'illustrationGroup', items: [figCubePlanDiag, figCubeDiagonale] },
      {
        kind: 'exemple',
        badge: 'Un sommet et un plan diagonal',
        formula: R`Dans le cube $ABCDEFGH$ d'arête $a$, calcule la distance du sommet $A$ au plan $(BDHF)$.`,
        steps: [
          { tag: 'le pied', text: R`Soit $O$ le centre de la face $ABCD$. Les diagonales du carré sont perpendiculaires : $(AO) \perp (BD)$. Et $(BF)$ est perpendiculaire à la base, donc $(AO) \perp (BF)$.` },
          { tag: 'critère', text: R`$(BD)$ et $(BF)$ sont sécantes dans le plan $(BDHF)$ : $(AO) \perp (BDHF)$, de pied $O$.` },
          { tag: 'calcul', text: R`$|AO|$ est la moitié de la diagonale $|AC| = a\sqrt{2}$.` },
        ],
        result: { tag: 'résultat', text: R`$d(A, (BDHF)) = \dfrac{a\sqrt{2}}{2}$` },
      },
      {
        kind: 'exemple',
        badge: 'Un sommet et une diagonale du cube',
        formula: R`Dans le cube $ABCDEFGH$ d'arête $a$, calcule la distance du sommet $B$ à la diagonale $(AG)$.`,
        steps: [
          { tag: 'un triangle rectangle', text: R`$(AB) \perp (BCGF)$, donc $(AB) \perp (BG)$ : le triangle $ABG$ est rectangle en $B$. Ses côtés : $|AB| = a$, $|BG| = a\sqrt{2}$ et $|AG| = a\sqrt{3}$.` },
          { tag: 'le pied', text: R`Le pied $K$ de la perpendiculaire menée de $B$ à $(AG)$ est dans le plan $(ABG)$ : $[BK]$ est la hauteur issue de $B$.` },
          { tag: 'l\'aire de deux façons', text: R`$\dfrac{|AB| \cdot |BG|}{2} = \dfrac{|AG| \cdot |BK|}{2}$, donc $|BK| = \dfrac{a \cdot a\sqrt{2}}{a\sqrt{3}} = \dfrac{a\sqrt{2}}{\sqrt{3}}$.` },
        ],
        result: { tag: 'résultat', text: R`$d(B, (AG)) = \dfrac{a\sqrt{6}}{3} \approx 0{,}816\,a$` },
      },
      { kind: 'illustrationGroup', items: [figCubeCoin, figCubeDiagonalesFaces] },
      {
        kind: 'exemple',
        badge: 'Un sommet et le plan de ses trois voisins',
        formula: R`Dans le cube $ABCDEFGH$ d'arête $a$, calcule la distance du sommet $A$ au plan $(BDE)$.`,
        steps: [
          { tag: 'le volume, base ABD', text: R`Le tétraèdre $ABDE$ a pour base le triangle $ABD$, d'aire $\dfrac{a^2}{2}$, et pour hauteur $|AE| = a$, car $(AE) \perp (ABD)$. Son volume vaut $V = \dfrac{1}{3} \cdot \dfrac{a^2}{2} \cdot a = \dfrac{a^3}{6}$.` },
          { tag: 'le volume, base BDE', text: R`Le triangle $BDE$ est équilatéral : ses côtés sont des diagonales de faces, de longueur $a\sqrt{2}$. Son aire vaut $\dfrac{\sqrt{3}}{4}\left(a\sqrt{2}\right)^2 = \dfrac{a^2\sqrt{3}}{2}$.` },
          { tag: 'la hauteur', text: R`Avec la hauteur $h = d(A, (BDE))$ : $\dfrac{1}{3} \cdot \dfrac{a^2\sqrt{3}}{2} \cdot h = \dfrac{a^3}{6}$, donc $h = \dfrac{a}{\sqrt{3}}$.` },
        ],
        result: { tag: 'résultat', text: R`$d(A, (BDE)) = \dfrac{a\sqrt{3}}{3}$, le tiers de la diagonale $|AG| = a\sqrt{3}$.` },
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — trois distances entre droites gauches du cube',
        blocks: [
          { kind: 'para', text: R`**Une arête et une diagonale de face.** $(AE)$ et $(BD)$ sont gauches. La droite $(AO)$ les coupe toutes les deux à angle droit. En $A$, car $(AE)$ est perpendiculaire à la base. En $O$, car les diagonales du carré $ABCD$ sont perpendiculaires. Donc $d((AE), (BD)) = |AO| = \dfrac{a\sqrt{2}}{2}$.` },
          { kind: 'para', text: R`**Une arête et une diagonale du cube.** Pour $(DH)$ et $(CE)$, la perpendiculaire commune est $(IK)$, vue au point [[#perpendiculaire-commune]]. On a $|IK| = \sqrt{\left(\dfrac{a}{2}\right)^2 + \left(\dfrac{a}{2}\right)^2}$, donc $d((DH), (CE)) = \dfrac{a\sqrt{2}}{2}$.` },
          { kind: 'para', text: R`**Deux diagonales de faces.** $(DE)$ et $(CH)$ sont gauches. Le plan $(CFH)$ contient $(CH)$ et $(CF)$, et $(CF) \parallel (DE)$ : c'est le plan $\beta$ parallèle à $(DE)$ qui contient $(CH)$.` },
          { kind: 'para', text: R`Par le raccourci, la distance cherchée est celle du point $E$ au plan $(CFH)$. Le tétraèdre $ECFH$ a pour base $EFH$, d'aire $\dfrac{a^2}{2}$, et pour hauteur $a$ : son volume vaut $\dfrac{a^3}{6}$. Avec la base $CFH$, équilatérale de côté $a\sqrt{2}$, comme ci-dessus : $d((DE), (CH)) = \dfrac{a\sqrt{3}}{3}$.` },
        ],
      },
      {
        kind: 'featureTable',
        caption: 'Distances dans un cube ABCDEFGH d’arête a',
        headers: ['Distance', 'Perpendiculaire', 'Valeur exacte'],
        rows: [
          [R`$d(A, (BDHF))$`, R`$(AO)$, $O$ centre de $ABCD$`, R`$\dfrac{a\sqrt{2}}{2}$`],
          [R`$d(A, (BDE))$`, R`le long de la diagonale $(AG)$`, R`$\dfrac{a\sqrt{3}}{3}$`],
          [R`$d(B, (AG))$`, R`hauteur du triangle $ABG$`, R`$\dfrac{a\sqrt{6}}{3}$`],
          [R`$d((AB), (CH))$`, R`l'arête $(BC)$`, R`$a$`],
          [R`$d((AE), (BD))$`, R`$(AO)$`, R`$\dfrac{a\sqrt{2}}{2}$`],
          [R`$d((DH), (CE))$`, R`$(IK)$, $K$ centre du cube`, R`$\dfrac{a\sqrt{2}}{2}$`],
          [R`$d((DE), (CH))$`, R`parallèle à $(AG)$`, R`$\dfrac{a\sqrt{3}}{3}$`],
        ],
      },
      {
        kind: 'exemple',
        badge: 'Deux arêtes opposées d\'un tétraèdre régulier',
        formula: R`Dans un tétraèdre régulier $SABC$ d'arête $\ell$, calcule la distance entre les arêtes opposées $(AB)$ et $(SC)$.`,
        steps: [
          { tag: 'la perpendiculaire commune', text: R`C'est $(MP)$, avec $M$ milieu de $[AB]$ et $P$ milieu de $[SC]$ (point [[#perpendiculaire-commune]]).` },
          { tag: 'Pythagore', text: R`Dans le triangle $SPM$, rectangle en $P$ : $|SM| = \dfrac{\ell\sqrt{3}}{2}$ (médiane d'un triangle équilatéral) et $|SP| = \dfrac{\ell}{2}$. Donc $|MP|^2 = \dfrac{3\ell^2}{4} - \dfrac{\ell^2}{4} = \dfrac{\ell^2}{2}$.` },
        ],
        result: { tag: 'résultat', text: R`$d((AB), (SC)) = \dfrac{\ell\sqrt{2}}{2}$` },
      },
      {
        kind: 'atelier',
        tag: 'distances-cube-widget',
        label: 'Manipule toi-même : distances dans un cube',
        caption:
          'Choisis un sommet et un plan, un sommet et une droite, ou deux droites gauches du cube. L\'atelier trace la perpendiculaire, marque son pied et donne la distance exacte, en fonction de l\'arête a. Fais tourner le cube pour voir l\'angle droit.',
      },
      {
        kind: 'application',
        titre: "Deux lignes électriques qui se croisent",
        text: R`Une ligne à haute tension en croise parfois une autre, sans la toucher. Les deux câbles tendus sont presque des droites gauches. L'air entre eux doit rester assez épais : sinon, un arc électrique peut sauter d'un câble à l'autre. Les règlements imposent donc un écart minimal entre les câbles. Les ingénieurs le mesurent le long de la perpendiculaire commune. C'est la distance entre les deux droites gauches : le plus court chemin de l'une à l'autre. Ils vérifient aussi le cas des fortes chaleurs. Le métal s'allonge, et les câbles pendent plus bas.`,
        domaines: ['Électricité', 'Génie civil'],
      },
      carte129,
    ],
  },

  // ═══════════════════════════════════════════════════════════════════════════════════════════
  // Point 7 — exploration 5, synthèse 7 (9.11 démontré en deux parties, 9.12), exercices 5, 6 et 11 (Atomium).
  {
    id: 'plan-mediateur',
    number: 7,
    title: 'Plan médiateur d\'un segment',
    kicker: 'le lieu des points à égale distance de A et de B est un plan, perpendiculaire à (AB) en son milieu',
    titreCourt: 'Plan médiateur',
    partie: 'Distances et plan médiateur',
    essentiel: [
      R`Prends deux points distincts $A$ et $B$. Le **lieu** des points de l'espace à égale distance de $A$ et de $B$ est un plan. Il est perpendiculaire à $(AB)$ et passe par le milieu de $[AB]$.`,
      R`Ce plan s'appelle le **plan médiateur** de $[AB]$. Trois points non alignés, chacun à égale distance de $A$ et de $B$, le déterminent.`,
    ],
    enTroisPhrases: [
      R`Dans le plan, les points à égale distance de $A$ et $B$ forment la médiatrice.`,
      R`Dans l'espace, ils forment un plan : le plan médiateur de $[AB]$.`,
      R`Il est perpendiculaire à $(AB)$ et passe par le milieu de $[AB]$.`,
    ],
    cartes: [
      { question: R`Quel est le lieu des points de l'espace à égale distance de $A$ et de $B$ ?`, reponse: R`Le plan médiateur de $[AB]$ : le plan perpendiculaire à $(AB)$ qui passe par le milieu de $[AB]$.` },
      { question: R`Dans un cube $ABCDEFGH$, quel est le plan médiateur de $[BD]$ ?`, reponse: R`Le plan $(ACGE)$ : $A$, $C$, $E$ et $G$ sont chacun à égale distance de $B$ et de $D$.` },
      { question: R`Pourquoi la diagonale $(AG)$ d'un cube est-elle perpendiculaire au plan $(BDE)$ ?`, reponse: R`$(AG)$ est dans les plans médiateurs de $[BD]$ et de $[BE]$ : elle est orthogonale à $(BD)$ et à $(BE)$, sécantes en $B$.` },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`Dans le plan, les points à égale distance de deux points $A$ et $B$ forment une droite : la médiatrice de $[AB]$. Et dans l'espace ?`,
      },
      { kind: 'subheading', text: 'Explorer : dans un tétraèdre régulier' },
      {
        kind: 'para',
        text: R`Reprends le tétraèdre régulier $SABC$. Le sommet $S$ est à égale distance de $A$ et de $B$, comme le sommet $C$ et le milieu $M$ de $[AB]$. Ces trois points ne sont pas alignés : ils forment le plan $(SCM)$. Et au point [[#critere-droites-orthogonales]], on a vu que $(AB)$ est perpendiculaire à ce plan.`,
      },
      { kind: 'illustration', illustration: figTetraMediateur },
      {
        kind: 'para',
        text: R`Un **lieu** de points est l'ensemble de tous les points qui ont une même propriété. Le théorème suivant dit quel est le lieu des points à égale distance de $A$ et de $B$.`,
      },
      {
        kind: 'definition',
        label: 'Théorème — le lieu des points à égale distance de deux points',
        items: [R`Soit $A$ et $B$ deux points distincts. Les points de l'espace à égale distance de $A$ et de $B$ forment un plan. Ce lieu est le plan perpendiculaire à la droite $(AB)$ qui passe par le milieu du segment $[AB]$.`],
      },
      { kind: 'illustration', illustration: figPlanMediateur },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — le lieu des points à égale distance de A et de B',
        blocks: [
          { kind: 'para', text: R`Notations : $A \neq B$, $M$ est le milieu de $[AB]$, et $\pi$ est le plan perpendiculaire à $(AB)$ qui passe par $M$. On montre deux choses.` },
          { kind: 'para', text: R`**Partie 1 — tout point à égale distance de** $A$ **et de** $B$ **est dans** $\pi$. Soit $P$ un point tel que $|PA| = |PB|$. Si $P = M$, il est dans $\pi$. Sinon, les triangles $PAM$ et $PBM$ ont leurs trois côtés égaux deux à deux : $|PA| = |PB|$, $|AM| = |BM|$, et $[PM]$ est commun.` },
          { kind: 'para', text: R`Ils sont isométriques, donc $\widehat{PMA} = \widehat{PMB}$. Or $A$, $M$ et $B$ sont alignés : ces deux angles font ensemble $180^\circ$. Chacun vaut $90^\circ$, donc $(PM) \perp (AB)$ en $M$.` },
          { kind: 'para', text: R`Toute droite perpendiculaire à $(AB)$ en $M$ est incluse dans $\pi$ (point [[#droite-perpendiculaire-plan]]). Donc $(PM) \subset \pi$, et $P \in \pi$.` },
          { kind: 'para', text: R`**Partie 2 — tout point de** $\pi$ **est à égale distance de** $A$ **et de** $B$. Soit $P$ un point de $\pi$. Si $P = M$, c'est vrai. Sinon, la droite $(PM)$ est incluse dans $\pi$, et $(AB) \perp \pi$ : donc $(PM) \perp (AB)$.` },
          { kind: 'para', text: R`Les triangles $PMA$ et $PMB$ ont un angle droit en $M$, compris entre $[PM]$, commun, et deux côtés de même longueur : $|MA| = |MB|$. Ils sont isométriques, donc $|PA| = |PB|$.` },
        ],
      },
      {
        kind: 'definition',
        label: 'Définition — plan médiateur',
        items: [R`Le **plan médiateur** d'un segment $[AB]$, avec $A \neq B$, est le plan perpendiculaire à la droite $(AB)$ qui passe par le milieu de ce segment.`],
      },
      {
        kind: 'atelier',
        tag: 'plan-mediateur-widget',
        label: 'Manipule toi-même : le plan médiateur',
        caption:
          'Déplace le point P dans l\'espace avec les trois curseurs. L\'atelier affiche |PA| et |PB|. Ils ne sont égaux que quand P est sur le plan médiateur de [AB]. Affiche ce plan pour vérifier, et fais tourner la figure.',
      },
      {
        kind: 'methode',
        label: 'Méthode — utiliser le plan médiateur',
        items: [
          R`Pour montrer qu'un point est dans le plan médiateur de $[AB]$, montre qu'il est à égale distance de $A$ et de $B$.`,
          R`Trois points non alignés, chacun à égale distance de $A$ et de $B$, déterminent le plan médiateur de $[AB]$. Ce plan est perpendiculaire à $(AB)$.`,
          R`Toute droite de ce plan est donc orthogonale à $(AB)$.`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'Une diagonale du cube et le plan de trois sommets',
        formula: R`Dans un cube $ABCDEFGH$, les trois sommets reliés à $A$ par une arête sont $B$, $D$ et $E$. Démontre que la diagonale $(AG)$ est perpendiculaire au plan $(BDE)$.`,
        steps: [
          { tag: 'plan médiateur de [BD]', text: R`$A$, $C$, $E$ et $G$ sont chacun à égale distance de $B$ et de $D$ : $|AB| = |AD| = a$, $|CB| = |CD| = a$, $|EB| = |ED| = a\sqrt{2}$, $|GB| = |GD| = a\sqrt{2}$. Le plan $(ACGE)$ est donc le plan médiateur de $[BD]$.` },
          { tag: 'première droite', text: R`$(AG)$ est incluse dans $(ACGE)$, perpendiculaire à $(BD)$. Donc $(AG) \perp (BD)$.` },
          { tag: 'plan médiateur de [BE]', text: R`De même, $A$, $D$, $F$ et $G$ sont à égale distance de $B$ et de $E$. Le plan $(ADGF)$ est le plan médiateur de $[BE]$, et il contient $(AG)$. Donc $(AG) \perp (BE)$.` },
          { tag: 'critère', text: R`$(BD)$ et $(BE)$ sont deux droites sécantes du plan $(BDE)$.` },
        ],
        result: { tag: 'conclusion', text: R`$(AG) \perp (BDE)$.` },
        illustration: figCubeEx6,
      },
      {
        kind: 'exemple',
        badge: 'Plans médiateurs dans un cube',
        formula: R`Dans un cube $ABCDEFGH$ d'arête $a$, trouve le plan médiateur de la diagonale de face $[AC]$, puis celui de la diagonale du cube $[AG]$.`,
        steps: [
          { tag: 'diagonale de face [AC]', text: R`$B$ et $D$ sont à égale distance de $A$ et de $C$ (côtés du carré). $F$ et $H$ aussi : $|FA| = |FC| = a\sqrt{2}$. Le plan médiateur de $[AC]$ est le plan $(BDHF)$.` },
          { tag: 'diagonale du cube [AG]', text: R`Prends le milieu $N$ de l'arête $[BC]$. Par Pythagore, $|NA|^2 = a^2 + \dfrac{a^2}{4}$, avec l'angle droit en $B$. Et $|NG|^2 = \dfrac{a^2}{4} + a^2$, avec l'angle droit en $C$. Donc $|NA| = |NG|$.` },
          { tag: 'six milieux', text: R`De même pour les milieux des arêtes $[CD]$, $[DH]$, $[HE]$, $[EF]$ et $[FB]$ : ce sont les six arêtes qui ne touchent ni $A$ ni $G$.` },
        ],
        result: { tag: 'résultats', text: R`Le plan médiateur de $[AC]$ est $(BDHF)$. Celui de $[AG]$ passe par les milieux de six arêtes : il coupe le cube suivant un hexagone régulier.` },
        illustration: figHexagone,
      },
      {
        kind: 'para',
        text: R`À toi : trouve le plan médiateur du segment qui joint le sommet $A$ au centre $O'$ de la face $EFGH$. Indice : il coupe $[AE]$ au point situé à $\dfrac{3a}{4}$ de $A$, et passe par les milieux de $[BC]$ et de $[CD]$.`,
      },
      {
        kind: 'para',
        text: R`Le plan médiateur donne aussi une autre preuve pour le tétraèdre $MNPQ$ du point [[#critere-droites-orthogonales]]. $P$ et $Q$ sont à égale distance de $M$ et de $N$ : ils sont dans le plan médiateur de $[MN]$. Donc $(PQ)$ est dans ce plan, et $(PQ) \perp (MN)$.`,
      },
      {
        kind: 'exempleLibre',
        label: 'Pour aller plus loin — l\'Atomium',
        blocks: [
          { kind: 'para', text: R`L'Atomium, à Bruxelles, est formé de neuf boules. Huit d'entre elles ont leur centre aux sommets d'un cube. Ce cube est posé sur un sommet : une de ses diagonales est verticale. La neuvième boule est au centre du cube, sur cette diagonale.` },
          { kind: 'illustration', illustration: figAtomium },
          { kind: 'para', text: R`**a) Les trois boules reliées à la boule du haut.** Ce sont les trois sommets voisins du sommet du haut. On a démontré que la diagonale est perpendiculaire au plan de ces trois sommets. La diagonale est verticale : ce plan est donc horizontal.` },
          { kind: 'para', text: R`**b) Les milieux des six tubes du milieu.** Six tubes relient deux boules qui ne sont pas sur la diagonale verticale. Chacun relie un voisin de la boule du haut $U$ à un voisin de la boule du bas $V$.` },
          { kind: 'para', text: R`Le milieu d'un tel tube est à la distance $\sqrt{a^2 + \dfrac{a^2}{4}}$ de la boule du haut, par Pythagore dans un triangle rectangle en $U$. Il est à la même distance de la boule du bas, avec l'angle droit en $V$.` },
          { kind: 'para', text: R`Les six milieux sont donc dans le plan médiateur de la diagonale. Ce plan est perpendiculaire à la diagonale verticale, et il passe par la boule centrale : c'est un plan horizontal.` },
        ],
      },
      {
        kind: 'historique',
        titre: "Des cellules limitées par des plans médiateurs",
        text: R`Place quelques points dans l'espace. Autour de chacun, prends la zone des points de l'espace plus proches de lui que des autres. Entre deux points voisins, la frontière est un morceau de leur plan médiateur. On obtient des cellules, un peu comme dans une mousse de bulles. En 1850, l'Allemand **Peter Gustav Lejeune Dirichlet** utilise ces cellules dans le plan et dans l'espace, pour un problème sur les nombres entiers. En 1908, **Gueorgui Voronoï**, né en Ukraine, les étudie en toute dimension. On les appelle aujourd'hui « cellules de Voronoï ». Les physiciens s'en servent pour décrire les cristaux.`,
        image: {
          src: '/images/historique/dirichlet.jpg',
          alt: 'Portrait de Peter Gustav Lejeune Dirichlet',
          caption: "Peter Gustav Lejeune Dirichlet (1805–1859), lithographie d'époque.",
        },
      },
      {
        kind: 'application',
        titre: "Quelle antenne relais sert ton téléphone ?",
        text: R`Ton téléphone échange ses signaux avec une antenne relais. En gros, il choisit celle dont le signal est le plus fort, souvent la plus proche. Prends deux antennes $A$ et $B$. Les points à égale distance des deux forment le plan médiateur de $[AB]$. D'un côté de ce plan, l'antenne $A$ est la plus proche. De l'autre côté, c'est $B$. Avec toutes les antennes, l'espace est découpé en zones, une par antenne. Les ingénieurs s'en servent pour prévoir quelle antenne servira chaque endroit, même en haut d'une tour. En réalité, les immeubles et le relief affaiblissent le signal : les vraies frontières sont moins nettes.`,
        domaines: ['Télécommunications'],
        image: {
          src: '/images/application/cell-tower.jpg',
          alt: 'Antenne relais de téléphonie mobile',
          caption: 'Antenne relais de téléphonie mobile. Photo : Superbmust, CC BY-SA 3.0, via Wikimedia Commons.',
        },
      },
      {
        kind: 'entrainement',
        title: 'Détective d’erreurs : orthogonalité dans l’espace',
        generatorId: '56gen179',
        description: [
          'Le raisonnement d’un élève dans un cube contient une seule ligne fausse. Trouve-la, nomme l’erreur, puis corrige-la. L’erreur peut être une seule droite pour montrer qu’une droite est perpendiculaire à un plan. Ce peut être deux droites gauches dites parallèles, ou dites orthogonales sans preuve. Ou encore deux plans dits perpendiculaires sans raison, ou une distance mesurée sur une mauvaise droite. Ou un point en trop dans le plan médiateur.',
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 179. Détective d’erreurs : orthogonalité dans l’espace »',
      },
    ],
  },
]

export const recapItemsDistances: string[] = [
  R`**Distances** : $d(A, \alpha) = |AB|$, avec $B$ pied de la perpendiculaire à $\alpha$ par $A$. De même, $d(A, a) = |AB|$, avec $B$ pied de la perpendiculaire menée de $A$ à $a$. Entre deux droites gauches : la longueur de leur perpendiculaire commune entre elles.`,
  R`Dans un cube d'arête $a$ : $d(B, (AG)) = \dfrac{a\sqrt{6}}{3}$, $d(A, (BDE)) = \dfrac{a\sqrt{3}}{3}$, $d((DE), (CH)) = \dfrac{a\sqrt{3}}{3}$.`,
  R`**Plan médiateur** de $[AB]$ : le plan perpendiculaire à $(AB)$ par le milieu de $[AB]$. C'est le lieu des points à égale distance de $A$ et de $B$.`,
]

export const formulaireGroupesDistances: FormulaireGroupe[] = [
  {
    title: 'Distances',
    formulas: [
      { text: R`$d(A, \alpha) = |AB|$, $B$ pied de la perpendiculaire à $\alpha$ menée par $A$.` },
      { text: R`$d(A, a) = |AB|$, $B$ : $a$ perce le plan perpendiculaire à $a$ qui passe par $A$.` },
      { text: R`$d(a, b) = |EC|$, $(EC)$ perpendiculaire commune.`, condition: R`$=$ distance de n'importe quel point de $a$ au plan $\beta \supset b$, $\beta \parallel a$.` },
      { text: R`$V = \dfrac{1}{3} \cdot \text{aire de la base} \cdot \text{hauteur}$ (tétraèdre, pyramide).` },
    ],
  },
  {
    title: 'Cube d\'arête a',
    formulas: [
      { text: R`diagonale de face $a\sqrt{2}$, diagonale du cube $a\sqrt{3}$.` },
      { text: R`$d(B, (AG)) = \dfrac{a\sqrt{6}}{3}$ ; $d(A, (BDE)) = \dfrac{a\sqrt{3}}{3}$ ; $d(A, (BDHF)) = \dfrac{a\sqrt{2}}{2}$.` },
    ],
  },
  {
    title: 'Plan médiateur',
    formulas: [{ text: R`$|PA| = |PB|$ $\iff$ $P$ est dans le plan médiateur de $[AB]$.` }],
  },
]
