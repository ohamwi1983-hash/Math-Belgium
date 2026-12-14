import type { ChapterContent } from '../../types'
import { sectionsDroitesPlans } from './analytique-espace/partie-droites-plans'
import { sectionsParallelesOrthogonales } from './analytique-espace/partie-paralleles-orthogonales'
import { sectionsSystemes } from './analytique-espace/partie-systemes'
import { lexiqueAnalytiqueEspace } from '../../lexiques/6e-4h/analytique-espace'

const R = String.raw

/**
 * 6e (4h) — Géométrie analytique de l'espace (manuel 4h, chapitre 4 : introduction p. 121, explorations 1–7, synthèses
 * 1–13, exercices 1–28 ; p. 141–144 non fournies). Décision du professeur (14/12/2026) : « c'est le chapitre de 5e math
 * 6h, mais en allégé ». On part de `5e-6h/geometrie-analytique-espace` (inchangé ; slug DIFFÉRENT, `analytique-espace`,
 * car les registres sont indexés par slug) et on n'en garde que ce que fait le manuel 4h : vecteur directeur, équations
 * d'une droite et d'un plan, traces, vecteur normal, droites orthogonales, parallélisme ⁄ orthogonalité, intersection de
 * deux plans (et point de percée, deux droites), trois plans, méthode de Gauss, interprétation, problèmes. Retirés :
 * matrices comme objet d'étude, déterminants, mineurs, cofacteurs, Sarrus, plan par un déterminant, règle de Cramer,
 * discussion avec paramètre, distances par formule, perpendiculaire commune. Jamais « produit scalaire » : la relation
 * entre les composantes de vecteurs orthogonaux renvoie au chapitre « Calcul vectoriel dans l'espace ». 12 points en
 * 3 parties. Démonstration du manuel seulement : l'équation cartésienne par le vecteur normal (l'élimination des
 * paramètres est montrée sur les exemples). Générateurs : copies 64gen43–56 des 56gen (chantiers GÉNÉRATEURS). En
 * français simple : déclaré dans `scripts/lisibilite/chapitres-francais-simple.json`, mots du cours dans
 * `src/content/lexiques/6e-4h/analytique-espace.ts`. Historique : `.claude/rules/content-history.md`, « 6e (4h),
 * Chapitre 4 ».
 */
export const analytiqueEspace: ChapterContent = {
  level: '6e (4h)',
  levelSlug: '6e-4h',
  chapterNumber: 4,
  title: 'Géométrie analytique de l\'espace',
  slug: 'analytique-espace',
  lede:
    'Dans un repère de l\'espace, une droite et un plan s\'écrivent par des équations. Une droite a des équations ' +
    'paramétriques ou deux équations cartésiennes ; un plan a une équation $ax + by + cz + d = 0$. Pour trouver les points ' +
    'communs de trois plans, on résout un système de trois équations par la méthode de Gauss.',
  intro: {
    title: 'Avant de commencer : des équations pour l’espace',
    blocks: [
      {
        kind: 'para',
        text: R`Les Grecs étudiaient déjà la géométrie de l'espace : droites, plans, solides et leurs positions. C'est la géométrie synthétique, celle que tu as faite en 4e ([[4e/geometrie-dans-espace]]). Les vecteurs ont ensuite facilité l'étude du parallélisme et de la perpendicularité ([[6e-4h/calcul-vectoriel-espace]]).`,
      },
      {
        kind: 'para',
        text: R`Au 17e siècle, Fermat et Descartes inventent la géométrie analytique. On munit l'espace d'un repère, et une figure devient une ou plusieurs équations. Ses points vérifient ces équations, et eux seuls. En 4e, tu as décrit ainsi les droites du plan ([[4e/geometrie-analytique-plane]]).`,
      },
      {
        kind: 'para',
        text: R`Ce chapitre étudie les droites et les plans de l'espace par le calcul. D'abord leurs équations (points [[#vecteur-directeur..#vecteur-normal]]). Puis le parallélisme et l'orthogonalité (points [[#droites-orthogonales,#parallelisme-orthogonalite]]). Enfin les intersections et les systèmes de trois équations (points [[#intersection-deux-plans..#problemes]]).`,
      },
      {
        kind: 'rappel',
        label: 'Ce que tu sais déjà',
        items: [
          R`Vecteurs colinéaires et coplanaires, composantes, vecteurs orthogonaux : [[6e-4h/calcul-vectoriel-espace]].`,
          R`Positions de droites et de plans, point de percée, trois plans : [[4e/geometrie-dans-espace]].`,
          R`Équations de droites du plan, systèmes de deux équations : [[4e/geometrie-analytique-plane]].`,
        ],
      },
    ],
  },

  sections: [...sectionsDroitesPlans, ...sectionsParallelesOrthogonales, ...sectionsSystemes],

  formulaire: {
    groups: [
      {
        title: 'Équations d’une droite',
        formulas: [
          { text: R`$\vec{AP} = k \cdot \vec{AB}$`, condition: 'équation vectorielle de la droite AB' },
          { text: R`$\begin{cases} x = x_A + r\,x_u \\ y = y_A + r\,y_u \\ z = z_A + r\,z_u \end{cases}$`, condition: R`équations paramétriques, $r$ réel` },
          { text: R`$\dfrac{x - x_A}{x_u} = \dfrac{y - y_A}{y_u} = \dfrac{z - z_A}{z_u}$`, condition: R`équations cartésiennes canoniques, $x_u$, $y_u$, $z_u$ non nuls` },
        ],
      },
      {
        title: 'Équations d’un plan',
        formulas: [
          { text: R`$\vec{AP} = r\,\vec{AB} + s\,\vec{AC}$`, condition: R`$A$, $B$, $C$ non alignés` },
          { text: R`$ax + by + cz + d = 0$`, condition: R`équation cartésienne, $a$, $b$, $c$ pas tous nuls` },
          { text: R`$a(x - x_A) + b(y - y_A)$ $+ c(z - z_A) = 0$`, condition: R`plan par $A$, de vecteur normal $(a\,;b\,;c)$` },
          { text: R`$\dfrac{x}{a} + \dfrac{y}{b} + \dfrac{z}{c} = 1$`, condition: R`plan qui coupe les axes en $(a\,;0\,;0)$, $(0\,;b\,;0)$, $(0\,;0\,;c)$` },
        ],
      },
      {
        title: 'Parallélisme et orthogonalité',
        formulas: [
          { text: R`$x_u x_v + y_u y_v + z_u z_v = 0$`, condition: 'vecteurs orthogonaux (repère orthonormé)' },
          { text: R`$(a\,;b\,;c) = k\,(a'\,;b'\,;c')$`, condition: R`plans parallèles ; confondus si $d = k\,d'$` },
          { text: R`$aa' + bb' + cc' = 0$`, condition: 'plans perpendiculaires' },
        ],
      },
      {
        title: 'Systèmes de trois équations',
        formulas: [
          { text: R`$L_2 \leftarrow L_2 - 2L_1$`, condition: 'transformation élémentaire (ligne remplacée multipliée par un réel non nul)' },
          { text: R`$\left(\begin{array}{ccc|c} \ast & \ast & \ast & \ast \\ 0 & \ast & \ast & \ast \\ 0 & 0 & \ast & \ast \end{array}\right)$`, condition: 'matrice échelonnée' },
          { text: R`$(0\ \ 0\ \ 0 \mid k)$, $k \neq 0$`, condition: 'système impossible' },
        ],
      },
    ],
  },

  recap: {
    items: [
      R`**Vecteur directeur** : un vecteur non nul parallèle à la droite ou au plan ; un plan en a deux non colinéaires.`,
      R`**Droite** : $\vec{AP} = k \cdot \vec{AB}$ ; équations paramétriques $x = x_A + r\,x_u$, $y = y_A + r\,y_u$, $z = z_A + r\,z_u$ ; deux équations cartésiennes, par exemple $\dfrac{x - x_A}{x_u} = \dfrac{y - y_A}{y_u} = \dfrac{z - z_A}{z_u}$.`,
      R`**Plan** : $\vec{AP} = r\,\vec{AB} + s\,\vec{AC}$ avec $A$, $B$, $C$ non alignés ; une équation cartésienne $ax + by + cz + d = 0$ ; traces sur les plans du repère.`,
      R`**Vecteur normal** $\vec{n}\begin{pmatrix} a \\ b \\ c \end{pmatrix}$ : $a(x - x_A) + b(y - y_A)$ $+ c(z - z_A) = 0$, démontré avec $x_u x_v + y_u y_v + z_u z_v = 0$.`,
      R`**Positions** : droites orthogonales (sécantes ou gauches) ; plans parallèles si $(a\,;b\,;c) = k\,(a'\,;b'\,;c')$, perpendiculaires si $aa' + bb' + cc' = 0$.`,
      R`**Intersections** : deux plans non parallèles ont une droite commune ; point de percée en remplaçant les paramétriques dans l'équation du plan.`,
      R`**Méthode de Gauss** : matrice du système, transformations élémentaires, matrice échelonnée ; solution unique (un point), simplement indéterminé (une droite), doublement indéterminé (un plan), impossible (aucun point).`,
    ],
    checklist: {
      label: 'Je sais…',
      items: [
        R`écrire les équations vectorielle, paramétriques et cartésiennes d'une droite ;`,
        R`écrire les équations d'un plan par trois points non alignés, ou par un point et un vecteur normal ;`,
        R`représenter un plan par ses traces ;`,
        R`reconnaître des droites et des plans parallèles ou orthogonaux avec $x_u x_v + y_u y_v + z_u z_v = 0$ ;`,
        R`trouver la droite commune à deux plans, un point de percée, la position de deux droites ;`,
        R`résoudre un système de trois équations par la méthode de Gauss et interpréter ses solutions ;`,
        R`traduire un problème en système et vérifier que la réponse a un sens.`,
      ],
    },
    forward: R`Les vecteurs de l'espace ([[6e-4h/calcul-vectoriel-espace]]) t'ont donné les outils. Avec les équations, tout dessin de l'espace se ramène à un calcul. C'est ce que font les logiciels de dessin 3D, les jeux vidéo et les scanners médicaux.`,
    entrainement: {
      kind: 'entrainement',
      title: 'Quiz vrai/faux : réviser tout le chapitre',
      generatorId: '64gen56',
      description: [
        'Choisis un thème et teste-toi sur tout le chapitre : des affirmations déjà écrites, une seule tentative par ' +
          'question. La justification est toujours montrée.',
      ],
      chantier: '6e-4h',
      whereLabel: '6e (4h) → « 4. Géométrie analytique de l\'espace »',
    },
  },

  lexique: lexiqueAnalytiqueEspace,
}
