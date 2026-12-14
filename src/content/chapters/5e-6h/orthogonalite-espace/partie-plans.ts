import type { ChapterSection, FormulaireGroupe } from '../../../types'
import { figure3D, aretesPave, aretesPolyedre, pave, sommetsPave, milieu, entre, sub, add, mul, type V3 } from './figures'

/**
 * 5e (6h) — Orthogonalité dans l'espace, partie B « Plans perpendiculaires, perpendiculaire commune » (points 4 et 5).
 * Manuel du professeur : exploration 2 b (fenêtre basculante), exploration 3 (prisme) p. 313, exploration 4 p. 314,
 * synthèses 4 et 5 (9.5 à 9.7) p. 319–321, exercices 2, 3 et 4 p. 324–325 (reformulés ; sommets ABCDEFGH comme en 4e).
 * Démonstrations complètes, en douceur, repliables. Carte : 56gen128 (point 4). Atelier `perpendiculaire-commune-widget`.
 */

const R = String.raw

// ─────────────────────────────── figures ───────────────────────────────

/** Deux plans perpendiculaires : β horizontal, α vertical contenant d ⊥ β. */
const figPlansPerp = figure3D({
  plans: [
    { pts: [[0.6, 1.4, -1.4], [4.0, 1.4, -1.4], [4.0, 1.4, 1.9], [0.6, 1.4, 1.9]], style: 'ground' },
    { pts: [[0, 0, 0], [4.6, 0, 0], [4.6, 2.8, 0], [0, 2.8, 0]] },
  ],
  segments: [
    { de: [0.6, 1.4, 0], a: [4.0, 1.4, 0], ton: 'faint' },
    { de: [2.6, 1.4, -1.4], a: [2.6, 1.4, 1.9], ton: 'accent', cache: true },
  ],
  anglesDroits: [
    { sommet: [2.6, 1.4, 0], u: [1, 0, 0], v: [0, 0, 1], taille: 0.28, ton: 'accent' },
    { sommet: [2.6, 1.4, 0], u: [0, -1, 0], v: [0, 0, 1], taille: 0.28, ton: 'accent' },
  ],
  etiquettes: [
    { p: [2.6, 1.4, 1.9], texte: 'd', ton: 'accent', dx: 7, dy: 4 },
    { p: [0.6, 1.4, 1.9], texte: 'α', dx: 5, dy: 16 },
    { p: [4.6, 0, 0], texte: 'β', ton: 'plan', dx: -14, dy: -6 },
  ],
  caption: R`le plan $\alpha$ contient la droite $d$, perpendiculaire à $\beta$ : $\alpha \perp \beta$`,
})

/** Coin d'une pièce : α (mur de gauche), β (mur du fond), γ (sol), d = arête verticale du coin. */
const figCritereDeuxPlans = figure3D({
  plans: [
    { pts: [[0, 0, 0], [3.2, 0, 0], [3.2, 2.6, 0], [0, 2.6, 0]], style: 'ground' },
    { pts: [[0, 0, 0], [0, 2.6, 0], [0, 2.6, 2.2], [0, 0, 2.2]] },
    { pts: [[0, 2.6, 0], [3.2, 2.6, 0], [3.2, 2.6, 2.2], [0, 2.6, 2.2]] },
  ],
  segments: [
    { de: [0, 2.6, 0], a: [0, 2.6, 2.6], ton: 'accent' },
    { de: [0, 2.6, 0], a: [0, -0.3, 0], ton: 'good' },
    { de: [0, 2.6, 0], a: [3.5, 2.6, 0], ton: 'good' },
    { de: [0, 2.6, 1.3], a: [3.2, 2.6, 1.3], ton: 'bad', pointille: true },
  ],
  anglesDroits: [{ sommet: [0, 2.6, 0], u: [1, 0, 0], v: [0, -1, 0], taille: 0.3, ton: 'good' }],
  etiquettes: [
    { p: [0, 2.6, 2.6], texte: 'd', ton: 'accent', dx: 7, dy: 6 },
    { p: [0, -0.3, 0], texte: 'e', ton: 'good', dx: -14, dy: 4 },
    { p: [3.5, 2.6, 0], texte: 'f', ton: 'good', dx: 5, dy: 4 },
    { p: [3.2, 2.6, 1.3], texte: 'g', ton: 'bad', dx: 5, dy: 4 },
    { p: [0, 0.5, 2.0], texte: 'α', ton: 'plan', dx: 4, dy: 4 },
    { p: [2.6, 2.6, 2.0], texte: 'β', ton: 'plan', dx: 0, dy: 4 },
    { p: [2.6, 0.2, 0], texte: 'γ', dx: 0, dy: -6 },
  ],
  caption: R`$\alpha$ et $\beta$ se coupent suivant $d$ ; $\gamma \perp d$ les coupe suivant $e$ et $f$. Ici $e \perp f$, donc $\alpha \perp \beta$ ($g \subset \beta$ est perpendiculaire à $\alpha$)`,
})

/** Prisme droit à base quadrilatère (exploration 3). */
const PR: Record<string, V3> = {
  A: [0, 0, 0], B: [3, 0, 0], C: [3.7, 2.2, 0], D: [0.4, 2.5, 0],
}
PR.E = add(PR.A, [0, 0, 1.8])
PR.F = add(PR.B, [0, 0, 1.8])
PR.G = add(PR.C, [0, 0, 1.8])
PR.H = add(PR.D, [0, 0, 1.8])
const figPrisme = figure3D({
  plans: [{ pts: [PR.A, PR.B, PR.F, PR.E] }],
  segments: aretesPolyedre(['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'].map((c) => PR[c]), [
    [0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7],
  ]),
  points: sommetsPave(PR),
  caption: R`prisme droit : les arêtes latérales $[AE]$, $[BF]$, $[CG]$ et $[DH]$ sont perpendiculaires aux deux bases ; la face $ABFE$ est teintée`,
})

/** Parallélépipède de l'exercice 3 : faces BCGF et ADHE carrées. */
const P3 = pave(3, 1.6, 1.6)
const P3K = milieu(P3.B, P3.G)
const figPave3 = figure3D({
  plans: [{ pts: [P3.A, P3.B, P3.G, P3.H] }],
  segments: [
    ...aretesPave(P3),
    { de: P3.F, a: P3.C, ton: 'accent' },
    { de: P3.B, a: P3.G, ton: 'good' },
  ],
  anglesDroits: [{ sommet: P3K, u: sub(P3.C, P3K), v: sub(P3.G, P3K), taille: 0.2 }],
  points: sommetsPave(P3),
  caption: R`les faces $BCGF$ et $ADHE$ sont des carrés. $(FC) \perp (BG)$ et $(FC) \perp (AB)$ : $(FC)$ est perpendiculaire au plan $(ABGH)$, teinté`,
})

/** Construction de la perpendiculaire commune (synthèse 5). */
const UA: V3 = [1, 0.3, 0]
const PA0: V3 = [0.5, 1.0, 2]
const surA = (x: number): V3 => add(PA0, mul(x - 0.5, UA))
const surE = (x: number): V3 => [x, 1.0 + 0.3 * (x - 0.5), 0]
const KC = surE(3.5)
const UB: V3 = [-0.6, 1, 0]
const KB = add(KC, mul(2.0, UB))
const KA = surA(1.3)
const KD = surE(1.3)
const KE = surA(3.5)
const figConstruction = figure3D({
  hauteurMax: 320,
  plans: [
    { pts: [[0, -0.3, 0], [6, -0.3, 0], [6, 5.2, 0], [0, 5.2, 0]] },
    { pts: [surE(0.1), surE(5.8), add(surE(5.8), [0, 0, 2.9]), add(surE(0.1), [0, 0, 2.9])], style: 'planDashed' },
  ],
  segments: [
    { de: surA(0.1), a: surA(5.8), ton: 'accent' },
    { de: surE(0.1), a: surE(5.8), ton: 'faint' },
    { de: add(KC, mul(-0.4, UB)), a: add(KC, mul(2.8, UB)), ton: 'good' },
    { de: add(KB, mul(-1.4, UA)), a: add(KB, mul(2.2, UA)), ton: 'accent', pointille: true },
    { de: KA, a: KD, ton: 'ink' },
    { de: KC, a: add(KE, [0, 0, 0.6]), ton: 'bad' },
  ],
  anglesDroits: [
    { sommet: KE, u: mul(-1, UA), v: [0, 0, -1], taille: 0.25, ton: 'bad' },
    { sommet: KC, u: UB, v: [0, 0, 1], taille: 0.25, ton: 'bad' },
    { sommet: KD, u: UA, v: [0, 0, 1], taille: 0.22 },
  ],
  points: [
    { p: KA, nom: 'A', dx: -16, dy: -6 },
    { p: KD, nom: 'D', dx: -16, dy: 14 },
    { p: KB, nom: 'B', ton: 'good', dx: -18, dy: 4 },
    { p: KC, nom: 'C', ton: 'good', dx: 8, dy: 14 },
    { p: KE, nom: 'E', ton: 'accent', dx: -16, dy: -6 },
  ],
  etiquettes: [
    { p: surA(5.8), texte: 'a', ton: 'accent', dx: 5, dy: 4 },
    { p: add(KB, mul(2.2, UA)), texte: 'a′', ton: 'accent', dx: 5, dy: 4 },
    { p: add(KC, mul(2.8, UB)), texte: 'b', ton: 'good', dx: -14, dy: -4 },
    { p: surE(5.8), texte: 'e', dx: 5, dy: 10 },
    { p: add(KE, [0, 0, 0.6]), texte: 'p', ton: 'bad', dx: 6, dy: 4 },
    { p: entre(KA, KD, 0.5), texte: 'd', dx: -14, dy: 4 },
    { p: [6, -0.3, 0], texte: 'β', ton: 'plan', dx: -14, dy: -6 },
    { p: add(surE(0.1), [0, 0, 2.9]), texte: 'α', ton: 'plan', dx: 5, dy: 16 },
  ],
  caption: R`$\beta$ contient $b$ et $a' \parallel a$ ; $\alpha$ contient $a$ et $d \perp \beta$ ; $b$ perce $\alpha$ en $C$ ; dans $\alpha$, $p \perp a$ en $E$. La perpendiculaire commune est $p = (EC)$`,
})

/** Tétraèdre régulier SABC d'arête 2 (exploration 4) : M milieu de [AB], P milieu de [SC]. */
const R3 = Math.sqrt(3)
const TR: Record<string, V3> = { A: [0, R3, 0], B: [2, R3, 0], C: [1, 0, 0], S: [1, (2 * R3) / 3, 2 * Math.sqrt(2 / 3)] }
const TRM = milieu(TR.A, TR.B)
const TRP = milieu(TR.S, TR.C)
const figTetraRegulier = figure3D({
  largeur: 300,
  segments: [
    ...aretesPolyedre([TR.A, TR.B, TR.C, TR.S], [[0, 1, 2], [0, 1, 3], [1, 2, 3], [2, 0, 3]]),
    { de: TRM, a: TRP, ton: 'accent', pointille: true },
    { de: TR.S, a: TRM, ton: 'faint', pointille: true },
    { de: TR.C, a: TRM, ton: 'faint', pointille: true },
  ],
  anglesDroits: [
    { sommet: TRP, u: sub(TR.S, TRP), v: sub(TRM, TRP), taille: 0.14, ton: 'accent' },
    { sommet: TRM, u: sub(TR.B, TRM), v: sub(TRP, TRM), taille: 0.14, ton: 'accent' },
  ],
  points: [
    { p: TR.A, nom: 'A', dx: -16, dy: 4 },
    { p: TR.B, nom: 'B', dx: 7, dy: 4 },
    { p: TR.C, nom: 'C', dx: -4, dy: 18 },
    { p: TR.S, nom: 'S', dx: -4, dy: -10 },
    { p: TRM, nom: 'M', ton: 'accent', dx: -4, dy: -9 },
    { p: TRP, nom: 'P', ton: 'accent', dx: 7, dy: 4 },
  ],
  caption: R`tétraèdre régulier $SABC$ : $M$ milieu de $[AB]$, $P$ milieu de $[SC]$. Le segment $[MP]$ est à l'intérieur du solide`,
})

/** Deux cubes de l'exercice 4 : (EF) et (CH) ; (DH) et (CE). */
const C4 = pave(2, 2, 2)
const C4I: V3 = [0, 2, 1]
const C4K: V3 = [1, 1, 1]
const figCube4a = figure3D({
  largeur: 230,
  segments: [
    ...aretesPave(C4),
    { de: C4.E, a: C4.F, ton: 'accent' },
    { de: C4.C, a: C4.H, ton: 'good' },
    { de: C4.E, a: C4.H, ton: 'bad' },
  ],
  anglesDroits: [
    { sommet: C4.E, u: [1, 0, 0], v: [0, 1, 0], taille: 0.3, ton: 'bad' },
    { sommet: C4.H, u: [0, -1, 0], v: sub(C4.C, C4.H), taille: 0.3, ton: 'bad' },
  ],
  points: sommetsPave(C4),
  caption: R`$(EF)$ et $(CH)$ : la perpendiculaire commune est l'arête $(EH)$`,
})
const figCube4b = figure3D({
  largeur: 230,
  segments: [
    ...aretesPave(C4),
    { de: C4.D, a: C4.H, ton: 'accent', pointille: true },
    { de: C4.C, a: C4.E, ton: 'good' },
    { de: C4I, a: C4K, ton: 'bad' },
  ],
  points: [...sommetsPave(C4), { p: C4I, nom: 'I', ton: 'accent', dx: -14, dy: 4 }, { p: C4K, nom: 'K', ton: 'good', dx: 6, dy: 14 }],
  caption: R`$(DH)$ et $(CE)$ : la perpendiculaire commune est $(IK)$, avec $I$ milieu de $[DH]$ et $K$ centre du cube`,
})

// ─────────────────────────────── carte du générateur ───────────────────────────────

const carte128 = {
  kind: 'entrainement' as const,
  title: 'Plans perpendiculaires',
  generatorId: '56gen128',
  description: [
    'Dans un parallélépipède rectangle (avec parfois des faces carrées), un plan est donné par trois sommets. Trouve les plans qui lui sont perpendiculaires, ou le plan qui contient une droite donnée et qui est perpendiculaire à un autre. Justifie par une droite de l\'un perpendiculaire à l\'autre.',
  ],
  chantier: '5e-6h',
  whereLabel: '5e (6h) → « 128. Plans perpendiculaires »',
}

// ─────────────────────────────── points 4 et 5 ───────────────────────────────

export const sectionsPlans: ChapterSection[] = [
  // ═══════════════════════════════════════════════════════════════════════════════════════════
  // Point 4 — synthèse 4 (9.5, 9.6 démontré), exploration 2 b (fenêtre), exploration 3 (prisme), exercices 2 et 3.
  {
    id: 'plans-perpendiculaires',
    number: 4,
    title: 'Plans perpendiculaires',
    kicker: 'l\'un contient une droite perpendiculaire à l\'autre ; un plan perpendiculaire à leur droite commune le montre',
    titreCourt: 'Plans perpendiculaires',
    partie: 'Plans perpendiculaires, perpendiculaire commune',
    essentiel: [
      R`Deux plans sont **perpendiculaires** si l'un contient une droite perpendiculaire à l'autre. On note $\alpha \perp \beta$.`,
      R`**Critère** : deux plans sécants suivant $d$ sont perpendiculaires si et seulement si un plan $\gamma$ perpendiculaire à $d$ les coupe suivant deux droites perpendiculaires.`,
    ],
    enTroisPhrases: [
      R`Le mur d'une pièce est perpendiculaire au sol.`,
      R`Deux plans sont perpendiculaires quand l'un contient une droite perpendiculaire à l'autre.`,
      R`Pour le vérifier, coupe-les par un plan perpendiculaire à leur droite commune : l'angle obtenu doit être droit.`,
    ],
    cartes: [
      { question: R`Quand deux plans sont-ils perpendiculaires ?`, reponse: R`Quand l'un contient une droite perpendiculaire à l'autre.` },
      { question: R`Énonce le critère de perpendicularité de deux plans sécants suivant $d$.`, reponse: R`Ils sont perpendiculaires si et seulement si un plan $\gamma \perp d$ les coupe suivant deux droites perpendiculaires.` },
      { question: R`Dans un prisme droit $ABCDEFGH$, quand les faces $ABFE$ et $BCGF$ sont-elles perpendiculaires ?`, reponse: R`Si et seulement si $(AB) \perp (BC)$ : la base coupe les deux faces suivant $(AB)$ et $(BC)$.` },
      { question: R`Si deux plans sécants sont perpendiculaires à un même troisième, que dire de leur droite commune ?`, reponse: R`Elle est perpendiculaire à ce troisième plan.` },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`Un mur et le sol d'une pièce sont perpendiculaires. Pourquoi ? Le mur contient des droites verticales, comme l'arête d'un coin. Et une droite verticale est perpendiculaire au sol.`,
      },
      {
        kind: 'definition',
        label: 'Définition — plans perpendiculaires',
        items: [R`Deux plans sont **perpendiculaires** si et seulement si l'un contient une droite perpendiculaire à l'autre. On note $\alpha \perp \beta$.`],
      },
      { kind: 'illustration', illustration: figPlansPerp },
      {
        kind: 'intuition',
        label: 'Une porte et une fenêtre',
        text: R`Ouvre une porte : son axe reste vertical. Le plan de la porte contient donc toujours une droite perpendiculaire au sol : il est perpendiculaire au sol, quelle que soit l'ouverture. Une fenêtre basculante, elle, tourne autour d'un axe horizontal. Fermée, elle est verticale et perpendiculaire au sol. Penchée, son plan coupe encore le sol, mais il n'est plus perpendiculaire.`,
      },
      { kind: 'subheading', text: 'Explorer : un prisme droit' },
      {
        kind: 'para',
        text: R`Voici un **prisme** droit $ABCDEFGH$. Ses bases $ABCD$ et $EFGH$ sont des quadrilatères. Ses arêtes latérales $[AE]$, $[BF]$, $[CG]$ et $[DH]$ sont perpendiculaires aux deux bases.`,
      },
      { kind: 'illustration', illustration: figPrisme },
      {
        kind: 'list',
        items: [
          R`$(1)$ Les plans $(ABF)$ et $(BFC)$ sont perpendiculaires.`,
          R`$(2)$ Les droites $(AB)$ et $(BC)$ sont perpendiculaires.`,
          R`$(3)$ Les droites $(EF)$ et $(FG)$ sont perpendiculaires.`,
          R`$(4)$ Les droites $(EF)$ et $(FB)$ sont perpendiculaires.`,
          R`$(5)$ Les droites $(EB)$ et $(FG)$ sont orthogonales.`,
        ],
      },
      {
        kind: 'para',
        text: R`Laquelle de ces affirmations entraîne une autre ? Lesquelles sont équivalentes ? Le critère ci-dessous permet de répondre. On reviendra au prisme juste après.`,
      },
      {
        kind: 'rappel',
        label: 'Condition nécessaire, condition suffisante',
        items: [
          R`$P$ est une **condition suffisante** pour $Q$ si « $P$ vrai » entraîne « $Q$ vrai ».`,
          R`$P$ est une **condition nécessaire** pour $Q$ si « $Q$ vrai » entraîne « $P$ vrai ». Sans $P$, pas de $Q$.`,
          R`Si $P$ est à la fois nécessaire et suffisante pour $Q$, les deux affirmations sont **équivalentes** : on écrit « si et seulement si ».`,
        ],
      },
      {
        kind: 'definition',
        label: 'Critère de perpendicularité de deux plans',
        items: [
          R`Deux plans $\alpha$ et $\beta$ se coupent suivant une droite $d$. Ils sont perpendiculaires si et seulement si tout plan $\gamma$ perpendiculaire à $d$ les coupe suivant deux droites perpendiculaires.`,
        ],
      },
      { kind: 'illustration', illustration: figCritereDeuxPlans },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — le critère de perpendicularité de deux plans',
        blocks: [
          { kind: 'para', text: R`Notations : $\alpha \cap \beta = d$, $\gamma \perp d$, $\alpha \cap \gamma = e$ et $\beta \cap \gamma = f$. Les droites $e$ et $f$ passent par le point $O$ où $d$ perce $\gamma$.` },
          { kind: 'para', text: R`**Condition nécessaire.** Hypothèse en plus : $\alpha \perp \beta$. Thèse : $e \perp f$.` },
          { kind: 'para', text: R`**Étape 1.** Comme $\alpha \perp \beta$, le plan $\beta$ contient une droite $g$ perpendiculaire à $\alpha$. Alors $g$ est orthogonale à $e$ et à $d$, qui sont dans $\alpha$.` },
          { kind: 'para', text: R`**Étape 2.** Les droites $g$ et $d$ sont dans $\beta$, et orthogonales. Elles ne sont donc pas parallèles : elles sont sécantes.` },
          { kind: 'para', text: R`**Étape 3.** $e$ est dans $\gamma$, et $d \perp \gamma$ : donc $e$ est orthogonale à $d$. Ainsi, $e$ est orthogonale à $g$ et à $d$, deux droites sécantes de $\beta$. Par le critère de perpendicularité, $e \perp \beta$.` },
          { kind: 'para', text: R`**Étape 4.** $f$ est dans $\beta$ et passe par $O$, comme $e$. Donc $e \perp f$.` },
          { kind: 'para', text: R`**Condition suffisante.** Hypothèse en plus : $e \perp f$. Thèse : $\alpha \perp \beta$.` },
          { kind: 'para', text: R`$e$ est dans $\gamma$ et $d \perp \gamma$, donc $e$ est orthogonale à $d$. Et $e \perp f$. Les droites $d$ et $f$ sont dans $\beta$ et se coupent en $O$. Par le critère de perpendicularité, $e \perp \beta$.` },
          { kind: 'para', text: R`Le plan $\alpha$ contient la droite $e$, perpendiculaire à $\beta$ : $\alpha \perp \beta$.` },
        ],
      },
      {
        kind: 'astuce',
        label: 'Un seul plan suffit',
        text: R`La condition suffisante n'utilise qu'**un** plan $\gamma$ perpendiculaire à $d$. Pour montrer que deux plans sont perpendiculaires, il suffit donc d'en trouver un, bien placé : souvent une face du solide.`,
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — retour au prisme droit',
        blocks: [
          { kind: 'para', text: R`$(1) \iff (2)$. Les plans $(ABF)$ et $(BFC)$ se coupent suivant $(BF)$. La base $(ABC)$ est perpendiculaire à $(BF)$. Elle coupe les deux plans suivant $(AB)$ et $(BC)$. Par le critère, $(1)$ et $(2)$ sont équivalentes.` },
          { kind: 'para', text: R`$(2) \iff (3)$. On a $(EF) \parallel (AB)$ et $(FG) \parallel (BC)$. Les deux angles sont égaux : l'un est droit si et seulement si l'autre l'est.` },
          { kind: 'para', text: R`$(2) \iff (5)$. On a $(FG) \parallel (BC)$, et $(BC) \perp (BF)$ dans tous les cas. Si $(AB) \perp (BC)$, alors $(BC) \perp (ABFE)$, donc $(BC)$ est orthogonale à $(EB)$, et $(FG)$ aussi.` },
          { kind: 'para', text: R`Dans l'autre sens, si $(FG)$ est orthogonale à $(EB)$, alors $(BC)$ l'est aussi. $(BC)$ est orthogonale à $(EB)$ et à $(BF)$, sécantes en $B$ : $(BC) \perp (ABFE)$, donc $(BC) \perp (AB)$.` },
          { kind: 'para', text: R`$(4)$ est **toujours vraie** dans un prisme droit, car $(FB)$ est perpendiculaire à la base $EFGH$. C'est donc une condition nécessaire de chacune des autres, mais jamais une condition suffisante.` },
          { kind: 'para', text: R`**Bilan.** $(1)$, $(2)$, $(3)$ et $(5)$ sont équivalentes. Une condition nécessaire et suffisante pour que deux faces latérales voisines soient perpendiculaires : leurs arêtes de base forment un angle droit.` },
        ],
      },
      {
        kind: 'methode',
        label: 'Méthode — montrer que deux plans sont perpendiculaires',
        items: [
          R`**Par la définition** : trouve dans l'un des plans une droite perpendiculaire à l'autre. Pour cela, utilise le critère : deux droites sécantes de l'autre plan, orthogonales à cette droite.`,
          R`**Par le critère** : trouve la droite commune $d$ aux deux plans. Coupe-les par un plan $\gamma \perp d$, souvent une face du solide. Vérifie que les deux droites obtenues sont perpendiculaires.`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'Plans perpendiculaires dans un parallélépipède',
        formula: R`Dans le parallélépipède rectangle $ABCDEFGH$, les faces $BCGF$ et $ADHE$ sont des carrés. Trouve le plan qui contient $(DG)$ et qui est perpendiculaire à $(ABF)$. Puis le plan qui contient $(BG)$ et qui est perpendiculaire à $(ADH)$. Enfin, celui qui contient $(BG)$ et qui est perpendiculaire à $(AFC)$.`,
        steps: [
          { tag: '(DG) et (ABF)', text: R`$(ABF)$ est la face $ABFE$. L'arête $(AD)$ lui est perpendiculaire : $(AD) \perp (AB)$ et $(AD) \perp (AE)$. Le plan $(ADGF)$ contient $(DG)$ et $(AD)$ : c'est le plan cherché.` },
          { tag: '(BG) et (ADH)', text: R`$(ADH)$ est la face $ADHE$. L'arête $(AB)$ lui est perpendiculaire. Le plan $(ABGH)$ contient $(BG)$ et $(AB)$ : c'est le plan cherché.` },
          { tag: '(BG) et (AFC)', text: R`$BCGF$ est un carré : ses diagonales sont perpendiculaires, $(FC) \perp (BG)$. Et $(FC) \perp (AB)$, car $(AB) \perp (BCGF)$. Donc $(FC) \perp (ABGH)$.` },
          { tag: 'conclusion du 3e', text: R`Le plan $(AFC)$ contient $(FC)$, perpendiculaire à $(ABGH)$ : les deux plans sont perpendiculaires. Et $(ABGH)$ contient $(BG)$.` },
        ],
        result: { tag: 'résultats', text: R`$(ADGF)$, puis $(ABGH)$, puis encore $(ABGH)$.` },
        illustration: figPave3,
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — tous les plans perpendiculaires à (EFCD)',
        blocks: [
          { kind: 'para', text: R`Même parallélépipède. Les plans $(EFC)$ et $(FCD)$ sont le même plan $(EFCD)$, car $(EF) \parallel (DC)$. Quels plans formés de trois sommets lui sont perpendiculaires ?` },
          { kind: 'para', text: R`On vient de voir que $(BG) \perp (FC)$. De plus, $(BG)$ est orthogonale à $(EF)$, car $(EF) \parallel (AB)$. Donc $(BG) \perp (EFCD)$. La droite $(AH)$, parallèle à $(BG)$, l'est aussi.` },
          { kind: 'para', text: R`Tout plan qui contient $(BG)$ ou $(AH)$ convient : $(BCGF)$, $(ADHE)$, $(ABGH)$, $(BDG)$, $(BEG)$, $(ACH)$ et $(AFH)$. Il n'y en a pas d'autre. En effet, un plan perpendiculaire à $(EFCD)$ contient une droite perpendiculaire à $(EFCD)$, donc parallèle à $(BG)$. En passant en revue les plans formés de trois sommets, seuls ces sept-là en contiennent une.` },
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Pour aller plus loin — des propriétés à démontrer',
        blocks: [
          { kind: 'para', text: R`Voici des propriétés classiques. Chacune se démontre avec les définitions et les critères du chapitre. Une indication est donnée.` },
          {
            kind: 'list',
            items: [
              R`Si une droite est perpendiculaire à deux plans, ces plans sont parallèles. **Indication** : s'ils avaient un point commun, ce seraient deux plans perpendiculaires à la droite par ce point.`,
              R`Si deux plans sont parallèles, toute droite perpendiculaire à l'un est perpendiculaire à l'autre. **Indication** : deux droites sécantes de l'un ont leurs parallèles dans l'autre.`,
              R`Si deux droites sont parallèles, tout plan perpendiculaire à l'une est perpendiculaire à l'autre. **Indication** : seule la direction compte.`,
              R`Si deux plans sont perpendiculaires, toute droite perpendiculaire à l'un est parallèle à l'autre (ou incluse dans l'autre). **Indication** : deux droites perpendiculaires à un même plan sont parallèles.`,
              R`Si deux plans sont perpendiculaires, tout plan parallèle à l'un est perpendiculaire à l'autre.`,
              R`Deux plans sont parallèles si et seulement si l'un est perpendiculaire à une droite perpendiculaire à l'autre.`,
            ],
          },
          { kind: 'para', text: R`**Démontrons-en une.** Deux plans $\alpha$ et $\beta$ se coupent suivant $m$, et ils sont perpendiculaires à un même plan $\gamma$. Alors $m \perp \gamma$.` },
          { kind: 'para', text: R`**Étape 1.** Soit $P$ un point de $m$, et $n$ la perpendiculaire à $\gamma$ par $P$. Comme $\alpha \perp \gamma$, $\alpha$ contient une droite $g \perp \gamma$. La parallèle à $g$ par $P$ est dans $\alpha$, et elle est perpendiculaire à $\gamma$. Par un point, une seule perpendiculaire à un plan : c'est $n$. Donc $n \subset \alpha$.` },
          { kind: 'para', text: R`**Étape 2.** De la même façon, $n \subset \beta$. Ainsi $n$ est dans $\alpha$ et dans $\beta$ : c'est leur droite commune $m$. Donc $m \perp \gamma$.` },
        ],
      },
      carte128,
      {
        kind: 'historique',
        titre: "Monge dessine l'espace sur deux plans perpendiculaires",
        text: R`Vers 1765, le jeune **Gaspard Monge** dessine des plans de fortifications à l'école du génie militaire de Mézières, dans les Ardennes. Il invente une méthode pour représenter un objet de l'espace sur une feuille. On projette l'objet sur deux plans perpendiculaires : un plan horizontal et un plan vertical. Puis on rabat le plan vertical sur le plan horizontal, comme une porte qu'on ferme. Les deux vues tiennent alors sur une seule feuille : c'est une **épure**. L'armée garde longtemps cette méthode secrète. Monge l'enseigne enfin à tous en 1795, sous le nom de **géométrie descriptive**. Les plans d'architecte et les dessins techniques en sont les héritiers.`,
        image: {
          src: '/images/historique/monge.jpg',
          alt: 'Portrait de Gaspard Monge',
          caption: 'Gaspard Monge (1746–1818), fondateur de la géométrie descriptive.',
        },
      },
      {
        kind: 'application',
        titre: "Le laser en croix du carreleur",
        text: R`Pour poser du carrelage au mur, on utilise souvent un laser en croix. L'appareil projette deux nappes de lumière : un plan horizontal et un plan vertical. Sur le mur, elles dessinent une croix, avec un trait horizontal et un trait vertical. Comment l'appareil trouve-t-il la verticale ? Dans beaucoup de modèles, les lasers sont fixés sur un petit pendule, qui pend comme un fil à plomb. Le plan vertical contient donc une droite verticale, perpendiculaire au plan horizontal. Par définition, les deux nappes de lumière sont des plans perpendiculaires. Les carreaux posés le long des traits sont alors bien d'équerre.`,
        domaines: ['Construction', 'Bricolage'],
      },
    ],
  },

  // ═══════════════════════════════════════════════════════════════════════════════════════════
  // Point 5 — exploration 4 (tétraèdre régulier), synthèse 5 (9.7 : construction, existence, une seule), exercice 4.
  {
    id: 'perpendiculaire-commune',
    number: 5,
    title: 'Perpendiculaire commune à deux droites gauches',
    kicker: 'une seule droite coupe deux droites gauches à angle droit ; on la construit en trois étapes',
    titreCourt: 'Perpendiculaire commune',
    partie: 'Plans perpendiculaires, perpendiculaire commune',
    essentiel: [
      R`Deux droites gauches ont une et une seule **perpendiculaire commune** : une droite qui coupe chacune d'elles à angle droit.`,
      R`Construction : par $b$, le plan $\beta$ parallèle à $a$. Par $a$, le plan $\alpha$ perpendiculaire à $\beta$. La droite $b$ perce $\alpha$ en $C$. Par $C$, la perpendiculaire à $a$ dans $\alpha$.`,
    ],
    enTroisPhrases: [
      R`Deux droites gauches ne se coupent pas et ne sont pas parallèles.`,
      R`Une seule droite les coupe toutes les deux à angle droit : leur perpendiculaire commune.`,
      R`On la construit avec deux plans : $\beta$ parallèle à $a$, puis $\alpha$ perpendiculaire à $\beta$.`,
    ],
    cartes: [
      { question: R`Combien de perpendiculaires communes ont deux droites gauches ?`, reponse: R`Une et une seule.` },
      { question: R`Première étape de la construction de la perpendiculaire commune à $a$ et $b$ ?`, reponse: R`Construire par $b$ le plan $\beta$ parallèle à $a$ (par un point de $b$, la parallèle $a'$ à $a$).` },
      { question: R`Dans le cube $ABCDEFGH$, quelle est la perpendiculaire commune à $(EF)$ et $(CH)$ ?`, reponse: R`L'arête $(EH)$ : elle coupe $(EF)$ en $E$ et $(CH)$ en $H$, à angle droit.` },
      { question: R`Deux droites parallèles ont-elles une seule perpendiculaire commune ?`, reponse: R`Non, elles en ont une infinité. Le théorème parle de droites **gauches**.` },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`Deux droites gauches ne se coupent pas. Existe-t-il une droite qui coupe chacune d'elles à angle droit ? Une telle droite s'appelle une **perpendiculaire commune**.`,
      },
      { kind: 'subheading', text: 'Explorer : un tétraèdre régulier' },
      { kind: 'illustration', illustration: figTetraRegulier },
      {
        kind: 'exemple',
        badge: 'Les milieux de deux arêtes opposées',
        formula: R`$SABC$ est un tétraèdre régulier : ses six arêtes ont la même longueur $\ell$. $M$ est le milieu de $[AB]$, $P$ le milieu de $[SC]$. Montre que $(MP)$ est une perpendiculaire commune à $(AB)$ et $(SC)$.`,
        steps: [
          { tag: 'position', text: R`$(AB)$ et $(SC)$ sont deux arêtes opposées : elles sont gauches et orthogonales (point [[#critere-droites-orthogonales]]).` },
          { tag: '(MP) ⊥ (SC)', text: R`$[SM]$ et $[CM]$ sont des médianes de triangles équilatéraux de côté $\ell$ : $|SM| = |CM|$. Le triangle $SMC$ est isocèle en $M$, et $P$ est le milieu de $[SC]$. Donc $(MP) \perp (SC)$.` },
          { tag: '(MP) ⊥ (AB)', text: R`De même, $|AP| = |BP|$ : le triangle $APB$ est isocèle en $P$, et $M$ est le milieu de $[AB]$. Donc $(PM) \perp (AB)$.` },
        ],
        result: { tag: 'conclusion', text: R`$(MP)$ coupe $(AB)$ en $M$ et $(SC)$ en $P$, à angle droit : c'est une perpendiculaire commune.` },
      },
      {
        kind: 'definition',
        label: 'Théorème — la perpendiculaire commune',
        items: [R`Il existe une et une seule droite perpendiculaire à deux droites gauches données. On l'appelle leur **perpendiculaire commune**.`],
      },
      {
        kind: 'methode',
        label: 'Construction en trois étapes, pour deux droites gauches a et b',
        items: [
          R`Par $b$, construis le plan $\beta$ parallèle à $a$. Pour cela, prends un point $B$ de $b$ et mène par $B$ la parallèle $a'$ à $a$. Alors $\beta$ est le plan formé par $a'$ et $b$.`,
          R`Par $a$, construis le plan $\alpha$ perpendiculaire à $\beta$. Pour cela, prends un point $A$ de $a$ et mène par $A$ la perpendiculaire $d$ à $\beta$. Alors $\alpha$ est le plan formé par $a$ et $d$.`,
          R`La droite $b$ perce $\alpha$ en un point $C$. Par $C$, mène dans $\alpha$ la perpendiculaire $p$ à $a$. Elle coupe $a$ en $E$. La droite $p = (EC)$ est la perpendiculaire commune.`,
        ],
      },
      { kind: 'illustration', illustration: figConstruction },
      {
        kind: 'atelier',
        tag: 'perpendiculaire-commune-widget',
        label: 'Manipule toi-même : la perpendiculaire commune pas à pas',
        caption:
          'Choisis deux droites gauches dans le cube. Avance étape par étape. D\'abord le plan β parallèle à a qui contient b, puis le plan α perpendiculaire à β qui contient a. Ensuite le point de percée, puis la perpendiculaire commune et sa longueur. Reviens en arrière quand tu veux, et fais tourner le cube.',
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — la perpendiculaire commune existe',
        blocks: [
          { kind: 'para', text: R`**Hypothèse.** $a$ et $b$ sont deux droites gauches.` },
          { kind: 'para', text: R`**Thèse.** La droite $p$ obtenue par la construction est perpendiculaire à $a$ et à $b$.` },
          { kind: 'para', text: R`**Étape 1 — le plan** $\beta$. $a'$ et $b$ se coupent en $B$ : elles forment bien un plan $\beta$. Comme $a \parallel a'$ et $a' \subset \beta$, la droite $a$ est parallèle à $\beta$ ([[4e/geometrie-dans-espace#parallelisme]]). Et $a$ n'est pas incluse dans $\beta$ : sinon $a$ et $b$ seraient coplanaires.` },
          { kind: 'para', text: R`**Étape 2 — le plan** $\alpha$. $d$ et $a$ se coupent en $A$ : elles forment un plan $\alpha$. Il contient $d$, perpendiculaire à $\beta$ : donc $\alpha \perp \beta$. La droite $d$ perce $\beta$ en un point $D$.` },
          { kind: 'para', text: R`**Étape 3 — la droite commune** $e$. Les plans $\alpha$ et $\beta$ se coupent suivant une droite $e$, qui passe par $D$. Les droites $a$ et $e$ sont dans $\alpha$. Elles n'ont aucun point commun, car $a$ ne rencontre pas $\beta$. Donc $e \parallel a$.` },
          { kind: 'para', text: R`**Étape 4 —** $b$ **perce** $\alpha$. Sinon, $b$ ne rencontrerait pas $e$. Or $b$ et $e$ sont dans $\beta$ : elles seraient parallèles. Alors $b \parallel e \parallel a$ : impossible, car $a$ et $b$ sont gauches. Donc $b$ perce $\alpha$ en un point $C$, qui est sur $e$.` },
          { kind: 'para', text: R`**Étape 5 — la droite** $p$. Par $C$, on mène dans $\alpha$ la parallèle $p$ à $d$. Comme $d \perp \beta$, on a aussi $p \perp \beta$. Donc $p$ est perpendiculaire à $b$ et à $e$, en $C$.` },
          { kind: 'para', text: R`**Étape 6 —** $p$ **coupe** $a$ **à angle droit.** Dans le plan $\alpha$, $p \perp e$ et $a \parallel e$. Donc $p$ coupe $a$ en un point $E$, et $p \perp a$. La droite $p$ est donc perpendiculaire à $a$ et à $b$.` },
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — il n\'y a qu\'une perpendiculaire commune',
        blocks: [
          { kind: 'para', text: R`**Idée.** On suppose qu'il en existe une autre, $q$, et on arrive à une impossibilité.` },
          { kind: 'para', text: R`**Étape 1.** Soit $q$ une perpendiculaire commune à $a$ et $b$, différente de $p$. Elle coupe $a$ en $E'$ et $b$ en $C'$.` },
          { kind: 'para', text: R`**Étape 2.** $q \perp a$ et $a' \parallel a$, donc $q$ est orthogonale à $a'$. Et $q \perp b$. Les droites $a'$ et $b$ sont sécantes dans $\beta$ : par le critère, $q \perp \beta$. Comme $p \perp \beta$ aussi, $p \parallel q$ : deux droites perpendiculaires à un même plan sont parallèles.` },
          { kind: 'para', text: R`**Étape 3.** Les droites parallèles distinctes $p$ et $q$ forment un plan. Ce plan contient $E$ et $E'$, donc la droite $a$. Il contient aussi $C$ et $C'$, donc la droite $b$. Alors $a$ et $b$ seraient coplanaires : c'est impossible, car elles sont gauches.` },
          { kind: 'para', text: R`**Remarque.** $E \neq E'$ : sinon $p$ et $q$ seraient deux parallèles par le même point $E$, donc confondues. De même, $C \neq C'$.` },
        ],
      },
      {
        kind: 'exemple',
        badge: 'Perpendiculaires communes dans un cube',
        formula: R`Dans le cube $ABCDEFGH$, construis la perpendiculaire commune aux droites $(EF)$ et $(CH)$, puis aux droites $(DH)$ et $(CE)$.`,
        steps: [
          { tag: '(EF) et (CH)', text: R`L'arête $(EH)$ coupe $(EF)$ en $E$ : $(EH) \perp (EF)$ dans le carré $EFGH$. Elle coupe $(CH)$ en $H$ : $(EH) \perp (CDHG)$, car $(EH) \perp (HD)$ et $(EH) \perp (HG)$. Donc $(EH) \perp (CH)$.` },
          { tag: '(DH) et (CE)', text: R`Soit $I$ le milieu de $[DH]$ et $K$ le centre du cube, milieu de la diagonale $[CE]$. Par Pythagore, $|IC| = |IE|$ : les deux valent $\sqrt{a^2 + \frac{a^2}{4}}$, si $a$ est l'arête. Le triangle $ICE$ est isocèle en $I$ : $(IK) \perp (CE)$.` },
          { tag: 'suite', text: R`De plus, $(IK)$ est horizontale : $I$ et $K$ sont à la même hauteur, au milieu du cube. Donc $(IK) \perp (DH)$, qui est verticale.` },
        ],
        result: { tag: 'résultats', text: R`$(EH)$ pour $(EF)$ et $(CH)$ ; $(IK)$ pour $(DH)$ et $(CE)$.` },
      },
      { kind: 'illustrationGroup', items: [figCube4a, figCube4b] },
      {
        kind: 'attention',
        label: 'Seulement pour des droites gauches',
        text: R`Dans le cube, $(BC)$ et $(EH)$ sont parallèles. Toute droite du plan $(BCHE)$ perpendiculaire à $(BC)$ les coupe toutes les deux à angle droit : il y en a une infinité. De même pour $(DE)$ et $(CF)$. Avant de construire, vérifie que les droites sont gauches.`,
      },
      {
        kind: 'application',
        titre: "Deux bras de robot qui ne doivent pas se toucher",
        text: R`Dans une usine, deux bras de robot travaillent côte à côte. Le programme vérifie sans cesse qu'ils ne vont pas se heurter. Il voit chaque bras comme un segment, entouré d'un tube d'un certain rayon. Les axes des deux segments sont souvent deux droites gauches. Le programme cherche les deux points les plus proches, un sur chaque axe. Pour les droites entières, ce sont les deux pieds de la perpendiculaire commune. S'ils tombent sur les deux segments, ce sont bien les points cherchés. Si l'écart entre eux est plus petit que la somme des deux rayons, il y a danger. Le robot s'arrête ou change de trajet. Les jeux vidéo font le même calcul pour les chocs entre personnages.`,
        domaines: ['Robotique', 'Jeux vidéo'],
        image: {
          src: '/images/application/robot-arm.jpg',
          alt: 'Bras robotisés industriels KUKA sur une chaîne de montage',
          caption: 'Bras robotisés industriels KUKA. Photo : Mixabest, CC BY-SA 3.0, via Wikimedia Commons.',
        },
      },
    ],
  },
]

export const recapItemsPlans: string[] = [
  R`**Plans perpendiculaires** : $\alpha \perp \beta$ si l'un contient une droite perpendiculaire à l'autre. Critère : un plan perpendiculaire à leur droite commune les coupe suivant deux droites perpendiculaires.`,
  R`**Perpendiculaire commune** : deux droites gauches $a$ et $b$ en ont une seule. Construction : $\beta \supset b$, $\beta \parallel a$ ; $\alpha \supset a$, $\alpha \perp \beta$ ; $b$ perce $\alpha$ en $C$ ; par $C$, la perpendiculaire à $a$ dans $\alpha$.`,
]

export const formulaireGroupesPlans: FormulaireGroupe[] = [
  {
    title: 'Plans perpendiculaires',
    formulas: [
      { text: R`$\alpha \perp \beta$ : l'un contient une droite perpendiculaire à l'autre.` },
      { text: R`$\alpha \cap \beta = d$ : $\alpha \perp \beta$ $\iff$ un plan $\gamma \perp d$ les coupe suivant deux droites perpendiculaires.` },
    ],
  },
  {
    title: 'Perpendiculaire commune',
    formulas: [
      { text: R`Deux droites gauches ont une et une seule perpendiculaire commune.`, condition: R`Pas pour deux droites parallèles : il y en a une infinité.` },
      { text: R`$\beta \supset b$ avec $\beta \parallel a$, puis $\alpha \supset a$ avec $\alpha \perp \beta$ ; $b$ perce $\alpha$ en $C$ ; $p \subset \alpha$, $p \perp a$ par $C$.` },
    ],
  },
]
