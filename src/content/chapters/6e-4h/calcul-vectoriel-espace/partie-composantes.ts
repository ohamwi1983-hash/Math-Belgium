import type { ChapterSection } from '../../../types'
import { figAvions, figChaslesAB, figMilieu, figPoutre, figLosange, figOrthogonaux, figRectangle } from './figures'

/**
 * 6e (4h) — Calcul vectoriel dans l'espace, partie « Les composantes » (points 5 à 8).
 * Manuel 4h, explorations 5 (avions et tour de contrôle) et 6 (vecteurs orthogonaux dans un cube de côté 2),
 * synthèses 4 (3.6 composantes, 3.7 opérations + exemple, 3.8 composantes de AB JUSTIFIÉES par Chasles, 3.9 milieu
 * JUSTIFIÉ par le parallélogramme, remarque AM = MB), 5 (3.10 distance et norme) et 6 (3.11 définition, 3.12 propriété
 * DÉMONTRÉE par Pythagore dans le triangle OMP), exercices 6 à 13 (reformulés ; ex. 11, 12, 13 avec leurs nombres).
 * Le manuel 4h ne prononce jamais « produit scalaire » : le critère d'orthogonalité s'écrit seulement
 * x_u·x_v + y_u·y_v + z_u·z_v = 0, jamais avec ce mot (ni angle de deux vecteurs, ni Al Kashi).
 * Repris de `5e-6h/geometrie-vectorielle` (points 5 à 7 et 15, inchangés) : textes en français facile et figures ;
 * aucun atelier (celui de l'angle de deux vecteurs repose sur le produit scalaire : non repris).
 * Cartes : 64gen33 (point 5), 64gen32, 64gen34, 64gen38, 64gen39 (point 6), 64gen36, 64gen37 (point 7),
 * 64gen40, 64gen41 détective (point 8). Nombres recalculés : `scratchpad/6e4h/ch3/cours/calculs.py`.
 */

const R = String.raw

export const sectionsComposantes: ChapterSection[] = [
  {
    id: 'composantes',
    number: 5,
    title: 'Les composantes d’un vecteur',
    kicker: 'les coordonnées de M sont les composantes de OM — on calcule composante par composante',
    titreCourt: 'Les composantes',
    partie: 'Calculer avec les composantes',
    essentiel: [
      R`Les **composantes** du vecteur $\vec{u} = \vec{OM}$ sont les coordonnées $(x_M\,;y_M\,;z_M)$ du point $M$. On les écrit en colonne : $\vec{u}\begin{pmatrix} x_u \\ y_u \\ z_u \end{pmatrix}$.`,
      R`On additionne deux vecteurs et on multiplie un vecteur par un réel **composante par composante**.`,
    ],
    enTroisPhrases: [
      R`Dans un repère de l'espace, trois nombres décrivent un vecteur : ses **composantes**.`,
      R`Ce sont les coordonnées du point $M$ quand le vecteur est dessiné à partir de l'origine : $\vec{u} = \vec{OM}$.`,
      R`Somme et produit par un réel se calculent composante par composante.`,
    ],
    cartes: [
      { question: R`Que valent les composantes de $\vec{OM}$ ?`, reponse: R`Les coordonnées du point $M$.` },
      { question: R`$\vec{u}\begin{pmatrix} 1 \\ 2 \\ -1 \end{pmatrix}$ et $\vec{v}\begin{pmatrix} 0 \\ -2 \\ 5 \end{pmatrix}$ : composantes de $\vec{u} + \vec{v}$ ?`, reponse: R`$\begin{pmatrix} 1 \\ 0 \\ 4 \end{pmatrix}$.` },
      { question: R`Composantes de $3\vec{u}$ si $\vec{u}\begin{pmatrix} 1 \\ 2 \\ -1 \end{pmatrix}$ ?`, reponse: R`$\begin{pmatrix} 3 \\ 6 \\ -3 \end{pmatrix}$.` },
      { question: R`$\begin{pmatrix} 1 \\ 2 \\ 3 \end{pmatrix}$ et $\begin{pmatrix} 2 \\ 4 \\ 5 \end{pmatrix}$ sont-ils colinéaires ?`, reponse: R`Non : $k = 2$ pour les deux premières composantes, mais $3 \cdot 2 \neq 5$.` },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`Une fois un repère choisi, plus besoin de dessin. On dessine le vecteur à partir de l'origine : $\vec{u} = \vec{OM}$. Ce point $M$ existe et il est unique (point [[#vecteurs]]). Ses trois coordonnées décrivent donc le vecteur.`,
      },
      {
        kind: 'definition',
        label: 'Composantes d’un vecteur',
        items: [
          R`Les **composantes** du vecteur $\vec{u} = \vec{OM}$ sont les coordonnées $(x_M\,;y_M\,;z_M)$ du point $M$.`,
          R`On les note en colonne : $\vec{u}\begin{pmatrix} x_u \\ y_u \\ z_u \end{pmatrix}$. Si $\vec{u} = \vec{OM}$, alors $\begin{pmatrix} x_u \\ y_u \\ z_u \end{pmatrix} = \begin{pmatrix} x_M \\ y_M \\ z_M \end{pmatrix}$.`,
          R`Deux vecteurs sont égaux exactement quand ils ont les mêmes trois composantes. Le vecteur nul a pour composantes $\begin{pmatrix} 0 \\ 0 \\ 0 \end{pmatrix}$.`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'deux avions vus de la tour de contrôle',
        formula: R`Un avion vient de décoller : il est à 1 km vers l'est de la tour, 4 km vers le nord et 700 m d'altitude. Un second avion va atterrir : 5 km vers l'est, 6 km vers le nord, 4 200 m d'altitude. Décris la position de chaque avion par un vecteur, en km.`,
        steps: [
          { tag: 'le repère', text: R`origine $O$ à la tour, $Ox$ vers l'est, $Oy$ vers le nord, $Oz$ vers le haut, unité : 1 km` },
          { tag: 'premier avion', text: R`$\vec{OA_1}\begin{pmatrix} 1 \\ 4 \\ 0{,}7 \end{pmatrix}$, car 700 m $= 0{,}7$ km` },
          { tag: 'second avion', text: R`$\vec{OA_2}\begin{pmatrix} 5 \\ 6 \\ 4{,}2 \end{pmatrix}$` },
        ],
        result: { tag: 'résultat', text: R`les **vecteurs-positions** des avions ont pour composantes leurs coordonnées` },
        illustration: figAvions,
      },
      {
        kind: 'definition',
        label: 'Calculer avec les composantes',
        items: [
          R`Soit $\vec{u}\begin{pmatrix} x_u \\ y_u \\ z_u \end{pmatrix}$ et $\vec{v}\begin{pmatrix} x_v \\ y_v \\ z_v \end{pmatrix}$, et $k$ un réel.`,
          R`**Somme** : $\vec{u} + \vec{v}$ a pour composantes $\begin{pmatrix} x_u+x_v \\ y_u+y_v \\ z_u+z_v \end{pmatrix}$.`,
          R`**Produit par un réel** : $k\vec{u}$ a pour composantes $\begin{pmatrix} k x_u \\ k y_u \\ k z_u \end{pmatrix}$.`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'une somme et un produit par un réel',
        formula: R`Soit $\vec{u}\begin{pmatrix} 1 \\ 2 \\ -1 \end{pmatrix}$ et $\vec{v}\begin{pmatrix} 0 \\ -2 \\ 5 \end{pmatrix}$. Calcule les composantes de $\vec{u} + \vec{v}$, de $3\vec{u}$ et de $2\vec{u} - \vec{v}$.`,
        steps: [
          { tag: 'somme', text: R`$\begin{pmatrix} 1+0 \\ 2-2 \\ -1+5 \end{pmatrix} = \begin{pmatrix} 1 \\ 0 \\ 4 \end{pmatrix}$` },
          { tag: 'produit par 3', text: R`$\begin{pmatrix} 3 \cdot 1 \\ 3 \cdot 2 \\ 3 \cdot (-1) \end{pmatrix} = \begin{pmatrix} 3 \\ 6 \\ -3 \end{pmatrix}$` },
          { tag: 'les deux à la fois', text: R`$\begin{pmatrix} 2 \cdot 1 - 0 \\ 2 \cdot 2 - (-2) \\ 2 \cdot (-1) - 5 \end{pmatrix} = \begin{pmatrix} 2 \\ 6 \\ -7 \end{pmatrix}$` },
        ],
        result: { tag: 'résultat', text: R`$\vec{u} + \vec{v}\begin{pmatrix} 1 \\ 0 \\ 4 \end{pmatrix}$, $3\vec{u}\begin{pmatrix} 3 \\ 6 \\ -3 \end{pmatrix}$ et $2\vec{u} - \vec{v}\begin{pmatrix} 2 \\ 6 \\ -7 \end{pmatrix}$` },
      },
      {
        kind: 'exemple',
        badge: 'les sommets d’un cube dans un repère',
        formula: R`On construit un repère orthonormé sur le cube $OABCDEFG$ d'arête $2$ : $A$ sur $Ox$, $C$ sur $Oy$, $D$ sur $Oz$. Donne les coordonnées des sommets, puis celles du point $P$ tel que $\vec{OP} = \dfrac{1}{4}\vec{OB}$.`,
        steps: [
          { tag: 'le sol', text: R`$O(0\,;0\,;0)$, $A(2\,;0\,;0)$, $B(2\,;2\,;0)$, $C(0\,;2\,;0)$` },
          { tag: 'le dessus', text: R`$D(0\,;0\,;2)$, $E(2\,;0\,;2)$, $F(2\,;2\,;2)$, $G(0\,;2\,;2)$` },
          { tag: 'le point P', text: R`$\vec{OB}\begin{pmatrix} 2 \\ 2 \\ 0 \end{pmatrix}$, donc $\vec{OP}\begin{pmatrix} 0{,}5 \\ 0{,}5 \\ 0 \end{pmatrix}$` },
        ],
        result: { tag: 'résultat', text: R`$P(0{,}5\,;0{,}5\,;0)$ : les composantes de $\vec{OP}$ sont les coordonnées de $P$` },
      },
      {
        kind: 'astuce',
        label: 'Colinéaires ? Le même nombre pour les trois composantes',
        text: R`$\vec{v} = k \cdot \vec{u}$ se lit composante par composante : $x_v = k x_u$, $y_v = k y_u$ et $z_v = k z_u$. Par exemple, $\begin{pmatrix} 2 \\ -6 \\ 2 \end{pmatrix} = 2 \cdot \begin{pmatrix} 1 \\ -3 \\ 1 \end{pmatrix}$ : ces deux vecteurs sont colinéaires.`,
      },
      {
        kind: 'piege',
        label: 'Deux composantes ne suffisent pas',
        text: R`$\begin{pmatrix} 1 \\ 2 \\ 3 \end{pmatrix}$ et $\begin{pmatrix} 2 \\ 4 \\ 5 \end{pmatrix}$ ont leurs deux premières composantes dans le rapport $2$. Pourtant, $3 \cdot 2 = 6 \neq 5$ : ils ne sont pas colinéaires. Vérifie toujours les trois composantes.`,
      },
      {
        kind: 'application',
        titre: 'Un personnage de jeu vidéo qui saute',
        text: R`Dans un jeu vidéo en 3D, la position d'un personnage est un triplet $(x\,;y\,;z)$. Soixante fois par seconde, l'ordinateur lui ajoute un petit vecteur de déplacement, composante par composante. Pendant un saut, la troisième composante est d'abord positive : le personnage monte. Puis elle devient négative : il retombe. Toute l'animation n'est qu'une suite d'additions de vecteurs.`,
        domaines: ['Jeux vidéo', 'Informatique'],
      },
      {
        kind: 'entrainement',
        title: "Combinaison de vecteurs de l'espace",
        generatorId: '64gen33',
        description: ['Calcule les composantes d’une somme de vecteurs, d’un produit par un réel ou d’une combinaison des deux.'],
        chantier: '6e-4h',
        whereLabel: "6e (4h) → « 3. Calcul vectoriel dans l'espace »",
      },
    ],
  },

  {
    id: 'composantes-ab-milieu',
    number: 6,
    title: 'Les composantes de AB et le milieu d’un segment',
    kicker: 'AB : arrivée moins départ — milieu : moyenne des coordonnées',
    titreCourt: 'Vecteur AB et milieu',
    partie: 'Calculer avec les composantes',
    essentiel: [
      R`Pour $A(x_A\,;y_A\,;z_A)$ et $B(x_B\,;y_B\,;z_B)$ : $\vec{AB}\begin{pmatrix} x_B-x_A \\ y_B-y_A \\ z_B-z_A \end{pmatrix}$. C'est « arrivée moins départ ».`,
      R`Le milieu $M$ de $[AB]$ a pour coordonnées $\left(\dfrac{x_A+x_B}{2}\,;\dfrac{y_A+y_B}{2}\,;\dfrac{z_A+z_B}{2}\right)$ : les moyennes des coordonnées de $A$ et de $B$.`,
    ],
    enTroisPhrases: [
      R`On calcule le vecteur qui va d'un point $A$ à un point $B$.`,
      R`Ses composantes valent « arrivée moins départ » : $x_B - x_A$, $y_B - y_A$ et $z_B - z_A$.`,
      R`Le milieu de $[AB]$, lui, se calcule avec des moyennes, jamais avec des différences.`,
    ],
    cartes: [
      { question: R`$A(1\,;-1\,;2)$ et $B(2\,;3\,;-1)$ : composantes de $\vec{AB}$ ?`, reponse: R`$\begin{pmatrix} 1 \\ 4 \\ -3 \end{pmatrix}$.` },
      { question: R`Coordonnées du milieu $M$ de $[AB]$ ?`, reponse: R`$\left(\dfrac{x_A+x_B}{2}\,;\dfrac{y_A+y_B}{2}\,;\dfrac{z_A+z_B}{2}\right)$.` },
      { question: R`D'où vient « arrivée moins départ » ?`, reponse: R`De la relation de Chasles : $\vec{AB} = \vec{OB} - \vec{OA}$.` },
      { question: R`Milieu de $[AB]$ avec $A(3\,;-1\,;4)$ et $B(-1\,;5\,;0)$ ?`, reponse: R`$M(1\,;2\,;2)$.` },
    ],
    blocks: [
      {
        kind: 'definition',
        label: 'Composantes du vecteur AB',
        items: [R`Soit $A(x_A\,;y_A\,;z_A)$ et $B(x_B\,;y_B\,;z_B)$. Les composantes du vecteur $\vec{AB}$ sont $\begin{pmatrix} x_B-x_A \\ y_B-y_A \\ z_B-z_A \end{pmatrix}$ : « arrivée moins départ ».`],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — les composantes du vecteur AB',
        blocks: [
          {
            kind: 'para',
            text: R`Dessine les vecteurs $\vec{OA}$ et $\vec{OB}$ à partir de l'origine. La relation de Chasles donne $\vec{OB} = \vec{OA} + \vec{AB}$, donc $\vec{AB} = \vec{OB} - \vec{OA}$.`,
          },
          { kind: 'illustration', illustration: figChaslesAB },
          {
            kind: 'para',
            text: R`Passe aux composantes. Celles de $\vec{OA}$ et de $\vec{OB}$ sont les coordonnées de $A$ et de $B$ (point [[#composantes]]). On soustrait composante par composante :`,
          },
          {
            kind: 'para',
            text: R`$\begin{pmatrix} x_B \\ y_B \\ z_B \end{pmatrix} - \begin{pmatrix} x_A \\ y_A \\ z_A \end{pmatrix} = \begin{pmatrix} x_B-x_A \\ y_B-y_A \\ z_B-z_A \end{pmatrix}$.`,
          },
        ],
      },
      {
        kind: 'exemple',
        badge: 'composantes de AB dans l’espace',
        formula: R`$A(1\,;-1\,;2)$ et $B(2\,;3\,;-1)$. Calcule les composantes de $\vec{AB}$.`,
        steps: [{ tag: 'arrivée moins départ', text: R`$\begin{pmatrix} 2-1 \\ 3-(-1) \\ -1-2 \end{pmatrix}$` }],
        result: { tag: 'résultat', text: R`$\vec{AB}\begin{pmatrix} 1 \\ 4 \\ -3 \end{pmatrix}$ : on avance de $1$ selon $x$, de $4$ selon $y$, et on descend de $3$` },
      },
      {
        kind: 'exemple',
        badge: 'quatre vecteurs dans le cube d’arête 2',
        formula: R`Dans le cube $OABCDEFG$ d'arête $2$ de l'exemple du point [[#composantes]], calcule les composantes de $\vec{AB}$, $\vec{AC}$, $\vec{AG}$ et $\vec{DB}$.`,
        steps: [
          { tag: 'AB et AC', text: R`$\vec{AB}\begin{pmatrix} 0 \\ 2 \\ 0 \end{pmatrix}$ et $\vec{AC}\begin{pmatrix} -2 \\ 2 \\ 0 \end{pmatrix}$` },
          { tag: 'AG et DB', text: R`$\vec{AG}\begin{pmatrix} -2 \\ 2 \\ 2 \end{pmatrix}$ et $\vec{DB}\begin{pmatrix} 2 \\ 2 \\ -2 \end{pmatrix}$` },
        ],
        result: { tag: 'contrôle', text: R`$\vec{AG} = \vec{AC} + \vec{CG}$ : $\begin{pmatrix} -2 \\ 2 \\ 0 \end{pmatrix} + \begin{pmatrix} 0 \\ 0 \\ 2 \end{pmatrix} = \begin{pmatrix} -2 \\ 2 \\ 2 \end{pmatrix}$` },
      },
      {
        kind: 'exemple',
        badge: 'une combinaison de vecteurs',
        formula: R`On donne $A(1\,;2\,;-1)$, $B(2\,;1\,;0)$, $C(3\,;2\,;-7)$ et $D(1\,;1\,;1)$. Soit $\vec{u} = \vec{AB}$ et $\vec{v} = \vec{CD}$. Calcule les composantes de $\vec{u}$, $\vec{v}$, $\vec{u} + \vec{v}$ et $2\vec{u} - 3\vec{v}$.`,
        steps: [
          { tag: 'arrivée moins départ', text: R`$\vec{u}\begin{pmatrix} 1 \\ -1 \\ 1 \end{pmatrix}$ et $\vec{v}\begin{pmatrix} -2 \\ -1 \\ 8 \end{pmatrix}$` },
          { tag: 'somme', text: R`$\vec{u} + \vec{v}\begin{pmatrix} -1 \\ -2 \\ 9 \end{pmatrix}$` },
          { tag: 'composante par composante', text: R`$\begin{pmatrix} 2 \cdot 1 - 3 \cdot (-2) \\ 2 \cdot (-1) - 3 \cdot (-1) \\ 2 \cdot 1 - 3 \cdot 8 \end{pmatrix}$` },
        ],
        result: { tag: 'résultat', text: R`$2\vec{u} - 3\vec{v}\begin{pmatrix} 8 \\ 1 \\ -22 \end{pmatrix}$` },
      },
      {
        kind: 'exemple',
        badge: 'un point défini par une égalité de vecteurs',
        formula: R`Avec les mêmes points, calcule les coordonnées du point $M$ tel que $\vec{BM} = \dfrac{1}{2}\vec{AC}$.`,
        steps: [
          { tag: 'composantes de AC', text: R`$\vec{AC}\begin{pmatrix} 2 \\ 0 \\ -6 \end{pmatrix}$, donc $\dfrac{1}{2}\vec{AC}\begin{pmatrix} 1 \\ 0 \\ -3 \end{pmatrix}$` },
          { tag: 'arrivée = départ + vecteur', text: R`$x_M = 2 + 1$, $y_M = 1 + 0$, $z_M = 0 + (-3)$` },
        ],
        result: { tag: 'résultat', text: R`$M(3\,;1\,;-3)$` },
      },
      { kind: 'subheading', text: 'Le milieu d’un segment' },
      {
        kind: 'definition',
        label: 'Coordonnées du milieu d’un segment',
        items: [R`Soit $A(x_A\,;y_A\,;z_A)$ et $B(x_B\,;y_B\,;z_B)$. Le milieu $M$ du segment $[AB]$ a pour coordonnées $\left(\dfrac{x_A+x_B}{2}\,;\dfrac{y_A+y_B}{2}\,;\dfrac{z_A+z_B}{2}\right)$.`],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — les coordonnées du milieu',
        blocks: [
          {
            kind: 'para',
            text: R`Construis le parallélogramme bâti sur $\vec{OA}$ et $\vec{OB}$. Sa diagonale qui part de $O$ représente $\vec{OA} + \vec{OB}$.`,
          },
          { kind: 'illustration', illustration: figMilieu },
          {
            kind: 'para',
            text: R`Les diagonales d'un parallélogramme se coupent en leur milieu. Le milieu $M$ de $[AB]$ est donc aussi le milieu de l'autre diagonale : $\vec{OA} + \vec{OB} = 2\vec{OM}$, ou $\vec{OM} = \dfrac{\vec{OA} + \vec{OB}}{2}$.`,
          },
          {
            kind: 'para',
            text: R`En composantes, $\vec{OM}$ a pour composantes $\dfrac{1}{2}\begin{pmatrix} x_A+x_B \\ y_A+y_B \\ z_A+z_B \end{pmatrix}$. Ce sont les coordonnées du point $M$.`,
          },
        ],
      },
      {
        kind: 'para',
        text: R`**Remarque.** On peut aussi trouver ces coordonnées avec l'égalité $\vec{AM} = \vec{MB}$ : $M$ est au milieu exactement quand ces deux vecteurs sont égaux.`,
      },
      {
        kind: 'exempleLibre',
        label: 'Autre chemin — le milieu avec l’égalité AM = MB',
        blocks: [
          {
            kind: 'para',
            text: R`Écris $\vec{AM} = \vec{MB}$ pour la première composante : $x_M - x_A = x_B - x_M$.`,
          },
          {
            kind: 'para',
            text: R`Donc $2x_M = x_A + x_B$, et $x_M = \dfrac{x_A + x_B}{2}$. Le même calcul sur la deuxième et la troisième composante donne $y_M$ et $z_M$.`,
          },
        ],
      },
      {
        kind: 'exemple',
        badge: 'un milieu et trois centres dans le cube',
        formula: R`Calcule le milieu de $[AB]$ avec $A(3\,;-1\,;4)$ et $B(-1\,;5\,;0)$. Puis prends le cube $OABCDEFG$ d'arête $2$. Calcule le centre $M'$ de la face $OABC$, le centre $Q$ de la face $BCGF$ et le centre $R$ du cube.`,
        steps: [
          { tag: 'moyennes', text: R`$\left(\dfrac{3 - 1}{2}\,;\dfrac{-1 + 5}{2}\,;\dfrac{4 + 0}{2}\right) = (1\,;2\,;2)$` },
          { tag: 'centre d’une face', text: R`$M'$ est le milieu de la diagonale $[OB]$ : $M'(1\,;1\,;0)$. $Q$ est le milieu de $[BG]$ : $Q(1\,;2\,;1)$` },
          { tag: 'centre du cube', text: R`$R$ est le milieu de la grande diagonale $[OF]$ : $R(1\,;1\,;1)$` },
        ],
        result: { tag: 'résultat', text: R`$(1\,;2\,;2)$, puis $M'(1\,;1\,;0)$, $Q(1\,;2\,;1)$ et $R(1\,;1\,;1)$` },
      },
      {
        kind: 'piege',
        label: 'Milieu ≠ différence des coordonnées',
        text: R`Les coordonnées du milieu sont des **moyennes** : on additionne, puis on divise par $2$. La différence « arrivée moins départ » donne les composantes de $\vec{AB}$, un tout autre objet.`,
      },
      { kind: 'subheading', text: 'Alignés ou coplanaires, avec des coordonnées' },
      {
        kind: 'exemple',
        badge: 'trois points alignés',
        formula: R`$A(1\,;2\,;3)$, $B(2\,;-1\,;4)$ et $C(3\,;-4\,;5)$. Ces points sont-ils alignés ?`,
        steps: [
          { tag: 'composantes', text: R`$\vec{AB}\begin{pmatrix} 1 \\ -3 \\ 1 \end{pmatrix}$ et $\vec{AC}\begin{pmatrix} 2 \\ -6 \\ 2 \end{pmatrix}$` },
          { tag: 'chercher k', text: R`$2 = 2 \cdot 1$, $-6 = 2 \cdot (-3)$, $2 = 2 \cdot 1$ : le même $k = 2$ partout` },
        ],
        result: { tag: 'résultat', text: R`$\vec{AC} = 2\vec{AB}$ : $A$, $B$ et $C$ sont alignés, et $B$ est le milieu de $[AC]$` },
      },
      {
        kind: 'exemple',
        badge: 'un point dans le plan (ABC) : trouver m',
        formula: R`On donne $A(1\,;-2\,;0)$, $B(0\,;1\,;3)$ et $C(-1\,;2\,;1)$. Ces points ne sont pas alignés. Quelle valeur faut-il donner à $m$ pour que $D(2\,;-3\,;m)$ soit dans le plan $(ABC)$ ?`,
        steps: [
          { tag: 'composantes', text: R`$\vec{AB}\begin{pmatrix} -1 \\ 3 \\ 3 \end{pmatrix}$, $\vec{AC}\begin{pmatrix} -2 \\ 4 \\ 1 \end{pmatrix}$, $\vec{AD}\begin{pmatrix} 1 \\ -1 \\ m \end{pmatrix}$` },
          { tag: 'deux composantes sans m', text: R`$\vec{AD} = r\vec{AB} + s\vec{AC}$ donne $-r - 2s = 1$ et $3r + 4s = -1$` },
          { tag: 'résoudre', text: R`la première donne $r = -1 - 2s$. Puis $3(-1 - 2s) + 4s = -1$, donc $s = -1$ et $r = 1$` },
          { tag: 'troisième composante', text: R`$m = 3r + s = 3 - 1 = 2$` },
        ],
        result: { tag: 'résultat', text: R`$m = 2$ : alors $\vec{AD} = \vec{AB} - \vec{AC}$` },
      },
      {
        kind: 'historique',
        titre: 'Pourquoi « relation de Chasles » ?',
        text: R`**Michel Chasles** (1793–1880) est un géomètre français. En 1846, la Sorbonne, à Paris, crée pour lui un cours de géométrie supérieure. Ses livres ont fait connaître cette relation dans les pays francophones : elle porte son nom en France et en Belgique. Ailleurs, elle n'a pas de nom de personne. L'idée est celle d'un trajet : aller de $A$ à $B$, puis de $B$ à $C$, revient à aller de $A$ à $C$.`,
      },
      {
        kind: 'entrainement',
        title: 'Point défini par une relation vectorielle',
        generatorId: '64gen32',
        description: ['Trouve les coordonnées d’un point défini par une égalité de vecteurs.'],
        chantier: '6e-4h',
        whereLabel: "6e (4h) → « 3. Calcul vectoriel dans l'espace »",
      },
      {
        kind: 'entrainement',
        title: 'Milieu d’un segment',
        generatorId: '64gen34',
        description: ['Calcule le milieu d’un segment, ou une extrémité quand le milieu est connu.'],
        chantier: '6e-4h',
        whereLabel: "6e (4h) → « 3. Calcul vectoriel dans l'espace »",
      },
      {
        kind: 'entrainement',
        title: 'Vecteurs colinéaires, points alignés',
        generatorId: '64gen38',
        description: ['Dis si deux vecteurs sont colinéaires ou si trois points sont alignés : cherche le même nombre k pour les trois composantes.'],
        chantier: '6e-4h',
        whereLabel: "6e (4h) → « 3. Calcul vectoriel dans l'espace »",
      },
      {
        kind: 'entrainement',
        title: 'Points coplanaires, vecteurs coplanaires',
        generatorId: '64gen39',
        description: ['Dis si des points ou des vecteurs sont coplanaires. Cherche r et s avec deux composantes, puis vérifie la troisième.'],
        chantier: '6e-4h',
        whereLabel: "6e (4h) → « 3. Calcul vectoriel dans l'espace »",
      },
    ],
  },

  {
    id: 'distance-norme',
    number: 7,
    title: 'Distance entre deux points, norme d’un vecteur',
    kicker: '|AB| = ‖AB‖ — la racine de la somme des carrés des trois composantes',
    titreCourt: 'Distance et norme',
    partie: 'Calculer avec les composantes',
    essentiel: [
      R`La distance entre $A$ et $B$ est la norme du vecteur $\vec{AB}$ : $|AB| = \|\vec{AB}\|$, avec $|AB|^2 = (x_B-x_A)^2$ $+ (y_B-y_A)^2$ $+ (z_B-z_A)^2$. On prend ensuite la racine carrée.`,
      R`La norme du vecteur $\vec{u}\begin{pmatrix} x_u \\ y_u \\ z_u \end{pmatrix}$ vaut $\|\vec{u}\| = \sqrt{x_u^2 + y_u^2 + z_u^2}$.`,
    ],
    enTroisPhrases: [
      R`La **norme** d'un vecteur est sa longueur ; la distance $|AB|$ est la norme de $\vec{AB}$.`,
      R`On additionne les carrés des trois composantes, puis on prend la racine carrée.`,
      R`On calcule d'abord les composantes de $\vec{AB}$, puis sa norme ; le repère doit être orthonormé.`,
    ],
    cartes: [
      { question: R`Norme de $\vec{u}\begin{pmatrix} 1 \\ 2 \\ 2 \end{pmatrix}$ ?`, reponse: R`$\sqrt{1 + 4 + 4} = 3$.` },
      { question: R`Distance entre $P(3\,;2\,;0)$ et $H(0\,;0\,;3)$ ?`, reponse: R`$\sqrt{9 + 4 + 9} = \sqrt{22} \approx 4{,}69$.` },
      { question: R`Pourquoi calculer la distance $|AB|$ revient-il à une distance à l'origine ?`, reponse: R`Le point $P$ tel que $\vec{OP} = \vec{AB}$ a pour coordonnées les composantes de $\vec{AB}$, et $|OP| = |AB|$.` },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`Soit $A(x_A\,;y_A\,;z_A)$ et $B(x_B\,;y_B\,;z_B)$. Dessine le vecteur $\vec{AB}$ à partir de l'origine : $\vec{OP} = \vec{AB}$. Le point $P$ a pour coordonnées $(x_B-x_A\,;y_B-y_A\,;z_B-z_A)$.`,
      },
      {
        kind: 'para',
        text: R`$ABPO$ est un parallélogramme, donc $|AB| = |OP|$. La distance de $P$ à l'origine se calcule avec la formule du point [[#distance-origine]]. Cette même relation donne aussi la norme de $\vec{AB}$.`,
      },
      {
        kind: 'definition',
        label: 'Distance entre deux points et norme d’un vecteur',
        items: [
          R`La distance entre les points $A(x_A\,;y_A\,;z_A)$ et $B(x_B\,;y_B\,;z_B)$ est la **norme** du vecteur $\vec{AB}$ : $|AB| = \|\vec{AB}\|$. On calcule $|AB|^2 = (x_B-x_A)^2$ $+ (y_B-y_A)^2$ $+ (z_B-z_A)^2$, puis on prend la racine carrée.`,
          R`La norme du vecteur $\vec{u}\begin{pmatrix} x_u \\ y_u \\ z_u \end{pmatrix}$ est $\|\vec{u}\| = \sqrt{x_u^2 + y_u^2 + z_u^2}$.`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'la distance entre les deux avions',
        formula: R`Reprends les deux avions du point [[#composantes]] : $A_1(1\,;4\,;0{,}7)$ et $A_2(5\,;6\,;4{,}2)$, en km. Calcule la distance de chaque avion à la tour, puis la distance entre les deux avions.`,
        steps: [
          { tag: 'premier avion', text: R`$\sqrt{1 + 16 + 0{,}49} = \sqrt{17{,}49} \approx 4{,}18$ km` },
          { tag: 'second avion', text: R`$\sqrt{25 + 36 + 17{,}64}$ $= \sqrt{78{,}64} \approx 8{,}87$ km` },
          { tag: 'entre les deux', text: R`$\vec{A_1A_2}\begin{pmatrix} 4 \\ 2 \\ 3{,}5 \end{pmatrix}$, de norme $\sqrt{16 + 4 + 12{,}25}$ $= \sqrt{32{,}25} \approx 5{,}68$ km` },
        ],
        result: { tag: 'résultat', text: R`environ $4{,}18$ km, $8{,}87$ km et $5{,}68$ km` },
      },
      {
        kind: 'exemple',
        badge: 'la longueur d’une poutre',
        formula: R`Une poutre repose sur le sol d'un local et s'appuie dans le coin des murs. Dans un repère en mètres, ses bouts sont $P(3\,;2\,;0)$ et $H(0\,;0\,;3)$. Calcule la longueur de la poutre.`,
        steps: [
          { tag: 'composantes', text: R`$\vec{PH}\begin{pmatrix} -3 \\ -2 \\ 3 \end{pmatrix}$` },
          { tag: 'norme', text: R`$|PH| = \sqrt{9 + 4 + 9} = \sqrt{22}$` },
        ],
        result: { tag: 'résultat', text: R`la poutre mesure $\sqrt{22} \approx 4{,}69$ m` },
        illustration: figPoutre,
      },
      {
        kind: 'exemple',
        badge: 'nature d’un triangle de l’espace',
        formula: R`$A(2\,;0\,;1)$, $B(3\,;2\,;3)$ et $C(4\,;1\,;-1)$. Quelle est la nature du triangle $ABC$ ?`,
        steps: [
          { tag: 'composantes', text: R`$\vec{AB}\begin{pmatrix} 1 \\ 2 \\ 2 \end{pmatrix}$, $\vec{AC}\begin{pmatrix} 2 \\ 1 \\ -2 \end{pmatrix}$, $\vec{BC}\begin{pmatrix} 1 \\ -1 \\ -4 \end{pmatrix}$` },
          { tag: 'carrés des longueurs', text: R`$|AB|^2 = 9$, $|AC|^2 = 9$, $|BC|^2 = 1 + 1 + 16 = 18$` },
          { tag: 'conclure', text: R`$|AB| = |AC| = 3$ : isocèle en $A$. Et $9 + 9 = 18$ : rectangle en $A$ (réciproque de Pythagore)` },
        ],
        result: { tag: 'résultat', text: R`$ABC$ est rectangle et isocèle en $A$, avec $|BC| = \sqrt{18} = 3\sqrt{2}$` },
      },
      {
        kind: 'exemple',
        badge: 'distance avec un paramètre',
        formula: R`$A(1\,;2\,;0)$ et $B(x\,;4\,;-1)$. Pour quelles valeurs de $x$ a-t-on $|AB| = 3$ ?`,
        steps: [
          { tag: 'élever au carré', text: R`$|AB|^2 = (x-1)^2 + 2^2 + (-1)^2 = 9$` },
          { tag: 'isoler le carré', text: R`$(x-1)^2 = 9 - 4 - 1 = 4$` },
          { tag: 'deux racines', text: R`$x - 1 = 2$ ou $x - 1 = -2$` },
        ],
        result: { tag: 'résultat', text: R`$x = 3$ ou $x = -1$ : deux points $B$ conviennent` },
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — un losange dans un cube',
        blocks: [
          {
            kind: 'para',
            text: R`Un cube $ABCDEFGH$ d'arête $4$ est placé dans un repère : $A(0\,;0\,;0)$, $B(4\,;0\,;0)$, $D(0\,;4\,;0)$ et $E(0\,;0\,;4)$. Alors $C(4\,;4\,;0)$, $G(4\,;4\,;4)$ et $H(0\,;4\,;4)$. $I$ est le milieu de $[AE]$, $J$ celui de $[CG]$ : $I(0\,;0\,;2)$ et $J(4\,;4\,;2)$.`,
          },
          { kind: 'illustration', illustration: figLosange },
          {
            kind: 'para',
            text: R`**Coplanaires.** $\vec{HI}\begin{pmatrix} 0 \\ -4 \\ -2 \end{pmatrix}$, $\vec{HJ}\begin{pmatrix} 4 \\ 0 \\ -2 \end{pmatrix}$ et $\vec{HB}\begin{pmatrix} 4 \\ -4 \\ -4 \end{pmatrix}$. On voit que $\vec{HB} = \vec{HI} + \vec{HJ}$ : $H$, $I$, $B$, $J$ sont coplanaires, et $HIBJ$ est un parallélogramme.`,
          },
          {
            kind: 'para',
            text: R`**Losange.** $|HI| = |HJ| = \sqrt{20}$ : les segments $[HI]$ et $[HJ]$, qui se suivent, ont la même longueur. C'est un losange.`,
          },
          {
            kind: 'para',
            text: R`**Aire.** Les diagonales mesurent $|HB| = \sqrt{48} = 4\sqrt{3}$ et $|IJ| = \sqrt{32} = 4\sqrt{2}$. L'aire vaut $\dfrac{4\sqrt{3} \cdot 4\sqrt{2}}{2} = 8\sqrt{6} \approx 19{,}6$.`,
          },
        ],
      },
      {
        kind: 'attention',
        label: 'Distance parcourue ou distance en ligne droite ?',
        text: R`Un drone vole 3 m vers l'est, puis 4 m vers le nord, puis monte de 12 m. Il a parcouru $3 + 4 + 12 = 19$ m. Mais il n'est qu'à $\sqrt{9 + 16 + 144} = 13$ m de son point de départ. On additionne d'abord les vecteurs, puis on calcule la norme.`,
      },
      {
        kind: 'application',
        titre: 'Ton GPS calcule des distances dans l’espace',
        text: R`Un satellite GPS envoie sans cesse sa position $(x_S\,;y_S\,;z_S)$ et l'heure exacte de départ de son signal. Le récepteur de ton téléphone mesure la durée du trajet. Le signal va à la vitesse de la lumière : environ $300\,000$ km par seconde. Le récepteur en tire sa distance $d$ au satellite. Ses coordonnées inconnues $(x\,;y\,;z)$ vérifient donc $(x - x_S)^2 + (y - y_S)^2 + (z - z_S)^2 = d^2$. Avec trois satellites, on a trois équations de ce type. Un quatrième satellite sert à corriger l'horloge du téléphone.`,
        domaines: ['Géolocalisation', 'Télécommunications'],
        image: {
          src: '/images/application/gps-satellite.jpg',
          alt: "Vue d'artiste d'un satellite GPS en orbite",
          caption: "Vue d'artiste d'un satellite GPS Block II-F en orbite. NASA, domaine public.",
        },
      },
      {
        kind: 'entrainement',
        title: "Norme et distance dans l'espace",
        generatorId: '64gen36',
        description: ['Calcule une norme ou une distance dans l’espace. Trouve la nature d’un triangle.'],
        chantier: '6e-4h',
        whereLabel: "6e (4h) → « 3. Calcul vectoriel dans l'espace »",
      },
      {
        kind: 'entrainement',
        title: 'Avions : vecteurs-positions',
        generatorId: '64gen37',
        description: ['Des avions et une tour de contrôle : écris les positions, le vecteur entre deux appareils, puis leur distance.'],
        chantier: '6e-4h',
        whereLabel: "6e (4h) → « 3. Calcul vectoriel dans l'espace »",
      },
    ],
  },

  {
    id: 'orthogonaux',
    number: 8,
    title: 'Comment vérifier que deux vecteurs sont orthogonaux ?',
    kicker: 'u ⊥ v ⟺ xᵤxᵥ + yᵤyᵥ + zᵤzᵥ = 0 — démontré par Pythagore',
    titreCourt: 'Vecteurs orthogonaux',
    partie: 'Calculer avec les composantes',
    essentiel: [
      R`Deux vecteurs non nuls $\vec{u}$ et $\vec{v}$ sont **orthogonaux** ($\vec{u} \perp \vec{v}$) quand leurs directions sont celles de droites perpendiculaires.`,
      R`Dans un repère orthonormé : $\vec{u} \perp \vec{v}$ exactement quand $x_u x_v + y_u y_v + z_u z_v = 0$.`,
    ],
    enTroisPhrases: [
      R`Deux vecteurs **orthogonaux** forment un angle droit quand on les dessine à partir d'un même point.`,
      R`Avec les composantes, on calcule $x_u x_v + y_u y_v + z_u z_v$ : il doit valoir exactement $0$.`,
      R`Ce critère se démontre avec le théorème de Pythagore.`,
    ],
    cartes: [
      { question: R`$\vec{u}\begin{pmatrix} 3 \\ 1 \\ 1 \end{pmatrix}$ et $\vec{v}\begin{pmatrix} 1 \\ 2 \\ -5 \end{pmatrix}$ sont-ils orthogonaux ?`, reponse: R`Oui : $3 + 2 - 5 = 0$.` },
      { question: R`Que doit valoir $x_u x_v + y_u y_v + z_u z_v$ pour que $\vec{u} \perp \vec{v}$ ?`, reponse: R`Exactement $0$.` },
      { question: R`Quel théorème sert à démontrer le critère d'orthogonalité ?`, reponse: R`Le théorème de Pythagore, dans le triangle $OMP$ rectangle en $O$.` },
      { question: R`Deux vecteurs non nuls colinéaires peuvent-ils être orthogonaux ?`, reponse: R`Non : leurs directions sont les mêmes, pas perpendiculaires.` },
    ],
    blocks: [
      {
        kind: 'rappel',
        label: 'Ce que tu sais déjà (4e)',
        items: [R`Dans un repère orthonormé du plan, $\vec{u}\begin{pmatrix} x_u \\ y_u \end{pmatrix}$ et $\vec{v}\begin{pmatrix} x_v \\ y_v \end{pmatrix}$ sont orthogonaux exactement quand $x_u x_v + y_u y_v = 0$ ([[4e/calcul-vectoriel#orthogonalite]]).`],
      },
      {
        kind: 'para',
        text: R`Deux vecteurs sont toujours coplanaires (point [[#colineaires-coplanaires]]). On peut donc reprendre, dans l'espace, l'idée d'angle droit vue dans le plan.`,
      },
      {
        kind: 'definition',
        label: 'Vecteurs orthogonaux',
        items: [
          R`Deux vecteurs non nuls $\vec{u}$ et $\vec{v}$ de l'espace sont **orthogonaux**, ce qu'on note $\vec{u} \perp \vec{v}$, exactement quand leurs directions sont celles de droites perpendiculaires.`,
          R`Autrement dit : dessinés à partir d'un même point, ils forment un angle droit. Par convention, le vecteur nul est orthogonal à tout vecteur.`,
        ],
      },
      { kind: 'illustration', illustration: figOrthogonaux },
      {
        kind: 'definition',
        label: 'Le critère avec les composantes',
        items: [R`Soit $\vec{u}\begin{pmatrix} x_u \\ y_u \\ z_u \end{pmatrix}$ et $\vec{v}\begin{pmatrix} x_v \\ y_v \\ z_v \end{pmatrix}$ deux vecteurs de l'espace, dans un repère orthonormé. Les vecteurs $\vec{u}$ et $\vec{v}$ sont orthogonaux exactement quand $x_u x_v + y_u y_v + z_u z_v = 0$.`],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — le critère d’orthogonalité, par Pythagore',
        blocks: [
          {
            kind: 'para',
            text: R`Prends deux vecteurs non nuls orthogonaux et dessine-les à partir de l'origine : $\vec{u} = \vec{OM}$ et $\vec{v} = \vec{OP}$. Alors $M(x_u\,;y_u\,;z_u)$ et $P(x_v\,;y_v\,;z_v)$.`,
          },
          {
            kind: 'para',
            text: R`**Étape 1 — Pythagore.** Comme $\vec{u} \perp \vec{v}$, les droites $(OM)$ et $(OP)$ sont perpendiculaires. Le triangle $OMP$ est rectangle en $O$ : $|MP|^2 = |OM|^2 + |OP|^2$.`,
          },
          {
            kind: 'para',
            text: R`**Étape 2 — les distances.** Avec la formule de la distance entre deux points : $(x_v-x_u)^2 + (y_v-y_u)^2 + (z_v-z_u)^2$ $= (x_u^2 + y_u^2 + z_u^2)$ $+ (x_v^2 + y_v^2 + z_v^2)$.`,
          },
          {
            kind: 'para',
            text: R`**Étape 3 — développer.** À gauche du signe « = », $(x_v-x_u)^2 = x_v^2 - 2x_v x_u + x_u^2$, et de même pour $y$ et $z$. Les six carrés se retrouvent à gauche et à droite : on les simplifie.`,
          },
          {
            kind: 'para',
            text: R`**Étape 4 — conclure.** Il reste $-2x_v x_u - 2y_v y_u - 2z_v z_u = 0$. On divise par $-2$ : $x_u x_v + y_u y_v + z_u z_v = 0$.`,
          },
          {
            kind: 'para',
            text: R`Chaque étape se lit aussi dans l'autre sens, grâce à la réciproque de Pythagore. Si $x_u x_v + y_u y_v + z_u z_v = 0$, le triangle $OMP$ est rectangle en $O$ : les vecteurs sont orthogonaux.`,
          },
        ],
      },
      {
        kind: 'exemple',
        badge: 'orthogonaux ou non dans un cube d’arête 2',
        formula: R`Dans le cube $OABCDEFG$ d'arête $2$ du point [[#composantes]], les vecteurs $\vec{u}$ et $\vec{v}$ sont-ils orthogonaux ? (1) $\vec{OA}$ et $\vec{CG}$ ; (2) $\vec{OE}$ et $\vec{BG}$ ; (3) $\vec{DE}$ et $\dfrac{1}{2}\vec{OG}$ ; (4) $\vec{DF}$ et $\vec{GB}$.`,
        steps: [
          { tag: '(1)', text: R`$\begin{pmatrix} 2 \\ 0 \\ 0 \end{pmatrix}$ et $\begin{pmatrix} 0 \\ 0 \\ 2 \end{pmatrix}$ : $0 + 0 + 0 = 0$, orthogonaux` },
          { tag: '(2)', text: R`$\begin{pmatrix} 2 \\ 0 \\ 2 \end{pmatrix}$ et $\begin{pmatrix} -2 \\ 0 \\ 2 \end{pmatrix}$ : $-4 + 0 + 4 = 0$, orthogonaux` },
          { tag: '(3)', text: R`$\begin{pmatrix} 2 \\ 0 \\ 0 \end{pmatrix}$ et $\begin{pmatrix} 0 \\ 1 \\ 1 \end{pmatrix}$ : $0 + 0 + 0 = 0$, orthogonaux` },
          { tag: '(4)', text: R`$\begin{pmatrix} 2 \\ 2 \\ 0 \end{pmatrix}$ et $\begin{pmatrix} 2 \\ 0 \\ -2 \end{pmatrix}$ : $4 + 0 + 0 = 4 \neq 0$, pas orthogonaux` },
        ],
        result: { tag: 'résultat', text: R`orthogonaux en (1), (2) et (3) ; pas en (4). En (2), $\vec{BG} = \vec{AD}$ : $[OE]$ et $[AD]$ sont les diagonales du carré $OAED$, perpendiculaires` },
      },
      {
        kind: 'exemple',
        badge: 'un vecteur orthogonal à deux vecteurs',
        formula: R`Vérifie que $\vec{u}\begin{pmatrix} 3 \\ 1 \\ 1 \end{pmatrix}$ et $\vec{v}\begin{pmatrix} 1 \\ 2 \\ -5 \end{pmatrix}$ sont orthogonaux. Puis trouve $a$ et $b$ pour que $\vec{w}\begin{pmatrix} 1 \\ a \\ b \end{pmatrix}$ soit orthogonal à $\vec{u}$ et à $\vec{v}$.`,
        steps: [
          { tag: 'u et v', text: R`$3 \cdot 1 + 1 \cdot 2 + 1 \cdot (-5) = 0$ : orthogonaux` },
          { tag: 'deux conditions', text: R`$3 + a + b = 0$ et $1 + 2a - 5b = 0$` },
          { tag: 'substituer', text: R`$a = -3 - b$, puis $1 - 6 - 2b - 5b = 0$, donc $b = -\dfrac{5}{7}$ et $a = -\dfrac{16}{7}$` },
        ],
        result: { tag: 'résultat', text: R`$\vec{w}\begin{pmatrix} 1 \\ -\frac{16}{7} \\ -\frac{5}{7} \end{pmatrix}$. Contrôle : $3 - \dfrac{16}{7} - \dfrac{5}{7} = 0$ et $1 - \dfrac{32}{7} + \dfrac{25}{7} = 0$` },
      },
      {
        kind: 'exemple',
        badge: 'colinéaires ou orthogonaux selon m',
        formula: R`On donne $A(1\,;2\,;-1)$, $B(-3\,;m\,;1)$, $C(2\,;-1\,;2)$ et $D(0\,;2\,;3)$. Quelle valeur faut-il donner à $m$ pour que $\vec{AB}$ et $\vec{CD}$ soient colinéaires ? Et pour qu'ils soient orthogonaux ?`,
        steps: [
          { tag: 'composantes', text: R`$\vec{AB}\begin{pmatrix} -4 \\ m-2 \\ 2 \end{pmatrix}$ et $\vec{CD}\begin{pmatrix} -2 \\ 3 \\ 1 \end{pmatrix}$` },
          { tag: 'colinéaires', text: R`la première et la troisième composante donnent $k = 2$. Il faut donc $m - 2 = 2 \cdot 3$, soit $m = 8$` },
          { tag: 'orthogonaux', text: R`$(-4) \cdot (-2) + 3(m - 2) + 2 \cdot 1 = 0$, soit $3m + 4 = 0$` },
        ],
        result: { tag: 'résultat', text: R`colinéaires pour $m = 8$ ; orthogonaux pour $m = -\dfrac{4}{3}$` },
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — un rectangle dans un cube',
        blocks: [
          {
            kind: 'para',
            text: R`$ABCDEFGH$ est un cube d'arête $2$. $M$, $N$, $P$ et $Q$ sont les milieux de $[AB]$, $[BC]$, $[GH]$ et $[HE]$. Dans un repère d'origine $A$, avec $B(2\,;0\,;0)$, $D(0\,;2\,;0)$ et $E(0\,;0\,;2)$ : $M(1\,;0\,;0)$, $N(2\,;1\,;0)$, $P(1\,;2\,;2)$ et $Q(0\,;1\,;2)$.`,
          },
          { kind: 'illustration', illustration: figRectangle },
          {
            kind: 'para',
            text: R`**Coplanaires.** $\vec{MN}\begin{pmatrix} 1 \\ 1 \\ 0 \end{pmatrix}$ et $\vec{QP}\begin{pmatrix} 1 \\ 1 \\ 0 \end{pmatrix}$ : $\vec{MN} = \vec{QP}$. $MNPQ$ est un parallélogramme, donc ses quatre sommets sont dans un même plan.`,
          },
          {
            kind: 'para',
            text: R`**Rectangle.** $\vec{MQ}\begin{pmatrix} -1 \\ 1 \\ 2 \end{pmatrix}$ et $1 \cdot (-1) + 1 \cdot 1 + 0 \cdot 2 = 0$ : $\vec{MN} \perp \vec{MQ}$. Un parallélogramme avec un angle droit est un rectangle.`,
          },
          {
            kind: 'para',
            text: R`**Aire.** $|MN| = \sqrt{2}$ et $|MQ| = \sqrt{1 + 1 + 4} = \sqrt{6}$. L'aire vaut $\sqrt{2} \cdot \sqrt{6} = \sqrt{12} = 2\sqrt{3} \approx 3{,}46$.`,
          },
        ],
      },
      {
        kind: 'piege',
        label: 'Colinéaires ou orthogonaux ?',
        text: R`Pour la colinéarité, on cherche un même $k$ tel que $\vec{v} = k \cdot \vec{u}$. Pour l'orthogonalité, on calcule $x_u x_v + y_u y_v + z_u z_v$ et on vérifie qu'il vaut exactement $0$. Ce sont deux tests très différents. Un résultat de $0{,}1$ n'est pas « presque nul » : les vecteurs ne sont pas orthogonaux.`,
      },
      {
        kind: 'application',
        titre: 'Le charpentier et la règle 3-4-5',
        text: R`Pour vérifier que deux poutres forment un angle droit, un charpentier mesure 3 m sur l'une et 4 m sur l'autre, depuis le coin. Il mesure ensuite la distance entre les deux marques. Si elle vaut exactement 5 m, l'angle est droit, car $3^2 + 4^2 = 5^2$. C'est la réciproque de Pythagore, le même argument que dans la démonstration de ce point.`,
        domaines: ['Construction', 'Menuiserie'],
        image: {
          src: '/images/application/charpente.jpg',
          alt: 'Charpente de toit en bois',
          caption: 'Charpente de la cathédrale de Greifswald (Allemagne). Photo : WildO, CC BY-SA 4.0, via Wikimedia Commons.',
        },
      },
      {
        kind: 'entrainement',
        title: 'Vecteurs orthogonaux',
        generatorId: '64gen40',
        description: ['Teste si deux vecteurs de l’espace sont orthogonaux, ou trouve la valeur d’un paramètre pour qu’ils le soient.'],
        chantier: '6e-4h',
        whereLabel: "6e (4h) → « 3. Calcul vectoriel dans l'espace »",
      },
      {
        kind: 'entrainement',
        title: 'Détective d’erreurs : calcul vectoriel dans l’espace',
        generatorId: '64gen41',
        description: ['Un élève a résolu un exercice, mais une ligne est fausse. Trouve-la et corrige-la.'],
        chantier: '6e-4h',
        whereLabel: "6e (4h) → « 3. Calcul vectoriel dans l'espace »",
      },
    ],
  },
]
