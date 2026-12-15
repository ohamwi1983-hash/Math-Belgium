import type { ChapterContent } from '../../types'
import { sectionsCompter } from './combinatoire/partie-compter'
import { sectionsChoisir } from './combinatoire/partie-choisir'
import { sectionsPascal } from './combinatoire/partie-pascal'
import { lexiqueCombinatoire } from '../../lexiques/6e-4h/combinatoire'

const R = String.raw

/**
 * 6e (4h) — Analyse combinatoire (manuel 4h, chapitre 6 : introduction p. 195, explorations 1–5 p. 196–197, synthèses
 * 1–5 p. 198–203, exercices 1–30 p. 204–214). Décision du professeur (14/12/2026) : « c'est l'équivalent du chapitre de
 * 6e math 6h ». On part de `6e-6h/analyse-combinatoire` (inchangé) et on garde ce que fait le manuel 4h, dans SON ordre
 * et avec SES notations (Aₙᵖ, Bₙᵖ, Pₚ, Q, Cₙᵖ, n!). Retirés : combinaisons avec répétition, binôme comme théorème, terme
 * indépendant, valeur approchée, lois de probabilité nommées, séquence ⁄ composition, inclusion-exclusion comme formule,
 * groupes non nommés, chemins dans un quadrillage, équations combinatoires, permutations circulaires comme formule.
 * 8 points en 3 parties : « Compter avec méthode » 1–5 (synthèses 1 à 4), « Choisir l'outil » 6–7 (synthèse 5, retour
 * aux probabilités), « Pour aller plus loin » 8 (complément : ex. 29–30, triangle de Pascal, planche de Galton).
 * SLUG `combinatoire` (et non `analyse-combinatoire`, pris par la 6e (6h)) : plusieurs registres du site cherchent un
 * chapitre par son slug SEUL (`evaluationLocal.ts`, panneau des évaluations, banques « Formule », énoncés) ; deux
 * chapitres de même slug s'y écraseraient. Le titre reste « Analyse combinatoire ».
 * En français simple : déclaré dans `scripts/lisibilite/chapitres-francais-simple.json`, mots du cours dans
 * `src/content/lexiques/6e-4h/combinatoire.ts`. Historique : `.claude/rules/content-history.md`, « 6e (4h), Chapitre 6 ».
 */
export const combinatoire: ChapterContent = {
  level: '6e (4h)',
  levelSlug: '6e-4h',
  chapterNumber: 6,
  title: 'Analyse combinatoire',
  slug: 'combinatoire',
  lede:
    'Combien de codes, de mots, d’équipes ou de mains de cartes peux-tu former, sans tout écrire ? Ce chapitre te donne les ' +
    'outils pour compter : les petites cases, les **arrangements**, les **permutations** et les **combinaisons**. Tu les ' +
    'utilises ensuite pour calculer des probabilités.',
  intro: {
    title: 'Avant de commencer : compter sans tout écrire',
    blocks: [
      {
        kind: 'para',
        text: R`Pour calculer une probabilité, il faut souvent compter : les cas possibles, puis les cas favorables (voir le chapitre « Probabilité »). Un arbre, un diagramme ou un tableau aident. Mais ils deviennent vite trop grands.`,
      },
      {
        kind: 'para',
        text: R`L'**analyse combinatoire** est la partie des mathématiques qui compte sans tout écrire. Elle regarde ce que les groupements ont en commun : un ordre ou pas, des répétitions ou pas.`,
      },
      {
        kind: 'para',
        text: R`Le chapitre suit ce chemin. D'abord compter avec méthode : les petites cases, puis les arrangements, les permutations et les combinaisons (points [[#groupements..#combinaisons]]). Ensuite choisir la bonne formule et revenir aux probabilités (points [[#reconnaitre-groupement,#probabilites]]). Enfin, un complément sur le triangle de Pascal (point [[#triangle-pascal]]).`,
      },
      {
        kind: 'rappel',
        label: 'Ce que tu sais déjà',
        items: [
          R`Quand toutes les issues ont la même chance, la probabilité d'un événement est le nombre de cas favorables divisé par le nombre de cas possibles.`,
          R`Un arbre montre tous les résultats d'une expérience faite en plusieurs étapes.`,
        ],
      },
    ],
  },

  sections: [...sectionsCompter, ...sectionsChoisir, ...sectionsPascal],

  formulaire: {
    groups: [
      {
        title: 'Compter avec les petites cases',
        formulas: [
          { text: R`une case par élément choisi, on multiplie`, condition: 'choix faits l’un et l’autre' },
          { text: R`on additionne les cas séparés`, condition: 'l’un ou l’autre' },
          { text: R`au moins un = total − aucun`, condition: 'passer par le contraire' },
        ],
      },
      {
        title: 'Arrangements et permutations (l’ordre compte)',
        formulas: [
          { text: R`$A_n^p = n(n-1)\cdots(n-p+1)$ $= \dfrac{n!}{(n-p)!}$`, condition: 'sans répétition, une partie' },
          { text: R`$B_n^p = n^p$`, condition: 'avec répétitions' },
          { text: R`$P_n = n!$`, condition: 'tous les éléments, sans répétition' },
          { text: R`$Q_n^{n_1,n_2,\ldots,n_p} = \dfrac{n!}{n_1!\,n_2!\cdots n_p!}$`, condition: 'tous les éléments, avec répétitions' },
          { text: R`$n! = n \cdot (n-1) \cdots 2 \cdot 1$ et $0! = 1$` },
        ],
      },
      {
        title: 'Combinaisons (l’ordre ne compte pas)',
        formulas: [
          { text: R`$C_n^p = \dfrac{A_n^p}{P_p} = \dfrac{n!}{p!\,(n-p)!}$`, condition: R`$p \leq n$` },
          { text: R`$C_n^0 = C_n^n = 1$ et $C_n^p = C_n^{n-p}$` },
          { text: R`$C_n^p = C_{n-1}^{p-1} + C_{n-1}^p$`, condition: 'relation de Pascal' },
        ],
      },
      {
        title: 'Probabilités',
        formulas: [
          { text: R`$P(A) = \dfrac{\text{cas favorables}}{\text{cas possibles}}$`, condition: 'issues de même chance' },
          { text: R`$P(\text{au moins un}) = 1 - P(\text{aucun})$` },
        ],
      },
    ],
  },

  recap: {
    items: [
      R`**Dénombrer** : compter les groupements sans les écrire. Un groupement se décrit par trois questions : tous les éléments ou une partie ? l'ordre compte-t-il ? avec ou sans répétitions ?`,
      R`**Petites cases** : une case par élément choisi, le nombre de choix dans chaque case, on multiplie ; on commence par la case qui a une contrainte.`,
      R`**Arrangements** : $A_n^p = \dfrac{n!}{(n-p)!}$ sans répétition, $B_n^p = n^p$ avec répétitions.`,
      R`**Permutations** : $P_n = n!$ ; avec répétitions, $\dfrac{n!}{n_1!\,n_2!\cdots n_p!}$ ; une anagramme est un mot différent du mot de départ.`,
      R`**Combinaisons** : $C_n^p = \dfrac{A_n^p}{P_p} = \dfrac{n!}{p!\,(n-p)!}$ ; « au moins un » $=$ total $-$ aucun.`,
      R`**Probabilités** : $P(A) = \dfrac{\text{cas favorables}}{\text{cas possibles}}$, comptés avec le même groupement.`,
      R`**Triangle de Pascal** (complément) : $C_n^p = C_{n-1}^{p-1} + C_{n-1}^p$ ; la ligne $n$ donne les coefficients de $(a+b)^n$.`,
    ],
    checklist: {
      label: 'Je sais…',
      items: [
        R`décrire un groupement par les trois questions et choisir la formule ;`,
        R`utiliser le procédé des petites cases, en commençant par la case qui a une contrainte ;`,
        R`calculer $A_n^p$, $B_n^p$, $P_n$, $C_n^p$ et simplifier un quotient de factorielles ;`,
        R`compter les anagrammes d'un mot qui a des lettres répétées ;`,
        R`compter « au moins un » en passant par le contraire ;`,
        R`calculer une probabilité en dénombrant, avec ou sans remise.`,
      ],
    },
    forward: R`Les dénombrements de ce chapitre servent partout où l'on calcule des probabilités : jeux, contrôles de qualité, codes et mots de passe.`,
    entrainement: {
      kind: 'entrainement',
      title: 'Quiz vrai/faux : réviser tout le chapitre',
      generatorId: '64gen80',
      description: [
        'Choisis un thème et teste-toi sur tout le chapitre : des affirmations déjà écrites, une seule tentative par ' +
          'question. La justification est toujours montrée.',
      ],
      chantier: '6e-4h',
      whereLabel: '6e (4h) → « 6. Analyse combinatoire »',
    },
  },

  lexique: lexiqueCombinatoire,
}
