import type { ChapterContent } from '../../types'
import { sectionsDroites, recapItemsDroites, formulaireGroupesDroites } from './geometrie-analytique-espace/partie-droites'
import { sectionsPlans, recapItemsPlans, formulaireGroupesPlans } from './geometrie-analytique-espace/partie-plans'
import { sectionsMatrices, recapItemsMatrices, formulaireGroupesMatrices } from './geometrie-analytique-espace/partie-matrices'
import { sectionsPositions, recapItemsPositions, formulaireGroupesPositions } from './geometrie-analytique-espace/partie-positions'
import { sectionsSystemes, recapItemsSystemes, formulaireGroupesSystemes } from './geometrie-analytique-espace/partie-systemes'
import { lexiqueGeometrieAnalytiqueEspace } from '../../lexiques/5e-6h/geometrie-analytique-espace'

const R = String.raw

/**
 * 5e (6h) — Géométrie analytique de l'espace (manuel du professeur, chapitre « Géométrie analytique de l'espace »,
 * p. 360–420). Décisions du professeur (14/12/2026) : slug `geometrie-analytique-espace`, placé en dernier dans la 5e (6h),
 * après « Géométrie vectorielle du plan et de l'espace » ; base = le chapitre 4e « Géométrie analytique plane » passé en
 * trois dimensions, plus ce que le manuel ajoute (équations de droites et de plans, vecteur normal, traces, matrices et
 * déterminants, systèmes : substitution, Gauss, Cramer, interprétation géométrique, discussion) ; démonstrations complètes,
 * en douceur, repliables. 20 points en cinq parties (un fichier par partie, `geometrie-analytique-espace/partie-*.ts`).
 * Générateurs 56gen153–56gen176 construits en parallèle par les chantiers GÉNÉRATEURS A et B (cartes posées avec des titres
 * PROVISOIRES, alignées à la fusion ; quiz 56gen176 dans la synthèse). Ateliers : `droite-espace-widget`,
 * `traces-plan-widget`, `distance-point-plan-widget`, `sarrus-widget`, `systeme-trois-plans-widget`. Figures 3D : moteur de
 * « Orthogonalité dans l'espace » (cavalière 30°) avec le repère de « Géométrie vectorielle ». En français simple : déclaré
 * dans `scripts/lisibilite/chapitres-francais-simple.json`, mots du cours dans
 * `src/content/lexiques/5e-6h/geometrie-analytique-espace.ts`. Historique : `.claude/rules/content-history.md`,
 * « 5e (6h) — Géométrie analytique de l'espace ».
 */
export const geometrieAnalytiqueEspace: ChapterContent = {
  level: '5e (6h)',
  levelSlug: '5e-6h',
  chapterNumber: 9,
  title: 'Géométrie analytique de l\'espace',
  slug: 'geometrie-analytique-espace',
  lede:
    'Les droites de la géométrie analytique plane passent dans l\'espace, et les plans arrivent. Une droite y a des ' +
    'équations paramétriques ou cartésiennes ; un plan a une équation $ax + by + cz = d$. Pour trouver des points ' +
    'communs, on résout des systèmes : par substitution, par la méthode de Gauss ou par les déterminants de Cramer.',
  intro: {
    title: 'Avant de commencer : des équations pour l\'espace',
    blocks: [
      {
        kind: 'para',
        text: R`En 4e, tu as décrit les droites du plan par des équations ([[4e/geometrie-analytique-plane]]). Un dessin devenait un calcul. Ce chapitre fait la même chose dans l'espace, avec trois coordonnées.`,
      },
      {
        kind: 'para',
        text: R`Une droite de l'espace s'écrit encore avec un point et un vecteur directeur. Une nouveauté : les **plans** ont aussi une équation, de la forme $ax + by + cz = d$. Une droite devient l'intersection de deux plans.`,
      },
      {
        kind: 'para',
        text: R`Chercher des points communs à des droites et à des plans, c'est résoudre des **systèmes d'équations**. Tu apprendras deux outils : la méthode de Gauss, qui range les calculs dans un tableau, et les **déterminants**, qui donnent directement la solution.`,
      },
      {
        kind: 'historique',
        titre: 'Des courbes planes aux plans de l\'espace',
        text: R`Au 17e siècle, Descartes et Fermat décrivent des courbes du plan par des équations. Les droites et les plans de l'espace attendent plus d'un siècle. Lagrange (1736-1813) écrit leurs équations avec trois coordonnées. Monge (1746-1818) décrit de nombreuses surfaces et résout des problèmes d'espace par le calcul. Aujourd'hui, un scanner médical découpe le corps en tranches : chaque image est une coupe par un plan.`,
      },
      {
        kind: 'rappel',
        label: 'Ce que tu sais déjà',
        items: [
          R`Droites et plans de l'espace, positions relatives, point de percée : [[4e/geometrie-dans-espace]].`,
          R`Repère de l'espace, composantes, vecteurs colinéaires et coplanaires, produit scalaire : [[5e-6h/geometrie-vectorielle]].`,
          R`Droite perpendiculaire à un plan, perpendiculaire commune, distances : [[5e-6h/orthogonalite-espace]]. Ce chapitre peut aussi se lire avant : il le dit quand il s'en sert.`,
        ],
      },
    ],
  },
  sections: [...sectionsDroites, ...sectionsPlans, ...sectionsMatrices, ...sectionsPositions, ...sectionsSystemes],
  formulaire: {
    groups: [...formulaireGroupesDroites, ...formulaireGroupesPlans, ...formulaireGroupesMatrices, ...formulaireGroupesPositions, ...formulaireGroupesSystemes],
  },
  recap: {
    items: [...recapItemsDroites, ...recapItemsPlans, ...recapItemsMatrices, ...recapItemsPositions, ...recapItemsSystemes],
    checklist: {
      label: 'Astuce — avant de rendre ta copie',
      items: [
        R`Pour une droite : un point **et** un vecteur directeur non nul ; pour un plan : un point et deux vecteurs non colinéaires.`,
        R`Ai-je contrôlé mon équation de plan avec les points donnés ?`,
        R`$(a\,;b\,;c)$ dans $ax + by + cz = d$ est **normal** au plan, pas directeur.`,
        R`Pour tester un point sur une droite : le **même** $\lambda$ pour les trois coordonnées.`,
        R`Ai-je calculé $\det A$ avant d'appliquer la règle de Cramer ?`,
        R`Dans une discussion, ai-je étudié à part les valeurs du paramètre qui annulent un dénominateur ?`,
      ],
    },
    forward:
      R`En 6e, les coniques ([[6e-6h/coniques]]) reprennent ces équations. Les systèmes linéaires reviennent partout : en physique, en économie, en informatique graphique.`,
    entrainement: {
      kind: 'entrainement',
      title: 'Vrai ou faux : géométrie analytique de l\'espace',
      generatorId: '56gen176',
      description: [
        'Affirmations sur les équations de droites et de plans, le vecteur normal, les déterminants et leurs propriétés, les systèmes (Gauss, Cramer) et leur interprétation géométrique. Choisis un thème et réponds vrai ou faux. La justification est toujours affichée après ta réponse.',
      ],
      chantier: '5e-6h',
      whereLabel: '5e (6h) → « 176. Vrai ou faux : géométrie analytique de l\'espace »',
    },
  },
  lexique: lexiqueGeometrieAnalytiqueEspace,
}
