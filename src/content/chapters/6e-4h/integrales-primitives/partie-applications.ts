import type { ChapterSection } from '../../../types'

/**
 * 6e (4h) — Intégrales et primitives, partie « Applications » (point 12).
 * Manuel 4h, explorations 1 et 2 et exercices « Transférer » 26 à 33 : valeur moyenne (ex. 30, 31, 33 b), distance
 * parcourue à partir de la vitesse (explorations 1–2, ex. 26, 27), travail d'un ressort (ex. 29), coûts marginaux
 * (ex. 28), surplus des consommateurs (ex. 32) — tous repris avec d'autres nombres. Le manuel n'a pas de synthèse
 * propre pour ces applications : aucune démonstration.
 * Allégé depuis `6e-6h/primitives-integrales` (point « Problèmes ») : ni accélération → vitesse → position en deux
 * étapes, ni distance avec |v|, ni taux net, ni courbe de Lorenz ⁄ coefficient de Gini, ni théorème de la moyenne
 * démontré. Atelier repris tel quel : `rectangle-valeur-moyenne-widget`.
 * Cartes : 64gen26 (problèmes), 64gen21 (détective d'erreurs). Nombres recalculés : `scratchpad/6e4h/ch2/cours/calculs.py`.
 */

const R = String.raw

export const sectionsApplications: ChapterSection[] = [
  {
    id: 'applications',
    number: 12,
    title: 'Intégrales en contexte',
    kicker: 'valeur moyenne, distance et vitesse, travail d’un ressort, coûts, surplus',
    titreCourt: 'Applications',
    partie: 'Applications',
    essentiel: [
      R`La **valeur moyenne** de $f$ sur $[a\,;b]$ vaut $\dfrac{1}{b-a}\int_a^b f(x)\,dx$. C'est la hauteur du rectangle de base $b - a$ qui a la même aire que la surface sous la courbe.`,
      R`Une intégrale additionne une grandeur qui change. La distance est l'intégrale de la vitesse, le travail celle de la force, le coût total celle du coût marginal.`,
    ],
    enTroisPhrases: [
      R`Les intégrales servent dès qu'une grandeur change au fil du temps ou de la quantité.`,
      R`La valeur moyenne est l'intégrale divisée par la longueur de l'intervalle.`,
      R`Le contexte ne change pas le calcul, seulement le sens et l'unité du résultat.`,
    ],
    cartes: [
      { question: R`Valeur moyenne de $f(x) = 3x^2$ sur $[0\,;2]$ ?`, reponse: R`$\dfrac{1}{2}\int_0^2 3x^2\,dx = \dfrac{8}{2} = 4$.` },
      { question: R`Une voiture freine : $v(t) = 20 - 4t$ (en m/s). Quelle distance parcourt-elle avant l'arrêt ?`, reponse: R`Arrêt à $t = 5$ s ; $\int_0^5 (20 - 4t)\,dt = 50$ m.` },
      { question: R`Un ressort a pour constante $k = 30$ N/cm. Travail pour passer de 3 cm à 7 cm d'allongement ?`, reponse: R`$\int_3^7 30x\,dx = 600$ N·cm $= 6$ J.` },
      { question: R`Coût marginal $3 - 0{,}002q$ et frais fixes de 50 : coût total ?`, reponse: R`$C(q) = 50 + 3q - 0{,}001q^2$.` },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`Un problème en contexte utilise les mêmes calculs que les exercices du chapitre. Seuls changent le sens du résultat et son unité. Ce point rassemble les situations les plus courantes.`,
      },
      { kind: 'subheading', text: 'La valeur moyenne d’une fonction' },
      {
        kind: 'definition',
        label: 'Valeur moyenne',
        items: [R`La **valeur moyenne** d'une fonction $f$ sur l'intervalle $[a\,;b]$ est le nombre $\dfrac{1}{b-a}\int_a^b f(x)\,dx$.`],
      },
      {
        kind: 'intuition',
        label: 'Aplatir la surface',
        text: R`Imagine que la surface sous la courbe est de l'eau dans un aquarium vu de face. On laisse l'eau se calmer : elle devient un rectangle de même aire, de base $b - a$. Sa hauteur est la valeur moyenne de $f$.`,
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: (x) => x, tone: 'accent', xMin: -0.3, xMax: 4.4 },
            { fn: () => 2, tone: 'faint', xMin: 0, xMax: 4 },
          ],
          xMin: -0.4,
          xMax: 4.6,
          xTicks: [1, 2, 3, 4],
          yTicks: [1, 2, 3, 4],
          fixedYRange: { min: -0.5, max: 4.8 },
          grid: true,
          shadedRegions: [{ from: 0, to: 4, upper: (x) => x, tone: 'accent' }],
          textLabels: [
            { x: 0.15, y: 2.3, text: 'valeur moyenne = 2', tone: 'ink', anchor: 'start' },
            { x: 4.4, y: 4.5, text: 'y = x', tone: 'accent', anchor: 'end' },
          ],
          xAxisLabel: 'x',
          yAxisLabel: 'y',
          caption: R`Sur $[0\,;4]$, l'aire sous $y = x$ vaut 8, comme celle du rectangle de base 4 et de hauteur 2 : la valeur moyenne vaut 2.`,
        },
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — la valeur moyenne d’un stock',
        blocks: [
          { kind: 'para', text: R`Un magasin suit son stock de pièces pendant 20 jours. Le stock vaut $f(t) = \dfrac{600}{t + 10}$ pièces au jour $t$. Quel est le stock moyen ?` },
          { kind: 'para', text: R`$\int_0^{20} \dfrac{600}{t + 10}\,dt = \big[600\ln(t + 10)\big]_0^{20}$ $= 600\ln 30 - 600\ln 10 = 600\ln 3$.` },
          { kind: 'para', text: R`Stock moyen $= \dfrac{600\ln 3}{20} = 30\ln 3 \approx 33$ pièces. Au début, il y en avait 60 ; à la fin, 20.` },
        ],
      },
      {
        kind: 'piege',
        text: R`La valeur moyenne n'est pas l'intégrale : il faut encore diviser par la longueur $b - a$ de l'intervalle. Ce n'est pas non plus la moyenne de $f(a)$ et de $f(b)$ : dans l'exemple, $\dfrac{60 + 20}{2} = 40$, et non 33.`,
      },
      {
        kind: 'atelier',
        tag: 'rectangle-valeur-moyenne-widget',
        label: 'Manipule toi-même — le rectangle de même aire',
        caption:
          'Règle la hauteur m du rectangle jusqu’à ce que son aire soit égale à celle de la surface sous f. Alors m est la valeur moyenne de f sur [a ; b]. Le rectangle passe au vert et marque les points où f prend exactement cette valeur.',
      },
      { kind: 'subheading', text: 'De la vitesse à la distance' },
      {
        kind: 'para',
        text: R`Un objet avance toujours dans le même sens, avec la vitesse $v(t)$. La distance parcourue entre $t = a$ et $t = b$ est l'aire sous la courbe de la vitesse : $d = \int_a^b v(t)\,dt$. C'est ce que montraient les rectangles du point [[#integrale-definie]].`,
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — une distance de freinage',
        blocks: [
          { kind: 'para', text: R`Une voiture roule à 20 m/s et freine. Sa vitesse vaut $v(t) = 20 - 4t$ (en m/s, $t$ en secondes). Quelle distance parcourt-elle avant l'arrêt ?` },
          { kind: 'para', text: R`**Arrêt** : $20 - 4t = 0$ donne $t = 5$ s.` },
          { kind: 'para', text: R`$d = \int_0^5 (20 - 4t)\,dt = \big[20t - 2t^2\big]_0^5$ $= 100 - 50 = 50$ m.` },
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — quelle décélération pour s’arrêter à temps ?',
        blocks: [
          { kind: 'para', text: R`Une moto roule à 15 m/s. Elle doit pouvoir s'arrêter en 20 m au plus. Quelle décélération constante $a$ (en m/s²) faut-il ? La **décélération** est la vitesse perdue à chaque seconde.` },
          { kind: 'para', text: R`La vitesse vaut $v(t) = 15 - at$. La moto s'arrête quand $t = \dfrac{15}{a}$.` },
          { kind: 'para', text: R`$d = \int_0^{15/a} (15 - at)\,dt$ $= \left[15t - \dfrac{at^2}{2}\right]_0^{15/a} = \dfrac{225}{a} - \dfrac{225}{2a}$ $= \dfrac{225}{2a}$.` },
          { kind: 'para', text: R`On veut $\dfrac{225}{2a} \leq 20$, donc $a \geq \dfrac{225}{40} = 5{,}625$ m/s². La moto doit perdre au moins 5,625 m/s chaque seconde.` },
        ],
      },
      {
        kind: 'para',
        text: R`Le même calcul relie la vitesse et l'**accélération** : la vitesse est une primitive de l'accélération ([[5e-4h/derivees-applications#vitesse-position]]). Et un débit de liquide se transforme en volume de la même façon : $V = \int_a^b d(t)\,dt$.`,
      },
      { kind: 'subheading', text: 'Le travail pour tendre un ressort' },
      {
        kind: 'para',
        text: R`Quand on l'étire un peu, un ressort tire avec une force proportionnelle à son allongement $x$ : $f(x) = kx$. Le nombre $k$ est la **constante de raideur** du ressort. Pour un petit allongement en plus $\Delta x$, le travail vaut $f(x) \cdot \Delta x$. En additionnant ces petits travaux, on obtient le **travail** total : $W = \int_a^b f(x)\,dx$.`,
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — étirer un ressort',
        blocks: [
          { kind: 'para', text: R`Une force de 60 N allonge un ressort de 2 cm. Calcule le travail pour faire passer son allongement de 3 cm à 7 cm.` },
          { kind: 'para', text: R`**Constante** : $60 = k \cdot 2$, donc $k = 30$ N/cm et $f(x) = 30x$.` },
          { kind: 'para', text: R`$W = \int_3^7 30x\,dx = \big[15x^2\big]_3^7$ $= 15 \cdot 49 - 15 \cdot 9 = 600$ N·cm.` },
          { kind: 'para', text: R`Comme 1 N·cm $= 0{,}01$ J, le travail vaut 6 joules.` },
        ],
      },
      { kind: 'subheading', text: 'Économie : coût total et surplus' },
      {
        kind: 'para',
        text: R`Le **coût marginal** est le coût de production d'une unité de plus : c'est la dérivée du coût total ([[5e-4h/derivees-applications#contexte-economique]]). Le coût total est donc une primitive du coût marginal. Les frais fixes, à payer même sans rien produire, donnent la constante.`,
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — du coût marginal au coût total',
        blocks: [
          { kind: 'para', text: R`Le coût marginal d'un produit vaut $C_m(q) = 3 - 0{,}002q$ (en euros), pour $q$ unités. Les frais fixes s'élèvent à 50 €. Donne le coût total et le coût moyen.` },
          { kind: 'para', text: R`**Coût total** : $C(q) = 3q - 0{,}001q^2 + k$, et $C(0) = 50$ donne $k = 50$. Donc $C(q) = 50 + 3q - 0{,}001q^2$.` },
          { kind: 'para', text: R`**Coût moyen** (le coût d'une unité, en moyenne) : $\dfrac{C(q)}{q} = \dfrac{50}{q} + 3 - 0{,}001q$. Pour 100 unités : $C(100) = 340$ €, soit 3,40 € par unité.` },
        ],
      },
      {
        kind: 'para',
        text: R`Sur un marché, la courbe de demande $f(x)$ donne le prix que les acheteurs sont prêts à payer pour une quantité $x$. Si le prix du marché est $P$, certains acheteurs étaient prêts à payer plus. Leur économie totale s'appelle le **surplus des consommateurs** : c'est l'aire entre la courbe de demande et la droite $y = P$.`,
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — le surplus des consommateurs',
        blocks: [
          { kind: 'para', text: R`La demande d'un bien est modélisée par $f(x) = 8e^{-0{,}5x}$ (prix en euros, quantité $x$ en milliers d'unités). Le prix du marché vaut 2 €. Calcule le surplus des consommateurs, en milliers d'euros.` },
          { kind: 'para', text: R`**Quantité vendue** : $8e^{-0{,}5x} = 2$ donne $e^{-0{,}5x} = \dfrac{1}{4}$, donc $x = 2\ln 4 = 4\ln 2 \approx 2{,}77$.` },
          { kind: 'para', text: R`**Surplus** : $\int_0^{4\ln 2} \big(8e^{-0{,}5x} - 2\big)\,dx$ $= \big[-16e^{-0{,}5x} - 2x\big]_0^{4\ln 2}$.` },
          { kind: 'para', text: R`$= (-4 - 8\ln 2) - (-16) = 12 - 8\ln 2$ $\approx 6{,}45$ milliers d'euros, soit environ 6 450 €.` },
        ],
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: (x) => 8 * Math.exp(-0.5 * x), tone: 'accent', xMin: 0, xMax: 5 },
            { fn: () => 2, tone: 'faint', xMin: 0, xMax: 5 },
          ],
          xMin: -0.3,
          xMax: 6.4,
          xTicks: [1, 2, 4 * Math.log(2), 4, 5],
          xTickLabels: { [4 * Math.log(2)]: '2,77' },
          yTicks: [2, 4, 6, 8],
          fixedYRange: { min: -0.6, max: 8.8 },
          grid: true,
          shadedRegions: [{ from: 0, to: 4 * Math.log(2), upper: (x) => 8 * Math.exp(-0.5 * x), lower: () => 2, tone: 'good' }],
          textLabels: [
            { x: 0.6, y: 3.2, text: 'surplus', tone: 'good', anchor: 'start' },
            { x: 5, y: 2.5, text: 'prix = 2', tone: 'faint', anchor: 'end' },
            { x: 1.2, y: 7, text: 'demande', tone: 'accent', anchor: 'start' },
          ],
          xAxisLabel: 'quantité',
          yAxisLabel: 'prix (€)',
          caption: R`Le surplus des consommateurs est l'aire entre la courbe de demande et le prix du marché.`,
        },
      },
      {
        kind: 'astuce',
        label: '💡 Même outil, contextes différents',
        text: R`Face à un problème en contexte, demande-toi : quelle grandeur s'additionne ? Puis vérifie l'unité du résultat : m/s fois s donne des m, N fois cm donne des N·cm, euros par unité fois unités donne des euros.`,
      },
      {
        kind: 'historique',
        titre: 'Oresme : la distance est une aire',
        text: R`Vers 1350, le savant français **Nicole Oresme** dessine la vitesse d'un objet comme une hauteur au-dessus d'une ligne de temps. Pour une vitesse qui augmente régulièrement, il obtient un triangle. Il montre que la distance parcourue est l'aire de cette figure. Elle est égale à celle d'un rectangle dont la hauteur est la vitesse atteinte à mi-temps. Trois siècles avant Newton, l'idée « distance = aire sous la vitesse » est déjà là.`,
        image: {
          src: '/images/historique/oresme.jpg',
          alt: 'Miniature représentant Nicole Oresme, Traité de la sphère',
          caption: 'Nicole Oresme (v. 1320–1382), miniature du Traité de la sphère, Bibliothèque nationale de France, fonds français 565 (v. 1400–1420).',
        },
      },
      {
        kind: 'entrainement',
        title: 'Intégrales et primitives : problèmes',
        generatorId: '64gen26',
        description: ['Résous un problème en contexte : vitesse et distance, ressort, valeur moyenne, coûts, surplus ou volume. Repère ce qu’il faut additionner, calcule l’intégrale et donne l’unité.'],
        chantier: '6e-4h',
        whereLabel: '6e (4h) → « 2. Intégrales et primitives »',
      },
      {
        kind: 'entrainement',
        title: 'Le détective d’erreurs : intégrales et primitives',
        generatorId: '64gen21',
        description: ['Une résolution écrite par un élève contient une ligne fausse : primitive, bornes, aire, volume ou constante. Trouve la ligne, nomme l’erreur et corrige-la.'],
        chantier: '6e-4h',
        whereLabel: '6e (4h) → « 2. Intégrales et primitives »',
      },
    ],
  },
]
