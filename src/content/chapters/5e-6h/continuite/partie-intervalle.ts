import type { ChapterSection, FormulaireGroupe } from '../../../types'
import { morceauxOscillants } from './partie-point'

/**
 * 5e (6h) — Continuité, partie « Continuité sur un intervalle » (points 3 à 5).
 * Manuel du professeur, chapitre « Continuité » : exploration 3 p. 183, synthèses 3 à 5 p. 186–188, exercices 3, 4,
 * 7 à 11 p. 189–192. Décisions du professeur (06/12/2026) : un point par synthèse ; dichotomie (exploration 3,
 * exercice 8) ; contre-exemple de la figure 3 (continuité exigée sur [a ; b] FERMÉ). L'exercice 3 (propriétés) est au
 * point 5 : il se démontre avec le théorème de Bolzano. Cartes : 56gen77, 56gen78, 56gen79 (56gen81, quiz, dans la
 * synthèse). Erreurs du manuel non recopiées : p. 188, remarque 4 « théorèmes 5.4 et 5.5 » (→ les deux théorèmes de ce
 * point, 5.5 et 5.6) ; exercice 8 b (x³ − ∛x a pour zéro positif 1 EXACTEMENT : pas besoin de dichotomie) ; exercice 8 d
 * (x² + 1 + ∛(x²) ≥ 1 : aucune racine). Nombres recalculés : `scratchpad/c56-continuite/cours/calculs.py`.
 */

const R = String.raw

/** E(x) = partie entière ; D(x) = x − E(x). */
const E = (x: number) => Math.floor(x)
/** Marches de E sur [−3 ; 4[ : [n ; n + 1[ à la hauteur n. */
const MARCHES_E = [-3, -2, -1, 0, 1, 2, 3]

/** Exploration 3 : f(x) = x⁵ + x³ + 1. */
const fExplo = (x: number) => x ** 5 + x ** 3 + 1

export const sectionsIntervalle: ChapterSection[] = [
  // ═══════════════════════════════════════════════════════════════════════════════════════════
  // Point 3 — synthèse 3 (déf. 5.3, √(1 − x²) sur [−1 ; 1], fig. 1), opérations (synthèse 1, remarque 2, et son
  // exemple), exercice 7 (polynômes et rationnelles), exercice 4 a–e (domaine de continuité d'une fonction par morceaux).
  {
    id: 'continuite-intervalle',
    number: 3,
    title: 'Continuité sur un intervalle',
    kicker: 'continue en tout réel de I ; √(1 − x²) sur [−1 ; 1] ; sommes, produits, quotients, composées ; polynômes',
    titreCourt: 'Sur un intervalle',
    partie: 'Continuité sur un intervalle',
    essentiel: [
      R`$f$ est **continue sur un intervalle** $I \subset \mathrm{dom}\, f$ si elle est continue en tout réel de $I$.`,
      R`Sommes, produits, quotients et composées de fonctions continues sont continus. Les polynômes et les fonctions rationnelles sont partout continus.`,
      R`Pour une fonction par morceaux, chaque morceau est continu sur son intervalle : on étudie seulement les points de raccord.`,
    ],
    enTroisPhrases: [
      R`Une fonction est **continue sur un intervalle** si elle est continue en chacun de ses réels.`,
      R`Les opérations sur des fonctions continues donnent encore des fonctions continues.`,
      R`Pour une fonction par morceaux, il reste à vérifier chaque point de raccord.`,
    ],
    cartes: [
      {
        question: R`La fonction $x \mapsto \sqrt{1 - x^2}$ est-elle continue sur $[-1\,;1]$ ?`,
        reponse: R`Oui. C'est la composée d'un polynôme et de la racine carrée, et $[-1\,;1]$ est son domaine.`,
      },
      {
        question: R`Pourquoi une fonction rationnelle est-elle partout continue ?`,
        reponse: R`C'est un quotient de deux polynômes, qui sont continus. Un quotient de fonctions continues est continu là où le dénominateur n'est pas nul.`,
      },
      {
        question: R`$f(x) = x\sin\dfrac{1}{x}$ si $x \neq 0$ et $f(0) = 0$. Quel est $\mathrm{dom}_c f$ ?`,
        reponse: R`$\mathbb{R}$ : par le théorème du sandwich, $-|x| \leq f(x) \leq |x|$ donne une limite $0 = f(0)$ en $0$.`,
      },
      {
        question: R`La fonction $x \mapsto \dfrac{1}{x}$ est-elle continue sur $[-1\,;1]$ ?`,
        reponse: R`Non : $[-1\,;1]$ n'est pas inclus dans son domaine, car $0$ n'en fait pas partie.`,
      },
    ],
    utilise: [
      {
        cible: '5e-6h/limites-et-asymptotes#regles-calcul',
        poids: 'utile',
        rappel: R`La limite d'une somme, d'un produit ou d'un quotient se calcule à partir des limites de chaque fonction, sauf devant une forme indéterminée.`,
      },
      {
        cible: '5e-6h/limites-et-asymptotes#sandwich-comparaison',
        poids: 'utile',
        rappel: R`Si $g(x) \leq f(x) \leq h(x)$ près de $a$, et si $g$ et $h$ ont la même limite $L$ en $a$, alors $f$ a aussi la limite $L$ en $a$.`,
      },
      {
        cible: '5e-6h/limites-et-asymptotes#binome-conjugue',
        poids: 'utile',
        rappel: R`Devant une forme $\dfrac{0}{0}$ avec des racines carrées, on multiplie en haut et en bas par l'expression conjuguée : $(\sqrt{u} - \sqrt{v})(\sqrt{u} + \sqrt{v}) = u - v$.`,
      },
    ],
    blocks: [
      {
        kind: 'definition',
        label: 'Continuité sur un intervalle',
        items: [
          R`Soit $f$ une fonction de $\mathbb{R}$ dans $\mathbb{R}$, et $I$ un intervalle inclus dans $\mathrm{dom}\, f$.`,
          R`$f$ est **continue sur** $I$ si $f$ est continue en tout réel de $I$.`,
        ],
      },
      {
        kind: 'para',
        text: R`Exemple : la fonction $f(x) = \sqrt{1 - x^2}$ est continue sur $[-1\,;1]$. Son graphique est un demi-cercle de rayon $1$.`,
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'curvePlot',
          curves: [{ fn: (x) => Math.sqrt(Math.max(0, 1 - x * x)), tone: 'accent', xMin: -1, xMax: 1 }],
          xMin: -1.6,
          xMax: 1.6,
          xTicks: [-1, 1],
          yTicks: [],
          fixedYRange: { min: -0.5, max: 1.3 },
          points: [
            { x: -1, y: 0, label: '', tone: 'accent' },
            { x: 1, y: 0, label: '', tone: 'accent' },
          ],
          xAxisLabel: 'x',
          yAxisLabel: 'y',
          caption: R`$f(x) = \sqrt{1 - x^2}$ est définie et continue sur $[-1\,;1]$ : son graphique est un demi-cercle, sans saut`,
        },
      },
      {
        kind: 'para',
        text: R`Que se passe-t-il aux bornes $-1$ et $1$ ? En $-1$, seuls les $x$ à droite de $-1$ sont dans le domaine. La limite ne regarde que ces $x$. Elle vaut $0 = f(-1)$ : $f$ est continue en $-1$. De même en $1$.`,
      },
      {
        kind: 'para',
        text: R`Comme $[-1\,;1]$ est son domaine, la fonction $f$ est partout continue.`,
      },
      { kind: 'subheading', text: 'Opérations sur les fonctions continues' },
      {
        kind: 'definition',
        label: 'Sommes, produits, quotients et composées',
        items: [
          R`Si $f$ et $g$ sont continues en $a$, alors $f + g$, $f - g$ et $f \cdot g$ sont continues en $a$.`,
          R`Si de plus $g(a) \neq 0$, alors $\dfrac{f}{g}$ est continue en $a$.`,
          R`Si $f$ est continue en $a$ et $g$ continue en $f(a)$, alors $g \circ f$ est continue en $a$.`,
          R`Donc des sommes, produits, quotients et composées de fonctions partout continues sont partout continues.`,
        ],
      },
      {
        kind: 'para',
        text: R`Les sommes, produits et quotients sont démontrés au point [[#critere-epsilon-delta]], dans « Pour aller plus loin ». Voici la composée.`,
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — la composée de deux fonctions continues est continue',
        blocks: [
          {
            kind: 'para',
            text: R`On suppose $f$ continue en $a$ et $g$ continue en $b = f(a)$. Montrons que $g \circ f$ est continue en $a$.`,
          },
          {
            kind: 'para',
            text: R`**Étape 1 — partir de la fin.** Soit $\varepsilon > 0$. Comme $g$ est continue en $b$, il existe $\eta > 0$ tel que $|y - b| < \eta \Rightarrow |g(y) - g(b)| < \varepsilon$. La lettre $\eta$ se lit « êta ».`,
          },
          {
            kind: 'para',
            text: R`**Étape 2 — une marge pour f.** Comme $f$ est continue en $a$, il existe $\delta > 0$ tel que $|x - a| < \delta \Rightarrow |f(x) - f(a)| < \eta$.`,
          },
          {
            kind: 'para',
            text: R`**Étape 3 — enchaîner.** Si $|x - a| < \delta$, alors $y = f(x)$ vérifie $|y - b| < \eta$. Donc $|g(f(x)) - g(f(a))| < \varepsilon$.`,
          },
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — les polynômes et les fonctions rationnelles sont partout continus',
        blocks: [
          {
            kind: 'para',
            text: R`**Étape 1 — les puissances.** On sait que $x \mapsto x$ est partout continue (point [[#critere-epsilon-delta]]). Si $x \mapsto x^n$ est partout continue, alors $x^{n+1} = x^n \cdot x$ l'est aussi : c'est un produit. De proche en proche, toutes les puissances $x^n$ ($n \in \mathbb{N}_0$) sont partout continues.`,
          },
          {
            kind: 'para',
            text: R`**Étape 2 — les polynômes.** Un terme $c\,x^n$ est le produit d'une constante et d'une puissance : il est continu. Un polynôme est une somme de tels termes : il est partout continu.`,
          },
          {
            kind: 'para',
            text: R`**Étape 3 — les fonctions rationnelles.** Une fonction rationnelle est un quotient de deux polynômes. Elle est continue en tout réel où le dénominateur n'est pas nul, autrement dit sur tout son domaine.`,
          },
        ],
      },
      {
        kind: 'exemple',
        badge: 'pourquoi cette fonction est partout continue',
        formula: R`Justifie que $f(x) = \dfrac{x^3 + x + \sqrt{1 - x^2}}{\sin x}$ est partout continue.`,
        steps: [
          {
            tag: 'la racine',
            text: R`$g(x) = \sqrt{1 - x^2}$ est la composée d'un polynôme et de la racine carrée : elle est partout continue.`,
          },
          {
            tag: 'le numérateur',
            text: R`Le numérateur est la somme d'un polynôme et de $g$ : il est partout continu.`,
          },
          {
            tag: 'le dénominateur',
            text: R`Le dénominateur $\sin x$ est une fonction trigonométrique, partout continue.`,
          },
        ],
        result: {
          tag: 'conclusion',
          text: R`$f$ est un quotient de fonctions partout continues : elle est continue sur son domaine $[-1\,;1] \setminus \{0\}$.`,
        },
      },
      {
        kind: 'piege',
        label: 'Partout continue ne veut pas dire continue sur ℝ',
        text: R`La fonction $x \mapsto \dfrac{1}{x}$ est partout continue, mais pas continue sur $[-1\,;1]$ : cet intervalle n'est pas inclus dans son domaine. Elle est continue sur $\left]0\,;+\infty\right[$ et sur $\left]-\infty\,;0\right[$.`,
      },
      { kind: 'subheading', text: 'Le domaine de continuité d\'une fonction par morceaux' },
      {
        kind: 'methode',
        label: 'Méthode — trouver le domaine de continuité d\'une fonction par morceaux',
        items: [
          R`**Étape 1 —** Trouve le domaine de chaque morceau.`,
          R`**Étape 2 —** Sur chaque intervalle ouvert, la formule combine des fonctions continues par des opérations : $f$ y est continue.`,
          R`**Étape 3 —** Étudie chaque point de raccord avec la méthode du point [[#continuite-reel]]. Retire de $\mathrm{dom}\, f$ ceux où $f$ n'est pas continue.`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'une forme 0 ⁄ 0 qui recolle : le binôme conjugué',
        formula: R`$f(-1) = 3$ et $f(x) = \dfrac{4 - \sqrt{-4x + 12}}{\sqrt{8 - x} - \sqrt{-2x + 7}}$ si $x \neq -1$. Trouve $\mathrm{dom}_c f$.`,
        steps: [
          {
            tag: 'le domaine',
            text: R`Il faut $-4x + 12 \geq 0$, $8 - x \geq 0$ et $-2x + 7 \geq 0$, donc $x \leq 3$. Le dénominateur s'annule si $8 - x = 7 - 2x$, donc en $x = -1$ seulement. Ainsi, $\mathrm{dom}\, f = \left]-\infty\,;3\right]$.`,
          },
          {
            tag: 'en dehors de −1',
            text: R`La formule est un quotient de fonctions continues : $f$ est continue sur $\left]-\infty\,;-1\right[$ et sur $\left]-1\,;3\right]$.`,
          },
          {
            tag: 'en −1 : forme 0 ⁄ 0',
            text: R`En $-1$, le haut vaut $4 - 4 = 0$ et le bas $3 - 3 = 0$. On multiplie par les deux expressions conjuguées. Le haut devient $\dfrac{4(x + 1)}{4 + \sqrt{-4x + 12}}$ et le bas $\dfrac{x + 1}{\sqrt{8 - x} + \sqrt{-2x + 7}}$.`,
          },
          {
            tag: 'la limite',
            text: R`Après simplification par $x + 1$ : $f(x) = \dfrac{4\left(\sqrt{8 - x} + \sqrt{-2x + 7}\right)}{4 + \sqrt{-4x + 12}}$. Quand $x \to -1$, cela tend vers $\dfrac{4 \cdot 6}{8} = 3$.`,
          },
        ],
        result: {
          tag: 'conclusion',
          text: R`La limite vaut $3 = f(-1)$ : $f$ est continue en $-1$. Donc $\mathrm{dom}_c f = \left]-\infty\,;3\right]$.`,
        },
      },
      {
        kind: 'exemple',
        badge: 'une forme 0 ⁄ 0 qui ne recolle pas',
        formula: R`$f(2) = 4$ et $f(x) = \dfrac{\sqrt{4 - x} - \sqrt{x}}{x - 2}$ si $x \neq 2$. Trouve $\mathrm{dom}_c f$.`,
        steps: [
          {
            tag: 'le domaine',
            text: R`Il faut $4 - x \geq 0$ et $x \geq 0$ : $\mathrm{dom}\, f = [0\,;4]$. En dehors de $2$, $f$ est continue.`,
          },
          {
            tag: 'en 2',
            text: R`$\dfrac{\sqrt{4 - x} - \sqrt{x}}{x - 2}$ $= \dfrac{(4 - x) - x}{(x - 2)\left(\sqrt{4 - x} + \sqrt{x}\right)}$ $= \dfrac{-2}{\sqrt{4 - x} + \sqrt{x}}$.`,
          },
          {
            tag: 'la limite',
            text: R`Quand $x \to 2$, cela tend vers $\dfrac{-2}{2\sqrt{2}} = -\dfrac{\sqrt{2}}{2} \approx -0{,}707$.`,
          },
        ],
        result: {
          tag: 'conclusion',
          text: R`$-\dfrac{\sqrt{2}}{2} \neq 4 = f(2)$ : $f$ n'est pas continue en $2$. Donc $\mathrm{dom}_c f = [0\,;2[\, \cup \,]2\,;4]$.`,
        },
      },
      {
        kind: 'para',
        text: R`Trois autres fonctions, avec leur domaine de continuité :`,
      },
      {
        kind: 'list',
        items: [
          R`$f(x) = \sin\dfrac{1}{x}$ si $x \neq 0$, et $f(0) = 0$. Près de $0$, le sinus oscille sans limite. Donc $\mathrm{dom}_c f = \mathbb{R}_0$.`,
          R`$f(x) = x\sin\dfrac{1}{x}$ si $x \neq 0$, et $f(0) = 0$. On a $-|x| \leq f(x) \leq |x|$. Par le théorème du sandwich, la limite en $0$ vaut $0 = f(0)$. Donc $\mathrm{dom}_c f = \mathbb{R}$.`,
          R`$f(x) = \dfrac{\sqrt{1 + \sin x} - \sqrt{1 - \sin x}}{x}$ si $x \neq 0$, et $f(0) = 1$. Avec l'expression conjuguée, $f(x) = \dfrac{\sin x}{x} \cdot \dfrac{2}{\sqrt{1 + \sin x} + \sqrt{1 - \sin x}}$. La limite en $0$ vaut $1 \cdot 1 = 1 = f(0)$. Donc $\mathrm{dom}_c f = \mathbb{R}$.`,
        ],
      },
      {
        kind: 'illustrationGroup',
        items: [
          {
            kind: 'curvePlot',
            curves: morceauxOscillants((x) => Math.sin(1 / x), 0, 1 / 1.2, 1 / 1.2 + 30 * Math.PI, Math.PI),
            xMin: -1.2,
            xMax: 1.2,
            xTicks: [-1, 1],
            yTicks: [-1, 1],
            fixedYRange: { min: -1.5, max: 1.5 },
            points: [{ x: 0, y: 0, label: '', tone: 'accent' }],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            compact: true,
            caption: R`$\sin\dfrac{1}{x}$ : pas de limite en $0$, discontinue en $0$`,
          },
          {
            kind: 'curvePlot',
            curves: [
              { fn: (x) => Math.abs(x), tone: 'faint', xMin: -1.2, xMax: 1.2 },
              { fn: (x) => -Math.abs(x), tone: 'faint', xMin: -1.2, xMax: 1.2 },
              ...morceauxOscillants((x) => x * Math.sin(1 / x), 0, 1 / 1.2, 1 / 1.2 + 30 * Math.PI, Math.PI),
            ],
            xMin: -1.2,
            xMax: 1.2,
            xTicks: [-1, 1],
            yTicks: [-1, 1],
            fixedYRange: { min: -1.3, max: 1.3 },
            points: [{ x: 0, y: 0, label: '', tone: 'accent' }],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            compact: true,
            caption: R`$x\sin\dfrac{1}{x}$, coincée entre $-|x|$ et $|x|$ : continue en $0$`,
          },
        ],
      },
      {
        kind: 'historique',
        titre: "Une courbe continue qu'on ne peut pas dessiner",
        text: R`« Continue, c'est tracer sans lever le crayon » : cette image a ses limites. Le 18 juillet 1872, l'Allemand **Karl Weierstrass** présente à l'Académie de Berlin une fonction étonnante. C'est une somme infinie de cosinus, de plus en plus petits et de plus en plus serrés. La règle de ce point vaut pour une somme de deux fonctions, pas pour une somme infinie. Weierstrass démontre donc autrement que sa fonction est continue sur tout $\mathbb{R}$. Mais sa courbe a des pics partout, même vue à la loupe. Elle n'a de tangente en aucun point. Personne ne peut vraiment la dessiner au crayon. Aujourd'hui, ce genre de courbe décrit bien le trajet d'une poussière qui s'agite dans l'air.`,
        image: {
          src: '/images/historique/weierstrass.jpg',
          alt: 'Portrait de Karl Weierstrass',
          caption: "Karl Weierstrass (1815–1897), photographie d'époque.",
        },
      },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════════════════════
  // Point 4 — synthèse 4 (déf. 5.4, E(5,432), E(−7,637), E(π)), f6 de l'exploration 2, exercice 4 f (D = x − E(x)).
  {
    id: 'partie-entiere',
    number: 4,
    title: 'La fonction partie entière',
    kicker: 'E(x) = le plus grand entier inférieur ou égal à x ; E(−7,637) = −8 ; un escalier ; D(x) = x − E(x)',
    titreCourt: 'Partie entière',
    partie: 'Continuité sur un intervalle',
    essentiel: [
      R`La **partie entière** $E(x)$ est le plus grand entier inférieur ou égal à $x$ : $E(x) = n \iff n \leq x < n + 1$, avec $n \in \mathbb{Z}$.`,
      R`Pour un nombre négatif, ce n'est pas l'entier devant la virgule : $E(-7{,}637) = -8$.`,
      R`$E$ est continue en tout réel non entier et discontinue en chaque entier : $\mathrm{dom}_c E = \mathbb{R} \setminus \mathbb{Z}$.`,
    ],
    enTroisPhrases: [
      R`La **partie entière** d'un nombre est le plus grand entier qui ne le dépasse pas.`,
      R`Son graphique est un escalier : une marche par entier.`,
      R`Attention aux négatifs : $E(-7{,}637) = -8$, pas $-7$.`,
    ],
    cartes: [
      {
        question: R`Calcule $E(5{,}432)$, $E(-7{,}637)$ et $E(\pi)$.`,
        reponse: R`$E(5{,}432) = 5$, $E(-7{,}637) = -8$ et $E(\pi) = 3$.`,
      },
      {
        question: R`Résous $E(2x - 1) = 3$.`,
        reponse: R`$3 \leq 2x - 1 < 4 \iff 2 \leq x < 2{,}5$ : $S = [2\,;2{,}5[$.`,
      },
      {
        question: R`$E$ est-elle continue en $2$ ?`,
        reponse: R`Non : la limite à gauche vaut $1$, la limite à droite et $E(2)$ valent $2$.`,
      },
      {
        question: R`Où la fonction $D(x) = x - E(x)$ est-elle discontinue ?`,
        reponse: R`En chaque entier : la limite à gauche vaut $1$, mais $D(n) = 0$.`,
      },
    ],
    utilise: [
      {
        cible: '5e-6h/limites-et-asymptotes#limite-reel',
        poids: 'utile',
        rappel: R`$\lim\limits_{x \to a^-} f(x)$ regarde les $x$ plus petits que $a$, et $\lim\limits_{x \to a^+} f(x)$ les $x$ plus grands.`,
      },
    ],
    blocks: [
      {
        kind: 'intuition',
        label: 'Ton âge est une partie entière',
        text: R`Tu as $15$ ans le jour de ton anniversaire, et tu restes à $15$ ans toute l'année. La veille de tes $16$ ans, tu as presque $16$ ans de vie, mais ton âge est encore $15$. Ton âge est le plus grand nombre entier d'années que tu as déjà vécues.`,
      },
      {
        kind: 'definition',
        label: 'Fonction partie entière',
        items: [
          R`On appelle **fonction partie entière** la fonction $E : \mathbb{R} \to \mathbb{R} : x \mapsto \max\{n \in \mathbb{Z} : n \leq x\}$.`,
          R`$\max\{n \in \mathbb{Z} : n \leq x\}$ est le plus grand élément de l'ensemble des entiers inférieurs ou égaux à $x$.`,
          R`Autrement dit : $E(x) = n \iff n \in \mathbb{Z}$ et $n \leq x < n + 1$.`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'trois parties entières, dont un nombre négatif',
        formula: R`Calcule $E(5{,}432)$, $E(-7{,}637)$ et $E(\pi)$.`,
        steps: [
          {
            tag: 'E(5,432)',
            text: R`$5 \leq 5{,}432 < 6$ : $E(5{,}432) = 5$.`,
          },
          {
            tag: 'E(−7,637)',
            text: R`Sur la droite des réels, $-7{,}637$ est entre $-8$ et $-7$ : $-8 \leq -7{,}637 < -7$. Le plus grand entier qui ne dépasse pas $-7{,}637$ est $-8$.`,
          },
          {
            tag: 'E(π)',
            text: R`$\pi \approx 3{,}14$ et $3 \leq \pi < 4$ : $E(\pi) = 3$.`,
          },
        ],
        result: {
          tag: 'résultats',
          text: R`$E(5{,}432) = 5$, $E(-7{,}637) = -8$ et $E(\pi) = 3$.`,
        },
      },
      {
        kind: 'piege',
        label: 'Les nombres négatifs',
        text: R`Pour un nombre positif, la partie entière est le nombre devant la virgule. Pour un nombre négatif non entier, ce n'est pas vrai : $E(-7{,}637) = -8$, et non $-7$. De même, $E(-0{,}5) = -1$. Sur la droite des réels, $E(x)$ est toujours à gauche de $x$, ou égal à $x$.`,
      },
      {
        kind: 'astuce',
        label: 'Avec la calculatrice',
        text: R`Sur la Casio Graph Math+, la partie entière s'obtient avec la fonction Intg. La fonction Int, elle, coupe seulement les décimales : elle donne $-7$ pour $-7{,}637$. Pour $E(x)$, utilise Intg.`,
      },
      {
        kind: 'exemple',
        badge: 'résoudre une équation avec une partie entière',
        formula: R`Résous $E(2x - 1) = 3$.`,
        steps: [
          {
            tag: 'traduire',
            text: R`$E(2x - 1) = 3$ $\iff 3 \leq 2x - 1 < 4$.`,
          },
          {
            tag: 'isoler x',
            text: R`On ajoute $1$ : $4 \leq 2x < 5$. On divise par $2$ : $2 \leq x < 2{,}5$.`,
          },
        ],
        result: {
          tag: 'solution',
          text: R`$S = [2\,;2{,}5[$. Le nombre $2{,}5$ n'en fait pas partie : $E(2 \cdot 2{,}5 - 1) = E(4) = 4$.`,
        },
      },
      { kind: 'subheading', text: 'Le graphique : un escalier' },
      {
        kind: 'illustration',
        illustration: {
          kind: 'curvePlot',
          curves: MARCHES_E.map((n) => ({ fn: () => n, tone: 'accent' as const, xMin: n, xMax: n + 1 })),
          xMin: -3.3,
          xMax: 4.3,
          xTicks: [-3, -2, -1, 1, 2, 3, 4],
          yTicks: [-3, -2, -1, 1, 2, 3],
          fixedYRange: { min: -3.6, max: 3.8 },
          grid: true,
          points: [
            ...MARCHES_E.map((n) => ({ x: n, y: n, label: '', tone: 'accent' as const })),
            ...MARCHES_E.map((n) => ({ x: n + 1, y: n, label: '', tone: 'accent' as const, style: 'open' as const })),
          ],
          xAxisLabel: 'x',
          yAxisLabel: 'E(x)',
          caption: R`Le graphique de $E$. Chaque marche commence par un rond plein : par exemple, $E(2) = 2$. Elle finit par un rond vide : la valeur $3$ n'est atteinte qu'en $x = 3$`,
        },
      },
      {
        kind: 'exemple',
        badge: 'où la partie entière est-elle continue ?',
        formula: R`Trouve le domaine de continuité de $E$.`,
        steps: [
          {
            tag: 'un réel non entier',
            text: R`Soit $a$ entre deux entiers $n$ et $n + 1$. Près de $a$, $E(x) = n$ : la fonction est constante. Donc $\lim\limits_{x \to a} E(x) = n = E(a)$ : $E$ est continue en $a$.`,
          },
          {
            tag: 'un entier n',
            text: R`Juste avant $n$, $E(x) = n - 1$. Juste après, $E(x) = n$. Donc $\lim\limits_{x \to n^-} E(x) = n - 1$ et $\lim\limits_{x \to n^+} E(x) = n = E(n)$. La courbe saute : $E$ n'est pas continue en $n$.`,
          },
        ],
        result: {
          tag: 'conclusion',
          text: R`$\mathrm{dom}_c E = \mathbb{R} \setminus \mathbb{Z}$. Par exemple, en $2$ : limite à gauche $1$, limite à droite $2 = E(2)$.`,
        },
      },
      {
        kind: 'exemple',
        badge: 'la partie décimale D(x) = x − E(x)',
        formula: R`On pose $D(x) = x - E(x)$. Trouve où $D$ est continue.`,
        steps: [
          {
            tag: 'les valeurs',
            text: R`Comme $E(x) \leq x < E(x) + 1$, on a $0 \leq D(x) < 1$. Par exemple, $D(2{,}7) = 0{,}7$ et $D(-0{,}3) = -0{,}3 - (-1) = 0{,}7$.`,
          },
          {
            tag: 'un réel non entier',
            text: R`$x \mapsto x$ et $E$ sont continues en $a$ : leur différence $D$ aussi.`,
          },
          {
            tag: 'un entier n',
            text: R`$D(n) = n - n = 0$. Juste avant $n$, $D(x) = x - (n - 1)$, qui tend vers $1$. La limite à gauche vaut $1 \neq 0$.`,
          },
        ],
        result: {
          tag: 'conclusion',
          text: R`$\mathrm{dom}_c D = \mathbb{R} \setminus \mathbb{Z}$ : le graphique de $D$ est une scie, qui retombe à $0$ en chaque entier.`,
        },
        illustration: {
          kind: 'curvePlot',
          curves: MARCHES_E.map((n) => ({ fn: (x: number) => x - E(x), tone: 'accent' as const, xMin: n, xMax: n + 0.9999 })),
          xMin: -3.3,
          xMax: 4.3,
          xTicks: [-3, -2, -1, 1, 2, 3, 4],
          yTicks: [1],
          fixedYRange: { min: -0.5, max: 1.5 },
          points: [
            ...MARCHES_E.map((n) => ({ x: n, y: 0, label: '', tone: 'accent' as const })),
            ...MARCHES_E.map((n) => ({ x: n + 1, y: 1, label: '', tone: 'accent' as const, style: 'open' as const })),
          ],
          xAxisLabel: 'x',
          yAxisLabel: 'D(x)',
          caption: R`$D(x) = x - E(x)$ : en chaque entier, la courbe retombe de $1$ à $0$`,
        },
      },
      {
        kind: 'atelier',
        tag: 'partie-entiere-widget',
        label: 'Manipule toi-même — la partie entière',
        caption:
          'Déplace x avec le curseur, ou touche la figure. Lis E(x) sur l’escalier, puis D(x) = x − E(x). ' +
          'Approche un entier par la gauche, puis par la droite : regarde la valeur sauter. ' +
          'Rond plein : la valeur de la fonction. Rond vide : une valeur jamais atteinte.',
      },
      {
        kind: 'entrainement',
        title: 'La partie entière',
        generatorId: '56gen77',
        description: [
          'Calcule E(x) pour des réels positifs, négatifs, π ou une racine. Résous E(x) = k ou E(2x − 1) = k, puis étudie la continuité de E ou de D en un réel.',
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 77. La partie entière »',
      },
      {
        kind: 'historique',
        titre: "Des crochets de Gauss au « plancher » des informaticiens",
        text: R`En 1798, le Français **Adrien-Marie Legendre** utilise la partie entière dans un livre sur les nombres. Il l'appelle déjà « partie entière ». En 1808, l'Allemand **Carl Friedrich Gauss** l'écrit avec des crochets : $[x]$. Cette notation reste longtemps la plus courante. En 1962, l'informaticien canadien **Kenneth Iverson** propose deux nouveaux noms. Le « plancher » $\lfloor x \rfloor$ est notre $E(x)$. Le « plafond » $\lceil x \rceil$ est le plus petit entier supérieur ou égal à $x$. Les langages de programmation utilisent aujourd'hui ces deux mots anglais : floor et ceiling.`,
        image: {
          src: '/images/historique/gauss.jpg',
          alt: 'Portrait de Carl Friedrich Gauss',
          caption: 'Carl Friedrich Gauss (1777–1855), portrait d’après Christian Albrecht Jensen (1840), copie de Gottlieb Biermann (1887).',
        },
      },
      {
        kind: 'application',
        titre: "Des escaliers sur ton écran",
        text: R`Un écran est une grille de petits carrés lumineux : les pixels. Pour dessiner une droite penchée, l'ordinateur calcule pour chaque colonne $x$ la hauteur exacte $y$. Elle n'est souvent pas entière. Mais l'ordinateur ne peut allumer qu'un pixel entier. Il prend donc une partie entière, souvent $E(y + 0{,}5)$ pour arrondir à l'entier le plus proche. La droite devient un petit escalier. On voit bien ces marches sur les vieux jeux vidéo. Les écrans modernes les cachent : ils ajoutent des pixels de couleur intermédiaire au bord des marches.`,
        domaines: ['Informatique', 'Jeux vidéo'],
      },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════════════════════
  // Point 5 — synthèse 5 (th. 5.5, fig. 2–3 ; th. 5.6 de Bolzano, fig. 4 ; quatre remarques), exploration 3
  // (dichotomie), exercices 3, 8, 9, 10, 11.
  {
    id: 'valeurs-intermediaires',
    number: 5,
    title: 'Valeurs intermédiaires et théorème de Bolzano',
    kicker: 'f continue sur [a ; b] fermé : elle prend toutes les valeurs entre f(a) et f(b) ; f(a) · f(b) < 0 : un zéro ; dichotomie',
    titreCourt: 'Valeurs intermédiaires',
    partie: 'Continuité sur un intervalle',
    essentiel: [
      R`**Valeurs intermédiaires** : si $f$ est continue sur $[a\,;b]$ et si $k$ est entre $f(a)$ et $f(b)$, il existe $c \in \left]a\,;b\right[$ tel que $f(c) = k$.`,
      R`**Bolzano** : si $f$ est continue sur $[a\,;b]$ et $f(a) \cdot f(b) < 0$, alors $f$ a au moins un zéro dans $\left]a\,;b\right[$.`,
      R`La **dichotomie** coupe l'intervalle en deux à chaque étape et garde la moitié où le signe change. Elle encadre un zéro aussi finement qu'on veut.`,
    ],
    enTroisPhrases: [
      R`Une fonction continue ne peut pas passer d'une valeur à une autre sans prendre toutes les valeurs entre les deux.`,
      R`Si $f(a)$ et $f(b)$ sont de signes contraires, $f$ s'annule entre $a$ et $b$.`,
      R`Il faut la continuité sur $[a\,;b]$ fermé, et $f(a) \cdot f(b) > 0$ ne prouve rien.`,
    ],
    cartes: [
      {
        question: R`Que dit le théorème de Bolzano ?`,
        reponse: R`Si $f$ est continue sur $[a\,;b]$ et si $f(a) \cdot f(b) < 0$, il existe $c \in \left]a\,;b\right[$ tel que $f(c) = 0$.`,
      },
      {
        question: R`$f$ est continue sur $[a\,;b]$ et $f(a) \cdot f(b) > 0$. $f$ a-t-elle un zéro entre $a$ et $b$ ?`,
        reponse: R`On ne peut rien affirmer. Par exemple, $x^2 - 1$ sur $[-2\,;2]$ : $f(-2) \cdot f(2) = 9 > 0$, mais $f$ a deux zéros.`,
      },
      {
        question: R`Comment montrer que les graphiques de $f$ et $g$ se coupent entre $a$ et $b$ ?`,
        reponse: R`On applique Bolzano à $h = f - g$ : si $h(a) \cdot h(b) < 0$, il existe $c$ avec $f(c) = g(c)$.`,
      },
      {
        question: R`Combien d'étapes de dichotomie faut-il pour passer de $[-1\,;0]$ à un intervalle de longueur plus petite que $10^{-4}$ ?`,
        reponse: R`$14$ : la longueur devient $\dfrac{1}{2^{14}} \approx 0{,}00006$, alors que $\dfrac{1}{2^{13}} \approx 0{,}00012$.`,
      },
    ],
    blocks: [
      {
        kind: 'intuition',
        label: 'Une randonnée en montagne',
        text: R`Tu pars d'un village à $200$ m d'altitude. Tu arrives à un refuge à $900$ m. Ton altitude change sans sauter. À un moment, tu es donc passé par $500$ m, même si le chemin monte et descend. C'est l'idée du théorème des valeurs intermédiaires.`,
      },
      {
        kind: 'definition',
        label: 'Théorème des valeurs intermédiaires',
        items: [
          R`Soit $f$ une fonction de $\mathbb{R}$ dans $\mathbb{R}$, $a$ et $b$ deux réels de $\mathrm{dom}\, f$, et $k$ un réel.`,
          R`Si 1) $f$ est continue sur $[a\,;b]$,`,
          R`et 2) $f(a) < k < f(b)$ ou $f(a) > k > f(b)$,`,
          R`alors il existe un réel $c \in \left]a\,;b\right[$ tel que $f(c) = k$.`,
        ],
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'curvePlot',
          curves: [{ fn: (x) => 1 + 0.9 * Math.atan(1.6 * (x - 1.7)) + 0.35 * x, tone: 'accent', xMin: 0, xMax: 4.4 }],
          xMin: -0.5,
          xMax: 4.6,
          xTicks: [1, 2.2, 4],
          xTickLabels: { 1: 'a', 2.2: 'c', 4: 'b' },
          yTicks: [0.59, 2.38, 3.57],
          yTickLabels: { 0.59: 'f(a)', 2.38: 'f(c) = k', 3.57: 'f(b)' },
          fixedYRange: { min: -0.4, max: 3.8 },
          testLine: { y: 2.377, points: [{ x: 2.2 }] },
          points: [
            { x: 1, y: 0.592, label: '', tone: 'accent' },
            { x: 4, y: 3.575, label: '', tone: 'accent' },
          ],
          xAxisLabel: 'x',
          yAxisLabel: 'y',
          caption: R`La droite $y = k$ coupe le graphique au moins une fois entre $a$ et $b$, en un point d'abscisse $c$`,
        },
      },
      {
        kind: 'para',
        text: R`En image : la droite d'équation $y = k$ coupe le graphique de $f$ en au moins un point d'abscisse comprise entre $a$ et $b$.`,
      },
      {
        kind: 'attention',
        label: 'Il faut la continuité sur [a ; b] fermé',
        text: R`Le théorème devient faux si $f$ n'est pas continue sur tout $[a\,;b]$. La continuité sur $\left]a\,;b\right[$ ne suffit pas. Sur la figure ci-dessous, $f$ saute en $a$ : elle passe au-dessus de $k$ sans jamais valoir $k$.`,
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: (x) => -1.2 + 0.25 * x, tone: 'accent', xMin: -0.6, xMax: 1.5 },
            { fn: (x) => 1.6 + 0.9 * Math.sqrt(x - 1.5) + 0.25 * (x - 1.5) ** 2, tone: 'accent', xMin: 1.5, xMax: 4.4 },
          ],
          xMin: -0.6,
          xMax: 4.6,
          xTicks: [1.5, 4],
          xTickLabels: { 1.5: 'a', 4: 'b' },
          yTicks: [-0.825, 1, 4.59],
          yTickLabels: { [-0.825]: 'f(a)', 1: 'k', 4.59: 'f(b)' },
          fixedYRange: { min: -1.6, max: 5.4 },
          horizontalAsymptotes: [{ y: 1 }],
          points: [
            { x: 1.5, y: -0.825, label: '', tone: 'bad' },
            { x: 1.5, y: 1.6, label: '', tone: 'accent', style: 'open' },
            { x: 4, y: 4.586, label: '', tone: 'accent' },
          ],
          xAxisLabel: 'x',
          yAxisLabel: 'y',
          caption: R`$f$ est continue sur $\left]a\,;b\right]$, mais pas en $a$ : la droite $y = k$ ne coupe jamais le graphique entre $a$ et $b$`,
        },
      },
      {
        kind: 'para',
        text: R`Par contre, le théorème reste vrai si on remplace $\left]a\,;b\right[$ par $[a\,;b]$ dans la conclusion. C'est une conclusion plus faible : elle dit moins de choses.`,
      },
      { kind: 'subheading', text: 'Le cas k = 0 : le théorème de Bolzano' },
      {
        kind: 'para',
        text: R`Avec $k = 0$, le théorème dit que $f$ a au moins un **zéro** dans $\left]a\,;b\right[$. Ce cas porte souvent le nom de **théorème de Bolzano**.`,
      },
      {
        kind: 'definition',
        label: 'Théorème de Bolzano',
        items: [
          R`Soit $f$ une fonction de $\mathbb{R}$ dans $\mathbb{R}$, et $a$, $b$ deux réels de $\mathrm{dom}\, f$.`,
          R`Si 1) $f$ est continue sur $[a\,;b]$,`,
          R`et 2) $f(a) \cdot f(b) < 0$,`,
          R`alors il existe un réel $c \in \left]a\,;b\right[$ tel que $f(c) = 0$.`,
        ],
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'curvePlot',
          curves: [{ fn: (x) => 1.8 - 1.1 * Math.atan(1.4 * (x - 2.2)) - 0.25 * x, tone: 'accent', xMin: 0.4, xMax: 4.6 }],
          xMin: -0.4,
          xMax: 4.8,
          xTicks: [1, 4],
          xTickLabels: { 1: 'a', 4: 'b' },
          yTicks: [2.69, -0.51],
          yTickLabels: { 2.69: 'f(a)', [-0.51]: 'f(b)' },
          fixedYRange: { min: -1.4, max: 3.6 },
          roots: [{ x: 3.142, label: 'c' }],
          points: [
            { x: 1, y: 2.687, label: '', tone: 'accent' },
            { x: 4, y: -0.512, label: '', tone: 'accent' },
          ],
          xAxisLabel: 'x',
          yAxisLabel: 'y',
          caption: R`$f(a) > 0$ et $f(b) < 0$ : le graphique traverse l'axe des $x$ au moins une fois entre $a$ et $b$`,
        },
      },
      {
        kind: 'list',
        items: [
          R`**Remarque 1** : la condition $f(a) \cdot f(b) < 0$ veut dire que $f(a)$ et $f(b)$ sont de signes contraires.`,
          R`**Remarque 2** : le théorème affirme qu'il y a au moins un zéro. Il ne dit rien sur le nombre de zéros.`,
          R`**Remarque 3** : si $f(a) \cdot f(b) > 0$, on ne peut rien affirmer. Cela ne veut pas dire qu'il n'y a pas de zéro entre $a$ et $b$.`,
          R`**Remarque 4** : les deux théorèmes de ce point restent vrais avec une hypothèse plus faible. Il suffit que $f$ soit continue sur $\left]a\,;b\right[$, continue à droite en $a$ et continue à gauche en $b$.`,
        ],
      },
      {
        kind: 'para',
        text: R`« Continue à droite en $a$ » veut dire : $\lim\limits_{x \to a^+} f(x) = f(a)$. « Continue à gauche en $b$ » veut dire : $\lim\limits_{x \to b^-} f(x) = f(b)$. Par exemple, la partie entière $E$ est continue à droite en chaque entier.`,
      },
      {
        kind: 'piege',
        label: 'f(a) · f(b) > 0 ne prouve rien',
        text: R`Prends $f(x) = x^2 - 1$ sur $[-2\,;2]$. On a $f(-2) = 3$ et $f(2) = 3$ : le produit vaut $9 > 0$. Pourtant, $f$ a deux zéros, $-1$ et $1$. Bolzano ne s'applique pas, mais cela ne prouve pas qu'il n'y a pas de zéro.`,
      },
      {
        kind: 'exemple',
        badge: 'un zéro positif et un zéro négatif',
        formula: R`Soit $h(x) = 4x^6 + 5x^4 + 3x^2 - 3$. Montre que $h$ a au moins un zéro positif et un zéro négatif. Montre ensuite que $5$ est l'image d'au moins un nombre positif et d'un nombre négatif.`,
        steps: [
          {
            tag: 'continuité',
            text: R`$h$ est un polynôme : elle est continue sur $[0\,;1]$ et sur $[-1\,;0]$.`,
          },
          {
            tag: 'un zéro positif',
            text: R`$h(0) = -3 < 0$ et $h(1) = 4 + 5 + 3 - 3 = 9 > 0$. Par Bolzano, il existe $c \in \left]0\,;1\right[$ tel que $h(c) = 0$.`,
          },
          {
            tag: 'un zéro négatif',
            text: R`$h(-1) = 9 > 0$ et $h(0) = -3 < 0$. Par Bolzano, il existe $c' \in \left]-1\,;0\right[$ tel que $h(c') = 0$.`,
          },
          {
            tag: 'h(x) = 5',
            text: R`On pose $g(x) = h(x) - 5$ $= 4x^6 + 5x^4 + 3x^2 - 8$. On a $g(0) = -8$, $g(1) = 4$ et $g(-1) = 4$. Bolzano s'applique sur $[0\,;1]$ et sur $[-1\,;0]$.`,
          },
        ],
        result: {
          tag: 'conclusion',
          text: R`$h$ a un zéro dans $\left]0\,;1\right[$ et un dans $\left]-1\,;0\right[$. De même, $h(x) = 5$ a une solution dans chacun de ces intervalles.`,
        },
      },
      {
        kind: 'methode',
        label: 'Méthode — f(x) = k ou f(x) = g(x)',
        items: [
          R`**Une équation.** Pour $f(x) = k$, pose $g(x) = f(x) - k$. Alors $f(x) = k \iff g(x) = 0$. Applique Bolzano à $g$.`,
          R`**Deux graphiques.** Pour trouver leur intersection, pose $h(x) = f(x) - g(x)$. Les graphiques se coupent en $x = c$ si $h(c) = 0$. Applique Bolzano à $h$.`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'deux graphiques qui se coupent',
        formula: R`Soit $f(x) = 4x^7 + 3x^6 + 5x + 1$ et $g(x) = 2x^4 - x^3 + 2x - 1$. Montre que leurs graphiques se coupent en un point d'abscisse comprise entre $-1$ et $1$.`,
        steps: [
          {
            tag: 'la différence',
            text: R`$h(x) = f(x) - g(x)$ $= 4x^7 + 3x^6 - 2x^4$ $+ x^3 + 3x + 2$. C'est un polynôme : il est continu sur $[-1\,;1]$.`,
          },
          {
            tag: 'les signes',
            text: R`$h(-1) = -4 + 3 - 2 - 1 - 3 + 2$ $= -5 < 0$ et $h(1) = 4 + 3 - 2 + 1 + 3 + 2$ $= 11 > 0$.`,
          },
        ],
        result: {
          tag: 'conclusion',
          text: R`Par Bolzano, il existe $c \in \left]-1\,;1\right[$ tel que $h(c) = 0$, donc $f(c) = g(c)$ : les graphiques se coupent en $x = c$.`,
        },
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — une fonction continue qui ne s\'annule pas garde son signe',
        blocks: [
          {
            kind: 'para',
            text: R`On suppose $f$ continue sur $[a\,;b]$, avec $f(x) \neq 0$ pour tout $x \in [a\,;b]$. Montrons que $f$ garde le même signe sur $\left]a\,;b\right[$.`,
          },
          {
            kind: 'para',
            text: R`**Par l'absurde.** Supposons que $f$ change de signe : $f(u) < 0$ et $f(v) > 0$ pour deux réels $u < v$ de $\left]a\,;b\right[$ (ou l'inverse). La fonction $f$ est continue sur $[u\,;v]$ et $f(u) \cdot f(v) < 0$.`,
          },
          {
            kind: 'para',
            text: R`Par Bolzano, $f$ s'annule entre $u$ et $v$. C'est impossible, car $f$ ne s'annule jamais. Donc $f$ garde son signe.`,
          },
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — deux fonctions dont la différence change de signe se croisent',
        blocks: [
          {
            kind: 'para',
            text: R`On suppose $f$ et $g$ continues sur $[a\,;b]$, avec $g(a) - f(a)$ et $g(b) - f(b)$ de signes contraires. Montrons qu'il existe $c$ entre $a$ et $b$ tel que $f(c) = g(c)$.`,
          },
          {
            kind: 'para',
            text: R`La fonction $h = g - f$ est continue sur $[a\,;b]$, comme différence de fonctions continues. De plus, $h(a) \cdot h(b) < 0$. Par Bolzano, il existe $c \in \left]a\,;b\right[$ tel que $h(c) = 0$, donc $f(c) = g(c)$.`,
          },
        ],
      },
      { kind: 'subheading', text: 'La dichotomie : encadrer un zéro pas à pas' },
      {
        kind: 'para',
        text: R`Bolzano dit qu'un zéro existe, mais pas où il est. La **dichotomie** permet de l'encadrer. À chaque étape, on coupe l'intervalle en deux, et on garde la moitié où $f$ change de signe.`,
      },
      {
        kind: 'methode',
        label: 'Méthode — la dichotomie',
        items: [
          R`**Étape 1 —** Trouve $a$ et $b$ avec $f$ continue sur $[a\,;b]$ et $f(a) \cdot f(b) < 0$.`,
          R`**Étape 2 —** Calcule le milieu $m = \dfrac{a + b}{2}$ et le signe de $f(m)$. Si $f(m) = 0$, tu as trouvé un zéro.`,
          R`**Étape 3 —** Si $f(a)$ et $f(m)$ sont de signes contraires, garde $[a\,;m]$. Sinon, garde $[m\,;b]$.`,
          R`**Étape 4 —** Recommence jusqu'à ce que la longueur de l'intervalle soit assez petite. Chaque étape divise cette longueur par $2$.`,
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — encadrer un zéro de x⁵ + x³ + 1 au dix-millième',
        blocks: [
          {
            kind: 'para',
            text: R`Soit $f(x) = x^5 + x^3 + 1$, un polynôme continu sur $\mathbb{R}$. On a $f(0) = 1 > 0$ et $f(-1) = -1 - 1 + 1 = -1 < 0$. Par Bolzano, $f$ a un zéro dans $\left]-1\,;0\right[$.`,
          },
          {
            kind: 'para',
            text: R`Le milieu est $-0{,}5$, et $f(-0{,}5) = -0{,}03125 - 0{,}125 + 1$ $= 0{,}84375 > 0$. Le signe change entre $-1$ et $-0{,}5$ : le zéro est dans $\left]-1\,;-0{,}5\right[$, deux fois plus petit.`,
          },
          {
            kind: 'featureTable',
            headers: ['Étape', 'Intervalle [a ; b]', 'Milieu m', 'Signe de f(m)', 'On garde'],
            rows: [
              ['1', R`$[-1\,;0]$`, R`$-0{,}5$`, '+', R`$[-1\,;-0{,}5]$`],
              ['2', R`$[-1\,;-0{,}5]$`, R`$-0{,}75$`, '+', R`$[-1\,;-0{,}75]$`],
              ['3', R`$[-1\,;-0{,}75]$`, R`$-0{,}875$`, '−', R`$[-0{,}875\,;-0{,}75]$`],
              ['4', R`$[-0{,}875\,;-0{,}75]$`, R`$-0{,}8125$`, '+', R`$[-0{,}875\,;-0{,}8125]$`],
              ['5', R`$[-0{,}875\,;-0{,}8125]$`, R`$-0{,}84375$`, '−', R`$[-0{,}84375\,;-0{,}8125]$`],
            ],
          },
          {
            kind: 'para',
            text: R`On recommence de la même façon. Après $14$ étapes, la longueur vaut $\dfrac{1}{2^{14}} \approx 0{,}00006$, plus petite que $10^{-4}$. On obtient $-0{,}83765 < c < -0{,}83758$.`,
          },
          {
            kind: 'para',
            text: R`**Conclusion** : $c \approx -0{,}8376$, à un dix-millième près.`,
          },
        ],
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'curvePlot',
          curves: [{ fn: fExplo, tone: 'accent', xMin: -1.15, xMax: 0.6 }],
          shadedRegions: [{ from: -1, to: -0.5, upper: () => 2.6, lower: () => -2.6, tone: 'good' }],
          xMin: -1.4,
          xMax: 0.8,
          xTicks: [-1, -0.5],
          yTicks: [-1],
          fixedYRange: { min: -2.6, max: 2.6 },
          roots: [{ x: -0.8376, label: 'c' }],
          points: [
            { x: -1, y: -1, label: '(−1 ; −1)', tone: 'accent', labelPos: 'left' },
            { x: 0, y: 1, label: '(0 ; 1)', tone: 'accent', labelPos: 'right' },
            { x: -0.5, y: 0.84375, label: '', tone: 'accent' },
          ],
          xAxisLabel: 'x',
          yAxisLabel: 'y',
          caption: R`$f(x) = x^5 + x^3 + 1$ : après la première étape, le zéro $c \approx -0{,}8376$ est dans la bande verte $\left]-1\,;-0{,}5\right[$`,
        },
      },
      {
        kind: 'astuce',
        label: 'Avec la calculatrice',
        text: R`Sur la Casio Graph Math+, enregistre $f$ une seule fois. Tu calcules ensuite $f(m)$ pour chaque milieu sans retaper la formule. Attention aux angles : pour un sinus ou une tangente, règle la calculatrice en radians.`,
      },
      {
        kind: 'para',
        text: R`Voici d'autres zéros à encadrer. Dans deux cas, la dichotomie est inutile ou impossible : lis bien la fonction avant de calculer.`,
      },
      {
        kind: 'featureTable',
        caption: R`Avant de lancer la dichotomie, vérifie qu'elle est utile et possible`,
        headers: ['Fonction', 'Ce qu’on cherche', 'Résultat'],
        rows: [
          [R`$x^7 + x^4 + 3$`, R`le zéro entre $-2$ et $1$, à $0{,}001$ près`, R`$f(-2) = -109$ et $f(1) = 5$ : $c \approx -1{,}282$`],
          [R`$x^3 - \sqrt[3]{x}$`, 'le zéro positif', R`$x = 1$ exactement : $1^3 - \sqrt[3]{1} = 0$, sans dichotomie`],
          [R`$3 - \tan x$`, R`le zéro entre $-\dfrac{\pi}{2}$ et $\dfrac{\pi}{2}$`, R`$\tan x = 3$ : $c \approx 1{,}249$, en radians`],
          [R`$(x^2 + 1) + \sqrt[3]{x^2}$`, 'les racines', { text: R`aucune : la fonction vaut toujours au moins $1$`, tone: 'bad' }],
          [R`$\cos x - x$`, R`la solution de $\cos x = x$, à $0{,}0001$ près`, R`$c \approx 0{,}7391$`],
        ],
      },
      {
        kind: 'piege',
        label: 'Une dichotomie impossible',
        text: R`Pour $i(x) = (x^2 + 1) + \sqrt[3]{x^2}$, on a $x^2 + 1 \geq 1$ et $\sqrt[3]{x^2} \geq 0$. Donc $i(x) \geq 1$ pour tout $x$. On ne trouvera jamais deux valeurs de signes contraires : la fonction n'a aucune racine.`,
      },
      {
        kind: 'application',
        titre: 'La force de gravitation change-t-elle brusquement ?',
        domaines: ['Physique'],
        text: R`La Terre attire un objet de masse $m_c$ avec une force $F(d)$, où $d$ est la distance au centre de la Terre. On note $G$ la constante de gravitation, $m_T$ la masse de la Terre et $R$ son rayon. Hors de la Terre ($d \geq R$), $F(d) = \dfrac{G\,m_T\,m_c}{d^2}$. Dans la Terre ($d < R$), $F(d) = \dfrac{G\,m_T\,m_c\,d}{R^3}$. En $d = R$, la limite à gauche vaut $\dfrac{G\,m_T\,m_c\,R}{R^3} = \dfrac{G\,m_T\,m_c}{R^2}$. C'est aussi $F(R)$ et la limite à droite. La fonction $F$ est donc continue en $R$ : la force ne change brusquement nulle part. À la surface, $\dfrac{G\,m_T}{R^2} \approx 9{,}81$ : on retrouve la force $9{,}81 \cdot m_c$ newtons.`,
      },
      {
        kind: 'historique',
        titre: 'Bolzano démontre une évidence',
        text: R`En 1817, **Bernard Bolzano** publie un mémoire au titre très long. Il y démontre ceci : entre deux valeurs qui donnent des résultats de signes opposés, l'équation a au moins une racine. Jusqu'au début du 19e siècle, cette propriété semblait évidente sur un dessin. Bolzano est l'un des premiers à en donner une démonstration rigoureuse, sans dessin.`,
      },
      {
        kind: 'atelier',
        tag: 'dichotomie-bolzano-widget',
        label: 'Manipule toi-même — la dichotomie',
        caption:
          'Choisis une fonction. À chaque appui sur « Étape suivante », l’intervalle est coupé en deux. ' +
          'Le milieu m, le signe de f(m) et l’intervalle gardé s’affichent dans le tableau. ' +
          'Continue jusqu’à ce que la longueur soit plus petite que 0,0001.',
      },
      {
        kind: 'entrainement',
        title: 'Valeurs intermédiaires et Bolzano',
        generatorId: '56gen78',
        description: [
          'Calcule f(a) et f(b), vérifie les hypothèses, puis conclus : il existe c entre a et b, ou on ne peut rien affirmer. Aussi : f(x) = k et l’intersection de deux graphiques.',
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 78. Valeurs intermédiaires et Bolzano »',
      },
      {
        kind: 'entrainement',
        title: 'Dichotomie',
        generatorId: '56gen79',
        description: [
          'À chaque étape, calcule le milieu, le signe de f(m) et le nouvel intervalle, jusqu’à la précision demandée. Reconnais aussi le cas où la fonction n’a aucun zéro.',
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 79. Dichotomie »',
      },
      {
        kind: 'entrainement',
        title: 'Détective d’erreurs : continuité',
        generatorId: '56gen177',
        description: [
          'La résolution d’un élève contient une seule ligne fausse. Trouve-la, nomme l’erreur, puis corrige la fin de la résolution. L’erreur peut venir de la continuité en a : f(a) oublié, ou différent des limites. Elle peut venir d’un paramètre, d’une forme 0 sur 0 ou du choix de δ. Ou encore de Bolzano mal utilisé, ou d’une dichotomie qui garde la mauvaise moitié.',
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 177. Détective d’erreurs : continuité »',
      },
    ],
  },
]

export const recapItemsIntervalle: string[] = [
  R`**Sur un intervalle** : $f$ est continue sur $I \subset \mathrm{dom}\, f$ si elle est continue en tout réel de $I$. Sommes, produits, quotients et composées de fonctions continues sont continus.`,
  R`**Partie entière** : $E(x) = n \iff n \in \mathbb{Z}$ et $n \leq x < n + 1$. Par exemple, $E(-7{,}637) = -8$. On a $\mathrm{dom}_c E = \mathbb{R} \setminus \mathbb{Z}$.`,
  R`**Valeurs intermédiaires** : $f$ continue sur $[a\,;b]$ et $k$ entre $f(a)$ et $f(b)$ $\Rightarrow$ il existe $c \in \left]a\,;b\right[$ tel que $f(c) = k$.`,
  R`**Bolzano** : $f$ continue sur $[a\,;b]$ et $f(a) \cdot f(b) < 0$ $\Rightarrow$ il existe $c \in \left]a\,;b\right[$ tel que $f(c) = 0$. Si $f(a) \cdot f(b) > 0$, on ne peut rien affirmer.`,
  R`**Dichotomie** : on garde la moitié où le signe change ; après $n$ étapes, la longueur est divisée par $2^n$.`,
]

export const formulaireGroupesIntervalle: FormulaireGroupe[] = [
  {
    title: 'Continuité sur un intervalle',
    formulas: [
      { text: R`$f$ continue sur $I \iff f$ continue en tout $a \in I$`, condition: R`avec $I \subset \mathrm{dom}\, f$` },
      { text: R`$f$, $g$ continues en $a$ $\Rightarrow$ $f + g$, $f \cdot g$ continues en $a$` },
      { text: R`$\dfrac{f}{g}$ continue en $a$`, condition: R`si de plus $g(a) \neq 0$` },
      { text: R`$g \circ f$ continue en $a$`, condition: R`si $f$ est continue en $a$ et $g$ en $f(a)$` },
    ],
  },
  {
    title: 'Partie entière',
    formulas: [
      { text: R`$E(x) = n \iff n \in \mathbb{Z}$ et $n \leq x < n + 1$` },
      { text: R`$E(-7{,}637) = -8$ ; $E(\pi) = 3$`, condition: R`négatifs : l'entier juste à gauche` },
      { text: R`$\mathrm{dom}_c E = \mathbb{R} \setminus \mathbb{Z}$ ; $D(x) = x - E(x) \in [0\,;1[$` },
    ],
  },
  {
    title: 'Valeurs intermédiaires et Bolzano',
    formulas: [
      {
        text: R`$f$ continue sur $[a\,;b]$, $f(a) < k < f(b)$ $\Rightarrow$ $\exists\, c \in \left]a\,;b\right[ : f(c) = k$`,
        condition: R`ou $f(a) > k > f(b)$ ; intervalle $[a\,;b]$ fermé`,
      },
      { text: R`$f(a) \cdot f(b) < 0$ $\Rightarrow$ $\exists\, c \in \left]a\,;b\right[ : f(c) = 0$`, condition: R`$f(a) \cdot f(b) > 0$ : on ne peut rien affirmer` },
      { text: R`$f(x) = k \iff f(x) - k = 0$ ; $f(x) = g(x) \iff (f - g)(x) = 0$` },
      { text: R`Dichotomie : $m = \dfrac{a + b}{2}$ ; longueur $\dfrac{b - a}{2^n}$ après $n$ étapes` },
    ],
  },
]
