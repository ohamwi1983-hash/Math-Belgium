import type { MotDuCours } from '../../types'

/**
 * « Mots du cours » du chapitre 6e (4h) « Variables aléatoires et lois de probabilités » (manuel 4h, chapitre 7 ; slug
 * `lois-probabilite`). Repris pour l'essentiel du lexique de `6e-6h/variables-aleatoires` (définitions en français
 * facile), limité aux mots que ce chapitre emploie, avec les notations du manuel 4h (B(n ; p), N(μ ; σ), T). Thème
 * `variables-aleatoires` de `scripts/lisibilite/vocabulaire-cours.json`. Rangés par point (`etape` = point où le mot est
 * expliqué). Voir `.claude/rules/content-authoring.md`, « Français simple et mots du cours ».
 */
export const lexiqueLoisProbabilite: MotDuCours[] = [
  // Point 1 : variable aléatoire discrète, loi, fonction de répartition
  {
    mot: 'variable aléatoire',
    formes: ['variables aléatoires'],
    definition: 'Une fonction qui donne un nombre à chaque issue d\'une expérience aléatoire.',
    exemple: 'Les points d\'une carte tirée au hasard : 0, 1, 2, 3 ou 5.',
    etape: 'variable-discrete',
  },
  {
    mot: 'issue',
    formes: ['issues'],
    definition: 'Un résultat possible d\'une expérience aléatoire.',
    exemple: 'Lancer trois pièces a 8 issues : PPP, PPF, …, FFF.',
    etape: 'variable-discrete',
  },
  {
    mot: 'variable aléatoire discrète',
    formes: ['variables aléatoires discrètes', 'variable discrète', 'variables discrètes', 'discrète', 'discrètes', 'discret', 'discrets'],
    definition: 'Une variable aléatoire qui ne prend que des valeurs isolées, qu\'on peut numéroter. On calcule avec des sommes.',
    exemple: 'Le nombre de « face » en trois lancers : 0, 1, 2 ou 3.',
    etape: 'variable-discrete',
  },
  {
    mot: 'loi de probabilité',
    formes: ['lois de probabilité', 'distribution de probabilité'],
    definition: 'La liste des valeurs d\'une variable aléatoire discrète avec la probabilité de chacune. La somme des probabilités vaut 1.',
    exemple: 'Points d\'une carte : $P(X = 0) = \\dfrac{4}{8}$, et $\\dfrac{1}{8}$ pour 1, 2, 3 et 5.',
    etape: 'variable-discrete',
  },
  {
    mot: 'diagramme en bâtons',
    formes: ['diagrammes en bâtons'],
    definition: 'Un graphique qui montre une loi discrète : un bâton de hauteur $P(X = x_i)$ au-dessus de chaque valeur $x_i$.',
    exemple: 'Le diagramme de la loi des points d\'une carte a un bâton haut en 0.',
    etape: 'variable-discrete',
  },
  {
    mot: 'fonction de répartition',
    formes: ['fonctions de répartition'],
    definition: 'La fonction $F$ qui donne $F(x) = P(X \\leq x)$ : la probabilité que $X$ ne dépasse pas $x$.',
    exemple: 'Points d\'une carte : $F(2) = 0{,}75$.',
    etape: 'variable-discrete',
  },
  {
    mot: 'événements contraires',
    formes: ['événement contraire', 'contraire', 'contraires'],
    definition: 'Deux événements qui ne peuvent pas arriver ensemble et dont l\'un arrive toujours. Leurs probabilités ont pour somme 1.',
    exemple: 'Le contraire de « $X \\geq 4$ » est « $X \\leq 3$ ».',
    etape: 'variable-discrete',
  },
  // Point 2 : espérance, variance, écart-type
  {
    mot: 'espérance',
    formes: ['espérances', 'espérance mathématique'],
    definition: 'La moyenne des valeurs d\'une variable aléatoire, chaque valeur comptant selon sa probabilité.',
    exemple: 'Points d\'une carte : $E(X) = 1{,}375$.',
    etape: 'esperance-variance',
  },
  {
    mot: 'moyenne pondérée',
    formes: ['moyennes pondérées', 'pondérée', 'pondérées', 'pondéré', 'pondérés', 'pondère', 'pondérer'],
    definition: 'Une moyenne où chaque valeur compte plus ou moins, selon un poids. Pour l\'espérance, le poids est la probabilité.',
    exemple: '$0 \\cdot \\dfrac{4}{8} + 1 \\cdot \\dfrac{1}{8} + \\cdots$, et pas la moyenne simple des valeurs.',
    etape: 'esperance-variance',
  },
  {
    mot: 'variance',
    formes: ['variances'],
    definition: 'La moyenne des carrés des écarts à l\'espérance, pondérée par les probabilités. Elle mesure la dispersion.',
    exemple: 'Points d\'une carte : $V(X) = 2{,}984375$.',
    etape: 'esperance-variance',
  },
  {
    mot: 'écart-type',
    formes: ['écarts-types'],
    definition: 'La racine carrée de la variance. Il se mesure dans la même unité que la variable.',
    exemple: 'Points d\'une carte : $\\sigma(X) \\approx 1{,}728$ point.',
    etape: 'esperance-variance',
  },
  {
    mot: 'dispersion',
    definition: 'L\'écart entre les valeurs et leur moyenne : des valeurs serrées ou éparpillées.',
    exemple: 'Deux jeux de même espérance : à ±1 € ou à ±100 €, la dispersion n\'est pas la même.',
    etape: 'esperance-variance',
  },
  {
    mot: 'jeu équitable',
    formes: ['jeux équitables', 'équitable', 'équitables'],
    definition: 'Un jeu où l\'espérance du gain vaut 0 : en moyenne, on ne gagne rien et on ne perd rien.',
    exemple: 'Avec trois pièces, le jeu est équitable si une partie coûte $0{,}45$ €.',
    etape: 'esperance-variance',
  },
  {
    mot: 'mise',
    formes: ['mises'],
    definition: 'La somme d\'argent qu\'on paie pour jouer une partie.',
    exemple: 'À la roulette, on perd sa mise si une case noire ou verte sort.',
    etape: 'esperance-variance',
    pasDans: ['mise en évidence', 'mise au même dénominateur'],
  },
  // Point 3 : loi uniforme discrète (« loi uniforme » est une forme de la loi uniforme continue, point 7)
  {
    mot: 'loi uniforme discrète',
    definition: 'La loi d\'une variable discrète dont les $n$ valeurs ont toutes la même probabilité $\\dfrac{1}{n}$.',
    exemple: 'Le numéro d\'une boule tirée parmi 7 : chaque numéro a la probabilité $\\dfrac{1}{7}$.',
    etape: 'loi-uniforme-discrete',
  },
  // Point 4 : loi binomiale
  {
    mot: 'épreuve de Bernoulli',
    formes: ['épreuves de Bernoulli'],
    definition: 'Une expérience aléatoire qui n\'a que deux issues : succès ou échec.',
    exemple: 'Répondre au hasard à une question à 4 choix : juste ($p = \\dfrac{1}{4}$) ou faux.',
    etape: 'loi-binomiale',
  },
  {
    mot: 'schéma de Bernoulli',
    formes: ['schémas de Bernoulli'],
    definition: 'Plusieurs répétitions indépendantes d\'une même épreuve de Bernoulli.',
    exemple: 'Tirer 4 fois une boule, en la remettant chaque fois dans l\'urne.',
    etape: 'loi-binomiale',
  },
  {
    mot: 'succès',
    formes: ['échec', 'échecs'],
    definition: 'Dans une épreuve de Bernoulli, le succès est l\'issue qu\'on compte, de probabilité $p$ ; l\'autre est l\'échec.',
    exemple: 'Tirer une boule blanche : succès de probabilité $\\dfrac{3}{8}$.',
    etape: 'loi-binomiale',
  },
  {
    mot: 'indépendant',
    formes: ['indépendants', 'indépendante', 'indépendantes', 'indépendamment'],
    definition: 'Des épreuves sont indépendantes quand le résultat de l\'une ne change pas les probabilités des autres.',
    exemple: 'Des tirages avec remise sont indépendants.',
    etape: 'loi-binomiale',
  },
  {
    mot: 'loi binomiale',
    formes: ['lois binomiales', 'binomiale', 'binomiales'],
    definition: 'La loi du nombre de succès quand on répète $n$ fois une épreuve de Bernoulli. On la note $\\mathcal{B}(n\\,;p)$.',
    exemple: 'Le nombre de bonnes réponses au hasard à 5 questions suit $\\mathcal{B}(5\\,;0{,}25)$.',
    etape: 'loi-binomiale',
  },
  {
    mot: 'sans remise',
    formes: ['avec remise'],
    definition: 'Sans remise, un objet tiré n\'est pas remis : il ne peut plus sortir. Avec remise, il est remis avant le tirage suivant.',
    exemple: '500 billets de loterie : chaque billet acheté est tiré sans remise.',
    etape: 'loi-binomiale',
  },
  // Point 5 : variable continue, densité
  {
    mot: 'variable aléatoire continue',
    formes: ['variables aléatoires continues', 'variable continue', 'variables continues'],
    definition: 'Une variable aléatoire qui peut prendre toutes les valeurs d\'un intervalle. On calcule avec des intégrales.',
    exemple: 'Le point où s\'arrête la flèche d\'une roue graduée de 0 à 12.',
    etape: 'variable-continue',
  },
  {
    mot: 'densité de probabilité',
    formes: ['densités de probabilité', 'densité', 'densités'],
    definition: 'Une fonction positive, d\'aire totale 1, dont les aires donnent les probabilités d\'une variable continue.',
    exemple: '$f(x) = \\dfrac{x}{9} + \\dfrac{1}{6}$ sur $[0\\,;3]$.',
    etape: 'variable-continue',
  },
  {
    mot: 'intégrale',
    formes: ['intégrales'],
    definition: 'Pour une fonction positive, l\'aire sous sa courbe entre deux bornes.',
    exemple: '$\\displaystyle\\int_1^2 f(x)\\,dx = P(1 \\leq X \\leq 2)$.',
    etape: 'variable-continue',
  },
  // Point 7 : loi uniforme continue
  {
    mot: 'loi uniforme continue',
    formes: ['loi uniforme', 'lois uniformes'],
    definition: 'La loi d\'une variable continue dont la densité est constante sur $[a\\,;b]$ : deux intervalles de même longueur ont la même probabilité.',
    exemple: 'Le temps d\'attente d\'un bus qui passe toutes les 20 minutes.',
    etape: 'loi-uniforme-continue',
  },
  // Point 8 : loi normale
  {
    mot: 'loi normale',
    formes: ['lois normales'],
    definition: 'Une loi continue dont la densité dessine une courbe en cloche autour de l\'espérance $\\mu$. On la note $\\mathcal{N}(\\mu\\,;\\sigma)$.',
    exemple: 'La masse des sachets de sucre suit environ $\\mathcal{N}(50\\,;3{,}21)$, en décigrammes.',
    etape: 'loi-normale',
  },
  {
    mot: 'courbe en cloche',
    formes: ['courbes en cloche', 'cloche', 'cloches', 'courbe de Gauss'],
    definition: 'La courbe de la densité d\'une loi normale : une bosse symétrique autour de $\\mu$.',
    exemple: 'Plus $\\sigma$ est grand, plus la cloche est basse et large.',
    etape: 'loi-normale',
  },
  // Point 9 : calculer avec la table
  {
    mot: 'loi normale centrée réduite',
    formes: ['loi centrée réduite', 'centrée réduite'],
    definition: 'La loi normale $\\mathcal{N}(0\\,;1)$ : espérance 0 et écart-type 1. C\'est elle que donne la table.',
    exemple: '$T = \\dfrac{X - \\mu}{\\sigma}$ suit la loi normale centrée réduite.',
    etape: 'calculer-loi-normale',
  },
  // Point 11 : approximation
  {
    mot: 'approximation',
    formes: ['approximations'],
    definition: 'Le fait de remplacer un calcul par un autre plus simple, qui donne une valeur approchée.',
    exemple: '$\\mathcal{B}(100\\,;0{,}5)$ remplacée par $\\mathcal{N}(50\\,;5)$.',
    etape: 'approximation-normale',
  },
  // Point 12 : loi de Poisson
  {
    mot: 'complément',
    formes: ['compléments'],
    definition: 'Une partie en plus du cours, pour aller plus loin.',
    exemple: 'Le point sur la loi de Poisson est un complément.',
    etape: 'loi-poisson',
  },
  {
    mot: 'loi de Poisson',
    formes: ['lois de Poisson'],
    definition: 'La loi du nombre d\'événements indépendants sur un intervalle de temps, en moyenne $\\lambda$ : $P(X = k) = \\dfrac{\\lambda^k}{k!}\\,e^{-\\lambda}$.',
    exemple: 'Le nombre d\'appels reçus en une minute par un standard.',
    etape: 'loi-poisson',
  },
]
