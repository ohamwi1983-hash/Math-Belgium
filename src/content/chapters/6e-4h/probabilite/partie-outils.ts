import type { ChapterSection } from '../../../types'

/**
 * 6e (4h) — Probabilité, partie « Outils et conditionnement » (points 6 à 8).
 * Manuel 4h, explorations 4 (boules de couleur et arbre), 5 (lecture préférée : Venn, tableau) et 6 (choix d'une langue :
 * probabilité conditionnelle), synthèses 6 (arbre pondéré : produit sur un chemin, somme des chemins), 7 (diagramme de
 * Venn), 8 (tableau à double entrée, remarque sur les lignes incompatibles), 9 (5.12 probabilité conditionnelle, 5.13
 * indépendants) et 10 (la déterminer : tableau, formule P(B|A) = P(A∩B)⁄P(A), arbres fig. 12–13), exercices 6, 7, 8,
 * 12, 13, 14, 20 b, 24 b, 25, 26, 28, 32, 37 (reformulés, autres nombres quand c'est possible ; 32 garde les vraies
 * fréquences de naissances). Les justifications de la formule par le tableau et par l'arbre (synthèse 10) sont gardées,
 * repliées. Pas de dénombrement, pas de formule nommée pour « remonter » un conditionnement : les chemins s'additionnent
 * sur l'arbre, comme à la synthèse 6. Repris de `6e-6h/probabilites` (inchangé) : arbre sans remise 5 R ⁄ 3 B, contrôle
 * qualité, série ⁄ parallèle, trois langues, image du zoom, ateliers `arbre-tirages-widget`, `fiabilite-montage-widget`,
 * `venn-double-entree-widget`. Cartes : 64gen61 et 64gen64 (point 6), 64gen57 (point 7), 64gen63, 64gen59 et 64gen66
 * détective (point 8). Nombres recalculés : `scratchpad/6e4h/ch5/cours/calculs.py`.
 */

const R = String.raw

export const sectionsOutils: ChapterSection[] = [
  {
    id: 'arbre-pondere',
    number: 6,
    title: 'Comment déterminer une probabilité à l’aide d’un arbre pondéré ?',
    kicker: 'un chemin → on multiplie ; plusieurs chemins → on additionne',
    titreCourt: 'Arbre pondéré',
    partie: 'Outils et conditionnement',
    essentiel: [
      R`Sur un **arbre pondéré**, la probabilité d'un événement élémentaire est le **produit** des probabilités rencontrées sur le chemin qui y mène.`,
      R`La probabilité d'un événement non élémentaire est la **somme** des probabilités des chemins qui le forment. La somme de tous les chemins vaut 1.`,
      R`Avec remise, l'urne ne change pas d'un tirage à l'autre. Sans remise, les branches du second tirage changent.`,
    ],
    enTroisPhrases: [
      R`Un arbre pondéré montre une expérience faite de plusieurs épreuves, une étape après l'autre.`,
      R`Le long d'un chemin, on multiplie ; entre plusieurs chemins, on additionne.`,
      R`Sans remise, les probabilités du second tirage ne sont plus celles du premier.`,
    ],
    cartes: [
      { question: R`Urne de 2 boules bleues et 3 orange, deux tirages avec remise : $P(\text{bleue puis orange})$ ?`, reponse: R`$\dfrac{2}{5} \cdot \dfrac{3}{5} = \dfrac{6}{25}$.` },
      { question: R`Urne de 5 rouges et 3 bleues, deux tirages **sans** remise : $P(RR)$ ?`, reponse: R`$\dfrac{5}{8} \cdot \dfrac{4}{7} = \dfrac{20}{56} = \dfrac{5}{14}$.` },
      { question: R`Que vaut la somme des probabilités de tous les chemins d'un arbre ?`, reponse: R`$1$ : c'est un bon moyen de vérifier ses calculs.` },
      { question: R`Deux composants indépendants marchent avec les probabilités $0{,}9$ et $0{,}8$. Montés en série, l'appareil marche avec quelle probabilité ?`, reponse: R`$0{,}9 \times 0{,}8 = 0{,}72$.` },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`Certaines expériences aléatoires se font en plusieurs épreuves : deux tirages, trois lancers… On les représente souvent par un **arbre pondéré**, qu'on appelle aussi arbre de probabilité.`,
      },
      {
        kind: 'definition',
        label: 'Arbre pondéré',
        items: [
          R`Chaque épreuve forme un niveau de l'arbre. Chaque branche va d'un nœud (un point de l'arbre) au suivant. Elle porte la probabilité de ce passage.`,
          R`Un chemin part du début de l'arbre et va jusqu'au bout. Chaque chemin correspond à un résultat possible de l'expérience.`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'une urne, deux tirages avec remise',
        formula: R`Une urne contient 5 boules identiques au toucher : 2 bleues et 3 orange. On tire une boule, on note sa couleur et on la remet. Puis on tire une seconde boule. Calcule la probabilité de tirer une bleue puis une orange.`,
        steps: [
          { tag: 'l’arbre', text: R`Premier niveau : bleue ($\dfrac{2}{5}$) ou orange ($\dfrac{3}{5}$). Avec remise, le second niveau porte les mêmes probabilités.` },
          { tag: 'les résultats', text: R`Quatre chemins : $BB$, $BO$, $OB$ et $OO$.` },
          { tag: 'le chemin BO', text: R`On multiplie les probabilités rencontrées : $\dfrac{2}{5} \cdot \dfrac{3}{5} = \dfrac{6}{25}$.` },
        ],
        result: { tag: 'résultat', text: R`$P(BO) = \dfrac{6}{25}$` },
        illustration: {
          kind: 'weightedTree',
          firstLevel: [
            { label: 'B', prob: '2⁄5' },
            { label: 'O', prob: '3⁄5' },
          ],
          secondLevel: [
            { fromFirst: 0, label: 'B', prob: '2⁄5', pathProb: '4⁄25' },
            { fromFirst: 0, label: 'O', prob: '3⁄5', pathProb: '6⁄25', highlight: true },
            { fromFirst: 1, label: 'B', prob: '2⁄5', pathProb: '6⁄25' },
            { fromFirst: 1, label: 'O', prob: '3⁄5', pathProb: '9⁄25' },
          ],
          caption: R`Deux tirages avec remise dans une urne de 2 boules bleues ($B$) et 3 orange ($O$). Le chemin $BO$ est mis en évidence.`,
        },
      },
      {
        kind: 'definition',
        label: 'Lire un arbre pondéré',
        items: [
          R`La probabilité d'un événement élémentaire s'obtient en **multipliant** les probabilités rencontrées sur le chemin qui y mène.`,
          R`La probabilité d'un événement non élémentaire s'obtient en **additionnant** les probabilités des événements élémentaires qui le forment, donc de leurs chemins.`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'orange au second tirage',
        formula: R`Même urne, même expérience. Soit $E$ : « obtenir une boule orange au second tirage ». Calcule $P(E)$.`,
        steps: [
          { tag: 'les chemins', text: R`$E = \{BO\,;OO\}$ : deux chemins y mènent.` },
          { tag: 'additionner', text: R`$P(E) = \dfrac{2}{5} \cdot \dfrac{3}{5} + \dfrac{3}{5} \cdot \dfrac{3}{5}$ $= \dfrac{6}{25} + \dfrac{9}{25} = \dfrac{15}{25}$.` },
        ],
        result: { tag: 'résultat', text: R`$P(E) = \dfrac{15}{25} = \dfrac{3}{5}$ : avec remise, le second tirage a les mêmes chances que le premier` },
      },
      {
        kind: 'intuition',
        label: 'Pourquoi multiplier ?',
        text: R`Numérote les 5 boules. Deux tirages avec remise donnent $5 \times 5 = 25$ couples, tous équiprobables. Les couples « bleue puis orange » sont au nombre de $2 \times 3 = 6$. On trouve bien $\dfrac{6}{25}$, qui est le produit $\dfrac{2}{5} \cdot \dfrac{3}{5}$.`,
      },
      {
        kind: 'astuce',
        label: 'Tous les chemins font 1',
        text: R`La somme des probabilités de tous les chemins d'un arbre vaut toujours 1. Ici : $\dfrac{4}{25} + \dfrac{6}{25} + \dfrac{6}{25} + \dfrac{9}{25} = 1$. C'est un bon moyen de repérer une erreur de calcul.`,
      },
      {
        kind: 'piege',
        label: 'Multiplier ou additionner ?',
        text: R`Sur un même chemin, on **multiplie** : jamais d'addition le long des branches. Entre plusieurs chemins qui mènent au même événement, on **additionne**.`,
      },
      { kind: 'subheading', text: 'Avec ou sans remise' },
      {
        kind: 'methode',
        label: 'Avec ou sans remise',
        items: [
          R`Avec remise : l'urne retrouve sa composition de départ. Les tirages sont indépendants, et chaque niveau de l'arbre porte les mêmes probabilités.`,
          R`Sans remise : l'urne perd une boule à chaque tirage. Les branches du second niveau dépendent du premier résultat.`,
        ],
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'weightedTree',
          firstLevel: [
            { label: 'R', prob: '5⁄8' },
            { label: 'B', prob: '3⁄8' },
          ],
          secondLevel: [
            { fromFirst: 0, label: 'R', prob: '4⁄7', pathProb: '20⁄56' },
            { fromFirst: 0, label: 'B', prob: '3⁄7', pathProb: '15⁄56' },
            { fromFirst: 1, label: 'R', prob: '5⁄7', pathProb: '15⁄56' },
            { fromFirst: 1, label: 'B', prob: '2⁄7', pathProb: '6⁄56' },
          ],
          caption: R`Urne de 5 boules rouges et 3 bleues, deux tirages **sans** remise. Après le premier tirage, il ne reste que 7 boules.`,
        },
      },
      {
        kind: 'exemple',
        badge: 'deux rouges, avec ou sans remise',
        formula: R`Une urne contient 5 boules rouges et 3 bleues. On tire deux boules l'une après l'autre. Calcule $P(RR)$ avec remise, puis sans remise. Sans remise, calcule aussi la probabilité d'obtenir exactement une rouge, puis au moins une rouge.`,
        steps: [
          { tag: 'avec remise', text: R`$P(RR) = \dfrac{5}{8} \cdot \dfrac{5}{8} = \dfrac{25}{64}$.` },
          { tag: 'sans remise', text: R`Au second tirage, il reste 7 boules, dont 4 rouges : $P(RR) = \dfrac{5}{8} \cdot \dfrac{4}{7} = \dfrac{20}{56} = \dfrac{5}{14}$.` },
          { tag: 'exactement une', text: R`Deux chemins : $RB$ et $BR$. $\dfrac{15}{56} + \dfrac{15}{56} = \dfrac{30}{56} = \dfrac{15}{28}$.` },
          { tag: 'au moins une', text: R`Le contraire est « deux bleues » : $1 - \dfrac{6}{56} = \dfrac{50}{56} = \dfrac{25}{28}$.` },
        ],
        result: { tag: 'résultat', text: R`$\dfrac{25}{64}$ avec remise, $\dfrac{5}{14}$ sans remise ; puis $\dfrac{15}{28}$ et $\dfrac{25}{28}$` },
      },
      {
        kind: 'piege',
        label: 'Garder la même branche sans remise',
        text: R`Sans remise, garder $\dfrac{5}{8}$ au second tirage est l'erreur la plus fréquente. Après une rouge, il reste 4 rouges sur 7 boules : la branche porte $\dfrac{4}{7}$.`,
      },
      {
        kind: 'exemple',
        badge: 'deux couleurs différentes',
        formula: R`Une urne contient 5 boules bleues et 4 rouges. On tire deux boules sans remise. Calcule la probabilité d'obtenir deux boules de couleurs différentes.`,
        steps: [
          { tag: 'les chemins', text: R`Deux chemins : bleue puis rouge, ou rouge puis bleue.` },
          { tag: 'calcul', text: R`$\dfrac{5}{9} \cdot \dfrac{4}{8} + \dfrac{4}{9} \cdot \dfrac{5}{8} = \dfrac{20}{72} + \dfrac{20}{72} = \dfrac{40}{72}$.` },
        ],
        result: { tag: 'résultat', text: R`$P = \dfrac{40}{72} = \dfrac{5}{9}$` },
      },
      {
        kind: 'exemple',
        badge: 'trois tirages : avec et sans remise',
        formula: R`Une urne contient 7 boules vertes et 3 jaunes. On tire trois boules l'une après l'autre. Calcule la probabilité de tirer trois boules de même couleur, puis deux vertes et une jaune. Fais-le avec remise, puis sans remise.`,
        steps: [
          { tag: 'avec remise', text: R`Même couleur : $VVV$ ou $JJJ$, donc $0{,}7^3 + 0{,}3^3 = 0{,}343 + 0{,}027 = 0{,}37$.` },
          { tag: 'deux vertes, une jaune', text: R`Trois chemins : $VVJ$, $VJV$ et $JVV$. Chacun vaut $0{,}7 \cdot 0{,}7 \cdot 0{,}3 = 0{,}147$, donc $3 \cdot 0{,}147 = 0{,}441$.` },
          { tag: 'sans remise', text: R`Même couleur : $\dfrac{7}{10} \cdot \dfrac{6}{9} \cdot \dfrac{5}{8}$ $ {}+ \dfrac{3}{10} \cdot \dfrac{2}{9} \cdot \dfrac{1}{8}$ $= \dfrac{210}{720} + \dfrac{6}{720}$ $= \dfrac{216}{720} = 0{,}3$.` },
          { tag: 'deux vertes, une jaune', text: R`Chacun des trois chemins vaut $\dfrac{126}{720}$, par exemple $\dfrac{7}{10} \cdot \dfrac{6}{9} \cdot \dfrac{3}{8}$. Total : $\dfrac{378}{720} = 0{,}525$.` },
        ],
        result: { tag: 'résultat', text: R`avec remise : $0{,}37$ et $0{,}441$ ; sans remise : $0{,}3$ et $0{,}525$` },
      },
      {
        kind: 'exemple',
        badge: 'garçons et filles dans une famille de trois enfants',
        formula: R`Les relevés sur plusieurs années montrent que la fréquence des naissances de filles se stabilise à $48{,}65\,\%$. On suppose les naissances indépendantes. Dans une famille de trois enfants, calcule la probabilité d'avoir exactement un garçon, au moins un garçon, au moins un enfant de chaque sexe.`,
        steps: [
          { tag: 'une naissance', text: R`$P(\text{fille}) = 0{,}4865$ et $P(\text{garçon}) = 1 - 0{,}4865 = 0{,}5135$.` },
          { tag: 'exactement un garçon', text: R`Trois chemins : $GFF$, $FGF$, $FFG$. Donc $3 \cdot 0{,}5135 \cdot 0{,}4865^2 \approx 0{,}365$.` },
          { tag: 'au moins un garçon', text: R`Le contraire est « trois filles » : $1 - 0{,}4865^3 \approx 0{,}885$.` },
          { tag: 'de chaque sexe', text: R`Le contraire est « trois filles ou trois garçons » : $1 - 0{,}4865^3 - 0{,}5135^3 \approx 0{,}749$.` },
        ],
        result: { tag: 'résultat', text: R`$\approx 0{,}365$ ; $\approx 0{,}885$ ; $\approx 0{,}749$` },
      },
      {
        kind: 'exemple',
        badge: 'montage en série ou en parallèle',
        formula: R`Un appareil a deux composants qui tombent en panne indépendamment l'un de l'autre. Le premier fonctionne avec la probabilité $0{,}9$, le second avec $0{,}8$. Quelle est la probabilité que l'appareil fonctionne, si les composants sont montés en série ? en parallèle ?`,
        steps: [
          { tag: 'en série', text: R`Le courant traverse les deux composants l'un après l'autre : il faut que les **deux** fonctionnent. $0{,}9 \times 0{,}8 = 0{,}72$.` },
          { tag: 'en parallèle', text: R`Il suffit qu'**un** des deux fonctionne. L'appareil est en panne seulement si les deux le sont : $0{,}1 \times 0{,}2 = 0{,}02$. Donc $1 - 0{,}02 = 0{,}98$.` },
        ],
        result: { tag: 'résultat', text: R`en série : $0{,}72$ ; en parallèle : $0{,}98$` },
      },
      {
        kind: 'atelier',
        tag: 'fiabilite-montage-widget',
        label: 'Manipule toi-même : la fiabilité d’un montage',
        caption:
          'Choisis un montage (en série, en parallèle ou mixte), de 2 à 4 composants, et la probabilité de ' +
          'fonctionnement de chacun. La probabilité que l\'appareil marche se calcule en détail. Tire un appareil au ' +
          'hasard, ou simule-en 1 000. Le réglage de départ (0,9 et 0,8) reproduit l\'exemple ci-dessus.',
      },
      {
        kind: 'atelier',
        tag: 'arbre-tirages-widget',
        label: 'Manipule toi-même : l’arbre des tirages',
        caption:
          'Règle la composition de l\'urne, choisis avec ou sans remise, 2 ou 3 tirages : l\'arbre pondéré se ' +
          'reconstruit. Choisis un événement : ses chemins s\'allument et leurs probabilités s\'additionnent sous ' +
          'l\'arbre. Le réglage de départ (5 rouges, 3 bleues, sans remise) reproduit l\'arbre ci-dessus.',
      },
      {
        kind: 'historique',
        titre: 'Le premier livre sur le hasard',
        text: R`En 1657, le savant néerlandais **Christiaan Huygens** publie un petit traité : « Du raisonnement dans les jeux de hasard ». C'est le premier livre imprimé sur les probabilités. Il y reprend les idées des lettres de Pascal et Fermat. Pendant plus de cinquante ans, ce sera le livre de référence pour apprendre à calculer les chances.`,
        image: {
          src: '/images/historique/huygens.jpg',
          alt: 'Portrait de Christiaan Huygens',
          caption: 'Christiaan Huygens (1629–1695), portrait attribué à Caspar Netscher.',
        },
      },
      {
        kind: 'application',
        titre: 'Contrôler la qualité d’une production sans tout casser',
        text: R`Certains tests détruisent le produit : on ne peut donc pas tout tester. On prélève un échantillon dans un lot, **sans** remise, et on décide d'après lui. Règle : on accepte un lot si 2 pièces prises au hasard sont bonnes. Un lot de 20 pièces en cache 2 défectueuses. Il est quand même accepté avec la probabilité $\dfrac{18}{20} \cdot \dfrac{17}{19} = \dfrac{306}{380} \approx 0{,}805$. Pour réduire ce risque, on prend un échantillon plus grand.`,
        domaines: ['Industrie', 'Contrôle qualité'],
        image: {
          src: '/images/application/production-ampoules.jpg',
          alt: 'Chaîne de production d\'ampoules électriques en usine',
          caption: 'Chaîne de production d\'ampoules électriques, usines Luma, vers 1960. Photo : Arbeiderbevegelsens arkiv og bibliotek, CC BY 3.0, via Wikimedia Commons.',
        },
      },
      {
        kind: 'entrainement',
        title: 'Tirages et arbres',
        generatorId: '64gen61',
        description: ['Arbres pondérés avec ou sans remise : multiplie le long d\'un chemin, additionne les chemins.'],
        chantier: '6e-4h',
        whereLabel: '6e (4h) → « 5. Probabilité »',
      },
      {
        kind: 'entrainement',
        title: 'Probabilité : problèmes',
        generatorId: '64gen64',
        description: ['Épreuves répétées, anniversaires, appareils en série ou en parallèle : un arbre, le produit des branches, et le contraire pour « au moins un ».'],
        chantier: '6e-4h',
        whereLabel: '6e (4h) → « 5. Probabilité »',
      },
    ],
  },

  {
    id: 'venn-tableau',
    number: 7,
    title: 'Comment déterminer une probabilité avec un diagramme de Venn ou un tableau à double entrée ?',
    kicker: 'on remplit les régions ou les cases, puis on compte',
    titreCourt: 'Venn et tableau',
    partie: 'Outils et conditionnement',
    essentiel: [
      R`Dans un **diagramme de Venn**, chaque événement est un ovale. Dans la partie commune, on note les résultats qui appartiennent aux deux événements.`,
      R`Un **tableau à double entrée** range les données en lignes et en colonnes, avec les totaux. On complète les cases vides par addition ou par soustraction.`,
      R`Les événements d'une même ligne d'en-tête doivent être incompatibles, et ceux d'une même colonne d'en-tête aussi.`,
    ],
    enTroisPhrases: [
      R`Un diagramme de Venn ou un tableau aide à compter les cas favorables.`,
      R`On remplit d'abord la partie commune, puis le reste par soustraction.`,
      R`« Ni $A$ ni $B$ » vaut $1 - P(A \cup B)$, jamais $1 - P(A) - P(B)$.`,
    ],
    cartes: [
      { question: R`Sur 150 élèves, 70 sont partis à l'étranger, 50 en famille, et 30 les deux. Combien ne sont partis ni à l'étranger ni en famille ?`, reponse: R`$150 - (70 + 50 - 30) = 60$.` },
      { question: R`$P(V) = 0{,}7$, $P(G) = 0{,}4$ et $P(V \cup G) = 0{,}85$. Que vaut $P(V \cap G)$ ?`, reponse: R`$0{,}7 + 0{,}4 - 0{,}85 = 0{,}25$.` },
      { question: R`Dans un tableau à double entrée, comment trouve-t-on une case vide ?`, reponse: R`Par soustraction, à partir du total de sa ligne ou de sa colonne.` },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`Un **diagramme de Venn** schématise les liens entre les événements. Chaque événement est un ovale à l'intérieur de $\Omega$. Dans la partie commune de deux ovales, on note les résultats qui appartiennent aux deux événements.`,
      },
      {
        kind: 'exemple',
        badge: 'les vacances de 150 élèves',
        formula: R`À la rentrée, on interroge 150 élèves sur leurs vacances. 70 sont partis à l'étranger, 50 ont rejoint leur famille, et 30 ont rejoint leur famille à l'étranger. On choisit un élève au hasard. Calcule la probabilité des événements $A$ : « il est parti à l'étranger, mais pas en famille » et $B$ : « il est parti en famille ou à l'étranger ».`,
        steps: [
          { tag: 'la partie commune', text: R`On note $E$ : « à l'étranger » et $F$ : « en famille ». 30 élèves sont dans $E$ et $F$.` },
          { tag: 'le reste des ovales', text: R`$70 - 30 = 40$ élèves dans $E$ seulement, $50 - 30 = 20$ dans $F$ seulement.` },
          { tag: 'à l’extérieur', text: R`$150 - 40 - 30 - 20 = 60$ élèves ne sont partis ni à l'étranger ni en famille.` },
          { tag: 'A', text: R`$P(A) = \dfrac{40}{150} = \dfrac{4}{15}$.` },
          { tag: 'B', text: R`$P(B) = P(E \cup F)$ $= \dfrac{70}{150} + \dfrac{50}{150} - \dfrac{30}{150}$ $= \dfrac{90}{150}$.` },
        ],
        result: { tag: 'résultat', text: R`$P(A) = \dfrac{4}{15}$ et $P(B) = \dfrac{90}{150} = \dfrac{3}{5}$. On retire les 30 élèves comptés deux fois (point [[#proprietes]]).` },
        illustration: {
          kind: 'vennDiagram',
          labelA: 'E',
          labelB: 'F',
          mode: 'counts',
          counts: { aOnly: '40', both: '30', bOnly: '20', neither: '60' },
          caption: R`Les 150 élèves : 40 à l'étranger seulement, 30 en famille à l'étranger, 20 en famille seulement, 60 ni l'un ni l'autre.`,
        },
      },
      {
        kind: 'methode',
        label: 'Remplir un diagramme de Venn',
        items: [
          R`Commence par la partie commune : l'effectif de « $A$ et $B$ ».`,
          R`Retire-le de l'effectif de $A$, puis de celui de $B$ : tu obtiens « $A$ seulement » et « $B$ seulement ».`,
          R`L'extérieur des ovales est l'effectif total moins les trois régions déjà remplies.`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'natation et tennis en vacances',
        formula: R`Un camp de vacances accueille 90 personnes. 50 font de la natation et 40 du tennis, dont 15 font aussi de la natation. On choisit une personne au hasard. Quelle est la probabilité qu'elle ne pratique ni le tennis ni la natation ?`,
        steps: [
          { tag: 'au moins un sport', text: R`$50 + 40 - 15 = 75$ personnes.` },
          { tag: 'aucun', text: R`$90 - 75 = 15$ personnes.` },
        ],
        result: { tag: 'résultat', text: R`$P = \dfrac{15}{90} = \dfrac{1}{6}$` },
      },
      {
        kind: 'piege',
        label: 'Ni A ni B',
        text: R`« Ni $A$ ni $B$ » est le contraire de « $A$ ou $B$ ». Sa probabilité vaut $1 - P(A \cup B)$, jamais $1 - P(A) - P(B)$. Ici, $1 - \dfrac{50}{90} - \dfrac{40}{90} = 0$ : on aurait oublié les 15 personnes qui font les deux.`,
      },
      { kind: 'subheading', text: 'Trois événements : du centre vers l’extérieur' },
      {
        kind: 'methode',
        label: 'Remplir un diagramme de Venn à trois ovales',
        items: [
          R`On part du **centre** : l'effectif de « $A$ et $B$ et $C$ », en général donné.`,
          R`Puis les trois régions « **deux seulement** ». Par exemple, « $A$ et $B$ seulement » vaut l'effectif de « $A$ et $B$ » moins celui du centre.`,
          R`Puis les trois régions « **un seul** ». De l'effectif de $A$, on retire ses deux régions « deux seulement » et le centre.`,
          R`Enfin l'**extérieur** : l'effectif total moins les sept régions des ovales.`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'trois langues sur 60 élèves',
        formula: R`Sur 60 élèves, 30 apprennent l'anglais ($A$), 24 l'allemand ($B$) et 20 le néerlandais ($C$). 10 apprennent l'anglais et l'allemand, 8 l'anglais et le néerlandais, 6 l'allemand et le néerlandais, et 3 les trois langues. Quelle est la probabilité qu'un élève choisi au hasard apprenne exactement une de ces langues ?`,
        steps: [
          { tag: 'centre', text: R`3 élèves apprennent les trois langues.` },
          { tag: 'deux seulement', text: R`$10 - 3 = 7$ ($A$ et $B$), $8 - 3 = 5$ ($A$ et $C$), $6 - 3 = 3$ ($B$ et $C$).` },
          { tag: 'un seul', text: R`$30 - 7 - 5 - 3 = 15$ ($A$), $24 - 7 - 3 - 3 = 11$ ($B$), $20 - 5 - 3 - 3 = 9$ ($C$).` },
          { tag: 'extérieur', text: R`$15 + 11 + 9 + 7 + 5 + 3 + 3 = 53$ élèves apprennent au moins une langue, donc $60 - 53 = 7$ n'en apprennent aucune.` },
        ],
        result: { tag: 'résultat', text: R`$P(\text{exactement une langue})$ $= \dfrac{15 + 11 + 9}{60} = \dfrac{35}{60} = \dfrac{7}{12}$` },
      },
      { kind: 'subheading', text: 'Le tableau à double entrée' },
      {
        kind: 'para',
        text: R`On peut aussi construire un **tableau à double entrée**. On reporte les données de l'énoncé dans les lignes et les colonnes, avec leurs totaux. Puis on complète les cases vides par addition ou par soustraction.`,
      },
      {
        kind: 'exemple',
        badge: 'un club de sport',
        formula: R`Un club propose de la natation et du judo. Il compte 80 inscrits, dont 45 filles. Chaque membre ne suit qu'un seul sport. Le professeur de judo a 30 élèves, dont 18 garçons. On choisit un membre au hasard. Soit $A$ : « c'est une fille qui fait de la natation ». Calcule $P(A)$.`,
        steps: [
          { tag: 'le tableau', text: R`Lignes : garçons, filles. Colonnes : natation, judo. On écrit 80, 45, 30 et 18 dans leurs cases.` },
          { tag: 'compléter', text: R`Garçons : $80 - 45 = 35$. Filles au judo : $30 - 18 = 12$. Natation : $80 - 30 = 50$. Garçons à la natation : $35 - 18 = 17$. Filles à la natation : $45 - 12 = 33$.` },
        ],
        result: { tag: 'résultat', text: R`$P(A) = \dfrac{33}{80}$` },
      },
      {
        kind: 'featureTable',
        headers: ['', 'Natation', 'Judo', 'Total'],
        rows: [
          ['Garçons', { text: '17', tone: 'good' }, '18', { text: '35', tone: 'good' }],
          ['Filles', { text: '33', tone: 'good' }, { text: '12', tone: 'good' }, '45'],
          ['Total', { text: '50', tone: 'good' }, '30', '80'],
        ],
        caption: R`Les 4 nombres de l'énoncé sont en noir ; les 5 cases complétées par soustraction sont mises en évidence.`,
      },
      {
        kind: 'attention',
        label: 'Des lignes qui ne se chevauchent pas',
        text: R`Ce tableau ne marche que si les événements de la première colonne sont incompatibles : un membre est garçon ou fille, pas les deux. Il doit en être de même pour ceux de la première ligne : ici, chaque membre ne suit qu'un seul sport.`,
      },
      {
        kind: 'exemple',
        badge: 'viande et glace au menu',
        formula: R`Dans un restaurant, 70 % des menus proposent de la viande ($V$), 40 % de la glace ($G$), et 15 % ni l'une ni l'autre. Présente les données dans un tableau, puis calcule $P(V \text{ et } G)$, $P(V \text{ et } \overline{G})$ et $P(V \text{ ou } G)$. « $V$ et $\overline{G}$ » et « $\overline{V}$ et $G$ » sont-ils incompatibles ?`,
        steps: [
          { tag: 'le « ou »', text: R`$P(V \text{ ou } G) = 1 - 0{,}15 = 0{,}85$.` },
          { tag: 'le « et »', text: R`$P(V \text{ et } G) = 0{,}7 + 0{,}4 - 0{,}85$ $= 0{,}25$.` },
          { tag: 'viande sans glace', text: R`$P(V \text{ et } \overline{G}) = 0{,}7 - 0{,}25 = 0{,}45$ ; de même, glace sans viande : $0{,}4 - 0{,}25 = 0{,}15$.` },
          { tag: 'incompatibles ?', text: R`Oui : un menu ne peut pas à la fois avoir de la viande et ne pas en avoir.` },
        ],
        result: { tag: 'résultat', text: R`$0{,}25$ ; $0{,}45$ ; $0{,}85$ ; et les deux événements sont incompatibles` },
      },
      {
        kind: 'featureTable',
        headers: ['', 'G', 'Ḡ', 'Total'],
        rows: [
          ['V', { text: '25 %', tone: 'good' }, { text: '45 %', tone: 'good' }, '70 %'],
          ['V̄', { text: '15 %', tone: 'good' }, '15 %', { text: '30 %', tone: 'good' }],
          ['Total', '40 %', { text: '60 %', tone: 'good' }, '100 %'],
        ],
        caption: R`Les menus en pourcentages : la somme des quatre cases centrales vaut bien 100 %.`,
      },
      {
        kind: 'atelier',
        tag: 'venn-double-entree-widget',
        label: 'Manipule toi-même : le diagramme et le tableau',
        caption:
          'Fais glisser n(A), n(B) et n(A∩B), sur un groupe de 40 personnes. Le tableau à double entrée se remplit ' +
          'en direct. Le bon calcul de « A ou B » et le calcul faux, sans retirer « A et B », s\'affichent côte à côte.',
      },
      {
        kind: 'historique',
        titre: 'Des ovales d’Euler aux diagrammes de Venn',
        text: R`**Leonhard Euler** explique la logique à une princesse allemande, dans des lettres publiées en 1768. Il dessine des cercles qui se recouvrent ou non. En 1880, le logicien anglais **John Venn** perfectionne l'idée. Il dessine toujours toutes les régions possibles, même celles qui sont vides. Depuis, ces schémas portent son nom.`,
        image: {
          src: '/images/historique/euler.jpg',
          alt: 'Portrait de Leonhard Euler',
          caption: 'Leonhard Euler (1707–1783), portrait attribué à Jakob Emanuel Handmann, vers 1753.',
        },
      },
      {
        kind: 'application',
        titre: 'Le daltonisme touche surtout les garçons',
        text: R`Une personne daltonienne confond certaines couleurs, souvent le rouge et le vert. Sur 500 hommes, environ 40 sont daltoniens ; sur 500 femmes, environ 3. Le tableau à double entrée montre l'écart d'un coup d'œil. Sur ces 1 000 personnes, $P(\text{daltonien}) = \dfrac{43}{1\,000}$. Mais parmi les seules femmes, la part tombe à $\dfrac{3}{500}$. C'est une probabilité conditionnelle, comme au point [[#probabilite-conditionnelle]].`,
        domaines: ['Médecine', 'Génétique'],
      },
      {
        kind: 'entrainement',
        title: 'Probabilités et ensembles',
        generatorId: '64gen57',
        description: ['Diagramme de Venn et tableau à double entrée : « ou », « et », contraire, sur des situations variées.'],
        chantier: '6e-4h',
        whereLabel: '6e (4h) → « 5. Probabilité »',
      },
    ],
  },

  {
    id: 'probabilite-conditionnelle',
    number: 8,
    title: 'Qu’appelle-t-on probabilité conditionnelle ? Comment la déterminer ?',
    kicker: 'P(B|A) = P(A ∩ B) ⁄ P(A) — indépendants si P(E|F) = P(E)',
    titreCourt: 'Probabilité conditionnelle',
    partie: 'Outils et conditionnement',
    essentiel: [
      R`La **probabilité conditionnelle** de $E$ sachant $F$, notée $P(E|F)$ ou $P(E \text{ si } F)$, est la probabilité que $E$ se réalise quand on sait que $F$ s'est réalisé.`,
      R`Si $P(A) \neq 0$ : $P(B|A) = \dfrac{P(A \cap B)}{P(A)}$. Dans un tableau, on divise l'effectif de la case par le total de la ligne (ou de la colonne) de $A$.`,
      R`$E$ et $F$ sont **indépendants** quand $P(E|F) = P(E)$ et $P(F|E) = P(F)$ : savoir que l'un s'est réalisé ne change rien pour l'autre.`,
    ],
    enTroisPhrases: [
      R`Une information sur l'expérience peut changer la probabilité d'un événement.`,
      R`$P(B|A)$ se calcule en se limitant aux cas où $A$ est réalisé : $\dfrac{P(A \cap B)}{P(A)}$.`,
      R`Attention : $P(A|B)$ et $P(B|A)$ sont en général différents.`,
    ],
    cartes: [
      { question: R`On tire une carte d'un jeu de 52. Probabilité du roi de cœur sachant que c'est un cœur ?`, reponse: R`$\dfrac{1}{13}$, au lieu de $\dfrac{1}{52}$ sans cette information.` },
      { question: R`Club : 30 judokas, dont 18 garçons. Probabilité qu'un judoka choisi au hasard soit un garçon ?`, reponse: R`$P(\text{garçon}|\text{judo}) = \dfrac{18}{30} = \dfrac{3}{5}$.` },
      { question: R`Comment vérifier que $E$ et $F$ sont indépendants ?`, reponse: R`On compare $P(E|F)$ et $P(E)$ : ils doivent être égaux.` },
      { question: R`Dans un jeu de 52 cartes, « dame » et « pique » sont-ils indépendants ?`, reponse: R`Oui : $P(\text{dame}|\text{pique}) = \dfrac{1}{13} = P(\text{dame})$.` },
    ],
    blocks: [
      {
        kind: 'intuition',
        label: 'Conditionner, c’est zoomer',
        text: R`$P(B|A)$, c'est zoomer sur le seul monde où $A$ est déjà vrai. Tu oublies le reste de $\Omega$. Tu cherches quelle part de $A$ est aussi dans $B$. Entre $P(B)$ et $P(B|A)$, seul le dénominateur change : le total de $\Omega$ est remplacé par le total de $A$.`,
      },
      {
        kind: 'para',
        text: R`Parfois, on reçoit une information sur le déroulement de l'expérience. On doit alors réévaluer la probabilité d'un événement. Exemple : on tire une carte d'un jeu bien mélangé de 52 cartes. La probabilité de tirer le roi de cœur vaut $\dfrac{1}{52}$.`,
      },
      {
        kind: 'para',
        text: R`Mais on apprend que la carte tirée est un cœur. Il ne reste que 13 cartes possibles : la probabilité du roi de cœur devient $\dfrac{1}{13}$. C'est la probabilité de « obtenir le roi de cœur » **sachant que** la carte est un cœur.`,
      },
      {
        kind: 'definition',
        label: 'Probabilité conditionnelle',
        items: [
          R`Soit $E$ et $F$ deux événements d'une même expérience aléatoire. La **probabilité conditionnelle** de $E$ sachant $F$ est la probabilité que $E$ se réalise, quand on sait que $F$ s'est déjà réalisé.`,
          R`On la note $P(E|F)$ ou $P(E \text{ si } F)$.`,
          R`On lit $P(E|F)$ « probabilité de $E$ sachant $F$ ».`,
        ],
      },
      {
        kind: 'para',
        text: R`Une information reçue en cours d'expérience ne change pas forcément la probabilité de tous les événements. Quand elle ne la change pas, les deux événements sont indépendants.`,
      },
      {
        kind: 'definition',
        label: 'Événements indépendants',
        items: [
          R`Deux événements d'une même expérience aléatoire sont **indépendants** si la réalisation de l'un ne modifie pas la probabilité de l'autre.`,
          R`$E$ et $F$ sont indépendants quand $P(E|F) = P(E)$ et $P(F|E) = P(F)$.`,
        ],
      },
      { kind: 'subheading', text: 'La déterminer avec un tableau' },
      {
        kind: 'exemple',
        badge: 'un judoka au hasard',
        formula: R`On reprend le club de sport du point [[#venn-tableau]] : 80 inscrits, 30 au judo, dont 18 garçons. Soit $A$ : « le membre fait du judo » et $B$ : « le membre est un garçon ». Quelle est la probabilité que le membre soit un garçon, si on sait qu'il fait du judo ?`,
        steps: [
          { tag: 'zoomer', text: R`On sait que le membre fait du judo : on reste dans la seule colonne « Judo », de total 30.` },
          { tag: 'compter', text: R`18 de ces 30 judokas sont des garçons.` },
          { tag: 'avec les probabilités', text: R`$\dfrac{18}{30} = \dfrac{18/80}{30/80} = \dfrac{P(A \cap B)}{P(A)}$.` },
        ],
        result: { tag: 'résultat', text: R`$P(B|A) = \dfrac{18}{30} = \dfrac{3}{5}$` },
      },
      {
        kind: 'definition',
        label: 'La formule',
        items: [
          R`Soit $A$ et $B$ deux événements d'une même expérience aléatoire, avec $P(A) \neq 0$. La probabilité conditionnelle de $B$ sachant $A$ se calcule par la formule $P(B|A) = \dfrac{P(A \cap B)}{P(A)}$.`,
          R`On l'écrit aussi $P(B \text{ si } A) = \dfrac{P(A \text{ et } B)}{P(A)}$.`,
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — la formule, à partir d’un tableau',
        blocks: [
          {
            kind: 'para',
            text: R`Les $N$ résultats de l'expérience sont équiprobables et rangés dans un tableau. La colonne de $A$ contient $n(A)$ résultats. La case commune à $A$ et à $B$ en contient $n(A \cap B)$.`,
          },
          {
            kind: 'para',
            text: R`On sait que $A$ est réalisé : les cas possibles sont les $n(A)$ résultats de la colonne. Les cas favorables sont les $n(A \cap B)$ résultats de la case. Donc $P(B|A) = \dfrac{n(A \cap B)}{n(A)}$.`,
          },
          {
            kind: 'para',
            text: R`On divise le haut et le bas par $N$, ce qui ne change pas le quotient : $P(B|A) = \dfrac{n(A \cap B)/N}{n(A)/N} = \dfrac{P(A \cap B)}{P(A)}$.`,
          },
        ],
      },
      {
        kind: 'exemple',
        badge: 'un sondage avant une élection',
        formula: R`Avant une élection, on interroge 200 personnes, dont 120 femmes, sur leur vote pour le parti A, B ou C. Parmi les femmes, 30 % votent B et 20 % votent A. Parmi les hommes, 25 % votent C. Au total, 40 % des personnes votent B. On choisit une personne au hasard. Calcule $P(\text{A})$, $P(\text{A ou C} \,|\, \text{femme})$ et $P(\text{homme} \,|\, \text{B})$.`,
        steps: [
          { tag: 'les femmes', text: R`B : $0{,}3 \cdot 120 = 36$ ; A : $0{,}2 \cdot 120 = 24$ ; C : $120 - 36 - 24 = 60$.` },
          { tag: 'les hommes', text: R`$200 - 120 = 80$ hommes. C : $0{,}25 \cdot 80 = 20$. B : $0{,}4 \cdot 200 - 36 = 80 - 36 = 44$. A : $80 - 20 - 44 = 16$.` },
          { tag: 'parti A', text: R`$P(\text{A}) = \dfrac{24 + 16}{200} = \dfrac{40}{200} = 0{,}2$.` },
          { tag: 'parmi les femmes', text: R`$P(\text{A ou C} \,|\, \text{femme})$ $= \dfrac{24 + 60}{120} = \dfrac{84}{120} = 0{,}7$.` },
          { tag: 'parmi les votes B', text: R`$P(\text{homme} \,|\, \text{B}) = \dfrac{44}{80} = 0{,}55$.` },
        ],
        result: { tag: 'résultat', text: R`$0{,}2$ ; $0{,}7$ ; $0{,}55$` },
      },
      {
        kind: 'piege',
        label: 'P(A|B) n’est pas P(B|A)',
        text: R`Ne confonds pas les deux sens. Dans le club, $P(\text{garçon} \,|\, \text{judo}) = \dfrac{18}{30}$ : on divise par les 30 judokas. Mais $P(\text{judo} \,|\, \text{garçon}) = \dfrac{18}{35}$ : on divise par les 35 garçons. Le numérateur est le même, pas le dénominateur.`,
      },
      { kind: 'subheading', text: 'La déterminer avec un arbre' },
      {
        kind: 'para',
        text: R`On peut aussi représenter des probabilités conditionnelles sur un arbre. Exemple : une école supérieure compte 120 étudiants. Chacun choisit une troisième langue : espagnol ($E$), italien ($I$) ou allemand ($A$). On note $G$ : « l'étudiant est un garçon » et $F$ : « l'étudiant est une fille ».`,
      },
      {
        kind: 'featureTable',
        headers: ['', 'Espagnol', 'Italien', 'Allemand', 'Total'],
        rows: [
          ['Filles', '30', '10', '20', '60'],
          ['Garçons', '25', '15', '20', '60'],
          ['Total', '55', '25', '40', '120'],
        ],
        caption: R`Le choix de la troisième langue des 120 étudiants.`,
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'weightedTree',
          firstLevel: [
            { label: 'G', prob: '60⁄120' },
            { label: 'F', prob: '60⁄120' },
          ],
          secondLevel: [
            { fromFirst: 0, label: 'E', prob: '25⁄60', pathProb: '25⁄120', highlight: true },
            { fromFirst: 0, label: 'I', prob: '15⁄60', pathProb: '15⁄120' },
            { fromFirst: 0, label: 'A', prob: '20⁄60', pathProb: '20⁄120' },
            { fromFirst: 1, label: 'E', prob: '30⁄60', pathProb: '30⁄120' },
            { fromFirst: 1, label: 'I', prob: '10⁄60', pathProb: '10⁄120' },
            { fromFirst: 1, label: 'A', prob: '20⁄60', pathProb: '20⁄120' },
          ],
          caption: R`Premier arbre : d'abord le sexe, puis la langue. Les branches du second niveau sont des probabilités conditionnelles, comme $P(E|G) = \dfrac{25}{60}$.`,
        },
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'weightedTree',
          firstLevel: [
            { label: 'E', prob: '55⁄120' },
            { label: 'I', prob: '25⁄120' },
            { label: 'A', prob: '40⁄120' },
          ],
          secondLevel: [
            { fromFirst: 0, label: 'G', prob: '25⁄55', pathProb: '25⁄120', highlight: true },
            { fromFirst: 0, label: 'F', prob: '30⁄55', pathProb: '30⁄120' },
            { fromFirst: 1, label: 'G', prob: '15⁄25', pathProb: '15⁄120' },
            { fromFirst: 1, label: 'F', prob: '10⁄25', pathProb: '10⁄120' },
            { fromFirst: 2, label: 'G', prob: '20⁄40', pathProb: '20⁄120' },
            { fromFirst: 2, label: 'F', prob: '20⁄40', pathProb: '20⁄120' },
          ],
          caption: R`Second arbre : d'abord la langue, puis le sexe. Le chemin « $E$ puis $G$ » donne encore $P(G \cap E) = \dfrac{25}{120}$.`,
        },
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — la formule, à partir des arbres',
        blocks: [
          {
            kind: 'para',
            text: R`Sur le premier arbre, le chemin « $G$ puis $E$ » donne $P(G \cap E)$. On multiplie les branches : $P(G \cap E) = P(G) \cdot P(E|G)$ $= \dfrac{60}{120} \cdot \dfrac{25}{60} = \dfrac{25}{120}$.`,
          },
          {
            kind: 'para',
            text: R`On divise les deux côtés de $P(G \cap E) = P(G) \cdot P(E|G)$ par $P(G)$, qui n'est pas nul. On trouve $P(E|G) = \dfrac{P(E \cap G)}{P(G)}$.`,
          },
          {
            kind: 'para',
            text: R`Sur le second arbre, le chemin « $E$ puis $G$ » donne $P(G \cap E) = P(E) \cdot P(G|E)$ $= \dfrac{55}{120} \cdot \dfrac{25}{55} = \dfrac{25}{120}$. De la même façon, $P(G|E) = \dfrac{P(E \cap G)}{P(E)}$.`,
          },
        ],
      },
      {
        kind: 'exemple',
        badge: 'indépendants ou pas ?',
        formula: R`Avec le tableau des langues, on choisit un étudiant au hasard. Le choix de l'allemand est-il indépendant du fait d'être une fille ? Et le choix de l'italien ?`,
        steps: [
          { tag: 'allemand', text: R`$P(A) = \dfrac{40}{120} = \dfrac{1}{3}$ et $P(A|F) = \dfrac{20}{60} = \dfrac{1}{3}$. Les deux sont égales.` },
          { tag: 'italien', text: R`$P(I) = \dfrac{25}{120} = \dfrac{5}{24}$, mais $P(I|F) = \dfrac{10}{60} = \dfrac{1}{6}$. Elles sont différentes.` },
        ],
        result: { tag: 'résultat', text: R`« allemand » et « fille » sont indépendants ; « italien » et « fille » ne le sont pas` },
      },
      {
        kind: 'exemple',
        badge: 'tirer les cartes',
        formula: R`On tire une carte d'un jeu de 52. Soit $A$ : « carte rouge », $B$ : « dame », $C$ : « pique », $D$ : « figure ». Calcule $P(B|C)$ et $P(D|A)$. $B$ et $C$ sont-ils indépendants ?`,
        steps: [
          { tag: 'dame sachant pique', text: R`Parmi les 13 piques, il y a une dame : $P(B|C) = \dfrac{1}{13}$.` },
          { tag: 'figure sachant rouge', text: R`Parmi les 26 cartes rouges, il y a 6 figures : $P(D|A) = \dfrac{6}{26} = \dfrac{3}{13}$.` },
          { tag: 'indépendants ?', text: R`$P(B) = \dfrac{4}{52} = \dfrac{1}{13} = P(B|C)$.` },
        ],
        result: { tag: 'résultat', text: R`$P(B|C) = \dfrac{1}{13}$, $P(D|A) = \dfrac{3}{13}$ ; savoir que la carte est un pique ne change rien : $B$ et $C$ sont indépendants` },
      },
      {
        kind: 'exemple',
        badge: 'le contrôle technique',
        formula: R`Au contrôle technique, 25 % des véhicules ont des freins défectueux. Parmi eux, 40 % ont aussi un éclairage défectueux. Parmi les véhicules aux freins bien réglés, 10 % ont un éclairage défectueux. Calcule la probabilité qu'un véhicule ait un éclairage défectueux. Puis, sachant que son éclairage est bon, la probabilité que ses freins soient défectueux.`,
        steps: [
          { tag: 'l’arbre', text: R`Premier niveau : freins défectueux ($0{,}25$) ou non ($0{,}75$). Second niveau : éclairage défectueux ou non.` },
          { tag: 'éclairage défectueux', text: R`Deux chemins : $0{,}25 \cdot 0{,}4 + 0{,}75 \cdot 0{,}1$ $= 0{,}1 + 0{,}075 = 0{,}175$.` },
          { tag: 'bon éclairage', text: R`Par le contraire : $1 - 0{,}175 = 0{,}825$.` },
          { tag: 'freins défectueux et bon éclairage', text: R`Le chemin vaut $0{,}25 \cdot 0{,}6 = 0{,}15$.` },
          { tag: 'la formule', text: R`$P(\text{freins déf.} \,|\, \text{bon éclairage})$ $= \dfrac{0{,}15}{0{,}825} = \dfrac{2}{11} \approx 0{,}182$.` },
        ],
        result: { tag: 'résultat', text: R`$0{,}175$, puis $\dfrac{2}{11} \approx 0{,}182$` },
      },
      {
        kind: 'exemple',
        badge: 'deux dés et une information',
        formula: R`On lance deux dés bien équilibrés, un rouge et un noir. On sait qu'au moins un des deux résultats est pair. Quelle est la probabilité que la somme soit au plus 7 ?`,
        steps: [
          { tag: 'zoomer', text: R`« Au moins un pair » est le contraire de « deux impairs » : $36 - 3 \cdot 3 = 27$ couples.` },
          { tag: 'compter', text: R`Parmi ces 27 couples, 15 ont une somme au plus 7. Par exemple $(1\,;2)$, $(2\,;2)$, $(4\,;3)$.` },
        ],
        result: { tag: 'résultat', text: R`$P = \dfrac{15}{27} = \dfrac{5}{9}$` },
      },
      {
        kind: 'historique',
        titre: 'Kolmogorov met de l’ordre',
        text: R`Pendant trois siècles, on calcule des probabilités sans définition commune. En 1933, le mathématicien russe **Andreï Kolmogorov** publie quelques règles simples d'où tout le reste se déduit. On y retrouve les propriétés du point [[#proprietes]]. Il y définit aussi la probabilité conditionnelle par la formule de ce point. Ce cadre est toujours utilisé aujourd'hui.`,
      },
      {
        kind: 'application',
        titre: 'Un test positif ne veut pas dire malade',
        text: R`Une maladie touche 2 % d'une population. Un test la détecte chez 90 % des malades, mais il est aussi positif pour 5 % des personnes saines. Sur 1 000 personnes, il y a 20 malades, dont 18 sont positifs. Il y a aussi 980 personnes saines, dont 49 sont positives. Parmi les 67 positifs, $P(\text{malade} \,|\, \text{positif}) = \dfrac{18}{67} \approx 0{,}27$. Un test positif est donc toujours vérifié par un second examen.`,
        domaines: ['Médecine', 'Santé publique'],
        image: {
          src: '/images/application/clinical-trial.jpg',
          alt: 'Essai clinique en laboratoire médical',
          caption: 'Analyse de données dans le cadre d\'un essai clinique.',
        },
      },
      {
        kind: 'entrainement',
        title: 'Indépendance et probabilité conditionnelle',
        generatorId: '64gen63',
        description: ['Calcule une probabilité sachant qu\'un événement est réalisé, puis vérifie si deux événements sont indépendants.'],
        chantier: '6e-4h',
        whereLabel: '6e (4h) → « 5. Probabilité »',
      },
      {
        kind: 'entrainement',
        title: 'Arbre, tableau, effectifs : une situation, trois écritures',
        generatorId: '64gen59',
        description: ['Une même situation écrite de plusieurs façons : pourcentages, arbre pondéré, tableau d\'effectifs. Puis P(B|A) et P(A|B) sur les mêmes données.'],
        chantier: '6e-4h',
        whereLabel: '6e (4h) → « 5. Probabilité »',
      },
      {
        kind: 'entrainement',
        title: 'Détective d\'erreurs : probabilités',
        generatorId: '64gen66',
        description: ['Une copie d\'élève contient une ligne fausse. Trouve la ligne, nomme l\'erreur, corrige.'],
        chantier: '6e-4h',
        whereLabel: '6e (4h) → « 5. Probabilité »',
      },
    ],
  },
]
