import type { ChapterSection } from '../../../types'
import {
  figDeuxPlans, figPercee, figToit, figTroisParallelesDistincts, figDeuxConfondusUnParallele, figTroisConfondus,
  figDeuxConfondusUnSecant, figDeuxParallelesUnSecant, figPrisme, figDroiteCommune, figUnPoint, figSectionCube, figTetra,
} from './figures'

/**
 * 6e (4h) — Géométrie analytique de l'espace, partie « Intersections et systèmes » (points 8 à 12).
 * Manuel 4h : explorations 6 (trois plans) et 7 (méthode de Gauss pas à pas), synthèses 9 (intersection de deux plans),
 * 10 (positions de trois plans, figures redessinées), 11 (matrice du système, transformations élémentaires, matrice
 * échelonnée, étapes), 12 (interprétation des solutions), 13 (résoudre un problème), exercices 10 série 3 a, 15, 16 b, 18,
 * 19, 20, 24 à 26 (reformulés, nombres recalculés : `scratchpad/6e4h/ch4/cours/calculs.py`). Erreur du manuel corrigée
 * sans la recopier : la troisième transformation élémentaire demande un multiple NON NUL de la ligne remplacée (le
 * multiple de l'autre ligne peut être n'importe lequel). Ex. 15 f : « z = 4 − r » dans d₂ est une coquille (deux
 * paramètres) ; non repris. Notation des transformations comme en 5e (6h) : `L_2 \leftarrow L_2 - 2L_1` (lu « est
 * remplacé par » ; `\to` se lit « tend vers ») ; l'astuce « Lire les flèches » dit que le manuel écrit L₂ → L₂ − 2L₁.
 * Retirés de la 5e (6h) : déterminants, règle de Cramer, discussion d'un système avec paramètre, distances,
 * perpendiculaire commune, systèmes rectangulaires. Ateliers : `trois-plans-widget` (4e) et `systeme-trois-plans-widget`
 * (5e 6h), repris tels quels. Cartes (provisoires) : 64gen44, 64gen50, 64gen51 (point 8), 64gen52 (point 10), 64gen53,
 * 64gen54 (point 11), 64gen55 détective (point 12).
 */

const R = String.raw
const CH = '6e-4h'
const OU = '6e (4h) → « 4. Géométrie analytique de l\'espace »'

export const sectionsSystemes: ChapterSection[] = [
  // ───────────────────────────── point 8 ─────────────────────────────
  {
    id: 'intersection-deux-plans',
    number: 8,
    title: 'Intersection de deux plans, point de percée, deux droites',
    kicker: 'chercher les points communs en résolvant un système',
    titreCourt: 'Intersections',
    partie: 'Intersections et systèmes',
    essentiel: [
      R`Deux plans non parallèles sont sécants : ils ont une droite commune. Le système de leurs deux équations est une paire d'équations cartésiennes de cette droite.`,
      R`Pour le **point de percée** d'une droite dans un plan, on remplace $x$, $y$ et $z$ des équations paramétriques de la droite dans l'équation du plan.`,
      R`Deux droites de l'espace sont parallèles, sécantes ou gauches. On cherche des valeurs des deux paramètres qui donnent le même point.`,
    ],
    enTroisPhrases: [
      R`Deux plans non parallèles se coupent suivant une droite.`,
      R`Pour ses équations paramétriques, on donne une valeur $r$ à une inconnue et on calcule les deux autres.`,
      R`Une droite perce un plan en un point : on remplace ses équations dans celle du plan.`,
    ],
    cartes: [
      { question: R`Que décrit le système $\begin{cases} 2x + y - z - 3 = 0 \\ x + y + z - 1 = 0 \end{cases}$ ?`, reponse: R`La droite commune aux deux plans, qui ne sont pas parallèles : $(2\,;-1\,;0) + r\,(2\,;-3\,;1)$.` },
      { question: R`Comment trouve-t-on le point de percée d'une droite dans un plan ?`, reponse: R`On remplace $x$, $y$, $z$ des équations paramétriques de la droite dans l'équation du plan, on trouve $r$, puis le point.` },
      { question: R`L'équation en $r$ devient $0r = 14$. Que conclure ?`, reponse: R`Aucun point commun : la droite est parallèle au plan, sans être dedans.` },
      { question: R`Que sont deux droites gauches ?`, reponse: R`Deux droites qui ne sont pas dans un même plan : ni parallèles, ni sécantes.` },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`Deux plans distincts sont parallèles ou sécants. Le point [[#parallelisme-orthogonalite]] permet de le voir sur leurs équations. S'ils sont sécants, leurs points communs forment une droite.`,
      },
      { kind: 'illustration', illustration: figDeuxPlans },
      {
        kind: 'definition',
        label: 'Intersection de deux plans',
        items: [
          R`Soit deux plans non parallèles $\pi \equiv ax + by + cz + d = 0$ et $\pi' \equiv a'x + b'y + c'z + d' = 0$. On a donc $(a\,;b\,;c) \neq k\,(a'\,;b'\,;c')$.`,
          R`Les deux plans sont sécants et ont une droite commune $i$. Le système des deux équations est une paire d'équations cartésiennes de $i$ : $i \equiv \begin{cases} ax + by + cz + d = 0 \\ a'x + b'y + c'z + d' = 0 \end{cases}$`,
          R`Ce système de deux équations à trois inconnues a une infinité de solutions : les points de la droite commune.`,
          R`Il faut deux équations cartésiennes de plans pour définir une droite : on la voit toujours comme l'intersection de deux plans.`,
        ],
      },
      {
        kind: 'methode',
        label: 'Méthode — des équations paramétriques de la droite commune',
        items: [
          R`Donne une valeur $r$ à une des inconnues, par exemple $z = r$.`,
          R`Il reste un système de deux équations en $x$ et $y$. Résous-le par combinaisons ou par substitution, comme en 4e ([[4e/geometrie-analytique-plane#intersection]]).`,
          R`Écris $x$, $y$ et $z$ en fonction de $r$. Les nombres devant $r$ donnent un vecteur directeur de la droite.`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'la droite commune à deux plans',
        formula: R`Écris des équations paramétriques de la droite d'intersection des plans $\alpha \equiv 2x + y - z - 3 = 0$ et $\beta \equiv x + y + z - 1 = 0$.`,
        steps: [
          { tag: 'poser z = r', text: R`$\begin{cases} 2x + y = 3 + r \\ x + y = 1 - r \end{cases}$` },
          { tag: 'soustraire', text: R`La première moins la seconde : $x = 2 + 2r$.` },
          { tag: 'revenir à y', text: R`$y = 1 - r - x = -1 - 3r$.` },
          { tag: 'contrôle', text: R`Avec $r = 1$ : $(4\,;-4\,;1)$. $8 - 4 - 1 - 3 = 0$ ✓ et $4 - 4 + 1 - 1 = 0$ ✓.` },
        ],
        result: { tag: 'droite d’intersection', text: R`$i \equiv \begin{cases} x = 2 + 2r \\ y = -1 - 3r \\ z = r \end{cases}$, de vecteur directeur $\begin{pmatrix} 2 \\ -3 \\ 1 \end{pmatrix}$` },
      },
      {
        kind: 'exemple',
        badge: 'un plan du repère et un autre plan',
        formula: R`Écris des équations paramétriques et cartésiennes de la droite d'intersection du plan $xOy$ et du plan $\pi \equiv 3x - 2y + z = 1$.`,
        steps: [
          { tag: 'le plan xOy', text: R`Son équation est $z = 0$. La droite vérifie $z = 0$ et $3x - 2y = 1$.` },
          { tag: 'un paramètre', text: R`Avec $x = 1 + 2r$ : $2y = 3x - 1 = 2 + 6r$, donc $y = 1 + 3r$.` },
        ],
        result: { tag: 'résultat', text: R`$\begin{cases} x = 1 + 2r \\ y = 1 + 3r \\ z = 0 \end{cases}$ et $\begin{cases} 3x - 2y = 1 \\ z = 0 \end{cases}$` },
      },
      {
        kind: 'exemple',
        badge: 'une droite incluse dans un plan',
        formula: R`Vérifie que la droite $d \equiv \begin{cases} 5x - 3y + 2z - 5 = 0 \\ 2x - y - z - 1 = 0 \end{cases}$ est incluse dans le plan $\pi \equiv 4x - 3y + 7z - 7 = 0$.`,
        steps: [
          { tag: 'poser z = r', text: R`$2x - y = 1 + r$ donne $y = 2x - 1 - r$. Puis $5x - 6x + 3 + 3r + 2r = 5$, donc $x = -2 + 5r$ et $y = -5 + 9r$.` },
          { tag: 'remplacer dans π', text: R`$4(-2 + 5r) - 3(-5 + 9r) + 7r - 7$ $= -8 + 20r + 15 - 27r + 7r - 7$.` },
          { tag: 'lire', text: R`Les termes en $r$ s'annulent et il reste $0 = 0$ : l'égalité est vraie pour tous les $r$.` },
        ],
        result: { tag: 'résultat', text: R`tous les points de $d$ sont dans $\pi$ : $d$ est incluse dans $\pi$` },
      },
      {
        kind: 'application',
        titre: 'Le faîtage d’un toit',
        text: R`Un toit à deux pans est formé de deux plans sécants. Dans un repère placé sur la maison, en mètres, on a $\alpha \equiv x + z = 5$ et $\beta \equiv -x + z = 1$. En additionnant les deux équations, $2z = 6$, donc $z = 3$. Puis $x = 2$. L'ordonnée $y$, elle, est libre. La droite commune est le **faîtage**, la poutre du haut : $x = 2$ et $z = 3$, parallèle à l'axe $Oy$.`,
        domaines: ['Construction', 'Architecture'],
        illustrations: [figToit],
      },
      { kind: 'subheading', text: 'Le point de percée d’une droite dans un plan' },
      {
        kind: 'para',
        text: R`En 4e, tu as construit le point de percée d'une droite dans un plan ([[4e/geometrie-dans-espace#percee]]). Avec les équations, un calcul suffit. On remplace les coordonnées d'un point de la droite, écrites avec le paramètre, dans l'équation du plan.`,
      },
      { kind: 'illustration', illustration: figPercee },
      {
        kind: 'methode',
        label: 'Méthode — intersection d’une droite et d’un plan',
        items: [
          R`Écris des équations paramétriques de la droite et une équation cartésienne du plan.`,
          R`Remplace $x$, $y$ et $z$ dans l'équation du plan. Il reste une équation du premier degré en $r$.`,
          R`**Une solution** : la droite perce le plan. Remets $r$ dans les équations paramétriques pour obtenir le point de percée.`,
          R`**Aucune solution** ($0r = k$, avec $k \neq 0$) : la droite est parallèle au plan. **Tous les réels** ($0r = 0$) : elle est incluse dans le plan.`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'le point de percée de la droite AB',
        formula: R`Détermine le point de percée de la droite $AB$, avec $A(-2\,;1\,;2)$ et $B(0\,;3\,;2)$, dans le plan $\pi \equiv 2x - y + 3z - 2 = 0$.`,
        steps: [
          { tag: 'la droite', text: R`$\vec{AB}\begin{pmatrix} 2 \\ 2 \\ 0 \end{pmatrix}$, donc $x = -2 + 2k$, $y = 1 + 2k$ et $z = 2$.` },
          { tag: 'remplacer', text: R`$2(-2 + 2k) - (1 + 2k) + 6 - 2 = 0$, soit $2k - 1 = 0$, donc $k = \dfrac{1}{2}$.` },
          { tag: 'le point', text: R`$x = -1$, $y = 2$, $z = 2$. Contrôle : $-2 - 2 + 6 - 2 = 0$ ✓.` },
        ],
        result: { tag: 'point de percée', text: R`$I(-1\,;2\,;2)$` },
      },
      {
        kind: 'exemple',
        badge: 'les points de percée dans les plans du repère',
        formula: R`Détermine les points de percée de la droite $d \equiv \begin{cases} 2x + y - z = 3 \\ x + y + z = -1 \end{cases}$ dans les trois plans du repère.`,
        steps: [
          { tag: 'plan xOy (z = 0)', text: R`$2x + y = 3$ et $x + y = -1$ : $x = 4$, $y = -5$.` },
          { tag: 'plan yOz (x = 0)', text: R`$y - z = 3$ et $y + z = -1$ : $y = 1$, $z = -2$.` },
          { tag: 'plan xOz (y = 0)', text: R`$2x - z = 3$ et $x + z = -1$ : $3x = 2$, donc $x = \dfrac{2}{3}$ et $z = -\dfrac{5}{3}$.` },
        ],
        result: { tag: 'résultat', text: R`$(4\,;-5\,;0)$, $(0\,;1\,;-2)$ et $\left(\dfrac{2}{3}\,;0\,;-\dfrac{5}{3}\right)$` },
      },
      { kind: 'subheading', text: 'Deux droites de l’espace' },
      {
        kind: 'para',
        text: R`Dans un plan, deux droites non parallèles se coupent toujours. Dans l'espace, non : elles peuvent être **gauches**. Pour le savoir, on cherche un point commun : des valeurs des deux paramètres qui donnent les mêmes coordonnées.`,
      },
      {
        kind: 'methode',
        label: 'Méthode — position de deux droites',
        items: [
          R`Compare les vecteurs directeurs. S'ils sont colinéaires, les droites sont parallèles : confondues si un point de l'une est sur l'autre, distinctes sinon.`,
          R`Sinon, égale les coordonnées : trois équations, deux inconnues $r$ et $s$. Résous avec deux équations, puis teste la troisième.`,
          R`La troisième est vérifiée : les droites sont **sécantes** en un point. Elle ne l'est pas : elles sont **gauches**.`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'sécantes ou gauches ?',
        formula: R`(a) $d_1 \equiv x - 1 = \dfrac{y - 1}{2} = \dfrac{z - 1}{3}$ et $d_2 \equiv \dfrac{x - 2}{2} = y - 3 = \dfrac{z - 4}{4}$. (b) $d_1 \equiv \begin{cases} x = 3 + r \\ y = r \\ z = 1 + 3r \end{cases}$ et $d_2 \equiv x - 4 = \dfrac{y + 1}{6} = 4 - z$.`,
        steps: [
          { tag: '(a) paramétriques', text: R`$d_1$ : $(1 + r\,;1 + 2r\,;1 + 3r)$ ; $d_2$ : $(2 + 2s\,;3 + s\,;4 + 4s)$. Directeurs $(1\,;2\,;3)$ et $(2\,;1\,;4)$, non colinéaires.` },
          { tag: '(a) x et y', text: R`$1 + r = 2 + 2s$ et $1 + 2r = 3 + s$ donnent $s = 0$ et $r = 1$.` },
          { tag: '(a) z', text: R`$1 + 3 = 4$ et $4 + 0 = 4$ ✓ : le point commun est $(2\,;3\,;4)$.` },
          { tag: '(b) paramétriques', text: R`$d_2$ : $(4 + s\,;-1 + 6s\,;4 - s)$. Directeurs $(1\,;1\,;3)$ et $(1\,;6\,;-1)$, non colinéaires.` },
          { tag: '(b) x et y', text: R`$3 + r = 4 + s$ et $r = -1 + 6s$ donnent $s = \dfrac{2}{5}$ et $r = \dfrac{7}{5}$.` },
          { tag: '(b) z', text: R`$1 + \dfrac{21}{5} = \dfrac{26}{5}$, mais $4 - \dfrac{2}{5} = \dfrac{18}{5}$ ✗ : aucun point commun.` },
        ],
        result: { tag: 'résultat', text: R`(a) sécantes en $(2\,;3\,;4)$ ; (b) gauches` },
      },
      {
        kind: 'exemple',
        badge: 'deux droites parallèles',
        formula: R`Quelle est la position des droites $d_1 \equiv \begin{cases} x = 3 + 2r \\ y = -1 + r \\ z = 1 - r \end{cases}$ et $d_2 \equiv \begin{cases} x = -1 + 4s \\ y = 2s \\ z = 4 - 2s \end{cases}$ ?`,
        steps: [
          { tag: 'directeurs', text: R`$\begin{pmatrix} 4 \\ 2 \\ -2 \end{pmatrix} = 2 \cdot \begin{pmatrix} 2 \\ 1 \\ -1 \end{pmatrix}$ : colinéaires, les droites sont parallèles.` },
          { tag: 'un point de d₁ sur d₂ ?', text: R`$(3\,;-1\,;1)$ : $-1 + 4s = 3$ donne $s = 1$, mais alors $y = 2 \neq -1$.` },
        ],
        result: { tag: 'résultat', text: R`parallèles distinctes` },
      },
      {
        kind: 'entrainement',
        title: 'Droite donnée par deux plans',
        generatorId: '64gen44',
        description: ['Passe des équations cartésiennes d’une droite, intersection de deux plans, à ses équations paramétriques.'],
        chantier: CH,
        whereLabel: OU,
      },
      {
        kind: 'entrainement',
        title: 'Droite et plan : point de percée',
        generatorId: '64gen50',
        description: ['Trouve le point de percée d’une droite dans un plan. Dis si la droite est parallèle au plan ou incluse dans le plan.'],
        chantier: CH,
        whereLabel: OU,
      },
      {
        kind: 'entrainement',
        title: 'Deux droites de l’espace',
        generatorId: '64gen51',
        description: ['Dis si deux droites de l’espace sont sécantes, parallèles ou gauches. Trouve leur point commun.'],
        chantier: CH,
        whereLabel: OU,
      },
    ],
  },

  // ───────────────────────────── point 9 ─────────────────────────────
  {
    id: 'trois-plans',
    number: 9,
    title: 'Positions relatives de trois plans',
    kicker: 'parallèles, sécants deux à deux, une droite ou un point commun',
    titreCourt: 'Trois plans',
    partie: 'Intersections et systèmes',
    essentiel: [
      R`Deux plans distincts sont parallèles ou sécants. Pour trois plans, on regarde où est le troisième par rapport aux deux premiers.`,
      R`Trois plans peuvent n'avoir aucun point commun, avoir un seul point commun, une droite commune, ou être confondus.`,
    ],
    enTroisPhrases: [
      R`Deux plans distincts sont soit parallèles, soit sécants suivant une droite.`,
      R`Avec un troisième plan, on compte huit positions possibles.`,
      R`Les points communs aux trois plans : aucun, un point, une droite ou tout un plan.`,
    ],
    cartes: [
      { question: R`Quelles sont les positions de deux plans distincts ?`, reponse: R`Parallèles ou sécants (ils ont alors une droite commune).` },
      { question: R`Trois plans sécants deux à deux peuvent-ils n'avoir aucun point commun ?`, reponse: R`Oui : quand leurs trois droites d'intersection sont parallèles, comme le sol et les deux pans d'une tente.` },
      { question: R`Deux plans parallèles distincts et un troisième qui les coupe : points communs ?`, reponse: R`Aucun. Le troisième plan coupe les deux autres suivant deux droites parallèles.` },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`Deux plans distincts sont parallèles ou sécants. Pour trois plans, on examine la position du troisième par rapport aux deux premiers. Tu as déjà rencontré ces positions en 4e ([[4e/geometrie-dans-espace#trois-plans]]).`,
      },
      {
        kind: 'intuition',
        label: 'Les faces d’une boîte',
        text: R`Prends une boîte en carton. Deux faces opposées sont dans des plans parallèles. Deux faces voisines sont dans des plans sécants : leur arête commune est sur leur droite d'intersection. Un coin de la boîte est le seul point commun à trois faces.`,
      },
      { kind: 'subheading', text: 'Les trois plans sont parallèles' },
      { kind: 'illustrationGroup', items: [figTroisParallelesDistincts, figDeuxConfondusUnParallele, figTroisConfondus] },
      { kind: 'subheading', text: 'Deux plans seulement sont parallèles' },
      { kind: 'illustrationGroup', items: [figDeuxConfondusUnSecant, figDeuxParallelesUnSecant] },
      { kind: 'subheading', text: 'Aucun plan n’est parallèle à un autre' },
      { kind: 'illustrationGroup', items: [figPrisme, figDroiteCommune, figUnPoint] },
      {
        kind: 'featureTable',
        caption: 'Les huit positions de trois plans et leurs points communs.',
        headers: ['Les trois plans', 'Points communs'],
        rows: [
          ['parallèles distincts', 'aucun'],
          ['deux confondus, le troisième parallèle et distinct', 'aucun'],
          ['confondus', 'tout le plan'],
          ['deux confondus, le troisième sécant', 'une droite'],
          ['deux parallèles distincts, le troisième sécant', 'aucun (deux droites parallèles)'],
          ['sécants deux à deux suivant trois droites parallèles', 'aucun'],
          ['sécants, avec une droite commune', 'une droite'],
          ['sécants, avec un seul point commun', 'un point'],
        ],
      },
      {
        kind: 'exemple',
        badge: 'lire la position sur les équations',
        formula: R`Quelle est la position des trois plans ? (a) $\alpha \equiv x + y + z = 1$, $\beta \equiv 2x + 2y + 2z = 5$ et $\gamma \equiv x - y = 0$. (b) $\alpha \equiv x + y + z = 1$, $\beta \equiv 2x + 2y + 2z = 2$ et $\gamma \equiv 3x + 3y + 3z = 6$.`,
        steps: [
          { tag: '(a) α et β', text: R`$(2\,;2\,;2) = 2 \cdot (1\,;1\,;1)$, mais $5 \neq 2 \cdot 1$ : parallèles distincts.` },
          { tag: '(a) γ', text: R`$(1\,;-1\,;0)$ n'est pas colinéaire à $(1\,;1\,;1)$ : $\gamma$ coupe $\alpha$ et $\beta$.` },
          { tag: '(b)', text: R`$\beta$ vaut $2$ fois $\alpha$, termes indépendants compris : $\alpha = \beta$. Et $6 \neq 3 \cdot 1$ : $\gamma$ est parallèle et distinct.` },
        ],
        result: { tag: 'résultat', text: R`(a) deux plans parallèles distincts coupés par le troisième ; (b) deux plans confondus et un plan parallèle distinct. Aucun point commun dans les deux cas.` },
      },
      {
        kind: 'atelier',
        tag: 'trois-plans-widget',
        label: 'Manipule toi-même : la position de trois plans',
        caption:
          'Choisis une position de trois plans : un seul point commun, trois droites parallèles, une droite commune, deux plans parallèles coupés par un troisième. ' +
          'Fais tourner la scène pour bien voir les droites d’intersection.',
      },
    ],
  },

  // ───────────────────────────── point 10 ─────────────────────────────
  {
    id: 'methode-gauss',
    number: 10,
    title: 'Résoudre un système par la méthode de Gauss',
    kicker: 'matrice du système, zéros sous la diagonale, puis on remonte',
    titreCourt: 'Méthode de Gauss',
    partie: 'Intersections et systèmes',
    essentiel: [
      R`La **matrice du système** contient les coefficients des inconnues et, après un trait vertical, les **termes indépendants**. Chaque ligne correspond à une équation.`,
      R`Par des **transformations élémentaires** sur les lignes, on obtient une **matrice échelonnée** : des zéros sous la diagonale. On trouve ensuite les inconnues en remontant.`,
    ],
    enTroisPhrases: [
      R`La **méthode de Gauss** travaille sur la **matrice du système**, ligne par ligne.`,
      R`On combine les lignes pour faire apparaître des zéros sous la diagonale.`,
      R`La dernière ligne donne $z$ ; on remonte ensuite pour trouver $y$, puis $x$.`,
    ],
    cartes: [
      { question: R`Écris la matrice du système $\begin{cases} x + y + z = 6 \\ 2x - y + 3z = 8 \\ 2x - 2y + z = -5 \end{cases}$.`, reponse: R`$\left(\begin{array}{ccc|c} 1 & 1 & 1 & 6 \\ 2 & -1 & 3 & 8 \\ 2 & -2 & 1 & -5 \end{array}\right)$` },
      { question: R`Que fait la transformation $L_2 \leftarrow L_2 - 2L_1$ ?`, reponse: R`Elle remplace la ligne $2$ par la ligne $2$ moins deux fois la ligne $1$.` },
      { question: R`Quelles sont les trois transformations élémentaires ?`, reponse: R`Permuter deux lignes. Multiplier une ligne par un réel non nul. Remplacer une ligne par un multiple non nul d'elle-même plus un multiple d'une autre ligne.` },
      { question: R`Qu'est-ce qu'une matrice échelonnée ?`, reponse: R`Une matrice du système avec un triangle de zéros en bas à gauche, sous la diagonale.` },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`Pour trouver les points communs à trois plans, on résout un système de trois équations à trois inconnues. Tu connais la méthode des combinaisons et la méthode de substitution ([[4e/geometrie-analytique-plane#intersection]]). Le mathématicien allemand Carl Friedrich Gauss (1777-1855) a rendu célèbre une méthode très régulière.`,
      },
      {
        kind: 'definition',
        label: 'Matrice, matrice du système, matrice échelonnée',
        items: [
          R`Une **matrice** est un tableau de nombres. Chaque nombre y a une place précise : une ligne et une colonne.`,
          R`La **matrice d'un système** garde seulement les coefficients des inconnues et les **termes indépendants**. Chaque ligne correspond à une équation écrite sous la forme $ax + by + cz = d$. Un trait vertical sépare les coefficients des termes indépendants.`,
          R`Par exemple, $\begin{cases} 2x + 3y + 4z = 53 \\ 3x + 5y - 4z = 2 \\ 4x + 7y - 2z = 31 \end{cases}$ a pour matrice $\left(\begin{array}{ccc|c} 2 & 3 & 4 & 53 \\ 3 & 5 & -4 & 2 \\ 4 & 7 & -2 & 31 \end{array}\right)$.`,
          R`Une **matrice échelonnée** a la forme $\left(\begin{array}{ccc|c} \ast & \ast & \ast & \ast \\ 0 & \ast & \ast & \ast \\ 0 & 0 & \ast & \ast \end{array}\right)$ : un triangle de zéros en bas à gauche.`,
        ],
      },
      {
        kind: 'definition',
        label: 'Systèmes équivalents et transformations élémentaires',
        items: [
          R`Deux systèmes sont **équivalents** quand ils ont les mêmes solutions. Pour résoudre, on transforme le système en systèmes équivalents, jusqu'à lire la solution.`,
          R`Les **transformations élémentaires** sur les lignes de la matrice donnent toujours un système équivalent :`,
          R`(1) permuter deux lignes ; (2) multiplier ou diviser une ligne par un réel non nul ;`,
          R`(3) remplacer une ligne par la somme d'un multiple **non nul** de cette ligne et d'un multiple d'une autre ligne.`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'les trois transformations élémentaires',
        formula: R`Applique chaque transformation élémentaire à la matrice $\left(\begin{array}{ccc|c} 1 & -1 & 1 & 7 \\ 1 & 1 & -1 & 1 \\ -1 & 1 & 1 & 3 \end{array}\right)$.`,
        steps: [
          { tag: 'on permute L₂ et L₃', text: R`$\left(\begin{array}{ccc|c} 1 & -1 & 1 & 7 \\ -1 & 1 & 1 & 3 \\ 1 & 1 & -1 & 1 \end{array}\right)$` },
          { tag: 'L₂ ← 2L₂', text: R`$\left(\begin{array}{ccc|c} 1 & -1 & 1 & 7 \\ 2 & 2 & -2 & 2 \\ -1 & 1 & 1 & 3 \end{array}\right)$ : la deuxième ligne a été doublée.` },
          { tag: 'L₂ ← L₁ + 2L₂', text: R`$\left(\begin{array}{ccc|c} 1 & -1 & 1 & 7 \\ 3 & 1 & -1 & 9 \\ -1 & 1 & 1 & 3 \end{array}\right)$ : la ligne $1$ plus le double de la ligne $2$.` },
        ],
        result: { tag: 'à retenir', text: R`chaque nouvelle matrice correspond à un système équivalent au premier` },
      },
      {
        kind: 'piege',
        label: 'La ligne remplacée garde un multiple non nul',
        text: R`Dans la troisième transformation, la ligne qu'on remplace doit être multipliée par un réel **non nul**. Le multiple de l'autre ligne, lui, peut être n'importe quel réel. Avec $L_2 \leftarrow 0L_2 + L_1$, la deuxième équation disparaîtrait : le système ne serait plus équivalent.`,
      },
      {
        kind: 'methode',
        label: 'Méthode de Gauss : les étapes',
        items: [
          R`Mets toutes les équations sous la forme $ax + by + cz = d$. Le coefficient de $x$ dans la première équation doit être non nul ; sinon, permute deux équations.`,
          R`Construis la matrice du système.`,
          R`Construis la matrice échelonnée par des transformations élémentaires. D'abord des zéros dans la première colonne, sous la ligne $1$. Puis un zéro dans la deuxième colonne de la ligne $3$.`,
          R`Écris le système de la matrice échelonnée. Trouve la ou les solutions en remontant : la dernière équation, puis celle du dessus, puis la première.`,
          R`Vérifie en remplaçant les inconnues par leurs valeurs dans les équations de départ.`,
        ],
      },
      {
        kind: 'astuce',
        label: 'Lire les flèches',
        text: R`$L_2 \leftarrow L_2 - 2L_1$ se lit « la ligne 2 est remplacée par la ligne 2 moins deux fois la ligne 1 ». Certains livres écrivent la flèche dans l'autre sens : L₂ → L₂ − 2L₁. Les deux notations disent la même chose.`,
      },
      {
        kind: 'exemple',
        badge: 'Gauss pas à pas',
        formula: R`Résous $\begin{cases} x + y + z = 6 \\ 2x - y + 3z = 8 \\ 2x - 2y + z = -5 \end{cases}$ par la méthode de Gauss.`,
        steps: [
          { tag: 'matrice du système', text: R`$\left(\begin{array}{ccc|c} 1 & 1 & 1 & 6 \\ 2 & -1 & 3 & 8 \\ 2 & -2 & 1 & -5 \end{array}\right)$` },
          { tag: 'L₂ ← L₂ − 2L₁ et L₃ ← L₃ − 2L₁', text: R`$\left(\begin{array}{ccc|c} 1 & 1 & 1 & 6 \\ 0 & -3 & 1 & -4 \\ 0 & -4 & -1 & -17 \end{array}\right)$` },
          { tag: 'L₃ ← 3L₃ − 4L₂', text: R`$\left(\begin{array}{ccc|c} 1 & 1 & 1 & 6 \\ 0 & -3 & 1 & -4 \\ 0 & 0 & -7 & -35 \end{array}\right)$ : la matrice est échelonnée.` },
          { tag: 'le système échelonné', text: R`$\begin{cases} x + y + z = 6 \\ -3y + z = -4 \\ -7z = -35 \end{cases}$` },
          { tag: 'remonter', text: R`$z = 5$. Puis $-3y + 5 = -4$ donne $y = 3$. Enfin $x = 6 - 3 - 5 = -2$.` },
          { tag: 'vérifier', text: R`$-2 + 3 + 5 = 6$ ✓ ; $-4 - 3 + 15 = 8$ ✓ ; $-4 - 6 + 5 = -5$ ✓.` },
        ],
        result: { tag: 'solution unique', text: R`$S = \{(-2\,;3\,;5)\}$` },
      },
      {
        kind: 'exemple',
        badge: 'Gauss avec des coefficients plus grands',
        formula: R`Résous $\begin{cases} 2x + 3y + 4z = 53 \\ 3x + 5y - 4z = 2 \\ 4x + 7y - 2z = 31 \end{cases}$ par la méthode de Gauss.`,
        steps: [
          { tag: 'L₂ ← 2L₂ − 3L₁ et L₃ ← L₃ − 2L₁', text: R`$\left(\begin{array}{ccc|c} 2 & 3 & 4 & 53 \\ 0 & 1 & -20 & -155 \\ 0 & 1 & -10 & -75 \end{array}\right)$` },
          { tag: 'L₃ ← L₃ − L₂', text: R`$\left(\begin{array}{ccc|c} 2 & 3 & 4 & 53 \\ 0 & 1 & -20 & -155 \\ 0 & 0 & 10 & 80 \end{array}\right)$` },
          { tag: 'remonter', text: R`$10z = 80$ donne $z = 8$. Puis $y = -155 + 160 = 5$. Enfin $2x = 53 - 15 - 32 = 6$, donc $x = 3$.` },
        ],
        result: { tag: 'solution unique', text: R`$S = \{(3\,;5\,;8)\}$` },
      },
      {
        kind: 'exemple',
        badge: 'Gauss avec une solution en fractions',
        formula: R`Résous $\begin{cases} x - y + 2z = 1 \\ x + 12y + z = 5 \\ 3x - 12y + 8z = 1 \end{cases}$ par la méthode de Gauss.`,
        steps: [
          { tag: 'L₂ ← L₂ − L₁ et L₃ ← L₃ − 3L₁', text: R`$\left(\begin{array}{ccc|c} 1 & -1 & 2 & 1 \\ 0 & 13 & -1 & 4 \\ 0 & -9 & 2 & -2 \end{array}\right)$` },
          { tag: 'L₃ ← 13L₃ + 9L₂', text: R`$\left(\begin{array}{ccc|c} 1 & -1 & 2 & 1 \\ 0 & 13 & -1 & 4 \\ 0 & 0 & 17 & 10 \end{array}\right)$` },
          { tag: 'remonter', text: R`$z = \dfrac{10}{17}$. Puis $13y = 4 + \dfrac{10}{17} = \dfrac{78}{17}$, donc $y = \dfrac{6}{17}$. Enfin $x = 1 + \dfrac{6}{17} - \dfrac{20}{17} = \dfrac{3}{17}$.` },
        ],
        result: { tag: 'solution unique', text: R`$S = \left\{\left(\dfrac{3}{17}\,;\dfrac{6}{17}\,;\dfrac{10}{17}\right)\right\}$` },
      },
      {
        kind: 'historique',
        titre: 'Gauss et l’orbite d’un astéroïde',
        text: R`Au début du 19e siècle, les astronomes découvrent de petites planètes entre Mars et Jupiter : Cérès, puis **Pallas**. Pour calculer l'orbite de Pallas, **Carl Friedrich Gauss** doit résoudre des systèmes avec beaucoup d'équations. Vers 1810, il décrit une façon régulière de les ranger et de les simplifier, ligne après ligne. C'est elle qu'on appelle aujourd'hui la méthode de Gauss.`,
        image: {
          src: '/images/historique/gauss.jpg',
          alt: 'Portrait de Carl Friedrich Gauss',
          caption: 'Carl Friedrich Gauss (1777–1855), portrait d’après Christian Albrecht Jensen (1840), copie de Gottlieb Biermann (1887).',
        },
      },
      {
        kind: 'entrainement',
        title: 'Méthode de Gauss',
        generatorId: '64gen52',
        description: ['Applique les transformations élémentaires, ligne par ligne, jusqu’à la matrice échelonnée, puis trouve la solution.'],
        chantier: CH,
        whereLabel: OU,
      },
    ],
  },

  // ───────────────────────────── point 11 ─────────────────────────────
  {
    id: 'interpretation-solutions',
    number: 11,
    title: 'Interpréter géométriquement les solutions',
    kicker: 'un point, une droite, un plan ou aucun point',
    titreCourt: 'Interpréter les solutions',
    partie: 'Intersections et systèmes',
    essentiel: [
      R`Chaque équation $ax + by + cz = d$ du système est l'équation d'un plan. Résoudre le système, c'est chercher les points communs aux trois plans.`,
      R`**Solution unique** : un point commun. **Simplement indéterminé** (une ligne de zéros) : une droite commune. **Doublement indéterminé** (deux lignes de zéros) : un plan. **Impossible** : aucun point commun.`,
    ],
    enTroisPhrases: [
      R`Chaque équation du système est un plan de l'espace.`,
      R`La matrice échelonnée dit combien le système a de solutions.`,
      R`Un point, une droite, un plan ou rien : ce sont les quatre réponses possibles.`,
    ],
    cartes: [
      { question: R`Le système est simplement indéterminé. Que font les trois plans ?`, reponse: R`Ils ont une droite commune.` },
      { question: R`La matrice échelonnée se termine par $(0\ \ 0\ \ 0 \mid 5)$. Que conclure ?`, reponse: R`$0 = 5$ est faux : le système est impossible, les trois plans n'ont aucun point commun.` },
      { question: R`Deux lignes complètes de zéros apparaissent. Que conclure ?`, reponse: R`Le système est doublement indéterminé : les trois plans sont confondus.` },
      { question: R`Que fait-on quand une ligne complète de zéros apparaît ?`, reponse: R`On donne une valeur $r$ à une inconnue et on exprime les autres en fonction de $r$.` },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`Deux plans distincts sont soit parallèles, soit sécants : ils ont alors une droite commune. Pour trois plans, on regarde la position du troisième par rapport aux deux premiers (point [[#trois-plans]]). La méthode de Gauss le dit sans dessin.`,
      },
      {
        kind: 'featureTable',
        caption: 'Les solutions du système et les trois plans.',
        headers: ['Le système', 'Dans la méthode de Gauss', 'Les trois plans'],
        rows: [
          [R`a une **solution unique**`, R`pas de ligne de zéros ; on remonte jusqu'à $x$`, R`un seul point commun : deux plans ont une droite commune, que le troisième coupe en un point`],
          [R`est **simplement indéterminé**`, R`une ligne complète de zéros ; on donne une valeur $r$ à une inconnue`, R`une droite commune ; les solutions en sont des équations paramétriques`],
          [R`est **doublement indéterminé**`, R`deux lignes complètes de zéros`, R`les trois plans sont confondus ; l'équation qui reste est une équation du plan`],
          [R`est **impossible**`, R`une ligne $(0\ \ 0\ \ 0 \mid k)$ avec $k \neq 0$`, R`aucun point commun`],
        ],
      },
      { kind: 'illustrationGroup', items: [figUnPoint, figDroiteCommune, figTroisConfondus] },
      { kind: 'illustrationGroup', items: [figPrisme, figTroisParallelesDistincts, figDeuxParallelesUnSecant] },
      {
        kind: 'exemple',
        badge: 'une solution unique : un point',
        formula: R`Résous $\begin{cases} x + y + z = 0 \\ 2x - 2y + z = -5 \\ 3x + y + 2z = 1 \end{cases}$ et interprète la solution.`,
        steps: [
          { tag: 'L₂ ← L₂ − 2L₁ et L₃ ← L₃ − 3L₁', text: R`$\left(\begin{array}{ccc|c} 1 & 1 & 1 & 0 \\ 0 & -4 & -1 & -5 \\ 0 & -2 & -1 & 1 \end{array}\right)$` },
          { tag: 'L₃ ← 2L₃ − L₂', text: R`$\left(\begin{array}{ccc|c} 1 & 1 & 1 & 0 \\ 0 & -4 & -1 & -5 \\ 0 & 0 & -1 & 7 \end{array}\right)$` },
          { tag: 'remonter', text: R`$z = -7$. Puis $-4y + 7 = -5$ donne $y = 3$. Enfin $x = -3 + 7 = 4$.` },
        ],
        result: { tag: 'interprétation', text: R`$S = \{(4\,;3\,;-7)\}$ : les trois plans ont un seul point commun, $(4\,;3\,;-7)$` },
      },
      {
        kind: 'exemple',
        badge: 'une ligne de zéros : une droite',
        formula: R`En résolvant un système par la méthode de Gauss, on obtient la matrice échelonnée $\left(\begin{array}{ccc|c} 1 & 3 & 2 & 6 \\ 0 & 3 & -4 & -1 \\ 0 & 0 & 0 & 0 \end{array}\right)$. Que peut-on dire de l'intersection des trois plans ?`,
        steps: [
          { tag: 'la dernière ligne', text: R`$0 = 0$ : une équation a disparu. Le système est simplement indéterminé.` },
          { tag: 'poser z = r', text: R`$3y - 4r = -1$ donne $y = \dfrac{-1 + 4r}{3}$. Puis $x = 6 - 3y - 2r = 7 - 6r$.` },
        ],
        result: { tag: 'interprétation', text: R`les trois plans ont une droite commune : $\begin{cases} x = 7 - 6r \\ y = \frac{-1 + 4r}{3} \\ z = r \end{cases}$` },
      },
      {
        kind: 'exemple',
        badge: 'simplement indéterminé, après une permutation',
        formula: R`Résous $\begin{cases} 7x + 4y + 7z + 1 = 0 \\ 2x - y - z + 2 = 0 \\ x + 2y + 3z - 1 = 0 \end{cases}$ et interprète les solutions.`,
        steps: [
          { tag: 'forme ax + by + cz = d, on permute L₁ et L₃', text: R`$\left(\begin{array}{ccc|c} 1 & 2 & 3 & 1 \\ 2 & -1 & -1 & -2 \\ 7 & 4 & 7 & -1 \end{array}\right)$` },
          { tag: 'L₂ ← L₂ − 2L₁ et L₃ ← L₃ − 7L₁', text: R`$\left(\begin{array}{ccc|c} 1 & 2 & 3 & 1 \\ 0 & -5 & -7 & -4 \\ 0 & -10 & -14 & -8 \end{array}\right)$` },
          { tag: 'L₃ ← L₃ − 2L₂', text: R`La dernière ligne devient $(0\ \ 0\ \ 0 \mid 0)$ : une ligne complète de zéros.` },
          { tag: 'poser z = r', text: R`$-5y - 7r = -4$ donne $y = \dfrac{4 - 7r}{5}$. Puis $x = 1 - 2y - 3r = \dfrac{-3 - r}{5}$.` },
        ],
        result: { tag: 'interprétation', text: R`simplement indéterminé : $x = -\dfrac{3}{5} - \dfrac{r}{5}$, $y = \dfrac{4}{5} - \dfrac{7r}{5}$, $z = r$. Les trois plans ont une droite commune.` },
      },
      {
        kind: 'exemple',
        badge: 'une droite commune, autre exemple',
        formula: R`Résous $\begin{cases} x - 2y + 3z = 3 \\ 2x + 3y - 2z = 6 \\ 4x - y + 4z = 12 \end{cases}$ et interprète les solutions.`,
        steps: [
          { tag: 'L₂ ← L₂ − 2L₁ et L₃ ← L₃ − 4L₁', text: R`$\left(\begin{array}{ccc|c} 1 & -2 & 3 & 3 \\ 0 & 7 & -8 & 0 \\ 0 & 7 & -8 & 0 \end{array}\right)$` },
          { tag: 'L₃ ← L₃ − L₂', text: R`La dernière ligne devient $(0\ \ 0\ \ 0 \mid 0)$.` },
          { tag: 'poser z = r', text: R`$7y = 8r$ donne $y = \dfrac{8r}{7}$. Puis $x = 3 + 2y - 3r = 3 - \dfrac{5r}{7}$.` },
        ],
        result: { tag: 'interprétation', text: R`une droite commune : $\left(3\,;0\,;0\right) + r\left(-\dfrac{5}{7}\,;\dfrac{8}{7}\,;1\right)$` },
      },
      {
        kind: 'exemple',
        badge: 'impossible : trois droites parallèles',
        formula: R`Résous $\begin{cases} x + y + z = 2 \\ x - y + z = 0 \\ 2x + 2z = 5 \end{cases}$ et interprète.`,
        steps: [
          { tag: 'L₂ ← L₂ − L₁ et L₃ ← L₃ − 2L₁', text: R`$\left(\begin{array}{ccc|c} 1 & 1 & 1 & 2 \\ 0 & -2 & 0 & -2 \\ 0 & -2 & 0 & 1 \end{array}\right)$` },
          { tag: 'L₃ ← L₃ − L₂', text: R`La dernière ligne devient $(0\ \ 0\ \ 0 \mid 3)$ : $0 = 3$, c'est faux.` },
          { tag: 'la figure', text: R`Aucun vecteur normal n'est multiple d'un autre : pas de plans parallèles. Les plans se coupent deux à deux suivant trois droites parallèles.` },
        ],
        result: { tag: 'interprétation', text: R`système impossible : $S = \varnothing$, les trois plans n'ont aucun point commun`, isEmpty: true },
      },
      {
        kind: 'exemple',
        badge: 'doublement indéterminé : un seul plan',
        formula: R`Résous $\begin{cases} x - 2y + z = 1 \\ 2x - 4y + 2z = 2 \\ -3x + 6y - 3z = -3 \end{cases}$ et interprète.`,
        steps: [
          { tag: 'L₂ ← L₂ − 2L₁ et L₃ ← L₃ + 3L₁', text: R`$\left(\begin{array}{ccc|c} 1 & -2 & 1 & 1 \\ 0 & 0 & 0 & 0 \\ 0 & 0 & 0 & 0 \end{array}\right)$ : deux lignes de zéros.` },
          { tag: 'deux valeurs libres', text: R`Avec $y = r$ et $z = s$ : $x = 1 + 2r - s$.` },
        ],
        result: { tag: 'interprétation', text: R`doublement indéterminé : les trois plans sont confondus, d'équation $x - 2y + z = 1$` },
      },
      {
        kind: 'atelier',
        tag: 'systeme-trois-plans-widget',
        label: 'Manipule toi-même : trois plans et leurs points communs',
        caption:
          'Choisis une des six positions de trois plans. Les plans et leurs points communs apparaissent dans l’espace, avec le système et la matrice échelonnée de la méthode de Gauss. Fais tourner la figure pour bien voir.',
      },
      {
        kind: 'historique',
        titre: 'Une méthode chinoise vieille de deux mille ans',
        text: R`La méthode qui porte le nom de Gauss est bien plus ancienne. Le livre chinois **Les neuf chapitres sur l'art du calcul** a environ deux mille ans. Il résout déjà des systèmes en rangeant les nombres dans un tableau, avec des baguettes à calculer. On combine les colonnes jusqu'à obtenir des zéros, puis on remonte. Le principe est exactement celui de la matrice échelonnée.`,
      },
      {
        kind: 'entrainement',
        title: 'Interprétation géométrique d’un système',
        generatorId: '64gen53',
        description: ['Dis ce que représentent les solutions d’un système : un point, une droite, un plan ou aucun point.'],
        chantier: CH,
        whereLabel: OU,
      },
      {
        kind: 'entrainement',
        title: 'Solution unique ou non ?',
        generatorId: '64gen54',
        description: ['À partir de la matrice échelonnée, dis si le système a une solution unique, une infinité de solutions ou aucune.'],
        chantier: CH,
        whereLabel: OU,
      },
    ],
  },

  // ───────────────────────────── point 12 ─────────────────────────────
  {
    id: 'problemes',
    number: 12,
    title: 'Résoudre un problème à trois inconnues',
    kicker: 'lire, choisir les inconnues, traduire, résoudre, vérifier, rédiger',
    titreCourt: 'Résoudre un problème',
    partie: 'Intersections et systèmes',
    essentiel: [
      R`On traduit le problème par des équations du premier degré. Puis on résout le système obtenu : par combinaisons, par substitution ou par la méthode de Gauss.`,
      R`Six étapes : lire l'énoncé, choisir les inconnues, traduire en équations, résoudre, vérifier que les valeurs ont un sens, rédiger la réponse.`,
    ],
    enTroisPhrases: [
      R`Un problème à trois inconnues se traduit par un système de trois équations.`,
      R`On le résout, souvent par la méthode de Gauss.`,
      R`On vérifie ensuite que les valeurs ont un sens : pas de nombre négatif de personnes.`,
    ],
    cartes: [
      { question: R`Quelles sont les six étapes pour résoudre un problème ?`, reponse: R`Lire l'énoncé, choisir les inconnues, traduire en équations, résoudre le système, vérifier, rédiger.` },
      { question: R`Que vérifier à la fin d'un problème qui compte des personnes ?`, reponse: R`Que les valeurs sont des nombres entiers et positifs.` },
      { question: R`Mon âge et celui de mon père font 56 ans, mon père et mon grand-père 100 ans, mon grand-père et moi 80 ans. Somme des trois âges ?`, reponse: R`$\dfrac{56 + 100 + 80}{2} = 118$ ans.` },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`Dans beaucoup de problèmes, les relations entre les inconnues sont des équations du premier degré. On résout alors le système obtenu : par combinaisons, par substitution ou par la méthode de Gauss (point [[#methode-gauss]]).`,
      },
      {
        kind: 'methode',
        label: 'Méthode — résoudre un problème',
        items: [
          R`Lis attentivement l'énoncé. Souligne les données importantes, ou range-les dans un tableau.`,
          R`À partir de la question posée, choisis les inconnues.`,
          R`Traduis les données du problème en équations.`,
          R`Résous le système d'équations.`,
          R`Vérifie que les valeurs trouvées sont bien des solutions du problème. Pas de nombre décimal pour un nombre de personnes ou d'objets. Pas de nombre négatif pour une quantité produite.`,
          R`Rédige la solution du problème par une phrase.`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'des jeunes qui nettoient un ruisseau',
        formula: R`Vingt-six jeunes nettoient les bords d'un ruisseau, en trois équipes. Chaque jeune de la première équipe travaille 8 heures et ramène 3 sacs. Dans la deuxième : 10 heures et 4 sacs. Dans la troisième : 4 heures et 2 sacs. Chaque heure est payée 2 €. On a payé 344 € et récolté 72 sacs. Combien de jeunes compte chaque équipe ?`,
        steps: [
          { tag: 'les inconnues', text: R`$x$, $y$ et $z$ : le nombre de jeunes de chaque équipe.` },
          { tag: 'traduire', text: R`$x + y + z = 26$ ; $3x + 4y + 2z = 72$ (les sacs) ; $2(8x + 10y + 4z) = 344$, soit $8x + 10y + 4z = 172$ (les heures).` },
          { tag: 'L₂ ← L₂ − 3L₁ et L₃ ← L₃ − 8L₁', text: R`$\left(\begin{array}{ccc|c} 1 & 1 & 1 & 26 \\ 0 & 1 & -1 & -6 \\ 0 & 2 & -4 & -36 \end{array}\right)$` },
          { tag: 'L₃ ← L₃ − 2L₂', text: R`$\left(\begin{array}{ccc|c} 1 & 1 & 1 & 26 \\ 0 & 1 & -1 & -6 \\ 0 & 0 & -2 & -24 \end{array}\right)$` },
          { tag: 'remonter', text: R`$z = 12$, puis $y = -6 + 12 = 6$, puis $x = 26 - 6 - 12 = 8$.` },
          { tag: 'vérifier', text: R`Des nombres entiers et positifs. Sacs : $24 + 24 + 24 = 72$ ✓. Heures : $64 + 60 + 48 = 172$ ✓.` },
        ],
        result: { tag: 'réponse', text: R`Les équipes comptent $8$, $6$ et $12$ jeunes.` },
      },
      {
        kind: 'exemple',
        badge: 'le prix des places d’un match',
        formula: R`Un groupe de supporters compte 3 abonnés, 2 étudiants et 5 personnes au tarif général. Au premier match, tout le groupe paie 133 €. Au deuxième, un abonné et un étudiant sont absents : le groupe paie 110 €. Au troisième, tous sont là, mais un étudiant a oublié sa carte et paie le tarif général : 137 €. Quel est le prix de chaque place ?`,
        steps: [
          { tag: 'les inconnues', text: R`$x$ : le prix abonné ; $y$ : le prix étudiant ; $z$ : le tarif général, en euros.` },
          { tag: 'traduire', text: R`$3x + 2y + 5z = 133$ ; $2x + y + 5z = 110$ ; $3x + y + 6z = 137$.` },
          { tag: 'la matrice', text: R`On place la deuxième équation en premier : $\left(\begin{array}{ccc|c} 2 & 1 & 5 & 110 \\ 3 & 2 & 5 & 133 \\ 3 & 1 & 6 & 137 \end{array}\right)$` },
          { tag: 'L₂ ← 2L₂ − 3L₁ et L₃ ← 2L₃ − 3L₁', text: R`$\left(\begin{array}{ccc|c} 2 & 1 & 5 & 110 \\ 0 & 1 & -5 & -64 \\ 0 & -1 & -3 & -56 \end{array}\right)$` },
          { tag: 'L₃ ← L₃ + L₂', text: R`$\left(\begin{array}{ccc|c} 2 & 1 & 5 & 110 \\ 0 & 1 & -5 & -64 \\ 0 & 0 & -8 & -120 \end{array}\right)$` },
          { tag: 'remonter', text: R`$z = 15$, puis $y = -64 + 75 = 11$, puis $2x = 110 - 11 - 75 = 24$, donc $x = 12$.` },
          { tag: 'vérifier', text: R`$36 + 22 + 75 = 133$ ✓ ; $24 + 11 + 75 = 110$ ✓ ; $36 + 11 + 90 = 137$ ✓.` },
        ],
        result: { tag: 'réponse', text: R`La place coûte $12$ € pour un abonné, $11$ € pour un étudiant et $15$ € au tarif général.` },
      },
      {
        kind: 'exemple',
        badge: 'trois âges à retrouver',
        formula: R`Mon âge et celui de mon père font ensemble 56 ans. Mon père et mon grand-père ont ensemble 100 ans. Mon âge et celui de mon grand-père font 80 ans. Quel est l'âge de chacun ?`,
        steps: [
          { tag: 'traduire', text: R`$x + y = 56$, $y + z = 100$ et $x + z = 80$ ($x$ : moi, $y$ : mon père, $z$ : mon grand-père).` },
          { tag: 'additionner', text: R`$2x + 2y + 2z = 236$, donc $x + y + z = 118$.` },
          { tag: 'soustraire', text: R`$z = 118 - 56 = 62$, $x = 118 - 100 = 18$ et $y = 118 - 80 = 38$.` },
        ],
        result: { tag: 'réponse', text: R`J'ai $18$ ans, mon père $38$ ans et mon grand-père $62$ ans.` },
      },
      {
        kind: 'attention',
        label: 'Une solution du système n’est pas toujours une solution du problème',
        text: R`Le système peut donner une valeur négative ou décimale. Si l'inconnue est un nombre de personnes ou de sacs, cette valeur ne convient pas. Relis l'énoncé : une erreur de traduction est souvent la cause.`,
      },
      { kind: 'subheading', text: 'Des plans pour résoudre des problèmes de géométrie' },
      {
        kind: 'exemple',
        badge: 'la section d’un cube par un plan',
        formula: R`Le cube $OABCDEFG$ a des arêtes de longueur $3$ : $A(3\,;0\,;0)$, $C(0\,;3\,;0)$, $D(0\,;0\,;3)$. On place $P$, $Q$, $R$ tels que $\vec{AP} = \dfrac{2}{3}\vec{AB}$, $\vec{FQ} = \dfrac{2}{3}\vec{FG}$ et $\vec{DR} = \dfrac{1}{3}\vec{DG}$. Écris une équation du plan $PQR$ et trouve ses points d'intersection avec les arêtes du cube.`,
        steps: [
          { tag: 'les points', text: R`$B(3\,;3\,;0)$, $F(3\,;3\,;3)$, $G(0\,;3\,;3)$. Donc $P(3\,;2\,;0)$, $Q(1\,;3\,;3)$ et $R(0\,;1\,;3)$.` },
          { tag: 'un vecteur normal', text: R`$\vec{PQ}\begin{pmatrix} -2 \\ 1 \\ 3 \end{pmatrix}$ et $\vec{PR}\begin{pmatrix} -3 \\ -1 \\ 3 \end{pmatrix}$. On cherche $(a\,;b\,;c)$ avec $-2a + b + 3c = 0$ et $-3a - b + 3c = 0$.` },
          { tag: 'résoudre', text: R`En additionnant : $-5a + 6c = 0$. Avec $a = 6$ : $c = 5$ et $b = 2a - 3c = -3$.` },
          { tag: 'le plan', text: R`$6(x - 3) - 3(y - 2) + 5z = 0$, soit $6x - 3y + 5z = 12$. Contrôle : $Q$ donne $6 - 9 + 15 = 12$ ✓ et $R$ donne $-3 + 15 = 12$ ✓.` },
          { tag: 'les arêtes', text: R`$[OA]$ ($y = z = 0$) : $x = 2$. $[OD]$ ($x = y = 0$) : $z = \dfrac{12}{5}$. $[BF]$ ($x = y = 3$) : $z = \dfrac{3}{5}$.` },
        ],
        result: { tag: 'résultat', text: R`la section est l'hexagone de sommets $(2\,;0\,;0)$, $P$, $\left(3\,;3\,;\dfrac{3}{5}\right)$, $Q$, $R$ et $\left(0\,;0\,;\dfrac{12}{5}\right)$` },
        illustration: figSectionCube,
      },
      {
        kind: 'exemple',
        badge: 'un tétraèdre régulier dans un cube',
        formula: R`On donne $A(3\,;0\,;3)$, $B(3\,;3\,;0)$ et $C(0\,;3\,;3)$. Avec l'origine $O$, ils forment un tétraèdre. Est-il régulier ? Écris une équation du plan $ABC$. Calcule la distance de $O$ au plan $ABC$.`,
        steps: [
          { tag: 'les arêtes', text: R`$|OA|^2 = 9 + 0 + 9 = 18$, et de même pour les six arêtes : toutes mesurent $\sqrt{18} = 3\sqrt{2}$. Le tétraèdre est régulier.` },
          { tag: 'le plan ABC', text: R`Les coordonnées de $A$, $B$ et $C$ ont toutes pour somme $6$ : $ABC \equiv x + y + z = 6$.` },
          { tag: 'la droite normale', text: R`Elle passe par $O$, de vecteur directeur $(1\,;1\,;1)$ : $x = y = z = r$.` },
          { tag: 'le point de percée', text: R`$r + r + r = 6$ donne $r = 2$ : le point $H(2\,;2\,;2)$.` },
          { tag: 'la distance', text: R`$|OH| = \sqrt{4 + 4 + 4} = \sqrt{12} = 2\sqrt{3}$.` },
        ],
        result: { tag: 'résultat', text: R`tétraèdre régulier d'arête $3\sqrt{2}$ ; distance de $O$ au plan $ABC$ : $2\sqrt{3} \approx 3{,}46$` },
        illustration: figTetra,
      },
      {
        kind: 'historique',
        titre: 'Le problème des cent volailles',
        text: R`Vers le 5e siècle, le Chinois **Zhang Qiujian** pose un problème resté célèbre. Un coq coûte 5 pièces, une poule 3 pièces, et trois poussins coûtent 1 pièce. Avec 100 pièces, on achète 100 volailles. Combien de chaque ? Il y a trois inconnues mais seulement deux équations : le système est simplement indéterminé. Comme les nombres doivent être entiers et positifs, il ne reste que quatre réponses, par exemple 4 coqs, 18 poules et 78 poussins.`,
      },
      {
        kind: 'application',
        titre: 'Équilibrer une réaction chimique',
        text: R`Quand le propane brûle, il réagit avec le dioxygène et donne du dioxyde de carbone et de l'eau. On écrit : $a\,\mathrm{C_3H_8} + b\,\mathrm{O_2}$ donne $c\,\mathrm{CO_2} + d\,\mathrm{H_2O}$. Il faut autant d'atomes de chaque sorte des deux côtés. Carbone : $3a = c$. Hydrogène : $8a = 2d$. Oxygène : $2b = 2c + d$. On choisit $a = 1$ et il reste un système à trois inconnues : $c = 3$, $d = 4$, puis $b = 5$.`,
        domaines: ['Chimie'],
      },
      {
        kind: 'entrainement',
        title: 'Détective d’erreurs : géométrie analytique de l’espace',
        generatorId: '64gen55',
        description: ['Trouve la ligne fausse dans la copie d’un élève, dis quelle erreur il a faite, puis corrige-la.'],
        chantier: CH,
        whereLabel: OU,
      },
    ],
  },
]
