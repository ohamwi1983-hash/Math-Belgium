import type { ChapterContent } from '../../types'
import { sectionsEvenements } from './probabilite/partie-evenements'
import { sectionsCalculer } from './probabilite/partie-calculer'
import { sectionsOutils } from './probabilite/partie-outils'
import { lexiqueProbabilite } from '../../lexiques/6e-4h/probabilite'

const R = String.raw

/**
 * 6e (4h) — Probabilité (manuel 4h, chapitre 5 : introduction p. 157, explorations 1–6 p. 158–162, synthèses 1–10
 * p. 163–174, exercices 1–38 p. 180–194 ; p. 175–179 non fournies). Décision du professeur (14/12/2026) : « c'est
 * l'équivalent du chapitre de 6e math 6h ». On part de `6e-6h/probabilites` (inchangé ; slug DIFFÉRENT : `probabilite`)
 * et on n'en garde que ce que fait le manuel 4h, dans son ordre et avec son vocabulaire (« catégorie d'épreuves » Ω,
 * probabilité a posteriori ⁄ a priori, « P(A si B) »). Retirés : dénombrement (factorielle, permutations, dérangements),
 * formule nommée pour retourner un conditionnement, loi des probabilités totales comme théorème, partition, vocabulaire
 * des tests (sensibilité…), épreuves répétées comptées par positions, écart relatif et seuils, Monty Hall. 8 points en
 * 3 parties (synthèses 1–10 ; la 7 et la 8, la 9 et la 10 regroupées). Démonstrations = celles du manuel : la formule de
 * la probabilité conditionnelle justifiée par le tableau et par l'arbre (synthèse 10). Imprécision du manuel corrigée :
 * « A impossible ⇒ P(A) = 0 » (pas « ⇔ » en général, voir `partie-calculer.ts`). Générateurs : 64gen57–67 (chantiers
 * GÉNÉRATEURS, cartes provisoires). En français simple : déclaré dans `scripts/lisibilite/chapitres-francais-simple.json`,
 * mots du cours dans `src/content/lexiques/6e-4h/`. Historique : `.claude/rules/content-history.md`, « 6e (4h), Chapitre 5 ».
 */
export const probabilite: ChapterContent = {
  level: '6e (4h)',
  levelSlug: '6e-4h',
  chapterNumber: 3,
  title: 'Probabilité',
  slug: 'probabilite',
  lede:
    'Lancer un dé, tirer une carte, interroger un élève au hasard : on ne sait pas ce qui va sortir. Mais on peut ' +
    'mesurer la chance qu\'un événement se réalise. Ce nombre, la **probabilité**, se découvre par l\'expérience ou se ' +
    'calcule. Arbres, diagrammes de Venn et tableaux aident à le trouver.',
  intro: {
    title: 'Avant de commencer : du hasard aux nombres',
    blocks: [
      {
        kind: 'para',
        text: R`Au 17e siècle, des joueurs de dés se posent des questions : quel pari est le meilleur ? Comment partager la mise d'une partie arrêtée ? Les réponses de Pascal et de Fermat lancent le calcul des probabilités.`,
      },
      {
        kind: 'para',
        text: R`La probabilité d'un événement se présente sous deux formes. Elle peut venir de très nombreuses expériences : c'est la valeur où se stabilise une fréquence. Elle peut aussi se déduire d'une symétrie, comme celle d'un dé bien équilibré.`,
      },
      {
        kind: 'para',
        text: R`Le chapitre suit ce chemin. D'abord le vocabulaire : expériences et événements (points [[#experience-aleatoire,#operations-evenements]]). Puis le calcul d'une probabilité (points [[#frequence-probabilite..#equiprobabilite]]). Enfin les outils : arbres, diagrammes de Venn, tableaux, et la probabilité conditionnelle (points [[#arbre-pondere..#probabilite-conditionnelle]]).`,
      },
      {
        kind: 'rappel',
        label: 'Ce que tu sais déjà',
        items: [
          R`L'effectif, la fréquence et les fréquences cumulées d'une série statistique : [[4e/statistique-descriptive#frequences]].`,
          R`Le symbole $\cup$, qui réunit deux intervalles : [[4e/equations-inequations-second-degre#inequation-second-degre]].`,
        ],
      },
    ],
  },

  sections: [...sectionsEvenements, ...sectionsCalculer, ...sectionsOutils],

  formulaire: {
    groups: [
      {
        title: 'Événements',
        formulas: [
          { text: R`$\Omega$`, condition: 'catégorie d’épreuves : tous les résultats possibles' },
          { text: R`$A \text{ ou } B = A \cup B$ ; $A \text{ et } B = A \cap B$` },
          { text: R`$A \cap B = \emptyset$`, condition: R`$A$ et $B$ incompatibles` },
        ],
      },
      {
        title: 'Propriétés',
        formulas: [
          { text: R`$0 \leq P(A) \leq 1$` },
          { text: R`$P(\emptyset) = 0$ et $P(\Omega) = 1$` },
          { text: R`$P(\overline{A}) = 1 - P(A)$` },
          { text: R`$P(A \cup B) = P(A) + P(B)$ $- P(A \cap B)$` },
          { text: R`$P(A \cup B) = P(A) + P(B)$`, condition: R`$A$, $B$ incompatibles` },
          { text: R`$P(A \cap B) = P(A) \times P(B)$`, condition: R`$A$, $B$ indépendants` },
        ],
      },
      {
        title: 'Équiprobabilité',
        formulas: [
          { text: R`$P(A) = \dfrac{\text{nombre de cas favorables}}{\text{nombre de cas possibles}}$`, condition: 'résultats équiprobables' },
          { text: R`$P = \dfrac{\text{aire favorable}}{\text{aire totale}}$`, condition: 'point au hasard dans une figure' },
        ],
      },
      {
        title: 'Arbre pondéré',
        formulas: [
          { text: 'un chemin : produit des probabilités de ses branches' },
          { text: 'un événement : somme des probabilités de ses chemins' },
          { text: R`$P(A \cap B) = P(A) \cdot P(B|A)$`, condition: 'un chemin de deux branches' },
        ],
      },
      {
        title: 'Probabilité conditionnelle',
        formulas: [
          { text: R`$P(B|A) = \dfrac{P(A \cap B)}{P(A)}$`, condition: R`$P(A) \neq 0$ ; notée aussi $P(B \text{ si } A)$` },
          { text: R`$P(E|F) = P(E)$`, condition: R`$E$, $F$ indépendants` },
        ],
      },
    ],
  },

  recap: {
    items: [
      R`**Expérience aléatoire** : on la répète dans les mêmes conditions, on connaît tous ses résultats, le hasard choisit. **Catégorie d'épreuves** $\Omega$ : l'ensemble des résultats. **Événement** : une partie de $\Omega$ ; contraire $\overline{A}$.`,
      R`**Ou** : $A \cup B$ ; **et** : $A \cap B$. **Incompatibles** : $A \cap B = \emptyset$. **Indépendants** : l'un ne change pas la probabilité de l'autre.`,
      R`**Probabilité a posteriori** : la valeur où se stabilise la fréquence. **Probabilité a priori** : connue sans expérience, comme $\dfrac{1}{6}$ pour un dé équilibré.`,
      R`**Propriétés** : $0 \leq P(A) \leq 1$ ; $P(\overline{A}) = 1 - P(A)$ ; $P(A \cup B) = P(A) + P(B)$ $- P(A \cap B)$ ; $P(A \cap B) = P(A) \times P(B)$ si $A$, $B$ indépendants.`,
      R`**Équiprobabilité** : $P(A) = \dfrac{\text{cas favorables}}{\text{cas possibles}}$, seulement si les résultats sont équiprobables.`,
      R`**Arbre pondéré** : on multiplie le long d'un chemin, on additionne les chemins. **Venn** et **tableau à double entrée** : on remplit, puis on compte.`,
      R`**Probabilité conditionnelle** : $P(B|A) = \dfrac{P(A \cap B)}{P(A)}$, notée aussi $P(B \text{ si } A)$ ; $E$, $F$ indépendants quand $P(E|F) = P(E)$.`,
    ],
    checklist: {
      label: 'Je sais…',
      items: [
        R`décrire une expérience aléatoire, sa catégorie d'épreuves $\Omega$ et un événement par un ensemble ;`,
        R`écrire « $A$ ou $B$ », « $A$ et $B$ » et le contraire $\overline{A}$ ;`,
        R`reconnaître des événements incompatibles ou indépendants ;`,
        R`estimer une probabilité par une fréquence et la comparer à une probabilité a priori ;`,
        R`utiliser $P(\overline{A}) = 1 - P(A)$, la formule de $P(A \cup B)$ et la loi du produit ;`,
        R`calculer « cas favorables sur cas possibles » après avoir vérifié l'équiprobabilité ;`,
        R`construire et lire un arbre pondéré, avec ou sans remise ;`,
        R`remplir un diagramme de Venn et un tableau à double entrée ;`,
        R`calculer une probabilité conditionnelle avec un tableau, la formule ou un arbre.`,
      ],
    },
    forward: R`Les fréquences de la statistique ([[4e/statistique-descriptive#frequences]]) sont le point de départ de ce chapitre. Une probabilité, c'est la fréquence qu'on attendrait sur un très grand nombre d'expériences.`,
    entrainement: {
      kind: 'entrainement',
      title: 'Quiz vrai/faux : réviser tout le chapitre',
      generatorId: '64gen67',
      description: [
        'Choisis un thème et teste-toi sur tout le chapitre : des affirmations déjà écrites, une seule tentative par ' +
          'question. La justification est toujours montrée.',
      ],
      chantier: '6e-4h',
      whereLabel: '6e (4h) → « 5. Probabilité »',
    },
  },

  lexique: lexiqueProbabilite,
}
