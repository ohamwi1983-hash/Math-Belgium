import type { ChapterContent } from '../../types'
import { lexiqueSuites } from '../../lexiques/5e-4h/suites'

const R = String.raw

// Redécoupage du 19/12/2026 (synthèses du manuel, 14 points) : `suites-arithmetiques` est éclaté en quatre points
// (`suite-numerique`, `arithmetique-formule` principal, `somme-arithmetique`, `inconnue-arithmetique`) ;
// `suites-geometriques` en cinq (`suite-numerique`, `geometrique-formule` principal, `pourcentages-raison`,
// `somme-geometrique`, `inconnue-geometrique`) ; `convergence` en trois (`limite-convergence` principal,
// `somme-infinie-geometrique`, `comparer-degres`). `problemes-classiques`, `comparaison-suites` et `recurrente-affine`
// gardent leur id et leurs blocs aux mêmes rangs. Les anciennes données sont traduites à la lecture
// (`src/lib/correspondancePoints.ts`, `anciensIds`, `origineBlocs`, `origineCartes`).
export const suites: ChapterContent = {
  level: '5e (4h)',
  levelSlug: '5e-4h',
  chapterNumber: 3,
  title: 'Suites',
  slug: 'suites',
  lede:
    "Une **suite numérique**, c'est une grandeur qui change pas à pas. Par exemple, une " +
    'population qui change chaque année ou un capital qui grossit chaque mois. Ou encore une ' +
    'dose de médicament qui diminue à chaque prise. Dans ce chapitre, tu vas voir les deux grandes ' +
    'familles de suites. Une suite **arithmétique** ajoute toujours la même chose. Une suite ' +
    '**géométrique** multiplie toujours par la même chose. Tu verras aussi ce que deviennent ' +
    "les suites à l'infini et quelques problèmes célèbres. Enfin, tu apprendras à comparer " +
    'deux suites et à étudier les suites récurrentes affines.',

  sections: [
    {
      id: 'suite-numerique',
      number: 1,
      title: 'Suite numérique : termes, rangs, deux façons de la définir',
      kicker: 'terme, rang, notation uₙ, formule explicite ou récurrence',
      titreCourt: 'Suite numérique',
      partie: 'Suites numériques et suites arithmétiques',
      essentiel: [
        R`Une **suite numérique** est une liste ordonnée de nombres réels. Le terme de rang $n$ se note $u_n$ : on lit « u indice n ».`,
        R`Une formule explicite donne $u_n$ directement à partir de $n$. Une récurrence donne un terme à partir du précédent, avec un terme de départ connu.`,
        R`$u_{n+1}$ est le terme de rang $n+1$ : ce n'est pas $u_n + 1$. De $u_p$ à $u_n$, il y a $n - p + 1$ termes.`,
      ],
      enTroisPhrases: [
        R`Une suite, c'est une liste de nombres rangés : un nombre pour chaque rang.`,
        R`On la définit par une formule en $n$, ou par récurrence à partir du terme précédent.`,
        R`Attention : $u_{n+1}$ est le terme suivant, ce n'est pas $u_n + 1$.`,
      ],
      origineCartes: [null, null, null],
      origineBlocs: ['suites-arithmetiques:0', 'suites-arithmetiques:2', 'suites-arithmetiques:3', 'suites-arithmetiques:4', 'suites-arithmetiques:5', 'suites-arithmetiques:6', null, null, 'suites-geometriques:32', 'suites-geometriques:33', null],
      cartes: [
        { question: R`$u_n = \dfrac{n}{n+1}$ : que vaut $u_4$ ?`, reponse: R`$u_4 = \dfrac{4}{4+1} = \dfrac{4}{5}$.` },
        { question: R`$u_1 = 3$ et $u_{n+1} = 2u_n - 4$ : que vaut $u_3$ ?`, reponse: R`$u_2 = 2\times3-4 = 2$, puis $u_3 = 2\times2-4 = 0$.` },
        { question: R`Combien y a-t-il de termes entre $u_8$ et $u_{20}$, sans compter ces deux-là ?`, reponse: R`$20 - 8 - 1 = 11$ termes. De $u_8$ à $u_{20}$, les deux compris, il y en a 13.` },
      ],
      blocks: [
        { kind: 'video', title: 'Qu\'est-ce qu\'une suite numérique ? Terme, rang, formule explicite et récurrence', youtubeId: 'VL39ShU_-Yw' },
        { kind: 'subheading', text: "Qu'est-ce qu'une suite numérique ?" },
        {
          kind: 'intuition',
          label: 'Pour visualiser',
          text:
            'Imagine un immeuble avec des boîtes aux lettres numérotées : 1, 2, 3, 4… Chaque ' +
            'boîte contient un seul nombre, toujours le même. La boîte n° 1 contient $u_1$, la ' +
            'boîte n° 2 contient $u_2$, et ainsi de suite. Une **suite**, c\'est exactement ça : ' +
            'une liste de nombres, un par numéro de boîte. Il n\'y a jamais deux nombres dans la ' +
            'même boîte, ni de boîte vide.',
        },
        {
          kind: 'para',
          text:
            'Une **suite numérique**, c\'est une liste de nombres réels rangés dans un ordre précis. ' +
            'Elle peut être finie ou infinie. Chaque nombre de la liste est un **terme** de la suite. ' +
            'Le premier terme se note $u_1$. Le numéro d\'un terme s\'appelle son **rang** (ou son ' +
            '**indice**). Le terme de rang $n$ se note $u_n$ : tu lis « u indice n ». La suite ' +
            'entière se note $(u_n)$.',
        },
        {
          kind: 'rappel',
          label: 'Rappel — deux façons de définir une suite',
          items: [
            '**Formule explicite** — elle donne $u_n$ directement à partir de n. Ex. ' +
              '$u_n=\\dfrac{n}{n+1}$ donne la suite $(\\frac{1}{2};\\frac{2}{3};\\frac{3}{4};...)$.',
            '**Par récurrence** — un terme se calcule à partir du terme précédent (ou des termes ' +
              'précédents). Il faut alors connaître un terme de départ, en général $u_1$. Ex. ' +
              '$u_{n+1}=\\dfrac{u_n}{1+u_n}$ avec $u_1=2$ donne la suite $(2;\\frac{2}{3};\\frac{2}{5};...)$.',
          ],
        },
        {
          kind: 'intuition',
          label: 'Ça te rappelle quelque chose ?',
          text:
            'Tu connais déjà les fonctions $f(x)$ : tu entres un nombre, il ' +
            'en ressort un autre. Une suite, c\'est une fonction très particulière. Elle ' +
            'n\'accepte que des rangs entiers ($1, 2, 3, ...$), jamais de nombre à virgule. $u_n$, ' +
            'c\'est un peu comme $f(n)$. On écrit simplement le rang n en bas plutôt qu\'entre ' +
            'parenthèses, par habitude.',
        },
        {
          kind: 'exemple',
          badge: "les premiers termes d'une suite définie par récurrence",
          formula: R`La suite $(u_n)$ est définie par $u_1 = 3$ et $u_{n+1} = 2u_n - 4$. Calcule ses cinq premiers termes, puis les écarts entre deux termes qui se suivent.`,
          steps: [
            { tag: 'appliquer la récurrence pas à pas', text: R`$u_2 = 2\times3-4 = 2$ ; $u_3 = 2\times2-4 = 0$ ; $u_4 = 2\times0-4 = -4$ ; $u_5 = 2\times(-4)-4 = -12$` },
            { tag: 'calculer les écarts', text: R`$2-3 = -1$ ; $0-2 = -2$ ; $-4-0 = -4$ ; $-12-(-4) = -8$` },
          ],
          result: {
            tag: 'résultat',
            text: R`Les termes sont $3$ ; $2$ ; $0$ ; $-4$ ; $-12$. Les écarts ne sont pas tous égaux : on n'ajoute pas toujours le même nombre. Une récurrence ne donne pas toujours une suite régulière.`,
          },
        },
        {
          kind: 'astuce',
          label: 'Astuce — compter les termes entre deux rangs',
          text: R`De $u_8$ à $u_{20}$, les deux compris, il y a $20 - 8 + 1 = 13$ termes. Entre $u_8$ et $u_{20}$, sans compter ces deux termes, il y en a $20 - 8 - 1 = 11$. Pense aux piquets d'une clôture : on compte les piquets, pas les espaces entre eux.`,
        },
        { kind: 'subheading', text: 'Définir et reconnaître une suite' },
        {
          kind: 'attention',
          label: 'Attention — uₙ₊₁ n\'est pas uₙ + 1, u₂ₙ n\'est pas 2uₙ',
          text:
            'L\'indice est un **rang** : $u_{n+1}$ est le terme de rang $n+1$. On l\'obtient en ' +
            'remplaçant **chaque** $n$ par $(n+1)$ dans la formule. Avec $u_n = n^2 + 3n$ : ' +
            '$u_{n+1} = (n+1)^2 + 3(n+1)$ $= n^2 + 5n + 4$, alors que $u_n + 1 = n^2 + 3n + 1$. ' +
            'De même, $u_{2n} = (2n)^2 + 3\\times 2n = 4n^2 + 6n$ est le terme de rang $2n$. Ne ' +
            'le confonds pas avec $2u_n = 2n^2 + 6n$, le double du terme. Ne confonds pas non ' +
            'plus $u_{n-1}$ avec $u_n - 1$.',
        },
        {
          kind: 'para',
          text: R`Les deux grandes familles de suites viennent aux points [[#arithmetique-formule,#geometrique-formule]]. La méthode pour reconnaître la sorte d'une suite est à la fin du point [[#geometrique-formule]].`,
        },
      ],
    },
    {
      id: 'arithmetique-formule',
      number: 2,
      title: 'Suite arithmétique : raison, formule et graphique',
      kicker: 'raison r, sens de variation, uₙ = u₁ + (n − 1)r, points alignés, moyenne',
      titreCourt: 'Suite arithmétique',
      partie: 'Suites numériques et suites arithmétiques',
      anciensIds: ['suites-arithmetiques'],
      essentiel: [
        'Une suite est arithmétique si on passe d\'un terme au suivant en ajoutant toujours la même raison r. Formule : $u_n = u_1 + (n-1)r$, avec $(n-1)$ et jamais n.',
        R`Le graphique d'une suite arithmétique est fait de points isolés et alignés : sa croissance est discrète et linéaire.`,
        R`Un terme est la moyenne arithmétique de ses deux voisins : $u_n = \dfrac{u_{n-1}+u_{n+1}}{2}$.`,
      ],
      enTroisPhrases: [
        R`Dans une suite arithmétique, on ajoute toujours le même nombre $r$, la raison.`,
        R`Son terme général est $u_n = u_1 + (n-1)r$, avec $(n-1)$ et jamais $n$.`,
        R`Son graphique est fait de points isolés et alignés.`,
      ],
      origineCartes: ['suites-arithmetiques:0', 'suites-arithmetiques:3', null],
      origineBlocs: ['suites-arithmetiques:1', 'suites-arithmetiques:7', 'suites-arithmetiques:8', 'suites-arithmetiques:9', null, 'suites-arithmetiques:10', 'suites-arithmetiques:11', 'suites-arithmetiques:12', 'suites-arithmetiques:13', 'suites-arithmetiques:14', null, 'suites-arithmetiques:16', null],
      cartes: [
        { question: '$u_1 = 7$ et $u_6 = 22$ : que vaut la raison ?', reponse: '$22 = 7 + 5r$, donc $r = 3$.' },
        { question: 'Comment montrer que $u_n = n^2$ n\'est pas arithmétique ?', reponse: 'Un contre-exemple suffit : $4 - 1 = 3 \\neq 9 - 4 = 5$.' },
        { question: R`Vrai ou faux : dans une suite arithmétique, $u_{12}$ est toujours le double de $u_6$.`, reponse: R`Faux. Avec $u_n = n + 1$ : $u_6 = 7$ et $u_{12} = 13$, et non 14.` },
      ],
      blocks: [
        { kind: 'video', title: 'Suites arithmétiques : raison, formule uₙ = u₁ + (n−1)r et somme des termes', youtubeId: 'aWb7XAIoPVI' },
        { kind: 'subheading', text: 'Suite arithmétique — raison additive' },
        {
          kind: 'para',
          text:
            'Une suite est **arithmétique** si tu passes d\'un terme au suivant en **ajoutant** ' +
            'toujours le même nombre. Ce nombre s\'appelle la **raison**, notée $r$ (positive ou ' +
            'négative). Si $r > 0$, la suite est croissante : ses termes augmentent. Si $r < 0$, ' +
            'elle est décroissante : ses termes diminuent. Si $r = 0$, elle est constante : tous ' +
            'ses termes sont égaux.',
        },
        {
          kind: 'rappel',
          label: "Formule générale d'une suite arithmétique",
          items: [
            '$u_n = u_1 + (n-1)r$ ($n \\in \\mathbb{N}_0$) : c\'est la **formule générale**. Elle ' +
              'donne n\'importe quel terme à partir du premier terme et de la raison. Pour vérifier ' +
              'qu\'une suite est arithmétique, calcule $u_n - u_{n-1}$. Ce résultat est-il ' +
              '**constant** (toujours le même, quel que soit n) ? Alors la suite est ' +
              'arithmétique, et ce résultat, c\'est r.',
            'Pour montrer qu\'une suite n\'est **pas** arithmétique, un seul **contre-exemple** ' +
              'suffit. Un contre-exemple, c\'est un cas où la règle ne marche pas. Ici, il suffit ' +
              'de trois termes qui se suivent dont les deux différences ne sont pas égales. ' +
              'Ex. $u_n = n^2$ : $u_1 = 1$, $u_2 = 4$, $u_3 = 9$, et $4 - 1 = 3 \\neq 9 - 4 = 5$.',
          ],
        },
        {
          kind: 'exemple',
          badge: "vérifier qu'une suite est arithmétique",
          formula: R`La suite $(u_n)$ est définie par $u_n = 5 - 3n$. Montre qu'elle est arithmétique. Donne sa raison et son sens de variation.`,
          steps: [
            { tag: 'écrire le terme précédent', text: R`$u_{n-1} = 5 - 3(n-1) = 8 - 3n$` },
            { tag: 'calculer la différence', text: R`$u_n - u_{n-1} = (5 - 3n) - (8 - 3n)$, donc $u_n - u_{n-1} = -3$ : le résultat ne dépend pas de $n$` },
          ],
          result: {
            tag: 'résultat',
            text: R`La suite est arithmétique de raison $r = -3$. Comme $r < 0$, elle est décroissante : $2$ ; $-1$ ; $-4$ ; …`,
          },
        },
        {
          kind: 'exemple',
          badge: 'retrouver la raison',
          formula:
            'Le premier terme d\'une suite arithmétique vaut $\\htmlClass{m2}{u_1} = \\htmlClass{m2}{7}$. Son sixième terme vaut ' +
            '$\\htmlClass{m1}{u_6} = \\htmlClass{m1}{22}$. Calcule la raison $r$.',
          correspondances: [['u_6', '22'], ['u_1', '7'], ['(6-1)', '5']],
          steps: [
            {
              tag: 'poser la formule générale pour n = 6',
              text: '$\\htmlClass{m1}{u_6} = \\htmlClass{m2}{u_1} + \\htmlClass{m3}{(6-1)}r \\implies \\htmlClass{m1}{22} = \\htmlClass{m2}{7} + \\htmlClass{m3}{5}r$',
            },
            { tag: 'isoler r', text: '$5r = 22 - 7 = 15 \\implies r = 3$' },
          ],
          result: { tag: 'résultat', text: 'r = 3 — la suite est (7 ; 10 ; 13 ; 16 ; 19 ; 22 ; ...)' },
        },
        {
          kind: 'attention',
          label: "Attention — le facteur de r est toujours (n−1), jamais n",
          text:
            'Pour passer de $u_1$ à $u_n$, tu ajoutes la raison $r$ exactement $n-1$ fois, et ' +
            'jamais n fois ! De $u_1$ à $u_2$, il y a un seul pas. De $u_1$ à $u_6$, il y a cinq ' +
            'pas. Écrire ' +
            '$u_n = u_1 + nr$ (sans le −1) est l\'erreur la plus fréquente sur cette formule.',
        },
        { kind: 'subheading', text: 'Représentation graphique — discrète et linéaire' },
        {
          kind: 'para',
          text:
            'Le graphique d\'une suite arithmétique, ce sont des **points isolés et alignés**. ' +
            'On ne les relie jamais par un trait continu ! La suite n\'existe que pour des rangs ' +
            'entiers. On dit que sa croissance est **discrète** (des points isolés) et ' +
            '**linéaire** (des points alignés).',
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'curvePlot',
            curves: [],
            xMin: 0.5, xMax: 7.5,
            xTicks: [1, 2, 3, 4, 5, 6, 7],
            fixedYRange: { min: 0, max: 12 },
            points: [
              { x: 1, y: 2, label: '', tone: 'accent' },
              { x: 2, y: 3.5, label: '', tone: 'accent' },
              { x: 3, y: 5, label: '', tone: 'accent' },
              { x: 4, y: 6.5, label: '', tone: 'accent' },
              { x: 5, y: 8, label: '', tone: 'accent' },
              { x: 6, y: 9.5, label: '', tone: 'accent' },
              { x: 7, y: 11, label: '(u_n) r>0', tone: 'accent', labelPos: 'above' },
              { x: 1, y: 11, label: '', tone: 'bad' },
              { x: 2, y: 9.5, label: '', tone: 'bad' },
              { x: 3, y: 8, label: '', tone: 'bad' },
              { x: 4, y: 6.5, label: '', tone: 'bad' },
              { x: 5, y: 5, label: '', tone: 'bad' },
              { x: 6, y: 3.5, label: '', tone: 'bad' },
              // 'left' plutôt que 'below' : le point est proche du coin inférieur droit du cadre,
              // où l'étiquette 'below' chevauchait le label "n" de l'axe des x — constaté à l'écran.
              { x: 7, y: 2, label: '(v_n) r<0', tone: 'bad', labelPos: 'left' },
            ],
            xAxisLabel: 'n',
            yAxisLabel: 'u_n',
            caption:
              '$(u_n)$ : $u_1=2$, $r=1{,}5$, elle croît — $(v_n)$ : $v_1=11$, $r=-1{,}5$, elle ' +
              'décroît — les deux suites se croisent exactement au rang 4',
          },
        },
        { kind: 'subheading', text: 'Moyenne arithmétique' },
        {
          kind: 'rappel',
          label: 'Un terme est la moyenne arithmétique de ses deux voisins',
          items: [
            'Prends un terme d\'une suite arithmétique, sauf le premier et le dernier. Il ' +
              'vaut toujours la **moyenne arithmétique** de ses deux voisins : ' +
              '$u_n = \\dfrac{u_{n-1}+u_{n+1}}{2}$ (n ≥ 2). La moyenne arithmétique de deux ' +
              'nombres, c\'est leur somme divisée par 2.',
          ],
        },
        {
          kind: 'exemple',
          badge: '12 ; m ; 108 : suite arithmétique',
          formula: R`Les nombres $12$ ; $m$ ; $108$ sont trois termes qui se suivent dans une suite arithmétique. Trouve $m$ et la raison.`,
          steps: [
            { tag: 'm est la moyenne de ses deux voisins', text: R`$m = \dfrac{12 + 108}{2} = \dfrac{120}{2} = 60$` },
            { tag: 'calculer la raison', text: R`$r = 60 - 12 = 48$ (contrôle : $108 - 60 = 48$)` },
          ],
          result: { tag: 'résultat', text: R`$m = 60$ et $r = 48$ : les trois termes sont $12$ ; $60$ ; $108$.` },
        },
      ],
    },
    {
      id: 'somme-arithmetique',
      number: 3,
      title: "Somme des termes d'une suite arithmétique",
      kicker: 'double échelle, Sₙ = n(u₁ + uₙ)/2, compter les termes',
      titreCourt: 'Somme arithmétique',
      partie: 'Suites numériques et suites arithmétiques',
      essentiel: [
        R`Somme des n premiers termes : $S_n = \dfrac{n(u_1+u_n)}{2}$. C'est n fois la moyenne du premier et du dernier terme.`,
        R`De $u_p$ à $u_n$, il y a $n - p + 1$ termes. La somme vaut alors $(n-p+1)\times\dfrac{u_p+u_n}{2}$.`,
      ],
      enTroisPhrases: [
        R`On additionne vite les termes d'une suite arithmétique.`,
        R`La somme des $n$ premiers termes vaut $S_n = \dfrac{n(u_1+u_n)}{2}$.`,
        R`De $u_p$ à $u_n$, compte $n - p + 1$ termes, et non $n - p$.`,
      ],
      origineCartes: ['suites-arithmetiques:1', 'suites-arithmetiques:2', null],
      origineBlocs: ['suites-arithmetiques:15', null, 'suites-arithmetiques:17', 'suites-arithmetiques:18', 'suites-arithmetiques:19', 'suites-arithmetiques:20', 'suites-arithmetiques:21', 'suites-arithmetiques:22', 'suites-arithmetiques:23', 'suites-arithmetiques:24', null],
      cartes: [
        { question: 'Somme des 20 premiers termes, avec $u_1 = 4$ et $r = 3$ ?', reponse: '$u_{20} = 61$, donc $S_{20} = \\dfrac{20\\times(4+61)}{2} = 650$.' },
        { question: 'Combien de termes de $u_5$ à $u_{20}$ ?', reponse: '$20 - 5 + 1 = 16$ termes, pas 15.' },
        { question: R`Que vaut $1 + 2 + 3 + \ldots + 100$ ?`, reponse: R`$S_{100} = \dfrac{100\times(1+100)}{2} = 5\,050$.` },
      ],
      blocks: [
        { kind: 'subheading', text: 'Moyenne arithmétique et somme des termes' },
        {
          kind: 'para',
          text: R`La moyenne arithmétique est au point [[#arithmetique-formule]]. Ici, on additionne beaucoup de termes d'une suite arithmétique, sans les écrire tous. Une astuce les range par paires qui ont toutes la même somme. C'est la « double échelle » de la démonstration ci-dessous.`,
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — la « double échelle », pour établir la formule de la somme',
          blocks: [
            {
              kind: 'para',
              text:
                'Note $S_n = u_1+u_2+u_3+\\ldots+u_n$ la somme des n premiers termes. Écris ' +
                'cette somme une seconde fois, **à l\'envers**. Puis additionne les deux lignes, ' +
                'colonne par colonne :',
            },
            {
              kind: 'para',
              text:
                '**1.** $S_n = u_1 + u_2 + u_3 + \\ldots + u_{n-1} + u_n$ et $S_n = u_n + u_{n-1} + u_{n-2} + \\ldots + u_2 + u_1$',
            },
            {
              kind: 'para',
              text:
                '**2.** en additionnant, colonne par colonne : $2S_n = (u_1+u_n) + (u_2+u_{n-1})$ $+ (u_3+u_{n-2}) + \\ldots + (u_n+u_1)$',
            },
            {
              kind: 'para',
              text:
                '**3.** Il reste à prouver que **chaque** parenthèse vaut exactement $u_1+u_n$. ' +
                'Prends la k-ième parenthèse. Elle associe $u_k$ (le k-ième terme depuis le ' +
                'début) et $u_{n+1-k}$ (le k-ième terme depuis la fin). Avec $u_k = u_1+(k-1)r$ ' +
                'et $u_{n+1-k} = u_1+(n-k)r$ : $u_k + u_{n+1-k} = 2u_1 + [(k-1)+(n-k)]r$ $= 2u_1 + ' +
                '(n-1)r$ $= u_1 + [u_1+(n-1)r]$ $= u_1+u_n$',
            },
            {
              kind: 'para',
              text:
                '**Conclusion.** Le résultat $u_1+u_n$ ne dépend pas de k ! Le $+(k-1)r$ de ' +
                '$u_k$ et le $-kr$ caché dans $u_{n+1-k}$ s\'annulent toujours. Les n ' +
                'parenthèses valent donc **toutes** exactement $u_1+u_n$. Donc ' +
                '$2S_n = n(u_1+u_n)$, d\'où $S_n = \\dfrac{n(u_1+u_n)}{2}$.',
            },
          ],
        },
        {
          kind: 'atelier',
          tag: 'gauss-double-echelle-widget',
          label: 'Manipule toi-même — la double échelle',
          caption:
            'Règle n, u₁ et r, puis appuie sur « Assembler ». La même suite écrite à ' +
            'l\'envers descend d\'un seul bloc. Elle s\'emboîte parfaitement sur l\'escalier, car ' +
            'chaque colonne vaut u₁ + uₙ. Le rectangle obtenu contient deux fois la somme : ' +
            '2·Sₙ = n × (u₁ + uₙ). Le bouton « Gauss » refait le calcul du jeune Gauss : 1 ' +
            '+ 2 + … + 100 = 5 050.',
        },
        {
          kind: 'rappel',
          label: "Somme des n premiers termes d'une suite arithmétique",
          items: ['$S_n = \\dfrac{n(u_1+u_n)}{2}$ — n fois la moyenne du premier et du dernier terme.'],
        },
        {
          kind: 'historique',
          titre: 'Un écolier de 9 ans qui démonte un piège du maître',
          text:
            "Vers 1785, un instituteur allemand demande à ses élèves d'additionner tous les " +
            'nombres de 1 à 100. Il pense que ce calcul va occuper la classe de longues minutes. ' +
            'Le jeune **Carl Friedrich Gauss**, alors âgé de neuf ans, pose sa tablette presque ' +
            'immédiatement avec la bonne réponse : 5050. Sa méthode est exactement celle de la ' +
            'démonstration ci-dessus. Il associe le premier terme (1) et le dernier (100), le ' +
            "deuxième (2) et l'avant-dernier (99), et ainsi de suite. Chaque paire vaut " +
            'toujours 101, et il y a 50 paires, donc $50\\times101=5050$. Cette histoire est ' +
            "racontée depuis le 19e siècle. Elle n'est peut-être pas exacte dans tous ses " +
            'détails. Mais la méthode, elle, est bien réelle : c\'est la « double échelle » ' +
            'que tu viens d\'étudier. Gauss deviendra l\'un des plus grands mathématiciens de ' +
            "l'histoire.",
          image: {
            src: '/images/historique/gauss.jpg',
            alt: 'Portrait de Carl Friedrich Gauss',
            caption:
              'Carl Friedrich Gauss (1777–1855), portrait d\'après Christian Albrecht Jensen ' +
              '(1840), copie de Gottlieb Biermann (1887).',
          },
        },
        {
          kind: 'exemple',
          badge: 'somme des 20 premiers termes',
          formula:
            "Calcule la somme des 20 premiers termes d'une suite arithmétique de premier terme " +
            '$u_1 = 4$ et de raison $r = 3$.',
          steps: [{ tag: 'terme u20 — formule générale', text: '$u_{20} = 4 + (20-1)\\times3$ $= 4 + 57 = 61$' }],
          result: { tag: 'somme S20', text: '$S_{20} = \\dfrac{20\\times(4+61)}{2} = 10\\times65 = 650$' },
        },
        {
          kind: 'astuce',
          text:
            'Le terme $u_n$ dont tu as besoin pour $S_n$ n\'est presque jamais donné directement ' +
            'dans l\'énoncé. Calcule-le toujours d\'abord, avec la formule générale, avant de ' +
            'l\'utiliser.',
        },
        {
          kind: 'attention',
          label: 'Attention — une somme qui ne commence pas à u₁ : compte les termes',
          text:
            'De $u_p$ à $u_n$, il y a $n - p + 1$ termes, et pas $n - p$ ! De $u_5$ à $u_{20}$, ' +
            'il y a 16 termes, pas 15. C\'est comme 16 piquets pour 15 espaces entre eux. La ' +
            'somme vaut alors : nombre de termes × (premier terme + dernier terme) ÷ 2. ' +
            'Même réflexe pour une liste de nombres. De 10 à 100 de 2 en 2, il y a ' +
            '$\\dfrac{100 - 10}{2} + 1 = 46$ nombres pairs.',
        },
        {
          kind: 'exemple',
          badge: 'somme de u5 à u20',
          formula:
            'La suite arithmétique $(u_n)$ est définie par $u_n = 3n + 1$. Calcule la somme ' +
            '$u_5 + u_6 + \\ldots + u_{20}$.',
          steps: [
            { tag: 'compter les termes — n − p + 1', text: '$20 - 5 + 1 = 16$ termes' },
            { tag: 'premier et dernier terme', text: '$u_5 = 3\\times5 + 1 = 16$ et $u_{20} = 3\\times20 + 1 = 61$' },
          ],
          result: { tag: 'somme', text: '$S = 16 \\times \\dfrac{16 + 61}{2} = 8 \\times 77 = 616$' },
        },
        {
          kind: 'application',
          titre: 'Combien de bois pour une échelle de cueillette ?',
          text: R`Pour cueillir les fruits, on utilise des échelles dont les échelons raccourcissent vers le haut. Imagine une échelle de 8 échelons. Celui du bas mesure 62 cm et celui du haut 34 cm. Les longueurs diminuent toujours de la même quantité : elles forment une suite arithmétique. Entre le premier et le huitième échelon, il y a 7 pas. La raison vaut donc $r = \dfrac{34 - 62}{7} = -4$ : chaque échelon a 4 cm de moins que celui du dessous. Pour commander le bois, le menuisier additionne les 8 longueurs : $S_8 = \dfrac{8\times(62+34)}{2} = 384\text{ cm}$. Il lui faut 3,84 m de bois pour les échelons.`,
          domaines: ['Agriculture', 'Menuiserie'],
        },
      ],
    },
    {
      id: 'inconnue-arithmetique',
      number: 4,
      title: 'Retrouver une inconnue dans une suite arithmétique',
      kicker: 'uₙ = uₚ + (n − p)r, inconnue x, rang n',
      titreCourt: 'Inconnue (arithmétique)',
      partie: 'Suites numériques et suites arithmétiques',
      essentiel: [
        R`Pour deux termes de rangs p et n : $u_n = u_p + (n-p)r$. Écris la relation, puis résous l'équation du premier degré.`,
        R`Un rang cherché doit être un entier naturel non nul. Sinon, le nombre donné n'est pas un terme de la suite.`,
      ],
      enTroisPhrases: [
        R`On cherche un nombre inconnu : une valeur $x$ ou un rang $n$.`,
        R`On relie deux termes par $u_n = u_p + (n-p)r$, puis on résout l'équation.`,
        R`Un rang doit être un nombre entier plus grand que zéro.`,
      ],
      origineCartes: [null, null],
      origineBlocs: ['suites-arithmetiques:25', 'suites-arithmetiques:26', 'suites-arithmetiques:27', 'suites-arithmetiques:28', 'suites-arithmetiques:29', 'suites-arithmetiques:30', 'suites-arithmetiques:31', null, 'suites-arithmetiques:32'],
      cartes: [
        { question: R`$u_3 = 11$ et $u_7 = 23$ : que vaut la raison ?`, reponse: R`$23 = 11 + 4r$, donc $r = 3$.` },
        { question: R`$u_1 = 4$ et $r = 6$ : 101 est-il un terme de la suite ?`, reponse: R`$4 + (n-1)\times 6 = 101$ donne $n - 1 = \dfrac{97}{6}$, qui n'est pas entier : non.` },
      ],
      blocks: [
        { kind: 'subheading', text: 'Retrouver une inconnue : x ou le rang n' },
        {
          kind: 'para',
          text:
            'Parfois, des termes (ou la somme) sont donnés **en fonction d\'une inconnue** $x$. ' +
            'Parfois, c\'est le **rang** $n$ d\'un terme que tu cherches. La méthode est toujours ' +
            'la même. Écris la formule qui relie les grandeurs connues. Puis résous l\'équation ' +
            'obtenue : elle est du premier degré.',
        },
        {
          kind: 'rappel',
          label: 'Relation entre deux termes quelconques',
          items: [
            '$u_n = u_p + (n-p)r$ — pour passer de $u_p$ à $u_n$, tu ajoutes la raison $(n-p)$ ' +
              'fois. Avec $p = 1$, tu retrouves la formule générale. Tu n\'as donc pas besoin de ' +
              '$u_1$ pour relier deux termes.',
          ],
        },
        {
          kind: 'methode',
          label: 'Méthode — isoler une inconnue',
          items: [
            'Repère les grandeurs données en fonction de $x$ (un terme, la raison, la somme).',
            'Écris la relation qui les relie : $u_n = u_p + (n-p)r$ entre deux termes, ou ' +
              '$S_n = \\dfrac{n(u_1+u_n)}{2}$ si une somme intervient.',
            'Résous l\'équation en $x$, puis **remplace** $x$ par sa valeur pour donner les termes ' +
              'demandés.',
            'Pour le rang : pose $u_n = k$, isole $n$. Le résultat doit être un **entier ' +
              'naturel non nul** : un nombre entier plus grand que zéro. Sinon, $k$ ' +
              'n\'est pas un terme de la suite.',
          ],
        },
        {
          kind: 'exemple',
          badge: 'isoler x entre deux termes',
          formula:
            'Dans une suite arithmétique de raison $r = 2$, on donne $u_3 = 2x+1$ et ' +
            '$u_7 = 5x-3$. Détermine $x$, puis $u_3$ et $u_7$.',
          steps: [
            { tag: 'relier les deux termes', text: '$u_7 = u_3 + (7-3)r$ $\\implies 5x-3 = 2x+1+4\\times 2$' },
            { tag: 'isoler x', text: '$5x - 2x = 9 + 3$ $\\implies 3x = 12$ $\\implies x = 4$' },
          ],
          result: { tag: 'résultat', text: '$x = 4$ : $u_3 = 9$ et $u_7 = 17$ (contrôle : $9 + 4\\times 2 = 17$)' },
        },
        {
          kind: 'exemple',
          badge: 'isoler x dans une somme',
          formula:
            'Une suite arithmétique a pour premier terme $u_1 = x$ et pour raison $r = 3$. La ' +
            'somme de ses 10 premiers termes vaut $S_{10} = 175$. Détermine $x$.',
          steps: [
            { tag: 'exprimer u₁₀ en fonction de x', text: '$u_{10} = x + 9\\times 3 = x + 27$' },
            { tag: 'remplacer dans la formule de la somme', text: '$175 = \\dfrac{10\\,(x + x + 27)}{2}$ $= 5(2x+27)$ $= 10x + 135$' },
          ],
          result: { tag: 'résultat', text: '$10x = 40 \\implies x = 4$' },
        },
        {
          kind: 'exemple',
          badge: 'isoler le rang n',
          formula:
            'Une suite arithmétique a pour premier terme $u_1 = 5$ et pour raison $r = 3$. À ' +
            'quel rang $n$ vaut-elle 302 ?',
          steps: [
            { tag: 'poser uₙ = 302', text: '$5 + (n-1)\\times 3 = 302$ $\\implies (n-1)\\times 3 = 297$' },
            { tag: 'isoler n', text: '$n - 1 = 99 \\implies n = 100$ — un entier naturel : 302 est bien un terme' },
          ],
          result: { tag: 'résultat', text: '$u_{100} = 302$' },
        },
        {
          kind: 'exemple',
          badge: 'partager une prime en parts qui diminuent',
          formula: R`Une entreprise partage une prime de $2\,100\text{ €}$ entre 6 vendeurs. Les parts forment une suite arithmétique. Le dernier vendeur reçoit $100\text{ €}$. Combien reçoit le premier ? Quelle est la raison ?`,
          steps: [
            { tag: 'écrire la somme des 6 parts', text: R`$S_6 = \dfrac{6\,(u_1 + u_6)}{2} = 3\,(u_1 + 100)$, donc $3\,(u_1 + 100) = 2\,100$` },
            { tag: 'isoler u₁', text: R`$u_1 + 100 = 700 \implies u_1 = 600$` },
            { tag: 'relier u₁ et u₆', text: R`$u_6 = u_1 + 5r$, donc $100 = 600 + 5r$ et $r = -100$` },
          ],
          result: {
            tag: 'résultat',
            text: R`Le premier vendeur reçoit $600\text{ €}$. Chaque part a $100\text{ €}$ de moins que la précédente : $600$ ; $500$ ; $400$ ; $300$ ; $200$ ; $100$.`,
          },
        },
        {
          kind: 'entrainement',
          title: 'Suites arithmétiques, formule générale et termes',
          generatorId: '5gen14',
          description: [
            "Retrouve un terme, la raison ou le premier terme d'une suite arithmétique à partir " +
              "de données variées. Calcule une somme de termes. Isole une inconnue x donnée " +
              "dans des termes ou dans une somme, ou le rang n d'un terme. Ou vérifie que des " +
              "données en trop sont d'accord entre elles.",
          ],
          chantier: '5e-4h',
          whereLabel: '5e (4h) → « 14. Suites arithmétiques, formule générale et termes »',
        },
      ],
    },
    {
      id: 'geometrique-formule',
      number: 5,
      title: 'Suite géométrique : raison, formule et graphique',
      kicker: 'raison q, variations, uₙ = u₁·qⁿ⁻¹, croissance exponentielle, moyenne',
      titreCourt: 'Suite géométrique',
      partie: 'Suites géométriques',
      anciensIds: ['suites-geometriques'],
      essentiel: [
        'Une suite est géométrique si on multiplie toujours par la même raison q, non nulle. Formules : $u_n = u_1 \\times q^{n-1}$ et $u_n = u_p \\times q^{\\,n-p}$.',
        R`La raison et le signe de $u_1$ donnent le sens de variation. Si $q < 0$, la suite est oscillante : ses termes changent de signe à chaque pas.`,
        R`Avec un exposant pair, $q^k = a$ a deux solutions opposées si $a > 0$. Trois termes qui se suivent vérifient $b^2 = a\times c$.`,
      ],
      enTroisPhrases: [
        R`Dans une suite géométrique, on multiplie toujours par le même nombre $q$, la raison.`,
        R`Son terme général est $u_n = u_1 \times q^{n-1}$.`,
        R`Si $q$ est négatif, la suite oscille : ses termes changent de signe à chaque pas.`,
      ],
      origineCartes: ['suites-geometriques:3', null, null],
      origineBlocs: ['suites-geometriques:0', 'suites-geometriques:1', 'suites-geometriques:2', 'suites-geometriques:3', null, 'suites-geometriques:4', 'suites-geometriques:5', 'suites-geometriques:6', 'suites-geometriques:7', 'suites-geometriques:8', 'suites-geometriques:9', null, null, null, 'suites-geometriques:15', null, null, 'suites-geometriques:34', 'suites-geometriques:35'],
      cartes: [
        { question: 'a, b, c sont trois termes qui se suivent dans une suite géométrique : quelle relation ?', reponse: '$b^2 = a \\times c$, et aucun terme n\'est nul.' },
        { question: 'Vrai ou faux : une suite géométrique de raison négative est décroissante.', reponse: R`Faux. Elle oscille : ses termes changent de signe à chaque pas, par exemple $1$ ; $-2$ ; $4$ ; $-8$ ; …` },
        { question: R`$q^6 = 64$ : que vaut $q$ ?`, reponse: R`$q = 2$ ou $q = -2$, car l'exposant 6 est pair.` },
      ],
      blocks: [
        { kind: 'video', title: 'Suites géométriques : raison q, formule uₙ = u₁·qⁿ⁻¹ et somme des termes', youtubeId: 'XWAtOBtrBRk' },
        {
          kind: 'para',
          text:
            'Une suite est **géométrique** si tu passes d\'un terme au suivant en ' +
            '**multipliant** toujours par le même nombre. Ce nombre s\'appelle la **raison**, ' +
            'notée $q$ (non nulle). Si $q = 1$, tous les termes sont égaux : la suite est ' +
            'constante. Ce cas est sans surprise : il faut seulement l\'écarter dans la formule de ' +
            'la somme. Si la raison est négative, les termes changent de signe à chaque pas : on ' +
            'dit que la suite est **oscillante**.',
        },
        {
          kind: 'featureTable',
          // Une ligne par cas de q, une colonne par signe de u₁ (19/12/2026) : à 5 colonnes, le tableau défilait sur le côté
          // à 390 px. Mêmes cases, lues dans l'autre sens.
          headers: ['', 'u₁ > 0', 'u₁ < 0'],
          rows: [
            ['0 < q < 1', 'décroissante', 'croissante'],
            ['q = 1', 'constante', 'constante'],
            ['q > 1', 'croissante', 'décroissante'],
            ['q < 0', 'oscillante', 'oscillante'],
          ],
        },
        {
          kind: 'rappel',
          label: "Formule générale d'une suite géométrique",
          items: [
            '$u_n = u_1 \\times q^{n-1}$ : c\'est la formule générale. Pour vérifier qu\'une suite ' +
              'est géométrique, calcule le **rapport** entre deux termes qui se suivent, ' +
              '$\\dfrac{u_n}{u_{n-1}}$. Un rapport, c\'est le résultat d\'une division. Si ce ' +
              'rapport est constant, la suite est géométrique, et ce rapport, c\'est q.',
            'Même principe pour montrer qu\'elle ne l\'est **pas** : il suffit de deux rapports ' +
              'qui se suivent et qui sont différents. Ex. $u_n = n^2$ : $\\dfrac{4}{1} = 4 \\neq \\dfrac{9}{4}$.',
          ],
        },
        {
          kind: 'exemple',
          badge: "vérifier qu'une suite est géométrique",
          formula: R`La suite $(u_n)$ est définie par $u_n = 4\times 3^n$. Montre qu'elle est géométrique. Donne son premier terme et sa raison.`,
          steps: [
            { tag: 'calculer le rapport de deux termes qui se suivent', text: R`$\dfrac{u_n}{u_{n-1}} = \dfrac{4\times3^n}{4\times3^{n-1}} = 3^{n-(n-1)} = 3$` },
            { tag: 'calculer le premier terme', text: R`$u_1 = 4\times3^1 = 12$` },
          ],
          result: {
            tag: 'résultat',
            text: R`Le rapport ne dépend pas de $n$ : la suite est géométrique de raison $q = 3$. Son premier terme est $u_1 = 12$, et non 4.`,
          },
        },
        {
          kind: 'atelier',
          tag: 'arithmetique-ou-geometrique-widget',
          label: 'Manipule toi-même — arithmétique, géométrique, ou ni l\'une ni l\'autre ?',
          caption:
            'Cinq termes, une question : arithmétique, géométrique, les deux, ou ni l\'une ' +
            'ni l\'autre ? Fais calculer les différences et les rapports avant de répondre. ' +
            'Tu n\'as qu\'un essai. Attention aux pièges. Les carrés, les nombres ' +
            'triangulaires ou Fibonacci ont l\'air réguliers sans être ni l\'un ni l\'autre. ' +
            'Et une suite constante est les deux à la fois.',
        },
        {
          kind: 'exemple',
          badge: 'retrouver la raison',
          formula:
            "Le premier terme d'une suite géométrique vaut $\\htmlClass{m2}{u_1} = \\htmlClass{m2}{\\frac{1}{2}}$. Son septième " +
            'terme vaut $\\htmlClass{m1}{u_7} = \\htmlClass{m1}{32}$. Calcule la raison $q$ (positive).',
          correspondances: [['u_7', '32'], ['u_1', '\\frac{1}{2}']],
          steps: [
            {
              tag: 'poser la formule générale pour n = 7',
              text: '$\\htmlClass{m1}{u_7} = \\htmlClass{m2}{u_1} \\times q^6 \\implies \\htmlClass{m1}{32} = \\htmlClass{m2}{\\dfrac{1}{2}} \\times q^6$',
            },
            { tag: 'isoler q⁶ puis extraire la racine 6e', text: '$q^6 = 64 \\implies q = \\sqrt[6]{64} = 2$' },
          ],
          result: { tag: 'résultat', text: 'q = 2 — la suite est (0,5 ; 1 ; 2 ; 4 ; 8 ; 16 ; 32 ; ...)' },
        },
        {
          kind: 'attention',
          label: 'Attention — racine d\'exposant pair : jamais une solution unique par réflexe',
          text:
            'Résoudre $q^k = a$, c\'est chercher une racine k-ième : un nombre qui, mis à la ' +
            'puissance k, donne a. Si $k$ est **pair**, il existe **deux** solutions opposées ' +
            '$\\pm\\sqrt[k]{a}$ dès que $a > 0$. En effet, $(-q)^k = q^k$ quand k est pair. Et il ' +
            'n\'y a **aucune** solution réelle si $a < 0$ : aucune puissance paire d\'un réel ' +
            'n\'est négative ! Garde seulement la solution positive si l\'énoncé te le demande ' +
            'clairement. Sinon, vérifie toujours la parité de l\'exposant (pair ou impair) avant ' +
            'de conclure.',
        },
        { kind: 'subheading', text: 'Représentation graphique — croissance exponentielle discrète' },
        {
          kind: 'para',
          text:
            'Quand la raison est positive et plus grande que 1, la croissance d\'une suite ' +
            'géométrique est dite **exponentielle discrète**. Les points restent isolés, car la ' +
            'suite est discrète. Mais ils s\'écartent de plus en plus vite de l\'axe horizontal. ' +
            'Les points d\'une suite arithmétique, eux, sont alignés.',
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'curvePlot',
            curves: [],
            xMin: 0.5, xMax: 7.5,
            xTicks: [1, 2, 3, 4, 5, 6, 7],
            fixedYRange: { min: 0, max: 8 },
            points: [
              { x: 1, y: 1, label: '', tone: 'accent' },
              { x: 2, y: 1.4, label: '', tone: 'accent' },
              { x: 3, y: 1.96, label: '', tone: 'accent' },
              { x: 4, y: 2.744, label: '', tone: 'accent' },
              { x: 5, y: 3.8416, label: '', tone: 'accent' },
              { x: 6, y: 5.37824, label: '', tone: 'accent' },
              { x: 7, y: 7.529536, label: '(u_n) q=1,4', tone: 'accent', labelPos: 'left' },
              { x: 1, y: 3.5, label: '', tone: 'bad' },
              { x: 2, y: 2.1, label: '', tone: 'bad' },
              { x: 3, y: 1.26, label: '', tone: 'bad' },
              { x: 4, y: 0.756, label: '', tone: 'bad' },
              // Label porté par le point n=5 plutôt que n=7 : à n=7, l'étiquette chevauchait à la
              // fois la graduation "6" et le label "n" de l'axe (coin inférieur droit trop
              // encombré) — constaté à l'écran.
              { x: 5, y: 0.4536, label: '(v_n) q=0,6', tone: 'bad' },
              { x: 6, y: 0.27216, label: '', tone: 'bad' },
              { x: 7, y: 0.163296, label: '', tone: 'bad' },
            ],
            xAxisLabel: 'n',
            yAxisLabel: 'u_n',
            caption:
              '$(u_n)$ : $u_1=1$, $q=1{,}4$, elle croît de plus en plus vite — $(v_n)$ : ' +
              '$v_1=3{,}5$, $q=0{,}6$, elle décroît et tend vers 0',
          },
        },
        {
          kind: 'para',
          text: R`Si le premier terme est négatif, tout s'inverse. Avec $q > 1$, les termes s'éloignent de 0 vers le bas : la suite décroît. Avec $0 < q < 1$, ils remontent vers 0 : la suite croît.`,
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'curvePlot',
            curves: [],
            xMin: 0.5, xMax: 7.5,
            // Graduations des rangs écrites AU-DESSUS de l'axe : en dessous, elles tombaient sur les points de (v_n), proches de 0.
            xTicks: [],
            yTicks: [-6, -4, -2],
            fixedYRange: { min: -8, max: 1.1 },
            points: [
              { x: 1, y: -1, label: '', tone: 'accent' },
              { x: 2, y: -1.4, label: '', tone: 'accent' },
              { x: 3, y: -1.96, label: '', tone: 'accent' },
              { x: 4, y: -2.744, label: '', tone: 'accent' },
              { x: 5, y: -3.8416, label: '', tone: 'accent' },
              { x: 6, y: -5.37824, label: '', tone: 'accent' },
              { x: 7, y: -7.529536, label: '(u_n) q=1,4', tone: 'accent', labelPos: 'left' },
              { x: 1, y: -3.5, label: '', tone: 'bad' },
              { x: 2, y: -2.1, label: '', tone: 'bad' },
              { x: 3, y: -1.26, label: '', tone: 'bad' },
              { x: 4, y: -0.756, label: '', tone: 'bad' },
              { x: 5, y: -0.4536, label: '', tone: 'bad' },
              { x: 6, y: -0.27216, label: '', tone: 'bad' },
              { x: 7, y: -0.163296, label: '', tone: 'bad' },
            ],
            textLabels: [
              ...[1, 2, 3, 4, 5, 6, 7].map((n) => ({ x: n, y: 0.45, text: String(n), tone: 'ink' as const, anchor: 'middle' as const })),
              { x: 1.25, y: -4.1, text: '(v_n) q=0,6', tone: 'bad', anchor: 'start' },
            ],
            xAxisLabel: 'n',
            yAxisLabel: 'u_n',
            caption: R`$(u_n)$ : $u_1=-1$, $q=1{,}4$, elle décroît de plus en plus vite — $(v_n)$ : $v_1=-3{,}5$, $q=0{,}6$, elle croît et se rapproche de 0`,
          },
        },
        { kind: 'subheading', text: 'Moyenne géométrique' },
        {
          kind: 'rappel',
          label: 'Un terme est la moyenne géométrique de ses deux voisins',
          items: [
            'Prends un terme d\'une suite géométrique à termes positifs, sauf le premier et le dernier. Il ' +
              'vaut toujours la **moyenne géométrique** de ses deux voisins : ' +
              '$u_n = \\sqrt{u_{n-1} \\times u_{n+1}}$ (n ≥ 2). La moyenne géométrique de deux ' +
              'nombres, c\'est la racine carrée de leur produit. Si des termes sont négatifs, retiens ' +
              'plutôt $u_n^2 = u_{n-1} \\times u_{n+1}$.',
          ],
        },
        {
          kind: 'exemple',
          badge: '12 ; m ; 108 : suite géométrique',
          formula: R`Les nombres $12$ ; $m$ ; $108$ sont trois termes qui se suivent dans une suite géométrique. Trouve $m$ et la raison.`,
          steps: [
            { tag: 'relation entre trois termes qui se suivent', text: R`$m^2 = 12\times108 = 1\,296$` },
            { tag: 'deux solutions opposées', text: R`$m = 36$ ou $m = -36$` },
            { tag: 'raison de chaque suite', text: R`$m = 36$ : $q = \dfrac{36}{12} = 3$. $m = -36$ : $q = \dfrac{-36}{12} = -3$ (contrôle : $\dfrac{108}{-36} = -3$).` },
          ],
          result: {
            tag: 'résultat',
            text: R`Deux suites conviennent : $12$ ; $36$ ; $108$ de raison 3, et $12$ ; $-36$ ; $108$ de raison $-3$. Garde seulement $m = 36$ si l'énoncé demande des termes positifs.`,
          },
        },
        { kind: 'subheading', text: "Reconnaître la nature d'une suite" },
        {
          kind: 'methode',
          label: 'Méthode — reconnaître la nature d\'une suite',
          items: [
            '**Formule explicite** : calcule $u_{n+1} - u_n$ et $\\dfrac{u_{n+1}}{u_n}$, puis ' +
              'simplifie. Un résultat constant (sans $n$) donne la raison $r$ ou $q$. Si les deux ' +
              'dépendent de $n$, la suite n\'est ni arithmétique ni géométrique.',
            '**Récurrence** : soustrais $u_n$ (ou divise par $u_n$) dans la relation. ' +
              '$u_{n+1} = 2(u_n + 3) - u_n$ se réduit à $u_{n+1} - u_n = 6$ : arithmétique ; ' +
              '$u_{n+1} = 2u_n + 1$ donne $u_{n+1} - u_n = u_n + 1$, qui n\'est pas constant.',
            '**Liste de termes** : calcule **tous** les écarts et **tous** les rapports. Un seul ' +
              'écart différent suffit à exclure « arithmétique ». Mais une liste finie ne ' +
              'prouve jamais la nature de la suite : les termes suivants pourraient changer de ' +
              'règle. On dit seulement que la liste est **compatible** avec une suite arithmétique ' +
              'ou géométrique : elle ne la contredit pas.',
          ],
        },
        {
          kind: 'entrainement',
          title: 'Définir et reconnaître une suite',
          generatorId: '5gen44',
          description: [
            'Exprime uₙ₊₁, u₂ₙ ou uₙ₋₁ à partir d\'une formule explicite et calcule un terme. ' +
              'Calcule les premiers termes d\'une suite récurrente non affine. Décide si une ' +
              'suite (formule, récurrence ou liste de termes) est arithmétique, géométrique ou ' +
              'ni l\'une ni l\'autre. Si elle l\'est, donne sa raison.',
          ],
          chantier: '5e-4h',
          whereLabel: '5e (4h) → « 44. Définir et reconnaître une suite »',
        },
      ],
    },
    {
      id: 'pourcentages-raison',
      number: 6,
      title: "Pourcentages et raison d'une suite géométrique",
      kicker: 'hausse ou baisse de t %, évolutions successives, taux moyen',
      titreCourt: 'Pourcentages',
      partie: 'Suites géométriques',
      essentiel: [
        R`Une hausse de t % donne $q = 1 + \dfrac{t}{100}$, une baisse $q = 1 - \dfrac{t}{100}$.`,
        R`Des pourcentages successifs se multiplient, ils ne s'additionnent jamais. Trois baisses de 10 % donnent $0{,}9^3 = 0{,}729$ : une baisse de 27,1 %.`,
        R`Même pourcentage pendant $n$ périodes : $q^n = \dfrac{\text{valeur finale}}{\text{valeur de départ}}$, puis $q$ est la racine n-ième de ce quotient.`,
      ],
      enTroisPhrases: [
        R`Un pourcentage fixe à chaque étape donne une suite géométrique.`,
        R`Une hausse de $t$ % donne $q = 1 + \dfrac{t}{100}$ ; une baisse, $q = 1 - \dfrac{t}{100}$.`,
        R`Des pourcentages successifs se multiplient : ils ne s'additionnent jamais.`,
      ],
      origineCartes: ['suites-geometriques:0', null, null],
      origineBlocs: ['suites-geometriques:10', 'suites-geometriques:11', 'suites-geometriques:12', 'suites-geometriques:13', null, null, null],
      cartes: [
        { question: '+10 % puis −10 % : le prix revient-il à sa valeur de départ ?', reponse: 'Non : $1{,}10 \\times 0{,}90 = 0{,}99$, il a baissé de 1 %.' },
        { question: 'Trois baisses successives de 10 % : quelle baisse au total ?', reponse: R`$0{,}9^3 = 0{,}729$ : une baisse de 27,1 %, et non de 30 %.` },
        { question: R`Un prix passe de $50\text{ €}$ à $80\text{ €}$ en 5 ans, avec le même pourcentage chaque année. Quelle raison ?`, reponse: R`$q^5 = 1{,}6$, donc $q = 1{,}6^{\frac{1}{5}} \approx 1{,}099$ : environ +9,9 % par an.` },
      ],
      blocks: [
        { kind: 'subheading', text: 'Pourcentages : de t % à la raison q' },
        {
          kind: 'rappel',
          label: "Pourcentage d'évolution et raison",
          items: [
            'Une **hausse** de t % multiplie par $q = 1 + \\dfrac{t}{100}$. Une **baisse** de ' +
              't % multiplie par $q = 1 - \\dfrac{t}{100}$. Ex. +8 % → $q = 1{,}08$ ; ' +
              '−15 % → $q = 0{,}85$.',
            'Un pourcentage **fixe** d\'une quantité qui, elle, change à chaque étape donne une ' +
              'suite géométrique. Une quantité **fixe** ajoutée à chaque étape donne une suite ' +
              'arithmétique.',
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Exemple résolu — intérêts simples ou intérêts composés ?',
          blocks: [
            {
              kind: 'para',
              text:
                'Tu places 1 000 € à 4 % par an pendant 10 ans. Note $u_n$ le capital à la fin ' +
                'de la n-ième année. Le **capital**, c\'est l\'argent placé. Compare les deux façons ' +
                'de calculer les intérêts.',
            },
            {
              kind: 'para',
              text:
                '**Intérêts simples** : chaque année, la banque verse 4 % du capital **de ' +
                'départ**, soit toujours 40 €. C\'est une suite arithmétique : $u_1 = 1040$, $r = 40$, ' +
                'donc $u_n = 1040 + (n-1)\\times40$ et $u_{10} = 1400$ €.',
            },
            {
              kind: 'para',
              text:
                '**Intérêts composés** : chaque année, la banque verse 4 % du capital **déjà ' +
                'atteint**. Les intérêts produisent donc à leur tour des intérêts. C\'est une suite ' +
                'géométrique : $u_1 = 1040$, $q = 1{,}04$, donc $u_n = 1040\\times1{,}04^{n-1}$ ' +
                'et $u_{10} = 1040\\times1{,}04^9 \\approx 1480{,}24$ €.',
            },
            {
              kind: 'featureTable',
              headers: ['année n', '1', '3', '10'],
              rows: [
                ['simples (€)', '1 040', '1 120', '1 400'],
                ['composés (€)', '1 040', '1 124,86', '1 480,24'],
              ],
            },
            {
              kind: 'para',
              text:
                'Les deux placements sont identiques la première année. Ensuite, l\'écart grandit ' +
                'de plus en plus vite. C\'est la différence entre une croissance linéaire et une ' +
                'croissance exponentielle.',
            },
          ],
        },
        {
          kind: 'wrongRight',
          wrongTag: '+10 % puis −10 % : retour au départ ?',
          wrong: '$+10\\,\\% - 10\\,\\% = 0\\,\\%$, donc le prix revient à sa valeur de départ.',
          rightTag: 'les coefficients se multiplient',
          right:
            '$1{,}10 \\times 0{,}90 = 0{,}99$ : au total, le prix a **baissé de 1 %**. Des ' +
            'pourcentages successifs se multiplient, ils ne s\'additionnent jamais.',
        },
        {
          kind: 'exemple',
          badge: 'deux hausses successives',
          formula: R`Un loyer augmente de 6 % une année, puis de 10 % l'année suivante. De quel pourcentage a-t-il augmenté en deux ans ?`,
          steps: [
            { tag: 'traduire chaque hausse en multiplication', text: R`$+6\,\%$ : $\times\,1{,}06$ ; $+10\,\%$ : $\times\,1{,}10$` },
            { tag: 'multiplier les deux nombres', text: R`$1{,}06\times1{,}10 = 1{,}166$` },
          ],
          result: { tag: 'résultat', text: R`Le loyer est multiplié par $1{,}166$ : il augmente de 16,6 %, et non de 16 %.` },
        },
        {
          kind: 'attention',
          label: 'Attention — trois baisses de 10 % ne font pas −30 %',
          text: R`Un article perd 10 % de sa valeur trois fois de suite. Chaque baisse multiplie le prix par 0,9. Au total : $0{,}9^3 = 0{,}729$. Le prix a donc baissé de 27,1 %, et non de 30 %. Chaque nouvelle baisse porte sur un prix déjà plus petit.`,
        },
        {
          kind: 'exemple',
          badge: 'le même pourcentage chaque année',
          formula: R`Le prix d'un objet de collection passe de $50\text{ €}$ à $80\text{ €}$ en 5 ans. On suppose qu'il augmente chaque année du même pourcentage. Quel est ce pourcentage ?`,
          steps: [
            { tag: 'poser la suite géométrique', text: R`$50\times q^5 = 80 \implies q^5 = \dfrac{80}{50} = 1{,}6$` },
            { tag: 'prendre la racine 5e (le prix monte : q > 0)', text: R`$q = \sqrt[5]{1{,}6} = 1{,}6^{\frac{1}{5}} \approx 1{,}0986$. À la calculatrice : $1{,}6$ puissance $(1 \div 5)$.` },
            { tag: 'contrôler', text: R`$50\times1{,}0986^5 \approx 80$` },
          ],
          result: {
            tag: 'résultat',
            text: R`$q \approx 1{,}0986$ : le prix augmente d'environ 9,9 % par an. Ce n'est pas 60 % divisé par 5, soit 12 % : les hausses se multiplient.`,
          },
        },
      ],
    },
    {
      id: 'somme-geometrique',
      number: 7,
      title: "Somme des termes d'une suite géométrique",
      kicker: 'Sₙ − qSₙ, Sₙ = u₁(1 − qⁿ)/(1 − q), somme qui ne commence pas à u₁',
      titreCourt: 'Somme géométrique',
      partie: 'Suites géométriques',
      essentiel: [
        'Somme des n premiers termes ($q \\neq 1$) : $S_n = u_1 \\times \\dfrac{1-q^n}{1-q}$. De $u_p$ à $u_n$ : premier terme $u_p$ et $N = n - p + 1$ termes.',
        R`Pour $u_p + \ldots + u_n$ : $S = u_p \times \dfrac{1-q^N}{1-q}$, avec $N = n - p + 1$.`,
      ],
      enTroisPhrases: [
        R`On additionne vite les termes d'une suite géométrique.`,
        R`Pour $q \neq 1$ : $S_n = u_1 \times \dfrac{1-q^n}{1-q}$.`,
        R`Si la somme commence à $u_p$, mets $u_p$ devant et compte les termes.`,
      ],
      origineCartes: ['suites-geometriques:1', null],
      origineBlocs: ['suites-geometriques:14', null, 'suites-geometriques:16', 'suites-geometriques:17', 'suites-geometriques:18', 'suites-geometriques:19', 'suites-geometriques:20', 'suites-geometriques:29', 'suites-geometriques:30', 'suites-geometriques:36'],
      cartes: [
        { question: '$u_1 = 3$ et $q = 2$ : somme des 8 premiers termes ?', reponse: '$S_8 = 3 \\times \\dfrac{1-2^8}{1-2} = 3 \\times 255 = 765$.' },
        { question: R`Que vaut $1 + 2 + 4 + \ldots + 2^9$ ?`, reponse: R`10 termes, $u_1 = 1$ et $q = 2$ : $S_{10} = \dfrac{1-2^{10}}{1-2} = 1\,023$.` },
      ],
      blocks: [
        { kind: 'subheading', text: 'Moyenne géométrique et somme des termes' },
        {
          kind: 'para',
          text: R`La moyenne géométrique est au point [[#geometrique-formule]]. Ici, on additionne les termes d'une suite géométrique. Une astuce fait disparaître presque tous les termes d'un coup. On écrit la somme, puis la même somme multipliée par $q$, et on soustrait.`,
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — établir la formule de la somme',
          blocks: [
            {
              kind: 'para',
              text:
                '**1.** Écris $S_n$ en remplaçant chaque terme par sa formule générale ' +
                '$u_1q^{k-1}$ : $S_n = u_1 + u_1q + u_1q^2 + \\ldots$ $+ u_1q^{n-2} + u_1q^{n-1}$',
            },
            {
              kind: 'para',
              text:
                '**2.** Multiplie cette égalité par $q$, terme à terme. Chaque exposant ' +
                'augmente de 1 : $qS_n = u_1q + u_1q^2 + u_1q^3 + \\ldots$ $+ u_1q^{n-1} + u_1q^n$',
            },
            {
              kind: 'para',
              text:
                '**3.** Soustrais la ligne 2 de la ligne 1. Chaque terme $u_1q$, $u_1q^2$, …, ' +
                '$u_1q^{n-1}$ apparaît dans les deux lignes : il disparaît de la différence ! ' +
                'Il ne reste que le tout premier terme de la ligne 1, et le tout dernier de la ' +
                'ligne 2 : $S_n - qS_n = u_1 - u_1q^n$',
            },
            {
              kind: 'para',
              text:
                '**Conclusion.** Factorise chaque côté de l\'égalité : $S_n(1-q)$ à gauche, ' +
                '$u_1(1-q^n)$ à droite. Divise ensuite par $1-q$. C\'est possible, car $q \\neq 1$ : ' +
                '$S_n = u_1 \\times \\dfrac{1-q^n}{1-q}$.',
            },
          ],
        },
        {
          kind: 'rappel',
          label: "Somme des n premiers termes d'une suite géométrique (q ≠ 1)",
          items: ['$S_n = u_1 \\times \\dfrac{1-q^n}{1-q}$'],
        },
        {
          kind: 'exemple',
          badge: 'somme des 8 premiers termes',
          formula:
            "Calcule la somme des 8 premiers termes d'une suite géométrique de premier terme " +
            '$u_1 = 3$ et de raison $q = 2$.',
          steps: [{ tag: 'application directe de la formule, n = 8', text: '$S_8 = 3 \\times \\dfrac{1-2^8}{1-2}$ $= 3 \\times \\dfrac{1-256}{-1}$ $= 3 \\times 255$' }],
          result: { tag: 'résultat', text: '$S_8 = 765$' },
        },
        {
          kind: 'attention',
          label: 'Attention — une somme qui ne commence pas à u₁ : le premier terme de la somme',
          text:
            'La formule $S_n = u_1 \\times \\dfrac{1-q^n}{1-q}$ vaut pour les $n$ termes **à partir de** ' +
            '$u_1$. Pour $u_p + u_{p+1} + \\ldots + u_n$, remplace $u_1$ par le **premier terme de la ' +
            'somme**, $u_p$. Remplace aussi l\'exposant par le **nombre de termes**, $N = n - p + 1$ : ' +
            '$S = u_p \\times \\dfrac{1-q^N}{1-q}$. Même réflexe pour une somme écrite en extension ' +
            '(terme par terme), comme $3 + 6 + 12 + \\ldots + 3072$. Ici $q = 2$, et ' +
            '$3 \\times 2^{N-1} = 3072$ donne ' +
            '$2^{N-1} = 1024 = 2^{10}$, donc $N = 11$ termes.',
        },
        {
          kind: 'exemple',
          badge: 'somme de u4 à u9',
          formula:
            'La suite géométrique $(u_n)$ a pour premier terme $u_1 = 3$ et pour raison $q = 2$. ' +
            'Calcule la somme $u_4 + u_5 + \\ldots + u_9$.',
          steps: [
            { tag: 'compter les termes — n − p + 1', text: '$9 - 4 + 1 = 6$ termes' },
            { tag: 'premier terme de la somme', text: '$u_4 = 3 \\times 2^{3} = 24$' },
          ],
          result: { tag: 'somme — u₄ devant la fraction, pas u₁', text: '$S = 24 \\times \\dfrac{1-2^{6}}{1-2} = 24 \\times \\dfrac{-63}{-1} = 1512$' },
        },
        {
          kind: 'astuce',
          label: 'Astuce — et si |q| < 1 ?',
          text:
            'Quand $-1 < q < 1$, la formule de la somme reste valable pour n\'importe quel $n$ ' +
            'fini. Mais elle prend aussi un sens quand $n$ devient très grand. C\'est le point ' +
            'de départ de la **somme infinie**, que tu verras au point [[#somme-infinie-geometrique]].',
        },
        {
          kind: 'historique',
          titre: 'Le paradoxe qui a résisté 2000 ans à la logique',
          text:
            "Vers le 5e siècle avant J.-C., le philosophe grec **Zénon d'Élée** imagine un " +
            'paradoxe resté célèbre. Un paradoxe, c\'est un raisonnement qui semble juste mais ' +
            "qui mène à une conclusion impossible. Achille, le coureur le plus rapide, veut " +
            "rattraper une tortue partie avec un peu d'avance. Il doit d'abord atteindre le " +
            'point de départ de la tortue. Mais pendant ce temps, la tortue a avancé un peu plus ' +
            'loin. Achille doit alors atteindre ce nouveau point, et la tortue a de nouveau ' +
            "avancé. Cette suite de distances à parcourir ne s'arrête jamais : il y a une " +
            "infinité d'étapes. Zénon en conclut, à tort, qu'Achille ne peut **jamais** " +
            'rattraper la tortue. L\'erreur ne sera comprise que des siècles plus tard. Une ' +
            'somme d\'une infinité de termes peut très bien avoir une valeur finie. C\'est ' +
            'exactement l\'idée que tu viens d\'entrevoir avec $|q|<1$. Tu la retrouveras ' +
            'expliquée au point [[#somme-infinie-geometrique]]. Achille rattrape bel et bien la ' +
            'tortue, en un temps fini.',
          image: {
            src: '/images/historique/zeno.jpg',
            alt: "Fresque représentant Zénon d'Élée",
            caption:
              "Zénon d'Élée montrant aux jeunes gens les portes de la Vérité et du Mensonge, " +
              'fresque attribuée à Pellegrino Tibaldi ou Bartolomeo Carducci, fin du 16e ' +
              'siècle, bibliothèque de l\'Escurial (Madrid).',
          },
        },
        {
          kind: 'entrainement',
          title: 'Sommes de termes consécutifs',
          generatorId: '5gen45',
          description: [
            'Calcule la somme de uₚ à uₙ d\'une suite arithmétique ou géométrique. Ou calcule une ' +
              'somme écrite en extension : 7 + 11 + … + 203, nombres impairs, multiples d\'un ' +
              'nombre, 3 + 6 + 12 + … + 3072. Compte les termes, trouve le premier terme de la ' +
              'somme, puis applique la bonne formule.',
          ],
          chantier: '5e-4h',
          whereLabel: '5e (4h) → « 45. Sommes de termes consécutifs »',
        },
      ],
    },
    {
      id: 'inconnue-geometrique',
      number: 8,
      title: 'Retrouver une inconnue dans une suite géométrique',
      kicker: 'uₙ = uₚ·qⁿ⁻ᵖ, trois termes consécutifs, rang n par la même base',
      titreCourt: 'Inconnue (géométrique)',
      partie: 'Suites géométriques',
      essentiel: [
        R`Pour deux termes de rangs p et n : $u_n = u_p \times q^{\,n-p}$.`,
        R`Trois termes qui se suivent : $2b = a + c$ dans une suite arithmétique, $b^2 = a\times c$ dans une suite géométrique. Aucun terme d'une suite géométrique n'est nul.`,
        R`Pour un rang, écris les deux côtés comme des puissances de la même base. Si c'est impossible, calcule les termes un à un.`,
      ],
      enTroisPhrases: [
        R`On cherche une inconnue $x$ ou un rang $n$ dans une suite géométrique.`,
        R`On relie deux termes par $u_n = u_p \times q^{\,n-p}$, puis on résout.`,
        R`Pour le rang, réduis à la même base ou calcule les termes un à un.`,
      ],
      origineCartes: ['suites-geometriques:2', null],
      origineBlocs: ['suites-geometriques:21', 'suites-geometriques:22', 'suites-geometriques:23', 'suites-geometriques:24', 'suites-geometriques:25', 'suites-geometriques:26', 'suites-geometriques:27', 'suites-geometriques:28', null, 'suites-geometriques:31', 'suites-geometriques:37'],
      cartes: [
        { question: '$u_1 = 3$ et $q = 2$ : à quel rang la suite vaut-elle 384 ?', reponse: '$2^{n-1} = 128 = 2^7$, donc $n = 8$.' },
        { question: R`Trois termes $a$, $b$, $c$ se suivent dans une suite arithmétique : quelle relation ?`, reponse: R`$2b = a + c$ : $b$ est la moyenne de $a$ et de $c$.` },
      ],
      blocks: [
        { kind: 'subheading', text: 'Retrouver une inconnue : x ou le rang n' },
        {
          kind: 'rappel',
          label: 'Relation entre deux termes quelconques',
          items: [
            '$u_n = u_p \\times q^{\\,n-p}$ — pour passer de $u_p$ à $u_n$, tu multiplies par la ' +
              'raison $(n-p)$ fois. Si $x$ apparaît dans un terme ou dans $u_1$ d\'une somme, ' +
              'remplace-le dans cette relation (ou dans $S_n = u_1 \\times \\dfrac{1-q^n}{1-q}$). ' +
              'Puis résous l\'équation du premier degré obtenue.',
          ],
        },
        {
          kind: 'exemple',
          badge: 'isoler x entre deux termes',
          formula:
            'Dans une suite géométrique de raison $q = 2$, on donne $u_3 = x+5$ et ' +
            '$u_5 = 3x+8$. Détermine $x$, puis $u_3$ et $u_5$.',
          steps: [
            { tag: 'relier les deux termes', text: '$u_5 = u_3 \\times q^{5-3}$ $\\implies 3x+8 = (x+5)\\times 4$ $= 4x + 20$' },
            { tag: 'isoler x', text: '$3x - 4x = 20 - 8$ $\\implies -x = 12$ $\\implies x = -12$' },
          ],
          result: { tag: 'résultat', text: '$x = -12$ : $u_3 = -7$ et $u_5 = -28$ (contrôle : $-7 \\times 4 = -28$)' },
        },
        {
          kind: 'methode',
          label: 'Méthode — trois termes consécutifs a, b, c qui dépendent de x',
          items: [
            'Écris la relation entre trois termes consécutifs (trois termes qui se ' +
              'suivent). Arithmétique : $b$ est la moyenne de ses voisins, $2b = a + c$. ' +
              'Géométrique : $\\dfrac{b}{a} = \\dfrac{c}{b}$, donc $b^2 = a \\times c$ (produit en ' +
              'croix). C\'est plus sûr que $b = \\sqrt{a \\times c}$, qui est fausse quand $b$ est ' +
              'négatif.',
            'Remplace $a$, $b$ et $c$ par leurs expressions et développe. Ramène tous les termes ' +
              'd\'un seul côté de l\'égalité. Tu obtiens une équation du premier ou du second degré.',
            'Résous-la (avec le discriminant $\\Delta$ si elle est du second degré).',
            'Vérifie chaque solution. Dans une suite géométrique, **aucun terme n\'est nul** : une ' +
              'solution qui annule un terme est écartée. Il peut donc rester deux, une ou aucune valeur de $x$.',
          ],
        },
        {
          kind: 'exemple',
          badge: 'trois termes consécutifs, x à trouver',
          formula:
            'Pour quelle(s) valeur(s) de $x$ les nombres $a = x-1$, $b = 3x-3$ et $c = x+15$ sont-ils, ' +
            'dans cet ordre, trois termes consécutifs d\'une suite géométrique ?',
          steps: [
            { tag: 'relation b² = a × c', text: '$(3x-3)^2 = (x-1)(x+15)$ $\\implies 9x^2-18x+9 = x^2+14x-15$' },
            { tag: 'équation réduite', text: '$8x^2-32x+24 = 0$ $\\implies x^2-4x+3 = 0$' },
            { tag: 'discriminant', text: '$\\Delta = 16-12 = 4$, donc $x = 1$ ou $x = 3$' },
            { tag: 'vérifier chaque solution', text: 'Pour $x = 1$ : $0$ ; $0$ ; $16$ — un terme nul, valeur écartée. Pour $x = 3$ : $2$ ; $6$ ; $18$.' },
          ],
          result: { tag: 'résultat', text: 'Seule $x = 3$ convient : $2$ ; $6$ ; $18$, de raison $q = 3$.' },
        },
        {
          kind: 'methode',
          label: 'Méthode — isoler le rang n : réduire à la même base',
          items: [
            'Pose $u_n = k$ : $u_1 \\times q^{n-1} = k$.',
            'Isole la puissance : $q^{n-1} = \\dfrac{k}{u_1}$.',
            'Écris $\\dfrac{k}{u_1}$ comme une puissance de la **même base** $q$ : $q^{n-1} = q^m$.',
            'Deux puissances de la même base sont égales quand leurs exposants le sont (base ' +
              'différente de 0, 1 et −1). Donc $n - 1 = m$, et $n = m + 1$.',
          ],
        },
        {
          kind: 'exemple',
          badge: 'isoler le rang n',
          formula:
            'Une suite géométrique a pour premier terme $u_1 = 3$ et pour raison $q = 2$. À quel ' +
            'rang $n$ vaut-elle 384 ?',
          steps: [
            { tag: 'isoler la puissance', text: '$3\\times 2^{n-1} = 384$ $\\implies 2^{n-1} = \\dfrac{384}{3} = 128$' },
            { tag: 'réduire à la même base', text: '$128 = 2^7$ $\\implies 2^{n-1} = 2^7$ $\\implies n - 1 = 7$' },
          ],
          result: { tag: 'résultat', text: '$n = 8$ : $u_8 = 384$' },
        },
        {
          kind: 'astuce',
          label: 'Astuce — et si on ne peut pas réduire à la même base ?',
          text:
            'À partir de quel rang $1{,}08^{n-1}$ dépasse-t-il 2 ? Aucune puissance entière de ' +
            '1,08 ne vaut exactement 2. Réduire à la même base est donc impossible. Procède ' +
            'alors par **balayage numérique** : calcule les termes un à un jusqu\'à ce que la ' +
            'condition devienne vraie. C\'est la méthode du point [[#comparaison-suites]] : $1{,}08^9 \\approx 1{,}999$, ' +
            '$1{,}08^{10} \\approx 2{,}159$, donc $n - 1 = 10$ et $n = 11$.',
        },
        {
          kind: 'exemple',
          badge: "le coût d'un forage",
          formula: R`Pour creuser un puits, une entreprise fait payer $80\text{ €}$ le premier mètre. Chaque mètre suivant coûte 5 % de plus que le précédent. Avec un budget de $5\,000\text{ €}$, combien de mètres peut-on creuser ?`,
          steps: [
            { tag: 'coût d’un mètre : suite géométrique', text: R`Le n-ième mètre coûte $u_n = 80\times1{,}05^{n-1}$, avec $u_1 = 80$ et $q = 1{,}05$.` },
            { tag: 'coût total : somme des n premiers termes', text: R`$S_n = 80\times\dfrac{1-1{,}05^n}{1-1{,}05}$, autrement dit $S_n = 1\,600\times(1{,}05^n - 1)$` },
            { tag: 'pas de même base : calculer les sommes une à une', text: R`$S_{29} \approx 4\,985{,}82\text{ €}$ et $S_{30} \approx 5\,315{,}11\text{ €}$` },
          ],
          result: { tag: 'résultat', text: R`Avec $5\,000\text{ €}$, on creuse 29 mètres : le 30e mètre ferait dépasser le budget.` },
        },
        {
          kind: 'entrainement',
          title: 'Suites géométriques, formule générale et termes',
          generatorId: '5gen15',
          description: [
            "Retrouve un terme, la raison ou le premier terme d'une suite géométrique. Attention " +
              'au piège de la racine paire : une ou deux raisons possibles. Calcule une somme ' +
              'finie ou infinie. Isole une inconnue x, ou le rang n d\'un terme en réduisant à ' +
              'la même base.',
          ],
          chantier: '5e-4h',
          whereLabel: '5e (4h) → « 15. Suites géométriques, formule générale et termes »',
        },
        {
          kind: 'entrainement',
          title: 'Trois termes consécutifs',
          generatorId: '5gen46',
          description: [
            'Trois nombres a, b, c dépendent de x. Pour quelles valeurs de x sont-ils trois termes ' +
              'consécutifs d\'une suite arithmétique (2b = a + c) ? Ou d\'une suite géométrique ' +
              '(b² = a × c) ? Pose l\'équation, résous-la, écarte une solution qui annule un terme. ' +
              'Puis calcule les termes et la raison.',
          ],
          chantier: '5e-4h',
          whereLabel: '5e (4h) → « 46. Trois termes consécutifs »',
        },
      ],
    },
    {
      id: 'limite-convergence',
      number: 9,
      title: "Limite d'une suite, convergence et divergence",
      kicker: "limite à l'infini, suites arithmétiques et géométriques",
      titreCourt: 'Convergence et divergence',
      partie: 'Limites et problèmes classiques',
      anciensIds: ['convergence'],
      essentiel: [
        'Si $\\lim_{n\\to+\\infty} u_n$ est un réel a, la suite **converge** vers a. Si la limite est infinie ou n\'existe pas, elle est **divergente**.',
        R`Arithmétique : $+\infty$ si $r > 0$, $-\infty$ si $r < 0$. Géométrique : $|q| < 1$ donne $\lim u_n = 0$ ; $q = -1$ oscille, sans limite et sans tendre vers l'infini.`,
      ],
      enTroisPhrases: [
        R`On regarde ce que deviennent les termes d'une suite quand $n$ devient très grand.`,
        R`Si la limite est un réel $a$, la suite **converge** vers $a$ ; sinon, elle est **divergente**.`,
        R`Une suite géométrique avec $|q| < 1$ tend vers 0 ; avec $q \leq -1$, elle n'a pas de limite.`,
      ],
      origineCartes: ['convergence:0', null],
      origineBlocs: ['convergence:0', 'convergence:1', 'convergence:2', 'convergence:3', 'convergence:4', 'convergence:5', 'convergence:6', 'convergence:7', 'convergence:8', 'convergence:9', 'convergence:10', null, 'convergence:24', null],
      cartes: [
        { question: 'Suite géométrique de raison $q = -1$ : quelle limite ?', reponse: 'Aucune : elle oscille entre $u_1$ et $-u_1$, sans tendre vers l\'infini.' },
        { question: R`Vrai ou faux : une suite qui tend vers $+\infty$ converge.`, reponse: R`Faux : sa limite n'est pas un nombre réel. Elle diverge.` },
      ],
      blocks: [
        { kind: 'video', title: 'Convergence et divergence des suites : limites, q = −1 et comparaison des degrés', youtubeId: '52jNqfKWQ_8' },
        {
          kind: 'intuition',
          label: 'Pour se représenter la convergence',
          text:
            'Imagine une balle qui rebondit. À chaque rebond, elle remonte un peu moins haut ' +
            'qu\'avant : d\'abord 1 m, puis 50 cm, puis 25 cm… Elle se rapproche de plus en ' +
            'plus du sol, mais aucun rebond ne l\'y pose exactement. C\'est exactement ' +
            'l\'idée d\'une suite qui **converge** : ses termes se rapprochent sans fin ' +
            'd\'une valeur, sans forcément jamais l\'atteindre.',
        },
        {
          kind: 'para',
          text:
            'Quand $n$ tend vers $+\\infty$ (devient aussi grand qu\'on veut), les ' +
            'termes d\'une suite peuvent suivre quatre comportements. Ils peuvent devenir de plus ' +
            'en plus grands, sans borne : aucun nombre ne les bloque ' +
            '($\\lim_{n\\to+\\infty} u_n = +\\infty$). Ils peuvent devenir de plus en plus petits, ' +
            'sans borne ($\\lim_{n\\to+\\infty} u_n = -\\infty$). Ils peuvent se rapprocher sans ' +
            'fin d\'un réel $a$ ($\\lim_{n\\to+\\infty} u_n = a$). Ou bien ils ne suivent aucun de ' +
            'ces trois cas : la suite **oscille**, sans jamais se stabiliser. Ce vers quoi vont ' +
            'les termes s\'appelle la **limite** de la suite.',
        },
        {
          kind: 'rappel',
          label: 'Convergence et divergence',
          items: [
            'Si $\\lim_{n\\to+\\infty} u_n$ est un nombre réel $a$, la suite **converge** vers ' +
              'a. Si cette limite est infinie, ou si elle n\'existe pas, la suite est **divergente**.',
            'Attention au vocabulaire : **diverger** veut seulement dire « ne pas converger ». ' +
              'Une suite divergente peut tendre vers $+\\infty$ ou $-\\infty$. Elle peut aussi ' +
              'n\'avoir aucune limite : elle oscille.',
          ],
        },
        { kind: 'subheading', text: 'Limite d\'une suite arithmétique — tout dépend du signe de r' },
        {
          kind: 'featureTable',
          headers: ['raison r', 'comportement', 'limite'],
          rows: [
            ['r = 0', 'suite constante', '$\\lim u_n = u_1$'],
            ['r > 0', 'croissante, sans borne', '$\\lim u_n = +\\infty$'],
            ['r < 0', 'décroissante, sans borne', '$\\lim u_n = -\\infty$'],
          ],
        },
        { kind: 'subheading', text: 'Limite d\'une suite géométrique — tout dépend de q' },
        {
          kind: 'featureTable',
          headers: ['raison q', 'comportement', 'limite'],
          rows: [
            ['q = 1', 'suite constante', '$\\lim u_n = u_1$'],
            ['|q| < 1 (q≠0)', 'décroissante en valeur absolue', '$\\lim u_n = 0$'],
            ['q > 1', 'croissante en valeur absolue', '$\\lim u_n = \\pm\\infty$ (signe de $u_1$)'],
            ['q = −1', 'oscille entre u₁ et −u₁ (bornée)', "n'existe pas — diverge sans tendre vers l'infini"],
            ['q < −1', 'oscille, |uₙ| grandit sans borne', "n'existe pas — ni +∞, ni −∞"],
          ],
        },
        {
          kind: 'attention',
          label: "Attention — q = −1 ne diverge pas vers l'infini",
          text:
            'Une suite géométrique de raison $q = -1$ (ex. 3 ; −3 ; 3 ; −3 ; ...) reste coincée ' +
            'entre $u_1$ et $-u_1$ : on dit qu\'elle est **bornée**. Elle ne tend ni vers $+\\infty$ ni vers $-\\infty$. Elle ne ' +
            'se stabilise sur aucune valeur non plus : sa limite n\'existe tout simplement pas ! ' +
            'Ne la classe jamais avec les cas $q > 1$, ni avec les cas convergents.',
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'sequencePlot',
            points: [
              { n: 1, value: 6, label: '6' },
              { n: 2, value: 3.9, label: '3,9' },
              { n: 3, value: 2.535, label: '2,54' },
              { n: 4, value: 1.648, label: '1,65' },
              { n: 5, value: 1.071, label: '1,07' },
              { n: 6, value: 0.696, label: '0,70' },
              { n: 7, value: 0.453, label: '0,45' },
              { n: 8, value: 0.294, label: '0,29' },
              { n: 9, value: 0.191, label: '0,19' },
            ],
            connector: 'smooth',
            referenceLine: { value: 0, label: 'L=0' },
            trendLabel: { afterIndex: 6, text: 'w_n → 0' },
            xAxisLabel: 'n',
            yAxisLabel: 'w_n',
            caption: '$w_n = 6\\times 0{,}65^{n-1}$ : suite géométrique de raison $0<q<1$, elle converge vers 0',
          },
        },
        {
          kind: 'atelier',
          tag: 'convergence-suite-widget',
          label: 'Manipule toi-même — les 4 comportements en direct',
          caption:
            'Bascule entre arithmétique et géométrique, puis fais glisser la raison. Passe ' +
            'par q = −1 pile (points en rouge). Tu vois l\'oscillation qui ne tend pas vers ' +
            'l\'infini, à ne pas confondre avec q > 1. Coche ensuite « Afficher une bande ε ' +
            '». Pour une suite convergente, à partir d\'un certain rang N, tous les termes ' +
            'restent dans la bande autour de la limite. C\'est exactement ce que veut dire ' +
            '« converger ». Rétrécis ε : N recule, mais il existe toujours. Pour q = −1, ' +
            'aucune bande étroite ne convient.',
        },
        {
          kind: 'exemple',
          badge: 'converge ou diverge ?',
          formula: R`Pour chaque suite, donne la limite quand $n \to +\infty$. Dis si la suite converge ou diverge : $u_n = 17 - 4n$ ; $v_n = 5\times0{,}2^n$ ; $w_n = (-3)^n$ ; $t_n = 2\times1{,}5^n$.`,
          steps: [
            { tag: 'uₙ : arithmétique de raison −4', text: R`$r = -4 < 0$, donc $\lim u_n = -\infty$ : elle diverge.` },
            { tag: 'vₙ : géométrique de raison 0,2', text: R`$0 < q < 1$, donc $\lim v_n = 0$ : elle converge vers 0.` },
            { tag: 'wₙ : géométrique de raison −3', text: R`$q \leq -1$ : elle oscille et $|w_n|$ grandit sans borne ($-3$ ; $9$ ; $-27$ ; …). Elle n'a pas de limite : elle diverge.` },
            { tag: 'tₙ : géométrique de raison 1,5', text: R`$q > 1$ et $t_1 = 3 > 0$, donc $\lim t_n = +\infty$ : elle diverge.` },
          ],
          result: { tag: 'résultat', text: R`Seule $(v_n)$ converge. Les trois autres divergent, chacune d'une façon différente.` },
        },
        {
          kind: 'application',
          titre: "Pourquoi une population animale ne grandit pas indéfiniment",
          illustrations: [
            {
              kind: 'sequencePlot',
              points: [
                { n: 0, value: 50, label: '50' },
                { n: 1, value: 95, label: '95' },
                { n: 2, value: 170, label: '170' },
                { n: 3, value: 280, label: '280' },
                { n: 4, value: 380, label: '380' },
                { n: 5, value: 440, label: '440' },
                { n: 6, value: 470, label: '470' },
                { n: 7, value: 485, label: '485' },
                { n: 8, value: 492, label: '492' },
              ],
              connector: 'straight',
              referenceLine: { value: 500, label: 'K' },
              trendLabel: { afterIndex: 8, text: 'Pₙ → 500' },
              xAxisLabel: 'année n',
              yAxisLabel: 'effectif de la population',
              caption:
                "La croissance ralentit d'année en année. Le nombre d'animaux se rapproche de la " +
                'capacité limite K = 500 sans jamais vraiment la dépasser. C\'est exactement le ' +
                'comportement d\'une suite convergente de ce point.',
            },
          ],
          text:
            "Une population animale introduite dans un nouveau milieu croît d'abord vite, " +
            'presque comme une suite géométrique. Chaque génération se reproduit librement. ' +
            'Mais les ressources (nourriture, territoire, eau) sont limitées. Au fil du ' +
            "temps, la croissance ralentit. Le nombre d'animaux se stabilise autour " +
            "d'une valeur appelée **capacité limite du milieu**. D'une année sur l'autre, " +
            'la population se comporte alors comme une suite qui **converge** vers ' +
            'cette valeur. Comme les suites de ce point, elle se rapproche sans fin de sa ' +
            "limite, sans forcément jamais l'atteindre. Les écologues (les scientifiques qui " +
            'étudient les milieux naturels) utilisent ce modèle. Ils estiment ainsi combien ' +
            "d'animaux un territoire peut accueillir sur la durée. Ils repèrent aussi quand une " +
            'population dépasse cette limite pendant longtemps.',
          domaines: ['Biologie', 'Écologie'],
        },
        {
          kind: 'historique',
          titre: 'Une vague qui colle au segment sans jamais raccourcir',
          text: R`Trace un segment $[AB]$ de 4 cm. Sur ce segment, dessine deux demi-cercles de diamètre 2 cm, l'un au-dessus, l'autre en dessous : la courbe ondule comme une vague. Sa longueur vaut $2\times\dfrac{\pi\times2}{2} = 2\pi$, environ 6,28 cm. Remplace ensuite chaque demi-cercle par deux demi-cercles deux fois plus petits. Les vagues sont plus nombreuses et plus basses. Pourtant, la longueur vaut encore $4\times\dfrac{\pi\times1}{2} = 2\pi$. À chaque étape, l'aire entre la courbe et le segment est divisée par 2 : elle tend vers 0. La courbe se colle donc au segment. Mais la suite des longueurs est constante : elle converge vers $2\pi$, et non vers 4. Une courbe peut se rapprocher d'un segment sans que sa longueur se rapproche de la sienne. Un escalier ou un zigzag de petits triangles qui se colle à une droite cache le même piège.`,
        },
      ],
    },
    {
      id: 'somme-infinie-geometrique',
      number: 10,
      title: "Somme infinie d'une suite géométrique",
      kicker: 'S∞ = u₁/(1 − q) si |q| < 1, 0,999… = 1, sommes infinies en situation',
      titreCourt: 'Somme infinie',
      partie: 'Limites et problèmes classiques',
      essentiel: [
        R`Somme infinie d'une suite géométrique : $S_\infty = \dfrac{u_1}{1-q}$, seulement si $-1 < q < 1$.`,
        R`Si $|q| \geq 1$, la somme infinie n'existe pas. C'est vrai aussi pour $q = 1$, où la suite converge pourtant.`,
      ],
      enTroisPhrases: [
        R`On additionne une infinité de termes, et le total reste un nombre.`,
        R`Si $|q| < 1$, la somme infinie vaut $S_\infty = \dfrac{u_1}{1-q}$.`,
        R`Vérifie toujours $|q| < 1$ avant d'appliquer la formule.`,
      ],
      origineCartes: ['convergence:1', 'convergence:3', null],
      origineBlocs: ['convergence:11', 'convergence:12', 'convergence:13', 'convergence:14', 'convergence:15', 'convergence:16', 'convergence:17', 'convergence:18', null, 'convergence:26'],
      cartes: [
        { question: 'Somme infinie de $6 + 2 + \\dfrac{2}{3} + \\ldots$ ?', reponse: '$q = \\dfrac{1}{3}$, donc $S_\\infty = \\dfrac{6}{1-\\frac{1}{3}} = 9$.' },
        { question: 'Pourquoi $0{,}999\\ldots = 1$ ?', reponse: 'C\'est une somme infinie avec $u_1 = 0{,}9$ et $q = 0{,}1$ : $S_\\infty = \\dfrac{0{,}9}{1 - 0{,}1} = 1$.' },
        { question: R`Que vaut la somme infinie $8 + 4 + 2 + 1 + \ldots$ ?`, reponse: R`$q = \dfrac{1}{2}$, donc $S_\infty = \dfrac{8}{1-\frac{1}{2}} = 16$.` },
      ],
      blocks: [
        { kind: 'subheading', text: "La somme infinie d'une suite géométrique" },
        {
          kind: 'para',
          text:
            'Que devient $S_n = u_1 \\times \\dfrac{1-q^n}{1-q}$ quand $n$ devient ' +
            'très grand ? Si $|q| < 1$, le tableau du point [[#limite-convergence]] dit que $q^n \\to 0$. Le numérateur ' +
            '$1 - q^n$ tend donc vers 1. La somme se rapproche alors d\'une valeur **finie**. ' +
            'Cette valeur s\'appelle la **somme infinie** : c\'est la somme de tous les termes, ' +
            'sans fin. On additionne une infinité de termes, et pourtant le total reste borné : ' +
            'Achille rattrape bien la tortue (point [[#somme-geometrique]]).',
        },
        {
          kind: 'rappel',
          label: "Somme infinie d'une suite géométrique (|q| < 1)",
          items: [
            '$S_\\infty = \\dfrac{u_1}{1-q}$, seulement si $-1 < q < 1$. Si $|q| \\geq 1$, la ' +
              'somme infinie **n\'existe pas** : les sommes $S_n$ ne se stabilisent pas.',
          ],
        },
        {
          kind: 'exemple',
          badge: 'somme infinie',
          formula:
            'Calcule la somme de tous les termes de la suite géométrique de premier terme ' +
            '$u_1 = 6$ et de raison $q = \\dfrac{1}{3}$ : $6 + 2 + \\dfrac{2}{3} + \\dfrac{2}{9} + \\ldots$',
          steps: [
            { tag: 'vérifier la condition', text: '$|q| = \\dfrac{1}{3} < 1$ : la somme infinie existe' },
            { tag: 'appliquer la formule', text: '$S_\\infty = \\dfrac{6}{1-\\frac{1}{3}} = \\dfrac{6}{\\frac{2}{3}} = 6 \\times \\dfrac{3}{2}$' },
          ],
          result: { tag: 'résultat', text: '$S_\\infty = 9$' },
        },
        {
          kind: 'attention',
          label: 'Attention — q = 1 : la suite converge, sa somme infinie non',
          text:
            'Pour $q = 1$, la suite est constante, donc convergente. Mais $S_n = n \\times u_1$ ' +
            'grandit sans borne (si $u_1 \\neq 0$) : la somme infinie n\'existe pas. La condition ' +
            'est bien $|q| < 1$, sans le cas « égal à 1 ». Vérifie-la toujours avant d\'appliquer ' +
            'la formule.',
        },
        {
          kind: 'exemple',
          badge: '0,999… = 1',
          formula:
            'Écris le nombre $0{,}999\\ldots$ (une infinité de 9) comme la somme infinie d\'une ' +
            'suite géométrique, puis calcule cette somme.',
          steps: [
            { tag: 'découper en termes', text: '$0{,}999\\ldots$ $= 0{,}9 + 0{,}09 + 0{,}009 + \\ldots$ : géométrique, $u_1 = 0{,}9$ et $q = 0{,}1$' },
            { tag: 'vérifier |q| < 1, puis appliquer la formule', text: '$S_\\infty = \\dfrac{0{,}9}{1 - 0{,}1} = \\dfrac{0{,}9}{0{,}9}$' },
          ],
          result: {
            tag: 'résultat',
            text:
              '$0{,}999\\ldots = 1$ : deux écritures du même nombre. De même, ' +
              '$0{,}2727\\ldots = \\dfrac{0{,}27}{1 - 0{,}01} = \\dfrac{27}{99} = \\dfrac{3}{11}$.',
          },
        },
        {
          kind: 'atelier',
          tag: 'somme-infinie-zenon-widget',
          label: 'Manipule toi-même — une infinité de termes, une somme finie',
          caption:
            'Choisis u₁ et q, puis ajoute des termes. Le carré représente S∞ : chaque terme ' +
            'en remplit une part. Ce qui manque est multiplié par q à chaque étape, sans ' +
            'jamais disparaître. Avec q négatif, les sommes font des allers-retours autour ' +
            'de S∞. Avec q ≥ 1, elles ne se stabilisent pas et la somme infinie n\'existe ' +
            'pas. Le préréglage « 0,999… » montre pourquoi 0,999… = 1.',
        },
        {
          kind: 'methode',
          label: 'Méthode — une somme infinie en situation',
          items: [
            'Repère ce qui se répète en se **multipliant**. Nomme $u_n$ (le n-ième terme), calcule ' +
              '$u_1$, puis la raison $q = \\dfrac{u_2}{u_1}$.',
            'Vérifie $|q| < 1$ avant d\'écrire $S_\\infty = \\dfrac{u_1}{1-q}$.',
            'Reviens à la question posée : $S_\\infty$ n\'est souvent qu\'**une partie** de la ' +
              'réponse. Pour $1{,}2333\\ldots = 1{,}2 + (0{,}03 + 0{,}003 + \\ldots)$, ajoute la ' +
              'partie qui ne se répète pas, puis simplifie la fraction. Pour une balle qui ' +
              'rebondit, chaque remontée est suivie d\'une descente de même longueur. Distance ' +
              'totale $= h + 2\\,S_\\infty$ : seule la première chute $h$ compte une fois.',
          ],
        },
        {
          kind: 'exemple',
          badge: 'un carré colorié moitié par moitié',
          formula: R`Un carré a une aire de $16\text{ cm}^2$. On colorie la moitié du carré. Puis on colorie la moitié de ce qui reste blanc, et ainsi de suite, sans fin. Calcule l'aire totale coloriée.`,
          steps: [
            { tag: 'aires coloriées à chaque étape', text: R`$8$ ; $4$ ; $2$ ; $1$ ; … : suite géométrique de premier terme $u_1 = 8$ et de raison $q = \dfrac{1}{2}$` },
            { tag: 'vérifier |q| < 1, puis appliquer la formule', text: R`$S_\infty = \dfrac{8}{1-\frac{1}{2}} = \dfrac{8}{\frac{1}{2}} = 16$` },
          ],
          result: {
            tag: 'résultat',
            text: R`L'aire coloriée vaut $16\text{ cm}^2$ : tout le carré. Après 4 étapes, il ne reste que $1\text{ cm}^2$ de blanc, et ce reste tend vers 0.`,
          },
        },
        {
          kind: 'entrainement',
          title: 'Somme infinie en situation',
          generatorId: '5gen48',
          description: [
            'Nombre dont les décimales se répètent sans fin, à écrire en fraction simplifiée au ' +
              'maximum. Balle qui rebondit sans fin, poursuite d\'Achille et de la tortue découpée ' +
              'en étapes (Zénon), triangles ou hexagones emboîtés. Trouve le premier terme et la ' +
              'raison, vérifie la condition |q| < 1, calcule la somme infinie S∞, puis réponds au ' +
              'problème.',
          ],
          chantier: '5e-4h',
          whereLabel: '5e (4h) → « 48. Somme infinie en situation »',
        },
      ],
    },
    {
      id: 'comparer-degres',
      number: 11,
      title: "Limite d'un quotient de deux polynômes en n",
      kicker: 'uₙ = P(n)/Q(n) : diviser par la plus haute puissance du dénominateur',
      titreCourt: 'Comparer les degrés',
      partie: 'Limites et problèmes classiques',
      essentiel: [
        '$u_n = \\dfrac{P(n)}{Q(n)}$ : divise par la plus haute puissance de n du dénominateur. À degrés égaux, la limite est le rapport des coefficients dominants.',
        R`Si le degré de P est plus petit, la limite vaut 0. S'il est plus grand, la limite vaut $+\infty$ ou $-\infty$.`,
      ],
      enTroisPhrases: [
        R`On cherche la limite d'une fraction de deux polynômes en $n$.`,
        R`On divise en haut et en bas par la plus haute puissance de $n$ du dénominateur.`,
        R`À degrés égaux, la limite est le rapport des coefficients dominants.`,
      ],
      origineCartes: ['convergence:2', null],
      origineBlocs: ['convergence:19', 'convergence:20', 'convergence:21', 'convergence:22', 'convergence:23', 'convergence:25'],
      cartes: [
        { question: '$\\lim_{n\\to+\\infty} \\dfrac{3n-1}{2n+5}$ ?', reponse: '$\\dfrac{3}{2}$ : même degré, rapport des coefficients dominants.' },
        { question: R`$\lim\limits_{n\to+\infty} \dfrac{2n^2+1}{n^3-5}$ ?`, reponse: R`$0$ : le degré du numérateur (2) est plus petit que celui du dénominateur (3).` },
      ],
      utilise: [
        { cible: '5e-4h/limites-asymptotes#operations-limites', poids: 'utile', rappel: 'Trois formes indéterminées : $\\dfrac{0}{0}$, on factorise et on simplifie ; $\\dfrac{\\infty}{\\infty}$, on met en évidence le terme de plus haut degré ; $\\infty-\\infty$, terme dominant ou expression conjuguée s\'il y a des racines.' },
      ],
      blocks: [
        { kind: 'subheading', text: 'Les autres suites — comparer les degrés' },
        {
          kind: 'para',
          text:
            'Prends une suite définie par une fraction de deux polynômes en n, ' +
            '$u_n = \\dfrac{P(n)}{Q(n)}$. Un **polynôme** en n est une somme de puissances de n, ' +
            'chacune multipliée par un nombre. Son **degré** est la plus grande puissance de n qui ' +
            'y apparaît. Divise le numérateur **et** le dénominateur par la plus haute puissance ' +
            'de n **du dénominateur**. Puis compare les degrés de P et de Q.',
        },
        {
          kind: 'methode',
          label: 'Méthode — comparaison des degrés',
          items: [
            'degré(P) < degré(Q) → $\\lim_{n\\to+\\infty} u_n = 0$ (le dénominateur « grandit plus vite »).',
            'degré(P) = degré(Q) → la limite est le **rapport des coefficients dominants**. Le ' +
              'coefficient dominant, c\'est le nombre devant la plus haute puissance de n. Les deux ' +
              'termes de plus haut degré l\'emportent : tout le reste ne compte presque plus.',
            'degré(P) > degré(Q) → $\\lim_{n\\to+\\infty} u_n = \\pm\\infty$ (le signe dépend ' +
              'des coefficients dominants de P et de Q).',
          ],
        },
        {
          kind: 'exemple',
          badge: 'degrés égaux',
          formula: 'Calcule $\\lim_{n\\to+\\infty} u_n$ pour $u_n = \\dfrac{3n-1}{2n+5}$.',
          steps: [
            { tag: 'diviser numérateur ET dénominateur par n (plus haute puissance au dénominateur)', text: '$u_n = \\dfrac{3-\\frac{1}{n}}{2+\\frac{5}{n}}$' },
            { tag: 'quand n→+∞, 1⁄n→0 et 5⁄n→0', text: '$u_n \\to \\dfrac{3-0}{2+0} = \\dfrac{3}{2}$' },
          ],
          result: {
            tag: 'résultat',
            text: '$\\lim_{n\\to+\\infty} u_n = \\dfrac{3}{2} = 1{,}5$ — même degré (1) au numérateur et au dénominateur : la limite est le rapport des coefficients dominants, $\\dfrac{3}{2}$.',
          },
        },
        {
          kind: 'astuce',
          text:
            'Diviser par n\'importe quelle puissance de n (la même en haut et en bas) ne change ' +
            'jamais la valeur de l\'expression. Mais diviser par la **bonne** puissance, celle du ' +
            'dénominateur, fait apparaître des termes en $\\dfrac{1}{n}$. Ces termes ' +
            's\'annulent à la limite, sans calcul en plus.',
        },
        {
          kind: 'entrainement',
          title: 'Convergence et divergence des suites',
          generatorId: '5gen16',
          description: [
            'Classe la limite d\'une suite arithmétique ou géométrique, avec les pièges q=−1 et ' +
              'q<−1. Ou classe la limite d\'une autre suite uₙ = P(n) / Q(n), en comparant les ' +
              'degrés du numérateur et du dénominateur.',
          ],
          chantier: '5e-4h',
          whereLabel: '5e (4h) → « 16. Convergence et divergence des suites »',
        },
      ],
    },
    {
      id: 'problemes-classiques',
      number: 12,
      title: 'Problèmes classiques sur les suites',
      kicker: 'des énigmes historiques qui se résolvent avec les mêmes outils',
      titreCourt: 'Problèmes classiques',
      partie: 'Limites et problèmes classiques',
      essentiel: [
        'Face à un problème « habillé », repère ce qui varie d\'une étape à l\'autre. Une addition donne une suite arithmétique, une multiplication une suite géométrique.',
        'Une suite géométrique de raison supérieure à 1 finit toujours par dépasser une suite arithmétique : l\'échiquier donne $S_{64} = 2^{64} - 1$ grains.',
        'Modéliser : $u_1$ est la valeur de l\'année de rang 1, puis on compte les années sans oublier le « + 1 ».',
      ],
      enTroisPhrases: [
        'On reconnaît une suite cachée dans un problème de la vie réelle.',
        'Si on ajoute à chaque fois, c\'est arithmétique ; si on multiplie, c\'est géométrique.',
        'Pour compter les années, n\'oublie pas le « + 1 ».',
      ],
      cartes: [
        { question: 'Carrés emboîtés : 16 cm² au départ, chaque carré vaut la moitié du précédent. Aire totale ?', reponse: '$S_\\infty = \\dfrac{16}{1-\\frac{1}{2}} = 32$ cm².' },
        { question: 'Combien de grains de blé sur la case n de l\'échiquier ?', reponse: '$u_n = 1\\times2^{n-1}$.' },
        { question: 'Quelle est la règle de la suite de Fibonacci ?', reponse: 'Chaque terme est la somme des deux précédents ; le rapport de deux termes successifs converge vers le nombre d\'or.' },
        { question: 'Si 2025 a le rang 1, quel rang pour l\'année 2031 ?', reponse: '$2031 - 2025 + 1 = 7$, et non 6.' },
      ],
      blocks: [
        { kind: 'video', title: 'Problèmes classiques sur les suites : l\'échiquier, Fibonacci, Rhind…', youtubeId: 'UvIBl9xznRk' },
        {
          kind: 'para',
          text:
            "Les suites arithmétiques et géométriques ne sont pas qu'un exercice scolaire. " +
            "Plusieurs problèmes célèbres, parfois vieux de plusieurs millénaires, se résolvent " +
            'avec les formules déjà vues dans ce chapitre. Voici le plus connu d\'entre eux, ' +
            'résolu en détail, puis un aperçu des autres classiques.',
        },
        {
          kind: 'intuition',
          label: 'Pourquoi ça explose aussi vite ?',
          text:
            'Une suite arithmétique ajoute toujours la même quantité. Elle avance à vitesse ' +
            'constante, comme une voiture à 100 km/h. Une suite géométrique multiplie toujours ' +
            'par la même quantité : elle grandit **sur elle-même**. C\'est comme une boule de ' +
            'neige qui dévale une pente. Plus elle grossit, plus elle ramasse de neige, et plus ' +
            'elle grossit encore. Cet effet boule de neige finit toujours par dépasser n\'importe ' +
            'quelle addition, même énorme.',
        },
        {
          kind: 'exemple',
          badge: "la légende de l'échiquier",
          formula:
            "Une légende raconte qu'un roi veut récompenser l'inventeur du jeu d'échecs. " +
            "L'inventeur demande un grain de blé sur la première case de l'échiquier, deux " +
            'sur la deuxième, quatre sur la troisième. Et ainsi de suite, en doublant à ' +
            "chaque case, jusqu'à la 64ᵉ. Combien de grains de blé cela représente-t-il au total ?",
          steps: [
            { tag: 'reconnaître la suite — géométrique, u1=1, q=2', text: 'Le nombre de grains sur la case n est $u_n = 1\\times2^{n-1}$.' },
            { tag: 'le total est la somme des 64 premiers termes', text: '$S_{64} = u_1 \\times \\dfrac{1-q^{64}}{1-q}$ $= 1 \\times \\dfrac{1-2^{64}}{1-2}$ $= 2^{64}-1$' },
          ],
          result: {
            tag: 'résultat',
            text: '$S_{64} = 2^{64}-1 \\approx 1{,}8446744\\times10^{19}$ grains. À environ 0,05 g le grain, cela fait près de $9{,}2\\times10^{11}$ tonnes. C\'est plus d\'un millier de fois la production mondiale de blé en un an : environ 1 150 fois. Cette production est d\'environ 800 millions de tonnes.',
          },
        },
        {
          kind: 'attention',
          label: "Attention — une croissance géométrique dépasse vite l'intuition",
          text:
            "Le piège de ce problème n'est pas le calcul : c'est l'intuition ! Doubler semble " +
            'sans grand effet, case après case. Mais après seulement 20 cases, tu dépasses déjà le ' +
            'million de grains. Après 64 cases, la quantité dépasse toute réserve de blé ' +
            "imaginable. Une suite géométrique de raison supérieure à 1 grandit toujours plus " +
            "vite qu'une suite arithmétique. C'est vrai même si la raison de la suite " +
            'arithmétique est énorme. C\'est une différence de ' +
            '**nature**, pas seulement de vitesse.',
        },
        {
          kind: 'atelier',
          tag: 'echiquier-widget',
          label: 'Manipule toi-même — la légende de l\'échiquier',
          caption:
            'Avance case par case : la case n contient 2ⁿ⁻¹ grains. C\'est toujours un de plus ' +
            'que toutes les cases précédentes réunies, d\'où le total 2ⁿ − 1. Suis la masse de ' +
            'blé : plus d\'un million de grains dès la 20ᵉ case et une tonne dès la 25ᵉ. Dès la ' +
            '54ᵉ case, c\'est plus que la production mondiale de blé en un an.',
        },
        {
          kind: 'exemple',
          badge: 'les carrés emboîtés',
          formula:
            'Un carré a un côté de 4 cm. En joignant les milieux de ses côtés, on obtient un ' +
            'deuxième carré, dessiné dans le premier. On recommence sans fin avec chaque ' +
            'nouveau carré. Calcule la somme des aires de tous les carrés.',
          steps: [
            { tag: "l'aire est divisée par 2 à chaque étape", text: 'Les 4 triangles des coins, repliés vers le centre, recouvrent exactement le carré intérieur. Il occupe donc la moitié du carré précédent.' },
            { tag: 'suite géométrique — u1 = 16, q = 1⁄2', text: '$u_n = 16\\times\\left(\\dfrac{1}{2}\\right)^{n-1}$ (en cm²), et $|q| = \\dfrac{1}{2} < 1$' },
            { tag: 'somme infinie', text: '$S_\\infty = \\dfrac{16}{1-\\frac{1}{2}} = \\dfrac{16}{\\frac{1}{2}} = 32$' },
          ],
          result: {
            tag: 'résultat',
            text:
              '32 cm² : une infinité de carrés, et pourtant leur aire totale vaut seulement le ' +
              'double de celle du premier.',
          },
        },
        { kind: 'subheading', text: "D'autres grands classiques" },
        {
          kind: 'para',
          text: "Le générateur d'exercices propose sept mises en situation historiques ou géométriques différentes :",
        },
        {
          kind: 'list',
          items: [
            '**Le papyrus de Rhind** — un partage de pains en parts qui forment une suite ' +
              "arithmétique. C'est l'un des plus anciens problèmes de mathématiques connus (Égypte antique).",
            '**La suite de Fibonacci** — chaque terme est la somme des deux précédents. Le ' +
              "rapport entre deux termes successifs converge vers le nombre d'or, environ 1,618.",
            '**Les triangles en zigzag** et **les carrés emboîtés** — des suites géométriques de ' +
              "longueurs ou d'aires. Elles décroissent à chaque étape d'une construction " +
              'géométrique répétée. Leur somme infinie a pourtant une valeur finie.',
            '**Les suites combinées** — une suite arithmétique et une suite géométrique qui ' +
              "partagent certains termes. À démêler avec une équation du second degré.",
            '**Position et vitesse** — une suite décrit la distance parcourue pendant des ' +
              'intervalles de temps égaux. Les vitesses moyennes se calculent avec un terme et une somme.',
          ],
        },
        {
          kind: 'historique',
          titre: 'Le mathématicien qui a importé nos chiffres en Europe',
          text:
            'En 1202, le marchand et mathématicien italien **Leonardo Fibonacci** (Leonardo de ' +
            'Pise) publie le Liber Abaci (« Le livre des calculs »). Ce livre fait connaître ' +
            'en Europe les chiffres indo-arabes (0 à 9) que tu utilises tous les jours. Ils ' +
            'remplacent les chiffres romains, bien plus lourds pour calculer. Dans ce même livre, ' +
            'il pose un problème de reproduction de lapins. Sa solution est exactement la ' +
            "suite qui porte aujourd'hui son nom. Chaque terme y est la somme des deux " +
            "précédents : 1, 1, 2, 3, 5, 8, 13… Fibonacci lui-même n'a jamais dit qu'il " +
            "l'avait inventée. La même suite apparaît des siècles plus tôt dans des textes " +
            "indiens de poésie et de musique. Au 19e siècle, des mathématiciens la remettent " +
            'à l\'honneur sous ce nom. Ils découvrent ses liens avec le nombre d\'or et avec la ' +
            'croissance des plantes.',
          image: {
            src: '/images/historique/fibonacci.jpg',
            alt: 'Portrait imaginé de Leonardo Fibonacci',
            caption:
              'Portrait imaginé de Leonardo Fibonacci, gravure italienne du 19e siècle (aucun ' +
              "portrait contemporain de Fibonacci n'existe).",
          },
        },
        {
          kind: 'atelier',
          tag: 'fibonacci-nombre-d-or-widget',
          label: 'Manipule toi-même — Fibonacci et le nombre d\'or',
          caption:
            'Choisis les deux premiers termes, puis applique la règle uₙ₊₂ = uₙ₊₁ + uₙ. Le ' +
            'rapport de deux termes successifs oscille autour de φ ≈ 1,618 : une fois ' +
            'au-dessus, une fois en dessous. Il s\'en rapproche quels que soient les deux ' +
            'premiers termes, sauf s\'ils sont tous les deux nuls.',
        },
        {
          kind: 'application',
          titre: 'Pourquoi les tournesols comptent en Fibonacci',
          illustrations: [
            {
              kind: 'complexPlane',
              xMin: -5.5,
              xMax: 5.5,
              yMin: -5.5,
              yMax: 5.5,
              points: Array.from({ length: 100 }, (_, n) => {
                const angle = n * 137.50776405003785 * (Math.PI / 180)
                const r = 0.5 * Math.sqrt(n)
                return { x: r * Math.cos(angle), y: r * Math.sin(angle), tone: 'ink' as const }
              }),
              caption:
                "Chaque graine est placée à un angle de 137,5° (l'angle d'or) de plus que la " +
                "précédente. Elle est aussi un peu plus loin du centre. Aucune formule de Fibonacci " +
                "n'est utilisée pour ce dessin. Pourtant, les spirales à 34/55 branches " +
                'apparaissent toutes seules. C\'est cet angle précis, irrationnel, qui les fait ' +
                'apparaître : aucune fraction de tour ne lui est égale.',
            },
          ],
          text:
            "Observe le cœur d'un tournesol : ses graines forment deux familles de " +
            'spirales qui tournent en sens opposés. Compte le nombre de spirales de chaque ' +
            'sens. Tu tombes presque toujours sur deux termes consécutifs de la suite de ' +
            'Fibonacci. Souvent, c\'est 34 et 55, ou 55 et 89 sur les plus grands tournesols. Ce ' +
            "n'est pas un hasard. Chaque nouvelle graine est placée à un angle bien précis par " +
            "rapport à la précédente : l'angle d'or, environ 137,5°. Cet angle est irrationnel : " +
            "aucune fraction de tour ne lui est égale. Ainsi, la plante remplit l'espace " +
            'disponible **sans** jamais superposer deux graines ni laisser de vide. C\'est la ' +
            'solution la plus efficace possible. On retrouve le même ' +
            "motif dans les écailles d'une pomme de pin et les pétales d'une marguerite. On le " +
            "voit aussi dans la façon dont les feuilles sont placées autour d'une tige.",
          domaines: ['Biologie', 'Botanique'],
          image: {
            src: '/images/application/sunflower.jpg',
            alt: 'Cœur de tournesol montrant les spirales de graines',
            caption:
              "Cœur d'un tournesol : les spirales de graines suivent la suite de Fibonacci. " +
              'Photo : Pudelek, CC BY-SA 3.0, via Wikimedia Commons.',
          },
        },
        {
          kind: 'atelier',
          tag: 'angle-d-or-widget',
          label: 'Manipule toi-même — l\'angle d\'or du tournesol',
          caption:
            'Fais varier l\'angle entre deux graines successives. Avec une fraction simple ' +
            'de tour (90°, 120°, 144°), les graines s\'alignent en rayons et laissent des ' +
            'vides. Avec l\'angle d\'or (≈ 137,5°), elles remplissent tout le disque. Coche ' +
            '« Colorer les spirales » : avec 21, 34 ou 55 (des termes de Fibonacci), une ' +
            'famille de spirales apparaît.',
        },
        {
          kind: 'astuce',
          text:
            'Face à un problème « habillé », raconté avec une histoire (historique, géométrique ' +
            "ou concrète), commence toujours de la même façon. Repère ce qui varie d'une étape à " +
            "l'autre. " +
            'Une addition ? C\'est une suite arithmétique. Une multiplication ? C\'est une ' +
            'suite géométrique. Choisis la formule seulement après.',
        },
        {
          kind: 'entrainement',
          title: 'Problèmes classiques sur les suites',
          generatorId: '5gen17',
          description: [
            'Sept mises en situation historiques ou géométriques classiques : échiquier, papyrus ' +
              'de Rhind, Fibonacci, triangles en zigzag, carrés emboîtés, suites combinées, ' +
              'vitesse. Les nombres changent à chaque tirage. À résoudre pas à pas ' +
              'avec les outils de ce chapitre.',
          ],
          chantier: '5e-4h',
          whereLabel: '5e (4h) → « 17. Problèmes classiques sur les suites »',
        },
        { kind: 'subheading', text: 'Modéliser une situation concrète par une suite' },
        {
          kind: 'methode',
          label: 'Méthode — de l\'énoncé à la suite',
          items: [
            '**Nature** : modéliser une situation, c\'est la décrire avec une suite. Chaque année, ' +
              'ajoute-t-on la même quantité (suite arithmétique) ou ' +
              'multiplie-t-on par le même nombre (suite géométrique) ? Un pourcentage de la valeur ' +
              'de l\'année précédente donne une suite géométrique. Un pourcentage d\'une valeur ' +
              '**fixe** (intérêts simples) ajoute toujours le même montant.',
            '**Premier terme** : $u_1$ est la valeur de l\'année de **rang 1** fixée par l\'énoncé. ' +
              'Si l\'énoncé donne la valeur de l\'année d\'avant, applique une fois l\'évolution.',
            '**Raison** : $r$ est la quantité ajoutée (négative si elle est retirée). Une hausse ' +
              'de t % donne $q = 1 + \\dfrac{t}{100}$, une baisse $q = 1 - \\dfrac{t}{100}$.',
            '**Rang d\'une année** : on compte les années à partir de celle de rang 1, sans ' +
              'oublier le « + 1 ». Si 2025 a le rang 1, l\'année 2031 a le rang ' +
              '$n = 2031 - 2025 + 1 = 7$ (et non 6).',
            '**Question** : la valeur d\'une année est un terme $u_n$. Un total sur plusieurs ' +
              'années est une somme $S_N$. La première année où l\'on franchit un seuil (une ' +
              'valeur à dépasser) se trouve avec un tableau de valeurs. Traduis-la ensuite en ' +
              '**année**.',
          ],
        },
        {
          kind: 'entrainement',
          title: 'Modéliser une situation par une suite',
          generatorId: '5gen47',
          description: [
            'Une trentaine de situations concrètes : salaire, abonnés, population, déchets, ' +
              'épargne, valeur d\'une voiture… Elles évoluent chaque année d\'une quantité ou d\'un ' +
              'pourcentage constant. Reconnais la suite. Trouve u₁ et la raison, avec le rang 1 ' +
              'choisi par l\'énoncé. Puis calcule la valeur d\'une année, un total ou ' +
              'la première année où l\'on franchit un seuil.',
          ],
          chantier: '5e-4h',
          whereLabel: '5e (4h) → « 47. Modéliser une situation par une suite »',
        },
        {
          kind: 'entrainement',
          title: 'Détective d\'erreurs : suites',
          generatorId: '5gen49',
          description: [
            'La copie d\'un élève contient une erreur. Elle porte sur la somme d\'une suite ' +
              'arithmétique ou géométrique, un pourcentage, une somme infinie ou la limite de P(n) / Q(n). ' +
              'Trouve la ligne fausse et nomme l\'erreur : n au lieu de n − 1, terme oublié ' +
              'dans le compte, q = t⁄100, |q| ≥ 1, raison inversée… Puis donne le bon résultat.',
          ],
          chantier: '5e-4h',
          whereLabel: '5e (4h) → « 49. Détective d\'erreurs : suites »',
        },
        {
          kind: 'historique',
          titre: 'Le plus vieux problème de suite arithmétique',
          text: R`Le papyrus de Rhind est l'un des plus anciens textes de mathématiques connus. Le scribe Ahmès l'a copié en Égypte, il y a plus de 3 500 ans. Son problème 40 demande de partager 100 pains entre 5 personnes. Les parts doivent former une suite arithmétique. De plus, les trois plus grandes parts réunies valent 7 fois les deux plus petites. Avec nos outils, cela donne $5u_1 + 10r = 100$ et $3u_1 + 9r = 7\,(2u_1 + r)$. On trouve $u_1 = \dfrac{5}{3}$ et $r = \dfrac{55}{6}$. Les parts valent $\dfrac{5}{3}$ ; $\dfrac{65}{6}$ ; $20$ ; $\dfrac{175}{6}$ et $\dfrac{115}{3}$ pains. Ahmès, lui, n'écrit aucune équation. Il essaie d'abord des parts simples, de total 60. Puis il les multiplie toutes par le même nombre pour arriver à 100.`,
        },
      ],
    },
    {
      id: 'comparaison-suites',
      number: 13,
      title: 'Comparaison numérique de deux suites',
      kicker: 'balayage numérique, tableau, rang de bascule',
      titreCourt: 'Rang de bascule',
      partie: 'Comparer et prévoir le long terme',
      essentiel: [
        'Balayage numérique : calcule les deux suites terme après terme et repère le **premier** rang où la condition devient vraie.',
        'Vérifie qu\'elle était fausse au rang précédent. Puis traduis le rang dans l\'unité du contexte : une année, un nombre de mois.',
      ],
      enTroisPhrases: [
        'On compare deux suites pour savoir quand l\'une dépasse l\'autre.',
        'Calcule les deux suites terme après terme et repère le **premier** rang où c\'est vrai.',
        'Vérifie que c\'était faux au rang d\'avant, puis traduis le rang en années ou en mois.',
      ],
      cartes: [
        { question: 'Le rang 13 vérifie $B_n > A_n$ : est-ce forcément le rang de bascule ?', reponse: 'Seulement si la condition est fausse au rang 12 ; sinon, le vrai premier rang est plus petit.' },
        { question: 'Le rang 1 correspond à 2020 et la bascule a lieu au rang 13 : quelle année ?', reponse: '$2020 + 13 - 1 = 2032$.' },
        { question: 'Une suite arithmétique contre une géométrique de raison $q > 1$ : laquelle finit devant ?', reponse: 'La géométrique : une fois la bascule passée, elle n\'est plus jamais rattrapée.' },
      ],
      blocks: [
        { kind: 'video', title: 'Comparer deux suites : balayage numérique et rang de bascule', youtubeId: '058xsl_oNsE' },
        {
          kind: 'para',
          text:
            'Certaines situations comparent deux suites concurrentes : deux populations, deux ' +
            'stocks, deux capitaux. La question posée : à partir de quel rang l\'une ' +
            'dépasse-t-elle l\'autre ? Il n\'existe pas toujours de formule toute faite pour ' +
            'ça. La méthode la plus sûre est un **balayage numérique**. Tu calcules les deux ' +
            'suites terme après terme, jusqu\'à repérer le rang où la condition bascule. Ce rang ' +
            's\'appelle le **rang de bascule**.',
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'curvePlot',
            curves: [],
            xMin: 0.5, xMax: 10.7,
            xTicks: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
            fixedYRange: { min: 0, max: 74 },
            points: [
              { x: 1, y: 3, label: '', tone: 'good' },
              { x: 2, y: 7, label: '', tone: 'good' },
              { x: 3, y: 11, label: '', tone: 'good' },
              { x: 4, y: 15, label: '', tone: 'good' },
              { x: 5, y: 19, label: '', tone: 'good' },
              { x: 6, y: 23, label: '', tone: 'good' },
              { x: 7, y: 27, label: '', tone: 'good' },
              { x: 8, y: 31, label: '', tone: 'good' },
              { x: 9, y: 35, label: '', tone: 'good' },
              { x: 10, y: 39, label: 'u_n (r=4)', tone: 'good', labelPos: 'below' },
              { x: 1, y: 1, label: '', tone: 'accent' },
              { x: 2, y: 1.6, label: '', tone: 'accent' },
              { x: 3, y: 2.56, label: '', tone: 'accent' },
              { x: 4, y: 4.096, label: '', tone: 'accent' },
              { x: 5, y: 6.554, label: '', tone: 'accent' },
              { x: 6, y: 10.486, label: '', tone: 'accent' },
              { x: 7, y: 16.777, label: '', tone: 'accent' },
              { x: 8, y: 26.844, label: '', tone: 'accent' },
              { x: 9, y: 42.95, label: '', tone: 'accent' },
              { x: 10, y: 68.719, label: 'v_n (q=1,6)', tone: 'accent', labelPos: 'left' },
            ],
            xAxisLabel: 'n',
            yAxisLabel: '',
            caption:
              '$u_n = 3+(n-1)\\times 4$ (points, croissance linéaire) contre ' +
              '$v_n = 1\\times 1{,}6^{n-1}$ (points en couleur, croissance exponentielle) — rang de ' +
              'bascule 9 : $u_8 = 31 > v_8 \\approx 26{,}8$, mais $u_9 = 35 < v_9 \\approx 43{,}0$. ' +
              'Malgré un départ beaucoup plus lent, $(v_n)$ ne sera plus jamais rattrapée.',
          },
        },
        {
          kind: 'methode',
          label: 'Méthode — trouver le rang de bascule',
          items: [
            'Écris les deux formules générales (une pour chaque suite).',
            'Calcule les deux suites terme après terme. Fais-le à la main pour un petit tableau, ' +
              'ou repère le motif si le rang cherché est grand.',
            'Repère le **premier** rang n où la condition devient vraie. Vérifie qu\'elle était ' +
              'bien fausse au rang précédent (n−1). Ainsi, tu es sûr de ne pas avoir manqué le ' +
              'vrai rang de bascule.',
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Exemple résolu — deux villes, deux croissances',
          blocks: [
            {
              kind: 'para',
              text:
                'En 2020, la ville A compte 50 000 habitants. Elle croît de 2 000 habitants par ' +
                'an (croissance arithmétique). La même année, la ville B compte 30 000 ' +
                'habitants. Elle croît de 8 % par an (croissance géométrique). À partir de ' +
                'quelle année la population de B dépasse-t-elle celle de A ?',
            },
            {
              kind: 'para',
              text:
                "**Les deux formules** (n=1 correspond à 2020) : $A_n = 50000 + (n-1)\\times2000$ " +
                'et $B_n = 30000\\times1{,}08^{n-1}$.',
            },
            {
              kind: 'featureTable',
              headers: ['n', 'année', 'Aₙ', 'Bₙ', 'B>A ?'],
              rows: [
                ['12', '2031', '72 000', '69 949', 'non'],
                ['**13**', '**2032**', '**74 000**', '**75 545**', '**oui — bascule ici**'],
                ['14', '2033', '76 000', '81 589', 'oui'],
              ],
            },
            {
              kind: 'para',
              text:
                'Conclusion : n = 13 est le premier rang où $B_n > A_n$ (75 545 > 74 000). Au ' +
                'rang 12, ce n\'était pas encore le cas (69 949 < 72 000). La ville B dépasse ' +
                'donc la ville A **à partir de 2032**.',
            },
            {
              kind: 'illustration',
              illustration: {
                kind: 'curvePlot',
                curves: [],
                xMin: 0.5, xMax: 16.5,
                xTicks: [1, 4, 7, 10, 13, 16],
                xTickLabels: { 1: '2020', 4: '2023', 7: '2026', 10: '2029', 13: '2032', 16: '2035' },
                fixedYRange: { min: 25000, max: 100000 },
                points: [
                  { x: 1, y: 50000, label: '', tone: 'good' },
                  { x: 4, y: 56000, label: '', tone: 'good' },
                  { x: 7, y: 62000, label: '', tone: 'good' },
                  { x: 10, y: 68000, label: '', tone: 'good' },
                  { x: 13, y: 74000, label: 'A_n (+2000/an)', tone: 'good', labelPos: 'above' },
                  { x: 16, y: 80000, label: '', tone: 'good' },
                  { x: 1, y: 30000, label: '', tone: 'accent' },
                  { x: 4, y: 37791, label: '', tone: 'accent' },
                  { x: 7, y: 47606, label: '', tone: 'accent' },
                  { x: 10, y: 59973, label: 'B_n (+8%/an)', tone: 'accent', labelPos: 'above' },
                  { x: 13, y: 75545, label: '', tone: 'accent' },
                  { x: 16, y: 95165, label: '', tone: 'accent' },
                ],
                xAxisLabel: 'année',
                yAxisLabel: 'habitants',
                caption:
                  'population de 2020 à 2035 : A croît de façon arithmétique, B de façon ' +
                  'géométrique — et B dépasse A en 2032',
              },
            },
          ],
        },
        {
          kind: 'attention',
          label: 'Attention — deux pièges fréquents',
          text:
            '**Le cran de bascule** : tu donnes un rang n qui vérifie bien la condition. Mais ' +
            'tu n\'as pas vérifié que n−1 ne la vérifie pas déjà. Le vrai premier rang pourrait ' +
            'être plus petit ! **La traduction en unité du contexte** : une fois n trouvé, ' +
            'regarde ce que l\'énoncé demande. C\'est presque toujours une **année**, un ' +
            '**nombre de mois**, ou une autre grandeur concrète. Ce n\'est jamais seulement le ' +
            'rang n, qui ne sert qu\'au calcul.',
        },
        {
          kind: 'atelier',
          tag: 'comparaison-suites-widget',
          label: 'Manipule toi-même — trouve le rang de bascule',
          caption:
            'Choisis un préréglage : deux villes, intérêts simples contre composés, ou pas ' +
            'de bascule. Règle ensuite les deux suites. Le tableau de balayage surligne le ' +
            'premier rang où B dépasse A. Il montre aussi qu\'au rang précédent, ce n\'était pas ' +
            'encore le cas : c\'est la vérification demandée dans l\'Attention. Coche « Je parie ' +
            'd\'abord » pour proposer une année avant de voir la réponse.',
        },
        {
          kind: 'entrainement',
          title: 'Comparaison numérique de deux suites',
          generatorId: '5gen18',
          description: [
            'Calcule les valeurs de deux suites concurrentes (villes, stocks, comptes ' +
              "d'épargne) sur une plage de rangs. Repère toi-même le premier rang où l'une " +
              "dépasse l'autre, en vérifiant le rang précédent. Puis traduis ce rang dans " +
              "l'unité du contexte (année, « au cours du combientième mois »).",
          ],
          chantier: '5e-4h',
          whereLabel: '5e (4h) → « 18. Comparaison numérique de deux suites »',
        },
        {
          kind: 'historique',
          titre: 'Malthus et la course entre deux suites',
          text: R`En 1798, l'économiste anglais Thomas Malthus publie un essai devenu célèbre. Selon lui, la population, sans obstacle, double tous les 25 ans : elle suit une suite géométrique. La nourriture, elle, n'augmente que d'une même quantité tous les 25 ans : une suite arithmétique. Avec ses nombres, $1$ ; $2$ ; $4$ ; $8$ ; … contre $1$ ; $2$ ; $3$ ; $4$ ; …, la population passe devant dès le troisième rang. Malthus en conclut que la population finira par manquer de nourriture. L'histoire lui a donné tort : les progrès de l'agriculture ont nourri bien plus de monde que prévu. Mais son raisonnement est bien celui du rang de bascule.`,
        },
      ],
    },
    {
      id: 'recurrente-affine',
      number: 14,
      title: 'Suite récurrente affine et régime permanent',
      kicker: 'uₙ₊₁ = a·uₙ + b — ni arithmétique, ni géométrique',
      titreCourt: 'Récurrente affine',
      partie: 'Comparer et prévoir le long terme',
      essentiel: [
        'Suite récurrente affine : $u_{n+1} = a\\times u_n + b$, avec $a \\neq 1$ et $b \\neq 0$.',
        'Si $|a| < 1$, elle converge vers le régime permanent $L = \\dfrac{b}{1-a}$, point fixe de la récurrence. Si $|a| \\geq 1$, il n\'existe pas : vérifie toujours $|a| < 1$ d\'abord.',
        'La suite des écarts $v_n = u_n - L$ est géométrique de raison a : $u_n = L + (u_1 - L)\\times a^{n-1}$.',
      ],
      enTroisPhrases: [
        'Dans une suite récurrente affine, chaque terme vient du précédent : $u_{n+1} = a\\times u_n + b$.',
        'Si $|a| < 1$, elle tend vers le régime permanent $L = \\dfrac{b}{1-a}$.',
        'Vérifie d\'abord $|a| < 1$ : sinon, il n\'y a pas de régime permanent.',
      ],
      cartes: [
        { question: '$u_{n+1} = 0{,}7\\times u_n + 3$ : régime permanent ?', reponse: '$|a| = 0{,}7 < 1$, donc $L = \\dfrac{3}{1-0{,}7} = 10$.' },
        { question: 'Même suite, avec $u_1 = 1$ : formule explicite ?', reponse: '$u_n = 10 - 9\\times0{,}7^{n-1}$.' },
        { question: '$u_{n+1} = 1{,}005\\times u_n - 300$ : le point fixe $60\\,000$ est-il une limite ?', reponse: 'Non : $|a| \\geq 1$, la suite diverge si $u_1 \\neq L$ ; L n\'est qu\'un **seuil**.' },
        { question: 'Pourquoi la suite des écarts $v_n = u_n - L$ est-elle géométrique ?', reponse: 'Avec $b = L - aL$ : $v_{n+1} = a\\times u_n + b - L = a\\times v_n$.' },
      ],
      blocks: [
        { kind: 'video', title: 'Suite récurrente affine uₙ₊₁ = a·uₙ + b et régime permanent L = b / (1 − a)', youtubeId: '7ATLT1PpzIE' },
        {
          kind: 'para',
          text:
            'Une suite peut être définie par une récurrence de la forme $u_{n+1} = a\\times u_n + ' +
            'b$. On demande $a \\neq 1$ : sinon, elle serait arithmétique de raison b. On demande ' +
            'aussi $b \\neq 0$ : sinon, elle serait géométrique de raison a. C\'est une **suite ' +
            'récurrente affine** : une famille à part entière. Tu la rencontres quand une ' +
            'grandeur perd ou gagne une partie d\'elle-même à chaque étape. En plus, elle reçoit ' +
            '(ou perd) une quantité fixe. Par exemple : une dose de médicament en partie ' +
            'éliminée puis renouvelée, ou un capital taxé puis complété. Ou encore une pollution ' +
            'en partie filtrée puis émise à nouveau.',
        },
        {
          kind: 'intuition',
          label: 'Le même mot, pour une suite différente',
          text:
            'Tu as déjà vu le mot **converger** au point [[#limite-convergence]] : se rapprocher sans fin d\'une ' +
            'valeur. Le **régime permanent**, c\'est exactement cette valeur limite. Mais ici, ' +
            'la suite ne dépend plus de n directement : elle dépend de son propre terme ' +
            'précédent. L\'idée reste la même. À force de répéter la même opération, les ' +
            'termes se rapprochent d\'un point d\'équilibre. C\'est comme un thermostat qui garde ' +
            'une pièce à température constante.',
        },
        {
          kind: 'rappel',
          label: 'Régime permanent — la valeur vers laquelle la suite se stabilise',
          items: [
            'Si $|a| < 1$, la suite converge vers une valeur limite $L$, appelée **régime ' +
              'permanent**. C\'est le **point fixe** de la récurrence ($L = a\\times L+b$) : la ' +
              'valeur qui ne bouge pas quand on applique la récurrence. Donc $L = ' +
              '\\dfrac{b}{1-a}$. Si $|a| \\geq 1$, ce régime permanent **n\'existe pas** : la ' +
              'suite diverge.',
            'Cas particulier : si $u_1 = L$, tous les termes valent $L$. La suite est alors ' +
              '**constante**, quel que soit $a$. Elle est même à la fois arithmétique de raison 0 ' +
              'et géométrique de raison 1. Les conclusions ci-dessus supposent donc toujours $u_1 \\neq L$.',
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — pourquoi L = b / (1 − a)',
          blocks: [
            {
              kind: 'para',
              text:
                '**1.** Suppose que la suite converge vers une limite $L$. C\'est ce que ' +
                'garantit $|a| < 1$ (démontré juste après). $(u_{n+1})$ est la même suite que ' +
                '$(u_n)$, juste décalée d\'un rang : elle a donc **la même limite**. ' +
                '$u_n \\to L$ et $u_{n+1} \\to L$ aussi.',
            },
            {
              kind: 'para',
              text:
                '**2.** Passe à la limite dans la relation de récurrence $u_{n+1} = a\\times ' +
                'u_n+b$, valable pour tout n. Chaque côté de l\'égalité tend vers sa propre limite. ' +
                'Donc $L = a\\times L + b$ : L est un **point fixe** de la récurrence.',
            },
            {
              kind: 'para',
              text:
                '**3.** Isole $L$ : $L - aL = b$, soit $L(1-a) = b$. Comme $a \\neq 1$ (par ' +
                'définition d\'une suite récurrente affine), tu peux diviser par $1-a$.',
            },
            {
              kind: 'para',
              text:
                '**Conclusion.** $L = \\dfrac{b}{1-a}$. Cette valeur est la **seule valeur ' +
                'possible** pour la limite. C\'est la condition $|a| < 1$ qui garantit que la ' +
                'suite converge vraiment vers elle. Tu le démontres plus bas, avec la suite ' +
                'des écarts $v_n = u_n - L$.',
            },
          ],
        },
        {
          kind: 'exemple',
          badge: 'dilution répétée',
          formula:
            'Un aquarium contient un produit. Sa concentration (la quantité de produit par ' +
            'litre, en mg/L) suit la récurrence $u_{n+1} = 0{,}7\\times u_n + 3$. Chaque semaine, ' +
            '30 % du produit est filtré. Puis 3 mg/L sont remis par un apport extérieur constant. ' +
            'Avec $u_1 = 1$. ' +
            'Vers quelle concentration la situation se stabilise-t-elle à long terme ?',
          steps: [{ tag: '|a| = 0,7 < 1 — le régime permanent existe', text: '$L = \\dfrac{b}{1-a} = \\dfrac{3}{1-0{,}7} = \\dfrac{3}{0{,}3}$' }],
          result: {
            tag: 'résultat',
            text:
              'L = 10 mg/L. Comme $0 < a < 1$, la suite se rapproche sans fin de 10 mg/L. ' +
              'Elle ne l\'atteint jamais (dès que $u_1 \\neq 10$). Elle monte par en dessous si ' +
              'elle part sous 10, et descend par au-dessus si elle part au-dessus. Ici, en ' +
              'partant de 1, elle y monte par en dessous.',
          },
          illustration: {
            kind: 'sequencePlot',
            points: [
              { n: 1, value: 1, label: '1' },
              { n: 2, value: 3.7, label: '3,7' },
              { n: 3, value: 5.59, label: '5,59' },
              { n: 4, value: 6.913, label: '6,91' },
              { n: 5, value: 7.839, label: '7,84' },
              { n: 6, value: 8.487, label: '8,49' },
              { n: 7, value: 8.941, label: '8,94' },
              { n: 8, value: 9.259, label: '9,26' },
              { n: 9, value: 9.481, label: '9,48' },
            ],
            connector: 'smooth',
            referenceLine: { value: 10, label: 'L=10' },
            xAxisLabel: 'n',
            yAxisLabel: 'u_n',
            caption: '$u_{n+1} = 0{,}7\\times u_n + 3$, $u_1=1$ — les termes se rapprochent du régime permanent $L=10$ sans jamais l\'atteindre',
          },
        },
        {
          kind: 'attention',
          label: 'Attention — toujours vérifier |a| < 1 avant de calculer L',
          text:
            'Calculer $L = \\dfrac{b}{1-a}$ sans vérifier d\'abord que $|a| < 1$ est une erreur ' +
            'fréquente ! Si $|a| \\geq 1$, la formule donne quand même un nombre. Mais ce ' +
            'nombre n\'est **pas** une limite. La suite diverge, et son régime permanent ' +
            'n\'existe pas, peu importe la valeur calculée.',
        },
        {
          kind: 'atelier',
          tag: 'suite-recurrente-affine-widget',
          label: 'Manipule toi-même — le piège de L en direct',
          caption:
            'Fais glisser a au-delà de 1 (ou en dessous de −1). La formule donne toujours ' +
            'un nombre L, mais la ligne passe en rouge et les termes ne s\'en rapprochent ' +
            'plus. Pour a = −1, la suite oscille entre deux valeurs sans s\'éloigner ni se ' +
            'rapprocher. Passe à l\'onglet « Toile d\'araignée ». Le point fixe est ' +
            'l\'intersection des droites y = a·x + b et y = x. Le chemin de la récurrence ' +
            'forme un escalier (0 < a < 1) ou une spirale (−1 < a < 0) qui s\'en approche. ' +
            'Sous le graphique, les écarts vₙ = uₙ − L sont multipliés par a à chaque ' +
            'étape.',
        },
        {
          kind: 'astuce',
          text:
            'Pour les premiers termes après $u_1$, applique la récurrence pas à pas : ' +
            '$u_2 = a\\times u_1+b$, puis $u_3 = a\\times u_2+b$, et ainsi de suite. Pour un ' +
            'terme lointain ($u_{50}$, par exemple), utilise plutôt la formule explicite ' +
            'établie ci-dessous.',
        },
        { kind: 'subheading', text: 'Une formule explicite grâce à la suite des écarts' },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — la suite des écarts vₙ = uₙ − L est géométrique',
          blocks: [
            {
              kind: 'para',
              text:
                '**1.** Pose $v_n = u_n - L$ : c\'est l\'écart entre le terme $u_n$ et le régime ' +
                'permanent $L$. Comme $L = a\\times L + b$, tu peux remplacer $b$ par $L - aL$ : ' +
                '$v_{n+1} = u_{n+1} - L$ $= a\\times u_n + L - aL - L$ $= a\\times(u_n - L)$ $= a\\times v_n$.',
            },
            {
              kind: 'para',
              text:
                '**2.** La suite $(v_n)$ est donc **géométrique** de raison $a$ et de premier ' +
                'terme $v_1 = u_1 - L$ : $v_n = (u_1 - L)\\times a^{n-1}$.',
            },
            {
              kind: 'para',
              text:
                '**3.** Reviens à $u_n = L + v_n$ : $u_n = L + (u_1 - L)\\times a^{n-1}$. C\'est ' +
                'une **formule explicite** : elle donne n\'importe quel terme sans calculer tous ' +
                'les précédents.',
            },
            {
              kind: 'para',
              text:
                '**Conclusion.** Si $|a| < 1$, $a^{n-1} \\to 0$ (point [[#limite-convergence]]), donc $v_n \\to 0$ et ' +
                '$u_n \\to L$ : la convergence est **démontrée**. Si $|a| > 1$ (et $u_1 \\neq L$), ' +
                '$|v_n|$ grandit sans borne : la suite diverge. Si $a = -1$, l\'écart change de ' +
                'signe à chaque étape sans rétrécir. La suite oscille alors entre $u_1$ et $2L - u_1$.',
            },
          ],
        },
        {
          kind: 'exemple',
          badge: "formule explicite de l'aquarium",
          formula:
            'Reprends l\'aquarium : $u_{n+1} = 0{,}7\\times u_n + 3$, $u_1 = 1$, de régime ' +
            'permanent $L = 10$. Écris $u_n$ en fonction de $n$, puis calcule $u_{10}$.',
          steps: [
            { tag: 'premier écart', text: '$v_1 = u_1 - L = 1 - 10 = -9$, donc $v_n = -9\\times0{,}7^{n-1}$' },
            { tag: 'formule explicite', text: '$u_n = 10 - 9\\times0{,}7^{n-1}$' },
            { tag: 'terme de rang 10', text: '$u_{10} = 10 - 9\\times0{,}7^{9} \\approx 10 - 0{,}363$' },
          ],
          result: {
            tag: 'résultat',
            text:
              '$u_{10} \\approx 9{,}64$ mg/L. Chaque semaine, l\'écart au régime permanent est ' +
              'multiplié par 0,7 : il perd 30 % de sa valeur.',
          },
        },
        {
          kind: 'application',
          titre: "Calculer combien il te reste à rembourser sur un emprunt",
          illustrations: [
            {
              kind: 'sequencePlot',
              points: [
                { n: 1, value: 10000, label: '10 000' },
                { n: 7, value: 8481, label: '8 481' },
                { n: 13, value: 6916, label: '6 916' },
                { n: 19, value: 5304, label: '5 304' },
                { n: 25, value: 3642, label: '3 642' },
                { n: 31, value: 1930, label: '1 930' },
                { n: 37, value: 166, label: '166' },
              ],
              connector: 'straight',
              xAxisLabel: 'mois n',
              yAxisLabel: 'capital restant dû (€)',
              caption:
                "Emprunt de 10 000 € à 0,5 % d'intérêt mensuel, remboursé par mensualités de " +
                '300 € : $u_{n+1}=1{,}005\\times u_n - 300$, avec $u_1 = 10\\,000$ (un point tous les 6 mois). ' +
                'Le capital diminue de plus en plus vite. Il reste 166 € au début du 37e mois. Une ' +
                'dernière mensualité plus petite les rembourse : c\'est la fin du prêt.',
            },
          ],
          text:
            'Un emprunt remboursé par mensualités fixes suit exactement une suite récurrente ' +
            "affine. Une mensualité, c'est la somme payée chaque mois. Chaque mois, la banque " +
            "calcule d'abord les intérêts sur le capital restant dû : la somme qu'il " +
            'reste à rembourser. Cela revient à multiplier par un nombre $a$ un peu plus grand ' +
            'que 1. Puis elle soustrait la mensualité payée : c\'est une quantité fixe $b$, ' +
            'négative ici puisqu\'elle réduit la dette. On a donc $u_{n+1} = a\\times u_n + b$. ' +
            'Ici, $u_n$ est le capital restant dû au début du n-ième mois ($u_1$ = montant ' +
            'emprunté). Tant que la mensualité est plus grande que les intérêts du mois, cette ' +
            'suite décroît. Elle finit par atteindre 0 : c\'est la date de fin du prêt. Les ' +
            'banques font ce calcul, mois après mois. Elles établissent ainsi le tableau ' +
            "d'amortissement (le plan des remboursements) remis à chaque emprunteur.",
          domaines: ['Finance', 'Économie'],
        },
        {
          kind: 'exemple',
          badge: "le seuil de l'emprunt",
          formula:
            'Pour l\'emprunt ci-dessus, $u_{n+1} = 1{,}005\\times u_n - 300$. Calcule le point ' +
            'fixe $L$ de la récurrence. Que se passe-t-il si on emprunte exactement $L$ euros ? ' +
            'Moins ? Plus ?',
          steps: [
            { tag: 'point fixe', text: '$L = \\dfrac{b}{1-a} = \\dfrac{-300}{1-1{,}005}$ $= \\dfrac{-300}{-0{,}005}$ $= 60\\,000$' },
            { tag: 'a = 1,005 > 1 : L n\'est pas une limite', text: "$v_n = u_n - 60\\,000$ $= (u_1 - 60\\,000)\\times1{,}005^{n-1}$ : l'écart à 60 000 € grandit de 0,5 % chaque mois" },
          ],
          result: {
            tag: 'résultat',
            text:
              'À 60 000 € pile, les intérêts du mois (300 €) prennent toute la mensualité : la ' +
              'dette reste bloquée (suite constante). En dessous (10 000 €), la dette baisse de ' +
              'plus en plus vite, jusqu\'à 0. Au-dessus, elle grossit sans fin : ce prêt ne ' +
              'serait jamais remboursé. Ici, $L$ n\'est pas une limite, mais un **seuil** : une ' +
              'valeur qui sépare deux comportements.',
          },
        },
        {
          kind: 'entrainement',
          title: 'Suite récurrente affine et régime permanent',
          generatorId: '5gen19',
          description: [
            'Pose la récurrence uₙ₊₁ = a·uₙ + b à partir d\'un contexte de dosage, de dilution ' +
              'ou de croissance (population, abonnés, dette). Détermine si le régime permanent ' +
              'existe et calcule-le. Puis calcule les termes suivants pas à pas.',
          ],
          chantier: '5e-4h',
          whereLabel: '5e (4h) → « 19. Suite récurrente affine et régime permanent »',
        },
      ],
    },
  ],

  formulaire: {
    groups: [
      {
        title: 'Suite arithmétique',
        formulas: [
          { text: '$u_n = u_1 + (n-1)r$' },
          { text: '$u_n = u_p + (n-p)r$', condition: 'relation entre deux termes — pour isoler x ou le rang n' },
          { text: '$S_n = \\dfrac{n(u_1+u_n)}{2}$' },
          { text: '$u_p + \\ldots + u_n = (n-p+1)\\times\\dfrac{u_p+u_n}{2}$', condition: 'somme qui ne commence pas à $u_1$ : $n-p+1$ termes' },
          { text: '$u_n = \\dfrac{u_{n-1}+u_{n+1}}{2}$', condition: 'moyenne arithmétique — pour $n \\ge 2$' },
        ],
      },
      {
        title: 'Suite géométrique',
        formulas: [
          { text: '$u_n = u_1 \\times q^{n-1}$' },
          { text: '$q = 1 + \\dfrac{t}{100}$', condition: 'hausse de t % — baisse de t % : $q = 1 - \\dfrac{t}{100}$' },
          { text: '$u_n = u_p \\times q^{n-p}$', condition: 'relation entre deux termes — rang n : réduire à la même base' },
          { text: '$S_n = u_1 \\times \\dfrac{1-q^n}{1-q}$', condition: '$q \\neq 1$' },
          { text: '$S_\\infty = \\dfrac{u_1}{1-q}$', condition: 'somme infinie — seulement si $|q|<1$' },
          { text: '$u_n = \\sqrt{u_{n-1} \\times u_{n+1}}$', condition: 'moyenne géométrique — termes positifs, pour $n \\ge 2$ ; en général $u_n^2 = u_{n-1} \\times u_{n+1}$' },
        ],
      },
      {
        title: 'Limites (arithmétique et géométrique)',
        formulas: [
          { text: '$r>0 \\Rightarrow \\lim u_n = +\\infty$', condition: '$r<0$ donne $-\\infty$, $r=0$ donne $u_1$' },
          { text: '$|q|<1 \\Rightarrow \\lim u_n = 0$' },
          { text: '$q=1 \\Rightarrow \\lim u_n = u_1$', condition: 'suite constante' },
          { text: '$q>1 \\Rightarrow \\lim u_n = \\pm\\infty$', condition: 'signe de $u_1$' },
          { text: "$q = -1$ — la limite n'existe pas", condition: 'oscille entre $u_1$ et $-u_1$ : bornée, divergente' },
          { text: "$q < -1$ — la limite n'existe pas", condition: 'oscille et $|u_n|$ grandit sans borne : ni $+\\infty$, ni $-\\infty$' },
        ],
      },
      {
        title: 'Suite quelconque P(n) / Q(n)',
        formulas: [
          { text: 'degré(P) < degré(Q) $\\Rightarrow \\lim u_n = 0$' },
          { text: 'degré(P) = degré(Q) → limite = rapport des coefficients dominants' },
          { text: 'degré(P) > degré(Q) $\\Rightarrow \\lim u_n = \\pm\\infty$' },
        ],
      },
      {
        title: 'Suite récurrente affine',
        formulas: [
          { text: '$u_{n+1} = a \\times u_n + b$' },
          { text: '$L = \\dfrac{b}{1-a}$', condition: 'régime permanent — seulement si $|a|<1$ (si $u_1 = L$, suite constante)' },
          { text: '$u_n = L + (u_1 - L)\\times a^{n-1}$', condition: 'formule explicite — $v_n = u_n - L$ est géométrique de raison $a$' },
        ],
      },
    ],
  },

  recap: {
    items: [
      R`**Suite numérique** — une liste ordonnée de réels $u_1$, $u_2$, …, $u_n$. Formule explicite : $u_n$ en fonction de $n$. ` +
        R`Récurrence : un terme à partir du précédent, avec un terme de départ. $u_{n+1}$ n'est pas $u_n + 1$.`,
      '**Suite arithmétique** — $u_n = u_1 + (n-1)r$. Croissante si $r>0$, décroissante si $r<0$. ' +
        'Somme $S_n = \\dfrac{n(u_1+u_n)}{2}$ (de $u_p$ à $u_n$ : $n-p+1$ termes). Inconnue $x$ ou ' +
        'rang $n$ : relie deux termes par $u_n = u_p + (n-p)r$, puis résous l\'équation du premier ' +
        'degré.',
      '**Suite géométrique** — $u_n = u_1\\times q^{n-1}$ ; une évolution de $t\\,\\%$ donne $q = 1 ' +
        '\\pm \\dfrac{t}{100}$. Somme $S_n = u_1\\,\\dfrac{1-q^n}{1-q}$. Retrouver $q$ depuis $q^k=a$ ? ' +
        'Vérifie la parité de $k$ (0, 1 ou 2 solutions). Rang $n$ : réduis à la même base. Somme ' +
        'infinie $S_\\infty = \\dfrac{u_1}{1-q}$, seulement si $|q|<1$.',
      '**Convergence** — arithmétique : $\\pm\\infty$ selon le signe de $r$ (jamais convergente, sauf ' +
        '$r=0$). Géométrique : $0$ si $|q|<1$, $u_1$ si $q=1$, $\\pm\\infty$ si $q>1$, pas de limite si ' +
        '$q\\leq-1$. Suite $\\dfrac{P(n)}{Q(n)}$ : compare les degrés de $P$ et $Q$.',
      '**Problèmes classiques** — reconnais d\'abord la nature de la suite (raison additive ' +
        'ou multiplicative), avant de choisir la formule.',
      '**Comparaison de deux suites** — balayage numérique jusqu\'au rang de bascule. ' +
        'Vérifie que la condition est bien fausse au rang précédent. Traduis toujours le ' +
        'rang trouvé dans l\'unité du contexte.',
      '**Suite récurrente affine** — $u_{n+1}=a\\times u_n+b$. Régime permanent $L=\\dfrac{b}{1-a}$, ' +
        'seulement si $|a|<1$. Sinon, la suite diverge et $L$ n\'est pas une limite (sauf si $u_1 = L$ ' +
        ': la suite est alors constante). Formule explicite : $u_n = L + (u_1-L)\\times a^{n-1}$.',
    ],
    checklist: {
      label: 'Astuce — avant de rendre ta copie',
      items: [
        'Ai-je bien utilisé $(n-1)$, et non $n$, dans la formule générale — aussi bien pour une ' +
          'suite arithmétique que géométrique ?',
        'Pour une raison géométrique retrouvée par une racine d\'exposant pair : ai-je considéré les deux solutions possibles, ou vérifié qu\'aucune n\'existe ?',
        'Pour une somme de $u_p$ à $u_n$ : ai-je compté $n - p + 1$ termes, et non $n - p$ ?',
        'Pour un pourcentage : ai-je traduit $+t\\,\\%$ en $q = 1 + \\dfrac{t}{100}$ (et $-t\\,\\%$ en ' +
          '$q = 1 - \\dfrac{t}{100}$) ? Ai-je multiplié les coefficients successifs au lieu ' +
          'd\'additionner les pourcentages ?',
        'Pour une limite géométrique : ai-je bien distingué $q=-1$ et $q<-1$ ? Dans le premier ' +
          'cas, la suite est bornée, oscille et n\'a pas de limite. Dans le second, elle oscille, ' +
          '$|u_n|$ grandit sans borne, et elle n\'a pas de limite non plus.',
        'Pour un régime permanent : ai-je vérifié $|a|<1$ avant de calculer $L$, et pas seulement après ?',
      ],
    },
    forward:
      'Les limites de fonctions ([[5e-4h/limites-asymptotes]]) prolongent cette idée de convergence. Ici, ' +
      'c\'est un rang entier $n$ qui tend vers l\'infini. Pour une fonction, c\'est une variable réelle $x$ ' +
      'qui tend vers l\'infini, ou vers une valeur précise.',
    entrainement: {
      kind: 'entrainement',
      title: 'Quiz vrai ou faux — tout le chapitre',
      generatorId: '5gen41',
      description: [
        'Affirmations sur les suites arithmétiques et géométriques, la convergence, les ' +
          'problèmes classiques, la comparaison de deux suites et les suites ' +
          'récurrentes affines. Il y a aussi un thème sur tout le chapitre. Choisis un ' +
          'thème, réponds vrai ou faux : la justification est toujours affichée.',
      ],
      chantier: '5e-4h',
      whereLabel: '5e (4h) → « 41. Les suites — quiz vrai/faux »',
    },
  },
  lexique: lexiqueSuites,
}

