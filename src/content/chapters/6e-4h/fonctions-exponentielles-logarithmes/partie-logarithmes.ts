import type { ChapterSection } from '../../../types'

/**
 * 6e (4h) — Fonctions exponentielles et logarithmes, partie « Les logarithmes » (points 7 à 11).
 * Manuel 4h, synthèses 8 à 10 (définition 1.7, réciprocité 1.8, log et ln 1.9, caractéristiques graphiques,
 * propriétés 1.10 à 1.14), exploration 4 et 5, exercices 7 à 11, 16 à 24 (exercices résolus 16 a, 22 a, 23 a
 * repris avec d'autres nombres), 30 à 42 (problèmes).
 * Démonstrations gardées = celles du manuel : logarithme d'un produit, d'une puissance, d'un quotient, changement de
 * base. Écarts au manuel corrigés : la démonstration du changement de base s'appuie sur le logarithme d'une PUISSANCE
 * (le manuel cite « 1.11 », c'est le 1.12) ; les démonstrations du manuel citent « 1.4 (1) » pour la puissance et le
 * quotient, alors que ce sont les règles (4) et (2) — on nomme ici la bonne règle ; l'exemple « ln(e/3) ≈ −0,986 » du
 * manuel vaut −0,0986 (exemple non repris). Allégé depuis `6e-6h/fonctions-logarithmes` : ni hyperboliques, ni
 * paramètres depuis des conditions graphiques, ni dérivation logarithmique, ni formes 1^∞.
 * Cartes : 64gen4, 64gen5, 64gen14, 64gen11. Nombres recalculés : `scratchpad/6e4h/cours/calculs.py`.
 */

const R = String.raw

export const sectionsLogarithmes: ChapterSection[] = [
  {
    id: 'logarithme',
    number: 7,
    title: 'Les fonctions logarithmes',
    kicker: 'logₐ est la réciproque de expₐ : y = logₐ x ⟺ x = aʸ',
    titreCourt: 'Fonction logarithme',
    partie: 'Les logarithmes',
    essentiel: [
      R`Une exponentielle $\exp_a$ est injective : elle a une réciproque, la **fonction logarithme de base** $a$, notée $\log_a : \mathbb{R}_0^+ \to \mathbb{R} : x \mapsto \log_a x$.`,
      R`$\log_a x$ est l'exposant qu'il faut donner à $a$ pour obtenir $x$ : $y = \log_a x \iff x = a^y$.`,
      R`Deux logarithmes sur la calculatrice : le **logarithme décimal** $\log = \log_{10}$ et le **logarithme népérien** $\ln = \log_e$.`,
    ],
    enTroisPhrases: [
      R`Le **logarithme** de base $a$ est la réciproque de l'exponentielle de base $a$.`,
      R`$\log_a x$ est l'exposant qu'il faut donner à $a$ pour obtenir $x$.`,
      R`$\log$ est le logarithme de base 10, $\ln$ celui de base $e$.`,
    ],
    cartes: [
      { question: R`Complète : $y = \log_a x \iff \ldots$`, reponse: R`$x = a^y$.` },
      { question: R`Calcule $\log_2 8$ et $\log 0{,}001$.`, reponse: R`$\log_2 8 = 3$ car $2^3 = 8$ ; $\log 0{,}001 = -3$ car $10^{-3} = 0{,}001$.` },
      { question: R`Que vaut $\ln x$ si $x = e^4$ ?`, reponse: R`$\ln e^4 = 4$.` },
      { question: R`Pourquoi $\log_a(-5)$ n'existe-t-il pas ?`, reponse: R`$a^y$ est toujours strictement positif : aucun exposant ne donne $-5$.` },
    ],
    blocks: [
      {
        kind: 'intuition',
        label: 'La question que pose un logarithme',
        text: R`Une exponentielle répond à la question : « $2$ exposant $3$, ça donne combien ? » Réponse : $8$. Le logarithme pose la question dans l'autre sens : « à quel exposant faut-il mettre $2$ pour obtenir $8$ ? » Réponse : $3$. On écrit $\log_2 8 = 3$. Un logarithme, c'est un **exposant**.`,
      },
      {
        kind: 'para',
        text: R`Voici le pont annoncé au début du chapitre. Au point [[#graphique-exponentielle]], tu as vu que $\exp_a$ est strictement croissante si $a > 1$, et strictement décroissante si $0 < a < 1$. Dans les deux cas, elle est strictement monotone : elle va toujours dans le même sens. Deux réels différents ont donc des images différentes : $\exp_a$ est **injective**. Au point [[#injective]], tu as vu qu'une fonction injective a une fonction réciproque.`,
      },
      {
        kind: 'definition',
        label: 'Fonction logarithme de base a',
        items: [
          R`Prends $a \in \mathbb{R}_0^+ \setminus \{1\}$. La **fonction logarithme de base** $a$, notée $\log_a$, est la réciproque de la fonction exponentielle de base $a$ : $\log_a : \mathbb{R}_0^+ \to \mathbb{R} : x \mapsto \log_a x$.`,
          R`Elle associe à tout réel $x$ plus grand que 0 l'exposant de la puissance de $a$ égale à $x$.`,
        ],
      },
      {
        kind: 'operationChain',
        direction: 'forward',
        nodes: [R`$3$`, R`$2^3 = 8$`, R`$3$`],
        operations: ['exp₂', 'log₂'],
      },
      {
        kind: 'definition',
        label: 'Relation de réciprocité',
        items: [
          R`Pour $a \in \mathbb{R}_0^+ \setminus \{1\}$, $x \in \mathbb{R}_0^+$ et $y \in \mathbb{R}$ : $y = \log_a x \iff x = a^y$.`,
          R`**Conséquences.** $a^{\log_a x} = x$ pour tout $x > 0$, et $\log_a\left(a^x\right) = x$ pour tout réel $x$. Les deux fonctions se défont l'une l'autre.`,
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — calculer un logarithme sans calculatrice',
        blocks: [
          { kind: 'para', text: R`Pour calculer $\log_a x$, cherche l'exposant $y$ tel que $a^y = x$.` },
          { kind: 'para', text: R`$\log_2 8 = 3$, car $2^3 = 8$.` },
          { kind: 'para', text: R`$\log_5 \dfrac{1}{25} = -2$, car $5^{-2} = \dfrac{1}{25}$.` },
          { kind: 'para', text: R`$\log_4 2 = \dfrac{1}{2}$, car $4^{\frac{1}{2}} = \sqrt{4} = 2$.` },
          { kind: 'para', text: R`$\log_{\frac{1}{3}} 9 = -2$, car $\left(\dfrac{1}{3}\right)^{-2} = 3^2 = 9$.` },
        ],
      },
      {
        kind: 'atelier',
        tag: 'log-exp-miroir-widget',
        label: 'Manipule toi-même — le miroir expₐ / logₐ',
        caption:
          'Fais glisser r : le point (r ; aʳ) sur expₐ a toujours son reflet (aʳ ; r) sur logₐ. Change la base a : le ' +
          'miroir marche pour toutes les bases. Coche « Afficher les tangentes » : elles sont symétriques elles aussi.',
      },
      { kind: 'subheading', text: 'Les deux logarithmes de la calculatrice' },
      {
        kind: 'definition',
        label: 'Logarithme décimal et logarithme népérien',
        items: [
          R`Le **logarithme décimal** est le logarithme de base 10. On écrit $\log_{10}$, ou simplement $\log$ : $y = \log x \iff x = 10^y$.`,
          R`Le **logarithme népérien** est le logarithme de base $e$, réciproque de $e^x$. On le note $\ln$ : $y = \ln x \iff x = e^y$. Donc $e^{\ln x} = x$ pour $x > 0$, et $\ln e^x = x$ pour tout réel $x$.`,
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — passer d’une écriture à l’autre',
        blocks: [
          { kind: 'para', text: R`$\log r = \dfrac{1}{2} \iff r = 10^{\frac{1}{2}} = \sqrt{10} \approx 3{,}162$.` },
          { kind: 'para', text: R`$\ln x = 3 \iff x = e^3 \approx 20{,}09$.` },
          { kind: 'para', text: R`$10^x = 7 \iff x = \log 7 \approx 0{,}845\,1$.` },
          { kind: 'para', text: R`$\ln 1 = 0$, car $e^0 = 1$ ; $\ln e = 1$, car $e^1 = e$ ; $\log 1\,000 = 3$, car $10^3 = 1\,000$.` },
        ],
      },
      {
        kind: 'historique',
        titre: 'Napier et Bürgi : deux inventeurs pour un seul outil',
        text: R`Vers 1600, astronomes et navigateurs passent des nuits à multiplier de très grands nombres à la main. L'Écossais **John Napier** (ou Neper) cherche à remplacer ces multiplications par des additions. En 1614, il publie ses premières **tables de logarithmes**. Le mot vient du grec : « logos », le rapport, et « arithmos », le nombre. Au même moment, en Suisse, l'horloger **Jost Bürgi** construit des tables de la même idée, chacun de son côté. Bürgi publie les siennes en 1620, trop tard pour la gloire.`,
        image: {
          src: '/images/historique/napier.jpg',
          alt: 'Portrait de John Napier',
          caption: 'John Napier (1550–1617), portrait d’époque.',
        },
      },
      {
        kind: 'application',
        titre: 'Compter l’information en bits',
        domaines: ['Informatique'],
        text: R`Un **bit** est une réponse « oui » ou « non ». Combien de bits faut-il pour distinguer $N$ possibilités ? Chaque bit coupe les possibilités en deux. Avec $k$ bits, on distingue $2^k$ cas. Il en faut donc $\log_2 N$. Huit couleurs demandent $\log_2 8 = 3$ bits. Un million de cas demandent environ $\log_2 10^6 \approx 19{,}9$ bits, donc 20 bits. Le logarithme de base 2 est l'outil de base de l'informatique.`,
        image: {
          src: '/images/application/punchcard.png',
          alt: 'Carte perforée, chaque trou codant un bit d’information',
          caption: 'Une carte perforée : chaque position codait un bit (trou ou pas de trou). Domaine public.',
        },
      },
    ],
  },
  {
    id: 'graphique-logarithme',
    number: 8,
    title: 'Le graphique d’une fonction logarithme',
    kicker: 'le reflet de aˣ : point (1 ; 0), asymptote x = 0',
    titreCourt: 'Graphique de logₐ',
    partie: 'Les logarithmes',
    essentiel: [
      R`Les graphiques de $\exp_a$ et de $\log_a$ sont symétriques par rapport à la droite $y = x$. Si $(r\,;s)$ est sur l'un, $(s\,;r)$ est sur l'autre.`,
      R`$\text{dom}\,\log_a = \mathbb{R}_0^+$, $\text{im}\,\log_a = \mathbb{R}$. La courbe passe par $(1\,;0)$ et la droite $x = 0$ est une **asymptote verticale**.`,
      R`Si $a > 1$, $\log_a$ est strictement croissante ; si $0 < a < 1$, elle est strictement décroissante.`,
    ],
    enTroisPhrases: [
      R`La courbe de $\log_a$ est le reflet de celle de $a^x$ dans le miroir $y = x$.`,
      R`Elle passe par $(1\,;0)$ et n'existe que pour $x > 0$.`,
      R`L'axe vertical est une asymptote verticale.`,
    ],
    cartes: [
      { question: R`Quel est le domaine de $\log_a$ ?`, reponse: R`$\mathbb{R}_0^+ = \,]0\,;+\infty[$.` },
      { question: R`Quel point ont en commun toutes les courbes $y = \log_a x$ ?`, reponse: R`Le point $(1\,;0)$, car $\log_a 1 = 0$.` },
      { question: R`$\lim\limits_{x \to 0^+} \ln x$ ?`, reponse: R`$-\infty$ : l'axe $x = 0$ est une asymptote verticale.` },
      { question: R`Quel est le domaine de $f(x) = \log_3(x - 1)$ ?`, reponse: R`$]1\,;+\infty[$, car il faut $x - 1 > 0$.` },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`$\exp_a$ et $\log_a$ sont réciproques. Leurs graphiques sont donc symétriques par rapport à la droite $y = x$ (point [[#reciproque]]). Toutes les propriétés de $\log_a$ se lisent dans le miroir.`,
      },
      {
        kind: 'illustrationGroup',
        items: [
          {
            kind: 'curvePlot',
            curves: [
              { fn: (x) => x, tone: 'faint' },
              { fn: (x) => Math.pow(0.5, x), tone: 'good', xMin: -1.7 },
              { fn: (x) => Math.log(x) / Math.log(0.5), tone: 'accent', xMin: 0.04 },
            ],
            xMin: -2.5,
            xMax: 3.2,
            xTicks: [-2, -1, 1, 2, 3],
            fixedYRange: { min: -2.5, max: 3.2 },
            grid: true,
            textLabels: [
              { x: -2.4, y: 2.6, text: 'y = 0,5ˣ', tone: 'good', anchor: 'start' },
              { x: 3.1, y: 2.5, text: 'y = x', tone: 'faint', anchor: 'end' },
              { x: 0.6, y: -2.1, text: 'y = log₀,₅ x', tone: 'accent', anchor: 'start' },
            ],
            points: [{ x: 1, y: 0, label: '(1 ; 0)', tone: 'accent', labelPos: 'above' }],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption: R`$0 < a < 1$ (ici $a = 0{,}5$) : $\log_a$ est strictement décroissante.`,
          },
          {
            kind: 'curvePlot',
            curves: [
              { fn: (x) => x, tone: 'faint' },
              { fn: (x) => Math.pow(2, x), tone: 'good', xMax: 1.6 },
              { fn: (x) => Math.log(x) / Math.log(2), tone: 'accent', xMin: 0.04 },
            ],
            xMin: -2.5,
            xMax: 3.2,
            xTicks: [-2, -1, 1, 2, 3],
            fixedYRange: { min: -2.5, max: 3.2 },
            grid: true,
            textLabels: [
              { x: 0.45, y: 2.9, text: 'y = 2ˣ', tone: 'good', anchor: 'end' },
              { x: 3.1, y: 2.5, text: 'y = x', tone: 'faint', anchor: 'end' },
              { x: 3.1, y: 1.1, text: 'y = log₂ x', tone: 'accent', anchor: 'end' },
            ],
            points: [
              { x: 0.8, y: Math.pow(2, 0.8), label: '(r ; s)', tone: 'good', labelPos: 'left' },
              { x: Math.pow(2, 0.8), y: 0.8, label: '(s ; r)', tone: 'accent', labelPos: 'below' },
            ],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption: R`$a > 1$ (ici $a = 2$) : $\log_a$ est strictement croissante. Le point $(r\,;s)$ de $2^x$ a pour reflet $(s\,;r)$ sur $\log_2$.`,
          },
        ],
      },
      {
        kind: 'featureTable',
        caption: 'Les caractéristiques de la fonction logarithme de base a.',
        headers: ['', '0 < a < 1', 'a > 1'],
        rows: [
          ['domaine', '$\\mathbb{R}_0^+$', '$\\mathbb{R}_0^+$'],
          ['image', '$\\mathbb{R}$', '$\\mathbb{R}$'],
          ['point commun', '$(1\\,;0)$', '$(1\\,;0)$'],
          ['asymptote', '$x = 0$', '$x = 0$'],
          ['sens de variation', 'strictement décroissante', 'strictement croissante'],
          ['limite en $0^+$', '$+\\infty$', '$-\\infty$'],
          ['limite en $+\\infty$', '$-\\infty$', '$+\\infty$'],
          ['concavité', 'tournée vers le haut (∪)', 'tournée vers le bas (∩)'],
        ],
      },
      {
        kind: 'intuition',
        label: 'Pourquoi le domaine s’arrête en 0',
        text: R`$\log_a x$ demande : « à quel exposant faut-il mettre $a$ pour obtenir $x$ ? » Or une puissance $a^y$ est toujours plus grande que 0. Aucun exposant ne donne 0 ou un nombre négatif. C'est pourquoi $\log_a x$ n'existe que pour $x > 0$. Dans le miroir, l'asymptote horizontale $y = 0$ de $a^x$ devient l'**asymptote verticale** $x = 0$ de $\log_a$.`,
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: (x) => Math.log(x) / Math.log(2), tone: 'accent', xMin: 0.03 },
            { fn: (x) => Math.log(x), tone: 'good', xMin: 0.03 },
            { fn: (x) => Math.log10(x), tone: 'bad', xMin: 0.03 },
          ],
          xMin: 0,
          xMax: 8,
          xTicks: [1, 2, 3, 4, 5, 6, 7],
          yTicks: [-2, -1, 1, 2, 3],
          fixedYRange: { min: -3, max: 3.3 },
          grid: true,
          verticalAsymptotes: [{ x: 0 }],
          textLabels: [
            { x: 7.9, y: 3.05, text: 'log₂ x', tone: 'accent', anchor: 'end' },
            { x: 7.9, y: 2.25, text: 'ln x', tone: 'good', anchor: 'end' },
            { x: 7.9, y: 0.6, text: 'log x', tone: 'bad', anchor: 'end' },
          ],
          points: [{ x: 1, y: 0, label: '(1 ; 0)', tone: 'accent', labelPos: 'above' }],
          xAxisLabel: 'x',
          yAxisLabel: 'y',
          caption: R`Trois logarithmes de base plus grande que 1 : $\log_2$, $\ln$ et $\log$. Ils passent tous par $(1\,;0)$. Plus la base est grande, plus la courbe est plate.`,
        },
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — domaine et graphique de log₃(x − 1)',
        blocks: [
          { kind: 'para', text: R`**Domaine.** Le logarithme demande un argument plus grand que 0 : $x - 1 > 0$, donc $x > 1$. $\text{dom}\,f = \,]1\,;+\infty[$.` },
          { kind: 'para', text: R`**Graphique.** C'est la courbe de $\log_3 x$ déplacée de 1 vers la droite. Le point $(1\,;0)$ devient $(2\,;0)$ : c'est la racine de $f$. L'asymptote $x = 0$ devient $x = 1$.` },
          { kind: 'para', text: R`**Comparaison.** $g(x) = \log_3 x - 1$ est la courbe de $\log_3 x$ descendue de 1. Son domaine reste $]0\,;+\infty[$ et sa racine est $x = 3$, car $\log_3 3 = 1$.` },
        ],
      },
      {
        kind: 'piege',
        text: R`$\log(x + 3)$ n'est pas $\log x + 3$. Dans $\log(x + 3)$, on ajoute 3 **avant** de prendre le logarithme : la courbe de $\log x$ va de 3 vers la gauche. Dans $\log x + 3$, on ajoute 3 **après** : elle monte de 3.`,
      },
    ],
  },
  {
    id: 'proprietes',
    number: 9,
    title: 'Les propriétés des logarithmes',
    kicker: 'un produit devient une somme ; le changement de base',
    titreCourt: 'Propriétés des logarithmes',
    partie: 'Les logarithmes',
    essentiel: [
      R`$\log_a 1 = 0$, $\log_a a = 1$, $\log_a a^r = r$ et $a^{\log_a x} = x$.`,
      R`Pour $x, y > 0$ : $\log_a(x \cdot y) = \log_a x + \log_a y$, $\log_a \dfrac{x}{y} = \log_a x - \log_a y$ et $\log_a x^r = r \cdot \log_a x$.`,
      R`**Changement de base** : $\log_a x = \dfrac{\log_b x}{\log_b a}$, en particulier $\log_a x = \dfrac{\ln x}{\ln a} = \dfrac{\log x}{\log a}$.`,
    ],
    enTroisPhrases: [
      R`Le logarithme change un produit en somme et un quotient en différence.`,
      R`Le logarithme d'une puissance vaut l'exposant fois le logarithme.`,
      R`Avec le changement de base, la calculatrice donne tout logarithme : $\log_a x = \dfrac{\ln x}{\ln a}$.`,
    ],
    cartes: [
      { question: R`Complète : $\log_a(x \cdot y) = \ldots$`, reponse: R`$\log_a x + \log_a y$, pour $x, y > 0$.` },
      { question: R`Complète : $\log_a x^r = \ldots$`, reponse: R`$r \cdot \log_a x$.` },
      { question: R`$\log(x + y)$ est-il égal à $\log x + \log y$ ?`, reponse: R`Non. La somme des logarithmes vient d'un **produit** : $\log x + \log y = \log(x \cdot y)$.` },
      { question: R`Calcule $\log_2 10$ à la calculatrice.`, reponse: R`$\log_2 10 = \dfrac{\log 10}{\log 2} = \dfrac{1}{\log 2} \approx 3{,}321\,9$.` },
    ],
    blocks: [
      {
        kind: 'intuition',
        label: 'L’astuce qui a rendu le logarithme indispensable',
        text: R`Multiplier deux grands nombres à la main est long. Les additionner est bien plus rapide. Or $10^2 \cdot 10^3 = 10^5$ : pour multiplier des puissances de 10, on **additionne** leurs exposants. Le logarithme est un exposant. Il transforme donc les produits en sommes. Pendant plus de trois siècles, c'est ainsi qu'on a fait les gros calculs.`,
      },
      {
        kind: 'definition',
        label: 'Propriétés immédiates',
        items: [
          R`Pour $a \in \mathbb{R}_0^+ \setminus \{1\}$, $x > 0$ et $r$ réel :`,
          R`**(1)** $\log_a 1 = 0$, car $a^0 = 1$. **(2)** $\log_a a = 1$, car $a^1 = a$.`,
          R`**(3)** $\log_a a^r = r$. **(4)** $a^{\log_a x} = x$. Ce sont les deux conséquences de la relation de réciprocité (point [[#logarithme]]).`,
        ],
      },
      {
        kind: 'methode',
        label: 'Les trois règles de calcul',
        items: [
          R`**Produit.** $\log_a(x \cdot y) = \log_a x + \log_a y$ : le logarithme d'un produit est la somme des logarithmes.`,
          R`**Puissance.** $\log_a x^r = r \cdot \log_a x$ : le logarithme d'une puissance est l'exposant fois le logarithme.`,
          R`**Quotient.** $\log_a \dfrac{x}{y} = \log_a x - \log_a y$ : le logarithme d'un quotient est une différence.`,
          R`Ces règles demandent $a \in \mathbb{R}_0^+ \setminus \{1\}$, $x > 0$, $y > 0$ et $r$ réel.`,
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — logarithme d’un produit',
        blocks: [
          { kind: 'para', text: R`On veut montrer que $\log_a(x \cdot y) = \log_a x + \log_a y$, pour $x, y > 0$. L'idée : écrire $x$ et $y$ comme des puissances de $a$.` },
          { kind: 'para', text: R`**Étape 1.** Par la propriété immédiate (4), $x = a^{\log_a x}$ et $y = a^{\log_a y}$. Donc $\log_a(x \cdot y) = \log_a\left(a^{\log_a x} \cdot a^{\log_a y}\right)$.` },
          { kind: 'para', text: R`**Étape 2.** On multiplie deux puissances de même base : on additionne les exposants (règle (1) des puissances). $\log_a(x \cdot y) = \log_a\left(a^{\log_a x + \log_a y}\right)$.` },
          { kind: 'para', text: R`**Étape 3.** Par la propriété immédiate (3), $\log_a a^r = r$. Donc $\log_a(x \cdot y) = \log_a x + \log_a y$. $\qquad \blacksquare$` },
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — logarithme d’une puissance',
        blocks: [
          { kind: 'para', text: R`On veut montrer que $\log_a x^r = r \cdot \log_a x$, pour $x > 0$ et $r$ réel.` },
          { kind: 'para', text: R`**Étape 1.** Par la propriété immédiate (4), $x = a^{\log_a x}$. Donc $\log_a x^r = \log_a\left(\left(a^{\log_a x}\right)^r\right)$.` },
          { kind: 'para', text: R`**Étape 2.** La puissance d'une puissance multiplie les exposants (règle (4) des puissances). $\log_a x^r = \log_a\left(a^{r \cdot \log_a x}\right)$.` },
          { kind: 'para', text: R`**Étape 3.** Par la propriété immédiate (3), on retrouve l'exposant : $\log_a x^r = r \cdot \log_a x$. $\qquad \blacksquare$` },
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — logarithme d’un quotient',
        blocks: [
          { kind: 'para', text: R`On veut montrer que $\log_a \dfrac{x}{y} = \log_a x - \log_a y$, pour $x, y > 0$.` },
          { kind: 'para', text: R`**Étape 1.** Par la propriété immédiate (4) : $\log_a \dfrac{x}{y} = \log_a \dfrac{a^{\log_a x}}{a^{\log_a y}}$.` },
          { kind: 'para', text: R`**Étape 2.** On divise deux puissances de même base : on soustrait les exposants (règle (2) des puissances). $\log_a \dfrac{x}{y} = \log_a\left(a^{\log_a x - \log_a y}\right)$.` },
          { kind: 'para', text: R`**Étape 3.** Par la propriété immédiate (3) : $\log_a \dfrac{x}{y} = \log_a x - \log_a y$. $\qquad \blacksquare$` },
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — utiliser les trois règles',
        blocks: [
          { kind: 'para', text: R`On sait que $\log 2 \approx 0{,}301$ et $\log 5 \approx 0{,}699$. On calcule sans calculatrice.` },
          { kind: 'para', text: R`**Produit.** $\log 500 = \log(5 \cdot 100)$ $= \log 5 + \log 100$ $\approx 0{,}699 + 2 = 2{,}699$.` },
          { kind: 'para', text: R`**Puissance.** $\log 32 = \log 2^5 = 5 \cdot \log 2$ $\approx 5 \cdot 0{,}301 = 1{,}505$.` },
          { kind: 'para', text: R`**Quotient.** $\ln \dfrac{e^2}{5} = \ln e^2 - \ln 5$ $= 2 - \ln 5$ $\approx 2 - 1{,}609\,4 = 0{,}390\,6$.` },
        ],
      },
      {
        kind: 'piege',
        text: R`$\log(x + y)$ n'est **pas** $\log x + \log y$. La somme de deux logarithmes vient d'un **produit**. De même, $\dfrac{\log x}{\log y}$ n'est pas $\log \dfrac{x}{y}$. Exemple : $\log(10 + 10) = \log 20 \approx 1{,}301$, alors que $\log 10 + \log 10 = 2$.`,
      },
      {
        kind: 'attention',
        label: 'Des arguments plus grands que 0',
        text: R`Les règles ne valent que si chaque logarithme existe. $\ln x^2 = 2\ln x$ est vrai pour $x > 0$ seulement. Pour $x = -3$, $\ln (-3)^2 = \ln 9$ existe, mais $2\ln(-3)$ n'existe pas.`,
      },
      {
        kind: 'application',
        titre: 'Deux avions ne font pas deux fois plus de bruit',
        domaines: ['Physique', 'Santé'],
        text: R`Le niveau sonore se mesure en **décibels** (dB) : $L = 10 \cdot \log \dfrac{I}{I_0}$. Ici, $I$ est l'intensité du son et $I_0$ le plus petit son que l'oreille entend. Que se passe-t-il si deux avions identiques décollent ensemble ? L'intensité double. Par la règle du produit, $10 \cdot \log(2 \cdot X) = 10 \cdot \log 2 + 10 \cdot \log X$. Le niveau n'augmente que de $10 \cdot \log 2 \approx 3$ dB : 120 dB deviennent environ 123 dB. Un son cent fois plus intense, lui, ajoute $10 \cdot \log 100 = 20$ dB.`,
      },
      { kind: 'subheading', text: 'Changement de base' },
      {
        kind: 'definition',
        label: 'Changement de base',
        items: [
          R`Pour $a, b \in \mathbb{R}_0^+ \setminus \{1\}$ et $x > 0$ : $\log_a x = \dfrac{\log_b x}{\log_b a}$.`,
          R`En particulier, avec les bases de la calculatrice : $\log_a x = \dfrac{\log x}{\log a}$ et $\log_a x = \dfrac{\ln x}{\ln a}$.`,
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — changement de base',
        blocks: [
          { kind: 'para', text: R`On veut montrer que $\log_a x = \dfrac{\log_b x}{\log_b a}$. On pose $y = \log_a x$.` },
          { kind: 'para', text: R`**Étape 1.** Par la relation de réciprocité, $y = \log_a x$ veut dire $a^y = x$.` },
          { kind: 'para', text: R`**Étape 2.** Deux nombres égaux ont le même logarithme de base $b$ : $\log_b a^y = \log_b x$. On peut aussi revenir en arrière, car les fonctions logarithmes sont injectives.` },
          { kind: 'para', text: R`**Étape 3.** Par la règle du logarithme d'une **puissance** : $y \cdot \log_b a = \log_b x$.` },
          { kind: 'para', text: R`**Étape 4.** On divise les deux côtés par $\log_b a$, qui n'est pas nul car $a \neq 1$ : $y = \dfrac{\log_b x}{\log_b a}$. Comme $y = \log_a x$, on a bien $\log_a x = \dfrac{\log_b x}{\log_b a}$. $\qquad \blacksquare$` },
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — un logarithme à la calculatrice',
        blocks: [
          { kind: 'para', text: R`$\log_2 10 = \dfrac{\log 10}{\log 2} = \dfrac{1}{\log 2} \approx 3{,}321\,9$.` },
          { kind: 'para', text: R`$\log_3 50 = \dfrac{\ln 50}{\ln 3} \approx \dfrac{3{,}912\,0}{1{,}098\,6} \approx 3{,}560\,9$. Contrôle : $3^{3{,}560\,9} \approx 50$.` },
          { kind: 'para', text: R`$\log_5 0{,}2 = \dfrac{\log 0{,}2}{\log 5} = -1$. C'était prévisible : $5^{-1} = 0{,}2$.` },
        ],
      },
      {
        kind: 'historique',
        titre: 'Briggs et le choix de la base 10',
        text: R`Les tables de Napier n'utilisaient pas la base 10, ce qui compliquait les calculs. En 1615, le professeur anglais **Henry Briggs** se rend en Écosse pour le rencontrer. Ils décident de tout recalculer avec la base 10 : c'est le **logarithme décimal**. En 1624, Briggs publie une table des logarithmes décimaux de 30 000 nombres, avec 14 décimales, calculés à la main. Le changement de base de ce point montre pourquoi une seule table suffit : tous les logarithmes s'en déduisent.`,
        image: {
          src: '/images/historique/briggs.jpg',
          alt: 'Portrait de Henry Briggs',
          caption: 'Henry Briggs (1561–1630), portrait d’époque.',
        },
      },
      {
        kind: 'entrainement',
        title: 'Propriétés du logarithme',
        generatorId: '64gen4',
        description: [
          'Calcule des logarithmes sans calculatrice, développe ou réduis une expression avec les règles du produit, du quotient et de la puissance, et change de base.',
        ],
        chantier: '6e-4h',
        whereLabel: '6e (4h) → « 1. Fonctions exponentielles et logarithmes »',
      },
    ],
  },
  {
    id: 'equations',
    number: 10,
    title: 'Équations exponentielles et logarithmiques',
    kicker: 'même base, substitution, logarithme des deux côtés, condition d’existence',
    titreCourt: 'Équations',
    partie: 'Les logarithmes',
    essentiel: [
      R`Une exponentielle est injective : $a^u = a^v \iff u = v$. Un logarithme aussi : $\log_a u = \log_a v \iff u = v$, pour $u, v > 0$.`,
      R`Pour isoler un exposant, prends le logarithme des deux côtés : $a^x = b \iff x = \log_a b = \dfrac{\ln b}{\ln a}$ (avec $b > 0$).`,
      R`Dans une équation logarithmique, écris d'abord la **condition d'existence** (arguments plus grands que 0), puis vérifie chaque solution.`,
    ],
    enTroisPhrases: [
      R`Pour résoudre, on rend les bases égales ou on prend un logarithme des deux côtés.`,
      R`Si $a^x$ et son carré apparaissent, on pose $t = a^x$, avec $t > 0$.`,
      R`Avec des logarithmes, on écrit d'abord la condition d'existence, puis on vérifie.`,
    ],
    cartes: [
      { question: R`Résous $2^x = 32$.`, reponse: R`$2^x = 2^5$, donc $x = 5$.` },
      { question: R`Résous $e^x = 7$.`, reponse: R`$x = \ln 7 \approx 1{,}946$.` },
      { question: R`On pose $t = e^x$ et on trouve $t = -4$. Que fais-tu ?`, reponse: R`On rejette $t = -4$ : $e^x$ est toujours strictement positif.` },
      { question: R`Quelle est la condition d'existence de $\ln x + \ln(x - 2)$ ?`, reponse: R`$x > 0$ et $x - 2 > 0$, donc $x > 2$.` },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`Dans une **équation exponentielle**, l'inconnue est dans un exposant. Dans une **équation logarithmique**, elle est dans un logarithme. Trois méthodes servent à les résoudre. Toutes reposent sur la même idée : une exponentielle et un logarithme sont injectifs (points [[#injective,#logarithme]]).`,
      },
      {
        kind: 'methode',
        label: 'Méthode 1 — écrire les deux côtés avec la même base',
        items: [
          R`Écris chaque côté comme une puissance de la même base $a$.`,
          R`Comme $\exp_a$ est injective, $a^u = a^v \iff u = v$ : égale les exposants.`,
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — mettre une puissance en évidence',
        blocks: [
          { kind: 'para', text: R`Résous $2^{x+2} + 2^{x+1} = 24$.` },
          { kind: 'para', text: R`Par la règle (1) des puissances, $2^{x+2} = 2^x \cdot 2^2$ et $2^{x+1} = 2^x \cdot 2$. On met $2^x$ en évidence : $2^x(4 + 2) = 24$.` },
          { kind: 'para', text: R`Donc $6 \cdot 2^x = 24$, puis $2^x = 4 = 2^2$. On égale les exposants : $x = 2$.` },
          { kind: 'para', text: R`**Contrôle.** $2^4 + 2^3 = 16 + 8 = 24$. $S = \{2\}$.` },
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — même base e',
        blocks: [
          { kind: 'para', text: R`Résous $e^{2x-1} - \dfrac{1}{e^3} = 0$.` },
          { kind: 'para', text: R`On isole : $e^{2x-1} = \dfrac{1}{e^3} = e^{-3}$. On égale les exposants : $2x - 1 = -3$, donc $x = -1$. $S = \{-1\}$.` },
        ],
      },
      {
        kind: 'methode',
        label: 'Méthode 2 — poser t = aˣ',
        items: [
          R`Si l'équation contient $a^x$ et $a^{2x} = \left(a^x\right)^2$, pose $t = a^x$. Tu obtiens une équation du second degré en $t$.`,
          R`Résous-la, puis **rejette** toute solution $t \leq 0$ : $a^x$ est toujours plus grand que 0.`,
          R`Pour chaque $t > 0$ qui reste, résous $a^x = t$.`,
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — substitution t = eˣ',
        blocks: [
          { kind: 'para', text: R`Résous $e^{2x} + 2e^x - 8 = 0$.` },
          { kind: 'para', text: R`On pose $t = e^x$. L'équation devient $t^2 + 2t - 8 = 0$. $\Delta = 4 + 32 = 36$, donc $t = \dfrac{-2 \pm 6}{2}$ : $t = 2$ ou $t = -4$.` },
          { kind: 'para', text: R`$t = -4$ est rejeté : $e^x = -4$ est impossible. Il reste $e^x = 2$, donc $x = \ln 2 \approx 0{,}693$. $S = \{\ln 2\}$.` },
        ],
      },
      {
        kind: 'methode',
        label: 'Méthode 3 — prendre le logarithme des deux côtés',
        items: [
          R`Isole la puissance : écris l'équation sous la forme $a^{u} = b$, avec $b > 0$.`,
          R`Prends le logarithme des deux côtés ($\ln$ ou $\log$), puis utilise la règle de la puissance pour faire descendre l'exposant.`,
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — isoler la puissance, puis prendre ln',
        blocks: [
          { kind: 'para', text: R`Résous $5e^{2-x} + 3 = 18$.` },
          { kind: 'para', text: R`On isole : $5e^{2-x} = 15$, donc $e^{2-x} = 3$.` },
          { kind: 'para', text: R`On prend $\ln$ des deux côtés : $2 - x = \ln 3$. Donc $x = 2 - \ln 3 \approx 0{,}901\,4$. $S = \{2 - \ln 3\}$.` },
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — deux bases différentes',
        blocks: [
          { kind: 'para', text: R`Résous $2^{x+1} = 3^{x-1}$.` },
          { kind: 'para', text: R`Les deux côtés sont plus grands que 0. On prend $\ln$ : $(x + 1)\ln 2 = (x - 1)\ln 3$.` },
          { kind: 'para', text: R`On développe et on regroupe les termes en $x$ : $x\ln 2 + \ln 2 = x\ln 3 - \ln 3$, donc $x(\ln 3 - \ln 2) = \ln 2 + \ln 3$.` },
          { kind: 'para', text: R`Par les règles du produit et du quotient : $x = \dfrac{\ln 6}{\ln 1{,}5} \approx 4{,}419\,0$. $S = \left\{\dfrac{\ln 6}{\ln 1{,}5}\right\}$.` },
        ],
      },
      {
        kind: 'astuce',
        label: '💡 Reconnaître l’impossible',
        text: R`$3 \cdot 2^x + 5 = 0$ n'a aucune solution. En effet, $3 \cdot 2^x + 5$ est une somme de nombres plus grands que 0 : elle ne vaut jamais 0. De même, $e^x = -1$ est impossible.`,
      },
      { kind: 'subheading', text: 'Équations logarithmiques : la condition d’existence d’abord' },
      {
        kind: 'methode',
        label: 'Méthode — résoudre une équation logarithmique',
        items: [
          R`Écris la **condition d'existence** : chaque argument doit être plus grand que 0. Si l'inconnue est dans la base, la base doit être plus grande que 0 et différente de 1.`,
          R`Regroupe les logarithmes avec les règles du point [[#proprietes]], puis utilise $\log_a u = \log_a v \iff u = v$, ou $\log_a u = c \iff u = a^c$.`,
          R`Résous, puis **garde seulement** les solutions qui respectent la condition d'existence.`,
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — l’inconnue dans la base',
        blocks: [
          { kind: 'para', text: R`Résous $\log_x 9 = 2$.` },
          { kind: 'para', text: R`**Condition d'existence.** La base doit vérifier $x > 0$ et $x \neq 1$.` },
          { kind: 'para', text: R`Par la relation de réciprocité, $x^2 = 9$, donc $x = 3$ ou $x = -3$. Seul $3$ respecte la condition d'existence. $S = \{3\}$.` },
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — regrouper, puis vérifier la condition d’existence',
        blocks: [
          { kind: 'para', text: R`Résous $\ln x + \ln(x - 2) = \ln 3$.` },
          { kind: 'para', text: R`**Condition d'existence.** $x > 0$ et $x - 2 > 0$, donc $x > 2$.` },
          { kind: 'para', text: R`Par la règle du produit : $\ln\big(x(x - 2)\big) = \ln 3$, donc $x^2 - 2x = 3$, soit $x^2 - 2x - 3 = 0$. $\Delta = 16$ : $x = 3$ ou $x = -1$.` },
          { kind: 'para', text: R`$x = -1$ ne respecte pas $x > 2$ : on le rejette. $S = \{3\}$.` },
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — une propriété d’abord, puis le second degré',
        blocks: [
          { kind: 'para', text: R`Résous $2\ln 2 + \ln(x^2 - 1) = \ln(6x)$.` },
          { kind: 'para', text: R`**Condition d'existence.** $x^2 - 1 > 0$ et $6x > 0$, donc $x > 1$.` },
          { kind: 'para', text: R`$2\ln 2 = \ln 4$, puis la règle du produit : $\ln\big(4(x^2 - 1)\big) = \ln(6x)$. Donc $4x^2 - 4 = 6x$, soit $4x^2 - 6x - 4 = 0$.` },
          { kind: 'para', text: R`$\Delta = 36 + 64 = 100$ : $x = \dfrac{6 \pm 10}{8}$, donc $x = 2$ ou $x = -\dfrac{1}{2}$. Seul $2$ respecte la condition. $S = \{2\}$.` },
        ],
      },
      {
        kind: 'piege',
        text: R`$\ln x + \ln(x - 2)$ n'existe que pour $x > 2$. Mais $\ln\big(x(x-2)\big)$ existe aussi pour $x < 0$. En regroupant, on agrandit le domaine : une fausse solution peut apparaître. C'est pourquoi on écrit la condition d'existence **avant** de regrouper.`,
      },
      {
        kind: 'atelier',
        tag: 'solution-parasite-log-widget',
        label: 'Manipule toi-même — d’où vient la fausse solution ?',
        caption:
          'Compare l’équation de départ et sa forme regroupée. Là où les deux existent, leurs courbes sont les mêmes. La ' +
          'forme regroupée existe aussi sur une autre branche : la droite y = k la coupe là une deuxième fois. La condition ' +
          'd’existence de départ suffit à écarter ce point.',
      },
      {
        kind: 'entrainement',
        title: 'Équations exponentielles et logarithmiques',
        generatorId: '64gen5',
        description: [
          'Résous des équations exponentielles (même base, substitution, logarithme des deux côtés) et logarithmiques, en écrivant la condition d’existence.',
        ],
        chantier: '6e-4h',
        whereLabel: '6e (4h) → « 1. Fonctions exponentielles et logarithmes »',
      },
      {
        kind: 'entrainement',
        title: 'Détective d’erreurs : exponentielles et logarithmes',
        generatorId: '64gen14',
        description: [
          'Une résolution d’élève contient une erreur : trouve la ligne fausse et dis quelle règle a été mal utilisée.',
        ],
        chantier: '6e-4h',
        whereLabel: '6e (4h) → « 1. Fonctions exponentielles et logarithmes »',
      },
    ],
  },
  {
    id: 'problemes',
    number: 11,
    title: 'Problèmes : l’inconnue dans l’exposant',
    kicker: 'doublement, dépréciation, demi-vie : le logarithme donne la durée',
    titreCourt: 'Problèmes',
    partie: 'Les logarithmes',
    essentiel: [
      R`Une grandeur qui augmente de $p$ % par période suit $Q(t) = Q_0 \cdot \left(1 + \dfrac{p}{100}\right)^t$ ; si elle diminue, $Q(t) = Q_0 \cdot \left(1 - \dfrac{p}{100}\right)^t$.`,
      R`Pour trouver une **durée**, isole la puissance, puis prends le logarithme : $r^t = k \iff t = \dfrac{\ln k}{\ln r}$.`,
      R`La **demi-vie** est la durée au bout de laquelle il reste la moitié : pour $N(t) = N_0 \cdot e^{-\lambda t}$, elle vaut $\dfrac{\ln 2}{\lambda}$.`,
    ],
    enTroisPhrases: [
      R`Une hausse de $p$ % par période multiplie la grandeur par $1 + \dfrac{p}{100}$.`,
      R`Pour trouver une durée, on isole la puissance, puis on prend le logarithme.`,
      R`La demi-vie est la durée au bout de laquelle il reste la moitié.`,
    ],
    cartes: [
      { question: R`Une valeur baisse de 15 % par an. Par quel nombre est-elle multipliée chaque année ?`, reponse: R`Par $0{,}85$.` },
      { question: R`Au bout de combien d'années un capital placé à 2,5 % par an double-t-il ?`, reponse: R`$1{,}025^t = 2$, donc $t = \dfrac{\ln 2}{\ln 1{,}025} \approx 28{,}07$ : après 29 ans.` },
      { question: R`Donne la demi-vie de $N(t) = N_0 \cdot e^{-\lambda t}$.`, reponse: R`$T = \dfrac{\ln 2}{\lambda}$.` },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`Placements, prix qui baissent, médicaments qui s'éliminent, atomes qui se désintègrent : ces situations suivent un modèle exponentiel. Souvent, la question est « au bout de combien de temps ? ». L'inconnue est alors dans l'exposant, et le logarithme la fait descendre.`,
      },
      {
        kind: 'definition',
        label: 'Modèle exponentiel',
        items: [
          R`Une grandeur vaut $Q_0$ au départ et change de $p$ % par période. Après $t$ périodes : $Q(t) = Q_0 \cdot r^t$.`,
          R`Hausse de $p$ % : $r = 1 + \dfrac{p}{100}$, plus grand que 1. Baisse de $p$ % : $r = 1 - \dfrac{p}{100}$, entre 0 et 1.`,
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — combien d’années pour doubler ?',
        blocks: [
          { kind: 'para', text: R`On place 1 000 € à intérêts composés, au taux de 2,5 % par an. Au bout de combien d'années le capital aura-t-il doublé ?` },
          { kind: 'para', text: R`**Modèle.** $C(t) = 1\,000 \cdot 1{,}025^t$. On cherche $t$ tel que $1\,000 \cdot 1{,}025^t = 2\,000$, soit $1{,}025^t = 2$.` },
          { kind: 'para', text: R`**Logarithme.** On prend $\ln$ des deux côtés : $t \cdot \ln 1{,}025 = \ln 2$, donc $t = \dfrac{\ln 2}{\ln 1{,}025} \approx 28{,}07$.` },
          { kind: 'para', text: R`**Conclusion.** Les intérêts sont versés une fois par an. Après 28 ans, le capital vaut environ 1 996,50 € ; après 29 ans, environ 2 046,41 €. Il double donc au cours de la 29e année.` },
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — une voiture qui perd de la valeur',
        blocks: [
          { kind: 'para', text: R`Une voiture neuve coûte 24 000 €. Elle perd 15 % de sa valeur chaque année.` },
          { kind: 'para', text: R`**Modèle.** $V(t) = 24\,000 \cdot 0{,}85^t$. Après 10 ans : $V(10) = 24\,000 \cdot 0{,}85^{10} \approx 4\,725$ €.` },
          { kind: 'para', text: R`**Quand vaudra-t-elle moins de 6 000 € ?** On résout $0{,}85^t = \dfrac{6\,000}{24\,000} = 0{,}25$ : $t = \dfrac{\ln 0{,}25}{\ln 0{,}85} \approx 8{,}53$.` },
          { kind: 'para', text: R`Après 8 ans, elle vaut encore environ 6 540 € ; après 9 ans, environ 5 559 €. Elle passe sous 6 000 € au cours de la 9e année.` },
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — demi-vie du césium 137',
        blocks: [
          { kind: 'para', text: R`Un élément radioactif se désintègre selon $N(t) = N_0 \cdot e^{-\lambda t}$. $N_0$ est le nombre d'atomes au départ et $\lambda$ un nombre plus grand que 0. La **demi-vie** $T$ est la durée au bout de laquelle il reste la moitié des atomes.` },
          { kind: 'para', text: R`**Formule.** $N_0 \cdot e^{-\lambda T} = \dfrac{N_0}{2}$ donne $e^{-\lambda T} = \dfrac{1}{2}$, donc $-\lambda T = \ln \dfrac{1}{2} = -\ln 2$, puis $T = \dfrac{\ln 2}{\lambda}$.` },
          { kind: 'para', text: R`**Césium 137.** Sa demi-vie vaut 30 ans, donc $\lambda = \dfrac{\ln 2}{30} \approx 0{,}023\,1$ par an.` },
          { kind: 'para', text: R`**Quand 99 % auront-ils disparu ?** Il reste 1 % : $e^{-\lambda t} = 0{,}01$, donc $t = \dfrac{\ln 100}{\lambda} = \dfrac{30 \cdot \ln 100}{\ln 2} \approx 199{,}3$ ans. Il faut environ deux siècles.` },
        ],
      },
      {
        kind: 'astuce',
        label: '💡 Remonter le temps',
        text: R`Un nénuphar double de surface chaque jour et couvre tout l'étang au bout de 80 jours. Quand en couvre-t-il le huitième ? Un jour plus tôt, il couvre la moitié ; deux jours plus tôt, le quart ; trois jours plus tôt, le huitième. C'est donc le 77e jour. Pas besoin de calcul : reculer de $k$ périodes divise par $2^k$.`,
      },
      {
        kind: 'application',
        titre: 'Dater un os avec le carbone 14',
        domaines: ['Archéologie', 'Physique'],
        text: R`Tout être vivant contient un peu de carbone 14, un carbone radioactif. À sa mort, ce carbone 14 n'est plus renouvelé : il se désintègre, avec une demi-vie d'environ 5 730 ans. En mesurant ce qui reste, on calcule l'âge. Un os contient encore 30 % de son carbone 14 de départ. On résout $0{,}5^{\frac{t}{5\,730}} = 0{,}3$ : $t = 5\,730 \cdot \dfrac{\ln 0{,}3}{\ln 0{,}5} \approx 9\,950$ ans. L'animal est mort il y a près de 10 000 ans.`,
      },
      {
        kind: 'atelier',
        tag: 'datation-carbone14-widget',
        label: 'Manipule toi-même — dater un reste organique',
        caption:
          'Règle le pourcentage de carbone 14 encore présent : l’âge se lit sur la courbe et se calcule avec ln. Chaque ' +
          'palier en pointillés est une demi-vie : la quantité est divisée par 2 tous les 5 730 ans. Avec 30 %, tu ' +
          'retrouves l’encadré ci-dessus.',
      },
      {
        kind: 'entrainement',
        title: 'Problèmes de croissance exponentielle',
        generatorId: '64gen11',
        description: [
          'Écris le modèle d’une grandeur qui augmente ou diminue d’un même pourcentage, calcule une valeur, puis trouve une durée avec un logarithme.',
        ],
        chantier: '6e-4h',
        whereLabel: '6e (4h) → « 1. Fonctions exponentielles et logarithmes »',
      },
    ],
  },
]
