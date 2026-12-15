// Copie 6e (4h) de `src/entrainement/6e-6h/generateurs6e/quizCombinatoire/banque.ts` (64gen80, « Analyse combinatoire », chantier GÉNÉRATEURS B du 14/12/2026).
/**
 * Banque TRIÉE du quiz vrai ⁄ faux 6e (4h) « Analyse combinatoire » (64gen80, mécanique de 6gen70). Huit thèmes, un par
 * point du cours 4h, dans l'ordre de la synthèse : dénombrer et petites cases, arrangements (Aₙᵖ, Bₙᵖ), permutations
 * (Pₙ, n!), permutations avec répétitions (Q, anagrammes), combinaisons (Cₙᵖ, poker), reconnaître le groupement (schéma,
 * dés, dominos), retour aux probabilités, triangle de Pascal. Chaque affirmation porte sa source en commentaire :
 * « 6gen70 thème#indice » (reprise telle quelle, ou « réécrite » sans vocabulaire de la 6e (6h)) ou « nouvelle — ex. n »
 * (exercice du manuel 4h, valeurs recalculées : `scratchpad/6e4h/ch6/generateurs-B/calculs.py`).
 * RETIRÉES de 6gen70 : tout le thème « binôme de Newton » sauf le triangle de Pascal (terme général, approximation
 * (1 + ε)ⁿ, rangs), tout le thème « loi binomiale », les combinaisons avec répétitions (Γ), les permutations circulaires
 * (table, collier), les groupes nommés ⁄ non nommés au sens multinomial, la loi nommée des tirages sans remise, la
 * comparaison des deux lois, la loterie avec bonus, la résolution de n(n − 3)/2 = 27 (équation combinatoire).
 * Pas de « grand calcul » (`.claude/rules/quiz-generators.md`) : une vérification rapide par affirmation.
 */
import type { FragmentConsigne, QuestionVraiFaux, VarianteQuizCombinatoire } from "../../core6e/quizCombinatoire.types";

function texte(valeur: string): FragmentConsigne {
  return { type: "texte", valeur };
}
function latex(valeur: string): FragmentConsigne {
  return { type: "latex", valeur };
}

export const BANQUE_QUIZ_COMBINATOIRE_64: Record<VarianteQuizCombinatoire, QuestionVraiFaux[]> = {
  groupements: [
    // 6gen70 denombrementFondamental#6
    {
      enonce: [texte("Le nombre de nombres à 4 chiffres TOUS DISTINCTS (chiffres de 0 à 9), premier chiffre non nul, est "), latex("9\\times9\\times8\\times7=4536"), texte(".")],
      reponse: true,
      justification: [texte("9 choix pour le premier chiffre (non nul), puis 9, 8 et 7 choix pour les positions suivantes (0 redevient disponible dès la 2ᵉ position).")],
    },
    // 6gen70 denombrementFondamental#7
    {
      enonce: [texte("Le nombre de nombres à 4 chiffres tous distincts (chiffres de 0 à 9), premier chiffre non nul, vaudrait "), latex("10\\times9\\times8\\times7=5040"), texte(" si l'on tenait correctement compte de la contrainte.")],
      reponse: false,
      justification: [texte("5040 ignore la contrainte du premier chiffre non nul (10 choix au lieu de 9) : la bonne valeur reste "), latex("4536"), texte(", pas "), latex("5040"), texte(".")],
    },
    // 6gen70 denombrementFondamental#8
    {
      enonce: [texte("Le nombre de nombres à 3 chiffres TOUS DISTINCTS (chiffres de 0 à 9), premier chiffre non nul, est "), latex("9\\times9\\times8=648"), texte(".")],
      reponse: true,
      justification: [texte("Même principe : 9 choix pour le premier chiffre (non nul), 9 puis 8 pour les 2 positions suivantes.")],
    },
    // 6gen70 denombrementFondamental#9
    {
      enonce: [texte("Le nombre de nombres à 3 chiffres tous distincts (chiffres de 0 à 9, premier chiffre non nul) vaut "), latex("9\\times8\\times7=504"), texte(", car le chiffre 0 ne peut figurer à aucune position.")],
      reponse: false,
      justification: [texte("Seul le premier chiffre doit être non nul : 0 reste permis aux 2ᵉ et 3ᵉ positions. La bonne valeur est "), latex("9\\times9\\times8=648"), texte(" ; "), latex("504"), texte(" compte les nombres de 3 chiffres distincts SANS aucun 0.")],
    },
    // 6gen70 denombrementFondamental#26
    {
      enonce: [texte("Le nombre de nombres à 5 chiffres TOUS DISTINCTS (chiffres de 0 à 9), premier chiffre non nul, est "), latex("9\\times9\\times8\\times7\\times6=27\\,216"), texte(".")],
      reponse: true,
      justification: [texte("Même principe qu'à 4 chiffres, avec une position de plus : 9 choix pour le premier chiffre, puis 9, 8, 7 et 6 pour les suivantes.")],
    },
    // 6gen70 denombrementFondamental#27
    {
      enonce: [texte("Pour compter les nombres de 4 chiffres tous distincts et pairs, il est inutile de séparer des cas : 5 choix pour le dernier chiffre (0, 2, 4, 6 ou 8), puis 9, 8 et 7 choix pour les autres positions.")],
      reponse: false,
      justification: [texte("Le nombre de choix du premier chiffre dépend du dernier : 9 si le dernier chiffre est 0, mais 8 seulement s'il est 2, 4, 6 ou 8 (le premier ne peut être ni 0 ni le dernier). Il faut séparer les deux cas, puis additionner.")],
    },
    // 6gen70 denombrementFondamental#28
    {
      enonce: [texte("Le nombre de nombres à 4 chiffres TOUS DISTINCTS se terminant par 0 est "), latex("9\\times8\\times7=504"), texte(" (le dernier chiffre est imposé, le premier a 9 choix, puis 8 et 7).")],
      reponse: true,
      justification: [texte("Le 0 étant consommé par la dernière position, le premier chiffre peut prendre n'importe lequel des 9 chiffres non nuls restants, puis 8 et 7 pour les 2 positions du milieu.")],
    },
    // 6gen70 denombrementFondamental#29
    {
      enonce: [texte("Le nombre de nombres à 4 chiffres TOUS DISTINCTS ne contenant PAS le chiffre 0 vaut "), latex("8\\times8\\times7\\times6=2688"), texte(", exactement comme pour n'importe quel autre chiffre exclu.")],
      reponse: false,
      justification: [texte("Exclure 0 est le seul cas où le premier chiffre ne perd rien (il excluait déjà 0) : "), latex("9\\times8\\times7\\times6=3024"), texte(". La valeur "), latex("2688"), texte(" vaut pour tout chiffre exclu NON NUL, jamais pour 0.")],
    },
    // 6gen70 denombrementFondamental#30
    {
      enonce: [texte("Parmi les 4536 nombres à 4 chiffres tous distincts, ceux qui CONTIENNENT le chiffre 7 sont au nombre de "), latex("4536-2688=1848"), texte(", obtenus en retirant du total les 2688 qui ne le contiennent pas.")],
      reponse: true,
      justification: [texte("Passer par le complément est la technique attendue : "), latex("8\\times8\\times7\\times6=2688"), texte(" nombres sans aucun 7, d'où "), latex("4536-2688=1848"), texte(" nombres en contenant au moins un.")],
    },
    // 6gen70 denombrementFondamental#18
    {
      enonce: [texte("Pour une plaque d'immatriculation à 2 lettres (parmi 26, répétitions autorisées) suivies de 3 chiffres (parmi 10, répétitions autorisées), il y a "), latex("26^2\\times10^3=676\\,000"), texte(" plaques possibles.")],
      reponse: true,
      justification: [texte("Principe multiplicatif : "), latex("26\\times26=676"), texte(" combinaisons de lettres, "), latex("10\\times10\\times10=1000"), texte(" de chiffres, soit "), latex("676\\times1000=676\\,000"), texte(".")],
    },
    // 6gen70 denombrementFondamental#19
    {
      enonce: [texte("Pour une plaque d'immatriculation à 2 lettres (parmi 26) suivies de 3 chiffres (parmi 10), si l'on impose que les 2 lettres soient DIFFÉRENTES (chiffres toujours libres de se répéter), le nombre total de plaques passe à "), latex("25\\times25\\times10^3=625\\,000"), texte(".")],
      reponse: false,
      justification: [texte("Il faut "), latex("26"), texte(" choix pour la première lettre puis "), latex("25"), texte(" pour la seconde (différente de la première), soit "), latex("26\\times25\\times1000=650\\,000"), texte(", pas "), latex("625\\,000"), texte(".")],
    },
    // 6gen70 denombrementCombine#4
    {
      enonce: [texte("Un comité est formé de 2 personnes choisies parmi 8 hommes ET, indépendamment, 2 personnes choisies parmi 6 femmes : "), latex("C_{8}^{2}\\times C_{6}^{2}=28\\times15=420"), texte(" façons.")],
      reponse: true,
      justification: [texte("Les deux choix étant indépendants, on MULTIPLIE le nombre de façons pour chacun : "), latex("28\\times15=420"), texte(".")],
    },
    // 6gen70 denombrementCombine#5
    {
      enonce: [texte("Un comité de 2 personnes choisies parmi 8 hommes et, indépendamment, de 2 personnes choisies parmi 6 femmes peut se former de "), latex("C_{8}^{2}+C_{6}^{2}=28+15=43"), texte(" façons, puisque les deux choix sont indépendants.")],
      reponse: false,
      justification: [texte("Un ET entre deux choix INDÉPENDANTS se traduit par une MULTIPLICATION, jamais une addition : la bonne valeur est "), latex("420"), texte(", pas "), latex("43"), texte(".")],
    },
    // 6gen70 denombrementCombine#6
    {
      enonce: [texte("On choisit 3 personnes, TOUTES parmi le même groupe (soit les 3 parmi un groupe de 10, soit les 3 parmi un groupe de 15, jamais un mélange des deux) : "), latex("C_{10}^{3}+C_{15}^{3}=120+455=575"), texte(" façons.")],
      reponse: true,
      justification: [texte("Un OU exclusif entre 2 cas qui ne se recouvrent jamais s'additionne : "), latex("120+455=575"), texte(".")],
    },
    // 6gen70 denombrementCombine#7
    {
      enonce: [texte("Pour choisir 3 personnes toutes dans le même groupe (soit les 3 parmi un groupe de 10, soit les 3 parmi un groupe de 15), il y a "), latex("C_{10}^{3}\\times C_{15}^{3}=120\\times455=54\\,600"), texte(" façons, car il faut combiner les deux choix.")],
      reponse: false,
      justification: [texte("Il s'agit d'un OU exclusif (jamais les deux groupes en même temps), donc une ADDITION, pas une multiplication : la bonne valeur reste "), latex("575"), texte(".")],
    },
    // nouvelle — ex. 2 a
    {
      enonce: [texte("Parmi les "), latex("27\\,216"), texte(" nombres de cinq chiffres tous différents, ceux qui se terminent par 9 sont au nombre de "), latex("8\\times8\\times7\\times6=2\\,688"), texte(".")],
      reponse: true,
      justification: [texte("On remplit d'abord la case la plus contrainte : 9 à la fin ; le premier chiffre n'est ni 0 ni 9 (8 choix), puis 8, 7 et 6 choix.")],
    },
    // nouvelle — ex. 2 b
    {
      enonce: [texte("Parmi les nombres de cinq chiffres tous différents, ceux qui commencent par 12 sont au nombre de "), latex("10\\times9\\times8=720"), texte(".")],
      reponse: false,
      justification: [texte("Les chiffres 1 et 2 sont déjà pris : il reste 8, puis 7, puis 6 choix, soit "), latex("8\\times7\\times6=336"), texte(".")],
    },
    // nouvelle — synthèse 1
    {
      enonce: [texte("Dans le procédé des petites cases, on commence par remplir la case qui a le plus de contraintes.")],
      reponse: true,
      justification: [texte("Une contrainte (premier chiffre non nul, dernier chiffre pair…) réduit les choix de sa case : la traiter d'abord évite de devoir séparer des cas.")],
    },
  ],
  arrangements: [
    // 6gen70 denombrementFondamental#0
    {
      enonce: [texte("Le nombre de façons de CHOISIR ET ORDONNER 3 éléments parmi 8, noté "), latex("A_{8}^{3}"), texte(", vaut "), latex("8\\times7\\times6=336"), texte(".")],
      reponse: true,
      justification: [texte("C'est la définition d'un arrangement : à chaque étape, un élément de moins est disponible.")],
    },
    // 6gen70 denombrementFondamental#20
    {
      enonce: [texte("Avec les 6 chiffres 1, 2, 5, 7, 8 et 9, on peut écrire "), latex("6^4=1296"), texte(" nombres à 4 chiffres si la répétition d'un même chiffre est AUTORISÉE, contre seulement "), latex("A_{6}^{4}=6\\times5\\times4\\times3=360"), texte(" si elle est interdite.")],
      reponse: true,
      justification: [texte("Avec répétition, chaque position dispose toujours des 6 chiffres ("), latex("6^4"), texte(") ; sans répétition, le pool perd un chiffre à chaque position ("), latex("6\\times5\\times4\\times3"), texte(").")],
    },
    // 6gen70 denombrementFondamental#21
    {
      enonce: [texte("Pour écrire des nombres à 4 chiffres avec les 6 chiffres 1, 2, 5, 7, 8 et 9, autoriser la répétition ne peut que FAIRE DIMINUER le dénombrement, puisqu'il faut ensuite retirer toutes les écritures contenant deux fois le même chiffre.")],
      reponse: false,
      justification: [texte("Autoriser la répétition ne retire rien du tout : chaque position dispose d'au moins autant de choix qu'avant, et strictement plus dès la 2ᵉ — d'où "), latex("1296>360"), texte(", jamais l'inverse.")],
    },
    // 6gen70 denombrementProblemes#14 (réécrite)
    {
      enonce: [texte("Un appareil a 3 boutons ; chacun se règle sur 4 positions, indépendamment des autres : il y a "), latex("B_4^3=4^3=64"), texte(" réglages possibles.")],
      reponse: true,
      justification: [texte("Principe multiplicatif : chacun des 3 éléments a 4 réglages possibles, indépendamment des autres, soit "), latex("4\\times4\\times4=64"), texte(".")],
    },
    // 6gen70 denombrementProblemes#15 (réécrite)
    {
      enonce: [texte("Un appareil a 3 boutons ; chacun se règle sur 4 positions, indépendamment des autres : il y a "), latex("3^4=81"), texte(" réglages possibles.")],
      reponse: false,
      justification: [texte("C'est le nombre de positions qui est la base et le nombre d'éléments l'exposant : "), latex("4^3=64"), texte(", pas "), latex("3^4=81"), texte(" — les deux ont d'ailleurs des valeurs différentes.")],
    },
    // 6gen70 denombrementProblemes#16 (réécrite)
    {
      enonce: [texte("Un appareil a 3 boutons et chacun se règle sur 4 positions. Si les 3 boutons doivent être sur des positions toutes différentes, il reste "), latex("A_4^3=4\\times3\\times2=24"), texte(" réglages, moins que les 64 réglages sans contrainte.")],
      reponse: true,
      justification: [texte("Interdire la répétition réduit toujours les possibilités : "), latex("24<64"), texte(".")],
    },
    // 6gen70 denombrementProblemes#17 (réécrite)
    {
      enonce: [texte("Un appareil a 3 boutons et chacun se règle sur 4 positions. Imposer des positions toutes différentes ne change pas le nombre de réglages : 64 dans les deux cas.")],
      reponse: false,
      justification: [texte("Le nombre d'éléments/positions ne change pas, mais la CONTRAINTE (répétition permise ou non) change bien le décompte : "), latex("24\\neq64"), texte(".")],
    },
    // 6gen70 denombrementProblemes#33 (réécrite)
    {
      enonce: [texte("Un appareil a 4 boutons ; chacun se règle sur 5 positions : il y a "), latex("5^4=625"), texte(" réglages ; si les 4 positions doivent être toutes différentes, il n'en reste que "), latex("A_5^4=5\\times4\\times3\\times2=120"), texte(".")],
      reponse: true,
      justification: [texte("Le passage de 625 à 120 vient de l'interdiction de répéter une position d'un bouton à l'autre.")],
    },
    // nouvelle — ex. 4 d
    {
      enonce: [texte("On peut écrire "), latex("B_{26}^{3}=26^3=17\\,576"), texte(" « mots » de trois lettres quand une lettre peut revenir.")],
      reponse: true,
      justification: [texte("Chaque lettre a 26 choix, indépendamment des autres : arrangement avec répétitions de 3 éléments parmi 26.")],
    },
    // nouvelle — ex. 4 f
    {
      enonce: [texte("Un code bancaire de quatre chiffres tous différents peut être choisi de "), latex("B_{10}^{4}=10^4=10\\,000"), texte(" façons.")],
      reponse: false,
      justification: [texte("Les chiffres sont tous différents : pas de répétition, c'est "), latex("A_{10}^{4}=10\\times9\\times8\\times7=5\\,040"), texte(".")],
    },
    // nouvelle — définition 6.2
    {
      enonce: [latex("A_{10}^{4}=10\\times9\\times8\\times7\\times6"), texte(".")],
      reponse: false,
      justification: [latex("A_n^p"), texte(" a "), latex("p"), texte(" facteurs décroissants à partir de "), latex("n"), texte(" : ici 4 facteurs, "), latex("A_{10}^{4}=10\\times9\\times8\\times7=5\\,040"), texte(".")],
    },
    // nouvelle — ex. 4 a
    {
      enonce: [texte("Avec cinq chiffres non nuls donnés, on peut former "), latex("A_5^3=5\\times4\\times3=60"), texte(" nombres de trois chiffres différents.")],
      reponse: true,
      justification: [texte("L'ordre des chiffres compte et un chiffre ne revient pas : arrangement simple de 3 éléments parmi 5.")],
    },
    // nouvelle — ex. 4 g
    {
      enonce: [texte("Le code d'un coffre-fort est obtenu sur 4 roulettes qui portent chacune les 20 premières lettres de l'alphabet : il y a "), latex("A_{20}^{4}"), texte(" codes.")],
      reponse: false,
      justification: [texte("Deux roulettes peuvent montrer la même lettre : c'est un arrangement avec répétitions, "), latex("B_{20}^{4}=20^4=160\\,000"), texte(".")],
    },
  ],
  permutations: [
    // 6gen70 denombrementFondamental#4
    {
      enonce: [latex("0!=1"), texte(" par convention.")],
      reponse: true,
      justification: [texte("C'est la convention standard, cohérente avec "), latex("n!=n\\times(n-1)!"), texte(" prolongée jusqu'à "), latex("n=0"), texte(".")],
    },
    // 6gen70 denombrementFondamental#5
    {
      enonce: [texte("Par convention, "), latex("0!=0"), texte(".")],
      reponse: false,
      justification: [texte("C'est faux : "), latex("0!=1"), texte(", jamais "), latex("0"), texte(".")],
    },
    // 6gen70 denombrementFondamental#22
    {
      enonce: [texte("Avec les 4 lettres A, E, M et R, toutes distinctes et TOUTES utilisées, on peut former "), latex("P_{4}=4!=24"), texte(" \"mots\" différents (sans exiger qu'ils aient un sens).")],
      reponse: true,
      justification: [texte("Une permutation simple de "), latex("p"), texte(" éléments distincts vaut "), latex("p!"), texte(" : ici "), latex("4\\times3\\times2\\times1=24"), texte(".")],
    },
    // 6gen70 denombrementFondamental#23
    {
      enonce: [texte("La permutation simple exige une formule à part : poser "), latex("p=n"), texte(" dans "), latex("A_{n}^{p}=\\dfrac{n!}{(n-p)!}"), texte(" donnerait "), latex("\\dfrac{n!}{0!}"), texte(", une expression qui n'a pas de sens.")],
      reponse: false,
      justification: [latex("0!=1"), texte(" par convention, donc "), latex("A_{n}^{n}=\\dfrac{n!}{0!}=n!=P_{n}"), texte(" : la permutation simple est exactement le cas "), latex("p=n"), texte(" de l'arrangement.")],
    },
    // 6gen70 denombrementFondamental#31
    {
      enonce: [texte("Pour ranger sur une étagère 3 groupes de livres (2, 3 et 4 livres) en gardant chaque groupe RASSEMBLÉ, il y a "), latex("3!\\times2!\\times3!\\times4!=6\\times2\\times6\\times24=1728"), texte(" rangements possibles.")],
      reponse: true,
      justification: [texte("Chaque groupe compte pour UNE unité : "), latex("3!"), texte(" façons d'ordonner les 3 blocs, multipliées par les ordres internes de chaque groupe ("), latex("2!"), texte(", "), latex("3!"), texte(" et "), latex("4!"), texte(").")],
    },
    // 6gen70 denombrementFondamental#32
    {
      enonce: [texte("Dans un mot de 7 lettres toutes différentes, imposer que 3 lettres précises restent consécutives DANS UN ORDRE IMPOSÉ laisse "), latex("5!\\times3!=720"), texte(" mots possibles.")],
      reponse: false,
      justification: [texte("Un ordre IMPOSÉ à l'intérieur du bloc ne laisse qu'UN seul arrangement interne : "), latex("5!\\times1=120"), texte(". La valeur "), latex("5!\\times3!=720"), texte(" correspond au cas où l'ordre interne des 3 lettres est LIBRE.")],
    },
    // nouvelle — ex. 1 a 6
    {
      enonce: [latex("A_{9}^{3}=\\dfrac{9!}{6!}=9\\times8\\times7=504"), texte(".")],
      reponse: true,
      justification: [texte("On simplifie "), latex("9!"), texte(" par "), latex("6!"), texte(" : il reste les trois facteurs "), latex("9\\times8\\times7"), texte(", comme le dit "), latex("A_n^p=\\dfrac{n!}{(n-p)!}"), texte(".")],
    },
    // nouvelle — ex. 1 a 5
    {
      enonce: [latex("\\dfrac{70!}{69!}=\\dfrac{70}{69}"), texte(".")],
      reponse: false,
      justification: [latex("70!=70\\times69!"), texte(" : le quotient vaut "), latex("70"), texte(".")],
    },
    // nouvelle — ex. 1 b 1
    {
      enonce: [texte("Pour tout naturel "), latex("n"), texte(", "), latex("(n+1)!=(n+1)\\times n!"), texte(".")],
      reponse: true,
      justification: [latex("(n+1)!"), texte(" est le produit de tous les naturels de 1 à "), latex("n+1"), texte(" : c'est "), latex("n!"), texte(" multiplié par le dernier facteur "), latex("n+1"), texte(".")],
    },
    // nouvelle — ex. 1 b 3
    {
      enonce: [texte("Pour tout naturel "), latex("n\\geq1"), texte(", "), latex("\\dfrac{(n+1)!}{(n-1)!}=n+1"), texte(".")],
      reponse: false,
      justification: [texte("Il reste deux facteurs : "), latex("\\dfrac{(n+1)!}{(n-1)!}=(n+1)\\times n=n^2+n"), texte(".")],
    },
    // nouvelle — ex. 15 a
    {
      enonce: [texte("On peut ranger 13 livres tous différents sur une étagère de "), latex("13!=6\\,227\\,020\\,800"), texte(" façons.")],
      reponse: true,
      justification: [texte("Tous les livres sont placés, l'ordre compte : permutation simple "), latex("P_{13}=13!"), texte(".")],
    },
    // nouvelle — ex. 1 a 8
    {
      enonce: [latex("\\dfrac{7!}{10!}=720"), texte(".")],
      reponse: false,
      justification: [latex("10!=10\\times9\\times8\\times7!"), texte(" : le quotient vaut "), latex("\\dfrac{1}{720}"), texte(", pas "), latex("720"), texte(".")],
    },
    // nouvelle — exploration 2
    {
      enonce: [texte("Avec les cinq lettres du mot KARIM, toutes différentes, on peut écrire "), latex("5^5=3\\,125"), texte(" « mots » qui utilisent chaque lettre une fois.")],
      reponse: false,
      justification: [texte("Chaque lettre est utilisée une seule fois : permutation simple, "), latex("P_5=5!=120"), texte(".")],
    },
  ],
  "permutations-repetitions": [
    // 6gen70 denombrementCombine#20 (réécrite)
    {
      enonce: [texte("Le mot MISSISSIPPI compte 11 lettres (1 M, 4 I, 4 S, 2 P) : le nombre de « mots » qu'on peut écrire avec toutes ces lettres est "), latex("\\dfrac{11!}{4!\\times4!\\times2!}"), texte(".")],
      reponse: true,
      justification: [texte("On divise "), latex("11!"), texte(" par les factorielles des effectifs répétés ("), latex("4!"), texte(" pour les I, "), latex("4!"), texte(" pour les S, "), latex("2!"), texte(" pour les P) : les réordonnancements de lettres identiques ne produisent aucun mot nouveau.")],
    },
    // 6gen70 denombrementCombine#21 (réécrite)
    {
      enonce: [texte("Le nombre de « mots » qu'on peut écrire avec les 11 lettres de MISSISSIPPI (1 M, 4 I, 4 S, 2 P) est "), latex("\\dfrac{11!}{4!+4!+2!}"), texte(".")],
      reponse: false,
      justification: [texte("On divise par le PRODUIT des factorielles, jamais par leur somme : "), latex("\\dfrac{11!}{4!\\times4!\\times2!}"), texte(".")],
    },
    // 6gen70 denombrementCombine#22 (réécrite)
    {
      enonce: [texte("Avec les lettres de MISSISSIPPI, on peut écrire "), latex("34\\,650"), texte(" « mots » ; le mot MISSISSIPPI a donc "), latex("34\\,650"), texte(" anagrammes, c'est-à-dire "), latex("34\\,650"), texte(" mots différents de lui.")],
      reponse: false,
      justification: [texte("Parmi les 34 650 permutations figure le mot MISSISSIPPI lui-même : les mots différents du mot de départ sont "), latex("34\\,650-1=34\\,649"), texte(".")],
    },
    // 6gen70 denombrementCombine#23 (réécrite)
    {
      enonce: [texte("Avec les 6 lettres du mot BALLON (dont 2 L), on peut écrire "), latex("\\dfrac{6!}{2!}=360"), texte(" « mots ».")],
      reponse: true,
      justification: [latex("\\dfrac{720}{2}=360"), texte(" : seules les 2 lettres L sont interchangeables entre elles, d'où une unique division par "), latex("2!"), texte(".")],
    },
    // 6gen70 denombrementCombine#24 (réécrite)
    {
      enonce: [texte("Si les 11 lettres de MISSISSIPPI étaient toutes différentes, on pourrait écrire autant de « mots » qu'avec les vraies lettres : le compte ne dépend que du nombre de lettres.")],
      reponse: false,
      justification: [texte("Sans lettre répétée, tous les dénominateurs valent "), latex("1!"), texte(" et la formule redonne "), latex("11!"), texte(", bien plus grand : diviser par "), latex("4!\\times4!\\times2!"), texte(" vient justement des lettres répétées.")],
    },
    // 6gen70 denombrementProblemes#12 (réécrite)
    {
      enonce: [texte("12 objets sont répartis dans 3 boîtes numérotées qui en reçoivent 6, 4 et 2. Le nombre de répartitions possibles est "), latex("\\dfrac{12!}{6!\\times4!\\times2!}"), texte(".")],
      reponse: true,
      justification: [texte("C'est une permutation avec répétitions : on écrit un « mot » de 12 lettres avec 6 fois le numéro 1, 4 fois le numéro 2 et 2 fois le numéro 3.")],
    },
    // 6gen70 denombrementProblemes#13 (réécrite)
    {
      enonce: [texte("Le nombre de répartitions de 12 objets dans 3 boîtes numérotées qui en reçoivent 6, 4 et 2 vaut "), latex("C_{12}^{6}+C_{12}^{4}+C_{12}^{2}"), texte(", en additionnant les choix pour chaque boîte.")],
      reponse: false,
      justification: [texte("Il faut MULTIPLIER des choix successifs dans le pool RESTANT à chaque étape ("), latex("C_{12}^{6}\\times C_{6}^{4}\\times C_{2}^{2}"), texte("), jamais additionner des combinaisons calculées séparément sur les 12 objets d'origine.")],
    },
    // nouvelle — synthèse 3
    {
      enonce: [texte("Avec les lettres du mot INTERPRETE (deux T, trois E, deux R), on peut écrire "), latex("Q_{10}^{2,3,2}=\\dfrac{10!}{2!\\,3!\\,2!}=151\\,200"), texte(" « mots ».")],
      reponse: true,
      justification: [texte("Échanger deux lettres identiques ne change pas le mot : on divise "), latex("10!"), texte(" par "), latex("2!"), texte(", "), latex("3!"), texte(" et "), latex("2!"), texte(".")],
    },
    // nouvelle — synthèse 3
    {
      enonce: [texte("Le mot INTERPRETE a "), latex("151\\,199"), texte(" anagrammes.")],
      reponse: true,
      justification: [texte("Une anagramme est un mot différent du mot donné : on retire le mot lui-même, "), latex("151\\,200-1=151\\,199"), texte(".")],
    },
    // nouvelle — exploration 2
    {
      enonce: [texte("Le mot ANNE a 12 anagrammes.")],
      reponse: false,
      justification: [texte("Avec ces lettres, on écrit "), latex("\\dfrac{4!}{2!}=12"), texte(" mots, dont ANNE lui-même : il y a "), latex("11"), texte(" anagrammes.")],
    },
    // nouvelle — exploration 2
    {
      enonce: [texte("Avec les lettres du mot YVETTE, on peut écrire "), latex("\\dfrac{6!}{2!}=360"), texte(" « mots ».")],
      reponse: false,
      justification: [texte("Deux lettres sont répétées, E et T : "), latex("\\dfrac{6!}{2!\\,2!}=180"), texte(".")],
    },
    // nouvelle — ex. 19
    {
      enonce: [texte("On peut distribuer 9 cadeaux différents à 4 enfants, 3 au plus jeune et 2 à chacun des autres, de "), latex("\\dfrac{9!}{3!\\,2!\\,2!\\,2!}=7\\,560"), texte(" façons.")],
      reponse: true,
      justification: [texte("On écrit, pour chaque cadeau, le nom de l'enfant qui le reçoit : un « mot » de 9 lettres avec 3 fois le plus jeune et 2 fois chacun des autres.")],
    },
    // nouvelle — exploration 2
    {
      enonce: [texte("Le mot KARIM, aux cinq lettres toutes différentes, a "), latex("5!-1=119"), texte(" anagrammes.")],
      reponse: true,
      justification: [texte("On compte les "), latex("5!=120"), texte(" permutations des lettres, puis on retire le mot KARIM lui-même.")],
    },
    // nouvelle — ex. 4 i
    {
      enonce: [texte("Avec toutes les lettres du mot VERVIERS, on peut écrire "), latex("8!=40\\,320"), texte(" « mots ».")],
      reponse: false,
      justification: [texte("Trois lettres sont répétées deux fois (V, E, R) : "), latex("\\dfrac{8!}{2!\\,2!\\,2!}=5\\,040"), texte(".")],
    },
  ],
  combinaisons: [
    // 6gen70 denombrementFondamental#1
    {
      enonce: [texte("Le nombre de façons de CHOISIR 3 éléments parmi 8 SANS tenir compte de l'ordre, "), latex("C_{8}^{3}"), texte(", vaut aussi 336, comme "), latex("A_{8}^{3}"), texte(".")],
      reponse: false,
      justification: [texte("Ignorer l'ordre réduit le compte : "), latex("C_{8}^{3}=56"), texte(", bien moins que "), latex("A_{8}^{3}=336"), texte(" — les deux notions sont différentes.")],
    },
    // 6gen70 denombrementFondamental#2
    {
      enonce: [latex("C_{8}^{3}=\\dfrac{A_{8}^{3}}{3!}=\\dfrac{336}{6}=56"), texte(".")],
      reponse: true,
      justification: [texte("Diviser par "), latex("3!"), texte(" retire les réordonnancements internes des 3 éléments choisis, qui ne comptent plus une fois l'ordre ignoré.")],
    },
    // 6gen70 denombrementFondamental#3
    {
      enonce: [texte("Pour tous entiers "), latex("0\\leq p\\leq n"), texte(", on a "), latex("A_{n}^{p}=C_{n}^{p}+p!"), texte(".")],
      reponse: false,
      justification: [texte("La relation correcte est une multiplication, pas une addition : "), latex("A_{n}^{p}=C_{n}^{p}\\times p!"), texte(" (chaque groupe de "), latex("p"), texte(" éléments s'ordonne de "), latex("p!"), texte(" façons).")],
    },
    // 6gen70 denombrementFondamental#10
    {
      enonce: [latex("D(n)=\\dfrac{n(n-3)}{2}"), texte(" donne le nombre de diagonales d'un polygone convexe à "), latex("n"), texte(" côtés ; pour "), latex("n=9"), texte(", "), latex("D(9)=27"), texte(".")],
      reponse: true,
      justification: [latex("D(9)=\\dfrac{9\\times6}{2}=\\dfrac{54}{2}=27"), texte(".")],
    },
    // 6gen70 denombrementFondamental#11
    {
      enonce: [texte("Le nombre de diagonales d'un polygone à "), latex("n"), texte(" côtés est donné par "), latex("\\dfrac{n(n-1)}{2}"), texte(", exactement comme le nombre total de segments reliant 2 sommets quelconques (côtés ET diagonales confondus).")],
      reponse: false,
      justification: [texte("Cette formule ("), latex("\\dfrac{n(n-1)}{2}=C_{n}^{2}"), texte(") compte TOUS les segments, côtés compris — pour n'avoir QUE les diagonales, il faut retirer les "), latex("n"), texte(" côtés : "), latex("\\dfrac{n(n-1)}{2}-n=\\dfrac{n(n-3)}{2}"), texte(".")],
    },
    // 6gen70 denombrementCombine#18
    {
      enonce: [texte("Le coefficient "), latex("C_{20}^{6}"), texte(" vaut aussi "), latex("C_{20}^{14}"), texte(", par la symétrie "), latex("C_{n}^{p}=C_{n}^{n-p}"), texte(".")],
      reponse: true,
      justification: [texte("Choisir 6 personnes parmi 20 revient à en laisser 14 de côté : les deux dénombrements sont égaux.")],
    },
    // 6gen70 denombrementCombine#19
    {
      enonce: [texte("Pour choisir 6 personnes parmi 20, "), latex("C_{20}^{6}=C_{20}^{6}\\times2"), texte(", car on pourrait choisir les 6 personnes OU les 14 personnes restantes, ce qui doublerait le compte.")],
      reponse: false,
      justification: [texte("Choisir les 6 ou choisir les 14 restantes désigne LA MÊME sélection (un même groupe de 6 personnes détermine entièrement les 14 laissées de côté) : il n'y a rien à doubler, "), latex("C_{20}^{6}=C_{20}^{14}"), texte(", pas le double de lui-même.")],
    },
    // 6gen70 denombrementCombine#2
    {
      enonce: [texte("Pour élire un président et 2 vice-présidents (les 2 vice-présidents étant interchangeables entre eux) parmi 10 candidats, il y a "), latex("10\\times C_{9}^{2}=360"), texte(" façons.")],
      reponse: true,
      justification: [texte("10 choix pour le président, puis "), latex("C_{9}^{2}=36"), texte(" façons de choisir les 2 vice-présidents (sans ordre) parmi les 9 restants : "), latex("10\\times36=360"), texte(".")],
    },
    // 6gen70 denombrementCombine#3
    {
      enonce: [texte("Le nombre de façons d'élire un président et 2 vice-présidents (interchangeables entre eux) parmi 10 candidats pourrait s'écrire "), latex("C_{10}^{3}"), texte(", puisqu'on choisit 3 personnes au total parmi 10.")],
      reponse: false,
      justification: [latex("C_{10}^{3}=120"), texte(", très différent de "), latex("360"), texte(" : le président a un RÔLE DISTINCT des vice-présidents, "), latex("C_{10}^{3}"), texte(" ignore complètement cette distinction de rôle.")],
    },
    // 6gen70 denombrementCombine#14
    {
      enonce: [texte("On choisit 6 personnes parmi 20, dont X et Y qui ne peuvent jamais être choisis ensemble. Le nombre de choix valides s'écrit "), latex("C_{20}^{6}-C_{18}^{4}"), texte(".")],
      reponse: true,
      justification: [texte("Du total sans contrainte ("), latex("C_{20}^{6}"), texte("), on retire les choix où X et Y sont tous les deux présents : il reste alors 4 places parmi les 18 autres personnes ("), latex("C_{18}^{4}"), texte(").")],
    },
    // 6gen70 denombrementCombine#15
    {
      enonce: [texte("Pour choisir 6 personnes parmi 20 sans que 2 personnes précises X et Y soient jamais choisies ensemble, il suffit d'ADDITIONNER "), latex("C_{18}^{4}"), texte(" à "), latex("C_{20}^{6}"), texte(" plutôt que de le soustraire, pour ne pas exclure les cas interdits.")],
      reponse: false,
      justification: [texte("Il faut au contraire RETIRER les cas interdits (X et Y ensemble) du total, donc SOUSTRAIRE : "), latex("C_{20}^{6}-C_{18}^{4}"), texte(", jamais additionner.")],
    },
    // 6gen70 denombrementCombine#16
    {
      enonce: [texte("On choisit 6 personnes parmi 20, dont X et Y qui doivent être choisis ensemble ou pas du tout. Le nombre de choix valides s'écrit "), latex("C_{18}^{4}+C_{18}^{6}"), texte(".")],
      reponse: true,
      justification: [texte("Deux cas disjoints : X et Y présents (4 places parmi les 18 autres, "), latex("C_{18}^{4}"), texte(") ou X et Y absents (6 places parmi les 18 autres, "), latex("C_{18}^{6}"), texte(") ; on additionne.")],
    },
    // 6gen70 denombrementCombine#17
    {
      enonce: [texte("Pour choisir 6 personnes parmi 20, la contrainte « X et Y ensemble ou absents tous les deux » donne le même nombre de choix que la contrainte opposée « X et Y jamais ensemble ».")],
      reponse: false,
      justification: [texte("Ce sont deux contraintes différentes qui donnent deux nombres différents : "), latex("C_{18}^{4}+C_{18}^{6}"), texte(" d'un côté, "), latex("C_{20}^{6}-C_{18}^{4}"), texte(" de l'autre (21 624 contre 35 700).")],
    },
    // 6gen70 denombrementFondamental#33
    {
      enonce: [texte("Le nombre de mains de 5 cartes, dans un jeu de 52, contenant OBLIGATOIREMENT 2 cartes précises fixées à l'avance est "), latex("C_{50}^{3}=19\\,600"), texte(".")],
      reponse: true,
      justification: [texte("Les 2 cartes imposées occupent 2 places d'office ; il reste à choisir 3 cartes parmi les 50 autres, sans ordre.")],
    },
    // 6gen70 denombrementProblemes#0
    {
      enonce: [texte("Dans un jeu de 32 cartes (8 hauteurs × 4 couleurs), le nombre de mains de 5 cartes formant un CARRÉ (4 cartes de même hauteur + 1 autre carte) est "), latex("8\\times28=224"), texte(" (8 hauteurs pour le carré, puis 28 cartes restantes parmi les 7 autres hauteurs × 4 couleurs).")],
      reponse: true,
      justification: [texte("Le carré utilise automatiquement les 4 couleurs d'une hauteur ("), latex("C_{4}^{4}=1"), texte("), la carte restante vient d'une des 7 hauteurs restantes ("), latex("7\\times4=28"), texte(") : "), latex("8\\times28=224"), texte(".")],
    },
    // 6gen70 denombrementProblemes#1
    {
      enonce: [texte("Dans un jeu de 32 cartes (8 hauteurs × 4 couleurs), le nombre de mains de 5 cartes 'carré' (224) est le MÊME que le nombre de mains 'brelan' (3 cartes de même hauteur + 2 cartes de hauteurs différentes entre elles), qui vaut aussi "), latex("224"), texte(".")],
      reponse: false,
      justification: [texte("Le brelan vaut en réalité "), latex("10\\,752"), texte(", bien plus que "), latex("224"), texte(" : moins de contraintes (2 cartes libres au lieu d'1 fixée) laisse plus de possibilités.")],
    },
    // 6gen70 denombrementProblemes#2
    {
      enonce: [texte("Dans un jeu de 32 cartes (8 hauteurs × 4 couleurs), le nombre de mains de 5 cartes 'brelan' ("), latex("3"), texte(" cartes de même hauteur, "), latex("2"), texte(" cartes de hauteurs différentes entre elles et du brelan) vaut "), latex("32\\times336=10\\,752"), texte(".")],
      reponse: true,
      justification: [texte("8 hauteurs × 4 façons de choisir les couleurs du brelan ("), latex("C_{4}^{3}=4"), texte(") = 32, puis "), latex("C_{7}^{2}\\times4\\times4=336"), texte(" pour les 2 cartes restantes.")],
    },
    // 6gen70 denombrementProblemes#5
    {
      enonce: [texte("Dans un jeu de 32 cartes (8 hauteurs × 4 couleurs), le nombre de mains de 5 cartes 'deux paires' (2 paires de hauteurs différentes + 1 carte d'une 3ᵉ hauteur), qui vaut "), latex("24\\,192"), texte(", est PLUS GRAND que celui des mains 'paire' ("), latex("107\\,520"), texte(").")],
      reponse: false,
      justification: [latex("24\\,192<107\\,520"), texte(" : imposer une 2ᵉ paire est une contrainte SUPPLÉMENTAIRE, elle réduit le nombre de mains possibles, pas l'inverse.")],
    },
    // 6gen70 denombrementProblemes#20
    {
      enonce: [texte("Dans un jeu de 32 cartes (8 hauteurs × 4 couleurs), pour les mains de 5 cartes 'deux paires', les 2 hauteurs des paires se choisissent par "), latex("C_{8}^{2}=28"), texte(", puis 2 couleurs pour chaque paire ("), latex("6\\times6=36"), texte("), soit "), latex("1008"), texte(" ; la 5ᵉ carte apporte ensuite "), latex("6\\times4=24"), texte(" possibilités, d'où "), latex("1008\\times24=24\\,192"), texte(".")],
      reponse: true,
      justification: [texte("Les 2 hauteurs déjà utilisées par les paires ne sont plus disponibles pour la 5ᵉ carte : il reste 6 hauteurs × 4 couleurs.")],
    },
    // 6gen70 denombrementProblemes#21
    {
      enonce: [texte("Dans un jeu de 32 cartes (8 hauteurs × 4 couleurs), pour les mains de 5 cartes 'deux paires', les 2 hauteurs des paires se comptent "), latex("8\\times7=56"), texte(" : une hauteur pour la première paire, puis une autre pour la seconde.")],
      reponse: false,
      justification: [texte("Les 2 paires ne sont pas ordonnées entre elles : "), latex("8\\times7=56"), texte(" compterait chaque main DEUX fois. Le bon compte est "), latex("C_{8}^{2}=28"), texte(".")],
    },
    // 6gen70 denombrementProblemes#22
    {
      enonce: [texte("Dans un jeu de 32 cartes (8 hauteurs × 4 couleurs), pour les mains de 5 cartes 'paire', l'étape 1 vaut "), latex("8\\times C_{4}^{2}=48"), texte(" et l'étape 2 "), latex("C_{7}^{3}\\times4^3=35\\times64=2240"), texte(", d'où "), latex("48\\times2240=107\\,520"), texte(".")],
      reponse: true,
      justification: [texte("Hauteur de la paire (8) × 2 couleurs parmi 4, puis 3 hauteurs distinctes parmi les 7 restantes, chacune dans l'une de ses 4 couleurs.")],
    },
    // 6gen70 denombrementProblemes#23
    {
      enonce: [texte("Dans un jeu de 32 cartes, pour les mains « une paire », les 3 cartes restantes peuvent se choisir librement parmi les 28 cartes qui ne sont pas de la hauteur de la paire, soit "), latex("C_{28}^{3}"), texte(" possibilités.")],
      reponse: false,
      justification: [texte("Un choix libre pourrait donner 2 cartes de même hauteur (une 2ᵉ paire) : les 3 cartes doivent être de hauteurs toutes différentes, d'où "), latex("C_{7}^{3}\\times4^3"), texte(".")],
    },
    // nouvelle — synthèse 4
    {
      enonce: [texte("On peut former "), latex("C_{10}^{3}=120"), texte(" équipes de 3 élèves dans un groupe de 10.")],
      reponse: true,
      justification: [texte("Une équipe n'a pas d'ordre : "), latex("C_{10}^{3}=\\dfrac{A_{10}^{3}}{P_3}=\\dfrac{720}{6}=120"), texte(".")],
    },
  ],
  "reconnaitre-groupement": [
    // nouvelle — ex. 4 l
    {
      enonce: [texte("Former un bureau (président, secrétaire, trésorier) dans un club de 34 membres : l'ordre compte et personne ne revient, il y a "), latex("A_{34}^{3}=35\\,904"), texte(" bureaux.")],
      reponse: true,
      justification: [texte("Les postes sont différents : arrangement simple, "), latex("34\\times33\\times32=35\\,904"), texte(".")],
    },
    // nouvelle — ex. 4 b
    {
      enonce: [texte("Extraire une main de 8 cartes d'un jeu de 32 cartes est un arrangement : il y a "), latex("A_{32}^{8}"), texte(" mains.")],
      reponse: false,
      justification: [texte("Les cartes d'une main ne sont pas rangées : c'est une combinaison, "), latex("C_{32}^{8}=10\\,518\\,300"), texte(".")],
    },
    // nouvelle — ex. 4 e
    {
      enonce: [texte("Choisir 3 questions dans un examen qui en compte 10 se compte par "), latex("C_{10}^{3}=120"), texte(".")],
      reponse: true,
      justification: [texte("L'ordre des questions choisies ne compte pas et une question ne revient pas : combinaison.")],
    },
    // nouvelle — ex. 4 d
    {
      enonce: [texte("Écrire un mot de 3 lettres, une lettre pouvant revenir, est un arrangement simple : il y a "), latex("A_{26}^{3}"), texte(" mots.")],
      reponse: false,
      justification: [texte("Une lettre peut revenir : arrangement avec répétitions, "), latex("B_{26}^{3}=26^3=17\\,576"), texte(".")],
    },
    // nouvelle — ex. 4 h
    {
      enonce: [texte("Dans une urne de 5 boules rouges et 3 boules noires, il y a "), latex("C_5^2\\times C_3^1=30"), texte(" façons de tirer deux boules rouges et une boule noire.")],
      reponse: true,
      justification: [texte("On choisit les rouges parmi les rouges, ET la noire parmi les noires : on multiplie, "), latex("10\\times3=30"), texte(".")],
    },
    // nouvelle — ex. 4 j
    {
      enonce: [texte("Donner deux cartes d'entrée identiques à deux personnes d'un groupe de six est un arrangement : "), latex("A_6^2=30"), texte(" façons.")],
      reponse: false,
      justification: [texte("Les deux cartes sont identiques : seul compte le groupe des deux personnes, "), latex("C_6^2=15"), texte(".")],
    },
    // nouvelle — ex. 4 k
    {
      enonce: [texte("Avec les chiffres 2, 3, 5 et 8, on forme "), latex("P_4=4!=24"), texte(" nombres de quatre chiffres différents.")],
      reponse: true,
      justification: [texte("Tous les chiffres sont utilisés, l'ordre compte : permutation simple.")],
    },
    // 6gen70 denombrementCombine#8
    {
      enonce: [texte("Avec 6 valeurs possibles (comme les faces d'un domino), le nombre de dominos distincts (2 valeurs choisies avec répétition possible, sans tenir compte de l'ordre) est "), latex("C_{6}^{2}+6=15+6=21"), texte(".")],
      reponse: true,
      justification: [texte("15 dominos à 2 valeurs différentes ("), latex("C_{6}^{2}"), texte(") plus 6 dominos \"doubles\" (0-0, 1-1, ..., 5-5) : "), latex("15+6=21"), texte(".")],
    },
    // 6gen70 denombrementCombine#9
    {
      enonce: [texte("Avec 6 valeurs possibles par face, le nombre de dominos distincts (2 valeurs, répétition possible, ordre ignoré) se réduit aux "), latex("C_{6}^{2}=15"), texte(" façons de choisir 2 valeurs différentes, sans qu'il faille ajouter les dominos \"doubles\" (0-0, 1-1, etc.) séparément.")],
      reponse: false,
      justification: [latex("C_{6}^{2}=15"), texte(" oublie les 6 dominos doubles (mêmes valeurs des 2 côtés) : il FAUT les ajouter séparément pour obtenir le total "), latex("21"), texte(".")],
    },
    // 6gen70 denombrementCombine#10
    {
      enonce: [texte("En lançant 2 dés à 6 faces DISCERNABLES (par exemple de couleurs différentes), il y a "), latex("6^2=36"), texte(" résultats ordonnés possibles.")],
      reponse: true,
      justification: [texte("Chaque dé a 6 issues possibles, indépendamment l'un de l'autre, avec les dés distinguables l'ordre (rouge, bleu) compte : "), latex("6\\times6=36"), texte(".")],
    },
    // 6gen70 denombrementCombine#11 (réécrite)
    {
      enonce: [texte("En lançant 2 dés à 6 faces INDISCERNABLES (impossible de dire lequel est lequel), il y a "), latex("36"), texte(" résultats distincts possibles, comme avec des dés discernables, car le nombre de dés ne change pas.")],
      reponse: false,
      justification: [texte("Rendre les dés indiscernables fusionne les paires symétriques (« 3 puis 5 » et « 5 puis 3 » deviennent le même résultat) : il reste "), latex("15"), texte(" paires de valeurs différentes et "), latex("6"), texte(" doubles, soit "), latex("21"), texte(" résultats, pas "), latex("36"), texte(".")],
    },
    // 6gen70 denombrementCombine#31 (réécrite)
    {
      enonce: [texte("En lançant 2 dés à 4 faces INDISCERNABLES, il y a "), latex("C_{4}^{2}=6"), texte(" résultats distincts possibles.")],
      reponse: false,
      justification: [latex("C_{4}^{2}=6"), texte(" oublie les 4 doubles (1-1, 2-2, 3-3, 4-4) : il y a "), latex("6+4=10"), texte(" résultats.")],
    },
    // 6gen70 denombrementProblemes#6 (réécrite)
    {
      enonce: [texte("Avec 3 dés à 6 faces, les sommes 9 et 10 admettent chacune exactement 6 décompositions non ordonnées en 3 valeurs de 1 à 6.")],
      reponse: true,
      justification: [texte("C'est le point de départ du paradoxe du prince de Toscane : {1;2;6}, {1;3;5}, {1;4;4}, {2;2;5}, {2;3;4}, {3;3;3} pour 9, et 6 décompositions aussi pour 10.")],
    },
    // 6gen70 denombrementProblemes#7 (réécrite)
    {
      enonce: [texte("Puisque les sommes 9 et 10 ont le même nombre de décompositions non ordonnées (6 chacune), elles sont donc exactement AUSSI PROBABLES l'une que l'autre en lançant 3 dés.")],
      reponse: false,
      justification: [texte("C'est précisément le piège : les décompositions ne sont pas toutes équiprobables (certaines correspondent à plus de triplets ORDONNÉS que d'autres). Il faut compter les triplets ordonnés, pas les décompositions, pour comparer des probabilités.")],
    },
    // 6gen70 denombrementProblemes#8 (réécrite)
    {
      enonce: [texte("Pour comparer les chances des sommes 9 et 10 avec 3 dés, il faut compter les triplets ordonnés (1er, 2e, 3e dé), qui sont équiprobables, et non les décompositions.")],
      reponse: true,
      justification: [texte("Les 216 triplets ordonnés ont tous la même probabilité ; une décomposition, elle, correspond à 6, 3 ou 1 triplet selon les valeurs répétées (25 triplets pour 9, 27 pour 10).")],
    },
    // 6gen70 denombrementProblemes#9
    {
      enonce: [texte("Pour comparer les chances des sommes 9 et 10 avec 3 dés, compter les décompositions suffit, car chaque décomposition a la même probabilité.")],
      reponse: false,
      justification: [texte("Les décompositions ne sont pas équiprobables : {1;2;6} correspond à 6 triplets ordonnés, {3;3;3} à un seul. Il faut compter les triplets ordonnés.")],
    },
    // 6gen70 denombrementProblemes#10
    {
      enonce: [texte("Avec 3 dés, parmi les décompositions de la somme 9, le triplet "), latex("\\{1;2;6\\}"), texte(" (valeurs toutes différentes) admet "), latex("3!=6"), texte(" arrangements ordonnés distincts.")],
      reponse: true,
      justification: [texte("3 valeurs toutes différentes peuvent s'ordonner de "), latex("3!=6"), texte(" façons différentes sur les 3 dés.")],
    },
    // 6gen70 denombrementProblemes#11
    {
      enonce: [texte("Avec 3 dés, le triplet "), latex("\\{3;3;3\\}"), texte(" (les 3 dés affichent la même valeur), qui donne aussi la somme 9, admet lui aussi 6 arrangements ordonnés distincts, comme n'importe quel triplet.")],
      reponse: false,
      justification: [texte("Un triplet aux 3 valeurs IDENTIQUES n'admet qu'UN SEUL arrangement ordonné ("), latex("3!/3!=1"), texte("), car permuter des dés qui affichent tous la même valeur ne change rien à l'issue observée.")],
    },
    // 6gen70 denombrementProblemes#26
    {
      enonce: [texte("Pour la somme 10 avec 3 dés, les 6 décompositions sont "), latex("\\{1;3;6\\}"), texte(", "), latex("\\{1;4;5\\}"), texte(", "), latex("\\{2;2;6\\}"), texte(", "), latex("\\{2;3;5\\}"), texte(", "), latex("\\{2;4;4\\}"), texte(", "), latex("\\{3;3;4\\}"), texte(" ; comme "), latex("\\{2;2;6\\}"), texte(", "), latex("\\{2;4;4\\}"), texte(" et "), latex("\\{3;3;4\\}"), texte(" n'admettent que 3 arrangements chacune, le total des triplets ordonnés vaut "), latex("6+6+3+6+3+3=27"), texte(".")],
      reponse: true,
      justification: [texte("Une décomposition à 3 valeurs distinctes donne 6 triplets ordonnés, une décomposition contenant exactement une paire n'en donne que 3.")],
    },
    // 6gen70 denombrementProblemes#27
    {
      enonce: [texte("Avec 3 dés, chacune des 6 décompositions de la somme 10 admet "), latex("3!=6"), texte(" triplets ordonnés, d'où "), latex("6\\times6=36"), texte(" triplets au total.")],
      reponse: false,
      justification: [latex("3!=6"), texte(" ne vaut que pour des décompositions à 3 valeurs TOUTES différentes ; celles qui contiennent une paire n'en donnent que 3. Le vrai total est "), latex("27"), texte(", pas "), latex("36"), texte(".")],
    },
    // 6gen70 denombrementProblemes#28
    {
      enonce: [texte("Avec 3 dés, pour la somme 9, le détail des arrangements ordonnés s'écrit "), latex("6+6+3+3+6+1=25"), texte(" : le triplet "), latex("\\{3;3;3\\}"), texte(" n'apporte qu'un seul triplet ordonné.")],
      reponse: true,
      justification: [texte("Les décompositions "), latex("\\{1;2;6\\}"), texte(", "), latex("\\{1;3;5\\}"), texte(" et "), latex("\\{2;3;4\\}"), texte(" en apportent 6 chacune, "), latex("\\{1;4;4\\}"), texte(" et "), latex("\\{2;2;5\\}"), texte(" en apportent 3, et "), latex("\\{3;3;3\\}"), texte(" une seule.")],
    },
    // 6gen70 denombrementProblemes#29
    {
      enonce: [texte("Avec 3 dés, la somme 11 admet strictement PLUS de triplets ordonnés que la somme 10, puisqu'une somme plus grande laisse plus de combinaisons possibles.")],
      reponse: false,
      justification: [texte("Les sommes 10 et 11 admettent exactement le même nombre de triplets ordonnés : 27 chacune — et au-delà de 10-11, le nombre de triplets se met à DÉCROÎTRE.")],
    },
  ],
  probabilites: [
    // 6gen70 probabiliteHypergeometrique#0 (réécrite)
    {
      enonce: [texte("On tire "), latex("n"), texte(" éléments sans remise parmi "), latex("N"), texte(", dont "), latex("K"), texte(" sont « cherchés ». La probabilité d'obtenir exactement "), latex("k"), texte(" éléments cherchés est "), latex("\\dfrac{C_{K}^{k}\\times C_{N-K}^{n-k}}{C_{N}^{n}}"), texte(".")],
      reponse: true,
      justification: [texte("Cas favorables : "), latex("k"), texte(" éléments parmi les "), latex("K"), texte(" cherchés ET "), latex("n-k"), texte(" parmi les "), latex("N-K"), texte(" autres ; cas possibles : tous les tirages de "), latex("n"), texte(" éléments parmi "), latex("N"), texte(".")],
    },
    // 6gen70 probabiliteHypergeometrique#1 (réécrite)
    {
      enonce: [texte("On tire "), latex("n"), texte(" éléments sans remise parmi "), latex("N"), texte(", dont "), latex("K"), texte(" sont « cherchés ». La probabilité d'obtenir exactement "), latex("k"), texte(" éléments cherchés est "), latex("\\dfrac{C_{K}^{k}\\times C_{N-K}^{n-k}}{C_{N}^{k}}"), texte(", avec "), latex("C_{N}^{k}"), texte(" au dénominateur.")],
      reponse: false,
      justification: [texte("Le dénominateur doit compter TOUS les tirages possibles de "), latex("n"), texte(" éléments, soit "), latex("C_{N}^{n}"), texte(", jamais "), latex("C_{N}^{k}"), texte(".")],
    },
    // 6gen70 probabiliteHypergeometrique#2 (réécrite)
    {
      enonce: [texte("On tire 5 éléments sans remise parmi 20, dont 6 sont « cherchés ». La probabilité d'en obtenir exactement 2 est "), latex("\\dfrac{C_{6}^{2}\\times C_{14}^{3}}{C_{20}^{3}}"), texte(".")],
      reponse: false,
      justification: [texte("Le dénominateur compte tous les tirages de "), latex("n=5"), texte(" éléments : c'est "), latex("C_{20}^{5}"), texte(", jamais "), latex("C_{20}^{3}"), texte(".")],
    },
    // 6gen70 probabiliteHypergeometrique#4
    {
      enonce: [texte("Une urne contient 5 boules rouges et 5 boules bleues. On tire 3 boules successivement SANS remise. La probabilité d'obtenir exactement la séquence (rouge, rouge, bleue), DANS CET ORDRE PRÉCIS, vaut "), latex("\\dfrac{5}{10}\\times\\dfrac{4}{9}\\times\\dfrac{5}{8}=\\dfrac{5}{36}"), texte(".")],
      reponse: true,
      justification: [latex("\\dfrac{1}{2}\\times\\dfrac{4}{9}\\times\\dfrac{5}{8}=\\dfrac{10}{72}=\\dfrac{5}{36}"), texte(".")],
    },
    // 6gen70 probabiliteHypergeometrique#5
    {
      enonce: [texte("Une urne contient 5 boules rouges et 5 boules bleues ; on tire 3 boules successivement sans remise. La probabilité de la séquence (rouge, rouge, bleue), dans cet ordre précis, est la même que celle d'obtenir 2 rouges et 1 bleue dans un ordre QUELCONQUE, puisque les deux questions portent sur les mêmes 3 boules tirées.")],
      reponse: false,
      justification: [texte("La probabilité d'une SÉQUENCE précise ("), latex("\\dfrac{5}{36}"), texte(") est bien plus petite que celle de la COMPOSITION correspondante ("), latex("\\dfrac{5}{12}"), texte(", qui regroupe les 3 ordres possibles) — ce sont deux questions différentes.")],
    },
    // 6gen70 probabiliteHypergeometrique#6
    {
      enonce: [texte("Une urne contient 5 boules rouges et 5 boules bleues ; on tire 3 boules successivement sans remise. La probabilité d'obtenir 2 boules rouges et 1 boule bleue, DANS UN ORDRE QUELCONQUE, vaut "), latex("3\\times\\dfrac{5}{36}=\\dfrac{5}{12}"), texte(", car il existe "), latex("C_{3}^{2}=3"), texte(" façons d'arranger 2 rouges et 1 bleue parmi les 3 tirages.")],
      reponse: true,
      justification: [texte("3 positions possibles pour la boule bleue unique parmi les 3 tirages, chacune de probabilité "), latex("\\dfrac{5}{36}"), texte(" : "), latex("3\\times\\dfrac{5}{36}=\\dfrac{5}{12}"), texte(".")],
    },
    // 6gen70 probabiliteHypergeometrique#7 (réécrite)
    {
      enonce: [texte("Une urne contient 5 boules rouges et 5 boules bleues ; on tire 3 boules sans remise. La probabilité d'obtenir 2 rouges et 1 bleue, "), latex("\\dfrac{5}{12}"), texte(", se retrouve avec les combinaisons : "), latex("\\dfrac{C_{5}^{2}\\times C_{5}^{1}}{C_{10}^{3}}=\\dfrac{10\\times5}{120}=\\dfrac{50}{120}"), texte(", ce qui se simplifie en "), latex("\\dfrac{5}{6}"), texte(", différent de "), latex("\\dfrac{5}{12}"), texte(".")],
      reponse: false,
      justification: [latex("\\dfrac{50}{120}"), texte(" se simplifie en réalité en "), latex("\\dfrac{5}{12}"), texte(" (diviser numérateur et dénominateur par 10), exactement la même valeur que trouvée précédemment — pas "), latex("\\dfrac{5}{6}"), texte(".")],
    },
    // 6gen70 probabiliteHypergeometrique#8 (réécrite)
    {
      enonce: [texte("Dans un petit loto, 4 numéros gagnants sont tirés parmi 10 et l'on coche 2 numéros : la probabilité que les 2 numéros cochés soient gagnants vaut "), latex("\\dfrac{C_{4}^{2}\\times C_{6}^{0}}{C_{10}^{2}}=\\dfrac{6}{45}=\\dfrac{2}{15}"), texte(".")],
      reponse: true,
      justification: [texte("Cas favorables : les 2 numéros cochés parmi les 4 gagnants ; cas possibles : 2 numéros parmi 10.")],
    },
    // 6gen70 probabiliteHypergeometrique#14 (réécrite)
    {
      enonce: [texte("On tire 5 éléments sans remise parmi 20, dont 6 sont « cherchés ». La probabilité de n'obtenir que des éléments cherchés est "), latex("\\dfrac{C_{6}^{5}\\times C_{14}^{0}}{C_{20}^{5}}=\\dfrac{6}{15\\,504}\\approx0{,}0004"), texte(".")],
      reponse: true,
      justification: [texte("Il ne reste aucun échec à choisir ("), latex("n-k=0"), texte("), donc "), latex("C_{14}^{0}=1"), texte(" : seuls comptent les 6 choix de 5 succès parmi les 6 disponibles.")],
    },
    // 6gen70 probabiliteHypergeometrique#15 (réécrite)
    {
      enonce: [texte("On tire 5 éléments sans remise parmi 20, dont 6 sont « cherchés ». Pour n'obtenir que des éléments cherchés, le nombre de cas favorables s'écrit "), latex("C_{6}^{5}\\times C_{14}^{5}"), texte(".")],
      reponse: false,
      justification: [texte("Le second facteur porte sur les ÉCHECS tirés, en nombre "), latex("n-k=0"), texte(" : c'est "), latex("C_{14}^{0}=1"), texte(", jamais "), latex("C_{14}^{5}"), texte(" — sinon la main compterait 10 éléments au lieu de 5.")],
    },
    // 6gen70 probabiliteHypergeometrique#16 (réécrite)
    {
      enonce: [texte("On tire 8 éléments sans remise parmi 20, dont 6 sont « cherchés ». La probabilité d'en obtenir 7 est nulle : il est impossible d'obtenir plus d'éléments cherchés qu'il n'en existe.")],
      reponse: true,
      justification: [latex("C_{6}^{7}=0"), texte(" (on ne peut pas choisir 7 éléments parmi 6) : le numérateur s'annule, donc la probabilité aussi.")],
    },
    // 6gen70 probabiliteHypergeometrique#17 (réécrite)
    {
      enonce: [texte("On tire 8 éléments sans remise parmi 20, dont 6 sont « cherchés ». La probabilité d'en obtenir 7 est très petite, mais reste strictement positive.")],
      reponse: false,
      justification: [texte("Elle est rigoureusement NULLE, pas seulement petite : il n'existe que 6 succès dans toute la population, 7 succès sont matériellement impossibles.")],
    },
    // 6gen70 probabiliteHypergeometrique#19
    {
      enonce: [texte("Une urne contient 4 boules rouges et 6 boules bleues. En tirant 3 boules SANS remise, la probabilité de la séquence exacte (rouge, bleue, rouge) vaut "), latex("\\dfrac{4}{10}\\times\\dfrac{6}{9}\\times\\dfrac{3}{8}=\\dfrac{72}{720}=\\dfrac{1}{10}"), texte(".")],
      reponse: true,
      justification: [texte("Produit de fractions position par position : 4 rouges sur 10, puis 6 bleues sur 9, puis 3 rouges restantes sur 8.")],
    },
    // 6gen70 probabiliteHypergeometrique#20 (réécrite)
    {
      enonce: [texte("Une urne contient 4 boules rouges et 6 boules bleues ; on tire 3 boules sans remise. Chaque ordre de « 2 rouges et 1 bleue » a pour probabilité "), latex("\\dfrac{1}{10}"), texte(" : la probabilité d'obtenir 2 rouges et 1 bleue (dans un ordre quelconque) vaut "), latex("3\\times\\dfrac{1}{10}=\\dfrac{3}{10}"), texte(", comme "), latex("\\dfrac{C_{4}^{2}\\times C_{6}^{1}}{C_{10}^{3}}=\\dfrac{36}{120}"), texte(".")],
      reponse: true,
      justification: [texte("Les 3 ordres (RRB, RBR, BRR) ont chacun la probabilité "), latex("\\dfrac{1}{10}"), texte(" : leur somme donne la même valeur que le calcul par combinaisons.")],
    },
    // 6gen70 probabiliteHypergeometrique#21
    {
      enonce: [texte("Une urne contient 4 boules rouges et 6 boules bleues ; on tire 3 boules successivement sans remise. Les 3 séquences menant à \"2 rouges et 1 bleue\" n'ont PAS la même probabilité : celle où la bleue sort en premier est plus probable, l'urne étant alors encore complète.")],
      reponse: false,
      justification: [texte("Les 3 séquences ont rigoureusement la même probabilité ("), latex("\\dfrac{1}{10}"), texte(" chacune) : les mêmes facteurs y apparaissent, seulement dans un autre ordre, et un produit ne dépend pas de l'ordre de ses facteurs.")],
    },
    // 6gen70 probabiliteHypergeometrique#22
    {
      enonce: [texte("Dans une grille de "), latex("N=12"), texte(" numéros dont "), latex("K=5"), texte(" sont gagnants, la probabilité que 2 numéros tirés sans remise soient tous deux gagnants vaut "), latex("\\dfrac{5}{33}"), texte(" ; elle vaudrait toujours "), latex("\\dfrac{5}{33}"), texte(" si les 2 numéros étaient tirés AVEC remise, le second tirage pouvant répéter le premier.")],
      reponse: false,
      justification: [texte("Avec remise, les 2 tirages redeviennent indépendants à probabilité constante : "), latex("\\left(\\dfrac{5}{12}\\right)^2=\\dfrac{25}{144}\\approx0{,}174"), texte(", différent de "), latex("\\dfrac{5}{33}\\approx0{,}152"), texte(".")],
    },
    // 6gen70 probabiliteHypergeometrique#23 (réécrite)
    {
      enonce: [texte("Quand on tire "), latex("n"), texte(" éléments sans remise parmi "), latex("N"), texte(", tous les groupes de "), latex("n"), texte(" éléments ont la même chance d'être tirés : on peut calculer une probabilité par cas favorables sur "), latex("C_{N}^{n}"), texte(" cas possibles.")],
      reponse: true,
      justification: [texte("C'est bien un quotient « cas favorables sur cas possibles », les cas possibles étant tous les groupes de "), latex("n"), texte(" éléments, équiprobables.")],
    },
    // 6gen70 probabiliteHypergeometrique#24 (réécrite)
    {
      enonce: [texte("Comme les tirages successifs sans remise ne sont pas indépendants, les différents sous-ensembles de "), latex("n"), texte(" éléments n'ont pas tous la même probabilité d'être obtenus.")],
      reponse: false,
      justification: [texte("La dépendance porte sur les tirages successifs, pas sur le groupe final : tous les groupes de "), latex("n"), texte(" éléments restent équiprobables, ce qui autorise le quotient par "), latex("C_{N}^{n}"), texte(".")],
    },
    // 6gen70 probabiliteHypergeometrique#25
    {
      enonce: [texte("En tirant successivement, sans remise, 4 lettres parmi 9 lettres toutes différentes, la probabilité d'obtenir un ordre précis donné à l'avance est "), latex("\\dfrac{1}{9}\\times\\dfrac{1}{8}\\times\\dfrac{1}{7}\\times\\dfrac{1}{6}=\\dfrac{1}{3024}"), texte(".")],
      reponse: true,
      justification: [texte("À chaque tirage, une seule lettre parmi celles qui restent convient : "), latex("9\\times8\\times7\\times6=3024=A_{9}^{4}"), texte(".")],
    },
    // 6gen70 probabiliteHypergeometrique#26
    {
      enonce: [texte("En tirant successivement, sans remise, 4 lettres parmi 9 lettres toutes différentes, la probabilité d'obtenir un ordre précis donné à l'avance vaut "), latex("\\dfrac{1}{9^4}"), texte(", la probabilité restant "), latex("\\dfrac{1}{9}"), texte(" à chaque tirage.")],
      reponse: false,
      justification: [texte("Une probabilité constante de "), latex("\\dfrac{1}{9}"), texte(" correspondrait à un tirage avec remise : sans remise, il reste 9, puis 8, 7, 6 lettres, d'où "), latex("\\dfrac{1}{3024}"), texte(".")],
    },
    // 6gen70 probabiliteHypergeometrique#33
    {
      enonce: [texte("La probabilité d'obtenir une séquence exacte de "), latex("p"), texte(" éléments tirés sans remise parmi "), latex("n"), texte(" éléments distincts s'écrit "), latex("\\dfrac{1}{A_{n}^{p}}"), texte(".")],
      reponse: true,
      justification: [texte("Le dénominateur "), latex("n(n-1)\\ldots(n-p+1)"), texte(" est exactement "), latex("A_{n}^{p}"), texte(" : parmi les "), latex("A_{n}^{p}"), texte(" séquences ordonnées équiprobables, une seule convient.")],
    },
    // 6gen70 probabiliteHypergeometrique#34
    {
      enonce: [texte("La probabilité d'obtenir une séquence exacte de "), latex("p"), texte(" éléments tirés sans remise parmi "), latex("n"), texte(" éléments distincts s'écrit "), latex("\\dfrac{1}{C_{n}^{p}}"), texte(".")],
      reponse: false,
      justification: [latex("\\dfrac{1}{C_{n}^{p}}"), texte(" est la probabilité d'obtenir les "), latex("p"), texte(" éléments voulus dans un ordre quelconque ; l'ordre exact donne "), latex("\\dfrac{1}{A_{n}^{p}}"), texte(", "), latex("p!"), texte(" fois plus petit.")],
    },
    // nouvelle — ex. 20
    {
      enonce: [texte("Une machine à sous a trois roues de 8 fruits : il y a "), latex("B_8^3=8^3=512"), texte(" affichages, et la probabilité d'afficher trois fois le même fruit vaut "), latex("\\dfrac{8}{512}=\\dfrac{1}{64}"), texte(".")],
      reponse: true,
      justification: [texte("Les 512 affichages sont équiprobables ; 8 d'entre eux montrent trois fois le même fruit.")],
    },
    // nouvelle — ex. 25 b
    {
      enonce: [texte("Cinq chansons passent dans un ordre au hasard : la probabilité que l'écoute commence par la chanson 3 vaut "), latex("\\dfrac{1}{120}"), texte(".")],
      reponse: false,
      justification: [texte("Les ordres qui commencent par 3 sont "), latex("4!=24"), texte(" sur "), latex("5!=120"), texte(" : la probabilité vaut "), latex("\\dfrac{24}{120}=\\dfrac{1}{5}"), texte(".")],
    },
    // nouvelle — ex. 25 c
    {
      enonce: [texte("Cinq chansons passent dans un ordre au hasard : la probabilité que l'écoute commence par la chanson 2 et se termine par la chanson 4 vaut "), latex("\\dfrac{3!}{5!}=\\dfrac{1}{20}"), texte(".")],
      reponse: true,
      justification: [texte("Il reste à ranger les 3 autres chansons au milieu : "), latex("3!=6"), texte(" ordres favorables sur "), latex("120"), texte(".")],
    },
    // nouvelle — ex. 26 a
    {
      enonce: [texte("Au Lotto (6 numéros parmi 45), la probabilité de cocher les 6 bons numéros sur une grille vaut "), latex("\\dfrac{1}{C_{45}^{6}}=\\dfrac{1}{8\\,145\\,060}"), texte(".")],
      reponse: true,
      justification: [texte("Un seul groupe de 6 numéros est favorable parmi les "), latex("C_{45}^{6}"), texte(" groupes possibles.")],
    },
    // nouvelle — ex. 24
    {
      enonce: [texte("Sur 24 calculatrices dont 4 défectueuses, on en emprunte 3. La probabilité qu'au moins une soit défectueuse vaut "), latex("1-\\dfrac{C_{20}^{3}}{C_{24}^{3}}"), texte(".")],
      reponse: true,
      justification: [texte("« Au moins une défectueuse » est le contraire de « aucune défectueuse », de probabilité "), latex("\\dfrac{C_{20}^{3}}{C_{24}^{3}}"), texte(".")],
    },
    // nouvelle — ex. 24
    {
      enonce: [texte("Sur 24 calculatrices dont 4 défectueuses, on en emprunte 3. La probabilité qu'aucune ne soit défectueuse vaut "), latex("\\dfrac{C_{4}^{0}}{C_{24}^{3}}"), texte(".")],
      reponse: false,
      justification: [texte("Les 3 calculatrices doivent être prises parmi les 20 bonnes : "), latex("\\dfrac{C_{20}^{3}}{C_{24}^{3}}=\\dfrac{285}{506}"), texte(".")],
    },
  ],
  "triangle-pascal": [
    // 6gen70 binomeNewton#8 (réécrite)
    {
      enonce: [texte("Les nombres de la ligne "), latex("n=5"), texte(" du triangle de Pascal sont symétriques : "), latex("C_{5}^{2}=C_{5}^{3}=10"), texte(".")],
      reponse: true,
      justification: [texte("Par symétrie "), latex("C_{n}^{k}=C_{n}^{n-k}"), texte(" : "), latex("C_{5}^{2}=C_{5}^{3}=10"), texte(" (ligne "), latex("1,5,10,10,5,1"), texte(").")],
    },
    // 6gen70 binomeNewton#9 (réécrite)
    {
      enonce: [texte("Les nombres de la ligne "), latex("n=5"), texte(" du triangle de Pascal vérifient "), latex("C_{5}^{2}=C_{5}^{4}"), texte(", tous deux égaux à "), latex("10"), texte(".")],
      reponse: false,
      justification: [latex("C_{5}^{4}=5"), texte(", pas "), latex("10"), texte(" : la symétrie correcte est "), latex("C_{5}^{2}=C_{5}^{3}"), texte(" (car "), latex("5-2=3"), texte(", pas "), latex("4"), texte(").")],
    },
    // 6gen70 binomeNewton#10
    {
      enonce: [texte("Le triangle de Pascal vérifie "), latex("C_{5}^{2}=C_{4}^{1}+C_{4}^{2}=4+6=10"), texte(".")],
      reponse: true,
      justification: [texte("C'est la relation de Pascal, la ligne "), latex("n=5"), texte(" se construit en additionnant deux termes consécutifs de la ligne "), latex("n=4"), texte(".")],
    },
    // 6gen70 binomeNewton#11
    {
      enonce: [texte("Le triangle de Pascal vérifie plutôt "), latex("C_{5}^{2}=C_{4}^{1}\\times C_{4}^{2}=4\\times6=24"), texte(".")],
      reponse: false,
      justification: [texte("La relation de Pascal utilise une ADDITION, pas un produit : "), latex("4+6=10"), texte(", jamais "), latex("4\\times6=24"), texte(", qui d'ailleurs ne vaut même pas "), latex("10"), texte(".")],
    },
    // 6gen70 binomeNewton#12 (réécrite)
    {
      enonce: [texte("La somme des nombres de la ligne 5 du triangle de Pascal ("), latex("C_{5}^{0}+C_{5}^{1}+\\dots+C_{5}^{5}"), texte(") vaut "), latex("2^5=32"), texte(".")],
      reponse: true,
      justification: [latex("1+5+10+10+5+1=32=2^5"), texte(".")],
    },
    // 6gen70 binomeNewton#13 (réécrite)
    {
      enonce: [texte("La somme des nombres de la ligne 5 du triangle de Pascal vaut "), latex("5^2=25"), texte(".")],
      reponse: false,
      justification: [latex("1+5+10+10+5+1=32"), texte(", pas "), latex("25"), texte(".")],
    },
    // 6gen70 binomeNewton#27
    {
      enonce: [texte("La relation de Pascal donne "), latex("C_{6}^{3}=C_{5}^{2}+C_{5}^{3}=10+10=20"), texte(".")],
      reponse: true,
      justification: [texte("Chaque coefficient est la somme des deux coefficients situés juste au-dessus de lui dans le triangle de Pascal.")],
    },
    // 6gen70 binomeNewton#28
    {
      enonce: [texte("Sur la ligne "), latex("n=6"), texte(", le partenaire de symétrie de "), latex("C_{6}^{2}"), texte(" est "), latex("C_{6}^{3}"), texte(", les deux valant 15.")],
      reponse: false,
      justification: [texte("Le bon partenaire est "), latex("C_{6}^{6-2}=C_{6}^{4}=15"), texte(" ; "), latex("C_{6}^{3}=20"), texte(", une valeur différente — changer l'indice au hasard est le piège classique de la symétrie.")],
    },
    // 6gen70 binomeNewton#29 (réécrite)
    {
      enonce: [texte("La somme des nombres de la ligne 6 du triangle de Pascal vaut "), latex("1+6+15+20+15+6+1=64=2^6"), texte(".")],
      reponse: true,
      justification: [texte("Sur une planche de Galton à 6 rangées d'écrous, ce sont les 64 chemins possibles d'une bille, répartis entre les 7 boîtes.")],
    },
    // 6gen70 binomeNewton#30 (réécrite)
    {
      enonce: [texte("La somme des nombres de la ligne 6 du triangle de Pascal vaut "), latex("6!=720"), texte(".")],
      reponse: false,
      justification: [texte("La somme d'une ligne vaut "), latex("2^n"), texte(", soit "), latex("2^6=64"), texte(" ici — jamais "), latex("n!"), texte(", qui croît bien plus vite.")],
    },
    // 6gen70 binomeNewton#31 (réécrite)
    {
      enonce: [texte("En développant "), latex("(a+b)^4=(a+b)(a+b)(a+b)(a+b)"), texte(" SANS rien réduire, on obtient "), latex("2^4=16"), texte(" \"mots\" de 4 lettres, dont "), latex("C_{4}^{2}=6"), texte(" comportent exactement 2 lettres "), latex("b"), texte(".")],
      reponse: true,
      justification: [texte("Le coefficient de "), latex("a^2b^2"), texte(" compte les façons de choisir les 2 facteurs "), latex("(a+b)"), texte(" qui donnent la lettre "), latex("b"), texte(" : "), latex("C_{4}^{2}=6"), texte(", comme dans la ligne 4 du triangle.")],
    },
    // 6gen70 binomeNewton#32
    {
      enonce: [texte("En développant "), latex("(a+b)^4=(a+b)(a+b)(a+b)(a+b)"), texte(" sans rien réduire, on obtient 16 « mots » de 4 lettres ; parmi eux, ceux comportant exactement 2 lettres "), latex("b"), texte(" sont au nombre de "), latex("4\\times3=12"), texte(" (choix de la position du premier "), latex("b"), texte(", puis du second).")],
      reponse: false,
      justification: [latex("4\\times3=12"), texte(" compte les 2 positions dans un ORDRE, alors que les 2 lettres "), latex("b"), texte(" sont interchangeables : il faut diviser par "), latex("2!"), texte(", d'où "), latex("C_{4}^{2}=6"), texte(".")],
    },
    // nouvelle — ex. 29 B a
    {
      enonce: [texte("Pour tout naturel "), latex("n"), texte(", "), latex("C_n^0=C_n^n=1"), texte(".")],
      reponse: true,
      justification: [texte("Il n'y a qu'une façon de ne rien choisir, et qu'une façon de tout prendre : chaque ligne du triangle commence et finit par 1.")],
    },
    // nouvelle — ex. 29 A b
    {
      enonce: [texte("Les coefficients de "), latex("(a+b)^4"), texte(" sont 1, 4, 6, 4, 1, les nombres de la ligne 4 du triangle de Pascal.")],
      reponse: true,
      justification: [latex("(a+b)^4=a^4+4a^3b+6a^2b^2+4ab^3+b^4"), texte(" : ce sont les "), latex("C_4^p"), texte(".")],
    },
    // nouvelle — ex. 29 A a
    {
      enonce: [texte("Les coefficients de "), latex("(a+b)^3"), texte(" sont 1, 2, 2, 1.")],
      reponse: false,
      justification: [latex("(a+b)^3=a^3+3a^2b+3ab^2+b^3"), texte(" : 1, 3, 3, 1, la ligne 3 du triangle.")],
    },
    // nouvelle — ex. 30 a
    {
      enonce: [texte("Sur une planche de Galton à 6 rangées d'écrous, 15 des 64 chemins mènent à la troisième boîte.")],
      reponse: true,
      justification: [texte("Les nombres de chemins des boîtes sont ceux de la ligne 6 : 1, 6, 15, 20, 15, 6, 1.")],
    },
    // nouvelle — ex. 30 b
    {
      enonce: [texte("Sur une planche de Galton à 6 rangées d'écrous, environ 1 500 billes sur 10 000 arrivent dans la troisième boîte.")],
      reponse: false,
      justification: [texte("15 chemins sur 64 y mènent : environ "), latex("10\\,000\\times\\dfrac{15}{64}\\approx2\\,344"), texte(" billes.")],
    },
    // nouvelle — ex. 29 C c
    {
      enonce: [texte("Dans un groupe de 8 personnes qui se serrent toutes la main, il y a "), latex("C_8^2=28"), texte(" poignées de mains.")],
      reponse: true,
      justification: [texte("Une poignée de mains est un groupe de 2 personnes, sans ordre.")],
    },
    // nouvelle — ex. 29
    {
      enonce: [texte("Le développement de "), latex("(a+b)^5"), texte(" compte 5 termes.")],
      reponse: false,
      justification: [texte("Il compte 6 termes, autant que de nombres dans la ligne 5 du triangle : 1, 5, 10, 10, 5, 1.")],
    },
  ],

};
