import type { ChapterContent } from '../../types'
import { sectionsReperer } from './calcul-vectoriel-espace/partie-reperer'
import { sectionsVecteurs } from './calcul-vectoriel-espace/partie-vecteurs'
import { sectionsComposantes } from './calcul-vectoriel-espace/partie-composantes'
import { lexiqueCalculVectorielEspace } from '../../lexiques/6e-4h/calcul-vectoriel-espace'

const R = String.raw

/**
 * 6e (4h) — Calcul vectoriel dans l'espace (manuel 4h, chapitre 3 : introduction, explorations 1–6, synthèses 1–6,
 * exercices 1–14). Décisions du professeur (14/12/2026) : « c'est équivalent à la géométrie vectorielle de 5e math 6h,
 * mais en moins fourni ». On part de `5e-6h/geometrie-vectorielle` (inchangé) et on n'en garde que ce que fait le manuel
 * 4h : repère, distance à l'origine, vecteurs (égalité, somme, réel), colinéaires ⁄ coplanaires, composantes, milieu,
 * distance ⁄ norme, orthogonalité PAR LES COMPOSANTES. Retirés : produit scalaire (le mot n'est jamais écrit : le
 * manuel 4h ne le prononce pas), projection, angle de deux vecteurs, travail d'une force, Al Kashi, équilibre de
 * forces, centre de gravité, applications géométriques de la 5e (6h). 8 points en 3 parties (synthèses du manuel, la 3
 * et la 4 coupées en deux). Démonstrations = celles du manuel seulement : distance à l'origine, composantes de AB,
 * milieu, critère d'orthogonalité. 3.5 écrit dans sa version corrigée (voir `partie-vecteurs.ts`). Générateurs :
 * copies 64gen28–42 des 56gen (chantiers GÉNÉRATEURS). En français simple : déclaré dans
 * `scripts/lisibilite/chapitres-francais-simple.json`, mots du cours dans `src/content/lexiques/6e-4h/`.
 * Historique : `.claude/rules/content-history.md`, « 6e (4h), Chapitre 3 ».
 */
export const calculVectorielEspace: ChapterContent = {
  level: '6e (4h)',
  levelSlug: '6e-4h',
  chapterNumber: 3,
  title: 'Calcul vectoriel dans l\'espace',
  slug: 'calcul-vectoriel-espace',
  lede:
    'Dans le plan, deux coordonnées repèrent un point. Le monde réel a trois dimensions : on ajoute un troisième axe, ' +
    'celui des **cotes**. Les vecteurs du plan passent alors dans l\'espace, avec trois **composantes**. On calcule des ' +
    'milieux, des distances, et on teste si deux vecteurs sont orthogonaux.',
  intro: {
    title: 'Avant de commencer : du plan à l’espace',
    blocks: [
      {
        kind: 'para',
        text: R`Dans un plan muni d'un repère, deux coordonnées repèrent un point : l'abscisse et l'ordonnée. Avec les coordonnées de deux points, tu sais écrire l'équation d'une droite ([[4e/geometrie-analytique-plane]]).`,
      },
      {
        kind: 'para',
        text: R`Le monde réel a trois dimensions. À partir d'une origine choisie, on ajoute un troisième axe : celui des **cotes**, ou altitudes. Dans l'espace, trois coordonnées repèrent donc un point.`,
      },
      {
        kind: 'para',
        text: R`Ce chapitre étend à l'espace les vecteurs vus dans le plan ([[4e/calcul-vectoriel]]). Presque tout reste vrai : somme, relation de Chasles, produit par un réel, milieu, distance. Une nouveauté : trois vecteurs ne sont pas toujours dans un même plan.`,
      },
      {
        kind: 'para',
        text: R`Le chapitre suit ce chemin. D'abord se repérer (points [[#repere,#distance-origine]]). Puis les vecteurs, sans repère (points [[#vecteurs,#colineaires-coplanaires]]). Enfin les calculs avec les composantes (points [[#composantes..#orthogonaux]]).`,
      },
      {
        kind: 'rappel',
        label: 'Ce que tu sais déjà',
        items: [
          R`Les vecteurs du plan, la relation de Chasles, les composantes, le milieu et la distance : [[4e/calcul-vectoriel]].`,
          R`Les droites et les plans de l'espace, la perspective cavalière : [[4e/geometrie-dans-espace]].`,
        ],
      },
    ],
  },

  sections: [...sectionsReperer, ...sectionsVecteurs, ...sectionsComposantes],

  formulaire: {
    groups: [
      {
        title: 'Repère et distance à l’origine',
        formulas: [
          { text: R`$P(x_P\,;y_P\,;z_P)$`, condition: 'abscisse, ordonnée, cote' },
          { text: R`$|OA| = \sqrt{x_A^2 + y_A^2 + z_A^2}$`, condition: 'repère orthonormé' },
        ],
      },
      {
        title: 'Vecteurs de l’espace',
        formulas: [
          { text: R`$\|\vec{AB}\| = |AB|$`, condition: 'norme d’un vecteur' },
          { text: R`$\vec{AB} = \vec{CD}$`, condition: R`$ABDC$ est un parallélogramme` },
          { text: R`$\vec{AB} + \vec{BC} = \vec{AC}$`, condition: 'relation de Chasles' },
          { text: R`$\vec{v} = k \cdot \vec{u}$`, condition: 'colinéaires' },
          { text: R`$\vec{AC} = k \cdot \vec{AB}$`, condition: R`$A$, $B$, $C$ alignés` },
          { text: R`$\vec{w} = r\vec{u} + s\vec{v}$`, condition: R`coplanaires ($\vec{u}$, $\vec{v}$ non colinéaires)` },
          { text: R`$\vec{AD} = r\vec{AB} + s\vec{AC}$`, condition: R`$D$ dans le plan $(ABC)$` },
        ],
      },
      {
        title: 'Composantes',
        formulas: [
          { text: R`$\vec{u} + \vec{v}\begin{pmatrix} x_u+x_v \\ y_u+y_v \\ z_u+z_v \end{pmatrix}$ et $k\vec{u}\begin{pmatrix} k x_u \\ k y_u \\ k z_u \end{pmatrix}$` },
          { text: R`$\vec{AB}\begin{pmatrix} x_B-x_A \\ y_B-y_A \\ z_B-z_A \end{pmatrix}$`, condition: '« arrivée moins départ »' },
          { text: R`$M\left(\dfrac{x_A+x_B}{2}\,;\dfrac{y_A+y_B}{2}\,;\dfrac{z_A+z_B}{2}\right)$`, condition: R`milieu de $[AB]$` },
        ],
      },
      {
        title: 'Distance, norme, orthogonalité',
        formulas: [
          { text: R`$|AB|^2 = (x_B-x_A)^2$ $+ (y_B-y_A)^2$ $+ (z_B-z_A)^2$`, condition: 'puis la racine carrée' },
          { text: R`$\|\vec{u}\| = \sqrt{x_u^2 + y_u^2 + z_u^2}$` },
          { text: R`$\vec{u} \perp \vec{v} \iff x_u x_v + y_u y_v + z_u z_v = 0$`, condition: 'repère orthonormé' },
        ],
      },
    ],
  },

  recap: {
    items: [
      R`**Repère orthonormé de l'espace** : trois axes perpendiculaires deux à deux, de même origine et de même unité ; un point a trois coordonnées $(x\,;y\,;z)$ et $|OA| = \sqrt{x_A^2 + y_A^2 + z_A^2}$.`,
      R`**Vecteurs** : direction, sens, norme $\|\vec{AB}\| = |AB|$ ; $\vec{AB} = \vec{CD} \iff ABDC$ est un parallélogramme ; somme, Chasles et produit par un réel comme dans le plan.`,
      R`**Colinéaires** : $\vec{v} = k \cdot \vec{u}$. **Coplanaires** : $\vec{w} = r\vec{u} + s\vec{v}$, ou $\vec{AD} = r\vec{AB} + s\vec{AC}$ avec $A$, $B$, $C$ non alignés.`,
      R`**Composantes** : celles de $\vec{OM}$ sont les coordonnées de $M$ ; $\vec{AB}\begin{pmatrix} x_B-x_A \\ y_B-y_A \\ z_B-z_A \end{pmatrix}$ ; milieu = moyenne des coordonnées.`,
      R`**Distance et norme** : $|AB| = \|\vec{AB}\|$ et $|AB|^2 = (x_B-x_A)^2$ $+ (y_B-y_A)^2$ $+ (z_B-z_A)^2$ ; $\|\vec{u}\| = \sqrt{x_u^2 + y_u^2 + z_u^2}$.`,
      R`**Orthogonaux** : $\vec{u} \perp \vec{v} \iff x_u x_v + y_u y_v + z_u z_v = 0$, démontré par Pythagore.`,
    ],
    checklist: {
      label: 'Je sais…',
      items: [
        R`placer un point $A(x\,;y\,;z)$ et lire ses coordonnées dans un repère de l'espace ;`,
        R`calculer la distance d'un point à l'origine et la démontrer par Pythagore ;`,
        R`réduire une somme de vecteurs dans un cube ou un parallélépipède ;`,
        R`reconnaître des vecteurs colinéaires ou coplanaires, des points alignés ou coplanaires ;`,
        R`calculer les composantes de $\vec{AB}$ par « arrivée moins départ », avec les **trois** coordonnées ;`,
        R`calculer un milieu, une distance, une norme ;`,
        R`tester l'orthogonalité de deux vecteurs avec $x_u x_v + y_u y_v + z_u z_v = 0$.`,
      ],
    },
    forward: R`Tu as rencontré en 4e la géométrie dans l'espace sans repère ([[4e/geometrie-dans-espace]]). Avec les coordonnées et les vecteurs, on peut maintenant calculer dans l'espace ce qu'on y dessinait.`,
    entrainement: {
      kind: 'entrainement',
      title: 'Quiz vrai/faux : réviser tout le chapitre',
      generatorId: '64gen42',
      description: [
        'Choisis un thème et teste-toi sur tout le chapitre : des affirmations déjà écrites, une seule tentative par ' +
          'question. La justification est toujours montrée.',
      ],
      chantier: '6e-4h',
      whereLabel: '6e (4h) → « 3. Calcul vectoriel dans l\'espace »',
    },
  },

  lexique: lexiqueCalculVectorielEspace,
}
