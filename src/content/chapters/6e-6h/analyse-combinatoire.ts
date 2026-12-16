import type { ChapterContent } from '../../types'
import { lexiqueAnalyseCombinatoire } from '../../lexiques/6e-6h/analyse-combinatoire'

const R = String.raw

export const analyseCombinatoire: ChapterContent = {
  level: '6e (6h)',
  levelSlug: '6e-6h',
  chapterNumber: 7,
  title: 'Analyse combinatoire',
  slug: 'analyse-combinatoire',
  lede:
    'Combien de mains de cartes, de mots, de podiums ou de répartitions peux-tu former, sans tout compter à la main ? Ce chapitre te donne les outils : arrangements, combinaisons, répartitions avec contraintes, binôme de Newton. Tu les utilises ensuite dans des problèmes qui mélangent ces outils. Tu les appliques enfin à deux situations : le tirage sans remise (loi hypergéométrique) et les épreuves répétées indépendantes (loi binomiale).',

  sections: [
    {
      id: 'denombrer-groupements',
      number: 1,
      title: R`Que veut dire dénombrer ? Décrire un groupement`,
      kicker: R`tous ou une partie ? ordonné ou non ? avec ou sans répétition ? — puis le principe multiplicatif`,
      titreCourt: R`Dénombrer, groupements`,
      partie: 'Dénombrer : les groupements',
      // Redécoupage du 16/12/2026 (synthèses du manuel) : héritier principal de l'ancien point « denombrementfondamental ».
      anciensIds: ['denombrementfondamental'],
      essentiel: [
        R`**Dénombrer**, c'est compter les groupements possibles sans les écrire. Trois questions décrivent un groupement : tous les éléments ou une partie ? ordonné ou non ? avec ou sans répétition ?`,
        R`Des choix qui se suivent se **multiplient** : c'est le principe multiplicatif. Les petites cases l'appliquent case par case, en commençant par la case qui a une contrainte.`,
        R`$n! = n \times (n-1) \times \ldots \times 1$ compte les rangements de $n$ objets différents. Par convention, $0! = 1$.`,
      ],
      enTroisPhrases: [
        R`**Dénombrer**, c'est compter toutes les possibilités sans les écrire une à une.`,
        R`Des choix qui se suivent se multiplient : c'est le principe multiplicatif.`,
        R`Remplis d'abord la case qui a une contrainte, par exemple un premier chiffre différent de 0.`,
      ],
      cartes: [
        { question: R`Quelles trois questions décrivent un groupement ?`, reponse: R`Prend-on tous les éléments ou une partie ? L'ordre compte-t-il ? Un élément peut-il revenir ?` },
        { question: R`Combien de nombres de 4 chiffres ont leurs 4 chiffres tous différents ?`, reponse: R`$9 \times 9 \times 8 \times 7 = 4\,536$ : le premier chiffre n'est pas 0.` },
        { question: R`Que vaut $5!$ ? Et $0!$ ?`, reponse: R`$5! = 5 \times 4 \times 3 \times 2 \times 1 = 120$ et $0! = 1$, par convention.` },
      ],
      origineCartes: [null, null, null],
      origineBlocs: ['denombrementfondamental:0', null, null, null, null, 'denombrementfondamental:3', 'denombrementfondamental:4', 'denombrementfondamental:5', null, 'denombrementfondamental:24', 'denombrementfondamental:25', 'denombrementfondamental:26', 'denombrementfondamental:27', 'denombrementfondamental:28', 'denombrementfondamental:29', 'denombrementfondamental:63', 'denombrementfondamental:64'],
      blocks: [
        { kind: 'video', title: 'Dénombrement fondamental et arrangements (1/3) — principe multiplicatif, Aₙᵖ et Cₙᵖ', youtubeId: 'NvocfnB8t2c' },
        {
          kind: 'intuition',
          label: 'Compter sans tout écrire',
          text: R`Pour calculer une probabilité, il faut compter les résultats possibles. Un arbre ou un tableau suffit tant qu'il reste petit. Mais un code de 4 chiffres a déjà 10 000 possibilités. Personne ne les écrit une par une. Ce chapitre donne des méthodes pour compter sans tout écrire.`,
        },
        {
          kind: 'definition',
          label: 'Dénombrer, un groupement',
          items: [
            R`Dans ce chapitre, **dénombrer** veut dire calculer combien il y a de façons de grouper des éléments. On ne cherche pas la liste de ces groupements : seulement leur nombre.`,
            R`Un **groupement** est une façon de choisir des éléments parmi ceux qui sont donnés. Trois questions suffisent à le décrire.`,
          ],
        },
        {
          kind: 'list',
          items: [
            R`**Combien d'éléments prend-on ?** Tous les éléments donnés, ou une partie seulement.`,
            R`**L'ordre a-t-il de l'importance ?** Oui : le groupement est **ordonné** (ABC et CAB sont deux résultats différents). Non : il est **non ordonné** (ABC et CAB donnent le même groupe).`,
            R`**Un même élément peut-il être pris plusieurs fois ?** Oui : c'est un groupement **avec répétition**. Non : c'est un groupement **simple**.`,
          ],
        },
        {
          kind: 'exemple',
          badge: R`décrire quatre groupements`,
          formula: R`Décris chaque groupement à l'aide des trois questions. (a) Un tiercé avec 12 chevaux. (b) Un code de carte bancaire à 4 chiffres. (c) Une main de 5 cartes. (d) 6 livres rangés sur une étagère.`,
          steps: [
            { tag: R`(a) tiercé`, text: R`3 chevaux parmi 12 : une partie. Le 1er, le 2e et le 3e ne sont pas à la même place : ordonné. Un cheval n'arrive qu'une fois : simple.` },
            { tag: R`(b) code de carte bancaire`, text: R`4 chiffres parmi 10 : une partie. 1234 et 4321 sont deux codes différents : ordonné. Le code 1111 est permis : avec répétition.` },
            { tag: R`(c) main de 5 cartes`, text: R`5 cartes parmi le jeu : une partie. L'ordre où tu reçois les cartes ne change pas la main : non ordonné. Une carte n'est qu'une fois dans la main : simple.` },
            { tag: R`(d) 6 livres sur une étagère`, text: R`Les 6 livres : tous. Leur ordre sur l'étagère compte : ordonné. Chaque livre est rangé une fois : simple.` },
          ],
          result: { tag: R`à retenir`, text: R`Les réponses aux trois questions disent quel groupement compter. Les points suivants donnent la formule de chacun.` },
        },
        {
          kind: 'definition',
          label: 'Définition — principe multiplicatif et factorielle',
          items: [
            'Ton expérience se fait en plusieurs étapes, l\'une après l\'autre ? Le nombre total de résultats est le **produit** des nombres de choix de chaque étape, jamais leur somme. C\'est le principe multiplicatif. Il marche quand les étapes sont indépendantes : le nombre de choix d\'une étape ne dépend pas des choix faits avant. La **factorielle** de $n$, notée $n!$, compte les façons de ranger $n$ objets tous différents : $n! = n \\times (n-1) \\times \\ldots \\times 1$. Par convention, $0!=1$ : on le décide ainsi pour que les formules marchent toujours.',
          ],
        },
        {
          kind: 'historique',
          titre: "Qui a inventé le point d'exclamation des maths ?",
          text:
            'Le symbole $n!$ (on lit « factorielle n ») ne vient ni de Newton ni de Pascal. On le doit au mathématicien strasbourgeois **Christian Kramp**, en 1808, dans ses « Éléments d\'arithmétique universelle ». Kramp explique son choix par la simplicité. Un livre qui écrit sans cesse des produits $1 \\times 2 \\times \\ldots \\times n$ a besoin d\'une notation courte. Le mot « factorielle », lui, vient de **Louis Arbogast**, en 1800. La notation ne s\'impose pas partout d\'un coup. En Angleterre, on a gardé une autre écriture jusqu\'au début du XXᵉ siècle : un angle tracé autour de $n$. Ces nombres grandissent très vite : $5!=120$, $10!=3\\,628\\,800$, et $20!$ dépasse déjà $2\\times10^{18}$.',
        },
        {
          kind: 'para',
          text:
            'Dans tout ce chapitre, $n$ est le nombre d\'éléments **disponibles** et $p$ le nombre d\'éléments **choisis**. La lettre $k$ sert plus tard. Elle numérote les termes du binôme (point [[#binome-newton]]) et compte des succès (points [[#probabilitehypergeometrique,#binomialesequence]]).',
        },
        {
          kind: 'methode',
          label: 'Le procédé des petites cases',
          items: [
            R`Dessine une case par élément à choisir, dans l'ordre des choix.`,
            R`Écris dans chaque case le nombre de choix encore possibles. Commence par la case qui a une contrainte.`,
            R`Multiplie les nombres écrits dans les cases : c'est le principe multiplicatif. Un arbre donnerait le même nombre, mais il devient vite trop grand pour être dessiné.`,
          ],
        },
        { kind: 'subheading', text: 'Nombres à chiffres tous différents — principe multiplicatif position par position' },
        {
          kind: 'methode',
          items: [
            'Tu comptes les nombres à $n$ chiffres **tous différents**, choisis parmi les chiffres de 0 à 9. Le premier chiffre n\'est pas 0. Remplis les positions **une à une**. Chaque position a un chiffre de moins que la précédente : un chiffre déjà utilisé n\'est plus disponible.',
          ],
        },
        {
          kind: 'exemple',
          badge: 'nombres de 4 chiffres tous différents',
          formula:
            'Combien de nombres de 4 chiffres ont leurs 4 chiffres tous différents ? (Un nombre ' +
            'de 4 chiffres ne commence jamais par 0.)',
          steps: [
            { tag: '1er chiffre', text: '9 choix : de 1 à 9, jamais 0' },
            {
              tag: 'positions suivantes',
              text: '0 redevient permis, mais un chiffre déjà écrit ne l\'est plus : 9, puis 8, puis 7 choix',
            },
            { tag: 'principe multiplicatif', text: '$9 \\times 9 \\times 8 \\times 7 = 4\\,536$' },
          ],
          result: { tag: 'conclusion', text: '4 536 nombres.' },
        },
        {
          kind: 'piege',
          text:
            'Pour 3 chiffres tous différents, la même méthode donne $9 \\times 9 \\times 8 = 648$. Si tu retires 0 de **toutes** les positions (pas seulement de la première), tu trouves à tort $9 \\times 8 \\times 7 = 504$. Seul le **premier** chiffre ne peut pas être 0 ! Ensuite, 0 est permis, tant qu\'il n\'est pas répété.',
        },
        {
          kind: 'methode',
          label: 'Méthode — séparer les cas quand deux contraintes se gênent',
          items: [
            'Parfois, une position a une contrainte : par exemple, le dernier chiffre est pair. Si le premier chiffre ne peut pas être 0, son nombre de choix dépend du chiffre mis à la fin. **Sépare les cas** : dernier chiffre égal à 0 ou non. Compte chaque cas, puis **additionne** : un même nombre n\'est jamais dans les deux cas.',
            'Remplis toujours d\'abord la position la plus contrainte.',
          ],
        },
        {
          kind: 'exemple',
          badge: 'nombres pairs de 3 chiffres tous différents',
          formula: 'Combien de nombres pairs de 3 chiffres ont leurs 3 chiffres tous différents ?',
          steps: [
            {
              tag: 'cas 1 : le dernier chiffre est 0',
              text: '1 choix à la fin, puis 9 pour le 1er (de 1 à 9), 8 pour le milieu : $9 \\times 8 = 72$',
            },
            {
              tag: 'cas 2 : le dernier chiffre est 2, 4, 6 ou 8',
              text:
                '4 choix à la fin, 8 pour le 1er (ni 0 ni le dernier), 8 pour le milieu : ' +
                '$4 \\times 8 \\times 8 = 256$',
            },
            { tag: 'cas disjoints : on additionne', text: '$72 + 256 = 328$' },
          ],
          result: { tag: 'conclusion', text: '328 nombres pairs de 3 chiffres tous différents.' },
        },
        {
          kind: 'application',
          titre: 'Compter le nombre de mots de passe possibles',
          image: {
            src: '/images/application/padlock.png',
            alt: 'Illustration d\'un cadenas, symbole de sécurité informatique',
            caption: 'AJ Ashton, domaine public (CC0), via Wikimedia Commons.',
          },
          illustrations: [
            {
              kind: 'categoricalBarChart',
              scale: 'log',
              logMin: 6,
              bars: [
                { label: '4 car.', value: 26873856, valueLabel: '27 millions', tone: 'faint' },
                { label: '6 car.', value: 139314069504, valueLabel: '139 milliards', tone: 'faint' },
                { label: '8 car.', value: 722204136308736, valueLabel: '722 mille milliards', tone: 'accent' },
              ],
              xAxisLabel: 'longueur du mot de passe (72 caractères possibles)',
              yAxisLabel: 'nombre de mots de passe',
              footnote: 'échelle logarithmique',
              caption: 'Chaque caractère ajouté **multiplie** l\'espace des clés par 72. À 8 caractères (l\'exemple du texte), il y a déjà plus de 722 mille milliards de combinaisons.',
            },
            {
              kind: 'categoricalBarChart',
              scale: 'log',
              logMin: 4,
              bars: [
                { label: '4 minuscules', value: 456976, valueLabel: '457 mille', tone: 'faint' },
                { label: '8 car. variés', value: 722204136308736, valueLabel: '722 mille milliards', tone: 'accent' },
              ],
              xAxisLabel: 'type de mot de passe',
              yAxisLabel: 'espace des clés',
              footnote: 'échelle logarithmique',
              caption: 'Un mot de passe « faible » (4 lettres minuscules) contre un « fort » (8 caractères variés). L\'espace des clés est environ 1,6 milliard de fois plus grand ($72^8 \\div 26^4 \\approx 1{,}6 \\times 10^9$) : c\'est bien plus qu\'« un peu plus dur ».',
            },
          ],
          text:
            'Le principe multiplicatif que tu viens de voir sert aussi en informatique : il mesure la solidité d\'un mot de passe. Prends un mot de passe de 8 caractères. Chaque caractère est choisi parmi 26 lettres minuscules, 26 majuscules, 10 chiffres et environ 10 symboles courants. Cela fait 72 caractères possibles à chaque position, donc $72^8$ possibilités : plus de 722 mille milliards. Ce nombre s\'appelle l\'**espace des clés**. Un pirate devrait l\'explorer en entier pour deviner le mot de passe en essayant tout. Plus il est grand, plus l\'attaque prend du temps. Ajouter un seul caractère ne fait pas qu\'ajouter un peu de travail : il **multiplie** l\'espace des clés par 72. C\'est exactement le principe multiplicatif de ce point, appliqué à la sécurité informatique.',
          domaines: ['Informatique', 'Cybersécurité'],
        },
        {
          kind: 'entrainement',
          title: 'Dénombrement fondamental et arrangements',
          generatorId: '6gen43',
          description: [
            'Entraîne-toi sur le principe multiplicatif, la factorielle, les arrangements et les combinaisons. Tu travailles aussi les permutations circulaires, les diagonales et les combinaisons avec répétition.',
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 43. Dénombrement fondamental et arrangements »',
        },
      ],
    },
    {
      id: 'arrangements-simples',
      number: 2,
      title: R`Qu'est-ce qu'un arrangement simple ?`,
      kicker: R`liste ordonnée d'éléments tous différents : Aₙᵖ = n(n − 1)…(n − p + 1) = n! ÷ (n − p)!`,
      titreCourt: R`Arrangements simples`,
      partie: 'Dénombrer : les groupements',
      essentiel: [
        R`Un **arrangement simple** est une liste ordonnée de $p$ éléments tous différents, choisis parmi $n$.`,
        R`$A_n^p = n \times (n-1) \times \ldots \times (n-p+1) = \dfrac{n!}{(n-p)!}$.`,
      ],
      enTroisPhrases: [
        R`Un arrangement simple range $p$ éléments différents, choisis parmi $n$.`,
        R`L'ordre compte : ABC et CAB sont deux arrangements différents.`,
        R`$A_n^p = \dfrac{n!}{(n-p)!}$ : un produit de $p$ nombres qui diminuent de 1.`,
      ],
      cartes: [
        { question: 'Combien de podiums (1er, 2e, 3e) peut-on former avec 8 coureurs ?', reponse: '$A_8^3 = 8 \\times 7 \\times 6 = 336$.' },
        { question: R`Un club de 15 membres élit un président, un secrétaire et un trésorier. Combien de bureaux ?`, reponse: R`$A_{15}^3 = 15 \times 14 \times 13 = 2730$.` },
        { question: R`Écris $A_n^p$ à l'aide de factorielles.`, reponse: R`$A_n^p = \dfrac{n!}{(n-p)!}$.` },
      ],
      origineCartes: ['denombrementfondamental:0', null, null],
      origineBlocs: ['denombrementfondamental:1', null, 'denombrementfondamental:6', 'denombrementfondamental:7', null],
      blocks: [
        { kind: 'video', title: 'Dénombrement fondamental et arrangements (2/3) — démonstration, chiffres distincts, répétitions, diagonales', youtubeId: '17zeoRHG2fM' },
        {
          kind: 'definition',
          label: 'Arrangement simple',
          items: [
            R`On prend $p$ éléments parmi $n$ éléments tous différents ($p \leq n$). On les place **dans un ordre**, sans reprendre deux fois le même. Cette liste ordonnée s'appelle un **arrangement simple** de $n$ éléments pris $p$ à $p$.`,
            R`Deux arrangements sont différents s'ils n'ont pas les mêmes éléments. Ils le sont aussi s'ils ont les mêmes éléments dans un autre ordre.`,
          ],
        },
        {
          kind: 'definition',
          label: 'Arrangement Aₙᵖ — choisir et ordonner',
          items: [
            'Tu choisis $p$ éléments parmi $n$, et l\'**ordre compte** (un podium, un mot de passe, une suite de rôles) ? C\'est un arrangement : $A_n^p = \\dfrac{n!}{(n-p)!}$ $= n \\times (n-1) \\times \\ldots \\times (n-p+1)$. Un arrangement est donc une liste ordonnée d\'éléments tous différents.',
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — Aₙᵖ = n! ÷ (n − p)!',
          blocks: [
            {
              kind: 'para',
              text:
                'Remplis les $p$ places une à une. Tu as $n$ choix pour la 1re place et $n-1$ pour la 2e (un élément est déjà pris). Et ainsi de suite jusqu\'à la $p$-ième place : $n-p+1$ choix. D\'où $A_n^p = n \\times (n-1) \\times \\ldots \\times (n-p+1)$. Raison : le **principe multiplicatif**.',
            },
            {
              kind: 'para',
              text:
                'Multiplie et divise ce produit par $(n-p)! = (n-p) \\times \\ldots \\times 1$ : $A_n^p = \\dfrac{n \\times \\ldots \\times (n-p+1) \\times (n-p)!}{(n-p)!}$. Raison : **un nombre ne change pas si on le multiplie puis le divise par un même nombre non nul**.',
            },
            {
              kind: 'para',
              text:
                'Le numérateur est le produit de tous les entiers de $n$ à 1. C\'est $n!$, par **définition de la factorielle** : $A_n^p = \\dfrac{n!}{(n-p)!}$. Pour $p=n$, on retrouve $\\dfrac{n!}{0!} = n!$ grâce à $0!=1$.',
            },
          ],
        },
        {
          kind: 'exemple',
          badge: R`bureau de 3 rôles parmi 15 membres`,
          formula: R`Un club de 15 membres choisit un président, un secrétaire et un trésorier. Une même personne ne peut pas avoir deux rôles. Combien de bureaux différents sont possibles ?`,
          steps: [
            { tag: R`décrire le groupement`, text: R`3 personnes parmi 15 : une partie. Les rôles sont différents : ordonné. Une personne n'a qu'un rôle : simple. C'est un arrangement simple.` },
            { tag: R`petites cases`, text: R`15 choix pour le président, puis 14 pour le secrétaire, puis 13 pour le trésorier` },
            { tag: R`formule`, text: R`$A_{15}^3 = \dfrac{15!}{12!} = 15 \times 14 \times 13 = 2730$` },
          ],
          result: { tag: R`conclusion`, text: R`2 730 bureaux possibles.` },
        },
      ],
    },
    {
      id: 'arrangements-repetition',
      number: 3,
      title: R`Arrangements avec répétitions`,
      kicker: R`liste ordonnée où un élément peut revenir : Bₙᵖ = nᵖ`,
      titreCourt: R`Arrangements avec répétitions`,
      partie: 'Dénombrer : les groupements',
      essentiel: [
        R`Un **arrangement avec répétition** est une liste ordonnée de $p$ éléments choisis parmi $n$, où un élément peut revenir : $B_n^p = n^p$.`,
        R`Chaque place garde ses $n$ choix. Le nombre $p$ peut même dépasser $n$.`,
      ],
      enTroisPhrases: [
        R`Ici, un même élément peut revenir plusieurs fois dans la liste.`,
        R`Chaque place garde ses $n$ choix : $B_n^p = n^p$.`,
        R`La base est le nombre de choix, l'exposant le nombre de places.`,
      ],
      cartes: [
        { question: R`Combien de codes de 4 chiffres (de 0 à 9) si un chiffre peut revenir ?`, reponse: R`$B_{10}^4 = 10^4 = 10\,000$.` },
        { question: R`Avec les chiffres 1, 2, 5, 7, 8 et 9, combien de nombres de 4 chiffres si un chiffre peut revenir ?`, reponse: R`$B_6^4 = 6^4 = 1296$ (contre $A_6^4 = 360$ sans répétition).` },
      ],
      origineCartes: [null, null],
      origineBlocs: [null, 'denombrementfondamental:30', 'denombrementfondamental:31', 'denombrementfondamental:32', null, 'denombrementfondamental:33', 'denombrementfondamental:34'],
      blocks: [
        {
          kind: 'para',
          text: R`Au point [[#arrangements-simples]], un élément choisi ne revenait jamais. Ici, il peut revenir. Un **arrangement avec répétition** de $n$ éléments pris $p$ à $p$ est une liste ordonnée de $p$ éléments choisis parmi $n$, pas forcément différents. Le nombre $p$ peut même dépasser $n$ : un mot de 5 lettres écrit avec A et B seulement.`,
        },
        { kind: 'subheading', text: "Arrangement avec répétitions — contraste direct avec l'exemple précédent" },
        {
          kind: 'intuition',
          label: 'Le code du cadenas',
          text:
            'Pense au code à 4 chiffres d\'un cadenas ou d\'une carte bancaire. Rien n\'empêche deux chiffres identiques : 1-1-1-1 est un code tout à fait valable, comme 3-7-3-9. Chaque position se règle sans tenir compte des autres, avec les 10 chiffres disponibles à chaque fois. C\'est exactement l\'idée de l\'arrangement avec répétition.',
        },
        {
          kind: 'definition',
          label: 'Définition — arrangement avec répétition Bₙᵖ = nᵖ',
          items: [
            'La répétition est **autorisée** quand un même élément peut revenir à plusieurs positions. Chaque position ne dépend alors plus des précédentes. Il y a **toujours** $n$ choix, quelle que soit la position : $B_n^p = n^p$. C\'est un arrangement avec répétition.',
          ],
        },
        {
          kind: 'exempleLibre',
          label: R`Démonstration — Bₙᵖ = nᵖ`,
          blocks: [
            { kind: 'para', text: R`Remplis les $p$ places une à une. Pour la 1re place, tu as $n$ choix.` },
            { kind: 'para', text: R`L'élément choisi peut revenir. La 2e place a donc encore $n$ choix, et ainsi de suite pour chaque place. Raison : **la répétition est permise**.` },
            { kind: 'para', text: R`Par le **principe multiplicatif** : $n \times n \times \ldots \times n = n^p$, avec $p$ facteurs. Donc $B_n^p = n^p$. Pour le mot de 5 lettres écrit avec A et B : $B_2^5 = 2^5 = 32$ mots.` },
          ],
        },
        {
          kind: 'exemple',
          badge: 'nombres de 4 chiffres écrits avec 1, 2, 5, 7, 8 et 9',
          formula:
            'Avec les chiffres 1, 2, 5, 7, 8 et 9, combien de nombres de 4 chiffres peux-tu écrire ? Chaque chiffre sert une seule fois. Et si un chiffre peut être répété ?',
          steps: [
            {
              tag: 'sans répétition : arrangement simple',
              text: '$A_6^4 = 6 \\times 5 \\times 4 \\times 3 = 360$',
            },
            {
              tag: 'avec répétition : arrangement avec répétition',
              text: 'chacune des 4 positions garde ses 6 choix : $B_6^4 = 6^4 = 1296$',
            },
          ],
          result: { tag: 'conclusion', text: '360 nombres sans répétition, 1 296 avec répétition.' },
        },
        {
          kind: 'piege',
          text:
            '1296 > 360, et ce n\'est pas un hasard. Autoriser la répétition ne peut **qu\'augmenter** le nombre de possibilités (ou le laisser égal). Avec répétition, chaque position a au moins autant de choix que sans répétition. Elle en a même plus dès la 2e position.',
        },
      ],
    },
    {
      id: 'permutations-simples',
      number: 4,
      title: R`Permutations simples et permutations circulaires`,
      kicker: R`ranger tous les éléments : Pₙ = n! ; en cercle : (n − 1)!, sur un collier (n − 1)! ÷ 2`,
      titreCourt: R`Permutations simples`,
      partie: 'Dénombrer : les groupements',
      essentiel: [
        R`Une **permutation simple** range **tous** les $n$ éléments, tous différents : $P_n = A_n^n = n!$.`,
        R`Autour d'une table ronde, il y a $(n-1)!$ dispositions ; sur un collier, $\dfrac{(n-1)!}{2}$ (pour $n \geq 3$).`,
      ],
      enTroisPhrases: [
        R`Une permutation range tous les éléments dans un certain ordre.`,
        R`Avec $n$ éléments différents, il y a $P_n = n!$ permutations.`,
        R`Autour d'une table ronde, il y a $(n-1)!$ façons de placer $n$ personnes.`,
      ],
      cartes: [
        { question: R`De combien de façons peut-on ranger 6 livres différents sur une étagère ?`, reponse: R`$P_6 = 6! = 720$.` },
        { question: R`De combien de façons 7 personnes peuvent-elles s'asseoir autour d'une table ronde ?`, reponse: R`$(7-1)! = 6! = 720$.` },
        { question: R`Combien de colliers différents avec 7 perles toutes différentes ?`, reponse: R`$\dfrac{6!}{2} = 360$ : on peut aussi retourner le collier.` },
      ],
      origineCartes: [null, null, null],
      origineBlocs: ['denombrementfondamental:2', 'denombrementfondamental:35', 'denombrementfondamental:36', 'denombrementfondamental:37', 'denombrementfondamental:38', null, 'denombrementfondamental:48', 'denombrementfondamental:49', 'denombrementfondamental:50', 'denombrementfondamental:51', 'denombrementfondamental:52', 'denombrementfondamental:53', 'denombrementfondamental:54'],
      blocks: [
        { kind: 'video', title: 'Dénombrement fondamental et arrangements (3/3) — permutations circulaires, symétrie, combinaisons avec répétitions', youtubeId: '4fc2G-gI66A' },
        { kind: 'subheading', text: "Permutation simple — un arrangement qui utilise **tous** les éléments" },
        {
          kind: 'definition',
          label: 'Définition — permutation simple Pₙ = n!',
          items: [
            'Une **permutation simple** de $n$ éléments distincts (tous différents) est un arrangement particulier : **tous** les éléments sont utilisés ($p=n$). Aucun élément n\'est laissé de côté. Seul l\'**ordre** change d\'une permutation à l\'autre.',
            '$P_n = A_n^n = n!$',
          ],
        },
        {
          kind: 'exemple',
          badge: 'mots de 4 lettres avec A, E, M, R',
          formula:
            'Combien de « mots » (avec ou sans sens) peux-tu écrire avec les 4 lettres A, E, M et R ? Chaque lettre sert une fois.',
          steps: [{ tag: 'permutation simple', text: '$P_4 = 4! = 4 \\times 3 \\times 2 \\times 1 = 24$' }],
          result: {
            tag: 'résultat',
            text: '24 « mots » possibles (le résultat n\'a pas toujours un sens en français).',
          },
        },
        {
          kind: 'astuce',
          label: 'Pₙ = Aₙⁿ : une permutation est un arrangement complet',
          text:
            'Pose $p=n$ dans la formule de l\'arrangement : tu retrouves directement $P_n$. En effet, $A_n^n = \\dfrac{n!}{(n-n)!} = \\dfrac{n!}{0!} = n!$ (grâce à $0!=1$). Inutile de retenir une autre formule !',
        },
        {
          kind: 'intuition',
          label: 'Pourquoi poser 0! = 1 ?',
          text: R`Une permutation est un arrangement qui prend tous les éléments : $P_n = A_n^n = \dfrac{n!}{(n-n)!} = \dfrac{n!}{0!}$. Cette égalité doit redonner $n!$. Il faut donc $0! = 1$ : c'est la raison de cette convention. Elle a aussi un sens en comptant : il y a une seule façon de ranger zéro objet, ne rien faire.`,
        },
        { kind: 'subheading', text: 'Permutations circulaires — table et collier' },
        {
          kind: 'definition',
          items: [
            'Tu places $n$ objets différents en **cercle** : c\'est une permutation circulaire. Si seules les **rotations** donnent la même disposition (une table), il y a $(n-1)!$ dispositions différentes. On fixe un objet de départ, et les rotations disparaissent. Si en plus les **retournements** donnent la même disposition (un collier, un bracelet), il faut diviser par 2. Retourner, c\'est lire le cercle dans l\'autre sens. Table : $(n-1)!$ ; collier : $\\dfrac{(n-1)!}{2}$ (pour $n \\geq 3$ : avec 2 objets, retourner ne change rien).',
          ],
        },
        {
          kind: 'illustrationGroup',
          items: [
            {
              kind: 'circularPermutation',
              n: 6,
              mode: 'rotation',
              caption: 'Table (seules les rotations donnent la même disposition) — 6 personnes en cercle, $(6-1)!=120$ dispositions.',
            },
            {
              kind: 'circularPermutation',
              n: 6,
              mode: 'reflection',
              caption:
                'Collier (rotations et retournements donnent la même disposition). L\'axe de symétrie réunit 2 dispositions de la table en une seule : $\\dfrac{120}{2}=60$.',
            },
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — (n − 1)! dispositions autour d\'une table ronde',
          blocks: [
            {
              kind: 'para',
              text:
                'Aligne d\'abord les $n$ personnes en file : $n!$ dispositions. C\'est une **permutation simple**.',
            },
            {
              kind: 'para',
              text:
                'Autour de la table, une disposition et ses rotations ne font qu\'une. Une même disposition en cercle donne exactement $n$ files. En effet, on peut « couper » le cercle devant chacune des $n$ personnes. **Chaque disposition en cercle est donc comptée** $n$ **fois parmi les files.**',
            },
            {
              kind: 'para',
              text:
                'Il y a donc $\\dfrac{n!}{n} = (n-1)!$ dispositions autour de la table. Raison : **on divise par le nombre de fois où chacune est comptée**. Autre lecture : on fixe la place d\'une personne, et on range les $n-1$ autres.',
            },
          ],
        },
        {
          kind: 'exemple',
          badge: 'table ronde et collier à 7 éléments',
          formula:
            'De combien de façons 7 personnes peuvent-elles s\'asseoir autour d\'une table ronde ? Seules les places des uns par rapport aux autres comptent. De combien de façons peut-on enfiler 7 perles toutes différentes sur un collier fermé ?',
          steps: [
            { tag: 'table : rotations équivalentes', text: '$(7-1)! = 6! = 720$ dispositions' },
            {
              tag: 'collier : on peut aussi le retourner',
              text: 'chaque collier correspond à 2 tables (une par sens de lecture) : $\\dfrac{720}{2} = 360$',
            },
          ],
          result: { tag: 'conclusion', text: '720 dispositions autour de la table, 360 colliers différents.' },
        },
        {
          kind: 'piege',
          text:
            'Oublier la division par 2 pour un collier (répondre 720 au lieu de 360) est l\'erreur la plus fréquente ici. Un collier **n\'est pas** une simple table. On peut le retourner : c\'est une symétrie de plus à prendre en compte !',
        },
        {
          kind: 'atelier',
          tag: 'table-ronde-collier-widget',
          label: 'Manipule toi-même : table ronde et collier',
          caption:
            'Tourne et retourne une disposition de n personnes ou perles, ou touche-en deux pour les échanger. Le widget dit si c\'est encore la même table (ou le même collier). Il liste aussi les n files qui se lisent sur une même table. Toutes les dispositions sont affichées pour n ≤ 5. Il y en a (n − 1)! pour une table et (n − 1)! ÷ 2 pour un collier (n ≥ 3). Essaie aussi n = 2 : retourner ne change rien.',
        },
      ],
    },
    {
      id: 'permutations-repetition',
      number: 5,
      title: R`Permutations avec répétitions et groupes nommés`,
      kicker: R`des éléments identiques : n! ÷ (n₁! · n₂! ⋯ nᵣ!) — anagrammes, groupes nommés, méthode du bloc`,
      titreCourt: R`Permutations avec répétitions`,
      partie: 'Dénombrer : les groupements',
      // Redécoupage du 16/12/2026 (synthèses du manuel) : héritier principal de l'ancien point « denombrementcombine ».
      anciensIds: ['denombrementcombine'],
      essentiel: [
        R`$n$ éléments dont $n_1, \ldots, n_r$ sont identiques : $\dfrac{n!}{n_1! \times n_2! \times \ldots \times n_r!}$ permutations. La même formule compte les répartitions en groupes **nommés**.`,
        R`Une **anagramme** est un mot différent du mot de départ : on retire 1.`,
        R`Groupes de même taille sans nom : on divise par $r!$. Lettres côte à côte : un bloc, puis les ordres dans le bloc.`,
      ],
      enTroisPhrases: [
        R`Ici, certains éléments à ranger sont identiques, comme les lettres d'un mot.`,
        R`On divise $n!$ par les factorielles des nombres d'éléments identiques.`,
        R`Une anagramme est un mot différent du mot de départ : on retire 1.`,
      ],
      cartes: [
        { question: 'Combien d\'anagrammes a le mot MISSISSIPPI (1 M, 4 I, 4 S, 2 P) ?', reponse: '$\\dfrac{11!}{4! \\times 4! \\times 2!} - 1 = 34\\,650 - 1 = 34\\,649$.' },
        { question: 'De combien de façons peut-on former 3 binômes (sans nom) avec 6 élèves ?', reponse: '$\\dfrac{6!}{2! \\times 2! \\times 2!} \\div 3! = \\dfrac{90}{6} = 15$.' },
        { question: R`10 élèves sont répartis en équipes de 5, 3 et 2 (football, volley, tennis). Combien de répartitions ?`, reponse: R`$\dfrac{10!}{5! \times 3! \times 2!} = 2520$.` },
      ],
      origineCartes: ['denombrementcombine:0', 'denombrementcombine:1', null],
      origineBlocs: ['denombrementcombine:0', null, 'denombrementcombine:2', 'denombrementcombine:3', 'denombrementcombine:4', 'denombrementcombine:5', 'denombrementcombine:6', 'denombrementcombine:7', 'denombrementcombine:8', 'denombrementcombine:9', 'denombrementcombine:10', 'denombrementcombine:11', 'denombrementcombine:12', null, 'denombrementcombine:13', 'denombrementcombine:14', 'denombrementcombine:15', 'denombrementcombine:16', 'denombrementcombine:17', 'denombrementcombine:18', 'denombrementcombine:19', 'denombrementcombine:20', 'denombrementcombine:21', 'denombrementcombine:22', 'denombrementcombine:55'],
      blocks: [
        { kind: 'video', title: 'Dénombrement combiné et sélections contraintes (1/2) — multinomiale, anagrammes, rôles distingués', youtubeId: 'zUXzGhnlZgE' },
        {
          kind: 'para',
          text: R`Ce point compte des rangements où certains éléments sont **identiques**, comme les lettres de MISSISSIPPI. Le même calcul sert à répartir des personnes en groupes qui portent un nom. On commence par ces groupes, puis on passe aux lettres.`,
        },
        {
          kind: 'definition',
          label: 'Définition — répartition multinomiale',
          items: [
            'Tu répartis $n$ personnes (ou objets) en $r$ groupes **nommés**, de tailles fixées $n_1,\\ldots,n_r$, dont la somme fait $n$. Un groupe nommé se distingue des autres par un nom ou un rôle. Par exemple : une équipe de football, une boîte numérotée. Le nombre de répartitions possibles est $\\dfrac{n!}{n_1! \\times n_2! \\times \\ldots \\times n_r!}$. C\'est la répartition multinomiale.',
            'Tu peux aussi voir ce nombre comme une suite de choix, parmi les personnes **restantes** à chaque étape : $C_n^{n_1} \\times C_{n-n_1}^{n_2} \\times \\ldots$. Ne reprends jamais $n$ à chaque étape : tu compterais plusieurs fois les mêmes personnes.',
          ],
        },
        {
          kind: 'exemple',
          badge: '10 personnes en 3 groupes nommés de 5, 3 et 2',
          formula:
            'Pour une journée sportive, 10 élèves sont répartis en trois équipes. Il y a 5 élèves au football, 3 au volley et 2 au tennis. Combien de répartitions sont possibles ?',
          steps: [
            {
              tag: 'par la formule',
              text: '$\\dfrac{10!}{5! \\times 3! \\times 2!} = \\dfrac{3\\,628\\,800}{120 \\times 6 \\times 2} = 2520$',
            },
            {
              tag: 'par étapes successives',
              text:
                '$C_{10}^5 \\times C_5^3 \\times C_2^2$ $= 252 \\times 10 \\times 1 = 2520$. Chaque facteur choisit parmi les personnes **restantes** (10, puis 5, puis 2), jamais parmi les 10 du départ',
            },
          ],
          result: { tag: 'conclusion', text: '2 520 répartitions.' },
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — la multinomiale comme produit de combinaisons',
          blocks: [
            {
              kind: 'para',
              text:
                'Remplis les groupes l\'un après l\'autre. Le 1er groupe : $n_1$ personnes parmi $n$, soit $C_n^{n_1} = \\dfrac{n!}{n_1!\\,(n-n_1)!}$. C\'est une **combinaison : l\'ordre dans un groupe ne compte pas**.',
            },
            {
              kind: 'para',
              text:
                'Le 2e groupe : $n_2$ personnes parmi les $n-n_1$ restantes, soit $C_{n-n_1}^{n_2} = \\dfrac{(n-n_1)!}{n_2!\\,(n-n_1-n_2)!}$. Et ainsi de suite jusqu\'au dernier groupe. Raison : le **principe multiplicatif, car les choix se suivent**.',
            },
            {
              kind: 'para',
              text:
                'Regarde le produit $\\dfrac{n!}{n_1!\\,(n-n_1)!} \\times \\dfrac{(n-n_1)!}{n_2!\\,(n-n_1-n_2)!} \\times \\ldots$. Chaque factorielle des « restants » se simplifie avec le numérateur suivant. La dernière vaut $0! = 1$. Ce sont des **simplifications en chaîne**.',
            },
            {
              kind: 'para',
              text:
                'Il reste $C_n^{n_1} \\times C_{n-n_1}^{n_2} \\times \\ldots \\times C_{n_r}^{n_r}$ ' +
                '$= \\dfrac{n!}{n_1! \\times n_2! \\times \\ldots \\times n_r!}$.',
            },
          ],
        },
        {
          kind: 'piege',
          text:
            '$C_{10}^5 \\times C_{10}^3 \\times C_{10}^2$ reprend 10 à chaque étape. Ce calcul compterait plusieurs fois les mêmes personnes, dans des groupes différents ! Choisis toujours parmi le nombre **restant** après les choix précédents.',
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'groupPartition',
            poolLabel: '10 personnes',
            groups: [
              { size: 5, tone: 'accent' },
              { size: 3, tone: 'good' },
              { size: 2, tone: 'faint' },
            ],
            formulaLabel: '10! ÷ (5! × 3! × 2!) = 2 520 répartitions',
            caption:
              'Les 10 personnes réparties en 3 groupes nommés de tailles 5, 3 et 2 : ' +
              '$\\dfrac{10!}{5! \\times 3! \\times 2!} = 2520$ répartitions.',
          },
        },
        { kind: 'subheading', text: 'Groupes non nommés : diviser par le nombre de façons de nommer' },
        {
          kind: 'methode',
          items: [
            'Parfois, les groupes ont la **même taille** et **ne sont pas nommés** : des binômes, des équipes sans couleur ni rôle. La multinomiale compte alors chaque répartition plusieurs fois. Elle la compte une fois par façon de donner des noms aux groupes.',
            'Pour $r$ groupes de même taille, il y a $r!$ façons de les nommer : divise la ' +
              'multinomiale par $r!$.',
          ],
        },
        {
          kind: 'exemple',
          badge: '6 personnes en 3 binômes',
          formula:
            'Six élèves doivent travailler par deux. De combien de façons peut-on former les 3 ' +
            'binômes ? (Les binômes n\'ont ni nom ni numéro.)',
          steps: [
            {
              tag: 'binômes numérotés (groupes nommés)',
              text: '$\\dfrac{6!}{2! \\times 2! \\times 2!} = \\dfrac{720}{8} = 90$',
            },
            {
              tag: 'on retire la numérotation',
              text: 'les 3 binômes peuvent être numérotés de $3! = 6$ façons : $\\dfrac{90}{6} = 15$',
            },
          ],
          result: { tag: 'conclusion', text: '15 façons de former les binômes.' },
        },
        {
          kind: 'piege',
          text:
            'Répondre 90 compte 6 fois chaque répartition. Par exemple, « {A, B}, {C, D}, {E, F} » et « {C, D}, {A, B}, {E, F} » donnent les mêmes binômes. Divise seulement si les groupes ont la même taille **et** ne sont pas nommés. Avec 5, 3 et 2 personnes, on reconnaît chaque groupe à sa taille : pas de division.',
        },
        { kind: 'subheading', text: 'Permutation avec répétitions — la même formule, appliquée à des lettres' },
        {
          kind: 'definition',
          label: 'Définition — permutation avec répétitions',
          items: [
            'Tu ranges $n$ éléments **dont certains sont identiques** : $n_1$ exemplaires d\'un premier type, $n_2$ d\'un deuxième, …, $n_r$ du $r$-ième. C\'est une permutation avec répétition. Elle revient à une répartition multinomiale. Chaque type d\'élément occupe un « groupe nommé » de positions, de la taille de son nombre d\'exemplaires. On obtient donc la **même** formule que plus haut : $\\dfrac{n!}{n_1! \\times n_2! \\times \\ldots \\times n_r!}$.',
          ],
        },
        {
          kind: 'para',
          text: R`On écrit aussi ce nombre $Q_n^{n_1, n_2, \ldots, n_r} = \dfrac{n!}{n_1! \times n_2! \times \ldots \times n_r!}$. Une permutation avec répétition est une liste ordonnée de **tous** les $n$ éléments. Deux éléments identiques échangés ne donnent pas une nouvelle liste.`,
        },
        {
          kind: 'exemple',
          badge: 'anagrammes du mot MISSISSIPPI',
          formula:
            'Le mot MISSISSIPPI a 11 lettres (1 M, 4 I, 4 S, 2 P). Combien de mots différents (avec ou sans sens) peut-on écrire en permutant ces lettres ? Combien de ces mots sont des anagrammes, autrement dit différents du mot de départ ?',
          steps: [
            {
              tag: 'permutations distinctes',
              text:
                '$\\dfrac{11!}{1! \\times 4! \\times 4! \\times 2!}$ $= \\dfrac{39\\,916\\,800}{24 \\times 24 \\times 2} = 34\\,650$',
            },
            {
              tag: 'anagrammes',
              text:
                'une **anagramme** est un mot **différent** du mot de départ : on retire ' +
                'MISSISSIPPI lui-même, $34\\,650-1 = 34\\,649$',
            },
          ],
          result: { tag: 'conclusion', text: '34 650 permutations différentes, dont 34 649 anagrammes.' },
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'letterTiles',
            letters: ['M', 'I', 'S', 'S', 'I', 'S', 'S', 'I', 'P', 'P', 'I'],
            legend: [
              { letter: 'M', count: 1, tone: 'accent' },
              { letter: 'I', count: 4, tone: 'good' },
              { letter: 'S', count: 4, tone: 'outline' },
              { letter: 'P', count: 2, tone: 'ink' },
            ],
            caption:
              'Les 11 lettres de MISSISSIPPI : les 4 I, les 4 S et les 2 P sont échangeables entre eux. D\'où la division par $4! \\times 4! \\times 2!$ dans $\\dfrac{11!}{4! \\times 4! \\times 2!} = 34\\,650$. On retire le mot de départ : 34 649 anagrammes.',
          },
        },
        {
          kind: 'piege',
          label: 'Piège classique — oublier de retirer le mot de départ',
          text:
            '34 650 compte aussi le mot MISSISSIPPI de départ parmi les « mots » possibles. Répondre 34 650 à « combien d\'anagrammes ? » compte donc 1 de trop ! À la question « combien de **permutations** des lettres ? », la réponse 34 650 est juste. Seule la question sur les **anagrammes** demande de retirer 1.',
        },
        {
          kind: 'astuce',
          label: 'Sans lettre répétée, on retrouve n!',
          text:
            'Si les 11 lettres étaient **toutes** différentes, la formule redonnerait $\\dfrac{11!}{1! \\times 1! \\times \\ldots \\times 1!}=11!$ : une permutation simple. On divise par les factorielles des lettres répétées ($4!$ pour les I, $4!$ pour les S, $2!$ pour les P). Cela retire les échanges entre lettres identiques. Ces échanges ne donnent aucun mot nouveau.',
        },
        {
          kind: 'atelier',
          tag: 'anagrammes-fusion-widget',
          label: 'Manipule toi-même : anagrammes',
          caption:
            'Tape un mot : le widget compte ses lettres et calcule n! ÷ (n₁! × n₂! × …). Il retire ensuite le mot de départ pour obtenir les anagrammes (MISSISSIPPI : 34 650 mots, soit 34 649 anagrammes). Pour un mot court, toutes les permutations sont affichées, avec les lettres identiques numérotées (P₁, P₂). Rends-les impossibles à distinguer : les permutations qui donnent le même mot se fondent en une seule.',
        },
        { kind: 'subheading', text: 'Lettres groupées : la méthode du bloc' },
        {
          kind: 'methode',
          items: [
            'Des lettres doivent rester **côte à côte** ? Colle-les en un seul **bloc**. Compte les rangements des « objets » obtenus : le bloc et les autres lettres. Multiplie ensuite par le nombre d\'ordres possibles **à l\'intérieur** du bloc (1 si l\'ordre du bloc est imposé).',
            'Deux lettres ne doivent **jamais** être côte à côte ? Passe par le complément : total − (rangements où elles forment un bloc). Le complément, c\'est tout ce qu\'on ne veut pas : on le compte, puis on le retire du total.',
          ],
        },
        {
          kind: 'exemple',
          badge: 'anagrammes de CAHIER : voyelles groupées, C et R séparés',
          formula:
            'On permute les 6 lettres, toutes différentes, du mot CAHIER. Combien de mots obtient-on ' +
            'si les 3 voyelles A, I, E restent côte à côte ? Combien si les lettres C et R ne sont ' +
            'jamais côte à côte ?',
          steps: [
            {
              tag: 'voyelles en bloc',
              text:
                'le bloc des voyelles et C, H, R font 4 objets : $4!$ rangements, et $3!$ ordres dans ' +
                'le bloc : $4! \\times 3! = 24 \\times 6 = 144$',
            },
            {
              tag: 'C et R jamais voisins : complément',
              text:
                'total $6! = 720$ ; C et R collés : bloc CR ou RC et 4 autres lettres, ' +
                '$5! \\times 2 = 240$ ; donc $720 - 240 = 480$',
            },
          ],
          result: { tag: 'conclusion', text: '144 mots avec les voyelles groupées, 480 mots où C et R ne se touchent pas.' },
        },
        {
          kind: 'piege',
          text:
            'L\'erreur la plus fréquente : oublier l\'ordre **dans** le bloc ($4! = 24$ au lieu de 144). Les voyelles collées peuvent s\'écrire AIE, AEI, IAE… : il y a $3! = 6$ ordres.',
        },
        {
          kind: 'application',
          titre: 'Compter les séquences possibles d\'ADN',
          image: {
            src: '/images/application/dna-sequence.png',
            alt: 'Schéma de la structure en double hélice de l\'ADN',
            caption: 'Zephyris, CC BY-SA 3.0, via Wikimedia Commons.',
          },
          illustrations: [
            {
              kind: 'letterTiles',
              letters: ['A', 'T', 'C', 'G', 'A', 'T', 'C', 'A', 'T', 'A'],
              legend: [
                { letter: 'A', count: 4, tone: 'accent' },
                { letter: 'T', count: 3, tone: 'good' },
                { letter: 'C', count: 2, tone: 'ink' },
                { letter: 'G', count: 1, tone: 'outline' },
              ],
              caption: 'Une séquence de 10 bases dont la composition est fixée : 4 A, 3 T, 2 C, 1 G. Elle a $\\dfrac{10!}{4! \\times 3! \\times 2! \\times 1!} = 12\\,600$ ordres différents. C\'est le même calcul que pour MISSISSIPPI.',
            },
          ],
          text:
            'L\'ADN s\'écrit avec seulement 4 « lettres » : A, T, C et G, les quatre bases azotées. Deux questions différentes se posent, et elles ne se calculent pas de la même façon. **Combien de séquences de longueur** $L$ **en tout ?** Une séquence est une suite de lettres dans un ordre précis. Chaque position reçoit une des 4 bases, et la répétition est permise. Il y a donc $4^L$ séquences : c\'est un arrangement avec répétition (point [[#arrangements-repetition]]). On en a déjà $4^{10} = 1\\,048\\,576$ pour 10 bases. **Combien de séquences d\'une composition donnée ?** La composition dit combien de fois chaque lettre apparaît. Imposons 4 A, 3 T, 2 C et 1 G. On ne fait plus que ranger ces 10 lettres. C\'est une permutation avec répétition, comme pour MISSISSIPPI : il y en a $\\dfrac{10!}{4! \\times 3! \\times 2! \\times 1!} = 12\\,600$. Un vrai gène est long de milliers de bases. Pour lui, $4^L$ dépasse de très loin le nombre d\'atomes de l\'univers observable : environ $10^{80}$, déjà dépassé dès $L=133$.',
          domaines: ['Biologie', 'Génétique'],
        },
        {
          kind: 'entrainement',
          title: 'Anagrammes et contraintes',
          generatorId: '6gen103',
          description: [
            'Mots réels à lettres répétées : nombre d\'anagrammes (sans oublier le mot lui-même), mots qui commencent par une lettre donnée. Puis voyelles groupées en un bloc, et deux lettres identiques jamais côte à côte (par le complément).',
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 103. Anagrammes et contraintes »',
        },
      ],
    },
    {
      id: 'combinaisons-simples',
      number: 6,
      title: R`Qu'est-ce qu'une combinaison simple ?`,
      kicker: R`un groupe sans ordre : Cₙᵖ = Aₙᵖ ÷ Pₚ = n! ÷ (p! (n − p)!) ; symétrie, diagonales, équations`,
      titreCourt: R`Combinaisons simples`,
      partie: 'Dénombrer : les groupements',
      essentiel: [
        R`Une **combinaison simple** est un groupe de $p$ éléments différents choisis parmi $n$, sans ordre : $C_n^p = \dfrac{A_n^p}{p!} = \dfrac{n!}{p!\,(n-p)!}$.`,
        R`Symétrie : $C_n^p = C_n^{n-p}$, car garder $p$ éléments, c'est laisser les $n-p$ autres.`,
        R`Un polygone convexe à $n$ côtés a $D(n) = \dfrac{n(n-3)}{2}$ diagonales. Dans une équation, garde seulement les solutions entières avec $n \geq p$.`,
      ],
      enTroisPhrases: [
        R`Une combinaison est un groupe d'éléments choisis, sans ordre.`,
        R`$C_n^p = \dfrac{A_n^p}{p!}$ : on divise par les $p!$ ordres d'un même groupe.`,
        R`Choisir ceux qu'on garde, c'est choisir ceux qu'on laisse : $C_n^p = C_n^{n-p}$.`,
      ],
      cartes: [
        { question: 'Combien de comités de 3 personnes peut-on former parmi 8 ?', reponse: '$C_8^3 = \\dfrac{336}{3!} = 56$.' },
        { question: 'Combien de diagonales a un polygone convexe à 9 côtés ?', reponse: '$D(9) = \\dfrac{9 \\times 6}{2} = 27$.' },
        { question: R`Combien de mains de 5 cartes peut-on recevoir dans un jeu de 32 cartes ?`, reponse: R`$C_{32}^5 = 201\,376$.` },
      ],
      origineCartes: ['denombrementfondamental:1', 'denombrementfondamental:3', null],
      origineBlocs: ['denombrementfondamental:8', 'denombrementfondamental:9', null, 'denombrementfondamental:10', 'denombrementfondamental:11', 'denombrementfondamental:20', 'denombrementfondamental:21', 'denombrementfondamental:22', 'denombrementfondamental:23', null, 'denombrementfondamental:39', 'denombrementfondamental:40', 'denombrementfondamental:41', 'denombrementfondamental:42', 'denombrementfondamental:43', 'denombrementfondamental:44', 'denombrementfondamental:45', 'denombrementfondamental:46', 'denombrementfondamental:47', 'denombrementfondamental:66', null],
      blocks: [
        {
          kind: 'intuition',
          label: 'Les poignées de main',
          text:
            'Imagine une pièce où tout le monde se serre la main, une fois chacun. A serre la main de B : c\'est **exactement** la même poignée de main que B serre la main de A. C\'est un seul événement, pas deux ! Compter les poignées de main, c\'est donc choisir 2 personnes, sans se soucier de qui « commence ». L\'ordre n\'a aucun sens ici. C\'est justement ce que compte une combinaison.',
        },
        {
          kind: 'definition',
          label: 'Combinaison Cₙᵖ — choisir seulement',
          items: [
            'Tu choisis $p$ éléments parmi $n$, mais cette fois l\'**ordre ne compte pas** (un comité, une main de cartes) ? C\'est une combinaison : $C_n^p = \\dfrac{n!}{p!\\,(n-p)!} = \\dfrac{A_n^p}{p!}$. Une combinaison est donc un groupe d\'éléments, sans ordre.',
            'Pourquoi diviser par $p!$ ? $A_n^p$ compte chaque groupe de $p$ éléments plusieurs fois : une fois par ordre possible. Diviser par $p!$ retire ces changements d\'ordre à l\'intérieur du groupe. Ils ne comptent plus quand l\'ordre n\'a pas d\'importance.',
            'Choisir les $p$ éléments que l\'on garde revient à choisir les $n-p$ éléments que l\'on laisse : $C_n^p = C_n^{n-p}$ (**symétrie**).',
          ],
        },
        {
          kind: 'definition',
          label: 'Combinaison simple : un sous-ensemble',
          items: [
            R`Une **combinaison simple** de $n$ éléments pris $p$ à $p$ ($p \leq n$) est un **ensemble** de $p$ éléments différents, pris parmi les $n$ éléments donnés. Il n'y a ni ordre ni répétition.`,
            R`Deux combinaisons du même nombre d'éléments sont différentes seulement si elles n'ont pas les mêmes éléments. L'ordre ne sert jamais à les distinguer.`,
            R`Autre écriture, pratique pour calculer : $C_n^p = \dfrac{n \times (n-1) \times \ldots \times (n-p+1)}{p \times (p-1) \times \ldots \times 1}$. Le haut et le bas ont chacun $p$ facteurs.`,
          ],
        },
        {
          kind: 'astuce',
          label: 'La symétrie Cₙᵖ = Cₙⁿ⁻ᵖ, un raccourci de calcul',
          text:
            'Calcule toujours le côté le plus simple : $C_{20}^{14}=C_{20}^{6}$, bien plus rapide à développer à la main. Si tes deux calculs ne donnent pas le même nombre, tu as fait une erreur de calcul.',
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — symétrie Cₙᵖ = Cₙⁿ⁻ᵖ',
          blocks: [
            {
              kind: 'para',
              text:
                'Par la formule : $C_n^{n-p} = \\dfrac{n!}{(n-p)!\\,\\big(n-(n-p)\\big)!}$ $= \\dfrac{n!}{(n-p)!\\,p!}$. Raison : la **définition de** $C_n^p$ **appliquée à** $n-p$.',
            },
            {
              kind: 'para',
              text:
                'Le dénominateur contient les mêmes factorielles que celui de $C_n^p = \\dfrac{n!}{p!\\,(n-p)!}$, dans l\'autre ordre. Donc $C_n^{n-p} = C_n^p$. Raison : **un produit ne dépend pas de l\'ordre de ses facteurs**.',
            },
            {
              kind: 'para',
              text:
                'Par dénombrement (en comptant les cas) : garder $p$ éléments, c\'est la même chose que laisser les $n-p$ autres. **À chaque groupe gardé correspond un seul groupe laissé, et inversement.** Les deux nombres sont donc égaux.',
            },
          ],
        },
        { kind: 'subheading', text: "L'ordre compte-t-il ? Étagère ou sac de voyage" },
        {
          kind: 'exemple',
          badge: 'aligner ou emporter 3 livres parmi 8',
          formula:
            'Tu possèdes 8 livres. De combien de façons peux-tu en aligner 3 sur une étagère, de ' +
            'gauche à droite ? De combien de façons peux-tu en emporter 3 dans ton sac de voyage ?',
          steps: [
            { tag: 'étagère : l\'ordre compte', text: '$A_8^3 = 8 \\times 7 \\times 6 = 336$' },
            {
              tag: 'sac : l\'ordre ne compte pas',
              text: '$C_8^3 = \\dfrac{A_8^3}{3!} = \\dfrac{336}{6} = 56$',
            },
          ],
          result: {
            tag: 'conclusion',
            text: '336 alignements, mais seulement 56 sacs : chaque sac correspond à $3! = 6$ alignements.',
          },
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — Aₙᵖ = Cₙᵖ × p!',
          blocks: [
            {
              kind: 'para',
              text:
                'Choisir $p$ éléments sans ordre : $C_n^p$ façons. Raison : la **définition de la combinaison**.',
            },
            {
              kind: 'para',
              text:
                'Ordonner ensuite ces $p$ éléments choisis : $p!$ façons pour chaque groupe. Raison : on **permute un groupe déjà fixé**.',
            },
            {
              kind: 'para',
              text:
                'Choisir puis ordonner revient à « arranger directement ». Chaque groupe sans ordre donne $p!$ ordres possibles, d\'où $A_n^p=C_n^p \\times p!$. C\'est **une multiplication, jamais une somme**.',
            },
          ],
        },
        {
          kind: 'piege',
          text:
            '$A_n^p=C_n^p+p!$ est **faux** : ça confond addition et multiplication ! Avec l\'exemple plus haut, on obtiendrait 56+6=62, très loin des 336 vrais alignements.',
        },
        {
          kind: 'exemple',
          badge: R`mains de 5 cartes dans un jeu de 32`,
          formula: R`On distribue 5 cartes d'un jeu de 32 cartes. Combien de mains différentes peut-on recevoir ?`,
          steps: [
            { tag: R`décrire le groupement`, text: R`5 cartes parmi 32 : une partie. L'ordre de réception ne change pas la main : non ordonné. Une carte ne revient pas : simple.` },
            { tag: R`formule`, text: R`$C_{32}^5 = \dfrac{32 \times 31 \times 30 \times 29 \times 28}{5 \times 4 \times 3 \times 2 \times 1}$ $= \dfrac{24\,165\,120}{120} = 201\,376$` },
          ],
          result: { tag: R`conclusion`, text: R`$201\,376$ mains différentes. Ce total sert au point [[#denombrementproblemes]] pour classer les mains de poker.` },
        },
        { kind: 'subheading', text: "Diagonales d'un polygone" },
        {
          kind: 'definition',
          items: [
            'Un polygone convexe n\'a pas de « creux » : tous ses sommets pointent vers l\'extérieur. S\'il a $n$ côtés, il a $C_n^2=\\dfrac{n(n-1)}{2}$ segments qui relient 2 sommets (côtés **et** diagonales). Une diagonale relie deux sommets qui ne sont pas voisins. Retire les $n$ côtés : il reste $D(n) = \\dfrac{n(n-3)}{2}$ diagonales.',
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — D(n) = n(n − 3) ÷ 2',
          blocks: [
            {
              kind: 'para',
              text:
                'Un segment qui relie deux sommets est connu dès qu\'on connaît ses deux bouts, sans ordre. Il y en a donc $C_n^2 = \\dfrac{n(n-1)}{2}$. Raison : c\'est une **combinaison de 2 sommets parmi** $n$.',
            },
            {
              kind: 'para',
              text:
                'Parmi ces segments, $n$ sont des côtés. Tous les autres relient deux sommets qui ne se suivent pas : c\'est la **définition d\'une diagonale**.',
            },
            {
              kind: 'para',
              text:
                '$D(n) = \\dfrac{n(n-1)}{2} - n$ $= \\dfrac{n(n-1)-2n}{2} = \\dfrac{n(n-3)}{2}$. On a mis **au même dénominateur, puis mis** $n$ **en évidence**. Autre lecture : de chaque sommet partent $n-3$ diagonales (ni vers lui-même ni vers ses deux voisins). Chaque diagonale est comptée deux fois, une fois par bout.',
            },
          ],
        },
        {
          kind: 'exemple',
          badge: 'diagonales d\'un polygone à 9 côtés, puis le sens inverse',
          formula:
            'Combien de diagonales a un polygone convexe à 9 côtés ? Dans l\'autre sens, quel polygone convexe a exactement 27 diagonales ?',
          steps: [
            { tag: 'formule', text: '$D(9) = \\dfrac{9 \\times 6}{2} = 27$' },
            {
              tag: 'sens inverse : l\'équation',
              text: '$\\dfrac{n(n-3)}{2} = 27$, donc $n^2-3n-54=0$ (on multiplie par 2)',
            },
            {
              tag: 'discriminant',
              text:
                '$\\Delta = (-3)^2 - 4 \\times 1 \\times (-54)$ $= 225 = 15^2$, donc ' +
                '$n=\\dfrac{3+15}{2}=9$ ou $n=\\dfrac{3-15}{2}=-6$',
            },
          ],
          result: {
            tag: 'conclusion',
            text: 'Le polygone à 9 côtés a 27 diagonales, et c\'est le seul : la racine $-6$ est rejetée.',
          },
        },
        {
          kind: 'astuce',
          label: 'Ne garder que la racine positive',
          text:
            'L\'équation $n^2-3n-54=0$ a aussi la racine $n=-6$. Mais un nombre de côtés n\'est jamais négatif ! Seule la racine **positive** a un sens ici. L\'autre est rejetée tout de suite, sans calcul en détail.',
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'polygonDiagonals',
            sides: 9,
            summaryLabel: 'D(9) = 27 diagonales',
            caption:
              'Nonagone (9 côtés) : les 9 côtés en trait plein, les 27 diagonales en trait fin — ' +
              "$D(9)=27$, exactement l'exemple résolu ci-dessus.",
          },
        },
        { kind: 'subheading', text: 'Retrouver n : factorielles et équations combinatoires' },
        {
          kind: 'methode',
          label: 'Méthode — simplifier, puis ne garder que les solutions admissibles',
          items: [
            'Pour simplifier un quotient de factorielles, écris la plus grande comme un produit ' +
              'qui contient la plus petite : $\\dfrac{(n+1)!}{(n-1)!} = \\dfrac{(n+1) \\times n ' +
              '\\times (n-1)!}{(n-1)!}$ $= n(n+1)$.',
            'Dans une équation, remplace $C_n^p$ ou $A_n^p$ par son produit ($A_n^2 = n(n-1)$, $C_n^2 = \\dfrac{n(n-1)}{2}$). Résous, puis garde seulement les solutions **entières** avec $n \\geq p$.',
            'Si $C_n^p=C_n^q$ avec $p\\neq q$, la symétrie $C_n^k=C_n^{n-k}$ impose $p+q=n$ : ' +
              'par exemple, $C_n^3=C_n^5$ donne $n=8$.',
          ],
        },
        {
          kind: 'exemple',
          badge: 'tournoi de 45 matchs : résoudre Cₙ² = 45',
          formula:
            'Dans un tournoi, chaque équipe rencontre une fois chacune des autres. 45 matchs ont ' +
            'été joués en tout. Combien d\'équipes participent ?',
          steps: [
            {
              tag: 'traduire',
              text: 'un match = une paire d\'équipes, sans ordre : $C_n^2 = 45$, soit $\\dfrac{n(n-1)}{2} = 45$',
            },
            {
              tag: 'équation du 2e degré',
              text:
                '$n^2-n-90=0$ ; $\\Delta = 1+360 = 361 = 19^2$ ; $n=\\dfrac{1+19}{2}=10$ ou ' +
                '$n=\\dfrac{1-19}{2}=-9$',
            },
          ],
          result: { tag: 'conclusion', text: '10 équipes (la racine $-9$ est rejetée). Vérification : $C_{10}^2 = 45$.' },
        },
        {
          kind: 'entrainement',
          title: 'Factorielles et équations combinatoires',
          generatorId: '6gen101',
          description: [
            'Simplifie un quotient de factorielles. Résous Aₙ² = 56, Cₙ² = 45 ou Cₙ² + n = 21 en rejetant la solution négative. Utilise la symétrie pour Cₙ³ = Cₙ⁵.',
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 101. Factorielles et équations combinatoires »',
        },
        {
          kind: 'historique',
          titre: R`Compter des combinaisons, bien avant l'Europe`,
          text: R`Au 12e siècle, en Inde, **Bhāskara II** écrit un livre de calcul, le « Lilavati ». Il y compte les mélanges possibles de six saveurs : sucré, acide, salé, amer, piquant et astringent. Il trouve 63 mélanges d'au moins une saveur : $6 + 15 + 20 + 15 + 6 + 1$. En 1321, en Provence, **Levi ben Gershom** démontre les formules des permutations, des arrangements et des combinaisons. Il raisonne déjà d'un nombre au suivant, comme dans une récurrence.`,
        },
      ],
    },
    {
      id: 'combinaisons-repetition',
      number: 7,
      title: R`Combinaisons avec répétitions`,
      kicker: R`un groupe sans ordre où un élément peut revenir : Γₙᵖ = Cₙ₊ₚ₋₁ᵖ ; dominos, dés indiscernables`,
      titreCourt: R`Combinaisons avec répétitions`,
      partie: 'Dénombrer : les groupements',
      essentiel: [
        R`Une **combinaison avec répétition** est un groupe de $p$ éléments choisis parmi $n$ types, sans ordre, où un type peut revenir : $\Gamma_n^p = C_{n+p-1}^p$.`,
        R`Paires avec doubles, comme les dominos : $C_n^2 + n = C_{n+1}^2 = \Gamma_n^2$. Avec deux dés identiques, ces résultats ne sont pas équiprobables.`,
      ],
      enTroisPhrases: [
        R`Ici, on choisit sans ordre, et un même élément peut revenir.`,
        R`$\Gamma_n^p = C_{n+p-1}^p$ : on place $p$ étoiles parmi $n+p-1$ places.`,
        R`Avec deux dés identiques, les 21 résultats n'ont pas tous la même chance.`,
      ],
      cartes: [
        { question: 'Combien de cornets de 3 boules avec 4 parfums (répétition permise, sans ordre) ?', reponse: '$\\Gamma_4^3 = C_6^3 = 20$.' },
        { question: 'Combien de dominos différents avec les valeurs de 0 à 5 ?', reponse: '$C_6^2 + 6 = 15 + 6 = 21$.' },
        { question: R`Combien de groupes de 3 lettres parmi A, B, C, D, E, sans ordre et avec répétition ?`, reponse: R`$\Gamma_5^3 = C_7^3 = 35$.` },
      ],
      origineCartes: ['denombrementfondamental:2', 'denombrementcombine:3', null],
      origineBlocs: ['denombrementfondamental:55', 'denombrementfondamental:56', null, 'denombrementfondamental:57', 'denombrementfondamental:58', 'denombrementfondamental:59', 'denombrementfondamental:60', 'denombrementfondamental:61', 'denombrementfondamental:62', 'denombrementcombine:33', 'denombrementcombine:34', 'denombrementcombine:35', 'denombrementcombine:36', 'denombrementcombine:37', 'denombrementcombine:38', 'denombrementcombine:39', 'denombrementcombine:40', 'denombrementcombine:41', 'denombrementfondamental:67'],
      blocks: [
        { kind: 'subheading', text: 'Combinaison avec répétitions — dernier cas de la classification' },
        {
          kind: 'definition',
          label: 'Définition — combinaison avec répétition Γₙᵖ',
          items: [
            'Tu choisis $p$ éléments parmi $n$, sans tenir compte de l\'ordre. La répétition est **autorisée** : un même élément peut être choisi plusieurs fois. C\'est une combinaison avec répétition, le dernier des 6 types de groupement (tableau du point [[#choisir-groupement]]). Le résultat revient à une combinaison simple de $p$ places parmi $n+p-1$ (démonstration plus bas) : $\\Gamma_n^p = C_{n+p-1}^p = \\dfrac{(n+p-1)!}{p!\\,(n-1)!}$.',
          ],
        },
        {
          kind: 'para',
          text: R`Le symbole $\Gamma_n^p$ se lit « gamma $n$ $p$ ». La lettre $\Gamma$ est le G majuscule de l'alphabet grec.`,
        },
        {
          kind: 'exemple',
          badge: 'groupes de 3 lettres parmi 5, répétition autorisée',
          formula:
            'Avec les 5 lettres A, B, C, D et E, combien de groupes de 3 lettres peut-on former ? Une lettre peut être répétée, et l\'ordre des lettres ne compte pas.',
          steps: [
            {
              tag: 'par décomposition (3 distinctes, 2 + 1, 3 identiques)',
              text: '$C_5^3 + 2 \\times C_5^2 + C_5^1$ $= 10+2 \\times 10+5 = 35$',
            },
            { tag: 'par la formule (n = 5, p = 3)', text: '$\\Gamma_5^3 = C_{5+3-1}^3 = C_7^3 = 35$' },
          ],
          result: { tag: 'conclusion', text: '35 groupes de 3 lettres : les deux méthodes donnent le même nombre.' },
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — Γₙᵖ = Cₙ₊ₚ₋₁ᵖ, par les étoiles et les barres',
          blocks: [
            {
              kind: 'para',
              text:
                'Tu choisis $p$ éléments parmi $n$ types, avec répétition et sans ordre. Ce choix est connu dès qu\'on sait combien d\'exemplaires on prend de chaque type. Raison : **l\'ordre ne compte pas, seuls les nombres d\'exemplaires comptent**.',
            },
            {
              kind: 'para',
              text:
                'Écris ce choix avec $p$ étoiles (les éléments choisis) et $n-1$ barres (les séparations entre les $n$ types). Les étoiles avant la 1re barre sont du type 1. Celles entre la 1re et la 2e barre sont du type 2, et ainsi de suite. Prends les 5 lettres A, B, C, D, E et $p=3$. Alors $\\star\\star|\\star|||$ code A, A, B et $||\\star|\\star|\\star$ code C, D, E. **Chaque choix donne une seule rangée, et chaque rangée un seul choix.**',
            },
            {
              kind: 'para',
              text:
                'Une rangée a $p+(n-1)$ places. Elle est connue dès qu\'on connaît les $p$ places des étoiles. C\'est une **combinaison de** $p$ **places parmi** $n+p-1$.',
            },
            {
              kind: 'para',
              text:
                'Donc $\\Gamma_n^p = C_{n+p-1}^p$. Pour $n=5$ et $p=3$ : $C_7^3=35$, le même nombre que le comptage cas par cas plus haut.',
            },
          ],
        },
        {
          kind: 'piege',
          label: 'Piège classique — confondre Γₙᵖ et Cₙᵖ',
          text:
            '$C_5^3=10$ seul (sans répétition) est bien plus petit que $\\Gamma_5^3=35$ (avec répétition) ! N\'utilise jamais $C_n^p$ quand l\'énoncé dit clairement qu\'un même élément peut être répété dans le groupe.',
        },
        {
          kind: 'exemple',
          badge: 'cornets de 3 boules parmi 4 parfums',
          formula:
            'Un glacier propose 4 parfums. Tu commandes un cornet de 3 boules : un parfum peut être ' +
            'répété, et l\'ordre des boules ne compte pas. Combien de cornets différents peux-tu commander ?',
          steps: [
            { tag: 'identifier n et p', text: '$n=4$ parfums (les types), $p=3$ boules (les éléments choisis)' },
            { tag: 'sans ordre, avec répétition', text: '$\\Gamma_4^3 = C_{4+3-1}^3 = C_6^3 = 20$' },
          ],
          result: { tag: 'conclusion', text: '20 cornets différents.' },
        },
        {
          kind: 'astuce',
          label: 'Au moins un de chaque type',
          text:
            'Chaque type doit apparaître au moins une fois ($p \\geq n$) ? Donne d\'abord un exemplaire à chaque type. Il reste $p-n$ éléments à répartir librement, d\'où $\\Gamma_n^{p-n} = C_{p-1}^{p-n} = C_{p-1}^{n-1}$. Un cornet de 6 boules avec les 4 parfums présents : $C_5^3 = 10$. C\'est aussi le nombre de solutions entières plus grandes que 0 de $x_1+x_2+x_3+x_4 = 6$. Et $\\Gamma_4^6$ est le nombre de solutions positives ou nulles.',
        },
        {
          kind: 'atelier',
          tag: 'etoiles-barres-widget',
          label: 'Manipule toi-même : étoiles et barres',
          caption:
            'Glisse les barres (à la souris ou au doigt) entre les boules de glace. Chaque barre sépare deux parfums, et la répartition se lit en direct. Les p + n − 1 places sont fixes : il suffit de choisir les places des p étoiles. D\'où Γₙᵖ = Cₙ₊ₚ₋₁ᵖ répartitions. Le mode « au moins un de chaque » interdit les barres au bord ou collées.',
        },
        { kind: 'subheading', text: 'Répétition autorisée, ordre libre — séparer les doubles' },
        {
          kind: 'methode',
          items: [
            'Tu choisis 2 valeurs parmi $n$, avec répétition et sans ordre (comme les 2 faces d\'un domino). Sépare les paires de valeurs **différentes** ($C_n^2$) des paires « doubles » ($n$ possibilités, une par valeur). Tu obtiens $C_n^2+n = C_{n+1}^2$.',
            'C\'est exactement une combinaison avec répétition, vue plus haut dans ce point : $\\Gamma_n^2 = C_{n+2-1}^2 = C_{n+1}^2$. Les deux méthodes donnent le même nombre.',
          ],
        },
        {
          kind: 'exemple',
          badge: 'dominos à 6 valeurs',
          formula:
            'Chaque moitié d\'un domino porte une valeur de 0 à 5. Deux dominos sont identiques s\'ils portent les mêmes valeurs (un domino se retourne). Combien de dominos différents existe-t-il ?',
          steps: [
            { tag: 'deux valeurs différentes', text: '$C_6^2 = 15$' },
            { tag: 'doubles', text: '6 dominos (0-0, 1-1, …, 5-5)' },
            { tag: 'cas disjoints', text: '$15 + 6 = 21 = C_7^2 = \\Gamma_6^2$' },
          ],
          result: { tag: 'conclusion', text: '21 dominos différents.' },
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — Cₙ² + n = Cₙ₊₁²',
          blocks: [
            {
              kind: 'para',
              text:
                '$C_n^2 + n = \\dfrac{n(n-1)}{2} + \\dfrac{2n}{2}$ $= \\dfrac{n(n-1)+2n}{2}$. On utilise la **définition de** $C_n^2$**, puis le même dénominateur**.',
            },
            {
              kind: 'para',
              text:
                '$= \\dfrac{n(n+1)}{2} = \\dfrac{(n+1) \\times n}{2} = C_{n+1}^2$. On **met** $n$ **en évidence, puis on reconnaît** $C_{n+1}^2$.',
            },
            {
              kind: 'para',
              text:
                'Par dénombrement : ajoute une valeur imaginaire « double » aux $n$ valeurs. Choisis 2 valeurs parmi ces $n+1$. Soit tu choisis 2 vraies valeurs différentes ($C_n^2$ façons). Soit tu choisis une vraie valeur et la valeur « double » ($n$ façons : un double). **Ces deux cas sont disjoints et couvrent tout.**',
            },
          ],
        },
        {
          kind: 'piege',
          text:
            '$C_6^2=15$ seul oublie les 6 dominos « doubles » (0-0, 1-1, …, 5-5) ! Ajoute-les **toujours** à part pour retrouver le total de 21.',
        },
        { kind: 'subheading', text: 'Discernables ou indiscernables' },
        {
          kind: 'exemple',
          badge: 'résultats de 2 dés, discernables ou non',
          formula:
            'On lance deux dés à 6 faces. Combien de résultats différents peut-on noter si les dés sont de couleurs différentes (rouge et bleu) ? Et s\'ils sont identiques, impossibles à distinguer ?',
          steps: [
            {
              tag: 'dés discernables',
              text: 'l\'ordre « rouge puis bleu » compte : $6^2=36$ résultats',
            },
            {
              tag: 'dés indiscernables',
              text:
                '« 3 et 5 » et « 5 et 3 » fusionnent : $C_6^2 + 6 = 15 + 6 = 21 = C_7^2$ résultats',
            },
          ],
          result: { tag: 'conclusion', text: '36 résultats avec des dés discernables (qu\'on peut distinguer), 21 avec des dés indiscernables (qu\'on ne peut pas distinguer).' },
        },
        {
          kind: 'astuce',
          label: 'Rendre indiscernable réduit toujours le compte',
          text:
            'Réunir des cas symétriques ne peut jamais **augmenter** un dénombrement : 21 < 36 ici, et c\'est toujours le cas. Mais tous les résultats ne sont pas réunis de la même façon. Chacun des 6 doubles correspond à **un seul** résultat discernable. Chacune des 15 paires différentes correspond à **deux** résultats discernables.',
        },
        {
          kind: 'attention',
          label: 'Compter des issues n\'est pas compter des chances égales',
          text:
            'Les 21 résultats de deux dés indiscernables ne sont **pas équiprobables** : ils n\'ont pas tous la même chance de sortir. Un double comme « 3 et 3 » sort d\'une seule façon sur 36 ($\\frac{1}{36}$). Une paire comme « 3 et 5 » sort de deux façons ($\\frac{2}{36}$). Pour une probabilité, compte toujours des issues **équiprobables**. Une issue est un résultat possible de l\'expérience. Avec des dés, prends les résultats ordonnés (dés discernables). C\'est tout le problème des trois dés de Galilée (point [[#denombrementproblemes]]).',
        },
        {
          kind: 'entrainement',
          title: 'Étoiles et barres',
          generatorId: '6gen104',
          description: [
            'Boules de glace, bonbons dans des boîtes, votes, solutions entières de x₁ + … + xₙ = p. Écris la répartition avec des étoiles et des barres. Compte ensuite avec Γₙᵖ = Cₙ₊ₚ₋₁ᵖ, y compris avec au moins un objet par case.',
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 104. Étoiles et barres »',
        },
      ],
    },
    {
      id: 'choisir-groupement',
      number: 8,
      title: R`Comment aborder un exercice de dénombrement ?`,
      kicker: R`l'ordre compte-t-il ? un élément peut-il revenir ? tous les éléments ? — puis la formule`,
      titreCourt: R`Reconnaître le groupement`,
      partie: 'Dénombrer : les groupements',
      essentiel: [
        R`Avant de compter, reconnais le groupement par trois questions, dans l'ordre : l'ordre compte-t-il ? un élément peut-il revenir ? prend-on tous les éléments ?`,
        R`Tirages dans une urne : avec remise, la répétition est permise ; en notant l'ordre, le groupement est ordonné.`,
      ],
      enTroisPhrases: [
        R`Avant de calculer, on reconnaît le type de groupement.`,
        R`Pose trois questions : l'ordre, la répétition, puis tous les éléments ou non.`,
        R`Chaque suite de réponses mène à une seule formule du tableau.`,
      ],
      cartes: [
        { question: R`Quelle question faut-il se poser en premier devant un dénombrement ?`, reponse: R`L'ordre compte-t-il ? Si on échange deux éléments choisis, le résultat change-t-il ?` },
        { question: R`On tire 3 boules sans remise en notant l'ordre. Quel groupement ?`, reponse: R`Un arrangement simple : $A_n^3$.` },
        { question: R`On tire des boules avec remise, sans noter l'ordre. Quel groupement ?`, reponse: R`Une combinaison avec répétition : $\Gamma_n^p$.` },
      ],
      origineCartes: [null, null, null],
      origineBlocs: [null, 'denombrementfondamental:12', 'denombrementfondamental:13', 'denombrementfondamental:14', 'denombrementfondamental:15', 'denombrementfondamental:16', 'denombrementfondamental:17', 'denombrementfondamental:18', 'denombrementfondamental:19', null, null, null, null, 'denombrementfondamental:65'],
      blocks: [
        {
          kind: 'para',
          text: R`Les six groupements ont maintenant chacun leur formule (points [[#arrangements-simples..#combinaisons-repetition]]). Devant un exercice, le plus difficile est de choisir la bonne. Lis l'énoncé avec attention. Réponds ensuite aux questions de ce point, toujours dans le même ordre.`,
        },
        { kind: 'subheading', text: "Reconnaître le type de groupement — vue d'ensemble" },
        {
          kind: 'para',
          text:
            'Avant tout calcul, pose-toi 3 questions, toujours dans le même ordre. Elles te donnent le type exact de groupement, et donc la bonne formule. Un groupement, c\'est la façon dont on choisit les éléments : avec ou sans ordre, avec ou sans répétition.',
        },
        {
          kind: 'methode',
          label: 'Méthode — 3 questions, toujours dans cet ordre',
          items: [
            '**L\'ordre compte-t-il ?** Si tu changes l\'ordre des éléments choisis, le résultat change-t-il ?',
            '**La répétition est-elle autorisée ?** Un même élément peut-il être choisi plusieurs fois ?',
            '**Tous les** $n$ **éléments sont-ils utilisés ?** (autrement dit, $p=n$) Cette 3e question se pose seulement si l\'ordre compte. Sans ordre, seule la répétition sépare les 2 cas possibles.',
          ],
        },
        {
          kind: 'featureTable',
          headers: ['Groupement', 'Ordre', 'Répétition', 'p = n ?', 'Formule'],
          rows: [
            ['Permutation simple', 'compte', 'non', 'oui', '$P_n=n!$'],
            ['Arrangement simple', 'compte', 'non', 'non', '$A_n^p=\\dfrac{n!}{(n-p)!}$'],
            ['Permutation avec répétition', 'compte', 'oui', 'oui', '$\\dfrac{n!}{n_1! \\ldots n_r!}$'],
            ['Arrangement avec répétition', 'compte', 'oui', 'non', '$B_n^p=n^p$'],
            ['Combinaison simple', 'ne compte pas', 'non', '—', '$C_n^p=\\dfrac{n!}{p!(n-p)!}$'],
            ['Combinaison avec répétition', 'ne compte pas', 'oui', '—', '$\\Gamma_n^p=C_{n+p-1}^p$'],
          ],
        },
        {
          kind: 'astuce',
          label: 'La question 1 coupe le tableau en 2 grandes familles',
          text:
            '« L\'ordre compte » (permutation, arrangement) et « l\'ordre ne compte pas » (combinaison) forment 2 familles bien séparées. Ne mélange jamais leurs mots pour un même groupement. Les questions 2 et 3 précisent ensuite chaque famille. $A_n^p$ et $C_n^p$ (points [[#arrangements-simples,#combinaisons-simples]]) prennent une partie des éléments, sans répétition. Les 4 autres lignes couvrent les cas avec répétition et les 2 cas de permutation (points [[#arrangements-repetition,#permutations-simples,#permutations-repetition,#combinaisons-repetition]]).',
        },
        {
          kind: 'atelier',
          tag: 'ordre-repetition-widget',
          label: 'Manipule toi-même : ordre et répétition',
          caption:
            'Choisis n lettres et la longueur p des groupements : tous les groupements s\'affichent en tuiles. Quand l\'ordre compte, les mots faits des mêmes lettres sont rangés dans un même cadre. Coupe l\'ordre : chaque cadre devient une seule tuile, d\'où Aₙᵖ = Cₙᵖ × p!. Active la répétition : les cadres n\'ont plus tous la même taille. Le tableau des quatre compteurs montre alors pourquoi Γₙᵖ a sa propre formule.',
        },
        {
          kind: 'piege',
          label: 'Piège classique — distinguer choisir-et-ordonner de choisir-seulement',
          text:
            'Devant un énoncé de dénombrement (une question « combien de… ? »), pose-toi d\'abord une question. « Si je change l\'ordre des éléments choisis, le résultat change-t-il ? » Exemple : un podium (1er, 2e, 3e) → $A_n^p$. Changer l\'ordre change qui est 1er ! Un comité de 3 personnes sans rôles différents → $C_n^p$. Changer l\'ordre des 3 personnes choisies ne change rien au comité.',
        },
        {
          kind: 'intuition',
          label: 'Pizza ou tiercé ?',
          text:
            'Tu composes ta pizza avec 3 garnitures parmi 8. Peu importe si tu dis « olives, champignons, jambon » ou « jambon, olives, champignons » : c\'est **la même** pizza. L\'ordre ne compte pas → une combinaison, $C_8^3$. Un tiercé, au contraire, sépare le 1er, le 2e et le 3e cheval. Les mêmes 3 chevaux dans un autre ordre donnent un tiercé **différent**. L\'ordre compte → un arrangement, $A_8^3$. C\'est « choisir 3 parmi 8 » dans les deux cas, mais avec deux résultats très différents !',
        },
        {
          kind: 'para',
          text: R`Beaucoup d'énoncés parlent de tirages dans une urne qui contient $n$ boules numérotées. Tirer **avec remise**, c'est remettre la boule dans l'urne avant le tirage suivant. Tirer **sans remise**, c'est la garder dehors. Chaque façon de tirer correspond à un groupement.`,
        },
        {
          kind: 'featureTable',
          caption: R`Tirer p boules dans une urne de n boules numérotées : le groupement qui correspond.`,
          headers: ['Façon de tirer', 'Groupement', 'Nombre'],
          rows: [
            [R`avec remise, en notant l'ordre`, R`arrangement avec répétition`, R`$B_n^p = n^p$`],
            [R`sans remise, en notant l'ordre`, R`arrangement simple`, R`$A_n^p$`],
            [R`les $n$ boules, sans remise, en notant l'ordre`, R`permutation simple`, R`$P_n = n!$`],
            [R`sans remise, sans noter l'ordre, ou $p$ boules d'un coup`, R`combinaison simple`, R`$C_n^p$`],
            [R`avec remise, sans noter l'ordre`, R`combinaison avec répétition`, R`$\Gamma_n^p$`],
          ],
        },
        {
          kind: 'exemple',
          badge: R`reconnaître le groupement, puis compter`,
          formula: R`Pour chaque situation, réponds aux trois questions, puis compte. (a) Les podiums d'une course de 10 coureurs. (b) Les codes de 3 lettres prises parmi A, B, C, D et E, une lettre pouvant revenir. (c) Les délégations de 3 élèves dans une classe de 20. (d) Les cornets de 2 boules choisies parmi 5 parfums, un parfum pouvant revenir.`,
          steps: [
            { tag: R`(a) podiums`, text: R`l'ordre compte, sans répétition, une partie : $A_{10}^3 = 10 \times 9 \times 8 = 720$` },
            { tag: R`(b) codes`, text: R`l'ordre compte, avec répétition : $B_5^3 = 5^3 = 125$` },
            { tag: R`(c) délégations`, text: R`l'ordre ne compte pas, sans répétition : $C_{20}^3 = \dfrac{20 \times 19 \times 18}{3 \times 2 \times 1} = 1140$` },
            { tag: R`(d) cornets`, text: R`l'ordre ne compte pas, avec répétition : $\Gamma_5^2 = C_6^2 = 15$` },
          ],
          result: { tag: R`méthode`, text: R`Les trois questions, posées dans l'ordre, mènent chaque fois à une seule ligne du tableau.` },
        },
        {
          kind: 'astuce',
          label: 'Pas toujours besoin d\'une formule',
          text: R`Certains exercices se règlent avec les petites cases, un arbre ou un peu de bon sens. Par exemple, parmi 13 personnes, deux au moins sont nées le même mois. En effet, il n'y a que 12 mois. Aucune formule n'est nécessaire.`,
        },
        {
          kind: 'entrainement',
          title: 'Quelle formule ? Reconnaître le groupement',
          generatorId: '6gen100',
          description: [
            'Avant de calculer, reconnais le groupement : l\'ordre compte-t-il ? La répétition est-elle permise ? Tous les éléments sont-ils utilisés ? Choisis ensuite le bon type : arrangement, combinaison, permutation (simple, avec répétition, circulaire) ou répartition multinomiale. Puis fais le calcul.',
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 100. Quelle formule ? Reconnaître le groupement »',
        },
      ],
    },
    {
      id: 'denombrements-combines',
      number: 9,
      title: R`Dénombrements combinés et sélections contraintes`,
      kicker: R`« et » indépendant → multiplier ; « ou » exclusif → additionner ; « au moins un » → complément`,
      titreCourt: R`Dénombrements combinés`,
      partie: 'Dénombrer : les groupements',
      essentiel: [
        'Un « ET » entre choix indépendants **multiplie** ; un « OU » exclusif **additionne**.',
        '« Au moins un » se compte par le complément : total − aucun.',
        R`Un rôle à part se choisit d'abord. Deux conditions à la fois se comptent par l'inclusion-exclusion.`,
      ],
      enTroisPhrases: [
        'On compte des choix faits en plusieurs parties, avec des contraintes.',
        'Un « et » entre choix indépendants **multiplie** ; un « ou » qui exclut l\'autre **additionne**.',
        '« Au moins un » se compte par le complément : total − aucun.',
      ],
      cartes: [
        { question: 'Comités de 3 parmi 8 hommes et 6 femmes, avec au moins une femme ?', reponse: '$C_{14}^3 - C_8^3 = 364 - 56 = 308$.' },
        { question: R`Comité de 2 hommes choisis parmi 8 et 2 femmes choisies parmi 6 ?`, reponse: R`$C_8^2 \times C_6^2 = 28 \times 15 = 420$ : un « et » multiplie.` },
        { question: R`Un club de 10 membres élit 1 président et 2 vice-présidents. Combien de bureaux ?`, reponse: R`$10 \times C_9^2 = 10 \times 36 = 360$ : le président à part.` },
      ],
      origineCartes: ['denombrementcombine:2', null, null],
      origineBlocs: ['denombrementcombine:1', null, 'denombrementcombine:23', 'denombrementcombine:24', 'denombrementcombine:25', 'denombrementcombine:26', 'denombrementcombine:27', 'denombrementcombine:28', 'denombrementcombine:29', 'denombrementcombine:30', 'denombrementcombine:31', 'denombrementcombine:32', 'denombrementcombine:42', 'denombrementcombine:43', 'denombrementcombine:44', 'denombrementcombine:45', 'denombrementcombine:46', 'denombrementcombine:47', 'denombrementcombine:48', 'denombrementcombine:49', 'denombrementcombine:50', 'denombrementcombine:51', 'denombrementcombine:52', 'denombrementcombine:53', 'denombrementcombine:54', 'denombrementcombine:56'],
      blocks: [
        { kind: 'video', title: 'Dénombrement combiné et sélections contraintes (2/2) — ET / OU, dominos, dés, exclusion', youtubeId: 'TB-ZNUQoI6o' },
        {
          kind: 'para',
          text: R`Un vrai problème mélange souvent plusieurs groupements : un rôle à part, deux groupes, une personne à écarter… On le découpe alors en morceaux simples, que l'on sait compter. Puis on les assemble par un produit, une somme ou un complément.`,
        },
        { kind: 'subheading', text: "Rôles différents — quand les éléments choisis n'ont pas tous le même rôle" },
        {
          kind: 'methode',
          items: [
            'Parfois, un des $k$ éléments choisis a un **rôle particulier**. Par exemple : un président parmi des membres, une carte « pivot » dans une main. Choisis ce rôle **à part**, puis le reste par une combinaison ordinaire. Une simple $C_n^k$ oublierait que ce rôle est différent.',
          ],
        },
        {
          kind: 'exemple',
          badge: '1 président et 2 vice-présidents parmi 10',
          formula:
            'Un club de 10 membres élit un président et 2 vice-présidents ; les deux vice-présidents ' +
            'ont le même rôle. Combien de bureaux différents sont possibles ?',
          steps: [
            { tag: 'le rôle à part', text: '10 choix pour le président' },
            { tag: 'puis le reste, sans ordre', text: '2 vice-présidents parmi les 9 autres : $C_9^2 = 36$' },
            { tag: 'principe multiplicatif', text: '$10 \\times 36 = 360$' },
          ],
          result: { tag: 'conclusion', text: '360 bureaux possibles.' },
        },
        {
          kind: 'piege',
          text:
            'Écrire $C_{10}^3=120$ (« on choisit 3 personnes parmi 10 ») est faux. Le président a un rôle **différent** de celui des 2 vice-présidents ! La bonne valeur, 360, est 3 fois plus grande. Ce facteur 3 vient du choix du président parmi les 3 personnes choisies.',
        },
        { kind: 'subheading', text: 'Choix indépendants (ET) vs choix exclusifs (OU)' },
        {
          kind: 'intuition',
          label: 'Menu du jour ou carte des desserts ?',
          text:
            'Au restaurant, un menu impose une entrée **et** un plat. Chaque paire entrée-plat est un choix différent : le nombre de menus se **multiplie** (3 entrées × 4 plats = 12 menus). Pour le dessert, tu en prends un seul. Tu le prends parmi ceux du jour **ou** ceux de la carte, jamais les deux à la fois. Là, le nombre de choix s\'**additionne**. On multiplie pour un « ET » qui assemble, on additionne pour un « OU » qui exclut. C\'est exactement la logique des deux cas qui suivent.',
        },
        {
          kind: 'methode',
          items: [
            'Un « ET » entre 2 choix **indépendants** se traduit par une **multiplication**. Indépendants veut dire : un choix ne change pas les possibilités de l\'autre (2 groupes séparés, chacun apporte sa part).',
            'Un « OU » **exclusif** se traduit par une **addition**. Exclusif veut dire que les cas ne se recouvrent jamais. Par exemple : tous dans le groupe A, ou tous dans le groupe B, jamais un mélange. On dit aussi que les cas sont disjoints.',
          ],
        },
        {
          kind: 'exemple',
          badge: 'comité mixte : 2 hommes parmi 8 et 2 femmes parmi 6',
          formula:
            'Un comité compte 2 hommes choisis parmi 8 et 2 femmes choisies parmi 6. Combien de ' +
            'comités différents peut-on former ?',
          steps: [{ tag: 'ET → multiplier', text: '$C_8^2 \\times C_6^2 = 28 \\times 15 = 420$' }],
          result: { tag: 'conclusion', text: '420 comités mixtes.' },
        },
        {
          kind: 'piege',
          text:
            'Additionner $C_8^2+C_6^2=28+15=43$ pour ce même ET est faux ! À **chacun** des 28 choix d\'hommes, on peut associer chacun des 15 choix de femmes. Un ET entre choix indépendants **multiplie**. L\'addition oublie presque toutes les possibilités (43 au lieu de $28 \\times 15 = 420$).',
        },
        {
          kind: 'exemple',
          badge: '3 personnes toutes de la même section (10 ou 15 membres)',
          formula:
            'Une association a deux sections : l\'une de 10 membres, l\'autre de 15. On choisit 3 ' +
            'personnes qui doivent **toutes** appartenir à la même section. Combien de choix sont possibles ?',
          steps: [{ tag: 'OU exclusif → additionner', text: '$C_{10}^3+C_{15}^3 = 120+455 = 575$' }],
          result: { tag: 'conclusion', text: '575 choix possibles.' },
        },
        { kind: 'subheading', text: 'Sélection sous contrainte — exclusion et couple indissociable' },
        {
          kind: 'methode',
          items: [
            '2 éléments précis $X$ et $Y$ ne peuvent **jamais** être choisis ensemble (exclusion). Calcule total − (cas où $X$ et $Y$ sont **tous les deux** choisis).',
            '$X$ et $Y$ **doivent** être choisis ensemble ou pas du tout : c\'est un couple indissociable (qu\'on ne peut pas séparer). Calcule (les deux choisis) + (les deux absents) : 2 cas disjoints qui s\'additionnent.',
          ],
        },
        {
          kind: 'exemple',
          badge: 'comité de 6 parmi 20 : Xavier et Yann, ennemis puis inséparables',
          formula:
            'On forme un comité de 6 personnes parmi 20, dont Xavier et Yann. Combien de comités ' +
            'sont possibles si Xavier et Yann refusent de siéger ensemble ? Et s\'ils refusent de ' +
            'siéger l\'un sans l\'autre ?',
          steps: [
            {
              tag: 'jamais ensemble : total − les deux présents',
              text: '$C_{20}^6-C_{18}^4 = 38\\,760-3060 = 35\\,700$',
            },
            {
              tag: 'inséparables : les deux présents + les deux absents',
              text: '$C_{18}^4+C_{18}^6 = 3060+18\\,564 = 21\\,624$',
            },
          ],
          result: { tag: 'conclusion', text: '35 700 comités sans le duo, 21 624 comités avec le duo complet ou sans lui.' },
        },
        {
          kind: 'piege',
          text:
            '**Additionner** $C_{18}^4$ à $C_{20}^6$ (au lieu de le soustraire) ne retirerait rien des cas interdits ! La bonne opération retire toujours du total les cas non voulus. Elle ne les ajoute jamais. Les 2 résultats, 35 700 et 21 624, sont d\'ailleurs bien **différents**. Ce sont deux contraintes opposées, qu\'on ne peut pas échanger.',
        },
        { kind: 'subheading', text: '« Au moins un » : passer par le complément' },
        {
          kind: 'methode',
          items: [
            '« Au moins un » regroupe beaucoup de cas (exactement 1, exactement 2…). Son contraire ' +
              'n\'en a qu\'un : « aucun ». Compte donc **total − aucun**.',
            'Le contraire de « contient le chiffre 7 » est « ne contient aucun 7 ». Le contraire de « au moins une femme » est « que des hommes ».',
          ],
        },
        {
          kind: 'exemple',
          badge: 'comité de 3 avec au moins une femme',
          formula:
            'Un club compte 8 hommes et 6 femmes. Combien de comités de 3 personnes comprennent au ' +
            'moins une femme ?',
          steps: [
            { tag: 'total', text: '$C_{14}^3 = 364$ comités' },
            { tag: 'contraire : aucune femme', text: '$C_8^3 = 56$ comités d\'hommes seulement' },
            { tag: 'complément', text: '$364 - 56 = 308$' },
          ],
          result: { tag: 'conclusion', text: '308 comités comprennent au moins une femme.' },
        },
        {
          kind: 'piege',
          label: 'Piège classique — « une femme imposée, puis le reste »',
          text:
            'Choisir d\'abord une femme (6 façons), puis 2 personnes parmi les 13 autres ($C_{13}^2 = 78$) donne $6 \\times 78 = 468$. C\'est plus que les 364 comités possibles ! Un comité avec deux femmes, Anne et Béa, est compté deux fois. Une fois avec Anne « imposée » puis Béa choisie, une fois dans l\'autre sens. Le complément évite ces comptages en double.',
        },
        { kind: 'subheading', text: 'Deux conditions à la fois : l\'inclusion-exclusion' },
        {
          kind: 'methode',
          items: [
            'Tu veux compter les objets qui ont **à la fois** deux propriétés. Compte ceux qui en ratent au moins une, puis retire-les du total. Les objets qui ratent **les deux** sont comptés deux fois : rajoute-les une fois. C\'est le principe d\'inclusion-exclusion.',
            'En formule : $N(A \\text{ et } B) = \\text{total} - N(\\text{pas } A)$ $- N(\\text{pas } B)$ ' +
              '$+ N(\\text{ni } A \\text{ ni } B)$.',
          ],
        },
        {
          kind: 'exemple',
          badge: 'codes de 4 chiffres contenant un 0 et un 9',
          formula:
            'Un code de cadenas compte 4 chiffres de 0 à 9, répétitions permises. Combien de codes ' +
            'contiennent au moins un 0 et au moins un 9 ?',
          steps: [
            { tag: 'total', text: '$10^4 = 10\\,000$ codes' },
            {
              tag: 'sans 0, sans 9, ni l\'un ni l\'autre',
              text: 'sans 0 : $9^4 = 6561$ ; sans 9 : $9^4 = 6561$ ; ni 0 ni 9 : $8^4 = 4096$',
            },
            {
              tag: 'inclusion-exclusion',
              text: '$10\\,000 - 6561 - 6561 + 4096 = 974$',
            },
          ],
          result: { tag: 'conclusion', text: '974 codes contiennent au moins un 0 et au moins un 9.' },
        },
        {
          kind: 'piege',
          text:
            'Tu oublies de rajouter les 4 096 codes sans 0 **ni** 9 ? Tu obtiens $10\\,000 - 2 \\times 6561 < 0$. Ces codes ont été retirés deux fois. Ils sont partis une fois avec les codes sans 0 et une fois avec les codes sans 9.',
        },
        {
          kind: 'entrainement',
          title: 'Dénombrement combiné et sélections contraintes',
          generatorId: '6gen44',
          description: [
            'Entraîne-toi sur les répartitions multinomiales, les permutations avec répétition, les rôles différents et le ET / OU. Tu travailles aussi les combinaisons avec répétition, l\'exclusion et le couple indissociable.',
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 44. Dénombrement combiné et sélections contraintes »',
        },
        {
          kind: 'entrainement',
          title: 'Au moins un : le complément',
          generatorId: '6gen105',
          description: [
            'Choisis d\'abord la méthode la plus directe. Le contraire pour « au moins un », deux cas pour « au plus un », un produit pour « exactement ». Compte ensuite avec des combinaisons, sans compter un groupe deux fois.',
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 105. Au moins un : le complément »',
        },
      ],
    },
    {
      id: 'triangle-de-pascal',
      number: 10,
      title: R`Propriétés des Cₙᵖ et triangle de Pascal`,
      kicker: R`Cₙ⁰ = Cₙⁿ = 1, symétrie, relation de Pascal ; chemins, planche de Galton, 2ⁿ parties`,
      titreCourt: R`Triangle de Pascal`,
      partie: 'Triangle de Pascal, binôme et problèmes',
      essentiel: [
        'Relation de Pascal $C_n^k = C_{n-1}^{k-1}+C_{n-1}^k$ ; symétrie $C_n^k = C_n^{n-k}$ ; la somme d\'une ligne vaut $2^n$.',
        R`$C_n^0 = C_n^n = 1$ : chaque ligne commence et finit par 1. Ces nombres comptent aussi les chemins d'un quadrillage ou d'une planche de Galton.`,
        R`Un ensemble à $n$ éléments a $2^n$ parties.`,
      ],
      enTroisPhrases: [
        R`Le triangle de Pascal range les nombres $C_n^k$ ligne par ligne.`,
        R`Chaque nombre est la somme des deux nombres juste au-dessus de lui.`,
        R`La ligne $n$ a pour somme $2^n$ : un ensemble à $n$ éléments a $2^n$ parties.`,
      ],
      cartes: [
        { question: 'Que vaut $C_4^1 + C_4^2$ ?', reponse: '$C_5^2 = 10$ (relation de Pascal).' },
        { question: 'Combien de parties possède un ensemble à 5 éléments ?', reponse: '$2^5 = 32$.' },
        { question: 'Combien de chemins (droite ou haut) de A(0 ; 0) à B(4 ; 3) ?', reponse: '$C_7^3 = 35$.' },
        { question: R`Planche de Galton à 5 rangées : combien de chemins mènent à la case des billes parties 2 fois à droite ?`, reponse: R`$C_5^2 = 10$ chemins sur $2^5 = 32$.` },
      ],
      origineCartes: ['binomenewton:1', 'binomenewton:2', 'binomenewton:3', null],
      origineBlocs: [null, 'binomenewton:8', 'binomenewton:9', null, null, 'binomenewton:10', 'binomenewton:11', 'binomenewton:12', 'binomenewton:13', 'binomenewton:14', 'binomenewton:15', 'binomenewton:16', 'binomenewton:17', 'binomenewton:18', 'binomenewton:19', 'binomenewton:21', 'binomenewton:22', 'binomenewton:23', 'binomenewton:24', 'binomenewton:25', 'binomenewton:26', 'binomenewton:27', null, null, null, 'binomenewton:41', null],
      blocks: [
        {
          kind: 'para',
          text: R`Trois questions donnent les mêmes nombres. Combien de chemins mènent une bille à chaque case d'une planche de Galton ? Quels sont les coefficients de $(a+b)^n$ (point [[#binome-newton]]) ? Combien de sous-ensembles à $p$ éléments a un ensemble à $n$ éléments ? Chaque fois, on trouve les nombres $C_n^p$. On les range dans le triangle de Pascal.`,
        },
        { kind: 'subheading', text: 'Le triangle de Pascal' },
        {
          kind: 'definition',
          label: 'Relation de Pascal, symétrie, somme de ligne',
          items: [
            '$C_n^k = C_{n-1}^{k-1}+C_{n-1}^k$ (pour $1 \\leq k \\leq n-1$) ; $C_n^k=C_n^{n-k}$ ; ' +
              '$\\displaystyle\\sum_{k=0}^{n} C_n^k=2^n$.',
            'Le triangle de Pascal range les coefficients binomiaux ligne par ligne. Chaque coefficient est la **somme** des deux coefficients juste au-dessus : c\'est la relation de Pascal. Chaque ligne est **symétrique** : elle se lit de la même façon dans les deux sens. La somme d\'une ligne double d\'une ligne à la suivante.',
          ],
        },
        {
          kind: 'para',
          text: R`Ajoute deux faits à cette liste. D'abord, $C_n^0 = C_n^n = 1$ : chaque ligne du triangle commence et finit par 1. Ensuite, la relation de Pascal s'écrit aussi $C_n^p + C_n^{p+1} = C_{n+1}^{p+1}$, pour $p+1 \leq n$. Deux voisins d'une ligne donnent le nombre placé juste sous eux.`,
        },
        {
          kind: 'exempleLibre',
          label: R`Démonstration — Cₙ⁰ = Cₙⁿ = 1`,
          blocks: [
            { kind: 'para', text: R`Par la formule : $C_n^0 = \dfrac{n!}{0! \times n!} = 1$ et $C_n^n = \dfrac{n!}{n! \times 0!} = 1$. Raison : **par convention,** $0! = 1$.` },
            { kind: 'para', text: R`Par dénombrement : il n'y a qu'une façon de ne rien choisir, et une seule façon de tout prendre.` },
          ],
        },
        {
          kind: 'para',
          text:
            'Au point [[#binome-newton]], $k$ numérote les termes. $C_n^k$ est le nombre de façons de choisir $k$ éléments parmi $n$. C\'est aussi le coefficient du terme de rang $k+1$ du binôme.',
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — relation de Pascal, par dénombrement',
          blocks: [
            {
              kind: 'para',
              text:
                '$C_n^k$ compte les groupes de $k$ éléments choisis parmi $n$. Fixe un élément précis, par exemple le dernier. **On sépare les groupes en deux cas.**',
            },
            {
              kind: 'para',
              text:
                'Les groupes qui **contiennent** cet élément : il reste $k-1$ éléments à choisir parmi les $n-1$ autres, soit $C_{n-1}^{k-1}$ groupes. Les groupes qui **ne le contiennent pas** : les $k$ éléments sont choisis parmi les $n-1$ autres, soit $C_{n-1}^k$ groupes. Raison : la **définition de la combinaison, dans chaque cas**.',
            },
            {
              kind: 'para',
              text:
                'Chaque groupe est dans un cas et un seul : $C_n^k = C_{n-1}^{k-1} + C_{n-1}^k$. Raison : **des cas disjoints qui couvrent tout, donc on additionne**. (Il faut $1 \\leq k \\leq n-1$ pour que les deux combinaisons existent.)',
            },
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — relation de Pascal, par le calcul',
          blocks: [
            {
              kind: 'para',
              text:
                '$C_{n-1}^{k-1}+C_{n-1}^k = \\dfrac{(n-1)!}{(k-1)!(n-k)!}$ $+ \\dfrac{(n-1)!}{k!(n-1-k)!}$. On utilise la **définition de** $C_n^k$**, appliquée à** $n-1$.',
            },
            {
              kind: 'para',
              text:
                '$= \\dfrac{(n-1)! \\times k}{k!(n-k)!} + \\dfrac{(n-1)! \\times (n-k)}{k!(n-k)!}$. On met **les 2 termes au même dénominateur** $k!(n-k)!$.',
            },
            {
              kind: 'para',
              text:
                '$= \\dfrac{(n-1) ! \\times (k+n-k)}{k!(n-k)!}$ $= \\dfrac{(n-1)! \\times n}{k!(n-k)!}$ $= \\dfrac{n!}{k!(n-k)!}$. On **factorise, puis on utilise** $(n-1)! \\times n = n!$.',
            },
            {
              kind: 'para',
              text:
                'Le dernier résultat est exactement $C_n^k$. La relation de Pascal n\'est donc pas une simple remarque faite sur des nombres du triangle. C\'est une **identité** : une égalité toujours vraie. Elle est démontrée par le calcul pour tout $n \\geq 2$ et tout $k$ de 1 à $n-1$.',
            },
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Retour au § 1 — le « + p − 1 » de Γ₅³ retrouvé par la relation de Pascal',
          blocks: [
            {
              kind: 'para',
              text:
                'Au point [[#combinaisons-repetition]], on comptait les groupes de 3 lettres parmi 5, avec répétition, par $C_5^3 + 2 \\times C_5^2 + C_5^1$. Applique deux fois la relation de Pascal : $C_5^3+C_5^2 = C_6^3$ et $C_5^2+C_5^1 = C_6^2$.',
            },
            {
              kind: 'para',
              text:
                'En regroupant : $C_5^3+2 \\times C_5^2+C_5^1 = C_6^3+C_6^2$. Puis, par Pascal une 3e fois, $C_6^3+C_6^2=C_7^3 = C_{5+3-1}^3$.',
            },
            {
              kind: 'para',
              text:
                'On retrouve $\\Gamma_5^3 = C_7^3 = 35$. C\'est une vérification sur cet exemple. La démonstration générale reste celle des étoiles et des barres (point [[#combinaisons-repetition]]).',
            },
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'pascalTriangle',
            rowCount: 6,
            pascalRelation: { row: 5, index: 2 },
            caption:
              'Triangle de Pascal, lignes $n=0$ à 5 : $C_5^2=10$ (en couleur) est la somme de ' +
              '$C_4^1=4$ et $C_4^2=6$ juste au-dessus.',
          },
        },
        {
          kind: 'featureTable',
          headers: ['n', 'k=0', 'k=1', 'k=2', 'k=3', 'k=4', 'k=5', 'Somme'],
          rows: [
            ['0', '1', '', '', '', '', '', '1'],
            ['1', '1', '1', '', '', '', '', '2'],
            ['2', '1', '2', '1', '', '', '', '4'],
            ['3', '1', '3', '3', '1', '', '', '8'],
            ['4', '1', '4', '6', '4', '1', '', '16'],
            ['5', '1', '5', '10', '10', '5', '1', '32'],
          ],
        },
        {
          kind: 'historique',
          titre: 'Un triangle vieux de plusieurs siècles avant Pascal',
          text:
            'Malgré son nom, le triangle que tu viens de voir n\'a pas été découvert par **Blaise Pascal**. Vers l\'an 1000, le Persan **al-Karaji** s\'en sert déjà pour développer les puissances d\'un binôme. En Chine, **Yang Hui** le décrit en 1261 et dit qu\'il vient de **Jia Xian** (vers 1050). **Zhu Shijie** le reproduit en 1303. En Europe, il circule bien avant Pascal : chez Apianus (1527), Stifel (1544) et **Tartaglia** (1556). En Italie, on l\'appelle encore « triangle de Tartaglia ». Pascal écrit son « Traité du triangle arithmétique » en 1654 (publié en 1665). Il y étudie ses propriétés avec méthode, avec des démonstrations proches de la récurrence. Il le relie aussi aux probabilités (le « problème des partis »). C\'est un même objet, retrouvé par des peuples qui n\'avaient souvent aucun contact entre eux.',
          image: {
            src: '/images/historique/yanghui-triangle.gif',
            alt: 'Le triangle arithmétique écrit en chiffres chinois traditionnels',
            caption:
              'Le triangle tel que le reproduit Zhu Shijie en 1303 (méthode déjà décrite par ' +
              'Yang Hui en 1261) — la même relation d\'addition que le « triangle de Pascal ».',
          },
        },
        {
          kind: 'exemple',
          badge: 'les trois propriétés sur la ligne n = 5',
          formula:
            'Sur la ligne $n=5$ du triangle de Pascal, retrouve $C_5^2$ à partir de la ligne 4. Donne l\'autre coefficient de la ligne qui lui est égal. Vérifie ensuite la somme de la ligne.',
          steps: [
            { tag: 'relation de Pascal', text: '$C_5^2=C_4^1+C_4^2=4+6=10$' },
            { tag: 'symétrie', text: '$C_5^2=C_5^{5-2}=C_5^3=10$' },
            { tag: 'somme de ligne', text: '$1+5+10+10+5+1=32=2^5$' },
          ],
          result: { tag: 'conclusion', text: '$C_5^2 = C_5^3 = 10$, et la somme de la ligne 5 vaut bien $2^5 = 32$.' },
        },
        {
          kind: 'piege',
          label: 'Piège classique — mauvais partenaire de symétrie',
          text:
            '$C_5^2=C_5^4$ est **faux** ($C_5^4=5$, pas 10) ! Le bon symétrique de $C_5^2$ est $C_5^{5-2}=C_5^3$. Ce n\'est jamais $C_5^4$, obtenu en changeant l\'indice au hasard.',
        },
        {
          kind: 'atelier',
          tag: 'pascal-vivant-widget',
          label: 'Manipule toi-même : le triangle de Pascal vivant',
          caption:
            'Fais grandir le triangle jusqu\'à la ligne 15 et touche une case. Tu vois ses deux parents (relation de Pascal), sa case symétrique et la somme de sa ligne, 2ⁿ. Colorie les impairs pour voir apparaître le triangle de Sierpiński. Ou affiche le développement de (a + b)ⁿ qui utilise la ligne choisie.',
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — un ensemble à n éléments a 2ⁿ parties',
          blocks: [
            {
              kind: 'para',
              text:
                'Une partie (un sous-ensemble) d\'un ensemble $E$ à $n$ éléments, c\'est un groupe d\'éléments pris dans cet ensemble. Pour la décrire, on se demande, pour chaque élément, s\'il est dans la partie. **Il y a 2 réponses par élément : oui ou non.**',
            },
            {
              kind: 'para',
              text:
                'Les $n$ réponses sont indépendantes : il y a $2 \\times 2 \\times \\ldots \\times 2 = 2^n$ parties. Raison : le **principe multiplicatif** (la partie vide et $E$ comptent aussi).',
            },
            {
              kind: 'para',
              text:
                'Range-les selon leur nombre d\'éléments : $C_n^0$ parties à 0 élément, $C_n^1$ à 1 élément, …, $C_n^n$ à $n$ éléments. **Chaque partie est comptée une fois.** Donc $C_n^0 + C_n^1 + \\ldots + C_n^n = 2^n$ : on le prouve ainsi en comptant. Le binôme en donne une autre preuve (point [[#binome-newton]]). Sans la partie vide (au moins un élément), il en reste $2^n - 1$.',
            },
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'categoricalBarChart',
            bars: [
              { label: 'n=0', value: 1 },
              { label: 'n=1', value: 2 },
              { label: 'n=2', value: 4 },
              { label: 'n=3', value: 8 },
              { label: 'n=4', value: 16 },
              { label: 'n=5', value: 32 },
            ],
            maxValue: 32,
            xAxisLabel: 'ligne n',
            yAxisLabel: 'somme = 2ⁿ',
            caption:
              'Somme de chaque ligne du triangle de Pascal, $n=0$ à 5 : 1, 2, 4, 8, 16, 32 — elle ' +
              'double à chaque ligne suivante, exactement $2^n$.',
          },
        },
        { kind: 'subheading', text: 'Chemins dans un quadrillage' },
        {
          kind: 'methode',
          items: [
            'Prends un quadrillage de $m$ cases sur $n$. Un chemin va d\'un coin à l\'autre en avançant seulement vers la droite (D) ou vers le haut (H). Ce chemin est un mot de $m+n$ lettres, avec $m$ fois D et $n$ fois H. Il suffit de choisir les places des H : il y a $C_{m+n}^n$ chemins.',
            'Passer par un point P : (chemins jusqu\'à P) × (chemins de P à l\'arrivée). Éviter P : ' +
              'total − chemins par P.',
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'vectorPlane',
            xMin: -0.6,
            xMax: 4.6,
            yMin: -0.6,
            yMax: 4.275,
            showAxes: false,
            grid: true,
            vectors: [
              { from: { x: 0, y: 0 }, to: { x: 2, y: 0 }, tone: 'accent', arrow: false },
              { from: { x: 2, y: 0 }, to: { x: 2, y: 1 }, tone: 'accent', arrow: false },
              { from: { x: 2, y: 1 }, to: { x: 3, y: 1 }, tone: 'accent', arrow: false },
              { from: { x: 3, y: 1 }, to: { x: 3, y: 3 }, tone: 'accent', arrow: false },
              { from: { x: 3, y: 3 }, to: { x: 4, y: 3 }, tone: 'accent', arrow: false },
            ],
            points: [
              { x: 0, y: 0, label: 'A', tone: 'ink', labelPos: 'below' },
              { x: 2, y: 1, label: 'P', tone: 'good', labelPos: 'left' },
              { x: 4, y: 3, label: 'B', tone: 'ink', labelPos: 'above' },
            ],
            caption:
              'Quadrillage de 4 cases sur 3 : le chemin dessiné, DDHDHHD, passe par P. Il y a ' +
              '$C_7^3 = 35$ chemins de A à B, dont $C_3^1 \\times C_4^2 = 18$ par P.',
          },
        },
        {
          kind: 'exemple',
          badge: 'chemins de A à B : tous, par P, en évitant P',
          formula:
            'Prends un quadrillage de 4 cases de large et 3 de haut. On va du coin A(0 ; 0) au coin B(4 ; 3). On avance chaque fois d\'une case vers la droite ou vers le haut. Combien de chemins existe-t-il ? Combien passent par P(2 ; 1) ? Combien évitent P ?',
          steps: [
            { tag: 'tous les chemins', text: '7 pas dont 3 vers le haut : $C_7^3 = 35$' },
            {
              tag: 'par P : produit',
              text: 'de A à P, 3 pas dont 1 vers le haut. De P à B, 4 pas dont 2 vers le haut : $C_3^1 \\times C_4^2 = 3 \\times 6 = 18$',
            },
            { tag: 'en évitant P : complément', text: '$35 - 18 = 17$' },
          ],
          result: { tag: 'conclusion', text: '35 chemins, dont 18 par P et 17 qui évitent P.' },
        },
        {
          kind: 'astuce',
          label: 'Le triangle de Pascal est caché dans le quadrillage',
          text:
            'Écris à chaque nœud (croisement) le nombre de chemins qui y mènent depuis A. Chaque nœud reçoit la somme de son voisin de gauche et de son voisin du dessous. En effet, on y arrive par l\'un ou par l\'autre. C\'est exactement la relation de Pascal : le nœud $(i\\,;\\,j)$ porte $C_{i+j}^j$.',
        },
        { kind: 'subheading', text: R`La planche de Galton` },
        {
          kind: 'para',
          text: R`Une **planche de Galton** est une planche penchée, garnie de clous en rangées décalées. On lâche une bille en haut. À chaque rangée, elle heurte un clou et part à gauche ou à droite. Elle finit dans une des cases du bas.`,
        },
        {
          kind: 'exemple',
          badge: R`planche de Galton à 5 rangées`,
          formula: R`Une planche a 5 rangées de clous et 6 cases. La case $k$ reçoit les billes qui sont parties $k$ fois à droite ($k$ de 0 à 5). Combien de chemins mènent à chaque case ? On lâche 3 200 billes : combien en attend-on environ dans chaque case ?`,
          steps: [
            { tag: R`tous les chemins`, text: R`5 rangées, 2 choix à chaque fois : $2^5 = 32$ chemins` },
            { tag: R`vers la case k`, text: R`un chemin choisit les $k$ rangées où la bille part à droite : $C_5^k$ chemins` },
            { tag: R`ligne 5 du triangle`, text: R`$C_5^0$ à $C_5^5$ : 1, 5, 10, 10, 5 et 1 chemins` },
            { tag: R`3 200 billes`, text: R`si gauche et droite ont la même chance, chaque chemin a la probabilité $\dfrac{1}{32}$. Case 2 : $3200 \times \dfrac{10}{32} = 1000$ billes environ` },
          ],
          result: { tag: R`résultat`, text: R`environ 100, 500, 1 000, 1 000, 500 et 100 billes : beaucoup au milieu, peu sur les bords` },
          illustration: {
            kind: 'categoricalBarChart',
            bars: [
              { label: '0', value: 100, valueLabel: '100' },
              { label: '1', value: 500, valueLabel: '500' },
              { label: '2', value: 1000, valueLabel: '1 000', tone: 'good' },
              { label: '3', value: 1000, valueLabel: '1 000' },
              { label: '4', value: 500, valueLabel: '500' },
              { label: '5', value: 100, valueLabel: '100' },
            ],
            maxValue: 1100,
            xAxisLabel: 'case k (rebonds à droite)',
            yAxisLabel: 'billes attendues',
            caption: R`Sur 3 200 billes, environ $3200 \times \dfrac{C_5^k}{32}$ arrivent dans la case $k$ : la ligne 5 du triangle de Pascal, multipliée par 100.`,
          },
        },
        {
          kind: 'entrainement',
          title: 'Triangle de Pascal et propriétés',
          generatorId: '6gen102',
          description: [
            'Complète une ligne du triangle, utilise la symétrie et la relation de Pascal. Compte les parties d\'un ensemble (2ⁿ, 2ⁿ − 1…). Dis si une égalité entre coefficients est vraie ou fausse.',
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 102. Triangle de Pascal et propriétés »',
        },
        {
          kind: 'historique',
          titre: R`Galton et sa planche à billes`,
          text: R`L'Anglais **Francis Galton** (1822–1911) fait construire cette planche dans les années 1870. Il la décrit en 1889 dans son livre « Natural Inheritance » (« L'hérédité naturelle »). Galton étudie les tailles des parents et de leurs enfants. Sa planche montre pourquoi tant de mesures forment une cloche : beaucoup de valeurs au milieu, peu aux extrémités. Cette cloche, c'est la loi normale ([[6e-6h/variables-aleatoires#courbe-de-gauss]]).`,
        },
      ],
    },
    {
      id: 'binome-newton',
      number: 11,
      title: R`Binôme de Newton`,
      kicker: R`(a + b)ⁿ = ∑ Cₙᵏ · aⁿ⁻ᵏ · bᵏ — l'exposant de a décroît, celui de b croît`,
      titreCourt: R`Binôme de Newton`,
      partie: 'Triangle de Pascal, binôme et problèmes',
      // Redécoupage du 16/12/2026 (synthèses du manuel) : héritier principal de l'ancien point « binomenewton ».
      anciensIds: ['binomenewton'],
      essentiel: [
        '$(a+b)^n = \\displaystyle\\sum_{k=0}^{n} C_n^k \\times a^{n-k} \\times b^k$, de terme général $T_{k+1} = C_n^k \\times a^{n-k} \\times b^k$.',
        '$(1+\\varepsilon)^n \\approx 1+n\\varepsilon$ quand $n\\varepsilon$ est petit.',
      ],
      enTroisPhrases: [
        'Le binôme de Newton développe $(a+b)^n$ sans tout multiplier.',
        'Le terme général est $C_n^k \\times a^{n-k} \\times b^k$, pour $k$ de 0 à $n$.',
        R`Pour un terme précis, calcule seulement $T_{k+1}$, sans tout développer.`,
      ],
      cartes: [
        { question: 'Quel est le terme en $x^2$ de $(2x-1)^5$ ?', reponse: '$C_5^3 \\times (2x)^2 \\times (-1)^3 = -40x^2$.' },
        { question: R`Développe $(a+b)^3$.`, reponse: R`$a^3 + 3a^2b + 3ab^2 + b^3$ : coefficients 1, 3, 3, 1 (ligne 3 du triangle).` },
        { question: R`Combien de termes a le développement de $(a+b)^n$ ?`, reponse: R`$n+1$ termes, pour $k$ allant de 0 à $n$.` },
      ],
      origineCartes: ['binomenewton:0', null, null],
      origineBlocs: ['binomenewton:0', 'binomenewton:1', null, 'binomenewton:2', 'binomenewton:3', 'binomenewton:4', null, 'binomenewton:5', 'binomenewton:6', 'binomenewton:7', null, 'binomenewton:20', 'binomenewton:28', 'binomenewton:29', 'binomenewton:30', 'binomenewton:31', 'binomenewton:32', 'binomenewton:33', 'binomenewton:34', 'binomenewton:35', 'binomenewton:36', 'binomenewton:37', 'binomenewton:38', 'binomenewton:39', 'binomenewton:40', 'binomenewton:42'],
      blocks: [
        { kind: 'video', title: 'Binôme de Newton — formule, triangle de Pascal, terme précis, approximation', youtubeId: 'ZcnSsK93GQg' },
        {
          kind: 'definition',
          label: 'Définition — formule du binôme de Newton',
          items: [
            'Un binôme est une somme de deux termes (deux morceaux ajoutés). Développer $(a+b)^n$, c\'est l\'écrire comme une somme : ce développement a $n+1$ termes. Le coefficient d\'un terme est le nombre écrit devant les lettres. Ici, chaque coefficient est un coefficient binomial, un nombre de combinaisons : $(a+b)^n = \\displaystyle\\sum_{k=0}^{n} C_n^k \\times a^{n-k} \\times b^k$.',
            'Le rang d\'un terme est son numéro dans le développement. Le **terme général** (de rang $k+1$) est $T_{k+1}=C_n^k \\times a^{n-k} \\times b^k$. D\'un terme au suivant, l\'exposant de $a$ **diminue** ($n-k$) et celui de $b$ **augmente** ($k$).',
          ],
        },
        {
          kind: 'para',
          text: R`Le symbole $\displaystyle\sum_{k=0}^{n}$ se lit « somme pour $k$ allant de 0 à $n$ ». On remplace $k$ par 0, puis 1, 2, …, jusqu'à $n$. On additionne ensuite tous les termes obtenus.`,
        },
        {
          kind: 'historique',
          titre: 'Le binôme qui ne porte pas le nom de son premier auteur',
          text:
            'La formule que tu viens de voir, avec un exposant $n$ **entier**, était connue bien avant **Isaac Newton**. On la trouve, sous une forme ou une autre, chez des mathématiciens arabes, chinois et européens des siècles précédents. Newton apporte autre chose, vers 1665. Il ne le publie pas lui-même. Il l\'explique en 1676 dans deux lettres à Leibniz, et John Wallis l\'imprime en 1685. Cet apport va beaucoup plus loin. Newton étend la formule à des exposants **non entiers**, fractionnaires ou même négatifs. La somme finie des $C_n^k$ devient alors une somme sans fin. C\'est cette extension hardie qui porte vraiment la marque de Newton, bien plus que la formule de ce chapitre. Son nom est donc attaché à un résultat qu\'il n\'a pas trouvé le premier, mais qu\'il a beaucoup approfondi.',
          image: {
            src: '/images/historique/newton.jpg',
            alt: 'Portrait d\'Isaac Newton',
            caption: 'Isaac Newton (1642–1727), portrait par Godfrey Kneller, 1689.',
          },
        },
        {
          kind: 'piege',
          text:
            '$(a-b)^n \\neq a^n-b^n$ ! Tu ne peux **jamais** couper la puissance d\'une somme (ou d\'une différence) en puissances de chaque terme. Il faut toujours passer par le développement complet du binôme.',
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — formule du binôme, par dénombrement',
          blocks: [
            {
              kind: 'para',
              text: '$(a+b)^4 = (a+b)(a+b)(a+b)(a+b)$ : ce sont **4 facteurs identiques**.',
            },
            {
              kind: 'para',
              text:
                'Développe sans réduire. Tu obtiens 16 mots de 4 lettres ($a$ ou $b$) : un par façon de choisir un terme dans chaque facteur. Raison : le **principe multiplicatif, 2 choix × 4 facteurs =** $2^4=16$.',
            },
            {
              kind: 'para',
              text:
                'Range les 16 mots selon leur nombre de $b$. Il y a 1 mot à 0 $b$, 4 mots à 1 $b$, 6 mots à 2 $b$, 4 mots à 3 $b$, 1 mot à 4 $b$. On a **écrit les 16 mots un par un**.',
            },
            {
              kind: 'para',
              text:
                'Compte les mots qui ont exactement $i$ lettres $b$ (et $4-i$ lettres $a$). C\'est le nombre de façons de choisir les $i$ positions des $b$ parmi les 4 positions du mot : exactement $C_4^i$. Pas besoin d\'écrire les mots : 1, 4, 6, 4, 1 sont exactement $C_4^0$ à $C_4^4$. D\'où $(a+b)^4 = C_4^0a^4b^0 + C_4^1a^3b^1$ $+ C_4^2a^2b^2$ $+ C_4^3a^1b^3 + C_4^4a^0b^4$.',
            },
            {
              kind: 'para',
              text:
                'Passe à n\'importe quel $n$ : développer $(a+b)^n$ ($n$ facteurs) donne des termes $a^{n-i}b^i$. On obtient chacun en choisissant, parmi les $n$ facteurs, ceux qui donnent le $b$. Il y a $C_n^i$ façons de faire ce choix pour chaque $i$ : c\'est exactement le coefficient de la formule.',
            },
          ],
        },
        {
          kind: 'exempleLibre',
          label: R`Démonstration — formule du binôme, par récurrence`,
          blocks: [
            { kind: 'para', text: R`**Départ.** Pour $n = 1$ : $(a+b)^1 = a + b = C_1^0\,a^1b^0 + C_1^1\,a^0b^1$. La formule est vraie. Elle l'est aussi pour $n = 0$ : $(a+b)^0 = 1 = C_0^0$.` },
            { kind: 'para', text: R`**D'un entier au suivant.** Suppose la formule vraie pour un entier $k$ : $(a+b)^k = \displaystyle\sum_{i=0}^{k} C_k^i\,a^{k-i}b^i$. Montrons qu'elle est vraie pour $k+1$.` },
            { kind: 'para', text: R`On écrit $(a+b)^{k+1} = (a+b)^k \times (a+b)$. On multiplie chaque terme de la somme par $a$, puis par $b$.` },
            { kind: 'para', text: R`Pour $1 \leq i \leq k$, le terme en $a^{k+1-i}b^i$ vient de deux produits : $C_k^i\,a^{k-i}b^i \times a$ et $C_k^{i-1}\,a^{k+1-i}b^{i-1} \times b$. Son coefficient vaut donc $C_k^{i-1} + C_k^i$.` },
            { kind: 'para', text: R`Par la **relation de Pascal**, $C_k^{i-1} + C_k^i = C_{k+1}^i$. Les deux termes du bout gardent le coefficient 1 : $C_k^0 = C_{k+1}^0$ et $C_k^k = C_{k+1}^{k+1}$.` },
            { kind: 'para', text: R`On obtient $(a+b)^{k+1} = \displaystyle\sum_{i=0}^{k+1} C_{k+1}^i\,a^{k+1-i}b^i$ : la formule est vraie pour $k+1$. Elle est vraie pour 1, donc pour 2, puis pour 3… Elle est vraie pour tout entier $n$.` },
          ],
        },
        {
          kind: 'atelier',
          tag: 'mots-binome-widget',
          label: 'Manipule toi-même : les 2ⁿ mots de (a + b)ⁿ',
          caption:
            'Développe (a + b)ⁿ sans réduire. Chaque mot de n lettres a ou b dit dans quel facteur on a pris a ou b. Range les 2ⁿ mots selon leur nombre de b. Les colonnes ont pour hauteurs Cₙ⁰, Cₙ¹, …, Cₙⁿ : c\'est la ligne n du triangle de Pascal. Touche un mot pour voir à quel terme du développement il participe.',
        },
        { kind: 'subheading', text: 'Développer un binôme terme par terme' },
        {
          kind: 'exempleLibre',
          label: 'Développement complet de (2x − 1)⁵ : a = 2x, b = −1, n = 5',
          blocks: [
            {
              kind: 'para',
              text: 'Terme par terme, avec $T_{k+1}=C_5^k \\times (2x)^{5-k} \\times (-1)^k$ :',
            },
            {
              kind: 'featureTable',
              headers: ['k', 'C₅ᵏ', '(2x)⁵⁻ᵏ', '(−1)ᵏ', 'Terme'],
              rows: [
                ['0', '1', '$32x^5$', '1', '$32x^5$'],
                ['1', '5', '$16x^4$', '−1', '$-80x^4$'],
                ['2', '10', '$8x^3$', '1', '$80x^3$'],
                ['3', '10', '$4x^2$', '−1', '$-40x^2$'],
                ['4', '5', '$2x$', '1', '$10x$'],
                ['5', '1', '$1$', '−1', '$-1$'],
              ],
            },
            {
              kind: 'para',
              text:
                '$(2x-1)^5$ $= 32x^5-80x^4+80x^3$ $-40x^2+10x-1$. Vérification en $x=1$ : la somme des ' +
                '6 termes doit redonner $(2-1)^5=1$, et $32-80+80-40+10-1=1$ ✓.',
            },
          ],
        },
        {
          kind: 'exemple',
          badge: R`binôme et nombres complexes : (1 + i)⁴`,
          formula: R`La formule du binôme reste vraie avec des nombres complexes. Développe $(1+i)^4$, puis vérifie le résultat avec la formule de Moivre ([[6e-6h/nombres-complexes#formulemoivre]]).`,
          steps: [
            { tag: R`binôme, ligne 4 : 1, 4, 6, 4, 1`, text: R`$(1+i)^4 = 1 + 4i + 6i^2 + 4i^3 + i^4$` },
            { tag: R`puissances de i`, text: R`$i^2 = -1$, $i^3 = -i$ et $i^4 = 1$ : $1 + 4i - 6 - 4i + 1 = -4$` },
            { tag: R`vérification avec Moivre`, text: R`$1 + i = \sqrt{2}\,e^{i\frac{\pi}{4}}$, donc $(1+i)^4 = (\sqrt{2})^4\,e^{i\pi} = 4 \times (-1) = -4$` },
          ],
          result: { tag: R`résultat`, text: R`$(1+i)^4 = -4$ : les deux méthodes donnent le même nombre.` },
        },
        {
          kind: 'exempleLibre',
          label: "Démonstration — la somme d'une ligne vaut 2ⁿ, par le binôme",
          blocks: [
            {
              kind: 'para',
              text:
                '$(a+b)^n = \\displaystyle\\sum_{k=0}^{n} C_n^ka^{n-k}b^k$ : c\'est la **formule du binôme, cas général**.',
            },
            { kind: 'para', text: 'On remplace les deux lettres par 1 : $a=b=1$.' },
            {
              kind: 'para',
              text:
                '$(1+1)^n = \\displaystyle\\sum_{k=0}^{n} C_n^k \\times 1 \\times 1$ — **1 élevé ' +
                'à toute puissance vaut 1**.',
            },
            {
              kind: 'para',
              text:
                'Le côté gauche de l\'égalité devient $2^n$. Le côté droit devient exactement la somme des coefficients de la ligne $n$. D\'où $C_n^0+C_n^1+\\ldots+C_n^n=2^n$.',
            },
          ],
        },
        { kind: 'subheading', text: 'Trouver un terme précis sans tout développer' },
        {
          kind: 'methode',
          items: [
            'Tu cherches le coefficient d\'un terme précis (un rang $k$ donné, ou une puissance de $x$) ? Pas besoin de développer les $n+1$ termes. Calcule directement $T_{k+1}=C_n^k \\times a^{n-k} \\times b^k$ pour ce seul $k$.',
          ],
        },
        {
          kind: 'exemple',
          badge: 'terme en x² de (2x − 1)⁵',
          formula: 'Sans tout développer, donne le terme en $x^2$ de $(2x-1)^5$.',
          steps: [
            { tag: 'exposant de x', text: 'dans $T_{k+1}$, l\'exposant de $x$ est $5-k$ : $5-k=2$, soit $k=3$' },
            {
              tag: 'terme de rang 4',
              text: '$T_4 = C_5^3 \\times (2x)^2 \\times (-1)^3$ $= 10 \\times 4x^2 \\times (-1) = -40x^2$',
            },
          ],
          result: { tag: 'conclusion', text: 'Le terme en $x^2$ est $-40x^2$ (coefficient $-40$).' },
        },
        {
          kind: 'piege',
          label: "Piège classique — confondre k avec l'exposant de x",
          text:
            'L\'erreur classique : prendre directement $k=2$ parce qu\'on cherche $x^2$ ! L\'exposant de $x$ est $5-k$, **pas** $k$. Avec $k=2$, tu obtiendrais en fait le terme en $x^3$ (coefficient 80), pas celui en $x^2$.',
        },
        {
          kind: 'exemple',
          badge: 'terme indépendant de x dans (x² − 2/x)⁶',
          formula:
            'Dans le développement de $\\left(x^2-\\dfrac{2}{x}\\right)^6$, existe-t-il un terme indépendant de $x$, autrement dit un terme sans $x$ ? Si oui, que vaut-il ?',
          steps: [
            {
              tag: 'terme général',
              text:
                '$T_{k+1} = C_6^k \\,(x^2)^{6-k} \\left(-\\dfrac{2}{x}\\right)^k$, soit ' +
                '$T_{k+1} = C_6^k \\,(-2)^k\\, x^{12-3k}$ (exposant de $x$ : $2(6-k)-k$)',
            },
            { tag: 'exposant de x nul', text: '$12-3k=0$, donc $k=4$ (entier entre 0 et 6 : il existe)' },
            { tag: 'valeur', text: '$T_5 = C_6^4 \\times (-2)^4 = 15 \\times 16 = 240$' },
          ],
          result: {
            tag: 'conclusion',
            text:
              'Le terme indépendant vaut 240. Avec l\'exposant 5, $10-3k=0$ n\'a pas de solution ' +
              'entière : $\\left(x^2-\\frac{2}{x}\\right)^5$ n\'a pas de terme indépendant.',
          },
        },
        {
          kind: 'piege',
          text:
            'N\'oublie ni le signe ni la puissance du coefficient. $\\left(-\\frac{2}{x}\\right)^k$ donne $(-2)^k$, pas $-2$, et donne $x^{-k}$. L\'exposant de $x$ vaut donc $2(6-k) - k$, pas $6-k$.',
        },
        { kind: 'subheading', text: 'Valeur approchée grâce au binôme, pour ε petit' },
        {
          kind: 'methode',
          items: [
            'Prends $\\varepsilon$ petit, plus précisément avec $n\\varepsilon$ petit. Alors seul le **premier** terme utile du développement ($k=1$) compte vraiment. Les termes suivants ($\\varepsilon^2$, $\\varepsilon^3$, …) deviennent vite tout petits, et on peut les oublier : $(1+\\varepsilon)^n \\approx 1+n\\varepsilon$.',
          ],
        },
        {
          kind: 'exemple',
          badge: 'valeur approchée de 1,01⁴ sans calculatrice',
          formula: 'Donne, sans calculatrice, une valeur approchée de $1{,}01^4$.',
          steps: [
            {
              tag: 'approximation',
              text: 'avec $\\varepsilon=0{,}01$ et $n=4$ : $(1+0{,}01)^4 \\approx 1+4 \\times 0{,}01 = 1{,}04$',
            },
          ],
          result: { tag: 'résultat', text: 'Une valeur approchée très proche de la valeur exacte $1{,}01^4 \\approx 1{,}0406$.' },
        },
        {
          kind: 'astuce',
          label: '« Négligeable » ne veut jamais dire « nul »',
          text:
            'Le terme suivant, $C_4^2 \\times 0{,}01^2 = 0{,}0006$, n\'est **pas** égal à 0. Il est juste assez petit pour être oublié. C\'est pour cela que 1,04 est une **valeur approchée** (proche) et non la valeur **exacte** (1,0406…) de $1{,}01^4$.',
        },
        {
          kind: 'attention',
          label: 'Quand nε n\'est plus petit, l\'approximation échoue',
          text:
            'Avec $\\varepsilon=0{,}01$ mais $n=100$, $n\\varepsilon = 1$ n\'est plus petit. On a $1+n\\varepsilon = 2$, alors que $1{,}01^{100} \\approx 2{,}705$. Les termes en $\\varepsilon^2$, $\\varepsilon^3$… ne sont plus tout petits ($C_{100}^2 \\times 0{,}01^2 \\approx 0{,}495$ à lui seul).',
        },
        {
          kind: 'atelier',
          tag: 'approximation-binome-widget',
          label: 'Manipule toi-même : (1 + ε)ⁿ ≈ 1 + nε',
          caption:
            'Règle n et ε. La valeur exacte de (1 + ε)ⁿ, la valeur approchée 1 + nε et l\'erreur s\'affichent, avec les premiers termes du développement. Tant que nε est petit, la courbe colle à la droite. Essaie 1,01¹⁰⁰ : 1 + nε = 2, alors que la valeur exacte vaut environ 2,705.',
        },
        {
          kind: 'entrainement',
          title: 'Binôme de Newton',
          generatorId: '6gen45',
          description: [
            'Entraîne-toi sur le développement complet, le terme général et le triangle de Pascal. Tu cherches aussi un terme précis sans tout développer, et une valeur approchée pour ε petit.',
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 45. Binôme de Newton »',
        },
        {
          kind: 'entrainement',
          title: 'Terme indépendant',
          generatorId: '6gen107',
          description: [
            'Écris l\'exposant de x dans le terme général. Trouve le rang k qui le rend nul (ou montre qu\'il n\'y en a pas). Calcule ensuite le terme indépendant.',
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 107. Terme indépendant »',
        },
      ],
    },
    {
      id: 'denombrementproblemes',
      number: 12,
      title: 'Dénombrement combinatoire pur : problèmes',
      kicker: 'identifier chaque étape, puis multiplier les étapes indépendantes',
      titreCourt: 'Problèmes de dénombrement',
      partie: 'Triangle de Pascal, binôme et problèmes',
      essentiel: [
        'Repère chaque étape, calcule son nombre de choix, puis **multiplie** les étapes indépendantes.',
        'Pour une probabilité, compte des issues **équiprobables** (qui ont la même chance). Avec trois dés, 25 triplets ordonnés donnent 9 et 27 donnent 10.',
      ],
      enTroisPhrases: [
        'On résout des problèmes où l\'on compte toutes les possibilités.',
        'Découpe en choix successifs, compte chacun, puis **multiplie** les choix indépendants.',
        'Pour une probabilité, compte des issues **équiprobables**, comme des triplets ordonnés de dés.',
      ],
      cartes: [
        { question: 'Combien de mains « carré » de 5 cartes dans un jeu de 32 cartes ?', reponse: '$(8 \\times C_4^4) \\times (7 \\times 4) = 224$.' },
        { question: 'Avec trois dés, combien de triplets ordonnés donnent la somme 9 ? Et 10 ?', reponse: '25 et 27, sur $6^3 = 216$.' },
        { question: 'Combien de réglages pour 3 curseurs à 4 positions chacun ?', reponse: '$4^3 = 64$ (base : les positions ; exposant : les curseurs).' },
      ],
      utilise: [
        { cible: '6e-6h/probabilites#equiprobabilite', poids: 'utile', rappel: '$P(A)$ mesure la chance que $A$ se réalise : $0 \\leq P(A) \\leq 1$ et $P(\\bar{A})=1-P(A)$. En situation d\'**équiprobabilité** : $P(A) = \\dfrac{\\text{nombre de cas favorables}}{\\text{nombre de cas possibles}}$ — toujours à vérifier avant de compter.' },
      ],
      blocks: [
        { kind: 'video', title: 'Dénombrement combinatoire pur : problèmes — mains de poker, sommes de trois dés, réemplois', youtubeId: 'OZA48JH9GUM' },
        {
          kind: 'para',
          text:
            'Les problèmes classiques de dénombrement mélangent souvent **plusieurs** outils déjà vus : principe multiplicatif, multinomiale, répétition. Ils se font en 2 étapes ou plus. La méthode reste la même. Repère chaque étape et calcule son nombre de choix. Puis **multiplie** entre elles les étapes indépendantes.',
        },
        { kind: 'subheading', text: 'Mains de poker — jeu à 32 cartes (8 hauteurs × 4 couleurs)' },
        {
          kind: 'methode',
          label: 'Méthode — 2 étapes : la combinaison spéciale, puis le reste de la main',
          items: [
            'Étape 1 : choisis la ou les hauteurs répétées **et** leurs couleurs.',
            'Étape 2 : complète la main avec des cartes de hauteurs **encore disponibles**. Les hauteurs utilisées à l\'étape 1 ne le sont plus.',
          ],
        },
        {
          kind: 'exemple',
          badge: 'mains « carré » : 4 cartes de même hauteur et 1 autre',
          formula:
            'On distribue 5 cartes d\'un jeu de 32 cartes (8 hauteurs, du 7 à l\'as, en 4 couleurs). Combien de mains contiennent un carré, autrement dit les 4 cartes d\'une même hauteur ?',
          steps: [
            { tag: 'étape 1 : la hauteur du carré', text: '8 hauteurs, et les 4 couleurs sont imposées : $8 \\times C_4^4 = 8$' },
            { tag: 'étape 2 : la 5e carte', text: 'une des 7 autres hauteurs, dans une des 4 couleurs : $7 \\times 4 = 28$' },
          ],
          result: { tag: 'conclusion', text: '$8 \\times 28 = 224$ mains « carré ».' },
        },
        {
          kind: 'exempleLibre',
          label: 'Toutes les mains de poker à 32 cartes, classées par répétition des hauteurs',
          blocks: [
            {
              kind: 'para',
              text:
                'Même méthode pour chaque catégorie. D\'abord les hauteurs répétées et leurs couleurs. Puis les cartes seules, de hauteurs encore libres.',
            },
            {
              kind: 'featureTable',
              headers: ['Catégorie', 'Calcul', 'Mains'],
              rows: [
                ['carré', '$(8 \\times C_4^4) \\times (7 \\times 4)$', '$224$'],
                ['full', '$(8 \\times C_4^3) \\times (7 \\times C_4^2)$', '$1344$'],
                ['brelan', '$(8 \\times C_4^3) \\times (C_7^2 \\times 4^2)$', '$10\\,752$'],
                ['deux paires', '$(C_8^2 \\times (C_4^2)^2) \\times (6 \\times 4)$', '$24\\,192$'],
                ['une paire', '$(8 \\times C_4^2) \\times (C_7^3 \\times 4^3)$', '$107\\,520$'],
                ['aucune hauteur répétée', '$C_8^5 \\times 4^5$', '$57\\,344$'],
              ],
            },
            {
              kind: 'para',
              text:
                'Chaque main est dans une catégorie et une seule. Vérification : ' +
                '$224 + 1344 + 10\\,752$ $+\\,24\\,192 + 107\\,520$ $+\\,57\\,344 = 201\\,376$, ' +
                'et $C_{32}^5 = 201\\,376$ : le total de toutes les mains.',
            },
          ],
        },
        {
          kind: 'piege',
          label: 'Piège classique — oublier des mains ou en compter deux fois',
          text:
            'Un classement en catégories se vérifie toujours par la somme. Si les catégories ne redonnent pas $C_{32}^5 = 201\\,376$, une main est oubliée ou comptée deux fois. Par exemple, un full compté aussi comme brelan. Le classement donne un **constat chiffré** : 224 carrés, 1 344 fulls, 10 752 brelans, 24 192 doubles paires, 107 520 paires. Il reste 57 344 mains sans répétition : c\'est plus que les brelans et les doubles paires réunis.',
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'categoricalBarChart',
            orientation: 'horizontal',
            scale: 'log',
            logMin: 2,
            bars: [
              { label: 'Carré', value: 224, valueLabel: '224' },
              { label: 'Full', value: 1344, valueLabel: '1 344' },
              { label: 'Brelan', value: 10752, valueLabel: '10 752' },
              { label: 'Deux paires', value: 24192, valueLabel: '24 192' },
              { label: 'Une paire', value: 107520, valueLabel: '107 520', tone: 'good' },
              { label: 'Sans répétition', value: 57344, valueLabel: '57 344' },
              { label: 'Total C₃₂⁵', value: 201376, valueLabel: '201 376', tone: 'faint' },
            ],
            maxValue: 201376,
            footnote: 'échelle logarithmique',
            caption:
              'Les 6 catégories de mains, sur une échelle logarithmique (pour voir à la fois les petits et les grands nombres). On lit 224, 1 344, 10 752, 24 192, 107 520 et 57 344. Leur somme est le total de 201 376 mains possibles.',
          },
        },
        {
          kind: 'atelier',
          tag: 'mains-poker-widget',
          label: 'Manipule toi-même : mains de poker',
          caption:
            'Tire une main de 5 cartes dans le jeu de 32. Elle est classée (carré, full, brelan, deux paires, paire, sans paire), avec le calcul en deux étapes de sa catégorie. Simule ensuite 10 000 mains : les fréquences observées se rapprochent des probabilités exactes. Les six nombres de mains remplissent exactement les 201 376 mains possibles.',
        },
        {
          kind: 'application',
          titre: 'Calculer ses (vraies) chances de gagner au loto',
          image: {
            src: '/images/application/lottery-balls.jpg',
            alt: 'Boules numérotées dans un tambour de loterie',
            caption: 'elizaIO, CC BY-SA 2.0, via Wikimedia Commons.',
          },
          illustrations: [
            {
              kind: 'categoricalBarChart',
              scale: 'log',
              logMin: 3,
              bars: [
                { label: 'foudre (une vie)', value: 15300, valueLabel: '1⁄15 300', tone: 'faint' },
                { label: 'loto (1 grille)', value: 8145060, valueLabel: '1⁄8 145 060', tone: 'accent' },
              ],
              xAxisLabel: 'événement',
              yAxisLabel: '« 1 chance sur... »',
              footnote: 'échelle logarithmique',
              caption: 'Gagner au loto avec une seule grille : une chance sur $C_{45}^6 \\approx$ 8,1 millions. C\'est environ 530 fois moins probable qu\'être frappé par la foudre au cours d\'une vie (environ 1 chance sur 15 300).',
            },
          ],
          text:
            'Prends un loto où tu coches 6 numéros parmi 45. Comme pour les mains de poker, gagner revient à choisir une **combinaison** précise parmi toutes les combinaisons possibles. L\'ordre de sortie des numéros ne compte pas. Le nombre total de grilles possibles est $C_{45}^6$, soit plus de 8 millions. Une seule de ces grilles rapporte le gros lot. Avec une seule grille, ta probabilité de gagner est donc $1/C_{45}^6$. Ce nombre est si petit qu\'il vaut mieux le comparer à autre chose. Par exemple, la probabilité d\'être frappé par la foudre au cours d\'une vie est d\'environ 1 sur 15 300. Le loto est environ 530 fois moins probable. C\'est ce calcul de dénombrement, et pas une « intuition » sur la chance, qui permet de fixer les gains. Les loteries choisissent ainsi des gains qui collent avec le total des mises.',
          domaines: ['Jeux', 'Statistiques'],
        },
        { kind: 'subheading', text: 'Le problème des trois dés de Galilée (vers 1620)' },
        {
          kind: 'definition',
          label: "L'énigme historique",
          items: [
            'Avec 3 dés à 6 faces, les sommes 9 et 10 s\'écrivent chacune de 6 façons, sans compter l\'ordre. Ce sont des **décompositions** en 3 valeurs de 1 à 6. Les joueurs de Florence pensaient donc que ces deux sommes avaient la même chance. L\'expérience montrait le contraire. Galilée résout l\'énigme en comptant les **triplets ordonnés** au lieu des décompositions. Un triplet ordonné est une liste de 3 valeurs dans un ordre précis : 1er dé, 2e dé, 3e dé. Trois valeurs différentes donnent $3!=6$ triplets ordonnés. Une paire de valeurs identiques n\'en donne que 3. Trois valeurs identiques n\'en donnent qu\'1 seul.',
          ],
        },
        {
          kind: 'intuition',
          label: 'Ce que tu sais déjà',
          text:
            'Ce problème se pose aussi en probabilités ([[6e-6h/probabilites#equiprobabilite]]). Avec 3 dés équilibrés, les 216 triplets ordonnés sont équiprobables. On trouve $P(\\text{somme}=9) = \\frac{25}{216}$ contre $P(\\text{somme}=10) = \\frac{27}{216}$. Ici, on refait le comptage avec les outils du chapitre : combien d\'ordres pour chaque décomposition ?',
        },
        {
          kind: 'featureTable',
          headers: ['Partition (somme = 9)', 'Arrangements', 'Partition (somme = 10)', 'Arrangements'],
          rows: [
            ['{1;2;6}', '6', '{1;3;6}', '6'],
            ['{1;3;5}', '6', '{1;4;5}', '6'],
            ['{1;4;4}', '3', '{2;2;6}', '3'],
            ['{2;2;5}', '3', '{2;3;5}', '6'],
            ['{2;3;4}', '6', '{2;4;4}', '3'],
            ['{3;3;3}', '1', '{3;3;4}', '3'],
            ['Total', '25', 'Total', '27'],
          ],
        },
        {
          kind: 'exemple',
          badge: 'somme 9 ou somme 10 avec trois dés',
          formula:
            'On lance trois dés. Les sommes 9 et 10 s\'écrivent chacune de 6 façons sans tenir ' +
            'compte de l\'ordre. Laquelle des deux sommes a le plus de chances de sortir ?',
          steps: [
            {
              tag: 'issues équiprobables',
              text: 'les triplets ordonnés (1er, 2e, 3e dé) : $6^3 = 216$, tous de même probabilité',
            },
            {
              tag: 'ordres par décomposition',
              text: '3 valeurs différentes : $3! = 6$ ; une paire : 3 ; trois valeurs égales : 1',
            },
            {
              tag: 'totaux',
              text: 'somme 9 : $6+6+3+3+6+1 = 25$ ; somme 10 : $6+6+3+6+3+3 = 27$',
            },
          ],
          result: {
            tag: 'résultat',
            text:
              '25 triplets ordonnés pour la somme 9, contre 27 pour la somme 10. Obtenir 10 avec 3 dés est donc **un peu** plus probable qu\'obtenir 9. Cet écart ne se voit pas si l\'on compte seulement les 6 décompositions de chaque somme. Il apparaît quand on compte les triplets **ordonnés**.',
          },
        },
        {
          kind: 'piege',
          text:
            'Un triplet aux trois valeurs identiques, comme {3;3;3}, ne donne qu\'**un seul** triplet ordonné ($3!/3!=1$). Il n\'en donne jamais 6, comme un triplet aux 3 valeurs différentes ! Échanger des dés qui montrent tous la même valeur ne change rien au résultat observé.',
        },
        {
          kind: 'astuce',
          label: 'Une symétrie pour vérifier',
          text:
            'Remplace chaque face $v$ par $7-v$ (la face opposée). Un triplet de somme $s$ devient un triplet de somme $21-s$, et inversement. Les sommes $s$ et $21-s$ ont donc toujours le même nombre de triplets ordonnés. Ainsi 10 et 11 en ont 27 chacune, 9 et 12 en ont 25 chacune.',
        },
        {
          kind: 'historique',
          titre: 'Galilée et les joueurs florentins',
          text:
            'Vers 1620, des joueurs de Florence s\'étonnent. Avec trois dés, la somme 10 sort plus souvent que la somme 9, alors que chacune s\'écrit de 6 façons. **Galilée**, mathématicien de la cour de Toscane, répond dans un court texte : « Sur les découvertes faites aux dés ». Il fait la liste des 216 issues ordonnées. Il montre que la somme 10 en compte 27, contre 25 pour la somme 9. L\'écart est minuscule : seuls des joueurs qui jouaient très souvent avaient pu le remarquer. C\'est un des premiers calculs de probabilités fondés sur un comptage d\'issues équiprobables. Il arrive une trentaine d\'années avant les lettres échangées par Pascal et Fermat (1654).',
          image: {
            src: '/images/historique/galilee.jpg',
            alt: 'Portrait de Galilée',
            caption: 'Galilée (1564–1642), portrait par Justus Sustermans, 1636.',
          },
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'categoricalBarChart',
            bars: [
              { label: 'Somme = 9', value: 25, valueLabel: '25' },
              { label: 'Somme = 10', value: 27, valueLabel: '27', tone: 'good' },
            ],
            maxValue: 30,
            colorValueLabels: true,
            yAxisLabel: 'triplets ordonnés',
            caption:
              '25 triplets ordonnés donnent la somme 9, contre 27 pour la somme 10. Malgré 6 décompositions de chaque côté, la somme 10 reste un peu plus probable.',
          },
        },
        { kind: 'subheading', text: 'Autres réemplois — multinomiale et répétition' },
        {
          kind: 'exemple',
          badge: '12 objets dans 3 boîtes numérotées de 6, 4 et 2 places',
          formula:
            'On range 12 objets différents dans 3 boîtes numérotées qui contiennent exactement 6, 4 ' +
            'et 2 objets. Combien de rangements sont possibles ?',
          steps: [
            { tag: 'groupes nommés de tailles fixées', text: 'même principe que des personnes réparties en groupes : la multinomiale' },
            { tag: 'calcul', text: '$\\dfrac{12!}{6! \\times 4! \\times 2!}$ $= C_{12}^6 \\times C_6^4 \\times C_2^2$ $= 924 \\times 15 \\times 1 = 13\\,860$' },
          ],
          result: { tag: 'conclusion', text: '13 860 rangements.' },
        },
        {
          kind: 'exemple',
          badge: '3 curseurs réglables sur 4 positions',
          formula:
            'Une table de mixage a 3 curseurs, chacun réglable sur 4 positions. Combien de réglages ' +
            'sont possibles ? Et si les 3 curseurs doivent être sur des positions toutes différentes ?',
          steps: [
            {
              tag: 'répétition autorisée',
              text: 'chaque curseur garde ses 4 positions : $4^3=64$ réglages (base : les positions, exposant : les curseurs)',
            },
            {
              tag: 'positions toutes différentes',
              text: '$A_4^3=4 \\times 3 \\times 2=24$ réglages',
            },
          ],
          result: { tag: 'conclusion', text: '64 réglages en tout, dont 24 avec des positions toutes différentes.' },
        },
        {
          kind: 'piege',
          text:
            '$3^4=81$ inverse la base et l\'exposant : ça n\'a rien à voir avec $4^3=64$ ! La base est toujours le nombre de **positions**. L\'exposant est toujours le nombre d\'**éléments** (ici, les curseurs), jamais l\'inverse.',
        },
        {
          kind: 'entrainement',
          title: 'Dénombrement combinatoire pur — problèmes',
          generatorId: '6gen46',
          description: [
            'Entraîne-toi sur les mains de poker à 32 cartes et le problème des trois dés de Galilée. Tu travailles aussi les répartitions en groupes et les réglages avec répétition.',
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 46. Dénombrement combinatoire pur — problèmes »',
        },
        {
          kind: 'entrainement',
          title: 'Chemins dans un quadrillage',
          generatorId: '6gen106',
          description: [
            'Compte les chemins les plus courts sur un quadrillage. Va de A à B, en passant par un point ou en évitant un point fermé.',
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 106. Chemins dans un quadrillage »',
        },
      ],
    },
    {
      id: 'probabilitehypergeometrique',
      number: 13,
      title: 'Probabilité hypergéométrique et séquence exacte (tirage sans remise)',
      kicker: 'succès parmi les succès × échecs parmi les échecs ÷ tous les tirages — sans remise',
      titreCourt: 'Tirages sans remise',
      partie: 'Des comptages aux probabilités',
      essentiel: [
        '$P(k) = \\dfrac{C_K^k \\times C_{N-K}^{n-k}}{C_N^n}$ pour un tirage **sans remise** ; le dénominateur est toujours $C_N^n$.',
        'Une séquence précise (un ordre donné) se calcule par un produit de fractions. La composition regroupe toutes les séquences qui y mènent.',
      ],
      enTroisPhrases: [
        'On calcule une probabilité pour des tirages **sans remise**.',
        '$P(k) = \\dfrac{C_K^k \\times C_{N-K}^{n-k}}{C_N^n}$ ; le dénominateur est toujours $C_N^n$.',
        'Une séquence précise, dans un ordre donné, se calcule par un produit de fractions.',
      ],
      cartes: [
        { question: 'Lot de 20 pièces, dont 6 défectueuses ; on en prélève 5 sans remise. $P$(exactement 2 défectueuses) ?', reponse: '$\\dfrac{C_6^2 \\times C_{14}^3}{C_{20}^5} = \\dfrac{5460}{15\\,504} \\approx 0{,}352$.' },
        { question: 'Urne à 5 rouges et 5 bleues, 3 tirages sans remise : $P$(R, R, B dans cet ordre) ? Et $P$(2 R et 1 B) ?', reponse: '$\\dfrac{5}{36}$, puis $3 \\times \\dfrac{5}{36} = \\dfrac{5}{12}$.' },
        { question: 'Probabilité de deviner l\'ordre exact de 4 lettres tirées sans remise parmi 9 ?', reponse: '$\\dfrac{1}{A_9^4} = \\dfrac{1}{3\\,024}$.' },
      ],
      utilise: [
        { cible: '6e-6h/probabilites#equiprobabilite', poids: 'indispensable', rappel: '$P(A)$ mesure la chance que $A$ se réalise : $0 \\leq P(A) \\leq 1$ et $P(\\bar{A})=1-P(A)$. En situation d\'**équiprobabilité** : $P(A) = \\dfrac{\\text{nombre de cas favorables}}{\\text{nombre de cas possibles}}$ — toujours à vérifier avant de compter.' },
      ],
      blocks: [
        { kind: 'video', title: 'Probabilité hypergéométrique (tirage sans remise)', youtubeId: 'Kd667QJndTc' },
        {
          kind: 'definition',
          label: 'Définition — loi hypergéométrique',
          items: [
            'Une population de $N$ éléments (l\'ensemble dans lequel on tire) contient $K$ « succès » : les éléments qui t\'intéressent. Tu en tires $n$ **sans remise** : un élément tiré ne revient pas, donc le contenu change à chaque tirage. La probabilité d\'obtenir exactement $k$ succès est $P(k) = \\dfrac{C_K^k \\times C_{N-K}^{n-k}}{C_N^n}$. C\'est la loi hypergéométrique.',
            'Au numérateur : les succès **choisis** parmi les succès ($C_K^k$) × les échecs choisis parmi les échecs ($C_{N-K}^{n-k}$). Un échec, c\'est un élément qui n\'est pas un succès. Au dénominateur : **tous** les tirages possibles de $n$ éléments, $C_N^n$. Ce n\'est jamais $C_N^k$.',
            'Parfois $k > K$ (plus de succès demandés qu\'il n\'y en a) ou $n-k > N-K$ (plus d\'échecs demandés qu\'il n\'y en a). Le numérateur est alors nul, car $C_K^k = 0$ dès que $k > K$. Donc $P(k) = 0$ : l\'événement demandé (ce qu\'on veut obtenir) est impossible.',
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — la formule de la loi hypergéométrique',
          blocks: [
            {
              kind: 'para',
              text:
                'Tirer $n$ éléments sans remise, sans tenir compte de l\'ordre, c\'est choisir une partie à $n$ éléments parmi $N$. Il y a $C_N^n$ tirages possibles, tous équiprobables. C\'est une **combinaison**. On peut oublier l\'ordre : il ne joue aucun rôle, ni dans l\'événement ni dans les cas possibles.',
            },
            {
              kind: 'para',
              text:
                'Un tirage favorable contient $k$ succès choisis parmi les $K$ succès ($C_K^k$ façons). Il contient **aussi** $n-k$ échecs choisis parmi les $N-K$ échecs ($C_{N-K}^{n-k}$ façons). Cela fait $C_K^k \\times C_{N-K}^{n-k}$ tirages favorables. Raison : le **principe multiplicatif**.',
            },
            {
              kind: 'para',
              text:
                'Les cas sont équiprobables, donc $P(k) = \\dfrac{\\text{cas favorables}}{\\text{cas possibles}} = \\dfrac{C_K^k \\times C_{N-K}^{n-k}}{C_N^n}$. C\'est la **définition de la probabilité d\'un événement** ([[6e-6h/probabilites#equiprobabilite]]).',
            },
          ],
        },
        { kind: 'subheading', text: 'Calculer une probabilité hypergéométrique' },
        {
          kind: 'exemple',
          badge: 'contrôle de 5 pièces dans un lot de 20 dont 6 défectueuses',
          formula:
            'Un lot de 20 pièces contient 6 pièces défectueuses (qui ont un défaut). Un contrôleur prend 5 pièces au hasard, sans remise. Quelle est la probabilité qu\'exactement 2 des 5 pièces soient défectueuses ?',
          steps: [
            { tag: 'paramètres', text: '$N=20$ pièces, $K=6$ défectueuses (les « succès »), $n=5$ prélevées, $k=2$' },
            {
              tag: 'formule',
              text: '$P(2) = \\dfrac{C_6^2 \\times C_{14}^3}{C_{20}^5}$ $= \\dfrac{15 \\times 364}{15\\,504} = \\dfrac{5460}{15\\,504}$',
            },
          ],
          result: { tag: 'conclusion', text: '$P(2) = \\dfrac{5460}{15\\,504} \\approx 0{,}352$.' },
        },
        {
          kind: 'featureTable',
          headers: ['k', 'C₆ᵏ', 'C₁₄⁵⁻ᵏ', 'P(k)'],
          rows: [
            ['0', '1', '2002', '0,1291'],
            ['1', '6', '1001', '0,3874'],
            ['2', '15', '364', '0,3522'],
            ['3', '20', '91', '0,1174'],
            ['4', '15', '14', '0,0135'],
            ['5', '6', '1', '0,0004'],
          ],
        },
        {
          kind: 'para',
          text:
            'Les 6 valeurs ($k=0$ à 5) couvrent tous les cas possibles. La somme **exacte** des 6 fractions vaut $\\dfrac{15\\,504}{15\\,504}=1$. Ici, les arrondis à 4 décimales donnent aussi $0{,}1291+0{,}3874+0{,}3522$ $+\\,0{,}1174+0{,}0135+0{,}0004=1{,}0000$. En général, une somme d\'arrondis peut s\'écarter de 1 d\'une unité au dernier chiffre. Ce n\'est pas le signe d\'une erreur.',
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'categoricalBarChart',
            bars: [
              { label: 'k=0', value: 0.1291, valueLabel: '0,1291' },
              { label: 'k=1', value: 0.3874, valueLabel: '0,3874', tone: 'good' },
              { label: 'k=2', value: 0.3522, valueLabel: '0,3522' },
              { label: 'k=3', value: 0.1174, valueLabel: '0,1174' },
              { label: 'k=4', value: 0.0135, valueLabel: '0,0135' },
              { label: 'k=5', value: 0.0004, valueLabel: '0,0004' },
            ],
            maxValue: 0.4,
            xAxisLabel: 'k (nombre de succès)',
            yAxisLabel: 'P(k)',
            caption:
              'Distribution de $P(k)$ pour $N=20$, $K=6$, $n=5$ : maximum en $k=1$ ($0{,}3874$), juste devant $k=2$ ($0{,}3522$). La somme des 6 valeurs vaut 1.',
          },
        },
        {
          kind: 'piege',
          text:
            'Le piège le plus fréquent de cette formule : remplacer $C_N^n$ par $C_N^k$ au dénominateur ! Le dénominateur compte **toujours** le nombre total de tirages de $n$ éléments, quel que soit $k$.',
        },
        { kind: 'subheading', text: 'Séquence exacte vs composition — deux questions différentes' },
        {
          kind: 'methode',
          items: [
            'Une **séquence** est un ordre de tirage précis, donné à l\'avance. Sa probabilité est un produit de fractions qui diminuent, position par position. Ce n\'est jamais directement la formule hypergéométrique.',
            'La **composition** dit seulement combien d\'éléments de chaque sorte on obtient, dans n\'importe quel ordre. Sa probabilité regroupe tous les ordres qui y mènent. C\'est elle qui utilise la formule hypergéométrique.',
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'sequenceOutcomes',
            rows: [
              {
                label: 'R–R–B',
                steps: [
                  { label: 'R', prob: '5⁄10', tone: 'accent' },
                  { label: 'R', prob: '4⁄9', tone: 'accent' },
                  { label: 'B', prob: '5⁄8', tone: 'good' },
                ],
                resultLabel: '= 5⁄36',
              },
              {
                label: 'R–B–R',
                steps: [
                  { label: 'R', prob: '5⁄10', tone: 'accent' },
                  { label: 'B', prob: '5⁄9', tone: 'good' },
                  { label: 'R', prob: '4⁄8', tone: 'accent' },
                ],
                resultLabel: '= 5⁄36',
              },
              {
                label: 'B–R–R',
                steps: [
                  { label: 'B', prob: '5⁄10', tone: 'good' },
                  { label: 'R', prob: '5⁄9', tone: 'accent' },
                  { label: 'R', prob: '4⁄8', tone: 'accent' },
                ],
                resultLabel: '= 5⁄36',
              },
            ],
            bracketLabel: ['3 séquences', 'équiprobables'],
            footer: 'ordre libre : 3 × 5⁄36 = 5⁄12',
            caption:
              'Urne à 5 rouges / 5 bleues, 3 tirages sans remise. Les 3 séquences qui mènent à « 2 rouges, 1 bleue » ont chacune la probabilité $\\frac{5}{36}$. Leur somme donne la composition, $\\frac{5}{12}$.',
          },
        },
        {
          kind: 'exemple',
          badge: 'urne à 5 rouges et 5 bleues : séquence RRB ou composition',
          formula:
            'Une urne contient 5 boules rouges et 5 boules bleues. On tire 3 boules, l\'une après l\'autre, sans remise. Quelle est la probabilité d\'obtenir rouge, rouge, bleue dans cet ordre ? Et celle d\'obtenir 2 rouges et 1 bleue, dans n\'importe quel ordre ?',
          steps: [
            {
              tag: 'séquence R, R, B (cet ordre)',
              text: '$\\dfrac{5}{10} \\times \\dfrac{4}{9} \\times \\dfrac{5}{8} = \\dfrac{5}{36} \\approx 0{,}139$',
            },
            {
              tag: 'composition : 3 séquences équiprobables (RRB, RBR, BRR)',
              text: '$3 \\times \\dfrac{5}{36} = \\dfrac{5}{12}$',
            },
            {
              tag: 'vérification par la formule',
              text: '$\\dfrac{C_5^2 \\times C_5^1}{C_{10}^3} = \\dfrac{10 \\times 5}{120} = \\dfrac{50}{120} = \\dfrac{5}{12}$',
            },
          ],
          result: {
            tag: 'conclusion',
            text: '$\\dfrac{5}{36} \\approx 0{,}139$ pour la séquence précise, $\\dfrac{5}{12} \\approx 0{,}417$ pour la composition.',
          },
        },
        {
          kind: 'exempleLibre',
          label: "Démonstration — composition = nombre d'ordres × probabilité d'une séquence",
          blocks: [
            {
              kind: 'para',
              text:
                'Chaque ordre précis d\'une même composition a la **même** probabilité. Raison : **le produit ne dépend pas de l\'ordre**.',
            },
            {
              kind: 'para',
              text:
                'Nombre d\'ordres différents pour « 2 R + 1 B » : $C_3^2=3$. On **choisit les 2 positions des rouges parmi les 3 tirages**. Cela revient à choisir la position de la bleue : $C_3^1 = 3$.',
            },
            {
              kind: 'para',
              text:
                'La composition additionne 3 probabilités toutes **égales** à $\\frac{5}{36}$. D\'où $3 \\times \\frac{5}{36}=\\frac{5}{12}$ : c\'est exactement la valeur trouvée par la formule hypergéométrique.',
            },
          ],
        },
        {
          kind: 'piege',
          text:
            'La probabilité d\'une séquence précise ($\\frac{5}{36}$) et celle de la composition ($\\frac{5}{12}$) répondent à deux questions **différentes** ! La composition regroupe toujours **plusieurs** séquences équiprobables. Sa probabilité est donc toujours **plus grande** que celle d\'une seule séquence. Elle est égale seulement si une seule séquence y mène.',
        },
        { kind: 'subheading', text: 'Séquence exacte, sans remise, éléments tous différents' },
        {
          kind: 'definition',
          label: 'Définition — séquence exacte sans remise',
          items: [
            'Tu as $n$ éléments **tous différents**. Tu en tires $p$ l\'un après l\'autre, **sans remise**, et tu veux un **ordre précis** donné à l\'avance. À chaque tirage, un seul élément parmi ceux qui restent convient : $\\dfrac{1}{n} \\times \\dfrac{1}{n-1} \\times \\ldots \\times \\dfrac{1}{n-p+1} = \\dfrac{1}{A_n^p}$.',
            'Le dénominateur est exactement le nombre d\'arrangements du point [[#arrangements-simples]]. Il y a $A_n^p$ séquences ordonnées possibles, toutes équiprobables, et une seule convient.',
          ],
        },
        {
          kind: 'exemple',
          badge: 'deviner l\'ordre exact de 4 lettres parmi 9',
          formula:
            'Neuf jetons portent les lettres A, B, C, D, E, F, G, H et I. On en tire 4, l\'un après l\'autre, sans remise. Quelle est la probabilité d\'obtenir exactement B, A, C, H, dans cet ordre ? Et si l\'on doit deviner une 5e lettre en plus ?',
          steps: [
            {
              tag: '4 lettres dans l\'ordre',
              text:
                '$\\dfrac{1}{9} \\times \\dfrac{1}{8} \\times \\dfrac{1}{7} \\times \\dfrac{1}{6} = ' +
                '\\dfrac{1}{3\\,024} = \\dfrac{1}{A_9^4}$',
            },
            {
              tag: 'une 5e lettre',
              text: '$\\dfrac{1}{3\\,024} \\times \\dfrac{1}{5} = \\dfrac{1}{15\\,120}$',
            },
          ],
          result: {
            tag: 'conclusion',
            text:
              '$\\dfrac{1}{3\\,024}$ pour 4 lettres, $\\dfrac{1}{15\\,120}$ pour 5 : chaque lettre de plus à deviner fait baisser la probabilité.',
          },
        },
        {
          kind: 'piege',
          text:
            'L\'erreur classique : utiliser $\\frac{1}{n^p}$, comme si la probabilité restait la même à chaque tirage (avec remise). Il faut le produit de fractions qui changent ! Sans remise, le nombre d\'éléments restants **diminue** à chaque tirage (9, 8, 7, 6, …). La probabilité de deviner juste change donc à chaque fois.',
        },
        {
          kind: 'astuce',
          label: 'Avec ou sans remise : deux modèles différents',
          text:
            'Avec remise, on remet l\'élément tiré avant de tirer à nouveau. Chaque tirage est alors **indépendant** des précédents : la probabilité reste la même. C\'est le cadre de la loi binomiale (point [[#binomialesequence]]). Sans remise, chaque tirage change les probabilités suivantes. Augmenter $p$ fait **toujours** baisser la probabilité d\'une séquence exacte sans remise. En effet, il y a un choix exact de plus à deviner.',
        },
        { kind: 'subheading', text: '2 tirages hypergéométriques indépendants — loto + bonus' },
        {
          kind: 'exemple',
          badge: 'petit loto et numéro bonus',
          formula:
            'Dans un petit loto, l\'organisateur tire 4 numéros gagnants parmi 10. Tu coches 2 numéros : tu gagnes la grille si tes 2 numéros sont parmi les 4 gagnants. De façon indépendante, un numéro bonus est tiré parmi 5 ; tu en coches 1. Quelle est la probabilité de gagner la grille **et** le bonus ?',
          steps: [
            {
              tag: 'grille : N = 10, K = 4 gagnants, n = 2 cochés, k = 2',
              text: '$\\dfrac{C_4^2 \\times C_6^0}{C_{10}^2} = \\dfrac{6}{45} = \\dfrac{2}{15}$',
            },
            { tag: 'bonus : 1 bon numéro parmi 5', text: '$\\dfrac{1}{5}$' },
            {
              tag: 'les deux (ET de tirages indépendants)',
              text: '$\\dfrac{2}{15} \\times \\dfrac{1}{5} = \\dfrac{2}{75}$',
            },
          ],
          result: { tag: 'conclusion', text: '$P = \\dfrac{2}{75} \\approx 0{,}027$.' },
        },
        {
          kind: 'piege',
          text:
            '**Additionner** $\\frac{2}{15}+\\frac{1}{5}=\\frac{1}{3}$ pour un ET entre 2 tirages indépendants est faux ! Un ET entre tirages indépendants se **multiplie** toujours. Ajouter une condition (réussir le bonus en plus de la grille) ne peut jamais augmenter la probabilité. $\\frac{2}{75}$ est bien plus petit que $\\frac{2}{15}$ seul.',
        },
        {
          kind: 'astuce',
          label: 'Hypergéométrique (sans remise) contre binomiale (indépendant)',
          text:
            'La loi hypergéométrique décrit un tirage **sans remise** : chaque tirage change ce qui reste, donc il influence le suivant. La loi binomiale, vue au point suivant, suppose au contraire des épreuves **indépendantes**, avec une probabilité qui ne change pas. C\'est le cas avec remise, ou avec une population si grande qu\'un tirage la change à peine. Les deux lois donnent des valeurs **proches** quand $N$ est très grand par rapport à $n$. Mais en général, elles ne sont jamais exactement égales.',
        },
        {
          kind: 'atelier',
          tag: 'hypergeometrique-binomiale-widget',
          label: 'Manipule toi-même : avec ou sans remise ?',
          caption:
            'Règle la population N, le nombre de succès K et le nombre de tirages n. Les deux lois s\'affichent en barres côte à côte. D\'un côté, la loi hypergéométrique (sans remise). De l\'autre, la loi binomiale de paramètre p = K⁄N (avec remise). Fais grandir N en gardant le même rapport K⁄N : l\'écart entre les barres se referme. Touche une barre pour voir les deux calculs.',
        },
        {
          kind: 'entrainement',
          title: 'Probabilité hypergéométrique',
          generatorId: '6gen47',
          description: [
            'Entraîne-toi sur les tirages sans remise, la séquence ordonnée et la composition, et des tirages hypergéométriques indépendants combinés.',
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 47. Probabilité hypergéométrique »',
        },
        {
          kind: 'exemple',
          badge: R`piles usées : aucune, au moins une, au plus une`,
          formula: R`Une boîte contient 12 piles, dont 3 sont usées. On en prend 4 au hasard, sans remise. Quelle est la probabilité de n'avoir aucune pile usée ? D'en avoir au moins une ? D'en avoir au plus une ?`,
          steps: [
            { tag: R`tous les tirages`, text: R`$C_{12}^4 = 495$ groupes de 4 piles, tous équiprobables` },
            { tag: R`aucune pile usée`, text: R`$P(0) = \dfrac{C_3^0 \times C_9^4}{495} = \dfrac{126}{495} = \dfrac{14}{55} \approx 0{,}255$` },
            { tag: R`au moins une : par le complément`, text: R`$1 - P(0) = 1 - \dfrac{14}{55} = \dfrac{41}{55} \approx 0{,}745$` },
            { tag: R`au plus une : deux cas qui s'additionnent`, text: R`$P(0) + P(1) = \dfrac{126 + C_3^1 \times C_9^3}{495}$ $= \dfrac{126 + 252}{495} = \dfrac{42}{55} \approx 0{,}764$` },
          ],
          result: { tag: R`conclusion`, text: R`$\dfrac{14}{55}$ pour aucune, $\dfrac{41}{55}$ pour au moins une, $\dfrac{42}{55}$ pour au plus une.` },
        },
      ],
    },
    {
      id: 'binomialesequence',
      number: 14,
      title: 'Probabilité binomiale (épreuves indépendantes)',
      kicker: 'P(X = k) = Cₙᵏ · pᵏ · (1 − p)ⁿ⁻ᵏ',
      titreCourt: 'Loi binomiale',
      partie: 'Des comptages aux probabilités',
      essentiel: [
        '$P(X=k) = C_n^k \\times p^k \\times (1-p)^{n-k}$ pour $n$ épreuves **indépendantes** de même probabilité de succès $p$.',
        '« Exactement $k$ », « aucun » ou « tous » : un seul terme. « Au moins » ou « au plus » : une somme ou le complément, selon le nombre de termes.',
      ],
      enTroisPhrases: [
        'On calcule une probabilité pour des épreuves **indépendantes** qui se répètent.',
        '$P(X=k) = C_n^k \\times p^k \\times (1-p)^{n-k}$, avec $p$ la probabilité de succès.',
        '« Au moins » ou « au plus » : une somme, ou le complément s\'il a moins de termes.',
      ],
      cartes: [
        { question: '$n = 6$, $p = 0{,}4$ : que vaut $P(X=2)$ ?', reponse: '$C_6^2 \\times 0{,}4^2 \\times 0{,}6^4 = 0{,}31104$.' },
        { question: 'Comment calcule-t-on $P(X \\geq 1)$ le plus vite ?', reponse: '$1 - P(X=0) = 1 - (1-p)^n$.' },
        { question: 'Combien de chemins de l\'arbre comptent exactement $k$ succès en $n$ épreuves ?', reponse: '$N_k = C_n^k$.' },
      ],
      utilise: [
        { cible: '6e-6h/probabilites#arbre-pondere', poids: 'indispensable', rappel: 'La probabilité d\'un **chemin**, c\'est le produit des probabilités des branches traversées ; la probabilité d\'un **événement**, c\'est la somme des probabilités des chemins qui y mènent. Avec remise, les tirages successifs sont **indépendants** ; sans remise, la composition change après chaque tirage : le résultat du 1er tirage modifie les probabilités du 2e.' },
        { cible: '6e-6h/probabilites#probabilitesproblemes', poids: 'utile', rappel: 'Pour trouver $P(X=k)$, il suffit de **compter** combien de chemins de l\'arbre contiennent $k$ succès, puis de multiplier ce nombre par la probabilité commune à chacun d\'eux : $P(X=k) = N_k \\times p^k(1-p)^{n-k}$. « Au moins un succès » se calcule par le complément de « aucun succès », **jamais** en additionnant des probabilités individuelles : $P(\\text{au moins 1}) = 1 - P(X=0) = 1-(1-p)^n$.' },
      ],
      blocks: [
        { kind: 'video', title: 'Probabilité binomiale et séquence exacte', youtubeId: '1sdKwvmrzlE' },
        {
          kind: 'definition',
          label: 'Définition — loi binomiale',
          items: [
            'Tu répètes $n$ fois une même épreuve : une expérience au hasard à deux résultats, succès ou échec. Les épreuves sont **indépendantes** et la probabilité de succès $p$ reste **la même**. C\'est le cas avec remise, ou avec une très grande population. La probabilité d\'obtenir exactement $k$ succès est alors $P(X=k) = C_n^k \\times p^k \\times (1-p)^{n-k}$. C\'est la loi binomiale.',
            '$p$ (succès) porte l\'exposant $k$ ; $(1-p)$ (échec) porte l\'exposant $n-k$ — ' +
              "jamais l'inverse.",
          ],
        },
        {
          kind: 'intuition',
          label: 'Ce que tu sais déjà',
          text:
            'En probabilités ([[6e-6h/probabilites#probabilitesproblemes]]), on traite les épreuves répétées avec un arbre. On écrit $P(X=k) = N_k \\times p^k(1-p)^{n-k}$, où $N_k$ est le nombre de chemins qui comptent exactement $k$ succès. Tu comptais ces chemins un par un. Ce chapitre donne enfin ce nombre directement : $N_k = C_n^k$.',
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — loi binomiale : les Nₖ chemins sont Cₙᵏ',
          blocks: [
            {
              kind: 'para',
              text:
                'Un chemin de l\'arbre est une suite de $n$ résultats, S (succès) ou E (échec). Un chemin à $k$ succès a la probabilité $p^k(1-p)^{n-k}$ ($k$ facteurs $p$, $n-k$ facteurs $1-p$). Raison : **on multiplie le long d\'un chemin, car les épreuves sont indépendantes**.',
            },
            {
              kind: 'para',
              text:
                'Un tel chemin est connu dès qu\'on connaît les $k$ rangs (parmi les $n$ épreuves) des succès. Il y a donc $N_k = C_n^k$ chemins. C\'est une **combinaison de** $k$ **rangs parmi** $n$ **: l\'ordre de ces rangs ne compte pas**.',
            },
            {
              kind: 'para',
              text:
                'L\'événement « exactement $k$ succès » est formé par ces $C_n^k$ chemins, qui ont tous la même probabilité. Donc $P(X=k) = C_n^k \\times p^k \\times (1-p)^{n-k}$. Raison : **on additionne les probabilités des chemins qui forment l\'événement**.',
            },
          ],
        },
        { kind: 'subheading', text: 'Calculer une probabilité binomiale' },
        {
          kind: 'exemple',
          badge: 'exactement 2 lancers francs réussis sur 6',
          formula:
            'Une joueuse réussit un lancer franc avec une probabilité de $0{,}4$, ses lancers étant ' +
            'indépendants. Elle tire 6 lancers francs. Quelle est la probabilité qu\'elle en réussisse ' +
            'exactement 2 ?',
          steps: [
            { tag: 'paramètres', text: '$n=6$ épreuves indépendantes, $p=0{,}4$, $k=2$' },
            {
              tag: 'formule',
              text: '$P(X=2) = C_6^2 \\times 0{,}4^2 \\times 0{,}6^4$ $= 15 \\times 0{,}16 \\times 0{,}1296$',
            },
          ],
          result: { tag: 'conclusion', text: '$P(X=2) = 0{,}31104$.' },
        },
        {
          kind: 'piege',
          text:
            'Oublier $C_6^2=15$ donne $0{,}4^2 \\times 0{,}6^4 = 0{,}020736$ : un résultat **15 fois** trop petit ! Le coefficient binomial est toujours nécessaire dès que $0<k<n$. Il compte les différentes **positions** possibles des $k$ succès parmi les $n$ épreuves.',
        },
        { kind: 'subheading', text: 'Trois stratégies — terme unique, somme, complément' },
        {
          kind: 'methode',
          label: 'Méthode — choisir la stratégie la plus courte',
          items: [
            '« Exactement $k$ », « aucun » ou « tous » : un **seul** terme, calcul direct.',
            '« Au moins $k$ » ou « au plus $k$ » : fais la **somme** de plusieurs termes s\'ils sont peu nombreux. Sinon, passe par le **complément** : 1 moins la probabilité du cas contraire. Compte toujours les termes des deux côtés avant de choisir.',
          ],
        },
        {
          kind: 'featureTable',
          headers: ['k', 'P(X = k)'],
          rows: [
            ['0', '$0{,}046656$'],
            ['1', '$0{,}186624$'],
            ['2', '$0{,}31104$'],
            ['3', '$0{,}27648$'],
            ['4', '$0{,}13824$'],
            ['5', '$0{,}036864$'],
            ['6', '$0{,}004096$'],
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'categoricalBarChart',
            bars: [
              { label: '0', value: 0.046656, valueLabel: '0,047' },
              { label: '1', value: 0.186624, valueLabel: '0,187' },
              { label: '2', value: 0.31104, valueLabel: '0,311' },
              { label: '3', value: 0.27648, valueLabel: '0,276' },
              { label: '4', value: 0.13824, valueLabel: '0,138', tone: 'good' },
              { label: '5', value: 0.036864, valueLabel: '0,037', tone: 'good' },
              { label: '6', value: 0.004096, valueLabel: '0,004', tone: 'good' },
            ],
            maxValue: 0.34,
            xAxisLabel: 'k (nombre de succès)',
            yAxisLabel: 'P(X=k)',
            caption:
              'Distribution complète pour $n=6$, $p=0{,}4$ : les 3 barres en couleur ($k=4$, 5, 6) ' +
              'forment la région « au moins 4 ».',
          },
        },
        {
          kind: 'exemple',
          badge: 'au moins 1, au plus 5, au moins 4 lancers réussis sur 6',
          formula:
            'Même joueuse (6 lancers, $p=0{,}4$). Calcule la probabilité qu\'elle réussisse au moins 1 lancer, puis au plus 5, puis au moins 4. Choisis chaque fois la méthode la plus courte.',
          steps: [
            { tag: 'au moins 1 : complément de « aucun »', text: '$1-P(X=0) = 1-0{,}046656$ $= 0{,}953344$' },
            { tag: 'au plus 5 : complément de « tous »', text: '$1-P(X=6) = 1-0{,}004096$ $= 0{,}995904$' },
            {
              tag: 'au moins 4 : somme de 3 termes (le complément en aurait 4)',
              text: '$P(4)+P(5)+P(6)$ $= 0{,}13824+0{,}036864+0{,}004096$ $= 0{,}1792$',
            },
          ],
          result: { tag: 'conclusion', text: '$0{,}953344$, $0{,}995904$ et $0{,}1792$.' },
        },
        {
          kind: 'piege',
          text:
            'Le contraire de « au plus 5 » (sur 6) est « tous réussissent » ($X=6$), jamais « aucun » ($X=0$). Le contraire de « au moins 4 » est « au plus 3 » : $X=0$, 1, 2 ou 3, donc 4 termes à retirer. Ce n\'est jamais $1-P(X=3)$, qui retire **un seul** terme. Repère bien le **seuil** exact (la valeur limite) avant d\'utiliser le complément.',
        },
        {
          kind: 'astuce',
          label: 'La somme de toute la distribution vaut toujours 1',
          text:
            '$P(0)+P(1)+\\ldots+P(6)=1$, quelle que soit la valeur de $p$. C\'est un très bon moyen de vérifier une distribution complète avant de répondre. Une distribution donne la probabilité de chaque valeur possible. Pas besoin de $p=0{,}5$ : les issues n\'ont pas besoin d\'être équiprobables pour que leur somme fasse 1.',
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — la somme des P(X = k) vaut 1',
          blocks: [
            {
              kind: 'para',
              text:
                '$\\displaystyle\\sum_{k=0}^{n} P(X=k) = \\sum_{k=0}^{n} C_n^k\\, p^k (1-p)^{n-k}$ : c\'est la **formule de la loi binomiale**.',
            },
            {
              kind: 'para',
              text:
                'C\'est le développement de $(a+b)^n = \\displaystyle\\sum_{k=0}^{n} C_n^k\\, a^{n-k} b^k$ avec $a = 1-p$ et $b = p$. Raison : la **formule du binôme de Newton (point [[#binome-newton]])**.',
            },
            {
              kind: 'para',
              text:
                'Donc la somme vaut $\\big((1-p)+p\\big)^n = 1^n = 1$, pour toute valeur de $p$. **Le binôme relie le point [[#binome-newton]] au point [[#binomialesequence]].**',
            },
          ],
        },
        {
          kind: 'astuce',
          label: 'Pour p = 0,5, une distribution symétrique',
          text:
            'Si $p = 0{,}5$, alors $P(X=k) = C_n^k \\times 0{,}5^n$. Les probabilités suivent la ligne $n$ du triangle de Pascal, multipliée par un même nombre. Elles sont donc symétriques : $P(X=k) = P(X=n-k)$, par la symétrie $C_n^k = C_n^{n-k}$. Pour $p \\neq 0{,}5$, cette symétrie disparaît.',
        },
        {
          kind: 'historique',
          titre: 'Jacques Bernoulli et l\'« art de conjecturer »',
          text:
            'Les épreuves répétées indépendantes, à deux résultats et de probabilité constante, portent le nom de **Jacques Bernoulli** (1655–1705). On parle d\'« épreuves de Bernoulli ». Son « Art de conjecturer » (Ars Conjectandi) paraît en 1713, huit ans après sa mort. Il y étudie la combinatoire, le binôme et ces épreuves répétées. Il démontre aussi une première version de la **loi des grands nombres**. Quand on répète l\'épreuve un très grand nombre de fois, la fréquence des succès se rapproche de $p$.',
          image: {
            src: '/images/historique/bernoulli-jacob.jpg',
            alt: 'Portrait de Jacques Bernoulli',
            caption: 'Jacques Bernoulli (1655–1705), portrait d\'époque.',
          },
        },
        {
          kind: 'para',
          text:
            'La loi binomiale revient dans [[6e-6h/variables-aleatoires#bernoulli-binomiale]]. Tu y calculeras aussi le nombre moyen de succès : l\'espérance $E(X) = np$.',
        },
        {
          kind: 'entrainement',
          title: 'Probabilité binomiale et séquence exacte',
          generatorId: '6gen48',
          description: [
            'Entraîne-toi sur la loi binomiale et les trois méthodes (terme unique, somme, complément). Revois aussi la séquence exacte sans remise du point [[#probabilitehypergeometrique]].',
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 48. Probabilité binomiale et séquence exacte »',
        },
        {
          kind: 'entrainement',
          title: 'Avec ou sans remise ? Choisir le modèle',
          generatorId: '6gen108',
          description: [
            'Lis comment se font les tirages pour choisir la loi : binomiale avec remise, hypergéométrique sans remise. Calcule ensuite une probabilité, y compris « au moins un » et « au plus un ».',
          ],
          chantier: '6e-6h',
          whereLabel: '6e (6h) → « 108. Avec ou sans remise ? Choisir le modèle »',
        },
        {
          kind: 'entrainement',
          title: "Détective d'erreurs : analyse combinatoire",
          generatorId: '6gen109',
          description: [
            'Trouve la ligne fausse dans la copie d\'un élève. Ordre compté à tort, collier, dénominateur, exposants inversés, « − 1 » oublié, lettres répétées : explique l\'erreur et corrige le résultat.',
          ],
          chantier: '6e-6h',
          whereLabel: "6e (6h) → « 109. Détective d'erreurs : analyse combinatoire »",
        },
        { kind: 'video', title: 'Synthèse du chapitre', youtubeId: 'CZGQSI3TBZ4' },
      ],
    },
  ],

  lexique: lexiqueAnalyseCombinatoire,
  formulaire: {
    groups: [
      {
        title: 'Factorielle, arrangements, combinaisons',
        formulas: [
          { text: '$n! = n \\times (n-1) \\times \\ldots \\times 1$', condition: '$0!=1$' },
          { text: '$A_n^p = \\dfrac{n!}{(n-p)!}$ $= n \\times (n-1) \\times \\ldots \\times (n-p+1)$', condition: 'choisir $p$ parmi $n$ ET ordonner' },
          { text: '$C_n^p = \\dfrac{n!}{p!\\,(n-p)!} = \\dfrac{A_n^p}{p!}$', condition: 'choisir $p$ parmi $n$ seulement' },
          { text: 'symétrie : $C_n^p = C_n^{n-p}$', condition: 'garder $p$ éléments, c\'est en laisser $n-p$' },
          { text: '$\\dfrac{(n+1)!}{(n-1)!} = n(n+1)$', condition: 'simplifier un quotient de factorielles' },
        ],
      },
      {
        title: 'Permutations',
        formulas: [
          { text: '$P_n = n!$', condition: 'tous les éléments utilisés, ordre compte' },
          {
            text: 'permutations avec répétition : $\\dfrac{n!}{n_1! \\times n_2! \\times \\ldots \\times n_r!}$',
            condition: '$n$ éléments dont $n_1, \\ldots, n_r$ identiques, ou $n$ personnes en $r$ groupes nommés',
          },
          { text: 'groupes non nommés de même taille : diviser par $r!$', condition: '$r$ groupes interchangeables' },
          { text: 'anagrammes : permutations distinctes $-1$', condition: 'le mot de départ retiré' },
          { text: 'table : $(n-1)!$', condition: 'rotations équivalentes' },
          { text: 'collier : $\\dfrac{(n-1)!}{2}$', condition: 'rotations ET réflexions équivalentes, $n \\geq 3$' },
        ],
      },
      {
        title: 'Avec répétition autorisée',
        formulas: [
          { text: '$B_n^p = n^p$', condition: 'ordre compte, répétition autorisée' },
          { text: '$\\Gamma_n^p = C_{n+p-1}^p$', condition: 'ordre ne compte pas, répétition autorisée (étoiles et barres)' },
          { text: 'au moins un de chaque type : $C_{p-1}^{n-1}$', condition: '$p \\geq n$' },
          { text: '$C_n^2 + n = C_{n+1}^2 = \\Gamma_n^2$', condition: 'paires de valeurs, doubles compris (dominos)' },
        ],
      },
      {
        title: 'Figures et ensembles',
        formulas: [
          { text: '$D(n) = \\dfrac{n(n-3)}{2}$', condition: "diagonales d'un polygone convexe à $n$ côtés" },
          { text: 'chemins : $C_{m+n}^n$', condition: 'quadrillage de $m$ cases sur $n$, pas vers la droite ou vers le haut' },
          { text: 'parties d\'un ensemble à $n$ éléments : $2^n$', condition: 'au moins un élément : $2^n - 1$' },
        ],
      },
      {
        title: 'Choix combinés et contraintes',
        formulas: [
          { text: 'ET indépendant $\\Rightarrow$ multiplier' },
          { text: 'OU exclusif $\\Rightarrow$ additionner', condition: 'cas disjoints, par exemple séparés selon le dernier chiffre' },
          { text: 'rôle distingué : (choix du rôle) $\\times$ (combinaison pour le reste)' },
          { text: 'exclusion : total $-$ (les deux ensemble)' },
          { text: 'couple indissociable : (les deux ensemble) $+$ (les deux absents)' },
          { text: 'au moins un : total $-$ aucun', condition: 'complément' },
          { text: '$N(A \\text{ et } B) = \\text{total} - N(\\text{pas } A)$ $- N(\\text{pas } B) + N(\\text{ni } A \\text{ ni } B)$', condition: 'inclusion-exclusion' },
          { text: 'bloc : (rangements du bloc et des autres) $\\times$ (ordres dans le bloc)', condition: 'éléments côte à côte' },
        ],
      },
      {
        title: 'Binôme de Newton et triangle de Pascal',
        formulas: [
          { text: '$(a+b)^n = \\displaystyle\\sum_{k=0}^{n} C_n^k \\, a^{n-k} b^k$' },
          { text: '$T_{k+1} = C_n^k \\times a^{n-k} \\times b^k$', condition: 'terme général, rang $k+1$' },
          { text: 'terme indépendant de $x$ : exposant de $x$ dans $T_{k+1}$ égal à 0', condition: '$k$ entier, $0 \\leq k \\leq n$' },
          { text: '$C_n^0 = C_n^n = 1$', condition: 'chaque ligne du triangle commence et finit par 1' },
          { text: '$C_n^k = C_{n-1}^{k-1}+C_{n-1}^k$', condition: 'relation de Pascal, $1 \\leq k \\leq n-1$' },
          { text: '$\\displaystyle\\sum_{k=0}^{n} C_n^k = 2^n$' },
          { text: '$(1+\\varepsilon)^n \\approx 1+n\\varepsilon$', condition: '$n\\varepsilon$ petit' },
        ],
      },
      {
        title: 'Lois de probabilité',
        formulas: [
          {
            text: '$P(k) = \\dfrac{C_K^k \\times C_{N-K}^{n-k}}{C_N^n}$',
            condition: 'hypergéométrique — tirage SANS remise',
          },
          {
            text: 'séquence exacte : $\\dfrac{1}{n} \\times \\dfrac{1}{n-1} \\times \\ldots \\times \\dfrac{1}{n-p+1} = \\dfrac{1}{A_n^p}$',
            condition: '$p$ éléments distincts tirés sans remise, dans un ordre imposé',
          },
          {
            text: '$P(X=k) = C_n^k \\times p^k \\times (1-p)^{n-k}$',
            condition: 'binomiale — épreuves indépendantes',
          },
        ],
      },
    ],
  },

  recap: {
    table: {
      headers: ['Notion', 'Point clé'],
      rows: [
        ['Arrangement', '$A_n^p=\\dfrac{n!}{(n-p)!}$ — choisir ET ordonner'],
        ['Combinaison', '$C_n^p=\\dfrac{A_n^p}{p!}$ — choisir SEULEMENT ; $C_n^p = C_n^{n-p}$'],
        ['Permutation', '$P_n = n!$ — tous les éléments, ordre compte'],
        ['Avec répétition', 'ordre compte : $B_n^p = n^p$ ; sans ordre : $\\Gamma_n^p = C_{n+p-1}^p$ (étoiles et barres)'],
        ['Reconnaître le groupement', 'l\'ordre compte-t-il ? un élément peut-il revenir ? prend-on tous les éléments ? — tirage avec remise : répétition ; ordre noté : groupement ordonné'],
        ['Diagonales, chemins, parties', '$D(n)=\\dfrac{n(n-3)}{2}$ ; chemins $C_{m+n}^n$ ; $2^n$ parties'],
        ['Permutations circulaires', 'table $(n-1)!$ ; collier $\\dfrac{(n-1)!}{2}$'],
        ['Multinomiale, anagrammes', '$\\dfrac{n!}{n_1!\\,n_2!\\cdots n_r!}$ — groupes nommés ou lettres répétées ; anagrammes : $-1$ ; groupes non nommés : $\\div r!$'],
        ['Rôle distingué', 'le rôle à part, puis une combinaison pour le reste'],
        ['ET indépendant / OU exclusif', 'ET → multiplier ; OU exclusif (cas disjoints) → additionner'],
        ['Exclusion / couple indissociable', 'total − (les deux ensemble) ; (les deux ensemble) + (les deux absents)'],
        ['Complément, inclusion-exclusion, bloc', '« au moins un » = total − aucun ; retirer « pas $A$ », « pas $B$ », rajouter « ni l\'un ni l\'autre » ; bloc × ordres internes'],
        ['Issues équiprobables', 'compter des issues de même probabilité (dés discernables) — trois dés de Galilée : 25 contre 27'],
        ['Binôme de Newton', '$(a+b)^n=\\sum C_n^k\\,a^{n-k}b^k$ ; $T_{k+1} = C_n^k\\,a^{n-k}b^k$ ; terme indépendant : exposant de $x$ nul'],
        ['Triangle de Pascal', '$C_n^0=C_n^n=1$ ; $C_n^k=C_{n-1}^{k-1}+C_{n-1}^k$ ; symétrie ; somme de ligne $=2^n$ ; planche de Galton'],
        ['Approximation', '$(1+\\varepsilon)^n \\approx 1+n\\varepsilon$ si $n\\varepsilon$ est petit'],
        ['Loi hypergéométrique', '$P(k)=\\dfrac{C_K^k\\,C_{N-K}^{n-k}}{C_N^n}$ — tirage SANS remise'],
        ['Séquence vs composition', 'séquence = 1 ordre précis, $\\dfrac{1}{A_n^p}$ pour des éléments distincts ; composition = tous les ordres, formule hypergéométrique'],
        ['Loi binomiale', '$P(X=k)=C_n^k\\,p^k(1-p)^{n-k}$ — épreuves indépendantes ; $N_k = C_n^k$ chemins'],
      ],
    },
    entrainement: {
      kind: 'entrainement',
      title: 'Analyse combinatoire — quiz vrai/faux',
      generatorId: '6gen70',
      description: ['Teste-toi sur tout le chapitre : un quiz vrai/faux transversal.'],
      chantier: '6e-6h',
      whereLabel: '6e (6h) → « 70. Quiz vrai/faux — Analyse combinatoire »',
    },
  },
}
