import type { ChapterContent } from '../../types'
import { sectionsDroites, recapItemsDroites, formulaireGroupesDroites } from './orthogonalite-espace/partie-droites'
import { sectionsPlans, recapItemsPlans, formulaireGroupesPlans } from './orthogonalite-espace/partie-plans'
import { sectionsDistances, recapItemsDistances, formulaireGroupesDistances } from './orthogonalite-espace/partie-distances'
import { lexiqueOrthogonaliteEspace } from '../../lexiques/5e-6h/orthogonalite-espace'

const R = String.raw

/**
 * 5e (6h) — Orthogonalité dans l'espace (manuel du professeur, chapitre « Orthogonalité dans l'espace », p. 310–327).
 * Décisions du professeur (13/12/2026) : slug `orthogonalite-espace`, « petit chapitre » placé en dernier dans la
 * 5e (6h), après « Équations et inéquations trigonométriques » ; sept points, un par synthèse du manuel, en trois
 * parties (une par fichier, `orthogonalite-espace/partie-*.ts`) ; démonstrations complètes, en douceur, repliables ;
 * générateurs 56gen126–56gen130 (cartes aux points 1, 2, 4 et 6, quiz 56gen130 dans la synthèse) ; cinq ateliers 3D
 * (`orthogonalite-cube-widget`, `droite-plan-widget`, `perpendiculaire-commune-widget`, `distances-cube-widget`,
 * `plan-mediateur-widget`). Figures redessinées par le moteur `orthogonalite-espace/figures.ts` (aucune image du
 * manuel). Sommets nommés ABCDEFGH comme en 4e (E au-dessus de A…). En français simple : déclaré dans
 * `scripts/lisibilite/chapitres-francais-simple.json`, mots du cours dans `src/content/lexiques/5e-6h/orthogonalite-espace.ts`.
 * Historique : `.claude/rules/content-history.md`, « 5e (6h) — Orthogonalité dans l'espace ».
 */
export const orthogonaliteEspace: ChapterContent = {
  level: '5e (6h)',
  levelSlug: '5e-6h',
  chapterNumber: 8,
  title: 'Orthogonalité dans l\'espace',
  slug: 'orthogonalite-espace',
  lede:
    'Deux droites de l\'espace peuvent former un angle droit sans se couper : elles sont alors **orthogonales**. ' +
    'Tu apprends quand une droite est perpendiculaire à un plan, et quand deux plans sont perpendiculaires, avec leurs critères démontrés. ' +
    'Tu construis la perpendiculaire commune à deux droites gauches. ' +
    'Tu calcules des distances dans un cube et tu découvres le plan médiateur d\'un segment.',
  intro: {
    title: 'Avant de commencer : verticales et horizontales',
    blocks: [
      {
        kind: 'para',
        text: R`En 4e, tu as étudié les positions des droites et des plans de l'espace : sécants, parallèles, gauches ([[4e/geometrie-dans-espace]]). Il manquait une idée très présente autour de nous : la **perpendicularité**.`,
      },
      {
        kind: 'para',
        text: R`Les pieds d'une table sont perpendiculaires au sol. Les arêtes d'une boîte de sucres se rencontrent à angle droit. Un clou s'enfonce perpendiculairement au mur.`,
      },
      {
        kind: 'para',
        text: R`Pour monter un mur bien droit, le maçon utilise un fil à plomb : un fil tendu par un petit poids. Le fil donne la direction **verticale**. Une droite verticale est perpendiculaire à tous les plans horizontaux.`,
      },
      {
        kind: 'para',
        text: R`Mais une droite horizontale est-elle toujours perpendiculaire à un plan vertical ? Non : une droite horizontale peut être tracée sur un mur. Elle est alors incluse dans ce plan vertical. Ce chapitre donne des outils sûrs pour décider.`,
      },
      {
        kind: 'para',
        text: R`Tu vas raisonner sur des solides : cube, parallélépipède, prisme, tétraèdre, pyramide. Chaque propriété nouvelle est démontrée à partir des précédentes.`,
      },
    ],
  },
  sections: [...sectionsDroites, ...sectionsPlans, ...sectionsDistances],
  formulaire: {
    groups: [...formulaireGroupesDroites, ...formulaireGroupesPlans, ...formulaireGroupesDistances],
  },
  recap: {
    items: [...recapItemsDroites, ...recapItemsPlans, ...recapItemsDistances],
    checklist: {
      label: 'Astuce — avant de rendre ta copie',
      items: [
        R`Pour montrer $d \perp \alpha$ : ai-je trouvé **deux** droites de $\alpha$, et sont-elles bien **sécantes** ?`,
        R`Ai-je distingué « perpendiculaires » (les droites se coupent) et « orthogonales » (elles peuvent être gauches) ?`,
        R`Pour une perpendiculaire commune : les deux droites sont-elles vraiment gauches, et pas parallèles ?`,
        R`Pour une distance : ai-je justifié l'angle droit au pied de la perpendiculaire avant de calculer ?`,
        R`Ai-je gardé la valeur exacte, comme $\dfrac{a\sqrt{6}}{3}$, au lieu d'une valeur approchée ?`,
      ],
    },
    entrainement: {
      kind: 'entrainement',
      title: 'Vrai ou faux : orthogonalité dans l\'espace',
      generatorId: '56gen130',
      description: [
        'Affirmations sur les droites orthogonales, la droite perpendiculaire à un plan, les plans perpendiculaires, la perpendiculaire commune, les distances et le plan médiateur. Choisis un thème et réponds vrai ou faux. La justification est toujours affichée après ta réponse.',
      ],
      chantier: '5e-6h',
      whereLabel: '5e (6h) → « 130. Vrai ou faux : orthogonalité dans l\'espace »',
    },
  },
  lexique: lexiqueOrthogonaliteEspace,
}
