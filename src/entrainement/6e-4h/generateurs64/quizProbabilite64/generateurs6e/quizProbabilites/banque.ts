// Banque du quiz 64gen67 (6e (4h), « Probabilité », chantier GÉNÉRATEURS B du 14/12/2026) — remplace la banque de 6gen69.
/**
 * Banque vrai ⁄ faux du quiz 64gen67 « Probabilité — vrai ou faux » (6e (4h)). Mécanique copiée de 6gen69 ; sa banque
 * (4 thèmes, un par générateur 6h) est TRIÉE et RÉÉCRITE en 8 thèmes, un par point du cours 4h, dans l'ordre de la
 * synthèse du manuel : expérience aléatoire et événements ; opérations, incompatibles, indépendants ; fréquence et
 * probabilité (a posteriori ⁄ a priori) ; propriétés ; équiprobabilité ; arbre pondéré ; diagramme de Venn et tableau à
 * double entrée ; probabilité conditionnelle.
 *
 * Reprises de 6gen69 (source annotée « 6gen69 thème#n » sur chaque affirmation reprise), réécrites sans « Bayes »,
 * « loi des probabilités totales », « inclusion-exclusion », « partition ». RETIRÉES : dérangements et lettres ⁄ enveloppes
 * (4!, D(4) : dénombrement, absent du manuel 4h), formule de Bayes écrite comme théorème, partition de l'univers,
 * vestiaire (énumération de permutations), bourse (doublon des épreuves répétées), « 4 bleues sans remise » gardée. Les
 * affirmations NOUVELLES viennent du manuel 4h (synthèses 1–10, ex. 2, 3, 4, 5, 6, 10, 12, 13, 14, 16, 21, 24, 25, 28,
 * 31, 32, 34) ; chacune est recalculée par `scripts/verif-6e4h/ch5-B-collecteur.ts`.
 *
 * Règle `.claude/rules/quiz-generators.md` : une VÉRIFICATION RAPIDE (lecture d'une propriété, petit calcul de tête ou
 * produit de deux ou trois facteurs simples), jamais un calcul à plusieurs étapes.
 *
 * Écriture : chaînes `RichText` (`$…$` = KaTeX) converties en fragments texte ⁄ LaTeX par `vf` (même contrat
 * `QuestionVraiFaux` que 6gen69) ; virgule décimale `{,}` DANS les formules seulement.
 *
 * Imprécision du manuel à ne pas recopier (synthèse 4) : « A impossible ⇔ P(A) = 0 » n'est vrai que pour Ω fini — ici
 * toujours « Ω fini » ou le sens ⇒.
 */
import type { FragmentConsigne, QuestionVraiFaux, VarianteQuizProbabilites } from "../../core6e/quizProbabilites.types";

function fragments(riche: string): FragmentConsigne[] {
  const out: FragmentConsigne[] = [];
  riche.split(/\$([^$]+)\$/g).forEach((v, i) => {
    if (v !== "") out.push(i % 2 === 1 ? { type: "latex", valeur: v } : { type: "texte", valeur: v });
  });
  return out;
}

function vf(reponse: boolean, enonce: string, justification: string): QuestionVraiFaux {
  return { enonce: fragments(enonce), reponse, justification: fragments(justification) };
}

const V = true;
const F = false;
const R = String.raw;

/** Groupe de 40 personnes (6gen69) : n(A) = 18, n(B) = 15, n(A ∩ B) = 6. */
const G40 = R`Dans un groupe de 40 personnes, avec $n(A)=18$, $n(B)=15$ et $n(A\cap B)=6$`;
/** École de musique (6gen69) : 60 inscrits, 38 filles, un seul instrument (guitare ou piano), guitare 28 dont 15 garçons. */
const MUSIQUE = "Une école de musique compte 60 inscrits, dont 38 filles ; chaque élève suit un seul instrument, la guitare ou le piano, et la guitare compte 28 élèves, dont 15 garçons.";
/** Test médical (6gen69) : P(malade) = 0,1 ; P(T⁺|malade) = 0,9 ; P(T⁺|non malade) = 0,2. */
const TEST = R`Pour un test médical, $P(\text{malade})=0{,}1$, $P(T^+|\text{malade})=0{,}9$ et $P(T^+|\text{non malade})=0{,}2$.`;
/** Urne (6gen69) : 5 rouges et 3 bleues. */
const URNE = "Une urne contient 5 boules rouges et 3 boules bleues.";

export const BANQUE_QUIZ_PROBABILITE_64: Record<VarianteQuizProbabilites, QuestionVraiFaux[]> = {
  // ==========================================================================
  // 1. Expérience aléatoire, catégorie d'épreuves Ω, événements (synthèse 1 ; ex. 2, 3, 5).
  // ==========================================================================
  experienceAleatoire: [
    vf(V, "Lancer un dé et noter le résultat est une expérience aléatoire : on connaît tous les résultats possibles, mais on ne peut pas prévoir celui qui sortira.", "C'est la définition : les résultats possibles sont connus, le résultat d'une épreuve ne l'est pas d'avance."),
    vf(F, "Une expérience dont on peut prévoir le résultat avec certitude est une expérience aléatoire.", "Une expérience aléatoire a un résultat qu'on ne peut pas prévoir. Si le résultat est connu d'avance, l'expérience n'est pas aléatoire."),
    vf(V, R`Pour un dé à 6 faces, la catégorie d'épreuves (on dit aussi l'univers) est $\Omega=\{1\,;2\,;3\,;4\,;5\,;6\}$.`, "Ω est l'ensemble de tous les résultats possibles de l'expérience."),
    vf(F, "On lance une pièce trois fois de suite et on note la suite des piles et des faces : Ω compte 6 résultats.", R`Chaque lancer double le nombre de suites : $2\times2\times2=8$ résultats (PPP, PPF, PFP, PFF, FPP, FPF, FFP, FFF).`),
    vf(V, "On lance deux dés de couleurs différentes et on note le couple obtenu : Ω compte 36 couples.", R`6 résultats pour le premier dé et 6 pour le second : $6\times6=36$ couples.`),
    vf(F, "Un événement élémentaire peut contenir deux résultats de Ω.", "Un événement élémentaire contient un seul résultat de Ω. Avec deux résultats, c'est un événement, mais pas un événement élémentaire."),
    vf(V, R`Pour un dé à 6 faces, « obtenir 7 » est un événement impossible : c'est l'ensemble vide $\varnothing$.`, "Aucun résultat de Ω ne réalise cet événement."),
    vf(V, "Pour un dé à 6 faces, « obtenir un nombre inférieur à 10 » est un événement certain : c'est Ω tout entier.", "Tous les résultats de Ω réalisent cet événement."),
    vf(F, "Pour un dé à 6 faces, l'événement contraire de « obtenir 6 » est « obtenir 1 ».", R`Le contraire de « obtenir 6 » contient tous les autres résultats : $\{1\,;2\,;3\,;4\,;5\}$.`),
    vf(V, "Une urne contient 100 jetons numérotés de 1 à 100. L'événement « le numéro est divisible par 9 » compte 11 résultats.", "Ce sont 9, 18, 27, 36, 45, 54, 63, 72, 81, 90 et 99 : 11 numéros."),
    vf(F, "Une urne contient 100 jetons numérotés de 1 à 100. L'événement « le numéro est pair » compte 49 résultats.", "Les nombres pairs de 2 à 100 sont 2, 4, …, 100 : il y en a 50."),
    vf(V, R`On lance un dé à 12 faces numérotées de 1 à 12. L'événement « obtenir un multiple de 4 » est $\{4\,;8\,;12\}$.`, "Les multiples de 4 entre 1 et 12 sont 4, 8 et 12."),
    vf(F, "On tire une carte d'un jeu de 32 cartes. L'événement « obtenir un cœur » compte 13 résultats.", "Un jeu de 32 cartes a 4 couleurs de 8 cartes : il y a 8 cœurs. Il y en a 13 dans un jeu de 52 cartes."),
  ],

  // ==========================================================================
  // 2. Opérations sur les événements ; incompatibles ; indépendants (synthèse 2 ; ex. 11, 12 c, 20 c).
  // ==========================================================================
  operations: [
    vf(V, R`L'événement « A et B » se note $A\cap B$ : il se réalise quand A et B se réalisent tous les deux.`, R`C'est l'intersection : les résultats communs à A et à B.`),
    vf(F, "L'événement « A ou B » se réalise seulement quand un seul des deux événements se réalise.", R`« A ou B » ($A\cup B$) se réalise quand au moins un des deux se réalise, et donc aussi quand les deux se réalisent.`),
    vf(V, R`On lance un dé. A = « obtenir un nombre pair » et B = « obtenir au moins 5 ». Alors $A\cap B=\{6\}$.`, R`$A=\{2\,;4\,;6\}$ et $B=\{5\,;6\}$ : seul 6 est dans les deux.`),
    vf(F, R`On lance un dé. A = « obtenir un nombre pair » et B = « obtenir au moins 5 ». Alors $A\cup B=\{2\,;4\,;6\}$.`, R`$A\cup B$ contient aussi 5 : $A\cup B=\{2\,;4\,;5\,;6\}$.`),
    vf(V, R`Deux événements incompatibles ne peuvent pas se réaliser en même temps : $A\cap B=\varnothing$.`, "C'est la définition de deux événements incompatibles."),
    vf(V, "Un événement et son contraire sont toujours incompatibles.", R`Un résultat ne peut pas être à la fois dans A et hors de A : $A\cap\overline{A}=\varnothing$.`),
    vf(F, "Deux événements incompatibles sont toujours contraires l'un de l'autre.", "Avec un dé, « obtenir 1 » et « obtenir 2 » sont incompatibles, mais pas contraires : on peut obtenir 5, qui ne réalise aucun des deux."),
    // 6gen69 probabilitesEnsembles#13
    vf(F, "Deux événements incompatibles, de probabilités non nulles toutes les deux, peuvent être indépendants.", R`S'ils sont incompatibles, $P(A\cap B)=0$, alors que $P(A)\times P(B)>0$ : l'égalité de l'indépendance n'est jamais vraie dans ce cas.`),
    // 6gen69 independanceBayes#10
    vf(V, R`Si $P(A)=0{,}4$, $P(B)=0{,}5$ et $P(A\cap B)=0{,}2$, alors A et B sont indépendants.`, R`$P(A)\times P(B)=0{,}4\times0{,}5=0{,}2=P(A\cap B)$ : c'est la condition d'indépendance.`),
    // 6gen69 independanceBayes#12
    vf(F, R`Si $P(A)=0{,}4$, $P(B)=0{,}5$ et $P(A\cap B)=0{,}3$, alors A et B sont indépendants.`, R`$P(A)\times P(B)=0{,}2$, qui n'est pas égal à $P(A\cap B)=0{,}3$ : A et B ne sont pas indépendants.`),
    // 6gen69 probabilitesEnsembles#31
    vf(V, "On lance deux dés. Les événements « le premier dé donne 4 » et « le second dé donne un nombre pair » sont indépendants.", R`$P=\dfrac{1}{6}$ et $P=\dfrac{1}{2}$ ; l'intersection compte 3 couples sur 36 : $\dfrac{3}{36}=\dfrac{1}{12}=\dfrac{1}{6}\times\dfrac{1}{2}$.`),
    // 6gen69 probabilitesEnsembles#32
    vf(F, "On lance deux dés. Les événements « la somme vaut 7 » et « le premier dé donne 4 » ne sont pas indépendants, puisqu'ils peuvent se réaliser ensemble.", R`Pouvoir se réaliser ensemble n'empêche pas d'être indépendants. Ici $\dfrac{1}{6}\times\dfrac{1}{6}=\dfrac{1}{36}$, la probabilité du seul couple $(4\,;3)$ : ils sont indépendants.`),
    // 6gen69 probabilitesEnsembles#15
    vf(V, R`On tire une carte d'un jeu de 52 cartes. « Tirer un cœur » et « tirer une figure » (valet, dame ou roi) sont indépendants.`, R`$\dfrac{13}{52}\times\dfrac{12}{52}=\dfrac{1}{4}\times\dfrac{3}{13}=\dfrac{3}{52}$, et il y a 3 figures de cœur : $P(A\cap B)=\dfrac{3}{52}$.`),
    // 6gen69 independanceBayes#27
    vf(F, R`Si A et B sont indépendants, alors A et $\overline{B}$ ne sont jamais indépendants.`, R`Ils le restent : $P(A\cap\overline{B})=P(A)-P(A)\,P(B)=P(A)\times P(\overline{B})$.`),
  ],

  // ==========================================================================
  // 3. Fréquence et probabilité : a posteriori, a priori (synthèse 3 ; exploration 1 ; ex. 1, 10).
  // ==========================================================================
  frequence: [
    vf(V, "On lance 10 fois une pièce et on obtient 7 piles : la fréquence de pile vaut 0,7.", R`Fréquence = nombre de piles ⁄ nombre de lancers $=\dfrac{7}{10}=0{,}7$.`),
    // 6gen69 probabilitesProblemes#29
    vf(F, "On lance 10 fois une pièce équilibrée et on obtient 7 piles. La probabilité d'obtenir pile avec cette pièce vaut donc 0,7.", "0,7 est la fréquence observée sur 10 lancers, pas la probabilité, qui vaut 0,5. Sur peu de lancers, la fréquence change beaucoup d'une série à l'autre."),
    vf(V, "Quand on répète une expérience un très grand nombre de fois, la fréquence d'un résultat se stabilise autour d'une valeur : on l'appelle la probabilité a posteriori de ce résultat.", "C'est la loi des grands nombres, citée dans l'introduction du chapitre (Bernoulli)."),
    // 6gen69 probabilitesProblemes#30
    vf(F, R`Avec une pièce équilibrée, après 5 piles de suite, la probabilité d'obtenir face au 6e lancer est plus grande que $\dfrac{1}{2}$.`, R`Les lancers sont indépendants : la pièce n'a pas de mémoire, la probabilité reste $\dfrac{1}{2}$.`),
    vf(V, "Une probabilité calculée sans faire l'expérience, à partir de la symétrie d'un dé ou d'une pièce équilibrés, est une probabilité a priori.", "« A priori » veut dire « avant l'expérience ». On l'oppose à la probabilité a posteriori, estimée par une fréquence."),
    vf(F, "Une fréquence peut valoir 1,2 si le résultat est sorti très souvent.", "Une fréquence est un nombre de fois divisé par le nombre total d'essais : elle est toujours comprise entre 0 et 1."),
    vf(V, "Sur 200 lancers d'un dé, la face 6 est sortie 31 fois : sa fréquence vaut 0,155.", R`$\dfrac{31}{200}=0{,}155$.`),
    vf(F, "Si la fréquence d'un résultat vaut 0 après 10 essais, ce résultat est impossible.", "Il n'est peut-être simplement pas encore sorti. Par exemple, le 6 peut ne pas sortir en 10 lancers d'un dé équilibré."),
    vf(V, R`Pour un dé équilibré, la fréquence de la face 6 se rapproche de $\dfrac{1}{6}\approx0{,}167$ quand le nombre de lancers devient très grand.`, R`La fréquence se stabilise autour de la probabilité a priori $\dfrac{1}{6}$.`),
    vf(F, "Deux séries de 20 lancers d'un même dé donnent toujours la même fréquence de 6.", "La fréquence change d'une série à l'autre, surtout quand les séries sont courtes."),
    vf(V, "Pour un dé truqué, on ne peut pas calculer a priori la probabilité de chaque face : on l'estime par la fréquence sur un grand nombre de lancers.", "Sans symétrie, il n'y a pas de calcul a priori : on passe par la probabilité a posteriori."),
    vf(F, "En lançant 100 fois une pièce équilibrée, on obtient forcément exactement 50 piles.", "La fréquence se rapproche de 0,5 sans être forcément égale à 0,5 : 47 ou 53 piles sont tout à fait possibles."),
    vf(V, R`Sur 10 000 lancers de deux dés, on a obtenu 265 doubles six : la fréquence, $0{,}0265$, est proche de la probabilité a priori $\dfrac{1}{36}\approx0{,}028$.`, R`$\dfrac{265}{10\,000}=0{,}0265$ et $\dfrac{1}{36}\approx0{,}0278$ : les deux valeurs sont proches, comme on s'y attend sur beaucoup de lancers.`),
  ],

  // ==========================================================================
  // 4. Propriétés des probabilités (synthèse 4 ; ex. 16, 18, 21, 31).
  // ==========================================================================
  proprietes: [
    vf(V, R`Pour tout événement A, $0\leqslant P(A)\leqslant1$.`, "Une probabilité est toujours comprise entre 0 et 1."),
    vf(F, "Si Ω est fini et que P(A) = 0, alors A est un événement certain.", "C'est l'inverse : quand Ω est fini, P(A) = 0 veut dire que A est impossible. Un événement certain a la probabilité 1."),
    vf(V, R`Pour tout événement A, $P(\overline{A})=1-P(A)$.`, "A et son contraire sont incompatibles et forment Ω : leurs probabilités ont pour somme 1."),
    // 6gen69 probabilitesEnsembles#0
    vf(V, R`${G40}, on a $P(A\cup B)=\dfrac{27}{40}$.`, R`$P(A\cup B)=P(A)+P(B)-P(A\cap B)=\dfrac{18}{40}+\dfrac{15}{40}-\dfrac{6}{40}=\dfrac{27}{40}$.`),
    // 6gen69 probabilitesEnsembles#1
    vf(F, R`${G40}, on a $P(A\cup B)=P(A)+P(B)=\dfrac{33}{40}$.`, R`Additionner sans retirer $P(A\cap B)$ compte deux fois les 6 personnes qui sont dans A et dans B : $P(A\cup B)=\dfrac{27}{40}$.`),
    vf(V, R`Si A et B sont incompatibles, $P(A\cup B)=P(A)+P(B)$.`, R`Dans ce cas $P(A\cap B)=0$ : c'est la loi de la somme.`),
    vf(F, R`Si A et B sont indépendants, $P(A\cup B)=P(A)+P(B)$.`, R`L'indépendance donne $P(A\cap B)=P(A)\times P(B)$, qu'il faut encore retirer. Avec $P(A)=0{,}4$ et $P(B)=0{,}5$ : $P(A\cup B)=0{,}7$, pas $0{,}9$.`),
    // 6gen69 independanceBayes#28
    vf(V, R`Si $P(A)=0{,}4$ et $P(B)=0{,}5$ avec A et B indépendants, alors $P(A\cup B)=0{,}7$.`, R`$P(A\cap B)=0{,}4\times0{,}5=0{,}2$, puis $P(A\cup B)=0{,}4+0{,}5-0{,}2=0{,}7$.`),
    vf(F, "La somme des probabilités des événements élémentaires peut dépasser 1 quand le dé est truqué.", "Même pour un dé truqué, les probabilités des six faces ont pour somme 1 : P(Ω) = 1."),
    vf(V, R`Un dé est truqué : $P(1)=\dfrac{1}{3}$ et les cinq autres faces sont équiprobables. Alors $P(2)=\dfrac{2}{15}$.`, R`Les cinq autres faces se partagent $1-\dfrac{1}{3}=\dfrac{2}{3}$ : $\dfrac{2}{3}\div5=\dfrac{2}{15}$.`),
    // 6gen69 tiragesArbres#31
    vf(F, R`Un dé est truqué : $P(6)=\dfrac{1}{2}$ et les cinq autres faces sont équiprobables. Chacune de ces cinq faces a donc la probabilité $\dfrac{1}{6}$.`, R`La somme doit valoir 1 : $\dfrac{1}{2}+5p=1$ donne $p=\dfrac{1}{10}$.`),
    // 6gen69 tiragesArbres#33
    vf(V, R`Sur un dé où chaque face paire est deux fois plus probable que chaque face impaire, $P(\text{nombre pair})=\dfrac{2}{3}$.`, R`Avec q pour une face impaire et 2q pour une face paire : $3q+6q=1$, donc $q=\dfrac{1}{9}$ et $P(\text{pair})=3\times\dfrac{2}{9}=\dfrac{2}{3}$.`),
    // 6gen69 probabilitesProblemes#4
    vf(F, R`Un tireur touche la cible avec la probabilité $0{,}3$ à chaque tir, indépendamment des autres. Sur 5 tirs, $P(\text{au moins un succès})=5\times0{,}3=1{,}5$.`, R`Une probabilité ne dépasse jamais 1. On passe par le contraire « aucun succès » : $1-0{,}7^5$.`),
    vf(V, R`Trois détecteurs indépendants déclenchent chacun l'alarme à temps avec la probabilité $0{,}8$. La probabilité qu'aucun ne la déclenche à temps vaut $0{,}008$.`, R`$0{,}2\times0{,}2\times0{,}2=0{,}008$ (loi du produit pour des événements indépendants).`),
    vf(F, R`A et B sont indépendants, $P(A)=\dfrac{1}{2}$ et $P(A\cup B)=\dfrac{2}{3}$. Alors $P(B)=\dfrac{1}{6}$.`, R`$\dfrac{2}{3}=\dfrac{1}{2}+P(B)-\dfrac{1}{2}P(B)$ donne $\dfrac{1}{2}P(B)=\dfrac{1}{6}$, donc $P(B)=\dfrac{1}{3}$.`),
  ],

  // ==========================================================================
  // 5. Équiprobabilité ; cas favorables ⁄ cas possibles ; contre-exemples (synthèse 5 ; ex. 2, 4, 5, 20, 24).
  // ==========================================================================
  equiprobabilite: [
    vf(V, R`Quand les n résultats de Ω sont équiprobables, chacun a la probabilité $\dfrac{1}{n}$.`, R`Ils ont la même probabilité et leur somme vaut 1 : chacun vaut $\dfrac{1}{n}$.`),
    vf(V, R`En cas d'équiprobabilité, $P(A)=\dfrac{\text{nombre de cas favorables}}{\text{nombre de cas possibles}}$.`, "C'est la formule du cours, valable seulement quand les résultats sont équiprobables."),
    // 6gen69 probabilitesEnsembles#30
    vf(F, "Avec deux dés, P(somme = 2) = P(somme = 7), puisque tous les résultats sont équiprobables.", R`Ce sont les 36 couples qui sont équiprobables, pas les sommes : $P(\text{somme}=2)=\dfrac{1}{36}$ et $P(\text{somme}=7)=\dfrac{6}{36}$.`),
    // 6gen69 probabilitesEnsembles#29
    vf(V, R`Avec deux dés, $P(\text{somme}=5)=\dfrac{1}{9}$.`, R`4 couples sur 36 : $(1\,;4)$, $(2\,;3)$, $(3\,;2)$, $(4\,;1)$, et $\dfrac{4}{36}=\dfrac{1}{9}$.`),
    // 6gen69 probabilitesEnsembles#18
    vf(F, R`Avec deux dés, $P(\text{somme}=7)=\dfrac{3}{36}$, car seules les paires 1 et 6, 2 et 5, 3 et 4 donnent 7.`, R`Les couples sont ordonnés : $(1\,;6)$ et $(6\,;1)$ sont deux résultats différents. Il y a 6 couples : $\dfrac{6}{36}$.`),
    // 6gen69 probabilitesProblemes#11
    vf(F, "Avec deux dés, une somme de 9 et une somme de 10 sont aussi probables l'une que l'autre, puisque 9 = 3 + 6 = 4 + 5 et 10 = 4 + 6 = 5 + 5.", R`La somme 9 a 4 couples, $(3\,;6)$, $(6\,;3)$, $(4\,;5)$, $(5\,;4)$, la somme 10 seulement 3 : $(5\,;5)$ ne compte qu'une fois.`),
    vf(V, R`On tire un carton parmi six cartons C, H, A, N, C, E et on note la lettre. Les lettres ne sont pas équiprobables : $P(\text{C})=\dfrac{2}{6}$.`, R`Deux cartons portent C : $P(\text{C})=\dfrac{2}{6}=\dfrac{1}{3}$, alors que $P(\text{H})=\dfrac{1}{6}$.`),
    vf(F, "On choisit une personne au hasard parmi 3 Belges et 5 Italiens et on note sa nationalité. Les deux nationalités sont équiprobables.", R`$P(\text{belge})=\dfrac{3}{8}$ et $P(\text{italienne})=\dfrac{5}{8}$ : elles ne sont pas égales.`),
    vf(V, R`On lance un dé équilibré à 12 faces numérotées de 1 à 12. $P(\text{multiple de }4)=\dfrac{1}{4}$.`, R`3 cas favorables (4, 8, 12) sur 12 : $\dfrac{3}{12}=\dfrac{1}{4}$.`),
    vf(F, R`On tire un jeton parmi 100 jetons numérotés de 1 à 100. $P(\text{divisible par }9)=\dfrac{9}{100}$.`, R`Il y a 11 multiples de 9 entre 1 et 100 (9, 18, …, 99) : $\dfrac{11}{100}$.`),
    vf(V, R`On lance deux dés équilibrés. $P(\text{somme}=9)=\dfrac{1}{9}$.`, R`4 couples sur 36 : $\dfrac{4}{36}=\dfrac{1}{9}$.`),
    vf(F, R`On lance deux fois un dé équilibré à 4 faces. $P(\text{somme}\leqslant4)=\dfrac{1}{2}$.`, R`16 couples ; 6 ont une somme au plus 4 : $(1\,;1)$, $(1\,;2)$, $(2\,;1)$, $(1\,;3)$, $(2\,;2)$, $(3\,;1)$. $P=\dfrac{6}{16}=\dfrac{3}{8}$.`),
    vf(V, R`On tire une carte d'un jeu de 52 cartes. $P(\text{dame})=\dfrac{1}{13}$.`, R`4 dames sur 52 cartes : $\dfrac{4}{52}=\dfrac{1}{13}$.`),
    vf(F, "Pour une famille de deux enfants, les compositions « deux garçons », « un garçon et une fille », « deux filles » sont équiprobables.", R`Les quatre issues GG, GF, FG, FF sont équiprobables ; « un garçon et une fille » en regroupe deux : $\dfrac{1}{2}$, contre $\dfrac{1}{4}$ pour les deux autres.`),
  ],

  // ==========================================================================
  // 6. Arbre pondéré (synthèse 6 ; ex. 6, 13, 32, 35).
  // ==========================================================================
  arbre: [
    // 6gen69 tiragesArbres#12 (retourné)
    vf(V, "Sur un arbre pondéré, la probabilité d'un chemin est le produit des probabilités de ses branches.", "On multiplie le long d'un chemin ; on additionne les chemins qui réalisent un même événement."),
    // 6gen69 tiragesArbres#12
    vf(F, "Sur un arbre pondéré, la probabilité d'un chemin s'obtient en additionnant les probabilités de ses branches.", "C'est l'inverse : on multiplie le long d'un chemin, et on additionne les probabilités de plusieurs chemins."),
    // 6gen69 tiragesArbres#25
    vf(V, "Sur un arbre pondéré, les probabilités des branches qui partent d'un même nœud ont pour somme 1.", R`Ces branches décrivent tous les résultats possibles de l'épreuve suivante, par exemple $\dfrac{4}{7}+\dfrac{3}{7}=1$.`),
    // 6gen69 tiragesArbres#26
    vf(F, R`Un arbre de 3 épreuves successives, à 2 issues chacune, compte $2\times3=6$ chemins.`, R`Le nombre de chemins se multiplie à chaque étage : $2\times2\times2=8$ chemins.`),
    // 6gen69 tiragesArbres#0
    vf(V, R`${URNE} On tire deux boules l'une après l'autre, avec remise. $P(\text{deux rouges})=\dfrac{25}{64}$.`, R`Avec remise, l'urne ne change pas : $\dfrac{5}{8}\times\dfrac{5}{8}=\dfrac{25}{64}$.`),
    // 6gen69 tiragesArbres#1
    vf(F, R`${URNE} On tire deux boules l'une après l'autre, sans remise. $P(\text{deux rouges})=\dfrac{25}{64}$, comme avec remise.`, R`Sans remise, il reste 7 boules dont 4 rouges : $\dfrac{5}{8}\times\dfrac{4}{7}=\dfrac{5}{14}$.`),
    // 6gen69 tiragesArbres#3
    vf(V, R`${URNE} On tire deux boules sans remise. Si la première est rouge, la seconde est rouge avec la probabilité $\dfrac{4}{7}$.`, "Une rouge est sortie : il reste 7 boules, dont 4 rouges."),
    // 6gen69 tiragesArbres#7
    vf(V, R`${URNE} On tire deux boules sans remise. $P(\text{exactement une rouge})=\dfrac{15}{28}$.`, R`Deux chemins : $\dfrac{5}{8}\times\dfrac{3}{7}+\dfrac{3}{8}\times\dfrac{5}{7}=\dfrac{30}{56}=\dfrac{15}{28}$.`),
    // 6gen69 tiragesArbres#8
    vf(F, R`${URNE} On tire deux boules avec remise. $P(\text{exactement une rouge})=\dfrac{15}{28}$.`, R`Avec remise : $2\times\dfrac{5}{8}\times\dfrac{3}{8}=\dfrac{30}{64}=\dfrac{15}{32}$.`),
    // 6gen69 probabilitesProblemes#8
    vf(V, R`Un élève va à l'école en bus avec la probabilité $0{,}6$, sinon à vélo. En bus, il est en retard avec la probabilité $0{,}1$ ; à vélo, $0{,}2$. Alors $P(\text{retard})=0{,}14$.`, R`Deux chemins mènent au retard : $0{,}6\times0{,}1+0{,}4\times0{,}2=0{,}06+0{,}08=0{,}14$.`),
    // 6gen69 probabilitesProblemes#9
    vf(F, R`Un élève va à l'école en bus avec la probabilité $0{,}6$, sinon à vélo ; il est en retard avec la probabilité $0{,}1$ en bus et $0{,}2$ à vélo. Alors $P(\text{retard})=0{,}1+0{,}2=0{,}3$.`, R`Chaque branche « retard » doit être multipliée par la probabilité du moyen de transport : $0{,}6\times0{,}1+0{,}4\times0{,}2=0{,}14$.`),
    vf(V, R`Une urne contient 8 boules bleues et 6 rouges. On tire deux boules sans remise. $P(\text{deux couleurs différentes})=\dfrac{48}{91}$.`, R`$\dfrac{8}{14}\times\dfrac{6}{13}+\dfrac{6}{14}\times\dfrac{8}{13}=\dfrac{96}{182}=\dfrac{48}{91}$.`),
    vf(F, R`Une urne contient 6 boules vertes et 4 jaunes. On tire trois boules sans remise. $P(\text{trois boules de même couleur})=0{,}28$.`, R`Sans remise : $\dfrac{6}{10}\times\dfrac{5}{9}\times\dfrac{4}{8}+\dfrac{4}{10}\times\dfrac{3}{9}\times\dfrac{2}{8}=\dfrac{1}{6}+\dfrac{1}{30}=0{,}2$. La valeur $0{,}28$ est celle du tirage avec remise.`),
    // 6gen69 tiragesArbres#24
    vf(F, R`Une urne contient 8 boules dont 3 bleues. On tire 4 boules sans remise. $P(\text{4 bleues})=\left(\dfrac{3}{8}\right)^4$.`, R`Il n'y a que 3 boules bleues : sans remise, on ne peut pas en tirer 4. Cette probabilité vaut 0 ; $\left(\dfrac{3}{8}\right)^4$ correspondrait à un tirage avec remise.`),
    vf(V, R`Une fille naît avec la probabilité $0{,}4865$. Pour une famille de trois enfants, $P(\text{au moins un garçon})=1-0{,}4865^3$.`, R`Le contraire de « au moins un garçon » est « trois filles », un seul chemin de l'arbre : $0{,}4865^3$.`),
  ],

  // ==========================================================================
  // 7. Diagramme de Venn et tableau à double entrée (synthèses 7 et 8 ; ex. 12, 14, 26, 28).
  // ==========================================================================
  vennTableau: [
    // 6gen69 probabilitesEnsembles#2
    vf(V, R`${G40}, on a $P(\overline{A}\cap\overline{B})=\dfrac{13}{40}$ (ni dans A, ni dans B).`, R`$P(\overline{A}\cap\overline{B})=1-P(A\cup B)=1-\dfrac{27}{40}=\dfrac{13}{40}$.`),
    // 6gen69 probabilitesEnsembles#3
    vf(F, R`${G40}, la case « ni A ni B » du tableau à double entrée vaut $1-P(A)-P(B)=\dfrac{7}{40}$.`, R`A et B se chevauchent : il faut $1-P(A\cup B)=\dfrac{13}{40}$.`),
    // 6gen69 probabilitesEnsembles#4
    vf(V, R`${G40}, on a $P(A\cap\overline{B})=\dfrac{12}{40}$.`, R`Dans A mais pas dans B : $18-6=12$ personnes.`),
    // 6gen69 probabilitesEnsembles#5
    vf(F, R`${G40}, $P(\overline{A}\cap B)=P(A\cap\overline{B})$ : ce sont deux écritures du même événement.`, R`Ce sont deux événements différents : $\dfrac{9}{40}$ (dans B seulement) et $\dfrac{12}{40}$ (dans A seulement).`),
    // 6gen69 probabilitesEnsembles#19
    vf(F, R`${G40}, la case « ni A ni B » du tableau à double entrée contient 19 personnes.`, "Les 4 cases valent 6, 12, 9 et 13 (total 40) : la case « ni A ni B » contient 13 personnes."),
    // 6gen69 probabilitesEnsembles#33
    vf(V, R`${G40}, on a $P(\overline{A}\cup\overline{B})=\dfrac{34}{40}$.`, R`« Pas dans A ou pas dans B » est le contraire de « dans A et dans B » : $1-\dfrac{6}{40}=\dfrac{34}{40}$.`),
    // 6gen69 probabilitesEnsembles#34
    vf(F, R`L'événement $\overline{A}\cup\overline{B}$ est le contraire de $A\cup B$.`, R`Le contraire de $A\cup B$ est $\overline{A}\cap\overline{B}$ ; $\overline{A}\cup\overline{B}$ est le contraire de $A\cap B$.`),
    // 6gen69 probabilitesEnsembles#27
    vf(V, `${MUSIQUE} Le piano compte 25 filles.`, R`Le piano compte $60-28=32$ élèves ; il y a $60-38=22$ garçons, dont $22-15=7$ au piano : $32-7=25$ filles.`),
    vf(V, "Un camp de 80 vacanciers : 55 font de la natation, 33 du tennis, dont 16 nageurs. La probabilité qu'un vacancier ne pratique ni l'un ni l'autre vaut 0,1.", R`$55+33-16=72$ pratiquent au moins un sport ; $80-72=8$ aucun : $\dfrac{8}{80}=0{,}1$.`),
    vf(F, "Un camp de 80 vacanciers : 55 font de la natation, 33 du tennis, dont 16 nageurs. Le nombre de vacanciers qui ne pratiquent aucun des deux vaut 80 − 55 − 33 < 0 : les données sont donc fausses.", "Les 16 nageurs qui jouent au tennis sont comptés deux fois dans 55 + 33 : il faut retirer 16. Il reste 8 vacanciers sans sport."),
    vf(V, R`Dans un restaurant, 60 % des menus ont de la viande (V), 30 % de la glace (G) et 20 % n'ont ni l'une ni l'autre. Alors $P(V\cap G)=0{,}1$.`, R`$P(V\cup G)=1-0{,}2=0{,}8$, puis $P(V\cap G)=0{,}6+0{,}3-0{,}8=0{,}1$.`),
    vf(F, R`Dans un restaurant, 60 % des menus ont de la viande (V), 30 % de la glace (G) et 20 % n'ont ni l'une ni l'autre. Alors $P(V\cap\overline{G})=0{,}6$.`, R`Il faut retirer les menus qui ont aussi de la glace : $0{,}6-0{,}1=0{,}5$.`),
    vf(V, "Un bureau de 40 employés : 18 parlent anglais, 22 français, 17 espagnol ; 9 anglais et français, 6 anglais et espagnol, 5 français et espagnol, 2 les trois langues. Un seul employé ne parle aucune des trois.", R`Au moins une langue : $18+22+17-9-6-5+2=39$ ; il en reste $40-39=1$.`),
    vf(F, "Quand on additionne les effectifs de trois ensembles d'un diagramme de Venn, la zone centrale (dans les trois à la fois) n'est comptée qu'une fois.", "Elle est comptée trois fois, une fois dans chaque ensemble ; c'est pour cela qu'on retire les intersections deux à deux, puis qu'on la rajoute une fois."),
    vf(V, "Dans un tableau à double entrée, la somme des totaux des lignes est égale au total général.", "Chaque individu est compté une seule fois, dans une seule case : les totaux des lignes, comme ceux des colonnes, ont pour somme l'effectif total."),
  ],

  // ==========================================================================
  // 8. Probabilité conditionnelle ; indépendance par P(E|F) = P(E) ; arbres conditionnels (synthèses 9 et 10 ;
  //    ex. 20 b, 21, 25, 26, 34).
  // ==========================================================================
  conditionnelle: [
    vf(V, "On note aussi P(A|B) sous la forme « P(A si B) » : c'est la probabilité de A quand on sait que B est réalisé.", R`$P(A|B)=\dfrac{P(A\cap B)}{P(B)}$, avec $P(B)\neq0$.`),
    // 6gen69 probabilitesEnsembles#8
    vf(V, R`${G40}, on a $P(A|B)=\dfrac{6}{15}=0{,}4$.`, R`$P(A|B)=\dfrac{P(A\cap B)}{P(B)}=\dfrac{6}{15}=0{,}4$ : on se limite aux 15 personnes de B.`),
    // 6gen69 probabilitesEnsembles#9
    vf(F, R`${G40}, on a $P(A|B)=P(B|A)$, car $P(A\cap B)$ est le même dans les deux formules.`, R`Le dénominateur change : $P(A|B)=\dfrac{6}{15}$ divise par $P(B)$, $P(B|A)=\dfrac{6}{18}=\dfrac{1}{3}$ divise par $P(A)$.`),
    // 6gen69 probabilitesEnsembles#21
    vf(V, R`${G40}, on a $P(A|\overline{B})=\dfrac{12}{25}$.`, R`On se limite aux 25 personnes hors de B ; 12 d'entre elles sont dans A.`),
    // 6gen69 probabilitesEnsembles#24
    vf(F, R`${G40}, $P(A|B)$ s'obtient en divisant l'effectif de la case « A et B » par le total général : $\dfrac{6}{40}$.`, R`$\dfrac{6}{40}$ est $P(A\cap B)$. Pour $P(A|B)$, on divise par le total de la seule colonne B : $\dfrac{6}{15}$.`),
    // 6gen69 probabilitesEnsembles#25
    vf(V, R`${MUSIQUE} Alors $P(\text{garçon}|\text{guitare})=\dfrac{15}{28}$.`, "On se limite aux 28 élèves de guitare, dont 15 garçons."),
    // 6gen69 probabilitesEnsembles#26
    vf(F, R`${MUSIQUE} Alors $P(\text{guitare}|\text{garçon})=\dfrac{15}{28}$.`, R`On se limite aux $60-38=22$ garçons, dont 15 font de la guitare : $\dfrac{15}{22}$.`),
    // 6gen69 probabilitesEnsembles#28
    vf(F, `${MUSIQUE} « Être une fille » et « faire de la guitare » sont indépendants.`, R`$P(\text{fille}|\text{guitare})=\dfrac{13}{28}<\dfrac{1}{2}$, alors que $P(\text{fille})=\dfrac{38}{60}>\dfrac{1}{2}$ : ces deux probabilités ne sont pas égales.`),
    // 6gen69 independanceBayes#19
    vf(V, R`Quand $P(B)\neq0$, A est indépendant de B si et seulement si $P(A|B)=P(A)$.`, "Savoir que B est réalisé ne change pas la probabilité de A."),
    // 6gen69 independanceBayes#18
    vf(F, R`Quand $P(B)\neq0$, A est indépendant de B si et seulement si $P(A|B)\neq P(A)$.`, "C'est une égalité qu'il faut : une différence montre au contraire que A et B ne sont pas indépendants."),
    // 6gen69 independanceBayes#25
    vf(F, R`L'égalité $P(A\cap B)=P(A)\times P(B|A)$ n'est vraie que si A et B sont indépendants.`, R`Elle vient de la définition $P(B|A)=\dfrac{P(A\cap B)}{P(A)}$ et vaut pour tous les événements (avec $P(A)\neq0$). C'est $P(A\cap B)=P(A)\times P(B)$ qui demande l'indépendance.`),
    // 6gen69 independanceBayes#30 (sans le mot « Bayes »)
    vf(V, R`Sur un arbre « cause, puis effet », $P(\text{cause}_1|\text{effet})$ s'obtient en divisant la probabilité du chemin « cause 1, puis effet » par la somme des probabilités des chemins qui mènent à l'effet.`, R`C'est la définition $P(A|B)=\dfrac{P(A\cap B)}{P(B)}$ lue sur l'arbre : le numérateur est un chemin, le dénominateur la somme des chemins vers l'effet.`),
    // 6gen69 independanceBayes#31
    vf(F, R`Sur un arbre « cause, puis effet », $P(\text{cause}_1|\text{effet})$ se lit directement sur la branche qui va de « cause 1 » vers « effet ».`, R`Cette branche porte $P(\text{effet}|\text{cause}_1)$, l'autre sens. Il faut diviser le chemin par la probabilité de l'effet.`),
    // 6gen69 independanceBayes#2 (sans le mot « Bayes »)
    vf(V, R`${TEST} Alors $P(\text{malade}|T^+)=\dfrac{1}{3}$.`, R`$P(T^+)=0{,}1\times0{,}9+0{,}9\times0{,}2=0{,}27$ et $P(\text{malade}\cap T^+)=0{,}09$ : $\dfrac{0{,}09}{0{,}27}=\dfrac{1}{3}$.`),
    // 6gen69 independanceBayes#1
    vf(F, R`${TEST} Alors $P(\text{malade}|T^+)=P(T^+|\text{malade})=0{,}9$.`, R`Ce sont deux sens différents : $P(T^+|\text{malade})=0{,}9$ est une donnée, $P(\text{malade}|T^+)=\dfrac{1}{3}$ se calcule.`),
    vf(V, R`Des véhicules : 20 % ont des freins défectueux (F) ; parmi eux, 30 % ont aussi un éclairage défectueux (E) ; parmi les autres, 15 %. Alors $P(F|\overline{E})=\dfrac{7}{41}$.`, R`$P(E)=0{,}2\times0{,}3+0{,}8\times0{,}15=0{,}18$, $P(F\cap\overline{E})=0{,}2\times0{,}7=0{,}14$ et $\dfrac{0{,}14}{0{,}82}=\dfrac{7}{41}$.`),
    // 6gen69 independanceBayes#33
    vf(F, R`Sur 200 clients, 120 sont jeunes (dont 90 paient par carte) et 80 sont seniors (dont 40 paient par carte). Alors $P(\text{jeune}|\text{carte})=P(\text{carte}|\text{jeune})=0{,}75$.`, R`130 clients paient par carte, dont 90 jeunes : $P(\text{jeune}|\text{carte})=\dfrac{90}{130}=\dfrac{9}{13}$, alors que $P(\text{carte}|\text{jeune})=\dfrac{90}{120}=0{,}75$.`),
  ],
};
