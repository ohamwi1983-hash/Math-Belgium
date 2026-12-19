import type { ChapterContent } from '../../types'
import { sectionsOperations, recapItemsOperations, formulaireGroupesOperations } from './limites-et-asymptotes/partie-operations'
import { sectionsDecouvrir, recapItemsDecouvrir, formulaireGroupesDecouvrir } from './limites-et-asymptotes/partie-decouvrir'
import { sectionsDefinir, recapItemsDefinir, formulaireGroupesDefinir } from './limites-et-asymptotes/partie-definir'
import { sectionsCalculer, recapItemsCalculer, formulaireGroupesCalculer } from './limites-et-asymptotes/partie-calculer'
import { sectionsAsymptotes, recapItemsAsymptotes, formulaireGroupesAsymptotes } from './limites-et-asymptotes/partie-asymptotes'
import { lexiqueLimitesEtAsymptotes } from '../../lexiques/5e-6h/limites-et-asymptotes'

/**
 * 5e (6h) — Limites et asymptotes (manuel du professeur, chapitre « Limites et asymptotes », p. 102–179).
 * Décisions du professeur (04/12/2026) : se calquer sur le chapitre 5e (4h) « Limites et asymptotes » (contenu en
 * français simple et générateurs) et y ajouter ce que le manuel 6h couvre en plus ; partie « Opérations et
 * composition » reprise du chapitre 5e (4h) « Fonctions : rappels et compléments » (+ opérations sur les fonctions) ;
 * partie formelle (adhérence, ε–δ, unicité, sandwich) complète, en douceur ; asymptote oblique notée y = mx + p ;
 * continuité HORS de ce chapitre (un autre chapitre de 5e la traitera).
 * Slug `limites-et-asymptotes` (et non `limites-asymptotes`, déjà pris par la 5e (4h) : les slugs de chapitre sont
 * uniques sur tout le site — `lib/questionsFormules/index.ts`, `evaluationPayload.ts`, `generateursPilote.ts`,
 * `banquesVraiFaux.ts` sont indexés par slug seul).
 * Les 16 points vivent dans cinq fichiers, un par partie (`limites-et-asymptotes/partie-*.ts`).
 * En français simple : déclaré dans `scripts/lisibilite/chapitres-francais-simple.json`, mots du cours dans
 * `src/content/lexiques/5e-6h/limites-et-asymptotes.ts`. Calculatrice : Casio Graph Math+. Historique :
 * `.claude/rules/content-history.md`, section C56L.
 */
export const limitesEtAsymptotes: ChapterContent = {
  level: '5e (6h)',
  levelSlug: '5e-6h',
  chapterNumber: 4,
  title: 'Limites et asymptotes',
  slug: 'limites-et-asymptotes',
  lede:
    "Une **limite** décrit ce que fait une fonction quand $x$ se rapproche d'un nombre, ou part vers $+\\infty$ ou $-\\infty$. " +
    'On commence par revoir le domaine, les opérations sur les fonctions et la composition. ' +
    'Ensuite, tu découvres la limite avec des suites et des tableaux de valeurs. ' +
    'Puis tu la définis avec précision, avec deux marges $\\varepsilon$ et $\\delta$. ' +
    'Tu apprends à la **calculer**, même devant une forme indéterminée. ' +
    "Enfin, tu trouves les **asymptotes** d'une fonction et tu mènes son étude complète.",
  sections: [...sectionsOperations, ...sectionsDecouvrir, ...sectionsDefinir, ...sectionsCalculer, ...sectionsAsymptotes],
  formulaire: {
    groups: [
      ...formulaireGroupesOperations,
      ...formulaireGroupesDecouvrir,
      ...formulaireGroupesDefinir,
      ...formulaireGroupesCalculer,
      ...formulaireGroupesAsymptotes,
    ],
  },
  recap: {
    items: [...recapItemsOperations, ...recapItemsDecouvrir, ...recapItemsDefinir, ...recapItemsCalculer, ...recapItemsAsymptotes],
    checklist: {
      label: 'Astuce — avant de rendre ta copie',
      items: [
        'Ai-je bien identifié la forme (déterminée ou indéterminée, et laquelle) avant de me lancer dans le calcul ?',
        'Pour une asymptote oblique : ai-je bien vérifié $\\deg(N)=\\deg(D)+1$, et exclu le reste de ' +
          'l\'équation finale ?',
        'Pour une lecture graphique : ai-je vérifié séparément le signe de **chaque** côté d\'une asymptote verticale ?',
        'Pour une asymptote verticale : ai-je calculé la limite en la valeur exclue, après simplification ? Finie : c\'est un point vide ; infinie : c\'est une asymptote verticale.',
        'Avec une racine carrée : ai-je cherché la limite en $+\\infty$ et en $-\\infty$ **séparément** ? ' +
          'En $-\\infty$, ai-je bien écrit $\\sqrt{x^2}=|x|=-x$ ?',
        'Pour le domaine d\'une composée $g \\circ f$ : ai-je vérifié les deux conditions, $x \\in \\operatorname{dom} f$ ' +
          'et $f(x) \\in \\operatorname{dom} g$ ?',
      ],
    },
    forward:
      'Ces limites servent ensuite à étudier la **continuité** d\'une fonction ([[5e-6h/continuite]]). ' +
      'La courbe d\'une fonction continue se trace sans lever le crayon. ' +
      'Elles servent aussi aux **dérivées**, qui mesurent la vitesse à laquelle une fonction change, à un instant précis.',
    entrainement: {
      kind: 'entrainement',
      title: 'Quiz vrai ou faux — tout le chapitre',
      generatorId: '56gen65',
      description: [
        'Affirmations sur les opérations et la composition, les limites, la définition avec ε et δ, le sandwich et les calculs de limites. ' +
          'Aussi : limites trigonométriques, asymptotes et fonctions irrationnelles. Choisis un thème et réponds vrai ou faux. ' +
          'La justification est toujours affichée après ta réponse.',
      ],
      chantier: '5e-6h',
      whereLabel: '5e (6h) → « 65. Limites et asymptotes — quiz vrai/faux »',
    },
  },
  lexique: lexiqueLimitesEtAsymptotes,
}
