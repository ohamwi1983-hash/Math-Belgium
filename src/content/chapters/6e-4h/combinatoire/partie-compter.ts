import type { ChapterSection } from '../../../types'

/**
 * 6e (4h) — Analyse combinatoire, partie « Compter avec méthode » (points 1 à 5).
 * Manuel 4h, explorations 1 à 4 (code d'accès, anagrammes, équipes de 3 parmi 22, C₃₀⁷), synthèses 1 (dénombrer,
 * caractériser un groupement), 2 (6.1–6.4 : arrangements simples et avec répétitions, exemples 360 et 1 296, procédé
 * des petites cases), 3 (6.5–6.8 : permutations simples, AEMR, notation factorielle, 0! = 1, Aₙᵖ = n!/(n − p)! ;
 * permutations avec répétitions, INTERPRETE) et 4 (6.9, 6.10 : combinaisons simples, 120 équipes), exercices 1 à 19
 * reformulés. Notations du manuel : Aₙᵖ, Bₙᵖ, Pₚ (Pₙ), Q, Cₙᵖ, n!.
 * Repris de `6e-6h/analyse-combinatoire` (inchangé) : textes en français facile, figures, ateliers
 * `anagrammes-fusion-widget`. Retiré (le manuel 4h ne le fait pas) : combinaisons avec répétition et leur symbole,
 * répartition en groupes nommés comme théorie, groupes non nommés, inclusion-exclusion comme formule, équations
 * combinatoires, permutations circulaires comme formule (la table ronde reste un exemple « de bon sens »).
 * Imprécision du manuel corrigée : en 6.9, les éléments ne sont « pas nécessairement tous » utilisés (Cₙⁿ = 1).
 * Démonstrations : celles du manuel seulement — (n + 1)! = (n + 1)·n!, Aₙᵖ = n!/(n − p)!, (n + 1)!/(n − 1)! = n² + n,
 * la division par 2!·3!·2! d'INTERPRETE, Cₙᵖ = Aₙᵖ/Pₚ par regroupement.
 * Cartes PROVISOIRES (le coordinateur les aligne) : 64gen70 (point 2), 64gen72 (point 3), 64gen73 (point 4), 64gen74 et
 * 64gen75 (point 5). Nombres recalculés : `scratchpad/6e4h/ch6/cours/calculs.py`.
 */

const R = String.raw
const OU = '6e (4h) → « 6. Analyse combinatoire »'

export const sectionsCompter: ChapterSection[] = [
  {
    id: 'groupements',
    number: 1,
    title: 'Que veut dire dénombrer ? Comment décrire un groupement ?',
    kicker: 'tous ou une partie, avec ou sans ordre, avec ou sans répétition — puis les petites cases',
    titreCourt: 'Dénombrer, petites cases',
    partie: 'Compter avec méthode',
    essentiel: [
      R`**Dénombrer**, c'est calculer le nombre de façons de grouper des éléments, sans écrire tous les groupements.`,
      R`Un groupement se décrit par trois questions : utilise-t-on **tous** les éléments ou une partie ? L'**ordre** compte-t-il ? Un élément peut-il se **répéter** ?`,
      R`Le **procédé des petites cases** : une case par élément choisi, le nombre de choix dans chaque case, puis on multiplie. On remplit d'abord la case la plus difficile.`,
    ],
    enTroisPhrases: [
      R`**Dénombrer**, c'est compter toutes les possibilités sans les écrire une à une.`,
      R`On dessine une case par élément choisi, on y écrit le nombre de choix, puis on multiplie.`,
      R`Commence toujours par la case qui a une contrainte, par exemple « le premier chiffre n'est pas 0 ».`,
    ],
    cartes: [
      { question: R`Quelles sont les trois questions qui décrivent un groupement ?`, reponse: R`Tous les éléments ou une partie ? L'ordre compte-t-il ? Un élément peut-il se répéter ?` },
      { question: R`Combien de nombres de cinq chiffres tous différents peut-on écrire ?`, reponse: R`$9 \cdot 9 \cdot 8 \cdot 7 \cdot 6 = 27\,216$ : le premier chiffre n'est pas 0.` },
      { question: R`Parmi eux, combien se terminent par 9 ?`, reponse: R`$8 \cdot 8 \cdot 7 \cdot 6 \cdot 1 = 2\,688$ : on remplit d'abord la dernière case, puis la première.` },
      { question: R`12 marques de 30 paires, **ou** 14 marques de 65 paires : combien de paires en tout ?`, reponse: R`$360 + 910 = 1\,270$ : un « ou » qui sépare deux cas s'additionne.` },
    ],
    blocks: [
      {
        kind: 'intuition',
        label: 'Quand l’arbre devient trop grand',
        text: R`Pour ouvrir la porte d'un immeuble, il faut taper trois lettres différentes, prises parmi A, B, C, D et E. Combien de codes sont possibles ? Un arbre marche : 5 branches, puis 4 au bout de chacune, puis 3. Mais il a déjà 60 bouts de branches. Avec un code de 6 lettres parmi 26, il en aurait plus de 165 millions. On a besoin de méthodes qui comptent sans tout dessiner.`,
      },
      {
        kind: 'definition',
        label: 'Dénombrer, un groupement',
        items: [
          R`Dans ce chapitre, **dénombrer** veut dire calculer le nombre de façons de grouper des éléments ou des objets. On ne cherche pas à écrire tous les groupements : seulement à savoir combien il y en a.`,
          R`Un **groupement** est une façon de choisir des éléments parmi ceux qui sont donnés. On le décrit par trois questions.`,
        ],
      },
      {
        kind: 'list',
        items: [
          R`**Tous ou une partie ?** Utilise-t-on tous les éléments donnés, ou seulement certains d'entre eux ?`,
          R`**L'ordre compte-t-il ?** Si l'ordre de choix compte, le groupement est **ordonné**. Sinon, il est **non ordonné**.`,
          R`**Un élément peut-il revenir ?** Si oui, c'est un groupement **avec répétitions**. Si chaque élément sert au plus une fois, c'est un groupement **simple**.`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'décrire le code de l’immeuble',
        formula: R`Le code de l'immeuble est formé de trois lettres différentes, choisies parmi A, B, C, D et E. Décris ce groupement, puis compte les codes.`,
        steps: [
          { tag: 'tous ou une partie', text: R`On prend 3 lettres parmi 5 : une partie seulement.` },
          { tag: 'ordre', text: R`ABC et CAB ne sont pas le même code : le groupement est ordonné.` },
          { tag: 'répétition', text: R`Les trois lettres sont différentes : le groupement est simple.` },
          { tag: 'compter', text: R`5 choix pour la 1re lettre, 4 pour la 2e, 3 pour la 3e : $5 \cdot 4 \cdot 3 = 60$.` },
        ],
        result: { tag: 'résultat', text: R`60 codes possibles : un groupement ordonné et simple d'une partie des lettres` },
      },
      { kind: 'subheading', text: 'Le procédé des petites cases' },
      {
        kind: 'methode',
        label: 'Le procédé des petites cases',
        items: [
          R`Dessine une case par élément à choisir, côte à côte.`,
          R`Écris dans chaque case le nombre de choix possibles pour cet élément. Commence par la case qui a une contrainte.`,
          R`Multiplie les nombres des cases. Chaque choix d'une case se combine avec chaque choix des autres : c'est le **principe multiplicatif**.`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'nombres de cinq chiffres tous différents',
        formula: R`Combien de nombres de cinq chiffres tous différents peut-on écrire ? Un tel nombre ne commence jamais par 0.`,
        steps: [
          { tag: '1re case', text: R`Le premier chiffre n'est pas 0 : 9 choix, de 1 à 9.` },
          { tag: '2e case', text: R`0 redevient permis, mais pas le chiffre déjà écrit : $10 - 1 = 9$ choix.` },
          { tag: 'cases suivantes', text: R`Un chiffre de moins à chaque fois : 8, puis 7, puis 6 choix.` },
          { tag: 'multiplier', text: R`$9 \cdot 9 \cdot 8 \cdot 7 \cdot 6 = 27\,216$` },
        ],
        result: { tag: 'résultat', text: R`il y a $27\,216$ nombres de cinq chiffres tous différents` },
      },
      {
        kind: 'featureTable',
        caption: 'Les petites cases des nombres de cinq chiffres tous différents.',
        headers: ['1er chiffre', '2e chiffre', '3e chiffre', '4e chiffre', '5e chiffre'],
        rows: [['$9$', '$9$', '$8$', '$7$', '$6$']],
      },
      {
        kind: 'exemple',
        badge: 'se terminer par 9, commencer par 12',
        formula: R`Parmi ces $27\,216$ nombres, combien se terminent par 9 ? Combien commencent par 12 ?`,
        steps: [
          { tag: 'finir par 9 : la case imposée', text: R`La dernière case n'a qu'un choix : le 9.` },
          { tag: 'puis la 1re case', text: R`Ni 0, ni 9 : 8 choix. Restent 8, 7 et 6 choix au milieu.` },
          { tag: 'calcul', text: R`$8 \cdot 8 \cdot 7 \cdot 6 \cdot 1 = 2\,688$` },
          { tag: 'commencer par 12', text: R`Les deux premières cases n'ont qu'un choix : $1 \cdot 1 \cdot 8 \cdot 7 \cdot 6 = 336$.` },
        ],
        result: { tag: 'résultat', text: R`$2\,688$ nombres se terminent par 9 et $336$ commencent par 12` },
      },
      {
        kind: 'piege',
        label: 'Remplis d’abord la case imposée',
        text: R`Si tu remplis de gauche à droite, la première case pose un problème. Son nombre de choix dépend du chiffre que tu mettras à la fin : 8 si le 9 est gardé pour la fin. Commence donc par la case qui a une contrainte, puis la première case.`,
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple — contenir le chiffre 5, en passant par le contraire',
        blocks: [
          { kind: 'para', text: R`Parmi les $27\,216$ nombres de cinq chiffres tous différents, combien contiennent le chiffre 5 ?` },
          { kind: 'para', text: R`Le 5 peut être à cinq places : compter directement est long. On compte plutôt le **contraire** : les nombres **sans** le chiffre 5.` },
          { kind: 'para', text: R`Sans le 5, il reste 9 chiffres, dont le 0. Première case : ni 0, ni 5, donc 8 choix. Puis 8, 7, 6 et 5 choix : $8 \cdot 8 \cdot 7 \cdot 6 \cdot 5 = 13\,440$.` },
          { kind: 'para', text: R`Les autres nombres contiennent le 5 : $27\,216 - 13\,440 = 13\,776$.` },
        ],
      },
      {
        kind: 'exemple',
        badge: 'skis alpins ou skis de randonnée',
        formula: R`Un magasin vend des skis alpins : 12 marques, chacune en 3 modèles et 10 tailles. Il vend aussi des skis de randonnée : 14 marques, chacune en 5 modèles et 13 tailles. Combien de paires de skis différentes a-t-il ?`,
        steps: [
          { tag: 'skis alpins', text: R`une marque **et** un modèle **et** une taille : $12 \cdot 3 \cdot 10 = 360$` },
          { tag: 'skis de randonnée', text: R`$14 \cdot 5 \cdot 13 = 910$` },
          { tag: 'l’un ou l’autre', text: R`une paire est alpine **ou** de randonnée, jamais les deux : $360 + 910 = 1\,270$` },
        ],
        result: { tag: 'résultat', text: R`le magasin a $1\,270$ paires de skis différentes` },
      },
      {
        kind: 'astuce',
        label: 'Multiplier ou additionner ?',
        text: R`Des choix faits l'un **et** l'autre se multiplient : ce sont les cases. Deux cas qui s'excluent, l'un **ou** l'autre, s'additionnent. Dans l'exemple des skis, on multiplie dans chaque famille, puis on additionne les deux familles.`,
      },
      {
        kind: 'application',
        titre: 'Les versions d’une voiture neuve',
        text: R`Sur le site d'un constructeur, tu composes ta voiture. Tu choisis une couleur parmi 5, des jantes parmi 3 modèles et un intérieur parmi 4. Ce sont trois cases : $5 \cdot 3 \cdot 4 = 60$ versions différentes. Ajoute une option « toit ouvrant : oui ou non ». Une case de plus, avec 2 choix : on passe à 120 versions. Les constructeurs comptent ainsi les versions à préparer, à photographier et à tester.`,
        domaines: ['Commerce', 'Industrie'],
      },
    ],
  },

  {
    id: 'arrangements',
    number: 2,
    title: 'Qu’est-ce qu’un arrangement ?',
    kicker: 'liste ordonnée : Aₙᵖ = n(n − 1)…(n − p + 1) sans répétition, Bₙᵖ = nᵖ avec répétitions',
    titreCourt: 'Arrangements',
    partie: 'Compter avec méthode',
    essentiel: [
      R`Un **arrangement simple** de $n$ éléments pris $p$ à $p$ est une liste **ordonnée** de $p$ éléments différents choisis parmi les $n$. Il y en a $A_n^p = n(n-1)(n-2)\cdots(n-p+1)$.`,
      R`Un **arrangement avec répétitions** est une liste ordonnée de $p$ éléments, différents ou non, choisis parmi les $n$. Il y en a $B_n^p = n^p$.`,
    ],
    enTroisPhrases: [
      R`Un arrangement est une liste où l'**ordre** compte, comme un code ou un podium.`,
      R`Sans répétition, on multiplie $p$ nombres qui descendent à partir de $n$ : $A_n^p$.`,
      R`Si un élément peut revenir, chaque case garde ses $n$ choix : $B_n^p = n^p$.`,
    ],
    cartes: [
      { question: R`Combien de nombres de quatre chiffres différents avec les chiffres 1, 2, 5, 7, 8 et 9 ?`, reponse: R`$A_6^4 = 6 \cdot 5 \cdot 4 \cdot 3 = 360$.` },
      { question: R`Et si un chiffre peut se répéter ?`, reponse: R`$B_6^4 = 6^4 = 1\,296$.` },
      { question: R`Que vaut $A_n^p$ ?`, reponse: R`$n(n-1)(n-2)\cdots(n-p+1)$ : le produit de $p$ entiers qui se suivent en descendant à partir de $n$.` },
      { question: R`Combien de « mots » de 2 lettres ? Et de 2 lettres différentes ?`, reponse: R`$26^2 = 676$ et $A_{26}^2 = 26 \cdot 25 = 650$.` },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`Dans ce point, on part d'un ensemble $E$ de $n$ éléments, tous différents. On en choisit $p$, et l'**ordre** compte : un code, un podium, un nombre écrit avec des chiffres.`,
      },
      {
        kind: 'definition',
        label: 'Arrangement simple',
        items: [
          R`Un **arrangement simple** de $n$ éléments pris $p$ à $p$ ($p \leq n$) est une liste **ordonnée** de $p$ éléments différents, choisis parmi les $n$ éléments donnés.`,
          R`Les éléments ne sont pas forcément tous utilisés. Un élément choisi ne se répète pas. Deux arrangements sont différents si l'ordre change, ou si au moins un élément change.`,
          R`Le nombre d'arrangements simples de $n$ éléments pris $p$ à $p$ est $A_n^p = n(n-1)(n-2)\cdots(n-p+1)$. C'est un produit de $p$ entiers qui se suivent, en descendant à partir de $n$.`,
        ],
      },
      {
        kind: 'intuition',
        label: 'Pourquoi ce produit ?',
        text: R`Ce sont les petites cases du point [[#groupements]]. Il y a $p$ cases. La 1re a $n$ choix. La 2e en a $n-1$, car un élément est déjà pris. La dernière, la $p$-ième, en a $n-p+1$.`,
      },
      {
        kind: 'exemple',
        badge: 'nombres de quatre chiffres différents avec 1, 2, 5, 7, 8 et 9',
        formula: R`Combien de nombres de quatre chiffres tous différents peut-on écrire avec les chiffres 1, 2, 5, 7, 8 et 9 ?`,
        steps: [
          { tag: 'reconnaître', text: R`On choisit 4 chiffres parmi 6 : une partie. 1258 et 8521 sont deux nombres différents : l'ordre compte. Pas de répétition : un arrangement simple.` },
          { tag: 'petites cases', text: R`6 choix, puis 5, puis 4, puis 3.` },
          { tag: 'calcul', text: R`$A_6^4 = 6 \cdot 5 \cdot 4 \cdot 3 = 360$` },
        ],
        result: { tag: 'résultat', text: R`on peut écrire $360$ nombres` },
      },
      {
        kind: 'exemple',
        badge: 'un podium de 3 coureurs parmi 8',
        formula: R`Huit coureurs prennent le départ d'une course. Combien de podiums (1er, 2e, 3e) sont possibles ?`,
        steps: [
          { tag: 'reconnaître', text: R`3 coureurs parmi 8, l'ordre compte, un coureur n'a qu'une place : un arrangement simple.` },
          { tag: 'calcul', text: R`$A_8^3 = 8 \cdot 7 \cdot 6 = 336$` },
        ],
        result: { tag: 'résultat', text: R`$336$ podiums possibles` },
      },
      { kind: 'subheading', text: 'Quand un élément peut revenir' },
      {
        kind: 'definition',
        label: 'Arrangement avec répétitions',
        items: [
          R`Un **arrangement avec répétitions** de $n$ éléments pris $p$ à $p$ est une liste **ordonnée** de $p$ éléments choisis parmi les $n$ éléments donnés. Ces $p$ éléments sont différents ou non.`,
          R`Les éléments ne sont pas forcément tous utilisés, et ils peuvent se répéter. Deux arrangements sont différents si l'ordre change, ou si au moins un élément change.`,
          R`Le nombre d'arrangements avec répétitions de $n$ éléments pris $p$ à $p$ est $B_n^p = n^p$.`,
        ],
      },
      {
        kind: 'intuition',
        label: 'Le code du cadenas',
        text: R`Un cadenas a quatre molettes, chacune avec les chiffres de 0 à 9. Le code 1-1-1-1 est permis, comme 3-7-3-9. Chaque molette se règle sans tenir compte des autres. Chacune des 4 cases garde donc ses 10 choix : $10 \cdot 10 \cdot 10 \cdot 10 = 10^4$ codes.`,
      },
      {
        kind: 'exemple',
        badge: 'les mêmes chiffres, répétition permise',
        formula: R`Avec les chiffres 1, 2, 5, 7, 8 et 9, combien de nombres de quatre chiffres peut-on écrire si un chiffre peut se répéter ?`,
        steps: [
          { tag: 'reconnaître', text: R`L'ordre compte et un chiffre peut revenir : un arrangement avec répétitions.` },
          { tag: 'calcul', text: R`Chaque case garde ses 6 choix : $B_6^4 = 6^4 = 1\,296$.` },
        ],
        result: { tag: 'résultat', text: R`$1\,296$ nombres, contre $360$ sans répétition` },
      },
      {
        kind: 'attention',
        label: 'Avec répétitions, p peut dépasser n',
        text: R`Sans répétition, on ne choisit jamais plus d'éléments qu'il n'y en a : $p \leq n$. Avec répétitions, si. Un code de quatre chiffres non nuls, pas forcément différents, utilise 4 cases et 9 chiffres : $B_9^4 = 9^4 = 6\,561$ codes. Un mot de 5 lettres avec seulement les lettres A et B : $2^5 = 32$ mots.`,
      },
      {
        kind: 'exemple',
        badge: 'des mots de deux lettres',
        formula: R`Un « mot » est ici une suite de lettres, avec ou sans sens. On compte 6 voyelles (a, e, i, o, u, y) et 20 consonnes. Combien de mots de 2 lettres ? De 2 lettres différentes ? Commençant par une consonne et finissant par une voyelle ? Dont la 1re lettre est b, c ou d et la 2e a, e, i ou o ?`,
        steps: [
          { tag: '2 lettres', text: R`les lettres peuvent se répéter : $B_{26}^2 = 26^2 = 676$` },
          { tag: '2 lettres différentes', text: R`$A_{26}^2 = 26 \cdot 25 = 650$` },
          { tag: 'consonne puis voyelle', text: R`$20 \cdot 6 = 120$` },
          { tag: '{b ; c ; d} puis {a ; e ; i ; o}', text: R`$3 \cdot 4 = 12$` },
        ],
        result: { tag: 'résultat', text: R`$676$, $650$, $120$ et $12$ mots` },
      },
      {
        kind: 'piege',
        label: 'Dis si la répétition est permise',
        text: R`« Combien de nombres de quatre chiffres avec 1, 3, 5 et 7 ? » Cette question a deux réponses. Si un chiffre peut revenir : $4^4 = 256$. Si chaque chiffre sert une fois : $4 \cdot 3 \cdot 2 \cdot 1 = 24$. Avant de calculer, cherche dans l'énoncé si la répétition est permise. Si rien ne le dit, écris le choix que tu fais.`,
      },
      {
        kind: 'application',
        titre: 'La force d’un mot de passe',
        text: R`Un mot de passe est un arrangement avec répétitions : l'ordre compte et un caractère peut revenir. Prenons 26 minuscules, 26 majuscules, 10 chiffres et environ 10 symboles : 72 caractères. Un mot de passe de 8 caractères a alors $72^8$ possibilités, plus de 722 mille milliards. Un pirate qui essaie tout doit tester ces possibilités une à une. Un caractère de plus ne lui ajoute pas un peu de travail : il **multiplie** son travail par 72.`,
        domaines: ['Informatique', 'Sécurité'],
        image: {
          src: '/images/application/padlock.png',
          alt: 'Illustration d’un cadenas, symbole de sécurité informatique',
          caption: 'AJ Ashton, domaine public (CC0), via Wikimedia Commons.',
        },
      },
      {
        kind: 'entrainement',
        title: 'Dénombrement fondamental et arrangements',
        generatorId: '64gen70',
        description: ['Compte avec les petites cases, reconnais Pₙ, Aₙᵖ, Bₙᵖ ou Cₙᵖ, et compte les diagonales d’un polygone.'],
        chantier: '6e-4h',
        whereLabel: OU,
      },
    ],
  },

  {
    id: 'permutations',
    number: 3,
    title: 'Qu’est-ce qu’une permutation ? La notation factorielle',
    kicker: 'tous les éléments, rangés dans un ordre : Pₚ = p! ; Aₙᵖ = n! ÷ (n − p)!',
    titreCourt: 'Permutations, factorielle',
    partie: 'Compter avec méthode',
    essentiel: [
      R`Une **permutation simple** de $p$ éléments différents est une liste ordonnée de **tous** ces éléments, chacun pris une seule fois. Il y en a $P_p = p \cdot (p-1) \cdots 2 \cdot 1 = p!$.`,
      R`La **factorielle** de $n$ est $n! = n \cdot (n-1) \cdots 3 \cdot 2 \cdot 1$. Par convention, $0! = 1$. Avec elle, $A_n^p = \dfrac{n!}{(n-p)!}$.`,
    ],
    enTroisPhrases: [
      R`Une **permutation simple** range **tous** les éléments, chacun une fois.`,
      R`Avec $p$ éléments, il y a $p!$ rangements : $p \cdot (p-1) \cdots 2 \cdot 1$.`,
      R`Par convention $0! = 1$, et $A_n^p = \dfrac{n!}{(n-p)!}$.`,
    ],
    cartes: [
      { question: R`Combien de mots de quatre lettres avec A, E, M et R, chacune une fois ?`, reponse: R`$P_4 = 4! = 24$.` },
      { question: R`Que vaut $\dfrac{9!}{6!}$ ?`, reponse: R`$9 \cdot 8 \cdot 7 = 504$.` },
      { question: R`Pourquoi pose-t-on $0! = 1$ ?`, reponse: R`Pour que $A_n^n = \dfrac{n!}{0!}$ soit bien égal à $n!$.` },
      { question: R`Six personnes autour d'une table ronde : combien de dispositions ?`, reponse: R`On fixe la place d'une personne, on range les 5 autres : $5! = 120$.` },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`Une permutation est un arrangement particulier : on utilise **tous** les éléments. Seul l'ordre change d'une permutation à l'autre.`,
      },
      {
        kind: 'definition',
        label: 'Permutation simple',
        items: [
          R`Une **permutation simple** de $p$ éléments différents est une liste ordonnée de ces $p$ éléments, chacun pris une seule fois.`,
          R`Les éléments sont tous utilisés, chacun une seule fois. Deux permutations simples sont différentes par l'ordre des éléments.`,
          R`Le nombre de permutations simples de $p$ éléments est $P_p = p \cdot (p-1) \cdot (p-2) \cdots 2 \cdot 1 = p!$.`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'mots de quatre lettres avec A, E, M et R',
        formula: R`Combien de « mots » de quatre lettres différentes, avec ou sans sens, peut-on écrire avec les lettres A, E, M et R ?`,
        steps: [
          { tag: 'reconnaître', text: R`On utilise les 4 lettres, chacune une fois, et l'ordre compte : une permutation simple.` },
          { tag: 'petites cases', text: R`4 choix pour la 1re lettre, puis 3, puis 2, puis 1.` },
          { tag: 'calcul', text: R`$P_4 = 4! = 4 \cdot 3 \cdot 2 \cdot 1 = 24$` },
        ],
        result: { tag: 'résultat', text: R`$24$ mots possibles` },
      },
      {
        kind: 'featureTable',
        caption: 'Les petites cases des mots écrits avec A, E, M et R.',
        headers: ['1re lettre', '2e lettre', '3e lettre', '4e lettre'],
        rows: [['$4$', '$3$', '$2$', '$1$']],
      },
      {
        kind: 'astuce',
        label: 'Vérifier avec un morceau d’arbre',
        text: R`Dessine seulement la branche des mots qui commencent par A. On trouve AEMR, AERM, AMER, AMRE, AREM et ARME : 6 mots. Il y a autant de mots qui commencent par E, par M ou par R. En tout : $4 \cdot 6 = 24$ mots.`,
      },
      { kind: 'subheading', text: 'La notation factorielle' },
      {
        kind: 'definition',
        label: 'Factorielle de n',
        items: [
          R`Le produit des entiers de $n$ jusqu'à 1 se note $n!$, qui se lit « **factorielle** de $n$ » : $n! = n \cdot (n-1) \cdots 3 \cdot 2 \cdot 1$.`,
          R`Par convention, $0! = 1$. La touche $x!$ (ou $n!$) de la calculatrice calcule les factorielles.`,
          R`Exemples : $5! = 5 \cdot 4 \cdot 3 \cdot 2 \cdot 1 = 120$, $6! = 720$, $7! = 5\,040$, $8! = 40\,320$.`,
        ],
      },
      {
        kind: 'para',
        text: R`Avec cette notation, on écrit aussi les arrangements : $A_n^p = \dfrac{n!}{(n-p)!}$. Les trois démonstrations suivantes le justifient.`,
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — (n + 1)! = (n + 1) · n!',
        blocks: [
          { kind: 'para', text: R`Par définition, $(n+1)! = (n+1) \cdot n \cdot (n-1) \cdots 2 \cdot 1$.` },
          { kind: 'para', text: R`Après le premier facteur, on reconnaît le produit $n \cdot (n-1) \cdots 2 \cdot 1$, qui vaut $n!$.` },
          { kind: 'para', text: R`Donc $(n+1)! = (n+1) \cdot n!$. Par exemple, $6! = 6 \cdot 5! = 6 \cdot 120 = 720$.` },
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — Aₙᵖ = n! ÷ (n − p)!',
        blocks: [
          { kind: 'para', text: R`On part de $A_n^p = n(n-1)\cdots(n-p+1)$. On multiplie et on divise par $(n-p)!$ : le nombre ne change pas.` },
          { kind: 'para', text: R`$A_n^p = \dfrac{n(n-1)\cdots(n-p+1) \cdot (n-p)!}{(n-p)!}$.` },
          { kind: 'para', text: R`Au numérateur, $(n-p)! = (n-p)(n-p-1) \cdots 2 \cdot 1$ continue le produit. On obtient tous les entiers de $n$ jusqu'à 1 : c'est $n!$.` },
          { kind: 'para', text: R`Donc $A_n^p = \dfrac{n!}{(n-p)!}$. Pour $p = n$, on trouve $A_n^n = \dfrac{n!}{0!} = n!$, grâce à $0! = 1$.` },
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — (n + 1)! ÷ (n − 1)! = n² + n',
        blocks: [
          { kind: 'para', text: R`On écrit la plus grande factorielle avec la plus petite : $(n+1)! = (n+1) \cdot n \cdot (n-1)!$.` },
          { kind: 'para', text: R`$\dfrac{(n+1)!}{(n-1)!} = \dfrac{(n+1) \cdot n \cdot (n-1)!}{(n-1)!}$ $= (n+1) \cdot n$.` },
          { kind: 'para', text: R`On distribue : $(n+1) \cdot n = n^2 + n$. Par exemple, pour $n = 4$ : $\dfrac{5!}{3!} = 20 = 16 + 4$.` },
        ],
      },
      {
        kind: 'exemple',
        badge: 'calculer des quotients de factorielles',
        formula: R`Calcule $\dfrac{70!}{69!}$, $\dfrac{9!}{6!}$, $\dfrac{15!}{11!}$ et $\dfrac{7!}{10!}$ sans calculer les factorielles en entier.`,
        steps: [
          { tag: '70! ÷ 69!', text: R`$70! = 70 \cdot 69!$, donc $\dfrac{70!}{69!} = 70$` },
          { tag: '9! ÷ 6!', text: R`$\dfrac{9!}{6!} = 9 \cdot 8 \cdot 7 = 504$` },
          { tag: '15! ÷ 11!', text: R`$\dfrac{15!}{11!} = 15 \cdot 14 \cdot 13 \cdot 12 = 32\,760$` },
          { tag: '7! ÷ 10!', text: R`$\dfrac{7!}{10!} = \dfrac{1}{10 \cdot 9 \cdot 8} = \dfrac{1}{720}$` },
        ],
        result: { tag: 'résultat', text: R`$70$, $504$, $32\,760$ et $\dfrac{1}{720}$` },
      },
      {
        kind: 'piege',
        label: 'On ne simplifie pas les « ! » comme des nombres',
        text: R`$\dfrac{9!}{6!}$ n'est pas égal à $\left(\dfrac{9}{6}\right)!$, qui n'a pas de sens. On écrit $9! = 9 \cdot 8 \cdot 7 \cdot 6!$, puis on simplifie par $6!$.`,
      },
      {
        kind: 'exemple',
        badge: 'ranger treize livres',
        formula: R`On range sur une étagère 6 livres de français, 3 de mathématique et 4 de sciences, tous différents. De combien de façons ? Et si les livres d'une même matière doivent rester ensemble ?`,
        steps: [
          { tag: 'sans contrainte', text: R`13 livres différents, tous rangés : $13! = 6\,227\,020\,800$` },
          { tag: 'l’ordre des matières', text: R`3 blocs (français, mathématique, sciences) : $3! = 6$ ordres` },
          { tag: 'dans chaque bloc', text: R`$6!$ pour le français, $3!$ pour la mathématique, $4!$ pour les sciences` },
          { tag: 'multiplier', text: R`$3! \cdot 6! \cdot 3! \cdot 4!$ $= 6 \cdot 720 \cdot 6 \cdot 24$ $= 622\,080$` },
        ],
        result: { tag: 'résultat', text: R`$6\,227\,020\,800$ rangements, dont $622\,080$ avec les matières groupées` },
      },
      {
        kind: 'exemple',
        badge: 'six personnes autour d’une table ronde',
        formula: R`Benoît invite 5 amis. Les 6 personnes s'assoient autour d'une table ronde. Seules les places des uns par rapport aux autres comptent : tourner tout le monde d'une chaise ne change rien. Combien de dispositions ?`,
        steps: [
          { tag: 'bon sens', text: R`Ici, pas de nouvelle formule. Les rotations donnent la même disposition : la place de Benoît ne compte pas, seuls ses voisins comptent.` },
          { tag: 'fixer Benoît', text: R`On l'assoit n'importe où. On range ensuite les 5 amis sur les 5 chaises qui restent, en tournant à partir de lui.` },
          { tag: 'calcul', text: R`$5! = 120$` },
        ],
        result: { tag: 'résultat', text: R`$120$ dispositions autour de la table` },
      },
      {
        kind: 'historique',
        titre: 'Qui a inventé le point d’exclamation des maths ?',
        text: R`Le symbole $n!$ ne vient ni de Pascal ni de Fermat. On le doit au mathématicien strasbourgeois **Christian Kramp**, en 1808. Kramp écrit sans cesse des produits $1 \cdot 2 \cdot 3 \cdots n$ : il veut une notation courte. Le mot « factorielle » vient d'un autre mathématicien, **Louis Arbogast**, en 1800. Ces nombres grandissent très vite : $10! = 3\,628\,800$, et $20!$ dépasse déjà $2 \cdot 10^{18}$.`,
      },
      {
        kind: 'application',
        titre: 'La tournée d’un livreur',
        text: R`Un livreur doit passer chez 10 clients, puis revenir au dépôt. Dans quel ordre les visiter pour rouler le moins ? Chaque ordre de visite est une permutation des 10 clients : il y en a $10! = 3\,628\,800$. Avec 20 clients, on dépasse $2 \cdot 10^{18}$ ordres. Même un ordinateur ne peut pas tous les essayer. Les logiciels de tournées utilisent donc des méthodes qui trouvent un bon ordre sans tout tester.`,
        domaines: ['Transport', 'Informatique'],
      },
      {
        kind: 'entrainement',
        title: 'Factorielles : simplifier, puis calculer',
        generatorId: '64gen72',
        description: ['Simplifie un quotient de factorielles, écris-le comme un polynôme en n, puis calcule sa valeur.'],
        chantier: '6e-4h',
        whereLabel: OU,
      },
    ],
  },

  {
    id: 'permutations-repetitions',
    number: 4,
    title: 'Les permutations avec répétitions et les anagrammes',
    kicker: 'des éléments identiques : on divise n! par n₁! · n₂! ⋯ ; une anagramme est un mot différent',
    titreCourt: 'Anagrammes',
    partie: 'Compter avec méthode',
    essentiel: [
      R`Une **permutation avec répétitions** range $n$ éléments dont certains sont identiques : $n_1$ d'une sorte, $n_2$ d'une autre… avec $n = n_1 + n_2 + \cdots + n_p$.`,
      R`Il y en a $Q_n^{n_1,n_2,\ldots,n_p} = \dfrac{n!}{n_1!\,n_2!\cdots n_p!}$.`,
      R`Une **anagramme** est un mot **différent** du mot de départ : on retire 1 au nombre de permutations.`,
    ],
    enTroisPhrases: [
      R`On range des éléments dont certains sont pareils, comme les lettres d'un mot.`,
      R`On divise $n!$ par les factorielles des nombres de lettres pareilles.`,
      R`Une **anagramme** est un mot différent du mot de départ : on retire 1.`,
    ],
    cartes: [
      { question: R`Combien de mots différents avec les lettres de ANNE ? Combien d'anagrammes ?`, reponse: R`$\dfrac{4!}{2!} = 12$ mots, donc $11$ anagrammes.` },
      { question: R`Combien de mots avec les lettres de INTERPRETE (2 T, 3 E, 2 R) ?`, reponse: R`$\dfrac{10!}{2!\,3!\,2!} = 151\,200$.` },
      { question: R`Pourquoi divise-t-on par $n_1!$ ?`, reponse: R`Échanger les $n_1$ éléments identiques entre eux donne le même mot : chaque mot est compté $n_1!$ fois dans $n!$.` },
    ],
    blocks: [
      {
        kind: 'intuition',
        label: 'Deux N qu’on ne peut pas distinguer',
        text: R`Avec les lettres de ANNE, imagine d'abord deux N différents : $N_1$ et $N_2$. On aurait 4 lettres différentes, donc $4! = 24$ mots. Mais $AN_1N_2E$ et $AN_2N_1E$ s'écrivent tous les deux ANNE. Chaque mot est compté deux fois. Il y a donc $\dfrac{24}{2} = 12$ mots différents.`,
      },
      {
        kind: 'definition',
        label: 'Permutation avec répétitions',
        items: [
          R`On a $n$ éléments : $n_1$ sont identiques, $n_2$ sont identiques, …, $n_p$ sont identiques, avec $n = n_1 + n_2 + \cdots + n_p$. Une **permutation avec répétitions** de ces $n$ éléments est une liste ordonnée de ces $n$ éléments.`,
          R`Tous les éléments sont utilisés. Certains éléments se répètent. Deux permutations sont différentes par l'ordre des éléments.`,
          R`Le nombre de permutations avec répétitions est $Q_n^{n_1,n_2,\ldots,n_p} = \dfrac{n!}{n_1!\,n_2!\cdots n_p!}$.`,
        ],
      },
      {
        kind: 'definition',
        label: 'Anagramme',
        items: [
          R`Une **anagramme** d'un mot est un autre mot, avec ou sans sens, obtenu en changeant l'ordre de ses lettres. C'est un mot **différent** du mot de départ.`,
          R`Le nombre d'anagrammes est donc le nombre de permutations des lettres, moins 1 : on retire le mot de départ.`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'les anagrammes du mot INTERPRETE',
        formula: R`Combien d'anagrammes a le mot INTERPRETE ?`,
        steps: [
          { tag: 'compter les lettres', text: R`10 lettres : 1 I, 1 N, 2 T, 3 E, 2 R et 1 P.` },
          { tag: 'permutations', text: R`$Q_{10}^{1,1,2,3,2,1} = \dfrac{10!}{2!\,3!\,2!}$ $= \dfrac{3\,628\,800}{24} = 151\,200$` },
          { tag: 'anagrammes', text: R`on retire le mot de départ : $151\,200 - 1 = 151\,199$` },
        ],
        result: { tag: 'résultat', text: R`$151\,200$ mots, dont $151\,199$ anagrammes` },
        illustration: {
          kind: 'letterTiles',
          letters: ['I', 'N', 'T', 'E', 'R', 'P', 'R', 'E', 'T', 'E'],
          legend: [
            { letter: 'E', count: 3, tone: 'accent' },
            { letter: 'T', count: 2, tone: 'good' },
            { letter: 'R', count: 2, tone: 'ink' },
            { letter: 'I', count: 1, tone: 'outline' },
            { letter: 'N', count: 1, tone: 'outline' },
            { letter: 'P', count: 1, tone: 'outline' },
          ],
          caption: R`Les 10 lettres de INTERPRETE : les 3 E, les 2 T et les 2 R s'échangent sans changer le mot. D'où la division de $10!$ par $3!\,2!\,2!$.`,
        },
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — pourquoi diviser 10! par 2! · 3! · 2!',
        blocks: [
          { kind: 'para', text: R`Donne un numéro aux lettres identiques : $T_1$, $T_2$, $E_1$, $E_2$, $E_3$, $R_1$, $R_2$. Les 10 lettres sont alors toutes différentes : elles forment $10!$ mots.` },
          { kind: 'para', text: R`Prends un mot sans numéros, par exemple INTERPRETE. On peut y placer les numéros des T de $2!$ façons, ceux des E de $3!$ façons, ceux des R de $2!$ façons.` },
          { kind: 'para', text: R`Par le principe multiplicatif, chaque mot sans numéros correspond à $2! \cdot 3! \cdot 2! = 24$ mots numérotés. Il est donc compté 24 fois dans $10!$.` },
          { kind: 'para', text: R`Il y a donc $\dfrac{10!}{2!\,3!\,2!} = 151\,200$ mots différents. Le même raisonnement donne la formule de $Q_n^{n_1,n_2,\ldots,n_p}$.` },
        ],
      },
      {
        kind: 'exemple',
        badge: 'les prénoms KARIM, ANNE, YVETTE et CLEMENCE',
        formula: R`Combien d'anagrammes ont les prénoms KARIM, ANNE, YVETTE et CLEMENCE ?`,
        steps: [
          { tag: 'KARIM', text: R`5 lettres différentes : $5! = 120$ mots, donc $119$ anagrammes` },
          { tag: 'ANNE', text: R`2 N : $\dfrac{4!}{2!} = 12$ mots, donc $11$ anagrammes` },
          { tag: 'YVETTE', text: R`2 E et 2 T : $\dfrac{6!}{2!\,2!} = 180$ mots, donc $179$ anagrammes` },
          { tag: 'CLEMENCE', text: R`2 C et 3 E : $\dfrac{8!}{2!\,3!} = 3\,360$ mots, donc $3\,359$ anagrammes` },
        ],
        result: { tag: 'résultat', text: R`$119$, $11$, $179$ et $3\,359$ anagrammes` },
      },
      {
        kind: 'astuce',
        label: 'Sans lettre répétée, on retrouve n!',
        text: R`Si toutes les lettres sont différentes, chaque $n_i$ vaut 1. On divise par $1! \cdot 1! \cdots = 1$ : on retrouve $n!$, le nombre de permutations simples. C'est le cas de KARIM ou de CHIEN : $5! - 1 = 119$ anagrammes.`,
      },
      {
        kind: 'exemple',
        badge: 'distribuer neuf cadeaux à quatre enfants',
        formula: R`On distribue 9 cadeaux différents à 4 enfants. Le plus jeune reçoit 3 cadeaux, chacun des trois autres en reçoit 2. De combien de façons ?`,
        steps: [
          { tag: 'une distribution = un mot', text: R`Range les cadeaux dans un ordre fixé. Sous chacun, écris l'initiale de l'enfant qui le reçoit. On obtient un mot de 9 lettres : 3 fois J (le plus jeune) et 2 fois chacune des trois autres initiales.` },
          { tag: 'permutation avec répétitions', text: R`$\dfrac{9!}{3!\,2!\,2!\,2!} = \dfrac{362\,880}{48} = 7\,560$` },
        ],
        result: { tag: 'résultat', text: R`$7\,560$ distributions possibles` },
      },
      { kind: 'subheading', text: 'Des lettres qui restent ensemble' },
      {
        kind: 'methode',
        label: 'La méthode du bloc',
        items: [
          R`Colle les lettres qui doivent rester côte à côte en un seul **bloc**.`,
          R`Range le bloc et les autres lettres : ce sont les « objets » à permuter.`,
          R`Multiplie par le nombre d'ordres **dans** le bloc. Si l'ordre du bloc est imposé, ce nombre vaut 1.`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'les lettres b, c, d groupées',
        formula: R`On écrit des mots de 5 lettres avec a, b, c, d et e, chacune une fois. Combien ont b, c et d côte à côte, dans l'ordre alphabétique ? Et côte à côte dans n'importe quel ordre ?`,
        steps: [
          { tag: 'ordre imposé', text: R`le bloc « bcd », a et e : 3 objets, donc $3! = 6$ mots` },
          { tag: 'ordre libre dans le bloc', text: R`$3!$ ordres pour les objets, et $3!$ ordres dans le bloc : $3! \cdot 3! = 36$ mots` },
        ],
        result: { tag: 'résultat', text: R`$6$ mots avec « bcd », $36$ mots avec b, c, d groupées` },
      },
      {
        kind: 'atelier',
        tag: 'anagrammes-fusion-widget',
        label: 'Manipule toi-même : anagrammes',
        caption:
          'Tape un mot : l’atelier compte ses lettres et calcule n! ÷ (n₁! × n₂! × …). Il retire ensuite le mot de départ pour obtenir les anagrammes. ' +
          'Pour un mot court, toutes les permutations sont affichées, avec les lettres identiques numérotées (P₁, P₂). ' +
          'Rends-les impossibles à distinguer : les permutations qui donnent le même mot se fondent en une seule.',
      },
      {
        kind: 'application',
        titre: 'Compter les séquences d’ADN',
        text: R`L'ADN s'écrit avec 4 « lettres » : A, T, C et G. Une suite de 10 lettres, où chaque place reçoit une des 4 lettres, est un arrangement avec répétitions : $4^{10} = 1\,048\,576$ suites. Imposons maintenant 4 A, 3 T, 2 C et 1 G. On ne fait plus que ranger ces 10 lettres : c'est une permutation avec répétitions. Il y a $\dfrac{10!}{4!\,3!\,2!\,1!} = 12\,600$ suites. Les biologistes font ce genre de calcul pour savoir si une suite observée est rare.`,
        domaines: ['Biologie', 'Génétique'],
        image: {
          src: '/images/application/dna-sequence.png',
          alt: 'Schéma de la structure en double hélice de l’ADN',
          caption: 'Zephyris, CC BY-SA 3.0, via Wikimedia Commons.',
        },
      },
      {
        kind: 'entrainement',
        title: 'Anagrammes et contraintes',
        generatorId: '64gen73',
        description: ['Compte les mots formés avec les lettres d’un mot, puis ses anagrammes, avec ou sans lettres groupées.'],
        chantier: '6e-4h',
        whereLabel: OU,
      },
    ],
  },

  {
    id: 'combinaisons',
    number: 5,
    title: 'Qu’est-ce qu’une combinaison ?',
    kicker: 'un groupe sans ordre : Cₙᵖ = Aₙᵖ ÷ Pₚ = n! ÷ (p! (n − p)!)',
    titreCourt: 'Combinaisons',
    partie: 'Compter avec méthode',
    essentiel: [
      R`Une **combinaison simple** de $n$ éléments pris $p$ à $p$ ($p \leq n$) est un **sous-ensemble** de $p$ éléments différents : l'ordre ne compte pas.`,
      R`Il y en a $C_n^p = \dfrac{A_n^p}{P_p} = \dfrac{n!}{p!\,(n-p)!}$.`,
      R`« Au moins un » se compte souvent par le contraire : le total moins « aucun ».`,
    ],
    enTroisPhrases: [
      R`Une **combinaison** est un groupe d'éléments choisis **sans ordre**, comme une équipe.`,
      R`On compte les listes ordonnées, puis on divise par $p!$, le nombre d'ordres d'un même groupe.`,
      R`Pour « au moins un », compte le total, puis retire les cas « aucun ».`,
    ],
    cartes: [
      { question: R`Combien d'équipes de 3 personnes parmi 10 ?`, reponse: R`$C_{10}^3 = \dfrac{10 \cdot 9 \cdot 8}{3!} = 120$.` },
      { question: R`Que vaut $C_n^n$ ? Et $C_n^0$ ?`, reponse: R`$1$ et $1$ : un seul groupe contient tous les éléments, un seul n'en contient aucun.` },
      { question: R`Combien de diagonales a un polygone convexe à 10 côtés ?`, reponse: R`$C_{10}^2 - 10 = 45 - 10 = 35$.` },
      { question: R`Délégations de 3 parmi 8 garçons et 6 filles, avec au moins une fille ?`, reponse: R`$C_{14}^3 - C_8^3 = 364 - 56 = 308$.` },
    ],
    blocks: [
      {
        kind: 'intuition',
        label: 'Une équipe n’a pas d’ordre',
        text: R`Tu choisis 3 amis pour une équipe, sans rôle particulier. Choisir Léa, puis Tom, puis Inès donne la même équipe que Tom, puis Inès, puis Léa. Seuls comptent **qui** est dans l'équipe. Une main de cartes, un tirage de boules sans ordre, une poignée de main entre deux personnes : c'est la même idée.`,
      },
      {
        kind: 'definition',
        label: 'Combinaison simple',
        items: [
          R`Une **combinaison simple** de $n$ éléments différents pris $p$ à $p$ ($p \leq n$) est un **sous-ensemble** de $p$ éléments différents, pris parmi les $n$ éléments donnés.`,
          R`Les éléments ne sont pas forcément tous utilisés. Les $p$ éléments choisis n'apparaissent qu'une fois. Deux combinaisons de même taille ne diffèrent que par les éléments choisis, jamais par l'ordre.`,
          R`Le nombre de combinaisons simples de $n$ éléments pris $p$ à $p$ est $C_n^p = \dfrac{A_n^p}{P_p} = \dfrac{n!}{p!\,(n-p)!}$.`,
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — Cₙᵖ = Aₙᵖ ÷ Pₚ, en regroupant les listes',
        blocks: [
          { kind: 'para', text: R`Prenons une classe de 22 élèves, et des équipes de 3. On compte d'abord les listes **ordonnées** de 3 élèves : $A_{22}^3 = 22 \cdot 21 \cdot 20 = 9\,240$.` },
          { kind: 'para', text: R`Une même équipe, par exemple {Léa ; Tom ; Inès}, donne plusieurs listes : une par ordre de ses 3 membres. Il y en a $P_3 = 3! = 6$.` },
          { kind: 'para', text: R`On regroupe les listes par paquets de 6, un paquet par équipe. Il y a donc $\dfrac{9\,240}{6} = 1\,540$ équipes : $C_{22}^3 = \dfrac{A_{22}^3}{P_3}$.` },
          { kind: 'para', text: R`En général, chaque sous-ensemble de $p$ éléments donne $P_p = p!$ listes ordonnées. Donc $C_n^p = \dfrac{A_n^p}{P_p}$ $= \dfrac{n!}{(n-p)!} \cdot \dfrac{1}{p!} = \dfrac{n!}{p!\,(n-p)!}$.` },
        ],
      },
      {
        kind: 'exemple',
        badge: 'des équipes de trois parmi dix personnes',
        formula: R`Combien d'équipes de trois personnes peut-on former avec un groupe de dix personnes ?`,
        steps: [
          { tag: 'reconnaître', text: R`Deux équipes diffèrent par au moins un membre, pas par l'ordre : une combinaison de 3 éléments parmi 10.` },
          { tag: 'calcul', text: R`$C_{10}^3 = \dfrac{10 \cdot 9 \cdot 8}{3!} = \dfrac{720}{6} = 120$` },
        ],
        result: { tag: 'résultat', text: R`$120$ équipes possibles` },
      },
      {
        kind: 'attention',
        label: 'Pas forcément tous les éléments',
        text: R`En général, une combinaison n'utilise qu'une partie des éléments. Mais $p = n$ est permis : il n'y a alors qu'un seul groupe, celui de tous les éléments. La formule le confirme : $C_n^n = \dfrac{n!}{n!\,0!} = 1$, grâce à $0! = 1$.`,
      },
      {
        kind: 'para',
        text: R`Dans ce cours, on ne compte pas les groupes **sans ordre** où un même élément peut revenir. Par exemple, un cornet de glace avec deux boules du même parfum.`,
      },
      {
        kind: 'exemple',
        badge: 'choisir 7 éléments parmi 30',
        formula: R`Combien de combinaisons simples de 7 éléments choisis parmi 30 ?`,
        steps: [
          { tag: 'formule', text: R`$C_{30}^7 = \dfrac{30!}{7!\,23!}$ $= \dfrac{30 \cdot 29 \cdot 28 \cdot 27 \cdot 26 \cdot 25 \cdot 24}{7!}$` },
          { tag: 'calculatrice', text: R`la touche $nCr$ donne directement $2\,035\,800$` },
        ],
        result: { tag: 'résultat', text: R`$C_{30}^7 = 2\,035\,800$` },
      },
      {
        kind: 'exemple',
        badge: 'les diagonales d’un polygone convexe',
        formula: R`Un **polygone convexe** n'a pas de « creux ». Une **diagonale** relie deux sommets qui ne sont pas voisins. Combien de diagonales a un polygone convexe à $n$ côtés ?`,
        steps: [
          { tag: 'segments entre deux sommets', text: R`un segment est connu par ses deux bouts, sans ordre : $C_n^2 = \dfrac{n(n-1)}{2}$` },
          { tag: 'retirer les côtés', text: R`$n$ de ces segments sont des côtés : $\dfrac{n(n-1)}{2} - n = \dfrac{n(n-3)}{2}$` },
          { tag: 'quelques valeurs', text: R`4 côtés : 2 ; 5 côtés : 5 ; 7 côtés : 14 ; 9 côtés : 27 ; 10 côtés : 35 ; 103 côtés : $5\,150$` },
        ],
        result: { tag: 'résultat', text: R`un polygone convexe à $n$ côtés a $\dfrac{n(n-3)}{2}$ diagonales` },
        illustration: {
          kind: 'polygonDiagonals',
          sides: 7,
          summaryLabel: '7 côtés, 14 diagonales',
          caption: R`Un polygone convexe à 7 côtés : $C_7^2 = 21$ segments, dont 7 côtés et 14 diagonales.`,
        },
      },
      {
        kind: 'piege',
        label: 'Une délégation ou un bureau ?',
        text: R`Une délégation de 3 élèves dans un club de 34 membres est une combinaison : $C_{34}^3 = 5\,984$. Un bureau avec un président, un secrétaire et un trésorier est différent. Les rôles distinguent les membres : l'ordre compte. C'est un arrangement : $A_{34}^3 = 35\,904$, six fois plus.`,
      },
      { kind: 'subheading', text: 'Choisir avec des contraintes' },
      {
        kind: 'exemple',
        badge: 'tirer trois cartes d’un jeu de 32',
        formula: R`Un jeu de 32 cartes a 8 cartes dans chacune des 4 couleurs, dont 4 as et 4 rois. On tire 3 cartes au hasard. Combien de tirages différents ? Combien avec 3 carreaux ? Combien avec 1 as et 2 rois ?`,
        steps: [
          { tag: 'tous les tirages', text: R`l'ordre ne compte pas : $C_{32}^3 = 4\,960$` },
          { tag: '3 carreaux', text: R`3 parmi les 8 carreaux : $C_8^3 = 56$` },
          { tag: '1 as et 2 rois', text: R`1 as parmi 4 **et** 2 rois parmi 4 : $C_4^1 \cdot C_4^2 = 4 \cdot 6 = 24$` },
        ],
        result: { tag: 'résultat', text: R`$4\,960$ tirages, dont $56$ avec 3 carreaux et $24$ avec 1 as et 2 rois` },
      },
      {
        kind: 'exemple',
        badge: 'une main de 13 cartes avec les 4 as',
        formula: R`Combien de mains de 13 cartes dans un jeu de 52 cartes ? Combien contiennent les 4 as ? Combien contiennent les 4 as, les 4 rois et les 4 dames ?`,
        steps: [
          { tag: 'toutes les mains', text: R`$C_{52}^{13} = 635\,013\,559\,600$` },
          { tag: 'avec les 4 as', text: R`les 4 as sont imposés ; il reste 9 cartes à choisir parmi les 48 autres : $C_{48}^9 = 1\,677\,106\,640$` },
          { tag: 'as, rois et dames', text: R`12 cartes imposées ; il reste 1 carte parmi 40 : $C_{40}^1 = 40$` },
        ],
        result: { tag: 'résultat', text: R`$C_{52}^{13}$ mains, dont $C_{48}^9$ avec les 4 as et $40$ avec les as, les rois et les dames` },
      },
      {
        kind: 'exemple',
        badge: 'inviter six amis parmi dix',
        formula: R`Benoît invite 6 amis parmi ses 10 amis. Combien de choix s'il ne peut pas inviter ensemble Ana et Bob, qui ne s'entendent pas ? Combien de choix si, à la place, Clara et David forment un couple qu'il ne peut pas séparer ?`,
        steps: [
          { tag: 'jamais ensemble', text: R`total moins les groupes qui contiennent Ana et Bob : $C_{10}^6 - C_8^4 = 210 - 70 = 140$` },
          { tag: 'toujours ensemble', text: R`le couple est invité (4 amis de plus parmi 8) **ou** pas du tout (6 parmi 8) : $C_8^4 + C_8^6 = 70 + 28 = 98$` },
        ],
        result: { tag: 'résultat', text: R`$140$ choix dans le premier cas, $98$ dans le second` },
      },
      {
        kind: 'methode',
        label: '« Au moins un » : passer par le contraire',
        items: [
          R`Compte **tous** les groupements, sans contrainte.`,
          R`Compte le contraire de « au moins un » : les groupements qui n'en ont **aucun**.`,
          R`Soustrais : au moins un = total − aucun.`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'une délégation avec au moins une fille',
        formula: R`Une classe compte 8 garçons et 6 filles. Combien de délégations de 3 élèves comptent au moins une fille ?`,
        steps: [
          { tag: 'total', text: R`$C_{14}^3 = 364$ délégations` },
          { tag: 'aucune fille', text: R`3 garçons parmi 8 : $C_8^3 = 56$` },
          { tag: 'contraire', text: R`$364 - 56 = 308$` },
        ],
        result: { tag: 'résultat', text: R`$308$ délégations comptent au moins une fille` },
      },
      {
        kind: 'historique',
        titre: 'Une formule plus ancienne qu’on ne croit',
        text: R`On attribue parfois la formule des combinaisons à **Pierre de Fermat**. Elle est en fait bien plus ancienne. En Inde, Bhāskara la décrit déjà vers 1150. En 1321, **Levi ben Gershon** démontre les formules des permutations, des arrangements et des combinaisons. En France, **Pierre Hérigone** l'écrit en 1634. Ce qui est nouveau en 1654, c'est l'usage qu'en font **Blaise Pascal** et Fermat. Dans leurs lettres, ils s'en servent pour calculer des probabilités.`,
        image: {
          src: '/images/historique/fermat.jpg',
          alt: 'Portrait de Pierre de Fermat',
          caption: 'Pierre de Fermat (né en 1601 ou en 1607, mort en 1665), portrait anonyme du 17e siècle.',
        },
      },
      {
        kind: 'application',
        titre: 'Le calendrier d’un championnat',
        text: R`Dans un championnat de 16 clubs, chaque club rencontre chaque autre club. Si chaque paire de clubs joue une fois, on compte des paires sans ordre : $C_{16}^2 = 120$ matchs. Mais on joue souvent deux fois, une fois dans chaque stade. Recevoir ou se déplacer change le match : l'ordre compte. On a alors $A_{16}^2 = 16 \cdot 15 = 240$ matchs. Les organisateurs partent de ce nombre pour remplir les week-ends de la saison.`,
        domaines: ['Sport', 'Organisation'],
      },
      {
        kind: 'entrainement',
        title: 'Au moins un : le complément',
        generatorId: '64gen74',
        description: ['Compte « au moins un » en retirant du total les groupements qui n’en ont aucun.'],
        chantier: '6e-4h',
        whereLabel: OU,
      },
      {
        kind: 'entrainement',
        title: 'Sélections avec contraintes',
        generatorId: '64gen75',
        description: ['Choisis des cartes, des élèves ou des invités quand certains éléments sont imposés ou interdits.'],
        chantier: '6e-4h',
        whereLabel: OU,
      },
    ],
  },
]
