import type { MotDuCours } from '../../types'

/**
 * « Mots du cours » du chapitre 6e (4h) « Analyse combinatoire » (manuel 4h, chapitre 6 ; slug `combinatoire`). Repris
 * pour l'essentiel du lexique de `6e-6h/analyse-combinatoire` (définitions en français facile), limité aux mots que ce
 * chapitre emploie, avec les notations du manuel 4h (Aₙᵖ, Bₙᵖ, Pₙ, Q, Cₙᵖ). Thème `combinatoire` de
 * `scripts/lisibilite/vocabulaire-cours.json`. Rangés par point (`etape` = point où le mot est expliqué). Voir
 * `.claude/rules/content-authoring.md`, « Français simple et mots du cours ».
 */
export const lexiqueCombinatoire: MotDuCours[] = [
  // Point 1 : groupements
  {
    mot: 'dénombrer',
    formes: ['dénombrement', 'dénombrements', 'dénombre', 'dénombrant'],
    definition: 'Calculer le nombre de façons de grouper des éléments, sans écrire tous les groupements.',
    exemple: 'Il y a $27\\,216$ nombres de cinq chiffres tous différents.',
    etape: 'groupements',
  },
  {
    mot: 'groupement',
    formes: ['groupements'],
    definition: 'Une façon de choisir des éléments parmi ceux qui sont donnés : tous ou une partie, avec ou sans ordre, avec ou sans répétitions.',
    exemple: 'Un code de 3 lettres différentes est un groupement ordonné et simple.',
    etape: 'groupements',
  },
  {
    mot: 'principe multiplicatif',
    definition: 'Quand on fait plusieurs choix l\'un après l\'autre, le nombre total de résultats est le produit des nombres de choix.',
    exemple: '5 couleurs, 3 jantes et 4 intérieurs : $5 \\cdot 3 \\cdot 4 = 60$ versions.',
    etape: 'groupements',
  },
  {
    mot: 'petites cases',
    formes: ['procédé des petites cases'],
    definition: 'Une méthode pour compter : une case par élément choisi, le nombre de choix dans chaque case, puis on multiplie.',
    exemple: 'Nombres de cinq chiffres différents : $9 \\cdot 9 \\cdot 8 \\cdot 7 \\cdot 6$.',
    etape: 'groupements',
  },
  // Point 2 : arrangements
  {
    mot: 'arrangement',
    formes: ['arrangements', 'arrangement simple', 'arrangements simples'],
    definition: 'Une liste ordonnée de $p$ éléments différents choisis parmi $n$. Il y en a $A_n^p$.',
    exemple: 'Un podium de 3 coureurs parmi 8 : $A_8^3 = 336$.',
    etape: 'arrangements',
  },
  {
    mot: 'arrangement avec répétitions',
    formes: ['arrangements avec répétitions', 'arrangement avec répétition', 'arrangements avec répétition'],
    definition: 'Une liste ordonnée de $p$ éléments choisis parmi $n$, où un même élément peut revenir. Il y en a $B_n^p = n^p$.',
    exemple: 'Un code de cadenas à 4 chiffres : $10^4$ codes.',
    etape: 'arrangements',
  },
  // Point 3 : permutations
  {
    mot: 'permutation',
    formes: ['permutations'],
    definition: 'Une façon de ranger des éléments dans un ordre. Changer l\'ordre donne une autre permutation.',
    exemple: 'AEMR et MERA sont deux permutations des lettres A, E, M, R.',
    etape: 'permutations',
  },
  {
    mot: 'permutation simple',
    formes: ['permutations simples'],
    definition: 'Un rangement de tous les éléments, tous différents, chacun une fois. Il y en a $P_n = n!$.',
    exemple: 'Les 4 lettres A, E, M, R se rangent de $4! = 24$ façons.',
    etape: 'permutations',
  },
  {
    mot: 'factorielle',
    formes: ['factorielles'],
    definition: 'La factorielle de $n$, notée $n!$, est le produit de tous les entiers de $n$ à 1. Par convention, $0! = 1$.',
    exemple: '$5! = 5 \\cdot 4 \\cdot 3 \\cdot 2 \\cdot 1 = 120$.',
    etape: 'permutations',
  },
  // Point 4 : permutations avec répétitions
  {
    mot: 'permutation avec répétitions',
    formes: ['permutations avec répétitions', 'permutation avec répétition', 'permutations avec répétition'],
    definition: 'Un rangement de tous les éléments, quand certains sont identiques. On divise $n!$ par les factorielles des nombres d\'éléments identiques.',
    exemple: 'Les lettres de ANNE : $\\dfrac{4!}{2!} = 12$ mots.',
    etape: 'permutations-repetitions',
  },
  {
    mot: 'anagramme',
    formes: ['anagrammes'],
    definition: 'Un mot obtenu en changeant l\'ordre des lettres d\'un mot, et différent de ce mot de départ.',
    exemple: 'INTERPRETE a $151\\,199$ anagrammes.',
    etape: 'permutations-repetitions',
  },
  // Point 5 : combinaisons
  {
    mot: 'combinaison',
    formes: ['combinaisons', 'combinaison simple', 'combinaisons simples'],
    pasDans: ['combinaison d’un coffre-fort', 'combinaison d\'un coffre-fort'],
    definition: 'Un groupe de $p$ éléments différents choisis parmi $n$, sans ordre. Il y en a $C_n^p$.',
    exemple: 'Une équipe de 3 personnes parmi 10 : $C_{10}^3 = 120$.',
    etape: 'combinaisons',
  },
  {
    mot: 'sous-ensemble',
    formes: ['sous-ensembles'],
    definition: 'Un groupe d\'éléments pris dans un ensemble, sans ordre.',
    exemple: '{Léa ; Tom ; Inès} est un sous-ensemble de 3 élèves de la classe.',
    etape: 'combinaisons',
  },
  {
    mot: 'polygone convexe',
    formes: ['polygones convexes'],
    definition: 'Un polygone sans « creux » : tous ses sommets pointent vers l\'extérieur.',
    exemple: 'Un hexagone régulier est un polygone convexe.',
    etape: 'combinaisons',
  },
  {
    mot: 'diagonale',
    formes: ['diagonales'],
    definition: 'Un segment qui relie deux sommets non voisins d\'un polygone.',
    exemple: 'Un polygone convexe à 7 côtés a 14 diagonales.',
    etape: 'combinaisons',
  },
  // Point 6 : reconnaître le groupement
  {
    mot: 'discernable',
    formes: ['discernables'],
    definition: 'Qu\'on peut distinguer : deux dés de couleurs différentes sont discernables.',
    exemple: 'Avec deux dés discernables, il y a $6^2 = 36$ résultats.',
    etape: 'reconnaitre-groupement',
  },
  // Point 7 : probabilités
  {
    mot: 'équiprobable',
    formes: ['équiprobables'],
    definition: 'Des issues sont équiprobables quand elles ont toutes la même chance de se produire.',
    exemple: 'Les 216 résultats ordonnés de trois dés équilibrés sont équiprobables.',
    etape: 'probabilites',
  },
  {
    mot: 'sans remise',
    definition: 'On ne remet pas l\'objet tiré : il ne peut plus être tiré.',
    exemple: '3 boules tirées sans remise parmi 16 : $C_{16}^3 = 560$ tirages.',
    etape: 'probabilites',
  },
  {
    mot: 'avec remise',
    definition: 'On remet l\'objet tiré avant le tirage suivant : le même objet peut sortir plusieurs fois.',
    exemple: '3 boules tirées avec remise parmi 16 : $16^3 = 4\\,096$ résultats.',
    etape: 'probabilites',
  },
  // Point 8 : triangle de Pascal
  {
    mot: 'triangle de Pascal',
    definition: 'Un triangle de nombres : chaque ligne commence et finit par 1, et chaque autre nombre est la somme des deux nombres au-dessus.',
    exemple: 'La ligne 4 est $1$, $4$, $6$, $4$, $1$.',
    etape: 'triangle-pascal',
  },
  {
    mot: 'relation de Pascal',
    definition: 'L\'égalité $C_n^p = C_{n-1}^{p-1} + C_{n-1}^p$ : un nombre du triangle est la somme des deux nombres au-dessus.',
    exemple: '$C_5^2 = C_4^1 + C_4^2 = 4 + 6 = 10$.',
    etape: 'triangle-pascal',
  },
  {
    mot: 'planche de Galton',
    formes: ['planches de Galton'],
    definition: 'Une planche en pente avec des rangées d\'écrous : à chaque écrou, une bille part à gauche ou à droite.',
    exemple: 'Avec 6 rangées, il y a $2^6 = 64$ chemins.',
    etape: 'triangle-pascal',
  },
]
