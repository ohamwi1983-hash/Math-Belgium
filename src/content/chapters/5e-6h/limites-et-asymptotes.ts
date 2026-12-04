import type { ChapterContent } from '../../types'
import { sectionsOperations, recapItemsOperations, formulaireGroupesOperations } from './limites-et-asymptotes/partie-operations'
import { sectionsDecouvrir, recapItemsDecouvrir, formulaireGroupesDecouvrir } from './limites-et-asymptotes/partie-decouvrir'
import { sectionsDefinir, recapItemsDefinir, formulaireGroupesDefinir } from './limites-et-asymptotes/partie-definir'
import { sectionsCalculer, recapItemsCalculer, formulaireGroupesCalculer } from './limites-et-asymptotes/partie-calculer'
import { sectionsAsymptotes, recapItemsAsymptotes, formulaireGroupesAsymptotes } from './limites-et-asymptotes/partie-asymptotes'
import { lexiqueLimitesEtAsymptotes } from '../../lexiques/5e-6h/limites-et-asymptotes'

/**
 * 5e (6h), chapitre 3 — Limites et asymptotes (manuel du professeur, chapitre « Limites et asymptotes », p. 102–179).
 * Décisions du professeur (04/12/2026) : se calquer sur le chapitre 5e (4h) « Limites et asymptotes » (contenu en
 * français simple et générateurs) et y ajouter ce que le manuel 6h couvre en plus ; partie A « Opérations et
 * composition » reprise du chapitre 5e (4h) « Fonctions : rappels et compléments » (+ opérations sur les fonctions) ;
 * partie formelle (adhérence, ε–δ, unicité, sandwich) COMPLÈTE, EN DOUCEUR ; continuité HORS de ce chapitre.
 * Slug `limites-et-asymptotes` (et non `limites-asymptotes`, déjà pris par la 5e (4h) : les slugs de chapitre sont
 * uniques sur tout le site — `lib/questionsFormules/index.ts`, `evaluationPayload.ts`, `generateursPilote.ts`,
 * `banquesVraiFaux.ts` sont indexés par slug seul).
 * Les 15 points vivent dans cinq fichiers (un par partie) pour que plusieurs chantiers les écrivent en parallèle.
 * Squelette du coordinateur (chantier C56L) ; plan des chantiers : `.claude/rules/content-history.md`. Pas encore en
 * français simple déclaré (`scripts/lisibilite/chapitres-francais-simple.json`) : le chantier de rédaction final le
 * fera, avec le lexique `src/content/lexiques/5e-6h/limites-et-asymptotes.ts`. Calculatrice : Casio Graph Math+.
 */
export const limitesEtAsymptotes: ChapterContent = {
  level: '5e (6h)',
  levelSlug: '5e-6h',
  chapterNumber: 3,
  title: 'Limites et asymptotes',
  slug: 'limites-et-asymptotes',
  lede:
    "Une **limite** décrit ce que fait une fonction quand $x$ se rapproche d'un nombre, ou part vers $+\\infty$ ou $-\\infty$. " +
    'On commence par revoir le domaine, les opérations sur les fonctions et la composition. ' +
    'Ensuite, tu découvres la limite avec des suites et des tableaux de valeurs, puis tu la définis avec précision. ' +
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
        'Pour une asymptote verticale : ai-je bien vérifié que le numérateur ne s\'annule **pas** au même point ? Sinon, c\'est un point vide, pas une asymptote.',
        // ⟨à rédiger (R) : une question sur les racines carrées (« en −∞, ai-je écrit √(x²) = −x ? ai-je cherché +∞ et −∞
        //   séparément ? ») et une sur le domaine d'une composée (« x ∈ dom g et g(x) ∈ dom f ? »).⟩
      ],
    },
    // ⟨à rédiger (R) : `forward` définitif — la continuité (« dans un autre chapitre de 5e », sans lien tant qu'il
    //   n'existe pas), puis les dérivées ; lien nommé quand ces chapitres de 5e (6h) existeront. Texte provisoire :⟩
    forward:
      'Ces limites servent ensuite à étudier la **continuité** d\'une fonction, puis ses **dérivées** : ' +
      'la vitesse à laquelle une fonction change, à un instant précis.',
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
  // Lexique : copie filtrée des lexiques 4h « Limites et asymptotes » et « Fonctions : rappels et compléments »
  // (étapes remappées) — à compléter par le chantier de rédaction final.
  lexique: lexiqueLimitesEtAsymptotes,
}
