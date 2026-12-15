// Copie 6e (4h) de `src/entrainement/6e-6h/generateurs6e/quizVariablesAleatoires/banque.ts` (64gen97, « Variables aléatoires et lois de probabilités », chantier GÉNÉRATEURS B du 15/12/2026).
/**
 * Banque TRIÉE du quiz vrai ⁄ faux 6e (4h) « Variables aléatoires et lois de probabilités » (64gen97, mécanique de 6gen71).
 * Douze thèmes, un par point du cours 4h, dans l'ordre de la synthèse du manuel : variable discrète et loi, espérance et
 * variance, loi uniforme discrète, loi binomiale, variable continue et densité, discrète ou continue, loi uniforme
 * continue, loi normale, calculer avec la loi normale, une série suit-elle une loi normale, approximation normale, loi de
 * Poisson (complément — le SEUL thème où « Poisson » apparaît). Chaque affirmation porte sa source en commentaire :
 * « 6gen71 thème#indice » (reprise telle quelle, ou « réécrite ») ou « nouvelle — ex. n ⁄ synthèse n » (manuel 4h, valeurs
 * recalculées : `scratchpad/6e4h/ch7/generateurs-B/calculs.py`).
 * RETIRÉES de 6gen71 : Bayes (catégories, probabilités a posteriori), loi des tirages sans remise nommée et son espérance,
 * correction de continuité, binomiale ou Poisson « au choix », règle des 68,27 ⁄ 95,45 % (le cours garde les arrondis du
 * manuel 68,3 ⁄ 95,4 ⁄ 99,7 %), formule de König nommée, nombre minimal d'épreuves par logarithmes, loi de Poisson : passage
 * de P(X = k − 1) à P(X = k), valeur la plus probable, « au plus k » sans complément.
 * Pas de « grand calcul » (`.claude/rules/quiz-generators.md`) : une vérification rapide par affirmation.
 */
import type { FragmentConsigne, QuestionVraiFaux, VarianteQuizVariablesAleatoires } from "../../core6e/quizVariablesAleatoires.types";

function texte(valeur: string): FragmentConsigne {
  return { type: "texte", valeur };
}
function latex(valeur: string): FragmentConsigne {
  return { type: "latex", valeur };
}

export const BANQUE_QUIZ_LOIS_64: Record<VarianteQuizVariablesAleatoires, QuestionVraiFaux[]> = {
  variableDiscrete: [
    // 6gen71 variablesDiscretesEsperance#0
    {
      enonce: [texte("Une variable aléatoire discrète X suit la loi "), latex("P(X=2)=0{,}15\\;;\\;P(X=3)=0{,}25\\;;\\;P(X=4)=0{,}30\\;;\\;P(X=5)=0{,}20\\;;\\;P(X=6)=0{,}10"), texte(". La somme de ces 5 probabilités vaut exactement 1.")],
      reponse: true,
      justification: [latex("0{,}15+0{,}25+0{,}30+0{,}20+0{,}10=1{,}00"), texte(" — c'est bien une loi de probabilité valide.")],
    },
    // 6gen71 variablesDiscretesEsperance#1
    {
      enonce: [texte("Pour la loi "), latex("P(X=2)=0{,}15\\;;\\;P(X=3)=0{,}25\\;;\\;P(X=4)=0{,}30\\;;\\;P(X=5)=0{,}20\\;;\\;P(X=6)=0{,}10"), texte(", la somme des probabilités vaudrait "), latex("1{,}10"), texte(", ce qui resterait acceptable car une loi de probabilité peut légèrement dépasser 1.")],
      reponse: false,
      justification: [texte("Faux à deux titres : la somme réelle vaut exactement "), latex("1{,}00"), texte(" (pas "), latex("1{,}10"), texte("), et une loi de probabilité ne peut JAMAIS dépasser 1, par définition.")],
    },
    // 6gen71 variablesDiscretesEsperance#4
    {
      enonce: [texte("Pour la loi "), latex("P(X=2)=0{,}15\\;;\\;P(X=3)=0{,}25\\;;\\;P(X=4)=0{,}30\\;;\\;P(X=5)=0{,}20\\;;\\;P(X=6)=0{,}10"), texte(", les événements « "), latex("X\\leq3"), texte(" » ("), latex("P=0{,}40"), texte(") et « "), latex("X\\geq4"), texte(" » ("), latex("P=0{,}60"), texte(") sont contraires : leur intersection est vide et leur union couvre toutes les valeurs possibles.")],
      reponse: true,
      justification: [texte("Aucune valeur ne vérifie à la fois "), latex("X\\leq3"), texte(" et "), latex("X\\geq4"), texte(", et toute valeur de "), latex("\\{2\\,;\\ldots\\,;6\\}"), texte(" vérifie l'un des deux : c'est bien une partition complète.")],
    },
    // 6gen71 variablesDiscretesEsperance#5
    {
      enonce: [texte("Pour la loi "), latex("P(X=2)=0{,}15\\;;\\;P(X=3)=0{,}25\\;;\\;P(X=4)=0{,}30\\;;\\;P(X=5)=0{,}20\\;;\\;P(X=6)=0{,}10"), texte(", les événements « "), latex("X\\geq4"), texte(" » ("), latex("P=0{,}60"), texte(") et « "), latex("X\\leq4"), texte(" » ("), latex("P=0{,}70"), texte(") sont contraires, puisque leurs probabilités somment presque à 1.")],
      reponse: false,
      justification: [texte("Ces deux événements partagent la valeur "), latex("X=4"), texte(" (leur intersection n'est PAS vide) : ce ne sont pas des contraires, malgré une somme de probabilités ("), latex("1{,}30"), texte(") qui n'est d'ailleurs même pas égale à 1.")],
    },
    // 6gen71 variablesDiscretesEsperance#6
    {
      enonce: [texte("Deux événements contraires vérifient toujours "), latex("P(A)+P(B)=1"), texte(", mais la réciproque est fausse : une somme de probabilités égale à 1 ne suffit pas à garantir que 2 événements sont contraires.")],
      reponse: true,
      justification: [texte("Il faut EN PLUS que les deux événements ne puissent jamais se produire ensemble (intersection vide) — une somme à 1 seule, sans cette condition, ne suffit pas.")],
    },
    // 6gen71 variablesDiscretesEsperance#7
    {
      enonce: [texte("Il suffit que "), latex("P(A)+P(B)=1"), texte(" pour affirmer que "), latex("A"), texte(" et "), latex("B"), texte(" sont des événements contraires, quelle que soit leur intersection.")],
      reponse: false,
      justification: [texte("Faux — il faut aussi que "), latex("A"), texte(" et "), latex("B"), texte(" soient incompatibles (intersection vide). Une somme à 1 avec un chevauchement ne définit jamais des contraires.")],
    },
    // 6gen71 variablesDiscretesEsperance#8
    {
      enonce: [texte("Pour une variable aléatoire "), latex("X"), texte(" à valeurs entières, le piège classique consiste à croire que « "), latex("X\\geq4"), texte(" » et « "), latex("X\\leq4"), texte(" » sont contraires alors qu'ils partagent la valeur "), latex("X=4"), texte(" en commun.")],
      reponse: true,
      justification: [texte("C'est exactement le piège central des événements « au moins »/« au plus » : ils partagent toujours leur valeur frontière commune, jamais des contraires.")],
    },
    // 6gen71 variablesDiscretesEsperance#9
    {
      enonce: [texte("Pour une variable aléatoire "), latex("X"), texte(" à valeurs entières, les événements « "), latex("X\\geq4"), texte(" » et « "), latex("X\\leq3"), texte(" » partagent une valeur commune, contrairement à ce qu'on pourrait croire.")],
      reponse: false,
      justification: [texte("Faux — « "), latex("X\\geq4"), texte(" » (valeurs 4, 5, 6) et « "), latex("X\\leq3"), texte(" » (valeurs 2, 3) ne partagent AUCUNE valeur : ce sont justement les vrais contraires, sans chevauchement.")],
    },
    // 6gen71 variablesDiscretesEsperance#20
    {
      enonce: [texte("Pour la loi "), latex("P(X=2)=0{,}15\\;;\\;P(X=3)=0{,}25\\;;\\;P(X=4)=0{,}30\\;;\\;P(X=5)=0{,}20\\;;\\;P(X=6)=0{,}10"), texte(", la fonction de répartition "), latex("F(x)=P(X\\leq x)"), texte(" vaut "), latex("F(4)=0{,}15+0{,}25+0{,}30=0{,}70"), texte(".")],
      reponse: true,
      justification: [texte("F cumule les probabilités de TOUTES les valeurs inférieures ou égales à "), latex("x"), texte(" — ici les 3 premières.")],
    },
    // 6gen71 variablesDiscretesEsperance#21
    {
      enonce: [texte("Pour la loi "), latex("P(X=2)=0{,}15\\;;\\;P(X=3)=0{,}25\\;;\\;P(X=4)=0{,}30\\;;\\;P(X=5)=0{,}20\\;;\\;P(X=6)=0{,}10"), texte(", "), latex("F(4)"), texte(" vaudrait plutôt "), latex("0{,}30"), texte(", la probabilité de la valeur "), latex("X=4"), texte(" elle-même.")],
      reponse: false,
      justification: [texte("Confusion entre "), latex("F(4)=P(X\\leq4)=0{,}70"), texte(" (probabilité CUMULÉE) et "), latex("P(X=4)=0{,}30"), texte(" (probabilité ponctuelle) : "), latex("0{,}30"), texte(" n'est que la HAUTEUR DU SAUT de F en "), latex("x=4"), texte(".")],
    },
    // 6gen71 variablesDiscretesEsperance#22
    {
      enonce: [texte("Pour la loi "), latex("P(X=2)=0{,}15\\;;\\;P(X=3)=0{,}25\\;;\\;P(X=4)=0{,}30\\;;\\;P(X=5)=0{,}20\\;;\\;P(X=6)=0{,}10"), texte(", la hauteur du saut de "), latex("F"), texte(" en "), latex("x=5"), texte(" vaut "), latex("F(5)-F(4)=0{,}90-0{,}70=0{,}20"), texte(", soit exactement "), latex("P(X=5)"), texte(".")],
      reponse: true,
      justification: [texte("Chaque marche du graphique en escaliers mesure toujours "), latex("P(X=x_i)"), texte(" — lire les sauts de F revient donc à lire toute la loi de probabilité.")],
    },
    // 6gen71 variablesDiscretesEsperance#23
    {
      enonce: [texte("Pour la loi "), latex("P(X=2)=0{,}15\\;;\\;P(X=3)=0{,}25\\;;\\;P(X=4)=0{,}30\\;;\\;P(X=5)=0{,}20\\;;\\;P(X=6)=0{,}10"), texte(", le graphique de la fonction de répartition "), latex("F"), texte(" est une courbe continue et croissante.")],
      reponse: false,
      justification: [texte("Pour une variable DISCRÈTE, le graphique de "), latex("F"), texte(" est toujours un graphique en escaliers : F reste constante entre 2 valeurs consécutives de X et ne saute qu'aux valeurs prises par X. La courbe continue croissante, c'est le cas d'une variable aléatoire CONTINUE.")],
    },
    // 6gen71 variablesDiscretesEsperance#17 (réécrite)
    {
      enonce: [texte("Une urne contient 10 boules dont 4 rouges ; on en tire 3 sans remise et "), latex("X"), texte(" compte les rouges. Les probabilités "), latex("P(X=0)=\\dfrac{20}{120}"), texte(", "), latex("P(X=1)=\\dfrac{60}{120}"), texte(", "), latex("P(X=2)=\\dfrac{36}{120}"), texte(" et "), latex("P(X=3)=\\dfrac{4}{120}"), texte(" forment bien une loi de probabilité.")],
      reponse: true,
      justification: [texte("Les numérateurs somment à "), latex("20+60+36+4=120"), texte(" : la somme des probabilités vaut 1 (ce sont "), latex("\\dfrac{1}{6}"), texte(", "), latex("\\dfrac{1}{2}"), texte(", "), latex("\\dfrac{3}{10}"), texte(" et "), latex("\\dfrac{1}{30}"), texte(").")],
    },
    // nouvelle — ex. 1 a
    {
      enonce: [texte("On jette deux dés bien équilibrés et "), latex("X"), texte(" est la somme des points. Alors "), latex("P(X=7)=\\dfrac{6}{36}"), texte(".")],
      reponse: true,
      justification: [texte("Six couples sur les 36 équiprobables donnent 7 : (1 ; 6), (2 ; 5), (3 ; 4), (4 ; 3), (5 ; 2), (6 ; 1).")],
    },
    // nouvelle — ex. 1 a
    {
      enonce: [texte("On jette deux dés bien équilibrés et "), latex("X"), texte(" est la somme des points. Les 11 valeurs de 2 à 12 ont toutes la probabilité "), latex("\\dfrac{1}{11}"), texte(".")],
      reponse: false,
      justification: [texte("Les 36 couples sont équiprobables, pas les sommes : "), latex("P(X=2)=\\dfrac{1}{36}"), texte(" alors que "), latex("P(X=7)=\\dfrac{6}{36}"), texte(".")],
    },
    // nouvelle — ex. 1 b
    {
      enonce: [texte("On jette deux dés bien équilibrés et "), latex("X"), texte(" est le nombre de « six » obtenus : "), latex("P(X=0)=\\dfrac{25}{36}"), texte(".")],
      reponse: true,
      justification: [texte("Aucun six : "), latex("5"), texte(" choix pour chaque dé, soit "), latex("5\\times5=25"), texte(" couples sur "), latex("36"), texte(".")],
    },
    // nouvelle — ex. 3 a
    {
      enonce: [texte("Une variable aléatoire prend les valeurs 1, 2, 3 avec les probabilités "), latex("0{,}5"), texte(" ; "), latex("0{,}4"), texte(" et "), latex("0{,}2"), texte(" : c'est une loi de probabilité.")],
      reponse: false,
      justification: [texte("La somme vaut "), latex("0{,}5+0{,}4+0{,}2=1{,}1"), texte(" : elle dépasse 1, ce n'est pas une loi de probabilité.")],
    },
    // nouvelle — synthèse 1
    {
      enonce: [texte("Une variable aléatoire est une fonction qui associe un nombre réel à chaque issue de l'expérience.")],
      reponse: true,
      justification: [texte("C'est la définition du cours : "), latex("X"), texte(" va de la catégorie d'épreuves "), latex("\\Omega"), texte(" dans "), latex("\\mathbb{R}"), texte(".")],
    },
  ],
  esperanceVariance: [
    // 6gen71 variablesDiscretesEsperance#2
    {
      enonce: [texte("Pour la loi "), latex("P(X=2)=0{,}15\\;;\\;P(X=3)=0{,}25\\;;\\;P(X=4)=0{,}30\\;;\\;P(X=5)=0{,}20\\;;\\;P(X=6)=0{,}10"), texte(", l'espérance vaut "), latex("E(X)=2\\times0{,}15+3\\times0{,}25+4\\times0{,}30+5\\times0{,}20+6\\times0{,}10=3{,}85"), texte(".")],
      reponse: true,
      justification: [latex("0{,}30+0{,}75+1{,}20+1{,}00+0{,}60=3{,}85"), texte(".")],
    },
    // 6gen71 variablesDiscretesEsperance#3
    {
      enonce: [texte("Pour la loi "), latex("P(X=2)=0{,}15\\;;\\;P(X=3)=0{,}25\\;;\\;P(X=4)=0{,}30\\;;\\;P(X=5)=0{,}20\\;;\\;P(X=6)=0{,}10"), texte(", l'espérance E(X) se calculerait plutôt en additionnant simplement les 5 valeurs possibles puis en divisant par 5 : "), latex("\\dfrac{2+3+4+5+6}{5}=4"), texte(".")],
      reponse: false,
      justification: [texte("Cette moyenne simple ignore les probabilités (elle suppose à tort chaque valeur équiprobable) — l'espérance pondère chaque valeur par sa VRAIE probabilité, ce qui donne "), latex("3{,}85"), texte(", pas "), latex("4"), texte(".")],
    },
    // 6gen71 variablesDiscretesEsperance#10
    {
      enonce: [texte("Dans un jeu où le gain net vaut "), latex("-2"), texte(" €"), texte(" avec probabilité "), latex("0{,}4"), texte(", "), latex("+3"), texte(" €"), texte(" avec probabilité "), latex("0{,}35"), texte(" et "), latex("+5"), texte(" €"), texte(" avec probabilité "), latex("0{,}25"), texte(", l'espérance de gain vaut "), latex("E=1{,}5"), texte(" €"), texte(".")],
      reponse: true,
      justification: [latex("-2\\times0{,}4+3\\times0{,}35+5\\times0{,}25=-0{,}8+1{,}05+1{,}25=1{,}5"), texte(".")],
    },
    // 6gen71 variablesDiscretesEsperance#11
    {
      enonce: [texte("Dans un jeu où le gain net vaut "), latex("-2"), texte(" €"), texte(" avec probabilité "), latex("0{,}4"), texte(", "), latex("+3"), texte(" €"), texte(" avec probabilité "), latex("0{,}35"), texte(" et "), latex("+5"), texte(" €"), texte(" avec probabilité "), latex("0{,}25"), texte(", l'espérance de gain vaudrait plutôt "), latex("6"), texte(" €"), texte(", en additionnant simplement les 3 gains possibles ("), latex("-2+3+5=6"), texte(") sans tenir compte des probabilités.")],
      reponse: false,
      justification: [texte("Ignorer les probabilités n'a aucun sens pour calculer une espérance — la vraie valeur, pondérée par les probabilités, est "), latex("1{,}5"), texte(" €"), texte(", pas "), latex("6"), texte(" €"), texte(".")],
    },
    // 6gen71 variablesDiscretesEsperance#12
    {
      enonce: [texte("Dans un jeu où le gain net vaut "), latex("-2"), texte(" €"), texte(" avec probabilité "), latex("0{,}4"), texte(", "), latex("+3"), texte(" €"), texte(" avec probabilité "), latex("0{,}35"), texte(" et "), latex("+5"), texte(" €"), texte(" avec probabilité "), latex("0{,}25"), texte(", d'espérance de gain "), latex("E=1{,}5"), texte(" €"), texte(", le jeu est favorable au joueur, car l'espérance de gain est strictement positive.")],
      reponse: true,
      justification: [texte("Une espérance strictement positive signifie qu'en moyenne, sur un grand nombre de parties, le joueur gagne — le jeu lui est donc favorable.")],
    },
    // 6gen71 variablesDiscretesEsperance#13
    {
      enonce: [texte("Dans un jeu où le gain net vaut "), latex("-2"), texte(" €"), texte(" avec probabilité "), latex("0{,}4"), texte(", "), latex("+3"), texte(" €"), texte(" avec probabilité "), latex("0{,}35"), texte(" et "), latex("+5"), texte(" €"), texte(" avec probabilité "), latex("0{,}25"), texte(", d'espérance de gain "), latex("E=1{,}5"), texte(" €"), texte(", le jeu serait équitable, car aucune des 3 issues prise séparément n'est extrême.")],
      reponse: false,
      justification: [texte("Un jeu est équitable seulement si "), latex("E(X)=0"), texte(" exactement — ici "), latex("E=1{,}5"), texte(" € "), latex("\\neq0"), texte(", le jeu est favorable au joueur, pas équitable.")],
    },
    // 6gen71 variablesDiscretesEsperance#14
    {
      enonce: [texte("Dans un jeu, le gain brut vaut "), latex("10"), texte(" €"), texte(" (probabilité "), latex("0{,}2"), texte("), "), latex("4"), texte(" €"), texte(" (probabilité "), latex("0{,}3"), texte(") et "), latex("-6"), texte(" €"), texte(" (probabilité "), latex("0{,}5"), texte(") ; l'espérance du gain brut vaut "), latex("0{,}2"), texte(" €"), texte(".")],
      reponse: true,
      justification: [latex("10\\times0{,}2+4\\times0{,}3+(-6)\\times0{,}5=2+1{,}2-3=0{,}2"), texte(".")],
    },
    // 6gen71 variablesDiscretesEsperance#15
    {
      enonce: [texte("Dans un jeu où le gain brut vaut "), latex("10"), texte(" €"), texte(" (probabilité "), latex("0{,}2"), texte("), "), latex("4"), texte(" €"), texte(" (probabilité "), latex("0{,}3"), texte(") et "), latex("-6"), texte(" €"), texte(" (probabilité "), latex("0{,}5"), texte("), d'espérance du gain brut "), latex("0{,}2"), texte(" €"), texte(", si l'on impose une mise "), latex("m"), texte(" telle que le gain net (gain brut moins "), latex("m"), texte(") rende le jeu équitable, il faut choisir "), latex("m=0"), texte(" €"), texte(".")],
      reponse: false,
      justification: [texte("Le jeu équitable exige "), latex("E(\\text{gain net})=E(\\text{gain brut})-m=0"), texte(", donc "), latex("m=0{,}2"), texte(" €"), texte(" (l'espérance du gain brut elle-même), pas "), latex("m=0"), texte(" €"), texte(".")],
    },
    // 6gen71 variablesDiscretesEsperance#16
    {
      enonce: [texte("Dans un jeu où le gain brut vaut "), latex("10"), texte(" €"), texte(" (probabilité "), latex("0{,}2"), texte("), "), latex("4"), texte(" €"), texte(" (probabilité "), latex("0{,}3"), texte(") et "), latex("-6"), texte(" €"), texte(" (probabilité "), latex("0{,}5"), texte("), d'espérance du gain brut "), latex("0{,}2"), texte(" €"), texte(", la mise "), latex("m=0{,}2"), texte(" €"), texte(" rend bien le jeu équitable, car "), latex("E(\\text{gain net})=E(\\text{gain brut})-m=0{,}2-0{,}2=0"), texte(".")],
      reponse: true,
      justification: [texte("C'est la conséquence directe de la linéarité : le gain net (gain brut moins une constante "), latex("m"), texte(") a pour espérance "), latex("E(\\text{gain brut})-m"), texte(", qui s'annule pour "), latex("m=0{,}2"), texte(" €"), texte(".")],
    },
    // 6gen71 variablesDiscretesEsperance#24
    {
      enonce: [texte("Pour la loi "), latex("P(X=2)=0{,}15\\;;\\;P(X=3)=0{,}25\\;;\\;P(X=4)=0{,}30\\;;\\;P(X=5)=0{,}20\\;;\\;P(X=6)=0{,}10"), texte(", d'espérance "), latex("E(X)=3{,}85"), texte(", la variance se calculerait par la moyenne simple des 5 écarts au carré : "), latex("\\dfrac{3{,}4225+0{,}7225+0{,}0225+1{,}3225+4{,}6225}{5}\\approx2{,}0225"), texte(".")],
      reponse: false,
      justification: [texte("Cette moyenne simple ignore que les 5 probabilités ne sont pas égales — exactement le même piège que pour l'espérance. La variance pondère chaque écart au carré par "), latex("P(X=x_i)"), texte(", ce qui donne "), latex("V(X)=1{,}4275"), texte(", pas "), latex("2{,}0225"), texte(".")],
    },
    // 6gen71 variablesDiscretesEsperance#25
    {
      enonce: [texte("Pour la loi "), latex("P(X=2)=0{,}15"), texte(" ; "), latex("P(X=3)=0{,}25"), texte(" ; "), latex("P(X=4)=0{,}30"), texte(" ; "), latex("P(X=5)=0{,}20"), texte(" ; "), latex("P(X=6)=0{,}10"), texte(", d'espérance "), latex("3{,}85"), texte(", la valeur "), latex("4"), texte(" contribue à la variance "), latex("V(X)"), texte(" pour "), latex("0{,}30\\times(4-3{,}85)^2"), texte(".")],
      reponse: true,
      justification: [texte("La variance additionne, pour chaque valeur, le carré de l'écart à l'espérance pondéré par la probabilité de cette valeur : ici "), latex("P(X=4)=0{,}30"), texte(" et l'écart vaut "), latex("0{,}15"), texte(".")],
    },
    // 6gen71 variablesDiscretesEsperance#26
    {
      enonce: [texte("Si une variable aléatoire a pour variance "), latex("V(X)=1{,}44"), texte(", son écart-type vaut "), latex("\\sigma(X)=1{,}2"), texte(".")],
      reponse: true,
      justification: [texte("L'écart-type est la racine carrée de la variance : "), latex("\\sqrt{1{,}44}=1{,}2"), texte(".")],
    },
    // 6gen71 variablesDiscretesEsperance#27
    {
      enonce: [texte("Pour la loi "), latex("P(X=2)=0{,}15\\;;\\;P(X=3)=0{,}25\\;;\\;P(X=4)=0{,}30\\;;\\;P(X=5)=0{,}20\\;;\\;P(X=6)=0{,}10"), texte(", l'écart-type s'obtiendrait en élevant la variance au carré : "), latex("\\sigma(X)=1{,}4275^2\\approx2{,}038"), texte(".")],
      reponse: false,
      justification: [texte("C'est exactement l'inverse : "), latex("\\sigma(X)=\\sqrt{V(X)}=\\sqrt{1{,}4275}\\approx1{,}195"), texte(" — la variance est le carré de l'écart-type, jamais le contraire.")],
    },
    // 6gen71 variablesDiscretesEsperance#28 (réécrite)
    {
      enonce: [texte("Pour une variable aléatoire telle que "), latex("E(X^2)=16{,}25"), texte(" et "), latex("E(X)=3{,}85"), texte(", la formule "), latex("V(X)=E(X^2)-[E(X)]^2"), texte(" donne "), latex("V(X)=16{,}25-3{,}85^2"), texte(".")],
      reponse: true,
      justification: [texte("On retire le carré de l'espérance de l'espérance du carré : "), latex("V(X)=E(X^2)-[E(X)]^2"), texte(".")],
    },
    // 6gen71 variablesDiscretesEsperance#29
    {
      enonce: [texte("Si "), latex("X"), texte(" est une durée exprimée en minutes, alors "), latex("V(X)"), texte(" et "), latex("\\sigma(X)"), texte(" s'expriment tous les deux en minutes.")],
      reponse: false,
      justification: [texte("Seul l'écart-type "), latex("\\sigma(X)"), texte(" se mesure dans la même unité que "), latex("X"), texte(" (des minutes) — la variance porte cette unité AU CARRÉ (des minutes²), ce qui est précisément la raison d'être de l'écart-type.")],
    },
    // 6gen71 extensionsBinomialeNormaleBayes#14
    {
      enonce: [texte("Pour une offre tarifaire à 3 formules ("), latex("15"), texte(" €"), texte(", "), latex("35"), texte(" €"), texte(" et "), latex("60"), texte(" €"), texte(", choisies respectivement par "), latex("20\\,\\%"), texte(", "), latex("30\\,\\%"), texte(" et "), latex("50\\,\\%"), texte(" des clients), le prix moyen payé par client vaut "), latex("E(X)=0{,}20\\times15+0{,}30\\times35+0{,}50\\times60=43{,}5"), texte(" €"), texte(".")],
      reponse: true,
      justification: [latex("3+10{,}5+30=43{,}5"), texte(" : c'est l'espérance de la variable aléatoire « prix payé », pondérée par les 3 probabilités de choix.")],
    },
    // 6gen71 extensionsBinomialeNormaleBayes#15
    {
      enonce: [texte("Pour une offre tarifaire à 3 formules ("), latex("15"), texte(" €"), texte(", "), latex("35"), texte(" €"), texte(" et "), latex("60"), texte(" €"), texte(", choisies respectivement par "), latex("20\\,\\%"), texte(", "), latex("30\\,\\%"), texte(" et "), latex("50\\,\\%"), texte(" des clients), le prix moyen payé par client se calculerait plutôt par la moyenne simple des 3 prix : "), latex("\\dfrac{15+35+60}{3}\\approx36{,}67"), texte(" €"), texte(".")],
      reponse: false,
      justification: [texte("Cette moyenne simple ignore les probabilités de choix ("), latex("20\\,\\%/30\\,\\%/50\\,\\%"), texte(", différentes entre elles) — l'espérance pondérée par les VRAIES proportions vaut "), latex("43{,}5"), texte(" €"), texte(", pas "), latex("36{,}67"), texte(" €"), texte(".")],
    },
    // 6gen71 extensionsBinomialeNormaleBayes#16
    {
      enonce: [texte("Pour une offre tarifaire à 3 formules ("), latex("15"), texte(" €"), texte(", "), latex("35"), texte(" €"), texte(" et "), latex("60"), texte(" €"), texte(", choisies respectivement par "), latex("20\\,\\%"), texte(", "), latex("30\\,\\%"), texte(" et "), latex("50\\,\\%"), texte(" des clients), appliquée à une population de 500 clients, la recette totale attendue vaut environ "), latex("E(X)\\times500=43{,}5\\times500=21\\,750"), texte(" €"), texte(".")],
      reponse: true,
      justification: [texte("On applique l'espérance par client à l'ensemble de la population, en la multipliant par l'effectif total.")],
    },
    // 6gen71 extensionsBinomialeNormaleBayes#17
    {
      enonce: [texte("Pour une offre tarifaire à 3 formules ("), latex("15"), texte(" €"), texte(", "), latex("35"), texte(" €"), texte(" et "), latex("60"), texte(" €"), texte(", choisies respectivement par "), latex("20\\,\\%"), texte(", "), latex("30\\,\\%"), texte(" et "), latex("50\\,\\%"), texte(" des clients), appliquée à une population de 500 clients, la recette totale attendue vaudrait plutôt "), latex("43{,}5+500=543{,}5"), texte(" €"), texte(", en additionnant l'espérance et la population.")],
      reponse: false,
      justification: [texte("Il faut MULTIPLIER l'espérance par l'effectif ("), latex("43{,}5\\times500=21\\,750"), texte(" €"), texte("), jamais les additionner — une addition ne fait d'ailleurs aucun sens dimensionnellement (un prix moyen plus un nombre de clients).")],
    },
    // nouvelle — ex. 17 a
    {
      enonce: [texte("Un joueur lance un dé équilibré ; il gagne la valeur obtenue (en euros) si elle est un nombre premier et la perd sinon. Son gain moyen vaut "), latex("\\dfrac{2+3+5-1-4-6}{6}=-\\dfrac{1}{6}"), texte(" € : le jeu lui est défavorable.")],
      reponse: true,
      justification: [texte("Les six faces sont équiprobables ; l'espérance est négative, donc le jeu est défavorable au joueur.")],
    },
    // nouvelle — ex. 17
    {
      enonce: [texte("Un jeu est dit équitable lorsque tous les gains possibles ont la même probabilité.")],
      reponse: false,
      justification: [texte("Un jeu est équitable quand l'espérance du gain est nulle, quelles que soient les probabilités des gains.")],
    },
    // nouvelle — synthèse 2
    {
      enonce: [texte("On tire une carte d'un jeu de 32 ; "), latex("X"), texte(" vaut 0, 1, 2, 3 ou 5 avec les probabilités "), latex("\\dfrac{4}{8}"), texte(", "), latex("\\dfrac{1}{8}"), texte(", "), latex("\\dfrac{1}{8}"), texte(", "), latex("\\dfrac{1}{8}"), texte(", "), latex("\\dfrac{1}{8}"), texte(". Alors "), latex("E(X)=\\dfrac{1+2+3+5}{8}=\\dfrac{11}{8}"), texte(".")],
      reponse: true,
      justification: [texte("La valeur 0 ne contribue pas ; les quatre autres sont pondérées par "), latex("\\dfrac{1}{8}"), texte(".")],
    },
  ],
  loiUniformeDiscrete: [
    // 6gen71 variablesDiscretesEsperance#30
    {
      enonce: [texte("Pour un dé équilibré à 6 faces (loi uniforme discrète sur les valeurs 1 à 6, "), latex("n=6"), texte("), les raccourcis donnent "), latex("E(X)=\\dfrac{n+1}{2}=3{,}5"), texte(" et "), latex("V(X)=\\dfrac{n^2-1}{12}=\\dfrac{35}{12}\\approx2{,}917"), texte(".")],
      reponse: true,
      justification: [texte("Ces 2 raccourcis valent pour une loi uniforme, dont les "), latex("n"), texte(" valeurs ont toutes la même probabilité "), latex("\\tfrac{1}{n}"), texte(" — ici "), latex("\\tfrac{1}{6}"), texte(" par face.")],
    },
    // 6gen71 variablesDiscretesEsperance#31
    {
      enonce: [texte("Les raccourcis "), latex("E(X)=\\dfrac{n+1}{2}"), texte(" et "), latex("V(X)=\\dfrac{n^2-1}{12}"), texte(" s'appliquent à toute variable aléatoire discrète à "), latex("n"), texte(" valeurs équiprobables.")],
      reponse: false,
      justification: [texte("Ils supposent en plus que les valeurs sont "), latex("1, 2, \\ldots, n"), texte(" : sur les valeurs "), latex("2"), texte(", "), latex("4"), texte(", "), latex("6"), texte(" équiprobables, "), latex("E(X)=4"), texte(", alors que "), latex("\\dfrac{n+1}{2}=2"), texte(".")],
    },
    // nouvelle — synthèse 3
    {
      enonce: [texte("On tire une boule au hasard dans une urne qui contient 7 boules numérotées de 1 à 7. Le numéro "), latex("X"), texte(" suit une loi uniforme discrète, et "), latex("E(X)=\\dfrac{7+1}{2}=4"), texte(".")],
      reponse: true,
      justification: [texte("Les 7 valeurs ont la même probabilité "), latex("\\dfrac{1}{7}"), texte(" ; pour "), latex("\\{1\\,;\\dots;n\\}"), texte(", "), latex("E(X)=\\dfrac{n+1}{2}"), texte(".")],
    },
    // nouvelle — synthèse 3
    {
      enonce: [texte("Pour le numéro "), latex("X"), texte(" d'une boule tirée au hasard parmi 7 boules numérotées de 1 à 7, "), latex("V(X)=\\dfrac{7^2-1}{12}=4"), texte(" et "), latex("\\sigma(X)=2"), texte(".")],
      reponse: true,
      justification: [latex("V(X)=\\dfrac{n^2-1}{12}=\\dfrac{48}{12}=4"), texte(", et l'écart-type est sa racine carrée.")],
    },
    // nouvelle — synthèse 3
    {
      enonce: [texte("Pour le numéro "), latex("X"), texte(" d'une boule tirée au hasard parmi 7 boules numérotées de 1 à 7, "), latex("V(X)=\\dfrac{7-1}{12}=0{,}5"), texte(".")],
      reponse: false,
      justification: [texte("C'est "), latex("n^2"), texte(" et non "), latex("n"), texte(" : "), latex("V(X)=\\dfrac{7^2-1}{12}=4"), texte(".")],
    },
    // nouvelle — synthèse 3
    {
      enonce: [texte("Pour une loi uniforme discrète, chaque valeur a la probabilité "), latex("\\dfrac{1}{2}"), texte(".")],
      reponse: false,
      justification: [texte("Avec "), latex("n"), texte(" valeurs équiprobables, chacune a la probabilité "), latex("\\dfrac{1}{n}"), texte(".")],
    },
    // nouvelle — ex. 3 c
    {
      enonce: [texte("Si "), latex("X"), texte(" suit la loi uniforme discrète sur "), latex("\\{1\\,;2\\,;\\dots;25\\}"), texte(", alors "), latex("E(X)=13"), texte(".")],
      reponse: true,
      justification: [latex("E(X)=\\dfrac{25+1}{2}=13"), texte(".")],
    },
    // nouvelle — ex. 3 c
    {
      enonce: [texte("Si "), latex("X"), texte(" suit la loi uniforme discrète sur "), latex("\\{1\\,;2\\,;\\dots;25\\}"), texte(", alors "), latex("V(X)=52"), texte(".")],
      reponse: true,
      justification: [latex("V(X)=\\dfrac{25^2-1}{12}=\\dfrac{624}{12}=52"), texte(".")],
    },
    // nouvelle — ex. 3 c
    {
      enonce: [texte("Si "), latex("X"), texte(" suit la loi uniforme discrète sur "), latex("\\{1\\,;2\\,;\\dots;25\\}"), texte(", alors "), latex("E(X)=12{,}5"), texte(".")],
      reponse: false,
      justification: [texte("C'est "), latex("\\dfrac{n+1}{2}"), texte(" et non "), latex("\\dfrac{n}{2}"), texte(" : "), latex("E(X)=13"), texte(", le milieu de 1 et 25.")],
    },
    // nouvelle — exploration 3
    {
      enonce: [texte("On fait tourner une roue graduée de 1 à 12 qui s'arrête au hasard sur un numéro : "), latex("E(X)=6{,}5"), texte(".")],
      reponse: true,
      justification: [texte("Les 12 numéros sont équiprobables : "), latex("E(X)=\\dfrac{12+1}{2}=6{,}5"), texte(", le milieu de 1 et 12.")],
    },
    // nouvelle — synthèse 3
    {
      enonce: [texte("La formule "), latex("E(X)=\\dfrac{n+1}{2}"), texte(" s'applique à un dé équilibré dont les faces portent 2, 4, 6, 8, 10 et 12.")],
      reponse: false,
      justification: [texte("Elle vaut pour les valeurs "), latex("1, 2, \\dots, n"), texte(" ; ici l'espérance vaut "), latex("\\dfrac{2+4+\\dots+12}{6}=7"), texte(", pas "), latex("\\dfrac{6+1}{2}=3{,}5"), texte(".")],
    },
    // nouvelle — synthèse 3
    {
      enonce: [texte("Pour une loi uniforme discrète sur "), latex("\\{1\\,;2\\,;\\dots;n\\}"), texte(", l'espérance est le milieu des valeurs extrêmes 1 et "), latex("n"), texte(".")],
      reponse: true,
      justification: [latex("\\dfrac{1+n}{2}"), texte(" est la moyenne de 1 et "), latex("n"), texte(".")],
    },
  ],
  loiBinomiale: [
    // 6gen71 loiBinomiale#0
    {
      enonce: [texte("Pour qu'une expérience aléatoire suive une loi binomiale, il faut un nombre d'épreuves "), latex("n"), texte(" fixé à l'avance.")],
      reponse: true,
      justification: [texte("C'est la 1ʳᵉ des 4 conditions du schéma de Bernoulli répété.")],
    },
    // 6gen71 loiBinomiale#1
    {
      enonce: [texte("Pour qu'une expérience aléatoire suive une loi binomiale, le nombre d'épreuves peut être aléatoire, tant que la probabilité de succès reste constante.")],
      reponse: false,
      justification: [texte("Faux — le nombre d'épreuves "), latex("n"), texte(" doit être FIXÉ À L'AVANCE, c'est une condition non négociable du schéma de Bernoulli répété.")],
    },
    // 6gen71 loiBinomiale#2
    {
      enonce: [texte("Les 4 conditions du schéma de Bernoulli répété sont : un nombre d'épreuves fixé à l'avance ; des épreuves indépendantes entre elles ; exactement 2 issues possibles à chaque épreuve (succès/échec) ; une probabilité de succès constante d'une épreuve à l'autre.")],
      reponse: true,
      justification: [texte("Ce sont exactement les 4 conditions à vérifier pour affirmer qu'une variable suit une loi binomiale.")],
    },
    // 6gen71 loiBinomiale#3
    {
      enonce: [texte("Une des 4 conditions du schéma de Bernoulli répété exige que chaque épreuve ait au moins 3 issues possibles différentes.")],
      reponse: false,
      justification: [texte("Faux — au contraire, chaque épreuve doit avoir EXACTEMENT 2 issues possibles (succès ou échec), jamais 3 ou plus.")],
    },
    // 6gen71 loiBinomiale#4
    {
      enonce: [texte("Tirer une carte, la remettre dans le jeu, mélanger, puis répéter l'opération plusieurs fois donne des épreuves indépendantes, compatibles avec une loi binomiale.")],
      reponse: true,
      justification: [texte("Remettre la carte tirée avant de retirer garantit que la probabilité de succès reste identique à chaque tirage — les tirages restent indépendants.")],
    },
    // 6gen71 loiBinomiale#5 (réécrite)
    {
      enonce: [texte("Tirer plusieurs cartes SANS les remettre dans le jeu donne aussi des épreuves indépendantes, compatibles avec une loi binomiale.")],
      reponse: false,
      justification: [texte("Faux : sans remise, la composition du jeu change à chaque tirage ; la probabilité de succès n'est plus constante et les épreuves ne sont plus indépendantes, ce n'est pas une loi binomiale.")],
    },
    // 6gen71 loiBinomiale#6
    {
      enonce: [texte("Pour "), latex("n=5"), texte(" épreuves indépendantes de probabilité de succès "), latex("p=0{,}4"), texte(" chacune, "), latex("P(X=2)=C_5^2\\times0{,}4^2\\times0{,}6^3=10\\times0{,}16\\times0{,}216=0{,}3456"), texte(".")],
      reponse: true,
      justification: [texte("Application directe de la formule "), latex("P(X=k)=C_n^k\\,p^k(1-p)^{n-k}"), texte(".")],
    },
    // 6gen71 loiBinomiale#7
    {
      enonce: [texte("Pour "), latex("n=5"), texte(" épreuves indépendantes de probabilité de succès "), latex("p=0{,}4"), texte(", "), latex("P(X=2)"), texte(" et "), latex("P(X=3)"), texte(" sont égales, puisque "), latex("C_5^2=C_5^3=10"), texte(".")],
      reponse: false,
      justification: [texte("Les coefficients sont égaux, mais pas les puissances : "), latex("P(X=2)=10\\times0{,}4^2\\times0{,}6^3=0{,}3456"), texte(" et "), latex("P(X=3)=10\\times0{,}4^3\\times0{,}6^2=0{,}2304"), texte(". Les deux ne coïncident que si "), latex("p=0{,}5"), texte(".")],
    },
    // 6gen71 loiBinomiale#8
    {
      enonce: [texte("Pour "), latex("n=5"), texte(" épreuves indépendantes de probabilité de succès "), latex("p=0{,}4"), texte(" ("), latex("X"), texte(" : nombre de succès), "), latex("P(X=0)=0{,}6^5=0{,}07776"), texte(" (aucun succès).")],
      reponse: true,
      justification: [latex("P(X=0)=C_5^0\\times0{,}4^0\\times0{,}6^5=1\\times1\\times0{,}07776=0{,}07776"), texte(".")],
    },
    // 6gen71 loiBinomiale#9
    {
      enonce: [texte("Pour "), latex("n=5"), texte(" épreuves indépendantes de probabilité de succès "), latex("p=0{,}4"), texte(" ("), latex("X"), texte(" : nombre de succès), "), latex("P(X=5)"), texte(" (tous des succès) vaudrait "), latex("0{,}6^5=0{,}07776"), texte(", la même valeur que "), latex("P(X=0)"), texte(".")],
      reponse: false,
      justification: [latex("P(X=5)=0{,}4^5=0{,}01024"), texte(", une valeur différente de "), latex("P(X=0)=0{,}6^5=0{,}07776"), texte(" — ces 2 valeurs ne sont symétriques que si "), latex("p=0{,}5"), texte(", jamais pour "), latex("p=0{,}4"), texte(".")],
    },
    // 6gen71 loiBinomiale#10
    {
      enonce: [texte("Pour "), latex("n=5"), texte(" épreuves indépendantes de probabilité de succès "), latex("p=0{,}4"), texte(" ("), latex("X"), texte(" : nombre de succès), l'espérance "), latex("E(X)=n\\times p=5\\times0{,}4=2"), texte(".")],
      reponse: true,
      justification: [texte("Formule directe de l'espérance d'une loi binomiale : "), latex("E(X)=np"), texte(".")],
    },
    // 6gen71 loiBinomiale#11
    {
      enonce: [texte("Pour "), latex("n=5"), texte(" épreuves indépendantes de probabilité de succès "), latex("p=0{,}4"), texte(" ("), latex("X"), texte(" : nombre de succès), l'espérance "), latex("E(X)"), texte(" vaudrait plutôt "), latex("\\dfrac{n}{p}=\\dfrac{5}{0{,}4}=12{,}5"), texte(".")],
      reponse: false,
      justification: [texte("La formule correcte est "), latex("E(X)=n\\times p=2"), texte(", jamais "), latex("\\dfrac{n}{p}"), texte(" — cette dernière valeur ("), latex("12{,}5"), texte(") dépasserait même "), latex("n"), texte(", ce qui est impossible pour une variable bornée entre 0 et 5.")],
    },
    // 6gen71 loiBinomiale#13
    {
      enonce: [texte("Pour "), latex("n=5"), texte(" épreuves indépendantes de probabilité de succès "), latex("p=0{,}4"), texte(" ("), latex("X"), texte(" : nombre de succès), "), latex("P(X\\geq1)"), texte(" peut se calculer par complément : "), latex("P(X\\geq1)=1-P(X=0)=1-0{,}07776=0{,}92224"), texte(".")],
      reponse: true,
      justification: [texte("« Au moins 1 succès » est le complément exact de « aucun succès » — stratégie plus rapide qu'une somme de 5 termes.")],
    },
    // 6gen71 loiBinomiale#14
    {
      enonce: [texte("Pour "), latex("n=5"), texte(" épreuves indépendantes de probabilité de succès "), latex("p=0{,}4"), texte(" ("), latex("X"), texte(" : nombre de succès), "), latex("P(X\\geq1)"), texte(" se calculerait plutôt par complément de "), latex("P(X=5)"), texte(" : "), latex("P(X\\geq1)=1-P(X=5)=1-0{,}01024=0{,}98976"), texte(".")],
      reponse: false,
      justification: [texte("Le complément de « au moins 1 succès » est « aucun succès » ("), latex("X=0"), texte("), jamais « tous des succès » ("), latex("X=5"), texte(") — la bonne valeur est "), latex("1-P(X=0)=0{,}92224"), texte(", pas "), latex("0{,}98976"), texte(".")],
    },
    // 6gen71 loiBinomiale#18
    {
      enonce: [texte("La loi binomiale "), latex("\\mathcal{B}(n\\,;p)"), texte(" est entièrement déterminée par 2 paramètres : le nombre d'épreuves "), latex("n"), texte(" et la probabilité de succès "), latex("p"), texte(".")],
      reponse: true,
      justification: [texte("C'est la définition même de la loi binomiale — une fois "), latex("n"), texte(" et "), latex("p"), texte(" fixés, toutes les probabilités "), latex("P(X=k)"), texte(" sont calculables.")],
    },
    // 6gen71 loiBinomiale#19
    {
      enonce: [texte("La loi binomiale "), latex("\\mathcal{B}(n\\,;p)"), texte(" nécessite un 3ᵉ paramètre, le nombre de succès "), latex("k"), texte(", pour être entièrement déterminée.")],
      reponse: false,
      justification: [texte("k"), texte(" n'est pas un paramètre de la LOI elle-même mais la variable dont on calcule la probabilité — la loi "), latex("\\mathcal{B}(n\\,;p)"), texte(" ne dépend que de "), latex("n"), texte(" et "), latex("p"), texte(", "), latex("k"), texte(" varie librement de 0 à "), latex("n"), texte(".")],
    },
    // 6gen71 loiBinomiale#20
    {
      enonce: [texte("Pour "), latex("n=5"), texte(" épreuves indépendantes de probabilité de succès "), latex("p=0{,}4"), texte(" ("), latex("X"), texte(" : nombre de succès), la variance vaut "), latex("V(X)=n\\times p\\times(1-p)=5\\times0{,}4\\times0{,}6=1{,}2"), texte(".")],
      reponse: true,
      justification: [texte("Formule directe de la variance d'une loi binomiale : "), latex("V(X)=np(1-p)"), texte(".")],
    },
    // 6gen71 loiBinomiale#21
    {
      enonce: [texte("Pour "), latex("n=5"), texte(" épreuves indépendantes de probabilité de succès "), latex("p=0{,}4"), texte(" ("), latex("X"), texte(" : nombre de succès), la variance vaudrait "), latex("2"), texte(", comme l'espérance, puisque espérance et variance d'une loi binomiale sont toutes deux égales à "), latex("n\\times p"), texte(".")],
      reponse: false,
      justification: [texte("Seule l'espérance vaut "), latex("np=2"), texte(" ; la variance vaut "), latex("np(1-p)=1{,}2"), texte(", strictement plus petite (le facteur "), latex("1-p=0{,}6"), texte(" manque). L'égalité espérance = variance est une propriété de la loi de POISSON, jamais de la loi binomiale (sauf cas dégénéré "), latex("p=0"), texte(").")],
    },
    // 6gen71 loiBinomiale#22
    {
      enonce: [texte("Pour "), latex("n=5"), texte(" épreuves indépendantes de probabilité de succès "), latex("p=0{,}4"), texte(" ("), latex("X"), texte(" : nombre de succès), l'écart-type vaut "), latex("\\sigma(X)=\\sqrt{n\\,p\\,(1-p)}=\\sqrt{1{,}2}\\approx1{,}095"), texte(".")],
      reponse: true,
      justification: [texte("L'écart-type est la racine carrée de la variance "), latex("np(1-p)=1{,}2"), texte(".")],
    },
    // 6gen71 loiBinomiale#23
    {
      enonce: [texte("Pour "), latex("n=5"), texte(" épreuves indépendantes de probabilité de succès "), latex("p=0{,}4"), texte(" ("), latex("X"), texte(" : nombre de succès), "), latex("P(X=2)=0{,}4^2\\times0{,}6^3=0{,}03456"), texte(" : le coefficient binomial est superflu tant que les 2 exposants sont corrects.")],
      reponse: false,
      justification: [texte("Oublier "), latex("C_5^2=10"), texte(" donne une valeur 10 fois trop petite : la bonne réponse est "), latex("10\\times0{,}03456=0{,}3456"), texte(". Le coefficient binomial compte les positions possibles des "), latex("k"), texte(" succès parmi les "), latex("n"), texte(" épreuves — jamais optionnel dès que "), latex("0<k<n"), texte(".")],
    },
    // 6gen71 loiBinomiale#24
    {
      enonce: [texte("Pour "), latex("n=5"), texte(" épreuves indépendantes de probabilité de succès "), latex("p=0{,}4"), texte(" ("), latex("X"), texte(" : nombre de succès), "), latex("P(X=2)=C_5^2\\times0{,}4^3\\times0{,}6^2=10\\times0{,}064\\times0{,}36=0{,}2304"), texte(".")],
      reponse: false,
      justification: [texte("Les 2 exposants sont échangés : "), latex("p"), texte(" porte toujours l'exposant "), latex("k=2"), texte(" et "), latex("1-p"), texte(" l'exposant "), latex("n-k=3"), texte(", donc "), latex("P(X=2)=0{,}3456"), texte(". La valeur "), latex("0{,}2304"), texte(" obtenue ici est en réalité "), latex("P(X=3)"), texte(" — une erreur d'autant plus traître qu'elle donne une probabilité parfaitement plausible.")],
    },
    // 6gen71 loiBinomiale#28
    {
      enonce: [texte("Le vrai événement contraire de « au moins "), latex("k"), texte(" » est « au plus "), latex("k-1"), texte(" », et celui de « au plus "), latex("k"), texte(" » est « au moins "), latex("k+1"), texte(" ».")],
      reponse: true,
      justification: [texte("Il faut toujours décaler le seuil d'une unité pour exclure la valeur frontière — sans ce décalage, les 2 événements partagent "), latex("X=k"), texte(" et ne sont plus contraires.")],
    },
    // 6gen71 loiBinomiale#33
    {
      enonce: [texte("Puisque "), latex("X"), texte(" compte un nombre entier de succès, son espérance "), latex("E(X)=np"), texte(" est toujours un entier.")],
      reponse: false,
      justification: [texte("L'espérance est une moyenne pondérée, jamais forcément une valeur atteignable : pour "), latex("n=5"), texte(" et "), latex("p=0{,}3"), texte(", "), latex("E(X)=1{,}5"), texte(". Que "), latex("E(X)=2"), texte(" tombe sur un entier pour "), latex("n=5"), texte(" et "), latex("p=0{,}4"), texte(" est une coïncidence de ces valeurs-là.")],
    },
    // 6gen71 loiBinomiale#34
    {
      enonce: [texte("Une question « exactement "), latex("k"), texte(" succès » se calcule par une somme des termes de 0 à "), latex("k"), texte(".")],
      reponse: false,
      justification: [texte("« Exactement "), latex("k"), texte(" » (comme « aucun » ou « tous ») ne demande QU'UN SEUL terme, "), latex("C_n^kp^k(1-p)^{n-k}"), texte(" — la somme de 0 à "), latex("k"), texte(" calcule « au plus "), latex("k"), texte(" », une question différente.")],
    },
    // 6gen71 extensionsBinomialeNormaleBayes#0
    {
      enonce: [texte("Dans un jeu à 2 épreuves indépendantes de probabilités de succès respectives "), latex("p_1=0{,}5"), texte(" et "), latex("p_2=0{,}3"), texte(", la probabilité de réussir les DEUX vaut "), latex("p=p_1\\times p_2=0{,}15"), texte(".")],
      reponse: true,
      justification: [texte("Deux épreuves indépendantes réussies TOUTES LES DEUX (« ET » logique) : on multiplie les probabilités.")],
    },
    // 6gen71 extensionsBinomialeNormaleBayes#1
    {
      enonce: [texte("Dans un jeu à 2 épreuves indépendantes de probabilités de succès respectives "), latex("p_1=0{,}5"), texte(" et "), latex("p_2=0{,}3"), texte(", la probabilité de réussir les DEUX vaudrait plutôt "), latex("p=p_1+p_2=0{,}8"), texte(".")],
      reponse: false,
      justification: [texte("« ET » logique se traduit par une MULTIPLICATION, jamais une addition — "), latex("0{,}8"), texte(" dépasserait même la probabilité de réussir chaque épreuve séparément, ce qui n'a pas de sens pour un ET plus restrictif qu'un OU.")],
    },
    // 6gen71 extensionsBinomialeNormaleBayes#32
    {
      enonce: [texte("Pour 2 épreuves indépendantes de probabilités de succès "), latex("p_1=0{,}5"), texte(" et "), latex("p_2=0{,}3"), texte(", la probabilité de réussir AU MOINS une des deux vaut "), latex("1-(1-0{,}5)(1-0{,}3)=1-0{,}35=0{,}65"), texte(".")],
      reponse: true,
      justification: [texte("« Au moins une réussite » est le complément de « échouer les deux », dont la probabilité est le produit des 2 probabilités d'échec ("), latex("0{,}5\\times0{,}7=0{,}35"), texte(").")],
    },
    // 6gen71 extensionsBinomialeNormaleBayes#33
    {
      enonce: [texte("Pour 2 épreuves indépendantes de probabilités de succès "), latex("p_1=0{,}5"), texte(" et "), latex("p_2=0{,}3"), texte(", réussir AU MOINS une des deux a pour probabilité "), latex("p_1+p_2=0{,}5+0{,}3=0{,}8"), texte(", les 2 réussites ne pouvant pas se produire ensemble.")],
      reponse: false,
      justification: [texte("Les 2 épreuves étant indépendantes, elles peuvent parfaitement réussir TOUTES LES DEUX (avec probabilité "), latex("0{,}15"), texte(") : ce « OU » n'est pas exclusif, l'addition simple compte ce cas 2 fois. La bonne valeur est "), latex("0{,}5+0{,}3-0{,}15=0{,}65"), texte(", identique au complément "), latex("1-0{,}5\\times0{,}7"), texte(".")],
    },
    // nouvelle — ex. 16 a
    {
      enonce: [texte("Un joueur de basket réussit 7 tirs sur 10. La probabilité qu'il réussisse au moins un panier en 5 tentatives vaut "), latex("1-0{,}3^5=0{,}99757"), texte(".")],
      reponse: true,
      justification: [texte("« Au moins un panier » est le contraire de « aucun panier », de probabilité "), latex("0{,}3^5=0{,}00243"), texte(".")],
    },
    // nouvelle — ex. 15 b
    {
      enonce: [texte("Un tireur atteint la cible avec la probabilité "), latex("0{,}7"), texte(" et tire 3 fois. Le nombre moyen de cibles atteintes vaut "), latex("0{,}7"), texte(".")],
      reponse: false,
      justification: [latex("X"), texte(" suit "), latex("\\mathcal{B}(3\\,;0{,}7)"), texte(" : "), latex("E(X)=np=3\\times0{,}7=2{,}1"), texte(".")],
    },
  ],
  variableContinue: [
    // 6gen71 densiteUniformeContinue#0
    {
      enonce: [texte("Une variable aléatoire continue peut prendre toutes les valeurs réelles d'un intervalle.")],
      reponse: true,
      justification: [texte("C'est sa définition : par exemple un temps d'attente, une masse, un angle.")],
    },
    // 6gen71 densiteUniformeContinue#4
    {
      enonce: [texte("Pour une variable aléatoire continue "), latex("X"), texte(", "), latex("P(X=a)=0"), texte(" pour tout réel "), latex("a"), texte(".")],
      reponse: true,
      justification: [texte("Une valeur isolée correspond à une aire nulle sous la courbe de densité.")],
    },
    // 6gen71 densiteUniformeContinue#5
    {
      enonce: [texte("Pour une variable aléatoire continue, "), latex("P(2\\leq X\\leq5)"), texte(" est strictement plus grande que "), latex("P(2<X<5)"), texte(".")],
      reponse: false,
      justification: [texte("Les bornes ne pèsent rien ("), latex("P(X=2)=P(X=5)=0"), texte(") : les deux probabilités sont égales.")],
    },
    // 6gen71 densiteUniformeContinue#6
    {
      enonce: [texte("Une densité de probabilité "), latex("f"), texte(" sur "), latex("[u\\,;v]"), texte(" est positive et vérifie "), latex("\\displaystyle\\int_u^v f(t)\\,dt=1"), texte(".")],
      reponse: true,
      justification: [texte("Ce sont les deux conditions d'une densité : aucune valeur négative, et une aire totale égale à 1.")],
    },
    // 6gen71 densiteUniformeContinue#7
    {
      enonce: [texte("Une densité de probabilité ne peut jamais dépasser 1.")],
      reponse: false,
      justification: [texte("Seule son aire totale vaut 1 : la densité de la loi uniforme sur "), latex("[0\\,;0{,}5]"), texte(" vaut "), latex("2"), texte(" partout.")],
    },
    // 6gen71 densiteUniformeContinue#8
    {
      enonce: [texte("Si "), latex("f(t)=kt"), texte(" est une densité sur "), latex("[0\\,;2]"), texte(", alors "), latex("k=\\dfrac{1}{2}"), texte(".")],
      reponse: true,
      justification: [latex("\\displaystyle\\int_0^2 kt\\,dt=2k=1"), texte(", donc "), latex("k=\\dfrac{1}{2}"), texte(".")],
    },
    // 6gen71 densiteUniformeContinue#9
    {
      enonce: [texte("Pour une variable continue de densité "), latex("f"), texte(", la valeur "), latex("f(3)"), texte(" est la probabilité que "), latex("X"), texte(" vaille 3.")],
      reponse: false,
      justification: [latex("P(X=3)=0"), texte(" ; "), latex("f(3)"), texte(" est une valeur de densité, qui ne donne une probabilité qu'en calculant une aire.")],
    },
    // 6gen71 densiteUniformeContinue#10
    {
      enonce: [texte("Pour une variable continue de densité "), latex("f"), texte(" sur "), latex("[u\\,;v]"), texte(", "), latex("P(a\\leq X\\leq b)=\\displaystyle\\int_a^b f(t)\\,dt"), texte(" pour "), latex("[a\\,;b]"), texte(" contenu dans "), latex("[u\\,;v]"), texte(".")],
      reponse: true,
      justification: [texte("La probabilité d'un intervalle est l'aire sous la courbe de densité entre "), latex("a"), texte(" et "), latex("b"), texte(".")],
    },
    // 6gen71 densiteUniformeContinue#11
    {
      enonce: [texte("Pour une variable continue, "), latex("P(a\\leq X\\leq b)=f(b)-f(a)"), texte(".")],
      reponse: false,
      justification: [texte("C'est avec la fonction de répartition : "), latex("P(a\\leq X\\leq b)=F(b)-F(a)"), texte(", jamais avec la densité.")],
    },
    // 6gen71 densiteUniformeContinue#12
    {
      enonce: [texte("La fonction de répartition "), latex("F"), texte(" d'une variable continue est croissante et va de 0 à 1.")],
      reponse: true,
      justification: [latex("F(x)=P(X\\leq x)"), texte(" cumule les probabilités : elle ne peut que croître, de 0 avant "), latex("u"), texte(" à 1 après "), latex("v"), texte(".")],
    },
    // 6gen71 densiteUniformeContinue#13
    {
      enonce: [texte("Pour une variable continue, la densité est la dérivée de la fonction de répartition : "), latex("F'=f"), texte(".")],
      reponse: true,
      justification: [latex("F(x)=\\displaystyle\\int_u^x f(t)\\,dt"), texte(", donc "), latex("F'=f"), texte(" là où "), latex("F"), texte(" est dérivable.")],
    },
    // 6gen71 densiteUniformeContinue#14
    {
      enonce: [texte("La fonction "), latex("G(x)=\\dfrac{x(3-x)}{2}"), texte(" sur "), latex("[0\\,;2]"), texte(" est une fonction de répartition, puisque "), latex("G(0)=0"), texte(" et "), latex("G(2)=1"), texte(".")],
      reponse: false,
      justification: [latex("G"), texte(" décroît après "), latex("1{,}5"), texte(" ("), latex("G'(x)=\\dfrac{3-2x}{2}<0"), texte(") : une fonction de répartition est toujours croissante.")],
    },
    // 6gen71 densiteUniformeContinue#15
    {
      enonce: [texte("Le graphique de la fonction de répartition d'une variable continue est un escalier.")],
      reponse: false,
      justification: [texte("L'escalier est propre aux variables discrètes ; en continu, "), latex("F"), texte(" est une courbe continue.")],
    },
    // 6gen71 densiteUniformeContinue#16
    {
      enonce: [texte("L'espérance d'une variable continue de densité "), latex("f"), texte(" sur "), latex("[u\\,;v]"), texte(" vaut "), latex("E(X)=\\displaystyle\\int_u^v t\\,f(t)\\,dt"), texte(".")],
      reponse: true,
      justification: [texte("C'est la somme pondérée "), latex("\\sum x_iP(X=x_i)"), texte(" du cas discret, où la somme devient une intégrale.")],
    },
    // 6gen71 densiteUniformeContinue#17
    {
      enonce: [texte("Pour une variable continue, "), latex("E(X)=\\displaystyle\\int_u^v f(t)\\,dt"), texte(".")],
      reponse: false,
      justification: [texte("Cette intégrale vaut toujours 1 ; l'espérance pondère chaque valeur : "), latex("E(X)=\\displaystyle\\int_u^v t\\,f(t)\\,dt"), texte(".")],
    },
    // 6gen71 densiteUniformeContinue#19
    {
      enonce: [texte("La variance d'une variable continue se calcule avec une somme pondérée "), latex("\\sum p_i\\,x_i^2-[E(X)]^2"), texte(".")],
      reponse: false,
      justification: [texte("En continu, la somme devient une intégrale : "), latex("V(X)=\\displaystyle\\int_u^v t^2 f(t)\\,dt-[E(X)]^2"), texte(".")],
    },
    // 6gen71 densiteUniformeContinue#34
    {
      enonce: [texte("L'écart-type d'une variable continue est la racine carrée de sa variance, comme en discret.")],
      reponse: true,
      justification: [latex("\\sigma(X)=\\sqrt{V(X)}"), texte(" s'écrit de la même façon dans les deux cas.")],
    },
    // 6gen71 loiNormale#34
    {
      enonce: [texte("La densité de probabilité "), latex("f"), texte(" est la primitive de la fonction de répartition "), latex("F"), texte(".")],
      reponse: false,
      justification: [texte("C'est l'inverse : "), latex("F'=f"), texte(" — la densité est la DÉRIVÉE de la fonction de répartition, et "), latex("F"), texte(" est donc une primitive de "), latex("f"), texte(" ("), latex("F(x)=\\int_u^x f(t)\\,dt"), texte(").")],
    },
    // nouvelle — ex. 5 (corrigé)
    {
      enonce: [texte("La fonction "), latex("f(x)=\\dfrac{x}{9}+\\dfrac{1}{6}"), texte(" est une densité de probabilité sur "), latex("[0\\,;3]"), texte(".")],
      reponse: true,
      justification: [texte("Elle est positive sur "), latex("[0\\,;3]"), texte(" et "), latex("\\displaystyle\\int_0^3 f(x)\\,dx=\\dfrac{9}{18}+\\dfrac{3}{6}=1"), texte(".")],
    },
    // nouvelle — ex. 5
    {
      enonce: [texte("La fonction "), latex("f(x)=\\dfrac{x}{3}+\\dfrac{1}{6}"), texte(" est une densité de probabilité sur "), latex("[0\\,;3]"), texte(".")],
      reponse: false,
      justification: [texte("Elle est positive, mais "), latex("\\displaystyle\\int_0^3 f(x)\\,dx=\\dfrac{9}{6}+\\dfrac{3}{6}=2\\neq1"), texte(" : ce n'est pas une densité.")],
    },
  ],
  discreteOuContinue: [
    // 6gen71 densiteUniformeContinue#1
    {
      enonce: [texte("Le nombre de clients servis à un guichet en une heure est une variable aléatoire continue.")],
      reponse: false,
      justification: [texte("On compte des clients : les valeurs "), latex("0"), texte(", "), latex("1"), texte(", "), latex("2"), texte(", … se numérotent, la variable est discrète.")],
    },
    // 6gen71 densiteUniformeContinue#2
    {
      enonce: [texte("La masse d'un sachet de sucre pris au hasard est une variable aléatoire continue.")],
      reponse: true,
      justification: [texte("C'est une mesure, qui peut prendre toutes les valeurs d'un intervalle.")],
    },
    // 6gen71 densiteUniformeContinue#3
    {
      enonce: [texte("Une variable qui peut prendre une infinité de valeurs est forcément continue.")],
      reponse: false,
      justification: [texte("Le nombre d'appels reçus en une heure ("), latex("0"), texte(", "), latex("1"), texte(", "), latex("2"), texte(", …, sans maximum) prend une infinité de valeurs, mais on peut les numéroter : il est discret.")],
    },
    // 6gen71 densiteUniformeContinue#18
    {
      enonce: [texte("En discret on calcule les probabilités avec des sommes, en continu avec des intégrales.")],
      reponse: true,
      justification: [texte("Mêmes notions (loi, espérance, variance), deux outils.")],
    },
    // 6gen71 densiteUniformeContinue#33
    {
      enonce: [texte("Une note entière sur 20 est une variable aléatoire continue, puisqu'elle va de 0 à 20.")],
      reponse: false,
      justification: [texte("Elle ne prend que les 21 valeurs entières "), latex("0"), texte(", "), latex("1"), texte(", …, "), latex("20"), texte(" : elle est discrète.")],
    },
    // 6gen71 variablesDiscretesEsperance#32
    {
      enonce: [texte("Comme pour une variable aléatoire continue, "), latex("P(X=x)=0"), texte(" pour chacune des 5 valeurs de la loi discrète "), latex("P(X=2)=0{,}15\\;;\\;P(X=3)=0{,}25\\;;\\;P(X=4)=0{,}30\\;;\\;P(X=5)=0{,}20\\;;\\;P(X=6)=0{,}10"), texte(".")],
      reponse: false,
      justification: [texte("En DISCRET, chaque valeur porte une vraie probabilité non nulle — ici "), latex("P(X=4)=0{,}30"), texte(". C'est seulement pour une variable CONTINUE que "), latex("P(X=a)=0"), texte(" pour toute valeur isolée "), latex("a"), texte(".")],
    },
    // 6gen71 variablesDiscretesEsperance#33
    {
      enonce: [texte("Une variable aléatoire discrète prend un nombre fini (ou dénombrable) de valeurs, une variable aléatoire continue une infinité de valeurs sur un intervalle — et l'espérance "), latex("E(X)=\\sum_{i} x_i\\,P(X=x_i)"), texte(" du cas discret devient "), latex("E(X)=\\int_u^v t\\,f(t)\\,dt"), texte(" dans le cas continu.")],
      reponse: true,
      justification: [texte("Mêmes notions dans les 2 cas, 2 outils différents : une somme pondérée en discret, une intégrale de la densité en continu.")],
    },
    // 6gen71 variablesDiscretesEsperance#34
    {
      enonce: [texte("L'écart-type s'écrit différemment selon que la variable aléatoire est discrète ou continue.")],
      reponse: false,
      justification: [texte("Non — "), latex("\\sigma(X)=\\sqrt{V(X)}"), texte(" s'écrit à l'identique dans les 2 cas ; seules les formules de "), latex("E(X)"), texte(" et "), latex("V(X)"), texte(" changent d'outil (somme pondérée en discret, intégrale en continu).")],
    },
    // 6gen71 loiNormale#25
    {
      enonce: [texte("Pour "), latex("X\\sim \\mathcal{N}(50\\,;10)"), texte(", le graphique de la fonction de répartition "), latex("F(x)=P(X\\leq x)"), texte(" est un graphique en escaliers, comme pour une variable discrète.")],
      reponse: false,
      justification: [texte("Le graphique en escaliers est propre aux variables DISCRÈTES. Pour une variable continue, "), latex("F"), texte(" est une courbe continue et croissante, dérivable, de dérivée la densité ("), latex("F'=f"), texte(").")],
    },
    // nouvelle — synthèse 6
    {
      enonce: [texte("La durée de vie d'une ampoule est une variable aléatoire continue.")],
      reponse: true,
      justification: [texte("Une durée peut prendre toutes les valeurs d'un intervalle de réels.")],
    },
    // nouvelle — synthèse 6
    {
      enonce: [texte("Le nombre de « pile » obtenus en 10 lancers d'une pièce est une variable aléatoire continue.")],
      reponse: false,
      justification: [texte("Il ne prend que les valeurs entières de 0 à 10 : c'est une variable discrète.")],
    },
    // nouvelle — synthèse 6
    {
      enonce: [texte("Pour une variable discrète, la loi se donne par un tableau ou un diagramme en bâtons ; pour une variable continue, par une densité de probabilité.")],
      reponse: true,
      justification: [texte("En discret, chaque valeur a sa probabilité ; en continu, "), latex("P(X=a)=0"), texte(" et on décrit la loi par une densité.")],
    },
    // nouvelle — synthèse 6
    {
      enonce: [texte("Pour une variable discrète comme pour une variable continue, "), latex("P(X=a)"), texte(" peut être différent de 0.")],
      reponse: false,
      justification: [texte("Pour une variable continue, "), latex("P(X=a)=0"), texte(" pour tout réel "), latex("a"), texte(" ; seule une variable discrète a des valeurs de probabilité non nulle.")],
    },
    // nouvelle — synthèse 6
    {
      enonce: [texte("L'espérance s'écrit "), latex("\\sum x_i\\,p_i"), texte(" pour une variable discrète et "), latex("\\displaystyle\\int t\\,f(t)\\,dt"), texte(" pour une variable continue.")],
      reponse: true,
      justification: [texte("La somme pondérée du cas discret devient une intégrale dans le cas continu.")],
    },
  ],
  loiUniformeContinue: [
    // 6gen71 densiteUniformeContinue#20
    {
      enonce: [texte("La densité de la loi uniforme continue sur "), latex("[a\\,;b]"), texte(" est constante, égale à "), latex("\\dfrac{1}{b-a}"), texte(".")],
      reponse: true,
      justification: [texte("Une densité constante d'aire totale 1 sur un intervalle de longueur "), latex("b-a"), texte(" vaut "), latex("\\dfrac{1}{b-a}"), texte(".")],
    },
    // 6gen71 densiteUniformeContinue#21
    {
      enonce: [texte("Si "), latex("X"), texte(" suit la loi uniforme continue sur "), latex("[0\\,;60]"), texte(", "), latex("P(10\\leq X\\leq25)=\\dfrac{15}{60}=0{,}25"), texte(".")],
      reponse: true,
      justification: [texte("Pour une loi uniforme, la probabilité est le rapport des longueurs : "), latex("\\dfrac{25-10}{60}"), texte(".")],
    },
    // 6gen71 densiteUniformeContinue#22
    {
      enonce: [texte("Si "), latex("X"), texte(" suit la loi uniforme continue sur "), latex("[0\\,;60]"), texte(", "), latex("P(10\\leq X\\leq25)"), texte(" est plus petite que "), latex("P(25\\leq X\\leq40)"), texte(", car le second intervalle est plus proche du centre.")],
      reponse: false,
      justification: [texte("Seule la longueur compte : les deux intervalles mesurent 15, les deux probabilités valent "), latex("0{,}25"), texte(".")],
    },
    // 6gen71 densiteUniformeContinue#23
    {
      enonce: [texte("Si "), latex("X"), texte(" suit la loi uniforme continue sur "), latex("[0\\,;60]"), texte(", "), latex("E(X)=30"), texte(".")],
      reponse: true,
      justification: [latex("E(X)=\\dfrac{a+b}{2}=\\dfrac{0+60}{2}=30"), texte(", le milieu de l'intervalle.")],
    },
    // 6gen71 densiteUniformeContinue#24
    {
      enonce: [texte("Si "), latex("X"), texte(" suit la loi uniforme continue sur "), latex("[0\\,;60]"), texte(", "), latex("V(X)=\\dfrac{60}{12}=5"), texte(".")],
      reponse: false,
      justification: [texte("La formule contient le carré : "), latex("V(X)=\\dfrac{(b-a)^2}{12}=\\dfrac{3\\,600}{12}=300"), texte(".")],
    },
    // 6gen71 densiteUniformeContinue#25
    {
      enonce: [texte("Si "), latex("X"), texte(" suit la loi uniforme continue sur "), latex("[10\\,;30]"), texte(", alors "), latex("P(20\\leq X\\leq40)=\\dfrac{20}{20}=1"), texte(".")],
      reponse: false,
      justification: [texte("On coupe d'abord à "), latex("[10\\,;30]"), texte(" : "), latex("P(20\\leq X\\leq40)=P(20\\leq X\\leq30)=\\dfrac{10}{20}=0{,}5"), texte(".")],
    },
    // 6gen71 densiteUniformeContinue#26
    {
      enonce: [texte("Si "), latex("X"), texte(" suit la loi uniforme continue sur "), latex("[10\\,;30]"), texte(", alors "), latex("E(X)=20"), texte(".")],
      reponse: true,
      justification: [latex("E(X)=\\dfrac{10+30}{2}=20"), texte(".")],
    },
    // 6gen71 densiteUniformeContinue#27
    {
      enonce: [texte("Un bus passe toutes les 20 minutes et tu arrives au hasard : la probabilité d'attendre plus de 15 minutes vaut "), latex("0{,}25"), texte(".")],
      reponse: true,
      justification: [texte("Temps d'attente uniforme sur "), latex("[0\\,;20]"), texte(" : "), latex("P(X>15)=\\dfrac{20-15}{20}=0{,}25"), texte(".")],
    },
    // 6gen71 densiteUniformeContinue#28
    {
      enonce: [texte("Un bus passe toutes les 20 minutes et tu arrives au hasard : ton temps d'attente moyen vaut 20 minutes.")],
      reponse: false,
      justification: [latex("E(X)=\\dfrac{0+20}{2}=10"), texte(" minutes : en moyenne, on attend la moitié de l'intervalle.")],
    },
    // 6gen71 densiteUniformeContinue#29
    {
      enonce: [texte("Pour une loi uniforme continue sur "), latex("[a\\,;b]"), texte(", la longueur de l'intervalle vaut "), latex("b-a=12\\,V(X)"), texte(".")],
      reponse: false,
      justification: [latex("V(X)=\\dfrac{(b-a)^2}{12}"), texte(" donne "), latex("(b-a)^2=12\\,V(X)"), texte(", donc "), latex("b-a=\\sqrt{12\\,V(X)}"), texte(" : il manque la racine carrée.")],
    },
    // 6gen71 densiteUniformeContinue#30
    {
      enonce: [texte("Une loi uniforme continue d'espérance 8 et de variance 3 est définie sur "), latex("[5\\,;11]"), texte(".")],
      reponse: true,
      justification: [latex("a+b=16"), texte(" et "), latex("b-a=\\sqrt{12\\times3}=6"), texte(", donc "), latex("a=5"), texte(" et "), latex("b=11"), texte(".")],
    },
    // 6gen71 densiteUniformeContinue#31
    {
      enonce: [texte("Si "), latex("X"), texte(" suit la loi uniforme continue sur "), latex("[0\\,;60]"), texte(", "), latex("P(X=30)=\\dfrac{1}{60}"), texte(".")],
      reponse: false,
      justification: [latex("\\dfrac{1}{60}"), texte(" est la densité ; comme pour toute variable continue, "), latex("P(X=30)=0"), texte(".")],
    },
    // 6gen71 densiteUniformeContinue#32
    {
      enonce: [texte("L'angle où s'arrête une roue de loterie lancée au hasard est souvent modélisé par une loi uniforme continue sur "), latex("[0\\,;360]"), texte(".")],
      reponse: true,
      justification: [texte("Aucun angle n'est privilégié : la densité est constante, égale à "), latex("\\dfrac{1}{360}"), texte(".")],
    },
    // 6gen71 extensionsBinomialeNormaleBayes#10
    {
      enonce: [texte("Pour une variable "), latex("X"), texte(" uniformément répartie sur "), latex("[0\\,;60]"), texte(", la probabilité "), latex("P(10\\leq X\\leq25)"), texte(" dépendrait de la position de l'intervalle : elle serait différente de "), latex("P(35\\leq X\\leq50)"), texte(", bien que ces 2 intervalles aient la même longueur ("), latex("15"), texte(").")],
      reponse: false,
      justification: [texte("Faux — pour une loi uniforme, seule la LONGUEUR de l'intervalle compte, jamais sa position : "), latex("P(10\\leq X\\leq25)=P(35\\leq X\\leq50)=0{,}25"), texte(", ces 2 probabilités sont IDENTIQUES.")],
    },
    // 6gen71 extensionsBinomialeNormaleBayes#12
    {
      enonce: [texte("Pour une loi uniforme continue sur "), latex("[a\\,;b]"), texte(", la densité de probabilité est plus élevée au centre de l'intervalle qu'aux extrémités.")],
      reponse: false,
      justification: [texte("Faux — la densité d'une loi UNIFORME est justement constante partout sur "), latex("[a\\,;b]"), texte(" (c'est ce qui la distingue d'une loi normale, dont la densité EST plus élevée au centre).")],
    },
    // 6gen71 extensionsBinomialeNormaleBayes#26
    {
      enonce: [texte("Pour "), latex("X"), texte(" uniformément répartie sur "), latex("[0\\,;60]"), texte(", "), latex("E(X)=\\dfrac{0+60}{2}=30"), texte(", "), latex("V(X)=\\dfrac{60^2}{12}=300"), texte(" et "), latex("\\sigma(X)=\\sqrt{300}\\approx17{,}32"), texte(".")],
      reponse: true,
      justification: [texte("Formules de la loi uniforme continue sur "), latex("[a\\,;b]"), texte(" : "), latex("E(X)=\\tfrac{a+b}{2}"), texte(" (le milieu, la loi étant symétrique) et "), latex("V(X)=\\tfrac{(b-a)^2}{12}"), texte(".")],
    },
    // nouvelle — ex. 6
    {
      enonce: [texte("Si "), latex("X"), texte(" suit la loi uniforme sur "), latex("[-1\\,;4]"), texte(", sa densité vaut "), latex("\\dfrac{1}{5}"), texte(" sur cet intervalle.")],
      reponse: true,
      justification: [texte("La densité vaut "), latex("\\dfrac{1}{b-a}=\\dfrac{1}{4-(-1)}=\\dfrac{1}{5}"), texte(".")],
    },
    // nouvelle — ex. 6
    {
      enonce: [texte("Si "), latex("X"), texte(" suit la loi uniforme sur "), latex("[-1\\,;4]"), texte(", alors "), latex("E(X)=2"), texte(".")],
      reponse: false,
      justification: [latex("E(X)=\\dfrac{a+b}{2}=\\dfrac{-1+4}{2}=\\dfrac{3}{2}"), texte(".")],
    },
    // nouvelle — ex. 32 b
    {
      enonce: [texte("La durée d'un trajet est uniformément répartie sur "), latex("[0\\,;1]"), texte(" (en heures). La probabilité qu'elle soit comprise entre 15 et 30 minutes vaut "), latex("0{,}25"), texte(".")],
      reponse: true,
      justification: [texte("15 et 30 minutes valent "), latex("0{,}25"), texte(" h et "), latex("0{,}5"), texte(" h : "), latex("P(0{,}25\\leq X\\leq0{,}5)=0{,}5-0{,}25=0{,}25"), texte(".")],
    },
    // nouvelle — synthèse 7
    {
      enonce: [texte("Pour la loi uniforme sur "), latex("[a\\,;b]"), texte(", l'écart-type vaut "), latex("\\dfrac{b-a}{2\\sqrt3}"), texte(".")],
      reponse: true,
      justification: [latex("\\sigma=\\sqrt{\\dfrac{(b-a)^2}{12}}=\\dfrac{b-a}{\\sqrt{12}}=\\dfrac{b-a}{2\\sqrt3}"), texte(".")],
    },
    // nouvelle — synthèse 7
    {
      enonce: [texte("Si "), latex("X"), texte(" suit la loi uniforme sur "), latex("[0\\,;1]"), texte(", alors "), latex("P(0{,}12<X<0{,}33)=0{,}12\\times0{,}33"), texte(".")],
      reponse: false,
      justification: [texte("On prend la longueur de l'intervalle : "), latex("P(0{,}12<X<0{,}33)=0{,}33-0{,}12=0{,}21"), texte(".")],
    },
  ],
  loiNormale: [
    // 6gen71 loiNormale#9 (réécrite)
    {
      enonce: [texte("Environ "), latex("95{,}4\\,\\%"), texte(" des valeurs d'une loi normale se situent dans l'intervalle "), latex("[\\mu-2\\sigma\\,;\\mu+2\\sigma]"), texte(".")],
      reponse: true,
      justification: [texte("C'est la valeur arrondie retenue par le cours pour deux écarts-types de part et d'autre de la moyenne.")],
    },
    // 6gen71 loiNormale#10 (réécrite)
    {
      enonce: [texte("Environ "), latex("68{,}3\\,\\%"), texte(" des valeurs d'une loi normale se situent dans l'intervalle "), latex("[\\mu-2\\sigma\\,;\\mu+2\\sigma]"), texte(".")],
      reponse: false,
      justification: [latex("68{,}3\\,\\%"), texte(" correspond à un écart-type de part et d'autre de la moyenne ("), latex("[\\mu-\\sigma\\,;\\mu+\\sigma]"), texte(") ; pour deux écarts-types, c'est "), latex("95{,}4\\,\\%"), texte(".")],
    },
    // 6gen71 loiNormale#11
    {
      enonce: [texte("Pour "), latex("X\\sim \\mathcal{N}(50\\,;10)"), texte(", environ "), latex("95{,}4\\,\\%"), texte(" des valeurs se situent dans "), latex("[30\\,;70]"), texte(" (soit "), latex("\\mu\\pm2\\sigma"), texte(").")],
      reponse: true,
      justification: [latex("50-2\\times10=30"), texte(" et "), latex("50+2\\times10=70"), texte(", et le pourcentage associé à "), latex("k=2"), texte(" est bien "), latex("95{,}4\\,\\%"), texte(".")],
    },
    // 6gen71 loiNormale#12
    {
      enonce: [texte("Pour "), latex("X\\sim \\mathcal{N}(50\\,;10)"), texte(", dont environ "), latex("95{,}4\\,\\%"), texte(" des valeurs sont dans "), latex("[30\\,;70]"), texte(", la probabilité d'être HORS de cet intervalle, TOUS CÔTÉS confondus, vaut "), latex("1-0{,}954=0{,}046"), texte(" ("), latex("4{,}6\\,\\%"), texte(").")],
      reponse: true,
      justification: [texte("Complément direct de "), latex("95{,}4\\,\\%"), texte(".")],
    },
    // 6gen71 loiNormale#13
    {
      enonce: [texte("Pour "), latex("X\\sim \\mathcal{N}(50\\,;10)"), texte(", dont environ "), latex("95{,}4\\,\\%"), texte(" des valeurs sont dans "), latex("[30\\,;70]"), texte(", la probabilité d'être seulement AU-DESSUS de "), latex("70"), texte(" (un seul côté) vaut aussi "), latex("0{,}046"), texte(" ("), latex("4{,}6\\,\\%"), texte("), comme pour les deux côtés réunis.")],
      reponse: false,
      justification: [texte("Piège classique : il faut diviser le complément par 2 pour ne garder qu'UN SEUL côté (la loi normale étant symétrique) : "), latex("0{,}046/2=0{,}023"), texte(" ("), latex("2{,}3\\,\\%"), texte("), pas "), latex("0{,}046"), texte(".")],
    },
    // 6gen71 loiNormale#14
    {
      enonce: [texte("Pour "), latex("X\\sim \\mathcal{N}(50\\,;10)"), texte(", la probabilité d'être strictement au-dessus de "), latex("70"), texte(" (un seul côté) vaut "), latex("0{,}046/2=0{,}023"), texte(" ("), latex("2{,}3\\,\\%"), texte(").")],
      reponse: true,
      justification: [texte("Division par 2 du complément total, car les deux côtés (au-dessus de 70 et en-dessous de 30) sont symétriques et se partagent également le "), latex("4{,}6\\,\\%"), texte(" restant.")],
    },
    // 6gen71 loiNormale#20
    {
      enonce: [texte("La loi normale est une loi CONTINUE : pour "), latex("X\\sim \\mathcal{N}(\\mu\\,;\\sigma)"), texte(", "), latex("P(X=x)=0"), texte(" pour toute valeur précise "), latex("x"), texte(", et seule une probabilité sur un intervalle a un sens.")],
      reponse: true,
      justification: [texte("Une variable continue prend une infinité de valeurs : aucune valeur isolée ne peut porter une probabilité non nulle, sans quoi la somme des probabilités dépasserait 1.")],
    },
    // 6gen71 loiNormale#21
    {
      enonce: [texte("Pour "), latex("X\\sim \\mathcal{N}(50\\,;10)"), texte(", "), latex("P(X=50)"), texte(" est la plus grande probabilité de la loi, puisque "), latex("50"), texte(" est le sommet de la courbe en cloche.")],
      reponse: false,
      justification: [latex("P(X=50)=0"), texte(", comme toute valeur isolée d'une loi continue. Le sommet de la cloche est une valeur de DENSITÉ, jamais une probabilité — la probabilité est une AIRE sous la courbe, donc toujours nulle sur un intervalle réduit à un point.")],
    },
    // 6gen71 loiNormale#22
    {
      enonce: [texte("Pour "), latex("X\\sim \\mathcal{N}(50\\,;10)"), texte(", "), latex("P(45<X<55)"), texte(" et "), latex("P(45\\leq X\\leq55)"), texte(" valent exactement la même chose.")],
      reponse: true,
      justification: [texte("Puisque "), latex("P(X=45)=P(X=55)=0"), texte(", ajouter ou retirer une borne ne change jamais la probabilité d'un intervalle en continu — c'est l'inverse exact du cas discret, où la valeur frontière pèse un vrai "), latex("P(X=k)"), texte(".")],
    },
    // 6gen71 loiNormale#24
    {
      enonce: [texte("L'aire totale sous la courbe de densité vaut toujours 1, et "), latex("\\Phi(z)"), texte(" est l'aire située à GAUCHE de "), latex("z"), texte(" sous la courbe de "), latex("\\mathcal{N}(0\\,;1)"), texte(".")],
      reponse: true,
      justification: [latex("\\int_u^v f(t)\\,dt=1"), texte(" est la 1ʳᵉ condition d'une densité de probabilité, et "), latex("\\Phi(z)=P(Z\\leq z)"), texte(" est bien l'aire cumulée jusqu'à "), latex("z"), texte(".")],
    },
    // 6gen71 loiNormale#27
    {
      enonce: [texte("Pour "), latex("X\\sim \\mathcal{N}(50\\,;10)"), texte(", environ "), latex("99{,}7\\,\\%"), texte(" des valeurs se situent dans "), latex("[40\\,;60]"), texte(".")],
      reponse: false,
      justification: [latex("[40\\,;60]=[\\mu-\\sigma\\,;\\mu+\\sigma]"), texte(" correspond à "), latex("k=1"), texte(", donc à "), latex("68{,}3\\,\\%"), texte(". Les "), latex("99{,}7\\,\\%"), texte(" correspondent à "), latex("k=3"), texte(", soit "), latex("[\\mu-3\\sigma\\,;\\mu+3\\sigma]=[20\\,;80]"), texte(".")],
    },
    // 6gen71 loiNormale#26 (réécrite)
    {
      enonce: [texte("Environ "), latex("68{,}3\\,\\%"), texte(" des valeurs d'une loi normale sont dans "), latex("[\\mu-\\sigma\\,;\\mu+\\sigma]"), texte(", donc environ "), latex("31{,}7\\,\\%"), texte(" en dehors (des deux côtés) et environ "), latex("15{,}85\\,\\%"), texte(" d'un seul côté.")],
      reponse: true,
      justification: [latex("100\\,\\%-68{,}3\\,\\%=31{,}7\\,\\%"), texte(" ; la courbe est symétrique, donc la moitié de chaque côté : "), latex("15{,}85\\,\\%"), texte(" (les pourcentages du cours sont des valeurs arrondies).")],
    },
    // nouvelle — synthèse 8
    {
      enonce: [texte("La courbe d'une loi normale "), latex("\\mathcal{N}(\\mu\\,;\\sigma)"), texte(" est symétrique par rapport à la droite "), latex("x=\\mu"), texte(".")],
      reponse: true,
      justification: [texte("C'est une courbe en cloche centrée sur la moyenne.")],
    },
    // nouvelle — synthèse 8 (fig. 11)
    {
      enonce: [texte("Plus l'écart-type "), latex("\\sigma"), texte(" est grand, plus la courbe de Gauss est haute et étroite.")],
      reponse: false,
      justification: [texte("C'est l'inverse : une grande valeur de "), latex("\\sigma"), texte(" étale les valeurs, la cloche est plus basse et plus large ; l'aire sous la courbe reste égale à 1.")],
    },
    // nouvelle — ex. 25
    {
      enonce: [texte("Les longueurs de pièces suivent une loi normale de moyenne 20 mm ; 95,4 % d'entre elles sont entre 19,6 mm et 20,4 mm. L'écart-type vaut donc 0,2 mm.")],
      reponse: true,
      justification: [latex("95{,}4\\,\\%"), texte(" correspond à "), latex("[\\mu-2\\sigma\\,;\\mu+2\\sigma]"), texte(" : "), latex("2\\sigma=0{,}4"), texte(", donc "), latex("\\sigma=0{,}2"), texte(".")],
    },
    // nouvelle — synthèse 8
    {
      enonce: [texte("Pour toute loi normale, la moyenne vaut 0.")],
      reponse: false,
      justification: [texte("Seule la loi normale centrée réduite "), latex("\\mathcal{N}(0\\,;1)"), texte(" a pour moyenne 0 ; la moyenne "), latex("\\mu"), texte(" d'une loi normale peut être n'importe quel réel.")],
    },
    // nouvelle — synthèse 8
    {
      enonce: [texte("Pour une loi normale, environ "), latex("99{,}7\\,\\%"), texte(" des valeurs sont dans "), latex("[\\mu-\\sigma\\,;\\mu+\\sigma]"), texte(".")],
      reponse: false,
      justification: [latex("99{,}7\\,\\%"), texte(" correspond à trois écarts-types, "), latex("[\\mu-3\\sigma\\,;\\mu+3\\sigma]"), texte(" ; dans "), latex("[\\mu-\\sigma\\,;\\mu+\\sigma]"), texte(", il y en a environ "), latex("68{,}3\\,\\%"), texte(".")],
    },
    // nouvelle — synthèse 8
    {
      enonce: [texte("Quelle que soit sa forme, l'aire sous la courbe d'une loi normale dépend de son écart-type.")],
      reponse: false,
      justification: [texte("L'aire totale sous la courbe vaut toujours 1, quel que soit "), latex("\\sigma"), texte(".")],
    },
  ],
  calculerLoiNormale: [
    // 6gen71 loiNormale#0
    {
      enonce: [texte("Pour une variable "), latex("X\\sim \\mathcal{N}(\\mu\\,;\\sigma)"), texte(", la standardisation "), latex("Z=\\dfrac{X-\\mu}{\\sigma}"), texte(" transforme "), latex("X"), texte(" en une variable centrée réduite "), latex("\\mathcal{N}(0\\,;1)"), texte(".")],
      reponse: true,
      justification: [texte("C'est la définition même de la standardisation d'une loi normale.")],
    },
    // 6gen71 loiNormale#1
    {
      enonce: [texte("Pour standardiser "), latex("X\\sim \\mathcal{N}(\\mu\\,;\\sigma)"), texte(", il faut calculer "), latex("Z=\\dfrac{X-\\sigma}{\\mu}"), texte(", en échangeant les rôles de "), latex("\\mu"), texte(" et "), latex("\\sigma"), texte(".")],
      reponse: false,
      justification: [texte("La formule correcte est "), latex("Z=\\dfrac{X-\\mu}{\\sigma}"), texte(" — soustraire la moyenne "), latex("\\mu"), texte(", puis diviser par l'écart-type "), latex("\\sigma"), texte(", jamais l'inverse.")],
    },
    // 6gen71 loiNormale#2
    {
      enonce: [texte("Pour "), latex("X\\sim \\mathcal{N}(50\\,;10)"), texte(", la valeur "), latex("x=65"), texte(" correspond à "), latex("z=\\dfrac{65-50}{10}=1{,}5"), texte(".")],
      reponse: true,
      justification: [texte("Application directe de la formule de standardisation.")],
    },
    // 6gen71 loiNormale#3
    {
      enonce: [texte("Pour "), latex("X\\sim \\mathcal{N}(50\\,;10)"), texte(", la valeur "), latex("x=65"), texte(" correspondrait à "), latex("z=\\dfrac{65-10}{50}=1{,}1"), texte(".")],
      reponse: false,
      justification: [texte("La formule utilise "), latex("\\dfrac{x-\\mu}{\\sigma}=\\dfrac{65-50}{10}=1{,}5"), texte(", jamais "), latex("\\dfrac{x-\\sigma}{\\mu}"), texte(" — confusion des rôles de "), latex("\\mu"), texte(" et "), latex("\\sigma"), texte(".")],
    },
    // 6gen71 loiNormale#4
    {
      enonce: [texte("Pour "), latex("X\\sim \\mathcal{N}(50\\,;10)"), texte(", "), latex("P(X\\leq65)=\\Phi(1{,}5)\\approx0{,}9332"), texte(", où "), latex("\\Phi"), texte(" est la fonction de répartition de la loi normale centrée réduite.")],
      reponse: true,
      justification: [texte("On standardise d'abord ("), latex("z=1{,}5"), texte(") puis on lit "), latex("\\Phi(1{,}5)"), texte(" dans la table.")],
    },
    // 6gen71 loiNormale#5
    {
      enonce: [texte("Pour "), latex("X\\sim \\mathcal{N}(50\\,;10)"), texte(", "), latex("P(X\\geq65)=1-\\Phi(1{,}5)\\approx1-0{,}9332=0{,}0668"), texte(".")],
      reponse: true,
      justification: [texte("« Au moins » est le complément de « au plus » : "), latex("P(X\\geq65)=1-P(X\\leq65)"), texte(".")],
    },
    // 6gen71 loiNormale#6
    {
      enonce: [texte("Pour "), latex("X\\sim \\mathcal{N}(50\\,;10)"), texte(", "), latex("P(X\\geq65)"), texte(" se calculerait plutôt directement par "), latex("\\Phi(1{,}5)\\approx0{,}9332"), texte(", sans complément.")],
      reponse: false,
      justification: [texte("Φ(z) donne toujours "), latex("P(Z\\leq z)"), texte(", jamais "), latex("P(Z\\geq z)"), texte(" directement — il faut impérativement passer par le complément "), latex("1-\\Phi(z)"), texte(".")],
    },
    // 6gen71 loiNormale#7
    {
      enonce: [texte("Pour "), latex("X\\sim \\mathcal{N}(50\\,;10)"), texte(", "), latex("P(X\\leq35)=\\Phi(-1{,}5)=1-\\Phi(1{,}5)\\approx0{,}0668"), texte(", par symétrie de la loi normale centrée réduite.")],
      reponse: true,
      justification: [texte("Symétrie exacte de "), latex("\\Phi"), texte(" : "), latex("\\Phi(-z)=1-\\Phi(z)"), texte(".")],
    },
    // 6gen71 loiNormale#8
    {
      enonce: [texte("Pour "), latex("X\\sim \\mathcal{N}(50\\,;10)"), texte(", "), latex("P(X\\leq35)=\\Phi(-1{,}5)"), texte(" vaudrait la même valeur que "), latex("\\Phi(1{,}5)\\approx0{,}9332"), texte(", la fonction "), latex("\\Phi"), texte(" étant paire.")],
      reponse: false,
      justification: [texte("Φ n'est PAS une fonction paire — elle vérifie "), latex("\\Phi(-z)=1-\\Phi(z)"), texte(" (symétrie par rapport au point "), latex("(0\\,;0{,}5)"), texte("), donc "), latex("\\Phi(-1{,}5)\\approx0{,}0668"), texte(", très différent de "), latex("\\Phi(1{,}5)\\approx0{,}9332"), texte(".")],
    },
    // 6gen71 loiNormale#15
    {
      enonce: [texte("Pour la loi normale centrée réduite, "), latex("P(1\\leq Z\\leq2)=\\Phi(2)-\\Phi(1)\\approx0{,}9772-0{,}8413=0{,}1359"), texte(".")],
      reponse: true,
      justification: [texte("La probabilité d'un intervalle "), latex("[z_1\\,;z_2]"), texte(" est toujours la différence des 2 valeurs de "), latex("\\Phi"), texte(" correspondantes.")],
    },
    // 6gen71 loiNormale#16
    {
      enonce: [texte("Pour la loi normale centrée réduite, "), latex("P(1\\leq Z\\leq2)"), texte(" se calculerait plutôt en additionnant "), latex("\\Phi(1)"), texte(" et "), latex("\\Phi(2)"), texte(" : "), latex("0{,}8413+0{,}9772=1{,}8185"), texte(".")],
      reponse: false,
      justification: [texte("Il faut SOUSTRAIRE, pas additionner : "), latex("\\Phi(2)-\\Phi(1)\\approx0{,}1359"), texte(" — une probabilité ne peut d'ailleurs jamais dépasser 1, ce qui aurait dû alerter ("), latex("1{,}8185>1"), texte(" est impossible).")],
    },
    // 6gen71 loiNormale#17
    {
      enonce: [texte("Retrouver "), latex("x"), texte(" depuis "), latex("z"), texte(" (sens inverse de la standardisation) se fait par "), latex("x=\\mu+z\\times\\sigma"), texte(".")],
      reponse: true,
      justification: [texte("C'est l'opération inverse exacte de "), latex("z=\\dfrac{x-\\mu}{\\sigma}"), texte(".")],
    },
    // 6gen71 loiNormale#19
    {
      enonce: [texte("Pour trouver le "), latex("z"), texte(" tel que "), latex("\\Phi(z)=0{,}95"), texte(", il suffit de calculer "), latex("1-0{,}95=0{,}05"), texte(", sans utiliser la fonction inverse "), latex("\\Phi^{-1}"), texte(".")],
      reponse: false,
      justification: [latex("1-0{,}95=0{,}05"), texte(" est une probabilité, pas une valeur de "), latex("z"), texte(" — il faut bien passer par la fonction inverse "), latex("\\Phi^{-1}"), texte(" pour convertir une probabilité en valeur de "), latex("z"), texte(" (ici "), latex("z\\approx1{,}645"), texte(", très différent de "), latex("0{,}05"), texte(").")],
    },
    // 6gen71 loiNormale#30
    {
      enonce: [texte("Pour la loi normale centrée réduite, "), latex("\\Phi(0)=0"), texte(", puisque "), latex("z=0"), texte(" est le centre de la loi.")],
      reponse: false,
      justification: [latex("\\Phi(0)=P(Z\\leq0)=0{,}5"), texte(" : la moitié de l'aire est à gauche du centre. On le retrouve par la symétrie "), latex("\\Phi(-z)=1-\\Phi(z)"), texte(" appliquée à "), latex("z=0"), texte(".")],
    },
    // 6gen71 loiNormale#33
    {
      enonce: [texte("Pour "), latex("X\\sim \\mathcal{N}(50\\,;10)"), texte(", "), latex("z=\\dfrac{75-50}{10}=2{,}5"), texte(" et "), latex("P(X\\geq75)=1-\\Phi(2{,}5)\\approx1-0{,}9938=0{,}0062"), texte(", soit environ "), latex("6{,}2\\,\\%"), texte(" des valeurs.")],
      reponse: false,
      justification: [texte("Le calcul est juste, la conversion en pourcentage ne l'est pas : "), latex("0{,}0062=0{,}62\\,\\%"), texte(", pas "), latex("6{,}2\\,\\%"), texte(" — un facteur 10 d'écart. Une probabilité se multiplie par 100 pour devenir un pourcentage, jamais par 1000.")],
    },
    // 6gen71 loiNormale#29 (réécrite)
    {
      enonce: [texte("Pour la loi normale centrée réduite, "), latex("P(-2\\leq Z\\leq2)=2\\times\\Phi(2)\\approx2\\times0{,}9772=1{,}9544"), texte(".")],
      reponse: false,
      justification: [texte("La bonne formule pour un intervalle centré est "), latex("P(-z\\leq Z\\leq z)=2\\Phi(z)-1"), texte(", soit "), latex("2\\times0{,}9772-1=0{,}9544"), texte(". Le résultat "), latex("1{,}9544>1"), texte(" aurait dû alerter : une probabilité ne dépasse jamais 1.")],
    },
    // 6gen71 loiNormale#28 (réécrite)
    {
      enonce: [texte("Pour "), latex("X\\sim \\mathcal{N}(50\\,;10)"), texte(", "), latex("P(X\\leq40)=\\Phi(-1)=1-\\Phi(1)\\approx1-0{,}8413=0{,}1587"), texte(".")],
      reponse: true,
      justification: [latex("z=\\dfrac{40-50}{10}=-1"), texte(" et, par symétrie, "), latex("\\Phi(-1)=1-\\Phi(1)"), texte(".")],
    },
    // nouvelle — ex. 20 a 1
    {
      enonce: [texte("Si "), latex("Z"), texte(" suit la loi normale centrée réduite, "), latex("P(Z\\leq0{,}63)\\approx0{,}7357"), texte(".")],
      reponse: true,
      justification: [texte("On lit la table à la ligne "), latex("0{,}6"), texte(" et à la colonne "), latex("0{,}03"), texte(".")],
    },
    // nouvelle — ex. 20 a 2
    {
      enonce: [texte("Si "), latex("Z"), texte(" suit la loi normale centrée réduite, "), latex("P(Z\\geq1{,}25)\\approx0{,}8944"), texte(".")],
      reponse: false,
      justification: [latex("0{,}8944"), texte(" est "), latex("P(Z\\leq1{,}25)"), texte(" ; on cherche le complément : "), latex("1-0{,}8944=0{,}1056"), texte(".")],
    },
    // nouvelle — synthèse 9
    {
      enonce: [texte("Si "), latex("X"), texte(" suit "), latex("\\mathcal{N}(\\mu\\,;\\sigma)"), texte(", alors "), latex("T=\\dfrac{X-\\mu}{\\sigma}"), texte(" a pour espérance 0 et pour variance 1.")],
      reponse: true,
      justification: [latex("E(T)=\\dfrac{1}{\\sigma}(E(X)-\\mu)=0"), texte(" et "), latex("V(T)=\\dfrac{1}{\\sigma^2}V(X)=\\dfrac{\\sigma^2}{\\sigma^2}=1"), texte(".")],
    },
    // nouvelle — synthèse 9 (note)
    {
      enonce: [texte("Pour toute variable aléatoire "), latex("X"), texte(" et tout réel "), latex("k"), texte(", "), latex("V(X+k)=V(X)+k"), texte(".")],
      reponse: false,
      justification: [texte("Ajouter une constante décale les valeurs sans changer leur dispersion : "), latex("V(X+k)=V(X)"), texte(".")],
    },
    // nouvelle — synthèse 9 (note)
    {
      enonce: [texte("Pour toute variable aléatoire "), latex("X"), texte(" et tout réel "), latex("k"), texte(", "), latex("V(kX)=k^2\\,V(X)"), texte(".")],
      reponse: true,
      justification: [texte("Les écarts à la moyenne sont multipliés par "), latex("k"), texte(", leurs carrés par "), latex("k^2"), texte(".")],
    },
    // nouvelle — ex. 20 c 1
    {
      enonce: [texte("Si "), latex("Z"), texte(" suit la loi normale centrée réduite et "), latex("P(Z\\leq t)=0{,}7326"), texte(", alors "), latex("t\\approx0{,}62"), texte(".")],
      reponse: true,
      justification: [texte("Dans le corps de la table, la case la plus proche de "), latex("0{,}7326"), texte(" est "), latex("0{,}7324"), texte(" : ligne "), latex("0{,}6"), texte(", colonne "), latex("0{,}02"), texte(".")],
    },
    // nouvelle — ex. 31 a
    {
      enonce: [texte("Les notes d'un concours suivent "), latex("\\mathcal{N}(72\\,;15)"), texte(". Pour que "), latex("20\\,\\%"), texte(" des candidats dépassent une note "), latex("a"), texte(", il faut "), latex("P(X\\leq a)=0{,}8"), texte(", puis "), latex("a=72+15z"), texte(" avec "), latex("\\Phi(z)\\approx0{,}8"), texte(".")],
      reponse: true,
      justification: [texte("« 20 % au-dessus » donne "), latex("P(X\\leq a)=0{,}80"), texte(" ; la table donne "), latex("z\\approx0{,}84"), texte(", d'où "), latex("a\\approx84{,}6"), texte(".")],
    },
  ],
  suitLoiNormale: [
    // 6gen71 loiNormale#31 (réécrite)
    {
      enonce: [texte("Pour s'assurer qu'une distribution statistique suit une loi normale, on vérifie 2 choses : moyenne, mode et médiane approximativement égaux, et environ "), latex("68{,}3\\,\\%"), texte(" ⁄ "), latex("95{,}4\\,\\%"), texte(" ⁄ "), latex("99{,}7\\,\\%"), texte(" des données dans "), latex("[\\mu-\\sigma\\,;\\mu+\\sigma]"), texte(", "), latex("[\\mu-2\\sigma\\,;\\mu+2\\sigma]"), texte(", "), latex("[\\mu-3\\sigma\\,;\\mu+3\\sigma]"), texte(" — mais ces vérifications ne DÉMONTRENT pas la normalité.")],
      reponse: true,
      justification: [texte("Ce sont les vérifications pratiques du cours ; elles suffisent en pratique pour accepter le modèle normal, sans le démontrer.")],
    },
    // 6gen71 loiNormale#32 (réécrite)
    {
      enonce: [texte("Si la moyenne, le mode et la médiane d'une série statistique coïncident, alors on a DÉMONTRÉ que cette distribution suit exactement une loi normale.")],
      reponse: false,
      justification: [texte("C'est un critère pratique, jamais une preuve — et il est incomplet : il faut aussi vérifier les pourcentages "), latex("68{,}3\\,\\%"), texte(" ⁄ "), latex("95{,}4\\,\\%"), texte(" ⁄ "), latex("99{,}7\\,\\%"), texte(".")],
    },
    // nouvelle — synthèse 10
    {
      enonce: [texte("Une série statistique dont la moyenne vaut 50,0, la médiane 50 et le mode 50 remplit la première condition pour être modélisée par une loi normale.")],
      reponse: true,
      justification: [texte("Moyenne, médiane et mode approximativement égaux : c'est la première vérification du cours.")],
    },
    // nouvelle — synthèse 10
    {
      enonce: [texte("Une série dont la moyenne vaut 12, la médiane 8 et le mode 5 est bien modélisée par une loi normale.")],
      reponse: false,
      justification: [texte("Les trois valeurs sont très différentes : la distribution est dissymétrique, le modèle normal ne convient pas.")],
    },
    // nouvelle — exploration 4
    {
      enonce: [texte("Dans une série de masses de sachets de sucre, "), latex("65{,}7\\,\\%"), texte(" des sachets sont dans "), latex("[\\overline{x}-s\\,;\\overline{x}+s]"), texte(" : c'est proche des "), latex("68{,}3\\,\\%"), texte(" attendus pour une loi normale.")],
      reponse: true,
      justification: [texte("Les pourcentages observés ne sont jamais exactement ceux du modèle ; un écart de quelques pour cent est normal.")],
    },
    // nouvelle — synthèse 10
    {
      enonce: [texte("Si exactement "), latex("68{,}3\\,\\%"), texte(" des données d'une série sont dans "), latex("[\\overline{x}-s\\,;\\overline{x}+s]"), texte(", la série suit forcément une loi normale.")],
      reponse: false,
      justification: [texte("Ce pourcentage seul ne suffit pas : il faut aussi les deux autres pourcentages et moyenne ≈ mode ≈ médiane — et même alors, ce n'est pas une preuve.")],
    },
    // nouvelle — synthèse 10
    {
      enonce: [texte("Pour tester les pourcentages, on calcule la moyenne et l'écart-type de la série, puis on compte les données de chacun des trois intervalles autour de la moyenne.")],
      reponse: true,
      justification: [texte("On compare ensuite les proportions comptées à "), latex("68{,}3\\,\\%"), texte(", "), latex("95{,}4\\,\\%"), texte(" et "), latex("99{,}7\\,\\%"), texte(".")],
    },
    // nouvelle — synthèse 10
    {
      enonce: [texte("Pour qu'une série suive une loi normale, il faut que toutes ses données soient comprises dans "), latex("[\\overline{x}-s\\,;\\overline{x}+s]"), texte(".")],
      reponse: false,
      justification: [texte("Seulement environ "), latex("68{,}3\\,\\%"), texte(" des données y sont ; il en reste environ "), latex("31{,}7\\,\\%"), texte(" en dehors.")],
    },
    // nouvelle — exploration 4
    {
      enonce: [texte("Un histogramme en forme de cloche, à peu près symétrique, est un premier indice qu'une loi normale peut convenir.")],
      reponse: true,
      justification: [texte("La courbe de Gauss est une cloche symétrique ; l'histogramme d'une série « normale » en a l'allure.")],
    },
    // nouvelle — synthèse 10
    {
      enonce: [texte("Une série dont presque toutes les données sont au-dessus de la moyenne peut être modélisée par une loi normale.")],
      reponse: false,
      justification: [texte("Une loi normale est symétrique : environ la moitié des valeurs sont de chaque côté de la moyenne.")],
    },
  ],
  approximationNormale: [
    // 6gen71 extensionsBinomialeNormaleBayes#20
    {
      enonce: [texte("Avec les conditions retenues dans ce cours, une loi binomiale "), latex("\\mathcal{B}(n\\,;p)"), texte(" s'approche par une loi normale lorsque "), latex("n>30"), texte(" et "), latex("0{,}3<p<0{,}7"), texte(", avec "), latex("\\mu=np"), texte(" et "), latex("\\sigma=\\sqrt{np(1-p)}"), texte(".")],
      reponse: true,
      justification: [texte("Ce sont les 2 conditions du cours (des conventions), et la loi normale associée a la même espérance et le même écart-type que la binomiale.")],
    },
    // 6gen71 extensionsBinomialeNormaleBayes#21
    {
      enonce: [texte("Pour "), latex("n=100"), texte(" et "), latex("p=0{,}5"), texte(", les 2 conditions sont réunies et la loi normale associée a pour paramètres "), latex("\\mu=100\\times0{,}5=50"), texte(" et "), latex("\\sigma=\\sqrt{100\\times0{,}5\\times0{,}5}=\\sqrt{25}=5"), texte(".")],
      reponse: true,
      justification: [latex("n=100>30"), texte(" et "), latex("p=0{,}5\\in\\;]0{,}3\\,;0{,}7[\\;"), texte(" : les 2 conditions sont vérifiées, puis application directe des formules.")],
    },
    // 6gen71 extensionsBinomialeNormaleBayes#22
    {
      enonce: [texte("Pour "), latex("n=100"), texte(" et "), latex("p=0{,}5"), texte(", l'écart-type de la loi normale associée vaut "), latex("\\sigma=n\\times p\\times(1-p)=25"), texte(".")],
      reponse: false,
      justification: [latex("25"), texte(" est la VARIANCE "), latex("np(1-p)"), texte(" ; l'écart-type en est la racine carrée : "), latex("\\sigma=\\sqrt{25}=5"), texte(". Avec "), latex("\\sigma=25"), texte(", l'intervalle "), latex("[\\mu-2\\sigma;\\mu+2\\sigma]=[0\\,;100]"), texte(" couvrirait tout le support, un signal d'alerte immédiat.")],
    },
    // 6gen71 extensionsBinomialeNormaleBayes#25
    {
      enonce: [texte("Avec les conditions retenues dans ce cours, l'approximation par une loi normale est permise pour "), latex("n=25"), texte(" et "), latex("p=0{,}5"), texte(", puisque "), latex("p=0{,}5"), texte(" est au centre de "), latex("]0{,}3\\,;0{,}7["), texte(".")],
      reponse: false,
      justification: [texte("La condition "), latex("n>30"), texte(" n'est pas vérifiée : les 2 conditions doivent être réunies en même temps.")],
    },
    // 6gen71 extensionsBinomialeNormaleBayes#23 (réécrite)
    {
      enonce: [texte("Pour approcher "), latex("P(X\\leq55)"), texte(" quand "), latex("X\\sim\\mathcal{B}(100\\,;0{,}5)"), texte(" ("), latex("\\mu=50"), texte(", "), latex("\\sigma=5"), texte("), on standardise la borne : "), latex("z=\\dfrac{55-50}{5}=1"), texte(", puis on lit "), latex("\\Phi(1)\\approx0{,}8413"), texte(".")],
      reponse: true,
      justification: [texte("On remplace "), latex("X"), texte(" par la variable normale "), latex("Y"), texte(" de mêmes paramètres : "), latex("P(X\\leq55)\\approx P(Y\\leq55)=\\Phi(1)"), texte(".")],
    },
    // nouvelle — ex. 21
    {
      enonce: [texte("Pour "), latex("n=50"), texte(" et "), latex("p=0{,}4"), texte(", on peut approcher la loi binomiale par la loi normale de paramètres "), latex("\\mu=20"), texte(" et "), latex("\\sigma=\\sqrt{12}\\approx3{,}46"), texte(".")],
      reponse: true,
      justification: [latex("n=50>30"), texte(" et "), latex("0{,}3<0{,}4<0{,}7"), texte(" ; "), latex("\\mu=50\\times0{,}4=20"), texte(", "), latex("\\sigma=\\sqrt{50\\times0{,}4\\times0{,}6}=\\sqrt{12}"), texte(".")],
    },
    // nouvelle — synthèse 11
    {
      enonce: [texte("Pour "), latex("n=30"), texte(" et "), latex("p=0{,}5"), texte(", les conditions du cours permettent d'approcher la loi binomiale par une loi normale.")],
      reponse: false,
      justification: [texte("La condition est "), latex("n>30"), texte(" (inégalité stricte) : "), latex("n=30"), texte(" ne convient pas.")],
    },
    // nouvelle — synthèse 11
    {
      enonce: [texte("Pour "), latex("n=200"), texte(" et "), latex("p=0{,}1"), texte(", les conditions du cours permettent d'approcher la loi binomiale par une loi normale.")],
      reponse: false,
      justification: [latex("p=0{,}1"), texte(" n'est pas entre "), latex("0{,}3"), texte(" et "), latex("0{,}7"), texte(" : la condition sur "), latex("p"), texte(" n'est pas remplie.")],
    },
    // nouvelle — synthèse 11
    {
      enonce: [texte("Les conditions "), latex("n>30"), texte(" et "), latex("0{,}3<p<0{,}7"), texte(" sont une convention : d'autres livres en utilisent d'autres.")],
      reponse: true,
      justification: [texte("Ce sont des conditions pratiques qui garantissent une approximation assez bonne, pas un théorème.")],
    },
    // nouvelle — synthèse 11
    {
      enonce: [texte("On approche une loi binomiale par une loi normale surtout parce que le calcul des "), latex("C_n^k"), texte(" devient fastidieux quand "), latex("n"), texte(" est grand.")],
      reponse: true,
      justification: [texte("C'est la raison donnée par le cours : pour "), latex("n"), texte(" grand, la loi normale évite de longues sommes de termes.")],
    },
    // nouvelle — synthèse 11
    {
      enonce: [texte("Pour approcher "), latex("\\mathcal{B}(n\\,;p)"), texte(" par une loi normale, on prend "), latex("\\mu=np"), texte(" et "), latex("\\sigma=np(1-p)"), texte(".")],
      reponse: false,
      justification: [latex("np(1-p)"), texte(" est la variance ; l'écart-type est sa racine carrée : "), latex("\\sigma=\\sqrt{np(1-p)}"), texte(".")],
    },
    // nouvelle — synthèse 11
    {
      enonce: [texte("Pour "), latex("n=100"), texte(" et "), latex("p=0{,}5"), texte(", la loi normale qui approche la loi binomiale a sa cloche centrée en 50.")],
      reponse: true,
      justification: [texte("Elle a la même espérance que la loi binomiale : "), latex("\\mu=np=50"), texte(".")],
    },
    // nouvelle — synthèse 11
    {
      enonce: [texte("Une fois les conditions remplies, la loi normale donne exactement les mêmes probabilités que la loi binomiale.")],
      reponse: false,
      justification: [texte("Elle en donne des valeurs approchées : le résultat est proche, pas égal.")],
    },
  ],
  loiPoisson: [
    // 6gen71 loiPoisson#0
    {
      enonce: [texte("La loi de Poisson de paramètre "), latex("\\lambda"), texte(" donne "), latex("P(X=k)=e^{-\\lambda}\\times\\dfrac{\\lambda^k}{k!}"), texte(" pour tout entier "), latex("k\\geq0"), texte(".")],
      reponse: true,
      justification: [texte("C'est la définition même de la loi de Poisson.")],
    },
    // 6gen71 loiPoisson#1
    {
      enonce: [texte("La loi de Poisson de paramètre "), latex("\\lambda"), texte(" donne plutôt "), latex("P(X=k)=\\lambda^k\\times\\dfrac{k!}{e^{-\\lambda}}"), texte(", en multipliant par "), latex("k!"), texte(" au lieu de diviser.")],
      reponse: false,
      justification: [texte("La formule correcte divise par "), latex("k!"), texte(" ("), latex("P(X=k)=e^{-\\lambda}\\lambda^k/k!"), texte("), jamais ne multiplie par "), latex("k!"), texte(".")],
    },
    // 6gen71 loiPoisson#4
    {
      enonce: [texte("Pour approximer une loi binomiale "), latex("\\mathcal{B}(n\\,;p)"), texte(" par une loi de Poisson, 3 conditions doivent être réunies : "), latex("n\\geq30"), texte(", "), latex("p\\leq0{,}1"), texte(" et "), latex("n\\times p\\leq15"), texte(".")],
      reponse: true,
      justification: [texte("Ce sont les 3 conditions usuelles qui justifient l'approximation binomiale→Poisson, avec "), latex("\\lambda=n\\times p"), texte(".")],
    },
    // 6gen71 loiPoisson#5
    {
      enonce: [texte("Pour approximer une loi binomiale "), latex("\\mathcal{B}(n\\,;p)"), texte(" par une loi de Poisson, il suffit d'une seule condition, "), latex("n\\times p\\leq15"), texte(", les 2 autres ("), latex("n\\geq30"), texte(" et "), latex("p\\leq0{,}1"), texte(") étant facultatives.")],
      reponse: false,
      justification: [texte("Les 3 conditions doivent être réunies SIMULTANÉMENT — un "), latex("n\\times p"), texte(" faible avec un "), latex("n"), texte(" petit (ex. "), latex("n=20"), texte(") ne garantit pas la qualité de l'approximation, même si "), latex("n\\times p\\leq15"), texte(".")],
    },
    // 6gen71 loiPoisson#6
    {
      enonce: [texte("Pour "), latex("n=50"), texte(" et "), latex("p=0{,}08"), texte(", les 3 conditions d'approximation sont réunies ("), latex("n=50\\geq30"), texte(" ; "), latex("p=0{,}08\\leq0{,}1"), texte(" ; "), latex("np=4\\leq15"), texte("), et le paramètre de la loi de Poisson associée vaut "), latex("\\lambda=n\\times p=4"), texte(".")],
      reponse: true,
      justification: [texte("Les 3 conditions sont vérifiées une à une, puis "), latex("\\lambda=np=50\\times0{,}08=4"), texte(".")],
    },
    // 6gen71 loiPoisson#7
    {
      enonce: [texte("Pour "), latex("n=20"), texte(" et "), latex("p=0{,}05"), texte(", les 3 conditions d'approximation sont réunies, car "), latex("np=1\\leq15"), texte(" est largement respecté.")],
      reponse: false,
      justification: [texte("La condition "), latex("n\\geq30"), texte(" échoue ("), latex("n=20<30"), texte("), même si "), latex("np=1"), texte(" est très inférieur à "), latex("15"), texte(" — les 3 conditions doivent TOUTES être vérifiées, pas seulement la 3ᵉ.")],
    },
    // 6gen71 loiPoisson#8
    {
      enonce: [texte("Pour une loi de Poisson de paramètre "), latex("\\lambda=4"), texte(", "), latex("P(X=0)=e^{-4}\\approx0{,}018316"), texte(".")],
      reponse: true,
      justification: [texte("Application directe de la formule pour "), latex("k=0"), texte(" : "), latex("e^{-4}\\times\\dfrac{4^0}{0!}=e^{-4}"), texte(".")],
    },
    // 6gen71 loiPoisson#9
    {
      enonce: [texte("Pour une loi de Poisson de paramètre "), latex("\\lambda=4"), texte(", "), latex("P(X=1)=e^{-4}\\times4\\approx0{,}073263"), texte(", soit exactement 4 fois "), latex("P(X=0)"), texte(".")],
      reponse: true,
      justification: [texte("Le rapport "), latex("P(X=1)/P(X=0)=\\lambda/1=4"), texte(" — c'est exactement la relation itérative utilisée pour le calcul stable ("), latex("\\text{terme}_1=\\text{terme}_0\\times\\lambda/1"), texte(").")],
    },
    // 6gen71 loiPoisson#11
    {
      enonce: [texte("Pour une loi de Poisson de paramètre "), latex("\\lambda=4"), texte(", "), latex("P(X\\leq1)=P(X=0)+P(X=1)\\approx0{,}018316+0{,}073263\\approx0{,}091578"), texte(".")],
      reponse: true,
      justification: [texte("Somme directe des 2 premiers termes.")],
    },
    // 6gen71 loiPoisson#12
    {
      enonce: [texte("Pour une loi de Poisson de paramètre "), latex("\\lambda=4"), texte(", "), latex("P(X\\geq2)"), texte(" peut se calculer par complément : "), latex("P(X\\geq2)=1-P(X\\leq1)\\approx1-0{,}091578=0{,}908422"), texte(".")],
      reponse: true,
      justification: [texte("« Au moins 2 » est exactement le complément de « au plus 1 ».")],
    },
    // 6gen71 loiPoisson#15
    {
      enonce: [texte("Un péage voit passer en moyenne 5 voitures par minute. Pour une durée de 15 minutes, le paramètre "), latex("\\lambda"), texte(" de la loi de Poisson correspondante vaut "), latex("\\lambda=5\\times15=75"), texte(" (ajustement MULTIPLICATIF pour un contexte temporel).")],
      reponse: true,
      justification: [texte("Le taux de base (par minute) doit être multiplié par la durée demandée (en minutes) pour obtenir "), latex("\\lambda"), texte(" sur cette durée.")],
    },
    // 6gen71 loiPoisson#16
    {
      enonce: [texte("Pour un péage où passent en moyenne 5 voitures par minute, le paramètre "), latex("\\lambda"), texte(" pour une durée de 15 minutes resterait égal à "), latex("5"), texte(", le taux de base ne devant jamais être ajusté à l'échelle de la question posée.")],
      reponse: false,
      justification: [texte("Faux — "), latex("\\lambda"), texte(" doit TOUJOURS être ajusté à l'échelle demandée (ici, multiplié par 15 minutes), jamais recopié tel quel comme taux de base : "), latex("\\lambda=75"), texte(", pas "), latex("5"), texte(".")],
    },
    // 6gen71 loiPoisson#17
    {
      enonce: [texte("Un taux de 3 pièces défectueuses pour 1000 pièces produites, appliqué à un lot cible de 500 pièces, donne un paramètre "), latex("\\lambda=3\\times\\dfrac{500}{1000}=1{,}5"), texte(" (ajustement PROPORTIONNEL pour un contexte « effectif »).")],
      reponse: true,
      justification: [texte("Le facteur d'échelle est le rapport entre l'effectif cible et l'effectif de référence ("), latex("500/1000=0{,}5"), texte("), multiplié par le taux de base.")],
    },
    // 6gen71 loiPoisson#18
    {
      enonce: [texte("Pour un taux de 3 pièces défectueuses pour 1000 pièces produites, appliqué à un lot cible de 500 pièces, le paramètre "), latex("\\lambda"), texte(" resterait égal à "), latex("3"), texte(", sans ajustement proportionnel à la taille du lot.")],
      reponse: false,
      justification: [texte("Faux — il faut ajuster proportionnellement à la taille du lot cible par rapport à l'effectif de référence ("), latex("\\lambda=3\\times0{,}5=1{,}5"), texte("), jamais recopier le taux de base tel quel.")],
    },
    // 6gen71 loiPoisson#19
    {
      enonce: [texte("Pour une loi de Poisson de paramètre "), latex("\\lambda"), texte(", l'espérance et la variance sont TOUTES LES DEUX égales à "), latex("\\lambda"), texte(" : "), latex("E(X)=V(X)=\\lambda"), texte(".")],
      reponse: true,
      justification: [texte("C'est une propriété caractéristique de la loi de Poisson — contrairement à la plupart des lois, son espérance et sa variance coïncident exactement.")],
    },
    // 6gen71 loiPoisson#24
    {
      enonce: [texte("Pour une loi de Poisson de paramètre "), latex("\\lambda=4"), texte(", l'écart-type vaut "), latex("\\sigma(X)=\\sqrt{V(X)}=\\sqrt{4}=2"), texte(".")],
      reponse: true,
      justification: [texte("Puisque "), latex("V(X)=\\lambda=4"), texte(" pour une loi de Poisson, "), latex("\\sigma(X)=\\sqrt{\\lambda}=2"), texte(".")],
    },
    // 6gen71 loiPoisson#25
    {
      enonce: [texte("Pour une loi de Poisson de paramètre "), latex("\\lambda=4"), texte(", l'écart-type vaut aussi "), latex("\\lambda=4"), texte(", puisque "), latex("E(X)=V(X)=\\lambda"), texte(".")],
      reponse: false,
      justification: [texte("Seules l'espérance et la VARIANCE valent "), latex("\\lambda=4"), texte(" ; l'écart-type reste la racine carrée de la variance : "), latex("\\sigma(X)=\\sqrt{\\lambda}=2"), texte(", jamais "), latex("\\lambda"), texte(" lui-même.")],
    },
    // 6gen71 loiPoisson#26
    {
      enonce: [texte("Pour toute loi de Poisson, "), latex("P(X=0)=e^{-\\lambda}"), texte(" (car "), latex("\\lambda^0=1"), texte(" et "), latex("0!=1"), texte("), donc "), latex("P(X\\geq1)=1-e^{-\\lambda}"), texte(".")],
      reponse: true,
      justification: [texte("Le terme "), latex("k=0"), texte(" se réduit à "), latex("e^{-\\lambda}"), texte(", et « au moins 1 » est exactement le complément de « aucun ».")],
    },
    // 6gen71 loiPoisson#27
    {
      enonce: [texte("Pour "), latex("\\lambda=4"), texte(", "), latex("P(X\\geq1)=1-P(X=1)\\approx1-0{,}073263=0{,}926737"), texte(".")],
      reponse: false,
      justification: [texte("Le contraire de « au moins 1 » est « aucun » ("), latex("X=0"), texte("), jamais « exactement 1 » : "), latex("P(X\\geq1)=1-e^{-4}\\approx1-0{,}018316=0{,}981684"), texte(".")],
    },
    // 6gen71 loiPoisson#29
    {
      enonce: [texte("Pour approximer "), latex("\\mathcal{B}(n\\,;p)"), texte(" par une loi de Poisson, le paramètre vaut "), latex("\\lambda=\\dfrac{n}{p}"), texte(" — pour "), latex("n=50"), texte(" et "), latex("p=0{,}08"), texte(", "), latex("\\dfrac{50}{0{,}08}=625"), texte(".")],
      reponse: false,
      justification: [texte("Le paramètre est "), latex("\\lambda=n\\times p=50\\times0{,}08=4"), texte(", l'espérance de la binomiale de départ. Un "), latex("\\lambda=625"), texte(" annoncerait 625 succès moyens sur 50 épreuves seulement, ce qui est absurde.")],
    },
    // 6gen71 loiPoisson#30
    {
      enonce: [texte("Un péage voit passer en moyenne 5 voitures par minute ; sur une durée de 30 secondes, "), latex("\\lambda"), texte(" reste égal à 5, un paramètre de Poisson devant toujours être entier.")],
      reponse: false,
      justification: [texte("Double erreur : "), latex("\\lambda"), texte(" doit être ajusté à l'échelle demandée ("), latex("\\lambda=5\\times0{,}5=2{,}5"), texte(" pour une demi-minute), et rien n'oblige "), latex("\\lambda"), texte(" à être entier — c'est un nombre MOYEN d'événements, parfaitement décimal.")],
    },
    // 6gen71 loiPoisson#31
    {
      enonce: [texte("Un taux de 3 pièces défectueuses pour 1000 pièces produites, appliqué à un lot de 2000 pièces, donne "), latex("\\lambda=3\\times\\dfrac{2000}{1000}=6"), texte(".")],
      reponse: true,
      justification: [texte("Le facteur d'échelle est le rapport des effectifs ("), latex("2000/1000=2"), texte("), multiplié par le taux de base — un lot 2 fois plus grand attend en moyenne 2 fois plus de défauts.")],
    },
    // 6gen71 loiPoisson#32
    {
      enonce: [texte("Pour un taux de 3 pièces défectueuses pour 1000 pièces produites, appliqué à un lot de 2000 pièces, "), latex("\\lambda=\\dfrac{3}{2}=1{,}5"), texte(", en divisant le taux de base par le facteur d'échelle.")],
      reponse: false,
      justification: [texte("On MULTIPLIE par le facteur d'échelle ("), latex("\\lambda=3\\times2=6"), texte("), jamais on ne divise : diviser reviendrait à annoncer MOINS de défauts sur un lot 2 fois PLUS grand.")],
    },
    // 6gen71 loiPoisson#33
    {
      enonce: [texte("La loi de Poisson suppose que les événements comptés dépendent les uns des autres.")],
      reponse: false,
      justification: [texte("C'est l'inverse : elle compte des événements indépendants, qui arrivent à un taux moyen constant sur un intervalle de temps ou un effectif (pas forcément rares : 75 voitures en 15 minutes).")],
    },
    // 6gen71 loiPoisson#34
    {
      enonce: [texte("Pour un péage où passent en moyenne 5 voitures par minute, observé sur 15 minutes ("), latex("\\lambda=75"), texte("), la variance vaut "), latex("V(X)=\\sqrt{75}\\approx8{,}66"), texte(".")],
      reponse: false,
      justification: [latex("V(X)=\\lambda=75"), texte(" ; c'est l'ÉCART-TYPE qui vaut "), latex("\\sqrt{75}\\approx8{,}66"), texte(" — la propriété caractéristique de la loi de Poisson porte sur la variance, jamais sur l'écart-type.")],
    },
    // nouvelle — ex. 34 a
    {
      enonce: [texte("Un standard téléphonique reçoit en moyenne 0,7 appel par minute. La probabilité de ne recevoir aucun appel pendant une minute vaut "), latex("e^{-0{,}7}\\approx0{,}4966"), texte(".")],
      reponse: true,
      justification: [latex("X"), texte(" suit une loi de Poisson de paramètre "), latex("\\lambda=0{,}7"), texte(" et "), latex("P(X=0)=e^{-\\lambda}"), texte(".")],
    },
    // nouvelle — ex. 34 b
    {
      enonce: [texte("Un standard téléphonique reçoit en moyenne 0,7 appel par minute. Pour un quart d'heure, le paramètre de la loi de Poisson reste "), latex("\\lambda=0{,}7"), texte(".")],
      reponse: false,
      justification: [texte("On adapte le taux à la durée : "), latex("\\lambda=0{,}7\\times15=10{,}5"), texte(".")],
    },
    // nouvelle — ex. 38
    {
      enonce: [texte("On injecte à un animal 1 cm³ d'un liquide qui contient en moyenne 1 virus par cm³. La probabilité qu'il ne reçoive aucun virus vaut "), latex("e^{-1}\\approx0{,}37"), texte(".")],
      reponse: true,
      justification: [texte("Le nombre de virus suit une loi de Poisson de paramètre "), latex("\\lambda=1"), texte(" : "), latex("P(X=0)=e^{-1}"), texte(".")],
    },
  ],

};
