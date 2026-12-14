import type { ChapterSection } from '../../../types'
import { figEgaux, figCube, figTroisVecteurs, figParallelepipede, figCubeOC, figCoplanaires, figTetraedre } from './figures'

/**
 * 6e (4h) — Calcul vectoriel dans l'espace, partie « Les vecteurs de l'espace » (points 3 et 4).
 * Manuel 4h, explorations 3 (vecteurs de l'espace, associativité avec un parallélépipède) et 4 (colinéaires ⁄
 * coplanaires dans un cube), synthèse 3 (3.0 norme, 3.2 un seul représentant d'origine donnée, 3.3 vecteurs égaux,
 * 3.4 colinéaires ⁄ alignés, 3.5 coplanaires + remarques), exercices 2 à 5 et 14 (reformulés).
 * 3.5 écrit dans sa version CORRIGÉE : « r, s non simultanément nuls » retiré (le vecteur nul est coplanaire à tout ;
 * D = A donne r = s = 0) et, pour les points, la condition « A, B, C non alignés » (pas « A, B, C, D non tous alignés »).
 * Aucune démonstration : le manuel n'en donne pas pour la colinéarité ni la coplanarité.
 * Repris de `5e-6h/geometrie-vectorielle` (points 2 à 4 et 8, inchangés) : textes en français facile, figures,
 * ateliers `somme-vecteurs-espace-widget` et `coplanaires-widget`. Cartes : 64gen29, 64gen30, 64gen31, 64gen35.
 * Nombres recalculés : `scratchpad/6e4h/ch3/cours/calculs.py`.
 */

const R = String.raw

export const sectionsVecteurs: ChapterSection[] = [
  {
    id: 'vecteurs',
    number: 3,
    title: 'Comment caractériser un vecteur de l’espace ?',
    kicker: 'direction, sens, norme — égaux quand ABDC est un parallélogramme',
    titreCourt: 'Vecteurs de l’espace',
    partie: 'Les vecteurs de l’espace',
    essentiel: [
      R`Comme dans le plan, un vecteur de l'espace est donné par deux points, ou par une **direction**, un **sens** et une longueur. Cette longueur est sa **norme** : $\|\vec{AB}\| = |AB|$.`,
      R`Pour tout point $O$ et tout vecteur $\vec{u}$, il existe un seul point $A$ tel que $\vec{OA} = \vec{u}$. Et $\vec{AB} = \vec{CD}$ exactement quand $ABDC$ est un parallélogramme.`,
      R`Somme, relation de Chasles, produit par un réel et leurs propriétés restent valables dans l'espace.`,
    ],
    enTroisPhrases: [
      R`Un vecteur de l'espace se dessine par une flèche, comme dans le plan.`,
      R`Il a une direction, un sens et une **norme** ; $\vec{AB} = \vec{CD}$ quand $ABDC$ est un parallélogramme.`,
      R`On calcule avec eux comme dans le plan : Chasles, somme, produit par un réel.`,
    ],
    cartes: [
      { question: R`Que vaut la norme de $\vec{AB}$ ?`, reponse: R`La longueur du segment $[AB]$ : $\|\vec{AB}\| = |AB|$.` },
      { question: R`Si $\vec{AB} = \vec{CD}$, quel quadrilatère est un parallélogramme ?`, reponse: R`$ABDC$ (et non $ABCD$).` },
      { question: R`Dans le cube $ABCDEFGH$, que vaut $\vec{AB} + \vec{AD} + \vec{AE}$ ?`, reponse: R`$\vec{AG}$ : la diagonale du cube qui part de $A$.` },
      { question: R`Deux vecteurs de même norme sont-ils égaux ?`, reponse: R`Pas forcément : il faut aussi la même direction et le même sens.` },
    ],
    blocks: [
      {
        kind: 'rappel',
        label: 'Ce que tu sais déjà (4e)',
        items: [
          R`Un vecteur $\vec{AB}$ va de son **origine** $A$ à son **extrémité** $B$. Il a une direction (celle de la droite $(AB)$), un sens (de $A$ vers $B$) et une longueur ([[4e/calcul-vectoriel#definition]]).`,
          R`Le vecteur $\vec{AA}$ est le **vecteur nul** $\vec{0}$. L'opposé de $\vec{AB}$ est $-\vec{AB} = \vec{BA}$.`,
        ],
      },
      {
        kind: 'para',
        text: R`Dans l'espace, rien ne change. Un vecteur est toujours donné par deux points, ou par une direction, un sens et une longueur. Cette longueur est la **norme** du vecteur.`,
      },
      {
        kind: 'definition',
        label: 'Norme d’un vecteur',
        items: [R`La **norme** du vecteur $\vec{u} = \vec{AB}$ est la longueur du segment $[AB]$ : $\|\vec{u}\| = \|\vec{AB}\| = |AB|$. Elle est toujours positive ou nulle.`],
      },
      {
        kind: 'definition',
        label: 'Un seul point pour chaque vecteur',
        items: [
          R`Pour tout point $O$ de l'espace et tout vecteur $\vec{u}$, il existe un et un seul point $A$ de l'espace tel que $\vec{OA} = \vec{u}$.`,
          R`Le vecteur $\vec{OA}$ est un **représentant** du vecteur $\vec{u}$ : la flèche de $\vec{u}$ dessinée à partir du point $O$.`,
        ],
      },
      {
        kind: 'para',
        text: R`On peut donc dessiner un vecteur à partir de n'importe quel point. C'est ce qui permet de mettre deux vecteurs bout à bout pour les additionner.`,
      },
      {
        kind: 'definition',
        label: 'Vecteurs égaux',
        items: [
          R`Deux vecteurs $\vec{AB}$ et $\vec{CD}$ sont **égaux** s'ils ont la même direction, le même sens et la même longueur.`,
          R`Autrement dit : $\vec{AB} = \vec{CD}$ exactement quand $ABDC$ est un parallélogramme. Si $A$, $B$, $C$ et $D$ sont alignés, ce parallélogramme est « aplati ».`,
        ],
      },
      { kind: 'illustration', illustration: figEgaux },
      {
        kind: 'intuition',
        label: 'Un parallélogramme, donc un plan',
        text: R`Deux vecteurs égaux $\vec{AB}$ et $\vec{CD}$ forment un parallélogramme $ABDC$. Or un parallélogramme est toujours dans un plan. Même dans l'espace, on travaille donc chaque fois dans un plan. C'est pour cela que tout ce que tu sais des vecteurs du plan reste vrai.`,
      },
      {
        kind: 'piege',
        label: 'L’ordre des lettres',
        text: R`Si $\vec{AB} = \vec{CD}$, le parallélogramme s'appelle $ABDC$. On le parcourt $A \to B \to D \to C$. Pour que $ABCD$ soit un parallélogramme, il faut $\vec{AB} = \vec{DC}$.`,
      },
      { kind: 'subheading', text: 'Les opérations restent valables' },
      {
        kind: 'definition',
        label: 'Comme dans le plan',
        items: [
          R`**Relation de Chasles** : pour tous points $A$, $B$ et $C$, $\vec{AB} + \vec{BC} = \vec{AC}$ ([[4e/calcul-vectoriel#chasles]]).`,
          R`**Méthode du parallélogramme** : $\vec{AB} + \vec{AC} = \vec{AD}$ exactement quand $ABDC$ est un parallélogramme.`,
          R`**Différence** : soustraire un vecteur, c'est ajouter son opposé. $\vec{AB} - \vec{AC} = \vec{AB} + \vec{CA} = \vec{CB}$.`,
          R`**Produit par un réel** : pour $k \neq 0$, $k \cdot \vec{u}$ a la même direction que $\vec{u}$. Il a le même sens si $k > 0$, le sens contraire si $k < 0$. Sa norme vaut $|k| \cdot \|\vec{u}\|$.`,
          R`On calcule comme en algèbre : $\vec{u} + \vec{v} = \vec{v} + \vec{u}$, $(\vec{u} + \vec{v}) + \vec{w} = \vec{u} + (\vec{v} + \vec{w})$, $k(\vec{u} + \vec{v}) = k\vec{u} + k\vec{v}$.`,
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — trois vecteurs qui ne sont pas dans un même plan',
        blocks: [
          {
            kind: 'para',
            text: R`Prends trois vecteurs $\vec{u}$, $\vec{v}$, $\vec{w}$ qui ne sont pas dans un même plan. Vérifions que $(\vec{u} + \vec{v}) + \vec{w} = \vec{u} + (\vec{v} + \vec{w})$.`,
          },
          {
            kind: 'para',
            text: R`Dessine-les bout à bout : $\vec{u} = \vec{AB}$, $\vec{v} = \vec{BC}$ et $\vec{w} = \vec{CD}$. D'une part, $(\vec{AB} + \vec{BC}) + \vec{CD}$ $= \vec{AC} + \vec{CD}$ $= \vec{AD}$.`,
          },
          {
            kind: 'para',
            text: R`D'autre part, $\vec{AB} + (\vec{BC} + \vec{CD})$ $= \vec{AB} + \vec{BD}$ $= \vec{AD}$. Les deux sommes donnent $\vec{AD}$ : on peut écrire $\vec{u} + \vec{v} + \vec{w}$ sans parenthèses.`,
          },
          {
            kind: 'para',
            text: R`Si les trois vecteurs partent d'un même point, construis le parallélépipède qui a ces trois flèches pour arêtes. Leur somme est sa diagonale.`,
          },
          { kind: 'illustration', illustration: figTroisVecteurs },
        ],
      },
      {
        kind: 'methode',
        label: 'Réduire une somme de vecteurs dans un solide',
        items: [
          R`Remplace un vecteur par un vecteur égal, pour que les flèches se suivent : dans un cube, $\vec{FG}$ peut devenir $\vec{EH}$ ou $\vec{AD}$.`,
          R`Applique Chasles : dans une chaîne de vecteurs qui se suivent, on garde le premier point et le dernier.`,
          R`Pour soustraire, ajoute l'opposé : $\vec{EF} - \vec{BF} = \vec{EF} + \vec{FB}$.`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'six sommes dans un cube',
        formula: R`$ABCDEFGH$ est un cube. Écris chaque expression avec un seul vecteur : $\vec{AB} + \vec{BF}$ ; $\vec{CD} + \vec{CG}$ ; $\vec{AE} + \vec{FG}$ ; $\vec{EF} - \vec{BF}$ ; $\vec{AC} - \vec{HD}$ ; $\vec{DB} - \vec{HF}$.`,
        steps: [
          { tag: 'Chasles', text: R`$\vec{AB} + \vec{BF} = \vec{AF}$` },
          { tag: 'parallélogramme', text: R`$\vec{CD} + \vec{CG} = \vec{CH}$, car $CDHG$ est un carré` },
          { tag: 'remplacer FG', text: R`$\vec{AE} + \vec{FG} = \vec{AE} + \vec{EH} = \vec{AH}$` },
          { tag: 'ajouter l’opposé', text: R`$\vec{EF} - \vec{BF} = \vec{EF} + \vec{FB} = \vec{EB}$` },
          { tag: 'remplacer DH', text: R`$\vec{AC} - \vec{HD} = \vec{AC} + \vec{DH}$ $= \vec{AC} + \vec{CG} = \vec{AG}$` },
          { tag: 'vecteurs égaux', text: R`$\vec{HF} = \vec{DB}$, donc $\vec{DB} - \vec{HF} = \vec{0}$` },
        ],
        result: { tag: 'résultat', text: R`$\vec{AF}$, $\vec{CH}$, $\vec{AH}$, $\vec{EB}$, $\vec{AG}$ et le vecteur nul` },
        illustration: figCube,
      },
      {
        kind: 'exemple',
        badge: 'placer des points dans un cube',
        formula: R`$ABCDEFGH$ est un cube. Place les points $I$, $K$ et $L$ tels que $\vec{AI} = \vec{EH} + \vec{BF}$, $\vec{BK} = \vec{AH} + \dfrac{1}{2}\vec{GE}$ et $\vec{DL} = \vec{BF} + \vec{DB} + \vec{GC}$.`,
        steps: [
          { tag: 'I', text: R`$\vec{EH} = \vec{AD}$ et $\vec{BF} = \vec{DH}$, donc $\vec{AI} = \vec{AD} + \vec{DH} = \vec{AH}$` },
          { tag: 'K', text: R`$\vec{AH} = \vec{BG}$, donc $\vec{BK} = \vec{BG} + \dfrac{1}{2}\vec{GE}$ : on monte en $G$, puis on va à mi-chemin vers $E$` },
          { tag: 'L', text: R`$\vec{GC} = \vec{FB}$, donc $\vec{BF} + \vec{GC} = \vec{0}$ et $\vec{DL} = \vec{DB}$` },
        ],
        result: { tag: 'résultat', text: R`$I = H$, $K$ est le centre de la face $EFGH$ et $L = B$` },
      },
      {
        kind: 'exemple',
        badge: 'quatre vecteurs dans un parallélépipède',
        formula: R`$ABCDEFGH$ est un parallélépipède rectangle. On pose $\vec{u} = \vec{AB}$, $\vec{v} = \vec{AD}$ et $\vec{t} = \vec{AE}$. Construis $\vec{u} + \vec{v} + \vec{t}$, $\vec{u} + \vec{v} + \dfrac{1}{2}\vec{t}$, $\dfrac{1}{2}(\vec{u} + \vec{v}) + \vec{t}$ et $\vec{u} + \vec{v} - \vec{t}$.`,
        steps: [
          { tag: 'la diagonale', text: R`$\vec{u} + \vec{v} = \vec{AC}$ (face $ABCD$), puis $\vec{AC} + \vec{CG} = \vec{AG}$` },
          { tag: 'à mi-hauteur', text: R`$\vec{AC} + \dfrac{1}{2}\vec{CG} = \vec{AM}$, avec $M$ milieu de $[CG]$` },
          { tag: 'centre du dessus', text: R`$\dfrac{1}{2}\vec{AC} + \vec{AE} = \vec{AE} + \dfrac{1}{2}\vec{EG}$ : on arrive au centre de la face $EFGH$` },
          { tag: 'soustraire t', text: R`$\vec{AC} - \vec{AE} = \vec{EA} + \vec{AC} = \vec{EC}$` },
        ],
        result: { tag: 'résultat', text: R`$\vec{AG}$, $\vec{AM}$, le vecteur qui va de $A$ au centre de $EFGH$, et $\vec{EC}$` },
        illustration: figParallelepipede,
      },
      {
        kind: 'atelier',
        tag: 'somme-vecteurs-espace-widget',
        label: 'Manipule toi-même : additionner des vecteurs dans l’espace',
        caption:
          'Règle u et v avec les curseurs (leurs trois nombres sont leurs composantes, vues au point [[#composantes]]). ' +
          'Choisis « bout à bout » ou « parallélogramme » : la somme est la même. Passe à la différence u − v ou à k·u. ' +
          'Fais tourner la figure pour voir que tout se passe dans un plan.',
      },
      {
        kind: 'historique',
        titre: 'D’où vient le mot « vecteur » ?',
        text: R`Le mot vient du latin **vehere**, qui veut dire « transporter ». Un vecteur transporte un point vers un autre. C'est l'Irlandais **William Rowan Hamilton** qui l'emploie le premier, vers 1846, pour des flèches de l'espace. À la même époque, l'Allemand **Hermann Grassmann** calcule déjà avec des flèches dans des espaces de toutes dimensions.`,
        image: {
          src: '/images/historique/hamilton.jpg',
          alt: 'Portrait de William Rowan Hamilton',
          caption: "William Rowan Hamilton (1805–1865), peinture d'époque.",
        },
      },
      {
        kind: 'application',
        titre: 'Le vent pousse l’avion vers l’est',
        text: R`Un avion vole à $800$ km/h par rapport à l'air, vers le nord, en montant un peu. Mais l'air lui-même bouge : un vent souffle vers l'est à $60$ km/h. En une heure, son déplacement par rapport au sol est la somme des deux vecteurs, mis bout à bout. C'est la relation de Chasles. Les ordinateurs de bord font cette addition sans arrêt, avec trois nombres : est, nord et altitude.`,
        domaines: ['Aviation', 'Navigation'],
      },
      {
        kind: 'entrainement',
        title: 'Somme de vecteurs dans un parallélépipède',
        generatorId: '64gen29',
        description: ['Sur un parallélépipède, écris une somme de vecteurs avec un seul vecteur. Touche ses deux sommets sur la figure.'],
        chantier: '6e-4h',
        whereLabel: "6e (4h) → « 3. Calcul vectoriel dans l'espace »",
      },
      {
        kind: 'entrainement',
        title: 'Placer un point dans un cube',
        generatorId: '64gen30',
        description: ['Dans un cube, suis une égalité de vecteurs pas à pas pour trouver un point.'],
        chantier: '6e-4h',
        whereLabel: "6e (4h) → « 3. Calcul vectoriel dans l'espace »",
      },
      {
        kind: 'entrainement',
        title: "Parallélogramme dans l'espace",
        generatorId: '64gen31',
        description: ['Trouve le quatrième sommet d’un parallélogramme grâce à deux vecteurs égaux.'],
        chantier: '6e-4h',
        whereLabel: "6e (4h) → « 3. Calcul vectoriel dans l'espace »",
      },
      {
        kind: 'entrainement',
        title: 'Décomposer un vecteur dans un parallélépipède',
        generatorId: '64gen35',
        description: ['Dans un parallélépipède, écris un vecteur avec trois arêtes qui partent du même sommet.'],
        chantier: '6e-4h',
        whereLabel: "6e (4h) → « 3. Calcul vectoriel dans l'espace »",
      },
    ],
  },

  {
    id: 'colineaires-coplanaires',
    number: 4,
    title: 'Vecteurs colinéaires, vecteurs coplanaires',
    kicker: 'v = k·u (alignés) — w = r·u + s·v (dans un même plan)',
    titreCourt: 'Colinéaires et coplanaires',
    partie: 'Les vecteurs de l’espace',
    essentiel: [
      R`Deux vecteurs non nuls sont **colinéaires** quand il existe un réel $k \neq 0$ tel que $\vec{v} = k \cdot \vec{u}$. Trois points distincts $A$, $B$, $C$ sont **alignés** exactement quand $\vec{AC} = k \cdot \vec{AB}$ pour un réel $k$.`,
      R`Si $\vec{u}$ et $\vec{v}$ ne sont pas colinéaires, $\vec{u}$, $\vec{v}$, $\vec{w}$ sont **coplanaires** exactement quand $\vec{w} = r\vec{u} + s\vec{v}$ pour deux réels $r$ et $s$.`,
      R`Si $A$, $B$, $C$ ne sont pas alignés, $D$ est dans le plan $(ABC)$ exactement quand $\vec{AD} = r\vec{AB} + s\vec{AC}$ pour deux réels $r$ et $s$.`,
    ],
    enTroisPhrases: [
      R`Deux vecteurs **colinéaires** ont la même direction ; trois vecteurs **coplanaires** tiennent dans un même plan.`,
      R`Colinéaires : $\vec{v} = k \cdot \vec{u}$. Coplanaires : $\vec{w} = r\vec{u} + s\vec{v}$.`,
      R`Deux vecteurs sont toujours coplanaires ; le vecteur nul est colinéaire à tous les vecteurs.`,
    ],
    cartes: [
      { question: R`Quand deux vecteurs non nuls sont-ils colinéaires ?`, reponse: R`Quand il existe un réel $k \neq 0$ tel que $\vec{v} = k \cdot \vec{u}$ : ils ont la même direction.` },
      { question: R`Quand quatre points $A$, $B$, $C$ (non alignés) et $D$ sont-ils coplanaires ?`, reponse: R`Quand $\vec{AD} = r\vec{AB} + s\vec{AC}$ pour deux réels $r$ et $s$.` },
      { question: R`Deux vecteurs sont-ils toujours coplanaires ?`, reponse: R`Oui : dessinés à partir d'un même point, ils tiennent toujours dans un plan.` },
      { question: R`Le vecteur nul est-il colinéaire à $\vec{u}$ ?`, reponse: R`Oui : il est colinéaire à tous les vecteurs.` },
    ],
    blocks: [
      { kind: 'subheading', text: 'Vecteurs colinéaires, points alignés' },
      {
        kind: 'definition',
        label: 'Vecteurs colinéaires, points alignés',
        items: [
          R`Deux vecteurs non nuls $\vec{u}$ et $\vec{v}$ sont **colinéaires** (ou **linéairement dépendants**) s'il existe un réel $k \neq 0$ tel que $\vec{v} = k \cdot \vec{u}$. Ils ont alors la même direction.`,
          R`Trois points distincts $A$, $B$ et $C$ sont **alignés** exactement quand il existe un réel $k$ tel que $\vec{AC} = k \cdot \vec{AB}$.`,
          R`**Remarque** : le vecteur nul est colinéaire à tout vecteur.`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'vecteurs colinéaires dans un cube',
        formula: R`Dans le cube $OABCDEFG$, cite deux vecteurs colinéaires à chacun des vecteurs $\vec{DE}$, $\vec{OC}$, $\dfrac{1}{2}\vec{BG}$ et $\dfrac{3}{4}\vec{CG}$.`,
        steps: [
          { tag: 'DE', text: R`$\vec{OA}$ et $\vec{CB}$ : ils lui sont égaux` },
          { tag: 'OC', text: R`$\vec{AB}$ et $\vec{DG}$ : les arêtes parallèles à la droite $(OC)$` },
          { tag: 'BG/2', text: R`$\vec{BG}$ lui-même et $\vec{AD}$, car $\vec{AD} = \vec{BG}$` },
          { tag: '3CG/4', text: R`$\vec{OD}$ et $\vec{AE}$ : les arêtes verticales` },
        ],
        result: { tag: 'résultat', text: R`par exemple $\vec{OA}$, $\vec{CB}$ ; $\vec{AB}$, $\vec{DG}$ ; $\vec{BG}$, $\vec{AD}$ ; $\vec{OD}$, $\vec{AE}$` },
        illustration: figCubeOC,
      },
      {
        kind: 'exemple',
        badge: 'trois points alignés dans un cube',
        formula: R`$ABCDEFGH$ est un cube. $M$ est le point où se coupent les diagonales du rectangle $ABGH$. Montre que $E$, $M$ et $C$ sont alignés.`,
        steps: [
          { tag: 'où est M ?', text: R`Les diagonales d'un rectangle se coupent en leur milieu : $M$ est le milieu de $[AG]$, donc $\vec{AM} = \dfrac{1}{2}\vec{AG}$` },
          { tag: 'Chasles', text: R`$\vec{EM} = \vec{EA} + \dfrac{1}{2}\vec{AG}$ et $\vec{AG} = \vec{AC} + \vec{CG} = \vec{AC} + \vec{AE}$` },
          { tag: 'regrouper', text: R`$\vec{EM} = \vec{EA} + \dfrac{1}{2}\vec{AC} + \dfrac{1}{2}\vec{AE}$ $= \dfrac{1}{2}\vec{EA} + \dfrac{1}{2}\vec{AC}$ $= \dfrac{1}{2}\vec{EC}$` },
        ],
        result: { tag: 'résultat', text: R`$\vec{EM} = \dfrac{1}{2}\vec{EC}$ : $E$, $M$ et $C$ sont alignés, et $M$ est le milieu de $[EC]$` },
      },
      { kind: 'subheading', text: 'Vecteurs coplanaires, points coplanaires' },
      {
        kind: 'intuition',
        label: 'Trois directions, c’est toute la place',
        text: R`Sur une feuille, deux directions suffisent pour aller partout : en avant et vers la droite. Dans l'espace, il en faut une troisième pour monter. Un vecteur qui s'écrit avec deux autres reste donc « à plat », dans leur plan.`,
      },
      {
        kind: 'definition',
        label: 'Vecteurs coplanaires, points coplanaires',
        items: [
          R`Soit $A$, $B$, $C$, $D$ quatre points de l'espace. Les vecteurs $\vec{AB}$, $\vec{AC}$ et $\vec{AD}$ sont **coplanaires** exactement quand les points $A$, $B$, $C$, $D$ sont dans un même plan.`,
          R`Autrement dit : trois vecteurs sont coplanaires quand leurs représentants qui partent d'un même point sont dans un même plan.`,
        ],
      },
      {
        kind: 'definition',
        label: 'Propriétés',
        items: [
          R`Soit $\vec{u}$ et $\vec{v}$ deux vecteurs non colinéaires. Le vecteur $\vec{w}$ est coplanaire à $\vec{u}$ et $\vec{v}$ exactement quand il existe deux réels $r$ et $s$ tels que $\vec{w} = r\vec{u} + s\vec{v}$.`,
          R`Soit $A$, $B$, $C$ trois points non alignés. Le point $D$ est dans le plan $(ABC)$ exactement quand il existe deux réels $r$ et $s$ tels que $\vec{AD} = r \cdot \vec{AB} + s \cdot \vec{AC}$.`,
        ],
      },
      { kind: 'illustration', illustration: figCoplanaires },
      {
        kind: 'attention',
        label: 'r et s peuvent être nuls',
        text: R`Si $D = A$, alors $\vec{AD} = \vec{0} = 0 \cdot \vec{AB} + 0 \cdot \vec{AC}$ : $r = s = 0$, et $D$ est bien dans le plan. Le vecteur nul est coplanaire à tous les vecteurs. Et il faut que $A$, $B$, $C$ ne soient pas alignés : sinon ils ne déterminent pas un seul plan.`,
      },
      {
        kind: 'astuce',
        label: 'Deux vecteurs sont toujours coplanaires',
        text: R`Dessine deux vecteurs à partir d'un même point $O$ : $\vec{OA}$ et $\vec{OB}$. Les trois points $O$, $A$, $B$ sont toujours dans un même plan. La question « coplanaires ? » ne se pose donc qu'à partir de trois vecteurs, ou de quatre points.`,
      },
      {
        kind: 'exemple',
        badge: 'coplanaires ou non dans un cube',
        formula: R`Dans le cube $OABCDEFG$, les vecteurs suivants sont-ils coplanaires ? (1) $\vec{OA}$, $2\vec{OB}$ et $-3\vec{OC}$ ; (2) $\vec{OA}$, $\vec{AE}$ et $\vec{FC}$ ; (3) $\vec{OB}$, $2\vec{DF}$ et $\vec{OC}$ ; (4) $\vec{OA}$, $\vec{OE}$ et $\vec{DG}$.`,
        steps: [
          { tag: '(1)', text: R`les trois flèches partent de $O$ et restent sur le sol : coplanaires` },
          { tag: '(2)', text: R`$\vec{FC} = -\vec{OA} - \vec{AE}$ : il s'écrit avec les deux autres, coplanaires` },
          { tag: '(3)', text: R`$\vec{DF} = \vec{OB}$ : les trois vecteurs sont parallèles au sol, coplanaires` },
          { tag: '(4)', text: R`$\vec{OA}$ et $\vec{OE}$ sont dans la face $OAED$, mais $\vec{DG}$ en sort : non coplanaires` },
        ],
        result: { tag: 'résultat', text: R`coplanaires en (1), (2) et (3) ; non coplanaires en (4)` },
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — deux droites sécantes donnent quatre points coplanaires',
        blocks: [
          {
            kind: 'para',
            text: R`Cinq points $A$, $B$, $C$, $D$, $E$ de l'espace vérifient $\vec{AE} + 2\vec{BE} = \vec{0}$ et $\vec{CE} + 3\vec{DE} = \vec{0}$. Montrons que $A$, $B$, $C$ et $D$ sont coplanaires.`,
          },
          {
            kind: 'para',
            text: R`$\vec{AE} = -2\vec{BE} = 2\vec{EB}$ : $\vec{AE}$ et $\vec{EB}$ sont colinéaires, donc $E$ est sur la droite $(AB)$. De même, $\vec{CE} = 3\vec{ED}$ : $E$ est sur la droite $(CD)$.`,
          },
          {
            kind: 'para',
            text: R`Les droites $(AB)$ et $(CD)$ se coupent en $E$. Deux droites sécantes déterminent un plan ([[4e/geometrie-dans-espace#determiner-plan]]). Ce plan contient $A$, $B$, $C$ et $D$.`,
          },
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — quatre points coplanaires dans un tétraèdre',
        blocks: [
          {
            kind: 'para',
            text: R`$SABC$ est un tétraèdre. On place $D$, $E$, $F$, $G$ tels que $\vec{SD} = \dfrac{2}{3}\vec{SA}$, $\vec{AE} = \dfrac{1}{3}\vec{AB}$, $\vec{BF} = \dfrac{2}{3}\vec{BC}$ et $\vec{CG} = \dfrac{1}{3}\vec{CS}$.`,
          },
          { kind: 'illustration', illustration: figTetraedre },
          {
            kind: 'para',
            text: R`**Le vecteur** $\vec{DE}$. $\vec{DE} = \vec{DA} + \vec{AE}$ $= \dfrac{1}{3}\vec{SA} + \dfrac{1}{3}\vec{AB}$ $= \dfrac{1}{3}\vec{SB}$, par Chasles.`,
          },
          {
            kind: 'para',
            text: R`**Le vecteur** $\vec{GF}$. $\vec{GF} = \vec{GC} + \vec{CF}$ $= \dfrac{1}{3}\vec{SC} + \dfrac{1}{3}\vec{CB}$ $= \dfrac{1}{3}\vec{SB}$.`,
          },
          {
            kind: 'para',
            text: R`Donc $\vec{DE} = \vec{GF}$ : $DEFG$ est un parallélogramme. Un parallélogramme est plan : $D$, $E$, $F$ et $G$ sont coplanaires.`,
          },
          {
            kind: 'para',
            text: R`**En plus.** $\vec{SB}$ est colinéaire à $\vec{DE}$, et $\vec{EF} = \dfrac{2}{3}\vec{AC}$. Les droites $(SB)$ et $(AC)$ sont donc parallèles au plan $(DEF)$.`,
          },
        ],
      },
      {
        kind: 'atelier',
        tag: 'coplanaires-widget',
        label: 'Manipule toi-même : trois vecteurs coplanaires ou non ?',
        caption:
          'Les vecteurs u et v partent de O et définissent un plan, dessiné en violet. Règle les trois nombres de w (ses composantes, point [[#composantes]]). ' +
          'Quand w est dans ce plan, l\'atelier donne r et s tels que w = r·u + s·v. Sinon, w « sort » du plan. ' +
          'Le bouton « Rendre coplanaire » ramène w dans le plan. Fais tourner la figure pour bien voir.',
      },
      {
        kind: 'historique',
        titre: 'Grassmann, le professeur que personne ne lisait',
        text: R`En 1844, **Hermann Grassmann**, professeur de lycée à Stettin, publie un livre étonnant. Il y calcule avec des flèches, comme toi. Il explique aussi quand des vecteurs « dépendent » les uns des autres : l'un s'écrit avec les autres. On dit aujourd'hui qu'ils sont linéairement dépendants. Personne ou presque ne le comprend. Déçu, il se tourne vers les langues anciennes. Son idée de vecteurs dépendants est aujourd'hui partout en mathématiques.`,
        image: {
          src: '/images/historique/grassmann.jpg',
          alt: 'Portrait de Hermann Grassmann',
          caption: "Hermann Grassmann (1809–1877), photographie d'époque.",
        },
      },
      {
        kind: 'application',
        titre: 'Pourquoi un tabouret à trois pieds ne boite jamais',
        text: R`Les bouts des trois pieds d'un tabouret sont trois points. Trois points non alignés sont toujours dans un même plan : le tabouret touche le sol par ses trois pieds. Une table a quatre pieds. Leurs bouts $A$, $B$, $C$ et $D$ doivent être coplanaires : il faut $\vec{AD} = r\vec{AB} + s\vec{AC}$. Si un pied est un tout petit peu trop court, $D$ sort du plan $(ABC)$ : la table boite. C'est pour cela que les photographes utilisent un trépied.`,
        domaines: ['Mobilier', 'Photographie'],
      },
    ],
  },
]
