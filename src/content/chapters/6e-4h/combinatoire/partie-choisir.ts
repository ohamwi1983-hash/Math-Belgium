import type { ChapterSection } from '../../../types'

/**
 * 6e (4h) — Analyse combinatoire, partie « Choisir l'outil » (points 6 et 7).
 * Manuel 4h, synthèse 5 (comment aborder un exercice de dénombrement : schéma de décision, fig. 1 — refait ici en
 * méthode « trois questions » + tableau, lisible à 390 px ; « certains exercices font appel au bon sens »),
 * exploration 5 (ampoules défectueuses) et exercices 4, 12, 13, 14, 16 b (reformulé), 18, 20 à 28 (reformulés).
 * Le point 7 revient aux probabilités (cas favorables ⁄ cas possibles, comptés avec Cₙᵖ, Aₙᵖ, Bₙᵖ ; avec ⁄ sans remise ;
 * « au moins un » par le contraire) SANS nommer de loi de probabilité (le manuel 4h n'en nomme pas). Le chapitre
 * « Probabilité » de 6e (4h) est cité par un lien nommé (posé à la fusion).
 * Imprécisions du manuel traitées : ex. 23 (le nombre de voyelles dépend de « y » : on le dit), ex. 16 a (non repris :
 * « tous les colliers différents » est ambigu), 16 b reformulé avec ses hypothèses écrites.
 * Ateliers : `ordre-repetition-widget` avec l'attribut `sans-gamma` (point 6), `mains-poker-widget` (point 7).
 * Cartes PROVISOIRES : 64gen71, 64gen76, 64gen79 détective (point 6), 64gen77 (point 7).
 * Nombres recalculés : `scratchpad/6e4h/ch6/cours/calculs.py`.
 */

const R = String.raw
const OU = '6e (4h) → « 6. Analyse combinatoire »'

export const sectionsChoisir: ChapterSection[] = [
  {
    id: 'reconnaitre-groupement',
    number: 6,
    title: 'Comment aborder un exercice de dénombrement ?',
    kicker: 'l’ordre compte-t-il ? un élément peut-il revenir ? utilise-t-on tous les éléments ?',
    titreCourt: 'Reconnaître le groupement',
    partie: 'Choisir l’outil',
    essentiel: [
      R`Avant de calculer, lis bien l'énoncé et reconnais le groupement par trois questions, dans cet ordre : l'**ordre** compte-t-il ? Un élément peut-il **revenir** ? Utilise-t-on **tous** les éléments ?`,
      R`Ordre sans importance : une **combinaison**. Ordre important : un **arrangement** ou une **permutation**, simple ou avec répétitions.`,
      R`Certains exercices demandent seulement du **bon sens** : un dessin, des cas séparés, un contraire.`,
    ],
    enTroisPhrases: [
      R`Ce point t'aide à choisir la bonne formule.`,
      R`Pose trois questions : l'ordre compte-t-il ? un élément peut-il revenir ? prend-on tous les éléments ?`,
      R`Si l'ordre ne compte pas, c'est une **combinaison** ; sinon, un arrangement ou une permutation.`,
    ],
    cartes: [
      { question: R`Former une délégation de 3 élèves dans une classe de $n$ élèves : quel groupement ?`, reponse: R`Une combinaison : $C_n^3$.` },
      { question: R`Donner la combinaison d'un coffre-fort à 4 roulettes de 20 lettres : quel groupement ?`, reponse: R`Un arrangement avec répétitions : $B_{20}^4 = 20^4 = 160\,000$.` },
      { question: R`Écrire un mot avec toutes les lettres de VERVIERS : quel groupement ?`, reponse: R`Une permutation avec répétitions : $\dfrac{8!}{2!\,2!\,2!} = 5\,040$.` },
      { question: R`Combien de pièces dans un jeu de dominos (de 0 à 6) ?`, reponse: R`$C_7^2 + 7 = 21 + 7 = 28$ : deux valeurs différentes, ou un double.` },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`Avant de dénombrer, il faut reconnaître le type de groupement. Lis l'énoncé avec attention. Puis pose-toi trois questions, toujours dans le même ordre.`,
      },
      {
        kind: 'methode',
        label: 'Trois questions pour choisir la formule',
        items: [
          R`**L'ordre a-t-il de l'importance ?** Le groupement change-t-il si on échange deux de ses éléments ? Si **non**, chaque groupement est une **combinaison** : $C_n^p = \dfrac{n!}{p!\,(n-p)!}$. Si **oui**, passe à la question 2.`,
          R`**Utilise-t-on plusieurs fois les mêmes éléments ?** Si **oui**, c'est un groupement avec répétitions. Si **non**, un groupement simple. Passe à la question 3.`,
          R`**Utilise-t-on tous les éléments ?** Avec répétitions : oui, une **permutation avec répétitions** $Q_n^{n_1,\ldots,n_p}$ ; non, un **arrangement avec répétitions** $B_n^p = n^p$. Sans répétition : oui, une **permutation simple** $P_n = n!$ ; non, un **arrangement simple** $A_n^p = \dfrac{n!}{(n-p)!}$.`,
        ],
      },
      {
        kind: 'featureTable',
        caption: 'Les cinq groupements du chapitre et leurs formules.',
        headers: ['Groupement', 'Ordre', 'Répétition', 'Tous ?', 'Nombre'],
        rows: [
          ['combinaison simple', 'ne compte pas', 'non', '—', R`$C_n^p = \dfrac{n!}{p!\,(n-p)!}$`],
          ['arrangement simple', 'compte', 'non', 'non', R`$A_n^p = \dfrac{n!}{(n-p)!}$`],
          ['permutation simple', 'compte', 'non', 'oui', R`$P_n = n!$`],
          ['arrangement avec répétitions', 'compte', 'oui', 'non', R`$B_n^p = n^p$`],
          ['permutation avec répétitions', 'compte', 'oui', 'oui', R`$\dfrac{n!}{n_1!\,n_2!\cdots n_p!}$`],
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple — reconnaître douze groupements',
        blocks: [
          { kind: 'para', text: R`Pour chaque situation, le tableau donne le groupement et le nombre de possibilités.` },
          {
            kind: 'featureTable',
            headers: ['Situation', 'Groupement', 'Nombre'],
            rows: [
              ['un nombre de 3 chiffres différents, avec 5 chiffres non nuls donnés', 'arrangement simple', R`$A_5^3 = 60$`],
              ['une main de 8 cartes dans un jeu de 32', 'combinaison', R`$C_{32}^8 = 10\,518\,300$`],
              [R`une délégation de 3 élèves dans une classe de $n$ élèves`, 'combinaison', R`$C_n^3$`],
              ['un mot de 3 lettres', 'arrangement avec répétitions', R`$26^3 = 17\,576$`],
              ['3 questions choisies parmi 10', 'combinaison', R`$C_{10}^3 = 120$`],
              ['un code bancaire de 4 chiffres différents', 'arrangement simple', R`$A_{10}^4 = 5\,040$`],
              ['un coffre-fort à 4 roulettes de 20 lettres', 'arrangement avec répétitions', R`$20^4 = 160\,000$`],
              ['2 boules rouges parmi 5 et 1 noire parmi 3', 'combinaisons', R`$C_5^2 \cdot C_3^1 = 30$`],
              ['un mot avec toutes les lettres de VERVIERS', 'permutation avec répétitions', R`$\dfrac{8!}{2!\,2!\,2!} = 5\,040$`],
              ['2 places pour un spectacle, à donner à 2 personnes parmi 6', 'combinaison', R`$C_6^2 = 15$`],
              ['un nombre avec les 4 chiffres 2, 3, 5 et 8', 'permutation simple', R`$4! = 24$`],
              ['un président, un secrétaire et un trésorier parmi 34', 'arrangement simple', R`$A_{34}^3 = 35\,904$`],
            ],
          },
        ],
      },
      {
        kind: 'exemple',
        badge: 'une équipe de football de onze joueurs',
        formula: R`De combien de façons 11 élèves forment-ils une équipe de football où chacun a un poste précis ? Et s'il y a 14 élèves ? Et avec 14 élèves si on ne donne pas de poste ?`,
        steps: [
          { tag: '11 élèves, 11 postes', text: R`tous les élèves, l'ordre (le poste) compte : $P_{11} = 11! = 39\,916\,800$` },
          { tag: '14 élèves, 11 postes', text: R`une partie, l'ordre compte : $A_{14}^{11} = \dfrac{14!}{3!} = 14\,529\,715\,200$` },
          { tag: '14 élèves, sans poste', text: R`l'ordre ne compte plus : $C_{14}^{11} = 364$` },
        ],
        result: { tag: 'résultat', text: R`$11!$, $A_{14}^{11}$ et $C_{14}^{11} = 364$ : la même équipe, trois questions différentes` },
      },
      {
        kind: 'exemple',
        badge: 'des plaques d’immatriculation',
        formula: R`Combien de plaques peut-on fabriquer avec 2 lettres suivies de 3 chiffres ? Et avec 2 lettres différentes, sans O ni I, suivies de 3 chiffres différents ?`,
        steps: [
          { tag: 'répétitions permises', text: R`$26^2 \cdot 10^3 = 676\,000$` },
          { tag: 'tout différent, sans O ni I', text: R`24 lettres : $A_{24}^2 \cdot A_{10}^3 = 552 \cdot 720 = 397\,440$` },
        ],
        result: { tag: 'résultat', text: R`$676\,000$ plaques, ou $397\,440$ avec les contraintes` },
      },
      {
        kind: 'astuce',
        label: 'Le bon sens avant les formules',
        text: R`Certains exercices n'entrent dans aucune case du tableau. On les résout avec du **bon sens** : un petit dessin, des cas séparés qu'on additionne, ou le contraire. Les dominos ci-dessous en sont un exemple.`,
      },
      {
        kind: 'exemple',
        badge: 'les pièces d’un jeu de dominos',
        formula: R`Chaque domino porte deux nombres de 0 à 6, et chaque pièce du jeu est unique. Le jeu compte 28 pièces. Justifie ce nombre.`,
        steps: [
          { tag: 'deux nombres différents', text: R`le domino 2-5 est le même que 5-2 : l'ordre ne compte pas, $C_7^2 = 21$` },
          { tag: 'les doubles', text: R`0-0, 1-1, …, 6-6 : 7 pièces` },
          { tag: 'cas séparés', text: R`$21 + 7 = 28$` },
        ],
        result: { tag: 'résultat', text: R`le jeu compte bien 28 pièces` },
      },
      {
        kind: 'exemple',
        badge: 'deux dés pareils ou de couleurs différentes',
        formula: R`On lance deux dés à six faces et on note la paire de nombres obtenue. Y a-t-il autant de résultats si les dés sont identiques que s'ils sont **discernables**, par exemple un rouge et un bleu ?`,
        steps: [
          { tag: 'dés discernables', text: R`(rouge 2 ; bleu 5) et (rouge 5 ; bleu 2) sont différents : $6^2 = 36$ résultats` },
          { tag: 'dés identiques', text: R`comme les dominos : $C_6^2 + 6 = 15 + 6 = 21$ résultats` },
        ],
        result: { tag: 'résultat', text: R`non : $36$ résultats avec des dés discernables, $21$ avec des dés identiques` },
      },
      {
        kind: 'exemple',
        badge: 'les pièces du jeu de Triominos',
        formula: R`Une pièce de Triominos est un triangle. Ses trois coins portent un nombre de 0 à 5. Chaque pièce est unique. Si les trois nombres sont différents, on les lit dans le sens des aiguilles d'une montre en croissant à partir du plus petit. Combien de pièces compte le jeu ?`,
        steps: [
          { tag: 'trois nombres pareils', text: R`0-0-0, …, 5-5-5 : 6 pièces` },
          { tag: 'deux nombres pareils', text: R`le nombre doublé (6 choix), puis l'autre (5 choix) : $6 \cdot 5 = 30$` },
          { tag: 'trois nombres différents', text: R`l'ordre est imposé : un seul triangle par groupe, $C_6^3 = 20$` },
          { tag: 'cas séparés', text: R`$6 + 30 + 20 = 56$` },
        ],
        result: { tag: 'résultat', text: R`le jeu compte 56 pièces` },
      },
      {
        kind: 'exemple',
        badge: 'des colliers et des bracelets assortis',
        formula: R`On enfile 6 perles de couleurs différentes en ligne sur un collier. Le collier a un fermoir : on ne le retourne pas. Pour chaque collier, on veut un bracelet assorti, avec les perles dans le même ordre, mais en cercle fermé. Faut-il fabriquer chaque bracelet en 6 exemplaires ?`,
        steps: [
          { tag: 'colliers', text: R`les 6 perles en ligne : $6! = 720$ colliers` },
          { tag: 'bracelets', text: R`sur un cercle, tourner les perles ne change pas le bracelet. Un même bracelet se lit à partir de chacune de ses 6 perles : il va avec 6 colliers.` },
          { tag: 'conclure', text: R`il faut donc 6 exemplaires de chaque bracelet, et $\dfrac{720}{6} = 120$ bracelets différents` },
        ],
        result: { tag: 'résultat', text: R`oui : chaque bracelet est assorti à 6 colliers, il en faut 6 exemplaires` },
      },
      {
        kind: 'atelier',
        tag: 'ordre-repetition-widget',
        label: 'Manipule toi-même : l’ordre et la répétition',
        caption:
          'Choisis n lettres et la longueur p des groupements : tous les groupements s’affichent en tuiles. ' +
          'Quand l’ordre compte, les mots faits des mêmes lettres sont rangés dans un même cadre. Coupe l’ordre : chaque cadre devient une seule tuile, d’où Aₙᵖ = Cₙᵖ × p!. ' +
          'Active la répétition : tu vois Bₙᵖ = nᵖ, et les cadres n’ont plus tous la même taille.',
        attributs: { 'sans-gamma': true },
      },
      {
        kind: 'entrainement',
        title: 'Quelle formule ? Reconnaître le groupement',
        generatorId: '64gen71',
        description: ['Avant de calculer, reconnais le groupement par les trois questions, puis choisis la formule.'],
        chantier: '6e-4h',
        whereLabel: OU,
      },
      {
        kind: 'entrainement',
        title: 'Problèmes de dénombrement',
        generatorId: '64gen76',
        description: ['Mains de poker à 32 cartes, codes avec répétition, sommes de trois dés : des problèmes qui mélangent les outils du chapitre.'],
        chantier: '6e-4h',
        whereLabel: OU,
      },
      {
        kind: 'entrainement',
        title: 'Détective d’erreurs : analyse combinatoire',
        generatorId: '64gen79',
        description: ['Trouve l’erreur dans un dénombrement déjà rédigé, puis corrige-la.'],
        chantier: '6e-4h',
        whereLabel: OU,
      },
    ],
  },

  {
    id: 'probabilites',
    number: 7,
    title: 'Revenir aux probabilités',
    kicker: 'P(A) = cas favorables ÷ cas possibles, comptés avec le même groupement',
    titreCourt: 'Retour aux probabilités',
    partie: 'Choisir l’outil',
    essentiel: [
      R`Quand toutes les issues ont la même chance, $P(A) = \dfrac{\text{nombre de cas favorables}}{\text{nombre de cas possibles}}$. On compte les deux avec le **même** type de groupement.`,
      R`Un tirage simultané ou sans remise se compte avec $C_n^p$ ou $A_n^p$. Un tirage **avec remise** se compte avec $B_n^p = n^p$.`,
      R`« Au moins un » : $P(\text{au moins un}) = 1 - P(\text{aucun})$.`,
    ],
    enTroisPhrases: [
      R`On calcule une probabilité en comptant des cas avec les outils du chapitre.`,
      R`On divise les cas favorables par les cas possibles, comptés de la même façon.`,
      R`Sans remise, on utilise $C_n^p$ ou $A_n^p$ ; avec remise, $n^p$.`,
    ],
    cartes: [
      { question: R`15 ampoules dont 4 défectueuses ; on en prend 3. Probabilité qu'aucune ne soit défectueuse ?`, reponse: R`$\dfrac{C_{11}^3}{C_{15}^3} = \dfrac{165}{455} = \dfrac{33}{91}$.` },
      { question: R`Probabilité de gagner le gros lot du Lotto (6 numéros parmi 45) avec une grille ?`, reponse: R`$\dfrac{1}{C_{45}^6} = \dfrac{1}{8\,145\,060}$.` },
      { question: R`Avec trois dés, combien de résultats donnent la somme 9 ? Et 10 ?`, reponse: R`25 et 27, sur $6^3 = 216$ résultats de même chance.` },
      { question: R`Comment calcule-t-on « au moins une » ?`, reponse: R`$1 - P(\text{aucune})$.` },
    ],
    blocks: [
      {
        kind: 'rappel',
        label: 'Ce que tu sais déjà',
        items: [
          R`Quand toutes les issues d'une expérience aléatoire ont la même chance, elles sont **équiprobables**. Alors $P(A) = \dfrac{\text{nombre de cas favorables}}{\text{nombre de cas possibles}}$ ([[6e-4h/probabilite#equiprobabilite]]).`,
          R`L'événement contraire de $A$ a pour probabilité $1 - P(A)$.`,
        ],
      },
      {
        kind: 'methode',
        label: 'Calculer une probabilité en dénombrant',
        items: [
          R`Décris une issue : un tirage, une main, un code… Reconnais son groupement (point [[#reconnaitre-groupement]]). Compte les **cas possibles**.`,
          R`Compte les **cas favorables** avec le **même** groupement : si les cas possibles sont sans ordre, les favorables aussi.`,
          R`Divise. Pour « au moins un », calcule plutôt $1 - P(\text{aucun})$.`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'ouvrir la porte au hasard',
        formula: R`Le code de l'immeuble du point [[#groupements]] est formé de 3 lettres différentes parmi A, B, C, D, E. Je tape 3 lettres différentes au hasard. Quelle est la probabilité que la porte s'ouvre ? Et pour un code de 4 chiffres différents de 0 à 9, suivis d'une lettre parmi A et B ?`,
        steps: [
          { tag: 'code de 3 lettres', text: R`un seul code est bon parmi $A_5^3 = 60$ : $P = \dfrac{1}{60}$` },
          { tag: 'code de 4 chiffres et 1 lettre', text: R`$A_{10}^4 \cdot 2 = 5\,040 \cdot 2 = 10\,080$ codes : $P = \dfrac{1}{10\,080}$` },
        ],
        result: { tag: 'résultat', text: R`$\dfrac{1}{60}$, puis $\dfrac{1}{10\,080}$` },
      },
      {
        kind: 'exemple',
        badge: 'des ampoules défectueuses',
        formula: R`Une boîte contient 15 ampoules, dont 4 défectueuses. On en prend 3 au hasard. Quelle est la probabilité que les 3 soient défectueuses ? Qu'exactement 2 le soient ? Qu'aucune ne le soit ? Qu'au moins une le soit ?`,
        steps: [
          { tag: 'cas possibles', text: R`3 ampoules parmi 15, sans ordre : $C_{15}^3 = 455$` },
          { tag: '3 défectueuses', text: R`$C_4^3 = 4$, donc $P = \dfrac{4}{455}$` },
          { tag: 'exactement 2', text: R`2 défectueuses parmi 4 **et** 1 bonne parmi 11 : $C_4^2 \cdot C_{11}^1 = 66$, donc $P = \dfrac{66}{455}$` },
          { tag: 'aucune', text: R`3 bonnes parmi 11 : $C_{11}^3 = 165$, donc $P = \dfrac{165}{455} = \dfrac{33}{91}$` },
          { tag: 'au moins une', text: R`le contraire de « aucune » : $1 - \dfrac{33}{91} = \dfrac{58}{91}$` },
        ],
        result: { tag: 'résultat', text: R`$\dfrac{4}{455}$, $\dfrac{66}{455}$, $\dfrac{33}{91}$ et $\dfrac{58}{91}$` },
      },
      {
        kind: 'exemple',
        badge: 'emprunter trois calculatrices',
        formula: R`L'école prête des calculatrices. Par erreur, 4 calculatrices défectueuses sont mélangées à 20 qui marchent. Un élève en emprunte 3. Quelle est la probabilité qu'aucune ne soit défectueuse ?`,
        steps: [
          { tag: 'cas possibles', text: R`$C_{24}^3 = 2\,024$` },
          { tag: 'cas favorables', text: R`3 parmi les 20 qui marchent : $C_{20}^3 = 1\,140$` },
        ],
        result: { tag: 'résultat', text: R`$P = \dfrac{1\,140}{2\,024} = \dfrac{285}{506} \approx 0{,}56$` },
      },
      { kind: 'subheading', text: 'Avec remise ou sans remise' },
      {
        kind: 'para',
        text: R`On tire plusieurs boules d'une urne, l'une après l'autre. **Sans remise**, une boule tirée ne revient pas : elle ne peut plus être tirée. **Avec remise**, on remet chaque boule avant le tirage suivant : la même boule peut sortir plusieurs fois.`,
      },
      {
        kind: 'exemple',
        badge: 'trois boules sans remise, puis avec remise',
        formula: R`Une urne contient 5 boules blanches, 2 rouges et 9 noires, qu'on ne distingue pas au toucher. On tire 3 boules l'une après l'autre. Quelle est la probabilité qu'elles soient de trois couleurs différentes ? De la même couleur ? Même question si on remet chaque boule tirée.`,
        steps: [
          { tag: 'sans remise : cas possibles', text: R`sans ordre : $C_{16}^3 = 560$` },
          { tag: 'trois couleurs', text: R`une blanche, une rouge et une noire : $5 \cdot 2 \cdot 9 = 90$, donc $P = \dfrac{90}{560} = \dfrac{9}{56}$` },
          { tag: 'même couleur', text: R`3 blanches ou 3 noires (seulement 2 rouges) : $C_5^3 + C_9^3 = 10 + 84 = 94$, donc $P = \dfrac{94}{560} = \dfrac{47}{280}$` },
          { tag: 'avec remise : cas possibles', text: R`l'ordre compte et une boule peut revenir : $16^3 = 4\,096$` },
          { tag: 'trois couleurs', text: R`$3! \cdot 5 \cdot 2 \cdot 9 = 540$ (les 3 couleurs dans n'importe quel ordre), donc $P = \dfrac{540}{4\,096} = \dfrac{135}{1\,024}$` },
          { tag: 'même couleur', text: R`$5^3 + 2^3 + 9^3 = 862$, donc $P = \dfrac{862}{4\,096} = \dfrac{431}{2\,048}$` },
        ],
        result: { tag: 'résultat', text: R`sans remise : $\dfrac{9}{56}$ et $\dfrac{47}{280}$ ; avec remise : $\dfrac{135}{1\,024}$ et $\dfrac{431}{2\,048}$` },
      },
      {
        kind: 'piege',
        label: 'Avec remise, pas de combinaison',
        text: R`Avec remise, la même boule peut sortir deux fois. Les cas possibles se comptent alors avec $16^3$, et l'ordre compte. Si tu comptes les cas favorables sans ordre, tu mélanges deux groupements : le résultat est faux. D'où le $3!$ devant $5 \cdot 2 \cdot 9$.`,
      },
      {
        kind: 'exemple',
        badge: 'quatre jetons de lettres posés en ligne',
        formula: R`Un sac contient 26 jetons, un par lettre de l'alphabet. On compte 6 voyelles (a, e, i, o, u, y) et 20 consonnes. On tire 4 jetons l'un après l'autre et on les pose de gauche à droite. Quelle est la probabilité d'obtenir 4 consonnes ? Le mot MARE ?`,
        steps: [
          { tag: 'cas possibles', text: R`l'ordre compte, sans remise : $A_{26}^4 = 358\,800$` },
          { tag: '4 consonnes', text: R`$A_{20}^4 = 116\,280$, donc $P = \dfrac{116\,280}{358\,800} = \dfrac{969}{2\,990} \approx 0{,}32$` },
          { tag: 'le mot MARE', text: R`un seul cas favorable : $P = \dfrac{1}{358\,800}$` },
        ],
        result: { tag: 'résultat', text: R`$\dfrac{969}{2\,990}$ et $\dfrac{1}{358\,800}$` },
      },
      {
        kind: 'attention',
        label: 'Le y est-il une voyelle ?',
        text: R`Le nombre de voyelles change selon qu'on compte le y ou non : 6 ou 5. Le résultat change aussi. Écris toujours ton choix, comme dans l'exemple ci-dessus.`,
      },
      {
        kind: 'exemple',
        badge: 'cinq chansons dans un ordre au hasard',
        formula: R`Un lecteur joue 5 chansons, numérotées de 1 à 5, dans un ordre au hasard. Combien d'ordres possibles ? Quelle est la probabilité de commencer par la chanson 3 ? De commencer par la 2 et de finir par la 4 ?`,
        steps: [
          { tag: 'ordres', text: R`$5! = 120$` },
          { tag: 'commencer par 3', text: R`les 4 autres dans n'importe quel ordre : $\dfrac{4!}{5!} = \dfrac{24}{120} = \dfrac{1}{5}$` },
          { tag: 'commencer par 2, finir par 4', text: R`$\dfrac{3!}{5!} = \dfrac{6}{120} = \dfrac{1}{20}$` },
        ],
        result: { tag: 'résultat', text: R`$120$ ordres ; $\dfrac{1}{5}$ et $\dfrac{1}{20}$` },
      },
      {
        kind: 'exemple',
        badge: 'quatre fiches tirées à l’examen',
        formula: R`Pour un examen oral, le professeur a préparé 60 fiches, chacune sur un sujet différent. Chaque élève en tire 4 au hasard. Un élève n'a étudié que 20 sujets. Quelle est la probabilité qu'il connaisse les quatre fiches ? Aucune ? Exactement trois ?`,
        steps: [
          { tag: 'cas possibles', text: R`$C_{60}^4 = 487\,635$` },
          { tag: 'les quatre', text: R`$C_{20}^4 = 4\,845$, donc $P = \dfrac{4\,845}{487\,635} = \dfrac{17}{1\,711} \approx 0{,}010$` },
          { tag: 'aucune', text: R`4 fiches parmi les 40 non étudiées : $C_{40}^4 = 91\,390$, donc $P = \dfrac{962}{5\,133} \approx 0{,}187$` },
          { tag: 'exactement trois', text: R`3 parmi 20 **et** 1 parmi 40 : $C_{20}^3 \cdot 40 = 45\,600$, donc $P = \dfrac{160}{1\,711} \approx 0{,}094$` },
        ],
        result: { tag: 'résultat', text: R`environ $0{,}010$, $0{,}187$ et $0{,}094$` },
      },
      {
        kind: 'exemple',
        badge: 'gagner au Lotto',
        formula: R`Au Lotto, on coche 6 numéros parmi 45. Au tirage, 6 numéros sortent, puis un numéro complémentaire. Avec une seule grille, quelle est la probabilité de gagner le gros lot (les 6 numéros) ? Le rang 2 (5 des 6 numéros et le complémentaire) ?`,
        steps: [
          { tag: 'cas possibles', text: R`6 numéros parmi 45, sans ordre : $C_{45}^6 = 8\,145\,060$ tirages` },
          { tag: 'gros lot', text: R`un seul tirage gagne : $P = \dfrac{1}{8\,145\,060}$` },
          { tag: 'rang 2', text: R`la grille contient 5 des 6 numéros tirés et le complémentaire : $C_6^5 \cdot 1 = 6$ tirages, donc $P = \dfrac{6}{8\,145\,060} = \dfrac{1}{1\,357\,510}$` },
        ],
        result: { tag: 'résultat', text: R`$\dfrac{1}{8\,145\,060}$ et $\dfrac{1}{1\,357\,510}$` },
      },
      {
        kind: 'exemple',
        badge: 'une machine à sous à trois roues',
        formula: R`Une machine à sous a 3 roues, chacune avec 8 fruits différents. Combien d'affichages sont possibles ? On gagne si les trois roues montrent le même fruit : quelle est la probabilité de gagner en jouant une fois ?`,
        steps: [
          { tag: 'affichages', text: R`chaque roue garde ses 8 choix : $8^3 = 512$` },
          { tag: 'gagner', text: R`8 affichages gagnants (un par fruit) : $P = \dfrac{8}{512} = \dfrac{1}{64}$` },
        ],
        result: { tag: 'résultat', text: R`$512$ affichages ; $P = \dfrac{1}{64}$` },
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple — des mains de poker dans un jeu de 32 cartes',
        blocks: [
          { kind: 'para', text: R`Un joueur de poker reçoit 5 cartes d'un jeu de 32 : 8 hauteurs (du 7 à l'as) dans 4 couleurs. Il y a $C_{32}^5 = 201\,376$ mains. On compte quelques sortes de mains en deux temps : d'abord les cartes de même hauteur, puis les autres.` },
          {
            kind: 'featureTable',
            headers: ['Main', 'Calcul', 'Nombre'],
            rows: [
              ['carré (4 cartes de même hauteur)', R`$8 \cdot C_4^4 \cdot 7 \cdot 4$`, R`$224$`],
              ['brelan (3 de même hauteur, 2 autres de hauteurs différentes)', R`$8 \cdot C_4^3 \cdot C_7^2 \cdot 4^2$`, R`$10\,752$`],
              ['deux paires', R`$C_8^2 \cdot (C_4^2)^2 \cdot 6 \cdot 4$`, R`$24\,192$`],
              ['une seule paire', R`$8 \cdot C_4^2 \cdot C_7^3 \cdot 4^3$`, R`$107\,520$`],
            ],
          },
          { kind: 'para', text: R`Par exemple, pour un carré : 8 choix de hauteur, et les 4 cartes de cette hauteur. Puis une 5e carte : une des 7 autres hauteurs, dans une des 4 couleurs.` },
          { kind: 'para', text: R`La probabilité de recevoir un carré est donc $\dfrac{224}{201\,376} \approx 0{,}001$ : environ une main sur 900.` },
        ],
      },
      {
        kind: 'atelier',
        tag: 'mains-poker-widget',
        label: 'Manipule toi-même : mains de poker',
        caption:
          'Tire une main de 5 cartes dans le jeu de 32 : l’atelier la classe et montre le calcul en deux temps de sa sorte. ' +
          'Simule ensuite 10 000 mains : les fréquences observées se rapprochent des probabilités exactes.',
      },
      {
        kind: 'exemple',
        badge: 'somme 9 ou somme 10 avec trois dés',
        formula: R`Avec trois dés, la somme 9 et la somme 10 s'écrivent chacune de 6 façons comme somme de trois nombres de 1 à 6. Pourtant, la somme 10 sort plus souvent. Pourquoi ?`,
        steps: [
          { tag: 'des issues de même chance', text: R`ce sont les résultats ordonnés (1er dé, 2e dé, 3e dé) : $6^3 = 216$` },
          { tag: 'compter les ordres', text: R`trois nombres différents donnent $3! = 6$ résultats ; deux pareils, 3 ; trois pareils, 1` },
          { tag: 'somme 9', text: R`1+2+6, 1+3+5, 2+3+4 : $3 \cdot 6$ ; 1+4+4, 2+2+5 : $2 \cdot 3$ ; 3+3+3 : 1 ; total 25` },
          { tag: 'somme 10', text: R`1+3+6, 1+4+5, 2+3+5 : $3 \cdot 6$ ; 2+2+6, 2+4+4, 3+3+4 : $3 \cdot 3$ ; total 27` },
        ],
        result: { tag: 'résultat', text: R`$P(9) = \dfrac{25}{216}$ et $P(10) = \dfrac{27}{216}$ : la somme 10 est un peu plus probable` },
      },
      {
        kind: 'historique',
        titre: 'Galilée et les dés de Toscane',
        text: R`Vers 1620, on pose à **Galilée** une question de joueurs de la cour de Toscane. Avec trois dés, 9 et 10 s'écrivent chacun de 6 façons. Pourquoi 10 sort-il plus souvent ? Galilée écrit la liste des 216 résultats ordonnés : 27 donnent 10, et 25 donnent 9. L'écart est petit : seuls des joueurs qui lançaient très souvent les dés pouvaient le remarquer. C'est un des premiers calculs de probabilité par dénombrement.`,
        image: {
          src: '/images/historique/galilee.jpg',
          alt: 'Portrait de Galilée',
          caption: 'Galilée (1564–1642), portrait par Justus Sustermans, 1636.',
        },
      },
      {
        kind: 'application',
        titre: 'Les vraies chances au Lotto',
        text: R`Une grille de Lotto gagne le gros lot avec une probabilité de $\dfrac{1}{8\,145\,060}$. Ce nombre est trop petit pour l'imaginer. Compare : être frappé par la foudre au cours d'une vie arrive à environ une personne sur 15 300. Le gros lot est donc environ 530 fois moins probable. Les loteries partent de ces dénombrements pour fixer les gains de chaque rang.`,
        domaines: ['Jeux', 'Statistique'],
        image: {
          src: '/images/application/lottery-balls.jpg',
          alt: 'Boules numérotées dans un tambour de loterie',
          caption: 'elizaIO, CC BY-SA 2.0, via Wikimedia Commons.',
        },
      },
      {
        kind: 'entrainement',
        title: 'Probabilités par dénombrement',
        generatorId: '64gen77',
        description: ['Compte les cas possibles et les cas favorables avec le bon groupement, avec ou sans remise.'],
        chantier: '6e-4h',
        whereLabel: OU,
      },
    ],
  },
]
