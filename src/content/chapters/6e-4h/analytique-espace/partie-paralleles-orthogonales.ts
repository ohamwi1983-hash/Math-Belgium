import type { ChapterSection } from '../../../types'
import { figOrthogonales } from './figures'

/**
 * 6e (4h) — Géométrie analytique de l'espace, partie « Parallélisme et orthogonalité » (points 6 et 7).
 * Manuel 4h : synthèses 7 (4.3 droites orthogonales, droites gauches, exemple du parallélépipède rectangle ; coquille
 * « deux droites dont orthogonales » non recopiée) et 8 (tableau parallélisme ⁄ orthogonalité, conséquences : plans
 * parallèles ⇔ coefficients proportionnels, confondus si d = kd′ ; perpendiculaires ⇔ aa′ + bb′ + cc′ = 0), exercices 8,
 * 11 série 1 c, 14, 16 a et c, 17 (reformulés ; ex. 16 a : parallèle et non incluse ; 16 c : m = −3 ; 17 a : m = −8 ;
 * 17 b : m = 2). Jamais « produit scalaire » : la relation entre les composantes de vecteurs orthogonaux renvoie au
 * chapitre « Calcul vectoriel dans l'espace ». Cartes (provisoires) : 64gen49 (point 7).
 */

const R = String.raw
const CH = '6e-4h'
const OU = '6e (4h) → « 4. Géométrie analytique de l\'espace »'

export const sectionsParallelesOrthogonales: ChapterSection[] = [
  // ───────────────────────────── point 6 ─────────────────────────────
  {
    id: 'droites-orthogonales',
    number: 6,
    title: 'Droites orthogonales dans l’espace',
    kicker: 'des parallèles menées par un même point sont perpendiculaires',
    titreCourt: 'Droites orthogonales',
    partie: 'Parallélisme et orthogonalité',
    essentiel: [
      R`Deux droites de l'espace sont **orthogonales** si leurs parallèles menées par un même point sont perpendiculaires. Si elles sont coplanaires, elles sont perpendiculaires ; sinon, ce sont des droites gauches.`,
      R`Deux droites sont orthogonales si et seulement si leurs vecteurs directeurs sont orthogonaux : $x_u x_v + y_u y_v + z_u z_v = 0$.`,
    ],
    enTroisPhrases: [
      R`Deux droites orthogonales ont des directions à angle droit, même si elles ne se coupent pas.`,
      R`Si elles se coupent, elles sont perpendiculaires ; sinon, ce sont des droites gauches.`,
      R`On le teste avec les vecteurs directeurs : $x_u x_v + y_u y_v + z_u z_v = 0$.`,
    ],
    cartes: [
      { question: R`Quand deux droites de l'espace sont-elles orthogonales ?`, reponse: R`Quand leurs parallèles menées par un même point sont perpendiculaires.` },
      { question: R`Deux droites orthogonales sont-elles toujours perpendiculaires ?`, reponse: R`Non : elles le sont seulement si elles sont coplanaires. Sinon, ce sont des droites gauches.` },
      { question: R`Trouve $m$ pour que les droites de vecteurs directeurs $\begin{pmatrix} 3 \\ 2 \\ 1 \end{pmatrix}$ et $\begin{pmatrix} 2 \\ 1 \\ m \end{pmatrix}$ soient orthogonales.`, reponse: R`$6 + 2 + m = 0$, donc $m = -8$.` },
    ],
    utilise: [
      {
        cible: '6e-4h/calcul-vectoriel-espace#orthogonaux',
        poids: 'indispensable',
        rappel: R`Dans un repère orthonormé, deux vecteurs non nuls $\vec{u}$ et $\vec{v}$ sont orthogonaux si et seulement si $x_u x_v + y_u y_v + z_u z_v = 0$.`,
      },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`Dans un plan, deux droites perpendiculaires se coupent à angle droit. Dans l'espace, deux droites peuvent avoir des directions à angle droit sans se couper. On les appelle des droites **orthogonales**.`,
      },
      {
        kind: 'definition',
        label: 'Droites orthogonales',
        items: [
          R`Deux droites de l'espace sont **orthogonales** si et seulement si leurs parallèles menées par un même point sont perpendiculaires.`,
          R`Deux droites orthogonales peuvent être coplanaires : elles se coupent, elles sont alors perpendiculaires. Elles peuvent aussi ne pas être coplanaires : ce sont alors des **droites gauches**.`,
          R`Le symbole $\perp$ désigne la perpendicularité et l'orthogonalité : $d_1 \perp d_2$.`,
        ],
      },
      { kind: 'illustration', illustration: figOrthogonales },
      {
        kind: 'exemple',
        badge: 'les arêtes d’un pavé droit',
        formula: R`$ABCDEFGH$ est un pavé droit : $E$ est au-dessus de $A$, $F$ de $B$, $G$ de $C$ et $H$ de $D$. Quelles arêtes sont sur des droites perpendiculaires à $AB$ ? Lesquelles sur des droites orthogonales à $AB$ sans la couper ?`,
        steps: [
          { tag: 'perpendiculaires', text: R`$AD$ et $BC$ (dans la base), $AE$ et $BF$ (dans la face avant) coupent $AB$ à angle droit.` },
          { tag: 'orthogonales', text: R`$DH$ est parallèle à $AE$, et $AE \perp AB$ : donc $DH$ est orthogonale à $AB$. De même, $CG \parallel BF$, $EH \parallel AD$ et $FG \parallel BC$.` },
          { tag: 'gauches', text: R`Ces quatre droites ne sont pas dans un même plan que $AB$ : ce sont des droites gauches.` },
        ],
        result: { tag: 'résultat', text: R`$AD$, $BC$, $AE$, $BF$ sont perpendiculaires à $AB$ ; $DH$, $CG$, $EH$, $FG$ lui sont orthogonales` },
      },
      {
        kind: 'definition',
        label: 'Droites orthogonales et vecteurs directeurs',
        items: [
          R`En géométrie analytique, deux droites sont orthogonales si et seulement si leurs vecteurs directeurs sont orthogonaux.`,
          R`Dans un repère orthonormé, avec $\vec{u}$ et $\vec{v}$ comme vecteurs directeurs : $d_1 \perp d_2 \iff x_u x_v + y_u y_v + z_u z_v = 0$.`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'trouver m pour des droites orthogonales',
        formula: R`Détermine $m$ pour que les droites $d_1 \equiv \dfrac{x + 2}{3} = \dfrac{y}{2} = z + 1$ et $d_2 \equiv \dfrac{x - 2}{2} = y + 2 = \dfrac{z}{m}$ soient orthogonales.`,
        steps: [
          { tag: 'vecteurs directeurs', text: R`$\vec{u}\begin{pmatrix} 3 \\ 2 \\ 1 \end{pmatrix}$ et $\vec{v}\begin{pmatrix} 2 \\ 1 \\ m \end{pmatrix}$ : les dénominateurs, avec $1$ quand il n'y en a pas.` },
          { tag: 'orthogonaux', text: R`$3 \cdot 2 + 2 \cdot 1 + 1 \cdot m = 0$, soit $8 + m = 0$.` },
        ],
        result: { tag: 'résultat', text: R`$m = -8$` },
      },
      {
        kind: 'exemple',
        badge: 'orthogonales, mais pas perpendiculaires',
        formula: R`Les droites $d_1 \equiv \begin{cases} x = 1 + 2r \\ y = -r \\ z = 3 + r \end{cases}$ et $d_2 \equiv \begin{cases} x = s \\ y = 2 + s \\ z = -1 - s \end{cases}$ sont-elles orthogonales ? Sont-elles perpendiculaires ?`,
        steps: [
          { tag: 'orthogonales', text: R`$\vec{u}\begin{pmatrix} 2 \\ -1 \\ 1 \end{pmatrix}$ et $\vec{v}\begin{pmatrix} 1 \\ 1 \\ -1 \end{pmatrix}$ : $2 - 1 - 1 = 0$. Les droites sont orthogonales.` },
          { tag: 'un point commun ?', text: R`Avec $x$ et $y$ : $1 + 2r = s$ et $-r = 2 + s$. Donc $-r = 3 + 2r$, soit $r = -1$ et $s = -1$.` },
          { tag: 'la cote', text: R`$d_1$ donne $z = 3 - 1 = 2$, mais $d_2$ donne $z = -1 + 1 = 0$. Aucun point commun.` },
        ],
        result: { tag: 'résultat', text: R`orthogonales et gauches : elles ne sont pas perpendiculaires` },
      },
      {
        kind: 'piege',
        label: 'Orthogonales ne veut pas dire sécantes',
        text: R`Dans un plan, « orthogonales » et « perpendiculaires » disent la même chose. Pas dans l'espace : deux droites orthogonales peuvent ne jamais se rencontrer. Pour dire « perpendiculaires », vérifie aussi qu'elles ont un point commun (méthode du point [[#intersection-deux-plans]]).`,
      },
    ],
  },

  // ───────────────────────────── point 7 ─────────────────────────────
  {
    id: 'parallelisme-orthogonalite',
    number: 7,
    title: 'Parallélisme et orthogonalité de droites et de plans',
    kicker: 'traduire avec les vecteurs directeurs et les vecteurs normaux',
    titreCourt: 'Parallèles et orthogonaux',
    partie: 'Parallélisme et orthogonalité',
    essentiel: [
      R`Deux plans $ax + by + cz = d$ et $a'x + b'y + c'z = d'$ sont parallèles si leurs coefficients des variables sont proportionnels : $(a\,;b\,;c) = k\,(a'\,;b'\,;c')$. Ils sont confondus si, en plus, $d = k\,d'$.`,
      R`Ces deux plans sont perpendiculaires si $aa' + bb' + cc' = 0$.`,
      R`Une droite est parallèle à un plan si son vecteur directeur est orthogonal à un vecteur normal du plan. Elle lui est perpendiculaire si son vecteur directeur est un vecteur normal du plan.`,
    ],
    enTroisPhrases: [
      R`On compare des droites et des plans avec leurs vecteurs directeurs et leurs vecteurs normaux.`,
      R`Deux plans sont parallèles quand leurs coefficients de $x$, $y$ et $z$ sont proportionnels.`,
      R`Ils sont perpendiculaires quand $aa' + bb' + cc' = 0$.`,
    ],
    cartes: [
      { question: R`Quand les plans $ax + by + cz = d$ et $a'x + b'y + c'z = d'$ sont-ils perpendiculaires ?`, reponse: R`Quand $aa' + bb' + cc' = 0$.` },
      { question: R`Quand sont-ils parallèles ? Quand sont-ils confondus ?`, reponse: R`Parallèles si $(a\,;b\,;c) = k\,(a'\,;b'\,;c')$ ; confondus si, en plus, $d = k\,d'$.` },
      { question: R`Une droite de vecteur directeur $\vec{u}$ et un plan de vecteur normal $\vec{n}$ : quand sont-ils parallèles ?`, reponse: R`Quand $\vec{u}$ est orthogonal à $\vec{n}$.` },
      { question: R`$m$ pour que $x + my - z + 5 = 0$ et $2mx - y + 2z = 0$ soient perpendiculaires ?`, reponse: R`$2m - m - 2 = 0$, donc $m = 2$.` },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`En 4e, tu as vu des règles de parallélisme sans repère ([[4e/geometrie-dans-espace#parallelisme]]). Avec les vecteurs, tout se lit sur les vecteurs directeurs et sur les vecteurs normaux. Le repère est orthonormé.`,
      },
      {
        kind: 'featureTable',
        caption: 'Traduire le parallélisme et l’orthogonalité avec des vecteurs.',
        headers: ['', 'Parallélisme', 'Orthogonalité'],
        rows: [
          ['Deux droites', R`les vecteurs directeurs de $d_1$ et $d_2$ sont colinéaires`, R`les vecteurs directeurs de $d_1$ et $d_2$ sont orthogonaux`],
          ['Une droite et un plan', R`un vecteur directeur de $d$ est un vecteur directeur de $\pi$ ; autrement dit, il est orthogonal à un vecteur normal de $\pi$`, R`un vecteur directeur de $d$ est un vecteur normal de $\pi$`],
          ['Deux plans', R`$\pi_1$ et $\pi_2$ ont une même paire de vecteurs directeurs non colinéaires ; autrement dit, un vecteur normal de $\pi_1$ est un vecteur normal de $\pi_2$`, R`un vecteur normal de $\pi_1$ est orthogonal à un vecteur normal de $\pi_2$`],
        ],
      },
      {
        kind: 'definition',
        label: 'Conséquences pour deux plans',
        items: [
          R`Soit $\pi \equiv ax + by + cz = d$ et $\pi' \equiv a'x + b'y + c'z = d'$. Leurs vecteurs normaux sont $(a\,;b\,;c)$ et $(a'\,;b'\,;c')$.`,
          R`**Parallèles** : les vecteurs normaux sont colinéaires, $(a\,;b\,;c) = k\,(a'\,;b'\,;c')$. Les coefficients des variables sont proportionnels.`,
          R`Si, en plus, $d = k\,d'$, les termes indépendants sont aussi proportionnels : les plans sont **confondus**. Sinon, ils sont parallèles distincts.`,
          R`**Perpendiculaires** : les vecteurs normaux sont orthogonaux, $aa' + bb' + cc' = 0$.`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'trier huit plans',
        formula: R`Parmi $\pi_1 \equiv 2x - 3y + 5z = 7$, $\pi_2 \equiv -3x - y + 2z = 1$, $\pi_3 \equiv x - y - z = 2$, $\pi_4 \equiv x - 2z = 5$, $\pi_5 \equiv 2x - 5y + z = 3$, $\pi_6 \equiv 3x + y - 2z = 8$, $\pi_7 \equiv 2x - 4z + 3 = 0$ et $\pi_8 \equiv x + 2z = -3$, lesquels sont parallèles ? perpendiculaires ?`,
        steps: [
          { tag: 'parallèles', text: R`$(3\,;1\,;-2) = -1 \cdot (-3\,;-1\,;2)$ : $\pi_2 \parallel \pi_6$. Et $(2\,;0\,;-4) = 2 \cdot (1\,;0\,;-2)$ : $\pi_4 \parallel \pi_7$. Les termes indépendants ne suivent pas : plans distincts.` },
          { tag: 'π₁ et π₃', text: R`$2 \cdot 1 + (-3) \cdot (-1) + 5 \cdot (-1)$ $= 2 + 3 - 5 = 0$ : $\pi_1 \perp \pi_3$.` },
          { tag: 'π₄ et π₅', text: R`$1 \cdot 2 + 0 \cdot (-5) + (-2) \cdot 1 = 0$ : $\pi_4 \perp \pi_5$. Comme $\pi_7 \parallel \pi_4$, on a aussi $\pi_5 \perp \pi_7$.` },
        ],
        result: { tag: 'résultat', text: R`$\pi_2 \parallel \pi_6$, $\pi_4 \parallel \pi_7$ ; $\pi_1 \perp \pi_3$, $\pi_4 \perp \pi_5$ et $\pi_5 \perp \pi_7$` },
      },
      {
        kind: 'exemple',
        badge: 'une droite parallèle à un plan',
        formula: R`Vérifie que la droite $d \equiv \begin{cases} x = -2 + 3r \\ y = 1 - 4r \\ z = -5 + 4r \end{cases}$ est parallèle au plan $\pi \equiv 4x - 3y - 6z - 5 = 0$. Est-elle dans le plan ?`,
        steps: [
          { tag: 'directeur et normal', text: R`$\vec{u}\begin{pmatrix} 3 \\ -4 \\ 4 \end{pmatrix}$ et $\vec{n}\begin{pmatrix} 4 \\ -3 \\ -6 \end{pmatrix}$ : $12 + 12 - 24 = 0$. La droite est parallèle au plan.` },
          { tag: 'un point de d', text: R`$(-2\,;1\,;-5)$ : $-8 - 3 + 30 - 5 = 14 \neq 0$. Ce point n'est pas dans $\pi$.` },
        ],
        result: { tag: 'résultat', text: R`$d$ est parallèle à $\pi$, sans être incluse dans $\pi$` },
      },
      {
        kind: 'exemple',
        badge: 'deux plans parallèles : trouver m',
        formula: R`Quelle valeur faut-il donner à $m$ pour que les plans $\pi_1 \equiv mx + (m + 6)y + 2z - 1 = 0$ et $\pi_2 \equiv 3x + my - 2z + 5 = 0$ soient parallèles ?`,
        steps: [
          { tag: 'la cote', text: R`$(m\,;m + 6\,;2) = k\,(3\,;m\,;-2)$. Avec la troisième composante, $2 = -2k$, donc $k = -1$.` },
          { tag: 'les deux autres', text: R`$m = -3$, puis $m + 6 = -m$ donne aussi $m = -3$ ✓.` },
          { tag: 'distincts ?', text: R`Avec $m = -3$ : $-1 \neq k \cdot 5 = -5$. Les plans sont parallèles et distincts.` },
        ],
        result: { tag: 'résultat', text: R`$m = -3$` },
      },
      {
        kind: 'exemple',
        badge: 'deux plans perpendiculaires : trouver m',
        formula: R`Détermine $m$ pour que les plans $\pi_1 \equiv x + my - z + 5 = 0$ et $\pi_2 \equiv 2mx - y + 2z = 0$ soient perpendiculaires.`,
        steps: [
          { tag: 'vecteurs normaux', text: R`$\begin{pmatrix} 1 \\ m \\ -1 \end{pmatrix}$ et $\begin{pmatrix} 2m \\ -1 \\ 2 \end{pmatrix}$` },
          { tag: 'orthogonaux', text: R`$1 \cdot 2m + m \cdot (-1) + (-1) \cdot 2 = 0$, soit $m - 2 = 0$.` },
        ],
        result: { tag: 'résultat', text: R`$m = 2$` },
      },
      {
        kind: 'exemple',
        badge: 'un plan parallèle à un plan donné',
        formula: R`Écris une équation cartésienne du plan qui passe par $A(1\,;-1\,;-2)$ et qui est parallèle au plan $\pi \equiv 2x - 3y + 5z = 1$.`,
        steps: [
          { tag: 'même vecteur normal', text: R`Le plan cherché a pour équation $2x - 3y + 5z = d$.` },
          { tag: 'avec A', text: R`$2 + 3 - 10 = -5$, donc $d = -5$.` },
        ],
        result: { tag: 'résultat', text: R`$2x - 3y + 5z = -5$` },
      },
      {
        kind: 'exemple',
        badge: 'parallélisme et orthogonalité : vrai ou faux ?',
        formula: R`Vrai ou faux ? (a) Deux droites sont parallèles si elles ont un même vecteur directeur. (b) Deux plans sont parallèles si un vecteur directeur de l'un est un vecteur directeur de l'autre. (c) Deux droites parallèles à un même plan sont parallèles. (d) Une droite est perpendiculaire à un plan si un de ses vecteurs directeurs est un vecteur normal au plan.`,
        steps: [
          { tag: '(a) vrai', text: R`Un même vecteur directeur donne la même direction.` },
          { tag: '(b) faux', text: R`Deux plans sécants ont en commun la direction de leur droite d'intersection. Il faut une même paire de vecteurs directeurs non colinéaires.` },
          { tag: '(c) faux', text: R`Les axes $Ox$ et $Oy$ sont parallèles au plan $z = 1$, mais ils ne sont pas parallèles entre eux.` },
          { tag: '(d) vrai', text: R`C'est la case « une droite et un plan, orthogonalité » du tableau.` },
        ],
        result: { tag: 'résultat', text: R`(a) et (d) vrais ; (b) et (c) faux` },
      },
      {
        kind: 'piege',
        label: 'Parallèle à un plan n’est pas parallèle à son vecteur normal',
        text: R`Une droite parallèle au plan $\pi$ a un vecteur directeur **orthogonal** au vecteur normal de $\pi$. Si son vecteur directeur est **colinéaire** au vecteur normal, la droite est perpendiculaire à $\pi$.`,
      },
      {
        kind: 'entrainement',
        title: 'Deux plans : parallèles ou perpendiculaires',
        generatorId: '64gen49',
        description: ['Dis si deux plans sont parallèles, confondus ou perpendiculaires, à partir de leurs équations. Trouve un paramètre.'],
        chantier: CH,
        whereLabel: OU,
      },
    ],
  },
]
