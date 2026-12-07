import type { ChapterContent } from '../../types'
import { sectionsNombreDerive, recapItemsNombreDerive, formulaireGroupesNombreDerive } from './derivees-et-applications/partie-nombre-derive'
import { sectionsCalculer, recapItemsCalculer, formulaireGroupesCalculer } from './derivees-et-applications/partie-calculer'
import { sectionsEtudier, recapItemsEtudier, formulaireGroupesEtudier } from './derivees-et-applications/partie-etudier'
import { sectionsAppliquer, recapItemsAppliquer, formulaireGroupesAppliquer } from './derivees-et-applications/partie-appliquer'
import { lexiqueDeriveesEtApplications } from '../../lexiques/5e-6h/derivees-et-applications'

const R = String.raw

/**
 * 5e (6h) — Dérivées et applications (manuel du professeur, chapitre « Dérivées et applications », p. 194–254).
 * Décisions du professeur (06/12/2026) : placé après « Continuité » ; partir de la 5e (4h) « Dérivées et applications »
 * (texte en français simple, points, ateliers, générateurs recopiés en 56genN) + ce que le manuel 6h couvre en plus
 * (définition formelle et domaine de dérivabilité, √x, sin, cos, tan, xⁿ, exposants rationnels, dérivable ⇒ continue,
 * somme ⁄ produit ⁄ quotient démontrés, composée, points non dérivables, Lagrange et Rolle, concavité et f″, règle de
 * L'Hospital, approximation affine et Newton-Raphson, taux liés, modélisation, optimisation, paramètres) ; démonstrations
 * complètes, en douceur ; Lagrange et la composée admis comme le manuel.
 * Slug `derivees-et-applications` (et non `derivees-applications`, déjà pris par la 5e (4h) : les slugs de chapitre sont
 * uniques sur tout le site — `questionsFormules/index.ts`, `evaluationPayload.ts`, `generateursPilote.ts`,
 * `banquesVraiFaux.ts`… sont indexés par slug seul). Ids de sections tous différents de ceux de la 4h.
 * Les 16 points vivent dans quatre fichiers (un par partie) pour que plusieurs chantiers les écrivent en parallèle.
 * Squelette du coordinateur (chantier C56D, 06/12/2026) ; plan des chantiers : `scratchpad/c56-derivees/plan.md` et
 * `.claude/rules/content-history.md`. Lexique : `src/content/lexiques/5e-6h/derivees-et-applications.ts` (une liste
 * par partie). Calculatrice : Casio Graph Math+.
 */
export const deriveesEtApplications: ChapterContent = {
  level: '5e (6h)',
  levelSlug: '5e-6h',
  chapterNumber: 5,
  title: 'Dérivées et applications',
  slug: 'derivees-et-applications',
  lede:
    R`La **dérivée** d'une fonction en un point, c'est la pente exacte de sa courbe à cet endroit. ` +
    R`Elle se calcule avec une limite. ` +
    R`Tu pars de sa définition, puis tu apprends à calculer n'importe quelle dérivée avec des règles démontrées. ` +
    R`Ensuite, tu étudies une fonction : points non dérivables, théorème de Lagrange, variations, extremums et concavité. ` +
    R`Pour finir, la dérivée sert à calculer des limites, à approcher des nombres, à optimiser et à mesurer des vitesses.`,
  // ⟨à rédiger (R1, facultatif) : `intro` « Avant de commencer : un toboggan sans bosse » (manuel p. 194–195 : profil
  //   sans bosse ni creux anguleux, la pente en un seul point ; Newton et Leibniz au 17e siècle ; Lagrange, 1797, le mot
  //   « dérivée » et la notation f′(x)) — sinon, garder ces idées pour l'historique du point 3.⟩
  sections: [...sectionsNombreDerive, ...sectionsCalculer, ...sectionsEtudier, ...sectionsAppliquer],
  formulaire: {
    groups: [
      ...formulaireGroupesNombreDerive,
      ...formulaireGroupesCalculer,
      ...formulaireGroupesEtudier,
      ...formulaireGroupesAppliquer,
    ],
  },
  recap: {
    items: [...recapItemsNombreDerive, ...recapItemsCalculer, ...recapItemsEtudier, ...recapItemsAppliquer],
    checklist: {
      label: 'Astuce — avant de rendre ta copie',
      items: [
        'Ai-je vérifié que $f\'$ change bien de signe avant d\'appeler un point critique un extremum ?',
        'Pour un produit ou un quotient : ai-je utilisé la formule complète, jamais le produit/quotient des dérivées ?',
        'Sur un intervalle fermé : ai-je comparé les extremums locaux aux valeurs des deux bornes ?',
        'Ma tangente vérifie-t-elle les deux conditions (passe par le point **et** a la bonne pente) ?',
        'Pour un point remarquable, ai-je donné ses **deux** coordonnées, en valeurs exactes ?',
        'Dans un problème concret, ai-je rejeté les solutions sans sens (temps ou longueur négatifs) et donné l\'unité ?',
        // ⟨à rédiger (coordinateur, à la fusion) : une question sur la règle de L'Hospital (« ai-je vérifié que c'est
        //   bien une forme 0 ⁄ 0 ou ∞ ⁄ ∞ ? ») et une sur Lagrange ⁄ Rolle (« continue sur [a ; b] et dérivable sur ]a ; b[ ? »).⟩
      ],
    },
    // ⟨à revoir (coordinateur, à la fusion) : `forward` copié de la 4h.⟩
    forward:
      'En 6e, tu dériveras de nouvelles fonctions : les exponentielles $a^x$ et $e^x$, et les logarithmes. Tu utiliseras exactement les mêmes règles. Puis tu feras le chemin inverse : retrouver une fonction à partir de sa dérivée (les primitives). Cela permet de calculer des aires (les intégrales).',
    entrainement: {
      kind: 'entrainement',
      title: 'Vrai ou faux : dérivées et applications',
      generatorId: '56gen101',
      description: [
        'Vingt thèmes, dans l\'ordre des points du cours : nombre dérivé, tangentes, règles, composée, points non dérivables, Lagrange. ' +
          'Puis variations, concavité, étude complète, règle de L\'Hospital, Newton-Raphson et applications. ' +
          'Choisis un thème et réponds vrai ou faux. La justification s\'affiche toujours après ta réponse.',
      ],
      chantier: '5e-6h',
      whereLabel: '5e (6h) → « 101. Vrai ou faux : dérivées et applications »',
    },
  },
  lexique: lexiqueDeriveesEtApplications,
}
