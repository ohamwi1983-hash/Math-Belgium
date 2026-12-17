import type { ChapterSection, FormulaireGroupe } from '../../../types'
import { figure3D, aretesPave, sommetsPave, pave, entre, add, mul, R3, axesRepere, type V3 } from './figures'

/**
 * 5e (6h) — Géométrie analytique de l'espace, partie A « Droites de l'espace » (points 1 à 3).
 * Manuel : explorations 1, 2 et 4 p. 362–365, synthèses 1 à 4 (11.1) p. 370–373, exercices 1 c, 7 p. 405–407 (reformulés).
 * Base : 4e « Géométrie analytique plane », point « Point et vecteur directeur », passé à trois coordonnées.
 * Cartes (provisoires, alignées par le coordinateur) : 56gen153 (point 2), 56gen154 (point 3).
 */

const R = String.raw

// ─────────────────────────────── figures ───────────────────────────────

/** Une droite d, un point A, un vecteur directeur u et le point P tel que AP = λu (sans repère). */
const DA: V3 = [0.6, 0.4, 0.5]
const DU: V3 = [1.1, 0.9, 0.45]
const figDroite = figure3D({
  segments: [
    { de: entre(DA, add(DA, DU), -0.9), a: entre(DA, add(DA, DU), 3.6), ton: 'faint' },
    { de: DA, a: add(DA, mul(2.4, DU)), ton: 'accent', fleche: true },
    { de: add(DA, [0, 0, -1.1]), a: add(add(DA, [0, 0, -1.1]), DU), ton: 'good', fleche: true },
  ],
  points: [
    { p: DA, nom: 'A', dx: -6, dy: -10 },
    { p: add(DA, mul(2.4, DU)), nom: 'P', ton: 'accent', dx: 2, dy: -10 },
  ],
  etiquettes: [
    { p: add(DA, mul(3.6, DU)), texte: 'd', dx: 6, dy: 4 },
    { p: add(add(DA, [0, 0, -1.1]), mul(0.5, DU)), texte: 'u', ton: 'good', dx: 2, dy: 16 },
    { p: add(DA, mul(1.3, DU)), texte: 'λu', ton: 'accent', dx: -10, dy: -10 },
  ],
  caption: R`la droite $d$ est fixée par le point $A$ et la direction de $\vec{u}$. Chaque point $P$ de $d$ s'obtient en partant de $A$ et en avançant de $\lambda\vec{u}$ : $\vec{AP} = \lambda\vec{u}$`,
})

/** Pavé ABCDEFGH, diagonale [AG] et deux points de la droite (AG). */
const PV = pave(4, 2.4, 2)
const figDiagonale = figure3D({
  segments: [
    ...aretesPave(PV),
    { de: entre(PV.A, PV.G, -0.55), a: entre(PV.A, PV.G, 1.15), ton: 'faint', pointille: true },
    { de: PV.A, a: PV.G, ton: 'accent' },
  ],
  points: [
    ...sommetsPave(PV),
    { p: entre(PV.A, PV.G, 0.25), nom: 'P', ton: 'accent', dx: 6, dy: 14 },
    { p: entre(PV.A, PV.G, -0.5), nom: "P'", ton: 'good', dx: -8, dy: 16 },
  ],
  caption: R`sur la droite $(AG)$ : $\vec{AP} = \dfrac{1}{4}\vec{AG}$ place $P$ entre $A$ et $G$ ; $\vec{AP'} = -\dfrac{1}{2}\vec{AG}$ place $P'$ de l'autre côté de $A$`,
})

/** Le pavé de l'exploration : D à l'origine, A(1 ; 0 ; 0), C(0 ; 2 ; 0), H(0 ; 0 ; 3) ; la droite AG. */
const Q = { D: R3(0, 0, 0), A: R3(1, 0, 0), B: R3(1, 2, 0), C: R3(0, 2, 0), H: R3(0, 0, 3), E: R3(1, 0, 3), F: R3(1, 2, 3), G: R3(0, 2, 3) }
const axQ = axesRepere({ x: [0, 1.8], y: [0, 3], z: [0, 3.8], graduations: false })
const figRepereDiagonale = figure3D({
  segments: [
    ...axQ.segments,
    { de: Q.A, a: Q.B }, { de: Q.B, a: Q.C, ton: 'faint', pointille: true }, { de: Q.A, a: Q.E }, { de: Q.B, a: Q.F },
    { de: Q.E, a: Q.F }, { de: Q.F, a: Q.G }, { de: Q.G, a: Q.H }, { de: Q.H, a: Q.E }, { de: Q.C, a: Q.G, ton: 'faint', pointille: true },
    { de: Q.A, a: Q.G, ton: 'accent', fleche: true },
  ],
  points: [
    { p: Q.A, nom: 'A', dx: 6, dy: 18 },
    { p: Q.B, nom: 'B', dx: 4, dy: 16 },
    { p: Q.C, nom: 'C', dx: 4, dy: 14 },
    { p: Q.E, nom: 'E', dx: -16, dy: -4 },
    { p: Q.F, nom: 'F', dx: 6, dy: 14 },
    { p: Q.G, nom: 'G', ton: 'accent', dx: 6, dy: -6 },
    { p: Q.H, nom: 'H', dx: -16, dy: -6 },
  ],
  etiquettes: axQ.etiquettes,
  caption: R`le repère est posé sur les arêtes du pavé : $D$ est l'origine, $A(1\,;0\,;0)$, $C(0\,;2\,;0)$ et $H(0\,;0\,;3)$. Alors $G(0\,;2\,;3)$ et $\vec{AG}$ a pour composantes $(-1\,;2\,;3)$`,
})

// ─────────────────────────────── points 1 à 3 ───────────────────────────────

export const sectionsDroites: ChapterSection[] = [
  {
    id: 'vecteur-directeur-droite',
    number: 1,
    title: 'Vecteur directeur et équation vectorielle d\'une droite',
    kicker: 'un point et une direction : AP = λu',
    titreCourt: 'Équation vectorielle',
    partie: 'Droites de l\'espace',
    essentiel: [
      R`Un **vecteur directeur** de la droite $d$ est un vecteur non nul défini par deux points distincts de $d$. Tous ses multiples non nuls sont aussi des vecteurs directeurs de $d$.`,
      R`La droite $d$ qui passe par $A$, de vecteur directeur $\vec{u}$, est formée des points $P$ tels que $\vec{AP} = \lambda\vec{u}$, avec $\lambda$ réel. C'est son **équation vectorielle**.`,
    ],
    enTroisPhrases: [
      R`Une droite de l'espace est fixée par un point et une direction.`,
      R`La direction est donnée par un **vecteur directeur** $\vec{u}$, non nul.`,
      R`Les points de la droite vérifient $\vec{AP} = \lambda\vec{u}$ : chaque réel $\lambda$ donne un point.`,
    ],
    cartes: [
      { question: R`Écris l'équation vectorielle de la droite $d$ qui passe par $A$, de vecteur directeur $\vec{u}$.`, reponse: R`$d \equiv \vec{AP} = \lambda\vec{u}$, avec $\lambda \in \mathbb{R}$.` },
      { question: R`La droite $d$ passe par $A$ et $B$. Donne un vecteur directeur de $d$.`, reponse: R`$\vec{AB}$, ou n'importe quel multiple non nul de $\vec{AB}$.` },
      { question: R`Que représente $\lambda$ dans $\vec{AP} = \lambda\vec{u}$ ?`, reponse: R`Un réel, le **paramètre** : chaque valeur de $\lambda$ donne un point $P$ de la droite.` },
    ],
    utilise: [
      {
        cible: '5e-6h/geometrie-vectorielle#colinearite-alignement',
        poids: 'indispensable',
        rappel: R`Deux vecteurs non nuls sont **colinéaires** quand l'un est un multiple de l'autre : $\vec{v} = k\vec{u}$. Trois points $A$, $B$, $P$ sont alignés quand $\vec{AP}$ et $\vec{AB}$ sont colinéaires.`,
      },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`En 4e, tu as décrit une droite du plan avec un point et un vecteur directeur ([[4e/geometrie-analytique-plane#vectorielle-parametriques]]). Dans l'espace, l'idée reste la même. Une droite est fixée par **deux points distincts**, ou par **un point et une direction**.`,
      },
      {
        kind: 'intuition',
        label: 'Une vitesse constante',
        text: R`Un cycliste roule tout droit, à vitesse constante. Son vecteur-vitesse $\vec{v}$ dit dans quelle direction il va et de combien de mètres il avance chaque seconde. Au temps $t = 0$, il passe en $A$. Après $t$ secondes, il est en $P$, avec $\vec{AP} = t \cdot \vec{v}$. Quand $t$ change, $P$ se déplace sur une droite : celle qui passe par $A$ dans la direction de $\vec{v}$.`,
      },
      {
        kind: 'definition',
        label: 'Vecteur directeur d\'une droite',
        items: [
          R`Un **vecteur directeur** de la droite $d$ est un vecteur défini par deux points distincts de $d$. Il n'est donc jamais nul.`,
          R`Si $\vec{AB}$ est un vecteur directeur de $d$, tout multiple non nul $k\vec{AB}$ en est aussi un. Un représentant $\vec{CD}$ de ce vecteur peut même être hors de $d$ : $C$ et $D$ sont alors sur une droite parallèle à $d$.`,
        ],
      },
      {
        kind: 'para',
        text: R`Soit $d$ la droite qui passe par le point $A$, de vecteur directeur $\vec{u}$. Un point $P$ est sur $d$ exactement quand $A$, $P$ et la direction de $\vec{u}$ sont « alignés ». Autrement dit, quand $\vec{AP}$ est un multiple de $\vec{u}$.`,
      },
      { kind: 'illustration', illustration: figDroite },
      {
        kind: 'definition',
        label: 'Équation vectorielle d\'une droite',
        items: [
          R`$P \in d \iff \exists\, \lambda \in \mathbb{R},\ \vec{AP} = \lambda\,\vec{u}$.`,
          R`On écrit $d \equiv \vec{AP} = \lambda\vec{u}$. C'est l'**équation vectorielle** de $d$. Le réel $\lambda$ s'appelle le **paramètre**. Chaque valeur de $\lambda$ donne un point de $d$. Chaque point de $d$ correspond à une seule valeur de $\lambda$.`,
          R`Si $d$ passe par deux points distincts $A$ et $B$, on prend $\vec{u} = \vec{AB}$ : $d \equiv \vec{AP} = \lambda\vec{AB}$.`,
        ],
      },
      {
        kind: 'astuce',
        label: 'Lire λ sur la droite',
        text: R`Avec $\vec{AP} = \lambda\vec{AB}$ : $\lambda = 0$ donne $A$, $\lambda = 1$ donne $B$. Pour $\lambda$ entre $0$ et $1$, $P$ est sur le segment $[AB]$. Pour $\lambda > 1$, $P$ est au-delà de $B$. Pour $\lambda < 0$, $P$ est de l'autre côté de $A$.`,
      },
      {
        kind: 'exemple',
        badge: 'quatre droites dans un parallélépipède',
        formula: R`$ABCDEFGH$ est un parallélépipède ($E$ au-dessus de $A$, $F$ de $B$, $G$ de $C$, $H$ de $D$). Sur quelle droite se trouve $P$ si : (1) $\vec{AP} = \lambda\vec{AB}$ ; (2) $\vec{AP} = \lambda\vec{AC}$ ; (3) $\vec{AP} = \vec{AE} + \lambda\vec{AC}$ ; (4) $\vec{AP} = \vec{AB} + \lambda\vec{BH}$ ?`,
        steps: [
          { tag: '(1)', text: R`$P$ part de $A$ dans la direction de $\vec{AB}$ : $P$ est sur la droite $(AB)$.` },
          { tag: '(2)', text: R`De même, $P$ est sur la droite $(AC)$, une diagonale de la base.` },
          { tag: '(3)', text: R`Par Chasles, $\vec{AP} = \vec{AE} + \vec{EP}$. Donc $\vec{EP} = \lambda\vec{AC}$ : $P$ part de $E$ dans la direction de $\vec{AC}$. Or $\vec{AC} = \vec{EG}$. $P$ est sur la droite $(EG)$.` },
          { tag: '(4)', text: R`De même, $\vec{BP} = \lambda\vec{BH}$ : $P$ est sur la diagonale $(BH)$ du parallélépipède.` },
        ],
        result: { tag: 'à retenir', text: R`Le point de départ est celui qui précède « $+\,\lambda$ » ; la direction est le vecteur multiplié par $\lambda$.` },
      },
      {
        kind: 'exemple',
        badge: 'des points sur la diagonale [AG]',
        formula: R`Exprime $\vec{AP}$ en fonction de $\vec{AG}$. (a) $P$ est le milieu de $[AG]$. (b) $P$ est sur $[AG]$, deux fois plus loin de $A$ que de $G$. (c) $P$ est sur la droite $(AG)$, trois fois plus loin de $G$ que de $A$.`,
        steps: [
          { tag: '(a)', text: R`$\vec{AP} = \dfrac{1}{2}\vec{AG}$.` },
          { tag: '(b)', text: R`$|AP| = 2\,|PG|$ et $|AP| + |PG| = |AG|$. Donc $|AP| = \dfrac{2}{3}|AG|$ et $\vec{AP} = \dfrac{2}{3}\vec{AG}$.` },
          { tag: '(c), P entre A et G', text: R`$|PG| = 3\,|AP|$ et $|AP| + |PG| = |AG|$. Donc $4\,|AP| = |AG|$ et $\vec{AP} = \dfrac{1}{4}\vec{AG}$.` },
          { tag: '(c), A entre P et G', text: R`Cette fois, $|PG| = |PA| + |AG|$. Avec $|PG| = 3\,|PA|$, on trouve $2\,|PA| = |AG|$. $P$ est de l'autre côté de $A$ : $\vec{AP} = -\dfrac{1}{2}\vec{AG}$.` },
        ],
        result: { tag: 'deux réponses pour (c)', text: R`$\vec{AP} = \dfrac{1}{4}\vec{AG}$ ou $\vec{AP} = -\dfrac{1}{2}\vec{AG}$` },
        illustration: figDiagonale,
      },
      {
        kind: 'piege',
        label: 'Une droite n\'a pas qu\'une seule équation vectorielle',
        text: R`On peut partir de n'importe quel point de $d$ et prendre n'importe quel vecteur directeur. $\vec{AP} = \lambda\vec{u}$ et $\vec{BP} = \lambda\,(-3\vec{u})$ décrivent la même droite si $B$ est sur $d$. Seule la valeur de $\lambda$ associée à un point change.`,
      },
    ],
  },
  {
    id: 'equations-parametriques-droite',
    number: 2,
    title: 'Équations paramétriques d\'une droite',
    kicker: 'x = x_A + λx_u, et de même pour y et z',
    titreCourt: 'Équations paramétriques',
    partie: 'Droites de l\'espace',
    essentiel: [
      R`Dans un repère, $\vec{AP} = \lambda\vec{u}$ donne trois égalités, une par coordonnée : $x = x_A + \lambda x_u$, $y = y_A + \lambda y_u$, $z = z_A + \lambda z_u$. Ce sont des **équations paramétriques** de la droite.`,
      R`Un point est sur la droite quand une même valeur de $\lambda$ vérifie les trois égalités.`,
    ],
    enTroisPhrases: [
      R`Dans un repère, l'équation vectorielle devient trois égalités, une par coordonnée.`,
      R`On écrit $x = x_A + \lambda x_u$, et de même pour $y$ et $z$.`,
      R`Un point est sur la droite si le même $\lambda$ convient pour les trois coordonnées.`,
    ],
    cartes: [
      { question: R`Équations paramétriques de la droite par $A(2\,;3\,;9)$ et $B(4\,;5\,;2)$ ?`, reponse: R`$\vec{AB}\begin{pmatrix} 2 \\ 2 \\ -7 \end{pmatrix}$ : $\begin{cases} x = 2 + 2\lambda \\ y = 3 + 2\lambda \\ z = 9 - 7\lambda \end{cases}$` },
      { question: R`Comment savoir si un point $M$ est sur une droite donnée par des équations paramétriques ?`, reponse: R`On cherche $\lambda$ avec une coordonnée, puis on vérifie que ce même $\lambda$ convient pour les deux autres.` },
      { question: R`Lis un point et un vecteur directeur de $\begin{cases} x = 1 + \lambda \\ y = -1 + 2\lambda \\ z = 1 - \lambda \end{cases}$.`, reponse: R`Le point $(1\,;-1\,;1)$ et le vecteur $\begin{pmatrix} 1 \\ 2 \\ -1 \end{pmatrix}$.` },
    ],
    utilise: [
      {
        cible: '5e-6h/geometrie-vectorielle#composantes',
        poids: 'indispensable',
        rappel: R`Dans un repère, $\vec{AB}\begin{pmatrix} x_B-x_A \\ y_B-y_A \\ z_B-z_A \end{pmatrix}$ : « arrivée moins départ ». On multiplie un vecteur par un réel composante par composante.`,
      },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`Place maintenant un repère de l'espace. Le point $A$ a pour coordonnées $(x_A\,;y_A\,;z_A)$ et le vecteur directeur $\vec{u}$ a pour composantes $(x_u\,;y_u\,;z_u)$. Un point $P(x\,;y\,;z)$ est sur $d$ quand $\vec{AP} = \lambda\vec{u}$ pour un réel $\lambda$.`,
      },
      {
        kind: 'para',
        text: R`Écris cette égalité avec les composantes : $\begin{pmatrix} x - x_A \\ y - y_A \\ z - z_A \end{pmatrix} = \lambda\begin{pmatrix} x_u \\ y_u \\ z_u \end{pmatrix}$. Deux vecteurs sont égaux quand leurs trois composantes sont égales. On obtient trois égalités.`,
      },
      {
        kind: 'definition',
        label: 'Équations paramétriques d\'une droite',
        items: [
          R`La droite $d$ qui passe par $A(x_A\,;y_A\,;z_A)$, de vecteur directeur $\vec{u}\begin{pmatrix} x_u \\ y_u \\ z_u \end{pmatrix}$, a pour **équations paramétriques** :`,
          R`$d \equiv \begin{cases} x = x_A + \lambda\, x_u \\ y = y_A + \lambda\, y_u \\ z = z_A + \lambda\, z_u \end{cases}$ avec $\lambda \in \mathbb{R}$.`,
          R`On lit tout de suite un point de $d$ (les nombres sans $\lambda$) et un vecteur directeur (les nombres devant $\lambda$).`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'la droite par deux points',
        formula: R`Écris des équations paramétriques de la droite $d$ qui passe par $A(2\,;3\,;9)$ et $B(4\,;5\,;2)$.`,
        steps: [
          { tag: 'vecteur directeur', text: R`$\vec{u} = \vec{AB}\begin{pmatrix} 4-2 \\ 5-3 \\ 2-9 \end{pmatrix} = \begin{pmatrix} 2 \\ 2 \\ -7 \end{pmatrix}$` },
          { tag: 'point de départ', text: R`$A(2\,;3\,;9)$` },
        ],
        result: { tag: 'équations paramétriques', text: R`$d \equiv \begin{cases} x = 2 + 2\lambda \\ y = 3 + 2\lambda \\ z = 9 - 7\lambda \end{cases}$` },
      },
      {
        kind: 'exemple',
        badge: 'un point est-il sur la droite ?',
        formula: R`Avec la même droite $d$, les points $M(-2\,;-1\,;23)$ et $N(6\,;7\,;-4)$ sont-ils sur $d$ ?`,
        steps: [
          { tag: 'M, première coordonnée', text: R`$2 + 2\lambda = -2$ donne $\lambda = -2$.` },
          { tag: 'M, contrôle', text: R`$y = 3 + 2 \cdot (-2) = -1$ ✓ et $z = 9 - 7 \cdot (-2) = 23$ ✓. Le même $\lambda$ convient trois fois : $M \in d$.` },
          { tag: 'N, première coordonnée', text: R`$2 + 2\lambda = 6$ donne $\lambda = 2$.` },
          { tag: 'N, contrôle', text: R`$y = 3 + 4 = 7$ ✓, mais $z = 9 - 14 = -5 \neq -4$ ✗. Aucun $\lambda$ ne convient trois fois : $N \notin d$.` },
        ],
        result: { tag: 'résultat', text: R`$M \in d$ (pour $\lambda = -2$) ; $N \notin d$` },
      },
      {
        kind: 'exemple',
        badge: 'une diagonale dans un repère',
        formula: R`Le repère est posé sur les arêtes d'un pavé : $D(0\,;0\,;0)$, $A(1\,;0\,;0)$, $C(0\,;2\,;0)$ et $H(0\,;0\,;3)$. Le point $P(x\,;y\,;z)$ vérifie $\vec{AP} = \lambda\vec{AG}$. Exprime $x$, $y$ et $z$ en fonction de $\lambda$.`,
        steps: [
          { tag: 'le sommet G', text: R`$G$ est au-dessus de $C$, à la hauteur de $H$ : $G(0\,;2\,;3)$.` },
          { tag: 'composantes', text: R`$\vec{AG}\begin{pmatrix} -1 \\ 2 \\ 3 \end{pmatrix}$ et $\vec{AP}\begin{pmatrix} x - 1 \\ y \\ z \end{pmatrix}$.` },
          { tag: 'égaler', text: R`$x - 1 = -\lambda$, $y = 2\lambda$ et $z = 3\lambda$.` },
        ],
        result: { tag: 'la droite (AG)', text: R`$\begin{cases} x = 1 - \lambda \\ y = 2\lambda \\ z = 3\lambda \end{cases}$` },
        illustration: figRepereDiagonale,
      },
      {
        kind: 'atelier',
        tag: 'droite-espace-widget',
        label: 'Manipule toi-même : une droite de l\'espace',
        caption:
          'Règle le point A et le vecteur directeur u, puis fais glisser λ. Le point P parcourt la droite ; ses coordonnées suivent les équations paramétriques. ' +
          'Fais tourner la figure pour voir la droite sous tous les angles.',
      },
      {
        kind: 'piege',
        label: 'Le même paramètre pour les trois coordonnées',
        text: R`Pour tester un point, il ne suffit pas de trouver un $\lambda$ pour chaque coordonnée. Il faut **le même** $\lambda$ pour les trois. Avec $N(6\,;7\,;-4)$, on trouve $\lambda = 2$ pour $x$ et pour $y$, mais $\lambda = \dfrac{13}{7}$ pour $z$ : $N$ n'est pas sur $d$.`,
      },
      {
        kind: 'astuce',
        label: 'Plusieurs systèmes pour une même droite',
        text: R`$\begin{cases} x = 4 + \mu \\ y = 5 + \mu \\ z = 2 - 3{,}5\mu \end{cases}$ décrit aussi la droite $(AB)$ ci-dessus. Le point de départ est $B$ et le vecteur directeur vaut $\dfrac{1}{2}\vec{AB}$. Deux systèmes décrivent la même droite quand leurs vecteurs directeurs sont colinéaires et qu'un point de l'un vérifie l'autre.`,
      },
      {
        kind: 'application',
        titre: "La buse d'une imprimante 3D suit une droite paramétrée",
        text: R`Une imprimante 3D dépose un fil de plastique fondu, couche par couche. Le fichier d'impression est une longue liste d'ordres. Un ordre typique dit : « va en ligne droite jusqu'au point $B$ ». La buse part du point $A$ où elle se trouve. Le programme de l'imprimante calcule alors ses positions $x = x_A + \lambda(x_B - x_A)$, et de même pour $y$ et $z$. Le vecteur directeur est $\vec{AB}$. Le paramètre $\lambda$ grandit avec le temps, de $0$ (au départ, en $A$) à $1$ (à l'arrivée, en $B$). Une pièce entière demande des milliers de segments mis bout à bout. Les machines qui découpent le bois ou le métal fonctionnent de la même façon.`,
        domaines: ['Fabrication', 'Informatique'],
      },
      {
        kind: 'entrainement',
        title: "Équations d'une droite de l'espace",
        generatorId: '56gen153',
        description: ["Écris les équations d'une droite de l'espace à partir d'un point et d'un vecteur directeur, ou de deux points. Dis si un point est sur la droite."],
        chantier: '5e-6h',
        whereLabel: "5e (6h) → « 153. Équations d'une droite de l'espace »",
      },
    ],
  },
  {
    id: 'equations-cartesiennes-droite',
    number: 3,
    title: 'Équations cartésiennes d\'une droite',
    kicker: 'éliminer λ : deux équations sans paramètre',
    titreCourt: 'Équations cartésiennes',
    partie: 'Droites de l\'espace',
    essentiel: [
      R`En éliminant $\lambda$ des équations paramétriques, on obtient des **équations cartésiennes** de la droite : deux équations en $x$, $y$, $z$, sans paramètre.`,
      R`Si $x_u$, $y_u$, $z_u$ ne sont pas nuls : $\dfrac{x - x_A}{x_u} = \dfrac{y - y_A}{y_u} = \dfrac{z - z_A}{z_u}$. Une composante nulle donne une équation simple, comme $x = x_A$.`,
      R`Dans l'autre sens, on prend une coordonnée comme paramètre, par exemple $z = \lambda$, et on exprime les deux autres.`,
    ],
    enTroisPhrases: [
      R`Des **équations cartésiennes** décrivent la droite sans paramètre.`,
      R`On les obtient en isolant $\lambda$ dans chaque équation paramétrique, puis en égalant.`,
      R`Si une composante du vecteur directeur est nulle, la coordonnée correspondante est fixe.`,
    ],
    cartes: [
      { question: R`Équations cartésiennes de la droite par $A(8\,;3\,;2)$, de vecteur directeur $\begin{pmatrix} 2 \\ 0 \\ 1 \end{pmatrix}$ ?`, reponse: R`$\begin{cases} x - 2z = 4 \\ y = 3 \end{cases}$` },
      { question: R`Que devient la droite si $x_u = y_u = 0$ ?`, reponse: R`$x = x_A$ et $y = y_A$ : une droite parallèle à l'axe $Oz$.` },
      { question: R`Comment passer des équations cartésiennes aux équations paramétriques ?`, reponse: R`On prend une coordonnée comme paramètre (par exemple $z = \lambda$) et on résout le système en $x$ et $y$.` },
      { question: R`Équations cartésiennes de l'axe $Ox$ ?`, reponse: R`$\begin{cases} y = 0 \\ z = 0 \end{cases}$` },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`Les équations paramétriques contiennent un paramètre $\lambda$. Pour décrire la droite **sans** paramètre, on élimine $\lambda$. Les égalités obtenues sont des **équations cartésiennes** de la droite. Il en faut deux : une seule équation en $x$, $y$, $z$ décrit un plan, comme tu le verras au point [[#equation-cartesienne-plan]].`,
      },
      {
        kind: 'definition',
        label: 'Trois cas, selon les composantes de u',
        items: [
          R`**Aucune composante nulle** ($x_u \neq 0$, $y_u \neq 0$, $z_u \neq 0$) : on isole $\lambda$ dans chaque équation. $d \equiv \dfrac{x - x_A}{x_u} = \dfrac{y - y_A}{y_u} = \dfrac{z - z_A}{z_u}$.`,
          R`**Une composante nulle**, par exemple $x_u = 0$ : la première équation devient $x = x_A$, sans $\lambda$. On garde $d \equiv \begin{cases} x = x_A \\ \dfrac{y - y_A}{y_u} = \dfrac{z - z_A}{z_u} \end{cases}$. C'est pareil si c'est $y_u$ ou $z_u$ qui est nul.`,
          R`**Deux composantes nulles**, par exemple $x_u = y_u = 0$ : $d \equiv \begin{cases} x = x_A \\ y = y_A \end{cases}$. La droite est parallèle à l'axe $Oz$.`,
        ],
      },
      {
        kind: 'intuition',
        label: 'Pourquoi on oublie la troisième équation',
        text: R`Dans le dernier cas, il reste $z - z_A = \lambda z_u$. Pour n'importe quel point de l'espace, cette égalité est vraie pour une valeur de $\lambda$ : celle qu'on trouve en isolant $\lambda$. Elle n'impose donc rien. Dans les autres cas, on ne peut pas faire pareil. Il y a plusieurs égalités avec $\lambda$, et il faut **le même** $\lambda$ pour toutes.`,
      },
      {
        kind: 'exemple',
        badge: 'les trois cas',
        formula: R`Écris des équations cartésiennes de trois droites. (a) Par $A(2\,;-1\,;3)$, de vecteur directeur $\vec{u}(-1\,;2\,;-1)$. (b) Par $A(8\,;3\,;2)$, de vecteur directeur $\vec{v}(2\,;0\,;1)$. (c) Par $A(2\,;5\,;-1)$ et $B(2\,;5\,;4)$.`,
        steps: [
          { tag: '(a) aucune composante nulle', text: R`$\dfrac{x - 2}{-1} = \dfrac{y + 1}{2} = \dfrac{z - 3}{-1}$` },
          { tag: '(b) y_v = 0', text: R`$y = 3$ et $\dfrac{x - 8}{2} = z - 2$. On chasse le dénominateur : $x - 8 = 2z - 4$, soit $x - 2z = 4$.` },
          { tag: '(c) vecteur directeur', text: R`$\vec{AB}\begin{pmatrix} 0 \\ 0 \\ 5 \end{pmatrix}$ : deux composantes nulles.` },
          { tag: '(c) équations', text: R`$x = 2$ et $y = 5$. Cette droite est parallèle à l'axe $Oz$.` },
        ],
        result: { tag: 'résultat', text: R`(b) $\begin{cases} x - 2z = 4 \\ y = 3 \end{cases}$ ; (c) $\begin{cases} x = 2 \\ y = 5 \end{cases}$` },
      },
      {
        kind: 'featureTable',
        caption: 'Les axes du repère et les droites qui leur sont parallèles.',
        headers: ['Droite', 'Équations cartésiennes'],
        rows: [
          ['axe Ox', R`$y = 0$ et $z = 0$`],
          ['axe Oy', R`$x = 0$ et $z = 0$`],
          ['axe Oz', R`$x = 0$ et $y = 0$`],
          ['parallèle à Oz, par (1 ; 2 ; 3)', R`$x = 1$ et $y = 2$`],
          ['perpendiculaire au plan xOz, par (−1 ; 2 ; 4)', R`$x = -1$ et $z = 4$ (direction de l'axe $Oy$)`],
        ],
      },
      {
        kind: 'exemple',
        badge: 'éliminer λ dans un système',
        formula: R`Élimine $\lambda$ dans $\begin{cases} x = 1 + \lambda \\ y = -1 + 2\lambda \\ z = 1 - \lambda \end{cases}$. Que décrivent les équations obtenues ?`,
        steps: [
          { tag: 'isoler λ', text: R`La première équation donne $\lambda = x - 1$.` },
          { tag: 'remplacer', text: R`$y = -1 + 2(x - 1) = 2x - 3$ et $z = 1 - (x - 1) = 2 - x$.` },
        ],
        result: { tag: 'équations cartésiennes', text: R`$\begin{cases} 2x - y = 3 \\ x + z = 2 \end{cases}$ : la droite par $(1\,;-1\,;1)$, de vecteur directeur $(1\,;2\,;-1)$` },
      },
      { kind: 'subheading', text: 'Dans l\'autre sens : des équations cartésiennes aux équations paramétriques' },
      {
        kind: 'methode',
        label: 'Méthode — prendre une coordonnée comme paramètre',
        items: [
          R`Choisis une coordonnée qui apparaît dans les deux équations, par exemple $z$, et pose $z = \lambda$.`,
          R`Le système devient un système de deux équations en $x$ et $y$. Résous-le : $x$ et $y$ s'écrivent avec $\lambda$.`,
          R`Écris les trois égalités. Les nombres devant $\lambda$ donnent un vecteur directeur.`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'de cartésiennes à paramétriques',
        formula: R`Écris des équations paramétriques de la droite $d \equiv \begin{cases} 2x + 3y - z = 1 \\ x + y + z = 2 \end{cases}$.`,
        steps: [
          { tag: 'poser z = λ', text: R`$\begin{cases} 2x + 3y = 1 + \lambda \\ x + y = 2 - \lambda \end{cases}$` },
          { tag: 'substituer', text: R`$x = 2 - \lambda - y$, donc $2(2 - \lambda - y) + 3y = 1 + \lambda$. D'où $y = -3 + 3\lambda$.` },
          { tag: 'revenir à x', text: R`$x = 2 - \lambda - (-3 + 3\lambda) = 5 - 4\lambda$.` },
          { tag: 'contrôle', text: R`Avec $\lambda = 1$ : $(1\,;0\,;1)$. $2 + 0 - 1 = 1$ ✓ et $1 + 0 + 1 = 2$ ✓.` },
        ],
        result: { tag: 'équations paramétriques', text: R`$d \equiv \begin{cases} x = 5 - 4\lambda \\ y = -3 + 3\lambda \\ z = \lambda \end{cases}$, de vecteur directeur $\begin{pmatrix} -4 \\ 3 \\ 1 \end{pmatrix}$` },
      },
      {
        kind: 'attention',
        label: 'Le bon choix de paramètre',
        text: R`Si une coordonnée est fixe sur la droite (par exemple $y = 3$), ne la prends pas comme paramètre. Choisis une coordonnée qui varie le long de la droite.`,
      },
      {
        kind: 'entrainement',
        title: 'Droite donnée par deux plans',
        generatorId: '56gen154',
        description: ["Passe des équations cartésiennes d'une droite à ses équations paramétriques. Écris une droite perpendiculaire à un plan."],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 154. Droite donnée par deux plans »',
      },
    ],
  },
]

export const recapItemsDroites: string[] = [
  R`Droite par $A$, de vecteur directeur $\vec{u} \neq \vec{0}$ — équation vectorielle $\vec{AP} = \lambda\vec{u}$ ; équations paramétriques $x = x_A + \lambda x_u$, $y = y_A + \lambda y_u$, $z = z_A + \lambda z_u$.`,
  R`Équations cartésiennes — on élimine $\lambda$ : $\dfrac{x - x_A}{x_u} = \dfrac{y - y_A}{y_u} = \dfrac{z - z_A}{z_u}$ ; une composante nulle donne une coordonnée fixe. Dans l'autre sens, on pose $z = \lambda$.`,
]

export const formulaireGroupesDroites: FormulaireGroupe[] = [
  {
    title: 'Droites de l\'espace',
    formulas: [
      { text: R`$\vec{AP} = \lambda\vec{u}$`, condition: R`équation vectorielle, $\lambda \in \mathbb{R}$` },
      { text: R`$\begin{cases} x = x_A + \lambda x_u \\ y = y_A + \lambda y_u \\ z = z_A + \lambda z_u \end{cases}$`, condition: 'équations paramétriques' },
      { text: R`$\dfrac{x - x_A}{x_u} = \dfrac{y - y_A}{y_u} = \dfrac{z - z_A}{z_u}$`, condition: R`équations cartésiennes si $x_u$, $y_u$, $z_u \neq 0$` },
    ],
  },
]
