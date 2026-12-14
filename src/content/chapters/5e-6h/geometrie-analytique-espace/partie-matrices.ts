import type { ChapterSection, FormulaireGroupe } from '../../../types'

/**
 * 5e (6h) — Géométrie analytique de l'espace, partie C « Matrices et déterminants » (points 8 à 11).
 * Manuel : synthèses 8 à 11 (11.3 à 11.6) p. 377–381, exercices 8, 9, 10 série 2 a p. 408–409 (reformulés, recalculés).
 * Notation : `\det A` (lu « déterminant de A ») et la matrice entre barres verticales ; jamais |A| dans une formule (le
 * lecteur de formules le dit « valeur absolue de A »).
 * Cartes (provisoires) : 56gen165 et 56gen166 (point 8), 56gen167 (point 9), 56gen168 (point 10), 56gen169 (point 11).
 */

const R = String.raw

export const sectionsMatrices: ChapterSection[] = [
  {
    id: 'matrices-determinants',
    number: 8,
    title: 'Matrices et déterminants d\'ordre 2 et 3',
    kicker: 'un tableau de nombres, et un nombre pour un tableau carré',
    titreCourt: 'Matrices et déterminants',
    partie: 'Matrices et déterminants',
    essentiel: [
      R`Une **matrice** de genre $p \times n$ est un tableau de nombres réels à $p$ lignes et $n$ colonnes. Le terme $a_{ij}$ est à la ligne $i$ et à la colonne $j$.`,
      R`Une **matrice carrée** a autant de lignes que de colonnes ; ce nombre est son **ordre**. Seule une matrice carrée a un **déterminant**.`,
      R`$\begin{vmatrix} a & b \\ c & d \end{vmatrix} = ad - cb$. À l'ordre 3, la **règle de Sarrus** : on ajoute les produits des trois diagonales qui descendent et on retire ceux des trois qui montent.`,
    ],
    enTroisPhrases: [
      R`Une **matrice** est un tableau de nombres rangés en lignes et en colonnes.`,
      R`Une matrice carrée a un **déterminant** : un seul nombre calculé avec ses termes.`,
      R`À l'ordre 2 : $ad - cb$. À l'ordre 3 : la **règle de Sarrus**, et seulement à l'ordre 3.`,
    ],
    cartes: [
      { question: R`Que désigne $a_{23}$ dans une matrice ?`, reponse: R`Le terme de la ligne $2$ et de la colonne $3$.` },
      { question: R`Calcule $\begin{vmatrix} 1 & 3 \\ 5 & 2 \end{vmatrix}$.`, reponse: R`$1 \cdot 2 - 5 \cdot 3 = -13$.` },
      { question: R`Explique la règle de Sarrus.`, reponse: R`On recopie les deux premières colonnes à droite. On ajoute les produits des trois diagonales qui descendent, on retire ceux des trois qui montent.` },
      { question: R`Une matrice de genre $2 \times 3$ a-t-elle un déterminant ?`, reponse: R`Non : seule une matrice carrée a un déterminant.` },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`Pour résoudre un système d'équations ou écrire l'équation d'un plan, on manipule souvent des tableaux de nombres. Ces tableaux s'appellent des **matrices**. Ils servent aussi en informatique : une image numérique, c'est un grand tableau de pixels.`,
      },
      {
        kind: 'definition',
        label: 'Matrice de genre p × n',
        items: [
          R`Une **matrice** $A$ de **genre** $p \times n$ est un tableau de nombres réels à $p$ lignes et $n$ colonnes. Ici, $p$ et $n$ sont des naturels non nuls.`,
          R`Le **terme** $a_{ij}$ est le nombre placé à la ligne $i$ et à la colonne $j$. Par exemple, $a_{35}$ est à la ligne $3$ et à la colonne $5$. On note aussi la matrice $(a_{ij})$.`,
          R`$A = \begin{pmatrix} a_{11} & a_{12} & \cdots & a_{1n} \\ \vdots & \vdots & & \vdots \\ a_{p1} & a_{p2} & \cdots & a_{pn} \end{pmatrix}$`,
          R`Une **matrice nulle** a tous ses termes nuls. Une **matrice carrée** a autant de lignes que de colonnes. Ce nombre s'appelle son **ordre**.`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'lire une matrice',
        formula: R`$A = \begin{pmatrix} 4 & -2 & 0 & 3{,}5 \\ 4{,}2 & 3 & -4 & 7 \\ 0{,}25 & 0{,}5 & 1 & 2 \end{pmatrix}$ et $B = \begin{pmatrix} 1 & 2 & 0 \\ 0 & 3 & 2 \\ 1 & 0 & 4 \end{pmatrix}$. Donne le genre de chaque matrice, puis $a_{23}$ et $a_{14}$.`,
        steps: [
          { tag: 'genre de A', text: R`$3$ lignes et $4$ colonnes : genre $3 \times 4$.` },
          { tag: 'genre de B', text: R`$3$ lignes et $3$ colonnes : $B$ est une matrice carrée d'ordre $3$.` },
          { tag: 'termes', text: R`$a_{23} = -4$ (ligne $2$, colonne $3$) et $a_{14} = 3{,}5$ (ligne $1$, colonne $4$).` },
        ],
        result: { tag: 'attention à l\'ordre', text: R`d'abord la ligne, puis la colonne` },
      },
      {
        kind: 'definition',
        label: 'Déterminant d\'une matrice carrée',
        items: [
          R`Le **déterminant** d'une matrice carrée $A$ est un réel associé à cette matrice. On le note $\det A$, ou on écrit la matrice entre deux barres verticales.`,
          R`**Ordre 1** : le déterminant de $(a)$ est $a$.`,
          R`**Ordre 2** : $\begin{vmatrix} a_{11} & a_{12} \\ a_{21} & a_{22} \end{vmatrix} = a_{11}a_{22} - a_{21}a_{12}$.`,
          R`**Ordre 3** : $\begin{vmatrix} a_{11} & a_{12} & a_{13} \\ a_{21} & a_{22} & a_{23} \\ a_{31} & a_{32} & a_{33} \end{vmatrix}$ $= a_{11}a_{22}a_{33} + a_{12}a_{23}a_{31} + a_{13}a_{21}a_{32}$ $- a_{31}a_{22}a_{13} - a_{32}a_{23}a_{11} - a_{33}a_{21}a_{12}$.`,
        ],
      },
      {
        kind: 'intuition',
        label: 'Ce que tu sais déjà',
        text: R`En 4e, deux vecteurs du plan $\vec{u}(x_u\,;y_u)$ et $\vec{v}(x_v\,;y_v)$ sont colinéaires quand $x_u y_v - y_u x_v = 0$ ([[4e/calcul-vectoriel#colinearite]]). Ce nombre, c'est le déterminant $\begin{vmatrix} x_u & x_v \\ y_u & y_v \end{vmatrix}$. Sa valeur absolue est l'aire du parallélogramme construit sur $\vec{u}$ et $\vec{v}$. Il vaut $0$ quand le parallélogramme est aplati.`,
      },
      {
        kind: 'exemple',
        badge: 'un déterminant d\'ordre 2',
        formula: R`Calcule $\begin{vmatrix} 1 & 3 \\ 5 & 2 \end{vmatrix}$.`,
        steps: [{ tag: 'diagonale moins diagonale', text: R`$1 \cdot 2 - 5 \cdot 3 = 2 - 15$` }],
        result: { tag: 'résultat', text: R`$-13$` },
      },
      {
        kind: 'methode',
        label: 'Méthode — la règle de Sarrus (ordre 3 seulement)',
        items: [
          R`Recopie les deux premières colonnes à droite du déterminant.`,
          R`Additionne les produits des trois diagonales qui **descendent** vers la droite.`,
          R`Retire les produits des trois diagonales qui **montent** vers la droite.`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'la règle de Sarrus',
        formula: R`Calcule $\begin{vmatrix} 3 & 0 & 1 \\ 4 & 2 & -1 \\ 2 & 1 & -2 \end{vmatrix}$.`,
        steps: [
          { tag: 'colonnes recopiées', text: R`$\begin{array}{ccc|cc} 3 & 0 & 1 & 3 & 0 \\ 4 & 2 & -1 & 4 & 2 \\ 2 & 1 & -2 & 2 & 1 \end{array}$` },
          { tag: 'qui descendent', text: R`$3 \cdot 2 \cdot (-2) + 0 \cdot (-1) \cdot 2 + 1 \cdot 4 \cdot 1$ $= -12 + 0 + 4 = -8$` },
          { tag: 'qui montent', text: R`$2 \cdot 2 \cdot 1 + 1 \cdot (-1) \cdot 3 + (-2) \cdot 4 \cdot 0$ $= 4 - 3 + 0 = 1$` },
        ],
        result: { tag: 'résultat', text: R`$-8 - 1 = -9$` },
      },
      {
        kind: 'exemple',
        badge: 'si cela a un sens',
        formula: R`Calcule le déterminant de $A = \begin{pmatrix} 3 & 2 \\ 1 & 4 \end{pmatrix}$, $B = \begin{pmatrix} 2 & 1 & 0 \\ 1 & 2 & 3 \\ 2 & 1 & 4 \end{pmatrix}$ et $C = \begin{pmatrix} 1 & 3 & 2 \\ 5 & 4 & 1 \end{pmatrix}$, si cela a un sens.`,
        steps: [
          { tag: 'A', text: R`$3 \cdot 4 - 1 \cdot 2 = 10$` },
          { tag: 'B, Sarrus', text: R`$(16 + 6 + 0) - (0 + 6 + 4)$ $= 22 - 10 = 12$` },
          { tag: 'C', text: R`$C$ a $2$ lignes et $3$ colonnes : elle n'est pas carrée, elle n'a pas de déterminant.` },
        ],
        result: { tag: 'résultat', text: R`$\det A = 10$ ; $\det B = 12$ ; $\det C$ n'existe pas` },
      },
      {
        kind: 'atelier',
        tag: 'sarrus-widget',
        label: 'Manipule toi-même : la règle de Sarrus pas à pas',
        caption:
          'Écris les neuf termes d\'une matrice d\'ordre 3, ou choisis un exemple. Avance diagonale par diagonale : chaque produit est colorié, puis ajouté ou retiré.',
      },
      {
        kind: 'historique',
        titre: "Le déterminant, inventé deux fois en dix ans",
        text: R`Le déterminant est né deux fois, aux deux bouts du monde. En 1683, au Japon, **Seki Takakazu** (aussi appelé Seki Kōwa) calcule des déterminants pour résoudre des problèmes d'équations. En 1693, l'Allemand **Gottfried Wilhelm Leibniz** en parle dans une lettre au Français Guillaume de L'Hôpital. Il numérote les coefficients avec deux chiffres, comme $a_{ij}$ ici : l'équation, puis la lettre. Aucun des deux ne connaissait le travail de l'autre. Le mot « matrice » vient bien plus tard. En 1850, l'Anglais **James Joseph Sylvester** le choisit. Pour lui, une matrice est le tableau d'où « naissent » des déterminants. En latin, matrix désigne le ventre de la mère.`,
        image: {
          src: '/images/historique/leibniz.jpg',
          alt: 'Portrait de Gottfried Wilhelm Leibniz',
          caption: 'Gottfried Wilhelm Leibniz (1646–1716), portrait attribué à Bernhard Christoph Francke, vers 1700.',
        },
      },
      {
        kind: 'entrainement',
        title: 'Lire et écrire une matrice',
        generatorId: '56gen165',
        description: ["Donne le genre d'une matrice et lis un terme. Écris la matrice d'un système."],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 165. Lire et écrire une matrice »',
      },
      {
        kind: 'entrainement',
        title: "Déterminant d'ordre 2, règle de Sarrus",
        generatorId: '56gen166',
        description: ["Calcule un déterminant d'ordre 2, puis d'ordre 3 avec la règle de Sarrus."],
        chantier: '5e-6h',
        whereLabel: "5e (6h) → « 166. Déterminant d'ordre 2, règle de Sarrus »",
      },
    ],
  },
  {
    id: 'mineurs-cofacteurs',
    number: 9,
    title: 'Mineurs, cofacteurs et développement d\'un déterminant',
    kicker: 'supprimer une ligne et une colonne ; signe (−1)^(i+j)',
    titreCourt: 'Mineurs et cofacteurs',
    partie: 'Matrices et déterminants',
    essentiel: [
      R`Le **mineur** du terme $a_{ij}$ est le déterminant obtenu en supprimant la ligne $i$ et la colonne $j$. Son **cofacteur** vaut $(-1)^{i+j}$ fois ce mineur.`,
      R`Un déterminant est égal à la somme des produits des termes d'une même ligne (ou colonne) par leurs cofacteurs. On choisit la ligne ou la colonne qui a le plus de zéros.`,
    ],
    enTroisPhrases: [
      R`On peut calculer un déterminant à partir d'une seule ligne ou d'une seule colonne.`,
      R`Chaque terme est multiplié par son **cofacteur** : son **mineur**, avec un signe $+$ ou $-$.`,
      R`Le signe suit un damier : $+$ quand $i + j$ est pair, $-$ quand $i + j$ est impair.`,
    ],
    cartes: [
      { question: R`Qu'est-ce que le mineur du terme $a_{ij}$ ?`, reponse: R`Le déterminant de la matrice obtenue en supprimant la ligne $i$ et la colonne $j$.` },
      { question: R`Quel est le cofacteur de $a_{ij}$ ?`, reponse: R`$(-1)^{i+j}$ fois son mineur.` },
      { question: R`Quels sont les signes des cofacteurs d'une matrice d'ordre 3 ?`, reponse: R`$\begin{matrix} + & - & + \\ - & + & - \\ + & - & + \end{matrix}$` },
      { question: R`Quelle ligne ou colonne choisir pour développer ?`, reponse: R`Celle qui contient le plus de zéros : leurs cofacteurs n'ont pas besoin d'être calculés.` },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`La règle de Sarrus ne marche qu'à l'ordre 3. Une autre méthode marche pour tous les ordres : on **développe** le déterminant suivant une ligne ou une colonne. Elle ramène un déterminant d'ordre 3 à des déterminants d'ordre 2.`,
      },
      {
        kind: 'definition',
        label: 'Mineur et cofacteur',
        items: [
          R`Soit $A$ une matrice carrée. Le **mineur** du terme $a_{ij}$ est le déterminant obtenu en supprimant la ligne $i$ et la colonne $j$ de $A$.`,
          R`Le **cofacteur** de $a_{ij}$ est le produit de ce mineur par $(-1)^{i+j}$. Il vaut le mineur si $i + j$ est pair, son opposé si $i + j$ est impair.`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'deux mineurs, deux cofacteurs',
        formula: R`$A = \begin{pmatrix} 2 & 6 & 3 \\ 1 & 4 & 1 \\ 0 & 5 & 1 \end{pmatrix}$. Calcule le mineur et le cofacteur de $a_{22} = 4$, puis de $a_{23} = 1$.`,
        steps: [
          { tag: 'mineur de a₂₂', text: R`On supprime la ligne $2$ et la colonne $2$ : $\begin{vmatrix} 2 & 3 \\ 0 & 1 \end{vmatrix} = 2 \cdot 1 - 0 \cdot 3 = 2$.` },
          { tag: 'cofacteur de a₂₂', text: R`$(-1)^{2+2} \cdot 2 = 2$.` },
          { tag: 'mineur de a₂₃', text: R`On supprime la ligne $2$ et la colonne $3$ : $\begin{vmatrix} 2 & 6 \\ 0 & 5 \end{vmatrix} = 10$.` },
          { tag: 'cofacteur de a₂₃', text: R`$(-1)^{2+3} \cdot 10 = -10$.` },
        ],
        result: { tag: 'résultat', text: R`cofacteurs : $2$ pour $a_{22}$, $-10$ pour $a_{23}$` },
      },
      {
        kind: 'definition',
        label: 'Déterminant et cofacteurs',
        items: [
          R`Le déterminant d'une matrice carrée est égal à la somme des produits de chaque terme d'une même ligne (ou d'une même colonne) par son cofacteur.`,
          R`Suivant la première ligne, à l'ordre 3 : $\det A = a_{11}\begin{vmatrix} a_{22} & a_{23} \\ a_{32} & a_{33} \end{vmatrix}$ $- a_{12}\begin{vmatrix} a_{21} & a_{23} \\ a_{31} & a_{33} \end{vmatrix}$ $+ a_{13}\begin{vmatrix} a_{21} & a_{22} \\ a_{31} & a_{32} \end{vmatrix}$.`,
          R`Cette méthode sert aussi pour des déterminants d'ordre $4$ ou plus, où la règle de Sarrus ne marche pas.`,
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — développer suivant la première ligne',
        blocks: [
          {
            kind: 'para',
            text: R`Reprends les six produits de la définition du déterminant d'ordre 3. Chacun contient **exactement un** terme de chaque ligne et **exactement un** terme de chaque colonne.`,
          },
          {
            kind: 'para',
            text: R`Groupe-les selon le terme de la première ligne qu'ils contiennent. Avec $a_{11}$ : $a_{11}a_{22}a_{33} - a_{11}a_{23}a_{32}$ $= a_{11}(a_{22}a_{33} - a_{32}a_{23})$. La parenthèse est le mineur de $a_{11}$.`,
          },
          {
            kind: 'para',
            text: R`Avec $a_{12}$ : $a_{12}a_{23}a_{31} - a_{12}a_{21}a_{33}$ $= -a_{12}(a_{21}a_{33} - a_{31}a_{23})$. La parenthèse est le mineur de $a_{12}$ ; le signe $-$ vient de $(-1)^{1+2}$.`,
          },
          {
            kind: 'para',
            text: R`Avec $a_{13}$ : $a_{13}a_{21}a_{32} - a_{13}a_{22}a_{31}$ $= a_{13}(a_{21}a_{32} - a_{31}a_{22})$, le mineur de $a_{13}$. La somme des trois groupes est bien la formule annoncée.`,
          },
          {
            kind: 'para',
            text: R`Pour une autre ligne ou une colonne, on groupe les six produits de la même façon, selon le terme de cette rangée. On retrouve chaque fois les mineurs, avec les signes du damier.`,
          },
        ],
      },
      {
        kind: 'exemple',
        badge: 'développer suivant une colonne',
        formula: R`Calcule $\det A = \begin{vmatrix} 2 & 6 & 3 \\ 1 & 4 & 1 \\ 0 & 5 & 1 \end{vmatrix}$ en développant suivant la deuxième colonne.`,
        steps: [
          { tag: 'signes', text: R`Deuxième colonne : $-$, $+$, $-$.` },
          { tag: 'cofacteur de a₁₂', text: R`$-\begin{vmatrix} 1 & 1 \\ 0 & 1 \end{vmatrix} = -1$` },
          { tag: 'cofacteur de a₂₂', text: R`$\begin{vmatrix} 2 & 3 \\ 0 & 1 \end{vmatrix} = 2$` },
          { tag: 'cofacteur de a₃₂', text: R`$-\begin{vmatrix} 2 & 3 \\ 1 & 1 \end{vmatrix} = -(2 - 3) = 1$` },
          { tag: 'somme', text: R`$6 \cdot (-1) + 4 \cdot 2 + 5 \cdot 1$ $= -6 + 8 + 5$` },
          { tag: 'contrôle par Sarrus', text: R`$(8 + 0 + 15) - (0 + 10 + 6) = 7$ ✓` },
        ],
        result: { tag: 'résultat', text: R`$\det A = 7$` },
      },
      {
        kind: 'astuce',
        label: 'Choisir la rangée qui a des zéros',
        text: R`Un terme nul donne un produit nul : son cofacteur est inutile. Pour $\begin{vmatrix} 2 & 6 & 3 \\ 1 & 4 & 1 \\ 0 & 5 & 1 \end{vmatrix}$, la première colonne a un zéro. On développe : $2 \cdot (4 - 5) - 1 \cdot (6 - 15) + 0$ $= -2 + 9 = 7$.`,
      },
      {
        kind: 'historique',
        titre: "Laplace et le développement d'un déterminant",
        text: R`Le développement suivant une ligne ou une colonne porte un nom : le **développement de Laplace**. En 1772, le Français **Pierre-Simon Laplace** le publie dans un mémoire sur les orbites des planètes proches du Soleil. Ses calculs mènent à des systèmes d'équations. Il juge les méthodes de Cramer trop lourdes en pratique. Il lui faut une méthode qui marche pour tous les ordres, pas seulement pour l'ordre $3$. Un an plus tôt, **Alexandre-Théophile Vandermonde** avait déjà étudié les déterminants pour eux-mêmes. Laplace deviendra célèbre pour ses travaux sur le mouvement des astres et sur les probabilités.`,
      },
      {
        kind: 'entrainement',
        title: 'Mineurs, cofacteurs, développement',
        generatorId: '56gen167',
        description: ['Calcule un mineur et un cofacteur. Calcule un déterminant en développant la rangée la plus pratique.'],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 167. Mineurs, cofacteurs, développement »',
      },
    ],
  },
  {
    id: 'proprietes-determinants',
    number: 10,
    title: 'Les propriétés des déterminants',
    kicker: 'permuter, multiplier, combiner : calculer plus vite',
    titreCourt: 'Propriétés des déterminants',
    partie: 'Matrices et déterminants',
    essentiel: [
      R`Permuter deux lignes (ou deux colonnes) change le signe du déterminant. Multiplier une ligne par $r$ multiplie le déterminant par $r$.`,
      R`Ajouter à une ligne un multiple d'une autre ligne ne change pas le déterminant. Pareil pour les colonnes.`,
      R`Le déterminant est nul si une ligne est nulle, si deux lignes sont proportionnelles, ou si une ligne est une combinaison des autres.`,
    ],
    enTroisPhrases: [
      R`Quelques règles permettent de calculer un déterminant plus vite.`,
      R`Ajouter à une ligne un multiple d'une autre ne change rien : on crée des zéros.`,
      R`Deux lignes proportionnelles donnent un déterminant nul.`,
    ],
    cartes: [
      { question: R`Que devient le déterminant si on permute deux colonnes ?`, reponse: R`Il change de signe.` },
      { question: R`Que devient le déterminant si on multiplie une ligne par $r$ ?`, reponse: R`Il est multiplié par $r$.` },
      { question: R`Quelle transformation ne change pas le déterminant ?`, reponse: R`Ajouter à une ligne (colonne) des multiples des autres lignes (colonnes).` },
      { question: R`Calcule $\begin{vmatrix} 1 & 2 & 3 \\ 2 & 4 & 6 \\ 5 & 1 & 7 \end{vmatrix}$ sans calcul.`, reponse: R`$0$ : la deuxième ligne vaut deux fois la première.` },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`Dans cette liste, une **rangée** désigne une ligne ou une colonne : chaque règle vaut pour les lignes et pour les colonnes. Soit $A$ une matrice carrée.`,
      },
      {
        kind: 'definition',
        label: 'Propriétés des déterminants',
        items: [
          R`**(a) Permuter** : si on échange deux rangées parallèles de $A$, on obtient une matrice $B$ avec $\det B = -\det A$.`,
          R`**(b) Multiplier** : si on multiplie par un réel $r$ tous les termes d'une même rangée, $\det B = r \cdot \det A$.`,
          R`**(c) Combiner** : si on ajoute à une rangée des multiples d'autres rangées parallèles, $\det B = \det A$.`,
          R`**(d) Déterminant nul** : $\det A = 0$ si une rangée est nulle, ou si deux rangées parallèles sont proportionnelles ou égales. C'est aussi le cas si une rangée est une combinaison des autres rangées parallèles.`,
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — les propriétés à l\'ordre 2',
        blocks: [
          {
            kind: 'para',
            text: R`Soit $\det A = \begin{vmatrix} a & b \\ c & d \end{vmatrix} = ad - cb$.`,
          },
          {
            kind: 'para',
            text: R`**(a)** $\begin{vmatrix} c & d \\ a & b \end{vmatrix} = cb - ad = -(ad - cb)$. Pour les colonnes : $\begin{vmatrix} b & a \\ d & c \end{vmatrix} = bc - da$, le même calcul.`,
          },
          {
            kind: 'para',
            text: R`**(b)** $\begin{vmatrix} ra & rb \\ c & d \end{vmatrix} = rad - crb = r(ad - cb)$.`,
          },
          {
            kind: 'para',
            text: R`**(c)** $\begin{vmatrix} a + kc & b + kd \\ c & d \end{vmatrix}$ $= (a + kc)d - c(b + kd)$ $= ad + kcd - cb - kcd = ad - cb$.`,
          },
          {
            kind: 'para',
            text: R`**(d)** Une ligne nulle : $0 \cdot d - c \cdot 0 = 0$. Deux lignes proportionnelles : $\begin{vmatrix} a & b \\ ka & kb \end{vmatrix} = akb - kab = 0$.`,
          },
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — les propriétés à l\'ordre 3',
        blocks: [
          {
            kind: 'para',
            text: R`**(b)** Chacun des six produits contient exactement un terme de la rangée multipliée par $r$. Chaque produit est donc multiplié par $r$, et le déterminant aussi.`,
          },
          {
            kind: 'para',
            text: R`**(a)** Échange deux lignes, et développe suivant la troisième ligne, celle qui n'a pas bougé. Chaque mineur est un déterminant d'ordre 2 dont on a échangé les deux lignes : il change de signe. Le déterminant change donc de signe.`,
          },
          {
            kind: 'para',
            text: R`**(d), deux lignes égales.** Échanger ces deux lignes donne la même matrice. Par (a), $\det A = -\det A$, donc $\det A = 0$. Deux lignes proportionnelles : on sort le facteur par (b), et il reste deux lignes égales.`,
          },
          {
            kind: 'para',
            text: R`**Une ligne somme.** Développe suivant cette ligne : les cofacteurs ne dépendent pas d'elle. Donc $\begin{vmatrix} L_1 + L'_1 \\ L_2 \\ L_3 \end{vmatrix} = \begin{vmatrix} L_1 \\ L_2 \\ L_3 \end{vmatrix} + \begin{vmatrix} L'_1 \\ L_2 \\ L_3 \end{vmatrix}$, où $L_1$, $L'_1$, $L_2$, $L_3$ sont des lignes.`,
          },
          {
            kind: 'para',
            text: R`**(c)** Remplace $L_1$ par $L_1 + kL_2$. Par la ligne somme, le déterminant devient $\det A + k \cdot \begin{vmatrix} L_2 \\ L_2 \\ L_3 \end{vmatrix} = \det A + 0$.`,
          },
          {
            kind: 'para',
            text: R`**(d), le reste.** Si une ligne est une combinaison des autres, on lui retire cette combinaison par (c) : elle devient nulle. Développe suivant une ligne nulle : tous les produits sont nuls. Pour les colonnes, on refait les mêmes raisonnements en développant suivant une colonne.`,
          },
        ],
      },
      {
        kind: 'exemple',
        badge: 'créer des zéros avant de développer',
        formula: R`Calcule $\begin{vmatrix} 4 & 3 & 5 \\ 1 & 2 & 3 \\ 2 & 1 & 2 \end{vmatrix}$ en créant des zéros.`,
        steps: [
          { tag: 'une colonne', text: R`Remplace la première colonne $C_1$ par $C_1 + 4C_2 - 3C_3$ : le déterminant ne change pas (c).` },
          { tag: 'nouvelle colonne', text: R`$4 + 12 - 15 = 1$ ; $1 + 8 - 9 = 0$ ; $2 + 4 - 6 = 0$. On obtient $\begin{vmatrix} 1 & 3 & 5 \\ 0 & 2 & 3 \\ 0 & 1 & 2 \end{vmatrix}$.` },
          { tag: 'développer', text: R`Suivant la première colonne : $1 \cdot \begin{vmatrix} 2 & 3 \\ 1 & 2 \end{vmatrix} = 4 - 3$.` },
        ],
        result: { tag: 'résultat', text: R`$1$` },
      },
      {
        kind: 'exemple',
        badge: 'sortir des facteurs',
        formula: R`Calcule $\begin{vmatrix} 19 & 1 & 5 \\ 19 & -1 & 5 \\ 19 & 1 & -5 \end{vmatrix}$.`,
        steps: [
          { tag: 'facteurs', text: R`Sors $19$ de la première colonne et $5$ de la troisième (b) : $95 \cdot \begin{vmatrix} 1 & 1 & 1 \\ 1 & -1 & 1 \\ 1 & 1 & -1 \end{vmatrix}$.` },
          { tag: 'créer des zéros', text: R`$L_2 - L_1$ et $L_3 - L_1$ (c) : $95 \cdot \begin{vmatrix} 1 & 1 & 1 \\ 0 & -2 & 0 \\ 0 & 0 & -2 \end{vmatrix}$.` },
          { tag: 'développer', text: R`$95 \cdot 1 \cdot \big((-2) \cdot (-2) - 0\big) = 95 \cdot 4$.` },
        ],
        result: { tag: 'résultat', text: R`$380$` },
      },
      {
        kind: 'exemple',
        badge: 'un déterminant nul sans calcul',
        formula: R`Montre que $\begin{vmatrix} a + d & a & 2 \\ b + 2d & b & 4 \\ c + 3d & c & 6 \end{vmatrix} = 0$ pour tous réels $a$, $b$, $c$, $d$.`,
        steps: [
          { tag: 'combiner', text: R`Remplace $C_1$ par $C_1 - C_2$ (c) : la première colonne devient $(d\,;2d\,;3d)$.` },
          { tag: 'proportionnelles', text: R`La troisième colonne $(2\,;4\,;6)$ est proportionnelle à $(d\,;2d\,;3d)$ si $d \neq 0$. Si $d = 0$, la première colonne est nulle.` },
        ],
        result: { tag: 'conclusion', text: R`le déterminant est nul (d)` },
      },
      {
        kind: 'piege',
        label: 'Multiplier une ligne, ce n\'est pas multiplier la matrice',
        text: R`Si on multiplie **tous** les termes d'une matrice d'ordre 3 par $2$, on multiplie chacune des trois lignes par $2$. Le déterminant est donc multiplié par $2 \cdot 2 \cdot 2 = 8$, et non par $2$.`,
      },
      {
        kind: 'entrainement',
        title: 'Propriétés des déterminants',
        generatorId: '56gen168',
        description: ['Trouve un déterminant sans calcul grâce à ses propriétés : rangée nulle, rangées proportionnelles, échange de lignes.'],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 168. Propriétés des déterminants »',
      },
    ],
  },
  {
    id: 'plan-par-determinant',
    number: 11,
    title: 'Équation cartésienne d\'un plan par un déterminant',
    kicker: 'P est dans le plan quand un déterminant est nul',
    titreCourt: 'Plan par un déterminant',
    partie: 'Matrices et déterminants',
    essentiel: [
      R`Le plan par $A$, de vecteurs directeurs $\vec{u}$ et $\vec{v}$ non parallèles, a pour équation $\begin{vmatrix} x - x_A & x_u & x_v \\ y - y_A & y_u & y_v \\ z - z_A & z_u & z_v \end{vmatrix} = 0$.`,
      R`Par trois points non alignés $A$, $B$, $C$, on prend $\vec{u} = \vec{AB}$ et $\vec{v} = \vec{AC}$. On développe suivant la première colonne.`,
    ],
    enTroisPhrases: [
      R`On peut écrire l'équation d'un plan avec un **déterminant**.`,
      R`La première colonne contient $x - x_A$, $y - y_A$, $z - z_A$ ; les deux autres, les vecteurs directeurs.`,
      R`On développe suivant la première colonne, et on obtient $ax + by + cz = d$.`,
    ],
    cartes: [
      { question: R`Quel déterminant donne l'équation du plan par $A$, de vecteurs directeurs $\vec{u}$ et $\vec{v}$ ?`, reponse: R`$\begin{vmatrix} x - x_A & x_u & x_v \\ y - y_A & y_u & y_v \\ z - z_A & z_u & z_v \end{vmatrix} = 0$` },
      { question: R`Pourquoi ce déterminant est-il nul pour un point $P$ du plan ?`, reponse: R`Sa première colonne, $\vec{AP}$, est une combinaison des deux autres : $\vec{AP} = \lambda\vec{u} + \mu\vec{v}$.` },
      { question: R`Équation du plan par $A(3\,;-1\,;2)$, $B(4\,;-1\,;-1)$ et $C(2\,;0\,;2)$ ?`, reponse: R`$3x + 3y + z = 8$.` },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`Le point $P(x\,;y\,;z)$ est dans le plan $\pi$ par $A$, de vecteurs directeurs $\vec{u}$ et $\vec{v}$, quand $\vec{AP} = \lambda\vec{u} + \mu\vec{v}$. Range les composantes de $\vec{AP}$, $\vec{u}$ et $\vec{v}$ en colonnes. Dans le plan, la première colonne est une combinaison des deux autres.`,
      },
      {
        kind: 'definition',
        label: 'Équation d\'un plan par un déterminant',
        items: [
          R`Le plan $\pi$ par $A(x_A\,;y_A\,;z_A)$, de vecteurs directeurs non parallèles $\vec{u}$ et $\vec{v}$, a pour équation $\begin{vmatrix} x - x_A & x_u & x_v \\ y - y_A & y_u & y_v \\ z - z_A & z_u & z_v \end{vmatrix} = 0$.`,
          R`Par trois points non alignés $A$, $B$, $C$ : on remplace $\vec{u}$ et $\vec{v}$ par $\vec{AB}$ et $\vec{AC}$.`,
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — le déterminant nul décrit le plan π',
        blocks: [
          {
            kind: 'para',
            text: R`**Premier sens :** si $P$ est dans $\pi$. $\vec{AP} = \lambda\vec{u} + \mu\vec{v}$ : la première colonne est une combinaison des deux autres. Par la propriété (d) du point [[#proprietes-determinants]], le déterminant est nul.`,
          },
          {
            kind: 'para',
            text: R`**Dans l'autre sens.** Développe suivant la première colonne. Tu obtiens $a(x - x_A) + b(y - y_A) + c(z - z_A)$ $= 0$, avec $a = y_u z_v - z_u y_v$, $b = -(x_u z_v - z_u x_v)$ et $c = x_u y_v - y_u x_v$.`,
          },
          {
            kind: 'para',
            text: R`Ces trois nombres ne sont pas tous nuls. En effet, s'ils l'étaient, $\vec{u}$ et $\vec{v}$ seraient colinéaires. Par exemple si $x_u \neq 0$ : pose $k = \dfrac{x_v}{x_u}$ ; $c = 0$ donne $y_v = k\,y_u$ et $b = 0$ donne $z_v = k\,z_u$, donc $\vec{v} = k\vec{u}$.`,
          },
          {
            kind: 'para',
            text: R`L'équation est donc celle d'un plan par $A$, de vecteur normal $(a\,;b\,;c)$ ([[#vecteur-normal]]). Ce plan contient aussi les points $A + \vec{u}$ et $A + \vec{v}$ : pour eux, la première colonne égale une autre colonne, et le déterminant est nul. C'est donc le plan $\pi$.`,
          },
        ],
      },
      {
        kind: 'exemple',
        badge: 'le plan par A, B, C avec un déterminant',
        formula: R`Trouve une équation cartésienne du plan par $A(1\,;3\,;7)$, $B(5\,;2\,;1)$ et $C(7\,;8\,;9)$.`,
        steps: [
          { tag: 'le déterminant', text: R`$\vec{AB}(4\,;-1\,;-6)$, $\vec{AC}(6\,;5\,;2)$ : $\begin{vmatrix} x - 1 & 4 & 6 \\ y - 3 & -1 & 5 \\ z - 7 & -6 & 2 \end{vmatrix} = 0$.` },
          { tag: 'première colonne', text: R`$(x - 1)(-2 + 30) - (y - 3)(8 + 36)$ $+ (z - 7)(20 + 6) = 0$` },
          { tag: 'développer', text: R`$28x - 44y + 26z = 28 - 132 + 182$ $= 78$, puis on divise par $2$.` },
        ],
        result: { tag: 'même plan qu\'au point [[#equation-cartesienne-plan]]', text: R`$14x - 22y + 13z = 39$` },
      },
      {
        kind: 'exemple',
        badge: 'vérifier d\'abord que les points ne sont pas alignés',
        formula: R`Trouve une équation cartésienne du plan par $A(3\,;-1\,;2)$, $B(4\,;-1\,;-1)$ et $C(2\,;0\,;2)$.`,
        steps: [
          { tag: 'non alignés', text: R`$\vec{AB}(1\,;0\,;-3)$ et $\vec{AC}(-1\,;1\,;0)$ ne sont pas colinéaires : la deuxième composante est nulle pour l'un, pas pour l'autre.` },
          { tag: 'le déterminant', text: R`$\begin{vmatrix} x - 3 & 1 & -1 \\ y + 1 & 0 & 1 \\ z - 2 & -3 & 0 \end{vmatrix} = 0$` },
          { tag: 'première colonne', text: R`$(x - 3)(0 + 3) - (y + 1)(0 - 3)$ $+ (z - 2)(1 - 0) = 0$` },
          { tag: 'contrôle', text: R`$C$ : $6 + 0 + 2 = 8$ ✓.` },
        ],
        result: { tag: 'équation cartésienne', text: R`$3x + 3y + z = 8$` },
      },
      {
        kind: 'entrainement',
        title: "Équation d'un plan par un déterminant",
        generatorId: '56gen169',
        description: ["Écris l'équation cartésienne d'un plan avec un déterminant, à partir de trois points ou de deux vecteurs."],
        chantier: '5e-6h',
        whereLabel: "5e (6h) → « 169. Équation d'un plan par un déterminant »",
      },
    ],
  },
]

export const recapItemsMatrices: string[] = [
  R`Matrice de genre $p \times n$, terme $a_{ij}$ (ligne $i$, colonne $j$) ; matrice carrée d'ordre $n$ — seule elle a un déterminant.`,
  R`$\begin{vmatrix} a & b \\ c & d \end{vmatrix} = ad - cb$ ; ordre $3$ : règle de Sarrus, ou développement suivant une rangée (cofacteur $= (-1)^{i+j} \times$ mineur).`,
  R`Propriétés — permuter : signe changé ; multiplier une rangée par $r$ : $\det \times r$ ; combiner : inchangé ; rangées proportionnelles : $\det = 0$.`,
  R`Plan par un déterminant — $\begin{vmatrix} x - x_A & x_u & x_v \\ y - y_A & y_u & y_v \\ z - z_A & z_u & z_v \end{vmatrix} = 0$.`,
]

export const formulaireGroupesMatrices: FormulaireGroupe[] = [
  {
    title: 'Déterminants',
    formulas: [
      { text: R`$\begin{vmatrix} a & b \\ c & d \end{vmatrix} = ad - cb$`, condition: 'ordre 2' },
      { text: R`$\det A$ $= a_{11}a_{22}a_{33} + a_{12}a_{23}a_{31} + a_{13}a_{21}a_{32}$ $- a_{31}a_{22}a_{13} - a_{32}a_{23}a_{11} - a_{33}a_{21}a_{12}$`, condition: 'ordre 3 (règle de Sarrus)' },
      { text: R`cofacteur de $a_{ij}$ $= (-1)^{i+j} \times$ mineur de $a_{ij}$`, condition: 'développer suivant une ligne ou une colonne' },
      { text: R`$\begin{vmatrix} x - x_A & x_u & x_v \\ y - y_A & y_u & y_v \\ z - z_A & z_u & z_v \end{vmatrix} = 0$`, condition: 'équation du plan par A, de vecteurs directeurs u et v' },
    ],
  },
]
