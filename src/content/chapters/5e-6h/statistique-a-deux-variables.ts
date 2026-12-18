import type { ChapterContent, IllustrationSpec } from '../../types'
import { lexiqueStatistiqueADeuxVariables } from '../../lexiques/5e-6h/statistique-a-deux-variables'

/**
 * 5e (6h) — Statistique à deux variables (manuel du professeur, chapitre « Statistique à deux variables », p. 255–285).
 * Décision du professeur (08/12/2026) : comparer avec la 5e (4h) et, s'il n'y a rien à ajouter, copier son contenu. Le
 * chapitre de la 4h couvre déjà tout le manuel 6h (nuage, point moyen, ajustement affine ou non, interpolation et
 * extrapolation, Mayer, moindres carrés démontrés, régression de x en y, covariance, r et ses seuils, R², corrélation et
 * causalité, Anscombe) : COPIE du fichier `5e-4h/statistique-deux-variables.ts` (texte en français simple, figures,
 * exemples, ateliers), avec pour seuls ajouts les propriétés du symbole Σ (synthèse 4 du manuel, point 4, avant la première
 * démonstration qui s'en sert) et l'histoire de Watzlawick (exploration 6, « Le sais-tu ? » du point 6).
 *
 * Adapté : ids des six points (différents de ceux de la 4h), cartes « S'entraîner » vers les copies 56gen109–56gen118,
 * calculatrice des élèves = Casio Graph Math+ (menu Statistiques : listes List 1 et List 2, calcul à deux variables,
 * régression « ax+b ») à la place de la TI-30XB. Conventions gardées : σ divise par n (4e) ; droite de Mayer avec n
 * impair : premier groupe de k données, second de k + 1 ; « très forte » de 0,98 à 1 (exclu), « parfaite » réservé à
 * |r| = 1 (le manuel écrit « parfaite » pour 0,98 < r < 1). Toutes les valeurs numériques viennent de la 4h, où elles ont
 * été recalculées. Historique : `.claude/rules/content-history.md`, « 5e (6h) — Statistique à deux variables ».
 */
const R = String.raw

// ── Données des figures (recalculées, voir l'en-tête) ─────────────────────────────────────────────
const pts = (xs: number[], ys: number[]) => xs.map((x, i) => ({ x, y: ys[i] }))

/** § 4 et § 5 : la petite série « à la main » (G(3 ; 4), y = 0,6x + 2,2, r ≈ 0,77). */
const SERIE_MAIN = pts([1, 2, 3, 4, 5], [2, 4, 5, 4, 5])

/** § 5 : boissons vendues selon la température (r ≈ 0,96). */
const BOISSONS = pts([8, 12, 15, 19, 22, 25, 28, 31], [21, 29, 27, 38, 36, 47, 45, 58])

/** § 5 : cinq nuages, r = 0,70 ; 0,99 ; 0,05 ; −0,93 ; −0,45 (dans cet ordre, nuages 1 à 5). */
const X12 = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
const NUAGES_R: { ys: number[]; r: string }[] = [
  { ys: [2.6, 5.4, 1.3, 5.6, 3.5, 3.9, 8.7, 5.5, 5.5, 7.5, 8.7, 6.7], r: '0,70' },
  { ys: [2.5, 3.1, 3.3, 3.7, 4.2, 5.1, 5.4, 5.9, 7.0, 7.5, 8.3, 8.4], r: '0,99' },
  { ys: [3.0, 6.3, 6.8, 2.5, 1.5, 4.5, 2.9, 8.7, 6.1, 4.5, 3.1, 4.4], r: '0,05' },
  { ys: [8.0, 8.5, 6.0, 7.2, 5.5, 5.0, 6.4, 4.2, 3.5, 3.7, 3.5, 1.9], r: '−0,93' },
  { ys: [6.7, 4.3, 5.0, 5.6, 6.7, 5.0, 3.2, 4.8, 3.1, 5.2, 3.5, 5.2], r: '−0,45' },
]
const nuageR = (ys: number[], numero: number): IllustrationSpec => ({
  kind: 'scatterPlot',
  compact: true,
  points: pts(X12, ys),
  xMin: 0,
  xMax: 13,
  yMin: 0,
  yMax: 10,
  xTicks: [5, 10],
  yTicks: [5, 10],
  xAxisLabel: 'x',
  yAxisLabel: 'y',
  caption: R`Nuage ${numero}`,
})

/** § 6 : quartet d'Anscombe (1973), données originales. */
const ANSCOMBE_X = [10, 8, 13, 9, 11, 14, 6, 4, 12, 7, 5]
const ANSCOMBE: { xs: number[]; ys: number[]; titre: string }[] = [
  { xs: ANSCOMBE_X, ys: [8.04, 6.95, 7.58, 8.81, 8.33, 9.96, 7.24, 4.26, 10.84, 4.82, 5.68], titre: 'Série I : un nuage à peu près aligné' },
  { xs: ANSCOMBE_X, ys: [9.14, 8.14, 8.74, 8.77, 9.26, 8.1, 6.13, 3.1, 9.13, 7.26, 4.74], titre: 'Série II : une courbe parfaite, en arc' },
  { xs: ANSCOMBE_X, ys: [7.46, 6.77, 12.74, 7.11, 7.81, 8.84, 6.08, 5.39, 8.15, 6.42, 5.73], titre: 'Série III : une droite et un point aberrant' },
  { xs: [8, 8, 8, 8, 8, 8, 8, 19, 8, 8, 8], ys: [6.58, 5.76, 7.71, 8.84, 8.47, 7.04, 5.25, 12.5, 5.56, 7.91, 6.89], titre: 'Série IV : un seul point fait toute la droite' },
]
const nuageAnscombe = (s: { xs: number[]; ys: number[]; titre: string }): IllustrationSpec => ({
  kind: 'scatterPlot',
  compact: true,
  points: pts(s.xs, s.ys),
  xMin: 2,
  xMax: 20,
  yMin: 2,
  yMax: 14,
  xTicks: [5, 10, 15],
  yTicks: [4, 8, 12],
  xAxisLabel: 'x',
  yAxisLabel: 'y',
  lines: [{ a: 0.5, b: 3, tone: 'faint' }],
  caption: s.titre,
})

export const statistiqueADeuxVariables: ChapterContent = {
  level: '5e (6h)',
  levelSlug: '5e-6h',
  chapterNumber: 10,
  title: 'Statistique à deux variables',
  slug: 'statistique-a-deux-variables',
  lexique: lexiqueStatistiqueADeuxVariables,
  lede:
    'Deux grandeurs mesurées sur les mêmes individus varient-elles ensemble ? Un **nuage de points** le ' +
    'montre. Une **droite d’ajustement** le résume et permet de prévoir. Le **coefficient de corrélation** ' +
    'dit si on peut faire confiance à cette droite.',
  sections: [
    // ═══════════════════════════════════════════════════════════════════════════════════════════
    {
      id: 'nuage-et-point-moyen',
      number: 1,
      title: 'Série à deux variables, nuage de points, point moyen',
      kicker: 'couples (xᵢ ; yᵢ), repère bien choisi, axes étiquetés, point moyen G',
      titreCourt: 'Nuage et point moyen',
      partie: 'Décrire et ajuster un nuage',
      essentiel: [
        R`Une série statistique à deux variables observe deux caractères $x$ et $y$ sur une même population. Chaque individu donne un couple $(x_i\,;y_i)$. Tous ces points forment le **nuage de points**.`,
        R`Le **point moyen** est $G(\bar{x}\,;\bar{y})$, avec $\bar{x} = \dfrac{1}{n}\sum x_i$ et $\bar{y} = \dfrac{1}{n}\sum y_i$ : des moyennes, jamais des médianes.`,
        R`Un repère bien choisi : la variable qu'on veut prévoir en ordonnée et des graduations régulières. Chaque axe a un titre, avec son unité. Une brisure signale un axe qui ne commence pas à $0$.`,
      ],
      enTroisPhrases: [
        'On observe deux caractères $x$ et $y$ sur chaque individu.',
        'Chaque couple $(x_i\\,;y_i)$ donne un point : ensemble, ils forment le **nuage de points**.',
        'Le **point moyen** est $G(\\bar{x}\\,;\\bar{y})$ : des moyennes, jamais des médianes.',
      ],
      cartes: [
        { question: R`Comment calcule-t-on les coordonnées du point moyen $G$ ?`, reponse: R`$\bar{x}$ est la moyenne des $x_i$ et $\bar{y}$ la moyenne des $y_i$ : $G(\bar{x}\,;\bar{y})$.` },
        { question: R`Points $(1\,;8)$, $(2\,;9)$, $(3\,;11)$, $(4\,;12)$, $(5\,;14)$, $(6\,;15)$ : point moyen ?`, reponse: R`$\bar{x} = \dfrac{21}{6} = 3{,}5$ et $\bar{y} = \dfrac{69}{6} = 11{,}5$, donc $G(3{,}5\,;11{,}5)$.` },
        { question: R`$G(6{,}4\,;15)$, $n = 5$ et la somme des quatre $x_i$ connus vaut $26$ : que vaut le cinquième ?`, reponse: R`$\sum x_i = 5 \times 6{,}4 = 32$, donc la valeur manquante vaut $32 - 26 = 6$.` },
        { question: 'On veut prévoir la note à partir des heures de révision : quelle variable va en ordonnée ?', reponse: 'La note : la variable qu’on veut prévoir va toujours en ordonnée.' },
      ],
      blocks: [
        { kind: 'video', title: 'Série à deux variables : nuage de points et point moyen' },
        {
          kind: 'intuition',
          label: 'Ce que tu sais déjà (4e)',
          text: R`Trois outils vus en 4e servent dans tout ce chapitre. D'abord la **moyenne**, la **variance** et l'**écart-type** d'une série à une variable (4e, [[4e/statistique-descriptive#variance-ecart-type]]). On les calcule en divisant par $n$ : $\bar{x} = \dfrac{1}{n}\sum x_i$, $V(x) = \dfrac{1}{n}\sum (x_i-\bar{x})^2$ et $\sigma_x = \sqrt{V(x)}$. Ensuite la **pente** et l'**équation d'une droite** passant par un point (4e, [[4e/geometrie-analytique-plane#ecrire-equation]]) : $y - y_1 = a(x - x_1)$. Enfin le **sommet d'une parabole** $y = Ax^2 + Bx + C$ avec $A > 0$, atteint en $x = -\dfrac{B}{2A}$ (4e, [[4e/fonction-second-degre#sommet-axe]]). C'est lui qui démontrera, au point [[#droite-moindres-carres]], les formules de la meilleure droite.`,
        },
        {
          kind: 'para',
          text: R`Jusqu'ici, tu étudiais **un** caractère à la fois : les tailles des élèves d'une classe, ou leurs notes. Un caractère, c'est ce qu'on observe ou ce qu'on mesure sur chaque individu. On apprend souvent davantage en observant **deux** caractères sur les mêmes individus. Par exemple, la puissance d'une voiture et sa consommation. Ou la température du jour et le nombre de boissons vendues. Ou encore les heures de révision et la note obtenue. La question devient : ces deux grandeurs varient-elles ensemble ?`,
        },
        {
          kind: 'definition',
          label: 'Définitions — série à deux variables, nuage de points',
          items: [
            R`On appelle **série statistique à deux variables** une série où l'on étudie en même temps deux caractères $x$ et $y$. Ils sont observés sur une même population de $n$ individus : les personnes, les objets ou les jours qu'on étudie. Le $i$-ième individu donne le couple $(x_i\,;y_i)$, une paire de deux nombres.`,
            R`Prends un repère : deux axes gradués qui se croisent. L'ensemble des points de coordonnées $(x_i\,;y_i)$ s'appelle le **nuage de points** de la série.`,
            R`Deux points du nuage peuvent avoir la même abscisse ou la même ordonnée. L'abscisse est la coordonnée lue sur l'axe horizontal, l'ordonnée celle lue sur l'axe vertical. Prends la série « taille ; poids » d'adolescents du même âge. Deux d'entre eux peuvent avoir la même taille et des poids différents. Un nuage n'est donc pas le graphique d'une fonction.`,
          ],
        },
        {
          kind: 'methode',
          label: 'Bien choisir son repère',
          items: [
            R`Mets en **abscisse** la variable qui « explique » ou que l'on choisit ($x$ : les heures, la température, l'année). Mets en **ordonnée** celle qu'on veut **prévoir** ($y$ : la note, les ventes, l'espérance de vie).`,
            R`Gradue chaque axe **régulièrement**. Choisis une unité adaptée à l'étendue des données : l'écart entre la plus petite et la plus grande valeur. Le nuage doit occuper presque tout le cadre, pas un coin.`,
            R`Un axe ne commence pas forcément à $0$. Si les notes vont de $8$ à $15$, l'axe des ordonnées peut commencer à $6$. On le signale par une **brisure** : un petit zigzag près de l'origine, là où les axes se croisent.`,
            R`Donne un **titre** à chaque axe, avec son unité (« heures de révision », « note sur 20 »).`,
          ],
        },
        {
          kind: 'definition',
          label: 'Définition — point moyen',
          items: [
            R`Le **point moyen** du nuage est le point $G(\bar{x}\,;\bar{y})$, avec $\bar{x} = \dfrac{1}{n}\sum_{i=1}^{n} x_i$ et $\bar{y} = \dfrac{1}{n}\sum_{i=1}^{n} y_i$.`,
          ],
        },
        {
          kind: 'intuition',
          label: 'Pour visualiser',
          text: R`Le point moyen est le **point d'équilibre** du nuage. Imagine chaque point comme une bille de même masse, posée sur une plaque très légère. La plaque tient en équilibre sur une pointe placée exactement en $G$. Un seul point très éloigné suffit donc à déplacer $G$, comme une bille posée tout au bord.`,
        },
        {
          kind: 'exemple',
          badge: 'nuage et point moyen de six élèves',
          formula: R`Six élèves notent leurs heures de révision $x_i$ et leur note sur 20 $y_i$ : $(1\,;8)$, $(2\,;9)$, $(3\,;11)$, $(4\,;12)$, $(5\,;14)$, $(6\,;15)$. Représente le nuage et calcule son point moyen.`,
          steps: [
            { tag: 'choisir le repère', text: R`Les heures en abscisse, la note (qu'on voudrait prévoir) en ordonnée. Les notes vont de $8$ à $15$ : l'axe des notes commence à $6$, avec une brisure. On met une graduation pour $1$ h et pour $1$ point.` },
            { tag: 'moyenne des abscisses', text: R`$\bar{x} = \dfrac{1+2+3+4+5+6}{6}$ $= \dfrac{21}{6}$ $= 3{,}5$` },
            { tag: 'moyenne des ordonnées', text: R`$\bar{y} = \dfrac{8+9+11+12+14+15}{6}$ $= \dfrac{69}{6}$ $= 11{,}5$` },
            { tag: 'lire le nuage', text: R`Les points montent de gauche à droite, presque alignés : dans ce groupe, plus on révise, meilleure est la note.` },
          ],
          result: { tag: 'point moyen', text: R`$G(3{,}5\,;11{,}5)$` },
          illustration: {
            kind: 'scatterPlot',
            points: pts([1, 2, 3, 4, 5, 6], [8, 9, 11, 12, 14, 15]),
            xMin: 0,
            xMax: 7,
            yMin: 6,
            yMax: 16,
            xTicks: [1, 2, 3, 4, 5, 6],
            yTicks: [8, 10, 12, 14, 16],
            grid: true,
            xAxisLabel: 'heures',
            yAxisLabel: 'note sur 20',
            marks: [{ x: 3.5, y: 11.5, label: 'G', tone: 'ink', labelPos: 'left' }],
            caption: R`Le nuage des six élèves et son point moyen $G(3{,}5\,;11{,}5)$ ; l'axe des notes commence à $6$ (brisure).`,
          },
        },
        {
          kind: 'application',
          titre: 'Repérer un enfant qui s’écarte de la courbe de croissance',
          text: R`Les courbes de croissance du carnet de santé sont construites à partir de nuages (âge ; taille) et (âge ; poids). Ces nuages rassemblent des dizaines de milliers d'enfants. Pour chaque âge, on résume le nuage par une valeur centrale. On ajoute des courbes qui encadrent la grande majorité des enfants. Le médecin place les mesures de l'enfant sur ce graphique. Un point qui s'écarte nettement du nuage attire son attention. Une suite de points qui « change de couloir » aussi. Il le remarque bien avant qu'un problème ne se voie à l'œil nu.`,
          domaines: ['Médecine', 'Santé publique'],
        },
        {
          kind: 'exempleLibre',
          label: 'Exemple résolu — retrouver deux valeurs effacées connaissant G',
          blocks: [
            { kind: 'para', text: R`Dans la série suivante, deux valeurs ont été effacées. On sait que le point moyen du nuage est $G(6{,}4\,;15)$. Retrouve les valeurs manquantes.` },
            {
              kind: 'featureTable',
              headers: ['Individu', '1', '2', '3', '4', '5'],
              rows: [
                [R`$x_i$`, '$4$', '$8$', '?', '$9$', '$5$'],
                [R`$y_i$`, '$12$', '$15$', '$18$', '?', '$13$'],
              ],
            },
            { kind: 'para', text: R`**Idée.** $\bar{x} = \dfrac{\sum x_i}{n}$, donc $\sum x_i = n\,\bar{x}$ : connaître la moyenne, c'est connaître la somme.` },
            { kind: 'para', text: R`**Abscisse manquante.** $\sum x_i = 5 \times 6{,}4 = 32$. Les quatre abscisses connues font $4+8+9+5 = 26$, donc $x_3 = 32 - 26 = 6$.` },
            { kind: 'para', text: R`**Ordonnée manquante.** $\sum y_i = 5 \times 15 = 75$. Les quatre ordonnées connues font $12+15+18+13 = 58$, donc $y_4 = 75 - 58 = 17$.` },
            { kind: 'para', text: R`**Contrôle.** $\dfrac{4+8+6+9+5}{5} = \dfrac{32}{5} = 6{,}4$ et $\dfrac{12+15+18+17+13}{5} = \dfrac{75}{5} = 15$.` },
          ],
        },
        {
          kind: 'historique',
          titre: 'Adolphe Quetelet, un Gantois qui mesurait tout',
          text: R`Né à Gand en 1796, **Adolphe Quetelet** est l'astronome qui fonde l'Observatoire de Bruxelles. En 1835, il publie le livre **Sur l'homme et le développement de ses facultés**. Il y applique aux êtres humains les outils des astronomes. Il mesure des milliers de tailles et de poids. Il compte les naissances et les décès. Il cherche comment ces grandeurs varient ensemble. Il remarque que, chez les adultes, le poids varie à peu près comme le **carré** de la taille. Son indice est le poids (en kg) divisé par le carré de la taille (en m). Il s'appelle aujourd'hui l'**indice de masse corporelle** (IMC). Les médecins du monde entier utilisent donc une formule belge.`,
        },
        {
          kind: 'piege',
          label: 'La médiane ou le milieu des extrêmes à la place de la moyenne',
          text: R`Les coordonnées de $G$ sont des **moyennes** de toutes les valeurs. La médiane des $y_i$ (la valeur du milieu de la série rangée) ne convient pas. La demi-somme de la plus petite et de la plus grande valeur non plus. Pour les notes $8$, $9$, $11$, $12$, $14$, $15$, le milieu des extrêmes vaut $11{,}5$ par hasard. Mais pour $8$, $9$, $10$, $11$, $12$, $20$, il vaudrait $14$ alors que $\bar{y} = 11{,}67$.`,
        },
        {
          kind: 'piege',
          label: 'Axes inversés ou nuage écrasé',
          text: R`Si tu mets la note en abscisse, ta droite prévoira les heures à partir de la note. Ce n'est pas la question ! Un repère gradué de $0$ à $20$ pose aussi problème pour des notes qui vont de $8$ à $15$. Il écrase le nuage dans une bande étroite : on ne voit plus sa forme. Choisis les graduations d'après les données.`,
        },
        {
          kind: 'entrainement',
          title: 'Point moyen et valeurs manquantes',
          generatorId: '56gen109',
          description: [R`Calcule le point moyen G d'une série. Retrouve une ou deux valeurs effacées connaissant G. Puis écris la droite de Mayer à partir de G₁ et G₂, et fais des prévisions dans les deux sens.`],
          chantier: '5e-6h',
          whereLabel: '5e (6h) → « 109. Point moyen et valeurs manquantes »',
        },
      ],
    },
    // ═══════════════════════════════════════════════════════════════════════════════════════════
    {
      id: 'ajuster-affine-ou-pas',
      number: 2,
      title: 'Ajuster un nuage : affine ou pas ?',
      kicker: 'forme de la relation, sens, intensité à l’œil, interpolation, extrapolation',
      titreCourt: 'Affine ou pas ?',
      partie: 'Décrire et ajuster un nuage',
      essentiel: [
        R`Avant tout calcul, on regarde la **forme** du nuage. Points à peu près alignés : ajustement affine, par une droite. Nuage en arc : second degré. Nuage qui « décolle » : exponentielle. Nuage sans forme : pas d'ajustement.`,
        R`Le nuage donne aussi le **sens** de la relation : croissante ou décroissante. Il donne aussi son **intensité** : plus les points sont serrés autour d'une droite, plus la liaison est forte.`,
        R`Prévoir **dans** l'intervalle des données, c'est **interpoler**. Prévoir **en dehors**, c'est **extrapoler**. Plus on s'éloigne des données, moins la prévision est sûre.`,
      ],
      enTroisPhrases: [
        'On regarde la forme du nuage avant tout calcul.',
        'Des points presque alignés permettent un ajustement affine, par une droite.',
        'Prévoir dans les données, c\'est **interpoler** ; en dehors, c\'est **extrapoler**, et c\'est moins sûr.',
      ],
      cartes: [
        { question: 'Un nuage monte puis redescend. Quel type d’ajustement envisager ?', reponse: 'Un ajustement du second degré (en arc), pas une droite.' },
        { question: R`Les données vont de $x = -4$ à $x = 14$. Une prévision pour $x = 5$ est-elle une interpolation ou une extrapolation ?`, reponse: R`Une interpolation : $5$ est dans l'intervalle $[-4\,;14]$ des données.` },
        { question: 'Quand dit-on qu’une liaison est forte, à l’œil ?', reponse: 'Quand les points sont très serrés autour d’une droite (ou d’une courbe).' },
      ],
      blocks: [
        { kind: 'video', title: 'Ajuster un nuage : affine ou non, interpoler ou extrapoler' },
        {
          kind: 'para',
          text: R`Les points d'un nuage semblent parfois suivre une tendance. On peut alors **ajuster** le nuage : remplacer les points par une courbe simple qui passe au plus près d'eux. Cette courbe résume la relation. Elle permet de **prévoir** une valeur qu'on n'a pas mesurée. Mais il faut d'abord choisir le bon type de courbe. Cela se décide en **regardant** le nuage.`,
        },
        {
          kind: 'definition',
          label: 'Définition — ajustement, ajustement affine',
          items: [
            R`**Ajuster** un nuage de points, c'est trouver une fonction dont le graphique s'approche des points du nuage.`,
            R`On parle d'**ajustement affine** quand cette courbe est une **droite** $y = ax + b$. C'est le cas quand les points sont à peu près alignés. Les points [[#droite-de-mayer,#droite-moindres-carres]] donnent deux façons de choisir cette droite.`,
            R`D'autres formes existent. Un nuage **en arc** (qui monte puis redescend) s'ajuste par une fonction du second degré. Un nuage qui **décolle** de plus en plus vite s'ajuste par une fonction exponentielle. Tu étudieras la fonction exponentielle en 6e. Dans ce chapitre, on se contente de **reconnaître** ces formes, sans calculer leur équation.`,
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Exemple résolu — quatre nuages, quel ajustement ?',
          blocks: [
            {
              kind: 'para',
              text: R`Voici quatre séries. A : la masse de sel dissous dans un litre d'eau selon la température. B : la recette d'un magasin (l'argent qu'il encaisse) selon le prix de vente d'un article. C : le nombre de bactéries (en milliers) d'une culture selon le temps. D : la note d'élèves selon la durée de leur trajet vers l'école. Quel ajustement envisager pour chacune ?`,
            },
            {
              kind: 'illustrationGroup',
              items: [
                {
                  kind: 'scatterPlot',
                  compact: true,
                  points: pts([10, 20, 30, 40, 50, 60], [31, 34, 36, 39, 41, 44]),
                  xMin: 0,
                  xMax: 70,
                  yMin: 28,
                  yMax: 46,
                  xTicks: [20, 40, 60],
                  yTicks: [30, 35, 40, 45],
                  xAxisLabel: '°C',
                  yAxisLabel: 'g',
                  caption: 'A. Sel dissous selon la température',
                },
                {
                  kind: 'scatterPlot',
                  compact: true,
                  points: pts([40, 60, 80, 100, 120, 140, 160], [70, 98, 115, 121, 116, 99, 72]),
                  xMin: 20,
                  xMax: 180,
                  yMin: 60,
                  yMax: 130,
                  xTicks: [50, 100, 150],
                  yTicks: [70, 100, 130],
                  xAxisLabel: 'prix',
                  yAxisLabel: 'recette',
                  caption: 'B. Recette selon le prix',
                },
                {
                  kind: 'scatterPlot',
                  compact: true,
                  points: pts([0, 1, 2, 3, 4, 5, 6], [2, 3, 4.5, 6.8, 10.1, 15.2, 22.8]),
                  xMin: 0,
                  xMax: 7,
                  yMin: 0,
                  yMax: 25,
                  xTicks: [2, 4, 6],
                  yTicks: [10, 20],
                  xAxisLabel: 'h',
                  yAxisLabel: 'milliers',
                  caption: 'C. Bactéries selon le temps',
                },
                {
                  kind: 'scatterPlot',
                  compact: true,
                  points: pts([5, 8, 10, 12, 15, 18, 20, 25, 30], [12, 9, 15, 11, 14, 8, 13, 10, 12]),
                  xMin: 0,
                  xMax: 35,
                  yMin: 6,
                  yMax: 17,
                  xTicks: [10, 20, 30],
                  yTicks: [8, 12, 16],
                  xAxisLabel: 'min',
                  yAxisLabel: 'note',
                  caption: 'D. Note selon la durée du trajet',
                },
              ],
            },
            { kind: 'para', text: R`**A — ajustement affine.** Les points sont presque alignés et montent régulièrement : environ $2{,}5$ g de plus tous les $10$ °C. Une droite les résume très bien.` },
            { kind: 'para', text: R`**B — second degré.** La recette monte puis redescend : trop bon marché, l'article rapporte peu ; trop cher, il ne se vend plus. Une droite passerait à côté de presque tous les points ; une parabole tournée vers le bas convient.` },
            { kind: 'para', text: R`**C — exponentielle.** Le nombre de bactéries est multiplié par environ $1{,}5$ chaque heure : le nuage décolle de plus en plus vite. Une droite sous-estimerait les dernières valeurs.` },
            { kind: 'para', text: R`**D — aucun ajustement.** Les points sont éparpillés sans tendance : la durée du trajet ne dit rien de la note. Tracer une droite n'aurait aucun sens.` },
          ],
        },
        {
          kind: 'para',
          text: R`Quand le nuage justifie un ajustement affine, il donne aussi le **sens** de la relation. Elle est **croissante** si le nuage monte de gauche à droite : les deux variables varient dans le même sens. Elle est **décroissante** s'il descend. Le nuage donne aussi à l'œil l'**intensité** de la liaison : la force du lien entre les deux variables. Des points très serrés autour d'une droite indiquent une liaison **forte**. Des points éparpillés indiquent une liaison **faible**. Le point [[#covariance-et-correlation]] mesurera cette intensité par un nombre, le coefficient de corrélation $r$.`,
        },
        {
          kind: 'definition',
          label: 'Définition — interpolation et extrapolation',
          items: [
            R`Une fois la droite d'ajustement trouvée, on peut estimer une valeur qu'on n'a pas mesurée. Si la valeur de $x$ est **dans** l'intervalle des données, on parle d'**interpolation**. Si elle est **en dehors**, on parle d'**extrapolation**.`,
            R`Une interpolation est en général raisonnable. Une extrapolation suppose que la relation **continue** de la même façon hors des données. Rien ne le garantit ! On la fait donc avec prudence, d'autant plus qu'on s'éloigne des données.`,
          ],
        },
        {
          kind: 'exemple',
          badge: 'interpoler ou extrapoler ? trois prévisions sur une même droite',
          formula: R`En hiver, on relève la température moyenne $x$ (en °C) et la consommation d'électricité $y$ (en GWh) d'une région. Les relevés couvrent dix jours, pour des températures de $-4$ °C à $14$ °C. Une droite d'ajustement du nuage est $y = -6x + 210$. Estime la consommation pour $5$ °C, pour $-8$ °C et pour $35$ °C, et commente chaque prévision.`,
          steps: [
            { tag: 'à 5 °C : interpolation', text: R`$y = -6 \times 5 + 210 = 180$ GWh. $5$ est dans $[-4\,;14]$ : la prévision est sûre. Elle s'appuie sur des points tout proches.` },
            { tag: 'à −8 °C : extrapolation proche', text: R`$y = -6 \times (-8) + 210 = 258$ GWh. $-8$ est un peu en dehors des données. La prévision semble raisonnable : il fait plus froid, on chauffe plus. Mais rien ne prouve que la droite continue ainsi.` },
            { tag: 'à 35 °C : extrapolation lointaine', text: R`$y = -6 \times 35 + 210 = 0$ GWh. Une consommation **nulle** est absurde : en été, on ne chauffe plus, la relation n'est plus la même. La droite ne vaut que pour la saison et les températures où on l'a établie.` },
          ],
          result: { tag: 'conclusion', text: R`seule la prévision à $5$ °C est fiable. Celle à $-8$ °C est à prendre avec prudence. Celle à $35$ °C n'a aucun sens.` },
          illustration: {
            kind: 'scatterPlot',
            points: pts([-4, -2, 0, 2, 4, 6, 8, 10, 12, 14], [240, 219, 213, 194, 180, 171, 168, 148, 139, 128]),
            xMin: -10,
            xMax: 40,
            yMin: 0,
            yMax: 280,
            xTicks: [-10, 0, 10, 20, 30],
            yTicks: [50, 100, 150, 200, 250],
            grid: true,
            xAxisLabel: '°C',
            yAxisLabel: 'GWh',
            bands: [
              { from: -4, to: 14, tone: 'good', label: 'on interpole' },
              { from: 14, to: 40, tone: 'bad', label: 'on extrapole' },
            ],
            lines: [{ a: -6, b: 210, tone: 'accent', label: 'y = −6x + 210', labelX: 22, labelPos: 'below' }],
            marks: [
              { x: 5, y: 180, label: '5 °C', tone: 'good', labelPos: 'above-right' },
              { x: 35, y: 0, label: '35 °C', tone: 'bad', labelPos: 'above' },
            ],
            caption: R`Le nuage (température ; consommation) et la droite $y = -6x + 210$. Dans la zone verte, on interpole. Plus on s'en éloigne, moins la droite décrit la réalité.`,
          },
        },
        {
          kind: 'atelier',
          tag: 'jusqu-ou-prevoir-widget',
          label: 'Manipule toi-même : jusqu’où prévoir ?',
          caption:
            R`Fais glisser l’abscisse de la prévision. Dans l’intervalle des données (bande verte), on interpole ; au-delà (bande ocre), on extrapole. Avec la mortalité infantile, la droite d’ajustement finit par prévoir un taux négatif. Avec l’espérance de vie en Belgique (2000-2014), elle dépasse le record humain de 122 ans. Un bon ajustement ne permet pas de prévoir n’importe où.`,
        },
        {
          kind: 'application',
          titre: 'Prévoir la consommation d’électricité de demain',
          text: R`Le gestionnaire du réseau électrique doit produire, à chaque instant, exactement l'électricité consommée. Pour s'y préparer, il prévoit la consommation du lendemain à partir de la température annoncée. En hiver, plus il fait froid, plus on chauffe. Le nuage (température ; consommation) des jours précédents est alors presque une droite. Il fait sa prévision avec la droite d'ajustement. Il la corrige selon le jour de la semaine : on consomme moins le dimanche. Il peut ainsi décider la veille quelles centrales démarrer. Hors de la saison de chauffe, la droite d'hiver ne vaut plus : il en faut une autre.`,
          domaines: ['Énergie', 'Économie'],
        },
        {
          kind: 'astuce',
          label: 'Et pour les nuages qui ne sont pas alignés ?',
          text: R`Les tableurs proposent d'autres « courbes de tendance » que la droite. La courbe « polynomiale » du second degré convient pour un nuage en arc. La courbe exponentielle convient pour un nuage qui décolle. Le principe est le même que pour la droite. Le logiciel choisit la courbe qui passe au plus près des points. Tu n'as pas à calculer leurs équations cette année.`,
        },
        {
          kind: 'piege',
          label: 'Forcer une droite dans un nuage en arc',
          text: R`Un logiciel calcule une droite d'ajustement pour n'importe quel nuage, même en arc. Prends la recette selon le prix (nuage B). La droite obtenue est presque horizontale : elle prévoit une recette à peu près constante. Or la recette s'effondre aux prix extrêmes. Regarde **toujours** la forme du nuage avant de choisir une droite.`,
        },
        {
          kind: 'piege',
          label: 'Une prévision lointaine aussi sûre qu’une prévision au milieu',
          text: R`Plus la valeur de $x$ est loin des données, plus la prévision est incertaine. Une petite erreur sur la pente se multiplie par la distance. Et la relation elle-même peut changer : le chauffage s'arrête en été, une croissance finit par ralentir. Une extrapolation se donne toujours avec une réserve.`,
        },
        {
          kind: 'entrainement',
          title: 'Lire un nuage de points',
          generatorId: '56gen110',
          description: ['Sur un nuage dessiné : y a-t-il une relation ? De quelle forme (affine, en arc, qui décolle) et dans quel sens ? Juge l\'intensité à l\'œil, puis associe quatre nuages à leur coefficient de corrélation.'],
          chantier: '5e-6h',
          whereLabel: '5e (6h) → « 110. Lire un nuage de points »',
        },
      ],
    },
    // ═══════════════════════════════════════════════════════════════════════════════════════════
    {
      id: 'droite-de-mayer',
      number: 3,
      title: 'Droite de Mayer',
      kicker: 'trier, partager en deux groupes, G₁ et G₂, pente, équation',
      titreCourt: 'Droite de Mayer',
      partie: 'Deux droites d’ajustement',
      essentiel: [
        R`Pour la **droite de Mayer**, on trie les données selon les $x_i$. On les partage en deux groupes d'effectifs égaux (à une unité près si $n$ est impair). On calcule les points moyens $G_1$ et $G_2$ de chaque groupe, puis l'équation de la droite $(G_1G_2)$.`,
        R`La droite de Mayer passe toujours par le point moyen $G(\bar{x}\,;\bar{y})$ du nuage : c'est un contrôle de calcul.`,
        R`On garde la pente en mémoire pour calculer $b$ : arrondir $a$ trop tôt fausse l'ordonnée à l'origine.`,
      ],
      enTroisPhrases: [
        'La droite de Mayer résume un nuage de points par une droite.',
        'Trie selon $x_i$, coupe en deux groupes égaux, puis trace la droite $(G_1G_2)$ des deux points moyens.',
        'Elle passe toujours par le point moyen $G$ : c\'est un bon contrôle.',
      ],
      cartes: [
        { question: 'Quelles sont les cinq étapes de la méthode de Mayer ?', reponse: R`Trier selon les $x_i$. Partager en deux groupes. Calculer $G_1$ et $G_2$. Puis la pente $a = \dfrac{y_{G_2}-y_{G_1}}{x_{G_2}-x_{G_1}}$. Enfin l'équation, par un des deux points.` },
        { question: R`$n = 7$ données : comment partager ?`, reponse: R`En un groupe de $3$ et un groupe de $4$ (ici, les $3$ plus petites abscisses d'abord).` },
        { question: R`$G_1(2\,;1{,}1)$ et $G_2(5{,}5\,;2{,}5)$ : équation de la droite de Mayer ?`, reponse: R`$a = \dfrac{2{,}5-1{,}1}{5{,}5-2} = 0{,}4$ et $1{,}1 = 0{,}4 \times 2 + b$, donc $y = 0{,}4x + 0{,}3$.` },
        { question: 'Pourquoi la droite de Mayer passe-t-elle par G ?', reponse: R`Parce que $G$ est la moyenne pondérée de $G_1$ et $G_2$, avec pour poids les effectifs des groupes. Il est donc sur le segment $[G_1G_2]$.` },
      ],
      blocks: [
        { kind: 'video', title: 'La droite de Mayer : deux groupes, deux points moyens, une droite' },
        {
          kind: 'para',
          text: R`Si chacun trace « à l'œil » une droite à travers un nuage à peu près aligné, chacun obtient la sienne. Pour que tout le monde trouve **la même** droite, il faut une méthode. La plus simple, celle de Mayer, résume chaque moitié du nuage par son point moyen.`,
        },
        {
          kind: 'definition',
          label: 'Définition — droite de Mayer',
          items: [
            R`On range les données dans l'ordre croissant des $x_i$. On les partage en deux groupes d'effectifs égaux, à une unité près si $n$ est impair. L'effectif d'un groupe, c'est son nombre de données. Les points moyens des deux groupes sont $G_1$ et $G_2$. La **droite de Mayer** est la droite $(G_1G_2)$.`,
          ],
        },
        {
          kind: 'methode',
          label: 'La méthode de Mayer en cinq étapes',
          items: [
            R`**Trier** les données dans l'ordre croissant des $x_i$ (en gardant chaque $y_i$ avec son $x_i$).`,
            R`**Partager** en deux groupes d'effectifs égaux. Si $n = 2k + 1$ est impair, on met ici $k$ données dans le premier groupe et $k + 1$ dans le second.`,
            R`**Calculer** les points moyens $G_1(\bar{x}_1\,;\bar{y}_1)$ et $G_2(\bar{x}_2\,;\bar{y}_2)$ : moyenne des abscisses, moyenne des ordonnées de chaque groupe.`,
            R`**Pente** : $a = \dfrac{\bar{y}_2 - \bar{y}_1}{\bar{x}_2 - \bar{x}_1}$, gardée en mémoire (sans l'arrondir). La pente dit de combien la droite monte quand on avance d'une unité vers la droite.`,
            R`**Équation** : on remplace $x$ et $y$ par les coordonnées de $G_1$ dans $y = ax + b$. On en tire $b$, l'ordonnée à l'origine : la hauteur où la droite coupe l'axe vertical. Contrôle : la droite passe par $G(\bar{x}\,;\bar{y})$.`,
          ],
        },
        {
          kind: 'intuition',
          label: 'Pourquoi deux points moyens ?',
          text: R`Une droite est déterminée par deux points. On pourrait prendre deux points du nuage au hasard, ou le premier et le dernier. Mais la droite dépendrait alors d'une ou deux mesures seulement, avec leurs erreurs. Remplaçons plutôt chaque moitié du nuage par son point d'équilibre. Ainsi, **toutes** les mesures travaillent. Les erreurs des points d'un même groupe se compensent en partie dans la moyenne.`,
        },
        {
          kind: 'exempleLibre',
          label: 'Exemple résolu — l’espérance de vie en Belgique (2000–2014)',
          blocks: [
            { kind: 'para', text: R`Le tableau donne l'espérance de vie à la naissance en Belgique, tous les deux ans (données de la Banque mondiale). L'espérance de vie, c'est la durée de vie moyenne prévue pour un nouveau-né. Pour garder des nombres simples, on compte les années à partir de 2000. On pose $x = 0$ pour 2000, $x = 2$ pour 2002, et ainsi de suite. Détermine la droite de Mayer. Puis estime l'espérance de vie d'un enfant né en 2001 et en 2018. Estime aussi l'année où elle atteignait 79 ans.` },
            {
              kind: 'featureTable',
              headers: ['Année', 'x', 'Espérance de vie y (ans)'],
              rows: [
                ['2000', '$0$', '$77{,}72$'],
                ['2002', '$2$', '$78{,}08$'],
                ['2004', '$4$', '$78{,}88$'],
                ['2006', '$6$', '$79{,}38$'],
                ['2008', '$8$', '$79{,}68$'],
                ['2010', '$10$', '$80{,}18$'],
                ['2012', '$12$', '$80{,}39$'],
                ['2014', '$14$', '$80{,}59$'],
              ],
            },
            { kind: 'para', text: R`**Trier et partager.** Les données sont déjà triées ; $n = 8$ : deux groupes de $4$ (de 2000 à 2006, puis de 2008 à 2014).` },
            { kind: 'para', text: R`**Points moyens.** $G_1$ a pour abscisse $\dfrac{0+2+4+6}{4} = 3$ et pour ordonnée $\dfrac{77{,}72+78{,}08+78{,}88+79{,}38}{4}$ $= 78{,}515$ : $G_1(3\,;78{,}515)$. $G_2$ a pour abscisse $\dfrac{8+10+12+14}{4} = 11$ et pour ordonnée $\dfrac{79{,}68+80{,}18+80{,}39+80{,}59}{4}$ $= 80{,}21$ : $G_2(11\,;80{,}21)$.` },
            { kind: 'para', text: R`**Pente.** $a = \dfrac{80{,}21 - 78{,}515}{11 - 3} = \dfrac{1{,}695}{8} = 0{,}211875$ : l'espérance de vie gagne environ $0{,}21$ an (deux mois et demi) par année.` },
            { kind: 'para', text: R`**Équation.** $78{,}515 = 0{,}211875 \times 3 + b$, donc $b = 77{,}879375$ : $y \approx 0{,}212x + 77{,}88$.` },
            { kind: 'para', text: R`**Contrôle par G.** $\bar{x} = 7$ et $\bar{y} = \dfrac{634{,}9}{8} = 79{,}3625$ ; $0{,}211875 \times 7 + 77{,}879375 = 79{,}3625$ : la droite passe bien par $G$.` },
            { kind: 'para', text: R`**Prévisions.** Né en 2001 ($x = 1$) : $y \approx 78{,}09$ ans (interpolation). Né en 2018 ($x = 18$) : $y \approx 81{,}69$ ans (extrapolation, à prendre avec prudence). Pour $y = 79$ : $x = \dfrac{79 - 77{,}879375}{0{,}211875} \approx 5{,}3$, soit vers 2005.` },
            {
              kind: 'illustration',
              illustration: {
                kind: 'scatterPlot',
                points: pts([0, 2, 4, 6, 8, 10, 12, 14], [77.72, 78.08, 78.88, 79.38, 79.68, 80.18, 80.39, 80.59]),
                xMin: -1,
                xMax: 19,
                yMin: 77,
                yMax: 82,
                xTicks: [0, 2, 4, 6, 8, 10, 12, 14, 16, 18],
                yTicks: [78, 79, 80, 81, 82],
                grid: true,
                xAxisLabel: 'années depuis 2000',
                yAxisLabel: 'ans',
                lines: [{ a: 0.211875, b: 77.879375, tone: 'accent', from: -1, to: 19, label: 'droite de Mayer', labelX: 14, labelPos: 'below' }],
                marks: [
                  { x: 3, y: 78.515, label: 'G_1', tone: 'good', labelPos: 'below-right' },
                  { x: 11, y: 80.21, label: 'G_2', tone: 'good', labelPos: 'below-right' },
                  { x: 7, y: 79.3625, label: 'G', tone: 'ink', labelPos: 'below-right' },
                ],
                caption: R`L'espérance de vie en Belgique de 2000 à 2014, avec les points moyens $G_1$ et $G_2$. On voit aussi la droite de Mayer, qui passe par $G(7\,;79{,}3625)$.`,
              },
            },
          ],
        },
        {
          kind: 'historique',
          titre: 'Tobias Mayer et les mouvements de la Lune (1750)',
          text: R`Vers 1750, l'astronome allemand **Tobias Mayer** étudie le léger balancement apparent de la Lune. Il a fait $27$ observations d'un même cratère, qui ne s'accordent pas parfaitement. Il doit pourtant en tirer seulement **trois** nombres inconnus. Cela fait $27$ équations pour $3$ inconnues : impossible de les rendre toutes vraies. Son idée : répartir les $27$ équations en trois groupes de $9$ et additionner chaque groupe. Cela revient à travailler sur des **moyennes** de groupes. C'est le principe de la droite qui porte son nom. Ses tables de la Lune étaient très précises. Elles permirent aux marins de trouver leur longitude en mer, leur position d'est en ouest. Après sa mort, le Parlement britannique versa une récompense à sa veuve.`,
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — la droite de Mayer passe par le point moyen G',
          blocks: [
            { kind: 'para', text: R`Prends un nuage de $n$ points, partagé en deux groupes. Le premier groupe a $n_1$ points, de point moyen $G_1(\bar{x}_1\,;\bar{y}_1)$. Le second a $n_2$ points, de point moyen $G_2(\bar{x}_2\,;\bar{y}_2)$. On a $n_1 + n_2 = n$.` },
            { kind: 'para', text: R`**Étape 1 — sommes de chaque groupe.** La somme des abscisses du premier groupe vaut $n_1\bar{x}_1$, celle du second $n_2\bar{x}_2$. Donc $\bar{x} = \dfrac{n_1\bar{x}_1 + n_2\bar{x}_2}{n}$ et, de même, $\bar{y} = \dfrac{n_1\bar{y}_1 + n_2\bar{y}_2}{n}$.` },
            { kind: 'para', text: R`**Étape 2 — G est sur le segment.** Pose $t = \dfrac{n_2}{n}$, compris entre $0$ et $1$ ; alors $\dfrac{n_1}{n} = 1 - t$ et $\bar{x} = \bar{x}_1 + t\,(\bar{x}_2 - \bar{x}_1)$, $\bar{y} = \bar{y}_1 + t\,(\bar{y}_2 - \bar{y}_1)$. Autrement dit $\overrightarrow{G_1G} = t\,\overrightarrow{G_1G_2}$ : $G$ est sur le segment $[G_1G_2]$, donc sur la droite de Mayer.` },
            { kind: 'para', text: R`**Étape 3 — le milieu si les groupes sont égaux.** Si $n_1 = n_2$, $t = \dfrac{1}{2}$ : $G$ est le **milieu** de $[G_1G_2]$. Si $n$ est impair, $G$ est un peu plus près du point moyen du groupe le plus nombreux.` },
          ],
        },
        {
          kind: 'atelier',
          tag: 'nuage-mayer-widget',
          label: 'Manipule toi-même : nuage, point moyen et droite de Mayer',
          caption:
            R`Ajoute, déplace et retire des points : G, G₁, G₂ et la droite de Mayer suivent en direct. Le panneau refait les cinq étapes de la méthode : trier, partager, points moyens, pente, équation. Avec un nombre impair de points, les deux groupes diffèrent d’une unité. G n’est alors plus le milieu de [G₁G₂], mais il reste sur la droite.`,
        },
        {
          kind: 'exemple',
          badge: 'n impair : des groupes de 3 et de 4',
          formula: R`Une machine se dérègle peu à peu. On relève le pourcentage de pièces défectueuses chaque semaine : $(1\,;0{,}8)$, $(2\,;1{,}1)$, $(3\,;1{,}4)$, $(4\,;2{,}0)$, $(5\,;2{,}3)$, $(6\,;2{,}7)$, $(7\,;3{,}0)$. Détermine la droite de Mayer et vérifie qu'elle passe par $G$. Un entretien s'impose à $5\,\%$ de pièces défectueuses : quand faut-il le prévoir ?`,
          steps: [
            { tag: 'partager', text: R`$n = 7$ est impair. On fait un premier groupe de $3$ données (semaines 1 à 3). Le second groupe a $4$ données (semaines 4 à 7).` },
            { tag: 'points moyens', text: R`$G_1$ a pour abscisse $\dfrac{1+2+3}{3} = 2$ et pour ordonnée $\dfrac{0{,}8+1{,}1+1{,}4}{3} = 1{,}1$ : $G_1(2\,;1{,}1)$. $G_2$ a pour abscisse $\dfrac{4+5+6+7}{4} = 5{,}5$ et pour ordonnée $\dfrac{2{,}0+2{,}3+2{,}7+3{,}0}{4} = 2{,}5$ : $G_2(5{,}5\,;2{,}5)$.` },
            { tag: 'pente et équation', text: R`$a = \dfrac{2{,}5 - 1{,}1}{5{,}5 - 2} = \dfrac{1{,}4}{3{,}5} = 0{,}4$ ; $1{,}1 = 0{,}4 \times 2 + b$, donc $b = 0{,}3$ : $y = 0{,}4x + 0{,}3$.` },
            { tag: 'contrôle par G', text: R`$G\left(\dfrac{28}{7}\,;\dfrac{13{,}3}{7}\right) = (4\,;1{,}9)$ et $0{,}4 \times 4 + 0{,}3 = 1{,}9$. La droite passe par $G$. Pourtant, $G$ n'est pas le milieu de $[G_1G_2]$, qui est $(3{,}75\,;1{,}8)$ : les groupes n'ont pas le même effectif.` },
            { tag: 'seuil de 5 %', text: R`$0{,}4x + 0{,}3 = 5$ $\iff x = \dfrac{4{,}7}{0{,}4}$ $= 11{,}75$.` },
          ],
          result: { tag: 'réponse', text: R`$y = 0{,}4x + 0{,}3$ ; le seuil de $5\,\%$ serait atteint pendant la 12e semaine (extrapolation : on surveille la machine d'ici là).` },
        },
        {
          kind: 'exemple',
          badge: 'données en désordre : ce qui change si on oublie de trier',
          formula: R`Six élèves donnent la distance domicile–école $x$ (en km) et la durée du trajet à vélo $y$ (en min). Les réponses arrivent dans cet ordre : $(1\,;3)$, $(9\,;17)$, $(3\,;7)$, $(2\,;5)$, $(7\,;14)$, $(5\,;11)$. Détermine la droite de Mayer, puis compare avec ce qu'on obtient sans trier.`,
          steps: [
            { tag: 'trier puis partager', text: R`Ordre croissant des $x_i$ : $(1\,;3)$, $(2\,;5)$, $(3\,;7)$ | $(5\,;11)$, $(7\,;14)$, $(9\,;17)$.` },
            { tag: 'droite de Mayer', text: R`$G_1(2\,;5)$ et $G_2(7\,;14)$ ; $a = \dfrac{14-5}{7-2} = 1{,}8$ ; $5 = 1{,}8 \times 2 + b$, donc $b = 1{,}4$ : $y = 1{,}8x + 1{,}4$.` },
            { tag: 'sans trier (erreur)', text: R`Les trois premières réponses donnent $\left(\dfrac{13}{3}\,;9\right)$, les trois suivantes $\left(\dfrac{14}{3}\,;10\right)$. La pente vaudrait $\dfrac{1}{1/3} = 3$ et la droite $y = 3x - 4$. Elle est beaucoup trop raide : elle prévoit $23$ min pour $9$ km au lieu de $17$.` },
            { tag: 'piège du contrôle', text: R`Les deux droites passent par $G(4{,}5\,;9{,}5)$ : n'importe quel partage donne une droite qui passe par $G$. Le contrôle par $G$ ne détecte donc **pas** l'oubli du tri.` },
          ],
          result: { tag: 'droite de Mayer', text: R`$y = 1{,}8x + 1{,}4$ ; sans tri, la « droite » dépend de l'ordre des réponses, ce qui n'a aucun sens.` },
        },
        {
          kind: 'methode',
          label: 'À la calculatrice : les points moyens G₁ et G₂',
          items: [
            R`La Casio Graph Math+ ne trace pas la droite de Mayer, mais elle calcule les moyennes de chaque groupe.`,
            R`Dans le menu **Statistiques**, saisis les $x_i$ du **premier groupe** dans List 1 et leurs $y_i$ dans List 2. Lance le calcul à **deux variables**. La calculatrice affiche $\bar{x}$ et $\bar{y}$ du groupe : ce sont les coordonnées de $G_1$.`,
            R`Recommence avec les données du **second groupe** pour obtenir $G_2$. Puis calcule la pente et l'équation comme d'habitude, en gardant la pente en mémoire.`,
          ],
        },
        {
          kind: 'piege',
          label: 'Partager sans avoir trié les abscisses',
          text: R`Le premier groupe doit contenir les **plus petites** abscisses. Si on partage les données dans l'ordre de l'énoncé, la droite obtenue dépend de cet ordre. Et le contrôle par $G$ ne le détecte pas (exemple ci-dessus).`,
        },
        {
          kind: 'piege',
          label: 'Arrondir la pente avant de calculer b',
          text: R`Pour l'espérance de vie, la pente exacte est $0{,}211875$. Arrondis-la à $0{,}2$ avant de calculer $b$ : tu obtiens $b = 78{,}515 - 0{,}2 \times 3 = 77{,}915$. La prévision pour 2018 devient alors $81{,}5$ ans au lieu de $81{,}7$. On garde la pente en mémoire (ou sous forme de fraction) et on n'arrondit qu'à la fin.`,
        },
        {
          kind: 'piege',
          label: 'Le premier et le dernier point au lieu des points moyens',
          text: R`La droite qui joint le premier et le dernier point du nuage n'est pas la droite de Mayer. Elle ne dépend que de deux mesures. La droite de Mayer passe par les **points moyens** $G_1$ et $G_2$. En général, ce ne sont pas des points du nuage.`,
        },
        {
          kind: 'entrainement',
          title: 'Droite de Mayer',
          generatorId: '56gen111',
          description: [R`Range les données et partage-les en deux groupes (n pair ou impair). Calcule G₁, G₂, la pente et l'équation. Vérifie que la droite passe par G, puis fais une prévision. Le nuage se complète écran après écran.`],
          chantier: '5e-6h',
          whereLabel: '5e (6h) → « 111. Droite de Mayer »',
        },
      ],
    },
    // ═══════════════════════════════════════════════════════════════════════════════════════════
    {
      id: 'droite-moindres-carres',
      number: 4,
      title: 'Droite des moindres carrés',
      kicker: 'écarts verticaux, somme des carrés minimale, passe par G, coefficient de régression',
      titreCourt: 'Moindres carrés',
      partie: 'Deux droites d’ajustement',
      essentiel: [
        R`La **droite des moindres carrés** s'appelle aussi droite de régression de $y$ en $x$. C'est la droite $y = ax + b$ qui rend **minimale** la somme des carrés des écarts verticaux $\sum \big(y_i - (ax_i + b)\big)^2$.`,
        R`Avec $X_i = x_i - \bar{x}$ et $Y_i = y_i - \bar{y}$ : $a = \dfrac{\sum X_iY_i}{\sum X_i^2}$ (le coefficient de régression), et la droite passe par $G$ : $y - \bar{y} = a(x - \bar{x})$, donc $b = \bar{y} - a\bar{x}$.`,
        R`On calcule à la main sur de petites séries, avec le tableau des écarts. Sinon, on utilise la Casio Graph Math+ : sa régression « ax+b » affiche $a$ et $b$.`,
      ],
      enTroisPhrases: [
        'La droite des moindres carrés est la droite qui colle le mieux au nuage.',
        'Elle rend minimale la somme des carrés des écarts verticaux entre les points et la droite.',
        'Elle passe par $G$, avec $a = \\dfrac{\\sum X_iY_i}{\\sum X_i^2}$ et $b = \\bar{y} - a\\bar{x}$.',
      ],
      cartes: [
        { question: 'Quelle quantité la droite des moindres carrés rend-elle minimale ?', reponse: R`La somme des carrés des écarts **verticaux** : $\sum \big(y_i - (ax_i + b)\big)^2$.` },
        { question: R`Donne la formule de la pente $a$ de la droite des moindres carrés.`, reponse: R`$a = \dfrac{\sum (x_i-\bar{x})(y_i-\bar{y})}{\sum (x_i-\bar{x})^2}$` },
        { question: R`$G(3\,;4)$, $\sum X_iY_i = 6$, $\sum X_i^2 = 10$ : équation de la droite ?`, reponse: R`$a = 0{,}6$ et $b = 4 - 0{,}6 \times 3 = 2{,}2$ : $y = 0{,}6x + 2{,}2$.` },
        { question: 'Quel écart-type lire sur la calculatrice : Sx ou σx ?', reponse: R`$\sigma_x$, qui divise par $n$, comme en 4e ; $S_x$ divise par $n - 1$.` },
      ],
      blocks: [
        { kind: 'video', title: 'La droite des moindres carrés : écarts verticaux, formules et calculatrice' },
        {
          kind: 'para',
          text: R`La droite de Mayer est simple, mais d'autres partages donneraient d'autres droites. Laquelle est **la meilleure** ? Il faut un critère. Pour chaque point, on mesure de combien la droite se trompe. Puis on cherche la droite qui se trompe le moins au total.`,
        },
        {
          kind: 'intuition',
          label: 'Pour visualiser',
          text: R`Imagine que chaque point du nuage est relié à la droite par un petit ressort **vertical**. Un ressort tire d'autant plus fort qu'il est étiré. Lâchée au milieu des points, la droite bouge jusqu'à une position d'équilibre. Dans cette position, les ressorts sont, au total, le moins tendus. Cette position d'équilibre, c'est la droite des moindres carrés.`,
        },
        {
          kind: 'definition',
          label: 'Définition — droite des moindres carrés (droite de régression de y en x)',
          items: [
            R`Prends une droite $y = ax + b$. L'**écart vertical** du point $(x_i\,;y_i)$ est $e_i = y_i - (ax_i + b)$. C'est la différence entre la valeur observée et la valeur donnée par la droite, pour la même abscisse.`,
            R`La **droite des moindres carrés** s'appelle aussi **droite de régression** de $y$ en $x$. Pour elle, la somme des carrés des écarts verticaux $S = \sum_{i=1}^{n} \big(y_i - (ax_i + b)\big)^2$ est la plus petite possible.`,
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'scatterPlot',
            points: SERIE_MAIN,
            xMin: 0,
            xMax: 6,
            yMin: 0,
            yMax: 6.5,
            xTicks: [1, 2, 3, 4, 5],
            yTicks: [1, 2, 3, 4, 5, 6],
            grid: true,
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            lines: [{ a: 0.6, b: 2.2, tone: 'accent', label: 'y = 0,6x + 2,2', labelX: 5.5 }],
            residuals: { a: 0.6, b: 2.2, squares: true },
            caption: R`Les écarts verticaux (en rouge) entre les points et la droite $y = 0{,}6x + 2{,}2$, et leurs carrés (en vert). La droite des moindres carrés est celle dont l'aire totale des carrés est la plus petite. Ici, cette aire vaut $2{,}4$.`,
          },
        },
        {
          kind: 'rappel',
          label: 'Les formules de la droite des moindres carrés',
          items: [
            R`On note $X_i = x_i - \bar{x}$ et $Y_i = y_i - \bar{y}$ les écarts à la moyenne.`,
            R`La pente, appelée **coefficient de régression**, vaut $a = \dfrac{\sum (x_i-\bar{x})(y_i-\bar{y})}{\sum (x_i-\bar{x})^2} = \dfrac{\sum X_iY_i}{\sum X_i^2}$.`,
            R`La droite passe par le point moyen $G$ : son équation est $y - \bar{y} = a(x - \bar{x})$, autrement dit $b = \bar{y} - a\bar{x}$.`,
            R`Ces formules sont démontrées plus bas, avec le sommet d'une parabole, vu en 4e.`,
          ],
        },
        {
          kind: 'methode',
          label: 'À la main, sur une petite série : le tableau des écarts',
          items: [
            R`Calcule $\bar{x}$ et $\bar{y}$ : $G(\bar{x}\,;\bar{y})$.`,
            R`Dans un tableau, calcule pour chaque point $X_i = x_i - \bar{x}$, $Y_i = y_i - \bar{y}$, le produit $X_iY_i$ et le carré $X_i^2$. Contrôle : $\sum X_i = 0$ et $\sum Y_i = 0$.`,
            R`Additionne : $a = \dfrac{\sum X_iY_i}{\sum X_i^2}$, puis $b = \bar{y} - a\bar{x}$.`,
            R`Réserve cette méthode aux petites séries (5 ou 6 points, moyennes simples) ; au-delà, utilise la calculatrice.`,
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Exemple résolu — la droite des moindres carrés à la main',
          blocks: [
            { kind: 'para', text: R`Détermine la droite des moindres carrés du nuage $(1\,;2)$, $(2\,;4)$, $(3\,;5)$, $(4\,;4)$, $(5\,;5)$.` },
            { kind: 'para', text: R`**Point moyen.** $\bar{x} = \dfrac{15}{5} = 3$ et $\bar{y} = \dfrac{20}{5} = 4$ : $G(3\,;4)$.` },
            {
              kind: 'featureTable',
              headers: ['xᵢ', 'yᵢ', 'Xᵢ = xᵢ − x̄', 'Yᵢ = yᵢ − ȳ', 'XᵢYᵢ', 'Xᵢ²'],
              rows: [
                ['$1$', '$2$', '$-2$', '$-2$', '$4$', '$4$'],
                ['$2$', '$4$', '$-1$', '$0$', '$0$', '$1$'],
                ['$3$', '$5$', '$0$', '$1$', '$0$', '$0$'],
                ['$4$', '$4$', '$1$', '$0$', '$0$', '$1$'],
                ['$5$', '$5$', '$2$', '$1$', '$2$', '$4$'],
                [R`$\sum = 15$`, R`$\sum = 20$`, R`$\sum = 0$`, R`$\sum = 0$`, R`$\sum = 6$`, R`$\sum = 10$`],
              ],
            },
            { kind: 'para', text: R`**Pente.** $a = \dfrac{\sum X_iY_i}{\sum X_i^2} = \dfrac{6}{10} = 0{,}6$.` },
            { kind: 'para', text: R`**Ordonnée à l'origine.** $b = \bar{y} - a\bar{x} = 4 - 0{,}6 \times 3 = 2{,}2$.` },
            { kind: 'para', text: R`**Réponse.** La droite des moindres carrés a pour équation $y = 0{,}6x + 2{,}2$. Contrôle à la calculatrice : la régression « ax+b » affiche $a = 0{,}6$ et $b = 2{,}2$.` },
          ],
        },
        {
          kind: 'definition',
          label: 'Propriétés — le symbole Σ',
          items: [
            R`Le symbole $\sum$ (la lettre grecque sigma) résume une somme : $\sum_{i=1}^{n} x_i = x_1 + x_2 + \ldots + x_n$.`,
            R`**Somme d'une constante.** Pour tout réel $a$, $\sum_{i=1}^{n} a = n \cdot a$. On additionne $n$ termes tous égaux à $a$ : $a + a + \ldots + a = n \cdot a$.`,
            R`**Somme d'une somme.** Pour tous réels $a$ et $b$, $\sum_{i=1}^{n} (a\,x_i + b\,y_i) = a\sum_{i=1}^{n} x_i + b\sum_{i=1}^{n} y_i$. On regroupe les termes en $x_i$, puis en $y_i$, et on met $a$ et $b$ en évidence.`,
            R`Exemple : $\sum (x_i - \bar{x}) = \sum x_i - n\,\bar{x} = n\,\bar{x} - n\,\bar{x} = 0$. C'est le contrôle $\sum X_i = 0$ du tableau des écarts.`,
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — pour une pente fixée, la meilleure droite passe par G',
          blocks: [
            { kind: 'para', text: R`Fixons la pente $a$ et cherchons le meilleur $b$. Pose $u_i = y_i - ax_i$ : l'écart vertical s'écrit $u_i - b$, et la somme à minimiser est $S(b) = \sum (u_i - b)^2$.` },
            { kind: 'para', text: R`**Étape 1 — un trinôme en b.** En développant chaque carré, $(u_i - b)^2 = b^2 - 2u_i\,b + u_i^2$, d'où $S(b) = n\,b^2 - 2\left(\sum u_i\right) b + \sum u_i^2$ : un trinôme du second degré en $b$, de coefficient $n > 0$.` },
            { kind: 'para', text: R`**Étape 2 — le sommet (4e).** Un trinôme $Ab^2 + Bb + C$ avec $A > 0$ est minimal en $b = -\dfrac{B}{2A}$. Ici $b = \dfrac{2\sum u_i}{2n}$ $= \dfrac{\sum u_i}{n}$ $= \dfrac{\sum y_i - a\sum x_i}{n}$ $= \bar{y} - a\bar{x}$.` },
            { kind: 'para', text: R`**Étape 3 — conclure.** Avec $b = \bar{y} - a\bar{x}$, on a $\bar{y} = a\bar{x} + b$ : la droite passe par $G(\bar{x}\,;\bar{y})$. Quelle que soit la pente, la meilleure droite passe donc par le point moyen ; il reste à choisir la pente.` },
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — la formule de la pente a',
          blocks: [
            { kind: 'para', text: R`D'après la démonstration précédente, la droite cherchée passe par $G$ : $y = \bar{y} + a(x - \bar{x})$. L'écart vertical du point $(x_i\,;y_i)$ vaut alors $y_i - \bar{y} - a(x_i - \bar{x}) = Y_i - aX_i$.` },
            { kind: 'para', text: R`**Étape 1 — un trinôme en a.** $S(a) = \sum (Y_i - aX_i)^2$ $= a^2\sum X_i^2 - 2a\sum X_iY_i + \sum Y_i^2$, un trinôme en $a$ de coefficient $\sum X_i^2 > 0$ (les $x_i$ ne sont pas tous égaux).` },
            { kind: 'para', text: R`**Étape 2 — le sommet.** Il est minimal en $a = -\dfrac{-2\sum X_iY_i}{2\sum X_i^2} = \dfrac{\sum X_iY_i}{\sum X_i^2}$.` },
            { kind: 'para', text: R`**Conclusion.** La droite des moindres carrés a pour pente $a = \dfrac{\sum (x_i-\bar{x})(y_i-\bar{y})}{\sum (x_i-\bar{x})^2}$ et passe par $G$ : $y - \bar{y} = a(x - \bar{x})$. Pour ces deux valeurs de $a$ et $b$ ensemble, aucune autre droite ne fait mieux.` },
          ],
        },
        {
          kind: 'exemple',
          badge: 'comparer Mayer et moindres carrés par la somme des carrés des écarts',
          formula: R`Reprends le même nuage $(1\,;2)$, $(2\,;4)$, $(3\,;5)$, $(4\,;4)$, $(5\,;5)$. Détermine sa droite de Mayer. Puis compare les sommes des carrés des écarts verticaux des deux droites.`,
          steps: [
            { tag: 'droite de Mayer', text: R`$n = 5$ : groupes de $2$ et de $3$. $G_1(1{,}5\,;3)$, $G_2\left(4\,;\dfrac{14}{3}\right)$ ; $a = \dfrac{14/3 - 3}{4 - 1{,}5} = \dfrac{5/3}{5/2} = \dfrac{2}{3}$ ; $3 = \dfrac{2}{3} \times 1{,}5 + b$, donc $b = 2$ : $y = \dfrac{2}{3}x + 2$.` },
            { tag: 'écarts de la droite de Mayer', text: R`Valeurs de la droite : $\dfrac{8}{3}$, $\dfrac{10}{3}$, $4$, $\dfrac{14}{3}$, $\dfrac{16}{3}$ ; écarts : $-\dfrac{2}{3}$, $\dfrac{2}{3}$, $1$, $-\dfrac{2}{3}$, $-\dfrac{1}{3}$ ; somme des carrés : $\dfrac{4+4+9+4+1}{9} = \dfrac{22}{9} \approx 2{,}44$.` },
            { tag: 'écarts des moindres carrés', text: R`Valeurs de $y = 0{,}6x + 2{,}2$ : $2{,}8$ ; $3{,}4$ ; $4$ ; $4{,}6$ ; $5{,}2$ ; écarts : $-0{,}8$ ; $0{,}6$ ; $1$ ; $-0{,}6$ ; $-0{,}2$ ; somme des carrés : $0{,}64 + 0{,}36 + 1 + 0{,}36 + 0{,}04 = 2{,}4$.` },
          ],
          result: { tag: 'comparaison', text: R`$2{,}4 < 2{,}44$ : la droite des moindres carrés gagne, de peu. Les deux droites passent par $G(3\,;4)$ et se ressemblent ; aucune droite ne peut descendre sous $2{,}4$.` },
        },
        {
          kind: 'atelier',
          tag: 'moindres-carres-widget',
          label: 'Manipule toi-même : ta droite contre celle des moindres carrés',
          caption:
            R`Règle ou fais glisser ta droite. Chaque écart vertical est le côté d’un vrai carré. Rends la somme de leurs aires la plus petite possible. Puis compare avec la meilleure droite. Compare aussi avec la droite de Mayer : 2,4 contre environ 2,44 pour la série du cours.`,
        },
        {
          kind: 'historique',
          titre: 'Une planète perdue et retrouvée',
          text: R`Le 1er janvier 1801, l'astronome **Giuseppe Piazzi** découvre à Palerme un nouvel astre, Cérès. Il le suit pendant quelques semaines, puis le perd dans l'éclat du Soleil. Où le chercher quand il réapparaîtra ? Le jeune **Carl Friedrich Gauss**, 24 ans, calcule son orbite : le chemin de l'astre autour du Soleil. Il part des quelques observations disponibles. Ce sont des mesures imparfaites qu'il faut accorder au mieux. Fin 1801, on retrouve Cérès presque exactement à l'endroit annoncé. Gauss affirmera plus tard utiliser depuis 1795 la **méthode des moindres carrés**. Mais c'est le Français **Adrien-Marie Legendre** qui la publie le premier, en 1805. Gauss ne la publie qu'en 1809, ce qui déclenche une célèbre dispute : qui l'a trouvée le premier ?`,
        },
        {
          kind: 'methode',
          label: 'À la Casio Graph Math+ : a, b et r dans le menu Statistiques',
          items: [
            R`Ouvre le menu **Statistiques** : les listes List 1, List 2… s'affichent. Efface d'abord les anciennes données.`,
            R`Tape les $x_i$ dans List 1, chaque valeur suivie de **EXE**. Passe à List 2 avec la flèche vers la droite. Tape les $y_i$ dans le même ordre.`,
            R`Ouvre les calculs et règle les listes : List 1 pour les $x$, List 2 pour les $y$, fréquence 1. Le calcul à **deux variables** affiche $\bar{x}$, $\sigma_x$, $S_x$, $n$, $\bar{y}$, $\sigma_y$, $S_y$, puis $\sum x$, $\sum x^2$, $\sum y$, $\sum y^2$ et $\sum xy$.`,
            R`Choisis ensuite la **régression** linéaire « ax+b ». La calculatrice affiche $a$ et $b$ (la droite des moindres carrés $y = ax + b$), puis $r$ (point [[#covariance-et-correlation]]). Prends bien « ax+b » et pas « a+bx » : sinon, les rôles de $a$ et $b$ sont échangés.`,
            R`Les intitulés des menus peuvent varier un peu d'une version à l'autre. Vérifie-les une fois avec la petite série de l'exemple à la main : elle doit donner $a = 0{,}6$ et $b = 2{,}2$.`,
          ],
        },
        {
          kind: 'exemple',
          badge: 'à la calculatrice : consommation selon la puissance',
          formula: R`On a relevé la puissance $x$ et la consommation $y$ de huit voitures neuves. La puissance est en chevaux, la consommation en litres aux 100 km : $(75\,;4{,}8)$, $(90\,;5{,}2)$, $(105\,;5{,}6)$, $(120\,;6{,}0)$, $(140\,;6{,}5)$, $(160\,;7{,}1)$, $(180\,;7{,}5)$, $(200\,;8{,}2)$. Détermine la droite des moindres carrés. Puis estime la consommation d'une voiture de $110$ chevaux. Estime aussi la puissance d'une voiture qui consomme $6{,}8$ litres aux 100 km.`,
          steps: [
            { tag: 'saisie et régression ax+b', text: R`Puissances dans List 1, consommations dans List 2. La calculatrice affiche $\bar{x} = 133{,}75$, $\bar{y} = 6{,}3625$, $a \approx 0{,}0267003$ et $b \approx 2{,}79134$.` },
            { tag: 'équation', text: R`$y \approx 0{,}0267x + 2{,}79$. Contrôle : $0{,}0267003 \times 133{,}75 + 2{,}79134$ $\approx 6{,}3625$, la droite passe par $G$.` },
            { tag: 'on cherche y', text: R`Pour $x = 110$ : $y \approx 0{,}0267003 \times 110 + 2{,}79134$ $\approx 5{,}73$ litres aux 100 km (interpolation).` },
            { tag: 'on cherche x', text: R`Pour $y = 6{,}8$ : on résout $0{,}0267003\,x + 2{,}79134 = 6{,}8$, d'où $x = \dfrac{6{,}8 - 2{,}79134}{0{,}0267003} \approx 150$ chevaux.` },
          ],
          result: { tag: 'réponse', text: R`$y \approx 0{,}0267x + 2{,}79$ ; environ $5{,}73$ L/100 km pour $110$ chevaux ; environ $150$ chevaux pour $6{,}8$ L/100 km.` },
        },
        {
          kind: 'astuce',
          label: 'Avec un tableur ou GeoGebra',
          text: R`Dans un tableur (Excel, LibreOffice Calc), place les $x_i$ en colonne A et les $y_i$ en colonne B. Par exemple, utilise les lignes 2 à 9. Les fonctions **MOYENNE(A2:A9)**, **PENTE(B2:B9;A2:A9)**, **ORDONNEE.ORIGINE(B2:B9;A2:A9)** et **COEFFICIENT.CORRELATION(A2:A9;B2:B9)** donnent $\bar{x}$, $a$, $b$ et $r$. Attention : pour la pente et l'ordonnée à l'origine, les $y$ se donnent en premier. Pour le dessin, choisis le graphique « nuage de points ». Fais un clic droit sur un point, puis « Ajouter une courbe de tendance », type linéaire. Affiche l'équation et le coefficient $R^2$. Dans GeoGebra, sélectionne les deux colonnes du tableur. Choisis l'outil d'analyse de régression à deux variables, modèle linéaire. Le nuage, la droite et son équation apparaissent en deux clics.`,
        },
        {
          kind: 'rappel',
          label: 'Remarque — la droite de régression de x en y',
          items: [
            R`La droite étudiée ici minimise les écarts **verticaux** : elle sert à prévoir $y$ à partir de $x$. On pourrait aussi minimiser les écarts **horizontaux**. On obtiendrait la droite de régression de $x$ en $y$. Elle est un peu différente, sauf si les points sont parfaitement alignés.`,
            R`Dans ce cours, on veut parfois estimer $x$ à partir de $y$. On garde alors la droite de $y$ en $x$ et on résout son équation, comme dans l'exemple de la consommation.`,
          ],
        },
        {
          kind: 'historique',
          titre: 'Pourquoi « régression » ?',
          text: R`En 1886, le savant anglais **Francis Galton** compare la taille de près de mille adultes à celle de leurs parents. Des parents très grands ont des enfants grands, mais en moyenne un peu **moins** grands qu'eux. Des parents très petits ont des enfants un peu moins petits. La taille des enfants « régresse » vers la moyenne, écrit-il. Le nom est resté. Depuis, toute droite des moindres carrés s'appelle une droite de **régression**, même quand rien ne régresse.`,
        },
        {
          kind: 'application',
          titre: 'La droite d’étalonnage du laboratoire de chimie',
          text: R`Un chimiste veut connaître la concentration d'un colorant dans une boisson : la quantité de colorant par litre. Il prépare d'abord des solutions de concentration **connue**. Il mesure, pour chacune, l'absorbance : la part de lumière que la solution arrête. Le nuage (concentration ; absorbance) est presque parfaitement aligné. La droite des moindres carrés de ce nuage s'appelle la **droite d'étalonnage**. Il mesure ensuite l'absorbance de la boisson. Puis il lit sur la droite la concentration correspondante. C'est une interpolation : on choisit les solutions étalons pour encadrer la valeur cherchée. Un $r$ très proche de $1$ garantit que la mesure est fiable.`,
          domaines: ['Chimie', 'Biologie'],
        },
        {
          kind: 'piege',
          label: 'Des écarts perpendiculaires à la droite',
          text: R`Les écarts de la méthode des moindres carrés sont **verticaux**. On compare $y_i$ à la valeur $ax_i + b$ donnée par la droite pour la **même** abscisse. Ce ne sont pas les distances des points à la droite, mesurées perpendiculairement.`,
        },
        {
          kind: 'piege',
          label: 'Lire Sx au lieu de σx sur la calculatrice',
          text: R`La Casio Graph Math+ affiche deux écarts-types. $S_x$ (noté sx à l'écran) divise par $n - 1$, et $\sigma_x$ divise par $n$. Le cours, comme en 4e, utilise $\sigma_x$. Pour $a$ et $b$, la question ne se pose pas : la calculatrice les donne directement.`,
        },
        {
          kind: 'piege',
          label: 'Arrondir a trop tôt, ou échanger x̄ et ȳ dans b',
          text: R`$b = \bar{y} - a\bar{x}$, et pas $\bar{x} - a\bar{y}$ : c'est la condition « la droite passe par $G$ », $\bar{y} = a\bar{x} + b$. Et, comme pour Mayer, on calcule $b$ avec la pente non arrondie. Prends $\bar{x} = 133{,}75$ : arrondir $a$ de $0{,}0267003$ à $0{,}03$ décale $b$ de près de $0{,}44$.`,
        },
        {
          kind: 'entrainement',
          title: 'Droite des moindres carrés',
          generatorId: '56gen112',
          description: [R`À la main sur une petite série : point moyen, tableau des écarts, pente, ordonnée à l'origine, prévision. Ou à la calculatrice sur une série réelle : a et b arrondis, prévisions dans les deux sens.`],
          chantier: '5e-6h',
          whereLabel: '5e (6h) → « 112. Droite des moindres carrés »',
        },
        {
          kind: 'entrainement',
          title: 'Quel est le meilleur ajustement ?',
          generatorId: '56gen113',
          chantier: '5e-6h',
          description: [
            R`Deux droites sont proposées pour un même nuage. Calcule l’écart d’un point, puis la somme des carrés des écarts verticaux pour chacune. Désigne la meilleure. Variantes : retrouver laquelle des deux droites est celle des moindres carrés. L’autre est celle de Mayer, et les deux passent par G. Ou bien retirer un point aberrant et recalculer r et la droite.`,
          ],
          whereLabel: '5e (6h) → « 113. Quel est le meilleur ajustement ? »',
        },
      ],
    },
    // ═══════════════════════════════════════════════════════════════════════════════════════════
    {
      id: 'covariance-et-correlation',
      number: 5,
      title: 'Covariance et coefficient de corrélation',
      kicker: 'covariance, sens de la liaison, coefficient r, R², tableau d’interprétation',
      titreCourt: 'Covariance et r',
      partie: 'Mesurer et interpréter la liaison',
      essentiel: [
        R`La **covariance** $\operatorname{Cov}(x,y) = \dfrac{1}{n}\sum (x_i-\bar{x})(y_i-\bar{y})$, ou $\operatorname{Cov}(x,y) = \dfrac{1}{n}\sum x_iy_i - \bar{x}\,\bar{y}$, donne le **sens** de la liaison. Elle est positive si $x$ et $y$ varient dans le même sens, négative sinon.`,
        R`Le **coefficient de corrélation** $r = \dfrac{\operatorname{Cov}(x,y)}{\sigma_x\,\sigma_y}$ est compris entre $-1$ et $1$, sans unité. Plus $|r|$ est proche de $1$, plus les points sont proches de la droite des moindres carrés. On a $|r| = 1$ seulement si les points sont alignés.`,
        R`Intensité selon $|r|$ : nulle sous $0{,}35$, faible jusqu'à $0{,}60$, moyenne jusqu'à $0{,}80$. Elle est forte jusqu'à $0{,}98$, très forte au-delà, parfaite pour $|r| = 1$. Les tableurs donnent $R^2$, avec $|r| = \sqrt{R^2}$.`,
      ],
      enTroisPhrases: [
        'Le coefficient de corrélation $r$ mesure si les points sont proches d\'une droite.',
        'Il est entre $-1$ et $1$ : plus $|r|$ est proche de $1$, plus la liaison est forte.',
        'Le signe de la **covariance**, comme celui de $r$, donne le sens de la liaison.',
      ],
      cartes: [
        { question: R`Donne les deux formules de la covariance.`, reponse: R`$\operatorname{Cov}(x,y) = \dfrac{1}{n}\sum (x_i-\bar{x})(y_i-\bar{y})$ $= \dfrac{1}{n}\sum x_iy_i - \bar{x}\,\bar{y}$` },
        { question: R`$\operatorname{Cov} = 1{,}2$, $\sigma_x = \sqrt{2}$, $\sigma_y = \sqrt{1{,}2}$ : que vaut $r$ et comment l'interpréter ?`, reponse: R`$r = \dfrac{1{,}2}{\sqrt{2{,}4}} \approx 0{,}77$ : corrélation positive moyenne.` },
        { question: R`Un tableur affiche le coefficient de détermination $R^2 = 0{,}81$ pour un nuage qui descend. Que vaut $r$ ?`, reponse: R`$|r| = \sqrt{0{,}81} = 0{,}9$ et le nuage descend, donc $r = -0{,}9$.` },
        { question: R`Pourquoi $a$, $\operatorname{Cov}(x,y)$ et $r$ ont-ils toujours le même signe ?`, reponse: R`$a = \dfrac{\operatorname{Cov}(x,y)}{V(x)}$ et $r = \dfrac{\operatorname{Cov}(x,y)}{\sigma_x\sigma_y}$, avec $V(x) > 0$ et $\sigma_x\sigma_y > 0$.` },
      ],
      blocks: [
        { kind: 'video', title: 'Covariance et coefficient de corrélation : sens et intensité de la liaison' },
        {
          kind: 'rappel',
          label: 'Rappel de 4e — variance et écart-type',
          items: [
            R`La **variance** d'une série $x$ est la moyenne des carrés des écarts à la moyenne : $V(x) = \dfrac{1}{n}\sum (x_i-\bar{x})^2$ $= \dfrac{1}{n}\sum x_i^2 - \bar{x}^2$.`,
            R`L'**écart-type** est sa racine carrée : $\sigma_x = \sqrt{V(x)}$. Il mesure la dispersion des données autour de leur moyenne.`,
          ],
        },
        {
          kind: 'para',
          text: R`Pour une série à deux variables, on voudrait savoir si $x$ et $y$ s'écartent **ensemble** de leurs moyennes. Quand $x_i$ est au-dessus de $\bar{x}$, $y_i$ est-il plutôt au-dessus de $\bar{y}$ ? On remplace le carré $(x_i - \bar{x})^2$ de la variance par le produit $(x_i - \bar{x})(y_i - \bar{y})$.`,
        },
        {
          kind: 'intuition',
          label: 'Pour visualiser : les quatre quadrants autour de G',
          text: R`Trace deux axes par le point moyen $G$. Ils partagent le plan en quatre quadrants, comme quatre coins. Prends un point en haut à droite ($x_i > \bar{x}$ et $y_i > \bar{y}$), ou en bas à gauche. Il donne un produit $(x_i-\bar{x})(y_i-\bar{y})$ **positif**. Un point des deux autres quadrants donne un produit **négatif**. Chaque produit est l'aire (avec un signe) du rectangle qui joint le point à $G$. La covariance fait la moyenne de ces aires. Si les rectangles verts l'emportent, elle est positive et le nuage monte.`,
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'scatterPlot',
            points: BOISSONS,
            xMin: 4,
            xMax: 34,
            yMin: 15,
            yMax: 62,
            xTicks: [5, 10, 15, 20, 25, 30],
            yTicks: [20, 30, 40, 50, 60],
            xAxisLabel: 'température (°C)',
            yAxisLabel: 'boissons',
            quadrants: { x: 20, y: 37.625, rectangles: true },
            marks: [{ x: 20, y: 37.625, label: 'G', tone: 'ink', labelPos: 'right' }],
            caption: R`Boissons vendues selon la température. Presque tous les rectangles qui joignent les points à $G(20\,;37{,}625)$ sont dans les quadrants « $+$ » (verts). Un seul est rouge, et très petit : la covariance est positive.`,
          },
        },
        {
          kind: 'atelier',
          tag: 'quadrants-covariance-widget',
          label: 'Manipule toi-même : les quatre quadrants de la covariance',
          caption:
            R`Deux axes passent par G. Chaque point dessine son rectangle jusqu’à G. Il est vert en haut à droite et en bas à gauche (produit positif), rouge ailleurs (produit négatif). La covariance fait le bilan. Le nuage en arc donne une covariance nulle alors que les points sont liés.`,
        },
        {
          kind: 'definition',
          label: 'Définition — covariance',
          items: [
            R`La **covariance** de $x$ et $y$ est la moyenne des produits des écarts à la moyenne : $\operatorname{Cov}(x,y) = \dfrac{1}{n}\sum_{i=1}^{n} (x_i-\bar{x})(y_i-\bar{y})$.`,
            R`On la calcule aussi par la formule $\operatorname{Cov}(x,y) = \dfrac{1}{n}\sum x_iy_i - \bar{x}\,\bar{y}$ (démontrée ci-dessous), pratique avec la calculatrice.`,
            R`Son **signe** donne le **sens** de la liaison. Une covariance positive indique que $x$ et $y$ varient dans le même sens. Une covariance négative indique que l'une diminue quand l'autre augmente.`,
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — les deux formules de la covariance sont égales',
          blocks: [
            { kind: 'para', text: R`On développe chaque produit : $(x_i-\bar{x})(y_i-\bar{y})$ $= x_iy_i - \bar{x}\,y_i - \bar{y}\,x_i + \bar{x}\,\bar{y}$.` },
            { kind: 'para', text: R`**Étape 1 — sommer.** $\sum (x_i-\bar{x})(y_i-\bar{y})$ $= \sum x_iy_i - \bar{x}\sum y_i - \bar{y}\sum x_i + n\,\bar{x}\,\bar{y}$.` },
            { kind: 'para', text: R`**Étape 2 — remplacer les sommes.** $\sum y_i = n\bar{y}$ et $\sum x_i = n\bar{x}$ : la somme vaut $\sum x_iy_i - n\bar{x}\bar{y} - n\bar{x}\bar{y} + n\bar{x}\bar{y}$ $= \sum x_iy_i - n\,\bar{x}\,\bar{y}$.` },
            { kind: 'para', text: R`**Étape 3 — diviser par n.** $\operatorname{Cov}(x,y) = \dfrac{1}{n}\sum x_iy_i - \bar{x}\,\bar{y}$. Avec $y = x$, on retrouve la formule de la variance vue en 4e : $V(x) = \dfrac{1}{n}\sum x_i^2 - \bar{x}^2$.` },
          ],
        },
        {
          kind: 'definition',
          label: 'Définition — coefficient de corrélation linéaire',
          items: [
            R`Le **coefficient de corrélation linéaire** est $r = \dfrac{\operatorname{Cov}(x,y)}{\sigma_x\,\sigma_y}$. Il mesure à quel point les points du nuage sont concentrés autour de la droite des moindres carrés.`,
            R`$r$ est toujours compris entre $-1$ et $1$ et n'a pas d'unité. Son signe est celui de la covariance. Si $|r|$ est proche de $1$, la droite des moindres carrés est un bon ajustement du nuage. Et $|r| = 1$ seulement si les points sont parfaitement alignés.`,
            R`Les calculatrices et les tableurs donnent souvent le **coefficient de détermination** $R^2$. Pour un ajustement affine par les moindres carrés, $R^2 = r^2$, donc $|r| = \sqrt{R^2}$. Le signe de $r$ se lit sur le nuage, ou sur la pente.`,
          ],
        },
        {
          kind: 'featureTable',
          caption: 'Interprétation du coefficient de corrélation',
          headers: ['Corrélation', 'r positif', 'r négatif'],
          rows: [
            ['parfaite', '$r = 1$', '$r = -1$'],
            ['très forte', R`$0{,}98 \le r < 1$`, R`$-1 < r \le -0{,}98$`],
            ['forte', R`$0{,}80 \le r < 0{,}98$`, R`$-0{,}98 < r \le -0{,}80$`],
            ['moyenne', R`$0{,}60 \le r < 0{,}80$`, R`$-0{,}80 < r \le -0{,}60$`],
            ['faible', R`$0{,}35 \le r < 0{,}60$`, R`$-0{,}60 < r \le -0{,}35$`],
            ['nulle', { text: R`$-0{,}35 < r < 0{,}35$`, tone: 'bad' }, { text: R`$-0{,}35 < r < 0{,}35$`, tone: 'bad' }],
          ],
        },
        {
          kind: 'exemple',
          badge: 'covariance et r à la main, même série qu’au § 4',
          formula: R`Pour le nuage $(1\,;2)$, $(2\,;4)$, $(3\,;5)$, $(4\,;4)$, $(5\,;5)$, calcule la covariance par les deux formules, les écarts-types et $r$, puis interprète.`,
          steps: [
            { tag: 'covariance (écarts)', text: R`Avec le tableau du point [[#droite-moindres-carres]] : $\sum X_iY_i = 6$, donc $\operatorname{Cov}(x,y) = \dfrac{6}{5} = 1{,}2$.` },
            { tag: 'covariance (produits)', text: R`$\sum x_iy_i = 2 + 8 + 15 + 16 + 25$ $= 66$, donc $\operatorname{Cov}(x,y) = \dfrac{66}{5} - 3 \times 4$ $= 13{,}2 - 12$ $= 1{,}2$.` },
            { tag: 'écarts-types', text: R`$\sum X_i^2 = 10$ et $\sum Y_i^2 = 4 + 0 + 1 + 0 + 1 = 6$ : $\sigma_x = \sqrt{\dfrac{10}{5}} = \sqrt{2}$ et $\sigma_y = \sqrt{\dfrac{6}{5}} = \sqrt{1{,}2}$.` },
            { tag: 'coefficient de corrélation', text: R`$r = \dfrac{1{,}2}{\sqrt{2} \times \sqrt{1{,}2}} = \dfrac{1{,}2}{\sqrt{2{,}4}} \approx 0{,}77$.` },
          ],
          result: { tag: 'interprétation', text: R`$\operatorname{Cov} > 0$ : liaison croissante ; $0{,}60 \le r < 0{,}80$ : corrélation **moyenne**. La droite $y = 0{,}6x + 2{,}2$ résume le nuage, mais les points s'en écartent nettement.` },
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — a, Cov et r ont le même signe',
          blocks: [
            { kind: 'para', text: R`**Étape 1 — la pente avec la covariance.** En divisant le numérateur et le dénominateur de $a$ par $n$ : $a = \dfrac{\frac{1}{n}\sum X_iY_i}{\frac{1}{n}\sum X_i^2} = \dfrac{\operatorname{Cov}(x,y)}{V(x)}$.` },
            { kind: 'para', text: R`**Étape 2 — les dénominateurs sont positifs.** $V(x) > 0$ et $\sigma_x\,\sigma_y > 0$ dès que les $x_i$ ne sont pas tous égaux, ni les $y_i$.` },
            { kind: 'para', text: R`**Conclusion.** $a = \dfrac{\operatorname{Cov}(x,y)}{V(x)}$ et $r = \dfrac{\operatorname{Cov}(x,y)}{\sigma_x\,\sigma_y}$ ont le signe de la covariance. Une droite de régression qui monte va donc avec une covariance et un $r$ positifs. Sur l'exemple, $a = \dfrac{1{,}2}{2} = 0{,}6$.` },
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — r est compris entre −1 et 1',
          blocks: [
            { kind: 'para', text: R`Reprenons la somme des carrés des écarts verticaux de la droite des moindres carrés : $S = a^2\sum X_i^2 - 2a\sum X_iY_i + \sum Y_i^2$, avec $a\sum X_i^2 = \sum X_iY_i$.` },
            { kind: 'para', text: R`**Étape 1 — la plus petite somme.** $a^2\sum X_i^2 = a\sum X_iY_i$, donc la plus petite somme vaut $S_m = \sum Y_i^2 - a\sum X_iY_i$.` },
            { kind: 'para', text: R`**Étape 2 — avec σ et Cov.** $\sum Y_i^2 = n\,\sigma_y^2$, $\sum X_iY_i = n\operatorname{Cov}(x,y)$ et $a = \dfrac{\operatorname{Cov}(x,y)}{\sigma_x^2}$ : $S_m = n\,\sigma_y^2 - n\dfrac{\operatorname{Cov}(x,y)^2}{\sigma_x^2}$ $= n\,\sigma_y^2\left(1 - \dfrac{\operatorname{Cov}(x,y)^2}{\sigma_x^2\,\sigma_y^2}\right)$ $= n\,\sigma_y^2\,(1 - r^2)$.` },
            { kind: 'para', text: R`**Étape 3 — conclure.** Une somme de carrés est positive ou nulle, et $n\,\sigma_y^2 > 0$. Donc $1 - r^2 \ge 0$, autrement dit $-1 \le r \le 1$. De plus, $r = \pm 1$ exactement quand $S_m = 0$ : quand tous les points sont **sur** la droite. Plus $|r|$ est proche de $1$, plus la somme des carrés des écarts est petite. Voilà pourquoi $r$ mesure la qualité de l'ajustement affine.` },
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — changer d’unité ou d’origine ne change pas r',
          blocks: [
            { kind: 'para', text: R`Remplaçons chaque $x_i$ par $x'_i = kx_i + c$, avec $k > 0$. Changer d'unité, c'est multiplier par $k$. Changer d'origine, c'est ajouter $c$, comme quand on compte les années à partir de 2000.` },
            { kind: 'para', text: R`**Étape 1 — les écarts sont multipliés par k.** On sait depuis la 4e que $\bar{x}' = k\bar{x} + c$. Donc $x'_i - \bar{x}' = k\,(x_i - \bar{x})$ : le décalage $c$ disparaît.` },
            { kind: 'para', text: R`**Étape 2 — Cov et σ.** $\operatorname{Cov}(x',y) = \dfrac{1}{n}\sum k\,(x_i-\bar{x})(y_i-\bar{y})$ $= k\operatorname{Cov}(x,y)$ et $\sigma_{x'} = k\,\sigma_x$ (car $k > 0$).` },
            { kind: 'para', text: R`**Conclusion.** $r' = \dfrac{k\operatorname{Cov}(x,y)}{k\,\sigma_x\,\sigma_y} = r$. Le même raisonnement vaut pour $y$. On peut donc centrer les années ou passer des centimètres aux mètres sans changer $r$. Seule la pente $a$ change. Si $k < 0$, $r$ change de signe.` },
          ],
        },
        {
          kind: 'atelier',
          tag: 'changer-unites-widget',
          label: 'Manipule toi-même : changer d’unités',
          caption:
            R`Passe des centimètres aux mètres, des kilogrammes aux grammes, ou centre les années (compte-les à partir d’une année de départ). Le nuage reste le même dessin et la pente change. Mais r ne bouge pas (démonstration ci-dessus).`,
        },
        {
          kind: 'methode',
          label: 'À la calculatrice : r se lit, la covariance se calcule',
          items: [
            R`La régression « ax+b » (point [[#droite-moindres-carres]]) affiche directement $r$. Le calcul à deux variables affiche $\sigma_x$ et $\sigma_y$.`,
            R`Elle n'affiche pas la covariance : calcule-la avec $\operatorname{Cov}(x,y) = \dfrac{\sum xy}{n} - \bar{x}\,\bar{y}$, en lisant $\sum xy$, $n$, $\bar{x}$ et $\bar{y}$ dans les résultats du calcul. Contrôle : $r = \dfrac{\operatorname{Cov}(x,y)}{\sigma_x\,\sigma_y}$ doit redonner la valeur affichée.`,
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Exemple résolu — boissons et abonnements : covariance positive puis négative',
          blocks: [
            { kind: 'para', text: R`**1. Boissons.** Une école relève, sur huit jours, la température moyenne $x$ (en °C) et le nombre de boissons vendues $y$ : $(8\,;21)$, $(12\,;29)$, $(15\,;27)$, $(19\,;38)$, $(22\,;36)$, $(25\,;47)$, $(28\,;45)$, $(31\,;58)$.` },
            { kind: 'para', text: R`À la calculatrice : $n = 8$, $\bar{x} = 20$, $\bar{y} = 37{,}625$, $\sum xy = 6\,668$, $\sigma_x \approx 7{,}483$, $\sigma_y \approx 11{,}313$. Donc $\operatorname{Cov}(x,y) = \dfrac{6\,668}{8} - 20 \times 37{,}625$ $= 833{,}5 - 752{,}5$ $= 81$ et $r = \dfrac{81}{7{,}483 \times 11{,}313} \approx 0{,}96$ (la calculatrice affiche aussi $r \approx 0{,}957$).` },
            { kind: 'para', text: R`Covariance positive : plus il fait chaud, plus on vend de boissons. $0{,}80 \le r < 0{,}98$ : corrélation **forte**.` },
            { kind: 'para', text: R`**2. Abonnements.** Une salle de sport demande à des jeunes combien s'abonneraient selon le prix annuel $x$ (en euros) : $(160\,;52)$, $(180\,;47)$, $(200\,;41)$, $(220\,;36)$, $(240\,;29)$, $(260\,;22)$, $(280\,;15)$, $(300\,;9)$.` },
            { kind: 'para', text: R`À la calculatrice : $\bar{x} = 230$, $\bar{y} = 31{,}375$, $\sum xy = 52\,480$, $\sigma_x \approx 45{,}826$, $\sigma_y \approx 14{,}343$. Donc $\operatorname{Cov}(x,y) = \dfrac{52\,480}{8} - 230 \times 31{,}375$ $= 6\,560 - 7\,216{,}25$ $= -656{,}25$ et $r \approx -0{,}998$.` },
            { kind: 'para', text: R`Covariance négative : plus le prix monte, moins il y a d'abonnés. $-1 < r \le -0{,}98$ : corrélation négative **très forte** ; la droite $y \approx -0{,}3125x + 103{,}25$ est un excellent modèle sur cette plage de prix.` },
          ],
        },
        {
          kind: 'historique',
          titre: 'Bravais et Pearson, les deux pères de r',
          text: R`En 1846, le physicien français **Auguste Bravais** étudie les erreurs de mesure de la position d'un point. Il écrit une formule très proche de notre coefficient de corrélation. Le mot « corrélation » est rendu célèbre par Francis Galton à la fin des années 1880. Vers 1896, l'Anglais **Karl Pearson** en fait l'outil de base des statisticiens et des biologistes. Il utilise la formule $r = \dfrac{\operatorname{Cov}(x,y)}{\sigma_x\,\sigma_y}$, celle que tu utilises. En l'honneur des deux, on parle souvent du coefficient de **Bravais-Pearson**.`,
        },
        {
          kind: 'exempleLibre',
          label: 'Exemple résolu — associer cinq nuages à cinq valeurs de r',
          blocks: [
            { kind: 'para', text: R`Associe chaque nuage à son coefficient de corrélation parmi $-0{,}93$ ; $-0{,}45$ ; $0{,}05$ ; $0{,}70$ ; $0{,}99$.` },
            { kind: 'illustrationGroup', items: NUAGES_R.map((n, i) => nuageR(n.ys, i + 1)) },
            { kind: 'para', text: R`**Le signe d'abord.** Les nuages 4 et 5 descendent : ils reçoivent les deux valeurs négatives. Les nuages 1 et 2 montent nettement. Le nuage 3 ne montre aucune tendance.` },
            { kind: 'para', text: R`**Puis l'intensité.** Le nuage 2 est presque une droite : $r = 0{,}99$ ; le nuage 1 monte mais il est dispersé : $r = 0{,}70$. Le nuage 4 est serré autour d'une droite qui descend : $r = -0{,}93$ ; le nuage 5 descend à peine, très dispersé : $r = -0{,}45$. Le nuage 3 : $r = 0{,}05$, corrélation nulle.` },
          ],
        },
        {
          kind: 'atelier',
          tag: 'devine-r-widget',
          label: 'Manipule toi-même : devine r',
          caption:
            'Estime le coefficient de corrélation d’un nuage tiré au hasard, puis vérifie. Dans l’autre mode, fabrique toi-même un nuage dont r vaut une valeur donnée, à 0,05 près.',
        },
        {
          kind: 'piege',
          label: 'r = 0 ne veut pas dire « aucun lien »',
          text: R`$r$ mesure une liaison **linéaire** : une liaison en ligne droite. Pour la recette selon le prix (point [[#ajuster-affine-ou-pas]], nuage B), le lien est très fort mais en arc, et $r \approx 0{,}03$ ! Une parabole parfaite et symétrique peut même donner $r = 0$. À l'inverse, le nuage des bactéries (point [[#ajuster-affine-ou-pas]], nuage C) donne $r \approx 0{,}95$. Pourtant, la bonne courbe n'est pas une droite. On regarde le nuage avant de conclure.`,
        },
        {
          kind: 'piege',
          label: 'Confondre R² et r',
          text: R`Un tableur affiche $R^2 = 0{,}64$ : alors $|r| = \sqrt{0{,}64} = 0{,}8$, et pas $0{,}64$. Et la racine ne donne pas le signe : pour un nuage qui descend, $r = -0{,}8$.`,
        },
        {
          kind: 'piege',
          label: 'Un r plus grand que 1',
          text: R`Un coefficient comme $r = 1{,}3$ est impossible (démonstration ci-dessus). Il trahit une erreur de calcul. Souvent, on a pris $S_x$ à la place de $\sigma_x$, mal calculé la covariance ou oublié une racine.`,
        },
        {
          kind: 'entrainement',
          title: 'Covariance et coefficient de corrélation',
          generatorId: '56gen114',
          description: [R`Calcule la covariance par les deux formules. Calcule les écarts-types σx et σy, sans les confondre avec Sx et Sy, puis r. Interprète le sens et l'intensité de la corrélation avec le tableau du cours.`],
          chantier: '5e-6h',
          whereLabel: '5e (6h) → « 114. Covariance et coefficient de corrélation »',
        },
      ],
    },
    // ═══════════════════════════════════════════════════════════════════════════════════════════
    {
      id: 'interpreter-la-liaison',
      number: 6,
      title: 'Interpréter : fiabilité, point aberrant, corrélation et causalité',
      kicker: 'modèle fiable ?, extrapolation abusive, point aberrant, cause commune, coïncidence, décalage dans le temps',
      titreCourt: 'Interpréter',
      partie: 'Mesurer et interpréter la liaison',
      essentiel: [
        R`Une prévision est raisonnable si $|r|$ est proche de $1$. Il faut aussi que ce soit une interpolation plutôt qu'une extrapolation. Et le contexte doit rester le même que celui des données.`,
        R`Un seul **point aberrant** peut faire basculer la droite et effondrer $r$. On regarde donc toujours le nuage avant de calculer. Et on se demande si ce point a une explication.`,
        R`**Corrélation ne signifie pas causalité**. Une forte corrélation peut venir d'une cause commune (une troisième variable) ou d'une coïncidence. Elle peut aussi venir d'une causalité dans l'autre sens, ou d'un effet décalé dans le temps.`,
      ],
      enTroisPhrases: [
        'On juge si une prévision faite avec la droite est fiable.',
        'Il faut $|r|$ proche de $1$, une interpolation, et le même contexte que les données.',
        '**Corrélation ne veut pas dire causalité** : une troisième variable peut tout expliquer.',
      ],
      cartes: [
        { question: 'Quelles trois questions se poser avant de faire confiance à une prévision ?', reponse: R`$|r|$ est-il proche de $1$ ? Est-ce une interpolation ? Le contexte est-il le même que celui des données ?` },
        { question: 'Les ventes de crèmes glacées et de crème solaire sont fortement corrélées. Pourquoi ?', reponse: 'Cause commune : le soleil et la chaleur font augmenter les deux.' },
        { question: R`Une droite d'ajustement prévoit $-28$ décès pour 1 000 naissances. Qu'en conclure ?`, reponse: 'L’extrapolation est abusive : on est trop loin des données, la relation n’est plus affine.' },
        { question: 'Que montre le quartet d’Anscombe ?', reponse: R`Quatre séries de mêmes moyennes, même $r$ et même droite, aux nuages complètement différents : il faut regarder le nuage.` },
      ],
      blocks: [
        { kind: 'video', title: 'Interpréter une corrélation : fiabilité, point aberrant, causalité' },
        {
          kind: 'methode',
          label: 'Une prévision est-elle raisonnable ? Trois questions',
          items: [
            R`**Le modèle est-il fiable ?** Le nuage est-il à peu près aligné, et $|r|$ proche de $1$ (corrélation forte ou très forte) ?`,
            R`**Interpole-t-on ?** Une valeur de $x$ dans l'intervalle des données donne une prévision sûre. Hors de cet intervalle, la prudence s'impose, d'autant plus qu'on s'en éloigne.`,
            R`**Le contexte est-il le même ?** La droite décrit la situation où les données ont été prises (même saison, même époque, même population). Si cette situation change, la droite ne vaut plus.`,
          ],
        },
        {
          kind: 'exemple',
          badge: 'mortalité infantile : quand l’extrapolation devient absurde',
          formula: R`On donne le taux de mortalité infantile d'un pays. C'est le nombre de décès d'enfants de moins d'un an pour 1 000 naissances. Les données vont par périodes de cinq ans, de 1946–1950 ($x = 1$) à 1971–1975 ($x = 6$) : $60$ ; $46$ ; $37$ ; $30$ ; $25$ ; $21$. Ces valeurs sont arrondies, pour l'exemple. Détermine la droite des moindres carrés et $r$, puis estime le taux pour 2001–2005. Que penser de ce modèle ?`,
          steps: [
            { tag: 'droite et r', text: R`À la calculatrice : $a \approx -7{,}57$, $b = 63$, $r \approx -0{,}97$. La corrélation est négative et forte.` },
            { tag: 'rang de 2001–2005', text: R`Les périodes de cinq ans se suivent : 1976–1980 est la période 7, … , 2001–2005 la période 12.` },
            { tag: 'prévision', text: R`$y \approx -7{,}57 \times 12 + 63 \approx -27{,}8$ : la droite prévoit environ $-28$ décès pour 1 000 naissances.` },
            { tag: 'interprétation', text: R`Un nombre de décès négatif est impossible. La période 12 est très loin des données ($x$ de $1$ à $6$). Et le nuage n'est pas vraiment aligné : la baisse **ralentit**. Il est de plus en plus difficile de gagner des vies quand le taux est déjà bas. Malgré $r \approx -0{,}97$, la droite ne vaut que près des données.` },
          ],
          result: { tag: 'conclusion', text: R`l'ajustement affine décrit bien 1946–1975. Mais l'extrapolation à 2001–2005 est absurde : un $r$ proche de $-1$ ne rend pas une prévision lointaine fiable.` },
          illustration: {
            kind: 'scatterPlot',
            points: pts([1, 2, 3, 4, 5, 6], [60, 46, 37, 30, 25, 21]),
            xMin: 0,
            xMax: 13,
            yMin: -40,
            yMax: 70,
            xTicks: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
            yTicks: [-40, -20, 0, 20, 40, 60],
            grid: true,
            xAxisLabel: 'période',
            yAxisLabel: 'décès pour 1 000',
            bands: [{ from: 1, to: 6, tone: 'good', label: 'données' }],
            lines: [
              { a: 0, b: 0, tone: 'faint', dashed: true },
              { a: -53 / 7, b: 63, tone: 'accent', label: 'y = −7,57x + 63', labelX: 10.2, labelPos: 'below' },
            ],
            marks: [{ x: 12, y: -27.86, label: '−28 ?', tone: 'bad', labelPos: 'above-right' }],
            caption: R`Les six périodes de données (zone verte) et la droite des moindres carrés. Prolongée jusqu'à 2001–2005, elle passe sous la ligne des $0$ décès (en pointillés).`,
          },
        },
        {
          kind: 'para',
          text: R`Un point très éloigné des autres s'appelle un **point aberrant**. Il peut à lui seul faire pivoter la droite des moindres carrés. En effet, ce sont les **carrés** des écarts qui comptent : un grand écart pèse énormément. Ce point peut venir d'une erreur de mesure ou de saisie. Il peut aussi venir d'un événement exceptionnel. Exemple : dans le commerce de la Belgique avec l'étranger, l'année de crise 2009 sort du lot. Ses importations et ses exportations sont bien plus basses que celles des années voisines. On ne supprime pas un point parce qu'il dérange. On cherche d'abord son explication, et on dit clairement ce qu'on a fait.`,
        },
        {
          kind: 'exemple',
          badge: 'retirer un point aberrant et recalculer',
          formula: R`Six élèves donnent leur temps de révision $x$ (en heures) et leur note $y$ sur 20 : $(1\,;6)$, $(2\,;8)$, $(3\,;10)$, $(4\,;11)$, $(5\,;14)$, $(6\,;4)$. Le sixième élève était malade le jour de l'interrogation. Calcule la droite des moindres carrés et $r$ avec, puis sans ce point.`,
          steps: [
            { tag: 'avec les six points', text: R`À la calculatrice : $a \approx 0{,}26$, $b \approx 7{,}93$, $r \approx 0{,}13$. Corrélation nulle : la droite est presque horizontale.` },
            { tag: 'sans le point (6 ; 4)', text: R`$G(3\,;9{,}8)$, $\sum X_iY_i = 19$, $\sum X_i^2 = 10$, $\sum Y_i^2 = 36{,}8$ : $a = 1{,}9$, $b = 9{,}8 - 1{,}9 \times 3 = 4{,}1$ et $r = \dfrac{19}{\sqrt{10 \times 36{,}8}} \approx 0{,}99$.` },
            { tag: 'interprétation', text: R`Un seul point a fait passer $r$ de $0{,}99$ (très forte) à $0{,}13$ (nulle). Ici, le point a une explication : la maladie. On peut donc l'écarter pour étudier le lien entre révision et note, en le signalant.` },
          ],
          result: { tag: 'réponse', text: R`avec : $y \approx 0{,}26x + 7{,}93$, $r \approx 0{,}13$ ; sans : $y = 1{,}9x + 4{,}1$, $r \approx 0{,}99$.` },
          illustration: {
            kind: 'scatterPlot',
            points: [...pts([1, 2, 3, 4, 5], [6, 8, 10, 11, 14]), { x: 6, y: 4, tone: 'bad', label: 'malade' }],
            xMin: 0,
            xMax: 7,
            yMin: 0,
            yMax: 18,
            xTicks: [1, 2, 3, 4, 5, 6],
            yTicks: [4, 8, 12, 16],
            grid: true,
            xAxisLabel: 'heures',
            yAxisLabel: 'note',
            lines: [
              { a: 1.9, b: 4.1, tone: 'good', label: 'sans : y = 1,9x + 4,1', labelX: 3.2 },
              { a: 0.257143, b: 7.933333, tone: 'bad', dashed: true, label: 'avec : y ≈ 0,26x + 7,93', labelX: 5.2, labelPos: 'below' },
            ],
            caption: R`Le point de l'élève malade (en rouge) fait basculer la droite : sans lui, $r \approx 0{,}99$ ; avec lui, $r \approx 0{,}13$.`,
          },
        },
        {
          kind: 'atelier',
          tag: 'point-aberrant-widget',
          label: 'Manipule toi-même : le point aberrant',
          caption:
            R`Fais glisser le point rouge loin du nuage. La droite des moindres carrés bascule et r chute, alors que les huit autres points n’ont pas bougé. Le bouton « Quartet d’Anscombe » montre les quatre séries de 1973. Elles ont les mêmes moyennes, les mêmes écarts-types, le même r et la même droite… et quatre nuages très différents.`,
        },
        {
          kind: 'illustrationGroup',
          items: ANSCOMBE.map(nuageAnscombe),
        },
        {
          kind: 'historique',
          titre: 'Le quartet d’Anscombe (1973)',
          text: R`En 1973, le statisticien anglais **Francis Anscombe** publie quatre petites séries de $11$ points, dessinées ci-dessus. Elles ont les mêmes moyennes ($\bar{x} = 9$, $\bar{y} \approx 7{,}5$) et les mêmes variances. Elles ont aussi le même coefficient de corrélation $r \approx 0{,}82$ et la même droite des moindres carrés $y \approx 0{,}5x + 3$. Pourtant, leurs nuages n'ont rien à voir. Le premier est à peu près aligné, le deuxième est une courbe parfaite. Le troisième est une droite dérangée par un point aberrant. Le dernier est un nuage vertical dont un seul point fait toute la droite. Sa leçon reste vraie à l'heure des ordinateurs : **regarde le nuage avant de calculer**.`,
        },
        { kind: 'subheading', text: 'Corrélation ne signifie pas causalité' },
        {
          kind: 'definition',
          label: 'Corrélation et causalité',
          items: [
            R`Deux variables sont **corrélées** quand elles varient ensemble (ici, $|r|$ proche de $1$). Il y a **causalité** quand la variation de l'une **entraîne** celle de l'autre.`,
            R`Une forte corrélation ne prouve pas une causalité. Elle peut venir d'une **cause commune** : une troisième variable fait varier les deux. Elle peut venir d'une **coïncidence** : deux évolutions sans rapport qui se ressemblent. Elle peut venir d'une **causalité inverse** : c'est $y$ qui agit sur $x$. Enfin, l'effet peut être **décalé dans le temps**, et une comparaison au même moment ne le voit pas.`,
          ],
        },
        {
          kind: 'intuition',
          label: 'Pour visualiser : la troisième variable cachée',
          text: R`Dans une école primaire, les élèves qui ont les plus grands pieds font moins de fautes d'orthographe. La corrélation négative entre pointure et nombre de fautes est forte. Faut-il étirer les pieds des enfants ? Non ! Les plus grands pieds sont ceux des élèves les plus **âgés**. Ils ont aussi appris l'orthographe plus longtemps. L'âge est la cause commune, cachée derrière les deux variables observées.`,
        },
        {
          kind: 'historique',
          titre: 'La bière américaine et les bébés japonais',
          text: R`**Paul Watzlawick** (1921–2007), psychologue, racontait cette histoire. Vers 1950, la bière bue sur la côte ouest américaine et la mortalité infantile au Japon étaient très corrélées. Les Américains assoiffés tuaient-ils les bébés japonais ? Non ! Une vague de chaleur sur le Pacifique explique les deux : c'est la cause commune.`,
        },
        {
          kind: 'exempleLibre',
          label: 'Exemple résolu — trois corrélations, trois explications',
          blocks: [
            { kind: 'para', text: R`On constate une forte corrélation dans chacune des situations suivantes. Y a-t-il causalité ?` },
            { kind: 'para', text: R`**1. En été, la vente des crèmes glacées et celle des lunettes de soleil.** Pas de causalité : manger une glace ne donne pas envie de lunettes. **Cause commune** : le soleil et la chaleur font monter les deux ventes.` },
            { kind: 'para', text: R`**2. Sur dix ans, le nombre de lapins dans une région et un indice de la Bourse de New York.** Pas de causalité, pas de cause commune possible : c'est une **coïncidence**. En comparant assez de séries qui évoluent dans le temps, on finit toujours par en trouver deux qui se ressemblent.` },
            { kind: 'para', text: R`**3. L'alcoolémie (la quantité d'alcool dans le sang) des conducteurs et le nombre d'accidents de la route.** Ici, la causalité est **réelle**. D'autres études l'ont établie : des expériences de temps de réaction, des comparaisons à conditions égales. L'alcool ralentit les réflexes et altère le jugement. C'est ce qui justifie les limites légales et les contrôles. La corrélation seule n'aurait pas suffi à le prouver.` },
          ],
        },
        {
          kind: 'para',
          text: R`Le temps peut aussi brouiller les pistes. Une entreprise compare, année par année, son budget de publicité et son bénéfice. Elle peut trouver une corrélation faible, voire négative. Elle risque alors de conclure que la publicité ne sert à rien. Mais une campagne produit souvent ses effets **plus tard**. Comparons le budget d'une année au bénéfice de l'**année suivante** : la corrélation peut devenir forte. Avant de conclure à l'absence de lien, on se demande si l'effet n'est pas décalé.`,
        },
        {
          kind: 'application',
          titre: 'Le chocolat rend-il génial ?',
          text: R`En 2012, une revue médicale réputée publie un graphique amusant. Il porte sur une vingtaine de pays. Il compare la consommation annuelle de chocolat par habitant et le nombre de prix Nobel par habitant. La corrélation est forte ($r \approx 0{,}79$). Faut-il manger du chocolat pour décrocher un Nobel ? Personne ne le pense sérieusement. Les pays riches consomment plus de chocolat **et** financent davantage la recherche et l'enseignement. La richesse du pays est une cause commune. Depuis, l'exemple sert dans les cours de statistique. Il rappelle qu'une corrélation, même forte, ne suffit pas à établir une causalité. Il faut une explication et, quand c'est possible, une expérience.`,
          domaines: ['Médecine', 'Économie'],
        },
        {
          kind: 'piege',
          label: '« r est proche de 1, donc x cause y »',
          text: R`Un $|r|$ proche de $1$ dit seulement que les points sont proches d'une droite. Il ne dit ni laquelle des deux variables agit sur l'autre, ni même si l'une agit sur l'autre. La causalité se justifie par le contexte ou par une expérience, jamais par $r$ seul.`,
        },
        {
          kind: 'piege',
          label: 'Prolonger la droite très loin des données',
          text: R`Une droite prolongée trop loin finit toujours par dire des absurdités. Exemples : la mortalité infantile négative, la consommation d'électricité nulle à $35$ °C. Une prévision par extrapolation s'accompagne d'une réserve, d'autant plus forte qu'on s'éloigne des données.`,
        },
        {
          kind: 'piege',
          label: 'Calculer avant d’avoir regardé le nuage',
          text: R`Le quartet d'Anscombe le montre : les mêmes $a$, $b$ et $r$ peuvent décrire des nuages très différents. Ce peut être une droite, une courbe, ou un nuage où un seul point décide de tout. Dessine (ou fais dessiner) le nuage avant tout calcul.`,
        },
        {
          kind: 'entrainement',
          title: 'Modéliser et prévoir en contexte',
          generatorId: '56gen115',
          chantier: '5e-6h',
          description: [
            R`Une série réaliste : dilatation, grue, pièces défectueuses, ventes, population, consommation. À la calculatrice, trouve la droite des moindres carrés et r, puis dis si le modèle est fiable. Fais une prévision, interpolation ou extrapolation, et trouve quand un seuil sera atteint (« quand atteindra-t-on 5 % ? »).`,
          ],
          whereLabel: '5e (6h) → « 115. Modéliser et prévoir en contexte »',
        },
        {
          kind: 'entrainement',
          title: 'Corrélation ou causalité ?',
          generatorId: '56gen116',
          chantier: '5e-6h',
          description: [
            'Une forte corrélation, puis une conclusion trop rapide. Est-ce une cause commune, une coïncidence, une causalité inverse, un effet décalé dans le temps ou une vraie causalité ? Choisis le type d’explication, puis l’explication précise (la troisième grandeur, le bon sens de la cause, le retard…).',
          ],
          whereLabel: '5e (6h) → « 116. Corrélation ou causalité ? »',
        },
        {
          kind: 'entrainement',
          title: 'Détective d’erreurs : statistique à deux variables',
          generatorId: '56gen117',
          chantier: '5e-6h',
          description: [
            R`La résolution d’un élève contient une seule ligne fausse. Ce peut être Mayer sans trier les points, une pente arrondie trop tôt ou des médianes au lieu des moyennes. Ou x̄ et ȳ échangés dans b, des écarts-types divisés par n − 1. Ou une covariance sans diviser par n (r > 1), une extrapolation trop lointaine, ou « donc x cause y ». Trouve la ligne, nomme l’erreur, puis corrige.`,
          ],
          whereLabel: '5e (6h) → « 117. Détective d’erreurs : statistique à deux variables »',
        },
      ],
    },
  ],

  formulaire: {
    groups: [
      {
        title: 'Point moyen et droite de Mayer',
        formulas: [
          { text: R`$\bar{x} = \dfrac{1}{n}\sum x_i \qquad \bar{y} = \dfrac{1}{n}\sum y_i$`, condition: R`point moyen $G(\bar{x}\,;\bar{y})$ ; $\sum x_i = n\,\bar{x}$ pour retrouver une valeur manquante` },
          { text: R`$a = \dfrac{\bar{y}_2 - \bar{y}_1}{\bar{x}_2 - \bar{x}_1}$`, condition: R`droite de Mayer $(G_1G_2)$ : données triées selon les $x_i$, deux groupes de $k$ et $k$ (ou $k + 1$) données` },
          { text: R`$y - y_1 = a(x - x_1)$`, condition: 'droite de pente a passant par le point (x₁ ; y₁)' },
        ],
      },
      {
        title: 'Droite des moindres carrés',
        formulas: [
          { text: R`$S = \sum \big(y_i - (ax_i + b)\big)^2$`, condition: 'somme des carrés des écarts verticaux, minimale pour la droite des moindres carrés' },
          { text: R`$a = \dfrac{\sum (x_i-\bar{x})(y_i-\bar{y})}{\sum (x_i-\bar{x})^2} = \dfrac{\operatorname{Cov}(x,y)}{V(x)}$`, condition: 'coefficient de régression' },
          { text: R`$y - \bar{y} = a(x - \bar{x}) \qquad b = \bar{y} - a\bar{x}$`, condition: R`la droite passe par $G$` },
        ],
      },
      {
        title: 'Variance, covariance, corrélation',
        formulas: [
          { text: R`$V(x) = \dfrac{1}{n}\sum (x_i-\bar{x})^2$ $= \dfrac{1}{n}\sum x_i^2 - \bar{x}^2$ ; $\sigma_x = \sqrt{V(x)}$`, condition: R`division par $n$ : $\sigma_x$ sur la calculatrice, pas $S_x$` },
          { text: R`$\operatorname{Cov}(x,y) = \dfrac{1}{n}\sum (x_i-\bar{x})(y_i-\bar{y})$ $= \dfrac{1}{n}\sum x_iy_i - \bar{x}\,\bar{y}$`, condition: 'son signe donne le sens de la liaison' },
          { text: R`$r = \dfrac{\operatorname{Cov}(x,y)}{\sigma_x\,\sigma_y}$ ; $-1 \le r \le 1$ ; $|r| = \sqrt{R^2}$`, condition: R`$|r| = 1$ : points alignés ; $r$ a le signe de $a$ et de la covariance` },
        ],
      },
      {
        title: 'Interpréter r',
        formulas: [
          { text: R`$|r| < 0{,}35$ : nulle ; $0{,}35 \le |r| < 0{,}60$ : faible`, condition: 'pas d’ajustement affine fiable' },
          { text: R`$0{,}60 \le |r| < 0{,}80$ : moyenne ; $0{,}80 \le |r| < 0{,}98$ : forte` },
          { text: R`$0{,}98 \le |r| < 1$ : très forte ; $|r| = 1$ : parfaite`, condition: 'une corrélation, même forte, ne prouve pas une causalité' },
        ],
      },
    ],
  },

  recap: {
    items: [
      R`**Nuage et point moyen** — une série à deux variables donne des couples $(x_i\,;y_i)$, représentés par un nuage de points. Le point moyen est $G(\bar{x}\,;\bar{y})$, avec des moyennes (jamais des médianes). La variable à prévoir va en ordonnée.`,
      R`**Ajuster** — on regarde d'abord la forme du nuage : alignée (droite), en arc (second degré), qui décolle (exponentielle) ou sans forme. Prévoir dans l'intervalle des données, c'est interpoler ; en dehors, c'est extrapoler, avec prudence.`,
      R`**Droite de Mayer** — trier selon les $x_i$, partager en deux groupes, calculer $G_1$ et $G_2$. La droite $(G_1G_2)$ passe par $G$. La pente reste en mémoire pour calculer $b$.`,
      R`**Moindres carrés** — la droite qui minimise $\sum \big(y_i - (ax_i + b)\big)^2$ (écarts verticaux) a pour pente $a = \dfrac{\sum X_iY_i}{\sum X_i^2}$. Ici $X_i = x_i - \bar{x}$ et $Y_i = y_i - \bar{y}$. Elle passe par $G$ : $b = \bar{y} - a\bar{x}$.`,
      R`**Covariance et** $\boldsymbol{r}$ — $\operatorname{Cov}(x,y) = \dfrac{1}{n}\sum x_iy_i - \bar{x}\,\bar{y}$ donne le sens ; $r = \dfrac{\operatorname{Cov}(x,y)}{\sigma_x\,\sigma_y}$, entre $-1$ et $1$, mesure l'intensité de la liaison linéaire ; $|r| = \sqrt{R^2}$.`,
      R`**Interpréter** — un modèle est fiable si $|r|$ est proche de $1$, en interpolation, dans le même contexte. Un point aberrant peut tout changer. Corrélation ne signifie pas causalité : cause commune, coïncidence, causalité inverse, effet décalé.`,
    ],
    table: {
      headers: ['Corrélation (le signe de $r$ donne le sens)', R`$|r|$`],
      rows: [
        ['parfaite', '$|r| = 1$'],
        ['très forte', R`$0{,}98 \le |r| < 1$`],
        ['forte', R`$0{,}80 \le |r| < 0{,}98$`],
        ['moyenne', R`$0{,}60 \le |r| < 0{,}80$`],
        ['faible', R`$0{,}35 \le |r| < 0{,}60$`],
        ['nulle', R`$|r| < 0{,}35$`],
      ],
    },
    checklist: {
      items: [
        R`Ai-je regardé le nuage (forme, point aberrant) avant de calculer une droite ou $r$ ?`,
        R`Pour la droite de Mayer, ai-je trié les données selon les $x_i$ avant de partager ?`,
        R`Ai-je gardé la pente en mémoire pour calculer $b = \bar{y} - a\bar{x}$, sans échanger $\bar{x}$ et $\bar{y}$ ?`,
        R`Sur la calculatrice, ai-je lu $\sigma_x$ (division par $n$), et pas $S_x$ ?`,
        R`Mon $r$ est-il bien entre $-1$ et $1$, et de même signe que la pente ?`,
        R`Ma prévision est-elle une interpolation ou une extrapolation, et l'ai-je dit ?`,
        R`Ai-je évité de conclure à une causalité à partir de $r$ seul ?`,
      ],
    },
    forward:
      R`En 6e, tu étudieras les fonctions exponentielles et logarithmes. Tu pourras alors ajuster un nuage qui « décolle » : on ajuste par une droite le nuage des points $(x_i\,;\ln y_i)$. En 6e encore, les probabilités et les variables aléatoires prolongeront la statistique. La moyenne et l'écart-type deviendront l'espérance et l'écart-type d'une loi.`,
    entrainement: {
      kind: 'entrainement',
      title: 'Quiz vrai ou faux — tout le chapitre',
      generatorId: '56gen118',
      description: [
        '6 thèmes d’environ 35 affirmations, un par point : nuage et point moyen, ajustement et prévision, droite de ' +
          'Mayer, moindres carrés, covariance et coefficient de corrélation, interprétation et causalité. Choisis un ' +
          'thème, réponds vrai ou faux — la justification est toujours révélée.',
      ],
      chantier: '5e-6h',
      whereLabel: '5e (6h) → « 118. Statistique à deux variables — quiz vrai/faux »',
    },
  },
}
