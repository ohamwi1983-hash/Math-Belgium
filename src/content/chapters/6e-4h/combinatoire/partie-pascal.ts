import type { ChapterSection } from '../../../types'

/**
 * 6e (4h) — Analyse combinatoire, partie « Pour aller plus loin » (point 8) : un COMPLÉMENT, comme dans le manuel 4h
 * (« Dans l'histoire des mathématiques », exercices 29 et 30). Triangle de Pascal, Cₙ⁰ = Cₙⁿ = 1, relation de Pascal,
 * symétrie Cₙᵖ = Cₙⁿ⁻ᵖ (démonstrations repliées), coefficients de (a + b)ⁿ comparés aux Cₙᵖ (aucune formule encadrée du
 * développement général), curiosités du triangle (droites par n points, somme 1 + … + 12, poignées de main, équipes de
 * 3), planche de Galton (6 rangées d'écrous, 7 boîtes A à G : 1, 6, 15, 20, 15, 6, 1 chemins sur 64 ; 10 000 billes).
 * Les lignes sont numérotées à partir de 0 : la ligne n donne les coefficients de (a + b)ⁿ.
 * Atelier : `pascal-vivant-widget`. Carte PROVISOIRE : 64gen78. Nombres recalculés : `scratchpad/6e4h/ch6/cours/calculs.py`.
 */

const R = String.raw
const OU = '6e (4h) → « 6. Analyse combinatoire »'

export const sectionsPascal: ChapterSection[] = [
  {
    id: 'triangle-pascal',
    number: 8,
    title: 'Pour aller plus loin : le triangle de Pascal',
    kicker: 'complément — Cₙ⁰ = Cₙⁿ = 1, Cₙᵖ = Cₙ₋₁ᵖ⁻¹ + Cₙ₋₁ᵖ, Cₙᵖ = Cₙⁿ⁻ᵖ, planche de Galton',
    titreCourt: 'Triangle de Pascal',
    partie: 'Pour aller plus loin',
    essentiel: [
      R`Le **triangle de Pascal** range les nombres $C_n^p$. La ligne $n$ commence et finit par 1 ; chaque autre nombre est la somme des deux nombres juste au-dessus.`,
      R`$C_n^0 = C_n^n = 1$, $C_n^p = C_{n-1}^{p-1} + C_{n-1}^p$ (**relation de Pascal**) et $C_n^p = C_n^{n-p}$.`,
      R`La ligne $n$ du triangle donne les coefficients de $(a+b)^n$. Sur une **planche de Galton** à $n$ rangées, elle donne le nombre de chemins vers chaque boîte.`,
    ],
    enTroisPhrases: [
      R`Ce point est un complément : un triangle de nombres plein de surprises.`,
      R`Chaque nombre est la somme des deux nombres juste au-dessus de lui.`,
      R`La ligne $n$ contient les $C_n^p$ : ce sont les coefficients de $(a+b)^n$.`,
    ],
    cartes: [
      { question: R`Écris la ligne 5 du triangle de Pascal.`, reponse: R`$1$, $5$, $10$, $10$, $5$, $1$.` },
      { question: R`Que dit la relation de Pascal ?`, reponse: R`$C_n^p = C_{n-1}^{p-1} + C_{n-1}^p$ : par exemple $C_5^2 = C_4^1 + C_4^2 = 4 + 6 = 10$.` },
      { question: R`Quels sont les coefficients de $(a+b)^4$ ?`, reponse: R`$1$, $4$, $6$, $4$, $1$ : la ligne 4 du triangle.` },
      { question: R`Planche de Galton à 6 rangées : combien de chemins en tout ? Vers la boîte du milieu ?`, reponse: R`$2^6 = 64$ chemins, dont $C_6^3 = 20$ vers la boîte du milieu.` },
    ],
    blocks: [
      {
        kind: 'attention',
        label: 'Un complément',
        text: R`Ce point va plus loin que le reste du chapitre. Il réutilise les combinaisons du point [[#combinaisons]] et montre d'où viennent quelques propriétés. Ton professeur te dira s'il fait partie de la matière.`,
      },
      {
        kind: 'para',
        text: R`Tu sais que $(a+b)^2 = a^2 + 2ab + b^2$ : ses coefficients sont $1$, $2$, $1$. En multipliant encore par $(a+b)$, on trouve $(a+b)^3 = a^3 + 3a^2b + 3ab^2 + b^3$, de coefficients $1$, $3$, $3$, $1$. Puis $(a+b)^4$ a pour coefficients $1$, $4$, $6$, $4$, $1$.`,
      },
      {
        kind: 'definition',
        label: 'Le triangle de Pascal',
        items: [
          R`On écrit ces coefficients ligne par ligne. La ligne $n$ donne les coefficients de $(a+b)^n$, en commençant par la ligne $0$ : $(a+b)^0 = 1$.`,
          R`Chaque ligne commence et finit par $1$. Chaque autre nombre est la **somme** des deux nombres juste au-dessus de lui. Ce tableau s'appelle le **triangle de Pascal**.`,
        ],
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'pascalTriangle',
          rowCount: 8,
          pascalRelation: { row: 5, index: 2 },
          caption: R`Le triangle de Pascal, lignes $0$ à $7$. Le $10$ en couleur, dans la ligne 5, est la somme du $4$ et du $6$ juste au-dessus.`,
        },
      },
      {
        kind: 'exemple',
        badge: 'développer (a + b)⁷ avec le triangle',
        formula: R`On donne $(a+b)^6 = a^6 + 6a^5b$ $+ 15a^4b^2 + 20a^3b^3$ $+ 15a^2b^4 + 6ab^5 + b^6$. Écris le développement de $(a+b)^7$ et compare ses coefficients aux nombres $C_7^p$.`,
        steps: [
          { tag: 'ligne 6', text: R`$1$, $6$, $15$, $20$, $15$, $6$, $1$` },
          { tag: 'ligne 7 : sommes des voisins', text: R`$1$, $1+6 = 7$, $6+15 = 21$, $15+20 = 35$, $35$, $21$, $7$, $1$` },
          { tag: 'développement', text: R`$(a+b)^7 = a^7 + 7a^6b$ $+ 21a^5b^2 + 35a^4b^3$ $+ 35a^3b^4 + 21a^2b^5$ $+ 7ab^6 + b^7$` },
          { tag: 'comparer', text: R`$C_7^0 = 1$, $C_7^1 = 7$, $C_7^2 = 21$, $C_7^3 = 35$, $C_7^4 = 35$, $C_7^5 = 21$, $C_7^6 = 7$, $C_7^7 = 1$` },
        ],
        result: { tag: 'résultat', text: R`les coefficients de $(a+b)^7$ sont exactement les nombres $C_7^p$, pour $p$ de $0$ à $7$` },
      },
      {
        kind: 'intuition',
        label: 'Pourquoi des combinaisons ?',
        text: R`$(a+b)^3 = (a+b)(a+b)(a+b)$. Pour obtenir un terme, on prend $a$ ou $b$ dans chacun des trois facteurs. Le terme $a\,b^2$ vient des choix où $b$ est pris dans **deux** facteurs sur trois. Il y a $C_3^2 = 3$ façons de choisir ces deux facteurs : d'où le coefficient $3$.`,
      },
      { kind: 'subheading', text: 'Trois propriétés des nombres Cₙᵖ' },
      {
        kind: 'definition',
        label: 'Propriétés',
        items: [
          R`$C_n^0 = C_n^n = 1$ : chaque ligne commence et finit par 1.`,
          R`$C_n^p = C_{n-1}^{p-1} + C_{n-1}^p$, pour $1 \leq p \leq n-1$ : c'est la **relation de Pascal**, la règle « somme des deux voisins du dessus ».`,
          R`$C_n^p = C_n^{n-p}$ : chaque ligne se lit de la même façon dans les deux sens.`,
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — Cₙ⁰ = Cₙⁿ = 1',
        blocks: [
          { kind: 'para', text: R`Par la formule : $C_n^0 = \dfrac{n!}{0!\,n!} = 1$ et $C_n^n = \dfrac{n!}{n!\,0!} = 1$, car $0! = 1$.` },
          { kind: 'para', text: R`En comptant : un seul groupe ne contient aucun élément, et un seul les contient tous.` },
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — la relation de Pascal',
        blocks: [
          { kind: 'para', text: R`On écrit les deux nombres de droite avec la formule : $C_{n-1}^{p-1} + C_{n-1}^p$ $= \dfrac{(n-1)!}{(p-1)!\,(n-p)!} + \dfrac{(n-1)!}{p!\,(n-1-p)!}$.` },
          { kind: 'para', text: R`On met au même dénominateur $p!\,(n-p)!$. On multiplie la 1re fraction par $\dfrac{p}{p}$ et la 2e par $\dfrac{n-p}{n-p}$ : $\dfrac{(n-1)! \cdot p}{p!\,(n-p)!} + \dfrac{(n-1)! \cdot (n-p)}{p!\,(n-p)!}$.` },
          { kind: 'para', text: R`On met $(n-1)!$ en évidence : $\dfrac{(n-1)! \cdot (p + n - p)}{p!\,(n-p)!} = \dfrac{(n-1)! \cdot n}{p!\,(n-p)!}$.` },
          { kind: 'para', text: R`Comme $(n-1)! \cdot n = n!$, on obtient $\dfrac{n!}{p!\,(n-p)!} = C_n^p$.` },
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — Cₙᵖ = Cₙⁿ⁻ᵖ',
        blocks: [
          { kind: 'para', text: R`Par la formule : $C_n^{n-p} = \dfrac{n!}{(n-p)!\,\big(n-(n-p)\big)!}$ $= \dfrac{n!}{(n-p)!\,p!}$. C'est $C_n^p$ : les deux factorielles du dénominateur sont juste écrites dans l'autre ordre.` },
          { kind: 'para', text: R`En comptant : choisir les $p$ éléments qu'on garde, c'est choisir les $n-p$ éléments qu'on laisse. Il y a donc autant de façons de faire l'un que l'autre.` },
        ],
      },
      { kind: 'subheading', text: 'Des curiosités dans le triangle' },
      {
        kind: 'exemple',
        badge: 'des droites, des poignées de main et des équipes',
        formula: R`On place $n$ points, jamais trois sur une même droite. Combien de droites passent par deux de ces points, pour 3, 4, 5, 6, 7 et 10 points ? Combien de poignées de main dans un groupe de 8 personnes ? Combien d'équipes de 3 parmi 3, 4, 5 ou 6 personnes ?`,
        steps: [
          { tag: 'droites', text: R`une droite = 2 points, sans ordre : $C_n^2$, soit 3, 6, 10, 15, 21 et 45` },
          { tag: 'poignées de main', text: R`une poignée = 2 personnes, sans ordre : $C_8^2 = 28$` },
          { tag: 'équipes de 3', text: R`$C_n^3$ : 1, 4, 10 et 20` },
          { tag: 'dans le triangle', text: R`les $C_n^2$ sont tous sur la troisième oblique du triangle, les $C_n^3$ sur la quatrième` },
        ],
        result: { tag: 'résultat', text: R`chaque question « choisir 2 » ou « choisir 3 » se lit sur une oblique du triangle` },
      },
      {
        kind: 'astuce',
        label: 'La somme 1 + 2 + … + 12',
        text: R`Sur la troisième oblique, on lit $1$, $3$, $6$, $10$, $15$… Chaque nombre est la somme des entiers qui précèdent : $1 + 2 = 3$, $1 + 2 + 3 = 6$… Par la relation de Pascal, $1 + 2 + \cdots + 12 = C_{13}^2 = 78$. Ce nombre est donc aussi sur l'oblique.`,
      },
      {
        kind: 'atelier',
        tag: 'pascal-vivant-widget',
        label: 'Manipule toi-même : le triangle de Pascal vivant',
        caption:
          'Fais grandir le triangle jusqu’à la ligne 15 et touche une case. Tu vois ses deux voisins du dessus (relation de Pascal), sa case symétrique et la somme de sa ligne. ' +
          'Colorie les nombres impairs : un motif de triangles emboîtés apparaît. Ou affiche le développement de (a + b)ⁿ qui utilise la ligne choisie.',
      },
      {
        kind: 'historique',
        titre: 'Un triangle connu bien avant Pascal',
        text: R`Malgré son nom, ce triangle n'a pas été découvert par **Blaise Pascal**. Vers l'an 1000, le Persan **al-Karaji** s'en sert déjà pour développer les puissances de $(a+b)$. En Chine, **Yang Hui** le décrit en 1261, et **Zhu Shijie** le reproduit en 1303. En Italie, on l'appelle encore « triangle de Tartaglia », du nom d'un mathématicien du XVIᵉ siècle. Pascal écrit son « Traité du triangle arithmétique » en 1654. Il y démontre ses propriétés avec méthode et l'utilise pour les probabilités.`,
        image: {
          src: '/images/historique/yanghui-triangle.gif',
          alt: 'Le triangle arithmétique écrit en chiffres chinois traditionnels',
          caption: 'Le triangle tel que le reproduit Zhu Shijie en 1303 (méthode déjà décrite par Yang Hui en 1261).',
        },
      },
      { kind: 'subheading', text: 'La planche de Galton' },
      {
        kind: 'para',
        text: R`Une **planche de Galton** est une planche lisse, en pente, où des écrous sont plantés en rangées décalées. On y verse des billes par le haut. À chaque écrou, une bille part à gauche ou à droite. Elle finit dans une des boîtes du bas. Notre planche a 6 rangées d'écrous et 7 boîtes, de A à G.`,
      },
      {
        kind: 'exemple',
        badge: 'les chemins vers chaque boîte',
        formula: R`Combien de chemins une bille peut-elle suivre ? Combien mènent à chacune des boîtes A à G ?`,
        steps: [
          { tag: 'tous les chemins', text: R`6 fois, un choix gauche ou droite : $2^6 = 64$ chemins` },
          { tag: 'un chemin = un mot', text: R`un chemin est un mot de 6 lettres G ou D. La boîte d'arrivée dépend seulement du nombre de D.` },
          { tag: 'boîte C', text: R`2 fois à droite sur 6 : on choisit les 2 rangées où la bille va à droite, $C_6^2 = 15$ chemins` },
          { tag: 'toutes les boîtes', text: R`A à G : $C_6^0$ à $C_6^6$, soit $1$, $6$, $15$, $20$, $15$, $6$, $1$ — la ligne 6 du triangle` },
        ],
        result: { tag: 'résultat', text: R`$64$ chemins : $1$, $6$, $15$, $20$, $15$, $6$ et $1$ vers les boîtes A à G` },
        illustration: {
          kind: 'categoricalBarChart',
          bars: [
            { label: 'A', value: 1, valueLabel: '1' },
            { label: 'B', value: 6, valueLabel: '6' },
            { label: 'C', value: 15, valueLabel: '15', tone: 'good' },
            { label: 'D', value: 20, valueLabel: '20' },
            { label: 'E', value: 15, valueLabel: '15' },
            { label: 'F', value: 6, valueLabel: '6' },
            { label: 'G', value: 1, valueLabel: '1' },
          ],
          maxValue: 22,
          xAxisLabel: 'boîte',
          yAxisLabel: 'nombre de chemins',
          caption: R`Les 64 chemins de la planche à 6 rangées, boîte par boîte : la ligne 6 du triangle de Pascal. La boîte C reçoit 15 chemins.`,
        },
      },
      {
        kind: 'exemple',
        badge: 'dix mille billes sur la planche',
        formula: R`On verse $10\,000$ billes. À chaque écrou, une bille a autant de chances d'aller à gauche qu'à droite. Combien de billes environ arrivent dans la boîte C ? Un forain donne-t-il la même valeur à chaque boîte ?`,
        steps: [
          { tag: 'chemins de même chance', text: R`les 64 chemins ont chacun la probabilité $\dfrac{1}{64}$ : $P(C) = \dfrac{15}{64}$` },
          { tag: 'boîte C', text: R`$10\,000 \cdot \dfrac{15}{64} \approx 2\,344$ billes` },
          { tag: 'toutes les boîtes', text: R`environ $156$, $938$, $2\,344$, $3\,125$, $2\,344$, $938$, $156$` },
        ],
        result: { tag: 'résultat', text: R`environ $2\,344$ billes en C ; le forain paie plus cher les boîtes du bord, où les billes arrivent rarement` },
      },
      {
        kind: 'astuce',
        label: 'Une planche à n rangées',
        text: R`Avec 2 rangées, il y a $2^2 = 4$ chemins ; avec 3, $8$ ; avec 4, $16$ ; avec 7, $128$ ; avec $n$ rangées, $2^n$. Ce nombre est aussi la somme de la ligne $n$ du triangle : $1 + 4 + 6 + 4 + 1 = 16$.`,
      },
      {
        kind: 'historique',
        titre: 'Francis Galton et sa planche à billes',
        text: R`Le savant anglais **Francis Galton** (1822–1911) construit cette planche dans les années 1870. Il la décrit dans son livre « Natural Inheritance » (« L'hérédité naturelle »), en 1889. Galton étudie les tailles des parents et des enfants. Sa planche lui sert à montrer pourquoi tant de mesures se rangent en forme de cloche : beaucoup au milieu, peu sur les bords.`,
      },
      {
        kind: 'entrainement',
        title: 'Triangle de Pascal et propriétés',
        generatorId: '64gen78',
        description: ['Complète des lignes du triangle de Pascal et utilise ses propriétés.'],
        chantier: '6e-4h',
        whereLabel: OU,
      },
    ],
  },
]
