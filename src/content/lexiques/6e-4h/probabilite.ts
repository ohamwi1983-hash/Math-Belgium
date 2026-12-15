import type { MotDuCours } from '../../types'

/**
 * « Mots du cours » du chapitre 6e (4h) « Probabilité » (manuel 4h, chapitre 5). Repris pour l'essentiel du lexique de
 * `6e-6h/probabilites` (définitions en français facile), limité aux mots que ce chapitre emploie (thème `probabilites`
 * de `scripts/lisibilite/vocabulaire-cours.json`), avec le vocabulaire du manuel 4h : « catégorie d'épreuves » (on dit
 * aussi univers), probabilité a posteriori ⁄ a priori. « a priori » est sur la liste noire des mots de manuel : il est
 * admis parce qu'il est expliqué ici (forme de « probabilité a priori »). Rangés par point (`etape` = point où le mot est
 * expliqué). Voir `.claude/rules/content-authoring.md`, « Français simple et mots du cours ».
 */
export const lexiqueProbabilite: MotDuCours[] = [
  // Point 1 : experience-aleatoire
  {
    mot: 'expérience aléatoire',
    formes: ['expériences aléatoires'],
    definition: 'Une expérience qu\'on peut refaire dans les mêmes conditions. On connaît tous les résultats possibles, mais pas celui qui va sortir.',
    exemple: 'Lancer un dé, tirer une bille dans un sac opaque.',
    etape: 'experience-aleatoire',
  },
  {
    mot: 'issue',
    formes: ['issues'],
    definition: 'Le résultat que l\'on observe vraiment quand on fait l\'expérience.',
    exemple: 'Au lancer d\'un dé, l\'issue est le nombre lu sur la face du dessus.',
    etape: 'experience-aleatoire',
  },
  {
    mot: 'catégorie d\'épreuves',
    formes: ['catégorie d\'épreuve', 'univers'],
    definition: 'L\'ensemble de tous les résultats possibles d\'une expérience aléatoire. On la note $\\Omega$ ; on dit aussi l\'univers.',
    exemple: 'Pour un dé : $\\Omega = \\{1\\,;2\\,;3\\,;4\\,;5\\,;6\\}$.',
    etape: 'experience-aleatoire',
  },
  {
    mot: 'événement',
    formes: ['événements'],
    definition: 'Une partie des résultats possibles, souvent décrite par une phrase. Il est réalisé si l\'issue en fait partie.',
    exemple: '« Obtenir un nombre pair » $= \\{2\\,;4\\,;6\\}$.',
    etape: 'experience-aleatoire',
  },
  {
    mot: 'événement élémentaire',
    formes: ['événements élémentaires'],
    definition: 'Un événement qui ne contient qu\'un seul résultat.',
    exemple: '« Obtenir 7 » avec un dé à 12 faces.',
    etape: 'experience-aleatoire',
  },
  {
    mot: 'événement impossible',
    formes: ['événements impossibles'],
    definition: 'Un événement qui ne se réalise jamais. On le note $\\emptyset$ ; sa probabilité vaut 0.',
    exemple: '« Obtenir une somme égale à 13 » avec deux dés.',
    etape: 'experience-aleatoire',
  },
  {
    mot: 'événement certain',
    formes: ['événements certains'],
    definition: 'Un événement qui se réalise toujours : c\'est $\\Omega$ tout entier. Sa probabilité vaut 1.',
    exemple: '« Obtenir une somme au plus 12 » avec deux dés.',
    etape: 'experience-aleatoire',
  },
  {
    mot: 'événements contraires',
    formes: ['événement contraire', 'contraire', 'contraires'],
    definition: 'Deux événements qui se partagent tous les résultats, sans en avoir aucun en commun. Le contraire de $A$ se note $\\overline{A}$ et $P(\\overline{A}) = 1 - P(A)$.',
    exemple: '« Somme paire » et « somme impaire » avec deux dés.',
    etape: 'experience-aleatoire',
    pasDans: ['au contraire'],
  },
  // Point 2 : operations-evenements
  {
    mot: 'union',
    definition: '« $A$ ou $B$ », noté $A \\cup B$ : il est réalisé quand $A$, ou $B$, ou les deux se réalisent.',
    exemple: 'Au dé, $\\{2\\,;4\\,;6\\} \\cup \\{4\\,;5\\,;6\\} = \\{2\\,;4\\,;5\\,;6\\}$.',
    etape: 'operations-evenements',
  },
  {
    mot: 'intersection',
    definition: '« $A$ et $B$ », noté $A \\cap B$ : il est réalisé quand $A$ et $B$ se réalisent en même temps.',
    exemple: 'Au dé, $\\{2\\,;4\\,;6\\} \\cap \\{4\\,;5\\,;6\\} = \\{4\\,;6\\}$.',
    etape: 'operations-evenements',
  },
  {
    mot: 'indépendants',
    formes: ['indépendant', 'indépendante', 'indépendantes', 'indépendance', 'indépendamment'],
    definition: 'Deux événements sont indépendants si la réalisation de l\'un ne change pas la probabilité de l\'autre. Alors $P(A \\cap B) = P(A) \\times P(B)$.',
    exemple: 'Deux tirages avec remise dans une urne.',
    etape: 'operations-evenements',
  },
  {
    mot: 'incompatibles',
    formes: ['incompatible'],
    definition: 'Deux événements sont incompatibles s\'ils ne peuvent pas se réaliser en même temps : $A \\cap B = \\emptyset$.',
    exemple: '« Tirer une carte noire » et « tirer un cœur ».',
    etape: 'operations-evenements',
  },
  {
    mot: 'sans remise',
    formes: ['avec remise'],
    definition: 'Avec remise, on remet l\'objet tiré : l\'urne ne change pas. Sans remise, on le garde : l\'urne change après chaque tirage.',
    exemple: 'Deux rouges : $\\dfrac{25}{64}$ avec remise, $\\dfrac{5}{14}$ sans remise.',
    etape: 'operations-evenements',
  },
  // Point 3 : frequence-probabilite
  {
    mot: 'probabilité',
    formes: ['probabilités'],
    definition: 'Un nombre entre 0 et 1 qui mesure la chance qu\'un événement se réalise. On l\'écrit $P(A)$.',
    exemple: 'Avec un dé équilibré, $P(\\text{obtenir } 6) = \\dfrac{1}{6}$.',
    etape: 'frequence-probabilite',
  },
  {
    mot: 'fréquence',
    formes: ['fréquences'],
    definition: 'Le nombre de fois où un événement est arrivé, divisé par le nombre d\'essais.',
    exemple: '49 piles sur 100 lancers : fréquence $0{,}49$.',
    etape: 'frequence-probabilite',
  },
  {
    mot: 'fréquence cumulée',
    formes: ['fréquences cumulées'],
    definition: 'La fréquence calculée sur tous les essais faits jusque-là, et pas seulement sur le dernier paquet.',
    exemple: 'Après 260 lancers, 131 piles : fréquence cumulée $\\approx 0{,}504$.',
    etape: 'frequence-probabilite',
  },
  {
    mot: 'effectif',
    formes: ['effectifs', 'effectif total', 'effectifs cumulés'],
    definition: 'Le nombre de personnes, d\'objets ou de résultats dans un groupe ou dans une case d\'un tableau.',
    exemple: '30 élèves sont partis en famille à l\'étranger : l\'effectif de la partie commune.',
    etape: 'frequence-probabilite',
  },
  {
    mot: 'probabilité a posteriori',
    formes: ['probabilités a posteriori', 'probabilité expérimentale', 'probabilités expérimentales', 'a posteriori'],
    definition: 'La valeur où se stabilise la fréquence d\'un événement quand on répète l\'expérience un très grand nombre de fois.',
    exemple: '$0{,}5$ pour « pile », d\'après les 260 lancers d\'une classe.',
    etape: 'frequence-probabilite',
  },
  {
    mot: 'probabilité a priori',
    formes: ['probabilités a priori', 'a priori'],
    definition: 'Une probabilité connue sans faire l\'expérience, grâce à la symétrie de l\'objet ou à l\'énoncé.',
    exemple: '$\\dfrac{1}{6}$ pour chaque face d\'un dé bien équilibré.',
    etape: 'frequence-probabilite',
  },
  {
    mot: 'loi des grands nombres',
    definition: 'Plus on répète une expérience, plus la fréquence d\'un événement a de chances d\'être proche de sa probabilité.',
    exemple: '24 000 lancers d\'une pièce : fréquence de pile $\\approx 0{,}5005$.',
    etape: 'frequence-probabilite',
  },
  // Point 4 : proprietes
  {
    mot: 'loi du produit',
    definition: 'Si $A$ et $B$ sont indépendants, $P(A \\cap B) = P(A) \\times P(B)$.',
    exemple: 'Deux élèves qui échouent chacun de leur côté : $0{,}2 \\times 0{,}5 = 0{,}1$.',
    etape: 'proprietes',
  },
  {
    mot: 'loi de la somme',
    definition: 'Si $A$ et $B$ sont incompatibles, $P(A \\cup B) = P(A) + P(B)$.',
    exemple: '$P(\\text{obtenir 1 ou 2}) = \\dfrac{1}{6} + \\dfrac{1}{6} = \\dfrac{1}{3}$ avec un dé équilibré.',
    etape: 'proprietes',
  },
  // Point 5 : equiprobabilite
  {
    mot: 'équiprobables',
    formes: ['équiprobable', 'équiprobabilité'],
    definition: 'Des résultats sont équiprobables quand ils ont tous la même probabilité.',
    exemple: 'Les 6 faces d\'un dé équilibré ; mais pas les 11 sommes de deux dés.',
    etape: 'equiprobabilite',
  },
  {
    mot: 'cas favorables',
    formes: ['cas favorable'],
    definition: 'Les résultats qui réalisent l\'événement.',
    exemple: '« Au moins 3 » avec un dé : 4 cas favorables, 3, 4, 5 et 6.',
    etape: 'equiprobabilite',
  },
  {
    mot: 'cas possibles',
    formes: ['cas possible'],
    definition: 'Tous les résultats de la catégorie d\'épreuves.',
    exemple: '36 cas possibles pour le couple de deux dés.',
    etape: 'equiprobabilite',
  },
  {
    mot: 'diagramme cartésien',
    formes: ['diagrammes cartésiens'],
    definition: 'Une grille de points : le premier résultat en abscisse, le second en ordonnée. Chaque point est un résultat possible.',
    exemple: 'Les 36 points du lancer de deux dés.',
    etape: 'equiprobabilite',
  },
  {
    mot: 'probabilité géométrique',
    formes: ['probabilités géométriques'],
    definition: 'Une probabilité où l\'on compare des aires au lieu de compter des cas.',
    exemple: 'Parachutiste dans le disque de rayon 30 m d\'une cible de rayon 50 m : $\\dfrac{9}{25}$.',
    etape: 'equiprobabilite',
  },
  // Point 6 : arbre-pondere
  {
    mot: 'arbre pondéré',
    formes: ['arbres pondérés', 'arbre de probabilité', 'arbre', 'arbres'],
    definition: 'Un schéma en branches qui montre des épreuves successives. Chaque branche porte une probabilité.',
    exemple: 'L\'arbre de deux tirages dans une urne de 2 boules bleues et 3 orange.',
    etape: 'arbre-pondere',
  },
  {
    mot: 'branche',
    formes: ['branches'],
    definition: 'Un trait de l\'arbre qui va d\'un nœud au suivant. Il porte la probabilité de ce passage.',
    exemple: 'La branche « bleue » du premier tirage porte $\\dfrac{2}{5}$.',
    etape: 'arbre-pondere',
  },
  {
    mot: 'nœud',
    formes: ['nœuds'],
    definition: 'Un point de l\'arbre d\'où partent des branches.',
    exemple: 'Du nœud « bleue » partent les deux branches du second tirage.',
    etape: 'arbre-pondere',
  },
  {
    mot: 'chemin',
    formes: ['chemins'],
    definition: 'Une suite de branches, du début de l\'arbre jusqu\'au bout. Sa probabilité est le produit de ses branches.',
    exemple: 'Le chemin $BO$ : $\\dfrac{2}{5} \\cdot \\dfrac{3}{5} = \\dfrac{6}{25}$.',
    etape: 'arbre-pondere',
  },
  {
    mot: 'montage en série',
    formes: ['en série'],
    definition: 'Les composants sont l\'un après l\'autre : l\'appareil marche seulement si tous marchent.',
    exemple: '$0{,}9 \\times 0{,}8 = 0{,}72$.',
    etape: 'arbre-pondere',
  },
  {
    mot: 'montage en parallèle',
    formes: ['en parallèle'],
    definition: 'Les composants sont côte à côte : l\'appareil marche si au moins un marche.',
    exemple: '$1 - 0{,}1 \\times 0{,}2 = 0{,}98$.',
    etape: 'arbre-pondere',
  },
  // Point 7 : venn-tableau
  {
    mot: 'diagramme de Venn',
    formes: ['diagrammes de Venn'],
    definition: 'Un dessin où chaque événement est un ovale à l\'intérieur de $\\Omega$. La partie commune de deux ovales contient les résultats des deux.',
    exemple: 'Les vacances de 150 élèves : 40, 30, 20 et 60 dans les quatre régions.',
    etape: 'venn-tableau',
  },
  {
    mot: 'tableau à double entrée',
    formes: ['tableaux à double entrée'],
    definition: 'Un tableau qui croise deux caractères : une ligne par réponse au premier, une colonne par réponse au second, avec les totaux.',
    exemple: 'Garçons et filles en lignes, natation et judo en colonnes.',
    etape: 'venn-tableau',
  },
  // Point 8 : probabilite-conditionnelle
  {
    mot: 'probabilité conditionnelle',
    formes: ['probabilités conditionnelles', 'sachant'],
    definition: 'La probabilité de $B$ quand on sait que $A$ s\'est réalisé. On la note $P(B|A)$ ou $P(B \\text{ si } A)$ et on lit « $B$ sachant $A$ ».',
    exemple: 'Sachant que la carte est un cœur, le roi de cœur a la probabilité $\\dfrac{1}{13}$.',
    etape: 'probabilite-conditionnelle',
  },
]
