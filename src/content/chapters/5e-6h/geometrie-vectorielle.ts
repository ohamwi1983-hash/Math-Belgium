import type { ChapterContent } from '../../types'
import { sectionsEspace, recapItemsEspace, formulaireGroupesEspace } from './geometrie-vectorielle/partie-espace'
import { sectionsComposantes, recapItemsComposantes, formulaireGroupesComposantes } from './geometrie-vectorielle/partie-composantes'
import { sectionsProduitScalaire, recapItemsProduitScalaire, formulaireGroupesProduitScalaire } from './geometrie-vectorielle/partie-produit-scalaire'
import { sectionsApplications, recapItemsApplications, formulaireGroupesApplications } from './geometrie-vectorielle/partie-applications'
import { lexiqueGeometrieVectorielle } from '../../lexiques/5e-6h/geometrie-vectorielle'

const R = String.raw

/**
 * 5e (6h) — Géométrie vectorielle du plan et de l'espace (manuel du professeur, chapitre « Géométrie vectorielle du plan
 * et de l'espace », p. 328–359). Décisions du professeur (13/12/2026) : slug `geometrie-vectorielle`, placé en dernier dans
 * la 5e (6h), après « Orthogonalité dans l'espace » ; base = le chapitre 4e « Calcul vectoriel » repris avec des vecteurs à
 * trois composantes, plus ce que le manuel ajoute (repère de l'espace, points et vecteurs coplanaires, travail d'une force,
 * produit scalaire, Al Kashi) ; démonstrations complètes, en douceur, repliables. 17 points en quatre parties (un fichier
 * par partie, `geometrie-vectorielle/partie-*.ts`). Générateurs 56gen131–56gen152 construits en parallèle par les chantiers
 * GÉNÉRATEURS A et B (cartes posées d'après la correspondance du brief, à ajuster à la fusion ; quiz 56gen152 dans la
 * synthèse). Six ateliers nouveaux (`repere-espace-widget`, `somme-vecteurs-espace-widget`, `coplanaires-widget`,
 * `travail-force-widget`, `produit-scalaire-projection-widget`, `angle-vecteurs-espace-widget`) + réemploi de
 * `resultante-vecteurs-widget` (4e). Figures 3D : moteur de « Orthogonalité dans l'espace » (`figures.ts`, cavalière 30°).
 * En français simple : déclaré dans `scripts/lisibilite/chapitres-francais-simple.json`, mots du cours dans
 * `src/content/lexiques/5e-6h/geometrie-vectorielle.ts`. Historique : `.claude/rules/content-history.md`,
 * « 5e (6h) — Géométrie vectorielle du plan et de l'espace ».
 */
export const geometrieVectorielle: ChapterContent = {
  level: '5e (6h)',
  levelSlug: '5e-6h',
  chapterNumber: 9,
  title: 'Géométrie vectorielle du plan et de l\'espace',
  slug: 'geometrie-vectorielle',
  lede:
    'Les vecteurs de la 4e passent dans l\'espace : un repère à trois axes, des vecteurs à trois composantes, des points ' +
    'coplanaires. Puis une opération nouvelle entre deux vecteurs, le **produit scalaire**, qui donne un nombre. ' +
    'Elle vient du travail d\'une force en physique. Elle mesure des angles, teste l\'orthogonalité et démontre le ' +
    'théorème d\'Al Kashi.',
  intro: {
    title: 'Avant de commencer : du plan à l\'espace',
    blocks: [
      {
        kind: 'para',
        text: R`En 4e, tu as appris à calculer avec les vecteurs du plan ([[4e/calcul-vectoriel]]). Un vecteur avait une direction, un sens et une longueur. Dans un repère, deux composantes suffisaient à le décrire.`,
      },
      {
        kind: 'para',
        text: R`Le monde réel a trois dimensions. Pour repérer un avion, un drone ou une mouche dans une pièce, il faut trois nombres. On ajoute donc un troisième axe, celui des **cotes**. Les vecteurs ont alors trois composantes.`,
      },
      {
        kind: 'para',
        text: R`Presque tout ce que tu sais reste vrai : somme, relation de Chasles, multiplication par un réel, milieu, norme. Il y a une nouveauté : trois points sont toujours dans un plan, mais quatre points pas forcément. On parlera de points **coplanaires**.`,
      },
      {
        kind: 'para',
        text: R`Ensuite vient une opération nouvelle entre deux vecteurs : le **produit scalaire**. La somme de deux vecteurs est un vecteur. Le produit scalaire de deux vecteurs est un nombre. Il vient du calcul du travail d'une force, en physique.`,
      },
      {
        kind: 'rappel',
        label: 'Ce que tu sais déjà',
        items: [
          R`Les droites et les plans de l'espace, la perspective cavalière : [[4e/geometrie-dans-espace]].`,
          R`Les droites orthogonales et la droite perpendiculaire à un plan : [[5e-6h/orthogonalite-espace]]. Ce chapitre peut aussi se lire avant : il le dit quand il s'en sert.`,
        ],
      },
    ],
  },
  sections: [...sectionsEspace, ...sectionsComposantes, ...sectionsProduitScalaire, ...sectionsApplications],
  formulaire: {
    groups: [...formulaireGroupesEspace, ...formulaireGroupesComposantes, ...formulaireGroupesProduitScalaire, ...formulaireGroupesApplications],
  },
  recap: {
    items: [...recapItemsEspace, ...recapItemsComposantes, ...recapItemsProduitScalaire, ...recapItemsApplications],
    checklist: {
      label: 'Astuce — avant de rendre ta copie',
      items: [
        R`Ai-je calculé les composantes par « arrivée moins départ », avec les **trois** coordonnées ?`,
        R`Pour la colinéarité, ai-je vérifié que le même $k$ marche pour les trois composantes ?`,
        R`Ai-je distingué un nombre ($\vec{u} \cdot \vec{v}$) d'un vecteur ($k\vec{u}$, $\vec{u} + \vec{v}$) ?`,
        R`Pour un angle obtus, ai-je gardé le signe moins du produit scalaire ?`,
        R`Ma calculatrice est-elle en mode degrés pour trouver un angle avec $\cos\theta$ ?`,
        R`Le repère est-il bien orthonormé avant d'écrire $x_u x_v + y_u y_v + z_u z_v$ ?`,
      ],
    },
    forward:
      R`Le produit scalaire revient partout en physique : travail, puissance, flux. En 6e, tu retrouveras les vecteurs dans les lieux géométriques ([[6e-6h/lieux-geometriques]]) et les nombres complexes ([[6e-6h/nombres-complexes]]).`,
    entrainement: {
      kind: 'entrainement',
      title: 'Vrai ou faux : géométrie vectorielle',
      generatorId: '56gen152',
      description: [
        'Affirmations sur les vecteurs de l\'espace, les composantes, la colinéarité et la coplanarité, le travail d\'une force et le produit scalaire (nombre ou vecteur ?, propriétés, orthogonalité, angle, Al Kashi). Choisis un thème et réponds vrai ou faux. La justification est toujours affichée après ta réponse.',
      ],
      chantier: '5e-6h',
      whereLabel: '5e (6h) → « 152. Vrai ou faux : géométrie vectorielle »',
    },
  },
  lexique: lexiqueGeometrieVectorielle,
}
