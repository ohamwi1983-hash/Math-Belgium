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
 * complètes, en douceur ; Lagrange et la composée admis comme le manuel ; (sin x)′ et (cos x)′ admis (lus sur les
 * graphiques) ; a^(m⁄n) défini pour a > 0 seulement ; asymptote oblique notée y = mx + p.
 * Slug `derivees-et-applications` (et non `derivees-applications`, déjà pris par la 5e (4h) : les slugs de chapitre sont
 * uniques sur tout le site — `questionsFormules/index.ts`, `evaluationPayload.ts`, `generateursPilote.ts`,
 * `banquesVraiFaux.ts`… sont indexés par slug seul). Ids de sections tous différents de ceux de la 4h.
 * Les 16 points vivent dans quatre fichiers, un par partie (`derivees-et-applications/partie-*.ts`).
 * En français simple : déclaré dans `scripts/lisibilite/chapitres-francais-simple.json`, mots du cours dans
 * `src/content/lexiques/5e-6h/derivees-et-applications.ts`. Générateurs 56gen82–56gen108. Calculatrice : Casio Graph
 * Math+. Historique : `.claude/rules/content-history.md`, section C56D.
 */
export const deriveesEtApplications: ChapterContent = {
  level: '5e (6h)',
  levelSlug: '5e-6h',
  chapterNumber: 6,
  title: 'Dérivées et applications',
  slug: 'derivees-et-applications',
  lede:
    R`La **dérivée** d'une fonction en un point, c'est la pente exacte de sa courbe à cet endroit. ` +
    R`Elle se calcule avec une limite. ` +
    R`Tu pars de sa définition, puis tu apprends à calculer n'importe quelle dérivée avec des règles démontrées. ` +
    R`Ensuite, tu étudies une fonction : points non dérivables, théorème de Lagrange, variations, extremums et concavité. ` +
    R`Pour finir, la dérivée sert à calculer des limites, à approcher des nombres, à optimiser et à mesurer des vitesses.`,
  intro: {
    title: 'Avant de commencer : un toboggan sans bosse',
    blocks: [
      {
        kind: 'para',
        text: R`Pour la sécurité des enfants, un toboggan ne doit avoir ni bosse ni creux pointu. Au départ et à l'arrivée, sa pente doit être nulle : l'enfant entre et sort à l'horizontale.`,
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'curvePlot',
          curves: [{ fn: (x) => (x * x * x) / 16 - (3 * x * x) / 8 + 2, tone: 'accent', xMin: 0, xMax: 4 }],
          xMin: -0.5,
          xMax: 4.8,
          xTicks: [1, 2, 3, 4],
          yTicks: [1, 2],
          fixedYRange: { min: -0.5, max: 2.6 },
          grid: true,
          points: [
            { x: 0, y: 2, label: 'départ', tone: 'accent', labelPos: 'right' },
            { x: 4, y: 0, label: 'arrivée', tone: 'accent', labelPos: 'above' },
          ],
          xAxisLabel: 'x (m)',
          yAxisLabel: 'y (m)',
          caption: R`Le profil d'un toboggan de $2$ m de haut et de $4$ m de long : $f(x) = \dfrac{x^3}{16} - \dfrac{3x^2}{8} + 2$. Sa pente est nulle en $x = 0$ et en $x = 4$`,
        },
      },
      {
        kind: 'para',
        text: R`Mais que veut dire « la pente en un seul point » ? Entre deux points de la courbe, tu sais calculer la pente de la droite qui les relie. Rapproche ces deux points de plus en plus : cette pente devient la pente de la courbe en un point. C'est la **dérivée**.`,
      },
      {
        kind: 'para',
        text: R`Cette idée est née au 17e siècle, chez l'Anglais Newton et l'Allemand Leibniz. En 1797, Lagrange lui donne le nom de « dérivée » et la notation $f'(x)$. Tu liras leur histoire au point [[#fonction-derivee-usuelles]].`,
      },
      {
        kind: 'para',
        text: R`Avec la dérivée, tu trouveras le profil de ce toboggan au point [[#etude-complete-derivees]]. Elle sert aussi en physique (des vitesses), en économie (des coûts) et en technique (raccorder des courbes sans coin).`,
      },
    ],
  },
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
        'Pour un produit ou un quotient : ai-je utilisé la formule complète, jamais le produit ou le quotient des dérivées ?',
        'Sur un intervalle fermé : ai-je comparé les extremums locaux aux valeurs des deux bornes ?',
        'Ma tangente vérifie-t-elle les deux conditions (passe par le point **et** a la bonne pente) ?',
        'Pour un point remarquable, ai-je donné ses **deux** coordonnées, en valeurs exactes ?',
        'Dans un problème concret, ai-je rejeté les solutions sans sens (temps ou longueur négatifs) et donné l\'unité ?',
        R`Pour la règle de L'Hospital : ai-je vérifié que la limite est bien une forme $\dfrac{0}{0}$ ou $\dfrac{\infty}{\infty}$ avant de dériver ?`,
        R`Pour Lagrange ou Rolle : ai-je vérifié que $f$ est continue sur $[a\,;b]$ **et** dérivable sur $]a\,;b[$ ?`,
      ],
    },
    forward:
      R`En 6e, tu dériveras de nouvelles fonctions : les exponentielles $a^x$ et $e^x$ ([[6e-6h/fonctions-exponentielles]]) et les logarithmes ([[6e-6h/fonctions-logarithmes]]). ` +
      R`Tu utiliseras exactement les mêmes règles. ` +
      R`Puis tu feras le chemin inverse : retrouver une fonction à partir de sa dérivée, une **primitive**. ` +
      R`Cela permet de calculer des aires avec les **intégrales** ([[6e-6h/primitives-integrales]]).`,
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
