import type { ChapterContent } from '../../types'
import { sectionsPoint, recapItemsPoint, formulaireGroupesPoint } from './continuite/partie-point'
import { sectionsIntervalle, recapItemsIntervalle, formulaireGroupesIntervalle } from './continuite/partie-intervalle'
import { lexiqueContinuite } from '../../lexiques/5e-6h/continuite'

const R = String.raw

/**
 * 5e (6h) — Continuité (manuel du professeur, chapitre « Continuité », p. 180–193).
 * Décisions du professeur (06/12/2026) : slug `continuite`, placé après « Limites et asymptotes » ; cinq points, un
 * par synthèse du manuel (continuité en un réel, critère ε–δ, continuité sur un intervalle, partie entière, valeurs
 * intermédiaires et Bolzano) ; partie formelle complète, en douceur ; générateurs 56gen75–56gen81 (cartes aux points
 * 1, 2, 4, 5 et quiz 56gen81 dans la synthèse) ; trois ateliers (`recoller-morceaux-widget`, `partie-entiere-widget`,
 * `dichotomie-bolzano-widget`). Les points vivent dans deux fichiers, un par partie (`continuite/partie-*.ts`).
 * Définition de la limite : définition B de « Limites et asymptotes ». En français simple : déclaré dans
 * `scripts/lisibilite/chapitres-francais-simple.json`, mots du cours dans `src/content/lexiques/5e-6h/continuite.ts`.
 * Calculatrice : Casio Graph Math+. Historique : `.claude/rules/content-history.md`, « 5e (6h), Chapitre 4 — Continuité ».
 */
export const continuite: ChapterContent = {
  level: '5e (6h)',
  levelSlug: '5e-6h',
  chapterNumber: 4,
  title: 'Continuité',
  slug: 'continuite',
  lede:
    'Une fonction **continue** ne fait pas de saut : quand $x$ bouge un peu, $f(x)$ bouge un peu. ' +
    'Tu définis la continuité en un réel avec une limite, puis tu la démontres avec deux marges $\\varepsilon$ et $\\delta$. ' +
    'Tu étudies la continuité sur un intervalle et la fonction partie entière, qui fait des sauts. ' +
    'Enfin, le théorème des valeurs intermédiaires et celui de Bolzano prouvent qu\'une équation a une solution. ' +
    'La dichotomie permet ensuite d\'en calculer une valeur approchée.',
  intro: {
    title: 'Avant de commencer : une courbe sans saut',
    blocks: [
      {
        kind: 'para',
        text: R`Regarde la fonction $f(x) = 2x + 3$ si $x < 2$, et $f(x) = 4x - 5$ si $x \geq 2$. Elle est donnée par deux formules, une par morceau. Sa courbe fait un saut en $x = 2$.`,
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: (x) => 2 * x + 3, tone: 'accent', xMin: -3, xMax: 2 },
            { fn: (x) => 4 * x - 5, tone: 'accent', xMin: 2, xMax: 4.2 },
          ],
          xMin: -3,
          xMax: 5,
          xTicks: [-2, -1, 1, 2, 3, 4],
          yTicks: [3, 7, 10],
          fixedYRange: { min: -3.5, max: 12 },
          grid: true,
          points: [
            { x: 2, y: 7, label: '(2 ; 7)', tone: 'accent', style: 'open', labelPos: 'left' },
            { x: 2, y: 3, label: '(2 ; 3)', tone: 'accent', labelPos: 'right' },
          ],
          xAxisLabel: 'x',
          yAxisLabel: 'y',
          caption: R`Juste avant $2$, les images s'approchent de $7$. Mais $f(2) = 4 \cdot 2 - 5 = 3$ : la courbe saute de $7$ à $3$`,
        },
      },
      {
        kind: 'para',
        text: R`Près de $2$, une petite erreur sur $x$ peut donner une grosse erreur sur l'image. Prends $x = 1{,}999$ à la place de $2$ : on trouve $6{,}998$, très loin de $f(2) = 3$.`,
      },
      {
        kind: 'para',
        text: R`Pour une fonction **continue**, c'est l'inverse : une petite erreur sur $x$ donne une petite erreur sur l'image. On peut alors remplacer $f(a)$ par l'image d'une valeur approchée de $a$. C'est ce que fait une calculatrice.`,
      },
      {
        kind: 'para',
        text: R`Dans ce chapitre, tu définis la continuité en un réel et sur un intervalle. Tu découvres ensuite les théorèmes principaux sur les fonctions continues.`,
      },
    ],
  },
  sections: [...sectionsPoint, ...sectionsIntervalle],
  formulaire: {
    groups: [...formulaireGroupesPoint, ...formulaireGroupesIntervalle],
  },
  recap: {
    items: [...recapItemsPoint, ...recapItemsIntervalle],
    checklist: {
      label: 'Astuce — avant de rendre ta copie',
      items: [
        R`Pour la continuité en $a$ : ai-je vérifié que $a \in \mathrm{dom}\, f$, et comparé $f(a)$ avec la limite à gauche **et** la limite à droite ?`,
        R`Pour un paramètre : ai-je calculé $f(a)$ avec le bon morceau, celui qui contient $a$ ? Ai-je gardé toutes les solutions de l'équation ?`,
        R`Pour une partie entière négative : ai-je pris l'entier à gauche ? Par exemple, $E(-2{,}3) = -3$.`,
        R`Pour Bolzano : ai-je vérifié que $f$ est continue sur l'intervalle **fermé** $[a\,;b]$, et que $f(a) \cdot f(b) < 0$ ?`,
        R`Si $f(a) \cdot f(b) > 0$ : ai-je bien écrit qu'on ne peut rien affirmer, au lieu de « pas de zéro » ?`,
      ],
    },
    forward:
      R`La continuité sert ensuite aux **dérivées**, dans un autre chapitre de 5e. ` +
      R`Une fonction dérivable en $a$ est toujours continue en $a$, mais l'inverse est faux : $|x|$ est continue en $0$, sans y être dérivable.`,
    entrainement: {
      kind: 'entrainement',
      title: 'Vrai ou faux : continuité',
      generatorId: '56gen81',
      description: [
        'Affirmations sur la continuité en un réel, le critère ε–δ, la continuité sur un intervalle, la partie entière, les valeurs intermédiaires et Bolzano. ' +
          'Choisis un thème et réponds vrai ou faux. La justification est toujours affichée après ta réponse.',
      ],
      chantier: '5e-6h',
      whereLabel: '5e (6h) → « 81. Vrai ou faux : continuité »',
    },
  },
  lexique: lexiqueContinuite,
}
