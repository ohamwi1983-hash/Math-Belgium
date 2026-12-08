import type { ChapterContent } from '../../types'
import { sectionsFormules, recapItemsFormules, formulaireGroupesFormules } from './equations-inequations-trigonometriques/partie-formules'
import { sectionsEquations, recapItemsEquations, formulaireGroupesEquations } from './equations-inequations-trigonometriques/partie-equations'
import { sectionsInequations, recapItemsInequations, formulaireGroupesInequations } from './equations-inequations-trigonometriques/partie-inequations'
import { lexiqueEquationsInequationsTrigonometriques } from '../../lexiques/5e-6h/equations-inequations-trigonometriques'

const R = String.raw

/**
 * 5e (6h) — Équations et inéquations trigonométriques (manuel du professeur, chapitre « Équations et inéquations
 * trigonométriques », p. 286–309). Décisions du professeur (08/12/2026) : slug `equations-inequations-trigonometriques`,
 * placé après « Statistique à deux variables » ; huit points en trois parties — « Formules trigonométriques » (1–3),
 * « Résoudre des équations » (4–6), « Inéquations et extremums » (7–8) —, une partie par fichier
 * (`equations-inequations-trigonometriques/partie-*.ts`). Les points 4, 5, 7 (seconde moitié) et 8 reprennent les textes
 * de la 5e (4h) « Trigonométrie » (équations, inéquation f(t) ≥ y₀, extremums), que le chapitre « Fonctions
 * trigonométriques » de la 5e (6h) avait laissés de côté. Démonstrations complètes et repliables. Générateurs 56gen119–
 * 56gen125 ; ateliers de la 4h repris et deux nouveaux (`formule-addition-widget`, `a-cos-b-sin-widget`). En français
 * simple : déclaré dans `scripts/lisibilite/chapitres-francais-simple.json`, mots du cours dans
 * `src/content/lexiques/5e-6h/equations-inequations-trigonometriques.ts`. Calculatrice : Casio Graph Math+ (mode Radian).
 * Historique : `.claude/rules/content-history.md`, « 5e (6h) — Équations et inéquations trigonométriques ».
 */
export const equationsInequationsTrigonometriques: ChapterContent = {
  level: '5e (6h)',
  levelSlug: '5e-6h',
  chapterNumber: 7,
  title: 'Équations et inéquations trigonométriques',
  slug: 'equations-inequations-trigonometriques',
  lede:
    'Le sinus d’une somme n’est pas la somme des sinus. ' +
    'Tu établis les formules d’addition, de l’angle double, de Carnot et de Simpson, avec leurs démonstrations. ' +
    'Ces formules servent ensuite à résoudre des équations. ' +
    'Tu rencontres des produits nuls, des équations du second degré, des équations homogènes et a cos x + b sin x = c. ' +
    'Enfin, tu résous des inéquations sur le cercle et tu cherches les extremums d’une sinusoïde.',
  intro: {
    title: 'Avant de commencer : des formules pour résoudre',
    blocks: [
      {
        kind: 'para',
        text: R`La trigonométrie sert dans beaucoup de domaines : les ondes, les sons, les machines, l'astronomie. Un problème mène souvent à une équation trigonométrique. C'est une équation où l'inconnue est dans un sinus, un cosinus ou une tangente.`,
      },
      {
        kind: 'para',
        text: R`Tu sais déjà lire $\sin x$ et $\cos x$ sur le cercle trigonométrique ([[5e-6h/fonctions-trigonometriques]]). Mais que faire de $\sin 2x + \sin x = 0$ ? Ou de $2{,}5\sin\alpha + 1{,}5\cos\alpha = 2{,}2$ ? Il faut d'abord des formules qui relient les nombres trigonométriques entre eux.`,
      },
      {
        kind: 'para',
        text: R`La première partie établit ces formules, avec leurs démonstrations. La deuxième partie s'en sert pour résoudre des équations. La troisième résout des inéquations et cherche les maximums et les minimums d'une sinusoïde.`,
      },
    ],
  },
  sections: [...sectionsFormules, ...sectionsEquations, ...sectionsInequations],
  formulaire: {
    groups: [...formulaireGroupesFormules, ...formulaireGroupesEquations, ...formulaireGroupesInequations],
  },
  recap: {
    items: [...recapItemsFormules, ...recapItemsEquations, ...recapItemsInequations],
    checklist: {
      label: 'Astuce — avant de rendre ta copie',
      items: [
        R`Ai-je vérifié qu'un nombre $c$ hors de $[-1\,;1]$ ne donne aucune solution pour $\sin x = c$ ou $\cos x = c$ ?`,
        R`En revenant de $u = ax + b$ à $x$, ai-je divisé **tout** par $a$, le terme $2k\pi$ compris ?`,
        R`Avec une tangente, ai-je vérifié que chaque argument est différent de $\dfrac{\pi}{2} + k\pi$ ?`,
        R`Avant de diviser par $\cos x$, ai-je vérifié que $\cos x = 0$ ne donne pas de solution ?`,
        R`Pour une inéquation, ai-je écrit les bornes de l'arc dans le sens positif, la seconde plus grande que la première ?`,
      ],
    },
    forward: R`Les formules de Carnot servent en 6e, pour calculer des intégrales comme celle de $\sin^2 x$ ([[6e-6h/primitives-integrales]]). Les formules d'addition reviennent avec les nombres complexes ([[6e-6h/nombres-complexes]]).`,
  },
  lexique: lexiqueEquationsInequationsTrigonometriques,
}
