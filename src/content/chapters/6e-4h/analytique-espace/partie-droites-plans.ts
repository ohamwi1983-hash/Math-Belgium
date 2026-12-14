import type { ChapterSection } from '../../../types'
import {
  figVecteursDirecteurs, figEnsembles, figDiagonale, figDroite, figRepereDiagonale, figPlanVectoriel, figTraces, figTracesOy,
  figNormal,
} from './figures'

/**
 * 6e (4h) — Géométrie analytique de l'espace, partie « Droites et plans par des équations » (points 1 à 5).
 * Manuel 4h : explorations 1 à 5 (ensembles de points, vecteurs colinéaires → droites, coplanaires → plans, trace d'un
 * plan, droite perpendiculaire à un plan), synthèses 1 à 6 (4.1 vecteur directeur, équations d'une droite, équations
 * d'un plan, représenter un plan, 4.2 vecteur normal et sa démonstration, tableau synthétique ⁄ vectorielle), exercices
 * 1 à 7, 9 à 11, 13 (reformulés, nombres recalculés : `scratchpad/6e4h/ch4/cours/calculs.py`). Notations du manuel :
 * « d ≡ », paramètres r et s, k pour la droite AB. Exploration 3 corrigée : un plan est fixé par trois points NON ALIGNÉS
 * (le manuel écrit « non tous alignés »). Repris de `5e-6h/geometrie-analytique-espace` (points 1 à 7, inchangés) :
 * textes en français facile, figures, ateliers `droite-espace-widget` et `traces-plan-widget`. Retiré : formulation par
 * le produit scalaire (le mot n'est jamais écrit : critère d'orthogonalité par les composantes, comme au chapitre
 * « Calcul vectoriel dans l'espace »), atelier de la distance à un plan. Cartes (provisoires) : 64gen47 (point 1),
 * 64gen43 (point 2), 64gen45 (point 3), 64gen48 (point 4), 64gen46 (point 5).
 */

const R = String.raw
const CH = '6e-4h'
const OU = '6e (4h) → « 4. Géométrie analytique de l\'espace »'

export const sectionsDroitesPlans: ChapterSection[] = [
  // ───────────────────────────── point 1 ─────────────────────────────
  {
    id: 'vecteur-directeur',
    number: 1,
    title: 'Vecteur directeur d’une droite ou d’un plan',
    kicker: 'un vecteur non nul parallèle à la droite ou au plan',
    titreCourt: 'Vecteur directeur',
    partie: 'Droites et plans par des équations',
    essentiel: [
      R`Un **vecteur directeur** d'une droite (ou d'un plan) est un vecteur non nul. Il est parallèle à un vecteur défini par deux points distincts de cette droite (de ce plan).`,
      R`Trois points distincts non alignés fixent un plan. Ils donnent deux vecteurs directeurs de ce plan qui ne sont pas colinéaires.`,
      R`Une équation comme $z = 2$ décrit un plan ; une droite demande en général deux équations à la fois.`,
    ],
    enTroisPhrases: [
      R`Un **vecteur directeur** donne la direction d'une droite ou d'un plan.`,
      R`C'est un vecteur non nul, parallèle à la droite ou au plan.`,
      R`Le vecteur nul n'est jamais un vecteur directeur : il ne donne aucune direction.`,
    ],
    cartes: [
      { question: R`Qu'est-ce qu'un vecteur directeur d'une droite $d$ ?`, reponse: R`Un vecteur non nul parallèle à $\vec{AB}$, où $A$ et $B$ sont deux points distincts de $d$.` },
      { question: R`$\vec{u}$ est un vecteur directeur de $d$. Et $3\vec{u}$ ? Et $0 \cdot \vec{u}$ ?`, reponse: R`$3\vec{u}$ aussi. Mais $0 \cdot \vec{u} = \vec{0}$ n'en est pas un.` },
      { question: R`Équation du plan parallèle à $xOy$, trois unités en dessous ?`, reponse: R`$z = -3$.` },
      { question: R`Que décrit le système $\begin{cases} x = 1 \\ y = 1 \end{cases}$ ?`, reponse: R`La droite parallèle à l'axe $Oz$ qui passe par le point $(1\,;1\,;0)$.` },
    ],
    utilise: [
      {
        cible: '6e-4h/calcul-vectoriel-espace#colineaires-coplanaires',
        poids: 'indispensable',
        rappel: R`Deux vecteurs non nuls sont **colinéaires** quand l'un est un multiple de l'autre : $\vec{v} = k \cdot \vec{u}$. Trois points $A$, $B$, $C$ sont alignés quand $\vec{AC} = k \cdot \vec{AB}$.`,
      },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`En 4e, tu as décrit une droite du plan par un point et un vecteur directeur ([[4e/geometrie-analytique-plane#reperer]]). Dans l'espace, on fait pareil pour les droites, et aussi pour les plans. Il faut d'abord dire ce qu'est la direction d'une droite ou d'un plan.`,
      },
      {
        kind: 'definition',
        label: 'Vecteur directeur d’une droite ou d’un plan',
        items: [
          R`On appelle **vecteur directeur** d'une droite tout vecteur non nul parallèle à un vecteur $\vec{AB}$. Ici, $A$ et $B$ sont deux points distincts de cette droite.`,
          R`De même, un vecteur directeur d'un plan est un vecteur non nul parallèle à un vecteur défini par deux points distincts de ce plan.`,
          R`Le vecteur nul n'est jamais un vecteur directeur : il ne donne aucune direction.`,
        ],
      },
      { kind: 'illustration', illustration: figVecteursDirecteurs },
      {
        kind: 'para',
        text: R`Un plan est fixé par trois points distincts non alignés $A$, $B$ et $C$. Les vecteurs $\vec{AB}$ et $\vec{AC}$ sont alors deux vecteurs directeurs du plan. Ils ne sont pas colinéaires.`,
      },
      {
        kind: 'intuition',
        label: 'Une flèche qu’on fait glisser',
        text: R`Dessine une flèche sur une feuille transparente. Fais glisser la feuille sans la tourner : la flèche garde la même direction. Un vecteur directeur de $d$ n'a donc pas besoin d'être posé sur $d$. Il doit seulement lui être parallèle.`,
      },
      {
        kind: 'exemple',
        badge: 'quatre droites dans un parallélépipède',
        formula: R`$ABCDEFGH$ est un parallélépipède : $E$ est au-dessus de $A$, $F$ de $B$, $G$ de $C$ et $H$ de $D$. Sur quelle droite se trouve le point $P$ si : (1) $\vec{AP} = k \cdot \vec{AB}$ ; (2) $\vec{AP} = k \cdot \vec{BC}$ ; (3) $\vec{AP} = \vec{AE} + k \cdot \vec{AC}$ ; (4) $\vec{AP} = \vec{AB} + k \cdot \vec{BH}$ ?`,
        steps: [
          { tag: '(1)', text: R`$P$ part de $A$ dans la direction de $\vec{AB}$ : $P$ est sur la droite $AB$.` },
          { tag: '(2)', text: R`$ABCD$ est un parallélogramme, donc $\vec{BC} = \vec{AD}$. $P$ part de $A$ dans la direction de $\vec{AD}$ : $P$ est sur la droite $AD$.` },
          { tag: '(3)', text: R`Par Chasles, $\vec{AP} = \vec{AE} + \vec{EP}$. Donc $\vec{EP} = k \cdot \vec{AC}$. Or $\vec{AC} = \vec{EG}$ : $P$ est sur la droite $EG$.` },
          { tag: '(4)', text: R`De même, $\vec{BP} = k \cdot \vec{BH}$ : $P$ est sur la diagonale $BH$ du parallélépipède.` },
        ],
        result: { tag: 'à retenir', text: R`Le point de départ est celui qu'on atteint avant « $+\,k$ ». La direction est le vecteur multiplié par $k$.` },
      },
      {
        kind: 'exemple',
        badge: 'des points sur la diagonale [AG]',
        formula: R`Le point $P$ est sur la diagonale $[AG]$ du parallélépipède. Exprime $\vec{AP}$ en fonction de $\vec{AG}$. (a) $P$ est le milieu de $[AG]$. (b) $P$ est deux fois plus loin de $A$ que de $G$.`,
        steps: [
          { tag: '(a)', text: R`Le milieu est à mi-chemin : $\vec{AP} = \dfrac{1}{2}\vec{AG}$.` },
          { tag: '(b) les longueurs', text: R`$|AP| = 2\,|PG|$ et $|AP| + |PG| = |AG|$. Donc $3\,|PG| = |AG|$ et $|AP| = \dfrac{2}{3}|AG|$.` },
          { tag: '(b) le vecteur', text: R`$P$ est entre $A$ et $G$ : $\vec{AP}$ a le même sens que $\vec{AG}$.` },
        ],
        result: { tag: 'résultat', text: R`(a) $\vec{AP} = \dfrac{1}{2}\vec{AG}$ ; (b) $\vec{AP} = \dfrac{2}{3}\vec{AG}$` },
        illustration: figDiagonale,
      },
      {
        kind: 'piege',
        label: 'Un multiple nul ne convient pas',
        text: R`Tout multiple **non nul** d'un vecteur directeur est encore un vecteur directeur : $3\vec{u}$, $-\vec{u}$, $\dfrac{1}{2}\vec{u}$… Mais $0 \cdot \vec{u} = \vec{0}$ n'en est pas un. La phrase « tout multiple d'un vecteur directeur est un vecteur directeur » est donc fausse à cause du multiple par $0$.`,
      },
      { kind: 'subheading', text: 'Des équations simples pour des plans et des droites' },
      {
        kind: 'para',
        text: R`Dans un repère orthonormé de l'espace, une condition sur les coordonnées décrit un ensemble de points. Par exemple, $z = 2$ décrit tous les points de cote $2$ : un plan horizontal. Pour une droite, il faut en général deux conditions à la fois.`,
      },
      { kind: 'illustration', illustration: figEnsembles },
      {
        kind: 'featureTable',
        caption: 'Des plans et des droites décrits par des équations.',
        headers: ['Équation(s)', 'Ensemble de points'],
        rows: [
          [R`$z = 0$`, R`le plan $xOy$ du repère`],
          [R`$z = 2$`, R`un plan parallèle à $xOy$, deux unités plus haut`],
          [R`$x = 1$`, R`un plan parallèle à $yOz$`],
          [R`$y = x$`, R`un plan vertical qui contient l'axe $Oz$`],
          [R`$x + y = 1$`, R`un plan parallèle à l'axe $Oz$`],
          [R`$\begin{cases} x = 0 \\ z = 0 \end{cases}$`, R`l'axe $Oy$`],
          [R`$\begin{cases} x = 0 \\ y = 1 \end{cases}$`, R`une droite parallèle à $Oz$, dans le plan $yOz$`],
          [R`$\begin{cases} x = 1 \\ y = 1 \end{cases}$`, R`la droite parallèle à $Oz$ par $(1\,;1\,;0)$`],
          [R`$\begin{cases} x + y = 1 \\ z = 1 \end{cases}$`, R`une droite du plan horizontal $z = 1$`],
        ],
      },
      {
        kind: 'exemple',
        badge: 'des plans et des droites particuliers',
        formula: R`Écris une équation de chaque plan. (a) Le plan parallèle à $xOy$, trois unités en dessous. (b) Le plan parallèle à $yOz$ qui passe par $(4\,;-3\,;2)$. (c) Le plan perpendiculaire à l'axe $Oz$ au point $(0\,;0\,;6)$. Écris des équations de chaque droite. (d) La droite parallèle à $Oz$ par $(1\,;2\,;3)$. (e) La droite perpendiculaire au plan $xOz$ par $(-1\,;2\,;4)$.`,
        steps: [
          { tag: '(a)', text: R`Tous ses points ont la cote $-3$ : $z = -3$.` },
          { tag: '(b)', text: R`Tous ses points ont l'abscisse du point donné : $x = 4$.` },
          { tag: '(c)', text: R`C'est le plan horizontal à la hauteur $6$ : $z = 6$.` },
          { tag: '(d)', text: R`Sur cette droite verticale, seule la cote change : $x = 1$ et $y = 2$.` },
          { tag: '(e)', text: R`Cette droite est parallèle à l'axe $Oy$ : seule l'ordonnée change. Donc $x = -1$ et $z = 4$.` },
        ],
        result: { tag: 'résultat', text: R`(a) $z = -3$ ; (b) $x = 4$ ; (c) $z = 6$ ; (d) $\begin{cases} x = 1 \\ y = 2 \end{cases}$ ; (e) $\begin{cases} x = -1 \\ z = 4 \end{cases}$` },
      },
      {
        kind: 'historique',
        titre: 'Une équation du premier degré, c’est une droite',
        text: R`Vers 1636, **Pierre de Fermat** écrit un court texte sur les « lieux » : des ensembles de points décrits par une équation. Il y montre qu'une équation du premier degré à deux inconnues représente toujours une droite. Ce texte ne paraît qu'en 1679, après sa mort. Dans l'espace, l'idée continue : une équation du premier degré à trois inconnues représente un plan.`,
        image: {
          src: '/images/historique/fermat.jpg',
          alt: 'Portrait de Pierre de Fermat',
          caption: 'Pierre de Fermat (né en 1601 ou en 1607, mort en 1665), portrait anonyme du 17e siècle.',
        },
      },
      {
        kind: 'entrainement',
        title: 'Plans et droites particuliers',
        generatorId: '64gen47',
        description: ['Lis et écris les équations des plans et des droites parallèles aux axes ou aux plans du repère.'],
        chantier: CH,
        whereLabel: OU,
      },
    ],
  },

  // ───────────────────────────── point 2 ─────────────────────────────
  {
    id: 'equations-droite',
    number: 2,
    title: 'Les équations d’une droite',
    kicker: 'vectorielle, paramétriques, puis cartésiennes',
    titreCourt: 'Équations d’une droite',
    partie: 'Droites et plans par des équations',
    essentiel: [
      R`La droite $AB$ a pour **équation vectorielle** $\vec{AP} = k \cdot \vec{AB}$. Avec un point $A$ et un vecteur directeur $\vec{u}$, ses **équations paramétriques** sont $x = x_A + r\,x_u$, $y = y_A + r\,y_u$ et $z = z_A + r\,z_u$.`,
      R`En éliminant le **paramètre**, on obtient deux **équations cartésiennes**. Si $x_u$, $y_u$ et $z_u$ ne sont pas nuls : $\dfrac{x - x_A}{x_u} = \dfrac{y - y_A}{y_u} = \dfrac{z - z_A}{z_u}$.`,
      R`Deux droites sont parallèles si et seulement si leurs vecteurs directeurs sont colinéaires.`,
    ],
    enTroisPhrases: [
      R`Une droite de l'espace s'écrit avec un point et un vecteur directeur.`,
      R`Ses équations paramétriques donnent $x$, $y$ et $z$ en fonction d'un paramètre $r$.`,
      R`En éliminant $r$, on obtient des équations cartésiennes : il y en a toujours deux.`,
    ],
    cartes: [
      { question: R`Équations paramétriques de la droite $AB$, avec $A(1\,;2\,;-3)$ et $B(0\,;4\,;5)$ ?`, reponse: R`$\begin{cases} x = 1 - k \\ y = 2 + 2k \\ z = -3 + 8k \end{cases}$` },
      { question: R`Équations cartésiennes de $d \equiv \begin{cases} x = 1 + 2r \\ y = -3r \\ z = 2 - r \end{cases}$ ?`, reponse: R`$d \equiv \dfrac{x - 1}{2} = \dfrac{y}{-3} = 2 - z$.` },
      { question: R`Comment savoir si un point $M$ est sur une droite donnée par des équations paramétriques ?`, reponse: R`On trouve $r$ avec une coordonnée, puis on vérifie que le **même** $r$ convient pour les deux autres.` },
      { question: R`Quand deux droites de l'espace sont-elles parallèles ?`, reponse: R`Quand leurs vecteurs directeurs sont colinéaires.` },
    ],
    utilise: [
      {
        cible: '6e-4h/calcul-vectoriel-espace#composantes-ab-milieu',
        poids: 'indispensable',
        rappel: R`$\vec{AB}\begin{pmatrix} x_B-x_A \\ y_B-y_A \\ z_B-z_A \end{pmatrix}$ : « arrivée moins départ ».`,
      },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`Une droite est fixée par deux points distincts, ou par un point et sa direction. Le point $P$ est sur la droite $AB$ quand $\vec{AP}$ et $\vec{AB}$ sont colinéaires ([[6e-4h/calcul-vectoriel-espace#colineaires-coplanaires]]).`,
      },
      {
        kind: 'definition',
        label: 'Équation vectorielle et équations paramétriques de la droite AB',
        items: [
          R`Soit $A(x_A\,;y_A\,;z_A)$ et $B(x_B\,;y_B\,;z_B)$ deux points distincts. Un point $P(x\,;y\,;z)$ de la droite $AB$ vérifie $\vec{AP} = k \cdot \vec{AB}$, avec $k$ réel. C'est l'**équation vectorielle** de la droite $AB$.`,
          R`On passe aux composantes : $AB \equiv \begin{cases} x = x_A + k(x_B - x_A) \\ y = y_A + k(y_B - y_A) \\ z = z_A + k(z_B - z_A) \end{cases}$`,
          R`Ce sont des **équations paramétriques** de la droite $AB$. Le réel $k$ est le **paramètre** : chaque valeur de $k$ donne un point de la droite.`,
        ],
      },
      { kind: 'illustration', illustration: figDroite },
      {
        kind: 'definition',
        label: 'Avec un point et un vecteur directeur',
        items: [
          R`La droite $d$ passe par $A(x_A\,;y_A\,;z_A)$ et a pour vecteur directeur $\vec{u}\begin{pmatrix} x_u \\ y_u \\ z_u \end{pmatrix}$. Des équations paramétriques de $d$ sont :`,
          R`$d \equiv \begin{cases} x = x_A + r\,x_u \\ y = y_A + r\,y_u \\ z = z_A + r\,z_u \end{cases}$, avec $r$ réel.`,
          R`On y lit tout de suite un point de $d$ (les nombres sans $r$) et un vecteur directeur (les nombres devant $r$).`,
        ],
      },
      {
        kind: 'intuition',
        label: 'Une vitesse constante',
        text: R`Un cycliste roule tout droit, à vitesse constante. Chaque seconde, il avance du même vecteur $\vec{u}$. Au départ, il est en $A$. Après $r$ secondes, il est en $P$, avec $\vec{AP} = r\vec{u}$. Le temps $r$ joue le rôle du paramètre : il fait avancer le point sur la droite.`,
      },
      {
        kind: 'exemple',
        badge: 'une diagonale dans un repère',
        formula: R`On place un repère sur les arêtes d'un pavé $OABCDEFG$ : $O$ est l'origine, $A(1\,;0\,;0)$, $C(0\,;2\,;0)$ et $D(0\,;0\,;3)$. Le point $P(x\,;y\,;z)$ vérifie $\vec{AP} = k \cdot \vec{AG}$. Exprime $x$, $y$ et $z$ en fonction de $k$.`,
        steps: [
          { tag: 'le sommet G', text: R`$G$ est au-dessus de $C$, à la hauteur de $D$ : $G(0\,;2\,;3)$.` },
          { tag: 'composantes', text: R`$\vec{AG}\begin{pmatrix} -1 \\ 2 \\ 3 \end{pmatrix}$ et $\vec{AP}\begin{pmatrix} x - 1 \\ y \\ z \end{pmatrix}$.` },
          { tag: 'égaler', text: R`$x - 1 = -k$, $y = 2k$ et $z = 3k$.` },
        ],
        result: { tag: 'la droite AG', text: R`$AG \equiv \begin{cases} x = 1 - k \\ y = 2k \\ z = 3k \end{cases}$` },
        illustration: figRepereDiagonale,
      },
      {
        kind: 'exemple',
        badge: 'la droite par deux points',
        formula: R`Écris l'équation vectorielle, des équations paramétriques et des équations cartésiennes de la droite $AB$, avec $A(1\,;2\,;-3)$ et $B(0\,;4\,;5)$.`,
        steps: [
          { tag: 'vecteur directeur', text: R`$\vec{AB}\begin{pmatrix} 0-1 \\ 4-2 \\ 5+3 \end{pmatrix} = \begin{pmatrix} -1 \\ 2 \\ 8 \end{pmatrix}$` },
          { tag: 'vectorielle', text: R`$AB \equiv \vec{AP} = k \cdot \vec{AB}$` },
          { tag: 'paramétriques', text: R`$AB \equiv \begin{cases} x = 1 - k \\ y = 2 + 2k \\ z = -3 + 8k \end{cases}$` },
          { tag: 'isoler k', text: R`$k = \dfrac{x - 1}{-1}$, $k = \dfrac{y - 2}{2}$ et $k = \dfrac{z + 3}{8}$.` },
        ],
        result: { tag: 'cartésiennes', text: R`$AB \equiv \dfrac{x - 1}{-1} = \dfrac{y - 2}{2} = \dfrac{z + 3}{8}$` },
      },
      {
        kind: 'definition',
        label: 'Équations cartésiennes d’une droite',
        items: [
          R`En éliminant le paramètre entre les équations paramétriques, on obtient des **équations cartésiennes** de la droite. Il y en a toujours deux.`,
          R`Si les trois composantes de $\vec{u}$ sont non nulles, on isole $r$ dans chaque équation. On obtient les **équations cartésiennes canoniques** : $d \equiv \dfrac{x - x_A}{x_u} = \dfrac{y - y_A}{y_u} = \dfrac{z - z_A}{z_u}$.`,
          R`Si une composante est nulle, par exemple $x_u = 0$, l'équation $x = x_A$ est une des deux équations. On trouve la seconde avec les deux autres coordonnées.`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'éliminer r : aucune composante nulle',
        formula: R`Trouve des équations cartésiennes de $d \equiv \begin{cases} x = 1 + 2r \\ y = -3r \\ z = 2 - r \end{cases}$`,
        steps: [
          { tag: 'isoler r', text: R`$r = \dfrac{x - 1}{2}$, $r = \dfrac{y}{-3}$ et $r = 2 - z$.` },
          { tag: 'égaler', text: R`Ces trois expressions valent le même $r$ : elles sont égales.` },
        ],
        result: { tag: 'équations cartésiennes', text: R`$d \equiv \dfrac{x - 1}{2} = \dfrac{y}{-3} = 2 - z$` },
      },
      {
        kind: 'exemple',
        badge: 'éliminer r : une composante nulle',
        formula: R`Trouve des équations cartésiennes de $d \equiv \begin{cases} x = 1 \\ y = 1 + 3r \\ z = 2 - r \end{cases}$`,
        steps: [
          { tag: 'la première', text: R`$x = 1$ ne contient pas $r$ : c'est une des deux équations.` },
          { tag: 'la seconde', text: R`Entre les deux autres : $r = \dfrac{y - 1}{3}$ et $r = 2 - z$. Donc $\dfrac{y - 1}{3} = 2 - z$.` },
          { tag: 'sans fraction', text: R`$y - 1 = 6 - 3z$, soit $y + 3z = 7$.` },
        ],
        result: { tag: 'équations cartésiennes', text: R`$d \equiv \begin{cases} x = 1 \\ y + 3z = 7 \end{cases}$` },
      },
      {
        kind: 'exemple',
        badge: 'trois points d’une droite',
        formula: R`On donne $d \equiv \begin{cases} x = 1 + r \\ y = 1 - 2r \\ z = -3 + r \end{cases}$. Calcule les coordonnées du point $A$ d'abscisse $-3$, du point $B$ d'ordonnée $5$ et du point $C$ de cote $0$.`,
        steps: [
          { tag: 'A', text: R`$1 + r = -3$ donne $r = -4$. Alors $y = 1 + 8 = 9$ et $z = -3 - 4 = -7$.` },
          { tag: 'B', text: R`$1 - 2r = 5$ donne $r = -2$. Alors $x = -1$ et $z = -5$.` },
          { tag: 'C', text: R`$-3 + r = 0$ donne $r = 3$. Alors $x = 4$ et $y = -5$.` },
        ],
        result: { tag: 'résultat', text: R`$A(-3\,;9\,;-7)$, $B(-1\,;5\,;-5)$ et $C(4\,;-5\,;0)$` },
      },
      {
        kind: 'exemple',
        badge: 'un point est-il sur la droite ?',
        formula: R`Avec la même droite $d$, les points $M(2\,;-1\,;-2)$ et $N(3\,;-3\,;0)$ sont-ils sur $d$ ?`,
        steps: [
          { tag: 'M', text: R`$1 + r = 2$ donne $r = 1$. Puis $y = 1 - 2 = -1$ ✓ et $z = -3 + 1 = -2$ ✓.` },
          { tag: 'N', text: R`$1 + r = 3$ donne $r = 2$. Puis $y = 1 - 4 = -3$ ✓, mais $z = -3 + 2 = -1 \neq 0$ ✗.` },
        ],
        result: { tag: 'résultat', text: R`$M \in d$ (pour $r = 1$) ; $N \notin d$` },
      },
      {
        kind: 'piege',
        label: 'Le même paramètre pour les trois coordonnées',
        text: R`Pour tester un point, il faut **le même** $r$ pour les trois coordonnées. Avec $N(3\,;-3\,;0)$, la valeur $r = 2$ convient pour $x$ et pour $y$. Mais la cote demanderait $r = 3$ : $N$ n'est pas sur $d$.`,
      },
      {
        kind: 'definition',
        label: 'Droites parallèles',
        items: [
          R`Deux droites de l'espace sont parallèles si et seulement si elles ont la même direction. Autrement dit, si leurs vecteurs directeurs sont colinéaires.`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'une droite parallèle à une droite donnée',
        formula: R`Écris des équations cartésiennes de la droite qui passe par $A(1\,;2\,;-3)$ et qui est (a) parallèle à $d \equiv \dfrac{x - 1}{3} = \dfrac{y + 2}{5} = z + 1$ ; (b) parallèle à l'axe $Ox$.`,
        steps: [
          { tag: '(a) direction', text: R`$z + 1 = \dfrac{z + 1}{1}$ : un vecteur directeur de $d$ est $\begin{pmatrix} 3 \\ 5 \\ 1 \end{pmatrix}$. La nouvelle droite a la même direction.` },
          { tag: '(a) équations', text: R`$\dfrac{x - 1}{3} = \dfrac{y - 2}{5} = z + 3$` },
          { tag: '(b)', text: R`Un vecteur directeur est $\begin{pmatrix} 1 \\ 0 \\ 0 \end{pmatrix}$ : $y$ et $z$ restent fixes.` },
        ],
        result: { tag: 'résultat', text: R`(a) $\dfrac{x - 1}{3} = \dfrac{y - 2}{5} = z + 3$ ; (b) $\begin{cases} y = 2 \\ z = -3 \end{cases}$` },
      },
      {
        kind: 'atelier',
        tag: 'droite-espace-widget',
        label: 'Manipule toi-même : une droite de l’espace',
        caption:
          'Règle le point A et le vecteur directeur u, puis fais glisser le paramètre (noté λ dans l’atelier, r dans le cours). ' +
          'Le point P parcourt la droite ; ses coordonnées suivent les équations paramétriques. Fais tourner la figure pour voir la droite sous tous les angles.',
      },
      {
        kind: 'application',
        titre: 'La buse d’une imprimante 3D suit une droite paramétrée',
        text: R`Une imprimante 3D dépose un fil de plastique fondu, couche par couche. Le fichier d'impression est une longue liste d'instructions. Une instruction typique dit : « va en ligne droite jusqu'au point $B$ ». La buse part du point $A$ où elle se trouve. Le programme calcule ses positions $x = x_A + k(x_B - x_A)$, et de même pour $y$ et $z$. Le paramètre $k$ grandit avec le temps, de $0$ (en $A$) à $1$ (en $B$). Une pièce entière demande des milliers de segments mis bout à bout.`,
        domaines: ['Fabrication', 'Informatique'],
      },
      {
        kind: 'entrainement',
        title: 'Équations d’une droite de l’espace',
        generatorId: '64gen43',
        description: ['Écris les équations d’une droite de l’espace à partir de deux points, ou d’un point et d’un vecteur directeur. Dis si un point est sur la droite.'],
        chantier: CH,
        whereLabel: OU,
      },
    ],
  },

  // ───────────────────────────── point 3 ─────────────────────────────
  {
    id: 'equations-plan',
    number: 3,
    title: 'Les équations d’un plan',
    kicker: 'vectorielle, paramétriques, puis ax + by + cz + d = 0',
    titreCourt: 'Équations d’un plan',
    partie: 'Droites et plans par des équations',
    essentiel: [
      R`Le plan par trois points non alignés $A$, $B$, $C$ a pour **équation vectorielle** $\vec{AP} = r\,\vec{AB} + s\,\vec{AC}$. En passant aux composantes, on obtient trois équations paramétriques, avec deux paramètres $r$ et $s$.`,
      R`En éliminant $r$ et $s$, on obtient une seule **équation cartésienne** : $ax + by + cz + d = 0$, avec $a$, $b$, $c$ pas tous nuls.`,
    ],
    enTroisPhrases: [
      R`Un plan est fixé par un point et deux vecteurs directeurs non colinéaires.`,
      R`Ses points vérifient $\vec{AP} = r\,\vec{AB} + s\,\vec{AC}$ : il y a deux paramètres.`,
      R`En éliminant $r$ et $s$, il reste une seule équation : $ax + by + cz + d = 0$.`,
    ],
    cartes: [
      { question: R`Écris l'équation vectorielle du plan par trois points non alignés $A$, $B$, $C$.`, reponse: R`$\vec{AP} = r\,\vec{AB} + s\,\vec{AC}$, avec $r$ et $s$ réels.` },
      { question: R`Combien d'équations cartésiennes pour un plan ? Pour une droite ?`, reponse: R`Une seule pour un plan ; deux pour une droite.` },
      { question: R`Pourquoi faut-il trois points **non alignés** ?`, reponse: R`S'ils sont alignés, $\vec{AB}$ et $\vec{AC}$ sont colinéaires : on ne décrit qu'une droite.` },
      { question: R`Équation cartésienne du plan par $A(1\,;1\,;-1)$, $B(2\,;2\,;0)$ et $C(2\,;5\,;2)$ ?`, reponse: R`$x + 2y - 3z - 6 = 0$.` },
    ],
    utilise: [
      {
        cible: '6e-4h/calcul-vectoriel-espace#colineaires-coplanaires',
        poids: 'indispensable',
        rappel: R`Si $A$, $B$, $C$ ne sont pas alignés, le point $D$ est dans le plan $ABC$ si et seulement si $\vec{AD} = r\,\vec{AB} + s\,\vec{AC}$, avec $r$ et $s$ réels.`,
      },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`Un plan est fixé par trois points **non alignés** $A$, $B$, $C$. Le point $P$ est dans ce plan quand $A$, $B$, $C$ et $P$ sont coplanaires ([[6e-4h/calcul-vectoriel-espace#colineaires-coplanaires]]). Autrement dit, quand $\vec{AP}$ s'écrit avec $\vec{AB}$ et $\vec{AC}$.`,
      },
      {
        kind: 'attention',
        label: 'Non alignés, pas seulement distincts',
        text: R`Trois points distincts ne suffisent pas. S'ils sont alignés, $\vec{AB}$ et $\vec{AC}$ sont colinéaires, et on ne décrit qu'une droite. Il faut trois points **non alignés**.`,
      },
      {
        kind: 'definition',
        label: 'Équation vectorielle et équations paramétriques d’un plan',
        items: [
          R`Si $A$, $B$, $C$ ne sont pas alignés, ils fixent un plan $\pi$. Tout point $P(x\,;y\,;z)$ de $\pi$ vérifie $\vec{AP} = r\,\vec{AB} + s\,\vec{AC}$, avec $r$ et $s$ réels. C'est l'**équation vectorielle** du plan.`,
          R`Les vecteurs $\vec{AB}$ et $\vec{AC}$, non nuls et non colinéaires, sont des vecteurs directeurs du plan.`,
          R`Avec un point $A$ et deux vecteurs directeurs non colinéaires $\vec{u}$ et $\vec{v}$, on obtient des **équations paramétriques** du plan :`,
          R`$\pi \equiv \begin{cases} x = x_A + r\,x_u + s\,x_v \\ y = y_A + r\,y_u + s\,y_v \\ z = z_A + r\,z_u + s\,z_v \end{cases}$`,
          R`Pour le plan $ABC$, on prend $\vec{u} = \vec{AB}$ et $\vec{v} = \vec{AC}$.`,
        ],
      },
      { kind: 'illustration', illustration: figPlanVectoriel },
      {
        kind: 'exemple',
        badge: 'des plans dans un pavé',
        formula: R`$OABCDEFG$ est un pavé droit : $A$, $B$, $C$ sont au sol avec $O$, et $D$, $E$, $F$, $G$ sont au-dessus de $O$, $A$, $B$, $C$. Dans quel plan est le point $P$ si : (1) $\vec{AP} = r\,\vec{AB} + s\,\vec{OA}$ ; (2) $\vec{AP} = r\,\vec{AB} + s\,\vec{AE}$ ; (3) $\vec{AP} = r\,\vec{AE} + s\,\vec{OC}$ ?`,
        steps: [
          { tag: '(1)', text: R`$P$ part de $A$ ; $\vec{AB}$ et $\vec{OA}$ sont deux directions du sol. $P$ est dans le plan de la base $OABC$.` },
          { tag: '(2)', text: R`$\vec{AB}$ et $\vec{AE}$ sont deux arêtes de la face $ABFE$ : $P$ est dans le plan de cette face.` },
          { tag: '(3)', text: R`$\vec{OC} = \vec{AB}$ : on retrouve les directions de (2), avec le même départ $A$. C'est encore le plan $ABF$.` },
        ],
        result: { tag: 'à retenir', text: R`Deux équations vectorielles différentes peuvent décrire le même plan.` },
      },
      {
        kind: 'exemple',
        badge: 'un plan dans un repère',
        formula: R`On place un repère sur un pavé $OABCDEFG$ : $O$ est l'origine, $A(2\,;0\,;0)$, $C(0\,;3\,;0)$ et $D(0\,;0\,;4)$. Le point $P(x\,;y\,;z)$ vérifie $\vec{AP} = r\,\vec{AG} + s\,\vec{AE}$. Trouve des équations paramétriques et une équation cartésienne de son plan.`,
        steps: [
          { tag: 'composantes', text: R`$G(0\,;3\,;4)$ et $E(2\,;0\,;4)$, donc $\vec{AG}\begin{pmatrix} -2 \\ 3 \\ 4 \end{pmatrix}$ et $\vec{AE}\begin{pmatrix} 0 \\ 0 \\ 4 \end{pmatrix}$.` },
          { tag: 'paramétriques', text: R`$x = 2 - 2r$, $y = 3r$ et $z = 4r + 4s$.` },
          { tag: 'éliminer', text: R`$s$ n'apparaît que dans $z$ : la cote peut prendre n'importe quelle valeur. Avec $x$ et $y$ : $3x + 2y = 6 - 6r + 6r = 6$.` },
        ],
        result: { tag: 'le plan AEG', text: R`$3x + 2y - 6 = 0$ : il n'y a pas de $z$, le plan est vertical. Il contient aussi $C$.` },
      },
      {
        kind: 'definition',
        label: 'Équation cartésienne d’un plan',
        items: [
          R`Pour obtenir une **équation cartésienne** du plan, on élimine les paramètres $r$ et $s$ entre les trois équations paramétriques.`,
          R`On arrive à une équation de la forme $ax + by + cz + d = 0$, où $a$, $b$ et $c$ ne sont pas tous nuls.`,
          R`Le vecteur de composantes $(a\,;b\,;c)$ joue un rôle spécial : il est orthogonal à tous les vecteurs du plan (point [[#vecteur-normal]]).`,
          R`Les deux équations cartésiennes d'une droite sont les équations de deux plans dont la droite est l'intersection.`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'les équations du plan par trois points',
        formula: R`On donne $A(1\,;1\,;-1)$, $B(2\,;2\,;0)$ et $C(2\,;5\,;2)$. Vérifie que ces points ne sont pas alignés, puis écris les équations du plan $ABC$.`,
        steps: [
          { tag: 'non alignés', text: R`$\vec{AB}\begin{pmatrix} 1 \\ 1 \\ 1 \end{pmatrix}$ et $\vec{AC}\begin{pmatrix} 1 \\ 4 \\ 3 \end{pmatrix}$. La première composante demande $k = 1$, mais $1 \neq 4$ : ils ne sont pas colinéaires.` },
          { tag: 'paramétriques', text: R`(1) $x = 1 + r + s$ ; (2) $y = 1 + r + 4s$ ; (3) $z = -1 + r + 3s$.` },
          { tag: '(2) − (1) et (3) − (1)', text: R`$y - x = 3s$ et $z - x = -2 + 2s$ : le paramètre $r$ a disparu.` },
          { tag: 'éliminer s', text: R`$2(y - x) = 6s = 3(z - x + 2)$, soit $x + 2y - 3z - 6 = 0$.` },
          { tag: 'contrôle', text: R`$A$ : $1 + 2 + 3 - 6 = 0$ ✓. $B$ : $2 + 4 - 0 - 6 = 0$ ✓. $C$ : $2 + 10 - 6 - 6 = 0$ ✓.` },
        ],
        result: { tag: 'équation cartésienne', text: R`$ABC \equiv x + 2y - 3z - 6 = 0$` },
      },
      {
        kind: 'attention',
        label: 'Combine des équations différentes',
        text: R`Pour éliminer un paramètre, combine (1) avec (2), puis (1) avec (3). Si tu combines deux fois les mêmes équations, tu obtiens deux fois la même information. Tu ne peux plus éliminer le second paramètre.`,
      },
      {
        kind: 'exemple',
        badge: 'des points d’un plan',
        formula: R`(a) On donne $\alpha \equiv 3x + 2y - 5z = -4$. Trouve le point $A$ d'abscisse $3$ et d'ordonnée $1$. Trouve le point $B$ d'ordonnée $4$ et de cote $1$, puis le point $C$ d'abscisse $-5$ et de cote $3$. (b) Donne un vecteur directeur du plan $\beta \equiv 2x - 3y + z = 1$.`,
        steps: [
          { tag: 'A', text: R`$9 + 2 - 5z = -4$ donne $z = 3$.` },
          { tag: 'B', text: R`$3x + 8 - 5 = -4$ donne $x = -\dfrac{7}{3}$.` },
          { tag: 'C', text: R`$-15 + 2y - 15 = -4$ donne $y = 13$.` },
          { tag: '(b)', text: R`Deux points de $\beta$ : $(0\,;0\,;1)$ et $(1\,;0\,;-1)$. Le vecteur qui les relie est un vecteur directeur.` },
        ],
        result: { tag: 'résultat', text: R`$A(3\,;1\,;3)$, $B\left(-\dfrac{7}{3}\,;4\,;1\right)$, $C(-5\,;13\,;3)$ ; un vecteur directeur de $\beta$ : $\begin{pmatrix} 1 \\ 0 \\ -2 \end{pmatrix}$` },
      },
      {
        kind: 'featureTable',
        caption: 'Comment caractériser une droite ou un plan.',
        headers: ['', 'Géométrie synthétique', 'Géométrie vectorielle'],
        rows: [
          ['Droite', 'deux points distincts', 'deux points distincts'],
          ['Droite', '—', 'un point et un vecteur directeur'],
          ['Droite', 'l’intersection de deux plans sécants', '—'],
          ['Plan', 'trois points distincts non alignés', 'trois points distincts non alignés'],
          ['Plan', 'deux droites sécantes', 'un point et deux vecteurs directeurs non colinéaires'],
          ['Plan', 'deux droites parallèles distinctes', '—'],
          ['Plan', '—', R`un point et un vecteur normal (point [[#vecteur-normal]])`],
        ],
      },
      {
        kind: 'historique',
        titre: 'Monge met des équations dans l’espace',
        text: R`Vers 1800, **Gaspard Monge** enseigne à la toute jeune École polytechnique, à Paris. Avec son collègue Hachette, il publie un cours qui applique l'algèbre à la géométrie de l'espace. On y trouve l'équation d'un plan et les équations d'une droite, avec trois coordonnées. Les ingénieurs formés par Monge s'en servent pour les ponts, les machines et les fortifications.`,
        image: {
          src: '/images/historique/monge.jpg',
          alt: 'Portrait de Gaspard Monge',
          caption: 'Gaspard Monge (1746–1818), fondateur de la géométrie descriptive.',
        },
      },
      {
        kind: 'application',
        titre: 'Une coupe de scanner dans n’importe quel sens',
        text: R`Un scanner médical mesure le corps en millions de petits cubes, appelés **voxels**. Chaque voxel a un centre de coordonnées $(x\,;y\,;z)$ et une teinte de gris. Le médecin veut parfois voir une coupe penchée, le long d'un os. Il choisit un plan sur l'écran, et l'ordinateur en tire une équation $ax + by + cz + d = 0$. Il garde les voxels dont le centre vérifie presque cette équation, et il les affiche à plat. Le patient ne repasse pas dans la machine : tout se fait par le calcul.`,
        domaines: ['Médecine', 'Imagerie'],
      },
      {
        kind: 'entrainement',
        title: 'Équations d’un plan',
        generatorId: '64gen45',
        description: ['Écris les équations d’un plan donné par trois points, ou par un point et deux vecteurs directeurs. Passe des équations paramétriques à l’équation cartésienne.'],
        chantier: CH,
        whereLabel: OU,
      },
    ],
  },

  // ───────────────────────────── point 4 ─────────────────────────────
  {
    id: 'traces-plan',
    number: 4,
    title: 'Représenter un plan par ses traces',
    kicker: 'les points sur les axes, puis les traces sur les plans du repère',
    titreCourt: 'Traces d’un plan',
    partie: 'Droites et plans par des équations',
    essentiel: [
      R`La **trace** d'un plan sur un plan du repère est la droite où ils se coupent. On représente un plan par ses traces.`,
      R`Si $a$, $b$ et $c$ sont non nuls, le plan $ax + by + cz + d = 0$ coupe les trois axes. Pour chaque point, on annule deux coordonnées.`,
      R`Si un ou deux coefficients sont nuls, le plan est parallèle à un axe ou à un plan du repère.`,
    ],
    enTroisPhrases: [
      R`Pour dessiner un plan, on trace ses **traces** sur les plans du repère.`,
      R`On cherche d'abord où le plan coupe les axes, en annulant deux coordonnées.`,
      R`Une lettre absente de l'équation indique un axe parallèle au plan.`,
    ],
    cartes: [
      { question: R`Où le plan $4x + 6y + 3z - 12 = 0$ coupe-t-il les axes ?`, reponse: R`En $(3\,;0\,;0)$, $(0\,;2\,;0)$ et $(0\,;0\,;4)$.` },
      { question: R`Que peut-on dire du plan $4x + 3z - 12 = 0$ ?`, reponse: R`Il n'a pas de terme en $y$ : il est parallèle à l'axe $Oy$.` },
      { question: R`Quel plan coupe les axes en $(a\,;0\,;0)$, $(0\,;b\,;0)$ et $(0\,;0\,;c)$ ?`, reponse: R`$\dfrac{x}{a} + \dfrac{y}{b} + \dfrac{z}{c} = 1$.` },
      { question: R`Que décrit l'équation $x - y = 0$ ?`, reponse: R`Un plan vertical qui contient l'axe $Oz$.` },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`Une équation $ax + by + cz + d = 0$ ne se dessine pas comme une droite du plan. On montre le plan par ses **traces** : les droites où il coupe les plans du repère $xOy$, $yOz$ et $xOz$. Pour les trouver, on cherche d'abord où le plan coupe les axes.`,
      },
      {
        kind: 'methode',
        label: 'Méthode — représenter le plan ax + by + cz + d = 0 (a, b, c non nuls)',
        items: [
          R`Sur l'axe $Ox$, $y = 0$ et $z = 0$ : on calcule $x$, c'est le point $A$. De même sur $Oy$ (point $B$) et sur $Oz$ (point $C$).`,
          R`Relie $A$ et $B$ : c'est la trace du plan sur $xOy$. Relie aussi $B$ et $C$ (trace sur $yOz$), puis $C$ et $A$ (trace sur $xOz$).`,
          R`Le triangle $ABC$ représente le plan. Le plan, lui, continue au-delà du triangle.`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'les traces de 4x + 6y + 3z − 12 = 0',
        formula: R`Représente le plan $\pi \equiv 4x + 6y + 3z - 12 = 0$ par ses traces.`,
        steps: [
          { tag: 'axe Ox', text: R`$y = z = 0$ : $4x = 12$, donc $x = 3$. Le point $A(3\,;0\,;0)$.` },
          { tag: 'axe Oy', text: R`$x = z = 0$ : $6y = 12$, donc $y = 2$. Le point $B(0\,;2\,;0)$.` },
          { tag: 'axe Oz', text: R`$x = y = 0$ : $3z = 12$, donc $z = 4$. Le point $C(0\,;0\,;4)$.` },
          { tag: 'trace sur xOy', text: R`Avec $z = 0$ : la droite $4x + 6y - 12 = 0$ du plan $xOy$, qui passe par $A$ et $B$.` },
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
        badge: 'un plan parallèle à l’axe Oy',
        formula: R`Représente le plan $\pi \equiv 4x + 3z - 12 = 0$.`,
        steps: [
          { tag: 'les axes', text: R`Sur $Ox$ : $x = 3$, le point $A(3\,;0\,;0)$. Sur $Oz$ : $z = 4$, le point $C(0\,;0\,;4)$. Sur $Oy$ : on obtiendrait $-12 = 0$, ce qui est faux.` },
          { tag: 'pas de y', text: R`L'équation ne dit rien sur $y$. Un point de $\pi$ peut glisser parallèlement à $Oy$ sans sortir de $\pi$.` },
        ],
        result: { tag: 'dessin', text: R`$\pi$ contient la droite $AC$ et il est parallèle à l'axe $Oy$` },
        illustration: figTracesOy,
      },
      {
        kind: 'featureTable',
        caption: 'Plans particuliers : une ou deux lettres manquent dans l’équation.',
        headers: ['Équation', 'Le plan'],
        rows: [
          [R`$x = 0$`, R`le plan $yOz$`],
          [R`$z = 0$`, R`le plan $xOy$`],
          [R`$x - 2 = 0$`, R`parallèle à $yOz$, à l'abscisse $2$`],
          [R`$y + 1 = 0$`, R`parallèle à $xOz$, à l'ordonnée $-1$`],
          [R`$z - 3 = 0$`, R`parallèle à $xOy$, trois unités plus haut`],
          [R`$x - y = 0$ ou $x + y = 0$`, R`parallèle à l'axe $Oz$, et il contient cet axe`],
          [R`$x + z = 0$`, R`il contient l'axe $Oy$`],
          [R`$y - z = 0$`, R`il contient l'axe $Ox$`],
        ],
      },
      {
        kind: 'exemple',
        badge: 'deux plans à représenter',
        formula: R`Trouve les points où les plans $\alpha \equiv x + y + z = 4$ et $\beta \equiv 3x + y + 2z = 6$ coupent les axes. Donne la trace de $\beta$ sur le plan $xOy$.`,
        steps: [
          { tag: 'α', text: R`$x = 4$, $y = 4$ ou $z = 4$ quand les deux autres coordonnées sont nulles : $(4\,;0\,;0)$, $(0\,;4\,;0)$ et $(0\,;0\,;4)$.` },
          { tag: 'β', text: R`$3x = 6$, $y = 6$ et $2z = 6$ : $(2\,;0\,;0)$, $(0\,;6\,;0)$ et $(0\,;0\,;3)$.` },
          { tag: 'trace de β sur xOy', text: R`$z = 0$ : la droite $3x + y = 6$, qui passe par $(2\,;0\,;0)$ et $(0\,;6\,;0)$.` },
        ],
        result: { tag: 'résultat', text: R`chaque plan est représenté par le triangle de ses trois points sur les axes` },
      },
      {
        kind: 'exemple',
        badge: 'un plan donné par ses points sur les axes',
        formula: R`Un plan $\pi$ coupe les axes en $A(1\,;0\,;0)$, $B(0\,;3\,;0)$ et $C(0\,;0\,;-2)$. Vérifie que $x + \dfrac{y}{3} - \dfrac{z}{2} = 1$ est une équation de $\pi$.`,
        steps: [
          { tag: 'A, B, C', text: R`$1 + 0 - 0 = 1$ ✓ ; $0 + 1 - 0 = 1$ ✓ ; $0 + 0 + 1 = 1$ ✓.` },
          { tag: 'conclure', text: R`C'est l'équation d'un plan, et ce plan contient trois points non alignés de $\pi$ : c'est $\pi$.` },
        ],
        result: { tag: 'en général', text: R`si $a$, $b$, $c$ ne sont pas nuls, le plan $\dfrac{x}{a} + \dfrac{y}{b} + \dfrac{z}{c} = 1$ coupe les axes en $(a\,;0\,;0)$, $(0\,;b\,;0)$ et $(0\,;0\,;c)$` },
      },
      {
        kind: 'atelier',
        tag: 'traces-plan-widget',
        label: 'Manipule toi-même : les traces d’un plan',
        caption:
          'Règle les coefficients de l’équation, écrite dans l’atelier sous la forme ax + by + cz = d. Le nombre seul y est passé de l’autre côté du signe égal. ' +
          'Le plan apparaît dans le repère avec ses points sur les axes et ses traces. Mets un coefficient à 0 : le plan devient parallèle à un axe.',
      },
      {
        kind: 'application',
        titre: 'Les courbes de niveau d’une carte',
        text: R`Sur une carte de randonnée, les courbes de niveau relient les points de même altitude. On coupe le relief par des plans horizontaux $z = k$, tous les $10$ m par exemple. Chaque coupe donne une courbe, dessinée vue d'en haut, dans le plan $xOy$. Quand les courbes sont serrées, le terrain monte vite. Les cartes météo font pareil : les isobares relient les points de même pression.`,
        domaines: ['Géographie', 'Météorologie'],
      },
      {
        kind: 'entrainement',
        title: 'Traces d’un plan',
        generatorId: '64gen48',
        description: ['Trouve les points où un plan coupe les axes, puis ses traces sur les plans du repère.'],
        chantier: CH,
        whereLabel: OU,
      },
    ],
  },

  // ───────────────────────────── point 5 ─────────────────────────────
  {
    id: 'vecteur-normal',
    number: 5,
    title: 'Vecteur normal et équation d’un plan',
    kicker: 'a(x − x_A) + b(y − y_A) + c(z − z_A) = 0',
    titreCourt: 'Vecteur normal',
    partie: 'Droites et plans par des équations',
    essentiel: [
      R`Un **vecteur normal** à un plan est un vecteur non nul orthogonal à tout vecteur de ce plan.`,
      R`Le plan par $A(x_A\,;y_A\,;z_A)$, de vecteur normal $\vec{n}\begin{pmatrix} a \\ b \\ c \end{pmatrix}$, a pour équation $a(x - x_A) + b(y - y_A)$ $+ c(z - z_A) = 0$.`,
      R`Dans l'autre sens, $(a\,;b\,;c)$ est un vecteur normal au plan $ax + by + cz + d = 0$.`,
    ],
    enTroisPhrases: [
      R`Un **vecteur normal** est orthogonal à tous les vecteurs du plan.`,
      R`Le point $P$ est dans le plan quand $\vec{AP}$ est orthogonal à $\vec{n}$.`,
      R`Les coefficients de $x$, $y$ et $z$ dans l'équation donnent un vecteur normal.`,
    ],
    cartes: [
      { question: R`Équation du plan par $A(1\,;0\,;-4)$, de vecteur normal $\vec{n}\begin{pmatrix} 1 \\ -2 \\ 3 \end{pmatrix}$ ?`, reponse: R`$1(x - 1) - 2(y - 0) + 3(z + 4) = 0$, soit $x - 2y + 3z = -11$.` },
      { question: R`Donne un vecteur normal au plan $2x - y + 5z - 7 = 0$.`, reponse: R`$\vec{n}\begin{pmatrix} 2 \\ -1 \\ 5 \end{pmatrix}$, ou un de ses multiples non nuls.` },
      { question: R`$(a\,;b\,;c)$ est-il un vecteur directeur du plan $ax + by + cz + d = 0$ ?`, reponse: R`Non : c'est un vecteur **normal**, orthogonal au plan.` },
      { question: R`Sur quelle relation repose la démonstration de l'équation ?`, reponse: R`Deux vecteurs orthogonaux vérifient $x_u x_v + y_u y_v + z_u z_v = 0$.` },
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
        text: R`Au point [[#equations-plan]], l'équation cartésienne venait de l'élimination de deux paramètres. Il y a un chemin plus court : un point du plan et un vecteur perpendiculaire au plan suffisent. Le repère est orthonormé.`,
      },
      {
        kind: 'definition',
        label: 'Vecteur normal à un plan',
        items: [
          R`Un vecteur **normal** à un plan est un vecteur non nul orthogonal à tout vecteur de ce plan.`,
          R`Un plan est fixé par un point et un vecteur normal.`,
        ],
      },
      { kind: 'illustration', illustration: figNormal },
      {
        kind: 'intuition',
        label: 'Une table et un fil à plomb',
        text: R`Pose une table bien horizontale. Le fil à plomb pend tout droit : il donne la direction normale à la table. Tout ce qui est posé à plat sur la table fait un angle droit avec ce fil. C'est la règle du vecteur normal : un vecteur $\vec{AP}$ « posé » dans le plan est orthogonal à $\vec{n}$.`,
      },
      {
        kind: 'definition',
        label: 'Équation d’un plan par un point et un vecteur normal',
        items: [
          R`Le plan $\pi$ passe par $A(x_A\,;y_A\,;z_A)$ et a pour vecteur normal $\vec{n}\begin{pmatrix} a \\ b \\ c \end{pmatrix}$. Alors :`,
          R`$\pi \equiv a(x - x_A) + b(y - y_A)$ $+ c(z - z_A) = 0$.`,
          R`Les coefficients $a$, $b$ et $c$ ne sont pas tous nuls, car $\vec{n}$ n'est pas le vecteur nul.`,
          R`En développant, l'équation s'écrit aussi $ax + by + cz = ax_A + by_A + cz_A$.`,
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — l’équation d’un plan par un point et un vecteur normal',
        blocks: [
          {
            kind: 'para',
            text: R`Soit $P(x\,;y\,;z)$ un point du plan $\pi$. Le vecteur $\vec{n}$ est normal à $\pi$ : il est orthogonal à tout vecteur de ce plan, en particulier au vecteur $\vec{AP}$.`,
          },
          {
            kind: 'para',
            text: R`Les composantes de ces deux vecteurs sont $\vec{n}\begin{pmatrix} a \\ b \\ c \end{pmatrix}$ et $\vec{AP}\begin{pmatrix} x - x_A \\ y - y_A \\ z - z_A \end{pmatrix}$.`,
          },
          {
            kind: 'para',
            text: R`Deux vecteurs orthogonaux vérifient la relation $x_u x_v + y_u y_v + z_u z_v = 0$ ([[6e-4h/calcul-vectoriel-espace#orthogonaux]]). On obtient donc $a(x - x_A) + b(y - y_A)$ $+ c(z - z_A) = 0$.`,
          },
          {
            kind: 'para',
            text: R`**Dans l'autre sens.** Prends deux points $P$ et $Q$ du plan $ax + by + cz + d = 0$. Alors $ax_P + by_P + cz_P + d = 0$ et $ax_Q + by_Q + cz_Q + d = 0$.`,
          },
          {
            kind: 'para',
            text: R`On soustrait ces deux égalités : $a(x_Q - x_P) + b(y_Q - y_P)$ $+ c(z_Q - z_P) = 0$. Le vecteur $\vec{PQ}$ est donc orthogonal à $(a\,;b\,;c)$, pour tous les points $P$ et $Q$ du plan.`,
          },
        ],
      },
      {
        kind: 'exemple',
        badge: 'un vecteur normal et un point donnés',
        formula: R`Écris une équation cartésienne du plan $\pi$ de vecteur normal $\vec{n}\begin{pmatrix} 1 \\ -2 \\ 3 \end{pmatrix}$, qui comprend le point $A(1\,;0\,;-4)$.`,
        steps: [
          { tag: 'remplacer', text: R`$1(x - 1) - 2(y - 0) + 3(z + 4) = 0$` },
          { tag: 'développer', text: R`$x - 1 - 2y + 3z + 12 = 0$` },
        ],
        result: { tag: 'équation cartésienne', text: R`$\pi \equiv x - 2y + 3z = -11$` },
      },
      {
        kind: 'exemple',
        badge: 'le plan perpendiculaire à une droite',
        formula: R`On donne $A(1\,;0\,;3)$, $B(3\,;-2\,;4)$ et $C(4\,;0\,;10)$. Le plan $\pi$ comprend $C$ et la droite $AB$ lui est perpendiculaire. Écris une équation de $\pi$. Les points $D(6\,;1\,;8)$ et $E(4\,;-3\,;5)$ sont-ils dans $\pi$ ?`,
        steps: [
          { tag: 'vecteur normal', text: R`$\vec{AB}\begin{pmatrix} 2 \\ -2 \\ 1 \end{pmatrix}$ est orthogonal à tout vecteur $\vec{CP}$ du plan : c'est un vecteur normal à $\pi$.` },
          { tag: 'équation', text: R`$2(x - 4) - 2(y - 0) + (z - 10) = 0$, soit $2x - 2y + z = 18$.` },
          { tag: 'D', text: R`$12 - 2 + 8 = 18$ ✓ : $D \in \pi$.` },
          { tag: 'E', text: R`$8 + 6 + 5 = 19 \neq 18$ : $E \notin \pi$.` },
        ],
        result: { tag: 'résultat', text: R`$\pi \equiv 2x - 2y + z = 18$ ; $D \in \pi$ et $E \notin \pi$` },
      },
      {
        kind: 'exemple',
        badge: 'trois plans à écrire',
        formula: R`Écris une équation cartésienne de chaque plan. (a) Par $A(2\,;-1\,;-1)$, de vecteur normal $\begin{pmatrix} 1 \\ 0 \\ 1 \end{pmatrix}$. (b) Par $A(2\,;-1\,;3)$, perpendiculaire à la droite de vecteur directeur $\begin{pmatrix} 3 \\ -1 \\ -4 \end{pmatrix}$. (c) Par $A(1\,;2\,;-1)$, orthogonal à la droite $AB$, avec $B(3\,;-4\,;-2)$.`,
        steps: [
          { tag: '(a)', text: R`$(x - 2) + (z + 1) = 0$, soit $x + z = 1$.` },
          { tag: '(b)', text: R`Le vecteur directeur de la droite est normal au plan : $3(x - 2) - (y + 1) - 4(z - 3) = 0$.` },
          { tag: '(c)', text: R`$\vec{AB}\begin{pmatrix} 2 \\ -6 \\ -1 \end{pmatrix}$ est normal : $2(x - 1) - 6(y - 2) - (z + 1) = 0$.` },
        ],
        result: { tag: 'résultat', text: R`(a) $x + z = 1$ ; (b) $3x - y - 4z = -5$ ; (c) $2x - 6y - z = -9$` },
      },
      {
        kind: 'piege',
        label: 'Normal n’est pas directeur',
        text: R`Dans $\pi \equiv 2x - y + 5z - 7 = 0$, le vecteur $(2\,;-1\,;5)$ est **orthogonal** au plan. Ce n'est pas un vecteur directeur de $\pi$. Une droite de vecteur directeur $(2\,;-1\,;5)$ perce le plan à angle droit.`,
      },
      {
        kind: 'application',
        titre: 'Tourner un panneau solaire vers le soleil',
        text: R`Un panneau solaire produit le plus quand les rayons le frappent de face. Le panneau est un morceau de plan. Son vecteur normal sort de la face qui capte la lumière. Le meilleur réglage : le vecteur normal pointe vers le soleil. Certaines centrales font tourner leurs panneaux au fil de la journée. Un moteur suit le soleil, et le vecteur normal le suit avec lui.`,
        domaines: ['Énergie', 'Physique'],
        image: {
          src: '/images/application/panneaux-solaires.jpg',
          alt: 'Panneaux solaires sur un toit',
          caption: 'Panneaux solaires sur un toit. Photo : Pujanak, domaine public, via Wikimedia Commons.',
        },
      },
      {
        kind: 'entrainement',
        title: 'Plan et vecteur normal',
        generatorId: '64gen46',
        description: ['Écris l’équation cartésienne d’un plan à partir d’un point et d’un vecteur normal. Lis un vecteur normal dans une équation.'],
        chantier: CH,
        whereLabel: OU,
      },
    ],
  },
]
